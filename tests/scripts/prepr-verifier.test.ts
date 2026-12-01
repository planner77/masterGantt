import { afterEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { assertCapturedInstall } from "../fixtures/gantt-state-consistency/capture-install";
import {
  verifyUiPolicyEvidence, validateUiPolicy, COMMON_CHECKS, environmentEvidence, evaluateAdmission, reportChecksum, runnerCompletion, runnerCoverage, diagnosticSubset, e2eSafety, inferRisk, inventory, isPathWithin, resolveBase, selectImpact, sourceEvidence, standardBuildEnvironment,
} from "../../scripts/prepr-core.mjs";

const syntheticUiPolicy = { schemaVersion: 1, issue: 908, applicability: "N_A", reason: "합성 docs/admission fixture; no product UI change", result: "N_A" };

const root = fileURLToPath(new URL("../../", import.meta.url));
const tests = inventory(root);
describe("#933 master data UI impact mapping", () => {
  it("selects the concrete master overview and shared typography consumers for #933", () => {
    const changed = ["src/app/globals.css", "src/components/translation-fields.tsx", "src/components/translation-fields.module.css",
      "src/components/workspace-dialog.tsx", "src/components/workspace-feedback.module.css",
      "src/features/logistics/project-master-overview.tsx"];
    const plan = selectImpact({ changed, tests, risk: "HIGH" });
    expect(plan.state).toBe("READY");
    expect(plan.selected.map(row => row.path)).toEqual(expect.arrayContaining([
      "tests/e2e/issue-762-process-workareas.spec.ts", "tests/e2e/project-settings-layout-490.spec.ts",
      "tests/e2e/project-task-editor-persistence.spec.ts", "tests/e2e/i18n-master-data.spec.ts",
      "tests/e2e/country-calendar-admin.spec.ts", "tests/features/logistics/project-master-tree.test.ts",
    ]));
  });

});
describe("#925 logistics retirement impact mapping",()=>{
  it("selects every actual Milestone HTTP fixture importer instead of accepting an unknown or partial map",()=>{
    const consumers=tests.e2e.filter(path=>readFileSync(resolve(root,path),"utf8").includes("fixtures/milestone-dashboard"));
    expect(consumers.length).toBeGreaterThan(0);
    const plan=selectImpact({changed:["tests/fixtures/milestone-dashboard.ts"],tests,risk:"HIGH"});
    expect(plan.state).toBe("READY");expect(plan.unknown).toEqual([]);expect(plan.missing).toEqual([]);
    expect(plan.selected.map(row=>row.path)).toEqual(expect.arrayContaining(consumers));
  });
  it("selects real negative, data-preservation and adjacent consumers and keeps unknown producers blocked",()=>{
    const paths=["src/contracts/logistics-targets.ts","src/features/gantt/task-logistics-link-editor.tsx","src/features/projects/project-workspace-navigation.ts","src/server/repositories/wbs-view-snapshot-repository-core.ts","src/features/logistics/logistics-kpi-validation.ts","tests/fixtures/legacy-system.ts","tests/e2e/fixtures/wbs-view-composer.ts"];
    const plan=selectImpact({changed:paths,tests,risk:"HIGH"});
    expect(plan.state).toBe("READY");expect(plan.unknown).toEqual([]);expect(plan.missing).toEqual([]);
    expect(plan.selected.map(row=>row.path)).toEqual(expect.arrayContaining(["tests/server/db/optional-equipment-process-migration.test.ts","tests/server/resources/issue-735-system-dashboard.test.ts","tests/server/templates/logistics-template-graph.test.ts","tests/e2e/project-logistics-management.spec.ts","tests/e2e/issue-726-task-logistics.spec.ts","tests/e2e/i18n-overrides.spec.ts","tests/e2e/issue-730-view-composer.spec.ts","tests/e2e/issue-737-target0-acceptance.spec.ts"]));
    expect(selectImpact({changed:["src/contracts/unknown-logistics-retirement.ts"],tests,risk:"HIGH"}).state).toBe("BLOCKED");
  });
});
const created: string[] = [];
afterEach(() => {
  for (const dir of created.splice(0)) rmSync(dir, { recursive: true, force: true });
});
function repository() {
  const dir = mkdtempSync(resolve(tmpdir(), "mastergantt-prepr-"));
  created.push(dir);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  git("init", "-b", "main");
  git("config", "user.name", "Prepr Fixture");
  git("config", "user.email", "prepr@example.invalid");
  writeFileSync(resolve(dir, "tracked.txt"), "v1\n");
  git("add", ".");
  git("commit", "-m", "fixture baseline");
  return { dir, git };
}
const head = "a".repeat(40);
const failure = (runId: string, file: string) => ({
  pr: 695, runId, attempt: 1, headSha: head, status: "FAIL", file,
});
describe("Issue #699 — risk/path/real test selection", () => {
  it("maps #921 rules, selector and safe read to native SQLite, canonical Task and locale browser consumers", () => {
    const changed = ["src/contracts/project-issues.ts", "src/contracts/issue-equipment-selection.ts", "src/features/projects/issue-equipment-selector.tsx", "src/lib/i18n/catalogs/issue-equipment.ts", "src/lib/i18n/index.ts", "src/app/api/projects/[publicId]/issues/equipment-options/route.ts"];
    const plan = selectImpact({ changed, tests, risk: "HIGH" });
    expect(plan.state).toBe("READY"); expect(plan.risk).toBe("HIGH");
    expect(() => selectImpact({changed,tests,risk:"LOW"})).toThrow("below path floor HIGH");
    expect(plan.unknown).toEqual([]); expect(plan.missing).toEqual([]);
    expect(plan.selected.map(test => test.path)).toEqual(expect.arrayContaining([
      "tests/server/projects/project-issues.test.ts", "tests/server/logistics/logistics-service.test.ts",
      "tests/scripts/sqlite-backup.test.ts", "tests/server/db/database.test.ts",
      "tests/e2e/project-issues.spec.ts", "tests/e2e/issue-726-task-logistics.spec.ts", "tests/e2e/i18n.spec.ts",
    ]));
    expect(selectImpact({changed:["src/features/projects/unknown-selector.tsx"],tests,risk:"HIGH"}).state).toBe("BLOCKED");
  });

  it("maps the shared Markdown editor and Issue host to both form consumers and safety without accepting unrelated producers", () => {
    const changed = ["src/features/markdown/mdx-client-editor.tsx", "src/features/markdown/description-field.tsx", "src/features/markdown/description-field.module.css", "src/features/markdown/description-translations.ts", "src/features/projects/project-issue-workspace.tsx", "src/features/projects/project-issue-workspace.module.css"];
    const plan = selectImpact({ changed, tests, risk: "MEDIUM" });
    expect(plan.state).toBe("READY");
    expect(plan.unknown).toEqual([]);
    expect(plan.missing).toEqual([]);
    expect(plan.selected.map(test => test.path)).toEqual(expect.arrayContaining([
      "tests/server/projects/markdown-description-885.test.ts",
      "tests/server/projects/description-format-projections-885.test.ts",
      "tests/e2e/project-issues.spec.ts",
      "tests/e2e/project-task-editor.spec.ts",
      "tests/e2e/project-task-editor-persistence.spec.ts",
      "tests/e2e/task-editor-form-density.spec.ts",
      "tests/e2e/i18n.spec.ts",
    ]));
    expect(selectImpact({ changed: ["src/features/projects/new-unknown-editor.tsx"], tests, risk: "MEDIUM" }).state).toBe("BLOCKED");
    const missing = selectImpact({ changed, tests: { unit: [], e2e: [] }, risk: "MEDIUM" });
    expect(missing.state).toBe("BLOCKED");
    expect(missing.missing.map(test => test.path)).toContain("tests/e2e/project-issues.spec.ts");
    const helper = selectImpact({ changed: ["tests/e2e/helpers/markdown-editor-891.ts"], tests, risk: "HIGH" });
    expect(helper.state).toBe("READY");
    expect(helper.selected.map(test => test.path)).toEqual(expect.arrayContaining([
      "tests/e2e/project-issues.spec.ts", "tests/e2e/project-task-editor.spec.ts",
      "tests/e2e/project-task-editor-persistence.spec.ts", "tests/e2e/i18n.spec.ts",
    ]));
  });
  it("maps nullable Equipment contracts, locale and the reused HTTP fixture without accepting unknown producers", () => {
    const changed = ["src/contracts/logistics.ts", "src/contracts/logistics-dashboard.ts", "src/contracts/project-templates.ts", "src/contracts/wbs-dashboard-views.ts", "src/features/logistics/project-logistics-management.tsx", "src/features/logistics/project-logistics-dashboard.tsx", "src/lib/i18n/catalogs/domains.ts", "tests/e2e/fixtures/target-project.ts", "src/features/logistics/project-logistics-management.module.css"];
    const plan = selectImpact({ changed, tests, risk: "HIGH" });
    expect(plan.state).toBe("READY");
    expect(plan.unknown).toEqual([]);
    expect(plan.missing).toEqual([]);
    expect(plan.selected.map(test => test.path)).toEqual(expect.arrayContaining([
      "tests/server/logistics/optional-equipment-contract.test.ts",
      "tests/server/projects/project-copy-logistics.test.ts",
      "tests/server/templates/logistics-template-graph.test.ts",
      "tests/server/resources/issue-734-equipment-configuration.test.ts",
      "tests/e2e/issue-726-logistics-master.spec.ts",
      "tests/e2e/project-logistics-management.spec.ts",
      "tests/e2e/issue-737-target0-acceptance.spec.ts",
      "tests/e2e/schedule-views.spec.ts",
      "tests/e2e/i18n.spec.ts",
      "tests/lib/i18n-phase-c.test.ts",
    ]));
    expect(selectImpact({ changed: ["src/contracts/new-unknown-equipment.ts"], tests, risk: "HIGH" }).state).toBe("BLOCKED");
  });
  it("gives docs-only a safe LOW empty-test plan with explicit unselected local coverage", () => {
    const s = selectImpact({ changed: ["docs/README.md"], tests, risk: "LOW" });
    expect(s.state).toBe("READY");
    expect(s.selected).toHaveLength(0);
    expect(s.notSelectedReason).toMatch(/unselected local tests/);
  });
  it("uses a real Chromium direct and negative consumer for MEDIUM Task editor", () => {
    const s = selectImpact({ changed: ["src/features/gantt/task-editor-model.ts"], tests, risk: "MEDIUM" });
    expect(s.state).toBe("READY");
    expect(s.selected.map((v) => v.path)).toContain("tests/e2e/project-task-delete-context.spec.ts");
    expect(s.selected.map((v) => v.path)).toContain("tests/features/gantt/task-editor-model.test.ts");
  });
  it("expands shared HIGH canonical change across browser and unit consumers", () => {
    const s = selectImpact({ changed: ["src/features/gantt/core-canonical-state.ts"], tests, risk: "HIGH" });
    expect(s.state).toBe("READY");
    expect(s.selected.map((v) => v.path)).toEqual(expect.arrayContaining([
      "tests/e2e/project-multi-task-copy-paste.spec.ts",
      "tests/e2e/resource-drill-ui.spec.ts",
      "tests/e2e/viewport-coordinator.spec.ts",
      "tests/features/gantt/canonical-recovery.test.ts",
    ]));
    expect(s.selected.some((x) => x.kind === "chromium")).toBe(true);
  });
  it("maps HIGH HTTP/SQLite to the importing module's own direct test plus negative browser smoke", () => {
    const s = selectImpact({ changed: ["src/server/projects/project-copy-service-core.ts"], tests, risk: "HIGH" });
    expect(s.state).toBe("READY");
    expect(s.selected.map((x) => x.path)).toContain("tests/server/projects/project-copy-service.test.ts");
    expect(s.selected.find((x) => x.path === "tests/server/projects/project-copy-service.test.ts")?.reasons).toContain("Direct import of changed server module");
    expect(s.selected.map((x) => x.path)).toContain("tests/e2e/project-edit-authorization.spec.ts");
    expect(s.selected.map((x) => x.path)).toContain("tests/e2e/project-task-persistence.spec.ts");
  });
  it("does not mistake generic HTTP smoke for direct service coverage", () => {
    const s = selectImpact({ changed: ["src/server/projects/unknown-new-service-core.ts"], tests, risk: "HIGH" });
    expect(s.state).toBe("BLOCKED");
    expect(s.unknown[0].reason).toContain("No actual direct server-module test import");
  });
  it("blocks unmapped implementation and missing/renamed consumer tests", () => {
    const unmapped = selectImpact({ changed: ["src/features/new-contract.ts"], tests, risk: "MEDIUM" });
    expect(unmapped.state).toBe("BLOCKED");
    expect(unmapped.unknown[0].path).toBe("src/features/new-contract.ts");
    const missing = selectImpact({ changed: ["src/features/gantt/core-canonical-state.ts"], tests: { unit: [], e2e: [] }, risk: "HIGH" });
    expect(missing.state).toBe("BLOCKED");
    expect(missing.missing.length).toBeGreaterThan(0);
  });
  it("fails closed on removed test files and shared Playwright fixtures/config", () => {
    const deleted = selectImpact({ changed: ["tests/e2e/removed-project.spec.ts"], tests, risk: "MEDIUM" });
    expect(deleted.state).toBe("BLOCKED");
    expect(deleted.missing.map((x) => x.path)).toContain("tests/e2e/removed-project.spec.ts");
    for (const path of ["tests/config/playwright.config.ts", "tests/e2e/fixtures/unmapped-shared-application.ts"]) {
      const changed = selectImpact({ changed: [path], tests, risk: "HIGH" });
      expect(changed.state).toBe("BLOCKED");
      expect(changed.unknown.some((x) => x.path === path)).toBe(true);
    }
  });
  it("selects the real opt-in process WorkArea route warmup consumer", () => {
    const impact = selectImpact({ changed: ["tests/e2e/fixtures/isolated-application.ts"], tests, risk: "HIGH" });
    expect(impact.state).toBe("READY");
    expect(impact.selected.map(row=>row.path)).toEqual(["tests/e2e/issue-725-process-workareas.spec.ts"]);
  });
  it("maps the historical capture assertion to all three real Core capture regression tests", () => {
    const s = selectImpact({ changed: ["tests/fixtures/gantt-state-consistency/capture-install.ts"], tests, risk: "HIGH" });
    expect(s.state).toBe("READY");
    expect(s.selected.map((x) => x.path)).toEqual(expect.arrayContaining([
      "tests/features/gantt/canonical-recovery-runtime.test.ts",
      "tests/features/gantt/state-consistency-runtime-fixture.test.ts",
      "tests/features/gantt/axis-transaction-runtime-fixture.test.ts",
    ]));
  });
  it("rejects risk downgrade, missing include and unjustified/manual exclusion", () => {
    expect(inferRisk(["docs/TEST_PLAN.md"])).toBe("HIGH");
    expect(() => selectImpact({ changed: ["src/server/auth.ts"], tests, risk: "LOW" })).toThrow(/below path floor/);
    expect(() => selectImpact({ changed: [], tests, risk: "LOW", excludes: ["tests/e2e/project-task-editor.spec.ts"] })).toThrow(/reason/);
    const missing = selectImpact({ changed: [], tests, risk: "LOW", includes: ["tests/e2e/renamed.spec.ts"] });
    expect(missing.state).toBe("BLOCKED");
    const excluded = selectImpact({ changed: ["src/features/gantt/task-editor-model.ts"], tests, risk: "MEDIUM",
      excludes: ["tests/e2e/project-task-editor.spec.ts:Owner accepted keyboard test excluded, other editor cases retained"] });
    expect(excluded.excluded[0].reason).toMatch(/Owner accepted/);
    expect(excluded.selected.some((x) => x.path === "tests/e2e/project-task-editor.spec.ts")).toBe(false);
  });
  it("maps pre-PR tooling into actual CLI regression tests", () => {
    const s = selectImpact({ changed: ["scripts/verify-prepr.mjs", "scripts/prepr-core.mjs", "tests/scripts/prepr-verifier.test.ts"], tests, risk: "HIGH" });
    expect(s.state).toBe("READY");
    expect(s.selected.map((x) => x.path)).toContain("tests/scripts/prepr-verifier.test.ts");
  });
  it("정확한 HIGH 밀도 모듈을 직접 Unit과 실제 geometry·입력 소비자에 연결한다", () => {
    const path = "src/features/gantt/gantt-density.ts";
    const selection = selectImpact({ changed: [path], tests, risk: "HIGH" });
    expect(selection.state).toBe("READY");
    expect(selection.unknown).toEqual([]);
    expect(selection.missing).toEqual([]);
    expect(selection.selected.map((item) => item.path)).toEqual([
      "tests/e2e/project-gantt-scale.spec.ts",
      "tests/e2e/project-summary-bar-visual.spec.ts",
      "tests/e2e/project-task-delete-context.spec.ts",
      "tests/e2e/project-task-hover-tooltip.spec.ts",
      "tests/e2e/projection-row-alignment.spec.ts",
      "tests/features/gantt/gantt-density.test.ts",
    ]);
    expect(inferRisk([path])).toBe("HIGH");
    expect(() => selectImpact({ changed: [path], tests, risk: "MEDIUM" })).toThrow(/below path floor/);
  });
  it("인접 미등록 밀도 모듈과 직접 소비자 누락은 계속 BLOCKED한다", () => {
    const adjacent = "src/features/gantt/gantt-density-experimental.ts";
    const unknown = selectImpact({ changed: [adjacent], tests, risk: "HIGH" });
    expect(unknown.state).toBe("BLOCKED");
    expect(unknown.unknown.map((item) => item.path)).toEqual([adjacent]);
    const missing = selectImpact({
      changed: ["src/features/gantt/gantt-density.ts"],
      tests: { ...tests, unit: tests.unit.filter((path) => path !== "tests/features/gantt/gantt-density.test.ts") },
      risk: "HIGH",
    });
    expect(missing.state).toBe("BLOCKED");
    expect(missing.missing.map((item) => item.path)).toContain("tests/features/gantt/gantt-density.test.ts");
  });
  it("정확한 조회 panel·reveal 경로를 실제 원본·geometry·포커스 소비자에 HIGH로 연결한다", () => {
    const paths = [
      "src/features/gantt/schedule-view-panel.tsx",
      "src/features/gantt/schedule-view-panel.css",
      "src/features/gantt/schedule-view-reveal.ts",
    ];
    const expected = [
      "tests/e2e/i18n.spec.ts",
      "tests/e2e/project-gantt-fullscreen.spec.ts",
      "tests/e2e/project-task-editor-persistence.spec.ts",
      "tests/e2e/schedule-views.spec.ts",
      "tests/e2e/viewport-coordinator.spec.ts",
      "tests/features/gantt/schedule-view-projection.test.ts",
      "tests/features/gantt/schedule-view-reveal.test.ts",
      "tests/features/gantt/schedule-view-scale.test.ts",
    ];
    for (const path of paths) {
      const selection = selectImpact({ changed: [path], tests, risk: "HIGH" });
      expect(selection.state).toBe("READY");
      expect(selection.unknown).toEqual([]);
      expect(selection.missing).toEqual([]);
      expect(selection.selected.map(item => item.path)).toEqual(expected);
      expect(inferRisk([path])).toBe("HIGH");
      expect(() => selectImpact({ changed: [path], tests, risk: "MEDIUM" })).toThrow(/below path floor/);
    }
  });
  it("#892 shared catalog selects the real admin, schedule and Markdown consumers", () => {
    const changed = ["src/lib/i18n/override-manifest.ts", "src/lib/i18n/override-runtime.ts"];
    const selection = selectImpact({ changed, tests, risk: "HIGH" });
    expect(selection.state).toBe("READY");
    expect(selection.selected.map(item => item.path)).toEqual(expect.arrayContaining([
      "tests/e2e/i18n-overrides.spec.ts",
      "tests/e2e/schedule-views.spec.ts",
      "tests/e2e/project-task-editor-persistence.spec.ts",
      "tests/lib/i18n-overrides.test.ts",
      "tests/server/security/admin-session-isolation.test.ts",
    ]));
  });
  it("조회 panel 인접 미등록 모듈과 실제 reveal Unit·브라우저 소비자 누락은 BLOCKED한다", () => {
    for (const adjacent of [
      "src/features/gantt/schedule-view-panel-next.tsx",
      "src/features/gantt/schedule-view-reveal-next.ts",
      "src/features/gantt/schedule-view-reveal.css",
    ]) {
      const unknown = selectImpact({ changed: [adjacent], tests, risk: "HIGH" });
      expect(unknown.state).toBe("BLOCKED");
      expect(unknown.unknown.map(item => item.path)).toEqual([adjacent]);
    }
    for (const missingPath of [
      "tests/features/gantt/schedule-view-reveal.test.ts",
      "tests/e2e/schedule-views.spec.ts",
    ]) {
      const missing = selectImpact({ changed: ["src/features/gantt/schedule-view-reveal.ts"],
        tests: { ...tests, unit: tests.unit.filter(path => path !== missingPath), e2e: tests.e2e.filter(path => path !== missingPath) },
        risk: "HIGH" });
      expect(missing.state).toBe("BLOCKED");
      expect(missing.missing.map(item => item.path)).toContain(missingPath);
    }
  });
  it("maps Issue #552 shared UI, lockfile and browser helper to real direct/adjacent/negative consumers", () => {
    const paths = [
      "package-lock.json", "src/features/gantt/gantt-scale-toolbar.css",
      "src/features/gantt/project-gantt.tsx",
      "src/features/projects/project-copy-membership-confirm.tsx",
      "src/features/projects/project-readonly-view.tsx",
      "tests/e2e/helpers/milestone-ui.ts",
    ];
    const selection = selectImpact({ changed: paths, tests, risk: "HIGH" });
    expect(selection.state).toBe("READY");
    expect(selection.unknown).toEqual([]);
    expect(selection.missing).toEqual([]);
    expect(selection.matched.map(item => item.path)).toEqual(expect.arrayContaining(paths));
    expect(selection.selected.map(item => item.path)).toEqual(expect.arrayContaining([
      "tests/scripts/prepr-verifier.test.ts",
      "tests/features/gantt/canonical-recovery-runtime.test.ts",
      "tests/features/gantt/milestone-visibility.test.ts",
      "tests/e2e/project-notifications.spec.ts",
      "tests/e2e/projection-row-alignment.spec.ts",
      "tests/e2e/milestone-timeline-lane.spec.ts",
      "tests/e2e/project-multi-task-copy-paste.spec.ts",
    ]));
    const unknown = selectImpact({ changed: ["tests/e2e/helpers/unknown-bridge.ts"], tests, risk: "HIGH" });
    expect(unknown.state).toBe("BLOCKED");
    expect(unknown.unknown.map(item => item.path)).toContain("tests/e2e/helpers/unknown-bridge.ts");
  });
  it("maps local publication and backup tools to their actual direct safety tests at HIGH risk", () => {
    const cases = [
      { paths: ["scripts/local-publish-core.mjs", "scripts/local-publish-core.d.mts", "scripts/publish-local-image.mjs", "tests/scripts/local-publish.test.ts"], unit: "tests/scripts/local-publish.test.ts" },
      { paths: ["scripts/sqlite-backup-core.mjs", "scripts/sqlite-backup-core.d.mts", "scripts/verify-sqlite-recovery.mjs", "tests/scripts/sqlite-backup.test.ts"], unit: "tests/scripts/sqlite-backup.test.ts" },
    ];
    for (const item of cases) {
      const available = { ...tests, unit: [...new Set([...tests.unit, item.unit])] };
      for (const path of item.paths) {
        const selection = selectImpact({ changed: [path], tests: available, risk: "HIGH" });
        expect(selection.state).toBe("READY");
        expect(selection.selected.map((test) => test.path)).toEqual([item.unit]);
        expect(selection.selected.every((test) => test.kind === "unit")).toBe(true);
        expect(() => selectImpact({ changed: [path], tests: available, risk: "LOW" })).toThrow(/below path floor/);
      }
    }
  });
  it("maps batch preparation scripts to their actual safety tests without adding browser requirements", () => {
    const s = selectImpact({
      changed: ["scripts/pr-batch-core.mjs", "scripts/pr-batch-core.d.mts", "scripts/verify-pr-batch.mjs"],
      tests, risk: "HIGH",
    });
    expect(s.state).toBe("READY");
    expect(s.selected.map((x) => x.path)).toEqual(["tests/scripts/pr-batch-verifier.test.ts"]);
    expect(s.selected.every((x) => x.kind === "unit")).toBe(true);
    expect(s.notSelectedReason).toMatch(/unselected local tests/);
    expect(() => selectImpact({ changed: ["scripts/verify-pr-batch.mjs"], tests, risk: "LOW" })).toThrow(/below path floor/);
  });
});
describe("Issue #699 — source identity/dirty protection", () => {
  it("tracks committed head, changed files and untracked content changes", () => {
    const { dir, git } = repository();
    const base = resolveBase(dir);
    const first = sourceEvidence(dir);
    expect(first.baseSha).toBe(base.sha);
    expect(first.dirty).toBe(false);
    writeFileSync(resolve(dir, "tracked.txt"), "v2\n");
    writeFileSync(resolve(dir, "new.txt"), "untracked-a\n");
    const second = sourceEvidence(dir);
    expect(second.dirty).toBe(true);
    expect(second.changed).toEqual(["new.txt", "tracked.txt"]);
    expect(second.fingerprint).not.toBe(first.fingerprint);
    writeFileSync(resolve(dir, "new.txt"), "untracked-b\n");
    expect(sourceEvidence(dir).fingerprint).not.toBe(second.fingerprint);
    git("add", "tracked.txt");
    expect(sourceEvidence(dir).fingerprint).not.toBe(first.fingerprint);
  });
  it("retains both old and new changed paths when a test is renamed", () => {
    const { dir, git } = repository();
    const old = resolve(dir, "tests/e2e/legacy.spec.ts");
    mkdirSync(resolve(dir, "tests/e2e"), { recursive: true });
    writeFileSync(old, "it('legacy', () => {});");
    git("add", ".");
    git("commit", "-m", "add original test");
    git("mv", "tests/e2e/legacy.spec.ts", "tests/e2e/replacement.spec.ts");
    const changed = sourceEvidence(dir).changed;
    expect(changed).toContain("tests/e2e/legacy.spec.ts");
    expect(changed).toContain("tests/e2e/replacement.spec.ts");
  });
  it("rejects path traversal and never follows files outside repository", () => {
    expect(isPathWithin(root, resolve(root, "tests/e2e"))).toBe(true);
    expect(isPathWithin(root, resolve(root, "../secret"))).toBe(false);
  });
});
describe("Issue #699 — bounded fail-fast-off diagnostic evidence", () => {
  const one = "tests/e2e/project-task-editor.spec.ts";
  const two = "tests/e2e/resource-drill-ui.spec.ts";
  it("requires two distinct PR runs and consumers and preserves UNKNOWN classifications", () => {
    const s = diagnosticSubset({ failures: [failure("100", one), failure("101", two)] }, tests.e2e, 695);
    expect(s.files).toEqual([one, two]);
    expect(s.attempts).toBe(2);
    expect(s.evidence.every((x) => x.classification === "UNKNOWN")).toBe(true);
  });
  it("rejects one run, invented PASS, another PR, non-browser tests and missing files", () => {
    expect(() => diagnosticSubset({ failures: [failure("100", one)] }, tests.e2e, 695)).toThrow();
    expect(() => diagnosticSubset({ failures: [failure("100", one), failure("100", two)] }, tests.e2e, 695)).toThrow();
    expect(() => diagnosticSubset({ failures: [failure("100", one), { ...failure("101", two), status: "PASS" }] }, tests.e2e, 695)).toThrow();
    expect(() => diagnosticSubset({ failures: [failure("100", one), { ...failure("101", two), pr: 694 }] }, tests.e2e, 695)).toThrow();
    expect(() => diagnosticSubset({ failures: [failure("100", one), failure("101", "tests/e2e/missing.spec.ts")] }, tests.e2e, 695)).toThrow();
  });
  it("reports at most 12 distinct browser cases to avoid unbounded diagnostic cost", () => {
    const paths = tests.e2e.slice(0, 13);
    expect(paths).toHaveLength(13);
    expect(() => diagnosticSubset({ failures: paths.map((file, i) => failure(String(100 + i), file)) }, tests.e2e, 695)).toThrow(/>12/);
  });
});

describe("Issue #699 — process and existing-data safety", () => {
  it("blocks operational external base URLs and DB environment instead of targeting production", () => {
    const decision = e2eSafety({ env: {
      PLAYWRIGHT_BASE_URL: "https://example.invalid",
      DATABASE_PATH: "/srv/production.sqlite3",
    } });
    expect(decision.state).toBe("BLOCKED");
    expect(decision.reasons.join(" ")).toContain("PLAYWRIGHT_BASE_URL");
    expect(decision.reasons.join(" ")).toContain("DATABASE_PATH");
  });
  it("refuses unverified custom Chromium binaries before a claimed pinned browser run", () => {
    const verdict = e2eSafety({ env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE: "/usr/bin/old-chromium" } });
    expect(verdict.state).toBe("BLOCKED");
    expect(verdict.reasons.join(" ")).toContain("PLAYWRIGHT_CHROMIUM_EXECUTABLE");
  });
  it("blocks reserved output/SQLite and occupied port and allows a clean fixture", () => {
    expect(e2eSafety({ existing: [".data/playwright.sqlite3", "playwright-report"] }).state).toBe("BLOCKED");
    expect(e2eSafety({ portFree: false }).state).toBe("BLOCKED");
    expect(e2eSafety({}).state).toBe("READY");
  });
  it("exposes a safe help entry and rejects unknown modes without launching tests", () => {
    const help = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--help"], { cwd: root, encoding: "utf8" });
    expect(help.status).toBe(0);
    expect(help.stdout).toContain("PR/원격 CI를 실행하지 않습니다");
    const invalid = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--mode=none"], { cwd: root, encoding: "utf8" });
    expect(invalid.status).toBe(2);
    expect(invalid.stderr).toContain("Unknown mode");
  });
});

