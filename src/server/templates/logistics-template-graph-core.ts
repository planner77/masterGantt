import { snapshotTaskTargetBindings, restoreTaskTargetBindings, assertLegacyTransferIntegrity } from "../logistics/task-target-transfer-core";
import { snapshotProjectContexts, restoreProjectContexts, snapshotProjectWorkAreas, restoreProjectWorkAreas } from "../logistics/project-context-transfer-core";
import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type {
  ProjectTemplateSnapshot,
  TemplateProcessMappingSnapshotItem,
  TemplateTargetSnapshotItem,
} from "../../contracts/project-templates";
import { ProjectWorkAreaRepository } from "../repositories/project-work-area-repository-core";
import { ProcessCatalogRepository } from "../repositories/process-catalog-repository-core";

export class LogisticsTemplateGraphError extends Error {
  readonly status = 409;
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = "LogisticsTemplateGraphError";
  }
}
function reject(code: string, message: string): never {
  throw new LogisticsTemplateGraphError(code, message);
}

/** Only the retired fields of legacy snapshots are discarded. Business data and
 * the original graph version remain available to the existing restore validators. */
export function normalizeRetiredTemplateRelationships(snapshot: ProjectTemplateSnapshot): ProjectTemplateSnapshot {
  const graph = snapshot.logistics;
  if (!graph) return snapshot;
  if (graph.schemaVersion !== undefined && ![2, 3, 4, 5, 6, 7, 8].includes(graph.schemaVersion))
    reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "Unsupported Template logistics version.");
  const strip = <T extends object>(row: T, fields: readonly string[]): T => {
    if (!row || typeof row !== "object" || Array.isArray(row))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid Template logistics row.");
    const result = { ...row } as Record<string, unknown>;
    for (const field of fields) {
      if (graph.schemaVersion === 8 && Object.hasOwn(result, field))
        reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Retired fields are not supported by Template version 8.");
      delete result[field];
    }
    return result as T;
  };
  if (!Array.isArray(graph.equipment) || !Array.isArray(graph.systems))
    reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Template logistics collections are missing.");
  return { ...snapshot, logistics: { ...graph,
    equipment: graph.equipment.map(row => strip(row, ["controlSystems"])),
    systems: graph.systems.map(row => strip(row, ["layer", "coordinatedSystemCodes", "coordinatedSystemIds"])),
  } };
}
type RawMapping = {
  process_code: string; occurrence_public_id: string; area_public_id: string | null;
};
type RawTarget = {
  id: number; code: string; name: string; scope: "process" | "project_common";
  process_code: string | null; occurrence_public_id: string | null;
  area_public_id: string | null; active: number; description: string;
};
type RawMember = {
  target_id: number; kind: "equipment" | "system";
  instance_code: string | null;
};

/** Snapshot the graph inside the caller's already-authorized source transaction.
 * Only stable global occurrence/WorkArea public IDs cross projects; local members
 * use typed, project-unique instance codes as snapshot-local keys. */
