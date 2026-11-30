# #932 Work Packet

- Issue [#932](https://github.com/planner77/masterGantt/issues/932), #931 후속. 신규 설비 등록과 기존 설비 공유 연결을 구분하고 트리와 상세에서 실제 사용처를 확인한다. 작업 상태 `REUSE_DECISION_REQUIRED / IMPLEMENTATION_BLOCKED`.
- 기준 main `3b4992979758eda5ebf0374c72962ff27bb3cb8c`, branch `local/issue-932`. application 1.1.3, Next 16.4.6, React 19.3.0, SVAR Core 2.7.3, Node 22.14.0, npm 11.10.0. 기준 lock SHA-256 `417ad1526c72f52565a079d3b39e45128eef930ac498be2468383215ab29886f`. 최종 source/fixture 지문은 구현 뒤 고정한다.
- Owner 요청 범위는 분석·설계·구현·검증·문서·main·수동 GHCR 고유 태그/정식 버전/`latest`·수동 종료와 종료 후 로컬 운영 반영·작업 폴더 정리다. 1.2.0은 하위 호환 기능 추가 기준의 후보이며 exact source와 승인 범위를 게시 전 Issue에 확정한다. 1.2.0 Git tag는 착수 조회에서 미발견. 배포 전 호환 백업·복구 digest·격리 smoke를 확보한다.
- HIGH. 실제 연결 mutation, 소유권, Project/catalog revision, 원본 수량과 Task/Issue·일정·KPI·Copy/Template 소비자 영향. Manager/SINGLE, LOCAL_ONLY, `qa_method=OWNER_MANAGED_LOCAL`, 독립 QA N/A. 기존 로컬 체크아웃의 수정·증거는 별도로 보존한다.

## 재사용 검토

- `EXTEND` 제안. Issue §2–5의 현재 구현·승인 범위에 따라 `buildMasterTree`, `equipmentPaths`, `masterNodeScope`, `ProjectMasterManagement`, `ProjectLogisticsManagement`의 기존 생성 editor·placement, `WorkspaceDialog`, `logisticsMatchesQuery`, ko/en/vi 카탈로그를 재사용한다. `EquipmentDto.workAreaLinks`가 사용처의 원본이다. 기존 Project context metadata로 연결을 확인한다. DB 저장 구조와 새 endpoint는 현재 필요 근거가 없다.
- AC04와 기존 API 보호가 충돌한다. 현재 `updateEquipment`는 기존 Target 또는 직접 Task가 참조하는 설비의 WorkArea 관계 집합이 바뀌면 추가·해제를 모두 409 `EQUIPMENT_WORK_AREA_IN_USE`로 거부한다. 같은 transaction에서 일반 필드와 revision도 롤백한다. [원장](../../ISSUE_932_FAILURE_ANALYSIS.md), [API](../../API.md#issue-725--target-없는-공정workarea-직접-문맥).
- AC04의 해제 성공을 Task 참조 설비까지 적용하려면 본문에서 보존을 전제한 서버 동작, 기존 API 계약과 테스트를 바꿔야 한다. 기존 409 보호를 수용 기준에 명시하여 유지할지, 기존 Target 보호를 유지하면서 Task 참조의 추가·해제를 허용할지 Owner 결정이 필요하다.
- 결정에 따라 수정 가능한 경로는 logistics의 트리/화면/스타일과 필요한 helper, ko/en/vi, #762 브라우저·UI 정책, 사용자/개발 문서다. 서버 동작 변경을 승인하면 기존 서비스·HTTP/SQLite 테스트·API 계약까지 확장한다. 영속 모델, 신규 API, Gantt 엔진, 교환 포맷과 운영 설정은 별도 영향 평가 대상이다.

## 화면과 저장 설계

- 설비 유형 메뉴의 두 동작을 동일한 이름으로 각각 안내한다. 신규 등록은 기존 editor에서 타입·대상 구역을 seed로 받는다. 공유 연결은 활성 공정의 실제 편집 가능 구역에서 같은 유형을 선택했을 때 연다. 기존 ⋯, 오른쪽 클릭, Shift+F10, touch와 dialog 복귀 포커스를 사용한다.
- 기존 dialog 상단에 대상 공정·구역·유형을 보여준다. 검색과 단일 선택 목록에서 현재 locale 이름과 원본 이름, 모델, 주 관리 공정, 사용처를 확인한다. 동명 구분에 필요한 업무 코드만 사용하고 ID는 검색·명시적 조회에서 지원한다. 이미 연결, 후보 없음, 검색 결과 없음, 조회 오류와 권한 상실을 구분한다. 하단에서 선택과 대상 확인 후 사용처 링크만 저장한다. 현재 Project/catalog revision과 활성·타입·구역·중복을 확인하고 pending 중에는 폼을 잠근다.
- 직접 링크의 `(processId, workAreaId)`를 유효한 실제 경로와 매칭한다. 고유 공정이 두 개 이상일 때 모든 해당 실경로에서 짧은 링크 아이콘과 접근성 설명을 표시한다. 같은 공정의 여러 구역은 구역 수로 표현한다. owner가 확인된 legacy 링크는 사용처로 보존하며 다른 공정에 렌더된 alias와 가상 경로는 추가 집계에서 제외한다. 조회를 확인할 수 없는 동안 확정 수치를 보류한다.
- 상세는 원본 이름·수량과 주 관리 공정, 현재 탐색 위치, 실제 사용처를 구분한다. 사용처 버튼은 기존 선택·확장·검색 해제·스크롤을 사용해 동일 원본의 목표 경로를 드러낸다. 관계 해제 후 남은 경로나 기존 미지정 경로로 이동한다. 원본 삭제의 기존 확인과 guard는 별도다. 34/44px 트리 행과 44px dialog 제어를 유지하며 기존 배경·테두리·강조색과 글꼴을 재사용한다. 새 메뉴 아이콘은 기존 제품 아이콘과 같은 크기로 사용한다.
- Gantt 화면은 변경 대상이 아니다. [SVAR 공식 컨텍스트 메뉴](https://docs.svar.dev/react/gantt/guides/ui-layout/context-menu/)에서 대상별 항목 제어를 확인했고 기준정보의 앱 소유 메뉴에서 적용한다. Willow 공식 데모 URL을 확인했고 데모의 브라우저 조작은 미실행이다.

## 검증 계획 및 착수 근거

- TEST_LIFECYCLE_REVIEW `EXTEND / KEEP_UNIQUE`. AC01–04와 AC06은 #762 spec의 #931 실제 HTTP/SQLite 합성 흐름과 geometry를 확장한다. 단일 설비와 Fleet, 같은 공정과 교차 공정, 가상/legacy, 동명·검색·재탐색·원본 편집·stale·pending·실패·해제·삭제를 검증한다. 사용처 정확성과 원본 1회 집계를 각 시나리오에서 비교한다. UX-13/14는 ko/en/vi × 390/768/1024/1440/1920 × fine/coarse, 키보드·touch·focus/Escape·document overflow를 실제 측정한다. 실제 장치·native125%·AT·Owner UAT는 현재 미실행이다.
- AC05는 #725/#762/#917/#931의 HTTP/SQLite FK·권한·rollback·Copy/Template/Export 및 Task/Issue 선택, 설비 View·대시보드/KPI 회귀를 재사용한다. `scripts/prepr-core.mjs` 현재 매핑과 필요한 명시 include를 dry-run에서 대조한다. 인접 소비자에 대한 제외는 현재 지정하지 않았다.
- 기준 SHA에서 직접 `npm test -- tests/server/process-catalog/process-context-service.test.ts tests/server/process-catalog/project-work-areas.test.ts tests/server/templates/logistics-template-graph.test.ts` 실행. 3파일·60 PASS, exit 0. AC의 신규 기능 검증은 미실행이다.
- AC07 문서 계획은 DESIGN/PROJECT_UX/UI_UX_GUIDELINES, LOGISTICS_DOMAIN_DESIGN/LOGISTICS_IMPLEMENTATION_GUIDELINES, TARGET_RESOURCE_USER_GUIDE와 #720 도움말·i18n, 요구/API/DB/실패 원장/회귀 인덱스다. 변경 여부와 N/A 근거는 확정 계약으로 대조한다.
- AC08 최종 clean exact source의 fast/targeted/docker/admit, UI_POLICY_RESULT와 회귀 원장 검산 뒤 최신 main과 live GitHub 설정을 재조회한다. 착수 조회에서 Actions 비활성, active main 규칙 `deletion`/`non_fast_forward`, bypass 없음, classic protection 미설정, 인증 actor의 push 권한을 확인했다. GHCR `latest` 착수 digest는 `sha256:5be0b1689bc3c6ccae60aaed117fc743d15767da72cc313f29ddffacf5f8f05c`다. Push·GHCR·배포·종료는 미실행이다.
- Issue 공식 기록은 Manager가 작성한다. AC04 보호 범위 결정 후 같은 Issue와 branch에서 계속 검증한다.

## DECISION · Task 참조 계약

Owner가 선택지 2를 승인했다. REUSE_DECISION은 EXTEND다. 기존 updateEquipment PATCH/transaction에서 관계 변경 보호를 legacy Target membership에 적용하고 Task 직접 참조는 그대로 보존한다. 기존 설비 영구 삭제 규칙도 유지한다. SQLite schema와 migration, endpoint·교환 포맷·외부 DTO·일정 해석은 기존 구조를 사용한다. 사용처 이동은 공유 원본의 정확한 경로를 선택하며 삭제와 별개다.

1.2.0은 기존 모델·API에 하위 호환 기능을 추가하므로 minor로 정했다. 정식 태그와 latest의 목표 digest는 최종 source 검증 후 공개한다.

## 문서 및 실행 범위

- DESIGN, PROJECT_UX, UI_UX_GUIDELINES, LOGISTICS_DOMAIN_DESIGN, LOGISTICS_IMPLEMENTATION_GUIDELINES, TARGET_RESOURCE_USER_GUIDE, REQUIREMENTS, API, TEST_PLAN, CHANGELOG 및 공정·설비 화면의 contextual 도움말과 ko/en/vi를 갱신했다. DB_SCHEMA와 교환 명세의 필드/스키마는 N/A이며 기존 0043까지의 SQLite 호환성을 확인한다. AGENTS 및 배포/검증 규칙 자체는 변경 대상이 아니다.
- 원격 main과 실제 GHCR digest가 고정되면 AC·소스 SHA·증거를 Issue에 남긴다. 요청 순서에 맞춰 GHCR release·운영 사전 검증 후 수동 종료하고 로컬 운영 image를 전환한다. 운영 전 계약대로 온라인 백업과 호환성을 확인한다. 운영 volume·백업 및 #932와 무관한 작업 트리의 로컬 변경은 작업 폴더 정리 범위 밖이다.
