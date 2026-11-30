# #929 실패·재검증 원장

[Work Packet](exec-plans/active/ISSUE_929.md). 기준 main `265493fb8faa42423f8726c92ecff8f39d70f7dd`.

## F929-001 — 초기 영향 테스트 선택의 미매핑 입력

`dbef326dda08f1db761561f94abb3fa336e8c1f1`에서 2026-11-30T05:56:16.796Z에 끝난 `verify-prepr --mode=targeted --dry-run`은 소스 경로 6개의 직접 영향을 찾지 못했다. 선택 BLOCKED, 실행 NOT TESTED다. Node 22.14.0/npm 11.10.0 환경의 dry-run은 exit 0이다. 생성 화면의 변경을 전용 모듈로 옮기고 프로젝트 진입·KPI CSS·밀도 helper의 실제 브라우저 소비자를 매핑했다. `58718abe4bb4a6d0719c8f78512217b87f6e40a6`에서 같은 dry-run은 선택 READY, 미매핑 0과 누락 0이었다. 실제 브라우저 결과와 별도다. LOCAL:929/929-selection.

## F929-002 — 집중 검사 진입 포트 충돌

`94e07989`의 집중 Chromium 첫 실행은 변경 전 검사가 사용한 포트 3100이 아직 열려 있어 exit 1로 중단했다. 브라우저 테스트는 실행되지 않았다. 실행 중 서버를 종료하거나 재사용하지 않고, 변경 전 실행 종료 뒤 같은 표준 포트와 격리 프로젝트에서 다시 실행했다. LOCAL:929/probe.

## F929-003 — Issue 설비 영역의 상대 locator

`431785a28799399acab5607d56ce11f9b818634f` 집중 Chromium의 #869가 390px 화면 캡처 후 설비 그룹 geometry 검사에서 시간 초과했다. `filter({has})`의 내부 locator가 바깥 fieldset에서 찾아야 할 test ID 앞에 dialog 경로까지 포함했다. `e2bd86f12e82a804ba9274f95410f5d63f1c77ff`에서 상대 경로를 바로잡고 편집 정렬·본문 스크롤·탭 경로 단언은 유지했다. LOCAL:929/probe02. 변경 전 기존 동일 흐름은 PASS이며 새 체크의 실패를 승계하지 않는다.

## F929-004 — 정책 증거 교차 확인 중 정확 소스 검사 중단

`43d430e6` 공통 검사의 정적 7단계가 통과했다. 실행 중 정책 선언에서 UX-13 브라우저 증거의 연결 누락을 발견했다. 2026-11-30T06:11:01.486Z에 첫 fast를 의도적으로 중단해 BLOCKED로 보존했다. Unit 실행은 중단됐고 build·Docker·전체 Chromium은 이어서 실행하지 않았다. 관련 Milestone 행에서 내부 ID 기본 비노출과 정확 원문 요청·초점 복귀를 단언해 UX-13과 연결한다. LOCAL:929/929-final01/fast.

## F929-005 — D02 합성 자료 순서 차이

초기 D02 수집에는 생성 UUID에 따라 정렬될 수 있는 실제 SQLite 조회 순서를 그대로 담았다. 동등한 업무 행 집합을 가진 두 수집에서도 fixture hash가 달라 전후 비교를 차단했다. 비교 입력은 합성 Stage A/B/합류/수동/완료 순서로 직접 참조한다. 실제 표 좌표와 가시행, B 이름 사용 폭을 기록하고 업무 표의 실제 정렬·접근 경로를 그대로 검사한다. LOCAL:929/geometry-comparison.