export function snapshotLogisticsTemplateGraph(
  db: Database.Database, sourceProjectId: number,
): { schemaVersion: 2 | 3 | 4 | 5 | 6 | 7 | 8; projectWorkAreas?: NonNullable<ProjectTemplateSnapshot["logistics"]>["projectWorkAreas"]; equipmentWorkAreas?: NonNullable<ProjectTemplateSnapshot["logistics"]>["equipmentWorkAreas"]; taskContexts?: NonNullable<ProjectTemplateSnapshot["logistics"]>["taskContexts"]; taskTargetBindings?: NonNullable<NonNullable<ProjectTemplateSnapshot["logistics"]>["taskTargetBindings"]>; processMappings: TemplateProcessMappingSnapshotItem[];
     targets: TemplateTargetSnapshotItem[] } {
  assertLegacyTransferIntegrity(db, sourceProjectId);
  const mappings = db.prepare(
    "SELECT p.code process_code, o.public_id occurrence_public_id, " +
    "w.public_id area_public_id FROM project_process_occurrence_mappings m " +
    "JOIN project_processes p ON p.project_id=m.project_id AND p.id=m.project_process_id " +
    "JOIN site_product_processes o ON o.id=m.occurrence_id " +
    "LEFT JOIN work_areas w ON w.id=m.work_area_id " +
    "WHERE m.project_id=? ORDER BY p.code",
  ).all(sourceProjectId) as RawMapping[];
  const targets = db.prepare(
    "SELECT t.id,t.code,t.name,t.scope,p.code process_code, " +
    "o.public_id occurrence_public_id,w.public_id area_public_id,t.active,t.description " +
    "FROM logistics_targets t " +
    "LEFT JOIN project_processes p ON p.project_id=t.project_id AND p.id=t.project_process_id " +
    "LEFT JOIN site_product_processes o ON o.id=t.occurrence_id " +
    "LEFT JOIN work_areas w ON w.id=t.work_area_id " +
    "WHERE t.project_id=? ORDER BY t.code",
  ).all(sourceProjectId) as RawTarget[];
  const members = db.prepare(
    "SELECT m.target_id,m.kind,COALESCE(e.code,s.code) instance_code " +
    "FROM logistics_target_members m " +
    "LEFT JOIN project_equipment e ON e.project_id=m.project_id AND e.id=m.equipment_id " +
    "LEFT JOIN project_logistics_systems s ON s.project_id=m.project_id AND s.id=m.system_id " +
    "WHERE m.project_id=? ORDER BY m.target_id,m.kind,instance_code",
  ).all(sourceProjectId) as RawMember[];
  const byTarget = new Map<number, RawMember[]>();
  for (const item of members) {
    if (!item.instance_code) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "An existing archived logistics relation member is missing its instance.");
    byTarget.set(item.target_id, [...(byTarget.get(item.target_id) ?? []), item]);
  }
  const resultTargets = targets.map((target): TemplateTargetSnapshotItem => {
    const rows = byTarget.get(target.id) ?? [];
    if (!rows.length) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "An existing archived logistics relation has no members.");
    if (target.scope === "process" && (!target.process_code || !target.occurrence_public_id))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "An existing process archived logistics relation has no mapping.");
    return {
      code: target.code,
      name: target.name,
      scope: target.scope,
      processCode: target.process_code,
      occurrenceId: target.occurrence_public_id,
      workAreaId: target.area_public_id,
      active: target.active === 1,
      description: target.description,
      members: rows.map((member) => ({
        kind: member.kind, instanceCode: member.instance_code!,
      })),
    };
  });
  const bindings = snapshotTaskTargetBindings(db, sourceProjectId);
  const contexts = snapshotProjectContexts(db, sourceProjectId);
  const projectWorkAreas = snapshotProjectWorkAreas(db, sourceProjectId);
  return {
    schemaVersion: 8,
    projectWorkAreas,
    ...contexts,
    taskTargetBindings: bindings,
    processMappings: mappings.map((m) => ({
      processCode: m.process_code,
      occurrenceId: m.occurrence_public_id,
      workAreaId: m.area_public_id,
    })),
    targets: resultTargets,
  };
}

type LocalInstance = { id: number; publicId: string };
type LocalMaps = {
  processes: Map<string, LocalInstance>;
  equipment: Map<string, LocalInstance>;
  systems: Map<string, LocalInstance>;
};
type Triple = {
  business_unit_id: number | null;
  product_id: number | null;
  site_entity_id: number | null;
};
function requiredText(value: unknown): string {
  return typeof value === "string" && value.length > 0 ? value :
    reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Template graph contains an invalid identifier.");
}
function nullableText(value: unknown): string | null {
  return value === null ? null : requiredText(value);
}

/** Restore after local Project/processes/Equipment/Systems are instantiated.
 * Called inside the outer Template instantiate transaction; never increments
 * revision or writes common process/type masters. Any mismatch rejects the
 * entire new Project instead of silently skipping one member or mapping. */
