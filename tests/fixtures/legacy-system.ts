import type Database from "better-sqlite3";
import { LogisticsRepository, type InsertSystemRecord } from "../../src/server/repositories/logistics-repository-core";

/** Historical migration fixture only. Product repositories support the current
 * schema; old required layer columns are populated solely to exercise upgrades. */
export function insertSystemFixture(db: Database.Database, input: InsertSystemRecord) {
  const repository = new LogisticsRepository(db);
  if (!(db.pragma("table_info(project_logistics_systems)") as Array<{name:string}>).some(row => row.name === "layer"))
    return repository.insertSystem(input);
  const result = db.prepare(`INSERT INTO project_logistics_systems
    (public_id,project_id,code,name,system_type,layer,scope,vendor,description,active,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(input.publicId,input.projectId,input.code,input.name,input.systemType,
      input.systemType === "mcs" ? "coordinator" : "controller",input.scope,input.vendor??"",input.description??"",input.active??1,input.now,input.now);
  return repository.findSystemById(input.projectId,Number(result.lastInsertRowid))!;
}
