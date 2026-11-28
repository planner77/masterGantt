# 선택적 ChatGPT → 로컬 Codex 인계

정책 근거: Owner 2026-11-28 결정 [#924](https://github.com/planner77/masterGantt/issues/924). [AGENTS](../AGENTS.md), [Issue Lifecycle](ISSUE_LIFECYCLE.md), [GitHub Operations](GITHUB_OPERATIONS.md), [Agent Work Packet](AGENT_PROMPTS.md), [Local PrePR](LOCAL_PREPR.md)의 기존 gate를 확장 재사용한다. 이 정책 후보는 필수 로컬 검증 및 일반 main 반영 전까지 적용 완료가 아니다. #905/#911/#922의 No PR·No CI, Single-Agent 우선, exact source 로컬 검증/게시 계약은 불변이다.

## 1. 실행 경로의 선택

| workflow_mode | 선택 조건 | 책임과 종료점 |
| --- | --- | --- |
| LOCAL_ONLY (기본) | 로컬 Codex가 충분하며 별도 인계 가치가 없거나 사용자가 로컬 단독을 요청 | 기존 PLAN부터 승인된 최종 단계까지 동일 로컬 절차. 인계 branch/필드는 N/A |
| CHATGPT_HANDOFF (선택) | 사용자가 연계를 요청하거나, 환경 간 전달할 분석·코드·테스트 자산이 있고 승인 범위 안에서 중복 작업/환경 제약을 줄일 수 있음 | ChatGPT는 후보를 준비·전달. 로컬 Codex Manager가 검토·수신 후 실제 구현·검증·문서·승인된 후속 단계를 수행 |

Manager는 Work Packet에 경로와 이유/승인 근거를 기록한다. 명시 요청을 우선한다. 판단이 불명확하면 LOCAL_ONLY이며 실행 환경이 없으면 BLOCKED와 선택적 인계안을 보고한다. 인계는 Multi-Agent 실행과 다르다. `execution_mode=SINGLE|MULTI` 및 실제 모델/effort/위임은 [#922 정책](AGENT_CONFIGURATION.md)을 유지한다. 하나의 기존 Issue/Work Packet/실패 원장을 사용한다. 기존 분석/테스트/구현 자산을 검토해 재사용하며 불필요한 재생성·로그 전체 반복 입력을 피한다. 승인되지 않은 재사용 충돌은 기존 REUSE_DECISION_REQUIRED 규칙 적용.

## 2. 상태 및 전달 내용

```text
LOCAL_ONLY:
PLAN → REUSE_REVIEW → LOCAL_IMPLEMENTED → LOCAL_VERIFIED → DOCUMENTATION_SYNC → MAIN_PUSHED
CHATGPT_HANDOFF:
PLAN → REUSE_REVIEW → CANDIDATE_PREPARED → HANDOFF_PUBLISHED → HANDOFF_ACCEPTED
→ LOCAL_IMPLEMENTED → LOCAL_VERIFIED → DOCUMENTATION_SYNC → MAIN_PUSHED
공통 후속: 승인 범위의 GHCR_DIGEST_VERIFIED / DEPLOYED_VERIFIED → OWNER_FINAL/CLOSED
```

후보는 DRAFT_NOT_VERIFIED다. 설계만 또는 부분 구현·테스트·문서도 가능하다. CANDIDATE_PREPARED는 후보 작성, HANDOFF_PUBLISHED는 승인된 인계 전용 ref의 실제 확인, HANDOFF_ACCEPTED는 수신자가 정확 SHA와 범위/현재 main/변경을 검토하고 단일 writer를 승계한 사실이다. 각 단계는 실제 근거가 있어야 한다. 실패·차단은 HANDOFF_BLOCKED 또는 REWORK_REQUIRED와 원인을 남긴다. 어떤 인계 상태도 LOCAL_VERIFIED·admission PASS나 배포 가능 상태를 의미하지 않는다.

기존 Work Packet과 Primary Issue에 최소 다음을 기록한다.
- Issue 번호/목표/AC/범위·비범위·위험, 재사용/기존 테스트·회귀/실패 기록 링크.
- baseline main SHA와 후보 commit/tree SHA, 실제 변경 파일/후보의 구현·문서 완료 범위, 필요한 경우 fixture/lock digest.
- 실제 수행 명령/exit/count·source/환경과 SCOPED/EXACT 구분, 미실행·잔여 위험·실패 ID. 알 수 없는 값은 UNKNOWN이며 PASS로 바꾸지 않는다.
- 승인된 작업 범위, 현 writer, 다음 담당/필요 작업/종료 조건, ref 및 live 안전 확인 시각과 결과. 최종 원격 exact SHA를 Issue에 연결한다.

공개 저장소에는 정제한 코드·문서·합성 fixture·요약 증거만 보관한다. 운영 DB·백업·비밀번호·토큰·세션·사내 IP/URL·원시 업무 데이터/로그/화면 및 node_modules 등 생성물을 올리지 않는다. 새로운 실행/의존/권한 파일은 특별히 검토한다. 인계 ref에 별도 배포 스크립트/자동화/권한 우회 기능을 만들지 않는다.

## 3. 인계 ref의 좁은 예외와 안전 절차

**유일한 예외는 검증 완료 전 후보를 전용 인계 ref에 보관할 수 있다는 점이다.** 전체 제품 검사/admission이 미완료여도 후보임을 명시하고 아래 인계 안전조건을 전부 충족하면 보관 가능하다. main, Git tag, Release, GHCR, 운영, Issue 종료는 예외 대상이 아니다. 후보의 미검증 제품 상태와 인계 안전성 미확인은 구별한다. 안전성·권한·설정·출처 미확인/FAIL은 보관 금지. 새 정책이 검증 및 main 반영되기 전에는 예외가 효력을 갖지 않는다.

1. 인계 승인, Primary Issue, baseline과 변경/소유권/재사용·보안·현 writer를 확인. repository Actions `enabled=false`를 인증된 현재 조회로 확인하고 생성/대상 ref 및 main의 관련 active ruleset/classic protection, actor write 권한, 활성 PR 미존재와 이름 충돌/ancestry를 확인한다. 조회 권한 거부/UNKNOWN/활성 상태는 HANDOFF_BLOCKED. 과거 #911 이력, 일부 workflow disabled, [skip ci]로 대체하지 않는다. classic protection의 인증된 404는 ruleset과 별도로 해당 classic 설정 없음임을 확인한 경우에만 사용하며, 403/모호한 404는 UNKNOWN이다.
2. Primary Issue당 `handoff/issue-<N>` 하나를 우선한다. 기록된 baseline이 후보의 ancestor인지 확인하고 후보 tree·diff를 검토한다. 조회한 최신 main과 baseline이 다르면 drift로 중단하고 후보/인계 기록을 재정렬한 후 안전조건을 다시 확인한다. 새 ref는 create-only, 기존 ref 갱신은 확인한 head에 대한 일반 fast-forward와 기대 SHA 확인만 허용한다. Git/API 모두 동일하다. Git 새 ref는 원격 미존재를 다시 조회하고 빈 기대 old OID를 쓰는 create-only ref transaction으로 생성한다(예: `gh api --method POST repos/planner77/masterGantt/git/refs`에 ref/sha 전달; 이미 존재하면 422). 일반 Git Push의 미존재 사전조회만으로 create-only 경쟁 안전성을 주장하지 않는다. 기존 ref는 `git merge-base --is-ancestor <읽은-head> <후보>`와 쓰기 직전 head 일치를 확인한 뒤 일반 fast-forward Push 또는 기대 head를 검산하는 비강제 API를 사용한다. GitHub REST PATCH refs의 `force=false`는 atomic expected-head lease를 제공하지 않으므로 이를 lease로 기록하지 않는다. head 경합은 중단·재조회하여 판단하며 단일 writer 잠금/합의가 유지되지 않으면 write하지 않는다. 충돌·동시 writer·비선형 변경은 중단하고 기존 후보를 보존한다. 다른 ref가 필요하면 별도 범위 승인 및 Issue 연결. force/force-with-lease·history rewrite·활성 PR 생성/갱신·자동 branch 삭제 금지.
3. 보관 후 실제 ref를 재조회해 exact 후보 SHA와 main 불변, 새 자동 Run 0건을 검산한다. 원격 실제 확인 없이 HANDOFF_PUBLISHED를 선언하지 않는다. 원격 이동·자동 Run/오류 발생 시 EXCEPTION 및 HANDOFF_BLOCKED 기록, 임의 workflow 실행/재개·보호 설정 우회 금지. Issue에 수신 가능한 브랜치/commit 링크와 다음 작업을 남긴다.
4. 수신자가 수신/검토한 후 local Manager가 단일 writer를 승계한다. 추가 인계는 동일 Issue/branch/원장 우선이며 현 writer의 동의·범위·기대 SHA를 확인한다. 인계 ref를 자동 삭제하지 않는다. 종료 후에도 기록된 commit/원장 근거를 보존하고, 별도 Owner 승인 및 근거 보존 여부 확인 후 정리한다.

## 4. 로컬 수신 절차

인계 기록의 branch/base/commit을 먼저 읽고 확인한다. 아래 예시는 #923 번호를 사용하는 명령 형식이며 그 브랜치가 실제 존재한다는 뜻이 아니다. `HANDOFF_SHA`에는 이슈에 기록된 정확한 40자리 SHA를 설정한다. 새 clone은 새 경로를 선택하며 기존 checkout/dirty/untracked/다른 작업을 변경하지 않는다.

```bash
# 새 checkout이 필요할 때 (실제 인계 ref가 확인된 뒤)
git clone --branch handoff/issue-923 https://github.com/planner77/masterGantt.git masterGantt-923
cd masterGantt-923
git fetch origin main
git rev-parse HEAD
# clone한 ref HEAD가 기록된 HANDOFF_SHA와 같은지 비교하고, 다르면 수신 중단.
test "$(git rev-parse HEAD)" = "$HANDOFF_SHA"
git status --short
```

기존 checkout이 있으면 전체 clone 대신 별도 worktree를 우선한다. 기존 local branch/worktree 및 경로 충돌을 먼저 확인하고 다음을 수행한다.

```bash
git status --short
git worktree list
git fetch origin main refs/heads/handoff/issue-923:refs/remotes/origin/handoff/issue-923
git rev-parse origin/handoff/issue-923
# HANDOFF_SHA는 이슈에 기록된 정확 후보 SHA. 위 출력과 동일할 때만 전진.
git worktree add -b local/issue-923 ../masterGantt-923 "$HANDOFF_SHA"
cd ../masterGantt-923
git status --short
git log -1 --format=%H
```

기록된 base와 후보의 ancestry, 최신 origin/main 및 변경 diff, 기존 원본/test/fixture·REUSE 조건, 안전성/권한/실행 파일을 검토한다. source와 scope가 일치하면 HANDOFF_ACCEPTED, 불일치/충돌/권한 부족이면 REWORK_REQUIRED 또는 BLOCKED. 최신 main이 이동한 경우 별도 로컬 작업 브랜치에서 일반 merge/rebase 또는 필요한 commit cherry-pick으로 정렬하고 원래 후보 SHA/충돌/새 SHA를 기록한다. 원격 handoff ref를 재작성하지 않는다. 수신 전에 불명확한 후보를 실행하지 않는다.

기존 코드와 테스트를 우선 재사용하면서 실제 환경의 요구사항 재현, 보완, 필수 테스트를 수행한다. 최종 source/fixture/lock/env와 baseline을 고정하고 [LOCAL_PREPR](LOCAL_PREPR.md)의 공통 fast·영향 targeted·필요 docker·admit 및 문서/원장 동기화를 수행한다. 타 source/env의 SCOPED 검사와 인계 자체의 성공은 제품 검증이나 final admission이 아니다. 누락/FAIL/BLOCKED/NOT TESTED/UNKNOWN/drift의 기존 차단을 그대로 적용한다. 최종 main Push 직전 최신 live 설정/권한, main ancestry, exact source admission, 문서 및 Owner 범위를 다시 확인한다. 정식 GHCR와 운영 배포/종료는 승인 및 실제 증거가 있을 때만 진행한다.

## 5. 운영 및 비용

LOCAL_ONLY에는 추가 handoff 체크·브랜치·별도 보고서가 없다. CHATGPT_HANDOFF는 작업 가치가 있는 경우만 사용하며 인계 후 반복 문서/전체 분석 재생성 대신 바뀐 요구·diff·실패/검증 결과 중심으로 진행한다. 제품 품질/필수 검증을 토큰 절약 목적으로 낮추지 않는다. 완료 여부와 실제 사용량/재작업은 기존 #922 보고·측정 방식을 재사용한다. 정책 적용 자체와 #923의 실제 인계/구현 성공은 별도다.

## 6. 안전 판단 사례

| 관측 | 결과 |
| --- | --- |
| LOCAL_ONLY 또는 인계 자산/필요 불명확 | 기존 로컬 절차, handoff 추가 검사는 N/A |
| 새 ref 없음·승인/Actions=false/권한/보호/PR/출처/보안/단일 writer 모두 확인 | create-only 보관 후 exact SHA·main 불변·새 Run 0 검산 |
| 기존 ref와 동일 후보 | ref write 생략, 읽기/Issue 기록으로 상태 확인 |
| 기존 ref의 descendant 후보와 head 일치 | 일반 fast-forward만 허용 |
| 다른 writer/이름 충돌/비 ancestor/예상 head 이동 | HANDOFF_BLOCKED, 기존 ref 보존 |
| 최신 main 이동 | REWORK_REQUIRED, 로컬 새 작업 브랜치에서 정렬 후 새 source 검증 |
| dirty/untracked 기존 checkout | 원본 bytes 보존, 독립 worktree에서 exact SHA 수신; 원본에서 checkout/clean 금지 |
| Actions 활성/UNKNOWN·권한 거부·설정 조회 불가 | HANDOFF_BLOCKED, 원격 쓰기 0 |
| 보관 후 자동 Run 발생 또는 main 변경 | EXCEPTION, HANDOFF_BLOCKED 및 수용/게시 중단 |
| 후보 제품 검사 FAIL/NOT TESTED | 인계 안전조건을 통과한 전용 ref 보관만 가능, main/게시/종료 차단 |

이 표는 판단 계약이다. 합성 Git 실험은 Git ref/ancestry/수신 동작의 증거이며 Actions/권한의 서버 집행을 모의로 PASS 처리하지 않는다. 실제 원격 관측 및 실행 명령/결과는 해당 Work Packet/Issue에 기록한다.
