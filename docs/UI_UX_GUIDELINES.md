## Issue #935 — 오늘 버튼과 날짜 표시

일·주 전환 옆의 오늘 버튼은 키보드 Enter·Space와 터치로 실행한다. 한국어 오늘, 영어 Today, 베트남어 Hôm nay를 사용하고 현재 달력 날짜를 접근성 설명에 포함한다. 일 헤더의 숫자, 공휴일 안내와 주 헤더의 근무일 수를 유지한다. 오늘을 가리키는 선과 밑줄은 표시용이며 포인터 입력을 받지 않는다. [디자인](../DESIGN.md#issue-935--일정에서-오늘-보기)

## Issue #925 — 관계 비노출과 탐색 복귀 (2026-11-28)

관계 전용 계층·제어량·조율 진입점·숨은 dialog·fetch는 제공하지 않는다. 속성 필터는 System Type·공정 scope·PI/Developer만 사용한다. 이름 우선·compact/fine/coarse·Tab/Arrow/Escape·내부 scroll·readonly·같은 Gantt instance/viewport를 유지한다. KO/EN/VI 및390/768/1024/1440/1920px는 기존 Chromium과 UI v2 증거로 검사한다. 자동 무결성은 Owner UAT/실기기/AT 수용과 구분한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #923 — Markdown과 설비 선택의 상호작용

Markdown H1~H6와 bullet/number/check marker는 본문 전용 CSS로 편집·읽기에 동일한 scale을 제공한다. native table/code UI·전역 제목은 범위 밖이다. 문법 도움말은 원문 버튼 바로 뒤, 명시적 type=button과 현재 언어/단축키 없음 tooltip을 제공한다. popup은 top layer/viewport 내부와 자체 scroll·닫기/Escape·focus 복원을 사용하며 draft/dirty/source/undo/resize·네트워크 쓰기를 만들지 않는다. 시각적 체크 단축 입력은 빈 문단의 `[ ] `, 원문은 `- [ ]`다. 취소선/표 원문은 Source에서 입력 후 Visual 전환으로 확인한다.

설비는 단일 fieldset/legend·details와 semantic ul/li·native checkbox·독립 펼침 버튼을 사용한다. 불완전한 ARIA tree를 만들지 않는다. 유형/명시 UUID 의미와 inactive 기존 선택, 검색 숨은 선택·재조회 중 DOM/펼침·미확인수/복구 및 Task 기본값을 보존한다. 실제 선택 행 fine34/coarse44px, 장문은 자연 높이, 한 목록만 내부 scroll을 소유한다. 키보드 Space/Enter의 선택/펼침은 저장이나 Gantt 명령으로 누출하지 않고 Tab/Escape는 기존 폼 계약을 따른다. [실행 근거](exec-plans/active/ISSUE_923.md).

## Issue #920 — 터치 지원 PC의 실제 입력별 행 밀도

터치 지원 여부만으로 마우스 Ctrl+휠을 잠그지 않는다. 초기 touch-capable 환경과 실제 본문 터치 조작은44px를 사용한다. 실제 Ctrl+휠 아래는44→34→32→30→28px로 전환하며, 초기44px에서 휠 위는44px를 유지한다. fine 프로파일 확대 상한은34px다. 세 View의 행 안 제어는 실제 프로파일을 따라 이웃 행을 침범하지 않는다. 기존 단일 Coordinator·body hit-test·브라우저 확대 제외 영역·잠금과 canonical 쓰기0를 유지한다. [실행·검증](exec-plans/active/ISSUE_920.md).

## Issue #891 — Markdown 툴팁·resize·Dialog 높이 검증

기존 MDXEditor의 translation/tooltip API를 우선하고 설치4.3.3의 실제 keymap과 기능명을 교차 확인한다. 버튼·토글·선택 trigger·모드 전환·disabled 동작까지 hover/focus 접근과 현재 언어를 검사한다. native title 중복·overflow clipping·native dialog 뒤 portal을 허용하지 않는다. locale 왕복은 동일 editor/undo/source 초안·선택을 유지하고 저장 전 network write를 만들지 않는다.

전용 resizable container에만 vertical resize/overflow를 주고 Rich/Source의 실제 가용 본문 높이와 내부 scroll을 함께 검사한다. min11.5rem·host의 안전 max·100%폭을 지키며 다른 폼·페이지 크기를 바꾸지 않는다. Dialog 전체 기본 높이는 동일 fixture의 실제 before×1.5와 after를 비교한다. viewport 상한이면 기존 cap·비율·제한 이유를 기록하고 max-height 변경만으로 확대 PASS를 주장하지 않는다.5폭/낮은 화면·125%에서 제목/Issue명/footer·오류·비밀번호·focus가 가려지지 않아야 한다. emulated CSS viewport·DPR/CSS zoom과 실제 browser-chrome125%는 구분한다. [AC/증거 계획](exec-plans/active/ISSUE_891.md).

## Issues #898 / #899 — 조회 선택·휠 실제 입력 검증

조회 Grid 선택과 Editor 명시 진입을 분리한다. 이름 선택 버튼·정보 버튼·Chart Bar의 접근성 이름/기능을 구별하고 Editor 종료 시 유효한 원래 trigger에 focus를 복원한다. DOM 교체 시 동일 rowKey·역할을 우선하며 새 사용자 입력/source가 과거 복원을 취소한다. 기존 End/Home/Arrow의 정보 버튼/Group 확장 이동 계약을 보존한다.

휠 검증은 가시 영역·elementFromPoint의 실제 target과 Control+mouse.wheel을 사용한다. 합성 dispatch의 defaultPrevented만으로 browser page zoom 차단을 승인하지 않는다. DPR/innerWidth/visualViewport와 앱 row/font/Bar geometry를 독립 측정한다. 390/768/1024/1440/1920px·Day/Week/fullscreen·KO/EN/VI 중 실행/제외를 구별하고 native125%·실기기/hybrid/AT·Owner UAT를 자동 검증으로 대체하지 않는다. [범위와 증거](exec-plans/active/ISSUE_898.md).

## Issue #896 — 측정 가능한 UI 증거 계약 (2026-11-09)

Work Packet의 UI_EVIDENCE_CONTRACT에 AC→DESIGN 조항→기존 test/화면/viewport→자동 수치/수동 수용/미검증을 연결한다. #889의 ≤1px 공통 좌표와 #822 행 밀도 수치를 재사용하며 새 허용오차를 임의 완화하지 않는다. 대표 합성 PNG·geometry·실제 사용자 흐름은 기존 E2E에서 수집한다. baseline/OS/font/locale/fixture가 다르면 비교를 BLOCKED하고 원본 golden을 자동 교체하지 않는다. [증거 형식·제외 조합](UI_EVIDENCE.md), [#896 추적표](exec-plans/active/ISSUE_896.md).

## Issue #896 — 시각적 품질 증거와 DESIGN 적합 검토

화면 레이아웃/언어/사용자 상호작용을 변경할 때 Issue AC별 DESIGN.md·본 가이드·PROJECT_UX 기준과 실제 Playwright 상태/viewport/locale/읽기·편집/오류·복귀를 연결한다. 기존 tests/e2e/schedule-views.spec.ts, i18n.spec.ts, Issue #118 Geometry 도구의 동일 fixture·좌표 비교를 우선 재사용하고, 불필요한 스냅샷/테스트 중복을 만들지 않는다.

합성 Fixture PNG, DOM bounding boxes, screenshot SHA256·source commit·AC/viewport/locale manifest는 **시각적 관찰 증거**이지 자동 디자인 적합성 PASS가 아니다. 픽셀 골든은 실제 디자인 승인 없이는 자동 갱신·수용하지 않는다. 실제 UAT는 #897의 로컬 격리 환경에서 Owner가 동작·조작감·접근성을 확인하며, 실운영 스크린샷·사용자 데이터는 PUBLIC Git/Issue/공개 증거에 업로드하지 않는다.

---

## Issue #889 / #890 — 일정 표현과 언어 복원

세 일정 View는 동일 toolbar 상태 슬롯·Grid 열 예산·native split/2단 날짜축 높이를 사용한다. loading/error/readonly가 공통 제어와 작업면 시작점을 바꾸지 않아야 한다. Grid/Chart 본문 Ctrl+휠만 공통 density 입력 owner가 처리하며 header/toolbar/input/menu/dialog·일반 스크롤은 보존한다. 숨긴 WBS는 mounted/inert이고 조회 View의 편집 affordance는 실행 불가다. locale 변경은 열 배치와 source label을 분리하고 최신 gesture/request 경계를 확인한다. 5폭/ko/en/vi·Day/Week·keyboard/Fullscreen과 ≤1px 공통 좌표, 원본쓰기0·같은instance의 실제 증거 및 native125%/실기기 미검증은 [통합 Packet](exec-plans/active/ISSUE_889.md)을 따른다.

---

## Issue #885 — 본문 원문 보존과 폼 키보드 탐색

Issue/Task 공통 Markdown 편집기는 단순 재개방·모드 전환·다른 필드의 저장만으로 원문 또는 dirty 상태를 변경하지 않는다. 비사용자 자동 링크 변환은 사용하지 않으며 수동 링크 툴바와 읽기용 안전 GFM 링크는 유지한다. 일반 rich-text 본문의 Tab/ShiftTab은 폼 탐색에 사용하고, nested table/code/Source의 고유 키맵을 전역으로 제거하지 않는다. 기존 title/body scroll·locale/element identity·viewport/focus ring을 유지하고 실제 tab-stop 수로 한정한 키보드 경로를 검증한다. 중첩 편집기의 독립 키보드 탈출과 실제 AT/native125%는 실행 전 NOT TESTED다. [실행·실패 증거](ISSUE_885_FAILURE_ANALYSIS.md).

## Issue #880 — 조회 전용 일정 계층

`View` label/native select는 표시 단위 바로 앞에 묶고 WBS/Resource/설비 순서를 유지한다. 기존 Gantt toolbar34px·coarse44px와 semantic focus ring/내부 scroll을 재사용한다. 새 계층의 Grid/Chart는 동일 논리행·window·세로 scroll owner를 공유하며 긴 이름은 전체 접근 가능한 이름을 유지한다. 가상 Summary toggle은 `aria-expanded`, 실제 Task는 명시적인 작업 정보 열기 button을 제공한다. 선택과 focus는 원본 Task 의미를 따라 복귀하고 hidden WBS는 inert로 만든다.

390/768/1024/1440/1920px, Day/Week/Fullscreen·locale, 선택·Editor 복귀, 가상행80+ window·Y 일치·scroll, 조회 실패/역전·dirty/pending 잠금을 측정한다. 화면 사진은 HTTP/SQLite 쓰기0·권한·native mutation 차단·instance 보존 증거를 대신하지 않는다. 실제 AT/native125%/터치 하드웨어는 자동 Chromium과 별도로 판정한다. [실행 계획](exec-plans/active/ISSUE_880.md).

## Issue #866 Phase B — 번역 관리 입력·검색 (2026-11-05)

- 기준정보 표의 사용 건수는 현재 언어의 짧은 프로젝트 단위와 숫자를 가시 표시하고 전체 사용 관계 설명을 title로 유지한다. category header/tabs는 min-width:0과 기존 내부 가로 스크롤을 사용해 영어·베트남어390px에서 문서를 확장하지 않는다. 표 열/행의 기존 밀도 단언과 버튼 접근성은 보존한다.
- 물류 유형의 목록 검색은 기존 `--catalog-control-height`를 적용해 fine 40px / coarse 44px을 유지한다. 번역 필드의 최소 44px을 축소하지 않으며 검색·추가·표·대화상자의 폭과 focus-visible을 함께 확인한다.
- 프로젝트 생성·설정의 공유 선택기에서 표시명과 동명 판정은 같은 `displayName(item, locale)` 결과를 사용한다. 같은 표시명은 경로/공정/구역 등 업무 문맥으로 먼저 구별하고 기술 코드는 요청형 상세로 제공하며 `option value/key`는 원본 ID다. 해당 언어 미등록 시 정확한 원문으로 복귀하며 언어만 바꿔 선택·종속 후보·초안을 변경하지 않는다.
- Project Master table name input and translation dialog icon share a single flex-nowrap row, with 40px fine / 44px coarse controls and row max 48px fine / 52px coarse. At viewport390px the existing horizontal table scroll owns overflow; shrink the input instead of wrapping, clipping, hiding or excluding the translation button from Tab order. Keyboard flow name -> translation dialog -> sort -> Save -> Deactivate, Escape restores trigger focus. Retain strict #457 populated table and #866 i18n-master-data E2E geometry assertions; see Work Packet B007.

- 화면별 관리형 원본 name과 수동 ko/en/vi 표시명 입력을 분리한다. 번역 필드 공백/미설정은 원본 fallback이며, 목록·선택값 검색에는 번역과 canonical 원문을 병행하지만 편집/관계는 항상 ID/code를 사용한다. 동명이름 혼동 시 기술 ID는 요청형 상세로 제공한다(UX-13).
- 390/768/1024/1440/1920px, 영어 장문/베트남어 성조, 포커스 복원/Escape/키보드/44px touch target/모달 scroll-owner 등 Phase B E2E 대상으로 지정. 이 검증은 신규 원격 PR Head에서 아직 NOT TESTED. [Phase B](I18N_PHASE_B.md).

## Issue #869 — Issue scroll owner와 편집 폼의 시각적 구분 (2026-11-04)

Project Issue는 목록 데이터만 세로 스크롤하고 KPI/검색/하단 pagination을 동일 스크롤 컨테이너 안에 넣지 않는다. 표의 가로 스크롤과 sticky header를 유지하고 내부 목록이 잘리지 않도록 flex/min-height:0 및 viewport별 안전 fallback을 사용한다. Dialog는 제목/닫기/Issue 명을 독립적으로 고정하고 본문에만 overflow를 준다. 데스크톱 날짜3·등록자/담당자/상태3·비밀번호2열, 내용8행; 작은 폭/낮은 높이·coarse pointer의 focus/Tab/Escape와 숨겨진 저장·오류·보안패널 도달성을 보존한다. Gantt peer 화면의 본문 크기/스크롤 규칙은 수정하지 않는다.

## Issue #819 — 리소스 하위 화면의 compact 상속과 정보 계층

프로젝트 → 대시보드 → 리소스의 기본 현황·차트·동적 계층 탐색·Milestone 교차·Resource Plan·견적/Excel은 같은 host 밀도 계약을 사용한다. #807/#798의 일괄 44px 기대는 이 리소스 범위에서 fine36px·13px/20px, coarse44px로 교정한다. Native select의 computed line-height는 플랫폼이 소유하므로 높이/font/행 정렬로 검증하고 버튼·텍스트 입력의20px 기준과 구별한다. 다른 dashboard 관점·관리/Task Editor의 기존 명시 계약은 그대로 적용한다. 같은 행 제어의 top/bottom 차이 ≤1px·내용 중앙 정렬, label에 맞는 폭/padding, 긴 값·focus/오류 비잘림을 실제 browser로 확인한다.

조건/현재 범위·핵심 KPI·주요 데이터·보조 진단/Export의 구획은 작은 제목·divider·semantic surface로 드러낸다. 반복 설명과 snapshot/revision/UUID는 도움말/접힌 원문 상세로 옮기고 현재 범위/단위/분모/부분값·미설정·비가산/권한·stale는 짧게 인접 표시한다. 실제 선택·검색·정확 drill/복사 ID는 유지한다. 6peer×5폭·coarse·keyboard/touch·Escape/focus·원문 접근·조회-only mutation0와 상태 복원을 기존 고유 테스트에 연결한다. 영속 원칙은 [DESIGN](../DESIGN.md#화면-확장-시-밀도식별정보-계층-상속-issue-819), 실행 범위는 [Work Packet](exec-plans/active/ISSUE_819.md)을 따른다.

## Issue #809 — 차트의 동일 수치·접근성·표 소유 스크롤

Resource 차트는 기존 compact 작업면의 peer이며 기간 투입/업무 집중/기여 분포를 한 번에 하나만 렌더링한다. 유형·단위·분석 축을 native 제어로 선택하고 같은 데이터의 표·텍스트 요약을 제공한다. 필수 수치와 위험·분모/미산정은 hover tooltip이나 색상만으로 전달하지 않는다. 막대/셀과 표의 원본 열기는 keyboard Enter/Space와 pointer/touch에서 동일 selector를 사용한다.

긴 이름은 이름 우선으로 표시하고 전체 이름을 접근할 수 있게 한다. 다수 Resource/기간은 Top N·페이지·기간 window로 제한한다. 390/768/1024/1440/1920px의 가로 overflow는 문서와 표 내부를 구분하고, 축/범례/단위/버튼의 정렬·가시 행·focus-visible·reduced-motion과 실제 scroll을 확인한다. 숨은 차트는 높이·요청·초점 영역을 만들지 않는다.

상세는 기존 snapshot/정확 ID gateway를 통과하며 닫기/Escape/일정 복귀 때 출발 제어와 상태를 복원한다. 사라진 trigger로 초점을 보내지 않고 가시 유형 제어를 fallback으로 사용한다. stale/401/412와 늦은 응답은 기존 잠금을 유지한다. Design Delta B이며 기존 토큰/spacing·본문 약14px/보조12~13px 원칙을 구체화한다. 검증은 [Work Packet](exec-plans/active/ISSUE_809.md)의 실제 실행 범위로 한정한다.

## Issue #807 — 리소스 peer 분석과 조건 인계

리소스 전용 host는 기본 현황·동적 계층 탐색·Milestone 교차·Resource Plan·견적/Excel을 native button group과 `aria-pressed`로 제공한다. peer 전환은 호출 버튼 focus를 유지하고 숨은 분석을 hidden/inert·inactive로 둔다. 재방문에서 필터·선택·접힘·내부 scroll·focus와 정확 source를 보존하며 새 방문 기본값과 구분한다. Milestone 내부 계층/비교를 제외한 중복 보기 selector와 반복 제목/안내는 통합한다.

보고 간 검색/개인·Group/고급 조건/spec은 독립 상태다. 기간·기준일 인계는 사용자의 명시 동작이며 원본 보고와 대상 범위/확정 snapshot을 혼동시키지 않는다. loading/error/stale·기간 오류·현재 선택과 Project 전체 참고·전체 Milestone Gate·미산정은 일반 사용설명과 함께 접지 않는다. 견적 진입만으로 DEVELOPER 조건을 적용하지 않는다.

기존 compact 리소스 분석을 시각 기준으로 삼고 업무 제어 약14px·helper12~13px·8/12/16px 간격과 같은 그룹 baseline을 정돈한다. 전역 button 높이/margin이나 공통 5관점 스타일을 바꾸지 않고 핵심 44px 조작 영역은 유지한다. 390/768/1024/1440/1920px의 동일 fixture before/after에서 control bounds·첫 KPI/표 Y·가시 행·wrap·문서 overflow와 표 소유 scroll을 확인한다. Tab/Shift+Tab/Enter/Space/Escape와 focus 비가림은 캡처와 별도로 검증한다. Design Delta B/C이며 `DESIGN.md` 신규 원칙은 없다. [설계·실행 경계](exec-plans/active/ISSUE_807.md).

## Issue #800 — source 귀속 Geometry 회귀 증거

공통 UI의 compact/Workspace-first는 **실제 첫 요약·데이터 시작 Y, 가시 지표/행, document overflow vs table-owned scroll, sibling overlap**으로 관측한다. KPI의 수치·단위·상태·scope와 5개 동적 관점의 각기 다른 분모/원본/권한을 동일 CSS box로 강제하지 않는다. 비교는 동일 fixture fingerprint/revision·제품 hash·실제 DOM version·height900/5폭·locale/timezone·DPR/root font/visual scale·브라우저 실행 provenance를 요구한다. 다른 앱 버전·미확인 working tree·사진만으로는 개선 PASS가 아니다.

기존 [#457 coverage](ISSUE_457_UI_UX_COVERAGE.md)는 당시의 인증/버튼/표/상태 증거로 불변이고, [#797 감사](UI_AUDIT_2026_10_24.md) 및 [#798/#799 역사 관측](ISSUE_799_DASHBOARD_METRICS.md)은 source를 따로 보존한다. 새 [#800 coverage/비교 계약](ISSUE_800_UI_GEOMETRY.md)은 #730 기존 E2E의 geometry helper/대표 screenshots를 재사용하며 상태×모든 폭·native125%/실기기/screen reader를 수행했다고 표기하지 않는다. 디자인 원칙/업무 동작·accessibility 요구는 변경하지 않는다.

## Issue #799 — 요약 숫자·단위와 모집단 위계

KPI를 내부 참조로 삼되 기존 card/quality pane·Milestone 원본 표·Resource Plan 배치를 기계적으로 치환하지 않는다. 동적 관점의 공통 요약은 보조 label과 주요 값·단위, 인접 범위 안내를 구분한다. 숫자는 tabular로 비교하고 긴 label·미산정/부분합 상태는 고정 높이나 clipping 없이 읽힌다. 숫자·단위가 분리되어 오해하지 않도록 실제5폭에서 확인한다.

구성 수·조회된 고유 Task/Assignment·전체 Gate·개인 Plan/전체 Capacity의 분모를 합치지 않는다. 완료/지연 전체를 하나의 실패색으로 칠하거나 정상0·미배정·미연결·공수 미설정·null을 같은 상태로 만들지 않는다. 기존 native controls·44px 조작 영역·표 owner scroll·도움말/원본 dialog의 keyboard·focus 복귀를 보존한다. 적용은 Design Delta B이며 [인벤토리/실측](ISSUE_799_DASHBOARD_METRICS.md)의 source-anchored 관측과 [Work Packet](exec-plans/active/ISSUE_799.md)의 미검증 범위를 따른다.

## Issue #798 — 조회 조건의 점진적 노출과 접근성

다섯 동적 대시보드의 빠른 toolbar는 작업 검색·상태·기간·새로고침을 유지하고, 표 이름 찾기·정렬·관점 조건·하위 축 구성은 한 고급 진입점으로 연다. 접힌 조건은 실제 적용 그룹 수와 값·정렬·관점별 범위 및 초기화/재진입을 표시한다. System 속성 초안은 적용된 선택 시스템과 구별하고, 표 이름 찾기는 서버 고유 총계를 바꾸지 않는 표시 조건임을 밝힌다. loading·오류·기간 오류·stale·이전 결과 안내는 설정과 함께 접지 않는다.

native label/button/select/date와 44px 조작 영역·focus ring을 유지한다. 열기/닫기는 필터 적용 동작과 분리하며 내부 controls를 unmount하여 초안을 버리지 않는다. Enter/Space·Tab/Shift+Tab을 지원하고 Escape는 최내측 열린 구성기/도움말부터 처리한다. 상위 고급 영역이 닫히면 내부 focus를 가시 trigger로 복원하고 modal trap을 만들지 않는다. 고급 조건 초기화로 버튼 자체가 사라질 때에도 지속 표시되는 조회 설정 trigger로 focus를 복원하며 BODY로 방치하지 않는다.

390/768/1024/1440/1920px에서 의미별 wrap·긴 한국어/영문/날짜·가려지지 않는 focus와 표 내부 scroll을 실제 Chromium으로 확인한다. 고정 높이/overflow hidden으로 오류·label을 잘라 밀도를 맞추지 않는다. KPI KEEP 대조 및 source-anchored before/after 관측은 [#798 Work Packet](exec-plans/active/ISSUE_798.md)에 기록한다. Design Delta B로 기존 DESIGN의 Workspace-first·Compact controls·Progressive disclosure를 구체화한다.

## Issue #797 — 최신 화면 감사와 기존 기준선의 구분

[2026-10-24 감사](UI_AUDIT_2026_10_24.md)는 최신 source의 전체 화면 인벤토리·현재 이슈 상태·동일 fixture 관측을 기록한다. #457의 과거 실행/환경을 덮어쓰거나 당시 후속 문구를 현재 미구현으로 옮기지 않는다. KPI도 viewport별로 측정하며 모든 폭에서 완전한 기준선이라고 가정하지 않는다. 수동 collector의 중립 관측과 업무/접근성·원격 CI 판정, 제품 변경이 없는 KEEP와 개선 후 after를 구분한다. #798의 controls/조회 구성, #799의 요약·지표 표현, #800의 지속 회귀는 각각의 범위·정확 Head에서 수용한다. 기존 디자인·interaction 계약은 변경하지 않는다.

## Issue #792 F792-001 — 안전 편집 pending의 잠금 및 focus 경계

이전 source 편집에서 비동기 PATCH가 진행되면 Task Editor 전체 `aria-busy`, 인접 직접 연결·Resource/작업명·닫기·탭/키보드 탐색을 같은 잠금으로 제어한다. 별도 source 버튼의 local `busy`만으로 잠갔다고 주장하지 않는다. 확인 저장과 `reload(true)`가 완료되기 전에 다른 초안을 생성·이동시켜 초기화하는 경로를 막고, 성공 후 입력을 다시 허용한다. 오류·outdated Revision·네트워크 불확실성에서 사용자 확인 없는 초안 폐기를 금지한다. 동일 5폭/keyboard/Escape/readonly 실제 Chromium 보호는 [#792 E2E](exec-plans/active/ISSUE_792.md)에 추가했으나 첫 Full Preflight 이후 실제 제품 Runner 미실행 → `NOT TESTED`. 기존 Light UI/semantic token/정보밀도/기간 정책 변경 없음.

## Issue #792 — Source-aware legacy 미리보기/확인의 최소 UX

구형 Target 별도 화면·보조 작성기는 되살리지 않는다. 기존 Task Editor 원본 출처 문맥 안에서 **Summary에 직접 저장한 소스 한 건**의 적용 범위만 opt-in으로 수정한다. 선택한 source UUID와 현재 `scope`, 수정 후 실제 영향 Task 건수, 구성원 수를 명시하고 Confirm 없는 mutation을 차단한다. 자체 Task 및 자손 상속 출처, 직접 관계·Resource 공수·실물 구성 변경과 다른 작업임을 분명히 한다.

일반 직접 연결 저장과 원본 scope patch는 독립 draft/권한/현재 revision을 갖는다. 편집 잠금/dirty/pending/readonly·API 오류/네트워크 불확실성에는 모호한 성공/빈 연결 표시를 피하고 최신 정보 확인을 요청한다. native select/button, 기존 semantic token, 인접 error role=alert/미리보기 role=status 및 키보드 접근을 사용한다. 변경 UI의 390/768/1024/1440/1920px, long-name/동명, Tab/Enter/Escape/focus, disabled stale/readonly 상태는 실제 Chromium 검증이 남아 있으며 PASS로 표시하지 않는다. [Task Editor](TASK_EDITOR.md), [Packet](exec-plans/active/ISSUE_792.md).

## Issue #785 — 폐기 기능의 탐색·접근성·출처 보존

Logistics Target 비노출은 표시 문자열뿐 아니라 숨은 panel mount/fetch, old screenKey/preset, deep link, aria-label·tooltip·error·empty/readonly/stale, drill/복귀·Excel·사용 안내를 포함한다. 폐기 key는 실제 공정/WorkArea 기본 관점으로 정규화하고 유효한 탭/trigger에 focus를 복원한다. DOM/접근성명/네트워크 검증은 캡처와 별도로 수행한다.

기존 자료는 직접 선택으로 자동 병합하지 않고 실제 실물별 연결 출처로 제공한다. 전체/선택 구성·coverage·상속의 의미와 읽기 전용 한계를 보존하며 허위 미연결을 표시하지 않는다. 390/768/1024/1440/1920px 및 keyboard Tab/Escape/focus·긴 이름·동명·dirty/pending/stale·정확 상세를 변경 영향에 맞게 실제 검증하고 실행하지 않은 조합은 NOT TESTED다. 기존 semantic token·표 내부 scroll·Gantt 단일 writer를 따른다. #720 매뉴얼 인계는 [현행 사용자 가이드](TARGET_RESOURCE_USER_GUIDE.md)이며 미구현 앱 매뉴얼을 주장하지 않는다.

## Issue #556 — 조건부 탐색과 직접 조회 명령

현재 범위와 열린 Summary가 모두 없는 정상 전체 일정은 빈 탐색 wrapper를 제거한다. 숨김 heading은 layout을 점유하지 않는 기존 `sr-only`를 사용하며 ARIA label과 프로그램 focus를 유지한다. 마지막 탭 제거처럼 trigger가 사라질 때는 실제 존재하는 작업 검색 제어로 복원한다. 오류/무일정/저장·복구 상태를 평상시 설명과 함께 숨기지 않는다.

선택 조회 `담당자·공수 조회`와 현재 범위 조회 `Summary 전체 담당자·공수`는 구분된 native button과 공통 secondary/focus/disabled token을 사용한다. 별도 명령 그룹은 `role=group`이며 Gantt toolbar를 옮기거나 새로운 Arrow/roving 계약을 도입하지 않는다. 대상 설명과 원인별 disabled 이유는 `aria-describedby`로 연결하고 필터 결과 status의 집계 의미를 보존한다. 긴 텍스트는 Project 영역 안에서 wrap하며 44px hit target을 확인한다. [실측·검증 경계](exec-plans/active/ISSUE_556.md)를 따른다.

**#556 F-003 top-layer overlay guard:** native dialog가 열린 순간 하위 Project Toolbar의 visible 상태 설명 문구가 길어지며 배경 Gantt 높이가 달라지는 reflow를 금지한다. 열린 대화상자와 무관한 underlying selection/scope inline hint를 기존 위치·길이로 유지하고, 실제 `disabled` 이유는 버튼 `title`과 `aria-describedby`로 참조되는 `sr-only` 상태에 별도로 제공한다. 모달이 닫히면 원래 설명 연결을 복구한다. 단순히 테스트의 frame equality를 완화하거나 모달 오류의 표시·알림함 기록을 제거하지 않으며 Gantt 인스턴스·Grid/Chart geometry·캐노니컬 쓰기0을 보존한다.

## Issue #734 — 설비 원본과 업무 연관 표시

설비 root는 개인 하위 축 구성과 분리해 고정한다. 기본 단독 요약과 두 동적 예시는 기존 composer를 사용하고 유형 필터를 상위 Target으로 바꾸지 않는다. 원본 이름/유형·단품/Fleet/수량/모든 WorkArea/Owner/실제 controls는 접힌 원본 영역으로 제공하며 기존6열 표의 폭을 늘리지 않는다. 전체 등록 진단과 필터된 작업 지표·구성 수량의 모집단을 인접 라벨로 구별한다.

작업0·미배정·구역 미사용·비활성은 각각의 상태로 읽을 수 있어야 하며 정상0을 실패색으로만 표현하지 않는다. controls와 같은 Task 업무 연관의 차이·중첩 소계 비가산·full Gate 범위는 숨기면 오해하는 필수 맥락이다. 390/768/1024/1440/1920px에서 긴 이름/원본 목록의 줄바꿈, 문서 overflow0, 표 내부 scroll·열 정렬, keyboard Tab/Shift+Tab/Escape와 focus 가시성을 실제 Chromium으로 확인한다. 기존 공통 focus reveal과 editor 복귀를 재사용하며 새로운 Gantt writer는 추가하지 않는다. [화면 UX](PROJECT_UX.md#issue-734--설비-대시보드), [실행·미검증](exec-plans/active/ISSUE_734.md).

## Issue #736 — 리소스 관점과 Plan/Excel의 범위 표시

Resource 단독이 기본이며 기존 browser 하위 축 설정은 존중한다. 공정/WorkArea/설비·System 형제와 Milestone/공정 예시는 native 조회 구성에서 선택하고 원본을 쓰지 않는다. 등록/역할/개인 배정 구성 참고와 현재 필터의 작업/계획공수를 다른 구획으로 표시한다. 이름 우선·접힌 ID·기존 semantic token과 공통 표 열 budget을 사용하며 새 지표는 고정 열을 늘리는 대신 summary에 배치한다.

기존 분석·Plan·견적은 범위를 명시한 보조 경로로 접근한다. 새 동적 조회의 필터와 기존 분석의 독립 필터를 자동 동기화했다고 주장하지 않는다. 같은 source로 Plan/Excel에 이동할 때만 정확 selector를 전달하고 current/project의 조건 해제와 전체 개인 부하 참고를 직접 표시한다. 지원하지 않는 출력은 이유/복구 경로를 제공하며 기존 개인 Plan/견적 Export를 전역 차단하지 않는다.

조회·편집 대기 중 이전 명령은 잠그고 상세/원본 저장 후 최신 raw Task/Assignment ID·snapshot을 확인한다. 이전 방문의 늦은 응답이 현재 방문의 계층/필터/상세/포커스를 덮지 않는다. 기존 연결·가시 trigger 또는 현재 control로 focus를 인계하며 표만 가로 scroll을 소유한다. 390/768/1024/1440/1920px에서 keyboard·focus 가시성·내부 overflow와 readonly/dirty/stale/error를 실제 확인한다. Design Delta B로 기존 [DESIGN](../DESIGN.md)을 구체화한다. [실행 증거](exec-plans/active/ISSUE_736.md).

## Issue #735 — 시스템 관점의 조회와 속성

DESIGN.md의 기존 Light UI/이름 우선/compact control·상황형 도움말을 적용한다. System은 고정 root이며 단독 및 변경 가능한 하위 preset을 제공한다. Task 업무 연관, 등록 System1식/설비 원본 수량과 작업/개인 계획공수를 구분한다. 속성 필터는 서버 전체 선택을 바꾸고 이름 찾기는 표시만 바꾼다. 긴 이름·공정·담당자는 줄바꿈하고 코드/ID는 요청 시 표시한다. 설명·역할·진단은 접기 영역에 두며 핵심 mode/상태/새로고침은 즉시 접근 가능해야 한다.

기존 공통 계층 표의 열 예산·내부 가로 scroll을 재사용하고 새 요약/필터는 가용 폭에 wrap한다. 390/768/1024/1440/1920px에서 문서 overflow0, header/body 정렬·긴 이름과 keyboard Tab/Enter/Escape·focus 가시성/원본 복귀를 실제 Chromium으로 검증한다. readonly/dirty/stale/error·snapshot 보존은 기존 renderer/editor 규칙을 적용한다. [설계 Delta B와 실행 경계](exec-plans/active/ISSUE_735.md)를 따른다.

## Issue #733 — 공정 전용 consumer와 KPI 구획

기존 공통 계층 표의 열 budget·내부 scroll·44px 조작 영역을 유지한다. 공정 관점 추가 KPI는 표 열을 늘리지 않고 구성/작업 구획으로 표시한다. 공정 단독·WorkArea/typed 형제·Milestone 예시는 기존 조회 구성 disclosure에서 선택하고 개인 저장 설정을 덮지 않는다. 이름 우선·접힌 식별 정보·상황형 도움말을 적용하며 정상 구역없음/작업0을 오류 색으로 평가하지 않는다.

구성 관계와 Task 교차 연관, 구성 총량과 필터된 작업/공수·coverage/full Gate의 범위를 명확히 표시한다. 펼침·keyboard·원본 저장/취소 복귀·stale/오류는 기존 #730 및 host/editor 계약을 사용한다. 키보드 focus-visible 버튼이 표 안에서 가려지면 그 표의 가로 scroll만 조정하고 문서/Gantt 스크롤이나 포인터 focus는 변경하지 않는다. 390/768/1024/1440/1920px의 긴 이름·숫자/단위·표 header/body 정렬·document overflow·focus 가시성을 실제 Chromium으로 검증하고 수동 touch/스크린리더 미검증을 구별한다. [화면 UX](PROJECT_UX.md#issue-733--공정workarea-대시보드), [검증](exec-plans/active/ISSUE_733.md)을 따른다.

## Issue #751 / #622 — 비동기 Resource 상세 편집기 포커스 복원 (2026-10-20)

- Resource Plan에서 Task/Assignment를 편집하는 native Dialog를 닫으면 **기존 Task/Assignment 행의 동일한 활성 제어로 포커스를 복귀**시킨다. 저장 직후 canonical Projection 상세가 `stale → loading → ready`로 교체되는 경우 이전 DOM의 버튼이 남아 있거나 다시 그려져도 데이터 준비 완료와 동일하지 않다.
- Dialog `:modal` 종료·현재 Resource Dashboard `data-ready=true`, 원래 상세의 `data-detail-state=ready` 및 유효한 `data-detail-confirmation-id`가 모두 확인될 때만 포커스 복원을 허용한다. 임의 60-RAF 예산 소진을 준비 완료의 증거로 사용하거나 숨은/비활성 제어로 포커스하지 않는다.
- 비동기 준비 완료 시점은 MutationObserver(일회성·범위·해제·상한 있는 관측)로 재평가한다. 다음 사용자 pointerdown/keydown/wheel, 새 Modal, 새로운 탐색 generation, 숨은 Panel은 기존 복원을 취소하여 최신 사용자 의도를 우선한다. 원래 행이 실제로 제외된 경우엔 확인된 새 보고서의 활성 검색 제어로 fallback할 수 있다.
- CSS Focus ring, 현재 filter/기간/Target/Task/Assignment identity, 원본 mutation·권한/readonly·처리 지연 조건을 유지한다. 변경된 구현은 [Issue #751 누적 원장 F-006](ISSUE_751_FAILURE_ANALYSIS.md), [#622 Resource Plan Chromium 회귀](exec-plans/active/ISSUE_751.md)로 검증한다. 기존 `DESIGN.md`의 keyboard/focus 및 scope 보존 원칙을 구체화하는 Design Delta B이며 새 전역 원칙은 아니다.

## Issue #731 — 기존 KPI와 펼침 진단

기존 KPI 네 카드·품질 패널·세부 탭/표는 그대로 두고 추가 구성/연결 진단만 native disclosure로 펼친다. 기존 표에 고정 열을 추가하지 않는다. 이름·단위·현재 선택과 전체 구성 참고의 분모·full Gate 경고를 직접 표시하고 긴 계산 설명은 상황형 도움말로 제공한다. 정상 미연결/WorkArea 미사용을 오류 색상만으로 평가하지 않는다.

정확 Task/Assignment/master 목록은 원시 ID와 현재 source/snapshot으로 연결하고 기존 editor·단일 host를 재사용한다. 이전 결과가 숨겨진 동안 명령을 잠그며 복귀는 연결된 실제 trigger, 삭제/필터 탈락/새 revision이면 유효 fallback으로 이동한다. 표 내부 scroll·이름 최소 폭·긴 이름 줄바꿈·숫자 단위 nowrap·가려지지 않는 keyboard focus를 5폭에서 확인한다. Design Delta B로 기존 시각/interaction 원칙을 구체화하며 DESIGN.md N/A다. 실제 측정과 미검증은 [Work Packet](exec-plans/active/ISSUE_731.md)을 따른다.

## Issue #730 — 고정 root와 동적 조회 구성

Milestone·공정&WorkArea·설비·물류 시스템·리소스의 root는 현재 관점에 고정한다. 접힌 보기 구성에서 하위 축을 추가·삭제·위/아래로 이동하고, 적용 전 초안과 현재 표의 경로를 구별한다. 하위 없음은 root-only 요약이며 설비/System 형제는 한 단계다. root 재등장·중복 축·잘못된 형제·깊이 초과는 서버와 같은 계약으로 거부하고 이유와 삭제/초기화 복구를 제공한다. readonly에서도 조회 설정을 바꿀 수 있지만 원본 수정은 기존 권한을 따른다.

단일 native table과 펼친 행을 사용한다. 이름 열의 native 펼침 버튼은 행 이름과 펼침 상태를 보조기술에 전달하고, Task/Assignment 상세는 종류와 선택 경로를 구별한다. 공수·작업·완료·지연·명령의 fixed/minimum budget과 유연한 이름 열을 사용하고 표 container만 가로 scroll을 소유한다. 깊이 들여쓰기로 이름이 사라지지 않도록 상한을 둔다. 390/768/1024/1440/1920px에서 긴 이름/수치·열 경계·document overflow·44px 조작 영역을 실제 DOM으로 확인한다.

상세 제목에 focus하고 Escape/닫기로 호출 지점 또는 현재 보이는 조회 control에 복귀한다. root/spec/filter/revision/snapshot이 달라지거나 응답이 역전되면 과거 상세와 원본 이동을 무효화한다. 손상·구버전 개인 browser 설정에는 복구 안내를 제공하고 storage 실패가 public read 자체를 막지 않게 한다. 저장 설정을 다른 사용자의 공유 업무 상태로 표시하지 않는다. 총계와 정확 ID는 서버 응답을 사용하고 표 행의 소계를 합산하지 않는다. [설계 원칙](../DESIGN.md), [실행/AC 증거](exec-plans/active/ISSUE_730.md)를 따른다.

## Issue #717 — 이름 우선과 식별 정보 요청 조회

`DESIGN.md` §1.3을 적용한다. 일반 행·후보·KPI는 이름과 업무 맥락을 우선하고 코드/UUID는 기본 접힌 `IdentifierDetails`에서 원문을 확인·복사한다. native details/summary·44px·focus ring·readonly textarea 전체 선택·Clipboard 실패 안내를 사용한다. option/listbox 내부에 disclosure/button을 중첩하지 않는다. 동일 표시 후보는 실제 부모 이름/날짜/상태를 비교하고 불충분할 때만 보조 코드를 표시한다. 공정명은 최소220px, 전체 표 예산을 소유한 내부 scroll을 사용한다. [화면 인벤토리](ISSUE_717_IDENTITY_INVENTORY.md)와 [실행 계획](exec-plans/active/ISSUE_717.md)의 실제 검증 범위·미검증 상태를 따른다.

## #548 — Milestone Grid/Chart 분리와 선택적 마커의 UI/UX 게이트 (2026-10-15)

[Milestone Presentation Policy](MILESTONE_PRESENTATION_POLICY.md)에서 UX source를 정한다. Gantt native WBS 기본선은 Summary/일반 Task만 표시하고 Milestone은 별도 Dashboard/소속 Task·Ready/KPI로 관리한다. 상단 Timeline 마커는 **필수 공간/표시가 아니며 기본 OFF**로, 과거 #549의 '기본 ON' 제안과 #551 기술 preview를 제품 기본 활성화로 취급하지 않는다. 'Milestone 표시' UI가 WBS 행 토글·marker 토글·작업 소속 필터를 동시에 바꾸어서는 안 된다.

marker-OFF에서는 lane 높이/guide/tooltip·marker-only observer/RAF/listener와 marker-only 날짜 이동·scroll writer를 모두 비활성화하며 Core의 일반 Task 날짜축/스크롤은 계속 유지한다. 좁은 화면(390/768/1024/1440/1920)에서도 Dashboard 검색/생성/Editor·소속 목록과 visible/hittable focus·modal Escape 복귀를 제공한다. Milestone-only 유형 조건으로 native0행인 경우 원본이 삭제됐다는 잘못된 안내를 하지 않고 정확한 Dashboard 열기/필터 해제 선택을 제시한다.

기존 #551의 64px lane·44px control·날짜 tick ±1px/묶음/roving keyboard는 **선택적 marker-ON #573/#693 기술 게이트에서만** 적용하고 OFF 기본선 검증을 막지 않는다. 기존 실제 좌표·accessible label·focus·Day/Week·scroll/resize/fullscreen 재검증을 면제하지 않는다. SVAR 공식 Willow/samples URL 확인과 installed 2.7.3 실제 조작을 분리하고 PRO-only markers property를 Core 지원으로 간주하지 않는다.

---

# masterGantt 공통 UI/UX 기준

## Issue #622 — Plan 출발/현재 범위와 정확 편집 복귀

기존 Plan의 선택 기여와 같은 개인 Project 전체 참고를 native 범위 control과 텍스트로 구별한다. 일별 상세에 출발 Target 조건과 현재 참고 scope를 표시하고 선택 밖 원인이 포함됨을 명시한다. Target 근거 이름/ID는 기존 마지막 셀에 줄바꿈하며 identity340px+3열220px의 최소1000px은 표가 내부 scroll을 소유한다. document 가로 overflow로 대체하지 않는다.

단계 진입은 제목 focus, Escape는 Editor 종료/상세 이전 단계/출발 control 순서를 따른다. 저장·snapshot 교체 동안 이전 명령은 잠그고 새 report/detail 성공 후 연결·visible한 정확 trigger에 focus를 복원한다. 필터 탈락/삭제 시 유효 Plan control로 이동하며 최신 사용자 입력을 오래된 복원으로 덮지 않는다. Excel current/project와 Target 조건 유지/해제·legacy 일정 범위를 구별한다. 기존 `ui-ux-pro-max` keyboard/focus 지침의 구체화인 Design Delta B이며 DESIGN.md N/A다. 5폭·keyboard·stale·readonly 실제 증거는 [#622 Work Packet](exec-plans/active/ISSUE_622.md)에 기록한다.

## Issue #621 — Target Resource 표·계층·편집 handoff

기존 Resource 화면을 확장하고 기간·Target·검색 뒤에 공정/WorkArea/typed instance 등 추가 조건을 펼쳐본다. 계층은 Resource 우선/Target 우선, 비교는 Resource/Group×Target이며 기존 Milestone·Plan 보기를 보존한다. native button/select·명시 label을 사용한다. 조회용 헤더/합계와 실제 Task/Assignment 편집, Target 구성 편집은 명령 이름과 canonical 대상을 구별한다.

표의 identity는 flexible minimum, 수치·상태는 최소 폭, 편집 명령은 독립 폭을 확보한다. 계층의 설계 예산은 identity280px(좁은 화면168px)+공수144px+Task/완료/지연 각88px+명령112px, 비교표는 identity280px/168px+Target당176px다. 실제 구현은 전체 column budget과 긴 이름/UUID·최대 열 조합을 검증하고 표 소유 scroll을 제공한다. sticky header/identity가 Tab focus를 가리지 않도록 scroll-padding/scroll-margin 또는 해당 control의 visible focus를 확인한다. document 가로 overflow로 대체하지 않는다.

상세 진입은 제목으로, 닫기/취소는 연결되고 visible한 실제 trigger로 focus를 인계한다. 저장으로 행이 필터에서 탈락하거나 삭제·비활성화돼 trigger가 없으면 사유와 유효 fallback을 제공한다. pending/dirty/권한만료·stale·응답역전은 기존 Editor와 report 세대/취소 guard를 사용한다. disabled 이유와 이전 결과임을 텍스트로 밝힌다. 조회/정렬/접힘/보기 전환은 canonical mutation0이며 Gantt 강제 remount를 사용하지 않는다.

`ui-ux-pro-max`의 focused keyboard/focus 지침은 기존 DESIGN의 accessibility·precise feedback·progressive disclosure·table sizing을 구체화했다. **Design Delta B, DESIGN.md: N/A**이며 신규 공통 시각/탐색 원칙은 채택하지 않는다. 실제 390/768/1024/1440/1920px·keyboard·focus·geometry 결과와 미검증은 [#621 Work Packet](exec-plans/active/ISSUE_621.md)을 따른다. 공식 SVAR grouping 문서 확인은 PRO 제약 근거이며 실제 demo 조작 증거가 아니다.

## Issue #538 — 관계 관리자와 cascade 상태

전역 Project Master의 연결 편집은 app-owned native control이다(SVAR Gantt Core API 적용 대상 아님). 라벨 있는 select/연결 버튼/해제 확인을 사용하며 disabled 이유와 server 409/412 메시지, 로딩/빈 관계/초안 하위 해제 상태를 텍스트로 구분한다. 하위 선택 변경은 저장과 분리하고 Project dirty draft를 무단 제출하지 않는다. 390/768/1024/1440/wide의 table-owned scroll, keyboard focus 및 document overflow를 회귀 검증한다.

## Issue #518 — Project Workspace 단일 상위 탭과 세로 영역

현재 #724의 상위 peer는 `일정 / 대시보드 / 기준정보`이며 분석6개·관리4개의 정확한 순서와 기능 대응은 [Project UX](PROJECT_UX.md#issue-724--일정대시보드기준정보-현재-workspace-계약)를 따른다. #518의 `일정 / Milestone 대시보드 / 리소스 / 물류 구성`은 이전 배치다. 일정은 Summary 범위 tablist와 별도 `전체 일정 보기` 명령을 사용하고 중복 `전체 프로젝트` 탭은 두지 않는다. 상위/하위 각 tablist의 aria-controls/aria-labelledby/aria-selected/roving tabIndex, ArrowLeft/Right/Home/End, focus 이동과 비활성 panel 접근성 차단을 실제 DOM에서 검증한다. 390px 등 좁은 화면은 선택 tab과 focus outline이 잘리지 않도록 tablist 자체만 수평 스크롤하며 불필요한 높이를 적층하지 않는다.

상위 탭 목록은 `overflow-y:hidden`이므로 `:focus-visible`의 3px outline을 음수 offset으로 버튼 안쪽에 그려 상·하단이 잘리지 않도록 한다. 별도 높이/패딩 증가 없이 390/768/1024/1440/1920px 실제 keyboard `ArrowRight` 전환에서 `:focus-visible`, `outlineWidth + outlineOffset <= 0`, 소유 탭의 가로 가시성을 검증한다. 이는 PR #544의 접근성 리뷰(미해결 상태) 개선 항목이다.

비활성 Gantt panel은 #724부터 모든 분석/관리 peer에서 Core가 측정 가능한 높이/폭을 가진 visibility:hidden/inert/aria-hidden overlay로 남긴다. #518의 다른 상위 탭 native hidden 정책은 이 경로로 대체하며 기존 measured lifecycle·Coordinator를 사용한다. 활성 업무 panel만 보이게 하고 동일 instance와 scope/filter 기준 viewport를 보존한다. 모든 화면의 Task/Assignment/Milestone Editor/Dialog는 일정 패널 밖에 있어야 한다. 390/768/1024/1440/1920px에서 네비게이션/작업영역 geometry, Dashboard detail→Editor→복귀, readonly/edit, Gantt state를 검증한다.

## Issue #345 Summary 구조와 미산정 일정 구분

Summary의 유형·이름·계층과 일정의 유무는 별개다. 일정 없는 Summary도 Grid/Chart의 동일 행에 남고 bar만 없다. Grid 이름의 보조 설명과 접근 가능한 `aria-description`은 실제 전체 계층에서 자식 0개와 일정 있는 자손 0개를 구분한다. 접기·검색으로 숨겨진 child 수를 빈 상태로 오인하지 않는다. readonly에서는 생성 명령을 노출하지 않고 saving에서는 중복 생성·편집을 차단한다. 기존 메뉴 keyboard/Escape/focus 복원을 재사용하며 도구 모음은 작은 폭에서 wrap한다.

Renderer 좌표는 [빈 Summary Core adapter 계약](PRO_FEATURE_MATRIX.md#issue-345-빈-summary-core-273-표현)에 한정한다. 필드 표시·정렬·검색·진척·완료·Mutation·Export는 서버 canonical 값만 사용한다. 실제 browser 검증은 [TEST_PLAN.md](TEST_PLAN.md)의 #345 기록과 원격 CI 결과를 구분한다.

적용: Issue #87, 2026-09-22. Issue #76의 UX-01~12를 공통 설계 기준으로 선행 정리한다. 이 문서 추가는 #76 Workspace나 다른 화면 재설계의 구현 완료를 뜻하지 않는다. 제품 시각 언어와 화면 설계 방향은 저장소 루트의 [DESIGN.md](../DESIGN.md)를 Source of Truth로 사용한다. 이 문서는 interaction·접근성·반응형·검증 규칙을 구체화한다. 기존 동작 계약은 [PROJECT_UX.md](PROJECT_UX.md), 도메인/권한은 [REQUIREMENTS.md](REQUIREMENTS.md)와 [SECURITY.md](SECURITY.md)를 함께 따른다.

## 책임과 적용

`ui_ux`는 정보 구조·interaction·접근성 설계와 구현 비교를 담당하고, `frontend`는 구현·브라우저 증거·테스트를 담당한다. 작은 변경은 frontend가 UI/UX를 겸임한다. `qa_docs`는 인수 기준과 증거를 독립 검토하고 Manager가 범위/예외를 결정한다. 역할 선택은 [ISSUE_LIFECYCLE.md](ISSUE_LIFECYCLE.md)를 따른다.

아래 기준은 외부 디자인 시스템을 그대로 도입하라는 요구가 아니라 masterGantt의 설계 선택이다. `DESIGN.md`의 **Linear-inspired Light Enterprise Workspace** 방향을 적용하되 기존 파란색 Light UI, shadcn/ui와 SVAR Core를 우선하고 스타일을 이유로 새 UI framework를 추가하지 않는다. Linear는 정보 밀도·toolbar·tab·flat surface의 primary reference, Airtable은 table/search/filter, IBM Carbon은 enterprise form/status/accessibility의 secondary reference다. 기존 화면을 일괄 수정하지 않고 승인된 이슈 범위부터 적용한다.


## Design language 적용 규칙

UI 변경은 다음 순서로 판단한다.

1. security/domain/API/revision/canonical snapshot 계약
2. `DESIGN.md`
3. 이 UI/UX 가이드
4. 화면별 현재 UX 문서
5. 외부 reference

공통 시각 원칙은 **Light-first, workspace-first, data-dense, flat surface, compact controls, progressive disclosure**다. 모든 영역을 카드로 감싸거나 큰 제목·설명·여백으로 Gantt/Grid의 작업 면적을 줄이지 않는다. 시각 계층은 spacing, typography, hairline divider, subtle surface, semantic state로 만든다.

기본 spacing은 4/8/12/16/24/32px scale을 기준으로 하며, compact control/menu/input은 대체로 6–8px radius, 큰 panel/dialog는 8–12px 범위에서 현재 token과 회귀를 기준으로 정한다. 숫자·날짜처럼 비교가 중요한 정보는 가능한 경우 tabular numeric 표현을 사용한다.

색상·focus·selected·disabled·error/success 상태는 raw color의 화면별 추가보다 semantic token을 우선한다. 실제 token 정합화 범위와 값은 Issue #120에서 현재 UI 회귀와 함께 확정한다. 색을 통일한다는 이유로 서로 다른 의미의 상태까지 하나로 합치지 않는다.

화면별 디자인 적용 순서는 `Project List → Project Workspace → Task Editor → Search/Filter`다. 완료된 #75/#76/#74/#96/#83/#84의 기능 계약을 유지하며, #122의 P2/P3 이슈와 범위가 겹치면 별도 중복 구현 대신 dependency로 연결한다.

## Semantic UI token과 상태 규칙 (Issue #120)

기존 파란색 업무 UI와 시스템 한국어 폰트를 유지한다. palette primitive(`--background`, `--card`, `--foreground`, `--border`, `--primary`, `--ring`)를 제거하지 않고 구현은 의미 alias를 우선한다.

| 의미 | token | 사용 규칙 |
| --- | --- | --- |
| surface | `--surface-page/panel/subtle` | page, card/dialog, readonly/subtle 배경 |
| text | `--text-default/muted/readonly` | 기본/보조/대비가 필요한 readonly·subtle badge 텍스트 |
| border | `--border-default/control` | 구조 경계와 입력 control 경계 |
| action | `--action-primary/*`, `--action-secondary/*`, `--action-selected/*` | primary action과 selected 상태 분리 |
| focus | `--focus-ring/outline/offset` | 밝은 panel과 3:1 이상 대비되는 공통 3px solid outline과 공통 offset |
| status | `--status-error/warning/info/success` 및 surface/border variant | 서로 다른 의미의 상태색을 합치지 않음 |
| disabled | `--state-disabled-opacity` | native disabled/aria 의미를 유지하고 opacity는 보조 표현 |

selected는 `aria-selected` 등 의미와 색을 함께 사용한다. readonly/output 및 작은 subtle badge의 일반 텍스트는 실제 배경에서 4.5:1 이상을 유지한다. token 존재만으로 접근성 PASS를 주장하지 않고 computed style의 텍스트 대비와 keyboard focus/인접 surface 대비를 측정한다.

밀도 예외: Task Editor는 기존 compact radius/control 높이를 유지하고 Resource Catalog는 전역 radius 계열로 정합화한다. Project Row Menu와 Task Editor의 기존 hit-area를 유지하며, 이 예외는 색상·focus 의미의 독자 정의를 허용하지 않는다.

#120 범위는 Task Editor, Resource Catalog Admin, Project Row Actions, Workspace Feedback 및 이들이 참조하는 전역 semantic token이다. #74/#75/#76/#96 구조를 되돌리거나 전역 재스타일하지 않는다.

## 공통 원칙

| ID | 기준 | 설계/검토 질문 |
| --- | --- | --- |
| UX-01 | Global App Shell → Entity Context → Workspace View를 구분한다. | 사이트 navigation, 프로젝트 상태, 현재 View 명령이 섞이지 않았는가? |
| UX-02 | 실제 작업공간을 우선한다. | Gantt/Grid의 유효 폭·높이를 불필요한 장식/설명이 줄이지 않는가? |
| UX-03 | 항상 필요한 정보만 상시 표시한다. | 설명/소유자/상세 설정을 필요할 때 접근할 수 있으며 정보가 소실되지 않는가? |
| UX-04 | 상태와 명령을 분리한다. | 읽기 전용/편집 상태를 버튼 사이에 섞거나 색만으로 전달하지 않는가? |
| UX-05 | 명령의 우선순위를 표현한다. | primary 명령은 명확하고 보조 명령은 toolbar/overflow로 정리됐는가? |
| UX-06 | 같은 컨텍스트의 동등한 View에는 tab을 검토한다. | 동시 비교가 필요하면 split/drawer 등 대안과 장단점을 검토했는가? |
| UX-07 | 화면 유형별 너비를 선택한다. | Form/문서는 constrained, 목록은 wide, Gantt/Workspace는 viewport 기반인가? |
| UX-08 | 간격·정렬·글자 계층으로 관계를 표현한다. | 모든 영역을 card/border로 감싸지 않고 기존 token을 재사용하는가? |
| UX-09 | 의미에 맞는 요소를 사용한다. | 이동은 link, 명령은 button, view 전환은 tab이며 아이콘에 이름이 있는가? |
| UX-10 | 반응형/접근성을 기본 검증한다. | keyboard/focus/Escape/복원/overflow를 실제 동작으로 확인했는가? |
| UX-11 | UI 변경으로 domain 계약을 바꾸지 않는다. | revision/If-Match/session/Origin/API/canonical snapshot 계약을 유지하는가? |
| UX-12 | 사용자의 작업 상태를 보존한다. | tab/modal 전환으로 scroll/tree/column/scale/selection/fullscreen을 불필요하게 초기화하지 않는가? |
| UX-13 | 내부 식별자는 기본 비노출, 요청 시 정확 접근을 MUST 제공한다. | ID 감사·업무 코드 구별·예외 승인·keyboard/touch·원문 복사가 검증됐는가? |
| UX-14 | 업무 공간 밀도와 동급 컨트롤 일관성을 MUST 지킨다. | host 프로파일·실측·정렬·버튼 폭·scroll owner·긴 번역을 검증했는가? |

## 설명·도움말·피드백 노출 기준 (Issue #715)

전역 디자인 기준은 [DESIGN.md §5](../DESIGN.md#설명-밀도-및-상황형-도움말-정책-issue-715)이다. 프로젝트 Milestone 대시보드·리소스(Workspace + `/resources`)·물류 구성(Workspace + `/logistics-admin`)·기준정보(`/project-master-admin`)는 다음 **상태·노출 매트릭스**를 동일하게 적용한다. 기존 `UX-02/03`을 단순히 설명 삭제로 오용하지 않는다.

| 내용·상태 | 기본 표현 | 보존 조건 |
| --- | --- | --- |
| 현재 화면·범위·기간·필터·핵심 단위/상태/KPI 및 목록건수 | 해당 제목·지표·label 인접에 간결하게 직접 표시 | 선택 조건과 서버 산출 범위가 일치해야 함 |
| 정적인 사용 방법, 중복 제목, 단순 생성 절차, 추가 학습·정의 | 상시 설명 문단 대신 해당 heading/field/KPI의 `도움말` button이 여는 tooltip/popover/접힘 상세 | 내용을 버리지 말고 실제 필요 컨텍스트로 옮김; 기본 닫힘은 레이아웃 공간을 차지하지 않음 |
| 필수 입력 제약 및 잘못된 입력/조건 | 필드 인접 짧은 helper 또는 validation error | 어떤 값이 잘못됐는지·고치는 법·오류 연결(예: `aria-describedby`/`aria-errormessage`) |
| 단순 저장·복사·조회 성공 | 기존 notification 체계의 임시 status/Toast | 중복 띄우기·레이아웃 점프 방지; 읽기에 필요하면 결과 상태를 보존 |
| 401/403, 최신 revision(412), 서버·네트워크 오류, 초안 위험 | 현재 영역 또는 지속 접근 가능한 알림에서 원인·수정/재인증·새로고침/재시도 제공 | 오류를 데이터 없음과 혼동 금지, 무조건 자동 재시도·초안 손실·stale 성공 오인 금지 |
| 삭제, 비가역 변경, 공유 Target/인스턴스 영향, 명시적 선택이 필요한 실패 | 작업 직전 Dialog나 명시 확인 단계 | 영향 대상·취소·대안·pending guard·focus restore를 제공; 일반 오류마다 modal 남용 금지 |
| 공수 합산 불가·계산 분모/범위·미지정·미산정·보안 필수 경고 | 해석 오류를 막는 짧은 인접 라벨/상태와 자세한 on-demand 설명 | tooltip만 보지 않아도 오해할 여지를 최소화하고 필요한 행동에는 사전 안내 |

**Interaction/접근성 세칙**
- Tooltip은 설명하는 **바로 그 요소에 연결**하고 hover/focus 모두에서 접근할 수 있도록 한다. 클릭형 `도움말`은 실제 button·명시 accessible name·`aria-expanded`/ `aria-controls`(적용 시)로 구현하고 keyboard Enter/Space, Escape 닫기, 닫은 뒤 trigger focus 복원, click/touch 및 viewport 밖 배치·clip 방지를 검증한다. 단순 `title` 속성/hover-only/disabled control 자체만 유일한 도움말 경로로 삼지 않는다.
- 도움말 본문이 작은 화면 높이·확대율·긴 번역으로 세로 overflow가 발생하면 모든 본문을 키보드로 읽을 수 있어야 한다. 공통 `ContextHelp`의 열린 버튼은 focus를 유지한 채 `ArrowUp/Down`, `PageUp/Down`, `Home/End`로 해당 팝오버 내부만 스크롤하고 `Escape`로 닫아 버튼에 focus를 복원한다. 작은 높이에서 실제 overflow, 키보드 스크롤, 상위 Dialog·문서 스크롤/초안 상태 보존을 회귀 검증한다.
- 비차단 인라인/Toast는 적절한 `role=status`/live region, 중요한 오류는 `role=alert` 또는 동등한 접근 가능한 표시를 사용한다. 화면을 읽다가 매번 blocking Dialog에 진입시키지 않는다. Dialog를 연 경우 적절한 초기 focus, Tab 경계, Escape(진행중 guard 예외), 종료 후 trigger focus를 확인한다.
- 기본 비어 있는 고정 설명 래퍼는 남기지 않는다. 화면별 간격은 기존 semantic token/spacing, 실제 data table/pane geometry budget을 따른다. 핵심 진입점이나 읽기 쉬운 이름을 좁은 화면에서 숨겨 밀도를 얻지 않는다.
- 컴포넌트별 기존 테스트/상태 계약을 함께 유지한다: Milestone 범위·Ready/Completed·드릴다운/marker-OFF, Resource Capacity/M/D/M/M·선택 대비 전체·비가산, 물류 Target/설비/시스템 공유 원본과 역할, 기준정보 stable code·카탈로그 revision·관리자 session.

**검증/증거**
- 변경 전 각 반복 설명 문자열을 인벤토리화하고 유지/축약/도움말 이동/제거와 이유를 기록한다. 같은 프로젝트·데이터/확대율/viewport에서 고정 설명 점유 높이, 첫 주요 정보까지의 세로 거리, 목록의 가시 행 수를 before/after로 **실측**한다. 임의 절감률 목표를 PASS로 포장하지 않는다.
- 390/768/1024/1440/1920px의 normal/readonly/edit/loading/empty/error/stale/권한 거부/파괴적 명령, 긴 KO/EN, mouse/keyboard/touch, 외부 스크롤, focus/ARIA/동일 탭 작업 상태 복원을 확인한다. E2E/browser/원격 PR CI 등 수행하지 못한 증거는 `NOT TESTED`로 분리한다.
- 유사 도움말 primitive가 이미 있으면 재사용하고 SVAR native Gantt action이나 API/DB·scheduler 계약은 수정하지 않는다. 실제 제품 적용 범위·예외는 [Issue #715](https://github.com/planner77/masterGantt/issues/715)와 UI 검증 결과에서 관리한다.

## SVAR 데모와 API 확인

UI 기능 설계 전에 유사한 공식 데모가 있는지 확인하고 참조 URL, 확인일, 적용할 interaction, 차이, 사용하는 Core API/설치 버전을 설계 기록에 남긴다.

| 대상 | 확인할 공식 자료 |
| --- | --- |
| Gantt 기본 Grid/Chart | [Base demo](https://docs.svar.dev/react/gantt/samples/#/base/willow) |
| Task Editor/입력 배치 | [Editor demo](https://docs.svar.dev/react/gantt/samples/#/editor/willow), [Editor guide](https://docs.svar.dev/react/gantt/guides/ui-layout/editor/) |
| 우클릭/계층 명령 | [Context menu demo](https://docs.svar.dev/react/gantt/samples/#/context-menu/willow), [Context menu guide](https://docs.svar.dev/react/gantt/guides/ui-layout/context-menu/) |

데모와 현재 설치 버전의 기능이 같다고 가정하지 않는다. Core/PRO 범위를 확인하고 PRO의 비공개 구현을 복제하지 않는다. 자체 scheduling/resource 기능은 독립 domain/API로 유지한다. 데모에 유사 사례가 없으면 해당 사실과 자체 설계 근거를 기록한다.

문서/URL 조회와 실제 브라우저 조작을 구분한다. JavaScript 데모를 실행할 수 없거나 브라우저 도구가 없으면 interaction 검증은 NOT TESTED/BLOCKED다. 이번 기준 작성에서는 공식 guide 내용과 demo 주소를 확인했으며 demo의 실제 조작·화면 비교는 수행하지 않았다.

## UI 작업의 최소 설계 산출물

사용자 목표/주요 흐름, 변경 전 문제와 근거, 제안 배치 또는 텍스트 wireframe, 주요/보조 명령, 다음 상태별 동작을 적는다. 구조 변경이면 대안을 비교하되 사소한 변경에 불필요한 전체 재설계를 요구하지 않는다.

| 상태 | 기록할 내용 |
| --- | --- |
| 정상/읽기 전용/편집 가능 | 표시 정보, 가능한 동작과 거부 이유, server authorization 유지 |
| 로딩/빈 결과 | 진행 상태, 빈 이유와 다음 행동; 빈 화면을 오류처럼 표현하지 않음 |
| validation/요청 실패 | 필드별 오류, 복구 경로, 입력 보존, 중복 제출 방지 |
| session 만료/권한 거부 | 편집 취소/재인증 안내, 비밀번호·token 비노출 |
| 좁은 화면/긴 문자열/대량 항목 | 줄바꿈/축약/scroll 영역, 전체 내용 접근, Gantt lifecycle 보존 |

## Data-dense Table Column / Geometry 검토 기준 (Issue #403)

Project List, Resource/Admin 목록처럼 열이 많은 table을 설계·수정할 때는 시각적 인상뿐 아니라 **column budget과 browser geometry**를 함께 검토한다.

- 각 열을 fixed/minimum/flexible로 분류하고, 전체 percentage 합계와 별도 fixed-width 열이 가용 폭을 초과하지 않는지 확인한다.
- `white-space: nowrap`인 날짜·상태·코드·action 열은 실제 콘텐츠 + 좌우 padding을 포함한 최소 가독 폭을 확보한다.
- 긴 프로젝트명/분류명/소유자/설명, null 값, locale/timezone에 따라 길이가 달라지는 날짜/시간을 fixture에 포함한다.
- header와 body의 동일 열 경계가 맞는지, sibling cell의 bounding box 및 visible text가 서로 침범하지 않는지 확인한다.
- truncation/ellipsis를 사용하면 전체 값에 접근 가능한 title/tooltip/상세 경로 등 기존 접근성 패턴을 유지한다.
- viewport 축소 시 document 자체를 가로로 밀어내지 말고 table wrapper가 scroll을 소유하게 한다. 의도된 table scroll과 unintended document overflow를 별도로 판정한다.
- 390/768/1024/1440/wide desktop을 기본으로 하고, data table 레이아웃 변경은 최소 100% zoom, 가능하면 125% zoom에서도 smoke 검증한다.
- 열을 새로 추가하는 Issue는 기존 열의 회귀 검증을 Acceptance Criteria에 포함하고, 기존 percentage width를 기계적으로 재사용하지 않는다.

QA/browser evidence에는 viewport, locale/timezone, long-content fixture, `scrollWidth/clientWidth` 또는 동등한 geometry 근거를 남긴다. 정적 CSS/DOM 확인만으로 PASS하지 않는다.

## Data-dense Management List / Pane Geometry 검토 기준 (Issue #426)

이전 #426 Resource Catalog처럼 table이 아닌 관리 화면도 column budget과 같은 수준의 geometry 검토를 적용한다.

- sibling pane의 bounding box가 겹치지 않는지와 각 pane의 usable width를 함께 확인한다. 정보량이 다른 pane은 50:50을 기본값으로 간주하지 않는다.
- list row의 identity 영역이 profile/action의 intrinsic width 때문에 collapse하지 않는지 확인하고, profile·lifecycle·destructive action의 semantic boundary가 시각 순서와 keyboard Tab 순서에 일치해야 한다.
- search/filter toolbar, create form, list 사이의 수직·수평 경계를 측정하여 서로 침범하지 않는지 확인한다. wrap 전후 row height가 비정상적으로 급증하면 progressive disclosure 또는 breakpoint를 재검토한다.
- role/tag/button을 추가하면 현재 값만 확인하지 말고 0/1/최대 role 조합, 가장 긴 developer grade label, active/inactive/delete-unavailable 상태를 포함해 전체 geometry를 다시 계산한다.
- 긴 한국어/영문 name·code를 fixture에 포함하고 390/768/1024/1440/wide desktop에서 document overflow와 component-owned overflow를 구분한다.
- management footer는 secondary action과 primary commit action의 위치, 동일 높이/baseline, wrap/stack 후 접근성을 실제 bounding box로 검증한다.
- 기본 100% zoom에서 필수 검증하고 가능하면 125% zoom smoke도 수행한다.

## 관리자 인증 presentation 및 간격 소유권 (Issue #452)

세 관리 route는 같은 shell에서 로그인 전후 heading 위치와 gutter를 유지한다. 공통 page는 최대 100rem, 좌우 gutter 24px(640px 이하 16px), top 20px/bottom 40px, heading 24px와 heading→content gap 16px를 적용한다. 인증 panel만 최대 `32.5rem`, padding 1rem, gap 0.75rem으로 제한한다. desktop label/input과 submit은 bottom alignment를 맞추고 40px control-size에서 top/height 차이 ≤1 CSS px를 실제 bounding box로 검증한다. 540px 이하에서는 DOM 순서대로 입력·제출을 쌓으며 wrap 상태는 같은 행 비교와 구분한다.

- password input의 label과 고유 오류 ID를 연결하고 관련 오류가 있을 때 `aria-describedby`로 접근 가능하게 한다. 서버/네트워크/세션 오류를 모두 필드 validation으로 오인해 `aria-invalid`를 추가하지 않는다.
- Tailwind reset 뒤에도 border/background/padding/font/focus/error/disabled를 명시적으로 식별할 수 있어야 한다. [Preflight 공식 문서](https://tailwindcss.com/docs/preflight)의 margin/border reset을 실제 CSS cascade와 computed style로 확인한다.
- Enter 제출, 확인 중 중복 요청 차단, 민감 입력 삭제, 기존 focus/401/403/429/만료 재인증 및 영역별 권한 분리를 보존한다. 공유 component는 시각 구조를 소유하며 인증 controller를 합치지 않는다.
- button의 기본 외부 margin은 0이다. 부모가 gap/padding/position을 소유하고 같은 행 동급 action의 정렬을 검증한다. `.text-link`와 KPI `margin-top:auto`, Task Editor 44px hit-area 같은 의도 배치는 따로 보존한다.
- legacy margin 사용처 목록은 list/new/workspace/dialog/empty/error/KPI까지 포함하고 변경 전후 측정 또는 N/A 이유를 기록한다. 390/768/1024/1440/1920px와 긴 한글·영문·busy/error/focus를 검증한다.

인증 shell은 app-owned UI이므로 SVAR Gantt demo를 관리자 로그인 구현으로 대체하지 않는다. 기존 Gantt instance/권한/domain/API/revision 계약은 유지한다.

## 접근성과 반응형 검증

프로젝트의 기본 확인 폭은 390/768/1024/1440px이며 표준 규격의 공식 breakpoint라는 의미는 아니다. 변경 범위에 해당하는 화면에서 다음을 검사한다.

- 키보드만으로 진입/실행/종료 가능, 보이는 focus, 논리적인 이동 순서와 접근 가능한 이름. native element를 우선하고 custom tab/menu/dialog는 WAI-ARIA APG의 해당 패턴을 따른다.
- modal의 적절한 초기 focus, 내부 focus 유지, 허용된 Escape 닫기와 호출 지점 복원. 메뉴를 열었다는 이유만으로 하위 명령을 실행하거나 불필요하게 하위 메뉴를 펼치지 않는다.
- tab의 selected/tabpanel 연결과 방향키 이동. view 전환이 draft/선택/scroll을 잃게 하지 않는다.
- 문서 전체의 불필요한 가로 overflow가 없고 Gantt/Grid 자체 scroll과 구분된다. 작은 화면에서도 닫기·저장·복구 명령이 가려지지 않는다.
- 긴 한국어 작업명/설명, 빈 값, 에러/로딩 상태, readonly/edit 상태를 포함한다. 색상만으로 상태를 표현하지 않는다.

frontend는 변경 전후 screenshot 또는 재현 근거, viewport, 실행 명령과 Playwright test/fixture를 제공한다. qa_docs는 UI 인수 기준과 head SHA에 맞는 결과인지 비교한다. CSS/DOM 정적 확인, 실제 browser/E2E, 사람의 사용성 판단을 분리한다. 스크린샷만으로 keyboard나 server 권한 PASS를 판정하지 않는다.

## 공식 참고자료와 적용 근거

확인일: 2026-09-22. 이 자료들은 설계 근거이며 특정 library나 시각 스타일 도입 결정은 아니다.

- [Carbon UI shell header](https://carbondesignsystem.com/components/UI-shell-header/usage/): 전역 navigation/utility, viewport 기반 shell과 좁은 화면 대응을 UX-01/07에 참고했다.
- [Fluent 2 Layout](https://fluent2.microsoft.design/layout): 간격과 proximity로 관계/계층을 표현하고 내용에 따라 layout을 선택하는 원칙을 UX-08에 참고했다.
- [WAI-ARIA APG patterns](https://www.w3.org/WAI/ARIA/apg/patterns/), [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): 의미·keyboard·focus 검토의 기준이다.
- SVAR Editor/Context menu 공식 guide와 demo: 기존 Gantt interaction을 우선 검토하는 근거이며 프로젝트의 권한/저장 정책보다 우선하지 않는다.


## Issue #461 동적 탭과 소속 검색

Task/Summary는 기존 네 Editor 탭, Milestone은 두 번째 소속 작업 N 탭을 추가한다. #519부터 이 Task/Summary Membership 후보만 이름·날짜·상태를 표시하고 외부 ID/작업 ID는 숨긴다. ID/UUID 검색 및 canonical taskId 선택은 유지하며 Grid Milestone 필터와 Relation Editor의 식별자 표시 정책에는 영향이 없다. Keyboard 이동은 실제 노출 배열을 사용하고 active tab focus를 한 행 내부 scroll에서 보인다. 검색 combobox의 Arrow 이동은 aria-activedescendant와 visible option을 함께 갱신하며 Escape는 후보 목록→초안 확인→dialog 순서다. 진행 중에는 선택/닫기/Escape를 잠근다.

소속 표는 960px column budget을 유지한 소유 scroll container만 가로 넘치며 필터는 390px에서 한 열로 reflow한다. Header/Tab/Footer는 본문 세로 scroll과 분리한다. 다른 저장 단위의 dirty를 집계하여 cross-unit mutation을 차단하고 탭 이동은 초안을 유지한다. 연결 작업 열기/일정에서 보기·닫기·재조회에 전체 초안 폐기를 명시 확인한다. 기존 semantic tokens와 Editor 44px control/focus 규칙을 사용하며 제품 공통 시각 체계는 변경하지 않는다.

Readonly/completed lock은 후보 검색을 숨기거나 disable하지 않고 option의 mutation 불가 상태와 사유를 표시한다. Pending은 조회 입력도 잠근다. 소속 탭의 고정 footer는 기본 `저장`과 구분한 `소속 변경 적용`을 제공한다. 초안 확인 중에는 body를 inert로 처리하고 footer/submit mutation을 잠그며 계속 편집 버튼에 초기 focus를 둔 뒤 취소 시 원래 trigger에 복원한다.

Editable 검색 입력의 query와 별도 Membership 지정 값을 구분한다. query가 편집 가능하면 `aria-readonly`를 사용하지 않고 `aria-describedby`로 검색·조회 가능 및 소속 변경 잠금 안내를 연결한다. Option/action의 mutation 잠금은 유지한다. 소속 패널 검색 Enter는 입력 흐름 안에서 처리하며 pending에는 조회 필터도 disable한다. Geometry 증거는 표 header/body column 정렬, sibling cell/control 비중첩, tablist scrollHeight/clientHeight와 focus outline 경계, 긴 후보의 focused input/active option/listbox scroll owner 가시성을 함께 기록한다.

Horizontal tablist에서 overflow-y를 숨길 때 공통 focus outline과 offset을 합친 공간을 block padding에 확보해 외곽선이 잘리지 않게 한다. #461 실제 geometry 검증은 3px outline+3px offset의 6px 공간과 내부 scroll 높이를 검사한다.


## Issue #453 리소스 관리자 탭·표·모달 검증

Resource Catalog는 #453부터 독립 tabpanel 안 native table을 사용한다. 이전 #426 두 pane 비율/stack 기준은 활성 panel의 전체 가용 폭·비활성 접근/focus 제외로 대체하며 역할·등급 독립, 사용 여부, 초안, footer 보호는 유지한다. 최소 table budget 976/800px과 identity 240px, header/body 동일 경계, 셀 안 전체 action control containment, sibling 비중첩을 측정한다. 의도된 표 가로 scroll과 document overflow를 구분하며 검색·상태 toolbar는 390px에서 reflow한다.

생성/profile/폐기 확인은 app-owned native dialog 흐름이다. React autofocus만으로 showModal 후 focus를 주장하지 않고 실제 focused control을 검증한다. 초기 이름/등급/계속 편집, Escape와 계속 편집 후 복원, 명시 폐기 후 호출 버튼, 401 로그인 focus와 명시 초안 재진입을 확인한다. 공유 dialog primitive/API/auth를 바꾸지 않는다. pending 표시와 동기 handler guard, 명시 최신 GET과 자동 mutation 재시도 부재를 함께 검사한다.

동일 긴 KO/EN fixture를 390/768/1024/1440/1920px 기본 100% zoom에서 before/after 비교한다. before production Resource TSX/CSS는 fd8fdc9e9207ab43a6fb7ff85b5a5acbe91d4553 기준이며 header version은 브랜치 준비값 0.90.0이다. application 전체 byte 동일 baseline이라고 주장하지 않는다. before부터 document overflow는 0이었으므로 after 표 소유 scroll은 이전 document overflow 수정으로 설명하지 않는다. 1920px에서 작업 면적은 max100rem shell의 가용 폭을 기준으로 측정한다. 실제 125% browser zoom을 실행하지 못하면 NOT TESTED와 사유를 남기며 DSF/CSS zoom을 대체 PASS로 사용하지 않는다.

#453 pending native dialog는 disabled control에서 focus가 body로 빠지는 경우도 검증한다. 해당 모달에 focus를 두고 owned Escape capture로 반복 닫기 요청을 차단하며, Tab/ShiftTab·포인터 닫기·이중 제출·응답 이후 focus와 성공/실패 전환을 확인한다. 비pending Escape·탭 동작과 다른 화면은 가로채지 않는다. 원시 revision 번호는 표시하지 않으며 기존 If-Match 검증을 사용자용 최신 목록 안내와 구분한다.

## Issue #462 단계 조회 interaction

단계 popup은 전체/미지정/검색 가능한 Milestone을 제공하고 canonical 적용 예정일→외부 ID→작업 ID로 정렬한다. 후보에 외부 ID/작업 ID/적용 예정일/요청일 라벨을 분리한다. combobox는 Arrow/Home/End active option·Enter 선택·Escape popup 닫기·Tab 이동을 지원하고 active option을 listbox의 scroll owner 안에 보이게 한다. 선택/Escape는 trigger.focus({preventScroll:true})로 복원한다. 좁은 toolbar는 기존 grid에 별도 단계 행을 배치하며 전체 이름은 focus 가능한 동일 Editor 조회로 제공한다. readonly에서도 조회하며 pending 셀/메뉴의 disabled와 handler 차단이 일치해야 한다.

Grid Milestone 열은 기본 숨김 180px이며 기존 width/flex·내부 scroll budget을 보존한다. geometry는 390/768/1024/1440/1920px에서 toolbar 모든 control 경계·비중첩, popup/input/active option owner bounds, header/body 열 정렬, 표 모든 버튼과 소유 셀 경계·포커스를 측정한다. 스크린샷만으로 keyboard/권한/state PASS를 대신하지 않는다.

2026-10-06 SVAR 공식 [filter-tasks](https://docs.svar.dev/react/gantt/api/actions/filter-tasks/), [filtering](https://docs.svar.dev/react/gantt/guides/data-operations/filtering/), [links](https://docs.svar.dev/react/gantt/api/properties/links/) 문서를 조회했다. 설치 Core 2.7.3의 DataStore source map에서 filterTree(filter, open ?? true)를 확인하고 기존 공개 action에 open:false를 명시하여 tree-preserve를 검증한다. 최신 문서 조회와 실제 설치 Core browser 조작 증거는 별도로 기록하며 PRO helper는 도입하지 않는다.

Milestone 열 표시 시 공개 `set-columns`의 현재 사용자 width/flexgrow를 보존하고 `resize-grid`로 optional 열의 폭 증감만 반영한다. 작업명 최소 180px을 stage 열 추가로 소비하지 않으며 기본 최소 433px/단계 포함 613px/전체 optional 929px 예산은 Gantt 내부 scroll owner에서 처리한다. 2026-10-06 [공식 resize-grid action](https://docs.svar.dev/react/gantt/api/actions/resize-grid/)과 설치 Core 2.7.3 구현을 확인했고, 실제 grip 조절 뒤 Milestone 열 표시/숨김의 폭 보존은 관련 Chromium fixture로 검증한다.

## Issue #463 Dashboard interaction과 표 예산

#463의 일정 내부 peer 배치는 #518 이후 상위 `일정 / Milestone 대시보드` peer tab으로 대체한다. 동일 Gantt component를 유지하며 비활성 일정은 측정 가능한 크기로 overlay하되 visibility:hidden·inert·aria-hidden으로 keyboard/focus/접근성 조회에서 제외한다. 활성 Milestone 상위 panel만 세로 body scroll을 소유한다. 상위 tablist는 Arrow/Home/End와 활성 panel 관계를 제공한다. Milestone 선택은 #462의 검색·명시 ID 라벨·active option 가시성·Escape 복원(preventScroll)을 재사용한다. 다중 선택과 단일 picker는 같은 선택 상태를 표현하고 다중값을 조용히 단일값으로 덮지 않는다. 추가 조건과 원인 영역은 disclosure 의미를 공개한다. 원인 확인은 제목에 focus를 옮기고 Escape/닫기 뒤 trigger로 복원한다. readonly는 조회·필터·원인·drill을 허용하며 pending/stale에서는 조회 결과에 대한 이동 버튼과 실행 handler를 함께 잠근다.

Milestone 전체 상태 표의 최소 예산은 1052px이다. identity는 최소 260px의 가변 열이고 날짜 112px, 상태 96px, member progress 160px, 완료/전체 104px, 선행 차단 88px, 위험 88px, 조회 144px을 둔다. 긴 이름·외부 ID·UUID는 cell 안에서 wrap/ellipsis와 전체 title로 접근한다. 숫자는 우측 정렬하고 공수는 별도 표에 둔다. 작은 폭에서는 필터/KPI를 reflow하고 표 자체 가로 scroll을 사용한다. 활성 Milestone 상위 panel이 세로 scroll을 소유하며 document/sibling overflow를 만들지 않는다.

로컬 Chromium 근거는 `tests/e2e/milestone-dashboard-state.spec.ts`의 390/768/1024/1440/1920px 화면과 geometry, `tests/e2e/milestone-stage-dashboard.spec.ts`의 실제 SQLite drill/Gantt 상태 조작으로 구분한다. geometry는 header/body alignment, 모든 row button의 cell containment와 비중첩, 필터 control 경계, 실제 focus outline 가시성, popup viewport/active option/input 경계, tab 높이와 body scroll owner를 측정한다. 변경 전 actual 화면은 NOT TESTED이며 baseline `603cd029d279ddc5b70309786abf8876b6bd1692`의 일정 화면에는 peer 대시보드가 없다는 source 재현 근거를 사용한다. 실제 기기·screen reader·최종 수동 UX와 원격 CI는 별도 검증이다.

2026-10-06 [공식 scroll-chart action](https://docs.svar.dev/react/gantt/api/actions/scroll-chart/)과 설치 Core 2.7.3 `DataStore.d.ts`의 공개 left/top 계약을 확인했다. 일반 peer 복원은 visible·세대·scope/filter key를 확인하고 기존 canonical/column queue 뒤에 공개 viewport action을 직렬 적용한다. native fullscreen과 scheduling 정책은 변경하지 않는다. 복원 오류는 canonical reset/remount를 호출하지 않는다. 공개 scroll event/state 진단은 개발/test에만 한정하며 최근 256건의 공개 scroll/resize/select 진단을 보존한다. select 진단은 ID/show/eventSource에 한정하며 Task 본문이나 비밀값을 포함하지 않는다. 문서 조회와 실제 Chromium의 public state/DOM 및 후속 layout 유지 근거는 구분한다.

변경 전 재현 근거는 baseline `603cd029d279ddc5b70309786abf8876b6bd1692`의 `src/features/projects/project-readonly-view.tsx`다. 해당 source의 일정 영역에는 Gantt만 있고 Milestone Dashboard peer가 없다. baseline에서 Project 직접 링크를 열어 일정 탭을 선택하는 절차와 변경 후 peer 선택 절차를 비교한다. 변경 전 실제 캡처는 수행하지 않았으며 source 비교를 실제 browser PASS로 표시하지 않는다. geometry는 실제 표시되는 control만 집계하고 닫힌 details 자식의 캐시 bounding rect는 `checkVisibility()`로 제외한다.

공용 단계 popup은 anchor와 현재 viewport의 실제 여유를 계산한다. 검색·border·padding·list margin을 포함한 chrome 높이를 실측해 list max-height를 제한하고 아래 공간이 부족하면 위로 배치한다. 가로 경계는 viewport 안으로 clamp하며 열린 상태의 viewport resize와 외부 scroll에서 다시 배치한다. 내부 list scroll은 owner 안에서 유지하고 End active option과 Escape trigger focus 복원을 검증한다. #750의 390px 실측에서 native scrollIntoView 뒤 active bottom이 list bottom을0.5px 넘었다. keyboard 이동은 현재 option/list rect로 남은 상단 또는 하단 넘침을 Math.ceil하여 목록 scrollTop만 한 방향으로 동기 보정한다. 입력 focus·선택·popup 배치와 상위 viewport/Gantt는 추가로 이동시키지 않는다. End/Home/Arrow의 active option 전체 가시성을 기존0허용오차로 검사하며, 원래 목록보다 큰 항목의 완전 containment까지 보장한 것으로 확대하지 않는다.

## Issue #464 교환·Copy 확인 interaction

Copy 영향 확인은 기존 Task 메뉴와 키보드 Paste의 공통 Workspace dispatch에 둔다. 영향 표는 제외 explicit row 수와 변화 Task/Summary 수를 별도로 표시하고, 기존 target과 복제 예정 target(원본 ID)을 구별한다. 검토 revision/command가 바뀌면 기존 동의는 사용할 수 없다. 완료 잠금·권한·서버 validation 실패는 확인으로 우회하지 않는다. native fullscreen host를 기존 portal 패턴으로 관측해 fullscreen 안에서도 dialog와 초기 취소 focus가 보이도록 한다. 취소는 저장하지 않고 호출 목적지로 `preventScroll` focus를 복원한다.

Import preview는 조회 중 취소·abort를 허용하고 generation이 다른 늦은 응답을 적용하지 않는다. commit은 동일 File·대상·preview revision/digest로만 실행하고, 동기 pending guard와 실제 disabled/닫기/Escape가 일치해야 한다. 401/412/네트워크 실패에는 File을 보존하되 이전 preview로 자동 재저장하지 않는다. 조회·검토와 DB commit의 상태 문구를 분리한다. JSON Export의 legacy mixed 안내도 실제 다운로드에 사용할 최신 snapshot revision에 연결한다.

새 표의 수치·범위는 서버 DTO를 표시하며 클라이언트에서 effective membership/Ready/공수 계산을 재구현하지 않는다. Copy 표 720px, Import 표 960px 최소폭과 `min(360px,40dvh)` 표 내부 세로 budget을 사용한다. Copy/Import의 고정 헤더·action과 내부 body 세로 스크롤을 유지하고 390/768/1024/1440/1920px에서 문서 overflow 0, 표 자체 가로 스크롤, header/body 정렬, 표시되는 모든 control의 cell/owner containment와 비중첩, focus outline 및 native dialog keyboard 경계를 실제 측정한다. 닫힌 details·inert·비표시 자식은 표시 control로 세지 않는다. 변경 전 실제 캡처와 변경 후 실제 증거, mock과 실제 SQLite, 로컬 LFF와 원격 CI는 각각 구분한다. 설치 SVAR Core 2.7.3의 Task/canonical/viewport 계약은 유지하고 PRO 교환 UI나 새 Gantt 엔진을 복제하지 않는다.

Import 412에서는 파일과 dialog를 유지한 채 `최신 일정 조회`로 전체 canonical snapshot을 명시적으로 조회한다. 이 GET은 Workspace ready 상태를 유지하고 dialog를 unmount하지 않는다. 기존 preview를 무효화한 뒤 새 revision이 표시되면 사용자가 `다시 미리보기`와 `기존 일정에 추가`를 각각 실행한다. 자동 preview/commit은 없다. 최신 조회도 취소·target/generation·AbortSignal을 검사하며, 취소하거나 프로젝트가 바뀐 뒤 도착한 응답은 parent snapshot 적용 전에 폐기한다. 조회 실패에는 File을 유지하고 명시적 재조회만 허용한다.

#464의 변경 후 Chromium 증거는 `output/playwright/issue-464/`의 Copy·Import·Excel·JSON별 390/768/1024/1440/1920px PNG 20개와 geometry JSON 20개다. 2026-10-06 마지막 영향 검증은 Import 기존 2개·412 최신 조회 복구 2개·5폭 geometry·SVG/PNG/Excel·다중 Copy canonical·pending Copy 412의 8개를 실행해 PASS했다. 이전 source와 무관한 Copy fullscreen·JSON 최신 revision·외부 revision·완료 경계·Editor 리뷰 2개는 재사용하여 고유 14개 범위를 검증했다. 단일 실행의 14 PASS나 원격 전체 회귀 PASS로 해석하지 않는다. 최초 테스트 메뉴/문구 선택 실패와 별도로, Manager가 발견한 Import 412 최신 조회 수단 누락은 제품 보완 사항으로 기록한다. 실제 SQLite 통합·독립 QA·원격 CI 및 실제 기기/스크린리더 결과는 [테스트 계획](TEST_PLAN.md)에서 별도로 확인한다.

작업 메뉴를 열기 위한 미선택 행 선택은 공개 `select-task`의 `show:false`로 Core에 반영한다. 이미 보이는 호출 대상의 위치를 선택 직후 자동으로 이동시키지 않으며, 일반 클릭·키보드 선택의 기존 reveal 및 modifier/multi-selection은 유지한다. 메뉴가 열린 뒤 실제 사용자 스크롤·resize에는 기존 guard가 즉시 메뉴를 닫고, 같은 위치의 지연 scroll 알림은 무시한다. 설치 Core 2.7.3 타입과 [공식 select-task action](https://docs.svar.dev/react/gantt/api/actions/select-task/)의 show 기본 true/false 계약을 2026-10-06 확인했다. 하단 가상 행의 미선택 namecell 우클릭과 native/public 수직 위치 보존은 `tests/e2e/task-context-menu-scroll.spec.ts`에서 검증하며, 문서 확인과 실제 browser 결과를 구분한다.

2026-10-06 context 선택 수정 후 좁은 Chromium 4개(하단 가상 행 미선택 우클릭, 화면 밖 Chart 우클릭/실제 스크롤 닫힘, 다중 Copy canonical, pending Copy 412)는 같은 source에서 PASS했다. 하단 이름 셀 우클릭 후 native/public top192와 소유/Core 선택을 유지하고 Copy 조회에 POST를 만들지 않았다. 실제 이후 스크롤은 메뉴를 닫는다. 기존 40개 화면/geometry는 layout 변경이 없어 재사용하며 실제 #464 통합 fixture와 원격/독립 QA 결과는 별도로 판정한다.

Context 선택은 기존 Copy 완료 feedback도 보존한다. 미선택 목적지 우클릭 직후 조건부 feedback 줄을 제거하면 Gantt 높이가 바뀌고 scrollIntoView된 Grid 조상의 위치가 clamp되어 새 메뉴가 닫힐 수 있기 때문이다. 메시지는 clipboard의 복사 결과를 계속 설명하며 일반 클릭·키보드·modifier 선택의 기존 메시지 정리는 유지한다. Copy→더 아래 목적지 이름 셀 우클릭→활성 Paste 위치 submenu→소속 영향 확인·취소의 실제 경로를 검증하며 clipboard/revision 조건이나 실제 사용자 scroll 닫힘을 완화하지 않는다.

Copy feedback 보존 보강 후 같은 좁은 Chromium 4개를 다시 실행해 PASS했다. 확장된 하단 가상 행 회귀는 Copy→한 행 아래 미선택 목적지의 실제 scrollIntoView/이름 셀 우클릭→활성 Paste/Below→소속 영향 확인·취소까지 도달했다. 우클릭 전후 Grid 조상 위치와 Gantt 높이, native/public top192를 유지하고 DB mutation은 0회다. 실제 사용자 이후 스크롤 닫힘과 기존 다중 Copy/pending412도 유지했다. 원본 actual 통합 테스트의 수정 후 결과는 별도 근거다.


## Issue #492 작업 Hover Tooltip — SVAR 공식 경로

2026-10-06 SVAR React Gantt 공식 [Adding tooltips](https://docs.svar.dev/react/gantt/guides/tasks/add-tooltip/)와 [Tooltip API](https://docs.svar.dev/react/gantt/api/tooltip/)를 확인했다. 다만 설치 2.7.3의 실제 PR CI에서 wrapper/custom resolver 경로가 일반 Task에는 동작하면서 Milestone·WBS scope에서는 content를 만들지 못했고, hover shell이 기존 Header Tooltip과 동시에 `role=tooltip`으로 남는 회귀가 확인됐다.

#492 최종 구현은 이 실증 결과에 따라 기존 app-owned Header Tooltip 패턴과 `TASK_TARGET_SELECTOR`를 재사용한다. Grid/Chart의 mouse move를 event delegation으로 canonical taskId에 연결하고 `ProjectTaskDto.start/end`만 표시한다. hover 대상이 없거나 keyboard focus/scroll/영역 이탈이 발생하면 Task Tooltip을 제거해 #315/#316 Header Tooltip과 동시에 accessible tooltip이 존재하지 않게 한다. 긴 이름은 viewport 안에서 wrap하고 pointer-events를 받지 않으며 fullscreen frame 내부 fixed overlay로 표시한다. PR CI #2040에서 부모 hover state가 #490 viewport 복원과 교차해 scrollLeft를 120→91로 바꾸는 회귀가 확인되어, Tooltip state/event listener는 전용 child layer로 격리하고 Gantt 부모 렌더 경계를 건드리지 않는다.


### Issue #456 Task Editor 폼 검토 기준

- schedule 날짜·기간·mode는 이름이 있는 fieldset으로 인접하게 배치하고 작은 화면에서도 label 연결과 읽기 순서를 유지한다. 설명/URL은 별도 semantic group으로 묶되 기존 설명 읽기 폭과 resize를 줄이지 않는다.
- 진행률은 slider와 실제 숫자 text·focus outline의 containment를 함께 확인한다. document horizontal overflow 0만으로 내부 clipping을 PASS 처리하지 않는다.
- Footer action은 label/padding 기반의 폭과 pending label budget을 사용한다. 숨김 sizer는 accessible name을 중복시키지 않으며 normal/pending 상단·높이·폭 차이는 1px 이내여야 한다. native action hit area 최소 44px와 모바일 multiline 자연 높이를 보존한다.
- 실제 pending에서 disabled 버튼→body focus→반복 Escape를 확인하고 readonly/dirty/unlock 이후 기존 Escape, nested dialog, 401/412·reload와 교차 draft 잠금도 별도로 검증한다. 화면 캡처는 keyboard/state evidence를 대신하지 않는다.
- Gantt 보존은 실제 public/DOM scroll, 존재하는 header 열 폭, 선택/tree/scale/scope/fullscreen과 instance를 함께 비교한다. 빈 배열이나 instance identity만 비교한 결과를 전체 상태 보존 PASS로 사용하지 않는다. 실제 날짜/filter/scope 이동은 이전 viewport로 덮지 않아야 한다. active name/status filter에서 metadata 저장으로 실제 표시 ID 집합이 바뀌는 경우도 확인한다. raw query가 같은 것만으로 동일 필터 상태라고 판정하지 않는다.

#456의 390/768/1024/1440/1920px before/after와 대표 상태 evidence는 TEST_PLAN에 기록한다. B #490 및 C #491은 별도 후속/NOT TESTED이며 이 항목을 통해 인수하지 않는다. SVAR 자료 확인일은 2026-10-06, 설치 Core는 2.7.3이다. 공식 문서 확인과 실제 브라우저 조작 증거는 구분한다.

## Issue #457 공통 관측과 coverage 계약

[전 화면 coverage](ISSUE_457_UI_UX_COVERAGE.md)는 각 표면의 route/entry·fixture·child Issue/PR·실제 viewport/state·source/test/env provenance·artifact·판정·남은 이유를 함께 기록한다. 전체 행의 대표 PASS를 해당 화면 모든 상태 PASS로 확대하지 않는다. 이전 source의 before/after와 현재 actual browser를 구분하고 동일 product/CSS 변경0은 KEEP로 판정한다. 일반 회귀 실행은 tracked evidence를 덮어쓰지 않아야 하며, 증거 게시 경로는 명시적으로 opt-in한다. KEEP/REGRESSION 같은 판정은 명시적 source baseline과 비교할 때만 계산하고 baseline 없는 관측은 중립 상태로 기록한다.

공통 observer는 표시 control의 경계/배경/padding/font/높이, 실제 label/description, native focus-visible/outline와 clipping owner, error/disabled 상태를 관찰한다. populated row/header/control의 최소수를 명시하며 empty colspan·숨은 text·0rect·inert/비활성 panel을 제외한다. 형제 control만 비중첩 검사하고 parent-child를 같은 층으로 비교하지 않는다. Cell text 침범과 의도된 ellipsis/clip은 구분하며 document overflow는 clientWidth+1, table/Gantt 내부 scroll은 별도 소유자로 측정한다. viewport와 owner에 실제 교차하는 row 수와 usable budget을 수집하며 가상 DOM 수를 전체 Task 수로 부르지 않는다.

비교 환경을 먼저 맞춘다. #457 cross-admin은 같은390/768/1024/1440/1920px·높이900·ko-KR/Asia-Seoul/default100%를 사용한다. 설명 줄 수의 정상 높이 차이를 공통 shell 실패로 판정하지 않는다. Native125가 실행 불가능하면 NOT TESTED로 남기고 DPR를 zoom으로 대체하지 않는다. 관찰용 scroll 준비는 keyboard 접근 증거와 분리하며 마지막 action은 native Tab로 owner 안에 보이는 실제 focus outline을 확인한다. 기존40px admin/44px Task Editor/nested Relation 자체33.5px 예외를 보존한다.

실제 browser·E2E·source-only·분리 CSS 실험·원격 CI·독립 ui_ux/QA 결과는 각각 기록한다. 실행별 HTML/trace/JSON 원본을 다음 실행 전에 분리 보존하고 후기 hash를 이전 capture에 소급하지 않는다. #452 first PR에는 지역 observer만 있었으며 재사용 helper를 당시부터 존재한 것으로 쓰지 않는다. B#490/C#491와 별도로 실제 React boundary 자동화는 #502, 실제 배포·native125 환경 검증은 #517에서 추적하며 사진/문서만으로 Epic 완료를 선언하지 않는다.

[Follow-up #502](https://github.com/planner77/masterGantt/issues/502)는 실제 React error boundary 자동화를 추적하고, 환경별 native125/실기기·screen reader·최종 수동 UX/배포 source·version은 [#517](https://github.com/planner77/masterGantt/issues/517)에서 FOLLOW-UP/NOT TESTED 또는 BLOCKED로 추적한다. ui_ux·infra·qa_docs가 #517 환경 증거를 작성/비교/독립 확인하고 Manager가 환경 제공과 수용 범위를 판단한다.

#457 독립 검토의 provenance 정정: 목록 `list-populated-1440`/`list-no-result-1440` key는 별칭이며 실제 JSON/PNG는1280×720이다. Current62 JSON은 ko-KR/Asia-Seoul/높이900/DPR1 49개, en-US/Asia-Seoul/높이900/DPR1 11개, en-US/Asia-Seoul/높이720/DPR1 목록2개다. 정상 Master auth는 기존 autofocus 때문에 focused/focusVisible=true이므로 normal을 비포커스 baseline으로 해석하지 않는다. 과거capture/test/source hash와141개raw PNG/JSON은 그대로 유지한다. 착수 시 stacked 계획과 달리 parent PR#500 외부 병합 후 최종 base는 main `24072f4fd28cd1306b3c348d3f7da1a0e3dbc075`/0.92.1이며 tree `6a322cc119ed5b0a435f3b1ff20fe5826035ed66`이 원래 capture source b397eedf35d50befb4ae17e623036f0a8d77f556과 정확히 같아 LFF를 재사용한다. 실제 운영 배포는 #517 NOT TESTED/BLOCKED다.

## Issue #490 설정 폼 검증 적용

설정 탭의 native Home/Arrow/End 및 Tab 이동에서 focus ring은 scroll owner 안에 완전히 보여야 한다. outline 3px + offset 3px인 소비자는 최소 6px 여유를 확보한다. Calendar 입력의 식별 가능한 테두리·padding·focus·disabled 표현과 footer의 같은 행 높이/간격, 좁은 폭의 자연스러운 wrap을 측정한다. 일반 정보·보안·unlock의 정상 표현은 기존 공통 form-field를 재사용한다. Task Editor의 44px 정책과 공통 전역 token은 변경하지 않는다.

Pending Escape 회귀는 busy DOM 반영 직후 지연 없이 두 번 누른다. listener 준비 대기나 50ms 간격으로 실패를 숨기지 않는다. BODY 초점·가장 위의 native modal 소유·중첩 nonbusy modal·busy=false/unmount cleanup을 분리한다. PNG만으로 keyboard/초안/권한/viewport 보존 PASS를 대신하지 않는다. 실제 125% zoom, 실기기와 screen reader는 [환경별 후속 #517](https://github.com/planner77/masterGantt/issues/517)의 NOT TESTED/BLOCKED 범위다. 상세 비교는 [Issue #490 검토 기록](ISSUE_490_UI_UX_REVIEW.md)을 따른다.

#490 검증 보완은 기존 국가 select의 UA focus 관측과 새 Calendar .field의 focus 관측을 분리한다. 390px에서 국가→적용 범위 select→시작일 input을 native Tab로 이동하고 browser가 보이도록 스크롤한 실제 bbox/outline3px+offset3px/clip owner를 확인한다. 화면 아래의 focused input 사진이나 기존 country의 UA outline1px을 새 field focus PASS로 쓰지 않는다. 유효 password rotation은 대표1440px 실제 pending/204 성공/session 교체 경로로 추가하며 모든 상태×5폭으로 확대하지 않는다. canonical refresh 중 BODY 초점은 실제 기존 정책으로 기록하고 정상 닫기/로그아웃/unlock의 호출 초점 복원과 구분한다.

## Issue #491 소비자 전송 폼 검증

실제 FIX는 템플릿 저장 field/footer와 action peers의0px gap, Export footer의0px 수평/세로 gap, JSON Import region의6px native ring 예산 부족이었다. 로컬 form/footer gap12px와 Import body8px/scroll-padding8px/table scroll-margin8px으로 보완한다. 36px compact Export 입력과 browser-native13px radio/checkbox는 기존 경계·label·focus 계약을 충족하므로 전역40px 강제나 choice restyle을 하지 않는다.

회귀 oracle은 실제 `.dialog-actions`/`.form-actions` bbox의 peers gap≥11px, 같은 행 top/height≤1px, 템플릿 마지막 field/footer gap≥11px와 native region ring의 viewport/실제 clipping owner containment를 검사한다. text/date/select/textarea 경계 assertion을 native choice에 적용하지 않는다. choice는 label·nonzero rect·native appearance를 검증하고 genuine Tab/ShiftTab proof와 관찰용 resize/full-page 캡처를 구분한다.

[Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)의 5폭·대표 native focus·actual API/controlled fixture·실행별 원래 실패·source/spec/helper hash·지원 entry N/A를 참조한다. CSS 보완은 공용 dialog의 preview 취소/commit busy·401/412·민감 입력 clearing·Gantt 보존 의미를 바꾸지 않는다. 새로운 shell/flow/견적 modal/CSV mapping을 도입하지 않는다.

Issue #491의 최신 검증 기준은 main `d8d0bb3bab5d13ca68a6b319e116dec4ca24d48d`/0.94.4이며 제품4/spec/helper byte를 유지한 after-current8case PASS다. 역사적0.94.3 증거와 최신 선택 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)에서 구분한다. 템플릿 instantiate는 실제 navigation·편집 상태·원본 불변을 확인했으며201은 서버 계약값으로 response.status 직접 검증이 아니다. 공식 원격 CI와 최신 독립 QA는 별도 판정 전까지 NOT TESTED다.

Issue #491의 두 번째 통합 최신 기준은 main `61a5f511d79e1f9429635bb0da35c0c02ee2163c`/0.95.1이다. 기존 #492 HoverTooltip 변경을 보존하고 동일 소비자 제품4/spec/helper로 새8case PASS를 확인했다. 이전0.94.3/0.94.4는 역사적 검증으로 보존하며 총10run61case(50PASS/11원래FAIL)와 최신 관측은 [Issue #491 검토](ISSUE_491_UI_UX_REVIEW.md)를 따른다. create/copy/instantiate201의 간접 근거와 직접 response.status 검증은 구분한다. 공식 CI와 최신 독립 검토는 별도다.

## Issue #502 Error Boundary 복구와 환경별 접근성 경계

실제 route error boundary는 일반 API/network 오류 상태와 별도 검증한다. E2E probe는 오류 전 keyboard focus가 있던 테스트 control에서 실제 client render 오류를 일으키고, fallback의 `다시 시도`를 native Tab/Enter로 실행한 뒤 reset된 segment에서 같은 probe focus가 복원되는지 확인한다. 이 절차는 screenshot만으로 대체하지 않는다.

Probe UI는 제품 기능이 아니며 production에서 활성화하지 않는다. `NODE_ENV !== "production"`과 명시적 E2E flag를 동시에 요구하고, gantt-demo는 추가 query opt-in까지 요구한다. 일반 사용자가 접근하는 화면·권한·데이터 계약은 이 검증을 위해 변경하지 않는다.

자동 Chromium 390/1440px 결과는 실제 boundary/keyboard/focus 범위에만 적용한다. native125% zoom, 실기기, screen reader, 최종 수동 UX 및 운영 reverse proxy/source-version 일치는 환경별 후속 [#517](https://github.com/planner77/masterGantt/issues/517)에서 검증한다. DPR 또는 device emulation을 native zoom 근거로 사용하지 않으며, 환경이 없으면 NOT TESTED/BLOCKED를 유지한다.


### #502 자동화와 #517 환경 검증 분리

PR #516의 Error Boundary 하니스/keyboard/focus 검증은 #502의 자동화 범위다. 실제 브라우저 native125%·실기기/screen reader·최종 수동 UX·운영 source/version/proxy는 #517의 환경별 범위이며, #502 CI 또는 merge/close를 해당 환경 PASS로 해석하지 않는다.


## Issue #514 — null 시작과 입력 뒤 viewport 복원 경계

canonical start=null을 renderer anchor가 있는 날짜 작업으로 취급하지 않는다. 해당 native `select-task show:xy`만 공개 `show:y`로 좁혀 선택/focus·수직 reveal을 유지한다. dated native xy, Context Menu false, modifier/checkbox/keyboard와 canonical-owned 선택은 일괄 변경하지 않는다.

지연된 peer viewport 복원은 실제 작업면 pointerdown/wheel/keydown과 source/snapshot/instance/sync/visibility/scale/column/grid 변경 뒤 취소한다. DOM와 Core 경로를 각각 검증하며 marker 해제나 screenshot만으로 사용자 위치 보존을 판단하지 않는다. public/native 위치가 rounding 때문에 다를 수 있으므로 입력 직후 각각의 값을 pending queue 후 각각 비교한다. 복원 준비의 RAF는 앱 통합 선택이며 SVAR layout-settled 보장으로 기록하지 않는다. Production DOM 복원은 snapshot/reset generation/instance/input/geometry를 검사하고 Core 복원은 실제 canonicalSyncVersion ref를 검사한다. DOM sync marker는 기존 개발/test 전용 추가 검사이며 개발 browser 증거를 production marker PASS로 해석하지 않는다.

설치 Core2.7.3와 2026-10-08 공식 [select-task](https://docs.svar.dev/react/gantt/api/actions/select-task/)·[scroll-chart](https://docs.svar.dev/react/gantt/api/actions/scroll-chart/)의 공개 계약을 확인했다. 문서 URL 조회와 실제 project fixture Chromium pointer 증거를 구별하며 공식 demo 실제 조작은 NOT TESTED다. Core 공개 action을 사용하고 PRO·비공개 state·날짜 픽셀 탐색 구현을 추가하지 않는다. 좁은 화면의 기존 내부 작업면 제한은 [프로젝트 UX](PROJECT_UX.md#issue-514--grid-시작-위치와-지연된-peer-복원)를 따른다.

## Issue #530 동일 원장 통합 UI 검증

Resource 기본 현황·세 계층·두 Milestone 비교표·주/월 Resource Plan은 같은 합성 원장을 실제 SQLite/HTTP로 읽어 검증한다. 원시 합계 외에 현재 응답의 기간·기준일·환산값·출처, 상세 Task/Assignment scope를 확인한다. Group 소계의 합을 Grand로 대체하지 않는다.

390/768/1024/1440/1920px의 populated 비교표는 문서 overflow와 표 내부 scroll, 셀 control containment를 측정한다. keyboard Enter로 실제 계층과 상세를 열고 제목 focus 및 Escape의 visible trigger 복원을 확인한다. Gantt는 instance뿐 아니라 public/native viewport·선택·열·tree를 별도로 대조한다. 합성 fixture의 자료량으로 수직 overflow가 생기지 않는 경우 이를 nonzero 수직 viewport 검증으로 보고하지 않는다. 긴 이름과 많은 행의 기존 mock 회귀 및 실제 원장 통합 증거도 구분한다.

Resource 임시 이동 반환의 검증은 고정 1440px에서 서로 다른 비영 Core/native 위치의 nested pop, 현재 보기의 가장 이른 baseline으로 전체 해제, pending 복원 중 실제 wheel 이후 사용자 위치 유지까지 포함한다. 반응형 5폭 검증과 고정 geometry 상태 보존 검증은 분리한다. frame 기록의 조건 검사와 canonical queue의 실제 target filter 검사, Core 좌표와 native owner 좌표 검증을 각각 수행하며 hidden/inert·분리·교체된 native owner에는 복원을 적용하지 않는다.

Issue #530의 추가 직접 경로는 실제 API로 T1과 개인 Assignment2개의 기간만2026-09-28~10-02로 이동한 명시 파생 원장에서 검증한다. M1 원인→정확한 Resource(T1/Assignment2,known7.5 M/D)→지연 KPI1→정확한T1 일정→원래 Resource 지연 상세→원래 M1 원인·검색·기간·focus의 두 단계 LIFO 복귀와 조회 전후 canonical/revision 불변을 확인했다. 실제 server asOf2026-10-08과 해당 report scope/환산을 사용하며 공통 기본11.5 M/D 원장과 파생 조회 context를 혼합하지 않는다. Source-bound report/detail은 같은 binding의 POST query로 대조하며 binding 없는 GET fallback으로 범위를 확대하지 않는다. [실행 증거](../output/playwright/issue530/cross-flow-evidence.json)는 제품4개·fixture/helper 불변, 기존spec32,454byte prefix 보존, 추가case1건12.0초PASS를 기록한다.
## Issue #549 — Timeline 기술 기반과 후속 UX gate

[Milestone Timeline](MILESTONE_TIMELINE.md)의 current/target/compatibility 표를 따른다. 현재 native Milestone 행과 빠른 보기를 유지하며 모델/개발 probe만으로 후속 lane keyboard/focus/Escape/관리 UX PASS를 주장하지 않는다. 표시 설정은 작업 조건·활성 필터 수와 독립이고 전체 모집단/viewport 안 없음/일반 작업 없음/null 일정은 별도 상태다. MT1 browser는 390/768/1024/1440/1920px의 Core geometry·same-instance·공개 이벤트·무변경을 검증한다. 공식 demo URL 조회와 실제 설치 Core 앱 fixture 조작은 구분하며 후속 UI의 keyboard/focus/overflow 검증은 별도다.

## Issue #551 — lane와 주 단위 calendar 표시

실제 배치는 앱 소유 64px sibling lane → native Grid/date header → Task rows다. ON인 숨은 peer 탭은 공간을 유지하고 OFF만 반환한다. 고정 44px 높이, 상하 10px, 최대 160px 이름/상태 두 줄, outline 3px+offset 3px의 외곽 6px를 사용한다. 개별 최소 읽기 폭 96px/묶음 120px 미확보는 glyph-only 축소 대신 전체 목록 fallback이다. 현재 control은 160px이고 양쪽 focus 외곽+2px 여유의 176px 분리 기준으로 묶는다. 이름 ellipsis·전체 accessible name·keyboard 상세를 함께 제공하며 묶음은 N개 Milestone+날짜 범위로 표현한다.

native Chart plot 원점/폭과 lane을 직접 비교하고 Grid/Chart row y/height·각 날짜 tick을 검증한다. sticky 전체 목록과 실제 scroll owner/window 교집합 후 control만 clamp하며 anchor는 그대로다. 390px 논리 작업면과 물리 화면 밖·물리폭 부족을 구별한다. 실제 focus 외곽의 viewport/owner 포함, center hit와 pointer-events:none guide, Task pointer/context menu/selection, peer height/scroll, 같은 instance를 확인한다. desktop pointer를 touch PASS로 표현하지 않으며 Chromium touch emulation과 실물 기기는 별도 환경이다.

공개 Week 대안은 scoped Monday 시작과 동일 주 셀의 Gregorian 월·연도 span이다. 짧은 셀 label은 ellipsis하되 [Monday,nextMonday), 포함 월, ISO week-year를 accessible name/keyboard detail에 제공한다. 월 1일은 주 셀 내부 x로 비교하며 native 월 셀 경계가 있는 것처럼 검증하지 않는다. Calendar 지원 범위 밖 exclusive-end metadata는 표시 전용이고 해당 주 전체 근무일을 미산정으로 안내한다. [상세 계약과 원본 실패](MILESTONE_TIMELINE.md#issue-551--opt-in-lane와-공개-week-구간-표시)를 따른다.

#551 최신 로컬 검증은 동일 source Chromium17/17 PASS(46.4s), 직접 관련 Unit29 PASS, typecheck/변경 lint PASS다. [선별 실행 계약](../output/playwright/issue-551/review-selected/execution-contract.json)에 실행 시각·source SHA와 최초 FAIL/경고 범위를 구분한다. 로컬 결과는 독립 QA 및 원격 quality/e2e/docker를 대체하지 않는다.


## Issue #618 — Target composer와 연결 상태

Target composer/Task 연결 child는 기존 WorkspaceDialog와 semantic token을 사용한다. 직접/상속/legacy 출처를 색상 외 텍스트로 구분한다. 종류·label·수량·공정 입력에는 실제 label을 제공하고 System의 기본1식을 물리 Equipment 대수와 혼동하지 않는다. 고급 controls/roles는 기본 Target 구성에서 펼쳐보기/기존 관리 경로로 분리한다.

loading/empty/no-results/error/retry, readonly/edit/dirty/pending/stale/inactive/미매핑을 별도 표현한다. dirty 상태는 늦은 조회로 교체하지 않으며 401/412는 입력을 보존한 재인증/재조회 안내다. pending에서는 중복 저장/닫기/탐색을 잠그고 Escape/취소는 명시 폐기 확인을 거친다. 관리자 master 저장은 별도 transaction이며 이미 저장된 항목을 Project 취소로 되돌렸다고 표시하지 않는다.

390/768/1024/1440/1920px 및 긴 한글/동명이름에서 실제 overflow·Tab/Enter/Escape·focus trap/복귀를 확인한다. 목록과 상세는 좁은 화면에 적층하고 긴 canonical ID는 줄바꿈한다. 조작 영역44px·내부 scroll·기존 Gantt 보존 계약을 재사용한다. DESIGN Delta=B(기존 원칙 구체화), 새 전역 디자인 원칙 없음. 실제 실행 상태와 캡처는 [Work Packet](exec-plans/active/ISSUE_618.md)을 따른다.

F4의 실제 관리자 inline 등록은 별도 세션을 확인한 후에만 활성화한다. WorkArea/유형/공정 기준정보는 별도 저장이며, 새 Project 공정 생성과 occurrence 매핑은 순차 transaction이다. 부분 성공은 남은 공정과 revision을 안내하고 Target 초안은 유지한다. 이 흐름에서 저장된 정확 revision은 `변경된 기준정보 적용`을 눌러 채택하며 외부 변경을 자동 승인하지 않는다. 공유 원본 수정은 usage·subset 유효 대상 확인 후 명시 저장한다.

## Issue #552 — marker-OFF 상태·focus·반응형 수용

운영 Toolbar의 Milestone 표시 toggle/default ON/temp ON은 제거한다. Lane/marker/guide·예약 높이·marker-only listener/observer/RAF/date-axis/scroll은0이며 기존 #551 keyboard/날짜 tick gate는 개발 opt-in 및 후속 #573/#693 ON 검증에 한정한다. 일반 Task native 날짜축/선택·기존 #667 viewport authority는 유지한다.

날짜 요청은 정확한 Dashboard 상세/소속 Task로 명시 안내하며 숨은 native M 선택·임시 lane·M용 range extension을 실행하지 않는다. Legacy M-only의 빈 WBS와 원본 없음/조건0/미정 날짜/소속0을 구별하고 Dashboard 열기·유형만 명시 해제 선택을 제공한다. 다른 조건은 보존한다. Editor/modal Escape와 닫기 후 실제 가시 trigger focus, 새 pointer/keyboard 입력 우선·dirty/pending/readonly/stale를 검증한다.

390/768/1024/1440/1920px × Day/Week·all/Grid-only/Chart-only·fullscreen에서 native M row/bar/대체 endpoint0, Summary/Task row alignment·tick/clip·문서 overflow·실제 focus/hit 영역을 확인한다. inactive Schedule은 조상 hidden/inert를 상속하고 Toolbar/Grid/Chart가 Dashboard 위에 그려지지 않아야 한다. 같은 Core instance·scroll/열폭/접힘/선택·canonical 전체 보존을 screenshot만으로 대체하지 않는다. WBS legacy 복구의 재빌드/재배포 검증은 marker-only rollback과 별개다. 실행 전 상태는 NOT TESTED이며 [검증 계획](TEST_PLAN.md#issue-552--marker-off-기준선-재검증)을 따른다.

## Issue #719 — 공통 도움말의 실제 적용

#715의 노출 원칙을 Milestone/Resource(Plan·Target·계층 포함)/물류/기준정보에 적용한다. `ContextHelp`는 현재 제목·지표·명령 인접 실제 button과 ARIA 이름/expanded/controls를 제공한다. hover/focus로 열고 click·Enter/Space로 고정/닫으며 Escape 뒤 원래 button으로 preventScroll focus를 복원한다. touch와 바깥 click 닫기도 지원한다. 본문은 React portal + native popover top layer로 배치하여 p/heading 중첩 오류와 scroll owner clipping을 피하고 닫힌 본문은 높이를 예약하지 않는다. 작은 폭은 viewport 경계와 본문 최대 높이·내부 스크롤, coarse pointer는44px hit area를 사용한다.

중요 범위·환산·비가산·미설정/미배정 및 미저장 교체·권한/실패는 짧게 직접 유지한다. 일반 학습문구와 정의만 기본 닫힘으로 이동한다. 원본 설명 inventory·실제 측정과 상태별 실행 범위는 [Work Packet](exec-plans/active/ISSUE_719.md)과 [테스트 계획](TEST_PLAN.md)을 따른다. DESIGN Delta B이며 새 전역 디자인 정책은 없다.

## Issue #342 — 국가 캘린더 관리 검증

국가 관리자 화면은 DESIGN의 기존 light/system font/semantic token과 compact table을 사용한다.390/768/1024/1440/1920px에서 toolbar wrap·표 내부 scroll·문서 overflow를 구분해 검증한다. 국가/연도 변경 dirty 확인, native 파일 재선택, 파일 응답 역전,Preview→전체교체 확인/취소, 날짜CRUD·pending Escape·모달 오류·초점 복원과 조회 실패 중 mutation 잠금을 검사한다. 실제 실행·한계는 [#342 Work Packet](exec-plans/active/ISSUE_342.md)에 기록한다.

## Issue #921 — 설비 선택의 접근성과 범위

기존 Issue Editor token/44px 입력·sticky header/본문 scroll/MDX resize를 유지한다. native fieldset/legend·details/summary·label 연결 checkbox를 사용하고 live 선택 수·loading과 role=alert 오류를 구별한다. 설비 유형code/이름과 설비code/이름/모델/유형/inactive를 표시하고 관리형 이름만 locale fallback을 적용한다. 좁은 화면 버튼은 내부에서 wrap하며 source 오류를0건으로 안내하지 않는다. all→selected snapshot 전환과 유형해제 후 일부 개별 선택의 의미를 명시한다. [5폭/3언어/키보드 실제 결과](ISSUE_921_FAILURE_ANALYSIS.md)는 실행 후 기록한다.

## 다국어 관리 (#892)

실제 UI의 이름과 원문을 우선하고 복사 가능한 기술 키를 식별에 사용한다. 상태는 색과 함께 텍스트로 식별하며 언어별 기본/현재 적용/편집/검증을 같은 그룹에 둔다. 표는 내부 스크롤에서 헤더를 유지하고, 상세는 좁은 화면에서 세로로 구성한다. 게시 전에 의미·표현을 확인하고 최신본 비교 또는 재인증 중에는 편집 초안을 보존한다. [관리 가이드](I18N_OVERRIDES.md)


## UX-13 내부 식별자 기본 비노출

신규·수정·재사용 UI는 다음 규칙을 MUST 준수한다. #717/Phase B 등 과거의 자동 동명 코드/ID 표시 문구보다 이 규범을 우선한다. 기존 제품의 차이를 새 예외 승인으로 간주하지 않는다.

1. DB PK/UUID, canonical Project/Task/Resource/Equipment/System/Issue ID, revision/snapshot ID, 외부 시스템 기술 식별자는 기본 가시 텍스트·열·제목·행/트리·선택 후보/검색 결과·폼·KPI·차트·기본 tooltip에 반복 표시 MUST NOT. 이름 누락은 읽을 수 있는 미지정/확인 필요로 표시한다. 업무 번호·설비 코드·WBS 번호는 기술 ID와 구별하고 업무 목적이 있을 때만 표시한다.
2. 기존 행/작업 메뉴의 식별 정보·ID 복사, 명시 도움말/팝업/접힌 상세, 사용자가 켠 숨김 열/요청형 tooltip을 우선한다. 별도 열·상시 행 버튼·빈 래퍼를 늘리지 않는다. hover-only/right-click-only 유일 경로와 option 내부 nested action은 MUST NOT. keyboard/touch·accessible name·적절한 Escape/focus 복귀·전체 원문/복사 실패의 선택 대안을 MUST 유지한다.
3. 동명은 이름 경로·공정/구역·모델·날짜 등 업무 문맥으로 먼저 구별한다. 정확 연결/파괴적 확인은 요청형 상세의 원문으로 확인한다. 기본 inline 기술 ID는 아래 예외 표의 Owner 승인과 검증이 있을 때만 허용한다. 관리자 자동 예외는 없다. 명시 외부 매핑/진단/감사/안전 확인은 기존 계약을 보존하고 불명확한 충돌은 DECISION_REQUIRED로 중단한다.
4. presentation 정책이다. 검색·선택·정확 복사·Deep link·React key·API/DB/DTO/JSON/Excel·권한/revision·원본 관계는 MUST 유지한다. secret/token은 요청형 UI에도 공개하지 않는다.

## UX-14 업무 공간 밀도와 컨트롤 일관성

업무 본문을 우선한다. 중복 제목/상시 안내/빈 래퍼/불필요 card·padding·min-height를 MUST NOT 추가한다. 짧은 관련 필드는 의미/읽기 순서대로 한 행에 묶고 설명/본문에 면적을 배분한다. 모든 field 100%/동일1fr·고정 폭 버튼·일률50:50 pane을 기본값으로 쓰지 않는다. 좁은 화면은 의미별 reflow하며 표/Gantt/목록 내부가 의도한 scroll을 소유한다. document overflow·중첩 scroll·잘림으로 문제를 감추지 않는다.

spacing은 기존4/8/12/16/24/32px, label-control4–6px, 관련 control/toolbar group8–12px, section16–24px다. 부모가 gap/padding/정렬을 소유하고 button 외부 margin 기본0. 같은 host/역할/밀도 그룹의 button/input/select는 동일 높이·typography/line-height(native 예외)·padding/radius token 및 baseline을 MUST 사용한다. 긴 번역/오류는 자연 높이/wrap으로 보존하며 고정 height로 자르지 않는다.

| host/역할 | fine / coarse 목표 | 현행 typography·padding·radius 근거 | 검증/예외 |
| --- | --- | --- | --- |
| I01 Issue 목록 등록·조회 | 36 / 최소44px | CTA 14px·20px·650, 좌우 12–14px, 1px border 기준 상하 각 7px. 기존 primary 의미·radius 상속 | 인접 조회 컨트롤과 명목 높이 일치. 동일 줄의 동급 top/bottom ≤1 CSS px, native select 기록 |
| 반복 조회 dashboard |36 / 최소44px | label13px; button/text input14px·20px line-height; KPI CSS padding6px 10px(input)/6px 14px(button), radius6px | #819/#824~827; native select line-height 예외; 같은 역할 동급 bbox top/bottom≤1 CSS px |
| 관리자/기준정보 |40 / 최소44px | body/control14px·20px; resource admin input/select6px 8px·radius calc(var(--radius) - .125rem); tabs는font:inherit | 역할별padding 차이는 기존token/의미를 기록; 편집dialog는44px |
| Gantt toolbar |34 / 최소44px | 기존system font·host semantic tokens 상속 | #889/#920; 행zoom34/32/30/28px 및 실제touch44px와 구별 |
| Task Editor/명시 편집 Dialog |44 / 최소44px | 기존host primary body/control 약14px 및 semantic token 상속 | #869/#891/#923; 본문/긴오류 자연높이 |
| #923 설비 선택 목록 행 |34 /44px | 기존selector typography/token 상속 | toolbar/행/편집hit-area를혼동하지않음 |
| 기타 기존 host | 기존명시profile 상속 | 실제CSS와computed 값을Packet에 기록 | 임의새px기준·전역통일금지 |

button 폭은 label+icon+gap+좌우padding에 맞춘 intrinsic width를 MUST 사용한다. icon-only는 해당profile의 일관된 정방형 목표·접근가능이름/도움말. 짧은 버튼의 불필요 min-width/100% 폭은 MUST NOT. 기존 승인된 grouped equal width는 보존한다. 짧고 명확한 동사·중앙정렬·일관된 icon gap, KO/EN/VI 원문·focus·오류·disabled/pending·primary/destructive 의미와 필수경고를 유지한다. 신규primitive/token은 부족근거와REUSE 승인 후에만 도입한다.

한 줄 명목 border-box는 line-height + 양쪽 영역의 block padding + 양쪽 block border로 산정한다. 입력 프로파일의 최소 높이 때문에 여유가 생기면 이를 중앙 정렬로 분배한다. 실제 computed font·line-height·padding·border, 글자 중앙, intrinsic 너비, 동급 bbox와 첫 본문 Y를 측정한다. 긴 번역·확대는 wrap과 자연 높이를 허용한다. 기존 host를 재사용할 때 KEEP·CHANGE·승인 EXCEPTION 근거를 기록한다.

### 예외와 검증 기록

| 종류 | 필수 기록 | 승인/차단 |
| --- | --- | --- |
| 기본 기술 ID 표시 | 화면/필드/업무 목적/최소 노출/Owner 승인 링크/실제test | 미승인·누락은BLOCKED; 관리자·동명만으로자동승인불가 |
| 기존host별 밀도 | 위표의host/역할/입력 및 source CSS/computed | 기존명시계약을유지; 새예외는업무사유/Owner승인/검증필수 |
| 신규밀도/동급차이 예외 | 화면/expected/actual/업무사유/최소범위/Owner링크/test | 미승인·필수미통과는BLOCKED |
| UI 없는 변경 | 모든Issue에서N_A+구체적이유 | UIproducer 변경을N_A로면제불가 |

AC→UX-13/14→실제test/evidence를Work Packet에연결한다.5폭390/768/1024/1440/1920·긴KO/EN/VI·mouse/keyboard/coarse/touch·영향normal/empty/loading/error/readonly/edit/pending을위험기반선정하고미실행조합을명시한다. computed font/line-height/height/padding/radius, 동급control top/bottom≤1px, 중앙/긴텍스트/focus비잘림, intrinsic폭/scroll/document overflow를측정한다. #896의동일source/fixture/환경에서가시행·첫본문Y·toolbar/form높이·이름열usable폭before/after를기록한다. 임의절감률/오차완화는없다. 에뮬레이션을native125%/실기기/AT/Owner UAT PASS로쓰지않는다.

[실제admission입력/검산](LOCAL_PREPR.md#ui-정책-admission-927), [20화면감사](UI_POLICY_AUDIT_927.md)를따른다. 문서존재/구조PASS는화면적합성증명이아니다. 기본SINGLE이며독립reviewer/PR/원격CI를새필수조건으로만들지않는다.

공식ContextMenu guide/API는2026-11-29 새주소를조회했다([guide](https://docs.svar.dev/react/gantt/guides/ui-layout/context-menu/), [API](https://docs.svar.dev/react/gantt/api/contextmenu/)). 설치Core2.7.3; 이번Gantt구현변경없어새demo조작/버전호환실증N/A이며새구현시재확인한다.

## Issue #931 통합 화면

트리와 상세는 명칭과 공정 경로로 항목을 구분한다. 기존 ID/코드 검색을 지원하며 ID와 기술 코드는 항목 명령에서 명시적으로 조회한다. 상위 선택과 무관하게 메뉴가 열린 노드가 명령 대상이다. 34px 마우스 행, 44px 터치 행과 등록 Dialog 조작을 적용하며 화면 적합성은 [UI 정책 기록](ui-policy/ISSUE_931.json)을 따른다.

### #928 화면 적용

프로젝트 목록의 기존 행 작업 메뉴, Issue 제목에서 여는 상세, Milestone 원인/관리와 리소스의 펼친 상세에서 원문 식별 정보를 요청할 수 있다. #931의 공정·WorkArea·설비 통합 트리는 선택한 노드의 메뉴를 사용한다. 물류 유형과 기준정보의 안정 코드는 기존 편집·등록에서 확인하고, 캘린더 출처 키는 날짜 수정, 번역 키는 선택한 문구의 상세에서 확인한다. 해당 코드·키 검색과 canonical 선택을 유지한다. 현재 화면별 판정과 회귀 경로는 [#928 Work Packet](exec-plans/active/ISSUE_928.md)을 따른다.

## Issue #932 설비 공유 연결

UX-13 이름/경로 우선, 원본 이름·표시명·코드·ID 검색, 동명 업무 코드와 요청형 식별 정보 원칙을 적용한다. 트리 공유 아이콘은 접근성 설명과 상세의 상태 텍스트를 함께 제공한다. UX-14 트리 행 34px fine/44px coarse, 대화상자 제어 44px, 사용처 동작 40px fine/44px coarse를 적용한다. 긴 경로는 줄바꿈하고 후보 목록의 스크롤을 독립적으로 유지한다. [#932 검증 계획](exec-plans/active/ISSUE_932.md).


## Issue #933 공정·설비 관리

계층 트리와 Portal 메뉴의 업무 글꼴과 줄 높이는 같은 토큰을 사용한다. 선택 행은 굵기로 구분한다. 전역 확장 명령은 root 메뉴로 이동하며 검색 중 비활성 사유를 표시한다. 설비 등록 및 수정의 wide dialog는 768px 이하 단열, 단일 본문 스크롤과 상단/하단 명령을 사용한다. [Work Packet](exec-plans/active/ISSUE_933.md).

## Issue #936 M05 작업면 스크롤

스크롤이 필요한 상세는 키보드 Tab으로 진입하고 PageDown·Home·End로 탐색할 수 있다. 초점이 있는 컨트롤과 마지막 행까지 도달해야 한다. 데스크톱 작업면은 가용 높이에 맞추고 왼쪽 트리의 34px(fine)·44px(coarse) 탐색 행을 유지한다. 세로 공간이 부족하면 상위 스크롤에서 콘텐츠와 안내에 도달할 수 있어야 한다. 브라우저 내 실제 입력, 조상 요소의 스크롤 위치, 5폭·3언어·2입력 실측을 확인한다. [Work Packet](exec-plans/active/ISSUE_936.md).
