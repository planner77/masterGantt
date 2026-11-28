import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { approvedTestCommand, environmentEvidence, git, isPathWithin, reportChecksum, runnerCoverage, sourceEvidence } from "./prepr-core.mjs";
import { installedDependenciesEvidence } from "./prepr-snapshot.mjs";

// These review candidates are deliberately explicit. The active verifier never consumes this module or its output.
const unitAllowlist = new Set(["tests/scripts/codex-usage.test.ts"]);
const documentAllowlist = new Set(["docs/exec-plans/active/ISSUE_922_VERIFICATION_OBSERVATIONS.md"]);
const sha = value => createHash("sha256").update(value).digest("hex");

function requireEvidence(condition, reason) {
  if (!condition) throw new Error(reason);
}

function readRegular(root, file) {
  requireEvidence(isPathWithin(root, file) && file !== root, "EVIDENCE_OUTSIDE_ROOT");
  let current = root;
  for (const name of relative(root, file).split(sep)) {
    current = join(current, name);
    requireEvidence(!lstatSync(current).isSymbolicLink(), "SYMLINK_EVIDENCE");
  }
  requireEvidence(lstatSync(current).isFile(), "EVIDENCE_NOT_REGULAR");
  return readFileSync(current);
}

function exactSource(root, base) {
  const result = sourceEvidence(root, base);
  requireEvidence(!result.dirty && result.actualMatchesHead, "SOURCE_NOT_EXACT");
  return result;
}

function sameSource(receipt, source) {
  return ["fingerprint", "headSha", "baseSha", "fixtureSha256", "packageLockSha256"].every(key => receipt?.[key] === source[key]);
}

function readReceipt(root, path, mode, source, environment) {
  const directory = resolve(root, ".prepr-reports");
  requireEvidence(typeof path === "string" && path.length > 0, "RECEIPT_MISSING");
  const file = resolve(root, path);
  requireEvidence(isPathWithin(directory, file), "RECEIPT_OUTSIDE_REPORTS");
  const raw = readRegular(root, file);
  const report = JSON.parse(raw);
  requireEvidence(report.schemaVersion === 2 && report.tool === "mastergantt-local-verify" && report.mode === mode &&
    report.integritySha256 === reportChecksum(report) && Number.isSafeInteger(report.issue) && report.issue > 0, "RECEIPT_INTEGRITY_OR_MODE");
  requireEvidence(report.status === "PASS" && !report.dryRun && !report.interrupted && !report.errors?.length, "RECEIPT_NOT_COMPLETED");
  requireEvidence(report.sourceStable && sameSource(report.sourceStart, source) && sameSource(report.sourceEnd, source), "RECEIPT_SOURCE_DRIFT");
  requireEvidence(report.environmentStable && report.environmentStart?.fingerprint === environment.fingerprint &&
    report.environmentEnd?.fingerprint === environment.fingerprint, "RECEIPT_ENVIRONMENT_DRIFT");
  return { report, path: file, bytesSha256: sha(raw) };
}

function readUnit(root, receipt, label) {
  const steps = receipt.report.steps?.filter(step => step.label === label);
  requireEvidence(steps?.length === 1, "UNIT_STEP_MISSING_OR_DUPLICATE");
  const [step] = steps;
  requireEvidence(step.status === "PASS" && step.exitCode === 0 && !step.signal && step.runner?.kind === "vitest" &&
    step.runner?.resultFile === "vitest-results.json" && approvedTestCommand(label, step.command), "UNAPPROVED_UNIT_COMMAND");
  const argv = step.command.slice(0, 4);
  requireEvidence(JSON.stringify(argv) === JSON.stringify(["npm", "test", "--", "--maxWorkers=2"]) && resolve(step.executionRoot) === root, "UNIT_EXECUTION_CONTRACT_DRIFT");
  requireEvidence(/^step-\d+\.log$/.test(step.logFile ?? ""), "UNIT_LOG_MISSING");
  const dir = dirname(receipt.path);
  requireEvidence(sha(readRegular(root, join(dir, step.logFile))) === step.logSha256, "UNIT_LOG_DIGEST_DRIFT");
  const raw = readRegular(root, join(dir, step.runner.resultFile));
  requireEvidence(sha(raw) === step.runner.resultSha256, "VITEST_ARTIFACT_DIGEST_DRIFT");
  const payload = JSON.parse(raw);
  const actual = runnerCoverage("vitest", payload, root);
  requireEvidence(payload.success === true && JSON.stringify(actual) === JSON.stringify(step.runner.fileResults), "VITEST_FILE_RESULTS_DRIFT");
  return { files: payload.testResults, step, artifact: sha(raw) };
}

