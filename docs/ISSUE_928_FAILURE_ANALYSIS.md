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

## F928-004 — 전체 Chromium 실패 및 dependency snapshot 차단

`918dfd4ce837d7ad9897086ae9d62ad80c6d1d6e`의 영향 Unit은 542 PASS다. 표준 영향 Chromium은 198 PASS, 80 FAIL, 이전 baseline 캡처 1 SKIP, runner exit 1이었다. 캡처 단계의 다수 timeout, 요청/locator 실패, #454의 이전 824px 단언 및 코드 열 locator 3건, 시스템의 닫힌 원문을 기본 노출로 세던 단언 1건을 구분한다. 별도로 설치 의존성 source/snapshot bytes가 달라져 BLOCKED였다. 공통 검사와 Chromium을 병행한 동안 Vitest 디스크 cache가 바뀌었음을 파일 시각과 개별 실행 전후 해시로 재현했다. 후속 검사는 순차 실행하며 모든 실제 선정 파일과 timeout/retry 설정을 유지한다. LOCAL:928/928-final/targeted.

같은 후보로 다시 분리 실행했을 때 #717 390px 캡처는 통과했고 #454 세 건과 시스템 첫 렌더 단언은 다시 실패했다. 공식 CDN의 표본 글꼴 두 URL은 후속 HTTP 200이었다. 원본 trace 일부에는 완료되지 않은 CDN 요청이 있고, 다른 캡처는 글꼴 준비를 마친 뒤에도 시간 초과했다. 전체 캡처 실패의 단일 원인은 미확정이다. 변경된 4열과 실제 넓이·숫자 정렬 및 키보드 도달을 검사하고, 동일 stable code 검색·열 부재·편집 후 원문 및 canonical PATCH 경로를 검증한다. 시스템은 닫힌 원문 접근 불가 및 기본 행 가시 텍스트를 확인한 뒤 기존 삭제 확인에서 정확한 코드를 검증한다.

같은 후보의 Docker OCI와 격리 기동·API/SQLite 재시작은 PASS였다. 첫 공통 실행은 Unit 4,126 PASS/opt-in 3 SKIP 후 이전 생성 .next cache에서 BLOCKED였다. cache를 비공개로 옮긴 공통 재시도는 병행 중인 브라우저 출력의 삭제 경합 때문에 lint ENOENT로 실패했다. 독립 검사를 순차 수행하며 실패한 원본을 새 통과의 근거로 사용하지 않는다. LOCAL:928/928-final/fast, fast-retry, docker.

교정 단언을 적용한 분리 실행에서 #890과 #717의 5폭·터치 캡처, #454 코드 검색 후 저장·활성 전환, 시스템 삭제 확인이 통과했다. #454 너비 검사는 긴 유형명 overflow를 추가로 검출했다. 코드 열 CSS 정리 중 이름 셀이 상태 셀의 줄바꿈 금지를 상속하게 된 것이 원인이었다. 이름 셀의 기존 줄바꿈을 복구하고 기존 containment 단언을 유지해 #454 두 유형·5폭·dialog 검사를 분리 재실행 1 PASS로 확인했다. 세 결과는 집중 검증이며 최종 admission과 별개다.

## F928-005 — 읽기 전용 Milestone과 통합 트리 준비 시점

`ae8c5343`의 공통 검사 및 build는 PASS, 영향 Unit 542 PASS였다. Chromium은 읽기 전용 #717과 실제 #726에서 FAIL한 뒤 Manager가 중단했다. 43 PASS, 2 FAIL, 1 중단, 233 미실행이다. #717의 읽기 전용 분기에서 이전 행의 disclosure를 조회하며 시간 초과했다. #726은 WorkArea context 도착 전 모두 펼치기를 눌러 일부 노드만 펼쳐졌고, API가 보존한 동일 설비 두 경로 중 하나만 화면에 나타났다. 새 원인 확인 경로와 구역 조회를 기다린 뒤의 기존 더보기 흐름으로 교정했다. 동일 시나리오의 생산 코드·timeout·재시도와 canonical 데이터 단언은 유지했다. 두 실제 SQLite 사례의 분리 재검증은 2 PASS다. LOCAL:928/consumer-probe.