describe("Issue #699/#752/#762/#556 — immutable historical capture with reviewed Next/Zod security patches (#922)", () => {
  it("allows only the exact local CLI alias while preserving all captured dependencies and scripts", () => {
    const dir = mkdtempSync(resolve(tmpdir(), "mastergantt-capture-test-"));
    created.push(dir);
    const snapshots = "tests/fixtures/gantt-state-consistency/capture-sources";
    mkdirSync(resolve(dir, snapshots), { recursive: true });
    for (const file of ["package-original.snapshot.txt", "package-lock-original.snapshot.txt"]) {
      const original = resolve(root, snapshots, file);
      const isolated = resolve(dir, snapshots, file);
      expect(isolated).not.toBe(original);
      expect(isolated.startsWith(dir + "/")).toBe(true);
      copyFileSync(original, isolated);
      expect(readFileSync(isolated)).toEqual(readFileSync(original));
    }
    const manifest = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
    const lock = JSON.parse(readFileSync(resolve(root, "package-lock.json"), "utf8"));
    const write = () => {
      writeFileSync(resolve(dir, "package.json"), JSON.stringify(manifest));
      writeFileSync(resolve(dir, "package-lock.json"), JSON.stringify(lock));
    };
    write();
    expect(() => assertCapturedInstall(dir)).not.toThrow();
    manifest.scripts["verify:prepr"] = "node scripts/unrelated-tool.mjs";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Only the exact local verification alias/);
    manifest.scripts["verify:prepr"] = "node scripts/verify-prepr.mjs";
    manifest.scripts["ignore-product-tests"] = "true";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Historical capture requires unchanged package metadata/);
    delete manifest.scripts["ignore-product-tests"];
    manifest.dependencies.next = "0.0.0";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Historical capture requires unchanged package metadata/);
    manifest.dependencies.next = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")).dependencies.next;
    lock.packages[""].dependencies.next = "0.0.0";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/same complete locked dependency tree/);
    lock.packages[""].dependencies.next = JSON.parse(readFileSync(resolve(root, "package-lock.json"), "utf8")).packages[""].dependencies.next;

    // A security exception must require the EXACT reviewed npm package
    // metadata, not merely a version string or a matched root manifest.
    const installedNext = lock.packages["node_modules/next"];
    const savedNextIntegrity = installedNext.integrity;
    installedNext.integrity = "sha512-unverified-security-payload";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Next.js security patch exact locked package metadata mismatch/);
    installedNext.integrity = savedNextIntegrity;

    const installedSwc = lock.packages["node_modules/@next/swc-linux-x64-gnu"];
    const savedSwcResolved = installedSwc.resolved;
    installedSwc.resolved = "https://untrusted.example.invalid/swc.tgz";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Next.js security patch exact locked package metadata mismatch/);
    installedSwc.resolved = savedSwcResolved;

    manifest.dependencies["@next/env"] = "16.3.8";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Historical capture requires unchanged package metadata/);
    manifest.dependencies["@next/env"] = "16.4.6";

    lock.packages[""].dependencies["@next/env"] = "16.3.8";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/same complete locked dependency tree/);
    lock.packages[""].dependencies["@next/env"] = "16.4.6";

    const originalReact = lock.packages["node_modules/react"].version;
    lock.packages["node_modules/react"].version = "0.0.0";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/same complete locked dependency tree/);
    lock.packages["node_modules/react"].version = originalReact;

    // Preserve Issue #752's extra negative contracts while retaining #762's
    // stricter, reviewed Next.js lock/SRI/SWC metadata allowlist.
    const savedNextVersion = manifest.dependencies.next;
    manifest.dependencies.next = "16.4.2";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/unchanged package metadata/);
    manifest.dependencies.next = savedNextVersion;

    const nextOptional = lock.packages["node_modules/next"].optionalDependencies;
    const savedSharpRange = nextOptional.sharp;
    nextOptional.sharp = "^0.35.4";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Next.js security patch exact locked package metadata mismatch/);
    nextOptional.sharp = savedSharpRange;

    const swcLibc = lock.packages["node_modules/@next/swc-linux-x64-gnu"];
    const savedLibc = swcLibc.libc;
    swcLibc.libc = ["unsafe"];
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Next.js security patch exact locked package metadata mismatch/);
    swcLibc.libc = savedLibc;

    const ganttCore = lock.packages["node_modules/@svar-ui/react-gantt"];
    const savedGanttVersion = ganttCore.version;
    ganttCore.version = "0.0.0";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/same complete locked dependency tree/);
    ganttCore.version = savedGanttVersion;

    // #885 reviewable dependency snapshot rejects replaced SRI and extra packages.
    const editorPackage = lock.packages["node_modules/@mdxeditor/editor"];
    const savedEditorIntegrity = editorPackage.integrity;
    editorPackage.integrity = "sha512-unverified-markdown-payload";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved #885 Markdown package metadata mismatch/);
    editorPackage.integrity = savedEditorIntegrity;

    lock.packages["node_modules/unapproved-extra-package"] = {
      version: "1.0.0", resolved: "https://registry.npmjs.org/unapproved-extra-package/-/unapproved-extra-package-1.0.0.tgz",
      integrity: "sha512-unverified-payload",
    };
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved #885 package set mismatch/);
    delete lock.packages["node_modules/unapproved-extra-package"];
    write();
    expect(() => assertCapturedInstall(dir)).not.toThrow();

    // #556 F-002 — actual current manifest/lock may differ only by the
    // reviewed Zod security update. Keep the historic snapshots unchanged.
    const installedZod = lock.packages["node_modules/zod"];
    const savedManifestZod = manifest.dependencies.zod;
    manifest.dependencies.zod = "4.6.6";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Only reviewed Zod 4\.6\.7 security patch/);
    manifest.dependencies.zod = savedManifestZod;
    // #785의 과거 취약 버전으로 직접 되돌리는 입력도 별도로 거부한다.
    manifest.dependencies.zod = "4.6.2";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Only reviewed Zod 4\.6\.7 security patch/);
    manifest.dependencies.zod = savedManifestZod;

    const savedLockZod = lock.packages[""].dependencies.zod;
    lock.packages[""].dependencies.zod = "4.6.2";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Only reviewed Zod 4\.6\.7 security patch/);
    lock.packages[""].dependencies.zod = savedLockZod;

    const savedZodIntegrity = installedZod.integrity;
    installedZod.integrity = "sha512-unreviewed-zod";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Zod security patch exact locked package metadata mismatch/);
    installedZod.integrity = savedZodIntegrity;

    const savedZodResolved = installedZod.resolved;
    installedZod.resolved = "https://untrusted.example.invalid/zod.tgz";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Zod security patch exact locked package metadata mismatch/);
    installedZod.resolved = savedZodResolved;

    const savedZodPackageVersion = installedZod.version;
    installedZod.version = "4.6.8";
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Zod security patch exact locked package metadata mismatch/);
    installedZod.version = savedZodPackageVersion;

    installedZod.optionalDependencies = { rogue: "1.0.0" };
    write();
    expect(() => assertCapturedInstall(dir)).toThrow(/Approved Zod security patch exact locked package metadata mismatch/);
    delete installedZod.optionalDependencies;

    // No changes to the frozen original browser capture are permitted.
    write();
    expect(() => assertCapturedInstall(dir)).not.toThrow();
    for (const file of ["package-original.snapshot.txt", "package-lock-original.snapshot.txt"]) {
      expect(readFileSync(resolve(dir, snapshots, file))).toEqual(readFileSync(resolve(root, snapshots, file)));
    }
  });
});


