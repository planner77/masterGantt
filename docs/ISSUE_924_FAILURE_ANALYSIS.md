# Issue #924 실패 원장

## F924-001 — 후보 작성 환경의 원격/로컬 검증 차단

원격 Issue 댓글 [7236433567](https://github.com/planner77/masterGantt/issues/924#issuecomment-7236433567)의 원본은 Actions permissions 접근 제한·DNS 실패·Docker/gh 부재다. 후보 44c8298e는 DRAFT_NOT_VERIFIED이며 당시 제품 검증/main/ref Push 미실행이다. 합성 bare Git 5/5는 제한된 증거다. command exit 숫자/정확 관측시각/전체 source 지문은 미수집으로 보존한다. 이전 실패를 현재환경 PASS로 고치지 않는다.

### 2026-11-28 로컬 재개

현재 로컬 Codex는 git fetch origin 44c8298e7b8d4e298c4215125319205d188a3aa7에 성공(exit0). 사용자 checkout의 dirty/untracked를 보존하고 별도 worktree를 준비했다. gh 인증 조회 Actions=false, actor planner77 push=true, active main ruleset24043042 deletion/non_fast_forward·bypass 없음, classic protection 없음과 활성 PR0을 관측했다. 현재 Node22.14.0/npm11.10.0/Docker29.8.0, npm ci exit0. 이는 과거 실패 해소의 환경 관측이며 최종 exact source admission PASS가 아니다.

기존 agent-qa-contract의 실제 합성 bare Git 실험에 exact SHA fetch/worktree, dirty/untracked 불변, create-only 충돌 거부, FF 갱신, 비FF 거부/ref 불변, main drift 감지를 추가했다. 정책 경계는 별도 정합성 검사로 확인한다. 실제 GitHub의 권한/Actions 부정 조건은 live 쓰기를 유발하지 않고 판단표로 검토한다. 실제 원격 인계는 정책 main 적용 뒤 #923의 별도 근거다.

## F924-002 — 재개 보조 도구 호출의 초기 입력 오류

Issue comments Connector에 repository_full_name을 전달하여 INVALID_ARGUMENT 반환(실제 exit 해당 없음), repo_full_name으로 교정하여 최신 댓글 조회 성공. worktree 생성 명령의 cwd로 아직 생성되지 않은 경로를 지정하여 프로세스 시작 거부(실제 exit 없음); 기존 checkout에서 worktree add로 재호출하여 exit0. 제품·검증 규칙 변경 없이 교정했고 원본 사용자 checkout bytes는 유지했다. 최종 전체 검증과 별개의 TOOLING 오류다.
