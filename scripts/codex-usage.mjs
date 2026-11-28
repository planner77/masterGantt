import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { reportChecksum } from "./prepr-core.mjs";

const fields = ["input_tokens", "cached_input_tokens", "output_tokens", "reasoning_output_tokens"];
const statuses = new Set(["PASS", "FAIL", "BLOCKED", "NOT TESTED"]);
const safeId = (value) => typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const safeSha = (value) => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const comparable = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
const matches = (a, b) => a && b && fields.every((key) => a[key] === b[key]);
const zero = () => Object.fromEntries(fields.map((field) => [field, 0]));
const total = ({ input_tokens, output_tokens }) => input_tokens + output_tokens;

function counters(value) {
  if (!value || !fields.every((key) => count(value[key]))) return null;
  if (value.cached_input_tokens > value.input_tokens || value.reasoning_output_tokens > value.output_tokens || !count(total(value))) return null;
  if (value.total_tokens !== undefined && value.total_tokens !== total(value)) return null;
  return Object.fromEntries(fields.map((field) => [field, value[field]]));
}

function combine(left, right, sign = 1) {
  return counters(Object.fromEntries(fields.map((field) => [field, left[field] + sign * right[field]])));
}

const withTotal = (usage) => usage && { ...usage, total_tokens: total(usage) };
const recordedModel = (value) => /^(?:gpt-[0-9](?:\.[0-9]+)?(?:-(?:sol|astra|terra|luna|codex|mini|nano|pro)){0,2}|o[1-9](?:-mini)?)$/.test(value ?? "") ? value : null;
const recordedEffort = (value) => ["none", "minimal", "low", "medium", "high", "xhigh", "max", "ultra"].includes(value) ? value : null;

function readRollout(events) {
  const metadata = events[0]?.type === "session_meta" ? events[0].payload : null;
  const child = metadata?.source?.subagent?.thread_spawn;
  const thread = {
    id: metadata?.id,
    session: metadata?.session_id ?? metadata?.id,
    parent: child?.parent_thread_id ?? null,
    cli: /^0\.\d+\.\d+$/.test(metadata?.cli_version ?? "") ? metadata.cli_version : null,
    source: safeSha(metadata?.git?.commit_hash) ? metadata.git.commit_hash : null,
    issues: new Set(), turns: [], completed: [], usage: null, spawnRequests: 0, steeringRequests: 0, collaborationMessages: 0,
  };
  if (!safeId(thread.id) || !safeId(thread.session) || !thread.cli || (metadata?.source?.subagent && !safeId(thread.parent))) thread.issues.add("ROLLOUT_IDENTITY_UNKNOWN");
  const ordinal = metadata?.subagent_history_start_ordinal ?? 0;
  const boundary = events[ordinal];
  if (ordinal !== 0 && (!safeId(thread.parent) || !count(ordinal) || boundary?.type !== "event_msg" ||
      !["thread_settings_applied", "task_started"].includes(boundary.payload?.type))) {
    thread.issues.add("INHERITED_HISTORY_UNVERIFIED");
    return thread;
  }
  // v2 child rollouts can contain a copy of the parent's context and metadata before this boundary.
  const owned = events.slice(ordinal || 1);
  if (owned.some((row) => row.type === "session_meta")) {
    thread.issues.add("ROLLOUT_IDENTITY_UNKNOWN");
    return thread;
  }
  let active = null;
  for (const { type, payload } of owned) {
    if (type === "turn_context" && active && payload.turn_id === active.id) {
      active.model = recordedModel(payload.model);
      active.effort = recordedEffort(payload.effort);
    }
    if (type === "response_item" && payload.type === "function_call") {
      if (payload.name === "spawn_agent") thread.spawnRequests++;
      if (["send_input", "steer_agent"].includes(payload.name)) thread.steeringRequests++;
      if (payload.name === "send_message") thread.collaborationMessages++;
      if (payload.name === "spawn_agents_on_csv") thread.issues.add("BULK_SPAWN_UNVERIFIED");
    }
    if (type !== "event_msg") continue;
    switch (payload.type) {
      case "task_started":
        if (active) active.status = "INCOMPLETE";
        active = { id: payload.turn_id, start: thread.usage ?? zero(), status: "INCOMPLETE", model: null, effort: null, durationMs: null, usage: null };
        thread.turns.push(active);
        break;
      case "token_count": {
        if (payload.info == null) break;
        const next = counters(payload.info.total_token_usage);
        const previous = thread.usage ?? zero();
        const delta = next && combine(next, previous, -1);
        if (!delta) {
          thread.issues.add("CUMULATIVE_COUNTER_INVALID");
          break;
        }
        if (matches(next, previous)) break;
        if (!matches(delta, counters(payload.info.last_token_usage)) || !active) thread.issues.add("DELTA_ATTRIBUTION_UNKNOWN");
        if (active) active.usage = combine(next, active.start, -1);
        thread.usage = next;
        break;
      }
      case "task_complete":
      case "turn_aborted":
        if (!active || !safeId(active.id) || payload.turn_id !== active.id) {
          thread.issues.add("TURN_BOUNDARY_UNKNOWN");
          break;
        }
        active.status = payload.type === "task_complete" ? "COMPLETED" : "INTERRUPTED";
        if (count(payload.duration_ms)) active.durationMs = payload.duration_ms;
        if (active.status === "COMPLETED") thread.completed.push(thread.usage);
        active = null;
        break;
    }
  }
  if (!thread.usage || !thread.turns.length) thread.issues.add("ROLLOUT_USAGE_MISSING");
  if (thread.turns.some((turn) => turn.status !== "COMPLETED" || !turn.usage)) thread.issues.add("TURN_USAGE_INCOMPLETE");
  return thread;
}

