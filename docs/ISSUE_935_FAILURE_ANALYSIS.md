# #935 실패·재작업 기록

현재 결론: **사전시험 미통과, 제품 구현·게시·운영 반영·종료 차단**. 오늘이 날짜축보다 앞에 있을 때 기존 이동 명령만으로는 오늘을 보여 주지 못한다. 첫 대안도 주 표시에서 브라우저 오류를 일으켰다. 제품 변경 후보는 철회하고 원래 제품 소스를 복원했다.

## F935-001 — 합성 fixture의 고정 세 번째 작업 참조

- 발생: 2026-12-02 22:12~22:14 UTC, LOCAL_PREP/PLAYWRIGHT. 정확 개별 시작 시각은 미수집이다.
- 기준 source: `2319016b594079ab40dcc454cfe3295625f31048` + 새 사전시험 파일. 작업 중 지문 미고정이므로 SCOPED이며 게시 근거가 아니다.
- 환경: Node22.14.0/npm11.10.0, Next16.4.6, Playwright1.63.0/실제 Chromium, Core2.7.3/store2.7.2. 기존 stateful-project 합성 API fixture만 사용했다. 실제 HTTP/SQLite 저장 검증이 아니다.
- 명령: `npm run test:e2e -- tests/e2e/gantt-today-capability.spec.ts`, exit1, 0PASS/6FAIL.
- 입력: 미래/과거 작업1개 또는 작업0개. 기대: 화면 진입 후 날짜축 측정. 실제: 공유 fixture의 assigned-targets가 `tasks[2].taskId`를 읽어 화면 진입 전에 예외 발생.
- 분류: TEST_FIXTURE. 이 결과는 제품 날짜 이동 실패의 증거가 아니다.
- 교정: 이번 입력에 맞게 작업 배정0개 응답을 명시했다. 기존 공유 fixture와 제품 코드는 바꾸지 않았다. 원본 trace/화면 맥락은 LOCAL:935-fixture-failure에 보존했다.
- 후속: F935-002에서 실제 화면에 도달했다. 미해결 fixture 오류를 PASS로 바꾸지 않고 별도 실행으로 기록한다.

## F935-002 — 미래 작업만 있으면 오늘이 날짜축 왼쪽 밖에 남음

- 발생: 2026-12-02 22:14~22:15 UTC, PLAYWRIGHT. 위 기준 source + 교정된 사전시험. SCOPED/작업 중 지문 미고정.
- 명령: 동일6case 명령, exit1, **4PASS/2FAIL**, 19.2초. 일/주 × 미래/과거/빈 프로젝트를 시험했다.
- 입력: 오늘 `2026-12-03`, 미래 작업 `2027-08-02`, 과거 작업 `2026-01-05`. 읽기 전용1440×900 합성 화면.
- 기대: 날짜 지정 이동 후 실제 오늘 시작 좌표가 가시 Chart 안에 있음. 실제: Day/future와 Week/future는 오늘이 가시 범위 밖이고 기존 native date 이동도 이를 해결하지 못함. 과거/빈 프로젝트4case의 위치 단언은 통과했다.
- 원인: 날짜 지정 스크롤은 현재 날짜축 안의 좌표 이동과 clamp를 수행하며 앞쪽 날짜축을 확보하지 않는다. 제품 Coordinator DATE_REVEAL은 별도로 UNSUPPORTED다. dev 진단 명령을 제품 지원으로 승격하지 않았다.
- 분류: CAPABILITY_GAP. 작업 저장 요청0과 같은 API instance를 관측했다. 이 시험은 버튼·오늘 표시·중심 정렬·자정·세 View 검증이 아니다.
- 보존: LOCAL:935-baseline-probe의 실행 로그·HTML/trace/합성 관측. 미커버 범위는 여전히 NOT TESTED다.

## F935-003 — 자동 범위 조정 대안의 주 표시 오류

