# #931 Work Packet

- PLAN. Base ceba4e9d, 1.0.1, SVAR Core 2.7.3, SQLite migration 0042. 작업 branch local/issue-931. 기존 운영은 1.0.1. Owner의 현재 요청은 구현, 정식 GHCR 게시, 로컬 운영 반영, 폴더 정리 및 종료 준비를 포함한다.
- HIGH. Project 기준정보, 공정/구역/설비 연결, migration/권한/revision과 Task·Issue·대시보드·내보내기 소비자가 영향받는다. #928/#929의 해당 두 화면 검증은 #931 통합 화면에서 다룬다. #930은 증상 회귀만 참조한다. Manager/SINGLE, LOCAL_ONLY.
- REUSE_DECISION EXTEND. Issue §6에서 승인한 기존 작업공간, Process/Equipment/WorkArea editor, ProcessContext, 조회·revision·권한·사용처·템플릿/복사 경로를 확장한다. 실제 배치만 migration으로 추가한다. 가상/legacy 노드는 조회로 구성한다.
- 레이아웃은 기존 host typography·semantic surface/outline/accent와 350px 초기 탐색 폭을 사용한다. 구역별 유형과 alias 경로를 트리에서 구분하고 우측 목록과 동기화한다. 좁은 폭에서는 트리/상세를 전환한다.
- TEST_LIFECYCLE_REVIEW EXTEND / KEEP_UNIQUE. #762 WorkArea HTTP/ownership, #917 migration, #725 및 템플릿/복사, workspace navigation 및 project-logistics-management Chromium, #927 density/ID, 기존 Task/Issue·일정 설비 View·대시보드 영향 검사를 유지한다. 신규 배치·빈 유형·경로 중복 집계에 고유 경계 검사를 추가한다.
- AC01~07: 기존 화면 경로/드릴, 소유·FK·backfill/복원, 트리 검색/읽기, 명령·동시성·기존 CRUD, 다중 구역 중복 제거·사용처, 이관, 5폭/3언어/입력 방식 실제 evidence. AC08 계약 문서·가이드·원장. AC09 exact source fast/targeted/Docker/admit, live 설정, main, GHCR, 백업·복원·운영 smoke.
- fixture·lock digest와 실제 로컬 보고서는 최종 source에서 고정한다. Owner UAT 및 실물/AT는 별도다.

## 구현 계약

- Project Workspace는 `master.logistics`를 사용한다. 이전 `master.processes`, `master.equipment`, `master.targets`를 같은 화면에 정규화한다. 물류 시스템과 리소스는 나머지 두 기준정보 탭이다.
- 실제 WorkArea의 유형 배치는 0043의 복합 FK에 저장한다. 기존 설비 연결로 backfill하며 이후 설비 연결·유형 변경과 같은 transaction에서 배치를 추가한다. 유형 배치 제거는 해당 WorkArea에 같은 유형의 설비 연결이 없어야 한다. 영역 삭제는 기존 사용처 guard 및 배치 cascade를 적용한다.
- 탐색 경로는 locale과 이름에 독립적이다. 여러 경로의 설비는 같은 canonical ID로 편집하며 집계는 고유 ID와 실제 수량을 사용한다. 기존 편집기·공용 연결/표준·역할·사용처 확인 경로를 확장한다.
- 변경은 1.1.0 minor 후보에 포함한다. 정식 태그·영구 이미지 게시·로컬 운영은 exact source 검증과 현재 main 확인 뒤 각각 판단한다.

## 검증 범위

- 신규 SQLite/HTTP 경계는 `tests/server/process-catalog/project-work-areas.test.ts`에 추가했다. 이전 migration의 스키마 검사와 일반 최신 스키마 검사 경계를 유지한다.
- `tests/e2e/issue-762-process-workareas.spec.ts`에 #931 합성 Chrome 시나리오를 추가했다. 기존 regression과 동일 source의 전체 검증은 로컬 Gate 결과를 따른다.
- [실패 원장](../../ISSUE_931_FAILURE_ANALYSIS.md), [UI 정책 검토](../../ui-policy/ISSUE_931.json), [사용자 가이드](../../TARGET_RESOURCE_USER_GUIDE.md#공정workarea-관리).

## 화면 검토

운영과 동일한 1.0.1 이미지와 1.1.0 후보에 각각 같은 합성 공정·구역·Fleet 입력으로 비교했다. Chromium 153에서 390/768/1024/1440/1920px × ko/en/vi × fine/coarse 각 30장과 치수를 LOCAL:931/layout-comparison-reviewed에 보존한다. 이후 트리 행은 마우스 34px, 터치 44px, 펼치기·접기 버튼은 각각 40px/44px로 측정됐다. 동급 버튼의 상·하단 차와 document overflow는 0px였다. 1440px 한국어 첫 행 Y는 이전 설비 표 약 388px, 이후 트리 약 480px였다. 탐색 입력이 첫 행 위에 배치되며 트리의 행 간격은 이전 설비 표보다 작다. 한국어 390px 터치에서 노드 메뉴를 열었다.

UI reviewer의 검토와 exact source admission을 구분한다. `ui-policy/ISSUE_931.json`이 지정한 v2 manifest는 동일 최종 source의 `verify:prepr` 실행 산출물에서 복사해 검산한다. 물리 장치, 보조 기술 및 Owner UAT는 별도다. 관련 공용 표준·연결은 기존 명시적 연결에서 관리한다.