function readExec(events, run) {
  const starts = events.filter((event) => event.type === "thread.started");
  const completed = events.filter((event) => event.type === "turn.completed");
  const usage = counters(completed[0]?.usage);
  const id = starts[0]?.thread_id;
  return {
    id, usage,
    status: count(run.exitCode) && run.exitCode === 0 && starts.length === 1 && safeId(id) && completed.length === 1 && usage && total(usage) > 0 ? "COMPLETED" : "UNKNOWN",
    exitCode: Number.isSafeInteger(run.exitCode) ? run.exitCode : null,
    wallTimeMs: comparable(run.wallTimeMs) ? run.wallTimeMs : null,
  };
}

const reportModes = new Set(["fast", "targeted", "ci-like", "docker", "admit"]);
const runnerKinds = new Set(["vitest", "playwright"]);
const caseCounts = (source) => Object.fromEntries(["passed", "failed", "skipped"].map((key) => [key, count(source?.[key]) ? source[key] : null]));

function fileCases(runner) {
  if (!Array.isArray(runner?.fileResults)) return null;
  return runner.fileResults.map((file) => ({
    fileSha256: typeof file.path === "string" ? createHash("sha256").update(file.path).digest("hex") : null,
    counts: caseCounts(file),
  }));
}

function testRun(report, issue, source) {
  if (report?.schemaVersion !== 2 || report.tool !== "mastergantt-local-verify" || report.integritySha256 !== reportChecksum(report) ||
      !reportModes.has(report.mode) || report.issue !== issue ||
      !safeSha(source) || report.sourceStart?.headSha !== source || !Array.isArray(report.steps)) return { status: "UNKNOWN" };
  if (report.status === "PASS" && (report.dryRun || report.interrupted || !report.sourceStable || !report.environmentStable ||
      (report.mode === "admit" ? report.admission?.publishAllowed !== true : !report.steps.length ||
        report.steps.some(step => step.status !== "PASS" || step.exitCode !== 0)))) return { status: "UNKNOWN" };
  return {
    mode: report.mode,
    evidenceSha256: report.integritySha256,
    status: statuses.has(report.status) ? report.status : "UNKNOWN",
    dryRun: report.dryRun === true,
    sourceStable: report.sourceStable === true,
    environmentStable: report.environmentStable === true,
    interrupted: report.interrupted === true,
    steps: report.steps.map((step, index) => ({
      step: index + 1,
      runner: runnerKinds.has(step.runner?.kind) ? step.runner.kind : null,
      durationMs: count(step.durationMs) ? step.durationMs : null,
      exitCode: count(step.exitCode) ? step.exitCode : null,
      status: statuses.has(step.status) ? step.status : "UNKNOWN",
      counts: caseCounts(step.runner?.completion?.counts),
      files: fileCases(step.runner),
    })),
  };
}

