# Issue #927 — 내부 식별자·밀도 정책과 실제 admission

ISSUE: planner77/masterGantt #927, https://github.com/planner77/masterGantt/issues/927
lifecycle_phase: LOCAL_IMPLEMENTED / DOCUMENTATION_SYNC (최종 검증 예정)
requested_endpoint: 로컬 구현·검증·문서·일반 main Push·정식 GHCR·로컬 운영·수동 종료(2026-11-29 Owner 현재 요청).

REQUIREMENT: 본문 A~E/AC1~9. 정책·실제 gate·20화면 감사/후속 계획이 이번 필수 범위. 제품의20화면 일괄 개편·일정 개편·DB/API/권한 변경·폐기 관계 복원은 제외. E의 디자인 방향은 승인됐으며 새 제품 코드 범위 승인이 아니다.
risk_level: HIGH — 공통 admission/Agent 실행 계약 변경.
BASELINE: origin/main 8d4c0b41ce8d8e42781b91d21801f96375c81abe, local/issue-927. 원본 checkout의 기존 compose 변경/산출물을 보존하고 별도 worktree 사용.
VERSION_RELEASE: 현재1.0.0. 이번 로컬 도구의 fail-closed 교정과 정식 게시 요청에 PATCH1.0.1을 결정. product runtime은 변경하지 않지만 Owner가 정식 GHCR/로컬 운영을 명시 요청해 같은 검증OCI의sha/full SemVer/v1.0.1만 게시; rolling alias는 요청 범위 아님. exact SHA는 최종 commit에서 확정. 배포 전 새 암호화 일관 backup/verify와 직전 정상 digest 보존.
OWNERSHIP: Manager 단독 SINGLE / LOCAL_ONLY. 모든 쓰기·검토 책임Manager; independent_qa=N/A(실제 독립 검토 없음), qa_method=OWNER_MANAGED_LOCAL. subagent 없음.

## REUSE_REVIEW

REUSE_DECISION: EXTEND. Owner 본문과 현재 요청이 기존IdentifierDetails/ContextHelp/semantic tokens, #717/기존geometry 테스트 및 #896v2, 기존prepr/admission 확장을 명시. 중복runner/framework/shared primitive 신설 없음. IdentifierDetails의 기본접힘/원문textarea/복사실패 선택대안은 유지. 재사용 충돌 없음. 정책 파일은 같은source로 결속되는 선언·검토 근거이며 서버 인증/화면 적합성 증명 아님.
REUSE_CANDIDATES: scripts/prepr-core.mjs·verify-prepr.mjs·local-publish-core.mjs(admit 재호출), tests/scripts/prepr-verifier.test.ts, issue-717-name-first/identity-persistence, 기존dashboard/admin/form/i18n/geometry suites.
TEST_LIFECYCLE_REVIEW: EXTEND — 순수 admission의 UI/N_A 누락·음성·예외·실제selected coverage. KEEP_UNIQUE — #717 실제SQLite/HTTP 편집·삭제·readonly와 mock UI5폭은 별개 경계. 기존assertion/timeout/retry/skip 유지. 제품UI 미변경이므로 before=after이며 감사에서 발견한 기존위반은 후속으로 기록; 이번 신규UI 적합PASS로 쓰지 않음.
기존검색: docs/REGRESSION_INDEX MD/JSON, #717/#819/#824~827/#896/#923/#925원장, tests/e2e/*admin*/*dashboard*/*create*/*settings*/*issues*/*717*, tests/scripts/prepr*. 직접consumer=admit/publisher, 인접=workflow/snapshot/Docker/evidence. #925 F013/014의 Git크기·메뉴준비/캡처 실패를 보존한다.

## AC→검증

- AC1/B: root·DESIGN·Guide·Packet·QA/TEST/UI_EVIDENCE 및 실제admit 양성/음성; N_A 이유/가시ID 미승인/누락/미실행 차단.
- AC2: 기존#717 동명/원문복사/실패대안/검색/canonical0쓰기 및 실제HTTP·SQLite edit/delete/readonly. 기본닫힘 가시ID부재 및touch 경계 확장.
- AC3/4: 기존density/form/admin/i18n Chromium·5폭computed/bbox/scroll/긴언어·명시profile. 제품 변경없어 개선before/after는동일; 신규설계수치를 제품측정으로 쓰지 않음. native125%/실기기/AT/OwnerUAT는NOT TESTED, 해당화면제품개선의수용으로승계불가.
- AC5/7/8/9:20화면소스·fixture·기존테스트·감사표·차이/KEEP/후속Issue. M02/D01/I02·ID메뉴 비교기준은Issue E를보존. 원본HTML/PNG미제공은미보존으로명시.
- AC6: 같은final source의fast/targeted/docker/admit, liveActions/rules/actor/최신main/새Run0, 정확OCI/digest/backup·운영검증. 실패/UNKNOWN은후속차단.

