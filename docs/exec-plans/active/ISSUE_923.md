# Issue #923 Work Packet — Markdown / 설비 계층 선택

## CANDIDATE_PREPARED — 분석 인계 (DRAFT_NOT_VERIFIED)

- Primary [#923](https://github.com/planner77/masterGantt/issues/923), 정책 [#924](https://github.com/planner77/masterGantt/issues/924) CLOSED/main 적용 뒤 인계. baseline main `18b8da1e96cf2e03f3120c2be105c1564ecaaf35`, version0.148.0. 인계 ref `handoff/issue-923`; exact 후보 commit/tree와 live 원격 영수증은 Issue 댓글에 기록한다. 이번 후보 변경 파일은 이 Work Packet 하나다.
- workflow_mode=CHATGPT_HANDOFF(Owner 명시 요청), execution_mode=SINGLE, spawn0. ChatGPT Manager가 원격 Issue 본문/댓글7235556692의 분석을 우선 재사용한다. 댓글의 ZIP/8개 코드 후보 bytes는 현 세션에 없으므로 코드가 인계·적용됐다고 주장하지 않는다. 분석만 인계한 뒤 로컬 Manager가 기존 실제 구현을 확장한다. 후보는 제품 구현/검증/PASS가 아니다.
- Owner 기존 후속 요청은 분석/설계/구현/테스트/문서/정식GHCR/필수gate 뒤 수동 종료이며 현재 요청은 Handoff Branch/후속 구현이다. 운영배포·rolling/latest 변경은 미승인. 제품 버전 후보0.149.0(기능 추가 minor), 정식 version/고유sha 게시. 정확 범위는 기존 승인과 CI_CD를 따른다.
- 위험 HIGH: issue-equipment-selector의 기존 영향 mapping floor HIGH 및 공통 Markdown editor/상태·언어/권한 인접 회귀. DB/API/인증/canonical/저장 형식/의존성·Gantt 변경 비범위. 구현writer=수신 뒤 로컬 Manager 한 명. 쓰기 범위 src/features/markdown/*, 기존 issue-equipment-selector/project-issue CSS, i18n, 영향 테스트/문서/package version. 서버/DB는 검증만.
- REUSE_DECISION=EXTEND, TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 기존 #885/#891 DescriptionField/MDXEditor/DescriptionLists/tooltip/overlay/MarkdownDescription, ContextHelp native popover 패턴, #921 selector의 fetch/revision/initialized/value/미확인수·재조회·오류·DTO/resolver를 확장. 새 editor/설비 master/migration/의존성/runner 없음. #922 SINGLE/결정적 workflow·필수같은source gate 유지.
- AC01/02: 실제 MDXEditor/읽기 본문에서 H1>H2>H3>H4>H5>H6, 일반 bullet/number/check DOM marker·명령/keyboard/source/undo/저장roundtrip. 전역/toolbar/중첩UI에 영향 없는 범위 CSS. 실제 재현 후 원인 확정.
- AC03: 원문 모드 오른쪽 문법 도움말을 ko/en/vi·두모드·native Task top layer에서 접근. 기존 tooltip 계약/실제 지원 문법만 표시, Escape 우선닫힘/focus복원·외부닫기/내부scroll·초안/source/undo/resize/쓰기0.
- AC04/05/06: 단일 설비유형→설비 disclosure/native checkbox 계층. 유형code/명시UUID 독립·복수/혼합·미래자동포함·중복제거·유형해제시명시UUID보존·전체snapshot전환/none; Task effective dedup초기값1회·수동초안/접힘/locale/재조회오류보존. Fine34/coarse44px, 이름우선/보조code/model, 검색숨은선택/빈유형/비활성/nullable공정/fleet/권한·412 보존.
- AC07: 동일 합성fixture의 실제 before/after 높이/가시행·PNG+geometry,5폭390/768/1024/1440/1920·ko/en/vi·fine/coarse·작은높이/긴문자열·키보드/ARIA/overflow. 실기기·AT/native125% 미실행은 별도표시. 기존69rem/sticky/scroll·title/draft/Gantt identity 보존.
- AC08: 기존 project-issues/issue-726-task-logistics/Task editor/i18n/description-translations/server Markdown/실제HTTP·SQLite 회귀를 우선 확장. 기존 assertion/timeout/retry/skip/guard 유지. 같은clean exactsource/고정base/환경에서 기존 workflow fast→targeted→docker→admit, live 설정/일반mainFF→승인된 exactOCI/정식version→수동종료. Product fingerprint 실험은 재사용 승인 아님.
- 관련 원장 #885/#891(F016~018/F020~028)/#921(F013/015/016/018/019), #920F008, Regression Index를 조사했다. 기존 원본 보존, F923-001 이전환경 DNS/도구 부재·SCOPED 합성 결과를 새source/실행과 혼동하지 않는다. 로컬 수신 후 기존 ISSUE_LEDGER 계약에 append한다.
- DOCUMENTATION_SYNC 계획: DESIGN/UI_UX/PROJECT_ISSUES_USER_GUIDE/TASK_EDITOR/REQUIREMENTS/TEST_PLAN/CHANGELOG/본Packet/실패원장·RegressionIndex. API/DB_SCHEMA/LOGISTICS_DOMAIN_DESIGN/SECURITY는 계약불변이면 N/A(reason). 코드작성 전 설치Next 내장CSS/use-client, MDXEditor4.3.3공식문서/실제exports/theme/keymap을 대조한다.
- 실행/미실행: 이 분석후보의 제품 typecheck/lint/unit/build/MDXEditor/HTTP·SQLite/Chromium/Docker/admission/GHCR 전부 NOT TESTED. #924의 정책검증PASS는 #923제품검증이 아니다. 다음 담당=로컬Manager, 수신 exactSHA/main/diff·공개보안/단일writer 확인 뒤 HANDOFF_ACCEPTED 또는 REWORK_REQUIRED. branch 자동삭제/재작성 금지, 추가 인계는 같은ref의FF만.

## HANDOFF_ACCEPTED / 로컬 구현·최종 검증 계획

- 정책main18b8da1e 확인 뒤 분석후보64581a591088cdb4e11105166c74f4a4dbaac29b/tree7654f01ea788cc967956f89250d236ee67b75060를create-only보관·기록SHA fetch/worktree로수신했다. [인계 영수증](https://github.com/planner77/masterGantt/issues/923#issuecomment-7236675018). main불변/Actions=false/권한/보호·PR0/새Run0확인. 추가 branch쓰기·자동삭제없음. writer=로컬Manager단독/SINGLE/spawn0. qa_method=OWNER_MANAGED_LOCAL, independent_qa=N/A(실제별도독립검토없음). 실제모델/effort별도메타데이터미수집.
- 구현: 본문/읽기한정제목scale·listmarker, 공통toolbar뒤로컬도움말/기존안전renderer·nativepopover·ko/en/vi, 유형→개별의단일disclosure/독립checkbox·검색/필터·compact34/44. 기존selector fetch/revision/initialized/미확인수·재조회·DTO/resolver/선택규칙을보존했다. 새서버/DB/의존성/Ganttwriter/shortcutengine없음.
- 실제재현/단독회복및보조오류는[F923-001~009](../../ISSUE_923_FAILURE_ANALYSIS.md). 실제WIP02 4PASS, WIP03 4PASS/1FAIL, WIP05 1PASS는SCOPED다. 최종제품검증의대체아님. 5폭×3언어의Task/Issue 도움말·coarse설비및v2 PNG/geometry를수집했다. source/dirty/selection/undo/길이/disabled/table/code/plain·HTTP/SQLite/readonly·canonical보존은기존+확장회귀로최종다시검증한다. 실제touch/AT/OwnerUAT미실행.
- version0.149.0:하위호환도움말/계층선택기능추가MINOR,package/lockroot일치. 기존정식0.148.0및등록0.149.0부재를인증inventory로사전조회했다. Owner의정식게시·종료위임에따라exactGit annotated v0.149.0과GHCR0.149.0/고유sha만사용한다. rolling/major/minor/latest·운영배포는미승인·N/A. 게시직전다시충돌/source/권한/보호를검산한다.
- DOCUMENTATION_SYNC UPDATED:DESIGN/UI_UX/PROJECT_ISSUES_USER_GUIDE/TASK_EDITOR/REQUIREMENTS/TEST_PLAN/CHANGELOG/이Packet/실패원장·RegressionIndexJSON/MD. N/A:API/DB_SCHEMA/LOGISTICS_DOMAIN_DESIGN/SECURITY/LOGGING(기존저장/권한/AST불변),ARCHITECTURE/activePLAN(새엔진/모듈경계변경없음),scheduling/calendar/import/export/VBA/i18n-phase문서(키추가만,언어저장계약불변),AGENTS/HANDOFF_WORKFLOW/QA/LOCAL_PREPR/CI_CD/GITHUB_OPERATIONS(새#924/#922정책재사용),DEPLOYMENT/HTTP_OPERATION(배포/네트워크설정변경없음). UI_EVIDENCE기존v2helper/validator재사용.
- AC_TEST_COVERAGE:AC01/02=project-task-editor-persistence실제MDX/readonlycomputed+명령/단축+HTTP/SQLite roundtrip,AC03=Task/Issue 두모드·3언어5폭도움말/focus/원문identity/쓰기0+description-translations실제AST예제,AC04/05/06=기존#921 real issue-726/선택·Task효과/혼합·미래동적/권한/오류/retry·project-issues,AC07=기존i18n/폼/resize/native125%+새fine/coarse5폭3언어v2증거,AC08=같은고정baseline·cleanexactsource fast→targeted→docker→admit 및live mainFF/정식GHCR/수동종료. selected/excluded/unknown과실제count/환경은기존runner원본을따른다.
- baseline density 실제접힘231px/펼침786px 대비 구현WIP142/495.5px,선택행44→34px(fine),coarse44px유지. 전체목록은18rem단일내부scroll로높이를절약한다. baseline보충/최종source의painted가시행수와면적·trace/PNG·선정소비자원본은LOCAL:923-baseline-count및최종workflow에보존하고원격FINAL에서집계한다. 숫자를UI수용/전체gatePASS로해석하지않는다.
- 최종source고정뒤기존workflow를같은launcher/env/base18b8da1e에서순차수행한다. 이문서는실행전계획과SCOPED관측이며PASS선기록아님. 최종SHA/count/fixture/env/admission/main/OCI/digest/정식tag및미배포는동일source를변경하지않는원격Issue FINAL에고정한다.

- baseline 보충 실제1PASS(exit0): 제품64581a59의 별도worktree/자체CLI에서 같은#921 realHTTP/SQLite fixture를 재실행했다. 접힘 computed230.5px/paintedcheckbox행0, 펼침785.5px/완전가시행10(전체11행모두44px)을 JSON/원본PNG로 보존했다. 앞의231/786은 raster PNG 반올림 높이다. 최종후보는선택행34px와단일scroll영역의실제완전가시행/전체영역높이비율도동일fixture에서대조한다. 빈유형은부모의0건표시만유지하여중복빈행안내를반복하지않는다.

- 실행계획 보완: 다른 로컬 작업의3100포트점유로workflow일괄사전검사가차단될환경이다. 기존LOCAL_PREPR의개별모드fast→targeted→docker→admit를같은고정source/환경에서순차실행한다. fast후포트가비면targeted의원래e2eSafety/3100/snapshot검사를그대로수행하며타서버를중지하거나sharedserver검사를우회하지않는다. 기존결정적runner/원문집계/선정·admission은그대로재사용하고신규runner/gate/재사용예외를만들지않는다. F923-010보조설치/lint순서오류는원본에보존했다.

- exact02 a223018f의fast4061PASS/기존3SKIP·Docker10PASS는보존한다. targeted는167UnitPASS뒤자가test-results원본때문에Chromium미시작BLOCKED(F923-011). 원본/자가build출력을private위치로이동보존하고이기록을append한새source에서전체gate를다시수행한다. 실제원본실패·미실행을지우거나이전PASS를재사용하지않는다. 현재3100포트는이전작업완료로해제됐으며원래검사로진행한다.

## 최신 main 정렬 / 0.150.0 Work Packet 보완

- actual main c1bc774e408aaf573e062a0b841811b980a1b295(#892,0.149.0) 이동을확인하여exact03을중단(F923-012)했다. 최신source의I18N_OVERRIDES/MDX override/manifest·소비자계약을읽고통합했다. 원본localbranch b386와remotehandoff645는보존하며별도local/issue-923-main-sync에서원래변경을three-way재사용했다. 최신main의원장/JSONprefix와#892구현을유지하고F923원본만append했다.
- base는c1bc774e로갱신,새버전0.150.0(MINOR)·고유SHA/정식GHCR0.150.0/annotatedv0.150.0으로정렬한다. 앞의0.149.0은이전관측/계획이며이미존재하는정식버전은재사용하지않는다. rolling/latest/운영미승인유지. 실제최신taginventory/권한/설정은write직전다시검산한다.
- REUSE_DECISION=EXTEND/TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE: 기존#892 descriptionUi/manifest/overrideLookup을새도움말고정문구에도적용한다. 정적Markdown예제/단축키메타데이터는유지하며별도DB/API/번역관리화면은만들지않는다. 기존MDXoverride동기화코드를보존했다. tests/lib/i18n-overrides와실제HTTP/SQLite i18n-overrides.spec에registry·게시/철회·열린도움말/초안/identity·쓰기0회귀를추가한다. 기존소비자유형/명령/placeholder/locale/API권한검사불변이다.
- DOCUMENTATION_SYNC에I18N_OVERRIDES추가UPDATED,현재API/DB/schema41은최신main그대로이며우리diff에서변경없다. base이동전oldsourcePASS·미실행·중단은현재검증에사용하지않고새same-source전체workflow fast→targeted→docker→admit를수행한다. 최종보고는실제새SHA와기존원본·fixture/env/선정·미실행을구분하여IssueFINAL에기록한다.

- 최신main통합집중검사:manifest/예제/기존override단위2파일11PASS,lintPASS. F923-013의입력교정뒤실제HTTP/SQLite새번역게시·철회1PASS(exit0),열린Task도움말제목·초안·DOMidentity보존/Project·Task명령0을확인했다. 이검사에서는의도한global번역관리명령을실행했으므로전체네트워크mutation0으로표시하지않는다. 앞의도움말표시전용회귀는모든mutation0을별도로검사한다. 이역시SCOPED이며새finalsource의공통/영향/Docker/admit는별도다.

- F923-014: exact04 fast4083PASS/기존3SKIP·targeted175Unit/91ChromiumPASS,보조검산입력두오류뒤79개v2무결성exit0. 원장동기화때문에자가Docker를중단/BLOCKED·admit미실행으로보존했다. 기록추가새source에서전체gate를다시수행하며원본PASS를재사용하지않는다. UIvalidator는runner이관후실제artifacts경로와고정basec1bc774e를사용한다.

- F923-015: exact05 fast4083PASS/기존3SKIP·175UnitPASS·Chromium90PASS/1FAIL/source-envstable,후속Docker/admit미실행. 목록단축입력전에초기fixture확인·native전체선택/삭제·빈문단assert를추가했다. 실제roundtrip독립3회PASS/retries0는SCOPED다. 원본을보존하고새source전체workflow를재실행한다. 제품/timeout/skip/guard변경없음.
