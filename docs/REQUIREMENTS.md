## Issue #925 — 현행 시스템 업무 연관 (2026-11-28)

제어 매핑·조율 DAG·관계 전용 layer는 폐기한다. System은 유형·project/processes scope·PI/Developer를 갖는 독립 원본이다. 시스템별 Task/공수는 유효 명시 연결, Summary 상속과 보존된 Target archive로 결정한다. 같은 Task의 설비/시스템 교차 조회·고유 Task/Assignment·전체/빈 선택/미연결·full Gate/Capacity 의미를 유지하며 다른 시스템/설비 Task로 자동 확장하지 않는다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #923 — Description 표시와 Issue 설비 선택

공통 Markdown 본문/읽기의 H1~H6 단계 구분·목록 marker·체크 상태 및 저장 roundtrip을 보장한다. 원문 모드 오른쪽의 로컬 문법 도움말은 실제 지원 서식만 ko/en/vi로 안내하고 모드별 입력 차이를 명시하며 본문/쓰기 상태를 바꾸지 않는다.

Issue의 유형code와 개별 설비 UUID를 한 계층 탐색에서 복수/혼합 선택한다. none/all/selected·유형의 미래 포함·명시 UUID/중복제거·유형 해제시 명시 UUID 유지·전체 snapshot 전환·Task effective 초기값 1회 및 기존 권한/오류/재조회/412 계약은 불변이다. fine34/coarse44px·5폭/3언어·실제 키보드와 기존 69rem/본문 scroll을 검증한다. 새 API/DB/설비 master/의존성/저장 형식 변경은 없다. [AC/실행 근거](exec-plans/active/ISSUE_923.md).

## Issue #917 — 설비 독립 등록과 선택 주 관리 공정

설비는 Project 소유의 독립 원본이며 주 관리 공정은 선택0..1이다. 공정0에서도 unit1/fleet양수 등록·조회·수정·재시작 영속과 공정 후지정/변경/해제/재지정을 지원한다. WorkArea0..N·System/역할·직접 Task는 독립이고 자동 공정/Target/Task 생성이나 관계 삭제는 없다. nullable API/DB/조회/Copy/Template와 기존 지정 원본은 무손실 보존하며 legacy 강한 참조 충돌·미지원 교환은 명시 오류로 전체 거부한다. [AC1~8/증거 계획](exec-plans/active/ISSUE_917.md), [실패 원장](ISSUE_917_FAILURE_ANALYSIS.md).

## 개발·게시 운영의 현행 적용 범위 (#905/#906, 2026-11-10)

제품 기능·보안·데이터 요구는 이 문서를 유지한다. 아래 과거 D04/D05 및 PR·CI·Main/Release·Finalizer 관련 결정/실행 설명은 당시 이력이며 신규 운영 요구는 [Issue Lifecycle](ISSUE_LIFECYCLE.md)과 [CI_CD](CI_CD.md)로 대체한다. 모든 위험도에서 로컬 검증·main 직접 fast-forward Push·승인된 수동 GHCR을 사용하며 PR·원격 CI를 실행하지 않는다. 문서 변경은 live 관리자 전환이나 운영 배포 완료가 아니다.

## Issue #881 — Project workspace tabs visibility

프로젝트 편집 권한자는 Issue, 대시보드, 기준정보 상위 탭을 프로젝트별로 독립 표시·숨김 설정할 수 있다. 일정은 항상 표시, 기본은 모두 ON. 설정은 모든 조회자에게 공통으로 DB 저장되고 Project Copy 시 승계된다. 숨겨진 탭의 직접 URL/저장 화면/내부 navigation은 일정으로 복귀하며 프로젝트 업무 데이터/API 권한을 변경하지 않는다. Owner 전용 인증은 #882 범위이다.

---

## Issue #880 — 일정 조회 계층 View

프로젝트 일정 toolbar의 `View`는 기본 WBS와 조회 전용 Resource/설비의 세 계층을 제공한다. 같은 canonical 일반 Task를 현재 WBS scope/검색/상태 필터 안에서 재배치하며 원본 Summary·Assignment·설비·revision을 변경하지 않는다. Resource의 실제 복수 Group/개인 배정, Group-only 개인 미지정, 그룹 미소속과 완전 미할당을 구분한다. 설비는 유형→모델→실제 원본 순으로 direct/subtree/legacy 유효 연결을 표시하고 Fleet 수량으로 단품을 만들지 않는다. 모델 미지정·설비 미연결·작업0 설비도 보존한다.

비-WBS 직접 일정/구조 편집은 차단하며 실제 작업 정보는 canonical Task Editor로 연다. 서버 권한·session/If-Match는 기존 정책을 따른다. 표시행 key와 원본 ID·고유 업무 집계를 분리하고 WBS Core/축/선택·Export를 보존한다. [Work Packet](exec-plans/active/ISSUE_880.md)의 AC1~AC9 및 [원장](ISSUE_880_FAILURE_ANALYSIS.md)의 실제 검증 상태를 따른다.

## Issue #866 Phase B — 관리형 번역 저장 및 UI (2026-11-05)

- FR-I18N-03: global/project별 기존 owner ID+locale에 귀속되는 ko/en/vi 표시명 저장; 기존 id/code/name/UNIQUE/참조·수량/권한·Free Text 불변. 관리자 수동 CRUD, 원본 fallback, ID 선택, Owner/Project Edit 권한 및 revision CAS 유지. migration 0036/Copy/Template6/Export guard를 구현한다.
- AC04/05/06의 정적 구현과 관련 unit/SQLite/E2E 후보를 Phase B에 연결했으나 정확 Head Full CI/HTTP/실제 DB/5폭 테스트 전 NOT TESTED. AC02/03/07/08/09 및 전체 제품 현지화는 Phase C 잔여, Issue #866 OPEN/release_authorized=false.
- UI 키·원문 값과 기술 식별자를 구별하고 외부 번역 서버/LLM 자동 호출은 금지한다. [Phase B](I18N_PHASE_B.md).

## Issue #865 — 명시적 사내 LLM 공급자·모델 선택 (2026-11-04)

