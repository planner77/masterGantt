# #935 — 오늘 날짜 표시와 이동

핵심 목표는 WBS·Resource·설비에서 오늘을 알아보고 버튼 한 번으로 이동하는 것이다. 날짜축 밖에서도 실제 오늘을 보여야 하며, 작업 내용·선택·세로 위치를 바꾸면 안 된다.

## 실행 범위와 승인

- 기준 main/base: `2319016b594079ab40dcc454cfe3295625f31048`, branch `local/issue-935`.
- Owner 2026-12-03: 분석·설계·구현·테스트·정식 GHCR 게시·latest·문서·로컬 운영 반영·불필요 작업 폴더 정리·종료 요청. 원래 Issue의 설계 한정 범위를 대체한다.
- REUSE_DECISION=EXTEND. Owner 답변 `기존 기능 확장 승인(권장)`을 근거로 기존 날짜 계산·단일 Coordinator·조회 화면 scroller를 확장한다.
- 새로운 제어기, PRO 기능, 패키지 교체, private store 쓰기와 새 synthetic capacity 우회는 승인 범위가 아니다.
- 위험 HIGH: 공통 날짜축·스크롤·세 화면 상태 보존. execution_mode=SINGLE, spawn_count=0. qa_method=OWNER_MANAGED_LOCAL, independent_qa=N/A(독립 검토 미실행).
- 앱 2.1.0, Core wrapper 2.7.3/store 2.7.2, Next 16.4.6. 기능 완성 시 버전 규칙상 2.2.0 후보이며 실제 exact source와 게시 버전은 gate 통과 후 고정한다.
- 게시·latest·운영 반영·수동 종료는 이번 요청에 포함된다. 모든 AC와 필수 검사를 충족하기 전에는 실행하지 않는다.

## 설계와 재사용 검토

Issue D1~D6를 구현 설계의 기준으로 한다. 브라우저의 오늘 날짜, 숫자만 있는 Day 헤더, 정확한 Week 내 날짜 구간, 얇은 경계선, 기존 toolbar의 오늘 버튼을 사용한다. 자정·탭 복귀에는 표시만 갱신하고 버튼 클릭에만 수평 이동한다.

기존 `todayLocalDateString`, `timeline-range`, `schedule-view-scale`, `schedule-view-reveal`, `ViewportCoordinator`, `svar-viewport-port`, `observeScaleDecoration`을 검토했다. 날짜축 원본은 Core, WBS 쓰기는 기존 Coordinator/port, 조회 화면 쓰기는 자체 scroller가 맡는다. GSC-01~12, 특히 04/05/06/07/08/09/10을 적용한다. 기준 문서는 위 main의 현행 문서다.

첫 필수 사전시험은 **현재 날짜축보다 앞/뒤에 있는 오늘을 기존 경로로 확보할 수 있는지**다. `DATE_REVEAL`은 현재 Coordinator에서 UNSUPPORTED이며 port도 null을 반환한다. dev 전용 `DIAGNOSTIC_DATE_REVEAL`은 제품 구현으로 사용하지 않고 설치 Core의 능력 관찰에만 사용한다. `scroll-chart`의 date 인자는 날짜축 확장과 구별한다.

## 테스트 선정

