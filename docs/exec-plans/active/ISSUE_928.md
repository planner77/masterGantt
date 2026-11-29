# #928 내부 식별자 요청형 조회

- PLAN. 기준 main `d4ed55b4d6527d1fb705a68000c1252d944936d2`, 운영 1.1.0. [#928](https://github.com/planner77/masterGantt/issues/928)의 16개 화면과 인접 조회 흐름을 최신 화면에서 확인한다. 등록 이후 [#931 통합 관리](ISSUE_931.md)에서 M01/M02의 기본 진입점이 공정·WorkArea·설비 트리로 바뀌었다. 현재 운영 checkout은 격리하고 local/issue-928에서 작업한다.
- LOCAL_ONLY / SINGLE, Manager 단일 writer 및 최종 검토, qa_method=OWNER_MANAGED_LOCAL. HIGH로 평가한다. 여러 화면의 이름·검색·명령과 관리 저장 흐름이 영향을 받는다. #929의 밀도 개편은 별도로 추적하며 이 작업은 UX-13과 변경 주변의 UX-14만 다룬다. 일정 화면/Task Editor 개편과 API·DB·권한 변경은 범위에서 제외한다.
- REUSE_DECISION EXTEND. #928 본문 및 #927 E의 승인 범위에서 기존 IdentifierDetails, WorkspaceDialog, 행 작업, 이름 기반 탐색과 host별 스타일을 재사용한다. ID·안정 코드의 검색과 원문을 보존한다. 등록 필수 코드, 외부 출처 확인·수정 및 기술 감사 원문은 각 해당 단계에서 접근한다. 관리자 상시 노출 예외를 추가하지 않는다.
- TEST_LIFECYCLE_REVIEW EXTEND / KEEP_UNIQUE. #717 누락명·동명·키보드·터치와 실제 SQLite HTTP 편집·삭제·조회, #931 통합 트리/정확 원본, #896 실제 v2 fixture/geometry, 관리자 국가 캘린더·물류 유형·기준정보·번역 검사, 해당 대시보드/일정 인접 회귀를 사용한다. 검사 생략·timeout 완화·새 runner는 필요하지 않다.
- AC1 화면별 최신 소스, KEEP/CHANGE, 기본 노출·요청 접근 및 승인 여부. AC2 실제 검색/선택/복사·canonical 회귀. AC3 5폭·ko/en/vi·입력 방식의 대표 증거 및 정책 admission. AC4 동급 조작 높이·focus·표 scroll·밀도 회귀. AC5 공통·영향·Docker·문서·일반 main Push·정식 GHCR·로컬 운영 검증·수동 종료.
- Owner 현재 요청에 따라 같은 범위의 정식 GHCR·로컬 운영·수동 종료까지 진행한다. 1.1.1 PATCH 후보. 기존 UI 정책을 지키도록 교정하며 저장/교환 계약 변경은 없다. 정확 source 및 `1.1.1`과 annotated `v1.1.1` 범위를 검증 뒤 고정한다. 운영 반영 전 일관된 백업과 직전 digest 호환을 확인한다.

## 최신 화면별 판단

| 화면 | 판정과 기본 표시 | 요청 경로 및 검증 |
| --- | --- | --- |
| P01 프로젝트 목록 | CHANGE. 이름·상태 유지, Project ID에 전용 열 없음 | `project-row-actions.tsx`의 기존 행 작업 메뉴 → 식별 정보, 전체 public ID 복사·Escape 복귀. 프로젝트 목록 실제 HTTP fixture |
| I01 Issue 목록 | CHANGE. 제목 우선, 공백은 이름 확인 필요 | `project-issue-workspace.tsx`의 기존 제목 버튼 → 상세 및 수정 → 식별 정보. 기존 Issue 저장·삭제·비밀번호 fixture |
| D02 Milestone | CHANGE. 이름 셀의 반복 disclosure 제거 | `project-milestone-stage-table.tsx`의 전체 원인 확인과 관리에서 전체 ID를 요청. #717 합성/실제 SQLite fixture |
| D03 공정·WorkArea | KEEP. 공정·구역과 구성·작업 범위를 이름으로 표시 | `process-workarea-dashboard.tsx`의 기존 구성 참고와 연결 진단에서 원문, #733 실제 합성 Project |
| D04 설비 | KEEP. 관리단위와 구성·작업 통계 분리, ID 기본 비노출 | `equipment-dashboard.tsx`의 기존 설비 원본 정보에서 원문, #734 실제 합성 Project |
| D05 시스템 | CHANGE. 등록 유형 표시명, 미확인 유형은 확인 필요 | `system-dashboard.tsx`의 기존 시스템 속성에서 원문 및 유형 코드. #735 실제 합성 Project |
| D06 리소스 | CHANGE. 이름 행의 반복 disclosure를 기존 펼친 상세로 이동 | `project-resource-dashboard.tsx`의 개인·그룹 행 펼치기 → 식별 정보. #736 합성 Assignment |
| M01/M02 공정·WorkArea·설비 관리 | KEEP. #931의 트리와 상세, 업무용 설비 코드 입력 유지. 이름 경로 및 선택 후보의 기술 코드 대체 표시를 정리 | `project-master-management.tsx`의 선택한 노드 메뉴와 편집 경로에서 요청. #931/#762 합성 HTTP·SQLite |
| M03 물류 시스템 관리 | CHANGE. 유형 코드와 공정 선택 후보의 기술값 기본 표기 교정 | `project-logistics-management.tsx`의 접힌 식별 정보와 기존 미확인 유형의 원문. #726 실제 합성 Project |
| M04 프로젝트 리소스 | CHANGE. 목록과 후보에서 기술 코드 제거 | `project-resource-memberships.tsx`의 선택한 리소스 상세·배정 보기·등록 해제에서 원문 확인. 기존 등록 및 권한 fixture |
| A01 전역 리소스/그룹 | KEEP. 이름 우선에서 접힌 식별 정보 유지 | `resource-catalog-admin.tsx`의 원문·복사. 기존 관리자 탭, 삭제 가능/불가, 표시명·40/44px fixture |
| A02 전역 물류 유형 | CHANGE. 기본 목록에 코드 전용 열 제거, 코드 검색 유지 | `logistics-type-catalog-admin.tsx`의 기존 이름 수정에서 식별 정보. 유형 등록의 필수 코드는 입력 단계에서 유지. #330/#866 fixture |
| A03 프로젝트 기준정보 | CHANGE. 코드 전용 열 제거, 사용 중 코드 잠금 유지 | `project-master-admin.tsx`의 행 식별 정보에서 편집, 기존 행 저장과 사용 중 잠금 유지. #332 합성 catalog |
| A04 국가 캘린더 | CHANGE. 기본 표에서 출처 키 열 제거 | `country-calendar-admin.tsx`의 기존 날짜 수정의 출처 키 입력 및 출처 확인 절차. #342 실제 합성 관리 HTTP fixture |
| A05 다국어 관리 | CHANGE. 기본 문구·출처·상태 우선, 기술 키 검색·정렬 옵션 유지 | `i18n-admin.tsx`의 정식 선택 상세와 충돌 검토의 식별 정보. #892 실제 저장·게시·철회 fixture |

UI_POLICY_APPLICABILITY=UI. ID_DISPLAY_AUDIT는 위 표 및 정책 JSON에 연결한다. 기술 식별자의 상시 표시 예외는 없다. 등록·수정이 요구하는 업무/매핑 입력과 별도 변경 이력은 각각 기존 절차를 유지한다. DENSITY_PROFILE은 대시보드·프로젝트 목록·관리 화면별 기존 프로파일을 적용하며 공통 토큰을 바꾸지 않는다.

DOCUMENTATION_SYNC. #927의 수치와 화면 표는 해당 기준 source의 이력으로 보존한다. 현재 화면은 본 문서와 UI 가이드, 번역 관리 가이드에서 설명한다. API·DB_SCHEMA·SECURITY·LOGGING·일정 엔진·Import/Export는 저장/권한/교환 계약 변화가 없어 N/A이며 전환·복구는 기존 운영 절차를 사용한다. 완료 근거는 정확 source의 최종 보고와 Issue FINAL을 연결한다.

## 영향 검사 선정

초기 계획에서 행 작업, 물류 이름 표시, 물류 유형 및 프로젝트 기준정보 코드, 통합 대시보드의 producer 8개를 UNKNOWN으로 보고했다. 실제 소비자 매핑을 기존 `scripts/prepr-core.mjs`에 등록해 다시 계획했다. 현재 계획은 37 Chromium 파일과 35 Unit/Integration 파일, UNKNOWN 0, 누락 0이다. 계획 자체는 NOT TESTED다. [회귀 인덱스](../../REGRESSION_INDEX.md).

[실패와 재검증 원장](../../ISSUE_928_FAILURE_ANALYSIS.md)에 선행 집중 검사 산출물 차단과 날짜 표 단언을 기록한다.
