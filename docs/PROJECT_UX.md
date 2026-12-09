## Issue #935 — 오늘 날짜로 이동

프로젝트의 **일정** 화면에서 표시 단위 옆 **오늘**을 누르면 오늘 날짜가 차트 가운데로 이동한다. 날짜축 끝에서는 이동 가능한 범위 안에서 오늘을 보여 준다. WBS·Resource·설비와 읽기 전용 화면에 같은 버튼이 있다. 날짜는 브라우저의 현재 날짜를 기준으로 한다.

일 표시에는 오늘 숫자를 굵게 표시하고 주 표시에는 그 주 안의 오늘 위치에 밑줄을 표시한다. 자정이 지나거나 탭으로 돌아오면 날짜 표시가 바뀐다. 범위 확보에 실패한 경우 같은 도구 모음에 재시도 안내를 표시한다. [검증 계획](exec-plans/active/ISSUE_935.md)

## Issue #934 — I01 등록 프로파일과 I02 관계 검색

I01 등록 CTA는 UX-14의 Issue 조회 높이와 semantic primary를 상속한다. I02는 관련 Task 한 건 또는 자유 텍스트와 유형·설비 복수 선택을 각각 검색 입력·펼침·확정 요약으로 제공한다. Task 이름 검색은 상위 경로와 Summary 하위 계층을 보존한다. 설비 이름은 현재 표시명과 원본 이름을 검색하며 유형·개별 선택을 구별한다. 결과 패널은 한 번에 하나를 표시하며 폭과 배치 여유가 부족할 때 기존 본문 내 패널을 사용한다. [사용자 절차](PROJECT_ISSUES_USER_GUIDE.md) · [검증](exec-plans/active/ISSUE_934.md).

## Issue #927 — 표시 정책 적용

신규·수정·재사용은 [UX-13/14](UI_UX_GUIDELINES.md#ux-13-내부-식별자-기본-비노출)를 따른다. 동명은 업무 문맥 우선, 기술 ID는 요청형 원문 상세로 확인하며 기본 inline 예외는 Owner 승인/최소 범위/검증이 필요하다. 이 문서의 과거 ID 병기 표현은 자동 예외가 아니다. 원본 ID·검색·정확 선택/저장·삭제·권한/revision 및 명시44px 편집 계약을 보존한다. #927은 일정 자체 개편을 포함하지 않는다.

프로젝트 목록은 제목·생성 명령 뒤에 검색, 필터, 결과 건수를 묶는다. 좁은 폭에서는 결과 건수를 다음 줄로 보낸다. 신규 프로젝트와 설정은 이름에 여유 폭을 주고 상태 선택기의 폭을 제한한다. Issue 편집은 제목과 저장 영역 사이의 본문 스크롤을 유지한다. 관련 Task와 설비 선택은 넓은 창에서 나란히 놓고 좁은 창에서는 Task, 설비 순으로 쌓는다. 등록·발생일은 두 필드가 들어갈 수 있는 좁은 창에서도 한 행에 둔다. [#929 화면별 배치와 검증](exec-plans/active/ISSUE_929.md)

## Issue #925 — 기준정보와 시스템 조회 (2026-11-28)

네 기준정보 하위 메뉴·여섯 대시보드 관점을 유지한다. master.relations는 활성 screen/subview가 아니며 URL/저장값/뒤로가기 입력에서 master.systems로 정규화한다. master 비표시는 schedule로 복귀한다. 구 WBS 저장 spec의 systemView만 제거하고 유효 systemIds/필터·선택·펼침을 보존한다. live API의 폐기 mode는 정상 조회로 확대하지 않고 오류로 거부한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #920 — 터치 지원 PC의 실제 입력별 행 밀도

터치 지원 여부만으로 마우스 Ctrl+휠을 잠그지 않는다. 초기 touch-capable 환경과 실제 본문 터치 조작은44px를 사용한다. 실제 Ctrl+휠 아래는44→34→32→30→28px로 전환하며, 초기44px에서 휠 위는44px를 유지한다. fine 프로파일 확대 상한은34px다. 세 View의 행 안 제어는 실제 프로파일을 따라 이웃 행을 침범하지 않는다. 기존 단일 Coordinator·body hit-test·브라우저 확대 제외 영역·잠금과 canonical 쓰기0를 유지한다. [실행·검증](exec-plans/active/ISSUE_920.md).

## Issues #898 / #899 — 실제 본문 휠·조회 Task 탐색

일정 frame의 단일 non-passive capture listener가 현재 보이는 WBS/Resource/설비 본문 좌표와 소유 DOM을 확인한다. 유효 cancelable Ctrl+휠은 밀도 mutation/recovery 보류 중에도 브라우저 확대를 유발하지 않게 취소한다. 비취소 이벤트는 차단 성공으로 간주하지 않는다. 일반 wheel과 header/toolbar/input/menu/dialog/외부는 기존 동작을 유지한다.

Resource/설비 Grid 단일 클릭·선택 버튼 Enter/Space는 canonical Task 선택과 클릭한 viewRowKey의 현재 Chart 시작점 정렬만 수행한다. 정보 버튼(키보드/터치), 더블클릭, 기존 Chart Bar는 같은 canonical Task Editor를 연다. Group은 expand/collapse만 한다. 원본 Task/Link/Revision·readonly 권한과 숨긴 WBS Core/viewport는 보존한다. 용량 부족·날짜 없음·미측정은 typed 결과이며 Editor 자동 진입이나 축 확장으로 우회하지 않는다. 상세 [실행 계획](exec-plans/active/ISSUE_898.md).

## Issue #889 / #890 — 일정 View의 동일 배치·밀도·언어

View 전환은 공통 toolbar와 작업면 안의 내용만 바꾼다. 조회 전용·작업 건수·다시 조회/오류는 공통 상태 슬롯에 표시한다. WBS 선택 도움말은 44px ContextHelp 버튼으로 전체 문구를 열고 focus/click/Escape와 전체화면을 지원한다. Resource/설비 Grid는 WBS의 열 폭/순서/표시 상태와 Day/Week 2단 헤더를 재사용한다. Ctrl+휠은 세 View의 Grid/Chart 본문에서 34→32→30→28px 및 역방향34px 상한, coarse44px을 적용한다. 조회 View는 canonicalTaskId로 원본 작업 정보만 열며 추가/수정/drag는 제공하지 않는다.

언어 왕복은 header source identity로 현재 문구를 재생성하며 레이아웃·선택·scope/filter·현재 사용자 scroll/초안을 보존한다. canonical Task/Link/Assignment·revision·서버 쓰기를 발생시키지 않는다. 실제 검증/미검증은 [Packet](exec-plans/active/ISSUE_889.md)을 따른다.

---

## Issue #881 — Project workspace 표시 설정 (2026-11-07)

기본 일정 / Issue / 대시보드 / 기준정보 주 탭의 표시 여부는 프로젝트별 canonical `workspaceTabs`를 따른다. Issue·대시보드·기준정보는 각각 숨길 수 있고 일정은 항상 남는다. 표시 설정 UI는 프로젝트 설정의 네 번째 탭이며 편집 세션 보유자가 저장한다(Owner-only 후속 #882). DB 저장값은 모든 조회자에게 동일하며 비활성화된 탭의 URL/legacy navigation/브라우저 복원/내부 목적지 요청은 일정으로 안전하게 fallback한다. 현재 dirty/pending 상태와 Gantt/Editor/Task 선택은 비정상 종료되거나 remount되어서는 안 된다. 탭 숨김은 서버 ACL이나 데이터 삭제가 아니다.

프로젝트 설정은 기본 정보·작업 캘린더·편집·보안·화면 표시의 **네 탭**을 유지한다. 48rem 이하의 좁은 화면에서는 탭 목록이 가용 너비에 따라 줄바꿈되며, 한 행에 탭을 강제로 눌러 넣거나 390px 포커스 테두리를 가로 스크롤 영역 바깥에서 잘라서는 안 된다. 1440px에서 `End`로 네 번째 탭을 선택한 뒤 390px로 변경해도 포커스 6px outline·offset이 tablist 영역 내부에 전부 남아야 한다. 다른 탭의 초안/권한, keyboard Home/End/Arrow, 기존 modal 닫기/포커스 복원 계약은 그대로 유지한다. [F881-006 원장](ISSUE_881_FAILURE_ANALYSIS.md).

---

## Issue #880 R2 — 고급 필터와 Gantt 작업면의 높이 배분

데스크톱에서 고급 Task 필터는 잔여 높이에 맞춰 축소하고 자체 세로 스크롤을 사용한다. 첫 필드·44px control 접근을 위한 최소7rem을 확보하며 기존 최대높이와 모든 필드·조건을 유지한다. 일정 Gantt는 toolbar의 실제 높이 외에 native header72px·coarse3행132px·scrollbar/border 여유를 포함한 최소14rem 작업면을 가진다. Resource/설비의 가상화된 조회면은 최소17rem을 갖고 canvas 전체높이가 상위 작업면 크기를 늘리지 않도록 유지한다.

두 최소영역도 들어가지 않는 낮은 창에서는 schedule scope-panel 내부의 안전 세로 스크롤로 필터와 작업 행에 접근한다. 문서 전체의 가로 overflow나 필터 필드 삭제로 해결하지 않는다. 모바일의 기존22rem, Fullscreen의 실제 viewport 배분, hidden/inert WBS의 공간0과 mounted instance를 유지한다. 표시영역 변경은 filter/open/선택·scroll 상태·날짜축/원본 권한·mutation의 변경 근거가 아니다. [원장 R2](ISSUE_880_FAILURE_ANALYSIS.md)와 [Packet](exec-plans/active/ISSUE_880.md)의 실제 geometry/keyboard·동결회귀 결과로 판정한다.

## Issue #880 R1 — View 왕복의 선택과 재조회 위치

WBS에서 선택한 여러 Task·Core primary·Shift anchor·기존 Copy는 Task를 새로 선택하지 않는 View 왕복에서 유지한다. 비-WBS에서 특정 원본 Task를 명시적으로 열면 그 새 선택이 우선한다. WBS 복귀 자체를 새 single-selection gesture로 취급하지 않는다.

Resource/설비의 source 재조회·Editor/작업면 복귀 중에는 검증된 이전 표시의 공간 크기만 보존하고 현재로 확인되지 않은 Task 행·편집 동작을 활성화하지 않는다. 유효한 같은 문맥에서는 원본 row/path·날짜 앵커와 viewport를 복구하고, 새 query/scope/scale/선택·실제 wheel/key 입력을 과거 복원으로 덮지 않는다. 언어는 표시 변경이며 같은 View의 위치를 초기화하지 않는다. 같은 Project revision에서도 카탈로그 재조회 결과가 달라질 수 있으므로 새 검증 응답마다 행 앵커를 다시 해석한다. 오류·권한·stale/응답역전은 정상 최신 View와 구별한다. [누적 원장 R1](ISSUE_880_FAILURE_ANALYSIS.md)과 [Work Packet](exec-plans/active/ISSUE_880.md)의 실제 RED/GREEN·환경별 판정을 따른다.

## Issue #880 — 일정 View 전환

Gantt 상단의 표시 단위 앞에 `View` label과 `WBS / Resource / 설비` 선택을 둔다. 기본 WBS는 기존 기능을 유지한다. Resource·설비는 같은 원본 Task의 날짜/진척/상태를 다른 계층으로 조회하며 가상 분기는 접기/펼치기만 제공한다. 같은 업무가 여러 경로에 보일 수 있고 이는 원본 복제나 합계 증가가 아니다. Group-only 업무를 멤버에게 배분하지 않으며 Fleet는 등록 설비 한 건이다. Summary 직접 Assignment의 원본 확인은 기존 WBS Task Editor/담당자 경로에 남고 일반 Task의 개인 배정으로 전파하지 않는다.

비-WBS 실제 Task의 작업 정보 열기는 기존 Editor를 사용한다. 가상 Group/개인/유형/모델/설비 행은 Task Editor나 WBS 문맥 메뉴를 열지 않는다. 직접 drag/resize/progress/link/inline/키보드·clipboard·구조 편집은 차단한다. Editor 실제 저장은 기존 Project session/권한/dirty·pending/revision 정책이 결정한다. 편집 중이나 복구 잠금에서는 View 선택을 잠그고 이유를 제공한다.

조회 중/실패/자료 변경은 정상 최신 View와 구별하며 retry 또는 WBS로 복귀할 수 있다. 선택 복귀는 원본 Task를 기준으로 유효 경로와 fallback을 사용한다. View/표시 단위/검색·필터/범위/Fullscreen·밀도는 독립 상태이며 기존 WBS Core는 보존한다. 데이터 및 SVG/PNG Export는 기존 canonical WBS 계약이고 활성 Resource/설비 화면의 스크린샷 출력 기능은 추가하지 않는다. 실제 폭·keyboard·성능·미검증은 [Work Packet](exec-plans/active/ISSUE_880.md)과 [원장](ISSUE_880_FAILURE_ANALYSIS.md)을 따른다.

## Issue #866 Phase B — 프로젝트별 공정/WorkArea 표시명 (2026-11-05)

- Project Process, Project WorkArea의 수동 표시명 번역값은 해당 Project 범위의 owner row에 부착한다. 다른 Project의 이름·번역을 복제 연결하거나 원본 name/ID를 변경하지 않는다. Global Process Type/표준/현장 공정 원본과 프로젝트 사본의 소유권·권한을 구별한다.
- Locale 변경은 프로젝트 편집 세션/작업 원본·Gantt 상태를 변경하지 않으며 조회 목록은 현재 언어 번역(없으면 원문)을 표시한다. 모든 화면 전환·미저장 Draft 비회귀 전수는 Phase C에서 계속 검증. [Phase B](I18N_PHASE_B.md).

## Issue #869 — Project Issue 목록 수직 스크롤·고정 등록 폼 (2026-11-04)

데스크톱에서는 Project Issue 목록 데이터 영역만 독립적으로 수직 스크롤하고, Project 상위 패널의 중복 수직 스크롤을 제거한다. KPI·검색·페이지네이션은 목록 바깥에 고정하고 표 안 가로 스크롤·sticky 헤더·검색/기본 상태 필터(#867)를 유지한다. 낮거나 좁은 화면은 컨트롤 접근을 위해 상위 안전 스크롤과 폼 열 분리를 허용한다.

등록/수정 dialog의 헤더와 `Issue 명` 필드는 본문 스크롤 밖에 두고, 날짜(등록일/발생일/완료일)·등록자/담당자/상태는 각각 데스크톱 3열, 신규 비밀번호/확인만 2열이다. 내용 입력 8행·최소 11.5rem. 완료일은 미완료에서도 열을 차지하지만 비활성·저장 null, 완료 시만 편집/필수다. 관련 Task가 Issue 내용보다 앞에 있고, 미저장/비밀번호/readonly/Task Editor 복귀·정확 원본 ID 보존은 #854/기존 계약 그대로다.

## Issue #867 — Project Issue 목록 초기 필터 (2026-11-03)

Project Workspace의 Issue 탭은 환경변수 `PROJECT_ISSUE_DEFAULT_STATUS_FILTER`로 최초/초기화 선택값을 구성한다. `all/open/registered/in_progress/completed` 이외 값과 미설정·빈 값은 `all`(전체)이다. 사용자가 바꾼 필터는 검색·탭 전환으로 자동 초기화하지 않으며 기존 Issue read gate·KPI/삭제 제외 규칙은 유지한다. [Issue 사용자 가이드](PROJECT_ISSUES_USER_GUIDE.md)를 따른다.

## Issue #854 — 조회 가능한 프로젝트 Issue 등록·Task 연계 편집

공개 프로젝트는 편집 잠금 해제 없이도 **Issue 탭 → Issue 등록**을 허용한다. 비공개 프로젝트는 기존 조회 세션을 유지하고 Issue 등록만으로 일정 수정 권한이 생기지 않는다. Issue 비밀번호/확인·발생일/상태/완료일·Task/리소스 정확 ID·논리 삭제/KPI 계약은 이전과 같다.

Task Editor 작업 정보 탭 하단의 `Issue 등록` 명령은 readonly에서도 노출되나 Task 초안 변경/서버 mutation/Revision 충돌이면 비활성화한다. clean 상태로 호출하면 같은 Issue 등록 폼으로 이동하고 `관련 Task`를 현재 원본 Task ID/이름으로 초깃값 지정한다. `연결 해제`는 ID와 텍스트를 함께 비우며, 검색해 다른 Task ID 선택 또는 수동 텍스트 연결이 가능하다. 일반 Issue 탭 생성에는 자동 연결을 남기지 않는다. 성공/취소는 최신 canonical Task Editor와 focus로 복귀하며 SVAR 인스턴스/scroll/scale/selection을 리셋하지 않는다. 390/768/1024/1440/1920px·키보드·dirty/pending 보호를 검증한다.

## Issue #822 — Ctrl+휠 세로 밀도 조절

일정의 Grid 또는 Chart **본문**에 포인터를 놓고 `Ctrl+휠 아래`로 행·본문 글꼴·Task bar를 함께 축소하고, `Ctrl+휠 위`로 기본 크기까지 확대한다. fine pointer의 행은34/32/30/28px, Grid 본문 글꼴은14/13.3/12.6/12.04px이며 기존 명시12px 보조 제어는 최소 크기를 유지한다. 최초 fine 진입은34px, 터치 지원 환경은44px로 시작한다. #920부터 실제 마우스 Ctrl+휠 아래는44→34→32→30→28px로 전환하고 초기44에서 휠 위는44를 유지한다. 실제 본문 터치 조작은44px로 복원한다. 최종 단계별 실측과 검증 범위는 [#822 Work Packet](exec-plans/active/ISSUE_822.md)에 기록한다.

동일1440×1000 fixture의 실제 DOM 계측은 다음과 같다. Summary는 native root 대비 약60%이며 동일 Task의 Grid/Chart 중심 차이는0.5px였다. 이 값은 아래 로컬 정제 증거의 환경 범위이며 모든 기기·운영 성능을 보장하지 않는다.

| 행 높이 px | Grid 글꼴 px | 일반 bar px | Summary visual px | 완전히 보이는 행 |
| --- | --- | --- | --- | --- |
|34|14|27|16.2188|18|
|32|13.3|25|15|19|
|30|12.6|23|13.8125|21|
|28|12.04|21|12.625|22|

[DOM 증거](evidence/issue-822/issue-822-density-dom.json)에서 기본→최소→기본의 치수와 날짜X546px/폭72px·scrollLeft0 불변을 확인한다. 깊이 스크롤한 별도 [기준 행 증거](evidence/issue-822/issue-822-anchor-dom.json)는 id57의 viewport 내 중심 offset360px가32→30→28→30→32→34px에서 유지됨을 기록한다. Geometry fixture는 canonical99/native WBS98행이고 anchor fixture는 canonical129/native WBS128행이다. 이 대표 범위는1000Task+2000Milestone 장기 실증을 대체하지 않는다.

Grid/Chart는 하나의 ProjectGantt-local 밀도 상태를 공유한다. Day/Week·scope/filter·fullscreen·대시보드 왕복에서 같은 상태를 유지하고 브라우저 재시작 후 설정은 저장하지 않는다. 휠 아래는 더 많은 행을 표시하며 날짜축 가로폭/단위·일정 데이터·revision·Export는 바꾸지 않는다. 일반 휠과 Gantt 밖 Ctrl+휠은 기존 동작이며 header/toolbar·텍스트 입력·dialog/menu/popover는 밀도 조작에서 제외한다. 유효 Ctrl+휠만 native capture/non-passive listener가 소유하고 browser/time zoom 중복을 막으며 deltaMode의 pixel/line×16px/page×100px를60px 임계로 누적하여 정수 단계를 적용한다. 250ms 유휴·방향 반전 시 잔량 초기화, RAF당 최대1단계 및 cleanup을 적용한다. 저장·복구 대기나 드래그 중에는 대상 Ctrl+휠의 기본 확대를 취소하되 밀도 변경을 잠시 보류한다. 터치 가능성에 따른44px 안전 전환은 별도로 유지한다.

공개 SVAR `cellHeight`가 양쪽 행 높이를 소유하고 Grid 본문에만 글꼴/line-height를 적용한다. Summary60% 시각 계층과 full-size hitbox·#818 활성 progress stacking·인접 Task 우클릭을 보존한다. 기존 단일 viewport coordinator/port가 실제 Task ID와 본문 내 Y offset을 기준으로 밀도 anchor intent를 처리한다. 새 사용자 입력/문맥은 오래된 복원보다 우선하며 직접 scrollTop 배율 계산·별도 writer·remount를 도입하지 않는다. 각 단계의 fresh projection 관측·중심 오차≤1px·수평 좌표/scrollLeft·canonical write0은 실제 검증 증거로 확인한다.

## Issue #824 — 조회·기준정보의 역할별 밀도

공통 WBS 조회는 Milestone·공정&WorkArea·설비·물류 시스템과 기존 리소스 소비자에서 같은 typography와 포인터별 크기를 소유한다. 본문은14px 전후, 도구는13px/20px, section 제목은16px를 기준으로 하고 fine36px·coarse/혼합 포인터44px 이상을 사용한다. 넓은 화면의 빠른 검색은 보이는 label과 입력을 같은 행에 두며 좁은 폭·긴 문구는 의미 단위로 wrap한다. 고급 조건수·현재 경로/기간·초기화·pending/error/stale는 밀도 개선을 위해 숨기지 않는다.

Milestone 계층 조회와 전체 Gate·관리 구획은 각각 이름과 범위를 유지한다. 작은 제목·hairline 경계·간격으로 title→toolbar→body를 구분하며 선택 Task/Assignment·계획공수와 전체 Milestone Ready/Blocked/Completed·기준일·명시 완료를 합치지 않는다. 기존 원본 편집·일정/조회 왕복의 경로·필터·focus와 단일 Gantt instance는 유지한다.

프로젝트 기준정보4관점은 상위 workspace의 폭·gutter를 재사용하고 원본 관리에 필요한 제목/도움말·권한 상태를 제공한다. 공정/WorkArea 동시 비교, 설비의 원본 수량·여러 구역, 시스템 업무 연관, 프로젝트 참여등록과 개인 Task배정을 서로 구분한다. 전역 Global Resource는 별도의 개인/그룹·구성원 원본 관리 화면이다.

전역 Resource·물류 유형·프로젝트 마스터 목록은 본문14px 전후·보조12–13px·section16px·관리40px/coarse44px를 비교 기준으로 사용한다. 관리 workspace100rem·gutter24/16px와 인증 폼32.5rem/40px 제한은 보존한다. dialog·native choice·편집 폼의 별도44px 계약을 전역 축소하지 않는다. 이름/코드·역할·비활성·삭제 불가 이유·관계와 명시적인 표 column budget을 유지하며 좁은 화면의 가로 scroll은 표가 소유한다.

위 내용은 목표·소비자 계약이며 실제 구현/실행 범위는 [통합 Work Packet](exec-plans/active/ISSUE_824.md)과 [25개 AC 검증 추적](ISSUE_824_VALIDATION.md)을 따른다. 최초 감사의 공개 readonly 관측·synthetic 관리자 UI·실제 HTTP/SQLite·현재 운영 데이터 및 원격 CI를 서로 대체하지 않는다.

## Issue #825 — 물류 dashboard 공용 shell

KPI·공정&WorkArea·설비·물류 시스템의 embedded 물류 shell은 상위 project workspace가 제공하는 가용 폭 전체를 사용하고 inline gutter를 다시 더하지 않는다. 상위 peer 탭 바로 아래에 해당 조회 도구와 데이터가 이어지며, `물류 구성 / Gantt WBS와 독립` 제목을 중복 적층하지 않는다. 기준정보 소비자의 기존 제목·ContextHelp·조회 전용 안내는 유지한다. 대시보드의 현재 편집 권한은 상위 프로젝트 context로 계속 식별한다. Milestone의 기존 full-width host는 바꾸지 않는다.

KPI 조건은 기준일/자동 기준일, 임박 일수, 시스템 선택, 활성 조건, 새로고침을 의미별 compact 그룹으로 자연 wrap한다. mobile에서 모든 제어를 전폭 세로로 강제하지 않으며 bar 높이는 실제 내용과 padding으로 결정한다. 긴 option·연결된 기간 오류·집계 모집단/평가일·단위·미산정/부분값 경고와 keyboard focus를 clip하지 않는다. KPI 카드의 adaptive 배치·숫자 강조와 정확 원본/drill·복귀·조회 상태/응답 역전 계약은 유지한다. 기준정보 표의 숨은 접근성 설명은 table scroll owner 안에 위치시켜 문서 전체를 밀지 않으며 표의 내부 가로 scroll과 원래 accessible name을 유지한다. 동적 WBS 조회의 검색/typography/control 밀도는 후속 #826 범위다. [계획·검증 경계](exec-plans/active/ISSUE_825.md).

## Issue #819 — 리소스 6개 분석 화면의 밀도·이름 우선 회귀 교정

대시보드 → 리소스의 기본 현황, 차트, 동적 계층 탐색, Milestone 교차, Resource Plan, 견적·Excel은 같은 compact host를 사용한다. fine pointer 제어는36px·13px label/20px line-height, coarse는44px target을 유지하며 버튼의 내용 중앙·같은 행 input/select/button 정렬을 맞춘다. KPI 숫자 강조와 action label typography를 분리한다. 다른5관점·관리/Task Editor의 크기를 이 변경으로 일괄 수정하지 않는다.

현재 조건/범위 → 주요 KPI → 표/차트 → 보조 진단/Export 순서로 읽히게 하고 의미별 제목·hairline·semantic surface를 사용한다. 반복 사용법은 명명된 도움말, snapshot/revision/내부 ID는 접힌 상세로 제공한다. 이름과 사용자 의미의 맥락을 먼저 표시하며 canonical ID·검색·드릴·복사 값은 그대로다. 기간/분모/단위·선택 범위와 Project 전체 참고·부분값/미설정/비가산·권한/오류/stale 정보는 계속 인접 표시한다.

6peer 상태와 독립 필터·명시적 기간 인계·조회-only·정확 Task/Assignment drill·Plan/견적/Excel·늦은 응답/복귀 계약은 보존한다. 상세 구현·실제 before/after 및 원격 결과는 [#819 Work Packet](exec-plans/active/ISSUE_819.md)에 구분 기록한다. 과거 #807/#809의 검증 결과를 새source PASS로 재사용하지 않는다.

## Issue #818 — 활성 진행률 핸들과 인접 Task의 포인터 대상

Summary를 hover하여 native 진행률 핸들이 표시되어도 다음 Task 중심의 실제 우클릭은 그 Task의 메뉴/Editor를 열어야 한다. #816 비표시 marker의 visibility 교정을 유지하고 Project-local bar stacking 경계로 활성 marker가 다음 sibling body를 가로채지 않도록 한다. 실제 native progress drag 중에만 소유 bar의 표시 우선순위를 올려 숫자가 인접 bar에 가려지지 않도록 하고 mouseup 뒤 평상시 stacking으로 복귀한다. native top80%/26px·Summary marker/move 분기와 leaf body 이동/resize를 보존하며 Summary60%·34px fine/44px coarse·Day/Week·readonly/fullscreen·Grid↔Chart 중심±1px·날짜/x-width·같은 root/scroll/canonical 계약은 유지한다.

Summary 진척은 자손에서 계산하므로 handle의 native hit/drag 분기 검사는 직접 진척 PATCH 성공을 뜻하지 않는다. Summary native progress는 기존 canonical 복구·write0을, leaf는 실제 HTTP/SQLite 진척0/50/100·bar 이동/resize를 각각 검사한다. Core2.7.3 Summary right edge는 resize가 아닌 move이며 직접 일정 PATCH는 금지다. 원본과 같은 Summary 일정 미리보기 잔류는 이번 CSS 교정으로 해결했다고 주장하지 않는다. 화면별 raw mouse·elementFromPoint·실제 Editor 대상 증거와 미검증 조합은 [#818 Work Packet](exec-plans/active/ISSUE_818.md)·[누적 원장](ISSUE_818_FAILURE_ANALYSIS.md)에 기록한다. #816의 F816-006 실패와 과거 CI 성공은 보존하며 새로운 source의 로컬 성공을 exact-head Full/Trusted/독립 인간 QA/Owner 승인으로 대체하지 않는다.

## Issue #816 — Project Gantt 세로 정보 밀도 및 터치 보존 (2026-10-26)

- 일반(fine-pointer) 환경의 SVAR Core 2.7.3 공식 `cellHeight`는 **34px**이다. 기존 공식 기본 38px 대비 -4px(-10.5%); 동일한 고정 작업면에서 이론상 약 11.8% 많은 행이 들어간다. 가시 행 증가량의 *실제 계측*은 브라우저 실행 전 NOT TESTED다.
- `(pointer: coarse)`에서는 기존 선택 체크박스의 44px 터치 목표가 행 사이에 겹치지 않도록 행 자체를 **44px**로 사용한다. 선택 label은 일반 행의 기존 min-height 38px 제약을 제거하고 행 안을 채운다. MediaQuery 변경은 같은 <Gantt> 공개 prop만 갱신하며 새로운 native instance remount/viewport 초기화는 허용하지 않는다.
- 선택 label의 중앙·여백과 input 탭은 native checkbox 활성화 한 번으로 처리한다. label의 pointerdown/mousedown/click은 Grid 포커스·행 선택 처리로 전파하지 않으며 native 기본 활성화·onChange/Shift range·Space·Context Menu는 보존한다. 터치 도중 Grid 포커스가 click 대상을 바꾸던 실패와 로컬/원격 구분은 [단일 실패 원장](ISSUE_816_FAILURE_ANALYSIS.md)의 F816-004를 따른다.
- 일반 Task 바는 Core의 row-height 파생 치수를 사용하므로 짧아지며(34px row의 예상 bar 27px), Summary의 #375 `::before{inset:20% 0}` 60% 몸체/진행률과 full-size hitbox는 그대로 둔다. Summary visual/Task root 비율은 0.55~0.70, 각 Grid/Chart 동일 ID의 Y 중심 차이는 ±1px이어야 한다.
- 진행률 marker는 native `top:80%`·26px 크기/drag 위치를 유지하고 **비표시 상태를 hit-test에서도 제외**한다. 기존 bar hover 또는 `wx-progress-in-drag`에서만 표시한다. 34px 행에서 다른 Summary의 투명 marker가 다음 Task 우클릭을 가로채던 F816-005를 수정하는 범위이며, 활성 marker에서 raw 포인터로 다음 Task를 우클릭했을 때 이전 Summary가 열리는 별도 F816-006은 미해결 PRODUCT/AC4 FAIL로 원장에 분리한다. 중앙 배치로 Task 중심 이동을 progress drag로 바꾸지 않는다.
- Grid/Chart 패널 높이·가로폭·날짜 header, Day/Week 수평 좌표/기간, native scrolling/80+ 가상행/독립 Grid Y 금지, readonly/edit, Fullscreen, 기존 Task/Milestone/Empty Summary·링크·일정·Export 계약은 변경하지 않는다. [Work Packet](exec-plans/active/ISSUE_816.md)과 [Test Plan](TEST_PLAN.md)에서 실제 증거/미실행을 구분한다.

## Issue #809 — Release #198.1 / #556 일정→리소스 복귀 포커스 계약 (2026-10-26)

일정의 `담당자·공수 조회` 및 `Summary 전체 담당자·공수`에서 리소스 조회 뒤 `원래 보기`로 돌아오면 정확한 출발 명령이 DOM에 연결되고 활성화된 후 키보드 포커스를 복구한다. 2회의 `requestAnimationFrame`은 `navigationLoading`으로 인한 disabled 및 화면 활성화 완료의 증거가 아니다. 버튼이 교체되면 `data-schedule-resource-drill` 논리 식별자로 같은 제어를 다시 찾고 패널 visibility·pending·enabled 전이를 관찰한다. source 소멸 시에만 유효한 일정 탭으로 복귀하며, 새 사용자 pointer/keyboard/wheel·실제 다른 focus owner/모달/새 navigation generation이 자동 복원보다 우선한다. 원래 Summary/rootTask·선택·read-only·Gantt instance·viewport 상태는 유지한다. [검증·실패 경계](ISSUE_809_FAILURE_ANALYSIS.md).

## Issue #809 — 리소스 차트 작업면

`대시보드 → 리소스 → 차트`는 기간 투입·업무 집중·기여 분포 중 한 유형을 보여 준다. 기존 기본 현황·동적 탐색·Milestone 교차·Resource Plan·견적/Excel은 그대로 접근한다. 현재 범위·기간·기준일·단위를 먼저 확인하고 그래프와 같은 수치의 데이터 표에서 원본 근거를 연다. 차트를 열지 않은 기존 보기에는 차트 공간을 예약하지 않는다.

개인/Group·Role/개발등급 및 Milestone/공정/WorkArea/설비/System은 기존 원장의 ID로 선택한다. 분류 소계는 중복 가능하며 전체를 다시 합산하지 않는다. 기간별 선택 계획과 같은 개인의 Project 전체 참고를 구분하고 개인 Peak/초과일을 Group 평균으로 숨기지 않는다. 개인 미배정 Task·미설정/부분합·0·환산 미설정과 전체 Milestone Gate는 별도 의미다.

차트와 데이터 표는 동일 분석 응답을 소비한다. 원본 상세/일정 이동은 해당 snapshot과 정확 Task/Assignment를 검증하고 기존 editor/host gateway로 전달한다. 표시 이름을 ID 대신 전송하지 않는다. 조건 변경·응답 역전·stale/error에서는 낡은 근거 명령을 금지하며 readonly도 기존 서버 권한을 따른다. 상세 닫기·일정 왕복은 유형/선택/표 스크롤/초점을 보존한다. T0 개인 미배정 진단을 선택하면 개인 조건 적용 전이라는 범위를 명시한다. 해당 진단의 일정 이동만 개인 조건을 제외한 같은 원본 출처에서 정확 Task 집합을 확인하며, 현재 개인 report의 ID 집합을 넓히거나 다른 차트 조건을 자동 동기화하지 않는다. 이 명시 인계는 개인/Group/Role/등급·개인 검색/활성 조건만 제외하고 taskSearch·실효기간/기준일·Task/실물·원 scope·환산 기준을 유지하며 같은 canonical dataSnapshot 세대를 확인한다. 실패/출처 변경은 원조건을 유지한 채 낡은 명령을 잠그고 재조회를 안내한다. 같은 query/방문의 확정 모델은 복귀 DOM을 보존하지만 오류/known-stale/수동 새로고침은 캐시를 무효화한다. 실제 증거와 미검증 범위는 [Work Packet](exec-plans/active/ISSUE_809.md)에 기록한다.

## Issue #807 — 리소스 단일 작업면

`대시보드 → 리소스`는 기존 분석의 **기본 현황**으로 시작한다. 같은 작업면의 `동적 계층 탐색 / Milestone 교차 / Resource Plan / 견적·Excel`에서 필요한 분석을 선택하며, 기존 분석과 동적 보고를 기본 펼침으로 동시에 적층하지 않는다. Milestone 교차의 계층/비교, Group/개인·Role/등급, 주월 Plan·일별 과투입, 개발 견적·Excel과 동적 root/사용자 하위 축은 기존 consumer를 사용한다.

기존 보고와 동적 보고는 검색·selector·snapshot 의미가 다르다. 각 조건·선택·접힘·단위·스크롤과 현재 적용 범위를 따로 보존하며 기간·기준일만 사용자가 명시적으로 가져온다. 이 동작은 Resource/Group·고급 조건·개인 조회 구성을 자동 초기화하거나 두 snapshot이 같다고 표시하지 않는다. 견적 보기 진입과 개발자 조건 적용은 구별한다.

활성 분석만 요청·원본 명령을 수행한다. 비활성 분석은 상태를 유지하며 숨은 focus와 늦은 응답을 차단한다. 원본 편집/일정 왕복은 방문 ID·source·해당 peer와 정확 Task/Assignment를 보존하고 새로운 범위 진입과 이전 방문 복귀를 구분한다. 기존 dirty/pending/readonly·권한·revision/stale 및 Gantt 상태 계약을 따른다. 실제 실행 범위와 미검증은 [Work Packet](exec-plans/active/ISSUE_807.md)에 기록한다.

## Issue #553 — Milestone 행·마커 OFF Export 사용자 경로 (2026-10-25)

Milestone은 native Grid/Chart 행·bar/생산 marker를 표시하지 않고 Dashboard/소속 Task/Editor에서 접근한다. 일반 WBS 검색/접힘·Day/Week·상위 탭·Resource drill과 무관하게 서버 원본 Stage Gate·관계·공수/Resource 집합은 유지한다. 내보내기 대화상자는 원본 일정과 현재 Gantt 표현의 차이를 짧게 고지하며 형식별 canonical scope는 [#553 사용자 가이드](MILESTONE_USER_GUIDE.md)를 따른다. 별도 Timeline marker ON 기능은 #573/#693 선택 후속이다.

## Issue #800 — KPI 기준 Geometry 회귀 관측

대시보드 6관점은 **같은 Project/fixture·실제 브라우저 source**로 측정하고 KPI를 KEEP 대조군으로 사용한다. #798 5관점 툴바와 #799 지표 수정의 회귀 관측은 최초 요약·표 데이터 Y/가시 값·행, control wrap/overlap, 표 소유 scroll, 문서 X overflow, loading/error/stale 및 native focus/Escape를 구분한다. 390/768/1024/1440/1920×900px의 캡처도 동일 root font·DPR·locale/timezone·실제 DOM version과 증거 hash가 확인돼야만 비교한다. KPI의 원래 높은 모바일 첫 표 Y는 KPI 오류로 일괄 판정하지 않는다.

실제 테스트는 [#730 기존 #798 사례의 확장](../tests/e2e/issue-730-view-composer.spec.ts)이며 6관점×5폭 30개 geometry 관측과 12개 대표 viewport attachment를 기록한다. 다른 원본 Task/Assignment/전체 Gate/Resource Plan·접근 권한·Gantt/Editor의 기능 PASS는 기존 독립 spec이 소유한다. #457 역사 원본을 덮지 않고 새 source의 PASS/FAIL/NOT TESTED 및 [#800 coverage](ISSUE_800_UI_GEOMETRY.md)를 참조한다. 원격 CI, 운영/native125% 검증은 별도 게이트다.

## Issue #799 — 6관점 요약·지표 표시

KPI의 기존 네 카드·품질 패널·세부표와 Milestone 전체 상태·관리 카드/표, Resource Plan matrix는 유지한다. 다섯 동적 대시보드의 공통 요약은 label과 값·단위의 위계를 구분하고 숫자를 tabular로 비교한다. 구성 참고/프로젝트 참여 참고와 필터된 작업/개인 배정, 전체 Milestone Gate·전체 Capacity/Plan은 별도 모집단으로 읽는다.

기존0·미산정·공수 미설정·알려진 부분합·환산 기준 미설정과 미연결/진단 문구를 보존한다. 요약을 카드로 통일하거나 상태색만으로 의미를 전달하지 않는다. #798 toolbar·조회 구성과 원본 drill·필터/선택/scroll/focus 복귀·권한/계산은 기존 계약을 따른다. [6관점 인벤토리/실측](ISSUE_799_DASHBOARD_METRICS.md)와 [Work Packet](exec-plans/active/ISSUE_799.md)에서 실제 브라우저·로컬·원격 검증 상태를 구분한다.

## Issue #506 — Context Menu Task Above/Below의 sibling·화면 일치

Grid/Chart의 우클릭 `Add > Task above/Task below`는 기존 `task-commands`의 `anchorTaskId`와 `placement="before"|"after"`를 사용한다. 선택 Task와 동일 parent에 즉시 앞/뒤로 생성하며 서버 응답의 root·nested `siblingOrder`는 family별 0부터 연속한다. WBS scope의 허용된 하위 Task에서는 동일하며 scoped root 자체의 앞·뒤 추가는 비활성화한다.

서버에서 확정된 canonical snapshot을 SVAR public `add-task`로 반영할 때 기존 다음 sibling이 존재하면 `mode="before",target=next.id`를 우선하여 삽입한다. 다음 sibling이 없을 때만 `mode="after",target=previous.id`로 tail에 놓는다. Grid 행 및 Chart bar의 즉시 순서가 일치해야 하며 Gantt/API instance remount/불필요한 move, 권한·선택·접힘·스크롤·스케일 리셋을 유발하지 않는다. 새로고침도 SQLite read-back 순서를 따른다. [#506 Work Packet](exec-plans/active/ISSUE_506.md), [Test Plan](TEST_PLAN.md).

## Issue #798 — 동적 대시보드의 빠른 필터와 조회 설정

Milestone·공정&WorkArea·설비·물류 시스템·리소스는 관점명·현재 적용 경로·도움말을 한 header에 두고, 작업 검색·상태·기간·새로고침을 빠른 제어로 제공한다. 표의 이름 찾기·이름 정렬·관점별 조건과 기존 조회 구성은 `필터·조회 구성`에서 연다. KPI 화면과 구성 참고/필터된 작업/전체 Gate·개인 Plan/Excel 요약은 기존 계약을 유지한다.

작업 검색은 서버 조회 모집단을 바꾸고, 표의 이름 찾기는 행 표시만 제한한다. 고급 영역이 접혀도 적용 조건 수·값과 이름 찾기의 서버 고유 총계 유지, 적용 정렬·System 전체/선택 범위를 확인할 수 있어야 한다. 고급 조건 초기화는 작업 검색·상태·기간과 하위 축·접힘·scroll을 유지하며 고급 필터·표 이름 찾기·역순 정렬·선택 시스템를 해제한다. 상세·System 선택은 해제하며 폐기 mode를 생성하지 않는다. 조회 초기화는 현재 조건뿐 아니라 기존 개인 조회 설정·선택·접힘·scroll의 초기화를 포함한다. 고급 영역을 열거나 닫는 행위는 초안·적용 조건·snapshot·결과·원본 데이터를 바꾸지 않는다. 마지막 고급 조건을 해제해 초기화 버튼이 사라지면 지속 표시되는 필터·조회 구성 trigger로 focus를 복원한다.

제어를 접어도 composer와 System 속성 초안은 mount 상태를 유지한다. Escape는 열린 최내측 disclosure부터 닫고 그 summary로, 고급 영역을 닫을 때는 가시 trigger로 focus를 복원한다. 탭·일정 복귀의 관점별 상태, 이전 응답 무효화·stale/pending/readonly·dirty 및 401/412의 기존 host/editor 잠금은 유지한다. 구현·5폭 실측·선택 회귀 및 원격 미검증은 [Work Packet](exec-plans/active/ISSUE_798.md)을 따른다.

## Issue #479 — Project visibility + private unlock UX

**F-006 (2026-10-24, PR #794):** Template 생성폼에서 공개범위 필드셋을 시작일과 편집 비밀번호 사이의 12-column/2-column 자동 배치에 끼워 넣으면 768px에서 비밀번호가 다음 행으로 밀려 기존 #282 `project-create-layout.spec.ts`의 `sameRow(startDate,password)` 계약을 깨뜨린다. 생성 Form의 DOM/키보드 순서와 화면 Grid를 **이름→담당자→시작일→비밀번호→공개범위(독립 전체 행)→설명**으로 일치시킨다. 768~1024px에서는 이름/담당자, 시작일/비밀번호 2열을 보존하고 1440px 이상 12-column 간격을 유지한다. 모바일 320/390px에서는 1열 reflow, 공개/비공개 radio는 원래 label/fieldset/disabled 의미와 focus를 유지하는 compact inline 그룹으로 배치한다. 브라우저에서는 기존 7폭(320/390/768/1024/1440/1600/1920)의 전체 #282 geometry/overflow 및 양쪽 공개범위 라디오 토글을 검사한다. 기존 테스트의 행 정렬 assertion은 제거·완화하지 않으며 신규 원격 Full 결과 전 수정 후보는 NOT TESTED다.

Creation and Template instantiation expose public/private radio choice (default public). Existing public list links remain links; private list rows show compact text `비공개` and a button opening the Password dialog rather than directly navigating/pre-fetching sensitive data. Copy of a private Project also authenticates before navigating. Wrong password/rate-limited/network/cancel return to list, clear password draft, preserve focus through WorkspaceDialog. Private direct URL SSR displays no project name, description or Task; generic lock page accepts password and refreshes on success. The Project settings security tab edits visibility and submits the same guarded PATCH as other Project metadata. Expired/revoked session on subsequent canonical fetch clears stale client snapshot and requests a locked SSR refresh. Text + lock icon, keyboard focus, Escape and dense table layout follow DESIGN.md; mobile widths390/768/1024/1440/wide and browser screenshots remain NOT TESTED prior to PR CI. [Work Packet](exec-plans/active/ISSUE_479.md).

## Issue #792 F792-001 — 기존 연결 source 수정 중 Task Editor 탐색 경합 차단

원본 `scope` PATCH는 공통 `ProjectTaskEditor`의 기존 pending lock과 결합해야 한다. 직접 설비·System·공정·리소스·이름 초안 생성/저장과 다른 탭 전환/닫기는 PATCH 응답·canonical reload 완료 때까지 차단한다. 상속 provenance/원본 UUID/동적 whole/coverage 및 일반 조회·Gantt scroll/selection/Task 작성은 이 동작으로 새로 기록하지 않는다. 사용자에게는 editor 내부 native disabled와 `aria-busy`가 적용되며 실제 5폭·키보드/Focus 시험 결과는 원격 Chromium 성공 전 `NOT TESTED`. P1 리뷰/Fail 기록: [#792 원장](ISSUE_792_FAILURE_ANALYSIS.md), [Task 계약](TASK_EDITOR.md).

## Issue #792 — 보존된 Summary 출처 적용 범위의 opt-in 편집

#785의 구형 Target 메뉴/화면/상세를 복구하지 않고, 기존 Task Editor 연결 출처 아래에 **Summary 직접 원본 한 건의 범위 조정**만 노출한다. 기존 read-only 출처 표기를 모두 editable로 바꾸지 않는다. 동적 whole·subset+coverage 및 inherited source는 원본과 별도이고, 자손 Task에서 inherited source를 복사해 직접 수정하지 않는다.

사용자 순서: 원본 출처별 select → 변경 scope self/subtree → 영향 Task 건수 미리보기 → 확인 후 적용. 서버 source fingerprint/Project revision/token이 변하면 FAIL/CANCEL, 활성 없는 membership의 확대를 금지한다. 다른 직접 연결 dirty/pending·readonly인 동안 mutation disabled; 원본 UUID·coverage·Resource 공수·SVAR Gantt writer는 불변. 디자인은 기존 context editor의 버튼/도움말/오류 token을 재사용하며 실제 Chromium5폭·키보드/Focus 실증은 NOT TESTED. [가이드](TARGET_RESOURCE_USER_GUIDE.md), [설계](exec-plans/active/ISSUE_792.md).

## Issue #785 — 실물 관점과 폐기 화면 복원

상위 `일정 / 대시보드 / 기준정보`, 대시보드 `KPI / Milestone / 공정&WorkArea / 설비 / 물류 시스템 / 리소스`, 기준정보 `공정&WorkArea / 설비 / 물류 시스템 / 리소스`를 유지한다. 별도 Target 보기·관리·연결·카탈로그·진단·숨은 패널은 제공하지 않는다. 구형 `dashboard.target`은 `dashboard.process`, `master.targets`는 `master.processes`로 입구에서 정규화한다. 복원된 URL/저장 설정으로 폐기 UI를 다시 mount/fetch하지 않는다. 제어/조율 관계 기능은 폐기한다.

Task Editor는 직접 공정/구역·설비/System 선택과 기존 연결 출처를 구분한다. 기존 자료는 실물 이름·정확 source Task·범위/구성 선택·coverage로 읽고 직접 체크박스로 자동 변환하지 않는다. 안전한 source 자체 편집이 없는 부분은 읽기 전용으로 안내한다. 기준정보 변경 영향은 실물→Task 경로로 확인한다. 조회·탭 왕복의 canonical write0·같은 Task/Assignment·Gantt instance/선택/scroll/열폭·dirty/stale·focus 복귀를 유지한다.

기존 Resource 요약·Milestone·Group/Role/등급·Plan·Capacity/과투입·정확 상세·Excel은 보존하며 폐기 축의 비교 화면은 제거한다. `screenKey`→[사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md)의 실물 화면 절로 연결한다. #720 `/manual` 구현은 별도 미완료다. 아래 과거 Target 보조 UI·복귀·편집 안내는 #785 이전 이력이며 현재 경로가 아니다. [설계/검증](exec-plans/active/ISSUE_785.md).

## Issue #556 — 일정 상단 P1과 조회 명령

일정의 정상 전체 scope·열린 Summary0 상태는 별도 범위 탐색 행을 렌더하지 않는다. Summary가 하나라도 열려 있으면 전체 활성 여부와 관계없이 `전체 일정 보기`와 열린 범위 탭을 제공한다. invalid scope의 경고·복구 명령, rootTask 직접 링크/새로고침, 범위별 필터는 유지한다. 마지막 탭을 닫으면 존재하는 작업 검색 제어로 focus를 복원한다. 전체 전환 버튼은 탭이 남아 있을 때 기존 초점 대상이다.

상위 `일정` 탭과 중복되는 visible 제목과 정상 설명을 제거한다. `#schedule-heading`은 `sr-only` heading/프로그램 focus 대상으로 남아 기본 scope의 접근 가능한 이름 및 기존 복귀를 보존한다. 실제 빈 작업·무일정/저장 중 상태는 필요한 경우에만 compact 상태로 제공하며 오류/충돌 알림·재시도는 기존 경로를 사용한다.

검색·필터 인접 직접 명령 `담당자·공수 조회`는 기존 선택 ID로 #528 조회를 실행한다. 현재 Summary가 있으면 별도 `Summary 전체 담당자·공수`를 표시한다. 각 명령은 선택 없음/일반 Task 없음/처리 중/편집기 열림에 맞는 설명을 제공하고 readonly 자체는 차단 사유가 아니다. 개인 배정0은 기존 서버 조회 후 빈 안내이며 임의로 다른 Task/담당자까지 확대하지 않는다. dirty/stale·진행 중 탐색·복귀 및 M/D·M/M/환산 기준은 기존 handler가 소유한다.

좁은 화면에서는 검색·필터와 조회 그룹을 의미 있게 줄바꿈한다. Gantt 내부 toolbar/fullscreen 소유권은 바꾸지 않는다. 실제 px/5폭·키보드·상태 보존 검증 및 별도 환경 미검증은 [Work Packet](exec-plans/active/ISSUE_556.md)에 기록한다.

**#556 F-003 (2026-10-24):** 설정·작업 편집·확인 등의 top-layer dialog를 열었다는 이유만으로 배경 일정의 조회 그룹에 긴 비활성화 사유를 *visible inline*으로 치환해 Gantt/Grid/Chart 위치나 높이를 이동시키지 않는다. 대화상자가 떠 있는 동안 배경의 inline 문구는 현재 선택/범위의 기존 짧은 힌트를 그대로 유지하고, 실질적인 잠금 사유(예: `열린 편집·확인 창을 닫은 뒤 조회할 수 있습니다.`)는 해당 disabled 버튼의 `title` 및 연결된 `aria-describedby`(비가시적 텍스트)로 정확히 제공한다. 대화상자를 닫으면 이유 연결과 기존 선택/범위 힌트를 원상 복구한다. 정상 화면에서는 상황에 맞는 가시 안내와 44px 조회 버튼을 유지하며 readonly 조회/정확한 Task·Assignment scope는 변경하지 않는다. 모달 검증 오류·오류 알림함 기록과 background Gantt 인스턴스·기하 안정성은 [`project-modal-feedback.spec.ts`](../tests/e2e/project-modal-feedback.spec.ts)의 독립 회귀로 보존한다. 이번 원격 F-003의 사전·사후 크기 증거 및 새 Head 미검증은 [단일 실패 원장](ISSUE_556_FAILURE_ANALYSIS.md)에 누적한다.

## Issue #762 — 공정&WorkArea 단일 관리 작업면

`기준정보 → 공정&WorkArea`의 공정 목록에서 검색·비활성 포함·추가/수정/정렬/안전 삭제와 작업 구역 선택을 제공한다. 선택 공정의 WorkArea0..N을 같은 화면 아래에서 관리하며 구역0개는 정상이다. 신규 입력은 이름을 우선하고 기술 code/ID는 자동 생성 또는 식별 정보에서 확인한다. 분류 triple·유형·제품 표준·현장 공정·매핑을 먼저 입력하지 않는다.

기본 경로에서 기존 현장 공정 조회/매핑표/4단계 catalog 입력을 분리한다. 필요한 기존 공유 기준정보·연결 관리는 접힌 고급 보조 경로로 유지하며 Project 편집권과 global 관리자 권한은 분리한다. 새로고침은 현재 내부 자료 재조회이고 외부 동기화·자동 적용을 뜻하지 않는다. 직접 구역과 기존 공유 구역의 source/편집 가능 여부를 구별하고 공유 원본의 무단 복제·재귀속을 하지 않는다. 직접 구역 원본 drill은 정확한 WorkArea/owner ID의 편집 dialog 또는 조회 문맥을 열고 취소 뒤 원래 계층/초점으로 돌아간다. 기존 공유 구역의 원본 변경은 고급 보조 경로의 관리자 인증을 유지한다.

탭 복귀에서 선택·검색·스크롤·비민감 초안을 보존한다. dirty 취소·전환은 폐기 확인, pending에는 반복 제출·닫기/Escape를 차단한다. stale·권한·네트워크 실패는 초안을 유지하고 명시 갱신/권한 복구를 안내한다. 각 표가 가로 scroll을 소유하며 문서 전체 overflow를 만들지 않는다. 5폭/keyboard/focus의 실제 결과는 [검증 원장](exec-plans/active/ISSUE_762.md)으로 구분한다.

## Issue #734 — 설비 대시보드

`대시보드 → 설비`는 고정 설비 root·기본 단독 요약과 기존 공통 조회 구성/표/정확 상세를 사용한다. 접힌 조회 구성의 축 추가/삭제/위아래 이동과 두 예시는 개인 보기이며 저장된 설정을 자동 덮어쓰거나 WBS/Target를 수정하지 않는다. 설비 유형과 작업 검색/상태/기간 필터를 구별하고 원본 정보·연결 진단·관련 전체 Gate는 표 뒤에서 펼친다. 주관리 공정과 모든 WorkArea0..N, 실제 controls와 같은 Task 업무 연관을 따로 읽을 수 있다.

Task/Assignment/설비 원본은 기존 editor로 연다. 편집 취소/dirty 확인, 저장 후 같은 경로·필터·선택 복귀, 정확 일정 이동과 복귀는 기존 source 검증·단일 host·Gantt Coordinator를 사용한다. readonly는 조회만 제공하고 pending/stale/401/412·원본 변경에서는 이전 명령을 잠근다. 최신 snapshot 재조회가 성공하면 다시 선택한다. 조회 설정을 바꾸거나 이전 요청이 늦게 끝나도 최신 사용자 의도를 덮지 않는다. 기준정보 명칭/수량/유형 이름 변경은 snapshot fingerprint를 바꾸며 구 source는 stale 처리한다.

이름 우선·상황형 도움말·기존6열 예산/표 내부 overflow·keyboard/Escape/focus 복원을 유지한다. 5폭의 실제 수용 및 환경별 미검증은 [Work Packet](exec-plans/active/ISSUE_734.md), 사용자 단계는 [설비 현황](TARGET_RESOURCE_USER_GUIDE.md#설비-현황)에 기록한다.

## Issue #736 — 리소스 중심 분석

`대시보드 → 리소스`는 개인 Resource를 고정 root로 하는 전용 consumer를 제공한다. Target0·하위 없음에서 시작하며 사용자가 저장한 개인 보기 구성을 보존한다. 공정→WorkArea→설비/System 형제 및 Milestone→공정 예시는 적용 전 초안이며 추가/삭제/재정렬은 원본을 변경하지 않는다. 등록/역할/실제 개인 배정/비활성과 현재 선택 작업·공수의 모집단을 구분한다.

기존 기본 현황·Group/Role/등급·Milestone/Target 비교·Plan·일별 상세·과투입·견적·Excel을 보조 분석으로 유지한다. 기존 분석의 필터와 새 동적 조회는 독립 상태이며 하나의 필터가 양쪽에 적용됐다고 안내하지 않는다. 같은 출처로 Plan을 열 때는 선택 Task의 공동담당자가 아닌 정확 Assignment ID 교집합을 전달한다. 선택80%/Project 전체140%와 Calendar/기존 Capacity R은 별도로 표시한다.

새 리소스 Excel은 현재 또는 명시 Project 전체 범위를 선택하고 동일 snapshot·source/spec/path·원시ID 검증을 거친다. 다른 root/미지원 출력은 조건 생략 성공 대신 오류와 기존 지원 출력 복구 경로를 제공한다. 기존 Plan/견적 출력은 계속 사용할 수 있다. 정확 원본 편집·일별 상세·선택 밖 과투입 원인 수정 후 이전 방문의 필터·계층·선택·스크롤·포커스로 복귀하며 원본 revision이 바뀌면 최신 조회를 재검증한다. readonly/dirty/pending/stale·401/412와 이전 응답 무효화는 기존 host/editor 계약을 따른다. [계산](RESOURCE_KPI_DASHBOARD.md#issue-736--리소스-고정-관점과-기존-분석의-보존), [실행/한계](exec-plans/active/ISSUE_736.md).

## Issue #735 — 물류 시스템 대시보드

Embedded 물류 통합 조회의 원본 열기는 제공된 canonical 부모 handler를 우선 사용한다. 독립 사용에서는 기존 지원 설비/시스템/공정 editor fallback만 유지한다. 공유 System 저장 후의 focus는 새 report 영수증을 기다리는 기존 gateway가 소유하며, 대기 중 새 사용자 focus에 양보한다. 별도 focus/viewport 복원기를 추가하지 않는다.

시스템 선택을 생략한 기존 저장 조회는 미연결 작업을 포함한 Project 총계를 유지한다. 명시 빈 선택은 빈 결과다. 폐기 systemView만 입력 경계에서 제거하고 다른 필터·펼침·선택·focus를 보존한다.

`dashboard.system`은 시스템 전용 consumer를 사용한다. 기본 단독 요약에서 조회 구성을 열어 시스템→공정→WorkArea→설비→리소스 또는 시스템→Milestone→공정 예시를 적용하고 하위 축을 변경한다. 시스템 속성 선택은 서버 조회 범위를 변경하며 개인 Project/root 설정으로 보존한다. 기존 이름 찾기는 표시 행만 제한하므로 구별한다. 유형·공정 범위·PI/개발자·진단은 접기 영역에서 확인한다.

동일 원본 System·Task·Assignment와 정확 일정은 기존 gateway를 이용한다. dirty 취소/저장·readonly·오류/stale 잠금, 새 snapshot 이후 같은 경로/필터/선택/focus 복귀를 유지하며 조회에 따른 mutation/Gantt remount를 만들지 않는다. Milestone는 현재 작업의 진척과 전체 Gate를 구별한다. #720 매뉴얼의 `dashboard.system`은 [물류 시스템 현황](TARGET_RESOURCE_USER_GUIDE.md#물류-시스템-현황)에 인계하고 앱 내 매뉴얼 route/버튼은 별도 후속이다. [실제 검증 및 미검증](exec-plans/active/ISSUE_735.md)을 따른다.

## Issue #733 — 공정&WorkArea 대시보드

`dashboard.process`는 공정 전용 consumer를 통해 공정 단독 요약과 교차 조회 예시를 제공한다. 공정→선택 WorkArea→[설비 | 물류 시스템]→리소스 및 공정→Milestone→리소스는 같은 Task의 다른 조회 경로이며 실제 지배/제어관계나 WBS parent를 생성하지 않는다. 처음에는 기존처럼 공정 단독 요약을 보여 주고 교차 예시는 조회 구성에서 명시 적용한다. 기존 Project/root 개인 조회 설정은 우선 보존한다.

구성·작업 KPI의 분모를 분리하고 작업0 구성, 구역없음·미매핑·프로젝트 공통을 실제 공정 이름으로 저장하지 않는다. 상세/원본은 현재 snapshot/path의 정확 ID를 재검증하며 dirty/readonly/오류·stale 시 기존 host/editor 규칙을 유지한다. 원본 저장 후 새 report/detail 영수증을 확인한 뒤 같은 경로·필터·선택·focus로 복귀한다. 조회·펼침·구성 변경에 업무 mutation0/Gantt remount0, marker-OFF를 유지한다.

#720 인계는 `dashboard.process` → [공정과 WorkArea 현황](TARGET_RESOURCE_USER_GUIDE.md#공정과-workarea-현황)이며 실제 검증 범위는 [Work Packet](exec-plans/active/ISSUE_733.md)에 기록한다. 기존 #624 Target 호환 화면과 #731 KPI는 별도 유지한다.

## Issue #731 — KPI 보존과 정확 원본 이동

`dashboard.kpi`는 #724의 **대시보드 → KPI**에서 기존 네 카드·세 세부표·조건/필터·계획 공수·품질·Milestone 전체 Gate를 계속 제공한다. 새 범용 트리로 교체하지 않는다. 통합 출처와 snapshot은 현재 조회의 근거이며 등록 구성/진단의 전체 Project 참고를 현재 선택 공수·진척과 혼합하지 않는다.

기존 품질 패널 뒤에 추가 구성·연결 진단을 접어 제공한다. 등록 수/수량/작업0 대상·미연결/개인 미배정·공수 미설정·책임 누락은 정확 목록으로 확인한다. 일반 조회에서도 미연결 Task는 숨기지 않으며 미연결·구역 미사용 자체를 오류라고 단정하지 않는다. #717의 이름 우선/식별 정보와 #719의 상황형 도움말을 적용한다.

Task/Assignment·기준정보는 기존 편집/관리 경로를 재사용한다. 일정 이동은 서버 exact Task ID를 전달하고 출발 기준일·임박 범위·활성/direct-coordination·탭·source/snapshot과 focus를 유지한다. 화면 전환으로 다른 분모를 같은 숫자처럼 보이지 않는다. revision/source 변경·오류/응답역전에서는 이전 drill을 숨기고 명시 재조회로 복구한다. readonly 조회는 유지하고 기존 server edit 권한을 우회하지 않는다. 표가 가로 scroll을 소유하고 390/768/1024/1440/1920px·keyboard를 확인한다.

일정 임시 이동 frame은 출발 KPI의 정확 snapshot·필터를 Resource 이동 검증 context와 별도로 보존한다. 이동/확인/복귀는 전용 KPI source를 다시 검증하며 stale/조회 실패 시 이동을 차단하고 기존 KPI 숫자를 무효화해 같은 조건으로 재조회한다. 다른 Resource 검증 기간을 출발 KPI의 공수 기간으로 표시하지 않는다.

`screenKey=dashboard.kpi`의 #720 매뉴얼 인계는 [KPI 가이드](TARGET_RESOURCE_USER_GUIDE.md#kpi와-구성연결-진단)다. 앱 내 `/manual` route/버튼 신설은 이 작업 범위가 아니다. [기능 보존표·Design Delta B·검증 상태](exec-plans/active/ISSUE_731.md)를 따른다.

## Issue #730 — 다관점 공통 조회와 원본 복귀

대시보드의 다섯 관점은 같은 WBS 작업 원장을 조회하는 공통 구성기/표를 사용한다. 현재 탭의 root를 고정하고 하위 없음·하위 축 추가/삭제/순서 변경·적용/초기화를 제공한다. 공정 아래 설비/System은 같은 깊이 typed 형제이며 설비 root의 공정→System→Resource 및 Milestone→공정 경로를 허용한다. 기존 KPI·Milestone 생성/편집/소속과 full Gate·Resource Plan/기존 상세 기능을 유지한다.

표의 이름 찾기는 표시 행만 좁히는 개인 설정이며 서버 고유 총계의 모집단을 바꾸지 않는다. 작업 검색·기간·상태 조건은 서버 조회 범위다. 실제 적용 기간과 기준일·명시 Task 문맥 출처를 표시하여 두 의미를 구별한다.

Project+관점의 개인 browser 설정은 업무 revision과 분리한다. 다른 Project/root의 조건·펼침·선택·스크롤·focus를 섞지 않고 잘못된 schema/spec은 안내와 명시 복구를 제공한다. 현재 적용 경로와 미적용 구성 초안을 구별한다. 새 명시 공정0..N은 기존 Target/설비/System 유도 공정과 다른 source이며 구 API 기본값을 바꾸지 않는다. 구성 소속과 같은 Task의 업무 연관을 구별하고 등록-only·미배정·미연결도 정상 행으로 남긴다.

표의 viewRowKey는 경로 식별이며 원본 ID가 아니다. 정확 상세와 원본 편집/일정은 동일 spec/filter/path/source snapshot과 서버 Task/Assignment 교집합을 사용한다. E1-t1-M/E2-t2-M에서 E1 상세로 t2를 확장하지 않고 full Milestone Gate만 전체 canonical membership을 유지한다. 조건·source·revision이 달라지면 이전 상세/이동을 무효화하고 재조회한다. 원본 저장 뒤 같은 viewRowKey/path가 새 보고서에도 존재하면 새 snapshot의 상세 완료 영수증을 확인한 후 선택을 복원한다. 경로가 삭제되거나 조건에서 제외되면 이전 상세를 다시 열지 않는다. 기존 editor/탐색 stack·focus 복귀와 같은 Gantt 인스턴스를 사용하며 조회 설정으로 Task/Assignment/Target mutation을 만들지 않는다.

원본 창 열기나 일정 전환의 범위 확인이 대기 중일 때 새 행·상세 명령, 검색·정렬·구성 적용은 이전 이동을 대체한다. 표와 상세 내부의 명령 사이에도 같은 최신 의도를 적용하며, 일정 이동의 추가 범위 확인과 충돌 승인까지 과거 응답이 새 선택을 덮지 않아야 한다. 화면 자체의 로딩 상태는 새 사용자 의도가 아니므로 현재 유효한 이동을 취소하지 않는다.

리소스 원본은 기존 Project 참여/프로필·배정 상세를 정확 ID로 연다. 전역 리소스 프로필 수정은 별도 관리자 영역이며 Project 편집권으로 승격하지 않는다. WorkArea 원본은 기존 공정 카탈로그의 정확 ID를 대상으로 하며 별도 관리자 로그인 전에는 대상을 보존하고 복귀할 수 있다. 인증·취소·초안 닫기 후 출발 관점과 focus를 복원한다.

#720 매뉴얼 인계: `dashboard.milestones`, `dashboard.process`, `dashboard.equipment`, `dashboard.system`, `dashboard.resources` → [동적 조회 구성과 정확 상세](TARGET_RESOURCE_USER_GUIDE.md#동적-조회-구성과-정확-상세). 앱 내 매뉴얼 진입 자체는 #720 후속 범위다. 실제 keyboard/5폭/서버/브라우저 증거와 미검증은 [Work Packet](exec-plans/active/ISSUE_730.md)에 기록한다.

## Issue #726 — 기준정보 관리와 Target 없는 Task 물류 연결

기준정보의 `master.equipment` / `master.systems`는 기존 LogisticsManagement host의 목록·검색·활성 필터·추가/수정/삭제·담당 역할을 공유한다. Target 구성의 원본 편집도 동일 editor를 사용한다. 설비의 선택 주 관리 공정·단품/Fleet·수량·Owner·업체/모델·다중 WorkArea, System의 유형·공통/복수 공정·PI/개발자·공급사를 보존한다. 제어/조율 dialog와 관계 열은 제공하지 않는다.

유형 입력은 두 editor가 같은 field를 사용한다. loading/error/활성 유형0개/미선택과 기존 비활성 유형 유지가 구분되며 입력 옆에 이유·재시도 경로를 표시한다. 유형 사용과 인스턴스 생성은 Project 편집권으로 가능하고 유형 master 등록/활성 변경만 별도 관리자 권한이다. System 공정 한정은 같은 창의 담당 공정1..N 선택을 기존 processIds API로 저장하며 공통은 명시 빈 목록을 저장한다. System도 Equipment처럼 dirty 닫기/Escape 폐기 확인과 revision·권한 변경 시 초안 보존/저장 차단을 제공한다. 원본 삭제 안내는 Target 구성원 해제와 다른 작업임을 명시한다.

Task Editor 물류 연결은 직접 공정·WorkArea 및 설비/System을 기본으로 제공한다. 기존 연결은 실물별 읽기 전용 출처로 제공하며 직접 연결을 자동 작성하지 않는다. 저장·취소·관리 보기 왕복은 공통 canonical/dirty/stale와 같은 Gantt 인스턴스를 유지한다. 관련 화면·키보드·5폭의 실제 증거는 [Work Packet](exec-plans/active/ISSUE_726.md)에서 구분한다.

#720 매뉴얼 인계: `master.equipment` → [설비의 연결 WorkArea](TARGET_RESOURCE_USER_GUIDE.md#설비의-연결-workarea), `master.systems` → [설비와 물류 시스템 원본 관리](TARGET_RESOURCE_USER_GUIDE.md#설비와-물류-시스템-원본-관리), Task Editor 물류 연결 → [같은 Task에 직접 연결](TARGET_RESOURCE_USER_GUIDE.md#같은-task에-직접-연결). 앱 내 `/manual` route·매뉴얼 버튼 구현은 별도다. Design Delta B로 기존 Light/system font·semantic token·이름 우선·progressive disclosure·내부 scroll/focus를 구체화하며 신규 전역 시각 원칙은 없다.

## Issue #717 — 이름과 canonical identity 분리

Milestone 표·원인/관리·공정/설비/시스템·Target·Resource 기본 목록은 이름을 먼저 표시한다. 코드/외부 ID/UUID는 명시 식별 정보에서 전체 확인·복사한다. #409 관계 Editor의 ID 검색은 보존하고 후보는 부모 이름·날짜 문맥, 동명 문맥에만 외부 ID를 보조한다. #285 공정 추가의 서버 코드 생성과 수정의 전체 코드 편집은 유지한다. #519 Membership picker를 재구현하지 않는다. 선택값·React key·URL·저장·API/DB/Export·revision과 Gantt Core는 불변이다. [인벤토리](ISSUE_717_IDENTITY_INVENTORY.md)에 관리/매핑·삭제/공유 변경 확인 예외와 원문 접근 경로를 기록한다.

## Issue #725 — 기준정보 공정·WorkArea 및 설비 다중 구역

이 문단은 #725 도입 당시 화면 기록이다. 2.0의 공정·설비 관리는 프로젝트 소유 WorkArea를 공정 트리에서 편집하고 대시보드에서는 직접 원본으로 이동한다. 공용 기준정보 관리와 매핑 메뉴는 폐기했다. 현재 [직접 문맥 API](API.md#issue-933-공정설비-관리)와 [공정·설비 사용 방법](TARGET_RESOURCE_USER_GUIDE.md)을 확인한다.

`master.processes`의 **기준정보 → 공정&WorkArea**는 Target composer를 거치지 않고 Project 자유 공정 CRUD와 occurrence 매핑을 제공한다. 기존 mapping.workAreaId는 `공정 매핑 기본 구역 (호환)`으로 표시하고 설비의 다중 구역 소속과 구별한다. 공통 관리 영역은 별도 Project Master admin 세션으로 Process Type/제품 표준/사업장 공정/WorkArea의 검색·정렬·활성/사용처·안전 삭제와 명시 선택 표준 apply를 제공한다. Project edit 권한과 공통 관리자 권한을 대신 사용하지 않는다.

`master.equipment`의 기존 설비 추가/수정에서 주 관리 공정과 선택 WorkArea0..N을 분리한다. 각 후보는 실제 소유 공정명·구역 code/비활성 상태로 구별하며 타 공정 구역도 선택할 수 있다. 전체 연결 해제는 초안만0개로 바꾸고 저장 때 한 번 반영한다. 원수량·설비 identity와 Task는 보존한다. Task 직접 연결/Target 구성에서 사용 중이면 구역 관계 변경은409로 거부하므로 사용처를 확인한다. 로딩/조회 실패를 미연결로 보이지 않으며 readonly·pending·stale에는 저장을 차단하고 초안을 보존한다. dirty 닫기는 폐기 확인, 저장 후 canonical 재조회·focus 복귀와 기존 Gantt/탐색 상태를 유지한다.

Task 직접 공정/WorkArea 편집 API는 #726 Editor의 인계 계약이며 이번 화면에서 숨은 Task 선택이나 자동 공정 유도를 만들지 않는다. 공정0·구역0·Target0은 정상이고 집계 #728/#729는 별도다. #720의 `/manual` 제품 route는 아직 없으며 `master.processes`→[공정 관리 가이드](TARGET_RESOURCE_USER_GUIDE.md#공정workarea-관리), `master.equipment`→[설비 구역 가이드](TARGET_RESOURCE_USER_GUIDE.md#설비의-연결-workarea)의 anchor를 매뉴얼 registry로 인계한다. 실행 증거는 [Work Packet](exec-plans/active/ISSUE_725.md)을 따른다.

## Issue #727 — 프로젝트 리소스 등록

`기준정보 → 리소스`(`screenKey=master.resources`)는 프로젝트 참여 목록을 표시한다. 전역 Resource 원본 생성/수정은 `/resources`의 기존 관리자 화면으로 연결한다. Project 편집 권한과 global 관리자 권한은 별개다. 기존 `대시보드 → 리소스`의 조회·Plan·견적·Excel은 보존한다.

이름을 우선 표시하고 역할·개발자 등급·Group·등록 여부·배정 여부·책임 역할·비활성 조건으로 찾는다. 미배정 명시 등록자는 목록에 남고 기존 사용자는 출처 및 등록 필요 여부를 표시한다. 등록 인원/작업 배정 인원은 별도다. 등록만으로 Task 배정·실제 수행·공수·Capacity를 만들지 않는다. 사용 중 해제는 서버가 최신 usage를 재검증하여 차단하며 기존 배정/역할부터 해당 편집기에서 명시 정리한다.

등록은 대화상자의 선택과 실제 저장을 구분한다. readonly는 조회/분석 이동을 허용하고 쓰기를 잠근다. pending 중 중복 저장·해제를 차단하며 오류는 복구 동작과 함께 표시한다. 만료401·Origin403·충돌409·revision412는 자동 성공이나 무단 재시도 없이 최신 상태 재조회/권한 복구로 안내한다. 정확 배정 수정은 기존 Task/Assignment Editor를 재사용하고 저장·취소 후 유효한 출발 control로 focus를 돌린다. 390/768/1024/1440/1920px에서 표가 내부 가로 scroll을 소유한다.

Design Delta B: 이름 우선·기존 semantic token·명시 label·focus/상태·표 내부 scroll 원칙을 구체화한다. 신규 공통 시각 원칙은 없으므로 DESIGN.md 추가 변경은 N/A다. #720 앱 내 매뉴얼은 아직 별도 미구현이며 `master.resources` → [등록·해제 절차](TARGET_RESOURCE_USER_GUIDE.md#프로젝트-리소스-등록과-해제)를 향후 매뉴얼 anchor로 인계한다. 이번 PR의 사용자 가이드 변경은 실제 등록 기능과 같은 변경 단위다.

## Issue #624 — #456 scoped Week/Fullscreen 정확 120px 시작 전 수용량 확인 (CI #2893.1)

기존 #456 Editor 열기/닫기·metadata 저장 후 120px/38px 좌표 보존은 유지한다. scoped Summary의 Week/Fullscreen에서 native scroll 여유가 62px인 상태를 120px으로 강제하면 browser clamp로 실패한다. 테스트는 현재 U2/U3 projection·Core/native axis가 모두120을 수용하는지 확인한 다음 원래 입력을 수행하고, 부족할 때만 실제 wheel 1회로 준비한다. 제품 동작/시각 설계·SVAR native marker-OFF 정책/스크롤 좌표 단언은 바꾸지 않는다. [실패 누적 원장](ISSUE_624_CI_FAILURE_ANALYSIS.md).

## Issue #624 PR #702 — 390px 통합 조회 내부 표 가로 넘침 대응 (2026-10-17)

[CI #2879.1](https://github.com/planner77/masterGantt/actions/runs/39009419792)의 실제 Playwright에서 viewport390px에 document scrollWidth704가 측정됐다(`tests/e2e/issue-624-logistics-unified.spec.ts:107`, 예상≤391). 넓은 Target 688px/Milestone 710px의 **내부 표**는 의도된 해당 표 scroll owner 안에 있어야 하며 document/상위 물류 Grid를 확장해서는 안 된다. Unified 앱 소유 `.root` grid의 암묵적 auto track을 `grid-template-columns:minmax(0,1fr)`·`width:100%`로 바꿔 Grid의 최소 콘텐츠 폭 전파를 차단한다. 별도 synthetic Chromium에서는 390px document712→390 / Resource region client388·scroll710, 768/1024/1440/1920에서도 문서 폭은 viewport 이하를 확인했지만 이는 실제 제품 전체 구조의 PASS가 아니다.

기존 E2E 5폭의 `documentWidth<=width+1` 및390 내부 scroll/정확 Task·Assignment/전체 Milestone Gate·조회mutation0/같은 Gantt 검증은 유지한다. 실패한 viewport에서 root width·scroll owner width·실제 overflow 후보 상위16개를 첨부해 차기 회귀 원인 확인에 사용한다. 테스트값·timeout/skip/QA·SVAR/테이블 최소 너비는 완화하지 않는다. 기존 Light/compact·scroll/focus Design Delta B만 구체화하므로 `DESIGN.md: N/A`. [누적 실패 원장](ISSUE_624_CI_FAILURE_ANALYSIS.md), [Work Packet](exec-plans/active/ISSUE_624.md).

## Issue #624 — 물류 통합 조회 UX·Design Delta B (2026-10-17)

프로젝트 작업공간의 **대시보드 → 공정&WorkArea / 설비 / 물류 시스템**에서 네 관점(공정/WorkArea, 설비 종류·인스턴스, 시스템 종류·인스턴스, Target·Resource)을 단일 compact selector로 전환한다. 기간/Target 빠른 필터와 접힘 상세 조건을 제공하고, 기존 Gantt native WBS/Chart에 조회용 가상 행이나 두 번째 날짜축을 주입하지 않는다. Project 구성 인스턴스 수·고유 설비 수량과 현재 T0 Task coverage/Assignment 계획공수·기간가중 일반 Task 진척을 명확히 나눈다. 공유 MCS/fleet·중첩 Target의 표 행은 중복 표시 가능하지만 전체 집계는 서버 distinct ID다.

Task·Assignment·Target 변경은 기존 정확 editor 경로, 일정 복귀는 기존 source/current scope·snapshot·focus 계약을 사용한다. readonly·stale·dirty/pending/오류/조회 전/결과 없음과 최신 응답 역전을 구별하며, 필터·정렬·접힘·페이지·단위 전환은 저장0이다. 전체 Milestone Ready/Blocked·선행·member와 선택 Assignment Task 수는 별도 열이다. 390/768/1024/1440/1920px, 긴 이름/한국어, 표 내부 scroll·keyboard·focus/Escape·document overflow를 Chromium으로 확인해야 UX PASS다. **Design Delta B**: 기존 Light/compact/progressive disclosure·scroll/focus 원칙 구체화로 전역 신규 원칙 A가 없어 `DESIGN.md: N/A`. [Work Packet](exec-plans/active/ISSUE_624.md).

## Milestone marker-OFF 기본선과 단계 관리 UX 결정 (#548 / 2026-10-15)

[Milestone Presentation Policy](MILESTONE_PRESENTATION_POLICY.md)는 이전 #549~#552의 marker 기본 ON 계획 중 화면 활성화 부분보다 우선한다. #552에서 **native Grid/Chart에는 Summary/일반 Task만 표시**하고 Milestone native 행·Bar/대체 endpoint를 만들지 않는다. 상단 Timeline/guide/마커는 운영 OFF이며 화면 여백도 예약하지 않는다. 기존 Milestone Dashboard는 독립된 탭에서 전체 Milestone 목록·생성·상세·소속 관리·관계·Ready/Completed·Resource KPI를 제공한다.

Task/Summary의 Milestone 명시 소속·상속·override는 기존 Editor와 `Milestone 소속: 전체/미지정/선택` 작업 필터로 접근한다. 조회0/일반 Task0/M-only/날짜 미정과 legacy 유형 Milestone-only를 구별하고, 현재 native Grid에서 찾을 수 없다고 Milestone 삭제로 취급하지 않는다. 기존 `전체 | Task | Milestone` 단축 보기의 변환·안내는 #552의 별도 명시 사용자 UX이며 설정 변경/조회만으로 서버 저장하지 않는다.

Marker OFF인 상황에서 `해당 날짜에서 보기`는 날짜축에 숨은 마커를 만들거나 임시 ON/scroll 요청을 내지 않고 Dashboard의 Milestone 상세 또는 정확한 소속 Task 목록·일정으로 이동하도록 사용자에게 명시한다. 이동·대화상자/Editor 닫기 후의 보이는 유효 트리거로 focus를 복원하며 원래 WBS/Resource filter·selection/scroll·dirty/readonly/pending/stale 문맥을 보존한다. 없는 native Milestone 행을 선택한 척하지 않는다.

Milestone 연관 Summary의 전체 subtree Copy/Cut/Move/Delete, legacy mixed Link, 완료 잠금, canonical JSON/Excel/SVG/PNG 보존, Resource/Target 전체 멤버·Assignment Roll-up은 행 표시와 무관하다. WBS 행 제거 중 Gantt remount·의도하지 않은 scrollbar 위치 초기화·server mutation이 발생하면 FAIL이다.

#667 main-first 공통 상태 정합 → #552 OFF/행 분리 → #553 무손실 교환 → #574 OFF 통합 수용 뒤, 필요할 때만 #573 marker-ON geometry 검증과 #693 독립 marker activation/rollback을 수행한다. #551의 앱 소유 lane은 유지하지만 baseline 제품 UI에 자동 렌더하지 않는다.

---

## Issue #623 — 구성부터 Resource·같은 원본 편집의 수용

제품 공정·두 사업장/선택 WorkArea·TargetA/B/sharedMCS→Task/Summary whole/subset→Resource 계층/교차표→같은 Task/정확 Assignment 편집→원래 WBS/Resource 복귀를 실제 HTTP/Chromium으로 연결한다. name/date/status/progress/allocation/membership은 각각 별도 저장이며 Task 표시 행 중복을 원본 복제로 처리하지 않는다. 기존 Editor·dirty/pending·readonly/권한/stale·focus·same Core/단일 viewport writer를 유지한다.

390/768/1024/1440/1920px의 긴 이름·표 내부 scroll·열 경계·keyboard/Enter/Tab/Escape·복귀와 조회 mutation0을 확인한다. 기존 #621/#622/#528 회귀를 재사용하며 SC-11 집중 수용을 GSC 전체/#574 완료로 확대하지 않는다. Design Delta B,DESIGN.md N/A다. [사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md), [수용표](TARGET_RESOURCE_ACCEPTANCE.md), [Work Packet](exec-plans/active/ISSUE_623.md)에 실제 명령/증거/실패/미검증을 기록한다.

## Issue #621 PR #683 — Resource 상세 Snapshot 무효화·Target 유지 (2026-10-14)

## Issue #622 — Target Plan·선택 밖 과투입 원인·Excel

Plan은 주/월 조회에서 전체 Target 집계 계층을 생성하지 않고 같은 canonical snapshot의 경량 `catalog.targetOptions`로 Target 선택 목록과 정확 Assignment 출처 이름을 표시한다. 전체 Project 참고에서 출발 선택 밖 Target B를 찾아도 임의 `Target · UUID`로 이름을 잃어버리지 않는다. 선택/참고의 범위와 ID는 유지하고 이름만 원본 Target catalog에서 lookup한다. 전체 Target projection을 명시한 Target 보기의 기존 계층·예산은 그대로다.

기존 Resource 화면의 Target/고급 조건을 그대로 Plan에 전달한다. `선택 Target·Milestone·Task 기여`와 `동일 개인의 Project 전체 참고`를 구별하고 같은 R·기간의 전체 부하에 선택 밖 배정이 포함됨을 안내한다. 기간→일별→개인→Assignment 단계에서 출발 선택 조건과 현재 참고 범위·revision을 함께 표시한다. Capacity는 고유 resource-day이며 반복 Group/Milestone/Target 참고값을 합산하지 않는다.

Task 열기와 정확 Assignment 편집은 기존 공통 Editor를 사용한다. 전체 참고에서 선택 밖 원인을 수정해도 출발 Target 조건을 Project 전체 조건으로 덮어쓰지 않는다. 저장 후 최신 report/detail snapshot이 확인되기 전 이전 명령을 잠그며 같은 단계와 유효한 정확 Assignment trigger로 복귀한다. 필터 탈락/삭제로 trigger가 없으면 사유와 유효 Plan control focus를 제공한다. 사용자 입력·dirty/pending·readonly/401·409/412·응답역전 guard를 보존한다.

Excel 대화상자의 current/project 범위는 추가 Resource 보고서에만 적용하며 legacy Gantt/Tasks는 Project 전체다. current는 Target 조건/source를 보존하고 project는 Target/공정/WorkArea/인스턴스·개인·Task/Milestone·exact 제한을 제거하되 실제 기간/asOf/M/M 정책을 유지한다. 관련 계획공수/비가산/미설정·M/M 기준·revision과 Target 출처는 workbook에 남긴다. 기존 #621의 Target Excel 잠금은 R4 지원으로 해제한다.

표는 기존 compact 시각 언어와 표 소유 내부 scroll을 유지한다. 상세 identity340px+나머지3열 각220px의 최소1000px에서 Target 근거를 줄바꿈하고 390/768/1024/1440/1920px·Tab/Enter/Escape·focus를 확인한다. Design Delta B이며 DESIGN.md 수정 N/A다. 실제 browser/원격 증거·미검증은 [#622 Work Packet](exec-plans/active/ISSUE_622.md)을 따른다.

기존 리소스 KPI·Milestone·진단 상세는 **서버에서 확정된 새 Snapshot**이 도착하면 이전 selector를 계속 열어두지 않고 상세를 닫고 기존 FocusRestoreBoundary의 출발 명령으로 focus를 돌린다. 현재 탭·검색 조건과 일반 Resource 화면의 소유 상태는 보존하되 다른 시점의 상세를 새 보고서의 유효 원본으로 가장하지 않는다. Query 변경도 기존처럼 선택을 해제한다.

Target 교차/계층 상세만 예외로 현재 보고서 projection에서 동일 canonical `targetPath`를 재확인한 경우 현재 서버 selector로 재결속할 수 있다. 이탈·삭제·미매핑으로 경로가 사라지면 상세를 닫고 사용자에게 Target 필터 확인을 안내한다. 가상 행을 Task/Assignment 저장 원본과 혼동하지 않으며 원본 수정·임의 WBS 이동·새 viewport writer·Gantt remount는 없다. UI/UX 상태·권한·stale·focus 계약 및 [#621 Work Packet](exec-plans/active/ISSUE_621.md)을 따른다. Design Delta B(기존 디자인 원칙 적용).

## Issue #647 — Milestone 삭제 확인 뒤 native modal 포커스 인계 (2026-10-13)

- 삭제 확인 Dialog의 성공/충돌/취소 경로는 기존 원 Milestone 목록의 **연결된 가시 관리 버튼**으로 포커스를 되돌리고, 삭제로 버튼이 소멸하면 같은 Dashboard에서 검색→추가→heading의 순서로 대체한다. modal `:modal` 상태에서는 외부 focus가 거부될 수 있으므로 WorkspaceDialog의 비동기 unmount/cleanup을 확인한 뒤 제한된 RAF로 복원한다. 다른 열린 modal·숨은 탭·다른 프로젝트·disabled/inert 노드로 포커스를 옮기거나 오래된 복원 요청을 무한 지속하지 않는다.
- 원본 Merge `b97709df...`의 복구 [CI #2621.1](https://github.com/planner77/masterGantt/actions/runs/38313359094) shard3에서 삭제 후 `data-milestone-focus=null`이 재현되었으며 native modal 종료/React cleanup 경쟁은 검토 가능한 유력 경로다. 실제 원격 브라우저 원인은 수정 PR의 targeted Playwright 실증 전까지 단정하지 않는다. 별도 shard5 `2건` 중복 selector는 현재 main의 #639 교정 테스트로 이미 해결되어 있고 원본 SHA에는 부재한다.
- 신규 디자인 언어/레이아웃 변경 없음(Design Delta B). 원본 Gantt instance·작업 ID·권한·일정 엔진 및 기존 목록 키보드/편집·readonly 정책을 유지한다. [Issue #647 Work Packet](exec-plans/active/ISSUE_647.md)에 검증 범위를 기록한다.
- [PR CI #2626.1](https://github.com/planner77/masterGantt/actions/runs/38320235805) detected four focus-visibility regressions caused by focus restoration with `preventScroll:true`: Milestone toolbar focus existed but was outside the viewport (y≈−363.5px) or failed `elementFromPoint` hit-testing. Keep native focus scroll for Milestone-panel fallback after async native dialog closure; retain closed-dialog bounded RAF, connected same-project guard and Gantt chart's own scroll invariant. Add E2E assertion that the restored focus is not merely DOM-active but visibly keyboard-accessible.

## Issue #637 — Grid 내부 스크롤과 실제 행 정렬

구조 삽입 후 같은 Task ID의 Grid 행과 Chart 바깥 `.wx-bar` 중심 Y는 같은 viewport 좌표에서 ±1px 이내여야 한다. 행 높이38px와 bar높이31px의 차이는 중심 계산에 포함된다. 내부 Milestone diamond의 회전/축소는 이 비교에 사용하지 않는다. membership·canonical queue 완료만으로 화면 정렬 성공을 알리지 않는다.

Release #165.1의 header add 클릭 전 자동 `scrollIntoView`가 Grid 내부 pane만28px 이동시켰고, Core/Chart/공통 Gantt scrollTop0과 어긋난 상태가 유지되어 중심 차이27.5px가 발생했다. Grid 비소유 세로 overflow를 실제로 제거하되 기존 Grid 가로 스크롤과 Core/Gantt 세로 스크롤·keyboard focus를 보존해야 한다. 상수 보정·중심 허용치 완화·강제 remount·새 scroll writer로 숨기지 않는다. 숨김/inert·가상화·새 입력·selection/viewport 보존의 기존 계약은 유지한다.

DESIGN Delta B이며 시각 언어·기능·서버 권한을 바꾸지 않는다. 원본 실패와 수정별 실행 범위는 [#637 Work Packet](exec-plans/active/ISSUE_637.md)을 따른다.

## Issue #550 후속 — Task reveal 좌표와 focus 완료 분리

Editor의 명시 `일정에서 보기`는 Coordinator의 이번 `TASK_REVEAL` 좌표 SETTLED 이후 현재 가시 Grid 행으로 focus를 인계한다. 좌표 완료·projection 완료·DOM 행 존재·실제 focus 완료는 별개다. 최대12RAF의 기존 제한 안에서 정확한 controller/API·revision·projection과 Coordinator intent/gesture/context를 확인하며 새 사용자 입력, 새 locate, scope/geometry 변경 또는 새 Editor/modal이면 오래된 인계를 종료한다. 좌표가 움직이지 않은 입력도 취소 근거다. modal이 잠깐 열렸다 닫혀도 이전 인계를 재개하지 않는다.

행은 현재 연결되고 hidden/inert가 아니며 실제 Grid viewport와 교차해야 한다. 인계는 별도 focus 결과로 관찰하고 Coordinator의 SETTLED 의미를 확대하지 않는다. 좌표 단계가 SETTLED에 이르지 않으면 focus 결과 SUPERSEDED는 인계 미시작을 뜻하며, 원래 좌표 실패·timeout은 Coordinator 영수증에 그대로 남는다. 일반 Editor 닫기·취소의 trigger 복원과 Dashboard의 visible trigger/검색/추가/heading fallback은 기존 계약을 유지한다. Design Delta B: 기존 focus·상태 보존 계약의 구체화이며 새 전역 시각 규칙은 없다. [실행·검증 원장](exec-plans/active/ISSUE_550.md)을 따른다.

# 프로젝트 화면·삭제·하위 작업·알림·링크 복사

## Issue #572 — 반복 이름 편집의 저장·표시 피드백

Grid 이름의 native inline editor를 유지하고 저장 요청, 서버 확정, 실제 이름 표시 확인을 구분한다. 저장 중에는 중복 요청을 막고 확정 응답 뒤에는 화면 반영 확인 상태를 표시한다. 성공 문구는 같은 요청의 canonical 이름·revision, Core text와 실제 Grid/관측 가능한 Chart 이름이 일치한 뒤 제공한다. 새 편집이나 최신 revision이 오래된 결과에 의해 덮이지 않아야 한다.

Enter는 저장, Tab/Shift+Tab과 pointer blur는 저장과 native 도착 focus를 유지한다. Escape는 취소하고 조합 중 Enter/Escape는 IME가 처리한다. 기존 validation/readonly/401/stale 정책을 유지하며 오류 후 같은 작업의 명시 재편집에서 실패 draft를 복원하되 자동 재전송하지 않는다. 비동기 결과가 이미 이동한 focus를 탈취하지 않는다. 좁은 화면과 가상화는 기존 Grid 소유 폭·getter/canonical projection을 사용하고 임의 DOM 텍스트 수정이나 별도 viewport 복원으로 해결하지 않는다.

DESIGN Delta B: 기존 precise feedback·SVAR-native·keyboard/focus·상태 보존의 구체화다. 새 전역 시각 규칙은 없다. main에 미통합인 #552 표시 전환을 대신 활성화하지 않으며 현재 projection에서 제외된 Milestone의 재주입은 금지한다. 실행별 PASS/FAIL과 실제 OS IME·미통합 Dashboard·원격 CI 경계는 [#572 Work Packet](exec-plans/active/ISSUE_572.md)을 따른다.


리소스 탭의 `hidden` 또는 Milestone 탭의 `inert` 상태에서 저장된 인라인 이름은 일정 복귀 시 canonical/Core/Grid 표시 확인을 재실행한다. 이미 저장한 PATCH를 중복 발행하지 않고 현재 Gantt instance와 viewport를 유지한다.
## Issue #552 — 과거 날짜 탐색 포커스와 작업 추가 기록

아래 두 문단은 2026-10-13 후보의 기록이다. 현재 marker-OFF의 날짜 요청은 동일 canonical ID의 Editor 상세로 연결하고 기존 modal 닫기/가시 trigger 복귀를 사용한다. exact-ID highlight 자동 focus repair와 이 후보의 별도 native-add 복원 구현은 현재 authority가 아니며, 최신 main #667 공통 정합성 경로 및 이 문서의 최신 #552 절이 우선한다.

OFF 날짜 탐색이 전체 Milestone 목록으로 안내한 뒤 조회 갱신이 해당 행의 관리 버튼을 일시 비활성화하거나 교체하면, 활성 panel의 동일 canonical ID로 잃은 focus만 복구한다. 이후 사용자가 pointer/keyboard로 검색 등 다른 control을 조작하면 그 입력을 우선하고, 갱신된 목록이 focus를 다시 빼앗지 않는다. 숨은 panel이나 modal 뒤의 대상에는 focus를 적용하지 않는다.

Native 작업 추가의 복원 문맥은 작업 추가로 달라지는 표시 ID 집합과 별개로 현재 조회 조건·scope·instance·scale·열·가시성을 확인한다. 같은 조건의 canonical 추가 때문에 저장한 위치를 폐기하지 않으며, 추가 전 위치의 복원이 끝나기 전에 metadata-only 복원이 새 의도로 끼어들지 않는다. 실제 조건 변경이나 새 사용자 입력의 취소 경계는 유지한다. canonical 추가만으로 기존 Task clipboard를 조회 조건 변경으로 판정하지 않는다.

## Issue #571 — 사용자 이동 우선의 화면 복귀

같은 일정으로 돌아올 때 유효한 직전 위치를 보존하되, 돌아오는 동안 사용자가 wheel/pan·Task 선택·명시 날짜 이동을 하면 그 새 위치를 우선한다. 지연된 peer/metadata 복원이 새 위치를 덮지 않는다. Grid/Chart의 pointer/wheel/touch/keyboard 입력은 오래된 복원을 취소한다. toolbar·Editor 입력 자체는 일정 이동으로 취급하지 않으며 Editor의 '일정에서 보기'는 명시 Task reveal이다. 명시 locate는 이전 Editor trigger 대신 완료한 대상 Grid 행을 focus 소유자로 삼고, 일반 취소·닫기는 기존 trigger 복원을 유지한다.

Grid의 일반 선택은 native Core가 날짜 있는 Task를 show:xy, 날짜 없는 Summary를 show:y로 이동한다. 포인터 입력 뒤 비동기로 발생한 이 명시 native reveal도 최신 사용자 이동으로 관측하여 이전 passive/metadata 복원을 취소한다. show:false 및 canonical·앱의 선택 동기화는 새 사용자 이동으로 승격하지 않는다. 복수 선택·checkbox의 Core toggle은 show:false를 명시하고 modifier/Shift 선택 mirror는 별도 Task reveal을 발행하지 않는다.

검색/유형/selected ID/scope는 조회 의도다. 필터 중 이동·reveal·scope 전환이 있었다면 검색 전 bookmark를 폐기한다. 빈 결과에 이전 비영점 위치를 재생하지 않는다. 필터 해제 bookmark의 복원 권한은 수평 위치에 한정한다. 이 bookmark는 한 번만 복원하며 복원 도중 native Core/DOM의 새 정합 좌표가 생기면 이전 bookmark를 포기한다. 복원 완료 뒤에도 이전 filter bookmark가 새 native scroll을 가로채거나 되감지 않는다. 실제 사용자 wheel/peer stale0 차단은 기존 권한 계약대로 유지한다. 필터 결과의 행 수 감소로 합법적으로 clamp된 세로 위치는 과거 top으로 되살리지 않으며, 준비 단계와 실제 적용 직전의 최신 정합 Core top을 유지한다. 숨겨진 일정은 0좌표로 저장하지 않으며 다시 보인 뒤 최신 projection과 실제 geometry를 확인한다.

화면 배치·공통 색상·폰트는 유지한다. DESIGN Delta B로 기존 상태 보존 원칙을 구체화하며 DESIGN.md 수정은 N/A다. parent는 capture/request만 전달하고 일정 native 복원은 Coordinator가 실행한다. Resource 표·tablist/focus는 해당 화면의 스크롤 소유권을 유지한다. readonly 조회·탭 전환의 server mutation0, canonical revision·권한 및 draft/selection/columns/scale/instance 보존 계약은 그대로다. [#571 Work Packet](exec-plans/active/ISSUE_571.md)의 환경별 증거를 전체 UX PASS로 확대하지 않는다.

## Issue #570 — 조회 투영과 메타데이터 갱신

작업명·설명·상태·진척 등 canonical metadata만 바뀌고 표시 집합·계층·열 설정이 같으면 Grid/Chart를 같은 Core instance에서 갱신한다. 이 변경만으로 filter나 columns를 재설정하지 않는다. 활성 이름/상태 필터의 실제 결과가 달라지는 변경은 membership 변화로 처리하며 빈 결과를 전체 Task로 바꾸지 않는다.

Summary 접힘, 선택, 사용자 열폭은 조회·canonical 갱신의 별도 상태다. 0건 필터·scale 전환 후 조건을 초기화할 때도 기존 Summary 접힘 의도를 실제 Core 상태에 다시 맞추며, 초기화가 자식을 임의로 여는 명령이 되지 않는다. 기존 자식이 있는 접힌 Summary로 passive canonical 이동이 발생해도 접힘 의도를 보존하며, 첫 자식 추가의 기존 auto-open 동작은 유지한다. 접힌 자식과 가상화된 offscreen 행을 누락 오류로 혼동하지 않되 실제 필수 행 누락·잘못된 순서는 승인하지 않는다. scope/filter/scale/instance가 달라진 오래된 동기화는 최신 상태를 덮지 않는다. 숨김·inert·zero-size 화면은 성공한 layout 완료로 보고하지 않는다.

빈 Summary와 마지막 자식을 삭제한 Summary는 필터·열·scale 변경 뒤에도 같은 Gantt instance의 행으로 남는다. 자식 없는 Summary의 저장된 열림 의도를 복원하기 위해 native 열기 명령을 발행하지 않는다. Milestone 조건과 일반 Task 필터를 바꿔도 정상적인 표시 집합·선택 정리 계약을 유지한다.

마지막 dated 자식을 밖으로 이동해 Summary 일정이 미산정으로 돌아가면 해당 Summary의 bar를 제거한다. 행 ID가 같다는 이유로 이전 dated Summary 표시를 남기지 않으며 같은 Core instance에서 필요한 구조 재투영을 수행한다.

metadata 저장 전후 표시 집합·일정 geometry가 같으면 public/DOM 가로 위치도 보존한다. 복원 직후 늦게 도착한 native scroll은 기존 보호 경로에서 처리하며, 실제 사용자 스크롤·검색/필터 입력·조회 집합·geometry·revision 변경에는 보호를 해제한다. active name filter의 실제 결과가 빈집합으로 바뀐 경우에는 원래 위치를 다시 적용하지 않는다.

표시 결과가 빈집합이면 후속 metadata/no-op 동기화도 위치 보존 snapshot을 생성하지 않는다. 빈 결과에서 native clamp 중 잠시 관측한 비영점 좌표를 저장해 다시 적용하지 않으며, 같은 Gantt instance의 빈 결과와 public/DOM 위치 정합을 유지한다.

이 변경은 새 사용자 조작이나 Milestone 표시 전환을 추가하지 않는다. 현재 Milestone 행/빠른 보기 호환, readonly와 401/412 복구, draft/focus/viewport 보호 및 서버 revision 계약을 유지한다. 실제 제품 projection receipt와 검증 범위는 [#570 실행 기록](exec-plans/active/ISSUE_570.md)에 남긴다.

## Issue #569 — 기하·날짜 이동의 설계 실험

[Adapter ADR](GANTT_ADAPTER_ADR.md)의 fixture는 개발·테스트 전용이며 기존 프로젝트 화면을 바꾸지 않는다. 명령 반환만으로 날짜 이동 완료를 알리지 않고 actual Core/native 좌표와3안정frame을 따로 확인한다. hidden/inert/zero-size/scroll capacity 부족은 측정·복원을 중지하는 명시적 결과로 다룬다.

실제 공간 부족 시 제안된 회복은 보이는 layout 복귀, Chart 공간 확대, 사용자 명시 재시도다. 자동 무한 retry나 오래된 viewport 적용을 하지 않는다. 이 제안은 제품 도입 전 UX 연결이 필요하며 #569만으로 새 feedback 흐름이 제품에 구현된 것은 아니다. 기존 #367의 우측 탐색, #514의 Task 시작일 reveal, #551 비교 stack의 Milestone geometry와 원본 identity/권한 계약은 별도 회귀로 유지한다.

#569의 PR CI 보완에서는 peer/layout 복귀의 동일 scope 위치 보존과 검색으로 줄어든 행의 native scroll clamp를 구분한다. capacity 0인 검색 결과에 이전 세로 위치를 강제하지 않으며, 검색 해제 후 새 사용자 위치를 오래된 peer 복원이 덮어쓰지 않는지 검증한다. 이번 변경은 이 기존 경계를 확인하는 테스트 보완이며 제품 viewport writer나 검색 동작을 바꾸지 않는다.

## Issue #568 — 실제 동기화 완료의 관측

고정 PR #562의 로컬 반복에서 pending wheel의 최신 사용자 위치와 Week 전환 후 Inline 이름 표시 계약 위반이 재현됐다. 이번 진단 도구 추가는 이 두 제품 회귀의 해결을 의미하지 않는다.

조회 탭·Resource 복귀·검색·fullscreen·Inline 저장의 기존 사용자 계약은 유지한다. 분석 fixture는 명시적인 dev/test opt-in에서만 합성 데이터로 제공하며 일반 Project 탐색에 추가하지 않는다. Core 명령 반환을 화면 복귀 완료로 간주하지 않는다. 검증은 Core 공개 좌표 exact, DOM 정수화 ±1px, 실제 scroll capacity, 연속 안정 frame, 새 사용자 입력의 우선권을 함께 관측한다.

[진단 가이드](GANTT_SYNC_TRACE.md)의 단독 Core 관측은 서버 저장·권한·Milestone lane의 제품 인수를 대신하지 않는다. 서버 saved/canonical 값과 native Grid 표시, 첫 focus와 Enter/Tab/Escape는 각각 검증해야 한다. 관측·재현 실패와 후속 제품 수정은 분리한다.

## Issue #538 — Project 분류의 종속 선택

기존 #289의 독립 3개 Select를 관계 기반 `사업부 → 제품 → 사업장/법인`으로 확장한다. 초기값은 모두 미지정, 사업부/제품 변경 시 하위 값은 초안에서만 지우고 `role=status`로 안내하며 저장 전 사용자 확인을 기다린다. 사업부 없이는 제품을, 사업부·제품 없이는 사이트를 변경할 수 없다. 기존 inactive/legacy 참조는 현재값 옵션에 남기고 새 선택은 active relation만 허용한다.

`/project-master-admin`에서는 기존 category Tab과 항목 표 아래에 독립 관계 편집 영역을 둔다. 먼저 사업부-제품을 연결한 후 동일 조합에 사업장/법인을 연결할 수 있다. 관계 해제는 두 번째 명시 클릭이 필요하며, 프로젝트/하위 관계 사용 중에는 서버가 거부한다. 390~wide에서는 control wrap/표 자체 가로 scroll을 유지하고 keyboard/tab/aria/focus, 기존 조회 오류/비밀번호 UI를 보존한다.

## Issue #514 — Grid 시작 위치와 지연된 peer 복원

Issue #852에서 일반 Grid 좌클릭의 목표를 단순 시작 가시성에서 **Grid에 가까운 Chart 왼쪽 시작점 배치**로 구체화한다. canonical start가 있는 Task는 단일 Viewport Coordinator의 명시적 `TASK_REVEAL` 시작점 정렬을 사용한다. 시작점이 현재 viewport 안 오른쪽에 있어도 이동하며, 이미 Chart 왼쪽 한 셀 이내이면 큰 왕복 이동 없이 유지한다. 기준 셀 폭은 Day36px/Week68px이며 새 정렬의 실제 시작점과 Chart edge 차이는 물리 capacity가 허용하는 경우1 CSSpx 이내로 검증한다. 서버 start/end나 오늘을 바꾸지 않는다.

일반 클릭의 선택·focus와 필요한 수직 reveal은 유지하며 좌표 적용은 Coordinator가 소유한다. 동일 gesture의 native show를 구별하여 수평·수직 scroll이 Coordinator와 경쟁하지 않도록 한다. renderer가 임시 anchor를 가진 canonical start=null 작업에는 가짜 날짜 수평 이동을 적용하지 않는다. Context Menu `show:false`, Ctrl/Meta/Shift·checkbox·keyboard 선택과 canonical mirror는 일반 클릭 정렬로 오인하지 않으며 Task Editor의 명시 locate는 기존 별도 의미를 유지한다. 구현·실제 실행 증거와 미검증 조합은 [#852 Work Packet](exec-plans/active/ISSUE_852.md) 및 [단일 실패 원장](ISSUE_852_FAILURE_ANALYSIS.md)을 따른다.

일정에서 상위 peer로 떠날 때 보이는 Gantt의 snapshot·scope/filter·instance·동기화 세대와 viewport를 저장한다. 복귀의 DOM/Public Core 복원은 실제 Grid/Chart pointerdown·wheel·keydown 뒤 취소하며, source·instance·세대·visibility·scale·column/grid 조건이 달라진 오래된 복원을 적용하지 않는다. 양쪽 복원 경로가 같은 경계를 지켜야 하며 Core 진단 marker가 없어지는 것만으로 입력 위치 보존을 판정하지 않는다. 공개 viewport와 native DOM의 실제 값은 각각 확인한다. Production DOM 복원은 snapshot/reset generation/instance/input/geometry를 검사하고 Core 복원은 실제 canonicalSyncVersion ref를 검사한다. DOM sync marker는 기존 개발/test 전용 추가 검사이며 개발 browser 증거를 production marker PASS로 해석하지 않는다. #518의 상위 일정/Milestone 탭 구조와 무입력 복귀·선택/tree/열/scale/인스턴스 보존은 유지한다.

390/768px의 기존 최소 720px 내부 Gantt 작업면은 이 수정의 배치 변경 대상이 아니다. 지원 splitter/fullscreen UI를 사용한 좁은 폭 smoke는 Core 논리 Chart viewport reveal과 화면의 실제 교집합을 구별한다. 390px 미래 시작은 논리 viewport 안이어도 화면 밖일 수 있으며 자동 page-follow를 보장하지 않는다. 내부 작업면을 사용자가 pan하는 후속 조작은 NOT TESTED다. 1024/1440/1920px에서는 실제 화면 안의 시작 위치를 별도 검증한다. 상세 실행 범위와 최초 실패는 [테스트 계획](TEST_PLAN.md#issue-514--grid-시작-위치와-peer-복원-영향-검증)에 기록한다.

## Issue #724 — 일정·대시보드·기준정보 (현재 Workspace 계약)

상위 peer 탭은 **일정 / 대시보드 / 기준정보** 순서다. 기본 `일정`은 기존 Gantt/Grid/Chart·검색/필터를 바로 표시한다. 대시보드 하위는 **KPI / Milestone / 공정&WorkArea / 설비 / 물류 시스템 / 리소스**, 기준정보 하위는 **공정&WorkArea / 설비 / 물류 시스템 / 리소스** 순서다. #518의 상위 Milestone/리소스/물류 구성 배치는 이 계약으로 이관한다. #399의 Summary 범위 기능은 보존하며 `전체 프로젝트` 중복 하위 탭만 제거한다.

일반 `일정` 재진입은 마지막 scope/filter를 유지한다. 명시 전체 일정 명령도 저장된 전체 scope의 사용자 검색/필터를 복원하며, null scope의 임시 exact drill만 원래 전체 조건으로 해제한다. `전체 일정 보기`는 사용자가 전체 scope를 명시적으로 선택하는 별도 명령이다. Summary가 없거나 마지막 탭을 닫으면 전체 WBS를 계속 표시한다. Resource/Logistics/Milestone의 정확 drill 또는 원래 보기 복귀를 이 명령으로 대신하지 않는다. 열린 여러 Summary 탭은 기존처럼 한 번에 단일 root를 활성화하며 #497의 복합 root union 기능을 신규 제공하지 않는다.

탭 전환은 Project/Task/Link/Calendar mutation이 아니며 같은 Gantt 인스턴스와 Day/Week, Grid 분할·열, Chart scroll, WBS scope, 선택·tree·검색 조건 및 각 분석 화면의 조회 상태를 보존한다. 숨은 panel은 `hidden` 또는 기존 measured 경로의 `inert`·`aria-hidden`으로 접근성을 차단한다. 기존 measured lifecycle·`viewVisible`·Coordinator만 사용하고 강제 remount·새 viewport writer를 만들지 않는다. 복귀 시 같은 scope/filter의 유효 viewport만 복원하며 명시 drill의 새 목적지를 덮지 않는다. marker OFF·full canonical Milestone/Ready/Completed 의미는 유지한다.

Task/Assignment/Relation/Copy Dialog와 Milestone 추가는 비활성 일정 panel 밖 공통 host에 렌더링한다. 편집 origin의 보이는 trigger/fallback으로 focus를 복원한다. readonly에서도 분석·정보 조회는 가능하고 실제 변경은 기존 Project session/Origin/If-Match/revision 또는 독립 Resource 관리자 인증을 따른다. dirty/pending/stale/401/412의 기존 확인·초안·오류 복구는 메뉴 이동으로 우회하지 않는다.

상위/하위 tablist는 별도 ARIA 연결과 roving tabIndex를 가진다. ArrowLeft/Right 및 Home/End는 현재 행 안에서 자동 활성화하고 Enter/Space는 native button 동작을 사용한다. Escape는 열린 popup/dialog의 기존 닫기를 따른다. 좁은 폭에서는 tablist/표가 내부 가로 scroll을 소유하며 문서 폭을 확장하지 않는다. 활성 focus는 nearest로 노출한다.

### 기존 기능 이관표와 후속 통합 소유권

| 이전 위치/기능 | 현재 위치 | 재사용 및 후속 경계 |
| --- | --- | --- |
| 물류 구성 → KPI 대시보드 | 대시보드 → KPI | 기존 ProjectLogisticsDashboard의 기준일·기간/KPI·drill |
| 상위 Milestone 대시보드 | 대시보드 → Milestone | 기존 ProjectMilestoneDashboard의 추가/관리·전체 Gate·정확 소속 작업/Resource |
| 물류 구성 → 통합 조회 | 대시보드 → 공정&WorkArea / 설비 / 물류 시스템 | 기존 ProjectLogisticsUnified의 각 관점·상세·정확 Task/Assignment |
| 상위 리소스 | 대시보드 → 리소스 | 기존 ProjectResourceWorkload의 KPI/Plan/Target·교차표/Excel·정확 편집 |
| 물류 구성 → 공정 / 설비 / 시스템 | 기준정보 → 공정&WorkArea / 설비 / 물류 시스템 | 동일 원본을 사용하는 #725 공정/설비 구역 관리; 공통 편집 추출·Task UI는 #726 소유 |
| 프로젝트 리소스 등록 / 전역 원본 관리 | 기준정보 → 리소스 / 기존 /resources | #727 ProjectResourceMemberships·Project 편집 권한; 전역 원본은 기존 ResourceCatalogAdmin·독립 관리자 인증 |
| 물류 대상(Target) | 관련 기준정보의 보조 호환 진입 | 기존 composer/member/whole/subset/usage 유지; 주/하위 주메뉴 Target 금지 |

N1이 shared host·routing을 소유한다. 후속 #725/M1, #726/M2, #727/M3, #730/U1 및 #731~#736은 공개 subview/관점 계약을 사용하고 같은 host를 각자 재작성하지 않는다. 물류 공통 CRUD 추출은 #726 소유이며 N1은 최소 adapter만 제공한다. 새 집계/Target0 완결·동적 계층 구현은 이 탭 재배치의 완료 조건이 아니다.

공개 adapter는 `ProjectLogisticsManagementProps.subview/onSubviewChange/onSubviewFocusUnavailable/hideSubviewNavigation/perspective/onPerspectiveChange`와 `ProjectLogisticsUnified`의 `perspective/onPerspectiveChange`다. `SubTab` 값은 기존 `dashboard/unified/targets/processes/equipment/systems`를 유지한다. Host는 subview와 관점만 제어하며 실제 CRUD·revision·사용처 확인·오류/초안 상태는 기존 관리 컴포넌트가 소유한다. 관점별 검색/기간·상세·접힘·단위는 mounted Unified의 view별 상태로 유지한다. 새로운 전역 state store나 별도 Gantt를 만들지 않는다. 원래 trigger가 canonical 재조회로 교체되거나 사라지면 정확 screenKey의 보이는 탭·제목으로 focus를 복원한다. controlled subview에서는 숨은 내부 탭에 focus하지 않고 `onSubviewFocusUnavailable`로 host의 같은 화면 fallback을 사용한다.

### screenKey와 #720 매뉴얼 영향

탐색 preference는 Project별 `mastergantt:project:<publicId>:workspace`의 version1에 활성 screenKey와 마지막 dashboard/master 화면만 저장한다. canonical 데이터·편집 권한·scope/filter·비밀값을 저장하지 않는다. 저장소 접근 실패/잘못된 값은 안전한 기본 일정으로 처리한다. URL은 명시 `screen` → 명시 `rootTask`의 일정 → 호환 `view` → 저장된 화면 → 일정 순으로 해석한다. 기존 `view=schedule|milestones|resources|logistics`를 현재 screenKey로 정규화하며 `rootTask`는 기존 단일 Summary 계약을 따른다. 일반 메뉴 전환으로 `rootTask`나 필터를 몰래 제거하지 않는다.

착수 main에는 #720 제품 `/manual` route·icon·registry가 없다. 현재 화면을 안정된 screenKey로 식별하고 이전 목적지는 새 화면으로 정규화한다. 향후 #720의 단일 manual registry는 이 계약에 연결하며 사용자 ID·인증값을 manual URL에 전달하지 않는다. 실제 key/API와 보조뷰는 이 PR의 routing module을 기준으로 한다.

| 화면/기능 변경 | 논리 screenKey | 사용자 문서/anchor | 검증 |
| --- | --- | --- | --- |
| 일정/전체·Summary 범위 | schedule | 이 문서의 Summary 범위 절, 사용자 가이드 시작 절 | Workspace scope/deep-link E2E |
| KPI·Milestone·세 물류 관점·리소스 | dashboard.kpi / dashboard.milestones / dashboard.process / dashboard.equipment / dashboard.system / dashboard.resources | 사용자 가이드 시작/분석/편집 절 | Workspace tabs·Resource/Logistics/Milestone E2E |
| 공정·설비·시스템·리소스 관리 | master.processes / master.equipment / master.systems / master.resources | 사용자 가이드 시작/원본 등록 절 | 메뉴/권한·관리 화면 회귀 |
| Target·Resource 보조 분석 및 Target 편집 | dashboard.target / master.targets (주메뉴 아님) | 사용자 가이드 Target 구성 절 | 기존 Target 원본/정확 편집 E2E |

이전 경로명은 아래 과거 검증 이력에 남을 수 있으며 위 이관표가 현재 사용자 탐색의 권위다. #717 이름 우선·#719 상황형 설명과 충돌하는 ID 주메뉴나 상시 설명 패널을 추가하지 않는다. 화면 매뉴얼 제품 구현/최종 Owner 수용은 별도이며 [Work Packet](exec-plans/active/ISSUE_724.md)에 실제 실행 상태를 기록한다.


## Issue #430 — Cut 활성화와 Dependency 경계

Task Context Menu의 `Cut`과 Grid/Chart의 `Ctrl/Cmd+X`는 edit 가능, mutation lock 해제, 현재 scoped `viewRootTaskId` 자체가 아님이라는 기존 조건에 더해 **source subtree 경계를 넘는 Dependency가 없는 경우** 활성화한다. source와 모든 descendants 사이의 내부 Dependency는 Cut 비활성화 사유가 아니다.

- 내부→내부: Cut 활성, Paste 후 동일 Link 유지
- 외부→내부 / 내부→외부: Cut 비활성 및 keyboard Cut 거부
- 외부→외부: 해당 source의 Cut과 무관
- Copy는 #378/#384처럼 Dependency 유무와 무관하게 기존 정책 유지
- Delete는 여전히 subtree에 Link가 하나라도 있으면 제한하므로 Cut과 동일 capability로 합치지 않는다.

Cut clipboard가 존재할 때 Paste root trigger는 source boundary 규칙으로 판단한다. target/anchor가 별도의 Link endpoint라는 이유만으로 before/after Paste를 비활성화하지 않는다. `As child`가 linked leaf target의 Task→Summary 전환을 요구하면 기존 보호로 해당 submenu item은 비활성화한다. scoped view의 밖으로 이동하는 Paste, self/descendant Paste, stale clipboard와 revision 변경 폐기는 기존 계약을 유지한다.

Context Menu enabled/disabled, keyboard shortcut 및 실제 서버 `reparent`가 같은 boundary 의미를 사용해야 하며, disabled action을 실행한 것처럼 로컬 위치나 clipboard 상태를 변경하지 않는다.

## Issue #409 Relation Editor 식별자 검색/표시

Relation Editor의 관계 추가 검색은 `작업명 / 외부 ID / 작업 ID`를 한 입력에서 지원한다. Context Menu `Copy ID`로 복사한 canonical UUID(`taskId`)를 그대로 붙여넣어 후보를 찾을 수 있어야 한다.

후보와 선택 상태는 이름만 강조하고 보조 식별자는 `외부 ID: ...`, `작업 ID: ...`로 분리해 표시한다. 두 값을 모두 단순히 “ID”라고 표기하지 않는다. 긴 UUID/외부 ID는 wrap 가능해야 하며 390/768/1024/1440px에서 dialog/document overflow를 만들지 않는다. keyboard Enter/Space 선택, Escape popup close, focus restore, dirty/pending protection은 기존 Relation Editor 계약을 유지한다.

## Issue #367 Gantt 날짜 밀도와 우측 Timeline 확장

Project Gantt의 Day Header/timeline cell은 숫자-only 표현에 맞춰 36px를 사용하고 Week는 68px를 유지한다. 오른쪽 Chart 탐색은 최초 Task 범위에서 끝나지 않으며 공개 `scroll-chart.left`와 `resize-chart.width`를 기준으로 남은 timeline 폭이 작아지면 viewport 단위로 미래 scale을 확장한다. React `start/end` prop을 반복 변경하지 않고 Core가 Task 날짜에서 계산하는 start/open end의 SVAR public resize path를 사용한다. #667 CI #2812 보완부터 고정 left bound를 생략하여 과거의 첫 Task/Milestone도 유효한 날짜축에 포함한다. 초기 오늘 기준 왼쪽 여백은 강제하지 않으며 기존 초기 right extent의 보존 하한은 유지한다.

동적 확장은 UI 전용 상태다. Task/Link/Calendar, Scheduling 결과, revision, DB/API, edit permission을 변경하거나 서버 요청을 만들지 않는다. 사용자가 확보한 미래 end는 단조 증가시키며 canonical sync나 Day/Week 전환 뒤에도 이전 end 이상을 public resize path로 복구한다. range extension 자체가 Core store를 re-init하지 않으므로 Gantt/API instance, horizontal/vertical scroll, tree, column, filter, selection 상태를 불필요하게 초기화하지 않는다.

Issue #852에서 확장 중 연속 수평 wheel로 새 edge까지 도달한 입력을 유실하지 않도록 보완한다. 해당 사용자 입력의 유효 stamp를 한 개만 보류하고 기존 axis transaction이 종료될 때 실제 edge를 한 번 재평가한다. 새 gesture·Task reveal·filter·context가 그 권한을 취소하면 이전 입력을 재생하지 않는다. 보존 end는 실제 Core 관측으로만 증가시키고 승인·정착 전 요청 end를 확보된 범위로 선반영하지 않는다. 실제 end·헤더·native capacity를 Day/Week3회 이상 확인하며 요청 width나 명령 반환만으로 확장 성공을 판단하지 않는다. Shift+세로 wheel의 브라우저별 수평 변환·scrollbar drag·touch 기기의 동일 경합과 실운영 프로젝트는 별도 실행 증거 전 NOT TESTED다.

## Issue #390 작업 ID 복사

Grid 행과 Chart Task Bar의 작업 Context Menu에는 `Copy ID`를 조회성 utility action으로 제공한다. 복사 값은 canonical `ProjectTaskDto.taskId`이며 `externalId`는 이번 기능의 복사 대상이 아니다. Task, Summary, Milestone과 Dependency 연결 여부에 관계없이 표시하고 서버 mutation이 아니므로 readonly 및 mutation lock 상태에서도 사용할 수 있다.

`Copy ID`는 Task 자체를 복제하는 기존 단일/다중 `Copy`와 다른 기능이다. OS clipboard에 ID 문자열만 기록하며 application-level `TaskClipboard`의 mode/taskIds/revision과 선택 집합을 변경하지 않는다. 따라서 Task 선택/Copy 후 `Copy ID`를 사용해도 기존 Paste 대상이 유지되어야 하며 Project revision과 서버 데이터는 변경하지 않는다.

Clipboard 쓰기는 #364의 공통 호환 경로를 재사용한다. secure context에서 modern Clipboard API가 있으면 그 결과를 존중하고, modern API가 없는 HTTP/비보안 환경에서는 legacy copy를 시도한다. modern API가 명시적으로 권한 거부하거나 모든 자동 복사 경로가 실패하면 성공으로 처리하지 않고 수동 복사 Dialog와 재시도를 제공한다. 실제 쓰기 성공 뒤에만 Workspace notification을 표시한다.

## Issue #384 — 다중 선택 Copy/Paste

공개 Core Grid의 별도 56px 선택 열에 native checkbox를 제공해 이름 셀의 tree toggle·inline editor를 유지한다. 앱의 Project-scoped 선택 집합이 Copy 기준이다. 일반 행 클릭은 단일 선택, Ctrl/Cmd 클릭은 추가/해제, Shift는 같은 parent의 보이는 sibling 중 실제 filter match 범위이며 문맥용 ancestor는 자동 포함하지 않는다. 문맥용 Summary를 명시적으로 선택하는 기존 Copy는 유지한다. Checkbox 클릭·Space는 toggle, Shift checkbox도 range다. 범위가 유효하지 않으면 단일 선택과 이유를 표시한다. 선택 개수와 접힌 하위 숨김 수를 표시하고 checked·행 aria-selected·semantic token을 사용한다.

선택 행의 Context Menu는 집합을 유지하고 Copy는 전체에 적용한다. 선택 밖 행은 singleton으로 바꾸되 Paste target용 clipboard는 유지한다. 메뉴와 Ctrl/Cmd+C는 canonical 순서·ancestor 제거를 공통 적용한다. Summary는 서버가 전체 자손을 포함한다. collapse는 선택을 삭제하지 않는다. 실제 filter 조건/scope/ID 집합 변경은 direct selection을 prune하고 이전 Copy/Cut clipboard를 폐기한다. 배열 참조만 달라진 render는 경계 변경이 아니다.

선택 해제 버튼은 Grid region으로 focus를 복원한다. 메뉴/inline editor 밖 Escape는 선택만 해제하고 focus를 유지한다. Day·Week header의 Escape는 기존 Tooltip 닫기를 우선하며 Task 선택을 유지한다. checkbox의 Copy/Paste와 keyboard Context Menu를 지원하며 다른 input/editor/dialog/contenteditable shortcut은 가로채지 않는다. readonly/saving은 기존 Copy/Paste guard를 따른다. Core에는 공개 select-task로 단일 primary만 반영해 Cut/Move/Delete/Edit는 기존 단일 target을 유지한다. canonical sync 선택은 사용자 gesture로 처리하지 않으며 동일 Gantt instance/scale/scroll/collapse/columns 계약을 유지한다.
## Issue #331 Resource 관리 신규 생성 폼 레이아웃

아래는 #331 당시 inline 폼 해결 기록이다. 현재 #453부터 생성 폼은 compact dialog로 이동하며 독립 탭을 사용한다. 입력 containment·native label·API 보호 목적은 유지하고 과거 두 카드/grid 배치는 현행 계약으로 적용하지 않는다.

#331 당시 `/resources`의 신규 리소스 폼(이름/코드/개발자 등급/추가)과 신규 리소스 그룹 폼(이름/코드/추가)은 서로 다른 field count를 가지므로 동일한 고정 4열 최소폭 계약을 공유하지 않는다. 각 폼은 전용 grid modifier를 사용하고 데이터 입력 track은 `minmax(0, ...)`로 shrink 가능하게 하며 label/grid item에는 `min-width: 0`, input/select에는 가용 track을 넘지 않는 width/max-width/box-sizing 계약을 적용한다. Action 버튼은 자신의 grid cell 안에서만 배치한다.

당시에는 두 카드의 desktop 2열 배치와 820px 이하 1열 전환을 유지했다. #453에서는 이 배치를 독립 탭으로 대체한다. 390/768/1024/1440px에서 리소스·그룹 생성 폼의 direct child bounding box가 서로 겹치지 않고 form/document 밖으로 수평 침범하지 않아야 한다. DOM 순서와 native label/input/select/button을 유지해 keyboard Tab 순서와 focus-visible을 바꾸지 않는다. Resource Catalog API, 관리자 session, catalog revision, `If-Match`, stale recovery 및 개발자 등급 값 계약은 변경하지 않는다.

## Issue #375 Summary Task bar 시각 계층

일정이 계산된 Summary는 일반 Task와 같은 SVAR root bar geometry를 유지하되, 실제 색상/border/progress가 보이는 visual body만 root 높이의 **60%**로 줄여 행 중앙에 표시한다. root의 x/width/top/height와 link marker 중심은 변경하지 않아 #142의 날짜 셀 전체 폭 정렬과 기존 click/double-click/right-click/drag hit area를 보존한다. Summary visual body는 `.wx-summary::before`, progress는 같은 20% 상·하 inset을 사용하며 hover/selected/focus/critical 상태는 얇은 body에 표시한다.

일반 Task와 Milestone은 이번 규칙의 적용 대상이 아니다. #345의 일정 없는 Summary는 계속 Grid row만 존재하고 Chart bar를 만들지 않는다. Day/Week, fullscreen, readonly/edit 전환으로 상대 두께가 달라지지 않으며 Gantt/API instance를 remount하지 않는다. 이 규칙은 presentation-only이며 Task/Summary 날짜·기간·진척 계산, Dependency, Calendar, API/DB/revision/If-Match 계약을 변경하지 않는다.

## Issue #373 / #399 Summary 하위 WBS를 Workspace 범위 탭으로 열기

하위 child가 있는 Summary의 Grid/Chart Context Menu `최상위로 열기`는 #399부터 새 browser tab/window를 만들지 않고 현재 Project의 일정 View 내부 WBS 범위 탭을 생성·활성화한다. 일반 Task/Milestone/빈 Summary에는 진입 명령을 표시하지 않으며 accessible name은 `최상위로 열기 (작업공간 탭)`이다. #72의 mouse/keyboard Context Menu 계약을 유지한다.

범위 탭은 `[Summary A ×] [Summary B ×]` 구조다. #724부터 전체 WBS는 기본 scope이며 탭으로 중복 표시하지 않는다. 명시 `전체 일정 보기` 명령은 열린 Summary 탭을 삭제하지 않고 전체 scope를 활성화한다. Summary 탭은 task public ID로 식별하고 canonical 이름을 label로 사용하며 동일 Summary 재진입은 중복 생성 없이 기존 탭을 활성화한다. active Summary 닫기는 next → previous → 전체 일정 순으로 fallback한다. 마지막 Summary 닫기 후 focus는 전체 일정 명령으로 복원한다. ArrowLeft/ArrowRight/Home/End automatic activation, Summary 탭 Delete 및 개별 닫기 command를 제공한다. 한 행 `overflow-x:auto` / `overflow-y:hidden`을 사용하고 active/focus 탭은 `inline: nearest`로 노출한다.

기존 `/projects/{publicId}?rootTask={summaryTaskId}` deep link는 외부 공유·reload·직접 진입 계약으로 유지한다. 직접 진입하면 대상 Summary 내부 탭을 구성해 Summary를 active로 만든다. 내부 scope 전환은 History replace semantics로 `rootTask`만 set/delete하여 full reload와 불필요한 browser history 증가를 만들지 않는다. password/session/internal DB ID는 URL에 넣지 않는다. 열린 탭 집합은 지속하지 않으므로 reload 후 URL의 active scope만 복원한다.

표시 범위는 #373과 동일하게 root Summary + 모든 descendants다. ancestor/sibling/다른 branch는 숨기되 삭제하거나 별도 Project로 복제하지 않는다. 전체 canonical Project snapshot을 유지한 채 scope와 search/filter의 교집합을 `visibleTaskIds`로 전달하고 SVAR 공개 `filter-tasks`를 재사용한다. root의 canonical parent는 바꾸지 않고 adapter에서만 SVAR `parent=0`으로 투영하며 Task/Relation Editor에는 전체 canonical tasks/links를 전달해 scope 밖 Dependency를 보존한다.

범위 탭마다 Gantt를 새로 만들지 않는다. 하나의 ProjectGantt instance와 canonical snapshot을 공유하고 active `viewRootTaskId`와 visible set만 변경한다. scale/column/fullscreen 및 #367의 동적 timeline end 등 project-wide 상태를 유지하고 search/filter/quick-view는 scope별 in-memory state로 복원한다. scope 변경은 기존 selection/clipboard boundary 계약을 따르며 Gantt full remount를 상태 초기화 수단으로 사용하지 않는다.

scoped hierarchy guard도 #373을 유지한다. scope 자체를 read-only 신호로 사용하지 않는다. #418부터 native Grid의 **Header `+`는 현재 범위의 최상위 작업 추가**이며 active Summary root의 immediate child를 만든다. 행 `+`는 scoped root/descendant Task·Summary의 Child add로 취급하고 일반 Task의 첫 child는 기존 Summary 전환 계약을 재사용한다. Header에는 `범위 최상위 작업 추가` accessible name/tooltip을 제공하고 Header/Row 모두 같은 scope-relative resolver로 `aria-disabled`와 실제 mutation target을 결정한다. Milestone 행 `+`, scope 밖 target, 가상 root Above/Below, root 직계 child Outdent 및 `before/after`처럼 결과가 scope 밖이거나 hierarchy상 무효인 경로는 공통 guard로 거부한다. Context Menu `Add → Child task / 요약 작업 추가`도 동일한 subtree 내부 판정을 따른다. 성공 add는 canonical Core sync와 `filter-tasks`를 직렬화하며 mutation 전후 scroll/focus를 복원해 row 전체가 순간적으로 사라지거나 scope 탭/ProjectGantt instance가 바뀌지 않아야 한다.

root가 빈 Summary가 되어도 탭은 유지한다. root 삭제/non-Summary 전환은 다른 scope로 silent fallback하지 않고 invalid 표시, scoped Gantt 숨김, 전체 프로젝트 복귀/탭 닫기 경로를 제공한다.

동일 화면의 내부 scope들은 같은 React canonical state를 공유하므로 한 scope의 성공 mutation이 즉시 다른 내부 탭에도 반영된다. 사용자가 deep link를 실제 별도 browser tab에서 직접 열 수 있으므로 #373의 storage revision announcement와 canonical GET 기반 cross-tab burst/loading freshness는 유지한다.

상위 `일정 / 대시보드 / 기준정보` peer tabs는 scoped schedule에서도 항상 유지한다. WBS 범위 탭은 일정 View의 하위 navigation일 뿐 Resource/Logistics를 subtree로 제한하지 않는다. Logistics→Schedule target filter는 전체 프로젝트 scope를 활성화한 뒤 적용한다. DB/API/Scheduling/Security 계약은 변경하지 않는다.

## Issue #345 빈 Summary 현재 정책

Summary는 자식이 없어도 유지되는 WBS 컨테이너다. 마지막 child 삭제·이동은 기존 부모를 지우거나 Task로 바꾸지 않는다. 아래 과거 Issue 기록의 빈 Summary 금지·마지막 child 거부 부분은 이 정책으로 대체한다. 권한·revision·Dependency 제약과 #344 실패 복구 계약은 유지한다.

편집 화면의 일정 도구 모음 `요약 작업 추가`는 Root에 `새 요약 작업`을 날짜 입력 없이 즉시 생성한다. 기존 Grid 이름 편집으로 이름을 바꾼다. Context Menu의 Add → `요약 작업 추가`는 선택 작업 하위에 생성하며, Task 부모는 기존 명시적 전환 계약을 따른다. 일반 `+`의 Task 추가 의미는 유지한다. Milestone에는 child를 추가할 수 없다.

자식 0개는 `하위 작업 없음`, 빈 Summary만 자손에 있으면 `일정 있는 하위 작업 없음`으로 설명한다. 날짜·기간·진척은 미산정(`null`/`—`)이며 완료로 취급하지 않는다. 전체 미산정 트리는 작업 없음과 구분한다. 날짜·기간·진척 필터에서는 미산정 값을 직접 매칭하지 않고 기존 조상 context 정책을 유지한다. 이름 검색·유형 검색은 정상 지원한다.

Core 표현과 Renderer 좌표의 분리, 시험 결과는 [PRO_FEATURE_MATRIX.md](PRO_FEATURE_MATRIX.md#issue-345-빈-summary-core-273-표현)를 따른다. 첫/마지막 child 변경은 동일 Core 인스턴스에서 동기화하며 Tree·scale·스크롤 상태를 보존한다.

## Issue #330 물류 유형 관리자 compact/filter 계약

`/logistics-admin`의 설비 유형/시스템 유형 전환은 동일 높이의 버튼 그룹과 `aria-pressed` 상태를 사용하며 선택 상태가 바뀌어도 layout shift를 만들지 않는다. 목록 상태 필터는 `전체 / 활성 / 비활성` 세 값이며 기본값은 전체다. 필터는 이미 조회한 catalog snapshot에만 적용하고 API 재조회, mutation, catalog revision 증가를 만들지 않으며 설비/시스템 전환 뒤에도 현재 필터를 유지한다.

추가 폼은 유형명/코드/정렬/유형 추가를 content-aware grid로 배치하고 각 grid item/control의 intrinsic width가 인접 control을 침범하지 않게 한다. 가용 폭이 줄면 2열, 이후 1열로 의미 단위 reflow하며 390/768/1024/1440px에서 document-level unintended horizontal overflow를 만들지 않는다. 목록은 header/body 구분과 기존 조작 가능한 action 크기를 유지한 채 row 상하 padding을 줄인다. 필터 결과 0건은 현재 조건에 맞는 empty state로 표시한다.

관리자 로그인/로그아웃/비밀번호 변경, catalog CRUD, 사용 건수, inactive 참조, session/Origin/If-Match/revision/stale 처리 계약은 변경하지 않는다. 이 화면은 SVAR Gantt 내부 UI가 아니므로 SVAR API/PRO 기능을 추가하지 않는다.

## Issue #285 공정 추가 모달 코드 자동 생성

물류 구성 > 공정 관리의 **공정 추가** 모달은 사용자에게 기술 식별자인 공정 코드를 입력받지 않는다. Create mode의 첫 focus는 공정명이며 공정명만 필수로 저장 가능하다. 브라우저 POST payload에는 `code`를 만들거나 포함하지 않고 서버 canonical 응답의 자동 생성 code를 그대로 표시한다.

공정 수정 모달은 기존 code 편집 계약을 유지한다. 기존 공정 row, 검색·표시·Excel/복사/템플릿의 code 소비 계약과 DB의 non-empty/unique invariant도 유지한다. Escape 취소, trigger focus 복원, readonly에서 추가 action 비노출, busy 중 중복 제출 차단은 기존 `WorkspaceDialog` 계약을 그대로 따른다.

## Issue #279 물류 구성 서브탭 overflow 계약

Project Workspace는 기준정보4개와 대시보드6개 하위 메뉴를 제공한다. 좁은 viewport에서는 tablist 내부 수평 스크롤을 허용하고 focus-visible/active indicator가 잘리지 않도록 한다. 제어·조율 관계 탭은 제거했다.

기존 `tablist/tab/tabpanel`, `aria-selected`, `aria-controls`, roving `tabIndex`와 ArrowLeft/ArrowRight/Home/End 키보드 계약을 유지한다. 키보드로 이동한 탭이 수평 viewport 밖에 있으면 해당 탭만 `inline: nearest` 기준으로 보이게 하며, 이 탐색은 API mutation, Project revision 변경 또는 Gantt 재마운트를 만들지 않는다.

반응형 검증 기준은 390/768/1024/1440px이다. 각 폭에서 tablist의 `scrollHeight <= clientHeight`, computed `overflow-y: hidden`, active/focus 탭의 가시성, document-level unintended overflow 부재를 확인한다. 1024/1440px처럼 충분한 폭에서는 불필요한 수평 overflow가 없어야 한다. Linux overlay scrollbar에서 시각적으로 보이지 않는 것만으로 세로 overflow 부재를 판정하지 않고 geometry를 함께 측정한다.


## Issue #269 프로젝트 복사·템플릿 저장 복구

두 대화상자는 열 때 기존 원본의 준비 상태를 해제하고 현재 조회가 성공해야 제출할 수 있다. 조회 실패는 정상 원본으로 취급하지 않으며 다시 시도 버튼을 제공한다. 닫기·다시 열기·새 조회 이후 도착한 이전 응답은 원본·인증·오류 상태를 덮어쓰지 않는다. 새로 연 대화상자의 최초 성공 조회만 기본값을 채우며 복구 조회에서는 이름·담당자·설명·진척률 초기화 등의 일반 초안을 보존한다.

저장 401은 원본 편집 비밀번호 입력을 다시 표시하고 focus를 돌린다. 비밀번호는 요청 완료/실패와 닫기 시 지우며 URL·스토리지에 보관하지 않는다. 412는 이전 원본을 제출 불가능한 상태로 바꾸고 `최신 원본 확인`을 제공한다. 이 동작은 GET으로 요약과 revision을 갱신하며 자동 저장하지 않는다. 사용자가 갱신된 원본을 확인하고 다시 제출해야 새 If-Match를 사용한다. 복사는 제출 전 최신 조회에서도 확인한 revision이 바뀌었으면 POST 없이 같은 확인 흐름으로 돌아간다.

인증 요청부터 최종 mutation 응답까지 중복 제출·닫기·Escape를 차단한다. 읽기 조회 중에는 닫을 수 있으며 취소한 조회의 응답을 무시한다. native WorkspaceDialog의 키보드 경계와 호출 위치 focus 복원, 읽기 전용 진입의 원본 비밀번호 확인을 유지한다. 더보기 메뉴의 전폭 버튼 스타일은 직접 메뉴 항목에만 적용하여 내부 Dialog의 닫기 버튼이 제목 공간을 밀어내지 않도록 한다. 서버 인증·Origin·revision 및 원자 복사/템플릿 계약은 변경하지 않는다.

## Issue #268 리소스 관리자 실패·재조회 복구

리소스/그룹 추가는 성공한 canonical 응답을 확인한 경우에만 해당 이름·코드를 지운다. 실패·중복 요청 방어로 실행하지 않은 경우는 입력을 유지하며 다른 저장 단위·검색·구성원 선택 초안을 초기화하지 않는다. #453의 생성 dialog는 하나만 열 수 있으며 다른 단위 보존 검증은 구성원 초안과 교차한다. 목록 조회 중·실패와 정상 결과를 구분하고, 최신 목록을 확인하지 못하면 이전 결과임을 표시하며 revision을 사용하는 mutation을 잠근다. 재시도는 GET만 수행하고 저장은 사용자가 명시적으로 다시 실행한다.

401은 관리자 화면을 해제하고 재로그인 경로를 제공하되 일반 초안은 페이지 메모리에 보존한다. 로그인·비밀번호 변경의 민감 입력은 네트워크 실패를 포함한 요청 종료 경로에서 지운다. 412는 초안을 유지한 채 최신 목록을 조회하고 다시 확인한 후 저장하도록 안내하며 자동 mutation 재전송은 하지 않는다. 결과를 확인할 수 없는 mutation도 목록 재확인 전 재저장을 막는다.

새로고침으로 구성원 초안을 조용히 바꾸지 않는다. 선택 그룹이 없어졌으면 해당 저장을 차단하고 새 선택을 요구한다. 서버 구성원과 초안이 다르면 검토할 수 있게 알린다. 성공 안내는 오류와 구분하여 status로 표시한다. 기존 검색/선택 계약과 서버 인증·Origin·revision 검증은 유지한다. 비밀번호 변경은 catalog revision을 소비하지 않는 기존 인증 경로를 따른다. 390px에서는 관리자 action row를 버튼 3개 구조로 유지하고 긴 리소스 이름은 강제 줄바꿈하여 document-level horizontal overflow를 만들지 않는다.

## Issue #363 빈 프로젝트 생성 Form semantic grouping / content-aware width 계약

`/projects/new`의 **빈 프로젝트 만들기**는 #282의 wide page/compact top gutter를 유지하면서, 입력을 outer 12-column auto-placement에 직접 섞지 않고 의미 단위 section으로 조직한다. 시각적 구분은 별도 card를 중첩하지 않고 heading, spacing, hairline divider를 사용한다.

- **기본 정보**: 프로젝트 이름 / 소유자 / 상태. Wide desktop에서는 이름을 가장 넓게, 소유자를 중간 폭, 상태를 enum 길이에 맞는 compact 폭으로 배치한다. 1024px 이하에서는 이름·소유자 중심 2열 후 상태가 다음 행으로 reflow한다.
- **프로젝트 분류**: 사업부 / 제품 / 사업장·법인을 하나의 full-width semantic group으로 취급한다. #289의 `.project-master-field-grid`는 outer form의 좁은 auto-placement cell에 들어가지 않고, 긴 catalog label을 고려한 responsive auto-fit grid를 사용한다.
- **설명**: 긴 텍스트 입력용 주요 폭을 사용하며 짧은 select/password와 같은 폭으로 제한하지 않는다.
- **편집 권한**: 편집 비밀번호는 상태/분류와 분리하고 최대 12자 입력과 helper text에 맞는 compact/medium 폭을 사용한다.

390/768/1024/1440/wide desktop에서 section 순서와 DOM/tab order를 일치시키고 document-level unintended horizontal overflow를 만들지 않는다. 좁은 폭에서는 각 semantic group 내부가 1열로 reflow한다. 기존 label, `aria-describedby`, `aria-invalid`, validation summary focus와 생성/tab draft 계약은 유지한다.

Project 생성 API/DB, 기준정보 catalog, Owner 의미, password/session/Origin/rate-limit, Template 생성 계약은 변경하지 않는다. SVAR Gantt Editor를 Project Create form에 도입하지 않는다.

## Issue #282 프로젝트 만들기 Wide / Responsive Form 계약

`/projects/new`는 일반 문서형 화면의 75rem cap 대신 Project List/Workspace와 같은 page-specific wide shell을 사용한다. 사이트 헤더 아래 전역 `clamp(2.25rem, 6vw, 5rem)` 상단 padding을 그대로 적용하지 않고, 생성 작업을 바로 시작할 수 있는 compact top gutter를 사용한다. Heading의 읽기 폭과 form/content의 작업 폭은 분리하며 tab underline, blank form, template selection/form은 같은 좌측 정렬과 가용 폭을 공유한다.

공통 `.project-form` 계약은 변경하지 않는다. Project Create 내부에서만 다음 responsive grid를 적용한다.

- Wide desktop: blank form은 프로젝트명/소유자를 같은 행에 두고 설명을 넓게, 상태/비밀번호를 compact column으로 배치한다. Template instantiate form은 이름/소유자/기준일/비밀번호를 한 행의 content-aware span으로 배치하고 설명과 오류/action은 전체 폭을 사용한다.
- 768~1024px: 두 열 중심으로 reflow하며 blank form의 설명과 template 설명은 전체 폭을 사용한다.
- 704px 이하: logical DOM/tab order를 유지한 한 열 stack으로 전환한다. Submit/action은 좁은 화면에서 가용 폭을 사용한다.
- 320/390/768/1024/1440/1600px에서 document-level horizontal overflow가 없어야 하며, label/error/helper text와 focus-visible이 clipping되지 않아야 한다.

기존 빈 프로젝트/템플릿 생성 API, validation, edit password 보안, draft 보존, tab WAI-ARIA/Arrow/Home/End, template relative schedule 계산과 성공 후 navigation 계약은 변경하지 않는다. Layout 검증은 `tests/e2e/project-create-layout.spec.ts`의 geometry assertion으로 수행하고 기존 생성/초안/템플릿 E2E와 함께 회귀 검증한다.

## Issue #267 물류 대시보드 조회·탭 상태

조건 변경이나 새로고침 중에는 이전 KPI와 작업 이동을 현재 결과처럼 사용하지 않는다. 최신 조건·revision 조회 성공 후에만 결과를 표시하며 실패 시 오류와 재시도를 제공한다. 임박 기간은 1~90 정수만 조회하고 잘못된 입력은 필드에 안내한다. 공정·설비·시스템 세부 현황의 탭 의미와 방향키/Home/End 탐색을 제공한다. 기준일의 서버 timezone 의미와 Gantt 상태 보존은 [대시보드 계약](LOGISTICS_DASHBOARD.md)을 따른다.

## Issue #263 물류 담당자 조회 실패 복구

설비·시스템 담당자 dialog는 리소스 후보 조회 중/실패/성공을 구분한다. 최신 목록 확인 전에는 역할 추가·제거·주 담당자 변경·저장을 잠그고 실패에는 다시 시도를 제공한다. 기존 담당자는 물류 snapshot의 이름·코드를 표시하며 조회 실패를 담당자 0명으로 표현하지 않는다. 창을 연 뒤 Project revision이 바뀌면 충돌을 알리고 취소 후 최신 대상에서 다시 열도록 안내하며, 이전 초안을 새 revision으로 저장하지 않는다. 재시도는 조회만 수행하고 역할 교체 mutation은 명시적 저장에만 실행한다. 권한·Project revision·서버 검증 계약은 변경하지 않는다.

> **Issue #8 전송 정책:** production 기본값은 HTTPS다. `ALLOW_INSECURE_HTTP=true`와 canonical HTTP `APP_BASE_URL`을 함께 설정한 내부망은 production HTTP도 지원한다. 시작·readiness·공유 URL·모든 인증 경로는 같은 정책을 사용한다. `SESSION_COOKIE_SECURE`는 미사용 예약값이며 제거했다. HTTP에서는 `mastergantt_edit`, HTTPS production에서는 `__Host-mastergantt_edit; Secure`를 사용하고 HttpOnly·SameSite=Strict·Path=/·TTL 및 Domain 미설정을 유지한다. 아래 과거 검증 이력의 HTTPS-only 표현은 당시 기준이다. 현재 운영·전환 절차는 [HTTP_OPERATION](HTTP_OPERATION.md)을 따른다.


관련 Issue: #9, #10, #11, #18, #21 / PR: [#23](https://github.com/planner77/masterGantt/pull/23)

## 범위와 요구사항 변경

이번 사용자 요청은 위 다섯 이슈의 구현과 원격 CI 실패 분석·수정까지 승인한다. 과거 이슈 본문의 “이슈 등록만 수행” 기록은 이번 구현 요청에 적용하지 않는다. main 병합, GHCR 게시, Semantic Version 릴리스 및 운영 배포는 별도 범위다.

이 문서는 [요구사항](REQUIREMENTS.md), [아키텍처](ARCHITECTURE.md), [API](API.md), [보안](SECURITY.md), [테스트 계획](TEST_PLAN.md)의 해당 UX 변경에 대한 보충 계약이다. 과거 W24의 화면·확인 창 설명은 당시 검증 이력으로 보존하며 아래 변경이 현재 계약이다.

| Issue | 구현 계약 | 보존하는 경계 |
| --- | --- | --- |
| #9 | 프로젝트명 아래 Revision/시간대/휴일/작업/연결 정보와 펼침 설정 패널을 제거한다. 기존 프로젝트 정보·비밀번호 변경·편집 종료 기능은 헤더의 설정 버튼과 별도 모달에 보존한다. | 데이터와 revision은 삭제하지 않는다. 설정 열기·닫기는 Gantt를 재마운트하지 않는다. |
| #10 | 프로젝트 목록에 삭제 버튼을 항상 표시한다. 클릭 시 최신 이름/revision을 조회하고 파괴적 삭제 경고와 비밀번호 입력 창을 표시한다. 기존 편집 세션이 있어도 새로 입력한 비밀번호 확인이 성공해야 DELETE를 전송한다. | 기존 session/Origin/If-Match 서버 검증, rate limit, transaction, cascade와 rollback을 유지한다. |
| #11 | Grid 행 +의 첫 하위 작업은 확인 팝업 없이 추가한다. 일반 leaf 부모에는 기존 `convertParentToSummary: true`를 명시한다. | Milestone 부모 금지, 근무일 보정, 상위 일정·진척 집계, 중복 mutation 차단을 유지한다. 빈 Summary는 #345 현재 정책을 따른다. |
| #18 | 정상 결과는 5초 하단 overlay Toast, 오류는 우측 상단 알림함과 복사 가능한 내용으로 제공한다. | 알림 때문에 화면 공간·scroll·focus·Gantt 인스턴스를 변경하지 않는다. 기존 명시적 오류 복구는 유지한다. |
| #21 | 목록 행과 상세 헤더에 동일한 공용 링크 복사 버튼을 제공한다. 읽기 전용에서도 사용한다. | 서버의 `APP_BASE_URL` 검증과 publicId 직접 접근·인증을 유지한다. 복사는 navigation/DB mutation/revision 변경을 수행하지 않는다. |

#18에 있었던 부모 전환 확인 유지 조건은 이번에 함께 승인된 #11로 대체한다. 서버의 명시적 요약 전환 옵션을 제거하거나 모든 요청을 무조건 승인하는 변경은 아니다.

## Issue #75 프로젝트 목록 Wide Table / Row Action 계약

프로젝트 목록은 일반 Form용 `.main-content` 75rem cap을 그대로 사용하지 않는다. 목록 route에만 명시적인 wide modifier를 적용하여 responsive gutter를 유지하면서 최대 100rem까지 사용한다. Project 상세/Gantt와 다른 Form route의 기존 폭 계약은 변경하지 않는다.

목록은 native `table/thead/th/tbody/td` semantics를 유지한다. 프로젝트명은 상세 화면으로 이동하는 primary Link이며, 행 전체를 click target으로 만들지 않는다. Header는 body와 다른 subtle background, divider와 typography로 구분하고 프로젝트명 → owner/description → 날짜 metadata → action 순으로 시각 우선순위를 둔다. Description은 Wide 화면에서 가장 많은 가변 폭을 받으며 작은 화면에서는 table wrapper 내부 horizontal scroll로 접근한다.

행 작업은 항상 보이는 More 버튼 하나에서 제공한다. 메뉴 항목은 다음 순서와 의미를 갖는다.

- `프로젝트 복사`: native Link, 기존 `?copy=1` 진입 계약 유지
- `링크 복사`: native Button, 기존 APP_BASE_URL/clipboard/fallback 계약 유지
- `삭제`: destructive Button, 기존 최신 revision 재조회 → 비밀번호 재인증 → If-Match DELETE 계약 유지

메뉴 trigger에는 프로젝트명을 포함한 accessible name을 사용한다. 열릴 때 첫 항목으로 focus를 이동하고 Arrow/Home/End와 Escape를 지원한다. Escape 및 command 완료 뒤 focus는 More trigger로 복귀한다. 메뉴는 body portal + fixed positioning으로 table overflow에 잘리지 않게 하고 viewport gutter 안으로 보정한다. clipboard fallback dialog가 필요한 경우 dialog가 유지되도록 메뉴 컴포넌트 수명을 보존한다.

검증 기준은 390/768/1024/1440px과 Wide Desktop이며 Desktop에서는 불필요한 document-level horizontal overflow가 없어야 한다. API schema, DB schema, 목록 정렬, Project 권한 모델은 변경하지 않는다.

## 구조와 UI 정책

`WorkspaceNotifications`는 Gantt 복구 key 밖에 위치한다. 프로젝트 workspace는 publicId를 key로 사용하여 다른 프로젝트에 이전 오류를 섞지 않는다. 목록은 별도의 알림 범위를 가진다. 서버 영구 저장, localStorage, push notification 권한은 사용하지 않는다.

`notificationReducer`는 성공/안내/오류를 호출 지점에서 명시적으로 분류한다. 문구 문자열로 심각도를 추정하지 않는다. Toast는 가장 최근 한 건을 표시하며 5초 후 사라진다. 이전 Toast 타이머가 새 Toast를 지우지 않도록 notice ID를 검사한다. 오류는 Toast가 사라지거나 후속 성공이 발생해도 알림함에 남는다.

오류는 최신순 최대 50건이다. 한도를 넘은 이전 항목의 제외 건수를 표시한다. 패널을 열면 표시 중인 항목을 읽음 처리하고 열린 동안 도착한 오류도 읽음으로 처리한다. “읽은 알림 지우기”는 명시적 사용자 동작이다. 이 보관 상한·읽음 시점은 구현 정책이며 사용자가 숫자를 지정한 것으로 표현하지 않는다.

비근무일 시작의 다음 근무일 보정은 성공 Toast의 부가 안내다. 권한/검증/충돌/네트워크/서버/화면 복구 실패는 보관하는 오류다. 412 후 canonical 재조회에 실패하면 성공적으로 재조회했다고 알리지 않는다. 과거 #344의 실패 GET 뒤 snapshot 재생/reset fallback은 #667에서 대체했다. 현재 Task mutation 복구 조회가 실패하거나 오래된 응답이면 UNKNOWN 안내·초안·충돌 쓰기 차단을 유지한다. 같은 Gantt 인스턴스를 보존하고 명시적 최신 조회의 검증된 snapshot 수용으로만 복구하며 자동 재생·reset/remount로 결과를 추측하지 않는다.

`WorkspaceDialog`는 native dialog의 top layer를 사용한다. 설정 모달 안에서도 안내가 보이도록 해당 dialog 안에 live region을 둔다. 알림함에는 자체 복사 안내 live region을 사용한다. Escape/닫기 후 원래 버튼으로 `preventScroll` focus를 복귀한다. 전송 중인 파괴적 동작은 중복 제출과 닫기를 차단한다. 좁은 화면과 긴 내용은 최대 viewport 크기 및 내부 스크롤/줄바꿈으로 처리한다.

## 삭제 API 흐름과 오류

```text
목록 삭제 클릭
→ GET /api/projects/{publicId} (표시할 최신 이름과 revision)
→ 경고·비밀번호 모달
→ 사용자 제출
→ POST /api/projects/{publicId}/edit-sessions
→ 204인 경우에만 DELETE /api/projects/{publicId} + If-Match
→ 204 후 목록에서 제거
```

입력한 비밀번호는 전송 시작/실패/취소 시 입력 상태에서 제거한다. 원문을 URL·알림·clipboard·로그에 넣지 않는다. 잘못된 비밀번호, rate limit 또는 인증 오류에서는 DELETE를 호출하지 않는다. 412이면 삭제를 자동 재시도하지 않고 사용자가 최신 정보부터 다시 확인하도록 한다. 네트워크 실패로 삭제 결과가 불명확하면 성공으로 단정하지 않는다. 새 API나 DB migration은 추가하지 않는다. 삭제 UI에서의 재인증 정책이며 서버 DELETE 자체는 기존 edit session 계약을 유지한다.

## 링크 URL과 clipboard 보안

공용 `buildProjectShareUrl`은 신뢰한 배포 설정을 기존 `parseApplicationBaseUrl`로 검사하고 허용한 publicId만 결합한다. 서버 페이지는 완성 URL 또는 null만 client에 전달한다. 요청 Host/forwarded header, `window.location.href`, 이름, query/hash와 비밀값을 URL 생성 입력으로 사용하지 않는다. 잘못되거나 없는 APP_BASE_URL은 임의의 origin으로 대체하지 않는다. 끝 슬래시·스킴·포트·subpath 정책은 기존 설정 검증을 그대로 따른다.

복사는 명시적인 사용자 클릭 안에서 수행한다. secure context에서 `navigator.clipboard.writeText`가 제공되면 이를 우선 사용하고, 해당 API가 없거나 insecure HTTP여서 사용할 수 없을 때에만 같은 click activation 안에서 `document.execCommand("copy")` legacy 호환 경로를 시도한다. modern Clipboard API가 존재하지만 권한 거부/reject된 경우에는 legacy 명령으로 우회하지 않는다. 실제 복사가 확인된 경우에만 성공 안내를 내며, 두 자동 복사 경로가 모두 불가능하거나 modern API가 거부되면 읽기 전용 URL과 수동 복사 안내, 다시 시도 버튼이 있는 모달을 연다. 앱은 clipboard 읽기 권한을 요청하지 않는다. 알림 복사는 기존 정책대로 사용자 클릭으로만 실행하며 선택 가능한 읽기 전용 텍스트를 항상 제공한다.

알림에는 코드에 정의된 안전한 메시지, locale 발생 시각, 작업 종류, 프로젝트 publicId 범위만 사용한다. 서버 메타데이터는 허용한 error code 및 UUID 형식 requestId만 포함한다. 서버가 제공하지 않은 코드를 만들어 넣지 않는다. 원문 응답·예외 message·stack·SQL·Password/PAT/Cookie/Session은 표시/복사하지 않는다.

HTTP 사내 주소에서는 브라우저의 secure-context 정책에 따라 modern Clipboard API를 사용할 수 없을 수 있다. 이 경우 같은 사용자 동작 안에서 legacy copy 호환 경로를 먼저 시도하고, 브라우저가 이를 지원하지 않으면 수동 복사를 정상 지원 경로로 사용한다. modern API의 명시적 권한 거부는 legacy로 우회하지 않는다. localhost는 링크를 여는 장치 자신을 가리키므로 다른 장치에 공유할 배포 주소로 사용할 수 없다. 이 기능은 HTTPS/HTTP 운영 지원, 인터넷 공개, 방화벽·네트워크 접근권한 또는 subpath 배포를 새로 추가하지 않는다.

## 보충 테스트 계획과 추적

[GitHub-first 검증 정책](REMOTE_VALIDATION.md)을 따른다. 기존 로컬 테스트 실행 보류는 유지하고, 이번에 승인된 원격 Actions로 전체 회귀를 수행한다. 문서와 코드 정적 검토를 실행 PASS로 표시하지 않는다.

| 검증 항목 | 실행 가능한 테스트 |
| --- | --- |
| 잘못된 설정·스킴·포트·슬래시·publicId·query/hash/secret 제외 | `tests/server/project-share-url.test.ts` |
| 분류·오류 보관 상한·읽음·타이머 ID·안전한 메타데이터·복사 형식 | `tests/features/workspace-notification-state.test.ts` |
| 실제 Chromium clipboard 쓰기, 목록/상세 일치, 비밀번호 오입력 후 DELETE 0회, 정상 DELETE 1회, 삭제 후 404 | `tests/e2e/project-create-and-read.spec.ts` |
| 서로 다른 두 프로젝트의 실제 링크 구분, rename 이후 링크 유지, 복사 시 mutation/revision 불변, 취소 후 비밀번호 삭제, 같은 세션 새 탭/새 세션 직접 Readonly | `tests/e2e/project-links-persistence.spec.ts` |
| 5초 Toast, 오류 직후 성공에도 오류 보존, 미확인/읽음, Gantt DOM·geometry·scroll, 프로젝트 격리, 390px 화면 | `tests/e2e/project-notifications.spec.ts` |
| Clipboard API 없음/insecure HTTP의 legacy 자동 복사, modern 권한 거부 시 legacy 우회 금지·수동 복사·재시도와 키보드/focus | 같은 notification spec. 호환/거부·복구 분기는 mock, 실제 modern 쓰기는 위 persistence spec과 구분 |
| 실제 production HTTP insecure origin의 legacy 자동 복사 | `tests/transport/production-transport.spec.ts`: `plain.gantt.test`, `isSecureContext=false`, modern API 없음, real `execCommand("copy")`/copy event로 canonical URL 검증 |
| 모달 top layer 안의 오류 안내와 닫은 뒤 알림함 보존 | `tests/e2e/project-modal-feedback.spec.ts` |
| 팝업 없는 첫 하위 추가·지연/연속/중복 추가, 401/412/검증/500/network/canonical 복구 | `tests/e2e/project-gantt-stability.spec.ts` |
| 실제 DB 지속성·부모 집계·편집기 초안·권한·날짜·레이아웃 | 기존 task-persistence, task-editor*, edit-authorization, workspace-layout spec |

새 테스트도 기존 isolated application fixture를 사용한다. 테스트별 서버/SQLite 격리는 유지하고 production 생성 제한 5회/시간을 완화하지 않는다. skip/임의 재시도/timeout 확대를 통과 수단으로 사용하지 않는다.

## 확인한 CI 실패와 조치

[CI #44](https://github.com/planner77/masterGantt/actions/runs/34762934120), head `e9b23d942a9d168ac439049efac746145feacd7b`: quality와 Docker는 PASS, Chromium은 31건 중 30 PASS/1 FAIL이었다. 실패는 `project-edit-authorization.spec.ts:75`의 전역 `getByRole('status')`가 설정 모달 내 live region과 workspace Toast 둘에 일치한 strict mode 오류다. 비밀번호 또는 저장 API의 실패로 판단하지 않는다.

후속 커밋 `c88f3666e934a0a530213e29f0d272bae6facc37`에서 W05 알림 검증을 `getByTestId('workspace-toast')`로 한정했다. 모달 안내를 제거하거나 접근성 기능을 숨겨 테스트를 통과시키지 않았다. 모달 내부 안내는 별도 테스트로 유지한다.

이 문서를 포함한 최종 head의 원격 quality/E2E/Docker 결과는 PR #23의 검증 댓글에 run/job/head와 함께 기록한다. 과거 PASS 또는 진행 중인 실행을 최종 PASS로 전용하지 않는다. 이번 변경에는 main GHCR digest smoke가 적용되지 않는다.

## 정적 검토 및 환경별 한계

PR #23 병합 이후 남은 두 리뷰의 수정·독립 검토는 [PR23_FOLLOWUP.md](PR23_FOLLOWUP.md)에서 별도로 추적한다. 아래 미실행 환경 항목은 자동화 PASS와 구분하며, 사내 HTTP에서의 수동 clipboard 설명은 비운영 환경 동작에 관한 것이다. 현재 production HTTPS-only 정책을 완화하지 않는다.

보호 API/DB/domain/CI gate 변경 없이 UI와 테스트를 통합했다. 별도 독립 에이전트를 실행했다고 주장하지 않으며 최종 정적 검토와 GitHub 실행 증거를 구분한다. 실제 사내 HTTP reverse proxy, Windows clipboard·스크린리더, 최종 사용자 UX는 NOT TESTED다. 실제 배포 환경의 PASS를 GitHub Chromium 결과만으로 주장하지 않는다.

## 공식 참고

- [SVAR React Gantt Willow 기본 데모](https://docs.svar.dev/react/gantt/samples/#/base/willow): 공개 데모 진입점 확인. 이 환경에서는 JavaScript 데모를 직접 조작한 것으로 보고하지 않는다.
- [SVAR add-task 공개 API](https://docs.svar.dev/react/gantt/api/actions/add-task/): native 추가 이벤트 경계 유지.
- [MDN Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText): Promise 성공 후 안내, secure context·거부 처리.
- [MDN HTMLDialogElement.showModal](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal): 모달 top layer와 외부 콘텐츠의 inert 경계.

## Issue #76 Project Workspace 현재 계약

Issue #76부터 프로젝트 상세 화면은 다음 3단 계층을 현재 UX 계약으로 사용한다.

1. **Global App Shell**: masterGantt brand, 프로젝트/리소스 primary navigation, global utility. 기존 75rem 중앙 cap을 적용하지 않고 viewport 기반 gutter를 사용한다.
2. **Compact Project Context**: 프로젝트명과 읽기 전용/편집 중 상태를 항상 표시한다. Description, Owner, Revision은 Info UI로 progressive disclosure 한다. Share/Export/Settings/Copy는 action hierarchy에 따라 직접 action과 overflow로 구분한다.
3. **Workspace View**: `일정`과 `리소스`를 peer tab으로 제공한다. 일정이 기본 view이며 tab 전환은 mutation/navigation/reload를 발생시키지 않는다.

Readonly 상태의 password form은 작업공간 위에 상시 노출하지 않는다. 사용자가 `편집 잠금 해제`를 실행한 경우에만 Dialog에서 기존 edit-session API를 사용한다. 401/412 fail-closed, Origin/If-Match/revision, BFCache permission recheck 계약은 유지한다.

Resource workload는 더 이상 page 하단 portal로 누적하지 않고 Resource tab의 full-width content로 표시한다. Group → Resource → Task hierarchy, M/D·M/M·Refresh toolbar, 미설정/과투입 상태와 기존 workload API/calculation 계약은 유지한다.

탭 panel은 동일 Project Workspace 안에서 mount 상태를 유지해 일정 → 리소스 → 일정 전환 시 SVAR Gantt instance, tree/column/scale/selection/scroll 상태가 UI 전환만으로 불필요하게 초기화되지 않도록 한다. 세부 공통 기준은 [UI/UX Guidelines](UI_UX_GUIDELINES.md)를 따른다.


## Issue #83 Project Task / Resource 검색 UX

일정 탭 Toolbar는 즉시 통합 검색, 고급 필터 진입, 전체 초기화, match count를 제공한다. 고급 panel은 text/date/number/enum/assignment 타입에 맞는 native control을 사용하고, Resource/Group 선택은 종류 + 이름/code 검색 + 다중 checkbox + ANY/ALL을 사용한다. 필터된 child를 표시하는 ancestor Summary는 context row이며 결과 수에 포함하지 않는다.

Gantt는 canonical tasks/links를 계속 보유하고 SVAR 2.7.3 공개 `filter-tasks` action으로 가시성만 바꾼다. DOM 행 숨김이나 Project mutation을 사용하지 않는다. 필터 해제 시 같은 Gantt instance에서 canonical hierarchy가 복원된다.

리소스 탭은 기존 Group → Resource → Task 구조를 유지한다. 통합 검색은 assigned target의 name/code/description을 사용하고 kind/active/연결 Task effective 기간을 조합한다. workload summary는 전체 Project 집계임을 명시하고 조건에 맞는 표시 행/Task detail만 제한한다.


## Issue #84 Project List 검색/필터 UX

Project List 상단에는 `프로젝트 검색`, 적용 조건 수를 포함한 `필터 N`, `초기화`, 결과 수를 배치한다. Quick Search는 프로젝트명·소유자·설명을 동시에 검색하며 고급 조건과 AND로 결합한다. 고급 panel은 Project명/소유자/설명의 typed text operator, 소유자 지정 여부, 생성일/최근 변경일의 날짜 조건을 제공하고 각 활성 조건을 개별 삭제할 수 있다.

날짜 입력은 native date control을 사용하며 목록 날짜 표시와 동일한 browser timezone calendar date로 비교한다. 잘못된 range는 자동으로 뒤집거나 추정하지 않고 panel에 오류를 표시하며 해당 invalid condition을 결과 predicate에 적용하지 않는다.

검색 결과 수는 `일치 / 전체` 텍스트로 표시한다. 실제 Project가 0개면 기존 `EmptyProjects`를 사용하고, Project는 존재하지만 결과가 0개면 별도의 “조건에 맞는 프로젝트가 없습니다.” 상태와 초기화 action을 제공한다. 검색 상태에서도 Project Link와 Row Action 메뉴를 그대로 사용할 수 있고 삭제 성공한 Project는 즉시 결과에서 제거된다.

필터 panel은 keyboard 접근 가능한 native controls를 사용한다. Escape 또는 닫기 버튼으로 panel을 닫으면 Filter trigger로 focus를 복원한다. 390/768/1024/1440/wide desktop에서 document-level unintended horizontal overflow를 만들지 않는다.

## Issue #138 프로젝트 상태와 목록 필터

프로젝트 상태는 `planned`(예정), `in_progress`(진행 중), `completed`(완료)의 별도 데이터다. Project List는 `상태` 열에 텍스트 badge를 표시하고, 상세 Context에는 프로젝트 상태와 읽기 전용/편집 권한 badge를 구별해 표시한다. 예정은 info, 진행 중은 selected, 완료는 success semantic token을 쓰되 한국어 상태 텍스트를 항상 함께 표시한다. 새 프로젝트의 상태 선택 기본값은 예정이며, 편집 가능한 사용자는 기존 프로젝트 설정에서 상태를 바꾼다. 상태에는 강제 전이 순서가 없다. 읽기 전용 사용자는 canonical 상태만 확인한다.

목록의 기존 고급 필터에는 native checkbox 세 개를 포함한 `프로젝트 상태` fieldset을 둔다. 첫 진입과 초기화는 예정+진행 중을 선택하고 완료를 제외한다. 필터 안내에서 완료 프로젝트를 선택해 표시할 수 있음을 알린다. 세 상태 모두 선택하거나 하나/아무것도 선택하지 않은 경우도 명시적 사용자 조건이다. 상태 선택이 기본 두 값과 다르면 적용 조건 수에서 한 조건으로 세고 초기화 버튼을 표시한다. 아무것도 선택하지 않으면 선택 상태가 없다는 원인을 적은 결과 0건 상태와 초기화 경로를 표시한다. 상태는 기존 Quick Search·이름/소유자/설명·날짜 조건과 AND이며, 목록 전체 수에는 완료 프로젝트도 포함한다. 필터 변경 자체는 API 재조회나 mutation을 하지 않는다. 필터는 현재 List view의 일시적 상태이며 새 진입에서 기본값으로 돌아간다. URL이나 localStorage에 저장하지 않는다.

상태 저장은 기존 프로젝트 metadata PATCH의 `If-Match` revision 및 401/412 경로를 사용하고, 성공 시 canonical snapshot의 상태로 목록·상세를 표시한다. 실패한 초안 상태를 현재 상태처럼 표시하지 않는다. 목록의 좁은 상태 열을 포함한 table은 390/768px에서 table wrapper 안에서만 가로 스크롤하며 문서 자체에는 가로 overflow를 만들지 않는다. 1024/1440px에서도 헤더·행 작업과 상태 텍스트를 함께 볼 수 있어야 한다. `tests/e2e/project-status.spec.ts`와 기존 List E2E의 열 위치 검증을 갱신했다. 로컬 브라우저·테스트 및 전후 화면 실측은 사용자 지시에 따라 **NOT TESTED**이며 PR CI로 판정한다. API/DB migration 계약 문서는 backend 작성 범위다.

## Issue #181 Project List 고급 필터 패널 밀도

Project List의 검색 도구줄 순서와 `필터 N` accessible name은 유지한다. 고급 필터에서 프로젝트 상태는 항상 보이는 compact checkbox row로 유지하고, `프로젝트 정보`와 `날짜`는 native `details/summary` disclosure로 묶는다. 패널을 새로 열 때 해당 그룹에 활성 조건이 있으면 펼친 상태로 시작하고, 활성 조건이 없으면 접힌 상태로 시작한다. 사용자가 활성 그룹을 다시 접더라도 summary에는 적용 조건 수와 프로젝트명·소유자·설명 값 또는 소유자 지정 여부, 날짜 그룹의 연산자·입력 값을 줄바꿈 가능한 텍스트로 표시해 현재 조건을 숨기지 않는다.

프로젝트 정보의 프로젝트명·소유자·설명·소유자 지정 여부는 1024/1440px에서 2열 compact grid, 390/768px에서 1열로 배치한다. 각 조건의 operator/value/삭제 action은 한 행에 가깝게 배치하되 좁은 폭에서는 세로로 안전하게 쌓인다. 생성일·최근 변경일도 같은 compact group을 사용하며 operator가 `전체`이면 날짜 input과 삭제 action을 렌더링하지 않는다. native summary의 keyboard semantics와 공통 focus outline을 사용하고 별도 custom disclosure state나 새 UI framework는 도입하지 않는다.

#84의 Quick Search+고급 조건 AND predicate, browser-timezone 날짜 비교와 invalid range 미적용, 조건 수·전체 초기화·no-result, #138의 예정+진행 중 기본 상태와 상태 checkbox, #177의 Project List 상태 즉시 변경 및 client-side filter 재평가, API 재조회 없음, Escape/닫기 후 Filter trigger focus 복귀를 변경하지 않는다. 공통 `.project-filter-panel`은 일정/리소스 필터가 공유하므로 #181의 배치 규칙은 Project List CSS module에 한정한다. 390×844·768×900·1024×900·1440×900에서 접힌 패널 geometry, document horizontal overflow, summary keyboard/활성 값 표시와 screenshot을 E2E로 검증한다. 구현 전 동일 fixture의 legacy panel 실측·캡처는 별도 baseline 증거가 확보되기 전까지 **NOT TESTED**다.

## Issue #115 작업 캘린더 미리보기 상태

프로젝트 설정의 작업 캘린더 초안은 국가, 적용 범위·기간, 휴무일 이름·날짜·대상·대상 선택, 규칙·휴무일 추가·삭제가 바뀔 때마다 이전 미리보기를 즉시 숨긴다. 입력을 원래 값으로 되돌려도 이전 결과를 자동으로 다시 표시하지 않으며, 사용자가 `미리보기 계산`을 다시 실행해야 한다. 결과는 계산 당시의 프로젝트 publicId, revision, 요청 본문과 일치할 때만 표시한다. 다른 프로젝트·revision의 늦은 성공/오류 응답은 현재 상태나 알림을 덮어쓰지 않는다.

한 개의 간결한 live status가 초기 안내, 재계산 필요, 계산 중, 실패 후 재시도, 완료 요약을 전달한다. 자세한 변경 작업과 휴무일 목록은 이 live region 밖에 둔다. 계산 중에는 초안과 저장·미리보기 버튼을 잠그며, 계산 실패 때는 결과를 숨기고 재시도 방법을 표시한다. 미리보기는 저장 전 필수 단계가 아니다. 저장 성공 시 이전 미리보기를 지우고 기존 canonical 일정 재조회·알림 경로를 사용한다. 저장 응답을 미리보기 결과처럼 표시하지 않는다. 기존 edit session, Origin, If-Match, 401/412 처리와 서버 인가 계약은 그대로 따른다.

자동 Chromium 검증은 `tests/e2e/project-work-calendar-preview.spec.ts`가 실제 KR→US 미리보기·저장 요청, 초안 변경, 실패·재시도, metadata 저장에 따른 revision 변경·editor unmount 뒤 늦은 응답, 390/768/1024/1440px 상태·버튼 접근을 확인한다. Metadata 저장은 기존 설정 창을 닫으므로 같은 editor 인스턴스에서 revision prop만 바뀌는 경로는 브라우저에서 직접 재현하지 않는다. publicId/revision 일치 검사와 요청 토큰 경계는 코드 검토 및 원격 회귀와 함께 판정한다. 스크린리더와 실제 기기 조작은 별도 환경 검증이다.

## Issue #116 작업 Context Menu 하위 메뉴 배치

변경 전 UI/UX 재현 근거는 390×844에서 root x=8..264, `Add` child x=253..421로 오른쪽 31px가 잘리는 상태다. 작업 메뉴의 활성 하위 메뉴는 실제 root와 하위 메뉴 폭을 기준으로 오른쪽 공간이 충분하면 오른쪽, 오른쪽이 부족하고 왼쪽이 충분하면 왼쪽에 표시한다. 양쪽 모두 부족하면 root와 같은 폭의 drilldown으로 전환한다. 390px 화면의 `Add`는 focus만으로 열리지 않으며 클릭·Enter·Space·ArrowRight로 연다. `Back` 또는 ArrowLeft는 부모 메뉴로 돌아가고 Escape는 메뉴 전체를 닫고 원래 작업 행/막대로 focus를 복원한다. 넓은 화면의 hover·focus 진입과 root 최초 focus 및 닫힌 하위 메뉴 상태는 유지한다.

하위 메뉴 trigger는 `aria-expanded`와 열린 메뉴를 가리키는 `aria-controls`를 제공한다. 하위 메뉴는 이름이 있는 `role=menu`이고 비활성 명령은 그대로 비활성으로 남는다. 넓은 화면에서 ArrowLeft는 부모 trigger에 focus를 돌려주고 child를 닫는다. 하위 메뉴가 열린 상태에서 `Edit`·`Cut` 등 일반 root 명령으로 keyboard focus 또는 mouse pointer가 이동하면 열린 child를 즉시 닫고 해당 trigger의 `aria-expanded=false`를 유지한다. 좁은 drilldown에서 활성 명령이 하나도 없으면 `Back`이 focus를 받는다. 짧은 화면에서는 메뉴 높이를 `100dvh - 16px` 이내로 제한하고 내부 스크롤과 고정된 `Back`을 사용하며 Arrow/Home/End 탐색은 문서가 아닌 메뉴 내부를 스크롤한다. Context Menu의 권한·revision·선택 Task endpoint link 제한, #104의 무관한 Task 동작, canonical Gantt instance 유지 계약은 변경하지 않는다. API·DB·스케줄링 문서 변경은 N/A다.

2026-09-24 확인: 설치 버전은 `@svar-ui/react-gantt` 2.7.3이다. [SVAR 공식 ContextMenu 가이드](https://docs.svar.dev/react/gantt/guides/configuration/configuring_context_menu/)는 공개 Core `ContextMenu`의 `options`/`data` 하위 항목과 `resolver`/`filter`를 설명한다. 이 프로젝트의 작업 명령은 앱의 인가·revision·clipboard·canonical 동기화 경계를 포함해 기존 사용자 메뉴를 유지하며 PRO 전용 기능을 복제하지 않는다. UI/UX 조사에서 공식 데모는 1440px hover와 390px 항목 화면 관찰까지만 근거가 있으며 keyboard 동작은 **NOT TESTED**다. 본 변경의 코드·E2E 명세는 작성했다. 로컬 브라우저·자동 검증은 실행하지 않았고, PR 원격 CI 결과는 해당 PR의 head SHA와 run으로 별도 판정한다.


## Issue #117 리소스 공수 조회 상태

Resource tab은 공수 계산 결과와 assigned-targets 이름·코드·설명 정보를 독립적으로 조회·표시한다. 한쪽 API의 실패가 다른 쪽 성공을 숨기지 않는다. 공수 첫 조회 실패 때는 결과가 없음을 명시하고 빈 검색 결과와 구별한다. 메타데이터 첫 조회 실패 때는 공수 응답에 포함된 Group·Resource 기본 이름과 Resource 기본 코드의 검색·표시를 유지한다. Group 코드는 공수 응답에 없어 메타데이터 성공 전에는 검색할 수 없으며 설명 검색도 제한됨을 알린다. 각 상태에는 별도의 오류 안내와 재시도 버튼이 있다. 전역 `새로고침`은 두 조회를 다시 시작하며 어느 한쪽이라도 조회 중이면 중복 요청을 막기 위해 비활성화한다.

성공한 조회를 새로고침하다 실패하면 마지막 성공 결과를 계속 보여 주되, 실패 상태와 마지막 성공 확인 시각을 함께 표시한다. assigned-targets가 독립적으로 최신화되면 검색뿐 아니라 Group·Resource 행의 이름과 코드도 최신 메타데이터를 우선 사용하고 workload snapshot 값은 메타데이터 실패 시 fallback으로만 사용한다. 늦은 이전 요청의 성공·오류는 최신 요청을 덮지 않는다.

개별 재시도 버튼은 요청 중에도 같은 DOM 위치에 유지되고 disabled/aria-busy 상태로 전환하여 keyboard focus를 잃지 않는다. 실패하면 같은 버튼이 다시 활성화되고 성공하면 완료 상태로 전환된다. 재조회·부분 실패는 검색/종류/상태/기간 필터, M/D·M/M 선택, 열린 Group·Resource details, 일정·리소스 tab 상태와 SVAR Gantt instance를 초기화하지 않는다. Resource API·domain·권한 계약은 변경하지 않으며 API/DB/스케줄링 문서 영향은 N/A다.


## Issue #118 Project Context와 일정 도구줄

긴 Project 이름은 제목 영역에서만 한 줄 말줄임으로 표시하고 전체 이름은 제목의 tooltip에서 확인한다. 읽기 전용/편집 중 badge, 정보 버튼, 공유·내보내기·설정 등 action의 문구는 글자 단위로 줄바꿈되지 않고 읽을 수 있는 크기와 위치를 유지한다. 정보 panel은 viewport 폭 안에 두고 긴 설명은 panel 내부에서 스크롤한다.

390/768px 일정 도구줄은 첫째 줄에 검색과 필터 버튼, 둘째 줄에 일치 결과와 조건이 있을 때만 표시하는 초기화 버튼을 둔다. 필터 버튼의 `aria-expanded`와 `aria-controls`는 고급 필터 panel의 열린 상태와 연결된다. 열린 panel에서 Escape를 누르면 닫고 필터 버튼으로 focus를 돌린다. 초기화 후에는 검색 입력으로 focus를 돌린다. 1024/1440px는 기존 넓은 도구줄 구성을 유지한다. 도구줄 조정은 Project Workspace에만 적용하며 SVAR Gantt 내부 scale toolbar는 변경하지 않는다.

검색·필터·정보 panel 조작과 일정↔리소스 tab 이동은 canonical Gantt instance를 재생성하지 않는다. Gantt 내부 표시 단위 선택과 차트 가로 스크롤도 유지한다. 390/768/1024/1440px의 readonly/editing 각 상태에서 Gantt의 상단 위치·높이, 문서 가로 overflow와 버튼 접근성을 E2E로 확인할 명세를 작성했다. 명세의 `search-idle`/`search-reset` 캡처는 새 구현 안의 두 조작 상태이며 구현 전후 비교 자료가 아니다. Gantt 높이 개선을 판단하려면 동일 fixture·viewport·상태의 구현 전 baseline과 변경 후 측정이 별도로 필요하다. 기존 다른 높이·fixture의 수치를 합격 기준으로 대체하지 않는다. 코드·명세는 작성했으나 로컬 브라우저·테스트·빌드 및 실제 전후 수치는 **NOT TESTED**이며 원격 PR CI는 해당 head/run으로 별도 판정한다. Project API·DB·Scheduling 계약 변경은 N/A다.


## Issue #119 반복 입력과 필드 오류 연결

작업 편집의 반복 리소스 투입 입력은 리소스별 fieldset/legend와 고유한 투입 시작·종료·투입률 이름을 제공한다. 투입률 범위와 날짜 순서 오류는 해당 입력의 `aria-invalid`·`aria-describedby` 및 인접 오류로 연결한다. 명시적 `할당 저장`에서 여러 오류가 있으면 요약으로 focus를 옮기고, 요약의 각 항목을 실행하면 해당 리소스 입력으로 이동한다. 필터로 가려진 대상은 오류 항목 실행 시 표시한 뒤 focus한다. 잘못된 초안은 유지하며 할당 PUT을 보내지 않는다. 작업 저장과 할당 저장은 계속 독립 계약이다.

캘린더의 반복 국가 규칙·휴무일은 항목별 fieldset/legend와 순번을 포함한 고유 control 이름을 제공한다. 기간·이름·날짜·대상 선택 오류를 각 입력에 연결하고, 명시적 Preview/Save에서 오류 요약으로 focus를 옮긴다. 잘못된 초안에서도 두 버튼은 누를 수 있으며 클라이언트 검증 후 API 요청 0회로 멈춘다. 타이핑 중 focus를 강제로 옮기지 않는다. 외부 disabled 또는 계산·저장 중에는 기존처럼 버튼과 입력을 잠근다. #115의 live preview status, 초안 무효화, publicId/revision/늦은 응답 방어, 401/412/If-Match 및 canonical 저장·재조회 계약은 유지한다.

Project 생성은 이름·소유자·비밀번호의 오류를 각각 연결하고 명시적 제출 때 복수 오류 요약으로 focus를 옮긴다. 요약 항목은 해당 입력으로 이동하며 잘못된 제출은 API 요청 없이 입력 초안을 보존한다. 서버 거부·비밀번호 처리 경로는 기존 계약을 유지한다. 네 viewport의 keyboard-only E2E 명세는 작성했으나 로컬 브라우저·테스트·빌드는 **NOT TESTED**다. Project/Assignment/Calendar API·DB·Scheduling 계약 문서 변경은 N/A다.

## Issue #121 App Shell 본문 바로가기

App Shell의 header 앞에 `본문으로 바로가기` 링크를 둔다. 키보드 첫 Tab에서만 화면에 나타나며 링크는 같은 페이지의 `#main-content`로 이동한다. `main`은 `tabIndex=-1`인 focus 대상이어서 Enter 뒤 본문으로 focus가 옮겨지고, 본문에 조작 가능한 control이 있으면 다음 Tab이 그 control로 이어진다. 빈 목록·리소스 관리·생성 화면·프로젝트 조회 중/오류/정상 화면에서 같은 main landmark를 사용한다. 조회 중처럼 본문 control이 없는 상태는 main focus까지 확인한다.

Modal dialog가 열려 있을 때는 기존 native focus trap이 우선하며 skip link가 dialog 밖으로 focus를 빼앗지 않는다. Escape로 닫으면 기존 설정 trigger focus 복원도 유지한다. 링크는 390/1440px에서 focus 상태에만 보이고 화면 밖 가로 overflow를 만들지 않는다. 리소스 관리로의 client navigation에서도 main landmark를 유지하며, 스크롤된 페이지에서는 fragment 이동이 main을 다시 화면에 놓는다. 같은 문서의 fragment만 바뀐 `popstate`는 편집 권한 재확인·reload를 시작하지 않는다. 실제 history 복귀와 BFCache `pageshow.persisted`의 fail-closed 재확인은 계속 수행한다. Fragment 이동 자체는 API mutation이나 Gantt 재생성을 수행하지 않는다. 현재 코드는 native anchor 동작을 사용하며 browser별 focus·scroll 결과와 실제 focus 상태 캡처는 원격 Chromium E2E에서 판정한다. API/DB/Scheduling 계약 문서 영향은 N/A다.

## Issue #130 Phase 1 Project List 시각 정합화

Project List는 기존 native table, Project 이름 Link, 행별 More 메뉴와 #84 검색·필터를 유지한다. 페이지 제목과 목록 사이의 간격, 테이블 헤더·행 간격을 compact하게 정렬한다. Project 이름은 기본 텍스트와 강조된 Link, 소유자·최대 두 줄 설명·날짜는 보조 정보, 날짜는 tabular 숫자로 표시한다. 헤더·구분선·hover/focus·More 메뉴는 #120 의미 토큰을 사용한다. 새로운 행 선택 상태나 검색 predicate는 추가하지 않는다.

390px에서는 최소 62rem table을 목록 wrapper 안에서 가로 스크롤하며 문서 자체의 가로 스크롤을 만들지 않는다. More 메뉴는 기존 portal의 viewport 배치, Arrow/Home/End·Escape와 focus 복원을 유지한다. Copy/link/delete, 삭제 auth·If-Match·401/412 및 빈 목록과 검색 결과 0건의 서로 다른 상태는 기존 계약을 따른다.

같은 긴 한국어·영어 Project 이름/설명과 소유자, 3개 이상 행 fixture를 390×844·768×900·1024×900·1440×900·1600×900, browser zoom 100%에서 구현 전후 각각 측정·촬영한다. wrapper/client/scroll 폭, 열 폭·행 높이, 문서 overflow, 메뉴 bounds와 keyboard focus를 비교한다. 현재 E2E는 새 구현 상태의 캡처와 동작 assertion을 준비했으며, 구현 전 baseline과 실제 브라우저 수치·이미지는 아직 확보하지 않았다(**NOT TESTED**). 따라서 새 캡처를 전후 개선 증거로 사용하지 않는다. API/DB/Scheduling 계약 문서 영향은 N/A다.

## Issue #130 Phase 2 Project Workspace 시각 정합화

Project Context는 긴 제목만 한 줄 말줄임으로 제한하고, 읽기 전용·편집 중 badge, 정보, 공유·내보내기·설정/잠금 해제와 더보기는 줄바꿈 없이 접근 가능하게 유지한다. 제목·action 사이의 간격과 일정/리소스 탭 높이를 compact하게 정렬하며 배경·테두리·상태·focus에 #120 의미 토큰을 사용한다. 정보와 더보기 disclosure에서 Escape를 누르면 닫고 해당 summary로 focus를 돌린다. 정보 panel은 긴 설명을 내부 스크롤하고 viewport 안에 둔다.

일정/리소스 탭의 ArrowLeft/ArrowRight/Home/End, `aria-selected`·`aria-controls`·tabpanel 연결과 탭 왕복 시 같은 Gantt instance를 유지한다. 주 단위 선택·chart 가로 스크롤, tree·column·selection은 기존 Gantt 회귀 계약을 따른다. #118 일정 검색 도구줄, #121 skip link, #119 forms와 #117 Resource 조회 상태는 변경하지 않는다. API/session/revision/401/412/If-Match/canonical 경로도 그대로다.

같은 긴 제목·설명 fixture의 읽기 전용/편집 중 상태를 390×844·768×900·1024×900·1440×900·1600×900에서 구현 전후 각각 촬영하고 Context·Gantt top/height, Info/More panel bounds, 문서 overflow를 비교한다. 현재 작성한 E2E의 PNG는 **변경 후 상태**만 기록하며 구현 전 같은 fixture의 baseline과 실제 수치는 아직 **NOT TESTED**다. 조회 중·조회 오류/재시도도 별도 E2E 명세로 기록한다. API/DB/Scheduling 계약 문서 변경은 N/A다.

## Issue #245 Gantt 이미지 내보내기

Project Context에는 compact `내보내기` 진입점 하나를 둔다. 공통 대화상자에서 Excel, SVG, PNG를 선택한다. Excel 형식에서는 기존 관계 포함/제외 선택을 유지한다. SVG/PNG 형식에서는 전체 Project 또는 기간 지정 scope를 표시하며 기간 지정에서만 시작일·종료일을 활성화한다. 전체는 펼친 WBS Grid+Chart, 기간 지정은 모든 작업 행을 유지한 Chart만 생성한다. 상세 API와 한도는 [IMAGE_EXPORT.md](IMAGE_EXPORT.md)를 따른다.

형식·범위와 날짜는 label이 있는 semantic control로 제공한다. 유효하지 않은 기간의 오류는 해당 입력과 연결하며, 작업 중에는 중복 실행을 막는다. Escape/취소와 닫기 후 trigger focus 복원을 유지한다. 390/768/1024/1440px에서 header action overflow가 없고 내보내기 전후 Gantt 선택·스크롤·Editor 초안이 보존되어야 한다. 이 항목의 실제 브라우저 검증은 해당 PR head의 E2E와 별도 수동 확인으로 판정한다.

## Issue #130 Phase 3 Task Editor 시각 정합화

Task Editor의 modal header는 작업 정보 제목과 작업 유형, External ID, 기준 Revision을 구분해 표시하고 닫기 action을 유지한다. 변경 제한·stale·저장 오류·초안 폐기 확인은 탭 위의 별도 notice 영역에 남긴다. Task/Resource/Relation 탭, 작업 입력과 서버 확정 정보, 관계 조회는 기존 semantic grouping을 유지한다. 좁은 화면에서는 작업 필드와 관계를 한 열로, 1024px 이상에서는 작업명/진행률과 선행/후행 관계를 해당 내용 폭에 맞게 나란히 놓는다.

Dialog 자체는 viewport 안에 두고 **본문만 세로 스크롤**한다. Header·탭·취소/저장/최신 정보 다시 불러오기 footer는 본문 스크롤 중에도 접근할 수 있다. Notice가 여러 개 쌓이면 notice 영역 안에서 스크롤해 본문·footer를 밀어내지 않는다. #120 의미 토큰으로 상태·focus·border를 정렬하되 Task Editor의 기존 compact control 높이와 #119 할당 fieldset/개별 오류 연결은 보존한다.

Dirty close/Escape 확인, stale 뒤 명시적 reload, 실패 시 draft 보존, 저장 중 중복 PATCH 방지, 읽기 전용과 Task PATCH·Assignment PUT의 독립 계약 및 Gantt instance·원래 행 focus 복원은 기존 경로를 따른다. Domain validation은 기존 `prepareTaskEditorCommand`에 맡긴다. 동일 fixture의 390×844·768×900·1024×900·1440×900·1600×900 구현 전후 modal/header/body/footer/필드/관계 geometry와 PNG가 비교 대상이다. 현재 E2E는 **변경 후 상태**만 기록하며 구현 전 baseline·실측, 로컬 브라우저·테스트·빌드는 **NOT TESTED**다. API/DB/Scheduling 문서 변경은 N/A다.

## Issue #130 Phase 4 Search / Filter 공통 표현

Project List, 일정, 리소스의 검색 도구줄은 넓은 화면에서 검색→`필터 N`→조건부 `초기화`→일치/전체 결과 순서로 표시한다. 390/768px에서는 검색·필터가 첫째 행, 결과·조건부 초기화가 둘째 행에 놓인다. 초기화 뒤 검색 입력으로 focus를 돌리고 고급 필터에서 Escape를 누르면 패널을 닫아 필터 버튼으로 focus를 복원한다. 표면·텍스트·테두리·focus·상태는 #120 의미 토큰을 사용하며 새 chip이나 필터 프레임워크는 도입하지 않는다.

Project List의 #84 Quick Search+고급 AND, browser timezone 날짜 및 잘못된 날짜 범위 무시 계약은 그대로다. 일정은 #83 client filter와 canonical Gantt instance를 유지하며, 섹션 설명은 정적 맥락만 보여 주고 동적 결과 수는 도구줄에서 한 번만 표시한다. Resource의 종류·활성·Task 기간 native control은 고급 필터 패널로 모으고, M/D·M/M·새로고침은 별도 공수 도구줄에 남긴다. Resource 날짜가 역순이면 기존처럼 두 날짜 사이 범위로 해석한다고 패널 안에서 알린다. 한쪽 날짜만 입력한 경우 '기간 시작일과 종료일을 모두 입력' 안내를 보여 주고 조건을 적용하지 않는다. 이 미완성 초안은 적용 조건 수 `필터 N`에서 제외하되 초기화로 지울 수 있다. 공수/assigned-targets의 조회 중·첫 실패·stale/부분 실패 상태와 결과 0건은 별개로 유지한다. 오류 카드도 #120 상태 토큰을 사용한다. 필터 조작은 API 재조회나 mutation을 하지 않는다.

같은 fixture의 Project List·일정·리소스 도구줄을 390×844·768×900·1024×900·1440×900·1600×900에서 구현 전후 각각 비교할 계획이다. 현재 명세는 **변경 후 상태**의 배치·focus·overflow·API 불변과 PNG만 작성했고 구현 전 같은 fixture의 baseline, 실제 브라우저 수치와 로컬 실행은 **NOT TESTED**다. API/DB/Scheduling 계약 문서 변경은 N/A다.

## Issue #155 Gantt Grid·Chart 전체화면

일정 화면의 Gantt 표시 단위 도구줄에 `전체화면` 버튼을 둔다. 버튼의 제목과 `aria-keyshortcuts`로 `Ctrl/Cmd+Shift+F`를 안내하며 `.project-gantt-frame`에 브라우저 native Fullscreen API를 요청한다. Grid·Chart·표시 단위·Gantt 내부 열/작업 메뉴만 전체화면에 포함하고 App Shell·프로젝트 정보·검색/필터·리소스 화면은 포함하지 않는다. `Escape` 또는 `전체화면 종료`로 원래 작업공간으로 돌아가며 버튼에 focus를 돌린다. 메뉴가 열린 경우 기존 메뉴 Escape 닫힘을 처리하되 브라우저가 동시에 native fullscreen을 끝낼 수 있다. 이 경우에도 focus가 유효하고 버튼 상태가 실제 `document.fullscreenElement`와 일치해야 한다.

입력 상자·inline 편집·대화상자·메뉴 안에서는 fullscreen shortcut을 실행하지 않는다. **Issue #372부터 작업 정보/관계 대화상자를 열기 위해 Gantt fullscreen을 강제 종료하지 않는다.** Grid/Chart double click과 Context Menu → Edit은 원래 호출 대상을 기억하고 native dialog를 열되 `document.exitFullscreen()`을 호출하지 않으며, 저장·취소·닫기 후에도 사용자가 직접 종료하지 않았다면 같은 `.project-gantt-frame` fullscreen을 유지한다. Fullscreen 요청 거부·미지원에서는 상태를 성공으로 앞당기지 않으며 CSS 모의 전체화면으로 대체하지 않는다. Readonly에서도 같은 fullscreen 조회 흐름을 사용하되 서버 편집 권한은 바뀌지 않는다.

전환과 dialog open/close는 기존 SVAR 인스턴스를 재생성하지 않으며 Grid/Chart split·열 너비/표시 열·일/주 단위·가로/세로 scroll·선택·Summary 펼침·filter 상태와 canonical snapshot을 유지해야 한다. dialog를 닫으면 원래 Task/Link trigger 또는 안전한 fallback으로 `preventScroll` focus를 복원한다. 브라우저가 Escape로 native fullscreen을 종료한 경우에는 해당 동작을 차단하지 않고 `fullscreenchange`와 실제 `document.fullscreenElement`를 기준으로 버튼/focus 상태를 동기화한다. 390/768/1024/1440px에서 viewport, dialog/backdrop, 버튼·Grid·Chart 접근성을 확인하며 Chrome/Edge의 native fullscreen 결과는 PR E2E/실브라우저 증거로 판정한다. API·DB·Scheduling 계약 및 문서 변경은 N/A다.

[SVAR 공식 Fullscreen guide](https://docs.svar.dev/react/gantt/guides/fullscreen/)는 React Core `Fullscreen` wrapper를 안내한다(확인 2026-09-24). 설치된 Gantt 2.7.3/Core 2.6.1에서 Core JavaScript export와 TypeScript 선언이 일치하지 않고 요청 거부·입력 guard·Task Editor 선행 종료를 이 화면의 계약에 맞게 제어할 수 없어, 이번 범위는 [표준 Fullscreen API](https://fullscreen.spec.whatwg.org/)로 frame만 전환한다. 공식 sample의 실제 브라우저 조작 비교는 수행하지 않았다.

## Issue #171 전체화면 우측 컨트롤 비중첩

Issue #155의 native fullscreen 계약을 유지하면서, 전체화면 내부 알림 버튼은 우측 상단에 고정된 독립 hit area를 갖고 Gantt scale toolbar는 그 영역을 침범하지 않아야 한다. 따라서 `.project-gantt-frame:fullscreen` 상태에서만 toolbar 우측 여유 공간을 예약한다. 일반 화면의 toolbar/알림 배치, Fullscreen API 대상, 단축키, focus 복귀, Gantt instance/state 보존 계약은 변경하지 않는다.

390/768/1024/1440px에서 전체화면 종료 버튼과 알림 버튼의 실제 bounding box가 겹치지 않아야 하며, 알림 버튼으로 알림함을 열고 닫은 뒤에도 같은 Gantt instance를 유지하고 전체화면 종료 버튼을 계속 사용할 수 있어야 한다. API/DB/Scheduling/권한 계약은 변경하지 않는다.

## Issue #136 공통 헤더의 빌드 버전

App Shell 브랜드 바로 옆에 `v<SemVer>`를 보조 텍스트로 표시한다. 값은 서버 컴포넌트가 빌드에 포함된 `package.json.version`에서 직접 읽으며 수동 버전 문자열이나 별도 설정값을 두지 않는다. 버전은 홈 링크 바깥에 있어 `masterGantt 홈` 링크의 이름과 이동 동작을 바꾸지 않는다. 544px 이하에서는 보조 버전을 숨기고 브랜드 이름을 우선하며, 416px 이하에서는 M 마크만 남겨 프로젝트·리소스·물류 관리 navigation과 알림 영역의 공간을 확보한다. 헤더 높이와 본문 작업 공간은 늘리지 않는다.

`tests/e2e/workspace-header-version.spec.ts`에 390px의 M 마크, 480px의 브랜드 이름, 768/1024/1440px의 브랜드와 버전, 각 폭의 헤더 높이·navigation·문서 가로 overflow 및 리소스 이동 후 브랜드 홈 복귀 명세를 작성했다. PNG는 변경 후 화면 자료이며 구현 전후 비교나 실제 브라우저 PASS를 뜻하지 않는다. 로컬 테스트·브라우저·빌드는 사용자 지시에 따라 **NOT TESTED**이고 PR head의 원격 CI는 별도로 판정한다. API·DB·Scheduling·권한 계약은 바뀌지 않는다.

## Issue #141 브라우저 제목과 파비콘

브라우저 탭의 비프로젝트 제목은 정확히 `masterGantt`다. 유효한 프로젝트를 열어 canonical 이름을 확인하면 공백 없이 `masterGantt|{프로젝트명}`으로 표시한다. 직접 URL·새로고침의 서버 초기 HTML 제목은 읽기 전용 snapshot의 확정 이름을 사용한다. 클라이언트가 조회 중일 때는 잠시 기본 제목을 허용하고, 조회 완료·설정 저장·재조회 후에는 확정 snapshot의 이름만 반영한다. 입력 중인 이름, 실패한 저장, 401 뒤의 초안은 제목에 반영하지 않는다. 412로 snapshot이 무효화된 재조회 중, 로딩·404·조회 실패 및 App Router 오류 경계에서는 기본 제목을 사용하고 재조회가 성공하면 새 canonical 이름으로 바꾼다. 다른 프로젝트 또는 비프로젝트 화면으로 이동하면 이전 프로젝트 제목을 남기지 않는다. 서로 다른 publicId가 같은 이름을 써도 이전 화면의 cleanup은 현재 URL의 제목을 덮어쓰지 않는다.

Next App Router의 `src/app/icon.svg`는 사이트 헤더의 파란 M 마크를 공유하는 정적 SVG 파비콘이다. 헤더 브랜드·버전 표시는 변경하지 않는다. `tests/e2e/project-browser-title-favicon.spec.ts`에 favicon 응답, 서버 초기 HTML과 hydration 뒤 제목, 비프로젝트 화면, 직접 진입·새로고침·SPA 목록 경유 전환(동일 이름·서로 다른 publicId 포함), 이름 저장과 실패·401·412·조회 실패의 제목 명세를 작성했다. App Router 오류 경계에는 테스트에서 형태가 잘못된 조회 응답을 주입해 화면 오류·재시도 버튼과 기본 제목 복원을 확인한다. 실제 Chromium 결과와 Edge/Chrome/Firefox/Safari 브라우저 탭에서의 시각 확인, 로컬 test/lint/typecheck/build는 **NOT TESTED**이며 PR head CI와 환경별 수동 검증으로 판정한다. API·DB·Scheduling·권한 계약 변경은 N/A다.

## Issue #140 Gantt Grid 작업명 인라인 편집

편집 가능한 프로젝트의 Grid `작업` 열에서 Summary·Task·Milestone의 이름 텍스트를 한 번 클릭하면 SVAR Core text editor가 열린다. 셀 여백, Summary 펼침 아이콘, 다른 열, Chart와 Context Menu는 이 진입점이 아니다. Grid의 기본 키보드/F2와 이름 더블클릭도 같은 이름 전용 검증·저장 경로를 사용한다. Enter 또는 일반 blur에서 trim한 이름을 보호 Task PATCH로 한 번 저장하고, Escape는 `close-editor({ignore:true})`로 취소한다. 한글 IME 조합 확정 Enter는 저장으로 취급하지 않는다. 빈 값·공백만·well-formed Unicode가 아닌 값·200자 초과는 요청 없이 input을 열어 둔 채 해당 input의 `aria-invalid`/`aria-describedby`와 오류 안내를 제공한다. 숫자처럼 보이는 `001`도 문자열 그대로 저장한다.

저장 중 재입력을 잠그고 서버 성공 후 canonical snapshot을 기존 Gantt 인스턴스에 동기화한다. 실패·401·412·409에서는 기존 이름과 명시적 오류/권한 상태를 유지하며, 서버의 Origin·session·If-Match·revision 검사와 기존 rollback/재조회 경로를 재사용한다. Task Editor의 Summary 일정·진척·Baseline readonly와 별도 Task/Assignment 저장 계약은 유지한다. #461부터 Summary 이름·기본 Milestone은 편집 가능하다. 관계 양 끝 Task의 과거 이름 제한은 #258에서 대체하여 linked leaf도 이름 editor를 연다. 편집 가능한 이름 클릭에서는 작업 URL을 열지 않고, readonly 이름처럼 editor가 열리지 않는 행과 Chart bar의 기존 URL 동작은 유지한다. Readonly에서는 inline editor가 없다.

전용 unit/E2E 명세에는 세 유형, 단일 클릭과 F2, Enter/blur/Escape, 오류·중복·IME, 숫자 원문, 401/409/412/네트워크, 링크 무관 작업, 새로고침 영속성, Grid/Chart 인스턴스 및 390/768/1024/1440px overflow를 포함한다. 이 명세와 구현은 정적 검토만 했으며 실제 로컬 test/lint/typecheck/build/브라우저 조작, 구현 전후 화면 수치는 사용자 지시에 따라 **NOT TESTED**다. 공식 SVAR React Gantt Core 2.7.3의 text column, `getTable(true)`와 Table `open-editor`/`close-editor` API 및 설치 EventBus 순서를 확인했다(2026-09-24); 공식 demo의 실제 조작은 미실행이다. API·DB·Scheduling·Security 계약 문서 변경은 서버 계약 불변으로 N/A다.

## Issue #177 Project 상태 빠른 변경

Project List의 상태 열은 표시 전용 badge 대신 현재 상태를 유지하는 compact native select를 제공한다. 각 control은 프로젝트명을 포함한 accessible name을 가지며 키보드만으로 `예정 / 진행 중 / 완료`를 선택할 수 있다. 변경을 시작하면 대상 Project의 canonical snapshot을 다시 읽어 최신 revision/status를 확보하고 current edit session이 있으면 그대로 사용한다. 세션이 없으면 기존 편집 비밀번호 dialog를 열며 취소·잘못된 비밀번호·rate limit에서는 status PATCH를 보내지 않는다. 비밀번호는 component state에서 제출 직후 비우며 URL·로그·persistent storage에 저장하지 않는다.

실제 저장은 기존 `PATCH /api/projects/{publicId}`에 `{ status }`만 보내고 strong `If-Match`를 사용한다. 성공 시 canonical mutation response의 status만 목록 표시 override에 반영하여 페이지 전체 reload 없이 기존 검색/고급 필터 predicate를 즉시 다시 계산한다. 따라서 기본 `예정 + 진행 중` 보기에서 `진행 중 → 완료`는 행과 결과 건수가 즉시 줄고, 완료 필터를 선택하면 같은 canonical 상태로 다시 보인다. 412에서는 최신 Project를 다시 읽어 stale 선택을 폐기하고, 401/403에서는 성공처럼 표시하지 않는다. 동일 행 mutation 중 selector와 행 action은 중복 실행을 막는다.

Project Workspace의 title row는 readonly에서 기존 lifecycle badge를 그대로 표시한다. edit mode에서는 같은 위치가 compact native select가 되며 Project Settings를 열지 않고 직접 status-only PATCH를 수행한다. 성공 canonical snapshot은 기존 React workspace state에 적용하고 `ProjectGantt` reset generation이나 route navigation을 바꾸지 않는다. 412와 일반 실패는 canonical snapshot을 재조회해 status draft를 폐기하고, 401/403은 기존 readonly 권한 상태로 되돌린다. Settings를 이후 열면 같은 canonical status를 선택값으로 사용한다.

SVAR Task field에는 Project status를 추가하지 않으며 Gantt editor/instance lifecycle과 독립된 Project-level metadata control로 유지한다. API/DB schema 및 scheduling 계산은 변경하지 않는다.

## Issue #196 일정 Toolbar Task/Milestone 빠른 보기

Project Workspace의 일정(Schedule) 도구줄에 `[ 전체 | Task | Milestone ]` 버튼 그룹(`role="group" aria-label="작업 유형 빠른 보기"`)을 배치한다.

- 사용자는 고급 필터 패널을 열지 않고도 Toolbar에서 일반 Task 또는 Milestone만 빠르게 중심 조회할 수 있다.
- 버튼 전환은 독립된 별도 필터 상태를 생성하지 않고 기존 #83의 `TaskFilterState.types`를 조작한다.
  - `전체`: `types = []` (유형 제한만 해제하고 검색어, 기간, 리소스 등 다른 조건은 유지)
  - `Task`: `types = ["task"]`
  - `Milestone`: `types = ["milestone"]`
- 고급 필터 패널에서 복합 유형(예: `["task", "milestone"]`)을 선택한 경우, 빠른 보기 버튼 중 특정 버튼이 선택된 것으로 오인되지 않도록 `aria-pressed="false"`(비활성) 상태를 유지한다.
- child match 시 필요한 ancestor Summary는 기존 `filterTasksWithAncestors()` 정책에 따라 context row로 유지되며 match count에는 포함하지 않는다.
- 버튼 전환은 client-side view state로 동작하여 API 재요청, Project mutation, revision 증가, Gantt remount를 유발하지 않으며 SVAR 공개 `filter-tasks` action을 재사용한다.
- 읽기 전용(readonly)에서도 동일하게 사용 가능하며, 390/768/1024/1440px 및 전체화면 모드에서 컨트롤 겹침 없이 키보드 Tab 및 `aria-pressed` 접근성을 보장한다.


## Issue #186 물류 구성 및 담당자 관리 화면 UI (물류 LG-03)

Project Workspace의 탭 목록을 `일정 (schedule)`, `리소스 (resources)`, `물류 구성 (logistics)` 3개 탭으로 확장한다. ArrowLeft/ArrowRight/Home/End 키보드 탐색과 ARIA tab 연결을 제공하고, 탭 전환 시 기존 Gantt 인스턴스와 scroll/scale/tree/column/selection 상태를 유지한다.

물류 구성 탭은 공정&WorkArea, 설비, 물류 시스템, 리소스의 네 하위 메뉴을 제공한다. 공정 WBS와 Gantt WBS를 구분하고, 설비의 Owner/Contributor, 시스템의 process scope 및 PI/Developer를 기존 Project-local 물류 API와 global Resource 카탈로그에 연결한다.

Readonly에서는 조회만 허용하고 edit session이 유효할 때만 mutation action을 표시한다. DELETE는 영구 삭제 semantics를 따른다. 폐기 관계 API는 지원하지 않는다. 401/403은 workspace를 readonly로 강등하며, canonical metadata/task/link mutation 응답의 logistics aggregate를 보존한다. 390/768/1024/1440px, Escape 취소, document overflow 및 Gantt mount 보존을 Chromium E2E로 검증한다.

## Issue #187 일정 화면 공정·설비·시스템 범위 필터 (물류 LG-04)

일정(Gantt) 화면의 고급 검색/필터 패널에 물류 도메인 3개 차원의 범위 필터가 추가되었다:

- **필터 차원**:
  - `공정 필터 (processIds)`: 프로젝트에 정의된 공정 목록 다중 선택
  - `설비 필터 (equipmentIds)`: 프로젝트에 등록된 설비 목록 다중 선택
  - `시스템 필터 (systemIds)`: 프로젝트에 등록된 물류 시스템 목록 다중 선택
- **상속을 고려한 Effective 매칭**:
  - 작업의 직접 연결뿐 아니라 상위 Summary의 `subtree` 상속 연결을 종합한 effective 설비/시스템 집합(`buildTaskEffectiveLogisticsMap`)을 계산하여 필터 조건과 대조한다.
  - 공정 필터의 경우, 작업에 effective 연결된 설비의 소속 공정(`equipment.processId`) 및 연결된 시스템의 담당 공정(`system.processIds`)과의 교집합을 판별하여 일치 여부를 결정한다.
- **계층 무결성과 Context Row 보존**:
  - 필터 조건에 일치하는 leaf 작업(Task 또는 Milestone)이 있을 때, 해당 작업의 모든 조상 Summary 작업은 트리 계층 표시를 위해 화면에 컨텍스트 행(context row)으로 보존된다.
  - 도구줄에 표시되는 검색/필터 일치 결과 수(`일치 / 전체`)에는 실제 일치한 작업 수만 집계하며, 계층 유지를 위해 보존된 context Summary는 카운트에서 제외된다.
- **클라이언트 전용 필터링 및 Gantt 인스턴스 보존**:
  - 필터 선택 및 초기화는 서버 mutation이나 API 재조회를 유발하지 않으며, SVAR 공개 `filter-tasks` action을 통해 동일한 Gantt instance에서 렌더링 가시성만 전환한다.
  - 필터 패널의 Escape 닫기 및 필터 버튼으로의 focus 복귀, 390/768/1024/1440px 반응형 레이아웃 규칙을 유지한다.

## Issue #188 공정·설비·시스템·담당자 대시보드 및 일정 연동 (물류 LG-05)

기존 logistics 진입은 현재 Workspace 기준정보·대시보드로 정규화한다. 활성 하위 메뉴는 기준정보4개·대시보드6개이며 relations는 시스템 기준정보로 정규화한다.

- **필터 및 옵션 바**:
  - 기준일(`asOfDate`): `YYYY-MM-DD` native date input (기본값 오늘).
  - 임박 기준(`horizonDays`): 1~90일 범위의 숫자 입력 (기본값 14일).
  - 활성 마스터만 보기(`activeOnly`): 체크박스 토글.
  - 새로고침 버튼: 최신 서버 스냅샷 기반 대시보드 데이터 수동 재조회.
- **4대 핵심 KPI 카드 그리드**:
  - **기간 가중 진척률**: `Σ(duration * progress) / Σ(duration)` (Summary 및 Milestone 제외, taskId 중복 없이 정확히 1번 집계)과 시각적 진행 게이지 바, 총 대상 작업 수 및 총 기간(근무일수) 표시.
  - **미완료 지연 작업**: 기준일 기준 `progress < 100 AND end < asOfDate`인 지연 일반 작업 건수 및 '일정 필터' drill-down 버튼.
  - **Milestone 경보**: 기준일 이전 미달성된 지연 Milestone 수 및 `horizonDays` 이내 도래하는 임박 Milestone 수 경보 뱃지 및 drill-down 버튼.
  - **투입 계획 공수**: 대상 작업들에 배정된 리소스 계획 공수의 총 M/D 및 M/M 환산치, 공수 미배정 일반 작업 건수 표시.
- **데이터 품질 및 구성 진단 패널**:
  - 물류 미연결 일반 작업 수 및 전체 대비 백분율.

  - 주 담당자(Primary Owner) 미지정 설비 건수.
  - 주 책임자(Primary PI) 미지정 물류 시스템 건수.
  - 프로젝트 전체 설비 수량(`quantity`) 합계.
- **공정·설비·시스템별 세부 현황 표 및 일정 Drill-down 연동**:
  - 3개 탭(공정별 / 설비별 / 시스템별)으로 세부 breakdown 테이블 전환.
  - 각 행마다 코드, 명칭, 유형, 책임자, 연결 작업 수, 기간 가중 진척률, 지연 작업 수, 계획 공수(M/D)를 표시.
  - 각 행의 **'일정 필터'** 버튼 클릭 시, Workspace가 `일정 (schedule)` 탭으로 즉시 전환되며 해당 대상의 ID 또는 연계 작업 ID 목록(`taskIds`, `processIds`, `equipmentIds`, `systemIds`)이 일정 화면의 검색/필터 패널에 자동으로 반영되어 관련 작업들만 즉시 필터링 표시된다.
  - 탭 전환 및 drill-down 과정에서도 기존 Gantt 인스턴스 DOM 및 편집/선택 상태가 보존된다.
- **접근성 및 반응형**:
  - `ArrowLeft`/`ArrowRight`/`Home`/`End` 키보드 탐색(5개 서브탭 지원), WAI-ARIA `role="tab"`/`aria-selected`/`aria-controls` 완전 준수.
  - 390px, 768px, 1024px, 1440px viewport에서 가로 스크롤 테이블 및 유연한 카드 그리드 배치로 레이아웃 깨짐을 방지한다.
## Issue #189: 프로젝트 복사·삭제·내보내기 연계 및 물류 기능 통합 검증 (물류 LG-06)

- **프로젝트 복사 모달 (`ProjectCopyButton`)**:
  - 원본 프로젝트의 일정·휴일뿐 아니라 물류 구성(공정 계층, 설비, 시스템, 리소스 역할, 태스크 물류 연결)과 리소스 배정이 동일 트랜잭션에서 함께 복사된다.
  - 다이얼로그 본문에 작업·연결·휴일 수 외에 `공정 N · 설비 N · 시스템 N` 카운트를 함께 표시하고, "서버에 저장된 최신 일정·물류 구조를 독립 복사하며, 글로벌 리소스 참조는 그대로 유지됩니다." 안내 문구를 제공한다.
  - 비활성 마스터나 비활성 리소스가 포함된 프로젝트 복사 완료 시, 반환된 `warnings` 목록을 하단 토스트 알림(`notify("info", warning)`)으로 사용자에게 안내한다.
  - `진척률 0%로 초기화` 옵션 선택 시 Leaf 작업 및 Milestone 진척은 0으로 초기화되고 Summary 작업은 계층 규칙에 따라 자동으로 재계산된다.
- **Excel 내보내기 모달 (`ProjectExcelExportButton`)**:
  - 기존 작업 관계 포함/제외 선택에 더하여, "물류 구성 보고서 포함 (공정·설비·시스템·연결 시트)" 체크박스 옵션을 제공한다 (기본 체크).
  - 체크 시 프로젝트에 등록된 물류 데이터가 있을 경우 독립된 `"Logistics"` 시트가 추가되어 공정/설비/시스템/역할/태스크-물류 연결 정보를 포함한다.
  - 보고서에는 "본 시트는 물류 구성 보고용 출력물이며, 전체 프로젝트 무손실 재가져오기(Import) 백업 파일이 아닙니다." 안내를 명시한다.

## Issue #264 새 프로젝트 생성 초안 보존

생성 방식별 폼은 처음 방문할 때 마운트하고 이후 `hidden` panel 안에 유지한다. 빈 프로젝트의 이름·소유자·설명·상태와 템플릿의 선택·검색·이름·소유자·기준일은 같은 페이지에 머무는 동안 각각 보존한다. 숨겨진 폼은 접근성 탐색과 Tab 이동에서 제외한다. 페이지 이탈 이후의 영구 저장은 제공하지 않는다.

생성 요청 중에는 두 방식 탭의 클릭·방향키/Home/End 전환과 중복 제출을 차단한다. 실패 시 비민감 초안과 현재 방식은 유지하며 사용자가 명시적으로 재시도한다. 비밀번호는 storage나 URL에 저장하지 않고 제출 payload 확보 후 폼 메모리에서 지우며, 재시도에는 다시 입력한다. 초기 `?mode=template`과 본문 바로가기 뒤 현재 폼으로 진입하는 동작을 유지하며, 활성 panel의 첫 입력에 focus가 들어오면 tablist의 역방향 탐색도 즉시 복원한다. 템플릿 목록의 오류·선택 UX 개선은 Issue #265에서 별도로 다룬다.

## Issue #195 프로젝트 템플릿 등록·관리 및 템플릿 기반 프로젝트 생성

- **프로젝트 템플릿으로 저장 (`ProjectSaveAsTemplateButton`)**:
  - 프로젝트 상세 화면(Readonly/Edit 공통) 도구줄의 "더보기(More)" 메뉴에 "템플릿으로 저장" 항목을 제공한다.
  - 클릭 시 `WorkspaceDialog` 기반 템플릿 저장 대화상자가 열리며, 원본 프로젝트의 WBS 계층, FS 링크, 캘린더/휴일, 리소스 배정 및 물류 마스터/역할/태스크 연결 정보가 근무일 상대 오프셋(`offsetDays`) 기반의 표준 스냅샷으로 캡처된다.
  - 템플릿 이름(필수, 1~200자)과 설명(선택)을 입력받으며, 확인한 원본 revision과 작업 수가 요약 정보로 표시된다. 현재 DTO와 입력 폼에는 카테고리가 없다.
  - 저장 완료 시 하단 성공 토스트(`notify("info", ...)`)를 띄우고 메뉴 트리거로 focus를 복원한다. 원본 프로젝트 데이터는 변경하지 않으며, 필요한 원본 비밀번호 인증은 기존 unlock 경로로 편집 세션을 발급할 수 있다.

- **템플릿 기반 새 프로젝트 생성 (`/projects/new` 및 `CreateFromTemplateForm`)**:
  - 새 프로젝트 생성 페이지(`/projects/new`) 상단에 "빈 프로젝트 만들기"와 "템플릿에서 만들기" 2개 탭(`NewProjectTabs`)을 제공한다 (`role="tablist"` 및 키보드 화살표 탐색 지원).
  - **템플릿 선택**: 등록된 활성 템플릿 목록을 그리드 카드로 표시하며, 템플릿명/설명 실시간 검색창을 제공한다. 각 카드는 설명, 작업/Milestone 수와 물류 포함 여부를 표시한다. 동일 그룹의 native radio로 클릭·방향키·Space 선택을 지원한다.
  - **시작일 기준 일정 자동 재계산**: 새 프로젝트명, 시작일(`projectStartDate`, 기본 오늘), 소유자, 비밀번호(필수 1~12자)를 입력받는다. 인스턴스화 시 지정 시작일 기준으로 작업들의 일정이 근무일 캘린더에 맞춰 자동 재배치되고, 스케줄링 엔진(`recalculateFinishStartDependencies` + `recalculateHierarchy`)을 통해 FS 종속성 및 상위 Summary 일정을 재계산한다. 진척률은 0%로 초기화된다.
  - **세션 자동 발급 및 즉시 전환**: 인스턴스화 완료 시 생성된 프로젝트에 대한 편집 세션 쿠키가 즉시 발급되어 사용자가 비밀번호를 다시 입력할 필요 없이 곧바로 새 프로젝트 편집 화면으로 이동한다.
  - **데이터 독립성 및 오류 처리**: 템플릿이 삭제되어도 생성된 프로젝트는 보존되며, 원본 프로젝트가 삭제되어도 템플릿은 보존된다. 성공한 빈 배열만 등록된 템플릿 없음으로 표현한다. HTTP·네트워크·잘못된 응답은 오류와 명시적 목록 재시도로 구분한다.
  - **접근성 및 반응형**: 390px, 768px, 1024px, 1440px viewport에서 카드 그리드가 유연하게 재배치되며 가로 overflow가 발생하지 않는다.

## Issue #265 템플릿 선택·검색·오류 복구

검색에는 보이는 label, 일치 수/전체 수와 초기화를 제공한다. 검색 결과 밖에서도 현재 선택 요약을 유지하며, 선택이 필터로 숨겨졌으면 이를 알린다. 검색만으로 선택이나 생성 초안을 변경하지 않는다. 다른 템플릿을 선택할 때 현재 프로젝트 이름이 이전 자동 제안과 같을 경우에만 새 제안으로 바꾸고, 사용자가 수정하거나 비운 이름은 유지한다.

최신 목록을 확인하기 전에는 선택·제출을 차단하며 오래된 비동기 응답을 무시한다. 필드 오류를 `aria-invalid`/`aria-describedby`로 연결하고 validation 실패 시 오류 입력으로 focus를 옮긴다. 일반 입력 수정은 해당 오류만 해제한다. 서버 실패는 별도 alert로 알리고 초안과 재시도 경로를 유지한다. 기존 공통 form/error 스타일과 semantic token을 사용하며 긴 카드·폼이 390px에서도 문서 가로 overflow를 만들지 않도록 한다. #264의 hidden panel·초안·중복 제출·비밀번호 삭제 계약은 계속 적용한다.

## Issue #200 관계 Context Menu에서 관계 종류(FS/SS/FF/SF)·Lag 설정 및 일정 재계산

- **관계선 컨텍스트 메뉴 (`RelationContextMenu`)**:
  - Gantt Chart 영역에서 관계선 SVG(`[data-link-id]`)를 우클릭(`contextmenu`)하면 마우스 커서 위치에 관계 설정 컨텍스트 메뉴가 열린다.
  - 선행 작업명(`from`)과 후행 작업명(`to`)을 안내 라벨로 명확하게 표시한다.
  - **관계 종류 선택**: `FS` (Finish-to-Start, 종료 후 시작), `SS` (Start-to-Start, 시작 후 시작), `FF` (Finish-to-End, 종료 후 종료), `SF` (Start-to-End, 시작 후 종료) 라디오/셀렉트 선택 제공.
  - **Lag(지연/선행) 입력**: 근무일수 단위의 정수(음수 선행 lead, 양수 지연 lag)를 입력할 수 있는 숫자 입력 필드 제공.
  - **동작 및 검증**:
    - 기존 값과 변경사항이 없을 경우 "저장" 버튼이 자동으로 비활성화(disabled)되어 불필요한 서버 호출을 방지한다.
    - 저장 시 `PATCH /api/projects/{publicId}/links/{linkId}`를 호출하여 원자적 일정 재계산 및 뷰 갱신을 수행한다.
    - "관계 삭제" 버튼 클릭 시 기존 DELETE 호출을 통해 관계를 제거한다.
    - Escape 키를 누르거나 메뉴 외부를 클릭하면 변경을 취소하고 메뉴를 닫는다.
  - **SVAR React Gantt 시각화 연동**:
    - 관계선 데이터 변환기(`projectLinksToSvarLinks`)에서 `FS → e2s`, `SS → s2s`, `FF → e2e`, `SF → s2e`로 실시간 매핑하여 차트 상에 연결점이 정확하게 렌더링된다.





## Issue #201 프로젝트 재진입 시 Gantt Grid 접힘/펼침(Summary open/collapsed) 상태 복원

- 프로젝트 단위로 브라우저 `localStorage`(`mastergantt:summary-toggle:<projectPublicId>`)에 접힌 Summary task ID 목록을 v1 스키마로 저장한다.
- 마우스 및 키보드 `open-task` 액션 발생 시 최신 상태를 저장하고, 동일 브라우저 프로필에서 재진입/새로고침 시 Gantt API 초기화 후 1회 복원한다.
- 다른 프로젝트의 상태는 섞이지 않으며 삭제/변환된 stale Summary ID는 로드 시 필터링 후 정규화된 값으로 storage에 다시 기록한다.
- 새 Summary는 기존 기본 상태를 사용하고, localStorage 접근 실패·용량 초과·malformed JSON은 비파괴적으로 무시한다.
- 서버 DB/API/Project revision에는 영향을 주지 않는 client-side UI preference다.
- Fullscreen/필터/일정↔리소스 전환에서는 현재 살아 있는 Gantt interaction state를 persisted preference보다 우선한다.

## Issue #202 Schedule Item Baseline 저장·편집·Grid 표시

- Baseline은 현재 일정과 독립적인 계획 스냅샷이며 Task/Milestone에 start/duration/end를 저장한다.
- Task Editor의 작업 정보 탭에서 Baseline을 현재 일정으로 복사하거나 수정·삭제할 수 있다. Summary는 descendant leaf에서 파생된 값을 읽기 전용으로 표시한다.
- 모든 descendant leaf에 Baseline이 있는 Summary만 complete Baseline을 가지며, partial Summary는 완전한 Baseline으로 표시하지 않는다.
- Grid에는 `기준 시작`, `기준 종료` optional column을 제공하며 기본은 숨김이다.
- Baseline mutation은 기존 edit-session / If-Match / revision / canonical snapshot 계약을 따른다.
- Project Copy는 Baseline을 보존한다.
- **Chart Baseline bar/toggle은 이번 Issue #202 범위에서 분리하여 Issue #253에서 처리한다.** SVAR PRO Baseline 기능을 사용하지 않고 Core 공개 API/state 기반 Alignment POC를 먼저 통과해야 한다.

## Issue #266 관계 편집 안전성

Relation Editor는 공통 native Dialog를 사용해 배경 조작과 focus 이탈을 차단한다. 공통 Dialog는 Tab/Shift+Tab 경계에서 활성·표시된 control 사이를 순환하며 disabled/hidden/inert 요소를 제외한다. 후보의 Enter/Space 선택, 후보만 닫는 Escape, dirty 종료/관계 전환 확인, 대상이 명시된 삭제 확인과 요청 중 닫기·중복 실행 방어를 제공한다. 명시적 닫기 버튼은 후보 popup이 열려 있어도 popup만 닫고 멈추지 않고 닫기/dirty 확인 흐름으로 진입한다. 관계 생성 성공 시 새 관계 방향·후보·검색·Type·Lag 초안을 기본값으로 되돌린다. 기존 부모의 호출 위치 focus 복원과 Gantt 상태를 유지하며 상세 동작은 [관계 편집 계약](TASK_RELATIONS.md#issue-266-관계-편집-dialog의-키보드초안요청-보호)을 따른다. 공통 Dialog 헤더는 긴 제목을 줄바꿈하고 닫기 버튼의 글자는 한 줄로 유지한다.

## Issue #377 Task Editor 관계 탭 → Relation Editor

Task Editor 관계 탭은 정보와 핵심 command를 한 곳에 두고 상세 관계 설정은 기존 Relation Editor로 progressive disclosure한다.

- 편집 가능한 Task/Milestone은 관계 탭 상단의 **관계 추가**와 각 relation row의 **편집 / 삭제**를 사용한다. Readonly와 Summary는 조회 의미를 유지하고 mutation action을 노출하지 않는다.
- 저장하지 않은 Task draft가 있으면 relation command를 disabled하고 사유를 같은 탭에 표시한다. 관계 mutation 전에 Task 초안을 강제로 폐기하거나 자동 저장하지 않는다.
- Relation Editor를 열 때 Task Editor component/draft/active tab/scroll을 보존한다. canonical relation mutation 결과는 imperative sync로 Task Editor base에 반영하되 native Task Editor dialog를 다시 top layer에 등록하지 않는다.
- Relation Editor를 닫으면 실제 호출 버튼으로 focus를 복귀한다. 직접 삭제 confirmation은 keyboard trigger를 기억하고 취소 버튼에 focus를 이동한 뒤 취소 시 trigger로 복원한다.
- 390/768px에서는 relation row action이 자연스럽게 stack/wrap되고 1024/1440px에서는 선행/후행 2열 data-dense 구조를 유지한다. document/dialog horizontal overflow를 허용하지 않는다.

## Issue #203 관계선 더블클릭 Relation Editor 및 관련 아이템 검색·추가·삭제

- **진입 경로 및 인터랙션**:
  - Gantt 타임라인의 관계선(`[data-link-id]`) 더블클릭 시 Relation Editor 다이얼로그 모달 오픈.
  - 관계선 우클릭 Relation Context Menu 상단에 "관계 관리... (Relation Editor)" 버튼을 제공하여 키보드/마우스 우클릭 보조 경로 지원.
- **다이얼로그 구조**:
  1. **선택된 관계 설정**:
     - 선행 작업(Predecessor) 및 후행 작업(Successor) 정보(이름, 일정, 기간) 카드 표시.
     - **Anchor(기준 작업) 선택**: "선행 작업을 기준으로 보기" / "후행 작업을 기준으로 보기" 버튼을 통해 기준 작업 전환.
     - 관계 유형(`FS/SS/FF/SF`) 셀렉트 및 Lag(일 단위) 입력 필드.
     - 수정 시 "수정 저장" 활성화, "관계 삭제" 액션 지원.
  2. **기준 작업의 연결된 관계 목록**:
     - Anchor 기준 선행 작업(Incoming) 및 후행 작업(Outgoing) 목록을 카드 리스트로 표시.
     - 각 항목에서 유형/Lag 확인, 선택(현재 편집 대상으로 전환), 삭제 액션 지원.
  3. **새 관계 추가**:
     - 연결 방향 선택: "후행 작업으로 추가 (기준 → 대상)" / "선행 작업으로 추가 (대상 → 기준)".
     - 검색 자동완성: 프로젝트 내 모든 Leaf Task 및 Milestone을 이름/ID로 실시간 검색 (Summary 작업 및 자기 자신, 이미 연결된 중복 관계는 후보에서 자동 제외).
     - 관계 유형 및 Lag 설정 후 "관계 추가"를 통해 단일 화면에서 신규 의존성 생성.
- **접근성 및 상태 보존**:
  - `Escape` 키 닫기 및 모달 내부 Focus Trap 지원.
  - 모달 열기/닫기/추가/수정/삭제 시 Gantt 차트 인스턴스, 스크롤 위치, Summary 접힘 상태가 초기화되지 않고 유지됨.
  - 읽기 전용(`readonly`) 모드에서는 정보 조회만 가능하며 편집/삭제/추가 폼 비활성화.

## Issue #230 프로젝트 목록 필터 입력 컨트롤 너비 및 날짜 범위 From/To 정렬 개선

- 프로젝트명·소유자·설명·소유자 지정 여부의 조건 선택 `select`는 compact한 9.5rem 폭을 사용하고, text input은 14rem의 content-aware 폭을 사용한다.
- 생성일/최근 변경일의 `range` 조건은 From/To date input을 동일한 9.5rem 폭으로 배치하며, 단일 날짜 조건도 같은 date-control 폭을 사용한다.
- 48rem 이하에서는 프로젝트 정보와 날짜 조건 행을 세로 배치하고, From/To는 동일 폭 2열로 유지한다. 28rem 이하에서는 날짜 입력을 1열로 전환한다.
- global filter label 스타일과 충돌하지 않도록 local selector specificity를 확보하며, 공용 `secondary-button`은 `:global(.secondary-button)`으로 선택한다.
- 기존 Project List 필터 predicate, validation/timezone, Escape focus restore, API/DB/revision 계약은 변경하지 않는다.

## Issue #231 프로젝트 화면 '정보'/'더보기' 팝오버 포커스 이탈 시 자동 닫힘

- **외부 인터랙션 및 포커스 이탈 감지**:
  - 헤더 영역의 '정보' 및 '더보기' disclosure를 controlled state(`infoPopoverOpen`, `actionMenuOpen`)로 관리한다.
  - `document` 레벨의 `pointerdown` 및 `focusin` 이벤트 리스너로 클릭 또는 키보드 `Tab` 이동이 trigger + popup 영역 밖으로 벗어나면 자동으로 닫는다.
  - 팝오버 내부의 버튼, 링크, 입력 요소 사이 포커스 이동은 유지하여 내부 조작 가능성을 보장한다.
  - 모달 다이얼로그(`dialog`, `[role="dialog"]`) 내부 상호작용은 outside interaction으로 처리하지 않는다.
- **상호 배타적 오픈 및 접근성**:
  - '정보'와 '더보기'는 동시에 열리지 않으며, 다른 disclosure를 열면 기존 disclosure를 닫는다.
  - 동일 trigger 클릭의 toggle 동작과 `Escape` 닫기/trigger 포커스 복원 동작을 유지한다.
- **회귀 검증**:
  - Playwright E2E에서 외부 pointer 닫힘, Tab/focus 이탈 닫힘, disclosure 상호 배타, 프로젝트 복사 Dialog 내부 조작 예외를 검증한다.

## Issue #232 프로젝트 설정 다이얼로그 정보 구조·탭·반응형 폼 레이아웃 개선

- **전용 와이드 다이얼로그 및 WAI-ARIA 탭 구조**:
  - `WorkspaceDialog`에 `size="wide"`(최대 60rem 폭) 지원을 추가하여 다른 다이얼로그(38rem)에 영향 없이 설정 다이얼로그의 데스크톱 가용 공간 활용.
  - `ProjectSettingsDialog`를 독립 컴포넌트로 분리하고 WAI-ARIA APG 준수 탭 인터페이스(`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`) 적용.
  - 키보드 `ArrowLeft/ArrowRight` 및 `Home/End` 키를 통한 탭 포커스 이동 지원.
  - 탭 전환 시 각 패널 컴포넌트를 unmount하지 않고 `hidden` 속성으로 제어하여 작업 캘린더 규칙/미리보기, 비밀번호, 설명 등의 초안(draft) 상태 100% 보존.
- **카테고리별 정보 구조(IA) 및 레이아웃**:
  - **기본 정보**: 프로젝트 이름과 상태(compact select)를 2열 그리드로 정렬하고 설명 textarea는 전체 폭으로 배치하여 불필요한 단일 세로 스택을 지양.
  - **작업 캘린더**: 국가 공휴일 규칙 및 휴무일 항목에 2열 그리드와 우측 정렬 액션 행을 적용하여 항목 밀도와 가독성 대폭 향상.
  - **편집·보안**: 비밀번호 변경 폼과 세션 안내 카드 및 편집 모드 종료 액션을 독립 분리하여 안전하고 명확한 세션 관리 지원.
- **반응형 및 안정성 보존**:
  - 390/768px 모바일에서 1열 스택으로 자연스럽게 리플로우되어 가로 overflow 방지.
  - `Escape` 키 닫기 및 닫힘 후 '프로젝트 설정' 트리거 버튼으로의 포커스 복원 보존.
  - Gantt 인스턴스, 트리 접힘 상태, 스크롤 위치 보존 및 API/DB 스키마 불변 유지.

## Issue #233 Project Gantt 정보 밀도

Project Workspace의 일정 화면은 동일 viewport에서 Timeline 가용 면적을 늘리기 위해 다음 기본 geometry를 사용한다.

- 초기 Grid 폭: **480px**
- 작업/외부 ID/시작/기간 column: **180 / 108 / 104 / 56px**
- Day scale cellWidth: **44px**
- Week scale cellWidth: **68px**
- 기간 cell은 canonical working-day duration 숫자만 표시하며 DB/API/Scheduling 의미는 변경하지 않는다.

Grid/Chart resizer와 column resize는 계속 SVAR 공개 API를 사용한다. Day/Week 전환은 현재 mounted Gantt instance와 사용자가 조정한 column 폭을 보존해야 하며, scale 전환 때문에 사용자 resize 상태를 초기값으로 되돌리지 않는다. 390/768/1024/1440px에서 document-level unintended horizontal overflow를 만들지 않고 Gantt 내부 scroll은 기존 계약대로 허용한다.

## Issue #234 리소스 관리 검색 및 그룹 구성원 작업 UX 개선

- **독립 검색 및 상태 관리**:
  - `/resources` 관리 화면에서 리소스 목록, 리소스 그룹 목록, 그룹 구성원 할당 목록 각각에 독립적인 실시간 검색 툴바 추가.
  - 이름(`name`) 및 코드(`code`) 대소문자 무시 substring 일치 지원, 앞뒤 공백 자동 trim, null code 안전 처리.
  - 일치 건수 카운터(`일치 n / 전체 N`, 구성원: `일치 n / 전체 N · 선택 M`)를 통해 검색 결과 현황을 즉시 파악 가능.
  - `Escape` 키 입력 시 검색어 즉시 초기화 지원.
  - 데이터 전체 부재(`등록된 리소스가 없습니다.`)와 검색 결과 부재(`검색 조건과 일치하는 리소스가 없습니다.`) 상태 명확히 분리.
- **그룹 구성원 선택 상태 보존**:
  - 검색어로 일부 리소스가 숨겨지더라도 체크 상태(`selectedMembers`)를 100% 보존.
  - `구성원 저장` 시 검색 필터링 여부와 무관하게 전체 선택된 리소스 ID 목록을 원자적으로 PUT 전송.
- **구성원 액션 푸터 정돈**:
  - `memberFooterActions` 전용 스타일을 적용하여 데스크톱에서 `닫기`(secondary) 좌측, `구성원 저장`(primary) 우측 정렬로 일관되게 배치.
  - 390/768px 모바일에서 자연스러운 flex-wrap 배치로 버튼 겹침 및 가로 overflow 방지.


## Issue #235 Resource 관리 화면

`/resources`는 일반 콘텐츠 페이지보다 높은 정보 밀도가 필요한 관리 workspace다. Issue #452부터 App Shell header와 첫 heading 사이의 compact top spacing을 `/logistics-admin`, `/project-master-admin`과 공통 관리 shell로 적용한다. Project List/Workspace/생성 화면의 별도 `.main-content` geometry 계약은 유지한다.

로그인 후 상단 관리 명령은 `관리자 비밀번호 변경 / 새로고침 / 로그아웃`을 하나의 행으로 그룹화한다. 내부 optimistic concurrency 번호인 `Catalog Revision N`은 화면에 표시하지 않지만 catalog `revision`, `If-Match`, 412 stale reload 계약은 그대로 유지한다.

관리자 비밀번호 변경은 상시 카드가 아니라 `WorkspaceDialog`로 제공한다. Dialog는 Escape/cancel 닫기, trigger focus 복원, 닫을 때 비밀번호 state clear를 보장한다. 비밀번호 정책은 서버와 동일하게 1~12 Unicode code point이며 HTML `maxLength`로 UTF-16 code unit 제한을 추가하지 않는다.

## Issue #260 Project Workspace 필터 영역 밀도와 의미 그룹

일정 Toolbar는 #83/#130/#196의 검색·필터·빠른 보기·Reset·결과 계약을 유지하면서 가용 폭을 우선 활용한다. 1440px 이상은 가능한 한 한 행을 유지하고, 1024px 전후는 최대 두 행의 content-aware grid로 재배치한다. 768px에서는 검색/필터와 빠른 보기/Reset/결과가 불필요하게 전체 폭을 독점하지 않으며, 390px에서만 빠른 보기와 결과 영역을 필요한 만큼 추가 적층한다. Resource Toolbar도 검색+필터와 결과+Reset의 두 의미 행을 사용하고 768px에서 검색 이외 control을 기계적으로 full-width로 만들지 않는다.

Task 고급 필터는 하나의 flat grid 대신 **텍스트 / 일정·수치 / 유형·할당 / 물류** section으로 구분한다. 작업명·설명·External ID의 operator/value, 기간 조건·From·To, 진행률 Min/Max, 기간 Min/Max처럼 함께 해석하는 control은 같은 group에서 읽히도록 배치한다. Resource/Group 대상 picker는 종류·검색·ANY/ALL을 별도 compact grid로 묶고, 공정·설비·시스템 checkbox는 공통 CSS list를 사용해 긴 한국어 이름과 code가 panel 밖으로 밀리지 않게 한다. 기존 inline style은 공통 class로 이동하며 모든 grid child는 intrinsic width로 인한 overlap을 막기 위해 min-width 0 계약을 가진다.

Resource 고급 필터는 종류·상태·Task From/To 계약을 변경하지 않고 1024/768px에서 2열, 390px에서 1열로 reflow한다. 필터 predicate, active count, ancestor Summary context, SVAR `filter-tasks`, canonical Gantt instance, API 재조회 금지, Escape 후 Filter trigger focus 및 Reset 후 search focus는 그대로다. E2E는 390×844·768×900·1024×900·1440×900·1600×900에서 Advanced Panel 열린 상태, 긴 물류 label, direct toolbar child overlap, 모든 input/select의 panel 수평 bounds 및 document-level overflow를 실제 bounding box로 검증한다.

## Issue #261 근무·휴무 날짜 예외

기존 설정 → 작업 캘린더에서 `사용자 날짜 예외`를 편집한다. 항목은 이름·날짜·대상·대상 선택·일 유형을 고유 label과 fieldset으로 묶는다. Resource Group/Resource는 근무일(WORKING)과 휴무일(NON_WORKING)을 선택하고 Project 전체는 휴무일만 제공한다. 근무일 항목을 Project 대상으로 바꾸면 휴무일로 정규화하고 polite 상태로 알린다. 기존 semantic token/system font와 좁은 화면의 한 열 리플로우를 유지한다.

미리보기는 프로젝트 일정 영향과 리소스 날짜 예외 영향을 분리한다. 예외별 `적용됨`/`현재 효과 없음`은 바로 위 계층과 비교한 효과이며 더 구체적인 Resource 예외가 최종 결과를 다시 바꿀 수 있다. 상세에서는 Resource별 상위 상태, 해당 예외 효과, 최종 상태와 적용 출처를 구분한다. 대상 0명인 그룹은 그 사실을 표시하며 NO_EFFECT warning만으로 저장을 차단하지 않는다.

같은 수준의 근무/휴무 충돌은 날짜·대상·규칙·영향 Resource를 식별하는 focus 가능한 오류 요약으로 안내하고 입력으로 이동하는 명령을 제공한다. 동일 초안의 저장은 차단하며 입력 변경 시 충돌과 기존 preview를 무효화한다. PUT 충돌에도 과거 성공 preview를 남기지 않는다. publicId/revision 변경 시 이전 컨텍스트의 충돌 상태를 폐기한다.

저장 후 canonical Calendar와 Project snapshot을 다시 조회하여 서버가 정규화한 날짜 유형을 반영한다. Group/Resource 날짜 예외는 Resource workload만 변경하고 Project Task start/end/duration과 기존 Gantt instance/선택/스크롤을 보존한다. 기존 401/412·초안 보호·늦은 응답 방어 계약은 유지한다. 실제 검증과 잔여 미검증은 [Issue #261 설계·검증 기록](ISSUE_261_RESOURCE_CALENDAR.md)을 따른다.

## Issue #258 — Dependency-aware 편집 결과

Grid 연결 Task의 이름과 Task Editor의 metadata/progress/Baseline 편집을 허용한다. 요청 시작일은 canonical `requestedStart`로 표시하고 적용 start/end는 저장된 값으로 별도 표시한다. 일정 변경은 서버의 전체 graph 계산 결과로 한 번 확정한다. Chart move는 start-only, 왼쪽 resize는 start+근무일 duration, 오른쪽 resize는 duration-only, progress는 progress-only다. inProgress pointer와 내부 canonical 동기화는 mutation을 만들지 않는다.

저장 결과 안내는 요청일→적용일 차이와 변경된 후행 leaf 건수 및 최대 3개 Task 이름/externalId를 표시한다. Manual/리소스 충돌은 초안을 유지하고 원본 canonical 화면을 복구한다. filter-hidden successor도 응답 full snapshot에 포함되며 Gantt instance/filter/scroll/tree/scale/selection 유지 경로를 재사용한다. linked 구조 명령 보호와 readonly/stale/busy 계약은 유지한다. Baseline 복사는 저장된 적용 일정 기준이며 미저장 일정 초안은 먼저 저장하도록 안내한다.


## Issue #300 Grid 작업 행 이동 영속성

Grid에서 행을 놓으면 Context Menu와 같은 보호된 계층 명령으로 parent/sibling order를 저장한다. 드래그 중의 표시 순서는 미확정 상태이며 놓은 이동의 서버 저장이 성공해야 확정된다. 이후 이름·진행률 등 일반 필드를 수정하거나 프로젝트를 다시 열어도 확정된 위치를 유지한다. 저장 중 후속 이름 편집·이동은 잠그고, 실패하거나 revision 충돌이 발생하면 최신 canonical 위치와 오류 안내를 표시한다. 재조회가 성공하면 같은 Gantt/API 인스턴스를 사용한다.

기존 Grid/Chart 배치, Light semantic token, Context Menu·inline 이름 편집·Task Editor 흐름을 재사용하는 interaction 결함 수정이다. 새로운 화면 구조·PRO 기능·Undo/Redo·정렬 정책을 추가하지 않으므로 `DESIGN.md`와 `UI_UX_GUIDELINES.md`의 공통 원칙 변경은 N/A다. 390/768/1024/1440px에서는 기존 내부 Grid scroll과 document overflow 기준을 적용한다. 관련 실제 API 회귀는 `tests/e2e/project-grid-reorder-persistence.spec.ts`에서 DnD→rename→일반 필드 수정→Context Move→reload, 실패/412 복구와 Gantt identity를 검증한다. 로컬 실행 결과와 동일 PR head의 원격 `quality/e2e/docker` 판정은 별도로 기록한다.

## 물류 유형 관리 UX (Issue #280)

전역 navigation의 **물류 관리** → `/logistics-admin`에서 설비 유형과 시스템 유형을 관리한다. 로그인 후 category 전환, 유형 추가, 표시명 수정, 활성/비활성 전환, 사용 건수 확인, 새로고침, 비밀번호 변경, 로그아웃을 제공한다.

Project Workspace의 설비/시스템 추가·수정 select는 active catalog 이름을 표시하고 payload에는 stable code를 저장한다. 기존 row의 현재 type이 inactive이면 해당 값은 `비활성`으로 유지 표시한다. Catalog fetch 실패는 empty state로 처리하지 않으며 저장을 차단하고 재시도를 제공한다.

관리자 비밀번호 변경 dialog는 Escape/닫기/취소 등 모든 닫기 경로에서 새 비밀번호 초안을 즉시 지운다. 서버 logout 요청이 실패하거나 네트워크 오류가 나면 UI는 로컬 관리 화면을 잠그되, 서버 session revoke가 확인되지 않았음을 오류로 명시하여 성공한 logout과 구분한다.


## Issue #315 Gantt Day Header 상세정보

일정 탭의 Day Header는 #314의 숫자-only 밀도를 유지한다. Header cell hover/focus에서 locale 요일을 표시하고 현재 Project Effective Calendar에 이름이 있는 NON_WORKING 날짜에만 휴일명을 추가한다. Tooltip은 Chart layout을 늘리지 않는 overlay이며 viewport 안으로 보정하고 pointer interaction을 가로채지 않는다. 동일 날짜의 복수 이름은 canonical snapshot projection을 사용하며 WORKING override는 휴일명으로 표시하지 않는다. Week view에는 이번 Tooltip을 확대하지 않는다.



## Issue #316 Gantt Week Header 근무일·공휴일 상세정보

일정 탭의 Week Header는 기존 ISO `Wxx`와 68px 폭을 유지한다. Header hover/focus에서 현재 Project Calendar의 실제 7일 근무일 수와 명명된 NON_WORKING 날짜를 progressive disclosure한다. 근무일 수는 월~금 고정값이 아니라 Scheduling calendar의 NON_WORKING/WORKING override를 적용하며, 이름 없는 NON_WORKING은 수치에만 반영한다.

Week Tooltip은 #315 Day Tooltip과 동일한 keyboard/focus, `aria-describedby`, Escape, viewport clamp, resize/scroll 재배치 정책을 사용한다. Day↔Week 전환으로 반대 scale의 target/overlay가 남지 않아야 하며 Project API 재조회, schedule mutation, Gantt/API remount를 발생시키지 않는다. Resource/Resource Group Calendar는 공통 Header 범위에서 제외한다.

## Issue #416 Gantt Week Header 근무 가능 일수 상시 표시

일정 탭의 Week Header는 기존 ISO `Wxx`와 **68px 폭을 유지**하면서, 같은 cell 내부에 현재 Project Calendar 기준 실제 근무 가능 일수를 `N일` secondary text로 상시 표시한다. 이 값은 #316 Tooltip이 사용하는 canonical `workingDays` 결과를 그대로 재사용하며 별도의 월~금/holiday 차감 계산을 만들지 않는다.

Header에는 어느 요일이 근무 가능한지, 공휴일명·비근무 사유를 상시 노출하지 않는다. `Wxx + N일`은 여러 주의 capacity를 빠르게 비교하는 요약이고 상세 원인은 기존 hover/focus Tooltip에서 확인한다. Day↔Week, virtualization, resize/fullscreen에서도 app-owned Week date class lifecycle로 label을 재동기화하되 API 호출, 일정 mutation, Gantt remount, Week cell width 변경을 발생시키지 않는다.

## Issue #289 — 프로젝트 기준정보 UX

`/projects/new` 및 Project 설정의 기본 정보에 사업부·제품·사업장/법인 Select를 추가한다. 세 필드는 선택 사항이며 active catalog만 신규 선택지에 제공한다. catalog 조회 실패는 “선택지 없음”과 구분해 오류/재시도 상태를 표시하고 저장 가능한 정상 빈 목록으로 오인하지 않는다. 기본 필드 validation은 catalog loading 여부와 독립적으로 먼저 제공하며, 유효한 제출은 catalog 확인 전에는 저장하지 않는다.

기존 선택값이 inactive이면 현재값을 “비활성”으로 유지·표시하고 사용자가 다른 active 값 또는 미지정으로 명시적으로 변경할 수 있다. 전역 `/project-master-admin`은 사업부/제품/사업장·법인을 category별로 관리하고 WAI-ARIA tablist/tabpanel, roving tabindex, ArrowLeft/ArrowRight/Home/End 탐색을 제공한다. SVAR Task Editor 내부 모델에는 Project master metadata를 결합하지 않는다.

## Issue #344 — 작업 삭제 실패와 확정 일정 보존

아래 `EMPTY_SUMMARY_NOT_ALLOWED`는 #344 조사 당시 정책과 재현 기록이다. #345 이후 마지막 child 삭제는 성공하고 빈 Summary는 유지된다. 현재 #344 실패 복구 회귀는 유효한 Dependency409/401/412/network를 사용하며 확정 snapshot 보존 계약은 동일하다.

Task C 삭제가 서버에서 성공한 뒤 Summary의 마지막 child 삭제가 `409 EMPTY_SUMMARY_NOT_ALLOWED`로 거부되면, 마지막 child는 유지되고 이미 삭제된 Task C는 Grid/Chart에 다시 나타나지 않아야 한다. 실패 복구의 범위는 현재 요청에서 발생한 미확정 변화다. 빈 Summary를 자동 삭제하거나 일반 Task로 전환하지 않는다.

Workspace는 서버에서 마지막으로 확정된 Project snapshot을 보관한다. Snapshot 적용 시 현재 Project의 `publicId`와 revision을 확인하고, 다른 Project이거나 확정 revision보다 낮은 응답은 적용하지 않는다. 초기 조회와 오류 복구 GET은 `cache: "no-store"`를 사용한다. 과거 #344의 마지막 확정 snapshot 재적용은 #667에서 대체했다. 현재 재조회 실패·오래된 응답은 UNKNOWN 안내와 충돌 쓰기 잠금을 유지하고, 최신 세대의 검증된 서버 snapshot 수용 전에는 과거 snapshot을 Core에 재생하지 않는다. 명시적 앱 최신 조회로 복구하며 삭제 실패를 처리하기 위해 page reload나 Gantt remount를 사용하지 않는다. Summary 접힘·스크롤·scale과 기존 인스턴스를 보존한다. 조회 실패 안내는 원래 mutation 오류와 함께 표시해 `EMPTY_SUMMARY_NOT_ALLOWED` 원인을 가리지 않는다.

`401`은 읽기 전용으로 전환하고 편집 잠금 해제를 안내한다. `412`는 최신 일정을 확인하도록 안내하며, network 실패는 서버 저장 여부를 단정하지 않고 canonical GET 결과를 확인한다. GET이 현재 확정 revision 이상이면 해당 서버 상태를 적용하고, 조회할 수 없으면 마지막 확인 상태를 유지한다. 실패 요청을 자동 재전송하지 않는다. 서버 authorization·Origin·revision 계약과 Task Editor 초안 정책은 기존 계약을 따른다.

성공 삭제의 canonical 동기화는 남아 있는 sibling끼리의 순서를 비교한다. 삭제된 앞쪽 sibling 때문에 index가 줄어든 것을 reorder로 해석하지 않으며, 불필요한 `move-task`로 기존 Summary의 접힘 상태를 바꾸지 않는다.

조사 기준 main `6532edd8418772454b96fdeb895b90c5ab7d3d6d`에서 실제 SQLite/Chromium의 일반 삭제 성공→정상 409→현재 canonical GET 조합을 두 차례 반복했을 때 원증상은 재현되지 않았다. 별도로 복구 GET에 낮은 revision의 삭제 전 snapshot을 주입하면 성공 삭제 Task가 다시 표시되는 결함은 재현됐다. 따라서 이 변경은 오래된 응답의 무조건 적용과 복구 GET 실패 시 remount 경로를 보완하며, 정상 409가 반드시 오래된 응답을 생성한다고 단정하지 않는다. 검증 상세와 상태는 [TEST_PLAN](TEST_PLAN.md#issue-344--작업-삭제-실패-복구-회귀)을 따른다.

## Issue #332 — 프로젝트 기준정보 관리자 정보 계층 및 상태 필터

전역 `/project-master-admin`은 Project edit 화면과 분리된 글로벌 기준정보 관리자라는 점을 화면 구조에서도 명확하게 표현한다.

- 인증 전에는 관리자 인증 제목·설명·비밀번호·로그인 액션을 하나의 section으로 묶고 일반 기준정보 입력과 혼동되지 않도록 divider/surface 차이를 사용한다.
- 인증 후에는 현재 관리자 인증 상태와 비밀번호 변경·새로고침·로그아웃 액션을 별도 section으로 유지하고, 그 아래에 프로젝트 기준정보 관리 section을 둔다.
- 사업부/제품/사업장·법인 category는 기존 WAI-ARIA `tablist`/`tabpanel`, roving tabindex, ArrowLeft/ArrowRight/Home/End 계약을 유지한다.
- category panel 안에서 **항목 추가**와 **목록**을 hairline divider와 heading hierarchy로 구분한다. 목록은 이름/코드/정렬/상태·사용/작업 column header가 있는 semantic table을 사용한다.
- 목록 상태 필터는 `전체 / 활성 / 비활성` 3개 button group이며 기본값은 전체다. 필터는 이미 조회한 catalog snapshot에만 적용하는 client-side view state이고 catalog mutation이나 revision 증가를 발생시키지 않는다.
- 상태 필터는 category를 바꾸어도 유지한다. 필터 결과가 0건이면 현재 선택 상태에 맞는 empty state를 표시한다.
- 좁은 화면에서는 document 자체를 넓히지 않고 목록 table wrapper 안에서만 수평 scroll을 허용한다. 390/768/1024/1440px에서 category/filter/action control은 접근 가능해야 한다.
- Project Master 관리자 session, Origin, login rate-limit, bootstrap credential, `If-Match` revision, CRUD 및 inactive 참조 보존 계약은 기존 동작을 유지한다.

## Issue #343 Project List 사업부·제품·법인/사업장 표시 계약

Project List는 #289의 canonical `ProjectListItemDto.businessUnit/product/siteEntity`를 그대로 사용해 **사업부 / 제품 / 법인·사업장**을 독립 table column으로 표시한다. 별도 catalog fetch나 row별 조회를 추가하지 않으며 raw id/code가 아닌 catalog `name`을 사용자 표시값으로 사용한다.

값이 없으면 기존 nullable metadata와 같은 `미지정`을 표시한다. 기존 Project가 inactive catalog를 참조하더라도 값을 숨기지 않고 표시명 뒤에 `(비활성)`을 붙여 색상에 의존하지 않는 의미를 제공한다. 긴 기준정보명은 row 높이를 늘리지 않는 한 줄 ellipsis로 제한하되 동일 span의 `title`에서 전체 값을 확인할 수 있어야 한다.

프로젝트명 primary Link, 상태 select, owner/description/date, More Row Action과 native `table/thead/th/tbody/td` semantics는 유지한다. 1440px/wide에서는 가용 폭 안에서 세 분류 column을 직접 비교할 수 있도록 하고, 1024px 이하에서는 column을 숨기지 않고 기존 table wrapper 내부 horizontal scroll을 사용한다. document-level unintended horizontal overflow는 만들지 않는다.

이번 변경은 표시 전용이며 사업부/제품/법인·사업장 검색·필터·정렬, API/DB/Scheduling/SVAR Gantt 계약을 추가하지 않는다.

## Issue #403 — Project List 날짜 열 및 Column Budget 계약

Project List의 생성/최근 변경 열은 동일한 metadata column policy를 사용한다.

- 생성/최근 변경 값은 locale/timezone 기반 실제 날짜·시간 문자열이 서로 또는 작업 열을 침범하지 않아야 한다.
- 날짜·상태·작업처럼 최소 폭이 필요한 metadata 열과 프로젝트명·설명 같은 flexible 열의 우선순위를 구분한다.
- Project List에 새 열을 추가하거나 label/format을 변경할 때는 전체 column budget을 다시 계산한다. 기존 percentage width의 단순 유지로 완료 처리하지 않는다.
- viewport가 부족하면 `tableWrap` 내부 horizontal scroll을 허용하되 document-level unintended horizontal overflow는 만들지 않는다.
- header/body alignment, 긴 사업부·제품·법인/사업장·소유자·설명, 생성/최근 변경 datetime, Row Action을 같은 fixture에서 검증한다.
- 390/768/1024/1440/wide desktop 실제 browser evidence와 sibling cell geometry를 확인한다.

세부 공통 기준은 `DESIGN.md`의 Data Table Column Sizing과 `docs/UI_UX_GUIDELINES.md`의 Data-dense Table Column / Geometry 검토 기준을 따른다.


## Issue #303 — 완료 작업 Grid 표시

Task/Milestone의 canonical status가 completed이면 Grid 작업명 텍스트에 취소선을 표시하고 완료 해제 시 같은 Gantt instance에서 즉시 제거한다. Summary는 derived progress가 정확히 100일 때 같은 완료 표시를 사용한다. 완료 표시는 색상에만 의존하지 않으며 tree toggle, indentation, selection, inline-name edit/focus hit area를 변경하지 않는다.

Task Editor는 기존 desktop의 작업명/진행률 2열 배치를 유지하면서 상태 Select를 진행률 보조 영역에 결합한다. 390/768px에서는 status/progress를 자연스럽게 stack하여 overflow를 만들지 않는다. #399 scope tab 전환과 fullscreen/search/filter/scroll/tree/column 상태도 이 표시 때문에 초기화하지 않는다.

## Issue #335 관계 연결 작업의 sibling reorder

Dependency가 연결된 Task/Milestone도 현재 parent 안에서 순서만 바꾸는 Context Menu `Move Up/Down`과 Grid `before/after` DnD를 사용할 수 있다. linked descendant를 가진 Summary/subtree도 같은 규칙을 사용한다. 관계가 있다는 사실 자체를 reorder 비활성 조건으로 쓰지 않는다.

성공 시 서버 canonical snapshot이 siblingOrder와 Project revision을 확정하며 Link, 일정, #303 status/progress 필드는 그대로 유지한다. Grid/Chart row와 relation line은 같은 Gantt instance에서 새 행 위치를 따라 다시 렌더링하고 reload 후에도 순서와 관계를 함께 유지한다. #399 Workspace WBS 범위 탭/scoped guard, readonly, mutation pending, stale/401/412/network 실패 복구는 기존 계약을 유지한다.

상위 `Move` submenu는 기존 #116의 keyboard/geometry 계약을 유지한다. unlinked boundary Task처럼 하위 방향 명령이 모두 비활성인 경우에도 기존 UX대로 submenu를 열 수 있고, linked Task는 Move Up/Down 중 실제 가능한 방향이 있으면 상위 메뉴를 활성화한다. 다른 parent로 들어가는 Grid `child`/cross-parent before/after, Indent/Outdent, Cut/Paste, Delete, Convert는 기존 Dependency 보호를 유지한다.

## Issue #370 — Grid 시작일 Date Picker

Grid의 `projectStart` 열은 계속 서버 확정 effective `start`를 표시한다. 편집 가능한 leaf Task/Milestone에서는 셀 single click과 Enter/Space가 masterGantt 소유의 compact `input[type=date]` Picker를 셀 인접 overlay로 연다. Picker 초기값은 사용자가 현재 Grid에서 보고 있는 effective start이며, 날짜를 실제 선택했을 때만 그 calendar date를 새 requested start로 서버에 제출한다. 비근무일을 선택한 Auto Task는 서버가 다음 유효 근무일 또는 dependency lower bound로 이동시킬 수 있고 기존 schedule-adjustment 안내를 사용한다.

SVAR 2.7.3의 공개 inline `datepicker`를 우선 검증했으나 현재 `projectStart`는 실제 row field가 아니라 getter 기반 display-only 열이어서 설치 버전 Gantt Grid에서 editor가 생성되지 않았다. 따라서 Issue 요구에 정의한 fallback을 사용하며 Core row에 임시 `projectStart`를 저장하지 않는다. 기존 Task command gateway와 revision으로 start-only PATCH를 수행한 뒤 canonical snapshot으로 Grid/Chart를 in-place 동기화한다. Summary/readonly/saving에서는 Picker를 열지 않는다. Escape는 저장 없이 닫고 원래 셀로 focus를 복원하며, 실패 시 scroll/tree/column/scale/selection과 마지막 canonical 일정은 유지한다. Task Editor의 요청 시작일 편집과 의미는 같지만 Grid quick edit은 기간·종료일을 직접 편집하지 않는다.

### Issue #299 — Chart bar 수직 Drag & Drop

Chart의 Task/Summary/Milestone bar를 위·아래로 drag해 같은 parent의 visible sibling 앞/뒤로 순서를 바꾼다. gesture는 dead-zone 뒤 한 축으로 lock되며 vertical로 확정되면 기존 좌우 일정 이동/resize를 같은 gesture에서 실행하지 않는다. target bar 위/아래 drop indicator와 긴 프로젝트 edge-scroll을 제공한다.

검색·필터·접힘으로 보이지 않는 bar와 다른 hierarchy level은 drop 기준으로 사용하지 않는다. #335 linked same-parent reorder는 허용하며 #399/#407 subtree scope를 벗어난 command는 실행하지 않는다. 성공 뒤 Grid/Chart/reload는 canonical siblingOrder와 같은 순서를 유지한다.

## Issue #412 — Resource Catalog 전역 역할 관리

`/resources`의 Resource 영역은 이름/코드/개발자 등급과 별도로 **전역 역할** checkbox group을 제공한다. 생성과 기존 Resource 편집 모두 `PI`, `개발자`, `설비 담당`을 복수 선택할 수 있고 역할이 없으면 전역 역할 열에 `없음`을 표시한다. #453부터 checkbox는 생성/프로필 dialog에서 제공하며 프로필 변경은 명시 저장한다.

개발자 등급과 전역 역할은 서로 다른 의미다. 역할 checkbox 조작으로 등급 select가 자동 변경되지 않으며 반대도 동일하다. Resource Group 구성원 선택 화면은 각 Resource 역할을 참고 텍스트로 보여 주지만 역할에 따라 구성원을 자동 추가/제거하지 않는다.

각 checkbox는 Resource명+역할의 accessible name을 갖고 native keyboard 동작을 사용한다. 저장 중에는 기존 catalog mutation lock을 공유하며 성공/401/412/오류 복구는 기존 Resource Catalog UX를 재사용한다. 390/768/1024/1440px에서는 역할 control이 내부에서 wrap되며 document-level horizontal overflow를 만들지 않아야 한다.

SVAR PRO Resource management는 사용하지 않으며 이 화면은 app-level master data 관리자 화면으로 유지한다. 상세 설계는 [ISSUE_412_RESOURCE_ROLES.md](ISSUE_412_RESOURCE_ROLES.md)를 참조한다.

## Issue #426 — Resource Catalog 역할 UI geometry 정돈

#426의 Identity/Profile/상태·삭제 경계와 footer 보호는 유지한다. #453부터 동시 두 pane·inline 생성/프로필 편집은 아래 독립 탭·표·dialog 계약으로 대체한다. 과거 Resource pane > Group pane 비율/vertical stack은 새 화면의 인수 기준이 아니다.

Resource Group 구성원 footer는 `닫기` secondary를 좌측, `구성원 저장` primary를 우측에 둔다. 두 버튼은 동일한 control 높이/baseline을 유지하며 좁은 화면에서 wrap되더라도 DOM/keyboard 의미 순서와 document overflow 부재를 보존한다.

이 변경은 Resource Catalog의 관리자 session, Origin, strong `If-Match`, revision/412 stale recovery, 삭제 usage guard, Group membership, 역할 PATCH 실패 시 draft 보존 계약을 변경하지 않는다. #288의 개발자 등급 읽기 표시와 #412의 역할 요약 표시 계약도 유지한다.

## Issue #414/#485 — Global Role 공수 및 개발 견적

Resource tab의 기존 Group → Resource → Task hierarchy를 유지하면서 역할 기반 분석을 같은 full-width workspace 안에 확장한다.

상단은 전체 계획 공수·공수 미설정·과투입과 PI/개발자/설비 담당/Global Role 미지정 subtotal을 flat summary로 제공한다. 고급 필터에는 Global Role과 개발자 등급을 추가하며 `개발 견적` preset은 Resource + Global Role=DEVELOPER 조건을 한 번에 적용한다. 필터는 서버 집계를 다시 요청하지 않고 현재 성공 snapshot의 drill-down 표시 범위만 변경한다.

Global Role/기간/등급 필터가 적용되면 Group/Resource row의 표시 subtotal은 현재 보이는 Task만 합산한다. 반대로 상단 Project 전체 및 역할 subtotal은 필터와 무관한 서버 권위 값이다. 개발자 row에는 등급을 표시하고 Task detail에는 Global Role 집합, canonical 상태/진행률/일정, allocation 기간/%, 계획 M/D·M/M을 함께 표시한다. 지연은 Project timezone 기준 `미완료 && end < 기준일`이다.

기존 independent workload/assigned-target query, stale 결과 보존, source별 retry, M/M 미설정 비활성화, Resource tab 내부 table horizontal scroll, 390/768/1024/1440 responsive, 일정↔리소스 탭 전환 시 Gantt mount/state 보존 계약을 유지한다.


## Issue #452 — 공통 관리자 shell·인증 presentation과 action 간격

`/resources`, `/logistics-admin`, `/project-master-admin`은 동일 관리 page shell을 사용한다. 로그인 전후 heading 시작점과 gutter는 동일하며, description의 자연 줄 수를 고정 높이로 숨기지 않는다. 공통 compact top padding은 1.25rem, bottom은 2.5rem이다. Page 최대 폭은 100rem, 좌우 gutter는 24px(640px 이하 16px), heading은 24px, heading→content gap은 16px이다. 인증 panel만 최대 32.5rem으로 제한하고 기존 관리 목록/작업 영역의 별도 폭은 유지한다.

공통 인증 presentation은 padding 1rem, gap 0.75rem과 제목·권한 설명·visible password label·입력·제출·오류/상태를 제공한다. desktop input/submit은 40px 높이와 bottom alignment를 공유하고, 540px 이하에서는 입력 다음 제출 순서로 쌓는다. 입력은 reset 이후에도 border/background/padding/font/focus/disabled가 식별 가능하며 고유 오류 ID와 연결된다.

물류 관리자 만료 재인증은 로그인 입력이 mount된 뒤 focus를 복원하도록 타이밍을 보정한다. 기존 인증·권한 정책 자체는 바꾸지 않는다.

인증 logic은 각각의 feature에 남는다. Resource/Logistics/Project Master session·비밀번호·API 및 Project edit permission은 서로 교차 승인하지 않는다. Enter/중복 제출 방지/401·403·429/만료 후 재인증/민감 입력 삭제/기존 focus 정책, #268 일반 초안·복구 및 #280/#332 dialog·CRUD·revision 계약을 보존한다.

Secondary button은 기본 외부 margin 0이며 간격은 부모 toolbar/form/footer/독립 CTA가 소유한다. `.text-link`의 기존 간격, KPI의 `margin-top:auto` 및 Task Editor 44px hit-area는 유지한다. 세부 Resource 탭/row·물류 표·기준정보 표 재설계는 #453–#457 후속 범위다. [실행 계획](exec-plans/active/ISSUE_452.md)과 [테스트 계획](TEST_PLAN.md)의 실제 증거를 함께 확인한다.


## Issue #461 양쪽 Editor의 Milestone 관리

Task/Summary 작업 정보의 단일 Milestone 검색과 Milestone의 두 번째 소속 작업 N 탭은 같은 canonical Membership을 관리한다. #519부터 이 Task/Summary picker 후보는 이름·날짜·상태만 표시하고 외부 ID 및 작업 ID는 표시하지 않는다. 검색은 이름/externalId/taskId를 trim·대소문자 무관으로 계속 지원하며 중복 이름의 선택 값과 React key는 canonical taskId다. Relation Editor, Grid Milestone 필터, Dashboard, Milestone 소속 작업 표는 변경하지 않는다. Summary 기본값과 자손 override를 구분하고 해제는 상속 복귀다. Milestone 후보는 Task/Summary이며 현재 단계 조회와 전체/타 단계 후보 검색을 구분한다. 변경은 검색이나 선택 시 저장하지 않고 기본 한 PATCH 또는 소속 batch 한 POST로 명시 저장한다.

기본·소속·Resource·Logistics의 별도 초안은 탭 전환에 남고 교차 mutation을 잠근다. 연결 작업 열기/일정에서 보기와 닫기/최신 조회에는 전체 미저장 초안의 명시 폐기 확인이 필요하다. 성공은 full canonical tasks/links/revision을 기존 Workspace와 열린 Editor에 반영하며 Gantt를 remount하지 않는다. 오류/401/412/network에서 초안을 자동 폐기하거나 재전송하지 않는다. 완료·재개는 상태 명시 저장이며 구조 변경과 묶지 않는다.

고정 Header/Tab/Footer와 단일 active body scroll을 유지한다. 탭은 한 행 내부 horizontal scroll과 동적 keyboard navigation, 소속 표는 이름/WBS300+유형88+현재 단계180+방식/출처180+상태100+명령112=960px 내부 scroll을 사용한다. 390/768/1024/1440/1920px 실제 Chromium 측정과 캡처는 `output/playwright/issue-461/`에 생성하며 원격 E2E의 같은 fixture로 검증한다. 최종 수동 UX/실기기/스크린리더와 PR quality/e2e/docker는 별도 상태다.


## Issue #453 — 리소스 관리 독립 탭과 명시 프로필 저장

기본 `리소스 N`과 `리소스 그룹 N`은 동일 카탈로그의 독립 tabpanel이다. 두 panel은 mounted 상태로 유지하고 비활성 panel은 `hidden`으로 접근성과 focus에서 제외한다. ArrowLeft/Right, Home/End로 탭을 활성화하고 focus를 탭에 유지한다. 다음 Tab은 활성 검색으로 이동하며 Up/Down을 가로채지 않는다. 탭 전환은 GET/mutation을 수행하지 않고 각 검색·상태 조건·표 scroll·구성원 선택과 검색을 보존한다.

리소스 표는 이름/코드 240px 이상, 역할 badge 200px, 등급 112px, 상태/사용 176px, 작업 248px의 최소 976px budget을 갖는다. 그룹 표는 이름/코드 240px 이상, 구성원 수 104px, 상태/사용 176px, 작업 280px의 최소 800px budget이다. fixed 열은 padding을 포함하며 identity만 남는 폭을 사용한다. 긴 한국어/영문 값은 wrap하고 전체 이름을 title과 accessible name으로 제공한다. 좁은 화면의 가로 scroll은 각 표 wrapper가 소유하며 활성 panel은 #452 shell의 가용 작업 폭을 사용한다. 1920px viewport 전체 폭을 작업 폭으로 간주하지 않는다. 검색·전체/활성/비활성·일치 건수·추가 버튼은 toolbar에서 reflow한다.

목록은 표시 중심이며 생성은 compact dialog, 기존 리소스 프로필은 한 dialog에서 등급과 전역 역할을 함께 편집한다. 입력 변경으로 PATCH하지 않고 `프로필 저장` 한 번이 `developerGrade`와 ordered `roles`를 포함하는 기존 PATCH를 원자적으로 호출한다. 역할과 등급, 그룹 구성원의 의미는 독립적이다. 생성 이름 200자·코드 64자 한도는 유지하며 profile에 이름/코드 편집을 추가하지 않는다. 모달은 native WorkspaceDialog를 재사용하며 내부 revision 번호를 표시하지 않는다. 최신 목록 기준 저장 안내로 사용자 맥락을 제공하고 actual If-Match/revision 검증은 유지한다. 생성은 이름, profile은 등급, 폐기 확인은 `계속 편집`에 표시 후 focus를 둔다.

Dirty 생성/profile 취소·닫기·Escape는 `계속 편집 / 초안 폐기` 확인을 거친다. 취소는 원래 control, 폐기는 호출 버튼으로 focus를 복원한다. Group 구성원 section은 그룹 탭 안 목록 아래에 하나만 표시한다. 탭 이동은 초안을 유지하고 다른 그룹 선택 또는 구성원 닫기는 dirty 확인을 거친다. 검색에서 사라진 선택은 보존하며 전체 선택 ID를 PUT한다. 최신 조회에서 그룹이나 선택 Resource가 사라져도 초안을 남기고 이유를 표시하며 부분 PUT를 차단한다. Footer는 닫기 좌측·구성원 저장 우측·동일 높이/중앙 정렬을 유지한다.

두 inline 생성 폼을 동시에 채우던 기존 회귀는 modal 배경 접근 금지 정책에 맞게 이관한다. 실패한 생성 초안·수동 재시도·성공한 저장 단위만 정리는 계속 검증하며 다른 단위 초안 보존은 선행 Group 구성원 초안과 생성 실패/성공을 교차한다. 열린 모달의 `최신 목록 조회`는 기존 GET을 명시 실행하며 초안을 덮어쓰거나 mutation을 자동 재시도하지 않는다.

Pending에서 disabled control 때문에 focus가 body로 빠지지 않도록 해당 열린 native dialog에 focus를 두고, owned panel의 Escape capture로 반복 닫기 요청을 차단한다. Tab/ShiftTab은 dialog 안에 유지한다. Pending은 기존 동기 ref와 표시 disabled를 공유하여 이중 submit·입력·모달 닫기/Escape를 잠근다. 401은 모든 비밀번호를 지우고 로그인 focus로 전환하며 비민감 초안을 memory에 보존한다. 인증 전에는 초안 모달이 로그인 focus를 가리지 않는다. 재로그인 후 최신 카탈로그를 조회하고 `보존한 초안 계속 편집`으로 명시 재진입한다. 412는 기존 최신 GET과 strong If-Match 계약을 유지하며 최신 저장 값과 보존 초안을 검토한 후 수동 저장한다. network/5xx/불명 응답은 저장 완료로 취급하지 않고 mutation을 잠가 명시 최신 조회로 복구한다. 403은 성공 표시 없이 초안을 보존한다.

Issue #486부터 재로그인 후 suspended dirty Resource/Group/Profile 초안이 있는 상태에서 다른 `리소스 추가`/`그룹 추가`/`프로필 편집` trigger를 눌러도 기존 editor를 묵시적으로 재개하지 않는다. `보존한 초안 확인`에서 `초안 유지`를 선택하면 suspended draft와 trigger focus를 그대로 보존하고, 기존 초안의 직접 재개는 계속 `보존한 초안 계속 편집`만 담당한다. `초안 폐기 후 …`를 선택하면 기존 editor draft만 초기화하고 사용자가 실제로 누른 editor kind/resource를 연다. 이 분기는 401/session/revision/pending/keyboard 계약을 바꾸지 않는다.

명시 로그아웃은 성공 또는 서버 확인 실패 모두 관리 화면을 잠근다. 기존 catalog·선택 Group·선택 members·비밀번호 초기화 범위를 유지하며 일반 생성 입력/검색까지 임의 초기화하지 않는다. 삭제는 서버 `deletable === true`일 때만 허용하며 사용 중·사용 여부 미확인을 구분한다. 409/412 삭제 재검증, 취소 호출 버튼 focus·삭제 후 검색 focus 계약은 유지한다. API/DB/auth/domain/공유 dialog primitive 변경은 없다.

## Issue #454 물류 유형 native table 밀도·열·dialog

설비/시스템 유형의 기존 버튼 그룹·공유 상태 필터·inline 추가 폼은 #330 계약을 유지한다. 이름 수정은 stable code를 바꾸지 않는 name-only PATCH이고 활성 변경은 active-only PATCH다. 기존 사용 건수와 프로젝트의 비활성 유형 참조 정책은 서버 계약을 그대로 따른다.

목록은 최소824px native table이다. 표시명은 최소240px에서 남는 폭을 받고, 코드160px·상태88px·사용 건수104px·작업232px은 고정 예산을 사용한다. 긴 한글/영문 표시명과 최대64자 코드는 셀 안에서 줄바꿈하며 전체 값을 숨기지 않는다. 사용 건수는 header/body 우측 및 tabular numeric 정렬이다. 두 row action은40px control과8px gap으로 같은 줄에 두고, td 위아래3px padding을 사용한다. 실제 짧은 AGV/agv 및 MCS/mcs 행은5폭 모두47px이며 긴 값은 필요한 만큼 행 높이가 증가한다. 강제 row height/max-height로 자르지 않는다.

390/768px에서 wrapper만 가로 scroll을 소유하고 문서 폭은 viewport를 넘지 않는다. 1024/1440/1920px에서도 #452 shell 가용 폭을 기준으로 표시명이 확장된다. 부분적으로 보이는 버튼에 native Tab focus가 머물 때는 이 목록 wrapper의 focus capture가 필요한 가로 delta만 적용해 focused control과6px outline 공간을 보인다. 문서/세로 위치나 keyboard 순서를 변경하지 않고 이미 충분히 보이는 pointer control은 가로 이동하지 않는다.

이름 수정과 관리자 비밀번호 dialog의 취소/저장·변경은 같은40px control, 우측 정렬과8px gap을 사용한다. 초기 focus는 이름 또는 새 비밀번호이고 비pending Escape/취소는 호출 버튼으로 복귀한다. 비밀번호 닫기·변경 완료·401에는 password draft를 지운다. 동기 중복 제출은 pending ref로 요청1개만 보내며 pending 입력/취소/닫기 잠금과 실행 handler가 일치한다. 모든 control이 disabled인 동안 열린 dialog에 focus를 유지하고 반복 Escape의 native 닫힘을 owned capture에서 차단한다. 공유 WorkspaceDialog는 수정하지 않는다.

412는 최신 GET 성공일 때 stale 안내를 표시하고 입력을 보존한 수동 저장만 허용한다. 최신 GET이 실패하거나401이면 그 조회/인증 원인을 stale 안내로 덮지 않는다. 열린 이름 dialog의 조회 오류에는 기존 GET을 명시 실행하는 `최신 목록 조회`를 보여주며 정상 상태에는 간단한 기존 footer를 유지한다. network·알 수 없는 canonical 응답은 성공/초안 초기화로 처리하지 않고 최신 조회 전 변경을 잠근다. 401은 보호 화면을 잠그고 비밀번호를 비운 후 로그인 focus로 복귀한다. 새로운 dirty 확인 흐름이나 자동 mutation retry는 추가하지 않는다.

#452가 이미 action margin0을 적용했으므로 역사적 분리 CSS의77.78125→53.78125/24px 제거를 이번 개선 수치로 사용하지 않는다. 동일 긴 code dataset의 before 짧은 행은 자동 열 배분과 작업 열 wrap 때문에390/768에서224.96875px,1024에서140.96875px,1440/1920에서100.96875px였다. after는 같은 dataset에서47px이다. 자세한 실측·실행 실패와 검증 경계는 TEST_PLAN의 #454 절을 따른다.

## Issue #455 — 프로젝트 기준정보 입력과 행 밀도

#332의 인증/관리/생성/목록 section, 범주 roving tab 및 상태 필터 계약을 유지하면서 중복된 제목을 줄인다. 인증 상태는 `관리자 인증됨`, 관리 영역은 `항목 관리`로 표시하고 생성 제목과 이름/코드/정렬 label은 현재 범주를 명시한다. 범주를 바꾸면 공통 생성 입력 값은 유지되며 현재 선택 범주가 제출 대상이다. 별도 범주별 생성 초안이나 확인 단계는 추가하지 않는다.

이름/코드/정렬 입력은 로컬 1px 테두리·불투명 표면·8px 내부 여백·14px/20px 글꼴·40px 최소 높이를 사용한다. focus outline, disabled 표면과 실제 필드 오류 테두리를 구분한다. 일반 서버 오류는 alert이며 정상 필드나 사용 중인 disabled code에 오류 상태를 붙이지 않는다. 사용 중인 code에는 보이는 변경 불가 이유를 `aria-describedby`로 연결한다. 이름 200자/code 64자/정렬 0~1000000의 기존 한도를 유지하며 긴 값은 single-line input의 전체 accessible value, 이름 title 및 native caret/내부 text scroll로 접근한다.

목록은 native table이며 최소 960px budget은 이름 최소 240px + code 192px + 정렬 120px + 상태/사용 216px + 작업 192px이다. 넓은 작업면의 추가 폭은 이름에 사용한다. 입력/작업 버튼은 40px, cell 상하 padding은 3px이며 짧은 행 목표는 divider를 포함한 47px이다. 행 높이를 고정하거나 상태 의미를 잘라내지 않는다. 폭이 부족하면 표 자체의 수평 scroll을 사용한다. 실제 Tab/pointer focus에서 필요한 수평 delta만 보정해 표 owner 안에 focus 외곽선 여유를 확보하며 문서/세로 scroll은 직접 변경하지 않는다.

범주/상태 필터만 바꾸는 동작은 GET/mutation/revision 변경 없이 행 초안과 공통 생성 입력을 유지한다. 반면 기존 `applyCatalog`는 저장·활성 상태 변경·새로고침·412 후 GET 성공 시 모든 행 초안을 canonical 값으로 다시 만든다. 다른 미저장 행을 덮는 이 기존 위험은 Manager 결정으로 이번 범위에서 DEFER이며 초안 merge/확인 dialog는 추가하지 않는다. 화면에 한 항목씩 저장하고 최신 목록 조회 시 미저장 입력이 바뀐다는 안내를 제공한다.

생성/행 저장/password 저장은 동기 pending guard로 중복 요청을 막는다. 비밀번호 dialog는 새 비밀번호 초기 focus, Escape/취소의 입력 정리와 trigger 복원, pending 중 반복 Escape/닫기 잠금을 제공한다. 412 후 최신 GET 실패나 401 원인을 stale 안내로 덮지 않으며 자동 mutation 재시도는 하지 않는다. 서버 session/Origin/If-Match/안정 code 및 inactive 참조 정책은 변경하지 않는다.

## Issue #462 Milestone 조회와 Grid 진입

일정 toolbar의 Milestone 조건(전체/미지정/특정 Milestone)은 유형 빠른 보기와 독립적으로 유지한다. 기존 검색·기간·리소스·물류·WBS scope 조건과 AND로 조합하고 scope별 TaskFilterState Map에 함께 보존한다. 후보는 이름/외부 ID/작업 ID를 trim·case-insensitive 검색하며 canonical start, externalId, taskId 순으로 안정 정렬한다. 요청일은 상세 metadata이며 정렬이나 WBS 저장의 기준이 아니다. Milestone 조건 해제는 나머지 조건을 보존하고 전체 초기화는 모두 비운다.

특정 단계의 진짜 matching은 그 Milestone과 effective 일반 Task다. Summary는 필요한 ancestor/설정 context이며 matchCount/matchingTaskIds와 고유 일반 Task 수에서 제외한다. 빈 Summary의 단계 기본값 context는 types를 제외한 다른 조건을 통과해야 하며 scope 밖 행을 끌어오지 않는다. 미지정은 effective target이 없는 일반 Task이며 상속 Task는 포함하지 않는다. 전체 canonical hierarchy로 projection을 계산하고 가시성만 공개 filter-tasks로 적용한다. open:false는 사용자가 접은 tree 상태를 보존한다.

Milestone 열은 기본 숨김·180px로 기존 열 메뉴에서 선택한다. 기본 최소 budget 433px, 단계 포함 613px, 전체 선택 열 포함 929px이며 작업명 최소 180px와 owned horizontal scroll을 유지한다. 공개 set-columns는 기존 조절 width/flex를 보존한다. 일반 Task/Summary 셀은 effective 이름·직접/상속을 표시하고 focus 가능한 동일 Editor 진입 버튼의 설명/상세에서 전체 이름·외부 ID·작업 ID·상속 출처를 확인한다. Milestone 자신의 행은 소속으로 표시하지 않는다.

Context Menu Milestone 연결…은 #461 기본 작업 탭, 소속 작업 관리…은 같은 Editor의 Milestone 소속 탭을 연다. readonly/완료 상태도 조회할 수 있고 pending은 셀·메뉴 표시와 실제 handler 모두 차단한다. 진입은 mutation하지 않으며 Escape/닫기 후 기존 행 focus로 돌아간다. 필터·열 전환은 Project GET/mutation/revision 증가/remount를 만들지 않는다. URL launcher의 DOM observer는 각 Gantt frame에 공급된 full canonical URL Map을 decoration할 뿐 Project GET을 수행하지 않는다. frame cleanup은 이전 URL을 제거하고 다른 프로젝트 데이터와 격리한다. 초기 조회/명시 refresh·retry와 cross-tab canonical catch-up, 서버 authorization은 기존 계약을 유지한다.

특정 M + Milestone-only는 M 자체와 해당 행을 표시하기 위한 scope 내 hierarchy ancestors만 표시한다. Membership 설정용 Summary context/빈 Summary는 추가하지 않는다. 전체/Task-only에서는 설정 context를 유지하며 match/count와 구분한다.

Milestone 열 표시 시 공개 `set-columns`의 현재 사용자 width/flexgrow를 보존하고 `resize-grid`로 optional 열의 폭 증감만 반영한다. 작업명 최소 180px을 stage 열 추가로 소비하지 않으며 기본 최소 433px/단계 포함 613px/전체 optional 929px 예산은 Gantt 내부 scroll owner에서 처리한다. 2026-10-06 [공식 resize-grid action](https://docs.svar.dev/react/gantt/api/actions/resize-grid/)과 설치 Core 2.7.3 구현을 확인했고, 실제 grip 조절 뒤 Milestone 열 표시/숨김의 폭 보존은 관련 Chromium fixture로 검증한다.

## Issue #463 Milestone 대시보드

#463의 Dashboard는 같은 Project snapshot의 읽기 전용 보고서다. 다만 당시 일정 내부 Gantt/Dashboard peer 배치·grid cell·숨김/복원 설명은 **#518의 상위 Workspace tab 계약**으로 대체한다. 현재 Gantt 인스턴스와 WBS 범위·검색을 보존하고 Dashboard는 **프로젝트 전체 기준 · Gantt WBS 범위 미적용**을 표시한다. 명시적 전체 일정 drill은 대상 ID 조건을 적용하고 이전 범위·조건 복구 버튼을 제공한다. 상세·소속 작업은 동일 Editor에서 열리며 readonly에서도 조회 가능하다. Gantt fullscreen 종료 뒤 상위 뷰를 전환한다.

기본 조건은 단계 이름·외부 ID·작업 ID 검색, Milestone 선택, 자동/수동 기준일, 1~90일 임박 기간이다. 추가 조건은 개인 리소스·assignment 역할·개발자 등급·물류·공수 기간·M/M 기준이다. 적용 조건 수와 기간·환산 기준을 disclosure 밖에도 표시한다. 여러 Milestone 선택은 같은 milestoneIds 상태에 유지하고 단일 picker 대신 선택 개수와 해제를 표시한다. 검색과 Milestone 선택은 표시 단계 S만 제한한다. 기간과 리소스·물류 조건은 Project 전체 보고 공수 F를 제한한다.

완료율·Ready·선행 차단·지연·임박·계획 위험·소속 적용률은 중첩 가능한 지표다. 분모 0은 대상 없음, 실제 0은 0%로 표시한다. Milestone 전체 상태 표는 서버 full member/predecessor 상태와 진행률을 표시하며 F의 일부 작업으로 Ready를 다시 계산하지 않는다. 전체 원인에는 현재 보고 조건이나 Gantt WBS 밖의 미완료 작업·직접 선행 단계도 이름과 ID로 공개한다. 완료 기록 불일치는 진단이며 자동 완료·재개를 만들지 않는다.

공수 표는 별도로 모든 F 단계 bucket과 미지정을 표시한다. Milestone 검색 결과가 0개여도 F 합계가 있으면 유지한다. Grand Total은 표시 단계 행의 합이 아니라 모든 bucket과 미지정의 합이다. M/M은 명시 query 기준, 유효 환경 기준, 미설정 순이며 미설정은 —와 사유를 표시한다. 기준값·출처를 함께 표시하고 고정 20 fallback을 사용하지 않는다.

리소스 drill은 응답의 Project/Catalog revision, 개인 resource/task/assignment ID, 공수 from/to와 원본 Stage total을 전달한다. 기존 Resource 공수 GET에 같은 기간을 요청하고 range echo와 두 revision을 확인한 뒤 기존 표시 필터와 AND로 조합한다. 빈 ID는 전체로 확대하지 않는다. 범위 해제는 기본 Resource 조회 기간으로 복귀한다. Stage 공수는 반올림 전 합계이고 Resource는 기존 반올림 기준이다. Stage 명시 M/M 기준은 Resource에 전달하지 않으며 Resource 환경 기준과 상단 Project 전체 기간 합계/아래 선택 표시 subtotal 차이를 안내한다.

초기 값은 서버 Project timezone의 기준일이다. 수동 기준일은 현재 snapshot의 평가일이며 과거 실제 상태를 복원하지 않는다. 성공 응답은 프로젝트·revision·정규화된 조건 echo·catalog revision을 확인한다. 이전 요청 역전은 무시하고 조건 변경 중 이전 값을 유지하면 stale 사유와 drill 잠금을 표시한다. 오류에는 명시 재시도를 제공한다. 30초 캐시는 활성 진입과 focus/visibility에서 같은 날의 catalog 변경도 catch-up하며 비활성/hidden 무한 polling을 하지 않는다. 자동 날짜 경계 timer는 local Project day당 한 번만 시도하며 실패하거나 서버가 이전 날짜를 유지해도 매분 재요청하지 않는다. focus/visibility의 TTL 재시도는 별도다. known canonical revision 변경은 즉시 재조회한다.

물류 대시보드는 기존 KPI·포함 작업·진척·계획 M/D를 유지하고 관련 Milestone 전체 상태를 별도 섹션에 표시한다. 관련 단계는 서버 projection이며 화면이 새 Gate를 계산하지 않는다. 미설정 M/M은 —와 기준 설명을 제공한다.


### #463 Context Menu 선택과 peer layout scroll

Gantt의 Task Context Menu로 현재 선택 밖 작업을 열 때 기존 #384의 app-owned `selectedTaskIds/data-copy-selected`와 공개 Core selection mirror를 모두 유지한다. 다만 Context Menu open 직후 app-owned selection과 React/SVAR virtual-row layout 정렬이 내부 Grid scroll을 만들 수 있으므로, 메뉴 scroll guard는 임의 timeout 없이 bounded two animation frames의 opening settle 동안 이 내부 이동을 새 baseline으로 흡수한다. settle이 끝나면 현재 canonical task element의 실제 scroll 위치를 기준으로 arm하며 이후 가로/세로/페이지의 실제 사용자 scroll은 기존처럼 즉시 메뉴를 닫는다. 동일 위치의 지연 scroll 알림은 닫힘 신호가 아니다. Edit/Copy/Cut/Move/Delete 등 메뉴 명령, 일반 click/checkbox/keyboard selection, 권한·revision·scope 계약은 변경하지 않는다.


### #463 Context Menu settle surface 보존

Task Menu opening settle 중 scroll baseline을 다시 잡을 때는 menu를 연 원래 surface를 보존한다. 연결된 trigger가 남아 있으면 그 실제 DOM 요소를 사용하고, virtual row/bar 교체로 끊어진 경우에만 taskId와 원래 `grid|chart` surface를 함께 사용해 동등한 현재 요소를 찾는다. 따라서 Grid selection/layout 내부 보정은 opening settle에서 흡수하면서도 Chart bar에서 연 메뉴의 이후 실제 Chart scroll은 기존처럼 즉시 닫힘 신호가 된다.


### #463 Milestone picker keyboard visibility

Milestone picker의 Home/End/Arrow 이동은 `aria-activedescendant` 갱신과 대상 option의 list viewport 가시성을 하나의 keyboard 처리 경계에서 보장한다. 열린 list의 option DOM은 이미 존재하므로 대상 option을 animation frame으로 지연하지 않고 즉시 `scrollIntoView({ block: "nearest" })`한다. 입력 focus는 유지하고 popup viewport fit, Escape trigger focus 복귀, list 내부 scroll 소유권은 기존 계약을 유지한다.

## Issue #464 Milestone 소속 보존과 JSON 교환

Task 메뉴의 Copy/Paste와 Ctrl/Cmd+C/V는 Workspace의 같은 hierarchy command 경로를 사용한다. 공유 `previewMembershipCopy`는 화면에 보이는 행이 아니라 현재 revision의 전체 canonical Task/Link와 정규화 root·자손 집합 C, 목적지 anchor/placement를 사용한다. 외부 명시 소속 제외 또는 상속 변화가 있으면 저장 전에 영향 확인 대화상자를 연다. 외부 명시 연결 제외 건수와 유효 소속·상속 출처가 달라지는 Task/Summary 건수를 구분하고, 기존 Milestone과 복제될 Milestone의 원본 ID를 구별한다. 복사본의 신규 UUID를 미리 생성한 것처럼 표시하지 않는다.

취소는 POST를 보내지 않는다. 확인은 검토한 publicId/revision/roots/C/anchor/placement와 영향 계획을 재검증한 뒤 같은 revision의 단일 Copy 요청에 `acknowledgedMembershipExclusions:true`를 포함한다. 권한·revision·Milestone·배정 제한은 서버가 다시 검사한다. 완료 잠금이나 불완전한 canonical 소속은 동의로 우회하지 않는다. 저장 중 중복 실행·닫기·Escape 및 다른 mutation을 잠그고, 실패하면 검토 내용을 유지하며 자동 재전송하지 않는다. native Gantt fullscreen에서는 기존 fullscreen host에 확인 대화상자를 portal로 연결한다. 취소 후 목적지 작업으로 focus를 복원한다.

가져오기는 보호된 JSON preview/commit 두 단계다. preview는 동일 File을 서버에 검증 요청하고 대상 publicId/baseRevision/previewDigest와 신규 작업·연결·명시 소속 수, 정규화 소속·상속 출처, 일정·Baseline 변경, 경고 및 대상 Calendar를 표시한다. commit은 미리본 원본 File과 `X-Import-Preview-Digest`, `If-Match` preview revision을 함께 전송한다. 성공 201의 canonical identity/revision을 확인해 Workspace에 적용한 뒤 닫는다. 파일·대상·revision·권한 세대가 바뀌면 기존 preview 동의가 만료된다. preview 조회 취소는 abort하고 늦은 응답을 무시한다. commit 중에는 중복 Enter/클릭·닫기·Escape를 막는다. 401/412/네트워크 오류에는 File을 유지하고 새 인증·최신 조회·새 preview를 사용자가 명시적으로 실행한다. 자동 commit/retry는 없다.

내보내기에는 JSON 1.1 형식이 추가된다. 전체 일정·Dependency·명시 소속·Description·URL·Baseline을 다운로드하며 Resource/Logistics는 포함하지 않는다. 원본 UUID는 참고 metadata이고 가져오기 대상 UUID는 새로 생성한다. JSON에서는 이미지 기간·시간 단위 옵션을 숨긴다. 최신 GET snapshot과 실제 export `If-Match` revision이 같은 legacy mixed Dependency 안내를 먼저 보여 주고, 사용자가 원형 보존 및 현재 Import 제한을 확인한 뒤 다운로드한다. 412는 기존 확인을 폐기하고 새 검토를 요구한다. Excel의 단계 출력은 일정 Dependency 포함/제외와 독립이며 서버 기본 전체 Project·오늘 Project timezone·임박 14일·서버 환산 기준을 사용한다. 현재 Dashboard 검색·선택·공수 범위·수동 평가일과 같다고 표시하지 않는다.

새 Copy 영향 표는 최소 720px, Import preview 표는 최소 960px이며 각 표가 가로 스크롤을 소유한다. Copy/Import dialog는 헤더와 저장 action을 고정하고 내부 body가 세로 스크롤을 소유한다. 표 세로 조회는 최대 `min(360px,40dvh)` 내부 스크롤을 사용하고, 긴 이름·외부 ID·UUID는 줄바꿈한다. 390px action은 한 열로 배치하고 native dialog의 키보드 경계·Escape·focus 복원을 유지한다. 변경 전 실제 캡처는 NOT TESTED다. baseline `ca15145b1167b7253841e648d23e59d1a172022a`의 Import 즉시 업로드/Copy 무확인/Excel·SVG·PNG 형식 선택 소스와 동일 fixture 재현 절차를 비교 근거로 사용한다. 로컬 fixture와 원격 CI/독립 QA 증거는 구분한다.

Import 412에서는 파일과 dialog를 유지한 채 `최신 일정 조회`로 전체 canonical snapshot을 명시적으로 조회한다. 이 GET은 Workspace ready 상태를 유지하고 dialog를 unmount하지 않는다. 기존 preview를 무효화한 뒤 새 revision이 표시되면 사용자가 `다시 미리보기`와 `기존 일정에 추가`를 각각 실행한다. 자동 preview/commit은 없다. 최신 조회도 취소·target/generation·AbortSignal을 검사하며, 취소하거나 프로젝트가 바뀐 뒤 도착한 응답은 parent snapshot 적용 전에 폐기한다. 조회 실패에는 File을 유지하고 명시적 재조회만 허용한다.

작업 메뉴를 열기 위한 미선택 행 선택은 공개 `select-task`의 `show:false`로 Core에 반영한다. 이미 보이는 호출 대상의 위치를 선택 직후 자동으로 이동시키지 않으며, 일반 클릭·키보드 선택의 기존 reveal 및 modifier/multi-selection은 유지한다. 메뉴가 열린 뒤 실제 사용자 스크롤·resize에는 기존 guard가 즉시 메뉴를 닫고, 같은 위치의 지연 scroll 알림은 무시한다. 설치 Core 2.7.3 타입과 [공식 select-task action](https://docs.svar.dev/react/gantt/api/actions/select-task/)의 show 기본 true/false 계약을 2026-10-06 확인했다. 하단 가상 행의 미선택 namecell 우클릭과 native/public 수직 위치 보존은 `tests/e2e/task-context-menu-scroll.spec.ts`에서 검증하며, 문서 확인과 실제 browser 결과를 구분한다.

Context 선택은 기존 Copy 완료 feedback도 보존한다. 미선택 목적지 우클릭 직후 조건부 feedback 줄을 제거하면 Gantt 높이가 바뀌고 scrollIntoView된 Grid 조상의 위치가 clamp되어 새 메뉴가 닫힐 수 있기 때문이다. 메시지는 clipboard의 복사 결과를 계속 설명하며 일반 클릭·키보드·modifier 선택의 기존 메시지 정리는 유지한다. Copy→더 아래 목적지 이름 셀 우클릭→활성 Paste 위치 submenu→소속 영향 확인·취소의 실제 경로를 검증하며 clipboard/revision 조건이나 실제 사용자 scroll 닫힘을 완화하지 않는다.


## Issue #456 — Editor 조작과 metadata 저장의 Gantt 상태 보존

Task Editor 진입·탭 이동·취소는 동일 API/instance와 현재 WBS 범위·fullscreen·scale·행 선택·tree·실제 열 폭 및 public/DOM scroll을 보존한다. scoped 표시 ID 배열은 상위 렌더마다 새로 생성될 수 있으므로 filter-tasks는 같은 API와 정렬·중복 제거한 ID 집합에 대해 재적용하지 않는다. null(필터 해제), 빈집합, 실제 ID 변경 및 새 API는 구분하고 기존 `open:false`와 serialized queue를 유지한다. metadata는 기존 canonical sync가 소유하며 필터 dependency에 Task 객체 identity를 넣지 않는다. active name/status 필터의 metadata 변경으로 표시 ID 집합이 바뀌면 raw query가 같아도 metadata-only 복원 대상에서 제외한다.

metadata-only viewport 보존은 전후 semantic visibleTaskFilterKey(null/정렬·중복 제거한 ID 집합), Project Calendar, 행 순서와 각 Task의 taskId/externalId/parentExternalId/siblingOrder/type/start/end/duration/requestedStart/scheduleMode/baselineStart/baselineDuration/baselineEnd 및 scoped SVAR Link 의미가 같은 경우에 한정한다. name/description/url/progress/status 변경은 Task metadata signature로, Project metadata 저장은 canonical revision 진행으로 구분한다. 기존 Editor·no-op 렌더의 일회성 snapshot/복원은 유지하고 잔존 metadata guard만 실제 Task metadata 또는 Project revision 변경에 한정한다. 날짜·기간·유형·계층·Link 변경은 이 보존 경로를 사용하지 않는다.

canonical sync에서 public scroll 좌표를 기록하고 layout settle 뒤 ensureTimelineEnd를 다시 확인한다. 같은 API, 실제 연결된 Gantt DOM, 동일한 현재 semantic filter signature, visible 상태, continuity key, 최신 sync version, scale, public gridWidth와 열 ID/width/hidden 의미가 유지되고 Chart/Grid pointer·wheel·keyboard 입력이 없을 때만 공개 scroll-chart로 원래 좌표를 복원한다. #538 후속의 기존 helper는 0 reset뿐 아니라 120→91 같은 Core의 비영점 이동도 이 조건 안에서 복원한다. 실제 membership·geometry 변화에 의한 clamp는 이 경로의 복원 대상이 아니다. scope/filter/date 이동이나 사용자 scale·열 변경을 이전 viewport로 덮지 않는다. 새 sync에서는 유효한 인계 좌표를 먼저 확인하고 이전 listener를 교체한다. 입력·문맥 무효화·catch·API 교체·unmount에서는 snapshot/input listener를 정리한다. unmount는 listener 제거와 함께 request ref를 null로 무효화하고, 뒤늦은 queue 실행은 연결된 root가 있을 때만 snapshot을 생성한다.

metadata request의 복원 시도는 한 번만 소비한다. 같은 API/DOM·geometry·scope/filter·scale/열·peer 문맥이고 실제 입력이 없으면 해당 capture의 인계 좌표와 입력 listener를 다음 metadata/revision 변경까지 유지한다. 새 render로 복원 시도가 대체된 경우도 인계 좌표는 유지하되 오래된 명령을 재실행하지 않는다. 중간 no-op 복원은 현재 좌표를 사용하므로 초기화와 Editor 취소의 기존 동작을 유지한다. 입력·문맥 무효화·API 교체·unmount에서는 listener와 capture를 정리한다.

#570의 metadata 복원 완료 뒤에는 기존 peer scroll guard에 geometry·revision을 포함한 가로 위치 보호를 남겨 늦은 native scroll을 처리한다. 기존 peer guard가 있으면 덮지 않으며, 사용자 입력·숨김·scope/filter/scale/열·실제 DOM geometry 변경과 다음 revision에서 보호를 해제한다. native repair는 기존 최대 3회 예산을 사용한다. 실제 membership 변경으로 결과가 빈집합이 되면 metadata 보호를 동기 해제하고 이전 가로 위치를 복원하지 않는다.

설치 SVAR Core 2.7.3의 공개 getState scrollLeft/scrollTop(pixel), scroll-chart(left/top), set-columns(columns)를 사용한다. Core/PRO 내부 구현을 복제하거나 새로운 controller/API를 도입하지 않는다. 반복 filter action 제거와 canonical/columns 뒤 복원은 실제 #456 브라우저 관찰을 위한 앱 보강이며 SVAR가 일반적으로 viewport 보존을 보장한다는 뜻은 아니다.

## Issue #493 — Summary 메타데이터 편집

작업 정보에서 Summary도 Description과 URL을 일반 Task와 같은 위치·컴포넌트로 편집한다. Summary라는 이유만으로 두 입력을 숨기거나 readOnly로 만들지 않으며, 프로젝트 readonly·저장 중·다른 편집 단위의 미저장 초안 등 기존 mutation 잠금은 동일하게 적용한다.

Summary의 일정·진척·상태·Baseline은 자손 기반 파생값이므로 기존 readOnly 표현을 유지한다. Description/URL 저장은 동일 PATCH와 canonical snapshot 갱신을 사용하며 Gantt remount, reload, selection/scroll/scale 초기화를 유발하지 않는다.

## Issue #492 — Grid/Chart 작업 Hover Tooltip

Project 일정에서 Grid의 작업 행 또는 Chart의 Task/Summary/Milestone bar에 pointer를 올리면 같은 조회 전용 Tooltip을 표시한다. 정보 구조는 두 줄이다.

```text
작업명
시작일: <locale date 또는 —> · 종료일: <locale date 또는 —>
```

작업명·시작일·종료일의 authority는 현재 canonical `ProjectTaskDto`다. SVAR `ITask`는 hit target 식별에만 사용하며, 일정 없는 Summary에 Core가 넣는 anchor 날짜를 Tooltip 일정으로 사용하지 않는다. 날짜는 Grid와 같은 `formatLocaleDateOnly`/browser locale 정책을 재사용한다.

SVAR 공식 Tooltip API는 설계 참고로 확인했지만 설치 2.7.3의 실제 wrapper가 Milestone·WBS scope와 Header Tooltip 공존에서 불안정함이 PR CI로 확인되어 최종 구현에는 사용하지 않는다. 기존 `TASK_TARGET_SELECTOR`에 app-owned mouse event delegation을 적용해 Grid row와 Chart bar를 같은 canonical taskId로 해석한다. Tooltip은 hover 중에만 존재하고 focus/scroll/영역 이탈 시 닫히며 click/double-click/context menu/drag/dependency 동작을 가로채지 않는다. Tooltip hover state와 native event listener는 별도 `TaskHoverTooltipLayer`가 소유하여 표시/닫힘이 `ProjectGantt`/SVAR를 재렌더링하지 않는다. Day/Week, readonly/edit, fullscreen, `최상위로 열기` WBS scope가 바뀌어도 Gantt/API instance를 재생성하지 않고 현재 canonical snapshot을 읽으며 긴 이름은 최대 viewport 폭 안에서 wrap한다.

## Issue #490 — 프로젝트 설정 폼과 상태 보존

프로젝트 설정의 기본 정보·작업 캘린더·편집/보안 탭은 기존 순서와 저장 단위를 유지한다. 탭의 스크롤 영역은 3px outline과 3px offset이 보이도록 사방 6px 여유를 둔다. 작업 캘린더의 국가·기간·날짜 예외 입력은 기존 semantic input token, 40px 높이, 1px 테두리와 8px/12px 안쪽 여백을 사용한다. 미리보기/저장 버튼은 내용 폭을 유지하며 12px 간격으로 자연스럽게 줄바꿈한다.

저장 중 WorkspaceDialog는 가장 위의 자체 native modal에 대한 Escape keydown을 취소한다. disabled 제출 버튼에서 BODY로 초점이 옮겨져도 빠른 두 번의 Escape가 취소 불가능한 native close를 만들지 않도록 commit 시점에 보호하며, 중첩 nonbusy modal의 Escape와 busy 해제/언마운트 뒤 정상 닫기는 유지한다. 기존 Tab 순환·호출 버튼 초점 복원·onCancel 정책은 그대로 사용한다.

기본 정보 초안은 탭 전환과 Escape/reopen 사이에 기존 부모 state로 남는다. 작업 캘린더 내부 초안과 비밀번호 입력의 기존 수명·민감 입력 초기화는 변경하지 않는다. 401은 readonly 전환, 412는 설정 닫기와 canonical 재조회/metadata 재작성이라는 기존 정책을 따른다. 모든 초안을 412 뒤 보존한다는 계약을 추가하지 않는다.

Project metadata 저장이 Task metadata 변경 없이 새 canonical 배열을 반환할 때도 canonical geometry가 같으면 기존 Gantt viewport 복원 후보가 된다. 같은 instance/context/filter/scale/grid/columns, 사용자 입력 없음과 scroll이 0으로 붕괴한 조건을 계속 확인하며 실제 geometry/date/filter 변경에는 복원을 적용하지 않는다. Calendar 저장 뒤에도 canonical 날짜와 Link geometry가 같으면 보존 후보를 유지한다. 실제 API의 복합 조건 PASS와 정식 DTO를 사용한 mock canonical 경로의 가로 scroll 120→0 FAIL은 별도 근거다. 전체 실제 API 결함으로 확대하지 않는다. 검증 범위와 원본 이력은 [Issue #490 검토 기록](ISSUE_490_UI_UX_REVIEW.md)을 따른다.

### Issue #490 비밀번호 변경 검증 보완

유효한 비밀번호 변경은 실제 PUT204 후 호출자에게 새 edit session을 발급하고 기존 다른 세션을 revoke한다. UI는 beginRefresh(false)로 설정을 닫고 canonical GET/current-session을 재확인한다. 잠시 readonly/checking을 거쳐 호출자는 edit를 유지하며 revision은1 증가한다. 변경 중 비밀번호 입력은 즉시 비우고 disabled로 잠그며 빠른 두Escape와 중복 제출을 기존 busy guard로 막는다. 탭의 native keyboard focus는 사용할 수 있다.

성공 재조회 동안 호출 버튼이 unmount되어 실제 초점은 BODY로 돌아간다. 이를 성공 후 호출 버튼 복원 PASS로 보고하지 않는다. 재조회 후 정상 설정 Escape는 settings 버튼, logout은 unlock 버튼, 새 비밀번호 unlock은 settings 버튼으로 복원하는 기존 흐름을 별도로 검증한다. 구 비밀번호는401, 새 비밀번호는204이며 다른 이전 세션은 readonly다. fullscreen frame 밖의 프로젝트 header에는 fullscreen 중 설정 진입이 없으므로 그 조작은 N/A이며 지원 fullscreen 왕복 상태 보존과 구분한다. 상세 실제 계약/관측은 [Issue #490 검토 기록](ISSUE_490_UI_UX_REVIEW.md)을 따른다.

## Issue #491 프로젝트 전송 폼 배치

프로젝트 생성·복사·템플릿 선택/생성, JSON preview/commit, readonly Excel/JSON/이미지 Export와 inline 공수 옵션을 실제로 관측했다. 템플릿 저장 form의 field/footer와 footer peers, Export footer peers는 소비자 로컬 12px gap을 갖고 Export390px stack을 유지한다. JSON Import body는8px gutter/scroll padding과 table-owned scroll margin으로 native region focus ring의6px 예산을 확보한다. 전역 control/공용 dialog/controller/API 계약을 바꾸지 않는다.

복사·템플릿 저장은412 최신 원본 조회 후 명시 재제출과 비민감 초안 보존, 민감 입력 clearing을 유지한다. Import preview는 취소 가능하고 commit은 busy 취소 금지다. readonly Export 실제 성공은 dialog를 닫는다. 새 publicId를 만드는 생성/복사/instantiate navigation은 같은 Gantt instance 보존 N/A이고, 기존 workspace의 dialog 취소/템플릿 저장/지원 fullscreen 버튼 왕복 및 실제 Import commit은 검증한 상태를 보존한다. C header가 native fullscreen host 밖인 진입, CSV mapping UI, 별도 견적 modal은 지원하지 않는다.

최종 로컬8case PASS와 5폭 geometry·대표390/1440 native focus, 원래 실패·helper 분류 정정·실제 API와 controlled 상태의 범위는 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)를 따른다. 원격 quality/e2e/docker, 독립 최종 QA, 실기기/125%/스크린리더/운영은 별도이며 CI 등록만으로 PASS를 주장하지 않는다.

Issue #491의 최신 검증 기준은 main `d8d0bb3bab5d13ca68a6b319e116dec4ca24d48d`/0.94.4이며 제품4/spec/helper byte를 유지한 after-current8case PASS다. 역사적0.94.3 증거와 최신 선택 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)에서 구분한다. 템플릿 instantiate는 실제 navigation·편집 상태·원본 불변을 확인했으며201은 서버 계약값으로 response.status 직접 검증이 아니다. 공식 원격 CI와 최신 독립 QA는 별도 판정 전까지 NOT TESTED다.

Issue #491의 두 번째 통합 최신 기준은 main `61a5f511d79e1f9429635bb0da35c0c02ee2163c`/0.95.1이다. 기존 #492 HoverTooltip 변경을 보존하고 동일 소비자 제품4/spec/helper로 새8case PASS를 확인했다. 이전0.94.3/0.94.4는 역사적 검증으로 보존하며 총10run61case(50PASS/11원래FAIL)와 최신 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)를 따른다. create/copy/instantiate201의 간접 근거와 직접 response.status 검증은 구분한다. 공식 CI와 최신 독립 검토는 별도다.

## Issue #525 리소스 기본 Dashboard

리소스 탭은 기본 그룹/개인 표시 모드와 compact toolbar·flat 선택 범위/Global Role KPI·내부 scroll 표를 사용한다. #495/#518의 상위 peer 탭/용어 재설계는 이 변경에 포함하지 않는다. 그룹/개인 모드·단위·필터만으로 Gantt를 remount하거나 페이지를 reload하지 않는다. 개발 견적은 Global Role preset으로 유지한다. 상세 grain과 서버 raw KPI·필터·null·snapshot 계약은 [Resource KPI 기본 화면](RESOURCE_KPI_DASHBOARD.md#issue-525-기본-resourcegroup-dashboard)을 따른다.

고급 필터 Escape는 필터 trigger로 복원한다. KPI 상세는 인라인 section으로 열고 제목에 초점을 둔다. Escape/닫기는 호출 KPI로 복원하며 호출 control이 stale로 disabled/제거되면 검색 입력으로 복원한다. 외부 snapshot/조건 교체가 상세를 제거하면 상세 내부 focus만 복원하고 이미 필터에 있는 focus는 이동하지 않는다. row disclosure는 실제 button/aria-expanded/aria-controls와 native keyboard를 사용한다.

새 조건 로딩·오류에서 이전 값은 이전 성공 결과라고 표시하고 상세/페이지 이동을 잠근다. 필터 입력과 표시 단위를 유지한다.400 삭제된 선택은 조건 해제/초기화,422는 범위 축소,409는 새로고침 후 상세 명시 재진입을 안내한다. 외부 Project revision 변경은 busy/편집기 guard가 있는 `최신 일정 조회`로 canonical snapshot을 명시 갱신한다. hidden tab의 조회를 중단하고 활성화·focus/visibility 복귀에 최신 report를 조회한다.

선택된 KPI 상세와 펼친 행은 Project/revision/검색·기간·필터 query/snapshot이 달라지면 **즉시 해제**한다. 사용자가 이전 검색 조건을 복원하더라도 deterministic snapshot ID를 근거로 과거 상세를 자동 재개하거나 detail API를 재호출하지 않는다. 같은 scope의 상세 조회 오류는 명시적 `상세 다시 시도`로 재시도할 수 있다. 이 동작은 hidden peer tab 보존(조건이 불변일 때)과 구별한다.

기존 단계→리소스 exact assignment drill은 legacy UI/API를 유지한다. drill 중 기본 Dashboard는 hidden/inert로 mount 보존하고, 범위 해제 후 원래 필터·단위·모드로 돌아온다. 기존 legacy filter 종류와 새 표시 모드의 의미를 혼합하지 않는다. Assignment 저장 override/작업 상속과 이번 선택 구간은 별도로 표시하고 실제 작업 일정과 혼동하지 않는다.

390/768/1024/1440/1920px의 문서 overflow·내부 scroll·직접 header/body 열 정렬·cell/control containment·native focus와 기존 Gantt 인스턴스/scroll/선택/열폭/scale 보존은 [테스트 계획](TEST_PLAN.md#issue-525-resourcegroup-dashboard-검증)에서 실행 근거와 한계를 확인한다.


### Issue #525 긴 이름·다중 행 인수 보완

2026-10-08 독립 QA에서 기존 짧은 Dashboard fixture만으로 긴 이름·많은 행을 검증하지 못한 점을 발견하여, 제품 코드를 변경하지 않고 별도 `longResourceDashboardUiFixture`를 추가했다. 합성 입력은 Group12개·Resource40명·공동 Task120개·Assignment4800개이며 이름200자/코드64자/외부 ID128자 및 WBS 각 구간200자 상한 안의 긴 한국어·영문을 사용한다. 최대3개 Global Role(PI/DEVELOPER/EQUIPMENT_OWNER)과 Role 미지정 각각1행, 복수 Role39행 및 비활성 개인·Group을 포함한다.

`project-resource-workload-status.spec.ts`의 긴 이름·다중 행 geometry1개를 실제 Chromium에서 실행했다(1 PASS,9.6초). 그룹/개인 각각390/768/1024/1440/1920px의 총10개 관측에서 그룹12행/개인40행/Assignment 상세50행(전체120행, 다음 페이지50)을 실제 Dashboard DOM으로 측정한다. 조건은 개인 활성 상태/그룹 활성 소속 전체이며 normalized filter와 mode를 geometry JSON에 기록한다. 모든 populated 행의 header/body 정렬·cell 비중첩·control containment, toolbar 비중첩·화면 내 containment, 날짜 열208px 이상/날짜 토큰 비분리, 소유 table 내부 가로·세로 overflow, document 폭=viewport, native Tab focus ring의 cell/scroll owner/viewport containment를 통과했다. 안정 UUID Task50개·상세 WBS 최대375자·화면 identity 최대233자를 확인했으며 Gantt fixture로 대체하지 않았다.

기존 짧은5폭 PASS와 초기 실패 artifact는 보존한다. 새 근거는 로컬 `output/playwright/issue-525/long-many/geometry.json`과 mode별5폭 PNG 및 `run-long-many-final-frozen.log`다. PR PNG390/1440은 새 긴 그룹 기본화면과 일치하며 이전 짧은 PNG는 로컬 `short-before-rework/`에 보존한다. 합성 geometry는 별도 실제 SQLite/HTTP 회귀를 대체하지 않는다. 기존 고유 Chromium10개 PASS에 신규1개를 더한 고유11개이며 반복 geometry 실행을 추가 테스트로 세지 않는다. Unit은 긴 fixture 계약 검증1개를 추가해 관련2파일10개다. 원격 quality/e2e/docker·최종 독립 QA 및 실제 환경 검증은 별도 NOT TESTED다.

## Issue #526 리소스 Milestone 조회

리소스 탭의 보기 선택에 계층/비교표를 추가한다. Group 중심은 Milestone 우선 또는 개인 우선 집계 순서를 선택하고, 개인 중심은 Milestone 소계에서 상세를 연다. 상위 Workspace navigation은 추가하지 않는다. 기존 기본 현황과 legacy stage drill은 유지한다. 필터·단위·snapshot은 공유하고 행/열 페이지는 계산 범위를 바꾸지 않는다.

계획 공수의 서버 `effort.state=empty`는 `할당 없음`이며 의도적으로 설정된 0공수(`configured`의 `0.00 M/D` 또는 `0.00 M/M`)와 구분한다. `unset`은 `산정 불가 · 공수 미설정`, `partial`은 `알려진 부분합` 표시를 유지한다. 비어 있는 Role 소계에도 가짜 확정 0공수를 노출하지 않는다.

긴 Group/Resource/Milestone 이름은2줄로 보이되 full accessible name/title을 보존한다. 비교표는 내부 scroll을 가진50행×6단계+전체이며 visible 개수와 전체 scope를 구분한다. 계층은12개 실제 펼침 상한과 안정 ID별 보존 상태를 사용한다. 상세의 이름은 row·Milestone·metric을 포함하고 Escape는 숨김/inert trigger를 피하여 검색으로 복원한다. Gantt instance 및 기존 일정 scroll/선택/열/tree/scale을 변경하지 않는다. 정량 검증은 TEST_PLAN의 #526 UI 절을 따른다.

## Issue #527 기간 Resource Plan

리소스 탭 안에서 주/월 기간 matrix를 선택한다. Group/개인 집계 기준과 기존 필터·단위를 공유하고 별도 상위 navigation을 추가하지 않는다. 한 번에 전체1행+분류49행/4기간+전체만 표시하며 page2에 parent가 없어도 child의 Group/Resource context와 code/activity/Role/grade를 확인한다. 좁은 화면 identity144px/기간176px, desktop identity280px와 sticky header/identity·표 내부 scroll을 사용한다.

선택 기여와 동일 개인의 Project 전체 참고는 명시적 scope다. Milestone 행은 선택 Milestone 기여와 개인 전체 참고를 함께 구별하고 parent 전체 경고에서 Resource/project 원인을 조회한다. Group 평균으로 개인 초과를 숨기지 않으며 R0·0부하·미설정·부분합·비근무기간을 구분한다. 상세는 날짜→개인→Assignment의 점진적 조회이며 readonly다.

Plan/기본 현황/#526 보기와 Group/개인·주/월 전환에서 상태를 보존한다. 마지막 Plan DTO는 비활성 보기에서 hidden/inert·drill 잠금 상태로 보존하고 실제 snapshot/filter 변화는 새 상태로 취급한다. Step 진입 제목 focus/Escape 한 단계 복귀, 안정적인 retry/pager focus, 늦은 canceled409 무시와 stale 차단을 검증한다. 실제 Gantt scroll120/96·선택/tree/열/주scale·instance 보존과5폭 geometry는 TEST_PLAN의 #527 UI 절을 따른다.

Resource Plan owner는 sticky identity 폭(280px/144px)을 scroll-padding에 반영하고 기간 버튼에 scroll-margin을 적용한다. 가로·세로 scroll 뒤 native Tab focus ring이 identity/header 아래에 숨지 않고 owner 안에 드러나도록 유지한다. 상세 Assignment 0건의 페이지 표기는 `0–0 / 0`이며 이전/다음은 잠긴다.

## Issue #528 — 정확한 화면 간 조회 범위

일정의 선택 일반 Task 또는 Summary 자손에서 모든 개인 담당을 조회하고, Resource 상세의 전체 범위에서 일정으로 이동한다. 상세의 전체 일정 명령은 현재 page50이 아닌 서버의 전체 고유 Task/Assignment 집합을 사용한다. Task 이름은 기존 작업 정보 Editor를 열며 개별 일정 명령과 전체 범위 명령을 구분한다. Milestone 원본은 실제 출발 context가 있을 때 기본 Resource Dashboard로 이동한다. 직접 Milestone 일정 위치는 표시 노드이며 일반 Task 분모에 포함하지 않는다.

임시 조회 범위 strip은 출발 화면, 고유 일반 Task, Assignment, 조상 문맥, 실제 기간과 선택 기여/Project 전체 참고를 표시한다. 다른 탭을 수동으로 열면 최근 이동의 대상 화면을 명시하여 그 집합을 현재 화면 결과로 표시하지 않는다. 최대8단계 LIFO 복귀에서 원래 보기는 직전 출발의 조건·선택·펼침·페이지·단위·지표·scroll을 복원한다. 임시 이동 범위 전체 해제는 현재 화면을 유지하고 그 화면의 첫 이동 전 조건을 복원하며 전체 복귀 기록을 폐기한다. 오래된 원본을 조용히 밀어내지 않고9번째 이동을 차단한다. 현재 및 live frame의 방문 context만 최대9개 보존한다.

WBS·필터 또는 기존 Resource 분류·기간의 전체 scope가 명시 대상 일부를 숨기면 숨길 일반 Task 수와 전체 수를 확인하고 별도 범위 이동 또는 취소를 선택한다. 출발 데이터 identity와 서버 환산 정책은 비동기 조회 뒤, 확인 승인 직전에 다시 검증한다. 로딩 취소/Escape/overlay는 요청 generation을 폐기하고 visible 출발 trigger 또는 탭으로 focus를 돌린다. 도착 시 visible 제목에 focus한다. dirty Editor·관계·설정·삭제·복사·Import 진행 중에는 새 범위 이동을 차단하고 기존 편집 권한·초안 계약을 유지한다.

조회는 기존 Gantt instance와 공개 Core 선택 API를 유지한다. 선택 복원은 현재 canonical/권한 검증 후 show:false로 수행하여 viewport 복원과 자동 reveal이 경합하지 않게 한다. 설치 SVAR React Gantt Core2.7.3의 grouping 공식 자료는2026-10-08 URL로 확인했으며 PRO grouping 복제는 사용하지 않는다. 공식 demo 실제 조작은 NOT TESTED다.

Issue #528의 임시 범위 strip 버튼은 기존 secondary-button(최소40px)과 공통 focus-visible outline을 사용한다. 신규 Resource 방문 도착 시 hidden/inert 조상 없이 실제 보이는 제목을 선택하여 focus하며, 이전 방문의 숨은 제목을 선택하지 않는다. Milestone 직접 노드 일정 명령은 검증한 원본 range/asOf/환산/sourceProjection을 복귀 frame에 그대로 보존하고 lookup snapshot·오늘 target 조건과 분리한다.

### Resource Excel 보고서 선택 (#529)

Project Context의 기존 내보내기 대화상자를 재사용한다. 일반 진입의 리소스 현황 보고서 포함은 기본 해제이고, Resource toolbar의 `Excel 보고서`는 Excel·리소스 보고서 포함·현재 선택 조건으로 같은 대화상자를 연다. 추가 7개 보고 시트의 현재/Project 전체 선택과 주·월 계획 선택은 기존 일정·단계·물류·견적 시트의 Project 전체 기준을 변경하지 않는다.

현재 선택은 활성 방문의 조회 완료 상태, 실제 query와 이동 binding, 대상 report의 원장 fingerprint·기간·기준일·환산 정책을 확인한다. exact Assignment 이동의 원래 binding을 포함하고 DTO 전용 환산 metadata는 query input에서 제외한다. Project 전체는 확인된 대상 context만 보내고 분류·Task·WBS·Milestone·검색·상태·exact 범위는 적용하지 않는다. 확인된 기간·기준일·환산 정책은 유지하며 사용자 화면 조건·복귀 기록·캐시는 바꾸지 않는다. 대상 보고서 문맥과 원래 이동 출발 문맥은 따로 표시한다.

리소스 보고서 내보내기는 원래 report의 Project revision을 사용하며, 최신 Project GET으로 과거 보고서 revision을 바꾸지 않는다. stale 응답은 옵션과 기존 확인 증거를 보존하고 생성을 잠근다. 성공 조회마다 부여한 receipt를 Project·visit·query·binding과 묶어 같은 요청에서는 서버 stale 당시보다 새로워지고 사용자가 현재 보고서를 명시적으로 확인해야 잠금을 해제한다. 같은 cached report의 확인만으로 재생성하지 않는다. 실제 다른 Project 또는 새 visit·query·binding의 ready 조회는 이전 방문의 큰 receipt와 비교하지 않지만 사용자 명시 확인은 동일하게 요구한다. 접이식 근거에서 실제 이름·안정 ID·분류·검색·상태·활성 조건·시간대·세 revision·Task/Assignment와 exact 범위를 확인한다. pending 중복 제출과 늦은 다운로드를 generation·활성 방문·query·binding·원장·옵션으로 차단한다. 전체 JSON 요청이 UTF-8 8 KiB를 초과하면 배정 목록을 절삭하지 않고 명시적으로 실패한다. Readonly 조회·내보내기는 기존 서버 권한 계약을 유지한다.

공수 미설정 진단의 기간 밖 Assignment는 `조회 기간 밖 · 원래 배정 기간 기준`을 표시한다. 원래 실효기간·근무일·null 공수를 현재 조회 기간의 공수 부분합처럼 표시하지 않는다. Export 종료 시 Resource trigger가 숨겨지거나 제거되면 현재 visible tab 또는 일반 Export 버튼으로 focus를 복원한다. 실제 브라우저와 원격 CI 판정은 별도 실행 증거로 기록한다.

내보내기 대화상자의 재조회는 Resource 화면과 같은 stale 해제 경로를 사용한다. 상세 snapshot 409 뒤 동일 snapshotId가 다시 조회되어도 새 receipt와 사용자 명시 확인으로 복구할 수 있다. 기존 펼침·선택 초기화는 stale 상태에만 적용한다.

일정에서 Resource 또는 물류 workspace로 이동할 때 활성 Gantt의 공개 viewport와 원본·인스턴스·동기화 generation을 보존한다. 숨은 DOM의 0을 저장값으로 덮어쓰지 않는다. 복귀는 기존 공개 Core resize/scroll 경로를 사용하며 원본·조건·scale·열폭·gridWidth가 달라지거나 Gantt pointer/wheel/keydown 입력이 발생하면 대기 중 복원을 취소한다. 공개 API에는 layout settled 보장이 없으므로 앱이 소유한 timeline 정리와 RAF 뒤 필요한 가로 범위를 준비하고 한 번 복원한다. 기존 Task 날짜·scale 선택·Gantt 인스턴스는 변경하지 않는다.

2026-10-08 설치 SVAR React Gantt Core2.7.3에서 [exec](https://docs.svar.dev/react/gantt/api/methods/exec/), [scroll-chart](https://docs.svar.dev/react/gantt/api/actions/scroll-chart/), [resize-chart](https://docs.svar.dev/react/gantt/api/actions/resize-chart/) 공개 계약과 타입을 read-only 조사했다. URL/문서 확인과 실제 Chromium의 positive·입력취소·조건변경 조작 증거를 분리한다. Core 공개 기능을 사용하며 PRO 기능/비공개 구현을 복제하지 않는다.

Core 공개 복원과 native DOM 복원은 같은 사용자 입력 취소 계약을 적용한다. 대기 중 실제 Gantt wheel/pointer/keydown이 발생하거나 source/instance/sync/조건/scale/열/grid 상태가 바뀌면 저장된 위치로 되돌리지 않는다. 작업 검색·고급 필터의 명시적 입력/변경도 최신 viewport 의도로 간주해, 브라우저 입력 캡처 단계에서 이전 peer 복원 요청과 복원 보호를 취소한다. 단순히 Gantt 밖의 Task Editor·툴바를 클릭하는 것은 의도적인 일정 위치 변경이 아니므로 동일하게 취소하지 않는다. 실제 Core/DOM 3개 RAF 안정화로 복원 성공이 확정된 후에는 별도의 제한된 네이티브 재정합 예산을 유지하며, 숨김/취소로 안정화가 중단된 요청의 보호는 즉시 정리한다. 취소 검증은 복원 attribute 유무만 보지 않고 pending 전 사용자 public·DOM 위치 각각이 완료 후에도 보존되는지 확인한다. native DOM과 Core의 1px 반올림 차이를 강제로 같게 만들지 않는다.

### Issue #529 — Resource Excel 보고서 범위 확인

- 현재 조건 확인창의 Resource·Group·Milestone·Task·WBS 선택은 사람이 확인할 수 있는 **이름(코드가 있으면 코드 포함) + 안정 ID**로 표시한다. 선택 범위가 비어 있으면 전체, 보고서 snapshot catalog에서 찾을 수 없는 ID는 ID 그대로 표시한다. 다른 Task/WBS가 동일한 이름이어도 ID로 구별한다.
- Raw unset Assignment의 Excel Quality 보고는 interactive 진단과 같은 원래 실효기간 합산 1,000,000일 제한을 따른다. 초과 시 부분 결과를 제공하지 않고 422 `REPORT_LIMIT_EXCEEDED`를 반환한다.

### Issue #529 — Gantt peer 복귀의 Core/DOM 별도 좌표

- SVAR 공개 Core `scrollLeft/scrollTop`은 자식 Gantt가 읽기 전용 callback으로 현재 값만 전달한다. 부모는 보이는 Chart의 native `scrollLeft/scrollTop`을 별도로 캡처한다. 레이아웃 반올림 등으로 공개 Core와 DOM에 1px 차이가 있어도 Core 복원을 DOM 값으로 덮어쓰지 않는다.
- `scroll-chart`에는 캡처한 공개 Core 좌표를 사용하고 기존 DOM native 좌표는 별도 복귀 대상으로 유지한다. 공개 reader가 준비되지 않거나 유효하지 않으면 DOM 값을 Core로 대체하지 않고 해당 peer Core 복원을 취소한다. 원장/snapshot, task root/filter, Gantt instance, sync generation, 사용자 입력/geometry 취소 정책은 유지한다.


## Issue #530 통합 회귀의 사용자 조건

리소스 화면의 기간·보기·집계 순서·표시 단위를 왕복해도 고유 개인 Assignment 원장의 Grand 공수는 변하지 않는다. 복수 Group 소속의 소계는 중복 기여를 포함하므로 Grand와 합산하지 않는다. 공수 미설정은 알려진 부분합과 함께 표시하며 M/M 기준이 없으면 전환을 잠근다.

현재 화면에는 조회 기준일이나 M/D 환산값을 직접 입력하는 control이 없다. 서버 응답에 표시된 기준일·환산값·출처를 API 및 Excel과 비교해야 하며 다른 기준일의 지연 KPI를 같은 조건의 결과로 취급하지 않는다. 명시적인 `mdPerMm=20` API 조회와 화면의 환경/미설정 환산은 별도 조건이다.

통합 회귀는 합성 원장을 실제 SQLite/HTTP로 생성하고 계층·비교표·Resource Plan·Excel 명령·상위 Workspace 탭 왕복을 검사한다. 조회와 파일 생성으로 Project/Task/Link revision을 바꾸지 않는다. 로컬 Chromium 증거와 PR의 원격 전체 회귀는 별도로 판정한다.

상세/report에서 stale를 확인한 경우 Excel Dialog는 열어 조건을 검토할 수 있다. 리소스 보고서를 포함한 생성은 현재 보고서 확인 전 로컬 handler에서 안내하고 POST를 보내지 않는다. 이 로컬 사전 차단은 실제 Excel POST의 409/412 응답으로 해당 증명이 거부되어 생성 버튼을 잠그는 상태와 구별한다.

Resource 임시 범위 이동의 각 반환 단계는 당시 일정의 SVAR public 좌표와 native scroll 좌표를 독립된 불변 기록으로 보관한다. 원래 보기와 전체 해제는 복귀 대상 단계의 기록을 사용하며, 떠나는 임시 일정의 위치로 원본을 덮어쓰지 않는다. 동일 canonical snapshot 객체, Project·scope/filter, reset 세대, 실제 API reader identity 및 scale/grid/columns/viewport 조건이 맞는 명시적 frame 귀환만 기존 canonical queue에서 새 복원 요청을 만든다. 복원 전에 사용자가 일정에 입력하거나 조건이 바뀌면 Core와 native 복원을 함께 취소하고 사용자 위치를 유지한다. 일반 탭 전환과 일반 필터 변경의 기존 취소 계약은 유지한다.

동일 1440×900 window에서 scope 반환 시 실제 Gantt root 높이가 532px에서 504px로 바뀌는 정상 배치를 확인했다. 원본과 target의 절대 높이 동일성을 요구하지 않고, 원본 window 크기·fullscreen host·scale/columns/grid/root 폭 조건을 유지하면서 target canonical filter 적용 후 보이는 root 크기를 해당 복원 요청의 기준으로 삼는다. 이후 geometry·입력·canonical 세대 변경은 복원을 취소하며, 움직이는 배치를 계속 재캡처하지 않는다.

Issue #530의 추가 직접 경로는 실제 API로 T1과 개인 Assignment2개의 기간만2026-09-28~10-02로 이동한 명시 파생 원장에서 검증한다. M1 원인→정확한 Resource(T1/Assignment2,known7.5 M/D)→지연 KPI1→정확한T1 일정→원래 Resource 지연 상세→원래 M1 원인·검색·기간·focus의 두 단계 LIFO 복귀와 조회 전후 canonical/revision 불변을 확인했다. 실제 server asOf2026-10-08과 해당 report scope/환산을 사용하며 공통 기본11.5 M/D 원장과 파생 조회 context를 혼합하지 않는다. Source-bound report/detail은 같은 binding의 POST query로 대조하며 binding 없는 GET fallback으로 범위를 확대하지 않는다. [실행 증거](../output/playwright/issue530/cross-flow-evidence.json)는 제품4개·fixture/helper 불변, 기존spec32,454byte prefix 보존, 추가case1건12.0초PASS를 기록한다.

## Issue #538 — 새 프로젝트 생성 화면 Skip Link와 키보드 순서 보완

새 프로젝트 생성 화면에서 `본문으로 바로가기`를 누르면 native anchor의 `main#main-content` focus를 유지하면서 두 생성 방식 탭의 순차 `tabindex`를 즉시 -1로 변경한다. 다음 Tab은 현재 활성 폼의 첫 컨트롤로 진입해야 한다. 해당 폼에 focus가 들어오면 선택된 탭의 roving `tabindex=0`를 복원하고 이후 ArrowLeft/Right/Home/End 탐색은 이전과 동일해야 한다. Client handler 등록 준비는 E2E에서 `data-skip-link-ready`로 구분해 SSR 탭 DOM 표시만으로 hydration을 추론하지 않는다. `#121` App Shell Skip Link와 `#264` 초안 보존 및 inactive panel 금지는 유지한다. 권한·저장 API 변화는 없다.
## Issue #549 — Timeline 공통 모델과 현재 UX 보존

이 절과 아래 #550/#551의 당시 current/target 및 기본 ON·일시 표시 설명은 기존 기술 실험의 이력이다. 현재 #552 후보는 이 문서의 최신 marker-OFF 절을 따르며 기본 ON/임시 날짜 ON을 활성화하지 않는다.

현재 `TaskFilterState.types`는 React 메모리와 scope별 Map에 보존하며 URL/localStorage에 저장하지 않는다. MT1은 표시 preference v1의 기본 ON 정규화와 types 변환 함수를 제공하지만 현재 화면에 적용하지 않는다. Task-only를 새 OFF로 자동 이식하지 않고 mixed 조합은 Milestone 유형만 제외하며 나머지 조건을 보존한다. Milestone-only는 원래 조건을 보존하고 Dashboard/명시 유형 해제 호환 UI를 후속 MT4에서 제공한다. OFF 날짜 조회의 일시 표시와 복귀 OFF, 사용자 toggle만 저장하는 계약도 후속 연결 대상이다.

#399의 단일 Summary `rootTask` scope와 현재 작업 선택/Editor/clipboard/viewport를 유지한다. #497 복합 scope/Milestone root를 구현된 기능으로 간주하지 않는다. 숨은 Milestone은 Summary roll-up/전체 subtree 명령과 canonical JSON/Excel/이미지 export에 계속 포함한다. 새 Timeline 조회 선택은 native 작업 다중 선택과 분리하며 가시 일반 작업 교집합만 강조한다. [상세 계약과 기술 gate](MILESTONE_TIMELINE.md)를 따른다.



## Issue #550 — Milestone Dashboard 관리

기존 Dashboard의 평면 목록은 canonical 적용 예정일/externalId/taskId 순이며 보고 population·KPI·조회 조건을 보존한다. 조회 144px 열의 관리 버튼으로 상세/소속/관계/ID 복사와 허용 단일 복사·삭제·날짜/소속 일정 이동을 제공한다. 편집 모드의 Milestone 추가는 현재 Summary나 WBS scope와 무관한 프로젝트 root append이며 작은 name/date form 후 같은 Editor를 연다. 저장 성공의 유일한 새 canonical ID를 확인하며 동명이나 배열 순서를 추측하지 않는다.

표는 최소 1052px 가로 예산과 480px 내부 세로 scroll, 좁은 폭 toolbar reflow를 사용한다. native modal/키보드/초안 폐기 확인/pending 닫기 보호를 유지한다. Editor·관계 닫기에서 실제 보이는 Dashboard trigger를 복원하며 삭제/갱신 뒤에는 검색·추가·heading fallback을 사용한다. 401/412/network와 revision 변경은 초안을 보존하고 자동 저장/재전송하지 않는다. 조회 전환의 Gantt instance와 기존 scope/filter/viewport 경계는 유지한다. 명령별 권한과 비지원 범위는 [Milestone Timeline](MILESTONE_TIMELINE.md#issue-550--기존-dashboard의-독립-관리-진입)을 따른다. #549 Week header FAIL의 #551 활성화 gate와 현재 M행/빠른 보기 유지 계약은 변경하지 않는다.


열린 관리 메뉴의 대상이 외부 canonical 삭제 또는 보고 population 변화로 사라지면 메뉴 ID를 폐기하고 현재 Project의 보이는 Dashboard fallback으로 focus를 복원한다. 같은 대상이 재등장해도 메뉴를 자동으로 열지 않는다. 실제5폭 geometry는 표 header/body 경계 차이0px, 문서폭=viewport, sibling/button/toolbar/focus-owner containment ±1px와 표 키보드 scroll을 검증한다. 모달 screenshot의 폭만으로 표 전체 geometry를 PASS로 간주하지 않는다.

#550 관리 대상 소멸은 자식 commit 전 현재 컴포넌트 state에서 ID를 폐기하며 focus만 한정된 RAF로 분리한다. 대상의 RAF 전 복귀로 메뉴를 자동 재개하지 않는다. 같은/다른 ID의 명시 열기는 오래된 focus를 취소한다. 삭제 확인 취소/Escape는 외부 갱신으로 trigger가 사라져도 현재 Dashboard의 보이는 검색/추가/heading으로 복귀하고 삭제 요청을 보내지 않는다.


Issue #550 통합 보완: 412 생성 충돌 후 초안은 보존하지만 반복 제출은 비활성화한다. 세로 480px 상한은 관리 표만 적용한다.

### Issue #550 — PR CI #2368.1 용어/접근성 회귀 보완 (2026-10-10)

기존 #495의 사용자 표시 `Milestone` 용어를 새 관리 표와 기존 독립 Dashboard에 일관되게 사용한다. 표의 상세 버튼 접근성 이름은 `<Milestone 이름> Milestone 상세`, 검색 label은 `Milestone 검색`, 검색 결과 0개(프로젝트 Milestone은 존재)는 `조건에 일치하는 Milestone이 없습니다.`다. 프로젝트 전체에 Milestone이 없을 때의 `프로젝트에 Milestone이 없습니다.`와 구분한다. 관리 명령의 `Milestone 상세`도 같은 용어를 사용한다. 서버 canonical ID/조회 범위/전체 KPI·Ready·Revision·편집 권한은 변경하지 않는다.

## Issue #551 — opt-in Milestone Timeline 작업면

운영 기본은 OFF이며 기존 native M 행/빠른 보기를 유지한다. 개발 전용 기술 미리보기에서 전체 canonical Milestone 모델을 사용하는 같은 Gantt의 capability를 검증한다. 전체 목록은 Task 필터·WBS scope와 독립임을 표시한다. 프로젝트 전체 0개와 날짜 viewport 0개, 미정/invalid 날짜, 물리 화면 밖/읽기 조작 폭 부족을 구별한다. 모델이나 DOM clip을 저장·Export·전체 Gate의 모집단으로 사용하지 않는다.

앱 소유 64px sibling lane → native Grid/date header → Task 행 순서이며 native 헤더 아래 삽입이 아니다. 숨은 peer 탭도 ON의 공간을 유지하고 marker만 숨기며 OFF만 64→0으로 반환한다. 같은 wrapper/key/API를 유지한다. Chart-only는 Core 고유 42px rail을 제외한 실제 전체 plot과 같은 원점/폭, 개발 실험의 Grid-only는 lane 없음이다.

이름/상태의 두 줄 160×44px control과 원래 날짜 tick을 분리한다. 이름은 제한 폭에서 축약하고 accessible label 및 정확한 ID의 기존 Editor/50개씩 묶음 목록에서 전체 값을 제공한다. 묶음은 N개 Milestone+동일일/근접 날짜 범위다. outline 3px+offset 3px(외곽 6px)+양쪽 2px 여유가 겹치면 묶고 control만 8px/전체 목록/owner/window clip 안으로 clamp한다. 390px의 최소 720px 작업면은 native owner 가로 scroll로 접근한다. glyph만 남겨 이름을 없애지 않으며 폭 부족 시 전체 목록으로 안내한다.

Lane Left/Right/Home/End roving Tab 1개, Enter/Space; 묶음 Up/Down/Home/End/Tab/Escape를 사용한다. 같은 Editor는 actual trigger를 보존하고 끊긴 marker/item에는 보이는 전체 목록/일정 작업면으로 복귀한다. OFF가 열린 Editor의 dirty/pending 초안을 폐기하지 않는다. focus/hover/별도 조회 선택에서 derive한 guide 하나는 pointer-events:none이며 Task 선택/clipboard·native pointer/context menu를 가로채지 않는다.

Week는 실제 Monday→next Monday 셀의 포함 Gregorian 월·연도 span과 ISO 주차를 구별한다. Day의 기존 월/일 의미는 유지한다. 2199-12-31의 2200 exclusive-end metadata는 표시 전용이며 해당 주 전체 Calendar 근무일은 미산정 사유를 표시한다. 원래 native 월 셀 오류를 고쳤다고 표기하지 않는다. 상세 current/target/compatibility와 검증 경계는 [Milestone Timeline](MILESTONE_TIMELINE.md#issue-551--opt-in-lane와-공개-week-구간-표시)를 따른다.

#551 최신 로컬 검증은 동일 source Chromium17/17 PASS(46.4s), 직접 관련 Unit29 PASS, typecheck/변경 lint PASS다. [선별 실행 계약](../output/playwright/issue-551/review-selected/execution-contract.json)에 실행 시각·source SHA와 최초 FAIL/경고 범위를 구분한다. 로컬 결과는 독립 QA 및 원격 quality/e2e/docker를 대체하지 않는다.


## Issue #618 — 물류 Target 구성·원본 Task 왕복

기존 물류 구성에 Target 하위탭을 추가한다. 검색→목록 선택→상세→구성 composer→검토/저장 흐름으로 Gantt 작업 면적을 유지한다. Target 상세의 관련 작업은 동일 canonical Task ID/WBS 경로로 공통 Task Editor를 열며 물류탭을 강제 일정탭으로 바꾸지 않는다. 닫으면 같은 Target 검색/선택·focus로 돌아온다. WBS 물류 연결에서도 Target 상세로 이동할 수 있다. 저장 후 공통 canonical 재조회와 revision으로 목록·상세·작업 정보 정합성을 유지한다.

공정/WorkArea, whole/subset 구성과 subtree 변경에는 관련 대상/영향 정보를 표시한다. 기존 instance 재사용과 신규 생성을 구분하고 공유 사용처를 표시한다. 조회용 Target grouping이 WBS parent를 바꾸지 않으며 Gantt instance/scroll/selection/scale/column/fullscreen은 기존 workspace/canonical/viewport 경로를 유지한다. 별도 Gantt·viewport writer·query-only mutation은 없다.

F4의 실제 관리자 inline 등록은 별도 세션을 확인한 후에만 활성화한다. WorkArea/유형/공정 기준정보는 별도 저장이며, 새 Project 공정 생성과 occurrence 매핑은 순차 transaction이다. 부분 성공은 남은 공정과 revision을 안내하고 Target 초안은 유지한다. 이 흐름에서 저장된 정확 revision은 `변경된 기준정보 적용`을 눌러 채택하며 외부 변경을 자동 승인하지 않는다. 공유 원본 수정은 usage·subset 유효 대상 확인 후 명시 저장한다.
## Issue #621 — Resource–Target 분석에서 편집·복귀

기존 상위 `리소스` 탭 안에서 Group/Resource→Target 계층, Target→Group/Resource 역방향 및 Group/Resource×Target 교차표를 제공한다. 별도 Workspace·Resource 원장·Gantt 인스턴스를 만들지 않는다. Target/기간/검색을 먼저 표시하고 추가 축은 고급 필터로 펼친다. 총계·헤더는 조회용이며 표시 grouping을 WBS 구조 변경으로 해석하지 않는다.

실제 Task·Assignment 편집은 Workspace의 공통 Editor를 사용한다. Assignment는 개인과 배정 ID를 명시하고 기존 Resource 편집 경로로 들어가며 Target 구성은 물류 composer로 구별한다. Editor가 숨겨진 일정 panel 안으로 이동하지 않도록 기존 상위 렌더링과 origin/focus 계약을 재사용한다. 조회·전환·취소만으로 server mutation을 발생시키지 않는다.

Resource→일정→Resource 복귀는 기존 drill/return frame과 단일 viewport coordinator를 사용한다. 같은 의미의 조건·보기·펼침·페이지·선택은 가능한 유지하며 새로운 사용자 입력보다 오래된 복원을 우선하지 않는다. 저장으로 report identity가 바뀌면 이전 결과의 상세/편집을 잠그거나 새 snapshot을 조회한다. 필터에 맞지 않게 된 출발 행에는 과거 focus를 강제하지 않고 사유와 유효한 컨트롤을 제공한다. dirty/pending/stale·401/409/412의 초안과 재조회는 기존 guard를 따른다.

Resource 재활성화의 focus는 이전 cached ready가 아니라 현재 보고서와 정확 상세의 새 조회 완료를 확인한 뒤 한 번 복원한다. 새 조회가 상세 행을 교체하는 동안 이전 행의 편집 명령을 잠근다. 그동안 사용자가 검색·keyboard·pointer/wheel 입력을 하면 오래된 복귀 요청을 취소한다. 준비 실패·범위 소멸 시 유효한 복귀 컨트롤을 사용하며 Gantt를 재생성하지 않는다.

긴 이름과 다열 표는 table-owned scroll로 처리한다. 390/768/1024/1440/wide의 keyboard·Escape·복귀 focus·내부 overflow와 같은 Gantt instance를 별도 검증하며 실제 결과는 [#621 Work Packet](exec-plans/active/ISSUE_621.md)에 기록한다. GSC 전체 수용·main/릴리스 검증과 구별한다.

## Issue #667 — 저장 결과 불명확 시 명시적 복구

작업 저장 오류 뒤 최신 서버 snapshot을 확인하면 같은 Gantt 인스턴스에서 실제 Core의 순서·계층·날짜·관계를 정합하게 복구한다. 서버가 저장했는지 확인할 수 없고 최신 조회도 실패하면 저장 결과를 확인할 수 없다는 안내와 `최신 상태 다시 조회` 버튼을 표시한다. 확인 전 충돌하는 추가 편집·저장은 잠그며 초안은 유지하고 저장 요청을 자동으로 다시 보내지 않는다. 명시적 조회 성공 뒤 최신 canonical을 적용하고 편집을 재개한다. 권한 만료는 기존 읽기 전용/잠금 해제 정책을 따른다.

일정/Resource/Calendar 왕복·검색·동일 DTO 재조회는 불필요한 remount를 만들지 않는다. data receipt와 viewport 정착은 별개이며 실제 사용자 입력이 이전 복원보다 우선한다. 이 공통 연결은 #552의 native Milestone 행 제거·marker 활성화를 포함하지 않는다. 실제 검증과 미검증은 [#667 Work Packet](exec-plans/active/ISSUE_667.md)에 기록한다.

저장 전에 시작한 이전 조회가 늦게 도착해도 저장 결과 불명확 안내나 편집 잠금을 해제하지 않는다. 현재 요청의 최신 서버 확인만 복구를 확정한다. Editor의 재조회·취소는 사용할 수 있지만 UNKNOWN의 추가 저장과 하위 편집은 잠근다.

화면을 숨겼다가 일정으로 복귀할 때는 이전 visible session의 완료 영수증을 현재 복귀의 근거로 재사용하지 않는다. 새 visible 관측 뒤 실제 정착을 확인한다. 다른 탭의 최신 확인이 진행 중이거나 실패하면 실패 mutation의 UNKNOWN 잠금을 유지하고, 최신 성공 조회만 해제한다.

#667 반복 삭제 거부 후 canonical 조회가 stale/실패면 기존 확정 삭제를 보존하면서 UNKNOWN 잠금을 유지한다. 테스트 외부의 API 조회나 편집 session 재활성화만으로 성공 복구를 추론하지 않는다. UI의 명시적 최신 상태 재조회가 현재 snapshot을 수용한 뒤에만 다음 삭제를 허용하며 같은 Gantt 인스턴스·접힘·scale·viewport를 보존한다.

#667 종합 회귀 보완: 다중 Copy/Paste 뒤 canonical 데이터·Link 보존과 viewport 보존을 별도로 확인한다. 원래 가로 위치는 실제 copy dispatch 시점에 캡처하고 검증된 성공 canonical revision·현재 U2 proof에 연결해 기존 Coordinator로 한 번 복원한다. 늦은 저장 응답이 새로운 사용자 입력 권한을 만들지 않으며 pending 중 실제 wheel·filter/reveal·API 교체·UNKNOWN이면 과거 위치를 복원하지 않는다. 기존 same-instance·열폭/scale/접힘·정확한 scroll 검증을 완화하지 않는다. 원본46→0 FAIL·보완·미검증은 [종합 분석](ISSUE_667_FAILURE_ANALYSIS.md)을 따른다.

#667 Resource 복귀의 보존 대상 X는 실제 Core/native가 일치한 캡처다. 복귀 시 두 수용 범위가1px 다르더라도 Core exact 목표를 낮추지 않는다. retained 날짜축과 양쪽 범위를 기존 단일 Coordinator/U4에서 준비한 뒤 현재 projection과3실제 프레임 정착으로 완료한다. 미확인 geometry는 완료로 표시하지 않는다.


## Issue #667 / CI #2827 — 날짜축 전환의 프로그램 clamp와 최신 입력

Day→Week 전환 중 native scroll이 새 범위로 뒤로 제한되는 것은 새 사용자 스크롤이 아니다. 기존 단일 Coordinator/port는 등록 당시 Core와 native 좌표를 함께 기준으로 삼아 프로그램 clamp가 명시 날짜 이동을 잘못 취소하지 않게 한다. 실제 wheel/pointer/keyboard 최신 입력은 이전 자동 복원보다 우선한다. Task/Link/Calendar·revision/서버 요청·scale 표시/인스턴스·좌표 허용 오차는 변경하지 않는다.

Week Header의 Escape는 Tooltip을 닫고 해당 셀 focus를 유지한다. 날짜 가상화가 같은 DOM 셀을 재사용하더라도 단순 `.focus()` 재호출은 새 focus 진입이 아니다. CI oracle은 보이는 기존 Week control로 이탈한 뒤 날짜 셀에 재진입해 기존 ISO/포함월 내용을 확인하고, Escape 닫힘과 focus 유지도 검증한다. 새 Tooltip 자동 재개 정책을 만들지 않는다. 증거는 [별도 실패 분석](ISSUE_667_FAILURE_ANALYSIS.md)에 보존한다.

## Issue #552 — marker-OFF WBS와 명시 관리 경로

전체 프로젝트·사용자 필터 없음은 기존 `visibleTaskIds=null` 의미를 유지한다. Milestone 제외는 separate projection의 표시 authority가 수행하며, 파생 WBS ID 집합을 사용자 query/filter identity로 전달하지 않는다. 그래야 일반 Task 추가가 조회 변경으로 오인되어 Native Add 복원을 취소하지 않는다. 선택 gesture의 ordinary WBS ID 집합은 별도로 유지하여 숨은 M을 선택/Task clipboard에 넣지 않는다.

Dashboard의 Milestone KPI(완료·임박·지연 등)와 미완료 직접 선행 Milestone 원인은 숨은 native 행으로 이동하지 않는다. 단일 원인은 동일 canonical ID의 상세에서 확인하고, 여러 Milestone의 KPI는 현재 Dashboard 관리 목록의 정확 ID 선택으로 확인하고 지표 선택 해제 경로를 제공한다. 원래 조회 조건은 보존하며 조건 밖/삭제된 ID와 실제 표시 수를 구분한다. 일반 Task coverage/bucket과 정확한 소속 Task의 일정 이동·source 조건·복귀 정보는 유지한다. Milestone 집합을 일부 대상이나 전체 Task로 암묵 대체하지 않는다.

일정의 native 행/Bar는 Summary/일반 Task이며 M 행·대체 endpoint는0이다. Milestone 표시 Toolbar toggle·프로젝트 기본 ON preference·임시 날짜 ON을 제공하지 않고 상단 lane/marker/guide·예약 높이도0이다. #551 개발 opt-in은 제품 활성화와 구별한다. 이전 #549~#551의 ON 공간/표시 설정 설명은 당시 실험 계약이며 이번 UI authority가 아니다.

Milestone 날짜 요청은 현재 Dashboard의 정확한 ID 상세와 소속 일반 Task 탐색을 명시 안내한다. 숨은 M 행 선택·M 날짜용 scroll/range extension은 실행하지 않는다. 소속0/미정 날짜/조건0/legacy M-only는 서로 다른 상태다. M-only는 원 조건과 이유를 보존하고 Dashboard 열기 또는 사용자가 유형만 해제하는 선택을 제공한다. Dashboard 조건·dirty/pending/readonly/401/412·실제 visible trigger focus와 원래 peer 문맥을 유지한다.

Summary full subtree/숨은 M·Link·Membership·Summary 파생·Ready/Completed·Resource/Target·Export는 표시와 독립이다. Copy/Delete 확인과 서버 완료/관계/Assignment Copy 잠금은 그대로다. invalid Summary scope의 삭제/M drift·같은 instance hidden/inert·명시 전체 프로젝트 복귀 및 Dashboard peer의 hidden paint를 보존한다.

canonical 재조회·작업 추가·peer 복귀·filter0/Day/Week·resize는 #667의 단일 공통 정합성 경로가 담당한다. 과거 #552의 별도 resize/date reveal/동기화 보완을 신규 authority로 추가하지 않는다. WBS legacy 복구는 `NEXT_PUBLIC_GANTT_WBS_MODE=legacy` 재빌드/재배포이며 marker OFF는 유지한다. [최신 Timeline 계약](MILESTONE_TIMELINE.md#issue-552--wbs와-milestone-표시-분리)과 [현재 검증 계획](TEST_PLAN.md#issue-552--marker-off-기준선-재검증)을 따른다.

### #552 기존 유형 전환과 작업 필터 보존

Milestone native 행을 숨겨도 기존 Task↔Milestone leaf 유형 전환은 제거하지 않는다. Dashboard의 정확한 Milestone ID 관리 메뉴에 `일반 Task로 전환`을 제공하고 기존 `saveTaskHierarchyCommand({kind:"convert",taskId,targetType:"task"})`와 `performTaskHierarchyCommand` HTTP gateway를 재사용한다. readonly/pending/UNKNOWN·완료 Milestone·Link endpoint·소속 참조 및 기존 자식/날짜 guard를 유지하며 별도 domain/API 정책이나 우회 mutation을 추가하지 않는다. 성공은 서버 canonical 응답으로 같은 ID의 일반 Task WBS를 갱신하고, Dashboard에서 대상이 사라지면 기존 가시 heading focus fallback으로 돌아간다. 다른 조건 때문에 일반 Task가 안 보이면 그 조건을 자동 초기화하지 않는다.

허용되는 leaf의 Task→Milestone→Task 왕복은 같은 canonical Task ID/externalId·parent/sibling order와 서버 revision 진행, 부모 소속의 기존 상속 재계산 결과를 검증한다. 변환을 위해 기존 Membership/Link를 임의 삭제하지 않으며 보호된 대상의 거부는 원본·revision 불변이어야 한다.

일정 Toolbar의 `전체 | Task | Milestone` 빠른 보기 3종은 모두 제거한다. 고급 유형 선택에는 Summary/Task만 제공하고 새로운 M 조건을 만들지 않는다. 이미 메모리에 남은 legacy M-only는 빈 WBS와 Dashboard 열기/유형 조건만 명시 해제를 제공하며 검색·다른 필터·scope를 유지한다. Milestone 표시 toggle로 대체하거나 자동 전체 작업으로 복구하지 않는다.

## Issue #719 — Workspace 설명과 도움말

Milestone·리소스·물류 구성의 교육용 고정 문단은 인접 도움말로 옮기고 현재 선택/전체 범위·날짜·환산·합산 제한은 짧게 유지한다. 도움말은 readonly에서도 접근 가능하며 canonical mutation·필터/드릴다운·Editor/Gantt instance·viewport·선택·marker-OFF 정책을 변경하지 않는다. 로컬 UI 상태가 권한 근거가 되지 않는다. loading/stale/401/412/network 오류와 복구 action은 기존 지속 피드백을 사용한다.

공정 없는 설비 추가의 선행 공정 차단은 #917에서 폐기한다. 편집권·유형 catalog/loading/stale 조건을 충족하면 공정0에서도 기존 `+ 설비 추가` editor를 연다. 주 관리 공정은 선택이며 공정이 있어도 신규 기본은 `공정 미지정`이다. 기준정보의 사용 중 code 잠금 이유와 저장/최신 조회에 따른 미저장 입력 교체 안내는 유지한다. [Work Packet](exec-plans/active/ISSUE_719.md)에서 실측·미검증 환경을 구별한다.


### Issue #725 — 표 내부 스크롤과 접근성 이름

공정/WorkArea 관리표의 넓은 내용과 접근성용 숨김 이름은 동일한 내부 scroll owner에 속해야 한다. absolute 숨김 label의 위치 기준도 표의 scroll owner 안으로 결속하여, 마지막 열이 화면 밖에 있어도 문서 전체를 넓히지 않는다. 기존 프로젝트 정보 disclosure의 열기·Escape·focus 동작은 유지한다. 실제390/768/1024/1440/1920px 검증과 최초 실패·진단 가설은 [Work Packet](exec-plans/active/ISSUE_725.md)에 구별한다.

## Issue #717 / #724 — 상위 Navigation 탭의 키보드 포커스와 하위 화면 보존

Workspace 상위 메뉴 `일정 / 대시보드 / 기준정보`의 Tab은 선택 상태(`aria-selected`), 실제 키보드 focus(`document.activeElement`), focus-visible ring·scroll 노출을 **각각** 유지해야 한다. 단지 선택된 탭이어도 keyboard focus가 body로 이탈한 경우 UX 충족으로 보지 않는다.

사용자가 이미 Dashboard 화면을 보고 있는 상태에서 비활성 상위 `일정` tab에 keyboard-focus를 두고 `ArrowRight`로 다시 `대시보드`를 선택하면 **현재 활성 하위 보기**(예: Milestone)를 유지한다. 이전 다른 하위 보기(예: 공정&WorkArea) 저장 값으로 암묵적으로 바꾸지 않는다. 반대로 실제 다른 상위 section에서 Dashboard로 진입할 때는 최근 저장된 하위 보기를 복원한다. React 화면 전환 전 primary tab의 focus를 확보하고, 지연된 focus 복원이 그 뒤의 사용자 조작·Dialog에 끼어들지 않아야 한다. 동일 Gantt instance/Chart 높이·scroll·Task scope·canonical revision/권한/readonly·데이터/필터·URL 의미를 유지한다.

[Issue #717 테스트 계획](TEST_PLAN.md)과 [누적 실패 원장 F-012](ISSUE_717_FAILURE_ANALYSIS.md)의 390/768/1024/1440/1920px, 3px focus-visible ring·모바일 clip·정확 URL/view 및 write0 검증을 따른다. 기존 Issue #724 키보드/공통 Navigation 계약과 #719 상황형 도움말의 Escape/focus 복귀 규칙을 완화하지 않는다.

## Issue #717 — 담당자 식별 정보와 조회 실패 (2026-10-19)

설비 담당자와 시스템 PI 편집의 선택된 인력은 이름을 우선하며, 동명일 때 코드/ID 보조 문맥으로 구분한다. 선택한 원본 ID·코드 전체는 별도의 식별 정보에서 확인·복사할 수 있다. 리소스 catalog 조회 실패 시 canonical 배정의 이름·코드만 사용하고 과거 catalog cache를 섞지 않는다. 식별 정보 조회는 가능하지만 기존 저장·추가·삭제·주 담당 변경은 catalog 재조회 성공 전까지 차단한다. 정확한 선택값과 If-Match는 표시 변경으로 바뀌지 않는다.

## Issue #731 M-001 — KPI 원본 기준정보 행의 화면 전환 후 포커스 안정성 (2026-10-19)

대시보드 KPI 구성·연결 진단의 공정/WorkArea/설비/물류 시스템 '원본 구성 보기'는 같은 Project의 정확한 canonical 기준정보 `kind/id`와 revision을 가진 master 화면으로 전환한다. 상위 WorkspaceScreen과 하위 Logistics subview의 React commit이 완료된 뒤 실제 연결되고 가시인 대응 행에 keyboard focus를 인계한다. click-time rAF 한 번만 호출하는 것으로 인계 완료를 가정하지 않는다. 원래 row `tabindex=-1`, 원본 이름/전체 식별자, 실제 scroll-to-focus를 유지한다.

WorkArea는 등록된 owner 공정 행으로 이동한다. 가려진/비활성/필터 밖/삭제·revision 변경된 원본은 임의의 다른 행에 focus하지 않고 원본 상태를 확인하도록 한다. 닫힌 화면/비활성 패널/늦은 이벤트는 최신 사용자 focus를 훔쳐서는 안 된다. KPI로 돌아올 때 출발 진단 버튼을 우선 복원하고 유효하지 않으면 기존 안전한 summary/상위 view fallback을 따른다. 이번 교정은 UI/UX 기존 focus 규칙을 구체화한 Delta B로 전역 `DESIGN.md` 신규 규칙이 아니라 해당 기능 문서와 테스트에 기록한다. [Main CI M-001 및 회귀 증거](ISSUE_731_FAILURE_ANALYSIS.md#8-m-001--731-병합-후-main-ci-30021-kpi-원본-공정-포커스-복원-실패-2026-10-19).

## Issue #731 F-004 — 새 사용자 포커스가 기존 master 행 자동 복원보다 우선 (2026-10-19)

KPI 진단에서 공정·WorkArea→owner 공정·설비·물류 시스템 원본을 열 때, React commit 뒤 제한된 프레임 안에 정확한 연결/가시 master 행으로 키보드 포커스를 인계한다. 다만 해당 행이 아직 표시되지 않거나 비활성이라 **대기 중**일 때 사용자가 검색창, ‘KPI로 돌아가기’, workspace 탭 등 어느 화면 영역의 **새로 연결되고 가시이며 enabled인 초점 대상**으로 이동하면 이전 자동 인계는 즉시 폐기된다. `#panel-processes` 내부 컨트롤만 사용자 입력이라고 해석해서는 안 된다. 유효한 원본 트리거/정확 row와 일시적으로 body로 이동한 경우는 기존 포커스 시도·복구 계약을 유지한다.

공정 원본은 정확 id/revision/view/row의 접근성·이름을 검증하고 검색/돌아가기/새 선택을 늦은 rAF가 덮지 않는다. 단순 `toBeFocused`와 별개로 검색과 복귀 버튼에 포커스를 명시 이동시키는 E2E 음성 사례를 유지한다. 테스트 단언·시간초과·기존 업무 원본/권한/조회 조건을 완화하지 않으며, 신규 전역 시각 디자인 규칙 없이 기존 interaction/focus 원칙의 Delta B를 확장한다. 증거는 [#731 원장 F-004](ISSUE_731_FAILURE_ANALYSIS.md#9-f-004--pr-748-full-ci-30041-qa-final-p1-review-및-패널-바깥-포커스-가로채기-2026-10-19).

## Issue #732 — Milestone 전용 동적 관점

`대시보드 → Milestone`은 전용 계층 요약과 기존 Milestone 관리 Dashboard를 함께 제공한다. 기존 `Milestone 추가`, 검색·기간·상태/임박 조건, KPI/전체 상태 표, 삭제 보호·소속·관계·Ready/Blocked/명시 Completed와 정확 Task 일정/리소스 이동을 유지한다. 계층 기본은 Milestone 단독이며 예시나 구성기로 하위 축을 추가·삭제·순서 변경한다. 공정→WorkArea→설비/물류 시스템 형제→리소스 및 리소스→공정은 시작 예시이며 고정 보고서가 아니다.

계층의 선택 작업 범위와 전체 Gate는 다른 분모다. 같은 Milestone의 선택 E1 작업만 완료돼도 외부 E2 작업/직접 선행이 미완료면 전체 Gate가 막혀 있다. Completed는 기존 Editor에서 명시 저장한다. 날짜 미정, 전체 소속0, 조건 밖 작업0, 개인 미배정과 물류 미연결을 구별한다. 조회 행/소계의 Task·공수는 중첩 가능하고 Project 총계는 서버 고유 합집합을 사용한다.

생성 성공 후 같은 새 Milestone ID의 기존 Editor를 연다. 현재 조건으로 목록에서 제외될 수 있다는 안내를 제공하고 목록 조건을 자동 초기화하지 않는다. 저장·취소 후 원래 Dashboard/유효 trigger로 초점을 복원하며 trigger가 사라지면 현재 관리 검색·추가 버튼·제목 순으로 유효한 대상을 찾아 복원한다. 원본/Task/Assignment 명령은 동일 snapshot의 정확 경로를 검증한 뒤 기존 editor host로 연결한다. readonly/dirty/pending·401/412/stale·필터 탈락을 새 우회 흐름으로 해결하지 않는다. marker OFF와 native Grid/Chart Milestone 행 분리, Gantt 인스턴스/viewport writer는 그대로다.

세부 보존표·검증 상태·문서 영향은 [#732 Work Packet](exec-plans/active/ISSUE_732.md)을 따른다.


## Project Issue 상위 탭 (#838–#840, #846, #849, 2026-10-29)

프로젝트 상위 탭은 일정 / **Issue** / 대시보드 / 기준정보다. Issue는 일정/Gantt의 새 Task 유형이 아니라 프로젝트별 독립 문제 원장이다. 생성/상세 편집과 필터·페이지·조회 결과는 Issue 탭 자체가 소유한다. 다른 탭으로 이동해도 기존 Gantt instance와 뷰포트 상태를 보존한다.

Issue 탭: 삭제되지 않은 전체 Issue 총건수·완료/진행 중/등록 건수·비율(필터/페이지와 독립), 제목·내용·등록자·담당자·Task 문자열 검색, 상태 필터 기본 미완료(등록+진행 중) / 전체 / 등록 / 진행 중 / 완료(삭제 옵션 없음), 최신순 Issue명/상태/담당자/발생일/완료일 5열 목록, 10/20/50/100 페이지 크기. 검색 조건/limit 변경 시 페이지=1. #849: 신규/수정 상태 선택(등록 기본), 완료일은 완료 상태에서만 요구한다. #846: 관련 Task는 Issue 내용보다 위, 별도 링크 미리보기 없음. 신규 등록 시 비밀번호+확인/프로젝트 편집 세션, 보호된 Issue 변경·삭제 시 개별 비밀번호 확인; 레거시 무비밀번호 Issue는 관리자 명시적 초기 설정/재설정 경로 제공. 삭제 confirmation·readonly/pending/error·412/429·Escape/Tab/focus restore, 멀티라인·Task 검색 유지. Gantt 내용·선택·scroll은 변경하지 않는다. [Issue 가이드](PROJECT_ISSUES_USER_GUIDE.md).


## Issue #860 — Task를 Milestone으로 변경

Grid 행과 Chart Bar의 같은 `Convert to → Milestone` 명령은 서버 요청 전에 기존 확인 dialog를 연다. 대상 이름·기간0·운영 기본 모드의 일정 Grid/Chart 숨김과 `대시보드 → Milestone` 관리 경로를 안내한다. 확인 전 POST/revision 변경은 없고 취소·Escape는 원 trigger focus를 복원한다. readonly/linked/non-leaf·dirty/pending/변환 불가 제약은 기존 규칙을 유지하며 확인 시점의 Project/Task/revision과 잠금을 재검사한다. 저장 중 중복 요청·취소를 막고 기존 Origin/session/If-Match·task-command gateway로만 변환한다.

확정 canonical의 같은 ID가 Milestone이면 공개 projection/filter로 native Core visible rows·Grid 행·Chart Bar/숨은 선택을 함께 제외한다. legacy emergency mode는 기존 native M 표시를 유지한다. API success와 실제 DOM 정착은 별도 검증하며 무조건 remount·CSS-only 숨김·private Store/DOM patch를 사용하지 않는다. 나머지 Task/Summary의 순서·계층/파생 결과, 일반 관계·열·scale/scroll 및 Gantt instance를 보존한다.

성공 후 `Milestone으로 변경했습니다`와 `Milestone 대시보드에서 보기`를 표시한다. 클릭 전 자동 이동은 없으며 클릭 시 현재 canonical의 같은 ID/type을 확인해 기존 Milestone Editor로 연결한다. 동명/소속0·검색/날짜 조건으로 목록에 없어도 첫 검색 결과로 대체하지 않는다. 목록 조건 유지와 상세 확인/조건 변경 안내를 구분한다. 실패·401/409/412/422/500·통신 불확실은 성공으로 표시하거나 자동 재전송하지 않고 기존 canonical 재조회·복구를 따른다. 서버 날짜/소속/관계 제약을 우회하지 않는다. [검증/미검증·원장](exec-plans/active/ISSUE_860.md).

## Issue #342 — 국가 캘린더 관리

기준정보 화면 제목의 작업 영역에 있는 국가 캘린더 링크로 /country-calendar-admin을 연다. 링크는 제목과 인증 카드 사이의 별도 행을 만들지 않으며 공통 관리자 shell의 heading→content 16px 간격을 유지한다. 작은 폭에서는 제목 안에서 자연스럽게 줄바꿈하고 링크·도움말·키보드 초점이 겹치거나 잘리지 않아야 한다. 기존4개 전역 메뉴를 유지하고 국가/연도 compact toolbar·상태/출처·날짜 표를 제공한다. 파일 Preview에서 추가/변경/삭제와출처를 확인한 뒤 전체 교체를 확정한다. 날짜 수정은 공식 상태를 해제하므로 metadata 재확인이 필요하다. 대상 변경 시 dirty 확인·이전 snapshot/파일/초안 무효화, 오래된 요청/파일 응답 무시, pending 중 반복 mutation/Escape 차단을 적용한다.401은 날짜·파일 초안을 폐기하고 재인증하며 metadata 초안은 최신값 비교 전 저장을 잠근다.,412는 canonical 재조회·실패 시 잠금이다. 모달 내 오류를 표시하고 날짜 변경/삭제로 trigger가 없어지면 안전한 추가 버튼/목록에 초점을 복원한다. Project Calendar 오류에는 부족한 국가·연도를 표시하며 기존 일정이 자동 갱신된 것으로 안내하지 않는다.


PR864 REWORK3의 관리자 제목 배치는 [390px](evidence/issue342/rework3/master-auth-390.png)·[1440px](evidence/issue342/rework3/master-auth-1440.png) 및 [5폭 실측](evidence/issue342/rework3/master-auth-geometry.json)에 기록한다. 이 화면/기하 probe의 인증·목록 응답은 제어된 합성 자료이며 실제 권한·SQLite 검증을 대체하지 않는다. 실제 국가관리 인증/저장은 별도 E2E다.
## Issue #866 Phase B — 프로젝트 기준정보 선택 표시 (2026-11-05)

프로젝트 생성과 설정은 같은 선택 컴포넌트에서 현재 언어의 관리형 표시명을 사용한다. 표시명이 같은 후보는 기존 코드로 구별하며 번역이 없으면 원문 이름을 표시한다. 원본 ID·상위/하위 관계·비활성 기존 선택·폼 초안은 언어 전환과 무관하게 유지한다. 나머지 화면의 고정 문구와 관계 편집기 전수 번역은 Phase C 미완료 범위다. 실행 증거는 [#866 누적 원장](ISSUE_866_FAILURE_ANALYSIS.md)에 구분한다.

## Issue #866 — Phase C 언어 전환과 작업 상태 (2026-11-05)

언어 선택은 현재 화면의 고정 문구·도움말·접근성 이름과 읽기용 날짜·숫자만 갱신한다. Project/Task/Issue 이름·본문·사람 이름은 원문이며 관리형 이름만 현재 locale 번역 또는 원본 fallback을 표시한다. 선택 value와 링크·저장은 기존 ID/code를 사용한다. 번역명이 겹치면 code/기존 정렬 문맥으로 구별한다.

전환 때문에 navigation/query·열린 modal·dirty 초안·Gantt 인스턴스·선택·scroll·pending/stale 권한 상태를 reset하지 않는다. 번역 초안은 시작 revision과 함께 유지하며 401/412 뒤 현재 revision을 붙여 저장하지 않는다. 알림은 원문 사용자 parameter와 고정 key descriptor를 유지해 현재 언어로 재표시·복사한다. date/number input은 canonical 값을 유지한다. 장문·keyboard/focus/Escape/복원·overflow는 실제 화면 검증이 필요하며 현재 Phase C 새 Head 원격 E2E/최종 수동 UX는 NOT TESTED다. 상세 계약은 [Phase C 설계](I18N_PHASE_C.md)를 따른다.

일반 조회 Grid 셀을 더블클릭해 Editor를 여는 경우에도 클릭한 표시행을 열기 전에 포커스한다. 작업명 열이 보이면 선택 버튼, 숨겨졌으면 프로그램 포커스 Grid를 사용하며 Editor 종료 뒤 같은 rowKey/역할로 돌아간다. 가상행·source/입력 세대의 기존 복원 취소 규칙과 새 Tab 정류점 없음은 유지한다. 실제 검증은 [F898-010](ISSUE_898_FAILURE_ANALYSIS.md)에 연결한다.


## Issue #917 — 공정 미지정 설비 등록·필터

기준정보 설비의 기존 단일 editor를 재사용한다. 주 관리 공정 select는 필수 표시/검증 없이 첫 항목 `공정 미지정`을 제공하며 기존 편집은 저장된 ID/null로 연다. 저장·재열기·언어·탭 전환에서 null을 첫 공정으로 치환하지 않는다. 미지정은 정상 상태이며 빈 문자열/깨진 ID와 구별한다.

설비 목록의 공정 필터는 주 관리 공정 기준이다. `전체 공정`은 미지정도 포함하고 `공정 미지정`은 null 원본만, 특정 공정은 해당 주 관리 공정만 조회한다. WorkArea 소유 공정 필터로 재해석하지 않으며 공유 시스템 공정 필터에는 설비 전용 미지정 옵션을 적용하지 않는다. 여러 WorkArea는 주 관리 공정 선택과 독립적으로 기존 소유권 검증을 따른다.

공유 이름 우선·ko/en/vi·readonly·pending/stale/dirty·취소/확인·강한 revision·focus/Escape 규칙을 유지한다. 관련5폭 실제 Chromium/합성 PNG·geometry와 미검증 수동 UX는 [Work Packet](exec-plans/active/ISSUE_917.md)에 연결한다.

## Issue #931 공정·설비 관리

기준정보의 순서는 공정·설비 관리, 물류 시스템, 리소스다. `master.logistics`에서 프로젝트 전체 → 공정과 하위 공정 → WorkArea → 설비 유형 → 설비를 조회한다. 기존 `master.processes`, `master.equipment`, `master.targets`는 통합 목적지의 호환 키다. 일정 복귀와 대시보드 원본 이동은 기존 Workspace가 담당한다. #720 매뉴얼에서 `master.logistics`를 [공정·WorkArea 관리](TARGET_RESOURCE_USER_GUIDE.md#공정workarea-관리)에 연결한다.

## Issue #932 설비 공유 연결

- 실제 편집 가능 WorkArea의 활성 유형 메뉴에 **신규 설비 등록** 및 **기존 설비 공유 연결**을 제공한다. 공유 창에서 현재 프로젝트의 같은 유형 설비를 검색한 뒤 대상 경로와 현재 사용처를 확인한다.
- 설비의 확인된 사용 공정이 두 곳 이상이면 해당 트리 경로와 원본 상세에 공유 상태가 보인다. 같은 공정 내 여러 구역은 구역 수로 구분한다. 선택 위치와 주 관리 공정은 독립이다.
- **이 구역 연결 해제**는 선택한 관계를 해제한다. 마지막 관계가 해제되면 기존 미지정 경로에서 원본을 탐색한다. **설비 원본 삭제**는 별도 확인 및 참조 보호를 거친다.


## Issue #933 공정·설비 관리

기준정보의 M05는 `프로젝트 전체` 노드에서 검색과 독립적인 프로젝트 등록 개요를 제공한다. 전체 확장 명령은 root 메뉴에 있으며 읽기 전용에서도 동작한다. 미지정 설비는 해당 트리 가지에서 찾는다. 주 관리 공정과 실제 WorkArea 사용처는 독립적이다. 좁은 화면은 트리와 상세 사이의 기존 복귀 흐름을 적용한다. [Work Packet](exec-plans/active/ISSUE_933.md).

## Issue #936 M05 작업면 스크롤

M05의 넓고 높은 작업면은 실제 헤더와 안내 아래에서 트리와 상세에 남은 높이를 배분한다. 상세에 넘치는 내용이 있으면 오른쪽 영역에서 한 번만 스크롤하며 트리도 자신의 항목을 독립적으로 탐색한다. 낮거나 좁은 작업면에서는 상위로 스크롤 책임이 이동한다. [Work Packet](exec-plans/active/ISSUE_936.md).