- 발생: 2026-12-02 22:15~22:17 UTC, PLAYWRIGHT. 위 기준 source에 시험용 `start={initialRange.start}`/`autoScale=true`를 추가했다. 이 대안은 정식 구현이 아니다.
- 첫 시험: 동일6case, exit0/6PASS/21.2초. 단, 출력에 `Cannot read properties of undefined (reading 'width')` 브라우저 예외가 있어 **안전성 gate PASS로 수용하지 않았다**.
- 교차 확인: pageerror 수집과 오류0 단언을 추가하여 `npm run test:e2e -- tests/e2e/gantt-today-capability.spec.ts --grep 'week/past' --repeat-each=3` 실행. 후보는 exit1/**0PASS/3FAIL**, 실제 Core resize 경로에서 같은 width 예외를 재현했다. 기존 assertion/timeout/retry/skip을 완화하지 않았다.
- 대조군: 제품 파일을 기준 main bytes로 복원하고 동일 명령/fixture/브라우저로 실행, exit0/**3PASS/10.3초**, pageerror0. 후보의 실패를 이 대조군 성공으로 덮지 않는다.
- 최초 근본 오류: Core의 가시 scale 계산에서 비어 있는 cell 배열의 첫 width를 읽었다. 공개 sourcemap에서 고정 start와 autoScale 및 resize가 서로 다른 원점을 사용할 가능성을 확인했다. 세부 내부 경합의 완전한 원인 규명은 미완료이며 UNKNOWN을 남긴다. 패키지 수정·private store 쓰기·새 resize 우회로 예외를 가리지 않았다.
- 후보 내용·시험 코드·SHA256·trace·오류 stack: LOCAL:935-candidate-error. 대조군: LOCAL:935-baseline-control. 정확 candidate 파일별 지문은 비공개 관측 목록에 보존했다. 최종 exact-source admission은 NOT TESTED다.
- 상태: BLOCKED. Issue의 안전한 양방향 날짜축 사전시험/STOP 조건에 따라 실패 대안은 제품에 채택하지 않고 설계 결정을 요청한다.

## 후속 설계 결정안

권장안은 기존 단일 제어기 안에서 **오늘 버튼을 눌렀을 때만 날짜 범위를 바꾸는 절차**를 설계하는 것이다. 필요하면 공개 start/end 설정 변경에 따른 Core 내부 재초기화를 허용하되 Gantt 자체를 새로 만들지 않으며, 최신 실제 작업·열·접힘·선택·필터·초안·세로 위치를 다시 확인하고 복원한다. 자정·언어 전환에는 표시만 갱신하고 이 절차를 실행하지 않는다. 범위 확보·복원·현재 사용자 의도 확인 후 실제 좌표가 정착해야 이동 성공이다.

이는 Issue의 단순 기존 경로 확장보다 넓은 날짜축 관리 변경이며, 내부 재초기화 방지 조건과의 정확한 예외 범위를 Owner가 먼저 판단해야 한다. 승인 시 기존 Axis Transaction/Coordinator를 확장하고 별도 스크롤 제어기를 만들지 않는다. 조회 화면은 자기 범위 확보만 수행하고 숨긴 WBS에 쓰지 않는 절차도 함께 설계한다. 그 절차의 실제 지원 가능성·복원·회귀는 아직 NOT TESTED다. PRO·패키지 교체나 요구조건 축소를 승인받았다고 간주하지 않는다.

## 작업 폴더 정리

main에 포함된 clean 폴더3개(`#931`, `#933`, `#925`)는 사용 중 프로세스·컨테이너 마운트·복구 launcher 참조가 없음을 확인했다. 검사 보고·시험 DB는 저장소 밖 보호된 로컬 증거 폴더로 이동 보존한 뒤 `git worktree remove`로 제거했다. 세 번 모두 exit0이며 branch/commit은 보존했다. 원본 작업 폴더의 compose 변경, 미반영 변경이 있는 폴더·운영 volume·백업·key·정상/직전 digest는 보존했다. LOCAL:935-worktree-cleanup에 source와 보존/제거 영수증이 있다.

## 현재 남은 단계

제품 구현, 공통 fast/전체 관련 회귀/Docker/admission, UI 전후 검증, main Push, GHCR·정식 버전·latest, 운영 백업·반영·운영 검증, Issue 종료는 **미실행**이다. 기존 이슈나 과거 이미지의 성공을 이번 PASS로 사용하지 않는다. 전체 AC는 미완료이며 Issue는 OPEN을 유지한다.

## F935-004 — 초기 날짜 범위 조정 취소 뒤 오래된 화면 관측

2026-12-03 Linux 로컬 Chromium의 진행 중 검사다. 기준 main 2319016b594079ab40dcc454cfe3295625f31048에서 작업한 후보이며 정확한 최종 소스 검사와 구분한다. 실행은 `npm run test:e2e -- tests/e2e/gantt-today.spec.ts`, exit 1이다. 교정 전 3 PASS / 3 FAIL. 기존 범위 변경이 취소되면서 새 클릭이 실제 화면 관측을 받지 못해 TIMED_OUT.

범위 변경이 끝나거나 실제 폭이 달라진 채 취소되면 현재 화면 관측을 다시 요청. 좁은 재시험 6 PASS. 원본 로그와 시험 산출물은 LOCAL:935/wbs-first에 보존했다. 이 관측은 정식 게시 근거로 사용하지 않는다.

## F935-005 — 설비 보기의 합성 작업별 연결 입력 누락

2026-12-03 Linux 로컬 Chromium의 진행 중 검사다. 기준 main 2319016b594079ab40dcc454cfe3295625f31048에서 작업한 후보이며 정확한 최종 소스 검사와 구분한다. 실행은 `npm run test:e2e -- tests/e2e/gantt-today.spec.ts`, exit 1이다. 세 화면 첫 시험 12 PASS / 5 FAIL. 설비 조회에 필요한 작업별 연결 정보가 빠져 화면이 준비되지 않았다.

기존 조회 입력 계약에 맞춰 작업별 연결 없음 항목을 제공. 후속 각 폭의 설비 조회가 움직임·표시 검사에 도달. 원본 로그와 시험 산출물은 LOCAL:935/today-all-first에 보존했다. 이 관측은 정식 게시 근거로 사용하지 않는다.

## F935-006 — 재사용된 날짜 칸의 오늘 표시와 축 취소 알림

2026-12-03 Linux 로컬 Chromium의 진행 중 검사다. 기준 main 2319016b594079ab40dcc454cfe3295625f31048에서 작업한 후보이며 정확한 최종 소스 검사와 구분한다. 실행은 `npm run test:e2e -- tests/e2e/gantt-today.spec.ts`, exit 1이다. 브라우저 16 PASS / 1 FAIL. 새 날짜 칸이 기존 요소를 재사용했는데 일 헤더의 오늘 속성이 붙지 않았다. 별도 단위 검사 183 PASS / 1 FAIL에서는 취소를 성공 알림으로 취급했다.

날짜 칸의 클래스 변경을 관측하고 정착한 축과 정착 전 바뀐 폭의 관측 알림을 구분. 후속 브라우저에서 해당 위치 시험 통과. 원본 로그와 시험 산출물은 LOCAL:935/today-all-second에 보존했다. 이 관측은 정식 게시 근거로 사용하지 않는다.

## F935-007 — 날짜 범위 변경 뒤 접힘과 멤버십 적용 누락

2026-12-03 Linux 로컬 Chromium의 진행 중 검사다. 기준 main 2319016b594079ab40dcc454cfe3295625f31048에서 작업한 후보이며 정확한 최종 소스 검사와 구분한다. 실행은 `npm run test:e2e -- tests/e2e/gantt-today.spec.ts`, exit 1이다. 브라우저 17 PASS / 1 FAIL. 날짜 범위 변경 이후 접힘과 Milestone 제외를 재확인하지 못해 완료 관측이 시간 초과했다.

실제 부모 접힘과 현재 멤버십을 다시 반영하고 화면 준비 확인 뒤 이동. 후속 집중 시험 1 PASS, 접힘·선택·세로 240px·같은 인스턴스 확인. 원본 로그와 시험 산출물은 LOCAL:935/today-state-fourth에 보존했다. 이 관측은 정식 게시 근거로 사용하지 않는다.

## F935-008 — 비교용 브라우저 서버 연결 실패

2026-12-03 Linux 로컬 Chromium의 진행 중 검사다. 기준 main 2319016b594079ab40dcc454cfe3295625f31048에서 작업한 후보이며 정확한 최종 소스 검사와 구분한다. 실행은 `npm run test:e2e -- tests/e2e/gantt-today-baseline.spec.ts`, exit 1이다. 기준 화면 비교 첫 실행 0 PASS / 10 FAIL. 별도 포트의 시험 서버가 종료되어 연결되지 않았다.

기준 main 제품 파일과 분리된 시험용 브라우저 실행에서 다시 관측한다. 제품 증거로 사용하지 않는다. 원본 로그와 시험 산출물은 LOCAL:935/baseline-ui에 보존했다. 이 관측은 정식 게시 근거로 사용하지 않는다.

## F935-009 — 기존 브라우저 검사 목록과 새 파일의 불일치

후보 a78fa9a6d9a1da511aa7d9d42c68e2ffe12b7ab4의 공통 fast 검사에서 단위검사 4106 PASS, 1 FAIL, 기존 3 SKIP을 관측했다. 기존 이력의 브라우저 파일 목록이 새 독립 파일을 포함하지 않아 e2e-shard-planner 검사가 실패했다. 정리 후에도 기존 원격 검사 설정과 보존 이력은 유지한다. 오늘 관련 19개 사례는 기존 grid-task-start-reveal.spec.ts에 추가했다. 처음 보고서는 LOCAL:935/a78fa9a6-fast에 보존했다. 전체 허용 여부는 새 후보의 실제 검사로 다시 판정한다.

기준 화면과 변경 후보의 주 보기 비교에서 390/1024px 도구 모음이 4px 높아졌다. 버튼 높이는 유지하고 그룹의 위아래 여백을 줄였다. 별도 날짜 장식 관측도 실제 축 크기 변경에만 반응하도록 줄였다.

## F935-010 — 새 사례를 통합하면서 직전 후보 원장 경로를 변경

후보 b53d7f77의 문서 원문 검산이 F935-004~008의 검사 경로 교정을 감지해 exit 1이었다. 공개 main의 기존 원장과 원문을 보존한다. 두 로컬 후보는 별도 branch에 남기고 아직 공개되지 않은 이번 원장과 시험 정리를 공개 main 기준으로 한 번에 기록했다. 후보 검사는 다시 시작하며 도중에 끝난 이전 시험은 전체 PASS로 사용하지 않는다.

## F935-011 — WBS에서 마우스와 키보드로 여는 안내의 오늘 표시 누락

후보 0e766ec8의 화면 소스를 검토했다. WBS 일·주 헤더의 읽기용 이름과 오늘 버튼에는 오늘 날짜가 있었다. WBS 날짜 헤더의 화면 안내에는 요일·공휴일·근무일 수만 있어 오늘 날짜를 읽을 수 없었다. 기존 안내 안에 오늘 및 날짜를 더하고 동일 헤더에 키보드 초점을 옮기는 실제 브라우저 확인을 추가한다.

동시 검사에서 공통 검사 `npm run lint`는 오래된 브라우저 복사본을 읽던 중 해당 파일이 삭제되어 exit 2였다. 공통 검사에 격리된 보고서 저장 경로를 제공하고, 이전 기록은 LOCAL:935/935-final-fast에 보존했다. 화면 안내 교정 전 후보의 Chromium·Docker 진행은 중단했다. 실제 완료한 개별 검사와 전체 미완료는 구분한다.
