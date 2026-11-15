import { randomUUID } from "node:crypto";
import { isSafeMarkdownDescription } from "../../lib/markdown/description-policy";
import type { DescriptionFormat } from "../../contracts/description-format";
import type Database from "better-sqlite3";
import type {
  IssueEquipmentSelection, IssueEquipmentOptionsResponse, ProjectIssueDto, ProjectIssueInput, ProjectIssueListResponse,
  ProjectIssueMutationResponse, ProjectIssueQuery, ProjectIssueStatus,
} from "../../contracts/project-issues";
import { LogisticsService } from "../logistics/logistics-service-core";
import { LogisticsTypeCatalogRepository } from "../repositories/logistics-type-catalog-repository-core";
import { PublicApiError } from "../http/api-error-core";
import { isCanonicalUuidV4, parseUnlockProjectInput } from "../projects/project-contract";
import type { AuthorizedEditSession } from "../projects/project-service-core";
import { EditSessionRepository, ProjectRepository } from "../repositories/project-repository-core";
import {
  hashEditPassword, verifyEditPassword, type PasswordHashRecord, type PersistedPasswordRecord,
} from "../security/password-core";

interface IssueRow {
  id: number; public_id: string; title: string; description: string; description_format: DescriptionFormat; reporter_name: string;
  reporter_resource_public_id: string | null; assignee_name: string;
  assignee_resource_public_id: string | null; occurred_on: string; completed: number;
  completed_on: string | null; related_task_public_id: string | null;
  related_task_text: string; created_at: string; updated_at: string;
  issue_status: ProjectIssueStatus;
  project_id: number; equipment_scope: IssueEquipmentSelection["equipmentScope"];
  lifecycle_state: "ACTIVE" | "DELETED"; deleted_at: string | null;
  credential_state: "UNSET" | "ACTIVE"; credential_version: number;
  password_kdf: string | null; password_salt: Buffer | null; password_hash: Buffer | null;
  scrypt_n: number | null; scrypt_r: number | null; scrypt_p: number | null;
  scrypt_key_length: number | null;
}
type Clock = () => Date;
const missingMessage = "Issue를 찾을 수 없습니다.";
const invalidPasswordMessage = "Issue 비밀번호를 확인해 주세요.";

