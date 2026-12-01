# #933 공정·설비 관리 Work Packet

- [Issue #933 및 AC01–09](https://github.com/planner77/masterGantt/issues/933). 기준 main `b3377736f15cc0fce69fd10008dbe402bbe5a510`, 작업 branch `local/issue-933`, 제품 1.2.0, Next 16.4.6, SVAR Core 2.7.3, Node 22.14.0/npm 11.10.0. 기준 lock SHA-256 `f3b11f8f27723df3d180c9d82348e5aa40b148da55a8161bbe00f618533b6495`.
- LOCAL_ONLY / SINGLE. Manager가 계획·코드·테스트·문서·검증 및 운영을 담당한다. `qa_method=OWNER_MANAGED_LOCAL`, 독립 QA 미실행. HIGH로 분류한다. DB 폐기, 공유 설비 관계, 공정·Task 참조, 데이터 교환과 전역 업무 Typography가 영향 범위다.
- Owner 요청 범위는 분석, 설계, 구현, 검증, 문서, 정상 main 반영, 수동 GHCR 정식 태그와 `latest`, 로컬 운영 적용, 수동 Issue 종료, 불필요한 작업 폴더 정리다. D1-C=A 조건부 전환은 2026-12-01에 승인됐다. 공용 API 폐기로 정식 후보는 MAJOR 2.0.0이다. 운영 데이터와 비공개 환경은 공개 산출물에 포함하지 않는다.
- 선행 [#932 완료 근거](https://github.com/planner77/masterGantt/issues/932#issuecomment-7295446761). Task의 직접 설비 참조와 원본을 보존하며 실제 구역 공유를 변경한다. 기존 Target membership 보호와 사용 중 설비 삭제 보호를 유지한다. 현 운영은 #932의 digest로 healthy다.

## 재사용 및 검증 계획

- `REUSE_DECISION=EXTEND`. Issue에서 승인한 기존 `buildMasterTree`/`masterNodeScope`/`equipmentUsage`, Project context, WorkArea 링크, SQLite 0043 배치 trigger, 컨텍스트 메뉴, `WorkspaceDialog`와 번역 쓰기 helper를 사용한다. `KEEP_UNIQUE`는 #932 사용처 명령, 직접 업무 관계와 실패 증거다. `RETIRE`는 D2 연결 편집기, 검증과 승인을 마친 D1 전용 구조에만 적용한다.
- AC01. 탐색의 필터를 검색과 비활성 선택으로 줄인다. root 메뉴의 펼침/접힘과 좁은 화면 탐색·상세 전환은 기존 트리 상태를 사용한다. 검색 조상 표시와 일반 펼침을 독립적으로 보존한다.
- AC02. root 전체 개요의 원본 수량은 canonical 원본 ID를 기준으로 검산하고 구역·배치 유형과 공정별 실제 경로에는 기존 scope를 사용한다. 전체와 소계의 범위를 명시하고 조회 불완전은 대시가 나타나도록 한다. #932 공유 판정을 재사용한다.
- AC04. #929 19개 작업면 목록에 일정과 에디터를 추가하여 업무 본문, 제목/보조, 메뉴/dialog, 편집기 역할을 점검한다. 기존 system family, 14px 업무 기준과 20px 줄 높이를 공유하고 각 화면의 밀도 예외는 DESIGN에 연결한다. 미검증 조합을 기록한다.
- AC05/06. 등록의 기본 언어는 dialog를 여는 순간 고정한다. 이름은 원본 저장, 선택한 다른 언어만 기존 translations helper를 사용한다. 신규의 1개 구역 링크와 revision은 기존 create transaction에 전달하고 일반 수정에는 관계 필드를 보내지 않는다. 변경한 설비 유형의 배치는 기존 SQLite trigger가 동기화한다. #932 공유/해제와 사용처 이동이 편집기의 역할을 넘겨받는다.
- `TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE`. #762/#931/#932의 실제 HTTP/SQLite Chromium, `project-logistics-management.spec.ts`, 트리 projection과 번역 helper, #929/#927 UI 증거, 기존 DB/Template/Copy/교환/작업·Issue·일정 및 대시보드 소비자를 확장한다. 390/768/1024/1440/1920px × ko/en/vi × fine/coarse를 현행 harness로 검증한다. 실제 장치, native 125%, AT 및 별도 Owner UAT는 미실행이다. 동작을 폐기할 때도 기존 원장과 관련 테스트의 음성·호환 검증 목적을 추적한다.
- 공통/영향/Docker/복구/UI/admission은 최종 동일 SHA와 환경 결과를 사용한다. 최초 조사로 GitHub Actions 비활성, main `deletion`·`non_fast_forward`, push 권한을 확인했다. Push 직전 나머지 보호 조건과 최신 main을 실시간으로 재확인한다.

## D1 운영 조사와 설계 경계

- #932 운영 앱 1.2.0에서 SQLite 연결을 `readonly` 및 `query_only`로 열었다. migration ledger 43, `foreign_key_check` 위반 0이다. 공용 공정 유형·표준·현장 공정·공용 구역·매핑·설비/Task 레거시 구역 링크·legacy Target/Task binding의 데이터 및 해당 저장 템플릿의 매핑/구역 참조는 모두 0건이었다. 공용 revision singleton은 존재한다. 이 확인에서 쓰기나 운영 파일 복사는 수행하지 않았다.
- migration 0025/0028/0030/0036/0043에서 공용 기준정보, 구역과 매핑, 관련 번역, FK·trigger를 조사한다. 직접 `project_work_areas`, `equipment_project_work_areas`, `task_project_work_area_links`, `work_area_equipment_types`, Task marker/직접 공정은 유지 대상이다. `process-context` 응답, 권한과 revision을 사용하는 Task·설비·WorkArea, 공정 분류, 외래 키가 공용 매핑을 참조하는 보존 Target, JSON template/Copy/Export와 WBS drill은 전환 전 소비자 검산 대상이다.
- 폐기 직전 운영 참조 0을 다시 점검하고 이전 exact digest와 암호화 Online Backup의 호환 복원을 격리 환경에서 확인한다. 의미가 확인되지 않은 레거시 데이터의 조건부 중단과 원본 보존이 필요하다. 이름을 이용한 자동 매핑은 사용하지 않는다. 과거 migration과 실패 원장을 보존한다. 현재 운영에서 DDL과 복원은 미실행이다.

### D1 소비자별 전환 설계

| 담당 구조 | 확인한 소비자 | 전환 규칙 |
| --- | --- | --- |
| `process_types`, `product_standard_processes`, `site_product_processes`, 공용 `work_areas` 및 0036 번역 | `ProcessCatalogAdmin`, `/api/process-catalog/admin`, project context options, `project-master` 분류 제한 | 전용 UI/라우트·권한 인벤토리·전용 번역 owner 제거 후보. BU/product/site의 분류와 관리자 세션은 독립 계약으로 유지한다. 유효 공용 마스터 자체에 업무 보존 의미가 있는 경우 승인된 보관/이관 근거가 먼저 필요하다. |
| `project_process_occurrence_mappings`, `equipment_work_areas`, `task_work_area_links` | `ProcessCatalogService`, `ProjectWorkAreaRepository`, `ProcessContextRepository`, WBS 원본 drill·Task Editor·설비 Tree | 기존 UUID 및 정확 프로젝트·공정 소유 쌍을 대조한다. 단일 명시 소유와 기존 직접 데이터가 충돌하지 않는 경우에 한해 직접 WorkArea와 관계로 옮길 수 있다. 공유 occurrence, 기본 구역, 분류 밖 또는 비활성의 암묵 의미가 있는 경우 검산 가능한 승인 매핑이 필요하다. 관계의 scope 및 Task explicit-empty/null을 보존한다. |
| `process_catalog_state.revision`과 `/logistics/process-context` | 직접 WorkArea·Task·설비 등록/공유 변경, API permission 및 Project revision | 현행 revision 검증과 session/Origin/If-Match를 유지하는 직접 응답 및 revision 소유를 확정한다. 레거시 filter 응답과 관리 write만 폐기 대상이다. |
| `logistics_targets`, `logistics_target_members`, `task_target_bindings`, binding members | 원본 사용 보호, 보존 Task/Target 읽기·정제, WBS/KPI/Excel, Copy, Template | 전용 공용 카탈로그 FK를 제거하기 전에 상호 참조와 `DEFERRABLE` anchor, 프로젝트별 unique/FK, type/quantity 및 삭제 보호를 재검증한다. 작업/원본 보호의 보존 결정이 전용 공용 설정 폐기보다 우선한다. process scope의 occurrence/기본 구역 의미가 있는 경우 자동 추정하지 않고 중단한다. |
| 저장 템플릿 `content_json`과 JSON/Excel 전송 | `logistics-template-graph-core`, `project-copy-service-core`, `project-context-transfer-core`, import/export guard 및 WBS projection | 신규 snapshot 직접 경로를 사용한다. 기존 지원 포맷의 관계를 보존하거나 legacy 참조의 구체 사유를 내고 오류로 반환한다. 저장 템플릿 내부 값과 전체 참조 집합도 0 검산에 포함한다. |

분리 순서는 직접 응답/운영자 승인 매핑 → SQL 전환 및 관계·수량·번역·Task scope oracle 검산 → 직접 화면/교환 회귀 → 전용 UI/route 제거 → 전용 FK·trigger 및 저장 구조 정리다. 신규 migration만 사용한다. fixture별 검증에는 fresh/참조 0, legacy-only, mixed, 같은 occurrence 공유, 동명, 현재 분류 밖/비활성, 누락·충돌, 실패 후 전체 rollback, 재시작/두 번째 마이그레이션, 이전 exact image와 해당 백업 복원을 포함한다. 운영 전환 직전에는 production db 연결의 참조 0을 다시 확인한다. 읽기 전용 조사에서는 유효 데이터가 있는 다른 설치 환경의 규칙을 확정할 근거가 없다.

### #929 작업면 Typography 영향 검토 범위

| 작업면 | 기존 역할 및 적용 방향 | 브라우저 검증 범위 |
| --- | --- | --- |
| P01 목록, P02 생성, P03 설정 | 공통 action은 동일 토큰. #929 이름 우선·폼 밀도와 제목/설명 역할 유지. | #929 프로젝트·설정 시나리오 재확인 필요 |
| I01 목록, I02 등록·수정 | action 공통 토큰. Issue 제목/ID와 Markdown 본문의 역할 유지. | #869/#923 목록·폼/MDX 재확인 필요 |
| D01 KPI, D02 Milestone | 공통 action 토큰. KPI 값 강조, 좁은 표의 이름/시간·수치 계층 유지. | #929/#463/#717 브라우저 재확인 필요 |
| D03 공정·WorkArea, D04 설비, D05 물류 시스템, D06 리소스 | 공통 action 토큰. 대시보드의 기간/조건과 KPI 수치 계층 유지. | #733–736 영향 재확인 필요 |
| M03 시스템, M04 리소스 | 공통 dialog/버튼 소비. 기존 밀도의 시스템/리소스 표와 본문 구조 유지. | 시스템과 인접 역할 검증 필요 |
| M05 공정·설비 | 트리/menu 14px/20px 기준, 설비 wide/native form 추가. 기존 행 밀도 34/44px. | #762의 #931/#932/#933 합성 시나리오 |
| A01 리소스·그룹, A02 물류 유형, A03 프로젝트 기준정보, A04 국가 캘린더, A05 다국어 | 동일 공통 action·dialog 토큰 소비. 기존 ID 요청 접근과 보조 정보/표 계층 유지. | #929 각 관리자 시나리오 재확인 필요 |
| 일정 Grid/Chart, Task 본문, MDXEditor | SVAR 및 어댑터의 일정 행·시간축, 본문 서식의 역할별 예외. 공통 dialog 보조 제어 영향 검산. | 기존 SVAR/Task와 Markdown 편집 흐름 재확인 필요 |

이번 로컬 후보 문서는 DESIGN, PROJECT_UX, UI_UX_GUIDELINES, LOGISTICS_DOMAIN_DESIGN/IMPLEMENTATION_GUIDELINES, I18N_PHASE_B/C, REQUIREMENTS, API, TARGET_RESOURCE_USER_GUIDE를 동기화한다. #720 `master.logistics`는 사용자 가이드의 `프로젝트 전체 개요와 등록 언어`에 연결한다. `/manual` 제품 화면은 #720 별도 범위다. D1이 필요한 DB_SCHEMA/ARCHITECTURE/Import·Export/Deployment의 최종 계약 개정은 이관/폐기 구현과 검증이 끝난 시점에 한다. 이 후보의 UI 변경에는 스키마와 교환 형식 변경이 없다.

### 전환 스키마 격리 실험

설치된 SQLite와 현재 `runMigrations`에 0043까지의 SQL과 임시 0044 설계 실험을 적용했다. 제품 소스의 migration 파일에는 반영하지 않았다. 0039에서 쓰는 `referenced-table-rebuild` 경계를 재사용하여 재구축 전의 FK 설정과 전체 `foreign_key_check`를 확인했다. 새 in-memory DB와 참조 없는 0043 DB의 전환, 재실행, 신규 schema 무결성, Task 유형과 Project/Equipment 삭제 trigger SQL 준비가 통과했다. legacy 공정 유형 1건을 넣은 경우 실험 guard가 기존 데이터 및 ledger43을 보존하며 거부했다. mixed 데이터의 의미 전환, API·Copy·Template 호환성, exact image DB 복원과 운영 배포는 이 실험에 포함되지 않는다. 실험의 임시 디렉터리는 종료 때 삭제했다. [SQLite 표 재구축과 무결성 검사](https://www.sqlite.org/lang_altertable.html#otheralter).

### 운영 복원 준비와 승인 경계

현재 운영 `1.2.0`의 exact source `b3377736f15cc0fce69fd10008dbe402bbe5a510`과 GHCR digest `sha256:d6fa3ff36f8ac918490b64bb7277e435a62c6add5035271a1d64c517390dee0c`를 확인했다. 2026-12-01에 SQLite Online Backup을 암호화하여 보관하고 기존 이미지 SQL과 backup ID `mg-933-20261201T003644Z`를 결속했다. 기존 exact 이미지와 격리 volume에서 복원, readiness, 프로젝트 API 조회, 재시작, SQLite integrity/FK를 확인했다. 평문 임시 파일과 격리 container 및 volume은 실행 뒤 정리됐다. 이 백업은 현재 검증 시점의 복구 근거이며 향후 실제 배포 시 새 백업과 candidate 호환성 검증이 필요하다. [D1-C 승인 요청](https://github.com/planner77/masterGantt/issues/933#issuecomment-7296572481).

### 로컬 후보의 관측 결과

- 기준 digest의 Chromium 30개 프로파일에서 기존 트리의 14px/20px과 선택 weight 650, 기존 portal 메뉴의 16px/24px과 weight 400을 확인했다. 결과는 `LOCAL:933/typography-baseline.json`에 있다. 새 업무 공통 토큰은 트리 14px/20px을 사용한다.
- 초기 #931 집중 1건 기준선 PASS. 로컬 후보 단위 및 번역 테스트 2파일 8건 PASS. Chromium 5파일의 초기 교차 검사는 36 PASS/1 FAIL이었으며 실패한 유형 조회 mock을 실제 권한 계약에 맞게 교정했다. 실제 #933의 30개 M05 조합과 #931/#932/#785 및 실제 HTTP/SQLite 관계 테스트는 해당 회차에서 통과했다. [실패 원장](../../ISSUE_933_FAILURE_ANALYSIS.md)의 결과는 공개 승인에 사용할 exact source admission과 구분한다.
- 이 관측 시점에는 D1-C 승인과 제품 전환 및 최종 영향 검사·admission이 남아 있었다.

### 동일 코드 후보 검증과 현재 상태

코드 후보 `24c08233d0a9e069463badb679c1bf930b85f7fc`, source fingerprint `2d3f8002f65116ee19c2ff729517d231e7deb353e95a446cfdd2e1cc1ea6adaf`. 현재 문단은 실행 후 관측 기록이다.

- `LOCAL:933/933-fast-retry/SUMMARY.md` 공통 검사 PASS. Unit/Integration 4,132 PASS / 기존 벤치마크 3 SKIP, typecheck/lint/production build와 505개 Markdown 문서 링크·원장 검산을 통과했다. `LOCAL:933/933-docker/SUMMARY.md` 동일 source 로컬 OCI 및 격리 API·권한·재시작 SQLite smoke와 무결성 PASS.
- `LOCAL:933/exact-browser.log`에서 동일 코드 커밋의 #933과 F933-003 교정된 #726 두 사례 PASS. M05의 Chromium 390/768/1024/1440/1920 × ko/en/vi × fine/coarse 30개 조합에서 14px/20px 메뉴·트리, 행 34/44px, 이름/저장 44px, 문서 가로 overflow 0px를 확인했다. 등록 창 폭 예시 390px에서 356px, 1440px에서 960px다. `LOCAL:933/EXACT_BROWSER_UI_SUMMARY.md`에 v2 manifest 두 건의 SHA/PNG/측정 검산을 보관했다. native 125%, 실제 장치/AT 및 Owner UAT 미실행.
- 영향 매핑 77파일과 UNKNOWN/missing 0을 확인했다. `LOCAL:933/933-admit/SUMMARY.md`에서 전체 영향 Chromium과 동일 source snapshot 결과·UI 정책 검토 누락을 차단했다. 해당 회차 당시 D1의 제품 소비자 전환 및 운영 승인은 남아 있었다. `main`은 착수 SHA, 운영은 digest로 배포한 1.2.0의 healthy 상태, [Issue #933](https://github.com/planner77/masterGantt/issues/933)은 OPEN이다.
- 검증 전용 detached worktree, 격리 복원 container/volume 및 임시 평문을 정리했다. 코드 후보와 검증·이관 설계는 `local/issue-933`에 보존한다.


## D1-C 승인 후 구현 계약

- [Owner의 A안 승인](https://github.com/planner77/masterGantt/issues/933#issuecomment-7298561044)을 적용한다. 폐기 대상 원본, 관계와 저장 Template 참조가 모두 0일 때 0044를 적용한다. 하나라도 확인되거나 무결성이 불명확하면 전환을 중단하고 기존 원본과 schema ledger를 보존한다. 매핑을 추정하는 운영 이관은 이번 승인 범위에 없다.
- 공용 관리 UI와 관리 REST, 프로젝트 공용 매핑 REST, 전용 공용 테이블·번역과 FK·trigger를 제거한다. 실제 프로젝트 WorkArea와 연결, Task 직접 공정과 명시적 빈 값, Project Master 분류, Target 원본 및 관계 보호는 유지한다. 공용 revision 값은 이름을 바꾼 singleton에 그대로 두고 현재 wire의 `processCatalogRevision` 호환 필드와 프로젝트 If-Match를 사용한다.
- Template v9는 직접 WorkArea를 스냅샷 ID로 캡처해 복원·복사 시 새 프로젝트의 실제 ID를 발급한다. 공용 참조가 없는 과거 Template은 기존 규칙으로 읽는다. 공용 매핑·occurrence 또는 소유가 맞지 않는 WorkArea를 담은 Template은 원자적으로 거부한다.
- `TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE/RETIRE`. 폐기한 admin CRUD, 공용 표준 적용·필터·중복 매핑·구역 alias의 당시 검사는 [기준 SHA](https://github.com/planner77/masterGantt/tree/b3377736f15cc0fce69fd10008dbe402bbe5a510/tests/server/process-catalog)에 보존한다. 현재 동작은 0044의 참조 0/실패 원본 보존, 실제 404, 직접 context의 권한·ETag·불완전 graph 거부, 기존 Task/설비·Target·Copy/Template·Dashboard/Excel의 실제 회귀 케이스로 검증한다. 0039와 0043 과거 migration의 대상 관계 보존 검사를 유지한다.
- 정식 후보 `v2.0.0`, 게시 요청 태그는 정식 버전과 `latest`다. 소스 및 digest, 정확 운영 복구와 최종 수용은 현행 단계에서 확인한다. 이번 로컬 코드 작성 중 운영 DB에 쓰기 작업은 실행하지 않았다.


### 19개 작업면과 일정·편집기 실측

1.2.0 기준 OCI와 D1 후보 `4c26f89889ab6245d38067b65acbd015e1174f9c`의 합성 Docker에서 같은 fixture 구조를 사용했다. Chromium 153.0.8010.12의 390/1440px × fine/coarse × ko를 적용하여 19 작업면, Gantt, Task Editor, MDX의 전후 88쌍을 확인했다. 내부 Project UUID의 평문 노출과 문서 가로 overflow는 두 이미지 모두 0이었다. JSON과 원본 진단은 LOCAL:933/typography-d1-comparison.json (SHA-256 `09e7dea1d979efb0073fc2138832c6fef3d54991d1bd437f6ef74fa23c552e27`)에 보관한다.

| 작업면 | 기준과 후보에서 확인한 값 |
| --- | --- |
| P01 / P02 / P03 | 1440px fine P01 첫 프로젝트 행 Y 237.69→237.69px, P02 분류 진입 Y 350.08→350.08px, P03 첫 제어 Y 361.50→369px. 프로젝트 생성 및 작업공간 탭의 14/21px 상속을 14/20px 공통 토큰으로 교정한다. 높이 계약은 기존 Playwright 검사를 사용한다. |
| I01 / I02 | 목록 첫 행 Y 323→323px, 일반 제어 14/21→14/20px와 40px 높이. 등록 입력 시작 Y 163.50→163.50px과 44px 제어를 확인했다. |
| D01–D06, M03/M04 | D03/D04/D05의 fine 13/20px compact 제어와 첫 행 Y 756.50/616.50/788.50px가 두 이미지에서 일치했다. D01/D02/D06/M03/M04에서도 실제 panel과 작업공간 탭의 폭·줄 높이를 확인했다. 대표 빈 목록 fixture의 데이터 행 Y는 N/A다. |
| M05 | root 행 34/44px, 1440px fine 첫 행 Y 435→339px. 기존 M05 집중 Chromium 30개 폭·언어·입력 조합에서 트리·root 메뉴 14/20px 및 등록 입력·저장 44px를 확인했다. |
| A01–A05 | 리소스/물류 유형/프로젝트 기준정보/국가 캘린더의 관리 동작 14/20px, fine 40px. 익숙한 아이콘형 도움말은 16px 아이콘과 해당 label을 유지한다. A05 1440px fine 첫 행 Y 340.50→340.50px, action 14/21→14/20px와 40px 높이. |
| 일정 / Task / MDX | Grid 첫 행 Y 356→356px, Task Editor/MDX 도구 14/21→14/20px, 44px 높이. 에디터 첫 입력/편집 영역의 Y 270.25/358.75px가 유지됐다. |

전후 비교는 해당 두 이미지의 진단 결과다. 최종 source의 Chromium 증거와 합성 Docker/Admission은 별도로 검사한다. native 125%, 실제 장치, AT 및 제품 Owner UAT는 미실행이다.

### 직접 관계와 인접 회귀 재실행

D1 후보에서 실제 브라우저 및 합성 HTTP/SQLite로 #725 구역과 읽기 전용, #726 Task 직접·하위 작업 문맥, #733 원본 수정 후 같은 대시보드 경로, #931 신규 Fleet 등록, #932 직접 Task 참조를 유지한 동일 설비 공유와 해제를 확인했다. #623의 다섯 폭은 기준 main에서도 확인된 닫힌 Group 행의 옛 식별 정보 단언을 교정한 뒤 통과했다. 당시 공식 영향 회차와 집중 진단의 판정 차이는 [실패 원장](../../ISSUE_933_FAILURE_ANALYSIS.md#f933-012--리소스-group-행의-식별-정보-펼침-경로)에 기록했다.

격리된 합성 0043 앱에서 정지된 볼륨의 읽기 전용 preflight와 SQLite Online Backup을 실행했다. 암호본을 새로운 볼륨에 복원하고 이전 exact 이미지와 D1 후보 `fa7373d9` 이미지에서 readiness·프로젝트 조회·재시작을 확인했다. 0044 적용 뒤 외래 키, 무결성 및 직접 공정·WorkArea/Task/보존 Target 관계의 지문이 같았다. LOCAL:933/final-offline-smoke-result.log. 실제 운영 전환 직전 새 백업 및 복원 조건은 별도다.

## 최종 2.0.0 제품 검증·게시·D1-C 운영 전환·Owner 수용 (2026-12-01)

제품 source는 `9bc0eafcf28eab2dd78937c81856f67d428ac0d1`이다. `main`에 fast-forward로 반영하고 해당 source의 Actions 실행 0건을 확인했다. Git `v2.0.0`과 GHCR `2.0.0`, `latest`, `sha-9bc0eafcf28eab2dd78937c81856f67d428ac0d1`을 게시했다. 세 OCI 태그의 digest는 `sha256:05bfef3ccf19e8eda27085f87988b079871d48b5be685cc1c82a8d5053e01f74`다. 정확 digest를 다시 내려받아 OCI 및 런타임 29단계를 확인했다. 게시 영수증 SHA-256은 `9336fbf2234b68393b44caee8ea99430fb4547dde95dc4cbdd762ec0ce020908`이다. [운영 완료 보고](https://github.com/planner77/masterGantt/issues/933#issuecomment-7305072699).

| 수용 기준 | 2.0.0 검증 결과 |
| --- | --- |
| AC01–02 | 검색, 비활성 포함, root 메뉴 및 고유 원본과 공정별 소계·미지정·정확 원본 경로를 검증했다. |
| AC03 | 운영 쓰기 정지, 폐기 대상 참조 0건, SQLite 무결성·FK 확인 뒤 0044를 적용했다. 기존 직접 관계와 보존 Target을 전후 대조했다. 참조가 남은 합성 DB의 전환 거부와 원본 보존도 확인했다. |
| AC04–06 | 19개 작업면과 Gantt·Task·Markdown 계측, M05 다섯 폭·세 언어·두 입력 방식 30개 조합, locale-first 등록과 구역 자동 연결을 확인했다. 설비 원본 PATCH에서 구역 필드가 빠지고 기존 관계가 보존됐다. #932의 직접 Task 참조를 유지한 설비 공유·해제도 통과했다. |
| AC07–08 | 같은 제품 source의 공통 단위·통합 4,104 PASS, 기존 opt-in 3 SKIP, 영향 단위·통합 1,338 PASS, Chromium 451 PASS 및 기준 화면 캡처 1 SKIP였다. 격리 입력 감사, Docker 및 Admission을 통과했고 DESIGN·사용자 안내·API·DB·배포·교환 계약과 실패 원장을 동기화했다. |
| AC09 | 제품 게시와 운영 검증을 마쳤고 Owner가 최종 수용했다. Owner는 종료 문서의 자체 검증과 정상 `main` 반영 이후 AC09 체크 및 수동 종료를 위임했다. |

제품 Admission 영수증 SHA-256은 `e181bf0cfc2dd4fa2ffe7e2bc90f82708ac4078c8cf0ee82fb972bf9fbedf08a`다. [같은 제품 source의 검증](https://github.com/planner77/masterGantt/issues/933#issuecomment-7304848274), [제품 UI 검토 선언](https://github.com/planner77/masterGantt/blob/9bc0eafcf28eab2dd78937c81856f67d428ac0d1/docs/ui-policy/ISSUE_933.json), [Owner FINAL과 종료 위임](https://github.com/planner77/masterGantt/issues/933#issuecomment-7305538820).

D1-C 운영 재시도에서 정지 볼륨의 읽기 전용 복사본을 격리 tmpfs에 만들고 신규 암호화 백업 `mg-933-20261201T081314Z`를 확보했다. 이전 exact 1.2.0 digest `sha256:d6fa3ff36f8ac918490b64bb7277e435a62c6add5035271a1d64c517390dee0c`로 격리 복원하고 readiness·프로젝트 조회·재시작·SQLite를 확인했다. 같은 백업으로 2.0.0 전진 전환을 리허설했다. 실제 운영에서 0044 전후 보존 대상 지문이 일치했고 무결성 `ok`, FK 위반 0건, 앱 healthy, 직접 작업 구역의 읽기 전용 조회와 폐기 API의 404를 확인했다. 첫 백업 중단과 이전 앱 정상 복구, 후속 성공은 [F933-016](../../ISSUE_933_FAILURE_ANALYSIS.md#f933-016--운영-볼륨-읽기-전용-online-backup-차단-및-안전-재시도)에 기록했다. [운영 완료 보고](https://github.com/planner77/masterGantt/issues/933#issuecomment-7305072699).

`LOCAL_ONLY` / `SINGLE`, `qa_method=OWNER_MANAGED_LOCAL`. 실제 장치, AT, M05 자체 native 125%, 별도 Owner 제품 UAT, 독립 QA는 미실행이다. Owner의 최종 수용과 위 검사의 실행 여부를 각각 기록한다.

### 종료 문서 source의 검증 범위

- 종료 문서는 위 제품 release SHA를 기준으로 한 별도 문서 전용 source다. 운영 이력·원장·문서 scope 선언을 갱신하며 실행 정책·제품 코드·설치 입력에는 변경이 없다. `REUSE_DECISION=KEEP_UNIQUE`, `TEST_LIFECYCLE_REVIEW=KEEP_UNIQUE`로 기존 #912 SQLite 백업·복원 및 0044 전환·원본 보존의 단위·통합 테스트와 실행기를 사용한다.
- 해당 문서 source에서 공통 정적 검사·전체 단위·통합·production build·링크·append-only 원장 검산과 Admission을 실제 실행한다. #912 복원 및 0044 전환의 기존 테스트를 직접 영향 검사로 포함한다. 영향 Chromium·UI 검토·Docker·새 이미지·재배포는 N/A다. 이 문서 source에서 UI나 런타임 빌드 입력을 변경하지 않는다.
- 실제 문서 SHA, 동일 source 로컬 검사 결과, Admission 영수증 및 원격 `main`·수동 종료 결과는 [#933의 종료 기록](https://github.com/planner77/masterGantt/issues/933)과 `LOCAL:933/docs-close-gates`에 연결한다. 2.0.0의 제품 검증은 그 제품 SHA에 귀속한다.
