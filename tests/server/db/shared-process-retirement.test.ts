import { randomUUID } from "node:crypto";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { openDatabase } from "../../../src/server/db/core";
import { runMigrations } from "../../../src/server/db/migrations";
import { ProjectRepository } from "../../../src/server/repositories/project-repository-core";
import { LogisticsRepository } from "../../../src/server/repositories/logistics-repository-core";
import { ProjectWorkAreaRepository } from "../../../src/server/repositories/project-work-area-repository-core";
import { ProcessContextRepository } from "../../../src/server/repositories/process-context-repository-core";
import { ScheduleRepository } from "../../../src/server/repositories/schedule-repository-core";
import { loadTaskLogisticsCompatibility } from "../../../src/server/logistics/task-logistics-compatibility-core";

const migrations = join(process.cwd(), "db/migrations");
const migration = "0044_retire_shared_process_catalog.sql";
const now = "2026-12-01T00:00:00.000Z";
const directories: string[] = [];
const connections: Database.Database[] = [];
afterEach(() => {
  for (const db of connections.splice(0)) if (db.open) db.close();
  for (const dir of directories.splice(0)) rmSync(dir, {recursive:true, force:true});
});

function historical() {
  const dir = mkdtempSync(join(tmpdir(), "mastergantt-933-"));
  directories.push(dir);
  const prior = join(dir, "prior");
  cpSync(migrations, prior, {recursive:true, filter: path => !path.endsWith(migration)});
  const filename = join(dir, "gate.sqlite3");
  const {database:db} = openDatabase({filename, migrationsDirectory:prior});
  connections.push(db);
  return {db, filename};
}

function addTemplate(db: Database.Database, content: string) {
  db.prepare("INSERT INTO project_templates(public_id,name,content_json,created_at,updated_at) VALUES(?,?,?,?,?)")
    .run(randomUUID(), "Saved synthetic project", content, now, now);
}

function directGraph(db: Database.Database) {
  const project = new ProjectRepository(db).insert({
    publicId:randomUUID(), name:"Synthetic project", description:"", status:"planned",
    passwordKdf:"scrypt", passwordSalt:Buffer.alloc(16), passwordHash:Buffer.alloc(32),
    scryptN:32768, scryptR:8, scryptP:3, scryptKeyLength:32, calendarTimezone:"Asia/Seoul", createdAt:now, updatedAt:now,
  });
  const logistics = new LogisticsRepository(db);
  const process = logistics.insertProcess({projectId:project.id, publicId:randomUUID(), code:"P", name:"Process", parentId:null, now});
  const equipment = logistics.insertEquipment({projectId:project.id, publicId:randomUUID(), processId:process.id, code:"E", name:"Equipment", equipmentType:"amr", managementUnit:"fleet", quantity:10, now});
  const system = logistics.insertSystem({projectId:project.id, publicId:randomUUID(), code:"S", name:"System", systemType:"mcs", scope:"project", now});
  const task = new ScheduleRepository(db).insertTask({
    projectId:project.id, publicId:randomUUID(), externalId:"TASK", name:"Task", parentId:null, type:"summary",
    scheduleMode:"auto", requestedStart:null, startDate:null, endDate:null, duration:null, progress:null, sortOrder:0, createdAt:now, updatedAt:now,
  });
  const area = randomUUID();
  const areas = new ProjectWorkAreaRepository(db);
  areas.insert({publicId:area, projectId:project.id, processId:process.id, code:"WA", name:"Area", active:true, sortOrder:0, now});
  const areaId = areas.find(project.id, area)!.id;
  db.prepare("INSERT INTO equipment_project_work_areas VALUES(?,?,?,?)").run(project.id, equipment.id, process.id, areaId);
  db.prepare("INSERT INTO task_process_contexts VALUES(?,?)").run(project.id, task.id);
  db.prepare("INSERT INTO task_process_links VALUES(?,?,?,'subtree')").run(project.id, task.id, process.id);
  db.prepare("INSERT INTO task_project_work_area_links VALUES(?,?,?,?,'subtree')").run(project.id, task.id, process.id, areaId);
  logistics.replaceTaskEquipmentLinks(project.id, task.id, [{equipmentId:equipment.id, scope:"subtree"}], now);
  db.transaction(() => {
    const target = db.prepare("INSERT INTO logistics_targets(public_id,project_id,code,name,scope,created_at,updated_at) VALUES(?,?,?,?,'project_common',?,?)")
      .run(randomUUID(), project.id, "ARCHIVE", "Archive", now, now).lastInsertRowid;
    const member = db.prepare("INSERT INTO logistics_target_members(public_id,project_id,target_id,kind,system_id,created_at) VALUES(?,?,?,'system',?,?)")
      .run(randomUUID(), project.id, target, system.id, now).lastInsertRowid;
    db.prepare("UPDATE logistics_targets SET anchor_member_id=? WHERE id=?").run(member, target);
    db.prepare("INSERT INTO task_target_bindings(public_id,project_id,task_id,target_id,scope,selection,created_at,updated_at) VALUES(?,?,?,?,'self','whole',?,?)")
      .run(randomUUID(), project.id, task.id, target, now, now);
  })();
  addTemplate(db, JSON.stringify({logistics:{
    schemaVersion:8, processMappings:[], targets:[{occurrenceId:null, workAreaId:null}], projectWorkAreas:[{workAreaId:area,processCode:"P"}],
    equipmentWorkAreas:[{workAreaLinks:[{workAreaId:area,processCode:"P"}]}],
  }}));
  return {project,process,equipment,task,area,areaId};
}

