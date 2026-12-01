import { ResourceDashboardService } from "../../../src/server/resources/resource-dashboard-service-core";
import { TaskTargetBindingRepository } from "../../../src/server/repositories/task-target-binding-repository-core";
import type { WbsViewReportDto } from "../../../src/contracts/wbs-dashboard-views";
import { randomUUID } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type Database from "better-sqlite3";
import { afterEach, describe, expect, it } from "vitest";
import { openDatabase } from "../../../src/server/db/core";
import { runMigrations } from "../../../src/server/db/migrations";
import { LogisticsRepository } from "../../../src/server/repositories/logistics-repository-core";
import { LogisticsService } from "../../../src/server/logistics/logistics-service-core";
import { handleUpdateEquipment } from "../../../src/server/logistics/logistics-handlers-core";
import { TaskFieldProjectService } from "../../../src/server/projects/task-field-project-service";
import { createSessionToken, sessionExpiry } from "../../../src/server/security/session-core";
import { editSessionCookieName } from "../../../src/server/security/cookie-core";
import { EditSessionRepository, ProjectRepository } from "../../../src/server/repositories/project-repository-core";
import { ResourceCatalogRepository } from "../../../src/server/repositories/resource-catalog-repository-core";
import { ScheduleRepository } from "../../../src/server/repositories/schedule-repository-core";

