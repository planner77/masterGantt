"""Run a repository inspection role in its own Codex read-only session."""

import argparse
import json
import subprocess
import sys
import tomllib
from pathlib import Path


ROLES = {"researcher": "researcher.toml", "ui_ux": "ui-ux.toml", "qa_docs": "qa-docs.toml"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("role", choices=ROLES)
    parser.add_argument("task", help="Read-only scope, expected evidence, and stop condition")
    parser.add_argument("--model", choices=["gpt-6.2-sol"], help="Explicit task-specific escalation")
    parser.add_argument("--effort", choices=["medium", "high"], help="Explicit task-specific reasoning effort")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    config = root / ".codex/config.toml"
    role_path = root / ".codex/read-only-roles" / ROLES[args.role]
    with config.open("rb") as source:
        project = tomllib.load(source)
    with role_path.open("rb") as source:
        role = tomllib.load(source)
    if role.get("sandbox_mode") != "read-only" or role.get("name") != args.role:
        parser.error("the requested role is missing its read-only configuration")
    if "mcp_servers" in project or "mcp_servers" in role or (root / ".mcp.json").exists():
        parser.error("read-only role launch requires an audited project without ambient MCP servers")
    instructions = ("Perform the named role in a read-only Codex session. Use only read operations to gather scoped evidence. "
                    "Return findings with source references and the observed stop condition.\n\n" + role["developer_instructions"])
    command = ["codex", "exec", "-C", str(root), "--ignore-user-config", "--strict-config", "--sandbox", "read-only", "--json",
               "--disable", "apps", "--disable", "plugins", "--disable", "hooks", "--disable", "request_permissions_tool",
               "-c", 'approval_policy="never"', "-c", "features.multi_agent_v2={enabled=true,max_concurrent_threads_per_session=1}",
               "-m", args.model or role["model"], "-c", f'model_reasoning_effort="{args.effort or role["model_reasoning_effort"]}"',
               "-c", "developer_instructions=" + json.dumps(instructions, ensure_ascii=False), "--", args.task]
    try:
        return subprocess.call(command, cwd=root)
    except FileNotFoundError:
        print("Codex CLI를 찾을 수 없습니다.", file=sys.stderr)
        return 127


if __name__ == "__main__":
    sys.exit(main())
