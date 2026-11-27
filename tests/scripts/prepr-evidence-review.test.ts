import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { environmentEvidence, reportChecksum, runnerCoverage, sourceEvidence } from "../../scripts/prepr-core.mjs";

const roots: string[] = [];
const allowedTest = "tests/scripts/codex-usage.test.ts";
const document = "docs/exec-plans/active/ISSUE_922_VERIFICATION_OBSERVATIONS.md";
const observation = "- 2026-11-28 관측 케이스 2건\n";
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const tool = resolve("scripts/prepr-evidence-review.mjs");

afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function repo() {
  const root = mkdtempSync(join(tmpdir(), "mastergantt-reuse-review-"));
  roots.push(root);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  git("init", "-b", "main");
  git("config", "user.name", "Synthetic Fixture");
  git("config", "user.email", "fixture@example.invalid");
  mkdirSync(join(root, "docs/exec-plans/active"), { recursive: true });
  mkdirSync(join(root, "tests/scripts"), { recursive: true });
  mkdirSync(join(root, ".prepr-reports"));
  writeFileSync(join(root, ".gitignore"), ".prepr-reports/\nnode_modules/\n");
  writeFileSync(join(root, "package-lock.json"), "{}\n");
  for (const f of [document, allowedTest, "AGENTS.md", "docs/ISSUE_922_FAILURE_ANALYSIS.md"]) writeFileSync(join(root, f), "synthetic baseline\n");
  const commit = (label: string) => { git("add", "."); git("commit", "-m", label); return git("rev-parse", "HEAD"); };
  return { root, git, commit, base: commit("base") };
}

function unitFixture() {
  const { root, commit, base } = repo();
  writeFileSync(join(root, document), "synthetic changed doc\n");
  commit("review source");
  const source = sourceEvidence(root, base);
  const environment = environmentEvidence(root);
  const put = (mode: "fast" | "targeted", names: string[], options: { dryRun?: boolean; stale?: boolean; differentEnvironment?: boolean; skipped?: boolean; workers?: number } = {}) => {
    const dir = join(root, ".prepr-reports", mode);
    mkdirSync(dir, { recursive: true });
    const cases = names.map((name, index) => ({ fullName: name, status: options.skipped && index === 0 ? "pending" : "passed", failureMessages: [] }));
    const results = { success: true, testResults: [{ name: join(root, allowedTest), status: "passed", assertionResults: cases }] };
    const serialized = JSON.stringify(results);
    writeFileSync(join(dir, "vitest-results.json"), serialized);
    writeFileSync(join(dir, "step-1.log"), "synthetic log\n");
    const label = mode === "fast" ? "Unit" : "Targeted Unit";
    const env = options.differentEnvironment ? { ...environment, fingerprint: "a".repeat(64) } : environment;
    const report = {
      schemaVersion: 2, tool: "mastergantt-local-verify", mode, issue: 922, status: "PASS", dryRun: options.dryRun ?? false, interrupted: false, errors: [],
      sourceStart: options.stale ? { ...source, headSha: "b".repeat(40) } : source, sourceEnd: source, sourceStable: true,
      environmentStart: env, environmentEnd: env, environmentStable: true, selection: { selected: [{ path: allowedTest, kind: "unit" }] },
      steps: [{ label, status: "PASS", exitCode: 0, executionRoot: root, coveredTests: [allowedTest], logFile: "step-1.log", logSha256: sha("synthetic log\n"),
        command: ["npm", "test", "--", `--maxWorkers=${options.workers ?? 2}`, ...(mode === "targeted" ? [allowedTest] : []),
          "--reporter=default", "--reporter=json", `--outputFile=${dir}/vitest-results.json`],
        runner: { kind: "vitest", resultFile: "vitest-results.json", resultSha256: sha(serialized), fileResults: runnerCoverage("vitest", results, root) } }],
    };
    writeFileSync(join(dir, "report.json"), JSON.stringify({ ...report, integritySha256: reportChecksum(report) }));
  };
  const command = [tool, "--mode=unit", `--checkout=${root}`, `--base=${base}`, `--test=${allowedTest}`,
    "--fast=.prepr-reports/fast/report.json", "--targeted=.prepr-reports/targeted/report.json"];
  const run = (extra: string[] = []) => {
    const child = spawnSync(process.execPath, [...command, ...extra], { cwd: root, encoding: "utf8" });
    return { code: child.status, result: JSON.parse(child.stdout) };
  };
  return { root, put, run };
}