function dto(row: IssueRow, selection: IssueEquipmentSelection): ProjectIssueDto {
  return {
    ...selection, issueId: row.public_id, title: row.title, description: row.description, descriptionFormat: row.description_format,
    credentialState: row.credential_state === "ACTIVE" ? "protected" : "unconfigured",
    reporterName: row.reporter_name, reporterResourceId: row.reporter_resource_public_id,
    assigneeName: row.assignee_name, assigneeResourceId: row.assignee_resource_public_id,
    occurredOn: row.occurred_on, status: row.issue_status,
    completed: row.completed === 1, completedOn: row.completed_on,
    relatedTaskId: row.related_task_public_id, relatedTaskText: row.related_task_text,
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
function invalid(message = "Issue 입력값을 확인해 주세요."): never {
  throw new PublicApiError(400, "INVALID_ISSUE", message);
}
function objectBody(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) invalid();
  return raw as Record<string, unknown>;
}
function textField(value: unknown, maximum: number, required = false): string {
  if (typeof value !== "string") invalid();
  const result = (value as string).trim();
  if (Array.from(result).length > maximum || (required && !result) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(result)) invalid();
  return result;
}
function descriptionValue(value: unknown, format: DescriptionFormat): string {
  if (format === "plain") return textField(value, 4000);
  if (typeof value !== "string" || Array.from(value).length > 4000 ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) ||
    !isSafeMarkdownDescription(value)) invalid("Markdown 본문은 HTML/이미지/위험한 링크를 포함할 수 없습니다.");
  return value;
}
function dateField(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) invalid("날짜는 YYYY-MM-DD 형식이어야 합니다.");
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) invalid("실제 존재하는 날짜를 입력해 주세요.");
  return value;
}
function reference(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || !isCanonicalUuidV4(value)) invalid("원본 리소스·Task ID를 확인해 주세요.");
  return value;
}
export function projectIssueToday(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const find = (name: string) => parts.find(part => part.type === name)?.value ?? "";
  return find("year") + "-" + find("month") + "-" + find("day");
}
export function parseProjectIssueInput(raw: unknown): ProjectIssueInput {
  const data = objectBody(raw);
  const keys = ["title", "description", "reporterName", "reporterResourceId", "assigneeName",
    "assigneeResourceId", "occurredOn", "completed", "completedOn", "relatedTaskId", "relatedTaskText"];
  const equipmentKeys = ["equipmentScope", "equipmentIds", "equipmentTypeCodes"];
  const equipmentCount = equipmentKeys.filter(key => Object.hasOwn(data, key)).length;
  if (equipmentCount !== 0 && equipmentCount !== 3) invalid();
  let equipment: IssueEquipmentSelection | undefined;
  if (equipmentCount) {
    const scope = data.equipmentScope;
    if (scope !== "none" && scope !== "selected" && scope !== "all") invalid();
    const array = (value: unknown, kind: "uuid" | "code"): string[] => {
      if (!Array.isArray(value) || value.length > 1000) invalid();
      if (value.some(item => typeof item !== "string" || (kind === "uuid"
        ? !isCanonicalUuidV4(item) : !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(item)))) invalid();
      if (new Set(value).size !== value.length) invalid();
      return [...value].sort();
    };
    equipment = { equipmentScope: scope, equipmentIds: array(data.equipmentIds, "uuid"),
      equipmentTypeCodes: array(data.equipmentTypeCodes, "code") };
    const count = equipment.equipmentIds.length + equipment.equipmentTypeCodes.length;
    if (count > 1000 || (scope === "selected" ? count === 0 : count !== 0)) invalid();
  }
  const hasStatus = Object.prototype.hasOwnProperty.call(data, "status");
  const hasFormat = Object.prototype.hasOwnProperty.call(data, "descriptionFormat");
  const descriptionFormat = hasFormat ? data.descriptionFormat : undefined;
  if (hasFormat && descriptionFormat !== "plain" && descriptionFormat !== "markdown") invalid();
  if (Object.keys(data).length !== keys.length + equipmentCount + (hasStatus ? 1 : 0) + (hasFormat ? 1 : 0) ||
      Object.keys(data).some(key => !keys.includes(key) && !equipmentKeys.includes(key) && key !== "status" && key !== "descriptionFormat")) invalid();
  if (typeof data.completed !== "boolean") invalid();
  const status: ProjectIssueStatus = hasStatus ? data.status as ProjectIssueStatus :
    (data.completed ? "completed" : "registered");
  if (!["registered", "in_progress", "completed"].includes(status))
    invalid("Issue 상태를 확인해 주세요.");
  const completedOn = data.completedOn === null ? null : dateField(data.completedOn);
  if ((status === "completed") !== data.completed || data.completed !== (completedOn !== null))
    invalid("Issue 상태·완료 여부·완료일을 함께 지정해 주세요.");
  return {
    ...equipment,
    title: textField(data.title, 160, true),
    description: descriptionValue(data.description, descriptionFormat === "markdown" ? "markdown" : "plain"),
    ...(hasFormat ? { descriptionFormat: descriptionFormat as DescriptionFormat } : {}),
    reporterName: textField(data.reporterName, 120),
    reporterResourceId: reference(data.reporterResourceId),
    assigneeName: textField(data.assigneeName, 120),
    assigneeResourceId: reference(data.assigneeResourceId),
    occurredOn: dateField(data.occurredOn),
    status,
    completed: data.completed,
    completedOn,
    relatedTaskId: reference(data.relatedTaskId),
    relatedTaskText: textField(data.relatedTaskText, 200),
  };
}
function passwordField(raw: unknown): string {
  // Reuse the existing well-formed Unicode check before KDF; reject lone
  // surrogates so replacement-character encoding cannot alias credentials.
  const parsed = parseUnlockProjectInput({ editPassword: raw });
  if (!parsed.success || typeof raw !== "string" || Array.from(raw).length < 8 ||
    Array.from(raw).length > 128 || Buffer.byteLength(raw, "utf8") > 512 ||
    /[\u0000-\u001f\u007f]/.test(raw)) {
    invalid("비밀번호는 제어문자 없이 8~128자로 입력해 주세요.");
  }
  return raw;
}
function projectPasswordField(raw: unknown): string {
  // Existing Project credentials (1–12 code points) may contain tabs/newlines.
  // Match the canonical unlock parser, not the stricter new Issue password policy.
  const parsed = parseUnlockProjectInput({ editPassword: raw });
  if (!parsed.success || !parsed.data.editPassword)
    invalid("프로젝트 비밀번호를 확인해 주세요.");
  return parsed.data.editPassword;
}
function passwordConfirmation(password: string, confirmation: unknown): void {
  if (typeof confirmation !== "string" || confirmation !== password)
    invalid("비밀번호 확인이 일치하지 않습니다.");
}
export function parseIssueCreateRequest(raw: unknown): { input: ProjectIssueInput; password: string } {
  const { issuePassword, confirmIssuePassword, ...fields } = objectBody(raw);
  const input = parseProjectIssueInput(fields);
  const password = passwordField(issuePassword);
  passwordConfirmation(password, confirmIssuePassword);
  return { input, password };
}
export function parseIssueUpdateRequest(raw: unknown): { input: ProjectIssueInput; password: string } {
  const { issuePassword, ...fields } = objectBody(raw);
  return { input: parseProjectIssueInput(fields), password: passwordField(issuePassword) };
}
export function parseIssueDeleteRequest(raw: unknown): { password: string } {
  const data = objectBody(raw);
  if (Object.keys(data).length !== 1) invalid();
  return { password: passwordField(data.issuePassword) };
}
export function parseIssueCredentialRequest(raw: unknown): {
  operation: "initialize" | "reset"; projectPassword: string; newPassword: string;
} {
  const data = objectBody(raw);
  if (Object.keys(data).length !== 4 ||
    !Object.keys(data).every(key => ["operation", "projectPassword", "newPassword", "confirmPassword"].includes(key)) ||
    (data.operation !== "initialize" && data.operation !== "reset"))
    invalid();
  const newPassword = passwordField(data.newPassword);
  passwordConfirmation(newPassword, data.confirmPassword);
  return { operation: data.operation, projectPassword: projectPasswordField(data.projectPassword), newPassword };
}
export function parseProjectIssueQuery(params: URLSearchParams): ProjectIssueQuery {
  const allowed = new Set(["q", "status", "page", "limit"]);
  for (const key of params.keys()) if (!allowed.has(key) || params.getAll(key).length !== 1) invalid("검색 조건이 올바르지 않습니다.");
  const q = params.get("q") ?? "", status = params.get("status") ?? "all";
  const p = params.get("page") ?? "1", l = params.get("limit") ?? "20";
  if (Array.from(q).length > 160 || !["all", "open", "registered", "in_progress", "completed"].includes(status) ||
    !/^[1-9]\d*$/.test(p) || !["10", "20", "50", "100"].includes(l) ||
    !Number.isSafeInteger(Number(p)) || Number(p) > 100000) invalid("검색 조건이 올바르지 않습니다.");
  return { q: q.trim(), status: status as ProjectIssueQuery["status"],
    page: Number(p), limit: Number(l) as ProjectIssueQuery["limit"] };
}
function persistedIssueCredential(row: IssueRow | undefined): PersistedPasswordRecord | undefined {
  if (!row || row.credential_state !== "ACTIVE") return undefined;
  return {
    algorithm: row.password_kdf ?? "", salt: row.password_salt as Buffer,
    hash: row.password_hash as Buffer, n: row.scrypt_n ?? 0, r: row.scrypt_r ?? 0,
    p: row.scrypt_p ?? 0, keyLength: row.scrypt_key_length ?? 0,
  };
}
function sameCredential(a: IssueRow, b: IssueRow): boolean {
  return a.credential_state === "ACTIVE" && b.credential_state === "ACTIVE" &&
    a.credential_version === b.credential_version &&
    Buffer.isBuffer(a.password_hash) && Buffer.isBuffer(b.password_hash) &&
    Buffer.isBuffer(a.password_salt) && Buffer.isBuffer(b.password_salt) &&
    a.password_hash.equals(b.password_hash) && a.password_salt.equals(b.password_salt);
}
function passwordSql(hash: PasswordHashRecord) {
  return {
    passwordKdf: hash.algorithm, passwordSalt: hash.salt, passwordHash: hash.hash,
    scryptN: hash.n, scryptR: hash.r, scryptP: hash.p, scryptKeyLength: hash.keyLength,
  };
}
export class ProjectIssueService {
  private readonly projects: ProjectRepository;
  private readonly sessions: EditSessionRepository;
  constructor(private readonly database: Database.Database,
    private readonly options: {
      clock?: Clock; generateId?: () => string;
      hashPassword?: (value: string) => Promise<PasswordHashRecord>;
      verifyPassword?: (value: string, stored: PersistedPasswordRecord | undefined) => Promise<boolean>;
      verifyProjectPassword?: (value: string, stored: PersistedPasswordRecord | undefined) => Promise<boolean>;
    } = {}) {
    this.projects = new ProjectRepository(database);
    this.sessions = new EditSessionRepository(database);
  }
  private selection(row: IssueRow): IssueEquipmentSelection {
    return { equipmentScope: row.equipment_scope,
      equipmentIds: (this.database.prepare("SELECT equipment_public_id AS id FROM project_issue_equipment WHERE project_id=? AND issue_public_id=? ORDER BY equipment_public_id").all(row.project_id, row.public_id) as {id:string}[]).map(item => item.id),
      equipmentTypeCodes: (this.database.prepare("SELECT equipment_type_code AS code FROM project_issue_equipment_types WHERE project_id=? AND issue_public_id=? ORDER BY equipment_type_code").all(row.project_id, row.public_id) as {code:string}[]).map(item => item.code) };
  }
  private dto(row: IssueRow): ProjectIssueDto { return dto(row, this.selection(row)); }
  equipmentOptions(publicId: string, taskId?: string, readAuthorization?: AuthorizedEditSession): IssueEquipmentOptionsResponse {
    return this.database.transaction(() => {
      const project = this.projects.findByPublicId(publicId);
      if (!project) throw new PublicApiError(404, "PROJECT_NOT_FOUND", "프로젝트를 찾을 수 없습니다.");
      this.currentReadProject(publicId, project.revision, readAuthorization);
      if (taskId && !this.database.prepare("SELECT 1 FROM tasks WHERE project_id=? AND public_id=?").get(project.id, taskId))
        invalid("다른 프로젝트의 Task 또는 삭제된 Task는 연결할 수 없습니다.");
      const logistics = new LogisticsService(this.database);
      const catalog = new LogisticsTypeCatalogRepository(this.database);
      return { data: { projectRevision: project.revision, catalogRevision: catalog.getRevision(),
        equipment: logistics.getLogisticsDto(project.id).equipment.map(({id,code,name,model,equipmentType,active,translations}) => ({id,code,name,model,equipmentType,active,...(translations ? {translations} : {})})),
        equipmentTypes: catalog.list("equipment").map(({code,name,active,sortOrder,translations}) => ({code,name,active,sortOrder,...(translations ? {translations} : {})})),
        initialEquipmentIds: taskId ? logistics.getTaskLogisticsLinks(project.id, taskId).effectiveEquipmentIds : [],
      } };
    }).deferred();
  }
  private writeSelection(projectId: number, issueId: string, input: ProjectIssueInput, previous?: IssueRow): void {
    if (input.equipmentScope === undefined && previous) return;
    const selection: IssueEquipmentSelection = { equipmentScope: input.equipmentScope ?? "none",
      equipmentIds: input.equipmentIds ?? [], equipmentTypeCodes: input.equipmentTypeCodes ?? [] };
    const old = previous ? this.selection(previous) : undefined;
    for (const id of selection.equipmentIds) {
      const equipment = this.database.prepare("SELECT active FROM project_equipment WHERE project_id=? AND public_id=?").get(projectId,id) as {active:number}|undefined;
      if (!equipment || (!equipment.active && !old?.equipmentIds.includes(id))) invalid("선택한 설비를 사용할 수 없습니다.");
    }
    for (const code of selection.equipmentTypeCodes) {
      const type = this.database.prepare("SELECT active FROM logistics_equipment_types WHERE code=?").get(code) as {active:number}|undefined;
      if (!type || (!type.active && !old?.equipmentTypeCodes.includes(code))) invalid("선택한 설비 유형을 사용할 수 없습니다.");
    }
    this.database.prepare("DELETE FROM project_issue_equipment WHERE project_id=? AND issue_public_id=?").run(projectId,issueId);
    this.database.prepare("DELETE FROM project_issue_equipment_types WHERE project_id=? AND issue_public_id=?").run(projectId,issueId);
    this.database.prepare("UPDATE project_issues SET equipment_scope=? WHERE project_id=? AND public_id=?").run(selection.equipmentScope,projectId,issueId);
    const equipment = this.database.prepare("INSERT INTO project_issue_equipment VALUES(?,?,?)");
    const types = this.database.prepare("INSERT INTO project_issue_equipment_types VALUES(?,?,?)");
    selection.equipmentIds.forEach(id => equipment.run(projectId,issueId,id));
    selection.equipmentTypeCodes.forEach(code => types.run(projectId,issueId,code));
  }
  private findIssue(projectId: number, issueId: string): IssueRow {
    const row = this.database.prepare(
      "SELECT * FROM project_issues WHERE project_id = ? AND public_id = ? AND lifecycle_state = 'ACTIVE'"
    ).get(projectId, issueId) as IssueRow | undefined;
    if (!row) throw new PublicApiError(404, "ISSUE_NOT_FOUND", missingMessage);
    return row;
  }
  list(publicId: string, query: ProjectIssueQuery): ProjectIssueListResponse {
    return this.database.transaction(() => {
      const project = this.projects.findByPublicId(publicId);
      if (!project) throw new PublicApiError(404, "PROJECT_NOT_FOUND", "프로젝트를 찾을 수 없습니다.");
      const summary = this.database.prepare(`
        SELECT COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN issue_status='completed' THEN 1 ELSE 0 END), 0) AS completed,
          COALESCE(SUM(CASE WHEN issue_status='in_progress' THEN 1 ELSE 0 END), 0) AS inProgress,
          COALESCE(SUM(CASE WHEN issue_status='registered' THEN 1 ELSE 0 END), 0) AS registered
        FROM project_issues WHERE project_id = ? AND lifecycle_state = 'ACTIVE'
      `).get(project.id) as ProjectIssueListResponse["data"]["summary"];
      const where = ["project_id = @projectId", "lifecycle_state = 'ACTIVE'"];
      const params: Record<string, unknown> = { projectId: project.id };
      if (query.status === "open") where.push("issue_status != 'completed'");
      else if (query.status !== "all") { where.push("issue_status = @issueStatus"); params.issueStatus = query.status; }
      if (query.q) { params.q = query.q; where.push("(instr(lower(title),lower(@q)) > 0 OR instr(lower(description),lower(@q)) > 0 OR instr(lower(reporter_name),lower(@q)) > 0 OR instr(lower(assignee_name),lower(@q)) > 0 OR instr(lower(related_task_text),lower(@q)) > 0)"); }
      const predicate = where.join(" AND ");
      const total = (this.database.prepare("SELECT COUNT(*) AS count FROM project_issues WHERE " + predicate)
        .get(params) as { count: number }).count;
      const offset = (query.page - 1) * query.limit;
      const rows = this.database.prepare("SELECT * FROM project_issues WHERE " + predicate +
        " ORDER BY created_at DESC, id DESC LIMIT @limit OFFSET @offset")
        .all({ ...params, limit: query.limit, offset }) as IssueRow[];
      return { data: {
        projectRevision: project.revision, summary, total, page: query.page, limit: query.limit,
        issues: rows.map(row => this.dto(row)),
      } };
    }).deferred();
  }
  private current(authorization: AuthorizedEditSession, expectedRevision: number, now: Date) {
    const project = this.projects.findCredentialById(authorization.projectId);
    const session = this.sessions.findById(authorization.sessionId);
    if (!project || !session || project.publicId !== authorization.projectPublicId ||
      project.authVersion !== authorization.projectAuthVersion ||
      session.projectId !== project.id || session.authVersion !== project.authVersion ||
      !session.tokenHash.equals(authorization.tokenHash) || session.revokedAt !== null ||
      !Number.isFinite(Date.parse(session.expiresAt)) || Date.parse(session.expiresAt) <= now.getTime()) {
      throw new PublicApiError(401, "EDIT_SESSION_REQUIRED", "유효한 프로젝트 편집 세션이 필요합니다.");
    }
    if (project.revision !== expectedRevision)
      throw new PublicApiError(412, "REVISION_MISMATCH", "프로젝트가 변경되었습니다. 새로고침해 주세요.");
    return project;
  }
  private currentReadProject(
    publicId: string, revision: number, readAuthorization?: AuthorizedEditSession,
  ) {
    const project = this.projects.findByPublicId(publicId);
    if (!project) throw new PublicApiError(404, "PROJECT_NOT_FOUND", "프로젝트를 찾을 수 없습니다.");
    if (project.visibility !== "public") {
      if (project.visibility !== "private" || !readAuthorization)
        throw new PublicApiError(401, "PROJECT_LOCKED", "이 프로젝트는 잠겨 있습니다.");
      // A private project still requires its own current read grant after the KDF.
      return this.current(readAuthorization, revision, (this.options.clock ?? (() => new Date()))());
    }
    if (project.revision !== revision)
      throw new PublicApiError(412, "REVISION_MISMATCH", "프로젝트가 변경되었습니다. 새로고침해 주세요.");
    return project;
  }
  private resolveInput(projectId: number, input: ProjectIssueInput): ProjectIssueInput {
    const resolvePerson = (resourceId: string | null, typed: string): string => {
      if (!resourceId) return typed;
      // Only project-visible resources (not the entire global catalog) can be referenced.
      const row = this.database.prepare(`
        SELECT r.name FROM resources r WHERE r.public_id = ? AND (
          EXISTS(SELECT 1 FROM project_resource_memberships m WHERE m.project_id = ? AND m.resource_id = r.id)
          OR EXISTS(SELECT 1 FROM task_assignments a WHERE a.project_id = ? AND a.resource_id = r.id)
          OR EXISTS(SELECT 1 FROM project_equipment_resource_roles e WHERE e.project_id = ? AND e.resource_id = r.id)
          OR EXISTS(SELECT 1 FROM project_system_resource_roles s WHERE s.project_id = ? AND s.resource_id = r.id)
        )
      `).get(resourceId, projectId, projectId, projectId, projectId) as { name: string } | undefined;
      if (!row) invalid("선택한 리소스는 현재 프로젝트에서 사용할 수 없습니다.");
      return row.name;
    };
    let relatedTaskText = input.relatedTaskText;
    if (input.relatedTaskId) {
      const row = this.database.prepare("SELECT name FROM tasks WHERE project_id = ? AND public_id = ?")
        .get(projectId, input.relatedTaskId) as { name: string } | undefined;
      if (!row) invalid("다른 프로젝트의 Task 또는 삭제된 Task는 연결할 수 없습니다.");
      relatedTaskText = row.name;
    }
    return { ...input,
      reporterName: resolvePerson(input.reporterResourceId, input.reporterName),
      assigneeName: resolvePerson(input.assigneeResourceId, input.assigneeName),
      relatedTaskText,
    };
  }
  private issueParams(projectId: number, input: ProjectIssueInput, issueId: string, nowText: string) {
    // Keep the new status in a single SQL parameter, without passing the
    // transport-only "status" key to better-sqlite3's strict named binding.
    const { status, descriptionFormat, equipmentScope: _scope, equipmentIds: _ids, equipmentTypeCodes: _codes, ...fields } = input;
    void _scope; void _ids; void _codes;
    return {
      projectId, ...fields, descriptionFormat: descriptionFormat ?? "plain", issueStatus: status ?? (input.completed ? "completed" : "registered"),
      completed: input.completed ? 1 : 0,
      issueId, createdAt: nowText, updatedAt: nowText,
    };
  }
  private advance(projectId: number, expectedRevision: number, nowText: string): number {
    const updated = this.projects.advanceRevision(projectId, expectedRevision, nowText);
    if (!updated) throw new PublicApiError(412, "REVISION_MISMATCH", "프로젝트가 변경되었습니다.");
    return updated.revision;
  }
  async create(publicId: string, expectedRevision: number,
    rawInput: ProjectIssueInput, password: string,
    readAuthorization?: AuthorizedEditSession): Promise<ProjectIssueMutationResponse> {
    const hashed = await (this.options.hashPassword ?? hashEditPassword)(password);
    return this.database.transaction(() => {
      const now = (this.options.clock ?? (() => new Date()))();
      const nowText = now.toISOString();
      const project = this.currentReadProject(publicId, expectedRevision, readAuthorization);
      const input = this.resolveInput(project.id, parseProjectIssueInput(rawInput));
      const issueId = (this.options.generateId ?? randomUUID)();
      if (!isCanonicalUuidV4(issueId)) invalid("Issue ID가 올바르지 않습니다.");
      const params = { ...this.issueParams(project.id, input, issueId, nowText), ...passwordSql(hashed) };
      this.database.prepare(
        "INSERT INTO project_issues(public_id, project_id, title, description, description_format, reporter_name, reporter_resource_public_id, assignee_name, assignee_resource_public_id, occurred_on, issue_status, completed, completed_on, related_task_public_id, related_task_text, created_at, updated_at, credential_state, credential_version, password_kdf, password_salt, password_hash, scrypt_n, scrypt_r, scrypt_p, scrypt_key_length) VALUES(@issueId,@projectId,@title,@description,@descriptionFormat,@reporterName,@reporterResourceId,@assigneeName,@assigneeResourceId,@occurredOn,@issueStatus,@completed,@completedOn,@relatedTaskId,@relatedTaskText,@createdAt,@updatedAt,'ACTIVE',1,@passwordKdf,@passwordSalt,@passwordHash,@scryptN,@scryptR,@scryptP,@scryptKeyLength)"
      ).run(params);
      this.writeSelection(project.id, issueId, input);
      return { data: { projectRevision: this.advance(project.id, expectedRevision, nowText),
        issue: this.dto(this.findIssue(project.id, issueId)) } };
    }).immediate();
  }
  private async requireIssuePassword(publicId: string, issueId: string, password: string): Promise<IssueRow> {
    const project = this.projects.findByPublicId(publicId);
    if (!project) throw new PublicApiError(404, "PROJECT_NOT_FOUND", "프로젝트를 찾을 수 없습니다.");
    const row = this.findIssue(project.id, issueId);
    if (row.credential_state !== "ACTIVE")
      throw new PublicApiError(409, "ISSUE_PASSWORD_NOT_SET", "기존 Issue는 프로젝트 편집 권한으로 비밀번호를 최초 설정해야 합니다.");
    const valid = await (this.options.verifyPassword ?? verifyEditPassword)(password, persistedIssueCredential(row));
    if (!valid) throw new PublicApiError(401, "ISSUE_PASSWORD_INVALID", invalidPasswordMessage);
    return row;
  }
  private requireUnchangedIssue(projectId: number, issueId: string, original: IssueRow): IssueRow {
    const current = this.findIssue(projectId, issueId);
    if (!sameCredential(original, current))
      throw new PublicApiError(401, "ISSUE_PASSWORD_INVALID", invalidPasswordMessage);
    return current;
  }
  async update(publicId: string, issueId: string, expectedRevision: number,
    rawInput: ProjectIssueInput, password: string,
    readAuthorization?: AuthorizedEditSession): Promise<ProjectIssueMutationResponse> {
    const initial = await this.requireIssuePassword(publicId, issueId, password);
    return this.database.transaction(() => {
      const nowText = (this.options.clock ?? (() => new Date()))().toISOString();
      const project = this.currentReadProject(publicId, expectedRevision, readAuthorization);
      const previous = this.requireUnchangedIssue(project.id, issueId, initial);
      const input = this.resolveInput(project.id, parseProjectIssueInput(rawInput));
      // Legacy full PATCH without a format must not downgrade unchanged Markdown.
      if (rawInput.descriptionFormat === undefined && input.description === initial.description.trim() && initial.description_format === "markdown") {
        input.description = initial.description;
        input.descriptionFormat = "markdown";
      } else input.descriptionFormat ??= input.description === initial.description ? initial.description_format : "plain";
      const params = this.issueParams(project.id, input, issueId, nowText);
      const result = this.database.prepare(
        "UPDATE project_issues SET title=@title, description=@description, description_format=@descriptionFormat, reporter_name=@reporterName, reporter_resource_public_id=@reporterResourceId, assignee_name=@assigneeName, assignee_resource_public_id=@assigneeResourceId, occurred_on=@occurredOn, issue_status=@issueStatus, completed=@completed, completed_on=@completedOn, related_task_public_id=@relatedTaskId, related_task_text=@relatedTaskText, updated_at=@updatedAt WHERE public_id=@issueId AND project_id=@projectId AND lifecycle_state='ACTIVE'"
      ).run(params);
      if (result.changes !== 1) throw new PublicApiError(404, "ISSUE_NOT_FOUND", missingMessage);
      this.writeSelection(project.id, issueId, input, previous);
      return { data: { projectRevision: this.advance(project.id, expectedRevision, nowText),
        issue: this.dto(this.findIssue(project.id, issueId)) } };
    }).immediate();
  }
  async softDelete(publicId: string, issueId: string, expectedRevision: number,
    password: string, readAuthorization?: AuthorizedEditSession): Promise<{ data: { projectRevision: number; deleted: true } }> {
    const initial = await this.requireIssuePassword(publicId, issueId, password);
    return this.database.transaction(() => {
      const nowText = (this.options.clock ?? (() => new Date()))().toISOString();
      const project = this.currentReadProject(publicId, expectedRevision, readAuthorization);
      this.requireUnchangedIssue(project.id, issueId, initial);
      const result = this.database.prepare(
        "UPDATE project_issues SET lifecycle_state='DELETED', deleted_at=? WHERE project_id=? AND public_id=? AND lifecycle_state='ACTIVE'"
      ).run(nowText, project.id, issueId);
      if (result.changes !== 1) throw new PublicApiError(404, "ISSUE_NOT_FOUND", missingMessage);
      return { data: { projectRevision: this.advance(project.id, expectedRevision, nowText), deleted: true as const } };
    }).immediate();
  }
  /** Explicit manager recovery. Project edit session + current project password are both required. */
  async manageCredential(authorization: AuthorizedEditSession, issueId: string,
    expectedRevision: number, operation: "initialize" | "reset", projectPassword: string,
    newPassword: string, requestId: string): Promise<ProjectIssueMutationResponse> {
    const before = this.projects.findCredentialById(authorization.projectId);
    const record = before && {
      algorithm: before.passwordKdf, salt: before.passwordSalt, hash: before.passwordHash,
      n: before.scryptN, r: before.scryptR, p: before.scryptP, keyLength: before.scryptKeyLength,
    };
    const verified = await (this.options.verifyProjectPassword ?? verifyEditPassword)(projectPassword, record);
    if (!verified || !before)
      throw new PublicApiError(401, "ISSUE_MANAGER_PASSWORD_INVALID", "프로젝트 비밀번호를 확인해 주세요.");
    const hash = await (this.options.hashPassword ?? hashEditPassword)(newPassword);
    return this.database.transaction(() => {
      const now = (this.options.clock ?? (() => new Date()))();
      const nowText = now.toISOString();
      const project = this.current(authorization, expectedRevision, now);
      if (project.authVersion !== before.authVersion ||
        !project.passwordHash.equals(before.passwordHash) || !project.passwordSalt.equals(before.passwordSalt))
        throw new PublicApiError(401, "ISSUE_MANAGER_PASSWORD_INVALID", "프로젝트 비밀번호를 확인해 주세요.");
      const issue = this.findIssue(project.id, issueId);
      if ((operation === "initialize" && issue.credential_state !== "UNSET") ||
        (operation === "reset" && issue.credential_state !== "ACTIVE"))
        throw new PublicApiError(409, "ISSUE_CREDENTIAL_STATE_CONFLICT", "비밀번호 상태가 변경되었습니다. 새로고침해 주세요.");
      this.database.prepare(
        "UPDATE project_issues SET credential_state='ACTIVE', credential_version=credential_version+1, password_kdf=@passwordKdf, password_salt=@passwordSalt, password_hash=@passwordHash, scrypt_n=@scryptN, scrypt_r=@scryptR, scrypt_p=@scryptP, scrypt_key_length=@scryptKeyLength, updated_at=@updatedAt WHERE id=@issueRowId"
      ).run({ issueRowId: issue.id, updatedAt: nowText, ...passwordSql(hash) });
      this.database.prepare(
        "INSERT INTO project_issue_credential_audit(project_id, issue_id, action, edit_session_id, request_id, created_at) VALUES(?, ?, ?, ?, ?, ?)"
      ).run(project.id, issue.id, operation === "initialize" ? "INITIALIZE" : "RESET",
        authorization.sessionId, requestId, nowText);
      return { data: { projectRevision: this.advance(project.id, expectedRevision, nowText),
        issue: this.dto(this.findIssue(project.id, issueId)) } };
    }).immediate();
  }
}
