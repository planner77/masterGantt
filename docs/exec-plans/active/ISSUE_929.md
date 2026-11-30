# #929 업무 화면 밀도와 버튼 정렬

- [이슈 및 인수 기준](https://github.com/planner77/masterGantt/issues/929). 기준 main은 `265493fb8faa42423f8726c92ecff8f39d70f7dd`, 제품 1.1.1이다. #928 완료 뒤의 표시 계약과 #931의 통합 탐색을 기준으로 한다. #932 공유 설비 명령은 OPEN이고 별도 변경이다. #930은 #734의 단발 실패 원인 추적이다.
- LOCAL_ONLY / SINGLE. Manager가 구현, 검증, 문서와 이슈를 담당한다. 독립 리뷰는 배정하지 않았다. 19개 화면의 업무 밀도 확인과 공통 Milestone 표의 인접 소비로 HIGH를 적용한다. 프로젝트·Issue·물류 KPI·Milestone의 화면 파일과 해당 테스트가 쓰기 범위다. 일정 View/Task Editor, 통합 기준정보와 전역 관리 소비자, API/DB/인증/교환은 읽기 및 회귀 범위다.
- REUSE_DECISION EXTEND. [#927 E1~E5](https://github.com/planner77/masterGantt/issues/927)의 기존 host, 명령, ContextHelp 및 토큰에서 레이아웃을 교정한다. 기존 이름·조회/저장·필수 경고·상태·범위·단위를 유지한다. 변경 소비자에서만 scoped CSS와 마크업을 조정한다. 기존 식별 정보의 공개 범위를 유지한다.
- TEST_LIFECYCLE_REVIEW EXTEND / KEEP_UNIQUE. 기존 실제 SQLite와 stateful mock의 검색·선택·쓰기·권한, #490 설정, #869/#923 Issue, #819/#825 KPI, #717 및 Milestone 상세, #931 통합 탐색, 일정 인접 회귀를 선정한다. 기존 #896 v2 helper와 같은 기존 테스트에 관측을 추가하여 화면 CSS/TSX가 같은 baseline을 먼저 실행한다. 별도 runner는 만들지 않는다.
- 사용자의 정식 GHCR 및 `latest` 요청에 따라 기존 계약 내 밀도/정렬 수정의 PATCH 후보는 1.1.2다. 동일 source의 로컬 fast/targeted/docker/admit 뒤 일반 FF main 및 동일 OCI의 고유 SHA, 정식 SemVer, annotated Git 태그, 승인된 `latest`를 확인한다. 운영 배포는 이번 요청에 포함되지 않는다. 최종 태그/source·digest 및 수동 이슈 종료는 실제 결과에 따라 기록한다.

## 화면별 재사용 결정

아래 테스트는 `tests/e2e/` 기준이다. KEEP은 해당 구현의 재사용 결정이며 모든 상태·조합의 화면 적합 판정은 실행 결과에 기록한다.

| 화면 | 현행 소비자·UX-13/14 결정 | fixture 및 기존 검사 |
| --- | --- | --- |
| P01 프로젝트 목록 | CHANGE. `app/page.tsx`, `project-list.module.css`. 제목 위 중복 카피를 걷고 검색과 버튼·결과를 붙인다. 이름을 우선하고 기존 행 메뉴의 식별 정보 유지. | `project-list-search-filter.spec.ts`, 실제 격리 프로젝트 생성·검색·빈 결과·날짜 필터·행 메뉴 |
| P02 프로젝트 생성 | CHANGE. `create-project-form.tsx`와 `create-project-form.module.css`. 중간 폭의 이름·소유자·상태 재배치와 짧은 필드 폭. 공개 범위·비밀번호 유지. | `project-create-layout.spec.ts`, project-master route fixture 및 템플릿 인접 |
| P03 프로젝트 설정 | CHANGE. `project-settings-dialog.module.css`. 이름과 짧은 상태에 서로 맞는 폭 배정. 분류·설명과 권한·탭 유지. | `project-settings-layout-490.spec.ts`, 실제 fixture의 키보드·오류·pending·읽기 전용 |
| I01 Issue 목록 | CHANGE. `project-issue-workspace.tsx` 및 모듈 CSS. 결과 건수를 필터에 배치하고 스크롤 본문 확보. 제목·정확 검색 및 기존 상세의 식별 정보 유지. | `project-issues.spec.ts`의 #869 100개 합성 행·기존 API |
| I02 Issue 등록·수정 | CHANGE. 같은 workspace의 인접 리소스 검색/관계 선택. `issue-equipment-selector.tsx`의 계층 복수 선택과 34/44px 목록 프로파일 재사용. | `project-issues.spec.ts`의 #869/#921/#923, stateful Project, Markdown·암호·연관 관계 |
| D01 KPI | CHANGE. `project-logistics-dashboard.module.css`. KPI 카드의 부모 간격과 intrinsic 명령, 최소 36/44px 유지. 기존 집계 범위·분모·단위·품질·출처 활용. 하단 관련 Milestone은 공통 표 사용. | `logistics-dashboard-request-state.spec.ts`, 지연/긴 공정명·빈 탭·같은 일정 인스턴스 |
| D02 Milestone | CHANGE. `project-milestone-stage-table.tsx` 및 CSS의 행 선택 밀도. 이름 진입·소속·원인·권한 및 관리 Dialog의 원문/정확 명령 유지. D01의 같은 표 소비를 검증. | `milestone-stage-dashboard.spec.ts`, `milestone-management.spec.ts`, `issue-717-name-first.spec.ts` |
| D03 공정·WorkArea | KEEP. `process-workarea-dashboard.tsx`, 이름 계층과 조회/구성 범위 분리. | `issue-733-process-workarea-dashboard.spec.ts`, 정확 원본·계층·Target0 |
| D04 설비 | KEEP. `equipment-dashboard.tsx`, 설비명의 조회 우선과 원본·수량·작업 범위 분리. | `issue-734-equipment-dashboard.spec.ts`, 실제 HTTP/SQLite, #930 단발 실패 추적 |
| D05 물류 시스템 | KEEP. `system-dashboard.tsx`, 이름·물류 범위·PI 구분, 기존 속성의 식별 정보. | `issue-735-system-dashboard.spec.ts`, 실제 합성 시스템·배정 |
| D06 리소스 | KEEP. `project-resource-dashboard.tsx`, 기존 조회 밀도와 개인/그룹 펼침의 식별 정보. | `issue-736-resource-dashboard.spec.ts`, 실제 합성 Assignment |
| M03 물류 시스템 관리 | KEEP. `project-logistics-management.tsx`, 기존 이름·범위·PI와 요청형 식별 정보. | `project-logistics-management.spec.ts`, `issue-726-logistics-master.spec.ts` |
| M04 프로젝트 리소스 | KEEP. `project-resource-memberships.tsx`, 등록·사용 상태·배정의 단계 보존. | `project-resource-memberships-ui.spec.ts`, stateful membership |
| M05 공정·설비 관리 | KEEP. M01/M02는 #931에서 M05로 통합됐다. `project-master-management.tsx` 및 트리의 이름 우선, 경로·선택 노드·명령 보존. 제품 화면 키는 `master.logistics`. | #931 AC07/08의 5폭×3언어×2입력에서 트리 행 34/44px, 펼침 명령 40/44px, 정렬 차·overflow 0px. #928은 요청형 식별 정보 인접 검증. 현행 원본 탐색의 회귀로 `issue-762-process-workareas.spec.ts` 및 #726. 구 M02의 표 수치를 기준으로 삼지 않는다. |
| A01 전역 리소스·그룹 | KEEP. `resource-catalog-admin.tsx`, 관리 40/44px 및 기존 이름·식별 정보. | `resource-admin-layout.spec.ts`, resource-layout fixture |
| A02 전역 물류 유형 | KEEP. `logistics-type-catalog-admin.tsx`, #928 40px 긴 번역·정확 코드 검색·이름 너비 증거. | `logistics-type-catalog-admin.spec.ts`, 합성 관리자 카탈로그 |
| A03 프로젝트 기준정보 | KEEP. `project-master-admin.tsx`, 행 편집·정확 코드 잠금과 기존 이름 우선. | `project-master-admin.spec.ts`, 합성 카탈로그 |
| A04 국가 캘린더 | KEEP. `country-calendar-admin.tsx`, 날짜 폭·출처 키의 편집 진입과 필수 영향 경고 보존. | `country-calendar-admin.spec.ts`, 실제 SQLite 날짜 목록 |
| A05 다국어 관리 | KEEP. `i18n-admin.tsx`, 찾기·상태·초안·정확 키 요청 경로. | `i18n-overrides.spec.ts`, 실제 합성 번역 DB |

구현 시 각 화면 모듈의 변경을 우선한다. Gantt는 현재 설치된 `@svar-ui/react-gantt` 2.7.3과 기존 어댑터 계약을 사용하며, D01 drill 및 목록에서 같은 일정 인스턴스의 회귀를 확인한다. [SVAR Core 공식 안내](https://docs.svar.dev/react/gantt/getting-started/installation/)

## 검증 대응

- AC01. 19화면 표, [#931 통합 증거](https://github.com/planner77/masterGantt/issues/931#issuecomment-7264054004), [#928 요청형 식별 정보](https://github.com/planner77/masterGantt/issues/928#issuecomment-7269274921).
- AC02. 초기 기준 및 제품 변경 commit에서 같은 fixture와 #896 v2로 첫 업무 본문Y·가시행·높이·name usable 폭·computed/bbox를 측정한다.
- AC03. 영향 5폭, KO/EN/VI, 마우스·키보드·합성 터치와 empty/loading/error/readonly/edit/pending을 기존 영향 spec에서 확인한다.
- AC04. 기존 host 및 semantic token 사용, 업무 의미·선택/권한·scroll·이름 계약을 함께 확인한다.
- AC05. `verify:prepr` fast/targeted/docker/admit, [UI 정책 선언](../../ui-policy/ISSUE_929.json), [Regression Index](../../REGRESSION_INDEX.md), live Actions/rules/권한 및 레지스트리 readback에 연결한다. Native 125%, 실기기, AT, 별도 Owner UAT와 전수 상태×언어×입력 조합은 별도 미실행으로 기록한다.


초기 영향 선택에서 미매핑인 프로젝트 진입 화면, KPI CSS 및 관측 helper는 실제 Chromium 소비자를 기존 선택기에 연결했다. 변경을 생성 화면 전용 CSS Module로 옮겨 전역 CSS 입출력의 검증 경계를 유지한다.

## 비교 출처와 계약 문서

- 변경 전 브라우저 출처 `8cd64e01c3a0fbd5ac3e95c8a5cbc2910d0ad1f5`의 제품과 lockfile은 기준 main과 같다. 관측 helper와 테스트만 추가한 보관용 source다. 변경 후의 승인 근거는 최종 SHA의 실제 runner 및 [UI 정책 선언](../../ui-policy/ISSUE_929.json)으로 검산한다.
- #896의 합성 v2 PNG, geometry 및 안전한 fixture subset을 각 테스트의 output에 보존한다. 보관본은 Chromium/Playwright, locale/viewport, 고정 캡처 시각, fixture hash와 selector별 좌표를 함께 비교한다. 폼은 표의 가시행과 이름 열을 N/A로 두고 입력 및 본문 폭을 기록한다. 공정·WorkArea·설비 트리의 전후 수치는 #931 허용 범위의 증거를 사용한다.
- [프로젝트 화면 설명](../../PROJECT_UX.md), [변경 이력](../../../CHANGELOG.md) 및 [실패 원장](../../ISSUE_929_FAILURE_ANALYSIS.md)을 갱신했다. API·DB·보안·스케줄러·교환의 계약 문서는 기존 동작을 사용하므로 N/A다. 전역 토큰과 원래 정책 수치는 기존 가이드에서 유지한다. P01의 제거된 설명 문구는 미사용 번역 키로 등록해 기존 전역 번역 이력에 연결한다.

### 변경 전후 대표 실측

동일 합성 fixture·Chromium 환경·고정 캡처 시각의 21개 상태를 비교했다. D02의 재수집 기준 `500529c9bf33da9d12fe3f358beea5820074f800`도 제품과 lockfile이 기준 main과 같다. 변경 후 비교 출처는 `431785a2`(P01–P03/D01), `43d430e6`(I01/I02), `fa3566b7`(D02)이다. 아래 좌표는 viewport 기준 CSS px다.

| 화면/폭 | 실제 관측 | 전 → 후 |
| --- | --- | --- |
| P01 1280 | 첫 프로젝트 행 Y | 295.69 → 237.69 |
| P02 1440 | 이름 입력 폭 / 폼 높이 | 678.14 → 750 / 987.56 → 975.56 |
| P03 1440 | 이름 입력 폭 / 설명 Y / 첫 입력 Y | 601.33 → 710 / 533.5 → 529.5 / 357.5 → 361.5 |
| I01 1440 | 첫 Issue 행 Y / 완전히 보이는 행 | 362.5 → 323 / 11 → 11 |
| I02 390 / 1440 | 본문 레이블 Y | 949 → 925.5 / 603 → 573.5 |
| D01 390 / 1440 | KPI 카드 영역 높이 | 821 → 695 / 208 → 176.5 |
| D02 1440 | 관련 단계 표 Y / B 이름 usable 폭 | 762 → 730.5 / 582 → 589 |

실제 숫자·bbox·computed 값과 캡처는 로컬 보관 증거 `LOCAL:929/geometry-comparison`으로 연결한다. 별도 Owner UAT, 실기기, 보조기술, 브라우저 기본 125%는 미실행이다. 영어·베트남어 coarse 캡처는 후속 동작 증거로 확인했다.
