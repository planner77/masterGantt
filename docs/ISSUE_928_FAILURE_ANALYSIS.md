# #928 실패·재검증 원장

[Work Packet](exec-plans/active/ISSUE_928.md) · 기준 main `d4ed55b4d6527d1fb705a68000c1252d944936d2`.

## F928-001 — 첫 영향 검사의 격리 입력 차단

`80da336d693bcaaadbf7ddaf9dfd5bba7ec5bd50`/Node 22.14.0·npm 11.10.0. `verify-prepr --mode=targeted --issue=928` 첫 실행은 영향 Unit 541건 통과 이후 BLOCKED였다. 앞선 직접 Chromium 집중 검사의 합성 SQLite·WAL·SHM과 .next-e2e를 원본 worktree에서 발견해 snapshot 진입을 차단했다. 이 파일들은 전용 비공개 경로로 옮겼고 동일 source에서 영향 검사를 재개했다. 첫 실행 Chromium은 NOT TESTED이며 검사 조건을 완화하지 않았다. LOCAL:928/928-r01/targeted.

## F928-002 — 국가 캘린더 역사 표 단언

같은 source의 두 번째 영향 Chromium은 실제 JSON/CSV 변경, 기존 sourceKey의 기본 목록 비노출 및 날짜 수정의 정확한 원문, Escape 복귀까지 진행했다. 이후 geometry helper가 5개 헤더·셀을 기대했고 실측은 4개여서 해당 테스트가 FAIL했다. 열 하나를 날짜 수정 화면으로 옮긴 새 계약의 테스트를 맞추되 표 소유 스크롤, overflow, 행·열/컨트롤, focus의 기존 단언은 유지한다. LOCAL:928/928-r02/targeted. 수정 source와 최종 실행 결과는 별도 기록한다.

## F928-003 — Milestone 첫 렌더의 이전 disclosure 단언

`80da336d693bcaaadbf7ddaf9dfd5bba7ec5bd50`의 fast Unit/Integration 결과는 4,125 PASS, 1 FAIL, 기존 benchmark 3 SKIP이었다. `milestone-name-first.test.ts`의 첫 렌더 닫힌 원문 2개 기대는 기존 계약이었다. 요청 경로가 원인 확인/관리로 이동해 첫 렌더의 전체 원문 기대를 가시·DOM 비노출과 기존 두 원인 명령 및 행 canonical key 확인으로 바꾼다. 전체 ID 원문은 #717의 기존 Chromium 동명·원인·관리·실제 HTTP/SQLite 테스트로 검증한다. 정적 단계는 통과했고 이후 production build는 NOT TESTED였다. LOCAL:928/928-r01/fast.

같은 이전 source의 영향을 조사하는 도중 재작업을 결정해 Chromium을 중단했다. 해당 실행은 12 PASS, 1 FAIL, 1 중단, 265 미실행이며 영향 Unit 541 PASS다. 이전 source Docker는 빌드 도중 중단했고 builder 정리까지 확인했다. 이전 artifact는 게시 근거가 아니다.

### 외부 테스트 서버 진단

별도 포트의 외부 테스트 서버 진단은 A02의 390~1920px 및 영어·베트남어 원문 조회에 통과했다. 국가 캘린더 실제 SQLite 및 번역 관리 집중 실행은 외부 서버가 표준 격리 fixture의 인증을 재현하지 못해 401/대기 종료를 관측했다. 기존 캘린더 실측의 수정 단언과 번역의 실제 저장·인증을 이 진단에서 PASS로 보지 않는다. 표준 로컬 격리 실행으로 다시 확인한다. LOCAL:928/rework-focus02.

### 삭제 확인의 기존 안전 계약과 검증 재시작

`93661143`의 표준 격리 Chromium에서 국가 캘린더 실제 SQLite 시나리오의 4열·출처 키 단언을 통과했다. 이후 source 검토에서 시스템 삭제 확인의 기존 식별 코드를 유지해야 함을 확인했다. 명시적으로 연 삭제 확인에서만 코드를 검증하는 기존 Chromium 케이스를 확장한다. 검토 중이던 source의 fast·targeted·Docker를 중단하고 해당 source의 완료 증거로 승계하지 않는다.
