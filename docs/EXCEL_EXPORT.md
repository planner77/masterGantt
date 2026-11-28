## Issue #925 — Logistics 보고 열 정리 (2026-11-28)

Logistics 시트에서 제어 시스템(역할), 시스템 layer, 조율 대상 열을 제거하고 나머지 열을 연속 배치한다. 공정 미지정·유형/수량·Owner, 시스템 scope/공정/PI/Developer, Task 직접 링크·번역 손실 차단·수식 주입 방어·원본 ID·공수/상세 일관성을 유지한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #866 — 관리형 표시명 손실 방어와 화면 언어

Phase B의 관리형 기준정보 `translations`는 기존 일정 Excel의 시트/열로 왕복 보존할 수 없다. 일정 Export가 이를 표현하지 못하면 전체 요청을 `409 DISPLAY_NAME_TRANSLATIONS_EXPORT_UNSUPPORTED`로 거부하며, 번역을 조용히 버린 성공 파일을 만들지 않는다. 기존 `PROCESS_CONTEXT_EXPORT_UNSUPPORTED`와 원 출처/권한/revision 검사는 유지한다. 대응 Project Copy·Template v6 또는 검증된 DB backup을 사용하며 일정 Excel을 전체 backup으로 안내하지 않는다. 상세 범위는 [Import/Export](IMPORT_EXPORT.md)와 [Phase B](I18N_PHASE_B.md)를 따른다.

Phase C의 표시 언어는 Export 버튼·도움말·피드백과 focus 복원에 적용한다. 브라우저 locale로 workbook의 field/enum·원본 이름·ID·날짜·공수 산식·지원 descriptor를 바꾸지 않는다. 별도 Resource 보고서의 기존 scope·snapshot·분석 출력 계약을 전체 기준정보 전송으로 확대하지 않는다. 로컬 검증과 새 exact Head PR CI, Windows Excel 실환경 검증은 [Work Packet](exec-plans/active/ISSUE_866.md)의 증거 경계를 따른다.

## Issue #808 — 분석 모델과 지원 Excel의 동등성 범위

새 Resource 분석 read model은 기존 WBS/KPI/Plan 원장의 selector를 재사용하며 workbook writer·HTTP export descriptor·시트와 지원 spec을 변경하지 않는다. chart/pivot의 top N이나 중복 Group/Role/Milestone/실물 소계를 합산해 Excel 총계로 쓰지 않는다. 동등성 비교는 같은 canonical Task/Assignment/Resource ID집합·선택 scope·기간/기준일·effective Calendar·mdPerMm에서 raw M/D/M/M·null/partial/configured0·Task 수·Plan을 대상으로 한다.

WBS와 legacy Resource snapshot은 서로 다른 identity이므로 기존 Resource-root `resourceAdapter {report,binding}`과 서버의 원 출처 재검증이 필요하다. `current`는 선택 제한을 유지하고 `project`는 기존 명시 해제 정책을 따르며, 지원하지 않는 spec/source는 전체 오류를 유지한다. 새 내부 adapter 출력을 임의 export descriptor로 cast하지 않는다. 같은 source의 실제 OOXML/권한/stale 검증은 기존 #623/#736 테스트가 소유하며 차트 UI의 종단 비교는 #809 후속이다. [집계 계약](RESOURCE_KPI_DASHBOARD.md#issue-808--차트용-분석-read-model과-기존-지표-인벤토리).

## Issue #553 — 운영 marker OFF와 Workbook 데이터 범위 (2026-10-25)

화면에서 Milestone native 행/marker가 표시되지 않더라도 기본 Export는 현행 **canonical Tasks/Gantt/Milestone 전체 일정 행·full Gate 및 명시/유효 Membership**을 유지한다. `includeDependencies=false`가 소속 정보를 제거하지 않는다. 선택적 #529 Resource 보고 범위(F)와 Project 전체 E/P, catalog/source revision 및 미설정·0·부분합 의미를 구별한다. 새 native Timeline 레이아웃으로 Excel Gantt 시트를 교체하지 않는다. [사용자 가이드](MILESTONE_USER_GUIDE.md)/[#553 추적표](MILESTONE_TIMELINE_TRACEABILITY.md); 기존 exporter/API/보안 계약 불변.

## Issue #785 — 실물 보고서와 opaque 관계 근거

사용자용 Target 축/필터/시트·진단은 폐기하고 기존 물류 자료를 실제 실물·Task/Assignment 근거로 제공한다. `Resource Logistics`, `Resource Entity Catalog`, `Resource Entity Sources` 시트를 사용한다. 실물 canonical ID·이름·수량·관련 Task/선택 Assignment, source Task·scope/whole/subset·coverage·opaque 관계 참조를 보존한다. 폐기 엔터티 이름·별도 카탈로그/집계 축을 제공하지 않는다. OOXML Relationship의 일반 `Target` 속성은 파일 규격이며 이 도메인과 무관하다.

현재 선택/Project 참고·same-R·raw M/D/M/M·null/0·고유 Task/Assignment·수량 비배율·비가산 소계·formula/크기/권한/revision/snapshot 방어는 유지한다. 시트의 반복 출처·공유 실물을 재합산하지 않는다. Resource 요청 기본v2는 실물 필터를 사용하고 구형 descriptor는410 `LOGISTICS_SELECTION_RETIRED`; 명시 `X-MasterGantt-Resource-Version:1` audit 읽기는 deprecated다. 일반 일정 Excel/JSON1.1의 미지원 물류 연결은 기존 전체 실패를 유지하며 전체 backup으로 안내하지 않는다. 아래 과거 시트 설명은 이전 산출물 이력이다. [API](API.md), [검증/미완료](exec-plans/active/ISSUE_785.md).

Resource Excel의 Resource Report 시트 공개 메타데이터 행은 **Actual report context**이다. 구 Actual target context 행은 Logistics Target 업무 도메인 폐기와 함께 사용하지 않는다. 실제 canonical sourceContext/revision/snapshot을 확인하며 Original source provenance (not current totals)는 출발 문맥으로 별도 유지한다. 현재·정확 Assignment·Project 전체 보고서의 고유 공수와 OOXML 원본 보존 정책은 불변이다.