VALIDATION: Node>=22/npm frozen install; fixedbase·clean exactsource; source/fixture/lock/environment 실행전후검산. 공통전체Unit/Integration/build + 도구음성 + 관련실제Chromium + Docker/runtime/API/SQLite restart. 실행명령·exit·counts·report/admission은최종Issue기록; 현재NOT TESTED.
UI_POLICY_APPLICABILITY: N_A — 제품render/CSS/문구변경없는 정책/로컬도구; 기존제품감사는별도inventory로분리.
ID_DISPLAY_AUDIT / DENSITY_PROFILE: [20화면감사](../../UI_POLICY_AUDIT_927.md), 기존위반을새예외승인으로간주하지않음.
UI_POLICY_RESULT: N_A(제품presentation 변경없음); gate의구조검증과Chromium실행은별도결과.
DOCUMENTATION_SYNC: AGENTS/DESIGN/Guide/Packet/QA/TEST/UI_EVIDENCE/LOCAL_PREPR/화면문서/역할prompt/원장/Regression/CHANGELOG/PLAN UPDATED 예정. API/DB/SECURITY/ImportExport/Scheduling은계약미변경N/A. CI_CD/DEPLOYMENT는기존절차재사용, 실제source/digest/backup은최종근거연결.
ISSUE_LOG: manager가PLAN/STATUS/EXCEPTION/FINAL작성; 현재Owner요청이Issue수행/보고위임. 공개합성/정제결과만기록.
HANDOFF: 모든필수gate완료뒤일반Push→게시→backup/배포→정제FINAL/수동종료. 필수실패/환경drift/원격main이동시재검증.


## 고정 검증 범위

실제 prepr-core import 소비자8파일을 조사해 도구 mapping에 prepr/docker/snapshot/evidence/local-publish/pr-batch/registry/codex 회귀를 포함했다. 20화면 감사의 기존 create/list/settings/issues·6dashboard·물류/Resource 관리·4전역 admin·i18n 사례는 수동 include로 추가하고 같은 launcher/옵션을 최종 admission과 publisher에도 유지한다. 기존UI source 불변을 git diff로 확인하며 #717 missing-name/가시ID·keyboard/touch/실제HTTP·SQLite와 M02/D01/I02 computed attachment를 확장한다. 현행 #896 Python validator 자체를 호출하는 실제 합성파일 양성/해시손상/출처drift/symlink 음성은72건 집중PASS에 포함되며 최종source 검사 전 SCOPED다.

구현/문서 동기화: AGENTS, DESIGN, Guide, Packet/Result, QA, TEST_PLAN, UI_EVIDENCE, LOCAL_PREPR, PROJECT_UX, TASK_EDITOR, frontend/ui_ux/qa_docs 역할 지침, audit, CHANGELOG, active PLAN, 실패 원장/Regression Index UPDATED. API/DB/권한/ImportExport/Scheduling/Calendar 원본 및 runtime 제품 UI N/A(계약 변경 없음). 운영 절차는 CI_CD/DEPLOYMENT 기존 exact OCI/digest/backup 수동 흐름 재사용. 릴리스/로컬 운영의 실제 결과는 #927 FINAL에 게시한다. 원본HTML/PNG 미제공과 미실행 상태 조합은 감사 문서에 구분했다.

exact01 자체 중단과 측정 교정은 F927-003에 보존했다. 후속 제품 범위는 #928(ID/행 명령), #929(밀도/버튼/배치)로 등록. 새 최종 source의 전체 재실행 전에는 admission/게시/운영/종료를 진행하지 않는다.

exact02 own HTML 입력 혼입과 exact03 #734 단발 details POST pending은 F927-004/005에 보존했다. 분리3사례와 최소HTTP320회에서는 재현되지 않아 추정 제품/fixture 수정을 하지 않았다. 기존 assertions/시간/retry0/선정 전체를 유지하고, 원장 기록을 포함한 새 최종 source에서 전체 공통/영향/Docker/admit를 다시 실행한다. 이전 부분 PASS와 최종 admission은 별개다.

exact03의 최종 결과는168PASS/1FAIL/기존before-capture1SKIP, source/environment 불변이나 snapshot legacy geometry JSON5개 untracked로 BLOCKED다(F927-006). JSON/mkdir도 own testInfo.outputPath로 교정하고 단언/fixture/timeout/retry0/선정은 유지한다. 단발상세POST의 후속 #930은 필수 실패 면제가 아니다. 모든 gate를 새 최종 source에서 다시 실행한다.
