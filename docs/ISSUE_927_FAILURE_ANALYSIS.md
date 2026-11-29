# Issue #927 실패·재작업 원장

[Work Packet](exec-plans/active/ISSUE_927.md) · [20화면 감사](UI_POLICY_AUDIT_927.md) · [Regression Index](REGRESSION_INDEX.md). 원격 CI/PR은 N/A. 초기 개발중 검사는 SCOPED이며 최종 exact-source admission과 구분한다.

## F927-001 — 합성 문서 fixture에 정책 파일 추가 후 영향 위험/선정 충돌

2026-11-29 로컬 구현 중 `npm test -- tests/scripts/prepr-verifier.test.ts --maxWorkers=2`는 57 PASS/1 FAIL(exit1). 기존 취소 후 admission 회복 fixture에 추적 UI 해당성 JSON을 추가했으나 새 정책 mapping이 모든 JSON을 HIGH/browser 소비자로 분류해 기존 문서 전용 LOW fixture와 충돌했다. 제품 UI 변경 없이 매 이슈 JSON 추가만으로 관련 없는 browser를 요구하는 과도한 mapping이었다.

기존 fixture/위험 추론을 약화하지 않고 정책 JSON은 일반 추적 문서 선언으로 유지했다. 실행기/규범 문서 변경에는 도구/실제 #717 소비자를 선정한다. 같은 파일의 후속 집중 검사는70 PASS(exit0). local-publish/agent 계약을 포함한 집중3파일122 PASS(exit0), typecheck exit0. 이 결과는 dirty 개발 source의 SCOPED이며 최종 gate PASS가 아니다. 실제UIproducer N_A와 선언누락/결과실패는 계속 차단한다.

## F927-002 — 문서 동기화 중 감사 파일 미생성 링크 실패

개발 중 `node scripts/check-markdown-links.mjs` exit1. DESIGN/Guide/UI_EVIDENCE/Packet이 아직 생성하지 않은 `UI_POLICY_AUDIT_927.md`를 참조했다. 20화면 감사 문서를 생성해 실제 경로를 연결했다. 최종 공통 검사에서 링크·원장·정책 정합성을 재검증하며 최초FAIL을 보존한다.

## F927-003 — 감사 측정의 첫 열/이름 열 구분 교정과 자체 실행 중단

source `12b6108154b7b326beb9b3baceb6f54125228dfb`의 exact01 fast는4124 PASS/기존 benchmark3 SKIP, build/정적 검사 PASS였고 source/environment 불변을 확인했다. 영향 Unit도 통과했다. 자체 검토에서 M02의 첫 열은 공정, 설비명은 세 번째 열인데 측정 helper의 `nameColumnWidth`가 첫 td를 읽는 문제를 발견했다. 제품 코드 오류가 아닌 증거 측정/명명 오류다.

source 변경 전 자체 workflow와 그 소유 Chromium runner에 SIGINT를 전달해 중단하고 cleanup/3100 해제를 확인했다. Chromium6 PASS/1 interrupted/163 미실행, targeted/workflow는 BLOCKED다. 해당 interrupted 케이스는 테스트 단언 FAIL이 아니며 전체 PASS로 처리하지 않는다. Docker/admit/Push/게시/배포는 수행하지 않았다.

M02의 이름 열 index2를 명시하고 실제 padding 제외 usable 폭과 별도 첫 열 폭을 기록하도록 교정했다. I02의 실제 본문 containerY·form/toolbar를 분리한다. 기존 assertions/fixture/예산은 유지하고 M02 측정의 양성 assertion을 추가한다. 정리된 artifact 경로는 snapshot 제거 후 보존되는 targeted/test-results이며, 정책 예의 AC ID는 #896의 AC01/AC03 형식을 따른다. 후속 #928/#929도 감사 문서에 연결했다. 새 exact02에서 모든 공통/영향/Docker/admit를 다시 실행한다.


## F927-004 — 이전 trace viewer의 lint 입력 혼입과 명시 중단

