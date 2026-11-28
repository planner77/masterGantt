import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const agentsDir = resolve(root, ".codex", "agents");
const readonlyDir = resolve(root, ".codex", "read-only-roles");

function setting(contents: string, key: string): string {
  const match = new RegExp(`^${key}\\s*=\\s*"([^"]+)"\\s*$`, "m").exec(contents);
  expect(match, `missing/invalid active TOML setting: ${key}`).not.toBeNull();
  return match![1];
}

const roles: Record<string, {
  model: string;
  effort: string;
  readOnly?: boolean;
}> = {
  "researcher": { model: "gpt-6-luna", effort: "medium", readOnly: true },
  "ui-ux": { model: "gpt-6.1-terra", effort: "medium", readOnly: true },
  "frontend": { model: "gpt-6.2-sol", effort: "medium" },
  "backend": { model: "gpt-6.2-sol", effort: "medium" },
  "scheduler": { model: "gpt-6.2-sol", effort: "high" },
  "excel-vba": { model: "gpt-6-luna", effort: "medium" },
  "infra": { model: "gpt-6.2-sol", effort: "medium" },
  "qa-docs": { model: "gpt-6.2-sol", effort: "medium", readOnly: true },
};

describe("Issues #831/#922 — model selection and Agent routing", () => {
  it("keeps the same eight Sub-Agent roles", () => {
    expect(readdirSync(agentsDir).filter(name => name.endsWith(".toml")).sort())
      .toEqual(Object.entries(roles).filter(([, role]) => !role.readOnly).map(([name]) => `${name}.toml`).sort());
    expect(readdirSync(readonlyDir).filter(name => name.endsWith(".toml")).sort())
      .toEqual(Object.entries(roles).filter(([, role]) => role.readOnly).map(([name]) => `${name}.toml`).sort());
  });

  for (const [name, config] of Object.entries(roles)) {
    it(`${name} keeps an explicit model, effort and role boundary`, () => {
      const contents = readFileSync(resolve(config.readOnly ? readonlyDir : agentsDir, `${name}.toml`), "utf8");
      expect(setting(contents, "model")).toBe(config.model);
      expect(setting(contents, "model_reasoning_effort")).toBe(config.effort);
      if (config.readOnly) {
        expect(setting(contents, "sandbox_mode")).toBe("read-only");
      } else {
        expect(contents).not.toMatch(/^sandbox_mode\s*=\s*"read-only"/m);
      }
      expect(contents).toMatch(/^developer_instructions\s*=\s*"""/m);
    });
  }

  it("runs Sol medium by default and reserves three child slots in V2", () => {
    const contents = readFileSync(resolve(root, ".codex", "config.toml"), "utf8");
    expect(setting(contents, "model")).toBe("gpt-6.2-sol");
    expect(setting(contents, "model_reasoning_effort")).toBe("medium");
    expect(contents).toMatch(/^\[features\.multi_agent_v2\]\nenabled = true\nexpose_spawn_agent_model_overrides = true/m);
    expect(contents).toMatch(/^max_concurrent_threads_per_session\s*=\s*4\s*$/m);
    expect(contents).not.toMatch(/^multi_agent\s*=/m);
  });

  it("launches a read-only role as a separate restricted Codex root using the same role TOML", () => {
    const temporary = mkdtempSync(resolve(tmpdir(), "mastergantt-reader-args-"));
    try {
      const bin = resolve(temporary, "bin"); mkdirSync(bin);
      const argsFile = resolve(temporary, "args.json");
      writeFileSync(resolve(bin, "codex"), `#!/usr/bin/env python3
import json, os, sys
with open(os.environ['ISSUE922_ROLE_CAPTURE'], 'w') as out:
    json.dump(sys.argv[1:], out)
`, { mode: 0o700 });
      const proc = spawnSync("python3", ["scripts/codex-readonly-role.py", "qa_docs", "Inspect exact source only", "--effort", "high"],
        { cwd: root, encoding: "utf8", env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, ISSUE922_ROLE_CAPTURE: argsFile } });
      expect(proc.status, proc.stderr).toBe(0);
      const args = JSON.parse(readFileSync(argsFile, "utf8"));
      expect(args.slice(0, 8)).toEqual(["exec", "-C", resolve(root), "--ignore-user-config", "--strict-config", "--sandbox", "read-only", "--json"]);
      expect(args).toEqual(expect.arrayContaining(['approval_policy="never"', "gpt-6.2-sol", 'model_reasoning_effort="high"', "request_permissions_tool",
        "features.multi_agent_v2={enabled=true,max_concurrent_threads_per_session=1}", "Inspect exact source only"]));
      expect(args.find((arg: string) => arg.startsWith("developer_instructions=") || "")).toContain("구현 Agent 보고를 자동 승인하지 않고");
      expect(spawnSync("python3", ["scripts/codex-readonly-role.py", "frontend", "Attempt an invalid route"], { cwd: root }).status).toBe(2);
    } finally { rmSync(temporary, { recursive: true, force: true }); }
  });

  it("routes model documentation to the same Terra selection and deliberate Sol escalation", () => {
    const instructions = readFileSync(resolve(root, "AGENTS.md"), "utf8");
    const configuration = readFileSync(resolve(root, "docs/AGENT_CONFIGURATION.md"), "utf8");
    expect(instructions).toContain("[AGENT_CONFIGURATION](docs/AGENT_CONFIGURATION.md)");
    expect(configuration).toMatch(/\| ui_ux \| gpt-6\.1-terra \/ medium \|/);
    expect(configuration).toMatch(/\| frontend \| gpt-6\.2-sol \/ medium \|/);
    expect(configuration).toContain("gpt-6.2-astra");
    expect(configuration).toContain("SINGLE");
    expect(configuration).toContain("MULTI");
    expect(instructions).toContain("Manager 단독으로 시작");
    expect(Buffer.byteLength(instructions)).toBeLessThanOrEqual(32_768);
    expect(instructions).toContain("<!-- BEGIN:nextjs-agent-rules -->");
    expect(instructions).toContain("<!-- END:nextjs-agent-rules -->");
    expect(configuration).toContain("조용한 fallback을 하지 않는다");
  });
});