const migrationDir = join(process.cwd(), "db/migrations");
const stamp = "2026-11-13T01:00:00.000Z";
const dirs: string[] = [], connections: Database.Database[] = [];
afterEach(() => {
  connections.splice(0).forEach(db => { if (db.open) db.close(); });
  dirs.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true }));
});
function directory() { const dir = mkdtempSync(join(tmpdir(), "issue-917-db-")); dirs.push(dir); return dir; }
function migrations(dir: string, max: number) {
  mkdirSync(dir);
  for (const name of readdirSync(migrationDir).filter(name => name.endsWith(".sql") && Number(name.slice(0, 4)) <= max)) copyFileSync(join(migrationDir, name), join(dir, name));
  return dir;
}
function open(filename: string, migrationsDirectory = migrationDir) {
  const result = openDatabase({ filename, migrationsDirectory }); connections.push(result.database); return result.database;
}
function snapshot(db: Database.Database) {
  return (db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name<>'schema_migrations' ORDER BY name").pluck().all() as string[])
    .map(table => ({ table, rows: db.prepare(`SELECT * FROM ${table}`).all().sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) }));
}
function seed(db: Database.Database, includeHistoricalTarget = true) {
  const project = new ProjectRepository(db).insert({ publicId: randomUUID(), name: "Synthetic migration", description: "", status: "planned", passwordKdf: "scrypt", passwordSalt: Buffer.alloc(16, 1), passwordHash: Buffer.alloc(32, 2), scryptN: 32768, scryptR: 8, scryptP: 3, scryptKeyLength: 32, calendarTimezone: "Asia/Seoul", createdAt: stamp, updatedAt: stamp });
  const repo = new LogisticsRepository(db);
  const parent = repo.insertProcess({ projectId: project.id, publicId: randomUUID(), code: "PARENT", name: "Parent", parentId: null, now: stamp });
  const process = repo.insertProcess({ projectId: project.id, publicId: randomUUID(), code: "P", name: "Process", parentId: parent.id, now: stamp });
  const equipment = repo.insertEquipment({ projectId: project.id, publicId: randomUUID(), processId: process.id, code: "E", name: "Fleet", equipmentType: "amr", managementUnit: "fleet", quantity: 9, active: 0, now: stamp });
  // Historical migration fixtures retain the old schema using SQL, not retired runtime CRUD.
  const oldSchema = (db.pragma("table_info(project_logistics_systems)") as Array<{name:string}>).some(row => row.name === "layer");
  const systemId = oldSchema ? Number(db.prepare("INSERT INTO project_logistics_systems(public_id,project_id,code,name,system_type,layer,scope,created_at,updated_at) VALUES(?,?,?,?,?,'controller','project',?,?)").run(randomUUID(), project.id, "S", "System", "acs", stamp, stamp).lastInsertRowid) : repo.insertSystem({ projectId: project.id, publicId: randomUUID(), code: "S", name: "System", systemType: "acs", scope: "project", now: stamp }).id;
  const system = repo.findSystemById(project.id, systemId)!;
  if (oldSchema) db.prepare("INSERT INTO project_equipment_systems(project_id,equipment_id,system_id,control_role,created_at) VALUES(?,?,?,?,?)").run(project.id, equipment.id, system.id, "primary", stamp);
  const resource = new ResourceCatalogRepository(db).insertResource({ publicId: randomUUID(), code: "R", name: "Owner", description: "", now: stamp });
  repo.replaceEquipmentResourceRoles(project.id, equipment.id, [{ resourceId: resource.id, role: "owner", isPrimary: 1 }], stamp);
  const task = new ScheduleRepository(db).insertTask({ projectId: project.id, publicId: randomUUID(), externalId: "TASK", name: "Task", type: "task", parentId: null, scheduleMode: "auto", requestedStart: "2026-11-13", startDate: "2026-11-13", endDate: "2026-11-13", duration: 1, progress: 0, sortOrder: 0, createdAt: stamp, updatedAt: stamp });
  repo.replaceTaskEquipmentLinks(project.id, task.id, [{ equipmentId: equipment.id, scope: "self" }], stamp);
  const areaId = Number(db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").run(randomUUID(), project.id, parent.id, "AREA", "Independent area", stamp, stamp).lastInsertRowid);
  db.prepare("INSERT INTO equipment_project_work_areas VALUES(?,?,?,?)").run(project.id, equipment.id, parent.id, areaId);
  db.prepare("INSERT INTO project_equipment_translations VALUES(?,?,?)").run(equipment.id, "en", "Fleet translation");
  // A real catalog-backed legacy process Target with coverage exercises every
  // inbound equipment reference without using production data or disabling guards.
  const item = (category: string, code: string) => Number(db.prepare("INSERT INTO project_master_items(public_id,category,code,name,active,sort_order,created_at,updated_at) VALUES(?,?,?,?,1,0,?,?)").run(randomUUID(), category, code, code, stamp, stamp).lastInsertRowid);
  const bu = item("BUSINESS_UNIT", "BU"), product = item("PRODUCT", "PRODUCT"), site = item("SITE_ENTITY", "SITE");
  db.prepare("INSERT INTO business_unit_products VALUES(?,?)").run(bu, product);
  db.prepare("INSERT INTO business_unit_product_sites VALUES(?,?,?)").run(bu, product, site);
  db.prepare("UPDATE projects SET business_unit_id=?,product_id=?,site_entity_id=? WHERE id=?").run(bu, product, site, project.id);
  const legacySchema = Boolean(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='process_types'").get());
  let occurrence: number | undefined;
  if (legacySchema && includeHistoricalTarget) {
    const type = Number(db.prepare("INSERT INTO process_types(public_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?)").run(randomUUID(), "TYPE", "Type", stamp, stamp).lastInsertRowid);
    occurrence = Number(db.prepare("INSERT INTO site_product_processes(public_id,business_unit_id,product_id,site_entity_id,process_type_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").run(randomUUID(), bu, product, site, type, "OCC", "Occurrence", stamp, stamp).lastInsertRowid);
    db.prepare("INSERT INTO project_process_occurrence_mappings(project_id,project_process_id,occurrence_id,business_unit_id,product_id,site_entity_id,work_area_id,created_at,updated_at) VALUES(?,?,?,?,?,?,NULL,?,?)").run(project.id, process.id, occurrence, bu, product, site, stamp, stamp);
    const legacyArea = Number(db.prepare("INSERT INTO work_areas(public_id,occurrence_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?,?)").run(randomUUID(), occurrence, "LEGACY", "Legacy area", stamp, stamp).lastInsertRowid);
    db.prepare("INSERT INTO equipment_work_areas VALUES(?,?,?,?,?)").run(project.id, equipment.id, process.id, occurrence, legacyArea);
  }
  if (legacySchema && !includeHistoricalTarget) return { project, equipment, process, parent, repo };
  db.transaction(() => {
    const target = legacySchema
      ? Number(db.prepare("INSERT INTO logistics_targets(public_id,project_id,code,name,scope,project_process_id,occurrence_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").run(randomUUID(), project.id, "T", "Legacy Target", "process", process.id, occurrence, stamp, stamp).lastInsertRowid)
      : Number(db.prepare("INSERT INTO logistics_targets(public_id,project_id,code,name,scope,project_process_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(), project.id, "T", "Legacy Target", "process", process.id, stamp, stamp).lastInsertRowid);
    const member = Number(db.prepare("INSERT INTO logistics_target_members(public_id,project_id,target_id,kind,equipment_id,created_at) VALUES(?,?,?,?,?,?)").run(randomUUID(), project.id, target, "equipment", equipment.id, stamp).lastInsertRowid);
    db.prepare("UPDATE logistics_targets SET anchor_member_id=? WHERE id=?").run(member, target);
    const binding = Number(db.prepare("INSERT INTO task_target_bindings(public_id,project_id,task_id,target_id,scope,selection,anchor_member_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").run(randomUUID(), project.id, task.id, target, "self", "subset", member, stamp, stamp).lastInsertRowid);
    db.prepare("INSERT INTO task_target_binding_members(project_id,binding_id,target_id,member_id,coverage) VALUES(?,?,?,?,?)").run(project.id, binding, target, member, 6);
  })();
  return { project, equipment, process, parent, repo };
}

describe("Issue #917 migration 0039", () => {
  it("upgrades populated 0038 without changing any row/PK/FK and preserves backup, restart and SQL guards", async () => {
    const dir = directory(), oldDir = migrations(join(dir, "old"), 38), filename = join(dir, "source.sqlite3");
    const testedMigrationDir = migrations(join(dir, "through39"), 39);
    const db = open(filename, oldDir), f = seed(db), before = snapshot(db);
    const previousSchema = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE type IN ('index','trigger') ORDER BY name").all() as Array<{ name: string; sql: string }>;
    const backup = join(dir, "before.sqlite3"); await db.backup(backup);
    expect(runMigrations(db, testedMigrationDir).applied).toEqual(["0039_optional_equipment_process.sql"]);
    expect(snapshot(db)).toEqual(before);
    const afterSchema = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE type IN ('index','trigger') ORDER BY name").all() as typeof previousSchema;
    expect(afterSchema.map(row => row.name)).toEqual(previousSchema.map(row => row.name));
    expect(afterSchema.filter(row => row.name !== "equipment_target_process_guard")).toEqual(previousSchema.filter(row => row.name !== "equipment_target_process_guard"));
    expect(db.pragma("foreign_key_check")).toEqual([]);
    expect(db.pragma("foreign_keys", { simple: true })).toBe(1);
    expect(() => db.prepare("UPDATE project_equipment SET process_id=NULL WHERE id=?").run(f.equipment.id)).toThrow("TARGET_EQUIPMENT_PROCESS_MISMATCH");
    expect(() => db.prepare("UPDATE project_equipment SET process_id=? WHERE id=?").run(f.parent.id, f.equipment.id)).toThrow("TARGET_EQUIPMENT_PROCESS_MISMATCH");
    expect(() => db.prepare("UPDATE project_equipment SET quantity=5 WHERE id=?").run(f.equipment.id)).toThrow("TARGET_COVERAGE_EXCEEDS_QUANTITY");
    const unassigned = f.repo.insertEquipment({ projectId: f.project.id, publicId: randomUUID(), processId: null, code: "UNASSIGNED", name: "Unit", equipmentType: "amr", managementUnit: "unit", quantity: 1, now: stamp });
    const after = snapshot(db); db.close();
    const restarted = open(filename, testedMigrationDir);
    expect(snapshot(restarted)).toEqual(after);
    expect(new LogisticsRepository(restarted).findEquipmentById(f.project.id, unassigned.id)?.processId).toBeNull();
    expect(restarted.pragma("integrity_check", { simple: true })).toBe("ok");
    expect(() => openDatabase({ filename, migrationsDirectory: oldDir })).toThrow("missing from disk");
    const restoredPath = join(dir, "isolated-restored.sqlite3"); copyFileSync(backup, restoredPath);
    const restored = open(restoredPath, oldDir);
    expect(snapshot(restored)).toEqual(before);
    expect(restored.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(38);
    expect(restored.pragma("foreign_key_check")).toEqual([]);
    expect(runMigrations(restored, testedMigrationDir).applied).toEqual(["0039_optional_equipment_process.sql"]);
    expect(snapshot(restored)).toEqual(before);
  });

  it.each(["sql", "foreign-key"] as const)("rolls back rebuilt rows, schema and ledger on late %s failure and restores FK enforcement", failure => {
    const dir = directory(), oldDir = migrations(join(dir, "old"), 38), badDir = migrations(join(dir, "bad"), 39);
    const testedMigrationDir = migrations(join(dir, "through39"), 39);
    const db = open(join(dir, "failure.sqlite3"), oldDir); seed(db);
    const before = snapshot(db), schema = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name").all();
    const path = join(badDir, "0039_optional_equipment_process.sql");
    writeFileSync(path, readFileSync(path, "utf8") + (failure === "sql" ? "\nINSERT INTO deliberately_missing_table VALUES(1);\n" : "\nUPDATE project_equipment SET equipment_type='nonexistent-type';\n"));
    expect(() => runMigrations(db, badDir)).toThrow(/rolled back/);
    expect(snapshot(db)).toEqual(before);
    expect(db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name").all()).toEqual(schema);
    expect(db.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(38);
    expect(db.pragma("foreign_keys", { simple: true })).toBe(1);
    expect(db.pragma("foreign_key_check")).toEqual([]);
    expect(runMigrations(db, testedMigrationDir).applied).toEqual(["0039_optional_equipment_process.sql"]);
    expect(snapshot(db)).toEqual(before);
  });

  it("creates a fresh nullable schema with project FK, quantity and type checks intact", () => {
    const db = open(":memory:"), f = seed(db);
    const input = { projectId: f.project.id, publicId: randomUUID(), processId: null, code: "NEW", name: "New", equipmentType: "amr", managementUnit: "unit" as const, quantity: 1, now: stamp };
    const unassigned = f.repo.insertEquipment(input);
    expect(unassigned.processId).toBeNull();
    const targetId = db.prepare("SELECT id FROM logistics_targets WHERE project_id=?").pluck().get(f.project.id);
    expect(() => db.prepare("INSERT INTO logistics_target_members(public_id,project_id,target_id,kind,equipment_id,created_at) VALUES(?,?,?,?,?,?)").run(randomUUID(), f.project.id, targetId, "equipment", unassigned.id, stamp)).toThrow("TARGET_EQUIPMENT_PROCESS_MISMATCH");
    expect(() => f.repo.insertEquipment({ ...input, publicId: randomUUID(), code: "BAD", quantity: 2 })).toThrow();
    expect(() => f.repo.insertEquipment({ ...input, publicId: randomUUID(), code: "BAD", processId: 999999 })).toThrow();
    expect(db.pragma("foreign_key_check")).toEqual([]);
  });
});

describe("Issue #917 legacy Target HTTP conflict", () => {
  it("returns 409 for changing/clearing process, atomically preserving name, quantity, coverage, memberships and revision", async () => {
    const db = open(":memory:"), f = seed(db), now = new Date(stamp), token = createSessionToken();
    new EditSessionRepository(db).insert({ projectId: f.project.id, tokenHash: token.tokenHash, authVersion: f.project.authVersion, createdAt: stamp, expiresAt: sessionExpiry(now).toISOString() });
    const base = "https://gantt.example.test", deps = { logisticsService: new LogisticsService(db, { clock: () => now }), projectService: new TaskFieldProjectService(db, { clock: () => now }), applicationBaseUrl: base, environment: "production" };
    const before = snapshot(db);
    for (const processId of [null, f.parent.publicId]) {
      const request = new Request(`${base}/api/projects/${f.project.publicId}/logistics/equipment/${f.equipment.publicId}`, { method: "PATCH", headers: { Origin: base, Cookie: `${editSessionCookieName("production", new URL(base))}=${token.rawToken}`, "If-Match": '"1"', "Content-Type": "application/json" }, body: JSON.stringify({ processId, name: "ROLLBACK", quantity: 10 }) });
      const response = await handleUpdateEquipment(request, f.project.publicId, f.equipment.publicId, deps);
      expect(response.status).toBe(409);
      expect((await response.json()).error.code).toBe("TARGET_EQUIPMENT_PROCESS_MISMATCH");
      expect(snapshot(db)).toEqual(before);
    }
    const request = new Request(`${base}/api/projects/${f.project.publicId}/logistics/equipment/${f.equipment.publicId}`, { method: "PATCH", headers: { Origin: base, Cookie: `${editSessionCookieName("production", new URL(base))}=${token.rawToken}`, "If-Match": '"1"', "Content-Type": "application/json" }, body: JSON.stringify({ name: "Retained Target" }) });
    expect((await handleUpdateEquipment(request, f.project.publicId, f.equipment.publicId, deps)).status).toBe(200);
    expect(f.repo.findEquipmentById(f.project.id, f.equipment.id)).toMatchObject({ processId: f.process.id, name: "Retained Target", quantity: 9 });
  });
});

// #925 extends the established real-native migration/whole-graph preservation seam.
describe("Issue #925 migration 0042", () => {
  function survivingRows(db: Database.Database) {
    return snapshot(db).filter(row => !["project_equipment_systems", "project_system_links"].includes(row.table)).map(row => ({ ...row,
      rows: row.table === "project_logistics_systems" ? (row.rows as Array<Record<string, unknown>>).map(value => Object.fromEntries(Object.entries(value).filter(([field])=>field!=="layer"))) : row.rows,
    }));
  }
  function oldFixture(db: Database.Database, mode: string, includeHistoricalTarget = true) {
    const f = seed(db, includeHistoricalTarget), task = db.prepare("SELECT id FROM tasks WHERE project_id=?").pluck().get(f.project.id) as number;
    const owner = db.prepare("SELECT id FROM resources LIMIT 1").pluck().get() as number;
    const systems: number[] = [];
    for (let index = 0; index < 3; index++) {
      const id = Number(db.prepare("INSERT INTO project_logistics_systems(public_id,project_id,code,name,system_type,layer,scope,active,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)")
        .run(randomUUID(), f.project.id, `S${index}`, `System ${index}`, index ? "acs" : "mcs", index ? "controller" : "coordinator", index === 2 ? "processes" : "project", index === 2 ? 0 : 1, stamp, stamp).lastInsertRowid);
      systems.push(id);
      db.prepare("INSERT INTO project_logistics_systems_translations VALUES(?,?,?)").run(id, "vi", `Synthetic system ${index}`);
      f.repo.replaceSystemResourceRoles(f.project.id, id, [{ resourceId: owner, role: index ? "developer" : "pi", isPrimary: index ? 0 : 1 }], stamp);
    }
    f.repo.setSystemProcesses(f.project.id, systems[2], [f.process.id], stamp);
    f.repo.replaceTaskSystemLinks(f.project.id, task, [{ systemId: systems[0], scope: "self" }, { systemId: systems[1], scope: "self" }], stamp);
    db.transaction(() => {
      const target = Number(db.prepare("INSERT INTO logistics_targets(public_id,project_id,code,name,scope,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").run(randomUUID(), f.project.id, "SYSTEM-T", "System archive", "project_common", stamp, stamp).lastInsertRowid);
      const member = Number(db.prepare("INSERT INTO logistics_target_members(public_id,project_id,target_id,kind,system_id,created_at) VALUES(?,?,?,?,?,?)").run(randomUUID(), f.project.id, target, "system", systems[0], stamp).lastInsertRowid);
      db.prepare("UPDATE logistics_targets SET anchor_member_id=? WHERE id=?").run(member, target);
    })();
    if (mode === "none") db.prepare("DELETE FROM project_equipment_systems").run();
    else {
      db.prepare("INSERT INTO project_equipment_systems(project_id,equipment_id,system_id,control_role,created_at) VALUES(?,?,?,?,?)").run(f.project.id, f.equipment.id, systems[1], "supporting", stamp);
      db.prepare("INSERT INTO project_system_links(project_id,source_system_id,target_system_id,relation_type,created_at) VALUES(?,?,?,?,?)").run(f.project.id, systems[0], systems[1], "coordinates", stamp);
      db.prepare("INSERT INTO project_system_links(project_id,source_system_id,target_system_id,relation_type,created_at) VALUES(?,?,?,?,?)").run(f.project.id, systems[0], systems[2], "coordinates", stamp);
      if (mode === "shared-inactive-legacy") db.prepare("INSERT INTO project_system_links(project_id,source_system_id,target_system_id,relation_type,created_at) VALUES(?,?,?,?,?)").run(f.project.id, systems[1], systems[2], "coordinates", stamp);
    }
    return { ...f, systems };
  }
  it.each(["none", "multiple", "shared-inactive-legacy"])("preserves every surviving row, ID, UUID, field, FK/index/trigger across 41→42, backup/reopen/re-run: %s", async mode => {
    const dir = directory(), oldDir = migrations(join(dir, "through41"), 41), filename = join(dir, "upgrade.sqlite3");
    const testedMigrationDir = migrations(join(dir, "through42"), 42);
    const db = open(filename, oldDir), f = oldFixture(db, mode), before = survivingRows(db);
    const beforeFull = snapshot(db), beforeSchema = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name").all();
    expect(db.pragma("foreign_keys", {simple:true})).toBe(1);
    const objects = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE type IN ('index','trigger') AND tbl_name NOT IN ('project_equipment_systems','project_system_links') ORDER BY type,name").all();
    const ledger = db.prepare("SELECT * FROM schema_migrations ORDER BY version").all();
    await db.backup(join(dir, "consistent-before.sqlite3"));
    expect(runMigrations(db, testedMigrationDir).applied).toEqual(["0042_retire_control_coordination.sql"]);
    expect(survivingRows(db)).toEqual(before);
    expect(db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE type IN ('index','trigger') AND tbl_name NOT IN ('project_equipment_systems','project_system_links') ORDER BY type,name").all()).toEqual(objects);
    expect(db.prepare("SELECT * FROM schema_migrations WHERE version<=41 ORDER BY version").all()).toEqual(ledger);
    expect(db.prepare("SELECT name FROM sqlite_schema WHERE name IN ('project_equipment_systems','project_system_links')").all()).toEqual([]);
    expect(db.pragma("table_info(project_logistics_systems)")).not.toContainEqual(expect.objectContaining({name:"layer"}));
    expect(db.pragma("foreign_keys", {simple:true})).toBe(1); expect(db.pragma("foreign_key_check")).toEqual([]); expect(db.pragma("integrity_check", {simple:true})).toBe("ok");
    // The surviving 0026 guard still protects a project-common system archive.
    expect(() => db.prepare("UPDATE project_logistics_systems SET scope='processes' WHERE id=?").run(f.systems[0])).toThrow();
    db.close();
    const reopened = open(filename, testedMigrationDir); expect(survivingRows(reopened)).toEqual(before); expect(runMigrations(reopened, testedMigrationDir).applied).toEqual([]);
    const fresh = open(":memory:", testedMigrationDir);
    const schema = (d: Database.Database) => d.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
    expect(schema(reopened)).toEqual(schema(fresh));
    const restored = open(join(dir, "consistent-before.sqlite3"), oldDir);
    expect(restored.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(41);
    expect(snapshot(restored)).toEqual(beforeFull);
    expect(restored.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name").all()).toEqual(beforeSchema);
    expect(restored.prepare("SELECT * FROM schema_migrations ORDER BY version").all()).toEqual(ledger);
    expect(survivingRows(restored)).toEqual(before); expect(restored.pragma("foreign_key_check")).toEqual([]);
    expect(runMigrations(restored, testedMigrationDir).applied).toEqual(["0042_retire_control_coordination.sql"]); expect(survivingRows(restored)).toEqual(before);
  });
  it("#925 migrated MCS→ACS→equipment DB selects only valid direct/Summary/archive Tasks and deduplicates shared Assignment", () => {
    const dir=directory(), oldDir=migrations(join(dir,"through41-aggregate"),41), db=open(join(dir,"aggregate.sqlite3"),oldDir);
    const f=oldFixture(db,"shared-inactive-legacy",false), schedules=new ScheduleRepository(db), catalog=new ResourceCatalogRepository(db);
    const resource=catalog.listResources()[0], tasks=new Map<string,ReturnType<ScheduleRepository["insertTask"]>>(), assignments=new Map<string,string>();
    f.repo.replaceTaskSystemLinks(f.project.id,schedules.listTasks(f.project.id).find(row=>row.externalId==="TASK")!.id,[],stamp);
    for(const code of ["SUMMARY","DIRECT","INHERITED","ARCHIVE","SHARED","ACS_ONLY","EQUIPMENT_ONLY"]){
      const row=schedules.insertTask({projectId:f.project.id,publicId:randomUUID(),externalId:code,name:code,type:code==="SUMMARY"?"summary":"task",parentId:["INHERITED","SHARED"].includes(code)?tasks.get("SUMMARY")!.id:null,scheduleMode:"auto",requestedStart:code==="SUMMARY"?null:"2026-11-13",startDate:"2026-11-13",endDate:"2026-11-13",duration:1,progress:0,sortOrder:tasks.size,createdAt:stamp,updatedAt:stamp});
      tasks.set(code,row);
      if(code!=="SUMMARY"){
        const assignment= randomUUID();assignments.set(code,assignment);
        catalog.replaceTaskAssignments({projectId:f.project.id,taskId:row.id,now:stamp,targets:[{publicId:resource.publicId,internalId:resource.id,kind:"resource",assignmentPublicId:assignment,assignmentStart:null,assignmentEnd:null,allocationPercent:100}]});
      }
    }
    f.repo.replaceTaskSystemLinks(f.project.id,tasks.get("SUMMARY")!.id,[{systemId:f.systems[0],scope:"subtree"}],stamp);
    for(const code of ["DIRECT","SHARED"]) f.repo.replaceTaskSystemLinks(f.project.id,tasks.get(code)!.id,[{systemId:f.systems[0],scope:"self"}],stamp);
    f.repo.replaceTaskSystemLinks(f.project.id,tasks.get("ACS_ONLY")!.id,[{systemId:f.systems[1],scope:"self"}],stamp);
    f.repo.replaceTaskEquipmentLinks(f.project.id,tasks.get("EQUIPMENT_ONLY")!.id,[{equipmentId:f.equipment.id,scope:"self"}],stamp);
    const archive=db.prepare("SELECT public_id FROM logistics_targets WHERE project_id=? AND code='SYSTEM-T'").pluck().get(f.project.id) as string;
    const bindings=new TaskTargetBindingRepository(db);
    for(const code of ["ARCHIVE","SHARED"]) bindings.replace(f.project.id,tasks.get(code)!.id,[{id:randomUUID(),taskId:tasks.get(code)!.publicId,targetId:archive,scope:"self",selection:"whole",memberIds:[]}],stamp);
    const expected=["DIRECT","INHERITED","ARCHIVE","SHARED"];
    const before=survivingRows(db);
    const testedMigrationDir = migrations(join(dir, "through42"), 42);
    expect(runMigrations(db,testedMigrationDir).applied).toEqual(["0042_retire_control_coordination.sql"]);
    expect(survivingRows(db)).toEqual(before);
    expect(runMigrations(db,migrationDir).applied).toEqual(["0043_work_area_equipment_types.sql","0044_retire_shared_process_catalog.sql"]);
    const beforeReport=survivingRows(db);
    const system=f.repo.findSystemById(f.project.id,f.systems[0])!;
    const service=new ResourceDashboardService(db,{clock:()=>new Date(stamp),mdPerMmEnvironment:"20"});
    const report=service.queryWbsView(f.project.publicId,{spec:{version:"wbs-view:v1",contextSourceVersion:"explicit-task-context:v1",root:"system",systemIds:[system.publicId],levels:["equipment","resource"]},filters:{from:"2026-11-13",to:"2026-11-13",asOfDate:"2026-11-13",mdPerMm:20}}) as WbsViewReportDto;
    expect([...report.taskIds].sort()).toEqual(expected.map(code=>tasks.get(code)!.publicId).sort());
    expect([...report.assignmentIds].sort()).toEqual(expected.map(code=>assignments.get(code)!).sort());
    expect(report.totals.assignments.effort.knownMd).toBe(4);
    expect(report.totals.configurationReference.equipmentIds).toEqual([]);
    expect(survivingRows(db)).toEqual(beforeReport);expect(db.pragma("foreign_key_check")).toEqual([]);
  });
  it.each([1,2,3,4])("rolls back schema, all data and checksum ledger after statement %i failure, then restarts successfully", statement => {
    const dir = directory(), oldDir = migrations(join(dir,"through41"),41), badDir = migrations(join(dir,"bad42"),42), filename = join(dir,"failure42.sqlite3");
    const db = open(filename,oldDir); oldFixture(db,"shared-inactive-legacy");
    const before = snapshot(db), schema = db.prepare("SELECT * FROM sqlite_schema ORDER BY name").all(), ledger = db.prepare("SELECT * FROM schema_migrations ORDER BY version").all();
    const path = join(badDir,"0042_retire_control_coordination.sql"), sql = readFileSync(path,"utf8"), fragments = sql.split(";");
    if(statement===4) writeFileSync(path,sql+"\nCREATE TRIGGER synthetic_ledger_failure BEFORE INSERT ON schema_migrations WHEN NEW.version=42 BEGIN SELECT RAISE(ABORT, 'synthetic ledger failure'); END;\n");
    else {fragments.splice(statement,0,"INSERT INTO deliberately_missing_table VALUES(1)"); writeFileSync(path,fragments.join(";"));}
    expect(() => runMigrations(db,badDir)).toThrow(/rolled back/);
    expect(snapshot(db)).toEqual(before); expect(db.prepare("SELECT * FROM sqlite_schema ORDER BY name").all()).toEqual(schema); expect(db.prepare("SELECT * FROM schema_migrations ORDER BY version").all()).toEqual(ledger);
    expect(db.pragma("foreign_keys",{simple:true})).toBe(1); expect(db.pragma("foreign_key_check")).toEqual([]); db.close();
    const reopened = open(filename,oldDir); expect(snapshot(reopened)).toEqual(before); expect(runMigrations(reopened,migrations(join(dir,"through42"),42)).applied).toEqual(["0042_retire_control_coordination.sql"]);
    const checksumFile=join(badDir,"0042_retire_control_coordination.sql"); writeFileSync(checksumFile,sql+"\n-- checksum drift\n");
    expect(() => runMigrations(reopened,badDir)).toThrow(/Checksum mismatch/);
    expect(reopened.pragma("integrity_check",{simple:true})).toBe("ok");
  });
});