describe("#933 migration 0044", () => {
  it("removes the retired schema on a fresh DB and can be run twice", () => {
    const {database:db} = openDatabase({filename:":memory:", migrationsDirectory:migrations});
    connections.push(db);
    const names = db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").pluck().all();
    for (const name of ["process_catalog_state","process_types","product_standard_processes","site_product_processes","work_areas","project_process_occurrence_mappings","task_work_area_links","equipment_work_areas","work_areas_translations"])
      expect(names).not.toContain(name);
    expect(names).toContain("project_work_area_context_state");
    expect(runMigrations(db, migrations).applied).toEqual([]);
    expect(db.pragma("foreign_key_check")).toEqual([]);
    expect(db.pragma("integrity_check", {simple:true})).toBe("ok");
  });

  it("preserves direct and archived rows, the revision and guards across upgrade and reopen", () => {
    const {db, filename} = historical();
    const f = directGraph(db);
    db.prepare("UPDATE process_catalog_state SET revision=19").run();
    const tables = ["project_work_areas","equipment_project_work_areas","task_process_contexts","task_process_links","task_project_work_area_links","task_equipment_links","logistics_target_members","task_target_bindings","project_templates"];
    const state = (db: Database.Database) => tables.map(table => db.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all());
    const before = state(db);
    const archived = db.prepare("SELECT id,public_id,anchor_member_id FROM logistics_targets").all();
    expect(runMigrations(db,migrations).applied).toEqual([migration]);
    db.close();
    const reopened = openDatabase({filename,migrationsDirectory:migrations});
    connections.push(reopened.database);
    const current = reopened.database;
    expect(reopened.migrations.applied).toEqual([]);
    expect(state(current)).toEqual(before);
    expect(current.prepare("SELECT id,public_id,anchor_member_id FROM logistics_targets").all()).toEqual(archived);
    expect(new ProcessContextRepository(current).revision()).toBe(19);
    expect(loadTaskLogisticsCompatibility(current,f.project.id,f.task.publicId).links).toHaveLength(1);
    expect(() => current.prepare("UPDATE tasks SET type='task' WHERE id=?").run(f.task.id)).toThrow();
    expect(() => current.prepare("UPDATE task_process_links SET scope='self' WHERE task_id=?").run(f.task.id)).toThrow("WORK_AREA_PROCESS_SCOPE_MISMATCH");
    expect(() => current.prepare("DELETE FROM logistics_targets WHERE project_id=?").run(f.project.id)).toThrow();
    expect(() => current.prepare("DELETE FROM project_work_areas WHERE id=?").run(f.areaId)).toThrow();
    expect(current.pragma("foreign_key_check")).toEqual([]);
    expect(current.pragma("integrity_check", {simple:true})).toBe("ok");
    current.prepare("DELETE FROM projects WHERE id=?").run(f.project.id);
    expect(current.pragma("foreign_key_check")).toEqual([]);
  });

  it.each(["catalog only","mixed","mapping in saved template","unowned saved WorkArea","invalid saved JSON"])("rejects %s and rolls back the exact prior schema", scenario => {
    const {db} = historical();
    if (scenario === "mixed") directGraph(db);
    if (scenario === "catalog only" || scenario === "mixed") {
      db.prepare("INSERT INTO process_types(public_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?)")
        .run(randomUUID(), "OLD", "Old shared type", now, now);
    } else if (scenario === "mapping in saved template") {
      addTemplate(db, JSON.stringify({logistics:{processMappings:[{occurrenceId:randomUUID()}]}}));
    } else if (scenario === "unowned saved WorkArea") {
      addTemplate(db, JSON.stringify({logistics:{equipmentWorkAreas:[{workAreaLinks:[{workAreaId:randomUUID(),processCode:"P"}]}]}}));
    } else {
      addTemplate(db, "{invalid json");
    }
    const schema = () => db.prepare("SELECT type,name,sql FROM sqlite_schema ORDER BY name").all();
    const before = schema();
    const templates = db.prepare("SELECT content_json FROM project_templates ORDER BY id").all();
    const catalog = db.prepare("SELECT * FROM process_types").all();
    expect(() => runMigrations(db,migrations)).toThrow(expect.objectContaining({cause:expect.objectContaining({message:expect.stringContaining("legacy_process_references_present")})}));
    expect(schema()).toEqual(before);
    expect(db.prepare("SELECT content_json FROM project_templates ORDER BY id").all()).toEqual(templates);
    expect(db.prepare("SELECT * FROM process_types").all()).toEqual(catalog);
    expect(db.prepare("SELECT MAX(version) FROM schema_migrations").pluck().get()).toBe(43);
    expect(db.pragma("foreign_keys",{simple:true})).toBe(1);
    expect(db.pragma("foreign_key_check")).toEqual([]);
  });
});