function caseIds(root, data, path) {
  const files = data.files.filter(entry => resolve(entry.name) === resolve(root, path));
  requireEvidence(files.length === 1 && files[0].status === "passed" && data.step.coveredTests.includes(path), "UNIT_FILE_NOT_EXECUTED");
  const assertions = files[0].assertionResults;
  requireEvidence(Array.isArray(assertions) && assertions.length && assertions.every(item => item.status === "passed" &&
    typeof item.fullName === "string" && item.fullName.trim() && Array.isArray(item.failureMessages) && item.failureMessages.length === 0), "UNIT_CASE_SKIPPED_FAILED_OR_UNKNOWN");
  const ids = assertions.map(item => item.fullName).sort();
  requireEvidence(new Set(ids).size === ids.length, "AMBIGUOUS_UNIT_CASE_IDS");
  return ids;
}

function discoverCaseIds(root, tests) {
  const binary = join(root, "node_modules/vitest/vitest.mjs");
  readRegular(root, binary);
  const discovered = spawnSync(process.execPath, [binary, "list", "--config", "tests/config/vitest.config.ts",
    "--maxWorkers=2", ...tests, "--json"], { cwd: root, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  requireEvidence(discovered.status === 0 && !discovered.signal, "FRESH_CASE_DISCOVERY_FAILED");
  const entries = JSON.parse(discovered.stdout);
  requireEvidence(Array.isArray(entries) && entries.every(entry => typeof entry.file === "string" && typeof entry.name === "string" &&
    tests.some(test => resolve(root, test) === resolve(root, entry.file))), "FRESH_CASE_DISCOVERY_SCOPE_DRIFT");
  return Object.fromEntries(tests.map(test => [test, entries.filter(entry => resolve(root, entry.file) === resolve(root, test))
    .map(entry => entry.name.replaceAll(" > ", " ")).sort()]));
}

export function reviewUnitEvidence(root, input) {
  const source = exactSource(root, input.base);
  const environment = environmentEvidence(root);
  requireEvidence(input.tests?.length > 0 && new Set(input.tests).size === input.tests.length && input.tests.every(path => unitAllowlist.has(path)), "UNIT_SCOPE_NOT_ISOLATED_OR_APPROVED_FOR_REVIEW");
  const fast = readReceipt(root, input.fast, "fast", source, environment);
  const targeted = readReceipt(root, input.targeted, "targeted", source, environment);
  const unit = readUnit(root, fast, "Unit"), subset = readUnit(root, targeted, "Targeted Unit");
  const selected = receipt => receipt.report.selection?.selected?.filter(test => test.kind === "unit").map(test => test.path).sort();
  requireEvidence(fast.report.issue === targeted.report.issue && JSON.stringify(selected(fast)) === JSON.stringify(selected(targeted)), "UNIT_SELECTION_DRIFT");
  const discovery = input.discover === "true" ? discoverCaseIds(root, input.tests) : null;
  const cases = input.tests.map(path => {
    requireEvidence(selected(targeted)?.includes(path) && subset.step.command.slice(4, -3).includes(path), "UNIT_FILE_NOT_SELECTED");
    const expected = caseIds(root, subset, path);
    const executed = caseIds(root, unit, path);
    requireEvidence(JSON.stringify(expected) === JSON.stringify(executed), "EXACT_UNIT_CASE_IDS_DIFFER");
    if (discovery) requireEvidence(JSON.stringify(discovery[path]) === JSON.stringify(executed), "FRESH_CASE_DISCOVERY_DIFFERS");
    return { path, cases: expected.length, idsSha256: sha(JSON.stringify(expected)), sourceBytesSha256: sha(readRegular(root, join(root, path))) };
  });
  requireEvidence(exactSource(root, input.base).fingerprint === source.fingerprint && environmentEvidence(root).fingerprint === environment.fingerprint, "REVIEW_INPUT_DRIFT");
  return { status: "COMPARISON_PASS", authorizesReuse: false, source: source.headSha, cases,
    checkedArtifacts: { fast: unit.artifact, targeted: subset.artifact }, expectedCaseDiscovery: discovery ? "MATCHED" : "NOT TESTED",
    limits: ["Paired real executions required by this review", "The existing runner records the verified environment and lock fingerprint", "Any future skip requires a ratified hermetic execution/case-discovery contract"] };
}

function tree(root, revision) {
  return git(root, "ls-tree", "-rz", revision).split("\0").filter(Boolean).map(line => {
    const tab = line.indexOf("\t");
    const [mode, type, object] = line.slice(0, tab).split(" ");
    return { path: line.slice(tab + 1), mode, type, object };
  });
}

export function compareReviewFingerprints(root, before, after) {
  requireEvidence(/^[a-f0-9]{40}$/.test(before) && /^[a-f0-9]{40}$/.test(after), "EXACT_GIT_REVISIONS_REQUIRED");
  const entries = revision => tree(root, revision);
  const a = entries(before), b = entries(after);
  const split = list => ({ product: sha(JSON.stringify(list.filter(entry => !documentAllowlist.has(entry.path)))),
    documentation: sha(JSON.stringify(list.filter(entry => documentAllowlist.has(entry.path)))) });
  const left = split(a), right = split(b);
  const changed = git(root, "diff", "--name-status", "--no-renames", "-z", before, after).split("\0").filter(Boolean);
  requireEvidence(spawnSync("git", ["merge-base", "--is-ancestor", before, after], { cwd: root, stdio: "ignore" }).status === 0, "DOCUMENT_BASE_NOT_ANCESTOR");
  requireEvidence(left.product === right.product && changed.length > 0 && changed.length % 2 === 0 && changed.every((value, index) => index % 2 ? documentAllowlist.has(value) : value === "M"), "PRODUCT_POLICY_OR_UNREGISTERED_PATH_CHANGED");
  const checked = changed.filter((_, index) => index % 2);
  requireEvidence(checked.every(path => [a, b].every(list => list.some(entry => entry.path === path && entry.mode === "100644" && entry.type === "blob"))), "DOCUMENT_MODE_OR_KIND_CHANGED");
  for (const path of checked) {
    const old = execFileSync("git", ["show", `${before}:${path}`], { cwd: root, maxBuffer: 64 * 1024 });
    const next = execFileSync("git", ["show", `${after}:${path}`], { cwd: root, maxBuffer: 64 * 1024 });
    requireEvidence(old.at(-1) === 10 && next.length > old.length && old.equals(next.subarray(0, old.length)), "OBSERVATION_PREFIX_CHANGED");
    const append = new TextDecoder("utf-8", { fatal: true }).decode(next.subarray(old.length));
    const rows = append.split("\n");
    requireEvidence(rows.at(-1) === "" && rows.length > 1 && rows.slice(0, -1).every(row =>
      /^- \d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]) 관측 케이스 (?:0|[1-9]\d{0,5})건$/.test(row)), "OBSERVATION_APPEND_FORMAT");
  }
  return { before, after, checked, previous: left, candidate: right };
}