export function restoreLogisticsTemplateGraph(
  db: Database.Database, projectId: number,
  graph: NonNullable<ProjectTemplateSnapshot["logistics"]>,
  local: LocalMaps, now: string, tasks: ReadonlyMap<string, {id:number}> = new Map(),
): { processMappings: number; targets: number; warnings: string[] } {
  if ((graph.schemaVersion === undefined || graph.schemaVersion < 6) && [graph.processes,graph.equipment,graph.systems,graph.projectWorkAreas ?? []].some(rows => rows.some(row => row.translations !== undefined)))
    reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "표시명 번역은 Template version 6 이상에서만 지원합니다.");
  if ((graph.schemaVersion === undefined || graph.schemaVersion < 5) && graph.projectWorkAreas !== undefined)
    reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "프로젝트 소속 WorkArea는 Template version 5 이상에서만 지원합니다.");
  if ((graph.schemaVersion === undefined || graph.schemaVersion < 4) && (graph.equipmentWorkAreas !== undefined || graph.taskContexts !== undefined))
    reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "공정·WorkArea 관계는 Template version 4 이상에서만 지원합니다.");
  if (graph.schemaVersion === undefined) {
    if (graph.processMappings !== undefined || graph.targets !== undefined || graph.taskTargetBindings !== undefined)
      reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "Unversioned template graph must not contain archived logistics relation references.");
    return { processMappings: 0, targets: 0, warnings: [] };
  }
  if ((graph.schemaVersion !== 2 && graph.schemaVersion !== 3 && graph.schemaVersion !== 4 && graph.schemaVersion !== 5 && graph.schemaVersion !== 6 && graph.schemaVersion !== 7 && graph.schemaVersion !== 8) || !Array.isArray(graph.processMappings) || !Array.isArray(graph.targets) ||
      (graph.schemaVersion >= 3 ? !Array.isArray(graph.taskTargetBindings) : graph.taskTargetBindings !== undefined) ||
      (graph.schemaVersion >= 4 && (!Array.isArray(graph.equipmentWorkAreas) || !Array.isArray(graph.taskContexts))) ||
      (graph.schemaVersion >= 5 && !Array.isArray(graph.projectWorkAreas)))
    reject("TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED", "Unsupported or incomplete Template graph version.");

  const catalog = new ProcessCatalogRepository(db);
  const triple = db.prepare(
    "SELECT business_unit_id,product_id,site_entity_id FROM projects WHERE id=?",
  ).get(projectId) as Triple | undefined;
  if (!triple) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Destination Project not found.");
  const savedMappings = graph.processMappings;
  const savedTargets = graph.targets;
  const seenProcesses = new Set<string>();
  const warnings: string[] = [];
  for (const raw of savedMappings) {
    if (!raw || typeof raw !== "object") reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid process mapping.");
    const processCode = requiredText(raw.processCode);
    if (seenProcesses.has(processCode)) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Duplicate Project process mapping.");
    seenProcesses.add(processCode);
    const process = local.processes.get(processCode);
    const occurrence = catalog.find("occurrences", requiredText(raw.occurrenceId));
    if (!process || !occurrence ||
      triple!.business_unit_id !== occurrence.business_unit_id ||
      triple!.product_id !== occurrence.product_id ||
      triple!.site_entity_id !== occurrence.site_entity_id)
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Template occurrence does not belong to the selected business unit, product and site.");
    const area = raw.workAreaId === null ? null :
      catalog.find("workAreas", requiredText(raw.workAreaId));
    if (raw.workAreaId !== null && (!area || area.occurrence_id !== occurrence.id))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Template WorkArea belongs to another process occurrence.");
    catalog.setMapping(projectId, process.id, occurrence, area ?? null, now);
    if (!occurrence.active || (area && !area.active))
      warnings.push("INACTIVE_PROCESS_REFERENCE:" + processCode);
  }

  const seenTargets = new Set<string>();
  for (const raw of savedTargets) {
    if (!raw || typeof raw !== "object") reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid archived logistics relation.");
    const targetCode = requiredText(raw.code);
    if (seenTargets.has(targetCode)) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Duplicate archived logistics relation code.");
    seenTargets.add(targetCode);
    const isProcess = raw.scope === "process";
    if (!isProcess && raw.scope !== "project_common")
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid archived logistics relation scope.");
    const processCode = nullableText(raw.processCode);
    const occurrenceId = nullableText(raw.occurrenceId);
    const workAreaId = nullableText(raw.workAreaId);
    if ((isProcess && (!processCode || !occurrenceId)) ||
        (!isProcess && (processCode !== null || occurrenceId !== null || workAreaId !== null)))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid archived logistics relation process/common scope.");
    const process = processCode ? local.processes.get(processCode) : undefined;
    const mapping = process ? catalog.mapping(projectId, process.id) : undefined;
    const mappedOccurrence = occurrenceId === null ? null : catalog.find("occurrences", occurrenceId);
    if (isProcess && (!process || !mapping || !mappedOccurrence ||
      mapping.occurrence_id !== mappedOccurrence.id))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "archived logistics relation process occurrence no longer matches the Template.");
    const area = workAreaId ? catalog.find("workAreas", workAreaId) : undefined;
    if (workAreaId && (!area || !mapping || area.occurrence_id !== mapping.occurrence_id))
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "archived logistics relation WorkArea is outside its process.");
    if (typeof raw.name !== "string" || typeof raw.description !== "string" || typeof raw.active !== "boolean")
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid archived logistics relation fields.");
    if (!Array.isArray(raw.members) || !raw.members.length || raw.members.length > 100)
      reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "archived logistics relation must contain at least one member.");

    const resolvedMembers: Array<{kind: "equipment"|"system"; id: number}> = [];
    const seenMembers = new Set<string>();
    for (const m of raw.members) {
      if (!m || (m.kind !== "equipment" && m.kind !== "system"))
        reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Invalid typed archived logistics relation member.");
      const code = requiredText(m.instanceCode);
      const key = m.kind + ":" + code;
      if (seenMembers.has(key)) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Duplicated archived logistics relation member.");
      seenMembers.add(key);
      const localInstance = m.kind === "equipment" ? local.equipment.get(code) : local.systems.get(code);
      if (!localInstance) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "archived logistics relation member instance is missing: " + key);
      if (m.kind === "equipment") {
        if (!process) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Equipment is not allowed in a common archived logistics relation.");
        const e = db.prepare("SELECT process_id FROM project_equipment WHERE project_id=? AND id=?")
          .get(projectId,localInstance.id) as {process_id:number}|undefined;
        if (!e || e.process_id !== process.id)
          reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Equipment process is inconsistent with archived logistics relation.");
      } else if (!isProcess) {
        const s = db.prepare("SELECT scope FROM project_logistics_systems WHERE project_id=? AND id=?")
          .get(projectId,localInstance.id) as {scope:string}|undefined;
        if (!s || s.scope !== "project")
          reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "Common archived logistics relation requires project-scoped System.");
      }
      resolvedMembers.push({kind:m.kind,id:localInstance.id});
    }
    const inserted = db.prepare(
      "INSERT INTO logistics_targets(public_id,project_id,code,name,scope,project_process_id," +
      "occurrence_id,work_area_id,active,description,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
    ).run(randomUUID(),projectId,targetCode,raw.name,raw.scope,process?.id??null,
      mappedOccurrence?.id??null,area?.id??null,raw.active?1:0,raw.description,now,now);
    const targetId = Number(inserted.lastInsertRowid);
    const stmt = db.prepare(
      "INSERT INTO logistics_target_members(public_id,project_id,target_id,kind,equipment_id,system_id,created_at)" +
      " VALUES(?,?,?,?,?,?,?)",
    );
    for (const m of resolvedMembers) stmt.run(randomUUID(),projectId,targetId,m.kind,
      m.kind==="equipment"?m.id:null,m.kind==="system"?m.id:null,now);
    const member = db.prepare(
      "SELECT id FROM logistics_target_members WHERE project_id=? AND target_id=? ORDER BY id LIMIT 1",
    ).get(projectId,targetId) as {id:number}|undefined;
    if (!member) reject("TEMPLATE_LOGISTICS_REFERENCE_INVALID", "archived logistics relation has no persisted members.");
    db.prepare("UPDATE logistics_targets SET anchor_member_id=? WHERE project_id=? AND id=?")
      .run(member.id,projectId,targetId);
  }
  const workAreas = (graph.schemaVersion>=5)
    ? restoreProjectWorkAreas(db,projectId,graph.projectWorkAreas!,local.processes,now) : undefined;
  if (graph.schemaVersion >= 3) restoreTaskTargetBindings(db, projectId, graph.taskTargetBindings!, tasks, now);
  if (graph.schemaVersion >= 4) restoreProjectContexts(db,projectId,{
    equipmentWorkAreas:graph.equipmentWorkAreas!,taskContexts:graph.taskContexts!,
  },{...local,tasks,workAreas});
  if (graph.schemaVersion<5) new ProjectWorkAreaRepository(db).list(projectId);
  return {processMappings:savedMappings.length,targets:savedTargets.length,warnings};
}
