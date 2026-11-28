# Issue #923 실패 원장

## F923-001 — 이전 ChatGPT 환경의 제품 검증 차단

[원격 재개 댓글](https://github.com/planner77/masterGantt/issues/923#issuecomment-7235556692)의 DNS 실패·제품 checkout/Docker/gh 부재를 보존한다. 기준 main111a897b/0.148.0을 정적으로 조사하고 ZIP 후보를 만들었지만 코드 bytes는 현 세션에 없다. SCOPED transpile4파일/순수10assertions/합성CSS10조건은 실제 제품 PASS가 아니며 당시 전체 제품 gate/GHCR는 NOT TESTED다. 실제 exit 숫자·정확 원본 source 지문은 미수집으로 보존한다.

후속: #924 정책 완료 뒤 handoff/issue-923의 분석 후보64581a59(tree7654f01e, baseline18b8da1e)1파일을 create-only 보관하고 exact SHA를 별도 worktree로 수신했다. main 불변·Actions=false·새Run0·보호/권한/PR/단일 writer를 검산했다. 제품 코드 ZIP 적용을 주장하지 않고 실제 기존 구현을 확장한다.

## F923-002 — 진단 시작 전 공용 포트 점유

기존 Playwright config의3100 포트를 다른 로컬 작업이 사용하여 실제 테스트 시작 전 exit1. 다른 프로세스를 중지하지 않았다. WIP 진단은 원래 config와 기존 isolatedApplication fixture를 재사용하는 저장소 밖 임시 config(webServer 미사용)로 각 임시 포트를 할당했다. 정식 same-source workflow/port/snapshot/환경 검사는 그대로 적용한다. 진단 PASS를 final admission으로 승계하지 않는다.

## F923-003 — 실제 제목/목록 표시 red

제품 baseline64581a59에 진단 테스트만 추가하여 실제 MDXEditor를 실행했다. H3/H4/H5/H6 모두14.4px, H1/H2 비율과 bullet/number marker none으로 실제1FAIL(exit1). toolbar는 실제ul/li와 Markdown 원문을 생성하여 명령 실패 가설과 구별했다. SCOPED CSS만 보완한 동일 재현은1PASS(exit0), H1~H6=21.6/19.44/18/16.56/15.48/14.4px,650굵기,disc/decimal/check none을 관측했다. 전역 Preflight/제목과 본문 전용 typography 부재의 충돌을 CSS 범위 한정으로 교정했다. 강제 remount/원문 치환이나 명령 어댑터 교체는 없다.

## F923-004 — 밀도 probe가 검색 caption과 숨은 행을 선택 행으로 집계

wip01 실제4건중1PASS/3FAIL, 첫실패는 검색 caption19.5px에 선택행34px 기준을 적용했다. 선택 checkbox 행34px와 실제영역142/495.5px는 관측됐다. 기존 checkVisibility 패턴과 checkbox 포함label/scrollclip을 재사용하여 숨은 details의 캐시rect 및 caption을 제외했다. 기능·선택·저장·timeout 단언은 유지한다. baseline 실제 영역231/786px와 PNG 원본을 보존한다.

## F923-005 — 언어 전환 뒤 한국어 Task dialog locator 고정

wip01 Task 도움말은 실제EN toolbar가 Markdown syntax help로 바뀌었으나 상위 locator가 한국어 작업 정보 이름을 고정하여90초 timeout. native dialog[open]+고정 Description ID로 같은 editor를 식별하고 locale별 버튼/팝업의 실제표시 단언은 유지했다. 마지막 외부클릭용 입력에도 없는id 대신 실제name을 사용한다(이 id 오기는 정적발견이며 실행FAIL로 과장하지 않는다). 제품 locale 보존 실패와 구별한다.

## F923-006 — 팝업 아래 가린 입력 중앙을 외부 클릭 대상으로 선택

wip01 Issue 도움말의 외부닫기 검사가 패널에 가린 title 중앙을 클릭하려다90초 timeout. 실제trace는 helpExample subtree의 pointer interception이다. 자연스러운 외부 target의 가시 왼쪽 가장자리로 클릭하고 force/timeout/닫힘/focus/쓰기0 단언은 바꾸지 않았다. wip02는 혼합선택/제목목록/Task·Issue 도움말4PASS(exit0), ko/en/vi×5폭과 실제원문/identity/Escape를 확인했다.

## F923-007 — 빈 문단 단축 입력 probe의 기존 list 구조 잔존

wip03은4PASS/1FAIL. rich.fill("")이 text만 지워 앞선bullet구조를 유지했고 그 안의1.문자를 새빈문단의number명령으로 오인했다. error-context에 pressed bullet 및listitem의1. Shortcut item이 관측됐다. 매 입력 전 기존 공용toolbar로 list를 해제하고 ul/ol0을 명시단언한 뒤 빈 문단에서 다시 입력한다. 제품 명령·단축키·기존fixture/timeout은 유지한다.

## F923-008 — 체크 목록의 모드별 입력 문법 호환 경계

wip04 actual1FAIL(exit1): 시각적 편집에- [ ]를 순서대로 입력하면- 뒤공백에서bullet로 변환되어[ ]가문자로남는다. 설치MDXEditor4.3.3/Lexical CHECK_LIST는root paragraph에서[ ] 뒤공백을 지원하며 이미list안에서는block transformer가실행되지않는다. 설치공식transformer를재사용해빈문단[ ]입력을검증하고원문에는표준- [ ]를유지했다. ko/en/vi도움말에이차이및취소선/표의Source입력→Visual전환을명시했다. wip05의실제단일검사는1PASS(exit0): bullet/number/check단축·toolbar전환/해제/check/uncheck·nativeHTTP/SQLite저장/재열기/readonlyH1~H6·marker/disabledcheck·쓰기0. 새로운engine/shortcut/의존성은추가하지않는다.

## F923-009 — baseline 보충 측정의 다른 Playwright 설치 혼용

제품불변별도baselineworktree에서가시행수보충측정을준비하며923CLI와baseline의Playwright test 인스턴스를혼용해test.use suite오류/No tests found(exit1). 제품검사는미시작이다. baseline자체cwd/설치CLI로교정하고별도원본로그를보존한다. 제품/정책/원래test조건변경이나정식gate완화는없다.

## 결과·원본 경계

SCOPED 원본은 LOCAL:923-baseline-markdown, LOCAL:923-markdown-css-fixed, LOCAL:923-wip01~05, LOCAL:923-baseline-count에 접근 제한 보존한다. WIP source는64581a59 위 dirty구현/테스트이며 full지문미수집·정식gate전이다. Next가만든next-env/tsconfig의격리types경로만확인하여진단뒤원복했고제품변경을PASS로숨기지않았다. 현재최종정확source전체fast/targeted/Docker/admit·live일반mainPush·정식GHCR의실제결과는IssueFINAL에서별도기록한다. 실기기/AT/OwnerUAT·운영배포는미실행이다.

## F923-010 — 의존성 재설치와 보조 ESLint 호출 순서 오류

Manager가npm ci완료확인전에별도집중npx ESLint를시작하여실행파일이일시없었고npx가미설치eslint10.16.0을제안한뒤--no-install에의해취소(exit1)됐다. 설치/검증을동시에호출한보조순서오류이며새ESLint설치나업그레이드는없다. 재설치완료exit0를확인하고고정node_modules의ESLint9.39.5로다시검사한다. 정식same-source전체fast는그뒤에만시작하며원래검증/설치감사기준은불변이다.

## F923-011 — 최초 진단의 test-results 잔존으로 최종 Chromium 시작 차단

exact a223018f의fast4061PASS/기존3SKIP·Docker10PASS뒤targeted Unit13파일167PASS였다. Chromium은시작전Existing E2E resource: test-results로BLOCKED(exit1), source/env stable. 원인은처음기본config진단이포트점유로시작거부된뒤남긴자가생성test-results/.last-run.json한파일이다. mtime/bytes/SHA256을확인하고디렉터리전체를LOCAL:923-exact02-owned-artifacts로이동보존했다. 실제브라우저PASS/전체admission으로표시하지않는다.

검사/ignore/timeout/guard는바꾸지않았다. 새source전수검증을위해이전자가생성.next/.runtime-tools도같은private보존위치로이동했다. 기존사용자checkout/타검증프로세스/과거report/검증OCI는보존한다. 실패기록을append한새정확source에서기존fast/targeted/Docker/admit를다시수행하며이전sourcePASS를승계하지않는다.

## F923-012 — 검증 도중 최신 main/정식 버전 이동

2026-11-28 원격main이18b8da1e에서c1bc774e408aaf573e062a0b841811b980a1b295(#892,0.149.0)로이동했다. Manager는같은source를더검증하여미검증통합을Push하지않고자기workflow PID에SIGINT를전달했다. exact03 b3863548 fast는Unit중단/BLOCKED(interrupted=true,exit1;Unitexit null),build/후속targeted/Docker/admit미실행이다. 실제fast report completedAt09:54:05.278Z와중단raw로그를보존한다.

원본local/issue-923=b3863548와원격handoff/issue-923=64581a59를보존하고최신main에서별도local/issue-923-main-sync를만들었다. 원래18b→b386변경patch를three-way로적용하여최신MDX override동기화/DB/API/다른원본을보존했다. CHANGELOG·기계index·Regression Markdown의분기추가는최신main prefix를원본으로유지하고F923원본을그뒤에같은필드/event순서로append했다. 과거sourceSHA/실패기록은바꾸지않는다.

버전은다음MINOR0.150.0으로변경한다. 새도움말의고정문구는기존mdx.ui manifest/overrideLookup에연결하고기존AppCatalog소비자label을접근성list이름으로재사용한다. 별도번역DB/엔진/manifest/검증예외는없다. 새registry·실제게시/철회·초안/identity/쓰기0회귀를추가한다. 새base c1bc774e와최종source에서전체fast/targeted/Docker/admit·live설정/일반FF를다시수행하며oldsource증거는현재admission에사용하지않는다.

## F923-013 — 새 번역 소비자 회귀의 admin records 입력 오해

최신main통합뒤단위11PASS/lintPASS,새실제게시회귀는6.4초에초기entry조회undefined로1FAIL(exit1). GET /api/i18n/admin의records는저장된초안/게시원본만담고신규정적후보목록은기존공유manifest를사용한다. 빈DB에새mdx.ui:helpTitle row가이미있을것으로가정한테스트입력오류다. 원래관리UI와동일한getOverrideEntry의source signature로첫명령을구성하고HTTP저장/게시/철회·실제열린도움말·초안/identity/쓰기0단언은유지한다. 신규API나서버가짜성공은없다.

## F923-014 — 보조 UI 증거 검산 입력의 경로·baseline 오류

exact04 source792e6c1a/basec1bc774e의fast4083PASS/기존3SKIP·targeted175Unit/91ChromiumPASS와source/envstable을보존한다. 그뒤Manager가보조ui_evidence.py에이미runner가이관한browser-source/test-results를지정하여directory missing/BLOCKED(exit1),다음에는잘못된baseline792e6c1a를지정하여출처불일치FAIL(exit1)했다. 실제canonical artifact는targeted/report.json의artifacts가가리키는targeted/test-results이며baseline은고정c1bc774e다. 제품·fixture·PNG/manifest·검증기코드는변하지않았다.

같은실제source792e6c1a/basec1bc774e와canonical경로로교정한원래검산은exit0,79개v2 EVIDENCE_VERIFIED_NOT_UAT/observedFailures0이다. 최초두원본·교정로그와summary를LOCAL:923-ui-evidence-exact04에보존한다. OwnerUAT/실기기/AT미실행을PASS로승격하지않는다.

필수원장동기화가source변경을만드므로exact04Docker진행중자가workflow PID1009966에SIGINT를보내중단했다. Docker BLOCKED/interrupted=true(completedAt2026-11-28T10:37:11.089Z),admit미실행이다. 원본전체보고/HTML/PNG/OCI준비물과자가.next/.runtime-tools는저장소밖LOCAL:923-exact04-preserved로이동보존한다. 다른작업/사용자checkout·원래검사/ignore/timeout/skip는변하지않는다.

REUSE_DECISION=EXTEND/KEEP_UNIQUE유지. 이기록의새source에서는기존workflow fast→targeted→docker→admit전부새실행한다. 앞의PASS를새source에전용하지않고#922의문서관측allowlist를임의확장하지않는다. 최종검산입력은실제report.artifacts·manifest.sourceSha/baselineSha를읽어사용한다.

F923-014 원장 편집중 첫 validator는 새PASS event의verification 결속4필드 누락을 FAIL로탐지했다. 원본 제품결과를바꾸지않고실제source/environment/imageDigest=null/backupId=null의결속을추가하여구조를교정했다. 이편집중오류도원본로그LOCAL:923-F014-ledger-initial로보존하며기존validator/원장prefix불변이다.

## F923-015 — 목록 단축 입력 검사의 빈 본문 전제 미확인

exact05 source04ef09a4/basec1bc774e에서fast4083PASS/기존3SKIP,영향175UnitPASS뒤실제Chromium90PASS/1FAIL(exit1,completedAt2026-11-28T11:04:45.276Z),source/envstable이다. 새목록검사의첫단축입력expected Shortcut item에fixture잔여hort synthetic description.이붙었다. trace는초기rich본문에fill("")후빈문단확인없이keyboard.type을호출한순서를보존한다. 제목/도움말·나머지90개회귀는PASS이나전체targetedFAIL이며Docker/admit미실행이다.

공통helper의visible만으로본문준비를가정하지않고해당검사에초기shortMarkdown891본문확인을추가했다. Lexical이소유하는본문은nativeControlOrMeta+A/Backspace로삭제하고toHaveText("")로빈문단을확인한뒤동일단축입력을실행한다. 실제keyboard경로/전제단언을강화한테스트입력교정이며제품/MDX명령/shortcutengine·timeout/retry/skip/기존목록·저장단언변경없음. 원인은fill과초기상태동기화의진단입력차이로한정하며사용자실제삭제실패로확대해주장하지않는다.

교정WIP06은동일원래90초제한/단일worker/retries0에서실제HTTP/SQLite roundtrip을repeat-each3으로독립실행하여3PASS(exit0,14.5/15.2/15.4초,total1.6분). 단축·toolbar/check·저장/재열기·readonly단언을그대로통과했다. 이SCOPED dirty결과는최종admission대체아님. Next가생성한격리types경로만확인하고진단뒤복원했다. 원본exact05report/trace/HTML/PNG·자가.next/.runtime-tools는LOCAL:923-exact05-preserved,집중3회원본은LOCAL:923-wip06에보존한다. 새최종source에서전체workflow를다시수행한다.
