import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import Database from "better-sqlite3";
import { afterEach, describe, expect, it } from "vitest";

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function runCli(
  filename: string | undefined,
  environment: NodeJS.ProcessEnv["NODE_ENV"] = "test",
) {
  const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: environment, LOG_LEVEL: "info" };
  delete env.DATABASE_PATH;
  if (filename !== undefined) env.DATABASE_PATH = filename;
  return spawnSync(
    process.execPath,
    ["--import", "tsx", resolve("scripts/migrate.ts")],
    { cwd: process.cwd(), env, encoding: "utf8", timeout: 15_000 },
  );
}

function diagnosticEvents(stderr: string): Array<Record<string, unknown>> {
  return stderr
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

describe("migration CLI", () => {
  it("persists the schema across processes and is safe to rerun", () => {
    const directory = mkdtempSync(join(tmpdir(), "mastergantt-cli-"));
    temporaryDirectories.push(directory);
    const filename = join(directory, "nested", "app.sqlite3");

    const first = runCli(filename);
    expect(first.error).toBeUndefined();
    expect(first.status, first.stderr).toBe(0);
    expect(JSON.parse(first.stdout)).toEqual({
      status: "ok",
      applied: [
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
        "0028_process_context.sql", "0029_project_resource_memberships.sql", "0030_project_work_areas.sql", "0031_project_visibility.sql", "0032_project_issues.sql", "0033_project_issue_credentials_soft_delete.sql", "0034_project_issue_business_status.sql", "0035_country_calendar_catalog.sql", "0036_display_name_translations.sql", "0037_project_workspace_tabs.sql", "0038_description_formats.sql", "0039_optional_equipment_process.sql", "0040_project_issue_equipment.sql", "0041_ui_translation_overrides.sql", "0042_retire_control_coordination.sql", "0043_work_area_equipment_types.sql", "0044_retire_shared_process_catalog.sql",
      ],
    });
    expect(diagnosticEvents(first.stderr).map((entry) => entry.event)).toEqual([
      "database_migration_started",
      "database_migration_completed",
    ]);

    const second = runCli(filename);
    expect(second.status, second.stderr).toBe(0);
    expect(JSON.parse(second.stdout)).toEqual({ status: "ok", applied: [] });
    expect(diagnosticEvents(second.stderr).map((entry) => entry.event)).toEqual([
      "database_migration_started",
      "database_migration_completed",
    ]);

    const database = new Database(filename, { readonly: true });
    try {
      expect(database.prepare("SELECT count(*) AS count FROM schema_migrations").get())
        .toEqual({ count: 44 });
      expect(database.prepare("SELECT name FROM schema_migrations WHERE version=37").pluck().get())
        .toBe("0037_project_workspace_tabs.sql");
      expect(database.prepare("SELECT name FROM schema_migrations WHERE version=38").pluck().get())
        .toBe("0038_description_formats.sql");
      expect(database.prepare("SELECT name FROM schema_migrations WHERE version=40").pluck().get())
        .toBe("0040_project_issue_equipment.sql");
      // A fresh CLI migration must expose the checked legacy-safe default on both tables.
      // Verify the real migrated on-disk database, not a mocked migration list.
      for (const table of ["tasks", "project_issues"] as const) {
        expect(database.prepare(`SELECT name, type, "notnull" AS required, dflt_value AS defaultValue
          FROM pragma_table_info('${table}') WHERE name='description_format'`).get())
          .toEqual({ name: "description_format", type: "TEXT", required: 1, defaultValue: "'plain'" });
      }
      expect(database.prepare("SELECT count(*) AS count FROM projects").get())
        .toEqual({ count: 0 });
      expect(database.prepare("SELECT revision FROM resource_catalog_state WHERE id = 1").get())
        .toEqual({ revision: 1 });
      expect(database.prepare("SELECT revision FROM project_master_catalog_state WHERE id = 1").get())
        .toEqual({ revision: 1 });
      expect(database.prepare("SELECT revision FROM project_work_area_context_state WHERE id = 1").get())
        .toEqual({ revision: 1 });
      expect(database.prepare("SELECT 1 FROM sqlite_schema WHERE name='process_types'").get()).toBeUndefined();
      expect(database.pragma("foreign_key_check")).toEqual([]);
      expect(database.prepare("SELECT count(*) AS count FROM project_master_items").get())
        .toEqual({ count: 0 });
      expect(database.prepare("SELECT count(*) AS count FROM business_unit_products").get())
        .toEqual({ count: 0 });
      expect(database.prepare("SELECT count(*) AS count FROM business_unit_product_sites").get())
        .toEqual({ count: 0 });
      expect(database.prepare(`SELECT name, type, "notnull" AS required FROM pragma_table_info('projects') WHERE name='visibility'`).get())
        .toEqual({ name: "visibility", type: "TEXT", required: 1 });
      const ownerColumn = database.prepare("SELECT name, \"notnull\" AS required FROM pragma_table_info('projects') WHERE name = 'owner_name'").get();
      expect(ownerColumn).toEqual({ name: "owner_name", required: 0 });
      const allocationColumn = database.prepare("SELECT name, type FROM pragma_table_info('task_assignments') WHERE name = 'allocation_percent'").get();
      expect(allocationColumn).toEqual({ name: "allocation_percent", type: "REAL" });
      const assignmentRoleColumn = database.prepare("SELECT name, type FROM pragma_table_info('task_assignments') WHERE name = 'assignment_role'").get();
      expect(assignmentRoleColumn).toEqual({ name: "assignment_role", type: "TEXT" });
      expect(database.prepare("SELECT name FROM sqlite_schema WHERE name = 'task_assignments_resource_role_idx'").get()).toBeUndefined();
      expect(database.prepare("SELECT name FROM sqlite_schema WHERE name = 'resource_roles_assignment_delete_guard'").get()).toBeUndefined();
    } finally {
      database.close();
    }
  });

  it("fails without an explicit path and emits a safe structured diagnostic", () => {
    const result = runCli(undefined);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    const events = diagnosticEvents(result.stderr);
    expect(events.map((entry) => entry.event)).toEqual([
      "database_migration_started",
      "database_migration_failed",
    ]);
    expect(result.stderr).not.toContain("DATABASE_PATH is required");
  });

  it("rejects a production path outside /data without exposing it", () => {
    const filename = "/tmp/private-deployment-location.sqlite3";
    const result = runCli(filename, "production");
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).not.toContain(filename);
    expect(diagnosticEvents(result.stderr).at(-1)?.event).toBe("database_migration_failed");
  });
});
