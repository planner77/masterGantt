# #929 실패·재검증 원장

[Work Packet](exec-plans/active/ISSUE_929.md). 기준 main `265493fb8faa42423f8726c92ecff8f39d70f7dd`.

## F929-001 — 초기 영향 테스트 선택의 미매핑 입력

`dbef326dda08f1db761561f94abb3fa336e8c1f1`에서 2026-11-30T05:56:16.796Z에 끝난 `verify-prepr --mode=targeted --dry-run`은 소스 경로 6개의 직접 영향을 찾지 못했다. 선택 BLOCKED, 실행 NOT TESTED다. Node 22.14.0/npm 11.10.0 환경의 dry-run은 exit 0이다. 생성 화면의 변경을 전용 모듈로 옮기고 프로젝트 진입·KPI CSS·밀도 helper의 실제 브라우저 소비자를 매핑했다. `58718abe4bb4a6d0719c8f78512217b87f6e40a6`에서 같은 dry-run은 선택 READY, 미매핑 0과 누락 0이었다. 실제 브라우저 결과와 별도다. LOCAL:929/929-selection.

## F929-002 — 집중 검사 진입 포트 충돌

`94e07989`의 집중 Chromium 첫 실행은 변경 전 검사가 사용한 포트 3100이 아직 열려 있어 exit 1로 중단했다. 브라우저 테스트는 실행되지 않았다. 실행 중 서버를 종료하거나 재사용하지 않고, 변경 전 실행 종료 뒤 같은 표준 포트와 격리 프로젝트에서 다시 실행했다. LOCAL:929/probe.

## F929-003 — Issue 설비 영역의 상대 locator

`431785a28799399acab5607d56ce11f9b818634f` 집중 Chromium의 #869가 390px 화면 캡처 후 설비 그룹 geometry 검사에서 시간 초과했다. `filter({has})`의 내부 locator가 바깥 fieldset에서 찾아야 할 test ID 앞에 dialog 경로까지 포함했다. `e2bd86f12e82a804ba9274f95410f5d63f1c77ff`에서 상대 경로를 바로잡고 편집 정렬·본문 스크롤·탭 경로 단언은 유지했다. LOCAL:929/probe02. 변경 전 기존 동일 흐름은 PASS이며 새 체크의 실패를 승계하지 않는다.
