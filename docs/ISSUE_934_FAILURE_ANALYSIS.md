# Issue #934 로컬 검증 실패 원장

## F934-001 — Task 검색 진입 버튼 추가 후 부분 레이블 충돌

- LOCAL / 2026-12-01 / 작업 중 후보, 기준 `43d3fb3fe7749c2be159eaf488fa4949bb03a06b` / Chromium.
- `npm run test:e2e -- project-issues` exit 1. 4 PASS, 2 FAIL. #854 기존 Task prefill/clear 및 지연 복귀의 부분 레이블 매칭이 별도 검색 버튼에도 일치했다. 합성 입력은 기존 stateful-project fixture다.
- 원인 분류 TEST_LOCATOR. 입력과 펼침은 서로 다른 접근 가능한 요소이므로 입력의 기존 레이블을 정확 일치로 조회한다. 기존 값·권한·저장 assertion을 유지한다.

## F934-002 — 렌더 중 참조 및 페이지 누적 상태 lint

- LOCAL / 2026-12-01 / 작업 중 후보. 집중 ESLint exit 1 (2 errors). React lint가 렌더 함수 인수의 ref 포커스 콜백과 JSX 배열 탐색의 위치 누적 변경을 보고했다.
- 원인 분류 IMPLEMENTATION. 포커스 대상을 이벤트의 관계 컨트롤에서 복원하고, 페이지 범위는 렌더 전 계산한다. 후속 결과는 [Work Packet](exec-plans/active/ISSUE_934.md)의 실제 source별 실행 기록에 연결한다.

## F934-003 — 제거한 선택 행의 브라우저 재조회와 포커스

- LOCAL / 2026-12-01 / 작업 중 후보 / Chromium, stateful Project Issue 합성 데이터. #934 집중 두 케이스 실행 exit 1. 등록 버튼·밀도 조합 PASS, 설비 선택 검토 흐름 FAIL.
- 체크박스 제거로 행이 사라진 뒤 Playwright `uncheck`가 같은 locator에서 최종 상태를 재조회해 timeout에 도달했다. 선택 해제 뒤 포커스가 사라질 수 있는 제품 경계도 확인했다.
- 검토 버튼으로 포커스를 복원한다. 키보드 Space로 해제한 후 기존 행의 제거와 distinct 수, Escape 입력 포커스를 각각 단언한다. timeout/retry는 유지한다.

## F934-004 — 옵션 초기 조회 횟수의 dev 환경 가정

- LOCAL / 2026-12-01 / 작업 중 후보 / Chromium. #934 집중 1 PASS, 1 FAIL. 기존 options 조회가 dev mount에서 두 번 관측되어 고정 1회 단언에 실패했다.
- 원인 분류 TEST_ORACLE. 초기 조회가 끝난 직후 실제 요청 수를 고정하고, 이후 입력·조회 결과의 탐색·선택·닫기에서 추가 요청이 0인지 검증한다. 초기 조회가 실제로 있었는지도 확인한다.

## F934-005 — 베트남어 검증에서 한국어 dialog 이름 재사용

- LOCAL / 2026-12-01 / 후보 `6a431632` / Chromium. 두 #934 케이스 중 밀도 1 PASS, 검색 흐름 1 FAIL. 베트남어로 전환한 후 한국어 dialog 이름을 고정한 locator가 입력을 찾지 못했다.
- 원인 분류 TEST_LOCATOR. 언어 독립적인 편집 폼의 제목 입력과 dialog 역할로 같은 실제 폼을 식별한다. 베트남어 이름 검색과 한국어 복귀 및 접근성 검증은 유지한다.

## F934-006 — 배치 기준 요소가 표시된 패널 높이를 포함

- LOCAL / 2026-12-01 / 작업 중 후보 / Chromium. #934 두 케이스 중 1 PASS, 1 FAIL. 1440px 설비 결과의 anchored 단언이 inline으로 측정됐다.
- 원인 분류 IMPLEMENTATION. 열림 직후 패널이 아직 흐름에 있을 때 공유 컨트롤 wrapper의 전체 bbox를 anchor로 읽었다. 결과 패널의 높이를 포함하지 않는 검색 입력의 bbox와 편집 본문 영역으로 placement를 판단한다.

## F934-007 — 슬라이스한 설비 그룹 배열 타입 추론

- LOCAL / 2026-12-01 / `6a431632` clean checkout. 공통 문서·의존성까지 통과 후 `verify-prepr --mode=fast`의 typecheck exit 2. TS7034, TS7005, TS7006으로 중단됐다.
- 원인 분류 IMPLEMENTATION. 조건부 빈 배열 및 JSX closure가 범위 그룹의 초기 타입을 확정하지 못했다. 기존 그룹의 요소 타입과 하위 선택 배열을 명시한다. 이후 공통·영향·Docker 검증은 교정 commit에서 다시 실행한다.

## F934-008 — Markdown toolbar가 설비 패널 위에 표시

- LOCAL VISUAL / 2026-12-01 / `082c0f8b` 제품 변경의 합성 Chromium 1440px 캡처. 자동 집중 2 PASS 이후 실제 캡처 검토에서 Markdown 도구 모음이 설비 유형 행 일부를 가렸다.
- 원인 분류 IMPLEMENTATION. 두 표면의 동일 stacking level로 인해 뒤에 있는 toolbar가 겹쳤고 선택 요약의 위치도 결과 패널 시작점과 충돌할 수 있었다. Issue 검색 패널을 기존 편집 dialog 내에서 toolbar 위에 배치하고 요약 아래를 anchor로 사용한다. 기존 불투명 surface-panel 토큰을 사용한다. 실제 bbox와 선택 행 중앙 및 겹침 영역 hit-test로 회귀를 검사한다.
