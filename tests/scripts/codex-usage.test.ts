import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { reportChecksum } from "../../scripts/prepr-core.mjs";

const directories: string[] = [];
const source = "a".repeat(40);
const id = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const metadata = (n: number, extra: object = {}) => ({ type: "session_meta", payload: {
  id: id(n), session_id: id(1), cli_version: "0.171.0", git: { commit_hash: source }, ...extra,
} });
const event = (type: string, extra: object = {}) => ({ type: "event_msg", payload: { type, ...extra } });
const usage = (input: number, output: number) => ({ input_tokens: input, output_tokens: output, cached_input_tokens: input / 2, reasoning_output_tokens: 0, total_tokens: input + output });
const sample = (cumulative: ReturnType<typeof usage>, last = cumulative) => event("token_count", { info: { total_token_usage: cumulative, last_token_usage: last } });
const start = (n: number) => event("task_started", { turn_id: id(n) });
const finish = (n: number) => event("task_complete", { turn_id: id(n), duration_ms: 150 });
const spawn = { type: "response_item", payload: { type: "function_call", name: "spawn_agent", arguments: "synthetic-secret" } };
const execEvents = (n: number, total: ReturnType<typeof usage>) => [{ type: "thread.started", thread_id: id(n) }, { type: "turn.started" }, { type: "turn.completed", usage: total }];

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "codex-usage-"));
  directories.push(dir);
  const jsonl = (name: string, rows: unknown[]) => writeFileSync(join(dir, name), rows.map((row) => JSON.stringify(row)).join("\n") + "\n");
  const json = (name: string, data: unknown) => writeFileSync(join(dir, name), JSON.stringify(data));
  return { jsonl, json, run(attempts: object[], phase = "A") {
    const manifest = join(dir, "manifest.json");
    json("manifest.json", { issue: 922, phase, attempts: attempts.map((attempt) => ({ source, ...attempt })) });
    const result = spawnSync(process.execPath, [resolve("scripts/codex-usage.mjs"), manifest], { encoding: "utf8" });
    return { ...result, summary: result.stdout ? JSON.parse(result.stdout) : null };
  } };
}

afterEach(() => { for (const dir of directories.splice(0)) rmSync(dir, { recursive: true, force: true }); });