describe("Issue #908 — local-only publication admission", () => {
  it("omits NEXT_DIST_DIR in the actual child so the real standalone preparer uses the standard .next output", () => {
    const directory = mkdtempSync(resolve(tmpdir(), "mastergantt-standard-build-")); created.push(directory);
    mkdirSync(resolve(directory, ".next/standalone"), { recursive: true });
    mkdirSync(resolve(directory, ".next/static/chunks"), { recursive: true });
    mkdirSync(resolve(directory, "db/migrations"), { recursive: true });
    writeFileSync(resolve(directory, ".next/standalone/server.js"), "// synthetic Next standalone output\n");
    writeFileSync(resolve(directory, ".next/static/chunks/synthetic.js"), "// synthetic static output\n");
    writeFileSync(resolve(directory, "db/migrations/0001.sql"), "-- synthetic migration fixture only\n");
    const helper = pathToFileURL(resolve(root, "scripts/prepare-standalone-runtime.mjs")).href;
    const probe = `import { prepareStandaloneRuntime } from ${JSON.stringify(helper)}; const result=prepareStandaloneRuntime({root:process.argv[1]}); console.log(JSON.stringify({hasDistKey:Object.hasOwn(process.env,'NEXT_DIST_DIR'),distDir:result.distDir,serverPath:result.serverPath}));`;
    const run = (env: NodeJS.ProcessEnv) => spawnSync(process.execPath, ["--input-type=module", "-e", probe, directory], { cwd: directory, env, encoding: "utf8" });
    // The exact previous caller input reproduces the production failure.
    const oldInput = { ...process.env, NEXT_DIST_DIR: "" };
    expect(run(oldInput).status).toBe(1);
    const actual = run(standardBuildEnvironment(oldInput));
    expect(actual.status, actual.stderr).toBe(0);
    expect(JSON.parse(actual.stdout)).toEqual({ hasDistKey: false, distDir: ".next", serverPath: resolve(directory, ".next/standalone/server.js") });
    expect(readFileSync(resolve(directory, ".next/standalone/.next/static/chunks/synthetic.js"), "utf8")).toContain("synthetic static");
    expect(readFileSync(resolve(directory, ".next/standalone/db/migrations/0001.sql"), "utf8")).toContain("synthetic migration");
    expect(oldInput.NEXT_DIST_DIR).toBe("");
    expect(Object.hasOwn(standardBuildEnvironment({ ...process.env, NEXT_DIST_DIR: ".next-custom" }), "NEXT_DIST_DIR")).toBe(false);
  });
  function setup() {
    const repo = repository();
    mkdirSync(resolve(repo.dir, "tests/fixtures"), { recursive: true });
    writeFileSync(resolve(repo.dir, "tests/fixtures/synthetic.json"), '{"fixture":1}');
    writeFileSync(resolve(repo.dir, "package-lock.json"), '{"lockfileVersion":3}');
    repo.git("add", "."); repo.git("commit", "-m", "synthetic verification inputs");
    // Documentation scope has no Docker/browser requirement; every common
    // command still needs real PASS-shaped coverage before admission.
    const source = { ...sourceEvidence(repo.dir, "HEAD~1"), changed: ["docs/synthetic.md"] };
    const environment = environmentEvidence(repo.dir, { LANG: "C", FIXTURE_SETTING: "one" });
    const selection = selectImpact({ changed: source.changed, tests, risk: "LOW" });
    const seal = <T extends object>(report: T) => ({ ...report, integritySha256: reportChecksum(report) });
    const report = seal({
      schemaVersion: 2, tool: "mastergantt-local-verify", issue: 908, mode: "fast", status: "PASS", dryRun: false, interrupted: false,
      startedAt: "2026-01-01T00:00:00.000Z", completedAt: "2026-01-01T00:01:00.000Z",
      sourceStart: source, sourceEnd: source, sourceStable: true,
      environmentStart: environment, environmentEnd: environment, environmentStable: true,
      selection, errors: [] as string[],
      steps: Object.entries(COMMON_CHECKS).map(([label, command]) => ({ label, command: label === "Unit" ? [...command, "--reporter=default", "--reporter=json", "--outputFile=/synthetic/.prepr-reports/run/vitest-results.json"] : command, status: "PASS", exitCode: 0, signal: null as null | string, caseCount: label === "Unit" ? 50 : null, coveredTests: [] as string[], logSha256: "b".repeat(64) })),
    });
    const admit = (reports: unknown[] = [report], inputSource = source, inputEnvironment = environment, inputSelection = selection) => evaluateAdmission({ reports, source: inputSource, environment: inputEnvironment, selection: inputSelection, issue: 908, uiPolicy: syntheticUiPolicy, now: Date.parse("2026-01-02T00:00:00Z") });
    return { ...repo, source, environment, selection, report, seal, admit };
  }
  it("blocks otherwise complete admission when UI policy is missing, failed or has a blank N_A reason", () => {
    const { report, source, environment, selection } = setup();
    for (const uiPolicy of [undefined, { ...syntheticUiPolicy, reason: " " }, { ...syntheticUiPolicy, result: "NOT TESTED" }]) {
      const result = evaluateAdmission({ reports: [report], source, environment, selection, issue: 908, uiPolicy });
      expect(result.publishAllowed).toBe(false);
      expect(result.reasons.join(" ")).toContain("UI 정책");
    }
  });
  it("combines common completed commands for the exact clean source and environment", () => {
    const { admit } = setup();
    expect(admit()).toMatchObject({ status: "PASS", publishAllowed: true });
  });
  it("rejects partial results, fabricated status/command coverage and modified report bytes", () => {
    const { report, seal, admit } = setup();
    expect(admit([{ ...report, status: "FAIL" }]).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, steps: report.steps.filter((step) => step.label !== "Production build") })]).reasons.join(" ")).toContain("Production build");
    expect(admit([seal({ ...report, steps: report.steps.map((step) => step.label === "Lint" ? { ...step, command: ["true"] } : step) })]).publishAllowed).toBe(false);
    expect(admit([{ ...report, errors: ["changed without checksum"] }]).reasons.join(" ")).toContain("checksum");
  });
  it("rejects FAIL/BLOCKED/NOT TESTED, cancellation, dry-run and incomplete logs", () => {
    const { report, seal, admit } = setup();
    for (const status of ["FAIL", "BLOCKED", "NOT TESTED"]) expect(admit([seal({ ...report, status })]).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, dryRun: true })]).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, interrupted: true })]).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, steps: report.steps.map((step) => ({ ...step, logSha256: "" })) })]).publishAllowed).toBe(false);
  });
  it("never reuses an old green scope after a newer failed run; preserves recovery history", () => {
    const { report, seal, admit } = setup();
    const failed = seal({ ...report, status: "FAIL", completedAt: "2026-01-01T00:02:00.000Z" });
    expect(admit([report, failed]).publishAllowed).toBe(false);
    const recovered = seal({ ...report, completedAt: "2026-01-01T00:03:00.000Z" });
    expect(admit([report, failed, recovered]).publishAllowed).toBe(true);
  });
  it("rejects dirty checkout, changed head/base/content and fixture/environment drift", () => {
    const { report, source, environment, seal, admit, dir } = setup();
    expect(admit([report], { ...source, dirty: true }).publishAllowed).toBe(false);
    expect(admit([report], { ...source, fingerprint: "f".repeat(64) }).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, sourceStart: { ...source, headSha: "c".repeat(40) } })]).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, sourceEnd: { ...source, fixtureSha256: "f".repeat(64) } })]).publishAllowed).toBe(false);
    expect(admit([report], source, { ...environment, fingerprint: "f".repeat(64) }).publishAllowed).toBe(false);
    writeFileSync(resolve(dir, "tests/fixtures/synthetic.json"), '{"fixture":2}');
    expect(sourceEvidence(dir).fixtureSha256).not.toBe(source.fixtureSha256);
    expect(sourceEvidence(dir).dirty).toBe(true);
  });
  it("binds the Git index even when working bytes are restored to HEAD", () => {
    const { dir, git, source } = setup();
    writeFileSync(resolve(dir, "tracked.txt"), "staged-only\n"); git("add", "tracked.txt");
    writeFileSync(resolve(dir, "tracked.txt"), "v1\n");
    const changed = sourceEvidence(dir);
    expect(changed.contentSha256).toBe(source.contentSha256);
    expect(changed.indexSha256).not.toBe(source.indexSha256);
    expect(changed.dirty).toBe(true);
  });
  it("blocks hidden assume-unchanged/skip-worktree inputs and never prints .env values", () => {
    const { dir, git } = setup();
    git("update-index", "--assume-unchanged", "tracked.txt");
    writeFileSync(resolve(dir, "tracked.txt"), "concealed mutation\n");
    expect(() => sourceEvidence(dir)).toThrow(/assume-unchanged/);
    git("update-index", "--no-assume-unchanged", "tracked.txt");
    git("update-index", "--skip-worktree", "tracked.txt");
    expect(() => sourceEvidence(dir)).toThrow(/skip-worktree/);
    git("update-index", "--no-skip-worktree", "tracked.txt");
    writeFileSync(resolve(dir, ".env.production.local"), "SECRET=never-print-this-value\n");
    try { sourceEvidence(dir); throw new Error("expected block"); } catch (error) {
      expect(String(error)).toContain(".env"); expect(String(error)).not.toContain("never-print-this-value");
    }
  });
  it("hashes installed lock and relevant environment without exposing credentials", () => {
    const { dir, environment } = setup();
    const changed = environmentEvidence(dir, { LANG: "C", FIXTURE_SETTING: "two", TOKEN: "synthetic-secret-value" });
    expect(changed.fingerprint).not.toBe(environment.fingerprint);
    expect(JSON.stringify(changed)).not.toContain("synthetic-secret-value");
    mkdirSync(resolve(dir, "node_modules"), { recursive: true });
    writeFileSync(resolve(dir, "node_modules/.package-lock.json"), '{"tampered":true}');
    expect(environmentEvidence(dir, { LANG: "C", FIXTURE_SETTING: "one" }).fingerprint).not.toBe(environment.fingerprint);
  });
  it("separates only the per-call tracing ID while binding real environment and credential inputs", () => {
    const { dir } = setup();
    const input = { PATH: "/synthetic/bin", NODE_OPTIONS: "", GITHUB_TOKEN: "synthetic-credential", FIXTURE_SETTING: "one" };
    const first = environmentEvidence(dir, { ...input, CODEX_TOOL_CALL_ID: "synthetic-invocation-one" });
    const second = environmentEvidence(dir, { ...input, CODEX_TOOL_CALL_ID: "synthetic-invocation-two" });
    expect(first.fingerprint).toBe(second.fingerprint);
    expect(first.environmentSha256).toBe(second.environmentSha256);
    expect(first.invocationTraceSha256).not.toBe(second.invocationTraceSha256);
    expect(JSON.stringify(first)).not.toContain("synthetic-invocation-one");
    expect(JSON.stringify(first)).not.toContain("synthetic-credential");
    for (const [name, value] of Object.entries({ PATH: "/synthetic/other", NODE_OPTIONS: "--trace-warnings", GITHUB_TOKEN: "another-synthetic-credential", FIXTURE_SETTING: "two", CODEX_UNRELATED_INPUT: "must-remain-bound" })) {
      expect(environmentEvidence(dir, { ...input, CODEX_TOOL_CALL_ID: "synthetic-invocation-one", [name]: value }).fingerprint, name).not.toBe(first.fingerprint);
    }
  });
  it("blocks unknown build/root inputs and selected exclusions", () => {
    const { report, source, environment } = setup();
    for (const path of ["next.config.ts", "tsconfig.json", "postcss.config.mjs", "eslint.config.mjs", "unknown.build-input"]) {
      const selection = selectImpact({ changed: [path], tests, risk: "HIGH" });
      expect(selection.state).toBe("BLOCKED");
      expect(evaluateAdmission({ reports: [report], source, environment, selection, issue: 908, uiPolicy: syntheticUiPolicy }).publishAllowed).toBe(false);
    }
    const selection = selectImpact({ changed: ["scripts/verify-prepr.mjs"], tests, risk: "HIGH", excludes: ["tests/scripts/prepr-verifier.test.ts:synthetic exclusion"] });
    expect(evaluateAdmission({ reports: [report], source, environment, selection, issue: 908, uiPolicy: syntheticUiPolicy }).reasons.join(" ")).toContain("제외");
  });
  it("requires Docker runtime/API persistence for non-doc source and actual selected consumer coverage", () => {
    const { report, source, environment, seal } = setup();
    const paths = ["scripts/verify-prepr.mjs"];
    const selection = selectImpact({ changed: paths, tests, risk: "HIGH" });
    const changed = { ...source, changed: paths };
    const receipt = seal({ ...report, sourceStart: changed, sourceEnd: changed, selection });
    const result = evaluateAdmission({ reports: [receipt], source: changed, environment, selection, issue: 908, uiPolicy: syntheticUiPolicy });
    expect(result.publishAllowed).toBe(false);
    expect(result.reasons.join(" ")).toContain("Docker API/SQLite persistence");
    expect(result.reasons.join(" ")).toContain("tests/scripts/prepr-verifier.test.ts");
  });
  it("accepts a complete synthetic Docker receipt contract but rejects a non-loopback API command", () => {
    // This is an in-memory schema/command fixture, never runtime or publish evidence.
    const { report, source, environment, seal } = setup();
    const changed = { ...source, changed: ["scripts/registry-smoke-core.mjs"] };
    const selection = selectImpact({ changed: changed.changed, tests, risk: "HIGH" });
    const consumers = selection.selected.filter((entry) => entry.kind === "unit").map((entry) => entry.path);
    expect(consumers).toContain("tests/scripts/test-config-layout.test.ts");
    const fast = seal({ ...report, sourceStart: changed, sourceEnd: changed, selection, steps: report.steps.map((step) => step.label === "Unit" ? { ...step, caseCount: consumers.length, coveredTests: consumers, runner: { fileResults: consumers.map((path) => ({ path, passed: 1, failed: 0, skipped: 0 })) } } : step) });
    const image = { sourceHead: changed.headSha, sourceContentSha256: changed.contentSha256, platform: "linux/amd64", id: "sha256:" + "a".repeat(64), configDigest: "sha256:" + "a".repeat(64), tag: "mastergantt-prepr-synthetic:check", attestations: ["provenance", "sbom"], ociArchiveSha256: "b".repeat(64), runtimeLoadArchive: ".prepr-reports/synthetic/runtime-load.tar", runtimeLoadArchiveSha256: "c".repeat(64) };
    const step = (label: string, command: string[]) => ({ label, command, status: "PASS", exitCode: 0, signal: null, caseCount: null, logSha256: "b".repeat(64) });
    const steps = [
      step("Docker build", ["docker", "buildx", "build", "--platform=linux/amd64", "--provenance=mode=max", "--attest=type=sbom,generator=synthetic", `org.opencontainers.image.revision=${changed.headSha}`, "deploy/docker/Dockerfile", "--output", "type=oci,dest=/synthetic/.prepr-reports/synthetic/image.oci.tar", "."]),
      step("Docker OCI evidence", ["python3", "scripts/verified_oci.py"]),
      step("Docker runtime import", ["docker", "load", "--input", "/synthetic/" + image.runtimeLoadArchive]),
      step("Docker image policy", ["sh", "scripts/verify-image-policy.sh", image.tag]),
      step("Docker runtime start", ["docker", "run", "--publish", "127.0.0.1::3000", image.tag]),
      step("Docker readiness", ["node", "--input-type=module", "-e", "synthetic ready probe"]),
      step("Docker API/SQLite persistence", ["node", "scripts/verify-registry-api-smoke.mjs", "http://127.0.0.1:32770", "mastergantt-w22-local"]),
      step("Docker SQLite integrity", ["docker", "exec", "mastergantt-w22-local", "node", "-e", "synthetic SQLite integrity probe"]),
    ];
    const receipt = seal({ ...report, mode: "docker", sourceStart: changed, sourceEnd: changed, selection, dockerImage: image, steps });
    expect(evaluateAdmission({ reports: [fast, receipt], source: changed, environment, selection, issue: 908, uiPolicy: syntheticUiPolicy }).publishAllowed).toBe(true);
    const wrongPortOwner = seal({ ...receipt, steps: steps.map((entry) => entry.label === "Docker API/SQLite persistence" ? { ...entry, command: ["node", "scripts/verify-registry-api-smoke.mjs", "http://0.0.0.0:32770", "mastergantt-w22-local"] } : entry) });
    expect(evaluateAdmission({ reports: [fast, wrongPortOwner], source: changed, environment, selection, issue: 908, uiPolicy: syntheticUiPolicy }).reasons.join(" ")).toContain("Docker API/SQLite");
  });

  it("derives coverage from actual per-file results and excludes skip-only/missing consumers", () => {
    const unit = runnerCoverage("vitest", { testResults: [
      { name: resolve(root, "tests/scripts/pass.test.ts"), assertionResults: [{ status: "passed" }] },
      { name: resolve(root, "tests/scripts/skip.test.ts"), assertionResults: [{ status: "pending" }] },
    ] }, root);
    expect(unit.find((file) => file.path.endsWith("skip.test.ts"))).toMatchObject({ passed: 0, skipped: 1 });
    const browser = runnerCoverage("playwright", { suites: [{ specs: [
      { file: "pass.spec.ts", tests: [{ expectedStatus: "passed", results: [{ status: "passed" }] }] },
      { file: "skip.spec.ts", tests: [{ expectedStatus: "passed", results: [{ status: "skipped" }] }] },
    ] }] }, root);
    expect(browser.filter((file) => file.passed > 0).map((file) => file.path)).toEqual(["tests/e2e/pass.spec.ts"]);
    expect(() => runnerCoverage("vitest", { testResults: [{ name: "/outside/rogue.test.ts", assertionResults: [{ status: "passed" }] }] }, root)).toThrow(/tests 밖/);
    expect(() => runnerCoverage("playwright", {}, root)).toThrow(/suites/);
  });
  it("blocks missing or different Primary Issue receipts", () => {
    const { report, source, environment, selection, seal, admit } = setup();
    expect(evaluateAdmission({ reports: [report], source, environment, selection }).publishAllowed).toBe(false);
    expect(admit([seal({ ...report, issue: 906 })]).reasons.join(" ")).toContain("Primary Issue");
  });
  it("preserves the exact unrelated opt-in benchmark as NOT TESTED while every normal file remains mandatory", () => {
    const correctness = "tests/server/projects/task-dependency-edit.test.ts";
    const benchmark = "tests/server/projects/task-dependency-performance.test.ts";
    const files = runnerCoverage("vitest", { testResults: [
      { name: resolve(root, correctness), assertionResults: [{ status: "passed" }] },
      { name: resolve(root, benchmark), assertionResults: Array.from({ length: 3 }, () => ({ status: "pending" })) },
    ] }, root);
    const expected = [correctness, benchmark];
    const complete = runnerCompletion(files, expected, [correctness], { allowDependencyBenchmarkSkip: true });
    expect(complete.status).toBe("PASS");
    expect(complete.notTestedFiles).toEqual([expect.objectContaining({ path: benchmark, skippedCases: 3, status: "NOT TESTED" })]);
    expect(complete.counts).toEqual({ passed: 1, failed: 0, skipped: 3 });
    expect(files.filter((file) => file.passed > 0 && file.failed === 0).map((file) => file.path)).toEqual([correctness]);
    // Affected/manual include, opt-in enabled, changed benchmark count, a new
    // skip-only file, and missing inventory evidence all remain blocked.
    expect(runnerCompletion(files, expected, expected, { allowDependencyBenchmarkSkip: true }).status).toBe("BLOCKED");
    expect(runnerCompletion(files, expected, [correctness], { allowDependencyBenchmarkSkip: false }).status).toBe("BLOCKED");
    expect(runnerCompletion(files.map((file) => file.path === benchmark ? { ...file, skipped: 2 } : file), expected, [correctness], { allowDependencyBenchmarkSkip: true }).status).toBe("BLOCKED");
    const unknown = "tests/server/projects/unknown-opt-in.test.ts";
    expect(runnerCompletion(files.map((file) => file.path === benchmark ? { ...file, path: unknown } : file), [correctness, unknown], [correctness], { allowDependencyBenchmarkSkip: true }).status).toBe("BLOCKED");
    expect(runnerCompletion(files.filter((file) => file.path !== benchmark), expected, [correctness], { allowDependencyBenchmarkSkip: true }).missingFiles).toEqual([benchmark]);
  });
  it("blocks empty or same-head baseline admission", () => {
    const { report, source, admit } = setup();
    expect(admit([report], { ...source, changed: [] }).publishAllowed).toBe(false);
    expect(admit([report], { ...source, baseSha: source.headSha }).publishAllowed).toBe(false);
  });
  it("blocks operational DB/URL environment before any local command launches", () => {
    const path = resolve(root, ".prepr-reports", `safety-test-${process.pid}-${Date.now()}`);
    created.push(path);
    const child = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--mode=targeted", `--report-dir=${path}`], { cwd: root, encoding: "utf8", env: { ...process.env, DATABASE_PATH: "/synthetic-operational-do-not-touch.sqlite3" } });
    expect(child.status).toBe(1);
    const report = JSON.parse(readFileSync(resolve(path, "report.json"), "utf8"));
    expect(report.status).toBe("BLOCKED"); expect(report.steps).toHaveLength(0);
    expect(report.errors.join(" ")).toContain("DATABASE_PATH");
  });
  it("checks actual log bytes and every artifact symlink before admission", () => {
    const repo = repository();
    mkdirSync(resolve(repo.dir, "scripts"), { recursive: true });
    for (const file of ["verify-prepr.mjs", "prepr-core.mjs", "prepr-snapshot.mjs", "prepr-docker.mjs", "prepr-workflow.mjs"]) copyFileSync(resolve(root, "scripts", file), resolve(repo.dir, "scripts", file));
    copyFileSync(resolve(root, "package.json"), resolve(repo.dir, "package.json"));
    copyFileSync(resolve(root, "package-lock.json"), resolve(repo.dir, "package-lock.json"));
    writeFileSync(resolve(repo.dir, ".gitignore"), ".prepr-reports/\n");
    repo.git("add", "."); repo.git("commit", "-m", "verification fixture tool");
    const base = repo.git("rev-parse", "HEAD");
    mkdirSync(resolve(repo.dir, "docs")); writeFileSync(resolve(repo.dir, "docs/change.md"), "synthetic docs change\n");
    repo.git("add", "."); repo.git("commit", "-m", "synthetic docs-only change");
    const source = sourceEvidence(repo.dir, base);
    const path = resolve(repo.dir, ".prepr-reports/receipt"); mkdirSync(path, { recursive: true });
    // Deliberately incomplete synthetic receipt: test the artifact rejection
    // reason, never pretend these local fixture commands actually ran.
    const report = {
      schemaVersion: 2, tool: "mastergantt-local-verify", issue: 908, mode: "fast", status: "PASS",
      sourceStart: source, steps: [{ label: "Version contract", command: COMMON_CHECKS["Version contract"], status: "PASS", exitCode: 0, logFile: "step-1.log", logSha256: "0".repeat(64) }],
    };
    const write = () => writeFileSync(resolve(path, "report.json"), JSON.stringify({ ...report, integritySha256: reportChecksum(report) }));
    writeFileSync(resolve(path, "step-1.log"), "synthetic changed log\n"); write();
    const run = () => {
      const output = resolve(repo.dir, ".prepr-reports", `admit-${Date.now()}-${Math.random().toString(16).slice(2)}`);
      const child = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--mode=admit", "--issue=908", `--base=${base}`, `--report-dir=${output}`], { cwd: repo.dir, encoding: "utf8" });
      expect(child.status).toBe(1);
      return JSON.parse(readFileSync(resolve(output, "report.json"), "utf8")).errors.join(" ");
    };
    expect(run()).toContain("로그 bytes/checksum");
    rmSync(resolve(path, "step-1.log"));
    symlinkSync(resolve(repo.dir, "tracked.txt"), resolve(path, "step-1.log"));
    expect(run()).toContain("symlink");
  }, 15000);
  it("excludes local raw logs and outputs from the Docker build context", () => {
    const dockerignore = readFileSync(resolve(root, ".dockerignore"), "utf8");
    expect(dockerignore.split(/\r?\n/)).toContain(".prepr-reports");
    expect(dockerignore.split(/\r?\n/)).toContain(".next-prepr");
  });
  it("recovers same-source admission after a cancelled run without runner JSON while preserving its history", () => {
    const repo = repository();
    mkdirSync(resolve(repo.dir, "scripts"), { recursive: true });
    for (const file of ["verify-prepr.mjs", "prepr-core.mjs", "prepr-snapshot.mjs", "prepr-docker.mjs", "prepr-workflow.mjs"]) copyFileSync(resolve(root, "scripts", file), resolve(repo.dir, "scripts", file));
    for (const file of ["package.json", "package-lock.json"]) copyFileSync(resolve(root, file), resolve(repo.dir, file));
    writeFileSync(resolve(repo.dir, ".gitignore"), ".prepr-reports/\n");
    mkdirSync(resolve(repo.dir, "tests")); writeFileSync(resolve(repo.dir, "tests/synthetic.test.ts"), "// synthetic receipt parsing fixture only\n");
    repo.git("add", "."); repo.git("commit", "-m", "local admission fixture");
    const base = repo.git("rev-parse", "HEAD");
    mkdirSync(resolve(repo.dir, "docs/ui-policy"), { recursive: true });
    writeFileSync(resolve(repo.dir, "docs/ui-policy/ISSUE_908.json"), JSON.stringify(syntheticUiPolicy));
    writeFileSync(resolve(repo.dir, "docs/change.md"), "synthetic docs\n");
    repo.git("add", "."); repo.git("commit", "-m", "synthetic scope");
    const source = sourceEvidence(repo.dir, base), environment = environmentEvidence(repo.dir);
    const selection = selectImpact({ changed: source.changed, tests: { unit: ["tests/synthetic.test.ts"], e2e: [] }, risk: "LOW", includes: ["tests/synthetic.test.ts"] });
    const timestamp = Date.now() - 20_000;
    const common = { schemaVersion: 2, tool: "mastergantt-local-verify", issue: 908, mode: "fast", sourceStart: source, sourceEnd: source, sourceStable: true, environmentStart: environment, environmentEnd: environment, environmentStable: true, selection, dryRun: false, startedAt: new Date(timestamp).toISOString() };
    const save = (folder: string, report: object) => {
      mkdirSync(folder, { recursive: true });
      writeFileSync(resolve(folder, "report.json"), JSON.stringify({ ...report, integritySha256: reportChecksum(report) }));
    };
    const cancelledPath = resolve(repo.dir, ".prepr-reports/cancelled");
    const cancelled = { ...common, completedAt: new Date(timestamp + 1_000).toISOString(), status: "FAIL", interrupted: true, errors: ["synthetic SIGINT"], steps: [{ label: "Unit", status: "FAIL", exitCode: null, signal: "SIGINT" }] };
    save(cancelledPath, cancelled);
    const passedPath = resolve(repo.dir, ".prepr-reports/passed"); mkdirSync(passedPath, { recursive: true });
    const runnerBytes = JSON.stringify({ testResults: [{ name: resolve(repo.dir, "tests/synthetic.test.ts"), assertionResults: [{ status: "passed" }] }] });
    writeFileSync(resolve(passedPath, "vitest-results.json"), runnerBytes);
    const digest = (value: string) => createHash("sha256").update(value).digest("hex");
    const steps = Object.entries(COMMON_CHECKS).map(([label, command], index) => {
      const logFile = `step-${index + 1}.log`, bytes = `synthetic fixture ${label}\n`;
      writeFileSync(resolve(passedPath, logFile), bytes);
      const fileResults = [{ path: "tests/synthetic.test.ts", passed: 1, failed: 0, skipped: 0 }];
      return { label, command: label === "Unit" ? [...command, "--reporter=default", "--reporter=json", `--outputFile=${resolve(passedPath, "vitest-results.json")}`] : command, status: "PASS", exitCode: 0, signal: null, logFile, logSha256: digest(bytes), caseCount: label === "Unit" ? 1 : null, coveredTests: label === "Unit" ? ["tests/synthetic.test.ts"] : [], plannedTests: label === "Unit" ? ["tests/synthetic.test.ts"] : [], requiredTests: label === "Unit" ? ["tests/synthetic.test.ts"] : [], ...(label === "Unit" ? { runner: { kind: "vitest", resultFile: "vitest-results.json", resultSha256: digest(runnerBytes), fileResults, completion: runnerCompletion(fileResults, ["tests/synthetic.test.ts"], ["tests/synthetic.test.ts"], { allowDependencyBenchmarkSkip: process.env.RUN_TASK_DEPENDENCY_BENCHMARK !== "1" }) } } : {}) };
    });
    save(passedPath, { ...common, completedAt: new Date(timestamp + 2_000).toISOString(), status: "PASS", interrupted: false, errors: [], steps });
    const run = () => {
      const output = resolve(repo.dir, ".prepr-reports", `admit-${Date.now()}-${Math.random().toString(16).slice(2)}`);
      const child = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--mode=admit", "--issue=908", "--include=tests/synthetic.test.ts", `--base=${base}`, `--report-dir=${output}`], { cwd: repo.dir, encoding: "utf8" });
      return { child, report: JSON.parse(readFileSync(resolve(output, "report.json"), "utf8")) };
    };
    const recovered = run();
    expect(recovered.child.status, recovered.report.errors.join(" ")).toBe(0);
    expect(recovered.report.admission.publishAllowed).toBe(true);
    expect(readFileSync(resolve(cancelledPath, "report.json"), "utf8")).toContain("synthetic SIGINT");
    save(cancelledPath, { ...cancelled, completedAt: new Date(timestamp + 3_000).toISOString() });
    const latestFailure = run();
    expect(latestFailure.child.status).toBe(1);
    expect(latestFailure.report.admission.publishAllowed).toBe(false);
    expect(latestFailure.report.errors.join(" ")).toContain("최신 실행");
  }, 20000);
});

