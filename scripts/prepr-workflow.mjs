import { createHash } from "node:crypto";
import { closeSync, existsSync, lstatSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { publicationRequirements, reportChecksum } from "./prepr-core.mjs";

export function regressionReferences(root, { issue, changed, selected, keywords }) {
  const index = JSON.parse(readFileSync(join(root, "docs/REGRESSION_INDEX.json"), "utf8"));
  if (index.schemaVersion !== 1 || !Array.isArray(index.failures)) throw new Error("BLOCKED: 회귀 인덱스 schema가 다릅니다.");
  const sources = new Set([...changed, ...selected.map(test => test.path)]);
  const needles = keywords.map(value => value.toLowerCase());
  const matches = index.failures.map(entry => {
    const related = entry.issue === issue || entry.relatedIssues.includes(issue);
    const direct = entry.tests.filter(test => sources.has(test.path));
    const terms = [entry.id, entry.domain, entry.layer, ...entry.keywords].map(value => value.toLowerCase());
    const matched = needles.filter(needle => terms.some(term => term.includes(needle)));
    return { entry, score: Number(related) * 4 + direct.length * 2 + matched.length };
  }).filter(match => match.score > 0).sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return matches.slice(0, 12).map(({ entry }) => {
    const expected = `docs/ISSUE_${entry.issue}_FAILURE_ANALYSIS.md`;
    if (entry.ledger !== expected || !/^F[A-Z0-9-]+$/.test(entry.id)) throw new Error("BLOCKED: 회귀 인덱스 원장 참조가 유효하지 않습니다.");
    const text = readFileSync(join(root, expected), "utf8").split(/\r?\n/);
    const line = text.findIndex(entryLine => new RegExp(`^#{2,6} ${entry.id}(?: |$)`).test(entryLine));
    if (line < 0) throw new Error("BLOCKED: 회귀 인덱스 Failure ID를 원장에서 찾을 수 없습니다.");
    return { id: entry.id, ledger: expected, line: line + 1, tests: entry.tests.filter(test => !test.historical).map(test => test.path) };
  });
}

function localFailureExcerpt(root, reportDir, stage, report) {
  const failed = report?.steps?.find(step => step.status !== "PASS");
  const file = /^step-\d+\.log$/.test(failed?.logFile ?? "") ? join(reportDir, stage, failed.logFile) : join(reportDir, `${stage}.log`);
  if (!existsSync(file) || !lstatSync(file).isFile()) return [];
  const descriptor = openSync(file, "r");
  try {
    const bytes = Buffer.alloc(8192);
    const length = readSync(descriptor, bytes, 0, bytes.length, Math.max(0, lstatSync(file).size - bytes.length));
    return bytes.subarray(0, length).toString("utf8").split(/\r?\n/).filter(Boolean).slice(-12)
      .map(line => line.replaceAll(root, "<worktree>").slice(0, 400));
  } finally { closeSync(descriptor); }
}

export async function runWorkflow({ root, reportDir, options, result, prepare, verifyBoundary, launch }) {
  const path = relative(root, reportDir);
  const { sourceStart: source, environmentStart: environment, selection } = result;
  const required = publicationRequirements(source, selection);
  const plan = [
    { mode: "fast", required: true }, { mode: "targeted", required: required.tests.length > 0 },
    { mode: "docker", required: required.docker }, { mode: "admit", required: true },
  ];
  result.workflow = {
    stages: plan.map(stage => ({ ...stage, status: stage.required ? "NOT TESTED" : "N/A", exitCode: null })),
    regressions: regressionReferences(root, { issue: options.issue, changed: source.changed, selected: selection.selected, keywords: options.keywords }),
    firstFailure: null,
  };
  await prepare();
  if (options.dryRun) return;
  const flags = [`--base=${source.baseSha}`, `--issue=${options.issue}`, `--risk=${selection.risk}`, ...options.includes.map(test => `--include=${test}`)];
  const receipts = [];
  for (const stage of result.workflow.stages) {
    if (!stage.required) continue;
    verifyBoundary();
    stage.command = [process.execPath, "scripts/verify-prepr.mjs", `--mode=${stage.mode}`, ...flags, `--report-dir=${path}/${stage.mode}`];
    if (stage.mode === "admit") stage.command.push(...receipts.map(report => `--reports=${report}`));
    const outcome = await launch(stage.command, join(reportDir, `${stage.mode}.log`));
    const reportFile = join(path, stage.mode, "report.json");
    const target = resolve(root, reportFile);
    let report = null;
    if (existsSync(target) && lstatSync(target).isFile() && !lstatSync(resolve(target, "..")).isSymbolicLink()) {
      try { report = JSON.parse(readFileSync(target, "utf8")); } catch { /* invalid evidence remains unverified */ }
    }
    const trusted = report?.schemaVersion === 2 && report?.tool === "mastergantt-local-verify" &&
      report.mode === stage.mode && report.issue === options.issue && Array.isArray(report.steps) && report.integritySha256 === reportChecksum(report) &&
      report.sourceStart?.fingerprint === source.fingerprint && report.environmentStart?.fingerprint === environment.fingerprint;
    const success = trusted && report.status === "PASS" && outcome.code === 0 && !outcome.signal &&
      report.sourceStable && report.environmentStable && (stage.mode !== "admit" || report.admission?.publishAllowed === true);
    stage.status = success ? "PASS" : trusted && report.status === "FAIL" && !report.interrupted && !outcome.signal ? "FAIL" : "BLOCKED";
    stage.interrupted = Boolean(outcome.signal || report?.interrupted);
    stage.exitCode = outcome.code;
    stage.signal = outcome.signal;
    stage.receipt = trusted ? reportFile : null;
    stage.steps = trusted ? report.steps.map(step => ({ label: step.label, status: step.status, caseCount: step.caseCount, durationMs: step.durationMs })) : [];
    if (!success) {
      const excerpt = localFailureExcerpt(root, reportDir, stage.mode, trusted ? report : null);
      const excerptFile = join(path, "FIRST_FAILURE.txt");
      writeFileSync(resolve(root, excerptFile), excerpt.join("\n") + "\n", { mode: 0o600 });
      const label = stage.steps.find(step => step.status !== "PASS")?.label ?? "report/source";
      const reason = trusted ? (report.errors?.[0] ?? label) : "UNVERIFIED_CHILD_REPORT";
      const signature = excerpt.find(line => /Error:|Assertion|FAIL\b|BLOCKED:/i.test(line)) ?? reason;
      const fingerprint = createHash("sha256").update(JSON.stringify([stage.mode, label, stage.status, outcome.code, outcome.signal,
        signature.replace(/\b[0-9a-f]{8}-[0-9a-f-]{27}\b/gi, "<id>").replace(/\b\d+(?:\.\d+)?(?:ms|s)\b/g, "<time>")])).digest("hex");
      result.workflow.firstFailure = { mode: stage.mode, label, fingerprint, excerptFile };
      result.status = stage.status;
      result.errors.push(`Workflow ${stage.mode} ${stage.status}. ${stage.receipt ?? "UNKNOWN receipt"}`);
      return;
    }
    receipts.push(reportFile);
  }
  verifyBoundary();
  result.status = "PASS";
}