describe("#922 Codex usage evidence", () => {
  it("reconciles cumulative resume and repeated samples with exactly one per-turn increment", () => {
    const f = fixture();
    const first = usage(100, 10), second = usage(170, 14);
    f.jsonl("rollout", [metadata(1), start(2), sample(first), sample(first), finish(2), start(3), sample(second, usage(70, 4)), finish(3)]);
    f.jsonl("exec", execEvents(1, first));
    f.jsonl("resume", execEvents(1, second));
    const result = f.run([{ rollouts: ["rollout"], exec: [{ file: "exec", exitCode: 0 }, { file: "resume", exitCode: 0 }] }]);
    expect(result.status).toBe(0);
    expect(result.summary.measuredUsage).toEqual(second);
    expect(result.summary.attempts[0].threads[0].turns.map((turn: { observedUsage: unknown }) => turn.observedUsage)).toEqual([first, usage(70, 4)]);
  });

  it("counts child work once, excluding inherited events and metadata from a v2 rollout", () => {
    const f = fixture();
    f.jsonl("root", [metadata(1), start(2), spawn, sample(usage(100, 10)), finish(2)]);
    f.jsonl("child", [metadata(3, { source: { subagent: { thread_spawn: { parent_thread_id: id(1) } } }, subagent_history_start_ordinal: 5 }),
      metadata(1), start(2), spawn, sample(usage(100, 10)), event("thread_settings_applied"), start(4), sample(usage(200, 20)), finish(4)]);
    const result = f.run([{ rollouts: ["root", "child"] }]);
    expect(result.status).toBe(0);
    expect(result.summary.measuredUsage).toEqual(usage(300, 30));
    expect(result.summary.attempts[0]).toMatchObject({ observedChildThreads: 1, spawnRequests: 1, delegationRequests: 1 });
    expect(result.stdout).not.toContain("synthetic-secret");
    expect(result.stdout).not.toContain(id(1));
  });

  it("marks missing child coverage, bad inheritance boundaries and reused thread IDs as incomplete", () => {
    const f = fixture();
    f.jsonl("root", [metadata(1), start(2), spawn, sample(usage(100, 10)), finish(2)]);
    f.jsonl("bad-child", [metadata(3, { source: { subagent: { thread_spawn: { parent_thread_id: id(1) } } }, subagent_history_start_ordinal: 2 }),
      start(4), sample(usage(300, 20)), finish(4)]);
    const result = f.run([{ rollouts: ["root"] }, { rollouts: ["root", "bad-child"] }]);
    expect(result.status).toBe(1);
    expect(result.summary.measuredUsage).toBeNull();
    expect(result.summary.attempts[0]).toMatchObject({ coverage: "PARTIAL", coverageIssues: ["CHILD_COVERAGE_UNKNOWN"], observedUsage: usage(100, 10) });
    expect(result.summary.attempts[1].coverageIssues).toEqual(expect.arrayContaining(["INHERITED_HISTORY_UNVERIFIED", "DUPLICATE_THREAD"]));
    expect(result.summary.attempts[1].observedUsage).toBeNull();
  });

  it("keeps interrupted runs and counter resets distinct from measured zero usage", () => {
    const f = fixture();
    f.jsonl("rollout", [metadata(1), start(2), sample(usage(100, 10)), event("turn_aborted", { turn_id: id(2) }),
      start(3), sample(usage(90, 11), usage(2, 1)), finish(3)]);
    f.jsonl("interrupted", execEvents(1, usage(0, 0)).slice(0, 2));
    const result = f.run([{ rollouts: ["rollout"], exec: [{ file: "interrupted", exitCode: 1 }] }]);
    expect(result.status).toBe(1);
    expect(result.summary.attempts[0].coverageIssues).toEqual(expect.arrayContaining(["CUMULATIVE_COUNTER_INVALID", "TURN_USAGE_INCOMPLETE", "EXEC_USAGE_INCOMPLETE"]));
    expect(result.summary.attempts[0].threads[0].turns.map((turn: { status: string }) => turn.status)).toEqual(["INTERRUPTED", "COMPLETED"]);
    expect(result.summary.attempts[0].exec[0].cumulativeUsage).toBeNull();
  });

  it("extracts prepr counts and refuses altered receipts or raw error and path output", () => {
    const f = fixture();
    const report = { schemaVersion: 2, tool: "mastergantt-local-verify", issue: 922, mode: "fast", status: "FAIL", sourceStart: { headSha: source },
      steps: [{ durationMs: 100, exitCode: 1, status: "FAIL", command: ["synthetic-secret"], runner: { kind: "vitest", completion: { counts: { passed: 8, failed: 2, skipped: 0 } } } }] };
    const receipt = { ...report, integritySha256: reportChecksum(report) };
    f.json("report", receipt);
    f.json("altered", { ...receipt, status: "PASS" });
    const result = f.run([{ reports: ["report", "altered"] }]);
    expect(result.status).toBe(1);
    expect(result.summary.attempts[0].testRuns).toMatchObject([
      { status: "FAIL", steps: [{ runner: "vitest", exitCode: 1, durationMs: 100, counts: { passed: 8, failed: 2, skipped: 0 } }] }, { status: "UNKNOWN" },
    ]);
    expect(result.stdout).not.toContain("synthetic-secret");
  });

  it("links pilot test receipts to the candidate source while preserving the measured rollout base", () => {
    const f = fixture();
    const validationSource = "b".repeat(40);
    const report = { schemaVersion: 2, tool: "mastergantt-local-verify", issue: 922, mode: "targeted", status: "PASS",
      sourceStart: { headSha: validationSource }, sourceStable: true, environmentStable: true,
      steps: [{ status: "PASS", exitCode: 0 }] };
    f.json("receipt", { ...report, integritySha256: reportChecksum(report) });
    f.jsonl("rollout", [metadata(1), start(2), sample(usage(100, 10)), finish(2)]);
    const result = f.run([{ rollouts: ["rollout"], reports: ["receipt"], validationSource }], "F");
    expect(result.status).toBe(0);
    expect(result.summary.phase).toBe("F");
    expect(result.summary.attempts[0]).toMatchObject({ source, validationSource, testRuns: [{ status: "PASS" }] });
    const invalid = f.run([{ rollouts: ["rollout"], reports: ["receipt"] }], "F");
    expect(invalid.summary.attempts[0].testRuns).toEqual([{ status: "UNKNOWN" }]);
  });

  it("rejects unparseable input without echoing private content", () => {
    const f = fixture();
    f.json("bad", "synthetic-secret");
    const result = f.run([{ rollouts: ["bad"] }]);
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).not.toContain("synthetic-secret");
  });
});
