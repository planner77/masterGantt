# Issue #924 Work Packet — 선택적 Handoff Branch

- Primary [#924](https://github.com/planner77/masterGantt/issues/924), 관련 #905/#895/#906/#907/#908/#909/#911/#918/#922 및 실제 적용 후보 #923. Owner는 2026-11-28 두 작업 경로의 선택적 사용·정책 문서 보완을 요청했다. No PR/CI, 로컬 검증, 승인된 main/GHCR/종료 gate 유지.
- baseline main `111a897b0dd6e463d1d5e3ad1269351685938c68`, version 0.148.0. 위험 HIGH(검증 정책 경계 변경); 제품/DB/API/의존/runner/Actions 설정 불변. version=unchanged, 이미지/운영=N/A(제품/런타임 변경 없음). 문서 정책 반영 및 실제 local verification 이후에만 main 적용.
- workflow_mode=LOCAL_ONLY(기존 gate, 원격 정책 후보는 별도 전달 준비), execution_mode=SINGLE, 하위 agent 0, 실제 독립 QA 미실행. 구현/문서 writer=현재 Manager; local Codex 수신 시 승계. 승인 대상은 정책 방향이며 미검증 main/ref 우회 승인이 아니다.
- REUSE_DECISION=EXTEND: 기존 AGENTS/Issue Lifecycle/GitHub Operations/Agent Work Packet/Configuration/Local PrePR/Test Plan/CI_CD/Issue template/ledger. 신규 세부 HANDOFF_WORKFLOW 문서만 추가. 신규 runner/parallel gate/PR/CI 없음.
- TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 기존 tests/scripts/prepr-verifier.test.ts, prepr-snapshot.test.ts, local-publish.test.ts, issue-ledger-verifier.test.ts 및 실제 발견 정책/문서 validator 유지. 기존 #920 F920-008 targeted 누락, #922 source/fixture·artifact 경계, #921 F921-018/019 검증 실패를 기존 원장/Regression Index로 확인. 검증 규칙/timeout/retry/skip 변경 없음.
- AC01 두 workflow mode 및 Agent mode 독립, LOCAL_ONLY 추가 부담 없음: AGENTS/AGENT_PROMPTS/CONFIGURATION/template 정합성.
- AC02/03 인계 후보 정보/보안·권한·live ref 안전/충돌·UNKNOWN·자동 Run 차단: HANDOFF_WORKFLOW/GITHUB_OPERATIONS/ISSUE_LIFECYCLE; 실제 합성 Git ref/ancestry 및 실제 live 확인을 구분.
- AC04 exact SHA local clone/fetch/worktree 및 drift 정렬: 실제 격리 Git fixture로 검증하고 기존 작업/dirty 보호.
- AC05/06 기존 동일 source 로컬 gate와 main/GHCR/종료 불변: 기존 전체 fast·필요 targeted/docker·admit 및 정책/문서·원장 검증. Docker/이미지 N/A는 실제 영향에 따라 판정. 미검증 PASS 금지.
- 현재 실제 원격 main/Ruleset 조회 성공(24043042, active deletion/non_fast_forward). Actions permissions 조회는 Connector 제한으로 INVALID_ARGUMENT, enabled 상태 UNKNOWN. `git ls-remote https://github.com/planner77/masterGantt.git refs/heads/main`은 DNS 실패, Node 22.16.0 및 git 가용, Docker/gh/Codex CLI 없음. 제품/정책 gate 실행 불가. 원격 ref 생성/갱신·main Push·GHCR·Issue 종료 미실행.
- DOCUMENTATION_SYNC 후보: AGENTS.md, docs/HANDOFF_WORKFLOW.md, ISSUE_LIFECYCLE.md, GITHUB_OPERATIONS.md, AGENT_PROMPTS.md, AGENT_CONFIGURATION.md, LOCAL_PREPR.md, TEST_PLAN.md, CI_CD.md, .github/ISSUE_TEMPLATE/development.md 및 본 Packet. 실제 final UPDATED/N/A(reason)·실패 원장/Regression Index·CHANGELOG 영향은 수신 후 검증·동기화. 제품 설계/DB/API/보안 계약 변경 N/A(기존 계약 유지). 이번 후보가 실제 main에 반영됐다는 주장을 하지 않는다.
- 상태: PLAN/REUSE_REVIEW_SCOPED, DOCUMENTATION_DRAFT, LOCAL_VERIFICATION_BLOCKED, MAIN_NOT_UPDATED, ISSUE_OPEN. F924-001 환경 차단의 정제한 실제 근거는 본 Packet에 보존했으며 local Codex가 실제 source/environment 결속 및 기존 원장/기계 index 계약에 맞춰 append한다. 기존 원본은 수정하지 않는다.