## Issue #762 — 직접 구역과 일정 Excel의 범위

일반 일정 Excel은 직접 WorkArea/owner/Task·설비 typed 연결을 보존하는 backup이 아니다. 사용0개 직접 구역 원본만 있어도409 `PROCESS_CONTEXT_EXPORT_UNSUPPORTED`로 전체 거부하며 일부 관계를 누락한 성공 파일을 만들지 않는다. 기존 명시 Resource 보고서 opt-in은 read snapshot과 필터의 분석 출력으로 유지하고 전체 관계 왕복 포맷으로 부르지 않는다. Project Copy/Template v5 또는 대응 DB backup을 사용한다.

## Issue #736 — 리소스 동적 조회와 Excel

Resource root의 새 direct/Target 혼합 조회를 기존 Resource Excel writer에 인계한다. 같은 `wbs-view-source/1` context의 spec·path·scope·snapshot·filters를 서버가 재검증하고, 원시 Task/개인 Assignment 교집합을 기존 Resource/Plan bundle로 변환한다. 새 개인 공수 계산기나 row 소계 재합산은 추가하지 않는다. 기존 Resource source 입력 및 개인별 Plan/견적 Export는 계속 지원한다.

`current`는 화면의 현재 조건과 동적 경로를 유지한다. `project`도 원 조회의 context와 filters를 받아 원 snapshot을 먼저 검증한 뒤 기간·기준일·M/M 환산 정책을 유지하고 개인/Group/Role/등급·Task·검색·상태·Milestone·Target/공정/WorkArea/설비/System·source/path의 선택 제한을 해제한다. 원 출처와 출력 대상 범위를 구별하며 Project 전체 선택은 새 명시 동작이다. 자세한 입력은 [API](API.md#issue-736--리소스-planexcel의-동적-출처)를 따른다.

WBS opt-in은 Target0에서도 같은 개인 Project 전체 참고의 원시 Assignment 근거를 보존하며 구 Target 없는 Workbook의 시트 불변 규칙은 이 명시 opt-in에 적용하지 않는다. opt-in 없는 기존 Workbook의 시트는 유지한다.

Resource Report/Relations의 WBS 근거에는 source/context/spec/path·고유 Task/Assignment ID·직접/Target provenance와 동적 하위 경로를 보존한다. 같은5M/D Assignment가 다중 구역/공정/Milestone 경로에 반복되어도 고유 총계는5M/D이며 근거행은 Project 공수의 가산 항목이 아니다. 일반 Task KPI와 개인 공수는 모집단을 구별하고 M/D/M/M raw 숫자·미설정/partial/configured0·null을 기존 계약대로 유지한다. Plan은 동일 R·Calendar·일별 peak·Project 전체 참고를 사용하며 등록 인원으로 Capacity를 확대하지 않는다.

타 root 및 지원하지 않는 형식은 `WBS_VIEW_EXPORT_UNSUPPORTED` 등 명시 오류로 전체 실패하고 필터를 생략한 파일을 성공시키지 않는다. 이 제한은 기존 지원 Resource Plan/견적 Excel을 차단하지 않는다. 기존 XML/formula/ID/행·셀·bytes/ZIP 예산·현재 revision/권한 및 전부 성공/전부 실패 계약을 유지한다. 실제 ZIP/OOXML 테스트와 Windows Excel/VBA/DRM 열기 검증은 별도 상태이며 [Work Packet](exec-plans/active/ISSUE_736.md)에 기록한다.

## Issue #729 — 신규 WBS view spec과 기존 보고서 경계

기존 Resource Excel writer·current/project·exact source binding 및 Origin/strong revision 검증은 유지한다. 신규 WBS view spec은 기존 Target `projectionOrder`와 공정 의미가 다르므로 기존 Excel에 자동 변환해 조건을 누락하지 않는다. 신규 API의 exact scope는 snapshot/spec/filter/path와 원시 Task/Assignment/instance ID 및 출처를 함께 인계한다.

이 #729 단계에서는 신규 동적 spec의 Excel이 미지원이었다. 현재 Resource root는 위 #736의 동일 출처 adapter로 지원하며 다른 root는 계속 명시 미지원이다. 지원되지 않는 spec/source는 전체 오류를 반환하며 기존 조건만 남긴 성공 workbook을 생성하지 않는다. 일반 기존 Resource Excel은 기존 계약대로 동작한다. 지원되지 않는 spec을 생략한 재요청은 동일 보고서의 Export가 아니므로 사용자 의도 확인 없이 소비자가 자동 수행해서는 안 된다. stale detail/export는 최신 report를 다시 조회한 후 정확 selector를 새로 선택한다. [API](API.md#issue-729--versioned-wbs-다관점-조회)와 [실행 원장](exec-plans/active/ISSUE_729.md)에서 실제 지원 범위를 확인한다.

## Issue #727 — 프로젝트 리소스 등록과 보고서

Project Resource 등록은 Task 배정/계획공수/Capacity R와 독립이다. 등록 인원을 기존 Resource Excel의 개인 모집단이나 Capacity 분모로 자동 사용하지 않는다. 명시 참여 등록을 표현하지 못하는 일반 일정 Excel은 관계를 잃는 성공 출력 대신 명시적으로 거부한다. 명시 `includeResourceEffort=true` 견적 또는 `resourceDashboard` opt-in Resource Excel은 조회 보고서의 기존 scope·snapshot·raw/null·공수 계약을 유지하며 참여 관계의 backup/roundtrip 형식이 아니다. 기존 Task Target가 있는 Project의 legacy 견적 차단은 그대로이며 이번 변경으로 우회하지 않는다. [교환 경계](IMPORT_EXPORT.md)와 [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md#프로젝트-리소스-등록과-해제)를 따른다.

# Excel Export

## Issue #623 — 같은 golden 원시 API↔OOXML 수용

기존 writer/서식/current-project/Target 근거를 변경하는 형식 확장이 아니다. 같은 canonical report/filter/snapshot/asOf/Calendar/mdPerMm에서 Task/Assignment/Resource ID·raw M/D/M/M·null/0·주월 selected/project Plan 지표와 중첩 Target 근거를 programmatic OOXML cell/header로 대조한다. shared5의 A5/B5/union5·AMR15/ACS2/MCS1과 unknown/known0을 원시 grain으로 구별한다.

Target/member/master/Calendar/Resource 변경 뒤 구 export descriptor는 실패해야 하며 plain 일정/JSON의 loss guard와 opt-in 보고서의 비왕복 허용을 유지한다. Excel은 backup/원가배분 형식이 아니다. 실제 workbook·UI download·문자열/크기 예산 및 WindowsExcel 별도 NOT TESTED를 [수용표](TARGET_RESOURCE_ACCEPTANCE.md), [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md), [Work Packet](exec-plans/active/ISSUE_623.md)에 연결한다.

## Issue #622 — Target 조건의 동일 원시 Resource 보고서

기존 Resource Excel bundle/writer와 `resourceDashboard` strict current/project union을 확장한다. current는 같은 snapshot·입력 조건·exact source를 보존하고 project는 실제 기간/asOf/Calendar/M/M 정책을 유지하면서 Target/공정/WorkArea/member/type/instance 및 개인/Task/Milestone/source 조건을 제거한다. 선택 기여와 same-R Project 참고를 구별하며 latter는 전사 부하가 아니다. 기존 Gantt/Tasks/Project/Stages/Resource Effort는 Project 전체 기준이다.

기존7개 Resource sheet/header 순서는 유지한다. Project에 Target/legacy 근거가 있거나 실제 Target 조건을 요청하면 다음4개 sheet를 뒤에 추가한다. Target 없는 기존 workbook의 sheet/수치는 보존한다.

| Sheet | 범위·내용 |
| --- | --- |
| Resource Logistics | 서버 Target projection의 관련 계획공수·소계/고유총계·diagnostics, 선택/Project 참고·Capacity·M/M·partial/null·revision 설명 |
| Resource Entity Catalog | 전체 normalized Target/공정 occurrence/Process Type/WorkArea/Equipment/System 분류의 안정 ID·이름·code·active |
| Resource Entity Sources | 전체 Target/member 구성과 선택 T0 및 same-R Project 배정 Task 합집합의 binding/member provenance·legacy 직접 출처; `AssignmentScope` 관계의 별도 `assignmentId`·`demandScope=selected|same-R-project` 열 |
| Resource Project Assignments | 같은 R·기간의 Project 전체 원시 Assignment ID당1행, 선택 밖 원인 포함, raw M/D·M/M·null·Target ID |

`Resource Assignments`는 선택 A의 고유 Assignment당1행이다. 여러 Target/member/provenance 근거 행에 같은 Assignment가 나타나도 원시 공수를 다시 합산하지 않는다. 총계는 서버 Assignment union과 programmatic parity를 확인하며 표시 반올림 전에 raw 숫자를 기록한다. Resource Plan의 주/월 summary/cell selected/project는 동일 API raw 값이다. 관련 계획공수는 원가 배분이 아니며 수량/coverage/진척을 공수에 곱하지 않는다. Group/Target/Milestone Capacity 및 중첩 소계는 비가산, 고유 Capacity는 resource-day다. Target 미연결·WorkArea 미사용·project_common·legacy, M/M 기준 없음·부분합/미설정과 기준 revision을 숨기지 않는다.

Target-bearing Project의 plain 일정 export는 계속409 `TASK_TARGET_EXPORT_UNSUPPORTED`다. 명시 Resource 보고서 opt-in은 위 구성/분석 근거를 append해 허용하며 전체 binding/Project 무손실 round-trip 형식이라고 안내하지 않는다. current에서는 Task 근거도 선택 T0/same-R 배정 관련 집합이며 모든 Project Task binding의 완전한 백업이 아니다. JSON Import/Export 손실 방지·Copy/Template 기존 계약은 유지한다.

Target label 등 사용자 문자열은 검증된 inlineStr/XML escape로 기록하고 formula cell/매크로/추가 외부 관계를 만들지 않는다. 같은 read transaction의 Target/master fingerprint가 바뀌면 export412로 전체 실패한다. Origin/strong If-Match·readonly/no session·no-store/nosniff, 본문8KiB, 기간366일/JSON2MiB, Target source/projection 예산 및 기존 sheet50000행/전체150000행/1000000cell/XML32MiB/ZIP16MiB 상한을 유지한다. 절삭된 파일을 완전한 총계로 반환하지 않는다. 실제 raw workbook assertions/성능·미검증은 [#622 Work Packet](exec-plans/active/ISSUE_622.md)에 기록한다. Windows Excel/VBA/DRM에서 실제 파일 열기는 별도 NOT TESTED다.

SVG/PNG Gantt 내보내기 계약은 [IMAGE_EXPORT.md](IMAGE_EXPORT.md)를 따른다. 이 문서의 Excel workbook, 관계 포함/제외 및 물류 구성 보고서 옵션은 유지한다.

## Issue #464 — Milestone 소속과 같은 스냅샷 보고

초기 #460의 Membership 전체 차단을 보존 출력으로 대체한다. production route는 `ProjectExportSnapshotService`의 하나의 SQLite deferred read transaction과 한 번의 clock 조회에서 canonical Project snapshot, #463 `MilestoneDashboardDto`, 선택적 Resource workload를 가져온다. Project revision과 Catalog revision이 다르면 412로 실패한다. 이 보고용 조회는 Project·Task·Link·Membership·Assignment를 변경하지 않는다.

Milestone 또는 명시/유효 Membership이 있는 snapshot에 Stage DTO가 없으면 전체 export를 실패한다. handler는 `500 CONFIGURATION_ERROR`, 직접 builder는 `EXPORT_UNSUPPORTED`를 반환한다. builder는 Project public ID/revision, 선택 Resource workload의 Catalog revision, 전체 Milestone/ordinary Task ID 집합, canonical Stage Gate 및 기본 전체 범위를 확인한다. 운영 경로는 같은 read transaction에서 현재 Catalog revision도 검증한다. DTO가 없는 기존 무단계 fixture는 기존 시트 구성을 유지한다.

`Tasks`는 기존 열과 선택적 Dependency 열 뒤에 Task ID, 부모 external ID, 요청 시작일, leaf 상태/Baseline, 명시 단계 ID/external ID, 유효 단계 ID/external ID 및 상속 출처 ID/external ID를 추가한다. 유효·상속 값은 파생 표시이며 명시 연결로 평탄화하지 않는다. Summary의 leaf Baseline 열은 공란이다. Membership은 `includeDependencies=false`에서도 항상 출력한다.

새 `Milestone Stages` 시트는 production bundle의 #463 DTO를 그대로 표현한다. 전체 E(M)/P(M)의 Ready·blocked·manual·완료 불일치·구성원 상태·기간합/가중진척합과 위험 Task/날짜, KPI 분자·분모·퍼센트 및 ID 집합을 보존한다. 공수는 서버 기본 전체 F의 raw M/D·M/M, Grand Total, 모든 단계 bucket과 미지정 bucket, 역할별 값·assignment ID·투입률 미설정 ID/수 및 assignment별 상세다. Excel 전용 집계 알고리즘이나 반올림 Ready 판정은 없다. 날짜/검색/Resource 등 현재 Dashboard 화면 조건은 Excel에 전달하지 않는다.

metadata는 Project/Catalog revision, calculatedAt, Asia/Seoul, asOfDate, horizonDays=14, 실제 workload from/to, normalized default filters, MD/M 환산값과 query/environment/unset 출처, 전체 Gate와 F 공수의 계산 범위를 포함한다. null denominator·manual Ready·미설정 M/M는 공란과 안내로 표시하고 0으로 대체하지 않는다. 기존 Resource Effort 시트의 네 자리 반올림/조회 기간은 별도 기존 정책이며 단계 시트의 raw 숫자와 구분한다.

ID 목록은 셀 하나에 이어 붙이거나 자르지 않고 분류·단계·역할·ID별 행으로 출력한다. 단계 시트는 header/metadata/detail을 포함해 50,000행까지 허용한다. 기존 32,767 code point 셀 한도와 Gantt Task/timeline 한도를 유지하며 초과는 전체 `EXPORT_LIMIT_EXCEEDED`다. 새 문자열은 XML escape된 `inlineStr`로 기록하고 `=`, `+`, `-`, `@`, 한글·Unicode·CRLF를 원문 그대로 보존한다. 기존 Logistics/Resource Effort의 apostrophe prefix 정책은 유지한다.

Excel은 보고용 파일이다. 일정·단계 authoritative 재가져오기에는 JSON 1.1을 사용하며 Resource/Logistics가 포함된 전체 운영 백업이라고 안내하지 않는다. 기존 단계/legacy 출력에는 새 Project direct hyperlink를 추가하지 않는다. #529 opt-in Resource Report의 단일 검증 링크 예외는 아래 계약을 따른다. 실제 Windows Excel/VBA/DRM 파일 열기·표시 검증은 NOT TESTED다.

## 1. 상태

Issue #28에서 구현된 프로젝트 Excel 내보내기의 **현재 구현 계약**을 정의한다. 이 문서는 `docs/IMPORT_EXPORT.md`의 과거 Excel Export Phase 1 계획 중 실제 구현과 충돌하는 부분보다 우선한다.

- 최초 구현 버전: `v0.13.0`; 단계 보존 확장: `v0.89.0`
- API: `POST /api/projects/{publicId}/exports/excel`
- 결과 형식: `.xlsx`
- 생성 위치: Backend Node runtime
- 외부 Excel SaaS, SVAR PRO export API, ExcelJS를 사용하지 않는다.
- Node 표준 `zlib`과 내부 OOXML/ZIP writer로 workbook을 생성한다.

## 2. 사용자 흐름

프로젝트 화면의 **내보내기** 버튼을 눌러 공통 대화상자에서 `Excel (.xlsx)` 형식을 선택하면 작업 관계 처리 방식 및 물류 구성 보고서 포함 여부를 선택한다.

1. `관계 포함`
2. `관계 제외`
3. `물류 구성 보고서 포함` (체크박스, 기본 체크)
4. `취소`

취소는 export 요청을 전송하지 않는다.

내보내기 직전에 최신 Project snapshot을 조회하여 revision을 확보하고, export POST 요청에는 strong `If-Match`를 전달한다. 요청 처리 중 revision이 바뀌면 `412 Precondition Failed`로 실패하며 사용자가 다시 실행해야 한다.

## 3. Request contract

```json
{
  "includeDependencies": true,
  "includeLogistics": true,
  "scope": "project",
  "scale": "day",
  "hierarchyDisplay": "expanded",
  "layout": {
    "columns": [
      { "id": "text", "widthPx": 224 },
      { "id": "projectStart", "widthPx": 128 },
      { "id": "projectDuration", "widthPx": 84 }
    ]
  }
}
```

`includeLogistics`는 선택 필드(boolean)이며 기본값은 false다. true로 지정하고 프로젝트에 물류 데이터가 존재할 경우 `Logistics` 보고용 시트가 추가된다.
`scope`, `scale`, `hierarchyDisplay`는 현재 각각 `project`, `day`, `expanded`만 허용한다. Grid column ID는 `text`, `externalId`, `projectStart`, `projectDuration`만 허용하며 duplicate column은 거부한다.

## 4. Workbook 구조

첫 sheet는 `Gantt`이며 활성 sheet다.

- `Gantt`: 좌측 Grid + 우측 일 단위 timeline을 동일 작업 행으로 표현
- `Tasks`: 작업의 구조화된 원본/계산 값
- `Project`: 프로젝트 metadata, revision, timezone, holiday, export 정책
- `Dependencies`: `includeDependencies=true`일 때만 생성
- `Logistics`: `includeLogistics=true`이고 프로젝트에 물류 데이터가 존재할 때 생성 (Issue #189 LG-06)
- `Milestone Stages`: 같은 스냅샷 Stage DTO가 공급되면 기존 시트 뒤에 append; production route는 항상 공급

### Gantt

- parent-first WBS와 sibling order를 보존한다.
- Excel outline은 최대 8개 표시 수준을 사용한다.
- 시작/종료일은 Excel native date serial로 기록한다.
- 기간은 canonical working-day duration 숫자다.
- 진행률은 숫자 percentage다.
- 주말/Project holiday를 timeline에서 구분한다.
- task/summary/milestone을 구분해 표시한다.
- 관계 포함 시 FS/lag 0 link를 DrawingML connector로 표현한다.
- 월 헤더는 `YYYY-MM`을 유지하고, 주차 헤더는 ISO week 계산 결과의 **주차 번호만** 표시한다. 예: `2026-W39` 계산 결과는 `39`로 표시한다.
- 연말/연초 ISO week year 경계는 계산 key로 유지해 같은 ISO week를 동일 그룹으로 병합하며, 표시 label에서만 연도와 `W`를 제거한다.

### Tasks

기존 기본 열은 WBS, 작업명, 외부 ID, 유형, 시작, 종료, 근무일 기간, 진행률, 설명, URL이다. 관계 포함 시 predecessor/successor 관련 열을 추가한 뒤 #464의 보존 열을 append한다. 기존 열 순서와 날짜/계층 해석을 유지한다.

### Project

기존 metadata 행(프로젝트명·ID·revision·설명·시간대·작업 수·관계 포함과 선택적 관계 수) 및 휴일 표의 셀 위치는 유지한다. Issue #138의 Project 상태는 마지막 휴일 데이터 다음 행에 `프로젝트 상태`와 한국어 표시명(`예정`/`진행 중`/`완료`)으로 추가한다. 기존 Project는 migration 뒤 `진행 중`, 새 Project/복사본은 기본적으로 `예정`이 기록된다. 시트 dimension은 추가된 행까지 포함한다.

### Dependencies

관계 포함을 선택한 경우에만 relation ID, type, lag, predecessor와 successor의 WBS/name/external ID를 기록한다.

관계 제외를 선택하면 `Dependencies` sheet, 관계 전용 열, Drawing relationship을 생성하지 않는다. 관계를 제외하더라도 schedule을 재계산하지 않는다.

### Logistics

물류 구성 보고서 포함(`includeLogistics=true`)을 선택하고 프로젝트에 물류 데이터가 존재할 때 생성된다.

1. **안내 및 프로젝트/물류 구성 요약**:
   - `본 시트는 물류 구성 보고용 출력물이며, 전체 프로젝트 무손실 재가져오기(Import) 백업 파일이 아닙니다.` 안내 문구.
   - 프로젝트명, 프로젝트 ID, revision, 산출 기준일, 등록 공정 수, 등록 설비 수(총 수량), 등록 시스템 수, 태스크-물류 연결 수.
2. **공정 마스터 (Processes)**: 공정 코드, 공정명, 상위 공정 코드/명, 정렬 순서, 활성 상태, 공정 ID.
3. **설비 마스터 및 역할 (Equipment)**: 설비 코드, 설비명, 유형, 관리 단위, 수량, 소속 공정 코드, 담당 리소스 및 역할(주담당 표시), 제조사, 모델, 설명, 활성 상태, 설비 ID.
4. **물류 시스템 마스터 (Systems)**: 시스템 코드, 시스템명, 시스템 유형, 관리 범위, 담당 공정 목록, 담당 리소스 및 역할(주담당 표시), 공급사(Vendor), 설명, 활성 상태, 시스템 ID.
5. **태스크-물류 연결 (Task Logistics Links)**: 태스크 WBS, 태스크 명, 외부 ID, 대상 구분(설비/시스템), 대상 코드, 대상 명, 연결 범위(`self` 직접 연결 / `subtree` 하위 계층 포함 상속), 태스크 ID, 대상 ID.

보안 및 무결성을 위해 다음 원칙을 적용한다:
- 관리 code 및 public ID로 상호 관계를 검증할 수 있게 하고, 직접 연결과 파생 상속 범위를 구분한다.
- 내부 DB PK, password, session token은 일체 포함하지 않는다.
- 기존 Logistics 출력의 Excel Formula Injection 방지를 위해 `=`, `+`, `-`, `@`로 시작하는 사용자 텍스트 값은 `'` 접두사를 적용하여 안전하게 이스케이프한다.

## 5. 일정 및 관계 해석

- Task의 canonical `start`, inclusive `end`, working-day `duration`, `requestedStart` 의미를 유지한다.
- 현재 지원 relation contract는 `FS`, `lag=0`이다.
- 지원하지 않는 relation type/lag를 조용히 변환하지 않는다.
- collapsed UI 상태와 무관하게 Project 전체 task snapshot을 내보낸다.

## 6. 보안

Export는 읽기 작업이지만 POST body와 revision을 사용하므로 다음 보호를 적용한다.

- exact Origin 검증
- strong `If-Match` 검증
- Project canonical UUID 검증
- bounded JSON body
- `Cache-Control: no-store`
- `X-Content-Type-Options: nosniff`
- edit session은 요구하지 않는다.
- Project password/session secret, 내부 DB primary key를 workbook에 포함하지 않는다.
- 사용자 입력은 formula가 아니라 inline string cell로 기록한다.
- macro/ActiveX/OLE/external workbook relationship을 생성하지 않는다.

Route security inventory에서는 `origin-if-match-read`, `mutatesState: false`로 분류한다.

## 7. 한도

현재 server-side 한도는 다음과 같다.

| 항목 | 상한 |
|---|---:|
| Task | 5,000 |
| Dependency | 20,000 |
| Timeline span | 3,650일 |
| Task × timeline cell matrix | 1,000,000 |
| Excel cell text | 32,767 code points |
| Milestone Stages 시트 행 | 50,000 |

한도를 초과하면 부분 파일을 만들지 않고 `EXPORT_LIMIT_EXCEEDED`로 실패한다. 지원하지 않는 일정 구조는 `EXPORT_UNSUPPORTED`로 실패한다.

## 8. HTTP response

성공 시 MIME type은 다음과 같다.

```text
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

파일명은 다음 형태다.

```text
mastergantt-{publicId}-r{revision}.xlsx
```

## 9. 검증 상태

PR #55 최종 head `6d30120bbd8b075d7a1b90ed485fddffa3ebc5b7`, GitHub Actions CI Run #252에서 다음 gate가 PASS했다.

- release version consistency
- TypeScript / ESLint
- unit test / dependency audit
- Markdown / shell validation
- production build
- Chromium E2E 전체 suite
- Docker image policy / migration / readiness / SQLite restart persistence
- production HTTP/HTTPS cookie, auth, Origin/revision transport regression
- relocated Compose persistence

Windows Excel 2021과 조직 DRM 환경에서 실제 `.xlsx` 열기 및 DrawingML 렌더링 검증은 GitHub-hosted runner로 대체하지 않으며 별도 Environment-specific Validation 항목으로 유지한다.

## Issue #345: 미산정 Summary 행

빈 Summary와 빈 Summary만 중첩된 행을 WBS/유형/이름/outline 순서대로 유지한다. canonical null 날짜·기간·진척 셀은 공란이며 Excel serial 0 또는 0%/100%로 생성하지 않는다. Gantt timeline은 날짜 있는 행만으로 계산하고 미산정 Summary bar는 그리지 않는다. 전체가 미산정이면 날짜 열 집합은 비어도 작업 행은 남는다. 실제 Task/Milestone의 날짜/기간/진척 검증은 유지한다. 현재 workbook에 Project direct hyperlink를 생성했다고 주장하지 않는다.


## Issue #415 — 역할·개발자 계획 공수 견적

Excel 요청은 선택적으로 `includeResourceEffort: true`를 받을 수 있다. 생략 또는 false이면 기존 workbook 구조는 바뀌지 않는다. true이면 기존 Gantt/Tasks/Project/Dependencies/Logistics 시트 뒤에 다음 두 시트를 append한다. #464의 Milestone Stages 시트는 그 뒤에 위치한다.

- `Resource Effort Summary`: Project/Catalog revision, 조회 기간, `RESOURCE_MD_PER_MM`, 전체 및 Global Role별 M/D·M/M, 공수/Global Role 미설정 건수, 과투입 Resource 수, DEVELOPER 개인별 계획 공수를 제공한다.
- `Resource Effort Detail`: assignmentId 단위로 Task/WBS/상태/진행률/일정, Resource 식별자·코드·이름·Global Role 집합·개발자 등급, Group 목록, assignment 기간/투입률, canonical 유효 근무일, M/D·M/M, 지연/공수 설정 상태를 제공한다.

계산 권위는 #414 `resource-workload`와 동일한 서버 서비스다. Global Role subtotal은 복수 역할 Resource의 동일 assignment가 여러 분류에 포함될 수 있는 비가산 보기이며, subtotal 합으로 Grand Total을 계산하지 않는다. export handler는 Project snapshot과 workload의 `projectRevision`이 동일한 경우에만 workbook을 생성하고 다르면 412로 실패한다. 여러 Resource Group에 같은 Resource가 속해도 Detail은 `assignmentId` 기준 한 행만 생성하고 Group은 쉼표 목록으로 표시한다. `RESOURCE_MD_PER_MM`이 없으면 M/D는 유지하되 M/M은 `미설정`으로 표시하며 0으로 환산하지 않는다.

모든 사용자 문자열은 기존 formula injection/cell length 보호를 그대로 거치며 내부 DB PK, edit session/password/token은 내보내지 않는다. 실제 Excel 2021/DRM 호환성은 자동 OOXML parser 검증과 별개의 Environment-specific Validation으로 관리한다.

## Issue #464 Local Fast Feedback

`tests/server/projects/project-excel-stage.test.ts`는 실제 native SQLite에서 세 Milestone 병렬→합류, Summary 중첩 상속과 Task override, 개인 Resource와 두 Group, 미설정 투입률을 구성해 같은 read transaction/clock1회·source 불변을 검증한다. Dependency true/false의 Membership·leaf baseline·상태·Unicode 원문, Dashboard raw totals/null/KPI/ID, 1,000개 구성원 ID의 행별 보존과 텍스트/50,000행 초과 거부, readonly HTTP 200/no-store/ETag/filename·403/412/미설정500을 포함한다. 기존 Logistics/Resource Effort/Project status/ISO week 회귀도 실행한다. 최초 실패와 보완 후 결과는 Issue/PR 검증 근거에서 구분한다. Local PASS는 GitHub Actions quality/e2e/docker 또는 실제 Windows Excel 표시 PASS를 대체하지 않는다.

## Issue #491 Export 옵션 presentation

로컬 footer gap12px과390px action stack을 유지하며 Dependency/Logistics/Resource Effort choice는 기존 browser-native control과 연결 label을 사용한다. readonly 실제 Excel200 다운로드/PK 서명 및 이미지·JSON과 구분한 pending/412, local compact36px 입력의 KEEP 근거는 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)를 참조한다. workbook 수식 안전성·서버 공수 권위·M/D/M/M·Origin/If-Match·출력 범위/시트 계약은 변경하지 않았고 실제 Windows Excel/VBA/DRM 및 전체 workbook 회귀를 새 로컬 PASS로 주장하지 않는다.

Issue #491의 최신 검증 기준은 main `d8d0bb3bab5d13ca68a6b319e116dec4ca24d48d`/0.94.4이며 제품4/spec/helper byte를 유지한 after-current8case PASS다. 역사적0.94.3 증거와 최신 선택 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)에서 구분한다. 템플릿 instantiate는 실제 navigation·편집 상태·원본 불변을 확인했으며201은 서버 계약값으로 response.status 직접 검증이 아니다. 공식 원격 CI와 최신 독립 QA는 별도 판정 전까지 NOT TESTED다.

Issue #491의 두 번째 통합 최신 기준은 main `61a5f511d79e1f9429635bb0da35c0c02ee2163c`/0.95.1이다. 기존 #492 HoverTooltip 변경을 보존하고 동일 소비자 제품4/spec/helper로 새8case PASS를 확인했다. 이전0.94.3/0.94.4는 역사적 검증으로 보존하며 총10run61case(50PASS/11원래FAIL)와 최신 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)를 따른다. create/copy/instantiate201의 간접 근거와 직접 response.status 검증은 구분한다. 공식 CI와 최신 독립 검토는 별도다.

## Issue #529 Resource Dashboard/Plan 추가 보고서

선택 `resourceDashboard`는 [API strict union](API.md#issue-529-resource-보고서-excel-opt-in)을 사용한다. current는 실제 대상 report context/snapshot/입력 조건과 원래 exact binding을 보존한다. project는 실제 기간/asOf/M-D 환산값·출처를 유지하면서 분류·Task/WBS/M·검색·상태·exact 제한만 제거한다. 원래 drill 출처와 현재 대상 기준은 별도 metadata다. 새 범위는 추가 Resource 보고서에 적용하며 기존 Gantt/Tasks/Project/Stages/Resource Effort 범위와 계산은 유지한다.

| 추가 순서 | 시트 | 행 단위와 의미 |
| --- | --- | --- |
| 1 | Resource Report | 실제 기준/context/조건·revision·raw snapshot·환산 정책, 전체 A 및 개인/Group/Role 소계, T0 진단 |
| 2 | Resource Milestones | 개인×effective Milestone/미지정, 안정 ID·이름·nullable 예정일과 raw 요약 |
| 3 | Group Milestones | Group×Milestone/미지정, 복수 Group 비가산 소계 |
| 4 | Resource Plan | week/month·overall(all)/기간·전체/Group/개인/개인×M의 selected/project metrics |
| 5 | Resource Assignments | 선택 A의 고유 Assignment ID당 1행, Task 상태/진척·WBS 참조·개인·원래/교차 기간·투입률·근무일·raw MD/MM |
| 6 | Resource Quality | T0 개인 조건 전 미배정/Group-only/개인 미배정/미설정 Task 및 raw unset Assignment; 선택 A의 Milestone 미지정은 별도 grain |
| 7 | Resource Relations | Global Group/Role·Assignment Group/Role·WBS·Milestone metadata·조건·원래 exact scope 관계 |

Plan은 기존 period DTO의 label/year/ISO week/month/partial/from/to를 저장하며 all에는 해당 bucket metadata를 공란으로 둔다. 개인×M의 Capacity와 project 값은 parent Resource 참고이며 비가산이다. project 값이나 parent 과투입을 해당 M 자체 공수/초과로 귀속하지 않는다. 기간별 known MD 합과 전체 요약, selected A 고유 count/공수 및 개인/Group M partition을 검증한다. Group/Role 소계 합은 전체 A 합계로 재합산하지 않는다. 개인별 distinct Task 수 역시 공동담당 Task가 중복되므로 전체 Task 수로 더하지 않는다. 개인×M의 assignmentEffortAdditiveAcrossResources는 Assignment 공수 partition만 의미한다.

품질 raw unset Assignment는 조회 기간 밖이어도 원래 실효기간·overlapsReport=false·null effort로 남기며 선택 A 합계에 넣지 않는다. source exact는 다른 공동담당 Assignment로 확대하지 않는다. 공란(null), configured zero, empty zero, unset/partial state를 구별한다. MD/MM·투입률·진척·Load는 finite raw 숫자다. 0~100 값의 열에 단위를 표시하고 Excel percent style로 100배 변환하지 않는다.

새 문자열은 XML-escaped inlineStr 원문이고 =/+/-/@를 수식으로 바꾸거나 apostrophe를 더하지 않는다. 기존 Logistics/Resource Effort의 apostrophe 정책은 유지한다. opt-in Workbook 전체 typed 입력(snapshot/legacy workload/Stage/Resource bundle)의 XML 1.0 금지 제어 문자·U+FFFE/U+FFFF·unpaired surrogate는 치환/절삭 없이 EXPORT_UNSUPPORTED 전체 실패다. tab/LF/CR와 정상 supplementary Unicode는 보존한다.

신규 Resource Report의 Direct Project Link 1개만 external hyperlink relationship으로 허용한다. 기존 validated APP_BASE_URL parser로 생성한 `/projects/{publicId}`를 서버 전용 bundle로 전달한다. 사용자 URL·credential·query·fragment·secret은 허용하지 않으며 잘못된 설정은 전체 실패다. legacy opt-in 없는 Workbook에 새 관계를 추가하지 않는다.

기존 실제 body 8 KiB, 셀 32,767 code point와 기존 Task/timeline/Stage 예산은 유지한다. 신규 시트는 header/metadata 포함 각각 50,000행, 전체 신규 보고 150,000행·실제 1,000,000셀이다. 생성 중 실제 UTF-8 XML bytes를 선검증하고 opt-in Workbook 전체(기존+신규) XML/관계 32 MiB 및 최종 ZIP/response 16 MiB를 검사한다. 기존 Resource report/각 Plan 2 MiB와 계산 예산도 유지한다. 초과는 전체 422이며 일부 시트·행·ID·문자열을 잘라 파일을 성공시키지 않는다. 신규 예산은 opt-in 없는 legacy에는 적용하지 않는다.

실제 Windows Excel/VBA/DRM 열기·표시와 원격 CI는 로컬 ZIP/OOXML 검사로 대체하지 않는다. Excel은 보고용 파일이며 무손실 운영 백업/재가져오기 계약은 기존 JSON이다.

Resource toolbar 진입은 기존 단일 Export 대화상자의 Excel·보고서 포함·현재 조건 기본값을 사용한다. 일반 Export는 기존 기본값을 유지한다. 서버 409/412 뒤 옵션을 보존하고 동일 조회 증거의 즉시 재제출을 잠근다. 실제 새 ready 조회와 사용자 명시 확인이 필요하며 Project·방문·query·binding이 다른 조회의 receipt는 이전 방문의 숫자와 직접 비교하지 않는다. 대화상자는 실제 대상 조건과 원래 이동 출발 조건을 구분하고 Project 전체에서 제외되는 분류·Task/WBS/M·검색·상태·exact 조건을 안내한다. 상세 stale도 생성 금지에 포함하며 재조회는 기존 Resource stale 해제 경로를 사용한다.

Export와 workspace 복귀의 Gantt 상태 보존은 대기 중 사용자 wheel/pointer/keydown 입력을 우선한다. Core와 native DOM 양쪽 복원을 취소하고 현재 사용자 위치를 보존하며, source·instance·동기화·조건·화면 geometry가 달라진 과거 복원은 적용하지 않는다. 관련 검증은 [TEST_PLAN의 PRE_QA REWORK](TEST_PLAN.md#issue-529-pre_qa-사용자-입력-취소-rework) 근거를 따른다.

### Issue #529 — Resource Quality의 원래 기간과 교차 기간 구분

- `Resource Quality`의 `originalFrom/originalTo`는 `raw Assignment` 및 `selected Assignment`(Milestone 미지정 포함) 모두 원래 **실효 배정 시작/종료일**을 의미한다. 원본 Assignment 날짜가 있으면 우선하고 없으면 canonical Task 시작/종료일을 사용한다.
- `Resource Assignments` 시트의 `overlapFrom/overlapTo`는 조회 `from/to`에 잘린 기간이다. 원래 기간이 보고기간 밖으로 이어져도 `Resource Quality`를 교차기간으로 잘못 표기하지 않는다. 두 시트의 raw/selected grain·null 공수 계약과 기존 Export 구조는 그대로 유지한다.



### Issue #495 — 사용자 용어와 Excel 호환 열 구분

화면·안내·설명 문서에서 엔터티 명칭은 **Milestone**을 사용한다. 기존 Excel 파일의 `Tasks` 시트 내 `명시 단계 ID`, `유효 단계 ID(파생)` 등 기계적으로 소비될 수 있는 기존 열 헤더와 시트 식별자는 이 용어 정합화에서 변경하지 않는다. 출력 schema/header 변경은 별도 versioning·하위 호환 검토가 필요하며, Milestone Membership의 저장/산출 의미는 기존과 같다.

## Issue #530 공통 원장과 실제 파일 정합성

통합 회귀는 실제 native SQLite HTTP handler와 Next HTTP의 Export 응답 ZIP을 풀어7개 Resource 시트의 OOXML을 검사한다. 동일 Assignment ID별 raw 계획값2.5/5/3/1/null과 unknown 공란, 전체11.5 M/D, 개인·Group×Milestone partition, Plan selected/project 숫자와 report의 기간/asOf/환산/revision/Calendar/snapshot metadata를 비교한다. Group 소계17은 중첩 분류 결과이며 전체11.5로 대체하지 않는다. null 공란과 numeric0을 합계 표시만으로 판정하지 않는다.

readonly Export, exact Origin·strong `If-Match`, stale 전체 실패, ID·scope 보존과 credential 없는 단일 서버 생성 Project hyperlink를 함께 확인한다. 시트 숫자는 report와 같은 raw 값을 유지하고 KPI와 Plan 사이의 부동소수 연산 순서 차이만 기존 정밀도 허용범위에서 비교한다. 실제 Windows Excel/VBA/DRM에서 파일을 열고 표시하는 검증과 원격 CI는 로컬 OOXML 검사로 대체하지 않는다. 새 Export endpoint·시트·예산이나 재가져오기 계약을 추가하지 않는다.

## Issue #617 — Task Target binding을 포함한 일정 Export

현행 일정 Excel은 Task Target binding/선택 구성원/coverage의 왕복 형식이 아니다. binding이 있는 Project의 Resource 보고서 opt-in 없는 일정 Excel은 `409 TASK_TARGET_EXPORT_UNSUPPORTED`로 거부한다. #622의 Resource 보고서 opt-in은 명시 current/project 분석·Target graph/provenance 근거를 별도 append해 허용하며, 전체 복원/왕복 형식이라고 안내하지 않는다. binding을 보존하려면 Project Copy 또는 Template logistics schemaVersion 3을 사용한다. 별도 Resource 보고서 및 이미지/SVG 출력은 전체 복원 포맷이 아니며 이 일정 Excel 보호 경로를 사용하지 않는다. 전체 JSON/Excel 포맷 확장은 #379 및 후속 보고서 범위에서 별도 검증한다.

## Issue #620 — R2 snapshot identity와 Target Excel 경계

기존 Resource Excel의 source/report 재검증은 R2 공통 reader의 Target/member/binding·Project 공정 매핑·관련 master 이름/active fingerprint를 포함한다. 기존 Project revision이 같아도 참조 변경 후 과거 descriptor는 공통 서비스에서409로 거부하며 공개 Excel API에서는 기존 `412 REVISION_MISMATCH`로 매핑한다. 구 report와 새 상세를 혼합하지 않는다. 실제 workbook 생성·시트·원시 Assignment·Calendar·예산은 유지한다.

R2 당시 Target 필터/`projectionOrder` current descriptor는 bound 여부와 관계없이400으로 거부했다. 현재 #622는 strict parser·same-binding/member·snapshot·원시 총계 검증을 갖춰 해당 조건을 지원한다. unknown descriptor/잘못된 조건은 계속400이며 일부 조건을 버린 export 성공을 반환하지 않는다. [API](API.md), [R2 원장](exec-plans/active/ISSUE_620.md)을 참조한다.
