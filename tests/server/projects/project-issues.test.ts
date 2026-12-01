import { createHash, randomUUID } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type Database from "better-sqlite3";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openDatabase } from "../../../src/server/db/core";
import { runMigrations } from "../../../src/server/db/migrations";
import { insertHistoricalPublicProject } from "../../fixtures/legacy-project";
import { TaskFieldProjectService } from "../../../src/server/projects/task-field-project-service";
import {
  ProjectIssueService, parseProjectIssueInput, parseProjectIssueQuery,
  parseIssueCreateRequest, parseIssueUpdateRequest, parseIssueDeleteRequest,
  parseIssueCredentialRequest, projectIssueToday,
} from "../../../src/server/projects/project-issue-service-core";
import { handleProjectIssues } from "../../../src/server/projects/project-issue-handlers-core";
import { resolveIssueEquipmentIds } from "../../../src/contracts/issue-equipment-selection";
import { LogisticsRepository } from "../../../src/server/repositories/logistics-repository-core";
import { LogisticsService } from "../../../src/server/logistics/logistics-service-core";
import { ResourceCatalogRepository } from "../../../src/server/repositories/resource-catalog-repository-core";
import { editSessionCookieName } from "../../../src/server/security/cookie-core";
import { issueCreateGlobalRateLimiter, issueCreateProjectRateLimiter } from "../../../src/server/security/rate-limit-core";

const now = "2026-10-28T01:00:00.000Z";
const clock = () => new Date(now);
const migrationsDirectory = join(process.cwd(), "db/migrations");
const hashPassword = async () => ({
  algorithm: "scrypt" as const, salt: Buffer.alloc(16, 1), hash: Buffer.alloc(32, 2),
  n: 32768, r: 8, p: 3, keyLength: 32,
});
const issuePassword = "IssuePassword#123";
const issueHash = async (password: string) => ({
  algorithm: "scrypt" as const, salt: Buffer.alloc(16, 7),
  hash: createHash("sha256").update(password).digest(),
  n: 32768, r: 8, p: 3, keyLength: 32,
});
const issueVerify = async (candidate: string, record: { hash: Buffer } | undefined) =>
  Boolean(record?.hash?.equals(createHash("sha256").update(candidate).digest()));
const createBody = (override: Record<string, unknown> = {}) =>
  ({ ...input(override), issuePassword, confirmIssuePassword: issuePassword });
const updateBody = (override: Record<string, unknown> = {}) =>
  ({ ...input(override), issuePassword });
const databases: Database.Database[] = [];
afterEach(() => {
  for (const db of databases.splice(0)) db.close();
  vi.unstubAllEnvs();
  issueCreateGlobalRateLimiter.clear();
  issueCreateProjectRateLimiter.clear();
});

