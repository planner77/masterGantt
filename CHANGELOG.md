## [2.2.1] — Issue #936

- 공정·설비 관리의 오른쪽 상세를 하나의 스크롤 영역으로 정리했습니다. 창이 낮거나 좁으면 상위 화면에서 스크롤할 수 있습니다.

## [2.1.0] — Issue #934

- 프로젝트 Issue 등록 버튼을 목록 검색 컨트롤의 높이에 맞췄습니다.
- 관련 Task를 이름으로 검색하고 WBS 계층에서 하나를 연결할 수 있습니다. 직접 입력은 명시 선택으로 유지할 수 있습니다.
- 관련 설비와 설비군을 검색하고 현재 선택을 검토할 수 있습니다. 유형·전체의 향후 설비 포함 규칙과 개별 선택이 유지됩니다.

## [2.0.0] — Issue #933

- 공정·설비 탐색에 프로젝트 전체 개요, 전체 펼침·접힘, 좁은 화면의 탐색·상세 전환을 추가했다.
- 등록에서 현재 UI 언어를 기본으로 사용하고 선택한 다른 언어 입력을 제공한다. 업무 본문과 메뉴·대화상자 서체를 공통 기준에 맞췄다. 구역 연결은 실제 WorkArea의 기존 공유·해제 명령으로 관리한다.
- 공용 공정 카탈로그 UI·API·저장 구조와 프로젝트의 공용 매핑을 제거했다. 0044는 폐기 대상 원본·관계가 확인되면 변경을 취소한다. 직접 WorkArea·Task/설비 관계와 보존 Target은 유지한다. 신규 Project Template은 형식 v9를 사용한다.

## [1.2.0] — Issue #932

- 공정·설비 관리에서 신규 설비 등록과 기존 설비 공유 연결을 구분합니다. 사용처를 검색하고 다른 공정의 동일 설비 경로로 이동할 수 있습니다.
- 구역 연결을 변경해도 설비 UUID·수량과 Task의 직접 참조가 유지됩니다. 기존 Target 변경 보호와 원본 삭제 보호는 계속 적용됩니다.
- [구현과 검증 범위](docs/exec-plans/active/ISSUE_932.md)

## [1.1.3] — Issue #930

- 설비 대시보드의 Task 저장 브라우저 회귀 검사에서 새 상세 요청과 Chromium 가로채기 해제가 겹치지 않도록 합니다. 실제 상세 조회와 5초 포커스 검사, pending 및 stale 차단을 유지합니다.
- [원인 조사와 검증 범위](docs/ISSUE_930_FAILURE_ANALYSIS.md)

## [1.1.2] — Issue #929

- 프로젝트 목록의 제목과 검색·건수 영역을 줄이고, 신규 프로젝트와 설정의 이름 필드에 더 넓은 공간을 배정합니다.
- Issue 목록의 결과 건수를 필터 가까이에 배치합니다. 넓은 등록·수정 창에서는 관련 Task와 설비 선택을 나란히 두어 본문이 더 일찍 나타납니다.
- 물류 KPI 명령은 문구 길이에 맞는 폭을 사용합니다. Milestone 행의 조회 명령과 이름을 더 읽기 쉽게 배치합니다.
- [화면별 적용과 검증](docs/exec-plans/active/ISSUE_929.md)

## [1.1.1] — Issue #928

- 프로젝트·Issue·Milestone·리소스의 원문 식별 정보를 기존 행 작업과 상세에서 조회합니다.
- 물류 유형·프로젝트 기준정보·국가 캘린더·번역 관리의 기본 목록은 업무 이름을 우선합니다. 기술 코드와 키의 검색, 필요한 편집과 정확 복사를 유지합니다.

## [1.1.0] — Issue #931 후보

- 공정·WorkArea·설비 유형·설비를 프로젝트 기준정보의 한 탐색 화면에서 관리한다.
- 0043은 작업 구역의 설비 유형 배치를 저장하고 기존 직접 연결에서 유형을 채운다.
- [Work Packet](docs/exec-plans/active/ISSUE_931.md)에서 검증과 게시 단계를 추적한다.

## [1.0.0] — Issue #925 (2026-11-28)

- 설비 제어 매핑·시스템 조율 DAG·관계 전용 layer와 UI/API/roll-up을 폐기한다. 유형·scope·역할·Task/Summary 직접/상속·Target archive·일정/공수는 유지한다.
- forward0042는 두 관계 테이블과 layer만 제거하며 기존 Migration/checksum·보존 ID/UUID/참조를 유지한다. 운영 적용 전 호환 이전 DB snapshot+exact digest 복원이 필요하다.
- Copy/Template8·Excel 관계 필드를 제거하고 구 v2~7은 폐기 필드만 명시 제거한다. KO/EN/VI 관계 키는 obsolete 처리하며 다른 번역·자유 입력·게시 이력은 보존한다.
- [Work Packet](docs/exec-plans/active/ISSUE_925.md)·[실패 원장](docs/ISSUE_925_FAILURE_ANALYSIS.md)·Issue FINAL을 따른다. 운영 배포·운영 DB migration·rolling 변경은 범위 밖이며 게시 완료 선기록이 아니다.

## [0.150.0] — Issue #923 (2026-11-28)

- Issue/Task 공통 Markdown 제목 1~6과 bullet/number/check 표시를 보완하고 원문 모드 오른쪽에 ko/en/vi 로컬 문법 도움말을 제공한다. 초안·원문·undo·안전 AST/저장 계약은 유지한다.
- 관련 설비를 유형→개별 설비 단일 계층에서 선택하며 유형의 동적 포함과 명시 UUID를 구분한다. fine34/coarse44px와 compact 제어·검색/필터·오류 복구 및 Task 기본값을 유지한다.
- 실제 source별 검증·최초 실패와 정식 GHCR 게시/미배포 상태는 [Work Packet](docs/exec-plans/active/ISSUE_923.md)·[실패 원장](docs/ISSUE_923_FAILURE_ANALYSIS.md)·원격 Issue FINAL에 기록한다. 이 항목은 실행 전 변경 설명이며 게시 완료 선기록이 아니다.

## [0.149.0] — Issue #892

- Project Master 관리에서 KO/EN/VI 고정 UI 문구를 검색하고 기본 문구·현재 값과 비교할 수 있다. 초안 검증, 미리보기, 게시, 철회와 이전 게시 revision 복원을 제공한다.
- SQLite에 게시한 문구는 앱, 일정표와 Markdown 편집기의 표시 경로에 적용된다. 정적 사전은 초기 표시와 장애 시 기본값으로 사용한다. [다국어 관리](docs/I18N_OVERRIDES.md)

---

## 개발 정책 — Issue #924 (2026-11-28)

- 기본 LOCAL_ONLY와 선택 CHATGPT_HANDOFF를 지원한다. 인계 ref의 안전조건과 exact SHA 수신 절차는 [HANDOFF_WORKFLOW](docs/HANDOFF_WORKFLOW.md)를 따른다. #922 SINGLE 우선 및 기존 로컬 검증·일반 main Push·수동 게시/종료 기준을 유지한다. 제품 버전/이미지는 변경하지 않는다. 적용 증거는 [Work Packet](docs/exec-plans/active/ISSUE_924.md)에 연결한다.

## [0.147.1] — Unreleased / Issue #920 (2026-11-15)

- 터치스크린이 있는 PC에서도 일정표 본문의 실제 마우스 Ctrl+휠로 행 높이를 조절하고, 실제 터치 조작에는44px 목표를 복원한다. 초기44px의 확대 입력은 크기를 줄이지 않는다.
- 세 View의 행 안 버튼을 실제 밀도에 맞춰 인접 행을 가리지 않게 한다. 원본 일정/권한·single Coordinator·브라우저 확대 제외 영역은 유지한다.
- 같은 source의 최종 로컬 검사·게시/운영 승인 및 사용자 재확인 상태는 [Work Packet](docs/exec-plans/active/ISSUE_920.md)과 [실패 원장](docs/ISSUE_920_FAILURE_ANALYSIS.md)을 따른다. 아직 정식 게시/새 운영 반영을 주장하지 않는다.

---

## [0.147.0] — Issue #891 (2026-11-15)

- Issue/Task 공통 MDXEditor의 모든 편집 도구에 현재 언어의 기능명과 실제 단축키 안내를 제공하고 본문을 세로로 조절할 수 있도록 확장한다.
- Issue·Task/Summary/Milestone 편집창의 기본 높이는 기존 실제 높이의1.5배를 목표로 하며 화면 안전 상한·고정 제목/하단 동작·본문 스크롤을 유지한다. 저장·권한·Markdown 원문 계약은 동일하다.
- 실제 변경 전후 geometry·로컬 검사·독립 검토·GHCR exact digest 상태는 [Work Packet](docs/exec-plans/active/ISSUE_891.md)과 [실패 원장](docs/ISSUE_891_FAILURE_ANALYSIS.md)을 따른다. 운영 배포는 요청 범위 밖이다.
- 정식 `v0.147.0` / GHCR `0.147.0`·`0.147`·`0`·`latest`를동일검증digest로수동게시했다. 제품source `f45f7c0a25960a34970005cae93bd7b55ace2831`, index `sha256:5ac1904dac65ef88c64952b67866a84d078a39dc74bea007f254c7a5a1fa10f8`. 로컬검증·별도게시QA는PASS이며운영배포는수행하지않았다.

---

## [0.146.0] — Issue #917 (2026-11-13)

- 설비의 주 관리 공정을 선택0..1로 확장해 공정0에서도 기존 기준정보 editor에서 등록하고 이후 지정·변경·해제할 수 있다. 공정 미지정 필터와 nullable 조회/Copy/Template7을 연결한다.
- forward-only SQLite migration0039로 기존 설비/관계/ID·수량을 보존하며 legacy Target 강한 참조 충돌은 명시 거부한다. 미지원 일정 교환은 silent skip 대신 오류를 반환한다.
- 실제 로컬 gate·원장·고유SHA GHCR 게시 상태는 [Work Packet](docs/exec-plans/active/ISSUE_917.md)에 기록한다. 운영 배포는 요청 범위 밖이다.

---

## [0.145.2] — Unreleased / Issues #898·#899 (2026-11-12)

- 세 일정 View의 빈 Grid scroll층·Chart 배경에서도 실제 Ctrl+휠 세로 밀도를 처리하고 유효 본문에서 브라우저 확대 기본 동작을 취소한다. 입력/헤더/메뉴/dialog 등의 제외와34/32/30/28·coarse44 정책을 유지한다.
- Resource·설비 Grid 단일 클릭은 선택과 현재 표시행 Chart 시작점 탐색으로 분리한다. 공간이 부족하면 NO_SCROLL_CAPACITY를 명시하며 기존 축 범위는 확장하지 않는다. 정보 버튼·더블클릭·Chart Bar의 동일 원본 Editor와 keyboard/focus를 보존한다.
- 기존 #822/#880/#889의 실제 SQLite/HTTP·pointer/geometry 회귀를 확장하고 최초 #904 실패를 보존한다. 실제 source별 로컬 검증/남은 수동 UAT는 [Work Packet](docs/exec-plans/active/ISSUE_898.md)과 [원장](docs/ISSUE_898_FAILURE_ANALYSIS.md)을 따른다. 정식 버전 tag/GHCR·rolling·운영 배포는 미승인/미실행이다.

---

## [0.145.1] — Unreleased / Issue #889·#890 (2026-11-08)

- WBS/Resource/설비의 공통 toolbar 상태 슬롯·열 배치·2단 Day/Week 헤더 및 본문 Ctrl+휠 세로 밀도를 통합한다.
- 언어 왕복·전체화면·표시단위 복원에서 고정 Grid header를 현재 locale source로 재생성하고 기존 열 레이아웃과 Core 인스턴스를 보존한다.
- 원본 Task/Assignment/설비·revision·서버 권한과 조회 전용 정책은 유지한다. 실제 검증/미검증은 [통합 Work Packet](docs/exec-plans/active/ISSUE_889.md) 참조. 정식 릴리스 미승인/미게시.

---

## [0.145.0] — Unreleased / Issue #885 formal GHCR candidate (2026-11-08)

- Issue/Task/Summary/Milestone Description 공통 MDXEditor(시각적/Markdown Source), 안전한 읽기 뷰, 명시적인 legacy plain-to-Markdown 전환.
- SQLite migration 0038 및 `descriptionFormat` API 추가, Markdown GFM 안전 검증·프로젝트 복사 보존, 기존 JSON/Excel에서 형식 유실 방지 차단.
- **과거 구현 검증:** 원본 PR #887 Full #3564.1 및 Main #3565.3 Required Quality/E2E8/Docker·OCI smoke/PUBLISH PASS. 하지만 Main 버전이 기존 #881의 immutable `v0.144.0`과 같아 Generic Finalizer는 no-release FINAL, ci-SHA 후보 정리 후 #885를 CLOSED 처리했다.
- **v0.145.0 게시 교정:** 첫 유효한 후속 MINOR 버전으로 package/lock 동기화. Owner 인증 [RELEASE-885-001](https://github.com/planner77/masterGantt/issues/885#issuecomment-6712149179)에 따른 동일 Issue #885 릴리스 승인. Runtime·SQLite migration·E2E suite는 변경 없음.
- **미실행:** 새 0.145.0 PR Full/Trusted·Main OCI·tag/Release CI·GHCR exact digest/Finalizer, 운영 DB 복구·실제 접근성 실증은 새 source에서 NOT TESTED/NOT PUBLISHED.

---

## v0.144.0 (Issue #881, 2026-11-07) — Project workspace 표시 설정

- Project edit session 보유자는 프로젝트별 Issue, 대시보드, 기준정보 표시를 ON/OFF 설정할 수 있다. 일정은 항상 표시, 모든 프로젝트 기본 ON, Copy는 원본 설정 보존, DB migration 0037 적용.
- Project metadata PATCH에 workspaceTabs strict Boolean과 기존 Origin/If-Match/session/revision 보호를 재사용한다. 숨김은 서버 ACL 변경이나 데이터 삭제가 아니며 Owner-only 인증은 #882로 분리한다.
- 화면 설정 네 번째 탭, 숨겨진 메뉴/URL 복원·내부 탐색 fallback, 서버/클라이언트 회귀 테스트 및 문서를 갱신한다. 전체 PR CI 결과는 아직 확인되지 않았다.

## [0.143.0] - 2026-11-07

### Added

- 일정 Gantt에 WBS / Resource / 설비 View를 추가한다. Resource·설비는 원본 Task의 조회 전용 계층이며 복수 Group/설비·미할당·모델 미지정·Fleet/작업0 원본을 보존한다. 원본 작업 정보는 기존 Editor로 열고 canonical 일정·Export와 WBS 편집은 유지한다. (#880)

### Fixed

- 읽기 전용 일정의 고급 필터가 Gantt 작업면을 소진해 일치 Task 행이 사라지는 문제를 보완한다. 필터 내부 스크롤과 일정 최소 작업면을 보장한다. (#880 R2)
- 일정 View 왕복에서 다중 선택·Copy/Shift 기준과 Resource·설비 재조회/원본 Editor 복귀의 viewport를 보존한다. (#880 R1)

## Unreleased — Issue #866 Phase C 통합 (2026-11-05)

- Project/Issue/Task Editor/Gantt/Resource/Milestone/Logistics/관리·Calendar의 고정 UI·도움말·접근성 이름·검증·날짜/숫자 및 관리형 표시명을 ko/en/vi로 연결합니다. 사용자 내용·ID·일정/권한/revision 계약은 유지합니다.
- locale 전환 시 SVAR2.7.3 재초기화에 대비해 최신 renderer 입력과 기존 상태 복구 queue/lease를 보존합니다. 알림과 이동 설명은 현재 언어에서 렌더하고 원래 초안·선택·이력을 유지합니다.
- 기존 PR #879에 A+B+C를 통합하여 새 Full CI를 시작합니다. 아래 Phase A/B 미구현 기록은 당시 상태이며 현재 검증은 Work Packet을 따릅니다. 후보0.142.0·release_authorized=false, 새 원격 결과/Owner ACCEPT·병합·정식 GHCR·Issue 종료는 별도입니다.

## Unreleased — Issue #866 Phase B (staged, not published)

- Phase A #878 기반: 12-owner 번역 migration 0036, 관리형 원본 name·ID 보존/언어별 표시명, Admin/Project owner revision 경계, Copy/Template6 보존, 손실 Export 차단, 관리자 수동 편집 및 새 i18n-master-data E2E 샤드7 추가.
- 본 종속 PR은 Phase C 전체 UI/실환경 검증 이전이므로 정식 v0.142.0 GHCR 게시나 #866 종료의 근거가 아니다. 정확 Source PR CI 미실행 상태로 NOT TESTED.

## [0.142.0] — Unreleased / Issue #866 i18n Phase A only (2026-11-05)

### Added (Phase A)

- 한국어·영어·베트남어를 선택하는 공통 헤더 UI, 브라우저 저장·SSR 한국어 fallback, 정적 core/shell 메시지 및 Gantt SVAR 2.7.3 Locale words 확장.
- 상단 Navigation·안전한 ARIA/Skip Link·기본 숫자/날짜 표시 언어 선택, 기존 알림 포털·Gantt 인스턴스/요일·ISO W##/데이터/권한 불변.
- 기존 한국어 UI E2E의 결정적 ko-KR browser locale과 신규 en-US/ko/en/vi 브라우저 전환·저장·Source/Plaintext Unit/Playwright 테스트.

### Pending

- **Phase B**: 기존 관리형 기준정보의 owner별 ko/en/vi 표시명 별도 저장·수동 수정/읽기·스키마/보안/호환/이관/검색/복제.
- **Phase C**: Project/Workspace/Issue/Dashboard/TaskEditor/관리자/Calendar/전 영역 3개 언어 및 5폭·SVAR native/SQLite/HTTP 완성 검증.
- 위 AC의 미구현을 인수 완료로 취급하지 않는다. `release_required=true` / **`release_authorized=false`**. 이전 `v0.141.1` 정식 태그/이미지는 그대로 보존하며 Phase A만으로 정식 GHCR 게시·Issue 종료 금지.
- 원본 혼합 [PR #870](https://github.com/planner77/masterGantt/pull/870)은 이미 병합된 #865 LLM/#869 Issue UI까지 포함하므로 현재 Main에 직접 병합하지 않는다. [Phase A 설계](docs/I18N_PHASE_A.md) / [#866 Work Packet](docs/exec-plans/active/ISSUE_866.md).

## [0.141.1] — Unreleased / Issue #865 · 실패 v0.141.0 릴리스 안전 복구 (2026-11-04)

### Fixed
- #874에서 검증·Main 병합한 Release Runner 독립 빌더 출처 검증 교정을 새 **불변 PATCH 후보 v0.141.1**에 적용합니다. 과거 v0.141.0의 태그·실패 Run·OCI 원본은 소급 변경하지 않습니다.
- 제품 기능, LLM API, DB/마이그레이션, 패키지 의존성·빌드 입력은 동일하며 `package.json` 및 `package-lock.json`의 정식 버전만 0.141.1로 맞춥니다.
- 새 PR/새 Main 성공 및 Main 빌더 영수증·OCI digest/attestation, Owner의 정확한 `v0.141.1` 승인 이후에만 Release 발행을 검토합니다. `release_authorized=false` 동안 태그/정식 GHCR 게시 및 Issue 종료를 금지합니다. 기존 #865·#874 First-parent 부채를 독립 검증합니다.
- 상세: [복구 설계·검증 계획](docs/ISSUE_865_RELEASE_RECOVERY.md) / [Issue #865 원장](docs/ISSUE_865_FAILURE_ANALYSIS.md).

## [0.141.0] — Unreleased / Issue #865 (2026-11-04)

### Added
- 선택형 서버 전용 사내 LLM 공통 모듈: 다중 OpenAI 호환 provider·각 provider 복수 model·명시적 모델 선택/기본 선택, 기본 OFF.
- 허용된 사설망 IP로만 연결하고 DNS 검증·redirect 거부·timeout/abort/요청 크기·동시 실행 한도·runtime token 분리 등 방어 경계와 mock 서버/음성 테스트를 추가.
- 배포 Compose의 명시적인 환경변수 전달과 [LLM 운영 가이드](docs/LLM_CONFIGURATION.md)를 추가. 공개 AI API·UI 또는 프로젝트 데이터 자동 전송 없음.

## [0.140.0] — Unreleased / Issue #869 (2026-11-04)

### Changed
- Project Issue 목록이 desktop에서 단일 수직 스크롤 소유자가 되도록 구조화하고, KPI/필터/페이지네이션과 표 sticky 헤더를 분리했습니다.
- Issue 등록/수정 폼의 제목 및 Issue 명을 고정하고, 날짜3열·사람/상태3열·신규 비밀번호2열·내용8행 및 작은 화면 대응을 반영했습니다. 저장 계약·일정/Gantt·권한/원본은 변경하지 않았습니다.

## [0.139.1] — Unreleased / Issue #867 환경설정 기반 Issue 기본 표시 (2026-11-03)

### Changed

- Project Issue 목록의 최초·초기화 기본 필터를 `PROJECT_ISSUE_DEFAULT_STATUS_FILTER`의 서버 런타임 값으로 결정한다. 허용값은 `all/open/registered/in_progress/completed`이고, 미설정·빈 값·오타는 `all`이다. 수동 필터 선택·전체 KPI·논리 삭제 제외 및 기존 API 기본값은 유지한다.
- Compose는 선택형 환경변수를 app에 전달하고, 동일 GHCR 이미지의 컨테이너 재생성으로 운영 설정을 바꿀 수 있다. 빌드 시 공개 상수 주입/DB 변경 없음.

### 검증·릴리스 경계

- [#867 Work Packet](docs/exec-plans/active/ISSUE_867.md)의 Unit/E2E/Compose 계약 및 미검증 범위를 따른다. PR Full CI 시작 전 로컬 Node/Playwright/Docker는 NOT TESTED, Required3/Trusted QA/Owner 수용은 별도 검증한다. `release_required=true`, `release_authorized=false`로 정식 게시하지 않는다.

## [0.139.0] — Unreleased / Issue #342 국가 Calendar Catalog (2026-10-31)

### Added

- 7개 국가×2026~2037 관리 슬롯과 builtin+SQLite override, 관리자 JSON/CSV Preview→원자적 Apply 및 metadata/date CRUD를 추가한다. 공식 검증된 US2027~2030·TH2027을 제공하고 미래 미확보 연도를 추정하지 않는다.
- VN2026의 공공부문 연초 교환휴무·보충근무와 문화의날 누락3행을 공식 공고에 따라 정정하고 출처 버전을 갱신한다. 기존 Project 일정 자동 갱신 없이 명시적 Calendar Preview/Save에서 최신 공식 원본을 반영한다. session/Origin/strong revision·Preview binding·출처 무효화와 동시 수정 복구를 적용한다.

### 검증·릴리스 경계

- [Work Packet](docs/exec-plans/active/ISSUE_342.md)과 [누적 실패 원장](docs/ISSUE_342_FAILURE_ANALYSIS.md)에 실제 로컬 검증을 기록한다. 최신 main에서 재구성한 새 PR Full CI 시작까지만 수행하며 Required3/Trusted/QA_FINAL·Manager ACCEPT는 NOT TESTED다. release_required=true/release_authorized=false.

## [0.138.5] — Unreleased / Issue #507 · #574 스크롤 장식 처리·통합 검증 (2026-10-31)

### Fixed

- Grid 세로 스크롤의 행 가상화가 변경되지 않은 Day/Week 날짜축을 반복 장식하지 않도록 observer의 반응 범위를 실제 날짜축 변경으로 제한한다. native 스크롤·단일 Gantt·헤더 접근성과 날짜/Calendar 갱신은 유지한다. 실제 수동 wheel/trackpad 체감·운영 증상 전체 해소는 별도 검증 대상이다.
- 기존 Marker-OFF 통합 테스트에 Milestone 변환 전 clipboard 채움/취소 보존/성공 후 제외, 검색 결과0 뒤 최신 명시 선택 우선, 일반 inline401의 readonly·원본 유지 회귀를 추가한다. 기존 HTTP·SQLite·Export·권한 assertion은 보존한다.

### 검증·릴리스 경계

- 후보 PATCH0.138.5, release_required=true/release_authorized=false. [분석·검증 계획](docs/exec-plans/active/ISSUE_507.md), [실패 원장](docs/ISSUE_507_FAILURE_ANALYSIS.md)에 실측·source별 로컬 결과·미검증을 구분한다. 이번 범위는 하나의 PR Full CI 시작까지이며 원격 Required3/Trusted QA·Owner·Manager 최종 수용은 NOT TESTED다.

## [0.138.4] — Unreleased / Issue #860 Milestone 변환 확인·관리 경로 (2026-10-30)

### Fixed

- Grid/Chart의 `Convert to → Milestone`에 이름·기간0·표시 영향 확인과 취소/초점 복원을 추가하고, 확정 성공 후 같은 ID의 Milestone 상세를 여는 명시적 Dashboard 동작을 제공한다. 클릭 전 자동 탭/날짜 이동은 없다. 기존 변환 권한·If-Match·canonical 재조회·legacy 표시 계약을 유지한다.
- 같은 ID의 실제 Core/Grid/Chart 표시·peer 재진입과 중복/실패·필터/동명 상세 회귀를 기존 테스트에서 보강한다. 원래 사용자 잔류는 baseline 실제 HTTP/SQLite fixture에서 재현되지 않아 원인/운영 해소를 단정하지 않는다. [#860 Work Packet](docs/exec-plans/active/ISSUE_860.md), [원장](docs/ISSUE_860_FAILURE_ANALYSIS.md)을 따른다.

### 검증·릴리스 경계

- 후보 PATCH0.138.4, release_required=true/release_authorized=false. 승인 범위는 PR Full CI 시작까지이며 Quality/E2E8/Docker·Trusted/Owner/Manager 최종 수용은 별도 NOT TESTED다. 병합·Main/GHCR·정식 게시·Issue 종료는 수행하지 않는다.

## [0.138.3] — Unreleased / Issue #857 · Issue #854 정식 GHCR 후속 릴리스 (2026-10-30)

### Release

- Issue #854의 공개 프로젝트 Issue 등록·Task Editor 관련 Task 자동 지정 기능은 기존 `main` Merge `3dd20ff3da5f3b3f8a6c337bdc61593c81c4daae`에 포함되어 있으며, 이번 Issue #857은 그 기능의 코드를 수정하지 않고 정식 GHCR 게시를 위한 새 패치 버전만 부여한다.
- 이전 annotated Git tag `v0.138.2`는 SHA `5ba0c275669a3521be120751ab260099df2c40aa`에 고정되어 있다. 이미 발행된 태그를 이동/재사용하지 않고 `0.138.3` 새 버전으로 릴리스한다.
- 원 Issue #854 Main CI [40957911031.1](https://github.com/planner77/masterGantt/actions/runs/40957911031)는 성공했고 verified OCI artifact `ci-oci-main-40957911031-1`이 보존되어 있으나, 해당 이미지는 `0.138.2` source/config이므로 새 SemVer `0.138.3` 정식 이미지로 변경 없이 승격하지 않는다.
- 새 버전의 PR/Main CI에서 원본 source/OCI 검사와 Docker smoke를 다시 실행하고, 통과한 새 Main 후보를 `release-image.yml`에서 immutable `v0.138.3` 및 GHCR `0.138.3`으로 승격한다. 해당 검증/게시 결과는 실행 완료 전까지 `NOT TESTED`이다.

### Validation / Gate

- `package.json` / `package-lock.json` version 정합성 및 Release SemVer 검증.
- PR Required Quality·Chromium8·Docker, Trusted QA/Owner, latest Main 병합, Main exact-SHA CI 및 GHCR digest smoke, 승인된 정식 Release workflow/digest 검증을 변경 없이 유지한다.
- Owner의 version-scoped 승인 근거: [#857 댓글](https://github.com/planner77/masterGantt/issues/857#issuecomment-6509116199). 원본 #854의 FINAL 및 과거 CI 실패 원장은 수정하지 않는다.

## [0.138.2] — Unreleased / Issue #852 Gantt 시작점 탐색 회귀 (2026-10-29)

### Fixed

- 일반 Grid 좌클릭 시 Task 시작점이 화면 내부 오른쪽에 있다는 이유로 이동하지 않던 동작을 교정한다. 기존 단일 Viewport Coordinator에서 시작점을 Chart 왼쪽에 배치하고, 이미 왼쪽 한 셀 이내인 경우 현재 위치를 유지한다. canonical null start·Context Menu·modifier/keyboard·Editor locate의 별도 의미와 서버 저장 계약을 보존한다.
- 기존 실제 Core Chromium 회귀에 Day/Week 반복 미래 날짜 확장과 선택 정렬·실제 bar geometry 검사를 추가한다. 확장 중 연속 wheel로 새 오른쪽 끝에 도달하면 후속 edge 검사가 유실되는 경합을 보완한다. 새 사용자 입력이 소유한 유효 stamp의 한 번의 edge 재평가만 수행하고 오래된 입력의 복원이나 무한 재시도는 하지 않는다. before/after·실패·비재현 및 미검증은 [#852 Work Packet](docs/exec-plans/active/ISSUE_852.md)과 [원장](docs/ISSUE_852_FAILURE_ANALYSIS.md)을 따른다.

### 검증·릴리스 경계

- 하위 호환 버그 수정 PATCH 후보다. PR Full Quality/E2E8/Docker·Trusted QA·Owner HIGH 위험 수용·Manager ACCEPT는 별도 NOT TESTED이며 이번 요청은 PR CI 시작에서 종료한다. `release_required=true`, `release_authorized=false`; Main/GHCR·tag/Release·Issue 종료는 수행하지 않는다.

## [0.138.1] — Unreleased / Issue #849 GHCR Release 출처 검증 보완 (2026-10-29)

### Fixed
- Main CI가 동명 `Docker smoke 구현` Job을 성공 1개와 PR 전용 건너뜀 1개로 기록할 때, Release가 출처 증명 `MAIN_PUBLISH_RUN_ATTEMPT_NOT_UNIQUE_OR_INCOMPLETE`을 잘못 반환하는 문제를 수정한다. Main Docker는 단일 SUCCESS 또는 정확 SUCCESS+SKIPPED 쌍만 허용한다.
- Required Quality/E2E/Docker 집계와 Main 이미지 게시 Job은 여전히 각각 **유일한 SUCCESS**를 요구한다. Docker 동명 중복 성공·실패·취소·미확인·누락, 복수 Main 성공 Run, digest/source 불일치 등은 계속 BLOCKED. 검증 테스트에 실패/음성 경계를 추가한다.

### Release 경계
- Annotated `v0.138.0` tag는 보존한다. Main CI #3399.1 SUCCESS/Release #207.1 정적·Chromium8 성공에도 정식 GHCR 승격 Job이 스킵돼 **미게시**다. 이 버전의 이전 승인으로 새 PATCH `v0.138.1`을 게시하지 않는다.
- 0.138.1은 교정 후보로서 새 PR Full/Trusted QA/Main/GHCR/Release/Finalizer의 정확한 검증·Owner 별도 게시 승인을 요구한다. CI 및 Release 게이트를 축소하지 않는다.

## [0.138.0] — Unreleased / Issue #849 Project Issue 상태 3단계 (2026-10-29)

### Added
- 프로젝트 Issue의 업무 상태를 등록/진행 중/완료로 관리한다. 등록 시 상태를 선택하고 수정 시 전환할 수 있으며, 완료일은 완료 상태에서만 유지된다.
- Issue 목록 기본 필터는 등록+진행 중이며 전체/각 상태 필터, 상태 열, 전체/완료/진행 중/등록 건수·비율 KPI를 제공한다. 전체 집계는 검색/페이지와 분리하고 논리 삭제 데이터를 제외한다.

### Compatibility / Migration
- SQLite forward-only migration 0034는 0032/0033 원장을 유지하고 기존 미완료→등록, 완료→완료로 무손실 이관한다. 기존 Issue 인증·논리 삭제, 레거시 completed/completed_on API 호환과 SQLite invariant guard를 보존한다.
- 변경 범위의 서버·SQLite·브라우저 테스트와 version-0034 migration 소비자 검증을 보강한다. **PR CI·Trusted QA/Main/GHCR/Release는 실제 원격 증거 전 NOT TESTED**; 정식 GHCR 출시는 별도 Owner 승인 필요.

## [0.137.0] — Unreleased / Issues #838–#840 Project Issue 모듈 (2026-10-28)

### Added

- 프로젝트 일정 옆 **Issue** 상위 탭에서 Task 관련 Issue를 독립 원장으로 등록·수정·조회한다. 제목, 서버 등록일, 등록자·담당자 직접입력/리소스 검색, 발생일, 완료 체크/완료일, HTTP(S) 링크 자동 생성 가능한 multiline 내용, 관련 Task 직접입력/검색을 지원한다.
- 프로젝트 전체 Issue 완료 건수/발생 건수/완료율 KPI, 제목·내용·사람·Task/완료여부 검색, 페이지당 10·20·50·100건의 안정 정렬 및 페이지네이션.
- 프로젝트 공개/비공개 조회 및 기존 편집 세션·strong If-Match·Origin 보안, 프로젝트 범위 FK와 Task/리소스 원본 삭제 시 사람/Task명 스냅샷 보존, SQLite migration 0032, API/도메인/브라우저·DB 테스트.

### Migration / Validation

- DB schema version 0032 (forward-only). 기존 Issue 데이터가 없는 새 기능이므로 기존 일정 데이터의 의미 변경은 없다. 사용 전 SQLite 백업/복구 계획을 유지한다.
- Full PR 8-shard E2E/Quality/Docker, Trusted QA, Owner Managed HIGH 수용, Main candidate and one formal GHCR v0.137.0 release required. **NOT VERIFIED** until exact CI and finalizer evidence.

## [0.136.0] — Unreleased / Issue #822 일정 세로 밀도 후보 (2026-10-27)

### Added

- 일정 Grid/Chart 본문의 Ctrl+휠로 행 높이·본문 글꼴·Task bar를 함께 조절한다. fine pointer는 기본34px 상한과 최소12px 글꼴을 사용하고 터치 가능한 coarse·혼합 환경은44px 조작 목표를 유지한다. 일반 휠·입력/모달·가로 날짜축·canonical 저장 계약을 보존하며 기존 단일 viewport coordinator로 기준 Task 위치와 새 projection 관측을 조정한다.
- 같은 Gantt의 Day/Week·scope/filter·fullscreen·대시보드 왕복에 밀도 상태를 유지한다. 기존 회귀를 확장하고 단계/delta·실제 geometry/입력·상태 보존 검증을 [#822 Work Packet](docs/exec-plans/active/ISSUE_822.md)에 기록한다. 새 MINOR 후보이며 정식 게시 승인이 없다. 원격 Full/Trusted/Owner·Main/GHCR/Release는 별도 NOT TESTED다.

## [0.135.6] — Unreleased / Issue #824 조회·기준정보 밀도 통합 개선 (2026-10-27)

- 공통 계층 조회5소비자의 검색 label/입력·section/body/tool 글꼴과 fine36/coarse44px를 통일하고 활성 조건·경로·기간·정확 원본과 Gantt 상태를 보존한다.
- Milestone 계층 조회와 전체 Gate·관리의 명명된 구획·hairline 경계를 제공하며 선택 작업/공수와 전체 상태의 모집단은 구분한다.
- Global Resource의 개인/그룹/구성원 검색·목록, 프로젝트 기준정보4관점의 원본 관리와 전역 물류 유형을 정돈한다. 관리40/coarse44px·편집dialog44px 및 shell/auth 예외를 구분한다.
- 장문 프로젝트 마스터 관계 표에 명시적인 열 예산과 표 소유 scroll을 적용하고 기존 품목의 fine14px/40px·원본/관계/권한 계약을 유지한다.
- #826→#827→#828→#829→#830을 순차 검증하고 통합 PR/main merge 한 건·동일 digest의 정식 승격1회를 사용한다. 실제 검증·최초 실패·미검증과 보호 AGENT 인간 QA/CI/Manager gate는 [Work Packet](docs/exec-plans/active/ISSUE_824.md)을 따른다.

## [0.135.5] — Unreleased / Issue #825 물류 대시보드 공간 정돈 후보 (2026-10-27)

- KPI·공정&WorkArea·설비·물류 시스템은 프로젝트 workspace의 가용 폭을 사용하고 중복 물류 구성 헤더를 줄인다. 기준정보의 원본 관리 도움말·조회 전용 안내와 Milestone의 기존 폭은 유지한다.
- KPI 기간·기준일·집계 범위·활성 조건·새로고침은 내용에 맞게 줄바꿈하는 compact 그룹으로 정돈하고 adaptive 카드·수치·단위·경고·원본 drill 의미를 보존한다. 동적 조회 typography/search는 후속 #826 범위다.
- 후보 PATCH이며 release_required=true/release_authorized=false. 실제 로컬/원격 검증과 미검증 범위는 [Work Packet](docs/exec-plans/active/ISSUE_825.md)에 기록한다. 이번 요청은 PR CI 시작까지이며 병합/정식 게시 완료가 아니다.

## [0.135.4] — Unreleased / Issue #819 리소스 분석 화면 교정 후보 (2026-10-27)

### Fixed

- 프로젝트 대시보드의 리소스 6개 분석 화면에서 반복 설명·기술ID 상시 노출과 버튼/라벨 크기·정렬·정보 구획의 UI/UX 회귀를 교정한다. fine36px·13px/20px와 coarse44px를 구분하고 기존 지표·필터·정확 원본 탐색·Plan/견적/Excel 계약을 유지한다. 지속적인 하위 화면 밀도/식별/정보 계층 상속과 회귀 검증 원칙을 DESIGN에 반영한다(#819).

## [0.135.3] — Unreleased / Issue #818 활성 진행률 핸들의 인접 Task 오대상 교정 후보 (2026-10-27)

- Project Gantt bar에 stacking 경계를 적용해 활성 Summary 진행률 marker가 다음 Task 중심의 실제 우클릭을 가로채던 결함을 교정한다. 진행률을 실제 drag하는 동안에만 소유 bar를 올려 숫자가 인접 bar에 가려지지 않도록 하고 mouseup 뒤 복귀한다. 기존 inactive visibility·native marker top80%/26px·progress/body/resize 분기·Summary60%/34·44px 행·날짜/정렬·canonical/권한은 보존한다.
- 기존 Summary E2E에 raw mouse·실제 Task ID/Editor target 회귀를 확장하고 직접/인접 검증과 중간 실패를 [#818 원장](docs/ISSUE_818_FAILURE_ANALYSIS.md)에 기록한다. 기존 [F816-006](docs/ISSUE_816_FAILURE_ANALYSIS.md) 실패는 역사적 증거로 유지한다.
- 로컬 직접34/추가 자동94 E2E 및 Unit3344(기존3skip)·build/type/lint가 통과했다. Pre-PR 총괄은 Next 생성 추적파일의 sourceStable=false로 BLOCKED이며 원장에 보존한다.
- `0.135.3`은 새 PATCH 후보이며 정식 릴리스 승인이 없다. 새 exact-head Full PR CI/Trusted/독립 인간 QA/Owner·main/GHCR/Release는 별도 NOT TESTED다. [Work Packet](docs/exec-plans/active/ISSUE_818.md).

## [0.135.2] — Unreleased / Issue #816 Gantt 세로 밀도 (2026-10-26)

- Project Gantt의 Grid+Chart 세로 cell은 공개 `cellHeight` 34px(fine pointer), 44px(coarse pointer / 선택 터치 목표)로 일원화한다. 일반 Task bar는 SVAR Core의 row 계산에 따라 축소되고 Summary의 기존 60% 시각 몸체·전체 hitbox/진행률·상태는 유지한다. 일반 체크박스 38px 최소 높이를 제거해 줄어든 34px 행과 겹치지 않는다.
- 터치 체크박스의 label pointer/mouse/click 전파를 Grid 포커스·행 선택에서 격리해 탭 도중 click 대상이 스크롤 영역으로 바뀌어 선택이 누락되던 오류를 수정했다. 원래 native label/input·Shift/Space·readonly 동작을 보존하고 label 여백/중앙의 1회 토글 회귀를 확장했다. 실제 재현·검증은 [#816 누적 원장](docs/ISSUE_816_FAILURE_ANALYSIS.md)에 기록한다.
- 투명한 native 진행률 marker가 다음 Task의 우클릭을 가로채던 오류를 수정했다. 비표시 marker를 hit-test에서 제외하고 기존 hover/진행률 drag 표시·26px native geometry는 유지한다. 활성 marker의 raw 우클릭 wrong-target는 [F816-006 미해결 PRODUCT/AC4 FAIL](docs/ISSUE_816_FAILURE_ANALYSIS.md)로 분리하며 해결·Owner 승인 전 완료로 판단하지 않는다.
- 기존 #375 Summary visual E2E와 #637 virtual Grid/Chart alignment E2E를 확장한다(390/768/1024/1440/1920, Day/Week, readonly/edit, Fullscreen, ±1px, 음성 Y 오차/회복). Coarse-pointer 44px 실제 tap/선택 무변경 검증을 같은 기존 suite에 추가한다. 날짜·폭·canonical 일정/API/DB/권한/Export/CI 8-shard 정책 불변.
- `0.135.2`는 새 PATCH **후보**이고 정식 GHCR/Release 승인은 없다. 역사적 #637 38px/31px는 최신 동일 Source 실측이 아님. 로컬 Node/Chromium/SQLite 선별 회귀와 Build는 원장에 기록했으며 실제 main before/after·실기기 및 원격 새 Head required/Trusted/Owner는 **NOT TESTED**. [Issue #816 Work Packet](docs/exec-plans/active/ISSUE_816.md).

## [0.135.1] — Unreleased / Issue #809 GHCR Release 품질 교정 후보 (2026-10-26)

- `v0.135.0` annotated tag(`12ce9a05c85ca52bd746107b54a817313668814a`)의 [GHCR Release #198.1](https://github.com/planner77/masterGantt/actions/runs/40245250839)은 #556 Schedule→Resource→원래 보기 버튼 focus 단언 실패로 quality gate가 차단됐다. Static+7/8 E2E 성공, 1/8 실패 및 후보 검증·promotion 미실행은 원장에 보존한다.
- 일정 원본 버튼 복귀를 두 RAF 가정 대신 panel 활성/return pending·disabled DOM 증거 및 정확 명령 selector 재조회로 보완한다. 최신 사용자 입력·모달 우선과 기존 선택/범위·readonly·Gantt를 유지하며, #556 기존 Chromium case에 220ms 비활성 지연 재현을 추가한다. assertion/timeout/retry/skip/Required/8-shard·release 권한 정책은 유지한다.
- `0.135.1`은 불변 실패 `v0.135.0`의 동일 Issue corrective PATCH **후보**로서 `release_required=true/release_authorized=false`이다. 새 버전의 정식 게시/종료는 별도 Owner 승인·새 PR/Main/Release 검증 전 미실행. [누적 실패 원장](docs/ISSUE_809_FAILURE_ANALYSIS.md) / [Work Packet](docs/exec-plans/active/ISSUE_809.md).

## [0.135.0] — Unreleased / Issue #809 Resource 차트

- 리소스 작업면에 기간 투입/Capacity·개인 과투입, 업무 집중, Milestone/실물 기여 차트와 같은 수치 데이터 표·정확 원본 탐색을 추가한다. 기존 WBS 조회에서 같은 snapshot의 #808 분석 모델을 제공하며 별도 공수 계산기/원장·PRO/차트 의존성을 만들지 않는다.
- 기존 현황·동적 탐색·Plan·견적/Excel과 단위·partial/null/0·분류 비가산·선택/Project 참고·전체 Milestone Gate·권한/복귀 계약을 보존한다. [Work Packet](docs/exec-plans/active/ISSUE_809.md)·[실패 원장](docs/ISSUE_809_FAILURE_ANALYSIS.md)에 구현 검증·미해결/실패와 PR CI 시작 경계를 기록한다. 정식 게시 미승인, 원격/Owner 승인 미완료다.

## [0.134.0] — Unreleased / Issue #808 분석 read model (2026-10-25)

### Added

- Resource 분석을 위한 typed read-only 모델을 추가하고 기존 WBS/공수/Plan 원장의 교차 선택·비가산 총계·정확 근거·기간별 지표와 snapshot/generation 검증 계약을 재사용합니다. 차트 UI는 별도 후속 범위입니다 (#808).
- 개인 Assignment 교집합 뒤 Task/완료 분모를 다시 계산하고, Resource/Group/Role pivot에서 개인 미배정 Task의 null 셀·정확 상세를 보존합니다. 별도 T0 진단과 공수/Capacity 원장은 유지합니다 (#808, PR #811).

## [0.133.4] — Unreleased / Issue #807 리소스 Workspace 통합

- 리소스의 기존 기본 현황·Milestone 교차·Resource Plan·견적/Excel과 동적 계층 탐색을 단일 작업면의 peer로 제공한다. 기본 펼침 적층과 중복 보기 제어를 줄이고 보고별 조건·범위·snapshot·정확 원본/일정 복귀를 보존한다.
- 호환되는 기간·기준일만 명시적으로 인계하며 검색/Group/개인·고급 조건·개인 조회 구성과 서버 집계는 유지한다. [Work Packet](docs/exec-plans/active/ISSUE_807.md)·[누적 실패 원장](docs/ISSUE_807_FAILURE_ANALYSIS.md)에 동일 fixture before/after·관련 검증·미검증과 리뷰/충돌을 기록한다. HIGH/OWNER_MANAGED, 정식 게시 미승인. PR CI 시작은 원격 PASS·병합·릴리스 완료가 아니다.

## [0.133.3] — Unreleased / Issue #553 Milestone 교환·내보내기 무손실 (2026-10-25)

- #552의 운영 WBS는 Summary/Task만 표시하고 상단 marker OFF를 유지한다. 기존 Export 대화상자에서 표시된 화면과 **원본 전체 canonical 일정 출력**이 다를 수 있음을 명시한다. JSON1.1 / Excel / SVG / PNG 기존 계약·권한·If-Match·Resource 보고 범위와 legacy mixed fail-closed는 변경하지 않는다.
- 옛 PR #562의 0.106.1 / marker ON stacked branch는 archive와 merge parent로 보존하고 최신 main(22144ce3844a)을 병합 부모로 정렬한다. 과거 viewport/inline 임시 교정과 ON 사용자 가이드는 이식하지 않는다. 고정 fixture·단위/HTTP+SQLite 재시작 테스트를 선별 이관, 기존 이미지 Export E2E에 안내 assertion을 추가한다.
- [전용 누적 실패 원장](docs/ISSUE_553_FAILURE_ANALYSIS.md) / [Work Packet](docs/exec-plans/active/ISSUE_553.md) / [사용 가이드](docs/MILESTONE_USER_GUIDE.md) / [추적표](docs/MILESTONE_TIMELINE_TRACEABILITY.md). HIGH / OWNER_MANAGED, 새 head Quality/E2E8/Docker/Trusted QA는 실행 결과 전 NOT TESTED, release_authorized=false. #574 marker-OFF 종합 수용은 별도이며 #573/#693 marker-ON은 선택 후속이다.

## [0.133.2] — Unreleased / Issue #799 대시보드 요약 지표

- 다섯 동적 대시보드의 공통 요약에서 label과 값·단위를 구분하고 숫자 비교와 긴 상태문 읽기를 정돈한다. KPI·Milestone 관리 카드/표·Resource Plan과 구성/필터된 작업/전체 Gate·개인 배정의 계산·범위·원본 drill은 유지한다.
- [6관점 인벤토리/실측](docs/ISSUE_799_DASHBOARD_METRICS.md)와 [Work Packet](docs/exec-plans/active/ISSUE_799.md)에 before/after·선택 검증·문서·독립 사전 검토 및 미검증 범위를 기록한다. PATCH 후보0.133.2, release_required=true/release_authorized=false; PR CI 시작 범위이며 최종 QA·병합·정식 게시 완료를 뜻하지 않는다.
- [#804 최초 Full #3267.1](https://github.com/planner77/masterGantt/actions/runs/40153151893)의 Quality·Chromium8/8·Docker PASS 후 [QA Trusted #913.1](https://github.com/planner77/masterGantt/actions/runs/40155011958)은 #506 병합에 따른 정확 Base/Test-Merge 변경으로 BLOCKED. 기존 PASS/FAIL은 각각 보존한다. #506 신규0.133.1과의 버전 경합을 피해 본 Issue는0.133.2로 상향하고 최신 main 통합 후 새 Head Full CI를 요청한다. 기존 화면/원본/CI 정책은 불변이며 최종 AGENT QA·Owner 수용·Release 승인은 별도다.

## [0.133.1] — Unreleased / Issue #506 Add Above·Below sibling 순서 회귀 (2026-10-25)

- PR #803 [두 번째 Full #3265.1](https://github.com/planner77/masterGantt/actions/runs/40150246833)의 TypeScript TS2322(E2E GET/POST 응답 혼용)와 historic U2 Core SHA pin 오류(Vitest 1 case)를 각각 union 타입과 과거 원본 source snapshot / 불변 provenance lookup으로 교정한다. 기존 U2 12개 capture, sha256 기대값, 현재 #506 제품 writer, Required Quality/E2E8/Docker는 유지. [원장](docs/ISSUE_506_FAILURE_ANALYSIS.md)에 최초부터 누적 보존하며 새 Head CI 결과는 아직 NOT TESTED.

- PR #803 [첫 Full #3264.1](https://github.com/planner77/masterGantt/actions/runs/40149276969)은 `ISSUE_AC` 메타데이터 구조로 사전 FAIL: Issue AC1~AC13과 Work Packet 정확 매핑/문서 형식을 보강했다. P1 리뷰의 SVAR `data-task-id` `:` 접두 미정규화로 인한 Chart E2E 오탐을 교정했다. 기존 실패 원본·미실행 Chromium8/Docker는 [#506 누적 원장](docs/ISSUE_506_FAILURE_ANALYSIS.md)에 별도 기록한다. 신규 PR CI 실제 실행 전 PASS로 판정하지 않는다.

- `Add > Task above`가 기존 형제 작업의 중간에서 잘못 표시될 수 있던 SVAR canonical add 순서를 교정한다. 삽입 지점의 **다음 sibling이 있으면 `add-task mode="before"/target=next` 우선**, 실제 tail인 경우에만 `after/previous`를 사용한다. 서버의 `anchorTaskId`, `placement`, parent, transaction 및 `siblingOrder`/revision 계약은 그대로 유지한다.
- root/nested/Workspace scope에서 앞/뒤 삽입, 첫/끝 경계, 서버 재조회·연속 siblingOrder, Grid/Chart 렌더 순서, 새로고침 및 Gantt/API instance 보존을 검증하는 Vitest·Playwright 회귀를 보강한다. 선택/접힘/scroll/scale 및 scope-root command guard는 변경하지 않는다.
- 신규 PATCH 후보 `0.133.1`: 기존 immutable annotated `v0.133.0`은 수정하지 않는다. [#506 Work Packet](docs/exec-plans/active/ISSUE_506.md)·Test Plan/UX 동기화. 새 PR CI/Trusted QA/Owner 정식 릴리스·GHCR/Finalizer는 **NOT TESTED / 미승인** 상태다.

## [Unreleased] — Issue #798 동적 대시보드 제어 영역

- Milestone·공정&WorkArea·설비·물류 시스템·리소스의 제목·현재 경로를 정돈하고 작업 검색·상태·기간을 빠른 toolbar에 배치한다. 표 이름 찾기·정렬·관점 조건·기존 조회 구성은 고급 영역에서 열며 적용 조건·범위와 초기화를 확인할 수 있다.
- 기존 KPI·구성/작업/전체 Gate·원본 편집·Plan/Excel의 계산과 권한을 유지한다. 5폭 실측·선택 회귀·문서 및 미검증은 [#798 Work Packet](docs/exec-plans/active/ISSUE_798.md)에 기록한다. 앱 버전 유지, PR CI 시작 범위이며 정식 릴리스·최종 QA 완료를 뜻하지 않는다.

## [0.133.0] — Unreleased / Issue #479 Project visibility (2026-10-25)

- Issue #479의 Project 공개/비공개 선택, 기존 데이터 migration0031의 public 기본값, Project별 session과 서버 read/SSR/Export 접근제어 및 UI/테스트 보강을 정식 릴리스 후보로 관리한다.
- Issue #792로 이미 존재하는 `v0.132.0` immutable annotated tag와 동일 버전의 재게시를 방지하기 위해 신규 MINOR `v0.133.0`으로 재기준화한다. API/DB/CI 정책/Playwright assertion 변경 없이 package/lock을 동기화한다.
- [PR #794 기존 Full #3254.1](https://github.com/planner77/masterGantt/actions/runs/40101140647)은 직전 Head `715190e6` Required3/E2E8/8/Automated QA SUCCESS. 신규 버전 커밋의 Full·기본 브랜치 Trusted QA·Owner HIGH 확인, Main exact SHA/임시 GHCR digest와 정식 Release/Finalizer는 실행 결과 확보 전 **NOT TESTED / PENDING**.
- [Issue #479 Owner version-scoped release authorization](https://github.com/planner77/masterGantt/issues/479#issuecomment-6390447238) `expected_version=0.133.0`. 과거 F-001~F-009 불변, 외부 DR·운영 DB/Windows Excel 실측 미검증과 실패 시 fail-closed 유지.

## [0.132.0] — Issue #792 Main CI 재발행 후보 (2026-10-24)

- [원본 PR #795](https://github.com/planner77/masterGantt/pull/795)은 Product·Unit/HTTP/Chromium8/Docker/Trusted QA PASS 후 `main`에 `4048245f8dc90c1f46dd1cc58948a17a4fb7338e`로 병합됐으나, 그 merge commit의 **여러 줄 메시지**가 신뢰된 `verify-ci-run-trace.py`의 한 줄 Merge 계약을 어겨 [Main CI #3249.1](https://github.com/planner77/masterGantt/actions/runs/40085439884)에서 경로 판정만 직접 FAIL했다. 원본 실패 SHA나 Gate 결과는 변경하지 않는다.
- 재발행 교정 PR은 **애플리케이션 버전/Lock/릴리스 문서와 원장만** 변경한다. 기존 v0.131.0 annotated 태그는 원래 부모 `b45885812301d14b9f673841e9944b27b2642323`를 가리키므로 절대 이동/재사용하지 않으며, `0.132.0`을 신규 후보로 선택한다. 다음 Merge는 `scripts/main_ci_run_name.py::merge_api_payload`의 한 줄 제목 + **빈 본문**을 사용해야 한다.
- Summary 기존 binding scope self↔subtree 안전 편집 구현·권한·원본 UUID/whole/subset+coverage·provenance·copy/template·WBS/Excel 코드 변경 없음. 운영 외부 consumer=0, 별도 복구호스트 off-host SQLite restore/restart, Windows Excel/DRM, 기존 member/coverage 일반 수정은 **NOT TESTED/미구현**이며 PR/Main/버전 후보만으로 인수 완료·정식 릴리스/Issue 종료 승인으로 간주하지 않는다.
- `release_required=true`이며 정식 GHCR 이미지 버전 `v0.132.0`의 별도 Owner 버전·위험 승인과 immutable exact Main Quality/E2E8/Docker, 임시 `ci-<SHA>` digest 검증, Release CI, Finalizer 증거가 필요하다. 완료 전 `release_authorized=false`.

## Issue #479 — PR #794 첫 CI 메타데이터 실패 및 P1 수정 (Unreleased 0.132.0)

- Full Run #3223.1은 canonical `Refs #479`/QA 선언 누락으로 시작 단계에서 중단되었으며 실제 기능 테스트는 SKIPPED; [실패 원장](docs/ISSUE_479_FAILURE_ANALYSIS.md) 보존.
- private Project의 percent-encoded 경로 우회를 fail-closed canonical decode로 막고, 인증된 Project의 JSON/Excel/SVG Export·Import·Task Assignment가 정상 동작하도록 **외부 인증 Snapshot / 내부 trusted Snapshot** 사용처를 분리했다. 테스트 보강, 새 exact-Head PR CI 전 판정은 NOT TESTED. 기존 인증/Owner/Release gate 불변.

## Issue #479 — 과거 0.132.0 릴리스 후보(0.133.0으로 상향)

- 공개/비공개 Project visibility, 기존 Project public migration0031, 생성·Template·Copy·설정 API/UI를 구현한다.
- 비공개 목록은 검색/표시에 남겨두되 인증된 해당 Project Edit Session 이전에 일정·조회/Export 및 SSR 상세 데이터를 제공하지 않는다. 새 readonly 비밀번호·RBAC/목록 숨김은 추가하지 않는다.
- Project List unlock/Copy, 직접 URL 잠금 화면, session 만료 시 민감 snapshot 폐기와 SQLite/check/authorization 단위 회귀를 보완한다.
- `release_required=true`, `release_authorized=false`; 정확 PR CI/Trusted QA/Owner/GHCR/Release는 별도 증거·승인 전 NOT TESTED.

## [0.131.0] — Unreleased / Issue #792 기존 원본 scope 한정 안전 편집

- #785 이후 남은 보존된 물류 관계는 신규 직접 작성과 혼합하거나 자동 이관하지 않는다. Task Editor의 기존 연결 출처에서 **Summary 소유 legacy 직접 binding 한 건**만 적용 범위(self↔subtree) 변경을 미리 보고 확인해 저장할 수 있게 한다. 기존 전체 구성·선택 구성/coverage·원본 UUID·출처·Task/Assignment·설비·System·WorkArea, WBS/Resource·Excel 및 Copy/Template 보존 원칙 불변.
- `GET/POST/PATCH .../tasks/{taskId}/legacy-binding-sources`: 원본 fingerprint, actual impact, preview token·Origin/If-Match/Session 검증, SQLite IMMEDIATE 단일 UPDATE+사후 graph 검증, Project revision+1/실패 rollback. 기존 Target writer 410 유지.
- 새 계약/보안/운영 dry-run 절차 및 재사용 SQLite/HTTP 회귀를 추가한다. 전체 archive member/coverage 수정·운영 DB 데이터 이관·외부 consumer0·offhost DR/브라우저 실측은 아직 지원/검증되지 않음. 현행 package 0.131.0 유지하고 후속 정식 릴리스 버전/Owner 게시 승인 대기. PR Full CI/Trusted·Manager ACCEPT·Main/GHCR/Finalizer 완료를 주장하지 않는다. [Issue Packet](docs/exec-plans/active/ISSUE_792.md).

## [0.131.0] — Unreleased / Issue #785

- 물류 실물·Task 직접 연결 중심으로 전환하고 Logistics Target의 보조 관리/편집·조회 축·KPI 진단·사용자 Excel 용어를 폐기한다. 구형 화면 링크/저장 설정은 공정/WorkArea로 정규화한다.
- 전용 공개 API는 기존 보안 검증을 유지한410으로 종료한다. resource/WBS는 기본v2 실물 DTO·직접+보존 관계 합집합 필터를 제공하고 명시v1 읽기는 deprecated다. Task 읽기 전용 기존 연결 출처와 실물 변경 영향 확인을 추가한다.
- DB graph/과거 migration·whole/subset coverage/상속은 원본 보존하며 자동 flatten/DROP하지 않는다. 지원 Copy/Template의 archive 원자 보존·잘못된 참조 전체 실패, JSON1.1 범위 불변, 실물/Task/Assignment 근거 Excel을 유지한다.
- 레거시 출처 자체의 안전 편집·운영 DB/외부 소비자 실측·파괴적 P3 정리는 미완료다. 이번 범위는 구현/문서 및 PR CI 시작까지이며 원격 Required3/Trusted/Owner HIGH 승인·main/GHCR/Release 완료가 아니다. release_required=true/release_authorized=false.

## [0.130.2] - 2026-10-23

### Changed

- 세 번째 PR CI #3196.1의 설정 모달 열기에서 조회 버튼의 긴 disabled 안내가 배경 툴바를 재배치해 Gantt가 27.5px 이동하는 UI 회귀를 교정합니다. 원래 짧은 inline 선택/범위 힌트는 고정하고 모달의 정확한 차단 사유는 title/ARIA로 유지하여 모달 오류·알림함·Gantt 기하/인스턴스 검증을 강화합니다. #556 F-003 원장에 이전 실패를 보존하며 추가 버전 상향 없이 0.130.2를 유지합니다.
- 두 번째 PR CI #3193.1의 `npm audit --omit=dev`가 탐지한 Zod4.6.2 High 취약점(GHSA-mrhx-c7xc-m3w5)에 대응해 운영 Zod4.6.7 및 exact lock SRI를 갱신합니다. 역사적 Gantt Core 캡처는 불변으로 두고 검증용 비교 복사본에만 승인된 차이를 적용합니다. #556 단일 실패 원장 F-002 및 새 Full PR 검증을 참조하며 앱 버전 0.130.2는 유지합니다.
- 일정의 기본 전체 범위에서 불필요한 탐색 행과 중복 제목·정상 안내를 줄이고, 선택 작업과 현재 Summary의 담당자·공수 조회를 검색·필터에 인접한 별도 명령으로 제공합니다. 기존 범위·포커스·readonly 조회와 Gantt toolbar/marker OFF를 유지합니다. (#556)

## [0.130.1] — Unreleased / Issue #750 E2E 안정화

- 첫 병합 [Main #3183.1](https://github.com/planner77/masterGantt/actions/runs/39910342165)의 #490 기존 Gantt 세로 스크롤 설정 38px→실제0 회귀를 확인했다. X 용량 19→903의 후행 레이아웃 변화를 진단하고 테스트 준비에서 native X 안정·두 RAF·Y scroll capacity를 검증한 다음 원래 Y=38·Settings 상태 보존 단언을 유지한다. 새 PATCH 버전 추가 없이 같은 #750 교정 PR에서 검증; 실패 Main 원본/Release 대기/정식 게시 미완료를 보존한다.

- #623 테스트를 WBS·Resource/Assignment·Target binding·조회 복귀 경계로 독립 실행하고, 기존 집계/Excel·6회 저장의 원시 ID/revision+6·5폭 geometry 검증을 보존한다. Resource 상세의 중복 진입을 줄이며 fixture/본문/정리 비용과 실패 단계를 기록한다.
- 공용 Milestone picker의 native scroll 반올림으로 마지막 항목이0.5px 잘리는 결함을 목록 내부의 동기ceil 보정으로 교정하고 package/lock을0.130.1로 동기화한다. fixture·CI/8-shard·timeout/retry·기존 가시성 허용오차는 유지한다. 테스트 분할 비용·누적 실패·AC 매핑과 미검증 원격 gate는 #750 Work Packet/실패 원장에서 구분한다. release_required=true/release_authorized=false이며 병합·태그·GHCR 승인은 별도다.

## [Unreleased] — Issue #737 통합 수용 (version 유지)

- Target0 실제 API/SQLite·KPI/5개 동적 관점·같은 개인 Excel·legacy3종 backup/restore/restart와 Chromium 기준정보/관점/일정 왕복을 잇는 수용 테스트를 추가한다. 제품 산식·UI·DB·권한·교환 형식은 변경하지 않고 `0.130.0`을 유지한다.
- 기존138개 E2E 배치를 보존해 신규 spec을8shard Shard6에 등록하고 기능 보존표·사용자/운영/검증 문서를 동기화한다. 로컬·원격·Owner·운영 환경 증거를 구분하며 이번 범위는 PR Full CI 시작까지다. release_required=false/release_authorized=false.

## [0.129.1] — 교정 PATCH / Issue #767 (2026-10-21)

- 과거 #736 Main #3071.1 실패에서 드러난 개인 exact Assignment 로딩 및 #530 Milestone→Resource→일정 LIFO focus 복귀를 원본 [PR #764](https://github.com/planner77/masterGantt/pull/764)의 교정 코드/회귀 테스트 그대로 새 Primary Issue #767에 승계한다. 기존 Main #765 및 #736 종료/퇴역 원장은 불변.
- exact edit에서는 후보 전체 GET을 생략하면서 `/edit-sessions/current`를 통해 권한/세션 만료를 fail-closed 확인한다. 일반 Editor 후보, 개인 투입률 100→80→70, 동료 Assignment 불변 및 401/412 초안 보존. Milestone UUID 기반 current·ready 화면 복귀 포커스 및 신규/기존 E2E 부정 회귀 유지.
- `package.json`과 `package-lock.json` 3곳을 `0.129.1`로 동기화한다. 선행 #764 Full [#3092.1](https://github.com/planner77/masterGantt/actions/runs/39602089760) 및 Trusted [#734.1](https://github.com/planner77/masterGantt/actions/runs/39607021968)은 **이전 Head**의 PASS로 보존; 신규 #767 Head의 Full PR CI + Trusted QA를 별도로 요구한다.
- Risk HIGH, OWNER_MANAGED, Required Quality/E2E6/Docker/Trusted 및 reviewer thread0, Owner 병합 승인/새 Main CI 불변. `release_required=true`, 정식 게시 사전 승인이 따로 확인되기 전 `release_authorized=false`; 기존 `v0.129.0` annotated tag/GHCR digest와 #765 FINAL은 절대 재발행·이동하지 않는다.

## [0.129.0] — Unreleased / Issue #734

- Issue #765 (Release-only cleanup): 정식 GHCR v0.129.0 Release #186의 기존 검증 SHA/Digest를 그대로 유지한다. 새 이미지/버전 태그나 재빌드는 없다.
- 과거 #732 0.127.0, #736 0.128.0은 인증된 GHCR/Git/GitHub Release 부재·Owner의 별도 폐기 승인·정확 PR/Main/버전 이력·branch lease가 충족될 때에만 RETIRED 기록으로 종료한다. 과거 실패 Main CI를 PASS 또는 역사적 FINAL로 전환하지 않는다.
- #765 코드는 동일 버전(0.129.0) 내부 trusted lifecycle 변경이다. #633 B2/CI Required3/Trusted QA 불변, 별도 PR/Main CI 검증 필수.
- PR #766 Full #3084.1의 Shard5 35분 실행 제한 취소(91 PASS, 잔여 미실행)로 E2E 파일 4개를 다른 Shard로 분산한다. 136개 파일 전체 단일 소속, 6 Shard/테스트·Timeout/Required/기존 0.129.0 Release 및 OCI Digest 불변. 신규 Head PR CI 검증 전 PASS 아님.
- PR #766 Full #3085.1 Vitest에서 Shard 재분배 후 고정 기대값이 이전 배치를 참조해 1개 실패(3159 PASS). 변경한 4개 스펙 배치를 Unit 기대값에 동기화하고 136개 E2E 유일 배치·6 Shards·Required CI·기존 v0.129.0 릴리스 Digest를 유지한다. 새 exact Head Full PR CI에서만 통합 PASS를 인정한다.

- 설비를 최상위로 두는 전용 대시보드에서 단독 요약·사용자 동적 축·유형 필터, 전체 WorkArea/Owner/명시 제어 원본 정보와 고유 Task/공수·Milestone full Gate를 제공한다.
- 기존 공통 원장·조회/정확 editor·일정 복귀를 재사용하고 같은 read snapshot의 설비 metadata·유형 이름과 서버 필터를 연결한다. 다중 경로를 합산하거나 Task 업무 연관을 실제 제어관계로 만들지 않는다.
- 지표/UX/API·매뉴얼/테스트·Work Packet을 동기화한다. HIGH/OWNER_MANAGED, release_required=true/release_authorized=false; 새 PR CI 시작은 원격 PASS·Owner 승인·병합/정식 릴리스가 아니다.

## [0.128.0] — Unreleased / Issue #736

- 교정 PR #764 Full CI #3076.1의 기존 #530 Milestone M1→Resource→일정→M1 LIFO focus 미복귀를 F736-004에 누적하였다. Milestone 원본 UUID/리소스 버튼을 다시 식별하고 현재 조회가 활성·준비되었을 때 취소 가능한 복귀 focus를 수행하며 기존 KPI·범위·원본·Gantt 검증을 유지한다. Codex P2의 정확 개인 Assignment 수정에 대한 편집 권한 재검증 누락은 기존 edit-sessions/current API로 fail-closed 보완한다. 신규 revoked-session 음성 검증을 추가하고 일반 Editor 후보 탐색·인증/Revision/401·412 유지, E2E6/timeout/Retry/Skip/Required 정책 및 version0.128.0은 변경하지 않는다. 원본 Full PR/코드 수정 Main 실패는 불변 이력으로 보존한다.

- 병합 Main CI #3071.1에서 기존 #621 정확 개인 Assignment 편집의 초기 투입률 입력을 5초 내 찾지 못한 실패를 M736-001에 기록했다. 실제 canonical 배정 조회가 성공해도 전체 후보 Resource 조회(Trace 약4초)를 추가로 기다리는 불필요한 의존을 exact edit에서만 제거하고, 기존 이름-first/공동담당 불변/401·412/초안보존/정확 수정 계약과 일반 편집 후보 검색을 유지한다. 원격 교정 PR CI/새 Main 검증 전 과거 Main 성공·GHCR 게시·Issue 종료로 승격하지 않는다.

- Full PR CI #3065.1의 Resource Plan report body 관측 경합을 F736-003에 누적하고, 테스트의 정확 Project/spec/filters/scope·즉시 body receipt·단계별 조건 완료로 보완한다. 과거 TS guard/M/M matcher와 원본 source·취소 shard·남은 미검증을 보존하며 기존 공수/Plan/Excel·권한·CI timeout/6Shard 정책은 변경하지 않는다.

- Target0에서도 개인 Resource 단독·공정/WorkArea/설비·System 형제 및 Milestone/공정 하위 구성을 조회한다. 등록/역할/개인 배정·비활성과 필터된 고유 작업/계획공수를 구분하고 같은 Assignment 범위·M/M null·비가산 원장을 보존한다.
- 기존 Resource 현황·Group/Role/등급·Milestone/Target 비교·Plan·일별 과투입·개발 견적·Excel은 범위가 명시된 기본 펼침 보조 영역으로 유지한다. 동적 선택은 정확 Assignment adapter로 기존 Plan의 같은 R·Calendar·Project 전체 부하 참고를 재사용한다.
- Resource root current/project Excel은 같은 WBS source/snapshot/spec/path·필터를 검증하고 기존 writer에 raw Task/Assignment 및 반복 비가산 경로 근거를 전달한다. 다른 root 미지원은 명시 거부하며 기존 개인 Plan/견적 출력을 차단하지 않는다.
- 관련 API/KPI·UX·교환·사용자 가이드/#720·테스트·실행 계획을 동기화한다. HIGH/OWNER_MANAGED, release_authorized=false. PR CI 시작은 전체 CI PASS·Trusted/Owner 승인·병합·정식 릴리스 완료가 아니다.

## [0.127.0] — Unreleased / Issue #732

- Milestone 전용 동적 관점에 root 단독과 수정 가능한 두 하위 축 예시, 선택 일반 Task/개인 Assignment 지표와 전체 Milestone Gate의 별도 요약을 추가한다. 기존 Milestone 추가·편집·소속·관계·검색/기간/상태·삭제 보호와 동일 원본/복귀를 보존한다.
- 생성 성공 후 정확 원본 Editor와 조건 밖 목록 접근 안내를 제공한다. 공통 read projection·기존 Gate/공수 계산기·marker OFF·Task당 단일 effective 소속 및 Gantt 상태 계약은 유지한다. Target/새 writer·DB migration을 만들지 않는다.
- 화면·지표·사용 절차·테스트·Work Packet을 동기화한다. HIGH/OWNER_MANAGED, release_required=true/release_authorized=false. PR CI 시작은 공식 회귀 PASS·Owner 승인·정식 릴리스 완료가 아니다.

## [0.126.0] — Unreleased / Issue #735

- PR CI #3055.1의 반응형 메뉴 단일 Test30초 초과를 실제 trace와 원형 재현으로 확인하고, 기존4폭16corner 및 모바일·짧은 화면·Clipboard·Summary 검증을 독립2Test로 재배분한다. 원래93개 단언·명령 순서·30초/retry·제품·CI gate를 보존하며 fixture1회 추가 비용을 기록한다.

- PR CI #3051.1/#3054.1의 Context Menu 원본 조회 연결 종료를 누적 기록하고, 테스트의 UI 후 canonical GET을 기존 브라우저 같은 출처 단일 조회·필수 관측 경로로 통일한다. 실제 TCP 근인은 UNKNOWN이며 제품·mutation·단언·retry·timeout·6-shard·버전은 유지한다.

- 물류 시스템 전용 대시보드에 시스템 단독·공정/WorkArea/설비/리소스 및 Milestone 교차 조회 예시와 속성 선택·구성/작업 KPI·진단을 추가한다. Target 생성 없이 단일 원본·고유 Task/Assignment 합집합을 사용한다.
- 공통 WBS spec의 system root에 직접/조율 모드와 정확 시스템 선택을 추가하고 report/detail/scope/snapshot에 결속한다. 명시 coordinates/controls와 같은 Task 업무 연관을 구별하며 기존 요청·KPI/Resource/Gate·저장 계약은 유지한다.
- 원본 editor·정확 일정/조회 복귀·readonly/dirty/stale/error·5폭 접근성과 관련 문서/사용 가이드·전용 및 인접 테스트를 보강한다. HIGH/OWNER_MANAGED, release_required=true/release_authorized=false; PR CI 시작은 공식 검증 성공·Owner 승인·병합·정식 릴리스 완료가 아니다.

## [0.125.0] — Unreleased / Issue #733

- Issue #733의 최초 병합 Main CI [#3050.1](https://github.com/planner77/masterGantt/actions/runs/39402320673)은 Chromium Shard4(168테스트) 35분 Job 제한으로 CANCELLED(162PASS/1SKIPPED/5미완료), E2E 집계 FAIL, Quality/Docker PASS, GHCR 후보 SKIPPED였다. 해당 불변 Run을 #733 원장 M733-001로 기록하고, 과거 #437 timing plan 누락 신규 파일 2개(#733 전용 공정 대시보드, #726 Task 물류)를 hash-assigned Shard4에서 Shard5/6으로 명시 이동한다. 예상 이동 테스트 본문 실행시간은 PR293.2초/Main271.4초로 실제 새 샤드 wall-clock은 미검증이다. 132개 전체 테스트 할당, 6-shard·worker1·timeout35min·기존 CI/GHCR 게이트, 제품/DB/API·버전 0.125.0 불변. 같은 이슈 corrective PR의 신규 Required3/Trusted/Owner 승인을 거쳐 정식 GHCR/Finalizer로 진행하며 이전 Main 결과를 PASS로 간주하지 않는다.

- PR #755 Full PR CI #3048.1의 Chromium Shard2에서 #373 하위 트리 딥링크/탭 간 최신화 통합 테스트 본문이 30초를 소진(약31.4초, Before Hooks 약15.2초는 별도)하였다. #733 F733-008 누적 실패 원장에 기록하고 원래 단일 Test를 A(딥링크·범위/권한), B(2회 편집·탭 간 최신 Revision), C(stale 초기 GET·newer revision·reload) 독립 3개로 분리하였다. 각 테스트 별도 Project·SQLite/BrowserContext, 기존 단언과 실제 PATCH/GET/권한·revision 유지. Fixture 3회 비용 비교 필요, 전역 Timeout/CI 정책/제품·0.125.0·승인 상태 불변. 새 Head 실실행 NOT TESTED.

- PR #755 Full #3047.1에서는 #725 실SQLite/HTTP setup의 Project GET이 이전200 네 번 후 Next Webpack 개발서버 `loadManifest`의 `Unexpected end of JSON input`으로 HTML500 반환하였다. #733 F733-007에 Trace/Run을 누적했고 Next16 upstream manifest race #97594와 분리 검토했다. #725 격리 두 테스트만 Turbopack+재시작 별도 NEXT_DIST_DIR·GET-only 공정 API 순차 prewarm으로 교정하며, 실패 HTML의 framework error class만 기록한다. 원본 HTTP200/PATCH/GET/SQLite/UI 단언과 CI gates, 제품/버전0.125.0/릴리스 승인 상태는 유지; 새 Head remote NOT TESTED.

- PR #755 Full CI #3044.1에서 장비 route GET405/PATCH200 JSON·Task GET/PUT200 통과 후 Project 원본 GET500(기대200)으로 E2E Shard3 실패하였다. 내부 500 MIME·code는 원본에 없어 근인은 UNKNOWN. #725 테스트만 서버 재시작 시 fresh NEXT_DIST_DIR를 opt-in하여 개발 컴파일 캐시 재사용을 배제해 보고, 실패 GET에는 status·MIME·safe errorCode만 기록한다(HTTP500 재시도/단언 완화 없음). 이력은 #733 F733-005 원장에 추가하며 코드/DB·CI 정책·버전0.125.0·정식 릴리스 권한 불변.

- PR #755 Full CI #3043.1에서 #725 실제 SQLite/HTTP 재시작 시 격리 Next 개발 서버의 설비 PATCH-only 동적 경로 준비 GET이 90초 동안 404(예상405)여서 E2E Shard3 실패(57PASS/1FAIL/50NOT RUN; Shard6 134PASS, 다른4 취소)했다. Next 내부 원인은 UNKNOWN; #725 격리 테스트만 공식 지원 Webpack dev opt-in하고 공통 fixture의 기본 Turbopack은 유지한다. 기존 GET405/Task GET200 JSON/PATCH200 JSON과 음성 오류 단언을 유지하며 준비 중 HTML404만 재검사하고 JSON404/기타 응답은 fail-closed, sanitized 진단 근거 추가. #733 단일 누적 실패 원장 F733-004에 #3035/#3038/#3042와 #3039 이전 PASS를 보존하며 CI/제품/버전0.125.0/정식 릴리스 승인 정책 변경 없음.

- PR #755의 main 정렬 후 Full PR CI #3042.1에서 #514 Gantt peer restore의 가상 시계 `clock.pauseAt(new Date())`가 이미 흐른 browser 시간보다 과거를 지정하여 E2E Shard6에 실패했다. 기존 #569 검증 패턴(샘플된 단일 시각보다 60초 전 설치 후 해당 시각 정지)을 #514 세 곳·인접 #529 한 곳에 적용하고 본래 native wheel·선택·RAF·원본 복귀 단언을 유지한다. 이전 #3039 성공과 #3042 실패는 #733 누적 원장에 서로 다른 Head/base로 보존하며 제품 로직/CI 게이트/버전/릴리스 승인 상태는 불변.

- 공정&WorkArea 전용 consumer로 공정 단독·선택 구역·설비/System 동급 분기·Milestone/리소스 교차 예시와 구성/작업 KPI를 제공한다. Target 생성 없이 기존 원장·정확 상세/editor·원래 보기 복귀를 재사용한다.
- 등록-only 하위 구성과 같은 snapshot의 공정/구역 catalog를 공통 API 소유자와 보완하고 다중 WorkArea 수량·Task/Assignment는 원본 합집합으로 유지한다. 새 계산기/DB/renderer·구성/WBS writer는 추가하지 않는다.
- 화면별 KPI·UX·테스트·매뉴얼을 동기화한다. HIGH/OWNER_MANAGED, qa_required=true, release_required=true, release_authorized=false. PR CI 시작은 공식 검증 PASS·Owner 승인·병합·정식 릴리스가 아니다.

## [0.124.1] — Unreleased / Issue #730 GHCR Release #182 후속 교정

- 후속 PR #756의 Full CI #3037.1에서 재시작 이후 Task 공정 연결 `GET`이 Next.js HTML404를 반환한 현상을 #730 누적 실패 원장에 추가했다. 과거 #731 M-002의 장비 `PATCH` HTML404와 같은 동적 경로 준비 결함이나, 설비 경로 준비와 Task 경로 준비가 독립적임을 구분한다.
- 격리 E2E 재시작 시 선택적인 두 번째 Task 경로 read-only readiness(기존 90초 한도 내 실제 200/JSON/context)와 엄격한 HTTP/MIME 응답 확인을 추가한다. 초기 Next HTML404만 제한적으로 재조회하고 JSON404/401/403/500, malformed response, 다른 origin은 차단한다. 원본 WorkArea/Target0·Task 공정 링크 저장·UI 설비 PATCH와 Gantt/readonly·키보드·5폭 검증 및 모든 기존 CI 게이트는 유지한다.


- `v0.124.0` Main #3034.1·Generic Finalizer #724.1 성공 후 Release #182 attempts 1·2의 Chromium Shard3 실패(#621 stale 비활성 focus, #623 5폭 30초 budget)를 단일 실패 원장에 보존한다. GHCR promotion·Resume·Issue 종료는 미완료.
- #621은 실제 조회 ready·button enabled/focused를 확인한 뒤 기존 native Tab/5폭/scroll/geometry를 판정하고, #623는 신규 SQLite/HTTP+tree/matrix 5폭 테스트만 45초 유한 timeout으로 보완. 실제 업무 writer·API·Gantt/Task·CI gate/Retry/Skip/Assertions 변경 없음.
- 버전 0.124.1은 새 Owner 고위험 수용·`expected_version=0.124.1` 승인 전 정식 릴리스 불가. 기존 v0.124.0 annotated tag/SHA와 실패 원본은 변경하지 않는다.

## [0.124.0] — Issue #730 / GHCR 공식 게시 미완료

- 동적 WBS 관점 composer와 공통 tree table·정확 drill 구현 PR #747 병합 성공. Main CI/Finalizer 성공에도 Release #182 E2E 2회 실패로 정식 GHCR 및 Issue FINAL은 미완료.

## [0.123.0] — Unreleased / Issue #731

- Main #3011.1의 두 E2E 실패를 보완한다. #623 golden/Excel·여섯 mutation 및 폭별 화면 검증을 독립 시나리오로 구성하고 workbook bytes1회·단계별 시간을 기록한다. Task Editor 저장 후 canonical 조회는 기존 실제 browser/no-store·오류 관측 경로로 일치시킨다. 정확 UUID·수치·원본/권한·revision 단언, 기존 timeout/retry/Required gate를 유지하며 소켓 내부 근인은 UNKNOWN으로 남긴다. 과거10 source CI와 새 로컬 최초 실패·재검증은 같은 #731 실패 원장에 누적한다.
- Main #3007.1은 다른 5 E2E Shard/Quality/Docker 통과 후 #725 설비 다중 WorkArea 재시작 E2E에서 **동일 동적 PATCH 경로의 HTTP200→HTML404**로 실패했다. 변경된 격리 E2E fixture는 서버 재시작 시 선택적 실제 동적 route를 읽기 전용 GET405로 준비 확인하고, 후속 실제 browser PATCH의 응답200/JSON 및 원래 WorkArea·Dialog 종료 수용 조건을 그대로 검증한다. 서버/제품 API/DB/권한·CI timeout/retry·버전은 유지, Next 내부 404 근인은 원격 재실행 전 UNKNOWN. GHCR 후보 미게시·정식 v0.123.0 미승인 상태 불변.


- PR #748 Full PR CI #3004.1은 Quality/E2E6/Docker를 모두 통과했으나 Codex P1 미해결 review 차단이 정당하게 발생했다. Main M-001 포커스 인계 후속 bounded rAF가 테이블 밖 검색창·KPI 복귀/Workspace 컨트롤의 새로운 유효 사용자 focus를 빼앗지 않도록 패널 범위 제한을 제거하고 직접 통제 E2E 2개를 보강한다. 원본 #3002 Main/GHCR 미게시와 정식 v0.123.0 release 미승인은 불변.

- 기존 KPI 네 카드·표·조건·품질/full Milestone Gate를 보존하고 직접·상속·Target 통합 원장을 전용 read consumer로 연결한다. 기존 API default는 유지한다.
- 등록 공정/WorkArea/설비 수량/System/참여 구성과 작업0·미연결·개인 미배정·공수 미설정·책임 누락의 정확 목록을 제공한다. 구성/작업/개인 Assignment 분모와 비가산 총계를 구별한다.
- 정확 Task/Assignment·기준정보·일정 이동 및 snapshot/focus 복귀, 기능 보존표·지표 사전·사용자 가이드와 관련 회귀를 보강한다.
- HIGH/OWNER_MANAGED, qa_required=true, release_required=true, release_authorized=false. 원격 CI·Trusted QA·Owner 승인·병합·정식 게시는 별도다.
- 최초 PR #746/Full PR CI #3000.1·Trusted QA 성공 뒤 병합 Main CI #3002.1에서 KPI→공정/WorkArea 원본 이동의 포커스 인계 E2E가 실패하였다. React 상위 화면 commit 전에 실행될 수 있는 단일 rAF focus 경로를 실제 가시 행 기준의 after-commit 한정 인계로 보완하며, 수동 키보드 focus 우선·진단/KPI 복귀를 유지한다. 정확한 초점 이벤트의 근본 경합 원인은 후속 교정 PR CI 결과 전 UNKNOWN. Main CI Quality/Docker PASS, Shard6 FAIL, GHCR 게시 SKIPPED·정식 릴리스 미승인 상태를 보존한다.

## [0.122.0] — Unreleased / Issue #729

- WBS 원장 기반 opt-in versioned 조회 API를 추가한다. 선택 root와 순차 하위 단계, 설비/System 형제 분기를 지원하며 기존 projectionOrder/API의 의미는 보존한다.
- Task 직접 공정0..N·미연결·등록-only root·미배정 작업을 보존한다. 상위 총계는 원시 Task/Assignment 합집합이며 경로별 viewRowKey와 실제 관계 provenance를 제공한다.
- 같은 SQLite read snapshot의 문맥·이름·다중 WorkArea·참여·Calendar를 fingerprint로 결속하고 정확 상세/drill·미지원 Excel의 명시 오류 경계를 제공한다. 동적 화면은 후속 이슈 범위다.
- HIGH/OWNER_MANAGED, qa_required=true, release_required=true, release_authorized=false. PR CI 시작은 원격 검증 성공·Owner ACCEPT·병합·정식 릴리스 완료가 아니다.

## [0.121.0] — Unreleased / Issue #726

- 공정이 없는 프로젝트에서 설비 추가 버튼이 선행 공정 등록 안내를 표시하도록 복원하고 생성 금지·읽기 전용·저장 중 보호는 유지한다.
- 기준정보 설비·물류 시스템의 기존 원본 CRUD를 재사용하며 유형 조회 상태·재시도·저장 비활성 이유와 System dirty/stale 보호를 보강했다.
- Task 물류 연결에서 직접 공정·WorkArea0..N 편집과 직접 설비/System 연결을 우선 제공하고 기존 Target whole/subset/coverage는 보조 호환 영역에 보존했다.
- 기존 canonical·권한·revision과 다중 WorkArea/공유 원본을 유지하고 사용자 가이드·문서·관련 수용 검증을 갱신했다. 원격 CI·Owner 최종 판정은 별도다.

## [0.120.1] — Unreleased / Issue #717

- Milestone·물류·Task/관계·리소스·기준정보·Import에서 이름을 주 식별자로 표시하고, 전체 코드/UUID는 요청 시 확인·복사한다. 코드/ID 검색·정확 동명 선택·공정 코드 자동생성/수정과 API/DB/Export·보안/revision·Gantt Core 계약을 보존한다.
- 공정 코드 선행 열을 제거하고 이름 최소220px 및 내부 표 스크롤을 확보한다. 공통 키보드/터치 disclosure·Clipboard 실패 수동 복사 대체 경로, 단위·5폭·실제 HTTP 회귀와 화면별 예외 인벤토리를 추가한다.
- PR CI 시작까지 진행하며 원격 Required 검사·Trusted QA·Owner 병합 승인·정식 릴리스는 별도다. release_required=true, release_authorized=false.
- CI #2954.1에서 Resource Plan 그룹 펼침 버튼과 닫힌 ID 복사 버튼을 구분하고, Milestone 비교표의 긴 이름·식별 정보 기본 행을 가로 compact 배치해 390px 행 높이/가시 행 밀도 기준을 복구하도록 보완한다. 44px 식별 정보 열기/원본 ID·코드 조회·복사 및 기존 5폭/서버/Gantt/Resource 검증 상한은 유지하며 새 Full CI 성공 여부는 별도 판정한다.
- PR CI #2968.1의 대시보드 상위 탭 selected-but-unfocused와 Milestone→공정 보기의 잘못된 자동 복원을 수정한다. active section 재선택은 현재 하위 화면을 유지하고 Tab 초점을 동기로 복원해 비활성 패널 숨김 중 focus 이탈을 방지한다. #725 WorkArea 공정·설비 문맥·migration0028과 기존 이름/ID 표시는 그대로 유지한다.

- PR CI #2976.1의 담당자 이름 조회를 이름 우선 계약에 맞추고, 조회 실패에서도 canonical 이름·원본 코드/ID를 안전하게 확인하도록 보완한다. 동명 대상 구분과 정확한 주 담당/삭제·저장 차단을 유지한다. 과거 18회 실행을 동일 Issue 실패 원장에 보존하고 main #727의 프로젝트 리소스 등록 기능을 통합한다.

- CI #2980.1은 Quality·Chromium E2E 6/6·Docker가 모두 성공했으나, 검사 중 main #728 병합으로 기존 base/test-merge 출처가 변경돼 QA Final이 BLOCKED되었다. 검증 게이트를 완화하지 않고 최신 main과 출처를 다시 정렬해 전체 PR CI를 재시작한다. 후보 버전 0.120.1은 정식 릴리스 승인·GHCR 게시가 아니다.

## [0.120.0] — Unreleased / Issue #728

- WBS Task 중심의 opt-in pure Domain 해석기·KPI 계약을 추가한다. 직접/조상/Target 출처와 고유 Task/Assignment를 보존하고 무배정 작업·등록-only 기준정보를 구분한다.
- 새 공정 축은 명시 Task 공정0..N만 사용하며 명시0과 구형null을 구분한다. 타 공정 다중 WorkArea·같은 Task 교차 조회·단계별 정확 범위·비가산 총계와 기존 Target/API 호환을 유지한다.
- 기존 Resource KPI/Plan·Milestone full Gate를 재사용하고 golden/metamorphic 테스트와 관련 입력·산식·문서를 동기화한다. UI·DB writer·신규 endpoint는 후속 #729/#730 범위다.
- HIGH/OWNER_MANAGED, qa_required=true, release_required=true, release_authorized=false. PR CI 시작은 원격 검증 성공·Owner ACCEPT·병합·정식 릴리스 완료가 아니다.

## [0.119.0] — Unreleased / Issue #727

- 기준정보 → 리소스에서 기존 전역 리소스를 프로젝트에 등록하고 미배정 참여자도 보존합니다.
- 등록·Task 배정·설비/시스템 책임 역할·비활성을 구분하고 사용 중 등록 해제와 전역 삭제를 보호합니다.
- Project Copy/Template는 기존 global ID를 재사용하며 등록만으로 Assignment·계획공수·Capacity를 생성하지 않습니다.
- 선행 #724의 일정/대시보드/기준정보 탐색을 재사용합니다. 정식 릴리스 미승인 후보이며 PR CI 성공·배포 완료를 뜻하지 않습니다.

## [0.118.0] — Unreleased / Issue #725

- 기준정보의 공정&WorkArea에서 Target 없이 공정·현장 공정 매핑과 공용 catalog를 관리한다. 공용 관리자와 프로젝트 편집 권한, 명시 갱신·사용 중 보호·기존 자유 공정 트리를 유지한다.
- 설비는 주 관리 공정과 별도로 서로 다른 공정의 WorkArea0..N개를 원자적으로 연결·해제한다. 원본 설비와 수량은 유지하며 기본 구역·숨은 Target을 만들지 않는다.
- Task/Summary 직접 공정0..N·선택 WorkArea API와 canonical typed 문맥을 제공하고 구형 미도입 null과 명시0을 구분한다. 구성 관계에서 Task 공정을 자동 유도하지 않으며 편집 UI와 새 KPI 해석은 후속 #726/#728/#729 범위다.
- migration0028·Project Copy·Template v4의 참조 보존과 미지원 일정 교환의 누락 차단, 관련 계약·사용자 가이드·검증 계획을 갱신한다. HIGH/OWNER_MANAGED, release_required=true/release_authorized=false. 원격 CI·Owner 승인·정식 릴리스는 별도 증거로 판정한다.

## [0.117.0] — Unreleased / Issue #724

- 프로젝트 상위 메뉴를 일정·대시보드·기준정보로 재배치한다. 여섯 분석/네 기준정보 메뉴에서 기존 KPI·Milestone 추가/관리·물류 통합 조회·Resource/Plan/Excel·동일 원본 편집을 재사용한다. Target은 관련 기준정보의 보조 호환 경로로 유지한다.
- 일정의 중복 전체 프로젝트 탭을 제거하고 전체 일정 보기·Summary 범위/닫기·deep link를 유지한다. 일반 탭/정확 drill 복귀는 scope/filter와 동일 Gantt·Day/Week·scroll·선택·marker OFF를 보존한다. 공통 편집기는 숨은 일정 panel 밖에서 제공하고 기존 권한·dirty/stale 복구를 유지한다.
- 공개 screenKey/subview/관점 adapter와 기존 탭·범위 E2E를 동기화하고 DESIGN·현재 화면·사용자 가이드를 갱신한다. 새 CRUD·집계 엔진·프로젝트 리소스 참여 원장·앱 내 매뉴얼 제품은 후속 범위다.
- HIGH/OWNER_MANAGED, release_required=true, release_authorized=false. PR CI 시작까지만 요청되었으며 원격 Required/Trusted·Owner ACCEPT·병합·릴리스는 실제 증거 전 NOT TESTED다.

## [0.116.1] — Unreleased / Issue #719

- Milestone·리소스·물류 구성·기준정보의 반복 설명을 인접 도움말로 이동하고 핵심 범위·단위·비가산·미저장 입력 경고는 직접 유지한다.
- 공통 도움말은 hover/focus·click/touch·Enter/Space·Escape와 초점 복귀를 지원하며 기본 닫힌 본문은 레이아웃 높이를 예약하지 않는다. 설비 등록의 공정 선행 조건은 지속 인라인 오류로 안내한다.
- 기존 집계·권한·revision·canonical/Gantt 상태 계약은 유지한다. 로컬 검증·실제 5폭 비교·문서 영향은 [Work Packet](docs/exec-plans/active/ISSUE_719.md)에 구분한다. PR CI 시작은 원격 PASS/Owner 병합·정식 릴리스 승인이 아니다.
- release_required=true, release_authorized=false; 정식 GHCR/tag/운영 배포는 이번 요청 범위 밖이다.

## [0.116.0] — Unreleased / Issue #624
- CI #2893.1의 기존 #456 scoped Week X62/expected120 실패는 새 Gantt writer 수정 대신 현재 Core/native 축 용량·3-frame readiness를 확인하고 필요할 때 실제 wheel로 확장하는 fixture 준비 절차를 추가한다. 이전 #2875~#2887 실패 전체 비교 및 #552 marker-OFF main 변경 보존. 새 전체 PR CI 전 기능/회귀 PASS 미판정.

- CI #2879.1에서 발견한 390px 통합 조회 Grid min-content document overflow(704px)를 앱 소유 Grid의 `minmax(0,1fr)`로 제한하고, 의도된 표 내부 scroll 및 기존 엄격한 E2E 단언을 유지한다. 후속 원격 성공은 새 Head CI 전 NOT TESTED이며 #704 전체 이력 실패 원장을 함께 보존한다.
- 공정·선택적 WorkArea·Target, 설비 종류→인스턴스, 시스템 종류→인스턴스, Target→Resource를 동일 Resource Target 보고서와 정확 Task/Assignment 상세로 교차 조회하는 물류 「통합 조회」 탭을 추가한다.
- 등록된 고유 설비 수량과 선택된 T0 Task 대상 coverage, 기간가중 Task 진척, M/D·M/M·Milestone 전체 Stage Gate를 구분한다. 공유 AMR fleet/MCS·중복 Target의 표시 소계를 원본 합계로 더하지 않으며 조회로 DB/WBS를 수정하지 않는다.
- 읽기전용·stale·dirty/권한, 390~1920px 표 내부 overflow/keyboard/focus·조회 후 복귀 경로를 기존 Resource/Target 모델로 재사용한다. 신규 전용 Unit/Chromium과 [#624 Work Packet](docs/exec-plans/active/ISSUE_624.md) 동기화. 정확 Head CI 전 NOT TESTED.
- 위험 HIGH/OWNER_MANAGED, release_required=true, release_authorized=false; PR CI만으로 정식 릴리스/병합 허가가 되지 않는다.

## [0.115.0] — Issue #712 병합 후 PR 증거·Lifecycle 검증 교정 (변경안, 2026-10-18)

- #552 PR #561의 Full CI #2892.1 PASS와 병합 후 metadata-only #2898.1 FAIL을 구분한다. test-merge와 실제 merge의 두 부모·동일 Git Tree로 원본 artifact를 검증하며 불명 출처·다른 부모/Tree·재실행 실패를 차단한다. Lifecycle의 Check Run ID 최신값 오류를 수정해 신뢰된 Full Run ID/Attempt/세 Required Job 및 정확 PR 귀속으로 판정한다.
- 병합 후 edited는 비권위 감사로, 이미 검증된 Full CI를 중복 실패로 덮지 않으며 최신 진짜 Full FAIL/PENDING은 계속 BLOCKED. 작업 원장 `docs/exec-plans/active/ISSUE_712.md`, 신규 Python 원본/공격 fixture를 CI policy에 추가. Main CI/GHCR/Owner 승인/Finalizer 보호 계약 불변.
- 제품 화면/API/DB/배포 아티팩트와 application `0.115.0` 버전 불변. #712 자체는 `release_required=false`, `release_authorized=false`; 새로운 정확 Head의 PR CI/Trusted QA/Owner 검토, 후속 Main CI 및 #552 정식 릴리스 복구는 각각 별도 절차. 새 PR CI 실제 결과는 실행 전 **NOT TESTED**.

## [0.115.0] — Issue #552 marker-OFF WBS 기준선 (후보, 2026-10-16)

- #2888 PR CI의 #456 metadata/active search E2E는 U3/Core/Viewport 정상 SETTLED에도 구형 테스트가 canonical Task31개(M1 포함)를 `visibleIds`에 기대해 실패했다. #2863 Canonical84/Visible83과 같은 TEST_CONTRACT 패턴. `task-editor-form-density.spec.ts`의 #456/#570 두 소비자에 canonical31·Marker OFF WBS30 분리 및 native Core/DOM/receipt M 부재 음성 검증을 추가하고 기존 120px/변경 필터/메타데이터·권한/동일 instance는 유지. [누적 실패 분석 §9](docs/ISSUE_552_FAILURE_ANALYSIS.md)·[보조 JSON](docs/evidence/issue-552/ci-cumulative-20261017.json) 원본33Run 및 선택11Run/13실패·12파일/과거 INCOMPLETE 보존. 제품/CI/timeout/retries/skip/버전 변경 없고, 새 후보 로컬/원격 최종 PASS는 실행 전 NOT TESTED.

- PR CI #2886에서 #2878의 Resource→Schedule 복귀와 동일하게 U3 이전 성공 receipt Task6와 실제 DOM Task6+Milestone2가 어긋나 최신 rows·Peer return이 TIMED_OUT하는 상태를 실제 Trace로 확인했다. 숨김→표시 시 Marker OFF 필터가 재적용되지 않는 제품 `project-gantt.tsx` Effect의 visibility dependency 누락을 보완하고, mock/실제 HTTP·SQLite Resource 복귀에서 native Milestone0·canonical 보존/strict Core·DOM을 다시 검증한다. 기존 상태 영수증/실제 관측을 혼동하지 않도록 공통 readiness 진단에 Core visible IDs만 추가했다. [Issue별 누적 실패 §8](docs/ISSUE_552_FAILURE_ANALYSIS.md) 및 JSON 보존(32Run metadata, 선택 최근10Run/11파일, 과거 이력 INCOMPLETE), local 실행 NOT TESTED. 제품/서버 API/DB/CI Gate/버전/timeout/retry/skip/릴리스 승인 불변.

- #2885 PR CI의 #464 실제 HTTP·SQLite E2E는 초기 일반 Task native 행 DOM 부재를 Milestone 유형으로 오분류해 Dashboard UUID 검색0건으로 FAIL했다. 실제 Playwright trace가 후속 정상 Task 행과 Milestone 목록을 증명한다. Spec-local Editor 테스트 라우팅을 canonical `task.type` 기준으로 변경, 일반 Task는 native row를 기다리고 Milestone은 기존 Dashboard 경로를 유지한다. [단일 누적 실패 문서](docs/ISSUE_552_FAILURE_ANALYSIS.md)·JSON에 31Run 메타데이터/최근9Run/11선정파일/이전 이력 INCOMPLETE를 기록. 제품·API·CI Gate·timeout/retry/skip·릴리스 후보 버전 유지, 새 source 로컬/원격 테스트 실행 전 NOT TESTED.

- CI #2878의 #530 Resource KPI·Excel 이후 Gantt 복귀 시 최신 semantic/viewport 정착 전 wheel을 입력한 위험을 분석했다. 공통 read-only 준비 검사를 입력 전에 추가하고 실패하면 실제 Core/native/영수증을 보존한다. 90RAF/8연속 strict equality·원장·Instance/Selection·timeout/retry/skip/CI·릴리스 정책은 유지. [연속 실패 분석 문서](docs/ISSUE_552_FAILURE_ANALYSIS.md)와 8Run/10파일 누적 원장 갱신, 새 코드 실행은 NOT TESTED.

- CI #2866.1의 삭제된 Milestone Lane64px 기대를 marker OFF의 실제 native Gantt bounds·marker0·무예약 공간 검사로 교체하고, 알림 E2E의 합성 Root 오류를 Milestone parent 오류와 분리한다. #2844~#2866 누적 실패 7Run/9파일을 취소 Job 내 실제 실패까지 원장화하며 Pre-PR UNKNOWN6의 직접·인접·음성 매핑/실제 regression test를 추가한다. 기존 sourceStable 차단은 완화하지 않는다. 새로운 local diagnose/전체 Chromium/Trusted QA·Owner 확인은 실행 전 NOT TESTED; 릴리스/버전/CI 실패 중단 정책은 유지한다.

- PR CI #2864의 GET500 주입 전 초기화 지연을 분석하고 DCL navigation과 최초 정상 GET/실제 Gantt DOM·메뉴 준비를 분리한다. held asset·초기GET gate의 통제반례를 추가한다. 원본 실패·자연 비재현·임시 계측/통제 지연·최종 source를 구별하며 복구 단언·30초·무재시도·CI 정책은 유지한다.

- PR CI #2863의 #637 canonical 전체84와 native 표시83 구분 및 Grid 가상행/고의 Y오차 복원 기대를 새 WBS 정책에 맞춘다. #551의 제거된 Task 빠른보기는 실제 고급 Task type 필터로 전환하고 전체 Milestone61/viewport marker2·무쓰기 검증을 보존한다. 관련 E2E119개 구형 표시 패턴을 정적 조사·분류했으며 제품·timeout/CI 정책/버전은 변경하지 않는다.

- PR CI #2862 클릭 전후 리사이즈의 구 좌표 재히트 검증과 Day/Week 전환·날짜축 확장의 미정착 요청 경계를 E2E에서 분리 보완한다. 원래 pointerup 편집 결과, scale별 receipt, 3회 End 증가·RANGE SETTLED, 기존 무mutation/CI 계약을 유지하며 제품 동작·버전 변경 없음.

- PR CI #2861의 #550 empty/Milestone-only 기존 E2E가 제거된 native M Grid 행을 기대한 실패를 교정한다. 기본 WBS는 M row/bar0·marker OFF, 명시 legacy는 native1을 검증하며 날짜축 자동 M reveal 전제만 분리한다. 기존 Dashboard·canonical/권한·관계/소속·Day/Week/scroll·mutation0 단언과 원본 #2859/2861 실패 이력은 유지한다.

- PR CI #2859의 저장 확인 GET 연결 종료를 분석하고 #623 테스트의 불필요한 hook 서버 기동을 제거한다. UI 후 확인은 기존 브라우저 전송 helper를 재사용하며 실제 저장·권한·revision·교환 단언과 무재시도 정책을 유지한다. 원본 실패·로컬 비재현·보완 검증은 별도 원장에 보존한다.

- 일정 native Grid/Chart의 표시를 Summary/Task로 분리하며 Milestone row/bar와 숨은 Milestone endpoint 선을 제외한다. 전체 canonical ID/Link/Membership·Summary 파생·Ready/Completed·Resource/Target/Copy/Export 원장은 보존한다.
- 기존 기본 ON 표시 토글·임시 marker 날짜 탐색을 운영 경로에서 제거한다. 상단 lane/marker/guide OFF와 marker-only 부작용0을 유지하고 날짜 확인은 기존 Dashboard 상세/정확 소속 Task 안내로 전환한다. #551 기술 capability는 보존하며 #693 marker ON은 별도 선택 후속이다.
- 최신 main #667의 공통 동기화 authority를 재사용하고 과거 #552 중복 observer/resize/restore와 main 충돌을 정리한다. 명시 legacy WBS 비상 복구는 독립 빌드 설정이며 재빌드/재배포·별도 검증이 필요하다.
- 이번 요청은 구현·문서·리뷰/충돌 해결 및 PR CI 시작까지다. 후보 버전은 릴리스 승인이나 원격 회귀 PASS가 아니며 release_authorized=false, 최종 QA/Owner ACCEPT는 NOT TESTED다. 이전 실패 run과 구현 이력은 유지한다.

## [0.114.1] — Unreleased / Issue #667

- CI #2840의 신규 Unit을 기존 Core exact/native ±1px 수용 계약에 맞는 경계 검증으로 교정한다. FILTER_RETURN의 두 번째 준비 중 취소·추가 축소에서 1회 상한과 쓰기0을 검증하고 원본·로컬·환경중단·새 CI를 별도 원장에 기록한다.
- CI #2835의 검색 전 Week 정착과 목표120px 용량 부족을 구분하고, 정상 입력 준비의 현재 문맥·최신 관측·현재 작업·Core/native 수용 범위를 읽기 전용 공통 계약으로 검증한다. 공유 분석의 제안과 소비자 감사·통제 반례·실제 검증 출처는 별도 실패 원장에 보존한다.
- CI #2833의 metadata 검증이 기존 Week 축 확장·첫 검색 전달·수평 용량 준비를 확인한 뒤 최초120px 입력을 한 번만 수행하도록 fixture 순서를 보완한다. 초기47px browser clamp와 metadata저장후 복원을 구분하고 원본/진단/보완중 오류·최종 검증을 별도 실패 원장에 보존한다.

- CI #2831의 768px Week geometry 검증이 현재 scale의 semantic/delivery와 실제 날짜축 준비를 확인한 뒤 최초 reveal을 요청하도록 fixture를 보완한다. 이전 receipt에 등록된 명령 중 새 semantic이 도착하는 통제 경합·비재현·원격 미계측 경계를 실패 원장에 보존한다.

- CI #2829의 Task hover 검증이 후행 날짜축/native scroll 정착을 확인한 뒤 첫 hover를 수행하도록 fixture를 보완하고 실제 scroll/focus/이탈 닫힘 계약을 검증한다. 원격/로컬 assertion 차이와 계측·검증 근거를 별도 실패 원장에 누적한다.

- CI #2827 확대 진단에서 확인한 Day→Week native clamp의 사용자 이동 오분류를 Core/native 양쪽 등록 좌표 비교로 교정한다. 실제 입력 우선권·단일 writer·기존 좌표/CI gate는 유지한다.
- CI #2827의 ISO Header 검증이 가상화된 focused 셀의 새 focus 진입을 확인하도록 fixture를 보완하고 Escape 닫힘·포커스 유지를 검증한다. 실패 원인/재현/교정과 재개 인덱스를 별도 누적 원장에 보존한다.

- CI #2825의 Milestone 화면 왕복 검증에서 독립 세로 입력의 Core/native 반영 뒤 가로 입력을 주입하도록 fixture 순서를 교정한다. 기존 정확 좌표·실제 wheel 우선권·필터/layout 보존과 CI gate는 유지한다.

- CI #2820의 Grid/Chart 정렬 음성 테스트를 실패 관측·성공 영수증 분리 계약에 맞게 교정한다. 실제27.5px 불일치·현재Core/DOM IDs·복구 정렬과 mutation0 검증은 유지한다.

- CI #2819의 U5 최종 저장 확인 GET 연결 종료를 분석하고 관련 UI후 확인11곳의 browser 전송·안전 진단 helper를 공유한다. 실제 저장 DTO·권한/복구·무재시도 검증은 유지한다.

- CI #2818에서 재발한 동일 revision 관측 timeout을 실제 지연 RAF로 재현하고, U3 관측만 기존1500ms 예산 내 실제 RAF를 기다리도록 viewport50ms tick과 분리한다. 기존 Core/viewport·권한·검증 gate는 유지한다.

- CI #2817 후속으로 선택·레이아웃 관측 요청을 최신 데이터 처리 뒤에 모아 전달하고, 새 관측이 전달되지 않을 때 단계별 개발 진단을 남긴다. 같은 revision 재조회 검증과 실패 원장을 유지한다.

- 종합 회귀에서 발견한 다중 Copy/Paste 뒤 가로 위치 초기화를 보완하고, 원래 사용자 의도와 검증된 저장 결과에 한정해 기존 Coordinator가 복원하도록 한다.
- CI #2811~#2814 실패를 종합 기록하고 Dashboard UI 확인의 browser 전송·안전한 격리 진단·취소 응답 완료 검증·공휴일을 고려한 첫 Milestone 테스트 입력·새 검색 영수증 확인을 보완한다. 기존 제품 단언·CI gate는 유지한다.
- CI #2813의 개발용 Grid reveal 관측이 생략된 설정 날짜 대신 실제 계산된 날짜축 원점을 읽도록 교정하고 기존 탐색 회귀를 유지한다.

- CI #2812의 빈 프로젝트→과거 첫 Milestone 날짜축 역전을 Core 계산 left bound로 교정한다. 반복 삭제 stale/조회 실패 회귀는 UNKNOWN 보호를 유지하고 명시적 최신 조회 뒤 계속하도록 갱신한다.

- PR CI #2811의 화면 복귀 영수증 취소를 fresh visible 관측 대기로 교정하고, cross-tab/실패복구 GET 경합의 재잠금과 pending 조회 중 UNKNOWN 잠금 누락을 보완한다. 원본 실패·실제 두 탭 회귀는 Work Packet에 보존한다.

- main 제품의 actual-Core 정합/실패 복구·의미 관측·날짜축 transaction을 U2/U3/U4 공통 모듈에 연결한다. 서버 확인 없는 snapshot 재생·remount 복구 대신 unknown 저장 결과의 충돌 쓰기 차단과 명시적 최신 조회를 제공한다.
- 실제 HTTP/SQLite의 commit 성공·미성공/응답500·연결단절·GET실패·추가 저장0/후속 저장 및 native Milestone 보존 회귀를 추가한다. 기존 Required CI·보안·API/DB·marker 미활성 정책은 유지한다.
- PATCH version은 정식 release 승인이나 전체 QA PASS가 아니다. 실제 source·검증·한계는 [Work Packet](docs/exec-plans/active/ISSUE_667.md)을 따른다.

- Resource 복귀에서 retained 날짜축과 Core/native 수용 범위를 함께 준비해 유효한 원래 좌표가1px 제한되는 경계를 보완한다.

## Unreleased — Issue #622 CLOSED 상태의 누락 FINAL·branch cleanup 복구

- 이미 성공한 v0.114.0/PR #686 릴리스와 후속 #665/#666 FINAL을 보존하면서, #622 Owner 선행 CLOSED 때문에 건너뛴 3개 merged PR 브랜치와 FINAL을 엄격한 Owner comment/main SHA/실제 Release·CI/GHCR 검증 후 복구할 수 있도록 Generic Finalizer 내 제한 Job 및 테스트를 추가한다.
- SHA-leased GitHub branch 삭제 후 REST 일시 200은 제한된 동일 SHA 재조회에서 404로 수렴할 때만 성공 처리하며 지속200/새 tip은 차단한다.
- 새 제품 기능·version/lockfile·정식 SemVer/GHCR 재게시 없이 보호된 CI 정책과 문서를 동기화한다.

## Unreleased — Issue #622 Generic Release Completion Finalizer Resume #35 교정

- v0.114.0 태그가 동일 Issue #622의 성공한 교정 PR #686 SHA를 가리키는데 원본 실패 PR #684의 SHA와 먼저 비교해 중단한 Finalizer 버그를 수정한다. 제한된 failed-Main/동일 Issue·버전·first-parent/non-docs 정합을 먼저 검증한 경우에만 원본 상태를 superseded로 취급하며, 교정 tag/release-image/digest·Owner 승인과 외부 SHA의 fail-closed는 유지한다.
- 기존 v0.114.0 annotated tag/GHCR promotion·Main/Release 원본 실패 이력은 불변. CI/Required checks/package/lockfile/application 버전 및 제품 동작 변경 없음. 실제 #35 재실행/FINAL/cleanup/close는 원격 증거 후 별도 확인.

## Unreleased — Issue #664

- U1 공개 포트를 소비하는 opt-in actual-Core conformance와 canonical recovery 모듈을 추가했다. same revision의 order/date/temporary/link drift, 확정 거부·불명확 결과와 stale/API/pending 무효화를 구별한다.
- 전용 Unit 및 설치 React Gantt2.7.3/store2.7.2 합성 browser fixture·U5 handoff/검증 경계를 추가했다. 기존 제품 sync/wiring·package/version·DB/API·CI·viewport writer는 변경하지 않는다.
- 모듈 로컬 검증과 #552 제품 HTTP/SQLite·Bar/viewport 통합·원격 CI·최종 Owner 수용은 구별한다. [Work Packet](docs/exec-plans/active/ISSUE_664.md).

## [Unreleased] — Issue #665 의미 기반 Projection 관측 (2026-10-15)

- U1 공통 읽기/검증 포트 기반의 opt-in U3 facade로 관측 attempt와 semantic completion을 분리한다. 실제 Core/행·문맥·원래 사용자 lease가 유효한 반복 관측만 완료 의미를 재사용하고 drift·invalid proof·source 변경은 거부한다.
- data receipt는 수평 viewport 완료를 기다리지 않으며 유한 관측·cleanup 및 기존 bounded trace의 숫자 ID를 사용한다. legacy 관측과 제품 wiring·writer는 유지하며 actual 제품 통합은 #667/#574에서 별도 검증한다.
- application0.114.0·package/lockfile/workflow·권한·Required gates 불변, release_required=false/release_authorized=false. 정확한 로컬/원격/미검증 경계는 #665 Work Packet을 따른다.

## Unreleased — Issue #666

- 제품 미연결 날짜축 transaction facade와 전용 Unit·설치 Core fixture를 추가한다. 날짜 extent·물리 geometry/capacity·승인 X/Y 정책을 분리하고 원래 user lease의 취소·유한 settle·명시 clamp/unavailable·synthetic 불완전 상태를 관리한다.
- 실제390px NOT_MEASURABLE 및 Core/native capacity1px 차이의 full-capacity clamp TIMED_OUT/FAIL을 숨기지 않고 제품 지원 DEFER로 기록한다.
- 기존 A/B/C 실험의 DEFER와 제품 wiring 경계를 보존한다. app0.114.0·package/CI/서버 계약은 불변이며 공식 원격 검증·최종 Owner/Manager ACCEPT 및 #552 제품 정합성 완료는 별도다.

## Unreleased — Issue #663

- 누락된 canonical Summary 날짜의 기대값은 하위 작업에서 도출하고 실제 Core/명시적 날짜 drift를 보존한다. 실제 snapshot 비교 테스트의 public import 누락으로 발생한 CI Unit/typecheck 실패를 보완한다.

- 제품 미연결 Gantt state-consistency 공통 타입/읽기 전용 Core serialize 포트와 누적 SC-01~14 manifest·음성 검사·fake port/실제 합성 Core reader fixture를 추가한다.
- application0.114.0과 패키지/제품 동작/CI·릴리스 정책은 유지한다. 이는 #552 제품 정합성 해결·정식 릴리스 완료가 아니며 원격 전체 검증과 Owner/Manager 최종 수용은 별도다.

## [Unreleased] — Issue #623 Resource MVP 통합 수용·이관 안내 (2026-10-15)

- PR #685 QA Final의 미해결 리뷰 차단 원인을 기록하고, 신규 E2E의 180초 override를 첫 흐름 60초/둘째 기본30초로 복원한다. 390px tree/matrix의 실제 ArrowRight scrollLeft 증가·focus 근거를 보강하고 main의 #622 초기화 회귀 문서를 함께 보존한다. 새 Head 원격 검증 및 Owner 결정은 별도다.

- 같은공통golden으로 Domain/API/UI/OOXML의rawID/공수/nullable·sharedTarget/수량/Capacity를대조하고기존530·622회귀를보존한다.
- 다관점의name/date/status/progress/allocation/membership개별편집·identity/권한/원자성/stale/복귀와5폭keyboard/geometry를실제Chromium으로검증한다.
- actual0024legacy→25/26/27migration·checksum/rollback·격리backuprestore/restart·Copy/Template·safeformat경계를보강하고사용자/운영가이드·추적수용표를추가한다.
- 테스트/문서전용후보이면app0.114.0·의존성불변/release_required=false,실제제품변경은별도version판정한다. Exact-head원격CI/Trusted·OwnerACCEPT 및M2최종수용은별도이며 #624/V1·Epic전체완료를뜻하지않는다. release_authorized=false.

## [Unreleased] — 0.114.0 / Issue #622 Target Resource Plan·과투입·Excel (2026-10-14)

- Target/공정/WorkArea/typed instance 조건의 선택 기여와 같은 Capacity 개인의 Project 전체 참고를 Plan·일별 정확 Assignment 상세에 연결한다. 기존 R/Resource Calendar·일별 Peak/초과·unknown 및 raw/nonadditive/null 의미를 유지한다.
- 선택 밖 원인 Assignment는 기존 정확 Editor에서 편집·복귀하고 새 snapshot으로 재검증한다. 새 공수 원장·계산 엔진·Gantt 인스턴스는 없다.
- 기존 Resource Excel current/project를 Target 조건·분류/근거와 같은 raw M/D·M/M·revision으로 확장한다. 고유 Assignment 총계·비가산 소계·수량 비승산·관련 계획공수/원가배분 구분과 formula/stale/권한/예산 보호를 유지한다. Plain Target-bearing 일정/JSON의 무손실 교환 지원은 별도다.
- 후보 minor이며 exact-head Required CI/Trusted QA·Owner HIGH 위험 수용·명시 병합 허가 및 정식 릴리스는 별도다. release_required=true/release_authorized=false, 원격 검증 NOT TESTED. 실제 로컬 실행/미검증은 #622 Work Packet을 따른다.

## [Unreleased] — 0.113.0 / Issue #621 Resource–Target 보기·동일 원본 편집 (2026-10-14)

- PR #683 CI #2764.1에서 반복된 #463 Week 초기 수평120→0 Core/native 경합을 계측·분리한다. 기존 단일 dev-only `DIAGNOSTIC_SCROLL`의 공개 SVAR scroll-chart/3연속 Core·DOM settle로 pending peer 입력 테스트의 준비 좌표를 구성하며, 기존 별도 native scroll 테스트·실제 trusted 검색 취소·120/96 strict/권한·scope·인스턴스 회귀를 완화하지 않는다. 정확한 최초 0 writer는 미확정으로 원장에 보존하고 새 전체 CI 성공은 NOT TESTED.

- PR #683 CI #2761.1의 #525 Resource 대량 상세(40 Resource/50 Assignment) Task 안정 ID 순서 회귀를 보완한다. 첫 보조행을 External ID·canonical Task UUID로 고정하고 뒤에 비활성/정확 Assignment/Target 출처, 마지막에 WBS를 표시한다. Task·Assignment UUID를 행 canonical 속성과 대조하는 50개씩의 E2E 검사 및 기존 5폭·Keyboard/Focus/비활성 조회 계약을 보존한다. 새 원격 Full PR CI 전 테스트 결과 NOT TESTED.

- PR #683 CI #2759.1에서 드러난 기존 #525 Resource KPI 상세의 외부 Snapshot 교체 무효화 누락을 보완한다. 일반 KPI/Milestone/진단 상세는 새 성공 Snapshot에서 종료·기존 focus 복귀, Target 상세만 현재 서버의 동일 경로 재검증 시 최신 selector로 갱신한다. 기존 focus/readonly/dirty/Target 필터·Group 상태·서버 mutation0 계약을 유지하며 #525 E2E receipt 경합 방지 및 전체 CI 재검증은 신규 Head에서 판정한다.

- PR #683 CI #2758.1 E2E Week native geometry 안정화와 readonly Target deep link의 페이지 밖 상세, inactive Assignment 편집 제한, Target matrix 전체 열 공수 정렬을 보완한다. 기존 서버 union 총계·canonical 편집 경계·3 Required CI/Owner QA 승인 정책 불변; 신규 CI 검증 전 NOT TESTED.

- 기존 Resource 탭에 Group/Resource→Target 계층·역방향·Group/Resource×Target 비교와 같은 server filter를 연결한다. 서버 총계·선택/전체 Project 참고·중첩 비가산·partial/unset를 유지한다.
- 표시 행 key와 canonical Task/Assignment/Target ID를 분리하고 실제 작업·정확 개인 배정·Target 구성은 기존 Editor/composer로 편집한다. 조회 grouping/정렬은 WBS 구조나 배정을 변경하지 않는다.
- 저장 뒤 report stale/재조회·동일 scope 복귀와 focus/dirty/pending/권한 guard를 보존하며 기존 Milestone/Plan·exact drill을 유지한다. Target별 Plan/Excel 확장은 #622다.
- 후보 minor version이며 exact-head PR Required CI/Trusted QA·Owner HIGH 위험 수용·명시 병합 허가 및 정식 release는 별도다. release_required=true/release_authorized=false.

## [Unreleased] — 0.112.0 / Issue #620 Resource–Target 보고 API (2026-10-14)

- 기존 Resource report/detail/drill에 Target·공정 occurrence/Process Type·WorkArea·Equipment/System type 및 instance 필터와 compact projection/근거 selector를 추가한다.
- Target/member/binding·공정 매핑·관련 master 이름/active를 Task/Assignment/Calendar와 같은 read snapshot/fingerprint에 결속하며 참조 변경 후 상세는 stale409로 거부한다.
- exact source Assignment 교집합·공동담당 누출 차단·T0/A·legacy 직접 연결·중첩 소계와 distinct 전체·null/partial 및 기존366일/2MiB 예산을 보존한다. 기존 Plan 선택 demand는 Target 교집합을 반영하며 R/전체 Project 부하는 유지한다. 새 UI·Target별 기간 행·Excel 시트 확장은 후속 범위다.
- 후보 minor version이며 PR required CI/Trusted QA·Owner 병합 승인 및 정식 릴리스는 별도다. release_required=true/release_authorized=false.

## [Unreleased] — Issue #680 Main CI #2745 테스트 전송 오류 한정 복구 (2026-10-14)

- #618 병합 SHA `59fa8f9e8743e03699741a654038b3086c0e1778`의 Main CI #2745.1에서 Milestone Editor의 읽기 전용 canonical GET이 ECONNRESET으로 실패한 원본 증거를 보존한다.
- Milestone 읽기 전용 GET을 observer가 최초 ECONNRESET 진단을 수집한 후 외부에서 한 번 재조회하고 HTTP200을 확인하도록 보호하고 POST/PATCH 무재시도 및 원래 원자성·revision·상속·geometry 회귀 단언을 유지한다. 서버 연결 초기화의 구조적 원인 해명은 별도이며 PR/Main 전체 CI와 GHCR·Finalizer는 원격 성공 전 NOT TESTED. 제품 버전 `0.111.0` 불변, 정식 릴리스 승인은 별도다.

## [Unreleased] — 0.111.0 / Issue #618 Target 구성 UI (2026-10-14)

- Target composer에서 공정/optional WorkArea 및 기존 Equipment/System 신규·재사용 구성을 편집합니다 (#618).
- WBS Target whole/subset·self/subtree·작업수량·출처와 Target↔동일 Task Editor 탐색을 추가합니다.
- Target usage에 같은 revision의 canonical 관련 Task ID를 제공하고 기존 권한·stale·공유/삭제 보호를 유지합니다.
- PR CI·Owner 승인 및 정식 릴리스는 별도이며 현재 정식 게시 승인 없음.
- #618 PR #678 원본 CI #2729.1에서 신규 Target alert와 기존 물류 연결 alert가 함께 표시되어 E2E strict locator가 실패한 원인을 수정한다. 기본 활성 Target 목록은 서버에서 COUNT/LIMIT/OFFSET 이전에 필터링하고 기존 전체 목록 API는 유지한다. 52개 혼합 서비스/HTTP 필터 회귀 및 #661 GSC Work Packet 근거를 추가했으며, 새 exact-head CI 결과·Owner 승인·릴리스는 별도 판정이다.

## [Unreleased] — 0.110.0 / Issue #619 Target Resource KPI (2026-10-14)

- 기존 Resource KPI pure 엔진에 Target·공정·WorkArea·Equipment/System type 및 instance 조회 차원을 추가한다. #617 단일 binding resolver의 whole/subset·직접/상속 출처와 legacy 직접 연결을 재사용한다.
- Target 소계는 관련 계획 공수로 중첩될 수 있으며 선택 전체는 원시 Assignment 합집합에서 한 번만 계산한다. T0/A·같은 개인 Assignment 조건·inclusive Resource Calendar·null/partial/설정0·M/M 미설정·full Milestone Ready/Blocked를 보존하고 Plan의 Capacity 모집단 및 전체 Project load를 Target 선택으로 축소하지 않는다.
- Domain typed contract 및 golden/property/예산 회귀를 추가한다. 새 UI·HTTP API·DB·Excel 공개는 후속 #618/#620~#622 범위다. 후보 minor version이며 정식 릴리스가 아니다. 원격 CI/Trusted QA/Owner ACCEPT는 별도이며 release_authorized=false다.

## [Unreleased] — 0.109.0 / Issue #617 WBS–Target 연결 (2026-10-14)

- Task/Summary–Target 다대다 whole/subset·self/subtree 연결과 typed member coverage, 직접+모든 조상 subtree 합집합·전체 출처를 제공하는 단일 resolver를 추가한다. legacy Equipment/System 직접 연결과 공유 MCS identity를 보존한다.
- Target 구성·WBS 이동 영향 확인, subset/coverage/사용 중 삭제 보호, Copy·Template 명시 연결 remap과 미지원 포맷 silent-loss 차단을 동기화한다. 같은 Project subtree Copy도 기존 명시 legacy Equipment/System self/subtree 링크를 복사하도록 확장하며 상속을 평탄화하지 않는다. Target usage는 nullable 의미와 실제 고유 일반 Task/Summary 수량을 구분한다.
- 신규 Target UI/Resource 축은 후속 #618/#619. exact-Head 원격 CI 전 전체 PASS를 주장하지 않으며 `release_required=true`, `release_authorized=false`; 정식 릴리스가 아니다.

## [Unreleased] — Issue #672 #616 Target F2 검증 보완 (2026-10-14)
- 추가 Target 전용 HTTP Origin/session/strong-CAS·중복/요청 한도, 도메인 shared MCS/기존 Resource 담당·제어 원장 불변, inline member rollback, 기존 0025 DB → 0026 upgrade + Target persistence/restart 통합 회귀.
- v0.108.0 Release #167.1/Finalizer #32.2의 기존 SUCCESS 증거를 보존하고, #616 F2 AC2~AC7의 부족한 실제 검증을 별도 #672 PR로 추적한다. 신규 테스트가 CI에서 PASS하기 전에는 인수 완료로 주장하지 않는다.
- API/DB/LOGISTICS_TARGETS/REQUIREMENTS/SECURITY/TEST_PLAN 문서 중 오래된 'candidate/NOT TESTED/Template 미지원' 기술을 실제 구현+미검증 범위로 정리. #617 WBS Target binding 및 `referencedByTaskCount=0` placeholder의 비권위 해석을 명시.
- Application SemVer `0.108.0` / lock/dependencies, CI workflow, 원본 migrations/DB schema, 정식 GHCR tag/digest 미변경. release_required=false, release_authorized=false.

## Issue #659 — PR E2E Shard4 30초 타임아웃 안정화 및 2계층 Fail-Fast 보완 (2026-10-13)

- [CI #2691.1](https://github.com/planner77/masterGantt/actions/runs/38406166683)의 130개 테스트 중 W05 프로젝트 편집 권한 수명주기가 기본 30초를 초과한 뒤 context close 오류가 동반되어 Shard4 FAIL, shard2/3 CANCELLED, Required E2E/QA Final FAIL. #2690에서는 동일 테스트 22.6초 PASS.
- W05 한 테스트에만 유한한 60초 상한을 적용하고 기존 세션/Revision/401/412 권한 검증과 실패 보고는 유지한다. PR Full의 E2E 실행에만 Playwright `--max-failures=1`을 historical/native 6-shard 양쪽에 전달해 첫 테스트 실패 후 해당 Shard의 잔여 테스트를 중단; 이미 구현된 matrix Fail-Fast가 다른 Shard를 취소한다. Main/manual E2E 전수 실행과 QA/Required/Release 보호 불변.
- 기존 #2691 실패 원본은 보존하며 실제 신규 Head 전체 CI·실패 주입 및 Runner 비용 개선은 검증 전 NOT TESTED.

## Issue #659 — PR CI Fail-Fast / 단계별 Fast Gate (2026-10-13)

- Full PR CI는 policy/typecheck/lint/unit 빠른 검사 후 Fast Gate가 성공해야 Next.js build/E2E/Docker를 실행한다. 요구된 검사의 실패·취소·예기치 않은 skip은 차단하며 세 Required Check를 FAIL로 집계한다.
- PR E2E 6-shard만 fail-fast=true; Main push, workflow_dispatch, 복구 CI는 기존 fail-fast=false/병렬 실행 유지. GitHub Actions YAML anchor로 동일 실행 단계를 공유한다.
- 기존 Preflight/metadata-only/QA/Owner/Ruleset/GHCR/Finalizer 및 제품 version 0.107.0 불변. 판정기·정적 회귀·관련 문서를 보강한다. 원격 CI, 실패 주입, 정상/실패 Runner 시간 측정은 별도 검증이다.

## Issue #670 — v0.108.0 승계 릴리스 준비 (2026-10-14)

- #616의 미발행 `v0.107.0` 게시 승인 철회와 [감사 #19.1](https://github.com/planner77/masterGantt/actions/runs/38452926077) 성공/`PREPARE_ONLY`를 바탕으로 다음 후보 `0.108.0` 준비. `package.json` 및 `package-lock.json`의 세 버전 값을 동기화하고 종속성 그래프는 변경하지 않았다.
- 실제 manifest/lockfile 기반 버전 불일치·old `v0.107.0` tag negative 및 발행된 선행 `v0.106.1` SemVer regression 추가. #616 Target/Template, #639 KPI, #647 Milestone 회귀 구현은 그대로 보존하며 새 CI 전 PASS 단정 금지.
- **정식 릴리스 아님:** `release_required=true`, `release_authorized=false`. Git annotated `v0.108.0`, GHCR exact `0.108.0`, 신규 Owner 게시 승인, 별도 Main CI/Finalizer 및 #616 종료는 이번 준비 PR에서 미수행.

## Issue #662 — 감사 #17 GHCR exact SemVer / OCI·CI 후보 증거 교정 (2026-10-13)
- #662 PR #668 Codex P2: stage 교체로 지워지던 이미 인증된 OCI 버전/태그/expected·actual digest를 마지막 인증 증거 컨텍스트로 보존한다. 실패 단계는 별도 표기하고 후보 digest 부재를 앞선 release digest로 대체하지 않는다. 두 Python 회귀 테스트 및 Preflight PR/Work Packet 선언 형식 교정; 새 CI가 실행되기 전 실제 PASS는 주장하지 않는다.

- Git annotated tag 및 GitHub Release는 `vX.Y.Z`; GHCR 공식 exact tag는 `X.Y.Z`; 과거 verified 후보는 `ci-<published full SHA>`이다. 검사기는 전체 다섯 버전의 Git/GHCR 이름·Digest를 독립 비교한다. `v0.106.1` GHCR alias는 정식 증거가 아니다.
- 인증된 전체 GitHub Packages metadata/pagination에서 정확한 package ID/tag 중복·형식/권한을 검증하고, 실제 `docker buildx imagetools inspect` 최상위 OCI name/mediaType/digest를 확인한다. 조회 실패는 UNKNOWN/BLOCKED이지 ABSENT 아님. `0.106.1` Digest `sha256:0ab78272f2637ca73ae0a1e7bec4f41b24fcc35e35f13cfc94b7e13a9cad560f`는 역사적 게시 기준으로, 현재 증명은 별도 운영 감사가 필요.
- `ci-09bee924032b4126ff794ec7a485542fd72dd7bf` 후보는 exact manifest/source SHA/digest를 별도 증명한다. 누락 시 cleanup 원장 조사 전 자동 재게시 금지. Git peeled SHA, 원본 Main/Release Run+attempt, #633 B2 Owner/퇴역, #616 별도 철회/준비 승인 및 first-parent fail-closed 유지.
- Audit JSON/Job Summary는 stage/reason_code/run/attempt/main SHA/version/tag/expected·actual digest(확인된 경우)만 기록한다. 인증 stderr/Owner 원문 제외, BLOCKED는 exit 1 및 publish/retire/close=false. PR은 감사 실행·재게시·릴리스·승인/퇴역 수행 금지.
- `tests/python/test_release_succession_*.py`는 CI policy 필수 실행 (기존 workflow 조건 유지). HIGH/OWNER_MANAGED, qa_required=true, manager_decision=NOT TESTED, release_required=false, release_authorized=false. PR 3 required checks/Trusted QA/리뷰 0/Owner 별도 수용 및 Main 검증 전 완료 아님. 운영 감사 #17 실패 원장은 불변.

## Issue #657 — 릴리스 감사 #16 Refs 인식 회귀 및 CI 보호 보완 (2026-10-13)

- `historical_prs_verified`에서 raw-regex 이중 escape로 정상 `Refs #550`가 거부되던 버그 수정. GitHub 원본 PR/Issue/SHA/first-parent 출처 검증과 fail-closed 정책은 보존.
- 다섯 과거 PR의 실제 여러 줄/CRLF `Refs` 및 중복·변조·누락 테스트 추가; 감사/승계 preflight Python suite를 `.github/workflows/ci.yml` policy 필수 gate로 등록. 원본 Audit #16 실패 기록 변경 없음.
- HIGH/OWNER_MANAGED, 앱 신규 버전 발행 불필요(`release_required=false`), 자동 GHCR 게시·태그 이동·Owner 승인 작성·퇴역·#616 종료 없음. 수정 후 별도 Owner 운영 감사가 필요.

## Issue #655 — matching-refs 전체 조회 및 인증 승계 증거 검증 (2026-10-13)

- Git matching-refs/tags/v는 **비페이지네이션** 전체 JSON 배열이다. 153개 등 100개 초과 결과를 단일 호출로 처리하고, 중복/잘못된 ref/tag-object peel/인증 오류는 BLOCKED. Release/GHCR/Actions jobs/Owner comments에는 기존 상한 있는 pages()를 유지한다.
- Owner #550/#615의 최신 version-scoped 철회 marker, #633의 exact B2_RETIRE_BOTH Owner 결정, 양쪽 bot release-debt-retired:v1의 source 5 SHA·PR·교체 SHA·digest·comment URL·Issue closed 및 v0.106.1 CI/PR/Git/OCI 증거를 별도 검증한다. 누락·위조·open/불일치 시 FALSE/BLOCKED; read-only collector가 승인/comment를 생성하지 않는다.
- #616 v0.107.0의 별도 Owner 철회와 v0.108.0 exact main SHA 준비 승인(`mastergantt-release-succession-prepare:v1`)은 현재 원장에 없으므로 **BLOCKED**가 정상이다. 이 marker는 게시 승인이 아니며 별도의 새 정식 GHCR 게이트가 필요하다.
- 감사 실패 artifact JSON과 Actions Job Summary에는 stage/reason/run/attempt/main SHA를 기록한다. 발행·퇴역·#616 종료·태그 이동/삭제 모두 금지, BLOCKED exit 1 유지. PR CI와 default-main workflow_dispatch audit는 별도이며 신규 운영 감사는 병합/Main CI 이후 Owner 실행만 가능하다.
- HIGH / OWNER_MANAGED / qa_required=true / release_required=false / release_authorized=false. Required Quality + Chromium E2E 6/6 + Docker, Trusted QA·리뷰 스레드 0 및 Owner 위험 수용은 원격 검증 전 NOT TESTED. DESIGN.md/API/DB: UI·API·schema 변경 없음으로 N/A.

## [Unreleased] — Issue #552 날짜축·Calendar 복원 경계 보완 (2026-10-13)

- 0행 filter-tasks 뒤 관측한 날짜축 end를 기존 bounded 확장 경로에서 보존한다. 같은 API/revision/projection의 중복 commit을 생략하고 실제 축·물리 geometry·context가 동일한 유효 projection observation만 재사용하여 Calendar metadata 복원을 보호한다.
- API 교체·내용/layout/가시성·날짜축 변경 부정 Unit을 추가하고 원본 E2E assertion·timeout·skip을 유지한다. 기존 CI #2679 FAIL과 Calendar 원본 로컬 미재현 한계를 보존하며 version0.107.0·QA/CI/릴리스 권한은 변경하지 않는다.

## [Unreleased] — Issue #552 반복 PR CI 회귀 보완 (2026-10-13)

- Native Task 추가를 파생 표시 ID 변경으로 취소하지 않도록 조회 의도 기준을 사용하고 낮은 우선순위 metadata 복원의 선점을 차단한다. OFF 날짜 탐색의 Dashboard 행 교체/일시 비활성화 뒤 잃은 focus를 복구하며 새 사용자 입력과 modal 경계를 유지한다.
- Copy 확인창 용어·알림 clipboard 경계·지원된 날짜 탐색·가시 native layout 이후 pending 복원·Calendar Core/native 정착 검증을 정합화한다. 원본 CI #2667.1 FAIL은 보존하고 QA gate·6 shard·assertion 허용오차·application0.107.0·release 권한은 유지한다.

## Issue #653 — 인증된 릴리스 승계 감사 수집기 (2026-10-13)

- `scripts/release_succession_audit.py` 및 `.github/workflows/release-succession-audit.yml`은 default main `workflow_dispatch`에서 GitHub REST·authenticated GHCR·first-parent 자료를 조회하는 **읽기 전용** 감사 경로다. PR CI가 감사를 실행하거나 패키지 게시를 하지 않는다.
- Release by-tag 404를 ABSENT로 판단하지 않으며 전체 Git tag, Release, GHCR package 페이지를 조회한다. API 404/권한 오류/페이지 상한/OCI digest 누락/중복/stale main은 BLOCKED. 수집 후 `release_succession_preflight.evaluate`를 호출한다.
- Owner 철회·후속 준비·수명주기 퇴역의 미확인 항목은 `False`로 기록하며 운영 PREPARE_ONLY로 승격시키지 않는다. 기존 #616 실패 및 #633 v0.106.1 릴리스 증거는 보존한다. 신규 릴리스/이미지/태그/Issue/comment 변경 권한 없음.
- tests/python/test_release_succession_audit.py의 pagination/auth/duplicate/annotated tag/stale SHA/최신 Owner marker 차단 케이스를 포함한다. PR Quality/Chromium E2E6/Docker 및 default-main Trusted QA는 원격 결과로 판정한다.
- HIGH, OWNER_MANAGED, qa_required=true, release_required=false, release_authorized=false. UI/API/DB/DESIGN 영향 없음. 운영 감사 실행과 Owner 후속 결정은 별도 단계다.

## Issue #651 — 이미 발행된 v0.106.1 승계 감사 (2026-10-13)

- #649의 모든 선행 SemVer ABSENT 가정은 잘못됨. #633의 v0.106.1 annotated tag 원본 SHA `09bee924032b4126ff794ec7a485542fd72dd7bf`, verified candidate/promotion digest `sha256:0ab78272f2637ca73ae0a1e7bec4f41b24fcc35e35f13cfc94b7e13a9cad560f`, Main CI #2579.1 및 Release #165.2 성공을 원장에 보존한다. GitHub Releases API by-tag 404는 tag/GHCR 부재가 아니다.
- `release_succession_preflight.py`는 v0.106.1 PRESENT를 exact SHA/digest로 인정하고 v0.105.0/v0.106.0 미발행 퇴역, v0.107.0 미발행, v0.108.0 후보 미게시를 구분한다. GHCR 전체 인증 조회·Git tag peeled SHA·GitHub Release 전체 페이지·Main/Release CI/Owner/퇴역 bot 원장·first-parent가 모두 검증돼야 한다. `evidence` 객체는 순수 함수의 입력이므로 자기 신고를 인증으로 간주하지 않는다. 실제 read-only runner 수집 및 provenance 연결이 없으면 운영 판정은 BLOCKED/NOT TESTED다.
- #616의 v0.107.0 기존 Owner 승인 철회와 신규 v0.108.0 준비 결정은 별도 인증 Owner marker가 필요하며 아직 확보되지 않았다. 이번 #651은 `release_required=false`, `release_authorized=false`, HIGH/OWNER_MANAGED; publication, retirement, Issue #616 종료, 기존 태그 삭제/이동 금지. PR CI Quality/E2E6/Docker 및 Trusted QA는 새 Head에서 별도 검증한다.

### #649 릴리스 승계 안전 준비 (미게시)
- 실패한 #616 v0.107.0을 유지하고 #647 수정 SHA 기반 신규 후보 사전 감사·차단 테스트를 추가했다. 신규 발행과 버전 변경은 승인 전 NOT TESTED.

## [Unreleased] — Issue #647 #616 recovery CI #2621 Milestone focus stability (2026-10-13)

- Fix bounded Milestone Dashboard focus restoration after a native WorkspaceDialog closes during delete, including a deleted management trigger, hidden/foreign panel and another modal. Strengthen Playwright E2E to verify the actual active element belongs to the visible Milestone panel and is the search fallback. Current main already has #639's Resource Dashboard `할당 Task` KPI count-selector fix; the immutable #616 v0.107.0 original SHA lacks it and is not rewritten. Version, schema, API, CI workflow and formal release authority unchanged.
- #647 follow-up for PR CI #2626.1: fix four Milestone focus-visibility regressions caused by `focus({ preventScroll: true })` after native-dialog unmount. Preserve bounded modal-aware retries but restore default browser focus scrolling so the keyboard focus ring is onscreen; strengthen deletion E2E viewport and hit-test assertions. Also retain #551 main changes and immutable #616 recovery evidence.

## [Unreleased] — Issue #552 WBS/Milestone display integration (2026-10-13)

- Keep the #552 Milestone timeline visibility/WBS split, keyboard/date fallback and canonical Copy/Selection changes while aligning with main #551 and #570–#572 projection/viewport code. Release version stays at main 0.107.0 until an independently approved version change; historical branch 0.106.0 is not a current publication. Full exact-head PR CI/Trusted QA required after integration; no formal release claimed.

## [Unreleased] — Issue #645 immutable merge-PR identity recovery #2617 (2026-10-13)

- Resolve false-negative trusted CI recovery when GitHub's commit-to-PR association index is empty for a real merged PR. Verify unique matching merged PR by exhaustively paginating the independent closed PR history; keep direct association strict, block missing/duplicate/unmerged/unavailable history, and cross-check both merge parents against PR base/head. Add mocked positive/negative and authenticated pagination regressions, update release/security operation documents. No application version, API/schema/UI changes or weakening of GHCR/Owner release permissions; old CI #2617.1 remains immutable FAIL.

## [Unreleased] — Issue #643 trusted Actions workflow source identity (2026-10-13)

- Correct protected manual Main CI recovery validator: dynamic `run.name` is not the `CI` workflow name. Authenticate actual `ci.yml` metadata id/name/path/active state against Run workflow_id/path/repository/head repository, retain full attempt/Owner/evidence/Quality/E2E6/Docker/digest checks. Add offline positive/negative provenance fixtures and policy regressions. No product version, UI/API/DB, workflow permissions, Git tag or GHCR publication changes.

## [Unreleased] — Issue #639 Main CI #2606.1 failed merge-title correction (2026-10-13)

- Introduce fail-closed `--validate-title` preflight for the **actual** merge commit subject so an invalid >30-character, noncanonical or wrong Issue/PR title cannot silently reach protected main. Add immutable #639/#641 31-char failure regression + positive exact Head connector payload and direct push trace tests. Preserve failed run/history, update merge operations and first-parent lifecycle documentation. No product version bump, DB/API/UI change, or formal GHCR release authority.

## [Unreleased] — Issue #639 PR #641 Chromium 5/6 E2E count-selector regression (2026-10-13)

- Fix the Issue #525 Resource Dashboard E2E to select `할당 Task` KPI identity before clicking the potentially duplicated `2건` label. Keep Strict Mode and task API assertions; update regression/remote-validation work packet. No application/DB/API/version or GHCR policy changes.

## [Unreleased] — Issue #639 PR #641 protected Finalizer review fixes (2026-10-13)

- Fix root-level recovery import and ensure authenticated private GHCR digest verification occurs only after Buildx setup/login. Add source-SHA/order regressions; preserve push and explicit Owner/manual recovery fail-closed gates. No app-version change or formal release in this PR.

## [Unreleased] — Issue #639 PR #641 CI #2597.1 회귀 계약 보완 (2026-10-12)

- Replace stale, literal push-only SHA/depth assertions with provenance-bound `SOURCE_SHA` and explicit push/manual recovery guards. Fail-close wrong-SHA run data; isolate manual-recovery unit fixture from GitHub network. No product version/DB/API changes.

## Issue #639 — immutable Main CI recovery (2026-10-12)

- #616 / PR #631 merge `b97709df8b5c0974f3c8252ac97819f45f73a5b9` has no original push CI; never rewrite or mark historical checks retroactively. GitHub Actions `GITHUB_TOKEN` event suppression is a plausible mechanism, not established cause without original token/event provenance.
- Trusted default-main `CI workflow_dispatch` with target_sha/target_issue/target_pr/expected_version/owner_comment_id: isolated `manual_recovery` path; only repository Owner actor and most recent authenticated exact-scoped recovery marker plus independent positive exact-version release marker. A normal manual diagnostic cannot publish.
- Validate target first-parent ancestor, single merged PR, issue, versions, current main controller snapshot, absent original push run, no changed release version. Checkout immutable target for Quality / Chromium six shards / Docker and candidate image. Three aggregates + implementation jobs must succeed on exact attempt; verified artifact and immutable SHA/digest allow trusted Finalizer evidence. Old push path stays unchanged.
- Auth/rate limit/registry UNKNOWN, stale main, competing runs, version/tag mismatch, missing Owner marker, ambiguous PR or failed tests => BLOCKED without releasing or retroactively marking old runs PASS. Publish job must verify candidate absence by authenticated package inventory. Recovery never deletes existing formal tags or candidates automatically.
- Application 0.107.0 unchanged; #639 itself release_required=false, release_authorized=false; HIGH, OWNER_MANAGED. Owner must separately authorize merger and specific #616 recovery. PR CI/Trusted QA required prior to merge. Run/attempt and remote GHCR are NOT TESTED until Actions evidence.

- **Area impact:** [Unreleased] Issue #639 — adds narrowly scoped authenticated manual recovery for missing immutable merge Main CI, preserving original push evidence and GHCR/Release fail-closed guards.

## [Unreleased] — Issue #551 CI #2605.1 대형 Timeline 진단 초기화 순서 보완 (2026-10-13)

- 1000 Task+2000 Milestone Chromium fixture에서 Gantt native API와 Grid가 보이나 dev-only Milestone probe가 5초 내 준비되지 않는 실패를 분석했다. Probe를 React 후속 state/effect 등록에서 SVAR `init(api)` 즉시 등록으로 바꾸고 중복 리스너·StrictMode lifecycle 및 API 교체 cleanup을 관리한다.
- 3000-item 테스트의 기존 5초 readiness/전체 fixture/geometry·scroll/동일 instance assertions는 유지하면서 실제 API instance ID와 dev probe `read().instance` 일치를 검증한다. 앱 production/일정 API/DB/계산/버전은 불변이며 새 전체 CI에서 최종 판정한다.

## [Unreleased] — Issue #551 PR #560 공유 calendar reveal 회귀 교정 (2026-10-13)

- 앞선 개발 probe의 native 날짜 reveal 통합으로 발생한 #549 Core7개 실패를 교정한다. 단일 calendar adapter의 contentX와 실제 native 가시성으로 이미 보이는 날짜의 무이동 계약을 유지하고 화면 밖 날짜는 기존 coordinator의 개발 진단 left 명령을 사용한다.
- 기존 개발 진단 scroll 정착만 최대3회 native repair로 제한해 보완하고 Core/lane 회귀를 함께 검증한다. production 기본 OFF·지원 범위·서버/데이터/패키지/CI gate·기존 정확도 기준은 유지한다. 원본 실패 및 새 원격 검증 전 NOT TESTED 경계를 보존한다.

## [Unreleased] — Issue #551 PR #560 날짜 reveal 정착·실패 진단 보완 (2026-10-12)

- Day→Week 전환 뒤 개발 Timeline reveal이 Core 상태만으로 이동을 생략하는 경계를 기존 viewport coordinator의 날짜 reveal/정착 경로로 통합한다. 실제 5폭 날짜축·Task bar·tick의 ±1px 및 같은 인스턴스 검증을 유지하고 정착 결과 검증을 추가한다.
- 별도 Milestone 교환 통합 테스트의 Project 요청에 기존 격리 서버 진단 수집기를 연결한다. GET `ECONNRESET` 원본 실패를 재시도 없이 보존하며, 진단 보강을 transport 근인 해결로 보고하지 않는다. production 기본 OFF, 일정/서버 API/DB·패키지 버전·CI Gate는 유지한다.

## [Unreleased] — Issue #551 PR #560 CI #2594.1 날짜 Timeline 표시 좌표 보완 (2026-10-12)

- Chromium shard4의 5폭 실제 Task bar와 Milestone lane tick의 약 3,018~3,036px 불일치 원본을 보존했다. Core 스크롤 상태만 이용한 viewportX 대신 실제 native `.wx-scale` 원점과 canonical 날짜 contentX를 결합하고 Chart DOM scroll listener와 cleanup을 추가한다.
- 대형 1000 Task+2000 Milestone에서 dev-only probe 등록을 passive effect 뒤가 아닌 layout commit에 맞춰 준비한다. 기존 strict±1px·5s, 실패 artifact, 64px opt-in/production OFF, 일정 데이터 원본·API·DB 불변. 전체 새 PR CI/QA 성공은 별도 확인한다.

## [Unreleased] — Issue #616 PR CI Shard6 회귀 보완 (2026-10-12)

- 프로젝트 링크 E2E에서 두 번째 새 Project 화면의 SSR→hydration 타이밍으로 name 입력이 초기화돼 POST 없이 client validation에서 차단된 실패를 추적한다. 클라이언트 기준정보 준비가 끝난 뒤 입력하고 submit 직전 이름 상태를 검증해 30초 HTTP 타임아웃으로 오진하지 않도록 한다.
- 제품/API/SQLite 계약, 기존 Playwright assertions·timeout·retry·skip 변경 없음. 최신 main QA preflight/E2E 개선 병합 및 신규 exact-head CI 검증은 별도 Gate.

## [Unreleased] — #616 Template v2 보완

- Project Template에서 F1 공정 occurrence/WorkArea와 Target/member 전체 관계를 versioned graph v2에 저장·복원한다. System/Equipment는 기존 Template 복원 단일 인스턴스를 참조하고 MCS 공유 정체성을 보존한다.
- 강한 triple·global ID 검증, legacy snapshot 지원, 잘못된 그래프의 atomic rollback, Target/Mapping count를 추가한다. 기존 Template 409 미지원 임시 정책을 대체하며 schedule-stage JSON 내보내기 보호는 유지한다.
- Deferred anchor-member composite FK, 이동 PATCH ordering, full inactive ancestry, shared instance DELETE in-use409, duplicate Target code PATCH409, migration/route inventory 기대값을 보완한다.

## [Unreleased] — Issue #616 Logistics Target F2 (PR candidate)

### Added
- Project-local Logistics Target/typed Equipment·System membership (migration 0026), transactional CRUD, explicit process/optional WorkArea, common System grouping, usage API and inline Project-local instance creation with catalog reuse.
- Many Targets may reuse one System/Equipment identity; no automatic control/coordination/Resource modification. Project Copy remaps members through the existing one-instance-to-one-instance mapping.
- Template creation and schedule-stage JSON export with Target content fail closed until a versioned full graph can be represented; no silent truncation.

### Validation
- HIGH / OWNER_MANAGED; local full test, PR CI/QA/Manager ACCEPT and production migration **NOT TESTED**. F3 WBS bindings and later Resource roll-up are out of scope. Release authorization **false**.

## [Unreleased] — 0.106.2 / Issue #637 Grid·Chart 행 정렬 교정 후보 (2026-10-12)

- Release #165.1의 구조 삽입 후 실제 Grid·Chart 중심 차이27.5px를 분석했다. 클릭 전 자동 scrollIntoView가 Grid 내부 pane만28px 움직여 canonical membership/queue 완료와 화면 정렬이 어긋났다. 기존 실제 중심±1px·observer1500ms·E2E5s 검증을 유지한다.
- 비소유 Grid 세로 overflow 경계의 최소 교정과 관련 회귀·UX/Architecture/Test/Remote/Work Packet 문서를 동기화한다. package/lock PATCH 후보0.106.2, dependency 변경 없음. 기존 v0.106.1 immutable; 새 정식 release는 미승인이다.
- 로컬 검증·독립 PRE_QA와 새 PR exact Head CI 시작을 구분한다. 원격3종/Trusted/Owner·main/GHCR/정식 release는 별도 완료 증거 전 NOT TESTED다.

## [Unreleased] — Issue #633 GHCR Private Registry 감사·복구 (2026-10-12)

- `0.106.1` 신규 후보의 첫 Main #2579.1은 PASS, GHCR 정식 Release는 아직 차단: Git/GitHub Release 구버전 태그는 ABSENT, Docker private GHCR 응답은 `UNKNOWN`.
- 감사 개선: authenticated GitHub Packages REST tag inventory 200/전 페이지 schema + exact tag 부재가 확인된 경우에만 Docker ambiguous 404→ABSENT로 보조 판정, auth·permission·rate-limit·corrupt response/other repo는 UNKNOWN.
- B2 개선: original immutable v0.106.1 Owner approved SHA `09bee924032b4126ff794ec7a485542fd72dd7bf` 유지, 뒤에 오는 #633 same-version policy-only corrective SHA는 별도 exact Main CI/digest 검증 및 current main cleanup lease로만 사용한다. 과거 #550/#615 Main CI 실패 보존, Git tag 이동/override·release 승인 확장 없음.

## [Unreleased] — Issue #633 B2 두 미발행 버전 폐기와 교정 릴리스 후보 (2026-10-12)

- 신규 application 후보 `0.106.1` (package/lock 동기화). #550 v0.105.0/#615 v0.106.0은 원본 CI FAIL 기록·Owner 원장 보존, 자동 발행·다른 SHA로 tag 승계 금지.
- Generic Finalizer의 별도 B2 exact Owner revoke+authorization, 기존 oldest-first 보존, 신규 Release 성공 후에만 원본 임시 후보/branch 안전 정리·RETIRE 증거·Issue close 경로 구현. Read-only GHCR 자동 감사, private registry 인증, 회귀 fixture 추가.
- 신규 PR CI/Trusted/Main CI·실제 정식 GHCR 발행 및 Owner version-scoped 최종 승인 이전까지 v0.106.1 공식 릴리스는 NOT TESTED이며 기존 버전의 미발행 상태 유지.

## [Unreleased] — Issue #633 PR #634 GHCR 감사 P1 보완 (2026-10-12)

- PR CI #2559.1은 Quality/E2E 6 shard/Docker 성공, QA Automated 미해결 2건으로 전체 실패. 비공개 GHCR 감사에 pinned 로그인 단계 추가, Git tag `vX.Y.Z`와 정식 GHCR exact `:X.Y.Z` 구별 및 registry 모호한 오류 fail-closed. negative/positive fixture와 운영/테스트/QA 문서 동기화. 버전 `0.106.0`, 기존 릴리스 승계 차단·읽기 권한·정식 게시 미승인은 유지.

## [Unreleased] — Issue #633 교차 Issue 미발행 릴리스 감사 (2026-10-12)

- #550 v0.105.0 / #615 v0.106.0의 교차 병합 릴리스 부채를 읽기 전용 trusted main 검증기·수동 audit workflow·negative/positive fixture로 진단한다. 기존 Finalizer 자동 승계 차단과 Owner 버전별 승인·GHCR 불변성을 유지하며, 릴리스 mutation·version bump·Required CI/Ruleset 변경 없음. 자세한 내용: [Issue #633 복구 계획](docs/ISSUE_633_RELEASE_DEBT.md).

## [Unreleased] — Issue #550 Main CI #2543.1 FILTER_RETURN 완료 경합 교정 (2026-10-12)

- #463 Gantt 필터 해제 후 새 `FILTER_RETURN` 명령이 아직 `WAIT_GEOMETRY`인 상태에서 후속 viewport 직접 입력이 늦게 되감기는 원격 E2E 경합을 구별한다. 가장 최신 `FILTER_RETURN:SETTLED` 영수증을 bounded poll한 뒤 기존 엄격한 좌표·필터·3RAF 보존 검증을 유지한다.
- 제품 코드·workflow·release tag·version `0.106.0` 불변. 기존 #550 v0.105.0 미완료 릴리스와 #615 중간 병합의 Finalizer 차단을 해제·우회하지 않는다. CI/Main/GHCR 성공 여부는 새 exact Head에서 별도 확인한다.

## Unreleased — Issue #629 QA Preflight (2026-10-12)
- PR CI의 고비용 E2E/Docker 이전 QA title/Refs, risk/method/QA, 문서 영향/AC 구조 사전 검증을 추가한다. 기본 브랜치 검증기 신뢰·도입 Bootstrap NOT TESTED·최종 Trusted QA와 Owner 결정 분리·기존 세 required aggregate fail-closed 계약을 유지한다. 제품 버전/사용자 UI/API/DB 스키마 변경 없음.

## [Unreleased] — Issue #550 공유 분석 후속

- 명시 Task reveal의 좌표 완료와 DOM focus 인계를 구분하고 정확한 intent/gesture/context·최신 요청을 확인한다. 동일 좌표 사용자 입력·새 Editor/modal 이후 오래된 focus 복원을 취소한다.
- 격리 SQLite E2E에 cleanup 전 안전한 bounded 서버 lifecycle·요청 완료·readiness·자원 진단을 추가한다. 원오류와 business retry0을 유지하며 ECONNRESET 근인은 아직 UNKNOWN이다.
- 최신 main PR #615/#628의 모델/API/migration0025·application0.106.0와 Finalizer 정책을 보존한다. 아래 PR #626의0.105.0/이전 승계 구현 기록은 당시 이력이며 새 release 승인이 아니다.

## [Unreleased] — Issue #550 PR #626 정식 Release 의무 승계 및 E2E 동기화

- CI #2519.1의 #570 PASSIVE_RESTORE SETTLING 중 조기 native zero 주입 테스트 경합을 실제 완료 영수증 대기 후 엄격한 보호 차단 검증으로 보완한다. timeout, 기대값, 실제 wheel/검색 검증을 완화하지 않는다.
- 실패한 version-changing Main Merge의 정식 GHCR 게시 의무를 동일 Issue/동일 버전 corrective가 승계한다. 원래 `v0.105.0` Owner 승인·immutable tag·exact digest·fail-closed 조건 및 제품 버전 `0.105.0` 유지.
## [0.106.0] - 2026-10-12

### Fixed

- Issue #615 Main CI 회복: 다중 행 merge message로 실패한 원본 main Run을 보존하면서 같은 Issue의 동일 버전 non-docs 교정 Main CI 성공 시 승인된 v0.106.0 release 의무를 소실하지 않고 안전 승계한다. 다른 Issue/문서 전용·tag 실패는 차단하며 GHCR/버전/기존 required gate는 불변이다.

### Added

- Issue #615: 공통 공정 종류·제품 공유 표준·사업부/제품/사업장 적용 공정·전용 WorkArea의 migration 0025와 관리자 API, 프로젝트 문맥 조회 및 명시 매핑 API를 추가한다.
- 프로젝트 공정 트리·Task/설비 연결을 보존하며 공통 catalog와 Project revision을 분리한다. 참조 중 분류 변경·마스터 삭제·공정 삭제를 보호하고 프로젝트 복사에서 공통 ID를 유지한다.
- 매핑이 있는 원본의 Template 저장은 versioned 참조 포맷 지원 전 409로 차단한다. 신규 화면·Target/member/binding은 후속 단계다. 후보 버전이며 정식 release는 미승인이다.

## [Unreleased] — Issue #614 Target F0 계약·공통 검산

- Target 도메인/공정·WorkArea/전체·선택 연결/합집합 상속/관련 계획 공수/이관·UI 계약과 Resource 우선 실행 계획을 기록한다.
- 운영 자료 없는 공통 합성 fixture를 추가하고 기존 Resource 엔진 수치와 test-only Target 정규화를 구분해 검산한다. 신규 runtime/DB/API/UI 변경은 없으며 application `0.104.4`를 유지한다.

## [Unreleased] — Issue #595 metadata-only Full CI Attempt 정합 보완

- `verify_same_base_full_run()`도 동일 CI Run의 개별 attempt별 Job 원장을 활용하여 QA-only 재실행 이후 PR metadata-only 변경에서 원래 Required aggregate 성공을 정확하게 검증한다. 나중에 재실행된 Required Job의 실패는 과거 성공으로 대체하지 않으며 누락된 `run_attempt`/원장 자료는 BLOCKED로 유지한다.
- 보호 파일 독립 QA·Manager 승인, PR source provenance, GitHub Ruleset/Release, 제품 버전 및 Required 3개 Check 불변.

## [Unreleased] — Issue #595 PR #597 QA attempt provenance P1 보완

- QA-only 재실행에서 GitHub의 일반 Run Job API가 최신 attempt만 반환하는 특성을 반영한다. 동일 Run의 개별 attempt별 Job 목록을 순서대로 결합하여 QA만 재시도할 때 이전 필수 Quality/E2E/Docker 성공을 보존하고, 나중에 재실행된 실패·취소 필수 Job은 차단한다. 검사 누락·중복·시도 수 초과를 fail-closed 처리하고 필수 Job의 실제 source_attempt를 기록한다.
- 정식 보호 변경 승인, release/GHCR/기존 required check·권한 체계 불변. 독립 QA와 Manager 수용 전에는 구현 PR 자체도 protected BLOCKED를 유지한다.

## [Unreleased] — Issue #595 QA 보호 승인 증거 (검토 중)

- 기존 기능·SQLite·애플리케이션 버전은 변경하지 않고 보호 경로 PR의 독립 QA 증거 확인 경로와 회귀 테스트를 추가한다.
- 승인 없는 보호 변경과 자동 처리 경로는 기존대로 차단한다. 검증기 자체 변경의 신뢰성·독립 QA 및 Manager ACCEPT는 PR CI와 별개이며, 기존 Required Quality/E2E/Docker·GHCR 승인 경계를 유지한다.

# Changelog

## 0.130.0 (후보) — 프로젝트 공정·WorkArea 관리 단순화 (#762)

- 분류/전역 공정 카탈로그 등록 없이 Project 공정과 직접 소속 WorkArea를 관리하는 경로를 추가한다. 공정별 WorkArea 0개도 정상이며 기본 구역/Target을 만들지 않는다.
- 기존 공유 occurrence/WorkArea/매핑과 Task·설비·Target 참조는 원본 ID로 보존하고 직접 소속과 구분한다. Copy/Template·손실 방지·다관점 소비자와 사용자 안내를 동기화한다.
- PR CI 시작까지만 수행하며 원격 Full Required3/Trusted·Owner 승인·Main/GHCR/Release는 실행 증거 확보 전 NOT TESTED다. 정식 릴리스 승인은 없다.

## [0.124.0] - 2026-10-19

- PR #747 Full #3029.1 F730-011: 실제 Task Editor 저장·원본/URL 팝업 다음 3개 독립 시간대 Context를 검증하다 기본30초 Test Budget을 소진(Shard4)하였다. 원본 Trace를 근거로 해당 E2E 한 건만 유한45초를 적용하고 동일 Task/3시간대·Task revision/URL·Gantt·Context 종료 단언 및 전역 CI/Retry/Skip을 그대로 유지한다. 정확 원인과 시점·실제 미검증은 [#730 전용 실패 원장 §20](docs/ISSUE_730_FAILURE_ANALYSIS.md)에 보존하며 새 Full CI 이전에는 NOT TESTED다.
- PR #747 Full #3027.1의 #623 여섯 UI mutation 단일60초 Test budget 재발(F730-010): 실제 단계계측 body61.586초(준비20.790초)가 예산을 초과해 Shard3가 FAIL한 원인을 #730 누적 원장에 기록한다. 동일 Project·Task/Assignment의 4PATCH+2PUT, 원본 ID/revision+6·Gantt/조회0/양방향 복귀 단언을 모두 보존하고 **해당 E2E 한 건의 유한 제한만 실측 근거로90초 조정**한다. Global timeout/retry/skip/Assertions/CI workflow·제품 코드 불변이며 정확 새 Head Full CI 전 NOT TESTED.
- PR #747 Full #3025.1의 TypeScript TS2532(F730-009): #727 리소스 재시작 등록 검증에서 `find(...)`가 `undefined`일 수 있는 반환을 직접 역참조한 테스트 코드를 동일 원본 ID의 `toMatchObject({ registered: true })`로 보완한다. 원본 ID 미존재/등록 false를 계속 실패로 검증하며 TypeCheck·Fast Gate·Required 집계 파생 실패를 #730 전용 원장에 보존한다. F730-008 원본 조회와 CI 설정 불변, 새 Full CI 이전 원격 성과 NOT TESTED.
- PR #747 Full #3023.1의 리소스 멤버십 등록 후 canonical Project GET `ECONNRESET`을 #730 실패 원장 F730-008에 기록한다. 초기 seed/권한 API와 저장/원본 단언을 유지하면서 UI 저장 이후 동일 출처 browser GET·비식별 관측 및 리소스 조회 정상/오류·리다이렉트·형식 음성을 보강한다. 정확 TCP 근인 UNKNOWN, 새 Full CI/Trusted·Owner 판정 전 NOT TESTED, retry/timeout/제품 API 변경 없음.
- PR #747 Full #3022 후행 Task 물류 연결의 실제 browser 조회/오류 관측 누락과 #719 도움말 합성 fixture의 WBS 응답 경합을 보완한다. 원시 ID·revision·권한·geometry 단언과 기존 CI Gate를 유지하며 원격 최초 실패·소켓 근인 UNKNOWN·누적 로컬 결과를 같은 #730 실패 원장에 기록한다.

- PR #747 누적 보완: 원본 편집 callback의 Hook 의존성·최신 탐색 의도와 조회 POST 회귀 관찰기를 교정하고 Issue #730 단일 실패 원장에 원격 원인·재검증을 보존한다.

- Issue #730: 다섯 고정 관점의 동적 하위 축 구성기와 공통 조회 표·정확 상세, 개인 조회 상태 저장/복원 및 기존 원본/일정 복귀를 추가한다. 서버 고유 합계·typed 설비/System 형제·WBS 원본과 기존 KPI/Milestone/Resource 기능을 보존한다.
- DESIGN·UI/UX·화면/사용자 가이드·API 소비·테스트 계획을 동기화한다. 정식 게시 승인은 별도이며 PR CI 시작은 원격 검증 완료를 뜻하지 않는다.

## [Unreleased] — Issue #551 Milestone Timeline main 통합 (2026-10-12)

### Added

- Issue #551: 같은 Gantt 날짜축에 맞춘 앱 소유 compact Milestone Timeline capability를 준비하고 날짜·스크롤·레이아웃 동기화와 기존 Editor 진입을 제공한다. 기본 화면 전환은 #552에서 수행한다.

### Fixed

- Week 모드의 일요일 축과 ISO 주차 의미 차이를 월요일 locale로 정합화한다. 월별 부분 주 올림이 누적되는 상단 월 셀 대신 각 ISO 주가 포함하는 Gregorian 월·연도 범위를 표시한다.
- PR #560 CI 보완: Grid splitter 후 실제 Chart DOM 폭과 Core 내부 폭이 달라도 Timeline 좌표를 유지하고 cluster 날짜 guide·키보드 focus를 복원한다.

## [0.105.0] - 2026-10-10

### Added

- Issue #550: Milestone Dashboard의 독립 생성·관리 및 기존 Editor·관계·소속 진입. 412 반복 제출 방지와 관리 목록 전용 스크롤 높이.
- Issue #550 PR CI #2368.1 보완: 최신 main 통합에서 남은 관리 표 `Milestone 상세` 접근성 명칭, 빈 결과 한국어 조사, E2E의 `Milestone 검색` 선택자를 통일해 #463/#518/#550 회귀를 검증한다. domain/API/schema 변경 없음.
- Issue #550 PR CI #2373.1: 기능 required gate 모두 PASS, 신규 QA Final의 Issue/Refs 메타데이터 차단 확인. Work Packet AC1~AC11/문서·테스트 대응표와 PR 위험도·검토 진입을 명문화. 0.105.0 및 기능 실행 의미 불변.
- Issue #550 PR CI #2376.1: 세 required gate PASS, 자동 QA의 버전 파일 보호 차단을 별도 #595로 추적. 릴리스 버전·승인 정책은 변경하지 않음.
- Issue #550 재정렬: #595의 Main CI #2401.1 SUCCESS를 포함한 기준 main `26e72bbed046a6ad6721e1c3c19bda71ce42e570`로 PR #559를 정렬한다. 새 CI와 정확한 Head의 별도 AGENT 독립 QA·Manager 수용은 별도 확인한다.


### Fixed

- Issue #550 / corrective PR #626: #571 Editor ‘일정에서 보기’의 TASK_REVEAL SETTLED 후 가상화된 Grid 행 포커스 인계를 최신 DOM·revision·projection·Core/native 좌표로 재검증하여 제한된 RAF 내에서 복원한다. 기존 Resource→Gantt peer 복귀 E2E와 실제 Grid focus의 장기 유지 검증을 보강하며 사용자 조작 및 다른 모달의 포커스를 탈취하지 않는다. application 버전 0.105.0 유지, 정식 릴리스 증거는 아직 미확보.

## [0.104.4] - 2026-10-11

### Fixed

- Issue #572: native Grid 이름 편집의 단일 저장 요청과 확정 snapshot·표시 확인을 분리하고 실패 초안·IME·Tab/blur/focus의 비동기 경계를 보완한다. 기존 권한·revision·일정 및 Gantt 화면 상태 보존 계약을 유지한다.
- PR #612 Codex P2: 숨겨지거나 비활성인 일정 탭으로 돌아올 때 확정된 이름 표시를 다시 검증한다. Resources·Milestone 탭 왕복 Chromium 회귀 2건을 보강한다.

## [0.104.3] - 2026-10-11

### Fixed

- Issue #571 후속 Main CI #2504.1 시정: 필터 해제 후 `FILTER_RETURN`이 이전 120px bookmark로 새 native 180px 이동을 가로막던 경합을 보완한다. 필터 bookmark는 1회 복원만 수행하며 새로운 Core/native 정합 좌표가 생기면 `SUPERSEDED`로 종료한다. FILTER_RETURN의 native repair·settled scroll guard는 남기지 않고 PEER/PASSIVE stale rewind 보호는 유지한다.

## [0.104.2] - 2026-10-11

### Fixed

- Issue #571: Gantt viewport의 peer/metadata 복원과 명시 Task 이동을 단일 Coordinator로 중재한다. 최신 사용자 이동을 지연된 복원이 덮지 않도록 intent 세대·우선순위와 projection/geometry 완료 관측을 분리하고 부모의 중복 native 복원을 제거한다. 기존 Core instance·canonical/권한·Day/Week 탐색 계약을 유지한다.
- PR #610 / CI #2498.1 회귀 보완: 수평 Projection/Viewport 교착 분리, resize 시 stale peer 취소, native vertical scroll 비차단, physical-capacity preflight, admission receipt, 개발용 right-edge 진단 및 drag-edge single-flight 검증.
- PR #610 / CI #2499.1 후속: 초기·후속 Core payload 정합, 필터 해제 시 수평 bookmark와 현재 세로 clamp 보존, scale toolbar로 blur할 때 inline 이름 저장 누락 및 브라우저 fixture·입력 관찰 순서 회귀를 보완한다.
- PR #610 / CI #2500.1 후속: native Grid의 명시 시작일 이동 뒤 지연 복원이 이전 좌표를 재생하지 않도록 입력 권한을 갱신하고, Editor locate와 일반 닫기의 focus 소유권을 분리한다.

## [0.104.1] - 2026-10-10

### Fixed

- Issue #570 PR CI #2482.1: 같은 metadata-only 조회의 가로 위치 복원 뒤 늦은 native scroll 이벤트가 위치를 덮는 경합을 기존 스크롤 보호 경로로 보완한다. 실제 membership·geometry·revision 변경과 사용자 입력의 보호 해제를 유지하며 기존 metadata 저장 회귀를 재검증한다.
- Issue #570 PR CI #2480.1: 필터 뒤 자식 없는 Summary를 여는 동작이 Core 오류와 Gantt 복구·상태 유실을 유발하는 경로를 보완한다. 무필터에서도 구조가 바뀌면 행 ID 일치만으로 재투영을 생략하지 않아 마지막 dated 자식 이동 뒤 Summary bar를 제거한다. projection receipt의 조회 조건 변경 여부도 각 관찰 기준으로 갱신한다. 기존 필수 테스트와 CI gate는 유지한다.

- Issue #570: canonical Task/Link 갱신과 행·열 재투영의 변경 이유를 분리한다. 동일 membership의 metadata-only 변경에서는 불필요한 native filter/column 재설정을 방지하고 최신 revision·Core instance의 동기화만 적용한다. 실제 Core/DOM 정합성을 확인한 bounded projection receipt를 후속 viewport Coordinator에 제공한다. 형제 중간 삽입과 부모 삭제·신규 부모 생성이 함께 온 snapshot의 계층 순서를 보완하고 필터 초기화/scale 전환 뒤 사용자 Summary 접힘을 유지한다. 기존 Milestone 표시 호환과 서버 권한·revision 계약은 유지한다.

## [0.104.0] - 2026-10-10

### Fixed

- Issue #549 Main CI #2359.1: 사용자 휠 이벤트의 Core 반영 완료 이전 programmatic right-edge scroll을 발행해 늦은 wheel 이벤트가 이동 위치를 되돌리는 E2E 경합 보완. 휠 후 실제 Core/native 좌표 정합을 관측한 다음 기존 #367 축 확대 및 canonical/Link/instance 보존을 검증한다. 제품 로직·가드·버전 불변.

- PR #557 CI #2348.1의 #549 기술 E2E가 #530의 peer 복원 보호 상태에서 programmatic scroll을 새 사용자 입력으로 잘못 가정하던 회귀를 고친다. 실제 Chart wheel로 입력 의도를 전달한 뒤 #367 축 확장·Core instance/표시 행/Link/canonical 불변을 검사하며 timeout이나 필수 CI gate를 완화하지 않는다.

### Added

- Issue #549: Milestone Timeline 기반의 canonical 조회 원본, WBS 표시 집합, 프로젝트 전체 날짜순 Milestone 모집단, 표시 환경설정, 선택·member 강조를 분리한다. 설치 SVAR Core 2.7.3의 공개 동작과 단일 adapter·개발용 Chromium fixture로 후속 lane/행 분리의 호환성 gate를 정의한다. 기존 운영 Milestone 행·빠른 보기·서버 Gate/권한·데이터는 변경하지 않는다.

### Changed

- PR #557: v0.103.1 최신 main의 #530 peer viewport 복원, #568 Core trace, #569 좌표·기하 Adapter PoC 및 위험도 기반 QA 문서를 보존하며 #549 기능 기반을 통합한다. 기존 #549의 v0.103.0 예정 버전은 #538 main 발행과 충돌하여 v0.104.0으로 조정한다. #569 PoC의 제품 도입 DEFER 및 Week 월 헤더 의미 검증 필요성은 유지한다.

## [0.103.1] - 2026-10-09

### Fixed

- Issue #530 PR #581 CI #2325.1의 #463 E2E read→fill 경쟁을 보완한다. 정상 peer 복귀의 3-frame 완료 영수증을 resize/검색 이전에 확정하고, 실제 trusted 검색 입력이 진행 중 복원을 취소하는 별도 유한 RAF barrier 회귀를 추가한다. 기존 120/96·180/128·#530 fixed120/240/nested 검증과 제품·버전·CI gate를 유지한다.
- Issue #530 Main CI #2315.1의 기존 #525 E2E 좌표 경합을 보완한다. Grid Task 선택 후 늦게 끝나는 Core Chart 자동 reveal(실측 1581px)을 수동 native120px로 경쟁시키지 않고, 실제 비영점 public/Core·DOM 두 축 8연속 RAF 안정화 좌표를 원장으로 고정해 추가12RAF/일정↔리소스 복귀 strict 상태 보존을 검사한다. 제품/버전/필수 CI gate는 불변이다.
- Issue #530 PR #579 CI #2313.1 후속: 검색/필터 input·change를 명시적 사용자 intent로 수용해 대기 중인 peer viewport 복원을 React Projection 업데이트 전에 취소하고, 완료된 복원 가드도 무효화한다. 네이티브 Chart 보정의 settle 단계 예산과 이후 guard 단계 예산을 구분하며, hidden·취소로 정상 종료되는 요청의 guard를 인스턴스 동일성으로 정리한다. #463 필터 중 stale restore 영수증 방지와 #530 post-settle 반복 native-only reset의 Core/DOM 복귀를 strict E2E로 보강한다.
- Issue #530 Main CI #2311.1 후속 복원 안정화: SVAR 시간축 확장 시 native Chart의 실제 수평 capacity가 31px로 제한된 순간 Core120 복원 명령을 발행해 좌표가 Core/native31로 재덮이는 경합을 보완한다. Chart 물리 capacity가 target을 3프레임 연속 지원할 때만 명시 복원을 시작하고, Core/native 3프레임 정합 뒤 성공 receipt를 남긴다. 사용자/geometry 변화는 취소하며 bounded timeout·진단을 추가하고 기존 엄격한 #530 E2E를 유지한다. 배경화면 RAF 중지 시 독립 timer·visibilitychange로 기다림을 깨우고, timer wake/실제 native 보정은 3개의 연속 안정 프레임으로 계상하지 않으며 E2E receipt는 실제 안정화 이후 읽는다.
- Issue #530 PR #566 CI #2302.1 재보완: SVAR peer 복귀의 Core 좌표가 120px이나 실제 Chart DOM이 늦게 0px이 되는 현상을 native-first trace로 식별하고, 유효한 같은 viewport·물리 scroll capacity에 한정해 기존 복원 소유자에서 native 좌표를 최대 3회 재정합한다. Core 변경·사용자 입력·숨김·물리 capacity 부족 시 보정 취소 및 진단을 유지하며 E2E에서 실제 native-only 0 재현과 Core/DOM strict 복귀를 검증한다.
- Issue #530 동일 v0.103.1 Main CI 재보완: 명시적 Resource→일정 복원 이후 지연된 SVAR native scroll-chart(0)이 nonzero 120/240 좌표를 덮지 못하도록 유효한 같은 viewport 문맥에서 Event Bus intercept를 적용하고, 실제 Gantt 차트·그리드 내부 사용자 wheel/키보드/포인터와 범위·레이아웃 변경만 보호를 해제한다. Gantt 외부 Task Editor·툴바·타 패널 입력은 복원 보호를 유지한다. nested pop/clear와 사용자 좌측 끝 이동을 E2E로 검증한다.
- Issue #530 후속 PR #564: Resource→정확한 Task 일정→원래 보기 복귀 시 메타데이터-only Gantt 동기화가 보존한 이전 0 좌표를 명시적 peer viewport 복원(비영점) 이후 다시 덮는 경합을 해결한다. 명시적 복원 epoch로 오래된 요청을 무효화하고, 중첩 LIFO 복귀의 layout~queue/DOM 안정화 동안 metadata-only 캡처·적용을 보류하여 재진입한 0 좌표의 늦은 재적용도 차단한다. 입력·scope·API instance·geometry guard와 원래 Core/native 위치의 엄격한 불변식은 유지한다.
- E2E 회귀에 복원 직후뿐 아니라 12 animation frame 이후에도 공개 Core/native 위치가 유지되고, 나중에 `scroll-chart(0)` 재적용이 없다는 판정을 추가한다. 기존 반응형·키보드·권한·집계·Excel 검증과 CI gate는 유지한다.

## [0.103.0] - 2026-10-09

### Added

- Issue #538: 프로젝트 기준정보 사업부→제품→사업장/법인 연결 관계를 별도 권한으로 관리하고 종속 선택 및 서버 유효성 검증을 제공한다. 기존 Project 참조는 보존하고 확인된 조합만 migration 0024에서 연결한다.

### Fixed

- Issue #538 PR 회귀 보완: 새 프로젝트 생성에서 본문 바로가기 직후 활성 생성 방식 탭을 순차 Tab에서 즉시 제외하고 폼 진입 시 roving 탭 순서를 복원하여 키보드 탐색을 안정화한다.
- 메타데이터 저장 뒤 Gantt 비영점 스크롤 위치와 독립 E2E 서버의 읽기 전용 GET 일시적 연결 리셋 검증을 보완한다. 최신 main의 #519 Milestone 후보 ID 숨김 및 Resource KPI/Excel 보고·워크스페이스 변경을 보존한다.

## [0.102.3] - 2026-10-09

### Fixed

- Issue #530: Resource·Milestone drill-down 이동 기록마다 Gantt 공개 Core·DOM viewport 관측값을 보존하고, 원래 보기로 복귀할 때 같은 snapshot·instance·범위의 유효한 좌표를 복원한다. 오래된 복원과 새 사용자 입력의 충돌을 방지한다.

### Changed

- Issue #530: 공통 합성 fixture로 Domain·SQLite HTTP·UI·Excel의 원시 공수·고유 Assignment·scope 정합성을 비교하는 통합 회귀 검증과 사용자 가이드를 추가한다. 외부 ID 표시를 제거한 최신 #519 Milestone picker와 기존 회귀 검증을 보존한다.

## [0.102.2] - 2026-10-08

### Fixed

- Issue #495: Gantt/Grid, Task Editor, Milestone Dashboard, 필터, 물류·리소스 및 Template·Import/Copy/Export 안내의 사용자 표기를 `Milestone`으로 통일하고 접근성 이름·E2E·관련 문서를 동기화한다. Stage Gate 내부 판정과 Membership/Dependency/API/DB 의미는 유지한다.
- 기존 Excel 시트·고정 열 헤더와 JSON schema/key는 하위 호환을 위해 보존한다. 일반 완료 상태, CI 단계와 이동 이력의 `단계`는 용도에 맞게 유지한다.


## [0.102.1] - 2026-10-08

### Fixed

- Issue #519: Task/Summary 작업 정보 Milestone 후보에서 외부 ID·작업 ID 노출을 제거하고 이름·날짜·상태만 유지한다. 이름/externalId/taskId 검색, canonical 식별·선택 및 완료 잠금·접근성 계약은 유지한다. PR #547의 E2E 재검증을 위해 최신 main의 #130 Project Context 5폭×권한 조합을 폭별로 독립 실행하는 테스트와 #529 Resource Excel 보고를 함께 보존한다.

## [0.102.0] - 2026-10-08

### Added

- Issue #529: Resource Dashboard·Milestone·주/월 Resource Plan과 고유 Assignment 상세를 같은 조회 기준의 Excel 보고서로 확장한다. 기존 Export 옵션과 시트 구성을 보존한다.

### Fixed

- Issue #529: Resource Quality의 Milestone 미지정 선택 Assignment 원래 실효기간과 보고기간 교차값을 구별하고, Gantt peer 이동 시 SVAR 공개 Core/DOM 스크롤 좌표를 각각 보존한다. 원본기간 XLSX·1px 좌표 차이 회귀 검증을 추가한다.
- Issue #529: Excel Quality raw unset Assignment에 원본 실효기간 1,000,000일 한도를 적용하고, 보고서 확인창의 Task/WBS 범위를 이름과 안정 ID로 표시한다. PR 리뷰 지적과 회귀 테스트를 동기화한다.
- Issue #529: Resource 공수 조회의 `empty`는 `할당 없음`으로 표시하며, 명시적으로 설정한 0 M/D·M/M와 구분한다. #526 E2E는 Core/DOM의 안정화된 Gantt 스크롤을 기준으로 peer-view 상태 보존을 검증한다.
- Issue #524/#529: 공수 미설정 진단의 Assignment 상세와 조회 범위를 진단 원장에 맞춘다. 조회 기간 밖 배정은 원래 실효기간 근거를 표시하고 선택 공수 합계와 구별한다.
- Issue #529: 리소스·물류 화면에서 일정으로 돌아올 때 기존 Gantt viewport를 복원한다. 다른 조회 범위·원장·인스턴스의 오래된 복원 값은 적용하지 않는다.

## [0.101.2] - 2026-10-08

### Fixed

- Issue #514: Gantt 복귀 중 대기 복원이 Grid 선택의 작업 시작 일정 이동을 덮는 회귀와 날짜 없는 Summary의 임의 수평 이동을 수정한다. 일반 선택과 Context Menu의 위치 보존 계약을 유지한다.

## [0.101.1] - 2026-10-08

### Fixed

- Issue #518 최신 main 정렬: #528 Resource·Milestone drill-down의 context·원래 보기 복귀·중첩 navigation 상태를 보존하고, Gantt/Dashboard를 상위 peer tab으로 통합해 사용자 동작을 단순화한다.

- Issue #518 PR CI #2158: 개발용 #502 Gantt Demo Error Boundary probe의 React hydration 전 keyboard 입력 경쟁을 감지하도록 useEffect 완료 신호를 추가하고, 기존 실제 오류·재시도·포커스 복귀 E2E를 유지한 채 준비 완료 후 검증한다. 최신 main #527·#528 변경을 보존해 통합한다.

- Issue #518 PR CI #2154 후속: 화면의 Dashboard 제목을 상위 `Milestone 대시보드` 탭과 일치시키고, 삭제된 `Gantt` 하위 탭 및 기존 3개 peer 순서를 전제한 E2E를 실제 4개 상위 탭의 접근성/상태 보존 검증으로 수정한다.
- Issue #518: 프로젝트 상위 탭을 `일정 / Milestone 대시보드 / 리소스 / 물류 구성`으로 통합하고 중복 Gantt/Dashboard 중첩 탭 행을 제거해 Gantt 세로 작업 공간을 회복한다.
- Milestone 대시보드 전환에도 동일 Gantt instance·scope·viewport를 보존하고 Dashboard Task Editor가 숨겨진 일정 panel에 갇히지 않도록 공통 Dialog를 상위 Workspace로 옮긴다.
- 상위 tab 접근성/키보드·좁은 화면 수평 스크롤 및 기존 Dashboard/Gantt/Resource 회귀 E2E를 갱신한다.

## [0.101.0] - 2026-10-08

### Added

- Issue #528: Resource·Milestone·일정 간 임시 조회 범위를 전체 고유 Task·개인 Assignment 기준으로 연결한다. 동일 원장·출발 조건의 stale 검증, 원래 보기 복귀와 범위 해제, 최대 8단계 이동 기록과 기존 Task Editor·Gantt 상태 보존을 제공한다.

## [0.100.0] - 2026-10-08

### Added

- Issue #527: 주·월 Resource Plan에서 개인 근무일 Capacity와 선택 범위·Project 전체 계획 공수를 비교한다. 일별 Peak·개인별 초과·미설정 기여를 구별하고 동일 snapshot의 날짜·개인·Assignment 근거를 제공한다. 기간·표시 행 페이지와 기존 Gantt·Dashboard 상태를 보존한다.

## [0.99.0] - 2026-10-08

### Added

- Issue #526: 그룹→Milestone→개인, 그룹→개인→Milestone, 개인→Milestone 조회와 Group/Resource 비교표를 추가한다. 같은 snapshot의 그룹 자식 페이지·교차 상세·Milestone 선택/기준/제외 요약을 제공하고, 표시 페이지와 전체 합계 및 선택 작업 진척과 단계 전체 상태를 구별한다.

## [0.98.0] - 2026-10-08

### Fixed

- Issue #525: Resource 공수 `empty`(할당 없음)와 `configured` 0공수를 구분하여 빈 선택 범위를 확정된 계획 0공수로 오인하지 않게 한다.
- Issue #525: Resource Dashboard 필터·snapshot 전환 시 이전 KPI 상세/행 확장 상태를 해제하여 조건 복귀 때 숨겨진 상세가 자동 재개되지 않도록 한다.

### Added

- Issue #525: 기존 리소스 탭에 서버 raw KPI 기반 그룹·개인 Dashboard, 역할·등급·상태·기간 필터, M/D·M/M 표시와 동일 snapshot Task/Assignment 상세를 제공한다. 기존 개발 견적·역할 소계·단계 할당 상세와 Gantt 상태를 보존하고 stale·잘못된 선택·조회 한도를 구별한다.

## [0.97.0] - 2026-10-07

### Added

- Issue #524: 동일 SQLite read snapshot에서 Resource/Group×Milestone raw KPI를 조회하는 resource-dashboard API와 bounded 상세 API를 추가한다. 정규화 필터·활성 소속·Calendar fingerprint·stale 확인과 계산 전 예산 검증을 제공하고 기존 workload 응답을 보존한다.

## [0.96.0] - 2026-10-07

### Added

- Issue #523: 개인 Assignment와 고유 Task에 기반한 순수 Resource KPI 집계 계약, raw 계획 M/D·M/M, effective Milestone 분류와 미배정 진단을 추가한다.

## [0.95.1] - 2026-10-07

### Fixed

- Issue #491: 프로젝트 템플릿 저장 폼의 마지막 입력과 Footer 사이에 12px 간격을 확보해 focus outline이 action 영역과 겹치지 않도록 정돈한다. Footer의 취소·저장 action에도 12px 간격과 자연 wrap을 적용한다.
- 프로젝트 내보내기 Footer의 action 사이에 12px 간격을 적용하고, 좁은 화면의 기존 1열 배치를 유지한다.
- JSON Import의 스크롤 영역에 8px focus 여유와 scroll padding을 적용해 native keyboard focus의 outline이 잘리지 않도록 보완한다. 기존 표·body·Footer의 스크롤 역할을 유지한다.

## [0.95.0] - 2026-10-07

### Added

- Issue #492: Grid 작업 행과 Chart Task/Summary/Milestone hover에서 작업명과 canonical 시작일·종료일을 같은 Tooltip으로 표시한다. 일정이 없는 Summary는 Core 렌더링 anchor가 아니라 canonical 미설정 값 `—`를 표시한다.

### Changed

- 최신 main `d8d0bb3bab5d13ca68a6b319e116dec4ca24d48d`의 Issue #486 Resource Catalog draft handoff 보완과 application `0.94.3`을 보존한 뒤 #492 변경만 재적용한다.
- SVAR 공식 Tooltip API를 검토한 뒤 설치 2.7.3 PR CI에서 확인된 Milestone/WBS scope 누락과 Header Tooltip role 중복을 피하기 위해 기존 task selector 기반 app-owned delegated hover로 구현한다. Day/Week·readonly/edit·fullscreen·WBS scope에서 동일 canonical 정보를 표시하고 application version을 `0.94.3`에서 `0.95.0`으로 증가한다.

### Fixed

- PR CI Run #2023/#2026에서 확인된 Tooltip wrapper의 render-time ref/Hook lint 문제, Milestone·WBS scope content 누락, 기존 Header Tooltip과의 role 중복을 제거한다. Task Tooltip은 hover 중에만 app-owned DOM으로 존재하고 Header focus·scroll·영역 이탈 시 제거된다.
- PR CI Run #2028의 잔여 lint는 hover handler의 불필요한 manual memoization을 제거해 해소한다. viewport 밖 Milestone E2E는 제품의 scroll-dismiss와 Playwright auto-scroll 경합을 피하도록 scroll과 hover를 분리한다.
- PR CI #2040에서 확인된 #490/#456 Gantt horizontal/public viewport 회귀를 해소하기 위해 Tooltip 상태와 native listener를 전용 child layer로 격리한다. 이후 exact head PR CI #2043/#2067에서 quality/e2e/docker 전체 SUCCESS를 확보했으나 최신 main 전진으로 재검증한다.

## [0.94.3] - 2026-10-07

### Fixed

- Issue #486: Resource Catalog에서 401 후 보존된 Resource/Group/Profile 초안이 다른 편집 명령을 묵시적으로 가로채던 문제를 수정한다.
- 다른 편집 trigger는 `보존한 초안 확인`을 표시하고, 기존 초안 유지 또는 폐기 후 실제 요청한 리소스 추가/그룹 추가/프로필 편집으로 명시 분기한다.
- `보존한 초안 계속 편집`은 기존 draft의 직접 재개 경로로 유지하며 session/revision/If-Match/pending/Escape/focus 계약은 변경하지 않는다.

## [0.94.2] - 2026-10-07

### Fixed

- Issue #508: E2E 샤드 최적화 workflow의 기존 자동 PR 검색을 shell-safe Node helper로 분리하고 exact title만 중복 PR로 인정한다.
- 분석 proposal을 non-hidden `e2e-shard-proposal.json`으로 저장해 기본 artifact 업로드 정책에서도 30일 보존되도록 한다.
- PR 검색 helper의 직접 작성 오류 설명을 CI/CD 한글 작성 정책에 맞추고 lookup/workflow 회귀 검증을 보강한다.


## [0.94.1] - 2026-10-07

### Fixed

- Issue #490: 프로젝트 근무 규칙의 날짜·국가 선택·적용 입력에 40px 높이와 명확한 border·padding을 적용해 입력 경계를 식별하기 쉽게 한다.
- 프로젝트 설정 Footer action 간격을 12px로 확보하고, 탭의 focus outline을 위한 6px 여유를 둔다. 짧은 action의 내용 기반 폭과 좁은 화면의 자연 wrap을 유지한다.
- 공용 Workspace Dialog의 요청 처리 중 반복 native Escape가 잠금을 우회해 대화상자를 닫지 않도록 보완한다.
- 일정 geometry가 같은 canonical Project metadata 응답을 반영할 때 Gantt viewport를 보존한다. 실제 일정·표시 범위 변화와 사용자 스크롤에는 기존 동작을 유지한다.

## [0.94.0] - 2026-10-07

### Changed

- Issue #485: Resource Catalog의 Global Role을 수행 역할의 단일 Source of Truth로 확정하고 Task Editor의 별도 수행 역할 Select/필수 validation을 제거한다. Task assignment는 Resource/Group 참조와 allocation만 소유한다.
- compatibility `assignment_role` 컬럼과 API `role` 필드는 non-authoritative로 전환한다. migration `0023_deprecate_task_assignment_roles.sql`은 기존 값을 NULL로 정규화하고 role index/guard를 제거하며 신규 canonical 응답은 role=null이다.
- Resource workload, Milestone dashboard와 Excel 역할 분류는 현재 Global Role 집합을 사용한다. multi-role Resource의 역할 subtotal은 비가산이며 Grand Total은 assignmentId 기준 한 번만 합산한다.
- Project Copy/Template은 Task별 역할을 새로 복제하지 않고 Resource/Group assignment와 allocation만 보존한다. legacy template `assignmentRole`은 호환 읽기만 하고 instantiate 시 무시한다.
- latest main의 Issue #493 `0.93.0`을 보존하고 #485의 독립 MINOR release를 위해 application version을 `0.94.0`으로 증가한다.


## [0.93.0] - 2026-10-07

### Added

- Issue #493: Summary Task의 Description과 URL을 일반 Task와 같은 검증·저장 경로로 편집할 수 있다. 빈 Summary와 일정 산정 Summary 모두 지원한다.

### Changed

- 최신 main의 Issue #456 Task Editor 레이아웃·pending Escape·Gantt viewport 보완과 application `0.92.1`을 보존한 뒤 #493 변경을 재적용한다.
- Summary PATCH 직접 편집 allowlist를 name/Description/URL/명시 완료 단계 소속으로 확장하되 일정·진척·상태·Baseline의 자손 파생 read-only 계약은 유지한다.
- 하위 작업 추가·삭제에 따른 Summary 일정 재계산 뒤에도 메타데이터를 보존하는 Unit/SQLite/E2E 회귀를 추가하고 application version을 `0.93.0`으로 설정한다.

### Fixed

- PR CI Run #1992에서 공개된 Sharp High advisory(CVE-2026-96889, GHSA-wq5f-xc86-pv6w)에 대응해 Next.js의 호환 optional dependency 범위 안에서 lockfile의 Sharp closure를 `0.35.5` / libvips `1.3.4`로 갱신한다.
- 실패 Playwright artifact의 accessibility tree에서 Description/URL textbox와 저장값이 실제 존재함을 확인하고 reload 후 검증 locator를 실제 노출 role 기준으로 정합화한다.

## [0.92.1] - 2026-10-06

### Fixed

- Issue #456: Task Editor의 상태·진행률 내부 열 예산을 조정해 desktop에서 진행률 숫자가 오른쪽에 잘리는 문제를 수정한다.
- 요청 일정과 일정 모드를 하나의 의미 그룹으로, Description과 URL을 상세 정보 그룹으로 묶고 기존 설명 읽기 폭과 textarea resize를 유지한다.
- Footer의 짧은 명령에 일괄104px 폭을 강제하지 않고 action별 normal/pending label에 맞는 폭을 사용한다. 기존44px 클릭 영역과 최신 조회 좌측·취소/저장 우측 계약을 유지한다.
- Task Editor 저장 중 반복 Escape가 대화상자를 닫는 경로를 차단해 기존 pending 잠금 계약을 보강한다.
- Editor 진입 등 상위 화면의 렌더에서 같은 visible Task 집합의 Gantt 필터가 반복 적용되어 가로 스크롤을 초기화하는 경로를 보완한다. 실제 필터·범위·Task 집합 변경과 API 교체는 기존 필터 계약을 유지한다.
- 같은 보기에서 일정·계층·관계가 유지되는 metadata 저장 후 Gantt 가로 스크롤이 초기화되는 경로를 공개 viewport API로 보완한다. 실제 일정·범위 변화와 사용자 스크롤은 조건부 복원 대상에서 제외한다.
- Editor 관계·기준 일정 action의32px 최소 높이를44px로 확대하며 긴 label의 자연 wrap을 유지한다. 동적 탭·독립 저장·dirty/stale·server canonical 및 Gantt 상태 계약은 변경하지 않는다.

### Changed

- #456의 Task Editor A를 첫 소단위 PR로 개선한다. 설정·근무 규칙·인증 B는#490, 생성·복사·template·입출력·견적 C는#491의 후속 범위로 분리하며 미검증 표면을 완료로 처리하지 않는다.

## [0.92.0] - 2026-10-06

### Added

- Issue #464: JSON 1.0 호환을 유지하는 JSON 1.1 명시 단계 소속 교환, 보호된 Import preview/원자 commit, 전체 일정 JSON Export와 Excel 단계 보고를 제공한다.
- 전체 Project Copy·Template과 subtree/multi-root Copy에서 단계 Membership을 새 Task ID로 안전하게 remap하고 외부 소속 제외·상속 변화·완료 단계 경계를 명시적으로 검증한다.

### Changed

- latest main `d748046733ae2006580052a480c984ae1eb1fa2a`에는 #463가 병합되어 있으며, 해당 main의 #455/transport/필터 후속 보완을 보존해 #464를 재정렬하고 application version을 `0.91.0`에서 `0.92.0`으로 증가한다.
- JSON 1.1 preview는 advisory source calendar와 dependency로 source effective schedule을 재구성하여 동일 Export 재가져오기를 거짓 일정 변경으로 표시하지 않는다.

### Fixed

- Context Menu opening scroll settle 보완을 #463에서 승계하고, #464 키보드 회귀 검증은 실제 enabled root item 순서를 기준으로 수행한다.

## [0.91.0] - 2026-10-06

### Added

- Issue #463: 완료 단계의 전체 소속·선행 상태 기반 Ready/위험 KPI와 조회 범위의 개인 assignment 공수를 구분하는 readonly 대시보드/API 및 관련 물류 단계 정보를 제공한다.
- 대시보드 원인·소속 상세·리소스 조회를 기존 Editor와 일정에 연결하고, 기준일·revision·조건 변경에 맞춰 갱신한다. 일정과 대시보드 왕복 시 Gantt 인스턴스와 보기 상태를 보존한다.

### Fixed

- 완료 단계 대시보드의 물류·Resource 조건을 서로 다른 member에서 조합해 단계 관련성을 만들지 않고, 같은 일반 Task가 두 non-date 조건을 함께 만족할 때만 S에 포함한다.
- PR CI Run #1869에서 발견된 CSS Module의 전역-only selector를 전역 스타일 소유 위치로 이동해 Next.js production build와 Docker build의 동일 연쇄 실패를 제거한다. 최신 main의 #461/#462 회귀 보완은 유지하고 #463 변경만 재적용한다.
- PR CI Run #1941에서 opening-settle이 기존 #407/#418 회귀를 해소한 뒤, Chart bar menu의 baseline 재캡처가 Grid row로 surface를 바꾸는 새 회귀를 확인했다. 연결된 원래 trigger 또는 원래 grid/chart surface를 보존한 fallback을 사용해 실제 Chart scroll 닫힘 계약을 유지한다.
- slow query abort 후 직전 cached query로 복귀할 때 cache hit를 effect 진입 즉시 ready로 복원하여 불필요한 loading 잔류를 제거한다. 실제 network fetch·TTL focus catch-up·revision/catalog 검증은 유지한다.

- PR CI Run #1946에서 390px 단계 picker의 End 키 active option scroll이 requestAnimationFrame에 지연되어 geometry 측정과 경합하는 회귀를 확인했다. 열린 option DOM을 keyboard handler에서 즉시 scrollIntoView(nearest)하여 focus·active option 가시성 계약을 결정적으로 유지한다.

### Changed

- Logistics M/M의 무조건 20일 환산을 명시 query·유효 환경 설정·미설정(null) 정책으로 정합화하고 사용 기준·출처를 제공한다. 기존 물류 계획 M/D·진척·대상 ID는 보존한다.
- Application version을 `0.90.0`에서 `0.91.0`으로 증가한다. latest main의 #453 및 선행 #460~#462를 보존한 재정렬 PR이며 정식 릴리스는 게시하지 않는다.

## [0.90.2] - 2026-10-06

### Fixed

- Issue #455: 기준정보 항목의 이름·코드·정렬 input 경계와 focus·disabled 상태를 식별하기 쉽게 하고 추가 영역·목록 열 배분·행 action·header-firstrow 밀도를 정돈한다. 기존 범주/필터 초안·row별 저장·code/usage·권한/revision 계약을 유지한다.
- 최소960px 표와40px 입력·버튼을 적용해 짧은 행을5폭에서47px으로 유지한다. 현재 생성 대상과 canonical 갱신 후 미저장 입력 초기화 정책을 안내하고, 비밀번호 창의 native 초기 focus를 보강한다.
- 최신 main의 릴리스 운영 변경·문서를 보존해 누적 후보를 통합한다. 제품·의존성과0.90.2 version은 유지한다.

## [0.90.1] - 2026-10-06

### Fixed

- Issue #454: 물류 설비·시스템 유형 목록의 열 너비·행 밀도·사용 건수 정렬과 편집 dialog action 정렬을 정돈한다. 기존 유형 code·usage·필터·권한·revision 계약을 유지한다.
- 최소824px 표의 이름·코드·상태·사용·작업 열을 명시하고 좁은 화면의 키보드 focus에 필요한 가로 이동을 표 내부에서 처리한다. 짧은 한 줄 fixture는5폭에서47px이며 긴 값은 자연스럽게 줄바꿈한다.
- 수정·비밀번호 dialog의 pending 조작과 초점을 보호하고, 412 뒤 최신 목록 조회 실패/401 원인을 유지하며 열린 수정 초안의 명시 조회 복구를 제공한다.

## [0.90.0] - 2026-10-06

### Added

- Issue #453: 리소스와 리소스 그룹을 독립 탭의 전체 폭 목록으로 구성하고 탭별 검색·상태·스크롤 및 구성원 초안을 보존한다. 생성 dialog와 선택한 리소스의 프로필 명시 저장으로 상시 행 편집기의 밀도를 줄인다.

### Changed

- 기존 관리자 권한·카탈로그 revision·역할/등급·usage 및 구성원 저장 계약을 유지한다. Application version은 `0.90.0`이며 이번 작업 범위는 PR CI 시작까지다.
- 최신 main의 Lifecycle 운영 변경과 source-map-js 1.2.2 lockfile을 보존하여 후보를 재정렬한다.

## [0.86.0] - 2026-10-06

### Added

- Issue #461: Task/Summary 작업 정보에서 완료 단계의 검색·직접 지정·상속 복귀를 편집하고 Milestone 소속 작업 탭에서 명시 소속 초안을 원자 적용한다. Summary 일정은 파생 읽기 전용으로 유지한다.
- Milestone의 본인 상태와 소속 진척·Ready·선행 차단·수동 이벤트·완료 불일치 진단을 구분하고 명시 완료/재개 및 초안 보호를 적용한다.

### Fixed

- Issue #475: Generic Release Finalizer가 FINAL marker 없는 closed Issue merge를 historical boundary로 오인해 그 이전 pending lifecycle을 숨기던 문제를 수정한다. closed merge는 mutation 대상에서 제외하되 non-actionable ordering barrier로 보존해 same-Issue retry coalesce가 이를 가로지르지 못하게 하고, exact FINAL marker까지 탐색을 계속한다.
- PR #470 review: 새 리소스를 선택했다가 해제하면 남은 역할·투입 초안 때문에 false dirty 상태가 유지되던 문제를 선택된 리소스 기준 canonical 비교로 수정한다.
- PR #470 review: 외부 변경으로 Milestone이 일반 Task로 바뀐 뒤 다시 불러올 때 더 이상 존재하지 않는 `소속 작업` 탭이 활성 상태로 남지 않도록 작업 정보 탭으로 정규화한다.
- PR #470 review: Membership 보유 Project의 Excel 보존 차단 오류에 명시 source와 target의 public Task ID를 포함하여 API의 구조화된 진단 계약을 지킨다.

### Changed

- Application version을 `0.85.1`에서 `0.86.0`으로 증가한다. 최신 main의 #452 release-candidate lifecycle 보완과 선행 #460 Stage Gate 구현을 함께 보존하며 이번 요청에서 정식 릴리스를 게시하지 않는다.

## [0.85.1] - 2026-10-06

### Fixed

- Issue #452: Main CI에서 검증한 non-docs `ci-<SHA>` candidate를 Generic Release Finalizer 판정 전에 삭제하지 않고 lifecycle handoff까지 보존하도록 GHCR 수명주기를 정합화한다.
- `release_required=false` finalize에서만 exact temporary candidate를 fail-closed helper로 정리하고, release-required candidate는 formal exact-digest promotion에 사용하도록 유지한다.
- Generic Finalizer/Resume 및 수동 finalize 경로에 temporary package cleanup을 위한 최소 `packages: write` 권한·job-scoped token과 정적 회귀 검증을 추가한다. 정식 image build/promotion은 계속 `release-image.yml`에만 위임한다.
- PR #469를 최신 `main` 0.85.0 / Issue #460 변경 위로 재정렬해 Milestone Stage Gate 구현과 문서를 보존한다.
- 실패한 immutable `v0.83.4`와 미게시 작업 후보 `0.83.5`는 재사용하지 않고 corrective PATCH `0.85.1`에서 새 Main verified candidate와 정식 GHCR promotion을 다시 수행한다.
- Application version을 `0.85.0`에서 `0.85.1`로 증가한다.

## [0.85.0] - 2026-10-05

### Added

- Issue #460: Task/Summary의 단일 명시 완료 단계 소속과 Summary 상속을 일정 Dependency 및 WBS와 분리하여 저장한다. canonical snapshot에 직접·유효 소속·상속 출처 및 Milestone의 소속 작업 진척·Ready·선행 차단·완료 불일치 진단을 제공한다.
- 작업 기본 필드와 소속의 복합 PATCH 및 여러 소속 변경의 batch command는 기존 edit session·Origin·If-Match 검증 아래 하나의 transaction/revision으로 처리한다. Summary의 파생 일정·진척은 읽기 전용을 유지한다.

### Changed

- Milestone 완료 전환을 서버에서 재검증하고 완료 단계의 명시·유효 소속 및 Dependency 구조 변경에는 먼저 재개하도록 요구한다. 일반 Task 진척과 비구조 편집은 기존 계약을 유지하고 완료 상태를 자동으로 연쇄 변경하지 않는다.
- 신규 Task↔Milestone Dependency 생성을 제한하며 기존 mixed Link의 조회·일정·명시적 편집·삭제 호환성을 보존한다.
- 소속 보존이 아직 지원되지 않는 Import/Copy/Template/Excel 경로는 명시적인 데이터 유실 방지 오류를 반환한다. Import의 기존 고정 성공 응답을 실제 저장으로 표시하지 않는다. 후속 Issue #464에서 완전한 보존을 구현한다.
- Application version을 `0.83.4`에서 `0.85.0`으로 증가한다. 별도 열린 PR #346의 `0.84.0`과 중복을 피하며 이번 요청에서 정식 릴리스를 게시하지 않는다.

## [0.83.4] - 2026-10-05

### Fixed

- Issue #452: 리소스·물류 유형·프로젝트 기준정보 관리자 페이지의 공통 시작점과 인증 presentation을 맞추고 비밀번호 입력의 경계·정렬·오류 연결을 명시한다. 관리자별 세션·API·권한 계약을 유지한다.
- 물류 관리자 세션 만료 후 새 로그인 입력이 mount되기 전에 focus를 시도하던 타이밍을 보정하여 재인증 focus 정책을 실제로 적용한다.
- Secondary button의 전역 외부 margin을 제거하고 toolbar/form/footer/독립 CTA가 간격을 소유하도록 기존 소비자를 이관한다. 링크·KPI·Task Editor의 의도 배치는 유지한다.
- 관련 인증·geometry 회귀와 제품 설계·UX·테스트 계획 문서를 동기화하고 Application version을 `0.83.3`에서 `0.83.4`로 증가한다.

## [0.83.3] - 2026-10-05

### Fixed

- Issue #439: GHCR Release candidate의 실제 container 이름 `mastergantt-release-candidate`를 registry Project/Task API smoke allowlist에 추가하여 v0.83.2 Release Run #131의 deterministic usage 오류를 수정한다.
- Release workflow 호출 인자와 registry smoke allowlist의 container 이름이 다시 어긋나지 않도록 정적 회귀 테스트를 추가한다.
- 실패한 annotated `v0.83.2` tag는 이동·재사용하지 않고 same-Issue corrective PATCH `0.83.3`에서 exact Main verified candidate digest 검증과 GHCR promotion을 다시 수행한다.
- Application version을 `0.83.2`에서 `0.83.3`으로 증가한다.

## [0.83.2] - 2026-10-05

### Changed

- Issue #439: PR/Main/Release의 checkout, Node/npm, Playwright, Next build cache, Docker Buildx/build-push setup 비용을 동일 JSONL/Step Summary 형식으로 계측한다.
- npm download cache는 OS/arch/Node/lockfile key와 exact hit/miss를 기록하고 `npm ci` 및 `node_modules` 비캐시 계약을 유지한다. Playwright browser cache는 baseline 10회 전에는 활성화하지 않는다.
- baseline analyzer를 workflow/event/job/metric별로 분리하고 서로 다른 successful run ID 10개 이상을 Phase 2 진입 기준으로 사용해 matrix shard와 rerun이 표본 수를 부풀리지 않도록 한다.
- cache miss에서도 기존 required quality/E2E/Docker gate를 그대로 실행하고 cache/artifact에 secret, runtime DB, test PASS evidence를 저장하지 않는 안전 계약을 문서·회귀 테스트로 고정한다.
- Application version을 `0.83.1`에서 `0.83.2`로 증가한다.

## [0.83.0] - 2026-10-05

### Added

- Issue #415: Excel 내보내기에 선택적 Resource Effort Summary/Detail을 추가해 역할별·개발자별 계획 M/D·M/M과 assignment grain 상세를 제공한다.
- Resource workload detail에 Calendar/range clipping이 반영된 canonical `effectiveWorkingDays`를 추가한다.

### Changed

- Excel 공수 견적은 #414 workload 서비스와 동일한 Project revision/range/`RESOURCE_MD_PER_MM` 기준을 재사용하며 assignmentId로 중복을 제거하고 여러 Group은 비가산 목록으로 표시한다.
- M/M 기준이 없거나 공수가 미설정된 경우 0으로 환산하지 않고 명시적인 미설정 상태를 유지한다.
- 기존 Gantt/Tasks/Project/Dependencies/Logistics 시트 순서와 Origin/If-Match/formula injection 보호를 유지하고 Application version을 `0.82.0`에서 `0.83.0`으로 증가한다.


## [0.82.0] - 2026-10-05

### Added

- Issue #430: Task/Summary Cut에서 source subtree 내부 Dependency는 허용하고 subtree 경계를 넘는 incoming/outgoing Dependency만 제한하는 boundary-aware 정책을 추가한다.

### Changed

- Context Menu `Cut`, `Ctrl/Cmd+X`, cut clipboard Paste와 server `reparent`가 동일한 Dependency boundary 판정을 사용하며 내부 Link의 ID/endpoints/type/signed lag를 이동 후에도 그대로 보존한다.
- 독립적으로 linked된 Paste anchor의 before/after 배치는 허용하되 linked leaf의 child 전환, Delete/Indent/Outdent/Convert 및 #378/#384 Copy 보호 정책은 유지한다.
- Unit/frontend model/SQLite service/Chromium 회귀와 Requirements/API/Scheduling/Relations/UX/Test Plan 문서를 동기화하고 Application version을 `0.81.0`에서 `0.82.0`으로 증가한다.

## [0.81.0] - 2026-10-05

### Added

- Issue #414: 기존 Resource workload에 PI/개발자/설비 담당/역할 미지정 수행 역할별 M/D·M/M subtotal과 `개발 견적` preset, 수행 역할·개발자 등급 drill-down을 추가한다.
- Resource Task detail에 canonical 진행률·상태/지연·일정과 allocation 기간/투입률, Resource 개발자 등급을 함께 표시한다.

### Changed

- #56의 Calendar/allocation 기반 계획 공수 산식과 assignmentId Grand Total dedup을 유지하면서 `assignment_role`을 분류 축으로만 확장한다. 역할 미지정은 Global Role에서 추정하지 않는다.
- 지연 판정은 #188 물류 대시보드와 동일한 Project timezone 기준 `progress < 100 && end < asOfDate`를 사용하며 progress/status는 계획 공수를 변경하지 않는다.
- Application version을 `0.80.0`에서 `0.81.0`으로 증가한다.

## [0.80.0] - 2026-10-04

### Added

- Issue #413: Task의 개인 Resource assignment에 수행 역할 `PI | DEVELOPER | EQUIPMENT_OWNER`를 저장하고 역할 우선 후보 필터 및 Resource별 역할 선택 UI를 추가한다.
- migration `0021_task_assignment_roles.sql`로 nullable `assignment_role`과 role membership/role-delete DB guard를 추가한다.

### Changed

- assignment target DTO가 Resource Global `roles`를 제공하고 Project assignment 응답/Project Copy/Project Template이 수행 역할을 보존한다.
- 사용 중인 Global Resource Role 제거는 Project/Task usage와 함께 `RESOURCE_ROLE_IN_USE`로 fail-closed한다. 역할 추가는 기존 사용 중 역할을 삭제하지 않는 diff 기반 갱신으로 처리한다.
- 역할 미지정 기존 assignment는 추정 backfill 없이 `NULL`로 유지하며 #56 allocation·Calendar·M/D·M/M 산식은 변경하지 않는다.
- Application version을 `0.79.2`에서 `0.80.0`으로 증가한다.

## [0.79.2] - 2026-10-04

### Fixed

- Issue #426: Resource Catalog의 Resource/Group pane을 정보량에 맞는 content-aware 비율로 재배치하고 중간 폭에서는 조기에 vertical stack하여 역할·등급·행 action 때문에 Resource identity가 collapse하는 회귀를 수정한다.
- Resource row를 Identity / Profile(현재 개발자 등급·Global 역할 요약 및 편집) / Lifecycle·Delete action으로 구분하고, 검색·생성·목록 geometry와 Group 구성원 footer의 `닫기` 좌측 / `구성원 저장` 우측 action hierarchy를 복구한다.
- #288의 개발자 등급 읽기 표시와 #412의 `전역 역할: 없음` 표시·역할 PATCH draft 보존을 유지하면서 390/768/1024/1440/1600px Chromium geometry 회귀와 관리 화면 공통 설계·QA 지침을 추가한다.
- 최신 main의 #418 scoped Header/Row add continuity를 보존하고 Application version을 `0.79.1`에서 `0.79.2`로 증가한다.

## [0.79.1] - 2026-10-04

### Fixed

- Issue #418: Workspace WBS 범위에서 native Grid Header `+`와 Row `+`의 의미를 scope-relative resolver로 통합한다. scoped Header는 active Summary root의 immediate child를, root/descendant Row는 해당 작업의 child를 생성하며 일반 Task first-child Summary 전환과 Milestone 차단을 기존 canonical 서버 계약으로 유지한다.
- canonical Gantt sync 뒤 `filter-tasks`를 같은 직렬 queue에서 적용하고 native add 전후 scroll/focus를 복원해 성공 저장 중 Grid 전체가 순간적으로 비거나 위치가 튀는 중간 상태를 제거한다. active scope와 동일 ProjectGantt/API instance, #412 Resource 역할 모델, #409 Relation Editor 식별자 검색 및 #416 Week Header 표시를 유지한다.
- 실제 SVAR Header/Row control, Milestone disabled semantics, requestAnimationFrame continuity probe와 pure intent Unit 회귀를 추가하고 Application version을 `0.79.0`에서 `0.79.1`로 증가한다.

## [0.79.0] - 2026-10-04

### Added

- Issue #412: Resource에 전역 역할 `PI`, `DEVELOPER`, `EQUIPMENT_OWNER`의 0..N 프로필을 추가하고 Resource Catalog 관리자 화면에서 다중 선택·표시할 수 있다.
- migration `0020_resource_roles.sql`로 Resource↔Role M:N을 저장하며 stable role CHECK, 중복 PK, Resource 삭제 cascade와 role→resource 조회 index를 추가한다.
- Resource Catalog create/update/response에 `roles`를 추가하고 기존 관리자 session·Origin·strong `If-Match`·catalog revision 계약을 유지한다.

### Changed

- 전역 `DEVELOPER` 역할과 `developerGrade`는 독립적으로 유지하며 역할 지정/해제가 등급을 자동 생성·삭제하지 않는다. 기존 #288의 Project System developer 신규 배정 시 등급 규칙은 변경하지 않는다.
- Resource Group 구성원 화면에는 현재 Resource 역할을 참고 정보로 표시하지만 membership, Task assignment, Project Equipment/System role, Calendar를 자동 변경하지 않는다.
- 최신 main의 #409 Relation taskId 검색 회귀 수정을 보존하고 Application version을 `0.78.1`에서 `0.79.0`으로 증가한다.

## [0.78.1] - 2026-10-04

### Fixed

- Issue #409: Context Menu `Copy ID`가 복사하는 canonical `taskId` UUID를 Relation Editor의 관계 추가 검색에서 직접 찾을 수 있도록 작업명·외부 ID·작업 ID 통합 검색을 추가한다.
- Relation Editor 후보/선택 상태에서 `externalId`와 `taskId`를 각각 `외부 ID`, `작업 ID`로 명확히 구분해 표시한다.
- taskId로 후보를 검색해도 Dependency Link 저장은 기존 `predecessorExternalId / successorExternalId` 계약을 유지하며 API/DB/Scheduling schema는 변경하지 않는다.
- 최신 main의 #416 Week Header 근무 가능 일수와 기존 #299/#407/#370 계약을 보존하고 Application version을 `0.78.0`에서 `0.78.1`로 증가한다.

## [0.78.0] - 2026-10-04

### Added

- Issue #416: Gantt Week Header의 기존 ISO `Wxx` 아래에 현재 Project Calendar 기준 실제 근무 가능 일수를 `N일` secondary text로 상시 표시해 여러 주의 capacity를 즉시 비교할 수 있게 한다.

### Changed

- #316의 canonical `workingDays`와 app-owned Week date class/MutationObserver lifecycle을 그대로 재사용하고, 요일별 근무 위치·공휴일명·비근무 사유는 기존 hover/focus Tooltip에서 확인하도록 정보 계층을 유지한다.
- 최신 main의 #299 Chart vertical DnD를 보존하면서 기존 ISO Week formatter, Week `cellWidth=68`, Day/Week 전환, Gantt/API instance, Scheduling/API/DB/revision 계약을 변경하지 않으며 390/768/1024/1440px Header geometry 회귀를 추가한다.
- Application version을 `0.77.0`에서 `0.78.0`으로 증가한다.

## [0.77.0] - 2026-10-04

### Added

- Issue #299: Gantt Chart의 Task/Summary/Milestone bar를 수직 Drag & Drop하여 같은 parent의 visible sibling 앞/뒤로 재정렬할 수 있다.
- vertical gesture는 axis lock 후 기존 수평 일정 이동/resize와 분리되고 protected hierarchy command에 정확히 한 번 저장된다. drop indicator와 긴 프로젝트 edge-scroll을 제공하며 reload와 후속 Task mutation에서도 canonical 순서를 유지한다.

### Changed

- 최신 main의 #300 Grid persistence, #335 linked same-parent reorder, #399/#407 subtree scope·scoped add, #384 selection, #367 timeline, #370 start-date quick-edit 계약을 보존한다.
- SVAR React Gantt 2.7.3 Chart의 X축-only bar drag 경계를 public `drag-task(top)` feedback과 server-authoritative `task-commands` bridge로 보완한다.
- Application version을 `0.76.1`에서 `0.77.0`으로 증가한다.

## [0.76.1] - 2026-10-04

### Fixed

- Issue #407: #399 Workspace 범위 탭에서 scope 여부만으로 모든 native Grid `+`를 차단하던 회귀를 수정해 scoped root/descendant의 유효한 Child Task 추가를 다시 허용한다.
- 행별 add 가능 여부를 subtree/milestone/권한 기준으로 판정하고 Context Menu Child/요약 작업 추가, 일반 Task first-child Summary 전환과 동일 canonical mutation 계약을 유지한다.
- scoped header/root-level add, root sibling/Outdent/Paste/DnD scope 탈출, Milestone child, readonly/mutation lock 및 #399 notification geometry 선제 차단을 유지하면서 #370 Date Picker와 #335 linked same-parent sibling reorder 계약을 보존한다.
- Application version을 `0.76.0`에서 `0.76.1`로 증가한다.

## [0.76.0] - 2026-10-04

### Added

- Issue #370: Project Workspace Grid의 `시작` 셀에서 Task/Milestone 시작일을 single click Date Picker로 빠르게 변경할 수 있다.
- getter-only `projectStart`는 서버 확정 effective `start` 표시를 유지하고, application-owned `input[type=date]` overlay가 선택 날짜를 기존 dependency-aware Task PATCH의 requested start 입력으로 전달한다.
- Summary/readonly/mutation lock 차단, Enter/Space keyboard open, Escape/focus restore, 실패 시 canonical 일정 유지 및 전용 Unit/Chromium E2E를 추가한다.

### Changed

- Grid 다중 선택 흐름에서 start-cell pointer intent를 보존하고 row selection을 먼저 확정한 뒤 현재 `projectStart` cell을 다시 찾아 Date Picker를 연다.
- 최신 main의 #335 linked-subtree sibling reorder, #399 Workspace 범위 탭, #384 다중 선택/복사, #367 timeline 확장, #303 Task status 계약을 보존한다.
- Application version을 `0.75.0`에서 `0.76.0`으로 증가한다.

## [0.75.0] - 2026-10-03

### Added

- Issue #335: Dependency Link가 연결된 Task/Milestone과 linked descendant를 포함한 subtree도 같은 parent 안에서는 Context Menu `Move Up/Down` 및 Grid `before/after`로 sibling order를 변경할 수 있다.

### Changed

- sibling reorder는 Link ID/source/target/type/lag와 requested/effective schedule 및 #303의 Task status/progress를 변경하지 않고 기존 `task-commands` transaction에서 siblingOrder와 revision만 확정한다.
- 다른 parent로 이동하는 Grid DnD/`child`, Indent/Outdent, Cut/Paste, Delete, Convert의 기존 Dependency guard는 유지한다.
- #399 Workspace WBS 범위 탭과 #303 Task status/progress 계약을 보존하고, 기존 Context Menu E2E의 linked Move 기대값을 새 정책으로 갱신하며 Application version을 `0.74.0`에서 `0.75.0`으로 증가한다.

## [0.74.0] - 2026-10-03

### Added

- Issue #303: Task/Milestone에 `not_started / in_progress / completed` 상태를 추가하고 진행률 100%와 완료 상태를 원자적으로 양방향 동기화한다.
- 완료된 Task/Milestone 및 derived progress가 정확히 100%인 Summary의 Grid 작업명에 취소선을 표시한다.

### Changed

- 최신 main의 #258 관계 Task 편집, #368 요청 종료일, #384 다중 Copy, #399 Workspace 범위 탭 계약을 유지한 채 Task status를 canonical API/SQLite snapshot에 포함한다.
- Migration `0019_task_status.sql`은 기존 progress를 기준으로 status를 deterministic backfill한다.
- subtree Copy는 명시적 status를 보존하고 Project Template instantiate 응답도 canonical status를 포함한다.
- Application version을 `0.73.0`에서 `0.74.0`으로 증가한다.


## [0.73.0] - 2026-10-03

### Added

- Issue #399: Project 일정 View에 `전체 프로젝트`와 여러 Summary subtree를 같은 화면에서 전환하는 compact WBS 범위 탭을 추가한다.
- Summary 범위 탭은 중복 생성 없이 재활성화하며 닫기, Arrow/Home/End/Delete keyboard, 한 행 horizontal overflow와 scope별 search/filter state를 지원한다.

### Changed

- #373의 `최상위로 열기` 기본 동작에서 `window.open`/popup blocker 의존을 제거하고 동일 ProjectGantt instance에서 `viewRootTaskId + filter-tasks` 범위만 변경한다.
- milestone/scoped/missing native add는 ProjectGantt의 native click capture 경계에서 canonical row/task를 확인해 SVAR target handler 전에 차단하고 feedback만 발행한다. 정상 add는 기존 SVAR/서버 mutation 경로를 유지해 invalid command의 visibility/focus scroll side effect 자체를 제거한다.
- 기존 `?rootTask=` deep link/reload/direct-entry와 실제 browser tab 간 revision freshness, canonical snapshot/Dependency/hierarchy guard 및 권한·If-Match·revision 계약을 유지한다.
- 최신 main의 #403 Project List column layout, #367 Timeline 동적 확장, #390 Copy ID 및 #364 clipboard compatibility를 보존한다.
- Application version을 `0.72.0`에서 `0.73.0`으로 증가한다.

## [0.72.0] - 2026-10-03

### Added

- Issue #367: Gantt Chart를 오른쪽으로 탐색할 때 공개 `scroll-chart.left`/`resize-chart.width`를 기준으로 남은 timeline 폭을 판정하고, 고정 start/open end의 SVAR public resize path로 미래 날짜 scale을 viewport 기반 chunk로 반복 확장한다.
- 최초 range가 viewport보다 짧으면 Core의 resize expansion과 추가 future buffer를 사용하고, canonical sync/Day·Week 전환 후에도 사용자가 확보한 future end 이상을 복구한다.

### Changed

- Day Header/timeline cell 폭을 44px에서 36px로 줄여 동일 화면에서 더 많은 날짜를 표시하며 Week 68px, 숫자-only Header와 Day/Week Tooltip 계약은 유지한다.
- Timeline 확장은 React `end` prop을 반복 변경하지 않아 Core store re-init을 피하고, Gantt/API instance, scroll/tree/column/filter/selection/fullscreen과 Project Scheduling/API/DB/revision 계약을 보존한다.
- PR CI #1496.1/#1572.1/#1575.1 분석에서 `area`를 수평 날짜 범위로 오해한 구현과 end-prop 기반 재초기화 위험을 제거했다. #1575.1의 #373 scoped filter 회귀 증거를 반영해 public resize expansion으로 설계를 전환한다. PR CI #1579.1/#1584.1/#1587.1에서는 #373 회귀가 해소된 것을 확인했고, SVAR horizontal virtualization에서 특정 Day 날짜나 `W38`이 반드시 DOM에 복귀한다고 가정하던 E2E를 동일 instance의 Day 숫자-only/Week `Wxx` scale 복원과 반대 scale cell 제거 검증으로 바로잡는다.
- 최신 main의 Issue #403 Project List 날짜 열 레이아웃 및 Issue #390 Copy ID 기능을 보존하고 Application version을 `0.71.1`에서 `0.72.0`으로 증가한다.

## [0.71.1] - 2026-10-03

### Fixed

- Issue #403: Project List의 생성/최근 변경 datetime이 인접 열을 침범하지 않도록 percentage 합계 기반 폭 배분을 명시적 `colgroup` column budget으로 전환하고 날짜 metadata의 최소 폭을 확보한다.
- 프로젝트명·사업부·제품·법인/사업장·상태·소유자·설명·날짜·Row Action의 역할을 fixed/flexible column으로 분리하고, 좁은 화면에서는 기존 table-owned horizontal scroll을 유지한다.
- 390/768/1024/1440/1600px에서 긴 metadata, browser locale/timezone 날짜, header/body alignment, sibling cell geometry, document/table overflow를 검증하는 Chromium 회귀를 추가하고 공통 UI/UX·QA 설계 기준을 동기화한다.
- Application version을 `0.71.0`에서 `0.71.1`로 증가한다.

## [0.71.0] - 2026-10-03

### Added

- Issue #390: Grid/Chart 작업 Context Menu에 `Copy ID`를 추가해 Task/Summary/Milestone의 canonical `taskId`를 OS clipboard에 복사한다.

### Changed

- readonly·mutation lock·Dependency 연결 여부와 무관한 조회성 action으로 동작하며 #384의 Task Copy/Paste clipboard·선택 집합과 Project revision을 변경하지 않는다.
- #364의 공통 clipboard compatibility를 재사용하고, modern 권한 거부 또는 자동 복사 최종 실패 시 수동 복사 Dialog를 제공한다.
- CI #1536.1의 E2E URL 정규식 parse 오류를 제거하고 latest main 기준 회귀를 다시 검증한다.
- Application version을 `0.70.2`에서 `0.71.0`으로 증가한다.


## [0.70.2] - 2026-10-03

### Fixed

- Issue #364: Project List/Workspace의 프로젝트 링크 복사가 secure-context Clipboard API에만 의존해 내부망 HTTP에서 자동 복사되지 않던 회귀를 수정한다.
- modern Clipboard API가 없거나 insecure context인 경우 사용자 click activation 안에서 legacy copy 호환 경로를 시도하고, 실제 성공한 경우에만 성공 안내를 표시한다.
- modern Clipboard API가 권한 거부/reject된 경우 legacy로 우회하지 않고 기존 수동 복사 모달을 유지하며, URL/권한/navigation/revision/Gantt 상태 계약은 변경하지 않는다.
- `plain.gantt.test` production HTTP transport에서 real browser legacy copy 경로를 검증해 localhost secure-context/mock만으로 HTTP 회귀가 통과하지 않도록 한다.
- Application version을 `0.70.1`에서 `0.70.2`로 증가한다.

## [0.70.1] - 2026-10-03

### Fixed

- Issue #366: #331에서 이미 수정된 Resource Catalog의 코드 입력·개발자 등급 컨트롤 overlap 해결책을 현재 main 기준 회귀 계약으로 직접 고정한다.
- 허용 최대 길이 64자 코드와 개발자 등급 선택 상태에서 390/768/1024/1440px 실제 input/select geometry, form bounds, document overflow 및 기존 Tab 순서를 Chromium으로 검증한다.
- Resource Catalog runtime CSS/API/DB/auth/session/revision/If-Match 계약은 변경하지 않으며 Application version을 `0.70.0`에서 `0.70.1`로 증가한다.

## [0.70.0] - 2026-10-03

### Added

- Issue #340: Task Editor 리소스 탭을 담당 리소스와 리소스 그룹의 compact section으로 분리하고 1024px 이상에서 Resource 쪽을 더 넓게 사용하는 content-aware 2-pane 레이아웃을 제공한다.
- 리소스/그룹 단일 유형 필터에서는 선택 pane이 전체 폭을 사용하며, 선택 Resource의 투입 시작/종료/투입률은 바로 아래 detail 영역에서 가용 폭을 사용한다.
- pane별 표시/전체 건수와 등록 없음/필터 결과 없음 상태를 구분하고 readonly에서는 현재 Task에 실제로 표시 가능한 할당 대상만 집계한다.
- 390/768/1024/1440px layout·overflow·필터 전환·allocation/Group 분리와 readonly 집계 Chromium 회귀를 추가한다.
- Assignment API, Project/Catalog revision, If-Match, 401/412, dirty/stale 및 canonical snapshot 계약은 변경하지 않는다.
- Application version을 `0.69.0`에서 `0.70.0`으로 증가한다.

## [0.69.0] - 2026-10-03

### Added

- Issue #343: Project List에 사업부, 제품, 법인/사업장을 독립 column으로 표시하고 #289의 canonical Project summary 표시명 계약을 재사용한다.
- 미지정 값은 `미지정`, 비활성 기준정보는 기존 표시명을 유지한 `(비활성)` 의미 텍스트로 표시하며 긴 이름은 한 줄 ellipsis와 `title` 전체값 접근 경로를 제공한다.
- native table semantics, 프로젝트명 primary Link, 상태 변경, 검색/필터, Row Action과 좁은 화면 table 내부 horizontal scroll 계약을 유지하고 관련 Unit/E2E 회귀를 보강한다.
- API/DB/Scheduling/SVAR 계약은 변경하지 않으며 Application version을 `0.68.1`에서 `0.69.0`으로 증가한다.

## [0.68.1] - 2026-10-03

### Fixed

- Issue #339: Task Editor Footer가 전역 `.secondary-button`의 page-level 상단 margin을 상속해 Reload/Cancel만 Save보다 아래로 밀리던 UI 회귀를 수정한다.
- Footer가 spacing을 소유하도록 세 action의 margin, control height, padding, line-height와 box sizing을 동일 geometry로 정규화하고 390/768/1024/1440px Chromium geometry 회귀를 추가한다.
- 390px wrap에서는 Reload 독립 행을 허용하면서 Cancel/Save 정렬과 전체 action 높이를 유지하고, 기존 stale/disabled/saving/readonly 및 Task 저장·revision 계약은 변경하지 않는다.
- Application version을 `0.68.0`에서 `0.68.1`로 증가한다.

## [0.68.0] - 2026-10-02

### Added

- Issue #384: Gantt의 checkbox·Ctrl/Cmd·Shift 다중 선택 집합을 Copy/Paste하고 canonical hierarchy 순서로 여러 root 및 전체 자손을 복제한다.
- 내부 Dependency를 새 Task/Link ID로 재매핑하며 외부 Link 제외, 단일 Cut/Edit/Delete/Move 경계, 기존 일정 재계산·원자성·권한·revision 계약을 유지한다.
- 기존 단일 Copy API와 호환되는 `taskIds` 계약과 selection/filter/clipboard 및 SQLite·Chromium 회귀 검증을 추가한다.

### Fixed

- SVAR가 우클릭 pointer gesture 중 row DOM을 교체해 contextmenu target이 조상으로 재지정되는 경우 pointerdown Task ID로 현재 canonical row를 다시 resolve해 작업 메뉴를 안정적으로 연다.
- 리소스 캘린더 서버 충돌 summary focus를 `setState` 직후 단발성 `requestAnimationFrame`에 의존하지 않고 실제 React commit 이후 effect에서 적용해 CI 부하에서도 접근성 focus 계약을 안정적으로 유지한다.
- PR review 보완으로 selection checkbox의 task shortcut을 Copy/Paste로 제한하고, keyboard Context Menu 종료 시 실제 checkbox trigger로 focus를 복원한다.
- Application version을 `0.67.2`에서 `0.68.0`으로 증가한다.

## [0.67.2] - 2026-10-02

### Changed

- Issue #332: 프로젝트 기준정보 관리자에서 인증, 범주, 항목 추가, 목록 영역을 compact flat surface와 divider로 명확히 구분한다.
- 사업부/제품/사업장·법인 목록에 semantic column header와 상태/사용 표시를 추가하고, `전체 / 활성 / 비활성` client-side 상태 필터 및 필터별 empty state를 제공한다.
- 상태 필터는 category 전환 뒤에도 유지하며 필터 조작만으로 catalog mutation/revision 변경을 발생시키지 않는다.
- 390/768/1024/1440px에서 document overflow 없이 좁은 화면의 표만 내부 수평 스크롤되도록 Chromium 회귀를 추가한다.
- Project Master 인증/session/Origin/If-Match/CRUD 의미는 변경하지 않는다.
- Application version을 `0.67.1`에서 `0.67.2`로 증가한다.

## [0.67.1] - 2026-10-02

### Fixed

- Issue #331 release recovery: immutable `v0.65.1`의 Release quality가 동일 #373 cross-tab loading race로 두 번 실패한 경우 기존 tag를 이동·덮어쓰지 않고, later same-Issue corrective merge의 Green main CI와 동일/강한 validation scope로 lifecycle을 승계할 수 있도록 Generic Release Finalizer를 보강한다.
- Formal release 상태를 tag 없음/미실행/진행 중/성공/실패로 판별하고, 진행 중 release는 중복 mutation 없이 DEFERRED하며, completed non-success release만 corrective supersession 후보로 취급한다.
- Cross-tab durable revision announcement는 listener 설치 후 localStorage를 병합하고 authoritative GET이 전진하지 않는 stale durable target은 폐기해 초기 loading race와 영구 stale revision 반복을 함께 방지한다.
- Application version을 `0.67.0`에서 `0.67.1`로 증가한다.

## [0.67.0] - 2026-10-02

### Added

- Issue #385: Project Workspace의 `더보기 → 가져오기 (JSON)`에서 문서화된 JSON 파일을 선택해 server-side Preview 후 Commit할 수 있는 JSON Import 진입점을 추가한다.
- `POST /api/projects/{publicId}/imports/preview`와 `POST /api/projects/{publicId}/imports` 경로를 기존 Import handler에 연결하고 preview는 edit session 기반 non-mutating, commit은 strong `If-Match` 기반 mutation 보안 inventory에 등록한다.
- 외부 작업자·시스템·LLM이 참조할 수 있도록 `docs/JSON_IMPORT.md`와 `docs/schemas/project-import.schema.json`을 추가한다.

### Changed

- JSON Import 진입점은 Workspace의 compact action menu에 배치하고 다른 Project mutation/Task Editor/Relation Editor가 진행 중이면 시작을 차단한다.
- initial loading 중 cross-tab revision event를 놓친 경우에도 저장된 최고 revision을 seed하여 canonical snapshot이 최신 revision으로 수렴하도록 보강한다.
- Application version을 `0.66.0`에서 `0.67.0`으로 증가한다.

## [0.66.0] - 2026-10-02

### Added

- Issue #329: Resource Catalog 관리자 화면에서 어떤 Project에도 참조되지 않은 Resource와 Resource Group을 명시적 확인 후 영구 삭제할 수 있다.
- Resource 사용 여부는 Task assignment, 설비 owner/contributor, 시스템 PI/developer, Resource Calendar를 통합하고 Group은 Task assignment와 Resource Group Calendar를 통합해 distinct Project 수로 판정한다.
- `DELETE /api/resources/{resourceId}`와 `DELETE /api/resource-groups/{groupId}`를 추가하고 관리자 session, exact Origin, strong catalog `If-Match`, transaction 내 usage 재검증 및 catalog revision +1 계약을 적용한다.

### Changed

- Resource Catalog 응답에 `projectUsageCount`와 `deletable` UX 힌트를 추가하고, 사용 중 항목은 삭제 불가 사유를 표시한다. 실제 DELETE는 UI 상태를 신뢰하지 않고 서버에서 다시 fail-closed 검증한다.
- 안전한 삭제 시 Resource/Group membership만 함께 정리하며 반대편 Catalog entity는 보존한다. 기존 FK `RESTRICT/NO ACTION`은 최종 무결성 방어선으로 유지한다.
- Application version을 `0.65.1`에서 `0.66.0`으로 증가한다.


## [0.65.1] - 2026-10-02

### Fixed

- Issue #331: 리소스 관리의 신규 리소스/리소스 그룹 생성 폼을 실제 field 수에 맞는 별도 responsive Grid로 분리하고 shrink 가능한 track과 control containment를 적용해 코드·개발자 등급·추가 버튼이 중간 viewport에서 겹치지 않도록 수정한다.
- 390/768/1024/1440px에서 두 생성 폼의 direct control overlap/form bounds/document overflow와 신규 리소스 폼 Tab 순서·개발자 등급 옵션을 Chromium으로 검증한다.
- Grid reorder 직후 첫 inline rename 클릭에서 DOM editability와 실제 SVAR event guard ref가 다른 render 시점을 가리키지 않도록 해당 ref와 project revision/session invalidation을 layout phase에서 동기화한다. 최신 main의 강화된 reorder helper는 그대로 보존한다.
- Resource Catalog API, 관리자 session/revision/If-Match, Scheduling/DB 및 SVAR dependency 계약은 변경하지 않는다.
- Application version을 `0.65.0`에서 `0.65.1`로 증가한다.

## [0.65.0] - 2026-10-02

### Added

- Issue #316: Gantt Week Header hover/focus Tooltip에서 Project Calendar 기준 실제 근무일 수와 명명된 NON_WORKING 공휴일을 표시한다.
- Issue #315의 검증된 scale CSS class/date parser 및 viewport-safe Tooltip lifecycle을 Week scale에 재사용하고 SVAR Sunday Week anchor를 ISO Monday로 정규화한다.
- WORKING weekend override와 이름 없는 NON_WORKING을 canonical 근무일 계산에 반영하면서 기존 ISO `Wxx`, Week 68px, Day/Week 전환 및 Gantt/API instance 계약을 유지한다.
- Application version을 `0.64.0`에서 `0.65.0`으로 증가한다.

## [0.64.0] - 2026-10-02

### Added

- Issue #377: Task Editor 관계 탭에서 기존 선행/후행 관계를 직접 편집·삭제하고, 관계가 없는 Task/Milestone도 현재 작업을 Anchor로 Relation Editor를 열어 새 선행/후행 관계를 추가할 수 있다.
- 기존 Relation Editor의 linkId 진입에 task Anchor 진입을 추가하며 FS/SS/FF/SF, signed Lag/Lead, 후보 검색과 기존 Link POST/PATCH/DELETE·Scheduling 계약을 그대로 재사용한다.

### Changed

- Task draft dirty/stale/readonly/pending 및 Summary에서는 relation mutation을 fail-closed하고, 성공한 relation mutation은 열린 Task Editor의 base/draft/revision을 imperative canonical sync로 갱신하여 Relation Editor가 topmost modal을 유지한다.
- Task Editor 관계 행의 직접 삭제 confirmation은 keyboard focus를 취소 버튼으로 이동시키고 취소 시 원래 삭제 trigger로 복원한다.
- 390/768/1024/1440px relation action layout, 기존 관계 PATCH→DELETE, zero-link Anchor POST, modal top-layer 및 focus 회귀 E2E를 보강한다.
- Application version을 `0.63.2`에서 `0.64.0`으로 증가한다.

## [0.63.2] - 2026-10-02

### Fixed

- Issue #372: Gantt native fullscreen에서 Grid/Chart 작업을 더블클릭하거나 Context Menu → Edit으로 Task Editor를 열 때 애플리케이션이 `document.exitFullscreen()`을 강제 호출하던 동작을 제거한다.
- Task Editor의 저장·취소·닫기와 Relation Editor의 open/close가 동일 fullscreen/Gantt instance를 유지하고, 기존 scroll·tree·column·scale·selection/filter 및 focus 복원 계약을 보존한다.
- fullscreen Editor 회귀 E2E에서 Grid/Chart 진입 경로, readonly, Relation Editor, shortcut guard와 강제 `exitFullscreen()` 호출 0회를 검증한다. Relation Link fixture는 endpoint 날짜를 가시 구간으로 정렬해 off-viewport locator timeout을 방지한다.
- Application version을 `0.63.1`에서 `0.63.2`로 증가한다.

## [0.63.1] - 2026-10-02

### Changed

- Issue #375: Gantt Chart의 일정 있는 Summary Task는 SVAR root bar의 interaction/x·width geometry를 유지하면서 visual body와 progress만 일반 Task 높이의 60%로 줄여 행 중앙에 표시한다.
- Summary의 hover/selected/focus/critical 상태는 얇은 visual body에 유지하고, 투명해진 상·하 root 영역도 기존 click/double-click/right-click/drag hit area로 남긴다. 일반 Task·Milestone 및 일정 없는 Summary의 기존 표현은 변경하지 않는다.
- 390/768/1024/1440/1600px, Day/Week, fullscreen, readonly와 Empty Summary를 포함하는 Chromium geometry/interaction 회귀 검증을 추가하고 Application version을 `0.63.0`에서 `0.63.1`로 증가한다.

## [0.63.0] - 2026-10-01

### Added

- Issue #373: 하위 작업이 있는 Summary의 Grid/Chart Context Menu에 `최상위로 열기`를 추가하고, 선택 Summary를 가상 root로 삼아 해당 Summary와 모든 자손만 새 브라우저 탭에서 표시하는 WBS scoped view를 지원한다.
- scoped view는 `?rootTask=<taskId>` deep link와 기존 SVAR `filter-tasks` 경로를 사용하며, 전체 Project canonical snapshot·Dependency·Resource/Logistics 연결·edit session·Origin·If-Match·revision 계약을 유지한다.
- scoped tab의 편집으로 revision이 증가하면 동일 origin의 다른 Project tab에 revision 신호를 전달해 최신 canonical snapshot을 재조회하되 기존 Gantt instance와 사용자 view state를 불필요하게 remount하지 않는다.
- 삭제되거나 Summary가 아니게 된 root는 전체 Project로 조용히 fallback하지 않고 scope 오류와 복귀 경로를 표시하며, 자식이 모두 제거된 빈 Summary는 유효한 scoped root로 유지한다.
- PR review 보완으로 scoped root 밖 hierarchy mutation을 Context Menu/shortcut/native add 및 DnD provisional 단계에서 차단하고, hidden ancestor의 물류 subtree 상속 및 initial loading/in-flight refresh 중 연속 cross-tab revision N→N+1 동기화를 보존한다.
- Application version을 `0.62.0`에서 `0.63.0`으로 증가한다.

## [0.62.0] - 2026-10-01

### Added

- Issue #378: Task/Summary subtree Copy 시 복사 집합 내부에서 predecessor와 successor가 모두 포함된 Dependency Link만 새 Task ID로 재매핑해 함께 복제한다.
- 복제 Link는 새 public ID를 사용하고 FS/SS/FF/SF 및 signed lag/lead를 보존하며, 외부→내부·내부→외부 경계 Link는 기본적으로 복제하지 않는다.
- copied leaf는 원본 requestedStart/duration/scheduleMode를 보존한 뒤 현재 Project Calendar와 전체 Dependency engine으로 effective schedule을 재계산하고 Summary 파생값을 같은 transaction에서 갱신한다.
- linked Task의 Copy와 copy-clipboard Paste(before/after)는 허용하되 Cut/reparent/Indent/Outdent/Delete/Convert와 linked leaf를 Summary로 바꾸는 child Paste 보호는 유지한다.
- Unit/SQLite service/Chromium 회귀 검증을 보강하고 Application version을 `0.61.0`에서 `0.62.0`으로 증가한다.

## [0.61.0] - 2026-10-01

### Added

- Issue #368: Task Editor의 일반 Task 일정 입력에 `요청 종료일`을 추가하고, Project Effective Calendar의 양 끝 포함 근무일 규칙으로 기간↔요청 종료일을 양방향 계산한다.
- 마지막으로 직접 수정한 기간 또는 요청 종료일을 기준으로 요청 시작일 변경 시 반대 값을 재계산하며, 공휴일/NON_WORKING/WORKING 예외와 Auto 비근무 시작일 보정을 동일 Scheduling Domain 함수로 적용한다.
- 요청 종료일은 UI-only draft로 유지해 Task PATCH와 DB의 canonical `requestedStart + duration` 계약을 변경하지 않고, 서버 확정 시작/종료일과 Dependency 재계산 결과를 별도 정보로 표시한다.
- 필드별 오류 연결과 390/768/1024/1440px 반응형 계약을 유지하고, 단위/E2E 회귀 검증을 추가한다.
- Application version을 `0.60.1`에서 `0.61.0`으로 증가한다.

## [0.60.1] - 2026-10-01

### Fixed

- Issue #363: 빈 프로젝트 생성 폼을 기본 정보 / 프로젝트 분류 / 설명 / 편집 권한의 semantic section으로 재구성해 관련 없는 필드가 grid 잔여 공간 때문에 인접해 보이던 문제를 수정한다.
- 사업부·제품·사업장/법인 기준정보 group을 full-width responsive 영역으로 분리하고 프로젝트 이름·소유자·상태·설명·편집 비밀번호에 content-aware 폭을 적용한다.
- 320/390/768/1024/1440/1600px geometry 회귀 검증에 긴 기준정보 label과 semantic group 순서/폭/overflow 검사를 추가한다.
- 기존 Project 생성 API/DB/validation, #282 wide page, #289 기준정보 저장, tab/draft/accessibility 계약은 유지한다.
- Generic Release Finalizer가 동일 PR head SHA의 이전 실패/cancelled required check를 최신 성공 check보다 나중에 순회해 `NOT TESTED`로 오판하던 문제를 수정하고, required check 이름별 최신 check-run ID만 판정하도록 한다.
- Application version을 `0.60.0`에서 `0.60.1`로 증가한다.

## [0.60.0] - 2026-10-01

### Added

- Issue #315: Gantt Day Header hover/focus Tooltip에서 locale 요일과 Effective Project Calendar의 명명된 NON_WORKING 휴일명을 표시한다.
- 동일 날짜의 복수 Project-level 휴일명은 canonical snapshot의 optional `exceptions[].names` projection으로 중복 없이 deterministic하게 제공한다.
- SVAR 공개 `scales[].css(date)`로 masterGantt-owned 날짜 class를 부여하고, viewport-safe `role="tooltip"` overlay를 연결한다. WORKING override와 일반 weekend에는 별도 휴일명을 추가하지 않는다.

## [0.59.0] - 2026-10-01

### Added

- Issue #345: Summary를 WBS 컨테이너로 정의해 자식이 없는 Summary의 직접 생성과 마지막 자식 삭제·이동 이후 유형·ID 유지를 지원한다.
- 일정 있는 Task/Milestone 자손이 없는 Summary의 날짜·기간·진척을 `null`로 표현하고 저장·집계·Grid/Chart·Import/Export·복사/템플릿 경로를 정합화한다. 일반 Task/Milestone의 필수 일정과 보안·revision 계약은 유지한다.
- Import는 schema 1.0 순수 검증기·null 계약·VBA 예제까지만 추가하며 신규 preview/commit 화면/API는 #30 후속 범위다.

### Changed

- Issue #361: PR CI, Main CI, Issue Lifecycle, Generic Release Finalizer, GHCR Release 실행 인스턴스 이름에 Primary Issue/PR/run attempt 추적 정보를 연결하고 PR branch/body/title의 Primary Issue 일치를 초기 CI gate에서 검증한다.
- Lifecycle가 정식 release workflow를 dispatch할 때 Issue/PR trace input을 함께 전달하되 required check 이름, release 권한·승인·digest gate와 application version은 변경하지 않는다.
- PR title/body 변경 시 `edited` 이벤트로 trace gate를 재실행하고, 제목에는 Primary Issue 하나만 허용한다. Dependabot 자동 PR은 작성자·동일 저장소·`dependabot/` branch를 모두 확인한 제한적 예외로 처리한다.

- CI 실행 제목에 PR 제목을 포함해 `Issue #345`와 같은 관련 Issue 번호를 Actions 실행 목록에서 확인할 수 있게 한다. Workflow `CI`와 required check 이름·권한·실행 gate는 유지한다.
- PR CI #1376의 production dependency audit 대응으로 `next`와 `@next/env`를 16.3.8로 갱신한다.
- 빈 Summary의 canonical 날짜를 표시하는 Grid getter가 특정 render의 Task map을 캡처하지 않고 최신 canonical ref를 읽도록 변경해, 실패 복구에서도 마지막 확정 일정이 유지되게 한다.
- migration CLI 회귀 기대값에 `0018_empty_summary_schedule.sql`과 migration ledger 18건을 반영한다.\n- CI #1381에서 확인된 빈 Summary Outdent 후 잔존 bar 회귀를 보완하기 위해 latest-ref Grid getter는 유지하고 `tasksById` 기반 column refresh trigger를 복원한다.
- Application version을 `0.58.6`에서 `0.59.0`으로 증가한다.

## [0.58.6] - 2026-10-01

### Fixed

- Issue #344 후속: 실패한 main CI 이후 같은 Issue의 corrective merge는 docs-only/non-docs 검증 scope가 동일할 때만 Generic Release Finalizer가 수렴하도록 하고, scope가 다르면 앞선 실패 merge를 우회하지 않는다.
- coalesce된 모든 PR identity를 보존해 formal release 성공 후 각 branch를 공통 safe cleanup으로 검증·삭제하며, 하나라도 cleanup이 완료되지 않으면 FINAL marker와 Issue close를 금지한다.
- 프로젝트 정보/더보기 disclosure는 native Dialog open과 충돌하는 blur 기반 닫기를 제거하고, keyboard Tab 이후 실제 focus가 disclosure 밖으로 이동한 경우에만 닫도록 보완한다.
- Grid DnD/구조 이동 직후 inline rename 회귀 테스트는 frontend canonical mutation lock 해제를 확인한 뒤 편집을 시작해 서버 응답과 UI 동기화 완료 사이의 race를 제거한다.
- 최신 main의 Next.js 16.3.7 보안 패치와 CI 최적화를 그대로 유지하며 이전 16.3.6 의존성 상태로 되돌리지 않는다.
- Application version을 `0.58.5`에서 `0.58.6`으로 증가한다.

## [0.58.5] - 2026-10-01

### Changed

- Issue #356: 일반 PR의 Docker baseline image 비교를 standalone/image 구조 변경에만 실행하고, HTTP/HTTPS transport smoke를 deploy/security/http/auth 관련 변경에만 선택 실행하여 필수 candidate/runtime smoke를 유지하면서 불필요한 이중 build·browser setup을 줄인다.
- main push와 수동 CI에서는 transport smoke를 항상 유지하며 required aggregate check와 fail-closed routing 계약은 변경하지 않는다.
- 완료된 Issue #118 고정 before/after 레이아웃 evidence workflow를 manual-only historical evidence로 전환하고 workflow contract·원격 검증 문서를 동기화한다.
- 프로젝트 인증·세션 handler(`src/server/projects/**`) 변경도 PR transport smoke 대상에 포함해 API route 밖 구현 변경이 HTTP/HTTPS 검증을 우회하지 못하도록 한다.
- CI #1368에서 감지된 Next.js `next/og ImageResponse` critical advisory 대응으로 `next`와 `@next/env`를 16.3.7로 갱신하고 lockfile을 동기화한다.
- fresh Chromium이 격리 hosts/Nginx 설정 직후 일시적으로 `chrome-error://chromewebdata/`로 전환하는 경우 readiness 확인 뒤 최초 GET navigation만 1회 재시도하며, mutation은 재시도하지 않는다.
- GitHub-hosted runner의 Playwright OS dependency 설치가 Ubuntu mirror 지연으로 길어질 수 있어 E2E shard timeout을 15분에서 20분으로 조정하되 4-way shard와 `workers: 1` 격리 계약은 유지한다.
- CI #1369에서 드러난 `@next/env` 고정 버전 회귀 테스트를 Next.js와 동일 exact version을 요구하는 계약으로 변경해 보안 patch 갱신 시 stale 숫자 기대값으로 실패하지 않도록 한다.
- CI #1372에서 SemVer 회귀 테스트의 과도한 escape를 수정하고, shard 2가 74개 테스트를 모두 PASS한 뒤 cleanup 직전에 20분 timeout으로 취소된 실행을 근거로 E2E shard timeout을 25분으로 조정한다.
- Application version을 `0.58.4`에서 `0.58.5`로 증가한다.

## [0.58.4] - 2026-09-30

### Fixed

- Issue #344: 정상 삭제 성공 후 `EMPTY_SUMMARY_NOT_ALLOWED` 응답만으로 작업이 부활하는 원증상은 최신 main에서 재현되지 않았으며, 실패 복구 GET이 오래된 snapshot을 반환하는 경로에서 이전 삭제 결과를 덮어쓰는 문제를 재현하고 수정한다.
- canonical revision guard와 `no-store` 조회, 최신 snapshot 기반 in-place 복구를 적용해 오래된 응답 또는 복구 GET 실패 이후에도 성공한 삭제 결과를 보존하며, 마지막 자식 삭제를 거부하는 도메인 정책은 유지한다.
- 삭제 이후 남은 형제 작업의 상대 순서를 비교해 불필요한 이동 명령을 방지하고 Summary 접힘 상태를 보존한다. 복구 실패·오래된 응답·readonly 전환과 실제 포인터 편집 회귀 검증을 추가한다.
- Application version을 `0.58.3`에서 `0.58.4`로 증가한다.

## [0.58.3] - 2026-09-30

### Fixed

- Issue #330: 물류 유형 관리 화면의 설비/시스템 전환 버튼 정렬과 유형 추가 폼의 정렬 입력·추가 버튼 겹침을 수정하고, 390/768/1024/1440px에서 content-aware reflow와 document overflow 회귀 검증을 추가한다.
- 목록에 전체/활성/비활성 client-side 상태 필터와 필터 결과 empty state를 추가하고, 목록 행의 세로 여백을 줄여 기존 조작성과 관리자 인증/session/catalog revision 계약을 유지한 채 정보 밀도를 높인다.
- Application version을 `0.58.2`에서 `0.58.3`으로 증가한다.

## [0.58.2] - 2026-09-30

### Fixed

- Issue #326: 작업 캘린더의 국가 규칙/날짜 예외 draft key 생성을 `crypto.randomUUID()` 직접 호출에서 client-local ID helper로 전환해 HTTP/IP 등 `randomUUID` 미지원 브라우저 컨텍스트에서도 추가 동작이 화면 Error Boundary로 전파되지 않도록 한다.
- 임시 key는 Web Crypto UUID → `getRandomValues` → 비보안 로컬 fallback 순서로 생성하며 React/local draft 식별에만 사용하고 서버 canonical public ID·인증/세션 난수 정책은 변경하지 않는다.
- helper Unit test와 `Crypto.prototype.randomUUID`를 제거한 Chromium 작업 캘린더 회귀 테스트를 추가한다.
- Application version을 `0.58.1`에서 `0.58.2`로 증가한다.

## [0.58.1] - 2026-09-30

### Changed

- Issue #314: Gantt Day mode의 하위 날짜 Header를 locale 기반 날짜+요일 표기에서 day-of-month 숫자(`1`~`31`)만 표시하도록 간소화한다.
- SVAR 공개 `scales[].format` API를 사용하며 기존 Month Header, ISO Week, 44/68px cellWidth, 주말 강조, Gantt/API instance identity와 일정 데이터 계약은 유지한다.
- 숫자 formatter Unit test와 Day → Week → Day Chromium 회귀 검증을 추가한다.
- PR 회귀에서 확인된 Grid DnD/selection 후 stale inline edit session을 정리해 다음 작업명 클릭이 편집기로 정상 진입하도록 보완한다.
- Application version을 `0.58.0`에서 `0.58.1`로 증가한다.

## [0.58.0] - 2026-09-30

### Added

- Issue #289: Project에 사업부·제품·사업장/법인 nullable 선택형 메타데이터와 전역 project-master catalog/admin API·UI를 추가한다.
- migration `0017_project_master_catalog.sql`로 stable master 참조, category 무결성, catalog revision 및 별도 관리자 credential/session을 추가한다.
- 전역 `/project-master-admin` 관리 화면에서 category별 항목 추가·표시명 수정·활성/비활성·정렬 순서·사용 Project 수를 관리한다.

### Changed

- Project 생성·설정·목록·복사·Template 경로가 동일 global master 참조를 보존하며 inactive 항목은 신규 선택에서 제외하되 기존 참조는 유지한다.
- #280의 물류 관리자와 동일한 bounded 관리자 로그인 rate-limit 패턴을 project-master 관리자 인증에도 적용한다.
- Application version을 `0.58.0`으로 증가한다.

## [0.57.0] - 2026-09-30

### Added

- Issue #288: 글로벌 Resource에 nullable 개발자 등급(초급/중급/고급/특급)을 추가하고 Resource 관리자에서 생성·표시·수정할 수 있도록 한다.
- 시스템 Developer 신규 배정 시 개발자 등급을 필수 검증하고, 기존 미지정 Developer 배정은 migration 호환을 위해 보존한다. 등급은 일정·공수·capacity·비용 계산에 영향을 주지 않는다.
- `0016_resource_developer_grade.sql`과 DB/역할/Chromium 회귀 테스트를 추가한다.


## [0.56.0] - 2026-09-29

### Added

- Issue #280: 설비 유형과 물류 시스템 유형을 고정 allowlist가 아닌 글로벌 관리 카탈로그로 전환하고, 전용 `/logistics-admin` 관리자 화면에서 유형 추가·표시명 수정·활성/비활성·사용 건수를 관리한다.
- `LOGISTICS_CATALOG_ADMIN_PASSWORD` bootstrap credential, 별도 HttpOnly 관리자 세션, 런타임 비밀번호 변경, catalog revision/`If-Match` 동시성 제어를 추가한다.
- migration `0015_logistics_type_catalog.sql`에서 기존 12개 type code와 프로젝트 물류 데이터를 보존하면서 DB 고정 type CHECK를 catalog FK로 전환한다.
- Project Workspace의 설비/시스템 추가·수정은 active catalog를 사용하고, 기존 inactive type은 참조를 보존한 채 편집할 수 있다.

## [0.55.0] - 2026-09-29

### Added

- Issue #258: 관계가 있는 작업의 이름·진행률 등 메타데이터를 유효 일정 보존 상태로 편집하고, 일정 필드 변경 시 `requestedStart`와 전체 의존관계를 기준으로 일정을 재계산한다. Manual 충돌이나 할당 기간 위반은 작업·일정·revision 변경을 원자적으로 취소한다.

### Changed

- 작업 편집기·Grid·차트의 편집 제한을 필드별로 분리해 관계 작업의 메타데이터 편집과 서버 검증을 거치는 일정 편집을 허용한다. readonly·요약 작업·pending·stale 상태의 보호 계약은 유지한다.

## [0.54.1] - 2026-09-29

### Fixed

- Issue #300: Grid Drag & Drop의 확정 이동을 기존 Task hierarchy command에 연결하여 작업명 수정·재조회 후에도 새 parent/sibling 순서를 유지한다.
- 드래그 중 화면 피드백과 서버 저장을 구분하고 canonical 내부 이동의 중복 전송을 차단한다. 기존 권한·revision·실패 복구와 동일 Gantt 인스턴스를 유지한다.
- CI #1232에서 Project List 상태 E2E가 React hydration 전에 상호작용해 이벤트가 유실되는 race를 확인하고, 상태 변경 control을 hydration 완료 뒤 활성화하도록 보완했다.

## [0.54.0] - 2026-09-29

### Added

- Issue #285: 공정 생성 요청에서 `code` 생략을 허용하고 서버가 공정 public UUID를 기반으로 안정적인 내부 코드 `PROC-<UUID>`를 생성한다. 기존 명시적 code API와 수정 화면의 code 편집 계약은 유지한다.

### Changed

- 물류 구성의 공정 추가 모달에서 업무 입력이 아닌 공정 코드 필드를 제거하고 공정명을 첫 focus/필수 입력으로 사용한다. 기존 DB `code NOT NULL / UNIQUE`, Project copy·Template·Excel 조회 계약은 변경하지 않는다.

## [0.53.6] - 2026-09-29

### Fixed

- Issue #279: 물류 구성 5개 서브탭의 수평 overflow는 유지하면서 교차축 세로 overflow를 명시적으로 차단하고, 음수 하단 여백에 의존하던 active indicator 정렬을 제거한다.
- 좁은 화면의 ArrowLeft/ArrowRight/Home/End 키보드 탐색에서 포커스된 탭을 수평 viewport 안으로 보정하며 390/768/1024/1440px의 실제 tablist geometry를 Chromium E2E로 검증한다.


## [0.53.5] - 2026-09-29

### Fixed

- Issue #269: 프로젝트 복사·템플릿 저장의 인증 만료 재입력과 원본 revision 충돌 복구를 추가한다. 최신 원본을 명시적으로 확인한 뒤 재제출하며, 조회 실패·늦은 응답에서 저장을 차단하고 일반 입력 초안을 유지한다.

## [0.53.4] - 2026-09-29

### Fixed

- Issue #268: 리소스·그룹 저장 실패 시 입력을 보존하고 성공한 폼만 초기화한다. 목록 재조회 오류·세션 만료·revision 충돌의 복구 경로와 최신 목록 확인 전 저장 차단을 추가한다. 최신 관리자 비밀번호 변경 모달 UX를 유지하면서 검증 오류와 성공 안내를 분리하고 390px 긴 이름·헤더 overflow를 방지한다.

## [0.53.3] - 2026-09-29

### Changed

- Issue #282: `/projects/new`를 page-specific wide shell로 전환해 사이트 헤더 아래 불필요한 상단 여백과 75rem 본문 cap을 제거한다.
- 빈 프로젝트와 템플릿 생성 폼을 desktop/tablet의 가용 수평 공간을 활용하는 responsive grid로 정돈하고, 704px 이하에서는 logical one-column flow로 reflow한다.
- 320/390/768/1024/1440/1600px geometry E2E를 추가해 header spacing, wide form, multi-column/single-column 전환과 document overflow 부재를 검증한다.

## [0.53.2] - 2026-09-29

### Fixed

- Issue #267: 물류 대시보드 조건 변경·조회 실패에서 이전 KPI와 작업 이동을 차단하고 최신 응답만 표시한다. 기간 입력 검증과 명시적 재시도, 세부 현황 탭의 키보드·접근성 연결을 추가한다.

## [0.53.1] - 2026-09-29

### Fixed

- Issue #266: 관계 편집을 공통 native Dialog로 전환하고 후보 키보드 선택, 초안 폐기·삭제 확인, 요청 중 닫기·중복 요청 차단을 적용한다. 명시적 닫기 명령은 후보 popup보다 우선해 닫기/dirty 확인 흐름으로 진입하며, 선행 방향 관계 생성 성공 후 새 관계 초안을 기본값으로 초기화한다.

## [0.53.0] - 2026-09-29

### Added

- Issue #261: Resource Group/Resource 사용자 날짜 예외에 근무일(WORKING)을 추가하고 Project < Group < Resource 순서로 가용 Calendar를 결정한다. 같은 계층 충돌은 Calendar 저장과 그룹 구성원 변경에서 원자적으로 거부한다.
- Calendar Editor에서 근무·휴무 유형을 저장·복원하고 미리보기에 상위 대비 적용/효과 없음, 리소스별 최종 상태와 출처를 표시한다. 효과 없는 명시 예외도 저장할 수 있다.
- Resource workload의 M/D·M/M·과투입 계산에 계층형 Calendar를 적용하며 Project Task 일정과 기존 인증·revision 계약을 유지한다.

## [0.52.4] - 2026-09-29

### Fixed

- Issue #265: 템플릿 조회 실패·정상 빈 목록·검색 결과 없음을 구분하고 재시도를 제공한다. Native radio 선택, 검색 결과와 선택 요약, 사용자 이름 보존, 필드 오류 접근성과 반응형 폼 간격을 개선한다.

## [0.52.3] - 2026-09-29

### Changed

- Issue #283: Docker production runtime을 Next.js `output: "standalone"` 기반으로 전환하여 final image가 traced runtime dependency, `.next/static`, SQL migration, build-time compiled startup 도구만 포함하도록 축소한다.
- container startup validation과 DB migration은 build stage에서 CommonJS JavaScript로 컴파일하여 final image에서 전체 `src`, 전체 `.next`, production `node_modules` 복사와 TypeScript runtime loader 의존을 제거한다. repository의 `npm run db:migrate` source CLI용 `tsx`는 `devDependency`로 이동하고 production dependency/runtime에서는 제거하며, standalone final image에도 포함되지 않는지 정책 검사로 고정한다. source `npm run start`는 static/public/migration 자산을 준비한 generated standalone server를 실행하도록 전환하고 repository-root Next production env files를 먼저 로딩해 기존 hostname/port, `.env.local`, DB migration 경로 사용법을 유지한다.
- PR Docker gate는 PR base image와 candidate를 동일 runner에서 build하여 uncompressed image size, 주요 runtime artifact footprint와 상위 layer를 기록한다. 최소 25% 감소 hard gate는 이번 non-standalone → standalone migration에만 적용하여 이후 일반 PR을 불필요하게 차단하지 않는다. 기존 non-root, migration-before-server, readiness, native SQLite, restart persistence, transport/Compose smoke는 유지한다.

## [0.52.2] - 2026-09-29

### Fixed

- Issue #264: 새 프로젝트 생성 방식 탭을 왕복해도 각 폼의 초안을 유지하고, 제출 중 방식 전환과 중복 요청을 차단한다. 비밀번호는 제출 payload 확보 후 메모리에서 지운다.
- 본문 바로가기 후 활성 생성 panel의 첫 컨트롤에 focus가 들어오면 tablist를 다시 역방향 탐색할 수 있도록 skip-navigation 상태를 해제한다.

## [0.52.1] - 2026-09-29

### Fixed

- Issue #263: 작업 물류 연결·리소스 할당은 현재 작업/revision의 조회가 성공한 뒤에만 저장할 수 있다. 조회 오류의 빈 초안 저장을 차단하고 명시적 재시도를 제공한다.
- 물류 설비·시스템 담당자 후보 조회 실패를 알리고 최신 목록 확인 전 편집을 잠근다. 기존 담당자 이름·코드는 canonical 값으로 표시한다.

## [0.52.0] - 2026-09-29

### Changed

- Issue #235 정식 릴리스를 위해 애플리케이션 버전을 0.51.1에서 0.52.0으로 갱신한다. 기능 구현은 PR #241의 main 병합 내용을 사용하며 release artifact는 해당 최신 main 검증 후 생성한다.

## [0.51.1] - 2026-09-28

### Changed

- Issue #260: Project Workspace의 일정/리소스 필터 Toolbar를 content-aware responsive grid로 정돈하여 768/1024px에서 불필요한 full-width 적층을 줄이고 390px에서만 필요한 추가 적층을 허용한다.
- Task Advanced Filter를 텍스트, 일정·수치, 유형·할당, 물류 의미 section으로 재구성하고 operator/value·From/To·Min/Max·Resource/Group·물류 checkbox의 폭과 wrapping 규칙을 분리해 긴 label/값에서도 overlap과 document overflow를 방지한다.
- 390/768/1024/1440/1600px E2E에 열린 Advanced Panel, 긴 물류 label, toolbar child 및 input/select bounding-box overlap·bounds 검증을 추가한다.


## [0.51.0] - 2026-09-28

### Added

- Issue #235: 리소스 관리 화면의 상단 여백을 compact하게 조정하고, 내부 Catalog Revision 표시를 제거한다.
- 관리자 비밀번호 변경·새로고침·로그아웃을 하나의 관리 명령 행으로 통합하고, 비밀번호 변경은 접근 가능한 modal dialog로 전환한다. Catalog revision/If-Match/401/412 계약은 유지한다.
- 390/768/1024/1440px에서 관리 명령 정렬·document overflow·header-to-content spacing과 dialog Escape/focus restore를 E2E로 검증한다.

- Issue #245: Project Gantt를 canonical snapshot에서 SVG로 내보내고, 같은 SVG를 브라우저 Canvas에서 PNG로 변환해 다운로드한다. 전체 Project는 WBS Grid와 Chart를, 기간 지정은 지정한 날짜의 Chart만 포함한다.
- 내보내기 진입점에서 기존 Excel과 SVG/PNG를 선택하며, 기간·범위 입력, revision 동시성 검사와 크기 제한을 적용한다. 기존 Excel의 관계 및 물류 구성 보고서 옵션은 유지한다.


## [0.50.0] - 2026-09-27

### Added

- Issue #234: 리소스 관리 검색 및 그룹 구성원 작업 UX 개선.
  - 리소스 / 리소스 그룹 / 그룹 구성원 독립 검색 (`src/features/resources/resource-catalog-admin.tsx`, `resource-search-filter.ts`):
    - 리소스 목록, 리소스 그룹 목록, 그룹 구성원 할당 목록 각각에 실시간 Client-side 검색 바 및 일치 카운트(`일치 n / 전체 N`, 구성원: `일치 n / 전체 N · 선택 M`) 추가.
    - 이름(`name`) 및 코드(`code`) 대소문자 무시 substring 검색 지원 (trim 처리 및 null code 안전 처리).
    - `Escape` 키 입력 시 검색어 즉시 초기화 지원.
    - 데이터 없음(`등록된 리소스가 없습니다.`)과 검색 조건 불일치(`검색 조건과 일치하는 리소스가 없습니다.`) 상태 명확히 분리.
  - 그룹 구성원 선택 상태 보존:
    - 구성원 검색으로 일부 리소스가 필터링되더라도 기존 선택 상태(`selectedMembers`)를 100% 보존.
    - `구성원 저장` 시 필터된 항목만이 아닌 전체 선택 집합을 정확히 전송.
  - 그룹 구성원 푸터 액션 정렬 (`resource-catalog-admin.module.css`):
    - `memberFooterActions` 전용 스타일을 도입하여 데스크톱에서 `닫기`(secondary) 좌측, `구성원 저장`(primary) 우측 정렬로 일관되게 배치.
    - 모바일 뷰포트에서 자연스러운 랩/스택 처리로 오버플로우 방지.

## [0.49.0] - 2026-09-28

### Changed

- Issue #233: Project Gantt 정보 밀도 개선.
  - 초기 Grid 폭을 620px에서 480px로 축소하고 주요 Grid column 폭을 재조정해 Timeline 작업 공간을 확대했다.
  - 기간 column은 canonical working-day duration 의미를 유지하면서 cell 표시를 `N 근무일`에서 숫자 `N`으로 단순화했다.
  - SVAR 공개 `cellWidth` API를 사용해 Day 44px / Week 68px을 적용했다.
  - Day/Week 전환 전 현재 column state를 캡처하고 공개 `set-columns` API로 복원하여 사용자가 resize한 column 폭을 유지한다.
  - Chromium E2E로 480px Grid, 숫자 duration, 44/68 cellWidth 계약과 390/768/1024/1440px document overflow를 검증한다.

## [0.48.0] - 2026-09-28

### Added

- Issue #232: 프로젝트 설정 다이얼로그 정보 구조·탭·반응형 폼 레이아웃 개선.
  - 전용 와이드 모달 및 탭 컴포넌트(`WorkspaceDialog size="wide"`, `ProjectSettingsDialog`, `project-settings-dialog.module.css`):
    - 공통 다이얼로그의 기본 38rem 폭 외에 settings 전용 와이드 뷰(최대 60rem)를 지원하여 데스크톱 가용 공간 활용.
    - WAI-ARIA APG 준수 탭 인터페이스(`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`) 구현.
    - 키보드 ArrowLeft/ArrowRight 및 Home/End 키를 통한 직관적인 탭 탐색 지원.
    - 탭 전환 시 컴포넌트를 unmount하지 않고 DOM에 유지(`hidden` 속성)하여 작업 중인 캘린더 규칙/미리보기, 비밀번호, 설명 등의 초안(draft) 상태 100% 보존.
  - 3개 카테고리 기반 정보 구조(IA):
    - **기본 정보**: 프로젝트 이름과 상태(compact select)를 2열 그리드로 정렬하고 설명 textarea는 전체 폭으로 배치.
    - **작업 캘린더**: 기존 `ProjectWorkCalendarEditor`를 통합하고 국가 규칙 및 휴무일 입력 항목을 2열 그리드와 우측 정렬 액션 행으로 정돈하여 항목 밀도 개선.
    - **편집·보안**: 새 비밀번호 변경 폼과 세션 안내 카드 및 편집 모드 종료 액션을 독립 분리.
  - 반응형 및 접근성:
    - 390/768px 모바일에서 1열 스택 레이아웃으로 자연스럽게 전환되어 가로 overflow 방지.
    - `Escape` 키 닫기 및 닫힘 후 '프로젝트 설정' 트리거 버튼으로의 포커스 복원 보존.

## [0.47.0] - 2026-09-28

### Added

- Issue #231: 프로젝트 화면 '정보' 및 '더보기' 팝오버 포커스 이탈 시 자동 닫힘 개선.
  - 외부 인터랙션 및 포커스 감지 (`src/features/projects/project-readonly-view.tsx`):
    - `infoPopoverOpen` state 및 `infoPopoverReference` 추가로 상태 제어 일원화.
    - document 레벨의 `pointerdown` 및 `focusin` 이벤트 리스너를 통해, 사용자가 팝오버 외부 영역을 클릭하거나 키보드 Tab 등으로 포커스를 이동했을 때 자동으로 팝오버가 닫히도록 개선.
    - 팝오버 내부 자식 요소(버튼, 링크, 입력창 등)로의 포커스 이동은 유지하여 내부 조작 가능성 보장.
    - 모달 다이얼로그(`dialog, [role="dialog"]`) 조작 시 부수적인 팝오버 닫힘 이벤트 충돌 방지.
  - 상호 배타적 오픈 및 접근성:
    - '정보'와 '더보기'가 동시에 열리지 않도록 상호 배타적 토글 핸들러 적용.
    - 동일 버튼 클릭 시 기존의 열기/닫기(toggle) 동작 보존.
    - `Escape` 키 입력 시 열려 있는 팝오버가 즉시 닫히는 표준 접근성 동작 유지.
  - Review 보완: 외부 클릭, Tab 포커스 이탈, disclosure 상호 배타, 복사 Dialog 예외를 Playwright E2E로 검증.

## [0.46.0] - 2026-09-28

### Added

- Issue #230: 프로젝트 목록 필터 입력 컨트롤 너비 및 날짜 범위 From/To 대칭 정렬 개선.
  - 프로젝트 정보 필터 dropdown은 9.5rem, text input은 14rem의 compact/content-aware 폭을 사용한다.
  - 생성일/최근 변경일의 From/To date input을 동일한 폭으로 대칭 배치하고 단일 날짜 입력도 동일 규칙을 사용한다.
  - 모바일에서 global label 규칙보다 높은 specificity로 column label을 유지하고, 공용 clear button은 CSS Modules의 global class로 정확히 선택한다.
  - #230 전용 Playwright 회귀 테스트로 desktop compact 폭, From/To 대칭, mobile label 방향, clear button 정렬, horizontal overflow를 검증한다.

## [0.45.1] - 2026-09-28

### Fixed

- Issue #229: 프로젝트 목록 화면에서 공통 `.main-content`의 큰 상하 여백을 목록 전용 compact spacing으로 제한해 시스템 헤더와 `WORKSPACE` 본문 사이의 과도한 간격을 축소했다.
- 390/768/1024/1440px 반응형 E2E에 헤더-본문 간격과 문서 수준 가로 overflow 회귀 검증을 추가했다.
- 최신 main `0.45.0` 기준으로 재정렬해 Relation Editor 변경과 함께 검증되도록 했다.

## [0.45.0] - 2026-09-28

### Added

- Issue #203: 관계선 더블클릭 Relation Editor 및 관련 아이템 검색·추가·삭제 구현.
  - 전용 Relation Editor 다이얼로그(`RelationEditorDialog`, `relation-editor-dialog.css`):
    - 관계선(`[data-link-id]`) 더블클릭 및 Relation Context Menu의 "관계 관리... (Relation Editor)" 액션을 통한 접근.
    - 선택된 관계의 선행(Predecessor)/후행(Successor) 작업 상세 및 Anchor(기준 작업) 전환 지원.
    - 관계 유형(`FS`, `SS`, `FF`, `SF`) 및 `Lag` 수정, 선택 관계 즉시 삭제.
    - Anchor 기준 연결된 모든 선행/후행 관계 목록 조회 및 항목별 선택/삭제 액션.
    - 프로젝트 내 Leaf Task 및 Milestone 대상 검색(인라인/자동완성)을 통한 신규 관계 추가 (Summary 및 자기자신, 중복 관계 자동 제외).
  - 순수 도메인 및 검색 헬퍼 모델(`src/features/gantt/relation-editor-model.ts`):
    - `getRelatedLinksForAnchor`, `searchCandidateTasks` 순수 함수 및 단위 테스트 작성.
  - 화면 안정성 및 접근성:
    - 다이얼로그 오픈/조작 중 Gantt 인스턴스, 스크롤 위치, 요약 작업 접힘 상태 완벽 보존.
    - `Escape` 키 닫기 및 다이얼로그 내부 Focus Trap 구현.
    - `ProjectReadonlyView`의 `saveLink` POST 페이로드에 `type` 및 `lag` 옵션 지원.
    - 읽기 전용 상태에 대한 안전한 비활성화 처리.

## [0.44.0] - 2026-09-28

### Added

- Issue #202: Schedule Item Baseline 저장·편집·Grid 표시 기반 지원.
  - SQLite migration `0014_task_baseline.sql`로 Task/Milestone Baseline start/duration/end를 저장한다.
  - 모든 descendant leaf에 Baseline이 있을 때 Summary Baseline을 파생하고 partial Summary는 완전한 Baseline으로 취급하지 않는다.
  - Task Editor에서 현재 일정 복사, Baseline 수정/삭제, Summary 파생 정보 조회를 지원한다.
  - Grid 열 메뉴에서 기준 시작/기준 종료를 선택적으로 표시한다.
  - Project Copy 시 Baseline을 보존한다.
- Chart Baseline Overlay는 Issue #253으로 분리했다. SVAR PRO `baselines` 및 `base_start/base_end/base_duration`에 의존하지 않으며, Core 공개 API 기반 Alignment POC를 통과한 경우에만 Chart 표시를 구현한다.

## [0.43.0] - 2026-09-28

### Added

- Issue #201: 프로젝트 재진입 시 Gantt Grid의 Summary 접힘/펼침(open/collapsed) 상태 복원 구현.
  - 순수 헬퍼 모듈 `src/features/gantt/summary-toggle-preference.ts` 구현:
    - 로컬 스토리지 키 `mastergantt:summary-toggle:<projectPublicId>` 격리.
    - v1 JSON 스키마 `{ version: 1, collapsedSummaryIds: string[] }` 직렬화/역직렬화 및 유효성 검증.
    - stale Summary ID를 현재 Summary 집합으로 필터링하고 로드 시 정규화된 결과를 storage에 다시 기록.
    - QuotaExceededError/SecurityError 등 localStorage 오류는 Gantt 동작을 깨지 않도록 비파괴적으로 처리.
  - `ProjectGantt` 컴포넌트 연동:
    - `projectPublicId` 기준 프로젝트별 상태 저장 및 Gantt API 초기화 후 1회 복원.
    - 마우스/키보드 `open-task` 액션에서 접힘/펼침 상태 실시간 영속화.
    - Fullscreen/필터/canonical snapshot 변경과 충돌하지 않도록 기존 in-memory 상태를 우선 유지.

## [0.42.0] - 2026-09-27

### Added

- Issue #200: 관계 Context Menu에서 관계 종류(FS/SS/FF/SF)·Lag 설정 및 일정 재계산 지원.
  - DB 마이그레이션 `0013_link_types_and_lag.sql`: `links` 테이블의 `type`을 `FS`, `SS`, `FF`, `SF` 허용으로 확장하고, `lag`를 `-10000..10000` 근무일 범위로 완화, `(project_id, predecessor_task_id, successor_task_id)` 유니크 제약 적용.
  - 순수 스케줄링 엔진(`src/domain/scheduling/calendar.ts`, `dependency.ts`):
    - `previousWorkingDay`, `shiftWorkingDate(date, offset, calendar)`, `startFromEnd(end, duration, calendar)` 구현.
    - 4대 의존성 관계(FS: End-to-Start, SS: Start-to-Start, FF: End-to-End, SF: Start-to-End) 및 근무일 단위 Lag(지연/선행) 계산 공식 적용.
    - 다중 선행 의존성 중 가장 강한 제약(strongest lower bound)을 적용하며, 기존 FS/0 결과 100% 회귀 보존.
  - 백엔드 REST API 및 계약:
    - `PATCH /api/projects/{publicId}/links/{linkId}` 신규 라우트 추가: type/lag 수정, no-op 판별, 순수 엔진 일정 재계산, revision atomic 증가, 412/404/409 오류 처리.
    - `CreateLinkRequest`에 `type`, `lag` 필드 지원 추가.
    - `POST /api/projects/{publicId}/links`에서도 FS/SS/FF/SF 및 lag 저장 지원.
    - `src/server/exports/project-excel-export-core.ts`: Excel 내보내기 시 FS/SS/FF/SF 및 lag 검증 허용.
  - 프론트엔드 UI/UX:
    - 관계선 SVG(`[data-link-id]`) 우클릭 시 호출되는 `RelationContextMenu` 신규 구현.
    - 선행·후행 작업명 표시, 관계 종류(FS/SS/FF/SF) 및 Lag(근무일) 선택/입력, 변경사항 없을 시 저장 비활성화, Escape 닫기, 관계 삭제 지원.
    - SVAR React Gantt의 link type (`e2s`, `s2s`, `e2e`, `s2e`) 실시간 시각적 양방향 어댑터 매핑.

## [0.41.0] - 2026-09-27

### Added

- Issue #195: 프로젝트 템플릿 등록·관리 및 템플릿 기반 프로젝트 생성 구현.
  - SQLite 마이그레이션 `0012_project_templates.sql` 추가: `project_templates` 테이블 및 `project_templates_active_idx`, `project_templates_created_at_idx` 인덱스 생성.
  - 템플릿 계약 인터페이스 `src/contracts/project-templates.ts` 정의 (템플릿 DTO, 작업/링크/배정/물류 스냅샷 인터페이스, 요청/응답 타입).
  - 저장소 계층 `ProjectTemplateRepository` 및 도메인 서비스 `ProjectTemplateService` 구현:
    - `createTemplateFromProject`: 기존 프로젝트에서 WBS 계층, FS 링크, 리소스 배정 및 물류 마스터/연결을 근무일 기준 상대 오프셋(`offsetDays`)으로 추출하여 JSON 스냅샷 직렬화 및 템플릿 저장.
    - `listTemplates`, `getTemplate`, `updateTemplate`, `deleteTemplate`, `duplicateTemplate`: 템플릿 검색 및 CRUD, 독립 사본 복제 지원.
    - `instantiateProject`: 지정된 기준 시작일(`projectStartDate`) 및 작업 캘린더에 맞춰 근무일 기반 날짜 재계산, WBS 계층/링크 삽입, 스케줄링 순수 엔진(`recalculateFinishStartDependencies`, `recalculateHierarchy`)을 통한 전체 일정/Summary 자동 재계산, 진척률(0%) 초기화, 리소스 배정 및 물류 마스터/연결 복제, 새 편집 세션 토큰 발급.
    - 원본 프로젝트 삭제 후 템플릿 보존 및 템플릿 삭제 후 생성된 프로젝트 보존(완전한 데이터 독립성 보장).
  - REST API 라우트 및 핸들러 구현:
    - `GET /api/project-templates` (템플릿 목록/검색)
    - `POST /api/project-templates` (프로젝트에서 템플릿 생성, Origin 및 편집 세션 인증)
    - `GET /api/project-templates/[templateId]` (템플릿 상세)
    - `PATCH /api/project-templates/[templateId]` (템플릿 수정, Origin 검증)
    - `DELETE /api/project-templates/[templateId]` (템플릿 삭제, Origin 검증)
    - `POST /api/project-templates/[templateId]/duplicate` (템플릿 복제, Origin 검증)
    - `POST /api/project-templates/[templateId]/instantiate` (템플릿 기반 프로젝트 생성, Rate Limiting 및 `Set-Cookie` 세션 발급)
  - UI 연동:
    - 프로젝트 상세 읽기 전용 뷰("더보기" 메뉴)에 `ProjectSaveAsTemplateButton` 추가: 원클릭 템플릿 저장 대화상자.
    - 프로젝트 생성 페이지(`src/app/projects/new/page.tsx`): `NewProjectTabs` 탭 UI 제공 ("빈 프로젝트 만들기" / "템플릿에서 만들기" 전환 지원).
    - 템플릿 선택 및 생성 폼(`CreateFromTemplateForm`): 등록된 템플릿 검색/선택 카드, 통계 배지(작업, 마일스톤, 물류 공정/설비/시스템 수), 기준 시작일 및 프로젝트 정보 입력 후 생성 지원.

## [0.40.0] - 2026-09-27

### Added

- Issue #189: 프로젝트 복사·삭제·내보내기 연계 및 물류 기능 통합 검증 (물류 LG-06).
  - 프로젝트 복사(Copy) 시 임시 가드(`LogisticsCopyNotSupportedYetError`) 해제 및 전체 물류 마스터(공정 계층 트리, 설비, 시스템, 제어·조율 관계, 리소스 역할, 태스크 물류 연결) 및 리소스 배정 원자적 복제 구현.
  - 새 프로젝트 및 복사 대상 로컬 엔티티에 새로운 독립 UUID v4 public ID 발급, 부모-자식 계층 관계 보존, 글로벌 리소스 ID 동일 참조 유지.
  - 비활성 마스터/리소스 복사 시 `warnings` 수집 및 반환, resetProgress 진척률 0% 초기화 및 WBS Summary 엔진 재계산 지원.
  - 프로젝트 복사 모달 UI(`ProjectCopyButton`)에 복사 대상 물류 항목 카운트(공정·설비·시스템) 및 글로벌 리소스 참조 보존 안내 문구 추가, 복사 경고 토스트 알림 연동.
  - Excel 내보내기에 `includeLogistics` 옵션 추가 및 "Logistics" 보고용 추가 시트 구현:
    - 프로젝트 및 물류 구성 요약 메타데이터(프로젝트명, ID, revision, 산출 기준일, 등록 공정·설비·시스템 수, 총 설비 수량).
    - 공정 마스터(코드, 이름, 상위 공정, 순서, 활성 상태).
    - 설비 마스터 및 제어/역할(코드, 이름, 유형, 단위, 수량, 소속 공정, 제어 시스템 및 역할, 담당자 및 역할, 제조사, 모델, 설명).
    - 물류 시스템 마스터(코드, 이름, 유형, 계층, 관리 범위, 담당 공정, 조율 시스템, 담당자 및 역할, 공급사, 설명).
    - 태스크-물류 연결(WBS, 작업명, 외부 ID, 대상 구분, 대상 코드, 대상 명, self/subtree 연결 범위).
    - Excel formula injection(`=`, `+`, `-`, `@`) 방지 안전 텍스트 처리 및 "전체 프로젝트 무손실 재가져오기(Import) 백업 파일이 아닌 보고용 출력물" 안내 명시.
  - Excel 내보내기 모달 UI(`ProjectExcelExportButton`)에 "물류 구성 보고서 포함" 옵션 체크박스 추가.
  - SQLite foreign key cascade에 의한 프로젝트 삭제 시 종속 물류 데이터 자동 정리 및 타 프로젝트/글로벌 리소스 보존 검증.

## [0.39.0] - 2026-09-27

### Added

- Issue #188: 공정·설비·시스템·담당자 대시보드 및 중복 없는 집계 구현 (물류 LG-05).
  - 순수 계산 엔진 `calculateLogisticsDashboardPure` 구현:
    - 3개 핵심 KPI: 기간 가중 진척률(`Σ(duration * progress) / Σ(duration)`, Summary/Milestone 제외, taskId 중복 없이 정확히 1번 집계), 미완료 지연 일반 작업(`progress < 100 AND end < asOfDate`), 마일스톤 경보(지연: `due < asOfDate`, 임박: `asOfDate <= due <= asOfDate + horizonDays - 1`).
    - 시스템 조율 범위 roll-up(`systemView: 'coordination'`): Coordinator DAG 순회 및 컨트롤러 제어 설비 합집합 roll-up, 중복 태스크는 정확히 1번만 집계.
    - 보조 계획 공수 집계: 일반 Leaf task의 리소스 배정(M/D, M/M), assignmentId별 중복 제거, 공수 미설정 작업 카운트.
    - 데이터 품질 및 구성 진단: 물류 미연결 작업 수 및 %, 주 제어기 미매핑 설비, 주 담당자 미지정 설비, 주 PI 미지정 시스템, 설비 수량 합계.
    - 공정별, 설비별, 시스템별 세부 breakdown 행 계산.
  - 단일 읽기 트랜잭션 기반 일관된 스냅샷 조회 서비스 `LogisticsDashboardService` 구현.
  - REST API `GET /api/projects/:publicId/logistics/dashboard` 핸들러 및 라우트 구현 (Public-read 권한 등록).
  - UI 컴포넌트 `ProjectLogisticsDashboard` 및 CSS Module 구현:
    - 상단 필터 바 (기준일, 임박 일수, 시스템 집계 모드, 활성 마스터만 보기, 수동 새로고침).
    - 4대 핵심 KPI 카드 그리드 (진척률 게이지 바, 지연 작업, 마일스톤 경보, 투입 공수).
    - 데이터 품질/구성 진단 패널.
    - 세부 현황 표 3종(공정별/설비별/시스템별 탭 전환) 및 행별 '일정 필터' drill-down 연동(클릭 시 일정 탭 자동 전환 및 필터 적용).
  - `ProjectLogisticsManagement` 첫 번째 서브탭으로 대시보드(`dashboard`) 통합 (키보드 5개 탭 탐색 지원).
  - 합성 결정적 픽스처 기반 단위 테스트 및 SQLite 단일 트랜잭션 통합 테스트 작성.

## [0.38.0] - 2026-09-27

### Added

- Issue #187: Summary·Task·Milestone의 설비·시스템 연결 및 범위 필터 구현 (물류 LG-04).
  - DB 마이그레이션 `0011_task_logistics_links.sql` 추가 (`task_equipment_links`, `task_system_links` 테이블 정의, `scope IN ('self', 'subtree')`, tasks cascade, equipment/systems NO ACTION deferrable 제약 및 인덱스).
  - 작업별 설비/시스템 연결 조회 및 원자적 교체 REST API 구현 (`GET/PUT /api/projects/:publicId/tasks/:taskId/logistics-links`).
  - Summary 작업의 하위 자손 상속(`subtree`) 지원 및 일반 작업/마일스톤의 `subtree` 지정 차단(`400 INVALID_TASK_LOGISTICS_LINKS`), 비활성 마스터 신규 연결 거부(`409 EQUIPMENT_INACTIVE`, `409 SYSTEM_INACTIVE`).
  - 설비/시스템 영구 삭제 시 연결된 태스크 링크 존재 보호(`409 EQUIPMENT_IN_USE`, `409 SYSTEM_IN_USE`).
  - 작업 정보 대화상자(Task Editor)에 4번째 탭 `물류 연결 (logistics)` 추가: 설비/시스템 다중 선택, Summary subtree opt-in, 상속된 연결 및 출처 Summary 표시, 주 담당자(Owner/PI) 메타데이터 표시, 독립 저장 및 If-Match revision 동시성 제어.
  - 일정(Gantt) 화면 고급 필터에 물류 3개 차원(공정, 설비, 시스템) 범위 필터 추가, effective 상속 매칭, 트리 계층 무결성을 위한 context row 보존 및 일치 카운트 정확성 보장.

## [0.37.0] - 2026-09-27

### Added

- Issue #186: 공정·설비·물류시스템 구성 및 담당자 관리 화면 UI 구현 (물류 LG-03).
  - Project Workspace에 `물류 구성` 탭과 공정/설비/물류시스템/제어·조율 관계 관리 화면을 추가하고 기존 Gantt mount/state를 유지한다.
  - 기존 Resource 카탈로그를 설비 Owner/Contributor와 시스템 PI/Developer 역할에 연결하며 readonly/edit-session, stale revision, 반응형·키보드 접근성 계약을 유지한다.
  - Review 보완으로 최신 LG-02 API 계약(`childSystemIds`, DELETE 영구 삭제)과 정렬하고 mutation 후 logistics snapshot 보존 및 401/403 readonly 강등 회귀를 검증한다.

- Issue #185: 설비 담당자 및 시스템 PI·개발자 역할 배정 스키마 및 REST API 구현 (물류 LG-02).
  - 설비 담당자 배정 테이블(`project_equipment_resource_roles`) 및 시스템 역할 배정 테이블(`project_system_resource_roles`) DDL 및 0010 마이그레이션 (`role IN ('owner', 'contributor')`, `role IN ('pi', 'developer')`, `is_primary` 최대 1개 partial unique index, resources 참조 시 `NO ACTION`으로 삭제 방지).
  - 설비 담당자 및 시스템 역할 배정 REST API 엔드포인트 구현 (`PUT /api/projects/:publicId/logistics/equipment/:equipmentId/resource-roles`, `PUT /api/projects/:publicId/logistics/systems/:systemId/resource-roles`).
  - 비활성 리소스 신규 배정 차단(`409 RESOURCE_INACTIVE`) 및 기존 배정 유지 허용 규칙 구현.
  - 설비·시스템 DTO에 `resourceRoles` 필드 확장 및 스냅샷/뮤테이션 응답 연동.
  - Review 보완으로 DELETE 영구 삭제 계약, 참조 중 삭제 차단, system scope/process mapping 불변식, documented wire property(`parentId`, `childSystemIds`) 및 canonical logistics mutation 응답을 정합화한다.

## [0.36.0] - 2026-09-27

### Added

- Issue #184: 물류 도메인 공정·설비·제어시스템 스키마 및 REST API 기반 구현 (물류 LG-01).
  - 공정(`project_processes`), 설비(`project_equipment`), 제어/조율 시스템(`project_logistics_systems`), 공정-시스템 매핑(`project_system_processes`), 설비-제어시스템 매핑(`project_equipment_systems`), 조율-제어 연계(`project_system_links`) DDL 및 0009 마이그레이션.
  - 공정·설비·시스템 CRUD 및 관계 교체 REST API 13개 엔드포인트 구현 (세션·Origin·If-Match 검증, 프로젝트 revision 1회 증가 원자적 처리).
  - 전체 스냅샷 및 태스크/링크 뮤테이션 응답에 `logistics` aggregate 필드 확장.
  - 물류 구성 데이터가 포함된 프로젝트 복사 요청 시 안전한 차단 가드(`409 LOGISTICS_COPY_NOT_SUPPORTED_YET`) 연동.

## [0.35.0] - 2026-09-27

### Added

- Issue #196: Project Workspace의 일정(Schedule) Toolbar에 `[ 전체 | Task | Milestone ]` 빠른 보기 버튼 그룹을 추가한다.
- 사용자는 고급 필터 패널을 열지 않고도 일반 Task 또는 Milestone만 빠르게 중심 조회할 수 있다.
- 빠른 보기 버튼은 기존 #83의 `TaskFilterState.types`와 동일한 Source of Truth를 공유하며, 검색어/기간/리소스 등 다른 필터 조건을 보존한다.
- 버튼 전환은 client-side view state로 동작하여 API 재조회, Project mutation, revision 증가, Gantt remount 없이 즉시 가시성을 갱신한다.
- 390/768/1024/1440px 뷰포트 및 전체화면 모드에서 레이아웃 겹침이 없으며 keyboard Tab 및 ARIA pressed 상태를 지원한다.

## [0.34.1] - 2026-09-26

### Fixed

- Issue #181: Project List 고급 필터의 프로젝트 정보·날짜 조건을 native disclosure로 재배치해 기본 세로 점유를 줄이고, 활성 조건은 접힌 summary에서도 값과 적용 상태를 확인할 수 있게 한다.
- 1024/1440px에서는 조건 그룹 내부를 2열 compact grid로, 390/768px에서는 1열로 배치하며 기존 Quick Search AND semantics, 상태 기본값과 #177의 상태 즉시 변경, 날짜 오류 처리, 조건 수·초기화·no-result와 Escape focus 복귀 계약을 유지한다.
- Project List E2E에 390×844·768×900·1024×900·1440×900의 disclosure keyboard, geometry, screenshot, document overflow 회귀를 추가한다. 구현 전 baseline 실측·캡처는 별도 증거 확보 전까지 NOT TESTED다.

## [0.34.0] - 2026-09-26

### Added

- Issue #177: Project List의 상태 셀과 편집 중 Project Workspace 제목 영역에서 `예정 / 진행 중 / 완료`를 바로 변경할 수 있다.
- Project List는 최신 canonical revision을 읽고 기존 edit session을 재사용하며, 세션이 없으면 편집 비밀번호 인증 후 status-only PATCH를 수행한다.
- Workspace header status 변경은 기존 Gantt 인스턴스와 작업공간 상태를 유지하면서 canonical mutation response를 적용한다.

### Changed

- Project List의 상태 변경 성공 직후 기존 client-side status filter를 다시 평가하여 완료 전환 등으로 필터에서 제외된 행과 결과 건수를 full reload 없이 즉시 갱신한다.
- List와 Workspace는 공용 status mutation client를 통해 strong `If-Match`, status-only payload, 401/403/412 및 canonical status 계약을 공유한다.
- 하위 호환 사용자 workflow 추가이므로 Semantic Versioning 정책에 따라 `0.33.1`에서 `0.34.0`으로 증가한다.

## [0.33.2] - 2026-09-26

### Fixed

- Issue #171: Gantt native 전체화면에서 우측 상단 알림 버튼의 hit area를 예약해 전체 화면/종료 버튼과 겹치지 않도록 하고, 390/768/1024/1440px에서 두 컨트롤의 비중첩 및 독립 클릭을 E2E로 검증한다.

## [0.33.1] - 2026-09-26

### Fixed

- Issue #157: 운영 Compose를 GHCR/prebuilt image 전용 경로로 분리하고 `pull_policy: always`를 적용해 rolling tag의 stale local image 재사용 가능성을 줄인다.
- local/CI source build는 `deploy/compose.build.yml` override에서만 허용하고 registry pull을 비활성화하여 운영 image pull과 build 경로를 명확히 분리한다.
- exact SemVer/verified digest 우선 배포, rolling tag의 명시적 pull/recreate, 실행 image identity 확인, Compose config 출력의 secret 마스킹 절차와 회귀 검증을 문서화한다.

## [0.33.0] - 2026-09-26

### Fixed

- Issue #142: Summary Task와 Task를 시작일 셀 좌측부터 종료일 셀 우측까지 inclusive 범위로 표시하고, Milestone을 Day/Week scale의 실제 날짜 셀 중앙에 정렬한다. 가로 스크롤과 390/768/1024/1440px 회귀 검증을 추가하고 기존 drag/resize/progress/dependency 및 날짜 저장 계약을 유지한다.


## [0.32.0] - 2026-09-24

### Added

- Issue #140: Grid 작업명 셀의 한 번 클릭 인라인 편집을 추가한다. Summary·Task·Milestone의 이름을 기존 권한·revision 계약으로 저장하고 Enter·blur 저장, Escape 취소 및 입력 오류 복구를 지원한다.

## [0.31.0] - 2026-09-24

### Added

- Issue #138: 프로젝트 상태 예정·진행 중·완료의 저장·편집과 목록 다중 필터를 추가한다. 기존 프로젝트는 진행 중으로 이관하고 신규·복사 프로젝트는 예정으로 시작하며 기본 목록에서 완료를 제외한다.

## [0.30.0] - 2026-09-24

### Added

- Issue #141: masterGantt 파비콘과 프로젝트명에 따른 브라우저 title을 제공하고 비종속 화면·오류·프로젝트 이탈 시 기본 title로 복원한다.

## [0.29.0] - 2026-09-24

### Added

- Issue #136: 공통 헤더 브랜드 옆에 package.json의 빌드 버전을 표시하고 좁은 화면에서는 기존 탐색 공간을 유지한다.

## [0.28.0] - 2026-09-24

### Added

- Issue #155: Gantt 전체 화면 전환과 키보드 단축키를 추가하고, 종료 시 focus 복귀와 Task Editor 열기 전 안전한 전체 화면 종료를 지원한다.

## [0.27.10] - 2026-09-24

### Fixed

- Issue #130 Phase 4: Project 목록·일정·리소스 검색 도구줄의 필터 수·초기화·결과 표현과 좁은 화면 배치를 통일하고 부분 날짜 안내와 focus 복귀를 유지한다.

## [0.27.9] - 2026-09-24

### Fixed

- Issue #130 Phase 3: Task Editor의 정보 위계와 반응형 필드 배치를 정리하고 본문 스크롤 중 header·탭·footer 접근을 유지한다.

## [0.27.8] - 2026-09-24

### Fixed

- Issue #130 Phase 2: Project Context와 일정·리소스 탭의 간격·시각 토큰을 정합화하고 정보·더보기 disclosure의 Escape focus 복귀를 지원한다.

## [0.27.7] - 2026-09-24

### Fixed

- Issue #130 Phase 1: Project 목록의 정보 위계·간격·상태 토큰을 정리하고 기존 표·검색·행 메뉴와 좁은 화면 내부 스크롤 계약을 유지한다.

## [0.27.6] - 2026-09-24

### Fixed

- Issue #121: App Shell에 키보드 본문 바로가기와 focus 가능한 main landmark를 제공하고 기존 dialog focus trap을 유지한다.

## [0.27.5] - 2026-09-24

### Fixed

- Issue #119: 리소스 할당·캘린더 반복 입력과 Project 생성의 필드 오류를 입력에 연결하고, 명시적 제출의 오류 요약과 키보드 focus 이동을 제공한다.

## [0.27.4] - 2026-09-24

### Fixed

- Issue #118: 좁은 화면에서 Project 제목·상태·일정 검색 도구줄을 읽고 조작하기 쉽게 배치하고, 필터 panel의 키보드 닫기와 focus 복귀를 유지한다.

## [0.27.3] - 2026-09-24

### Fixed

- Issue #117: 리소스 공수와 이름·코드 메타데이터의 조회 상태를 분리하고, 부분 실패·마지막 성공 결과·최신 메타데이터 라벨·focus를 보존하는 개별 재시도를 제공한다.

## [0.27.2] - 2026-09-24

### Fixed

- Issue #116: 작업 Context Menu 하위 메뉴를 화면 여유 공간에 따라 좌우 flyout 또는 같은 폭 drilldown으로 배치하고, 작은 화면·짧은 높이에서 키보드 탐색과 명령 접근을 유지한다. 열린 하위 메뉴에서 일반 root 명령으로 focus/pointer가 이동하면 child를 닫아 표시 상태와 `aria-expanded`를 일치시킨다.

## [0.27.1] - 2026-09-24

### Fixed

- Issue #115: 작업 캘린더 입력이나 기준 revision이 바뀌면 이전 미리보기를 무효화하고 재계산을 안내한다. 계산 중·실패·완료 상태를 구분하고 초안과 기존 저장·인증 계약을 유지한다.

## [0.27.0] - 2026-09-24

### Added

- Issue #120: 기존 파란색 업무 UI palette를 유지하면서 surface/text/border/action/focus/status 의미를 명시하는 semantic UI token 계층을 추가한다.
- error/warning/info/success 상태와 focus outline을 공통 token으로 정의하고 실제 Chromium computed style에서 텍스트 대비와 focus 가시성을 측정하는 회귀 검증을 추가한다.

### Changed

- Task Editor, Resource Catalog Admin, Project Row Actions, Workspace Feedback의 selected/focus/disabled/error 상태를 공통 semantic token 또는 문서화된 density 예외로 정합화한다.
- focus indicator는 밝은 surface와 3:1 이상, readonly/subtle badge 일반 텍스트는 4.5:1 이상 대비를 유지하도록 실제 렌더링 조합을 검증한다.
- Issue #99가 0.26.0을 선점한 최신 main에 재통합했으므로, 하위 호환 UI enhancement를 다음 MINOR 버전 0.27.0으로 증가한다.


## [0.26.0] - 2026-09-23

### Added

- Issue #99: 유효한 리소스 관리자 세션에서 관리자 비밀번호를 UI/API로 변경하고 SQLite scrypt 자격증명으로 영속화한다.
- 최초 실행 시 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 seed로 사용하며 DB 자격증명이 생성된 뒤에는 런타임 변경값을 우선한다.

### Changed

- 프로젝트 편집 및 리소스 관리 신규 비밀번호 정책을 복잡도 강제 없이 1~12 Unicode 문자로 통일한다.
- 리소스 관리자 비밀번호 변경 시 기존 관리자 세션을 모두 revoke하고 호출자에게 새 세션을 발급한다.
- 기존 장문 Project 비밀번호는 unlock/삭제 재인증에 계속 사용할 수 있도록 호환성을 유지한다.
- 현재 main `0.25.0` 이후 사용자 기능/API 확장이므로 MINOR 버전 `0.26.0`으로 증가한다.

## [0.25.0] - 2026-09-23

### Added

- Issue #84: Project List에 프로젝트명·소유자·설명 Quick Search와 typed 고급 필터를 추가한다.
- 고급 필터는 프로젝트명/소유자/설명 text operator, 소유자 지정 여부, 생성일/최근 변경일의 browser-timezone 날짜 조건을 지원한다.
- 전체 수/일치 수, 검색 결과 0건 전용 상태, 조건별 삭제·전체 초기화, Escape focus 복귀와 responsive 접근성 계약을 추가한다.

### Changed

- Issue #83의 text normalization/operator primitive를 Task/Project filter가 공유하도록 분리하고 Project 전용 predicate는 독립 adapter로 유지한다.
- 검색은 client-side read-only view state이며 Project API/DB/revision과 기존 Row Action 정렬·mutation 계약을 변경하지 않는다.
- 사용자 기능 확장이므로 현재 main `0.23.1` 및 병행 중인 `0.24.0` 후보와 충돌하지 않도록 다음 MINOR 버전 `0.25.0`을 사용한다.

## [0.23.2] - 2026-09-23

### Fixed

- Issue #108: Excel 내보내기 `Gantt` 시트의 주차 헤더에서 ISO week year와 `W` 접두어를 제거하고 주차 번호만 표시한다.
- 월 헤더의 `YYYY-MM` 형식과 기존 ISO week 계산/그룹 경계는 유지하며, 연말·연초 `W53 → W01` 경계를 회귀 테스트로 고정한다.

### Changed

- API/DB 계약 변경 없이 기존 Excel 표시 형식만 수정하므로 Semantic Versioning 정책에 따라 `0.23.1`에서 PATCH 버전 `0.23.2`로 증가한다.


## [0.23.1] - 2026-09-22

### Fixed

- Issue #104: 프로젝트에 Dependency Link가 존재할 때 관계가 없는 Task의 Context Menu mutation까지 전역 비활성화되던 회귀를 수정한다.
- Context Menu/단축키/Task Editor와 서버 Task·Hierarchy·Subtree Delete 검증을 선택 Task 또는 영향 subtree 기준으로 좁혀, unrelated Link는 그대로 보존하면서 unlinked Task의 편집·이동·삭제를 허용한다.
- 관계 endpoint 자체와 관계가 포함된 영향 subtree는 기존 fail-closed 안전 계약을 유지한다.

### Changed

- 하위 호환 UI/서버 권한 판정 버그 수정이므로 Semantic Versioning 정책에 따라 `0.23.0`에서 PATCH 버전 `0.23.1`로 증가한다.

## [0.23.0] - 2026-09-22

### Added

- Issue #83: Project 일정 화면에 Task 통합 텍스트, effective 일정 기간, type/schedule mode, progress/duration, 할당 여부, 특정 Resource/Group ANY·ALL 검색/필터를 추가한다.
- 일치한 하위 Task를 표시할 때 ancestor Summary를 context row로 유지하고 실제 match count와 분리하며, 숨겨진 Task endpoint를 가진 dependency line은 표시하지 않는다.
- Resource 탭에 이름/code, Resource/Group 종류, 활성 상태, 연결 Task 기간 기반 필터를 추가하고 전체 Project workload 집계와 필터된 표시 행을 명확히 구분한다.

### Changed

- 검색/필터는 Project mutation·revision·DB 저장 없이 page-session view state로 동작하고 일정/리소스 탭별 상태를 유지한다.
- 사용자에게 노출되는 검색/필터 기능 확장이므로 Semantic Versioning 정책에 따라 `0.22.0`에서 `0.23.0`으로 증가한다.

## [0.22.0] - 2026-09-22

### Added

- Issue #97: Gantt의 FS/lag=0 작업 관계 생성·삭제를 보호된 Link API와 SQLite transaction에 연결하고 canonical snapshot으로 동일 SVAR instance를 동기화한다.
- Link 생성·삭제 후 dependency graph를 재계산해 Auto Task와 downstream 일정 및 Summary 파생값을 갱신하며, cycle/self/duplicate/Summary endpoint/Manual conflict를 원자적으로 거부한다.
- `POST /api/projects/{publicId}/links`와 `DELETE /api/projects/{publicId}/links/{linkId}`에 edit session, exact Origin, strong If-Match, Project isolation을 적용한다.

### Changed

- 사용자 기능/API 확장이므로 Semantic Versioning 정책에 따라 `0.21.1`에서 `0.22.0`으로 증가한다.

이 프로젝트의 주요 변경은 Semantic Versioning과 [CI/CD 정책](docs/CI_CD.md)에 따라 기록한다.

## [Unreleased]

## [0.21.1] - 2026-09-22

### Changed

- Issue #96: Task Editor의 작업 정보와 Resource allocation 입력을 content-aware grid로 조정해 넓은 화면에서 불필요한 stretching을 줄인다.
- 작업명은 주 입력 폭으로 제한하고 일정은 날짜/기간/확정 종료일에 맞는 비율, 진행률 slider는 최대 폭, Resource 투입률은 날짜보다 좁은 폭을 사용한다.
- 768px 이하에서는 기존 1열 stack으로 전환하며 Task PATCH, revision, dirty/stale/readonly, Assignment 저장 및 Relation 계약은 변경하지 않는다.
- 기존 기능의 호환 UI 밀도 보완이므로 `0.21.0`에서 PATCH 버전 `0.21.1`로 증가한다.

## [0.21.0] - 2026-09-22

### Added

- Issue #76: Project Workspace에 WAI-ARIA 기반 `일정 / 리소스` peer view 탭을 추가하고 두 panel을 mount 상태로 유지해 탭 전환 중 Gantt instance/state가 불필요하게 초기화되지 않도록 한다.

### Changed

- Global Header를 기존 75rem 제한에서 분리한 full-width App Shell로 변경하고 현재 전역 메뉴에 `aria-current`를 제공한다.
- Project Header를 프로젝트명과 편집 상태 중심의 compact context bar로 재구성하고 Description/Owner/Revision은 Info UI로 이동한다.
- 읽기 전용 편집 비밀번호 form은 상시 노출하지 않고 명시적 `편집 잠금 해제` Dialog에서만 입력하도록 변경한다.
- Resource workload를 Gantt 하단 portal에서 독립적인 full-width Resource View로 이동하고 Summary, M/D·M/M·Refresh toolbar, Group → Resource → Task hierarchy를 정돈한다.
- Issue #87의 `docs/UI_UX_GUIDELINES.md`와 UI/UX Agent 계약을 이번 Workspace 구현에 적용한다.
- 사용자 UI의 하위 호환 기능 확장이므로 Semantic Versioning 정책에 따라 `0.20.2`에서 `0.21.0`으로 증가한다.

## [0.20.2] - 2026-09-22

### Fixed

- Issue #80: Task Editor의 관계 표시가 `window.location.pathname` 파싱과 별도 Project GET에 의존하던 회귀를 수정하고, `ProjectWorkspace`가 이미 보유한 동일 canonical `tasks + links + revision` snapshot을 직접 사용하도록 변경한다.
- Grid 더블클릭, Chart 더블클릭, Context Menu → Edit에서 동일한 선행·후행 관계가 표시되고 Editor open만으로 mutation이 발생하지 않도록 Chromium E2E 회귀를 추가한다. 관계 표시 자체는 별도 Project GET에 의존하지 않는다.
- Readonly/Link 포함 일정에서도 Grid·Chart 더블클릭으로 조회용 Editor를 열 수 있고, 관계의 상대 작업명/externalId/type/lag 및 multiple relation 표시를 유지한다.

### Changed

- `0.20.1`이 Issue #77에서 사용되었으므로 하위 호환 회귀 결함 수정인 Issue #80은 다음 PATCH 버전 `0.20.2`를 사용한다.

## [0.20.1] - 2026-09-22

### Fixed

- Issue #77: Task Context Menu를 열 때 첫 번째 항목인 `Add`에 자동 focus가 지정되어 submenu가 즉시 열리던 회귀를 수정한다.
- 최초 focus는 root menu container에 두고, hover 또는 ArrowDown/ArrowUp/Home/End 등 사용자의 명시적 탐색 이후에만 menuitem과 submenu가 활성화되도록 변경한다.
- Grid와 Chart 모두에서 최초 open, close 후 reopen, pointer hover, keyboard navigation을 Playwright 회귀 테스트로 검증한다.

### Changed

- 하위 호환 UI 결함 수정이므로 Semantic Versioning 정책에 따라 `0.20.0`에서 `0.20.1`로 증가한다.

## [0.20.0] - 2026-09-21

### Changed

- Issue #74: Task Editor를 작업 정보·리소스·관계 3개 탭으로 재구성하고 Header/Tab/Footer는 유지한 채 Body만 스크롤하도록 대형 반응형 modal layout을 적용한다.
- WAI-ARIA tab pattern에 맞춰 Arrow Left/Right, Home/End 키보드 탐색과 focus-visible을 제공하고 360/768/1440px에서 horizontal overflow를 방지한다.
- 리소스 할당은 검색·유형·할당됨 필터, 선택 우선 정렬, Resource/Group badge와 row/divider 구조로 정돈하고 기존 Task PATCH와 Assignment PUT 저장 계약은 분리 유지한다.
- 관계 정보는 wide 화면 2열, narrow 화면 1열로 표시하고 관계/할당 건수를 탭과 섹션에서 확인할 수 있게 한다.
- 하위 호환 사용자 UX 확장이므로 Semantic Versioning 정책에 따라 `0.19.0`에서 `0.20.0`으로 증가한다.

## [0.19.1] - 2026-09-21

### Fixed

- Issue #75 정식 release gate에서 좁은 viewport의 행 작업 버튼을 Playwright가 자동 스크롤한 직후 메뉴를 열면서 지연된 `scroll` 이벤트와 경합하던 E2E 불안정성을 수정한다.
- 반응형 메뉴 검증은 작업 trigger를 먼저 `scrollIntoViewIfNeeded()`로 안정화하고 두 animation frame 뒤에 메뉴를 열어 실제 사용자 흐름인 ‘스크롤 완료 후 클릭’을 검증한다.

### Changed

- `v0.19.0` annotated tag의 release run #18은 candidate build/GHCR write 이전 Chromium E2E에서 실패했으므로 tag를 이동·삭제·재사용하지 않는다.
- 실패한 exact version을 덮어쓰지 않는 릴리스 정책에 따라 후속 PATCH 버전 `0.19.1`로 정식 release를 재진행한다.
## [0.19.0] - 2026-09-21

### Changed

- Issue #75: 프로젝트 목록 페이지를 일반 Form 폭과 분리해 최대 100rem의 wide layout으로 확장하고 Header/Table 좌우 기준선을 맞춘다.
- 프로젝트명을 primary navigation으로 유지하면서 행 작업을 `프로젝트 복사`·`링크 복사`·`삭제`가 포함된 accessible overflow menu로 통합한다.
- Header/Row typography, divider, hover/focus-within, Description 우선 열 배분과 반응형 horizontal scroll을 정리한다.
- 기존 링크 복사 fallback과 프로젝트 삭제 재인증/If-Match/오류 처리 계약은 변경하지 않는다.
- 하위 호환 사용자 UX 확장이므로 Semantic Versioning 정책에 따라 `0.18.0`에서 `0.19.0`으로 증가한다.


## [0.18.0] - 2026-09-21

### Added

- Issue #72: 편집 권한이 있는 Grid/Chart 작업의 우클릭 메뉴를 SVAR Willow 기본 작업 흐름에 맞춰 Add, Convert to, Edit, Cut, Copy, Paste, Move, Indent, Outdent, Delete로 확장한다.
- `POST /api/projects/{publicId}/task-commands`를 추가해 생성 위치 지정, 형식 변환, sibling 재정렬, indent/outdent, cut-paste reparent, subtree copy를 서버 권위의 단일 transaction으로 처리한다.
- Canonical hierarchy 동기화는 SVAR 공개 `move-task` action을 사용해 parent/sibling 변경을 반영하며, 구조 변경 중 불필요한 Gantt recovery remount를 방지한다.
- Ctrl/Cmd+X, Ctrl/Cmd+C, Ctrl/Cmd+V와 Delete/Backspace/Ctrl+D 작업 단축키를 추가한다.

### Changed

- 계층 명령 성공 시 전체 canonical snapshot을 반환하고 Project revision을 정확히 1 증가시키며, 기존 Dependency Link가 있는 일정은 기존 정책대로 계층 mutation을 거부한다.
- subtree copy는 리소스 할당을 조용히 누락하지 않도록 할당이 있는 원본을 `TASK_COPY_ASSIGNMENTS_UNSUPPORTED`로 명시적으로 거부한다.
- 하위 호환 사용자 기능/API 확장이므로 Semantic Versioning 정책에 따라 `0.17.0`에서 `0.18.0`으로 증가한다.


## [0.17.0] - 2026-09-19

### Added

- Issue #68: 작업 캘린더 Preview/저장 경로에 기존 `FS/lag=0` Dependency를 포함하는 서버 권위 forward-pass 재계산을 추가한다.
- `changedTasks`에 `CALENDAR` / `DEPENDENCY` / `SUMMARY` 원인과 실제 lower bound를 만든 선행 작업 External ID를 포함한다.
- Calendar 변경 후 Manual 후행 작업이 FS lower bound를 위반하면 `MANUAL_DEPENDENCY_CONFLICT`로 전체 저장을 거부한다.

### Changed

- Dependency Link 존재만으로 반환하던 `CALENDAR_RECALC_UNSUPPORTED` 제한을 제거하고, cycle은 `DEPENDENCY_CYCLE`, 지원 외 구조는 `UNSUPPORTED_SCHEDULE_STRUCTURE`로 구분한다.
- Calendar rule/date, Auto Task, Summary 파생값과 Project revision은 하나의 SQLite transaction에서 저장하며 revision은 정확히 1 증가한다.
- 하위 호환 일정 기능 확장이므로 Semantic Versioning 정책에 따라 `0.16.1`에서 `0.17.0`으로 증가한다.


## [0.16.1] - 2026-09-18

### Fixed

- Issue #67: Docker Compose가 `.env`의 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 app 컨테이너에 전달하지 않던 결함을 수정한다.
- 관리자 비밀번호 누락 시 Compose config 단계에서 fail-fast하고, CI Docker smoke에서 실제 컨테이너 환경 전달·인증 성공/거부·로그 비노출을 검증한다.

### Changed

- 하위 호환 Docker 배포 결함 수정이므로 Semantic Versioning 정책에 따라 `0.16.0`에서 `0.16.1`로 증가한다.

## [0.16.0] - 2026-09-18

### Added

- Issue #57: 프로젝트별 작업 캘린더 관리 기능을 추가한다. 대한민국을 기본 국가로 하고 중국, 베트남, 필리핀, 태국, 멕시코, 미국의 2026년 국가 공휴일 fixture와 출처/version metadata를 저장소에 고정한다.
- 국가 규칙은 프로젝트 전체 또는 기간 범위로 적용할 수 있으며, 조직·개인·프로젝트 휴무일을 별도 CUSTOM 규칙으로 관리한다.
- Scheduling Domain에 명시적 `NON_WORKING` / `WORKING` 날짜 예외를 추가해 중국·베트남의 보충 근무일처럼 주말을 근무일로 전환하는 규칙을 지원한다.
- `GET /api/work-calendars/countries`, `GET/PUT /api/projects/{publicId}/work-calendar`, `POST /api/projects/{publicId}/work-calendar/preview` API와 Preview UI를 추가한다.
- 리소스 공수 계산은 Project + Resource Group + Resource 휴무일을 합성한 Effective Calendar를 사용한다.

### Changed

- 기존 `project_holidays` 데이터는 migration에서 신규 작업 캘린더 모델로 손실 없이 옮기고 호환 VIEW/trigger를 유지한다.
- 신규 프로젝트에는 생성 시점의 대한민국 `FULL_PROJECT` 국가 규칙을 기본 생성하며, 기존 프로젝트에는 migration만으로 국가 규칙을 자동 추가하지 않는다.
- 작업 생성·수정·삭제 및 하위 작업 삭제 재계산은 신규 Project Calendar를 서버 권위 일정 계산에 사용한다.
- 사용자 기능, API와 DB 계약을 하위 호환으로 확장하므로 Semantic Versioning 정책에 따라 `0.15.0`에서 `0.16.0`으로 증가한다.

## [0.15.0] - 2026-09-18

### Added

- Issue #64: Docker/server stdout에 JSON 한 줄 구조화 logger, 실제 `LOG_LEVEL` 필터, 민감 필드 redaction과 안전한 500 진단을 추가한다.
- 검증된 `X-Request-ID` 또는 서버 UUID를 API lifecycle, 오류 body, 응답 header와 서버 로그에서 동일하게 사용하는 request correlation을 추가한다.
- runtime configuration, DB migration, application startup과 readiness 장애/복구 운영 이벤트 및 Nginx↔Docker 추적 문서를 추가한다.

### Changed

- Issue #61의 리소스 관리자 인증 진단을 공통 logger에 연결하고 주요 Project/Task/Resource/Export API를 동일 request lifecycle 체계에 편입한다.
- 하위 호환 운영 관측성 및 request-correlation 기능 추가이므로 Semantic Versioning 정책에 따라 `0.14.1`에서 `0.15.0`으로 증가한다.


## [0.14.1] - 2026-09-18

### Fixed

- Issue #61: 리소스 편집 관리자 인증 실패 원인을 Docker/server stdout의 구조화 로그에서 구분할 수 있도록 진단 로그를 추가한다.
- 비밀번호 미설정·정책 위반·불일치를 `ADMIN_PASSWORD_NOT_CONFIGURED`, `ADMIN_PASSWORD_POLICY_INVALID`, `ADMIN_PASSWORD_MISMATCH`로 구분하면서 외부 API는 기존 `RESOURCE_ADMIN_AUTH_FAILED` 계약을 유지한다.
- 비밀번호, session token, Cookie/Authorization 및 예외 원문이 로그에 노출되지 않도록 회귀 테스트를 추가하고 `requestId` 기반 추적 절차를 문서화한다.

### Changed

- 하위 호환 운영 진단/보안 수정이므로 Semantic Versioning 정책에 따라 `0.14.0`에서 `0.14.1`로 증가한다.

## [0.14.0] - 2026-09-17

### Added

- Issue #56: 작업별 개별 리소스에 계획 투입 시작일·종료일·투입률을 저장하고 프로젝트 근무일 기준 M/D를 계산한다.
- 프로젝트 화면에 `그룹 → 리소스 → 작업` 계층의 리소스 공수 조회를 추가하고 M/D와 설정된 기준의 M/M 전환, 미설정 공수 및 과투입 표시를 제공한다.
- `GET /api/projects/{publicId}/resource-workload` 집계 API와 SQLite `0005_resource_workload.sql` migration을 추가한다.

### Changed

- `RESOURCE_MD_PER_MM`이 유효한 양수일 때만 M/M 환산을 제공하고, 미설정 시 임의 기준을 사용하지 않는다.
- 하위 호환 사용자 workflow와 API/DB 계약 추가이므로 Semantic Versioning 정책에 따라 `0.13.0`에서 `0.14.0`으로 증가한다.

### Fixed

- 공수 조회 영역이 기존 프로젝트 작업면의 Gantt 폭·스크롤 계약을 변경하지 않도록 portal로 격리하고, E2E 레이아웃 검증 경계를 실제 `.project-schedule`로 맞춘다.


## [0.13.0] - 2026-09-16

### Added

- Issue #28: 프로젝트의 Grid와 Gantt Chart를 계층/WBS, 시작·종료일, 근무일 기간, 진행률과 함께 Excel(.xlsx)로 내보내는 기능을 추가한다.
- 내보내기 실행 때마다 작업 관계 포함/제외/취소를 명시적으로 선택하며, 관계 포함 시 Dependencies 시트와 Gantt 관계 화살표를 생성한다.
- canonical snapshot과 strong If-Match를 사용해 동일 revision의 읽기 전용 데이터를 내보내고, 외부 Excel 서비스나 SVAR PRO export 기능에 프로젝트 데이터를 전송하지 않는다.

### Changed

- 사용자 기능 추가에 따라 Semantic Versioning 정책으로 애플리케이션 버전을 0.12.0에서 0.13.0으로 증가한다.


## [0.12.0] - 2026-09-16

### Added

- Issue #19: 프로젝트에 종속되지 않는 글로벌 리소스와 리소스 그룹을 관리하고, Task/Summary/Milestone에 개별 리소스 또는 그룹을 직접 할당·해제할 수 있다.
- 별도 `resource_catalog_admin` 세션, catalog revision, Project revision 기반 동시성 검증과 SQLite `0003_resource_catalog.sql` migration을 추가한다.
- `/resources` 관리 화면과 Task Editor의 리소스/그룹 다중 할당 UI를 추가한다. SVAR PRO Resource API는 사용하지 않는다.

### Changed

- Assignment PUT 성공 응답을 `project`, `tasks`, `links`, `assignments` 전체 canonical aggregate와 strong Project ETag를 반환하는 계약으로 확정한다.
- 사용자 workflow와 API/DB 계약을 하위 호환으로 확장하므로 Semantic Versioning 정책에 따라 `0.11.1`에서 `0.12.0`으로 증가한다.

## [0.11.1] - 2026-09-15

### Changed

- Issue #51: Gantt `주` 표시의 하위 Chart Header를 날짜 범위에서 ISO 8601 Week(`W01`~`W53`)로 변경했다.
- ISO week 계산을 독립 helper로 분리하고 월 경계 및 `W52/W53 → W01` 연말·연초 경계를 단위 테스트로 검증한다.
- Chromium E2E에서 ISO week Header 표시, 날짜 범위 제거, `일 ↔ 주` 반복 전환 시 Gantt/API 인스턴스 유지와 일 모드 주말 강조 회귀를 검증한다.

## [0.11.0] - 2026-09-15

### Added

- Issue #36: Task Editor의 진행률 입력을 0~100%, 1% 단위 Slider로 변경하고 현재 값을 명시적으로 표시한다.
- Task에 여러 줄 Description과 `http://`/`https://` URL을 저장할 수 있으며, 위험한 URL scheme은 클라이언트와 서버에서 거부한다.
- URL이 저장된 Grid 행/Chart 작업은 일반 클릭으로 새 탭에서 링크를 열며 drag/resize/우클릭 동작과 분리한다.
- SQLite migration `0002_task_description_url.sql`을 추가하고 canonical snapshot, 프로젝트 복사, subtree 삭제 응답까지 신규 필드를 보존한다.

### Fixed

- 기존에 저장된 소수 진행률은 다른 필드만 편집할 때 저장을 막지 않도록 호환성을 유지하고, 사용자가 Slider로 변경하는 값부터 1% 정수 단위를 적용한다.
- 프로젝트 복사 시 Description/URL을 원본 복사 transaction 안에서 함께 저장하여 all-or-nothing 계약을 유지한다.

## [0.10.0] - 2026-09-15

### Added

- Issue #34: Task Editor에 현재 작업의 선행/후행 관계를 조회 전용으로 표시한다. 상대 작업명과 externalId, 관계 유형, lag를 함께 보여주며 Editor 기준 revision과 동일한 canonical snapshot만 채택해 stale 관계 혼합을 차단한다. 사용자 기능 추가에 따라 버전을 `0.10.0`으로 갱신한다.


## [0.9.0] - 2026-09-15

### Added

- Issue #35: Gantt Chart 상단에서 기본 일 단위와 주 단위를 즉시 전환할 수 있다. 전환은 동일 SVAR Gantt 인스턴스를 유지하며 일 보기에서만 기존 주말 강조를 표시한다. 사용자 기능 추가에 따라 버전을 `0.9.0`으로 갱신한다.

## [0.8.3] - 2026-09-15

### Fixed

- Issue #37: 프로젝트 직접 진입뿐 아니라 브라우저 history/BFCache 복원에서도 서버의 현재 편집 세션을 다시 확인한다. 재검증 중 작업공간을 inert 처리하고, 만료·잘못된 응답·조회 실패는 fail-closed로 읽기 전용 재진입시켜 stale edit UI를 폐기한다. 정상 edit 재검증은 기존 Gantt 인스턴스를 유지한다.

## [0.8.2] - 2026-09-15

### Fixed

- Issue #40: Task Editor E2E의 스크롤 불변성 검증이 레이아웃 시점마다 달라질 수 있는 전체 scrollable DOM 목록을 비교하지 않도록 변경했다. `window`, 프로젝트 작업공간, SVAR Grid, Chart의 명시적 컨테이너 위치만 비교하고 실제 스크롤에 따른 메뉴 닫힘 검증은 전용 `task-context-menu-scroll.spec.ts`에 유지하여 동일 head 재실행에서도 안정적으로 회귀를 검출한다.

## [0.8.1] - 2026-09-15

### Fixed

- Issue #33: 운영 상단 주요 메뉴에서 `Gantt 데모` 링크를 제거한다. `/gantt-demo` route와 fixture는 SVAR 통합·timezone/hydration E2E 검증 자산으로 유지하고, 헤더 회귀 테스트는 프로젝트 메뉴와 알림 hit-area 및 데모 링크 미노출을 검증한다.
- 저장이 거부된 drag/resize의 canonical 조회가 성공하면 동일 Gantt 인스턴스에 서버 snapshot을 동기화하고, 조회 실패 시에만 강제 reset하여 검증되지 않은 로컬 변경을 폐기한다. 관련 비동기 E2E는 실제 스크롤 상태와 canonical 일정 복구를 기다려 검증한다.


## [0.8.0] - 2026-09-15

### Added

- Issue #27: 기존 프로젝트의 저장 일정·계층·의존관계·휴일을 독립 프로젝트로 원자 복사하고 새 ID·편집 비밀번호를 발급한다. 목록과 상세 작업공간에서 복사 대화상자에 진입할 수 있으며 선택적으로 진척률을 초기화한다.
- Issue #8: production 내부망 HTTP opt-in, 외부 URL 기반 쿠키 정책, Nginx HTTP 예제 및 production HTTP/HTTPS 브라우저·영속성 CI.
- Issue #31: Grid·Chart 작업 우클릭 메뉴에 보호된 작업 삭제를 추가하고, 자손이 있으면 범위를 확인한 뒤 서버가 저장 계층을 재계산하여 하나의 transaction으로 subtree를 삭제한다. 사용자 기능/API 확장에 따라 버전을 `0.7.0`으로 갱신한다.
- PR #23 후속: 작은 화면의 알림 아이콘·상단 navigation 겹침과 인증 오류 진단 코드 누락을 보완하고 관련 UX 계약·회귀 검증을 정리한다. 원격 결과는 후속 PR에 기록한다.
- 공간을 차지하지 않는 5초 Toast와 최대 50건 오류 알림함·미확인 표시·안전한 내용 복사 (#18).
- 목록과 상세 화면의 공용 프로젝트 링크 복사 및 clipboard 거부/미지원 시 수동 복사 (#21). APP_BASE_URL/publicId 기반 직접 접근과 기존 권한을 유지한다.
- Grid 행/Chart 막대 우클릭 및 키보드로 여는 작업 정보 편집기 (#4). 명시적 PATCH 저장, 근무일 기간, 권한/요약 작업 읽기 전용, 실패 시 초안 보존과 Revision 충돌 재검토를 제공한다. 사용법과 검증 범위는 [Task Editor](docs/TASK_EDITOR.md)를 참조한다.

### Fixed

- 모달 top layer 안에서 안내를 확인할 수 있도록 dialog 내 live region을 제공하고, 전역 status 선택자로 발생하던 W05 E2E strict mode 오류를 수정했다. 관련 [UX 계약·CI 실패 분석·보충 테스트 계획](docs/PROJECT_UX.md)을 참조한다.
- 작업 저장 중 Gantt 재마운트를 제거하고 서버 확정 snapshot을 같은 인스턴스에 반영하도록 개선 (#3). 기존 화면 상태 보존 및 중복 mutation 차단 회귀 검증은 해당 PR 결과로 추적.

### Repository layout

- Vitest/Playwright 설정을 `tests/config/`로 이동하고 명시적 config 선택과 root/외부 cwd 테스트 발견 검증을 추가했다 (#13).
- 배포 파일을 `deploy/`로 이동하고 Compose 프로젝트명 명시, CI/Dependabot 참조와 격리 Compose 재생성·영속성 검증을 추가했다 (#12).

### Changed

- annotated `v*` tag ref를 지정한 수동 실행에서도 기존 Semantic Release 검증과 GHCR digest smoke를 동일하게 수행할 수 있도록 release workflow 실행 경로를 보완했다.
- 프로젝트명 하단의 Revision/시간대/휴일/작업/연결·펼침 설정을 제거하고 설정 기능을 헤더 버튼의 별도 창으로 이동했다 (#9).
- 목록의 삭제 버튼을 항상 표시하되 기존 세션과 무관하게 새로 입력한 비밀번호 확인 후 보호 DELETE/If-Match를 호출한다 (#10).
- Grid 행 +의 첫 하위 추가 시 확인 팝업 없이 기존 명시적 요약 전환 옵션을 전송한다 (#11). 마일스톤/계층·집계 검증은 유지한다.
- Grid Header 우클릭 표시 열 선택으로 전환하고 외부 ID를 기본 숨김 처리. 별도 외부 ID 표시/숨기기 버튼 제거.
- Grid/Chart 상단의 ‘작업 추가 또는 삭제’ 패널과 전용 UI 상태 제거. Native Grid `+`와 서버 Task 삭제 API는 유지.
- 새 작업 생성 시 이름·시작일·기간 입력을 제거하고 `새 작업`·오늘·1일 자동 적용(Milestone은 0일 유지). 과거 Summary 전환 확인은 #11로 대체한다.
- 과거 로컬 검증 보류 기록은 `docs/PENDING_TESTS.md`에 보존한다. 이번 다섯 이슈는 사용자 승인에 따라 GitHub Actions로 검증하며, 최종 head의 실제 결과는 PR #23에서 추적한다.

## [0.6.0] - 2026-09-12

### Added

- 편집 권한을 확인하는 Project 삭제와 전체 목록의 표 형태 UI
- SVAR Grid Header/행 `+` 기반 최상위·하위 작업 추가와 명시적 상위 Summary 전환
- 하위 일정 변경에 따른 조상 Summary 일정·진척 집계
- 외부 ID 표시 선택, 오늘/1일 기본값, 주말 음영, 사용자 locale 날짜 표시

### Changed

- 프로젝트 설정을 접고 프로젝트·Grid·Chart Header를 유지하는 내부 세로 스크롤 작업공간

## [0.5.0] - 2026-09-12

### Added

- D02 승인에 따른 전체 Project 목록 API와 홈 목록 화면; 생성 후 복귀·새로고침 시 저장 목록 표시
- 목록은 공개 summary만 반환하고 기존 프로젝트별 편집 인증 유지

### Changed

- 현재 비공개 플랜에서 main/tag 보호 규칙 미강제 위험을 수용하고 GHCR 자동화를 진행하도록 D05 확정
- 최초 원격 push에서 확인한 PAT `workflow` scope 누락을 배포 선행 조건으로 문서화
- PAT 권한 보완 후 실제 main/`v0.4.0` Actions·private GHCR 게시·digest 실행 검증 완료 기록 추가

## [0.4.0] - 2026-09-12

### Added

- main commit마다 검증을 통과한 GHCR `ci-<full SHA>` 테스트 이미지 게시와 registry digest 재다운로드 검증
- 게시 이미지의 Project/Task HTTP 저장·권한·재시작 persistence 검증

### Changed

- Commit 테스트 이미지와 Semantic Version release 이미지의 태그 공간 분리
- BuildKit SBOM/provenance를 유지하고 GitHub 서명 attestation은 지원 플랜에서 명시적으로 활성화

## [0.3.1] - 2026-09-12

### Changed

- D04 운영 결정을 GHCR private, 최소 `packages: read`, 필수 CI, 보호된 `v*` tag와 지정 release 권한으로 확정
- Pull Request는 유지하되 필수 승인 review 수를 0으로 설정
- 과거 노출 credential의 재사용을 사용자 수용 잔여 위험으로 기록하고 원격 차단 사유를 인증 미구성으로 변경

## [0.3.0] - 2026-09-12

### Added

- Project 화면의 좌측 계층 Task Grid와 우측 동기 Gantt Chart 작업공간
- 빈 일정, 생성 직후 양쪽 표시, Desktop geometry와 narrow 내부 scroll Browser 회귀 검증

### Changed

- Project route가 viewport 폭·높이를 사용하고 Project 설정과 Task 관리를 접이식으로 표시

### Fixed

- 빈 Project에서 Gantt가 렌더링되지 않던 문제와 좁은 화면에서 Gantt min-content가 document 전체를 확장하던 문제

## [0.2.0] - 2026-09-12

### Added

- Project별 root Task/Milestone 생성·수정·삭제와 실제 SVAR pointer persistence
- GitHub Actions application/E2E/container CI
- Semantic version tag 기반 GHCR image publish, SBOM/provenance와 registry digest smoke
- SQLite migration/readiness 및 non-root persistent container 기반

### Security

- Project edit session, optimistic concurrency와 transaction 내부 authorization 재검증
- Workflow 최소 권한, immutable Action SHA와 base image digest 정책

## [0.1.0] - 2026-09-11

### Added

- Next.js, SQLite migration/repository, SVAR Core와 Project 생성·직접 Readonly 기반
- Project edit password/session lifecycle
- Working Calendar와 Leaf/Milestone Scheduling Engine 기반

## [0.90.1] - 2026-10-06

### Fixed

- Issue #454: 물류 설비·시스템 유형 목록의 열 너비·행 밀도·사용 건수 정렬과 편집 dialog action 정렬을 정돈한다. 기존 유형 code·usage·필터·권한·revision 계약을 유지한다.
- 최소824px 표의 이름·코드·상태·사용·작업 열을 명시하고 좁은 화면의 키보드 focus에 필요한 가로 이동을 표 내부에서 처리한다. 짧은 한 줄 fixture는5폭에서47px이며 긴 값은 자연스럽게 줄바꿈한다.
- 수정·비밀번호 dialog의 pending 조작과 초점을 보호하고, 412 뒤 최신 목록 조회 실패/401 원인을 유지하며 열린 수정 초안의 명시 조회 복구를 제공한다.

## [0.90.0] - 2026-10-06

### Added

- Issue #453: 리소스와 리소스 그룹을 독립 탭의 전체 폭 목록으로 구성하고 탭별 검색·상태·스크롤 및 구성원 초안을 보존한다. 생성 dialog와 선택한 리소스의 프로필 명시 저장으로 상시 행 편집기의 밀도를 줄인다.

### Changed

- 기존 관리자 권한·카탈로그 revision·역할/등급·usage 및 구성원 저장 계약을 유지한다. Application version은 `0.90.0`이며 이번 작업 범위는 PR CI 시작까지다.
- 최신 main 0.87.1의 #461/#462 및 Release corrective 변경과 source-map-js 1.2.2 lockfile을 보존하여 후보를 재정렬한다.

## [0.87.1] - 2026-10-06

### Fixed

- Issue #461 corrective: 실패한 v0.86.0 GHCR Release Run #136.1의 static quality에서 발견된 `source-map-js 1.2.1` High 취약 버전을 재사용하지 않는다. 최신 main에 반영된 `source-map-js 1.2.2` 이상을 정적 회귀로 고정한다.
- Release static quality가 audit 등 선행 gate에서 실패해 production build 시작 step이 실행되지 않은 경우, 빈 `started_ms`로 setup metric recorder가 2차 실패하지 않도록 build 시작 output이 존재할 때만 종료 계측을 수행한다.

### Changed

- Application version을 `0.87.0`에서 `0.87.1`로 증가한다. immutable 실패 tag `v0.86.0`은 이동·덮어쓰기·재사용하지 않고 same-Issue corrective PATCH로 검증한다.

## [0.87.0] - 2026-10-06

### Added

- Issue #462: 완료 단계 소속 조회를 유형·검색·기간·리소스·WBS 범위와 조합하고 선택 Grid 열과 공통 Editor 진입을 제공한다. full canonical 소속과 조회 가시성을 구분하며 기존 Gantt 상태를 보존한다.

### Changed

- Application version을 `0.86.0`에서 `0.87.0`으로 증가한다. 선행 #460/#461을 포함하는 순차 구현 PR이며 정식 릴리스는 게시하지 않는다.

## [0.86.0] - 2026-10-06

### Added

- Issue #461: Task/Summary 작업 정보에서 완료 단계의 검색·직접 지정·상속 복귀를 편집하고 Milestone 소속 작업 탭에서 명시 소속 초안을 원자 적용한다. Summary 일정은 파생 읽기 전용으로 유지한다.
- Milestone의 본인 상태와 소속 진척·Ready·선행 차단·수동 이벤트·완료 불일치 진단을 구분하고 명시 완료/재개 및 초안 보호를 적용한다.

### Fixed

- Issue #475 follow-up: Generic Finalizer의 release tag 접근을 단일 process-scoped 인증 계약으로 통일한다. lifecycle mutation checkout은 credential persistence를 끄고 tag `ls-remote`·`fetch`·`push` 및 automatic finalizer의 exact tag evidence 조회가 inherited extraHeader를 reset한 뒤 단일 job-scoped Authorization header를 사용하여 duplicate header와 private-repo unauthenticated read를 함께 방지한다.
- Issue #475: Generic Release Finalizer가 FINAL marker 없는 closed Issue merge를 historical boundary로 오인해 그 이전 pending lifecycle을 숨기던 문제를 수정한다. closed merge는 mutation 대상에서 제외하되 non-actionable ordering barrier로 보존해 same-Issue retry coalesce가 이를 가로지르지 못하게 하고, exact FINAL marker까지 탐색을 계속한다.
- PR #470 review: 새 리소스를 선택했다가 해제하면 남은 역할·투입 초안 때문에 false dirty 상태가 유지되던 문제를 선택된 리소스 기준 canonical 비교로 수정한다.
- PR #470 review: 외부 변경으로 Milestone이 일반 Task로 바뀐 뒤 다시 불러올 때 더 이상 존재하지 않는 `소속 작업` 탭이 활성 상태로 남지 않도록 작업 정보 탭으로 정규화한다.
- PR #470 review: Membership 보유 Project의 Excel 보존 차단 오류에 명시 source와 target의 public Task ID를 포함하여 API의 구조화된 진단 계약을 지킨다.

### Changed

- Application version을 `0.85.1`에서 `0.86.0`으로 증가한다. 최신 main의 #452 release-candidate lifecycle 보완과 선행 #460 Stage Gate 구현을 함께 보존하며 이번 요청에서 정식 릴리스를 게시하지 않는다.

## [0.85.1] - 2026-10-06

### Fixed

- Issue #452: Main CI에서 검증한 non-docs `ci-<SHA>` candidate를 Generic Release Finalizer 판정 전에 삭제하지 않고 lifecycle handoff까지 보존하도록 GHCR 수명주기를 정합화한다.
- `release_required=false` finalize에서만 exact temporary candidate를 fail-closed helper로 정리하고, release-required candidate는 formal exact-digest promotion에 사용하도록 유지한다.
- Generic Finalizer/Resume 및 수동 finalize 경로에 temporary package cleanup을 위한 최소 `packages: write` 권한·job-scoped token과 정적 회귀 검증을 추가한다. 정식 image build/promotion은 계속 `release-image.yml`에만 위임한다.
- PR #469를 최신 `main` 0.85.0 / Issue #460 변경 위로 재정렬해 Milestone Stage Gate 구현과 문서를 보존한다.
- 실패한 immutable `v0.83.4`와 미게시 작업 후보 `0.83.5`는 재사용하지 않고 corrective PATCH `0.85.1`에서 새 Main verified candidate와 정식 GHCR promotion을 다시 수행한다.
- Application version을 `0.85.0`에서 `0.85.1`로 증가한다.

## [0.85.0] - 2026-10-05

### Added

- Issue #460: Task/Summary의 단일 명시 완료 단계 소속과 Summary 상속을 일정 Dependency 및 WBS와 분리하여 저장한다. canonical snapshot에 직접·유효 소속·상속 출처 및 Milestone의 소속 작업 진척·Ready·선행 차단·완료 불일치 진단을 제공한다.
- 작업 기본 필드와 소속의 복합 PATCH 및 여러 소속 변경의 batch command는 기존 edit session·Origin·If-Match 검증 아래 하나의 transaction/revision으로 처리한다. Summary의 파생 일정·진척은 읽기 전용을 유지한다.

### Changed

- Milestone 완료 전환을 서버에서 재검증하고 완료 단계의 명시·유효 소속 및 Dependency 구조 변경에는 먼저 재개하도록 요구한다. 일반 Task 진척과 비구조 편집은 기존 계약을 유지하고 완료 상태를 자동으로 연쇄 변경하지 않는다.
- 신규 Task↔Milestone Dependency 생성을 제한하며 기존 mixed Link의 조회·일정·명시적 편집·삭제 호환성을 보존한다.
- 소속 보존이 아직 지원되지 않는 Import/Copy/Template/Excel 경로는 명시적인 데이터 유실 방지 오류를 반환한다. Import의 기존 고정 성공 응답을 실제 저장으로 표시하지 않는다. 후속 Issue #464에서 완전한 보존을 구현한다.
- Application version을 `0.83.4`에서 `0.85.0`으로 증가한다. 별도 열린 PR #346의 `0.84.0`과 중복을 피하며 이번 요청에서 정식 릴리스를 게시하지 않는다.

## [0.83.4] - 2026-10-05

### Fixed

- Issue #452: 리소스·물류 유형·프로젝트 기준정보 관리자 페이지의 공통 시작점과 인증 presentation을 맞추고 비밀번호 입력의 경계·정렬·오류 연결을 명시한다. 관리자별 세션·API·권한 계약을 유지한다.
- 물류 관리자 세션 만료 후 새 로그인 입력이 mount되기 전에 focus를 시도하던 타이밍을 보정하여 재인증 focus 정책을 실제로 적용한다.
- Secondary button의 전역 외부 margin을 제거하고 toolbar/form/footer/독립 CTA가 간격을 소유하도록 기존 소비자를 이관한다. 링크·KPI·Task Editor의 의도 배치는 유지한다.
- 관련 인증·geometry 회귀와 제품 설계·UX·테스트 계획 문서를 동기화하고 Application version을 `0.83.3`에서 `0.83.4`로 증가한다.

## [0.83.3] - 2026-10-05

### Fixed

- Issue #439: GHCR Release candidate의 실제 container 이름 `mastergantt-release-candidate`를 registry Project/Task API smoke allowlist에 추가하여 v0.83.2 Release Run #131의 deterministic usage 오류를 수정한다.
- Release workflow 호출 인자와 registry smoke allowlist의 container 이름이 다시 어긋나지 않도록 정적 회귀 테스트를 추가한다.
- 실패한 annotated `v0.83.2` tag는 이동·재사용하지 않고 same-Issue corrective PATCH `0.83.3`에서 exact Main verified candidate digest 검증과 GHCR promotion을 다시 수행한다.
- Application version을 `0.83.2`에서 `0.83.3`으로 증가한다.

## [0.83.2] - 2026-10-05

### Changed

- Issue #439: PR/Main/Release의 checkout, Node/npm, Playwright, Next build cache, Docker Buildx/build-push setup 비용을 동일 JSONL/Step Summary 형식으로 계측한다.
- npm download cache는 OS/arch/Node/lockfile key와 exact hit/miss를 기록하고 `npm ci` 및 `node_modules` 비캐시 계약을 유지한다. Playwright browser cache는 baseline 10회 전에는 활성화하지 않는다.
- baseline analyzer를 workflow/event/job/metric별로 분리하고 서로 다른 successful run ID 10개 이상을 Phase 2 진입 기준으로 사용해 matrix shard와 rerun이 표본 수를 부풀리지 않도록 한다.
- cache miss에서도 기존 required quality/E2E/Docker gate를 그대로 실행하고 cache/artifact에 secret, runtime DB, test PASS evidence를 저장하지 않는 안전 계약을 문서·회귀 테스트로 고정한다.
- Application version을 `0.83.1`에서 `0.83.2`로 증가한다.

## [0.83.0] - 2026-10-05

### Added

- Issue #415: Excel 내보내기에 선택적 Resource Effort Summary/Detail을 추가해 역할별·개발자별 계획 M/D·M/M과 assignment grain 상세를 제공한다.
- Resource workload detail에 Calendar/range clipping이 반영된 canonical `effectiveWorkingDays`를 추가한다.

### Changed

- Excel 공수 견적은 #414 workload 서비스와 동일한 Project revision/range/`RESOURCE_MD_PER_MM` 기준을 재사용하며 assignmentId로 중복을 제거하고 여러 Group은 비가산 목록으로 표시한다.
- M/M 기준이 없거나 공수가 미설정된 경우 0으로 환산하지 않고 명시적인 미설정 상태를 유지한다.
- 기존 Gantt/Tasks/Project/Dependencies/Logistics 시트 순서와 Origin/If-Match/formula injection 보호를 유지하고 Application version을 `0.82.0`에서 `0.83.0`으로 증가한다.


## [0.82.0] - 2026-10-05

### Added

- Issue #430: Task/Summary Cut에서 source subtree 내부 Dependency는 허용하고 subtree 경계를 넘는 incoming/outgoing Dependency만 제한하는 boundary-aware 정책을 추가한다.

### Changed

- Context Menu `Cut`, `Ctrl/Cmd+X`, cut clipboard Paste와 server `reparent`가 동일한 Dependency boundary 판정을 사용하며 내부 Link의 ID/endpoints/type/signed lag를 이동 후에도 그대로 보존한다.
- 독립적으로 linked된 Paste anchor의 before/after 배치는 허용하되 linked leaf의 child 전환, Delete/Indent/Outdent/Convert 및 #378/#384 Copy 보호 정책은 유지한다.
- Unit/frontend model/SQLite service/Chromium 회귀와 Requirements/API/Scheduling/Relations/UX/Test Plan 문서를 동기화하고 Application version을 `0.81.0`에서 `0.82.0`으로 증가한다.

## [0.81.0] - 2026-10-05

### Added

- Issue #414: 기존 Resource workload에 PI/개발자/설비 담당/역할 미지정 수행 역할별 M/D·M/M subtotal과 `개발 견적` preset, 수행 역할·개발자 등급 drill-down을 추가한다.
- Resource Task detail에 canonical 진행률·상태/지연·일정과 allocation 기간/투입률, Resource 개발자 등급을 함께 표시한다.

### Changed

- #56의 Calendar/allocation 기반 계획 공수 산식과 assignmentId Grand Total dedup을 유지하면서 `assignment_role`을 분류 축으로만 확장한다. 역할 미지정은 Global Role에서 추정하지 않는다.
- 지연 판정은 #188 물류 대시보드와 동일한 Project timezone 기준 `progress < 100 && end < asOfDate`를 사용하며 progress/status는 계획 공수를 변경하지 않는다.
- Application version을 `0.80.0`에서 `0.81.0`으로 증가한다.

## [0.80.0] - 2026-10-04

### Added

- Issue #413: Task의 개인 Resource assignment에 수행 역할 `PI | DEVELOPER | EQUIPMENT_OWNER`를 저장하고 역할 우선 후보 필터 및 Resource별 역할 선택 UI를 추가한다.
- migration `0021_task_assignment_roles.sql`로 nullable `assignment_role`과 role membership/role-delete DB guard를 추가한다.

### Changed

- assignment target DTO가 Resource Global `roles`를 제공하고 Project assignment 응답/Project Copy/Project Template이 수행 역할을 보존한다.
- 사용 중인 Global Resource Role 제거는 Project/Task usage와 함께 `RESOURCE_ROLE_IN_USE`로 fail-closed한다. 역할 추가는 기존 사용 중 역할을 삭제하지 않는 diff 기반 갱신으로 처리한다.
- 역할 미지정 기존 assignment는 추정 backfill 없이 `NULL`로 유지하며 #56 allocation·Calendar·M/D·M/M 산식은 변경하지 않는다.
- Application version을 `0.79.2`에서 `0.80.0`으로 증가한다.

## [0.79.2] - 2026-10-04

### Fixed

- Issue #426: Resource Catalog의 Resource/Group pane을 정보량에 맞는 content-aware 비율로 재배치하고 중간 폭에서는 조기에 vertical stack하여 역할·등급·행 action 때문에 Resource identity가 collapse하는 회귀를 수정한다.
- Resource row를 Identity / Profile(현재 개발자 등급·Global 역할 요약 및 편집) / Lifecycle·Delete action으로 구분하고, 검색·생성·목록 geometry와 Group 구성원 footer의 `닫기` 좌측 / `구성원 저장` 우측 action hierarchy를 복구한다.
- #288의 개발자 등급 읽기 표시와 #412의 `전역 역할: 없음` 표시·역할 PATCH draft 보존을 유지하면서 390/768/1024/1440/1600px Chromium geometry 회귀와 관리 화면 공통 설계·QA 지침을 추가한다.
- 최신 main의 #418 scoped Header/Row add continuity를 보존하고 Application version을 `0.79.1`에서 `0.79.2`로 증가한다.

## [0.79.1] - 2026-10-04

### Fixed

- Issue #418: Workspace WBS 범위에서 native Grid Header `+`와 Row `+`의 의미를 scope-relative resolver로 통합한다. scoped Header는 active Summary root의 immediate child를, root/descendant Row는 해당 작업의 child를 생성하며 일반 Task first-child Summary 전환과 Milestone 차단을 기존 canonical 서버 계약으로 유지한다.
- canonical Gantt sync 뒤 `filter-tasks`를 같은 직렬 queue에서 적용하고 native add 전후 scroll/focus를 복원해 성공 저장 중 Grid 전체가 순간적으로 비거나 위치가 튀는 중간 상태를 제거한다. active scope와 동일 ProjectGantt/API instance, #412 Resource 역할 모델, #409 Relation Editor 식별자 검색 및 #416 Week Header 표시를 유지한다.
- 실제 SVAR Header/Row control, Milestone disabled semantics, requestAnimationFrame continuity probe와 pure intent Unit 회귀를 추가하고 Application version을 `0.79.0`에서 `0.79.1`로 증가한다.

## [0.79.0] - 2026-10-04

### Added

- Issue #412: Resource에 전역 역할 `PI`, `DEVELOPER`, `EQUIPMENT_OWNER`의 0..N 프로필을 추가하고 Resource Catalog 관리자 화면에서 다중 선택·표시할 수 있다.
- migration `0020_resource_roles.sql`로 Resource↔Role M:N을 저장하며 stable role CHECK, 중복 PK, Resource 삭제 cascade와 role→resource 조회 index를 추가한다.
- Resource Catalog create/update/response에 `roles`를 추가하고 기존 관리자 session·Origin·strong `If-Match`·catalog revision 계약을 유지한다.

### Changed

- 전역 `DEVELOPER` 역할과 `developerGrade`는 독립적으로 유지하며 역할 지정/해제가 등급을 자동 생성·삭제하지 않는다. 기존 #288의 Project System developer 신규 배정 시 등급 규칙은 변경하지 않는다.
- Resource Group 구성원 화면에는 현재 Resource 역할을 참고 정보로 표시하지만 membership, Task assignment, Project Equipment/System role, Calendar를 자동 변경하지 않는다.
- 최신 main의 #409 Relation taskId 검색 회귀 수정을 보존하고 Application version을 `0.78.1`에서 `0.79.0`으로 증가한다.

## [0.78.1] - 2026-10-04

### Fixed

- Issue #409: Context Menu `Copy ID`가 복사하는 canonical `taskId` UUID를 Relation Editor의 관계 추가 검색에서 직접 찾을 수 있도록 작업명·외부 ID·작업 ID 통합 검색을 추가한다.
- Relation Editor 후보/선택 상태에서 `externalId`와 `taskId`를 각각 `외부 ID`, `작업 ID`로 명확히 구분해 표시한다.
- taskId로 후보를 검색해도 Dependency Link 저장은 기존 `predecessorExternalId / successorExternalId` 계약을 유지하며 API/DB/Scheduling schema는 변경하지 않는다.
- 최신 main의 #416 Week Header 근무 가능 일수와 기존 #299/#407/#370 계약을 보존하고 Application version을 `0.78.0`에서 `0.78.1`로 증가한다.

## [0.78.0] - 2026-10-04

### Added

- Issue #416: Gantt Week Header의 기존 ISO `Wxx` 아래에 현재 Project Calendar 기준 실제 근무 가능 일수를 `N일` secondary text로 상시 표시해 여러 주의 capacity를 즉시 비교할 수 있게 한다.

### Changed

- #316의 canonical `workingDays`와 app-owned Week date class/MutationObserver lifecycle을 그대로 재사용하고, 요일별 근무 위치·공휴일명·비근무 사유는 기존 hover/focus Tooltip에서 확인하도록 정보 계층을 유지한다.
- 최신 main의 #299 Chart vertical DnD를 보존하면서 기존 ISO Week formatter, Week `cellWidth=68`, Day/Week 전환, Gantt/API instance, Scheduling/API/DB/revision 계약을 변경하지 않으며 390/768/1024/1440px Header geometry 회귀를 추가한다.
- Application version을 `0.77.0`에서 `0.78.0`으로 증가한다.

## [0.77.0] - 2026-10-04

### Added

- Issue #299: Gantt Chart의 Task/Summary/Milestone bar를 수직 Drag & Drop하여 같은 parent의 visible sibling 앞/뒤로 재정렬할 수 있다.
- vertical gesture는 axis lock 후 기존 수평 일정 이동/resize와 분리되고 protected hierarchy command에 정확히 한 번 저장된다. drop indicator와 긴 프로젝트 edge-scroll을 제공하며 reload와 후속 Task mutation에서도 canonical 순서를 유지한다.

### Changed

- 최신 main의 #300 Grid persistence, #335 linked same-parent reorder, #399/#407 subtree scope·scoped add, #384 selection, #367 timeline, #370 start-date quick-edit 계약을 보존한다.
- SVAR React Gantt 2.7.3 Chart의 X축-only bar drag 경계를 public `drag-task(top)` feedback과 server-authoritative `task-commands` bridge로 보완한다.
- Application version을 `0.76.1`에서 `0.77.0`으로 증가한다.

## [0.76.1] - 2026-10-04

### Fixed

- Issue #407: #399 Workspace 범위 탭에서 scope 여부만으로 모든 native Grid `+`를 차단하던 회귀를 수정해 scoped root/descendant의 유효한 Child Task 추가를 다시 허용한다.
- 행별 add 가능 여부를 subtree/milestone/권한 기준으로 판정하고 Context Menu Child/요약 작업 추가, 일반 Task first-child Summary 전환과 동일 canonical mutation 계약을 유지한다.
- scoped header/root-level add, root sibling/Outdent/Paste/DnD scope 탈출, Milestone child, readonly/mutation lock 및 #399 notification geometry 선제 차단을 유지하면서 #370 Date Picker와 #335 linked same-parent sibling reorder 계약을 보존한다.
- Application version을 `0.76.0`에서 `0.76.1`로 증가한다.

## [0.76.0] - 2026-10-04

### Added

- Issue #370: Project Workspace Grid의 `시작` 셀에서 Task/Milestone 시작일을 single click Date Picker로 빠르게 변경할 수 있다.
- getter-only `projectStart`는 서버 확정 effective `start` 표시를 유지하고, application-owned `input[type=date]` overlay가 선택 날짜를 기존 dependency-aware Task PATCH의 requested start 입력으로 전달한다.
- Summary/readonly/mutation lock 차단, Enter/Space keyboard open, Escape/focus restore, 실패 시 canonical 일정 유지 및 전용 Unit/Chromium E2E를 추가한다.

### Changed

- Grid 다중 선택 흐름에서 start-cell pointer intent를 보존하고 row selection을 먼저 확정한 뒤 현재 `projectStart` cell을 다시 찾아 Date Picker를 연다.
- 최신 main의 #335 linked-subtree sibling reorder, #399 Workspace 범위 탭, #384 다중 선택/복사, #367 timeline 확장, #303 Task status 계약을 보존한다.
- Application version을 `0.75.0`에서 `0.76.0`으로 증가한다.

## [0.75.0] - 2026-10-03

### Added

- Issue #335: Dependency Link가 연결된 Task/Milestone과 linked descendant를 포함한 subtree도 같은 parent 안에서는 Context Menu `Move Up/Down` 및 Grid `before/after`로 sibling order를 변경할 수 있다.

### Changed

- sibling reorder는 Link ID/source/target/type/lag와 requested/effective schedule 및 #303의 Task status/progress를 변경하지 않고 기존 `task-commands` transaction에서 siblingOrder와 revision만 확정한다.
- 다른 parent로 이동하는 Grid DnD/`child`, Indent/Outdent, Cut/Paste, Delete, Convert의 기존 Dependency guard는 유지한다.
- #399 Workspace WBS 범위 탭과 #303 Task status/progress 계약을 보존하고, 기존 Context Menu E2E의 linked Move 기대값을 새 정책으로 갱신하며 Application version을 `0.74.0`에서 `0.75.0`으로 증가한다.

## [0.74.0] - 2026-10-03

### Added

- Issue #303: Task/Milestone에 `not_started / in_progress / completed` 상태를 추가하고 진행률 100%와 완료 상태를 원자적으로 양방향 동기화한다.
- 완료된 Task/Milestone 및 derived progress가 정확히 100%인 Summary의 Grid 작업명에 취소선을 표시한다.

### Changed

- 최신 main의 #258 관계 Task 편집, #368 요청 종료일, #384 다중 Copy, #399 Workspace 범위 탭 계약을 유지한 채 Task status를 canonical API/SQLite snapshot에 포함한다.
- Migration `0019_task_status.sql`은 기존 progress를 기준으로 status를 deterministic backfill한다.
- subtree Copy는 명시적 status를 보존하고 Project Template instantiate 응답도 canonical status를 포함한다.
- Application version을 `0.73.0`에서 `0.74.0`으로 증가한다.


## [0.73.0] - 2026-10-03

### Added

- Issue #399: Project 일정 View에 `전체 프로젝트`와 여러 Summary subtree를 같은 화면에서 전환하는 compact WBS 범위 탭을 추가한다.
- Summary 범위 탭은 중복 생성 없이 재활성화하며 닫기, Arrow/Home/End/Delete keyboard, 한 행 horizontal overflow와 scope별 search/filter state를 지원한다.

### Changed

- #373의 `최상위로 열기` 기본 동작에서 `window.open`/popup blocker 의존을 제거하고 동일 ProjectGantt instance에서 `viewRootTaskId + filter-tasks` 범위만 변경한다.
- milestone/scoped/missing native add는 ProjectGantt의 native click capture 경계에서 canonical row/task를 확인해 SVAR target handler 전에 차단하고 feedback만 발행한다. 정상 add는 기존 SVAR/서버 mutation 경로를 유지해 invalid command의 visibility/focus scroll side effect 자체를 제거한다.
- 기존 `?rootTask=` deep link/reload/direct-entry와 실제 browser tab 간 revision freshness, canonical snapshot/Dependency/hierarchy guard 및 권한·If-Match·revision 계약을 유지한다.
- 최신 main의 #403 Project List column layout, #367 Timeline 동적 확장, #390 Copy ID 및 #364 clipboard compatibility를 보존한다.
- Application version을 `0.72.0`에서 `0.73.0`으로 증가한다.

## [0.72.0] - 2026-10-03

### Added

- Issue #367: Gantt Chart를 오른쪽으로 탐색할 때 공개 `scroll-chart.left`/`resize-chart.width`를 기준으로 남은 timeline 폭을 판정하고, 고정 start/open end의 SVAR public resize path로 미래 날짜 scale을 viewport 기반 chunk로 반복 확장한다.
- 최초 range가 viewport보다 짧으면 Core의 resize expansion과 추가 future buffer를 사용하고, canonical sync/Day·Week 전환 후에도 사용자가 확보한 future end 이상을 복구한다.

### Changed

- Day Header/timeline cell 폭을 44px에서 36px로 줄여 동일 화면에서 더 많은 날짜를 표시하며 Week 68px, 숫자-only Header와 Day/Week Tooltip 계약은 유지한다.
- Timeline 확장은 React `end` prop을 반복 변경하지 않아 Core store re-init을 피하고, Gantt/API instance, scroll/tree/column/filter/selection/fullscreen과 Project Scheduling/API/DB/revision 계약을 보존한다.
- PR CI #1496.1/#1572.1/#1575.1 분석에서 `area`를 수평 날짜 범위로 오해한 구현과 end-prop 기반 재초기화 위험을 제거했다. #1575.1의 #373 scoped filter 회귀 증거를 반영해 public resize expansion으로 설계를 전환한다. PR CI #1579.1/#1584.1/#1587.1에서는 #373 회귀가 해소된 것을 확인했고, SVAR horizontal virtualization에서 특정 Day 날짜나 `W38`이 반드시 DOM에 복귀한다고 가정하던 E2E를 동일 instance의 Day 숫자-only/Week `Wxx` scale 복원과 반대 scale cell 제거 검증으로 바로잡는다.
- 최신 main의 Issue #403 Project List 날짜 열 레이아웃 및 Issue #390 Copy ID 기능을 보존하고 Application version을 `0.71.1`에서 `0.72.0`으로 증가한다.

## [0.71.1] - 2026-10-03

### Fixed

- Issue #403: Project List의 생성/최근 변경 datetime이 인접 열을 침범하지 않도록 percentage 합계 기반 폭 배분을 명시적 `colgroup` column budget으로 전환하고 날짜 metadata의 최소 폭을 확보한다.
- 프로젝트명·사업부·제품·법인/사업장·상태·소유자·설명·날짜·Row Action의 역할을 fixed/flexible column으로 분리하고, 좁은 화면에서는 기존 table-owned horizontal scroll을 유지한다.
- 390/768/1024/1440/1600px에서 긴 metadata, browser locale/timezone 날짜, header/body alignment, sibling cell geometry, document/table overflow를 검증하는 Chromium 회귀를 추가하고 공통 UI/UX·QA 설계 기준을 동기화한다.
- Application version을 `0.71.0`에서 `0.71.1`로 증가한다.

## [0.71.0] - 2026-10-03

### Added

- Issue #390: Grid/Chart 작업 Context Menu에 `Copy ID`를 추가해 Task/Summary/Milestone의 canonical `taskId`를 OS clipboard에 복사한다.

### Changed

- readonly·mutation lock·Dependency 연결 여부와 무관한 조회성 action으로 동작하며 #384의 Task Copy/Paste clipboard·선택 집합과 Project revision을 변경하지 않는다.
- #364의 공통 clipboard compatibility를 재사용하고, modern 권한 거부 또는 자동 복사 최종 실패 시 수동 복사 Dialog를 제공한다.
- CI #1536.1의 E2E URL 정규식 parse 오류를 제거하고 latest main 기준 회귀를 다시 검증한다.
- Application version을 `0.70.2`에서 `0.71.0`으로 증가한다.


## [0.70.2] - 2026-10-03

### Fixed

- Issue #364: Project List/Workspace의 프로젝트 링크 복사가 secure-context Clipboard API에만 의존해 내부망 HTTP에서 자동 복사되지 않던 회귀를 수정한다.
- modern Clipboard API가 없거나 insecure context인 경우 사용자 click activation 안에서 legacy copy 호환 경로를 시도하고, 실제 성공한 경우에만 성공 안내를 표시한다.
- modern Clipboard API가 권한 거부/reject된 경우 legacy로 우회하지 않고 기존 수동 복사 모달을 유지하며, URL/권한/navigation/revision/Gantt 상태 계약은 변경하지 않는다.
- `plain.gantt.test` production HTTP transport에서 real browser legacy copy 경로를 검증해 localhost secure-context/mock만으로 HTTP 회귀가 통과하지 않도록 한다.
- Application version을 `0.70.1`에서 `0.70.2`로 증가한다.

## [0.70.1] - 2026-10-03

### Fixed

- Issue #366: #331에서 이미 수정된 Resource Catalog의 코드 입력·개발자 등급 컨트롤 overlap 해결책을 현재 main 기준 회귀 계약으로 직접 고정한다.
- 허용 최대 길이 64자 코드와 개발자 등급 선택 상태에서 390/768/1024/1440px 실제 input/select geometry, form bounds, document overflow 및 기존 Tab 순서를 Chromium으로 검증한다.
- Resource Catalog runtime CSS/API/DB/auth/session/revision/If-Match 계약은 변경하지 않으며 Application version을 `0.70.0`에서 `0.70.1`로 증가한다.

## [0.70.0] - 2026-10-03

### Added

- Issue #340: Task Editor 리소스 탭을 담당 리소스와 리소스 그룹의 compact section으로 분리하고 1024px 이상에서 Resource 쪽을 더 넓게 사용하는 content-aware 2-pane 레이아웃을 제공한다.
- 리소스/그룹 단일 유형 필터에서는 선택 pane이 전체 폭을 사용하며, 선택 Resource의 투입 시작/종료/투입률은 바로 아래 detail 영역에서 가용 폭을 사용한다.
- pane별 표시/전체 건수와 등록 없음/필터 결과 없음 상태를 구분하고 readonly에서는 현재 Task에 실제로 표시 가능한 할당 대상만 집계한다.
- 390/768/1024/1440px layout·overflow·필터 전환·allocation/Group 분리와 readonly 집계 Chromium 회귀를 추가한다.
- Assignment API, Project/Catalog revision, If-Match, 401/412, dirty/stale 및 canonical snapshot 계약은 변경하지 않는다.
- Application version을 `0.69.0`에서 `0.70.0`으로 증가한다.

## [0.69.0] - 2026-10-03

### Added

- Issue #343: Project List에 사업부, 제품, 법인/사업장을 독립 column으로 표시하고 #289의 canonical Project summary 표시명 계약을 재사용한다.
- 미지정 값은 `미지정`, 비활성 기준정보는 기존 표시명을 유지한 `(비활성)` 의미 텍스트로 표시하며 긴 이름은 한 줄 ellipsis와 `title` 전체값 접근 경로를 제공한다.
- native table semantics, 프로젝트명 primary Link, 상태 변경, 검색/필터, Row Action과 좁은 화면 table 내부 horizontal scroll 계약을 유지하고 관련 Unit/E2E 회귀를 보강한다.
- API/DB/Scheduling/SVAR 계약은 변경하지 않으며 Application version을 `0.68.1`에서 `0.69.0`으로 증가한다.

## [0.68.1] - 2026-10-03

### Fixed

- Issue #339: Task Editor Footer가 전역 `.secondary-button`의 page-level 상단 margin을 상속해 Reload/Cancel만 Save보다 아래로 밀리던 UI 회귀를 수정한다.
- Footer가 spacing을 소유하도록 세 action의 margin, control height, padding, line-height와 box sizing을 동일 geometry로 정규화하고 390/768/1024/1440px Chromium geometry 회귀를 추가한다.
- 390px wrap에서는 Reload 독립 행을 허용하면서 Cancel/Save 정렬과 전체 action 높이를 유지하고, 기존 stale/disabled/saving/readonly 및 Task 저장·revision 계약은 변경하지 않는다.
- Application version을 `0.68.0`에서 `0.68.1`로 증가한다.

## [0.68.0] - 2026-10-02

### Added

- Issue #384: Gantt의 checkbox·Ctrl/Cmd·Shift 다중 선택 집합을 Copy/Paste하고 canonical hierarchy 순서로 여러 root 및 전체 자손을 복제한다.
- 내부 Dependency를 새 Task/Link ID로 재매핑하며 외부 Link 제외, 단일 Cut/Edit/Delete/Move 경계, 기존 일정 재계산·원자성·권한·revision 계약을 유지한다.
- 기존 단일 Copy API와 호환되는 `taskIds` 계약과 selection/filter/clipboard 및 SQLite·Chromium 회귀 검증을 추가한다.

### Fixed

- SVAR가 우클릭 pointer gesture 중 row DOM을 교체해 contextmenu target이 조상으로 재지정되는 경우 pointerdown Task ID로 현재 canonical row를 다시 resolve해 작업 메뉴를 안정적으로 연다.
- 리소스 캘린더 서버 충돌 summary focus를 `setState` 직후 단발성 `requestAnimationFrame`에 의존하지 않고 실제 React commit 이후 effect에서 적용해 CI 부하에서도 접근성 focus 계약을 안정적으로 유지한다.
- PR review 보완으로 selection checkbox의 task shortcut을 Copy/Paste로 제한하고, keyboard Context Menu 종료 시 실제 checkbox trigger로 focus를 복원한다.
- Application version을 `0.67.2`에서 `0.68.0`으로 증가한다.

## [0.67.2] - 2026-10-02

### Changed

- Issue #332: 프로젝트 기준정보 관리자에서 인증, 범주, 항목 추가, 목록 영역을 compact flat surface와 divider로 명확히 구분한다.
- 사업부/제품/사업장·법인 목록에 semantic column header와 상태/사용 표시를 추가하고, `전체 / 활성 / 비활성` client-side 상태 필터 및 필터별 empty state를 제공한다.
- 상태 필터는 category 전환 뒤에도 유지하며 필터 조작만으로 catalog mutation/revision 변경을 발생시키지 않는다.
- 390/768/1024/1440px에서 document overflow 없이 좁은 화면의 표만 내부 수평 스크롤되도록 Chromium 회귀를 추가한다.
- Project Master 인증/session/Origin/If-Match/CRUD 의미는 변경하지 않는다.
- Application version을 `0.67.1`에서 `0.67.2`로 증가한다.

## [0.67.1] - 2026-10-02

### Fixed

- Issue #331 release recovery: immutable `v0.65.1`의 Release quality가 동일 #373 cross-tab loading race로 두 번 실패한 경우 기존 tag를 이동·덮어쓰지 않고, later same-Issue corrective merge의 Green main CI와 동일/강한 validation scope로 lifecycle을 승계할 수 있도록 Generic Release Finalizer를 보강한다.
- Formal release 상태를 tag 없음/미실행/진행 중/성공/실패로 판별하고, 진행 중 release는 중복 mutation 없이 DEFERRED하며, completed non-success release만 corrective supersession 후보로 취급한다.
- Cross-tab durable revision announcement는 listener 설치 후 localStorage를 병합하고 authoritative GET이 전진하지 않는 stale durable target은 폐기해 초기 loading race와 영구 stale revision 반복을 함께 방지한다.
- Application version을 `0.67.0`에서 `0.67.1`로 증가한다.

## [0.67.0] - 2026-10-02

### Added

- Issue #385: Project Workspace의 `더보기 → 가져오기 (JSON)`에서 문서화된 JSON 파일을 선택해 server-side Preview 후 Commit할 수 있는 JSON Import 진입점을 추가한다.
- `POST /api/projects/{publicId}/imports/preview`와 `POST /api/projects/{publicId}/imports` 경로를 기존 Import handler에 연결하고 preview는 edit session 기반 non-mutating, commit은 strong `If-Match` 기반 mutation 보안 inventory에 등록한다.
- 외부 작업자·시스템·LLM이 참조할 수 있도록 `docs/JSON_IMPORT.md`와 `docs/schemas/project-import.schema.json`을 추가한다.

### Changed

- JSON Import 진입점은 Workspace의 compact action menu에 배치하고 다른 Project mutation/Task Editor/Relation Editor가 진행 중이면 시작을 차단한다.
- initial loading 중 cross-tab revision event를 놓친 경우에도 저장된 최고 revision을 seed하여 canonical snapshot이 최신 revision으로 수렴하도록 보강한다.
- Application version을 `0.66.0`에서 `0.67.0`으로 증가한다.

## [0.66.0] - 2026-10-02

### Added

- Issue #329: Resource Catalog 관리자 화면에서 어떤 Project에도 참조되지 않은 Resource와 Resource Group을 명시적 확인 후 영구 삭제할 수 있다.
- Resource 사용 여부는 Task assignment, 설비 owner/contributor, 시스템 PI/developer, Resource Calendar를 통합하고 Group은 Task assignment와 Resource Group Calendar를 통합해 distinct Project 수로 판정한다.
- `DELETE /api/resources/{resourceId}`와 `DELETE /api/resource-groups/{groupId}`를 추가하고 관리자 session, exact Origin, strong catalog `If-Match`, transaction 내 usage 재검증 및 catalog revision +1 계약을 적용한다.

### Changed

- Resource Catalog 응답에 `projectUsageCount`와 `deletable` UX 힌트를 추가하고, 사용 중 항목은 삭제 불가 사유를 표시한다. 실제 DELETE는 UI 상태를 신뢰하지 않고 서버에서 다시 fail-closed 검증한다.
- 안전한 삭제 시 Resource/Group membership만 함께 정리하며 반대편 Catalog entity는 보존한다. 기존 FK `RESTRICT/NO ACTION`은 최종 무결성 방어선으로 유지한다.
- Application version을 `0.65.1`에서 `0.66.0`으로 증가한다.


## [0.65.1] - 2026-10-02

### Fixed

- Issue #331: 리소스 관리의 신규 리소스/리소스 그룹 생성 폼을 실제 field 수에 맞는 별도 responsive Grid로 분리하고 shrink 가능한 track과 control containment를 적용해 코드·개발자 등급·추가 버튼이 중간 viewport에서 겹치지 않도록 수정한다.
- 390/768/1024/1440px에서 두 생성 폼의 direct control overlap/form bounds/document overflow와 신규 리소스 폼 Tab 순서·개발자 등급 옵션을 Chromium으로 검증한다.
- Grid reorder 직후 첫 inline rename 클릭에서 DOM editability와 실제 SVAR event guard ref가 다른 render 시점을 가리키지 않도록 해당 ref와 project revision/session invalidation을 layout phase에서 동기화한다. 최신 main의 강화된 reorder helper는 그대로 보존한다.
- Resource Catalog API, 관리자 session/revision/If-Match, Scheduling/DB 및 SVAR dependency 계약은 변경하지 않는다.
- Application version을 `0.65.0`에서 `0.65.1`로 증가한다.

## [0.65.0] - 2026-10-02

### Added

- Issue #316: Gantt Week Header hover/focus Tooltip에서 Project Calendar 기준 실제 근무일 수와 명명된 NON_WORKING 공휴일을 표시한다.
- Issue #315의 검증된 scale CSS class/date parser 및 viewport-safe Tooltip lifecycle을 Week scale에 재사용하고 SVAR Sunday Week anchor를 ISO Monday로 정규화한다.
- WORKING weekend override와 이름 없는 NON_WORKING을 canonical 근무일 계산에 반영하면서 기존 ISO `Wxx`, Week 68px, Day/Week 전환 및 Gantt/API instance 계약을 유지한다.
- Application version을 `0.64.0`에서 `0.65.0`으로 증가한다.

## [0.64.0] - 2026-10-02

### Added

- Issue #377: Task Editor 관계 탭에서 기존 선행/후행 관계를 직접 편집·삭제하고, 관계가 없는 Task/Milestone도 현재 작업을 Anchor로 Relation Editor를 열어 새 선행/후행 관계를 추가할 수 있다.
- 기존 Relation Editor의 linkId 진입에 task Anchor 진입을 추가하며 FS/SS/FF/SF, signed Lag/Lead, 후보 검색과 기존 Link POST/PATCH/DELETE·Scheduling 계약을 그대로 재사용한다.

### Changed

- Task draft dirty/stale/readonly/pending 및 Summary에서는 relation mutation을 fail-closed하고, 성공한 relation mutation은 열린 Task Editor의 base/draft/revision을 imperative canonical sync로 갱신하여 Relation Editor가 topmost modal을 유지한다.
- Task Editor 관계 행의 직접 삭제 confirmation은 keyboard focus를 취소 버튼으로 이동시키고 취소 시 원래 삭제 trigger로 복원한다.
- 390/768/1024/1440px relation action layout, 기존 관계 PATCH→DELETE, zero-link Anchor POST, modal top-layer 및 focus 회귀 E2E를 보강한다.
- Application version을 `0.63.2`에서 `0.64.0`으로 증가한다.

## [0.63.2] - 2026-10-02

### Fixed

- Issue #372: Gantt native fullscreen에서 Grid/Chart 작업을 더블클릭하거나 Context Menu → Edit으로 Task Editor를 열 때 애플리케이션이 `document.exitFullscreen()`을 강제 호출하던 동작을 제거한다.
- Task Editor의 저장·취소·닫기와 Relation Editor의 open/close가 동일 fullscreen/Gantt instance를 유지하고, 기존 scroll·tree·column·scale·selection/filter 및 focus 복원 계약을 보존한다.
- fullscreen Editor 회귀 E2E에서 Grid/Chart 진입 경로, readonly, Relation Editor, shortcut guard와 강제 `exitFullscreen()` 호출 0회를 검증한다. Relation Link fixture는 endpoint 날짜를 가시 구간으로 정렬해 off-viewport locator timeout을 방지한다.
- Application version을 `0.63.1`에서 `0.63.2`로 증가한다.

## [0.63.1] - 2026-10-02

### Changed

- Issue #375: Gantt Chart의 일정 있는 Summary Task는 SVAR root bar의 interaction/x·width geometry를 유지하면서 visual body와 progress만 일반 Task 높이의 60%로 줄여 행 중앙에 표시한다.
- Summary의 hover/selected/focus/critical 상태는 얇은 visual body에 유지하고, 투명해진 상·하 root 영역도 기존 click/double-click/right-click/drag hit area로 남긴다. 일반 Task·Milestone 및 일정 없는 Summary의 기존 표현은 변경하지 않는다.
- 390/768/1024/1440/1600px, Day/Week, fullscreen, readonly와 Empty Summary를 포함하는 Chromium geometry/interaction 회귀 검증을 추가하고 Application version을 `0.63.0`에서 `0.63.1`로 증가한다.

## [0.63.0] - 2026-10-01

### Added

- Issue #373: 하위 작업이 있는 Summary의 Grid/Chart Context Menu에 `최상위로 열기`를 추가하고, 선택 Summary를 가상 root로 삼아 해당 Summary와 모든 자손만 새 브라우저 탭에서 표시하는 WBS scoped view를 지원한다.
- scoped view는 `?rootTask=<taskId>` deep link와 기존 SVAR `filter-tasks` 경로를 사용하며, 전체 Project canonical snapshot·Dependency·Resource/Logistics 연결·edit session·Origin·If-Match·revision 계약을 유지한다.
- scoped tab의 편집으로 revision이 증가하면 동일 origin의 다른 Project tab에 revision 신호를 전달해 최신 canonical snapshot을 재조회하되 기존 Gantt instance와 사용자 view state를 불필요하게 remount하지 않는다.
- 삭제되거나 Summary가 아니게 된 root는 전체 Project로 조용히 fallback하지 않고 scope 오류와 복귀 경로를 표시하며, 자식이 모두 제거된 빈 Summary는 유효한 scoped root로 유지한다.
- PR review 보완으로 scoped root 밖 hierarchy mutation을 Context Menu/shortcut/native add 및 DnD provisional 단계에서 차단하고, hidden ancestor의 물류 subtree 상속 및 initial loading/in-flight refresh 중 연속 cross-tab revision N→N+1 동기화를 보존한다.
- Application version을 `0.62.0`에서 `0.63.0`으로 증가한다.

## [0.62.0] - 2026-10-01

### Added

- Issue #378: Task/Summary subtree Copy 시 복사 집합 내부에서 predecessor와 successor가 모두 포함된 Dependency Link만 새 Task ID로 재매핑해 함께 복제한다.
- 복제 Link는 새 public ID를 사용하고 FS/SS/FF/SF 및 signed lag/lead를 보존하며, 외부→내부·내부→외부 경계 Link는 기본적으로 복제하지 않는다.
- copied leaf는 원본 requestedStart/duration/scheduleMode를 보존한 뒤 현재 Project Calendar와 전체 Dependency engine으로 effective schedule을 재계산하고 Summary 파생값을 같은 transaction에서 갱신한다.
- linked Task의 Copy와 copy-clipboard Paste(before/after)는 허용하되 Cut/reparent/Indent/Outdent/Delete/Convert와 linked leaf를 Summary로 바꾸는 child Paste 보호는 유지한다.
- Unit/SQLite service/Chromium 회귀 검증을 보강하고 Application version을 `0.61.0`에서 `0.62.0`으로 증가한다.

## [0.61.0] - 2026-10-01

### Added

- Issue #368: Task Editor의 일반 Task 일정 입력에 `요청 종료일`을 추가하고, Project Effective Calendar의 양 끝 포함 근무일 규칙으로 기간↔요청 종료일을 양방향 계산한다.
- 마지막으로 직접 수정한 기간 또는 요청 종료일을 기준으로 요청 시작일 변경 시 반대 값을 재계산하며, 공휴일/NON_WORKING/WORKING 예외와 Auto 비근무 시작일 보정을 동일 Scheduling Domain 함수로 적용한다.
- 요청 종료일은 UI-only draft로 유지해 Task PATCH와 DB의 canonical `requestedStart + duration` 계약을 변경하지 않고, 서버 확정 시작/종료일과 Dependency 재계산 결과를 별도 정보로 표시한다.
- 필드별 오류 연결과 390/768/1024/1440px 반응형 계약을 유지하고, 단위/E2E 회귀 검증을 추가한다.
- Application version을 `0.60.1`에서 `0.61.0`으로 증가한다.

## [0.60.1] - 2026-10-01

### Fixed

- Issue #363: 빈 프로젝트 생성 폼을 기본 정보 / 프로젝트 분류 / 설명 / 편집 권한의 semantic section으로 재구성해 관련 없는 필드가 grid 잔여 공간 때문에 인접해 보이던 문제를 수정한다.
- 사업부·제품·사업장/법인 기준정보 group을 full-width responsive 영역으로 분리하고 프로젝트 이름·소유자·상태·설명·편집 비밀번호에 content-aware 폭을 적용한다.
- 320/390/768/1024/1440/1600px geometry 회귀 검증에 긴 기준정보 label과 semantic group 순서/폭/overflow 검사를 추가한다.
- 기존 Project 생성 API/DB/validation, #282 wide page, #289 기준정보 저장, tab/draft/accessibility 계약은 유지한다.
- Generic Release Finalizer가 동일 PR head SHA의 이전 실패/cancelled required check를 최신 성공 check보다 나중에 순회해 `NOT TESTED`로 오판하던 문제를 수정하고, required check 이름별 최신 check-run ID만 판정하도록 한다.
- Application version을 `0.60.0`에서 `0.60.1`로 증가한다.

## [0.60.0] - 2026-10-01

### Added

- Issue #315: Gantt Day Header hover/focus Tooltip에서 locale 요일과 Effective Project Calendar의 명명된 NON_WORKING 휴일명을 표시한다.
- 동일 날짜의 복수 Project-level 휴일명은 canonical snapshot의 optional `exceptions[].names` projection으로 중복 없이 deterministic하게 제공한다.
- SVAR 공개 `scales[].css(date)`로 masterGantt-owned 날짜 class를 부여하고, viewport-safe `role="tooltip"` overlay를 연결한다. WORKING override와 일반 weekend에는 별도 휴일명을 추가하지 않는다.

## [0.59.0] - 2026-10-01

### Added

- Issue #345: Summary를 WBS 컨테이너로 정의해 자식이 없는 Summary의 직접 생성과 마지막 자식 삭제·이동 이후 유형·ID 유지를 지원한다.
- 일정 있는 Task/Milestone 자손이 없는 Summary의 날짜·기간·진척을 `null`로 표현하고 저장·집계·Grid/Chart·Import/Export·복사/템플릿 경로를 정합화한다. 일반 Task/Milestone의 필수 일정과 보안·revision 계약은 유지한다.
- Import는 schema 1.0 순수 검증기·null 계약·VBA 예제까지만 추가하며 신규 preview/commit 화면/API는 #30 후속 범위다.

### Changed

- Issue #361: PR CI, Main CI, Issue Lifecycle, Generic Release Finalizer, GHCR Release 실행 인스턴스 이름에 Primary Issue/PR/run attempt 추적 정보를 연결하고 PR branch/body/title의 Primary Issue 일치를 초기 CI gate에서 검증한다.
- Lifecycle가 정식 release workflow를 dispatch할 때 Issue/PR trace input을 함께 전달하되 required check 이름, release 권한·승인·digest gate와 application version은 변경하지 않는다.
- PR title/body 변경 시 `edited` 이벤트로 trace gate를 재실행하고, 제목에는 Primary Issue 하나만 허용한다. Dependabot 자동 PR은 작성자·동일 저장소·`dependabot/` branch를 모두 확인한 제한적 예외로 처리한다.

- CI 실행 제목에 PR 제목을 포함해 `Issue #345`와 같은 관련 Issue 번호를 Actions 실행 목록에서 확인할 수 있게 한다. Workflow `CI`와 required check 이름·권한·실행 gate는 유지한다.
- PR CI #1376의 production dependency audit 대응으로 `next`와 `@next/env`를 16.3.8로 갱신한다.
- 빈 Summary의 canonical 날짜를 표시하는 Grid getter가 특정 render의 Task map을 캡처하지 않고 최신 canonical ref를 읽도록 변경해, 실패 복구에서도 마지막 확정 일정이 유지되게 한다.
- migration CLI 회귀 기대값에 `0018_empty_summary_schedule.sql`과 migration ledger 18건을 반영한다.\n- CI #1381에서 확인된 빈 Summary Outdent 후 잔존 bar 회귀를 보완하기 위해 latest-ref Grid getter는 유지하고 `tasksById` 기반 column refresh trigger를 복원한다.
- Application version을 `0.58.6`에서 `0.59.0`으로 증가한다.

## [0.58.6] - 2026-10-01

### Fixed

- Issue #344 후속: 실패한 main CI 이후 같은 Issue의 corrective merge는 docs-only/non-docs 검증 scope가 동일할 때만 Generic Release Finalizer가 수렴하도록 하고, scope가 다르면 앞선 실패 merge를 우회하지 않는다.
- coalesce된 모든 PR identity를 보존해 formal release 성공 후 각 branch를 공통 safe cleanup으로 검증·삭제하며, 하나라도 cleanup이 완료되지 않으면 FINAL marker와 Issue close를 금지한다.
- 프로젝트 정보/더보기 disclosure는 native Dialog open과 충돌하는 blur 기반 닫기를 제거하고, keyboard Tab 이후 실제 focus가 disclosure 밖으로 이동한 경우에만 닫도록 보완한다.
- Grid DnD/구조 이동 직후 inline rename 회귀 테스트는 frontend canonical mutation lock 해제를 확인한 뒤 편집을 시작해 서버 응답과 UI 동기화 완료 사이의 race를 제거한다.
- 최신 main의 Next.js 16.3.7 보안 패치와 CI 최적화를 그대로 유지하며 이전 16.3.6 의존성 상태로 되돌리지 않는다.
- Application version을 `0.58.5`에서 `0.58.6`으로 증가한다.

## [0.58.5] - 2026-10-01

### Changed

- Issue #356: 일반 PR의 Docker baseline image 비교를 standalone/image 구조 변경에만 실행하고, HTTP/HTTPS transport smoke를 deploy/security/http/auth 관련 변경에만 선택 실행하여 필수 candidate/runtime smoke를 유지하면서 불필요한 이중 build·browser setup을 줄인다.
- main push와 수동 CI에서는 transport smoke를 항상 유지하며 required aggregate check와 fail-closed routing 계약은 변경하지 않는다.
- 완료된 Issue #118 고정 before/after 레이아웃 evidence workflow를 manual-only historical evidence로 전환하고 workflow contract·원격 검증 문서를 동기화한다.
- 프로젝트 인증·세션 handler(`src/server/projects/**`) 변경도 PR transport smoke 대상에 포함해 API route 밖 구현 변경이 HTTP/HTTPS 검증을 우회하지 못하도록 한다.
- CI #1368에서 감지된 Next.js `next/og ImageResponse` critical advisory 대응으로 `next`와 `@next/env`를 16.3.7로 갱신하고 lockfile을 동기화한다.
- fresh Chromium이 격리 hosts/Nginx 설정 직후 일시적으로 `chrome-error://chromewebdata/`로 전환하는 경우 readiness 확인 뒤 최초 GET navigation만 1회 재시도하며, mutation은 재시도하지 않는다.
- GitHub-hosted runner의 Playwright OS dependency 설치가 Ubuntu mirror 지연으로 길어질 수 있어 E2E shard timeout을 15분에서 20분으로 조정하되 4-way shard와 `workers: 1` 격리 계약은 유지한다.
- CI #1369에서 드러난 `@next/env` 고정 버전 회귀 테스트를 Next.js와 동일 exact version을 요구하는 계약으로 변경해 보안 patch 갱신 시 stale 숫자 기대값으로 실패하지 않도록 한다.
- CI #1372에서 SemVer 회귀 테스트의 과도한 escape를 수정하고, shard 2가 74개 테스트를 모두 PASS한 뒤 cleanup 직전에 20분 timeout으로 취소된 실행을 근거로 E2E shard timeout을 25분으로 조정한다.
- Application version을 `0.58.4`에서 `0.58.5`로 증가한다.

## [0.58.4] - 2026-09-30

### Fixed

- Issue #344: 정상 삭제 성공 후 `EMPTY_SUMMARY_NOT_ALLOWED` 응답만으로 작업이 부활하는 원증상은 최신 main에서 재현되지 않았으며, 실패 복구 GET이 오래된 snapshot을 반환하는 경로에서 이전 삭제 결과를 덮어쓰는 문제를 재현하고 수정한다.
- canonical revision guard와 `no-store` 조회, 최신 snapshot 기반 in-place 복구를 적용해 오래된 응답 또는 복구 GET 실패 이후에도 성공한 삭제 결과를 보존하며, 마지막 자식 삭제를 거부하는 도메인 정책은 유지한다.
- 삭제 이후 남은 형제 작업의 상대 순서를 비교해 불필요한 이동 명령을 방지하고 Summary 접힘 상태를 보존한다. 복구 실패·오래된 응답·readonly 전환과 실제 포인터 편집 회귀 검증을 추가한다.
- Application version을 `0.58.3`에서 `0.58.4`로 증가한다.

## [0.58.3] - 2026-09-30

### Fixed

- Issue #330: 물류 유형 관리 화면의 설비/시스템 전환 버튼 정렬과 유형 추가 폼의 정렬 입력·추가 버튼 겹침을 수정하고, 390/768/1024/1440px에서 content-aware reflow와 document overflow 회귀 검증을 추가한다.
- 목록에 전체/활성/비활성 client-side 상태 필터와 필터 결과 empty state를 추가하고, 목록 행의 세로 여백을 줄여 기존 조작성과 관리자 인증/session/catalog revision 계약을 유지한 채 정보 밀도를 높인다.
- Application version을 `0.58.2`에서 `0.58.3`으로 증가한다.

## [0.58.2] - 2026-09-30

### Fixed

- Issue #326: 작업 캘린더의 국가 규칙/날짜 예외 draft key 생성을 `crypto.randomUUID()` 직접 호출에서 client-local ID helper로 전환해 HTTP/IP 등 `randomUUID` 미지원 브라우저 컨텍스트에서도 추가 동작이 화면 Error Boundary로 전파되지 않도록 한다.
- 임시 key는 Web Crypto UUID → `getRandomValues` → 비보안 로컬 fallback 순서로 생성하며 React/local draft 식별에만 사용하고 서버 canonical public ID·인증/세션 난수 정책은 변경하지 않는다.
- helper Unit test와 `Crypto.prototype.randomUUID`를 제거한 Chromium 작업 캘린더 회귀 테스트를 추가한다.
- Application version을 `0.58.1`에서 `0.58.2`로 증가한다.

## [0.58.1] - 2026-09-30

### Changed

- Issue #314: Gantt Day mode의 하위 날짜 Header를 locale 기반 날짜+요일 표기에서 day-of-month 숫자(`1`~`31`)만 표시하도록 간소화한다.
- SVAR 공개 `scales[].format` API를 사용하며 기존 Month Header, ISO Week, 44/68px cellWidth, 주말 강조, Gantt/API instance identity와 일정 데이터 계약은 유지한다.
- 숫자 formatter Unit test와 Day → Week → Day Chromium 회귀 검증을 추가한다.
- PR 회귀에서 확인된 Grid DnD/selection 후 stale inline edit session을 정리해 다음 작업명 클릭이 편집기로 정상 진입하도록 보완한다.
- Application version을 `0.58.0`에서 `0.58.1`로 증가한다.

## [0.58.0] - 2026-09-30

### Added

- Issue #289: Project에 사업부·제품·사업장/법인 nullable 선택형 메타데이터와 전역 project-master catalog/admin API·UI를 추가한다.
- migration `0017_project_master_catalog.sql`로 stable master 참조, category 무결성, catalog revision 및 별도 관리자 credential/session을 추가한다.
- 전역 `/project-master-admin` 관리 화면에서 category별 항목 추가·표시명 수정·활성/비활성·정렬 순서·사용 Project 수를 관리한다.

### Changed

- Project 생성·설정·목록·복사·Template 경로가 동일 global master 참조를 보존하며 inactive 항목은 신규 선택에서 제외하되 기존 참조는 유지한다.
- #280의 물류 관리자와 동일한 bounded 관리자 로그인 rate-limit 패턴을 project-master 관리자 인증에도 적용한다.
- Application version을 `0.58.0`으로 증가한다.

## [0.57.0] - 2026-09-30

### Added

- Issue #288: 글로벌 Resource에 nullable 개발자 등급(초급/중급/고급/특급)을 추가하고 Resource 관리자에서 생성·표시·수정할 수 있도록 한다.
- 시스템 Developer 신규 배정 시 개발자 등급을 필수 검증하고, 기존 미지정 Developer 배정은 migration 호환을 위해 보존한다. 등급은 일정·공수·capacity·비용 계산에 영향을 주지 않는다.
- `0016_resource_developer_grade.sql`과 DB/역할/Chromium 회귀 테스트를 추가한다.


## [0.56.0] - 2026-09-29

### Added

- Issue #280: 설비 유형과 물류 시스템 유형을 고정 allowlist가 아닌 글로벌 관리 카탈로그로 전환하고, 전용 `/logistics-admin` 관리자 화면에서 유형 추가·표시명 수정·활성/비활성·사용 건수를 관리한다.
- `LOGISTICS_CATALOG_ADMIN_PASSWORD` bootstrap credential, 별도 HttpOnly 관리자 세션, 런타임 비밀번호 변경, catalog revision/`If-Match` 동시성 제어를 추가한다.
- migration `0015_logistics_type_catalog.sql`에서 기존 12개 type code와 프로젝트 물류 데이터를 보존하면서 DB 고정 type CHECK를 catalog FK로 전환한다.
- Project Workspace의 설비/시스템 추가·수정은 active catalog를 사용하고, 기존 inactive type은 참조를 보존한 채 편집할 수 있다.

## [0.55.0] - 2026-09-29

### Added

- Issue #258: 관계가 있는 작업의 이름·진행률 등 메타데이터를 유효 일정 보존 상태로 편집하고, 일정 필드 변경 시 `requestedStart`와 전체 의존관계를 기준으로 일정을 재계산한다. Manual 충돌이나 할당 기간 위반은 작업·일정·revision 변경을 원자적으로 취소한다.

### Changed

- 작업 편집기·Grid·차트의 편집 제한을 필드별로 분리해 관계 작업의 메타데이터 편집과 서버 검증을 거치는 일정 편집을 허용한다. readonly·요약 작업·pending·stale 상태의 보호 계약은 유지한다.

## [0.54.1] - 2026-09-29

### Fixed

- Issue #300: Grid Drag & Drop의 확정 이동을 기존 Task hierarchy command에 연결하여 작업명 수정·재조회 후에도 새 parent/sibling 순서를 유지한다.
- 드래그 중 화면 피드백과 서버 저장을 구분하고 canonical 내부 이동의 중복 전송을 차단한다. 기존 권한·revision·실패 복구와 동일 Gantt 인스턴스를 유지한다.
- CI #1232에서 Project List 상태 E2E가 React hydration 전에 상호작용해 이벤트가 유실되는 race를 확인하고, 상태 변경 control을 hydration 완료 뒤 활성화하도록 보완했다.

## [0.54.0] - 2026-09-29

### Added

- Issue #285: 공정 생성 요청에서 `code` 생략을 허용하고 서버가 공정 public UUID를 기반으로 안정적인 내부 코드 `PROC-<UUID>`를 생성한다. 기존 명시적 code API와 수정 화면의 code 편집 계약은 유지한다.

### Changed

- 물류 구성의 공정 추가 모달에서 업무 입력이 아닌 공정 코드 필드를 제거하고 공정명을 첫 focus/필수 입력으로 사용한다. 기존 DB `code NOT NULL / UNIQUE`, Project copy·Template·Excel 조회 계약은 변경하지 않는다.

## [0.53.6] - 2026-09-29

### Fixed

- Issue #279: 물류 구성 5개 서브탭의 수평 overflow는 유지하면서 교차축 세로 overflow를 명시적으로 차단하고, 음수 하단 여백에 의존하던 active indicator 정렬을 제거한다.
- 좁은 화면의 ArrowLeft/ArrowRight/Home/End 키보드 탐색에서 포커스된 탭을 수평 viewport 안으로 보정하며 390/768/1024/1440px의 실제 tablist geometry를 Chromium E2E로 검증한다.


## [0.53.5] - 2026-09-29

### Fixed

- Issue #269: 프로젝트 복사·템플릿 저장의 인증 만료 재입력과 원본 revision 충돌 복구를 추가한다. 최신 원본을 명시적으로 확인한 뒤 재제출하며, 조회 실패·늦은 응답에서 저장을 차단하고 일반 입력 초안을 유지한다.

## [0.53.4] - 2026-09-29

### Fixed

- Issue #268: 리소스·그룹 저장 실패 시 입력을 보존하고 성공한 폼만 초기화한다. 목록 재조회 오류·세션 만료·revision 충돌의 복구 경로와 최신 목록 확인 전 저장 차단을 추가한다. 최신 관리자 비밀번호 변경 모달 UX를 유지하면서 검증 오류와 성공 안내를 분리하고 390px 긴 이름·헤더 overflow를 방지한다.

## [0.53.3] - 2026-09-29

### Changed

- Issue #282: `/projects/new`를 page-specific wide shell로 전환해 사이트 헤더 아래 불필요한 상단 여백과 75rem 본문 cap을 제거한다.
- 빈 프로젝트와 템플릿 생성 폼을 desktop/tablet의 가용 수평 공간을 활용하는 responsive grid로 정돈하고, 704px 이하에서는 logical one-column flow로 reflow한다.
- 320/390/768/1024/1440/1600px geometry E2E를 추가해 header spacing, wide form, multi-column/single-column 전환과 document overflow 부재를 검증한다.

## [0.53.2] - 2026-09-29

### Fixed

- Issue #267: 물류 대시보드 조건 변경·조회 실패에서 이전 KPI와 작업 이동을 차단하고 최신 응답만 표시한다. 기간 입력 검증과 명시적 재시도, 세부 현황 탭의 키보드·접근성 연결을 추가한다.

## [0.53.1] - 2026-09-29

### Fixed

- Issue #266: 관계 편집을 공통 native Dialog로 전환하고 후보 키보드 선택, 초안 폐기·삭제 확인, 요청 중 닫기·중복 요청 차단을 적용한다. 명시적 닫기 명령은 후보 popup보다 우선해 닫기/dirty 확인 흐름으로 진입하며, 선행 방향 관계 생성 성공 후 새 관계 초안을 기본값으로 초기화한다.

## [0.53.0] - 2026-09-29

### Added

- Issue #261: Resource Group/Resource 사용자 날짜 예외에 근무일(WORKING)을 추가하고 Project < Group < Resource 순서로 가용 Calendar를 결정한다. 같은 계층 충돌은 Calendar 저장과 그룹 구성원 변경에서 원자적으로 거부한다.
- Calendar Editor에서 근무·휴무 유형을 저장·복원하고 미리보기에 상위 대비 적용/효과 없음, 리소스별 최종 상태와 출처를 표시한다. 효과 없는 명시 예외도 저장할 수 있다.
- Resource workload의 M/D·M/M·과투입 계산에 계층형 Calendar를 적용하며 Project Task 일정과 기존 인증·revision 계약을 유지한다.

## [0.52.4] - 2026-09-29

### Fixed

- Issue #265: 템플릿 조회 실패·정상 빈 목록·검색 결과 없음을 구분하고 재시도를 제공한다. Native radio 선택, 검색 결과와 선택 요약, 사용자 이름 보존, 필드 오류 접근성과 반응형 폼 간격을 개선한다.

## [0.52.3] - 2026-09-29

### Changed

- Issue #283: Docker production runtime을 Next.js `output: "standalone"` 기반으로 전환하여 final image가 traced runtime dependency, `.next/static`, SQL migration, build-time compiled startup 도구만 포함하도록 축소한다.
- container startup validation과 DB migration은 build stage에서 CommonJS JavaScript로 컴파일하여 final image에서 전체 `src`, 전체 `.next`, production `node_modules` 복사와 TypeScript runtime loader 의존을 제거한다. repository의 `npm run db:migrate` source CLI용 `tsx`는 `devDependency`로 이동하고 production dependency/runtime에서는 제거하며, standalone final image에도 포함되지 않는지 정책 검사로 고정한다. source `npm run start`는 static/public/migration 자산을 준비한 generated standalone server를 실행하도록 전환하고 repository-root Next production env files를 먼저 로딩해 기존 hostname/port, `.env.local`, DB migration 경로 사용법을 유지한다.
- PR Docker gate는 PR base image와 candidate를 동일 runner에서 build하여 uncompressed image size, 주요 runtime artifact footprint와 상위 layer를 기록한다. 최소 25% 감소 hard gate는 이번 non-standalone → standalone migration에만 적용하여 이후 일반 PR을 불필요하게 차단하지 않는다. 기존 non-root, migration-before-server, readiness, native SQLite, restart persistence, transport/Compose smoke는 유지한다.

## [0.52.2] - 2026-09-29

### Fixed

- Issue #264: 새 프로젝트 생성 방식 탭을 왕복해도 각 폼의 초안을 유지하고, 제출 중 방식 전환과 중복 요청을 차단한다. 비밀번호는 제출 payload 확보 후 메모리에서 지운다.
- 본문 바로가기 후 활성 생성 panel의 첫 컨트롤에 focus가 들어오면 tablist를 다시 역방향 탐색할 수 있도록 skip-navigation 상태를 해제한다.

## [0.52.1] - 2026-09-29

### Fixed

- Issue #263: 작업 물류 연결·리소스 할당은 현재 작업/revision의 조회가 성공한 뒤에만 저장할 수 있다. 조회 오류의 빈 초안 저장을 차단하고 명시적 재시도를 제공한다.
- 물류 설비·시스템 담당자 후보 조회 실패를 알리고 최신 목록 확인 전 편집을 잠근다. 기존 담당자 이름·코드는 canonical 값으로 표시한다.

## [0.52.0] - 2026-09-29

### Changed

- Issue #235 정식 릴리스를 위해 애플리케이션 버전을 0.51.1에서 0.52.0으로 갱신한다. 기능 구현은 PR #241의 main 병합 내용을 사용하며 release artifact는 해당 최신 main 검증 후 생성한다.

## [0.51.1] - 2026-09-28

### Changed

- Issue #260: Project Workspace의 일정/리소스 필터 Toolbar를 content-aware responsive grid로 정돈하여 768/1024px에서 불필요한 full-width 적층을 줄이고 390px에서만 필요한 추가 적층을 허용한다.
- Task Advanced Filter를 텍스트, 일정·수치, 유형·할당, 물류 의미 section으로 재구성하고 operator/value·From/To·Min/Max·Resource/Group·물류 checkbox의 폭과 wrapping 규칙을 분리해 긴 label/값에서도 overlap과 document overflow를 방지한다.
- 390/768/1024/1440/1600px E2E에 열린 Advanced Panel, 긴 물류 label, toolbar child 및 input/select bounding-box overlap·bounds 검증을 추가한다.


## [0.51.0] - 2026-09-28

### Added

- Issue #235: 리소스 관리 화면의 상단 여백을 compact하게 조정하고, 내부 Catalog Revision 표시를 제거한다.
- 관리자 비밀번호 변경·새로고침·로그아웃을 하나의 관리 명령 행으로 통합하고, 비밀번호 변경은 접근 가능한 modal dialog로 전환한다. Catalog revision/If-Match/401/412 계약은 유지한다.
- 390/768/1024/1440px에서 관리 명령 정렬·document overflow·header-to-content spacing과 dialog Escape/focus restore를 E2E로 검증한다.

- Issue #245: Project Gantt를 canonical snapshot에서 SVG로 내보내고, 같은 SVG를 브라우저 Canvas에서 PNG로 변환해 다운로드한다. 전체 Project는 WBS Grid와 Chart를, 기간 지정은 지정한 날짜의 Chart만 포함한다.
- 내보내기 진입점에서 기존 Excel과 SVG/PNG를 선택하며, 기간·범위 입력, revision 동시성 검사와 크기 제한을 적용한다. 기존 Excel의 관계 및 물류 구성 보고서 옵션은 유지한다.


## [0.50.0] - 2026-09-27

### Added

- Issue #234: 리소스 관리 검색 및 그룹 구성원 작업 UX 개선.
  - 리소스 / 리소스 그룹 / 그룹 구성원 독립 검색 (`src/features/resources/resource-catalog-admin.tsx`, `resource-search-filter.ts`):
    - 리소스 목록, 리소스 그룹 목록, 그룹 구성원 할당 목록 각각에 실시간 Client-side 검색 바 및 일치 카운트(`일치 n / 전체 N`, 구성원: `일치 n / 전체 N · 선택 M`) 추가.
    - 이름(`name`) 및 코드(`code`) 대소문자 무시 substring 검색 지원 (trim 처리 및 null code 안전 처리).
    - `Escape` 키 입력 시 검색어 즉시 초기화 지원.
    - 데이터 없음(`등록된 리소스가 없습니다.`)과 검색 조건 불일치(`검색 조건과 일치하는 리소스가 없습니다.`) 상태 명확히 분리.
  - 그룹 구성원 선택 상태 보존:
    - 구성원 검색으로 일부 리소스가 필터링되더라도 기존 선택 상태(`selectedMembers`)를 100% 보존.
    - `구성원 저장` 시 필터된 항목만이 아닌 전체 선택 집합을 정확히 전송.
  - 그룹 구성원 푸터 액션 정렬 (`resource-catalog-admin.module.css`):
    - `memberFooterActions` 전용 스타일을 도입하여 데스크톱에서 `닫기`(secondary) 좌측, `구성원 저장`(primary) 우측 정렬로 일관되게 배치.
    - 모바일 뷰포트에서 자연스러운 랩/스택 처리로 오버플로우 방지.

## [0.49.0] - 2026-09-28

### Changed

- Issue #233: Project Gantt 정보 밀도 개선.
  - 초기 Grid 폭을 620px에서 480px로 축소하고 주요 Grid column 폭을 재조정해 Timeline 작업 공간을 확대했다.
  - 기간 column은 canonical working-day duration 의미를 유지하면서 cell 표시를 `N 근무일`에서 숫자 `N`으로 단순화했다.
  - SVAR 공개 `cellWidth` API를 사용해 Day 44px / Week 68px을 적용했다.
  - Day/Week 전환 전 현재 column state를 캡처하고 공개 `set-columns` API로 복원하여 사용자가 resize한 column 폭을 유지한다.
  - Chromium E2E로 480px Grid, 숫자 duration, 44/68 cellWidth 계약과 390/768/1024/1440px document overflow를 검증한다.

## [0.48.0] - 2026-09-28

### Added

- Issue #232: 프로젝트 설정 다이얼로그 정보 구조·탭·반응형 폼 레이아웃 개선.
  - 전용 와이드 모달 및 탭 컴포넌트(`WorkspaceDialog size="wide"`, `ProjectSettingsDialog`, `project-settings-dialog.module.css`):
    - 공통 다이얼로그의 기본 38rem 폭 외에 settings 전용 와이드 뷰(최대 60rem)를 지원하여 데스크톱 가용 공간 활용.
    - WAI-ARIA APG 준수 탭 인터페이스(`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`) 구현.
    - 키보드 ArrowLeft/ArrowRight 및 Home/End 키를 통한 직관적인 탭 탐색 지원.
    - 탭 전환 시 컴포넌트를 unmount하지 않고 DOM에 유지(`hidden` 속성)하여 작업 중인 캘린더 규칙/미리보기, 비밀번호, 설명 등의 초안(draft) 상태 100% 보존.
  - 3개 카테고리 기반 정보 구조(IA):
    - **기본 정보**: 프로젝트 이름과 상태(compact select)를 2열 그리드로 정렬하고 설명 textarea는 전체 폭으로 배치.
    - **작업 캘린더**: 기존 `ProjectWorkCalendarEditor`를 통합하고 국가 규칙 및 휴무일 입력 항목을 2열 그리드와 우측 정렬 액션 행으로 정돈하여 항목 밀도 개선.
    - **편집·보안**: 새 비밀번호 변경 폼과 세션 안내 카드 및 편집 모드 종료 액션을 독립 분리.
  - 반응형 및 접근성:
    - 390/768px 모바일에서 1열 스택 레이아웃으로 자연스럽게 전환되어 가로 overflow 방지.
    - `Escape` 키 닫기 및 닫힘 후 '프로젝트 설정' 트리거 버튼으로의 포커스 복원 보존.

## [0.47.0] - 2026-09-28

### Added

- Issue #231: 프로젝트 화면 '정보' 및 '더보기' 팝오버 포커스 이탈 시 자동 닫힘 개선.
  - 외부 인터랙션 및 포커스 감지 (`src/features/projects/project-readonly-view.tsx`):
    - `infoPopoverOpen` state 및 `infoPopoverReference` 추가로 상태 제어 일원화.
    - document 레벨의 `pointerdown` 및 `focusin` 이벤트 리스너를 통해, 사용자가 팝오버 외부 영역을 클릭하거나 키보드 Tab 등으로 포커스를 이동했을 때 자동으로 팝오버가 닫히도록 개선.
    - 팝오버 내부 자식 요소(버튼, 링크, 입력창 등)로의 포커스 이동은 유지하여 내부 조작 가능성 보장.
    - 모달 다이얼로그(`dialog, [role="dialog"]`) 조작 시 부수적인 팝오버 닫힘 이벤트 충돌 방지.
  - 상호 배타적 오픈 및 접근성:
    - '정보'와 '더보기'가 동시에 열리지 않도록 상호 배타적 토글 핸들러 적용.
    - 동일 버튼 클릭 시 기존의 열기/닫기(toggle) 동작 보존.
    - `Escape` 키 입력 시 열려 있는 팝오버가 즉시 닫히는 표준 접근성 동작 유지.
  - Review 보완: 외부 클릭, Tab 포커스 이탈, disclosure 상호 배타, 복사 Dialog 예외를 Playwright E2E로 검증.

## [0.46.0] - 2026-09-28

### Added

- Issue #230: 프로젝트 목록 필터 입력 컨트롤 너비 및 날짜 범위 From/To 대칭 정렬 개선.
  - 프로젝트 정보 필터 dropdown은 9.5rem, text input은 14rem의 compact/content-aware 폭을 사용한다.
  - 생성일/최근 변경일의 From/To date input을 동일한 폭으로 대칭 배치하고 단일 날짜 입력도 동일 규칙을 사용한다.
  - 모바일에서 global label 규칙보다 높은 specificity로 column label을 유지하고, 공용 clear button은 CSS Modules의 global class로 정확히 선택한다.
  - #230 전용 Playwright 회귀 테스트로 desktop compact 폭, From/To 대칭, mobile label 방향, clear button 정렬, horizontal overflow를 검증한다.

## [0.45.1] - 2026-09-28

### Fixed

- Issue #229: 프로젝트 목록 화면에서 공통 `.main-content`의 큰 상하 여백을 목록 전용 compact spacing으로 제한해 시스템 헤더와 `WORKSPACE` 본문 사이의 과도한 간격을 축소했다.
- 390/768/1024/1440px 반응형 E2E에 헤더-본문 간격과 문서 수준 가로 overflow 회귀 검증을 추가했다.
- 최신 main `0.45.0` 기준으로 재정렬해 Relation Editor 변경과 함께 검증되도록 했다.

## [0.45.0] - 2026-09-28

### Added

- Issue #203: 관계선 더블클릭 Relation Editor 및 관련 아이템 검색·추가·삭제 구현.
  - 전용 Relation Editor 다이얼로그(`RelationEditorDialog`, `relation-editor-dialog.css`):
    - 관계선(`[data-link-id]`) 더블클릭 및 Relation Context Menu의 "관계 관리... (Relation Editor)" 액션을 통한 접근.
    - 선택된 관계의 선행(Predecessor)/후행(Successor) 작업 상세 및 Anchor(기준 작업) 전환 지원.
    - 관계 유형(`FS`, `SS`, `FF`, `SF`) 및 `Lag` 수정, 선택 관계 즉시 삭제.
    - Anchor 기준 연결된 모든 선행/후행 관계 목록 조회 및 항목별 선택/삭제 액션.
    - 프로젝트 내 Leaf Task 및 Milestone 대상 검색(인라인/자동완성)을 통한 신규 관계 추가 (Summary 및 자기자신, 중복 관계 자동 제외).
  - 순수 도메인 및 검색 헬퍼 모델(`src/features/gantt/relation-editor-model.ts`):
    - `getRelatedLinksForAnchor`, `searchCandidateTasks` 순수 함수 및 단위 테스트 작성.
  - 화면 안정성 및 접근성:
    - 다이얼로그 오픈/조작 중 Gantt 인스턴스, 스크롤 위치, 요약 작업 접힘 상태 완벽 보존.
    - `Escape` 키 닫기 및 다이얼로그 내부 Focus Trap 구현.
    - `ProjectReadonlyView`의 `saveLink` POST 페이로드에 `type` 및 `lag` 옵션 지원.
    - 읽기 전용 상태에 대한 안전한 비활성화 처리.

## [0.44.0] - 2026-09-28

### Added

- Issue #202: Schedule Item Baseline 저장·편집·Grid 표시 기반 지원.
  - SQLite migration `0014_task_baseline.sql`로 Task/Milestone Baseline start/duration/end를 저장한다.
  - 모든 descendant leaf에 Baseline이 있을 때 Summary Baseline을 파생하고 partial Summary는 완전한 Baseline으로 취급하지 않는다.
  - Task Editor에서 현재 일정 복사, Baseline 수정/삭제, Summary 파생 정보 조회를 지원한다.
  - Grid 열 메뉴에서 기준 시작/기준 종료를 선택적으로 표시한다.
  - Project Copy 시 Baseline을 보존한다.
- Chart Baseline Overlay는 Issue #253으로 분리했다. SVAR PRO `baselines` 및 `base_start/base_end/base_duration`에 의존하지 않으며, Core 공개 API 기반 Alignment POC를 통과한 경우에만 Chart 표시를 구현한다.

## [0.43.0] - 2026-09-28

### Added

- Issue #201: 프로젝트 재진입 시 Gantt Grid의 Summary 접힘/펼침(open/collapsed) 상태 복원 구현.
  - 순수 헬퍼 모듈 `src/features/gantt/summary-toggle-preference.ts` 구현:
    - 로컬 스토리지 키 `mastergantt:summary-toggle:<projectPublicId>` 격리.
    - v1 JSON 스키마 `{ version: 1, collapsedSummaryIds: string[] }` 직렬화/역직렬화 및 유효성 검증.
    - stale Summary ID를 현재 Summary 집합으로 필터링하고 로드 시 정규화된 결과를 storage에 다시 기록.
    - QuotaExceededError/SecurityError 등 localStorage 오류는 Gantt 동작을 깨지 않도록 비파괴적으로 처리.
  - `ProjectGantt` 컴포넌트 연동:
    - `projectPublicId` 기준 프로젝트별 상태 저장 및 Gantt API 초기화 후 1회 복원.
    - 마우스/키보드 `open-task` 액션에서 접힘/펼침 상태 실시간 영속화.
    - Fullscreen/필터/canonical snapshot 변경과 충돌하지 않도록 기존 in-memory 상태를 우선 유지.

## [0.42.0] - 2026-09-27

### Added

- Issue #200: 관계 Context Menu에서 관계 종류(FS/SS/FF/SF)·Lag 설정 및 일정 재계산 지원.
  - DB 마이그레이션 `0013_link_types_and_lag.sql`: `links` 테이블의 `type`을 `FS`, `SS`, `FF`, `SF` 허용으로 확장하고, `lag`를 `-10000..10000` 근무일 범위로 완화, `(project_id, predecessor_task_id, successor_task_id)` 유니크 제약 적용.
  - 순수 스케줄링 엔진(`src/domain/scheduling/calendar.ts`, `dependency.ts`):
    - `previousWorkingDay`, `shiftWorkingDate(date, offset, calendar)`, `startFromEnd(end, duration, calendar)` 구현.
    - 4대 의존성 관계(FS: End-to-Start, SS: Start-to-Start, FF: End-to-End, SF: Start-to-End) 및 근무일 단위 Lag(지연/선행) 계산 공식 적용.
    - 다중 선행 의존성 중 가장 강한 제약(strongest lower bound)을 적용하며, 기존 FS/0 결과 100% 회귀 보존.
  - 백엔드 REST API 및 계약:
    - `PATCH /api/projects/{publicId}/links/{linkId}` 신규 라우트 추가: type/lag 수정, no-op 판별, 순수 엔진 일정 재계산, revision atomic 증가, 412/404/409 오류 처리.
    - `CreateLinkRequest`에 `type`, `lag` 필드 지원 추가.
    - `POST /api/projects/{publicId}/links`에서도 FS/SS/FF/SF 및 lag 저장 지원.
    - `src/server/exports/project-excel-export-core.ts`: Excel 내보내기 시 FS/SS/FF/SF 및 lag 검증 허용.
  - 프론트엔드 UI/UX:
    - 관계선 SVG(`[data-link-id]`) 우클릭 시 호출되는 `RelationContextMenu` 신규 구현.
    - 선행·후행 작업명 표시, 관계 종류(FS/SS/FF/SF) 및 Lag(근무일) 선택/입력, 변경사항 없을 시 저장 비활성화, Escape 닫기, 관계 삭제 지원.
    - SVAR React Gantt의 link type (`e2s`, `s2s`, `e2e`, `s2e`) 실시간 시각적 양방향 어댑터 매핑.

## [0.41.0] - 2026-09-27

### Added

- Issue #195: 프로젝트 템플릿 등록·관리 및 템플릿 기반 프로젝트 생성 구현.
  - SQLite 마이그레이션 `0012_project_templates.sql` 추가: `project_templates` 테이블 및 `project_templates_active_idx`, `project_templates_created_at_idx` 인덱스 생성.
  - 템플릿 계약 인터페이스 `src/contracts/project-templates.ts` 정의 (템플릿 DTO, 작업/링크/배정/물류 스냅샷 인터페이스, 요청/응답 타입).
  - 저장소 계층 `ProjectTemplateRepository` 및 도메인 서비스 `ProjectTemplateService` 구현:
    - `createTemplateFromProject`: 기존 프로젝트에서 WBS 계층, FS 링크, 리소스 배정 및 물류 마스터/연결을 근무일 기준 상대 오프셋(`offsetDays`)으로 추출하여 JSON 스냅샷 직렬화 및 템플릿 저장.
    - `listTemplates`, `getTemplate`, `updateTemplate`, `deleteTemplate`, `duplicateTemplate`: 템플릿 검색 및 CRUD, 독립 사본 복제 지원.
    - `instantiateProject`: 지정된 기준 시작일(`projectStartDate`) 및 작업 캘린더에 맞춰 근무일 기반 날짜 재계산, WBS 계층/링크 삽입, 스케줄링 순수 엔진(`recalculateFinishStartDependencies`, `recalculateHierarchy`)을 통한 전체 일정/Summary 자동 재계산, 진척률(0%) 초기화, 리소스 배정 및 물류 마스터/연결 복제, 새 편집 세션 토큰 발급.
    - 원본 프로젝트 삭제 후 템플릿 보존 및 템플릿 삭제 후 생성된 프로젝트 보존(완전한 데이터 독립성 보장).
  - REST API 라우트 및 핸들러 구현:
    - `GET /api/project-templates` (템플릿 목록/검색)
    - `POST /api/project-templates` (프로젝트에서 템플릿 생성, Origin 및 편집 세션 인증)
    - `GET /api/project-templates/[templateId]` (템플릿 상세)
    - `PATCH /api/project-templates/[templateId]` (템플릿 수정, Origin 검증)
    - `DELETE /api/project-templates/[templateId]` (템플릿 삭제, Origin 검증)
    - `POST /api/project-templates/[templateId]/duplicate` (템플릿 복제, Origin 검증)
    - `POST /api/project-templates/[templateId]/instantiate` (템플릿 기반 프로젝트 생성, Rate Limiting 및 `Set-Cookie` 세션 발급)
  - UI 연동:
    - 프로젝트 상세 읽기 전용 뷰("더보기" 메뉴)에 `ProjectSaveAsTemplateButton` 추가: 원클릭 템플릿 저장 대화상자.
    - 프로젝트 생성 페이지(`src/app/projects/new/page.tsx`): `NewProjectTabs` 탭 UI 제공 ("빈 프로젝트 만들기" / "템플릿에서 만들기" 전환 지원).
    - 템플릿 선택 및 생성 폼(`CreateFromTemplateForm`): 등록된 템플릿 검색/선택 카드, 통계 배지(작업, 마일스톤, 물류 공정/설비/시스템 수), 기준 시작일 및 프로젝트 정보 입력 후 생성 지원.

## [0.40.0] - 2026-09-27

### Added

- Issue #189: 프로젝트 복사·삭제·내보내기 연계 및 물류 기능 통합 검증 (물류 LG-06).
  - 프로젝트 복사(Copy) 시 임시 가드(`LogisticsCopyNotSupportedYetError`) 해제 및 전체 물류 마스터(공정 계층 트리, 설비, 시스템, 제어·조율 관계, 리소스 역할, 태스크 물류 연결) 및 리소스 배정 원자적 복제 구현.
  - 새 프로젝트 및 복사 대상 로컬 엔티티에 새로운 독립 UUID v4 public ID 발급, 부모-자식 계층 관계 보존, 글로벌 리소스 ID 동일 참조 유지.
  - 비활성 마스터/리소스 복사 시 `warnings` 수집 및 반환, resetProgress 진척률 0% 초기화 및 WBS Summary 엔진 재계산 지원.
  - 프로젝트 복사 모달 UI(`ProjectCopyButton`)에 복사 대상 물류 항목 카운트(공정·설비·시스템) 및 글로벌 리소스 참조 보존 안내 문구 추가, 복사 경고 토스트 알림 연동.
  - Excel 내보내기에 `includeLogistics` 옵션 추가 및 "Logistics" 보고용 추가 시트 구현:
    - 프로젝트 및 물류 구성 요약 메타데이터(프로젝트명, ID, revision, 산출 기준일, 등록 공정·설비·시스템 수, 총 설비 수량).
    - 공정 마스터(코드, 이름, 상위 공정, 순서, 활성 상태).
    - 설비 마스터 및 제어/역할(코드, 이름, 유형, 단위, 수량, 소속 공정, 제어 시스템 및 역할, 담당자 및 역할, 제조사, 모델, 설명).
    - 물류 시스템 마스터(코드, 이름, 유형, 계층, 관리 범위, 담당 공정, 조율 시스템, 담당자 및 역할, 공급사, 설명).
    - 태스크-물류 연결(WBS, 작업명, 외부 ID, 대상 구분, 대상 코드, 대상 명, self/subtree 연결 범위).
    - Excel formula injection(`=`, `+`, `-`, `@`) 방지 안전 텍스트 처리 및 "전체 프로젝트 무손실 재가져오기(Import) 백업 파일이 아닌 보고용 출력물" 안내 명시.
  - Excel 내보내기 모달 UI(`ProjectExcelExportButton`)에 "물류 구성 보고서 포함" 옵션 체크박스 추가.
  - SQLite foreign key cascade에 의한 프로젝트 삭제 시 종속 물류 데이터 자동 정리 및 타 프로젝트/글로벌 리소스 보존 검증.

## [0.39.0] - 2026-09-27

### Added

- Issue #188: 공정·설비·시스템·담당자 대시보드 및 중복 없는 집계 구현 (물류 LG-05).
  - 순수 계산 엔진 `calculateLogisticsDashboardPure` 구현:
    - 3개 핵심 KPI: 기간 가중 진척률(`Σ(duration * progress) / Σ(duration)`, Summary/Milestone 제외, taskId 중복 없이 정확히 1번 집계), 미완료 지연 일반 작업(`progress < 100 AND end < asOfDate`), 마일스톤 경보(지연: `due < asOfDate`, 임박: `asOfDate <= due <= asOfDate + horizonDays - 1`).
    - 시스템 조율 범위 roll-up(`systemView: 'coordination'`): Coordinator DAG 순회 및 컨트롤러 제어 설비 합집합 roll-up, 중복 태스크는 정확히 1번만 집계.
    - 보조 계획 공수 집계: 일반 Leaf task의 리소스 배정(M/D, M/M), assignmentId별 중복 제거, 공수 미설정 작업 카운트.
    - 데이터 품질 및 구성 진단: 물류 미연결 작업 수 및 %, 주 제어기 미매핑 설비, 주 담당자 미지정 설비, 주 PI 미지정 시스템, 설비 수량 합계.
    - 공정별, 설비별, 시스템별 세부 breakdown 행 계산.
  - 단일 읽기 트랜잭션 기반 일관된 스냅샷 조회 서비스 `LogisticsDashboardService` 구현.
  - REST API `GET /api/projects/:publicId/logistics/dashboard` 핸들러 및 라우트 구현 (Public-read 권한 등록).
  - UI 컴포넌트 `ProjectLogisticsDashboard` 및 CSS Module 구현:
    - 상단 필터 바 (기준일, 임박 일수, 시스템 집계 모드, 활성 마스터만 보기, 수동 새로고침).
    - 4대 핵심 KPI 카드 그리드 (진척률 게이지 바, 지연 작업, 마일스톤 경보, 투입 공수).
    - 데이터 품질/구성 진단 패널.
    - 세부 현황 표 3종(공정별/설비별/시스템별 탭 전환) 및 행별 '일정 필터' drill-down 연동(클릭 시 일정 탭 자동 전환 및 필터 적용).
  - `ProjectLogisticsManagement` 첫 번째 서브탭으로 대시보드(`dashboard`) 통합 (키보드 5개 탭 탐색 지원).
  - 합성 결정적 픽스처 기반 단위 테스트 및 SQLite 단일 트랜잭션 통합 테스트 작성.

## [0.38.0] - 2026-09-27

### Added

- Issue #187: Summary·Task·Milestone의 설비·시스템 연결 및 범위 필터 구현 (물류 LG-04).
  - DB 마이그레이션 `0011_task_logistics_links.sql` 추가 (`task_equipment_links`, `task_system_links` 테이블 정의, `scope IN ('self', 'subtree')`, tasks cascade, equipment/systems NO ACTION deferrable 제약 및 인덱스).
  - 작업별 설비/시스템 연결 조회 및 원자적 교체 REST API 구현 (`GET/PUT /api/projects/:publicId/tasks/:taskId/logistics-links`).
  - Summary 작업의 하위 자손 상속(`subtree`) 지원 및 일반 작업/마일스톤의 `subtree` 지정 차단(`400 INVALID_TASK_LOGISTICS_LINKS`), 비활성 마스터 신규 연결 거부(`409 EQUIPMENT_INACTIVE`, `409 SYSTEM_INACTIVE`).
  - 설비/시스템 영구 삭제 시 연결된 태스크 링크 존재 보호(`409 EQUIPMENT_IN_USE`, `409 SYSTEM_IN_USE`).
  - 작업 정보 대화상자(Task Editor)에 4번째 탭 `물류 연결 (logistics)` 추가: 설비/시스템 다중 선택, Summary subtree opt-in, 상속된 연결 및 출처 Summary 표시, 주 담당자(Owner/PI) 메타데이터 표시, 독립 저장 및 If-Match revision 동시성 제어.
  - 일정(Gantt) 화면 고급 필터에 물류 3개 차원(공정, 설비, 시스템) 범위 필터 추가, effective 상속 매칭, 트리 계층 무결성을 위한 context row 보존 및 일치 카운트 정확성 보장.

## [0.37.0] - 2026-09-27

### Added

- Issue #186: 공정·설비·물류시스템 구성 및 담당자 관리 화면 UI 구현 (물류 LG-03).
  - Project Workspace에 `물류 구성` 탭과 공정/설비/물류시스템/제어·조율 관계 관리 화면을 추가하고 기존 Gantt mount/state를 유지한다.
  - 기존 Resource 카탈로그를 설비 Owner/Contributor와 시스템 PI/Developer 역할에 연결하며 readonly/edit-session, stale revision, 반응형·키보드 접근성 계약을 유지한다.
  - Review 보완으로 최신 LG-02 API 계약(`childSystemIds`, DELETE 영구 삭제)과 정렬하고 mutation 후 logistics snapshot 보존 및 401/403 readonly 강등 회귀를 검증한다.

- Issue #185: 설비 담당자 및 시스템 PI·개발자 역할 배정 스키마 및 REST API 구현 (물류 LG-02).
  - 설비 담당자 배정 테이블(`project_equipment_resource_roles`) 및 시스템 역할 배정 테이블(`project_system_resource_roles`) DDL 및 0010 마이그레이션 (`role IN ('owner', 'contributor')`, `role IN ('pi', 'developer')`, `is_primary` 최대 1개 partial unique index, resources 참조 시 `NO ACTION`으로 삭제 방지).
  - 설비 담당자 및 시스템 역할 배정 REST API 엔드포인트 구현 (`PUT /api/projects/:publicId/logistics/equipment/:equipmentId/resource-roles`, `PUT /api/projects/:publicId/logistics/systems/:systemId/resource-roles`).
  - 비활성 리소스 신규 배정 차단(`409 RESOURCE_INACTIVE`) 및 기존 배정 유지 허용 규칙 구현.
  - 설비·시스템 DTO에 `resourceRoles` 필드 확장 및 스냅샷/뮤테이션 응답 연동.
  - Review 보완으로 DELETE 영구 삭제 계약, 참조 중 삭제 차단, system scope/process mapping 불변식, documented wire property(`parentId`, `childSystemIds`) 및 canonical logistics mutation 응답을 정합화한다.

## [0.36.0] - 2026-09-27

### Added

- Issue #184: 물류 도메인 공정·설비·제어시스템 스키마 및 REST API 기반 구현 (물류 LG-01).
  - 공정(`project_processes`), 설비(`project_equipment`), 제어/조율 시스템(`project_logistics_systems`), 공정-시스템 매핑(`project_system_processes`), 설비-제어시스템 매핑(`project_equipment_systems`), 조율-제어 연계(`project_system_links`) DDL 및 0009 마이그레이션.
  - 공정·설비·시스템 CRUD 및 관계 교체 REST API 13개 엔드포인트 구현 (세션·Origin·If-Match 검증, 프로젝트 revision 1회 증가 원자적 처리).
  - 전체 스냅샷 및 태스크/링크 뮤테이션 응답에 `logistics` aggregate 필드 확장.
  - 물류 구성 데이터가 포함된 프로젝트 복사 요청 시 안전한 차단 가드(`409 LOGISTICS_COPY_NOT_SUPPORTED_YET`) 연동.

## [0.35.0] - 2026-09-27

### Added

- Issue #196: Project Workspace의 일정(Schedule) Toolbar에 `[ 전체 | Task | Milestone ]` 빠른 보기 버튼 그룹을 추가한다.
- 사용자는 고급 필터 패널을 열지 않고도 일반 Task 또는 Milestone만 빠르게 중심 조회할 수 있다.
- 빠른 보기 버튼은 기존 #83의 `TaskFilterState.types`와 동일한 Source of Truth를 공유하며, 검색어/기간/리소스 등 다른 필터 조건을 보존한다.
- 버튼 전환은 client-side view state로 동작하여 API 재조회, Project mutation, revision 증가, Gantt remount 없이 즉시 가시성을 갱신한다.
- 390/768/1024/1440px 뷰포트 및 전체화면 모드에서 레이아웃 겹침이 없으며 keyboard Tab 및 ARIA pressed 상태를 지원한다.

## [0.34.1] - 2026-09-26

### Fixed

- Issue #181: Project List 고급 필터의 프로젝트 정보·날짜 조건을 native disclosure로 재배치해 기본 세로 점유를 줄이고, 활성 조건은 접힌 summary에서도 값과 적용 상태를 확인할 수 있게 한다.
- 1024/1440px에서는 조건 그룹 내부를 2열 compact grid로, 390/768px에서는 1열로 배치하며 기존 Quick Search AND semantics, 상태 기본값과 #177의 상태 즉시 변경, 날짜 오류 처리, 조건 수·초기화·no-result와 Escape focus 복귀 계약을 유지한다.
- Project List E2E에 390×844·768×900·1024×900·1440×900의 disclosure keyboard, geometry, screenshot, document overflow 회귀를 추가한다. 구현 전 baseline 실측·캡처는 별도 증거 확보 전까지 NOT TESTED다.

## [0.34.0] - 2026-09-26

### Added

- Issue #177: Project List의 상태 셀과 편집 중 Project Workspace 제목 영역에서 `예정 / 진행 중 / 완료`를 바로 변경할 수 있다.
- Project List는 최신 canonical revision을 읽고 기존 edit session을 재사용하며, 세션이 없으면 편집 비밀번호 인증 후 status-only PATCH를 수행한다.
- Workspace header status 변경은 기존 Gantt 인스턴스와 작업공간 상태를 유지하면서 canonical mutation response를 적용한다.

### Changed

- Project List의 상태 변경 성공 직후 기존 client-side status filter를 다시 평가하여 완료 전환 등으로 필터에서 제외된 행과 결과 건수를 full reload 없이 즉시 갱신한다.
- List와 Workspace는 공용 status mutation client를 통해 strong `If-Match`, status-only payload, 401/403/412 및 canonical status 계약을 공유한다.
- 하위 호환 사용자 workflow 추가이므로 Semantic Versioning 정책에 따라 `0.33.1`에서 `0.34.0`으로 증가한다.

## [0.33.2] - 2026-09-26

### Fixed

- Issue #171: Gantt native 전체화면에서 우측 상단 알림 버튼의 hit area를 예약해 전체 화면/종료 버튼과 겹치지 않도록 하고, 390/768/1024/1440px에서 두 컨트롤의 비중첩 및 독립 클릭을 E2E로 검증한다.

## [0.33.1] - 2026-09-26

### Fixed

- Issue #157: 운영 Compose를 GHCR/prebuilt image 전용 경로로 분리하고 `pull_policy: always`를 적용해 rolling tag의 stale local image 재사용 가능성을 줄인다.
- local/CI source build는 `deploy/compose.build.yml` override에서만 허용하고 registry pull을 비활성화하여 운영 image pull과 build 경로를 명확히 분리한다.
- exact SemVer/verified digest 우선 배포, rolling tag의 명시적 pull/recreate, 실행 image identity 확인, Compose config 출력의 secret 마스킹 절차와 회귀 검증을 문서화한다.

## [0.33.0] - 2026-09-26

### Fixed

- Issue #142: Summary Task와 Task를 시작일 셀 좌측부터 종료일 셀 우측까지 inclusive 범위로 표시하고, Milestone을 Day/Week scale의 실제 날짜 셀 중앙에 정렬한다. 가로 스크롤과 390/768/1024/1440px 회귀 검증을 추가하고 기존 drag/resize/progress/dependency 및 날짜 저장 계약을 유지한다.


## [0.32.0] - 2026-09-24

### Added

- Issue #140: Grid 작업명 셀의 한 번 클릭 인라인 편집을 추가한다. Summary·Task·Milestone의 이름을 기존 권한·revision 계약으로 저장하고 Enter·blur 저장, Escape 취소 및 입력 오류 복구를 지원한다.

## [0.31.0] - 2026-09-24

### Added

- Issue #138: 프로젝트 상태 예정·진행 중·완료의 저장·편집과 목록 다중 필터를 추가한다. 기존 프로젝트는 진행 중으로 이관하고 신규·복사 프로젝트는 예정으로 시작하며 기본 목록에서 완료를 제외한다.

## [0.30.0] - 2026-09-24

### Added

- Issue #141: masterGantt 파비콘과 프로젝트명에 따른 브라우저 title을 제공하고 비종속 화면·오류·프로젝트 이탈 시 기본 title로 복원한다.

## [0.29.0] - 2026-09-24

### Added

- Issue #136: 공통 헤더 브랜드 옆에 package.json의 빌드 버전을 표시하고 좁은 화면에서는 기존 탐색 공간을 유지한다.

## [0.28.0] - 2026-09-24

### Added

- Issue #155: Gantt 전체 화면 전환과 키보드 단축키를 추가하고, 종료 시 focus 복귀와 Task Editor 열기 전 안전한 전체 화면 종료를 지원한다.

## [0.27.10] - 2026-09-24

### Fixed

- Issue #130 Phase 4: Project 목록·일정·리소스 검색 도구줄의 필터 수·초기화·결과 표현과 좁은 화면 배치를 통일하고 부분 날짜 안내와 focus 복귀를 유지한다.

## [0.27.9] - 2026-09-24

### Fixed

- Issue #130 Phase 3: Task Editor의 정보 위계와 반응형 필드 배치를 정리하고 본문 스크롤 중 header·탭·footer 접근을 유지한다.

## [0.27.8] - 2026-09-24

### Fixed

- Issue #130 Phase 2: Project Context와 일정·리소스 탭의 간격·시각 토큰을 정합화하고 정보·더보기 disclosure의 Escape focus 복귀를 지원한다.

## [0.27.7] - 2026-09-24

### Fixed

- Issue #130 Phase 1: Project 목록의 정보 위계·간격·상태 토큰을 정리하고 기존 표·검색·행 메뉴와 좁은 화면 내부 스크롤 계약을 유지한다.

## [0.27.6] - 2026-09-24

### Fixed

- Issue #121: App Shell에 키보드 본문 바로가기와 focus 가능한 main landmark를 제공하고 기존 dialog focus trap을 유지한다.

## [0.27.5] - 2026-09-24

### Fixed

- Issue #119: 리소스 할당·캘린더 반복 입력과 Project 생성의 필드 오류를 입력에 연결하고, 명시적 제출의 오류 요약과 키보드 focus 이동을 제공한다.

## [0.27.4] - 2026-09-24

### Fixed

- Issue #118: 좁은 화면에서 Project 제목·상태·일정 검색 도구줄을 읽고 조작하기 쉽게 배치하고, 필터 panel의 키보드 닫기와 focus 복귀를 유지한다.

## [0.27.3] - 2026-09-24

### Fixed

- Issue #117: 리소스 공수와 이름·코드 메타데이터의 조회 상태를 분리하고, 부분 실패·마지막 성공 결과·최신 메타데이터 라벨·focus를 보존하는 개별 재시도를 제공한다.

## [0.27.2] - 2026-09-24

### Fixed

- Issue #116: 작업 Context Menu 하위 메뉴를 화면 여유 공간에 따라 좌우 flyout 또는 같은 폭 drilldown으로 배치하고, 작은 화면·짧은 높이에서 키보드 탐색과 명령 접근을 유지한다. 열린 하위 메뉴에서 일반 root 명령으로 focus/pointer가 이동하면 child를 닫아 표시 상태와 `aria-expanded`를 일치시킨다.

## [0.27.1] - 2026-09-24

### Fixed

- Issue #115: 작업 캘린더 입력이나 기준 revision이 바뀌면 이전 미리보기를 무효화하고 재계산을 안내한다. 계산 중·실패·완료 상태를 구분하고 초안과 기존 저장·인증 계약을 유지한다.

## [0.27.0] - 2026-09-24

### Added

- Issue #120: 기존 파란색 업무 UI palette를 유지하면서 surface/text/border/action/focus/status 의미를 명시하는 semantic UI token 계층을 추가한다.
- error/warning/info/success 상태와 focus outline을 공통 token으로 정의하고 실제 Chromium computed style에서 텍스트 대비와 focus 가시성을 측정하는 회귀 검증을 추가한다.

### Changed

- Task Editor, Resource Catalog Admin, Project Row Actions, Workspace Feedback의 selected/focus/disabled/error 상태를 공통 semantic token 또는 문서화된 density 예외로 정합화한다.
- focus indicator는 밝은 surface와 3:1 이상, readonly/subtle badge 일반 텍스트는 4.5:1 이상 대비를 유지하도록 실제 렌더링 조합을 검증한다.
- Issue #99가 0.26.0을 선점한 최신 main에 재통합했으므로, 하위 호환 UI enhancement를 다음 MINOR 버전 0.27.0으로 증가한다.


## [0.26.0] - 2026-09-23

### Added

- Issue #99: 유효한 리소스 관리자 세션에서 관리자 비밀번호를 UI/API로 변경하고 SQLite scrypt 자격증명으로 영속화한다.
- 최초 실행 시 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 seed로 사용하며 DB 자격증명이 생성된 뒤에는 런타임 변경값을 우선한다.

### Changed

- 프로젝트 편집 및 리소스 관리 신규 비밀번호 정책을 복잡도 강제 없이 1~12 Unicode 문자로 통일한다.
- 리소스 관리자 비밀번호 변경 시 기존 관리자 세션을 모두 revoke하고 호출자에게 새 세션을 발급한다.
- 기존 장문 Project 비밀번호는 unlock/삭제 재인증에 계속 사용할 수 있도록 호환성을 유지한다.
- 현재 main `0.25.0` 이후 사용자 기능/API 확장이므로 MINOR 버전 `0.26.0`으로 증가한다.

## [0.25.0] - 2026-09-23

### Added

- Issue #84: Project List에 프로젝트명·소유자·설명 Quick Search와 typed 고급 필터를 추가한다.
- 고급 필터는 프로젝트명/소유자/설명 text operator, 소유자 지정 여부, 생성일/최근 변경일의 browser-timezone 날짜 조건을 지원한다.
- 전체 수/일치 수, 검색 결과 0건 전용 상태, 조건별 삭제·전체 초기화, Escape focus 복귀와 responsive 접근성 계약을 추가한다.

### Changed

- Issue #83의 text normalization/operator primitive를 Task/Project filter가 공유하도록 분리하고 Project 전용 predicate는 독립 adapter로 유지한다.
- 검색은 client-side read-only view state이며 Project API/DB/revision과 기존 Row Action 정렬·mutation 계약을 변경하지 않는다.
- 사용자 기능 확장이므로 현재 main `0.23.1` 및 병행 중인 `0.24.0` 후보와 충돌하지 않도록 다음 MINOR 버전 `0.25.0`을 사용한다.

## [0.23.2] - 2026-09-23

### Fixed

- Issue #108: Excel 내보내기 `Gantt` 시트의 주차 헤더에서 ISO week year와 `W` 접두어를 제거하고 주차 번호만 표시한다.
- 월 헤더의 `YYYY-MM` 형식과 기존 ISO week 계산/그룹 경계는 유지하며, 연말·연초 `W53 → W01` 경계를 회귀 테스트로 고정한다.

### Changed

- API/DB 계약 변경 없이 기존 Excel 표시 형식만 수정하므로 Semantic Versioning 정책에 따라 `0.23.1`에서 PATCH 버전 `0.23.2`로 증가한다.


## [0.23.1] - 2026-09-22

### Fixed

- Issue #104: 프로젝트에 Dependency Link가 존재할 때 관계가 없는 Task의 Context Menu mutation까지 전역 비활성화되던 회귀를 수정한다.
- Context Menu/단축키/Task Editor와 서버 Task·Hierarchy·Subtree Delete 검증을 선택 Task 또는 영향 subtree 기준으로 좁혀, unrelated Link는 그대로 보존하면서 unlinked Task의 편집·이동·삭제를 허용한다.
- 관계 endpoint 자체와 관계가 포함된 영향 subtree는 기존 fail-closed 안전 계약을 유지한다.

### Changed

- 하위 호환 UI/서버 권한 판정 버그 수정이므로 Semantic Versioning 정책에 따라 `0.23.0`에서 PATCH 버전 `0.23.1`로 증가한다.

## [0.23.0] - 2026-09-22

### Added

- Issue #83: Project 일정 화면에 Task 통합 텍스트, effective 일정 기간, type/schedule mode, progress/duration, 할당 여부, 특정 Resource/Group ANY·ALL 검색/필터를 추가한다.
- 일치한 하위 Task를 표시할 때 ancestor Summary를 context row로 유지하고 실제 match count와 분리하며, 숨겨진 Task endpoint를 가진 dependency line은 표시하지 않는다.
- Resource 탭에 이름/code, Resource/Group 종류, 활성 상태, 연결 Task 기간 기반 필터를 추가하고 전체 Project workload 집계와 필터된 표시 행을 명확히 구분한다.

### Changed

- 검색/필터는 Project mutation·revision·DB 저장 없이 page-session view state로 동작하고 일정/리소스 탭별 상태를 유지한다.
- 사용자에게 노출되는 검색/필터 기능 확장이므로 Semantic Versioning 정책에 따라 `0.22.0`에서 `0.23.0`으로 증가한다.

## [0.22.0] - 2026-09-22

### Added

- Issue #97: Gantt의 FS/lag=0 작업 관계 생성·삭제를 보호된 Link API와 SQLite transaction에 연결하고 canonical snapshot으로 동일 SVAR instance를 동기화한다.
- Link 생성·삭제 후 dependency graph를 재계산해 Auto Task와 downstream 일정 및 Summary 파생값을 갱신하며, cycle/self/duplicate/Summary endpoint/Manual conflict를 원자적으로 거부한다.
- `POST /api/projects/{publicId}/links`와 `DELETE /api/projects/{publicId}/links/{linkId}`에 edit session, exact Origin, strong If-Match, Project isolation을 적용한다.

### Changed

- 사용자 기능/API 확장이므로 Semantic Versioning 정책에 따라 `0.21.1`에서 `0.22.0`으로 증가한다.

이 프로젝트의 주요 변경은 Semantic Versioning과 [CI/CD 정책](docs/CI_CD.md)에 따라 기록한다.

## [Unreleased]

## [0.21.1] - 2026-09-22

### Changed

- Issue #96: Task Editor의 작업 정보와 Resource allocation 입력을 content-aware grid로 조정해 넓은 화면에서 불필요한 stretching을 줄인다.
- 작업명은 주 입력 폭으로 제한하고 일정은 날짜/기간/확정 종료일에 맞는 비율, 진행률 slider는 최대 폭, Resource 투입률은 날짜보다 좁은 폭을 사용한다.
- 768px 이하에서는 기존 1열 stack으로 전환하며 Task PATCH, revision, dirty/stale/readonly, Assignment 저장 및 Relation 계약은 변경하지 않는다.
- 기존 기능의 호환 UI 밀도 보완이므로 `0.21.0`에서 PATCH 버전 `0.21.1`로 증가한다.

## [0.21.0] - 2026-09-22

### Added

- Issue #76: Project Workspace에 WAI-ARIA 기반 `일정 / 리소스` peer view 탭을 추가하고 두 panel을 mount 상태로 유지해 탭 전환 중 Gantt instance/state가 불필요하게 초기화되지 않도록 한다.

### Changed

- Global Header를 기존 75rem 제한에서 분리한 full-width App Shell로 변경하고 현재 전역 메뉴에 `aria-current`를 제공한다.
- Project Header를 프로젝트명과 편집 상태 중심의 compact context bar로 재구성하고 Description/Owner/Revision은 Info UI로 이동한다.
- 읽기 전용 편집 비밀번호 form은 상시 노출하지 않고 명시적 `편집 잠금 해제` Dialog에서만 입력하도록 변경한다.
- Resource workload를 Gantt 하단 portal에서 독립적인 full-width Resource View로 이동하고 Summary, M/D·M/M·Refresh toolbar, Group → Resource → Task hierarchy를 정돈한다.
- Issue #87의 `docs/UI_UX_GUIDELINES.md`와 UI/UX Agent 계약을 이번 Workspace 구현에 적용한다.
- 사용자 UI의 하위 호환 기능 확장이므로 Semantic Versioning 정책에 따라 `0.20.2`에서 `0.21.0`으로 증가한다.

## [0.20.2] - 2026-09-22

### Fixed

- Issue #80: Task Editor의 관계 표시가 `window.location.pathname` 파싱과 별도 Project GET에 의존하던 회귀를 수정하고, `ProjectWorkspace`가 이미 보유한 동일 canonical `tasks + links + revision` snapshot을 직접 사용하도록 변경한다.
- Grid 더블클릭, Chart 더블클릭, Context Menu → Edit에서 동일한 선행·후행 관계가 표시되고 Editor open만으로 mutation이 발생하지 않도록 Chromium E2E 회귀를 추가한다. 관계 표시 자체는 별도 Project GET에 의존하지 않는다.
- Readonly/Link 포함 일정에서도 Grid·Chart 더블클릭으로 조회용 Editor를 열 수 있고, 관계의 상대 작업명/externalId/type/lag 및 multiple relation 표시를 유지한다.

### Changed

- `0.20.1`이 Issue #77에서 사용되었으므로 하위 호환 회귀 결함 수정인 Issue #80은 다음 PATCH 버전 `0.20.2`를 사용한다.

## [0.20.1] - 2026-09-22

### Fixed

- Issue #77: Task Context Menu를 열 때 첫 번째 항목인 `Add`에 자동 focus가 지정되어 submenu가 즉시 열리던 회귀를 수정한다.
- 최초 focus는 root menu container에 두고, hover 또는 ArrowDown/ArrowUp/Home/End 등 사용자의 명시적 탐색 이후에만 menuitem과 submenu가 활성화되도록 변경한다.
- Grid와 Chart 모두에서 최초 open, close 후 reopen, pointer hover, keyboard navigation을 Playwright 회귀 테스트로 검증한다.

### Changed

- 하위 호환 UI 결함 수정이므로 Semantic Versioning 정책에 따라 `0.20.0`에서 `0.20.1`로 증가한다.

## [0.20.0] - 2026-09-21

### Changed

- Issue #74: Task Editor를 작업 정보·리소스·관계 3개 탭으로 재구성하고 Header/Tab/Footer는 유지한 채 Body만 스크롤하도록 대형 반응형 modal layout을 적용한다.
- WAI-ARIA tab pattern에 맞춰 Arrow Left/Right, Home/End 키보드 탐색과 focus-visible을 제공하고 360/768/1440px에서 horizontal overflow를 방지한다.
- 리소스 할당은 검색·유형·할당됨 필터, 선택 우선 정렬, Resource/Group badge와 row/divider 구조로 정돈하고 기존 Task PATCH와 Assignment PUT 저장 계약은 분리 유지한다.
- 관계 정보는 wide 화면 2열, narrow 화면 1열로 표시하고 관계/할당 건수를 탭과 섹션에서 확인할 수 있게 한다.
- 하위 호환 사용자 UX 확장이므로 Semantic Versioning 정책에 따라 `0.19.0`에서 `0.20.0`으로 증가한다.

## [0.19.1] - 2026-09-21

### Fixed

- Issue #75 정식 release gate에서 좁은 viewport의 행 작업 버튼을 Playwright가 자동 스크롤한 직후 메뉴를 열면서 지연된 `scroll` 이벤트와 경합하던 E2E 불안정성을 수정한다.
- 반응형 메뉴 검증은 작업 trigger를 먼저 `scrollIntoViewIfNeeded()`로 안정화하고 두 animation frame 뒤에 메뉴를 열어 실제 사용자 흐름인 ‘스크롤 완료 후 클릭’을 검증한다.

### Changed

- `v0.19.0` annotated tag의 release run #18은 candidate build/GHCR write 이전 Chromium E2E에서 실패했으므로 tag를 이동·삭제·재사용하지 않는다.
- 실패한 exact version을 덮어쓰지 않는 릴리스 정책에 따라 후속 PATCH 버전 `0.19.1`로 정식 release를 재진행한다.
## [0.19.0] - 2026-09-21

### Changed

- Issue #75: 프로젝트 목록 페이지를 일반 Form 폭과 분리해 최대 100rem의 wide layout으로 확장하고 Header/Table 좌우 기준선을 맞춘다.
- 프로젝트명을 primary navigation으로 유지하면서 행 작업을 `프로젝트 복사`·`링크 복사`·`삭제`가 포함된 accessible overflow menu로 통합한다.
- Header/Row typography, divider, hover/focus-within, Description 우선 열 배분과 반응형 horizontal scroll을 정리한다.
- 기존 링크 복사 fallback과 프로젝트 삭제 재인증/If-Match/오류 처리 계약은 변경하지 않는다.
- 하위 호환 사용자 UX 확장이므로 Semantic Versioning 정책에 따라 `0.18.0`에서 `0.19.0`으로 증가한다.


## [0.18.0] - 2026-09-21

### Added

- Issue #72: 편집 권한이 있는 Grid/Chart 작업의 우클릭 메뉴를 SVAR Willow 기본 작업 흐름에 맞춰 Add, Convert to, Edit, Cut, Copy, Paste, Move, Indent, Outdent, Delete로 확장한다.
- `POST /api/projects/{publicId}/task-commands`를 추가해 생성 위치 지정, 형식 변환, sibling 재정렬, indent/outdent, cut-paste reparent, subtree copy를 서버 권위의 단일 transaction으로 처리한다.
- Canonical hierarchy 동기화는 SVAR 공개 `move-task` action을 사용해 parent/sibling 변경을 반영하며, 구조 변경 중 불필요한 Gantt recovery remount를 방지한다.
- Ctrl/Cmd+X, Ctrl/Cmd+C, Ctrl/Cmd+V와 Delete/Backspace/Ctrl+D 작업 단축키를 추가한다.

### Changed

- 계층 명령 성공 시 전체 canonical snapshot을 반환하고 Project revision을 정확히 1 증가시키며, 기존 Dependency Link가 있는 일정은 기존 정책대로 계층 mutation을 거부한다.
- subtree copy는 리소스 할당을 조용히 누락하지 않도록 할당이 있는 원본을 `TASK_COPY_ASSIGNMENTS_UNSUPPORTED`로 명시적으로 거부한다.
- 하위 호환 사용자 기능/API 확장이므로 Semantic Versioning 정책에 따라 `0.17.0`에서 `0.18.0`으로 증가한다.


## [0.17.0] - 2026-09-19

### Added

- Issue #68: 작업 캘린더 Preview/저장 경로에 기존 `FS/lag=0` Dependency를 포함하는 서버 권위 forward-pass 재계산을 추가한다.
- `changedTasks`에 `CALENDAR` / `DEPENDENCY` / `SUMMARY` 원인과 실제 lower bound를 만든 선행 작업 External ID를 포함한다.
- Calendar 변경 후 Manual 후행 작업이 FS lower bound를 위반하면 `MANUAL_DEPENDENCY_CONFLICT`로 전체 저장을 거부한다.

### Changed

- Dependency Link 존재만으로 반환하던 `CALENDAR_RECALC_UNSUPPORTED` 제한을 제거하고, cycle은 `DEPENDENCY_CYCLE`, 지원 외 구조는 `UNSUPPORTED_SCHEDULE_STRUCTURE`로 구분한다.
- Calendar rule/date, Auto Task, Summary 파생값과 Project revision은 하나의 SQLite transaction에서 저장하며 revision은 정확히 1 증가한다.
- 하위 호환 일정 기능 확장이므로 Semantic Versioning 정책에 따라 `0.16.1`에서 `0.17.0`으로 증가한다.


## [0.16.1] - 2026-09-18

### Fixed

- Issue #67: Docker Compose가 `.env`의 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 app 컨테이너에 전달하지 않던 결함을 수정한다.
- 관리자 비밀번호 누락 시 Compose config 단계에서 fail-fast하고, CI Docker smoke에서 실제 컨테이너 환경 전달·인증 성공/거부·로그 비노출을 검증한다.

### Changed

- 하위 호환 Docker 배포 결함 수정이므로 Semantic Versioning 정책에 따라 `0.16.0`에서 `0.16.1`로 증가한다.

## [0.16.0] - 2026-09-18

### Added

- Issue #57: 프로젝트별 작업 캘린더 관리 기능을 추가한다. 대한민국을 기본 국가로 하고 중국, 베트남, 필리핀, 태국, 멕시코, 미국의 2026년 국가 공휴일 fixture와 출처/version metadata를 저장소에 고정한다.
- 국가 규칙은 프로젝트 전체 또는 기간 범위로 적용할 수 있으며, 조직·개인·프로젝트 휴무일을 별도 CUSTOM 규칙으로 관리한다.
- Scheduling Domain에 명시적 `NON_WORKING` / `WORKING` 날짜 예외를 추가해 중국·베트남의 보충 근무일처럼 주말을 근무일로 전환하는 규칙을 지원한다.
- `GET /api/work-calendars/countries`, `GET/PUT /api/projects/{publicId}/work-calendar`, `POST /api/projects/{publicId}/work-calendar/preview` API와 Preview UI를 추가한다.
- 리소스 공수 계산은 Project + Resource Group + Resource 휴무일을 합성한 Effective Calendar를 사용한다.

### Changed

- 기존 `project_holidays` 데이터는 migration에서 신규 작업 캘린더 모델로 손실 없이 옮기고 호환 VIEW/trigger를 유지한다.
- 신규 프로젝트에는 생성 시점의 대한민국 `FULL_PROJECT` 국가 규칙을 기본 생성하며, 기존 프로젝트에는 migration만으로 국가 규칙을 자동 추가하지 않는다.
- 작업 생성·수정·삭제 및 하위 작업 삭제 재계산은 신규 Project Calendar를 서버 권위 일정 계산에 사용한다.
- 사용자 기능, API와 DB 계약을 하위 호환으로 확장하므로 Semantic Versioning 정책에 따라 `0.15.0`에서 `0.16.0`으로 증가한다.

## [0.15.0] - 2026-09-18

### Added

- Issue #64: Docker/server stdout에 JSON 한 줄 구조화 logger, 실제 `LOG_LEVEL` 필터, 민감 필드 redaction과 안전한 500 진단을 추가한다.
- 검증된 `X-Request-ID` 또는 서버 UUID를 API lifecycle, 오류 body, 응답 header와 서버 로그에서 동일하게 사용하는 request correlation을 추가한다.
- runtime configuration, DB migration, application startup과 readiness 장애/복구 운영 이벤트 및 Nginx↔Docker 추적 문서를 추가한다.

### Changed

- Issue #61의 리소스 관리자 인증 진단을 공통 logger에 연결하고 주요 Project/Task/Resource/Export API를 동일 request lifecycle 체계에 편입한다.
- 하위 호환 운영 관측성 및 request-correlation 기능 추가이므로 Semantic Versioning 정책에 따라 `0.14.1`에서 `0.15.0`으로 증가한다.


## [0.14.1] - 2026-09-18

### Fixed

- Issue #61: 리소스 편집 관리자 인증 실패 원인을 Docker/server stdout의 구조화 로그에서 구분할 수 있도록 진단 로그를 추가한다.
- 비밀번호 미설정·정책 위반·불일치를 `ADMIN_PASSWORD_NOT_CONFIGURED`, `ADMIN_PASSWORD_POLICY_INVALID`, `ADMIN_PASSWORD_MISMATCH`로 구분하면서 외부 API는 기존 `RESOURCE_ADMIN_AUTH_FAILED` 계약을 유지한다.
- 비밀번호, session token, Cookie/Authorization 및 예외 원문이 로그에 노출되지 않도록 회귀 테스트를 추가하고 `requestId` 기반 추적 절차를 문서화한다.

### Changed

- 하위 호환 운영 진단/보안 수정이므로 Semantic Versioning 정책에 따라 `0.14.0`에서 `0.14.1`로 증가한다.

## [0.14.0] - 2026-09-17

### Added

- Issue #56: 작업별 개별 리소스에 계획 투입 시작일·종료일·투입률을 저장하고 프로젝트 근무일 기준 M/D를 계산한다.
- 프로젝트 화면에 `그룹 → 리소스 → 작업` 계층의 리소스 공수 조회를 추가하고 M/D와 설정된 기준의 M/M 전환, 미설정 공수 및 과투입 표시를 제공한다.
- `GET /api/projects/{publicId}/resource-workload` 집계 API와 SQLite `0005_resource_workload.sql` migration을 추가한다.

### Changed

- `RESOURCE_MD_PER_MM`이 유효한 양수일 때만 M/M 환산을 제공하고, 미설정 시 임의 기준을 사용하지 않는다.
- 하위 호환 사용자 workflow와 API/DB 계약 추가이므로 Semantic Versioning 정책에 따라 `0.13.0`에서 `0.14.0`으로 증가한다.

### Fixed

- 공수 조회 영역이 기존 프로젝트 작업면의 Gantt 폭·스크롤 계약을 변경하지 않도록 portal로 격리하고, E2E 레이아웃 검증 경계를 실제 `.project-schedule`로 맞춘다.


## [0.13.0] - 2026-09-16

### Added

- Issue #28: 프로젝트의 Grid와 Gantt Chart를 계층/WBS, 시작·종료일, 근무일 기간, 진행률과 함께 Excel(.xlsx)로 내보내는 기능을 추가한다.
- 내보내기 실행 때마다 작업 관계 포함/제외/취소를 명시적으로 선택하며, 관계 포함 시 Dependencies 시트와 Gantt 관계 화살표를 생성한다.
- canonical snapshot과 strong If-Match를 사용해 동일 revision의 읽기 전용 데이터를 내보내고, 외부 Excel 서비스나 SVAR PRO export 기능에 프로젝트 데이터를 전송하지 않는다.

### Changed

- 사용자 기능 추가에 따라 Semantic Versioning 정책으로 애플리케이션 버전을 0.12.0에서 0.13.0으로 증가한다.


## [0.12.0] - 2026-09-16

### Added

- Issue #19: 프로젝트에 종속되지 않는 글로벌 리소스와 리소스 그룹을 관리하고, Task/Summary/Milestone에 개별 리소스 또는 그룹을 직접 할당·해제할 수 있다.
- 별도 `resource_catalog_admin` 세션, catalog revision, Project revision 기반 동시성 검증과 SQLite `0003_resource_catalog.sql` migration을 추가한다.
- `/resources` 관리 화면과 Task Editor의 리소스/그룹 다중 할당 UI를 추가한다. SVAR PRO Resource API는 사용하지 않는다.

### Changed

- Assignment PUT 성공 응답을 `project`, `tasks`, `links`, `assignments` 전체 canonical aggregate와 strong Project ETag를 반환하는 계약으로 확정한다.
- 사용자 workflow와 API/DB 계약을 하위 호환으로 확장하므로 Semantic Versioning 정책에 따라 `0.11.1`에서 `0.12.0`으로 증가한다.

## [0.11.1] - 2026-09-15

### Changed

- Issue #51: Gantt `주` 표시의 하위 Chart Header를 날짜 범위에서 ISO 8601 Week(`W01`~`W53`)로 변경했다.
- ISO week 계산을 독립 helper로 분리하고 월 경계 및 `W52/W53 → W01` 연말·연초 경계를 단위 테스트로 검증한다.
- Chromium E2E에서 ISO week Header 표시, 날짜 범위 제거, `일 ↔ 주` 반복 전환 시 Gantt/API 인스턴스 유지와 일 모드 주말 강조 회귀를 검증한다.

## [0.11.0] - 2026-09-15

### Added

- Issue #36: Task Editor의 진행률 입력을 0~100%, 1% 단위 Slider로 변경하고 현재 값을 명시적으로 표시한다.
- Task에 여러 줄 Description과 `http://`/`https://` URL을 저장할 수 있으며, 위험한 URL scheme은 클라이언트와 서버에서 거부한다.
- URL이 저장된 Grid 행/Chart 작업은 일반 클릭으로 새 탭에서 링크를 열며 drag/resize/우클릭 동작과 분리한다.
- SQLite migration `0002_task_description_url.sql`을 추가하고 canonical snapshot, 프로젝트 복사, subtree 삭제 응답까지 신규 필드를 보존한다.

### Fixed

- 기존에 저장된 소수 진행률은 다른 필드만 편집할 때 저장을 막지 않도록 호환성을 유지하고, 사용자가 Slider로 변경하는 값부터 1% 정수 단위를 적용한다.
- 프로젝트 복사 시 Description/URL을 원본 복사 transaction 안에서 함께 저장하여 all-or-nothing 계약을 유지한다.

## [0.10.0] - 2026-09-15

### Added

- Issue #34: Task Editor에 현재 작업의 선행/후행 관계를 조회 전용으로 표시한다. 상대 작업명과 externalId, 관계 유형, lag를 함께 보여주며 Editor 기준 revision과 동일한 canonical snapshot만 채택해 stale 관계 혼합을 차단한다. 사용자 기능 추가에 따라 버전을 `0.10.0`으로 갱신한다.


## [0.9.0] - 2026-09-15

### Added

- Issue #35: Gantt Chart 상단에서 기본 일 단위와 주 단위를 즉시 전환할 수 있다. 전환은 동일 SVAR Gantt 인스턴스를 유지하며 일 보기에서만 기존 주말 강조를 표시한다. 사용자 기능 추가에 따라 버전을 `0.9.0`으로 갱신한다.

## [0.8.3] - 2026-09-15

### Fixed

- Issue #37: 프로젝트 직접 진입뿐 아니라 브라우저 history/BFCache 복원에서도 서버의 현재 편집 세션을 다시 확인한다. 재검증 중 작업공간을 inert 처리하고, 만료·잘못된 응답·조회 실패는 fail-closed로 읽기 전용 재진입시켜 stale edit UI를 폐기한다. 정상 edit 재검증은 기존 Gantt 인스턴스를 유지한다.

## [0.8.2] - 2026-09-15

### Fixed

- Issue #40: Task Editor E2E의 스크롤 불변성 검증이 레이아웃 시점마다 달라질 수 있는 전체 scrollable DOM 목록을 비교하지 않도록 변경했다. `window`, 프로젝트 작업공간, SVAR Grid, Chart의 명시적 컨테이너 위치만 비교하고 실제 스크롤에 따른 메뉴 닫힘 검증은 전용 `task-context-menu-scroll.spec.ts`에 유지하여 동일 head 재실행에서도 안정적으로 회귀를 검출한다.

## [0.8.1] - 2026-09-15

### Fixed

- Issue #33: 운영 상단 주요 메뉴에서 `Gantt 데모` 링크를 제거한다. `/gantt-demo` route와 fixture는 SVAR 통합·timezone/hydration E2E 검증 자산으로 유지하고, 헤더 회귀 테스트는 프로젝트 메뉴와 알림 hit-area 및 데모 링크 미노출을 검증한다.
- 저장이 거부된 drag/resize의 canonical 조회가 성공하면 동일 Gantt 인스턴스에 서버 snapshot을 동기화하고, 조회 실패 시에만 강제 reset하여 검증되지 않은 로컬 변경을 폐기한다. 관련 비동기 E2E는 실제 스크롤 상태와 canonical 일정 복구를 기다려 검증한다.


## [0.8.0] - 2026-09-15

### Added

- Issue #27: 기존 프로젝트의 저장 일정·계층·의존관계·휴일을 독립 프로젝트로 원자 복사하고 새 ID·편집 비밀번호를 발급한다. 목록과 상세 작업공간에서 복사 대화상자에 진입할 수 있으며 선택적으로 진척률을 초기화한다.
- Issue #8: production 내부망 HTTP opt-in, 외부 URL 기반 쿠키 정책, Nginx HTTP 예제 및 production HTTP/HTTPS 브라우저·영속성 CI.
- Issue #31: Grid·Chart 작업 우클릭 메뉴에 보호된 작업 삭제를 추가하고, 자손이 있으면 범위를 확인한 뒤 서버가 저장 계층을 재계산하여 하나의 transaction으로 subtree를 삭제한다. 사용자 기능/API 확장에 따라 버전을 `0.7.0`으로 갱신한다.
- PR #23 후속: 작은 화면의 알림 아이콘·상단 navigation 겹침과 인증 오류 진단 코드 누락을 보완하고 관련 UX 계약·회귀 검증을 정리한다. 원격 결과는 후속 PR에 기록한다.
- 공간을 차지하지 않는 5초 Toast와 최대 50건 오류 알림함·미확인 표시·안전한 내용 복사 (#18).
- 목록과 상세 화면의 공용 프로젝트 링크 복사 및 clipboard 거부/미지원 시 수동 복사 (#21). APP_BASE_URL/publicId 기반 직접 접근과 기존 권한을 유지한다.
- Grid 행/Chart 막대 우클릭 및 키보드로 여는 작업 정보 편집기 (#4). 명시적 PATCH 저장, 근무일 기간, 권한/요약 작업 읽기 전용, 실패 시 초안 보존과 Revision 충돌 재검토를 제공한다. 사용법과 검증 범위는 [Task Editor](docs/TASK_EDITOR.md)를 참조한다.

### Fixed

- 모달 top layer 안에서 안내를 확인할 수 있도록 dialog 내 live region을 제공하고, 전역 status 선택자로 발생하던 W05 E2E strict mode 오류를 수정했다. 관련 [UX 계약·CI 실패 분석·보충 테스트 계획](docs/PROJECT_UX.md)을 참조한다.
- 작업 저장 중 Gantt 재마운트를 제거하고 서버 확정 snapshot을 같은 인스턴스에 반영하도록 개선 (#3). 기존 화면 상태 보존 및 중복 mutation 차단 회귀 검증은 해당 PR 결과로 추적.

### Repository layout

- Vitest/Playwright 설정을 `tests/config/`로 이동하고 명시적 config 선택과 root/외부 cwd 테스트 발견 검증을 추가했다 (#13).
- 배포 파일을 `deploy/`로 이동하고 Compose 프로젝트명 명시, CI/Dependabot 참조와 격리 Compose 재생성·영속성 검증을 추가했다 (#12).

### Changed

- annotated `v*` tag ref를 지정한 수동 실행에서도 기존 Semantic Release 검증과 GHCR digest smoke를 동일하게 수행할 수 있도록 release workflow 실행 경로를 보완했다.
- 프로젝트명 하단의 Revision/시간대/휴일/작업/연결·펼침 설정을 제거하고 설정 기능을 헤더 버튼의 별도 창으로 이동했다 (#9).
- 목록의 삭제 버튼을 항상 표시하되 기존 세션과 무관하게 새로 입력한 비밀번호 확인 후 보호 DELETE/If-Match를 호출한다 (#10).
- Grid 행 +의 첫 하위 추가 시 확인 팝업 없이 기존 명시적 요약 전환 옵션을 전송한다 (#11). 마일스톤/계층·집계 검증은 유지한다.
- Grid Header 우클릭 표시 열 선택으로 전환하고 외부 ID를 기본 숨김 처리. 별도 외부 ID 표시/숨기기 버튼 제거.
- Grid/Chart 상단의 ‘작업 추가 또는 삭제’ 패널과 전용 UI 상태 제거. Native Grid `+`와 서버 Task 삭제 API는 유지.
- 새 작업 생성 시 이름·시작일·기간 입력을 제거하고 `새 작업`·오늘·1일 자동 적용(Milestone은 0일 유지). 과거 Summary 전환 확인은 #11로 대체한다.
- 과거 로컬 검증 보류 기록은 `docs/PENDING_TESTS.md`에 보존한다. 이번 다섯 이슈는 사용자 승인에 따라 GitHub Actions로 검증하며, 최종 head의 실제 결과는 PR #23에서 추적한다.

## [0.6.0] - 2026-09-12

### Added

- 편집 권한을 확인하는 Project 삭제와 전체 목록의 표 형태 UI
- SVAR Grid Header/행 `+` 기반 최상위·하위 작업 추가와 명시적 상위 Summary 전환
- 하위 일정 변경에 따른 조상 Summary 일정·진척 집계
- 외부 ID 표시 선택, 오늘/1일 기본값, 주말 음영, 사용자 locale 날짜 표시

### Changed

- 프로젝트 설정을 접고 프로젝트·Grid·Chart Header를 유지하는 내부 세로 스크롤 작업공간

## [0.5.0] - 2026-09-12

### Added

- D02 승인에 따른 전체 Project 목록 API와 홈 목록 화면; 생성 후 복귀·새로고침 시 저장 목록 표시
- 목록은 공개 summary만 반환하고 기존 프로젝트별 편집 인증 유지

### Changed

- 현재 비공개 플랜에서 main/tag 보호 규칙 미강제 위험을 수용하고 GHCR 자동화를 진행하도록 D05 확정
- 최초 원격 push에서 확인한 PAT `workflow` scope 누락을 배포 선행 조건으로 문서화
- PAT 권한 보완 후 실제 main/`v0.4.0` Actions·private GHCR 게시·digest 실행 검증 완료 기록 추가

## [0.4.0] - 2026-09-12

### Added

- main commit마다 검증을 통과한 GHCR `ci-<full SHA>` 테스트 이미지 게시와 registry digest 재다운로드 검증
- 게시 이미지의 Project/Task HTTP 저장·권한·재시작 persistence 검증

### Changed

- Commit 테스트 이미지와 Semantic Version release 이미지의 태그 공간 분리
- BuildKit SBOM/provenance를 유지하고 GitHub 서명 attestation은 지원 플랜에서 명시적으로 활성화

## [0.3.1] - 2026-09-12

### Changed

- D04 운영 결정을 GHCR private, 최소 `packages: read`, 필수 CI, 보호된 `v*` tag와 지정 release 권한으로 확정
- Pull Request는 유지하되 필수 승인 review 수를 0으로 설정
- 과거 노출 credential의 재사용을 사용자 수용 잔여 위험으로 기록하고 원격 차단 사유를 인증 미구성으로 변경

## [0.3.0] - 2026-09-12

### Added

- Project 화면의 좌측 계층 Task Grid와 우측 동기 Gantt Chart 작업공간
- 빈 일정, 생성 직후 양쪽 표시, Desktop geometry와 narrow 내부 scroll Browser 회귀 검증

### Changed

- Project route가 viewport 폭·높이를 사용하고 Project 설정과 Task 관리를 접이식으로 표시

### Fixed

- 빈 Project에서 Gantt가 렌더링되지 않던 문제와 좁은 화면에서 Gantt min-content가 document 전체를 확장하던 문제

## [0.2.0] - 2026-09-12

### Added

- Project별 root Task/Milestone 생성·수정·삭제와 실제 SVAR pointer persistence
- GitHub Actions application/E2E/container CI
- Semantic version tag 기반 GHCR image publish, SBOM/provenance와 registry digest smoke
- SQLite migration/readiness 및 non-root persistent container 기반

### Security

- Project edit session, optimistic concurrency와 transaction 내부 authorization 재검증
- Workflow 최소 권한, immutable Action SHA와 base image digest 정책

## [0.1.0] - 2026-09-11

### Added

- Next.js, SQLite migration/repository, SVAR Core와 Project 생성·직접 Readonly 기반
- Project edit password/session lifecycle
- Working Calendar와 Leaf/Milestone Scheduling Engine 기반

- #552 CI #2670: address large Stage-gate projection cost, short-project initial native horizontal wheel capacity, and exact-ID Dashboard Milestone Editor tests; full CI results pending.

## 0.148.0 — Issue #921

- Project Issue 공통 창69rem, 개별 설비/물류 유형 Catalog 설비군의 복수·혼합·동적 전체 선택.
- Task-origin canonical 연결 설비 최초 기본값과 ko/en/vi·권한/서버 검증, forward-only0040 선택 규칙 및 이력 참조 보호.
- 실제 검증·미실행/게시 상태는 [원장](docs/ISSUE_921_FAILURE_ANALYSIS.md)을 따른다.

## 1.0.1 — 2026-11-29 (#927)

- 내부 기술 ID 기본 비노출(UX-13), 업무 공간 밀도/동급 컨트롤 일관성(UX-14)을 영속 정책으로 정리했다.
- 모든 Issue의 UI 해당성 및 UI 작업의 감사/프로파일/승인/실제 테스트 근거를 기존 로컬 admission에서 차단 검산한다. 구조 검사는 Manager의 화면 적합성 검토와 별개다.
- 기존 #717 이름 누락/기본 ID 비노출 회귀와 대표 화면의 computed 관측을 보강하고 20화면 감사/후속 개선 범위를 기록했다. 이번 제품 화면 개편·DB/API 변경은 없다. 실제 게시/로컬 운영 결과는 #927 FINAL을 따른다.
