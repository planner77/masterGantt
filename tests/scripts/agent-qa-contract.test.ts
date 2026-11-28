import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const text = (path: string) => readFileSync(resolve(root, path), "utf8");

function activeInstructions(role: string): string {
  const dir = ["researcher", "ui-ux", "qa-docs"].includes(role) ? "read-only-roles" : "agents";
  const match = /^developer_instructions\s*=\s*"""([\s\S]*?)"""/m.exec(text(`.codex/${dir}/${role}.toml`));
  expect(match, `${role}: active developer_instructions must exist`).not.toBeNull();
  return match![1];
}

describe("Issues #906/#908 — active local-only agent QA contract", () => {
  const roles = ["agents", "read-only-roles"].flatMap(dir => readdirSync(resolve(root, ".codex", dir)))
    .filter((name) => name.endsWith(".toml")).map((name) => name.slice(0, -5));
  for (const role of roles) {
    it(`${role} enforces source-bound local verification and separate Owner acceptance`, () => {
      const instructions = activeInstructions(role);
      for (const value of ["OWNER_MANAGED_LOCAL", "AGENT_LOCAL", "qa_required=true",
        "source/base/fixture/lock", "command/exit/count", "selected/excluded", "DOCUMENTATION_SYNC PASS",
        "FAIL/BLOCKED/NOT TESTED", "Push/Publish/Close 차단", "admission.publishAllowed",
        "REUSE_REVIEW", "TEST_LIFECYCLE_REVIEW", "docs/REGRESSION_INDEX.md", "Owner ACCEPT"])
        expect(instructions, `${role}: ${value}`).toContain(value);
      expect(instructions).toContain("PR 생성·GitHub Actions·원격 CI·Trusted QA·자동 Finalizer 실행은 사용하지 않는다");
      expect(instructions).toContain("HIGH는 테스트·백업/복원 강도만 높이고 PR로 전환하지 않는다");
      expect(instructions).not.toMatch(/default-branch Trusted QA PASS|quality\/e2e\/docker|MERGE_READY|strict 최신 main/);
    });
  }

  it("retains independent read-only role boundaries and forbids fabricated QA", () => {
    for (const role of ["researcher", "ui-ux", "qa-docs"]) {
      expect(activeInstructions(role)).toContain("application/test/docs/GitHub 상태를 수정하지 않는 read-only 역할");
    }
    expect(activeInstructions("qa-docs")).toContain("자체 구현·기계 결과를 독립 QA 또는 Owner ACCEPT로 위조하지 않는다");
  });

  it("guards direct push and publication without authorizing destructive operations", () => {
    const infra = activeInstructions("infra");
    for (const value of ["#911 live Ruleset/Actions snapshot", "force push/branch deletion·태그 보호는 보존",
      "무제한 bypass와 [skip ci] 우회 금지", "고유 sha-<full SHA> tag collision 차단",
      "registry exact digest 새 Pull", "readiness/API/auth/native SQLite/restart smoke",
      "호환 DB snapshot", "운영 배포·SemVer/rolling tag는 별도 명시 범위 승인"])
      expect(infra).toContain(value);
  });

  it("keeps complete legacy policies in a non-normative preservation area", () => {
    const archive = "docs/history/owner-ci-retired-20261110/";
    for (const file of ["AGENTS.md", "ISSUE_LIFECYCLE.md", "QA_REVIEW_POLICY.md", "TEST_PLAN.md", "CI_CD.md"])
      expect(text(archive + file)).toContain("비규범적 이력");
    expect(text(archive + "AGENTS.md")).toContain("successful non-docs main merge의 verified `ci-<SHA>`");
    expect(text(archive + "TEST_PLAN.md")).toContain("Issue #711 — Test Suite Lifecycle");
  });

  it("keeps current operational entry points free of retired mandatory remote gates", () => {
    const current = ["AGENTS.md", "docs/ISSUE_LIFECYCLE.md", "docs/QA_REVIEW_POLICY.md",
      "docs/GITHUB_OPERATIONS.md", "docs/CI_CD.md", "docs/LOCAL_PREPR.md", "docs/REMOTE_VALIDATION.md",
      "docs/TEST_PLAN.md", "docs/DEPLOYMENT.md", "docs/AGENT_PROMPTS.md", "docs/AGENT_CONFIGURATION.md",
      "docs/PREVIEW_PUBLISH.md", "docs/ISSUE_LIFECYCLE_AUTOMATION.md", "docs/GENERIC_RELEASE_FINALIZER.md"];
    for (const file of current) {
      const content = text(file);
      expect(content, file).not.toMatch(/default-branch Trusted QA PASS|GitHub-first 검증|공식 전체 회귀 판정은 GitHub Actions|필수 aggregate 성공.*전에는 merge|PR의 GitHub Actions 결과를 기준/);
    }
  });

  it("documents all lifecycle scenarios and honest pending dependencies", () => {
    const lifecycle = text("docs/ISSUE_LIFECYCLE.md");
    for (const value of ["PLAN", "REUSE_REVIEW", "LOCAL_IMPLEMENTED", "LOCAL_VERIFIED",
      "DOCUMENTATION_SYNC", "MAIN_PUSHED", "GHCR_DIGEST_VERIFIED", "DEPLOYED_VERIFIED", "OWNER_FINAL/CLOSED",
      "LOW UI", "HIGH DB", "docs-only", "실패 재작업", "unknown", "운영 오류", "#907", "#909", "#911", "#912"])
      expect(lifecycle).toContain(value);
    expect(lifecycle).toContain("이미지 `NOT PUBLISHED`, 운영 `NOT DEPLOYED`");
  });
});


