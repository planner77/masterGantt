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
