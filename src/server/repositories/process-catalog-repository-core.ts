import type Database from "better-sqlite3";

/** The direct WorkArea context keeps the pre-retirement revision on the public wire. */
export function readProjectWorkAreaRevision(db: Database.Database): number {
  return db.prepare("SELECT revision FROM project_work_area_context_state WHERE id=1").pluck().get() as number;
}
