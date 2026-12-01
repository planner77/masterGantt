## Issue #925 — 폐기 요청과 현행 계약 (2026-11-28)

설비 systems 및 시스템 children route/handler/service/repository를 제거했으며 요청은404/지원 method 없음으로 거부한다. Logistics create/update의 layer/controlSystems/coordinatedSystemIds/coordinatedSystemCodes 입력은400 INVALID_REQUEST로 명시 거부한다. WBS spec·물류 KPI·Milestone 조회에서 systemView는 허용하지 않는다. 구 저장값 변환은 UI 경계만 수행한다. ProjectLogisticsDto의 관계 systemLinks는 제거했지만 Task mutation의 systemLinks 및 taskSystemLinks/directSystemLinks/inheritedSystemLinks는 유지한다. Origin/session/If-Match·foreign/stale/atomicity는 그대로다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #885 — Description 형식 선택형 API (2026-11-07)

Project Issue POST/PATCH 및 Task 생성/수정 명령은 선택형 `descriptionFormat: "plain" | "markdown"`을 추가한다. 응답 DTO는 해당 형식과 원문 `description`을 함께 제공하며, 기존 형식 미포함 생성은 `plain`, 변경 없는 구 Issue PATCH는 기존 저장 형식을 보존한다. 서버에서 Markdown GFM AST HTML/이미지/MDX·비 HTTP(S) 링크를 거부하며 Issue 4,000, Task 10,000 Unicode 문자 제한을 적용한다. 기존 Origin/strong If-Match/credential·session·revision CAS·project binding과 결과 shape는 불변. JSON v1.1/Excel 내보내기에서 Markdown 형식이 존재하면 `EXPORT_UNSUPPORTED`를 반환하여 무손실을 지킨다. 새 포맷 추가는 후속 설계.

Summary Description도 `description`과 `descriptionFormat`을 함께 수정할 수 있다. 이는 파생 일정 수정이 아니며 Summary의 실제 일정·진척·Baseline 직접 쓰기는 계속 거절한다. `descriptionFormat`만 있는 PATCH는 본문 동반 검증에서 거절하고, 형식을 생략하면서 본문을 변경하지 않은 기존 Task/Summary PATCH는 저장된 Markdown 형식을 보존한다.

---

## Issue #881 — Project workspace tabs (2026-11-07)

`GET /api/projects/:publicId`은 기존 Project read gate를 통과한 뒤 canonical `data.project.workspaceTabs={issue:boolean,dashboard:boolean,master:boolean}`을 제공한다. `PATCH /api/projects/:publicId`는 정확히 세 boolean key를 갖는 `workspaceTabs` 수정만을 기존 metadata patch로 수용한다. unknown/partial/nonboolean은 400, 무효 edit session 401, Origin mismatch 403, stale strong If-Match 412. 동일 Project/session + revision CAS transaction이 필요하며 응답은 최신 snapshot과 `operation.changedFields`의 `workspaceTabs`를 포함한다. OFF는 API 접근 차단/데이터 제거가 아니다.

---

## Issue #880 — 일정 View source GET

`GET /api/projects/{publicId}/schedule-view-source`는 일정 Resource/설비의 표시 전용 자료를 반환한다. Body/query 없음; canonical Project UUID와 기존 public/private Project read gate를 적용한다. private는 현재 same-project edit session이 필요하고 public anonymous read는 유지한다. 신규 관리자 catalog 접근 권한이나 Project edit session을 만들지 않는다.

응답은 `{ data: { schema: "schedule-view-source/1", projectPublicId, projectRevision, catalogRevision, logisticsTypeCatalogRevision, assignments, resources, groups, equipment, equipmentTypes, taskEquipment } }`이다. 같은 deferred SQLite 읽기 transaction에서 Project 접근·revision 및 source를 읽는다.

- `assignments`: 해당 Project의 원본 Assignment ID/Task ID/개인 또는 Group target. Summary 직접 참조는 원본에 남으며 자손 개인 배정으로 전파하지 않는다.
- `resources`: 실제 Project Assignment에 참조된 개인의 id/name/active만 제공한다. 참여등록·설비 Owner·그룹 소속만으로 개인 Assignment나 공수를 만들지 않는다.
- `groups`: 직접 배정 Group과 실제 배정 개인이 속한 Group의 id/name/active/translations·memberResourceIds. memberResourceIds는 반환 resources와의 교집합이며 관련 없는 전역 개인 이름/ID를 공개하지 않는다.
- `equipment`: Project의 실제 등록 원본 id/name/active/equipmentType/model/managementUnit/quantity/translations, 작업0 설비 포함. Fleet 수량에 따라 원본을 분할하지 않는다.
- `equipmentTypes`: 사용 설비 유형의 code/name/active/translations. 모델명은 표시 문자열이고 원본 ID가 아니다.
- `taskEquipment`: 같은 Project Task별 기존 직접/self·조상 Summary/subtree·archive 호환 resolver의 equipment 유효 ID와 직접/상속/compatibility provenance. Owner/공정/구역/controls로 Task 연결을 역추정하지 않는다. System 관계는 이 source에서 비운다.

응답은 `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`를 적용한다. 잘못된/없는 Project404, private 미인증401 PROJECT_LOCKED, 불일치 source409 SCHEDULE_VIEW_SOURCE_INVALID 또는 LOGISTICS_SOURCE_INVALID, 조회 source 한도422 SCHEDULE_VIEW_SOURCE_LIMIT_EXCEEDED, 예상하지 못한 서버 오류500이다. GET은 If-Match mutation을 수행하지 않으며 Project revision/Task/Assignment/설비/DB 쓰기0이다. Assignment8,000개·catalogMembership16,000개·UTF-8 직렬화 응답2,097,152byte 및 기존 logistics loader 한도·오류를 유지하고 불완전 참조를 조용히 정상 자료로 누락하지 않는다.

클라이언트는 projectPublicId/projectRevision을 현재 canonical snapshot과 비교하고 요청 generation·abort로 역전을 차단한다. 최신 catalog 이름/소속 변경은 재조회 시 반영한다. 표시 key는 저장 ID가 아니며 원본 Task Editor/Export는 기존 canonical 계약이다. [Work Packet](exec-plans/active/ISSUE_880.md)과 [실행·실패 원장](ISSUE_880_FAILURE_ANALYSIS.md)의 실제 검증 상태를 따른다.

## Issue #866 Phase B — 수동 번역 DTO/API 호환 (2026-11-05)

- 기존 Project Master, Logistics Type, Process Catalog, Project Logistics, Project WorkArea, Resource Group API의 원래 `name`/ID/code/enum 필드는 하위호환 불변. 선택적 `translations: { ko?: string; en?: string; vi?: string }`만 DTO/요청에 추가.
- POST/PATCH의 translations 생략=보존, 빈 개체={} 전체 삭제, 개별 공백=그 언어 해제. 한 언어 최대 200 codepoint, NFC/trim/제어문자·잘못된 locale 거부. UI 읽기는 해당 언어 번역값 또는 원본 name(다른 언어 fallback 금지).
- 글로벌 기준정보는 기존 관리자 권한·session, 프로젝트 소유 데이터는 기존 Project edit session·Origin/If-Match revision으로 처리; 별도의 무인증 translation API나 자동 번역 API 없음. 수정·선택은 ID/code를 사용한다. 손실 있는 Schedule JSON/Excel은 409 DISPLAY_NAME_TRANSLATIONS_EXPORT_UNSUPPORTED 등으로 명시 거부.
- 전체 전역/프로젝트 실제 HTTP 권한·경합 및 Old Consumer 호환은 새 PR CI와 운영 안전 검증이 필요. 상세 [Phase B](I18N_PHASE_B.md).

## Issue #865 — LLM 내부 호출 계약, 공개 API 추가 없음 (2026-11-04)

`src/server/llm/index.ts`의 서버 전용 `invokeLLM({ providerId?, modelId?, messages, ...boundedOptions })`는 runtime에서 미리 등록한 provider+model 쌍만 허용하며, 설정 오류/미등록 대상·SSRF/timeout/auth/rate/upstream 실패를 타입화한다. API 호출자의 임의 URL/token 또는 모델 자동 fallback은 허용하지 않는다. 이번 이슈에서 `/api/llm` 등 공개 일반 목적 endpoint를 추가하지 않는다. 승인된 내부 소비 기능이 사용자 명시 요청 및 Project 권한/전송 범위 검증을 수행하는 것은 별도 Issue. [LLM 설정](LLM_CONFIGURATION.md).

## Issue #809 — WBS report의 opt-in Resource 분석

기존 `POST /api/projects/{publicId}/resource-dashboard/views`에 report 전용 `analysis`를 추가한다. 생략하면 기존 응답과 계산 경계를 유지한다. 새 route·mutation·DB는 없고 public/private read grant·exact Origin·JSON/body 제한·no-store·Resource wire v2와 명시 v1 호환 경계를 유지한다.

```json
{
  "spec": {"version":"wbs-view:v1","contextSourceVersion":"explicit-task-context:v1","root":"resource","levels":[]},
  "filters": {"from":"2026-10-01","to":"2026-10-31","asOfDate":"2026-10-26"},
  "analysis": {"fetchGeneration":1,"query":{"pivot":["resource","milestone"],"granularity":"week","unit":"M/D"}}
}
```

`analysis.query`는 선택적 `conditions`, `pivot`, `granularity`, `unit`만 허용한다. 조건 축은 `resource/group/role/developerGrade/milestone/process/workArea/equipment/system`; 축별 문자열 또는 null의 배열(같은 축 OR, 다른 축 AND)이다. ID 배열은 필드당200·전체400개, 문자열 길이1~100, 중복은 정규화한다. pivot은 중복 없는 최대2축, granularity는 week/month, unit은 M/D 또는 M/M이다. fetchGeneration은1 이상의 safe integer다. 알 수 없는 키·축·단위·잘못된 배열/세대·details/scope에서 analysis 입력은400 `INVALID_REQUEST`, 없는/foreign 선택은400 `INVALID_SELECTION`이다.

report의 optional `analysis: ResourceAnalysisResult`는 동일 read transaction의 원장·현재 projection Task/Assignment·task identity와 개인 조건 전 T0 진단을 사용한다. sourceContext/snapshot/projectRevision·정규 base filters·fetchGeneration·query/pivot/unit/granularity를 scopeKey에 결속하며 기존 WBS snapshot을 legacy Resource snapshot으로 바꾸지 않는다. raw Task/Assignment·total/cells·taskSources·Plan·diagnostics·participation/fullMilestones 및 중첩 비가산 metadata는 #808 typed 계약을 따른다. 공개v2는 기존 실물 변환/폐기 필드 제거를 적용한다.

R2 모델의 작업량·Plan 예산과 기존 전체 응답 UTF-8 2MiB 예산을 함께 적용한다. 초과는422 `REPORT_LIMIT_EXCEEDED`, source 불일치는409 `REPORT_STALE`, private read 미인증401·Origin403은 기존 경계다. 오류를 빈 성공으로 바꾸지 않는다. 분석의 단위/조건 변경은 source snapshot과 별개로 scopeKey·fetch generation에서 확인하고 낡은 응답의 원본 명령을 실행하지 않는다. 기존 mutation의 If-Match/412는 변경하지 않는다. [Work Packet](exec-plans/active/ISSUE_809.md)·[지표 의미](RESOURCE_KPI_DASHBOARD.md)를 따른다.

## Issue #479 PR #794 — canonical route ID/내부 Snapshot 계약 교정

