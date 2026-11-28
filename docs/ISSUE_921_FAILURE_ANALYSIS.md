# Issue #921 — 누적 실패·검증 원장

기준main5d840bd99d62ddbc8a74352fcc1362de8cacbf37, HIGH. 이전 초안·원격댓글은 제품 검증이 아니다. PR/Actions/자동 Finalizer 미사용. 각 결과의 source/범위를 기계 인덱스에 보존한다.

## F921-001 — 이전 실행 환경 차단

이전 댓글6895025413: checkout/deps/DNS/Docker/GHCR 미가용
- historical-environment / LOCAL_PREP / BLOCKED: 이전 환경 DNS 실패, 실제 제품 검증 미실행; 격리 draft Node6/Python6은 제품 PASS 아님
- current-checkout-available / LOCAL_PREP / PASS: 현재 main=HEAD=5d840bd9; 격리worktree npm ci exit0/711packages; Node/npm/Docker 가용. 기존 환경 실패를 삭제하지 않음

## F921-002 — 기존 migration 기대 목록 갱신 누락

0040 추가 후 기존0032/0033 업그레이드 기대목록이0039에서 종료
- unit01 / UNIT / FAIL: 14개 중12PASS/2FAIL; 새0040 기대목록 누락

## F921-003 — 신규 검증 fixture의 private read 환경과 Task 생성 입력 오류

직접 handler private GET fixture APP_BASE_URL 미설정 및 Summary 입력/parentExternalId 사용
- unit02 / UNIT / FAIL: 21개 중19PASS/2FAIL; privateGET401과InvalidTaskInputError

## F921-004 — migration 직접 소비자의 버전·schema 목록 갱신

0040 tables/indexes/runner version에 맞춘 기대값 정합성 필요; 기존0039 graph 검사는39로고정
- unit03 / UNIT / FAIL: 5files:51PASS/6FAIL; version/count/table목록5개 및 F921-003 Task fixture1개
- unit04 / UNIT / FAIL: 실제5files57tests:56PASS/1FAIL; indexes목록의신규이름4개누락
- unit05 / UNIT / FAIL: 2files46tests:45PASS/1FAIL; 인덱스목록사전순서불일치
- unit06 / UNIT / PASS: 3files97PASS/0FAIL; 최초 실패 소비자와 validator 집중 재검증. 최종source전체PASS아님

## 현재 게이트

LOCAL_IMPLEMENTED=WIP, LOCAL_VERIFIED=NOT TESTED, MAIN_PUSHED=NO, GHCR=NOT PUBLISHED, 운영=NOT DEPLOYED(미요청), CLOSED=NO. 최종 same-source 결과 전 Push/게시/종료 금지.

## F921-005 — 원장 PASS 결속 필드 누락

node scripts/verify-issue-ledger.mjs exit1: 신규SCOPED PASS 두event의 verification source/environment/image/backup 결속 누락4오류. 실제 테스트 실패와 구분하며 필드를 수집 원본과 일치시키고 검산을 재실행한다.

## F921-006 — clean fast01 TypeScript5오류

427d9ef6 fast01 FAIL: nullable Task ID1, DTO mock3, discriminated Task fixture1 타입오류. version/discovery/links/ledger/deps PASS 뒤 Typecheck FAIL; Unit/lint/build/Docker는 이run에서 미실행. 같은source/환경stable. 타입교정 후 새candidate에서전부재실행.

실제 stage=STATIC, status=FAIL, exit=1. 원본source 427d9ef603ec12f9e4742f58b8808f748fb033e1; 새source 전체 gate를 대체하지 않음.

## F921-007 — 영향매핑 신규 테스트의 risk floor 기대오류

unit07:2files73tests중72PASS/1FAIL. 신규case가LOW를자동HIGH로상향할것으로기대했으나기존selectImpact는명시risk가floor아래면throw하는계약. 기존fail-closed정책을유지하고HIGH양성+LOW거부를분리해assert. 제품오류아님.

실제 stage=UNIT, status=FAIL, exit=1. 원본source 427d9ef603ec12f9e4742f58b8808f748fb033e1; 새source 전체 gate를 대체하지 않음.

## F921-008 — 신규실제Chromium의Task탭진입fixture오류

SCOPED 427d9ef6별도worktree 실제#921흐름:direct/상속/legacy4UUID검증뒤물류탭에서Issue등록버튼을조회하여240초timeout. 기존버튼은작업정보탭에있음. 준비helper뒤작업정보탭을명시선택하도록교정; timeout/assertions완화없음.