function summarizeAttempt(attempt, issue, index, seen) {
  const threads = attempt.rollouts.map(readRollout);
  const roots = threads.filter((thread) => thread.parent === null);
  const root = roots[0];
  const issues = new Set(threads.flatMap((thread) => [...thread.issues]));
  const byId = new Map(threads.map((thread) => [thread.id, thread]));
  const exec = attempt.exec.map(({ events, ...run }) => readExec(events, run));
  const threadIds = new Set([...byId.keys(), ...exec.map((run) => run.id)].filter(safeId));
  const claimed = [...threadIds].some((id) => seen.has(id));
  threadIds.forEach((id) => seen.add(id));
  const duplicate = claimed || byId.size !== threads.length;
  if (duplicate) issues.add("DUPLICATE_THREAD");
  if (roots.length !== 1 || threads.some((thread) => {
    const visited = new Set();
    while (thread?.parent && !visited.has(thread.id)) {
      visited.add(thread.id);
      const parent = byId.get(thread.parent);
      if (parent?.session !== thread.session) return true;
      thread = parent;
    }
    return !thread || thread !== root || thread.parent !== null;
  })) issues.add("THREAD_FAMILY_UNKNOWN");
  if (threads.some((thread) => thread.source !== attempt.source)) issues.add("ROLLOUT_SOURCE_UNKNOWN");
  if (threads.some((thread) => threads.filter((child) => child.parent === thread.id).length !== thread.spawnRequests)) issues.add("CHILD_COVERAGE_UNKNOWN");

  let completedIndex = 0;
  for (const run of exec) {
    if (run.status !== "COMPLETED") {
      issues.add("EXEC_USAGE_INCOMPLETE");
      continue;
    }
    const matchIndex = root?.completed.findIndex((usage, i) => i >= completedIndex && matches(usage, run.usage));
    if (run.id !== root?.id || matchIndex === undefined || matchIndex < 0) issues.add("EXEC_AND_ROLLOUT_NOT_RECONCILED");
    else completedIndex = matchIndex + 1;
  }

  // Use either format for a thread, never both. Keep partial observations separate from complete totals.
  const observed = duplicate ? [] : threads.filter((thread) => safeId(thread.id) && thread.usage).map((thread) => thread.usage);
  if (!duplicate && !threads.length) {
    const latest = new Map();
    for (const run of exec.filter((run) => run.status === "COMPLETED")) {
      const previous = latest.get(run.id);
      if (previous && !combine(run.usage, previous, -1)) {
        issues.add("CUMULATIVE_COUNTER_INVALID");
        continue;
      }
      latest.set(run.id, run.usage);
    }
    observed.push(...latest.values());
  }
  const knownUsage = observed.length ? observed.reduce((sum, usage) => sum && combine(sum, usage), zero()) : null;
  if (!knownUsage) issues.add("USAGE_TOTAL_UNKNOWN");
  const sessionAliases = new Map();
  return {
    attempt: index + 1,
    source: attempt.source,
    validationSource: attempt.validationSource ?? attempt.source,
    coverage: issues.size ? knownUsage ? "PARTIAL" : "UNKNOWN" : "MEASURED",
    coverageIssues: [...issues],
    observedUsage: withTotal(knownUsage),
    wallTimeMs: comparable(attempt.wallTimeMs) ? attempt.wallTimeMs : null,
    reworkCount: count(attempt.reworkCount) ? attempt.reworkCount : null,
    operationalRegressionCount: count(attempt.operationalRegressionCount) ? attempt.operationalRegressionCount : null,
    observedChildThreads: threads.length ? threads.filter((thread) => thread.parent !== null).length : null,
    spawnRequests: threads.length ? threads.reduce((sum, thread) => sum + thread.spawnRequests, 0) : null,
    delegationRequests: threads.length ? threads.reduce((sum, thread) => sum + thread.spawnRequests + thread.steeringRequests, 0) : null,
    collaborationMessages: threads.length ? threads.reduce((sum, thread) => sum + thread.collaborationMessages, 0) : null,
    threads: threads.map((thread, i) => {
      if (!sessionAliases.has(thread.session)) sessionAliases.set(thread.session, sessionAliases.size + 1);
      return {
        thread: i + 1, session: safeId(thread.session) ? sessionAliases.get(thread.session) : null,
        parentThread: thread.parent ? threads.findIndex((candidate) => candidate.id === thread.parent) + 1 || null : null,
        cli: thread.cli, source: thread.source, observedUsage: withTotal(thread.usage),
        turns: thread.turns.map(({ model, effort, durationMs, status, usage }, i) => ({ turn: i + 1, model, effort, durationMs, status, observedUsage: withTotal(usage) })),
      };
    }),
    exec: exec.map(({ usage, status, exitCode, wallTimeMs }) => ({ status, exitCode, wallTimeMs, cumulativeUsage: withTotal(usage) })),
    testRuns: attempt.reports.map((report) => testRun(report, attempt.reportIssue ?? issue, attempt.validationSource ?? attempt.source)),
  };
}

