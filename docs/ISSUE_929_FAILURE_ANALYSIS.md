# #929 실패·재검증 원장

[Work Packet](exec-plans/active/ISSUE_929.md). 기준 main `265493fb8faa42423f8726c92ecff8f39d70f7dd`.

## F929-001 — 초기 영향 테스트 선택의 미매핑 입력

`dbef326dda08f1db761561f94abb3fa336e8c1f1`에서 2026-11-30T05:56:16.796Z에 끝난 `verify-prepr --mode=targeted --dry-run`은 소스 경로 6개의 직접 영향을 찾지 못했다. 선택 BLOCKED, 실행 NOT TESTED다. Node 22.14.0/npm 11.10.0 환경의 dry-run은 exit 0이다. 생성 화면의 변경을 전용 모듈로 옮기고 프로젝트 진입·KPI CSS·밀도 helper의 실제 브라우저 소비자를 매핑했다. `58718abe4bb4a6d0719c8f78512217b87f6e40a6`에서 같은 dry-run은 선택 READY, 미매핑 0과 누락 0이었다. 실제 브라우저 결과와 별도다. LOCAL:929/929-selection.