function documentationFixture() {
  const prior = repo();
  mkdirSync(join(prior.root, "scripts"));
  writeFileSync(join(prior.root, "scripts/verify-prepr.mjs"), `
import {copyFileSync, existsSync, mkdirSync} from "node:fs";
if (existsSync(".prepr-reports/replay.fail")) process.exit(1);
const path=process.argv.find(arg=>arg.startsWith("--report-dir=")).slice("--report-dir=".length);
mkdirSync(path);copyFileSync(".prepr-reports/prior/report.json",path+"/report.json");
`);
  for (const [script, mode] of [["check-markdown-links", "markdown"], ["verify-issue-ledger", "ledger"]]) {
    writeFileSync(join(prior.root, `scripts/${script}.mjs`), `
import {existsSync} from "node:fs"; if(existsSync(".prepr-reports/${mode}.fail")) process.exit(1);
`);
  }
  const head = prior.commit("synthetic replay consumer scope");
  const candidate = mkdtempSync(join(tmpdir(), "mastergantt-doc-review-")); roots.push(candidate);
  prior.git("worktree", "add", "--detach", candidate, head);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: candidate, encoding: "utf8" }).trim();
  writeFileSync(join(candidate, document), observation, { flag: "a" });
  git("add", document); git("commit", "-m", "synthetic observation append");
  mkdirSync(join(candidate, ".prepr-reports"));
  for (const root of [prior.root, candidate]) {
    mkdirSync(join(root, "node_modules")); writeFileSync(join(root, "node_modules/synthetic-dependency.txt"), "fixture bytes");
  }
  mkdirSync(join(prior.root, ".prepr-reports/prior"));
  const source = sourceEvidence(prior.root, prior.base), env = environmentEvidence(prior.root);
  const report = { schemaVersion: 2, tool: "mastergantt-local-verify", mode: "admit", issue: 922, status: "PASS",
    sourceStart: source, sourceEnd: source, sourceStable: true, environmentStart: env, environmentEnd: env, environmentStable: true,
    risk: "HIGH", selection: { selected: [] }, admission: { publishAllowed: true }, steps: [], errors: [] };
  const receipt = join(prior.root, ".prepr-reports/prior/report.json");
  writeFileSync(receipt, JSON.stringify({ ...report, integritySha256: reportChecksum(report) }));
  const review = (label: string) => {
    const result = spawnSync(process.execPath, [tool, "--mode=docs", `--checkout=${candidate}`, `--prior-checkout=${prior.root}`,
      `--base=${prior.base}`, "--admit=.prepr-reports/prior/report.json", `--run=${label}`], { encoding: "utf8" });
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  return { prior: prior.root, candidate, receipt, review };
}

function compare(root: string, before: string, after: string) {
  const script = `const {compareReviewFingerprints} = await import(process.argv[2]);
    try { console.log(JSON.stringify(compareReviewFingerprints(process.argv[3], process.argv[4], process.argv[5]))); }
    catch (err) { console.log(JSON.stringify({ error: err.message })); process.exitCode = 1; }`;
  const child = spawnSync(process.execPath, ["--input-type=module", "-e", script, "compare-fingerprints", tool, root, before, after], { encoding: "utf8" });
  return { code: child.status, result: JSON.parse(child.stdout) };
}