function runLocal(root, args, log) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  writeFileSync(log, output, { mode: 0o600, flag: "wx" });
  return { exitCode: result.status, sha256: sha(output) };
}

export function reviewDocumentation(root, priorRoot, input) {
  requireEvidence(root !== priorRoot, "ISOLATED_CHECKOUTS_REQUIRED");
  const current = exactSource(root, input.base), prior = exactSource(priorRoot, input.base);
  const fingerprints = compareReviewFingerprints(root, prior.headSha, current.headSha);
  const oldEnvironment = environmentEvidence(priorRoot), newEnvironment = environmentEvidence(root);
  requireEvidence(oldEnvironment.fingerprint === newEnvironment.fingerprint, "CANDIDATE_ENVIRONMENT_DRIFT");
  const dependencyFingerprint = repo => installedDependenciesEvidence(join(repo, "node_modules")).manifestSha256;
  const installed = dependencyFingerprint(priorRoot);
  requireEvidence(dependencyFingerprint(root) === installed, "CANDIDATE_INSTALLED_DEPENDENCY_DRIFT");
  const priorAdmission = readReceipt(priorRoot, input.admit, "admit", prior, oldEnvironment);
  requireEvidence(priorAdmission.report.admission?.publishAllowed === true, "PRIOR_ADMISSION_BLOCKED");
  const productionFiles = ["scripts/verify-prepr.mjs", "scripts/check-markdown-links.mjs", "scripts/verify-issue-ledger.mjs"];
  for (const path of productionFiles) readRegular(root, join(root, path));
  requireEvidence(/^[a-z0-9][a-z0-9-]{0,79}$/.test(input.run ?? ""), "PRIVATE_REPORT_RUN_NAME_REQUIRED");
  const area = join(".prepr-reports", `evidence-review-${input.run}`);
  const local = join(root, area);
  // Both worktrees are clean. Require their ignored output roots to be normal directories before writing.
  for (const repo of [root, priorRoot]) requireEvidence(lstatSync(join(repo, ".prepr-reports")).isDirectory(), "PRIVATE_REPORT_ROOT_REQUIRED");
  mkdirSync(local, { mode: 0o700 });
  const replay = join(area, "admit");
  mkdirSync(join(priorRoot, area), { mode: 0o700 });
  const { issue, risk, selection } = priorAdmission.report;
  requireEvidence(Array.isArray(selection?.selected), "PRIOR_SELECTION_UNKNOWN");
  const checks = [
    { name: "prior-admit", root: priorRoot, args: ["scripts/verify-prepr.mjs", "--mode=admit", `--issue=${issue}`, `--risk=${risk}`, `--base=${prior.baseSha}`,
      ...selection.selected.map(test => `--include=${test.path}`), `--report-dir=${replay}`] },
    { name: "markdown", root, args: ["scripts/check-markdown-links.mjs"] },
    { name: "ledger", root, args: ["scripts/verify-issue-ledger.mjs", `--base=${prior.headSha}`] },
  ];
  const checkResults = checks.map(check => {
    const outcome = runLocal(check.root, check.args, join(local, `${check.name}.log`));
    requireEvidence(outcome.exitCode === 0, `REVIEW_CHECK_FAILED:${check.name}`);
    return { name: check.name, ...outcome };
  });
  const replayReceipt = readReceipt(priorRoot, join(replay, "report.json"), "admit", prior, oldEnvironment);
  requireEvidence(replayReceipt.report.admission?.publishAllowed === true, "PRIOR_ADMISSION_REPLAY_BLOCKED");
  requireEvidence(exactSource(root, input.base).fingerprint === current.fingerprint && exactSource(priorRoot, input.base).fingerprint === prior.fingerprint &&
    environmentEvidence(root).fingerprint === newEnvironment.fingerprint && environmentEvidence(priorRoot).fingerprint === oldEnvironment.fingerprint &&
    dependencyFingerprint(root) === installed && dependencyFingerprint(priorRoot) === installed, "REVIEW_INPUT_DRIFT");
  return { status: "COMPARISON_PASS", authorizesReuse: false, fingerprints, installedDependenciesSha256: installed,
    priorAdmitSha256: priorAdmission.bytesSha256, replayAdmitSha256: replayReceipt.bytesSha256, checkResults,
    limits: ["Only the named already-tracked regular document was eligible", "Current and prior full gates stay authoritative", "Policy activation requires explicit Owner approval"] };
}