URL에 일부 percent-encoded canonical UUID가 들어와도 `/api/projects/{publicId}` 및 모든 하위 API는 **디코딩 후** 같은 Project를 authorize한다. malformed/이중 인코딩으로 canonical ID가 아니면404, private 미인증이면401 `PROJECT_LOCKED`다. HTTP direct GET은 `ProjectService.getAuthorizedReadonlySnapshot`을 호출하고 service도 visibility-aware 검증한다. `getReadonlySnapshot`은 **internal trusted reader 전용**이며 외부 GET/SSR에서 직접 사용하지 않는다. JSON·Excel·SVG의 scoped Export 및 Import commit·Task Assignment post-mutation과 같은 내부 최종 Snapshot 생성은 gateway 통과 후 이 trusted method를 사용하므로 올바르게 잠금 해제된 private 프로젝트에서도 작동한다. [#479 F-001 기록](ISSUE_479_FAILURE_ANALYSIS.md).

## Issue #479 — Project visibility API contract

- `POST /api/projects`: `visibility:"public"|"private"`, optional for legacy callers with default public. Explicit unknown/null rejected400. Newly rendered creation forms transmit visibility.
- `GET /api/projects`: public listing retains existing fields and adds visibility, including private names.
- `GET /api/projects/{publicId}`: public anonymous readonly snapshot; private requires matching valid Project edit Cookie. Missing/malformed/foreign/expired/revoked/rotated session rejected401 `PROJECT_LOCKED` (no sensitive snapshot or internal credential).
- Project-scoped GET/read-only POST/Export under `/api/projects/{publicId}/*` uses same middleware read grant independent of SVAR UI readonly state. `/edit-sessions[/current]` retain their own session API behavior.
- `PATCH /api/projects/{publicId}`: strictly validated visibility field, existing session + exact Origin + strong If-Match, atomic revision+1. 401/403/412/network failure does not replay stale draft.
- Copy retains source private/public visibility, but uses newly supplied password and new session. Template instantiate accepts visibility independently of its template, default public. No separate readonly password/session added.

[DB](DB_SCHEMA.md), [Security](SECURITY.md), [Work Packet](exec-plans/active/ISSUE_479.md).

## Issue #792 — 레거시 Summary 직접 관계 적용 범위 한정 편집

`/api/projects/{publicId}/tasks/{taskId}/legacy-binding-sources` (동일 Project Task; SQLite Node runtime; private/no-store + nosniff):

| Method | 요청 | 반환 / 불변 |
| --- | --- | --- |
| GET | Project + Task UUID, optional edit session | `{data:{projectRevision,taskId,permission:"readonly"\|"edit",sourceBindings:[{sourceId,sourceTaskId,scope,selection,memberCount,sourceFingerprint,canEditScope}]}}`. **정확 Task 직접 보존원본**만 조회, 상속은 편집 대상 제외, 200/404/409/422. ETag strong revision |
| POST | Origin + valid edit session + `If-Match:"<revision>"` + JSON `{sourceId,scope:"self"\|"subtree",sourceFingerprint}` | 읽기 전용 미리보기: `{data:{projectRevision,taskId,sourceId,beforeScope,afterScope,selection,memberCount,affectedTaskIds,before,after,impactToken}}`; 원본 row/Project revision 증가0 |
| PATCH | POST와 동일 보호 + JSON `{sourceId,scope,sourceFingerprint,confirmImpact:true,impactToken}` | 원본 `scope` 한 행만 in-place 수정, postcheck 뒤 Project revision +1, 동일 영향 요약/ETag. Preview 없는 token, old source/old revision, 불명확 참조는 거절. 서명·토큰은 UX 영수증이지 외부 authorization secret 아님 |

저장에서 위 경계의 요청 body 외 필드·query는 거부한다. invalid Origin403, missing/revoked/cross-project session401, missing If-Match428, outdated project412, stale fingerprint/impact409, invalid patch/비Summary422, foreign source/Task404; body limit·UTF-8·Content-Type은 공용 bounded JSON 규칙이다. DB snapshot integrity·row budget 실패는 정상0개로 처리하지 않는다. raw `whole/subset`, selected member/coverage, 원본 source ID, archived 공정/WorkArea 문맥은 **이 API에서 변경하지 않는다**. 신규 Target/editor로의 복귀가 아니라 #785 410 유지 상태의 명시적 좁은 수정 통로이다.

실제 외부 소비자/운영 DB/오프호스트 복원·다른 레거시 필드 편집은 승인된 상태가 아니다. [실행 설계](exec-plans/active/ISSUE_792.md), [운영 절차](TARGET_RESOURCE_OPERATIONS.md).

## Issue #785 — 실물 공개 계약 v2와 구형 경로 퇴역

### 버전과 소비자 수명

Resource dashboard·Plan/detail/drill 및 WBS view read의 기본 응답은 `X-MasterGantt-Resource-Version: 2`다. 명시 요청 헤더 `X-MasterGantt-Resource-Version: 1`만 기존 bounded 읽기 의미를 유지하며 `Deprecation: true`를 반환한다. 잘못된 버전은400이다. UI는 v2를 사용하고 v1은 지원 consumer/audit 전용이다. 외부 소비자 사용량·종료일은 아직 확인하지 않았으므로 소비자0 또는 v1 영구 지원을 주장하지 않는다. 파괴적 종료는 Owner 승인·소비자 조사 후 별도다.

v2는 `resource-dashboard/2`·`wbs-view-report/2`·`logistics-kpi/2` schema와 `physicalSources`/`instanceMembers` 등 실물 출처를 사용한다. 폐기 엔터티 ID·카탈로그·진단을 제거하고 canonical Task/Assignment/Equipment/System ID·scope/selection/coverage·opaque 관계 참조와 기존 snapshot identity를 보존한다. 같은 wire를 내부 renderer로 읽는 adapter는 표시용이며 원본 작성 권한이 아니다.

새 `equipmentIds`/`systemIds` 및 실물 type 조건은 직접+보존 연결의 유효 실물 합집합을 조회한다. 기존 member-only/direct-only 조건과 의미가 다르다. 공정/WorkArea의 신규 선택은 WBS 명시 문맥을 사용한다. 기본v2의 legacy `projectionOrder`는410으로 종료하고 다관점은 canonical WBS views를 사용한다. 기본v2의 `targetIds/targetScopes/memberEquipmentIds/memberSystemIds/directEquipmentIds/directSystemIds/projectProcessIds/processOccurrenceIds/processTypeIds/workAreaIds/targetPath` 등 구형 Resource 선택은 `410 RESOURCE_SELECTION_RETIRED`다. WBS 자체 spec/path의 명시 공정/WorkArea는 유효하며 Resource legacy filter와 혼용하지 않는다. 기존 T0/A/R·full Gate·정확 상세·Capacity/예산·private no-store 보안은 유지한다.

`GET .../logistics/kpi?source=integrated`도 기본v2이며 집계 출처는 `physical-connections:v2`다. configuration의 폐기 엔터티와 해당 진단/Task 원본ID는 공개하지 않는다. Resource/Group Assignment의 일반 `targetId/targetName`은 별개 식별 계약이므로 보존한다.

### 전용 경로 종료

| 경로 | method | 결과 |
| --- | --- | --- |
| `/api/projects/{publicId}/logistics/targets` | GET/POST | 410 |
| `/api/projects/{publicId}/logistics/targets/{targetId}` | GET/PATCH/DELETE | 410 |
| `/api/projects/{publicId}/logistics/targets/{targetId}/usage` | GET | 410 |
| `/api/projects/{publicId}/logistics/targets/{targetId}/impact` | POST | 410 |
| `/api/projects/{publicId}/tasks/{taskId}/target-bindings` | GET/PUT | 410 |

오류 코드는 `LOGISTICS_API_RETIRED`이며 실제 데이터/revision 변경0·body writer 호출0이다. Project 존재 검증을 유지하고 mutation method는 기존 exact Origin·edit session·strong If-Match를 먼저 검사한다. 따라서 미인증401/잘못된 Origin403/If-Match 누락428·낡은 revision412는 기존 방어 결과다. 내부 legacy 서비스가 남아 있어도 공개 작성 경로가 아니다.

### Task 물류 연결과 실물 영향

`GET /api/projects/{publicId}/tasks/{taskId}/logistics-links`는 기존 직접/상속 Equipment/System 컬렉션과 함께 같은 read transaction의 `projectRevision`, 실물별 읽기 전용 `compatibilityLinks`를 반환한다. 각 출처는 `{sourceId,kind,entityId,code,name,active,sourceTaskId,sourceTaskName,scope,inherited,selection,coverage,coverageMode,readonly:true,context?}`다. `sourceId`는 불투명 관계 참조이며 폐기 엔터티의 이름/ID를 전달하지 않는다. 유효 ID는 직접+보존 관계 합집합이고 편집 가능한 직접 row와 구분한다. optional context는 실제 출처의 scope·공정{id,name}·occurrenceId·WorkArea{id,name}이며 Task의 직접 W2 공정/구역을 자동 채우지 않는다. coverage는 수량이며 퍼센트100 한도가 아니다. 직접 PUT은 기존 원본을 수정하고 compatibility source를 자동 변환하지 않는다. 레거시 출처 자체 편집은 현재 지원되지 않는다.

`GET /api/projects/{publicId}/logistics/equipment/{equipmentId}/usage` 및 `.../systems/{systemId}/usage`는 `{projectRevision,kind,entityId,relatedTasks:[{taskId,type}],directTaskCount,compatibilityTaskCount}`를 반환한다. 건수는 출처별 고유 Task이며 두 종류는 겹칠 수 있어 합산하지 않는다. 실제 subset/self/subtree의 실물 참조를 사용하고 Target 전용 API를 재조회하지 않는다. Task5,000·원본 행/상속 경로/출처 확장 각각50,000·응답2MiB 한도를 적용하며 초과는 비절삭422 `LOGISTICS_SOURCE_LIMIT_EXCEEDED`다. 잘못된 archive FK/교차 Project·해석 누락은409 `LOGISTICS_SOURCE_INVALID`로 명시 거부하며 빈 연결로 치환하지 않는다.

### 교환 경계

Template 공개 목록/상세의 `targetCount`, instantiate `counts.targets`는 제거한다. private snapshot v2~v5 archive graph와 Copy의 지원 원본 remap·rollback은 유지한다. JSON1.1 표현 범위는 불변이다. Resource Excel도 기본v2이며 구형 descriptor는410 `LOGISTICS_SELECTION_RETIRED`, 명시 header1은 deprecated audit 읽기다. 실물 시트·근거는 [Excel 계약](EXCEL_EXPORT.md), 원본 보존/단계별 미완료는 [#785 Work Packet](exec-plans/active/ISSUE_785.md)을 따른다. 아래 기존 Target API/DTO 설명은 명시v1·내부 archive/감사 이력이며 신규 공개 계약이 아니다.

## Issue #762 — Project 직접 WorkArea CRUD

기존 Project 공정 CRUD와 `GET /api/projects/{publicId}/logistics/process-context`를 재사용한다. 신규 공정/직접 구역은 BU/Product/Site 미지정이어도 등록할 수 있다. GET 응답의 `data.projectWorkAreas`는 `{id,processId,occurrenceId,source,editable,code,name,active,sortOrder,usageCount}` 목록이다. direct는 source=project/occurrenceId=null, legacy는 source=legacy/원본 occurrenceId이며 명시 mapping별 같은 WorkArea UUID가 복수 processId에 나타날 수 있다. optional `diagnostics`는 shared(여러 Project/공정 mapping 참조), inactive(관련 원본 비활성), classification_mismatch(현재 Project 분류 밖)를 제공한다. 진단은 원본을 삭제·자동 전환하거나 새 owner로 간주하는 근거가 아니다. 기존 types/standards/occurrences/workAreas/mappings 응답은 유지한다. 직접 owner는 processId로 해석하고 이름/null occurrence를 조인 key로 사용하지 않는다.

| Method / 경로 | 입력·결과 |
| --- | --- |
| POST `/api/projects/{publicId}/logistics/processes/{processId}/work-areas` | name 필수; code 생략 시 자동 생성, active=true/sortOrder=0 기본값. 201 기존 LogisticsMutationResponse |
| PATCH `/api/projects/{publicId}/logistics/work-areas/{workAreaId}` | name/code/active/sortOrder 중 명시 필드; owner/processId 변경 불가. 200 기존 mutation 응답 |
| DELETE `/api/projects/{publicId}/logistics/work-areas/{workAreaId}` | 사용 중이면 거부; 기존 삭제 mutation 응답과 최신 Project ETag |

각 mutation은 정확 Origin·Project edit session·strong `If-Match`를 요구하고 transaction 내 권한·revision·owner를 재검증한다. name은 trim 후1..200자, code1..64자/같은 공정 내 고유, sortOrder는0..1000000 정수, active는 boolean이다. 다른 공정의 같은 이름은 허용한다. unknown field·잘못된 owner/선택은400, 없는 원본404, 사용 중/중복 code/비활성 신규 연결/legacy 공유 구역 Project 수정은409, stale revision412, 권한/Origin은 기존401/403 계약을 따른다. 실패는 전체 rollback이며 직접 구역 변경은 Project revision을 사용하고 global catalog revision은 변경하지 않는다.

Task의 기존 processLinks/workAreaLinks body와 설비의 workAreaLinks를 direct+legacy로 검증한다. direct 링크는 정확 Project/공정 owner를 요구하며 legacy alias는 명시 공정 관계를 사용한다. 공정/구역만 등록하여 Task·Target·설비 수량 원본을 추가하지 않는다. 신규 직접 구역은 Project당200개, legacy mapping alias는 별도40000개 한도다. 기존 unique WorkArea200개×공정 mapping200개의 공유 관계를 합산200개로 잘라 거부하지 않는다. 한도 초과는 명시422 오류이며 조용히 잘라 성공하지 않는다. Copy/Template 복원도 같은 한도를 검증한다. 같은 값의 PATCH도 기존 logistics CRUD와 동일하게 Project revision을 증가시킨다. [DB](DB_SCHEMA.md#issue-762--migration-0030의-project-workarea), [교환](ISSUE_27_PROJECT_COPY.md#issue-762--직접-소속-workarea의-copytemplate-v5), [검증 원장](exec-plans/active/ISSUE_762.md)을 따른다.

## Issue #734 — 설비 조회 metadata와 유형 필터

기존 `POST /api/projects/{publicId}/resource-dashboard/views`의 versioned opt-in WBS 조회에 `filters.equipmentTypeCodes: string[]`를 추가한다. 빈 배열/생략은 기존 전체, 복수 코드는 OR이다. 등록된 Project 설비 유형 코드만 허용하고 잘못된 shape/빈 코드/알 수 없는 코드는400 `INVALID_REQUEST` 또는 `INVALID_SELECTION`이다. 기존 본문 크기·조회 depth/fanout/cells/sourceRows/JSON 한도와 public-read Origin/no-store 계약을 유지한다.

유형 조건은 기존 공통 원장의 equipmentType selector를 사용하여 Task·Assignment 원시 합집합과 구성 참고·등록-only root를 같은 조건으로 제한한다. Legacy Target-only 경로 필터로 직접 연결을 지우지 않는다. 상세/범위는 같은 조건·경로·snapshot을 재검증하고 제외된 경로는 `INVALID_SELECTION`, 원본/조건 fingerprint가 달라진 이전 snapshot은409 `REPORT_STALE`이다. 배열 OR에서 여러 유형에 같은 Task/Assignment가 있어도 고유 공수·진척을 다시 계산하며 하위 소계를 더하지 않는다.

`projection=report`의 `configurationCatalog.equipment`는 같은 SQLite read transaction의 전체 등록 설비 표시 metadata다. 유형 후보·전체 원본 정보는 현재 필터의 root/KPI 범위와 구별한다. 각 항목은 `id`, `name`, `equipmentType`, `equipmentTypeName`, `managementUnit`(unit/fleet), `quantity`, `active`, `primaryProcessId`, `workAreaLinks[{processId,occurrenceId,workAreaId}]`, `resourceRoles[{resourceId,resourceName,role,isPrimary,active}]`를 제공한다. WorkArea0..N 전체를 유지하며 같은 Task의 System 업무 연관은 별도 조회 축이다. 기존 `configurationCatalog.processes/workAreas/instances/milestones`와 참조하며 이름을 원본 ID 대신 저장키로 쓰지 않는다.

참조된 유형 이름도 snapshot fingerprint에 포함한다. Project revision이 같아도 유형/이름·구성 관계가 바뀌면 예전 상세/원본 명령을 최신으로 재사용하지 않는다. 기존 mutation endpoint·인증/session/If-Match·저장 revision·DB schema와 Excel 미지원 경계는 불변이다. [수치 정의](LOGISTICS_DASHBOARD.md#issue-734--설비-최상위-관점), [실행·AC](exec-plans/active/ISSUE_734.md)를 따른다.

## Issue #736 — 리소스 Plan/Excel의 동적 출처

기존 `POST /api/projects/{publicId}/resource-dashboard/views`의 Resource root report는 주/월 Plan(`granularity`) 요청 시 optional `resourceAdapter`를 제공한다. `{report:ResourceDashboardDto,binding:{sourceContext:ResourceDrillSourceContext,scope:ResourceDrillScope}}`는 현재 원시 개인 Assignment ID의 `exactAssignments` 교집합으로 기존 Plan·상세·drill API를 사용하기 위한 adapter다. 다른 개인의 공동담당 Assignment나 책임 역할에서 공수를 생성하지 않는다. WBS의 `wbs-view-source/1`과 기존 Resource source/snapshot은 다른 identity이며 동일하다고 cast하지 않는다.

기존 Project Excel Export의 `resourceDashboard`는 기존 Resource 입력과 함께 Resource-root WBS 입력을 지원한다. 기존 body/Origin·strong If-Match·원자 snapshot 및 예산 검증(public-read, 편집 session 불필요)을 재사용하며 opt-in 없는 기존 출력은 유지한다.

| 선택 | `resourceDashboard`의 필드와 의미 |
| --- | --- |
| `basis:"current"` | `expectedReport:{context:WbsViewSourceContext,snapshotId,filters}`·`granularities:["week","month"]`(필요한 주/월). context의 spec·path·scope·기간/환산·snapshot 및 filters를 서버에서 재검증하고 같은 Task/Assignment 원시 교집합을 사용 |
| `basis:"project"` | `expectedReport:{context:WbsViewSourceContext,filters}`·주/월 목록. 원 출처의 context/spec/path/filter/snapshot을 먼저 재검증한 뒤 기간·기준일·M/M 정책을 유지하고 개인/분류·Task/검색/상태·동적 path/scope 필터를 해제. 원 출처는 근거로 보존 |

WBS source는 새 전체 범위를 얻기 위한 client 승인 토큰이 아니다. 다른 Project·잘못된 spec/path/scope·위조/낡은 context는 기존 fail-closed 검증으로 거부한다. Resource 외 root는 `WBS_VIEW_EXPORT_UNSUPPORTED`를 유지하며 새 spec을 구 `projectionOrder`로 변환하여 필터를 조용히 버리지 않는다. 지원 여부는 report의 `metadata.excel`로 안내한다. Excel의 동적 근거행은 중첩 비가산이며 Project 합계로 재합산하지 않는다. [Excel 세부사항](EXCEL_EXPORT.md#issue-736--리소스-동적-조회와-excel), [AC/실제 증거](exec-plans/active/ISSUE_736.md).

<a id="issue-735--시스템-root의-직접조율-선택"></a>

## Issue #735 / #925 — 시스템 root의 명시 선택

WBS views의 spec.root=system에서 systemIds만 제공한다. 생략은 전체 기존 모집단과 미연결 branch, 명시 []는 빈 선택이다. 중복 ID 정규화·Project/canonical UUID/최대1000개 검증·foreign 거부를 유지한다. systemView는 폐기 입력으로400 INVALID_REQUEST이며 metadata.systemSelection에는 systemIds만 있다. details/scope는 같은 spec/snapshot/정확 Task·Assignment 교집합을 사용한다. Task 공정은 System 담당 공정으로 유도하지 않는다.


## Issue #733 — 공정 consumer용 동일 snapshot 구성 목록·하위 구성 보존

기존 `POST /api/projects/{publicId}/resource-dashboard/views`의 report 응답에 `configurationCatalog`를 추가한다. 동일 SQLite read snapshot의 `processes[{id,name,occurrenceId}]`, `workAreas[{id,name,occurrenceId,processIds}]`, `instances[{kind,id,name}]`, `milestones[{id,name}]`를 제공하며 공정 단독/다른 축에서도 등록 고유 수·원본 이름을 사용할 수 있다. 별도 global catalog 응답이나 다른 revision의 이름/수치를 합치지 않는다. Project 공정 ID와 occurrence ID, WorkArea 소유 mapping은 구별한다. details/scope의 exact Task·Assignment·snapshot 재검증 및 기존 strict 한도는 유지한다.

공정/occurrence 아래 구성의 구역 없음은 해당 공정 범위에 연결 구역이 없다는 조회 상태이며 타 공정 구역 소속은 유지한다. root WorkArea 없음은 전체 구역 소속0이고, Task의 명시 WorkArea selector 의미는 변경하지 않는다.

공통 projection은 root뿐 아니라 실제 구성관계가 있는 하위의 등록-only 후보를 보존한다. Task0의 공정→WorkArea→설비/System 행도 원본 scope로 조회할 수 있지만 Task/Assignment를 생성하지 않는다. 후보가 공유 Milestone/System을 통해 다른 Task를 다시 가져오지 않으며 Task 경로는 기존 교집합을 유지한다. 공통 System의 Project scope를 모든 공정으로 배치하거나 없는 WorkArea 소속을 만들지 않는다.

구성 참고의 공정 관련 설비는 주관리 공정과 명시 다중 WorkArea 소유 공정의 원본 ID 합집합이다. exact WorkArea가 선택되면 그 소속과 공정의 교집합을 사용한다. 따라서 주관리 A의 E10이 B공정 구역에 명시 소속되면 A/B 각각 관련 수량10, Project 고유 수량10이다. 이는 주관리 공정 재지정이나 실제 구역별 배치 대수 분배가 아니다. `configurationReference`와 명시 Task 공정에 따른 작업·개인공수는 별도 모집단이다. 구 logistics default/Target API·DB 저장·권한·Excel 미지원 계약은 불변이다. [수치 정의](LOGISTICS_DASHBOARD.md#issue-733--공정workarea-전용-관점), [검증과 남은 한계](exec-plans/active/ISSUE_733.md)를 따른다.

## Issue #731 — 보존된 KPI의 명시 통합 source

`GET /api/projects/{publicId}/logistics/kpi?source=integrated`는 기존 KPI 화면 전용 public-read다. 기존 `/logistics/dashboard`의 default 및 Resource/Target API는 유지한다. 같은 SQLite read transaction에서 #728 공통 resolver·#729 snapshot과 기존 Logistics KPI 산식을 재사용한다. 기존 `{data:LogisticsDashboardDto}`의 카드/표/품질/full Gate를 보존하고 additive `integrated` metadata·진단을 제공한다. Project session/쿠키 발급·mutation은 없으며 UUID Project404, `Cache-Control: private, no-store`·`X-Content-Type-Options: nosniff`를 사용한다.

필수 `source=integrated` 외 지원 조건은 기존 `asOfDate`(날짜), `horizonDays`(1..90 정수), `activeOnly=true|false`, `includeDescendantProcesses=true|false`, `mdPerMm`(양수 또는 `null`), `processIds`, `equipmentIds`, `systemIds`, `taskAssigneeResourceIds`, `roleResourceIds` 및 optional `snapshotId`다. ID 목록은 같은 Project 참조만 수락한다. 알 수 없는 key/source·중복 단일 조건·잘못된 filter·foreign 참조는400 `INVALID_REQUEST` 또는 `INVALID_SELECTION`이며 전체로 fallback하지 않는다. 새 공정은 Task의 명시 공정0..N 및 includeDescendantProcesses이며 기존 설비/System 구성 유도와 다르다.

`integrated`는 아래 범위를 결속한다.

| 필드 | 계약 |
| --- | --- |
| `source`, `contextSourceVersion` | `direct+target:v1`, `explicit-task-context:v1`; Task 직접·상속·Target 유효 대상 합집합과 명시 공정 기준 |
| `snapshotId`, `dataSnapshotId`, `filters` | source·원본/read snapshot·필터·기준일/horizon/환산을 결속한 fingerprint. view/legacy Resource snapshot과 서로 cast하지 않음 |
| `assignmentIds`, `assignmentRows`, `resourceRows` | 현재 KPI의 고유 개인 Assignment ID, 전체 일반 Task의 정확 개인/Group 배정 원본 및 최소 Resource 표시정보; scope 별도 |
| `effortState` | 기존 공통 `empty|configured|partial|unset` 상태. legacy numeric `effort.plannedMd`는 호환 유지하지만 UI는 all-unset을 미산정, partial을 알려진 합계+미설정으로 표시; 설정0과 별도 |
| `taskSources` | canonical Task별 명시 공정/WorkArea·유효 설비/System/Target ID와 관계 provenance. 구성 membership/controls/coordinates와 작업 연관을 구별 |
| `configuration` | 등록 공정/WorkArea/설비 고유 수량/System·명시 등록/참여/개인 배정 인원; 관련 작업·선택 공수와 다른 구성 참고. activeOnly는 구성 표시 범위에 반영 |
| `configuration.workAreas` | 원본 이름·연결 processIds·전체 canonical 일반 Task/개인 Assignment·고유 equipmentIds/quantity. taskIds/assignmentIds는 process/equipment/system/assignee/role KPI 선택 필터에 따라 축소하지 않음(구성 activeOnly 표시 범위는 별도). 복수 구역 소계는 Project 수량으로 합산하지 않음 |
| `diagnostics` | 전체 canonical Project의 정확 일반 Task·leaf·개인 Assignment·master ID 목록. 미연결/무배정/Group-only/미설정/일반 작업0 및 active master 책임 누락. 현재 KPI 필터와 다른 전체 진단 범위를 명시 |

출발 목록/편집/일정 이동 직전 같은 조건과 `snapshotId`로 재검증한다. mismatch는409 `STALE_KPI_SOURCE`이며 최신 결과를 다시 조회한다. Task/Assignment ID·source·조건이 다른 응답을 같은 숫자의 drill로 사용하지 않는다. full Milestone Gate는 선택 공정/Task 범위 밖의 전체 canonical membership·선행을 보존한다.

원본 조회는 기존 Task/Assignment·관계 한도를 적용하고 응답2MiB·요청 URL16384자 초과는422 `REPORT_LIMIT_EXCEEDED`로 전체 실패하며 절삭 결과를 반환하지 않는다. 원본 계약 불충분은422 `KPI_SOURCE_INVALID`다. 새로운 일정·실적·원가 계산/Export authority는 없으며 자세한 분모는 [KPI 계약](LOGISTICS_DASHBOARD.md#issue-731--기존-kpi와-통합-출처), 실제 검증과 최초 실패는 [Work Packet](exec-plans/active/ISSUE_731.md)을 따른다.

## Issue #730 — versioned view의 UI 소비

대시보드 공통 구성기/표는 아래 #729의 POST `/resource-dashboard/views`를 사용한다. 새 endpoint·공개 DTO·서버 계산·기존 API default 변경은 없다. 고정 root는 화면이 선택하고 사용자는 levels를 편집한다. root-only는 빈 levels, 설비/System 동급은 siblings 한 단계이며 `projectionOrder`나 Target 필터로 변환하지 않는다. report/details/scope의 spec·filters·scope·snapshotId·path를 동일하게 유지하고 stale409에서는 재조회한다. 이 #730 단계의 새 view spec Excel은 미지원이었다. 현재 Resource root는 위 #736의 동일 출처 출력을 지원하고 다른 root는 기존 미지원 오류를 유지한다. 화면별 개인 설정 저장은 browser storage이며 이 read API나 Project revision mutation이 아니다. [화면 계약](PROJECT_UX.md), [Work Packet](exec-plans/active/ISSUE_730.md)을 따른다.

## Issue #729 — versioned WBS 다관점 조회

`POST /api/projects/{publicId}/resource-dashboard/views`는 새 WBS source를 명시적으로 선택하는 읽기 전용 API다. 기존 `/resource-dashboard`, `/query`, `/details`, `/scope`, Plan 및 `projectionOrder`의 요청/응답·공정 의미는 유지한다. Project 편집 session 없이 public-read이며 exact `Origin`, JSON body, canonical UUID Project ID를 검증한다. URL query는 허용하지 않는다. 조회는 mutation0이고 응답은 `Cache-Control: private, no-store`·`nosniff`다.

```json
{
  "spec": {
    "version": "wbs-view:v1",
    "contextSourceVersion": "explicit-task-context:v1",
    "root": "process",
    "levels": [{"kind":"siblings","dimensions":["equipment","system"]}, "resource"]
  },
  "filters": {"from":"2026-10-05","to":"2026-10-09","asOfDate":"2026-10-09"},
  "projection": {"kind":"report"}
}
```

`root` 및 순차 하위 축은 `process | workArea | equipment | system | resource | milestone | group | role`다. `process` ID는 Project-local 공정이며 catalog occurrence ID가 아니다. `levels` 생략 또는 `[]`는 root만 조회한다. 하위의 병렬 단계는 정확히 `{"kind":"siblings","dimensions":["equipment","system"]}` 또는 역순만 지원한다. 다음 단계는 두 형제 각각 아래에 적용되며 equipment→system의 직렬 관계를 만들지 않는다. 모든 축은 spec 전체에서 한 번만 등장하므로 root 재등장·축 반복·순환이 불가능하다. 다른 병렬 조합·unknown key·source/version·잘못된 path 단계는400이다.

지원 예시는 `equipment→process→system→resource`, `equipment→milestone→process`, root-only 및 `process→siblings[equipment,system]→resource`다. 신규 공정은 Task 자신의 명시 선택0..N이다. 명시0과 legacy null을 진단에서 구분하며 설비/System/WorkArea/Target/조상 Summary에서 새 Task 공정을 자동 유도하지 않는다. 원시 Task에 없는 관계를 DTO의 nullable 의미로 생성하지 않는다. 기존 Target 공정 자동 유도 API와 숫자가 다를 수 있으며 같은 Task/Assignment 집합에서 기존 산식과 일치하는 것이 호환 조건이다.

`filters`는 기존 기간/기준일·개인/Group/역할/등급/활성·Task/WBS/Milestone/status/검색·M/M 조건을 strict parser로 검증한다. 신규 endpoint는 기본 Resource 조건만 받으며 Target 전용 필터와 `projectionOrder`는400으로 거부한다. 기존 Target 필터는 기존 endpoint에서 그대로 지원한다. 신규 축을 구 `projectionOrder`로 보내거나 새 명시 공정을 구 공정 필터로 바꾸지 않는다. optional `scope`는 기존 `summarySubtree`, `scheduleSelection`, `exactAssignments`의 typed 범위이며 다른 Project ID는400, 빈 정확 집합은 전체 fallback이 아닌 빈 결과다.

응답 `{data: ...}`는 versioned schema와 `snapshotId`, Project/revision, `sourceContext`, 정규 spec/filter, 기간/asOf/M/M, metadata를 포함한다. report의 원시 `taskIds/assignmentIds`·총계와 `children`은 고유 합집합이고 자식 소계를 가산하지 않는다. 응답 `projection`은 `report | details | scope`를 구별한다. 각 node는 `selector`, `path`, 원본 ID와 별개인 `viewRowKey`, label, 원시 ID 범위, `totals`, Task별 선택 경로 `provenance`, 자식을 제공한다. 구성-only root도 작업0 요약으로 조회할 수 있다. WorkArea0..N의 원본 설비 수량과 관련 작업 KPI를 분리한다. Task 없는 등록 인원이나 책임 역할을 개인 Assignment/공수/Capacity로 만들지 않는다. full Milestone Gate는 전체 canonical membership/선행을 유지한다.

같은 snapshot의 상세와 drill은 같은 요청의 `projection`만 바꾼다.

```json
{"kind":"details","snapshotId":"<64자리 SHA256>","path":[{"dimension":"equipment","id":"<Project 설비 UUID>"},{"dimension":"milestone","id":"<Milestone UUID>"}],"view":"assignments","offset":0,"limit":50}
```

`path`는 spec의 root부터 선택한 노드까지의 prefix이며 `[]`는 전체 선택 범위다. 각 단계의 `id:null`은 그 축의 미연결 분기다. `details.view`는 `tasks | assignments`; `totalCount/nextOffset/rows`는 선택 범위 전체와 bounded page를 구별한다. Task 상세와 개인 Assignment 상세를 합쳐 원시 Task를 잃지 않는다. `projection:{kind:"scope",snapshotId,path}`는 같은 경로의 exact Task/Assignment 범위와 source metadata를 반환하며 일정/Plan/Excel 소비자가 출발 문맥을 검증하는 인계용이다. `taskSources`는 해당 Task의 canonical 원본 근거다. 정확 선택 기여는 `selectedSources`와 typed `instanceIds/instancePaths`로 구별하며 구성/Target의 전체 원본 근거를 선택 기여로 가산하지 않는다. 상세 row에도 `selectedSources/instancePaths`를 제공한다. 공유 Milestone M에서 E1-t1과 E2-t2가 있어도 E1→M→공정은 t1만 포함한다. 같은 Task의 여러 관점 교차만 허용하며 다른 Task로 조인 범위를 넓히지 않는다.

snapshot은 같은 SQLite read transaction의 Project·catalog·Calendar·원시 Task/Assignment/Milestone·Target/member/직접 연결·Task 문맥·설비 WorkArea0..N·참여/사용/책임·이름/활성 참조와 source/spec/filter/scope/기간/asOf/M/M을 결속한다. 이름/등록/구역 변경도 이전 selector를 stale로 만든다. 상세의 다른 snapshot/조건은409 `REPORT_STALE`이며 최신 report를 재조회해 다시 선택한다. foreign/유효하지 않은 path는400 `INVALID_SELECTION`, Project 없음404, Origin 불일치403이다. client는 현재 조건/source에 맞는 snapshot만 적용하고 응답 도착 순서를 최신성으로 사용하지 않는다. 이 API 추가만으로 후속 UI의 응답 역전 처리가 구현되었다고 주장하지 않는다.

신규 view spec의 Excel은 `metadata.excel.supported=false`, `WBS_VIEW_EXPORT_UNSUPPORTED`로 명시한다. 기존 Export parser도 이 spec/source가 들어온 요청을409로 거부하며 조건을 생략한 workbook을 생성하지 않는다. 기존 Excel writer/current/project의 의미·Origin/If-Match는 유지한다.

한도는 입력1MiB, 깊이8, 형제 포함 한 단계 fan-out1000, cell5000, provenance source50000, 상세 page100, 응답2MiB다. 기존 source Task5000/Assignment8000/기간366일·Calendar·catalog·WBS path·Resource Plan 예산도 유지하며 초과는422 `REPORT_LIMIT_EXCEEDED`로 전체 실패한다. SQL은 Project별 bulk 읽기이고 행별 추가 SQL이 없다. 실제 fixture/한도/비절삭/query count·bytes·시간 및 미검증 환경은 [#729 Work Packet](exec-plans/active/ISSUE_729.md)을 따른다.

## Issue #725 — Target 없는 공정·WorkArea 직접 문맥

이 절은 #615의 단일 매핑 WorkArea를 설비·Task 전체 구역으로 확장하지 않는다. 공정 occurrence의 WorkArea는0..N이고 각 WorkArea의 소유 occurrence는 하나다. 설비는 타 공정 구역을 포함한0..N 연결을 가질 수 있으며 기존 `processId`는 주 관리 공정이다. Target 생성·Task 공정 자동 유도는 수행하지 않는다.

설비 POST/PATCH는 선택 `workAreaLinks:[{processId,workAreaId}]`와 `processCatalogRevision`을 받는다. `processId`는 그 WorkArea occurrence에 매핑된 Project-local 공정 public ID다. `workAreaIds:[UUID]` 편의 입력은 각 구역의 Project-local 소유 공정을 정확히 하나로 결정할 수 있을 때만 허용하며 두 입력을 함께 보내면400이다. PATCH에서 관계 필드 생략은 유지, 명시 `[]`는 전체 해제다. `EquipmentDto.workAreaIds`와 `EquipmentDto.workAreaLinks:[{processId,workAreaId}]`는 실제 연결을 반환하며 aggregate의 `logistics.equipmentWorkAreas:[{equipmentId,processId,occurrenceId,workAreaId}]`가 전체 typed 문맥을 제공한다. 원수량·주 관리 공정·Task는 마지막 연결 해제로 삭제되지 않는다.

| Method / path | 계약 |
| --- | --- |
| GET `/api/projects/{publicId}/tasks/{taskId}/process-context` | public readonly; Task의 직접 `taskId/processLinks/workAreaLinks` 조회 |
| PUT `/api/projects/{publicId}/tasks/{taskId}/process-context` | Project edit session + exact Origin + strong If-Match(Project); body `processCatalogRevision,processLinks,workAreaLinks` |

GET은 `{data:{projectRevision,processCatalogRevision,context,permission}}`, ETag는 Project revision이다. PUT 성공은 `{data:{project,logistics,context,processCatalogRevision,permission:"edit",operation:{kind:"taskProcessContext",taskId,changed}}}`이며 실제 변경만 revision을1회 증가시키고 동일 값은 no-op이다.

Milestone에는 nonempty 직접 문맥을 저장할 수 없으며400 `PROCESS_CONTEXT_MILESTONE_FORBIDDEN`이다. 직접 공정이 남아 있는 Task를 Milestone로 전환하거나 subtree 문맥이 남아 있는 Summary를 일반 Task로 바꾸는 요청은409 `PROCESS_CONTEXT_TYPE_CONFLICT`로 거부하며 먼저 호환되지 않는 직접 연결을 명시 해제한다.

Task PUT의 두 배열은 필수다. `processLinks=[{processId,scope:"self"|"subtree"}]`, `workAreaLinks=[{processId,workAreaId,scope}]`이며 각각 최대200개다. `[]/[]`는 명시 공정0개를 저장한다. `null/null` 조회는 구형 미도입 상태이며 PUT의 입력 값이 아니다. `subtree`는 Summary만 허용하고 WorkArea의 소유 공정을 같은 요청의 processLinks에 명시해야 한다. WorkArea scope가 subtree이면 대응 공정도 subtree여야 한다. Equipment/System/WorkArea/Target에서 Task 공정을 채우거나 선택을 암묵 추가하지 않는다. 이 API는 #726 Task Editor의 직접 공정·WorkArea 저장에 사용하며 #728 해석·#729 집계 API와 구별한다.

canonical `logistics`는 `equipmentWorkAreas` typed 연결 전체와 모든 Task의 `taskProcessContexts`를 제공한다. 빈 설비 연결 배열은 실제0개, Task의 `[]`는 명시0개, `null`은 legacy를 뜻하며 실패/부분 읽기를 빈 배열로 바꾸지 않는다. 기존 설비/System/Target 직접·상속 출처는 보존한다. Project context 및 공통 catalog/표준 apply API는 #615를 재사용한다.

두 mutation 모두 권한·Project revision·catalog revision·활성·Project 격리·실제 occurrence/WorkArea 소유권을 같은 transaction에서 확인한다. 잘못된 소유 짝은400 `WORK_AREA_OWNER_MISMATCH`, 모호한 편의 입력은400 `WORK_AREA_OWNER_AMBIGUOUS`, 중복은400 `PROCESS_CONTEXT_DUPLICATE`, 선택 공정 없는 구역은400 `WORK_AREA_PROCESS_NOT_SELECTED`, 새 비활성 연결은409 `PROCESS_CATALOG_INACTIVE`, stale catalog는412 `PROCESS_CATALOG_REVISION_MISMATCH`다. 기존 Target membership에서 참조하는 설비의 WorkArea 관계 변경은409 `EQUIPMENT_WORK_AREA_IN_USE`다. #932부터 Task가 직접 참조하는 설비도 WorkArea 링크를 추가하거나 해제할 수 있다. PATCH는 Task 관계와 설비 원본 ID를 보존한다. 원본 DELETE에는 기존 Task·Issue·Target·담당 역할 참조 보호가 적용된다. 사용 중 매핑 해제/변경·공정/구역 삭제는409로 보호하고 실패 전체 rollback을 유지한다. 변경 없는 기존 inactive 참조는 읽기·유지·제거 가능하다.

Copy/Template v4의 참조 remap과 일정 JSON/Excel no-loss 경계는 [복사](ISSUE_27_PROJECT_COPY.md#issue-725--직접-문맥의-copytemplate-v4)와 [교환 형식](IMPORT_EXPORT.md#issue-725--공정workarea-문맥과-교환-경계)을 따른다. 실행 결과는 [Work Packet](exec-plans/active/ISSUE_725.md)에서 로컬/원격을 분리한다.

## Issue #727 — 프로젝트 리소스 등록 API

- `GET /api/projects/{publicId}/resource-memberships`: public Project read. 기본 `scope=project`는 명시 등록 ∪ 기존 일반 Task 개인 배정 ∪ Summary/Milestone 개인 책임 참조 ∪ 설비/시스템 책임 역할의 고유 Resource 목록이다. 전역 전원 자동 등록은 없다. `scope=catalog`는 등록 후보이며 해당 Project 편집 세션이 필요하다.
- `POST /api/projects/{publicId}/resource-memberships`: exact Origin, 해당 Project edit session, strong `If-Match`와 JSON `{resourceId,catalogRevision}` 필수. global UUIDv4를 재사용하고 비활성 신규 등록은409다. 본문4KiB 상한·알 수 없는 필드 거부를 적용한다.
- `DELETE /api/projects/{publicId}/resource-memberships/{resourceId}`: 같은 Project edit/Origin/If-Match, 본문 없음. 현재 일반 Task 개인 배정·Summary/Milestone 책임 참조 또는 설비/시스템 역할이 있으면 `409 PROJECT_RESOURCE_IN_USE`로 차단하며 참조를 자동 삭제하지 않는다. global Resource 삭제와 다르다.

GET 조건은 `scope=project|catalog`, `q`(최대200자), `role=PI|DEVELOPER|EQUIPMENT_OWNER`, `grade=BEGINNER|INTERMEDIATE|ADVANCED|EXPERT`, `groupId`(UUIDv4), `registration=registered|unregistered`, `usage=unassigned|assigned|roleOnly`, `active=true|false`, `offset`(0..100000), `limit`(1..100, 기본50)다. 같은 key 반복·unknown key·잘못된 값은400이다. `q`는 이름/code 부분 문자열이고 조건들은 AND다. usage unassigned는 배정·책임 역할 모두 없음을 뜻하며 project scope에서는 등록-only이고 catalog scope에서는 미등록·미사용 후보도 포함한다. roleOnly는 일반 Task 개인 배정 없이 Summary/Milestone 책임 참조 또는 설비/시스템 역할만 있는 사용자다. 등록 여부와 활성 상태는 별도 축이다.

응답은 `{data:{projectRevision,catalogRevision,total,offset,limit,counts,groups,resources,operation?}}`다. Resource는 이름/code/description/active/global roles/developerGrade/groups 및 `registered`, `sources:{membership,taskAssignments,responsibilityAssignments,equipmentRoles,systemRoles}`, `usage:{taskAssignments,responsibilityAssignments,equipmentRoles,systemRoles}`를 반환한다. `counts:{registered,assigned,roleOnly,inactive}`는 검색·페이지 필터 전 Project 합집합의 distinct 인원 수다. assigned는 일반 type=task 개인 배정만 세고 Summary/Milestone 책임 참조는 포함하지 않는다. groups는 검색·페이지와 독립된 필터 선택용 bounded Group 목록이며 project scope는 해당 Project 사용자에 연결된 Group만, catalog scope는 전체 Group을 반환한다. `total`은 현재 조건 결과 수이며 page 길이가 전체 인원 수를 대신하지 않는다. mutation 성공은 기본 project 목록과 `{kind:"resourceMembership",resourceId,registered,changed}` 영수증을 반환한다. 동일값 no-op은 revision을 증가시키지 않는다.

응답 `ETag`는 Project revision이며 private/no-store·nosniff를 적용한다. 만료/타 Project 세션401, Origin403, Project/Resource404, 비활성/사용중409, Project 또는 Catalog stale412, 잘못된 If-Match428/400·body413 등 기존 보안 오류 계약을 유지한다. 목록은 전역 Resource100000·Group1000·Project 명시 등록10000·관련 참조500000 및 응답2MiB의 상한을 적용하며 초과는422로 거부한다. DB transaction 안에서 세션과 사용 여부를 다시 검증하므로 이전 목록의 버튼 상태는 authorization 근거가 아니다. 등록은 ACL이나 Assignment/공수/Capacity 생성 API가 아니다. 등록이 있는 Project에서도 명시 `includeResourceEffort=true` 견적 또는 `resourceDashboard` 보고서는 기존 report 의미로 허용하며 참여 원장 roundtrip이 아니다. 별도 Task Target의 기존 미지원 형식 guard는 변경하지 않는다. 교환 실패 코드는 `RESOURCE_MEMBERSHIP_EXPORT_UNSUPPORTED`409 및 `RESOURCE_MEMBERSHIP_IMPORT_UNSUPPORTED`400이다. Copy/Template 및 미지원 교환은 [교환 문서](IMPORT_EXPORT.md) #727 절을 따른다.

## Issue #624 — 물류 통합 다관점 read-only API 재사용

새 Endpoint·원본 DTO/쓰기 API 추가 없이 기존 `GET /api/projects/{publicId}/resource-dashboard`의 `projectionOrder`를 다음처럼 적용한다: `processType,process,workArea,target`, `equipmentType,equipment,target`, `systemType,system,target`, `target,resource`. 상세는 동일 `snapshotId` + `targetPath`의 bounded `/resource-dashboard/details`를 사용한다. `targetProjection.relatedMembers`는 T0 Task coverage, `summary`는 distinct Assignment A, `stages[].full`은 전체 canonical Milestone Stage Gate다. 기존 public read, catalog fingerprint·revision/If-Match·2MiB 응답 및 상세 페이지 한도는 불변. [Work Packet](exec-plans/active/ISSUE_624.md).

# Backend API

## Issue #623 — 기존 API의 통합 수용 범위

새 route/DTO·권한·오류/예산 계약을 추가하지 않는다. 공정 표준/사업장 occurrence/WorkArea→Target/member→Task binding→Resource report/detail/Plan→exact Assignment 편집→Resource Excel을 기존 API로 연결해 같은 raw identity/snapshot과 원자성을 검증한다. name/date/status/progress/allocation/membership mutation은 각각 정확 method/path/body·revision1회·복제0으로 관측한다.

master/Target/binding/Calendar/Resource 변경 후 구 report/detail/source·current/project export는 mixed snapshot 성공을 반환하지 않는다. 기존 snapshot stale409/Excel412,session/Origin/strong If-Match,readonly 및 body/response/fan-out/workbook 한도를 유지한다. Copy/Template의 다른 사업장 자동 retarget을 새 API로 추정하지 않는다. [수용표](TARGET_RESOURCE_ACCEPTANCE.md), [Work Packet](exec-plans/active/ISSUE_623.md)의 실제 테스트/미검증을 따른다.

## Issue #622 — Target Resource Plan 상세 및 Excel

`granularity=week|month` Plan 조회 시 optional `catalog.targetOptions` (Target/공정/WorkArea/설비·시스템 유형/인스턴스의 기존 canonical 목록)를 반환해 필터 UI를 지원한다. Plan은 `projectionOrder`를 암묵적으로 전송하지 않으며 이를 명시하지 않은 Plan 요청에서는 Target 필터가 있어도 `targetProjection` 전체 계층을 생성하지 않는다. 기존 Target 보기의 명시적 계층 투영과 granularity 없는 Target-only 보고서는 기존 예산·응답을 유지한다. 대량 Plan은 새 projectionCells5000 실패를 피하되 일반 KPI/Plan/2MiB/snapshot 상한 및 명시 Target 계층 요청의 422는 완화하지 않는다.

기존 report/Plan·daily/day-resources/day-assignments와 exact drill 경로를 재사용한다. Target 조건은 selected A를 제한하고 R·같은 R/기간의 Project 배정을 보존한다. `ResourceDashboardPlanDto.targetContext`는 optional `{filters,measure:"related planned effort",subtotalsAdditive:false,projectReferenceScope:"same Capacity R and period; Target/Task/Milestone/source restrictions removed"}`다. Target 조건 없는 Plan은 기존 수치/구조를 유지한다.

Plan 상세는 같은 snapshot의 optional `resourceScopeContext`, `resourceDataContext`와 Target 요청의 `targetContext`를 제공한다. day-assignments row는 `resourceActive` 및 Target 요청의 canonical `targetSources: TaskTargetBindingsDto`를 보강한다. selected와 project 상세 모두 원래 filters/snapshot을 echo하되 `demandScope`로 실제 기여 집합을 구별하며 project는 선택 Target 밖 Assignment도 포함한다. 원본 source context와 현재 참고 범위를 혼용하지 않는다. 새 필드는 기존 공통 Editor·drill transport의 현재 revision/정확 Assignment 결속에 사용하며 authorization token이 아니다.

기존 `resourceDashboard` Excel strict union의 current `expectedReport.filters`에 공통 Target 필터·`projectionOrder`를 bound/unbound 모두 허용한다. malformed/unknown 조건은400이며 조건을 버리지 않는다. current는 정확 source 제한/Target 조건/snapshot을 보존하고 project는 실제 기간/asOf/M/M 정책을 유지하면서 개인/Task/Milestone/Target/공정/WorkArea/member/type/instance 및 exact 조건을 제거한다. Target-bearing Project의 Resource 보고서 opt-in만 Target 근거를 append해 허용하며 plain 일정/JSON의 `TASK_TARGET_EXPORT_UNSUPPORTED` 손실 방지는 유지한다.

Task/Assignment/Calendar/Target/master fingerprint를 같은 SQLite transaction에서 검증한다. Plan/details `409 REPORT_STALE`, export의 `412 REVISION_MISMATCH`, 잘못된 선택400·계산/JSON/workbook 예산422·export 본문8KiB/413 등 기존 오류와 한도를 유지한다. 필수 sheet/raw/null/안전 계약은 [EXCEL_EXPORT](EXCEL_EXPORT.md), 실제 검증 상태는 [#622 Work Packet](exec-plans/active/ISSUE_622.md)을 따른다.

## Issue #620 — Resource–Target R2 조회 계약

기존 `/api/projects/{publicId}/resource-dashboard`, `/details`, `/group-children` 및 POST `/api/projects/{publicId}/resource-dashboard/query`를 확장한다. 새 endpoint나 편집 권한을 만들지 않는다. 기존 `resource-dashboard/1`은 하위 호환 optional 필드를 추가하며 새 조건 없는 호출의 기존 결과·오류 의미를 유지한다.

### Query 및 selector

기존 Resource 조건에 `targetIds`, `projectProcessIds`, `processOccurrenceIds`, `processTypeIds`, `workAreaIds`, `targetScopes`, `memberEquipmentIds`, `memberSystemIds`, `equipmentTypeCodes`, `systemTypeCodes`, `directEquipmentIds`, `directSystemIds`, `projectionOrder`를 추가한다. 배열은 기존 반복 key/쉼표 형식을 사용하며 같은 축 OR·다른 축 AND다. UUID는 canonical public ID이며 type은 master code다. `targetScopes=process,project_common`, `targetIds=unassigned`는 Target 미연결, `workAreaIds=unassigned`는 무구역이다. Target 미연결과 member 조건의 동시 요청은400이다. 생략/빈 배열은 제한 없음이며 빈 token은400이다.

`projectionOrder`는 `target,process,processType,workArea,scope,equipmentType,systemType,equipment,system,group,resource` 중 중복 없는 순서다. Target 분석을 요청하면 optional `targetProjection`을 반환한다. `process` node ID는 occurrence ID이며 Project-local 공정은 `projectProcessIds`로 선택한다. Target/member 축은 같은 binding에서, 같은 kind type/instance는 같은 member에서 만족해야 한다. 기존 legacy 직접 link 조건은 별도 출처의 Task 조건이며 Target 역추론을 만들지 않는다. inactive 기존 참조는 조회 보존하고 다른 Project/알 수 없는 선택을 조용히 제거하지 않는다.

projection node는 `dimension/id/name/active/summary/sourceKinds/equipmentQuantity/systemCount/children`를 제공한다. `summary.selector`의 `dimension=targetProjection`, `id=null`, `targetPath=[{dimension,id},...]`를 details에 그대로 전달한다. GET의 `targetPath`는 JSON URL 인코딩, POST는 typed selector 객체다. `targetProjection` selector는 선택 Assignment만 나타내므로 `assignmentScope`는 생략 또는 `selected`만 허용하며 다른 참고 범위 조합은400이다. 전체 raw Task/Assignment ID 목록을 각 node에 반복하지 않는다. details `view=tasks`는 고유 Task와 `assignment=null`, `view=assignments`는 원시 개인 Assignment이며 optional `targetSources`는 같은 Task의 canonical binding/legacy 출처다. page 최대100 및 offset8000을 유지한다.

### 동일 기준·분모·오류

`targetProjection.projectReference`는 같은 기간/Calendar/asOf/M/M 기준의 full canonical Project 참고이며 source·사용자 선택을 적용한 전체와 구분한다. `metadata.subtotalsAdditive=false`, `assignmentScope=A`, `memberScope=T0`를 명시한다. `targetProjection.projectReference`의 selector는 `dimension=all`, `assignmentScope=projectReference`로 source·사용자 필터를 제거한 full canonical Project 상세를 명시 요청한다. 다른 dimension과의 조합은400이다. 기존 `drill.assignmentScope=exact-source-intersection`는 선택 A 계약이고 이 명시적 참고 상세는 `data.selector.assignmentScope=projectReference` 및 Target 참고 scope로 구분한다. Target 소계는 중첩될 수 있고 선택 전체는 원시 Assignment 합집합이다. null/partial/빈 결과·Target 미연결·legacy-only·무구역·공통·공정 미매핑을 구분한다. 개인 필터는 T0 미배정 진단을 제거하지 않는다.

source `ResourceDataContext.dataSnapshotId`, report `snapshotId`와 detail/export 공통 identity는 같은 read transaction의 Task/Assignment/Calendar/Resource와 Target/member/binding·legacy link·Project 공정 매핑·공정/WorkArea/type master 이름 및 active 참조를 결속한다. Project revision만 동일해도 참조 변경은 이전 details/drill에서 `409 REPORT_STALE`다. POST drill의 `exactAssignments`는 source 원시 Assignment와 destination Target 조건의 교집합이며 같은 Task의 공동담당 Assignment로 확대하지 않는다. 반환 `sourceContext`와 `drill.targetFilters`는 원본과 현재 선택을 구분한다. 기존 `drill.projectReferenceScope=same-resource-population-and-period`는 Plan 참고 범위를 보존하며 optional `drill.targetProjectReferenceScope=full-canonical-project-same-period`는 Target 참고 범위를 추가로 명시한다. `projectionOrder`는 표시 순서이므로 snapshot identity에서 제외하고 필터·source 집합은 유지한다.

malformed/unknown key·중복 scalar·잘못된 UUID/selector는 `400 INVALID_REQUEST`, unknown/cross-project 선택은 `400 INVALID_SELECTION`, snapshot 불일치는 `409 REPORT_STALE`, 원본/fan-out/cell/응답 예산 초과는 `422 REPORT_LIMIT_EXCEEDED`다. 기간366일·응답2MiB·필드200/전체400 token 상한을 유지한다. Target 원본 관계 합50000, provenance paths50000, lineage edges50000, projection cells5000, 보고·상세 페이지 출처 각각5000을 사전 제한하며 부분총계를 절삭해 성공하지 않는다. public UUID read 및 기존 read guard, `private, no-store`·nosniff, 보호 mutation의 session/Origin/strong If-Match는 유지한다. 기존 Plan의 선택 demand에는 공통 Target 필터 교집합을 적용하되 R 모집단과 같은 R의 전체 Project 부하는 유지한다. R2 당시 분리했던 Target 조건 Plan 상세·Excel 필터/근거 시트는 현재 #622 절을 따른다. 공통 fingerprint에 따른 서비스 stale409는 공개 Excel API에서 기존 `412 REVISION_MISMATCH`로 매핑한다. 실제 실행 상태는 [R2 Work Packet](exec-plans/active/ISSUE_620.md)을 따른다.


## Issue #538 — Project Master 관계 계약

`GET /api/project-master/catalog`과 인증된 `GET /api/project-master/admin/items`는 기존 배열에 `data.relations`를 추가한다. 각 row는 `{businessUnitId,productId,siteEntityId}` (stable public UUID)이며, `siteEntityId:null`은 사업부·제품 직접 연결, UUID 값은 해당 조합의 사업장/법인 연결이다. 표시용 name은 `items`/category arrays에서 참조하며 Relation 목록은 중복 없이 반환한다.

`POST /api/project-master/admin/relations`은 연결, `DELETE`는 해제다. JSON body는 `{businessUnitId:string,productId:string,siteEntityId?:string|null}`이며 미지정 site는 제품 연결로 해석한다. 기존 관리자 Cookie, Origin, strong catalog `If-Match`, request logging, `private,no-store`, 최신 revision/ETag를 유지한다. 동일 관계 재연결은 no-op(리비전 유지). Category·UUID 불일치/존재하지 않는 부모 관계는 409 `PROJECT_MASTER_RELATION_INVALID`, 프로젝트 사용 또는 하위 site 연결이 남은 해제는 409 `PROJECT_MASTER_RELATION_IN_USE`, 비활성 항목 신규 연결은 409 `PROJECT_MASTER_INACTIVE`, stale revision은 412다.

Project create/update에서 조합이 맞지 않으면 409 `PROJECT_MASTER_RELATION_INVALID`. Project는 모두 null, 사업부만, 사업부+제품, 사업부+제품+사이트 형태만 신규 허용한다. 기존 Project와 동일한 legacy 관계가 그대로 유지될 때는 비분류 메타데이터 변경을 허용한다. Copy는 원본 관계를 안정 ID 그대로 보존한다.

### Issue #538 review follow-up — template hierarchy conflict

기존 Template snapshot의 사업부/제품/사업장 조합이 현행 관계 제약에 맞지 않으면 인스턴스화 API는 `409 PROJECT_MASTER_RELATION_INVALID`를 반환한다. 템플릿 자체를 임의 변환/자동 수정하거나 신규 Project를 불완전하게 생성하지 않는다.

## Issue #460 — Milestone 소속 / 완료 Gate API

Canonical Task 응답은 `membership={explicitMilestoneTaskId,effectiveMilestoneTaskId,inheritedFromTaskId}`를 null 정규화하여 제공하고 Milestone은 `stageGate`를 제공한다. 모든 ID는 immutable public Task UUID다. effective/inheritance/Ready는 read-only projection이며 저장 입력으로 신뢰하지 않는다. 기존 mixed Link에는 `legacyMixed=true`, 정상 homogeneous Link에는 false를 제공한다. [정확한 DTO·판정·inventory](MILESTONE_STAGE_GATES.md)를 따른다.

`PATCH /api/projects/{publicId}/tasks/{taskId}`의 strict 필드에 `explicitMilestoneTaskId: UUID|null`을 추가한다. omission=현재 명시 소속 보존, null=해제 후 상속 복귀다. Task 기존 허용 필드와 원자 저장하며 Summary는 `name`/Membership 조합만 허용한다. Summary 일정/진척/Baseline 등은 계속 readonly다.

`POST /api/projects/{publicId}/milestone-memberships`는 `{changes:[{taskId,milestoneTaskId:UUID|null}]}`를 받는다. 1..500 unique source와 기존 bounded JSON byte limit을 적용한다. 후보 조회는 전체 Project snapshot을 사용한다. 같은 Project의 Task/Summary→Milestone만 허용한다. exact Origin/edit session/strong If-Match 및 transaction 내 session/revision 재검증을 요구한다. 성공 200+ETag, canonical full snapshot, `operation.kind=milestoneMembership`, revision +1이다. changedTaskExternalIds는 명시 source와 실제 소속/Gate projection이 변한 Task/Milestone을 포함한다. Membership-only 명령은 일정/WBS/Link/Assignment를 변경하지 않으며 실패 시 전부 rollback한다. 다른 operation의 changed 목록을 부분 snapshot으로 해석하지 말고 전체 canonical tasks/links를 반영한다.

기존 401/403/428/412 보호 오류를 유지한다. `409 INVALID_MILESTONE_MEMBERSHIP`, `COMPLETED_MILESTONE_STRUCTURE_LOCKED`, `MILESTONE_NOT_READY`, `MILESTONE_REFERENCED`, `MILESTONE_MEMBERSHIP_PRESERVATION_UNAVAILABLE`는 공통 `{error:{code,message,details[],requestId}}`로 반환하고 관련 public Task ID를 details에 제공한다. 내부 SQL/PK를 노출하지 않는다. 완료 guard는 새 status=completed 및 progress=100 전환을 모두 검사한다. Milestone 구조 변경은 명시 재개 후 요청해야 한다.

신규 Link 생성은 task→task 또는 milestone→milestone만 허용하고 mixed는 `409 MIXED_DEPENDENCY_ENDPOINT`다. 기존 mixed Link는 endpoint가 동일한 type/Lag 수정·삭제·조회·일정 계산에서 보존한다(완료 endpoint 잠금 적용). client legacy flag는 unknown field로 거부한다.

Issue #464는 Copy/Template/subtree의 명시 membership FK remap과 상속 의미 검증, 단계 Excel 보고, JSON1.1 교환을 구현하여 초기 unavailable 제한을 대체한다. subtree의 제외 소속 확인과 Completed 복제 경계 guard는 아래 계약을 따른다. 실제 JSON preview/commit은 Origin/session 및 stateless preview digest/strong revision/원자 재검증을 사용한다.


## Issue #464 — Copy/Template 보존 확장

Copy `task-commands` 입력에만 optional boolean `acknowledgedMembershipExclusions`를 추가한다. 외부 explicit 제외 또는 외부 Summary 상속/source·새 destination effective 변화(미지정→상속 포함)가 있으면 omission/false에서409 TASK_COPY_MEMBERSHIP_REVIEW_REQUIRED이며 details에 source public Task IDs를 반환하고 revision/DB는 그대로다. 완전한 내부 remap에는 확인이 필요하지 않다. source/destination/revision이 바뀌면 UI 확인을 폐기하고 서버도 transaction 안에서 계획을 다시 계산한다. 새 preview API는 없으며 ack는 Assignment/완료/권한 잠금 우회가 아니다. partial/absent canonical membership snapshot은 INVALID_COPY_MEMBERSHIP_SNAPSHOT으로 fail-closed다.

Completed M이 C에 있으면 full E·모든 explicit source·모든 incident Dependency endpoint를 C 안에 포함하고 복제 후보의 E/P·명시·incident Link 역매핑 동일성을 검증한다. 실패는409 COMPLETED_MILESTONE_COPY_BOUNDARY_LOCKED이며 ack로 우회할 수 없다. destination 기존 완료 구조 변경은 COMPLETED_MILESTONE_STRUCTURE_LOCKED다. cheap source resolve→budget→Assignment→full plan 순서로 기존 unknown/foreign404 TASK_NOT_FOUND 및 TASK_LIMIT_EXCEEDED/Assignment 제한을 유지한다. 성공 canonical TaskMutationResponse/revision+1/ETag/operation은 기존대로다.

전체 Project Copy API shape는 불변이며 모든 membership FK를 새 Task UUID로 remap한다. 기존 resetProgress 정책, trusted historical completion inconsistency와 legacy mixed Link를 완전 보존하고 source revision/status/links/assignments는 불변이다. Template 내부 snapshot은 optional `memberships:[{taskExternalId,milestoneExternalId}]`를 저장하며 omission은 과거 미지정 snapshot이다. 외부 Template API shape는 불변이고 target resolve/type/unique/FK 검증 후 leaf/M progress0/not_started·Project planned로 원자 생성한다. malformed snapshot은 전체 rollback이다. Template 저장 권한은 source/session binding·revocation·expiry/authVersion을 재검증한다. Cut의 identity·명시 row 보존/상속 재파생은 기존 reparent 계약이다.


## Issue #430 — `task-commands` Cut/Reparent Dependency 경계

`POST /api/projects/{publicId}/task-commands`의 기존 `reparent` schema는 변경하지 않는다. Cut clipboard는 client 상태이며 실제 저장은 `reparent` 한 번으로 수행한다.

- source Task + descendants를 canonical subtree `C`로 계산한다.
- Link의 predecessor/successor가 모두 `C` 내부이면 parent 변경을 허용하고 기존 Link row/ID, endpoint, type, signed lag/lead를 그대로 유지한다.
- 정확히 한 endpoint만 `C` 내부인 incoming/outgoing boundary Link가 있으면 `409 UNSUPPORTED_SCHEDULE_STRUCTURE`로 전체 mutation을 거부한다.
- 양 endpoint가 모두 `C` 밖인 unrelated Link와 Paste anchor의 독립적인 Link는 before/after reparent 제한 사유가 아니다.
- `placement:"child"`가 linked leaf anchor를 Summary endpoint로 전환해야 하는 경우에는 기존 `UNSUPPORTED_SCHEDULE_STRUCTURE` 보호를 유지한다.
- same-parent sibling reorder의 #335 예외, cycle/Project/parent/revision/session/Origin/If-Match 검증과 성공 revision +1 / 실패 +0 원자성은 유지한다.

Frontend의 Context Menu Cut과 Ctrl/Cmd+X도 동일한 boundary 판정을 사용한다. Copy는 #378/#384의 별도 identity 복제 계약을 유지한다.

## Issue #384 — 여러 Copy source의 원자적 처리

`POST /api/projects/{publicId}/task-commands`의 Copy는 `{ "kind": "copy", "taskIds": ["<source-1>", "<source-2>"], "anchorTaskId": "<target>", "placement": "before|after|child" }`를 지원한다. 기존 `taskId` 하나도 호환하며 parser에서 `taskIds: [taskId]`로 정규화한다. 두 필드 동시 제출, source 누락·빈 배열·중복·잘못된 UUID·unknown field는 `400 INVALID_REQUEST`다. 입력 source ID는 ancestor 정리 전 최대 500개이고 기존 UTF-8 JSON body 32 KiB 제한을 유지한다. 최종 Task 수는 descendants를 포함하여 Project의 5000개 상한을 적용한다.

서버는 현재 Project canonical Task로 모든 source를 resolve하고 선택 ancestor가 있는 항목을 root에서 제거한다. 남은 root와 전체 자손을 중복 없이 canonical hierarchy preorder(각 family의 numeric sibling order)로 복사한다. 선택 배열 순서와 WBS 문자열 사전순은 정렬 기준이 아니다. 여러 root는 before/after/마지막 child 위치에 하나의 연속 block으로 삽입하고 subtree 내부 구조를 유지한다. Project 밖·존재하지 않는 source/anchor는 `404 TASK_NOT_FOUND`, stale If-Match는 `412 REVISION_MISMATCH`다.

전체 Copy 집합의 양쪽 endpoint가 포함된 Dependency만 새 Task/Link ID로 복제한다. 서로 다른 root 사이 관계도 포함하며 #378 type/lag·외부 관계 제외·Calendar 및 Dependency 재계산을 재사용한다. 원본 Baseline은 불변이고 복사본 Baseline은 기존 계약대로 null 초기화한다. Summary Baseline은 기존 파생 규칙이다. 물류 직접 연결을 자동 복제하지 않고 원본 연결은 보존한다. Resource/Group Assignment가 집합에 하나라도 있으면 `409 TASK_COPY_ASSIGNMENTS_UNSUPPORTED`로 전체 거부한다.

기존 descendant anchor Copy 호환을 유지하고 anchor가 집합 안이라는 이유로 새 제한을 만들지 않는다. child Paste의 Milestone parent 및 linked leaf→Summary 보호는 유지한다. 생성·root order·일정·Summary 파생·revision +1은 한 IMMEDIATE transaction이며 실패 시 부분 생성·revision +0으로 rollback한다. 응답 full canonical snapshot/changedTaskExternalIds와 단일 Cut/reparent 계약은 유지한다. scoped view는 client 표시 경계이며 서버 권한이나 별도 aggregate가 아니다.

## Issue #378 — `task-commands` Copy의 Dependency 계약

`POST /api/projects/{publicId}/task-commands`의 `kind: "copy"`는 source Task 또는 source subtree를 서버 canonical hierarchy에서 계산한다. 클라이언트가 Link 목록이나 신규 ID를 제출하지 않는다.

- 단일 입력의 `copySet = source + descendants`; 다중 입력은 normalized roots와 각 subtree의 union
- `internalLinks = links where predecessor ∈ copySet AND successor ∈ copySet`
- internal Link만 새 Task endpoint와 새 Link public ID로 생성한다.
- external→internal / internal→external Link는 생성하지 않는다.
- type과 signed lag/lead를 보존한다.
- source subtree에 Resource assignment가 있으면 기존 `TASK_COPY_ASSIGNMENTS_UNSUPPORTED` fail-closed 계약을 유지한다.
- `placement: "child"`가 linked leaf anchor를 Summary endpoint로 전환해야 하는 경우 기존 `UNSUPPORTED_SCHEDULE_STRUCTURE` 보호를 유지한다. linked anchor의 before/after 위치 사용은 허용한다.
- Copy 전체는 edit session, Origin, strong If-Match, Project 격리와 단일 SQLite transaction을 사용하고 성공 시 Project revision을 정확히 1 증가시킨다.
- 성공 응답은 기존 canonical `tasks[]`와 `links[]` 전체를 반환한다. 복제된 Link는 `links[]`에서 새 ID/new endpoint로 확인하며 별도 client-generated Link metadata는 사용하지 않는다.


> **Issue #8 전송 정책:** production 기본값은 HTTPS다. `ALLOW_INSECURE_HTTP=true`와 canonical HTTP `APP_BASE_URL`을 함께 설정한 내부망은 production HTTP도 지원한다. 시작·readiness·공유 URL·모든 인증 경로는 같은 정책을 사용한다. `SESSION_COOKIE_SECURE`는 미사용 예약값이며 제거했다. HTTP에서는 `mastergantt_edit`, HTTPS production에서는 `__Host-mastergantt_edit; Secure`를 사용하고 HttpOnly·SameSite=Strict·Path=/·TTL 및 Domain 미설정을 유지한다. 아래 과거 검증 이력의 HTTPS-only 표현은 당시 기준이다. 현재 운영·전환 절차는 [HTTP_OPERATION](HTTP_OPERATION.md)을 따른다.


## 1. 문서 상태와 경계

이 문서는 REST API 계약이다. W04의 Project 생성·직접 Readonly 조회, W05의 edit session lifecycle과 Project 보호 mutation, W06의 pure Calendar/Leaf Scheduling을 기반으로 W07에서 root Leaf Task/Milestone CRUD를 연결했다. W24는 Project 영구 삭제와 명시적 Task→Summary 전환을 포함한 child hierarchy mutation을 추가한다. Issue #54는 Project 생성/복사와 조회 DTO에 표시용 Owner(`ownerName`)를 추가한다. Link 범위는 Repository CRUD foundation뿐이며 외부 Link route와 FS 재계산은 W09까지 제공하지 않는다. 완료 범위와 검증은 W07/W24 검증 기록과 Calendar/Hierarchy/Import/Export 후속 작업 상태를 함께 본다.

```text
Route Handler
  → Service (authorization, validation, concurrency, transaction orchestration)
    → Scheduling Domain Engine (pure calculation)
    → Repository
      → SQLite
```

Route Handler 안에 SQL이나 일정 알고리즘을 두지 않는다. Client preview나 `canEdit` UI 상태는 mutation 권한의 근거가 아니며, 모든 mutation에서 server가 Project edit session을 다시 검증한다. `ownerName`은 표시용 Project 메타데이터이며 인증 또는 편집 권한 주체가 아니다.

## 2. 공통 규약

### URL과 식별자

- API prefix는 `/api`이다.
- Project는 DB integer ID가 아니라 canonical UUID `publicId`로 지정한다.
- Task CRUD URL은 server-generated UUID `taskId`, Link는 UUID `linkId`로 지정한다. `externalId`는 별도 업무 ID이며 JSON parent/dependency/batch 참조에 사용한다. UUID를 알아도 URL Project scope를 검사한다.
- Password, session token, CSRF token 등 secret은 URL, query string, response body에 넣지 않는다.
- Project browser URL은 `/projects/{publicId}`이다.

### Media type과 date

- 일반 request/response는 `application/json; charset=utf-8`이다.
- Domain date는 `YYYY-MM-DD`이며 time 또는 timezone suffix를 허용하지 않는다.
- Timestamp는 UTC ISO 8601이다.
- `start`는 mutation/import 입력에서 사용자가 요청한 시작일이다. 조회 결과는 이를 `requestedStart`로 반환하고 계산 결과 `start`, `end`와 구분한다.
- 계산 `end`는 inclusive date이다.

### Response envelope

성공:

```json
{
  "data": {}
}
```

실패:

```json
{
  "error": {
    "code": "REVISION_MISMATCH",
    "message": "Project changed. Reload and retry.",
    "details": [],
    "requestId": "server-generated-id"
  }
}
```

`details`는 입력 path, 안정 오류 code, 관련 external ID 등 사용자가 수정할 정보만 포함한다. SQL, stack, password/hash/session, filesystem path는 포함하지 않는다.

### Health endpoints

- `GET /api/health/live`: process와 HTTP router 생존만 확인하며 DB를 열지 않는다. 성공은 `200 { "status": "ok" }`다.
- `GET /api/health/ready`: Node runtime에서 canonical `APP_BASE_URL`, production DB path, application DB 연결, `SELECT 1`, `foreign_keys=1`, 최신 migration의 version/name/checksum ledger 일치를 확인한다. 성공은 `200 { "status": "ok" }`, 실패는 내부 URL·경로·SQL·driver 오류를 숨긴 `503 { "status": "unavailable" }`다. Probe는 DB를 생성하거나 migration하지 않는다.
- 두 응답은 `Cache-Control: no-store`이고 state를 변경하지 않는 public-read다. Docker/Compose와 registry image smoke는 readiness를 사용한다.

### Project revision / ETag

Project schedule 전체를 하나의 aggregate로 보고 `projects.revision`을 사용한다.

Issue #138부터 Project 상태 코드는 `planned`(예정), `in_progress`(진행 중), `completed`(완료)다. DB와 API는 이 코드만 사용하며 UI가 한국어 표시명을 결정한다. 기존 Project는 migration 시 `in_progress`로 이관하고 새 Project 및 복사본의 기본 상태는 `planned`다. 상태 변경에는 별도 전환 제약을 두지 않는다.

- Project snapshot과 mutation 성공 응답은 `ETag: "<revision>"` 및 body의 `revision`을 반환한다.
- Password rotation의 204 응답은 body가 없는 예외이며 새 revision은 ETag로 전달한다.
- Project 생성, unlock/logout을 제외한 모든 Project mutation은 `If-Match: "<revision>"`가 필수다.
- Header 누락은 `428 PRECONDITION_REQUIRED`, DB 최신 revision과 불일치는 `412 REVISION_MISMATCH`이다.
- Revision 비교, write, 일정 재계산 결과 저장, revision 증가는 같은 transaction에서 처리한다.
- Import preview는 `baseRevision`을 반환하고 commit은 그 revision을 `If-Match`로 다시 제출한다.
- Preview는 authenticated non-mutating POST다. Session·Origin은 필수지만 If-Match는 요구하지 않고 DB/revision을 변경하지 않는다.

### Canonical schedule mutation response

Project metadata, calendar, task, link, task batch, import commit처럼 schedule aggregate를 바꾸는 모든 성공 응답은 부분 row 또는 서로 다른 변형 대신 최신 canonical full snapshot을 반환한다.

```json
{
  "data": {
    "project": {
      "publicId": "2fd0c93f-cd37-4b68-9f09-412239d99c79",
      "name": "Plant Expansion",
      "description": "Phase 1 schedule",
      "status": "completed",
      "ownerName": "Production Engineering",
      "revision": 8,
      "calendar": {
        "timezone": "Asia/Seoul",
        "weekendDays": [6, 0],
        "holidays": []
      }
    },
    "tasks": [],
    "links": [],
    "warnings": [],
    "operation": {
      "kind": "taskBatch",
      "changedTaskExternalIds": [],
      "deletedTaskExternalIds": [],
      "deletedLinkIds": []
    }
  }
}
```

`operation`의 detail은 operation별로 달라도 `project/tasks/links/warnings` shape은 바꾸지 않는다. 배열 순서는 저장된 hierarchy/sibling 순서와 안정적인 Link 순서를 따른다. Response `ETag`은 body revision과 같다. 이 정책은 초기 소규모 Project에 맞춘 것이며 측정 없이 부분 patch protocol로 바꾸지 않는다. Issue #54 이전 데이터는 `ownerName: null`로 조회될 수 있으며 UI는 이를 `미지정`으로 표시한다.

#### Calendar exception 이름 projection — Issue #315

Canonical Project snapshot의 `project.calendar.exceptions[]`는 Effective Project Calendar의 날짜별 예외를 반환하며, 현재 서버 응답은 표시용 복수 이름 projection인 `names`를 포함할 수 있다.

```json
{
  "date": "2026-12-25",
  "dayType": "NON_WORKING",
  "name": "기독탄신일",
  "names": ["기독탄신일", "회사 휴무"]
}
```

- `name`은 기존 단일 이름 호환 projection을 유지한다.
- `names`는 같은 날짜에 저장된 의미 있는 Project-level 이름을 trim한 뒤 빈 값을 제외하고, 중복을 제거한 deterministic 정렬 결과다.
- `names`는 표시 metadata이며 Scheduling의 날짜별 effective `dayType` 또는 working-day 계산을 추가로 변경하지 않는다.
- `dayType: "NON_WORKING"`인 항목의 이름은 휴일/비근무 사유로 표시할 수 있다. `dayType: "WORKING"`의 이름은 근무 override 사유일 수 있으므로 휴일명으로 해석하면 안 된다.
- 오래된 fixture/client 호환을 위해 TypeScript 계약에서는 `exceptions`와 `names`가 optional이지만, 현재 canonical server snapshot은 materialized exception 정보를 제공한다.
- `holidays[]`는 기존 non-working holiday 호환 projection이며, 복수 source 이름이 필요한 새 UI는 `exceptions[].names`를 우선 사용한다.


## 3. 권한 모델

| Operation | Session 필요 | 비고 |
|---|---:|---|
| Project 생성 | 아니오 | 기존 Project가 없으므로 예외. Same-Origin 및 강한 rate limit 필수 |
| Project direct read | 아니오 | URL 보유자는 전체 일정 read 가능; 링크가 기밀성을 뜻하지 않음 |
| Project 목록 discovery | 아니오 | D02 승인: 앱 접속자 전체에게 공개 summary만 반환, 편집 권한 부여 없음 |
| Unlock | 아니오 | Password 검증 후 Project-scoped edit session 발급 |
| Metadata/calendar/task/link 변경 | 예 | Project와 session binding을 server에서 확인 |
| Import preview/commit | 예 | CPU abuse 방지 및 편집 workflow 일관성을 위해 preview도 요구 |
| Excel export | 아니오 | Project read와 같은 공개 범위. 별도 rate/size limit 적용 |
| SVG/PNG Gantt export | 아니오 | Project read와 같은 공개 범위. SVG endpoint에 Origin/If-Match/크기 제한 적용 |

Project create는 권한 우회가 아니라 독립 bootstrap operation이다. W04는 정확한 `Origin`, UTF-8 JSON content type, 32 KiB 실제/선언 크기, strict 입력과 process-global 5회/1시간 fail-closed limit을 적용한다. Trusted client IP 경계가 아직 없으므로 forwarded header를 신뢰하지 않는다. 성공 시 생성한 Project에 대한 edit session을 같은 응답에서 발급한다. Proxy/IP 기반 persistent protection은 D03/W16에서 확정한다.

## 4. Project와 Session API

### `POST /api/projects`

Project를 만들고 최초 edit session을 발급한다.

입력은 unknown field를 거부한다. `name`은 trim 후 1–200 Unicode code point, `ownerName`은 trim 후 1–100 Unicode code point로 필수이며 표시용 메타데이터일 뿐 계정/권한과 연결하지 않는다. `description`은 원문을 보존하며 0–4,000 code point, `editPassword`는 trim/정규화 없이 1~12 Unicode code point다. 선택적 `status`는 세 코드값만 허용하고 생략하면 `planned`다. `null`이나 알려지지 않은 상태는 `400 INVALID_REQUEST`다. JSON body 상한은 32 KiB다.

```json
{
  "name": "Plant Expansion",
  "ownerName": "Production Engineering",
  "description": "Phase 1 schedule",
  "status": "planned",
  "editPassword": "user-provided-password"
}
```

성공은 `201 Created`, `Location: /projects/{publicId}`, session `Set-Cookie`, 다음 형태의 응답을 반환한다. Project row, `ownerName`, password derived material, 최초 edit session은 하나의 write transaction에서 저장되며 어느 단계가 실패해도 전체 rollback한다.

```json
{
  "data": {
    "project": {
      "publicId": "2fd0c93f-cd37-4b68-9f09-412239d99c79",
      "name": "Plant Expansion",
      "description": "Phase 1 schedule",
      "status": "planned",
      "ownerName": "Production Engineering",
      "revision": 1,
      "calendar": {
        "timezone": "Asia/Seoul",
        "weekendDays": [6, 0],
        "holidays": []
      }
    },
    "permission": "edit"
  }
}
```

Password는 응답하거나 log에 남기지 않는다. UUID collision은 unique constraint 기준으로 제한 횟수만 재생성한다.

### `GET /api/projects`

D02 사용자 승인에 따라 앱 접속 가능한 모든 사용자에게 전체 목록을 제공한다. Session은 필요하지 않으며 `200 OK`, `Cache-Control: private, no-store`를 반환한다. 응답은 `{ "data": { "projects": [] } }` 형식이며 각 항목은 `publicId`, `name`, `description`, `status`, `ownerName`, `createdAt`, `updatedAt`을 포함한다. 모든 상태를 반환하고 Project List가 기본 상태 필터(`planned + in_progress`)와 검색 조건을 함께 적용한다. 기존 Project의 Owner가 없으면 `ownerName`은 `null`이다. 최신 `updatedAt` 내림차순과 안정적인 동률 정렬을 적용한다. 내부 DB ID, password/hash/salt, session/token과 일정 상세는 포함하지 않는다.

DB가 비어 있으면 빈 배열을 반환한다. DB 실패는 공통 sanitized API 오류로 처리하며 빈 목록 성공으로 숨기지 않는다. 이 GET은 session 발급 또는 편집 권한 변경을 수행하지 않는다. 기존 W04의 `405` 비활성 정책은 W23에서 대체했다.

### `GET /api/projects/{publicId}`

Readonly schedule snapshot을 반환한다. Project가 없거나 `publicId`가 canonical lowercase UUID v4가 아니면 동일한 `404 PROJECT_NOT_FOUND`이다. Cookie 유무와 관계없이 `permission: "readonly"`만 반환하며, UI는 W05의 session-current endpoint로 edit 표시를 별도 동기화한다. Mutation은 표시 상태와 무관하게 server에서 다시 인증한다. `ownerName`은 표시 전용이며 편집 session 여부에 영향을 주지 않는다.

```json
{
  "data": {
    "project": {
      "publicId": "2fd0c93f-cd37-4b68-9f09-412239d99c79",
      "name": "Plant Expansion",
      "description": "Phase 1 schedule",
      "status": "in_progress",
      "ownerName": "Production Engineering",
      "revision": 7,
      "calendar": {
        "timezone": "Asia/Seoul",
        "weekendDays": [6, 0],
        "holidays": [{ "date": "2026-09-21", "name": "Company holiday" }]
      }
    },
    "tasks": [],
    "links": [],
    "permission": "readonly"
  }
}
```

초기 Gantt snapshot은 consistency를 위해 task/link를 한 번에 반환한다. Project 규모 상한을 적용하고 측정 없이 pagination을 추가하지 않는다.

### `POST /api/projects/{sourcePublicId}/copy`

서버에 저장된 원본 Project의 일정·계층·의존관계·휴일을 새 Project로 독립 복사한다. 브라우저 snapshot을 복사 payload로 보내지 않으며, 실제 원본 데이터는 같은 DB transaction 안에서 다시 읽는다.

원본 Project의 **유효한 edit session**, exact same-origin `Origin`, 강한 단일 `If-Match: "<source revision>"`가 필요하다. Project 생성과 동일한 process-global 생성 rate limit 및 password KDF 동시 실행 제한을 적용한다. JSON body는 기존 bounded JSON 정책을 따르고 unknown field를 거부한다.

```json
{
  "name": "Plant Expansion (복사본)",
  "ownerName": "Production Engineering",
  "description": "Next planning cycle",
  "editPassword": "new-project-password",
  "resetProgress": false
}
```

- `name`: 기존 Project 생성과 동일하게 trim 후 1–200 Unicode code point.
- `ownerName`: trim 후 1–100 Unicode code point의 필수 표시용 Owner. 계정 또는 권한 식별자가 아니다.
- `description`: 0–4,000 Unicode code point, 원문 보존.
- 복사본의 `status`는 원본 상태와 관계없이 `planned`다. Copy 입력에서 status를 받지 않는다.
- `editPassword`: 새 Project 전용 비밀번호. 원본 password hash/salt/KDF record를 복사하지 않는다.
- `resetProgress`: 선택값이며 기본 `false`. `true`이면 leaf task/milestone progress를 0으로 만들고 summary progress를 계층 규칙으로 재집계한다.

Password hashing은 write transaction 밖에서 수행한다. 이후 `IMMEDIATE` transaction 안에서 원본 session의 Project binding, authVersion, expiry/revocation과 원본 revision을 다시 검사하고 Project/Owner/Task/Link/Holiday/새 edit session 및 공정·설비·시스템·역할·태스크연결·리소스배정을 한 번에 원자적으로 복제한다. 중간 실패 시 전체 rollback한다. 새 Project/Task/Link 및 물류 마스터의 내부·공개 ID는 새로 발급하며 Task `externalId`, 계층/sibling order, Link 관계, 날짜/기간, Project 휴일, 공정 트리 계층, 설비 수량, 시스템 연계를 보존한다. 글로벌 리소스(담당자) ID는 동일 참조를 유지한다. 원본 Project의 revision과 일정은 변경하지 않는다.

성공은 `201 Created`, `Location: /projects/{newPublicId}`, `ETag: "1"`, `Cache-Control: private, no-store`와 새 Project에 binding된 edit-session `Set-Cookie`를 반환한다. 현재 root cookie 정책상 성공 후 브라우저의 편집 session 대상은 새 Project로 전환된다.

```json
{
  "data": {
    "project": {
      "publicId": "new-project-uuid",
      "name": "Plant Expansion (복사본)",
      "description": "Next planning cycle",
      "status": "planned",
      "ownerName": "Production Engineering",
      "revision": 1,
      "calendar": {
        "timezone": "Asia/Seoul",
        "weekendDays": [6, 0],
        "holidays": []
      }
    },
    "tasks": [],
    "links": [],
    "assignments": [],
    "logistics": {
      "processes": [],
      "equipment": [],
      "systems": [],
      "systemLinks": [],
      "taskEquipmentLinks": [],
      "taskSystemLinks": []
    },
    "permission": "edit",
    "operation": {
      "kind": "projectCopy",
      "sourcePublicId": "source-project-uuid",
      "sourceRevision": 7,
      "counts": {
        "tasks": 0,
        "links": 0,
        "holidays": 0,
        "assignments": 0,
        "processes": 0,
        "equipment": 0,
        "systems": 0
      }
    },
    "warnings": []
  }
}
```

주요 오류는 다음과 같다. 공통 sanitized error envelope와 `requestId` 규약을 그대로 따른다.

- `400 INVALID_REQUEST`: strict body 또는 `If-Match` 형식 오류
- `401 EDIT_SESSION_REQUIRED`: 원본 edit session 없음·만료·회수·authVersion 불일치
- `403 ORIGIN_NOT_ALLOWED`: 허용되지 않은 Origin
- `404 PROJECT_NOT_FOUND`: 원본 Project 없음 또는 비정상 publicId
- `412 REVISION_MISMATCH`: 확인한 원본 revision 이후 일정이 변경됨
- `409 PERSISTED_SCHEDULE_INVALID`: 저장된 원본 일정/계층/Link가 복사 가능한 canonical 상태가 아님
- `428 PRECONDITION_REQUIRED`: `If-Match` 누락
- `429 RATE_LIMITED`: Project 생성 rate limit 또는 password KDF capacity 초과

### `PATCH /api/projects/{publicId}`

Edit session, exact same-origin `Origin`, 강한 단일 `If-Match: "<positive revision>"`가 필요하다. strict JSON object에서 `name`, `description`, `status` 중 하나 이상을 변경할 수 있다. `status`만 포함한 PATCH도 허용하며 세 코드값 외의 문자열과 `null`을 거부한다. Empty object, unknown field, weak/bare/wildcard/multiple ETag도 거부한다. Issue #54의 `ownerName`은 현재 생성/복사 시점 표시 metadata이며 이 PATCH의 mutable allowlist에는 포함하지 않는다. 성공 시 revision이 정확히 1 증가하며 다음 canonical full snapshot을 반환한다.

```json
{
  "name": "Plant Expansion — Revised",
  "description": "Updated scope",
  "status": "completed"
}
```

```json
{
  "data": {
    "project": { "publicId": "...", "name": "...", "description": "...", "status": "completed", "ownerName": "Production Engineering", "revision": 8, "calendar": { "timezone": "Asia/Seoul", "weekendDays": [6, 0], "holidays": [] } },
    "tasks": [],
    "links": [],
    "warnings": [],
    "operation": {
      "kind": "projectMetadata",
      "changedFields": ["name", "description", "status"]
    }
  }
}
```

응답에는 UI permission을 넣지 않는다. UI는 snapshot과 `GET .../edit-sessions/current`를 분리해 동기화하고 서버는 write transaction 안에서 session과 revision을 최종 재검증한다.

### `DELETE /api/projects/{publicId}`

Project 전체를 삭제하는 보호 mutation이다. 정확히 일치하는 `Origin`, URL Project에 유효한 edit session, 강한 단일 `If-Match: "<positive revision>"`가 모두 필요하다. Request body는 사용하지 않는다. 성공하면 `204 No Content`, `Cache-Control: private, no-store`를 반환하고 현재 단일 edit-session Cookie를 만료한다. 삭제된 resource에는 새 revision이 없으므로 ETag를 반환하지 않는다.

Service는 `IMMEDIATE` transaction 안에서 session의 token digest, Project binding, auth version, strict expiry와 현재 revision을 다시 확인한 후 Project row를 삭제한다. Schema의 Project-scoped foreign key cascade로 holiday, task, dependency, 모든 edit session도 같은 transaction에서 제거한다. 다른 Project의 행은 변경하지 않는다. Cascade나 다른 DB 단계가 실패하면 전체 삭제를 rollback한다.

Canonical 형식이 아니거나 존재하지 않는 `publicId`는 동일한 `404 PROJECT_NOT_FOUND`다. Cookie 없음·malformed·expired·revoked·auth-version 불일치 및 다른 Project 소유 Cookie는 `401 EDIT_SESSION_REQUIRED`, stale revision은 `412 REVISION_MISMATCH`로 처리하며 어떤 경우에도 부분 삭제하지 않는다. 삭제는 복구 기능을 제공하지 않는 영구 작업이므로 UI는 Project 이름을 포함한 명시적 사용자 확인을 거친다.

### 작업 캘린더 API — Issue #57

Issue #57부터 Project Calendar는 단일 holiday 교체 endpoint가 아니라 **국가 규칙 + Custom 근무/휴무 날짜 예외 + materialized date exception** 계약을 사용한다. 이전 설계 문서의 `PUT /api/projects/{publicId}/calendar`는 구현 API가 아니며 아래 endpoint로 대체한다.

#### `GET /api/work-calendars/countries`

지원 국가와 fixture metadata를 공개 조회한다. 현재 지원 코드는 `KR/CN/VN/PH/TH/MX/US`, 최초 지원 연도는 **2026년**이다. 응답에는 국가 표시명, `supportedYears`, `sourceVersion`, `sourceUrl`이 포함된다. 런타임 외부 공휴일 API를 호출하지 않는다.

#### `GET /api/projects/{publicId}/work-calendar`

Project edit session이 필요하다. 현재 Project의 Calendar rule과 Project 일정 계산에 적용되는 materialized date를 반환한다. 성공 시 `ETag: "<projectRevision>"`과 `Cache-Control: private, no-store`를 반환한다. Resource Group/Resource 개인 휴무 사유를 public readonly snapshot에 노출하지 않기 위해 이 endpoint는 편집 세션 read 정책을 사용한다.

응답 핵심 형태:

```json
{
  "data": {
    "projectRevision": 7,
    "rules": [
      {
        "id": "rule-uuid",
        "kind": "COUNTRY",
        "name": "대한민국 공휴일",
        "countryCode": "KR",
        "targetType": "PROJECT",
        "targetId": null,
        "scope": "FULL_PROJECT",
        "effectiveFrom": null,
        "effectiveTo": null,
        "sourceVersion": "KR-2026-law-2026-05-11"
      }
    ],
    "projectDates": [],
    "customDates": []
  }
}
```

#### `POST /api/projects/{publicId}/work-calendar/preview`

저장하지 않고 후보 Calendar를 materialize하고 일정 영향을 계산한다. **exact same-origin Origin, 유효한 edit session, `If-Match: "<revision>"`가 모두 필요**하다. Preview도 stale revision이면 `412 REVISION_MISMATCH`로 거부한다.

입력은 다음 두 집합이다.

```json
{
  "countryRules": [
    {
      "countryCode": "KR",
      "scope": "FULL_PROJECT",
      "effectiveFrom": null,
      "effectiveTo": null
    },
    {
      "countryCode": "VN",
      "scope": "DATE_RANGE",
      "effectiveFrom": "2026-04-01",
      "effectiveTo": "2026-09-30"
    }
  ],
  "customDates": [
    {
      "name": "회사 창립기념일",
      "date": "2026-08-16",
      "targetType": "PROJECT",
      "targetId": null,
      "dayType": "NON_WORKING"
    }
  ]
}
```

Issue #261: `customDates[].dayType`은 `NON_WORKING | WORKING`이다. 기존 입력의 누락값은 `NON_WORKING`으로 정규화한다. `RESOURCE_GROUP/RESOURCE`는 두 값을 허용하고 `PROJECT`의 CUSTOM `WORKING`은 `400 INVALID_WORK_CALENDAR`로 거부한다. GET의 `data.customDates[]` 및 Preview/PUT의 `data.calendar.customDates[]`는 `{id,name,date,targetType,targetId,dayType}` canonical DTO를 반환한다. 국가 rule은 여러 dayType 날짜를 포함할 수 있으므로 rule-level dayType을 추가하지 않는다.

Preview 응답은 후보 rule/date와 함께 `changedTasks`, `manualConflicts`, `resourceExceptionEffects`를 반환한다. Issue #68부터 저장된 `FS/lag=0` Dependency가 있으면 후보 Calendar로 Leaf base 일정을 계산한 뒤 Dependency DAG forward-pass와 Summary 집계를 같은 서버 Scheduling Domain에서 수행한다. `changedTasks[].reasons`는 `CALENDAR | DEPENDENCY | SUMMARY`를, `dependencyPredecessorExternalIds`는 해당 FS lower bound를 만든 선행 작업을 표시한다. Manual 후행이 새 FS bound를 만족하지 못하면 Preview에는 `reason: "DEPENDENCY"`가 포함되고 저장은 `409 MANUAL_DEPENDENCY_CONFLICT`로 전체 거부한다.

`resourceExceptionEffects[]`는 Resource/Group CUSTOM 입력별로 `{ruleId,customDateIndex,date,dayType,targetType,targetId,effect,warningCode,affectedResources}`를 반환한다. `customDateIndex`는 요청 `customDates[]` 위치다. `affectedResources[]`는 `{resourceId,resourceName,beforeDayType,effectiveDayType,effect,winningLayer,winningSources}`이며, `winningSources[]`는 기존 `WorkCalendarDateSourceDto`와 같은 source 목록이다.

- `CHANGED | NO_EFFECT`는 **바로 위 계층 결과 대비** 해당 예외의 효과다. 더 구체적인 Resource 예외에 가려져도 Group 효과는 CHANGED일 수 있으며, 최종 상태는 `effectiveDayType`과 `winningLayer/winningSources`로 확인한다.
- `winningLayer` 계약은 `BASE | PROJECT | RESOURCE_GROUP | RESOURCE`이며 현재 Resource/Group effect의 최종 승자는 명시적 Resource/Group source다.
- 하나라도 영향 Resource의 상태를 바꾸면 입력별 `CHANGED`, 모두 같으면 `NO_EFFECT`다. 후자는 dayType에 따라 `REDUNDANT_WORKING_EXCEPTION | REDUNDANT_NON_WORKING_EXCEPTION` warning을 반환하고 저장을 허용한다. 구성원이 없는 그룹은 `affectedResources: []` 및 `NO_EFFECT`로 응답하므로 UI는 대상 리소스 없음도 안내한다.
- 같은 level의 같은 dayType은 한 번 적용하면서 모든 source를 보존한다. 반대 dayType은 Resource 예외로 가려져도 오류다. 구성원이 없는 동일 Group target 내부 충돌도 거부한다.

#### `PUT /api/projects/{publicId}/work-calendar`

Preview와 같은 입력을 저장한다. exact same-origin Origin, edit session, `If-Match`가 필요하다. Server는 Client가 계산한 휴일 목록을 authority로 신뢰하지 않고 국가 fixture와 Custom 입력을 다시 검증한다.

하나의 SQLite `IMMEDIATE` transaction에서 session/revision 재검증 → 후보 Calendar materialize 및 Resource same-level 충돌 검사 → Manual conflict 검사 → rule/date 전체 교체 → Auto/Summary 일정 재계산 → Project revision **정확히 1 증가** 순으로 처리한다. 실패 시 Calendar와 Task를 부분 저장하지 않는다. 성공 응답은 Preview shape에 새 `projectRevision`을 포함하며 UI는 canonical Project snapshot을 다시 조회해 기존 Gantt instance에 반영한다.

주요 오류:

- `400 INVALID_WORK_CALENDAR`: 잘못된 국가/대상/범위/날짜/입력 구조
- `401 EDIT_SESSION_REQUIRED`: 편집 세션 없음·만료·불일치
- `403 ORIGIN_NOT_ALLOWED`: Origin 불일치
- `409 CALENDAR_EXCEPTION_CONFLICT`: Project level 동일 날짜의 WORKING/NON_WORKING 충돌
- `409 RESOURCE_CALENDAR_EXCEPTION_CONFLICT`: 동일 Resource에 적용되는 Group 또는 Resource level 동일 날짜의 반대 dayType 충돌
- `409 MANUAL_TASK_CALENDAR_CONFLICT`: Manual Task가 후보 Calendar 자체와 충돌
- `409 MANUAL_DEPENDENCY_CONFLICT`: Manual Task가 후보 Calendar 적용 후 FS lower bound를 위반
- `409 DEPENDENCY_CYCLE`: 저장된 Dependency graph에 cycle 존재
- `409 UNSUPPORTED_SCHEDULE_STRUCTURE`: 저장된 Dependency endpoint/관계가 지원 범위를 벗어남
- `412 REVISION_MISMATCH`: stale Project revision
- `422 COUNTRY_CALENDAR_UNAVAILABLE`: 요청 연도의 검증된 국가 fixture가 없음
- `428 PRECONDITION_REQUIRED`: `If-Match` 누락

충돌 오류는 공통 `error.details[] = {path,code,message}` 계약을 사용한다. `date`, `layer`, `resourceId`, 반복 `groupIds/ruleIds`, `rules.<ruleId>` source별 설명을 제공한다. 빈 그룹은 `resourceId` 설명이 `대상 리소스 없음`이다. 편집권한을 확인한 Calendar API는 rule name을 포함할 수 있지만 글로벌 Catalog membership API의 설명은 타 Project 사유를 노출하지 않고 rule ID만 제공한다.

Project Task 일정에는 `PROJECT` 대상 Calendar만 적용한다. Resource workload는 `Project < Resource Group < Resource` 순서의 명시적 근무/휴무 override를 M/D, M/M 분자, 일별 allocation과 과투입 판정에 사용하며 Task start/end/duration을 이동시키지 않는다.

글로벌 `PUT /api/resource-groups/{groupId}/members`도 결과 membership의 same-level 불변조건을 **모든 Project**에서 검사한다. 배정이 없는 Project 및 비활성 Resource도 포함한다. 관리자 세션/Origin/카탈로그 If-Match 계약은 유지하며 충돌이면 위 `409`를 반환하고 membership, catalog revision, Project revision은 모두 원상태다. 성공한 실제 membership 변경은 catalog revision만 정확히 1 증가시킨다.

### `POST /api/projects/{publicId}/edit-sessions`

```json
{ "editPassword": "user-provided-password" }
```

성공은 `204 No Content`와 HttpOnly Cookie를 발급한다. 실패는 Project 존재 여부나 password mismatch를 구분하지 않는 일반 `401 INVALID_CREDENTIALS`를 반환한다. Rate limit을 적용한다.

입력은 32 KiB UTF-8 JSON 상한과 strict `{ editPassword }` 계약을 사용한다. 로그인 candidate는 최소 길이로 사전 거부하지 않아 짧거나 빈 잘못된 값도 일반 credential 검증 경계를 통과하며 UTF-8 1,024 bytes를 초과할 수 없다. Unknown Project와 손상 credential에도 지원 profile의 dummy scrypt를 수행한다. W05 개발 경계는 forwarded client IP를 신뢰하지 않고 process-global 50회/15분과 canonical Project별 10회/15분을 함께 적용한다. Project key 저장은 최대 1,024개로 제한하며 capacity 초과는 fail closed한다. Persistent proxy limiter는 D03/W16 범위다.

### `GET /api/projects/{publicId}/edit-sessions/current`

Frontend가 unlock 표시를 동기화하는 선택 endpoint이다. 유효하면 `{ "data": { "permission": "edit", "expiresAt": "..." } }`, 아니면 `{ "data": { "permission": "readonly" } }`를 반환한다. Token 자체는 반환하지 않는다. Canonical Project가 없으면 direct read와 같은 404이고, missing/malformed/unknown/expired/revoked/auth-version mismatch/wrong-project Cookie는 존재하는 Project에서 Readonly다. 이 GET은 session 사용 시각, TTL, Cookie, DB를 변경하지 않는다.

### `DELETE /api/projects/{publicId}/edit-sessions/current`

Exact same-origin `Origin`이 필요하다. 현재 Project에 binding된 session은 revoke하고 같은 name/path/security 속성의 만료 Cookie를 내려 보낸다. Malformed 또는 DB에 없는 token은 안전하게 Cookie를 만료할 수 있고, Cookie가 없어도 성공한다. 전역 `Path=/` Cookie가 다른 Project의 유효 session임을 확인한 경우에는 그 session을 revoke하지 않고 Cookie도 지우지 않는다. Logout은 idempotent하게 `204`를 반환한다.

### `PUT /api/projects/{publicId}/edit-password`

현재 edit session, `If-Match`, `newEditPassword`가 필요하다. 새 salt/hash를 저장하고 auth_version과 revision을 증가시키며 기존 session을 모두 revoke한다. 같은 transaction에서 호출자에게만 새 random session을 발급한다. 성공은 204 No Content, 새 ETag와 Set-Cookie다. 호출자는 새 Cookie로 편집을 유지하고 다른 이전 session은 거부된다. 원문 password는 DB/log/response에 남기지 않는다.

새 password는 생성과 같은 1~12 Unicode code point 정책을 사용하며 문자 종류 조합은 강제하지 않는다. 저비용 Origin/input/session/If-Match precheck 뒤 scrypt는 transaction 밖에서 수행하고, 즉시 write transaction에서 session을 먼저, revision을 다음으로 최종 확인한다. 새 credential·`auth_version + 1`·`revision + 1`·전체 revoke·호출자 새 session 중 하나라도 실패하면 모두 rollback한다.

## 5. Task 표현과 API

현재 root 및 nested `task | milestone | summary` 생성과 명시적 첫-child 생성에 따른 Task→Summary 전환을 공개한다. Create 요청은 API용 `parentTaskId`를 받고 snapshot은 안정적인 `parentExternalId` 관계를 반환한다. Summary 일정은 Scheduling Engine이 계산하며 이름만 직접 변경할 수 있다. Reorder는 아래 task-commands, atomic task-batch는 task-batch endpoint 계약을 따른다. WBS 응답 필드는 해당 절을 따른다. W24 당시 Link mutation과 FS 재계산은 W09 후속 범위였으며, 현재는 Issue #200의 FS/SS/FF/SF 및 signed lag Link 계약과 Issue #258의 연결 Task 일정 재계산 계약을 따른다. Task 생성·삭제·Indent/Outdent/Convert 등은 기존 명령별 Dependency 보호를 유지한다. **Issue #430부터 Cut-Paste에 대응하는 cross-parent `reparent`는 source subtree 내부 Dependency만 존재하면 허용하고 경계를 넘는 incoming/outgoing Link가 있으면 `409 UNSUPPORTED_SCHEDULE_STRUCTURE`로 거부한다.** Issue #258부터 일반 Task/Milestone의 필드 PATCH는 관계 유무와 무관하게 아래 필드별 계약으로 허용한다. 프로젝트의 다른 Task에만 Link가 있는 경우에는 mutation을 허용하고 기존 Link를 canonical snapshot에 그대로 보존한다.

### Task response

```json
{
  "externalId": "ACT-100",
  "name": "Foundation",
  "type": "task",
  "scheduleMode": "auto",
  "taskId": "f6760712-5649-4edc-9781-5df172e27e88",
  "requestedStart": "2026-09-11",
  "start": "2026-09-15",
  "end": "2026-09-16",
  "duration": 2,
  "progress": 25,
  "description": "Foundation work",
  "url": "https://intranet.example/tasks/ACT-100",
  "parentExternalId": null,
  "siblingOrder": 0
}
```

- 일반 task duration은 정수 `>= 1`, milestone은 `0` 및 `start=end`이다.
- Summary의 requestedStart는 null, scheduleMode는 auto이며 start/end/duration/progress/WBS는 Scheduling Engine 결과다. Summary mode 생략은 auto로 정규화하고 manual은 거부한다. W24 API는 Summary와 parent 관계를 공개하지만 WBS 필드는 아직 HTTP DTO에 추가하지 않는다.
- Summary span duration은 descendant leaf의 최소 start부터 최대 end까지의 working-day 수이며 자식 duration 합이 아니다.
- Summary progress는 일반 descendant task의 duration-weighted finite 0..100 값이며 계산/저장 단계에서 반올림하지 않는다. 일반 task가 하나도 없는 milestone-only summary 정책은 Scheduling 문서를 따른다. Import의 summary date/duration/progress는 optional snapshot이고 authority가 아니며 preview가 파생 결과와의 차이를 보고한다.
- Parent는 같은 Project의 summary만 가능하다. 빈 Summary를 허용하며 missing parent와 hierarchy cycle은 거부한다.

### `POST /api/projects/{publicId}/tasks`

Edit session과 `If-Match`가 필요하다.

```json
{
  "externalId": "ACT-100",
  "name": "Foundation",
  "type": "task",
  "scheduleMode": "auto",
  "start": "2026-09-11",
  "duration": 2,
  "progress": 0
}
```

Strict 입력은 `externalId?`, `parentTaskId?`, `convertParentToSummary?: true`, `name`, `description?`, `url?`, `type`, `scheduleMode?`, `start`, `end?`, `duration`, `progress`, `parentExternalId?: null`이다. `description`은 최대 10,000 Unicode code point이며 공백-only 값은 `null`로 정규화한다. `url`은 trim 후 최대 4,096 code point의 `http:`/`https:` URL만 허용한다. Unknown field와 `siblingOrder` 입력은 거부한다. `parentTaskId`는 같은 Project에 속한 canonical lowercase UUID v4 Task ID이며 생략하면 root 끝에, 지정하면 해당 Parent의 마지막 child로 추가한다. Missing/cross-Project Parent는 동일한 `404 TASK_NOT_FOUND`다. `name`은 trim 후 1–200 Unicode code point, `externalId`는 제공 시 well-formed Unicode 1–128 code point이며 control character와 앞뒤 Unicode whitespace를 허용하지 않는다. 일반 Task mutation body는 선언·실제 UTF-8 모두 32 KiB로 제한한다.

기존 일반 Task에 처음 child를 추가하면 그 Task 자체의 날짜·기간·진척 의미가 descendant 집계로 대체된다. 따라서 `parentTaskId`만 보낸 요청은 `409 PARENT_CONVERSION_REQUIRED`로 거부한다. 현재 UI는 #11/PR #23에서 승인된 팝업 생략 정책에 따라 일반 leaf의 첫 하위 추가에 `convertParentToSummary: true`를 명시하며, parent 전환과 child 생성은 한 transaction에서 실행된다. 별도 확인 팝업 생략은 서버의 명시적 옵션 검증을 제거하지 않는다. `convertParentToSummary`는 `parentTaskId` 없이 사용할 수 없다. 이미 Summary인 Parent에는 전환 flag가 필요 없고 Milestone Parent는 `409 INVALID_PARENT_TASK`다. 성공 시 모든 ancestor Summary의 날짜·기간·진척을 다시 계산해 저장하며 Project revision은 정확히 한 번 증가한다.

UI 생성에서는 `externalId` 생략을 허용하고 server가 Task `taskId`와 서로 다른 canonical UUID를 생성한다. Import에서는 반드시 제공한다. `scheduleMode` 생략은 `auto`, `siblingOrder`는 같은 Parent 아래 현재 최대값 다음으로 정한다. `end`가 제공되면 requested start를 calendar로 정규화한 뒤 duration으로 계산한 dependency 적용 전 end와 일치해야 한다. Dependency가 이후 날짜를 미는 것은 mismatch가 아니라 계산 diff다.

성공은 `201`과 최신 canonical full schedule snapshot, warning 및 operation detail을 반환한다. Frontend는 반드시 server 계산 결과로 화면을 갱신한다.

### `PATCH /api/projects/{publicId}/tasks/{taskId}`

Mutable allowlist는 `name`, `description`, `url`, `scheduleMode`, `start`, `duration`, `progress`, optional assertion `end`, 그리고 기준 일정 필드 `baselineStart`, `baselineDuration`, `baselineEnd`(또는 `{ start, duration }` 형식의 `baseline`)다. `description`은 최대 10,000 Unicode code point이며 공백만 입력하면 `null`로 정규화한다. `url`은 trim 후 최대 4,096 code point의 `http:`/`https:` URL만 허용하고 `javascript:`, `data:`, `vbscript:`, `file:` 등 다른 scheme은 거부한다. Empty object와 unknown field를 거부하며 `taskId`, `externalId`, `type`, parent/order는 불변이다. `start` 변경은 새 `requestedStart`를 만든다. 계산된 `end`만 직접 변경하는 요청은 허용하지 않아 `end`가 있으면 `start` 또는 `duration`도 함께 있어야 한다. `baselineStart`, `baselineDuration`, `baselineEnd`는 기준 일정을 설정하거나 null로 일괄 지정하여 삭제할 수 있으며, Milestone의 기준 기간은 0이다. Client Adapter는 이동을 `start`, 좌측 resize를 `start + duration`, 우측 resize를 `duration` 명령으로 변환한다. 기존 persisted `end`를 새 assertion으로 자동 재사용하지 않는다. Nested leaf 변경 후 모든 ancestor Summary를 같은 transaction에서 재계산(일정 및 자손 전원 baseline 존재 시 summary baseline 자동 파생)한다. Summary는 `name`, `description`, `url`, `explicitMilestoneTaskId`만 변경할 수 있고 날짜·기간·진척·상태·기준일정·mode는 `409 SUMMARY_SCHEDULE_READONLY`로 거부한다. Description/URL은 일반 Task와 동일한 길이·정규화·HTTP(S) URL 검증을 사용한다.

Issue #258부터 incoming/outgoing/both 관계가 있는 일반 Task/Milestone도 편집할 수 있다. `name/description/url/progress/Baseline`만 보낸 요청은 저장된 effective `start/end`와 `requestedStart`를 그대로 보존하고 필요한 Summary 진척/Baseline만 재집계한다. 일정 필드(`start/duration/scheduleMode/end`)가 있으면 Calendar 정규화 및 optional `end` assertion을 먼저 검사하고 모든 leaf를 각 `requestedStart`에서 다시 만들어 현재 FS/SS/FF/SF와 signed lag 그래프를 재계산한다. `end` assertion은 관계 적용 전 Calendar 계산값에 대한 검증이다. Auto 후행은 지연과 앞당김 모두 가능하며, 명시적으로 바꾸지 않은 후행 요청일과 Baseline은 유지한다.

Auto의 비근무 requested start는 다음 근무일로 이동해 `NON_WORKING_START_SHIFTED` warning을 낸다. Manual의 비근무 requested start는 `422 NON_WORKING_MANUAL_START`, 직접 또는 후행 Manual lower bound 위반은 `409 MANUAL_DEPENDENCY_CONFLICT`다. 최종 날짜가 달라진 모든 leaf의 명시 resource allocation을 한 번 읽어 검사하고 범위를 벗어나면 `409 RESOURCE_ASSIGNMENT_SCHEDULE_CONFLICT`로 거부한다. NULL allocation 날짜는 작업 날짜 상속을 유지한다. metadata/일정/Baseline 혼합 요청도 한 transaction이며 충돌 시 모든 Task/Summary/metadata/Baseline과 revision이 그대로 유지된다.

성공은 revision을 정확히 1 증가시키고 전체 canonical snapshot을 반환한다. `operation.changedTaskExternalIds`는 직접 편집 Task, 원본 effective 일정과 최종 일정이 다른 후행 Task(앞당김 포함), 변경 Summary를 포함한다. Link ID/type/lag, assignment와 logistics 참조는 보존한다. Task PATCH는 type/parent/order/Link를 수정할 수 없으며 연결 작업 삭제·변환·계층 명령의 기존 보호를 우회하지 않는다.

### `DELETE /api/projects/{publicId}/tasks/{taskId}`

기본 요청은 기존 계약을 유지하여 Root 또는 nested Leaf/Milestone **한 작업만** 삭제한다. Nested leaf 삭제 후 모든 ancestor Summary를 같은 transaction에서 재계산한다. 마지막 child 삭제는 성공하고 부모 Summary를 미산정 상태로 유지한다. 자식이 없는 Summary 자체는 단건 삭제할 수 있다. child가 있는 Summary를 명시적 subtree 의도 없이 삭제하면 `SUMMARY_DELETE_UNSUPPORTED`로 거부한다. 삭제 대상 Task가 Dependency endpoint이면 `UNSUPPORTED_SCHEDULE_STRUCTURE`로 Task·Link·revision을 모두 보존한다. 다른 Task 사이에만 Link가 있으면 해당 Link를 보존한 채 삭제를 허용한다.

Issue #31부터 선택 작업과 모든 깊이의 자손을 함께 삭제할 때는 다음처럼 명시적인 query를 사용한다.

```http
DELETE /api/projects/{publicId}/tasks/{taskId}?includeDescendants=true
Origin: <canonical APP_BASE_URL origin>
If-Match: "<current revision>"
```

`includeDescendants=true`는 삭제 범위 의도이며 인증을 대체하지 않는다. 기존 Task DELETE와 동일하게 edit session, exact Origin, strong If-Match가 필요하다. 서버는 client가 전달한 자손 ID/개수를 신뢰하지 않고 write transaction 안에서 현재 저장된 parent 관계로 target subtree를 다시 계산한다. child-first로 target+전체 자손을 제거하고 남은 ancestor Summary를 재계산한 뒤 Project revision을 정확히 1 증가시킨다. 응답의 `operation.deletedTaskExternalIds`에는 실제 삭제한 전체 집합을 기록하고 canonical full snapshot을 반환한다.

선택 범위 밖의 parent Summary가 비어도 삭제는 성공하고 해당 부모의 ID/type과 연결을 유지한다.

다음 경우는 전체 rollback한다.

- Task가 존재하지 않거나 다른 Project에 속한다.
- 확인 이후 다른 write로 revision이 바뀐다 (`REVISION_MISMATCH` / HTTP 412).
- 선택 Task/삭제 subtree에 Dependency endpoint가 포함되어 hierarchy mutation 정책을 만족하지 않는다 (`UNSUPPORTED_SCHEDULE_STRUCTURE`).
- 저장된 계층이 cycle/고아/일정 불일치 등으로 유효하지 않다.

UI는 canonical snapshot의 자손 수를 확인창에 표시하지만 이는 안내값이다. 자손이 있으면 작업명·자손 수·총 삭제 수를 표시하고 명시적으로 `하위 작업 포함 삭제`를 선택한 경우에만 위 query를 보낸다. 취소/Escape/닫기 전에는 DELETE를 보내지 않는다. 확인 당시 revision이 stale이면 최신 snapshot을 재조회한 후 새 범위를 다시 확인해야 하며 자동 재시도하지 않는다.

### `POST /api/projects/{publicId}/task-batches` — W08 계획, 현재 Route 없음

다음은 후속 atomic batch endpoint 계약이다. 빈 Summary 생성·마지막 child 이동은 현재 단건/hierarchy 명령에서도 유효하며, batch에서도 Summary 유형을 유지한다. Edit session과 `If-Match`가 필요하다.

```json
{
  "operations": [
    {
      "op": "create",
      "task": {
        "externalId": "SUM-20",
        "name": "Construction",
        "type": "summary",
        "parentExternalId": null,
        "siblingOrder": 1
      }
    },
    {
      "op": "update",
      "externalId": "ACT-100",
      "changes": {
        "parentExternalId": "SUM-20",
        "siblingOrder": 0
      }
    }
  ]
}
```

허용 operation은 `create`, `update`, `delete`뿐이며 각 payload field는 해당 단일-task endpoint allowlist와 같다. Server는 다음 순서로 처리한다.

Batch target은 JSON externalId로 참조하며 URL CRUD의 taskId와 구분한다. 상한은 100 operations, HTTP body 5 MiB이며 최종 aggregate 상한도 검증한다. 한 externalId를 여러 operation의 변경 대상으로 반복 지정하면 거부한다. Parent 참조는 중복 변경 대상에 해당하지 않는다.

1. Operation 수/크기 상한, 중복 target, unknown field를 검증한다.
2. 현재 snapshot의 메모리 복사본에 배열 순서대로 operation을 적용한다.
3. 같은 batch에서 먼저 생성한 external ID를 뒤 operation이 참조할 수 있다. Update/delete 대상이 그 시점에 없거나 이미 삭제되었으면 전체를 거부한다.
4. Sibling order를 최종 parent별 contiguous 순서로 정규화한다.
5. **최종 candidate snapshot 한 번**에 parent type, empty summary, hierarchy/dependency cycle, calendar, Manual/Auto, Summary/WBS 계산을 수행한다. 중간 및 final snapshot 모두 빈 Summary와 미산정 Summary를 허용하며 부분 NULL Leaf는 거부한다.
6. Revision을 다시 확인하고 하나의 transaction으로 저장한 뒤 canonical full snapshot을 반환한다.

예를 들어 새 summary와 child를 함께 생성하거나, 기존 task를 새 summary로 감싸거나, 기존 summary의 모든 child를 명시적으로 reparent/delete한 뒤 summary를 삭제할 수 있다. `delete`는 지정한 task 하나만 삭제하며 descendant를 암묵적으로 cascade하지 않는다. 지정 task의 incident Link 삭제는 단일 delete와 동일하게 결과의 `deletedLinkIds`에 명시한다.

Batch가 기존 Link를 깨뜨리거나 Manual conflict를 만들면 전체 실패한다. Task와 Link를 동시에 임의 편집하는 일반-purpose transaction language로 확장하지 않는다. 그 요구가 생기면 별도 versioned command contract를 결정한다.

## 6. Dependency API

이 절은 W09 목표 계약이다. W07은 Project-scoped Link Repository와 snapshot read foundation만 검증하며 Link POST/PATCH/DELETE Route를 만들지 않는다.

### Link response/request

```json
{
  "id": "ce05ae0a-f95d-4e0c-a126-38c7d44b4ec8",
  "predecessorExternalId": "ACT-100",
  "successorExternalId": "ACT-200",
  "type": "FS",
  "lag": 0
}
```

Link 변경 API는 `POST /api/projects/{publicId}/links`, `PATCH /api/projects/{publicId}/links/{linkId}`, `DELETE /api/projects/{publicId}/links/{linkId}`를 제공한다. 모두 Edit Session, exact same-origin `Origin`, 강한 단일 `If-Match: "<positive revision>"`가 필요하며, 그래프 순환 검증 및 일정 재계산, DB 저장이 원자적으로 이루어진다. 성공 시 최신 canonical full snapshot을 반환한다.

지원되는 링크 속성:
- `type`: 의존성 관계 종류 (`FS`, `SS`, `FF`, `SF`). 기본값은 `FS`.
- `lag`: 근무일수 기준 지연/선행 정수 (`-10000..10000`). 기본값은 `0`.

#### `POST /api/projects/{publicId}/links`
- Body: `{ "predecessorExternalId": string, "successorExternalId": string, "type"?: "FS" | "SS" | "FF" | "SF", "lag"?: number }` (또는 `predecessorId`, `successorId`)
- Summary 엔드포인트, 자기 자신 연결, 동일 선행-후행 중복 연결, 그래프 순환(Cycle)은 오류로 거부한다.

#### `PATCH /api/projects/{publicId}/links/{linkId}`
- Body: `{ "type"?: "FS" | "SS" | "FF" | "SF", "lag"?: number }` (최소 1개 이상 필드 필수)
- 기존 값과 동일한 no-op 변경인 경우 불필요한 재계산 없이 현재 snapshot을 반환한다.
- 유효한 변경인 경우 revision이 1 증가하며 스케줄이 재계산된 새 snapshot을 반환한다.
- 대상 링크가 존재하지 않으면 `404 LINK_NOT_FOUND`, 수동 작업 충돌 등이 발생하면 `409` 계열 오류를 반환한다.

#### `DELETE /api/projects/{publicId}/links/{linkId}`
- 링크를 삭제하고 revision을 1 증가시키며, 종속성 해제에 따른 최신 canonical full snapshot을 반환한다.

## 7. Import API

공식 payload는 [IMPORT_SCHEMA.md](IMPORT_SCHEMA.md)의 strict JSON1.0/1.1이다. 대상은 기존 Project이며 payload Project metadata/source Calendar는 정보용이다. raw `application/json`/`application/vnd.mastergantt.import+json`(UTF-8) 또는 정확히 하나의 multipart `file`만 받는다. CSV/압축 body는415다. fatal UTF-8/leading BOM1/decoded duplicate key/JSON nesting64/파일5 MiB를 bounded parser에서 검증하고 multipart는16 KiB framing을 별도로 제한한다. unknown/duplicate/text parts는400이며 실제 stream bytes도 제한한다.

### `POST /api/projects/{publicId}/imports/preview`

exact Origin/edit session이 필요하며 If-Match는 요구하지 않는다. 현재 Project row/revision/Calendar/충돌/Domain을 같은 read transaction에서 재검증하고 저장/revision 변경 없이200 `{data: ProjectImportPreviewDto}`를 반환한다. `data`는 `schemaVersion`, `projectPublicId`, `baseRevision`, `previewDigest`, `canCommit`, `sourceProject`, `summary:{taskCreates,linkCreates,explicitMembershipCreates}`, `normalizedTasks`, `changedTasks`, `warnings`, `targetCalendar`다. typed contract는 `src/contracts/project-import.ts`다.

`normalizedTasks`는 externalId/sourceTaskId/name/type/parentExternalId/description/url/scheduleMode, 요청·effective 날짜/기간/진척/status·Baseline 및 명시/effective/inherited source external ID projection을 담는다. `changedTasks`는 externalId/before/after/reasonCodes이고 diagnostics는 code/path/message/optional externalId다. 전체 오류 시 commit 가능한 부분 결과는 없다. 빈1.1 파일은 counts0/canCommit=false/EMPTY_IMPORT warning이다. ETag는 baseRevision이다.

### `POST /api/projects/{publicId}/imports`

동일 bytes와 `X-Import-Preview-Digest: <64 lowercase hex>`, `If-Match: "<baseRevision>"`, 유효 Origin/edit session을 제출한다. digest는 bytes+target publicId+baseRevision의 stateless SHA-256이며 권한/preview 실행 증명이 아니다. 누락 digest는428 IMPORT_PREVIEW_REQUIRED, malformed digest는400 INVALID_REQUEST, 파일/target 변경은409 IMPORT_PREVIEW_MISMATCH, stale revision은412 REVISION_MISMATCH다.

IMMEDIATE transaction에서 session Project binding/authVersion/expiry/revocation, target/revision/digest, 기존 externalId 충돌, parent/Dependency/membership batch 참조, 전체 candidate budget, Calendar와 완료 Milestone guard를 다시 검증한다. 신규 mixed Link는422 MIXED_DEPENDENCY_UNSUPPORTED로 파일 전체를 거부한다. 1.0 omitted status는 기존 progress helper,1.1 explicit status는 일관성 검사다. 새 Completed Milestone은 전체 E/P 및 빈 manual event 정책을 재사용한다. 기존 row 변경/upsert/delete/implicit membership clear·source UUID FK 사용은 없다. 모든 Task/Link/membership과 revision+1은 원자적이며 DB 중간 실패도 전체 rollback한다.

성공은201 `ProjectSnapshotResponse` canonical full snapshot(`permission: "edit"`)이고 ETag는 새 revision이다. 별도 operation/count wrapper는 붙이지 않는다. 빈 commit은422 EMPTY_IMPORT와 row0/revision 변경0이다. validation은422 IMPORT_VALIDATION_FAILED, budget은413 IMPORT_TOO_LARGE, target externalId 충돌은409 DUPLICATE_EXTERNAL_ID다. Stage guard는 기존409 code/details를 유지한다. 모든 응답은 private,no-store다.

## 7.1. JSON Export API

### `POST /api/projects/{publicId}/exports/json`

Readonly에서 exact Origin/strong If-Match와8 KiB 이하 strict `{ "scope": "project" }`만 검사하며 edit session은 요구하지 않는다. 같은 SQLite read transaction과 clock1회에서 canonical full snapshot을 읽고 revision을 확인한다. UI/WBS/Dashboard 필터는 적용하지 않는다.1.1 tasks·모든 Dependency·명시 memberships·source metadata를 출력하고 sourceTaskId는 참고 UUID다. Summary derived 값과 Ready/effective/KPI/권한/Resource/물류를 authored 파일에 넣지 않는다. existing mixed Link도 생략하지 않지만 해당 파일의 새 Import는 전체 거부된다. 빈 Project Export는 허용한다.5 MiB/Task5000/Link20000/Task당 incoming100 한도를 넘거나 표현 불가능하면422 EXPORT_LIMIT_EXCEEDED/EXPORT_UNSUPPORTED다. canonical LinkService가 허용한 incoming101도 JSON 교환 cap100 때문에 전체 실패하며 Link를 절삭하지 않는다.

성공 MIME은 `application/vnd.mastergantt.import+json; charset=utf-8`, UTF-8 no BOM, filename은 `mastergantt-{publicId}-r{revision}.json`, ETag는 revision, nosniff/private,no-store다. 실제 leaf description/url/baseline·status·requestedStart 및 배열 sibling 순서를 보존하고 target Calendar 차이는 재import Preview에서 확인한다.

## 8. Excel Export API

### `POST /api/projects/{publicId}/exports/excel`

Readonly Project 데이터로 `.xlsx`를 생성한다. exact same-origin `Origin`, strong `If-Match`와 bounded JSON export 옵션을 검사하지만 edit session은 요구하지 않는다. 동일 revision의 canonical snapshot으로 workbook을 만들고 상태 코드는 `Project` sheet 마지막 metadata 행에 한국어 표시명으로 기록한다. 기존 metadata/휴일 행 번호는 유지한다.
- 요청 옵션: `includeDependencies: boolean`, `includeLogistics?: boolean` (선택, 기본 false), `scope: "project"`, `scale: "day"`, `hierarchyDisplay: "expanded"`, `layout`.
- `includeLogistics: true`이고 대상 프로젝트에 물류 데이터가 존재하는 경우, 공정·설비·시스템·담당 역할·태스크-물류 연결 정보를 포함하는 `"Logistics"` 보고용 시트가 추가된다.
현재 workbook 구조와 보안·한도는 [EXCEL_EXPORT.md](EXCEL_EXPORT.md)가 Source of Truth다. 성공 header 예시는 다음과 같다.

```text
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="mastergantt-<publicId>-r<revision>.xlsx"
```

Excel 전용 bundle은 같은 SQLite deferred read transaction/clock1회에서 canonical Project/default MilestoneDashboardDto/optional ResourceWorkload를 읽고 Project/Catalog revision을 검증한다. mismatch는412다. Membership/Milestone이 있는 snapshot에 Stage DTO가 없으면 handler500 CONFIGURATION_ERROR, builder EXPORT_UNSUPPORTED로 no-loss 실패한다. writer는 transaction 밖에서 Gantt/Tasks/Project, 선택적 Dependencies/Logistics/ResourceEffort 및 Milestone Stages를 생성한다. Tasks에는 Dependency 옵션과 독립된 Task ID/parentExternalId/requestedStart/status/leaf Baseline3/explicit·effective·inherited source ID+externalId를 추가한다. Stage는 전체F/defaultfilters/asOf/horizon14/timezone/calculatedAt/Project·Catalog revision/원시 KPI·full E/P/Gate/risk/role·all buckets·미지정/Grand Total/개인 assignment/null allocation·M/M 값/출처를 #463 DTO 그대로 출력한다. 현재 Dashboard UI 조건과 다른 default full Project 기준이며 UUID는 한 개씩 행으로 기록한다. Stage50000행/text32767 초과는 전체 실패다. Project 상태는 읽기 전용 metadata로 출력하며 Import의 Project metadata 변경 계약에는 영향을 주지 않는다.

## 8.1. Gantt 이미지 Export API

### `POST /api/projects/{publicId}/exports/gantt-svg`

Readonly Project의 canonical snapshot으로 안전한 SVG를 생성한다. `Origin`, strong `If-Match`, 8 KiB 이하 strict JSON을 검사하며 edit session은 요구하지 않는다. `scope: "project"`는 전체 WBS Grid와 Chart를, `scope: "range"`는 `startDate`부터 `endDate`까지의 Chart만 포함한다. 두 scope 모두 `scale: "day" | "week"`와 `hierarchyDisplay: "expanded"`를 받는다. 기간은 date-only 양끝 포함이며 전체 작업 행을 보존한다. PNG는 별도 API 없이 동일 SVG를 브라우저 Canvas에서 rasterize한다. 성공 MIME은 `image/svg+xml; charset=utf-8`이고 파일명은 `mastergantt-{publicId}-r{revision}[-{startDate}-{endDate}].svg`다. 전체 계약과 한도는 [IMAGE_EXPORT.md](IMAGE_EXPORT.md)를 따른다.

## 9. 오류와 HTTP status

| HTTP | 대표 code | 의미 |
|---:|---|---|
| 400 | `INVALID_JSON`, `INVALID_REQUEST` | Parse 실패 또는 기본 request 형식 오류 |
| 401 | `EDIT_SESSION_REQUIRED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED` | 인증 실패 |
| 403 | `ORIGIN_NOT_ALLOWED` | Same-Origin/CSRF 정책 실패 |
| 404 | `PROJECT_NOT_FOUND`, `TASK_NOT_FOUND`, `LINK_NOT_FOUND` | Scope 안에서 대상 없음 |
| 409 | `DUPLICATE_EXTERNAL_ID`, `TASK_LIMIT_EXCEEDED`, `UNSUPPORTED_SCHEDULE_STRUCTURE`, `PARENT_CONVERSION_REQUIRED`, `INVALID_PARENT_TASK`, `SUMMARY_DELETE_UNSUPPORTED`, `SUMMARY_SCHEDULE_READONLY`, `DEPENDENCY_CYCLE`, `MANUAL_DEPENDENCY_CONFLICT`, `MANUAL_CALENDAR_CONFLICT`, `RESOURCE_ASSIGNMENT_SCHEDULE_CONFLICT` | 현재 aggregate와 domain/capability 충돌 |
| 412 | `REVISION_MISMATCH` | stale If-Match |
| 413 | `REQUEST_TOO_LARGE`, `IMPORT_TOO_LARGE` | 일반 body 또는 Import byte/entity/depth/date range 상한 초과 |
| 415 | `UNSUPPORTED_MEDIA_TYPE`, `UNSUPPORTED_IMPORT_FORMAT` | 허용하지 않은 형식 |
| 422 | `INVALID_DATE`, `INVALID_DURATION`, `END_DURATION_MISMATCH`, `NON_WORKING_MANUAL_START`, `MISSING_PARENT`, `UNSUPPORTED_DEPENDENCY` | 기본 JSON shape은 맞지만 일정 의미 validation 실패 |
| 422 | `EXPORT_LIMIT_EXCEEDED`, `EXPORT_UNSUPPORTED`, `EXPORT_RANGE_NO_OVERLAP` | Gantt 이미지 생성 한도, 지원되지 않는 구조 또는 기간 미교차 |
| 428 | `PRECONDITION_REQUIRED` | If-Match 누락 |
| 429 | `RATE_LIMITED` | rate limit 초과, 가능한 경우 `Retry-After` 포함 |
| 500 | `INTERNAL_ERROR` | 세부정보를 숨긴 server 오류 |

같은 category에서 Project 존재 여부를 password endpoint로 추론하기 어렵게 unlock 오류 메시지와 status를 통일한다. 모든 실패는 transaction 이전 상태를 유지해야 한다.

## 10. 구현 검증

W04에서 아래 항목을 실제 Vitest/Chromium으로 PASS했다.

- strict 생성 입력, malformed UTF-8/JSON/content type/content encoding/선언·실제 32 KiB 상한
- Project+password derived material+최초 session digest 원자 저장, 원문 password DB/응답 미포함, DB 재개방 direct read
- exact Origin, process-global 5/hour limit, KDF concurrency 2, production/local Cookie 속성
- canonical UUID collision bounded retry, public DTO의 Project 격리, malformed/absent UUID 동일 404
- 생성·reload·새 browser Direct Readonly UI, 컬렉션 요청 부재와 API 405, password URL/DOM 비노출

Issue #54에서 추가한 자동화 검증은 다음과 같다.

- create/copy의 `ownerName` strict 입력 및 trim/Unicode 1–100 code point 경계
- Owner 저장, 목록, readonly snapshot 및 container restart round-trip
- legacy `ownerName: null` 호환과 UI `미지정` 처리
- Owner 저장 실패 시 Project/edit session을 남기지 않는 aggregate rollback
- Chromium create fixture 및 production HTTP/HTTPS transport에서 필수 Owner 계약 검증

나머지 목록은 후속 전체 제품 검증 항목이다.

- Password 없이 Project GET은 성공하지만 모든 mutation은 실패
- Project create만 preexisting session 없이 성공하며 cross-origin/과도한 요청은 실패
- 올바른/잘못된 password, 만료/revoked/wrong-project session
- `If-Match` 누락 및 stale revision
- Cross-project parent/link ID 거부
- Auto warning, Manual conflict rollback, milestone FS next-working-day
- Invalid/duplicate/missing/circular import와 중간 write 실패 rollback
- Export workbook content type, filename, URL과 secret 미포함
- 오류 response/log에 password, Cookie, hash, SQL/stack이 없음

## 11. 관련 근거

- [HTTP Semantics: If-Match](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match)
- [Node.js Crypto API](https://nodejs.org/api/crypto.html)
- [`better-sqlite3` transaction API](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md#transactionfunction---function)
- [ExcelJS](https://github.com/exceljs/exceljs)

## Issue #56: Resource workload API

### 작업별 리소스 계획 투입

기존 `PUT /api/projects/{publicId}/tasks/{taskId}/assignments`의 resource target은 선택적으로 `assignmentStart`, `assignmentEnd`, `allocationPercent`를 함께 저장한다. `allocationPercent`는 0 초과 100 이하이며, 명시한 시작/종료일은 leaf task의 서버 확정 일정 범위를 벗어날 수 없다. 시작/종료가 없으면 작업의 확정 `start`/`end`를 상속한다. 기존 Issue #19 데이터의 `allocationPercent: null`은 100%로 추정하지 않으며 공수 합계에서 제외한다. group 직접 할당은 담당 팀 참조이므로 개인 공수를 구성원에게 자동 분배하지 않는다.

### `GET /api/projects/{publicId}/resource-workload?from=YYYY-MM-DD&to=YYYY-MM-DD`

Project readonly 범위에서 리소스 계획 공수를 조회한다. `from`/`to`는 선택 사항이며 서버가 프로젝트 일정 범위와 교차해 유효 구간을 계산한다. leaf task의 직접 resource assignment만 집계하고 Summary/Milestone/group 직접 할당은 개인 계획 공수에서 제외한다.

`M/D = 조회 구간 내 프로젝트 근무일 수 × allocationPercent / 100`으로 계산한다. `RESOURCE_MD_PER_MM`이 유효한 양수일 때만 `M/M = M/D / RESOURCE_MD_PER_MM`을 반환한다. 응답은 그룹 → 리소스 → 작업 계층, assignment 기준 Grand Total, `unsetCount`, 일별 할당률 합계가 100%를 초과하는 `overAllocated` 상태를 포함한다. 복수 그룹 소속 리소스는 각 그룹에 보일 수 있지만 Grand Total은 같은 assignment를 중복 집계하지 않는다. 미소속 리소스는 `미분류 리소스`로 표시한다.

## 공통 Request ID / Correlation 계약

주요 API 응답은 `X-Request-ID`를 반환한다. 오류 응답의 `error.requestId`는 이 헤더와 서버 구조화 로그의 `requestId`와 동일하다. 기본 `TRUST_PROXY=false`에서는 클라이언트 제공 `X-Request-ID`를 무시하고 서버 UUID를 사용한다. `TRUST_PROXY=true`인 신뢰 프록시 경계에서도 UUID 또는 Nginx `$request_id` 32-hex 형식만 수용하고 그 외 값은 재생성한다. 이 설정은 인증, Origin, revision, Cookie 또는 HTTP/HTTPS 정책을 변경하지 않는다.

## Issue #72 — Task hierarchy command

### POST `/api/projects/{publicId}/task-commands`

보호된 Project mutation이다. exact Origin, 유효한 edit session과 strong `If-Match: "<revision>"`가 필요하며 성공은 `200`과 새 ETag/canonical Task snapshot을 반환한다. 한 HTTP 명령은 하나의 SQLite immediate transaction에서 parent/order/type/subtree와 파생 Summary를 저장하고 Project revision을 정확히 1 증가시킨다.

지원 `kind`는 `create`, `convert`, `move`, `indent`, `outdent`, `reparent`, `copy`다. 위치가 필요한 명령은 `before | after | child`를 사용한다. `reparent`는 Cut→Paste와 Grid Drag & Drop의 실제 저장 동작이며 같은 parent 안의 재정렬도 지원한다. **#430부터 cross-parent `reparent`는 source subtree 내부에서 완결되는 Dependency를 그대로 보존하여 허용하고, source 경계를 넘는 incoming/outgoing Link가 있으면 거부한다.** linked anchor의 before/after 위치 사용은 허용하지만 `child`가 linked leaf anchor를 Summary로 전환해야 하면 기존 보호를 유지한다. `copy`는 source subtree에 새 taskId/externalId를 발급하고, **복사 집합 내부에서 양쪽 endpoint가 모두 포함된 Dependency Link만 새 Task endpoint와 새 Link ID로 함께 복제한다(#378)**. 외부→내부/내부→외부 Link는 복제하지 않는다. Indent/Outdent/Convert/Delete 등 다른 관계 민감 구조 mutation의 기존 fail-closed 정책은 유지한다. 프로젝트의 unrelated Link만으로는 다른 Task의 계층 명령을 거부하지 않으며 성공 canonical snapshot에 해당 Link를 보존한다.

Issue #300의 Grid 이동은 기존 `{kind:"reparent", taskId, anchorTaskId, placement:"before"|"after"|"child"}` 입력을 사용한다. Context Menu Up/Down은 기존 `{kind:"move",taskId,direction:"up"|"down"}`이다. 두 경로는 같은 hierarchy service와 sibling 순서 불변조건을 사용한다. Source/target은 SVAR 표시 ID가 아닌 canonical Task public ID로 전달한다. 서버는 이동한 family의 `sort_order`를 `0..N-1`로 정규화하고 parent 변경 시 이전/새 family를 함께 저장한다.

이동 성공 뒤 이름 수정은 최신 revision의 `PATCH /tasks/{taskId}`에 `{name}`만 전달한다. 일반 Task PATCH는 구조 필드(`parentTaskId`, `parentExternalId`, `siblingOrder`, `sort_order`)를 허용하지 않으며 rename/description/progress 변경은 저장된 parent/order를 보존한다. 이동과 후속 이름 저장은 각각 revision +1이며, 후속 PATCH가 이전 revision을 사용하면 `412`로 이름·parent/order를 모두 보존한다. Grid 이동 저장 실패는 canonical 재조회로 복구하고 성공처럼 표시하지 않는다. 새 reorder endpoint/입력 계약은 추가하지 않는다.

경계 이동 등 현재 위치에서 의미 없는 명령은 `409 TASK_COMMAND_NOT_AVAILABLE`, 마지막 child 이동은 기존 부모 Summary를 미산정 상태로 유지하며, Resource Assignment가 포함된 subtree Copy는 현재 `409 TASK_COPY_ASSIGNMENTS_UNSUPPORTED`다. stale revision은 `412 REVISION_MISMATCH`이며 부분 저장은 없다.


## Issue #97 — Link mutation API (implemented)

`POST /api/projects/{publicId}/links` creates an FS/lag=0 dependency and `DELETE /api/projects/{publicId}/links/{linkId}` removes it. Both require a valid edit session, exact allowed Origin and strong `If-Match`; success returns the full canonical project/tasks/links snapshot with revision +1. Unsupported dependency shapes and graph conflicts are rejected atomically.


## Issue #83 assigned-target metadata extension

기존 public-read `GET /api/projects/{publicId}/assigned-targets`의 target metadata는 Project-local Resource 검색을 위해 기존 `kind/id/name/code/active`에 선택적 `description`을 추가한다. endpoint 권한, mutation 여부, revision 계약은 변경하지 않는다. 새 API는 추가하지 않는다.


### `PUT /api/resource-catalog/admin-password` (Issue #99)

유효한 Resource catalog 관리자 Cookie가 필요하다. body는 `newPassword`와 동일한 `confirmPassword`를 받으며 1~12 Unicode 문자 정책을 적용한다. 성공 시 기존 Resource 관리자 세션을 모두 revoke하고 호출자에게 새 관리자 Cookie를 발급한다. 원문 비밀번호는 DB·응답·로그에 남기지 않는다. 최초 자격증명이 없을 때만 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 seed로 사용하고, DB 자격증명이 생성된 이후에는 환경변수 변경으로 덮어쓰지 않는다.

## Issue #329 — 미사용 Resource / Resource Group guarded DELETE

관리자용 Resource Catalog 응답의 각 Resource/Group은 `projectUsageCount`와 `deletable`을 반환한다. 이 값은 UI에서 삭제 가능 여부와 사유를 표시하기 위한 힌트이며 authorization 또는 삭제 가능성의 최종 근거가 아니다.

- Resource usage: Task assignment, 설비 `owner/contributor`, 시스템 `pi/developer`, Resource 대상 Work Calendar의 distinct Project 합집합
- Resource Group usage: Task group assignment, Resource Group 대상 Work Calendar의 distinct Project 합집합
- Group membership 자체는 Project usage가 아니다.

### `DELETE /api/resources/{resourceId}`

Resource catalog 관리자 Cookie, exact allowed Origin, strong catalog `If-Match: "<revision>"`가 필요하다. 하나의 SQLite `IMMEDIATE` transaction 안에서 관리자 session/revision → 최신 Project usage → membership cleanup → Resource 삭제 → catalog revision +1 순으로 처리하고 성공 시 새 canonical Resource Catalog와 ETag를 `200`으로 반환한다.

Project usage가 하나라도 있으면 `409 RESOURCE_IN_USE`로 거부한다. 오류 detail에는 Project 이름/내용을 노출하지 않고 `PROJECT_USAGE_COUNT`와 실제 존재하는 usage category별 Project count만 포함한다.

### `DELETE /api/resource-groups/{groupId}`

동일한 관리자/Origin/`If-Match` 계약을 사용한다. Project usage가 0일 때 해당 Group의 `resource_group_members`만 정리하고 Group row를 삭제하며 member Resource row는 보존한다. 사용 중이면 `409 RESOURCE_GROUP_IN_USE`로 원자 거부한다.

두 DELETE 모두 stale catalog는 기존 `412 CATALOG_REVISION_MISMATCH`, 관리자 session 부재/만료는 `401 RESOURCE_ADMIN_SESSION_REQUIRED`, Origin 불일치는 `403 ORIGIN_NOT_ALLOWED`를 유지한다. UI의 `deletable`이 true였더라도 DELETE transaction에서 usage를 다시 계산하므로 동시 Project 할당/Calendar/Logistics 역할 생성은 fail-closed한다.

## Issue #184: Logistics Domain API

물류 공정·설비·시스템 관리 API는 프로젝트 편집 세션(`mastergantt_edit` / `__Host-mastergantt_edit`), 허용된 `Origin`, strong `If-Match: "<revision>"` 검증을 필수로 요구하며, 성공 시 상태 변경과 함께 프로젝트 `revision`을 1 증가시키고 새 ETag와 함께 `200`을 반환한다 (`DELETE`는 `204`).
모든 스냅샷(`GET /api/projects/{publicId}`) 및 프로젝트/태스크/링크 뮤테이션 응답의 `data`에는 `logistics?: ProjectLogisticsDto` aggregate가 항상 포함된다.

### 1. 물류 도메인 조회
- `GET /api/projects/{publicId}/logistics`: 프로젝트의 공정, 설비, 시스템 전체 구성을 조회한다 (Public-read).

### 2. 공정 (Processes)
- `POST /api/projects/{publicId}/logistics/processes`: 공정 생성 (`name`, `code?`, `parentId?`, `sortOrder?`, `active?`). `code` 생략 시 서버가 생성한 공정 public UUID로 `PROC-<UUID>` 내부 코드를 만들며, 명시적으로 전달한 유효 code는 기존 호환 계약대로 보존한다. 명시적 blank/64자 초과 code는 validation error이며 생략과 구분한다.
- `PATCH /api/projects/{publicId}/logistics/processes/{processId}`: 공정 수정 (`code?`, `name?`, `parentId?`, `sortOrder?`, `active?`)
- `DELETE /api/projects/{publicId}/logistics/processes/{processId}`: 공정 영구 삭제 (하위 공정, 소속 설비, 시스템 매핑이 존재할 경우 `409 PROCESS_IN_USE` 거부. 비활성화는 PATCH active=false)

### 3. 설비 (Equipment)
- `POST /api/projects/{publicId}/logistics/equipment`: 설비 생성 (`processId`, `code`, `name`, `equipmentType`, `managementUnit`, `quantity`, `manufacturer?`, `model?`, `description?`, `active?`)
- `PATCH /api/projects/{publicId}/logistics/equipment/{equipmentId}`: 설비 수정
- `DELETE /api/projects/{publicId}/logistics/equipment/{equipmentId}`: 설비 영구 삭제 (Task/Issue/Target archive 또는 담당 역할에서 사용 중일 경우 `409 EQUIPMENT_IN_USE` 거부)
- `PUT /api/projects/{publicId}/logistics/equipment/{equipmentId}/resource-roles`: 설비 담당자 배정 교체 (`roles: [{ resourceId: string, role: 'owner' | 'contributor', isPrimary?: boolean }]`, `owner`만 `isPrimary` 가능, `isPrimary` 최대 1개, 비활성 리소스 신규 배정 시 `409 RESOURCE_INACTIVE` 거부, 기존 배정 유지 허용)

### 4. 물류 시스템 (Logistics Systems)
- `POST /api/projects/{publicId}/logistics/systems`: 시스템 생성 (`code`, `name`, `systemType`, `scope`, `vendor?`, `description?`, `active?`)
- `PATCH /api/projects/{publicId}/logistics/systems/{systemId}`: 시스템 수정
- `DELETE /api/projects/{publicId}/logistics/systems/{systemId}`: 시스템 영구 삭제 (Task/Target archive·공정 매핑·담당 역할 존재 시 `409 SYSTEM_IN_USE` 거부)
- `PUT /api/projects/{publicId}/logistics/systems/{systemId}/processes`: 프로세스 스코프 시스템의 담당 공정 매핑 교체 (`processIds: string[]`)
- `PUT /api/projects/{publicId}/logistics/systems/{systemId}/resource-roles`: 시스템 PI/개발자 배정 교체 (`roles: [{ resourceId: string, role: 'pi' | 'developer', isPrimary?: boolean }]`, `pi`만 `isPrimary` 가능, `isPrimary` 최대 1개, 비활성 리소스 신규 배정 시 `409 RESOURCE_INACTIVE` 거부, 기존 배정 유지 허용)

### 5. 프로젝트 복사·삭제·내보내기 연계 (Issue #189 LG-06)
- `POST /api/projects/{publicId}/copy`: Issue #184의 임시 복사 가드(`409 LOGISTICS_COPY_NOT_SUPPORTED_YET`)를 해제하고, 동일 transaction 안에서 공정 트리, 설비, 시스템, 리소스 역할, 태스크 물류 연결 및 리소스 배정을 원자적으로 복제한다.
  - 새 프로젝트 및 복사 대상 로컬 엔티티에 새로운 UUID v4 public ID 발급, 부모-자식 계층 관계 보존, 글로벌 리소스 ID 동일 참조 유지.
  - 비활성 마스터/리소스 복사 시 `warnings` 반환, resetProgress 진척률 0% 초기화 및 WBS Summary 엔진 재계산 지원.
- `DELETE /api/projects/{publicId}`: SQLite 외래 키 cascade를 통해 프로젝트 삭제 시 소속 공정·설비·시스템·역할·태스크 연결이 원자적으로 정리되며, 타 프로젝트 및 글로벌 리소스는 보존된다.
- `POST /api/projects/{publicId}/exports/excel`: `includeLogistics: true` 요청 시 물류 구성 요약, 공정, 설비, 시스템, 태스크-물류 연결 정보를 포함하는 `"Logistics"` 보고용 시트를 추가한다 (수식 주입 방지 처리 및 비가역 보고용 명시).

## Issue #187: Task Logistics Links API (Summary·Task·Milestone 설비·시스템 연결)

태스크(Summary, Leaf Task, Milestone)와 물류 도메인(설비, 시스템)을 연결하는 API이다.
Summary 작업은 `scope: 'subtree'`를 통해 하위 자손 작업들에 설비/시스템 연결을 상속할 수 있다.

### 1. 작업별 물류 연결 조회
- `GET /api/projects/{publicId}/tasks/{taskId}/logistics-links`
  - Public-read (편집 세션 불필요).
  - 응답:
    ```json
    {
      "data": {
        "directEquipmentLinks": [
          { "equipmentId": "eq-uuid", "scope": "self" }
        ],
        "directSystemLinks": [
          { "systemId": "sys-uuid", "scope": "subtree" }
        ],
        "inheritedEquipmentLinks": [
          {
            "equipmentId": "eq-uuid-2",
            "scope": "subtree",
            "sourceTaskId": "parent-task-uuid",
            "sourceTaskName": "1단계 Summary"
          }
        ],
        "inheritedSystemLinks": []
      }
    }
    ```

### 2. 작업별 물류 연결 교체
- `PUT /api/projects/{publicId}/tasks/{taskId}/logistics-links`
  - 프로젝트 편집 세션, 동일한 `Origin`, 강한 단일 `If-Match: "<revision>"` 필수.
  - 요청 본문:
    ```json
    {
      "equipmentLinks": [
        { "equipmentId": "eq-uuid", "scope": "self" }
      ],
      "systemLinks": [
        { "systemId": "sys-uuid", "scope": "subtree" }
      ]
    }
    ```
  - 제약 및 동작 규칙:
    - `scope: 'subtree'`는 대상 작업이 `type === 'summary'`인 경우에만 지정 가능. 일반 Task나 Milestone에 `subtree` 지정 시 `400 INVALID_TASK_LOGISTICS_LINKS`로 거부.
    - 비활성(`active = false`) 설비/시스템의 신규 연결 시도는 `409 EQUIPMENT_INACTIVE` 또는 `409 SYSTEM_INACTIVE`로 거부. 단, 기존에 이미 연결되어 있던 비활성 항목의 유지는 허용.
    - 유효하지 않거나 다른 프로젝트에 속한 설비/시스템 ID 지정 시 `400 INVALID_TASK_LOGISTICS_LINKS`로 거부.
    - SQLite immediate transaction 내에서 원자적으로 교체되며, 성공 시 프로젝트 `revision`을 정확히 1 증가시키고 새 ETag와 함께 교체된 연결 목록 및 상속 목록을 반환.
  - 마스터 삭제 보호:
    - 설비 또는 시스템에 연결된 태스크 링크(직접 연결)가 1개 이상 존재하는 경우, 설비/시스템 영구 삭제(`DELETE ...?hardDelete=true`) 시 각각 `409 EQUIPMENT_IN_USE`, `409 SYSTEM_IN_USE`로 차단.

## 13. 물류 대시보드 API (Logistics Dashboard API, #188)

### `GET /api/projects/{publicId}/logistics/dashboard`
- **권한**: Public-read (프로젝트 직람 가능 시 편집 세션 불필요).
- **설명**: 물류 프로젝트의 3개 핵심 KPI(기간 가중 진척률, 미완료 지연 작업, Milestone 경보), 보조 계획 공수(M/D, M/M), 데이터 품질 진단, 공정·설비·시스템별 세부 집계를 단일 읽기 트랜잭션 내에서 일관된 스냅샷으로 계산하여 반환한다.
- **쿼리 파라미터**:
  - `asOfDate` (string, `YYYY-MM-DD`): 기준일 (기본값: 오늘 일자).
  - `horizonDays` (number, `1`~`90`): Milestone 임박 판정 기간 일수 (기본값: `14`).
  - `activeOnly` (boolean): `true`일 경우 활성(`active = true`) 마스터 항목만 집계에 포함 (기본값: `false`).
  - `includeDescendantProcesses` (boolean): 공정 필터 시 하위 공정 포함 여부 (기본값: `true`).
  - `mdPerMm` (number 또는 문자열 `null`): 유한 양수인 명시 환산 기준. 생략하면 유효한 `RESOURCE_MD_PER_MM`, 미설정/잘못된 ENV이면 `null`이다. `mdPerMm=null`은 ENV와 무관하게 환산하지 않는다. 빈 값/잘못된 값/반복 scalar는 `400 INVALID_REQUEST`다. #463부터 숨은 20일 기본값을 제거했다.
  - `processIds` (string): 콤마로 구분된 공정 ID 목록.
  - `equipmentIds` (string): 콤마로 구분된 설비 ID 목록.
  - `systemIds` (string): 콤마로 구분된 시스템 ID 목록.
  - `taskAssigneeResourceIds` (string): 콤마로 구분된 태스크 배정 리소스 ID 목록.
  - `roleResourceIds` (string): 콤마로 구분된 설비/시스템 담당 역할 리소스 ID 목록.
- **성공 응답** (`200 OK`): 일반 Task가 없고 수동 이벤트 Milestone 하나가 있는 Project, query/ENV 환산 기준이 없는 경우다. 실제 `LogisticsDashboardDto` 필드명을 사용한다.

  ```json
  {
    "data": {
      "projectRevision": 1,
      "catalogRevision": 1,
      "asOfDate": "2026-10-06",
      "timezone": "Asia/Seoul",
      "calculatedAt": "2026-10-06T01:00:00.000Z",
      "horizonDays": 14,
      "activeOnly": false,
      "kpi": {
        "progressPercent": null,
        "totalDuration": 0,
        "taskCount": 0,
        "overdueTaskCount": 0,
        "overdueTaskIds": [],
        "milestoneTotalCount": 1,
        "milestoneOverdueCount": 0,
        "milestoneOverdueIds": [],
        "milestoneUpcomingCount": 1,
        "milestoneUpcomingIds": [
          "a11b1111-1111-4111-8111-111111111111"
        ]
      },
      "effort": {
        "plannedMd": 0,
        "plannedMm": null,
        "mdPerMm": null,
        "mdPerMmSource": "unset",
        "unsetAllocationCount": 0,
        "workloadRange": {
          "from": null,
          "to": null
        }
      },
      "quality": {
        "unlinkedLeafTaskCount": 1,
        "totalLeafTaskCount": 1,
        "unlinkedLeafTaskPercent": 100,
        "equipmentWithoutPrimaryControllerCount": 0,
        "equipmentWithoutOwnerCount": 0,
        "systemsWithoutPrimaryPICount": 0,
        "totalEquipmentMasterCount": 0,
        "totalEquipmentQuantity": 0
      },
      "breakdowns": {
        "processes": [],
        "equipment": [],
        "systems": []
      },
      "includedTaskIds": [],
      "includedMilestoneIds": [
        "a11b1111-1111-4111-8111-111111111111"
      ],
      "milestoneStages": {
        "milestoneTaskIds": [
          "a11b1111-1111-4111-8111-111111111111"
        ],
        "rows": [
          {
            "milestoneTaskId": "a11b1111-1111-4111-8111-111111111111",
            "name": "검토 이벤트",
            "externalId": "M1",
            "scheduledDate": "2026-10-06",
            "status": "not_started",
            "progress": 0,
            "stageGate": {
              "memberTaskIds": [],
              "memberCount": 0,
              "completedMemberCount": 0,
              "incompleteMemberTaskIds": [],
              "memberProgressPercent": null,
              "predecessorMilestoneTaskIds": [],
              "incompletePredecessorMilestoneTaskIds": [],
              "membersCompleted": false,
              "predecessorsCompleted": true,
              "ready": null,
              "blocked": false,
              "manualEvent": true,
              "completionInconsistent": false
            },
            "memberDurationSum": 0,
            "memberWeightedProgressSum": 0,
            "overdue": false,
            "upcoming": true,
            "atRisk": false,
            "riskTaskIds": [],
            "risks": []
          }
        ]
      }
    }
  }
  ```

## 13. 프로젝트 템플릿 API (Issue #195)

프로젝트 템플릿 등록, 관리, 복제 및 템플릿 기반 새 프로젝트 생성을 지원한다.
작업 일정은 첫 작업 기준 근무일 오프셋(`offsetDays`)으로 직렬화되며, 템플릿 인스턴스화 시 입력받은 프로젝트 시작일과 작업 캘린더를 기반으로 스케줄링 엔진(`recalculateFinishStartDependencies`, `recalculateHierarchy`)을 통해 모든 일정이 자동 재계산된다.

### `GET /api/project-templates`

템플릿 목록을 조회한다.

- 인증: 불필요 (Public-read)
- Query Parameters:
  - `activeOnly` (boolean, 기본 `true`): 활성 템플릿만 조회
  - `search` / `query` (string, 선택): 템플릿 이름 또는 설명 검색어
- Response: `200 OK`
  ```json
  {
    "data": [
      {
        "id": "tmpl-uuid",
        "name": "표준 입고 자동화 템플릿",
        "description": "물류 입고 자동화 표준 일정 및 설비 템플릿",
        "sourceProjectId": "1",
        "sourceProjectName": "원본 프로젝트",
        "active": true,
        "taskCount": 4,
        "milestoneCount": 1,
        "processCount": 1,
        "equipmentCount": 2,
        "systemCount": 1,
        "createdAt": "2026-09-27T00:00:00.000Z",
        "updatedAt": "2026-09-27T00:00:00.000Z"
      }
    ]
  }
  ```

### `POST /api/project-templates`

기존 프로젝트의 일정(상대 오프셋), WBS 계층, FS 링크, 리소스 배정 및 물류 마스터/연결을 추출하여 템플릿을 생성한다.

- 인증: 프로젝트 편집 세션 필요 (`mastergantt_edit` 쿠키)
- Headers:
  - `If-Match: "{revision}"` (필수)
  - `Content-Type: application/json`
  - `Origin` (허용된 Origin 검증)
- Request Body:
  ```json
  {
    "sourceProjectPublicId": "source-project-uuid",
    "name": "새 템플릿 명칭",
    "description": "템플릿 설명 (선택)"
  }
  ```
- Response: `201 Created`
  - `Location: /api/project-templates/{templateId}`
  - Body: 템플릿 상세 DTO (`data.previewTasks` 포함)

### `GET /api/project-templates/{templateId}`

템플릿 상세 정보 및 작업 미리보기 목록을 조회한다.

- 인증: 불필요 (Public-read)
- Response: `200 OK`
  ```json
  {
    "data": {
      "id": "tmpl-uuid",
      "name": "표준 입고 자동화 템플릿",
      "description": "설명",
      "sourceProjectId": "1",
      "sourceProjectName": "원본 프로젝트",
      "active": true,
      "taskCount": 4,
      "milestoneCount": 1,
      "processCount": 1,
      "equipmentCount": 2,
      "systemCount": 1,
      "previewTasks": [
        {
          "externalId": "task-t1",
          "name": "설비 설계",
          "type": "task",
          "scheduleMode": "auto",
          "offsetDays": 0,
          "duration": 2,
          "parentExternalId": "task-s1",
          "siblingOrder": 1
        }
      ],
      "sourceRevision": 8,
      "createdAt": "2026-09-27T00:00:00.000Z",
      "updatedAt": "2026-09-27T00:00:00.000Z"
    }
  }
  ```

### `PATCH /api/project-templates/{templateId}`

템플릿 이름, 설명, 활성 상태를 수정한다.

- 인증: Origin 검증
- Request Body:
  ```json
  {
    "name": "수정된 템플릿 명칭",
    "description": "수정된 설명",
    "active": true
  }
  ```
- Response: `200 OK`

### `DELETE /api/project-templates/{templateId}`

템플릿을 삭제한다. 이미 인스턴스화된 프로젝트에는 영향을 주지 않는다.

- 인증: Origin 검증
- Response: `200 OK`
  ```json
  { "success": true }
  ```

### `POST /api/project-templates/{templateId}/duplicate`

템플릿을 복제하여 새로운 독립 사본 템플릿을 생성한다.

- 인증: Origin 검증
- Request Body: `{ "name": "복제된 템플릿 명칭" }` (선택)
- Response: `201 Created`

### `POST /api/project-templates/{templateId}/instantiate`

템플릿을 기반으로 지정된 시작일자에 맞춰 일정을 자동 재계산하고 새 프로젝트를 생성한다.

- 보안: Origin 검증 및 프로젝트 생성 rate limit 적용
- Request Body:
  ```json
  {
    "name": "새 프로젝트 명칭",
    "ownerName": "담당자 / 소유자 명칭",
    "editPassword": "새 편집 비밀번호 (1~12자)",
    "projectStartDate": "2026-11-02",
    "description": "프로젝트 설명 (선택)"
  }
  ```
- 동작:
  - 템플릿의 첫 시작일 기준 상대 근무일 오프셋(`offsetDays`)을 지정된 `projectStartDate`에 더해 시작일 계산 (공휴일/주말 회피).
  - FS 링크 및 WBS Summary 계층 자동 재계산 (`recalculateFinishStartDependencies` + `recalculateHierarchy`).
  - 모든 진척률(`progress`) 0% 초기화.
  - 리소스 배정 및 물류 마스터(공정, 설비, 시스템, 역할, 링크) 독립 ID로 복제.
  - 새 프로젝트의 편집 세션 쿠키(`mastergantt_edit`) 발급.
- Response: `201 Created`
  - `Location: /projects/{newProjectPublicId}`
  - `Set-Cookie: mastergantt_edit=...`
  - Body: `InstantiateProjectTemplateResponse`

## Logistics Type Catalog API (Issue #280)

일반 읽기:
- `GET /api/logistics-catalog/types` — active 설비/시스템 유형의 `code`, `name`만 반환한다.

관리자 세션:
- `POST /api/logistics-catalog/admin-sessions`
- `DELETE /api/logistics-catalog/admin-sessions`
- `PUT /api/logistics-catalog/admin-password`

관리자 카탈로그:
- `GET/POST /api/logistics-catalog/admin/equipment-types`
- `PATCH /api/logistics-catalog/admin/equipment-types/{code}`
- `GET/POST /api/logistics-catalog/admin/system-types`
- `PATCH /api/logistics-catalog/admin/system-types/{code}`

Mutation은 exact Origin과 `If-Match: "<catalog revision>"`을 요구한다. stale revision은 412, 인증 없음은 401, 중복/DB 무결성 충돌은 409 계열로 처리한다. hard delete와 stable code 변경은 제공하지 않는다.

## Issue #288 Resource developer grade

Resource Catalog의 Resource 응답은 `developerGrade: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT" | null`을 포함한다. Resource 생성/수정 요청은 동일한 `developerGrade` 값을 선택적으로 받으며 빈 문자열·대소문자 변형·지원하지 않는 값은 `400 INVALID_REQUEST`로 거부한다. Group에는 개발자 등급 의미를 부여하지 않는다.

`PUT /api/projects/{publicId}/logistics/systems/{systemId}/resource-roles`에서 새로운 `developer` 역할 조합은 대상 Resource의 `developerGrade`가 필수다. 미지정이면 `409 DEVELOPER_GRADE_REQUIRED`를 반환한다. migration 이전부터 존재하던 동일 `developer + grade NULL` 조합을 그대로 보존하는 요청은 호환성을 위해 허용하며, 역할 해제는 Resource 등급을 수정하지 않는다. 기존 edit-session, Origin, strong `If-Match`, project revision 계약은 유지한다.


## Issue #289 — Project master catalog API

- `GET /api/project-master/catalog`: Project 생성/편집용 active 사업부·제품·사업장/법인과 catalog revision을 반환한다.
- `POST|DELETE /api/project-master/admin-sessions`: 별도 project-master 관리자 세션을 생성/종료하며 로그인은 bounded rate-limit을 적용한다.
- `PUT /api/project-master/admin-password`: 인증된 관리자 비밀번호를 회전하고 기존 세션을 revoke한다.
- `GET|POST /api/project-master/admin/items`, `PATCH /api/project-master/admin/items/{itemId}`: 전체 master 목록/usage count 조회와 추가·표시명·활성 상태·정렬 순서 변경을 제공한다. mutation은 Origin, 관리자 Cookie와 strong `If-Match` catalog revision을 요구한다.

Project create/update request는 `businessUnitId/productId/siteEntityId: string | null`을 선택적으로 받는다. canonical Project DTO/List는 선택된 항목을 `{id, code, name, active}`로 반환한다. 신규 선택은 inactive를 거부하지만 현재 Project의 inactive 참조는 다른 메타데이터 저장 때문에 제거되지 않는다. 사용 중 stable code 변경은 `409 PROJECT_MASTER_ITEM_IN_USE`로 거부한다.

## Issue #344 — Task DELETE 실패 후 frontend canonical 복구

서버 API 계약 변경 없음. frontend의 canonical snapshot 수용·실패 복구를 보완한다. Task DELETE 성공은 기존처럼 revision을 증가시키고 canonical full snapshot을 반환한다. Issue #345 이후 마지막 child 삭제·이동은 성공한다. 유효한 거부 조건(401/412 또는 보호되는 Dependency endpoint 등)은 현재 mutation만 거부하며, 이전 성공 삭제나 revision을 되돌리지 않는다. unrelated Link 보존, 인증·Origin·strong `If-Match` 계약은 유지한다.

Frontend는 현재 Project `publicId`와 마지막 확정 revision을 기준으로 snapshot을 확인한다. 다른 Project snapshot과 더 낮은 revision은 적용하지 않는다. `401/409/412/network` 실패 뒤 canonical GET은 `cache: "no-store"`로 요청하고, 확인 가능한 같은 revision 이상의 서버 snapshot만 적용한다. GET 실패 또는 오래된 응답에서는 마지막 확정 snapshot을 기존 Gantt 인스턴스에 동기화한다. 이 fallback은 서버의 현재 상태를 새로 확인했다는 의미가 아니며, 오류 안내와 재조회 경로를 유지한다. 실패한 요청을 자동 재전송하지 않는다.

## Issue #345: 빈 Summary API 계약

Summary는 자식 수와 무관하게 유효한 WBS 컨테이너다. 모든 canonical GET/mutation 응답에서 일정 있는 Task/Milestone 자손이 없으면 `type: summary`, `scheduleMode: auto`, `requestedStart/start/end/duration/progress: null`을 반환한다. 빈 Summary들만 중첩된 경우도 동일하다. 이름/ID/parent/order·직접 Resource/Group·물류 `self/subtree` 연결은 유지한다. Leaf의 필수 날짜·기간·진척, Summary Dependency endpoint 금지는 유지한다.

`POST /api/projects/{publicId}/tasks`는 `{ "name": "설계", "type": "summary" }`와 선택적인 `parentTaskId`로 빈 Summary를 직접 생성한다. Summary의 `start/end/duration/progress` 입력은 생략 또는 명시적 null만 허용하고 `scheduleMode`는 생략/auto만 허용한다. `requestedStart`는 파생 응답 필드이며 create 입력 allowlist에 없으므로 명시하면 unknown field로 거부한다. Task/Milestone은 기존 strict schedule 입력이 필요하다. hierarchy `kind:create`의 task seed도 동일하다. Summary PATCH는 이름·description·URL·명시 Milestone 소속만 직접 변경할 수 있으며 일정·진척·상태·Baseline 수동 입력을 허용하지 않는다. 생성/복사/직접 편집으로 저장한 description/URL은 부모가 비거나 일정 재계산이 발생해도 보존한다.

단건 DELETE는 빈 Summary 자체를 삭제할 수 있다. 자손이 있는 Summary는 기존 `includeDescendants=true` 확인 경로를 이용한다. 마지막 child/선택 subtree 삭제 또는 reparent/indent/outdent 이후에도 범위 밖 부모가 비었다는 이유로 `EMPTY_SUMMARY_NOT_ALLOWED`를 반환하지 않는다. 한 논리적 변경의 transaction/revision/changed/deleted ID 계약과 보호 정책은 유지한다. 과거 오류 코드는 legacy error adapter의 호환 mapping만 남아 있으며 이 조건에서는 발생하지 않는다.

프로젝트/Subtree copy는 null 일정 상태를 보존한다. Template preview의 `offsetDays/duration`은 미산정 Summary에 null이며 인스턴스화의 날짜 이동은 실제 Leaf에만 적용한 뒤 Summary를 재파생한다. calendar preview의 before/after 날짜 필드는 미산정 Summary에 null을 표현할 수 있다. Excel Export는 해당 행을 유지하고 null 일정 셀을 공란으로, SVG/PNG는 행을 유지하고 Grid는 —/Chart는 bar 없이 처리한다.

Import는 [IMPORT_SCHEMA.md](IMPORT_SCHEMA.md)의 pure payload validator만 이번 범위에 포함한다. 새 Import 화면/preview/commit API는 구현하지 않으며 실제 transaction Import 성공을 주장하지 않는다.


## Issue #303 — Task status / progress canonical contract

Task-level `status`는 Project `status`와 별도이며 `not_started | in_progress | completed`만 허용한다. 일반 Task/Milestone의 canonical response에는 status가 포함되고 Project Template instantiate 응답도 동일한 Task shape를 반환한다.

Task create/update에서 status와 progress는 하나의 mutation/revision에 저장한다. `progress=100`은 `completed`, `status=completed`는 `progress=100`, `status=not_started`는 `progress=0`으로 정규화한다. 완료 상태에서 progress를 100 미만으로 낮추면 `in_progress`가 되며, `in_progress`는 0~99를 허용한다. 서버는 완료/진행률 모순 조합을 canonical snapshot에 저장하지 않는다.

Summary는 직접 status를 PATCH하지 않는다. 기존 derived progress가 정확히 100이면 completed, 0보다 크고 100 미만이면 in_progress, 0 또는 미산정(null)이면 not_started로 파생한다. status/progress 변경은 요청/적용 일정, Dependency Link, revision/If-Match/Origin/edit-session 계약을 변경하지 않는다.

## Issue #335 task-commands linked sibling reorder

기존 `POST /api/projects/{publicId}/task-commands` schema를 변경하지 않는다.

- `{"kind":"move","taskId":"...","direction":"up|down"}`: 정의상 같은 parent의 sibling order만 변경하므로 linked Task에도 허용한다.
- `{"kind":"reparent","taskId":"...","anchorTaskId":"...","placement":"before|after"}`: 계산된 target parent가 source의 현재 parent와 같을 때만 linked source/anchor/descendant를 허용한다.
- `placement:"child"` 또는 target parent가 달라지는 before/after는 #430부터 source subtree의 **boundary-crossing Dependency**가 없을 때 허용한다. 내부 Link는 identity/endpoints/type/lag를 보존한다. linked leaf anchor를 Summary로 바꾸는 `child`는 계속 거부한다.

성공은 기존 transaction에서 sibling order를 정규화하고 Project revision을 정확히 +1 한 canonical snapshot을 반환한다. Link ID/endpoints/type/lag와 Task requestedStart/start/end/duration/scheduleMode/status/progress는 reorder로 변경하지 않는다. 실패 시 기존 401/403/404/409/412 계약과 rollback을 유지한다. 새 route, DTO field, DB migration은 없다.

### Issue #299 — Chart 수직 sibling reorder

Chart bar 수직 Drag & Drop은 새 endpoint 없이 기존 `POST /api/projects/{publicId}/task-commands`의 `reparent(before|after)`를 사용한다. edit session, Origin, strong `If-Match`, transaction, revision, canonical response 계약은 기존 hierarchy mutation과 동일하다. #335에 따라 linked same-parent sibling reorder는 허용하고 cross-parent implicit reparent는 만들지 않는다. vertical gesture 한 번은 hierarchy command 1회만 발생시키며 Task PATCH와 중복 저장하지 않는다.

## Issue #412 — Resource global roles

Resource Catalog의 Resource 표현은 `roles` 배열을 반환한다.

```json
{
  "id": "<resource uuid>",
  "name": "홍길동",
  "developerGrade": "ADVANCED",
  "roles": ["PI", "DEVELOPER"],
  "active": true
}
```

`POST /api/resources`와 `PATCH /api/resources/{resourceId}`는 optional `roles`를 받는다. 허용값은 `PI`, `DEVELOPER`, `EQUIPMENT_OWNER`이고 요청 내 중복은 `400 INVALID_REQUEST`로 거부한다. 응답 배열은 위 stable 순서로 canonicalize한다. Resource Group create/update에는 `roles`를 허용하지 않는다.

역할 변경은 기존 Resource Catalog 관리자 session, mutation Origin 검증, strong catalog `If-Match`, stale `412 CATALOG_REVISION_MISMATCH`, canonical Resource Catalog response 계약을 그대로 사용한다. 실제 역할 변경은 catalog revision을 정확히 +1 하지만 동일 canonical 배열은 no-op이다. `DEVELOPER` role 편집은 `developerGrade`를 자동 변경하지 않는다.

Task assignment search/assigned-target DTO에는 이 Issue에서 roles를 새로 결합하지 않는다. 역할 적합성 기반 Task assignment는 후속 #413의 범위다.

## Issue #485 — Task assignment와 Global Role

`PUT /api/projects/{publicId}/tasks/{taskId}/assignments`의 개인 Resource target은 `kind`, `id`, 선택적 `allocation`만 사용한다. Task별 수행 역할은 저장하지 않는다.

- 호환용 request `role`은 omitted/null만 허용하고 non-null 값은 invalid request다.
- canonical `ProjectAssignmentDto.role`은 Resource/Group 모두 null이다. 역할 정보가 필요하면 assignment target/Resource catalog의 Global `roles`를 사용한다.
- `assignment-targets?kind=resource&role=...`의 `role`은 **Global Role 후보 검색 조건**이다. MAX_SEARCH_RESULTS 적용 전에 서버에서 필터하며 catalog revision 계약을 유지한다.
- Global Role 변경은 Task assignment usage 때문에 차단하지 않는다. `ASSIGNMENT_ROLE_INVALID`/`RESOURCE_ROLE_IN_USE` Task-role 오류는 더 이상 사용하지 않는다.
- Project Copy/Template은 Task별 role을 보존하지 않고 assignment/allocation만 보존한다. legacy template의 `assignmentRole`은 읽을 수 있으나 instantiate 시 무시한다.

## Issue #414 — Global Role 기반 Resource workload 응답

- Grand Total M/D·M/M은 assignmentId 기준 한 번만 합산한다.
- 각 개인 assignment의 역할 표시는 Resource의 현재 Global `roles`를 사용한다. 역할이 없으면 `UNSPECIFIED` 분류를 사용한다.
- 복수 Global Role Resource는 동일 assignment가 여러 role subtotal에 포함될 수 있으므로 role subtotal은 비가산 분류다. subtotal 합은 Grand Total과 일치할 필요가 없다.
- `unspecifiedRoleCount`는 Global Role이 없는 Resource assignment 수다.
- 기존 `assignmentRoles` query key는 호환을 위해 유지하되 Global Role 필터 의미다. resource/Global Role/developerGrade 조건은 같은 Resource assignment에서 AND로 만족해야 한다.
## Issue #415 — Excel Resource Effort 옵션

`POST /api/projects/{publicId}/exports/excel` 요청에 optional boolean `includeResourceEffort`를 추가한다. true이면 서버는 #414와 동일한 기본 range 및 `RESOURCE_MD_PER_MM` 환경값으로 Resource workload를 계산하고, export 대상 Project snapshot의 revision과 workload `projectRevision`을 비교한다. 불일치하면 기존 stale 보호와 동일하게 412 `REVISION_MISMATCH`를 반환한다.

`GET /api/projects/{publicId}/resource-workload`의 assignment detail에는 additive field `effectiveWorkingDays`가 포함된다. 이 값은 assignment/range clipping 및 Project/Group/Resource Calendar override를 적용한 canonical 근무일 수이며, Excel은 이를 재계산하지 않는다.


## Issue #461 Editor의 기존 소속 API 사용

신규 endpoint/DTO/authorization 계약은 없다. Task/Summary 기본 저장은 변경된 허용 기본 필드와 `explicitMilestoneTaskId`를 기존 Task PATCH 한 요청에 담는다. omission은 기존 직접 지정 보존, null은 직접 지정 해제·상속 복귀다. Summary는 `name`, `description`, `url`, `explicitMilestoneTaskId`만 전송하며 일정·진척·상태·Baseline은 계속 파생/read-only다. Milestone 소속 탭은 기존 `POST /api/projects/{publicId}/milestone-memberships`의 changes를 한 번 전송한다.

UI canonical parser는 `operation.kind=milestoneMembership`을 Task mutation으로 수락하고 응답 전체 tasks/links/project.revision을 Workspace와 열린 Editor에 함께 적용한다. 클라이언트 dirty/pending/완료 disable은 서버 권한을 대신하지 않는다. Editor 실패는 초안을 보존하며 412 이후 명시 GET·폐기 확인·최신 값 검토가 필요하고 자동 재전송하지 않는다. 완료/재개는 기존 status PATCH이며 재개와 소속 batch를 숨은 복합 요청으로 만들지 않는다.


## Issue #463: Milestone Dashboard API

### `GET /api/projects/{publicId}/milestone-dashboard`

Public-read, Node runtime, `Cache-Control: private, no-store`. 인증/Origin/If-Match 없는 조회이며 DB 및 revision을 변경하지 않는다. 보호 mutation의 기존 session/Origin/revision 계약은 유지한다. 모든 대상 ID는 immutable public UUID다. 정확한 필드 타입은 [milestone-dashboard.ts](../src/contracts/milestone-dashboard.ts), 계산·분모는 [Milestone 대시보드 계약](MILESTONE_STAGE_GATES.md#issue-463-단계-대시보드-읽기-모델)을 따른다.

| Query | 검증/기본값 |
| --- | --- |
| search | 이름/externalId/taskId substring, trim, 최대200자. casing은 echo에서 보존 |
| milestoneIds | 표시 S 선택, F 공수는 유지 |
| asOfDate | YYYY-MM-DD, 생략 시 현재 Project timezone 날짜 |
| horizonDays | 정수1..90, 기본14 |
| from / to | YYYY-MM-DD, F 기간만 제한. 생략 시 일반 Task 일정 min/max; 빈 Project는 기준일 조회 범위. resolved from>to이면400 |
| resourceIds / assignmentRoles / developerGrades | 동일 개인 assignment에 AND 적용. 수행 역할 PI/DEVELOPER/EQUIPMENT_OWNER/UNSPECIFIED, 등급 BEGINNER/INTERMEDIATE/ADVANCED/EXPERT/UNSPECIFIED |
| processIds / equipmentIds / systemIds / roleResourceIds | 기존 물류 direct/subtree/coordination matcher 재사용 |
| activeOnly / includeDescendantProcesses | true/false만, 기본false/true |
| mdPerMm | 유한 양수 또는 null 문자열, 생략 ENV 정책 |

배열은 반복 key/CSV를 모두 지원하고 unique/sort한다. 배열별 최대500 고유 값, query 직렬화 최대16384자다. unknown query, 반복 scalar, 빈/잘못된 배열 ID·enum·날짜·숫자는400 `INVALID_REQUEST`다. 구문상 유효하지만 현재 Project/catalog에 없는 선택은 정상 empty-match이며 전체 범위로 확대하지 않는다. 잘못된/없는 publicId는404 `PROJECT_NOT_FOUND`, 내부 오류는500 `INTERNAL_ERROR` 공통 envelope이며 SQL/stack/path를 노출하지 않는다.

200 `{data: MilestoneDashboardDto}`는 projectPublicId/projectRevision/catalogRevision/calculatedAt/timezone/asOfDate/horizonDays/filters/workloadRange/mdPerMm/mdPerMmSource, kpi/rows/scope/effort/catalog를 반환한다. filters의 요청 날짜 omission은 null, `mdPerMmProvided`는 omission=false/명시 숫자 또는null=true다. root 날짜/기준값은 resolved 결과다. kpi 비율은 numerator/denominator/percent와 대상 ID, count는 count+milestoneTaskIds를 함께 제공한다. rows는 full E/P의 stageGate·raw 소속 진척 numerator/denominator·위험 원인·scopedTaskIds/effort다. effort는 전체 F의 assignment detail, role totals, hidden 단계 포함 bucket과 null 미지정 bucket이며 rows 합으로 Grand Total을 대체하지 않는다. catalog는 Project 관련 단계/물류/참조 Resource의 최소 이름/code/active/grade 후보이며 관리자 데이터 전체를 공개하지 않는다.

기존 Logistics dashboard는 additive `milestoneStages={milestoneTaskIds,rows}`로 같은 full-stage projection을 제공한다. 기존 includedTaskIds/progress/plannedMd/경보 수치는 확장하지 않는다. effort.mdPerMmSource를 추가하고 숨은20일 환산을 제거하므로 설정이 없으면 plannedMm/mdPerMm=null이다. `mdPerMm=null`은 ENV를 무시하며 invalid/빈/반복 mdPerMm은 이전의 조용한 무시 대신400을 반환한다.

단계→Resource drill은 기존 `GET /api/projects/{publicId}/resource-workload?from=&to=`를 같은 기간으로 호출한다. 기존 API 필드·ENV 환산·4자리 rounding은 N/A(변경 없음)이며 UI가 range echo/Project/Catalog revision을 검사하고 받은 개인 assignment만 표시 필터한다. Stage raw 공수 및 query 환산 기준과 기존 Resource 기간 subtotal/ENV 기준을 구분하고, scope 해제는 기본 조회로 복귀한다. 이 동작은 Resource API에 새 필터나 계산 엔진을 추가하지 않는다.

## Issue #524 Resource Dashboard 조회 PLAN

`GET /api/projects/{publicId}/resource-dashboard`와 `GET /api/projects/{publicId}/resource-dashboard/details`는 현재 Project public-read 정책(UUIDv4+Project 존재 확인)을 적용하는 stateless readonly API다. 성공·오류 응답은 `private, no-store`, `X-Content-Type-Options: nosniff`, `X-Request-ID`를 제공하며 쿠키/CORS 권한을 추가하지 않는다. detail은 동일 query/filter/snapshotId를 요구하며 stale이면409 REPORT_STALE다.

정확한 query/DTO/선택·검색·null·snapshot·budget 계약은 [Resource KPI 공통 집계](RESOURCE_KPI_DASHBOARD.md#issue-524-서버-report-plan과-공개-계약)와 `src/contracts/resource-dashboard.ts`를 따른다. mode는 Resource/Group projection만 선택한다. 새 API는 unknown/stale/다른 Project/Project 미연결 public ID를400 INVALID_SELECTION으로 거부한다. 기존 resource-workload 및 Stage/Logistics 응답/4자리 의미는 변경하지 않는다. fullTask5000/Assignment8000/Link20000/Calendar rule·date각20000/연결Group소속16000,366일, Group 반복16000/cell5000/WBS누적node50000/path이름20000자/report·detail각2MiB/detail100 등의 유한 한도를 넘으면422 REPORT_LIMIT_EXCEEDED이고 완전한 합계처럼 부분 결과를 반환하지 않는다.


Report query는 `from`, `to`, `asOfDate`, `search`, `taskSearch`, `mode=resource|group`, `resourceActivity=all|active|inactive`, `groupActivity=all|active|inactive`, `mdPerMm` 및 배열 `resourceIds/groupIds/roles/developerGrades/milestoneIds/taskIds/wbsRootIds/statuses`다. 배열은 반복 key 또는 comma 값이며 exact duplicates는 unique/sort한다. Query 전체32768자, 검색각200자, 배열축 raw200/전체400개다. 빈 배열을 전송하지 않고 필터 해제는 key omission을 사용한다. scalar 중복과 unknown key는400이다. 날짜 echo omission=null과 resolved range/asOfDate를 구분한다.

Detail query는 동일 report 조건에 필수 `snapshotId=<64 lowercase hex>`, `dimension`, 필요 `id`, optional `milestoneTaskId`, `metric`, `view=tasks|assignments`, `offset=0..8000`, `limit=1..100`(기본50)를 더한다. Row/cell의 selector에서 Group id=null은 id=ungrouped, Milestone id=null 및 milestoneTaskId=null은unassigned로 변환한다. all/diagnostic은id를 생략한다. diagnostic은 view=tasks, 완전미할당/Group-only/개인미배정/unset metric만 허용한다. Task KPI는 view=tasks로 고유 Task ID 집합, Assignment KPI는 view=assignments로 원시 grain을 resolve한다.

Report `data`는 schema/projectPublicId/projectRevision/catalogRevision/calendarRevision/snapshotId/calculatedAt/asOfDate/timezone/filters/range/rangeFallback/mdPerMm/mdPerMmSource/scope, compact summary/resources/groups/roleTotals/milestones/stages/diagnostics/catalog/metadata다. Resource/Group 행은 서버가 계산한 assignmentRange를 포함한다. full stage 진척/Ready/Blocked와 selected Task summary는 별개다. Detail `data`는 동일 schema/identity/revision과 selector/view/offset/limit/totalCount/nextOffset/rows다. 행은 Task/WBS/Milestone public identity와 canonical Task 일정·status/progress, 개인 Assignment가 있을 때 개인 분류·투입기간·raw 계획 공수를 포함한다. 빈 결과나 미할당 진단에 가짜 Assignment를 만들지 않는다.

`mdPerMmProvided=false`인 report filter를 상세 query로 재전송할 때 mdPerMm은 생략한다. explicit null은문자열null이다. 동일 filter에 projection mode만 바꿀 수 있으며 다른 날짜/filter/환산 또는 데이터 변경은409 REPORT_STALE다. Task 삭제로 선택 ID가 stale된 detail도409를 반환하고 report 조회의 INVALID_SELECTION과 구분한다. 예산은422 REPORT_LIMIT_EXCEEDED, Calendar same-level conflict는409 RESOURCE_CALENDAR_EXCEPTION_CONFLICT, 존재하지 않는 Project는404 PROJECT_NOT_FOUND다. 오류에는 SQL/stack/내부PK/secret을 노출하지 않는다.


## Issue #526 Milestone roll-up 조회 확장

기존 `resource-dashboard/1` report/detail은 호환 유지한다. report는 `reference`/`excluded` compact summary와 `milestoneSelection`을 항상 반환하며 TypeScript 타입은 additive optional이다. reference는 Milestone 필터만 제거, excluded는 실제 Assignment 집합 차이다. 각 summary.selector.assignmentScope는 milestoneReference/milestoneExcluded, 기존 선택은 selected다. Detail query에 optional assignmentScope를 추가하고 omission을 selected로 echo한다. diagnostic은 selected만 허용한다. optional resourceId는 dimension=group에서만 public UUID 문자열로 받으며 null은400이다.

신규 `GET /api/projects/{publicId}/resource-dashboard/group-children`은 동일 report filters와 snapshotId/groupId, optional milestoneTaskId, offset/limit를 사용한다. groupId=ungrouped와 milestoneTaskId=unassigned는 null이며 Milestone omission은 전체다. metric/assignmentScope/resourceId는 이 경로에서400이다. 동일 public-read guard와 성공·오류 private/no-store/nosniff/X-Request-ID를 적용한다. default50/max100/offset8000, pagecells5000 및 JSON2MiB를 적용한다.

응답 `{data: ResourceDashboardGroupChildrenDto}`는 schema/snapshotId/projectPublicId/projectRevision/catalogRevision/calendarRevision/filters/range/asOfDate/mdPerMm/mdPerMmSource/groupId/optional milestoneTaskId/summary/offset/limit/totalCount/nextOffset/rows다. rows는 Group 교집합 ResourceDashboardRow이며 selector.dimension=group/id=groupId/resourceId를 유지한다. 개인 ID 순 페이지, Milestone 예정일+ID 순/미지정 마지막이다. 현재 필터에 없는 유효 Group 구성원 상세는200empty, 다른 Group/미연결 Resource는400 INVALID_SELECTION, source/scope 변경은409 REPORT_STALE다. full snapshot 예산 초과는 기존422를 유지한다. 정확한 계산·null·범위는 [Resource KPI 계약](RESOURCE_KPI_DASHBOARD.md#issue-526-서버-milestone-roll-up-계약)을 따른다.


## Issue #527 Resource Plan 공개 조회

`GET /api/projects/{publicId}/resource-dashboard?granularity=week|month`는 기존 `resource-dashboard/1`에 optional `plan`을 추가한다. granularity 생략 시 Plan 계산·필드가 없고 기존 raw/null/legacy 응답을 유지한다. mode와 granularity는 projection이므로 snapshotId에서 제외한다. normalized filters에는 요청 granularity를 echo하며 기간·개인 조건·Task 조건·asOfDate·M/M 정책은 계속 identity에 포함한다. 같은 normalized 조회의 기본/week/month는 동일 snapshotId다.

Plan은 periods/population/totals/resources/groups/metadata를 제공한다. Resource는 R 전체의 안전한 이름/code/active/groupIds/Global Role/개발 등급을 포함해 0부하 개인을 유지한다. Group은 R 구성원의 고유 resourceIds만 반환한다. 각 summary/cell은 selected/project 지표 쌍이며 cell.periodKey는 periods.key다. 개인별 sparse Milestone에는 canonical 이름/예정일, capacityReferenceOnly/projectReferenceOnly와 projectReferenceRow를 제공한다. Milestone의 selected는 기여, project는 동일 개인 Project 전체 참고로서 Milestone 귀속 공수나 과투입이 아니다.

신규 GET 경로는 다음과 같다. 세 경로 모두 기존 public-read Project guard와 성공/오류 private/no-store/nosniff/X-Request-ID를 사용하고 session 없이 조회한다.

| 경로 | selector | 추가 필수 조건 | 응답 view |
| --- | --- | --- | --- |
| `/resource-dashboard/plan/daily` | total/group/resource/resourceMilestone | 없음 | daily |
| `/resource-dashboard/plan/day-resources` | total/group | date | day-resources |
| `/resource-dashboard/plan/day-assignments` | resource/resourceMilestone | date | day-assignments |

모든 상세는 기존 report filters와 snapshotId(64자리 SHA256), granularity, periodId, row, demandScope를 필수로 보낸다. periodId=all은 조회 전체, 나머지는 해당 granularity의 실제 periods.key다. date는 부모 periodId의 clipped 범위 안이어야 한다. row=group은 groupId=UUID|ungrouped, row=resource는 resourceId=UUID, row=resourceMilestone은 resourceId와 milestoneTaskId=UUID|unassigned를 요구한다. total에는 ID를 보내지 않는다. demandScope=selected|project를 생략하지 않는다. 기본 offset0/limit50, 최대 offset8000/limit100이며 반복 scalar·unknown key·잘못된 조합은400 INVALID_REQUEST다. metric/view/assignmentScope는 새 경로에서 허용하지 않는다.

응답 `{data: ResourcePlanDetailsDto}`는 schema/projectPublicId/snapshotId/Project·Catalog·Calendar revisions, filters/range/asOfDate/mdPerMm/mdPerMmSource, granularity/periodId/selector/demandScope/optional date, view/offset/limit/totalCount/nextOffset/rows를 echo한다. Daily는 날짜별 numeric metrics이며 Assignment ID 배열을 반복하지 않는다. day-resources는 Resource ID 안정 정렬, 0부하 개인 포함 및 안전한 분류 metadata와 당일 metrics를 반환한다. day-assignments는 Resource ID→Task ID→Assignment ID 안정 정렬의 별도 bounded 원인 페이지이며 날짜·투입률·근무 여부·일별 known/planned M/D, canonical Task/원시 Assignment 기간, Milestone 이름, WBS public path를 제공한다. page를 전체 KPI로 재합산하지 않는다.

예시: `plan/daily?from=2026-10-19&to=2026-10-20&granularity=week&snapshotId=<report.snapshotId>&periodId=all&row=resource&resourceId=<R>&demandScope=project`. 다음 원인 조회는 같은 context에 `date=2026-10-19`를 추가해 `plan/day-assignments`로 보낸다. Milestone 행의 전체 과투입 참고 원인은 row=resource/demandScope=project로 조회해 선택 Milestone 밖 원인을 유지한다. row=resourceMilestone/demandScope=project 자체는 해당 Milestone의 Project 기여이므로 report Milestone.project 참고값과 동일하다고 해석하지 않는다.

현재 snapshot을 먼저 확인해 source/filter/환산 변경은409 REPORT_STALE, 이후 foreign ID·R 밖 개인·비표시/멤버 없는 Group·잘못된 실제 period/date는400 INVALID_SELECTION이다. 기간366/resourceDays200000/assignmentDays1000000/matrixCells5000/응답 JSON2097152 bytes를 초과하면422 REPORT_LIMIT_EXCEEDED다. 실제 `{data}` envelope까지 bytes를 검사하며 부분 기간·개인을 절삭하지 않는다. 전체 계산·Capacity·unknown 의미는 [Resource Plan 계약](RESOURCE_KPI_DASHBOARD.md#issue-527-backend-resource-plan-범위와-api)을 따른다.

## Issue #528 — 정확한 Resource·일정 drill 조회

`GET /api/projects/{publicId}/resource-dashboard/scope`와 `POST /api/projects/{publicId}/resource-dashboard/query`는 공개 읽기 전용이다. GET의 `view=context`는 원본 데이터 context만 반환하며 기간 계산을 하지 않는다. `view=dashboard`는 기존 report 필터와 snapshotId/dimension/id/metric/assignmentScope/optional milestoneTaskId/resourceId를 사용하고, `view=plan`은 기존 granularity/snapshotId/row/periodId/demandScope와 optional date를 사용한다. 두 scope projection 모두 offset/limit를 거부하며 전체 고유 일반 Task IDs≤5000, 개인 Assignment IDs≤8000, 건수와 ancestorSummaryIds를 반환한다. 조상 Summary는 표시 context이며 taskCount 분모에 포함하지 않는다. GET에서 변경되거나 삭제된 필터 대상은 기존 상세와 같이409 REPORT_STALE, fresh snapshot의 외부 selector는400 INVALID_SELECTION이다.

POST는 exact Origin을 요구하되 편집 session은 요구하지 않는다. 본문은 실제 UTF-8 stream1MiB 제한의 `readBoundedJson`을 사용한다. JSON media/charset/encoding 위반은415, JSON·descriptor 문법·필터·raw 입력 배열 상한 위반은400, stream 상한 초과는413이다. 원본 원장·기간366일·projection/cells/serialized response2MiB 등 계산 한도는422이며 절삭하지 않는다. 성공·오류는 private/no-store/nosniff/request ID를 반환하며 쿠키·CORS 권한·서버 token·원장 mutation을 추가하지 않는다.

본문 계약은 `src/contracts/resource-drill.ts`다. `{sourceContext,scope,filters,projection}`을 받으며 scope는 `scheduleSelection/nodeIds≤5000`, `summarySubtree/rootId`, `exactAssignments/assignmentIds≤8000`이다. raw 배열 상한은 중복 제거 전에 검사하고 정규화된 exact set은 정렬·중복 제거한다. 명시 빈 배열은 빈 집합이다. scheduleSelection은 일반 Task와 Summary의 일반 Task 자손만 허용하며 Milestone 노드는 거부한다. exactAssignments는 해당 Project 일반 Task의 개인 Assignment만 허용한다.

projection은 `report`, 기존 상세 입력을 포함한 `details`/`groupChildren`, 기존 Plan 입력을 포함한 `planDaily`/`planDayResources`/`planDayAssignments`, 또는 `scope`의 target=`dashboard|plan`이다. 모든 후속 상세에도 같은 source descriptor를 POST 재전송한다. `{data,drill}` 응답의 drill은 원래 sourceContext/normalized scope/targetFilters/projection과 `assignmentScope=exact-source-intersection`, `projectReferenceScope`를 echo한다. 기존 Plan 참고는 `same-resource-population-and-period`이며 Target 조건 요청은 추가 `targetProjectReferenceScope=full-canonical-project-same-period`로 full canonical Project 참고를 구분한다. 보고에 Plan과 Target projection을 함께 반환해도 두 참고 범위를 혼합하지 않는다. data.sourceContext가 있는 scope 응답은 실제 target range/asOfDate/M-D 정책과 현재 selector의 새 출발 context다. 기존 출발 context를 새 target 조건으로 덮어쓰지 않는다.

ResourceDataContext는 projectPublicId/projectRevision/catalogRevision/calendarRevision/dataSnapshotId다. 공용 reader는 같은 read transaction에서 정렬된 원시 Task/Link/Membership/Assignment/Project 연결 Catalog/Calendar와 R2 Target/binding/member·공정 매핑·관련 master 이름/active 참조를 fingerprint한다. ResourceDrillSourceContext는 실제 source range/asOfDate/mdPerMm/mdPerMmSource/mdPerMmProvided/sourceProjection을 추가한다. sourceProjection은 schedule/milestoneReport/report/details/groupChildren/plan 중 하나이며 Plan은 granularity/periodId/selector/demandScope/optional date를 보존한다. stale 원본 fingerprint 및 미지정 환경 환산 정책 변경은 selector의 의미 검증보다 먼저409다. 실제 parent period 밖 source 또는 target date는400이다. report snapshot identity는 원본 data fingerprint+normalized exact scope+필터/기간/asOf/M-D 정책을 포함하며 mode/page/granularity/projectionOrder를 제외한다.

새 Resource report는 additive resourceScopeContext를 항상 제공한다. 기존 상세/Group/Plan은 additive resourceDataContext를 제공한다. Legacy Milestone report는 같은 read transaction의 additive resourceScopeContext와 resourceScopeUnavailableReason을 제공한다. 추가 원본 context 한도만 초과하면 기존 Milestone 조회를 보존하며 context=null/reason=`limit-exceeded`를 반환한다. 이때 정확한 cross drill은 비활성화하며 새 bootstrap으로 과거 report를 fresh로 대체할 수 없다. Schedule 출발에는 환산 계산이 없으므로 sourceProjection=schedule/mdPerMm=null/source=query/provided=true를 명시하고 실제 target 환산 정책은 별도로 유지한다.

## Issue #529 Resource 보고서 Excel opt-in

기존 `POST /api/projects/{publicId}/exports/excel`에 optional `resourceDashboard`를 추가한다. 생략하면 기존 시트·수치·문자열·예산 계약을 유지한다. exact Origin, strong If-Match, readonly 접근(edit session 불필요), 실제 UTF-8 stream 8 KiB는 그대로다. descriptor가 8 KiB를 넘으면 413 전체 실패이며 ID 절삭이나 상세 page로 대체하지 않는다.

`resourceDashboard`는 다음 strict union이다. `expectedReport.context`는 실제 대상 Resource report의 `resourceScopeContext` 원문이며 `sourceProjection.kind=report`다. raw Project/Catalog/Calendar/dataSnapshot identity와 기간/asOf/환산값·출처·provided 여부를 같은 read snapshot에서 검증한다.

```typescript
// 기존 Export request의 선택 필드
resourceDashboard: {
  basis: "current",
  expectedReport: { context: targetReport.resourceScopeContext,
    snapshotId: targetReport.snapshotId, filters: actualFilterInput },
  binding: { sourceContext: originalDrillSourceContext, scope: originalExactScope }, // drill일 때
  originalSourceContext: originalDrillSourceContext, // 선택 provenance
  granularities: ["week", "month"] // unique, 1..2
}
```

정상 비-drill current는 binding을 생략할 수 있다. exact report snapshotId를 유지하면서 원래 binding을 누락·변경하면 scope-bound identity가 달라져 412 `REVISION_MISMATCH`로 실패한다. project는 `{basis:"project",expectedReport:{context:targetReport.resourceScopeContext},granularities:["month"]}` 형태이며 filters/snapshotId/binding을 받지 않는다. 실제 대상의 range/asOf/환산 정책은 유지하고 개인·Group·Role·등급·활성·Task/WBS/Milestone·검색·상태·exact 제한을 제거한다. `originalSourceContext`는 선택 출처이며 현재 또는 전체 합계와 동일하다는 근거가 아니다. 서버가 반환한 actual report context를 Workbook 기준으로 기록한다.

동일 deferred SQLite read transaction과 clock 1회에서 기존 KPI·Plan 서비스를 재사용한다. Resource의 REPORT_STALE 409를 이 Export에서는 412 REVISION_MISMATCH로 매핑한다. missing DTO·비유한 값·ID/count/합계/기간 parity 오류와 계산·시트·파일 예산은 422 전체 실패다. malformed request 400, Origin 403, media type 415, stream 413은 기존 계약이다. 성공은 XLSX attachment+ETag/private,no-store/nosniff이고 오류는 JSON/no-store/nosniff이며 cookie를 발급하지 않는다.

새 7개 시트·raw/null·예산 및 단일 검증 Project hyperlink는 [Excel 계약](EXCEL_EXPORT.md#issue-529-resource-dashboardplan-추가-보고서)을 따른다. 기존 Gantt/Stages/Resource Effort는 기존 전체 범위다.

미설정 원장 상세 보완: `dimension=diagnostic&metric=unset&view=assignments`만 허용한다. T0에 원래 source Task/exact Assignment 교집합을 먼저 적용하고 개인·역할 조건 전 raw unset IDs를 count/detail/scope에서 공유한다. 기간 교차 행은 기존 clipped 값과 optional `allocationOverlapsReport=true,effortRangeBasis=report-overlap`을 제공한다. 기간 밖 행은 원래 from/to, 기존 Calendar helper의 근무일, null MD/MM과 `false,raw-allocation`을 제공한다. required numeric 필드는 유지한다. page 전에 모든 대상 원래 기간 합 1,000,000일을 검증하고 초과는 422 REPORT_LIMIT_EXCEEDED(`diagnostic.assignmentDays`)다. 개별 366일 제한을 추가하지 않으며 개인 필터/page로 이 예산을 우회하지 않는다.

## Issue #530 통합 회귀의 조회 기준

`tests/fixtures/resource-kpi-integration.ts`의 동일 6개 Task 원장을 Domain, native SQLite HTTP handler, 실제 Next HTTP와 Excel 회귀에서 재사용한다. 테스트 adapter는 Task/Resource/Group/Assignment의 런타임 public ID를 매핑하고 상태·기간·분류·Milestone 소속을 유지한다. 명시 조회는 `2026-10-05..09`, `asOfDate=2026-10-10`, `mdPerMm=20`이며 known11.5 M/D, unknown1 Assignment, 고유 Task4/Assignment5/Resource2, Capacity10 M/D와 M/M0.575를 확인한다. UI의 서버 기본 기준일·환경 환산은 실제 report echo로 비교하며 이 명시 조회와 동일하다고 간주하지 않는다.

신규 API나 DB 계약은 추가하지 않는다. GET은 Project UUID 기반 공개 읽기이고, 읽기 POST query는 exact Origin, readonly Excel POST는 exact Origin과 strong `If-Match`를 검증한다. 편집 session 없이 조회·Export할 수 있지만 Task 변경은 server session을 요구한다. 다른 Project Task 선택은400, stale drill은409, stale Export는412이며 전체 파일 생성 실패를 유지한다. 현재 제품에 별도의 private Project 모델은 없다. 공개 링크의 읽기 접근을 편집 권한이나 조직 SSO 권한으로 설명하지 않는다.

실제 회귀는 `tests/server/resources/resource-kpi-integration.test.ts`와 `tests/e2e/resource-kpi-integration-api.spec.ts`에 있다. 원격 `quality/e2e/docker`와 실제 reverse proxy/SSO 운영 검증은 이 로컬 증거와 별도로 판정한다.

## Issue #615 — Process Catalog F1 API

도입 당시 계약 기록이다. #933의 2.0 계열부터 공용 관리 및 프로젝트 매핑 경로는 제거됐다. 현재 직접 WorkArea/Task 계약은 [#933 절](#issue-933-공정설비-관리)을 확인한다.

기존 Project Master admin 로그인/cookie를 재사용한다. inline 공통 생성의 `401 PROJECT_MASTER_ADMIN_SESSION_REQUIRED`는 관리자 로그인/등록 권한 필요 안내 계약이며 Project edit cookie로 대체하지 않는다. F1 당시 공통 관리 화면은 후속 범위였으며 현재는 #725의 별도 기준정보 화면을 제공한다. 아래 `{kind}`는 `types | standards | occurrences | work-areas`이며 wire의 `work-areas`와 DTO의 `workAreas`를 구분한다. ID는 canonical UUID v4, 쓰기 요청은 JSON의 허용 필드만 받는다. 모든 응답/오류는 private, no-store다.

| Method / path | 인증·revision / 동작 |
| --- | --- |
| GET `/api/process-catalog/admin` | admin; processCatalogRevision ETag, types/standards/occurrences/workAreas |
| POST `/api/process-catalog/admin/{kind}` | admin + Origin + strong If-Match(catalog); create201 |
| PATCH/DELETE `/api/process-catalog/admin/{kind}/{id}` | admin + Origin + strong If-Match(catalog); update/delete200 |
| GET `/api/process-catalog/admin/standard-diff?businessUnitId=…&productId=…&siteEntityId=…` | admin; missingStandardIds/retiredOccurrenceIds/changed(fields,canApply) |
| POST `/api/process-catalog/admin/occurrences/apply-standard` | admin + Origin + strong If-Match(catalog); body triple + standardIds |
| GET `/api/projects/{publicId}/logistics/process-context` | 기존 direct-link public readonly/선택 edit session; 정확 triple의 bounded context, ETag=Project revision |
| PUT `/api/projects/{publicId}/logistics/process-mappings/{processId}` | Project edit session + Origin + strong If-Match(Project); body processCatalogRevision, occurrenceId, optional workAreaId |

공통 항목은 `{id,code,name,active,sortOrder,usageCount}`다. create의 code/name 필수, active 기본true, sortOrder 기본0. standards에는 productId/processTypeId, occurrences에는 businessUnitId/productId/siteEntityId/processTypeId와 nullable standardProcessId, WorkArea에는 occurrenceId가 필수다. Process Type code는 immutable이다. PATCH는 부분 필드이며 공통 부모 변경은 사용 중409, WorkArea reparent는 항상409다. 이름 중복은 허용하고 owner 범위 code 중복은409다. name≤200자, code≤64자, sortOrder 정수0..1000000이다.

목록 query는 search/limit/active만 허용한다. HTTP search는 비어 있지 않은 최대100자, limit은1..200(기본200), active는 true/false다. 결정적 sortOrder/name/code/public ID 순서를 사용하고 상한 초과는 `422 PROCESS_CATALOG_LIMIT_EXCEEDED`로 거부한다. 잘린 목록을 전체로 가장하지 않는다. F1은 페이지네이션을 제공하지 않으며 전체 catalog의 entity별200개 상한을 넘기는 mutation도 응답 overflow로 전체 rollback한다. 규모 확대는 scoped 관리·페이지네이션을 포함한 후속 계약이 필요하다. Project context는 projectRevision/processCatalogRevision/projectMasterRevision, nullable public ID selection과 selectionValid를 함께 반환한다. `data.permission`은 유효한 Project 편집 세션이 있으면 `"edit"`, 그 외에는 `"readonly"`이며 표시용 권한으로서 별도의 mutation 인증을 대체하지 않는다. 불완전·무효 legacy triple은 selectionValid=false와 빈 후보 배열로 남긴다. 다른 BU/product/site occurrence/WorkArea를 포함하지 않고 현재 매핑의 비활성 참조를 필터 때문에 잃지 않는다.

표준 diff는 조회만 수행한다. 명시 apply는 지정한 활성 제품 표준의 missing occurrence 생성 또는 name/sortOrder 차이를 반영하며 다른 사업장 및 Project 자유 공정을 변경하지 않는다. retiredOccurrenceIds는 자동 삭제·재활성화하지 않는다. 공통 변경은 catalog revision만, Project 매핑 변경은 Project revision만 한 번 증가한다. 동일 값 no-op은 증가하지 않는다.

매핑 body 예: `{ "processCatalogRevision": 3, "occurrenceId": "<UUID>", "workAreaId": null }`. occurrenceId=null은 명시 해제이며 WorkArea는 비어 있어야 한다. 성공 응답은 `{data:{project,logistics,permission:"edit",processCatalogRevision,mappings,operation:{kind:"processMapping",processId,changed}}}`로 canonical snapshot을 반환한다. WorkArea 미선택은 null, legacy 미매핑은 mappings 행 부재로 구분한다. mapping.active는 local 공정/occurrence/type/표준/BU·제품·사업장/선택 WorkArea의 전체 활성 경로를 반영하며 비활성 기존 참조도 ID를 보존한다. `mapping.workAreaSelectionActive`는 WorkArea picker용으로 기본/호환 WorkArea 자체의 활성 상태만 제외한 동일 조상 활성 경로를 나타낸다. 기본 구역만 비활성일 때 다른 활성 형제 구역은 선택할 수 있으나, 공정·occurrence·상위 카탈로그/사업장 비활성은 허용하지 않는다. 외국 occurrence/WorkArea는 원자적으로 거부한다.

401 관리자/편집 session 필요, 403 Origin, 400 허용하지 않은 입력·WorkArea 소유 불일치, 409 활성/사용 중/분류·중복 충돌, 412 stale catalog/Project revision을 구분한다. 기존 metadata는 사용 매핑의 triple 변경에 `409 PROJECT_PROCESS_MAPPING_IN_USE`, F1 당시 mapped Template 저장은 `409 PROCESS_MAPPING_TEMPLATE_NOT_SUPPORTED`였으며 현재 v2/v3/v4 지원을 따른다. mapped 공정 hard delete는 `409 PROCESS_IN_USE`다. 제약 원문을 공개하지 않는다. 이 절의 F1 도입 범위에는 후속 UI·Target/member/binding route가 없었으며 현재 지원은 각 후속 절과 #725를 따른다.

## Issue #616 — Logistics Target API (implemented F2; acceptance follow-up #672)

Project-local `/api/projects/{publicId}/logistics/targets` supports GET (limit 1–100, offset 0–10000, search ≤100) and POST; `.../targets/{targetId}` supports GET/PATCH/DELETE and `.../usage` GET. GET returns a bounded list with projectRevision/total and typed members (public member ID, instance ID, original equipment quantity / System 1); usage includes shared Target count and direct Task links, not a fabricated WBS Target binding. Mutations require exact Origin, Project edit session, strong If-Match and rollback-on-error; successful mutations advance Project revision once, no-op update advances zero. Error status: malformed400, missing/unowned reference404 or409, no session401, Origin403, conflict409, stale412. Existing instances and controls/coordinates are never auto-modified by member association. Inline creation creates Project-local Equipment/System in the same transaction, requires active existing type catalog, and duplicate label requires explicit confirmation. Global catalog creation is *not* part of the Project transaction. Target write body schema is `src/contracts/logistics-targets.ts`. Legacy logistics DTO and direct Task links unchanged.

Issue #618 Target 구성 목록은 선택 query `activeOnly=true`로 활성 Target만 조회한다. SQL의 `total` 집계와 `targets` 정렬/`LIMIT`/`OFFSET`에 같은 활성 조건을 적용하므로 50개 비활성 행이 뒤의 활성 행을 가리지 않는다. 생략 시 기존 API 계약대로 활성/비활성을 모두 포함해 shared-member 전체 집계가 가능하다. `activeOnly=false` 등 `true` 이외 값, 중복 key는 HTTP 400; 필터 전환 시 클라이언트 offset은 0으로 초기화한다. 조회 옵션은 Project revision/권한/영속 데이터에 영향을 주지 않는다.

Source was merged in #616 PR #631, and the corrected v0.108.0 main/release Quality+E2E6+Docker succeeded (Main #2710.1, Release #167.1). The focused #672 Target HTTP/transaction tests are NOT TESTED until its exact PR Head CI. Before F3 #617, the F2 usage field `referencedByTaskCount` was a compatibility placeholder fixed to `0`: **do not treat zero as an authoritative zero Task count or as a KPI**; only per-member `directTaskCount` reports existing legacy direct instance links. Product API / DB contract remains unchanged in #672.

## #616 Project Template graph v2

`POST /api/project-templates`는 유효 edit session/strong revision 확인 후 `ProjectTemplateSnapshot.logistics.schemaVersion=2`, `processMappings[]`(processCode, occurrenceId, workAreaId|null), `targets[]`(code/name/scope/processCode/occurrenceId/workAreaId/active/description 및 typed member kind+instanceCode)를 원본 transaction에 저장한다. `POST /api/project-templates/{templateId}/instantiate`는 모든 Project-local identity를 새로 생성하고 global occurrence/WorkArea 및 Project BU/Product/Site를 서버 재검증하며 공유 MCS 인스턴스를 단 한 번 복원한다. 성공 응답 counts.targets/processMappings와 목록의 targetCount/processMappingCount를 제공한다. 버전/참조가 틀리면 409 `TEMPLATE_LOGISTICS_REFERENCE_INVALID` 또는 `TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED`, 프로젝트 전체 rollback. Legacy snapshot은 유지. JSON schema1.1 Target 보호 409는 지속.

## Issue #617 — Task Target binding API (F3 구현 후보)

모든 ID는 public UUID다. 아래 경로는 query parameter를 받지 않으며 응답은 `Cache-Control: private, no-store`, `ETag: "<Project revision>"`를 제공한다. 기존 direct-link read/edit 정책과 legacy `/logistics-links` API는 유지한다.

| 경로 | 계약 |
| --- | --- |
| `GET /api/projects/{publicId}/tasks/{taskId}/target-bindings` | public readonly 또는 유효 Project edit cookie. `{data:{projectRevision,taskId,bindings,effective,permission}}` |
| `PUT /api/projects/{publicId}/tasks/{taskId}/target-bindings` | exact Origin + 유효 Project edit session + strong `If-Match`. Task의 명시 binding 전체 교체. `{data:{projectRevision,taskId,bindings,effective}}` |
| `POST /api/projects/{publicId}/logistics/targets/{targetId}/impact` | PATCH와 같은 body를 검증하는 읽기 전용 영향 preview. exact Origin/edit session/strong If-Match 필수, revision 증가0 |

PUT body는 `{bindings:[{id?,targetId,scope,selection,memberIds,coverageByMember?}]}`다. `scope` 생략은 self, subtree는 Summary만 허용한다. `(project,task,target)` 중복은 거부한다. whole의 memberIds는 필수 `[]`이며 coverageByMember는 생략 또는 `[]`만 허용한다. subset은 같은 Target의 member UUID 1개 이상이며 다른 Target/Project member·중복·빈 subset을 거부한다. `coverageByMember=[{memberId,coverage}]`는 선택된 Equipment에 null 또는 quantity 이하 양의 정수, System에 null만 허용한다. 기존 Target 연결의 binding UUID는 보존하며 새 연결만 새 UUID를 발급한다. Milestone에 비어 있지 않은 새 Target authoring은 거부하고 기존 직접 물류 API는 유지한다.

`effective`는 직접 bindings, inheritedBindings, effectiveMembers의 전체 Target provenance, legacySources, effectiveEquipmentIds/effectiveSystemIds/effectiveTargetIds를 제공한다. 직접+모든 조상 Summary subtree의 합집합이며 하위 명시는 조상을 override하지 않는다. 동일 kind+instance는 1개로 표현하되 binding/sourceTask/Target/member/상속/coverage 출처는 모두 남긴다. shared legacy MCS만으로 Target을 추론하지 않는다. provenance의 `coverageMode=whole|partial|unspecified`는 전체 구성 또는 원본 quantity와 동일한 명시 coverage/부분 수량/미지정 상태를 구분하고, effective member의 `coverageState=single|multiple|unspecified`는 여러 출처 값의 충돌을 보존한다. 상충 수량을 합산/max로 바꾸지 않는다. 조회는 mutation을 만들지 않으며 PUT은 한 IMMEDIATE transaction에서 검증·저장·revision+1을 수행한다.

Target 영향 preview의 `data`는 projectRevision/targetId/impactToken/wholeBindingIds/subsetBindingIds/affectedTaskIds/removedMemberIds/addedEntityIds/blockedSubsetMemberIds/membershipChanged다. whole을 참조하는 binding이 있는 Target의 실제 member 추가/제거 PATCH는 `impactToken`(64자리 소문자 SHA-256)과 `confirmImpact=true`를 요구한다. token은 정규화한 patch와 Project revision, 공정/물류 유형 catalog revision, 현재 Target/member/binding/Task snapshot에 결속된다. 다른 변경이나 snapshot에서 재사용할 수 없고 session/If-Match를 대체하지 않는다. subset 참조 member 제거는 `409 TARGET_SUBSET_MEMBER_IN_USE`, 사용 중 Target 삭제는 `409 TARGET_IN_USE`, 미확인 whole 변경은 `409 TARGET_IMPACT_CONFIRMATION_REQUIRED`, 잘못된 token은 `412 TARGET_IMPACT_STALE`다. coverage 초과 및 원본 quantity 축소 충돌은 `TARGET_COVERAGE_EXCEEDS_QUANTITY`로 원자적으로 차단한다.

공통 오류는 잘못된 입력400, 유효 edit session 없음401, Origin403, Project/Task 없음404, 사용/활성 상태 충돌409, strong If-Match 누락428 또는 잘못된 형식400, stale revision412, 요청 byte 초과413이다. body는 UTF-8 application/json 32KiB 상한이며 비지원 media type/encoding은415다. binding/member/coverage 배열은 각각100건 이하이며 unknown-field/중복 검증을 적용한다. partial success/skip은 없다.

F3 usage의 `referencedByTaskCount: number | null`은 **고유 일반 Task만** 센다. null=미지원/미산출, 0=실제 계산한0건, N=직접 또는 subtree 상속으로 연결된 N건이며 Summary는 `referencedBySummaryCount: number | null`로 별도 제공한다. Milestone은 일반 Task 수에 포함하지 않는다. member `directTaskCount`는 legacy 직접 instance 링크, `targetCount`는 instance의 공유 Target 수로 서로 다른 grain이다. F2의 과거 고정0 placeholder를 실제0으로 재해석하지 않는다. 응답의 nullable 전환은 소비자가 null을 미산출 상태로 표시해야 하는 API 이행이며 신규 binding UI는 #618에서 연결한다.

F3의 런타임·원격 검증 상태는 [#617 Work Packet](exec-plans/active/ISSUE_617.md)을 따른다. 이전 #616/#672의 미구현 표기는 해당 단계의 이력이며 F3의 CI 성공 근거로 사용할 수 없다.

기존 hierarchy 명령의 `indent`/`outdent`/`reparent`는 새 조상에 의해 Target 출처가 바뀌면 `409 TASK_TARGET_IMPACT_REVIEW_REQUIRED`로 모든 변경 Task의 before/after와 `targetImpactDigest`를 반환하고 전체 시도와 revision을 rollback한다. 명령·Project revision·before/after 전체 snapshot에 묶인 64자리 digest와 같은 strong If-Match로 재요청해야 적용된다. 영향이 없어졌는데 이전 digest를 보내면 `409 TASK_TARGET_IMPACT_STALE`다. binding을 가진 Task→Milestone 전환은 `409 TARGET_BINDING_TYPE_CONFLICT`로 거부한다.

Template API는 #725의 직접 문맥이 없고 명시 binding이 있으면 `logistics.schemaVersion=3`과 `taskTargetBindings`를 저장하며 v2는 binding 없는 graph로 유지한다. v3 필수 배열의 `{taskExternalId,targetCode,scope,selection,members:[{kind,instanceCode,coverage}]}`를 새 Task/Target/member에 재매핑하고 누락/타 graph 참조는 whole Project rollback한다. 명시 binding과 effective projection은 전용 Task target-bindings aggregate로 조회하며 기존 전체 ProjectSnapshot DTO에는 새 binding 필드를 추가하지 않는다. JSON 및 Resource 보고서 opt-in 없는 일정 Excel의 지원되지 않는 export는 `409 TASK_TARGET_EXPORT_UNSUPPORTED`, 외부 Import 신규 binding 입력은 `400 TARGET_BINDING_IMPORT_UNSUPPORTED`다. Resource opt-in 보고서는 #622의 별도 근거/비왕복 계약을 따른다.


## Issue #618 — Target 상세의 canonical 관련 작업

기존 GET `.../logistics/targets/{targetId}/usage`의 `data`에 `projectRevision`과 `relatedTasks:[{taskId,type}]`를 additive로 제공한다. ID와 일반 Task/Summary counts/member usage는 동일한 SQLite read snapshot에서 계산한다. `relatedTasks`는 직접 binding과 subtree 상속을 반영한 고유 canonical Task UUID이며 legacy 인스턴스만 연결한 Task를 Target으로 역추론하지 않는다. Task별 GET fan-out 없이 기존 canonical Project tasks의 이름·WBS 경로와 연결해 공통 Editor를 연다. 소비 UI는 revision이 다른 usage/tasks 조합을 최신으로 표시하지 않고 재조회 안내한다. 조회로 Task/binding/revision을 변경하지 않는다.

F4는 기존 Target POST/PATCH/DELETE, read-only impact POST, Task target-bindings GET/PUT를 사용한다. Project session/Origin/strong If-Match 및 whole impact token/subset 삭제 차단은 그대로 유지한다. Target 구성 저장과 Task 기본 정보 저장은 각각 명시 명령이며 Task 생성/복제는 수행하지 않는다.
## Issue #621 — 기존 Task Assignment PUT의 정확 배정 편집

`PUT /api/projects/:publicId/tasks/:taskId/assignments`는 기존 generic 전체 교체와 별개로 optional `editAssignmentId`를 받는다. 지정 시 `targets`는 해당 Assignment의 resource 한 건이며 allocation의 기간·투입률을 명시한다(생략 시 해당 배정의 날짜/투입률을 null로 해제). 서버는 일반 Task의 현재 Assignment ID 및 resource ID 일치를 확인하고 해당 DB row만 갱신한다. 선택 Assignment public ID와 모든 공동담당자/Group 배정의 ID·값·기간·미설정 allocation·timestamps는 보존한다. 다른 ID를 Target/Group 헤더의 편집 대상으로 사용하거나 다른 Task/Project의 배정을 바꿀 수 없다.

기존 Project edit session/Origin/strong `If-Match` 및 `catalogRevision`, Task 기간 안의 배정 날짜·투입률 범위 검증을 적용한다. 현재 revision에서 실제 변경이 없으면 `operation.changed=false`와 같은 Project revision을 반환한다. 오류·revision mismatch는 전체 원자적 실패이며 성공 시 Project revision을 한 번 증가시킨다. 기존 `taskAssignments` 응답·오류 envelope/no-store를 재사용하고 새 route·별도 인증을 만들지 않는다. `editAssignmentId`를 생략한 generic 요청의 전체 교체·allocation 생략=null 의미는 그대로다.

exact 모드의 잘못된 Assignment/Task/resource 조합·Group·일반 Task가 아닌 대상·혼합/추가 payload 필드·날짜/투입률 입력 오류는400이다. 편집 대상이 비활성이면 기존409, Project revision 불일치는412 `REVISION_MISMATCH`, catalog revision 불일치는412 `CATALOG_REVISION_MISMATCH`다. 잘못된 Project read/mutation 권한·Origin·If-Match 오류는 기존 route 정책을 따른다.

사용자 경로는 Resource–Target 상세의 정확한 개인 배정 편집이다. 조회 selector/path는 저장 대상 ID가 아니며 변경 후 report는 새 canonical revision으로 재조회하거나 stale로 잠근다. [#621 Work Packet](exec-plans/active/ISSUE_621.md)에 실제 server/HTTP/Chromium 검증과 미검증을 기록한다.


## Project Issues API — #838–#840 / #846 / #849 / #854

별도의 프로젝트 Issue(현장 이슈) API. 프로젝트 read gate는 기존 정책을 유지한다. GET는 공개 Project만 무인증 허용, 비공개는 유효 Project edit session 요구. 모든 쓰기는 정확 Origin, bounded UTF-8 JSON, strong If-Match: "projectRevision", Cache-Control: private, no-store 및 request ID를 사용한다.

| Method | Endpoint | 요청·권한 / 결과 |
|---|---|---|
| GET | /api/projects/{publicId}/issues?q=&status=all/open/registered/in_progress/completed&page=1&limit=10/20/50/100 | 조회 가능한 프로젝트의 삭제되지 않은 Issue 검색·page/summary(전체·완료·진행 중·등록); `status` 생략 시 호환 기본 all, `open`은 등록+진행 중; `ProjectIssueDto.status`는 registered/in_progress/completed; `ProjectIssueDto.credentialState`는 `protected`/`unconfigured`만 노출 |
| POST | /api/projects/{publicId}/issues | Project read gate만 필요(공개 Project는 무편집세션 등록 허용, 비공개는 기존 read session 필수); 기존 11필드 + 선택적 업무 `status`(기본 registered; 이진 레거시 입력이면 completed에 따라 유도) + `issuePassword`/ `confirmIssuePassword`(8~128자), 201 반환 |
| PATCH | /api/projects/{publicId}/issues/{issueId} | 기존 11필드 + 선택적 `status` + `issuePassword`; **해당 Issue 비밀번호 필수** (Project edit session 불필요, 단 비공개 프로젝트 read gate 유지). 200 |
| DELETE | /api/projects/{publicId}/issues/{issueId} | JSON `{ "issuePassword": "..." }` + 해당 Issue 인증, 서버 `lifecycle_state=DELETED/deleted_at`, 200 `{data:{projectRevision,deleted:true}}`. 이미 삭제/다른 Project ID는 404 |
| PATCH | /api/projects/{publicId}/issues/{issueId}/credential | Project edit session **및 현재 프로젝트 편집 비밀번호** 모두 필요; `{operation:"initialize"|"reset",projectPassword,newPassword,confirmPassword}`, 200. 기존 무비밀번호 Issue는 initialize만, 보호 Issue는 reset만 가능. 본문 쓰기 권한 대체 불가 |

`ProjectIssueInput` = title, description, reporterName, reporterResourceId(UUID|null), assigneeName, assigneeResourceId(UUID|null), occurredOn(YYYY-MM-DD), completed(boolean), completedOn(YYYY-MM-DD|null), relatedTaskId(UUID|null), relatedTaskText; #849 선택적 `status`(registered|in_progress|completed). status가 없으면 기존 completed=true→completed, false→registered; 명시 status는 completed/완료일과 모순 시 400. 생성/수정시각·Issue UUID는 서버 소유. Task·Resource ID는 프로젝트 범위 검증. 완료↔완료일 CHECK 및 status↔completed/완료일 trigger 유지. Issue별 password 원문·hash/salt/kdf는 **DTO/GET 응답과 로그에서 제외**되며 서버 DB 전용이다.

- 모든 Issue 변경은 SQLite IMMEDIATE transaction에서 credentials 상태/프로젝트 revision 및 project-private read grant를 다시 확인하고 `projects.revision`을 CAS advance한다. Project edit session은 credential-management에만 필요하다. POST는 공개 조회자도 사용할 수 있고 비공개는 read session을 유지한다. Issue Password는 Task, Resource, WBS 등의 mutation 권한이 아니다.
- 삭제된 Issue는 상태별 전체 KPI COUNT, 세 상태별 numerator, 검색, open/all/registered/in_progress/completed, pagination, 수정 응답에서 제외. 삭제 상태 필터는 추가하지 않는다. 동일 DELETE 반복은 일반 경계의 404이며 DB 레코드는 보존한다.
- #849 조회 응답 `data.summary={total,completed,inProgress,registered}`는 같은 SQLite deferred read transaction의 Project 전체 삭제 제외 모집단으로 계산된다. `total=completed+inProgress+registered`; 0건은 0/0.0%. 필터링된 `data.total`/pages/rows는 summary와 별개다. 목록 UI의 최초/초기화 status는 #867의 서버 런타임 `PROJECT_ISSUE_DEFAULT_STATUS_FILTER`로 결정한다(허용 all/open/registered/in_progress/completed, 미설정·빈 값·잘못된 값은 all). UI는 정규화된 status를 명시 전송한다. 기존 API에서 status 생략 시 기본 all은 유지한다. 신규 Issue 기본 status=registered, 완료 선택 시 Asia/Seoul 완료일을 기본값으로 넣고 상태 전환 때 완료일을 지운다.
- 400 INVALID_ISSUE (입력/비밀번호 형식), 401 PROJECT_LOCKED/EDIT_SESSION_REQUIRED/ISSUE_PASSWORD_INVALID/ISSUE_MANAGER_PASSWORD_INVALID, 403 ORIGIN_NOT_ALLOWED, 404 PROJECT_NOT_FOUND/ISSUE_NOT_FOUND, 409 ISSUE_PASSWORD_NOT_SET/ISSUE_CREDENTIAL_STATE_CONFLICT, 412 REVISION_MISMATCH, 413 REQUEST_TOO_LARGE, 415 UNSUPPORTED_MEDIA_TYPE, 428 PRECONDITION_REQUIRED, 429 ISSUE_PASSWORD_RATE_LIMITED/ISSUE_CREATE_RATE_LIMITED(Retry-After), 503 ISSUE_AUTH_BUSY 등을 구분한다. Error requestId는 제공하되 비밀번호 값은 제외한다.


### #854 POST 읽기 권한 및 Task Editor 컨텍스트

- 서버 `POST`는 Project edit session 없이 Project **read gate**를 통과한 요청을 허용하며, SQLite IMMEDIATE transaction에서도 최신 Project visibility·read authorization·revision을 다시 검사한다. 입력 `relatedTaskId`는 Task Editor에서 초기 제안할 수 있지만 **서버가 같은 Project Task ID를 재검증해 이름을 canonical source로 스냅샷**하며, 삭제/다른 Task 선택/직접 입력하면 최종 제출 값이 우선한다. Task Editor 경로도 기존 `POST`를 사용한다.
- 공개 POST는 단일 인스턴스 global120/15분 + Project20/15분 budget; 과다 요청 시 HTTP429 `ISSUE_CREATE_RATE_LIMITED`/`Retry-After`. 신뢰된 클라이언트 식별자가 없어 임의 forwarding 헤더는 예산 분리에 사용하지 않는다.
- 기존 `GET` 공개/비공개 정책, Issue별 암호 `PATCH/DELETE`, Project 편집 세션+현재 비밀번호 `/credential`, 기존 상태/논리 삭제/KPI, strong If-Match/Origin/Cache no-store 응답을 유지한다.

## Issue #342 — 국가 캘린더 관리와 파일 Import

기존 Project Calendar API와 권한은 유지한다. Preview 응답 `data.countryCatalogRevision`은 후보 materialization과 같은 read transaction의 catalog revision이다. PUT 요청은 선택적 `countryCatalogRevision`을 받으며, 제공한 값이 현재 catalog와 다르면 countryRules가 비어 있어도 `412 COUNTRY_CALENDAR_REVISION_MISMATCH`다. 신규 UI는 실제 Preview에서 받은 값을 반드시 보낸다. 생략한 기존 호출은 현행 최신 dataset 재계산 계약을 유지한다. Project `If-Match`와 edit-session/Origin 검증도 계속 적용한다.

명시적 국가 규칙에 필요한 공식 데이터가 없으면 `422 COUNTRY_CALENDAR_UNAVAILABLE`이며 message와 details에 국가 코드·연도(예: KR 2037)를 제공한다. UNAVAILABLE/SUPERSEDED override는 built-in을 마스킹한다. 카탈로그 수정만으로 기존 Project Calendar/Task/revision은 바뀌지 않는다.

신규 Project 생성은 같은 UTC 연도의 현재 OFFICIAL KR → 국가 rule 없는 월~금 기본 주간 규칙 순서로 seed한다. 다른 연도의 휴일을 재사용하거나 미래 날짜를 추정하지 않는다. 기본 생성은 국가 자료 미확보로 실패하지 않으며, 이후 명시적으로 국가 규칙을 적용하는 Preview/Save는 strict 422 정책을 따른다. `project.calendar.exceptions/holidays`와 편집 Calendar의 `rules`가 실제 저장 상태다.

관리 API는 기존 Project Master admin session/cookie를 재사용한다. 다른 관리자·Project edit-session은 권한이 아니다. 모든 응답/오류는 private/no-store이며 성공 ETag는 별도 국가 catalog revision이다.

| Method | Path | 동작 |
| --- | --- | --- |
| GET | /api/admin/work-calendars/countries/{countryCode}/years/{year} | 국가/연도 slot 조회 |
| PATCH | 같은 slot | status/sourceVersion/sourceUrl 부분 수정 |
| POST | 같은 slot/dates | 날짜 추가, 201 |
| PATCH | 같은 slot/dates/{date} | 원래 ISO 날짜를 지정해 date/name/dayType/sourceKey 부분 수정 |
| DELETE | 같은 slot/dates/{date} | 날짜 삭제 |
| POST | /api/admin/work-calendars/import/preview | 파일 검증·교체 예상 건수·signed Preview token, DB write 0 |
| POST | /api/admin/work-calendars/import/apply | 검토한 파일로 해당 slot 전체 교체 |

GET은 관리자 session, 나머지 모든 요청(Preview 포함)은 관리자 session + exact Origin + strong `If-Match: "<catalogRevision>"`를 요구한다. body를 읽은 뒤 service transaction 안에서 session/finite expiry/revision을 다시 검증한다. 국가 catalog revision은 Project Master/Resource/Project revision과 독립이다.

slot 응답 `data`는 `{revision,dataset,dates}`다. dataset은 `{countryCode,countryName,year,status,origin,sourceVersion,sourceUrl,dateCount,updatedAt}`, origin은 BUILT_IN/OVERRIDE/EMPTY다. source metadata와 updatedAt은 null 가능하다. dates는 `{date,name,dayType,sourceKey}`만 제공한다. 내부 공식표의 sourceScheduleYear proof를 Import DTO에 섞지 않는다.

JSON 파일 계약은 `{countryCode,year,status:"OFFICIAL",sourceVersion,sourceUrl,dates:[{date,name,dayType,sourceKey}]}`다. CSV는 정확한 header `countryCode,year,date,name,dayType,sourceKey,sourceVersion,sourceUrl`와 반복되는 동일 국가/연도/출처 metadata를 사용하고 OFFICIAL 완전 dataset 확인을 의미한다. 자세한 획득·업로드 절차는 [국가 데이터 운영](COUNTRY_CALENDAR_DATA.md)을 따른다. 기존 Project Import 1.0/1.1과 별도 계약이다.

Preview body는 `{countryCode,year,format:"json"|"csv",content}`다. 선택한 target과 파일 metadata가 일치해야 한다. Apply body는 `{envelope:<동일 Preview body>,previewToken}`다. Preview 응답은 아래 구조다. `dataset`은 현재 slot의 dataset이며, `importDataset.dateCount`는 검증한 파일의 날짜 수다. 최상위 `data`에는 별도의 `dateCount`가 없다.

```typescript
type CountryCalendarImportPreviewResponse = {
  data: {
    revision: number;
    previewToken: string;
    expiresAt: string;
    dataset: CountryCalendarDatasetDto;
    importDataset: {
      countryCode: WorkCalendarCountryCode;
      year: number;
      status: "OFFICIAL";
      sourceVersion: string;
      sourceUrl: string;
      dateCount: number;
    };
    summary: {
      additions: number;
      changes: number;
      deletions: number;
      unchanged: number;
      metadataChanged: boolean;
    };
    changed: boolean;
  };
};
```

`CountryCalendarDatasetDto`는 위 slot 응답의 dataset 구조와 같다. 실제 Apply는 전체 slot replace이며 merge/skip이 없다.

파일 text는 valid UTF-8 1 MiB 이하, dates 1..366, JSON 깊이 32다. unknown fields/decoded duplicate JSON key/null 필수값/잘못된 ISO·연도·dayType/중복 날짜/상반된 유형을 전체 거부한다. 단일 선행 BOM만 허용하고 HMAC에는 BOM 포함 원문을 사용한다. JSON escaping을 감안한 outer envelope는 8 MiB, 단일 CRUD/metadata body는 16 KiB 이하이다. name 1..200 / sourceKey 1..120 / sourceVersion 1..200 / sourceUrl 1..2048자, trim된 Unicode/control-free text를 사용한다. sourceVersion은 첫 영숫자 이후 ASCII 영숫자·`._:+-`, source URL은 credentials 없는 absolute HTTP(S)만 허용하며 서버가 URL을 fetch하지 않는다. CSV는 strict quoted field/doubled quote/CRLF 또는 LF만 허용하며 수식은 실행하지 않는다.

actual date CRUD는 UNAVAILABLE로 전환하고 sourceVersion/sourceUrl을 null로 지워 공식 provenance를 무효화한다. 날짜를 보존하며 날짜 1건 이상 + 출처를 입력하고 명시적으로 OFFICIAL을 선택해야 다시 Scheduling에 사용할 수 있다. 동일 내용의 metadata/date/Import no-op은 override 생성·updatedAt·revision 변경 0이다. 실제 변경은 revision + 1이며 실패는 모든 row/revision rollback이다.

Preview token은 DB secret으로 HMAC 서명하며 원본 UTF-8 content hash/format/선택 country-year/catalog revision/current admin session ID와 token digest/expiry에 묶인다. 유효기간은 min(10분, session expiry)다. raw content의 공백/BOM 변경도 다시 미리보기를 요구한다. token은 권한을 대신하지 않으며 Apply에서 현재 session을 다시 검사한다.

오류는 400 INVALID_COUNTRY_CALENDAR_INPUT(field/row details), 401 PROJECT_MASTER_ADMIN_REQUIRED, 403 ORIGIN_NOT_ALLOWED, 404 COUNTRY_CALENDAR_DATE_NOT_FOUND, 409 COUNTRY_CALENDAR_CONFLICT 또는 COUNTRY_CALENDAR_IMPORT_PREVIEW_MISMATCH, 412 COUNTRY_CALENDAR_REVISION_MISMATCH, 413 IMPORT_TOO_LARGE/REQUEST_TOO_LARGE, 415 UNSUPPORTED_MEDIA_TYPE, 428 PRECONDITION_REQUIRED다. 성공 Apply를 stale revision으로 반복하면 412이며 no-op Preview 반복은 같은 권한·revision·expiry 안에서 write 0이다.

## Issue #866 — Phase C UI 언어와 기존 API 계약 (2026-11-05)

UI locale은 endpoint·route·ID/code·enum·revision/If-Match·날짜·숫자 JSON의 의미를 바꾸지 않는다. locale 변경은 조회나 쓰기 권한이 아니며 새 번역 endpoint를 추가하지 않는다. 관리형 DTO의 name은 원본, translations는 Phase B의 선택 metadata다. 생략은 기존값 보존, 명시적 {}는 전체 해제이며 기존 owner 세션·Origin·CAS 검증이 계속 필요하다. 장비/시스템 편집의 변경 없는 번역은 payload에서 생략하고 사용자 이름·설명·Issue 본문을 자동 변환하지 않는다.

날짜 input과 교환 payload는 기존 date-only/UTC 형식을 유지하고 Intl 포맷 문자열을 API로 전송하지 않는다. 오류 code/requestId·기존 validation field/row detail와 업무 충돌 의미를 보존하며, UI의 allowlisted 번역/context fallback이 서버 응답 계약을 대체하지 않는다. 세부 표시·신뢰 경계는 [Phase C 설계](I18N_PHASE_C.md)를 따른다. 새 Head 원격 회귀는 현재 NOT TESTED다.


## Issue #917 — Equipment nullable 주 관리 공정

기존 `/api/projects/{publicId}/logistics/equipment` POST/GET 및 `/{equipmentId}` PATCH 경로를 그대로 사용한다. 응답 `EquipmentDto.processId`는 `string|null`이며 null은 주 관리 공정 미지정이다. Resource/WBS 조회의 `primaryProcessId`도 같은 nullable 의미를 따른다.

| 입력 | POST | PATCH |
| --- | --- | --- |
| `processId` 생략 | 미지정 | 기존 값 보존 |
| `processId: null` | 미지정 | 명시적 해제 |
| 유효한 같은 Project 공정 ID | 지정 | 지정/변경 |
| 빈 문자열·잘못된 타입/ID·타 Project ID | 명시 오류 | 명시 오류·부분 저장0 |

신규 비활성 공정 참조는 거부하며 기존 비활성 참조의 무관한 편집은 보존한다. Origin/edit session/strong If-Match/revision·single transaction·code 중복·unit/fleet/역할 검증은 유지한다. 주 관리 공정은 WorkArea 검증 입력이 아니며 typed 실제 소유 공정/구역을 독립 검증한다. legacy process-scoped Target membership 등 강한 참조가 남은 변경·해제는409로 거부하고 revision/관계 전체를 rollback한다. Copy/Template7/8은 null을 보존하며 일정 JSON/일반 Excel 미지원은 [교환 계약](IMPORT_EXPORT.md)을 따른다.

## Issue #921 — Issue equipment selection

ProjectIssueDto에 equipmentScope(none|selected|all), equipmentIds(UUID[]), equipmentTypeCodes(Catalog code[])를 제공한다. Input은 세 필드를 함께 지정하거나 모두 생략한다. legacy POST 생략=none/[]/[], PATCH 생략=기존 규칙 보존. selected는 한 배열 이상 비어 있지 않아야 하며 none/all은 두 배열 모두 비어야 한다. 중복은400 INVALID_ISSUE로 거부하며 배열별/합계1000개 상한, 기존 bounded JSON16KiB 상한을 함께 적용한다. 비UUID/부분 공급/알 수 없는 필드·scope/등록되지 않은 code/다른 Project 설비·신규 inactive 참조도400이다. 기존 명시 inactive 참조는 보존 가능하다. 실패는 IMMEDIATE transaction 전체 rollback/revision 무변경이며 성공은 Project revision 정확히1증가한다. 기존 Origin/read gate/Issue password/If-Match/credential-admin 권한은 유지한다.

GET /api/projects/{publicId}/issues/equipment-options[?taskId=<UUID>]는 동일 Project read gate/no-store/requestId/ETag 아래 {data:{projectRevision,catalogRevision,equipment,equipmentTypes,initialEquipmentIds}}를 반환한다. equipment는 현재 Project의 id/code/name/model/equipmentType/active/translations, equipmentTypes는 기존 Catalog repository의 code/name/active/sortOrder/translations만 제공한다. 글로벌 usageCount·관리 자격 증명은 노출하지 않는다. 정확 같은 Project Task의 기존 LogisticsService effective resolver를 같은 read transaction에서 호출하며 직접/조상subtree/legacy를 중복 제거한 UUID만 초기값으로 제공한다. 관리자 endpoint를 Issue UI에서 사용하지 않는다. 프로젝트 격리·조회 source revision 검사를 유지하며 master/Task/설비 쓰기 권한은 추가하지 않는다.

## Issue #892 — 고정 UI Published 번역

`GET /api/i18n/runtime`은 `{data:{revision,entries}}`를 반환한다. entries는 현재 소스 manifest의 ID·signature와 서버 검증을 통과한 게시 값만 가진다. 초안·이력·관리자 정보는 포함하지 않는다. `Cache-Control: public, max-age=0, must-revalidate`와 snapshot bytes의 SHA-256 strong ETag를 사용하며 동일 If-None-Match는304다. 소스 변경으로 유효 entry가 바뀌어도 ETag가 바뀐다. SQLite/설정/크기 오류는503/no-store이고 화면은 static 사전으로 fallback한다. runtime JSON 상한은4MiB다.

`GET /api/i18n/admin`은 `{data:{revision,publishedRevision,records,history}}`를 반환한다. records에는 저장된 locale별 draft/published와 source signature·actor surrogate·수정 시각/revision이 있다. history는 최근200개 locale별 audit이고 publishedRevision을 전체 게시 snapshot 복원 대상으로 사용할 수 있다. 관리자 응답은 private/no-store이며8MiB를 상한으로 한다. 무한히 커지는 저장으로 관리 화면이 읽기 불능이 되지 않도록 save/publish transaction에서 결과 크기를 다시 검증한다.

`POST /api/i18n/admin/commands`는128KiB JSON·exact Origin·현행 Project Master 관리자 cookie·strong positive If-Match를 요구한다. Resource/Logistics 관리자와 Project edit session은 권한을 부여하지 않는다. 관리자 GET도 supplied Origin 불일치와 cross-site Fetch Metadata를 거부한다. 기존 SameSite=Strict/HttpOnly cookie, 세션 만료/회수와 HTTPS/base URL 검증을 재사용한다. 인스턴스별 bounded limiter는 관리자 session별 분당120개 command를 허용하며 초과429/Retry-After다.

명령은 `save|validate|publish`의 `{action,id,signature,values,confirmed?}`, `withdraw`의 `{action,id,signature}`, `restore`의 `{action,publishedRevision,confirmed}`다. values의 ko/en/vi는 plain text 또는 기존 plural의 base/one/other 전체 분기다. null/빈 문자열은 해당 locale의 static 복귀 의도다. publish는 confirmed=true 및 현재 저장된 동일 signature·동일 draft를 요구한다. restore도 confirmed=true와 전체 snapshot의 현재 manifest 정합성을 다시 검사한다. proposal:<slug>는 초안과 검증만 가능하며 미등록·미사용 소스 키는 publish/runtime/restore에서 거부한다.

성공은 `{data:{revision,publishedRevision,issues}}`와 새 catalog ETag다. save는 catalog revision만, publish/withdraw/restore는 catalog 및 published revision을 각각1증가시킨다. validate는 locale별 오류와 감사 event를 기록하고 revision을 유지한다. stale412, 저장 초안 불일치409, 입력/문구 검증422, 미인증401, Origin403, body413 오류는 성공 응답으로 처리하지 않는다. 실패 transaction은 전체 rollback하며 Project/Task/Issue/Resource/Calendar revision을 변경하지 않는다. publish 시 의미 확인은 관리자 책임이며 정적 검증 결과와 별도로 확인한다.

locale별 `draftSignatures`/`publishedSignatures`는 저장된 각 값의 소스 정합성을 별도로 제공한다. 손상된 JSON은 관리자 조회에서 원문 bytes를 text로 제공하고 `validationIssues`로 표시하여 수정/철회할 수 있다. 공개 runtime에서는 부적합 값을 제외한다. validate가 거부한 문구는 audit after 값으로 저장하지 않는다. admin GET은 별도 session별 분당300회 bounded limiter를 적용한다. orphan의 withdraw는 저장된 source/published signature와 현재 catalog CAS가 일치할 때 허용한다.

## Issue #931 WorkArea의 설비 유형

`GET /api/projects/{publicId}/logistics/process-context`의 직접 구역에 `equipmentTypes`를 추가한다. 각 항목은 글로벌 유형 code, name, active와 선택 번역을 담는다. `POST` 및 `DELETE /api/projects/{publicId}/logistics/work-areas/{workAreaId}/equipment-types`의 JSON 본문은 `{"code":"amr"}` 형식이다. Project edit session, Origin, `If-Match`가 필요하다. 추가는 201, 제거는 200과 변경 snapshot을 반환한다. 중복 또는 연결된 설비가 있으면 409, stale revision이면 412, 비활성 신규 배치면 422를 반환한다.


## Issue #933 공정·설비 관리

공정·설비 관리의 새 등록에서는 실제 직접 WorkArea 소속 한 건 또는 빈 `workAreaLinks`와 검증된 `processCatalogRevision`으로 기존 설비 POST 계약을 사용한다. 일반 설비 속성 PATCH는 `workAreaLinks`와 호환 `workAreaIds`를 생략한다. 관계 변경은 #932의 기존 PATCH 계약에서 처리한다. [Work Packet](exec-plans/active/ISSUE_933.md).


### #933 직접 공정·WorkArea 응답

`GET /api/projects/{publicId}/logistics/process-context`는 프로젝트의 `data.projectWorkAreas`, `projectRevision`, `processCatalogRevision`, `permission`을 반환한다. 유효한 편집 세션이 있으면 `edit`이고 일반 읽기는 `readonly`다. 응답은 private, no-store이며 ETag는 프로젝트 revision이다. 구역에는 실제 `processId`와 설비 유형 배치·번역이 포함된다. 직접 구역의 호환 필드 `source`는 `project`, `occurrenceId`는 null이다. 예전 공용 목록 및 분류 검색 query는 더 이상 받지 않는다.

`POST /api/projects/{publicId}/logistics/processes/{processId}/work-areas`와 `PATCH/DELETE /api/projects/{publicId}/logistics/work-areas/{workAreaId}`로 구역을 관리한다. Task `GET/PUT /api/projects/{publicId}/tasks/{taskId}/process-context`와 설비의 직접 관계는 현행 Origin, 편집 세션과 strong If-Match 검증을 사용한다. 공용 `/api/process-catalog/admin/**`와 프로젝트 `/logistics/process-mappings/**`는 404다. 이 폐기와 과거 Target route의 410 계약은 별개이며, 보존된 Target 원본 관계 및 삭제 보호는 계속 적용한다.
