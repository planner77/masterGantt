# 로컬 회귀 탐색 인덱스

PLAN/REWORK 전에 관련 도메인·증상으로 원본 누적 원장과 실제 테스트를 찾고 현재 source·환경·권한의 호환성을 판단한다. 기계 검증 원본은 [REGRESSION_INDEX.json](REGRESSION_INDEX.json), schema/append-only/출처 계약은 [ISSUE_LEDGER](ISSUE_LEDGER.md)다. 이 Markdown은 탐색용 연결이며 상태를 중복 관리하지 않는다. 최초 기계 등록 범위는 #906/#907/#908의 실제 실패이며 전체 과거 원장의 자동 이관 완료가 아니다. 등록만으로 테스트·게시·운영/복원 PASS가 되지 않는다.

| 도메인/증상 | 원본 실패 ID·근거 | 원인/재발 위험 | 현재 재사용 테스트·검사 | 증거 범위 |
| --- | --- | --- | --- | --- |
| 로컬 source drift/생성물 | [#552 SourceStable](ISSUE_552_FAILURE_ANALYSIS.md) | Next 생성 타입·스크린샷이 검사 중 source를 변경 | [prepr-verifier](../tests/scripts/prepr-verifier.test.ts), verify:prepr sourceStart/sourceEnd | 과거 원본 보존; 새 source는 실제 재실행 필요 |
| SQLite HTTP fixture/재오픈 시간 | [F711-001](ISSUE_711_FAILURE_ANALYSIS.md) | setup과 제품 assertion 예산 혼합; 환경 원인은 UNKNOWN | [wbs-dashboard HTTP](../tests/server/resources/wbs-dashboard-views-http.test.ts), [migration](../tests/server/db/issue-623-target-migration.test.ts) | 과거 실패이며 현재 PASS 아님 |
| case 수/파일 수·발견 누락 | [#711 인벤토리](TEST_LIFECYCLE_INVENTORY_711.md) | 정적 파일 수를 동적 실행 case 수로 오인 | [inventory Python](../tests/python/test_test_lifecycle_inventory.py), [discovery](../scripts/verify-test-discovery.mjs) | 파일/발견/실행·skip을 구별 |
| 문서 영향 누락/Visual source | [#895 F-001/R-002](ISSUE_895_FAILURE_ANALYSIS.md) | 문서 scope 누락·환경변수 이름 불일치 | [Agent 계약](../tests/scripts/agent-qa-contract.test.ts), [UI evidence](../tests/python/test_ui_evidence.py) | 과거 PR/CI는 역사; 새 검증은 로컬 계약 |
| 직접 Push 전 LIVE 설정 미전환 | [F906-001](ISSUE_906_FAILURE_ANALYSIS.md) | PR/Required Check·자동 Actions 활성 | 정확 Ruleset/Actions read-only snapshot과 전환 전후 대조 | BLOCKED; Owner가 필요한 #911 전환 위임, 완료 전 PASS 금지 |
| source/env/fixture·부분 PASS로 게시 | [#908 통합 검증 원장](ISSUE_908_FAILURE_ANALYSIS.md) | source 오염/환경 drift/누락 coverage에 의한 잘못된 게시 허용 위험 | [prepr-verifier](../tests/scripts/prepr-verifier.test.ts), verify:prepr --mode=admit | 신규 음성·회귀는 실행 전 NOT TESTED |

코드 수정 commit·실제 재실행 결과는 원본 Issue 누적 원장과 Git 이력에 연결한다. 실행 후 생긴 증거를 검사한 commit에 소급해 넣지 않는다. final evidence는 Owner Issue 댓글에 exact source/명령/exit/report digest/이미지 digest를 추가할 수 있다. 공개 저장소에는 정제한 합성 근거만 남긴다.

## #906/#907/#908 현재 기계 등록

F906-001(LIVE 전환 전제), F906-002(gh pagination), F906-003(Buildx template), F906-004(Issue 댓글의 skipped Run), F906-005(disabled 응답 assertion), F906-006(browser snapshot 입력) 및 F906-007(합성 OCI exporter probe), F906-008(nullable TypeScript fixture), F906-009(실제 provenance v1 wrapper 호환), F906-010(ORAS 로컬 copy 후조건), F906-011(보존 문서 EOF whitespace)을 [Primary 원장](ISSUE_906_FAILURE_ANALYSIS.md)에 연결했다. 원본과 후속 event를 각각 보존하며 최신 PASS로 첫 실패를 숨기지 않는다. [#907 연결](ISSUE_907_FAILURE_ANALYSIS.md), [#908 연결](ISSUE_908_FAILURE_ANALYSIS.md).

```bash
node scripts/verify-issue-ledger.mjs
```

현재 테스트 경로 누락·중복 Failure ID·잘못된 상태/stage/출처·Git 이전 인덱스 event 및 Markdown prefix 변경을 거부한다. 합성 GHCR/운영/복원 실패 fixture는 검증기의 음성 테스트이며 실제 운영·복원 결과가 아니다.

## 첫 exact candidate 재작업 추가

F906-012의 실제 전체 Unit 실패를 추가하여 현재 기계 등록은 12개다. Head `0671bb72d2ac99cddc31f0ba6ec22e55c8883e76`의 legacy batch/source fingerprint 소비자 불일치이며 [원본](ISSUE_906_FAILURE_ANALYSIS.md)에 정확 source/env/report 지문과 실행 결과를 보존했다. 기존 11개 원본·events를 변경하지 않았다. 교정 후 결과는 실제 실행 시 별도 event로 추가하며 새 source의 전체 Gate 성공을 미리 표시하지 않는다.

## 두 번째 exact candidate 후속 원본

현재 실제 실패는 14개다. F906-012에는 `22ceadb1f7278b3a9a5c4bc4896761d3961c0eb2` 전체 Unit 3903PASS·기존3SKIP를 별도 회복 event로 추가했다. 같은 fast의 production 포장은 F906-013으로 FAIL이며, caller 환경 helper의 WIP 타입 실패·교정은 F906-014다. Unit/집중 타입 PASS를 whole Gate나 게시 성공으로 사용하지 않는다. 이전 원본/Markdown prefix는 그대로 유지한다.

## browser·미게시 메시지 준비 원본 추가

현재 실제 실패는 16개다. F906-013에는 이전 bc44 candidate의 실제 production build/fast 회복을 추가하되 그 뒤 Chromium 준비는 F906-015로 BLOCKED였음을 분리했다. 계획된3UIcase는 NOT TESTED이며3FAIL이 아니다. F906-016은 remote write 전 로컬 미게시 메시지 준비 후조건과 안전 교정이다. 옛 Head를 backup ref로 보존했고 새 Head37a의 전체 Gate는 재검증 전 미완료다.

## F906-015 진단 범위 교정

실패 개수는16개로 유지하고 F906-015에 실제 DIAGNOSTIC_ONLY source의 후속 Chromium4PASS·snapshot/dependency audit PASS를 추가했다. 최초 계획3은 정적 오계수였으며 readonly1+timezone3의 실제4case로 정정한다. 기존 실패 시점의 실행0/root error1·계획3 원문은 삭제하지 않는다. 이 진단 source/controller는 최종 프로젝트 candidate와 다르므로 게시·운영 PASS로 사용하지 않는다.

## Docker 재시작 주소 원본 추가

현재 실제 실패는17개다. F906-017은 exact e9 candidate의 restart 후 동적 주소 변경을 caller가 반영하지 못한 Docker smoke FAIL이다. 동일 image/container 재시작 진단에서 포트 재할당과 새 주소 readiness만 확인했으며 Project/Task·SQLite persistence 교정 PASS는 아직 아니다. 기존 Gate와 원본은 source에 결속해 보존하고 새 source 전체 검증을 다시 수행한다.

## F906-017 실제 guard 테스트 연결

새 실제 `tests/scripts/registry-smoke.test.ts`의5개 양성/음성 case를 F906-017에 연결했다. 독립 qa_docs의 1file/5tests PASS는 WIP 집중 검사이며 Docker/SQLite·새 candidate 전체 Gate PASS가 아니다. 최초 plannedTests는 계획 이력으로 남기고 실제 테스트 경로·case 및 scoped event를 추가했다.

## smoke allowlist 직접 소비자 원본 추가

현재 실제 실패는18개다. F906-018은 a3b2 exact source 전체 Unit의 낡은 정적 CLI literal 위치 단언이며 실제 승인 allowlist 범위 변경은 아니다. core allowlist·CLI wiring과 기존 직접 소비자를 함께 검사하도록 정합화하고 기존 정확 범위/보안 단언·runtime 의무를 유지한다. 파일 수와 nested suite 수, skipped를 구분하고 교정 후 PASS를 미리 기록하지 않는다.

## F906-018 집중 재작업 누적

동일 F906-018 아래 r1/r2의 실제 focused 실패와 r3의65PASS를 각각 누적했다. in-memory positive receipt가 실제 selected unit 소비자 전체를 구성하도록 고쳤으며 기존 layout/allowlist·외부 URL 음성·runtime 의무를 유지한다. WIP 집중 성공은 새 candidate 전체 Gate 성공이 아니다. 실패 개수는18개이며 새 Failure ID를 만들지 않았다.

## 실제 GHCR 게시 원본 추가

현재 실제 실패는19개다. F906-019는 ORAS1.3.6 cp의 잘못된 목적지 인증 옵션 실패와 동일 OCI의 교정 재시도다. 자동 ORAS regression을 주장하지 않고 실제 `cp --help`·인증된404·upload/readback·exact digest Pull/runtime receipt에 연결했다. 앱 source8e29·index8ebd91b4f6b316c3bdc9a221e5a8ee9d50a3fb4fb845c2ebf140e44ac50292d1의 GHCR_DIGEST_VERIFIED를 기록하되 운영 배포/복원·Owner FINAL/종료 및 후속 문서-only 검증과 분리한다. 이전18개·39events prefix는 그대로다.

## #913 운영 배포 원본 추가

새 Primary #913의 [단일 원장](ISSUE_913_FAILURE_ANALYSIS.md)에 F913-001을 연결했다. 현재 index는4 Issues/실제 실패20개/events45개다. 최초 restore clone의 wrapper FAIL(exit1)·환경 BLOCKED, 같은 backup의 R02 clone PASS(exit0), 실제 exact digest 운영 교체 PASS(exit0)를 구분해 누적했다. 기존 #906/#907/#908의3 Issues·19개 실패·42events prefix는 그대로다.

공개 근거는 [첫 차단](https://github.com/planner77/masterGantt/issues/913#issuecomment-6791731783), [격리 복원/사전 QA](https://github.com/planner77/masterGantt/issues/913#issuecomment-6791875917), [실제 운영 교체](https://github.com/planner77/masterGantt/issues/913#issuecomment-6791954696)와 명시 허용된 sanitized summary다. 실제 DB/env/Origin/원시 로그·backup/키·운영 자원 명칭은 공개하지 않았다. helper Unit이 운영 복원을 자동검증했다고 주장하지 않으며 최종 통합 QA/종료·offhost DR/수동 UX/TLS 미실증은 별도다.

## #912/#909/#911 로컬 복구·게시 준비 원본 추가

[Primary #912](ISSUE_912_FAILURE_ANALYSIS.md), [#909 연결](ISSUE_909_FAILURE_ANALYSIS.md), [#911 연결](ISSUE_911_FAILURE_ANALYSIS.md)을 추가했다. 현재7 Issues·26 Failure·57events이며 기존4 Issues·20 Failure·45events와4개 Markdown prefix는 기준 `8eaaaaa2b7b9a24e2b4a72e7d81698217da5cf2d`에 대해 그대로 보존한다.

| 도메인/증상 | 실제 원본 | 원인·재사용 검사 | 증거 범위 |
| --- | --- | --- | --- |
| backup 저장 정책/외부 목적지 부재 | [F912-001](ISSUE_912_FAILURE_ANALYSIS.md) | read-only 조사·Owner 로컬 project 하위 보관 결정; [ledger 계약](../tests/scripts/issue-ledger-verifier.test.ts) | offhost는 범위 변경 N/A·NOT TESTED이며 PASS 아님 |
| SQLite fixture 큰 정수/타입 | [F912-002](ISSUE_912_FAILURE_ANALYSIS.md) | TS2737·동일값 BigInt(string); [실제 native 테스트](../tests/scripts/sqlite-backup.test.ts)·typecheck | 합성 WAL·NULL/BLOB/큰 정수 복원/직접 CLI |
| symlink/ignore guard 우선순위 | [F912-003](ISSUE_912_FAILURE_ANALYSIS.md) | 실제14PASS/1FAIL→교정16PASS; [경로 부정검사](../tests/scripts/sqlite-backup.test.ts) | 위험 경로 차단 유지·운영 원본 미변경 |
| ORAS1.3.6 실제 부재 오류 | [F912-004](ISSUE_912_FAILURE_ANALYSIS.md) | two exact refs+authenticated inventory; [publisher 테스트](../tests/scripts/local-publish.test.ts) | read-only probe이며 실제 게시 PASS 아님 |
| PR 종료 후 remote ref 누락 | [F912-005](ISSUE_912_FAILURE_ANALYSIS.md) | actor 미확인; create-only 정확 Head 복원·7 refs 검산 | 수동 API/정제 원본, 자동 bot 회귀 주장 없음 |
| registry auth 파일 권한 | [F912-006](ISSUE_912_FAILURE_ANALYSIS.md) | 원본 mode 유지·밖의0700/0600 private copy; [auth guard](../tests/scripts/local-publish.test.ts) | strict guard 유지·read-only probe |

새 native CLI16PASS와 독립 QA16PASS는 WIP SCOPED이며 새 source 전체 Gate·새 AES 실제 운영 backup/복원·새 publisher 실제 write를 선기록하지 않는다. 기존 #913 GPG와 새 AES-GCM format은 별도다. 실제 운영 raw DB/env/Origin/key/auth와 원시 로그는 Git에 포함하지 않는다. 정확 exit 미수집 관측은 자동 PASS로 바꾸지 않는다.

### 로컬 문서 검사 명령 교정

F912-007은 원장 작성 Agent의 링크검사 파일명 오류(exit1/MODULE_NOT_FOUND)와 정확 기존 `scripts/check-markdown-links.mjs`의460files PASS(exit0)다. 현재7 Issues·27 Failure·59events이며 기존 baseline prefix는 그대로다. 제품/validator 결함이나 새로운 검증 기준 변경으로 분류하지 않는다.

## af3 실제 검증·게시 / 새 AES 운영 보조 실증 추가

[Primary #912](ISSUE_912_FAILURE_ANALYSIS.md)에F912-001의새AESactualCLI/cleanup,F912-004의exactaf3전체4mode·같은OCI게시·Pull/runtime/SBOMprovenancePASS를후속추가했다. af3imageindex는 `sha256:9b68d8dda46f469d5fab87843f65f8b393ad6bb2fb767cd788f19afa90f85f2f`이며기존runtime8e29/backup의as-capturedpair와다르다. 정상tag/current/rollback6refs는게시전후보존됐다. 운영배포는하지않았다.

새F912-008~F912-012는reviewerwrapper종류오용,운영nativeprobe두실패,Managercomment schema,rollbacksha-tag추정조회,새AES복원clone의물리RO/WAL조합실패와각교정을보존한다. commentAPI의실제성공을비프로세스exit0로꾸미지않으며retentionstderr미보존원인은UNKNOWN으로유지한다. actual새AESR02는기존currentimage격리clone의73tables/ledger38/schema/SQL38·권한/Origin/revision/export/restartPASS·생산0·자기cleanupPASS이며새af3운영배포가아니다.

현재7 Issues·32 Failure·72events다. 기존7/27/59events·기존Markdownbytes는af3기준prefix그대로유지한다. [snapshotguard](../tests/scripts/prepr-snapshot.test.ts),[SQLitebackup](../tests/scripts/sqlite-backup.test.ts),[publisher](../tests/scripts/local-publish.test.ts)의실제case와수동probe범위를구분한다. 숫자정책/자동timer/cron/prune/deployhook은미승인·미설치,offhost는Owner범위변경N/A·미실증이며로컬보관의동일host유실위험은남는다.

## 2026-11-12 Owner 복구 정책 확정

[F912-001 후속](ISSUE_912_FAILURE_ANALYSIS.md)과 [Owner 결정](https://github.com/planner77/masterGantt/issues/912#issuecomment-6812259893)을 추가했다. 배포 전 수동 백업·검증과 배포 후 실제 문제 시 수동 복원만 채택했으며 정기/보관기간/정례 연습/RPO·RTO 수치 제안은 미채택이다. 숫자 승인 대기는 해소됐고 자동 예약/복원/삭제를 실행하지 않는다. command/exit가 없는 Owner 결정을 실제 검사 PASS로 바꾸지 않는다. 기존7 Issues·32 Failure·72events와 Markdown prefix는 보존하며 현재7 Issues·32 Failure·73events다. 새 source gate·Push·최종 종료의 실제 근거는 Issue FINAL을 따른다.


## #898/#899 실제 입력·조회 선택 재작업

[Primary #898](ISSUE_898_FAILURE_ANALYSIS.md)과 [#899 연결](ISSUE_899_FAILURE_ANALYSIS.md)을 추가한다. F898-001은 PLAN SHA 오기/실제 Git 조회 정정, F898-002는 현행 main의 실제 Grid 클릭 Editor 자동 열림, F898-003은 blank Grid scroll층·Chart SVG 포인터에서 density 누락의 실제 red다. 이전 [#904 최초 다섯 실패](ISSUE_898_899_FAILURE_ANALYSIS.md)와 보완은 역사 원본으로 보존하고 새 PASS로 덮지 않는다. 기존 일정 View HTTP/SQLite·물리 wheel·focus/virtual keyboard 회귀를 확장한다. 작업중 SCOPED 진단은 최종 exact source admission이 아니며 운영 장치/Owner UAT는 별도다.


## #898/#899 exact f1 뒤 독립 QA 재작업

F898-009~012를 [Primary 원장](ISSUE_898_FAILURE_ANALYSIS.md)에 추가했다. f1 공통3976PASS/기존3SKIP·Docker10단계PASS는 보존하며 실제 plain datecell Editor 종료 뒤 행focus 소실을 F898-010으로 재현했다. 초기 숨긴WBS 가설과 달리 실제는 projected root/rowKey=null이었다. Manager의 f1 Chromium 취소와 병행fast가 남긴 설치cache bytes변화도 따로 BLOCKED로 보존한다. 새source는 visible/hidden Task명×Resource/설비 같은 행focus 회귀와 전체Gate·설치guard를 다시 확인한다.


## #898/#899 legacy 생성물과 전체 source 검증

[F898-013/014](ISSUE_898_FAILURE_ANALYSIS.md)에 진단worktree/HTML의 rootlint 오류와 f4 개별160ChromiumPASS 뒤 snapshotBLOCKED를 추가했다. 제품/testbytes·설치 불변과 별개로 tracked13/untracked16 PNG/JSON도 sourceguard가 거부한다. 4개 기존spec의 출력목적지만 testInfo.outputPath로 옮겨 historical이미지/JSON·assertions/golden·gate를 보존한다. 새 exactsource 전체재검증이 필요하며 oldPASS를전용하지않는다.


## #917 설비 주 관리 공정 선택화

[Primary 원장](ISSUE_917_FAILURE_ANALYSIS.md)에 migration 개수/합성 seed·공정 필터·공유 변경확인·교환 fixture의 최초 실패와 nullable 공유 계약/도메인 producer의 독립 QA 지적 F917-001~007을 추가했다. 기존 실패/event/Markdown bytes는 그대로 유지한다. 구현 중 SCOPED 결과를 최종 source PASS로 승계하지 않으며 직접 migration/logistics/Copy/Template/Resource/WBS/Chromium seam을 확장한다. 최신 실제 검사·게시 상태는 [Work Packet](exec-plans/active/ISSUE_917.md)과 Issue STATUS/FINAL을 따른다.


## #917 검증 보조 조회와 snapshot PNG 오염

[F917-019/020](ISSUE_917_FAILURE_ANALYSIS.md)은 runner 상대 경로 조회 ENOENT 교정과, 원본149 Chromium PASS 후에도 docs PNG 오염으로 최종 snapshot BLOCKED한 근거를 보존한다. 원본/code/env와 테스트 산출물 경계를 구별하며 기존 guard를 완화하지 않는다. Resource Drill의 출력만 testInfo로 이관하고 새 source의 실제 전체 gate가 필요하다.


## #917 runtime probe 및 중단/환경 drift 원본

[F917-021/022](ISSUE_917_FAILURE_ANALYSIS.md)에 빈 If-Match의 기대 상태 오류·같은 후보의 fresh91HTTP 복구, targeted03의67browser 이후 중단/환경 변경을 추가했다. 불완전 run과 이전환경 PASS는 신규 admission에 사용하지 않는다. 기존 실제 CLI/guard를 유지한 동일환경 새전체검증 전 Push/Publish/Close BLOCKED다.


## #917 중단 증거의 root lint 유입

[F917-023](ISSUE_917_FAILURE_ANALYSIS.md)은 중단 snapshot을 source 아래 보존해 생성 JS가 root lint에 유입된 실제 fast04 FAIL이다. 실패 후 전체 증거를 외부0700 경로로 bytes/hash 동일 이관하고 원본 report/log를 보존했다. ignore/guard/선정은 변경하지 않으며 새 source 전체검증이 필요하다.


## #917 최종 제품 검증·게시와 환경 사전 차단

[F917-024](ISSUE_917_FAILURE_ANALYSIS.md)은별도Agent환경지문불일치의실행전BLOCKED와Manager원본환경fresh복원/runtime91HTTP PASS를각각보존한다. F020/021/022/023에는exact제품source `9d0e6b8b0d2f38ea4e287d09c21979e18dfa863b`의새실제복구event를append했다. fast4009Unit·targeted803Unit/149Chromium·Docker/admit·동일OCI정식게시/exactdigest Pull이PASS이며원본실패·중단은불변이다. 최종문서전용gate/독립QA/종료는IssueFINAL을따른다.


## #917 보존 후검산과 Reviewer 보조 조회 교정

[F917-025/026](ISSUE_917_FAILURE_ANALYSIS.md)에494→496태그관측의원본count-only BLOCKED와정확attestation referrer metadata연결검산,Reviewer의파일순서/glob진단오류·교정실행을각각보존했다. 기존494이름/선정9descriptor불변,미선정486descriptor NOT TESTED,개별PUTactor UNKNOWN범위를명시한다. 제품source/검증/권한/CLI변경없이같은후보graph17blobs및독립게시QA가PASS했으며후속문서최종gate/종료는IssueFINAL을따른다.


## #918 Agent 지침 라우팅 소비자

[F918-001](ISSUE_918_FAILURE_ANALYSIS.md)은 모델표를 책임 문서로 이관한 뒤 이전 AGENTS literal을 계속 요구한 실제 targeted/fast FAIL이다. TOML8역할·Manager/effort/read-only/6thread 계약을 유지하고 문서 검사만 AGENTS포인터+AGENT_CONFIGURATION의 동등모델·승격/묵시fallback금지로 이관한다. 최초실패와 새source재검증은 분리한다.

## Issue #891 공통 Markdown baseline 준비 원본

[F891-001/F891-002](ISSUE_891_FAILURE_ANALYSIS.md)는 실제 baseline harness의 catalog ready 누락과 locale 미고정으로 발생한 최초 exit1을 보존한다. 제품 UI의 FAIL이나 최종 source 검증과 구분하며 기존 isolated fixture/submit helper와 ko-KR 고정을 재사용한다. 이후 actual geometry·hover/focus/keymap·resize·locale/undo/source 회귀는 [Work Packet](exec-plans/active/ISSUE_891.md)의 같은 source 실행에 연결한다. 기존 모든 인덱스/event/원장 prefix는 유지한다.


## #891 locale 변경과 내부 번역 상태

[F891-016](ISSUE_891_FAILURE_ANALYSIS.md)은 Task/Issue toolbar2건의 실제 locale 불일치다. 공개 translation 상태를 동일 editor에서 갱신하고 undo/selection/source 보존을 함께 재검증하며, 최초2FAIL과 후속 결과를 구분한다.


## #891 Source 물리키와 긴 본문 경계

[F891-017/018](ISSUE_891_FAILURE_ANALYSIS.md)은 Source redo의 shifted소문자 입력 불일치와 긴본문 내부scroll 경계의 최초2FAIL씩을 보존한다. 실제설치키맵·scroll소유권을 대조해 도구/제품 원인을 구분하고 assertion을 유지한 새 관측·교정 event로 연결한다.


## #891 native125와정확한읽기query

[F891-019](ISSUE_891_FAILURE_ANALYSIS.md)은실제native125검사중readonlyWBS조회POST를mutation으로센TOOLING실패다. 기존정확분류helper와Project/Issuecanonical동등성을재사용하고모든일반POST/PUT/PATCH/DELETE0을유지한다. 원본10PASS/1FAIL과native단일재시험1PASS를구분하며최종same-source gate는별도다. F016~018의Task단일1PASS도제한범위교정관측으로연결했다.


## #891 최종snapshot의protocol예산·client준비

[F891-020/021](ISSUE_891_FAILURE_ANALYSIS.md)은고정6b의Task90초예산소진과Issue coldclient준비누락을구분한다. 약1502protocol관측을atomic batch하고기존action준비를재사용하며모든assertion/timeout을유지한다. 원본44PASS/2FAIL/1interrupted/40notrun과엄격coverage44/43을구별하고새source전체검증전게시를차단한다.


## #891 lint 실행 순서와 legacy 산출물 source 오염

[F891-022/023](ISSUE_891_FAILURE_ANALYSIS.md)은Manager의동시lint/snapshot준비오류와별개legacy#456/#461출력producer의실제sourceguard차단을보존한다. 첫fastFAIL과다음Unit142/Chromium87PASS후전체BLOCKED를구분한다. 완료generated는SHA동일외부보존하고두producer만기존testInfo.outputPath정책으로이관한다. ignore/guard/assertion/timeout변경없이새Head전체gate필수다.


[F891-024](ISSUE_891_FAILURE_ANALYSIS.md)은신규draft의test경로오타로발생한원장validator실패와실재경로교정을보존한다. 기존append-only원본과검사규칙은유지한다.


## #891 보충 hover oracle과 5폭 protocol 예산

[F891-025/026/027](ISSUE_891_FAILURE_ANALYSIS.md)은보충probe의fixedportal/locale선택자원본실패와108geometry·대표12PNG의한정검산,정식targeted03의기존5폭case30초소진을각각보존한다. 86PASS/1FAIL과snapshotguardPASS를구분하며30초/5폭/기능assertion유지한관측batch후새Head전체gate필수다. [F918-002](ISSUE_918_FAILURE_ANALYSIS.md)은원래localmain사전차단과기존ref·사용자Compose/untrackedbytes를보존한새branch정렬이다.


## #891 기존 메뉴의 viewport·native scroll 준비 경합

[F891-028](ISSUE_891_FAILURE_ANALYSIS.md)은menuvisible직후실제document130→108px이동과메뉴count0의기능FAIL을보존한다. 정확닫힘listener는UNKNOWN이며기존publicreadiness/3RAF/Core/native정착검사를재사용해진단한다. closeguard/실제메뉴경로/timeout/5폭/assertion은유지하고새source전체gate전게시금지다. 같은run의#13022.1초PASS와전체86PASS/1FAIL·sourceguardPASS를구분한다.


## #891 최종 exact source와 정식 게시·운영 보조 오류

[F891-029/030/031](ISSUE_891_FAILURE_ANALYSIS.md)에보조조회옵션오타/graphcount자료형오독과정정,원본20분Pull정지BLOCKED및동시성만1로낮춘새빈layout의전수graph/runtime검증을append했다. sourcef45f7c0a25960a34970005cae93bd7b55ace2831의fast4013·영향Unit142/Chromium87·Docker10·admit와독립QA/PASS는원본실패를지우지않는다. 0.147.0/Gitannotatedtag와동일indexsha256:5ac1904dac65ef88c64952b67866a84d078a39dc74bea007f254c7a5a1fa10f8의정식aliases·선정oldrefs/전체이름보존을실제확인했다. 전체과거descriptor/외부CAS/수동UAT/운영배포는그범위가아니다. F028정확listenerUNKNOWN과F029원문stderr/시각미수집을유지한다. 문서전용후속source는별도gate/QA/main반영뒤IssueFINAL에서종료한다.


## #919 운영 배포와 #920 하이브리드 입력 UAT

[#919 원장](ISSUE_919_FAILURE_ANALYSIS.md)은 host 권한거부·격리 fixture 한도·helper 경로·임시 sidecar 정리의 최초 실패와 실제0.147.0 배포/새 백업·호환 migration/데이터 보존을 연결한다. 운영 PASS는 사용자 UAT PASS가 아니다. [#920 원장](ISSUE_920_FAILURE_ANALYSIS.md)은 Windows touch-capable mouse 보고, 같은 이미지의 coarse44 고정 red와 fine32 대조, bootstrap/CDP lifetime·fine content-box 기대 오류를 보존한다. 첫 raw trace가 후속 실행에 덮인 한계도 명시한다. 기존 원본 prefix는 보존하고 같은 최종 source의 새 gate를 요구한다.


[F920-005](ISSUE_920_FAILURE_ANALYSIS.md)은799정식영향132PASS/1FAIL·source/env불변과 첫Source대기/healthtimeout을 보존한다. 단독 cold/warm은둘다PASS라원본내부지연UNKNOWN을남기며, missing-Project GET404준비로개발route비용을분리한다. 원래UI5초/전체180초/91행·viewport·mutation/sourceguard를유지한집중40.9초PASS는새clean전체gate의대체가아니다.


## #920 최종 제품 회귀·정식 승격 사전검증 중단

기존14Issue·115Failure·249event와 원장 Markdown prefix를 보존하고 F920-001/F920-005의 최종 exact 제품 회귀 및 새F920-006을 누적한다. 현재14Issue·117Failure·257event다. [#920 원장](ISSUE_920_FAILURE_ANALYSIS.md)은 원래799의132PASS/1FAIL과 최종df146825의133PASS를 구분한다. 읽기 전용 preflight01 외부143/원인UNKNOWN·정식/운영쓰기0와 새 preflight02 전체 검산을 별도 기록한다. 기존 publisher helper 테스트는 자동 SIGTERM 회귀가 아니며 private operator/AES 원문과 실제 source/digest 근거를 함께 사용한다. 이 후속 문서는 제품/빌드 입력을 바꾸지 않으며 새 이미지 N/A다.


## #920 후속 docs admission의 미실행 차단

F920-008을 추가해 현재14Issue·118Failure·258event다. 앞 절의117/257은 당시 보존된 상태다. source54ff의 공통 fast4013PASS와 실제 targeted 실행이 없는 admission BLOCKED를 구분한다. 새로운 최종 docs source에서 같은 고정 base/include로 공통·실제 targeted Unit·admission을 실행하며 이전 보고서와 dry-run을 지우지 않는다. 제품0.147.1의 게시·배포·Owner UAT PASS와 이 문서 검증 차단은 별도다.

### #922 Phase A 계측 입력

[F922-001](ISSUE_922_FAILURE_ANALYSIS.md#f922-001--잘못된-jsonl-레코드-분류)은 scalar JSONL을 미수집으로 분류한 최초 WIP 실패와 구조 검증 추가 후 재실행을 보존한다. 합성 [CLI 회귀](../tests/scripts/codex-usage.test.ts)가 입력 오류의 분류와 원문 비노출을 확인한다.

[F922-002](ISSUE_922_FAILURE_ANALYSIS.md#f922-002--nextjs-보안-경고로-공통-빌드와-admission-차단)는 Next.js 16.4.2의 공통 빌드 실패와 production audit 및 admission 차단을 기록한다. 영향 Unit과 Docker의 통과는 같은 source의 개별 검사 결과다.

[F922-003](ISSUE_922_FAILURE_ANALYSIS.md#f922-003--v2-동시-하위-실행-한도-해석)은 설치 CLI V2 한도가 root를 포함한다는 합성 실측과 설정값 4로 하위 3개를 검증한 결과를 기록한다.

[F922-004](ISSUE_922_FAILURE_ANALYSIS.md#f922-004--문서-지문-테스트-하네스의-중복-json)은 D/E 검토 하네스 실패와 모듈 import 인수 구분 후 회복을 기록한다.

[F922-005](ISSUE_922_FAILURE_ANALYSIS.md#f922-005--vitest-선택-인자가-출력-경로로-소비됨)은 실제 발견 CLI 인자로 인한 source 변경과 stdout 인자 순서 교정을 연결한다.

[F922-006](ISSUE_922_FAILURE_ANALYSIS.md#f922-006--관측-경로와-승인-자료가-섞인-문서-허용-범위)은 E 독립 검토 결과와 append-only 순수 관측 범위, 실행 경계 회귀를 연결한다.

[F922-007](ISSUE_922_FAILURE_ANALYSIS.md#f922-007--v2-읽기-전용-역할의-부모-권한-상속)은 Codex V2 역할 sandbox 상속 실측과 독립 read-only 실행기·프로필을 연결한다.

[F922-008](ISSUE_922_FAILURE_ANALYSIS.md#f922-008--전체-unit-임시-경로의-git-ancestor-검사-실패)은 기존 게시 검증의 실제 임시 경로 실패와 전용 Git 외부 임시 디렉터리에서 같은 source로 전체 검증을 새로 통과한 결과를 연결한다. 당시 경로가 달라진 원인은 UNKNOWN이다.

[F922-009](ISSUE_922_FAILURE_ANALYSIS.md#f922-009--high-파일럿-내-unit-재실행)은 HIGH 파일럿 실험군에서 실제로 관측된 세 번의 Unit 실패, 하위 프로세스 오류와 하네스 수정 이후 집중 결과에 연결한다.

[F922-010](ISSUE_922_FAILURE_ANALYSIS.md#f922-010--파일럿-구현-토큰-절감-가설-미달)은 파일럿 구현 토큰 절감 가설과 실제 0.94% 결과, HIGH 사용량 증가, 비교 한계와 필수 검증 유지 근거를 연결한다.

## Issue #921 — Issue 설비·유형 선택

[F921-001~004](ISSUE_921_FAILURE_ANALYSIS.md): 이전 환경 차단과 현재 격리 checkout, native migration 기대 목록·신규 fixture 오류를 append-only 보존한다. 새 source의 전체검증·GHCR/종료는 집중PASS와 구별한다. Project Issue/Task handoff/Catalog/nullable 소비자는 [Packet](exec-plans/active/ISSUE_921.md)을 따른다.

F921-005~011에는원장결속/타입/신규fixture/riskfloor/localelocator/mobilegutter/전체migration·보안inventory의실제실패와집중교정을추가했다. 원본source별실패를보존하고SCOPED성공을최종admission으로사용하지않는다.

F921-012~016: 기존출력사전차단,오류건수미확인,합성복구primary-root,재조회disclosure유지,동시실행원본의존성변화를추가했다. targeted02의35PASS/1FAIL/1중단/53미실행과6단계합성복구PASS는각source/환경범위로구별한다. 최종검사는freshinstall/순차실행·기존엄격한audit로재검증한다.

[F921-017](ISSUE_921_FAILURE_ANALYSIS.md)은#891의높이회귀에남은736px폭단언이다. Task폭/높이를보존하고Issue폭1.5배만갱신한다. F921-016은96fresh설치/순차실행에서실제5개dependency동일감사PASS를누적하되전체E2E는별도BLOCKED로유지했다.


#921 재개source의v2캡처locale locator timeout을 [F921-018](ISSUE_921_FAILURE_ANALYSIS.md#f921-018--새-v2-캡처의-언어-의존-selector-timeout)에추가했다. KO5폭뒤EN캡처실패/24PASS·중단64미실행과전체BLOCKED를보존한다. 언어독립동일DOM식별후새source전체검증이필요하며기존원장prefix를수정하지않는다.


#921의기존HTMLtrace가루트lint입력에혼입된 [F921-019](ISSUE_921_FAILURE_ANALYSIS.md#f921-019--보존된-html-trace의-루트-lint-입력-혼입)를연결한다. 기존F898원시산출물배치근거에따라저장소밖에원본을보존하며lint/ignore·admission규칙을완화하지않는다.


## #924 선택적 인계 정책

[F924-001](ISSUE_924_FAILURE_ANALYSIS.md)은 이전 후보 환경의 DNS/Actions/도구 부재와 현 로컬 SHA 수신·live 설정 조회를 구분한다. 기존 원장/index prefix를 보존하며 agent-qa-contract의 실제 합성 Git 회귀로 exact SHA·dirty 보호·create-only/FF/비FF·main drift를 검사한다. F924-002 보조 입력 오류도 원본에 기록했다. 실제 원격 인계/제품 검증/정식 게이트 성공은 각 Issue FINAL에 귀속된다.

## Issue #892 — 고정 UI 번역 source/관리 HTTP 회귀

[F892-001~004](ISSUE_892_FAILURE_ANALYSIS.md)의 집중 컴파일·경로 alias·관리자 fixture·기존 테이블명 불일치를 추적한다. 최종 현행 source의 테스트와 SQLite upgrade/restart/restore 및 기존 #866·#889·#890·#891 소비자 연속성을 [Work Packet](exec-plans/active/ISSUE_892.md)과 연결한다.

F892-005~011은 독립 Chromium locator/의존성, 새 원장 schema, additive migration 기대 목록을 다룬다. 125%·3언어, 독립 브라우저 게시/철회, 여러 일정 View 및 Markdown 초안 집중 결과는 최종 공통 admission과 별개로 기록했다.

F892-012~015에 최신 조회 경합의 재작업, 브라우저 지연 응답 harness, 전체 Unit의 route/spec/영향 인벤토리 실패와 교정을 추가했다. 원격 shard 실행 없이 이미 보존된 역사 수치와 현재 로컬 spec 발견 계약을 검산한다.

F892-016/017은 동일 source의 Chromium 210 PASS/2 FAIL에서 격리 초기화 timeout과 #891 390px 기존 메뉴 정착 경계를 분리한다. 원본·독립 재시험·중앙 pre-scroll과 기존 공개 readiness를 사용한 교정 결과는 [#892 원장](ISSUE_892_FAILURE_ANALYSIS.md)에 보존했다.

F892-018은 원본 Chromium HTML viewer를 보존한 경로가 다음 lint 입력에 포함된 환경 실패다. 259개 오류를 정제하고 해당 HTML 자료를 별도 보존했다.

F892-019는 #456의 세 Chromium 화면 캡처 timeout과 같은 테스트의 독립 비교 결과다. 현재 제품 요구 검증은 [#892 Work Packet](exec-plans/active/ISSUE_892.md)을 따르며 호스트/브라우저 내부 지연 원인은 미확정이다.

F892-020은 Standalone에 포함된 번역 후보 원본 JSON으로 인해 Docker 이미지 정책이 실패한 경우다. 생성 모듈, 사전 대조 테스트, 실제 Docker image policy를 [#892 원장](ISSUE_892_FAILURE_ANALYSIS.md#f892-020--standalone-docker에-번역-후보-원본-파일-포함)과 연결한다.

F892-021은 #924 반영에 따른 최신 main 및 증거 기준 이동이다. 원래 실행의 중단·미실행과 정확 새 기준의 재검사를 [#892 원장](ISSUE_892_FAILURE_ANALYSIS.md#f892-021--로컬-chromium-검증-도중-최신-main-이동)에 연결한다.


## #923 Markdown/계층 설비와 진단 입력

[실패 원장 F923-001~009](ISSUE_923_FAILURE_ANALYSIS.md)은 이전 환경 차단, 실제 heading/marker red와 CSS 회복, caption/숨은행·locale 상위locator·가린외부click·빈문단구조·체크목록 모드차이·baseline CLI 혼용을 분리한다. 기존 #885/#891/#921 원본과 전체index prefix는 유지한다. 기존 Markdown/HTTP·SQLite/Task·Issue/선택 원본 회귀를 확장하고 WIP 4PASS/1FAIL 및 단독 회복을 final admission으로 승계하지 않는다. 실제 exact source·게시/미배포/종료 결과는 Work Packet과 Issue FINAL을 따른다.

[F923-010](ISSUE_923_FAILURE_ANALYSIS.md)은 설치 완료 전 보조 lint 호출 취소를 보존한다. 고정 설치를 확인한 뒤 기존 공통 gate를 순차 실행하며 새 의존성/검증 기준 변경은 없다.

[F923-011](ISSUE_923_FAILURE_ANALYSIS.md)은 exact02의167UnitPASS뒤자가test-results존재로Chromium미시작한환경차단이다. 원본/hash·실제미실행을보존하고새source전체gate를수행한다. 검사/ignore/timeout변경없음.

[F923-012](ISSUE_923_FAILURE_ANALYSIS.md)은 검증 도중 c1bc774e/0.149.0 main 이동으로 중단한 exact03과 원본 ref 보존·최신 prefix 통합을 기록한다. #892 override 경계를 유지한 새 0.150.0 source에서 전체 gate를 수행한다.

[F923-013](ISSUE_923_FAILURE_ANALYSIS.md)은 새 후보 signature를 persisted admin rows에서 찾은 진단 입력 오류다. 기존 공유 manifest/API 계약을 그대로 재사용하며 실제 게시·철회·초안/identity 검증을 유지한다.

[F923-014](ISSUE_923_FAILURE_ANALYSIS.md)은 보조 UI 검산의 이관 경로·baseline 입력 오류다. 실제canonical값으로79개무결성을확인했으나원장추가후새source전체gate를수행한다. exact04중단·미실행/원본을보존한다.

[F923-015](ISSUE_923_FAILURE_ANALYSIS.md)은 빈문단 전제 미확인의 실제목록입력1FAIL이다. 초기본문/native삭제/빈본문assert를강화하고독립3회실제roundtripPASS를보존한다. 기존제품/검사기준불변·새source전체gate별도다.

## #925 관계 폐기 · native migration/공통 소비자

[F925-001~003](ISSUE_925_FAILURE_ANALYSIS.md)의 선행 환경 차단·합성 실험 한계와 WIP 타입/schema/fixture 교정 실패를 보존한다. 실제 제품검증과 same-source admission은 별도다. 기존 원장 prefix는 유지한다.

#925의 독립 DB QA와 실제 recovery 준비 차단·격리 회복은 [F925-004/005](ISSUE_925_FAILURE_ANALYSIS.md)에 append했다. 전체 WIP red/회복과 최종 source admission·운영 제외 범위를 구분한다.

#925 최종 공통 검사의 공유 임시 경로 Git 경계 차단과 전용 TMPDIR 환경 고정은 [F925-006](ISSUE_925_FAILURE_ANALYSIS.md)에 보존한다. 보안 검사를 완화하지 않는다.

#925 간접 Chromium mode 기대와 fixture 전체 importer 매핑 보완은 [F925-007](ISSUE_925_FAILURE_ANALYSIS.md)에 보존한다. exact03 공통PASS와 중단된 browser partial을 새 source admission으로 승계하지 않는다.

## #925 Chromium 전체 실행의 후속 실패

현재 실제 실패193개. [F925-008/F925-009](ISSUE_925_FAILURE_ANALYSIS.md)는 clean bb231d06의452PASS/4FAIL/기존before캡처1SKIP를 보존한다. 현행 계약에 맞춘 기존3개 fixture 기대와 대량 Gantt30초 시간초과를 구분하고, 모든 필수 단언·기존 예산을 유지해 교정/분리재현 후 새 source 전체 workflow를 실행한다.

## #925 좁은 Grid 실제 포인터 실패 추가

현재 실제 실패194개. [F925-010](ISSUE_925_FAILURE_ANALYSIS.md)은exact06의455PASS/1FAIL을보존한다. 저장한page좌표가Task아닌header를클릭한trace에따라동일교차영역의cell상대locator실제포인터를사용하고기존5폭·예산·전체단언을유지한다. 새source전체workflow는별도다.

## #925 legacy 증거 출력 경계 차단

현재 실제 실패195개. [F925-011](ISSUE_925_FAILURE_ANALYSIS.md)은Chromium456PASS뒤snapshot artifact변경으로BLOCKED된최초원본을보존한다. 현행#898출력규칙을8개기존producer에확장하며guard/ignore/단언은그대로다. 새source전체workflow와실제audit가필수다.

## #925 Chromium 캡처 중단과 분리 재현

현재 실패 기록은 196개다. [F925-012](ISSUE_925_FAILURE_ANALYSIS.md)는 exact08의 브라우저 부분 결과와 4건의 캡처 시간초과, 이후 호스트 재시작에 따른 중단, 같은 소스에서 캡처를 포함한 4건의 분리 재현 및 snapshot audit 결과를 기록한다.

## #925 대용량 JSON 원장 Git 읽기

현재 실패 기록은 197개다. JSON 인덱스가 커지면서 발생한 `ENOBUFS`를 기록하고, 기존 Markdown 읽기와 상한을 통일했다. [F925-013](ISSUE_925_FAILURE_ANALYSIS.md)

## #925 390px Task Editor 메뉴 닫힘

현재 실패 기록은 198개다. exact10의 단일 신규 실패, 문서 스크롤의 trace 관측 및 동일 390px 비교를 보존했다. [F925-014](ISSUE_925_FAILURE_ANALYSIS.md)

## #927 UI 정책·admission

[F927-001/002](ISSUE_927_FAILURE_ANALYSIS.md): UI/N_A 선언·동급profile·ID예외·실행coverage 차단, 합성문서과도mapping/동기화중링크실패. [20화면감사](UI_POLICY_AUDIT_927.md)·[Packet](exec-plans/active/ISSUE_927.md). 최종exactsource 재검증과실제제품적합성을구분한다.

[F927-003](ISSUE_927_FAILURE_ANALYSIS.md#f927-003--감사-측정의-첫-열이름-열-구분-교정과-자체-실행-중단): 실제 설비명 열(index2)과 첫 공정 열 분리, 자체 중단/미실행 보존 및 최종 재검증.

[F927-004/005](ISSUE_927_FAILURE_ANALYSIS.md): own trace viewer의 lint 입력 혼입/명시 중단과 기존 #734 상세 POST 단발 pending. 원본 FAIL·미실행·진단 한계를 보존하고 같은 최종 source의 전체 회귀로 재검증한다.

[F927-006](ISSUE_927_FAILURE_ANALYSIS.md): 리소스 등록 geometry/mkdir의 legacy source 출력을 testInfo.outputPath로 이관. 기존 sourceguard BLOCKED/최초 원본을 보존한다.

#927 F927-007: GHCR 쓰기 전 시작 폴더의 PATH drift 차단과 원래 환경 복귀를 [원장](ISSUE_927_FAILURE_ANALYSIS.md)에 보존했다.

#927 F927-008: SHA 생성 후 HTTP2 graph readback FAIL과 원격 쓰기 없는 검증 복구를 [원장](ISSUE_927_FAILURE_ANALYSIS.md)에 보존했다.

#927의 F927-001~008에 `a2ccf37a691decea306a6e73e55de75a5360e67f` 실제 전체 재검증과 정식1.0.1·로컬 운영 증거를 append했다. F927-005 단발 내부 원인은 해결 선언 없이 #930에서 추적한다. [최종 원장](ISSUE_927_FAILURE_ANALYSIS.md).

#927 F927-009: 후속 문서 생성기 verification 누락의 구조 FAIL/교정을 [원장](ISSUE_927_FAILURE_ANALYSIS.md)에 보존했다.

F927-009의 실제 SCOPED 구조 재검증 PASS를 append했으며 최종 문서 commit의 공통/admission은 Issue FINAL에서 별도 결속한다.

## Issue #931 통합 기준정보

[F931-001](ISSUE_931_FAILURE_ANALYSIS.md#f931-001--0043-및-통합-화면-소비자-검증-실패)은 0043 원장·schema, 라우트·번역·화면 정규화 재검증에 연결한다. [F931-002](ISSUE_931_FAILURE_ANALYSIS.md#f931-002--최초-github-조회-실패)에 최초 Issue 조회 실패와 REST 재시도를 보존한다.

[F931-011](ISSUE_931_FAILURE_ANALYSIS.md#f931-011--구역과-공정-미지정에-함께-표시되는-기존-설비)은 원본 1건을 구역 및 공정 미지정 양쪽 경로에서 재조회하는 #726 브라우저 회귀에 연결한다.

[F931-012](ISSUE_931_FAILURE_ANALYSIS.md#f931-012--보관-chromium-산출물이-공통-린트에-포함됨)와 [F931-013](ISSUE_931_FAILURE_ANALYSIS.md#f931-013--이전-화면-복원-검사가-옛-탭-이름을-기대함)은 브라우저 산출물 격리와 통합 탭의 이전 URL·저장 설정 복원에 연결한다.

[F931-014](ISSUE_931_FAILURE_ANALYSIS.md#f931-014--설비-원본-이동-중-숨겨진-대시보드-조회)은 통합 화면 전환 전 확인 ID와 실제 저장 후 대시보드 복귀를 검증하는 #734 사례에 연결한다.

[F931-015](ISSUE_931_FAILURE_ANALYSIS.md#f931-015--담당-리소스-회귀의-이전-표-진입점)은 통합 트리의 담당 리소스 편집, 후보 조회 실패 및 동명 담당자의 원본·저장 차단 보존에 연결한다.

## #928 화면별 식별 정보와 코드 기본 비노출

#927 F927-001~009 및 #931 통합 탐색의 이력을 보존한다. 현재 #928은 #717의 이름·검색·실제 SQLite CRUD, #931의 노드 원본, 물류 유형·국가 캘린더·프로젝트 기준정보·번역 관리의 실제 소비자와 일정 인접 회귀를 선정한다. [현재 화면 및 검증 계획](exec-plans/active/ISSUE_928.md).

초기 격리 차단과 날짜 표의 이전 열 개수 단언 교정은 [#928 실패 원장](ISSUE_928_FAILURE_ANALYSIS.md)에 남긴다.

#928 F928-004에는 전체 Chromium의 캡처·이전 UI 단언·의존성 snapshot 차단과 분리 재현을 기록한다. [실패와 검증](ISSUE_928_FAILURE_ANALYSIS.md#f928-004--전체-chromium-실패-및-dependency-snapshot-차단).

#928 F928-005는 읽기 전용 Milestone의 원문 요청 경로와 #931 통합 트리의 WorkArea 준비를 기존 SQLite 시나리오에 연결한다. [실패와 재검증](ISSUE_928_FAILURE_ANALYSIS.md#f928-005--읽기-전용-milestone과-통합-트리-준비-시점).


## #929 프로젝트·Issue·KPI 업무 밀도

[19개 작업면과 전후 증거](exec-plans/active/ISSUE_929.md)를 기준으로 #490 설정, #869/#923 Issue의 단일 본문 스크롤과 선택 계약, #819/#825 KPI의 조회 상태와 동일 Gantt 인스턴스, #463/#717 Milestone 조회·정확 원문을 다시 확인한다. M01/M02는 #931 통합 M05의 트리 및 원본 탐색 검증으로 연결한다.

[F929-001](ISSUE_929_FAILURE_ANALYSIS.md#f929-001--초기-영향-테스트-선택의-미매핑-입력)은 프로젝트 진입·KPI CSS와 밀도 helper의 실제 영향 소비자를 연결한 기록이다.

[F929-002/F929-003](ISSUE_929_FAILURE_ANALYSIS.md)은 기존 Chromium 포트와 Issue 설비 그룹의 상대 locator를 구분하고, 원본 실패 기록을 유지한다.

[F929-004/F929-005](ISSUE_929_FAILURE_ANALYSIS.md)은 UX-13 증거 연결과 고정 합성 Milestone의 전후 비교 출처를 보완한다.

[F929-006](ISSUE_929_FAILURE_ANALYSIS.md#f929-006--역사-산출물-경로의-영향-선택-조정)은 A03 현행 소비자 선택 및 직접 생성 초안 검사 증거 격리를 기록한다.

[F929-007](ISSUE_929_FAILURE_ANALYSIS.md#f929-007--제거한-프로젝트-설명의-번역-사용처-목록)은 P01 설명 문구의 미사용 분류와 실제 번역 manifest 검사에 연결한다.

[F929-008](ISSUE_929_FAILURE_ANALYSIS.md#f929-008--프로젝트-행-메뉴의-이전-세-항목-단언)은 #928의 요청형 식별 정보, 예전 메뉴 항목 수 단언과 실제 정확 원문 회귀를 연결한다.

[#930](ISSUE_930_FAILURE_ANALYSIS.md)에서 [F927-005](ISSUE_927_FAILURE_ANALYSIS.md)의 Chromium 해제 경합을 추적한다. 직접 검사인 [#734 Task 원본 포커스](../tests/e2e/issue-734-equipment-dashboard.spec.ts)와 공정·System·Resource의 공통 조회를 유지한다. F930-001은 계측 binding 자체의 오류로 원본 증상의 재현에서 제외한다. [설계와 검증 경계](exec-plans/active/ISSUE_930.md).

#930의 실제 UI 재현, 단일 route 수명의 대조 결과, 원본 진단 중단 F930-002와 최초 후보의 subprocess timeout F930-003은 [후속 원장](ISSUE_930_FAILURE_ANALYSIS.md)에 보존한다.

F930-004의 checkout 실행 권한과 Chromium 스냅샷 fingerprint 차단을 [원장](ISSUE_930_FAILURE_ANALYSIS.md#f930-004--브라우저-스냅샷-생성-시-체크아웃-실행-권한-다름)에 보존한다.

[F930-005](ISSUE_930_FAILURE_ANALYSIS.md#f930-005--기존-730-표시-단언이-928-승인-계약보다-앞선-상태)는 #730의 요청형 리소스 코드·ID와 기존 포커스 회복을 연결한다.

[F930-006](ISSUE_930_FAILURE_ANALYSIS.md#f930-006--이전-chromium-실패의-html-viewer가-root-lint-입력에-포함됨)은 이전 Playwright HTML 산출물 격리를 보존한다.

[F930-007](ISSUE_930_FAILURE_ANALYSIS.md#f930-007--730-격리-앱-준비가-120초-안에-끝나지-않음)은 #730 격리 앱의 준비 timeout과 같은 source 단독 통과, 처음 중단·미실행을 보존한다.

[F930-008](ISSUE_930_FAILURE_ANALYSIS.md#f930-008--issue-ui-적용성-선언-누락으로-admission-차단)은 공통·영향·Docker 통과 뒤 UI 적용성 선언 누락으로 차단된 admission과 새 검증을 연결한다.

[F930-009](ISSUE_930_FAILURE_ANALYSIS.md#f930-009--docker의-node-헤더-체크섬-다운로드-연결-시간-초과)은 Docker native 의존 입력의 공식 체크섬 연결 실패를 #751 경계와 연결한다.

[F930-010](ISSUE_930_FAILURE_ANALYSIS.md#f930-010--ghcr-게시-사전검증의-인증-파일명-불일치)은 첫 미게시 사전조건과 같은 검증 OCI의 실제 digest 게시 복구를 연결한다.

## Issue #932 설비 공유 연결

[F932-001](ISSUE_932_FAILURE_ANALYSIS.md#f932-001--task-참조-설비의-workarea-변경과-ac04-충돌)은 Task·기존 Target에서 참조하는 설비의 WorkArea 변경 시 409와 전체 롤백을 보호하는 기존 회귀를 AC04 검토에 연결한다. 기준 SQLite 검사는 통과했으며 [Work Packet](exec-plans/active/ISSUE_932.md)에 Owner 결정 대기와 새 검증 범위를 기록했다.

[F932-002](ISSUE_932_FAILURE_ANALYSIS.md#f932-002--workarea-배열의-uuid-정렬과-테스트-입력-순서-차이)–[F932-006](ISSUE_932_FAILURE_ANALYSIS.md#f932-006--vitest-별칭으로-신규-트리-단위-검사가-수집되지-않음)은 구역 링크 집합, 실제 유형명, dialog 초기 포커스와 Escape, 단위 검사 수집 경계를 연결한다. [UX-13/14](ui-policy/ISSUE_932.json)의 근거는 #762의 같은 source 합성 Chromium 산출물이다.

[F932-007](ISSUE_932_FAILURE_ANALYSIS.md#f932-007--공통-lint의-공유-후보-memo-의존성-불일치)와 [F932-008](ISSUE_932_FAILURE_ANALYSIS.md#f932-008--기존-고정-번역-키와-새-공유-상태-키-충돌)은 공유 후보 계산의 React Compiler 계약과 #892 고정 UI 카탈로그 충돌 목록을 실제 재검증에 연결한다.

[F932-009](ISSUE_932_FAILURE_ANALYSIS.md#f932-009--726-기존-task-브라우저-검사에-이전-409-단언이-남음)은 #726 Target0의 실제 HTTP 200과 Task 관계 및 설비 원본 보존을 검증한다. 기존 Target 전용 409 및 인가·revision 실패는 별도 실제 검사로 유지한다.

[F932-010](ISSUE_932_FAILURE_ANALYSIS.md#f932-010--726-성공-응답-뒤-task-조회의-정상-revision-증가)은 원본 관계를 변경하지 않은 저장 뒤 조회 응답 revision을 최신 값으로 확인한다.

[F932-011](ISSUE_932_FAILURE_ANALYSIS.md#f932-011--선행-milestone-화면의-id-위치와-463-테스트-불일치)은 기준 main의 원문 식별 경로와 #463의 다섯 폭 회귀를 연결한다. [F932-012](ISSUE_932_FAILURE_ANALYSIS.md#f932-012--로컬-chromium-프로젝트-생성-제한에서-retry-after-상한-1초-초과)는 실제 생성 제한과 Retry-After 상한을 구분하며 보호 기준을 유지한다.

[F932-013](ISSUE_932_FAILURE_ANALYSIS.md#f932-013--선행-resource-화면의-펼친-상세와-525-테스트-불일치)은 #525 읽기 전용 리소스 상세의 원문 코드·UUID와 기본 목록 비노출을 현재 #928 UI 경로에서 검증한다.

## Issue #933 공정·설비 전체 개요와 등록

[F933-001](ISSUE_933_FAILURE_ANALYSIS.md#f933-001--트리-소계-순서의-테스트-가정)은 고유 설비·실제 WorkArea·빈 유형과 기존 트리의 표시 순서 검증을, [F933-002](ISSUE_933_FAILURE_ANALYSIS.md#f933-002--931-설비-등록-테스트의-폐기-필드-단언)는 #931 등록 문맥과 구역 링크의 실제 POST 검증을 연결한다. [작업 범위와 D1 전환 분석](exec-plans/active/ISSUE_933.md).

[F933-003](ISSUE_933_FAILURE_ANALYSIS.md#f933-003--설비-등록-권한이-빠진-유형-조회-mock)은 실제 context 권한과 합성 retry 흐름을, [F933-004](ISSUE_933_FAILURE_ANALYSIS.md#f933-004--기준-이미지-메뉴-계측-대상-로케이터)는 읽기 전용에서도 제공되는 메뉴의 Typography 기준 계측을 연결한다.

[F933-005](ISSUE_933_FAILURE_ANALYSIS.md#f933-005--공통-typography-변경의-영향-매핑-누락)는 공통 Typography 및 신규 개요의 실제 소비자 선정과 로컬 검사 전에 차단된 첫 결과를 연결한다.

[F933-006](ISSUE_933_FAILURE_ANALYSIS.md#f933-006--공통-검사-실행-중-sigterm)은 첫 공통 검사 중단과 동일 source 재실행의 실제 결과를 연결한다.


## #933 공용 공정 폐기 후 회귀

[실패 원장](ISSUE_933_FAILURE_ANALYSIS.md)의 F933-007과 F933-008에 0044 이후의 레거시 table 소비와 fixture 회귀, 테스트 경로 및 생성물 선택을 추가했다. 현재 [0044 실제 검증](../tests/server/db/shared-process-retirement.test.ts), [직접 문맥 경계](../tests/server/process-catalog/process-catalog-service.test.ts), [독립 분류 회귀](../tests/server/process-catalog/process-catalog-compatibility.test.ts)로 연결한다. 기존 관측 결과와 최종 동일 source 검증은 별도다.

F933-009는 fast lint와 Chromium snapshot의 로컬 작업 경로 충돌을 보존한다. 생성물을 외부 진단 경로에 보관하고 최종 공통 검사와 영향 브라우저를 순서대로 실행한다. [실패 원장](ISSUE_933_FAILURE_ANALYSIS.md).

F933-010은 직접 WorkArea 원본 수정의 native dialog 초기 포커스를 다룬다. [실제 Chromium 검사](../tests/e2e/issue-725-process-workareas.spec.ts)를 연결한다.

[F933-011](ISSUE_933_FAILURE_ANALYSIS.md#f933-011--읽기-전용-검사에-남은-공용-공정-ui-단언)은 읽기 전용 화면에서 직접 공정과 식별 메뉴를 조회할 수 있고 WorkArea 추가 명령은 제공되지 않는 계약을 검증한다. [#762 공용 패널 폐기와 직접 CRUD](../tests/e2e/issue-762-process-workareas.spec.ts).

[F933-012](ISSUE_933_FAILURE_ANALYSIS.md#f933-012--리소스-group-행의-식별-정보-펼침-경로)은 이름을 눌러 펼친 Group 행의 식별 정보에 접근하는 기존 UI를 5폭 Chromium과 실제 합성 HTTP/SQLite로 검사한다. [#623 보기·키보드와 보존 관계](../tests/e2e/issue-623-resource-mvp.spec.ts).

[F933-013](ISSUE_933_FAILURE_ANALYSIS.md#f933-013--설비-대시보드-원본-수정의-구역-선택-단언)은 D2 원본 편집의 실제 PATCH가 두 WorkArea 관계를 보존하는지 검증한다. [#734 브라우저](../tests/e2e/issue-734-equipment-dashboard.spec.ts).

[F933-014](ISSUE_933_FAILURE_ANALYSIS.md#f933-014--같은-source-docker-다운로드와-플랫폼-바이너리)는 Docker 다운로드·플랫폼 바이너리 실패와 같은 source의 유효 재실행을 연결한다.

[F933-015](ISSUE_933_FAILURE_ANALYSIS.md#f933-015--excel-chromium-산출물의-source-snapshot-덮어쓰기)는 #529의 실행별 다운로드·스크롤 증거 보관을 검사하고 과거 추적 JSON을 보존한다. [#529 브라우저](../tests/e2e/resource-excel-export-ui.spec.ts).

[F933-016](ISSUE_933_FAILURE_ANALYSIS.md#f933-016--운영-볼륨-읽기-전용-online-backup-차단-및-안전-재시도)은 실제 운영에서 0044 적용 전 차단, 이전 앱 정상 복구, 새 백업·격리 복원과 전진 전환을 연결한다. [#912 백업·복원 검증](../tests/scripts/sqlite-backup.test.ts), [0044 적용·롤백 검증](../tests/server/db/shared-process-retirement.test.ts), [운영 전환](DEPLOYMENT.md#933-20-운영-전환).

## Issue #934 — 관계 검색과 등록 버튼

[Work Packet](exec-plans/active/ISSUE_934.md)·[실패 원장](ISSUE_934_FAILURE_ANALYSIS.md)에서 I01 computed 프로파일과 I02 검색어·확정값 구분, 계층, 오류·재조회 및 기존 #921/#923·#891 소비자의 실제 검증을 확인한다.

## Issue #935 — 오늘 날짜축 사전시험

[Work Packet](exec-plans/active/ISSUE_935.md)과 [실패 원장](ISSUE_935_FAILURE_ANALYSIS.md)의 F935-001~003에 합성 fixture 교정, 미래 작업만 있는 날짜축의 오늘 가시성 실패, 자동 범위 조정 후보의 주 표시 오류와 원본 코드 대조를 보존한다. 기존 Task reveal·Coordinator/port·조회 화면·자정/locale 회귀는 후속 검증 대상이며 현재 PASS가 아니다. 설계 결정 전 제품 변경·게시·운영·종료는 차단한다.

Owner 승인 뒤 [F935-004~008](ISSUE_935_FAILURE_ANALYSIS.md)에 초기 날짜축 경합, 조회 합성 자료, 날짜 칸의 클래스 재사용, 재초기화 뒤 멤버십 보존과 비교 환경 오류를 추가했다. [브라우저](../tests/e2e/grid-task-start-reveal.spec.ts)와 기존 작업 시작점·조회 화면을 다시 확인한다.

## Issue #936 공정·설비 관리의 세로 스크롤

[F936-001~005](ISSUE_936_FAILURE_ANALYSIS.md)는 기준의 세로 스크롤 세 곳, 비활성 일정 박스의 overflow, 합성 입력 및 검사 재측정 경계를 기록한다. 기존 [실제 M05 검사](../tests/e2e/issue-762-process-workareas.spec.ts), [#869](exec-plans/active/ISSUE_869.md), [F931-008](ISSUE_931_FAILURE_ANALYSIS.md#f931-008--좁은-화면의-이전-workarea-테스트-조작), [F933-005](ISSUE_933_FAILURE_ANALYSIS.md#f933-005--공통-typography-변경의-영향-매핑-누락)를 함께 조회한다.