실제exit1;trace/error-context는별도진단worktree test-results에보존. 최종source검증아님.

## F921-009 — locale회귀의dialog한글이름locator오류

SCOPED427d9ef6오류복구case에서VI전환후한글dialog명locator로checkbox조회실패. 실제accessibilitysnapshot에는checkbox checked유지. 제품draft초기화가아니며titleinputidentity로dialog고정locator를사용하여locale독립assert를유지. 최초#921Chromium2FAIL/0PASS.

실제exit1;trace/error-context는별도진단worktree test-results에보존. 최종source검증아님.

## F921-010 — 좁은화면기존gutter의geometry기대불일치

SCOPED e1fc2288 e2e02: 신규2case중오류복구1PASS/실제흐름1FAIL.390px기존media폭374px와기대358px불일치. 기존42rem이하gutter1rem을유지하는oracle로교정.후속e2e03실제흐름1PASS/34.7s:direct+inherited+legacy4UUID,5폭×3언어geometry,125%상당PNG,혼합저장/Task해제후초안/동적유형추가/all→개별→none/PATCH/물류원본불변. 최종gate아닌SCOPED실행.

## F921-011 — 전체Unit에서최신migration및보안routeinventory누락

clean e1fc2288 fast02:322files/4024cases=4013PASS/8FAIL/기존opt-in3SKIP; typecheck/lint/version/discovery/links/ledger/deps PASS,UnitFAIL로build미실행.7개기존migration최신기대0039와신규GET1개보안inventory누락.기존graph/checksum/권한단언유지하며0040과read정책inventory추가. source/env stable.

### F921-011 후속 unit09

9files118tests=117PASS/1FAIL. 최신migration7소비자와Issue선택ProjectCopy제외PASS. routeinventory실제소스등록후동일테스트의명시expected목록도갱신이필요했다. 최초실패를유지하며기존정책/권한단언은완화하지않는다.

### 후속 집중 회복과 최종 후보 경계

unit10은 실제3files90PASS, unit11은 실제1file22PASS다. unit11은0040혼합규칙·비밀번호를populated native backup→새파일restore→Issue비밀번호PATCH→restart/ledger/integrity/FK검사로확인했다. e2e03의실제15geometry/혼합저장성공과오류복구의e2e02성공은별도SCOPED결과다. 새clean source의전체fast/targeted/Docker/admission은실행전이고위초기상태를전체완료로읽지않는다. 실제최종검증·게시·수동종료근거는Issue#921 STATUS/FINAL에정확SHA/보고서/digest로누적한다.

## F921-012 — Chromium사전기존출력경로차단

targeted01: 영향Unit527PASS뒤기존playwright-report때문에browser미시작. 앞선--list가만든빈HTML보고서만저장소밖에보존했다. 기존사용자파일/검사조건변경없음.

## F921-013 — 조회실패대상수를0으로보이는정적발견

7cf코드검토에서source가없거나실패해도resolve(empty)0을현재대상으로표시함을발견. 실패를0건으로치환하지않는AC4에맞춰loading/error/미준비는ko/en/vi미확인으로표시하고기존오류복구Chromium에단언추가. 실제코드정적발견이며새브라우저회귀는실행전.

## F921-014 — 복구fixture가primaryGit프로젝트계약을누락

외부합성fixture recovery01:old-runtime단계FAIL/steps0,code RECOVERY_EXECUTION_FAILED. CLI기존계약이primary .git디렉터리/backup ignore를요구하는데빈synthetic project root를준비했다. 실제운영경로를사용하지않고새합성primary Git root/ignore를준비하여재실행. 최초private proof 보존.

## F921-015 — 설비재조회가disclosureDOM을제거하여펼침상태소실

targeted02의#921 source-error/retrycaseFAIL: loading조건에서선택기details를unmount하여재조회후접힌상태가됨. snapshot은선택유형1/대상1로draft보존을보여주지만checkbox가숨겨져단언실패. source가있으면선택기DOM을유지하고loading/error에서는내부fieldset만disabled로교정. source오류의미확인표시도함께검증한다.

## F921-016 — 동시fast가snapshot캡처후원본설치bytes를변경