exact02 `64db52acc86a4dc30008e78725dc8a32140894e7`의 root lint가 이전 exact01 playwright-report/trace의 생성 JavaScript를 읽는 BABEL 관측을 확인했다. source 밖 보존 지침에 따라 이 검사 입력 혼입을 그대로 PASS로 쓰지 않고 자체 실행을 중단했다. 결과는 BLOCKED이며 제품 단언 FAIL이 아니다. 이전 own HTML/trace viewer만 private 경로로 이동하고 원본 report/log/중단 근거는 유지했다. lint 설정·검사·제품 source를 약화하지 않았다. 같은 source exact03 fast의4124 PASS/기존 benchmark3 SKIP·build/정적 성공으로 공통 검사를 복구했다. 전체 gate는 F927-005 때문에 아직 FAIL이다.

## F927-005 — 기존 #734 저장 후 상세 POST pending의 단발 실패

exact03 `64db52acc86a4dc30008e78725dc8a32140894e7`의 전체 공통4124 PASS/build 및 영향 Unit267 PASS 뒤 Chromium은 168 PASS/1 FAIL/1 SKIP였다. `issue-734-equipment-dashboard.spec.ts:298`은 Task PATCH200·새 report200·snapshot 변경/동일spec·root ready를 확인한 뒤 새 Task 원본 버튼의 focus5000ms에서 실패했다. 상세 영역은 `상세 확인 중…`, 새 snapshot의 details POST는 trace 종료까지 pending이었다. 서버health200/186ms·process alive·OOM0·SQL 오류0 관측과 원본 trace/context bytes를 private에 보존했다. 실제 제품 결함/서버 지연/브라우저·interception 경합의 원인을 확정하지 못했다.

반증 가능한 가설은 test unroute와 details 요청 경합, 제품 상세/focus 갱신, 서버 지연 순으로 제시했다. 현재 exact source의 원본 단독 사례1 PASS(57.9s), 진단용 handler logging/50ms overlap 및 details request 관측 사례 각1 PASS다. 후자의 의도적 진단 source 변경은 SCOPED이며 snapshot audit의 input drift를 최종 PASS로 쓰지 않았다. 별도 실제 HTTP 최소 모델은 기본/동시 시작 각40×2, gzip/chunked80×2로 합계320 PASS/0 재현이었다. 이 결과는 원래 실패를 지우거나 근본 원인 수정으로 해석할 수 없다.

[Playwright unroute/handler 문서](https://playwright.dev/docs/api/class-page#page-unroute-all)와 설치1.63.0 코드를 대조했다. 일반 unroute 가설은 최소 모델에서 입증되지 않아 추정에 따른 제품/테스트 수정을 하지 않았다. 원래의 정확한 focus·pending/stale·canonical 단언, 기존5000ms/120초·retry0·fixture를 보존한다. 진단을 실제 회귀 통과 수에 합산하지 않는다. 원본 적색 사례는 그대로 남겨 새 최종 source의 전체 fast/targeted/Docker/admit에서 다시 검증한다. 이 후속 전체 검사 전 Push/게시/운영/종료는 BLOCKED다. 정확한 내부 stall 원인은 [후속 #930](https://github.com/planner77/masterGantt/issues/930)에서 추적한다. 후속 등록은 필수 실패의 면제가 아니다.


## F927-006 — 리소스 등록 geometry JSON의 legacy source 출력

exact03 원본 checkout/source/environment는 불변이었으나 browser snapshot audit에 `output/playwright/issue-727/geometry-{390,768,1024,1440,1920}.json` 5개 untracked가 남아 전체 BLOCKED였다. Next의 두 생성 파일 외 tracked 변경은 없었다. 이 JSON의 원본 bytes는 snapshot 정리 뒤 유지되지 않았으므로 파일 목록/audit SHA·생산자 source와 실제 gate 결과만 원본 근거로 보존한다.

같은 테스트의 PNG를 testInfo.outputPath로 이관할 때 geometry writeFile과 mkdir 경로를 함께 옮기지 못한 불완전한 산출물 이관이다. JSON/mkdir도 같은 testInfo.outputPath의 own 디렉터리로 옮겼다. geometry 단언/동일 fixture/5폭·keyboard·coarse/취소·등록 검증·원본 source guard는 유지한다. 새 최종 source에서 전체 source snapshot/runner/Docker/admit를 재실행하며 현재 Push/게시/운영/종료는 BLOCKED다.
