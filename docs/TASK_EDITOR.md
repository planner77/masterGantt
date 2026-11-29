## Issue #927 — 표시 정책 적용

신규·수정·재사용은 [UX-13/14](UI_UX_GUIDELINES.md#ux-13-내부-식별자-기본-비노출)를 따른다. 동명은 업무 문맥 우선, 기술 ID는 요청형 원문 상세로 확인하며 기본 inline 예외는 Owner 승인/최소 범위/검증이 필요하다. 이 문서의 과거 ID 병기 표현은 자동 예외가 아니다. 원본 ID·검색·정확 선택/저장·삭제·권한/revision 및 명시44px 편집 계약을 보존한다. #927은 일정 자체 개편을 포함하지 않는다.

## Issue #925 — Task 연결 유지 (2026-11-28)

Task/Summary 설비·물류 시스템 직접 연결, self/subtree, 직접/상속·Target archive 출처를 유지한다. 폐기는 설비↔시스템 제어와 시스템↔시스템 조율에만 적용하며 Task systemLinks는 제거하지 않는다. #921/#923 Issue 관련 설비·유형/UUID 선택·Markdown·도움말·#892 번역 관리를 유지한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #923 — 공통 Description 서식과 로컬 도움말

Task/Summary/Milestone과 Project Issue가 같은 제목 scale·목록 marker·안전 읽기 renderer를 사용한다. 원문 모드 바로 오른쪽 문법 도움말은 두 모드에서 열며 ko/en/vi·native Task dialog top layer·Escape/focus 복원·viewport 내부 scroll을 제공한다. 예제는 초안/selection/undo·원문·resize를 초기화하거나 저장하지 않는다. 기존 표/코드·Tab 폼 이동·plain 명시 변환·권한/원문 제한과 Task→Issue handoff는 동일하다. [상세 실행/미검증](exec-plans/active/ISSUE_923.md).

## Issue #891 — 편집 도구 안내와 세로 크기

Task/Summary/Milestone의 공통 Markdown 편집 도구는 hover와 keyboard focus에 기능명·실제 단축키를 표시한다. 단축키가 없는 도구도 현재 언어로 안내한다. 시각적/원문 편집의 내용 영역은 우측 하단에서 세로로 조절하며 폭은 유지한다. 편집창 전체 기본 높이는 기존 실제 열림 높이의1.5배를 목표로 하되 현재 화면의 안전 상한을 우선한다. 상단 제목·탭·하단 저장/취소와 본문 스크롤을 분리하고 legacy plain·readonly·저장·revision/dirty/stale 계약은 유지한다. [설계·실측/검증 범위](exec-plans/active/ISSUE_891.md).

## Issue #899 — 조회 Grid의 선택과 Editor 진입 분리

Resource/설비 Grid 일반 클릭은 선택/Chart 시작점 탐색이며 Editor를 자동으로 열지 않는다. 더블클릭·명시 `작업 정보 열기` 버튼 Enter/Space/터치·기존 Chart Bar는 동일 canonical Task Editor를 사용한다. Group 행은 expand/collapse만 한다. 권한/초안/취소는 기존 단일 Editor 계약을 유지한다.

종료 시 실제 select/info/Bar trigger가 같은 유효 rowKey·canonical Task에 남아 있으면 우선 복원한다. DOM 교체 시 같은 역할의 버튼→안전한 현재 행/root fallback을 사용하며 새 입력·source 재수신 이후 오래된 focus 작업을 적용하지 않는다. 기존 가상행 End/Home/Arrow 정보 버튼 이동도 유지한다. 상세 [Work Packet](exec-plans/active/ISSUE_898.md), 최초 실패 [보존 원장](ISSUE_898_899_FAILURE_ANALYSIS.md).

## Issue #885 — Task/Summary/Milestone Description Markdown (2026-11-07)

기존 Description은 `plain`으로 읽으며 다른 입력을 수정해도 서식이 바뀌지 않는다. **Markdown 편집으로 전환**을 직접 선택하면 안전 이스케이프 후 MDXEditor 시각적 편집이 열리고, 툴바 **Source mode**에서 원문을 입력한다. 저장 시 `description` 원문과 `descriptionFormat: "markdown"`을 함께 PATCH한다. Task 편집 잠금/readonly/stale/unsaved 취소 확인, 일정 계산, 프로젝트 revision/리소스 변경 잠금은 이전과 동일하다. 최대 10,000 Unicode 문자, 이미지·HTML 실행 불가, CodeFence·표·체크리스트·링크는 안전한 AST 렌더러로만 보여 준다.

시각적 편집기의 일반 본문에서 Tab/Shift+Tab은 다음/이전 폼 제어로 이동한다. 본문을 열거나 다른 필드만 수정할 때 URL을 자동 링크 문법으로 다시 쓰지 않으며, 링크 작성은 툴바로 명시한다. 읽기 화면의 안전한 HTTP(S) 링크 표시는 유지한다. Summary의 본문/형식도 저장할 수 있지만 파생 일정·진척·Baseline 직접 수정은 계속 잠긴다.

---

## Issue #553 — 운영 marker OFF와 Milestone 편집 경로 (2026-10-25)

Milestone은 native WBS Grid 행/inline 편집에 존재하지 않는다. 독립 Dashboard 관리/소속 Task에서 **같은 canonical Editor**로 상세·관계·완료/재개를 수행하며 readiness, 전체 소속·완료 잠금·If-Match·readonly와 origin/revision 정책은 동일하다. Export는 현재 화면 모양과 원본 데이터 출력이 다를 수 있다. [사용자 가이드](MILESTONE_USER_GUIDE.md) / [#553 추적표](MILESTONE_TIMELINE_TRACEABILITY.md).

## Issue #854 — Task Editor에서 프로젝트 Issue 등록

공통 Task Editor의 **작업 정보** footer에 읽기 전용 모드에서도 `Issue 등록`을 제공한다. Task 초안이 dirty/awaiting/pending/stale면 해당 이동 명령을 잠그고 미저장 값을 자동 폐기하지 않는다. 정상이면 현재 Task의 canonical taskId와 이름을 Project Workspace의 기존 Issue 등록 폼에 초깃값으로 전달한다. `관련 Task`는 연결 해제·다른 Task 검색·수동 자유 텍스트로 언제든 바꿀 수 있으며, Task PATCH·resource assignment·Gantt 원본 수정 없이 Issue POST만 수행한다.

두 modal을 동시에 쌓지 않는다. 원래 Task Editor native dialog를 닫고 Issue 등록 작업면의 기존 form을 열며 등록·취소 후 Task Editor를 현재 canonical revision으로 재개한다. **#854 P1 교정**: 새 Issue 저장 후 GET의 비동기 처리 전/중에 handoff 소유권을 해제하면 다른 Task 편집을 시작한 사용자의 미저장 초안을 덮어쓰므로, GET 결과와 정확 작업/프로젝트/세대 확인이 끝날 때까지 다른 Editor·탭·Issue 입력을 잠근다. 지연 안내는 role=status로 표시하고 GET 실패 시 소유권을 해제하되 이전 Editor 자동 재개는 하지 않는다. Issue 저장 성공 뒤 원본 project snapshot 갱신이 실패했다면 자동으로 오래된 Task Editor를 열지 않고 안내한다. 390/768/1024/1440/1920px·readonly·dirty·focus/Escape·Task UUID/이름 스냅샷 회귀는 [#854 검증 매핑](exec-plans/active/ISSUE_854.md)을 따른다.

## Issue #792 F792-001 — Legacy scope PATCH 동안 Task Editor 전역 잠금

첫 PR #795의 P1 코드 리뷰는 legacy 직접 source PATCH의 로컬 `busy`가 상위 Task Editor 잠금에 반영되지 않아 사용자 Task 이름·Resource/직접 설비/System 초안과 탭 탐색을 새 `reload(true)`가 무확인 폐기할 수 있다는 위험을 지적했다. `LegacyBindingScopeEditor`가 **PATCH 시작 이전부터 응답 검증과 `onApplied()/canonical reload` 완료까지** `onPendingChange(true)`를 전파하며 finally에서 false로 해제한다. `TaskLogisticsLinkEditor`는 원래 직접 writer `saving`과 새 `legacyScopePending`의 논리합으로 기존 상위 `ProjectTaskEditor.locked`/잠금 상태를 유지한다.

쓰기 중에는 Task Editor의 이름/Resource·공정·직접 체크박스·저장·닫기 및 tab click/Arrow 키 전환을 차단하고, Escape가 pending 중 dialog를 닫지 못하도록 기존 top-layer 이벤트 가드를 그대로 사용한다. 실패·불확실한 응답은 저장 성공이 아니라 재확인 오류이며 다른 초안을 삭제하지 않는다. 잠금 해제는 재조회 완료 뒤 수행한다. 기존 탭/데이터 원본, Resource·WBS·일정/SVAR writer 계약 변화 없음. 기존 `tests/e2e/issue-726-task-logistics.spec.ts`에 실제 PATCH의 응답만 지연하는 시나리오/잠금 전후·DB Source 검증을 EXTEND했으나 최초 Full #3231.1의 Preflight 실패로 **NOT RUN**이다. [Issue 실패 원장](ISSUE_792_FAILURE_ANALYSIS.md), [Work Packet](exec-plans/active/ISSUE_792.md).

## Issue #792 — Summary의 기존 관계 적용 범위 변경

Task Editor의 `기존 연결 출처`에는 실제 Equipment/System와 원본 Task·상속·`whole/subset`·coverage/공정/WorkArea 문맥을 표시한다. **Summary에 직접 저장된 legacy binding**이 있는 경우만 `기존 관계 적용 범위 수정`을 활성화한다. 원본 관계 → `이 작업만(self)` 또는 `하위 작업 포함(subtree)` → `영향 미리보기` → `영향을 확인하고 적용` 순서이며, 변경되는 실제 Task ID 목록의 건수와 선택된 원본 구성원 수를 확인한다.

비활성 원본을 신규 자손으로 확대하거나 계획된 상속 경로 수의 한도를 초과하는 변경은 거부한다. 사용자 직접 Equipment/System 편집은 별도 초안이다. 그 초안이 dirty/pending, 편집 잠금, readonly 또는 오래된 revision이면 기존 범위 PATCH를 시작하지 않는다. 실패/서버 401/403/409/412/422/중복 응답은 저장 성공으로 표시하지 않고 재조회·재검토를 요구한다. 새로운 소속·coverage나 Target 자체를 생성하지 않고, 상속 출처를 자손의 직접 원본으로 수정하지 않는다. SVAR 일정 writer와 Task 날짜/Resource Assignment를 건드리지 않는다.

해당 UI는 native button/select를 쓰고 기존 CSS token/반응형 editor 내부에 위치한다. 키보드 Tab/Enter/Focus·Escape 처리, 390/768/1024/1440/1920px의 이름 overflow와 실제 브라우저 검증은 원격/수동 실증 전 NOT TESTED. [API](API.md#issue-792--레거시-summary-직접-관계-적용-범위-한정-편집), [AC](exec-plans/active/ISSUE_792.md).

## Issue #785 — 직접 연결과 기존 출처 읽기

물류 연결은 직접 공정/WorkArea와 Equipment/System을 사용한다. Target 펼침·선택·생성/구성 편집은 폐기한다. 기존 연결은 실물별로 원본 Task·self/subtree·전체/선택 구성·coverage를 표시하는 읽기 전용 출처로 제공한다. 직접 체크박스와 구분하여 기존 자료를 자동 직접 저장하거나 없어진 것으로 표시하지 않는다. 직접 관계 추가/편집은 기존 canonical writer를 사용한다.

같은 read snapshot의 revision과 물류 자료가 맞지 않으면 stale로 재조회하며 실패를 빈 연결로 저장하지 않는다. 레거시 출처 자체의 안전 편집은 후속 gate이며 현재 읽기 전용 한계를 명시한다. 기존 dirty/pending/401/403/409/412·서버 권한·정확 Task ID·Summary 범위·편집/취소/복귀는 유지한다. 아래 #726/#724의 Target 호환 펼침/관리 안내는 역사이며 현재 UI가 아니다. [#785 계약](exec-plans/active/ISSUE_785.md), [사용 방법](TARGET_RESOURCE_USER_GUIDE.md#같은-task에-직접-연결).

## Issue #762 — 직접 소속 WorkArea 선택

Task/Summary의 공정 선택은 공정0..N이며 WorkArea0개인 공정도 선택할 수 있다. 구역 선택은 직접 소속의 `(processId, workAreaId)` 또는 명시 legacy mapping 관계로 해석한다. occurrence가 없는 직접 구역에 현장 공정 연결을 요구하지 않는다. 서버가 같은 Project의 실제 owner·활성·공정 선택·self/subtree를 검증하며 UI 필터로 이를 대체하지 않는다.

공정/구역 등록만으로 Task·WBS·Target을 만들지 않고 기존 공정 미설정(null)과 명시0개를 구별한다. 설비의 주 관리 공정이나 연결 WorkArea/System/Target에서 Task 공정을 자동 지정하지 않는다. 동일 legacy 구역 ID의 복수 관계는 owner processId로 구별하며 기존 Summary 상속·다중 공정·원본 ID를 보존한다. dirty/stale/session/revision 오류 시 비민감 초안을 유지한다.

## Issue #726 — 직접 공정·구역·설비·시스템과 Target 호환

물류 연결 탭의 기본 흐름은 `직접 공정·작업 구역 → 직접 설비·물류 시스템 연결`이다. 기존 whole/subset·coverage 원본은 #785의 실물 출처 읽기로 유지하며 구 펼침 편집기는 폐기한다. Target0개여도 기존 Task에 설비/System을 직접 연결하며 Target나 구성 원본을 자동 생성·복제하지 않는다. 개인 배정은 기존 리소스 탭에서 관리한다.

직접 공정·WorkArea는 #725의 `GET/PUT .../process-context`와 catalog 조회를 재사용한다. Task 공정은 명시0..N이며 미설정 legacy null과 명시0개를 구분한다. 최초 조회/열기만으로 legacy를 명시0으로 전환하지 않고 `공정 0개로 명시 설정` 또는 실제 선택 후 별도 저장한다. WorkArea의 실제 소유 공정을 같은 요청에 선택하며 상위 공정 없이 구역을 저장하지 않는다. Summary의 각 공정·구역은 self/subtree를 명시하고 구역 subtree에는 소유 공정 subtree가 필요하다. 설비/System/Target 연결이 Task 공정을 자동 추가하지 않는다.

상위 Summary의 명시 subtree 출처는 읽기 전용으로 구별한다. 이 출처 목록은 #728의 전체 해석/집계 결과가 아니며 직접 선택을 채우거나 명시0을 덮어쓰지 않는다. 직접 설비/System의 기존 self/subtree·직접/상속 정보도 유지한다. MCS 연결은 관련 시스템 지정이며 공수 배분율이나 자동 controls/coordinates가 아니다.

공정·직접 물류·Target는 각각 별도 저장하며 한 영역에 초안이 있으면 다른 영역의 mutation을 잠근다. 새 공정 편집도 기존 parent dirty/pending·닫기/작업 이동의 폐기 확인·401·stale·최신 정보 다시 불러오기 계약을 공유한다. Project revision과 catalog revision을 별도로 검증하고 조회 실패를0개로 치환하지 않는다. 반복 Escape도 최상위 Task dialog의 keydown에서 기본 닫기를 막고 동일한 dirty/pending·폐기 확인 판단을 거친다. Nested dialog의 Escape를 가로채지 않는다. 직접 문맥과 설비/System은 기본 정보 form의2열 배치 대신 전용1열 내부 흐름을 사용한다. 저장은 기존 canonical 재조회 gateway로 반영하며 Gantt writer를 추가하지 않는다. [실행·검증](exec-plans/active/ISSUE_726.md).

직접 설비·System 연결은 현재 UI가 편집 상태여도 Task 연결 조회와 Project 물류 원본 조회의 서버 `permission`이 모두 `edit`일 때만 저장한다. 한쪽이 readonly이거나 권한 필드가 누락되면 기존 선택은 보여 주되 변경과 저장을 막고 최신 조회를 안내한다. 조회 성공/선택 복원과 서버 편집 허용은 별도 조건이며 권한을 추정하여 빈 연결을 전송하지 않는다.


## Issue #717 — 이름 우선 식별 정보

Task Editor·Milestone 소속·Target binding의 원문 ID는 접힌 식별 정보로 조회·복사한다. 관계 후보는 부모 이름·시작일, 필요 시 요청형 상세의 외부 ID 원문으로 동명을 확인하며 검색과 연결 body의 canonical ID는 유지한다. 상위 Task ID가 달라도 부모 표시명이 같으면 같은 표시 문맥으로 판정한다. Assignment의 이름 우선 표시와 Target provenance 원문 접근을 분리한다. readonly·dirty/stale·저장 단위·focus·revision 계약은 기존대로다.

## Issue #725 — 직접 공정·WorkArea API 인계 (#726 화면 비범위)

Task/Summary의 사용자 선택 공정0..N을 Target 없이 저장하는 `GET/PUT /api/projects/{publicId}/tasks/{taskId}/process-context`를 추가한다. 이번 변경은 공용 Task Editor의 선택 UI를 추가하지 않으며 #726이 이 API와 canonical `logistics.taskProcessContexts`를 소비한다. 기존 설비/System/Target 편집과 상속은 유지한다.

직접 `processLinks:[{processId,scope}]`와 `workAreaLinks:[{processId,workAreaId,scope}]`는 별도 컬렉션이다. `[]/[]`는 명시 공정0개, 조회의 `null/null`은 신규 문맥 미도입 legacy다. Equipment/System/WorkArea/Target를 선택하거나 그 소속을 바꿔도 Task 공정을 자동 추가·변경하지 않는다. 공통 System Task의 공정0개는 정상이다. 명시0을 조상/Target fallback 허가로 읽지 않는다.

Milestone의 nonempty 직접 문맥 저장은400 `PROCESS_CONTEXT_MILESTONE_FORBIDDEN`이며 기존 직접 공정을 남긴 Milestone 전환이나 subtree 연결을 남긴 Summary 해제는409 `PROCESS_CONTEXT_TYPE_CONFLICT`다. 먼저 직접 연결을 명시 해제하며 type 변경으로 관계를 조용히 지우지 않는다.

기본 self, Summary만 subtree를 명시한다. WorkArea는 실제 소유 공정을 직접 선택한 경우에만 허용하고 scope=subtree이면 공정도 subtree여야 한다. UI에서 구역을 고를 때 공정을 암묵 추가하지 않는다. 변경 권한·Origin·If-Match·catalog revision·원자 실패와 정확 DTO는 [API](API.md#issue-725--target-없는-공정workarea-직접-문맥)를 따른다. 직접/legacy/기준정보 출처의 공통 해석은 #728/#729이며 이번 화면 구현 완료로 표현하지 않는다.

## Issue #550 후속 — 명시 locate의 bounded focus 권한

`일정에서 보기`의 일반 trigger 복원 생략은 유지한다. 이번 요청의 Coordinator 좌표 SETTLED를 확인한 뒤 최대12RAF 동안 현재 가시 Grid 행에 focus를 인계하며, 정확한 intent/gesture/context·API·revision·projection이 유지될 때만 계속한다. 새 locate/사용자 입력/Editor/modal은 이전 인계를 영구 취소한다. 동일 좌표 입력과 짧게 열렸다 닫힌 modal도 예외가 아니다. 가상화 행 교체 후에는 현재 행을 다시 확인하고 실제 Grid viewport 밖의 DOM을 성공 근거로 사용하지 않는다.

좌표 SETTLED는 focus 완료 영수증이 아니며 실제 행 focus와 후속 유지 검증을 별도로 수행한다. 일반 닫기·Escape·취소, readonly·pending·초안·401/412 및 Dashboard fallback 계약은 그대로다. [Project UX](PROJECT_UX.md)와 [후속 검증](exec-plans/active/ISSUE_550.md)을 따른다.

# Issue #4 / #22 / #31 / #72 — 작업 메뉴와 Grid / Chart 작업 명령

## Issue #572 — Inline 이름의 확정 저장과 오류 복구

기존 Core 이름 input과 name-only PATCH를 유지한다. Enter·실제 Tab/Shift+Tab·pointer blur는 동일 session/request에서 저장을 한 번만 요청한다. 서버 응답의 taskId/revision/name 확인과 현재 canonical/Core/Grid 표시 확인을 분리하며 화면 확인 전에 inline 성공을 알리지 않는다. Task Editor 저장과 Grid 저장은 같은 서버 canonical snapshot을 사용한다. 이름 변경 때문에 Task 일정·Link·Resource 계획이나 Gantt instance·뷰포트를 재설정하지 않는다.

숫자처럼 보이는 `001`은 mounted input의 문자열 원문으로 저장하고 기존 trim·well-formed Unicode 1~200자 규칙을 사용한다. invalid input은 요청 없이 input·연결된 aria 오류를 유지한다. Escape는 저장하지 않으며 IME 조합 키를 앱 저장/취소로 소비하지 않는다. Tab/Shift+Tab은 Core의 다음 editor 열기 hotkey 전달만 막고 브라우저 기본 focus 이동을 유지하며 공통 blur 저장 gateway를 사용한다. 외부 대상 blur에서는 공개 Table focus-cell action으로 이전 셀의 Core focus 권한을 해제한 뒤 닫아 클릭 도착 focus를 유지한다. 늦은 성공·오류가 이미 이동한 focus를 가져오지 않는다.

저장 실패의 원문 draft는 메모리에 남고 같은 작업을 명시적으로 다시 편집할 때 복원한다. 401의 readonly, 412의 stale·명시 최신 조회 계약은 유지하며 실패 draft를 새 revision에 자동 전송하지 않는다. 조회 뒤 revision이 증가해도 conflict 초안은 이전 기준으로 재열어 보여 주며 저장을 차단한다. Escape로 이전 초안을 명시적으로 폐기한 뒤 현재 canonical 이름을 새로 편집할 수 있다. 성공 응답·현재 canonical·Core와 실제 셀 확인은 각각 별개이며 가상화된 셀이 없다는 이유로 DOM 문자열을 직접 고치지 않는다. 실제 OS IME와 합성 composition 검증, mock-backed reload와 실제 SQLite 영속성은 [검증 원장](exec-plans/active/ISSUE_572.md)에서 구분한다.

#552 Milestone WBS 분리 stack은 이 기준 main에 미통합이다. 이번 변경은 현재 main의 편집 범위를 유지하며 분리된 projection에 Milestone을 다시 주입하지 않는다. Dashboard canonical Editor 경로의 미통합 검증은 NOT TESTED다.

## Issue #571 — '일정에서 보기'의 viewport 소유권

소속 작업 등 Editor의 '일정에서 보기'는 Workspace 부모의 DOM scrollIntoView 복원 대신 Gantt Coordinator의 명시 Task reveal ingress로 연결한다. 새 이동은 대기 중인 peer/metadata 보존보다 우선하며 이후 metadata 저장도 이동한 현재 위치를 기준으로 한다. 명시 locate로 닫을 때는 일반 닫기의 이전 trigger focus 복원을 예약하지 않으며, Coordinator SETTLED 후 현재 연결되고 보이는 Grid 행에 preventScroll focus를 준다. Chart bar focus로 행 focus를 대체하지 않는다. 일반 취소·닫기의 기존 trigger focus 복원은 유지하고 다른 scope/빈 결과의 오래된 locate 요청을 재생하지 않는다. 날짜 없는 Summary는 현재 수평 위치를 보존하고 행만 이동한다. 날짜가 있는 Task는 실제 렌더 axis와 native capacity 안의 관측 좌표만 허용하며 범위 밖에서는 이동 성공을 주장하지 않는다. Editor 초안·저장·401/412/network 및 단일 Task 편집 권한 계약은 그대로다. [검증 범위](exec-plans/active/ISSUE_571.md)를 따른다.

## Issue #384 — Copy 선택 집합과 단일 편집 경계

Copy clipboard는 `{mode:"copy", taskIds, revision}`, Cut은 `{mode:"cut", taskId, revision}`이다. 신규 Copy는 taskIds를 보내고 서버는 legacy taskId XOR 호환을 제공한다. canonical root 순서·ancestor 제거는 메뉴/keyboard에 동일하다. Paste target 선택은 clipboard를 유지하고 Project·revision·filter/scope 변화는 stale clipboard를 폐기한다.

Edit/Delete/Cut/Move는 메뉴 또는 실제 focus target 하나다. 여러 선택으로 일괄 편집·삭제·이동을 활성화하지 않는다. Assignment 전체 거부, 내부 Dependency 복제·외부 관계 제외, 빈 Summary null과 copied Baseline null/원본 불변은 서버 계약이다. checkbox Ctrl/Cmd+C/V·ContextMenu/Shift+F10은 안전하게 행을 resolve한다. 다른 입력/inline/Task Editor/dialog/contenteditable 내부 shortcut은 유지한다. modifier 클릭은 이름 editor를 열지 않으며 일반 이름 클릭·double-click Editor·Grid DnD의 기존 경로를 보존한다.

## Issue #378 — Context Menu Copy/Paste 관계 경계

- 관계 endpoint인 Task도 Context Menu와 keyboard `Copy`는 허용한다. Copy는 원본 Task/Link를 변경하지 않는다.
- copy clipboard가 유효하면 linked Task를 anchor로 한 `Paste > Above/Below`를 허용한다.
- `Paste > As child`는 anchor가 linked leaf여서 Summary로 변환되어야 하는 경우 기존 관계 endpoint 보호 때문에 비활성/거부한다.
- Cut clipboard는 기존 linked hierarchy guard를 유지한다.
- Copy 성공 시 서버 canonical snapshot의 새 Task/Link를 같은 Gantt instance에 동기화하며 page reload/remount로 처리하지 않는다.
- relation line과 Task Editor 관계 탭은 새 Link ID와 새 endpoint를 canonical snapshot에서 읽는다.


## Issue #345 미산정 Summary 계약

빈 Summary 생성은 일정 도구 모음과 Context Add의 `요약 작업 추가`에서 이름·위치만 전송한다. 날짜 입력이나 임시 Task 삭제를 요구하지 않는다. 이름 수정은 기존 Grid inline 편집과 #461 작업 정보 저장이며 Summary의 일정 필드 직접 편집 권한은 확대하지 않는다. Summary 일정·진척·Baseline은 readonly 파생 값이며 시작·종료·기간·진척 미산정 값은 `—`로 표시하고 진척 slider의 가짜 0%를 표시하지 않는다.

마지막 child 삭제·이동 후 부모는 같은 ID/type의 Summary로 남는다. 자식 없는 Summary 자체 삭제는 기존 단일 작업 삭제이고, 자손 있는 Summary의 포함 삭제 확인은 유지한다. 아래 과거 빈 Summary/마지막 child 거부 설명은 이 현재 정책으로 대체하며 401/412/Dependency 제약과 canonical 복구 정책은 유지한다. Core adapter Renderer 좌표는 이름·일정 수정 payload에 역변환하지 않는다.

## 사용 방법과 범위

#724의 상위 `일정 / 대시보드 / 기준정보` 재배치 후에도 Task/Assignment/Relation Editor는 Workspace 공통 host에서 열린다. `대시보드 → Milestone`의 추가/소속 관리, `대시보드 → 리소스` 및 물류 관점의 정확 Task/Assignment 진입이 비활성 일정 panel의 `hidden`/`inert` 아래에 갇혀서는 안 된다. 종료 시 실제 출발 screenKey와 보이는 trigger/fallback으로 복귀하며 메뉴 전환 자체는 canonical write나 배정 복제를 만들지 않는다. 기존 보조 편집 경로는 #785로 폐기하며 실물 출처 읽기를 제공한다. readonly/dirty/pending/stale/401/412·정확 ID·revision 계약은 아래 기존 규칙을 유지한다. [현재 메뉴 이관표](PROJECT_UX.md#기존-기능-이관표와-후속-통합-소유권)를 함께 따른다.

프로젝트 Grid의 작업 행 또는 Chart의 작업 막대를 우클릭하면 해당 작업의 **작업 메뉴**를 먼저 연다. 메뉴의 **작업 정보**를 선택해야 기존 작업 정보 대화상자가 열린다. 메뉴를 여는 것만으로 대화상자·저장·삭제가 실행되지 않는다. 선택된 행이나 작업명이 아니라 실제 taskId로 찾는다. Tab으로 작업 행/막대에 포커스를 옮긴 뒤 Shift+F10 또는 ContextMenu 키로 메뉴를 열고, 작업 정보 항목에서 Enter로 진입할 수 있다. Escape는 메뉴를 닫는다. Grid 헤더의 우클릭/Shift+F10은 기존 표시 열 메뉴를 유지하며 두 메뉴는 동시에 표시하지 않는다. 빈 Chart, 링크, 시간축과 입력 상자에는 작업 우클릭 처리를 적용하지 않는다.

일반 작업은 작업명·요청 시작일·기간(근무일)·요청 종료일과 0~100% 진행률 Slider, 여러 줄 Description, `http://`/`https://` URL을 입력하고 **저장**한다. 요청 종료일은 별도 저장 필드가 아니라 현재 Project Effective Calendar로 `requestedStart + duration`에서 도출하는 편집 초안이다. 사용자가 기간을 바꾸면 요청 종료일을 계산하고, 요청 종료일을 바꾸면 기간을 역산한다. 마지막 명시 입력이 기간인지 종료일인지 기억해 요청 시작일 변경 시 반대 필드를 재계산한다. 서버 확정 시작/종료일은 별도 secondary 정보로 표시하며 저장 시 서버가 최신 휴일/주말·WORKING/NON_WORKING 예외, 일정 모드와 Dependency를 다시 적용한다. Milestone 기간은 0이며 요청 종료일 양방향 편집을 적용하지 않는다. 요약 작업은 #493부터 이름·Description·URL·하위 작업 기본 Milestone을 편집하고 일정·진척·Baseline은 계속 읽기 전용이다. 편집 권한이 없으면 같은 정보창에 읽기 전용 사유를 표시하고 저장을 제공하지 않는다. 관계 endpoint인 leaf도 아래 #258 계약에 따라 편집한다. 작업 삭제는 #31의 별도 보호 흐름으로 제공한다. 작업 유형 변경, 관계/담당자 편집과 PRO 기능은 범위 밖이다.

취소/닫기/Escape는 미저장 변경이 있으면 먼저 버리기 확인을 요구한다. 편집기 하나가 열려 있는 동안 다른 작업으로 초안을 조용히 전환하지 않는다. 메뉴의 Escape는 원래 호출 대상으로 포커스를 복구한다. 편집기 종료 시 연결된 원래 대상이 없으면 해당 taskId의 현재 행이나 작업공간을 사용한다. 포커스 복구에는 preventScroll을 사용한다.

## 메뉴 항목 채택 정책

| 항목 | 정책 | 이유 |
| --- | --- | --- |
| 작업 정보 | 제공 | 기존 보호된 편집기에서 조회/편집 여부를 판단한다. 읽기 전용 프로젝트에도 정보 조회를 제공한다. |
| 작업 삭제 | 제공 (#31) | Edit·무연결 일정에서 실제 우클릭 taskId를 대상으로 한다. 자손이 있으면 범위 확인 후 `includeDescendants=true`로 원자 삭제한다. |
| Add / Cut / Copy / Paste | 제공 (#72) | Cut/Copy는 프로젝트 화면의 clipboard 상태만 갱신하고 Paste 시 서버의 원자 계층 명령을 호출한다. Add는 child/above/below 위치를 명시한다. |
| Convert / Move / Indent / Outdent | 제공 (#72) | 현재 canonical hierarchy에서 유효한 명령만 활성화하고 서버가 parent/sibling order와 Summary를 재계산한다. Link 포함 일정은 fail-closed하며 빈 Summary는 #345 현재 정책에 따라 유지한다. |

삭제 메뉴는 Readonly·mutation 진행 중이거나 **선택 Task/삭제 subtree가 Link endpoint를 포함하는 경우** 비활성화 또는 서버에서 거부한다. 프로젝트의 unrelated Link만으로는 선택 Task를 잠그지 않는다. 자손 없는 작업은 기존 단건 DELETE, 자손이 있는 작업은 작업명·자손 수·총 삭제 수를 보여주는 확인창을 거쳐 명시적 subtree DELETE를 사용한다. 취소/Escape/닫기는 DELETE 0회이며 확인 시점 revision이 바뀌면 412 후 최신 범위를 다시 확인한다.

메뉴는 우클릭 지점 근처에 fixed overlay로 표시하고 viewport 경계를 보정한다. 바깥 클릭, 다른 작업 우클릭, Escape, resize/scroll은 닫기 또는 대상 전환으로 처리한다. 기본 상세 편집기와 서버 권한/저장 제약은 메뉴와 별도로 유지한다.

## 저장과 오류 처리 계약

- 메뉴의 작업 정보 선택은 공개 SVAR `show-editor` action을 실행하고 `api.intercept`로 프로젝트 편집기에 연결한다. 기존 double-click/native show-editor 경로를 메뉴 클릭으로 대체하지 않는다. 초기화/해제 tag는 `project-task-editor`이며 native add/update 동기화 가드는 변경하지 않는다.
- `task-context-target.ts`만 SVAR의 행/막대 DOM 속성을 해석한다. `data-id` / `data-task-id`의 문자열 ID 접두사를 해석한 뒤 UUID와 현재 canonical task 목록 양쪽을 확인한다. 이름·선택·정렬 순번으로 fallback하지 않는다.
- `task-editor-model.ts`는 DTO와 해당 Project Calendar를 초안으로 복사하고 변경된 name/start/duration/progress/status/description/url/baseline/explicitMilestoneTaskId만 command로 만든다. Summary command는 name, description, url, explicitMilestoneTaskId만 허용하며 일정·진척·Baseline 필드는 계속 제외한다. 일반 Task의 `requestedEnd`는 UI-only 파생값이며 command whitelist에 포함하지 않는다. 시작일은 date-only 문자열이고 duration은 직접 입력·역산한 근무일이다. 기간 기준이면 `endFromStart`, 종료일 기준이면 `workingDaysBetween`을 기존 pure Scheduling Domain과 동일한 Effective Calendar로 사용한다. Auto 비근무 요청 시작일은 preview에서도 다음 근무일로 정규화하지만 서버가 최종 authority이며, Manual 비근무 시작일과 비근무 요청 종료일은 필드 오류로 저장을 막는다. Pointer resize의 달력 span 변환기를 통과시키지 않는다. name/progress-only PATCH는 start를 포함하지 않으므로 requestedStart를 보존한다.
- 기존 `ProjectReadonlyView.saveTask`가 credentials:same-origin, Content-Type과 If-Match를 포함해 동일 PATCH API를 호출한다. 편집기를 열었을 때의 revision을 명시적으로 전달한다. 서버 session/Origin/revision/스케줄러 계약을 유지하며, Issue #36의 Description/URL은 동일 PATCH 경로와 SQLite migration/canonical snapshot 계약으로 저장한다.
- 편집기 ref mutex와 기존 aggregate mutation mutex로 연속 클릭/Enter 중복 요청을 차단한다. 저장 중 입력/닫기를 막고, 성공한 canonical 응답만 Gantt와 열린 Editor base에 반영한다. 일반 저장은 닫고 Milestone의 명시 상태 변경은 Editor를 유지해 완료·재개 결과를 확인한다. 정상 처리에서는 문서 reload, loading 화면이나 Gantt key 변경이 없다.
- Editor의 400/409/422/5xx/network 오류는 입력을 보존하며 자동 재조회·재전송하지 않는다. 사용자가 최신 정보 조회와 재시도를 명시한다. Grid/native mutation의 기존 canonical recovery는 유지한다. 검증 오류를 수정하거나 사용자가 명시적으로 재시도할 수 있다.
- 401은 즉시 읽기 전용으로 바뀌고 초안을 보존한다. 412 또는 현재 revision과 opened revision이 다르면 저장을 막는다. **최신 정보 다시 불러오기 → 버리기 확인 → 최신 값 검토 → 재편집/저장**이 필요하다. 초안을 최신 revision으로 자동 덮어쓰기하지 않는다. 재조회가 실패하면 이전 초안과 충돌 잠금을 그대로 유지한다.
- 정보 재조회는 편집 권한을 새로 부여하지 않는다. 편집 권한은 기존 session 흐름으로만 확인한다.

## 구현 선택과 공식 참고

[사용자 지정 Willow 데모](https://docs.svar.dev/react/gantt/samples/#/editor/willow), [SVAR Context Menu demo](https://docs.svar.dev/react/gantt/samples/#/context-menu/willow), [공식 ContextMenu API](https://docs.svar.dev/react/gantt/helpers/context_menu/)를 참조한다. Issue #4의 직접 열기 계약은 Issue #22에서 **메뉴 → 작업 정보 → 기존 편집기**로 변경했다. 현재 PR은 프로젝트 전용 React 메뉴와 `task-context-menu.css`를 사용하고, 공개 [show-editor](https://docs.svar.dev/react/gantt/api/actions/show-editor/)와 [intercept](https://docs.svar.dev/react/gantt/api/methods/intercept/)로 기존 편집기에 연결한다. 새로운 패키지나 PRO 의존성을 추가하지 않는다.

프로젝트 편집기는 React/native dialog/CSS Module 기반이다. 기본 Editor의 즉시 로컬 update와 달력일 기간 의미가 프로젝트의 명시적 PATCH/근무일 계약과 다르므로 기존 프로젝트 편집기를 유지한다. 이 사유는 상세 편집기의 선택 이유이며, 공식 ContextMenu helper가 사용 불가능하다는 의미는 아니다. 지정 데모의 실제 화면 실측·pixel 비교와 helper 대비 접근성 적합성 판단은 자동 CI 결과와 별도로 검증해야 한다.

프런트는 서버/DB 모듈을 import하지 않는다. 요청 종료일의 **편집 미리보기**에는 기존 pure Scheduling Domain의 date-only/Working Calendar 함수를 재사용하며 별도 날짜 알고리즘을 만들지 않는다. 이 미리보기는 persisted schedule이 아니고 저장 payload의 canonical source는 계속 `requestedStart + duration`이다. 최종 `start/end` 계산과 Dependency/Manual conflict 판정은 서버가 담당한다. 관련 계약은 [Architecture](ARCHITECTURE.md), [API](API.md), [Scheduling](SCHEDULING_ENGINE.md), [Security](SECURITY.md), [원격 검증](REMOTE_VALIDATION.md)을 따른다.


## Issue #368 — 요청 종료일과 기간 양방향 편집

일반 Task의 일정 입력은 `요청 시작일 / 기간(근무일) / 요청 종료일` 3개를 한 의미 그룹으로 표시한다. 최초 기준은 기간이며, 사용자가 기간을 직접 바꾸면 요청 종료일을, 요청 종료일을 직접 바꾸면 기간을 즉시 계산한다. 이후 요청 시작일을 바꿀 때는 마지막 명시 입력 기준을 유지해 반대 필드만 갱신한다. 계산은 Project canonical snapshot의 Effective Calendar를 사용하고 양 끝 포함 근무일 규칙을 따른다.

`requestedEnd`는 UI draft에만 존재하며 DB/API DTO에 새 영속 필드를 추가하지 않는다. Task PATCH는 기존처럼 변경된 `start`(requestedStart 의미)와 `duration`만 전송하고 `end` 또는 `requestedEnd`를 독립 입력으로 보내지 않는다. 서버 확정 정보에는 저장된 요청 시작일, 적용 시작일, 확정 종료일을 분리해 보여 준다. Dependency로 실제 일정이 이동해도 사용자의 요청 의도와 server canonical result를 혼동하지 않는다.

Auto의 비근무 요청 시작일은 preview에서도 다음 Project 근무일로 보정하여 종료일/기간을 계산하고, Manual의 비근무 요청 시작일은 오류다. 요청 종료일은 Effective Calendar의 근무일이어야 하며 시작일보다 빠르거나 계산 기간이 1~10,000 범위를 벗어나면 해당 필드와 `aria-invalid/aria-describedby`로 연결해 저장을 막는다. 오류 초안은 유지한다. Summary readonly, Milestone `duration=0`, dirty/stale/revision/401/412, 관계 연결 Task의 dependency-aware 저장 계약은 변경하지 않는다.

## 검증 계획과 상태

2026-09-14 PR #26의 최초 CI [Run #55](https://github.com/planner77/masterGantt/actions/runs/34790707897)는 head `0adbccff88ddcd17e859c226d7803d410b845e7b`에서 quality와 docker는 PASS, e2e는 FAIL이었다. E2E 42개 중 12개가 메뉴 선택 없이 편집기를 기다리며 5초 timeout으로 실패했고 30개는 통과했다. 이는 편집 UI 흐름 변경에 따른 테스트 갱신 누락이다. timeout 연장·테스트 제외·게이트 완화로 해결하지 않는다.

후속 테스트 커밋 `461af0ccef377a7ed7ab828d13fe3dffc381e507`은 공통 `chooseTaskInformation` helper를 추가해 메뉴 표시, 메뉴 단계에서 편집기 부재, 실제 항목 클릭/Enter, 메뉴 종료와 단일 편집기 표시를 검증한다. Grid/Chart·Milestone·읽기 전용·실제 DB 저장·세 시간대 테스트 모두 같은 경로를 사용한다. 기존 저장/PATCH 횟수/권한/초안/오류 복구 검증을 유지하고 메뉴 자체의 부작용 및 두 viewport의 네 모서리 배치 검증을 추가했다.

| 계층 | 범위 | 파일 |
| --- | --- | --- |
| 단위 | 무변경/whitelist, 시작일·기간만 변경, normalized requestedStart 보존, Unicode/범위 검증, milestone/summary/권한/links, DOM ID 파싱 | tests/features/gantt/task-editor-model.test.ts |
| Browser + mock API | 메뉴→편집기, Grid/Chart 실제 타겟, 선택·정렬·접힘·헤더, 키보드/포커스/dirty 닫기, 한 편집기, 지연 및 중복 저장, 휴일 계산 반영, 422/500/network/401/412와 재조회 실패/명시적 재시도 | tests/e2e/project-task-editor.spec.ts |
| 메뉴 회귀 | Escape/ContextMenu/대상 전환, 두 메뉴의 상호 배제, 네 모서리·360px/1440px 경계, geometry/scroll/API identity, mutation/navigation 없음 | tests/e2e/project-task-editor.spec.ts |
| 공통 사용자 동작 | 실제 작업 정보 항목 클릭 또는 Enter 및 단계별 assertion | tests/e2e/helpers/task-context-menu.ts |
| Browser + 실제 SQLite API | 첫 child가 있는 실제 프로젝트에서 메뉴→편집 저장/재조회/reload, 부모 집계, 단일 PATCH, 정상 Gantt identity 유지, UTC/Seoul/New York date-only 표시 | tests/e2e/project-task-editor-persistence.spec.ts |
| 전체 회귀 | 기존 타입/lint/단위/통합/E2E/Docker gate | .github/workflows/ci.yml |

로컬 의존성 설치/브라우저 실행은 이번 실행 환경의 GitHub/npm DNS 해석 실패로 **BLOCKED**다. 수정 후 공식 판정은 [PR #26](https://github.com/planner77/masterGantt/pull/26)의 최종 head SHA와 CI run으로 확인한다. 문서를 커밋하는 시점에 진행 중인 run을 PASS로 미리 기록하지 않는다. 최초 실패 기록은 그대로 유지한다.

mock의 결과는 DB 영속성 증거가 아니며 실제 API 테스트와 구분한다. 네 모서리 검증은 실제 task 대상에 경계 좌표를 전달하는 synthetic event 기반 geometry 검사이며 실제 데모 화면 비교가 아니다. 실제 사용자 환경의 브라우저/스크린리더/Windows 및 지정 데모의 최종 수동 UX 비교는 별도 **NOT TESTED**로 남긴다.

## 남은 범위

PR #16의 초기 시간축 범위 확대 및 canonical sync 종료 시점 입력 잠금 P2 관측은 별도 검토 대상이다. 이번 편집기 저장 결과가 초기 시간축 밖이면 해당 기존 제약의 영향을 받을 수 있다. #8 HTTP production 지원, #9/#10/#11 UI 변경, 릴리스 #17은 이슈 #4의 구현 범위가 아니다. 이 기능 PR 생성과 CI 성공은 main 병합, 정식 이미지 릴리스 또는 운영 배포를 의미하지 않는다.

## Issue #72 계층 메뉴 계약

편집 권한이 있고 다른 mutation이 진행 중이지 않으면 메뉴는 SVAR Willow의 기본 작업 흐름에 맞춰 **Add → Convert to → Edit → Cut/Copy/Paste → Move → Indent/Outdent → Delete** 순서를 제공한다. **Edit과 Copy는 관계가 연결된 Task도 허용**한다. Copy clipboard의 Paste Above/Below도 linked anchor에서 허용하되, Copy 집합 내부 Dependency만 새 endpoint로 복제한다(#378). Add·Convert·Cut·Move·Indent/Outdent·Delete 등 관계 의미를 바꿀 수 있는 구조 명령은 연결 endpoint에서 기존 guard로 비활성화하고, Paste As child가 linked leaf anchor의 Summary 전환을 요구하는 경우도 차단한다. Readonly에서는 정보 조회(Edit)만 실제 동작하며 mutation 항목은 비활성화한다.

Cut은 선택 Task를 즉시 삭제하거나 이동하지 않는다. Copy와 함께 현재 Project revision을 포함한 client clipboard만 만든다. Paste는 `POST /api/projects/{publicId}/task-commands`를 호출하며 Cut은 `reparent`, Copy는 `copy` 명령으로 변환한다. 성공 응답의 canonical snapshot만 동일 Gantt instance에 동기화하고 revision 변경 시 기존 clipboard는 폐기한다. Canonical snapshot의 parent/sibling 구조 변경은 SVAR의 공개 `move-task` action으로 반영하고, 일반 `update-task`에 parent를 직접 덮어쓰지 않는다. 이 규칙은 hierarchy 변경 뒤 recovery remount 없이 동일 Gantt instance를 유지하기 위한 회귀 계약이다. Ctrl/Cmd+X/C/V, Delete/Backspace/Ctrl+D는 input/textarea/dialog/contenteditable 밖의 실제 Task target에서만 동작한다.

Leaf→Summary의 명시적인 Convert 명령 확대는 #345 범위 밖이므로 직접 변환 항목은 비활성화한다. 이는 빈 Summary 자체의 생성·영속화 금지라는 의미가 아니다. Task↔Milestone은 자식이 없는 Leaf에서만 허용한다. Task를 child parent로 사용하는 Add/Indent/Paste는 기존 first-child 정책과 동일하게 해당 Task를 transaction 안에서 Summary로 전환한다. subtree Copy에 Resource Assignment가 존재하면 조용히 누락하지 않고 현재 단계에서는 `TASK_COPY_ASSIGNMENTS_UNSUPPORTED`로 거부한다.


## Issue #74 — 탭 기반 Task Editor UX

기존 서버 권위 저장·revision·권한 계약은 유지하면서 정보 구조만 재설계한다. Task/Summary Editor는 **작업 정보 / 리소스 / 관계 / 물류 연결** 4개 탭, Milestone은 두 번째 **소속 작업 N**을 포함한 5개 탭을 사용하며 최초 진입은 작업 정보다. 탭 전환은 mutation을 발생시키지 않고 패널 상태를 DOM에 유지해 작업 초안과 리소스 입력 상태를 보존한다.

- Desktop modal은 최대 70rem 범위에서 가용 폭을 사용하고 Header/Tab/Footer는 고정된 구조로 유지한다. 스크롤은 active tab body에서만 발생한다.
- 작업 정보 탭은 작업명, 일정 필드, 진행률, Description, URL을 우선 배치하고 서버 확정 정보는 secondary metadata 영역으로 분리한다.
- 리소스 탭은 검색·유형·할당됨 필터와 선택 우선 정렬을 제공한다. Resource/Group 유형과 active 상태를 text/badge로 함께 표시하며 색상만으로 상태를 전달하지 않는다.
- 관계 탭은 wide 화면에서 선행/후행 2열, narrow 화면에서 1열로 표시한다. #377부터 편집 권한이 있는 일반 Task/Milestone은 기존 Relation Editor를 통해 관계 추가·편집·삭제를 수행하며 readonly는 조회만 유지한다.
- Footer의 최신 정보 재조회는 좌측 tertiary 성격, 취소/저장은 우측 action group이며 저장만 primary다. stale/revision conflict 시 기존처럼 저장을 차단한다.
- 탭은 WAI-ARIA `tablist/tab/tabpanel` 역할과 Arrow Left/Right, Home/End 이동을 지원한다. Escape/dirty confirmation/focus restore 계약은 기존 편집기 흐름을 유지한다.
- Task 저장과 Assignment 저장은 원자적으로 통합하지 않는다. Task draft가 dirty/stale이면 Assignment 편집을 잠그고 저장 범위를 화면에서 설명한다.

검증은 `task-editor-view-model.test.ts`의 keyboard navigation 단위 테스트와 `project-task-editor.spec.ts`의 탭 전환·초안 보존·반응형 overflow 회귀를 포함하며, 전체 공식 판정은 PR GitHub Actions quality/e2e/docker를 따른다.


## Issue #80 — 관계 표시 회귀 수정

Task Editor의 관계 탭은 상위 Project 화면이 이미 사용 중인 canonical `tasks + links + revision` snapshot을 사용한다. 관계 표시만을 위한 pathname 재파싱과 별도 Project GET은 수행하지 않는다.

- Grid 더블클릭, Chart 더블클릭, Context Menu → Edit은 모두 동일 `ProjectTaskEditor`와 동일 canonical 관계 모델을 사용한다.
- A → B 관계에서 A에는 B가 후행 작업, B에는 A가 선행 작업으로 표시된다.
- 상대 작업명, externalId, relation type, lag를 표시하고 복수 관계를 누락하지 않는다.
- Readonly 상태에서도 관계 조회는 가능하며 저장 버튼 제공 여부와 관계 조회 가능 여부를 분리한다.
- Editor open만으로 Project mutation 또는 추가 Project snapshot GET을 만들지 않는다.
- Project revision이 Editor session revision과 달라지면 기존 stale 보호 및 명시적 reload 흐름을 사용한다.


## Issue #96 — 입력 폭·간격·배치 밀도 최적화

Issue #74에서 시작된 탭 기반 body-only scroll, 고정 Footer 구조와 모든 저장/권한 계약은 유지하고 presentation density만 조정한다.

- Desktop 작업 정보 탭은 content-aware 2열 grid를 사용한다. 작업명·일정·Description·URL은 주 content 폭을 사용하고 진행률은 보조 열에서 최대 24rem 범위로 제한한다.
- 일정은 요청 시작일 10~13rem, 기간 7~9rem, 요청 종료일 10~13rem 방향의 3열 입력으로 배치해 기간 입력이 날짜 필드와 같은 폭을 강제받지 않는다. 적용 시작일·확정 종료일은 서버 확정 secondary metadata로 분리한다.
- Resource allocation은 시작/종료 10~13rem, 투입률 7~9rem을 사용하며 Search는 flexible, Type은 compact, Assigned only는 intrinsic sizing 계약을 유지한다.
- 768px 이하에서는 Task/일정/Resource allocation을 1열로 전환하고 480px 이하에서는 진행률 값도 자연스럽게 stack한다. document/dialog horizontal overflow는 허용하지 않는다.
- 변경은 CSS Module에 한정하며 JSX inline width, Task API, canonical snapshot, revision/If-Match, 401/412, dirty/stale, Relation 및 Assignment 별도 저장 계약을 변경하지 않는다.

검증 기준은 390/768/1024/1440px에서 input geometry와 horizontal overflow를 확인하고 기존 Task Editor 상호작용 회귀를 함께 실행한다.

## Issue #155 / #372 — 전체화면에서 작업 정보 진입

Issue #155에서 도입한 Gantt native fullscreen은 Issue #372부터 **Task Editor 진입의 부수 효과로 종료하지 않는다.** SVAR `show-editor` intercept(메뉴 Edit 포함), Grid/Chart double click 및 readonly 정보 조회는 호출 대상을 기억한 뒤 현재 native `<dialog>.showModal()`을 열며, 앱은 Editor를 열기 위해 `document.exitFullscreen()`을 호출하지 않는다. 따라서 저장·취소·닫기 후에도 사용자가 전체화면 버튼/Escape 등으로 직접 종료하지 않았다면 동일 `.project-gantt-frame` fullscreen과 Gantt instance를 유지한다.

Task Editor가 열린 동안 기존 shortcut guard, modal focus/Tab 처리, dirty 확인, readonly·revision·If-Match·401/412·Task PATCH/Assignment PUT 계약은 그대로다. 닫은 뒤에는 원래 호출 대상 또는 taskId fallback으로 `preventScroll` focus를 복원하고 Grid/Chart scroll·tree·column·scale·selection/filter를 초기화하지 않는다. 같은 fullscreen-aware dialog 원칙은 Relation Editor에도 적용하며, 사용자 에이전트가 Escape로 native fullscreen 자체를 종료하면 `fullscreenchange`가 실제 `document.fullscreenElement`를 source of truth로 UI 상태를 동기화한다. Editor open/close 자체는 작업·관계·할당 API mutation을 보내지 않는다.

## Issue #140 — Grid 작업명 인라인 편집과 Task Editor 경계

Grid `작업` 이름 텍스트의 single-click·F2·기본 이름 더블클릭은 Core text editor에서 이름만 바꾼다. Enter/blur는 Task PATCH를 한 번 보내고 Escape는 저장 없이 닫는다. 이름은 Task Editor와 같은 trim·well-formed Unicode 1~200자 규칙으로 검증하며, 잘못된 입력은 input focus와 연결된 오류를 유지한다. Task Editor는 메뉴 Edit 및 Chart/비이름 영역의 기존 진입점으로 남는다. Grid에서 변경한 이름과 Task Editor의 이름은 서버 확정 snapshot으로 동기화되고, Task Editor 저장 후 Grid도 동일 canonical snapshot을 표시한다. Grid Summary는 이름만 바꿀 수 있으며 Task Editor의 Summary 일정/정보 readonly는 그대로다. 연결 endpoint 이름 편집의 과거 409 제한은 #258에서 대체한다. 저장 실패·401·412, dirty/stale, Task PATCH/Assignment PUT 분리와 원래 focus 복원 계약은 변경하지 않는다.

PR #610 / CI #2499.1 후속: 실제 이름 input의 focusout은 Core 공개 `close-editor` 저장 gateway로 전달하여 바깥 클릭 처리보다 먼저 scale toolbar가 editor를 교체해도 저장 요청을 잃지 않는다. 같은 session의 committed 상태로 중복 PATCH를 차단하고, 새 focusout 연결은 composition 중 Core 저장 gateway를 호출하지 않는다. 실제 IME composition 도중 바깥 클릭하는 환경의 Core 후속 동작은 별도 검증 대상이며 IME Enter 검증만으로 PASS를 확대하지 않는다. Escape의 비동기 닫기 완료 focus는 생성 당시 token/API identity가 유효할 때만 실행해 새 편집을 방해하지 않는다. Escape·invalid name·401/412/network 처리 및 canonical response 동기화는 기존 계약을 따른다.

## Issue #187 — 작업 정보 대화상자 물류 연결 (logistics) 탭

기존 3개 탭(작업 정보 / 리소스 / 관계)에 이어 4번째 탭으로 **물류 연결 (logistics)** 탭이 추가되었다 (`TASK_EDITOR_TABS = ["info", "resources", "relations", "logistics"]`).

- **정보 구조 및 연결 관리**:
  - 프로젝트 내 등록된 활성 공정/설비 및 제어·조율 시스템 목록을 표시하고, 체크박스로 현재 작업에 연결할 설비 및 시스템을 선택할 수 있다.
  - 설비의 주 담당자(Owner) 및 시스템의 주 담당자(PI) 정보가 함께 표시되어 작업-설비-시스템-담당자 간 연계 책임을 즉시 파악할 수 있다.
- **Summary 하위 상속 (subtree scope)**:
  - 대상 작업이 `type === 'summary'`인 경우, 설비/시스템 연결 시 `하위 자손 작업 상속(subtree)` 옵션을 선택할 수 있다.
  - 일반 작업(Task) 또는 Milestone인 경우 `subtree` 옵션은 비활성화되며 단일 작업 연결(`self`)로 동작한다.
- **상속된 연결(Inherited Links) 조회**:
  - 상위 조상 Summary로부터 `subtree` scope로 상속된 설비 및 시스템 목록을 별도 영역에 표시한다.
  - 상속 출처 작업명(`sourceTaskName`)을 함께 보여주며, 상속된 연결은 현재 작업에서 직접 해제할 수 없고 출처 Summary 작업에서 수정하도록 안내한다.
- **독립 저장 및 동시성 제어**:
  - 물류 연결은 작업 기본 정보(Task PATCH)나 리소스 할당(Assignment PUT)과 독립적인 `PUT /api/projects/{publicId}/tasks/{taskId}/logistics-links` 엔드포인트를 통해 저장된다.
  - 편집 권한이 있고 Task draft가 stale/dirty 상태가 아니며 현재 Task/revision의 연결·물류 목록 조회가 모두 성공했을 때 '물류 연결 저장' 버튼이 활성화된다.
  - 성공 시 프로젝트 `revision`이 1 증가하며 canonical snapshot을 재동기화한다. Stale revision 충돌 시 `412 REVISION_MISMATCH` 오류로 안전하게 차단된다.

## Issue #263 — 연결·할당 조회 준비 상태와 복구

물류 연결과 리소스 할당은 조회 중·성공·실패를 구분한다. 현재 taskId/revision에 맞는 유효한 응답을 확보하기 전에는 선택·저장 control과 저장 handler를 모두 차단한다. 이전 작업이나 revision의 늦은 응답은 폐기하고 조회를 취소한다.

조회 실패를 '등록된 설비/시스템 없음'으로 표시하지 않으며 오류 안내와 다시 시도를 제공한다. 재시도는 GET만 수행하고 자동 PUT은 하지 않는다. 정상 응답을 받으면 기존 직접 연결/할당을 초안에 복원하고 그 뒤에 사용자 저장을 허용한다. readonly와 Task PATCH/Assignment PUT/물류 PUT의 독립 저장·서버 권한·If-Match 계약은 유지한다.

## Issue #258 — 관계 연결 작업 편집과 요청/적용 일정

일반 Task와 Milestone은 incoming/outgoing/both 관계가 있어도 이름·진척·Description·URL·Baseline과 요청 시작일·근무일 기간·Auto/Manual 모드를 편집한다. Summary 정보창은 읽기 전용이며 Grid Summary 이름만 기존 예외로 허용한다. 삭제·변환·계층·Copy 보호 정책은 별도 계약을 유지한다.

- 시작 입력과 dirty 비교는 `requestedStart ?? start` 기준이다. `현재 적용 일정`은 마지막 canonical start/end이며 preview가 아니다. 적용 시작일과 같은 날짜를 새 요청일로 지정한 변경도 저장한다. 미수정 시작일은 duration/progress-only 요청에 첨부하지 않는다.
- 현재 일정으로 Baseline 설정은 저장된 effective start/duration/end를 복사한다. 미저장 요청일·기간·모드 변경이 있으면 복사 버튼을 잠그고 먼저 저장하도록 설명한다. metadata 초안만 있으면 복사 가능하다. 현재 일정 변경으로 미수정 Baseline을 자동 이동하지 않는다.
- 성공은 full canonical snapshot으로 Grid/Chart를 동기화하며 요청일과 적용일 차이, 실제 날짜가 바뀐 후행 leaf 건수·이름을 기존 안내에 표시한다. Manual/리소스 충돌은 명시적인 오류와 초안을 유지하고 부분 저장하지 않는다.
- 권한·stale·busy·dirty 확인·native dialog·탭 keyboard·focus 복원은 기존 계약을 유지한다. 관계가 있는 이름도 single-click/F2/Enter/blur로 name-only PATCH, Escape는 미저장이다.

SVAR 확인일 2026-09-29: 설치 Core 2.7.3의 공개 [update-task](https://docs.svar.dev/react/gantt/api/actions/update-task/) interaction을 사용한다. 공식 [schedule](https://docs.svar.dev/react/gantt/api/properties/schedule/)와 Calendar는 PRO이며 활성화하지 않는다. 재계산은 자체 domain/server engine이다. 공식 demo URL 조회와 실제 widget 동작 검증은 별도 증거다.

## Issue #300 Grid DnD 후 일반 필드 저장

Grid 행 이동은 SVAR Core 2.7.3의 공개 `move-task` action으로 연결한다. `inProgress=true`인 드래그 피드백은 서버를 변경하지 않고, 놓은 최종 action만 기존 `POST /api/projects/{publicId}/task-commands`의 `reparent` 명령으로 변환한다. #335부터 `before`/`after`가 **source의 기존 parent와 같은 parent**를 가리키면 Dependency Link 존재 여부와 무관하게 sibling order 변경을 허용한다. 다른 parent를 가리키는 `before`/`after`와 `child`는 기존 Link/type/cycle 보호를 유지한다. Context Menu의 Move Up/Down도 같은 parent reorder이므로 linked Task에서 허용하지만 Indent/Outdent 등 parent 변경 명령의 보호는 유지한다. 상위 Move submenu는 기존 unlinked boundary UX를 보존하면서 linked Task에 실제 Move Up/Down 방향이 하나라도 있을 때 열 수 있다. Core 2.7.3의 `inProgress=false` release는 위치 이동을 다시 수행하지 않고 `$reorder`와 drag source를 정리하므로, 보호 명령 전달 후 이 native cleanup은 허용한다. 일반 programmatic 이동은 canonical 응답이 구조를 확정할 때까지 로컬 적용을 차단한다.

확정 응답의 canonical parent/sibling order와 최신 revision을 반영한 뒤 이름·진행률·설명 등의 일반 필드를 저장한다. 이름 변경 PATCH는 `{name}`만 전달하며 parent/sibling order를 다시 지정하지 않는다. canonical 동기화에서 발생하는 내부 `move-task`는 `project-canonical-sync` marker와 실제 sync guard가 함께 있을 때만 허용하고, 이 action을 새 HTTP 요청으로 되돌려 보내지 않는다. 읽기 전용·mutation 진행 중·동기화 중의 사용자 이동과 편집은 차단한다. 이동 실패/412는 기존 확정 snapshot 재조회와 오류 안내로 복구하고, 재조회가 성공하면 Gantt 인스턴스를 유지한다. 재조회까지 실패한 경우의 기존 recovery remount 정책은 유지한다.

2026-09-29 확인: [공식 move-task API](https://docs.svar.dev/react/gantt/api/actions/move-task/)와 [Next.js backend integration](https://docs.svar.dev/react/gantt/integration-guides/nextjs/backend/)의 구조 이동/일반 속성 저장 분리를 참조했다. 설치된 Core Grid source의 `inProgress=true` 이동과 release 시 `inProgress=false` 최종 이동을 확인했다. PRO 기능이나 별도 reorder 저장소를 추가하지 않는다. URL/설치 source 확인과 실제 pointer 재현·원격 CI 결과는 서로 구분한다.


## Issue #377 — 관계 탭에서 Relation Editor 기반 관계 관리

Task Editor 관계 탭은 상위 Project의 canonical `tasks + links + revision` snapshot을 사용하면서 기존 Relation Editor의 추가 진입점을 제공한다.

- 정상 relation row는 상대 작업, externalId, type, lag와 **편집 / 삭제** action을 제공한다. dangling reference는 경고만 표시하고 mutation action은 제공하지 않는다.
- **관계 추가**는 현재 Task/Milestone의 taskId를 Anchor context로 Relation Editor에 전달한다. 관계가 0건이어도 선행/후행 방향, 후보 Task/Milestone, FS/SS/FF/SF, signed Lag를 선택해 기존 Link POST 계약으로 생성할 수 있다. Summary endpoint 정책은 확대하지 않는다.
- Task draft가 dirty이면 관계 추가/편집/삭제를 잠그고 먼저 Task 변경을 저장하거나 취소하도록 안내한다. stale revision, readonly, pending도 fail-closed한다.
- 관계 mutation 성공 시 Project snapshot과 열린 Task Editor의 base/draft/revision을 동일 canonical 응답으로 갱신한다. 이 동기화는 Task Editor native dialog를 다시 `showModal()`하지 않아 Relation Editor가 top layer를 유지하고, 현재 관계 탭을 보존한다.
- Relation Editor 닫힘 후 기존 trigger가 남아 있으면 focus를 복원한다. 관계 탭 직접 삭제 confirmation은 취소 버튼으로 focus를 이동하고 취소 시 원래 삭제 버튼으로 되돌린다.
- Gantt fullscreen, instance, scroll/tree/column/scale/filter 상태는 관계 관리 진입과 canonical sync 때문에 초기화하지 않는다.

기존 #97/#200/#203/#266의 Link API, Scheduling Engine, revision/If-Match, 초안·pending·focus 보호를 재사용하며 Task Editor 전용 relation 저장 모델은 만들지 않는다.


## Issue #339 — Task Editor Footer action geometry 정렬

Task Editor Footer의 `최신 정보 다시 불러오기` / `취소` / `저장`은 기능·저장 계약과 무관하게 동일한 control geometry를 사용한다. 전역 `.secondary-button`이 일반 page action용 `margin-top`을 포함하더라도 Task Editor Footer에서는 Footer 자체가 spacing을 소유하므로 모든 직접 button의 상단 margin을 0으로 정규화한다.

- Footer button은 동일한 `min-height`, vertical/horizontal padding, line-height와 `box-sizing`을 사용한다.
- 768/1024/1440px처럼 한 행으로 배치되는 viewport에서는 Reload / Cancel / Save의 상단 edge와 높이가 일치한다.
- 390px처럼 Footer가 wrap되는 viewport에서는 Reload가 독립 행으로 이동할 수 있지만 Cancel / Save는 같은 행의 상단 기준선을 유지하고 모든 action의 control height는 동일하다.
- stale / disabled / saving / readonly 상태 변화는 기존 Task PATCH, revision/If-Match, dirty draft, reload confirmation 및 accessible name 계약을 변경하지 않는다.
- SVAR React Gantt Editor 자체를 교체하거나 PRO Editor API를 도입하지 않는다. 이 보정은 masterGantt-owned native dialog Footer presentation 범위다.


## Issue #340 리소스 탭 compact 2-pane 레이아웃

- `전체` 유형에서는 1024px 이상에서 담당 리소스와 리소스 그룹을 content-aware 2-pane으로 표시한다. Resource pane은 allocation 입력을 포함하므로 Group pane보다 넓게 배치한다.
- `리소스` 또는 `그룹` 유형 필터에서는 선택한 단일 pane이 가용 폭 전체를 사용하며 비어 있는 반대 pane을 남기지 않는다.
- 미선택 항목은 checkbox + 이름 + 코드 + 비활성 상태를 compact 한 행으로 표시한다. Resource/Group 유형은 section heading에서 구분하므로 반복 badge는 제거한다.
- 선택 Resource의 투입 시작/종료/투입률은 같은 행 바로 아래 detail 영역에서 가용 폭을 사용한다. Group에는 allocation 입력을 추가하지 않는다.
- 각 pane은 현재 표시 건수/전체 건수를 노출하고 `등록된 대상 없음`과 `현재 필터와 일치하는 결과 없음`을 구분한다.
- 768px 이하에서는 pane과 allocation fields를 1열로 stack하며 390/768/1024/1440px에서 dialog/document horizontal overflow를 허용하지 않는다.
- Assignment PUT, Project/Catalog revision, `If-Match`, 401/412, dirty/stale, canonical snapshot 및 Task/Assignment 독립 저장 계약은 변경하지 않는다.


## Issue #303 — Task 상태와 진행률

일반 Task/Milestone의 작업 정보 탭은 `시작 전 / 진행 중 / 완료` 상태 Select를 진행률 영역과 함께 표시한다. Desktop에서는 기존 작업명 좌측/진행률 우측 geometry를 유지하고 상태와 진행률을 보조 열 내부에서 배치하며, 768px 이하에서는 1열로 stack한다.

Draft에서 progress 100% 선택은 즉시 완료로, 완료 선택은 즉시 100%로 동기화한다. 완료에서 100 미만으로 내리면 진행 중, 시작 전 선택은 0%가 된다. 저장은 status/progress를 하나의 PATCH payload로 보내고 canonical response로 재동기화한다. Summary는 직접 편집하지 않으며 #258의 관계 Task 편집 정책, #368 요청 종료일, stale/busy/readonly/save-failure 보호를 유지한다.

## Grid quick start edit와 Task Editor의 일정 계약 (Issue #370)

Project Workspace Grid의 `시작` 셀 Date Picker는 Task Editor를 대체하지 않는 빠른 편집 진입점이다. Grid는 effective canonical `start`를 보여 주지만 Picker에서 선택한 날짜는 Task Editor의 **요청 시작일**과 같은 의미의 `start` mutation 입력으로 처리한다. 저장은 #258의 dependency-aware 서버 경로를 사용하며 서버 확정 `start/end`가 선택일과 달라질 수 있다.

Grid quick edit은 시작일만 변경한다. 기간, 요청 종료일(#368 범위), schedule mode, metadata와 관계 편집은 기존 Task Editor에서 수행한다. Summary 일정 직접 편집 금지와 Milestone `duration=0` 규칙도 동일하게 유지한다.

### Issue #299 — Chart reorder와 후속 편집

Chart 수직 DnD는 일정 PATCH가 아닌 hierarchy mutation이며 vertical gesture 확정 후 `reparent(before|after)`를 한 번만 제출한다. 이후 작업명·Description·URL·진행률·일정 편집은 저장된 parent/sibling order를 보존해야 한다. #335 linked same-parent reorder는 허용하되 cross-parent hierarchy 제한을 우회하지 않는다.

## Issue #485 — 리소스 탭 Global Role 단일 기준

개인 Resource를 선택하면 별도 수행 역할 Select를 표시하지 않는다. 역할은 Resource Catalog의 Global `roles`를 그대로 사용하며 Task assignment는 투입 시작/종료/투입률만 추가로 편집한다.

- Resource 행의 Global Role은 read-only badge로 표시한다. 역할 0개 Resource도 역할 선택을 이유로 assignment 저장을 차단하지 않는다.
- `Global Role` 필터는 `assignment-targets?kind=resource&role=...`를 사용해 해당 Global Role을 가진 Resource 후보만 찾는다. 이 필터는 Task별 역할 값을 생성하지 않는다.
- assignment PUT은 Resource에 `role`을 전송하지 않는다. 호환용 null은 허용할 수 있으나 non-null Task별 역할 입력은 거부한다.
- allocation draft, dirty/stale/pending, Project/Catalog revision, inactive 대상, 401/412 복구 계약은 그대로 유지한다.
- Group pane은 기존 담당 팀 참조 의미를 유지한다.
## Issue #461 Milestone 소속 Editor

Task의 작업 정보에는 단일 `Milestone`, Summary에는 `하위 작업 기본 Milestone` combobox를 둔다. 이름·externalId·canonical taskId를 trim/case-insensitive 검색한다. #519부터 후보 행은 Milestone 이름과 날짜·상태만 표시하고 외부 ID·작업 ID는 노출하지 않는다. 동일 이름도 검색 결과의 canonical taskId로 선택하며 검색 입력의 ID 안내는 유지한다. 직접 지정·가장 가까운 Summary 상속·미지정을 구분한다. 직접 지정 해제는 null을 전송하여 상속으로 복귀하며 차단 sentinel은 없다. 해제 초안의 설명과 상속 출처 열기는 같은 preview membership을 사용한다. 이름과 소속은 기본 저장 한 PATCH에 담는다.

Milestone의 소속 작업 N은 중복 제거한 유효 일반 Task 수다. 직접 지정 root 수와 검색 행 수는 별도로 표시한다. 기본은 현재 단계이며 전체 후보/직접/상속/다른 단계/미지정 및 Task/Summary 유형·식별자 검색을 제공한다. Summary 선택은 explicit row 하나만 변경하고 기존 자손 override를 보존한다. 없는 explicit row를 해제 성공으로 표시하지 않으며 상속 출처 열기 또는 다른 직접 지정으로 안내한다. 이동은 이전/새 단계와 유효 일반 작업 영향 수를 preview하고 여러 초안은 milestone-memberships POST 하나로 적용한다.

상속·Gate·영향 계산은 full canonical hierarchy/links를 `stageSnapshotFromProject`와 `previewMilestoneMemberships`에 전달한다. 최종 잠금/완료는 서버 권위다. 성공한 같은 전체 tasks/links/revision을 Workspace·열린 Editor base·소속 패널에 적용하며 dialog를 재등록하지 않는다. Resource/Logistics는 dirty/pending을 부모에 보고한다. 다른 저장 단위의 dirty가 있으면 교차 mutation을 막으며 각 초안은 탭 이동에 유지된다. 닫기/다른 작업 열기/일정에서 보기/최신 조회는 전체 초안 폐기를 명시 확인한다. 모든 pending에는 닫기/Escape/중복 저장을 막는다. 401/412/network 실패는 검색·선택·초안을 유지하고 412는 명시 최신 조회·폐기 검토 후 재시도한다.

Milestone 본인 상태, memberProgress, 미완료 members, 미완료 predecessors, Ready를 분리한다. 0명은 수동 이벤트/N/A이며 predecessorsCompleted이면 명시 완료를 시도할 수 있다. 100% 또는 Ready가 자동 완료를 만들지 않는다. 완료 기록 불일치는 진단만 표시한다. Milestone의 소속/관계는 잠기며 상태를 먼저 명시 재개하고 별도 저장 성공 뒤 구조 변경을 한다.

탭은 실제 노출 배열로 ArrowLeft/Right/Home/End 이동하고 active focus를 한 행 tablist 내부에서 보인다. Combobox는 label/expanded/controls/activedescendant, Arrow/Enter/Escape/Tab과 긴 후보 active option scroll을 제공한다. Escape는 후보, 확인, dialog 순서다. 필터는 390px에서 한 열이며 960px 최소 표만 가로 스크롤한다. 고정 Header/Tab/Footer와 본문 세로 scroll, Gantt instance 보존을 유지한다.

SVAR 공식 Editor guide/sample 확인일은 2026-10-05이며 설치 React Gantt Core 2.7.3을 기준으로 한다. Manager의 실제 Willow sample 조작은 General/Links/Successors/Task name/Type 조회까지 확인했고 Escape 후 Editor가 남아 있었다. 최신 demo/helper 지원을 설치 버전 지원으로 확대하지 않으며 앱 명시 저장·초안·focus 계약을 유지한다. PRO UI를 복제하지 않는다.

Readonly/완료 잠금에서도 후보 검색·metadata 조회는 가능하고 지정/해제만 막는다. Pending에는 검색 입력과 선택을 함께 잠근다. 소속 탭 footer는 `소속 변경 적용`으로 현재 저장 단위를 명시하며 긴 표 아래까지 이동해야만 적용할 수 있는 구조를 피한다. 별도 Resource/Logistics 초안이 dirty인 동안 Baseline 입력과 현재 일정 복사/삭제도 기본 mutation으로 잠근다.

검색 combobox의 accessible value는 사용자가 입력하는 query이므로 조회 가능한 입력에 `aria-readonly`를 붙이지 않는다. 소속 지정/해제 잠금은 `aria-describedby`로 연결한 안내와 option/action guard로 표현한다([WAI-ARIA combobox](https://www.w3.org/TR/wai-aria-1.2/#combobox), [aria-readonly](https://www.w3.org/TR/wai-aria-1.2/#aria-readonly), 확인 2026-10-06). 소속 패널 검색 Enter는 부모의 기본 저장·닫기로 전파하지 않으며 pending에는 검색·유형·소속 상태 필터를 함께 잠근다.

## Issue #462 Grid·메뉴의 공통 Editor 진입

Task/Summary의 Milestone 셀/Milestone 연결…은 기존 작업 탭 Membership picker를 연다. Milestone 소속 작업 관리…은 initialTab=memberships로 같은 #461 Editor를 연다. 별도 편집기나 API를 만들지 않으며 readonly/완료는 검색·상세 조회를 유지하고 기존 mutation 잠금을 따른다. pending Grid 셀과 메뉴는 disabled이며 실제 진입 handler도 차단한다. 진입 자체의 mutation은 0회다. 저장 성공은 full canonical snapshot의 동일 revision을 적용하므로 scope별 Milestone 필터와 선택 열에도 같은 소속 결과가 나타난다.

관계 삭제는 기준 작업뿐 아니라 full canonical Link 양 endpoint의 완료 Milestone 여부를 확인한다. 상대 완료 Milestone에 연결된 legacy 관계도 삭제할 수 없고 명시 reopen 후 활성화한다. 일반 Task의 completed 상태나 Milestone 소속만으로 Task→Task 관계를 막지 않는다. 기존 mixed 관계의 조회는 유지한다.

## Issue #463 Milestone 대시보드에서 동일 Editor 조회

일정 Milestone 대시보드와 물류 관련 단계의 상세는 기존 작업 정보 탭, 소속 작업 조회는 기존 memberships 탭을 연다. 신규 편집기나 저장 API는 없다. 대시보드 GET과 Editor 진입은 mutation을 만들지 않으며 readonly의 상세 조회와 Milestone 구조 잠금, 기본/Resource/Logistics 초안 보호를 유지한다. 닫기는 원래 일정 peer 또는 물류 보기와 trigger focus로 복원한다. Editor의 일정 이동은 명시 전체 일정 ID drill을 사용한다. stale 결과·진행 중 요청·열린 Editor와 다른 mutation의 pending 동안 새로운 대시보드 drill은 잠긴다. 저장 성공의 canonical revision을 동일 workspace에 적용하여 대시보드가 현재 snapshot을 다시 조회한다.

## Issue #464 Copy·Import·Export와 Editor 연결

Task Editor의 기본 정보·Milestone 소속 작업 탭은 canonical Task ID를 그대로 조회한다. 작업 정보·Resource·물류·관계 초안이 열린 동안 Copy와 Import 진입 및 hierarchy mutation을 잠근다. Copy 영향 확인 또는 Import preview/commit은 별도의 저장 단위이며 Editor 저장을 암묵적으로 실행하거나 초안을 폐기하지 않는다. 저장 성공의 전체 canonical snapshot은 기존 Workspace 동기화 경로를 사용하고, Gantt를 재등록하거나 Editor를 remount하는 별도 경로를 만들지 않는다.

Copy는 공유 순수 계획에서 Summary root의 상속 설정과 하위 override를 구분한다. 내부 Milestone 복제 시 연결을 새 ID로 remap하고, 외부 명시 소속 제외·외부/새 목적지 Summary 상속 변화는 같은 revision으로 확인받는다. Milestone 구성 잠금은 확인 dialog로 해제하지 않는다. JSON 1.1 교환은 Description·URL·Baseline과 명시 소속을 보존하지만 Resource/Logistics 배정은 제외하므로, 가져오기 후 해당 공수가 원본과 동일하다고 안내하지 않는다. 원본 Task UUID는 참고 값이며 대상 UUID는 새로 발급한다. effective membership/Ready는 서버의 대상 전체 hierarchy/Link 계산 결과를 조회한다.

#470 선택 리뷰의 Resource 신규 선택 해제 후 dirty 정리와 reload 후 유효 탭 정규화 회귀는 `tests/e2e/project-task-editor.spec.ts`의 #461 두 시나리오를 유지한다. #464의 실제 Editor→Milestone 탭→Grid→Dashboard→Logistics/Resource→JSON/Excel 연결 증거는 `tests/e2e/milestone-stage-exchange.spec.ts`, 요청 실패·취소 및 dialog geometry는 `tests/e2e/milestone-exchange-state.spec.ts`를 사용한다. 로컬 실행 결과는 TEST_PLAN 작성자에게 전달하며 원격 E2E 완료를 대체하지 않는다.


## Issue #456 — 폼 정보 밀도와 저장 중 닫기 보호

작업 정보의 요청 시작일·기간·요청 종료일·일정 모드는 이름이 있는 `일정` fieldset 안에 인접하게 배치한다. 설명과 URL은 `상세 정보` fieldset으로 묶는다. 좁은 화면의 DOM 읽기 순서, 설명의 기존 전체 읽기 폭·최소 높이 120px·세로 resize는 유지한다. 상태/slider/진행률 값은 각자의 grid 폭 안에 배정하며 10%와 100% 값·focus outline이 panel 안에서 보여야 한다.

Footer는 Reload 왼쪽, Cancel/Commit 오른쪽을 유지하되 모든 action에 104px 최소 폭을 강제하지 않는다. Commit은 가장 긴 pending label을 aria-hidden sizer로 미리 확보해 저장 전후 geometry를 유지한다. 관계 추가·편집·삭제와 Baseline action의 최소 높이는 44px이며, 모바일 두 줄 label의 자연 높이를 44px로 잘라내지 않는다. Resource, 소속 작업, 물류 연결 및 nested Relation Editor의 저장 단위·동적 탭·초안 계약은 그대로다.

실제 in-flight 상태(Task 저장, 소속 batch, Resource/Logistics 저장 등)에서는 disabled action으로 focus가 body에 떨어져도 반복 Escape가 현재 Task Editor를 닫지 않도록 document capture에서 보호한다. 보호는 열린 dialog의 DOM 순서에서 마지막 항목이 해당 Editor일 때에 한정하고 effect 종료 때 제거한다. 이는 현재 sibling dialog 소비자 범위의 보호이며 모든 native top-layer 순서를 일반적으로 보장하는 API는 아니다. readonly 또는 dirty 자체를 in-flight로 해석하지 않고 기존 Escape/확인 경로와 nested dialog 동작을 유지한다.

동일 WBS 표시 ID 집합의 필터 재적용을 생략하고, metadata-only canonical 응답으로 생기는 viewport zero reset은 실제 visible ID 집합과 일정/계층/Link가 같은 경우에만 동일 queue의 columns 완료 후 공개 scroll-chart로 복원한다. 실제 일정·scope·필터·scale·열 변경과 Chart 사용자 입력은 이전 위치로 덮지 않는다. 상세 guard는 PROJECT_UX의 #456 항목을 따른다.

검증 범위는 TEST_PLAN의 #456 실행 기록을 따른다. B 설정·근무 규칙·인증은 #490, C 생성·복사·template·Import/Export·견적은 #491 후속이며 이 구현의 제품 검증으로 간주하지 않는다.

## Issue #493 — Summary Description/URL 편집

Summary의 Description과 URL은 자손 일정에서 파생되는 값이 아니라 Summary 자체가 소유하는 비일정 메타데이터다. 따라서 편집 권한이 있는 Task Editor에서는 일반 Task와 같은 입력·정규화·검증을 사용한다. Description은 10,000 Unicode code point 이하이며 공백-only는 null, URL은 trim 후 4,096 code point 이하의 HTTP(S)만 허용한다.

Summary의 요청 시작일·기간·일정 모드·진행률·상태·Baseline은 기존 파생/읽기 전용 계약을 유지한다. Description/URL 변경은 이 필드를 payload에 넣지 않으며, 하위 Task 추가·삭제·이동 또는 Summary 재계산이 저장된 Description/URL을 초기화하지 않는다. readonly, 다른 편집 단위의 dirty/pending, stale revision, 저장 중 잠금과 focus/Escape/초안 보호는 기존 Task Editor 규칙을 그대로 따른다.



## Issue #550 — Milestone 관리 목록의 같은 Editor

Dashboard의 canonical taskId와 실제 trigger로 기존 Editor의 task/memberships/relations 탭을 연다. 조회/readonly, dirty/pending, 명시 상태 저장, 완료·재개 및 리소스/물류/소속 저장 단위는 동일하다. 프로젝트 root Milestone 생성의 작은 name/date form은 별도 full Editor가 아니다. 기존 saveTask POST와 성공 canonical snapshot을 공유하고 taskCreate의 유일 새ID+changed external ID를 확인한 후 같은 Editor로 넘긴다. 401/412/network·revision 변경에서 생성 초안도 보존하며 Escape/취소/닫기에는 폐기 확인, pending에는 닫기/중복 전송 차단을 적용한다.

Dashboard 호출 Editor 닫기는 visible actual trigger 또는 원 Dashboard의 검색/추가/heading으로 복귀한다. 완료·재개는 기존 상태 선택과 명시 저장이며 Ready/100%는 자동 Completed가 아니다. Copy는 기존 단일 source/sibling-after gateway와 완료 경계 판단을 재사용하므로 완료 manual 이벤트를 일괄 금지하지 않는다. 삭제는 명시 확인과 기존 완료/Link/Assignment/server guard를 유지한다. 자세한 inventory는 [관리 계약](MILESTONE_TIMELINE.md#issue-550--기존-dashboard의-독립-관리-진입)을 따른다.

#550 관리 메뉴의 삭제 확인 취소/Escape는 저장 중 차단되며 삭제 요청을 보내지 않는다. 확인 중 외부 canonical 갱신으로 호출 trigger가 사라지면 현재 Dashboard의 보이는 검색/추가/heading으로 focus를 복귀한다. 공통 Dialog나 서버 삭제 계약은 변경하지 않는다.

## Issue #617 — Target 연결의 저장 경계 (UI 후속 #618)

F3의 Target binding API는 Task/Summary의 명시 연결과 모든 조상 Summary subtree에서 온 상속 연결을 분리해 반환한다. self는 현재 행만, Summary의 subtree는 모든 실제 자손에 적용된다. 관리 Summary는 연결 없이 또는 self만으로 유지할 수 있다. 하위에서 선택한 Target은 상속 Target을 자동 override하지 않는다. whole은 현재 전체 구성, subset은 같은 Target의 실제 member 선택이며 빈 subset을 whole로 확대하지 않는다.

이번 변경에 새 Target authoring 화면은 없다. #618은 일반 Task/Summary용 editor에서 직접·상속·legacy 출처와 coverage/영향 확인을 표시하고 기존 dirty/pending/readonly/401/412/초안·focus 계약을 따라야 한다. Milestone의 기존 직접 물류 편집은 보존하며 Target UI를 Milestone에 자동 추가하지 않는다. 저장은 Resource 배정·일정·status·Dependency·Milestone membership/Ready를 변경하지 않는다. 서버와 pure resolver의 계약은 [LOGISTICS_TARGETS](LOGISTICS_TARGETS.md#f3-구현-후보--issue-617-2026-10-14)를 따른다.


## Issue #618 — Target 연결과 legacy 출처

일반 Task/Summary 물류탭은 직접 Target 연결, 상속 출처, 기존 직접 설비·시스템 연결을 분리한다. 기본 self+whole, Summary만 subtree, subset은 같은 Target 구성원 1개 이상을 선택하며 Equipment 작업수량은 optional 원수량 이하 양의 정수다. whole로 전환하면 memberIds/coverage를 비워 현재 전체 구성을 참조한다. Target 미지정 관리 Summary는 유효하다. Milestone의 기존 legacy 직접 연결은 보존하고 새 Target authoring을 허용하지 않는다.

Target child의 dirty/pending를 기존 부모 Editor의 닫기·재조회·탐색·기본정보 저장 잠금과 합성한다. 다른 저장 단위의 미저장 초안을 묵살하지 않는다. 401/412 또는 부모 revision 변경 시 초안을 유지하고 명시 재조회/폐기 전 자동 적용하지 않는다. 상속 출처의 부모로 공통 Editor를 열 수 있으며 Target 링크는 동일 Target 상세를 연다. 읽기 전용에서도 출처/상세 조회가 가능하다. Task 생성·복제와 새로운 SVAR mount는 이 흐름에 없다.
## Issue #621 — Target Resource 상세에서 같은 원본 편집

Resource–Target projection의 행 key는 조회 경로용이며 저장 대상은 canonical `taskId`와 정확한 `assignmentId/resourceId`다. 여러 Target에 표시된 같은 통합 Task도 하나의 기존 Task Editor에서 편집한다. 작업 이름·일정·진척·상태·Target binding은 기존 탭과 저장 단위를 사용하며 Target 제목/구성은 물류 composer의 별도 명령이다. 가상 Group/Target 헤더·총계에는 작업 저장을 제공하지 않는다.

Assignment 편집 명령은 개인 이름을 표시하고 배정 ID는 요청형 상세로 제공하며 Resource 편집 경로의 해당 배정으로 이동한다. 공동담당자를 암묵적으로 선택하거나 같은 Task의 모든 개인 allocation을 변경하지 않는다. 기존 server session/Origin/strong If-Match 및 scheduling validation을 그대로 사용한다.

exact 진입에서는 해당 개인만 표시하고 배정 대상 선택을 잠근다. 기간/allocation 저장은 기존 assignments PUT의 optional `editAssignmentId`와 단일 resource target으로 요청한다. generic 전체 교체를 호출해 다른 개인의 ID를 재생성하지 않는다. 선택 Assignment ID와 다른 개인/Group의 ID·날짜·allocation=null·비활성 원본은 보존된다. 같은 값이면 server no-op이며 최신 Project/catalog revision 및 오류 처리는 [API](API.md)를 따른다.

Resource에서 열린 Editor는 실제 trigger와 origin을 전달해 닫기/취소 후 유효한 표시 컨트롤로 focus를 돌린다. 저장 후 report는 새 canonical revision으로 갱신하거나 stale로 잠근다. 편집 결과가 기존 필터에서 탈락하면 그 사유를 안내하고 연결되지 않거나 hidden/inert인 과거 행에 focus를 강제하지 않는다. dirty 확인·pending 중복 방지·권한만료·409/412·불명확 응답의 초안 보존과 명시 재조회는 기존 정책을 따른다. [#621 Work Packet](exec-plans/active/ISSUE_621.md)에 실제 UI/HTTP/Unit 검증 범위를 기록한다.


## Issue #667 — 저장 결과 확인 전 Editor 제한 안내

서버 저장 결과와 최신 조회를 확인할 수 없는 UNKNOWN에서는 Editor 초안을 유지하고 추가 저장 및 하위 Resource/관계/물류 mutation을 잠근다. 명시 최신 조회와 취소는 실제 전송 pending과 구분해 사용할 수 있다. 이 상태의 제한 안내는 저장 결과 확인이 필요한 사유를 표시하며 프로젝트 편집 권한이 없다는 안내로 대체하지 않는다. 실제 401/readonly의 기존 권한 안내는 유지한다.

최신 조회가 성공하면 Editor base revision과 canonical을 갱신하고 conflict 잠금을 해제한다. 열린 modal 자체의 native Gantt 잠금은 유지하며 modal을 닫은 뒤 native 편집을 재개한다. 조회 전에 보존한 초안을 자동 저장하거나 이전 요청을 재전송하지 않는다. 실행 범위와 source별 증거는 [#667 Work Packet](exec-plans/active/ISSUE_667.md)을 따른다.

## Issue #552 — 숨긴 Milestone의 단일 Editor와 날짜 안내

운영 marker-OFF에서 Milestone은 Dashboard의 정확한 canonical ID 관리/관계 명령으로 기존 단일 ProjectTaskEditor를 연다. Native WBS 행·marker가 없어도 full canonical 소속/Link·Ready/Completed·Summary 파생·Resource/Target 원본을 읽으며 dirty/pending/readonly/401/412/응답역전 guard를 유지한다. 닫기·Escape는 현재 연결된 가시 Dashboard trigger로 복귀하고 소멸 시 기존 검색/추가/heading fallback을 사용한다. 숨은 native M select로 focus를 대체하지 않는다.

Milestone 날짜 요청은 상세 날짜 확인과 정확한 소속 일반 Task 탐색으로 명시 안내한다. marker·임시 ON·M 날짜축 확장/scroll은 실행하지 않으며, 실제 일반 Task의 `일정에서 보기`는 기존 #667 Coordinator/port와 정확 ID/focus 계약을 사용한다. 미정 날짜/소속0/조건0을 구별하고 조회 필터를 자동 해제하지 않는다. 기존 삭제 확인·Copy 영향 확인은 full canonical 숨은 M을 설명하며 session/Origin/revision·완료/관계·Assignment Copy 서버 잠금을 해제하지 않는다.

### #552 숨긴 Milestone의 기존 일반 Task 전환

Dashboard 관리의 `일반 Task로 전환`은 같은 canonical ID에 기존 `saveTaskHierarchyCommand({kind:"convert",taskId,targetType:"task"})`/`performTaskHierarchyCommand` gateway를 사용하는 별도 명시 mutation이다. 날짜/소속 확인이나 Editor 열기만으로 변환하지 않는다. readonly/pending/UNKNOWN, completed M, Link endpoint, Membership 참조와 leaf/날짜·session/Origin/revision 서버 guard를 유지한다. 변환을 허용하기 위해 소속/관계 원본을 제거하지 않으며 실패/412/불명확 응답은 기존 최신 조회·초안 및 충돌 보호를 따른다.

허용 leaf의 Task↔Milestone 왕복에서 canonical Task ID/externalId·부모와 sibling order·revision 및 부모 Milestone 소속의 기존 상속 재계산을 유지한다. 성공 시 같은 Gantt의 canonical 갱신을 사용하고 M 목록에서 소멸한 관리 trigger에는 기존 가시 Dashboard heading fallback focus를 적용한다. 일반 Task→Milestone 진입은 기존 native Task 메뉴를 사용하며 hidden native M 행 선택은 하지 않는다.


### #552 날짜 미정 Milestone 상세의 라벨 오류 경계

marker-OFF의 날짜·소속 확인은 날짜 미정 Milestone도 같은 canonical ID로 연다. 소속 목록의 WBS 표시 라벨을 계산할 때 날짜 미정으로 계산할 수 없는 값은 명시적으로 미산정으로 표시하고, 임의 날짜를 보충하거나 저장하지 않는다. 호출에서 실제로 발생한 INVALID_DATE 외의 오류는 다시 전달한다. 라벨의 미산정 fallback은 canonical 유효성 판정이나 서버 hierarchy guard를 대체하지 않는다. 날짜 오류 뒤 아직 평가되지 않은 복합 구조 오류까지 검증했다고 주장하지 않는다. 실제 renderer 실패와 보완 후 Editor/소속 조회 결과는 [#552 Work Packet](exec-plans/active/ISSUE_552.md)에서 source별로 구분한다.

## Issue #866 — Phase C Editor 표시 언어 (2026-11-05)

Editor의 tab·label·도움말·ARIA·validation 안내는 현재 ko/en/vi로 표시하되 Task 이름/설명·원본 externalId·사람 이름을 번역 key로 사용하지 않는다. 공정/WorkArea/Equipment/System/Resource Group 등 지원되는 관리형 이름은 현재 locale 표시명만 사용하고 없으면 원본으로 돌아간다. 선택 payload의 canonical ID·enum은 그대로다. 날짜 input의 YYYY-MM-DD와 duration/수량의 원본 수치는 Intl 표시 문자열로 대체하지 않는다.

언어 변경으로 Editor/Gantt를 remount하거나 draft 초기화·자동 저장·canonical reload를 시작하지 않는다. 기존 dirty 확인, pending/uncertain/readonly 및 시작 revision의 412 저장 잠금·취소/복원 focus를 유지한다. UI 문구 번역은 서버 일정·관계·Assignment·권한 검증 결과를 바꾸지 않는다. [Phase C 설계](I18N_PHASE_C.md)의 상태·오류 신뢰 경계를 따른다. 현재 새 Head 원격 E2E와 최종 수동 UX는 NOT TESTED이며 로컬 구현 PASS는 해당 브라우저 증거를 대신하지 않는다.

## Issue #866 C003 — 실제 inline 재시작 회귀의 준비/본문 예산

Full #3524.1의 실제 inline 이름 저장 재시작case가 본문30초를 초과했다. 실제PATCH1·revision/If-Match·같은SQLite와새프로세스·기존13경로warmup을전용test-scoped준비fixture120초에서수행하고, 재시작후HTTP/data/Grid/bar/Task Editor/추가PATCH없음은기본30초본문에서검증한다. 이는전체여정30초에서준비120초+검증30초로예산범위를변경한다. 준비중action/navigation/API30초·expect5초·restartstartup90초를명시하며준비완료는전체PASS가아니다. 단언/제품동작/공용fixture/CI권한·Required3/8shard/retry/skip은유지한다. 최초실패·기각후보·통제2CPU반복은최종31spec고유회귀와분리한다. [단일실패원장C003](ISSUE_866_FAILURE_ANALYSIS.md)과[Work Packet](exec-plans/active/ISSUE_866.md)을따른다. 새Head원격Required3/Trusted/Owner/Manager NOT TESTED이며새CI시작뒤모니터링하지않는다.

C003 성능 해석: 분리된 fixture 예산 때문에 Playwright reporter duration은 준비를 제외한 본문 시간이다. 실제 전체 비용은 inline-name-restart-preparation과 isolated-application performance의 준비/restart/전체elapsed를 함께 읽는다. 짧아진 본문 duration을 dev compile 개선·전체여정단축·10개성공run baseline으로 해석하지 않는다. 기존 shard 성능원장/projectedMs/sourceRunIds와 정책은 변경하지 않는다.

C003 최종 동일동결source의31spec/192계획=190PASS/기존2SKIP/FAIL0, 별도2CPU3반복PASS(고유합계미가산), 최종type/lint/탐색/정책/문서구조PASS다. 자동Pre-PR UNKNOWN94는BLOCKED로유지하고원격/Owner/Manager NOT TESTED와구별한다. [최종정제증거](evidence/issue-866/ci3524-local-validation.json), 단일원장C003 E를따른다.

## Issue #899 · 일반 셀 더블클릭의 같은 행 포커스

날짜·기간 같은 비포커스 셀의 더블클릭도 기존 Editor를 열 수 있다. 열기 직전에 클릭한 표시행의 선택 버튼을 포커스해 rowKey/trigger를 귀속한다. 작업명 열이 숨겨졌으면 해당 행 Grid를 tabIndex=-1로 프로그램 포커스하며 새 Tab 정류점을 추가하지 않는다. Editor 중 DOM이 재생성됐을 때도 같은 역할 Grid를 우선 복원한다. 기존 focus-visible semantic token을 사용한다. 실제 red/교정 범위는 [F898-010](ISSUE_898_FAILURE_ANALYSIS.md)에 기록한다.

## Issue #921 — Task→Issue 최초 설비 기본값

#854 handoff의 단일 소유권·dirty/pending/stale·복귀/focus 계약을 유지한다. Issue dialog 최초 오픈에서 정확 taskId의 기존 canonical effective resolver를 사용하여 direct/상속/legacy UUID를 개별 기본값으로1회 적용한다. 유형은[]이며 연결0건은none, 전체 연결이어도all 자동 승격하지 않는다. refresh/locale/관련 Task 변경·해제는 사용자 설비 draft를 덮지 않는다. 실패 시 명시 복구 전 저장을 막으며 master/Task mutation은 발생하지 않는다. Task Editor 자체 폭은 불변이다.