targeted02 audit: before/copied/originalAfterCopy/snapshotAfterRun hash5f0dfc00717fdf7c257b937ca8a83c267c0c79ef4b2188e857ac8215d7973e32; originalAfterRun c9cc2a3d46083fe9060b451c50f102712426db3d1bf1de3013874a5e97f1f07e,totalBytes43감소,fileCount34108동일. 동시fast03 Unit의.vite/vitest/results.json갱신과시각이겹치며최근수정파일로그에해당cache관측. snapshotdeps는종료후정리되어후속전체비교는무효(allmissing)였고개별bytes원인을확정하지않는다. 최종freshnpmci및fast→targeted→Docker순차실행으로실제완전한dependency audit PASS를다시요구하며guard를완화하지않는다.

## F921-017 — 기존 #891 높이 회귀의 Issue 폭 기대 누락

96a9e38f 최종집중실행은90계획중38PASS/2FAIL(900·1200)/1중단(1600)/49미실행. Issue의실측1104px는요구69rem이나기존회귀가736px을기대했다. Manager가자기runner/Playwright를중단하고trace/보고서를보존했다. Task1120px과모든높이단언은유지하고Issue만736×1.5 및실제폭ratio증거로갱신한다. 범위누락은테스트정합성문제이며새source전체검증을다시실행한다.

### F921-016 순차설치감사 회복

같은96source의source/index/허용Next출력과원본·복사5개dependency hash가52818afae8ee1b36248792280b34cb86da872c7db734335599d495a7f93b91e5로일치했다. validateSnapshotAudit 실제exit0이며앞선환경차단을규칙완화없이해소했다. 전체E2E는위폭기대FAIL로BLOCKED다.


## F921-018 — 새 v2 캡처의 언어 의존 selector timeout

77ed969b의 최신 main 통합 후보에서 fast는4058PASS/기존opt-in3SKIP·type/lint/build PASS, 영향Unit538PASS였다. Chromium은90계획 중24PASS/1FAIL/1중단/64미실행으로Manager가중단했다. 새captureSyntheticUiEvidence 호출에 한국어group 이름locator를 넘겨 KO5폭 PNG 뒤 EN전환시 boundingBox가240000ms timeout됐다. error-context에는영어선택기와초안이유지됐다. 이는제품선택소실이아닌새증거수집테스트의locale의존오류다.

최초command는 node scripts/verify-prepr.mjs --mode=workflow --base=53194713caf5a26dbc29327bdbd629db3eb95674 --issue=921 --keyword=equipment --report-dir=.prepr-reports/921-resume-workflow01 (최종exit1/BLOCKED)이다. source/environment stable, 실제Playwright testcase FAIL·trace·5개KOmanifest와전체중단보고를보존했다. Manager가본실행의workflow와Playwright PID에만SIGINT를보냈으며타작업은중지하지않았다.

관련fieldsets의고정aria-describedby로동일선택기DOM을식별하고기존한국어accessible name단언을별도로보존한다. 캡처는legend를관찰가능한위치로스크롤해유형/현재대상설명을볼수있게한다. timeout/retry/geometry·저장/동적선택단언은완화하지않는다. 교정source의집중사례와fast→targeted90→Docker/복구→admit를다시실행하며이전source성공은승계하지않는다.


## F921-019 — 보존된 HTML trace의 루트 lint 입력 혼입

68adba01 workflow02의fast는version/discovery/docs/ledger/dependencies/typecheck를통과한뒤lint가이전source77ed의 .prepr-reports/921-resume-workflow01/targeted/playwright-report/trace/assets 생성JS를읽었다. 실제BABEL500KB초과노트가해당경로를가리켰다. 기존F898의알려진원시산출물배치경계이며lint규칙을완화하지않는다. Manager가자기workflow와ESLint PID만SIGINT로중단했다. 최종exit1/BLOCKED, lint exit null/SIGINT, Unit/build/targeted/Docker/admit는NOT TESTED다. source/environment stable.

이전workflow01전체원본은접근제한된저장소밖 LOCAL:921-20261128-previous-workflow01로이동보존했다. 원문report/log/trace/manifest bytes는바꾸지않았고Gittracked제품·테스트·정책/ignore는변경하지않았다. 이번workflow02의중단보고도보존한다. 원시HTML이없는새검증실행에서공통검사를다시실행하며이환경차단을숨기거나PASS로승격하지않는다. 별도설치의68adba01집중Chromium진단은정식admission대체가아니다.