TEST_LIFECYCLE_REVIEW=EXTEND. 기존 grid-task-start-reveal(#852), schedule-views(#880/#889/#899/#920), viewport-coordinator/port, timeline-range, projected reveal·scale 및 i18n 회귀를 유지한다. 준비 helper만 재사용하며 기존 단언·timeout·retry·skip은 약화하지 않는다.

- 직접: 날짜 위치·중심 이동·양방향 범위, 자정/복귀·DST·최신 입력 취소.
- 인접: Day/Week·세 View·5폭·34/44px·밀도·전체화면·readonly·locale·같은 instance.
- 음성: 숨긴 WBS 쓰기0, 저장 요청0, 선택/필터/초안/Y 보존·marker OFF·hit-test.
- AC01~07은 순수 함수와 실제 Chromium의 위치/입력·쓰기 관찰로 검증한다. AC08은 공통 fast·전체 관련 영향·Docker·같은 source admit와 UI v2 전후 증거에 연결한다.
- 첫 사전시험은 합성 fixture와 실제 Chromium만 사용한다. 결과가 실패하면 전체 제품 검증 PASS나 게시 근거로 사용하지 않는다.

기존 #852 F852-LOCAL-003/004의 요청 end와 관측 end 혼동, 고정8RAF를 실제 정착으로 오인한 실패, #667의 필터 후 capacity 재축소, #898의 source 오염·후행 복원, #920의 실제 입력 밀도 경계를 확인했다. 누락된 개별 #569/#666/#889 원장 파일은 해당 현행 ADR·통합 원장/Regression Index로 보완하며 파일이 있다고 주장하지 않는다. 과거 #253 overlay 실패·#574/#507 marker/성능 경계는 유지한다.

## 화면·문서·운영

UI_POLICY_APPLICABILITY=UI, ID_DISPLAY_AUDIT=새 ID 노출 없음, DENSITY_PROFILE=Gantt fine34/coarse44, UI_POLICY_RESULT=NOT TESTED. 제품 구현 후 DESIGN, UI_UX_GUIDELINES, PROJECT_UX, 변경된 지원 경계의 GANTT_STATE_CONSISTENCY/ADR, 사용자 가이드/i18n, TEST_PLAN과 원장/Regression Index를 갱신한다. API/DB/스케줄러/Export는 변경하지 않는다.

현재 원본 작업 폴더의 compose 변경과 기존 증거는 보존한다. 최신 main의 별도 worktree를 사용한다. 불필요 폴더는 clean 여부·미반영 commit·사용 중 프로세스·증거 보존을 확인한 뒤 제거한다. 운영 volume·백업·key·정상/직전 digest는 정리 대상에서 제외한다.

Actions enabled=false, main active rules deletion/non_fast_forward, classic protection404를 읽기 전용 확인했다. Push 직전에 다시 확인한다. PR·원격 CI는 실행하지 않는다. 현 단계 전체 테스트·게시·운영·종료는 미실행이다.

## 사전시험 후 현재 상태

[F935-001~003](../../ISSUE_935_FAILURE_ANALYSIS.md)의 실제 결과로 양방향 날짜축 gate를 통과하지 못했다. 자동 범위 후보는 철회하고 제품 파일은 기준 main과 정확히 일치한다. 임시 사전시험·원본 실패와 후속 대조 자료는 LOCAL:935에 보존했다. 공개 제품 소스·기존 테스트의 약화는 없다.

현재 lifecycle=REUSE_REVIEW/DECISION_REQUIRED. 내부 재초기화를 제한적으로 허용하는 버튼 클릭 전용 범위 변경·상태 복원 예외를 Owner에게 요청했다. 기존 EXTEND 승인과 게시·운영·종료 승인은 유지되며 반복 승인을 요구하지 않는다. 이 새로운 예외만 미확정이다.

문서 동기화: Work Packet·실패 원장·Regression Index를 갱신했다. DESIGN/UI_UX_GUIDELINES/PROJECT_UX/상태 ADR/사용자 가이드/i18n/TEST_PLAN은 제품 대안 미채택으로 현행 계약을 유지한다. 승인·구현 뒤 실제 변경에 맞게 갱신한다. API/DB/스케줄러/Export는 변경 없음. 정식 버전·이미지·latest·main·운영은 미변경이다. clean이고 main에 포함된 옛 작업 폴더3개를 제거했고 검사 보고/시험자료·commit/branch는 보존했다.

## Owner 승인 후 구현과 검사

2026-12-03 Owner가 클릭 때의 범위 변경과 한정적 내부 재초기화를 승인했다. 기존 재사용과 정식 게시, latest, 운영 반영, 종료 위임을 유지한다. 기존 실패가 담긴 계획을 보존하고 [재개 기록](https://github.com/planner77/masterGantt/issues/935#issuecomment-7360814700)을 연결한다.

제품 후보 2.2.0은 기존 날짜축·스크롤 제어기를 확장해 일·주, WBS·Resource·설비에 오늘 표시와 이동을 제공한다. 조회 화면은 자체 범위를 넓히며 기존 읽기 데이터와 스크롤 위치 보존 절차를 공유한다. 브라우저 날짜는 자정·탭 복귀·클릭 때 갱신한다.

DESIGN·UI_UX_GUIDELINES·PROJECT_UX·GANTT_STATE_CONSISTENCY·GANTT_ADAPTER_ADR·I18N_PHASE_C·TEST_PLAN·PLAN을 갱신했다. API·DB·스케줄러·Export 문서는 해당 계약에 변경이 없어 유지한다. 원격 실행은 현행 운영상 N/A다.

기존 #852/#899/#889/#920/#574/#507 인접 시험과 새 #935 테스트를 기존 영향 선택에 연결한다. 새 단위 검사는 일·주·연말·자정과 물리 폭 제한을 확인한다. 실행 결과는 [원장](../../ISSUE_935_FAILURE_ANALYSIS.md)에 기록하고 출시 결과는 GitHub Issue의 실제 최종 기록으로 연결한다.
