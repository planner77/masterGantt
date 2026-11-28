import { createHash, randomUUID } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import Database from "better-sqlite3";
import { afterEach, describe, expect, it } from "vitest";

import { validateDatabasePath } from "../../../src/server/db/config";
import { openDatabase } from "../../../src/server/db/core";
import {
  MigrationError,
  runMigrations,
} from "../../../src/server/db/migrations";
import { ProjectRepository } from "../../../src/server/repositories/project-repository-core";
import { ScheduleRepository } from "../../../src/server/repositories/schedule-repository-core";

const sourceMigrations = join(process.cwd(), "db", "migrations");
const temporaryDirectories: string[] = [];

function temporaryDirectory(): string {
  const directory = mkdtempSync(join(tmpdir(), "mastergantt-db-test-"));
  temporaryDirectories.push(directory);
  return directory;
}

function copiedMigrations(maxVersion?: number): string {
  const directory = join(temporaryDirectory(), "migrations");
  mkdirSync(directory, { recursive: true });
  for (const file of readdirSync(sourceMigrations)) {
    if (file.endsWith(".sql")) {
      const version = Number(file.slice(0, 4));
      if (maxVersion === undefined || version <= maxVersion) {
        copyFileSync(join(sourceMigrations, file), join(directory, file));
      }
    }
  }
  return directory;
}

function insertProject(database: Database.Database, name: string): number {
  const now = new Date().toISOString();
  const result = database
    .prepare(
      `
        INSERT INTO projects (
          public_id, name, description, password_kdf, password_salt,
          password_hash, scrypt_n, scrypt_r, scrypt_p, scrypt_key_length,
          calendar_timezone, created_at, updated_at
        ) VALUES (?, ?, '', 'scrypt', ?, ?, 32768, 8, 3, 32, 'Asia/Seoul', ?, ?)
      `,
    )
    .run(randomUUID(), name, Buffer.alloc(16, 1), Buffer.alloc(32, 2), now, now);

  return Number(result.lastInsertRowid);
}

interface InsertTaskOptions {
  projectId: number;
  name: string;
  type?: "task" | "summary" | "milestone";
  parentId?: number | null;
  progress?: number;
}