OpenAI 호환 서버 전용 호출 기반을 제공한다. 하나 이상의 사설망 provider를 등록하고 각 provider에 여러 model을 명시, `(providerId,modelId)` 쌍으로 선택한다. 기본 OFF, runtime secret 격리, 허용 대상/모델 검증 실패는 fail-closed, 비스트리밍·bounded 호출/표준 오류·timeout/abort, 자동 외부 연결·데이터 전송·AI UI/공개 API 없음. 모델 자동 탐색, 서비스/DB 자동 차단 또는 임의 provider failover 없음. [#865 요구사항](https://github.com/planner77/masterGantt/issues/865)과 [운영 가이드](LLM_CONFIGURATION.md)를 따른다.

## Issue #869 — Project Issue 목록 및 등록·수정 폼 (2026-11-04)

Issue 목록의 세로 스크롤 소유자는 desktop에서 데이터 목록 하나이며 KPI/검색/페이지네이션은 고정 관찰 가능해야 한다. 표의 가로 스크롤 및 검색·상태·원본 ID·논리 삭제/권한·Task 복귀는 불변이다. 등록/수정 dialog 상단에는 제목/닫기와 sticky Issue 명을 두고, 등록/발생/완료일과 등록자/담당자/상태를 각각 3열로 묶는다. 완료일은 완료 상태에서만 필수·활성으로, 신규 비밀번호/확인은 2열, Issue 내용은 8행/약 2배 높이로 배치한다. 390/768/1024/1440/1920px·keyboard/focus/Escape·반응형은 기존 실제 E2E로 확인한다. [Issue #869](https://github.com/planner77/masterGantt/issues/869).

## Issue #867 — 프로젝트 Issue 초기 조회의 운영 환경 기본값 (2026-11-03)

프로젝트 Issue 목록 최초 표시와 검색 초기화는 서버 런타임 `PROJECT_ISSUE_DEFAULT_STATUS_FILTER` 설정을 따른다. 유효 값은 `all|open|registered|in_progress|completed`; 미설정/빈 값·잘못된 값의 기본은 `all`이다. 운영자가 지정한 기본값은 UI 초기/초기화에서만 사용하며 사용자의 수동 선택, 조회 API의 미지정 status=all, 기존 업무 상태/논리 삭제·전체 KPI를 변경하지 않는다. Docker Compose에서 app 환경으로 전달한다. 세부 계약 [#867](https://github.com/planner77/masterGantt/issues/867).

## Issue #822 — 일정 본문의 세로 밀도

Project 일정 Grid/Chart 본문의 Ctrl+휠은 행 높이·Grid 본문 글꼴·Task bar를 함께 조절한다. 아래 방향은 축소, 위 방향은 최초 표시 크기까지 확대하며 두 영역은 같은 로컬 상태를 사용한다. 일반 휠·외부 browser zoom·입력/모달을 보호하고 날짜축 단위·가로폭 및 canonical 일정/API/DB/revision·Export를 변경하지 않는다. 같은 Gantt 세션의 view 전환 상태와 기준 Task 위치를 기존 coordinator로 보존하며 터치 가능한 환경은44px 목표를 우선한다. 세부 입력·단계/하한·검증은 [Project UX](PROJECT_UX.md)와 [#822 Work Packet](exec-plans/active/ISSUE_822.md)을 따른다.

## Issue #809 — Resource 차트와 원본 근거

리소스의 단일 작업면에 기간별 계획/Capacity·개인 과투입, 개인/Group/Role/등급 업무 집중, Resource×Milestone/공정/WorkArea/설비/System 기여의 세 분석 시각을 제공한다. 같은 source/snapshot/scope/unit의 그래프·접근 가능한 표·원본 Task/Assignment·일정 이동을 연결한다. 기간/목록은 제한된 window/정렬/페이지로 탐색하며 비가산 분류·partial/null/0·선택과 Project 참고·전체 Gate를 보존한다. 기존 보기/Plan/Excel·권한·If-Match·Gantt 상태를 유지하고 새 실적/근태/원가·저장 원장/PRO 의존성을 만들지 않는다. [실행 계획](exec-plans/active/ISSUE_809.md)의 AC1~AC6와 실제 증거를 따른다.

## Issue #553 — Milestone 교환·출력 무손실 인수 (2026-10-25)

#552의 기본 WBS에는 Summary/Task만 표시하고 생산 Timeline marker는 OFF이다. **화면 표시·검색·접힘은 원본 Task/Milestone/Link/Membership, Ready·Completed/공수, revision/권한·Export 범위를 변경하지 않는다**. JSON1.1·Excel은 canonical 데이터를, SVG/PNG는 기존의 확장 WBS·지원 날짜 범위를 출력하며 완전한 화면 스크린샷이 아니다. Legacy mixed·지원되지 않은 renderer 입력은 무단 누락 없이 fail-closed. [사용자 가이드](MILESTONE_USER_GUIDE.md), [#553 추적표](MILESTONE_TIMELINE_TRACEABILITY.md), [#574 기준선 QA](https://github.com/planner77/masterGantt/issues/574)를 적용한다. #573/#693 ON은 별도 선택.

## Issue #479 — public/private project visibility

Project aggregate has `visibility = public | private`, default public for existing DB and new Projects. The project list remains discoverable and includes visibility. Public Projects remain directly readable in readonly mode; private Projects demand correct exact Password and current same-project edit session before any detailed HTML/API/Task/Dependency/Calendar/Resource/logistics/export read. Unlock uses existing edit session, enabling edit as well. Settings can change visibility under the existing authentication/Origin/If-Match/revision+1 contract; Copy inherits source vis and Template creation can choose visibility. A separate readonly password, user account, RBAC, secret URL or hiding private names are out of scope. [Issue #479 AC and risk](exec-plans/active/ISSUE_479.md).

## Issue #785 — 물류 실물 중심 업무와 내부 호환 경계

이 결정은 이전 “Target 보조 호환 UI 유지” 정책을 대체한다. 사용자 업무는 Project 공정·WorkArea·Equipment/System·Task/Summary 직접 연결과 같은 Task/Assignment의 6개 대시보드다. Logistics Target의 생성·목록·검색·편집·필터·진단·Excel 축을 노출하지 않는다. 별도 이름 숨김으로 원본을 읽지 못하게 만들지 않으며 기존 자료는 실물별 출처·coverage·상속으로 조회한다.

동적 whole/subset과 coverage는 기존 직접 관계만으로 완전 표현할 수 없어 원본 그래프를 내부 읽기 호환으로 보존한다. 공개 전용 경로는 퇴역하고 새 resource/WBS 계약은 실물 v2다. 지원 Copy/Template는 내부 원본을 원자 보존하고 JSON1.1 미지원은 명시 거부한다. 안전한 레거시 출처 자체 편집·운영 소비자/DB 실측·파괴적 정리는 별도 미완료 경계이며 전체 수용 완료를 주장하지 않는다. 구현/검증 상태·AC1~AC10은 [#785 Work Packet](exec-plans/active/ISSUE_785.md)을 따른다. 아래 이슈별 최초 UI 설명은 역사이며 이 절과 충돌하면 이 절이 우선한다.

## Issue #556 — 일정 상단 P1 경량 정돈

정상 전체 일정에서 열린 Summary 범위가 없으면 범위 탐색 행은 공간을 차지하지 않는다. 열린 Summary가 있거나 invalid 범위이면 명시적인 `전체 일정 보기`와 탭/복구를 유지한다. 중복 visible 일정 제목·정상 교육성 설명을 제거하되 접근 가능한 heading과 마지막 탭 닫기 후 유효 focus, 빈/무일정·저장/오류·복구 상태는 보존한다.

검색·필터에 인접한 `담당자·공수 조회`는 선택 Task 및 선택 Summary의 일반 Task 자손에 배정된 모든 개인을 조회한다. `Summary 전체 담당자·공수`는 현재 Summary 범위 전체의 별도 명령이다. readonly 조회, 정확 Task/Assignment·개인 집합·공수 기준과 원래 조회 복귀를 유지한다. Gantt 내부 일/주·선택·복사/해제·요약 추가·전체 화면은 이동하지 않으며 #552 marker OFF·native Milestone 행0을 유지한다. 전체 툴바 통합 P2는 별도 승인 후속이다. [AC·실측·미검증](exec-plans/active/ISSUE_556.md)을 따른다.

## Issue #762 — 신규 공정·WorkArea 2종 등록

신규 기준정보는 Project 공정과 해당 공정에 직접 소속되는 WorkArea로 구성한다. 분류(BU/Product/Site)·공정 유형·제품 표준·site occurrence·매핑을 필수 선행 단계로 요구하지 않는다. 공정별 구역0개는 정상이며 공정/구역 등록으로 Task·WBS·Target을 만들지 않는다. 공정 ID/parent·Task/Summary 공정0..N·설비의 cross-process 구역0..N·공통/복수 공정 System은 유지한다.

기존 global occurrence/WorkArea와 공유 mapping은 원본 UUID/참조로 보존하고 직접 소속과 구분한다. 이름에 의한 연결·자동 복제·합치기·재귀속은 없다. 직접 구역의 단일 Project/공정 owner, 비활성 신규 연결·사용 중 삭제 차단, project edit/global admin 분리와 원자성을 검증한다. 상세 영향·배포·AC1~AC9/미검증은 [Work Packet](exec-plans/active/ISSUE_762.md)을 따른다.

## Issue #734 — 설비 최상위 동적 조회

Target0에서도 설비 root·작업0/미배정/비활성·유형 선택과 단독 요약을 제공하고 사용자가 하위 축을 추가·삭제·정렬해 두 요구 경로를 구성/복원한다. 설비 원본 정보와 모든 WorkArea0..N·Owner·실제 controls, 고유 Task/공수·등록 수량·전체 Milestone Gate의 범위를 구분한다. 다중 구역/Target/Milestone의 원장 합집합 및 같은 Task 교집합을 유지하고 원본을 복제하지 않는다. 정확 원본 편집·일정 이동/복귀·snapshot stale·readonly/dirty/권한과 5폭 keyboard/overflow는 [#734 Work Packet](exec-plans/active/ISSUE_734.md)의 AC1~AC5로 검증한다.

## Issue #736 — 리소스 중심 분석과 기존 Plan 보존

Target0에서 Resource 단독 및 사용자 선택 공정/WorkArea/설비·System 형제/Milestone 계층을 제공한다. 명시 등록·역할-only·개인 Assignment·비활성 참조를 구별하며 등록이나 역할로 Task/공수/Capacity를 생성하지 않는다. 개인 필터는 같은 Assignment에 적용하고 공유5M/D 중복0·공동담당자 분리·선택80%/Project140%·기존 Calendar/R/M/M null을 보존한다.

기존 기본 현황·Group/Role/등급·Milestone/Target 비교·주월 Plan·일별 상세·개인 Peak/과투입·견적·Excel은 계속 접근한다. 새 문맥의 지원 Excel은 화면과 같은 source/snapshot/selector·원시 Task/Assignment ID·current/project·미산정을 보존하며 행 반복을 재합산하지 않는다. 미지원 조합은 필터를 버리지 않고 명시적으로 거부한다. 정확 원본 편집·선택 밖 원인 수정·기존 상태 복귀 및 readonly/dirty/stale/권한 오류/응답 역전·5폭 keyboard/focus는 [실행 계획](exec-plans/active/ISSUE_736.md)의 실제 검증을 따른다.

## Issue #735 — 물류 시스템 최상위 대시보드

System 인스턴스를 root로 하여 Target0에서 단독 및 사용자 선택 공정/WorkArea/설비/리소스·Milestone 교차 조회를 제공한다. 유형·프로젝트 공통/공정 범위·PI/개발자 속성으로 시스템을 선택한다. 고유 구성 System/설비 원본 수량, 일반 Task/진척/계획공수와 미배정·미설정·full Milestone Gate를 구별하며 공유 경로의 원시 ID/공수를 중복 합산하지 않는다. 작업0·공정0·역할 미설정은 정상 현황/진단으로 남긴다. 실제 관계 없는 Task 공통 연관을 제어관계로 바꾸거나 실적/가동률을 추정하지 않는다. 원본 상세/편집·정확 일정·같은 조회 복귀와 readonly/dirty/stale/error·5폭 접근성은 기존 gateway를 재사용한다. [수용 기준과 증거](exec-plans/active/ISSUE_735.md)를 따른다.

## Issue #733 — 공정&WorkArea 관점

Target0에서 등록 공정/선택 WorkArea를 최상위로 조회하고 단독 요약·설비/System 동급 분기·사용자 Milestone/리소스 교차를 제공한다. 공통 원장·API·renderer를 재사용하며 등록-only/미배정·legacy 출처를 보존한다. 고유 구성 수량과 Task/Assignment·coverage/full Gate의 모집단을 분리하고 다중 경로를 합산하지 않는다. 정확 원본 편집·snapshot stale·원래 보기 복귀·readonly/dirty/error·5폭·keyboard·조회 mutation0/Gantt remount0은 [Work Packet](exec-plans/active/ISSUE_733.md)의 AC1~AC5와 [화면 UX](PROJECT_UX.md#issue-733--공정workarea-대시보드)를 따른다.

## Issue #729 — WBS 다관점 조회·정확 범위

Task/Assignment 원장을 공정·WorkArea·설비·물류 시스템·Resource·Milestone·Group·Role 관점으로 조회하는 versioned opt-in API를 제공한다. root-only 및 순차 단계와 설비/System 형제 분기를 지원하고 등록-only root와 미배정 Task를 보존한다. Task 직접 공정0..N·명시0은 구성/Target/조상에서 채우지 않으며 legacy API의 자동 공정 유도 의미와 구분한다.

고유 원시 합집합 총계·경로별 행 식별·실제 관계 provenance, 한 read snapshot의 문맥/이름/등록/Calendar fingerprint와 bounded 정확 상세/drill을 제공한다. 공유 Milestone/설비/System을 거쳐 다른 Task로 범위를 넓히지 않는다. 미지원 새 spec Excel은 조건을 조용히 버리지 않고 전체 거부한다. 기존 public-read/edit 권한과 source/rows/cells/JSON 한도를 유지한다. [공개 계약](API.md#issue-729--versioned-wbs-다관점-조회), [실행 계획](exec-plans/active/ISSUE_729.md)을 따른다. 공통 구성기/표는 #730에서 이 계약을 소비하며 관점별 추가 기능은 #731~#736의 별도 범위다.

## Issue #726 — Task 직접 물류 연결 우선

기존 기준정보 설비/System CRUD를 그대로 사용하고 Target0개에서도 Task 공정/WorkArea0..N 및 설비/System을 직접 연결·재편집한다. 명시0/legacy null·self/subtree·직접/조상 출처, 공유 원본·역할·제어/조율·사용 중 삭제 방어를 보존한다. 기존 whole/subset/coverage는 내부 호환 해석으로 보존하며 공개 보조 편집 영역은 #785로 폐기한다. Project 편집권과 유형 master 관리자 권한을 구분하고 유형 조회·dirty/pending/stale·권한·canonical 갱신을 같은 흐름에서 보호한다. [Task Editor](TASK_EDITOR.md), [실행 원장](exec-plans/active/ISSUE_726.md).

## Issue #728 — WBS 중심 공통 해석·KPI

Target0을 정상 입력으로 받는 pure Domain 경계가 동일 Task 직접/조상/Target 출처와 개인 Assignment를 고유 ID로 해석한다. 공정·설비·System·Milestone·Resource 관점으로 원본을 복제하지 않으며 무배정 Task와 등록-only 기준정보를 보존한다. 최신 W1/W2 결정에 따라 설비의 타 공정 WorkArea0..N을 허용하고 새 공정 작업범위는 Task 명시 선택0..N만 사용한다. 명시[]를 조상/Target/구성으로 채우지 않고 구형null과 출처/version을 구분한다.

일반 Task 진척/완료/지연, 고유 개인 Assignment 공수, 구성 수량, 등록/배정 인원, 기존 Capacity R 및 Milestone full Gate는 서로 다른 모집단이다. 모든 selector 단계에서 같은 Task/Assignment 범위를 유지하며 소계는 합산하지 않는다. UI·DB writer·신규 endpoint는 이 단위 밖이고 기존 API 의미는 유지한다. 입력·관계·사전은 [WBS 공통 계약](WBS_TASK_LEDGER.md), 실제 검증은 [#728 Work Packet](exec-plans/active/ISSUE_728.md)을 따른다.

## Issue #725 — Target 없는 공정·WorkArea 관리

`기준정보 → 공정&WorkArea`에서 Project 자유 공정/occurrence 매핑과 공통 Process Type/제품 표준/사업장 공정/WorkArea를 구분해 등록·검색·정렬·활성/비활성·사용처·안전 삭제·명시 표준 적용을 제공한다. 공통 변경은 독립 관리자, Project 매핑과 설비는 Project edit 권한으로 검증한다. Target0개에서 동작하며 Task/Target를 자동 생성하지 않는다. 미분류 legacy Project의 무관한 작업·설비 편집은 유지한다.

공정 WorkArea0..N, WorkArea 실제 단일 소유, 설비 WorkArea0..N(타 공정 포함)을 typed 관계로 보존한다. Equipment.processId는 주 관리 공정이며 관계 해제는 설비/Task 삭제가 아니다. E10의 다중 구역 관련 수량은 각10이어도 고유 총량은10이다. Task 직접 공정0..N은 사용자가 선택하며 Equipment/System/WorkArea/Target에서 자동 유도하지 않는다. 명시0개와 구형 null을 구별하고 직접 WorkArea는 선택 공정·실제 소유권·self/subtree를 검증한다.

migration0028·canonical DTO·Task 직접 API·Copy/Templatev4·미지원 일정 JSON/Excel no-loss를 같은 변경 단위로 제공한다. 공통 Task Editor 화면은 #726, 해석/집계는 #728/#729, `/manual` 제품 화면은 #720 범위다. [API](API.md#issue-725--target-없는-공정workarea-직접-문맥), [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md#issue-725--공정workarea와-설비-구역-관리), [실행 원장](exec-plans/active/ISSUE_725.md)에서 지원과 실행 증거를 구별한다.

## Issue #727 — 프로젝트 리소스 등록과 작업 배정 분리

`기준정보 → 리소스`는 기존 전역 Resource ID를 프로젝트에 명시 등록한다. 미배정 등록자도 저장·새로고침 후 유지하며, 등록 관계는 ACL·Task 배정·실제 수행/근무 실적이 아니다. 같은 사람을 두 Project에 등록하거나 Project Copy/지원 Template를 사용해도 전역 사람 수는 증가하지 않는다.

등록 목록은 명시 등록과 기존 개인 Task 배정·설비 Owner·시스템 PI/개발자 역할로 발견한 사용자를 출처와 함께 제공한다. 전역 전원을 프로젝트에 자동 편입하거나 기존 사용을 자동 명시 등록하지 않는다. 등록-only/역할-only/개인 배정/배정했으나 진척0/비활성을 구분하며 등록 인원과 Task 배정 인원을 따로 표시한다. Group 소속만으로 Task 개인 배정을 창작하지 않는다.

Project 편집 세션·Origin·strong If-Match 및 원자 revision으로 등록·해제한다. 최신 사용이 있는 해제와 참조 중 전역 삭제를 막고 기존 배정/역할 이력을 자동 삭제하지 않는다. 등록·해제만으로 Task/Assignment/투입률/계획공수/Calendar·기존 Capacity R 변경은 0이다. [API](API.md), [화면](PROJECT_UX.md#issue-727--프로젝트-리소스-등록), [Work Packet](exec-plans/active/ISSUE_727.md)을 따른다.

## Milestone 표시 정책 변경 — marker-OFF WBS 우선 (#548, 2026-10-15)

[Milestone Presentation Policy](MILESTONE_PRESENTATION_POLICY.md)에 따라 기존 #459~#464 Stage Gate·소속·진척·Ready/Completed·Resource/Target 집계 의미는 유지한다. **#552의 필수 제품 목표는 native Grid/Chart Milestone 행·Bar 0, 상단 Timeline marker OFF**이며, 기존 Dashboard·Task 소속 검색·Editor/관계·숨은 canonical 원본·Copy/Export를 보존한다. #551의 앱 소유 marker lane을 삭제하거나 기본 ON으로 전환하지 않는다. marker ON은 #552/#553/#574 baseline 수용 이후 #573 기술 검증·[#693](https://github.com/planner77/masterGantt/issues/693) 별도 구현/승인으로 최후에 판단한다. #667은 marker 기능을 포함하지 않는 최신 main의 Gantt 상태 정합성 통합을 먼저 담당한다. 기존 과거 #196/#462/MT1 설명은 현재 UI 및 결정 이력이고, 이 새 목표의 구현 완료 증거가 아니다.

---

# Requirements baseline

## Issue #724 — 일정·대시보드·기준정보 탐색

Project Workspace의 상위 탐색은 `일정 / 대시보드 / 기준정보`다. 대시보드 하위는 `KPI / Milestone / 공정&WorkArea / 설비 / 물류 시스템 / 리소스`, 기준정보 하위는 `공정&WorkArea / 설비 / 물류 시스템 / 리소스`를 정확한 순서로 제공한다. 기존 KPI·Milestone 추가/관리·Resource/Plan/Excel·물류 통합 조회와 원본 편집은 같은 ID/API/editor를 재사용한다. 물류 실물과 Task를 직접 연결하며 폐기된 별도 그룹 UI나 숨은 자동 생성을 제공하지 않는다.

일정의 `전체 프로젝트` 중복 하위 탭만 제거한다. 전체 WBS 기본·명시 복귀·여러 열린 Summary 범위·선택/닫기 fallback·`rootTask` 공유 링크·scope별 필터를 유지한다. 일반 일정/조회 복귀는 명시 전체 scope 선택과 구분한다. 한 번에 단일 root인 기존 계약을 복합 root union으로 확대하지 않는다.

탭 왕복으로 canonical write/Task·Assignment 복제를 만들지 않고 Gantt 인스턴스·Day/Week·scroll·선택·fullscreen·marker OFF를 보존한다. 숨은 panel의 focus/접근성을 차단하고 Task/Assignment/Milestone 편집기는 비활성 일정 안에 가두지 않는다. 기준정보의 Resource는 기존 전역 관리자 인증과 Project 편집 권한을 구분한다. 새 CRUD/집계/참여 원장은 #725~#736 후속이며 N1은 기존 기능과 공개 통합 계약을 제공한다. [현재 화면/이관표](PROJECT_UX.md#issue-724--일정대시보드기준정보-현재-workspace-계약), [Work Packet](exec-plans/active/ISSUE_724.md)을 따른다.

## Issue #623 — Resource 우선 MVP의 Q1 수용 Gate

기초 공정/Target/Task 연결부터 Resource·Plan·정확 원본 편집·Excel까지 shared canonical fixture와 실제 API/Chromium/OOXML로 통합 재검증한다. 기존530·same-binding/member·T0/A/R·nullable·같은 snapshot·권한/원자성/복귀를 보존하고 fresh/legacy migration·Copy/Template·backup/restart·format 경계를 검증한다.

[수용표](TARGET_RESOURCE_ACCEPTANCE.md)는 요구사항↔Issue↔AC↔test↔문서↔exact-head 원격 인계를 연결한다. [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md)와 [운영 절차](TARGET_RESOURCE_OPERATIONS.md)를 제공한다. 이번 로컬 후보/PR CI 시작은 최종 M2/Owner ACCEPT·main artifact 완료가 아니며 #624/V1이 미완료인 Epic 전체를 종료하지 않는다.

## Issue #622 — Target Resource Plan 및 Excel

Target 조건은 선택 공수만 제한하고 기존 개인 모집단 R·Calendar·고유 resource-day Capacity를 유지한다. 같은 개인의 선택80%/해당 Project 전체140%와 Target 밖 정확 Assignment 원인을 구별한다. 일별 Peak/개인 초과/unknown을 Group 평균이나 기간 합계로 숨기지 않으며 nonadditive distinct 상태는 전체 집합에서 재계산한다.

Plan 상세에서 기존 정확 Assignment/Task Editor로 수정·복귀하고 동일 snapshot으로 갱신한다. opt-in Resource Excel은 current 또는 명시 Project 전체 조건과 동일 raw M/D·M/M·null/ID·Target/공정/WorkArea/member provenance를 출력한다. 수량을 공수에 곱하지 않고 Target 소계는 원가 배분이 아니다. 기존 읽기/편집 권한·stale·formula/크기 예산을 유지한다. #623 종단 수용·정식 release는 별도이며 [R4 Work Packet](exec-plans/active/ISSUE_622.md)의 실제 검증 상태를 따른다.

## Issue #621 — Resource–Target 다관점·동일 원본 편집

기존 Resource 탭은 Group/Resource→Target 계층·역방향·Group/Resource×Target 비교와 같은 server filter를 사용한다. 서버 선택 총계/전체 Project 참고·중첩 비가산·partial/unset·정확 분모는 접힘/페이지로 바꾸지 않는다. 표시 행 key와 canonical Task/Assignment/Target ID를 구별한다.

실제 Task는 기존 Editor, 개인 Assignment는 기존 Resource 편집, Target 구성은 #618 composer에서 수정한다. 정확 Assignment는 기존 PUT의 `editAssignmentId`로 선택 row만 갱신해 ID·공동담당자 원본을 보존한다. 가상 헤더/총계·정렬/보기/필터는 canonical mutation0이다. 서버 권한/Origin/strong If-Match와 dirty/pending/stale guard, 같은 원본 저장 후 report 재검증·유효 scope/focus 복귀를 유지한다. 새 Gantt/PRO/별도 원장은 만들지 않는다. #622 Target Plan/Excel·#623 종단 수용은 별도이며 실제 결과는 [R3 Work Packet](exec-plans/active/ISSUE_621.md)을 따른다.

## Issue #620 — Resource–Target 보고 API

기존 Resource 보고 API는 Target·공정 occurrence/Process Type·WorkArea·typed instance 조건과 Group/Resource/Target projection을 선택적으로 지원한다. 같은 binding/member 및 같은 개인 Assignment 조건, T0 미배정 진단, null/partial·중첩 소계와 distinct 전체를 보존한다. Target 없는 기존 호출은 하위 호환이며 legacy 직접 shared MCS를 Target 연결로 추정하지 않는다.

Task/Assignment와 Target·기준정보를 동일 read transaction에서 읽고 참조 fingerprint를 report/detail/drill 공통 identity에 포함한다. 이전 report와 변경된 Target/master를 섞어 성공하지 않고 stale409로 재조회한다. exact Assignment drill은 source 교집합을 유지하며 공동담당자를 추가하지 않는다. 예산 초과는 절삭 총계 없이422로 거부하고 기존 public read 및 보호 mutation 경계를 유지한다. 기존 Plan 선택 demand는 Target 교집합을 반영하되 R/전체 Project 부하를 보존한다. 새 UI·Target별 Plan 행·Excel 시트 및 종단 수용은 별도 #621~#623이며 [API](API.md), [R2 Work Packet](exec-plans/active/ISSUE_620.md)의 실행 상태를 따른다.


## Issue #619 — Target 관련 계획 공수 분석

기존 Resource KPI 계산은 한 Project canonical Task/개인 Assignment/Resource 분류/Calendar 및 #617 Target binding 해석 결과에 Target·공정·WorkArea·typed instance 조회 축을 추가한다. 같은 Target binding 안에서 member 조건을 만족해야 하며 ACS-only subset을 같은 Target의 AMR로 확대하지 않는다. 같은 축은 OR, 다른 축은 AND이고 개인 Group/Role/grade는 같은 개인 Assignment 조건이다.

관련 계획 M/D·M/M, 할당 Task/Resource, 완료/진행/지연·duration 가중 진척, 미배정/공수 미설정을 제공한다. Target 소계는 중첩될 수 있고 선택 전체는 고유 `(projectPublicId,assignmentId)` 원시합으로 계산한다. 실적/원가 기여/잔여공수를 추정하거나 설비 수량을 공수에 곱하지 않는다. Target 미연결·legacy 직접 연결·공통 범위·무구역·공정 미매핑을 구분하고 T0 진단 및 full Milestone Gate를 유지한다.

R1은 pure domain 계약이며 사용자 UI/API/Excel 지원을 뜻하지 않는다. #618 최소 UI와 #620~#622 공개 및 #623 종단 수용은 별도다. 세부 계약과 검증 상태는 [Resource KPI](RESOURCE_KPI_DASHBOARD.md), [Work Packet](exec-plans/active/ISSUE_619.md)을 따른다.

## Issue #538 — 프로젝트 기준정보 관계 (후속 계약)

#289의 독립 선택/cascading 비범위 기록은 당시 범위에 한정된다. #538부터 사업부→제품→사업장/법인 관계를 Project Master의 추가 Source of Truth로 관리한다.

- 사업부 1개에 0..N 제품, (사업부,제품) 1개에 0..N 사업장/법인을 연결한다. 같은 제품은 여러 사업부에서, 같은 사업장/법인은 여러 사업부·제품 조합에서 안정 ID를 공유할 수 있다.
- Project 분류 값은 기존 nullable 단일 ID 3개이며, 전체 미지정과 사업부만 지정 및 사업부+제품만 지정이 가능하다. 제품은 사업부 없이, 사업장/법인은 두 상위 선택 없이 지정할 수 없다.
- 신규 지정/변경 시 반드시 활성 item + 유효 관계를 선택한다. 이미 저장된 legacy/비활성/부분 참조는 관계 변경이 없는 메타데이터 편집·조회·복사에서 보존한다. Template 신규 생성 시에는 관계를 검증한다.
- 연결 해제 시 그 관계를 참조하는 Project가 있으면 409로 거부한다. 제품 관계는 하위 사이트 연결이 남아 있어도 해제 불가다. Project row를 자동 수정하거나 관계를 임의 추정하지 않는다.
- Server 검증을 권위로 하며 UI 필터는 편의용이다. SVAR Task/일정/Resource·물류 도메인은 변경하지 않는다.

## Issue #492 — Grid/Chart 작업 Hover Tooltip

Project 일정의 Grid 작업 행과 Chart Task/Summary/Milestone에 마우스를 올리면 같은 작업 정보를 Tooltip으로 제공한다. 첫 줄은 canonical 작업명, 다음 줄은 canonical 시작일·종료일이며 기존 공통 locale 날짜 formatter를 사용한다. `start/end=null`인 작업은 `—`로 표시하고 SVAR가 date-less Summary를 렌더하기 위해 사용하는 내부 anchor 날짜를 사용자 일정으로 노출하지 않는다.

Tooltip은 조회 전용이며 readonly/edit, Day/Week, fullscreen, WBS 범위 탭에서 동일 계약을 유지한다. 표시를 위해 Gantt를 remount하거나 canonical Task/Link/Calendar/revision을 변경하지 않으며 click/double-click/context menu/drag/dependency hit area를 가로채지 않는다. SVAR 공식 Tooltip API를 우선 검토하되 설치 버전에서 인수 기준을 안정적으로 충족하지 못하면 기존 Gantt DOM target 계약과 app-owned overlay를 사용한다. 상세 UX/검증은 [Project UX](PROJECT_UX.md), [UI/UX Guidelines](UI_UX_GUIDELINES.md), [Test Plan](TEST_PLAN.md)을 따른다.

## Issue #459 — Milestone Stage Gate 통합 계약

Milestone은 프로젝트 일정의 특정 시점 확인 지점이며(Stage Gate는 내부 Ready/완료 판정의 기술 개념), 기존 `type=milestone`, `duration=0` Task identity를 유지한다. WBS 계층, Milestone 소속(Membership), 일정 Dependency는 서로 다른 관계다.

- Task/Summary는 명시적 Primary Milestone을 최대 1개 가지며, 명시값이 없으면 가장 가까운 Summary의 설정을 상속한다. 하위 명시 설정은 상위 기본값을 override하고 해제는 상속 복귀다.
- Membership 변경만으로 Task/Milestone 일정, WBS, Dependency를 생성·변경하지 않는다.
- 실제 작업 실행 제약은 Task→Task Dependency로 표현한다. 서로 다른 Milestone의 member Task 사이에 Dependency가 있어도 이를 Milestone→Milestone Gate로 자동 승격·추론하지 않는다.
- 단계 Gate 제약이 필요한 경우에만 Milestone→Milestone Dependency를 명시한다. 날짜순 표시는 일정 제약이나 Dependency 생성의 근거가 아니다.
- Ready는 전체 effective member Task의 canonical 완료와 직접 선행 Milestone 완료에서 파생하며 Completed와 구분한다. 완료는 자동 전환하지 않고 사용자가 명시하며, Milestone의 소속/Dependency 구조를 바꾸려면 먼저 재개한다.
- Dashboard/물류/Resource/필터가 일부 Task만 보여도 Ready와 단계 전체 진척은 full canonical membership 기준이다. 공수는 기존 일반 Task 개인 assignment를 단계 차원으로만 분류하고 Summary/Milestone/group을 중복 산입하지 않는다.
- JSON/Excel/Copy/Template는 explicit membership을 보존하고 effective/Ready는 서버 파생 projection으로 유지한다.

구현은 #460~#464에 분리되어 있으며 상세 도메인·경로 inventory는 [Milestone Stage Gates](MILESTONE_STAGE_GATES.md), UI는 [Project UX](PROJECT_UX.md)/[Task Editor](TASK_EDITOR.md), 검증은 [Test Plan](TEST_PLAN.md)을 따른다.

## Issue #460 — Milestone 소속과 Milestone Gate

기존 Milestone identity에 Task/Summary 단일 명시 소속과 가장 가까운 Summary 상속을 추가한다. Ready는 duration 가중 작업 진척 및 canonical 완료 상태/직접 선행 Milestone 조건과 구분하고 자동 완료하지 않는다. Milestone의 명시·상속 소속 및 Dependency 구조는 서버 transaction에서 잠근다. Summary는 name/Membership 원자 PATCH만 확장하고 일정 readonly를 유지한다. 신규 mixed Dependency는 거부하며 기존 mixed는 조회·일정·무관 편집·endpoint 불변 수정에서 보존한다. Issue #464에서 전체 Copy/Template/subtree의 명시 row와 상속 의미를 보존하고 Excel 단계 보고 및 JSON1.1 보호 Import/Export를 연결한다. 미지원·완료 경계는 fail-closed로 전체 거부한다. 상세 계약과 경로 inventory는 [MILESTONE_STAGE_GATES](MILESTONE_STAGE_GATES.md)를 따른다.


## Issue #464 — 단계 데이터 보존과 교환

전체 Project Copy와 Template은 모든 explicit membership FK를 새 Task UUID로 remap하고 source를 변경하지 않는다. Template은 이전 snapshot membership omission을 호환하며 leaf/M progress0/not_started를 유지한다. subtree/multi-root Copy는 외부 explicit 제외와 외부 상속/새 destination effective 변화에 사용자 확인을 요구한다. 내부 완전 remap에는 제외 확인이 필요하지 않다. Completed Milestone 복사본은 전체 E/explicit source/incident Dependency endpoint와 역매핑 동일성이 유지되어야 하며 ack로 우회할 수 없다. 기존 Copy Assignment·5000 Task 상한,404/revision/구조 잠금과 원본 Baseline 불변·복사본 Baseline 초기화는 유지한다. Cut은 기존 identity와 row를 이동하고 상속 변화를 재파생한다.

JSON1.1은 taskExternalId/milestoneExternalId 명시 membership, requestedStart/status/description/URL/leaf Baseline와 정보용 source metadata를 제공한다. Summary/Ready/effective/KPI는 서버 파생이며 입력으로 받지 않는다. JSON1.0 순수 validator와 machine schema는 유지한다. Export는 빈 Project와 기존 mixed Link를 모두 표현하지만 새 Import의 mixed는 전체 거부한다. Import는 target Calendar authority, create-only·전체 rollback·새 UUID·revision+1·Origin/session/preview digest/strong revision 재검증을 요구한다. 파일5 MiB/JSON syntax depth64/Task5000/Link20000 및 UTF-8/decoded duplicate key/multipart 전체 검증은 서버에서 수행한다. Resource/물류/권한 데이터와 새 Direct Hyperlink는 이번 교환 범위 밖이다.

Excel은 현재 Dashboard filter와 별개인 full Project 기본 Stage DTO를 같은 SQLite read snapshot/revision/catalog/clock에서 받아 원시 E/P·Ready/KPI·공수와 null/M/M 기준을 보고한다. explicit/effective/inherited source 식별자는 Dependency 옵션과 독립해 Tasks에 표시하고 대량 UUID는 하나씩 행으로 기록한다. 기존 cell32767/Stage50000행 한도를 넘으면 전체 거부하며 생략/절삭하지 않는다. workbook은 JSON schedule-stage 파일이나 DB 전체 백업과 구분한다. 상세 [Import 계약](IMPORT_SCHEMA.md), [Excel](EXCEL_EXPORT.md), [API](API.md), [보안](SECURITY.md), [검증](TEST_PLAN.md)을 따른다.


## Issue #430 — Cut/Reparent Dependency 경계 정책

- 단일 Cut source는 선택 Task/Summary와 전체 descendants의 canonical subtree를 이동 집합으로 사용한다. subtree 내부에서 predecessor와 successor가 모두 포함된 Dependency는 Cut을 막지 않으며 Cut → Paste/reparent 후 기존 Link ID, endpoint, type, signed lag/lead를 그대로 유지한다.
- source subtree 경계를 넘는 incoming 또는 outgoing Dependency가 하나라도 있으면 Context Menu Cut, Ctrl/Cmd+X, cut clipboard Paste와 서버 reparent를 동일하게 제한한다. 판정은 Link 양 endpoint의 subtree 포함 여부 XOR로 정의한다.
- Paste anchor가 별도의 Dependency endpoint라는 사실만으로 before/after Paste를 막지 않는다. 다만 `child` Paste가 linked leaf anchor를 Summary로 전환해야 하는 경우 기존 보호를 유지한다.
- Cut은 계속 단일 target이며 viewRoot, self/descendant, scoped-view 탈출, cycle, cross-Project, edit session/Origin/If-Match/revision 보호를 유지한다. Delete/Convert/Indent/Outdent의 기존 Dependency guard와 #378/#384 Copy 정책은 변경하지 않는다.
- UI의 enabled/disabled, keyboard shortcut과 서버 mutation은 동일 boundary 의미를 사용한다. [UX](PROJECT_UX.md), [API](API.md), [Relations](TASK_RELATIONS.md), [Test Plan](TEST_PLAN.md)을 따른다.

## Issue #384 — 다중 선택 Copy/Paste

앱 소유 선택 집합을 canonical WBS 순서와 선택 ancestor 규칙으로 정규화하여 여러 root·전체 자손을 한 번씩 복사한다. Copy 집합 내부 Dependency만 새 Task/Link identity로 함께 복제하며 외부 관계는 제외한다. Root block의 before/after/child 삽입·Scheduling·Summary·revision +1은 하나의 원자적 명령이다. 기존 단일 taskId Copy는 호환하고 신규 taskIds를 지원한다.

선택 checkbox·Ctrl/Cmd·Shift·Context Menu·keyboard Copy는 같은 집합을 사용한다. scoped view/필터 변경은 selection을 정리하고 clipboard를 폐기하며, collapse는 선택을 유지한다. 다중 Cut/Delete/Edit/Move·cross-Project·Resource/Logistics 복제 확대는 제외한다. 기존 copied Baseline null 초기화·원본 불변, 빈 Summary null, session/Origin/If-Match/Project 격리와 Assignment 전체 거부를 유지한다. [실행 계획](exec-plans/active/ISSUE_384.md)과 [API](API.md)를 따른다.

## Issue #329 — 미사용 Resource / Resource Group 안전 삭제

- Resource Catalog 관리자는 어떤 Project에도 참조되지 않은 Resource와 Resource Group만 영구 삭제할 수 있다.
- Resource usage는 Task assignment, 설비 담당 역할, 시스템 PI/Developer 역할, Resource Calendar를 모두 포함하며 Group usage는 Task group assignment와 Group Calendar를 포함한다.
- Group membership은 Project usage로 보지 않으며 안전 삭제 시 membership row만 원자적으로 정리한다. Resource 삭제가 Group을, Group 삭제가 Resource를 삭제해서는 안 된다.
- Catalog 조회의 삭제 가능 상태는 UX 힌트이며 서버 DELETE는 관리자 session, Origin, catalog `If-Match`와 최신 Project usage를 같은 transaction에서 다시 검증한다.
- 사용 중 항목은 구조화된 409로 거부하고 실패 시 대상/membership/catalog revision에 부분 변경이 없어야 한다.


## Issue #378 — Subtree Copy 내부 Dependency 복제

- Task 또는 Summary subtree Copy 집합 안에 predecessor와 successor가 모두 포함된 Dependency Link는 새 Task ID에 맞춰 복제한다.
- 복사 집합 경계를 넘는 외부→내부, 내부→외부 Link는 기본적으로 복제하지 않아 원본 주변 일정과 복사본을 암묵적으로 결합하지 않는다.
- 복제 Link는 새 ID를 사용하고 type(FS/SS/FF/SF)과 signed lag/lead를 보존한다.
- copied leaf는 requestedStart/duration/scheduleMode를 보존하고 Project Calendar + 기존 Dependency engine으로 effective schedule을 다시 계산한다. 원본 effective date를 requestedStart로 사용하지 않는다.
- Task/Link 생성, dependency 재계산, Summary 파생, revision +1은 하나의 서버 transaction이다. 실패 시 부분 Task/Link를 남기지 않는다.
- linked Task의 Copy 및 copy-clipboard의 before/after Paste를 허용하고, #335부터 linked Task/subtree의 **same-parent sibling reorder**(Context Move Up/Down, Grid before/after)도 허용한다. #430부터 다른 parent로 가는 단일 Cut-Paste/reparent는 **source subtree 내부 Dependency만 존재할 때 허용**하고 경계를 넘는 incoming/outgoing Link가 있으면 제한한다. Indent/Outdent/Delete/Convert와 linked leaf anchor의 child Paste 보호는 유지한다. Resource assignment copy 정책은 별도 범위다.


> **Issue #8 전송 정책:** production 기본값은 HTTPS다. `ALLOW_INSECURE_HTTP=true`와 canonical HTTP `APP_BASE_URL`을 함께 설정한 내부망은 production HTTP도 지원한다. 시작·readiness·공유 URL·모든 인증 경로는 같은 정책을 사용한다. `SESSION_COOKIE_SECURE`는 미사용 예약값이며 제거했다. HTTP에서는 `mastergantt_edit`, HTTPS production에서는 `__Host-mastergantt_edit; Secure`를 사용하고 HttpOnly·SameSite=Strict·Path=/·TTL 및 Domain 미설정을 유지한다. 아래 과거 검증 이력의 HTTPS-only 표현은 당시 기준이다. 현재 운영·전환 절차는 [HTTP_OPERATION](HTTP_OPERATION.md)을 따른다.


상태: 요구사항 기준선, 2026-09-14 UX 변경 포함. W01–W07, W20–W22의 구현 상태는 [실행 계획](exec-plans/active/PLAN.md)과 개별 검증 기록을 함께 본다. W22 main/PR/release Actions, commit/release digest의 원격·로컬 smoke와 SBOM/provenance 조회는 PASS했다. D05는 현재 private 요금제의 ruleset 미강제 위험 수용과 GitHub Artifact Attestation 비활성으로 결정됐다. 최상위 근거는 사용자 지침과 [AGENTS.md](../AGENTS.md)다.

Issue #9/#10/#11/#18/#21의 현재 UX·API 사용 경계·보충 테스트 계획은 [PROJECT_UX.md](PROJECT_UX.md)를 따른다. 과거 W24의 권한 기반 삭제 버튼 표시와 부모 전환 확인 창은 아래 R31/R32로 대체한다. 이번 변경의 원격 검증은 PR #23의 최종 head/run 기준이며 과거 Wxx PASS를 전용하지 않는다.

## Confirmed

| ID | 요구사항 | 상세 계약 / 검증 |
| --- | --- | --- |
| R01 | Project 생성: name, description, edit password | [API](API.md), [DB](DB_SCHEMA.md) |
| R02 | 내부 PK와 안정적인 public ID 분리; `/projects/{publicId}` | API, DB |
| R03 | Direct access 기본 Readonly; password 인증 후 Edit | [Security](SECURITY.md) |
| R04 | 검증된 password derivation; 원문 password/secret 저장·로그·URL 금지 | Security |
| R05 | 모든 기존 Project mutation에서 server-side project edit session 검증 | API, Security |
| R06 | SVAR React Gantt Core와 공식 API 우선, 구현 전 현재 공식 자료 확인 | [Research](RESEARCH.md), [기능 Matrix](PRO_FEATURE_MATRIX.md) |
| R07 | PRO 비공개 구현 복제 금지; 독립 Scheduling Domain | [Scheduling](SCHEDULING_ENGINE.md) |
| R08 | Calendar, weekend, holiday, duration, summary, dependency 재계산, WBS | 초기 W06/W07/W08/W09 단계 표기는 역사 기록. 현재 FS/SS/FF/SF 및 lag/lead와 연결 Task 변경 재계산은 [Scheduling](SCHEDULING_ENGINE.md), [API](API.md), #200/#202/#258 기준 |
| R09 | SS/FF/SF 및 lag/lead는 #200/#202 지원, Baseline 필드와 연결 Task 복사는 #258 지원. CPM/slack, grouping/resource leveling, rollup/split는 후속 검토 | [기능 Matrix](PRO_FEATURE_MATRIX.md) |
| R10 | SQLite, Prisma 금지, better-sqlite3 우선; Route→Service→Repository→DB | [Architecture](ARCHITECTURE.md), DB |
| R11 | SQL migration, parameter binding, FK와 index, 실제 DB Git 제외 | DB |
| R12 | DRM 우회 금지, 원본 Workbook 직접 웹 업로드·clipboard 가능 가정 금지 | [VBA](VBA_EXPORT.md) |
| R13 | 승인된 Excel/VBA→필요 데이터만→JSON 우선, CSV fallback | VBA, [Import Schema](IMPORT_SCHEMA.md) |
| R14 | 실제 Excel/VBA POC를 전체 Import 구현보다 먼저 수행; PASS/FAIL/BLOCKED/UNKNOWN | VBA |
| R15 | Header name mapping, stable externalId, parent/dependency, 날짜·진척·한글 정규화, 오류 행 보고 | VBA, Import Schema |
| R16 | `schemaVersion`; Backend/Excel 공동 계약, Manager 최종 책임 | Import Schema |
| R17 | Parsing→Validation→Preview→Mapping→Business validation→Import; 서버 재검증과 원자적 저장 | [Import/Export](IMPORT_EXPORT.md), API |
| R18 | Web XLSX export는 Backend, ExcelJS 우선 검토, PRO export 비의존 | Import/Export |
| R18a | Gantt SVG/PNG 내보내기는 canonical snapshot으로 전체 Grid+Chart 또는 지정 기간 Chart만 생성한다. 기간은 작업 필터가 아니며 SVG/PNG는 동일 geometry를 사용한다. | [IMAGE_EXPORT](IMAGE_EXPORT.md), API, Project UX |
| R19 | Phase 1 Project/Tasks/Dependencies sheet와 APP_BASE_URL 기반 직접 hyperlink | Import/Export |
| R20 | Phase 2 날짜 cell 기반 별도 Gantt sheet; Phase 1 안정화 후 | Import/Export |
| R21 | Dockerfile/compose/.dockerignore/.env.example, 단일 instance, 영속 volume | [Deployment](DEPLOYMENT.md) |
| R22 | Native compatibility, health, permission, restart persistence 검증 | Deployment, [Test Plan](TEST_PLAN.md) |
| R23 | Root Manager 통합, 전문 Agent 필요 시 위임, 소유 파일 분리, 독립 QA | [실행 계획](exec-plans/active/PLAN.md) |
| R24 | 구현별 build/typecheck/tests/security/persistence/docs/QA/Manager review | Test Plan |
| R25 | Project List/Create/Gantt/Unlock/Import/Export UI, 명확한 loading/error 상태 | Architecture, API |
| R26 | 반복 build/typecheck/lint/unit·integration/browser/container 검증을 GitHub Actions로 자동화 | [CI/CD](CI_CD.md), [Test Plan](TEST_PLAN.md) |
| R27 | `package.json` 기준 Semantic Version과 일치하는 Git tag에서만 GHCR image 게시; exact version/digest로 테스트 가능 | CI/CD, [Deployment](DEPLOYMENT.md) |
| R28 | PR read-only, publish 최소 권한, Action SHA/base digest pin, pre-publish candidate, SBOM/provenance와 registry digest smoke 뒤 exact promotion | CI/CD, [Security](SECURITY.md) |
| R29 | Project 화면은 Demo 목록 없이 좌측 계층 Task Grid와 우측 동기 Gantt Chart를 단일 SVAR Core로 표시; 빈 일정과 생성 직후에도 양쪽을 유지하고 Desktop viewport 폭·높이를 활용하며 좁은 화면은 내부 scroll로 접근 | [Architecture](ARCHITECTURE.md), [Test Plan](TEST_PLAN.md) UI03–UI10 |
| R30 | 모든 품질 gate를 통과한 `main` commit은 임시 GHCR `ci-<full SHA>` image를 게시해 exact digest로 image policy, readiness, Project/Task authorization 저장과 restart persistence를 검증한 뒤 package version을 삭제한다. Semantic release는 registry `sha-*` candidate를 만들지 않고 local candidate PASS 후 exact SemVer를 직접 게시·검증하며 stable release만 exact/rolling tag로 보관한다. | [CI/CD](CI_CD.md), [Deployment](DEPLOYMENT.md), [Test Plan](TEST_PLAN.md) CI09–CI10 |
| R31 | Project 목록은 표/Grid이며 삭제 버튼은 항상 표시한다. 클릭 뒤 새 비밀번호 검증이 성공한 경우에만 기존 보호 DELETE를 호출한다 (#10). | 기존 유효 세션만으로 입력 절차를 생략하지 않는다. 최신 이름/revision 경고, If-Match·Origin·session과 종속 일정·session 원자 삭제 유지. [UX 계약](PROJECT_UX.md) |
| R32 | SVAR Grid Header `+`는 최상위, 행 `+`는 선택 행의 하위 작업 추가. 이름을 묻지 않고 `새 작업`으로 서버 인증·revision 검증 후 저장한다. 첫 하위 추가의 Summary 전환 확인 팝업도 생략한다 (#11). | 일반 leaf에는 `convertParentToSummary: true` 명시, Milestone 금지·서버 원자 검증·상위 집계 유지. [UX 계약](PROJECT_UX.md) |
| R33 | 외부 ID column 표시/숨김 선택, 작업 생성 시 시작일·기간을 묻지 않고 제출 시 오늘·1일 자동 적용, Chart 토/일 구분 | 오늘은 브라우저 local 날짜, Auto 근무일 보정 유지; Milestone은 기존 0일 계약. 후속 검증은 PENDING_TESTS.md |
| R34 | 날짜·시간 표시는 사용자 locale을 따르며 저장 date-only/UTC instant 계약은 변경하지 않음 | locale/TZ 경계 테스트; 날짜 문자열을 UTC instant로 파싱해 전날로 표시하지 않음 |
| R35 | Project 설정은 헤더 버튼으로 여는 별도 modal이다. 프로젝트명 아래 Revision/시간대/휴일/작업/연결 및 펼침 설정을 표시하지 않는다 (#9). | 기존 정보 저장·비밀번호 변경·편집 종료 유지. Project 및 Grid/Chart header와 내부 scroll, 설정 열기/닫기 geometry·인스턴스 검증 |
| R36 | Grid/Chart 상단의 별도 ‘작업 추가 또는 삭제’ 패널 제거; 생성은 native Grid `+` 사용 | 기존 패널의 Task 삭제 UI도 제거, 서버 삭제 API와 Project 목록 삭제는 유지. 후속 검증은 PENDING_TESTS.md |
| R37 | Grid Column Header 우클릭에서 표시할 데이터 열 선택; 외부 ID 기본 숨김, 별도 토글 버튼 제거 | 작업/외부 ID/시작/기간 대상, 마지막 데이터 열은 유지. `+`는 권한 기반 action. 선택은 workspace 내 유지하며 reload 시 기본값 |
| R38 | 정상 작업 추가의 대기·성공 동안 동일 Gantt 인스턴스와 기존 화면 상태 유지; 문서 navigation/전체 loading 및 action 열 너비 변화 방지 | [Issue #3](ISSUE_3_REVIEW.md). 서버 canonical snapshot·중복 요청 차단·명시적 오류 복구 유지; 성공 알림은 focus를 빼앗지 않음 |
| R39 | 정상 안내는 일시적 overlay Toast, 오류는 우측 상단 미확인 표시와 별도 복사 가능한 알림함으로 분리한다 (#18). | 오류는 성공/Toast 타이머로 삭제하지 않음. 공간·scroll·focus·Gantt 유지, locale 시각, 안전한 metadata만 허용. [UX 계약·보충 테스트 계획](PROJECT_UX.md) |
| R40 | 목록 각 행과 상세 헤더에서 Readonly도 프로젝트 링크를 복사할 수 있다 (#21). | 검증한 APP_BASE_URL과 publicId 기반 절대 URL. 이름 변경 후 유지, query/hash/secret 제외, 같은 세션 권한 유지/새 세션 Readonly, mutation 없음 |
| R41 | Clipboard 성공 확인 후에만 성공 안내를 한다. secure context에서 modern Clipboard API가 있으면 그 결과를 우선하고, API 자체가 없거나 insecure HTTP이면 같은 사용자 동작에서 legacy copy 호환 경로를 시도한다 (#18/#21/#364). | modern API의 명시적 권한 거부/reject는 legacy로 우회하지 않으며, 두 경로 실패 시 선택 가능한 읽기 전용 내용과 수동 복사/재시도를 제공한다. 앱은 clipboard 읽기 권한을 요청하지 않음. 오류·fallback·키보드·좁은 화면 검증. [UX 계약](PROJECT_UX.md) |
| R42 | Grid와 Chart의 실제 작업 우클릭 메뉴에 `작업 삭제`를 제공한다 (#31). 하위 작업이 있으면 선택 작업+모든 깊이의 자손 수와 총 삭제 수를 보여주고 명시적 확인 후에만 원자적으로 삭제한다. | 취소 전 DELETE 0회, server persisted hierarchy 재계산, edit session/Origin/If-Match 유지, `includeDescendants=true`, revision 1회 증가. 선택 범위 밖 Summary가 비어도 유지하며(#345), Link 보호는 유지한다. [Issue #31 당시 기록](ISSUE_31_REVIEW.md) |
| R43 | Project 작업 캘린더는 KR/CN/VN/PH/TH/MX/US 국가 규칙을 전체 또는 기간별로 적용하고 Project Custom 휴무와 Resource Group/Resource의 근무·휴무 날짜 예외를 관리한다 (#57/#261). 신규 Project 기본은 KR/FULL_PROJECT, 기존 Project migration은 국가 규칙을 자동 추가하지 않는다. | [Issue #57](ISSUE_57_WORK_CALENDAR.md), [API](API.md), [DB](DB_SCHEMA.md) |
| R45 | Project 목록은 Desktop/Wide에서 일반 Form보다 넓은 가용 폭을 사용하고, 프로젝트명 Link를 primary navigation으로 유지하며 행 command를 accessible overflow menu로 제공한다 (#75). | native table semantics, Link/Button 의미, keyboard/Escape/focus 복귀, 390/768/1024/1440 반응형, 기존 copy/delete 보안 계약 유지. [UX 계약](PROJECT_UX.md) |
| R46 | Task Editor는 작업 정보·리소스·관계·물류 연결 탭으로 정보를 분리하고 body-only scroll, 고정 Footer, keyboard tab navigation, 390/768/1024/1440 반응형을 제공한다 (#74/#187). 관계 탭은 #377부터 편집 가능한 Task/Milestone의 관계 추가·편집·삭제 진입점을 제공한다. | 기존 Task PATCH/revision/권한/dirty/stale, Assignment/물류 저장과 Link API 계약을 유지하며 탭 전환 자체는 mutation을 발생시키지 않는다. Task draft dirty/stale/readonly에서는 relation mutation을 fail-closed한다. [Task Editor](TASK_EDITOR.md), [Relations](TASK_RELATIONS.md), [Test Plan](TEST_PLAN.md) |
| R44 | Calendar 계산은 `Base weekly rule + WORKING/NON_WORKING date exception`을 사용한다. Project Task 일정에는 Project target만, #56 Resource workload에는 Project < Resource Group < Resource 순서로 명시적 WORKING/NON_WORKING 예외를 적용한다 (#261). 같은 계층의 동일 유형은 중복 계산하지 않고 반대 유형은 Calendar 저장과 그룹 구성원 변경에서 원자 거부한다. 상위 결과와 같은 예외는 NO_EFFECT 경고와 함께 저장 가능하며 Task 일정은 바꾸지 않는다. Preview/저장은 edit session+Origin+If-Match를 요구하며 Manual conflict/날짜 충돌은 전체 원자 거부한다. | [Scheduling](SCHEDULING_ENGINE.md), [Test Plan](TEST_PLAN.md) |
| R47 | Project status는 `planned / in_progress / completed`로 저장·조회·편집한다 (#138). 기존 Project는 `in_progress`, 신규 Project와 복사본은 `planned`이며 목록의 기본 보기에서는 완료를 제외한다. | [API](API.md), [DB](DB_SCHEMA.md), [UX 계약](PROJECT_UX.md). 상태 변경에도 edit session·Origin·If-Match와 canonical snapshot/revision 계약을 유지한다. |
| R48 | Grid의 작업명 열에서 편집 가능한 Summary/Task/Milestone 이름을 한 번 클릭해 인라인 편집한다 (#140). Enter·blur는 저장, Escape는 취소하며 서버 canonical 결과로 Grid·Chart·Task Editor 표시를 일치시킨다. | 기존 Task PATCH의 세션·Origin·If-Match·revision·이름 검증을 유지하며 연결 endpoint 이름 제한은 #258에서 해제한다. Summary는 Grid name-only 예외이고 Task Editor의 Summary readonly는 유지한다. [UX 계약](PROJECT_UX.md), [Task Editor](TASK_EDITOR.md), [Test Plan](TEST_PLAN.md) |
| R49 | Project List와 편집 중 Project Workspace에서 Project 상태를 별도 설정 화면 이동 없이 직접 변경할 수 있다 (#177). | 기존 `planned / in_progress / completed` 값과 edit session·Origin·strong `If-Match`·revision+1·canonical snapshot 계약을 재사용한다. List는 세션이 없으면 기존 편집 비밀번호 인증을 수행하고 성공 직후 client-side filter를 재평가한다. Workspace readonly는 표시 전용이며 edit header 변경은 Gantt remount/navigation을 유발하지 않는다. [UX 계약](PROJECT_UX.md), [Test Plan](TEST_PLAN.md) |
| R50 | 프로젝트 재진입 시 Gantt Grid의 Summary 접힘/펼침 상태를 브라우저 localStorage에 프로젝트별로 저장·복원한다 (#201). | v1 스키마, stale ID 로드 시 정규화 저장, Quota/Security 예외 graceful fallback, 동일 브라우저 프로필 복원, DB/API/Revision 불변. [UX 계약](PROJECT_UX.md) |
| R51 | 일반 Task Editor는 요청 시작일·기간(근무일)·요청 종료일을 함께 제공하고 기간↔요청 종료일을 Project Effective Calendar 기준으로 양방향 계산한다 (#368). | requestedEnd는 UI-only draft이며 canonical 저장은 기존 `requestedStart + duration`을 유지한다. Auto 비근무 시작 보정, Manual/비근무 종료 오류, Dependency 적용 뒤 서버 확정 일정 분리, Summary/Milestone 계약 유지. [Task Editor](TASK_EDITOR.md), [Scheduling](SCHEDULING_ENGINE.md), [Test Plan](TEST_PLAN.md) |
| R52 | 하위 작업이 있는 Summary의 Context Menu에서 `최상위로 열기`를 선택하면 새 browser context를 만들지 않고 현재 Project 일정 Workspace의 WBS 범위 탭으로 선택 Summary와 모든 자손만 표시한다 (#373/#399). `전체 프로젝트` 탭은 고정하고 동일 Summary 재진입은 중복 탭 없이 기존 탭을 활성화한다. | `rootTask` deep link/reload/direct-entry와 client-side `filter-tasks`를 유지하며 범위 탭마다 별도 Gantt를 만들지 않는다. canonical snapshot/Dependency/Resource·Logistics와 edit session·Origin·If-Match·revision 계약을 유지한다. 빈 Summary root는 유지하고 삭제/type 변경 root는 invalid 상태·복귀 경로를 제공하며 실제 다른 browser tab의 higher revision은 canonical GET으로 동기화한다. [UX 계약](PROJECT_UX.md), [Test Plan](TEST_PLAN.md) |
| R53 | Grid/Chart 작업 Context Menu의 `Copy ID`는 선택 Task/Summary/Milestone의 canonical `taskId`를 OS clipboard에 복사한다 (#390). | readonly·mutation lock·Dependency 연결 여부와 무관한 조회성 action이며 기존 단일/다중 Task `Copy/Paste` clipboard·선택 집합과 Project revision을 변경하지 않는다. #364 공통 clipboard 호환 경로를 사용하고 실제 자동 복사 성공 후에만 성공 안내하며 권한 거부/자동 복사 실패 시 수동 복사·재시도를 제공한다. [UX 계약](PROJECT_UX.md), [Test Plan](TEST_PLAN.md) |
| R54 | Dependency Link가 연결된 Task/Milestone 또는 linked descendant를 가진 subtree는 **parent를 바꾸지 않는 sibling reorder**를 수행할 수 있다 (#335). #430부터 단일 Cut-Paste/reparent는 source subtree 내부 관계만 있을 때 parent 변경도 허용한다. | Context Move Up/Down 및 Grid same-parent before/after는 Link 여부와 무관하다. Cross-parent Cut-Paste/reparent는 source subtree 경계를 넘는 Dependency가 없을 때만 허용하며 내부 Link ID/endpoints/type/lag를 보존한다. Boundary Link, linked leaf anchor child 전환, Indent/Outdent/Delete/Convert 보호는 유지한다. [UX 계약](PROJECT_UX.md), [API](API.md), [Relations](TASK_RELATIONS.md), [Test Plan](TEST_PLAN.md) |
| R55 | Relation Editor의 관계 추가 후보 검색은 작업명, 외부 ID(`externalId`), 작업 ID(`taskId`)를 모두 지원하고 두 식별자를 명시적으로 구분한다 (#409). | #390 `Copy ID`의 canonical taskId를 그대로 검색할 수 있으며 후보 선택 뒤 실제 Link mutation은 기존 externalId endpoint 계약을 유지한다. Summary/self/already-connected 제외, readonly/dirty/pending/focus 계약은 불변이다. [Relations](TASK_RELATIONS.md), [UX 계약](PROJECT_UX.md), [Test Plan](TEST_PLAN.md) |

R05의 Project 생성은 아직 해당 Project/session이 없으므로 선행 edit session을 요구할 수 없다. 생성에 별도의 same-origin·rate-limit 경계를 적용하고 생성 Project의 session만 발급하는 것은 요구 충돌이 아닌 bootstrap 예외다.

W24의 하위 추가는 일반 Task→Summary 전환에 `convertParentToSummary: true`를 요구한다. Milestone에는 하위를 추가하지 않는다. 당시의 빈 Summary 금지·마지막 child 삭제 거부 정책은 #345의 정식 WBS 컨테이너 계약으로 대체한다. Summary 자체의 drag/resize와 Dependency 보호는 유지한다. #31의 자손을 가진 작업 삭제는 `includeDescendants=true`와 사용자 확인을 요구한다. 일반 하위 Leaf 변경과 subtree 삭제 뒤 살아남은 조상 Summary는 다시 계산하며 집계할 Leaf가 없으면 미산정 Summary로 남는다. #11은 첫 child 추가의 UI 확인 단계를 생략하되 서버의 명시적 부모 전환 계약을 유지한다.

## Issue #345 — Summary 구조와 일정 상태 분리

빈 Summary와 빈 Summary만 중첩된 구조는 유효하다. Root·중첩 Summary를 이름·위치만으로 생성하며 첫 일정 있는 Task/Milestone 추가와 마지막 Leaf 삭제·이동에서 부모의 ID·유형·연결을 보존한다. 일정이 있는 자손이 없으면 auto Summary의 requestedStart/start/end/duration/progress는 모두 null이며, 가짜 날짜나 0일/완료 상태로 대체하지 않는다. 빈 컨테이너는 조상의 일정·가중 진척·Baseline 집계에 기여하지 않고 WBS 계산에는 정상 참여한다.

Grid/Editor는 미산정 값을 `—`로 표시하고 Chart 행을 유지하면서 현재 일정 bar를 그리지 않는다. 검색·필터·접기만으로 실제 구조/집계 상태를 바꾸지 않는다. Resource/Group·물류 self/subtree 연결과 후속 child 상속을 유지하며 copy/template·Import 계약·Excel/SVG/PNG Export의 null 처리도 정합화한다. 일반 Task/Milestone과 Dependency·보안·revision 필수 검증을 완화하지 않는다. #344의 이전 확정 mutation 보존은 별도의 유효한 거부 조건에서 계속 검사한다.

구현 단계·실제 검증 및 Import 범위 결정은 [Issue #345 계획](exec-plans/active/ISSUE_345.md)을 따른다. 과거 empty-summary 거부의 실행 기록은 당시 사실로 보존한다.

## Issue #373 / #399 — Summary 하위 WBS Workspace scoped view

하위 작업이 있는 Summary에는 조회/navigation 명령 `최상위로 열기`를 제공한다. #399부터 이 명령은 새 browser tab/window를 만들지 않고 현재 Project의 일정 View 내부 WBS 범위 탭을 생성·활성화한다. 범위 탭은 `[전체 프로젝트] [Summary A ×] [Summary B ×]` 구조이며 전체 프로젝트는 고정/비삭제, 동일 Summary 재진입은 중복 생성 없이 기존 탭 활성화, Summary 탭 닫기는 인접 탭→전체 프로젝트 순으로 복귀한다. scoped view의 visible set은 선택 Summary 자신과 모든 depth의 자손이고 ancestor, sibling, 다른 root branch는 숨긴다. 검색·고급 필터·Task/Milestone 빠른 보기는 해당 scope 안에서만 적용하며 초기화해도 자동으로 전체 Project로 범위가 확장되지 않는다.

기존 `/projects/{publicId}?rootTask={taskId}` URL은 **새 browser tab을 생성하는 명령 계약이 아니라** 공유·reload·직접 진입용 deep link 계약으로 유지한다. 내부 범위 탭 전환은 full navigation 없이 `rootTask`를 replace semantics로 동기화하고, 직접 deep link로 진입하면 전체 프로젝트 탭과 해당 Summary 탭을 구성해 Summary scope를 활성화한다. 열린 범위 탭 집합 전체는 persistence하지 않으며 reload 후 URL의 active scope만 복원한다.

scope는 authorization 또는 별도 aggregate가 아니다. client는 전체 Project canonical snapshot과 links/assignments/logistics를 계속 보유한다. 선택 Summary의 canonical parent는 유지하되 SVAR 표시 adapter에서만 해당 Task의 parent를 root(0)로 투영한다. 기존 mutation API, edit session, Origin, strong If-Match와 Project revision을 사용한다. 따라서 scope 밖 endpoint를 가진 Dependency도 삭제·유실하지 않으며 Task/Relation Editor는 전체 canonical 관계를 확인할 수 있다. 같은 화면의 내부 범위 탭은 하나의 canonical React state와 ProjectGantt instance를 공유하며, 사용자가 deep link를 실제 다른 browser tab에서 직접 연 경우에만 기존 #373 same-origin revision 신호와 canonical GET freshness 계약을 사용한다. Scoped view의 구조 mutation은 결과가 root subtree 안에 남는 경우만 허용한다. #418부터 native Grid **Header `+`는 현재 scope에서의 최상위 작업 추가**로 해석하여 active Summary root의 immediate child를 생성하고, native Grid 행 `+`는 scoped root/descendant Task·Summary의 child를 생성한다. 일반 Task의 첫 child는 기존 `convertParentToSummary: true` 계약을 재사용한다. Header/Row의 표시 enabled 상태와 실제 command target은 같은 resolver를 사용한다. Milestone child, scope 밖 target, root sibling 생성/이동, direct child Outdent, `before/after` 등 scope 탈출 경로는 Context Menu·shortcut·DnD 모두에서 차단한다. 성공 add의 canonical Core sync와 `filter-tasks`는 같은 직렬 경계에서 처리해 중간 empty frame을 노출하지 않고 scope/scroll/focus/ProjectGantt instance를 보존한다. 물류 필터의 상속 계산은 전체 hierarchy context를 유지한다. 연속 revision 이벤트는 최고 pending revision까지 누적해 재조회한다.

root Summary의 마지막 child가 제거되면 #345에 따라 빈 Summary scoped view를 유지한다. root가 삭제되거나 Summary가 아니게 되면 다른 Task나 전체 Project로 자동 fallback하지 않고 명확한 invalid 상태와 전체 Project 복귀/탭 닫기 경로를 제공한다. DB schema, 새 API, 별도 Scheduling algorithm은 추가하지 않는다.

## Assumption

아래는 Manager가 변경 가능한 초기 설계로 채택한 가정이다. 기존 데이터가 없는 지금 문서에서 조정 가능하며 사용자 확정 사실로 표시하지 않는다.

| ID | 가정 | 근거 / 변경 영향 |
| --- | --- | --- |
| A01 | Next.js App Router + React + TypeScript, 단일 Node backend | AGENTS 권장 stack; exact versions는 설치 직전 검증 |
| A02 | Public ID는 lowercase UUID v4 | 예시 URL의 특정 ULID 길이는 강제 계약 아님 |
| A03 | Project Calendar의 timezone/base week는 Asia/Seoul, exact weekend `[6,0]`을 유지하고 날짜 예외로 일반화 | W06 기반 + Issue #57 구현. 국가 데이터는 검증된 repository fixture만 사용하며 런타임 추정/API 호출 금지 |
| A04 | 날짜는 Gregorian YYYY-MM-DD `1900-01-01..2199-12-31`, end 포함, 일반 Task duration `1..10000` 근무일 | W06 구현·검증; 시각 일정 후속 |
| A05 | `start` 입력과 effective start 분리; Auto 이동은 preview, Manual 충돌은 전체 거부 | 요청값 보존과 일정 재계산의 결정성 |
| A06 | 초기 dependency는 leaf task/milestone의 FS/0만(역사적 초기 인수 기준). 현재 FS/SS/FF/SF 및 lag/lead 지원은 #200/#202/#258 계약으로 대체 | 현재 적용 범위는 [Scheduling](SCHEDULING_ENGINE.md), [API](API.md) |
| A07 | Import v1은 기존 Project에 self-contained batch create-only | 기존 데이터 자동 교체·삭제 금지; update merge 별도 설계 |
| A08 | Summary는 일정 있는 자손에서 계산하며 빈 Summary는 미산정 WBS 컨테이너로 유지한다 (#345). 생성·재배치는 원자적 mutation으로 처리한다. | UI/API가 유효 최종 tree를 제출하고 canonical null·유형·ID를 보존 |
| A09 | Project aggregate revision + If-Match로 stale write 거부 | 단일 인스턴스여도 여러 편집자 가능 |
| A10 | SQLite local volume + WAL; remote/network filesystem 사용 전 별도 검증 | [Deployment](DEPLOYMENT.md) |
| A11 | Import/export resource limits는 초기 측정으로 조정, 무제한 입력 금지 | [Import Schema](IMPORT_SCHEMA.md) 초기 제한 |
| A12 | Version SOT는 `package.json`, release authority는 동일 commit의 annotated `v<version>` tag; build metadata는 사용하지 않음 | 자동 version commit/tag 없이 review 가능한 release 경계 유지 |
| A13 | 초기 GHCR image platform은 `linux/amd64`; arm64는 native runtime 검증 뒤 추가 | 현재 검증 host와 `better-sqlite3` ABI 위험 |
| A14 | Toast 5초·최근 1건, 오류 최신순 최대 50건, 알림함 열기/열린 동안 도착 시 읽음 전환, workspace 메모리에만 보관 | 사용자 확정 숫자가 아닌 구현 UX 정책. 초과 제외 건수 표시·명시적 읽은 항목 삭제. [UX 계약](PROJECT_UX.md) |

## Decision Required

이 항목들은 Planning 진행을 막지 않는다. 해당 환경 검증·실배포 전에 담당자가 확인해야 한다.

| ID | 사용자/조직 판단 | 필요한 시점 | 미확정 상태의 처리 |
| --- | --- | --- | --- |
| D01 | 대상 Workbook에서 VBA 실행·셀 읽기·파일 Export가 허용되는지, 승인된 저장 위치 | 실제 VBA POC 전 | UNKNOWN; 실제 파일·정책을 추정하거나 DRM 우회하지 않음 |
| D02 | 앱 접속 가능한 모든 사용자에게 전체 Project 목록 공개, 편집은 Project별 비밀번호 인증 유지 | 2026-09-12 사용자 승인 | DECIDED; 인터넷 공개·네트워크 접근 경계는 별도 배포 결정 |
| D03 | 운영 Host OS/CPU, volume 경로/owner, 도메인/TLS와 backup 보관 위치·정책 | 배포 검증 전 | 문서의 단일 container 후보로 계획, 운영값 생성 안 함 |
| D04 | GHCR private, downstream consumer 최소 `packages: read`, `main` 필수 CI, PR 필수 승인 0명, `v*` update/delete 금지, 지정 maintainer release | 2026-09-12 사용자 결정 | DECIDED; W22 main/PR와 private GHCR commit/release artifact 원격 PASS. Ruleset 강제 가능 여부는 D05가 대체 |
| D05 | Private repository를 현재 요금제에 유지하고 branch/tag ruleset 미강제 위험을 수용; private GitHub Artifact Attestation은 비활성, BuildKit SBOM/provenance는 필수 | 2026-09-12 사용자 결정 | DECIDED / RISK ACCEPTED; ruleset API 403과 미강제를 숨기지 않으며 지정 maintainer·절차 통제를 유지 |

유료 License 선택은 계획에 없다. 실제 요구가 생기면 구매 전에 별도 판단한다. Password reset/admin 계정, Project 삭제/복원, merge Import, HTTP VBA 전송은 자동으로 초기 범위에 추가하지 않는다.

W23은 D02 승인에 따라 홈과 `GET /api/projects`에서 전체 Project 목록을 제공한다. 목록은 publicId/name/description/createdAt/updatedAt만 포함하며 최신 수정순으로 표시한다. 빈 목록과 조회 실패를 구분하고 생성 후 복귀·새로고침에서도 저장된 목록을 조회한다. 기존 direct-link Readonly와 모든 Mutation의 Project별 edit session 인증은 유지한다. 앱의 인터넷 공개 및 운영 네트워크 접근 경계는 별도 배포 결정이다.

## 충돌·누락 분석

- 초기 `.condex/` 경로와 지침 `.codex/`의 불일치는 원격 commit `81725bd`에서 해결되었다. [설정 검증](AGENT_CONFIGURATION.md) 참조.
- `AGENTS.md`가 가리키는 `docs/`는 원래 존재하지 않았다. 상충하는 기존 상세 구현은 없으며 이번 문서가 첫 초안이다.
- 과거 초기 Domain 지원은 FS뿐이었으나 #200/#202에서 SS/FF/SF와 lag/lead를 지원한다. 과거 단계 설명은 현재 제한으로 해석하지 않는다.
- Project List는 D02 승인 범위에서 앱 접속자 전체에게 제공한다. 목록 공개를 편집 권한 공개로 확대하지 않는다.
- 대상 Excel에 안정 ID가 없을 수 있다. 승인된 ID 보존 방법이 확인될 때까지 행 번호를 장기 ID로 확정하지 않는다.
- W01–W07 application source와 초기 migration, Project edit authorization, pure Calendar/Leaf Scheduling, root Task/Milestone Gantt 저장은 구현되었다. W21은 이 저장 경계를 유지하면서 full-width Grid+Chart 작업공간과 생성 직후 표시 회귀를 보완한다. W20은 CI와 최소 container artifact 기반을 선행하지만 production host/backup/restore를 포함한 W16 전체 배포 승인을 대신하지 않는다. 이 문단의 W01–W07 단계 기록은 당시 상태다. Summary/WBS·dependency 재계산과 Import/Export의 현행 상태는 관련 문서를 따른다.
- #18의 과거 부모 전환 확인 유지 조건은 함께 승인된 #11로 대체하며, 서버의 명시적 전환·인증·revision 계약은 유지한다.

## Issue #72 confirmed addendum

- **R72-01**: Edit 권한 Task의 Grid/Chart context menu는 SVAR Willow 기본 작업 흐름의 Add, Convert to, Edit, Cut, Copy, Paste, Move up/down, Indent, Outdent, Delete를 표현한다. Readonly에서는 mutation이 동작하지 않는다.
- **R72-02**: parent/sibling order/type/subtree를 바꾸는 명령은 server-authoritative atomic mutation이며 성공당 Project revision을 정확히 1 증가시킨다. Client-only hierarchy 상태를 canonical로 간주하지 않는다.
- **R72-03**: Cut은 Paste 전까지 저장 상태를 바꾸지 않는다. Copy는 subtree identity를 새로 발급하고 원본을 변경하지 않는다. stale clipboard는 Project revision 변경 시 폐기한다.
- **R72-04**: cycle, Project 외 Task, Milestone parent 및 Indent/Outdent/Convert/Delete처럼 관계 의미를 손상시킬 수 있는 계층 mutation은 기존 Dependency guard를 유지한다. **Copy는 #378에 따라 Copy 집합 내부 Dependency만 새 Task/Link ID로 복제하고 경계를 넘는 외부 Link는 복제하지 않는다. #430부터 단일 Cut-Paste/reparent는 source subtree의 양 endpoint가 모두 내부인 Link를 그대로 보존하여 허용하고, 한 endpoint만 내부인 boundary Link가 있으면 fail-closed한다.** linked anchor의 before/after 위치 사용은 허용하되 child placement가 linked leaf anchor의 Summary 전환을 요구하면 기존 fail-closed를 유지한다. 빈 Summary 발생만으로 거부하는 규칙은 #345로 대체한다. Project의 unrelated Link만으로 다른 Task의 Context Menu/Editor mutation을 전역 잠그지 않는다 (#104). Assignment가 있는 subtree Copy는 Assignment 복제 정책이 별도 확정될 때까지 명시적 오류로 거부한다.

## Issue #76 Project Workspace 요구사항

- Global Header는 viewport 기반 full-width App Shell을 사용하고 현재 primary navigation을 접근 가능하게 표시한다.
- Project Context는 프로젝트명과 편집 상태 중심으로 compact하게 유지하며 Description/Owner/Revision은 별도 Info UI에서 조회 가능해야 한다.
- Status와 Action을 분리하고 Share/Export/Settings/Copy 등 Project command는 direct action과 overflow hierarchy로 정돈한다.
- Readonly password 입력은 상시 form이 아니라 사용자가 명시적으로 편집 활성화를 선택했을 때 Dialog로 제공한다. 기존 edit-session/security/rate-limit 계약은 변경하지 않는다.
- `일정 / Milestone 대시보드 / 리소스 / 물류 구성`을 동일 Project Context의 상위 peer view로 제공하고 최초 view는 일정이다 (#518).
- Resource workload를 Gantt 하단 누적 영역에서 Resource view로 이동하고 전체 가용 폭에서 Summary, M/D/M/M/Refresh, Group → Resource → Task hierarchy를 제공한다.
- 정상 tab 전환은 mutation/reload/navigation을 발생시키지 않으며 일정 view로 복귀했을 때 Gantt instance와 사용자의 scroll/tree/column/scale/selection state를 불필요하게 잃지 않아야 한다.
- 390/768/1024/1440/wide viewport, keyboard/focus, Escape/focus restore, unintended document overflow를 회귀 검증한다.
- 본 변경으로 Project revision, If-Match, canonical snapshot, permission/BFCache recheck, Resource workload API/calculation, Gantt mutation lifecycle을 변경하지 않는다.


- **REQ-LINK-97**: 편집 권한 사용자는 Gantt에서 FS/lag=0 관계를 생성·삭제할 수 있고, 변경은 Project revision과 함께 SQLite에 원자적으로 저장되어 reload/restart 후에도 유지되어야 한다. 실패한 mutation은 로컬 ghost relation을 남기지 않는다.
- **REQ-LINK-377**: Task Editor 관계 탭은 기존 canonical relation model과 Relation Editor를 재사용하여 Task/Milestone의 관계 추가·편집·삭제에 직접 진입할 수 있어야 한다. 관계가 0건이어도 현재 Task를 Anchor로 추가할 수 있으며 dirty/stale/readonly/pending에서는 mutation을 차단한다. 성공 시 canonical tasks/links/revision을 열린 Task Editor와 Workspace에 함께 반영하되 Relation Editor의 top-layer 순서와 Task Editor active tab/Gantt view state를 유지한다.


## Issue #83 Project 검색/필터 요구사항

- 일정 탭은 Task의 통합 텍스트(name/description/externalId), 필드별 text 연산자, effective start/end 기간, type/schedule mode, progress/duration, assignment 존재 여부, 직접 할당 Resource/Group ANY·ALL 조건을 AND로 조합한다.
- child 직접 일치 시 필요한 ancestor Summary는 context로 표시하되 match count에서 제외한다.
- Gantt 표시에는 SVAR 2.7.3의 공개 `filter-tasks` API를 사용하며 canonical Task hierarchy, revision, DB를 변경하지 않는다.
- 리소스 탭은 현재 Project에서 실제 사용 중인 Resource/Group을 name/code/description, kind, active, 연결 Task effective 기간으로 제한한다.
- 비활성 assigned target도 검색 가능하며 Group member를 direct Resource assignment로 추론하지 않는다.
- 같은 page session 동안 일정/리소스 필터 state를 유지하고 새로고침 시 초기화할 수 있다.


## Issue #84 Project List 검색/필터

- Project List는 현재 public summary(`name/ownerName/description/createdAt/updatedAt`)만 사용해 client-side read-only view filter를 제공한다. 검색을 위해 DB schema, API schema, Project revision을 변경하지 않는다.
- Quick Search는 프로젝트명·소유자·설명을 trim + case-insensitive contains로 동시에 검색하며, 고급 조건과 AND로 결합한다.
- 고급 조건은 프로젝트명/소유자/설명 text operator, 소유자 지정 여부, 생성일/최근 변경일의 equals/before/after/inclusive range를 지원한다.
- 날짜 조건은 UTC 문자열 substring이 아니라 목록 표시와 동일한 browser timezone의 calendar date로 판정한다.
- 삭제된 Project를 먼저 제외한 뒤 검색 조건을 적용하고, 전체 Project 0건과 검색 결과 0건을 서로 다른 상태로 표시한다.
- 검색 입력은 Project API 재조회, page reload, Project mutation을 발생시키지 않으며 같은 page session의 Row Action/Dialog 사용 중 view state를 유지한다.
- Task/Resource 검색은 Issue #83 구현을 그대로 사용하고 Project List가 별도 검색 프레임워크를 만들지 않는다. 공통 text normalization/operator primitive는 Project/Task predicate가 공유한다.

## Issue #196 Project Workspace Task/Milestone 빠른 보기

- Project Workspace의 일정(Schedule) 도구줄에 `[ 전체 | Task | Milestone ]` 빠른 보기 버튼 그룹을 제공한다.
- 사용자는 고급 필터 패널을 열지 않고도 일반 Task 또는 Milestone을 빠르게 중심 조회할 수 있어야 한다.
- 빠른 보기 버튼은 기존 #83 `TaskFilterState.types`와 동일한 상태를 조작하며, 검색어/기간/리소스 등 다른 필터 조건을 보존한다.
- `전체`는 `types = []`, `Task`는 `types = ["task"]`, `Milestone`는 `types = ["milestone"]`를 적용한다.
- 고급 필터에서 복합 유형을 선택한 경우 빠른 보기 버튼의 단일 active 상태는 해제된다.
- 버튼 전환은 client-side view state로 동작하여 API 재조회, Project mutation, revision 증가, Gantt remount를 유발하지 않으며 SVAR 공개 `filter-tasks` action을 사용한다.
- 390/768/1024/1440px 뷰포트와 전체화면 모드에서 컨트롤 겹침이 없어야 하며 키보드 Tab 및 ARIA pressed 상태를 지원한다.

## Issue #372 — Gantt fullscreen에서 편집기 상태 보존

- Gantt native fullscreen 상태에서 Task Editor를 Grid/Chart double click 또는 Context Menu → Edit으로 열 때 애플리케이션은 `document.exitFullscreen()`을 호출하지 않는다.
- Task Editor의 저장·취소·닫기와 Relation Editor의 open/close/mutation은 사용자가 직접 fullscreen을 종료하지 않는 한 동일 `.project-gantt-frame` fullscreen과 Gantt instance를 유지한다.
- Editor open/close는 Grid/Chart scroll, splitter, column width/visibility, Day/Week scale, selection, Summary expand/collapse, filter를 초기화하거나 API mutation을 발생시키지 않는다.
- Readonly에서도 동일한 fullscreen 보존 규칙을 사용하고, 브라우저가 Escape 등으로 fullscreen을 종료하면 실제 `document.fullscreenElement`와 UI 상태를 동기화한다.
- 기존 session/Origin/If-Match/revision/canonical snapshot/Task·Relation·Assignment 저장 계약은 변경하지 않는다.

## Issue #258 — 연결 Task 필드별 편집

관계가 있는 leaf Task/Milestone의 metadata·progress·Baseline 편집은 현재 적용 날짜/requestedStart를 보존한다. 요청 시작일·duration·scheduleMode 변경은 전체 dependency-aware transaction으로 후행 Auto의 지연/앞당김과 Summary를 다시 계산한다. Manual/resource conflict 및 혼합 payload는 전체 rollback한다. Grid 이름·Chart 완료 gesture와 Editor는 같은 Task PATCH/canonical snapshot 계약을 사용한다. Delete/Convert/계층/Copy·Summary 정보창·권한 보호는 그대로다. R08의 초기 FS 범위 표기는 역사적 단계이며 현재 generic FS/SS/FF/SF와 lag 지원은 Scheduling/API 문서를 따른다.

## Issue #288 개발자 리소스 등급

- 글로벌 Resource는 선택적으로 개발자 등급 `BEGINNER | INTERMEDIATE | ADVANCED | EXPERT`를 가진다. UI 표시명은 각각 초급/중급/고급/특급이며 `null`은 개발자가 아니거나 아직 등급을 지정하지 않은 기존 Resource를 뜻한다.
- 시스템의 `developer` 역할을 새로 배정할 때는 해당 Resource에 개발자 등급이 있어야 한다. 기존에 이미 저장된 `developer + grade NULL` 조합은 migration에서 삭제·자동 변환하지 않고 조회/보존할 수 있다.
- Developer 역할 해제는 Resource의 전역 등급을 지우지 않는다. 등급은 Resource Catalog 관리자만 명시적으로 변경한다.
- 개발자 등급은 분류·표시·역할 검증용 메타데이터이며 Task duration, allocation, M/D·M/M, capacity, 비용, 일정 자동 조정 및 resource leveling을 암묵적으로 변경하지 않는다.


## Issue #289 프로젝트 기준정보

- Project는 사업부(BUSINESS_UNIT), 제품(PRODUCT), 사업장/법인(SITE_ENTITY)을 각각 최대 1개 선택하며 모두 nullable이다.
- 세 값의 Source of Truth는 전 프로젝트 공통 global master catalog의 stable public ID/code이고 Project row에 표시명을 중복 저장하지 않는다.
- 신규 선택에는 active 항목만 사용하며, 기존 Project가 참조하는 inactive 항목은 자동 해제하지 않고 비활성 상태로 표시한다.
- Project 생성/편집/조회/목록/복사/Template 경로에서 동일 참조를 유지한다. Project edit 권한은 global project-master 관리자 권한을 부여하지 않는다.
- 사업부→제품→사업장 cascading, 다중 선택, ERP/MES 동기화와 해당 값 기반 권한/일정 자동화는 범위 밖이다.

## Issue #344 — 삭제 실패의 mutation 범위와 revision 단조성

- 성공한 Task 삭제와 증가한 Project revision은 이후 다른 삭제 요청의 `401/409/412/network` 실패로 되돌리지 않는다. 실패한 삭제 대상은 최신 서버 canonical 상태에 따라 유지한다.
- 현재 Project `publicId`와 다른 snapshot 또는 마지막 확정 revision보다 낮은 snapshot을 Workspace의 authority로 적용하지 않는다. 같은 revision과 더 높은 revision의 정상 canonical 응답은 적용할 수 있다.
- 오류 복구 GET은 캐시를 사용하지 않는다. 재조회가 실패하거나 응답 revision이 오래되면 마지막 확정 snapshot을 같은 SVAR 인스턴스에 동기화하며, page reload/remount를 오류 복구 수단으로 사용하지 않는다. Grid/Chart task 집합, Summary 접힘, 스크롤과 scale을 보존한다.
- #344 당시 유지했던 `EMPTY_SUMMARY_NOT_ALLOWED` 정책은 #345의 빈 컨테이너 허용으로 대체한다. subtree 삭제, unrelated Link 보존 및 server-side session/Origin/If-Match/transaction 계약은 유지한다. 유효한 거부 조건에서도 이전 성공 mutation을 보존한다. network 실패 뒤 더 높은 canonical revision이 확인되면 서버 확정 결과를 반영하며, 자동 mutation 재전송은 하지 않는다.
- 일반 정상 409 흐름의 baseline 미재현 결과와 오래된 복구 GET을 주입한 결함 재현 결과를 구분한다. 테스트 및 공식 원격 회귀 상태는 [TEST_PLAN](TEST_PLAN.md#issue-344--작업-삭제-실패-복구-회귀)에 기록한다.

## Issue #343 Project List 프로젝트 기준정보 표시

- Project List의 모든 row는 #289 canonical summary에 포함된 사업부, 제품, 법인/사업장을 독립 column으로 표시한다.
- 사용자 표시값은 catalog `name`이며 null/undefined는 `미지정`, inactive 참조는 기존 표시명을 유지하면서 `(비활성)` 의미를 함께 표시한다.
- 프로젝트명 primary navigation, 상태 변경, owner/description/date, Row Action, #84 검색/필터 및 기존 정렬 순서를 유지한다.
- 별도 catalog N+1 fetch를 만들지 않고 Project List summary만 사용한다.
- 390/768/1024/1440/wide에서 세 column을 데이터에서 제거하지 않으며, 좁은 화면은 table 내부 horizontal scroll을 허용하되 document-level overflow는 금지한다.
- 신규 기준정보 필터/정렬, API/DB schema, Project revision/security, SVAR Gantt 변경은 범위 밖이다.



## Issue #303 — Task status / progress synchronization

- Task/Milestone status는 `not_started | in_progress | completed`이며 Project status와 별도 도메인이다.
- 신규 leaf와 PATCH는 progress/status를 서버에서 canonical하게 정규화한다. progress 100%와 completed는 양방향 동기화하고, not_started는 0%, completed 해제는 in_progress로 처리한다.
- Summary status는 직접 편집하지 않고 derived progress의 정확한 값으로 파생한다.
- 완료 Task/Milestone/Summary의 Grid 작업명에는 취소선을 표시하며 완료 해제 시 제거한다.
- status는 API/DB/canonical snapshot/reload/Template instantiate/Copy 경로에서 일관되게 보존한다.
- progress/status 변경은 요청/적용 일정이나 Dependency Link를 바꾸지 않으며 기존 edit session, Origin, If-Match, revision, transaction 계약을 유지한다.

## Issue #370 — Grid 시작일 Date Picker 빠른 편집

Project Workspace의 Grid `시작` 셀은 편집 권한이 있는 Task/Milestone에서 single click 또는 keyboard Enter/Space로 Date Picker를 연다. 선택값은 새 `requestedStart` 의도로 기존 Task PATCH의 `start` 필드에 전달하며, Grid 자체의 `projectStart`는 저장 필드가 아니다. 서버는 Project Effective Calendar와 FS/SS/FF/SF + lag를 포함한 기존 dependency-aware scheduling 계약으로 canonical `start/end`를 다시 계산하고 Grid/Chart는 같은 Gantt 인스턴스에 그 결과만 반영한다.

Summary는 하위 일정에서 날짜가 파생되므로 시작일 직접 편집을 허용하지 않는다. Milestone은 `duration=0`, `start=end` 계약을 유지한다. readonly, mutation lock, stale/saving 상태에서는 Date Picker 진입을 차단하며, 동일 날짜 선택과 단순 취소는 mutation을 만들지 않는다. 실패한 저장은 Core의 임시 Grid 값을 확정하지 않고 마지막 서버 canonical snapshot을 유지/복구한다.

### REQ-GANTT-CHART-REORDER — Issue #299

- 편집 사용자는 Chart bar 수직 DnD로 같은 parent의 작업 순서를 변경할 수 있어야 한다.
- vertical reorder와 horizontal schedule move/resize는 한 gesture에서 중복 저장되지 않아야 한다.
- canonical parent/sibling order는 Grid/Chart/reload 및 후속 Task mutation에서 유지되어야 한다.
- #335 linked same-parent reorder를 허용하고 #399/#407 scope 및 기존 hierarchy invariant를 우회하지 않아야 한다.
- cross-parent implicit reparent는 허용하지 않는다.

### REQ-RESOURCE-GLOBAL-ROLES — Issue #412

- Resource는 전역 역할 `PI | DEVELOPER | EQUIPMENT_OWNER` 중 0개 이상을 동시에 가질 수 있어야 한다.
- 전역 역할은 Resource Group membership, Task assignment, Project Equipment/System 담당 역할과 독립이어야 하며 어느 한쪽의 변경이 다른 쪽을 자동 변경하면 안 된다.
- `DEVELOPER` 전역 역할과 developerGrade는 독립적으로 저장되어야 한다. 전역 역할 지정/해제로 등급을 자동 생성·삭제하지 않는다.
- DB/API는 동일 Resource-role 중복과 허용되지 않은 role code를 거부해야 한다.
- 기존 Resource는 schema upgrade 뒤 역할 0개로 보존되어야 하며 임의 backfill하지 않는다.
- Resource Catalog 관리자만 역할을 변경할 수 있고 기존 Origin/session/If-Match/revision 동시성 계약을 유지해야 한다.
- 비활성 Resource의 기존 역할은 조회/보존되어야 한다. 안전 삭제가 허용된 Resource 삭제 시 role row는 함께 정리되어야 한다.
- 관리 UI는 역할과 개발자 등급을 시각·의미적으로 구분하고 keyboard로 역할 다중 선택이 가능해야 한다.

## Issue #485 — Global Resource Role 단일 기준

#413의 Task별 수행 역할 선택/저장 계약은 #485로 대체한다. Resource 관리의 Global Role이 해당 Resource의 수행 역할에 대한 단일 Source of Truth다.

- Task assignment는 Resource/Group 참조와 개인 Resource의 allocation(start/end/percent)만 소유한다. Task별 `assignment_role`을 신규 입력·수정하지 않는다.
- Task Editor는 개인 Resource 선택 후 별도 역할 Select를 표시하지 않는다. Global Role badge는 read-only 정보이며 `role` query는 후보 Resource의 Global Role 검색/필터 의미만 가진다.
- 호환용 `ProjectAssignmentDto.role`과 DB `assignment_role`은 non-authoritative이며 canonical 응답/신규 저장은 null이다. non-null mutation 입력은 거부한다.
- Global Role 변경은 기존 Task assignment 때문에 차단하지 않는다. Project Equipment/System 역할은 별도 도메인으로 유지한다.
- Project Copy/Template은 Task별 역할을 복제하지 않고 Resource/Group 참조와 allocation만 보존한다.

## Issue #414 — Global Role 기반 Resource workload / 개발자 견적

- #56의 개인 Resource assignment M/D·M/M 계산과 Calendar/allocation 계약을 유지한다.
- 역할 분류는 assignment row가 아니라 Resource의 현재 Global Role 집합을 사용한다. 역할이 없는 Resource는 `UNSPECIFIED`로 표시한다.
- 복수 Global Role Resource의 동일 assignment는 여러 역할 subtotal에 포함될 수 있으므로 역할 subtotal은 **비가산 분류 보기**다. 역할 subtotal 합으로 Grand Total을 계산하지 않는다.
- Grand Total은 계속 assignmentId 기준 정확히 한 번 합산하며 Resource Group 중복 membership으로 증가하지 않는다.
- `개발 견적` preset은 현재 Global Role에 `DEVELOPER`가 포함된 Resource를 사용한다.
- Resource View와 Milestone dashboard의 기존 `assignmentRoles` query key는 호환을 위해 유지하되 의미는 Global Role 필터다.

상세 계약은 [Issue #414 문서](ISSUE_414_ROLE_WORKLOAD_DASHBOARD.md)를 따른다.
## Issue #415 — Resource/개발 공수 견적 Excel

- 사용자는 Excel 내보내기에서 역할·개발자 공수 견적 포함 여부를 선택할 수 있어야 한다.
- Summary의 Grand Total/역할 subtotal 및 Detail은 동일 Project revision의 #414 workload 결과와 일치해야 한다.
- Detail grain은 assignmentId이며 여러 Group membership으로 중복 가산하지 않는다.
- 역할 미지정과 공수 미설정은 명시적으로 표시하고, M/M 기준이 없을 때 임의 환산하지 않는다.
- Progress/status/지연은 계획 공수와 함께 표시하되 실제 소진 공수나 비용으로 추정하지 않는다.
- 기존 Gantt/Tasks/Project/Dependencies/Logistics 시트와 Origin/If-Match/formula-injection 보호는 유지한다.


## Issue #461 Milestone Editor

Task/Summary의 작업 정보에서 Milestone을 이름·externalId·canonical taskId로 단일 검색·지정한다. Summary는 이름·Description·URL·하위 작업 기본 단계만 편집하고 파생 일정/진척/상태/Baseline은 읽기 전용이다. 직접/nearest Summary 상속/미지정을 구분하고 null 해제는 상속 복귀다. 기본 필드와 소속은 한 PATCH로 원자 저장한다.

Milestone은 기존 탭을 유지한 소속 작업 N 탭으로 유효 일반 Task 수와 explicit root 수를 구분한다. 검색·유형·소속 상태·다른 단계 이동·영향 preview, Summary override 보존과 inherited explicit-only 해제를 제공하고 batch 한 POST로 적용한다. full canonical 동기화와 모든 저장 단위의 dirty/pending/stale/readonly/완료 잠금을 유지하며 실패 초안·검색·선택을 보존한다. Ready/소속 진척/본인 완료를 분리하고 재개는 별도 명시 저장 뒤 구조 변경한다. Domain/API/auth/revision은 #460 계약을 재사용하며 새 서버 기능은 추가하지 않는다.

## Issue #462 Milestone Gantt/Grid 조회

유형 quick view와 Milestone 전체/미지정/특정 M 조건은 독립 상태이며 기존 조건·WBS scope와 AND다. effective Membership은 전체 canonical hierarchy projection을 재사용하고 scope 밖 ancestor는 계산에만 사용한다. M/일반 Task matching과 Summary 구조/설정 context를 구분하고 고유 일반 Task 건수를 별도 표시한다. 빈 Summary context에도 유형 외 나머지 조건을 적용한다. 후보는 canonical 적용 예정일과 안정 ID 키로 조회 정렬하며 요청일/WBS 순서를 변경하지 않는다.

기본 숨김 선택 열은 effective 이름·직접/상속·출처·동명이인 식별자 조회 경로를 제공하고 기존 column budget/preferences를 보존한다. Task/Summary/M 메뉴는 같은 #461 Editor에 진입하고 진입 mutation은 없다. 신규 일정 관계는 같은 유형 Task/Task·M/M만, 기존 mixed 관계 표시/endpoint 고정 편집은 유지하며 완료 M 양 endpoint 구조 변경은 서버와 UI에서 보호한다. 필터/열 전환은 canonical/GET/revision/instance·scroll·tree·scale·selection·fullscreen을 초기화하지 않는다. 5폭 toolbar/popup/Grid geometry와 keyboard를 실제 browser로 검증한다.

특정 M + Milestone-only는 M 자체와 해당 행을 표시하기 위한 scope 내 hierarchy ancestors만 표시한다. Membership 설정용 Summary context/빈 Summary는 추가하지 않는다. 전체/Task-only에서는 설정 context를 유지하며 match/count와 구분한다.


## Issue #518 — 일정 탭 계층 단순화

- Workspace 상위 tab 순서는 `일정 / Milestone 대시보드 / 리소스 / 물류 구성`이며 내부 Gantt/Dashboard tab 행을 제거한다. `일정`은 기존 Gantt 내용을 즉시 표시한다.
- `전체 프로젝트 / Summary ...` WBS 범위 탭은 그대로 유지한다. 보기 전환은 서버 mutation·Project revision 증가·Gantt remount를 만들지 않는다.
- Milestone 활성 시 Gantt는 visibility:hidden/inert/aria-hidden이면서 layout 측정 크기를 보존한다. Dashboard detail→Editor와 일정 drill, 일반 왕복 시 scope/viewport/selection 유지 계약을 보존한다.
- 390/768/1024/1440/1920px에서 여백·탭 focus/ARIA·가로 내부 scroll·Gantt 가용 면적을 검증한다. API/DB/KPI/Scheduling은 비범위다.

## Issue #463: Milestone 대시보드와 물류 연계

Project Workspace 상위 Milestone 대시보드 peer view에서 readonly KPI와 단계 목록을 조회한다 (#518). full canonical snapshot의 E(M)/P(M)로 Ready·Blocked·소속 작업 진척·완료 불일치를 계산한다. 현재 Milestone 검색/선택 S와 Project 전체 물류·Resource·수행 역할·등급·기간 공수 F를 분리하고 WBS scope 미적용을 명시한다. 완료율/Ready/Blocked/지연/임박/계획 위험/소속 적용률은 raw 분모와 snapshot 대상 ID를 제공하며 null/0/loading/error를 구분한다.

일반 Task 개인 assignment만 기존 Calendar/allocation으로 계산하고 모든 단계+미지정 bucket 합은 같은 F Grand Total이다. 검색으로 숨겨진 단계의 공수도 총합에 남는다. M/M은 명시 query 또는 유효 ENV 설정에서만 환산한다. 기존 물류 수치는 유지하고 full-stage 관련 projection을 추가한다. 기준일은 현재 snapshot의 Project timezone 평가이며 과거 상태/actual completion/원가/AI 위험 예측이 아니다. [정확한 서버 계약](MILESTONE_STAGE_GATES.md#issue-463-단계-대시보드-읽기-모델) 및 [API](API.md#issue-463-milestone-dashboard-api)를 따른다.

## Issue #493 — Summary Task Description/URL 편집

- Summary는 WBS 컨테이너이면서 자체 `description`과 `url` 메타데이터를 소유한다. 편집 세션이 유효하면 빈 Summary와 일정 산정 Summary 모두 두 필드를 직접 편집할 수 있어야 한다.
- Summary Description/URL은 일반 Task와 동일한 validation/normalization 계약을 사용한다. 공백-only Description/URL은 null이며 URL은 HTTP(S)만 허용한다.
- Summary의 requestedStart/start/end/duration/progress/status/Baseline은 계속 자손에서 파생하거나 읽기 전용이다. 메타데이터 편집을 일정 편집 허용으로 확대하지 않는다.
- 하위 작업 추가·삭제·이동 및 Summary 일정 재계산은 Summary의 Description/URL을 보존해야 한다. 저장·재조회·reload 후 canonical snapshot과 UI가 일치해야 한다.
- 보호 mutation은 기존 edit session, exact Origin, strong If-Match/revision 및 프로젝트 격리 규칙을 유지한다.


## Issue #523 Resource KPI 공통 집계

Resource/Group/Role/Milestone/기간 KPI의 공통 pure Domain과 typed 사전·fixture를 제공한다. 개인 Assignment 공수와 distinct 일반 Task 지표를 분리하고 중첩 Group/Role 소계를 Grand Total로 더하지 않는다. allocation 미설정은 알려진 공수/partial/unsetCount와 함께 반환하며 모두 미설정과 확정0을 구분한다. 미배정 Task 진단은 개인 조건이 없는 T0, 할당 KPI는 같은 개인 조건을 만족한 A를 사용한다. full Milestone E/P 상태는 선택 범위로 재정의하지 않는다. 실행 계약은 [RESOURCE_KPI_DASHBOARD](RESOURCE_KPI_DASHBOARD.md)를 따른다. HTTP/UI 공개·capacity·실제공수 원장은 이 단위 범위 밖이다.


## Issue #524 Resource·Group×Milestone 서버 조회

동일 Project read snapshot과 단일 기준시각의 Resource/Group subtotal·Milestone cell·distinct Task KPI·raw M/D/M/M·T0 진단을 신규 readonly API로 제공한다. 조건은 같은 개인 Assignment에서 AND이며 Group/개인 mode는 Grand Total을 바꾸지 않는다. 개인/Group 활성 조건과 개인·Task·연결Group 검색은 A, Task-only 검색/status는 T0에도 적용하고 full-stage Ready/Blocked는 전체 member/predecessor를 유지한다. 기간이 다른 canonical Task 일정과 Assignment 투입 구간은 별도 제공한다.

상세는 같은 filter/revision/Calendar/scope identity를 확인하는 bounded selector/page이며 변경 시 재조회409를 요구한다. 다른 Project/글로벌 미할당 개인 정보는 공개하지 않고 전체집계·조회부하에 유한 상한을 두며 초과 시 부분합을 완전한 값으로 표시하지 않는다. 기존 workload/Stage/Logistics 응답 의미·rounding·권한은 불변이다. [Resource KPI 계약](RESOURCE_KPI_DASHBOARD.md)을 따른다. UI/capacity/export 공개는 후속 단위다.

## Issue #525 Resource·Group 기본 Dashboard

기존 Project 리소스 탭에서 동일 서버 scope의 raw 선택 KPI와 그룹/개인 행·고유 Task/Assignment 상세를 조회한다. 기본 그룹 모드, 개인 직접 조회, 기간/Milestone/Global Role/개발자 등급/상태/검색/activity/개인·그룹 선택 및 개발 견적 preset을 제공한다. mode/단위 변경은 조건·Grand Total·DB를 변경하지 않는다. 계획 공수의 unknown/partial/설정된0/빈0과 T0 개인 미배정·Group만 지정·Milestone 미지정·미분류 Resource를 구분한다. Group/Role 소계는 비가산이며 화면 행의 재합산을 KPI authority로 사용하지 않는다.

조회 조건/기간/revision/snapshot 검증, abort·늦은 응답 폐기, hidden 조회 중단, stale 상세 잠금과 명시 재시도/최신 일정 조회를 제공한다. 오류 후 입력 조건·단위·같은 snapshot의 열림 상태를 보존한다. Task KPI는 고유 Task 표, Assignment 공수는 개인 할당 상세로 구분하고 작업 일정·저장 override/상속·선택 투입 구간을 별도 표시한다. keyboard/Escape/focus 복원, 내부 scroll/5개 viewport와 Gantt instance/상태 보존을 검증한다.

기존 stage assignmentIds drill은 legacy API/UI로 보존한다. 상위 Workspace 재설계(#518)/Milestone 용어 일괄 변경(#495), Milestone tree/matrix(#526), capacity(#527), 외부 navigation/export(#528)는 이 구현의 인수 범위 밖이다. 상세 source of truth는 [Resource KPI 계약](RESOURCE_KPI_DASHBOARD.md#issue-525-기본-resourcegroup-dashboard)이다.


## Issue #526 서버 Milestone 비교 범위

동일 Resource/Group 필터의 Group→Milestone→Resource와 Group→Resource→Milestone을 서버가 계산한 자식 행으로 제공한다. 선택 범위의 전체/단계 소계와 Group∩Resource 상세를 동일 snapshot으로 조회하고 공동 Task는 distinct, 복수 Group/Role은 비가산으로 유지한다. Milestone 조건 제외 reference 및 실제 제외 Assignment summary를 제공하며 비율/count를 숫자로 차감하지 않는다.

필터/페이지/열 숨김이 원시 Grand Total이나 full Milestone Ready/Blocked를 바꾸지 않는다. canonical 예정일+ID 정렬/미지정 마지막, null/부분합/설정0/빈0, bounded same-snapshot public read와 유효 구성원 empty/foreign400/stale409를 구별한다. [Resource KPI 계약](RESOURCE_KPI_DASHBOARD.md#issue-526-서버-milestone-roll-up-계약)을 따른다. UI geometry/interaction 구현은 별도 frontend 검증으로 연결한다.

### Issue #526 UI

리소스 탭 내 Group→Milestone→Resource→Task, Group→Resource→Milestone→Task, Resource→Milestone→Task와 Group/Resource×Milestone 비교표를 제공한다. Raw 서버합계·distinct/비가산·선택/reference/excluded·full 단계 Gate 의미를 유지한다. 비교표50행/6단계와 펼침12개 budget은 표현 상한이며 집계 범위를 줄이지 않는다. Keyboard·focus·stale/canceled 응답과390/768/1024/1440/1920px 긴 이름/다수 행 geometry 및 기존 Gantt 상태를 검증한다. API/계산 계약은 [Resource KPI Dashboard](RESOURCE_KPI_DASHBOARD.md#issue-526-서버-milestone-roll-up-계약)를 따른다.


## Issue #527 주·월 Resource Plan

일반 Task 개인 Assignment 이력에서 개인 분류 조건만 적용한 Capacity R를 기준으로 주/월 기간별 selected 부하와 같은 개인의 현재 Project 전체 부하를 함께 제공한다. 기간/Task/Milestone/search 조건은 R와 전체 참고 부하를 숨기지 않으며 실제 전사 가용량·근태로 표현하지 않는다. 근무일1일=1M/D, 기존 전체 Group Resource Calendar 우선순위, 명시 M/M 환산·raw/unknown/분모0 계약을 유지한다.

평균 Load·집합/개인 Peak·개인 초과 일수/개인 수·개인 초과 M/D를 구별하고 Group 평균이 개인 초과를 숨기지 않는다. Milestone 기여와 부모 Resource Project 전체 참고는 비가산이다. 기간별 numeric 일별 근거→Group 구성원 날짜별 근거→개인 Assignment 원인을 같은 snapshot으로 bounded 조회한다. ISO week-year/부분 기간·월/윤년·0부하·비활성·미설정/부분합/비근무기간을 구별한다. 유한 계산/JSON 예산 초과는422로 거부하고 전체 합계를 절삭하지 않는다. [Domain·API 계약](RESOURCE_KPI_DASHBOARD.md#issue-527-backend-resource-plan-범위와-api)을 따른다. UI geometry/interaction은 frontend의 별도 검증이다. DB/Calendar 원장·실적·FTE·시간·자동배정/레벨링은 범위 밖이다.

### Issue #527 Resource Plan UI

리소스 탭에서 주/월 한 개 계획 matrix와 Group→Resource→Milestone/Resource→Milestone을 제공한다. 전체1+분류49행/4기간+전체 window, 부모context·code/activity/Role-grade·sticky/internal scroll,5폭(390/768/1024/1440/1920px) 긴 이름·마지막 기간 창을 검증한다. 선택 기여와 Project 전체 참고·과투입, R0/0부하/비근무/미설정/부분합을 구별한다. 날짜→개인→Assignment의 echo 검증·readonly 상세, keyboard/focus/Escape/pager·cancel/stale·기존 Gantt 상태를 보존한다. 자세한 계약은 [Resource KPI Dashboard](RESOURCE_KPI_DASHBOARD.md#issue-527-resource-plan-조회-ui)를 따른다.

## Issue #528 — Resource·Milestone·일정 정확한 조회 범위

Resource→일정은 서버가 확인한 전체 고유 일반 Task/개인 Assignment 집합을 사용하며 상세 page50을 전체 범위로 대체하지 않는다. 조상 Summary는 표시 context로 분리한다. 일정 선택 Task/Summary→Resource는 일반 Task 자손의 모든 개인 배정을 대상으로 하고, exact Assignment source는 공동 Task의 다른 개인으로 확대하지 않는다. 빈 source는 All로 fallback하지 않는다. selected A/T0와 #526 reference는 source 제한을 유지하며 #527 Project 전체 부하 참고는 같은 R/기간의 명시 reference다. full Stage Ready/Blocked 계산은 유지한다.

public-readonly POST query는 exact Origin·실제 stream1MiB·strict descriptor와 유한 원본/계산/JSON 예산을 검증하고 DB/session/token을 만들지 않는다. canonical raw fingerprint와 출발 실제 기간/M-D 정책, 별도 target 조건을 echo하여 stale409를 차단한다. Legacy Milestone 추가 context 한도 초과는 기존 조회를 보존하며 정확한 cross drill만 unavailable로 명시한다. UI의 return-frame·guard·WBS 확인 계약은 [실행 계획](exec-plans/active/ISSUE_528.md)과 [Resource KPI](RESOURCE_KPI_DASHBOARD.md#issue-528-정확한-source-scope와-양방향-drill)를 따른다.

Issue #528 UI는 명시 원본 source와 destination 조건을 분리하고 최대8개 복귀 frame·최대9개 live 방문 context를 보존한다. 원래 보기는 직전 출발을 복원하고 전체 해제는 현재 화면의 첫 이동 전 조건을 복원한다. 서로 다른 수동 탭의 최근 이동 집합을 현재 조회 집합으로 표시하지 않는다. 직접 Milestone 위치 노드는 일반 Task N과 구분한다. 확인창 승인 후 원본 fingerprint·환산 정책을 다시 검증하고 stale/empty를 All로 확대하지 않는다. 기존 공통 Editor와 Gantt instance·선택·viewport를 보존한다.

Issue #528의 신규 범위 버튼은 기존40px secondary-button/focus primitive를 사용하고 캐시된 숨은 제목 대신 실제 도착 제목으로 focus한다. Milestone 직접 노드 frame의 원본 기간·평가일·환산/sourceProjection은 오늘 lookup 결과로 대체하지 않는다.

## Issue #529 Resource 기준 Excel 보고

기존 Excel Export에 명시 opt-in으로 Resource Dashboard/Plan 보고서를 추가한다. current는 실제 서버 성공 보고서의 조건·기간·asOf·M-D 정책·raw snapshot과 exact binding을 유지하고 project는 같은 기간/정책에서 분류/Task/WBS/M/search/status/exact 선택만 제거한다. 기존 시트는 기존 전체 범위를 유지한다. 같은 read snapshot의 기존 Domain 결과만 사용하며 client 합계·화면 행·표시 반올림을 authoritative 값으로 쓰지 않는다.

개인/Group×Milestone·미지정, 주·월/부분·ISO-year Plan, 고유 Assignment 상세, T0 미배정/미설정 품질과 정규화 관계를 별도 시트로 제공한다. Capacity·Group/Role·개인×M 참고는 비가산 의미를 명시한다. raw null/0/state/진척·Load 단위와 safe literal text를 보존하고 stale·missing DTO·계산/행/셀/XML/ZIP 예산 초과는 전체 실패다. body 8 KiB와 기존 readonly Origin/If-Match·쿠키/보안 정책은 유지한다. 신규 report의 검증 Project direct hyperlink 1개 외에 사용자 URL 관계를 만들지 않는다. 상세 [API](API.md#issue-529-resource-보고서-excel-opt-in), [Excel](EXCEL_EXPORT.md#issue-529-resource-dashboardplan-추가-보고서)을 따른다.

Resource 화면의 보고서 진입과 일반 Export opt-in은 단일 대화상자를 사용한다. current는 활성 방문·ready/query/exact binding·원장 fingerprint·실제 정책이 일치해야 한다. stale 후 옵션은 보존하되 실제 새 조회와 사용자 명시 확인 전에는 생성하지 않는다. 현재 조건의 이름/안정 ID·분류·기간·정책·원장·exact 범위를 확인할 수 있어야 한다. Export 종료 시 숨겨진 trigger 대신 visible tab/일반 Export로 focus를 복원하며 readonly·Gantt 선택/양수 viewport/열폭/tree/동일 인스턴스를 유지한다. 원격 quality/e2e/docker와 실제 Windows Excel 검증은 로컬 증거와 별도 판정한다.

Export와 workspace 복귀의 Gantt 상태 보존은 대기 중 사용자 wheel/pointer/keydown 입력을 우선한다. Core와 native DOM 양쪽 복원을 취소하고 현재 사용자 위치를 보존하며, source·instance·동기화·조건·화면 geometry가 달라진 과거 복원은 적용하지 않는다. 관련 검증은 [TEST_PLAN의 PRE_QA REWORK](TEST_PLAN.md#issue-529-pre_qa-사용자-입력-취소-rework) 근거를 따른다.


## Issue #530 Resource KPI 통합 수용

#523~#529의 기존 Domain/API/Dashboard/Plan/정확한 일정 이동/Excel을 같은 합성 원장으로 대조한다. 일반 Task·개인 Assignment 고유 집합, raw 계획 M/D/M/M, 미설정/null/0, 다중 Group 비가산, 선택 기여와 Project 전체 부하, full Milestone Ready를 유지한다. 통합 테스트는 기존 기능별 검증을 대체하거나 제품 계산·권한을 변경하지 않는다. 사용 흐름과 네 진단의 보완 경로는 [통합 사용자 가이드](RESOURCE_KPI_DASHBOARD.md#issue-530-통합-사용자-가이드), 실행 증거는 [Issue #530 계획](exec-plans/active/ISSUE_530.md)을 따른다.
## Issue #549 — Milestone Timeline 공통 기반

아래 기본 ON/현재 native행 설명은 MT1 당시 기술 모델·미연결 후보의 이력이다. 현재 #552 marker-OFF 구현 계약은 아래 별도 절을 따른다.

MT1은 canonical snapshot, Task/Summary WBS projection, 전체 프로젝트 Milestone 날짜 모집단, 기본 ON의 독립 표시 설정과 별도 Milestone 조회 선택을 구분한다. 기존 전체 Membership/Gate projector와 전체 subtree/export 의미를 유지하며 검색/scope/viewport로 E(M)/P(M)를 줄이지 않는다. null/invalid 날짜, 수동 이벤트, 완료 기록 불일치를 구별한다. 현재 native Milestone 행·빠른 보기·types를 유지하고 관리/lane/호환 표시 전환 UI는 #550~#553의 선행 gate 후 범위다. 상세 current/target/compatibility와 설치 Core 기술 제한은 [Milestone Timeline](MILESTONE_TIMELINE.md)을 따른다.



## Issue #550 — Milestone 독립 관리 진입

기존 Milestone Dashboard의 canonical 날짜/ID 평면 목록과 project-root 추가로 native 행/현재 viewport 없이도 관리할 수 있다. name/date 생성 form은 type=milestone/duration=0을 기존 보호 gateway로 보내며 parentTaskId를 생략하고 현재 Summary/scope를 부모로 추론하지 않는다. 성공 revision 검증 뒤 유일한 새 canonical M taskId로 같은 Editor를 연다. 상세·소속·관계·Copy ID/허용 단일 복사/삭제/완료·재개 및 날짜/정확 member 일정 조회를 기존 gateway로 재사용한다. readonly와 완료 구조 잠금·Assignment·incident Link·revision/session/Origin/server authority, fullE/P/manual Ready=null을 유지한다.

보고 필터/KPI/freshness와 Gantt 인스턴스를 보존하며 같은 이름/날짜·전체0/조건0·scope 밖 endpoint를 구분한다. dirty 생성 초안의 폐기 확인, pending 닫기/중복 제출 차단, 401/412/network/stale 입력 보존과 실제 목록 focus/삭제 fallback을 요구한다. 현재 M행·quickview를 제거하지 않고 새 lane을 활성화하지 않는다. #549 Week header 의미 FAIL는 #551 활성화 전 독립 gate로 남는다. 명령 inventory/비지원 범위는 [MILESTONE_TIMELINE](MILESTONE_TIMELINE.md#issue-550--기존-dashboard의-독립-관리-진입)을 따른다.

#550 관리 대상의 소멸이 commit된 뒤 RAF 전에 같은 대상이 복귀해도 메뉴를 자동 재개하지 않아야 한다. 명시적 같은/다른 ID 열기를 오래된 focus 복원이 방해하지 않아야 하며, 삭제 확인 취소/Escape는 disconnected trigger에서도 visible Dashboard fallback과 삭제 요청0을 유지해야 한다.

## Issue #552 — WBS 행과 marker-OFF 표시 계약

Native Summary/일반 Task WBS의 matching/context count와 full canonical Milestone 모집단을 분리한다. M native row/bar/대체 endpoint는0이고 production lane/marker/guide·예약 높이·marker-only observer/listener/RAF/date-axis/scroll도0이다. Toolbar 표시 toggle/default ON/temporary ON 및 기존 preference의 제품 활성화 연결은 제거한다. #551 개발 opt-in capability는 보존하고 운영 ON은 #573/#693 후속 범위다.

Legacy mixed/M-only 유형은 다른 조건을 보존하고 M-only의 빈 WBS에 Dashboard 열기/명시 유형만 해제 경로를 제공한다. `Milestone 날짜·소속 확인`은 날짜 미정도 같은 canonical M Editor 상세를 열며 정확한 소속 Task 일정 탐색을 별도 제공한다. 숨은 M select·M 날짜용 범위 확장은 실행하지 않는다. 숨김은 canonical 구조/Link/Membership·Summary 파생·전체 Gate/Ready/Completed·Resource/Target·Copy/Delete/Move/Export를 축소하지 않는다. 기존 Assignment Copy·완료/관계 및 API/auth/revision 서버 잠금은 불변이다.

main #667 공통 sync/observation/Coordinator/axis authority를 재사용한다. 기본 WBS `separate-milestones`와 명시 build-time `NEXT_PUBLIC_GANTT_WBS_MODE=legacy` 비상 복구는 marker gate와 독립이며 복구에는 재빌드/재배포가 필요하다. [최신 Timeline 계약](MILESTONE_TIMELINE.md#issue-552--wbs와-milestone-표시-분리) 및 [검증 계획](TEST_PLAN.md#issue-552--marker-off-기준선-재검증)을 따른다.


Issue #550 412 충돌 이후에는 로컬 생성 초안 재제출을 차단하고 최신 revision 확인을 요구한다.

## Issue #615 — F1 공통 공정·제품 표준·WorkArea

제품 표준 공정은 동일 product ID에 공유한다. 적용 공정은 #538의 유효 BUSINESS_UNIT/PRODUCT/SITE_ENTITY 조합에 소속하고 표준 유래 또는 사업장 추가의 출처를 구분한다. 한 사업장의 추가 공정은 다른 occurrence에 전파하지 않는다. WorkArea는 적용 공정 하나에만 소속하며 선택 사항이다. 같은 표시명은 다른 ID로 허용하고 가짜 기본 구역은 생성하지 않는다.

기존 `project_processes` 자유 트리·ID·Task/설비 연결을 유지한다. 명시 mapping endpoint만 공통 occurrence/선택 WorkArea를 연결·해제한다. 미매핑 legacy는 계속 조회·편집 가능하며 이름/부모 계층으로 변환하지 않는다. 표준 diff 조회 후 명시 apply로 occurrence만 반영하고 Project 공정·물류는 자동 변경하지 않는다.

공통 쓰기는 기존 Project Master 관리자 세션으로만 허용한다. Project 편집자는 global master를 변경할 수 없다. Project 매핑은 edit session/Origin/If-Match 및 processCatalogRevision 검증 후 실제 매핑 변경 성공당 Project revision을 한 번 증가시키고 동일 값 no-op은 증가시키지 않는다. 사용 중 삭제·reparent·분류 변경은 409이며 명시 해제 후 다시 선택한다. copy는 동일 triple에서 local 공정 ID를 새로 만들고 공통 ID는 유지한다. 매핑 원본 Template 저장은 포맷 확장 전 409다. 이 절은 F1 시점 기준이며 **현재 Target CRUD는 #616에서 구현**되었다. Target 연결 UI와 Resource 축은 후속 #617~#621 범위이고, #672는 F2 API/SQLite 인수 검증을 보완한다.

## Issue #616 — Target grouping

A Project Target groups one or more existing Project Equipment/System instances and may share an instance with other Targets. Process scope requires explicit mapped Project Process (WorkArea optional within occurrence); project_common scope permits Project-scoped System only. Labels are not identities, original quantities and control/coordinator/Resource role relations remain intact. Changes advance a single Project revision and preserve strict session/Origin/CAS. Full Template/JSON backup is not implied by schedule-only JSON; unsupported Target-bearing exports are rejected. #617 owns WBS whole/subset binding.

## #616 Target Template roundtrip

Project Template은 공정 occurrence/선택 WorkArea와 Target/typed members를 빠짐없이 저장해 새 Project에서 원본 물류 인스턴스가 아닌 새 공정·설비·시스템·Target/member identity를 생성해야 한다. 동일 MCS가 여러 Target에 속해도 신규 Project에 System 한 건만 있어야 하고 공정/WorkArea global 참조는 유효 BU/Product/Site triple에 속해야 한다. 파손된 관계·존재하지 않는 member는 Project 전체 rollback, 이전 Template schema는 하위 호환한다. WBS Binding은 #617, full JSON은 #379 분리.


## #672 — Target F2 추가 인수 검증 (2026-10-14)

#672의 v0.108.0 기준 F2 Target CRUD 및 Template v2를 기존 공유 인스턴스 무손상/원자성·권한·0025→0026 파일 DB 재시작·bounded HTTP 테스트로 검증한다. #617 WBS–Target binding 구현 전 `referencedByTaskCount=0`은 미지원 표시용 임시 필드일 뿐 실제 연결 Task 개수를 의미하지 않는다. 정식 릴리스 #167.1 PASS와 F2의 모든 인수 AC 증거는 별도로 판정한다.

## Issue #617 — WBS–Target 연결 수용 범위

- AC1~AC3: Task의 여러 Target, ACS-only subset, 설비단독 legacy Task, 연결 없는 관리 Summary를 지원한다. self/subtree의 직접+모든 조상 합집합은 입력 순서와 무관하며 모든 출처를 보존한다. legacy shared MCS를 Target 배정으로 확대하지 않는다.
- AC4: whole 구성 변경/새 조상의 영향은 최신 revision으로 확인한다. subset member 삭제·coverage 초과·사용 중 Target 삭제는 전체 rollback하며 빈 subset을 whole로 확대하지 않는다.
- AC5: reparent/cut은 identity를 유지하고 copy/Project Copy/Template은 명시 연결만 보존·재매핑한다. 상속 평탄화·원본 WBS/Milestone 수정·미지원 형식의 silent loss를 허용하지 않는다.
- AC6~AC7: 기존 read/edit session·Origin·strong If-Match를 재사용하며 읽기는 revision을 변경하지 않는다. Domain/API/DB/Target/Editor/테스트/Copy·Template·포맷/계획/변경 이력을 동기화한다.
- AC8: `referencedByTaskCount`의 null=미지원, 0=실제 0건, N=고유 일반 Task N건을 구분하며 Summary는 별도로 세고 Milestone은 일반 Task 수에서 제외한다. legacy directTaskCount와 targetCount는 다른 의미다. 미산출 값을 삭제·KPI 근거로 사용하지 않는다.

`0.109.0` 구현 후보이며 전체 인수는 exact-Head 원격 검증 이후 별도 판정한다. Target authoring UI/Resource 계산은 #618/#619 이후, 정식 릴리스 승인과 병합은 이번 PR CI 시작 범위에 포함하지 않는다.


## Issue #618 — Logistics Target F4 기본 구성·연결 UX

기존 물류 Workspace에서 공정/선택 WorkArea 또는 명시 프로젝트 공통 Target을 구성하고 기존 Equipment/System 인스턴스를 생성/재사용한다. Task/Summary는 복수 Target·whole/subset·self/subtree·optional 작업수량을 편집하며 직접/상속/legacy 출처를 구분한다. Target 상세↔WBS는 canonical 동일 Task Editor와 동일 Target composer를 사용하고 조회 때문에 Task를 복제하거나 원본 WBS를 재구성하지 않는다. 공유/whole/subset 영향·삭제 보호·revision·권한·초안·접근성·반응형 계약은 [Target 계약](LOGISTICS_TARGETS.md)과 [F4 실행 원장](exec-plans/active/ISSUE_618.md)을 따른다. Resource 집계와 고급 Dashboard/전용 Timeline은 후속이다.

## Issue #732 — Milestone 전용 관점과 기존 관리 보존

대시보드의 Milestone root 단독·사용자 동적 하위 축을 공통 versioned 조회로 제공하고 기존 추가·편집·소속·관계·전체 Gate·필터·삭제 보호를 보존한다. Target0 직접 연결, selected Task/Assignment와 full Gate 분리, 조건 밖 생성 성공 안내·동일 원본 Editor/복귀, 날짜미정/member0/selected0·미배정·미연결 구분과 marker OFF·조회 mutation0이 요구된다. 기존 단일 effective 소속·Gate/공수 계산 authority는 그대로다. [Work Packet](exec-plans/active/ISSUE_732.md)의 보존표·AC별 실제 증거로 판정한다.

## Issue #342 — 국가 캘린더 관리

KR/CN/VN/PH/TH/MX/US의2026~2037을84개 슬롯으로 관리한다. 검증된 공식 자료만 Scheduling에 사용하고 미확보/부분 자료는 UNAVAILABLE로 유지한다. 관리자 JSON/CSV Preview→전체 연도 원자적 교체와 날짜/출처 CRUD를 제공하며, 수동 날짜 변경은 공식 출처를 무효화한다. 국가 원본 갱신은 기존 Project Calendar/Task/revision을 바꾸지 않는다. 자세한 계약은 [국가 데이터 운영](COUNTRY_CALENDAR_DATA.md) 및 [API](API.md)의 #342 절을 따른다.

## Issue #866 — i18n Phase A (ko/en/vi) / 전체 적용 전제 (2026-11-05)

- **R34 현행:** 브라우저에 저장된 유효한 선택 `ko/en/vi` 우선, 없으면 브라우저 선호의 첫 지원 언어, 지원되지 않으면 `ko`; 선택은 탭 이동·새로고침에 지속. `<html lang>`/SSR 첫 렌더/ARIA와 static locale/숫자·날짜 표시를 동기화한다.
- Phase A는 앱 Shell/Header/상단 주요 메뉴·SVAR Gantt static locale의 적용과 안전한 오류 코드 처리만 제공한다. 저장되는 date-only/UTC, Project/task/Issue 이름·사용자 자유 입력, 근무일·W##, ID/name/code/enum/SQLite/API 권한·revision은 불변이다.
- 사용자 요구 완성은 **Phase B/C**의 관리형 기준정보 표시명 별도 저장·수동 관리·원문 fallback 및 Project/Editor/Issue/Dashboard/Administrator 모든 화면 3언어·실제 DB/HTTP/화면 E2E까지 포함한다. Phase A 이행만으로 Issue #866 AC02~09 전체 완료/정식 release 승인으로 취급하지 않는다. [세부 계획](exec-plans/active/ISSUE_866.md).

## Issue #866 — Phase C 전체 화면 표시와 원문 보존 (2026-11-05)

R34의 전체 적용은 Project/Task Editor/Issue/물류·Resource·Milestone/관리 화면의 고정 UI·도움말·ARIA·validation과 날짜·숫자 표시를 ko/en/vi로 제공하는 범위다. 사용자 이름·본문·설명·사람 이름은 불투명 원문이며 사전 key와 같아도 자동 번역하지 않는다. 관리형 이름은 현재 언어의 선택적 translations만 사용하고 없으면 원본 name을 표시한다. 선택·저장·관계는 기존 ID/code/enum·권한·revision/CAS를 유지한다.

locale 변경은 데이터 mutation이나 Gantt/Editor 재초기화의 근거가 아니며 dirty 초안·선택·scroll·401/412 stale 잠금을 보존해야 한다. 알림은 고정 key/parameter descriptor를 현재 언어로 표시하고 canonical date-only·timestamp·근무일·KPI 산식은 변경하지 않는다. [Phase C 설계](I18N_PHASE_C.md)의 오류 신뢰 경계와 검증 인계를 따른다. HIGH / OWNER_MANAGED의 새 Head 원격 검증은 현재 NOT TESTED이며 로컬 구현 PASS는 독립 인간 QA·Owner ACCEPT가 아니다.

## Issue #921 — Issue의 관련 설비·유형 규칙

설비군은 글로벌 logistics_equipment_types.code이며 managementUnit=fleet가 아니다. none은 미지정, selected는 명시 개별 UUID와 유형 코드 합집합, all은 미래 등록을 포함한 해당 Project 전체다. 유형0건 선택도 보존하며 유형 해석은 현재 Project 설비만 포함한다. Task-origin 최초1회 canonical effectiveEquipmentIds를 개별 기본값으로 적용하고 유형/all로 승격하지 않는다. 사용자 추가/해제·Task 변경·locale·재조회가 이를 자동 초기화하지 않는다. 오류는0건으로 위장하지 않고 명시 none 확인 또는 재조회한다. [Packet](exec-plans/active/ISSUE_921.md).

## Issue #892 — 고정 UI 번역 관리

전역 관리자 세션을 사용해 KO·EN·VI 고정 문구를 검색·비교·검증하고 초안을 게시/철회/복원한다. 유효한 게시 문구만 앱의 표시 경로에 반영하며 정적 사전은 서비스 이용과 초기 렌더링을 지원한다. [제품 흐름 및 기술 경계](I18N_OVERRIDES.md)

## Issue #931 공정·설비 통합

프로젝트 기준정보에서 공정·WorkArea·설비 유형·설비를 단일 탐색과 상세로 관리한다. 실제 구역의 빈 유형을 저장하고 설비의 다중 구역·미지정 연결을 표시한다. 동일 설비를 표시 경로마다 선택할 수 있으며 범위 집계는 고유 원본과 물리 수량으로 계산한다.

## Issue #932 동일 설비의 여러 공정 사용

동일 실물 설비는 Project 설비 원본 하나로 관리한다. WorkArea 링크를 추가해 여러 공정에서 사용할 수 있으며 신규 등록, 사용처 추가와 해제, 원본 삭제는 별도 동작이다. 물리 수량과 Task/Issue의 직접 참조는 원본을 따른다. 주 관리 공정은 선택 사항이다. [공정·설비 화면 계약](PROJECT_UX.md#issue-932-설비-공유-연결).


## Issue #933 공정·설비 관리

공정·설비 관리는 프로젝트 전체 등록 개요 및 정확 범위 탐색을 제공한다. 신규 등록은 시작한 locale의 필수 원본 이름과 다른 두 언어의 선택 입력을 사용한다. 기존 설비의 실제 구역 관계 변경은 트리의 공유 연결·해제 명령에서 수행한다. [Work Packet](exec-plans/active/ISSUE_933.md).