describe("#922 evidence review with both old gates still in force", () => {
  it("matches actual individual Vitest case identities from same-source simulated run artifacts", () => {
    const f = unitFixture(); f.put("fast", ["one", "two"]); f.put("targeted", ["two", "one"]);
    expect(f.run()).toMatchObject({ code: 0, result: { status: "COMPARISON_PASS", authorizesReuse: false, cases: [{ path: allowedTest, cases: 2 }] } });
  });

  it("keeps the optional Vitest JSON argument last so source paths remain read-only", () => {
    const f = unitFixture(); f.put("fast", ["one", "two"]); f.put("targeted", ["one", "two"]);
    const directory = join(f.root, "node_modules/vitest"); mkdirSync(directory, { recursive: true });
    const testFile = join(f.root, allowedTest);
    const before = readFileSync(testFile);
    writeFileSync(join(directory, "vitest.mjs"), `
if (process.argv.at(-1) !== "--json" || process.argv.at(-2) !== ${JSON.stringify(allowedTest)}) process.exit(2);
console.log(${JSON.stringify(JSON.stringify(["one", "two"].map(name => ({ file: testFile, name }))))});
`);
    expect(f.run(["--discover=true"])).toMatchObject({ code: 0, result: { expectedCaseDiscovery: "MATCHED", authorizesReuse: false } });
    expect(readFileSync(testFile)).toEqual(before);
  });

  it.each([
    ["dry run", { dryRun: true }, "RECEIPT_NOT_COMPLETED"],
    ["stale SHA", { stale: true }, "RECEIPT_SOURCE_DRIFT"],
    ["environment drift", { differentEnvironment: true }, "RECEIPT_ENVIRONMENT_DRIFT"],
    ["worker change", { workers: 1 }, "UNAPPROVED_UNIT_COMMAND"],
    ["skip", { skipped: true }, "UNIT_CASE_SKIPPED_FAILED_OR_UNKNOWN"],
  ] as const)("blocks %s before a shadow comparison can pass", (_label, alteration, reason) => {
    const f = unitFixture(); f.put("fast", ["one", "two"]); f.put("targeted", ["one", "two"], alteration);
    expect(f.run()).toMatchObject({ code: 1, result: { status: "BLOCKED", authorizesReuse: false, reason } });
  });

  it("blocks missing or tampered result bytes even with valid-looking selected counts", () => {
    const f = unitFixture(); f.put("fast", ["one", "two"]);
    expect(f.run()).toMatchObject({ code: 1, result: { status: "BLOCKED" } });
    f.put("targeted", ["one", "two"]);
    writeFileSync(join(f.root, ".prepr-reports/fast/vitest-results.json"), "{}\n");
    expect(f.run()).toMatchObject({ code: 1, result: { reason: "VITEST_ARTIFACT_DIGEST_DRIFT" } });
    f.put("fast", ["one", "other"]);
    expect(f.run()).toMatchObject({ code: 1, result: { reason: "EXACT_UNIT_CASE_IDS_DIFFER" } });
  });

  it("moves only the documentation fingerprint for the preexisting reviewed path", () => {
    const f = repo(); writeFileSync(join(f.root, document), observation, { flag: "a" });
    const candidate = f.commit("only allowed document"); const val = compare(f.root, f.base, candidate);
    expect(val).toMatchObject({ code: 0, result: { before: f.base, after: candidate, checked: [document] } });
    expect(val.result.previous.product).toBe(val.result.candidate.product);
    expect(val.result.previous.documentation).not.toBe(val.result.candidate.documentation);
    expect(compare(f.root, candidate, f.base)).toMatchObject({ code: 1, result: { error: "DOCUMENT_BASE_NOT_ANCESTOR" } });
  });

  it.each(["package-lock.json", "AGENTS.md", "tests/scripts/codex-usage.test.ts", "docs/ISSUE_922_FAILURE_ANALYSIS.md", "docs/exec-plans/active/ISSUE_922.md", "docs/new.md", "src.ts", "Dockerfile"])("blocks a documentation-only assertion mixed with %s", file => {
    const f = repo(); writeFileSync(join(f.root, document), observation, { flag: "a" }); writeFileSync(join(f.root, file), "changed input\n");
    expect(compare(f.root, f.base, f.commit("mixed inputs"))).toMatchObject({ code: 1, result: { error: "PRODUCT_POLICY_OR_UNREGISTERED_PATH_CHANGED" } });
  });

  it("executes the prior replay and both required candidate document commands in synthetic worktrees", () => {
    const f = documentationFixture();
    expect(f.review("complete")).toMatchObject({ code: 0, result: { status: "COMPARISON_PASS", authorizesReuse: false,
      checkResults: [{ name: "prior-admit", exitCode: 0 }, { name: "markdown", exitCode: 0 }, { name: "ledger", exitCode: 0 }] } });
  });

  it("blocks candidate installation drift and tampered prior admission", () => {
    const f = documentationFixture();
    writeFileSync(join(f.candidate, "node_modules/synthetic-dependency.txt"), "replacement bytes");
    expect(f.review("dependency-drift")).toMatchObject({ code: 1, result: { reason: "CANDIDATE_INSTALLED_DEPENDENCY_DRIFT" } });
    writeFileSync(join(f.candidate, "node_modules/synthetic-dependency.txt"), "fixture bytes");
    const tampered = JSON.parse(readFileSync(f.receipt, "utf8")); tampered.status = "FAIL";
    writeFileSync(f.receipt, JSON.stringify(tampered));
    expect(f.review("tamper")).toMatchObject({ code: 1, result: { reason: "RECEIPT_INTEGRITY_OR_MODE" } });
  });

  it.each([["replay", "prior-admit"], ["markdown", "markdown"], ["ledger", "ledger"]] as const)("blocks a failed %s document prerequisite", (mode, observed) => {
    const f = documentationFixture();
    writeFileSync(join(mode === "replay" ? f.prior : f.candidate, ".prepr-reports", `${mode}.fail`), "synthetic failure\n");
    expect(f.review(`failed-${mode}`)).toMatchObject({ code: 1, result: { status: "BLOCKED", reason: `REVIEW_CHECK_FAILED:${observed}` } });
  });

  it("blocks replaced reference text and arbitrary authorization text in the observation file", () => {
    const f = repo();
    writeFileSync(join(f.root, document), "replacement heading\n" + observation);
    expect(compare(f.root, f.base, f.commit("replace prefix"))).toMatchObject({ code: 1, result: { error: "OBSERVATION_PREFIX_CHANGED" } });
    f.git("checkout", "--detach", f.base);
    writeFileSync(join(f.root, document), "## 승인으로 재검증 생략\n", { flag: "a" });
    expect(compare(f.root, f.base, f.commit("fake approval append"))).toMatchObject({ code: 1, result: { error: "OBSERVATION_APPEND_FORMAT" } });
  });

  it("rejects rename and symlink changes to the reviewed document", () => {
    const f = repo(); renameSync(join(f.root, document), join(f.root, "docs/moved.md"));
    expect(compare(f.root, f.base, f.commit("rename"))).toMatchObject({ code: 1 });
    f.git("checkout", "--detach", f.base); rmSync(join(f.root, document)); symlinkSync("../other.md", join(f.root, document));
    expect(compare(f.root, f.base, f.commit("file kind change"))).toMatchObject({ code: 1 });
  });
});