describe("Issue #924 — optional handoff preserves final local gates", () => {
  it("routes two workflows independently of Single/Multi and limits the unverified exception", () => {
    for (const file of ["AGENTS.md", "docs/AGENT_PROMPTS.md", "docs/AGENT_CONFIGURATION.md", ".github/ISSUE_TEMPLATE/development.md"]) {
      const content = text(file);
      expect(content, file).toContain("LOCAL_ONLY");
      expect(content, file).toContain("CHATGPT_HANDOFF");
    }
    const handoff = text("docs/HANDOFF_WORKFLOW.md");
    for (const boundary of ["enabled=false", "create-only", "force/force-with-lease", "활성 PR", "UNKNOWN", "단일 writer",
      "main 불변", "자동 Run 0건", "HANDOFF_BLOCKED", "REWORK_REQUIRED", "DRAFT_NOT_VERIFIED", "일반 fast-forward",
      "git worktree add", "HANDOFF_SHA", "admit", "main, Git tag, Release, GHCR, 운영, Issue 종료는 예외 대상이 아니다"])
      expect(handoff, boundary).toContain(boundary);
    expect(text("docs/ISSUE_LIFECYCLE.md")).toContain("모든 필수 gate는 양쪽에 동일");
    expect(text("docs/LOCAL_PREPR.md")).toContain("admission.publishAllowed");
  });

  it("exercises exact-SHA worktree receipt, fast-forward, collision, dirty checkout and main drift in a synthetic bare repo", () => {
    const dir = mkdtempSync(resolve(tmpdir(), "mastergantt-handoff-"));
    const git = (cwd: string, ...args: string[]) => {
      const result = spawnSync("git", args, { cwd, encoding: "utf8", env: { ...process.env,
        GIT_AUTHOR_NAME: "Synthetic", GIT_AUTHOR_EMAIL: "synthetic@example.com",
        GIT_COMMITTER_NAME: "Synthetic", GIT_COMMITTER_EMAIL: "synthetic@example.com" } });
      expect(result.status, result.stderr).toBe(0);
      return result.stdout.trim();
    };
    try {
      git(dir, "init", "--bare", "remote.git");
      git(dir, "init", "-b", "main", "author");
      const author = resolve(dir, "author"); const remote = resolve(dir, "remote.git");
      git(author, "remote", "add", "origin", remote);
      writeFileSync(resolve(author, "fixture.txt"), "baseline");
      git(author, "add", "."); git(author, "commit", "-m", "synthetic baseline");
      const base = git(author, "rev-parse", "HEAD");
      git(author, "push", "origin", "main");
      git(author, "switch", "-c", "candidate");
      writeFileSync(resolve(author, "fixture.txt"), "candidate");
      git(author, "commit", "-am", "synthetic candidate");
      const candidate = git(author, "rev-parse", "HEAD");
      git(author, "push", "origin", "HEAD:refs/heads/handoff/issue-923");
      expect(git(remote, "rev-parse", "refs/heads/main")).toBe(base);
      // Atomic create-only collision must preserve the existing ref.
      const collision = spawnSync("git", ["update-ref", "refs/heads/handoff/issue-923", base, "0".repeat(40)], { cwd: remote });
      expect(collision.status).not.toBe(0);
      expect(git(remote, "rev-parse", "refs/heads/handoff/issue-923")).toBe(candidate);
      git(dir, "clone", "--branch", "main", remote, "receiver");
      const receiver = resolve(dir, "receiver");
      writeFileSync(resolve(receiver, "fixture.txt"), "user dirty bytes");
      writeFileSync(resolve(receiver, "untracked.txt"), "user untracked bytes");
      const dirty = git(receiver, "status", "--short");
      git(receiver, "fetch", "origin", "refs/heads/handoff/issue-923:refs/remotes/origin/handoff/issue-923");
      git(receiver, "worktree", "add", "-b", "local/issue-923", resolve(dir, "received"), candidate);
      expect(git(resolve(dir, "received"), "rev-parse", "HEAD")).toBe(candidate);
      expect(git(receiver, "status", "--short")).toBe(dirty);
      expect(readFileSync(resolve(receiver, "fixture.txt"), "utf8")).toBe("user dirty bytes");
      writeFileSync(resolve(author, "fixture.txt"), "forward candidate");
      git(author, "commit", "-am", "synthetic forward");
      const forward = git(author, "rev-parse", "HEAD");
      git(author, "merge-base", "--is-ancestor", candidate, forward);
      git(author, "push", "origin", "HEAD:refs/heads/handoff/issue-923");
      git(author, "switch", "main");
      writeFileSync(resolve(author, "fixture.txt"), "new main");
      git(author, "commit", "-am", "synthetic main drift");
      const movedMain = git(author, "rev-parse", "HEAD");
      git(author, "push", "origin", "main");
      const rejected = spawnSync("git", ["push", "origin", "HEAD:refs/heads/handoff/issue-923"], { cwd: author });
      expect(rejected.status).not.toBe(0);
      expect(git(remote, "rev-parse", "refs/heads/handoff/issue-923")).toBe(forward);
      git(receiver, "fetch", "origin", "main");
      expect(git(receiver, "rev-parse", "origin/main")).toBe(movedMain);
      expect(movedMain).not.toBe(base);
      expect(git(receiver, "status", "--short")).toBe(dirty);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