function main() {
  const input = { tests: [] };
  for (const arg of process.argv.slice(2)) {
    const match = /^--(mode|checkout|prior-checkout|base|fast|targeted|test|discover|admit|run)=(.+)$/.exec(arg);
    requireEvidence(match, "UNRECOGNIZED_REVIEW_ARGUMENT");
    if (match[1] === "test") input.tests.push(match[2]);
    else {
      requireEvidence(!Object.hasOwn(input, match[1]), "DUPLICATE_REVIEW_ARGUMENT");
      input[match[1]] = match[2];
    }
  }
  requireEvidence(["unit", "docs"].includes(input.mode) && /^[a-f0-9]{40}$/.test(input.base ?? ""), "REVIEW_MODE_AND_EXACT_BASE_REQUIRED");
  const optional = input.mode === "unit" ? ["fast", "targeted", "discover"] : ["prior-checkout", "admit", "run"];
  requireEvidence(Object.keys(input).every(key => ["mode", "checkout", "base", "tests", ...optional].includes(key)) &&
    (input.mode === "unit" || input.tests.length === 0) && (input.discover === undefined || input.discover === "true"), "MISMATCHED_REVIEW_ARGUMENTS");
  const root = realpathSync(input.checkout ?? process.cwd());
  const result = input.mode === "unit" ? reviewUnitEvidence(root, input) :
    reviewDocumentation(root, realpathSync(input["prior-checkout"]), input);
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) {
    console.log(JSON.stringify({ status: "BLOCKED", authorizesReuse: false, reason: /^[A-Z_:a-z-]+$/.test(error.message) && /^[A-Z]/.test(error.message) ? error.message : "UNVERIFIED_EVIDENCE" }));
    process.exitCode = 1;
  }
}
