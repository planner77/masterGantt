# #927 — 20개 화면의 정책 감사와 후속 범위

기준 main `8d4c0b41ce8d8e42781b91d21801f96375c81abe`. Owner 승인 방향은 [Issue E1~E5](https://github.com/planner77/masterGantt/issues/927)에 보존한다. 이번 변경은 정책/로컬 gate/테스트이며 제품 TSX/CSS는 변경하지 않는다. 따라서 제품 before/after는 같은 화면이다. CHANGE는 개선 후보이고 새 제품 구현/승인 예외/PASS를 의미하지 않는다. 기존 코드와 합성 browser의 정확 source/fixture/환경은 최종 로컬 보고서와 연결한다.

아래 파일은 repository root 기준이다. tests/e2e의 실제 파일과 fixture를 읽고 소비자를 선정했다. 소스 관찰은 browser 실측과 구분한다. 화면별 browser 실행/미실행은 최종 실행 절에서 확정하며 모든 상태/언어/장치를 실행했다고 주장하지 않는다.

| 화면 | 실제 소스 / 현재 관찰과 판정 | 기존 테스트·합성 fixture / 후속 보존 조건 |
| --- | --- | --- |
| P01 목록 | `src/components/project-list.tsx`, project row actions. KEEP 이름 우선/ID 전용 열 없음; CHANGE 중복 안내·검색/건수·메뉴 밀도 후보 | `project-list-search-filter.spec.ts` 실제 격리 Project; 링크/복사/검색·삭제·키보드 보존 |
| P02 생성 | `src/features/projects/create-project-form.tsx`. KEEP 이름·설명/보안; CHANGE content-aware 짧은 필드 그룹 검토 | `project-create-layout.spec.ts` project-master 합성 route; 필수 비밀번호/공개 범위·오류 보존 |
| P03 설정 | `project-settings-dialog.tsx` 및 섹션들. KEEP 탭·저장 단위·44px Dialog; CHANGE 수평 입력 면적 검토 | `project-settings-layout-490.spec.ts`, issue490-settings fixture/실제 API; readonly/dirty/stale·키보드 보존 |
| I01 Issue 목록 | `project-issue-workspace.tsx`. KEEP 제목/상태·ID 전용 열 없음; CHANGE 집계·검색/건수 높이 후보 | `project-issues.spec.ts`, stateful-project; 현재 필터·pagination·권한 보존 |
| I02 Issue 등록/수정 | 같은 workspace·`issue-equipment-selector.tsx`. KEEP sticky title/날짜/44px/본문; CHANGE 인접 검색·Task/설비 선택 한 행 후보 | 같은 spec의 #869, #921/#923은 후속 제품 범위에서 재검증; Markdown·비밀번호·동적 복수 선택 보존. 이번 computed 관찰은 I02로 첨부 |
| D01 KPI | `project-logistics-dashboard.tsx:286`의 집계 출처는 접힘. KEEP 기본 snapshot ID 비노출; CHANGE 카드/CTA/표 행 밀도 후보 | `logistics-dashboard-request-state.spec.ts`, stateful-project+dashboard; 분모/단위/필수 경고·snapshot 일치·조회 상태 유지. D01 computed 첨부 |
| D02 Milestone | `project-milestone-stage-table.tsx:76,86`. ID는 disclosure지만 identity title도 별도 확인 대상. CHANGE 반복 식별 disclosure/명령 통합 후보 | `milestone-stage-dashboard.spec.ts`, #717 name-first + 실제 identity-persistence; 전체 상태·소속/원인·삭제 정확 대상 유지 |
| D03 공정/WorkArea | `process-workarea-dashboard.tsx`. KEEP 이름 중심 및 집계 범위 분리; CHANGE 반복 도움말·기술정보 경로 정돈 후보 | `issue-733-process-workarea-dashboard.spec.ts`, 실제 합성 Target0; 계층·단독/선택 범위·원본 복귀 유지 |
| D04 설비 | `equipment-dashboard.tsx:67~73`. 원본 정보와 식별 정보는 접힘. KEEP 원문 접근; CHANGE 세부/기술 정보 메뉴 통합 후보 | `issue-734-equipment-dashboard.spec.ts`, 실제 합성 SQLite; 유형·관리단위/수량·Owner·WorkArea와 작업 범위 분리 |
| D05 시스템 | `system-dashboard.tsx:53~56`. 이름/유형 및 접힌 코드/ID. KEEP 기술 ID 기본 비노출; CHANGE 반복 상세·명령 정돈 후보 | `issue-735-system-dashboard.spec.ts`, 실제 합성 SQLite; PI/개발자·Task/Assignment 범위 유지, 폐기 관계 부활 금지 |
| D06 리소스 | `project-resource-dashboard.tsx`, resource workspace CSS. KEEP 기존36/44 조회; CHANGE 반복 식별 정보 메뉴 통합 후보 | `issue-736-resource-dashboard.spec.ts`, 실제 합성 SQLite; 개인/그룹·기간·공수·정확 Assignment 복귀 |
| M01 공정/WorkArea 관리 | `project-logistics-management.tsx`, `project-process-management.tsx:189,228`. CHANGE 공용 고급 기준정보 후보의 code/ID fallback 및 상시 code·name 조사 | `issue-726-logistics-master.spec.ts`/실제 Target fixture와 #717. 기존 매핑/업무코드의 필요성을 분류하고 기술 ID 예외는 별도 승인 |
| M02 설비 관리 | 같은 logistics management. CHANGE 첫 열이 공정인 기존 순서를 설비명 우선으로 변경할 후속 후보 | `project-logistics-management.spec.ts` sampleLogisticsData, #726. 공정 미지정·단위/수량·WorkArea·Owner 유지; M02 computed 첨부 |
| M03 시스템 관리 | 같은 logistics management. KEEP 폐기 제어조율 관계 없음·기술 정보 접힘; CHANGE 명령/PI 중심 배치 후보 | 같은 spec edit/readonly×3언어×5폭, #726. 공정매핑/PI/개발자·권한 보존 |
| M04 프로젝트 리소스 | `project-resource-memberships.tsx:35~42`. KEEP 이름/사용 상태; CHANGE 행 명령/등록 면적 검토 | `project-resource-memberships-ui.spec.ts`, stateful membership fixture; 등록/배정/권한 의미 분리·실패/보존 |
| A01 전역 리소스/그룹 | `resource-catalog-admin.tsx:656~681`. KEEP 접힌 전체 ID/코드; CHANGE 반복 disclosure/명령 정돈 후보 | `resource-admin-layout.spec.ts`, resource-layout fixture;40/44px·프로필/그룹/역할/등급/사용 상태 보존 |
| A02 전역 물류 유형 | `logistics-type-catalog-admin.tsx`. CHANGE 기본 유형 code 열. 업무 코드인지 기술 코드인지 후속에서 분류; 관리자 자동 예외 없음 | `logistics-type-catalog-admin.spec.ts`, 합성 catalog route; 검색/코드 편집·활성/관리자 세션 보존 |
| A03 프로젝트 기준정보 | `project-master-admin.tsx`. CHANGE 기본 행 편집의 code 노출·이름 우선 제안. 기존 저장 의미 유지 | `project-master-admin.spec.ts`, 합성 catalog; row save·사용 중 code 잠금·번역·권한 유지 |
| A04 국가 캘린더 | `country-calendar-admin.tsx:152,167`. CHANGE 날짜 목록의 sourceKey 노출; 명시 출처 편집은 보존 | `country-calendar-admin.spec.ts`, 실제 합성 calendar; 공식 상태/영향 경고·JSON/CSV 검증·추가/편집 유지 |
| A05 다국어 관리 | `i18n-admin.tsx:187~191`. CHANGE 기본 기술 key 목록/상세 제목. 명시 기술업무 보기/Owner 예외 후보이며 현재 승인 예외 아님 | `i18n-overrides.spec.ts`, 실제 합성 DB; 검색/정렬/정확 복사·초안/검증/게시/철회/복원·권한 보존 |

## 후속 계획과 승인 범위

2026-11-29 OPEN 목록을 재조회해 중복 없음(기존 #720은 매뉴얼)을 확인하고 두 후속을 등록했다. [후속 #928](https://github.com/planner77/masterGantt/issues/928)은 공통 기존 ID 접근/행 명령과 관리자 기술 ID(A01~A05, M01~M04, D02~D06)의 UX-13; [후속 #929](https://github.com/planner77/masterGantt/issues/929)는 P01~P03/I01~I02/D01 및 공통 프로파일의 UX-14를 우선하고 나머지 화면을 실제 감사로 선정한다. 서로 겹치는 공통 파일은 한 writer가 소유하고 후속마다 REUSE/TEST_LIFECYCLE 및 화면 ID/기존 테스트를 연결한다. 제안이 모든 화면 개편을 승인하는 것은 아니다. 기존 메뉴 우선, 명령이 없는 화면만 접근성/공간 검토 후 최소 진입점을 설계한다. 정식 제품 구현은 후속 Issue의 합의한 범위·exact source 검증 뒤 진행한다.

M02의 이름 첫 열, D01의 intrinsic CTA·scope 보존, I02의 인접 조회/본문 면적, 공통 ID 메뉴의 전체 원문/복사 실패 대안은 Issue E3의 비교 기준이다. 기존 업무·접근성 계약과 충돌하면 차이/이유를 기록하고 Owner 결정을 따른다. WBS/Resource/설비 일정 View와 일정 전용 Task Editor 자체 개편은 제외한다. 공통 변경이 일정을 건드리는 후속은 기존 same-instance/canonical/scroll/density 회귀를 검증한다.

## 증거·미검증 경계

M02/D01/I02는 기존 테스트에서 computed font/line-height/height/padding/radius/margin·입력 profile·control bbox·첫 본문Y·가시행·toolbar/form·실제 이름 열의 전체/usable 폭·별도 첫 열 폭·document overflow를 합성 JSON attachment로 관측한다. 이 값은 baseline 관측이며 무조건 동급 profile/첫 열이 업무 이름이라는 판정이 아니다. M02는 현행 세 번째 열(index2)을 명시해 설비명 열의 padding 제외 usable 폭을 측정하고 첫 열 공정과 구분한다. I02는 테이블 이름 열이 없어 null을 기록한다. 제품 코드 불변이므로 before=after이며 임의 개선률을 만들지 않는다. 같은 역할의 top/bottom≤1px·긴 텍스트/focus/내부 scroll은 해당 기존 geometry assertion과 함께 검토한다. 변경 후 개선 수치는 후속 구현의 필수 근거다.

원본 `masterGantt_UIUX_927_before_after.html`과 대표 PNG4개는 이 환경에 제공되지 않아 미보존이다. 원본 hash·설계 내용은 Issue E4에 있고 재현물을 원본으로 만들지 않는다. 코드/브라우저 감사는 원본 시안 검증이 아니다. 이번 상태/화면·언어·입력 조합의 실제 실행은 최종 로컬 보고서/FINAL을 따르며 미실행 조합·실기기/AT/Owner UAT는 NOT TESTED다. 이것을 후속 제품 적합PASS로 승계하지 않는다.


## 최신 source의 실제 browser 감사

`a2ccf37a691decea306a6e73e55de75a5360e67f`에서 선택한24개 Chromium 파일: {'passed': 169, 'failed': 0, 'skipped': 1}. P01~A05의 위 표에 연결한 기존 create/list/settings/issues/dashboard/관리/전역 admin/번역 흐름을 합성 fixture로 실행했다. #717의5폭·누락명·동명·원문 복사/실패 대안·keyboard/touch와 실제 HTTP·SQLite 편집/삭제/readonly를 포함한다. 기존 before-capture 전용1 SKIP를 현행 필수 실행 PASS에 포함하지 않는다. M02/D01/I02의 [실제 computed baseline](evidence/issue-927/computed-baseline.json)은 같은 최종 테스트의 JSON attachment에서 정제·추출했다. 제품 UI 개편이 없어 개선 후 숫자/절감률을 만들지 않는다. 모든화면×모든상태×모든언어×모든입력의전수조합, 실제기기/AT/Owner UAT는 NOT TESTED다.

| 화면 | 폭 | 첫 본문 Y | 현재 viewport 완전 가시 행 | toolbar 높이 | form 높이 | 실제 이름 열 usable 폭 |
| --- | --- | --- | --- | --- | --- | --- |
| D01 | 390 | 842 | 0 | 141 | N/A | 228.328 |
| D01 | 1440 | 956 | 0 | 53 | N/A | 781 |
| I02 | 390 | 216.5 | 0 | N/A | 713 | N/A |
| I02 | 1440 | 220.5 | 0 | 45 | 705 | N/A |
| M02 | 390 | 542.281 | 3 | N/A | N/A | 41.987 |
| M02 | 1440 | 343.281 | 3 | N/A | N/A | 124.441 |

좌표는 당시 스크롤/접힌 상태를 포함한 실제 CSS px 관측이다. 대화상자의 표 이름 열 및 없는 form은 N/A이며 다른 역할을 동일 px로 비교하지 않는다. 제품 전체 개선은 #928/#929, 단발 상세 POST 원인 추적은 #930에 귀속한다. 이번 완료는 정책·실제 local gate·화면 감사/후속 추적성이다.
