# Issue #925 Work Packet — 제어·조율 관계 폐기

## PLAN / REUSE_REVIEW

- Primary [#925](https://github.com/planner77/masterGantt/issues/925), AC1~AC7와 2026-11-28 Owner의 구현·일반 main FF·고유 SHA/정식 GHCR·수동 종료 위임을 적용한다. 운영 배포, 실제 운영 DB migration, rolling/latest 변경은 제외한다. 선행 #912/#922/#923/#924 CLOSED를 실제 조회했다. [#923 FINAL](https://github.com/planner77/masterGantt/issues/923#issuecomment-7238844569)을 회귀·정식 게시 기준으로 재사용한다.
- workflow_mode=LOCAL_ONLY. 선행 ChatGPT 분석 기준과 최신 main은 `3fc0918e85a4adf2034251043101e35c5828c05b`, package/lock0.150.0, migration0041이다. 인계 원격 branch/commit은 없고 요구하지 않는다. 새 worktree `local/issue-925`에서 기존 사용자 checkout의 branch/dirty/untracked를 보존했다.
- execution_mode=SINGLE, spawn0. Manager 단일 writer: src/DB migration/직접 영향 tests/docs/package/lock. 실제 세션 신원 Codex GPT-6 계열이며 세부 런타임 모델/effort 메타데이터는 미제공(설정값을 실제값으로 주장하지 않는다). HIGH: 파괴적 forward migration, 공통 WBS 원장·Template·공유 DTO/UI·번역 소비자. 독립 migration/집계 QA가 필요하면 정확 source를 고정한 read-only 검토만 최소 위임하고 근거를 추가한다.
- REUSE_DECISION=EXTEND, TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 기존 migration transaction/checksum ledger, logistics CRUD/Task 직접·상속/Target archive resolver, WBS ledger/query/snapshot/transport, Copy/Template graph validation/ID mapping·transaction, Excel, i18n registry/override, Workspace navigation normalization 및 deterministic prepr/publisher/recovery CLI를 확장한다. 새 원장/계산기/runner/관계 대체 모델은 만들지 않는다. Owner 요청이 재사용 및 폐기 positive→absence/거부/보존 검사 전환의 승인 근거다.
- layer는 System 인스턴스의 controller/coordinator 관계 검증 값이며 글로벌 System Type catalog에는 없다. 유형·scope/Resource 역할/Task 관계는 유지한다. 독립 업무 의미 또는 유지 데이터의 모호성이 발견되면 해당 부분 구현을 차단하고 판단을 요청한다.
- 초기 운영 읽기 전용 조사: better-sqlite3 readonly 연결, 관계 equipment/system1행, coordination0행, System1행, Template1행, integrity=ok/FK오류0. 사용자명·업무 원문·경로·원시 DB/로그는 공개하지 않는다. Template 버전 분포와 호환 이전 exact digest/backup·격리 복원은 추가 조사·실증 대상이며 아직 NOT TESTED다. 운영 source에 migration/쓰기/복원하지 않는다.
- version 후보0.151.0(MINOR, 폐기 계약에 대한 기존 0.x 버전 정책 확인 및 게시 직전 registry/Git tag 충돌 확인). package/lock/CHANGELOG 동기화 후 final source를 고정한다.

## 소비자 inventory / 설계

| 영역 | 기존 생산·소비자와 변경 | 보존·호환 경계 |
| --- | --- | --- |
| DB | 0042: 두 관계 테이블 DROP 후 Systems.layer DROP COLUMN, 기존0041까지 checksum 불변 | 0042는 FK toggle/부모 DROP 없음. 41→42 FK ON, fresh의 기존0039 runner 재사용은 실패 원장 참조. processes/roles/task links/Target archive/translations/0026 guards·ID/UUID 전수 비교 |
| API | logistics DTO/contract/handler/service/repository 및 두 관계 endpoint 제거, 폐기 field/mode 명시 거부 | Task의 systemLinks/direct/inherited/effective/summary는 유지. Origin/session/If-Match/foreign/stale/atomicity 유지 |
| UI | project-logistics-management/workspace-navigation/readonly, dashboard 설정·표·도움말·fetch 제거 | legacy master.relations는 입구에서 master.systems(비표시시 schedule)로 정규화, 기존4기준정보/6관점·#921/#923/#892 유지 |
| 집계 | wbs-task-ledger/dashboard-core/query/transport/snapshot·6대시보드의 조율 확장 제거 | 유효 직접/Summary/Target archive 연관, 같은 Task 교차 분석, Task/Assignment dedup·전체/빈/미연결·Gate/Capacity/공수·상세/Excel 유지 |
| 전송 | Copy/Template graph/service/contracts/Excel inventory, 신규Template8에서 관계/layer 없음 | v2~7의 폐기 필드만 명시 제거. v7/8 nullable process·나머지 ID/번역/역할/WorkArea/원자성 보존. 현행 일정JSON은 기존 경계 유지 |
| i18n | ko/en/vi 관계 전용 키/manifest/published override 소비자 제거 | 다른 override·자유 입력·도메인 번역 보존. 과거 migration/완료 Issue·원장과 한정 구버전 변환/음성 테스트는 역사·호환 예외 |

## AC_TEST_COVERAGE / 검증 계획

- AC1: 기존 project-logistics-management/workspace-tabs/readonly·i18n 및 dashboard Chromium을 EXTEND. 3언어×5폭(390/768/1024/1440/1920), 구URL/저장/뒤로가기/keyboard·DOM/fetch0, focus/overflow, Gantt identity/viewport·CRUD를 확인한다.
- AC2: logistics contract/service/handlers·WBS query/transport 음성 및 source/routes/SQL inventory. 일반 controller/controls/coordinates·Task links는 제거 범위로 기계 치환하지 않는다.
- AC3: tests/server/db/database.test.ts와 기존 #917 migration seam을 EXTEND. 실제 native SQLite fresh/41→42·0/다수/공유/비활성/legacy·전체 보존 snapshot·trigger/FK/index·failure rollback/restart/checksum·#912 backup/이전 exact digest 격리 복원. 합성 실험6PASS는 SCOPED 전달 사실이며 제품 PASS/admission이 아니다.
- AC4: 기존 wbs-task-ledger/acceptance 및 issue-735/system/equipment/KPI/resource/milestone·Excel suites를 EXTEND. 명시 MCS만 선택, 다른 ACS/설비 Task 확장0, 공통 Task/Assignment1회·빈/미연결/fullGate/Capacity 검산.
- AC5: 기존 logistics/optional-equipment/task-logistics-links/Target/Task Editor/Issue selector·i18n suites KEEP_UNIQUE. #917/#921/#923/#892의 실제 HTTP/SQLite 및 권한·revision 회귀 유지.
- AC6: 기존 Copy/Template graph/service/Excel/현행JSON suites EXTEND, v2~8와 field-only 변환·원자성/유효 ID mapping 확인.
- AC7: inventory와 문서 동기화, append-only 실패 원장/Regression Index, 기존 controlled launcher의 `node scripts/verify-prepr.mjs --mode=workflow --issue=925 --base=3fc0918e85a4adf2034251043101e35c5828c05b` 및 필요한 실제 include/fullChromium 선정. clean exact commit/동일 source·fixture·lock·환경의 fast/targeted/docker/admit와 publishAllowed=true가 필수다. 최초 실패/SCOPED 결과를 final admission으로 승계하지 않는다.
- qa_method=OWNER_MANAGED_LOCAL(현재 독립 QA 미실행), independent_qa=N/A. 최종 판단 전 HIGH migration/집계의 독립 검토 필요성을 재평가한다. 필수 FAIL/BLOCKED/NOT TESTED/UNKNOWN/drift는 Push/Publish/Close 차단.

## DOCUMENTATION_SYNC 계획 / 게시 gate

UPDATED 대상: DESIGN, REQUIREMENTS, ARCHITECTURE, LOGISTICS_DOMAIN_DESIGN/IMPLEMENTATION_GUIDELINES/ROLLOUT, PROJECT_UX/UI_UX_GUIDELINES, API/DB_SCHEMA/WBS_TASK_LEDGER, 관련 Dashboard/Task/Copy/Template/Import/Export/I18N/사용자 가이드, TEST_PLAN/CHANGELOG/active PLAN/본Packet/실패 원장/Regression Index JSON·MD. 항목별 최종 UPDATED 또는 N/A(reason)를 추가한다. 역사·기존 Migration checksum·실패 원본은 보존한다.

GitHub live 초기 조회: Actions.enabled=false, actor push/admin=true, openPR0, Ruleset24043042 active/bypass[]/deletion+non_fast_forward, classic protection 인증404. 실제 Push 직전 재조회와 최신main ancestry/FF·exact admission을 요구한다. 원격 SHA/새자동Run0 재조회 후 #909 publisher와 #923 정식 승격 절차로 동일 검증 OCI를 재빌드 없이 sha-fullSHA→1.0.0/annotated Git tag→exact Pull/API/SQLite restart smoke한다. 기존 tags·rollback digest를 보존한다. 실행 전 단계의 제품검사/게시/종료는 NOT TESTED/NOT PUBLISHED이며 미리 PASS로 기록하지 않는다.

## 버전 결정 보완 — 현행 MAJOR 정책

최초0.151.0은 Owner 요청의 검토 후보였다. CI_CD §4는 호환되지 않는 API/교환 형식 변경에 MAJOR를 요구한다. 이번 폐기는 public DTO/endpoint/요청 mode와 Template 신규 형식을 변경하므로 최종 후보를1.0.0으로 정렬한다. 이는 Owner의 실제 버전 정책에 따른 정식 게시·종료 위임 범위다. 기존0.150.0/immutable tag는 보존하고 새 exact1.0.0/annotated v1.0.0·고유 SHA만 게시한다. rolling/latest·운영 배포는 제외한다. registry/Git 부재는 게시 직전 다시 검산한다.


## LOCAL_IMPLEMENTED / 검증 source 동결 준비

Manager 단일 writer를 유지했다. 독립 DB 안전성 검토만 기존 read-only qa_docs 세션으로 위임했다(동시1/누적1, 네이티브 spawn0). HIGH migration·공통 집계의 별도 시각이 필요했다. 최초 independent_qa=FAIL/BLOCKED와 수정 내용은 F925-004에 보존하며 최종 source 후속 검토 전 PASS로 승격하지 않는다. qa_method=OWNER_MANAGED_LOCAL+INDEPENDENT_SCOPED_REVIEW.

WIP 전체 Unit 4101PASS/0FAIL/기존 default opt-in3SKIP는 원인 교정 확인이며 최종 source admission이 아니다. 최종 실제 결과·source SHA·manifest/증거·게시 digest는 self-reference 없이 Issue FINAL에 결속한다. 이 Packet의 검증 계획과 이전 NOT TESTED는 해당 시점 기록이다.

실제 운영 read-only 조사·Online Backup/AES-GCM verify/격리 restore 및 대응 이전 exact digest의 API/auth/SQLite restart smoke를 수행했다. source111a897b/schema40의 운영 원본에는 쓰지 않았다. 최신0041 fixture의 보존/실패 rollback은 별도 native 제품검사다. 실제 데이터 원문·암호문·키·경로는 공개하지 않는다. 암호화 backup ID/대응 digest는 F925-005에 결속했고 final candidate의 복원 사본 upgrade는 후속 gate다.

현재 잔존 폐기 문자열은 입력 거부, legacy navigation/storage/template 변환에 한정한다. 별개의 글로벌 project-master 관계(Business Unit/Product/Site), Task systemLinks, Gantt/DOM controls, Calendar layer는 제거 대상이 아니다. 현재 소스의 SQL에 폐기 테이블 소비자는 없고 과거 migration 및 old-schema fixture만 역사 예외다.

DOCUMENTATION_SYNC: UPDATED — DESIGN, REQUIREMENTS, ARCHITECTURE, LOGISTICS_DOMAIN_DESIGN, LOGISTICS_IMPLEMENTATION_GUIDELINES, LOGISTICS_DASHBOARD, WBS_TASK_LEDGER, PROJECT_UX, UI_UX_GUIDELINES, API, DB_SCHEMA, RESOURCE_KPI_DASHBOARD, TASK_EDITOR, ISSUE_27_COPY_PROJECT, IMPORT_EXPORT, EXCEL_EXPORT, IMPORT_SCHEMA, JSON_IMPORT, I18N_OVERRIDES, I18N_PHASE_B/C, PROJECT_ISSUES_USER_GUIDE, TARGET_RESOURCE_USER_GUIDE, MILESTONE_USER_GUIDE, TEST_PLAN, LOCAL_PREPR, CHANGELOG, active PLAN/LOGISTICS_ROLLOUT, 본 Packet, ISSUE_925_FAILURE_ANALYSIS, REGRESSION_INDEX MD/JSON. N/A(reason) — CI_CD/DEPLOYMENT(현행 exact archive·digest·backup·복원·수동 gate 재사용, 운영 정책 변경 없음), SECURITY/LOGGING/HTTP_OPERATION(비밀·권한·로그·proxy 계약 변경 없음), I18N_PHASE_A(원본 fallback 정책 유지), SCHEDULING_ENGINE/COUNTRY_CALENDAR_DATA(일정 산식/캘린더 원본 변경 없음), VBA_EXPORT(폐기 물류 관계를 생산하지 않음), history·완료 Issue Packets·0001~0041(역사/기존 checksum 보존).

UI_EVIDENCE_CONTRACT: 기존 captureSyntheticUiEvidence v2를 사용해 합성 fixture edit/readonly×KO/EN/VI×5폭의 폐기 DOM/fetch0·4메뉴·URL/저장값·keyboard/history·동일 Gantt identity·문서 overflow를 기록한다. 기존 Chromium 회귀가 viewport/Task 수정/권한/Issue/번역을 검증한다. 자동 Chromium은 Owner UAT·보조기술·실제 기기 실증을 의미하지 않는다.

독립 QA 후속2회차는 이전 DB보강을 확인하고 AC4 동일0041 관계DB→0042→공통WBS 연결 검사를 요구해 FAIL을 유지했다. 기존 migration suite를 확장해 직접/Summary/archive/공유 Task4·Assignment4/4MD와 다른 ACS·설비-only 제외를 검증했다(13PASS, SCOPED). 최종 고정 source에서는 read-only QA 후속1회와 전체 controlled workflow로 확인한다. 외부 역할 동시최대1/누적2(후속 예정1), 모든 쓰기는 Manager만 수행한다.

독립3회차는 immutable ca33aeca의 AC4 동일 upgrade DB→공통 WBS 보강 소스를 PASS로 검토했다. 초기 DB6실험/이전보강 확인/AC4 보강 검토의 범위와 두 최초 FAIL을 F925-004에 분리 보존한다. 최종 execution_mode=SINGLE+MINIMAL_INDEPENDENT_QA, qa_method=AGENT_LOCAL(범위한정), independent_qa=PASS(소스 DB·집계 검토만), 외부 read-only 동시최대1/누적3·native spawn0. 설정 요청sol/high와 실제 metadata 미제공을 구분한다. 최종 제품·게시 admission은 실제 같은 exact source 보고서로 판단한다.

정식 workflow를 우선 시도했으나 다른 작업이 소유한3100 포트로 prepare 단계에서 차단됐다(F925-003). 이 환경에서 기존 실행기의 fast/docker는 독립 실행하고, 포트 해제 후 같은 final source/controlled Node launcher·base·fixture·환경으로 targeted/admit를 연결할 수 있다. LOCAL_PREPR의 기존 모드만 사용하고 포트 gate/서버 보존/선정/필수 검사를 완화하지 않는다. workflow의 미실행과 개별 실제 모드 결과는 구분 보고한다.

full 관련 Chromium 선정은 실제136개(89 Unit/Integration 직접·인접/47 Chromium 전체파일)다. Task 물류/권한·저장·수정·복사/JSON·Issue·3언어 관리·기준정보4/대시보드6·Milestone/Gantt/View/viewport·Resource/Calendar 소비자를 포함한다. 새 #925 matrix는 edit/readonly×3언어×5폭을 수행한다. 비선정 독립 화면은 해당 producer/consumer 영향이 없는 기존 실행기 판정이며 전체 제품 Chromium을 실행했다고 주장하지 않는다. 최종 actual selection·case 수·환경·잔여 skip/미실행은 같은 source report/Issue FINAL에 기록한다.

최종 controlled launcher는 env TMPDIR=<Git밖 소유자0700 전용925 임시루트> node로 고정한다(F925-006). source/base/fixture/lock/PATH와 이 TMPDIR를 fast/targeted/docker/admit/고유SHA publisher/정식승격에 동일 적용한다. 기본임시루트의이전FAIL과 새환경PASS를 구분하며 이전source/환경결과를 admission으로승계하지 않는다. 실제 경로는 private 보고서에만 보존한다.

F925-007 추가 inventory로 #730/#737/#719와 Milestone HTTP fixture 실제11개 importer를 보강했다. API warm-up/mock·서비스 내부의 폐기 positive를 없애고 부재/거부·systemIds 생략=전체/명시선택·미연결 의미와 원시 Task/Assignment·공수 검산을 유지했다. 이전136개 선정은 당시 계획이며 최신 actual selection을 최종보고에 사용한다. 전용TMPDIR의 exact03 공통4108PASS/buildPASS·targetedUnitPASS/Chromium38partial은 역사 증거로 보존하고 새 finalsource 전체실행으로 대체한다.

현재 실제 운영 readonly 재조회는 schema40·관계equipment/system1행/coordination0·System1·TaskSystemLinks2·unversionedTemplate1·integrityok/FK0였다. 기존암호화backup의복원사본에서 실제unversionedTemplate1개의정규화가폐기3필드만제거하고나머지입력을보존하며 프로젝트생성이성공함을 native서비스로검증했다. probe의모든쓰기는사본outertransaction에서rollback했고운영쓰기0이다. 원문자료는private에보존하며 finalcandidate의동일backup격리upgrade/이전digest복원검산은별도gate다.

exact04의 최신 실제 선정은144파일(89Unit/55Chromium 전체파일), UNKNOWN0/missing0이다. 공통4109PASS/buildPASS·targetedUnitPASS 뒤 Chromium452PASS/4FAIL/기존before전용캡처1SKIP로BLOCKED였다. F925-008/009에 최초결과를보존하고 현행fixture교정과대량Gantt분리재현 뒤새finalsource전체workflow를요구한다. 기존skip/timeout/retry/단언은완화하지않는다.

F925-008/009분리case4PASS(대량Gantt20.4초)는진단audit경로BLOCKED와분리기록했다. 제품Gantt수정/timeout증가/skip추가는없다. 최종source는기존workflow의정상snapshot경로·같은전용TMPDIR에서전체fast/targeted/docker/admit를새로실행하며분리결과를admission으로승계하지않는다.

exact06(bd8c1e86)의전체4109PASS/buildPASS·targetedUnitPASS/Chromium455PASS/1FAIL/기존before1SKIP를F925-010에보존했다. #925matrix·이전수정3건·3000행Gantt21.5초는PASS였고추가실패는좁은Grid fixture의오래된page좌표클릭이다. cell상대실제포인터교정외제품Gantt/기존예산/단언은변경하지않고새source전체검증으로판단한다.

F925-010의기존5폭/fullscreen1case는cell상대실제포인터교정후13.7초PASS, snapshot/dependency audit/sourceStablePASS였다(SCOPED). 새finalsource의전체workflow결과와정식게시·복원증거는Issue FINAL에exactSHA/보고checksum/digest로결속하며소급PASS나서로다른source결과합산을하지않는다.

exact07(67721056)은전체4109PASS/buildPASS·targetedUnitPASS·Chromium456PASS/0FAIL/기존before1SKIP뒤legacy8producer의source경로PNG/JSON으로snapshot auditBLOCKED였다(F925-011). 기존출력정책에따라case별outputPath로출력만이관하고역사자료/제품입력/단언/guard를그대로유지한다. 제품검사성공과admission차단을구분하며새source전체workflow로판단한다.

legacy출력8producer의전체112case는교정후PASS이고snapshot/dependency audit/sourceStablePASS였다(SCOPED). 새source의동일launcher·base·전용TMPDIR 전체workflow에서판단한다. 최종실제검사/보고checksum·mainSHA/정식digest·복원·미배포범위는Issue FINAL에결속한다.

exact08의 공통 검증은 4,109 PASS와 빌드 PASS였다. Chromium은 캡처 실패 4건을 포함한 부분 실행 이후 호스트 재시작으로 중단됐다. 같은 소스에서 캡처를 포함한 동일 4건과 snapshot audit가 분리 실행에서 통과했다. 기존 조건으로 최종 전체 검증을 재개한다. [F925-012](../../ISSUE_925_FAILURE_ANALYSIS.md)

exact10은 4,110 공통 검사와 영향 Unit 1,237건이 통과했다. Chromium에서 기존 화면 캡처 4건은 통과했고, 390px Editor 메뉴가 문서 스크롤 후 닫혀 1건이 실패했다. 준비 스크롤의 최소 교정과 분리 비교를 원장에 남기고 새 최종 소스를 전체 검증한다. [F925-014](../../ISSUE_925_FAILURE_ANALYSIS.md)

폐기 화면 inventory 재확인에서 사용되지 않는 E2E Workspace 탐색 helper의 관계 분기를 제거했다. 기존 53개 import 소비자에는 해당 분기 호출이 없었다. 기존 기준정보·대시보드 탐색 경로는 동일하며 영향 검사는 #925의 기존 Workspace 및 물류 선택에 포함한다.
