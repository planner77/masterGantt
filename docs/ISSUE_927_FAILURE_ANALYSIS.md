# Issue #927 실패·재작업 원장

[Work Packet](exec-plans/active/ISSUE_927.md) · [20화면 감사](UI_POLICY_AUDIT_927.md) · [Regression Index](REGRESSION_INDEX.md). 원격 CI/PR은 N/A. 초기 개발중 검사는 SCOPED이며 최종 exact-source admission과 구분한다.

## F927-001 — 합성 문서 fixture에 정책 파일 추가 후 영향 위험/선정 충돌

2026-11-29 로컬 구현 중 `npm test -- tests/scripts/prepr-verifier.test.ts --maxWorkers=2`는 57 PASS/1 FAIL(exit1). 기존 취소 후 admission 회복 fixture에 추적 UI 해당성 JSON을 추가했으나 새 정책 mapping이 모든 JSON을 HIGH/browser 소비자로 분류해 기존 문서 전용 LOW fixture와 충돌했다. 제품 UI 변경 없이 매 이슈 JSON 추가만으로 관련 없는 browser를 요구하는 과도한 mapping이었다.

기존 fixture/위험 추론을 약화하지 않고 정책 JSON은 일반 추적 문서 선언으로 유지했다. 실행기/규범 문서 변경에는 도구/실제 #717 소비자를 선정한다. 같은 파일의 후속 집중 검사는70 PASS(exit0). local-publish/agent 계약을 포함한 집중3파일122 PASS(exit0), typecheck exit0. 이 결과는 dirty 개발 source의 SCOPED이며 최종 gate PASS가 아니다. 실제UIproducer N_A와 선언누락/결과실패는 계속 차단한다.

## F927-002 — 문서 동기화 중 감사 파일 미생성 링크 실패

개발 중 `node scripts/check-markdown-links.mjs` exit1. DESIGN/Guide/UI_EVIDENCE/Packet이 아직 생성하지 않은 `UI_POLICY_AUDIT_927.md`를 참조했다. 20화면 감사 문서를 생성해 실제 경로를 연결했다. 최종 공통 검사에서 링크·원장·정책 정합성을 재검증하며 최초FAIL을 보존한다.