describe("#922 existing prepr workflow orchestration", () => {
  function workflowFixture() {
    const repo = repository();
    for (const name of ["scripts", "docs", "node_modules/@playwright/test"]) mkdirSync(resolve(repo.dir, name), { recursive: true });
    for (const file of ["verify-prepr.mjs", "prepr-core.mjs", "prepr-snapshot.mjs", "prepr-docker.mjs", "prepr-workflow.mjs"]) {
      copyFileSync(resolve(root, "scripts", file), resolve(repo.dir, "scripts", file));
    }
    for (const file of ["package.json", "package-lock.json"]) copyFileSync(resolve(root, file), resolve(repo.dir, file));
    copyFileSync(resolve(root, "node_modules/@playwright/test/package.json"), resolve(repo.dir, "node_modules/@playwright/test/package.json"));
    writeFileSync(resolve(repo.dir, "node_modules/.package-lock.json"), "{}\n");
    writeFileSync(resolve(repo.dir, ".gitignore"), ".prepr-reports/\nnode_modules/\n");
    writeFileSync(resolve(repo.dir, "scripts/verify-release-version.mjs"), "console.error('Error: synthetic version contract failure'); process.exitCode = 1;\n");
    writeFileSync(resolve(repo.dir, "docs/ISSUE_922_FAILURE_ANALYSIS.md"), "# Fixture\n\n## F922-01 — Original evidence\n");
    writeFileSync(resolve(repo.dir, "docs/REGRESSION_INDEX.json"), JSON.stringify({ schemaVersion: 1, failures: [{
      id: "F922-01", issue: 922, relatedIssues: [], ledger: "docs/ISSUE_922_FAILURE_ANALYSIS.md",
      domain: "testing", layer: "local", keywords: ["version-contract"], tests: [],
    }] }));
    repo.git("add", "."); repo.git("commit", "-m", "synthetic baseline runner");
    const base = repo.git("rev-parse", "HEAD");
    writeFileSync(resolve(repo.dir, "docs/changed.md"), "synthetic documentation change\n");
    repo.git("add", "."); repo.git("commit", "-m", "synthetic exact candidate");
    const run = (extra: string[], env = process.env) => {
      const folder = ".prepr-reports/workflow-test";
      const child = spawnSync(process.execPath, ["scripts/verify-prepr.mjs", "--mode=workflow", `--base=${base}`, "--issue=922", `--report-dir=${folder}`, ...extra], { cwd: repo.dir, encoding: "utf8", env });
      return { child, folder, report: JSON.parse(readFileSync(resolve(repo.dir, folder, "workflow.json"), "utf8")) };
    };
    return { ...repo, run };
  }

  it("reports explicit N/A, local regression source and NOT TESTED during dry run", () => {
    const fixture = workflowFixture();
    const { child, report } = fixture.run(["--dry-run", "--keyword=version-contract"]);
    expect(child.status).toBe(0);
    expect(report.status).toBe("NOT TESTED");
    expect(report.workflow.stages.map(({ status }: {status: string}) => status)).toEqual(["NOT TESTED", "N/A", "N/A", "NOT TESTED"]);
    expect(report.workflow.regressions).toEqual([{ id: "F922-01", ledger: "docs/ISSUE_922_FAILURE_ANALYSIS.md", line: 3, tests: [] }]);
  });

  it("blocks an unsafe environment before launching any mode", () => {
    const fixture = workflowFixture();
    const { child, report } = fixture.run([], { ...process.env, DATABASE_PATH: "/synthetic-do-not-read.sqlite" });
    expect(child.status).toBe(1);
    expect(report.errors.join(" ")).toContain("DATABASE_PATH");
    expect(report.workflow.stages[0]).toMatchObject({ mode: "fast", status: "NOT TESTED", exitCode: null });
  });

  it("preserves first command failure and withholds admission and subsequent required execution", () => {
    const fixture = workflowFixture();
    const { child, folder, report } = fixture.run([]);
    expect(child.status).toBe(1);
    expect(report.status).toBe("FAIL");
    expect(report.workflow.stages[0]).toMatchObject({ mode: "fast", status: "FAIL", exitCode: 1, receipt: `${folder}/fast/report.json` });
    expect(report.workflow.stages[3]).toMatchObject({ mode: "admit", status: "NOT TESTED" });
    expect(report.workflow.firstFailure.fingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(readFileSync(resolve(fixture.dir, report.workflow.firstFailure.excerptFile), "utf8")).toContain("synthetic version contract failure");
    expect(child.stdout).not.toContain("synthetic version contract failure");
  });
});


describe("#927 UX-13/14 fail-closed policy", () => {
  const testPath = "tests/e2e/issue-717-name-first.spec.ts";
  const ui = () => ({ schemaVersion: 1, issue: 927, applicability: "UI", reason: "공통 ID 표시 변경", result: "PASS", reviewedBy: "Manager",
    idDisplayAudit: [{ screen: "P01", field: "projectId", defaultVisible: false, onDemandAccess: "기존 메뉴 → 식별 정보; keyboard/touch", result: "PASS" }],
    densityProfiles: [{ host: "project list", input: "fine", viewport: "1440x900", expected: "40px", actual: "40px", result: "PASS" }],
    evidence: ["UX-13", "UX-14"].map(clause => ({ ac: "AC1", clause, test: testPath, artifact: "합성 geometry/manifest 참조" })) });
  const check = (policy: unknown, changed = ["src/components/project-list.tsx"], covered = [testPath]) => validateUiPolicy({ policy, issue: 927, changed, selected: [testPath], covered, artifacts: [{artifact: "합성 geometry/manifest 참조", test: testPath, sha256: "a".repeat(64), sourceHead: "b".repeat(40)}] });
  it("accepts explicit N_A for non-UI scope and refuses N_A for detected UI producers", () => {
    const policy = { ...syntheticUiPolicy, issue: 927 };
    expect(check(policy, ["scripts/verify-prepr.mjs"]).status).toBe("PASS");
    for (const path of ["src/components/project-list.tsx", "src/features/resources/resource-admin.module.css", "src/app/globals.css", "src/lib/i18n/catalogs/domains.ts"]) expect(check(policy, [path]).status).toBe("BLOCKED");
  });
  it("accepts both clauses only with complete audit, profiles, reviewer and selected executed tests", () => {
    expect(check(ui()).status).toBe("PASS");
    expect(check(ui(), undefined, []).status).toBe("BLOCKED");
    expect(validateUiPolicy({ policy: ui(), issue: 927, changed: [], selected: [], covered: [testPath] }).status).toBe("BLOCKED");
  });
  for (const status of ["FAIL", "BLOCKED", "NOT TESTED", "UNKNOWN", "", "N_A"]) it(`blocks UI result ${status}`, () => {
    expect(check({ ...ui(), result: status }).status).toBe("BLOCKED");
  });
  it("refuses absent/partial/other-issue declarations and missing clauses", () => {
    for (const policy of [undefined, {}, { ...ui(), issue: 926 }, { ...ui(), reason: " " }, { ...ui(), reviewedBy: "" }, { ...ui(), idDisplayAudit: [] }, { ...ui(), densityProfiles: [] }, { ...ui(), evidence: [] }, { ...ui(), evidence: ui().evidence.slice(0, 1) }]) expect(check(policy).status).toBe("BLOCKED");
  });
  it("blocks unapproved visible technical IDs and density exceptions; accepts scoped Owner approval", () => {
    const policy = ui(); const audit = policy.idDisplayAudit[0];
    audit.defaultVisible = true;
    expect(check(policy).status).toBe("BLOCKED");
    const approved = { ...policy, idDisplayAudit: [{ ...audit, businessPurpose: "명시적 외부 매핑 확인", minimumExposure: "확인 단계의 한 필드", approval: "https://github.com/planner77/masterGantt/issues/927" }] };
    expect(check(approved).status).toBe("PASS");
    expect(check({ ...approved, idDisplayAudit: [{ ...approved.idDisplayAudit[0], approval: "https://example.invalid/approval" }] }).status).toBe("BLOCKED");
    const profile = { ...policy.densityProfiles[0], exception: true };
    expect(check({ ...approved, densityProfiles: [profile] }).status).toBe("BLOCKED");
    expect(check({ ...approved, densityProfiles: [{ ...profile, exceptionReason: "기존 편집 dialog", approval: "https://github.com/planner77/masterGantt/issues/927" }] }).status).toBe("PASS");
  });
  it("reuses #896 v2 real file validation and rejects tampering, source drift and symlinks", () => {
    const folder = mkdtempSync(resolve(root, ".prepr-reports/927-proof-fixture-")); created.push(folder);
    const make = [
      "import importlib.util,sys,json,shutil,hashlib",
      "from pathlib import Path",
      "spec=importlib.util.spec_from_file_location('existing',Path('tests/python/test_ui_evidence.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)",
      "case=m.UiEvidenceV2Tests();case.setUp()",
      "case.source.update(issue=927,sourceSha='a'*40,testMergeSha='a'*40)",
      "case.source['provenance']['testSourceSha256']=hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()",
      "case.source['provenance']['helperSourceSha256']=hashlib.sha256(Path('tests/e2e/helpers/ui-evidence.ts').read_bytes()).hexdigest()",
      "case.write();shutil.copytree(case.root,sys.argv[1],dirs_exist_ok=True);case.doCleanups()",
    ].join("\n");
    const generated = spawnSync("python3", ["-c", make, folder, testPath], { cwd: root, encoding: "utf8" });
    expect(generated.status, generated.stderr).toBe(0);
    const artifact = ".prepr-reports/" + folder.split("/").at(-1) + "/ui-evidence-view.json";
    const policy = { ...ui(), evidence: [{ ...ui().evidence[0], ac: "AC01", artifact }] };
    const source = { headSha: "a".repeat(40), baseSha: "b".repeat(40) };
    const verify = () => verifyUiPolicyEvidence({ root, policy, source });
    expect(verify()).toEqual([{ artifact, test: testPath, sha256: createHash("sha256").update(readFileSync(resolve(root, artifact))).digest("hex"), sourceHead: source.headSha }]);
    expect(() => verifyUiPolicyEvidence({root, policy, source: {...source, headSha: "f".repeat(40)}})).toThrow(/#896/);
    const png = resolve(folder, "ui-evidence-view.png"); const original = readFileSync(png);
    writeFileSync(png, "tampered fixture"); expect(verify).toThrow(/#896/);
    writeFileSync(png, original);
    const alias = resolve(folder, "link.json"); symlinkSync(resolve(folder, "ui-evidence-view.json"), alias);
    expect(() => verifyUiPolicyEvidence({root, policy: {...policy, evidence: [{...policy.evidence[0], artifact: artifact.replace("ui-evidence-view.json", "link.json")}]}, source})).toThrow(/symlink/);
  });
  it("blocks fake artifact labels even with successful selected runner coverage", () => {
    expect(validateUiPolicy({ policy: ui(), issue: 927, changed: [], selected: [testPath], covered: [testPath] }).status).toBe("BLOCKED");
    for (const artifact of [".prepr-reports/927-missing/ui-evidence-view.json", "../outside.json", "/tmp/arbitrary.json"]) expect(() => verifyUiPolicyEvidence({root, policy: {...ui(), evidence: [{...ui().evidence[0], artifact}]}, source: {headSha: "a".repeat(40), baseSha: "b".repeat(40)}})).toThrow();
  });
  it("refuses absent per-row results and artifact references", () => {
    const policy = ui();
    expect(check({ ...policy, idDisplayAudit: [{ ...policy.idDisplayAudit[0], result: "NOT TESTED" }] }).status).toBe("BLOCKED");
    expect(check({ ...policy, densityProfiles: [{ ...policy.densityProfiles[0], actual: "" }] }).status).toBe("BLOCKED");
    expect(check({ ...policy, evidence: [{ ...policy.evidence[0], artifact: "" }, policy.evidence[1]] }).status).toBe("BLOCKED");
  });
});