function insertTask(
  database: Database.Database,
  options: InsertTaskOptions,
): number {
  const now = new Date().toISOString();
  const type = options.type ?? "task";
  const isMilestone = type === "milestone";
  const isSummary = type === "summary";
  const date = "2026-09-14";
  const result = database
    .prepare(
      `
        INSERT INTO tasks (
          project_id, external_id, public_id, name, type, schedule_mode,
          requested_start, start_date, end_date, duration, progress,
          parent_id, sort_order, created_at, updated_at
        ) VALUES (
          @projectId, @externalId, @publicId, @name, @type, 'auto',
          @requestedStart, @startDate, @endDate, @duration, @progress,
          @parentId, 0, @createdAt, @updatedAt
        )
      `,
    )
    .run({
      projectId: options.projectId,
      externalId: randomUUID(),
      publicId: randomUUID(),
      name: options.name,
      type,
      requestedStart: isSummary ? null : date,
      startDate: date,
      endDate: date,
      duration: isMilestone || isSummary ? 0 : 1,
      progress: options.progress ?? 0,
      parentId: options.parentId ?? null,
      createdAt: now,
      updatedAt: now,
    });

  return Number(result.lastInsertRowid);
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("SQLite connection and schema", () => {
  it("adds explicit stage storage to schema 21 without inferring or altering existing data", () => {
    const filename = join(temporaryDirectory(), "legacy-stage.sqlite3");
    const original = openDatabase({ filename, migrationsDirectory: copiedMigrations(21) }).database;
    const projectId = insertProject(original, "Legacy Stage");
    const repo = new ScheduleRepository(original), stamp = "2026-10-05T01:00:00.000Z";
    const member = repo.insertTask({ projectId, publicId: randomUUID(), externalId: "T", name: "Member", type: "task", scheduleMode: "auto", requestedStart: "2026-10-05", startDate: "2026-10-05", endDate: "2026-10-06", duration: 2, progress: 100, status: "completed", parentId: null, sortOrder: 0, createdAt: stamp, updatedAt: stamp });
    const milestone = repo.insertTask({ projectId, publicId: randomUUID(), externalId: "M", name: "Stage", type: "milestone", scheduleMode: "auto", requestedStart: "2026-10-05", startDate: "2026-10-05", endDate: "2026-10-05", duration: 0, progress: 100, status: "completed", parentId: null, sortOrder: 1, createdAt: stamp, updatedAt: stamp });
    repo.insertLink({ projectId, publicId: randomUUID(), predecessorTaskId: member.id, successorTaskId: milestone.id, type: "SS", lag: -1, createdAt: stamp, updatedAt: stamp });
    original.prepare("INSERT INTO resources(public_id,name,created_at,updated_at) VALUES(?,?,?,?)").run(randomUUID(), "Legacy R", stamp, stamp);
    original.prepare("INSERT INTO task_assignments(public_id,project_id,task_id,resource_id,created_at,updated_at) VALUES(?,?,?,1,?,?)").run(randomUUID(), projectId, member.id, stamp, stamp);
    // Preserve all legacy raw data, compare after excluding only the new column.
    const state = (db: Database.Database) => ["projects", "tasks", "links", "resources", "task_assignments"].map((table) => {
      const rows = db.prepare(`SELECT * FROM ${table} ORDER BY id`).all() as Array<Record<string, unknown>>;
      const additions = table === "projects"
        ? ["visibility", "workspace_issue_visible", "workspace_dashboard_visible", "workspace_master_visible"]
        : table === "tasks" ? ["description_format"] : [];
      return rows.map(row => Object.fromEntries(Object.entries(row).filter(([name]) => !additions.includes(name))));
    });
    const before = state(original); original.close();
    const migrated = openDatabase({ filename, migrationsDirectory: sourceMigrations });
    try {
      expect(migrated.migrations.applied).toEqual(["0022_task_milestone_memberships.sql", "0023_deprecate_task_assignment_roles.sql", "0024_project_master_relations.sql", "0025_process_catalog.sql","0026_logistics_targets.sql","0027_task_target_bindings.sql","0028_process_context.sql", "0029_project_resource_memberships.sql", "0030_project_work_areas.sql", "0031_project_visibility.sql", "0032_project_issues.sql", "0033_project_issue_credentials_soft_delete.sql", "0034_project_issue_business_status.sql", "0035_country_calendar_catalog.sql", "0036_display_name_translations.sql", "0037_project_workspace_tabs.sql", "0038_description_formats.sql", "0039_optional_equipment_process.sql", "0040_project_issue_equipment.sql", "0041_ui_translation_overrides.sql"]);
      expect(state(migrated.database)).toEqual(before);
      expect(migrated.database.prepare("SELECT description_format FROM tasks ORDER BY id").pluck().all()).toEqual(["plain", "plain"]);
      expect(migrated.database.prepare("SELECT visibility FROM projects WHERE id = ?").pluck().get(projectId)).toBe("public");
      expect(migrated.database.prepare("SELECT workspace_issue_visible, workspace_dashboard_visible, workspace_master_visible FROM projects WHERE id = ?").get(projectId)).toEqual({ workspace_issue_visible: 1, workspace_dashboard_visible: 1, workspace_master_visible: 1 });
      expect(migrated.database.prepare("SELECT * FROM task_milestone_memberships").all()).toEqual([]);
      expect(migrated.database.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
    } finally { migrated.database.close(); }
  });

  it("applies the schema with the required connection pragmas and indexes", () => {
    const directory = temporaryDirectory();
    const filename = join(directory, "application.sqlite3");
    const { database, migrations } = openDatabase({
      filename,
      migrationsDirectory: sourceMigrations,
    });

    try {
      expect(migrations.applied).toEqual([
        "0001_initial_schema.sql",
        "0002_task_description_url.sql",
        "0003_resource_catalog.sql",
        "0004_project_owner.sql",
        "0005_resource_workload.sql",
        "0006_work_calendars.sql",
        "0007_resource_admin_credentials.sql",
        "0008_project_status.sql",
        "0009_logistics_domain.sql",
        "0010_logistics_resource_roles.sql",
        "0011_task_logistics_links.sql",
        "0012_project_templates.sql",
        "0013_link_types_and_lag.sql",
        "0014_task_baseline.sql",
        "0015_logistics_type_catalog.sql",
        "0016_resource_developer_grade.sql",
        "0017_project_master_catalog.sql",
        "0018_empty_summary_schedule.sql",
        "0019_task_status.sql",
        "0020_resource_roles.sql",
        "0021_task_assignment_roles.sql",
        "0022_task_milestone_memberships.sql",
        "0023_deprecate_task_assignment_roles.sql",
        "0024_project_master_relations.sql",
        "0025_process_catalog.sql",
        "0026_logistics_targets.sql",
        "0027_task_target_bindings.sql",
        "0028_process_context.sql", "0029_project_resource_memberships.sql", "0030_project_work_areas.sql", "0031_project_visibility.sql", "0032_project_issues.sql", "0033_project_issue_credentials_soft_delete.sql", "0034_project_issue_business_status.sql", "0035_country_calendar_catalog.sql", "0036_display_name_translations.sql", "0037_project_workspace_tabs.sql", "0038_description_formats.sql", "0039_optional_equipment_process.sql", "0040_project_issue_equipment.sql", "0041_ui_translation_overrides.sql",
      ]);
      expect(database.pragma("foreign_keys", { simple: true })).toBe(1);
      expect(database.pragma("journal_mode", { simple: true })).toBe("wal");
      expect(database.pragma("synchronous", { simple: true })).toBe(2);
      expect(database.pragma("busy_timeout", { simple: true })).toBe(5000);

      const tables = database
        .prepare(
          "SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name",
        )
        .pluck()
        .all();
      expect(tables).toEqual([
        "business_unit_product_sites",
        "business_unit_products",
        "country_calendar_catalog_state",
        "country_calendar_datasets",
        "country_calendar_dates",
        "edit_sessions",
        "equipment_project_work_areas",
        "equipment_work_areas",
        "i18n_audit",
        "i18n_catalog_state",
        "i18n_overrides",
        "i18n_published_history",
        "links",
        "logistics_catalog_admin_credentials",
        "logistics_catalog_admin_sessions",
        "logistics_equipment_types",
        "logistics_equipment_types_translations",
        "logistics_system_types",
        "logistics_system_types_translations",
        "logistics_target_members",
        "logistics_targets",
        "logistics_type_catalog_state",
        "process_catalog_state",
        "process_types",
        "process_types_translations",
        "product_standard_processes",
        "product_standard_processes_translations",
        "project_equipment",
        "project_equipment_resource_roles",
        "project_equipment_systems",
        "project_equipment_translations",
        "project_issue_credential_audit",
        "project_issue_equipment",
        "project_issue_equipment_types",
        "project_issues",
        "project_logistics_systems",
        "project_logistics_systems_translations",
        "project_master_admin_credentials",
        "project_master_admin_sessions",
        "project_master_catalog_state",
        "project_master_items",
        "project_master_items_translations",
        "project_process_occurrence_mappings",
        "project_processes",
        "project_processes_translations",
        "project_resource_memberships",
        "project_system_links",
        "project_system_processes",
        "project_system_resource_roles",
        "project_templates",
        "project_work_areas",
        "project_work_areas_translations",
        "projects",
        "resource_catalog_admin_credentials",
        "resource_catalog_admin_sessions",
        "resource_catalog_state",
        "resource_group_members",
        "resource_groups",
        "resource_groups_translations",
        "resource_roles",
        "resources",
        "schema_migrations",
        "site_product_processes",
        "site_product_processes_translations",
        "task_assignments",
        "task_equipment_links",
        "task_milestone_memberships",
        "task_process_contexts",
        "task_process_links",
        "task_project_work_area_links",
        "task_system_links",
        "task_target_binding_members",
        "task_target_bindings",
        "task_work_area_links",
        "tasks",
        "work_areas",
        "work_areas_translations",
        "work_calendar_dates",
        "work_calendar_rules",
      ]);

      const indexes = database
        .prepare(
          "SELECT name FROM sqlite_schema WHERE type = 'index' AND name NOT LIKE 'sqlite_autoindex%' ORDER BY name",
        )
        .pluck()
        .all();
      expect(indexes).toEqual([
        "business_unit_product_sites_site_idx",
        "business_unit_products_product_idx",
        "edit_sessions_project_expires_idx",
        "equipment_project_work_areas_area_idx",
        "equipment_resource_one_primary",
        "equipment_systems_one_primary",
        "equipment_work_areas_area_idx",
        "equipment_work_areas_owner_idx",
        "i18n_audit_revision",
        "links_project_predecessor_idx",
        "links_project_successor_idx",
        "logistics_catalog_admin_sessions_expiry_idx",
        "logistics_target_member_equipment_uq",
        "logistics_target_member_equipment_usage_idx",
        "logistics_target_member_system_uq",
        "logistics_target_member_system_usage_idx",
        "logistics_targets_process_idx",
        "logistics_targets_project_scope_idx",
        "logistics_targets_work_area_idx",
        "product_standard_processes_type_idx",
        "project_equipment_project_process_idx",
        "project_equipment_project_public_idx",
        "project_equipment_resource_roles_equipment_idx",
        "project_equipment_resource_roles_resource_idx",
        "project_equipment_systems_equipment_idx",
        "project_equipment_systems_system_idx",
        "project_issue_credential_audit_issue_idx",
        "project_issue_equipment_reference_idx",
        "project_issue_equipment_types_reference_idx",
        "project_issues_business_status_idx",
        "project_issues_created_idx",
        "project_issues_project_public_idx",
        "project_issues_status_idx",
        "project_issues_visible_idx",
        "project_issues_visible_status_idx",
        "project_master_admin_sessions_expiry_idx",
        "project_master_items_category_active_sort_idx",
        "project_process_occurrence_mappings_occurrence_idx",
        "project_process_occurrence_mappings_work_area_idx",
        "project_processes_project_parent_idx",
        "project_processes_project_sort_order_idx",
        "project_resource_memberships_resource_idx",
        "project_system_links_source_idx",
        "project_system_links_target_idx",
        "project_system_processes_process_idx",
        "project_system_processes_system_idx",
        "project_system_resource_roles_resource_idx",
        "project_system_resource_roles_system_idx",
        "project_templates_active_idx",
        "project_templates_created_at_idx",
        "project_work_areas_owner_idx",
        "projects_business_unit_idx",
        "projects_product_idx",
        "projects_site_entity_idx",
        "resource_admin_sessions_expiry_idx",
        "resource_group_members_resource_idx",
        "resource_roles_role_resource_idx",
        "site_product_processes_standard_idx",
        "site_product_processes_type_idx",
        "system_resource_one_primary",
        "task_assignments_group_idx",
        "task_assignments_group_unique_idx",
        "task_assignments_project_task_idx",
        "task_assignments_resource_idx",
        "task_assignments_resource_unique_idx",
        "task_assignments_resource_workload_idx",
        "task_equipment_links_equipment_idx",
        "task_equipment_links_task_idx",
        "task_milestone_memberships_target_idx",
        "task_process_links_process_idx",
        "task_project_work_area_links_area_idx",
        "task_system_links_system_idx",
        "task_system_links_task_idx",
        "task_target_binding_member_usage_idx",
        "task_target_binding_target_idx",
        "task_work_area_links_area_idx",
        "task_work_area_links_owner_idx",
        "tasks_project_parent_idx",
        "tasks_project_sort_order_idx",
        "work_calendar_dates_rule_date_idx",
        "work_calendar_rules_project_idx",
      ]);
      expect(database.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
      expect(database.prepare("SELECT name, type FROM pragma_table_info('task_assignments') WHERE name = 'assignment_role'").get())
        .toEqual({ name: "assignment_role", type: "TEXT" });
      expect(database.prepare("SELECT name FROM sqlite_schema WHERE type = 'trigger' AND name = 'resource_roles_assignment_delete_guard'").pluck().get())
        .toBeUndefined();
    } finally {
      database.close();
    }
  });

  it("persists rows when a file database is closed and reopened", () => {
    const directory = temporaryDirectory();
    const filename = join(directory, "persistent.sqlite3");
    const first = openDatabase({
      filename,
      migrationsDirectory: sourceMigrations,
    });
    const projectId = insertProject(first.database, "Persistent project");
    first.database.close();

    const second = openDatabase({
      filename,
      migrationsDirectory: sourceMigrations,
    });
    try {
      expect(second.migrations.applied).toEqual([]);
      expect(
        second.database
          .prepare("SELECT name FROM projects WHERE id = ?")
          .pluck()
          .get(projectId),
      ).toBe("Persistent project");
    } finally {
      second.database.close();
    }
  });

  it("preserves computed summary spans beyond the leaf duration limit", () => {
    const { database } = openDatabase({
      filename: ":memory:",
      migrationsDirectory: sourceMigrations,
    });

    try {
      const projectId = insertProject(database, "Duration bounds");
      const summaryId = insertTask(database, {
        projectId,
        name: "Long summary",
        type: "summary",
      });
      database
        .prepare("UPDATE tasks SET duration = 10001 WHERE id = ?")
        .run(summaryId);
      expect(
        database.prepare("SELECT duration FROM tasks WHERE id = ?").pluck().get(summaryId),
      ).toBe(10001);

      const taskId = insertTask(database, {
        projectId,
        name: "Bounded leaf",
      });
      expect(() =>
        database.prepare("UPDATE tasks SET duration = 10001 WHERE id = ?").run(taskId),
      ).toThrow(/CHECK constraint failed/);
    } finally {
      database.close();
    }
  });
});

describe("Issue #303 task status migration", () => {
  it("backfills status from progress and preserves it across reopen", () => {
    const directory = copiedMigrations(19);
    const migration19 = join(directory, "0019_task_status.sql");
    const migrationContents = readFileSync(migration19);
    unlinkSync(migration19);
    const filename = join(temporaryDirectory(), "task-status.sqlite3");
    const before = openDatabase({ filename, migrationsDirectory: directory });
    const projectId = insertProject(before.database, "Task status migration");
    const zeroId = insertTask(before.database, { projectId, name: "Zero", progress: 0 });
    const partialId = insertTask(before.database, { projectId, name: "Partial", progress: 50 });
    const doneId = insertTask(before.database, { projectId, name: "Done", progress: 100 });
    before.database.close();

    writeFileSync(migration19, migrationContents);
    const migrated = openDatabase({ filename, migrationsDirectory: directory });
    try {
      expect(migrated.migrations.applied).toEqual(["0019_task_status.sql"]);
      expect(migrated.database.prepare("SELECT id, status FROM tasks ORDER BY id").all()).toEqual([
        { id: zeroId, status: "not_started" },
        { id: partialId, status: "in_progress" },
        { id: doneId, status: "completed" },
      ]);
      expect(() => migrated.database.prepare("UPDATE tasks SET status = 'unknown' WHERE id = ?").run(zeroId)).toThrow();
    } finally {
      migrated.database.close();
    }

    const reopened = openDatabase({ filename, migrationsDirectory: directory });
    try {
      expect(reopened.migrations.applied).toEqual([]);
      expect(reopened.database.prepare("SELECT status FROM tasks WHERE id = ?").pluck().get(doneId)).toBe("completed");
    } finally {
      reopened.database.close();
    }
  });
});

describe("migration safety", () => {
  it("backfills existing projects as in progress and keeps new projects planned", () => {
    const directory = copiedMigrations(8);
    const migration8 = join(directory, "0008_project_status.sql");
    const migration8Contents = readFileSync(migration8);
    unlinkSync(migration8);
    const filename = join(temporaryDirectory(), "project-status.sqlite3");
    const before = openDatabase({ filename, migrationsDirectory: directory });
    const existingId = insertProject(before.database, "Existing project");
    before.database.prepare("UPDATE projects SET revision = 7 WHERE id = ?").run(existingId);
    const preserved = before.database.prepare(
      "SELECT id, public_id, name, description, revision, updated_at FROM projects WHERE id = ?",
    ).get(existingId);
    before.database.close();

    writeFileSync(migration8, migration8Contents);
    const migrated = openDatabase({ filename, migrationsDirectory: directory });
    let newId = 0;
    try {
      expect(migrated.migrations.applied).toEqual(["0008_project_status.sql"]);
      expect(migrated.database.prepare("SELECT status FROM projects WHERE id = ?").pluck().get(existingId))
        .toBe("in_progress");
      expect(migrated.database.prepare(
        "SELECT id, public_id, name, description, revision, updated_at FROM projects WHERE id = ?",
      ).get(existingId)).toEqual(preserved);
      newId = insertProject(migrated.database, "New project");
      expect(migrated.database.prepare("SELECT status FROM projects WHERE id = ?").pluck().get(newId))
        .toBe("planned");
      expect(() => migrated.database.prepare("UPDATE projects SET status = NULL WHERE id = ?").run(newId)).toThrow();
      expect(() => migrated.database.prepare("UPDATE projects SET status = 'unknown' WHERE id = ?").run(newId)).toThrow();
    } finally {
      migrated.database.close();
    }

    const reopened = openDatabase({ filename, migrationsDirectory: directory });
    try {
      expect(reopened.migrations.applied).toEqual([]);
      expect(reopened.database.prepare("SELECT id, status FROM projects ORDER BY id").all())
        .toEqual([{ id: existingId, status: "in_progress" }, { id: newId, status: "planned" }]);
    } finally {
      reopened.database.close();
    }
  });

  it("rolls back the status column, backfill, and ledger if migration 0008 fails", () => {
    const directory = copiedMigrations(8);
    const migration8 = join(directory, "0008_project_status.sql");
    const contents = readFileSync(migration8, "utf8");
    unlinkSync(migration8);
    const database = new Database(":memory:");
    try {
      runMigrations(database, directory);
      const existingId = insertProject(database, "Rollback project");
      writeFileSync(migration8, `${contents}\nINVALID SQL;\n`);
      expect(() => runMigrations(database, directory)).toThrow(MigrationError);
      expect(database.prepare("SELECT name FROM pragma_table_info('projects') WHERE name = 'status'").get())
        .toBeUndefined();
      expect(database.prepare("SELECT name FROM projects WHERE id = ?").pluck().get(existingId))
        .toBe("Rollback project");
      expect(database.prepare("SELECT max(version) AS version FROM schema_migrations").get())
        .toEqual({ version: 7 });
    } finally {
      database.close();
    }
  });

  it("migrates existing project_holidays one-for-one into editable work calendar rules", () => {
    const directory = copiedMigrations(8);
    const migration6=join(directory,"0006_work_calendars.sql");
    const migration6Contents=readFileSync(migration6);
    const migration7=join(directory,"0007_resource_admin_credentials.sql");
    const migration7Contents=readFileSync(migration7);
    const migration8=join(directory,"0008_project_status.sql");
    const migration8Contents=readFileSync(migration8);
    unlinkSync(migration8);
    unlinkSync(migration7);
    unlinkSync(migration6);
    const database=new Database(":memory:");

    try {
      runMigrations(database,directory);
      const projectId=insertProject(database,"Legacy holidays");
      const now="2026-09-11T01:00:00.000Z";
      database.prepare(
        "INSERT INTO project_holidays (project_id, holiday_date, name, created_at) VALUES (?, ?, ?, ?)",
      ).run(projectId,"2026-10-06","Legacy day",now);

      writeFileSync(migration6,migration6Contents);
      writeFileSync(migration7,migration7Contents);
      writeFileSync(migration8,migration8Contents);
      expect(runMigrations(database,directory).applied).toEqual(["0006_work_calendars.sql","0007_resource_admin_credentials.sql","0008_project_status.sql"]);

      expect(database.prepare(
        "SELECT holiday_date, name FROM project_holidays WHERE project_id = ?",
      ).all(projectId)).toEqual([{holiday_date:"2026-10-06",name:"Legacy day"}]);
      expect(database.prepare(
        `SELECT kind,target_type,scope,effective_from,effective_to,name
         FROM work_calendar_rules WHERE project_id = ?`,
      ).get(projectId)).toEqual({
        kind:"CUSTOM",target_type:"PROJECT",scope:"DATE_RANGE",
        effective_from:"2026-10-06",effective_to:"2026-10-06",name:"Legacy day",
      });
      expect(database.prepare(
        `SELECT date,day_type,name FROM work_calendar_dates
         WHERE calendar_rule_id=(SELECT id FROM work_calendar_rules WHERE project_id = ?)`,
      ).get(projectId)).toEqual({date:"2026-10-06",day_type:"NON_WORKING",name:"Legacy day"});
    } finally {
      database.close();
    }
  });

  it("rolls back logistics domain tables and ledger if migration 0009 fails", () => {
    const directory = copiedMigrations(9);
    const migration9 = join(directory, "0009_logistics_domain.sql");
    const contents = readFileSync(migration9, "utf8");
    unlinkSync(migration9);
    const database = new Database(":memory:");
    try {
      runMigrations(database, directory);
      expect(database.prepare("SELECT max(version) AS version FROM schema_migrations").get())
        .toEqual({ version: 8 });
      writeFileSync(migration9, `${contents}\nINVALID SQL;\n`);
      expect(() => runMigrations(database, directory)).toThrow(MigrationError);
      expect(database.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name = 'project_processes'").get())
        .toBeUndefined();
      expect(database.prepare("SELECT max(version) AS version FROM schema_migrations").get())
        .toEqual({ version: 8 });
    } finally {
      database.close();
    }
  });

  it("rolls back logistics resource role tables and ledger if migration 0010 fails", () => {
    const directory = copiedMigrations(10);
    const migration10 = join(directory, "0010_logistics_resource_roles.sql");
    const contents = readFileSync(migration10, "utf8");
    unlinkSync(migration10);
    const database = new Database(":memory:");
    try {
      runMigrations(database, directory);
      expect(database.prepare("SELECT max(version) AS version FROM schema_migrations").get())
        .toEqual({ version: 9 });
      writeFileSync(migration10, `${contents}\nINVALID SQL;\n`);
      expect(() => runMigrations(database, directory)).toThrow(MigrationError);
      expect(database.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name = 'project_equipment_resource_roles'").get())
        .toBeUndefined();
      expect(database.prepare("SELECT max(version) AS version FROM schema_migrations").get())
        .toEqual({ version: 9 });
    } finally {
      database.close();
    }
  });

  it("rolls back the ledger and every pending migration when one fails", () => {
    const directory = temporaryDirectory();
    writeFileSync(join(directory, "0001_first.sql"), "CREATE TABLE first_table (id INTEGER);\n");
    writeFileSync(
      join(directory, "0002_broken.sql"),
      "CREATE TABLE partial_table (id INTEGER);\nTHIS IS NOT SQL;\n",
    );
    const database = new Database(":memory:");

    try {
      expect(() => runMigrations(database, directory)).toThrow(MigrationError);
      const tables = database
        .prepare("SELECT name FROM sqlite_schema WHERE type = 'table'")
        .pluck()
        .all();
      expect(tables).toEqual([]);
    } finally {
      database.close();
    }
  });

  it("fails closed when an applied migration checksum changes", () => {
    const directory = copiedMigrations();
    const database = new Database(":memory:");

    try {
      runMigrations(database, directory);
      const migrationPath = join(directory, "0001_initial_schema.sql");
      writeFileSync(
        migrationPath,
        `${readFileSync(migrationPath, "utf8")}\n-- changed after application\n`,
      );

      expect(() => runMigrations(database, directory)).toThrow(
        /Checksum mismatch/,
      );
    } finally {
      database.close();
    }
  });

  it("fails closed when an applied migration file is missing", () => {
    const directory = temporaryDirectory();
    writeFileSync(join(directory, "0001_first.sql"), "CREATE TABLE first_table (id INTEGER);\n");
    writeFileSync(join(directory, "0002_second.sql"), "CREATE TABLE second_table (id INTEGER);\n");
    const database = new Database(":memory:");

    try {
      runMigrations(database, directory);
      unlinkSync(join(directory, "0002_second.sql"));
      expect(() => runMigrations(database, directory)).toThrow(
        /missing from disk/,
      );
    } finally {
      database.close();
    }
  });

  it("rejects a sequence gap before creating the migration ledger", () => {
    const directory = temporaryDirectory();
    writeFileSync(join(directory, "0001_first.sql"), "SELECT 1;\n");
    writeFileSync(join(directory, "0003_third.sql"), "SELECT 3;\n");
    const database = new Database(":memory:");

    try {
      expect(() => runMigrations(database, directory)).toThrow(
        /sequence is incomplete/,
      );
      expect(
        database
          .prepare(
            "SELECT count(*) FROM sqlite_schema WHERE type = 'table' AND name = 'schema_migrations'",
          )
          .pluck()
          .get(),
      ).toBe(0);
    } finally {
      database.close();
    }
  });

  it("rejects renaming an applied migration", () => {
    const directory = temporaryDirectory();
    const original = join(directory, "0001_original.sql");
    const renamed = join(directory, "0001_renamed.sql");
    writeFileSync(original, "CREATE TABLE renamed_test (id INTEGER);\n");
    const database = new Database(":memory:");

    try {
      runMigrations(database, directory);
      renameSync(original, renamed);
      expect(() => runMigrations(database, directory)).toThrow(/was renamed/);
    } finally {
      database.close();
    }
  });

  it("rejects an empty migration directory and a non-prefix ledger", () => {
    const emptyDirectory = temporaryDirectory();
    const emptyDatabase = new Database(":memory:");
    expect(() => runMigrations(emptyDatabase, emptyDirectory)).toThrow(
      /No SQL migrations/,
    );
    emptyDatabase.close();

    const directory = temporaryDirectory();
    writeFileSync(join(directory, "0001_first.sql"), "SELECT 1;\n");
    writeFileSync(join(directory, "0002_second.sql"), "SELECT 2;\n");
    writeFileSync(join(directory, "0003_third.sql"), "SELECT 3;\n");
    const database = new Database(":memory:");
    database.exec(`
      CREATE TABLE schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        checksum TEXT NOT NULL CHECK (length(checksum) = 64),
        applied_at TEXT NOT NULL
      ) STRICT
    `);
    const firstDigest = createHash("sha256")
      .update(readFileSync(join(directory, "0001_first.sql")))
      .digest("hex");
    const thirdDigest = createHash("sha256")
      .update(readFileSync(join(directory, "0003_third.sql")))
      .digest("hex");
    database
      .prepare("INSERT INTO schema_migrations VALUES (?, ?, ?, ?)")
      .run(1, "0001_first.sql", firstDigest, new Date().toISOString());
    database
      .prepare("INSERT INTO schema_migrations VALUES (?, ?, ?, ?)")
      .run(3, "0003_third.sql", thirdDigest, new Date().toISOString());

    try {
      expect(() => runMigrations(database, directory)).toThrow(
        /not a contiguous prefix/,
      );
      expect(
        database
          .prepare("SELECT version FROM schema_migrations ORDER BY version")
          .pluck()
          .all(),
      ).toEqual([1, 3]);
    } finally {
      database.close();
    }
  });
});

describe("project isolation and lifecycle", () => {
  it("rejects cross-project task parents and dependency endpoints", () => {
    const { database } = openDatabase({
      filename: ":memory:",
      migrationsDirectory: sourceMigrations,
    });

    try {
      const firstProjectId = insertProject(database, "First");
      const secondProjectId = insertProject(database, "Second");
      const firstSummaryId = insertTask(database, {
        projectId: firstProjectId,
        name: "First summary",
        type: "summary",
      });
      const firstTaskId = insertTask(database, {
        projectId: firstProjectId,
        name: "First task",
      });
      const secondTaskId = insertTask(database, {
        projectId: secondProjectId,
        name: "Second task",
      });

      let crossProjectInsertReachedCallbackEnd = false;
      const insertCrossProjectChild = database.transaction(() => {
        insertTask(database, {
          projectId: secondProjectId,
          name: "Cross-project child",
          parentId: firstSummaryId,
        });
        crossProjectInsertReachedCallbackEnd = true;
      });
      expect(() => insertCrossProjectChild.immediate()).toThrow(
        /FOREIGN KEY constraint failed/,
      );
      expect(crossProjectInsertReachedCallbackEnd).toBe(true);
      expect(
        database
          .prepare("SELECT count(*) FROM tasks WHERE name = 'Cross-project child'")
          .pluck()
          .get(),
      ).toBe(0);

      const now = new Date().toISOString();
      expect(() =>
        database
          .prepare(
            `
              INSERT INTO links (
                public_id, project_id, predecessor_task_id,
                successor_task_id, type, lag, created_at, updated_at
              ) VALUES (?, ?, ?, ?, 'FS', 0, ?, ?)
            `,
          )
          .run(
            randomUUID(),
            firstProjectId,
            firstTaskId,
            secondTaskId,
            now,
            now,
          ),
      ).toThrow(/FOREIGN KEY constraint failed/);
    } finally {
      database.close();
    }
  });

  it("keeps repository reads parameter-bound and scoped to one project", () => {
    const { database } = openDatabase({
      filename: ":memory:",
      migrationsDirectory: sourceMigrations,
    });

    try {
      const projects = new ProjectRepository(database);
      const firstProjectPublicId = randomUUID();
      const now = new Date().toISOString();
      const insertedProject = projects.insert({
        publicId: firstProjectPublicId,
        name: "Repository '); DELETE FROM projects; --",
        description: "Bound parameter",
        passwordKdf: "scrypt",
        passwordSalt: Buffer.alloc(16, 4),
        passwordHash: Buffer.alloc(32, 5),
        scryptN: 32768,
        scryptR: 8,
        scryptP: 3,
        scryptKeyLength: 32,
        calendarTimezone: "Asia/Seoul",
        createdAt: now,
        updatedAt: now,
      });
      const firstProjectId = insertedProject.id;
      const secondProjectId = insertProject(database, "Repository second");
      expect(database.prepare("SELECT count(*) FROM projects").pluck().get()).toBe(2);
      const firstTaskId = insertTask(database, {
        projectId: firstProjectId,
        name: "Fractional task",
        progress: 100 / 3,
      });
      const secondTaskId = insertTask(database, {
        projectId: secondProjectId,
        name: "Other project task",
      });
      const firstTaskPublicId = database
        .prepare("SELECT public_id FROM tasks WHERE id = ?")
        .pluck()
        .get(firstTaskId) as string;
      const secondTaskPublicId = database
        .prepare("SELECT public_id FROM tasks WHERE id = ?")
        .pluck()
        .get(secondTaskId) as string;
      database
        .prepare(
          "INSERT INTO project_holidays (project_id, holiday_date, name, created_at) VALUES (?, ?, ?, ?)",
        )
        .run(firstProjectId, "2026-10-05", "First holiday", now);
      database
        .prepare(
          "INSERT INTO project_holidays (project_id, holiday_date, name, created_at) VALUES (?, ?, ?, ?)",
        )
        .run(secondProjectId, "2026-10-06", "Second holiday", now);
      database
        .prepare(
          "INSERT INTO links (public_id, project_id, predecessor_task_id, successor_task_id, type, lag, created_at, updated_at) VALUES (?, ?, ?, ?, 'FS', 0, ?, ?)",
        )
        .run(
          randomUUID(),
          firstProjectId,
          firstTaskId,
          insertTask(database, {
            projectId: firstProjectId,
            name: "First successor",
          }),
          now,
          now,
        );

      const schedule = new ScheduleRepository(database);
      const project = projects.findByPublicId(firstProjectPublicId);

      expect(project).toMatchObject({
        id: firstProjectId,
        name: "Repository '); DELETE FROM projects; --",
      });
      for (const secretField of [
        "passwordHash",
        "passwordSalt",
        "password_hash",
        "password_salt",
      ]) {
        expect(project).not.toHaveProperty(secretField);
      }
      expect(
        projects.findByPublicId(`${firstProjectPublicId}' OR 1=1 --`),
      ).toBeUndefined();

      const firstTasks = schedule.listTasks(firstProjectId);
      expect(firstTasks.map((task) => task.name)).toEqual([
        "Fractional task",
        "First successor",
      ]);
      expect(firstTasks[0].progress).toBe(100 / 3);
      expect(schedule.listTasks(secondProjectId).map((task) => task.name)).toEqual([
        "Other project task",
      ]);
      expect(
        schedule.findTaskByPublicId(firstProjectId, secondTaskPublicId),
      ).toBeUndefined();
      expect(
        schedule.findTaskByPublicId(firstProjectId, firstTaskPublicId)?.name,
      ).toBe("Fractional task");
      expect(schedule.listLinks(firstProjectId)).toHaveLength(1);
      expect(schedule.listLinks(secondProjectId)).toEqual([]);
      expect(schedule.listHolidays(firstProjectId).map((holiday) => holiday.name)).toEqual([
        "First holiday",
      ]);
    } finally {
      database.close();
    }
  });

  it("lists only public project fields in deterministic latest-update order", () => {
    const { database } = openDatabase({
      filename: ":memory:",
      migrationsDirectory: sourceMigrations,
    });

    try {
      const projects = new ProjectRepository(database);
      expect(projects.listPublic()).toEqual([]);

      const insert = (
        publicId: string,
        name: string,
        createdAt: string,
        updatedAt: string,
      ) => projects.insert({
        publicId,
        name,
        description: `${name} description`,
        passwordKdf: "scrypt",
        passwordSalt: Buffer.alloc(16, 4),
        passwordHash: Buffer.alloc(32, 5),
        scryptN: 32768,
        scryptR: 8,
        scryptP: 3,
        scryptKeyLength: 32,
        calendarTimezone: "Asia/Seoul",
        createdAt,
        updatedAt,
      });

      insert(
        "11111111-1111-4111-8111-111111111111",
        "Older",
        "2026-09-10T01:00:00.000Z",
        "2026-09-11T01:00:00.000Z",
      );
      insert(
        "33333333-3333-4333-8333-333333333333",
        "Tie B",
        "2026-09-12T01:00:00.000Z",
        "2026-09-12T01:00:00.000Z",
      );
      insert(
        "22222222-2222-4222-8222-222222222222",
        "Tie A",
        "2026-09-12T01:00:00.000Z",
        "2026-09-12T01:00:00.000Z",
      );

      const listed = projects.listPublic();
      expect(listed.map(({ publicId }) => publicId)).toEqual([
        "22222222-2222-4222-8222-222222222222",
        "33333333-3333-4333-8333-333333333333",
        "11111111-1111-4111-8111-111111111111",
      ]);
      expect(listed[0]).toEqual({
        publicId: "22222222-2222-4222-8222-222222222222",
        name: "Tie A",
        description: "Tie A description",
        status: "planned",
        visibility: "public",
        createdAt: "2026-09-12T01:00:00.000Z",
        updatedAt: "2026-09-12T01:00:00.000Z",
      });
      for (const project of listed) {
        expect(Object.keys(project).sort()).toEqual([
          "createdAt",
          "description",
          "name",
          "publicId",
          "status",
          "updatedAt",
          "visibility",
        ]);
      }
    } finally {
      database.close();
    }
  });

  it("cascades a project aggregate while retaining direct parent-delete protection", () => {
    const { database } = openDatabase({
      filename: ":memory:",
      migrationsDirectory: sourceMigrations,
    });

    try {
      const projectId = insertProject(database, "Cascade");
      const parentId = insertTask(database, {
        projectId,
        name: "Summary",
        type: "summary",
      });
      const childId = insertTask(database, {
        projectId,
        name: "Child",
        parentId,
      });
      const successorId = insertTask(database, {
        projectId,
        name: "Milestone",
        type: "milestone",
      });
      const now = new Date().toISOString();
      database
        .prepare(
          "INSERT INTO project_holidays (project_id, holiday_date, name, created_at) VALUES (?, '2026-10-05', 'Holiday', ?)",
        )
        .run(projectId, now);
      database
        .prepare(
          "INSERT INTO links (public_id, project_id, predecessor_task_id, successor_task_id, type, lag, created_at, updated_at) VALUES (?, ?, ?, ?, 'FS', 0, ?, ?)",
        )
        .run(randomUUID(), projectId, childId, successorId, now, now);
      database
        .prepare(
          "INSERT INTO edit_sessions (project_id, token_hash, auth_version, created_at, expires_at) VALUES (?, ?, 1, ?, ?)",
        )
        .run(projectId, Buffer.alloc(32, 3), now, "2026-09-15T00:00:00.000Z");

      expect(() =>
        database.prepare("DELETE FROM tasks WHERE id = ?").run(parentId),
      ).toThrow(/FOREIGN KEY constraint failed/);

      database.prepare("DELETE FROM projects WHERE id = ?").run(projectId);
      for (const table of [
        "project_work_areas",
        "projects",
        "project_holidays",
        "tasks",
        "links",
        "edit_sessions",
        "equipment_project_work_areas",
        "equipment_work_areas",
      ]) {
        expect(
          database.prepare(`SELECT count(*) FROM ${table}`).pluck().get(),
        ).toBe(0);
      }
    } finally {
      database.close();
    }
  });
});

describe("database path policy", () => {
  it("allows development paths and restricts production to canonical /data children", () => {
    expect(validateDatabasePath(".data/mastergantt.sqlite3", "development")).toBe(
      ".data/mastergantt.sqlite3",
    );
    expect(validateDatabasePath("/data/mastergantt.sqlite3", "production")).toBe(
      "/data/mastergantt.sqlite3",
    );
    expect(() => validateDatabasePath(":memory:", "production")).toThrow();
    expect(() =>
      validateDatabasePath("/tmp/mastergantt.sqlite3", "production"),
    ).toThrow();
    expect(() =>
      validateDatabasePath("/data/../tmp/mastergantt.sqlite3", "production"),
    ).toThrow();
  });
});

describe("Issue #345 referenced tasks rebuild", () => {
  function legacyGraph(database:Database.Database) {
    const projectId=insertProject(database,"Legacy graph");
    const parent=insertTask(database,{projectId,name:"S",type:"summary"});
    const child=insertTask(database,{projectId,name:"T",parentId:parent});
    const other=insertTask(database,{projectId,name:"U"});
    const now=new Date().toISOString();
    database.prepare("UPDATE tasks SET description='보존',url='https://example.com/task',baseline_start='2026-09-14',baseline_end='2026-09-14',baseline_duration=1 WHERE id=?").run(child);
    database.prepare("INSERT INTO links(public_id,project_id,predecessor_task_id,successor_task_id,type,lag,created_at,updated_at) VALUES(?,?,?,?,'FF',-1,?,?)").run(randomUUID(),projectId,child,other,now,now);
    const group=Number(database.prepare("INSERT INTO resource_groups(public_id,name,created_at,updated_at) VALUES(?,'직접 그룹',?,?)").run(randomUUID(),now,now).lastInsertRowid);
    database.prepare("INSERT INTO task_assignments(public_id,project_id,task_id,group_id,created_at,updated_at) VALUES(?,?,?,?,?,?)").run(randomUUID(),projectId,parent,group,now,now);
    const process=Number(database.prepare("INSERT INTO project_processes(public_id,project_id,code,name,created_at,updated_at) VALUES(?,?,'P','공정',?,?)").run(randomUUID(),projectId,now,now).lastInsertRowid);
    const equipment=Number(database.prepare("INSERT INTO project_equipment(public_id,project_id,process_id,code,name,equipment_type,management_unit,quantity,created_at,updated_at) VALUES(?,?,?,'E','설비','conveyor','unit',1,?,?)").run(randomUUID(),projectId,process,now,now).lastInsertRowid);
    const system=Number(database.prepare("INSERT INTO project_logistics_systems(public_id,project_id,code,name,system_type,layer,scope,created_at,updated_at) VALUES(?,?,'SYS','시스템','scs','controller','project',?,?)").run(randomUUID(),projectId,now,now).lastInsertRowid);
    database.prepare("INSERT INTO task_equipment_links(project_id,task_id,equipment_id,scope,created_at,updated_at) VALUES(?,?,?,'subtree',?,?)").run(projectId,parent,equipment,now,now);
    database.prepare("INSERT INTO task_system_links(project_id,task_id,system_id,scope,created_at,updated_at) VALUES(?,?,?,'self',?,?)").run(projectId,child,system,now,now);
    return {projectId,parent,child,tasks:database.prepare("SELECT * FROM tasks ORDER BY id").all(),links:database.prepare("SELECT * FROM links").all(),assignments:database.prepare("SELECT * FROM task_assignments").all(),equipmentLinks:database.prepare("SELECT * FROM task_equipment_links").all(),systemLinks:database.prepare("SELECT * FROM task_system_links").all()};
  }
  it("preserves referenced IDs, attributes, baselines and graph while allowing only summary absence",()=>{
    const directory=copiedMigrations(17),filename=join(temporaryDirectory(),"upgrade.sqlite3");
    const database=openDatabase({filename,migrationsDirectory:directory}).database;
    try {
      const before=legacyGraph(database);
      copyFileSync(join(sourceMigrations,"0018_empty_summary_schedule.sql"),join(directory,"0018_empty_summary_schedule.sql"));
      expect(runMigrations(database,directory).applied).toEqual(["0018_empty_summary_schedule.sql"]);
      expect(database.prepare("SELECT * FROM tasks ORDER BY id").all()).toEqual(before.tasks);
      expect(database.prepare("SELECT * FROM links").all()).toEqual(before.links);
      expect(database.prepare("SELECT * FROM task_assignments").all()).toEqual(before.assignments);
      expect(database.prepare("SELECT * FROM task_equipment_links").all()).toEqual(before.equipmentLinks);
      expect(database.prepare("SELECT * FROM task_system_links").all()).toEqual(before.systemLinks);
      expect(database.pragma("foreign_key_check")).toEqual([]);expect(database.pragma("foreign_keys",{simple:true})).toBe(1);
      database.prepare("UPDATE tasks SET start_date=NULL,end_date=NULL,duration=NULL,progress=NULL WHERE id=?").run(before.parent);
      expect(()=>database.prepare("UPDATE tasks SET start_date=NULL,end_date=NULL,duration=NULL,progress=NULL WHERE id=?").run(before.child)).toThrow();
      expect(()=>database.prepare("UPDATE tasks SET start_date='2026-09-14' WHERE id=?").run(before.parent)).toThrow();
      expect(runMigrations(database,directory).applied).toEqual([]);
    } finally {database.close();}
    const reopened=openDatabase({filename,migrationsDirectory:directory}).database;
    try {expect(reopened.prepare("SELECT start_date,duration FROM tasks WHERE type='summary'").get()).toEqual({start_date:null,duration:null});expect(reopened.pragma("foreign_key_check")).toEqual([]);} finally{reopened.close();}
  });
  it.each(["INVALID SQL;","INSERT INTO tasks_new SELECT * FROM tasks_new;", "UPDATE tasks SET parent_id=999999;"])("rolls back schema, all rows, ledger and FK setting on failed rebuild %s", failure=>{
    const directory=copiedMigrations(17),database=openDatabase({filename:":memory:",migrationsDirectory:directory}).database;
    try {
      const before=legacyGraph(database),migration=readFileSync(join(sourceMigrations,"0018_empty_summary_schedule.sql"),"utf8");
      writeFileSync(join(directory,"0018_empty_summary_schedule.sql"),`${migration}\n${failure}`);
      expect(()=>runMigrations(database,directory)).toThrow(MigrationError);
      expect(database.prepare("SELECT * FROM tasks ORDER BY id").all()).toEqual(before.tasks);
      expect(database.prepare("SELECT * FROM links").all()).toEqual(before.links);
      expect(database.prepare("SELECT * FROM task_assignments").all()).toEqual(before.assignments);
      expect(database.prepare("SELECT * FROM task_equipment_links").all()).toEqual(before.equipmentLinks);
      expect(database.prepare("SELECT * FROM task_system_links").all()).toEqual(before.systemLinks);
      expect(database.prepare("SELECT max(version) FROM schema_migrations").pluck().get()).toBe(17);
      expect(database.pragma("foreign_keys",{simple:true})).toBe(1);expect(database.pragma("foreign_key_check")).toEqual([]);
      expect(()=>database.prepare("UPDATE tasks SET start_date=NULL WHERE id=?").run(before.parent)).toThrow();
    }finally{database.close();}
  });
});
