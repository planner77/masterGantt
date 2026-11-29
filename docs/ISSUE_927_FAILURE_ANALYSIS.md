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