async function main(path) {
  if (!path || process.argv.length !== 3) throw new Error();
  const manifest = JSON.parse(await readFile(path, "utf8"));
  const issue = manifest.issue;
  if (!["A", "B", "C", "D", "E", "F"].includes(manifest.phase) || !count(issue) || issue === 0 || !Array.isArray(manifest.attempts) || !manifest.attempts.length) throw new Error();
  const fromManifest = (file) => readFile(resolve(dirname(path), file), "utf8");
  const jsonl = async (file) => (await fromManifest(file)).split(/\r?\n/).filter((line) => line.trim()).map((line) => {
    const event = JSON.parse(line);
    if (!event || typeof event.type !== "string") throw new Error();
    return event;
  });
  const seen = new Set();
  const attempts = [];
  for (const entry of manifest.attempts) {
    if (!safeSha(entry.source) || (entry.validationSource !== undefined && !safeSha(entry.validationSource))) throw new Error();
    attempts.push(summarizeAttempt({
      ...entry,
      rollouts: await Promise.all((entry.rollouts ?? []).map(jsonl)),
      exec: await Promise.all((entry.exec ?? []).map(async (run) => ({ ...run, events: await jsonl(run.file) }))),
      reports: await Promise.all((entry.reports ?? []).map(async (file) => JSON.parse(await fromManifest(file)))),
    }, issue, attempts.length, seen));
  }
  const measured = attempts.every((attempt) => attempt.coverage === "MEASURED");
  const summed = measured ? attempts.reduce((sum, attempt) => sum && combine(sum, attempt.observedUsage), zero()) : null;
  console.log(JSON.stringify({ schema: 1, issue, phase: manifest.phase, unit: "codex-reported-tokens", measuredUsage: withTotal(summed), attempts }, null, 2));
  process.exitCode = summed ? 0 : 1;
}

main(process.argv[2]).catch(() => {
  console.error("Codex usage: invalid or unreadable input. Inspect the local manifest and JSON/JSONL evidence.");
  process.exitCode = 2;
});
