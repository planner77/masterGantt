# Issue #931 실패·재검증 원장

기준 main `ceba4e9deb0d829f51f9c568339b0ffd36af4066`, 로컬 전용 구현, 운영 DB 입력 없음. [Work Packet](exec-plans/active/ISSUE_931.md).

## F931-001 — 0043 및 통합 화면 소비자 검증 실패

첫 `npm run test`는 4,091 PASS, 33 FAIL, 기존 benchmark 3 SKIP이었다. 최신 migration 원장·schema 기대값, historical v30/v40/v42 격리, 권한 라우트 목록, 고정 문구 사전과 이전 screenKey 기대값이 영향을 받았다. 두 번째 전체 실행은 4,123 PASS, 3 FAIL, 3 SKIP이었다. 실패는 신규 schema table/index, migration CLI count, 정확 v42와 latest source를 혼용한 과거 보존 검사였다. 이력은 [Regression Index](REGRESSION_INDEX.md)에 연결한다.

기존 역사 fixture를 맞는 버전으로 분리하고 최신 migration·route inventory와 i18n 기대값을 갱신했다. 최종 판정은 exact source의 공통·영향·Docker·UI admission 실행을 따른다.

## F931-002 — 최초 GitHub 조회 실패

`gh issue view 931 --comments`는 Projects classic GraphQL 필드로 exit 1이었다. 첫 REST 조회와 fetch는 이름 해석 오류가 발생했다. 후속 REST 조회로 실제 Issue 본문·댓글과 main SHA를 읽었다. 네트워크나 API 조회 결과는 최종 Push 직전 live snapshot을 대체하지 않는다.

## F931-003 — 원장 검증에 수동 외부 장애 연결

로컬 원장 validator 첫 확장 검산에서 exit 1을 관측했다. F931-002는 저장소에서 재현하는 테스트가 없는 외부 CLI 장애이므로 실제 REST 재시도와 함께 이 원장에 보존한다. 기계 인덱스에서는 저장소 회귀 테스트가 있는 항목을 연결한다.

## F931-004 — 첫 exact fast 정적 검사

`891f9b0fa5ae36f9ce94d1f51362825bbb3f9975`에서 `node scripts/verify-prepr.mjs --mode=fast --base=ceba4e9deb0d829f51f9c568339b0ffd36af4066 --issue=931` 실행 중 typecheck exit 2가 발생했다. 유형 객체에는 ID 필드가 없으며 TypeScript의 구조적 narrowing은 존재 여부만 확인한 값을 unknown으로 유지했다. 식별 정보 대화상자에 문자열 ID만 전달하도록 교정했다. 원본 보고서는 LOCAL:931/fast01이다.