async function fixture() {
  const db = openDatabase({ filename: ":memory:", migrationsDirectory }).database;
  databases.push(db);
  const projects = new TaskFieldProjectService(db, { clock, hashPassword });
  const service = new ProjectIssueService(db, {
    clock, hashPassword: issueHash, verifyPassword: issueVerify,
    verifyProjectPassword: async (candidate: string) => candidate === "test",
  });
  const make = async (name: string) => {
    const created = await projects.create({ name, description: "", editPassword: "test" });
    const publicId = created.response.data.project.publicId;
    const authorized = projects.authorize(publicId, created.rawSessionToken);
    if (authorized.kind !== "authorized") throw new Error("test authorization");
    return { publicId, rawToken: created.rawSessionToken, authorization: authorized.authorization,
      revision: () => projects.getReadonlySnapshot(publicId)!.data.project.revision };
  };
  const a = await make("A"), b = await make("B");
  const base = "http://localhost:3012";
  const request = (method: string, body?: unknown, parameters: {
    p?: typeof a; revision?: number; origin?: string; token?: string;
    query?: string; issueId?: string;
  } = {}) => {
    const p = parameters.p ?? a;
    const path = "/api/projects/" + p.publicId + "/issues";
    return new Request(base + path + (parameters.issueId ? "/" + parameters.issueId : "") + (parameters.query ?? ""), {
      method, headers: {
        Origin: parameters.origin ?? base,
        Cookie: editSessionCookieName("test", new URL(base)) + "=" + (parameters.token ?? p.rawToken),
        "If-Match": '"' + (parameters.revision ?? p.revision()) + '"',
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  };
  const handle = (request: Request, p = a, issueId?: string, credentialAction = false) => handleProjectIssues(request, p.publicId, {
    service, projectService: projects, applicationBaseUrl: base, environment: "test",
  }, issueId, credentialAction);
  return { db, projects, service, a, b, request, handle };
}

function input(override: Record<string, unknown> = {}) {
  return {
    title: "차량 정지", description: "로그 https://example.com/issue/1",
    reporterName: "등록자", reporterResourceId: null,
    assigneeName: "담당자", assigneeResourceId: null,
    occurredOn: "2026-10-28", completed: false, completedOn: null,
    relatedTaskId: null, relatedTaskText: "자유 입력 Task", ...override,
  };
}

describe("#838-#840 project Issue persistence and API", () => {
  it("uses the project timezone and rejects malformed dates, completion, identity and query", () => {
    expect(projectIssueToday(clock())).toBe("2026-10-28");
    expect(() => parseProjectIssueInput(input({ occurredOn: "2026-02-30" }))).toThrow();
    expect(() => parseProjectIssueInput(input({ completed: true }))).toThrow();
    expect(parseProjectIssueInput(input()).status).toBe("registered");
    expect(parseProjectIssueInput(input({ status: "in_progress" })).status).toBe("in_progress");
    expect(parseProjectIssueInput(input({ status: "completed", completed: true, completedOn: "2026-10-28" })).status)
      .toBe("completed");
    expect(() => parseProjectIssueInput(input({ status: "in_progress", completed: true, completedOn: "2026-10-28" }))).toThrow();
    expect(() => parseProjectIssueInput(input({ status: "unknown" }))).toThrow();
    expect(() => parseProjectIssueQuery(new URLSearchParams("status=deleted"))).toThrow();
    expect(parseProjectIssueQuery(new URLSearchParams("status=registered")).status).toBe("registered");
    expect(() => parseProjectIssueInput(input({ completedOn: "2026-10-28" }))).toThrow();
    expect(() => parseProjectIssueInput(input({ reporterResourceId: "not-a-uuid" }))).toThrow();
    expect(() => parseProjectIssueInput({ ...input(), surprising: true })).toThrow();
    expect(() => parseProjectIssueQuery(new URLSearchParams("limit=200"))).toThrow();
    expect(() => parseProjectIssueQuery(new URLSearchParams("page=-1"))).toThrow();
    expect(() => parseProjectIssueQuery(new URLSearchParams("q=a&q=b"))).toThrow();
  });

  it("persists 23 searchable issues, paginates, and keeps the global numerator/denominator", async () => {
    const f = await fixture();
    const first = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input()), issuePassword);
    expect(first.data.issue).toMatchObject({ title: "차량 정지", completed: false, reporterName: "등록자" });
    expect(first.data.projectRevision).toBe(2);
    for (let index = 0; index < 22; index++) {
      await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({
        title: "문제 " + String(index).padStart(2, "0"),
        description: "재발 상황 " + index,
        completed: index < 11, completedOn: index < 11 ? "2026-10-28" : null,
      })), issuePassword);
    }
    const list = (query: string) => f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams(query))).data;
    const firstPage = list("limit=10&page=1");
    expect(firstPage.summary).toEqual({ total: 23, completed: 11, inProgress: 0, registered: 12 });
    expect(firstPage.total).toBe(23);
    expect(firstPage.issues).toHaveLength(10);
    expect(list("limit=10&page=2").issues).toHaveLength(10);
    expect(list("limit=10&page=3").issues).toHaveLength(3);
    expect(list("status=completed&limit=50").total).toBe(11);
    expect(list("status=completed").summary.total).toBe(23);
    expect(list("q=차량").total).toBe(1);
    expect(list("q=example.com").total).toBe(1);
    expect(list("q=담당자").total).toBe(23);
    expect(list("page=4&limit=10").issues).toHaveLength(0);
    const updated = await f.service.update(f.a.publicId, first.data.issue.issueId, f.a.revision(), parseProjectIssueInput(input({
      completed: true, completedOn: "2026-10-28", title: "다시 정상",
    })), issuePassword);
    expect(updated.data.issue).toMatchObject({ title: "다시 정상", completed: true });
    expect(list("status=completed").total).toBe(12);
    expect(f.service.list(f.b.publicId, parseProjectIssueQuery(new URLSearchParams())).data.summary.total).toBe(0);
  });

  it("checks current session, revision and cross-project Task; clears only deleted references", async () => {
    const f = await fixture();
    const otherTask = f.projects.createTask(f.b.authorization, f.b.revision(), {
      type: "task", name: "B 전용", externalId: "B", start: "2026-10-29", duration: 1, progress: 0,
    }).data.tasks.find(item => item.externalId === "B")!;
    await expect(f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({
      relatedTaskId: otherTask.taskId,
    })), issuePassword)).rejects.toThrow("Task");
    const ownTask = f.projects.createTask(f.a.authorization, f.a.revision(), {
      type: "task", name: "A 전용", externalId: "A", start: "2026-10-29", duration: 1, progress: 0,
    }).data.tasks.find(item => item.externalId === "A")!;
    const catalog = new ResourceCatalogRepository(f.db);
    const resource = catalog.insertResource({
      publicId: randomUUID(), name: "김개발", code: "DEV", description: "", now,
    });
    // A valid global Resource UUID belonging only to another project is still forbidden.
    const selectForeignResource = () => f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({
      reporterResourceId: resource.publicId, reporterName: "조작된 이름",
    })), issuePassword);
    await expect(selectForeignResource()).rejects.toThrow("현재 프로젝트");
    const registerResource = (projectId: number) => f.db.prepare(
      "INSERT INTO project_resource_memberships(project_id, resource_id, created_at) SELECT ?, id, ? FROM resources WHERE public_id = ?"
    ).run(projectId, now, resource.publicId);
    expect(registerResource(f.b.authorization.projectId).changes).toBe(1);
    await expect(selectForeignResource()).rejects.toThrow("현재 프로젝트");
    expect(registerResource(f.a.authorization.projectId).changes).toBe(1);
    const created = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({
      reporterResourceId: resource.publicId, reporterName: "조작된 이름",
      assigneeResourceId: resource.publicId, assigneeName: "조작된 이름",
      relatedTaskId: ownTask.taskId, relatedTaskText: "조작된 Task",
    })), issuePassword);
    expect(created.data.issue).toMatchObject({
      reporterName: "김개발", assigneeName: "김개발",
      relatedTaskText: "A 전용", relatedTaskId: ownTask.taskId,
    });
    await expect(f.service.create(f.a.publicId, f.a.revision() - 1,
      parseProjectIssueInput(input()), issuePassword)).rejects.toThrow("프로젝트가 변경");
    f.db.prepare("DELETE FROM tasks WHERE project_id=? AND public_id=?").run(f.a.authorization.projectId, ownTask.taskId);
    // Catalog deletion is only valid after both project memberships are unregistered.
    // Preserve the FK guard: never bypass or disable foreign-key checks for this fixture.
    const removedMemberships = f.db.prepare(
      "DELETE FROM project_resource_memberships WHERE resource_id = (SELECT id FROM resources WHERE public_id = ?)"
    ).run(resource.publicId);
    expect(removedMemberships.changes).toBe(2);
    expect(f.db.prepare("DELETE FROM resources WHERE public_id=?").run(resource.publicId).changes).toBe(1);
    const list = f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams())).data.issues;
    expect(list[0]).toMatchObject({ relatedTaskId: null, relatedTaskText: "A 전용",
      reporterResourceId: null, assigneeResourceId: null, reporterName: "김개발" });
    // Creating Issues must not require an EditSession or grant Task editing.
    const readOnlyCreated = await f.service.create(f.a.publicId, f.a.revision(),
      parseProjectIssueInput(input({ title: "읽기 전용 등록" })), issuePassword);
    expect(readOnlyCreated.data.issue.title).toBe("읽기 전용 등록");
  });

  it("enforces Origin, If-Match, read access, repeatable read, and no-store HTTP", async () => {
    const f = await fixture();
    const post = await f.handle(f.request("POST", createBody()));
    expect(post.status).toBe(201);
    expect(post.headers.get("cache-control")).toBe("private, no-store");
    const created = (await post.json()) as { data: { issue: { issueId: string }; projectRevision: number } };
    const get = await f.handle(f.request("GET", undefined, { query: "?limit=10" }));
    expect(get.status).toBe(200);
    expect(((await get.json()) as { data: { summary: { total: number } } }).data.summary.total).toBe(1);
    const forbidden = await f.handle(f.request("POST", createBody(), { origin: "https://evil.example" }));
    expect(forbidden.status).toBe(403);
    const withoutEditSession = await f.handle(f.request("POST", createBody({ title: "공개 조회자 Issue" }), { token: "no-session" }));
    expect(withoutEditSession.status).toBe(201);
    const noSessionPayload = await withoutEditSession.json() as { data: { issue: { title: string } } };
    expect(noSessionPayload.data.issue.title).toBe("공개 조회자 Issue");
    const stale = await f.handle(f.request("POST", createBody(), { revision: 1 }));
    expect(stale.status).toBe(412);
    const patch = await f.handle(f.request("PATCH", updateBody({ completed: true, completedOn: "2026-10-28" }), {
      issueId: created.data.issue.issueId,
    }), f.a, created.data.issue.issueId);
    expect(patch.status).toBe(200);
    const other = await f.handle(f.request("PATCH", updateBody(), {
      p: f.b, issueId: created.data.issue.issueId,
    }), f.b, created.data.issue.issueId);
    expect(other.status).toBe(404);
    const invalid = await f.handle(f.request("POST", { ...createBody(), complete: true }));
    expect(invalid.status).toBe(400);
  });
  it("#854 allows public Issue POST without editing, but still blocks private unauthorized reads/writes", async () => {
    const f = await fixture();
    const task = f.projects.createTask(f.a.authorization, f.a.revision(), {
      type: "task", name: "현재 작업", externalId: "CURRENT", start: "2026-10-29", duration: 1, progress: 0,
    }).data.tasks.find(item => item.externalId === "CURRENT")!;
    const created = await f.handle(f.request("POST", createBody({
      title: "Task 연결 생성", relatedTaskId: task.taskId, relatedTaskText: "조작된 레이블",
    }), { token: "invalid" }));
    expect(created.status).toBe(201);
    const posted = await created.json() as { data: { issue: { relatedTaskId: string; relatedTaskText: string } } };
    expect(posted.data.issue).toMatchObject({ relatedTaskId: task.taskId, relatedTaskText: task.name });
    // A protected project must not become public through Issue creation.
    f.db.prepare("UPDATE projects SET visibility = 'private' WHERE public_id = ?").run(f.a.publicId);
    const noRead = await f.handle(f.request("GET", undefined, { token: "invalid" }));
    expect(noRead.status).toBe(401);
    const noWrite = await f.handle(f.request("POST", createBody(), { token: "invalid" }));
    expect(noWrite.status).toBe(401);
    const authorized = await f.handle(f.request("POST", createBody()));
    expect(authorized.status).toBe(201);
  });

  it("#854 rate-limits public Issue POST independently of edit-session privileges", async () => {
    const f = await fixture();
    const results: number[] = [];
    for (let i = 0; i < 21; i++) {
      const response = await f.handle(f.request("POST", createBody({ title: "익명 신고 " + i }), { token: "invalid" }));
      results.push(response.status);
      if (i === 20) {
        expect(response.headers.get("Retry-After")).toMatch(/^[0-9]+$/);
        expect((await response.json()) as unknown).toMatchObject({
          error: { code: "ISSUE_CREATE_RATE_LIMITED" },
        });
      }
    }
    expect(results.slice(0, 20).every(status => status === 201)).toBe(true);
    expect(results[20]).toBe(429);
    expect(f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams())).data.summary.total).toBe(20);
  });

  it("#846 rejects malformed password payloads before mutation", () => {
    expect(() => parseIssueCreateRequest({ ...input(), issuePassword: "short", confirmIssuePassword: "short" })).toThrow();
    expect(() => parseIssueCreateRequest({ ...input(), issuePassword, confirmIssuePassword: "mismatch" })).toThrow();
    expect(() => parseIssueCreateRequest({ ...input(), issuePassword, confirmIssuePassword: issuePassword })).not.toThrow();
    expect(() => parseIssueUpdateRequest({ ...input(), issuePassword })).not.toThrow();
    expect(() => parseIssueDeleteRequest({ issuePassword, extra: 1 })).toThrow();
    expect(() => parseIssueCredentialRequest({ operation: "reset", projectPassword: "test",
      newPassword: issuePassword, confirmPassword: issuePassword })).not.toThrow();
    // #848 P2: project edit-passwords accept well-formed Unicode including control
    // characters under the existing unlock API contract; only new Issue passwords
    // are subject to the stricter 8–128 no-control rule.
    for (const existingProjectPassword of ["test\tpassword", "test\npassword", "한글\t\n비밀번호"]) {
      expect(parseIssueCredentialRequest({ operation: "reset",
        projectPassword: existingProjectPassword, newPassword: issuePassword,
        confirmPassword: issuePassword }).projectPassword).toBe(existingProjectPassword);
    }
    expect(() => parseIssueCredentialRequest({ operation: "reset", projectPassword: "\ud800",
      newPassword: issuePassword, confirmPassword: issuePassword })).toThrow();
    expect(() => parseIssueCreateRequest({ ...input(), issuePassword: "bad\ud800pass",
      confirmIssuePassword: "bad\ud800pass" })).toThrow();
  });

  it("#846 allows correct per-Issue password without edit session, never editor bypass, and tombstones list/KPI", async () => {
    const f = await fixture();
    const created = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input()), issuePassword);
    const issueId = created.data.issue.issueId;
    expect(created.data.issue.credentialState).toBe("protected");
    const stored = f.db.prepare("SELECT * FROM project_issues WHERE public_id = ?").get(issueId) as {
      password_hash: Buffer; password_salt: Buffer; credential_state: string; lifecycle_state: string;
    };
    expect(stored.password_hash).toBeInstanceOf(Buffer);
    expect(stored.password_salt).toHaveLength(16);
    expect(stored.lifecycle_state).toBe("ACTIVE");
    const get = await f.handle(f.request("GET"));
    expect(JSON.stringify(await get.json())).not.toContain("password_hash");
    expect(JSON.stringify(f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams())))).not.toContain("passwordSalt");

    const withoutEdit = { token: "invalid-session", issueId };
    const wrong = await f.handle(f.request("PATCH", { ...updateBody(), issuePassword: "Wrong12345" }, withoutEdit),
      f.a, issueId);
    expect(wrong.status).toBe(401);
    const correct = await f.handle(f.request("PATCH", updateBody({ completed: true, completedOn: "2026-10-28" }), withoutEdit),
      f.a, issueId);
    expect(correct.status).toBe(200);
    const edited = (await correct.json()) as { data: { projectRevision: number } };
    const stale = await f.handle(f.request("DELETE", { issuePassword }, { ...withoutEdit, revision: created.data.projectRevision }),
      f.a, issueId);
    expect(stale.status).toBe(412);
    const wrongDelete = await f.handle(f.request("DELETE", { issuePassword: "Wrong12345" }, withoutEdit), f.a, issueId);
    expect(wrongDelete.status).toBe(401);
    const deleted = await f.handle(f.request("DELETE", { issuePassword },
      { ...withoutEdit, revision: edited.data.projectRevision }), f.a, issueId);
    expect(deleted.status).toBe(200);
    expect((await deleted.json() as { data: { deleted: boolean } }).data.deleted).toBe(true);
    const tombstone = f.db.prepare("SELECT lifecycle_state, deleted_at, title, completed FROM project_issues WHERE public_id = ?")
      .get(issueId) as { lifecycle_state: string; deleted_at: string | null; title: string; completed: number };
    expect(tombstone).toMatchObject({ lifecycle_state: "DELETED", title: "차량 정지", completed: 1 });
    expect(tombstone.deleted_at).not.toBeNull();
    const retained = f.db.prepare("SELECT created_at, updated_at FROM project_issues WHERE public_id = ?")
      .get(issueId) as { created_at: string; updated_at: string };
    expect(retained.created_at).toBe(now);
    // Logical deletion must preserve the last content modification timestamp.
    expect(retained.updated_at).toBe(now);
    for (const query of ["", "status=open", "status=registered", "status=in_progress", "status=completed", "q=차량", "page=2&limit=10"]) {
      const result = f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams(query))).data;
      expect(result.summary).toEqual({ total: 0, completed: 0, inProgress: 0, registered: 0 });
      expect(result.total).toBe(0);
      expect(result.issues).toHaveLength(0);
    }
    const repeat = await f.handle(f.request("DELETE", { issuePassword }, withoutEdit), f.a, issueId);
    expect(repeat.status).toBe(404);
    const mutateGone = await f.handle(f.request("PATCH", updateBody(), withoutEdit), f.a, issueId);
    expect(mutateGone.status).toBe(404);
  });

  it("#846 isolates every Issue credential and rejects invalid Origin or private access", async () => {
    const f = await fixture();
    const a = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({ title: "A Issue" })), issuePassword);
    const b = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({ title: "B Issue" })), "IssuePassword#OTHER");
    const wrongOnA = await f.handle(f.request("PATCH", { ...updateBody(), issuePassword: "IssuePassword#OTHER" },
      { issueId: a.data.issue.issueId }), f.a, a.data.issue.issueId);
    expect(wrongOnA.status).toBe(401);
    const wrongOnB = await f.handle(f.request("DELETE", { issuePassword },
      { issueId: b.data.issue.issueId }), f.a, b.data.issue.issueId);
    expect(wrongOnB.status).toBe(401);
    const origin = await f.handle(f.request("PATCH", updateBody(), {
      issueId: a.data.issue.issueId, origin: "https://attacker.example",
    }), f.a, a.data.issue.issueId);
    expect(origin.status).toBe(403);
    // Simulate the existing Project visibility contract change; the Issue password
    // must never grant a private Project read session or mutation.
    f.db.prepare("UPDATE projects SET visibility = 'private', revision = revision + 1 WHERE id = ?")
      .run(f.a.authorization.projectId);
    const privateGet = await f.handle(f.request("GET", undefined, { token: "no-session" }));
    expect(privateGet.status).toBe(401);
    const privateWrite = await f.handle(f.request("PATCH", updateBody(), {
      issueId: a.data.issue.issueId, token: "no-session",
    }), f.a, a.data.issue.issueId);
    expect(privateWrite.status).toBe(401);
    const validPrivateWrite = await f.handle(f.request("PATCH", updateBody(), {
      issueId: a.data.issue.issueId,
    }), f.a, a.data.issue.issueId);
    expect(validPrivateWrite.status).toBe(200);
  });

  it("#846 rate-limits Issue password guesses with Retry-After and keeps underlying data unchanged", async () => {
    const { issuePasswordGlobalRateLimiter, issuePasswordPerIssueRateLimiter } =
      await import("../../../src/server/security/rate-limit-core");
    issuePasswordGlobalRateLimiter.clear(); issuePasswordPerIssueRateLimiter.clear();
    try {
      const f = await fixture();
      const created = await f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input()), issuePassword);
      const id = created.data.issue.issueId;
      for (let n = 0; n < 10; n++) {
        const result = await f.handle(f.request("PATCH",
          { ...updateBody({ title: "attacker" }), issuePassword: "WrongPassword" }, { issueId: id }), f.a, id);
        expect(result.status).toBe(401);
      }
      const throttled = await f.handle(f.request("PATCH", updateBody({ title: "attacker" }),
        { issueId: id }), f.a, id);
      expect(throttled.status).toBe(429);
      expect(Number(throttled.headers.get("retry-after"))).toBeGreaterThan(0);
      expect(f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams())).data.issues[0].title)
        .toBe("차량 정지");
    } finally {
      issuePasswordGlobalRateLimiter.clear(); issuePasswordPerIssueRateLimiter.clear();
    }
  });

  it("#846 upgrades a persisted migration-0032 Issue to UNSET without changing original content/checksum", async () => {
    const oldDir = mkdtempSync(join(tmpdir(), "issue-846-before-0033-"));
    try {
      for (const name of readdirSync(migrationsDirectory)) {
        if (/^\d{4}_.*\.sql$/.test(name) && Number(name.slice(0, 4)) <= 32) {
          copyFileSync(join(migrationsDirectory, name), join(oldDir, name));
        }
      }
      const db = openDatabase({ filename: ":memory:", migrationsDirectory: oldDir }).database;
      databases.push(db);
      const made = insertHistoricalPublicProject(db, { publicId: randomUUID(), name: "Legacy Issue Upgrade", description: "", passwordKdf: "scrypt", passwordSalt: Buffer.alloc(16, 1), passwordHash: Buffer.alloc(32, 2), scryptN: 32768, scryptR: 8, scryptP: 3, scryptKeyLength: 32, calendarTimezone: "Asia/Seoul", createdAt: now, updatedAt: now });
      const projectId = made.id;
      const id = randomUUID();
      db.prepare("INSERT INTO project_issues(public_id, project_id, title, occurred_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
        .run(id, projectId, "0032 원본 유지", "2026-10-28", now, now);
      const original = db.prepare("SELECT public_id, title, description, completed, completed_on, related_task_text, created_at, updated_at FROM project_issues WHERE public_id=?")
        .get(id);
      const checksum = db.prepare("SELECT checksum FROM schema_migrations WHERE version=32").pluck().get();
      expect(db.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(32);
      expect(runMigrations(db, migrationsDirectory).applied).toEqual(["0033_project_issue_credentials_soft_delete.sql", "0034_project_issue_business_status.sql", "0035_country_calendar_catalog.sql", "0036_display_name_translations.sql", "0037_project_workspace_tabs.sql", "0038_description_formats.sql", "0039_optional_equipment_process.sql", "0040_project_issue_equipment.sql", "0041_ui_translation_overrides.sql", "0042_retire_control_coordination.sql", "0043_work_area_equipment_types.sql", "0044_retire_shared_process_catalog.sql"]);
      expect(db.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(44);
      expect(db.prepare("SELECT checksum FROM schema_migrations WHERE version=32").pluck().get()).toBe(checksum);
      expect(db.prepare("SELECT public_id, title, description, completed, completed_on, related_task_text, created_at, updated_at FROM project_issues WHERE public_id=?")
        .get(id)).toEqual(original);
      expect(db.prepare("SELECT description_format FROM project_issues WHERE public_id=?").pluck().get(id)).toBe("plain");
      expect(db.prepare("SELECT credential_state, credential_version, password_hash, lifecycle_state, deleted_at FROM project_issues WHERE public_id=?")
        .get(id)).toEqual({ credential_state: "UNSET", credential_version: 0,
          password_hash: null, lifecycle_state: "ACTIVE", deleted_at: null });
      expect(db.pragma("foreign_key_check")).toEqual([]);
      expect(runMigrations(db, migrationsDirectory).applied).toEqual([]);
    } finally {
      rmSync(oldDir, { recursive: true, force: true });
    }
  });


  it("#849 persists all states, scopes filters/KPI and enforces password and SQL guards", async () => {
    const f = await fixture();
    const create = (status: "registered" | "in_progress" | "completed") =>
      f.service.create(f.a.publicId, f.a.revision(), parseProjectIssueInput(input({
        title: status, status, completed: status === "completed",
        completedOn: status === "completed" ? "2026-10-28" : null,
      })), issuePassword);
    const r = await create("registered");
    const p = await create("in_progress");
    const c = await create("completed");
    const list = (status = "all") => f.service.list(f.a.publicId,
      parseProjectIssueQuery(new URLSearchParams("status=" + status))).data;
    expect(list().summary).toEqual({ total: 3, completed: 1, inProgress: 1, registered: 1 });
    expect(list("open").issues.map(i => i.status).sort()).toEqual(["in_progress", "registered"]);
    expect(list("registered").issues.map(i => i.issueId)).toEqual([r.data.issue.issueId]);
    expect(list("in_progress").issues.map(i => i.issueId)).toEqual([p.data.issue.issueId]);
    expect(list("completed").issues.map(i => i.issueId)).toEqual([c.data.issue.issueId]);
    await expect(f.service.update(f.a.publicId, p.data.issue.issueId, f.a.revision(),
      parseProjectIssueInput(input({ status: "completed", completed: true, completedOn: "2026-10-28" })),
      "WrongPassword")).rejects.toThrow("비밀번호");
    const changed = await f.service.update(f.a.publicId, p.data.issue.issueId, f.a.revision(),
      parseProjectIssueInput(input({ status: "completed", completed: true, completedOn: "2026-10-28" })),
      issuePassword);
    expect(changed.data.issue).toMatchObject({ status: "completed", completed: true, completedOn: "2026-10-28" });
    expect(list("open").total).toBe(1);
    expect(list().summary).toEqual({ total: 3, completed: 2, inProgress: 0, registered: 1 });
    await expect(f.service.update(f.a.publicId, p.data.issue.issueId, f.a.revision() - 1,
      parseProjectIssueInput(input()), issuePassword)).rejects.toThrow("프로젝트가 변경");
    expect(() => f.db.prepare("UPDATE project_issues SET issue_status='registered' WHERE public_id=?")
      .run(p.data.issue.issueId)).toThrow("invalid project issue business status");
    expect(() => f.db.prepare("UPDATE project_issues SET completed=0, completed_on=NULL WHERE public_id=?")
      .run(p.data.issue.issueId)).toThrow("invalid project issue business status");
    await f.service.softDelete(f.a.publicId, c.data.issue.issueId, f.a.revision(), issuePassword);
    expect(list().summary).toEqual({ total: 2, completed: 1, inProgress: 0, registered: 1 });
    expect(f.db.prepare("SELECT lifecycle_state,issue_status FROM project_issues WHERE public_id=?")
      .get(c.data.issue.issueId)).toEqual({ lifecycle_state: "DELETED", issue_status: "completed" });
  });

  it("#849 upgrades legacy 0033 file to 0034 with exact row preservation and schema guard", async () => {
    const directory = mkdtempSync(join(tmpdir(), "issue-849-before-0034-"));
    try {
      for (const name of readdirSync(migrationsDirectory)) {
        if (name.endsWith(".sql") && Number(name.slice(0, 4)) <= 33)
          copyFileSync(join(migrationsDirectory, name), join(directory, name));
      }
      const filename = join(directory, "legacy.sqlite3");
      const legacy = openDatabase({ filename, migrationsDirectory: directory }).database;
      const project = insertHistoricalPublicProject(legacy, { publicId: randomUUID(), name: "Legacy Issue State", description: "", passwordKdf: "scrypt", passwordSalt: Buffer.alloc(16, 1), passwordHash: Buffer.alloc(32, 2), scryptN: 32768, scryptR: 8, scryptP: 3, scryptKeyLength: 32, calendarTimezone: "Asia/Seoul", createdAt: now, updatedAt: now });
      const projectId = project.id;
      const ids = [randomUUID(), randomUUID(), randomUUID()];
      const insert = legacy.prepare("INSERT INTO project_issues (public_id,project_id,title,occurred_on,completed,completed_on,created_at,updated_at) VALUES (?,?,?,'2026-10-28',?,?,?,?)");
      insert.run(ids[0], projectId, "등록", 0, null, now, now);
      insert.run(ids[1], projectId, "완료", 1, "2026-10-28", now, now);
      insert.run(ids[2], projectId, "삭제", 1, "2026-10-28", now, now);
      legacy.prepare("UPDATE project_issues SET lifecycle_state='DELETED', deleted_at=? WHERE public_id=?")
        .run(now, ids[2]);
      const before = legacy.prepare("SELECT * FROM project_issues ORDER BY id").all();
      const checksum = legacy.prepare("SELECT checksum FROM schema_migrations WHERE version=33").pluck().get();
      legacy.close();
      const upgraded = openDatabase({ filename, migrationsDirectory });
      try {
        expect(upgraded.migrations.applied).toEqual(["0034_project_issue_business_status.sql", "0035_country_calendar_catalog.sql", "0036_display_name_translations.sql", "0037_project_workspace_tabs.sql", "0038_description_formats.sql", "0039_optional_equipment_process.sql", "0040_project_issue_equipment.sql", "0041_ui_translation_overrides.sql", "0042_retire_control_coordination.sql", "0043_work_area_equipment_types.sql", "0044_retire_shared_process_catalog.sql"]);
        const db = upgraded.database;
        expect(db.prepare("SELECT checksum FROM schema_migrations WHERE version=33").pluck().get()).toBe(checksum);
        const after = db.prepare("SELECT * FROM project_issues ORDER BY id").all() as Array<Record<string, unknown>>;
        expect(after.map(row => Object.fromEntries(Object.entries(row).filter(([name]) => name !== "issue_status" && name !== "description_format" && name !== "equipment_scope")))).toEqual(before);
        expect(after.map(row => row.description_format)).toEqual(["plain", "plain", "plain"]);
        expect(after.map(row => row.issue_status)).toEqual(["registered", "completed", "completed"]);
        expect(db.prepare("SELECT COUNT(*) FROM project_issues WHERE lifecycle_state='DELETED'").pluck().get()).toBe(1);
        expect(db.pragma("foreign_key_check")).toEqual([]);
        expect(runMigrations(db, migrationsDirectory).applied).toEqual([]);
        expect(() => db.prepare("INSERT INTO project_issues(public_id,project_id,title,occurred_on,completed,completed_on,issue_status,created_at,updated_at) VALUES (?,?,?,'2026-10-28',1,'2026-10-28','in_progress',?,?)")
          .run(randomUUID(), projectId, "모순", now, now)).toThrow("invalid project issue business status");
      } finally { upgraded.database.close(); }
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });

  it("#846 legacy password initialization and reset require project session plus actual project password", async () => {
    const f = await fixture();
    const id = randomUUID();
    const projectId = f.a.authorization.projectId;
    f.db.prepare(`INSERT INTO project_issues
      (public_id, project_id, title, description, reporter_name, assignee_name, occurred_on,
       completed, completed_on, related_task_text, created_at, updated_at)
       VALUES (?, ?, 'legacy', '', '', '', '2026-10-28', 0, NULL, '', ?, ?)`).run(id, projectId, now, now);
    const credentials = (operation: "initialize" | "reset", projectPassword: string) =>
      ({ operation, projectPassword, newPassword: issuePassword, confirmPassword: issuePassword });
    const unconfigured = f.service.list(f.a.publicId, parseProjectIssueQuery(new URLSearchParams())).data.issues[0];
    expect(unconfigured.credentialState).toBe("unconfigured");
    const noSession = await f.handle(f.request("PATCH", credentials("initialize", "test"), {
      issueId: id, token: "invalid",
    }), f.a, id, true);
    expect(noSession.status).toBe(401);
    const wrongProject = await f.handle(f.request("PATCH", credentials("initialize", "wrong"), { issueId: id }),
      f.a, id, true);
    expect(wrongProject.status).toBe(401);
    const legacyMutation = await f.handle(f.request("PATCH", updateBody(), { issueId: id, token: "invalid" }),
      f.a, id);
    expect(legacyMutation.status).toBe(409);
    const first = await f.handle(f.request("PATCH", credentials("initialize", "test"), { issueId: id }),
      f.a, id, true);
    expect(first.status).toBe(200);
    const initialized = await first.json() as { data: { issue: { credentialState: string } } };
    expect(initialized.data.issue.credentialState).toBe("protected");
    expect(f.db.prepare("SELECT COUNT(*) FROM project_issue_credential_audit WHERE action='INITIALIZE'")
      .pluck().get()).toBe(1);
    const reset = await f.handle(f.request("PATCH", credentials("reset", "test"), { issueId: id }),
      f.a, id, true);
    expect(reset.status).toBe(200);
    expect(f.db.prepare("SELECT COUNT(*) FROM project_issue_credential_audit WHERE action='RESET'")
      .pluck().get()).toBe(1);
    expect(f.db.pragma("foreign_key_check")).toEqual([]);
  });
});

async function equipmentFixture() {
  const f = await fixture();
  const repo = new LogisticsRepository(f.db);
  const add = (type: string, projectId = f.a.authorization.projectId, active = 1) => repo.insertEquipment({
    projectId, publicId: randomUUID(), processId: null, code: randomUUID().slice(0,8), name: "Same equipment",
    equipmentType: type, managementUnit: type === "amr" ? "fleet" : "unit", quantity: type === "amr" ? 9 : 1, active, now,
  });
  const e1 = add("agv"), e2 = add("amr"), e3 = add("stocker"), foreign = add("agv", f.b.authorization.projectId);
  const selection = (equipmentIds: string[], equipmentTypeCodes: string[] = []) => ({equipmentScope: "selected" as const,equipmentIds,equipmentTypeCodes});
  const create = (data: Record<string, unknown> = {}) => f.service.create(f.a.publicId,f.a.revision(),parseProjectIssueInput(input(data)),issuePassword);
  return { ...f, repo, add, e1, e2, e3, foreign, selection, create };
}

describe("#921 equipment UUIDs and Catalog type rules", () => {
  it("rejects partial, contradictory, duplicate, foreign-format, oversized and unknown input", () => {
    for (const invalid of [
      {equipmentScope:"none"}, {equipmentIds:[]}, {equipmentTypeCodes:[]},
      {equipmentScope:"selected",equipmentIds:[],equipmentTypeCodes:[]},
      {equipmentScope:"all",equipmentIds:[randomUUID()],equipmentTypeCodes:[]},
      {equipmentScope:"none",equipmentIds:[],equipmentTypeCodes:["agv"]},
      {equipmentScope:"fleet",equipmentIds:[],equipmentTypeCodes:[]},
      {equipmentScope:"selected",equipmentIds:["42"],equipmentTypeCodes:[]},
      {equipmentScope:"selected",equipmentIds:[],equipmentTypeCodes:["agv","agv"]},
      {equipmentScope:"selected",equipmentIds:[],equipmentTypeCodes:[" AGV"]},
      {equipmentScope:"selected",equipmentIds:Array.from({length:1001},()=>randomUUID()),equipmentTypeCodes:[]},
      {equipmentScope:"selected",equipmentIds:[],equipmentTypeCodes:["agv"],groupIds:[]},
    ]) expect(() => parseProjectIssueInput(input(invalid))).toThrow();
    const id=randomUUID();
    expect(() => parseProjectIssueInput(input({equipmentScope:"selected",equipmentIds:[id,id],equipmentTypeCodes:[]}))).toThrow();
  });

  it("roundtrips mixed rules; dynamic types/all dedup UUIDs and keep explicit IDs through type changes", async () => {
    const f = await equipmentFixture();
    const created = await f.create(f.selection([f.e1.publicId,f.e3.publicId],["agv","amr","conveyor"]));
    const expected = f.selection([f.e1.publicId,f.e3.publicId].sort(),["agv","amr","conveyor"]);
    expect(created.data.issue).toMatchObject(expected);
    const list=()=>f.service.list(f.a.publicId,parseProjectIssueQuery(new URLSearchParams())).data.issues[0];
    const resolve=()=>resolveIssueEquipmentIds(list(), f.service.equipmentOptions(f.a.publicId).data.equipment);
    expect(resolve()).toEqual([f.e1.publicId,f.e2.publicId,f.e3.publicId].sort());
    expect(resolve()).not.toContain(f.foreign.publicId);
    const future=f.add("conveyor");
    expect(resolve()).toContain(future.publicId);
    f.db.prepare("UPDATE project_equipment SET equipment_type='oht' WHERE public_id=?").run(f.e1.publicId);
    expect(resolve()).toContain(f.e1.publicId); // explicit UUID survives type change
    expect(list()).toMatchObject(expected);
    expect(f.db.prepare("SELECT COUNT(*) FROM project_issue_equipment").pluck().get()).toBe(2);
    const all=await f.service.update(f.a.publicId,created.data.issue.issueId,f.a.revision(),parseProjectIssueInput(input({equipmentScope:"all",equipmentIds:[],equipmentTypeCodes:[]})),issuePassword);
    const future2=f.add("oht");
    expect(resolveIssueEquipmentIds(all.data.issue,f.service.equipmentOptions(f.a.publicId).data.equipment)).toContain(future2.publicId);
    expect(f.db.prepare("SELECT COUNT(*) FROM project_issue_equipment_types").pluck().get()).toBe(0);
    const none=await f.service.update(f.a.publicId,created.data.issue.issueId,f.a.revision(),parseProjectIssueInput(input({equipmentScope:"none",equipmentIds:[],equipmentTypeCodes:[]})),issuePassword);
    expect(resolveIssueEquipmentIds(none.data.issue,f.service.equipmentOptions(f.a.publicId).data.equipment)).toEqual([]);
    expect(f.db.pragma("foreign_key_check")).toEqual([]);
  });

  it("legacy POST defaults none; legacy PATCH preserves rules, passwords and exact single revision", async () => {
    const f = await equipmentFixture();
    expect((await f.create()).data.issue).toMatchObject({equipmentScope:"none",equipmentIds:[],equipmentTypeCodes:[]});
    const created=await f.create(f.selection([f.e2.publicId],["agv"]));
    const revision=f.a.revision();
    const updated=await f.service.update(f.a.publicId,created.data.issue.issueId,revision,parseProjectIssueInput(input({title:"Legacy client"})),issuePassword);
    expect(updated.data.projectRevision).toBe(revision+1);
    expect(updated.data.issue).toMatchObject(f.selection([f.e2.publicId],["agv"]));
    const before=f.db.prepare("SELECT * FROM project_issues").all();
    await expect(f.service.update(f.a.publicId,created.data.issue.issueId,revision,parseProjectIssueInput(input(f.selection([f.e1.publicId]))),issuePassword)).rejects.toThrow("변경");
    expect(f.db.prepare("SELECT * FROM project_issues").all()).toEqual(before);
  });

  it("atomically rejects foreign/missing/inactive originals and protects historical selections from hard delete", async () => {
    const f = await equipmentFixture();
    const inactive=f.add("agv",f.a.authorization.projectId,0);
    const before=f.a.revision();
    for (const selection of [f.selection([f.foreign.publicId]),f.selection([randomUUID()]),f.selection([inactive.publicId]),f.selection([],["missing-code"])])
      await expect(f.create(selection)).rejects.toThrow();
    expect(f.a.revision()).toBe(before);
    expect(f.db.prepare("SELECT COUNT(*) FROM project_issues").pluck().get()).toBe(0);
    const created=await f.create(f.selection([f.e1.publicId],["conveyor"]));
    expect(()=>f.db.prepare("INSERT INTO project_issue_equipment VALUES(?,?,?)").run(f.a.authorization.projectId,created.data.issue.issueId,f.foreign.publicId)).toThrow();
    expect(()=>f.db.prepare("INSERT INTO project_issue_equipment VALUES(?,?,?)").run(f.a.authorization.projectId,created.data.issue.issueId,f.e1.publicId)).toThrow();
    expect(()=>f.db.prepare("INSERT INTO project_issue_equipment_types VALUES(?,?,?)").run(f.a.authorization.projectId,created.data.issue.issueId,"unknown-type")).toThrow();
    expect(()=>f.db.prepare("UPDATE project_issues SET equipment_scope='all' WHERE public_id=?").run(created.data.issue.issueId)).toThrow("ISSUE_EQUIPMENT_SCOPE");
    f.db.prepare("UPDATE project_equipment SET active=0 WHERE public_id=?").run(f.e1.publicId);
    f.db.prepare("UPDATE logistics_equipment_types SET active=0 WHERE code='conveyor'").run();
    const updated=await f.service.update(f.a.publicId,created.data.issue.issueId,f.a.revision(),parseProjectIssueInput(input(f.selection([f.e1.publicId],["conveyor"]))),issuePassword);
    expect(updated.data.issue.equipmentIds).toEqual([f.e1.publicId]);
    await expect(f.create(f.selection([],["conveyor"]))).rejects.toThrow();
    expect(()=>new LogisticsService(f.db,{clock}).deleteEquipment(f.a.authorization,f.a.revision(),f.e1.publicId,true)).toThrow("Issue");
    expect(()=>f.db.prepare("DELETE FROM project_equipment WHERE public_id=?").run(f.e1.publicId)).toThrow();
    expect(()=>f.db.prepare("DELETE FROM logistics_equipment_types WHERE code='conveyor'").run()).toThrow();
    await f.service.softDelete(f.a.publicId,created.data.issue.issueId,f.a.revision(),issuePassword);
    expect(()=>f.db.prepare("DELETE FROM project_equipment WHERE public_id=?").run(f.e1.publicId)).toThrow();
    expect(f.db.pragma("foreign_key_check")).toEqual([]);
    expect(()=>f.db.prepare("DELETE FROM projects WHERE id=?").run(f.a.authorization.projectId)).not.toThrow();
  });

  it("revalidates equipment and Catalog deletion after asynchronous credential work without partial Issue writes", async () => {
    for (const boundary of ["equipment", "type"] as const) {
      const f = await equipmentFixture();
      const revision = f.a.revision();
      const selected = boundary === "equipment" ? f.selection([f.e1.publicId]) : f.selection([], ["conveyor"]);
      let credentialWorkReached = false;
      const service = new ProjectIssueService(f.db, { clock, hashPassword: async password => {
        credentialWorkReached = true;
        // Actual SQLite source removal during the pre-transaction asynchronous gap.
        if (boundary === "equipment") f.db.prepare("DELETE FROM project_equipment WHERE public_id=?").run(f.e1.publicId);
        else f.db.prepare("DELETE FROM logistics_equipment_types WHERE code='conveyor'").run();
        return issueHash(password);
      } });
      await expect(service.create(f.a.publicId, revision, parseProjectIssueInput(input(selected)), issuePassword)).rejects.toThrow();
      expect(credentialWorkReached).toBe(true);
      expect(f.a.revision()).toBe(revision);
      for (const table of ["project_issues", "project_issue_equipment", "project_issue_equipment_types"])
        expect(f.db.prepare(`SELECT COUNT(*) FROM ${table}`).pluck().get()).toBe(0);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }
  });

  it("project read projection hides global usage and credentials; private/foreign Task reads stay gated", async () => {
    const f = await equipmentFixture();
    const options=(request:Request,p=f.a)=>handleProjectIssues(request,p.publicId,{service:f.service,projectService:f.projects,applicationBaseUrl:"http://localhost:3012",environment:"test"},undefined,false,true);
    const response=await options(f.request("GET",undefined,{token:"invalid"}));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-request-id")).toBeTruthy();
    const body=await response.json();
    expect(body.data.equipment.map((e:{id:string})=>e.id).sort()).toEqual([f.e1.publicId,f.e2.publicId,f.e3.publicId].sort());
    expect(JSON.stringify(body)).not.toMatch(/usageCount|password|session|token/i);
    const task=f.projects.createTask(f.b.authorization,f.b.revision(),{type:"task",name:"foreign",externalId:"B",start:"2026-10-29",duration:1,progress:0}).data.tasks[0];
    expect((await options(f.request("GET",undefined,{query:"?taskId="+task.taskId}))).status).toBe(400);
    expect((await options(f.request("GET",undefined,{query:"?taskId=x"}))).status).toBe(400);
    expect((await options(f.request("POST",createBody()))).status).toBe(405);
    f.db.prepare("UPDATE projects SET visibility='private' WHERE id=?").run(f.a.authorization.projectId);
    expect((await options(f.request("GET",undefined,{token:"invalid"}))).status).toBe(401);
    vi.stubEnv("APP_BASE_URL","http://localhost:3012");
    expect((await options(f.request("GET"))).status).toBe(200);
  });

  it("Task defaults reuse direct + Summary inherited resolver, with fleet counted once and no type promotion", async () => {
    const f=await equipmentFixture();
    const createTask=(externalId:string,type:"task"|"summary",parentExternalId?:string)=>f.projects.createTask(f.a.authorization,f.a.revision(),{externalId,name:externalId,...(type === "task" ? {type:"task" as const,start:"2026-10-29",duration:1,progress:0} : {type:"summary" as const}),...(parentExternalId?{parentTaskId:parentExternalId}:{})}).data.tasks.find(t=>t.externalId===externalId)!;
    const summary=createTask("S","summary"), child=createTask("T","task",summary.taskId);
    const taskRow=(id:string)=>(f.db.prepare("SELECT id FROM tasks WHERE public_id=?").get(id) as {id:number}).id;
    f.repo.replaceTaskEquipmentLinks(f.a.authorization.projectId,taskRow(summary.taskId),[{equipmentId:f.e1.id,scope:"subtree"}],now);
    f.repo.replaceTaskEquipmentLinks(f.a.authorization.projectId,taskRow(child.taskId),[{equipmentId:f.e1.id,scope:"self"},{equipmentId:f.e2.id,scope:"self"}],now);
    const data=f.service.equipmentOptions(f.a.publicId,child.taskId).data;
    expect(data.initialEquipmentIds).toEqual([f.e1.publicId,f.e2.publicId].sort());
    expect(data.equipment).toHaveLength(3); // fleet quantity9 is still one UUID
    const task0=createTask("NONE","task");
    expect(f.service.equipmentOptions(f.a.publicId,task0.taskId).data.initialEquipmentIds).toEqual([]);
    expect(f.service.equipmentOptions(f.a.publicId,summary.taskId).data.initialEquipmentIds).toEqual([f.e1.publicId]);
  });

  it("39→40 native migration rolls back failure, preserves all old rows/checksums, reapplies and restores backup", async () => {
    const directory=mkdtempSync(join(tmpdir(),"issue921-native-"));
    const oldDir=join(directory,"migrations");
    const {mkdirSync}=await import("node:fs"); mkdirSync(oldDir);
    let db:Database.Database|undefined;
    try {
      for(const name of readdirSync(migrationsDirectory).filter(name=>name.endsWith(".sql")&&Number(name.slice(0,4))<=39)) copyFileSync(join(migrationsDirectory,name),join(oldDir,name));
      const filename=join(directory,"source.sqlite3");
      db=openDatabase({filename,migrationsDirectory:oldDir}).database;
      const project=insertHistoricalPublicProject(db,{publicId:randomUUID(),name:"Synthetic upgrade",description:"",passwordKdf:"scrypt",passwordSalt:Buffer.alloc(16,1),passwordHash:Buffer.alloc(32,2),scryptN:32768,scryptR:8,scryptP:3,scryptKeyLength:32,calendarTimezone:"Asia/Seoul",createdAt:now,updatedAt:now});
      const issue=randomUUID();
      db.prepare("INSERT INTO project_issues(public_id,project_id,title,occurred_on,created_at,updated_at) VALUES(?,?,'Legacy','2026-10-28',?,?)").run(issue,project.id,now,now);
      const before=db.prepare("SELECT * FROM project_issues").all();
      const checksums=db.prepare("SELECT * FROM schema_migrations ORDER BY version").all();
      const backup=join(directory,"before.sqlite3"); await db.backup(backup);
      const migration="0040_project_issue_equipment.sql",sql=readFileSync(join(migrationsDirectory,migration),"utf8");
      writeFileSync(join(oldDir,migration),sql+"\nSELECT missing_column FROM missing_table;\n");
      expect(()=>runMigrations(db!,oldDir)).toThrow();
      expect(db.prepare("SELECT * FROM schema_migrations ORDER BY version").all()).toEqual(checksums);
      expect(db.prepare("SELECT * FROM project_issues").all()).toEqual(before);
      expect(db.prepare("SELECT name FROM sqlite_schema WHERE name='project_issue_equipment'").get()).toBeUndefined();
      writeFileSync(join(oldDir,migration),sql);
      expect(runMigrations(db,oldDir).applied).toEqual([migration]);
      expect(runMigrations(db,oldDir).applied).toEqual([]);
      expect(db.prepare("SELECT * FROM schema_migrations WHERE version<=39 ORDER BY version").all()).toEqual(checksums);
      const rows=db.prepare("SELECT * FROM project_issues").all() as Record<string,unknown>[];
      expect(rows.map(({equipment_scope,...row})=>{expect(equipment_scope).toBe("none");return row;})).toEqual(before);
      expect(db.pragma("foreign_key_check")).toEqual([]);
      db.close(); db=undefined;
      const restored=join(directory,"restored.sqlite3");copyFileSync(backup,restored);
      db=openDatabase({filename:restored,migrationsDirectory:oldDir}).database;
      expect(db.prepare("SELECT equipment_scope FROM project_issues").pluck().get()).toBe("none");
      expect(db.pragma("integrity_check")).toEqual([{integrity_check:"ok"}]);
      expect(db.pragma("foreign_key_check")).toEqual([]);
    } finally { db?.close();rmSync(directory,{recursive:true,force:true}); }
  });
});

it("#921 populated selection and Issue credential survive native backup, isolated restore and restart", async () => {
  const f=await equipmentFixture();
  const created=await f.create(f.selection([f.e2.publicId],["agv","conveyor"]));
  const dir=mkdtempSync(join(tmpdir(),"issue921-populated-restore-"));
  let restored:Database.Database|undefined;
  try {
    const backup=join(dir,"snapshot.sqlite3");await f.db.backup(backup);
    const restoredPath=join(dir,"restored.sqlite3");copyFileSync(backup,restoredPath);
    restored=openDatabase({filename:restoredPath,migrationsDirectory}).database;
    const service=new ProjectIssueService(restored,{clock,hashPassword:issueHash,verifyPassword:issueVerify});
    const list=()=>service.list(f.a.publicId,parseProjectIssueQuery(new URLSearchParams())).data;
    expect(list().issues[0]).toEqual(created.data.issue);
    expect(restored.prepare("SELECT * FROM schema_migrations ORDER BY version").all()).toEqual(f.db.prepare("SELECT * FROM schema_migrations ORDER BY version").all());
    expect(restored.pragma("foreign_key_check")).toEqual([]);
    const changed=await service.update(f.a.publicId,created.data.issue.issueId,list().projectRevision,parseProjectIssueInput(input({title:"Restored credential works"})),issuePassword);
    expect(changed.data.issue).toMatchObject(f.selection([f.e2.publicId],["agv","conveyor"]));
    restored.close();restored=undefined;
    restored=openDatabase({filename:restoredPath,migrationsDirectory}).database;
    const reopened=new ProjectIssueService(restored,{clock});
    expect(reopened.list(f.a.publicId,parseProjectIssueQuery(new URLSearchParams())).data.issues[0]).toEqual(changed.data.issue);
    expect(restored.pragma("integrity_check",{simple:true})).toBe("ok");
    expect(restored.pragma("foreign_key_check")).toEqual([]);
  } finally { restored?.close();rmSync(dir,{recursive:true,force:true}); }
});
