## Issue #925 — 공통 WBS 소비자 (2026-11-28)

명시 Task/Summary/Target archive 연관만 사용하며 controls/coordinates나 조율 mode로 sourceScope를 확대하지 않는다. 개인 조건 이전 T0·현재 exact Task/Assignment 교집합·Capacity·비가산 소계·full Gate/공수와 Excel bridge는 유지한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #819 — 분석 화면 표현의 지속 계약

리소스 6peer는 [DESIGN의 밀도 상속](../DESIGN.md#화면-확장-시-밀도식별정보-계층-상속-issue-819)에 따라 fine36px·13px/20px, coarse44px 제어와 이름 우선·기술ID on-demand를 적용한다. 필터/현재 범위·핵심 지표·차트/표·보조 진단/Export 구획을 구분하며 반복 설명은 명명된 도움말로 제공한다. 주요 KPI 숫자를 강조해도 action label은 제어 typography를 따른다.

기존 source/snapshot·고유 Task/Assignment·분모/단위·부분합/null/설정0·미설정·비가산·선택 범위와 Project 전체 참고·Milestone 전체 Gate·Plan/견적/Excel의 독립 의미는 그대로다. snapshot/revision 원문은 접힌 상세에서 확인하고 이를 이름/상태보다 먼저 노출하지 않는다. 실제 구현·로컬/원격 증거는 [#819 Work Packet](exec-plans/active/ISSUE_819.md)을 따른다.

## Issue #806 — 리소스 통합 Workspace 종단 검증 (R1/R2/R3)

[#806 Epic 종단 수용 원장](ISSUE_806_EPIC_ACCEPTANCE.md)은 #807 기본 현황·동적 계층·Milestone/Plan/견적 통합, #808 canonical read model, #809 세 유형 차트·같은 원본 상세 및 #800 5폭 Geometry를 **출처 SHA·실행 환경별로 분리**해 연결한다. R1에서 기존 `기존 분석`의 고유 기능을 제거하지 않았으며 chart는 활성 peer에서만 조회한다. 같은 unfiltered Project의 dynamic/차트는 정확 canonical Task/Assignment ID 집합을 공유하고, 서로 다른 검색·scope·projection/단위의 snapshot이나 수치를 자동 동등화하지 않는다. 새 #806 E2E는 R1 기존 브라우저 테스트를 확장해 이 교차 계약을 검증하며 새 저장소·계산식·PRO 의존성을 도입하지 않는다. 현재 0.135.1 정확 PR Head의 Required/Trusted QA·현장 실측은 별도 증거 확보 전 `NOT TESTED`다.

## Issue #809 — 동일 분석 응답의 차트 소비

리소스 작업면의 차트는 #808 `ResourceAnalysisResult`를 기존 WBS query의 opt-in 응답으로 소비한다. 기존 서버 read transaction에서 만든 sourceContext·snapshot/revision·정규 필터·fetch generation과 scopeKey를 결속한다. legacy Resource snapshot을 WBS snapshot으로 cast하거나 chart별로 원장을 재구성/독립 fetch하지 않는다. 상세 wire·오류·예산은 [API](API.md)의 #809 계약을 따른다.

| 의사결정 | 차트/동일 데이터 표 | 보존할 의미 |
| --- | --- | --- |
| 언제 개인 부하가 높은가 | 주/월 계획·기준 Capacity 비교, Load/Peak/개인 초과 | 선택 기여와 동일 개인 Project 전체 참고를 분리; Group 평균으로 개인 위험을 감추지 않음 |
| 누구에게 업무가 집중되는가 | 개인/Group/Global Role/개발등급별 공수·고유 Task 상태 순위 | Top N은 표시 범위, 전체 총계 아님; Group/Role 중첩 비가산 |
| 어느 Milestone/실물에 기여하는가 | Resource×Milestone·공정/WorkArea/설비/System의 기여 | 업무 연관은 실물 인원/실적 아님; 전체 Milestone Gate는 선택 완료율과 별도 |

그래프·데이터 표·원본 상세는 동일 raw Task/Assignment와 단위를 사용한다. nullable/partial·설정0·미배정·M/M 기준 미설정·Capacity0은 기존 R2 값 그대로 표현한다. 기간 비교 막대의 계획/Capacity 공통 축은 M/D이며, 공수 표시 단위 M/M은 텍스트 환산이다. 막대 축·Capacity 단위를 별도로 명시하여 전체 축이 M/M으로 바뀐 것으로 읽히지 않게 한다. 과투입·공수 미설정·개인 미배정·완료/지연은 현재 분석 범위와 T0 진단 범위를 구별한다. 실제 실적/근태/전사 가용성·원가를 생성하지 않는다. 기존 Plan/지원 Excel과 비교할 때는 source/snapshot/scope/단위/ID 집합이 동등한지 먼저 확인한다. 서로 다른 보고의 총계를 같은 숫자라고 보장하지 않는다.

정확 근거 선택은 기존 read 재검증과 editor/Gantt gateway를 거친다. 늦은 응답·조건 변경·stale는 이전 결과를 빈 정상/실행 가능한 근거로 대체하지 않는다. 실행 증거와 한계는 [#809 계획](exec-plans/active/ISSUE_809.md)·[누적 원장](ISSUE_809_FAILURE_ANALYSIS.md)을 따른다.

### T0 정확 진단 인계와 캐시 수명

개인 미배정 T0는 개인 조건 적용 전 모집단이라 현재 개인 report 밖의 Task를 포함할 수 있다. T0 일정 액션에만 원 report의 source/snapshot을 먼저 재검증하고 `resourceIds/groupIds/roles/developerGrades/search/resourceActivity/groupActivity` 7개 조건을 제외한 기존 WBS report를 명시적으로 읽는다. taskSearch·실효기간/기준일·Task/WBS/Milestone/실물·원 binding.scope·M/D 환산 기준은 유지한다. 별도 analysis/Plan은 요청하지 않고 같은 canonical dataSnapshot·Project/catalog/calendar 세대·기간/환산 basis 및 정확 T0 부분집합을 확인한 뒤 Task IDs와 개인 Assignment0을 기존 일정 gateway로 인계한다.

원래 개인 조건/차트 선택은 변경하지 않는다. 동일 query·방문·revision·refresh 세대의 확정 모델은 재사용해 복귀 DOM/초점을 보존하고, 현재 조건/revision/refresh와 일치하지 않는 모델은 표시·명령에 사용할 수 없다. 같은 키로 돌아와도 오류/known-stale가 없고 해당 세대의 확정 모델일 때만 재사용한다. 오류/known-stale는 캐시를 폐기한다. T0 추가 조회의 실패/범위초과/출처 변경·닫기/새 사용자 의도는 오래된 명령을 실행하지 않으며 원조건을 유지하고 재조회를 안내한다. 다른 KPI나 전체 조건을 자동 동기화하는 동작이 아니다.

## Issue #808 — 차트용 분석 read model과 기존 지표 인벤토리

R2는 [#806](https://github.com/planner77/masterGantt/issues/806)의 데이터 계약이며 화면 shell은 #807, 차트 rendering은 #809가 소유한다. `src/domain/resources/resource-analysis.ts`와 `src/contracts/resource-analysis.ts`는 기존 canonical WBS Task/Assignment 원장을 읽는 순수 adapter다. 별도 공수 엔진·HTTP route·DB·materialized view는 추가하지 않는다. 실제 실행/미검증·승인 범위는 [Work Packet](exec-plans/active/ISSUE_808.md)을 따른다.

### 지표·출처·지원 뷰 인벤토리

| 판정 | 지표 / 필요 데이터 | source ID / selector 및 필터 의미 | 지원 view |
| --- | --- | --- | --- |
| KEEP | 고유 Task/Assignment/Resource, 완료·진행·지연, M/D/M/M, unset/partial/0 | `resource-kpi.ts` prepare/select/summarize. 공수는 Project+Assignment, Task 상태는 Task distinct; 같은 개인 Assignment에 Resource/Group/Role/grade 적용 | 기존 ResourceDashboard·Milestone·Excel |
| KEEP | 실제 공정/WorkArea/설비/System·Resource/Group/Role/Milestone 교차 | `resolveWbsTaskLedger` → `selectWbsTaskLedger` → `summarizeWbsTaskLedger`, canonical Task/Assignment/Resource IDs·관계 provenance. 공유 경로 소계 비가산 | WBS view·Resource root·정확 상세·지원 Resource Excel |
| KEEP | 등록/역할-only/배정/미배정·Group-only 구별 | WBS `participation`, `tasks`, `assignments`, `diagnostics`의 원래 grain. 등록이나 실물 역할은 개인 공수/Capacity를 만들지 않음 | 동적 리소스·프로젝트 등록·원본 상세 |
| KEEP | 기간별 계획/Capacity/Load·peak·초과일·초과 M/D | `selectWbsTaskLedgerPlanScope` → `calculateResourcePlan`; R은 기존 개인 모집단, 선택과 동일 개인 Project 전체 참고를 별도 보존 | Resource Plan·주월·일별 상세·지원 Excel |
| KEEP | ISO주/월·기간 clipping·Calendar | `buildResourcePlanPeriods`와 effective Resource calendar. 기간 양끝 inclusive, 달력 단위 Capacity와 개인 excess 합 | Plan·기간 series |
| KEEP | 정확 source/snapshot와 Excel | WBS Resource-root `resourceAdapter {report,binding}` → 기존 bounded detail/scope/Plan/Excel 검증 | current/project·Task/Assignment 상세·OOXML |
| EXTEND | 분석 pivot/series·상위 N·과투입 순위·exact IDs·등급 slice | 새 typed adapter에서 위 원장/selector를 포장. 표시 이름 대신 canonical ID, 같은 축 OR/다른 축 AND. top N은 표시 subset이며 총계 아님 | #809가 소비할 내부 read model |
| N/A | SQL/materialized view/저장소·실적/근태/FTE/원가 | 현재 원장으로 계산 가능; 새로운 persistence와 추정 실적 불필요 | 지원하지 않음 |

기존 legacy Resource API의 폐기 공정/WorkArea 필터를 부활시키지 않는다. 새 adapter는 WBS의 명시 공정/WorkArea·실물 selector를 사용한다. 같은 관계로 선택된 Task를 개인·실물 인원·실적·제어 종속으로 해석하지 않는다. 사용자 Target 분석 축을 추가하지 않는다.

### 범위·분모·비가산 계약

같은 차원의 복수 선택은 OR, 서로 다른 차원은 AND다. 기존 `selectWbsTaskLedger` selector 배열 자체는 동일 축도 AND이므로 새 adapter가 축 내 원시 ID 합집합을 만들고 중복을 제거한다. 개인/Group/Role/grade 조건은 한 개인 Assignment에서 모두 일치해야 한다. 다른 담당자의 속성을 결합해 Task만 일치시키지 않는다. Group membership 중복·Role 중복·Milestone/실물 중복 경로에서 Assignment를 재합산하지 않는다.

총계의 기준은 선택 원시 Task/Assignment ID 집합이며 pivot/상위 N/중첩 소계의 합이 아니다. Task 전체/진단 T0와 개인 Assignment A의 할당 Task, Capacity R은 서로 다른 grain이다. 상태 필터를 적용한 Task 완료율은 그 선택 집합의 completed/Task count이며 full Project 완료율로 표시하지 않는다. Milestone 전체 Gate/Ready/Blocked는 full canonical projection이며 개인 기여·선택 Task 완료율과 분리한다.

M/D는 기존 calendar-clipped 계획공수이고 M/M은 유효 고정 `mdPerMm`으로만 환산한다. 미설정 M/M은 null, all-unset plannedMd=null, partial은 known 합과 partial 상태를 함께 전달하고 configured0/empty0과 구분한다. Capacity0의 Load는 null이다. 그룹 초과는 개인의 일별 excess 합이며 그룹 평균으로 개인 초과를 숨기지 않는다. Project 참고는 같은 R·기간·Calendar의 Project 전체 공수이며 전사 가용성이나 등록 인원 전체 Capacity가 아니다.

### 개인 교집합과 미배정 pivot (PR811 REWORK_R01)

sourceScope와 추가 개인 조건은 동일 Assignment ID에서 먼저 교집합하고 그 결과의 Task로 개인 A의 Task count/완료 분모를 재유도한다. 공동담당 Task가 다른 담당자의 조건에 맞더라도 source의 개인 Assignment와 교집합이0이면 개인 Task로 남기지 않는다. source의 명시 exactAssignments, Resource/Group/Role path와 같은 개인의 Role/등급 조건에도 같은 규칙을 적용한다. 개인 필터를 적용하지 않는 T0 진단의 `diagnosticTaskIds`는 별도 보존하며 빈 A를 빈 T0로 바꾸지 않는다.

Resource/Group/Role pivot은 현재 분기의 실제 개인 미배정 Task membership에서 `null` 후보를 보강한다. Resource 등록·개인 metadata에 분류가 모두 있어도 `GROUP_ONLY`/완전 미배정 Task가 있으면 정확한 null cell과 상세 selector를 제공한다. Group/Role null은 개인 분류/배정 관점이며 직접 Group 책임을 개인 배정으로 승격하지 않는다. null cell의 `tasks`는 일반 업무 Task, `assignments`는 개인 A이므로 미배정 Task2/Assignment0/공수0이 정상이다. 개인 Assignment나 Capacity를 만들지 않는다.

여러 축의 null 후보는 현재 pivot prefix의 선택을 따른다. null과 실제 Resource의 OR는 기존 원시 ID 합집합이며 중첩 cell을 전체 공수로 재합산하지 않는다. 등록-only catalog 행은 빈 cell로 남길 수 있지만 raw 개인 배정이 없는 Task의 미배정 분기와 구분한다. 의도적인 null 선택은 보존하고 기존 개인 Assignment가 교집합에서 제외된 Task를 가짜 미배정으로 다시 넣지 않는다. [원본 재현·교정](ISSUE_808_FAILURE_ANALYSIS.md), [검증](evidence/issue-808/rework-r01-local.json).

### 차트 소비 우선순위·상세

R3가 기본 지표를 선택할 때 사용하는 권장 핵심은 (1) 개인 배정 인원/등록 인원 구분, (2) 계획 M/D와 M/M 기준, (3) 고유 Task 완료/지연, (4) Capacity/Load, (5) 개인 peak/초과, (6) 공수 미설정이다. 이번 R2는 화면의 기본 표시를 변경하지 않는다. 상세 분석에는 Resource/Group 순위·기간 추이·Milestone 기여·Role/grade 분포·과투입 순위 및 raw Task/Assignment 근거를 공급한다. Group/Role/Milestone/실물은 중첩 분류라 100% 배타 composition/stack 총계로 사용하면 안 된다. null·부분합·분모·선택/Project 참고·단위를 차트와 표 모두 유지한다.

조회 출처·Project revision·snapshot·기간·기준일·필터·단위·fetch generation을 명시적으로 결속한다. WBS report snapshot은 spec/source/scope에, legacy Resource snapshot은 raw data/정규 필터/기간/환산에 묶여 문자열이 달라야 할 수 있다. 서로 다른 DTO를 snapshot 같다고 cast하거나 화면 요청의 늦은 응답을 현재 차트로 표시하지 않는다. 서버 canonical read snapshot에서 모델을 만들고 현재 요청 provenance를 재검증해야 한다. stale/권한 오류를 이전 데이터 또는 빈 정상 결과로 대체하지 않는다. HTTP401/403/412 처리와 export 현재 snapshot 검증은 기존 consumer/service 책임이다.

### R3 호출 seam과 검증 책임

`buildResourceAnalysis({ledger, source, expectedSource, sourceScope, query})`를 기존 인증된 서버 read transaction 안에서 호출한다. `source`는 원래 `WbsViewSourceContext`인 `sourceContext`, 요청 `fetchGeneration`, 정규화한 `filters`를 보존한다. `source.filters`는 `ledger.kpi.filters`와 일치해야 한다. `query`는 `conditions`, 최대2개 `pivot`, `granularity=week|month`, `unit=M/D|M/M`이며 조건을 해제하면 새 scope가 된다.

원 출처의 path/scope 또는 system spec으로 범위를 좁혔으면 `sourceScope`가 필수다. 기존 `createWbsViewProjection(...).selected`가 산출한 같은 거래의 `{taskIds, assignmentIds, rows, selection.t0}`를 `{source, taskIds, assignmentIds, taskRows: rows, diagnosticTaskIds: selected.selection.t0.map(task => task.taskId)}`로 인계한다. `taskIds`는 선택 근거이며 `diagnosticTaskIds`는 개인 조건을 적용하지 않는 기존 T0 진단 분모로, 두 집합을 혼용하지 않는다. `taskRows`는 선택된 실제 공정/WorkArea/설비/System/Milestone 근거를 보존한다. 이는 **호출자가 검증한 원장의 선언**이며 모델의 출처 동등성 검사가 DB snapshot 해시나 HTTP 접근 권한을 독립 인증하는 것은 아니다. 임의 client JSON으로 ledger/sourceScope를 구성해 신뢰해서는 안 된다. legacy 원본은 입력 내부에 유지하고 결과의 Task 근거는 중립 실물/Task/Assignment 필드만 제공한다.

응답 사용은 `acceptResourceAnalysisResponse({source, scopeKey}, response)`로 현재 요청을 확인한다. `scopeKey`는 source·기본 필터·추가 조건·정확 sourceScope·pivot·granularity·unit을 결속하므로 같은 세대의 다른 조건도 재사용하지 않는다. fetch generation 증가·Abort·401/403/412 이후 표시 제거는 소비자 책임이며 helper는 실패/역전/출처 불일치에 null을 반환한다. `selectResourceAnalysisDetails`는 같은 모델의 cell selector만 인수한다. 과투입 순위와 `selectResourceAnalysisPlanDetails`는 source/scopeKey·Resource·selected/project·기간·granularity를 유지해 선택80%의 Assignment와 Project140%의 원시 Assignment를 혼동하지 않는다.

기존 Plan 예산200,000 resource-days/1,000,000 assignment-days/5,000 matrix cells, 기존 report2MiB UTF-8 직렬화·축당200/전체400 raw ID token 한도를 재사용한다. 분석 자체는5,000cells/256 OR조합/500,000 selection work rows로 유한하다. ID 검증 scan도 같은 작업량 예산에 포함하며 중복 token을 제거하기 전에 개수를 제한한다. 한도 초과는 `ANALYSIS_LIMIT_EXCEEDED`로 전체 실패하며 결과를 조용히 자르지 않는다. top N은 생략 건수와 원래 총계를 함께 반환하는 명시 표시 동작이다.

새 typed 분석 모델 자체는 workbook writer나 범위 지원을 확장하지 않는다. 기존에 지원되는 Resource root/Plan/Excel의 같은 canonical ID집합·범위·기간·환산을 비교하며, 미지원 spec은 기존 전체 오류를 유지한다. 실제 차트 UI/응답 역전/드릴 왕복의 browser 종단 증거는 #809에서 추가한다.

## Issue #807 — 보고별 단일 Workspace와 출처

리소스의 기본 진입은 기존 **기본 현황**이며 동적 계층 탐색·Milestone 교차·Resource Plan·견적/Excel을 peer로 선택한다. 활성 보고의 조건·범위·KPI를 한 번 표시한다. 기존 Resource 보고와 WBS resource-root 보고의 selector·snapshot·검색은 독립이며 호환되는 기간·기준일만 명시적으로 인계한다. 인계 후 대상 보고의 새 확정 결과를 사용하며 원본 snapshot을 대상 출처로 재사용하지 않는다.

화면 통합으로 고유 Task/Assignment·M/D/M/M·T0/A/R·Group 중첩·등록/개인 배정·부분합/미설정/0/null·선택80%/같은 개인 Project140%·full Milestone Gate의 계산이나 분모는 바뀌지 않는다. 주월 Plan·개인 일별 Peak/과투입·개발 견적과 current/project Excel은 기존 consumer·원본 drill을 사용한다. 동적 root=Resource·개인 view spec·하위 축도 보존한다. R2 집계와 R3 차트는 [#808](https://github.com/planner77/masterGantt/issues/808)/[#809](https://github.com/planner77/masterGantt/issues/809)의 별도 범위다. [인벤토리·검증](exec-plans/active/ISSUE_807.md).

## Issue #785 — 실물 필터와 기존 공수·Plan 보존

공개 resource/WBS v2는 실물 중심 필터/출처를 제공하며 Target 계층·교차표·선택·카탈로그·진단을 사용자에게 제공하지 않는다. 명시 v1 읽기는 deprecated 호환이며 새 UI에서 사용하지 않는다. 내부 resolver/수치 golden은 유지한다. 새 Equipment/System 조건은 직접+보존 관계의 실제 유효 인스턴스 합집합을 조회하며 기존 member-only 조건으로 대체하지 않는다. 공정/WorkArea는 WBS 명시 문맥을 사용한다.

일반 Task T0, 선택 Assignment A, 기존 Capacity R·Calendar·선택80%/Project140%, full Milestone Gate, M/D/M/M의 null/0/미산출·등록 quantity·비가산 총계는 유지한다. 정확 상세·일별 Plan·과투입 원인은 원본 Task/Assignment ID로 연결하며 출처를 중립 실물 관계로 표시한다. 아래 Target 보기/필터/진단 설명은 이전 API/UI 이력이다. [API](API.md), [현행 안내](TARGET_RESOURCE_USER_GUIDE.md), [실행 원장](exec-plans/active/ISSUE_785.md).

## Issue #556 — 일정에서 담당자·공수 조회

일정의 검색·필터 인접 `담당자·공수 조회`는 선택 일반 Task 및 선택 Summary 자손의 모든 개인 Assignment를 기존 `scheduleToResources()`로 전달한다. 현재 Summary 전체는 별도 `Summary 전체 담당자·공수` 명령이며 선택 집합과 합치지 않는다. 단순 readonly는 조회를 막지 않는다. 선택 없음·일반 Task 없음·편집/저장/탐색 대기는 원인별 안내하며 개인 배정0은 기존 빈 결과 안내를 사용한다. 기존 exact Task/Assignment ID, 전원 포함 정책, M/D·M/M/환산·source conflict/복귀를 변경하지 않는다. [P1 범위/증거](exec-plans/active/ISSUE_556.md).

## Issue #734 — 설비 관점의 작업·공수 경계

설비 전용 consumer는 #728/#729의 서버 고유 합집합과 기존 Calendar/allocation/환산 정책을 그대로 표시한다. 개인 미배정 Task도 일반 업무 KPI에 남으며 Owner 책임 역할만으로 Assignment/공수/Capacity를 만들지 않는다. 원본 수량·작업 진척·계획 M/D/MM·미설정·전체 Milestone Gate는 다른 지표다. 다중 WorkArea/Milestone의 소계를 더하지 않고 같은 Assignment는 상위에서 한 번 계산한다.

설비 유형 선택은 서버 조회 조건이다. 같은 Task의 업무 연관은 실제 제어 소속이 아니며 정확한 Task/Assignment ID와 source/snapshot을 기존 editor/drill로 전달한다. 기존 Resource Plan·Capacity R·과투입·견적/Excel 계산과 #624/#731 KPI는 유지한다. 설비 root의 동적 Excel은 미지원이며 Resource root는 #736의 동일 출처 Export 계약을 지원한다. [설비 수치 정의](LOGISTICS_DASHBOARD.md#issue-734--설비-최상위-관점), [검증](exec-plans/active/ISSUE_734.md).

## Issue #736 — 리소스 고정 관점과 기존 분석의 보존

리소스 관점은 Target0에서도 `root=resource`·하위 없음으로 시작하고 개인 browser 설정은 보존한다. `리소스→공정→WorkArea→[설비 | 물류 시스템]`, `리소스→Milestone→공정`은 조회 preset이며 축 추가·삭제·재정렬은 원본 WBS/배정/Target을 변경하지 않는다. 새 계산기를 만들지 않고 #728 원장·#729 snapshot API·#730 renderer와 기존 Resource/Plan/Excel 산식을 사용한다.

| 지표/상태 | 원본·범위와 계산 |
| --- | --- |
| 명시 등록/역할 사용/개인 배정/비활성 | 동일 snapshot 구성 참고. 등록-only와 역할-only는 Assignment·투입률·실적이 아니다. 전역 전체 사람을 프로젝트 인원으로 간주하지 않는다 |
| 관련 작업·완료·지연·기간가중 진척 | 현재 source/selector의 고유 일반 Task. 진척=`Σ(duration×progress)/Σ(duration)`·분모0=null, 지연=미완료이며 계획 종료일<기준일 |
| 개인 계획 M/D·M/M | 같은 Resource의 고유 `(projectPublicId,assignmentId)`와 기존 Calendar/allocation·환산 설정. 다른 공동담당자·역할 참조 공수는 포함하지 않음 |
| 미설정/부분합/설정0/작업0 | `unset`/`partial`/configured zero/empty를 보존. M/M 환산 미설정은 null이며 사람 수·설비 수량으로 공수를 생성하지 않음 |
| 담당 공정·설비·System·Milestone | 같은 개인 Assignment의 Task 교집합. 책임 역할·프로젝트 참여만으로 다른 Task/사람을 포함하지 않음 |
| 선택 부하/Project 전체 참고/Capacity | 기존 Plan의 동일 R·resource-day Calendar 기준. 선택80%여도 다른 대상60%를 포함한 Project140%를 유지하며 등록 인원으로 R을 확대하지 않음 |

다중 WorkArea·공정·Group·Milestone 경로에 같은5M/D Assignment가 반복되더라도 고유 총계는5M/D다. 행·소계는 근거이며 Project 전체로 재합산하지 않는다. Task 완료/진척과 실제 근무실적·물리 설치율은 구별한다. Milestone 선택 작업과 전체 Ready/Blocked/Completed Gate를 분리한다.

기존 기본 현황·Group/Role·등급·Milestone/Target 계층·비교·주월 Plan·일별 상세·개인 Peak/과투입·개발자 견적·Excel은 보조 분석 경로에서 보존한다. 새 개인/동적 조건과 기존 분석의 독립 필터를 같은 조건이라고 표시하지 않는다. 정확 Assignment 편집과 선택 밖 과투입 원인 수정 후 출발 조건/상세로 복귀한다. 지원 Excel의 새 source/snapshot 경계는 [Excel 계약](EXCEL_EXPORT.md#issue-736--리소스-동적-조회와-excel), 보존 인벤토리와 실제 검증은 [Work Packet](exec-plans/active/ISSUE_736.md)을 따른다.

## Issue #735 — 시스템 관점의 단위와 작업 범위

시스템 관점은 같은 WBS 원장을 직접 또는 명시 조율 범위로 선택한다. 고유 System1식·실제 제어 설비 관리단위/quantity는 구성 참고이고, 고유 일반 Task·완료/지연·기간가중 진척과 개인 Assignment의 M/D/M/M는 현재 서버 선택이다. 같은 원본의 여러 공정/구역/Target 경로 소계는 비가산이다. PI/개발자 책임 등록은 개인 Assignment·공수·Capacity R를 만들지 않는다.

공정0 공통 작업·작업0 시스템·미배정/공수 미설정·기간분모0/null과 M/M 미설정을 보존한다. 필터된 Task 진척이 Milestone 전체 Gate를 대체하지 않으며 Resource의 선택 부하/같은 R의 Project 참고/Capacity 기존 의미는 변경하지 않는다. [시스템 지표와 출처](LOGISTICS_DASHBOARD.md#issue-735--물류-시스템-전용-관점), [AC 및 실제 검증](exec-plans/active/ISSUE_735.md)을 따른다.

## Issue #733 — 공정 관점 KPI 소비

공정&WorkArea 전용 화면은 #728 원장을 사용하는 #729 `WbsViewReportDto`의 서버 고유 총계와 diagnostics를 소비한다. 화면별 별도 공수·진척 계산기를 만들지 않는다. 구성 공정/구역은 동일 read snapshot catalog의 distinct ID, 설비관리단위는 distinct equipment ID, 수량은 원본 quantity, 시스템은 distinct instance당1식이다. 등록-only 구성은 Task/개인 배정0이어도 조회한다.

Legacy 문맥·명시 공정 없음의 원본 문맥 진단은 전체 canonical Task 객체(일반 Task/Summary/Milestone) 기준이며, 필터된 일반 작업 실적 KPI와 모집단이 다르다.

작업은 현재 필터와 경로의 고유 일반 Task다. 완료·지연·기간가중 진척은 `totals.tasks`의 count/numerator/denominator/percent를 사용하고 분모0을0%로 바꾸지 않는다. 계획 M/D/M/M는 `totals.assignments.effort`의 설정0·일부 미설정·전체 미설정·배정없음 및 M/M 환산 미설정을 보존한다. 구성 총량과 관련 작업 `relatedMembers`·coverage/출처는 구별한다. 개인 배정 없는 Task를 진척에서 버리거나 구역 수/설비 수로 공수를 배분하지 않는다.

서버 `fullMilestones`는 선택 공정/구역의 일부 작업 완료와 별개인 전체 membership/선행 Gate다. 표의 소계·단계 추가/제거는 상위 고유 총계에 가산하지 않는다. [공정 관점 정의](LOGISTICS_DASHBOARD.md#issue-733--공정workarea-전용-관점), [Work Packet](exec-plans/active/ISSUE_733.md)의 AC-test 및 실제 증거를 따른다.

## Issue #731 — 기존 물류 KPI의 공통 원장 소비

`대시보드 → KPI`는 기존 화면을 유지하며 #728/#729 공통 원장의 integrated 출처를 전용 read API로 요청한다. 기존 Resource 기본/Plan/Target API와 `projectionOrder`의 default·분모·Excel은 바뀌지 않는다. KPI 전용 DTO를 기존 Resource DTO로 cast하거나 기존 목록 소계를 더하여 전체를 만들지 않는다.

작업 KPI는 고유 일반 Task, 계획 공수는 고유 개인 Assignment, 등록 구성/참여는 별도 참고다. 등록-only 인원·역할·다중 WorkArea가 공수/Capacity를 만들지 않는다. nullable/partial/설정0과 full Milestone Gate를 보존하고 상세 Task/Assignment는 정확 원시 ID·source·snapshot으로 기존 editor에 연결한다. [물류 KPI 계약](LOGISTICS_DASHBOARD.md#issue-731--기존-kpi와-통합-출처)·[기능 보존/실행](exec-plans/active/ISSUE_731.md) 참조.

## Issue #730 — 공통 동적 표의 지표 소비

공통 조회 UI는 #729 view spec/report/details/scope를 그대로 사용한다. root와 하위 경로 변경은 저장 WBS나 Assignment를 바꾸지 않는다. 고유 Task·개인 Assignment·기간가중 진척·계획 M/D/M/M은 서버 원시 합집합 값이며 구성 수량/등록 인원·중첩 소계와 분리한다. 하위 소계를 합쳐 상위 지표를 재계산하지 않으며 등록-only/작업0·미배정·미설정·null을 빈 성공이나 오류로 대체하지 않는다.

설비/System 형제 분기는 동일 깊이·동일 후속 축을 사용한다. 다중 WorkArea의 동일 설비와 Task/Assignment는 경로별 viewRowKey가 다르지만 원본은 같다. 상세/일정 이동은 선택 path와 snapshot을 재검증하고 exact Task/Assignment 교집합을 유지한다. full Milestone Gate는 선택 작업 완료와 별도다. 기존 Resource KPI/Plan 및 Target 호환 조회는 계속 제공하며 Resource root Excel은 위 #736의 동일 출처 계약을 사용하며 다른 root의 미지원 조건을 기존 workbook으로 우회하지 않는다. [Project UX](PROJECT_UX.md), [Work Packet](exec-plans/active/ISSUE_730.md)을 따른다.

## Issue #729 — versioned WBS 조회 소비 계약

신규 opt-in view API는 #728 원장의 일반 Task 합집합과 개인 Assignment 공수를 분리한다. 등록-only Resource는 작업0 root로 남지만 등록/책임 역할로 Task 배정·공수·Capacity R를 생성하지 않는다. 공정·설비·System·Group·Milestone 소계는 중첩 가능하며 상위 총계를 소계 합으로 계산하지 않는다. 기존 Resource Dashboard/Plan/Target 필터·projectionOrder의 의미와 기본 응답은 유지한다.

새 source는 명시 Task 공정0..N이며 기존 설비/System 유도 공정과 숫자가 항상 같다는 뜻이 아니다. 같은 원시 Task/Assignment 집합에서 기존 Calendar/allocation·M/D/M/M·full Gate 계산을 재사용한다. 기준일·기간·필터·view spec·문맥을 같은 snapshot에 결속하고 상세/drill은 선택 경로의 exact IDs를 다시 검증한다. Plan·Excel 소비자는 source metadata를 함께 인계해야 하며 새 spec을 지원하지 않는 기존 Excel 요청은 전체 거부한다. wire/예산/오류는 [API](API.md#issue-729--versioned-wbs-다관점-조회), 지표 정의는 [WBS 원장](WBS_TASK_LEDGER.md), 실제 실행은 [Work Packet](exec-plans/active/ISSUE_729.md)을 따른다.

## Issue #728 — 일반 Task와 개인배정 KPI의 공통 원장

새 opt-in WBS Domain은 전체 일반 Task 현황과 기존 개인 Assignment A 기반 KPI를 함께 제공한다. 무배정 Task를 진척/완료·지연에서 소실시키지 않고 T0 개인 미배정·Group-only·공수 미설정 진단을 유지한다. 기존 Resource API와 `renderResourceKpi`의 A 의미는 변경하지 않는다. 등록 인원은 #727 명시 참여, 배정 인원은 원시 일반 Task 개인 Assignment에서 산출하며 책임 역할/Group/등록-only로 배정·공수를 만들지 않는다.

KPI의 단위는 고유 Task, 고유 `(Project,Assignment)`, 기존 R 고유 resource-day, typed instance다. 다중 공정/WorkArea/Milestone/Group은 비가산이고 선택80%·같은 R의 Project140%·full Gate를 분리한다. raw 산식·null/partial/configured0·mdPerMm 및 직접/Target 호환 oracle은 기존 권위를 재사용한다. [WBS 입력·실행 가능한 사전](WBS_TASK_LEDGER.md), [AC별 검증](exec-plans/active/ISSUE_728.md)을 따른다. Plan/Excel·새 API 연결은 #729 이후이며 이번에는 공개 wire 계약을 변경하지 않는다.

## Issue #727 — 등록 인원과 Task 배정 인원

프로젝트 리소스 등록은 `기준정보 → 리소스`에서 관리하며 Resource Dashboard·Plan의 개인 모집단을 확대하지 않는다. `등록 인원`은 명시 Project–Resource 관계의 고유 Resource 수이고, `작업 배정 인원`은 프로젝트의 일반 type=task 개인 Assignment로 참조된 고유 Resource 수다. 둘은 모집단이 달라 서로 같거나 합산 가능한 수치가 아니다. Summary/Milestone의 개인 참조와 설비 Owner·시스템 PI/개발자 역할은 별도 책임 사용이며 개인 Task Assignment가 없으면 계획공수를 만들지 않는다. Group Assignment를 소속 개인에게 자동 배분하지 않는다.

등록-only·역할-only·개인 배정·배정됐으나 진척0·비활성 기존 참조를 구분한다. 배정은 수행 계획이며 실제 수행 인원/실적 공수의 증거가 아니다. 등록·해제는 Assignment/계획 M/D·M/M·기존 Capacity R·WBS를 변경하지 않는다. 기존 R은 개인 배정 이력과 개인 분류/Calendar 계약을 유지한다. `등록 2명 / 작업 배정 1명`이면 새 등록자를 Capacity에 보태지 않는다. 등록 전후에는 같은 분석 조건·기간으로 원시 Assignment와 총계를 비교한다. 등록 revision 변경으로 기존 snapshot 재조회가 필요한 것과 공수 산식 변화는 구분한다. [사용자 절차](TARGET_RESOURCE_USER_GUIDE.md#프로젝트-리소스-등록과-해제), [검증](exec-plans/active/ISSUE_727.md).

## Issue #724 — 현재 분석/관리 위치

기존 Project 리소스 분석은 `대시보드 → 리소스`에서 기본 현황·Milestone/Target 계층·비교·Plan·Excel 및 정확 Task/Assignment 편집을 제공한다. `기준정보 → 리소스`는 #727의 명시 프로젝트 등록·기존 사용 출처를 제공하며, 전역 원본은 `/resources`의 기존 카탈로그·독립 관리자 인증으로 연결한다. 등록만으로 Task 배정을 자동 생성하지 않는다. Project 편집 권한과 전역 관리자 권한은 분리한다. 분석 조건·기간·접힘·선택·정확 drill/Editor 복귀 및 아래 기존 산식·분모·snapshot 계약은 메뉴 재배치로 바뀌지 않는다. [현재 경로 및 기능 이관표](PROJECT_UX.md#기존-기능-이관표와-후속-통합-소유권), [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md#탐색과-전체-일정-복귀)를 따른다.

## Issue #624 — 물류 다관점에서 공통 Resource 조회 재사용

「통합 조회」는 기존 `GET /api/projects/{publicId}/resource-dashboard`의 `projectionOrder`, `targetProjection`, `summary`, `stages`와 bounded `/details` selector를 그대로 사용한다. 차원 순서만 `processType,process,workArea,target` / `equipmentType,equipment,target` / `systemType,system,target` / `target,resource`로 변경한다. 필터와 snapshot이 같으면 raw Task/Assignment identity 및 전체 knownMD/MM·기간가중 진척은 관점과 무관하게 동일하다.

`targetProjection.relatedMembers`는 Task T0 연결 coverage, 프로젝트 구성 quantity는 instance ID 고유 합, `summary`는 Assignment A 고유 union이다. 소계 합산으로 Project 전체를 만들지 않는다. `stages[].full`은 전체 canonical Milestone Ready/Blocked 및 소속·선행, `selected`는 현재 선택 Assignment Task 참고값이다. 기존 #621 exact editor/일정/복귀와 stale·권한을 유지한다. [#624 Work Packet](exec-plans/active/ISSUE_624.md).

# Resource KPI 공통 집계 계약

## Issue #623 — 공통 원시 집계의 종단 수용

Q1은 tests/fixtures/issue-623-target-resource.ts의 독립 oracle로 기존 Target/KPI/Plan과 API/UI/OOXML의 canonical Task/Assignment/Resource ID·raw M/D/M/M·nullable 상태를 대조한다. shared A5/B5/union5와 수량 AMR15/ACS2/MCS1, 별도 #53011.5,TargetA80%/same-RProject140%,Group 평균 뒤 개인 초과와 unknown을 검증한다. 수량/진척을 공수에 곱하거나 Target/Group 소계를 전체로 더하지 않는다.

Plan은 최신 #622의 경량 catalog.targetOptions를 유지하며 full Target projection을 암묵 추가하지 않는다. 산식/원장 변경 없는 통합 검증이다. 사용자 흐름·운영·성능/한도·실제 실행·원격/환경별 미검증은 [수용표](TARGET_RESOURCE_ACCEPTANCE.md), [가이드](TARGET_RESOURCE_USER_GUIDE.md), [Work Packet](exec-plans/active/ISSUE_623.md)을 따른다.

## Issue #622 — Target 조건 Plan·Project 과투입·Excel

주/월 Plan은 `targetProjection`이 없는 정상 DTO에도 `catalog.targetOptions`를 보유한다. 기간·개인·정확 Assignment 상세와 출발 Target 표시는 선택 기여 범위 밖의 Project 전체 참고 Target도 이 원본 목록에서 **dimension=target + canonical ID**로 이름을 찾는다. 조회 ID·범위·원시 M/D/M/M·수량/Capacity를 이름 표시를 이유로 재계산하지 않는다. 명시적 Target 보기의 projection 목록도 유효하며, 이름 미존재는 다른 축 이름으로 추정하지 않는다.

서비스의 기존 Plan 입력 구성과 Resource Plan 엔진을 사용하며 Domain `selectResourceTargetPlanScope` adapter도 같은 계약으로 회귀 검증한다. Target/공정/WorkArea/typed instance는 선택 Task/Assignment 기여만 제한하며 R는 Project 일반 Task 개인 배정 이력과 개인 분류 조건으로 정한다. 같은 개인·기간의 선택80%와 Project140%를 구별하고 선택 밖 원인도 전체 참고 상세에서 확인한다. Project 참고는 같은 R의 해당 Project 배정이며 전사 Capacity가 아니다.

Capacity는 고유 resource-day다. Group 평균95%여도 개인140%와 일별150%→0%의 Peak/초과를 유지한다. Target/Group/Milestone의 반복 소계·Capacity·기간별 distinct 인원/Assignment는 합산하지 않고 전체 집합에서 재계산한다. Resource Calendar 우선순위·inclusive 기간·M/M 명시 환산·configured0/partial/unset/empty·분모0을 유지하며 수량이나 progress로 계획공수를 변경하지 않는다.

Plan 화면은 `projectionOrder`를 암묵적으로 요청하지 않는다. `granularity=week|month` 보고서는 `catalog.targetOptions`로 기존 Target 목록을 제공하고, Target 필터/선택 부하·같은 R의 Project 참고는 유지하지만 전체 `targetProjection` 계층을 만들지 않는다. 명시적 `projectionOrder`는 기존 Target 계층 예산과 422를 그대로 적용한다. Plan에 적용한 Target 필터만으로 대량 Assignment의 projectionCells=5000 상한에 걸려 유효 Plan까지 실패하게 해서는 안 된다.

Plan의 일별→개인→정확 Assignment 상세에 동일 snapshot의 Task/Target 출처와 출발 선택·현재 selected/project 범위를 전달한다. 선택 밖 Assignment 편집도 기존 #621의 정확 개인 Editor 및 공통 복귀 경로를 사용한다. Excel current는 동일 조건/source/snapshot, project는 명시 전체 조건으로 서버 raw 결과를 출력한다. 추가 근거 sheet와 안전/예산 계약은 [EXCEL_EXPORT](EXCEL_EXPORT.md)를 따른다. 기존 #621/#620의 #622 미지원 표기는 당시 단계의 경계이며 본 절의 실제 구현으로 대체된다.

실행·미검증 및 AC별 증거는 [#622 Work Packet](exec-plans/active/ISSUE_622.md)에 기록한다. 로컬 회귀·사전 검토는 exact-head 원격 Required CI·Trusted QA·Owner 최종 승인을 대체하지 않는다.

## Issue #621 — Resource–Target 보기와 동일 원본 편집

기존 `리소스` 탭에서 Target 계층·역방향·교차표를 조회한다. Resource 우선은 Group→Resource→Target, Target 우선은 Target→Group→Resource이며 마지막 상세는 고유 Task 또는 원시 Assignment다. 비교 행은 Group/Resource, 열은 Target이다. 기존 기본 현황·Milestone 계층/비교·Resource Plan을 유지한다. #620의 같은 server filter와 `projectionOrder`/`targetPath` selector를 사용하며 화면에서 공수를 다시 계산하지 않는다.

Target 비교의 지표는 관련 계획 공수·Task·완료·지연·진척이며 수치는 node의 서버 summary에서 읽는다. 완료율 분모는 선택 고유 Task 수, 기간가중 진척은 같은 고유 Task의 `sum(duration×progress) / sum(duration)`이며 Assignment 수와 구별한다. 진척의 기간 분모0은 미산정이다. 표시 정렬은 원본을 변경하지 않는다. 비교 Target 열은 한 번에4개를 표시하며 열 페이지를 이동해도 서버 총계·선택 전체·다른 Target scope는 그대로다. 상세 Assignment 페이지는 기존 bounded API pagination을 재사용한다.

기간·Target·검색을 먼저 선택하고 공정/occurrence/Process Type/WorkArea/설비·시스템 종류·인스턴스는 고급 필터에서 좁힌다. 작업 미연결, legacy 직접 연결만 존재, 공정 미매핑, WorkArea 미사용, 프로젝트 공통은 별도 상태다. legacy 공유 인스턴스로 Target 연결을 추정하지 않는다. 전체 Project 참고는 필터·exact source를 제거한 full canonical 참고이며 선택 전체와 분리한다. Task/Assignment·완료/진척의 분모, 알려진 부분합·all-unset·M/M 기준 미설정 및 소계 비가산을 표시한다. 접힘·페이지·비교 행을 더해 전체값을 만들지 않는다.

대상 catalog가 아직 없는 기본 현황에서는 Target 보기에서 목록을 확인하도록 안내한다. Target 미연결 선택은 동시에 사용할 수 없는 Target member/type 조건을 해제하고 이유를 표시한다. 서버가 허용하지 않는 occurrence 미매핑 sentinel을 선택지로 노출하지 않으며 미매핑 건수는 별도 진단이다.

미연결 Task/legacy-only Task는 선택 작업범위 T0의 진단이다. 공정 미매핑·미사용/프로젝트 공통/WorkArea 미사용 Target 건수는 전체 Project 구성의 참고값이므로 선택 개인/Task의 분모와 혼동하지 않는다.

실제 Task의 작업 정보는 기존 Task Editor로, Assignment 편집은 표시된 개인·배정 ID의 기존 Resource 편집 경로로 연결한다. Target 구성 편집은 물류의 #618 composer이며 Task 이름 변경과 다른 명령이다. 표시 행 key와 canonical Task/Assignment/Target ID를 구별하고 하나의 shared Task를 여러 Target에 보여도 복제하지 않는다. Group/Target 헤더와 합계 셀은 조회·상세 이동만 제공한다. 정렬·보기·필터·펼침은 WBS parent/일정/Dependency/allocation을 변경하지 않는다.

정확 배정 저장은 기존 PUT의 `editAssignmentId` opt-in으로 한 개인 row만 갱신한다. 기존 generic 전체 교체와 달리 선택 Assignment public ID 및 공동담당자의 미설정/기간·비활성 원본을 보존한다. [API](API.md)에 범위·오류·revision 계약을 명시한다.

저장 후 canonical revision과 report identity를 재검증한다. 이전 셀은 stale로 잠그거나 재조회하며 최신 성공으로 오인시키지 않는다. Resource 상세→Editor/일정→원래 Resource 복귀는 기존 drill provider를 사용하고 유효한 같은 범위의 조건·보기·펼침·페이지·선택·focus를 보존한다. 저장으로 원본 행이 조건에서 탈락하면 사유와 유효한 복귀 위치를 안내한다. dirty/pending·readonly·권한만료·409/412에서 기존 편집 guard를 유지한다.

재활성화 직후의 이전 report/detail ready는 새 조회 완료와 구별한다. 현재 report와 정확 상세의 확인 receipt가 준비된 뒤 focus를 복원하며, 새 report에 속하지 않은 이전 상세의 명령은 즉시 잠근다. 새로운 사용자 입력은 대기 중 복귀보다 우선한다. 이 준비 정보는 UI readiness일 뿐 서버 snapshot/selector 검증이나 authorization을 대체하지 않는다.

R3 당시 Target별 주/월 Plan·Excel은 #622 후속으로 분리했다. 현재 R4의 동일 Target 조건 Plan 상세·Excel 지원은 위 #622 절과 EXCEL_EXPORT 계약을 따른다. R3 구현만의 과거 증거를 R4 workbook 검증으로 사용하지 않는다. UI 동작·실제 검증과 미검증 범위는 [#621 Work Packet](exec-plans/active/ISSUE_621.md) 및 [TEST_PLAN](TEST_PLAN.md)을 따른다.

## Issue #620 — R2 Resource–Target 보고 API

R1의 pure Target 계산을 기존 report/detail/drill 서비스에 선택적으로 연결한다. HTTP query와 compact node/path selector의 authority는 [API](API.md)와 `src/contracts/resource-dashboard.ts`다. `resource-dashboard/1`은 optional `targetProjection` 및 details `targetSources`를 추가하며 새 Target 조건 없는 요청은 기존 구조·의미를 유지한다. 기존 Plan의 선택 demand는 공통 Target 조건 교집합을 지원하며 R 및 전체 Project 참고 부하는 보존한다. 새 UI·Target별 기간 행/전용 selector·Excel 시트 확장은 #621/#622다.

Target·공정 occurrence/Process Type·WorkArea·typed member/type·legacy 직접 instance를 필터링하고 projection 순서만 바꾸어 Group/Resource/Target 보기를 만든다. 소계는 비가산이며 Grand Total은 선택된 A 원시 Assignment 합집합이다. T0 관련 member/미배정 진단과 A 개인 기여, full canonical Project 참고를 명시한다. 프로젝트 전체 참고는 source exact restriction을 적용한 선택 전체와 다르며 메타데이터와 `drill.targetProjectReferenceScope`로 범위를 밝힌다. 기존 Plan의 same-R 참고는 `drill.projectReferenceScope`로 별도 보존한다. full canonical 참고 상세는 `dimension=all/assignmentScope=projectReference`로 명시 요청하며 source·사용자 필터를 제거한 참고 범위다. 선택 A의 exact 교집합 상세와 혼용하지 않는다. 페이지/접힘·표시행은 전체 집계 집합을 바꾸지 않는다.

동일 SQLite read transaction과 referential fingerprint로 Target 구성·binding·legacy link·Project 공정 매핑·관련 master 이름/active 변경을 감지한다. 원본 report의 `snapshotId` 또는 source data context가 낡으면 details/drill에서409다. exact source Assignment와 현재 Target 조건만 교차하며 공동담당자의 다른 Assignment를 가져오지 않는다. Task 상세는 distinct Task, Assignment 상세는 원시 할당으로 구별하고 provenance는 page 및 예산 안에서 제공한다.

같은 binding/member·개인 Assignment 조건, legacy Target 무추론, Target 미연결/legacy-only/무구역/공통/미매핑·null/partial를 유지한다. 기존366일/2MiB·bounded page·ID token 한도와 추가 snapshot/fan-out/cell 예산을 적용하며 부분절삭 합계를 반환하지 않는다. 실제 SQL plan/시간/bytes·focused 테스트·원격 미검증 경계는 [R2 검증 원장](exec-plans/active/ISSUE_620.md)에 기록한다.


## Issue #619 — Target Resource KPI R1 Domain 계약

R1은 기존 pure KPI 계산기에 Target 분석을 추가한다. HTTP `resource-dashboard/1`·details·plan·Excel DTO/selector/query parser는 바꾸지 않는다. 새 분석을 사용자 화면에서 사용할 수 있다는 뜻이 아니며 #618/#620~#622 및 #623 제품 수용은 별도다. 구체 typed 입력은 `src/domain/resources/resource-kpi-targets.ts`와 기존 `resource-kpi.ts`가 authority다. 원시 Assignment는 복제하지 않는다.

### Typed 입력·출력

- `ResourceKpiInput.logistics?: ResourceKpiLogisticsInput`은 같은 Project canonical snapshot의 `targets/instances/processes/workAreas/bindings/legacy`와 optional `limits`를 받는다. binding은 기존 `TaskTargetBindingDto`, legacy는 기존 `TaskTargetLegacyLink`이며 조상/선택 member 해석은 #617 resolver가 수행한다. 생략 시 기존 `calculateResourceKpi` 출력 구조·값은 그대로다.
- `ResourceKpiFilters`는 `ResourceKpiTargetFilters`의 `targetIds/projectProcessIds/processOccurrenceIds/workAreaIds/targetScopes/memberEquipmentIds/memberSystemIds/equipmentTypeCodes/systemTypeCodes/directEquipmentIds/directSystemIds`를 추가 지원한다. Target snapshot 없이 이 필터를 요청하면 `ResourceKpiTargetInputError`로 거부한다. HTTP query 지원과는 별개다.
- `calculateResourceTargetKpi(input, order?)`는 기존 `kpi`와 `projectReference/projection/relatedMembers/taskSources/diagnostics/targetUsage/metadata`를 반환한다. `projectResourceKpiTargets(prepared, selection, order)`의 node는 `dimension/id/sourceKinds/totals/relatedMembers/children`이며 `totals`는 항상 해당 node 원시 Assignment를 dedup한 결과다.
- grouping 축은 `target/process/workArea/scope/equipmentType/systemType/equipment/system/group/resource`, 기본 순서는 `target/group/resource`다. `process` node ID는 occurrence ID이며 Project-local 공정 ID는 별도 필터다. 같은 kind의 type·instance 축은 같은 member 경로를 유지해야 한다.
- `RESOURCE_TARGET_KPI_DICTIONARY`는 기존 `RESOURCE_KPI_DICTIONARY`의17개 정의를 대체하지 않고 관련 계획 공수/Task·Resource/typed member/T0 진단의 grain·범위·분모·출처를 보충한다.

### 같은 연결 경로의 범위

Target·Project Process·Process occurrence·WorkArea·scope 조건은 하나의 유효 binding→Target 경로에서 AND로 판정한다. member Equipment/System ID 및 type 조건은 실제 whole/subset 선택 member만 검사한다. 같은 kind의 instance+type은 같은 member, Equipment와 System을 함께 지정하면 같은 binding에서 각각 만족해야 한다. 같은 축 다중값은 OR다. Target A의 ACS와 B의 AMR이 있는 Task를 A+AMR로 통과시키지 않는다.

legacy 직접 Equipment/System 축은 #617의 legacy self/subtree 출처만 검사하고 Target을 역추론하지 않는다. projection의 Target `id=null`은 해당 경로에 Target provenance가 없다는 뜻이다. linked Task의 독립 legacy 직접 경로도 포함할 수 있으므로 이를 Task 미연결 건수로 표시하지 않는다. node의 `sourceKinds=target_binding|legacy_direct|target_unlinked`로 출처 종류를 구분하고 실제 Task 미연결은 `diagnostics.targetUnlinkedTaskIds`로만 판정한다. Target 미연결은 유효 Target binding이 없는 Task이며, WorkArea 미사용·project_common·legacy 공정 미매핑과 서로 다른 진단이다. `targetIds=[null]`과 member ID/type 조건을 함께 지정하는 모순은 명시 오류다. unknown/foreign 참조 및 같은 ID 상충 payload를 성공0건으로 숨기지 않는다. inactive 기존 참조는 ID/출처를 유지하며 자동 제외하지 않는다.

### 지표·분모·출처

기존 17개 지표의 식과 grain은 유지한다. Target 조건은 T0 작업과 A의 그 작업 Assignment만 제한하고 개인 Resource/Group/Role/grade는 같은 개인 Assignment 조건이다. 개인 필터로 T0의 개인미배정/Group only/공수미설정 진단을0으로 바꾸지 않는다. Task/Resource는 distinct ID, 계획 공수는 distinct `(projectPublicId,assignmentId)`다. Summary/Milestone/Group 및 별도 설비 책임 관계는 공수0의 가짜 개인행으로 변환하지 않는다.

Target별 계획 공수의 명칭은 **관련 계획 M/D·M/M**다. A/B에 연결된5근무일100% Assignment는 A5, B5이며 선택전체 A∪B는5다. 공동담당50%가 추가되면 원시합7.5이고 복수 Group 소계 합을 Grand Total로 사용하지 않는다. 계획 공수에 대수를 곱하거나 Target 수로 나누지 않으며 실적/기여원가/잔여공수를 추정하지 않는다. progress/status 변경은 계획공수를 차감하지 않는다.

| 항목 | 근거와 분모 | 중첩·누락 의미 |
| --- | --- | --- |
| Target 관련 지표 | 해당 Target 경로 Task의 A 원시 Assignment | 기존 Task/Resource/상태/진척/공수 지표 동일; 소계 간 중첩 |
| 선택 전체 | 선택 T0에서 같은 개인조건을 만족하는 Assignment 합집합 | 소계 합이 아님; Target 미연결 포함 가능 |
| 전체 Project 참고 | `projectReference.total`: 같은 기간의 전체 canonical Project, Task/개인/Target 필터 제거 | 선택 전체와 별도 범위이며 필터 결과로 바꾸지 않음 |
| Target 미연결 | 선택 T0 고유 Task, 유효 Target binding 없음 | legacy 직접 MCS만 있어도 미연결 유지 |
| 공통/무구역/공정 미매핑 | 각 provenance 및 원본 Process mapping | 서로 다른 진단이며 무구역 null로 공통/미연결을 통합하지 않음 |
| Calendar·M/M | 기존 Resource 전체 Group 예외 및 inclusive working days | null/partial/configured0 유지, 환산 기준 생략은 숨은 fallback 없음 |

`diagnostics.unusedTargetIds`는 일반 Task/Summary/Milestone의 유효 Target 참조가 모두0인 경우다. 일반 Task 공수0과 Target 미사용은 다르며 이 진단만으로 삭제를 승인하지 않는다.

결과는 canonical Task/Assignment ID 및 #617 binding/sourceTask/Target/member/selection/scope/inherited·legacy 출처를 보존한다. 보기 순서와 grouping은 원시 ID·총계를 바꾸지 않는다. full Milestone Ready/Blocked는 선택 밖 canonical snapshot도 사용한다.

### 예산 및 Plan 인계

`ResourceKpiLogisticsInput.limits` 기본값은 inputRows100000 / lineageEdges250000 / provenancePaths250000 / projectionCells50000이며 caller가 각 값을 양의 안전 정수로 재정의할 수 있다. Target 입력·조상 경로·provenance·projection fan-out은 계산 전 유한 예산을 검사한다. 초과는 명시 오류이며 절삭 총계를 반환하지 않는다. caller의 기존 KPI cell 예산도 유지한다. HTTP 상한/오류 매핑·snapshot fingerprint는 #620에서 이 Domain 계약과 함께 공개해야 한다.

`selectResourceTargetPlanScope(prepared, selection?)`는 `capacityResourceIds/selectedAssignments/fullProjectAssignments`를 기존 ResourcePlan에 인계한다. ResourcePlan은 선택 기여 A, Capacity 모집단 R, R의 전체 Project Assignment를 별도로 받는다. Target/Task 선택으로 R 또는 전체 Project 부하를 축소하지 않는다. 같은 개인의 선택80%와 전체140%를 함께 보존하며 구체 주/월 UI 및 Excel 공개는 #622다. [검증 원장](exec-plans/active/ISSUE_619.md)에 실제 LFF와 원격 NOT TESTED를 분리한다.

## Target 분석 축 후속 계약 (#614)

[LOGISTICS_TARGETS](LOGISTICS_TARGETS.md) §5~6의 Target/member 같은 binding 경로 필터와 관련 계획 공수 사전을 F0 계약으로 고정한다. 구현 순서는 [Target/Resource 실행 계획](exec-plans/active/TARGET_RESOURCE_ROLLOUT.md)의 #619~#622이며 현재 report/plan API가 신규 축을 지원한다는 뜻은 아니다. 기존 T0/A/R·same-assignment·Calendar·null/partial/configured0·full Milestone Gate와 exact snapshot/detail/export 계약을 유지한다. Target별 소계는 겹칠 수 있고 전체는 distinct(Project,Assignment)에서 재계산한다. 선택 Target80%가 Project 전체140%를 숨기거나 Capacity R을 축소하지 않는다. 공통 fixture의 A5/B5/전체5M/D·공동담당7.5·15대/시스템3식은 기존 엔진 검산과 신규 Target test-only 검산을 구분한다. API/UI/Excel 통합 증거는 후속 이슈에서 기록한다.

이 문서는 Resource KPI Epic #522의 공통 계약과 사용자 가이드다. 현재 Dashboard·Milestone 비교·Resource Plan·정확한 일정 이동·Excel 기능은 #524~#529로 확장됐다. 아래 R1~R7 설명은 단계별 계약과 당시 검증 범위를 보존하며, 현재 사용 흐름은 [통합 사용자 가이드](#issue-530-통합-사용자-가이드)를 따른다.

Issue #523은 Resource KPI Epic #522의 R1이다. `src/domain/resources/resource-kpi.ts`의 실행 가능한 pure projection과 typed input/output, KPI 사전 및 고정 fixture를 제공한다. HTTP/UI 공개는 #524 이후이며 시간축 capacity, 실제 실적 원장, DB migration은 이 단위 범위 밖이다. 현재 상태의 계산을 다른 기준일과 비교할 수 있지만 과거 상태를 복원하지 않는다.

## 원시 단위와 분류

입력은 한 Project의 전체 canonical Task/WBS/Milestone Membership/Link snapshot, 현재 Resource Group·Global Role·개발 등급, 직접 Assignment와 Calendar다. 입력 Project public ID가 모든 원시 Assignment grain의 Project 부분이다. 하나의 입력에 다른 Project 데이터를 혼합하지 않는 책임은 호출 adapter에 있다.

공수 grain은 `(projectPublicId, assignmentId)`이며 일반 `type=task`의 개인 Assignment만 공수를 만든다. Task count/진척은 distinct `taskId`, Resource count는 distinct `resourceId`다. 동일 ID의 정확히 같은 join row는 한 번만 계산하고, 서로 다른 payload가 같은 ID이면 입력 순서에 의존하지 않고 거부한다. Resource Group/Role 배열은 unique/sort 후 비교한다. Summary/Milestone 개인 참조 및 Group 직접 참조는 `responsibilityReferences`에 full-project 별도 목록으로 보존하며 공수를 생성하지 않는다.

Group과 Role은 복수 소속 가능한 현재 분류다. 소계는 중첩될 수 있고 서로 더할 수 없다. Grand Total은 원시 Assignment에서 직접 계산한다. 분류 없는 Resource는 `groups.id=null`, Role 없는 Resource는 `UNSPECIFIED`다. Milestone bucket은 기존 `projectStageGates`가 해석한 explicit/가장 가까운 Summary 상속/override이며 `milestoneTaskId=null`은 명시적인 미지정 bucket이다. explicit row 해제는 기존 projector대로 상위 상속을 다시 드러낸다.

## 범위 A와 T0

필터 배열 내부는 OR, 서로 다른 조건은 AND다. 비어 있는 배열은 해당 축의 제한 없음이다. Task/WBS/Milestone/기간은 Task를 선택하고, Resource/개인 Group 분류/Global Role/개발 등급은 **같은 개인 Assignment의 Resource**를 제한한다. 서로 다른 담당자의 속성을 조합해 일치로 보지 않는다. WBS root 조건은 root 자신과 자손이며 Milestone 배열에는 `null` 미지정 선택을 넣을 수 있다.

- T0: Project의 고유 일반 Task 중 Task ID, WBS subtree, effective Milestone, canonical Task 일정과 조회 구간의 inclusive 교집합에 맞는 집합.
- A: T0의 개인 Assignment 중 Resource/Group/Role/등급 조건과 유효 Assignment 기간 교집합에 맞는 집합. 할당 Task KPI의 대상은 A에 실제 포함된 고유 Task다.
- T0 진단은 개인 Resource/Group 분류/Role/등급 조건을 적용할 수 없다. `diagnostics.inapplicableFilters`, `personalFiltersAppliedToA`, `denominator`, `taskIds`와 `metadata`가 이를 설명한다. A와 T0는 같은 분모라고 표현하지 않는다.
- T0 개인 존재 여부는 모든 원시 개인 Assignment에서 판정한다. 개인 조건이나 Assignment 기간 때문에 A에서 숨겨진 담당자도 T0에서는 개인 배정이 존재한다. Group 구성원을 개인 배정으로 추정하지 않는다.

완전 미할당은 개인·Group 직접 참조가 모두 없는 Task다. Group만 지정은 Group 참조가 있고 개인 참조는 없는 Task다. 개인 미배정은 두 집합의 합집합이다. 공수 미설정은 개인 Assignment의 allocation=null이며 Task ID 집합과 Assignment ID 집합/개수를 별도로 제공한다. 미배정 공수를 추정하지 않는다.

## KPI 사전

아래 사전은 exported `RESOURCE_KPI_DICTIONARY` 17개 항목과 일치한다. 모든 지표의 기준은 canonical 현재 snapshot + 명시적인 Project timezone/asOfDate다. Group/Role 중첩 소계에서 count와 공수는 가산이 아니며, 공수는 서로 겹치지 않는 Assignment partition에 대해서만 가산이다. 비율과 full-stage 상태는 비가산이다.

| 이름 | 단위 / grain | 분자 / 분모 | 범위 | 누락 의미 / drill-down |
| --- | --- | --- | --- | --- |
| 할당 Task | Task / distinct Task | A의 고유 일반 Task 수 / 없음 | A | 빈0 / taskIds |
| 시작 전 Task | Task / distinct Task | status=not_started 수 / 없음 | A | 빈0 / notStarted.taskIds |
| 진행 중 Task | Task / distinct Task | status=in_progress 수 / 없음 | A | 빈0 / inProgress.taskIds |
| 완료 Task | Task / distinct Task | status=completed 수 / 없음 | A | 빈0 / completed.taskIds |
| 지연 Task | Task / distinct Task | progress<100 AND canonical end<asOfDate 수 / 없음 | A | 빈0 / delayed.taskIds |
| Resource | Resource / distinct Resource | A의 고유 Resource 수 / 없음 | A | 빈0 / resourceIds |
| Assignment | Assignment / Project+Assignment | A의 고유 개인 Assignment 수 / 없음 | A | 빈0 / assignmentIds |
| 완료율 | % / distinct Task | 완료 고유 Task 수 / A의 고유 Task 수 | A | 분모0=null / completion.taskIds·completedTaskIds |
| 할당 작업 진척 | % / distinct Task | sum(duration×progress) / sum(duration) | A | 분모0=null / assignedTaskProgress.taskIds |
| 계획 M/D | M/D / Project+Assignment | clipped Resource 근무일×allocation/100 / 없음 | A | unset/partial 아래 계약 / effort.assignmentIds·unsetAssignmentIds |
| 계획 M/M | M/M / Project+Assignment | 같은 raw M/D / 유효 양수 mdPerMm | A | 기준 미설정=null / effort.assignmentIds |
| 완전 미할당 | Task / distinct Task | 완전 미할당 수 / T0 Task 수(진단 기준) | T0 | 빈0 / diagnostics.completelyUnassigned.taskIds |
| Group만 지정 | Task / distinct Task | Group만 지정 수 / T0 Task 수(진단 기준) | T0 | 빈0 / diagnostics.groupOnly.taskIds |
| 개인 미배정 | Task / distinct Task | 위 두 집합 합집합 수 / T0 Task 수(진단 기준) | T0 | 빈0 / diagnostics.personallyUnassigned.taskIds |
| 공수 미설정 Task | Task / distinct Task | allocation=null인 개인 Assignment가 있는 Task 수 / T0 Task 수(진단 기준) | T0 | 빈0 / diagnostics.unsetTasks.taskIds |
| 공수 미설정 Assignment | Assignment / Project+Assignment | T0의 allocation=null 개인 Assignment 수 / 없음 | T0 | 빈0 / diagnostics.unsetAssignmentIds |
| Milestone 전체 진척/Ready/Blocked | Milestone / full stage | full canonical E(M)/P(M), 진척은 full duration 가중 / full E(M) duration | full snapshot | 수동 이벤트 진척/Ready=null / fullMilestones.stageGate |

Task 완료 판정은 canonical status이며 표시 반올림 100%가 완료를 만들지 않는다. 할당 작업 진척은 개인의 실제 기여도/생산성이 아니다. 지연 helper `isResourceKpiTaskDelayed`는 기존 #414/Logistics와 같은 date-only 정의를 사용한다.

## Calendar·공수·null·정밀도

기본은 저장 canonical Task 일정이며 Assignment 날짜 생략은 Task start/end 상속이다. Assignment 기간은 Task 일정 안에 있어야 한다. 조회 기간과의 inclusive 교집합에서 `resolveResourceCalendar` 및 `workingDaysBetween`을 재사용한다. Project < 모든 유효 Group < Resource 예외 우선순위를 유지하고 선택 Group 필터로 Calendar 소속을 잘라내지 않는다. Resource WORKING은 Project 비근무일을 덮어쓸 수 있으며 Task Calendar와 단순 AND하지 않는다. 같은 Group 계층 충돌은 Resource override로 숨기지 않고 기존 resolver대로 거부한다.

allocation은 canonical 저장 계약처럼 null 또는 0 초과100 이하의 유한 값이다. allocation0을 새 저장 값으로 허용하지 않는다. 유효0공수는 설정된 Assignment 기간에 Resource 근무일이0인 경우다. 진척/완료 변경은 계획 공수를 차감하지 않는다. 실제공수·소진공수·계획×미완료율 잔여공수는 제공하지 않는다.

| 대상 | knownMd | plannedMd | state | partial / unsetCount |
| --- | --- | --- | --- | --- |
| 0건 | 0 | 0 | empty | false / 0 |
| 모두 미설정 | 0 | null | unset | true / 대상 Assignment 수 |
| 일부 미설정 | 알려진 raw 합 | 알려진 raw 합 | partial | true / 미설정 수 |
| 설정된0공수 | 0 | 0 | configured | false / 0 |

`plannedMm`은 nullable plannedMd와 유효 기준이 모두 있는 경우에만 같은 raw 값에서 환산한다. 명시 양수 query → 유효 ENV 문자열 → null이며 ENV는 호출자가 주입한다. programmatic null은 ENV를 무시하고 source=query다. Domain의 invalid query는 오류이며 HTTP parsing/400 mapping은 후속 adapter가 담당한다. invalid/빈 ENV는 null/source=unset, omitted query 여부는 mdPerMmProvided다. 숨은20일/21일 fallback은 없다. pure helper는 `src/domain/resources/md-per-mm.ts`이며 기존 server 경로는 re-export shim으로 #463의 반환 정책을 보존한다.

raw 합산·환산에는 반올림하지 않는다. 각 Resource/Group의 모든 Milestone+미지정 bucket knownMd 합이 해당 subtotal과 부동소수 정밀도 안에서 일치한다. 표시 경계만 round한다. 기존 Resource workload는 기존 per-assignment·subtotal 4자리 반올림 및 legacy unset 응답을 유지한다. 신규 all-unset=null 의미를 legacy 응답에 조용히 적용하지 않는다.

## full Milestone 상태

`fullMilestones`는 필터 이전 전체 snapshot의 `projectStageGates` 결과다. 선택한 Resource/Group 안의 진척은 선택 Task만 계산하되 full E(M) 작업의 미완료와 full P(M) 선행 차단은 유지한다. 날짜순이나 Task 간 Dependency를 Milestone Dependency로 추론하지 않는다. 조회는 원본 소속·status·Link·일정을 변경하지 않는다.

## 표준 fixture와 검증

`tests/fixtures/resource-kpi.ts`는 Project 휴일10-06, T1 10-05..09(duration4), T2 10-05..16(duration9), T5 10-09..12(duration2)와 T5 Assignment10-10..11의 정상 canonical 기간을 사용한다. 기준일10-17, 조회10-05..18이다. R1은 G1/G2 및 PI/DEVELOPER 복수 분류, R2는 G1/EQUIPMENT_OWNER다. T1의50%·33.333333% 개인 Assignment는 Task1/Resource2/Assignment2와 raw2+1.3333333200000002 M/D를 만든다. T2는 미설정2Assignment/1Task, T3는 완전 미할당, T4는 Group만 지정, T5는 비근무일 부분기간으로 설정된0공수다. Summary/Milestone 직접 개인 참조는 별도로 보존한다. Milestone 일정은 한 날짜이며 빈 Summary, nested override, clear와 미지정도 검증한다.

Domain 테스트는 순열/중복입력/교집합/원시합/M/M/null/분모0/전체 Ready를 검증한다. `tests/server/resources/resource-kpi-compatibility.test.ts`는 실제 in-memory native SQLite와 기존 Workload Service를 통해 raw1.3333333200000002와 legacy1.3333 M/D,19기준 legacy0.0702 M/M를 구별한다. 기존 Workload/Stage/Logistics fixture 회귀도 함께 실행한다. HTTP/API/DB/DESIGN/AGENTS 변경은 없다. 별도 공개 DTO의 범위·revision·bounded drill-down과 성능 한도는 #524가 담당한다.

## Issue #524 서버 Report PLAN과 공개 계약

공개 조회는 `GET /api/projects/{publicId}/resource-dashboard`, bounded 상세는 같은 경로의 `/details`다. schema는 `resource-dashboard/1`이며 compact summary/Resource·Group·Role 행/Milestone cell에 전체 ID를 반복하지 않고 selector를 제공한다. 상세 요청은 report의 정규화 필터와 snapshotId를 다시 보내 같은 read snapshot identity를 확인한다. mode=resource|group은 projection 선택이며 Grand Total/snapshotId를 바꾸지 않는다.

Query 배열은 resourceIds/groupIds/roles/developerGrades/milestoneIds/taskIds/wbsRootIds/statuses다. 같은 축 OR/다른 축 AND이며 groupIds=ungrouped, milestoneIds=unassigned는 null bucket이다. exact duplicate array token은 unique/sort하지만 raw token 개수도 한도에 포함한다. 반복 scalar, unknown key, 빈·잘못된 값은400 INVALID_REQUEST다. UUID 형식은 canonical UUIDv4, 다른 Project Task/Milestone 또는 존재하지 않는·Project에 연결되지 않은 Resource/Group 선택은400 INVALID_SELECTION이다. 이 거부 정책은 기존 Stage API의 unknown-ID200empty와 별개다.

search(200자)는 A에서 Resource 이름/code, 그 Resource의 Project 연결 Group 이름/code 또는 같은 Assignment의 Task 이름/externalId/WBS 이름 경로에 일치한다. 개인 조건이므로 T0에 적용하지 않는다. taskSearch(200자)는 Task 이름/externalId/WBS 경로만 검색하며 T0와 A 모두 적용한다. statuses는 canonical Task status 조건이다. 개인 검색 결과와 T0 진단이 같은 분모가 아님을 metadata로 제공한다. from/to/asOfDate는 date-only다. 기본 범위는 일반 Task의 canonical 유효 endpoints이며 날짜 없는 빈 Project fallback은 현재 기준일이고 rangeFallback=true로 표시한다. mdPerMm은 #523 omission/null/양수 계약을 유지한다.

Project/Catalog revision 및 관련 Calendar fingerprint(calendarRevision), calculatedAt, timezone/asOfDate, normalized filters, resolved range, mdPerMm/source, snapshotId를 반환한다. snapshotId는 Project 원시 Task/Link/Membership/Assignment, Project에 연결된 Resource/Group의 상태, Calendar 규칙/날짜, filter/유효날짜/환산기준에 묶인 SHA256이며 calculatedAt/mode는 포함하지 않는다. 상세 조회는 clock1회와 현재 read snapshot을 재계산해 동일 snapshotId가 아니면409 REPORT_STALE로 재조회 안내한다. 후속 export도 이 서비스의 same-snapshot identity를 재사용해야 하며 #524에 새 export 경로는 추가하지 않는다.

유한 상한은 아래 표를 따른다. `RESOURCE_DASHBOARD_LIMITS`가 실행 값의 기준이다. 한도 초과는422 REPORT_LIMIT_EXCEEDED이며 임의 절삭 없이 범위 축소 안내를 반환한다. full snapshot 상한은 필터로 우회하지 않는다. detail pagination은 전체 KPI를 다시 정의하지 않는다. 모든 Calendar 규칙/날짜는 조회당 bulk load하며 Resource별 계산을 Domain 내부에서 재사용한다.


| 제한 필드 | 상한 | 검사 대상 / 축소 방법 |
| --- | --- | --- |
| tasks | 5000 | 전체 Project snapshot / Project 분리 |
| assignments | 8000 | 전체 Project snapshot / Assignment 정리·Project 분리 |
| links | 20000 | 전체 Project snapshot / Link 정리·Project 분리 |
| calendarRules / calendarDates | 각각20000 | 전체 Project Calendar / 규칙 정리 |
| catalogMemberships | 16000 | Project 연결 개인의 Group 소속 관계 / 소속 정리 |
| rangeDays | 366 | inclusive 조회 기간 / 기간 축소 |
| idsPerField / totalIds | 200 / 400 | 배열축 raw token / 선택 축소·중복 제거 |
| groupsPerResource | 32 | 개인의 전체 연결 Group 수 / 소속 정리 |
| groupAssignmentRows | 16000 | 전체 candidate 일반 개인 Assignment의 Group 반복(미소속1) / 소속·Project 정리 |
| cells | 5000 | Resource·Group×Milestone 내부 미지정 bucket + 전체 Milestone bucket + Role subtotal / 개인·Group·Milestone 선택 축소 |
| wbsPathEntries | 50000 | 전체 WBS 경로 Task node 누적 / 계층 정리·Project 분리 |
| wbsPathChars | 20000 | 한 WBS 경로의 이름 문자 합 / 이름·계층 축소 |
| reportBytes | 2097152 | report/detail JSON 각각2MiB / report 선택 축소 또는 detail page 축소 |
| detailPage / detailOffset | 100 / 8000 | default page50 / 작은 page·유효 offset 선택 |

Calendar count와 Task/Assignment/Link/소속 예산은 원시 목록 load 전에 검사한다. `maxProjectionCells`는 공통 Domain에서 A가 확정된 뒤 subtotal/cell materialization 전에 검사하고 서버는 실제 산출 폭도 재확인한다. 전체 snapshot 상한과 projection/기간/page 상한은 공개 오류의 details.path로 구분하며 해당 축소 방법을 안내한다. 임의 절삭 없이 실패하고 완전한 합계라고 표시하지 않는다.

`resourceActivity`와 `groupActivity`는 all|active|inactive, 기본all이다. 개인 활성 상태는 그 Resource, 그룹 활성 소속은 그 Resource의 실제 Project 연결 Group 관계로 판정한다. Group ID와 그룹 활성 소속을 함께 선택하면 같은 Group membership에서 일치해야 한다. 그룹 미소속은 groupActivity=all에서만 통과한다. 두 필터는 A-only이며 T0/full-stage/Calendar의 전체 소속을 바꾸지 않는다. 후보 목록과 기본all은 비활성 기존 참조를 보존한다. eligibility가 명시된 빈 집합이면 개인 대상 없음이며 생략과 구분한다.

`ResourceDashboardRow.assignmentRange`는 그 행의 A에서 clipped 유효 Assignment from 최소/to 최대이며 빈 범위는null이다. 행 기간은 canonical Task 일정과 다르다. 상세에는 canonical taskStart/taskEnd와 raw assignmentStart/assignmentEnd, 조회로 clipped from/to를 별도 제공한다. WBS path는 Project 안의 이름/public ID, Milestone은 explicit/effective/inheritedFrom public ID를 반환한다. catalog에는 해당 Project Task에 실제 개인 참조가 있는 Resource 및 직접 Group 참조/그 Resource의 Group만 있고 글로벌 미배정 인력·Group 전체 구성원·description은 제공하지 않는다.

상세 selector의 dimension은 all/resource/group/role/milestone/diagnostic이고 id는 public ID 또는null이다. null Group은 HTTP id=ungrouped, null Milestone은 id=unassigned로 보낸다. optional milestoneTaskId=null은 HTTP milestoneTaskId=unassigned이며 생략은 모든 Milestone이다. metric은 all/notStarted/inProgress/completed/delayed/unset와 diagnostic용 completelyUnassigned/groupOnly/personallyUnassigned다. Task KPI 클릭은 view=tasks로 고유 Task, Assignment KPI/공수 미설정 Assignment 클릭은 view=assignments로 해당 원시 Assignment를 본다. T0 Task 진단은 dimension=diagnostic/view=tasks이며 가짜 개인/공수 없이 assignment=null이다. diagnostic unset의 원시 Assignment 상세만 view=assignments를 추가 허용하며 아래 #529 기간·예산 계약을 따른다.

필터 echo의 mdPerMmProvided=false는 detail query에서 mdPerMm을 생략해야 한다. true/null은 문자열null을 보내 ENV를 무시한다. scope를 바꾸면 기존 snapshotId가 detail을 승인하지 않는다. 상세는 Task public ID→Assignment public ID 순으로 안정 정렬하며 offset/limit page에서 전체 totalCount와 nextOffset을 제공한다. report/cell에는 반복되는 전체 ID 목록이 없고 same-scope selector만 있다. Page 행을 합산해 KPI를 재정의하지 않는다. 새 조회는 같은 Project public-read guard, private/no-store 및 JSON nosniff를 적용하고 edit 쿠키를 발급하지 않는다.

실제 검증은 `tests/fixtures/resource-dashboard.ts`의 #523 fixture를 새 public UUID로 native SQLite에 적재한 HTTP/Service 테스트다. 다른 연결의 WAL 변경에도 기존 read transaction은 동일 snapshot을 유지하고 다음 상세는409 stale로 거부한다. raw 데이터가 revision bump 없이 바뀐 경우도 fingerprint가 Task/Link/Membership/Assignment/Calendar/개인·Group 상태를 결속한다. 재시작 동일 데이터는 동일 snapshotId이며 calculatedAt/mode만으로 identity를 바꾸지 않는다. Calendar helper는 조회당 고정 bulk read를 사용하고 Resource별 DB resolve를 반복하지 않는다.

넓은 기간 multi-group benchmark는 실제 SQLite Task1011/개인Assignment1005/Group8,365일(260Resource근무일) 입력으로 실행한다. 별도로 실제100개인×50Milestone의5000Assignment cell 폭발,320단계 WBS 경로, 과다 Group 소속/반복 예산을 거부하는 회귀를 포함한다. 시간·byte 측정은 로컬 실행 증거이며 원격 CI 성능 보장은 아니다. 검증 상태와 최초 실패 이력은 [TEST_PLAN](TEST_PLAN.md)의 #524 기록을 따른다.

## Issue #525 기본 Resource·Group Dashboard

기존 Project 리소스 탭의 기본 화면은 `ProjectResourceDashboard`를 통해 #524 `resource-dashboard`와 `/details`를 조회한다. 기본 모드는 그룹이며 그룹 → 개인 → Assignment Task 상세, 개인 모드는 개인 → Assignment Task 상세다. 모드와 M/D·M/M 전환은 표시만 바꾸며 조회 조건·Grand Total·저장 데이터를 바꾸지 않는다. 개발 견적은 Global Role=DEVELOPER의 서버 필터 preset이며 개인 모드로 표시한다. 기존 종류 all/resource/group의 담당 참조 의미는 legacy 단계 drill에만 유지하며 새 그룹/개인 모드와 같은 조건으로 해석하지 않는다.

기간·Milestone·검색은 기본 도구줄, Global Role·개발자 등급·작업 상태·개인 활성 상태·그룹 활성 소속·그룹/개인 선택·작업 검색은 고급 필터다. 한쪽 날짜는 입력 그대로 서버 조건으로 전송한다. 역순 날짜는 오류를 표시하고 조회를 막으며 이전 결과를 stale로 잠근다. 검색 및 activity/개인 필터는 A에만 적용하고, T0 진단은 개인 조건 적용 전 작업범위라고 표시한다. 개인 미배정/완전 미할당/Group만 지정은 실제 고유 Task 상세로 조회한다. Milestone 미지정과 미분류 Resource는 별도 선택이다.

선택 범위 KPI와 Group/Resource/Global Role 행은 서버 raw 값만 표시 경계에서 반올림한다. 화면 행을 재합산하지 않는다. Grand Total과 복수 분류의 비가산 소계를 구분하고, `unset`은 산정 불가, `partial`은 알려진 부분합, configured zero와 empty zero를 구분한다. `empty`(선택 범위 Assignment 0건)는 `할당 없음`으로 표시하고, 설정된 근무일 0 등의 `configured` 실제 0공수만 `0.00 M/D`/`0.00 M/M`으로 표시한다. Global Role 집계 행 자체가 없을 때에도 가짜 확정 0공수를 대신하지 않는다. 환산 기준값과 query/환경 출처를 표시하며 미설정이면 M/M 전환을 비활성화하고 이유를 보인다. 계획 공수는 실제 기여도나 소진 공수로 표현하지 않는다.

할당 Task/완료/지연 KPI 상세는 view=tasks의 고유 Task 표다. 공수 미설정과 개인 행 상세는 view=assignments다. Task 표의 assignment:null은 정상이다. 작업명/UUID/externalId/WBS/현재 상태·진척/작업 일정/effective Milestone을 표시하고, Assignment 표에는 저장 override/상속, 선택 기간으로 자른 투입 구간·근무일·투입률·공수를 추가한다. 표 행의 투입 시작/종료도 선택 기간으로 자른 구간이다.

조회는 schema/publicId/전체 normalized filter echo/기간/Project revision/양수 환산기준/source/scope.identity=snapshotId를 검증한다. 상세는 같은 필터·snapshot·selector/view/page와 Project/Catalog/Calendar revision을 검증한다. 늦은 응답은 abort/generation guard로 버리고 hidden tab에서는 조회·polling하지 않는다. 활성화·focus·visibility 복귀와 canonical revision 변경에 최신 조회를 수행한다. 이전 성공 결과를 유지할 때 stale와 이전 기간·검색을 표시하고 상세/페이지 이동을 잠근다. 오류 후 필터·단위·같은 snapshot의 열린 행을 보존한다.

409 상세 stale는 명시 새로고침 후 사용자가 상세를 다시 열어야 한다. 삭제/해제된 선택400은 조건을 유지하며 해제/초기화를 안내하고422는 한도 및 범위 축소를 안내한다. Project revision이 달라져 report만으로 복구할 수 없으면 `최신 일정 조회`가 기존 Workspace canonical 조회를 실행한다. pending/열린 편집기 상태에는 이 동작을 잠그고 초안을 자동 폐기하지 않는다. snapshot/query 교체 시 기존 selector를 새 범위로 자동 적용하지 않으며, 사라진 상세에 초점이 있었을 때만 원래 trigger 또는 검색 입력으로 복원한다. stale로 trigger가 disabled이면 검색으로 복원한다.

기존 MilestoneResourceDrill의 exact assignmentIds 표시 경로는 `LegacyProjectResourceWorkload`에 그대로 유지한다. 기본 Dashboard를 hidden/inert로 mount 보존하고 drill 중 active=false로 만들어 이전 기본 조건·단위·모드가 복귀 시 유지된다. legacy HTTP/4자리 계산 의미와 상위 Workspace/Gantt 구조는 변경하지 않는다. #528 이전에 새 외부 navigation을 노출하지 않는다.

SVAR Core2.7.3의 기존 Gantt 인스턴스를 재사용하고 앱 소유 HTML 표를 사용한다. 공식 Base/Grouping/Resource Load 문서는 2026-10-07 Issue 등록 시 확인했으며 PRO API를 호출하지 않는다. 공식 demo 실제 interaction은 NOT TESTED다. 요약 표1120px(280+64×4+88+112×2+144+128), Assignment 표1360px(320+112+80+208×2+88+144+200), 고유 Task 표920px(320+112+80+208+200)를 내부 scroll owner에 둔다. 열 예산은 해당 표의 직접 thead에만 적용해 중첩 표에 상위 너비가 전파되지 않는다. 날짜 토큰은 줄 중간에서 자르지 않는다.


### Issue #525 긴 이름·다중 행 인수 보완

2026-10-08 독립 QA에서 기존 짧은 Dashboard fixture만으로 긴 이름·많은 행을 검증하지 못한 점을 발견하여, 제품 코드를 변경하지 않고 별도 `longResourceDashboardUiFixture`를 추가했다. 합성 입력은 Group12개·Resource40명·공동 Task120개·Assignment4800개이며 이름200자/코드64자/외부 ID128자 및 WBS 각 구간200자 상한 안의 긴 한국어·영문을 사용한다. 최대3개 Global Role(PI/DEVELOPER/EQUIPMENT_OWNER)과 Role 미지정 각각1행, 복수 Role39행 및 비활성 개인·Group을 포함한다.

`project-resource-workload-status.spec.ts`의 긴 이름·다중 행 geometry1개를 실제 Chromium에서 실행했다(1 PASS,9.6초). 그룹/개인 각각390/768/1024/1440/1920px의 총10개 관측에서 그룹12행/개인40행/Assignment 상세50행(전체120행, 다음 페이지50)을 실제 Dashboard DOM으로 측정한다. 조건은 개인 활성 상태/그룹 활성 소속 전체이며 normalized filter와 mode를 geometry JSON에 기록한다. 모든 populated 행의 header/body 정렬·cell 비중첩·control containment, toolbar 비중첩·화면 내 containment, 날짜 열208px 이상/날짜 토큰 비분리, 소유 table 내부 가로·세로 overflow, document 폭=viewport, native Tab focus ring의 cell/scroll owner/viewport containment를 통과했다. 안정 UUID Task50개·상세 WBS 최대375자·화면 identity 최대233자를 확인했으며 Gantt fixture로 대체하지 않았다.

기존 짧은5폭 PASS와 초기 실패 artifact는 보존한다. 새 근거는 로컬 `output/playwright/issue-525/long-many/geometry.json`과 mode별5폭 PNG 및 `run-long-many-final-frozen.log`다. PR PNG390/1440은 새 긴 그룹 기본화면과 일치하며 이전 짧은 PNG는 로컬 `short-before-rework/`에 보존한다. 합성 geometry는 별도 실제 SQLite/HTTP 회귀를 대체하지 않는다. 기존 고유 Chromium10개 PASS에 신규1개를 더한 고유11개이며 반복 geometry 실행을 추가 테스트로 세지 않는다. Unit은 긴 fixture 계약 검증1개를 추가해 관련2파일10개다. 원격 quality/e2e/docker·최종 독립 QA 및 실제 환경 검증은 별도 NOT TESTED다.


## Issue #526 서버 Milestone roll-up 계약

기존 schema `resource-dashboard/1`과 report/detail 진입점을 유지하며 같은 SQLite read transaction을 prepareSnapshot → pure Assignment 선택/합계 → 필요한 DTO 렌더링으로 분리한다. Project read부터 clock1회를 고정하고 full Membership/Stage projector와 Resource의 전체 Group Calendar를 공유한다. 개인 Calendar와 clipped Assignment 공수 행은 snapshot 내에서 재사용하며 reference 계산을 위해 전체 비교표를 다시 생성하지 않는다. prepared 입력과 캐시는 요청 동안만 사용하고 새 원장·DB write·지속 report cache를 만들지 않는다.

report의 optional 타입 필드 `reference`, `excluded`, `milestoneSelection`은 신규 서버 응답에 항상 존재한다. selected는 기존 summary의 A, reference는 같은 모든 조건 중 Milestone 조건만 제거한 A, excluded는 reference의 실제 Assignment ID 집합에서 selected ID를 제거한 집합이다. 각각 동일 pure totals helper로 distinct Task/Resource/Assignment·진척·raw M/D/M/M·null/partial을 계산한다. Resource 수/진척/비율을 reference-selected 숫자로 차감하지 않는다. Milestone 제한이 없으면 reference=selected이고 excluded는 empty다. 두 summary는 totals-only이며 reference의 미선택 Milestone Resource/Group cells를 생성하지 않는다. `milestoneSelection.applied`와 두 집합 설명을 함께 제공한다.

selector의 `assignmentScope`는 selected(기본), milestoneReference, milestoneExcluded다. 기본 범위를 생략한 기존 요청도 selected로 정규화해 echo한다. reference/excluded summary의 selector로 같은 snapshot 상세를 조회한다. diagnostic은 selected scope만 허용하며 T0/full-stage 계약을 바꾸지 않는다. `resourceId`는 optional public UUID 문자열이고 dimension=group에서만 허용한다. null은 허용하지 않고 제한 없음은 생략한다. Group Resource 상세는 Group∩Resource∩선택 scope이며 기존 Resource 전체 selector로 바꾸지 않는다.

`GET /api/projects/{publicId}/resource-dashboard/group-children`은 기존 report filters와 필수 snapshotId/groupId, optional milestoneTaskId, offset/limit를 받는다. groupId=null은 HTTP `ungrouped`, milestoneTaskId=null은 `unassigned`로 전송하며 Milestone 생략은 모든 선택 Milestone이다. metric/resourceId/assignmentScope query는 이 경로에서 허용하지 않는다. Group→Resource→Milestone은 Milestone 생략, Group→Milestone→Resource는 해당 Milestone 지정으로 조회한다. metric 전환은 서버 summary를 표시할 뿐 자식 요청의 집합을 바꾸지 않는다.

응답은 schema/snapshotId/projectPublicId/Project·Catalog·Calendar revision, 정규화 filters, resolved range/asOfDate/mdPerMm/source, groupId/optional milestoneTaskId와 서버 summary/Resource rows를 반환한다. 각 행의 summary/assignmentRange/milestones는 Group 교집합의 A다. summary selector와 모든 cell selector에 groupId/resourceId를 보존한다. Resource는 public ID 순으로 페이지하고 offset/default50/max100/상한8000, totalCount/nextOffset을 echo한다. optional Milestone의 생략과 명시null은 구별한다. 페이지는 전체 그룹 summary를 바꾸지 않고 frontend는 받은 페이지 행으로 그룹 합계를 다시 계산하지 않는다.

Resource 선택은 Project 연결과 해당 Group의 실제 소속을 검증한다. 유효 구성원이 현재 조건에서 제외되면 정상200/0건이다. 미연결 Resource, 다른 Group 구성원, 잘못된 selector는400이고 snapshot 변경은409 REPORT_STALE다. 미분류 Group은 실제 Group 미소속 개인만 통과한다. 글로벌 미배정 구성원은 공개하지 않는다. 신규 route도 public-read·private/no-store·nosniff이며 Cookie/Origin/session mutation 계약을 변경하지 않는다.

Milestone 정렬은 canonical 예정일→안정 public ID이며 날짜 없는 경우 뒤로, 미지정은 마지막이다. report stages와 catalog Milestone 후보, 전체/Resource/Group cells 및 children cells에 같은 순서를 적용한다. full stages는 필터 이전 전체 상태이고 selected cells는 선택 집합이다. sparse cell 생략은 대상 없음이며 화면에서 유효0으로 위장하거나 추가 Assignment를 만들지 않는다.

기존 full snapshot 및 selected cells5000 예산을 유지한다. reference/excluded는 전체 Assignment8000 상한 안에서 totals-only다. children page의 실제 Resource×Milestone bucket(미지정 포함)을 materialization 전에 cells5000으로 검사하고 응답2MiB를 적용한다. 초과 시422 REPORT_LIMIT_EXCEEDED이며 절삭 합계를 반환하지 않는다. 화면 tree/matrix 페이지·열 창은 표시 범위만 줄이고 서버 raw 계산 범위는 유지한다. 후속 capacity는 같은 prepared 입력/Calendar/검증된 개인 Assignment grain을 재사용할 수 있으며 본 단위에 capacity 계산은 추가하지 않는다.

### Issue #526 Milestone 계층과 비교표 UI

기존 리소스 탭에서 기본 현황/Milestone 계층/비교표를 선택한다. Group→Milestone→Resource→Task, Group→Resource→Milestone→Task, Resource→Milestone→Task는 서버 selector의 교차 범위로 조회하며 WBS를 변경하지 않는다. Group children는 동일 snapshot·filter·Calendar/Catalog revision을 검증하고 페이지당50개 개인을 조회한다. Task 상세는 고유 Task, 공수 상세는 Assignment 행이다.

비교표는 Group 또는 Resource를50행씩, canonical 예정일·동률 stable ID로 정렬한 Milestone을6열씩 표시하며 미지정은 마지막, 전체는 별도 열이다. 전체값은 서버 summary로 유지하고 표시 행/열을 합산하지 않는다. 계획 공수/Task/완료율/지연을 한 지표씩 표시한다. 누락된 교차 셀은 대상 없음으로 비활성, 유효0은0으로 표시하고 미설정·부분합·M/M 기준 부재를 구별한다. Row/Milestone fullname은 accessible name과 title로 보존하면서 시각 이름은2줄로 제한한다. Identity264px/Milestone144px 최소폭과 표 내부 scroll을 사용한다.

Milestone 조건이 없으면 기준=선택·제외0을 한 줄로 표시한다. 조건이 있으면 선택/reference/excluded raw 서버값을 평이한 집계 줄로 표시하며 각각 실제 Assignment 집합에 연결된 상세를 연다. 선택 할당 작업 진척과 단계 전체 member/Ready/Blocked는 별도 라벨이다. 단계 완료 mutation은 제공하지 않는다.

펼침 의도·nested pager는 안정 ID tuple로 보존하며 실제 mount되는 펼침은 provider admission으로 최대12개다. 페이지 밖 상태를 지우지 않고 상위부터 허용하여 ancestor 재펼침·페이지 복귀 시12개를 넘기지 않는다. 동일 query에서 mode/order 변경은 상태를 유지하고 snapshot/filter 변경은 새 상태다. canceled/이전 child409는 현재 report를 stale로 만들지 않는다. stale 클릭을 잠그고 실패를 이전 정상 결과로 위장하지 않는다. 상세 Escape는 유효한 visible trigger로 복원하고 숨김/inert/disabled/unmounted trigger는 검색으로 복원한다.

2026-10-08 공식 [SVAR Group tasks](https://docs.svar.dev/react/gantt/guides/data-operations/grouping-tasks/) 문서를 확인했다. 해당 grouping은 PRO 기능이며 설치 Core2.7.3의 API로 가정하지 않는다. 앱 서버 projection을 표/계층으로 표시하며 Gantt 자체의 tree/grouping을 재구성하지 않는다. 공식 demo JavaScript 직접 조작은 NOT TESTED다.

## Issue #527 Resource Plan Domain 계약

Resource Plan은 현재 Project·선택 Resource의 계획 부하이며 전사 가용인력/근태/실제 유휴시간이 아니다. backend가 R을 현재 일반 Task의 개인 Assignment 이력에서 Resource/Group/Role/등급/activity 조건만 적용해 확정한다. 기간·Task/WBS/status/Milestone·검색 조건은 selected 기여를 제한하고 R을 줄이지 않는다. 기간 밖 할당 이력의 개인도 Capacity와0부하 행을 유지하며 Global 미배정 멤버는 추가하지 않는다.

`ResourcePlanInput`은 기존 `ResourceKpiResource`/`ResourceKpiAssignmentRow`/Calendar와 명시 R, selected/fullProject 행, from/to/asOfDate, week/month, resolved mdPerMm 및 limits를 받는다. fullProject는 같은 R·기간에서 Task 차원 조건을 제거한 원인 집합이다. selected는 같은 값의 고유 Assignment 부분집합이어야 한다. Calendar는 필터에서 제외된 소속 Group까지 포함한다. Engine은 API/DB/필터/ENV를 다시 해석하지 않는다.

`ResourcePlanResult`는 ISO 주/월 metadata, population IDs, grand totals, Resource·Group summary/period cells와 Resource별 sparse Milestone series를 제공한다. 각 지표는 selected와 project 쌍이다. 근무일1개당 Capacity1 M/D, 일별 계획 allocation/100이며 설정0 allocation은 기존 입력 계약대로 거부한다. M/M은 명시 기준만 사용한다. 단계별 반복 Capacity는 참고값이고 합산 금지다. M행 project는 개인 전체 참고(`projectReferenceOnly=true`, `projectReferenceRow=resource`)다. `resourceMilestone/project` 상세는 해당 M의 Project 기여이므로 전체 과투입 원인 명령은 Resource/project selector를 사용한다.

미설정 Assignment의 inclusive 기간 교차는 근무일0이어도 unknown Assignment로 센다. unknown resource-day는 유효 근무일만 센다. 기간별 known M/D는 가산 가능하지만 nullable planned/state와 unknown distinct 수는 전체 집합에서 다시 판단한다. `empty=0`, `unset=null`, `partial=known 합`, `configured=known 합`이며 Capacity0의 Load/Peak는null이다. all-unset의 계획 Load/Peak는null이고 known Load/Peak는 확인된 하한으로 별도 제공한다. unknown이 있으면 정상·가용을 확정하지 않으며 known 초과와 partial을 동시에 보존한다.

Group 가중 Peak와 개인 최대 Peak, 고유 초과 날짜·개인-날짜·개인 수를 각각 표시할 수 있다. excess는 개인별 초과 합이라 Group 평균75%가 개인150%를 숨기지 않는다. Grand와 여러 Group/Role 소계는 비가산이다. 계산은 원시 합계를 반올림하지 않고 초과 판정에만 상대 tolerance1e-12를 적용한다. ISO 상한은2199-12-31/2200-W01 metadata를 허용하며 날짜 parser 범위를 바꾸지 않는다.

일별 numeric 페이지 → 해당 날짜 Group/전체 개인 numeric 페이지 → 개인 날짜 Assignment 근거 페이지를 제공한다. numeric 응답에 전체 Assignment ID 배열을 넣지 않으며 개인 페이지는0부하 R을 포함한다. 상세 scope/기간/selector는 backend가 snapshot과 함께 echo한다. `getResourcePlanDailyPage`의 periodKey는 실제 key 또는 전체 범위 `all`, 일별 개인은 total/group, Assignment는 total/group/resource/resourceMilestone selector를 사용한다. 순서는 날짜·안정 Resource/Task/Assignment ID이며 offset≤8000/limit≤100이다. Calendar·단계·원장 mutation을 만들지 않는다.

유한 예산은 resource-day200000, full Assignment-day1000000(선택 subset을 중복 가산하지 않음), 전체 row×period cells5000이며 범위366일이다. 전체 projection cell은 grand/Group/Resource/Resource×선택 Milestone 행의 기간 셀을 materialization 전에 검사한다. 초과 시 명시 limit 오류를 반환하고 기간/개인을 임의로 잘라낸 총계는 만들지 않는다. API의 응답2MiB·catalog/revision/snapshot·readonly/private/no-store/nosniff는 backend 후속 문서와 테스트에서 검증한다.

2026-10-08 순수 Domain fixture benchmark: Resource40/Group5/Assignment2700/365일/month12/개인-stage80, resource-day14600/Assignment-day985500/matrix1512. 실제 실행166.983622ms, engine JSON1627142bytes, Capacity10440 M/D, known352350 M/D이며 기간 known 합=whole raw 합이다. 이는 API enrichment·SQLite/HTTP·Chromium benchmark가 아니다. resource-day200202, Assignment-day1000100 및 전체 matrix 초과를 materialization 전 거부하는 회귀를 포함한다.

관련 Unit은5일50%=2.5, ISO1900/2020W53/2026W01/2200W01·윤년·부분기간, 하루150%/다음0 평균75%·Peak150%, M선택80%/Project140%, Group75%/개인150%, 복수 Group/M Grand distinct, 주말 월 경계 null distinct, working override/동일층 conflict, Capacity0/모두 미설정/partial/0부하/환산값 부재, matching subset/property order/중복 metadata 및10×10% floating-point 경계를 고정한다. 원격 CI와 실제 UI/환경 판정은 별도다.


## Issue #527 Backend Resource Plan 범위와 API

Capacity 모집단 R는 현재 Project의 일반 Task 개인 Assignment 이력에 Resource/Group/Global Role/개발 등급/활성 조건만 적용한 고유 개인이다. Summary/Milestone 책임 참조와 글로벌 미배정 Group 멤버는 제외한다. 기간·Task/WBS/status/Milestone/taskSearch/혼합 search는 R를 줄이지 않으므로 기간 밖 이력의 개인과 선택 부하0인 개인도 Capacity 행에 남는다. active는 분류일 뿐 근무시간·퇴사일이나 Capacity0을 추정하지 않는다.

Backend는 같은 준비 Domain/read transaction/clock1회에서 selectedA를 기존 필터대로, fullProjectA를 같은 R·실효 Assignment 기간으로 선택한다. fullProjectA에는 Task 차원·Milestone·두 검색 조건을 적용하지 않는다. 기존 저장/준비 검증은 명시 Assignment 기간을 canonical Task 안으로 제한하므로 이 계산은 Task 밖 override를 허용하는 확장이 아니다.

ResourcePlanInput.projectionGroupIds는 출력 Group series와 matrix 예산만 제한한다. 생략은 전체, 명시[]는 Group series 없음이며 중복/unknown 문자열 ID를 거부한다. null은 미분류 sentinel이고 알려진 Group에 R 구성원이0명이면 행을 만들지 않는다. Backend는 R의 실제 Group 소속 중 groupIds와 groupActivity가 같은 Group에서 일치하는 ID만 전달한다. 선택 Group 외 모든 실제 소속은 Calendar 해석에 그대로 보존한다. 숨은31개 Group의 Calendar가 있어도 선택한1개 Group 외 series/cells를 생성하지 않는다. Grand/Resource Capacity와 Milestone 기여는 표시 Group 필터로 재정의하지 않는다.

report granularity=week|month는 opt-in이며 생략하면 기존 report 계산을 유지한다. 주/월/mode 전환은 같은 snapshot identity, 실제 filters/range/asOf/M/M 정책은 identity에 포함한다. Plan Resource/Group metadata는 선택 A의 기존 report 행에서 가져오지 않고 안전한 Project 연결 catalog에서 R 전체를 enrich한다. Milestone은 canonical 예정일+public ID 순이며 미지정은 마지막이다.

Milestone series selected는 해당 Milestone 기여, project는 동일 개인의 Project 전체 참고다. capacityReferenceOnly/projectReferenceOnly와 projectReferenceRow가 비가산·부모 참고 의미를 명시한다. 전체 과투입 원인은 resource/project 상세로 조회해야 선택 Milestone 밖 Assignment가 사라지지 않는다. resourceMilestone/project 상세는 해당 Milestone의 Project 기여로 범위가 다르다.

세 readonly 상세 경로 daily/day-resources/day-assignments는 같은 normalized context와 snapshot/parent periodId/date/demandScope를 확인한다. 전체 summary의 periodId=all을 지원한다. Group 날짜별 summary 이후 day-resources는 0부하 R도 포함하는 bounded numeric 근거이며 Assignment 원인은 별도 개인 날짜 페이지다. unknown Assignment는 비근무일 기간 교차에도 유지하고 resource-day unknown은 유효 근무일만 센다. 전체 nullable state/unknown count는 고유 Assignment 집합에서 다시 판정해 월별 unknown 수를 더하지 않는다. 구체적인 query/DTO는 [API](API.md#issue-527-resource-plan-공개-조회)를 따른다.

유한 예산은 range366일, R×inclusive range resourceDays200000, fullProjectA 고유 Assignment의 clipped inclusive day 합 assignmentDays1000000, 실제 grand/Resource/표시 Group/선택 sparse Milestone×period matrixCells5000, 각 JSON `{data}` 응답2097152 bytes, page100/offset8000이다. 원시 전체 snapshot의 기존 상한도 그대로 적용한다. 예산 초과는422이며 Task/Milestone/검색만 줄여 R/fullProject 계산이 작아진다고 안내하지 않는다. 기간 또는 개인 분류 범위를 줄이고 matrix/bytes에서는 month 전환을 안내한다. detail bytes는 page 축소를 안내한다.

실 SQLite+HTTP handler benchmark는40명·5Group·2700개 개인 Assignment·365일·2Milestone에서 resourceDays14600/assignmentDays985500을 계산했다. 최초 최종 관련 run의 응답1811056 bytes/308.749935ms는 로컬 관측이며 scheduler pure engine의1627142 bytes/166.983622ms와 별개다. 후속 Group projection 조정 뒤 관련5파일107개 PASS run(05:18:54 KST)의 최종 handler 측정은369.575127ms/1811056 bytes이며 최초308.749935ms 관측을 별도 이력으로 보존한다. 60명/2700Assignment/month의 matrix5000 미만에서도 실제 응답2MiB 초과를 거부하며, week matrix 초과·1000100 assignment-days·200202 resource-days와 byte 정확한 상한/상한+1을 검증한다. 원격 CI·전체 회귀·실제 운영 성능 PASS를 의미하지 않는다.

### Issue #527 Resource Plan 조회 UI

기존 리소스 보기 선택에 Resource Plan을 추가한다. 주/월 한 개 matrix에서 Group→Resource→Milestone 또는 Resource→Milestone을 표시한다. Capacity 모집단 R의 서버행을 사용하므로 선택 Milestone/Task·검색에 기여가 없거나 기간 밖 Assignment 이력이 있는 개인도0부하 행으로 남는다. R0은 대상 없음이며 R>0의 비근무기간(Capacity0)과 다르다. 미설정/알려진 부분합을 포함한 값으로 정상·가용을 확정하지 않는다.

전체1행+분류49행, 기간4열+전체 조회기간을 window로 표시한다. 표시 페이지·펼침은 raw 서버합계와 R을 바꾸지 않는다. 페이지에 부모가 없어도 child identity에 Group/Resource context를 표시하며 code/activity/Global Role/등급을 보존한다. 이름/context는2줄과 full accessible name/title을 사용한다. Desktop identity280px,600px 이하144px, 기간176px로 visible 열 수에 따른 colgroup을 적용한다. 마지막1~3기간 창에서도 identity폭을 유지하고 표 내부 scroll·sticky header/identity를 사용한다.

셀 지표는 계획 M/D·M/M, 평균 Load%, 과투입 M/D 중 하나다. Capacity는 M/D 기준이며 초과 공수는 항상 M/D다. 조회 전체의 알려진 가중 일별 Peak와 알려진 개인 최대 Peak, 고유 과투입 일수/개인일/개인 수, unknown Assignment를 별도로 표시한다. 미산정에는 임의0%나 `%` 접미어를 붙이지 않는다. Milestone 행은 Milestone 기여(선택)와 개인 전체 참고를 분리하며 반복 Capacity는 비가산이다. 개인 Project 전체 과투입 경고를 누르면 Milestone 제한 없는 Resource/project 상세를 연다.

Group 셀은 날짜별 요약→날짜의 개인 numeric 근거→개인·날짜 Assignment 기여, 개인 셀은 날짜별 요약→Assignment 기여로 이동한다. Scope·granularity·parent periodId(all 포함)·date·selector·offset·revisions·filter/range/asOf/M/M 출처를 echo 검증하고 날짜가 해당 기간 안인지 확인한다. 상세50행 페이지는 원래 parent period와 scope를 유지한다. Step 전환은 제목에 focus, 페이지/retry는 기존 control에 focus를 유지한다. Escape는 한 단계씩 복귀하고 최종 닫기는 유효 visible trigger 또는 fallback control로 복원한다.

Plan 컴포넌트와 마지막 정상 Plan DTO는 메모리에서 보존한다. 다른 보기에서는 hidden/inert이며 요청을 중단한다. 오래된 자료는 새 filter/snapshot/granularity의 결과로 표시하거나 drill하지 않는다. 늦게 도착한 canceled409는 현재 상태를 stale로 만들지 않는다. 동일 snapshot의 view/mode/week/month 왕복은 펼침·분류 페이지·기간 창·지표·scope를 보존한다. #526 tree/matrix 상태 key에서 projection granularity를 제외하고 실제 filter/snapshot 변화와 구별한다. Gantt instance나 저장 데이터를 변경하지 않는다.

Resource Plan owner는 sticky identity 폭(280px/144px)을 scroll-padding에 반영하고 기간 버튼에 scroll-margin을 적용한다. 가로·세로 scroll 뒤 native Tab focus ring이 identity/header 아래에 숨지 않고 owner 안에 드러나도록 유지한다. 상세 Assignment 0건의 페이지 표기는 `0–0 / 0`이며 이전/다음은 잠긴다.

## Issue #528 — 정확한 source scope와 양방향 drill

선택 source descriptor는 일반 Task 집합과 optional 정확 Assignment 집합으로 정규화한다. selected A는 두 집합과 현재 target 필터의 교집합이다. 공동 Task의 한 개인 Assignment를 다른 개인 배정으로 확대하지 않는다. 명시 빈 집합과 빈 Summary는 empty다. T0는 허용 일반 Task 집합을 적용한 후 기존 개인·역할 조건 전 raw Assignment 진단을 유지하며, exact Assignment source가 있으면 원시 Assignment도 해당 ID 교집합으로 제한한다. Summary/Milestone 직접 참조는 개인 effort에 포함하지 않는다. full Ready/Blocked는 전체 canonical Membership/Dependency를 유지한다.

#526 reference/excluded는 source restriction을 유지하고 Milestone 필터만 제거한다. #527 Capacity R는 현재 Project 일반 Task 개인 배정 이력과 개인 분류 조건으로 결정하며 source Task/Assignment descriptor로 축소하지 않는다. project demand는 같은 R/실제 기간 전체 개인 배정 참고이며 selected exact 기여와 구별한다. resourceMilestone/project 상세는 해당 M 기여이고 parent Resource 전체 과투입 원인은 resource/project로 조회한다. source 제한을 버리는 GET fallback을 사용하지 않는다.

전체 scope API는 page50과 무관한 고유 일반 Task/개인 Assignment IDs 및 건수, 별도 ancestorSummaryIds를 반환한다. ancestor는 화면 context이며 분모가 아니다. Resource/Milestone/schedule 출발 context와 target normalized 필터/기간/환산/projection을 별도로 echo한다. scope의 새 sourceContext는 현재 target selector의 실제 조건이며 원래 POST drill.sourceContext는 불변이다. 한 read transaction의 canonical raw fingerprint를 공유하고 stale409를 foreign semantic400보다 먼저 판정한다. Legacy Milestone 추가 context budget이 초과하면 기존 report를 유지한 채 context=null/limit-exceeded로 정확한 이동만 차단한다. 임의 새 bootstrap으로 옛 report를 fresh로 바꾸거나 기간을366일로 clip하지 않는다. [API](API.md#issue-528-정확한-resource일정-drill-조회)와 공용 drill DTO가 정확한 전송 계약이다.

Frontend의 모든 report/details/groupChildren/Plan 상세는 활성 exact descriptor를 같은 POST query로 전달한다. scope 응답은 원본 context/normalized descriptor/projection/독립 요청 targetFilters와 실제 target sourceProjection(selector·주월·기간·scope·날짜)을 검증한다. ScopeDto에 filters가 없다고 응답 echo를 자기 자신과 비교하지 않는다. 명시 empty preflight는 원본 정책 검증에만 쓰고 사용자 선택 N이나 기간을 덮어쓰지 않는다.

기본/#526/#527 화면은 방문 ID별 mounted hidden/inert로 보존한다. live return frame과 현재 방문만 pin/prune하며8개 frame에 필요한 최초 출발을 포함해 최대9개 context를 유지한다. pop 뒤 참조가 없어진 방문을 제거한다. 한 Task의 한 Assignment 출발은 다른 담당자로 확대하지 않으며 헤더 전체 일정 명령과 Task 행1건 명령을 구분한다. 공통 Workspace 위치의 기존 Task Editor를 재사용하여 Resource 탭에서도 보이도록 한다.

일정 출발에는 계산 화면의 환경 환산이 없으므로 source query/null/provided=true를 명시한다. target의 실제 환산 기준은 별도로 유지한다. 실제 일반 Task min/max와 조회 기준일을 사용하며366일로 임의 clip하지 않는다. 개인 배정0이면 '선택 작업에 조회할 개인 배정이 없습니다'로 안내한다.

새 임시 이동 버튼은 공통 secondary-button으로 최소40px hitbox와3px focus ring을 유지한다. 캐시에서 이전 방문 제목이 먼저 존재해도 hidden/inert 없는 현재 visible Resource 제목에 도착 focus를 준다. Milestone manual scope는 originalSource를 그대로 보존하고 별도 lookup의 오늘 조건을 원본 표시로 사용하지 않는다.

## Issue #529 Excel projection과 raw unset 상세

[Excel opt-in 계약](EXCEL_EXPORT.md#issue-529-resource-dashboardplan-추가-보고서)은 current report 조건/context와 원래 drill binding을 구별한다. project는 같은 실제 기간/asOf/M-D 정책에서 개인/분류/Task/WBS/M/search/status/exact 제한을 제거한다. Resource/Group×Milestone·미지정, 기존 Plan period DTO 및 raw metrics, 고유 선택 A 상세, T0 품질과 정규화 관계를 출력한다. Full Stage Gate·Capacity R·#526 M reference·#527 같은 R project 참고는 기존 의미다. M project/Capacity 참고를 해당 M의 자체 기여 합으로 표현하지 않는다.

T0는 원래 allowed Task 집합을 적용한 뒤 개인·역할 조건 전 raw 진단이다. exact Assignment source가 있으면 raw Assignment도 해당 ID 교집합으로 제한하며 공동담당으로 확대하지 않는다. diagnostic unset의 count/detail/scope는 같은 raw unset ID 집합이다. `dimension=diagnostic,metric=unset,view=assignments`를 추가 허용하고 다른 diagnostic Assignment view는 거부한다. within-period는 기존 clipped 값과 `allocationOverlapsReport=true,effortRangeBasis=report-overlap`, outside-period는 원래 실효 from/to·기존 Calendar 근무일·null MD/MM과 `false,raw-allocation`을 제공한다. 필드는 additive optional이며 required 숫자/날짜 의미를 깨뜨리지 않는다.

모든 진단 대상 원래 inclusive 기간 합은 page 전에 1,000,000일을 검사한다. 유효 supported date-only를 사용하고 개별 366일 제한은 추가하지 않는다. 초과는 명시적 422 diagnostic.assignmentDays 전체 실패이며 개인·역할/page 조건으로 우회하지 않는다. 원래 기간 계산은 별도 cache를 사용해 clipped Assignment-ID cache나 prepared range를 바꾸지 않는다. Export 품질 원장은 기간 밖 raw unset도 원래 기간/overlap=false/effort=null로 보존하지만 selected A effort에 더하지 않는다.

Excel 보고서 명령은 활성 visit의 ready report·실제 query/binding·원장·대상 기간/asOf/환산 정책을 확인한다. exact 이동은 immutable 원래 binding을 serialize하고 Project 전체는 binding을 보내지 않는다. report stale 및 상세 stale 모두 생성 금지이며 재조회 성공 뒤 명시 확인으로 복구한다. 기간 밖 raw unset 상세에는 `조회 기간 밖 · 원래 배정 기간 기준`을 표시하여 조회 기간의 공수 합계와 구분한다. Export 열기·취소·다운로드는 Resource 조건·LIFO 복귀 기록과 Gantt 선택·viewport·열폭·tree·인스턴스를 보존한다.

Export와 workspace 복귀의 Gantt 상태 보존은 대기 중 사용자 wheel/pointer/keydown 입력을 우선한다. Core와 native DOM 양쪽 복원을 취소하고 현재 사용자 위치를 보존하며, source·instance·동기화·조건·화면 geometry가 달라진 과거 복원은 적용하지 않는다. 관련 검증은 [TEST_PLAN의 PRE_QA REWORK](TEST_PLAN.md#issue-529-pre_qa-사용자-입력-취소-rework) 근거를 따른다.


## Issue #530 통합 사용자 가이드

### 먼저 확인할 보고 기준

프로젝트의 `리소스` 탭에서 기간, Group/개인, Global Role·등급, Task 상태와 Milestone을 선택하고 표시된 서버 기준일·환산값·출처를 확인한다. 현재 UI에는 기준일·환산값 직접 입력 control이 없으며 API의 명시적 query 정책과 구별한다. 표의 표시 페이지·접힘·기간 열 창은 이미 계산한 전체 KPI를 바꾸지 않는다. 모드·단위 전환도 개인 Assignment 원장을 추가하지 않는다. 조회 화면의 수치는 현재 Project의 **계획**이며 실제 투입·생산성·전사 가용 인력을 뜻하지 않는다.

| 표시 | 읽는 방법 |
| --- | --- |
| 계획 M/D | 선택 기간과 개인 할당 기간이 겹치는 Resource 유효 근무일 × allocation% |
| 계획 M/M | 같은 raw M/D ÷ 표시된 명시적 또는 환경 환산 기준; 기준 없으면 미산정 |
| 알려진 부분합 / 미설정 | 계산 가능한 할당의 합과 allocation 미설정 건수; 확정 전체 소요량이 아님 |
| Task / Assignment | 고유 일반 Task 수 / 개인 할당 행 수; 공동 담당 Task는 Task 1건 |
| Group·Role 소계 | 현재 다중 분류의 겹치는 소계; 소계를 더해 Grand Total을 만들지 않음 |
| 선택 단계 진척 / 전체 단계 상태 | 선택 Task의 현황 / full canonical 단계 전체의 Ready·Blocked |
| Capacity / Project 전체 부하 참고 | 현재 Project에 일반 Task 개인 할당 이력이 있는 고유 Resource-day / 같은 개인의 이 Project 전체 계획 부하 |

환산 기준을 제공하지 않았을 때 20일이나 21일을 임의 기본값으로 쓰지 않는다. 계획 공수는 Task 진척률로 차감되지 않으며 `계획×미완료율`을 실제 잔여공수로 해석하지 않는다. Global Role·Group·등급은 현재 Catalog 분류이며 과거 조직 이력을 복원하지 않는다. inactive 상태도 고용 종료나 Capacity 0으로 해석하지 않는다.

### 팀별 Milestone 공수에서 개인과 Task 찾기

1. `그룹` 모드에서 기간과 필요한 Milestone 조건을 선택한다. `리소스 보기`의 계층 보기에서 `집계 순서`를 단계 우선으로 선택한다.
2. Group → Milestone → Resource를 펼쳐 단계 합과 개인 기여를 확인한다. 개인 우선 순서에서는 Group → Resource → Milestone, `개인` 모드에서는 Resource → Milestone을 사용할 수 있다.
3. Task 수 또는 공수 상세를 열어 실제 Task·Assignment를 확인한다. 비교표에서는 Group×Milestone 또는 Resource×Milestone 셀로 같은 교차 범위의 상세에 들어간다.
4. 상세의 일정 명령으로 대상 Task를 추적하고 `원래 보기` 또는 돌아가기 명령으로 출발 범위에 복귀한다. 일정의 ancestor Summary는 문맥 행이며 KPI Task 수에 포함되지 않는다.

예를 들어 5근무일 T1의 A50%·B100%는 M1 7.5 M/D다. M2의 A60%는 3.0 M/D이고 allocation=null 할당은 미설정으로 남는다. 미지정 B20%의 1.0까지 알려진 합은 11.5다. A가 G1/G2에 함께 속하면 G1 11.5와 G2 5.5의 합 17을 전체로 사용하지 않는다. 이 숫자는 합성 검증 예시이며 운영 측정값이 아니다.

선택 개인의 Task가 모두 완료여도 다른 단계 구성원이나 선행 Milestone이 미완료면 전체 Ready는 false일 수 있다. 상세·일정 이동은 원본 소속·상태·revision을 저장하는 명령이 아니다. 삭제·권한·원장 변화로 오래된 범위가 되면 다시 조회하고 대상을 확인한다.

### 개인별 주·월 계획과 전체 과투입 원인 찾기

1. `리소스 보기`에서 Resource Plan을 선택하고 `개인` 모드와 주/월 기준을 정한다. 표 내부에서 기간 창과 계획 M/D·M/M, 평균 Load, 과투입 지표를 확인한다.
2. 기간 셀을 열어 날짜별 근거와 해당 날짜의 개인 Assignment를 확인한다. Group 셀은 날짜 → 개인 → Assignment 순서로 내려간다. Escape는 이전 단계로, 마지막 닫기는 출발 명령으로 초점을 돌린다.
3. 선택 Milestone 기여와 `Project 전체` 과투입 참고를 구별한다. 전체 과투입 경고에서 같은 개인·날짜의 단계 밖 기여 Task까지 추적한다.
4. 기간이나 표시 모드를 바꿀 때 현재 조건·미설정·분모를 다시 확인한다. 현재 화면 밖 다른 Project나 상시 업무는 이 부하에 포함되지 않는다.

같은 날 M1 80%와 M2 60%면 M1의 기여는 80%이고 동일 개인의 Project 전체는 140%다. 이틀 중 하루 150%·다른 날 0%는 평균 75%라도 Peak 150%·과투입 1일이다. Group 평균이 낮아도 개인별 초과는 상쇄하지 않는다. 반복 표시된 단계 Capacity를 합산하지 않는다. Capacity 0, 대상 Resource 0명, 미설정 allocation은 정상 0%·유휴 확정값과 구별한다.

### 개발자 역할·등급 견적과 같은 범위 Excel

1. `개발 견적`을 선택하거나 Global Role=DEVELOPER와 개발 등급 조건을 명시한다. 기간·기준일·Group/개인·Milestone·Task 조건과 M/M 기준을 확인한다.
2. 알려진 부분합, 미설정과 고유 Assignment를 확인한 뒤 `Excel 보고서`를 연다. `현재 선택 조건`은 지금 조회한 필터·정확한 Task/Assignment 범위를 유지한다.
3. `Project 전체 (확인된 기간·기준일·환산 정책 유지)`는 같은 기간·기준일·환산에서 개인/분류/Task/WBS/Milestone/검색/상태/정확한 이동 제한을 제거한다. 현재 화면과 같은 숫자를 내보내는 선택으로 해석하지 않는다.
4. 필요한 주/월 계획 포함 여부를 확인하고 내보낸다. 오래된 보고서라면 재조회 후 `현재 보고서 확인`으로 명시 재확인한다. 저장 중 중복 생성이나 오래된 응답 파일을 성공으로 처리하지 않는다.

Workbook은 [Excel 보고서 계약](EXCEL_EXPORT.md#issue-529-resource-dashboardplan-추가-보고서)에 따라 기준·요약·Milestone/기간·고유 Assignment·데이터 품질·관계를 기록한다. raw 숫자는 numeric cell이며 표시만 반올림한다. 11.5 M/D를 **명시적 20일**로 환산한 0.575 M/M 예시는 금액·단가·인건비 견적이 아니다. 현재 읽기 전용 조회에서도 보고서 내보내기를 사용할 수 있다. 공개 링크 접근과 저장 권한, 요청 출처·현재 revision 확인은 [SECURITY](SECURITY.md), [API](API.md)의 기존 정책을 따른다.

### 데이터 품질 네 종류와 보완 경로

| 진단 | 의미 | 보완할 곳 |
| --- | --- | --- |
| 개인 미배정 | 개인 Assignment 없는 Task; 아래 완전 미할당과 Group만 지정의 합집합 | 기존 Task Editor의 담당 관계를 확인하고 필요한 개인을 명시 배정 |
| Group만 지정 / 완전 미할당 | Group 책임만 있거나 개인·Group 책임 모두 없음 | Group 구성원이 자동 개인 할당된다고 가정하지 않고 담당 관계 확인 |
| 공수 미설정 | 개인 Assignment는 있으나 allocation=null; 날짜 범위 밖 raw 미설정도 품질 원장에 별도 표시 | Task Editor의 개인 allocation·실효 기간 확인; 미배정을 100%나 0공수로 생성하지 않음 |
| Milestone 미지정 | 일반 Task의 effective 단계가 없음; 개인 배정 여부와 독립 | 기존 단계 소속·Summary 상속·하위 override를 확인하고 의도된 단계 지정 |

개인/역할 필터가 적용된 Assignment 집합 A와 개인 조건 이전 진단 T0는 분모가 다르다. 개인 필터에서 안 보이는 담당자를 미배정으로 바꾸지 않는다. 날짜 없는 대상 없음, 유효 비근무일 0공수, 모두 미설정(null), 일부 미설정(부분합)을 구별한다. readonly에서는 조회만 수행하고 수정은 기존 편집 인증과 저장 계약을 따른다.

### 제한·검증 범위

원장 또는 조건이 달라진 report/detail/export는 stale로 거부하고 다시 확인한다. 같은 원시 공수라도 일별/Assignment별 합산 순서의 부동소수 오차가 있을 수 있으므로 검증은 허용 정밀도에서 비교하고 ID·분류·상태·조회 조건은 정확히 대조한다. 기간·Assignment·분류·cell·response 예산 초과는 명시적으로 범위 축소를 안내하며 일부 데이터만 반환한 값을 완전한 총계로 표시하지 않는다. 공개 UUID Project read가 현재 제품 정책이며 별도의 Project private-read 모델이나 외부 SSO/TLS 운영 보호를 이번 통합 단위에서 신규 구현하지 않는다.

최신 실행 범위·최초 실패·AC와 테스트 대응은 [Issue #530 실행 계획](exec-plans/active/ISSUE_530.md)과 [TEST_PLAN](TEST_PLAN.md)을 따른다. Local Fast Feedback과 독립 사전 검토는 새 PR의 quality/e2e/docker 최종 PASS를 대신하지 않는다. 실제 Windows Excel/DRM·OS 125%·screen reader·운영 배포 검증은 자동 parser/Chromium 결과와 구별한다.

R8 회귀는 Milestone의 정확한 Resource 범위에서 지연 KPI로 Task 일정을 열고 원래 Resource와 Milestone으로 되돌아오는 흐름도 확인한다. 이 조회는 원래 기준일·기간·검색·단위·원인을 복구하고 canonical Task/Assignment나 revision을 변경하지 않는다. [파생 원장의 직접 경로 증거](../output/playwright/issue530/cross-flow-evidence.json)는 기본11.5 M/D 원장과 별도 조회 조건이며 selected7.5 M/D·Task1·Assignment2·지연1을 검증한다.


### Issue #621 PR #683 후속 — 교차표 정렬과 비활성 배정

Resource/Group×Target 비교에서 `알려진 공수 내림차순`은 **각 Target 열의 표시 교차 셀 전체가 기여한 M/D**를 기준으로 열 순서를 정한다. 마지막 Resource/Group 행 하나만 사용하지 않으며, 이 표시용 합산은 중복/교차 소계가 비가산인 서버의 선택 전체·고유 Assignment 총계로 재활용하지 않는다. `서버 기본 순서`는 서버의 최초 열 순서를 유지하고 이름순은 동일 Target의 공통 이름을 기준으로 한다.

비활성 Resource의 과거 Assignment는 보고서·상세에서 계속 조회되지만 정확한 Assignment allocation/기간 편집 버튼은 비활성화한다. 별도 활성화 또는 실제 유효 Resource 배정으로 변경하지 않는 한 저장 가능한 편집으로 가장하지 않는다. readonly Target deep link는 revision·요청 sequence가 일치하는 서버 대상 원본이 현재 50건 페이지/활성 필터 밖에 있어도 상세 조회할 수 있다. 권한 없는 저장과 낡은 원본 재사용은 허용하지 않는다.


### Issue #621 CI #2761.1 보완 — 상세 행 canonical ID 시각적 우선순위

Resource 상세의 '작업명 / 안정 ID / WBS' 셀은 실제 Task/일정/배정 편집 명령 아래에서 **External ID 및 canonical Task UUID를 첫 보조 행으로** 보여준다. 이후 비활성 Resource의 배정 조회 전용 사유, 정확한 Assignment ID와 Resource ID, Target 직접·상속·Legacy 근거를 구별해 표시하고 WBS 경로는 마지막에 남긴다. 하나의 공유 Task가 여러 Target 밑에 표시되어도 canonical Task·Assignment ID는 원본을 가리키며 projection row key는 표시 전용이다. 순서·정렬·필터 변경만으로 원본 데이터를 수정하지 않는다.

[CI #2761.1](https://github.com/planner77/masterGantt/actions/runs/38543178018)의 기존 #525 50행×5폭 회귀는 Task ID가 사라진 것이 아니라 새 비활성/Assignment/Target 설명이 첫 UUID 표시보다 앞에 배치되어 검사가 실패했다. 보완 후에는 각 상세 행의 `data-canonical-task-id`/(`data-canonical-assignment-id`)와 표시 ID가 정확히 일치하며 Task ID가 첫 보조행인지 확인하고 기존 내부 표 scroll·실제 focus·50행/긴 WBS 계약을 유지한다. 새 전체 CI 검증 전 NOT TESTED. [#621 Work Packet](exec-plans/active/ISSUE_621.md)에 원본 FAIL과 범위를 보존한다.

## Issue #719 — 집계 설명의 상황형 도움말

투입 시작/종료의 Assignment 기간 자르기, 계획기간 가중 진척 공식, 그룹 구성/저장 절차, Capacity 모집단 필터 예외와 계층 펼침 지침을 인접 도움말로 제공한다. 선택 범위·전체 Project 참고·기간/환산·알려진 부분합/공수 미설정·비가산 소계와 실제 기여/소진 공수 아님은 직접 표시한다. Capacity의 현재 Project 개인 수·유효 근무일1 M/D·전사 인력 아님도 숨기지 않는다. 수량·원가·실제 기여를 추정하지 않으며 서버 보고서와 정확 Assignment·원본 편집·401/412·초안 복귀 경계는 그대로다.

Resource Catalog의 그룹 구성원은 작업 개인 할당의 자동 복제가 아니다. 조회/저장/삭제·권한 실패는 도움말로 대체하지 않는다. 실측·상태/교차 회귀와 원격 검증은 [Work Packet](exec-plans/active/ISSUE_719.md)에서 구별한다.

## Issue #732 — Milestone 관점의 selected 지표와 전체 Gate

Milestone 전용 consumer는 #729의 같은 read report와 #730 구성기/표/상세를 재사용한다. root 단독 및 사용자가 수정한 하위 축은 Target 생성 없이 직접/상속/기존 Target 문맥의 일반 Task·개인 Assignment를 해석한다. 고유 Task 수·완료/지연·기간가중 진척, 고유 Assignment의 계획 M/D·M/M와 미설정/partial/설정0/empty는 기존 서버 값이다. 미배정 Task도 선택 작업 진단에 남고 Milestone/Summary 자체는 일반 작업·공수 원장이 아니다.

전체 Gate는 canonical 전체 E(M)/직접 P(M)의 기존 projection이며 계층 선택·검색·공정/설비/Resource 조건으로 축소하지 않는다. selected Task0은 전체 소속0과 다르고, 선택 Task가 모두 완료된 것과 Ready 및 명시 Completed는 서로 다르다. 원본 날짜/상태·전체 소속과 선택 지표를 함께 읽으며 부분 결과로 완료를 저장하지 않는다. 동일 Task/Assignment가 여러 WorkArea/공정/표 경로에 보이면 소계를 합산하지 않고 상위 원시 합집합을 사용한다. 현행 effective Milestone은 Task당0..1로 유지한다.

Task·Assignment 상세와 원본 이동은 report snapshot/spec/filter/path를 다시 검증하고 stale이면 재조회한다. 기존 Resource/Target API·Capacity R·Calendar·Milestone 관리/공수 bucket은 변경하지 않는다. [사용 절차](TARGET_RESOURCE_USER_GUIDE.md#milestone-추가와-동적-관점), [구현·테스트 경계](exec-plans/active/ISSUE_732.md)를 따른다.

## Issue #866 C002 — Project 부하 근거의 국제화

Plan/Chart에서 검증한 Project 전체 부하 범위를 일정으로 인계할 때는 번역 descriptor와 별개로 Project 전체 부하 근거 구분을 유지한다. selected contribution과 Project load80/140의 분모·Task/Assignment 범위를 caption만으로 대체하지 않는다. Summary는 조상 문맥으로 별도 세고, 원래 필터·부하 범위·focus 복귀를 유지한다.

[Project 전체 부하 근거 실제 한국어 화면](evidence/issue-866/ci3523-project-load-evidence-ko.png)은로컬working sourceeaa90be1bb19d08db2091017caf61e45e4bc52d2bf8ba0f3a45c370f1640d99b의보완을보여준다. 고유29spec/174PASS와별도로기존차트case를한번더실행해캡처했으며중복합산하지않았다. 보조캡처의첫시도는임시config의상대reporter경로오류로NOT RUN이었고, 해당로컬경로를교정한실제1casePASS를사용했다. 새Head원격CI/독립QA증거가아니다.
