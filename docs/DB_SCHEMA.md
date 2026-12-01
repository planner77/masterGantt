## Issue #925 — forward migration0042 (2026-11-28)

0042_retire_control_coordination.sql은 project_equipment_systems·project_system_links를 DROP하고 project_logistics_systems.layer만 DROP COLUMN한다. 기존0001~0041과 ledger checksum은 불변이다. 부모 테이블을 DROP/rebuild하거나 새 FK OFF를 요청하지 않는다. project_system_processes/resource_roles/task_system_links/logistics_target_members·archive/0036 번역과0026 system_target_scope_guard를 보존한다. 원자 rollback·commit 전 FK 검사를 재사용한다. 호환 이전 DB snapshot+exact image digest로 복원한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #885 — Migration 0038: Description Format (2026-11-07)

`db/migrations/0038_description_formats.sql`은 `tasks` 및 `project_issues`의 `description_format TEXT NOT NULL DEFAULT 'plain' CHECK (description_format IN ('plain','markdown'))`을 추가한다. 과거 레코드의 body/hash/삭제·감사 이력은 변경하지 않는다. 애플리케이션만 `descriptionFormat` DTO/API와 연결한다. 재실행 시 checksum/원자적 migration runner의 기존 동작을 따르며 서버 DB 백업·복구 검증은 운영 전 필수. 기존 0032–0037은 수정하지 않는다.

---

## Issue #881 — Project workspace display flags / migration 0037

프로젝트 테이블에 `workspace_issue_visible`, `workspace_dashboard_visible`, `workspace_master_visible` 3개 SQLite `INTEGER NOT NULL DEFAULT 1 CHECK (value IN (0,1))` 컬럼 추가. 기존 행과 신규 생성 기본 ON, Project Copy는 원본 플래그 보존. Project DTO에서 `workspaceTabs.issue|dashboard|master` Boolean으로 표현. Project revision CAS는 기존 metadata transaction을 사용하며 `owner_name`은 인증되지 않은 표시값이다. 이전 migration/checksum은 변경하지 않는다.

---

## Issue #866 Phase B — migration 0036 owner별 표시명 (2026-11-05)

- `db/migrations/0036_display_name_translations.sql`은 0035 이하 checksum/DDL을 바꾸지 않는 추가형 변경. 12개 분리 테이블의 owner FK(CASCADE) + locale(ko/en/vi) + name 및 복합 PK로 저장한다. owner 테이블은 project_master_items, logistics_equipment_types, logistics_system_types, process_types, product_standard_processes, site_product_processes, work_areas, project_work_areas, project_processes, project_equipment, project_logistics_systems, resource_groups.
- 원본 name/code/ID/UNIQUE 및 프로젝트 참조 의미는 불변, 기존 row backfill 없음. 쓰기는 owning service의 existing Admin/Project Edit + revision transaction 안에서만 수행하며, DTO translations 누락은 보존, 빈 개체는 해제한다. Locale 변경 자체는 DB write 0.
- Copy/Template6의 owner ID 재매핑 및 Schedule JSON/Excel의 유실 차단 409 검증. 실제 기존 운영 DB backup/restore/rollback 별도 검증 전 NOT TESTED. 상세 [Phase B](I18N_PHASE_B.md).

## Issue #479 — migration 0031 Project visibility

`db/migrations/0031_project_visibility.sql` adds `projects.visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','private'))`. Existing projects receive the safe backward-compatible public default; SQLite CHECK protects direct DB writes against null/unknown. Create and Template instantiate default public, Copy preserves source visibility. Metadata PATCH updates visibility in the existing transaction with exactly one project revision increment, without changing password KDF/hash/session auth_version. Existing migration ledger/checksum/pending-batch atomicity and backup+matching-image rollback policy remain. Restart/migration failure injection and Copy/Template round-trip require remote evidence. [Work Packet](exec-plans/active/ISSUE_479.md).

## Issue #792 — 0027 원본의 단일 scope in-place 수정

DDL 및 신규 migration **없음**. 보존 `task_target_bindings`의 `(project_id, task_id, public_id)`로 **기존 Summary 소스 한 건**을 찾아 `scope=self/subtree`, `updated_at`만 변경한다. `id/public_id/task_id/target_id/selection/anchor_member_id/created_at`, `task_target_binding_members`의 모든 FK/member/coverage, `logistics_targets` 및 `logistics_target_members`, 직접 `task_equipment_links/task_system_links`와 Task/Assignment/Resource는 그대로 둔다. `task_target_subtree_update` trigger는 Summary-only를 보강하고 Project revision을 atomic +1 한다.

서버는 변경 전 bounded snapshot·원본 fingerprint·영향 preview token을 확인하고 IMMEDIATE SQLite 트랜잭션 내에서 단일 update 후 full graph postcheck를 시행한다. 실패/동시 수정/stale token/제약 오류 시 원본+revision rollback. 기존 Copy/Template private archive, 동적 whole·subset 선택 구성·coverage 및 backfill 미수행은 #785 정책 그대로다. migration ledger/checksum 수정0. 실제 운영 SQLite backup/restore/restart·손상 FK 검사 증거는 별도 [운영 원장](TARGET_RESOURCE_OPERATIONS.md)/[#792 Packet](exec-plans/active/ISSUE_792.md)에서 수집하며 현시점 NOT TESTED.

## Issue #785 — 무변환 읽기 호환과 원본 보존

이번 변경은 새 DDL/backfill/downmigration을 도입하지 않는다. `0026_logistics_targets.sql`·`0027_task_target_bindings.sql` 및 배포 migration ledger/checksum을 그대로 보존한다. logistics_targets/members와 task_target_bindings/members는 동적 whole·subset coverage·Summary 상속·지원 Copy/Template를 위한 내부 archive 원본이다. 공개 writer 퇴역은 DB 자료 폐기나 복구 성공이 아니다.

fresh/직접 모델은 기존 공정/WorkArea/Equipment/System 및 Task 직접 테이블을 사용하며 archive 원본을 자동 생성하지 않는다. legacy-only/mixed는 같은 canonical 실물 ID로 읽되 source 관계를 직접 행으로 평탄화하지 않는다. 잘못된 FK/프로젝트 참조·전송 JOIN 누락은 원본 보존과 전체 실패로 처리한다. 운영 DB 건수/backup/restore는 NOT TESTED다. 파괴적 구조 정리는 소비자0·참조 비교·backup/restart·Owner 승인 후 별도 수행한다. [이관 설계](exec-plans/active/ISSUE_785.md), [운영 절차](TARGET_RESOURCE_OPERATIONS.md).

## Issue #762 — migration 0030의 Project WorkArea

`0030_project_work_areas.sql`은 기존 catalog/occurrence/mapping/Target과 migration0025~0029를 재작성하지 않는 additive 확장이다.

| 테이블 | owner·참조 | 무결성 |
| --- | --- | --- |
| project_work_areas | public UUID, project_id/process_id, code/name/active/sort_order·timestamps | Project+공정+code UNIQUE; Project/공정/id 복합UNIQUE·FK; owner 변경 trigger 거부 |
| equipment_project_work_areas | Project/설비/공정/직접 구역 | 설비 cascade, 정확 owner 복합FK RESTRICT, 같은 설비/구역 중복 금지 |
| task_project_work_area_links | Project/Task/공정/직접 구역, self/subtree | task_process_links 복합FK cascade, 정확 구역 owner FK RESTRICT, subtree 공정 scope 검증 |

기존 `work_areas.occurrence_id`와 Task/설비 legacy 테이블은 global 참조용으로 유지한다. 직접 구역의 public UUID는 global 구역 UUID로 바꾸지 않는다. Project 삭제는 직접 관계→구역 순서로 정리하고 사용 중 개별 구역/공정 삭제는 차단한다. 신규 구역 mutation은 Project revision을 사용하며 전역 catalog revision을 증가시키지 않는다. Copy는 신규 local UUID를 발급하고 legacy shared UUID는 유지한다. 조회/복원은 직접 원본200개와 기존 공유 mapping alias40000개를 별도 검증하며 기존의 정상 공유 관계를 합산200개 한도로 차단하지 않는다.

운영 전 대응 DB backup이 필요하다. 신규 직접 데이터를 기록한 뒤 구 image만 실행하는 것은 안전한 rollback이 아니다. 대응 backup+image 복원 또는 forward correction을 사용하며 합성 migration/restart 테스트를 운영 데이터 이관 PASS로 확대하지 않는다. [설계·fixture·검증 경계](exec-plans/active/ISSUE_762.md)를 따른다.

## Issue #725 — 선택적 다중 WorkArea·Task 직접 문맥 (migration 0028)

`db/migrations/0028_process_context.sql`은 기존 공정/설비/Task/Target ID·quantity·revision을 추정 backfill하지 않고 다음 STRICT 관계를 추가한다. 공정의 기존 자유 계층과 occurrence mapping은 유지한다.

| 테이블 | 키·의미 |
| --- | --- |
| `equipment_work_areas` | PK(project_id,equipment_id,work_area_id); process_id/occurrence_id/work_area_id로 실제 소유 문맥을 저장 |
| `task_process_contexts` | PK(project_id,task_id); 명시 선택 도입 marker. row 없음은 legacy-null, row와 하위 연결0개는 명시0개 |
| `task_process_links` | PK(project_id,task_id,process_id); scope=self/subtree |
| `task_work_area_links` | PK(project_id,task_id,work_area_id); 직접 선택 공정/occurrence/WorkArea 및 scope |

설비 연결의 `(project_id,equipment_id)` FK와 공정 매핑 `(project_id,process_id,occurrence_id)` FK, 구역 `(occurrence_id,work_area_id)` FK가 Project 격리·정확 소유권을 강제한다. 설비 주 관리 공정과 연결 구역의 공정은 같을 필요가 없다. 같은 Equipment/WorkArea 중복은 금지하며 마지막 관계 삭제는 Equipment/quantity/Task를 삭제하지 않는다.

Task 구역은 `(project_id,task_id,process_id)`를 직접 Task 공정 연결에 FK로 묶으므로 공정을 암묵 생성하지 않는다. Task 삭제는 marker/관계를 cascade하고 공정/매핑/구역은 참조 중 RESTRICT로 보호한다. INSERT/UPDATE scope trigger와 Task type 변경 trigger는 subtree의 Summary-only 조건을 강제한다. Milestone의 nonempty 직접 문맥과 호환되지 않는 type 전환도 DB trigger/service guard로 거부한다. WorkArea subtree에 대응하는 공정 scope도 subtree여야 한다는 조건은 service와 INSERT/UPDATE trigger가 함께 검사한다. 활성/권한/catalog revision은 service에서 검사한다. 마이그레이션 checksum·순서·전체 pending batch rollback과 restart 계약을 유지한다.

canonical 조회에서 모든 Task에 `processLinks/workAreaLinks`를 제공하되 legacy는 null/null, 명시 선택은 배열/배열로 구별한다. Equipment/System/Target의 관계로 Task 공정을 backfill하지 않는다. Copy와 Templatev4는 marker·직접 관계만 remap하고 inherited/effective row를 저장하지 않는다. [API](API.md#issue-725--target-없는-공정workarea-직접-문맥), [복사·Template](ISSUE_27_PROJECT_COPY.md#issue-725--직접-문맥의-copytemplate-v4), [실행 원장](exec-plans/active/ISSUE_725.md)을 함께 따른다.

## Issue #727 — migration 0029 프로젝트 리소스 등록

`0029_project_resource_memberships.sql`은 `project_resource_memberships`를 추가한다. `project_id`는 Project FK(CASCADE), `resource_id`는 global Resource FK(RESTRICT), `created_at`은 비어 있지 않은 UTC 문자열이다. `(project_id,resource_id)` 복합 PK의 STRICT/WITHOUT ROWID table이며 Resource별 역참조 index를 둔다. 기존 Project/Task Assignment/설비·시스템 역할을 이 관계에 자동 삽입하지 않는다.

등록·해제는 IMMEDIATE transaction에서 session binding/authVersion/token hash/expiry, expected Project revision과 최신 Resource·usage를 재검증한다. 신규 등록은 활성 Resource 및 catalogRevision 일치를 요구한다. 변경이 있을 때 Project revision을 정확히 1회 증가시키고 같은 등록/없는 등록 해제는 no-op이다. 사용 중 해제409·stale412·실패는 등록 관계와 Project revision 전체 rollback이며 Assignment 원장에는 쓰지 않는다. Project Copy는 global Resource FK를 그대로 재사용하여 새 Project에 독립 관계를 만든다. Template는 optional `resourceMemberships` global public ID 목록을 최대10000개 중복 없이 보존하며 구 snapshot의 생략은 빈 목록과 호환된다. 전역 삭제는 등록 참조도 사용으로 계산한다.

Migration은 기존 checksum/순서/전체 pending batch 원자성 계약을 그대로 따른다. 이전 버전으로 돌아가야 하면 대응 DB backup+image를 함께 사용하며 새 테이블만 지우는 무손실 rollback을 주장하지 않는다. 실제 migration/restart/Copy/Template 및 rollback 증거는 [Work Packet](exec-plans/active/ISSUE_727.md)에 구분한다.

# Database Schema

## Issue #623 — legacy 이관·복원 통합 수용

신규 schema/migration을 추가하지 않는다. 실제0024 schema 형태의 합성 파일 DB에서0025_process_catalog→0026_logistics_targets→0027_task_target_bindings를 적용하여 ledger 순서/SQL checksum·FK·원본 ID/미매핑 자유공정·비활성 참조·재기동을 확인한다. 전체 pending batch의 늦은 실패는 schema/rows/ledger rollback,checksum/order drift·구 migration과 새 ledger 조합은 fail-closed여야 한다.

합성 SQLite backup→새 파일 restore→integrity/FK→재기동과 구 backup+대응 구 migration 복구는 전용 테스트 범위다. 운영 DB/off-host volume 복원과 자동 down migration 지원을 뜻하지 않는다. binding 포함 Templatev3·local ID remap/sharedMCS/globalreuse·wrong site 참조 거부를 [운영 절차](TARGET_RESOURCE_OPERATIONS.md)와 [수용표](TARGET_RESOURCE_ACCEPTANCE.md)에 연결한다.

## Issue #538 — 사업부/제품/사업장 연결 (migration 0024)

`db/migrations/0024_project_master_relations.sql`은 `business_unit_products(business_unit_id,product_id)` 및 `business_unit_product_sites(business_unit_id,product_id,site_entity_id)` STRICT 복합 PK/FK 연결 테이블을 생성한다. site 연결은 유효한 business_unit_products 연결에만 귀속된다. INSERT category trigger는 BUSINESS_UNIT/PRODUCT/SITE_ENTITY 타입을 강제하며 FK는 삭제와 고아 관계를 보호한다.

Migration은 기존 Project의 **사업부+제품이 모두 지정된 조합**을 중복 없이 backfill하고 site가 있는 3개 조합도 연결한다. Project의 FK/row/revision이나 부분·legacy 선택을 추정/수정하지 않는다. migration ledger의 순서 및 checksum 검증은 유지한다.

## Issue #460 — 명시 Milestone Membership

Migration `0022_task_milestone_memberships.sql`은 `task_milestone_memberships(project_id, member_task_id, milestone_task_id)` STRICT table을 추가한다. `PRIMARY KEY(project_id, member_task_id)`로 단일 소속을 보장한다. Project FK 및 두 `(project_id, task_id)` composite FK는 Project 경계와 삭제 cascade를 제공하고 target 조회 index를 둔다. INSERT/UPDATE type trigger는 source Task/Summary, target Milestone을 검증하며 Task type 변경 trigger도 이 불변조건을 유지한다. 상속/effective/Ready/KPI는 저장하지 않는다.

기존 row/ID/상태/진척/일정/Link/Assignment/revision은 수정하거나 추정 backfill하지 않는다. Task 삭제/타입 전환 서비스는 이전/새 snapshot과 참조를 검사하여 Milestone 구조 변경 또는 참조받는 Milestone 삭제를 rollback한다. target FK cascade가 소속을 조용히 없애는 public mutation을 허용하지 않는다. 기존 Project 전체 삭제의 cascade는 유지한다. 미병합 다른 0022 migration과 통합 시 최신 ledger 기준 번호 조정이 필요하며 loader 연속성/checksum gate를 제거하지 않는다. [Stage Gate 계약](MILESTONE_STAGE_GATES.md)을 참조한다.


## Issue #464 — 복사와 Template의 소속 보존

새 migration이나 영속 projection은 추가하지 않는다. 전체 Project Copy는 원본 명시 row의 두 endpoint를 새 Task 내부 PK로 remap하여 기존 `task_milestone_memberships`에 저장한다. Subtree Copy는 정규화된 Copy 집합 안의 두 endpoint만 remap하고 외부 명시 target 제외·상속 변화는 저장 전에 확인한다. 유효 소속을 명시 row로 평탄화하지 않는다. Cut/reparent는 Task identity와 명시 row를 보존한다. 기존 완료 구조 잠금, composite FK/type/unique와 실패 시 전체 transaction rollback을 유지한다.

`project_templates.content_json`의 독립 `ProjectTemplateSnapshot`에는 optional `memberships:[{taskExternalId,milestoneExternalId}]`를 추가한다. 외부 ID는 snapshot 전체 Task 안에서만 resolve하고 원본 public UUID를 새 FK로 쓰지 않는다. 필드 omission은 과거 소속 없는 Template을 의미한다. 저장 시 원본의 명시 row만 직렬화하고 생성 시 모든 member/target을 먼저 resolve·검증한 뒤 새 FK를 저장한다. 중복 source·유실/잘못된 유형 target은 전체 거부하며 부분 row를 생략하지 않는다. Template leaf/M은 기존 progress0/not_started 초기 상태를 유지한다. 원본 삭제 후에도 snapshot 소속은 보존된다. 자세한 경계와 완료 기록 정책은 [Stage Gates](MILESTONE_STAGE_GATES.md#issue-464-복사template의-명시-보존)를 따른다.


## 1. 문서 상태와 범위

이 문서는 SQLite 논리 모델과 영속성 규칙을 정의한다. W02 SQLite Foundation은 **구현 완료 / 독립 QA PASS / Manager ACCEPT**이며 최초 schema는 `db/migrations/0001_initial_schema.sql`에 있다. W04는 Project와 최초 edit session insert를, W05는 credential/session과 보호 Project 변경을, W07은 Project-scoped Task CRUD와 Link Repository CRUD foundation을 구현했다. W06은 pure Scheduling Domain이다. W04–W07은 기존 `0001` schema를 사용했고, Issue #36에서 Task Description/URL용 `0002_task_description_url.sql`, Issue #19에서 글로벌 Resource/Group 및 Task assignment용 `0003_resource_catalog.sql`, Issue #54에서 Project 표시용 Owner를 위한 `0004_project_owner.sql`을 추가했다. Issue #56에서 Resource 계획 투입 기간/투입률과 workload 조회 index를 위한 `0005_resource_workload.sql`을 추가했고, Issue #57에서 국가·조직·개인 작업 캘린더와 기존 휴일 호환 이관을 위한 `0006_work_calendars.sql`을 추가했다. Issue #99에서 리소스 관리자 런타임 자격증명 해시를 위한 `0007_resource_admin_credentials.sql`을 추가했다. Issue #138에서 Project 상태를 위한 `0008_project_status.sql`을 추가했다. Issue #184에서 물류 도메인 공정·설비·제어/조율 시스템 기초 영속 모델을 위한 `0009_logistics_domain.sql`을 추가한다. Issue #195에서 프로젝트 템플릿 등록·관리 및 템플릿 기반 인스턴스화를 위한 `0012_project_templates.sql`을 추가한다. Issue #200에서 관계 유형(FS/SS/FF/SF) 및 Lag 지원을 위한 `0013_link_types_and_lag.sql`을 추가한다. Issue #202에서 기준 일정(Baseline) 영속화를 위한 `0014_task_baseline.sql`을 추가한다. [W07 검증](W07_REVIEW.md) 이후 schema 변경도 이 문서와 `db/migrations/**`를 같은 변경 단위로 갱신한다.

요구사항으로 확정된 전제는 다음과 같다.

- Database는 SQLite이고 Prisma를 사용하지 않는다.
- 접근 경계는 `Route Handler → Service → Repository → SQLite`이다.
- 일정 계산은 별도 Scheduling Domain Engine이 담당하며 Repository는 계산하지 않는다.
- SQLite 단계의 배포는 단일 Application Instance이다.

초기 Manager 결정은 Node.js runtime과 `better-sqlite3` driver, Project 외부 식별자의 canonical lowercase UUID v4, Project aggregate revision 방식이다. UUID는 Node.js `crypto.randomUUID()`로 생성한다. Library/runtime version과 native build matrix는 설치 시 공식 호환성을 확인한 뒤 고정한다.

## 2. 데이터 접근 원칙

Route Handler는 HTTP 변환과 인증 context 전달만 담당한다. Service는 권한, optimistic concurrency, business validation, Scheduling Engine 호출, transaction 경계를 조정한다. Repository만 SQL을 소유한다.

모든 값은 prepared statement의 parameter binding으로 전달한다. Table명, column명, 정렬 식 같은 SQL 구조 요소는 server-side allowlist에서만 선택하며 사용자 입력을 연결해 SQL을 만들지 않는다.

SQLite foreign key는 connection마다 명시적으로 활성화해야 하므로 process 시작 시 `PRAGMA foreign_keys = ON`을 실행하고 결과가 `1`인지 확인한다. 시작 검증 실패 시 server를 ready 상태로 만들지 않는다.

## 3. 공통 표현

| 대상 | 저장 형식 | 규칙 |
|---|---|---|
| 내부 PK | `INTEGER` | SQLite row 식별용이며 API에 노출하지 않는다. |
| Public ID | `TEXT` | UUID canonical lowercase 문자열, 생성 후 변경하지 않는다. |
| Domain date | `TEXT` | `YYYY-MM-DD`, project timezone 기준의 달력 날짜이다. |
| Timestamp | `TEXT` | UTC ISO 8601 instant, 예: `2026-09-10T01:23:45.678Z`. |
| Boolean | `INTEGER` | 필요한 경우 `0` 또는 `1` CHECK를 둔다. |
| Password material | `BLOB` | salt와 derived key만 저장하며 원문은 저장하지 않는다. |
| Session token | `BLOB` | token 원문 대신 SHA-256 digest만 저장한다. |

SQLite CHECK만으로 실재하는 달력 날짜를 완전히 판별하지 않는다. Zod/API 검증과 Scheduling Domain 검증을 통과한 값만 Repository에 전달한다.

## 4. 관계 개요

```text
projects
  ├─< work_calendar_rules ──< work_calendar_dates
  ├─< tasks ──(self parent)──> tasks
  │      ├─< links >─┘
  │      └─< task_assignments >─ resources / resource_groups
  ├─< edit_sessions
  ├─< project_processes ──(self parent)──> project_processes
  │      └─< project_system_processes >─────────────────────────────┘

project_holidays (0006 이후 Project NON_WORKING 호환 VIEW + INSERT trigger)
resource_catalog_state (singleton revision)
resources >─< resource_group_members >─ resource_groups
resource_catalog_admin_sessions (global admin sessions)
resource_catalog_admin_credentials (singleton global admin credential)
```

`project_id`는 단순 조회 filter가 아니라 isolation 경계이다. Task parent와 Link 양 끝, Process 계층, Equipment-Process 관계, System 연계 양 끝은 composite foreign key로 같은 Project에 속함을 DB에서도 강제한다.

## 5. Tables

### 5.1 `projects`

| Column | Type | Null | Constraint / 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | Primary key |
| `public_id` | TEXT | N | UNIQUE, immutable UUID v4 |
| `name` | TEXT | N | trim 후 빈 문자열 불가, 길이는 API 정책으로 제한 |
| `description` | TEXT | N | 기본값 빈 문자열 |
| `status` | TEXT | N | `planned`(예정), `in_progress`(진행 중), `completed`(완료)만 허용; DB 기본값 `planned` |
| `owner_name` | TEXT | Y | Issue #54 표시용 Owner. 새 HTTP 생성/복사는 trim 후 Unicode code point 1–100자를 요구하며, 기존 Project는 NULL 허용 |
| `password_kdf` | TEXT | N | 초기값 `scrypt` |
| `password_salt` | BLOB | N | project별 cryptographic random salt |
| `password_hash` | BLOB | N | scrypt derived key |
| `scrypt_n` | INTEGER | N | 사용한 cost parameter |
| `scrypt_r` | INTEGER | N | 사용한 block size |
| `scrypt_p` | INTEGER | N | 사용한 parallelization |
| `scrypt_key_length` | INTEGER | N | derived key byte 길이 |
| `auth_version` | INTEGER | N | password 변경 시 증가, 기존 session 무효화 기준 |
| `calendar_timezone` | TEXT | N | 초기값 및 v1 지원값 `Asia/Seoul` |
| `revision` | INTEGER | N | Project aggregate optimistic concurrency version, 1부터 시작 |
| `created_at` | TEXT | N | UTC timestamp |
| `updated_at` | TEXT | N | UTC timestamp |

`owner_name`은 인증 또는 권한 주체가 아니라 사용자에게 표시하는 Project 메타데이터다. `0004_project_owner.sql`은 기존 데이터 호환을 위해 NULL을 허용하며, non-NULL 값은 trim된 1–100자만 허용한다. 신규 HTTP 생성/복사는 API 계층에서 Owner를 필수로 검증하고 Project row 및 최초 edit session과 같은 write transaction 안에서 저장한다. 향후 사용자/조직 식별자를 도입하더라도 현재 문자열은 표시명 역할로 분리한다.

`0008_project_status.sql`은 `status`를 `NOT NULL DEFAULT 'planned'`와 세 값만 허용하는 `CHECK`로 추가한 뒤, 이미 저장된 Project row를 같은 migration transaction에서 `in_progress`로 일괄 이관한다. 기존 row의 revision, 일정, 인증 자료는 변경하지 않는다. 이후 생성되는 Project와 복사본은 `planned`를 저장하며, Project status 변경은 다른 metadata 변경과 마찬가지로 검증된 edit session과 현재 revision을 확인한 한 transaction에서 revision을 정확히 한 번 증가시킨다. 목록 조회는 모든 상태를 반환하며 기본 표시 필터는 UI에서 적용한다.

Password parameter를 row와 함께 저장해 향후 cost 변경 후에도 기존 hash를 검증하고 성공 시 재해시할 수 있게 한다. `public_id`는 접근 편의를 위한 주소이지 authorization secret이 아니다.

### 5.2 `project_holidays` 호환 VIEW

`0006_work_calendars.sql` 적용 전에는 Project별 holiday table이었다. 0006은 기존 row를 `work_calendar_rules(kind=CUSTOM,target_type=PROJECT)`와 `work_calendar_dates(day_type=NON_WORKING)`로 **손실 없이 이관한 뒤 원본 table을 제거**한다.

이후 같은 이름은 단계적 하위 호환을 위한 VIEW다. Project 대상 `NON_WORKING` 날짜를 날짜별로 한 번만 투영하며, 기존 focused test/legacy repository의 INSERT는 INSTEAD OF trigger가 `legacy-project-<project_id>` Custom rule/date로 변환한다. 신규 기능은 이 VIEW를 authority로 사용하지 않고 `work_calendar_rules/work_calendar_dates`를 직접 조회한다.


### 5.3 `tasks`

| Column | Type | Null | Constraint / 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | Primary key |
| `project_id` | INTEGER | N | FK → `projects.id` ON DELETE CASCADE |
| `external_id` | TEXT | N | Project 안에서 UNIQUE, API/import의 안정 식별자 |
| `public_id` | TEXT | N | UNIQUE UUID v4, API CRUD의 taskId; externalId와 독립 |
| `name` | TEXT | N | trim 후 빈 문자열 불가 |
| `description` | TEXT | Y | 작업 다중 행 설명, 공백-only 입력은 API에서 NULL 정규화 |
| `url` | TEXT | Y | 작업 링크. API에서 `http:`/`https:`만 허용 |
| `type` | TEXT | N | `task`, `summary`, `milestone` CHECK |
| `schedule_mode` | TEXT | N | `auto`, `manual` CHECK; summary는 항상 auto로 정규화, 날짜는 파생 |
| `requested_start` | TEXT | Y | leaf의 사용자 요청 시작일; summary는 NULL |
| `start_date` | TEXT | Y | 일정 산정 Summary/Leaf의 effective start, 미산정 Summary만 NULL (0018) |
| `end_date` | TEXT | Y | inclusive effective end, 미산정 Summary만 NULL (0018) |
| `duration` | INTEGER | Y | working-day 단위, 미산정 Summary만 NULL; 0은 Milestone 등 실제 계산값 |
| `progress` | REAL | Y | finite 0..100, 미산정 Summary만 NULL; 완료나 0%로 해석하지 않음 |
| `parent_id` | INTEGER | Y | 같은 Project의 summary task만 허용 |
| `sort_order` | INTEGER | N | 같은 parent 아래 sibling의 안정적인 순서, 0 이상 |
| `baseline_start` | TEXT | Y | 기준 일정 시작일 (ISO date YYYY-MM-DD); 미설정 시 NULL (0014 추가) |
| `baseline_duration` | INTEGER | Y | 기준 일정 근무일 기간; 미설정 시 NULL, Milestone은 0 (0014 추가) |
| `baseline_end` | TEXT | Y | 기준 일정 종료일 (ISO date YYYY-MM-DD); 미설정 시 NULL (0014 추가) |
| `created_at` | TEXT | N | UTC timestamp |
| `updated_at` | TEXT | N | UTC timestamp |

다음 unique key와 composite foreign key를 둔다.

```text
UNIQUE(project_id, id)
UNIQUE(project_id, external_id)
FOREIGN KEY(project_id, parent_id)
  REFERENCES tasks(project_id, id)
  ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
```

`parent_id IS NULL`인 root task도 허용한다. Parent가 summary인지, hierarchy cycle이 없는지는 cross-row domain invariant이므로 Service/Scheduling Engine에서 검증한다. Deferred `NO ACTION`은 일반 parent 단독 삭제를 transaction commit에서 거부하면서 Project aggregate 삭제 시 Project cascade가 전체 task hierarchy를 함께 제거할 수 있게 한다. Project 삭제 API는 이 cascade를 `IMMEDIATE` transaction에서 사용한다.

Issue #300: Grid DnD와 Context Menu의 기존 hierarchy command는 parent별 sibling `sort_order`를 `0..N-1`로 정규화한다. Parent 변경은 이전 family와 새 family를 같은 transaction에서 저장한다. Task 이름 및 다른 비구조 필드 PATCH는 `parent_id/sort_order`를 갱신하지 않으며 재조회 canonical DTO의 `parentExternalId/siblingOrder`는 저장된 관계/순서를 유지한다. 기존 column·constraint·index를 재사용하므로 schema 변경과 신규 migration은 N/A다.

일정 column의 의미는 다음과 같다.

- API/import의 `start`는 요청 시작일이며 `requested_start`에 보존한다.
- `start_date`와 `end_date`는 dependency/calendar 적용 후 계산된 값이다.
- Leaf task는 `start + duration`을 canonical source로 삼고 end를 도출한다.
- 입력에 end가 함께 있으면 dependency shift 전, calendar로 정규화한 requested start와 duration으로 얻은 canonical end와 일치해야 한다.
- Auto task의 requested start가 비근무일이면 다음 근무일로 이동하고 warning을 반환한다.
- Manual task의 비근무일 시작 또는 FS 위반은 변경 전체를 거부한다.
- Milestone은 duration 0이고 `start_date = end_date`이다.
- Summary의 requested start는 NULL이고 날짜, duration, progress는 자식으로부터 계산한 파생값이다. Import가 summary snapshot을 제공해도 비교/preview용일 뿐 저장 계산의 authority가 아니다.
- Summary span duration은 모든 descendant leaf의 최소 start부터 최대 end까지의 working-day 수이며 자식 duration의 합이 아니다.
- 빈 Summary와 빈 Summary만 중첩된 구조를 최종 snapshot에서 허용한다. Parent가 될 수 있는 type은 summary뿐이다.
- `baseline_start`, `baseline_duration`, `baseline_end`(0014)는 프로젝트 계획 기준점(Baseline) 일정이다.
  - Leaf 작업(일반 작업, Milestone)은 사용자가 직접 지정하거나 현재 일정에서 복사해 저장할 수 있다.
  - Summary 작업의 baseline은 모든 하위 자손(leaf)에 baseline이 존재할 때만 자손들로부터 파생(`min(baseline_start)`, `max(baseline_end)`, `workingDaysBetween`)된다. 실제 Task/Milestone 자손 중 하나라도 baseline이 없으면 Summary baseline은 NULL이다. 빈 Summary는 baseline 완비성에서 중립이고 실제 Leaf가 하나도 없으면 파생 Summary baseline은 NULL이다. Summary baseline의 직접 수동 수정은 허용되지 않는다(`SummaryScheduleReadonlyError`).

이 규칙은 DB trigger로 중복 구현하지 않고 Scheduling Engine을 단일 계산 소스로 사용한다. 저장 직전 Service가 전체 aggregate 결과를 검증한다.

최종 persisted snapshot의 미산정 Summary는 `start_date/end_date/duration/progress`를 모두 NULL로 저장한다. 부분 NULL이나 불완전 Leaf row는 DB에 넣지 않는다. 일반 task duration은 1..10000, milestone은 0이다. Summary duration은 descendant 전체 span의 계산 결과이므로 일반 task의 10000 제한을 적용하지 않고 Scheduling Engine의 지원 date range로 제한한다. Progress는 `100/3` 같은 파생값을 보존하도록 REAL을 사용하고 UI 표시 단계 전에는 반올림하지 않는다. Service는 `NaN`/무한대를 거부한다.

### 5.4 `links`

`links`는 task dependency를 저장한다. 방향은 `predecessor_task_id → successor_task_id`이다.

| Column | Type | Null | Constraint / 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | Primary key |
| `public_id` | TEXT | N | UNIQUE UUID v4, API 식별자 |
| `project_id` | INTEGER | N | FK → `projects.id` ON DELETE CASCADE |
| `predecessor_task_id` | INTEGER | N | 같은 Project의 predecessor |
| `successor_task_id` | INTEGER | N | 같은 Project의 successor |
| `type` | TEXT | N | `FS`, `SS`, `FF`, `SF` 허용 (기본값 `FS`) |
| `lag` | INTEGER | N | 근무일 단위 정수 `-10000..10000` (기본값 `0`) |
| `created_at` | TEXT | N | UTC timestamp |
| `updated_at` | TEXT | N | UTC timestamp |

다음을 강제한다.

```text
CHECK(predecessor_task_id <> successor_task_id)
CHECK(type IN ('FS', 'SS', 'FF', 'SF'))
CHECK(lag BETWEEN -10000 AND 10000)
UNIQUE(project_id, predecessor_task_id, successor_task_id)
FOREIGN KEY(project_id, predecessor_task_id)
  REFERENCES tasks(project_id, id) ON DELETE CASCADE
FOREIGN KEY(project_id, successor_task_id)
  REFERENCES tasks(project_id, id) ON DELETE CASCADE
```

Dependency endpoint는 leaf task 또는 milestone만 허용하고 summary endpoint는 거부한다. Circular dependency는 graph 검증이 필요하므로 Scheduling Engine이 탐지한다. 의존성 종류(FS/SS/FF/SF)와 Lag(근무일수)에 따라 후행 작업의 시작일 하한선(earliest successor start)이 스케줄링 엔진에 의해 동적으로 계산된다.

### 5.5 `edit_sessions`

| Column | Type | Null | Constraint / 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | Primary key |
| `project_id` | INTEGER | N | FK → `projects.id` ON DELETE CASCADE |
| `token_hash` | BLOB | N | UNIQUE, random session token의 SHA-256 digest |
| `auth_version` | INTEGER | N | 발급 당시 Project auth version |
| `created_at` | TEXT | N | UTC timestamp |
| `expires_at` | TEXT | N | absolute expiry |
| `last_used_at` | TEXT | Y | 관측/정리용; 매 요청 갱신은 하지 않아도 됨 |
| `revoked_at` | TEXT | Y | logout 또는 강제 revoke 시각 |

유효 session 조건은 token digest 일치, 올바른 `project_id`, `revoked_at IS NULL`, `expires_at > now`, `edit_sessions.auth_version = projects.auth_version`를 모두 만족하는 것이다. Token 원문은 DB나 log에 저장하지 않는다.

Session current read는 row나 TTL을 갱신하지 않는다. Unlock과 password rotation lifecycle에서 `revoked_at IS NOT NULL OR expires_at <= now`인 row를 ID 순서로 한 transaction당 최대 100개 삭제한다. 이는 table 전체 cleanup을 request path에서 수행하지 않기 위한 bounded maintenance이며 운영 retention/incident cleanup을 대신하지 않는다.

### 5.6 `resource_catalog_state`

글로벌 Resource/Group catalog의 optimistic concurrency를 위한 singleton row다. `id=1`, `revision>=1`, `updated_at`을 저장하며 Resource/Group/Group member 실제 변경 transaction에서만 revision을 증가시킨다.

### 5.7 `resources` / `resource_groups`

두 테이블은 내부 INTEGER PK와 외부 UUID `public_id`, 필수 `name`, optional unique `code`, `description`, `active`, 생성/수정 시각을 저장한다. `active=0`은 신규 할당 후보에서 제외하지만 기존 assignment는 유지한다. 운영 중 제거는 비활성화를 기본 정책으로 사용한다.

Issue #329부터 Resource Catalog 관리자만 **모든 Project-scoped 참조가 0인 대상**을 영구 삭제할 수 있다. Resource는 `task_assignments`, `project_equipment_resource_roles`, `project_system_resource_roles`, Resource 대상 `work_calendar_rules`를, Group은 `task_assignments`와 Resource Group 대상 `work_calendar_rules`를 모두 검사한다. 삭제 mutation은 SQLite `IMMEDIATE` transaction 안에서 usage를 다시 계산한 뒤 `resource_group_members`만 먼저 정리하고 대상 row를 삭제하며 catalog revision을 정확히 1 증가시킨다. 반대편 Group/Resource row는 삭제하지 않는다. 기존 `RESTRICT/NO ACTION` FK는 서버 usage 판정 누락이나 race를 막는 최종 fail-closed 방어선으로 유지한다. 이 기능은 기존 schema만 사용하므로 신규 migration은 필요하지 않는다.

### 5.8 `resource_group_members`

`(group_id, resource_id)` 복합 PK로 그룹 멤버 중복을 방지한다. Resource와 Group FK는 모두 `ON DELETE RESTRICT`이며 그룹은 중첩하지 않는다. 한 Resource는 여러 Group에 속할 수 있다.

### 5.9 `resource_catalog_admin_sessions`

글로벌 catalog 관리자 세션을 Project edit session과 분리한다. 원문 token은 저장하지 않고 32-byte SHA-256 digest와 생성/만료/폐기 시각만 저장한다.

### 5.10 `resource_catalog_admin_credentials`

Resource catalog 관리자 비밀번호의 런타임 변경값을 저장하는 singleton credential table이다.

| Column | Type | Null | Constraint / 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | Primary key, `CHECK(id = 1)`로 singleton 강제 |
| `password_kdf` | TEXT | N | 현재 `scrypt`만 허용 |
| `password_salt` | BLOB | N | 최소 16-byte random salt |
| `password_hash` | BLOB | N | 32-byte scrypt derived key |
| `updated_at` | TEXT | N | 마지막 seed/rotation UTC timestamp |

비밀번호 원문은 저장하지 않는다. 테이블이 비어 있는 최초 실행/업그레이드 상태에서만 `RESOURCE_CATALOG_ADMIN_PASSWORD`를 bootstrap seed로 사용할 수 있으며, 정상 인증 후 salt/hash를 이 table에 저장한다. 신규 seed는 1~12 Unicode code point를 사용하고, 이전 정책에서 유효했던 16자 이상 값은 bounded legacy bootstrap 경로에서만 허용한다. credential row가 생성된 뒤에는 DB 값이 환경변수보다 우선한다. 비밀번호 rotation은 singleton row를 upsert하고 기존 Resource 관리자 session을 모두 revoke한 뒤 호출자에게 새 session을 발급한다.

### 5.11 `task_assignments`

Task/Summary/Milestone과 글로벌 Resource 또는 Group의 직접 할당을 저장한다. `(project_id, task_id)` composite FK로 Project 경계를 DB에서도 강제하고, `resource_id`와 `group_id`는 XOR CHECK로 정확히 하나만 허용한다. 부분 UNIQUE index로 같은 Task에 같은 Resource/Group의 중복 할당을 차단한다. Task/Project 삭제에는 assignment가 cascade되지만 글로벌 catalog FK는 `ON DELETE RESTRICT`다. Group assignment는 팀 참조이며 Group member 개인 assignment로 자동 확장하지 않는다.

`0005_resource_workload.sql`은 기존 row 호환을 위해 Resource assignment의 `assignment_start`, `assignment_end`, `allocation_percent`를 nullable로 추가한다. 두 날짜는 `YYYY-MM-DD` 길이 제약을 DB에서 두고 실제 Gregorian 날짜 검증은 Scheduling Domain의 `parseDateOnly`가 담당한다. `allocation_percent`는 NULL 또는 `0 < value <= 100`만 허용한다. 기존 NULL allocation은 100%로 추정하지 않고 `공수 미설정`으로 취급한다. Group assignment에는 이 세 필드를 사용하지 않는다. 명시 Resource allocation 기간은 leaf Task의 확정 `start_date/end_date` 안에 있어야 하며 Task 일정 변경도 같은 invariant를 다시 검증해 위반 시 transaction 전체를 rollback한다.

## 6. Index 계획

최소 index는 다음과 같다.

```text
projects(public_id) UNIQUE
tasks(project_id, external_id) UNIQUE
tasks(public_id) UNIQUE
tasks(project_id, parent_id)
tasks(project_id, sort_order)
links(public_id) UNIQUE
links(project_id, predecessor_task_id)
links(project_id, successor_task_id)
project_holidays(project_id, holiday_date) UNIQUE
edit_sessions(token_hash) UNIQUE
edit_sessions(project_id, expires_at)
resource_group_members(resource_id, group_id)
task_assignments(project_id, task_id)
task_assignments(resource_id) WHERE resource_id IS NOT NULL
task_assignments(project_id, resource_id, assignment_start, assignment_end) WHERE resource_id IS NOT NULL
task_assignments(group_id) WHERE group_id IS NOT NULL
resource_catalog_admin_sessions(expires_at, revoked_at)
```

Foreign key child column을 index해 삭제/검증 시 전체 scan을 피한다. 실제 query plan은 대표 Project 크기의 fixture로 확인한 후 추가한다.

## 7. Revision과 동시성

`projects.revision`을 Project schedule aggregate 전체의 version으로 사용한다. Project metadata, calendar, task, link, import 중 하나라도 성공적으로 변경되면 같은 transaction에서 정확히 1 증가시킨다.

Mutation은 client가 보낸 `If-Match` revision과 현재 revision을 transaction 안에서 비교한다. 누락은 `428 PRECONDITION_REQUIRED`, 불일치는 `412 REVISION_MISMATCH`로 처리한다. Scheduling 재계산으로 여러 task가 바뀌어도 하나의 aggregate revision만 증가한다. 이 방식은 row별 revision보다 보수적이지만 작은 Project 편집기에서 lost update와 stale import commit을 단순하게 방지한다.

Project 영구 삭제도 동일한 edit-session과 `If-Match` 검증을 거쳐 `IMMEDIATE` transaction에서 수행한다. `projects` 한 행이 삭제되면 `project_holidays`, `tasks`, `links`, `edit_sessions`의 `ON DELETE CASCADE`가 해당 Project aggregate만 함께 제거한다. Task의 self-reference는 deferred constraint이므로 transaction 종료 시 전체 Project Task가 함께 사라지는 것을 허용한다. Cascade 또는 constraint 처리 중 오류가 나면 Project 삭제 전체가 rollback된다.

## 8. Transaction 경계

다음은 각각 하나의 write transaction이다.

- Project 생성 + `owner_name` 저장 + password hash 저장 + 최초 edit session 발급
- Project 복사 + `owner_name` 저장 + Task/Link/Holiday + 새 edit session 발급
- Project metadata/password/calendar 변경
- Task create/update/delete + dependency validation + 전체 일정 재계산
- Link create/update/delete + 전체 일정 재계산
- Import 전체 validation 결과 저장
- Password 변경 + `auth_version` 증가 + 기존 session 모두 revoke + 호출자 새 session 발급

Service는 transaction 전에 schema parsing과 순수 Scheduling 계산을 준비할 수 있지만, 최종 revision 확인과 영향 row 저장은 하나의 `BEGIN IMMEDIATE` transaction에서 다시 확인한다. Import의 duplicate existing external ID 검증도 transaction 안에서 수행한다. 오류가 발생하면 예외를 전파해 전체 rollback하며 partial import를 만들지 않는다. 신규 Project 생성/복사에서 Owner 저장 또는 session 저장이 실패하는 경우에도 Project row를 포함해 전체 aggregate를 rollback한다.

`better-sqlite3` transaction callback은 synchronous하게 유지하고 내부에서 `await`, network I/O, 파일 I/O를 수행하지 않는다. 외부 작업이 필요한 Excel 생성은 read snapshot을 메모리 DTO로 가져온 뒤 transaction 밖에서 수행한다.

## 9. Connection과 운영 설정

초기 제안은 다음과 같다.

```text
PRAGMA foreign_keys = ON
PRAGMA journal_mode = WAL
PRAGMA synchronous = FULL
PRAGMA busy_timeout = 5000
```

WAL 사용 가능 여부는 실제 persistent volume의 파일 locking과 함께 Docker 검증 대상이다. Database, `-wal`, `-shm` 파일을 동일한 persistent directory에 둔다. Single Application Instance 원칙을 벗어나거나 network filesystem을 사용하려면 SQLite 운영 적합성을 다시 검토한다.

Migration은 순서가 고정된 `NNNN_name.sql` 파일과 별도 `schema_migrations` ledger로 관리한다. 파일 목록을 먼저 읽은 뒤 ledger 생성, 적용 이력 검증, 모든 pending SQL과 ledger insert를 하나의 `BEGIN IMMEDIATE` transaction에서 수행한다. 오류가 하나라도 발생하면 ledger를 포함한 pending 변경 전체를 rollback한다. 적용 이력은 disk migration의 정확한 연속 prefix여야 하며 빈 migration directory, sequence gap, 누락·이름 변경·checksum 변경은 시작을 실패시킨다.

SQL migration은 검토된 repository 코드이며 사용자 입력을 실행하는 경로가 아니다. Transaction 제어는 runner만 담당한다. Migration 파일에 `BEGIN`/`COMMIT`/`ROLLBACK`이나 transaction 밖 작업을 요구하는 운영 명령을 넣지 않는다.

Connection은 import 시 자동으로 열리지 않는다. Production entry가 처음 요청할 때 명시적으로 열며 각 connection에서 `foreign_keys=ON`, `journal_mode=WAL`, `synchronous=FULL`, `busy_timeout=5000`을 설정하고 실제 foreign-key/WAL 상태와 `foreign_key_check` 결과를 검증한다. In-memory test database만 SQLite의 `memory` journal mode를 허용한다.

Production `DATABASE_PATH`는 정규화된 절대 경로이며 `/data` 바로 아래 또는 하위에 있어야 한다. `:memory:`, SQLite URI, 상대 경로, `/data` 밖 경로는 거부한다. 이 검증은 lexical boundary이며 mount와 symlink 안전성은 deployment 설정에서 보장한다. Development CLI는 명시적으로 제공한 workspace-relative path를 허용한다.

## 10. Import 저장 규칙

공식 JSON contract는 `docs/IMPORT_SCHEMA.md`이다. Backend DB mapping은 다음 원칙을 추가한다.

- Import는 이미 존재하고 unlock된 Project를 대상으로 한다. `project.name/description`은 정보 및 mismatch warning 용도이며 DB metadata를 변경하지 않는다.
- v1은 create-only이다. Payload 내부 duplicate 또는 해당 Project DB에 이미 존재하는 `externalId`가 하나라도 있으면 전체를 거부한다.
- `externalId`는 앞뒤 공백을 허용하지 않고 case-sensitive opaque identifier로 취급한다.
- 별도 top-level `order` field는 없다. Import `tasks` 배열에서 같은 parent를 가진 task의 등장 순서를 sibling `sort_order`로 materialize한다. Parent가 배열의 자식보다 뒤에 있어도 ID map을 먼저 만든 후 같은 규칙을 적용한다.
- Parent/link external ID는 같은 import batch 안의 task로만 해석한다. Existing task를 암묵적으로 연결하거나 덮어쓰지 않는다.
- 비지원 dependency type, non-zero lag, missing parent/target, cycle을 조용히 버리지 않는다.
- 저장 전 Scheduling Engine 결과와 preview diff를 생성하고 commit 시 같은 payload를 다시 검증한다.

CSV 1.0은 `docs/IMPORT_SCHEMA.md`의 공동 승인 grammar를 따른다. RFC 4180, canonical UTF-8 BOM 출력, 필수 header name mapping, row별 동일한 schema/project metadata, predecessor JSON array cell을 사용하며 CSV row 순서를 JSON task array 순서로 보존한다. 축약 dependency 문법이나 silent field drop을 허용하지 않는다.

## 11. 미확정 사항

- Project 목록을 public directory로 노출할지, upstream 인증 뒤에 둘지, direct-link only로 할지는 deployment owner 결정이 필요하다.
- Summary import의 입력 date/duration/progress는 optional snapshot이며 authority가 아니다. Preview는 파생 결과를 반환하고 제공 snapshot과 다르면 차이를 알린다.
- Password scrypt parameter와 edit session TTL의 실제 수치는 운영 Node runtime/하드웨어 benchmark 후 보안 문서의 하한 이상으로 확정한다.

## 12. 구현 시 검증

W02 자동화 검증 범위:

- connection PRAGMA, 5개 domain table, ledger, 필수 index
- migration 재실행 idempotency와 file DB reopen persistence
- migration 중간 실패 시 ledger와 모든 pending DDL rollback
- 빈 directory, sequence gap, 누락 파일, non-prefix ledger, 이름/checksum 변경 fail-closed
- 다른 Project task를 parent 또는 link endpoint로 지정하는 insert 실패
- Project aggregate cascade와 parent 단독 삭제 방지
- production DB path boundary

Issue #54 추가 자동화 검증 범위:

- `0004_project_owner.sql` 적용 및 legacy `owner_name IS NULL` 호환
- 신규 생성 Owner 저장/목록/snapshot round-trip
- Owner persistence 실패 시 Project와 edit session까지 aggregate rollback
- Docker 재시작 후 Owner 포함 Project snapshot 영속성

후속 work item에서 검증할 범위:

- duplicate external ID의 Service 오류 mapping과 stale revision mutation
- import 중간 오류의 전체 domain transaction rollback
- weekend/holiday와 requested/effective date round-trip
- password 변경 후 이전 session 무효화
- container restart 후 DB/WAL volume persistence

## 13. 근거 자료

- [SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html)
- [SQLite Transactions](https://www.sqlite.org/lang_transaction.html)
- [SQLite Write-Ahead Logging](https://www.sqlite.org/wal.html)
- [`better-sqlite3` API: transactions and pragmas](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md)
- [Node.js Crypto API](https://nodejs.org/api/crypto.html)


## Issue #57 Working Calendar 영속 모델

### 5.12 `work_calendar_rules`

Calendar의 출처와 적용 범위를 저장한다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `public_id` | TEXT | N | API에서 사용하는 안정 rule ID |
| `project_id` | INTEGER | N | Project FK, Project 삭제 시 cascade |
| `kind` | TEXT | N | `COUNTRY | CUSTOM` |
| `name` | TEXT | N | 표시용 규칙명 |
| `country_code` | TEXT | Y | COUNTRY일 때 KR/CN/VN/PH/TH/MX/US |
| `target_type` | TEXT | N | `PROJECT | RESOURCE_GROUP | RESOURCE` |
| `target_public_id` | TEXT | Y | Project 대상은 NULL, Group/Resource는 public ID |
| `scope` | TEXT | N | `FULL_PROJECT | DATE_RANGE` |
| `effective_from/to` | TEXT | Y | DATE_RANGE일 때 양쪽 모두 필요 |
| `source_version` | TEXT | Y | materialized 국가 fixture 버전 |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

COUNTRY rule은 Project 대상만 허용한다. CUSTOM은 Project/Group/Resource를 허용한다. Issue #261부터 Group/Resource는 `NON_WORKING | WORKING`을 저장하고 Project CUSTOM은 기존 `NON_WORKING`만 허용한다. `FULL_PROJECT`는 물리적인 Project 최소/최대 날짜를 저장하지 않는 논리 범위다.

### 5.13 `work_calendar_dates`

실제 계산 입력이 되는 materialized 날짜 예외다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `calendar_rule_id` | INTEGER | N | `work_calendar_rules.id` FK, rule 삭제 시 cascade |
| `date` | TEXT | N | `YYYY-MM-DD` |
| `day_type` | TEXT | N | `NON_WORKING | WORKING` |
| `name` | TEXT | Y | 휴일/근무일 표시명 |
| `source_key` | TEXT | Y | 국가 fixture 안의 안정 source key |
| `source_version` | TEXT | Y | 날짜를 생성한 fixture 버전 |
| `created_at` | TEXT | N | UTC timestamp |

`UNIQUE(calendar_rule_id,date)`로 한 rule 안의 중복을 막는다. 같은 level의 서로 다른 rule이 같은 Resource/날짜·같은 day type을 제공하면 계산은 한 번 적용하고 source 목록은 보존한다. 동일 Resource에 적용되는 같은 level의 반대 dayType은 Service가 저장 전에 거부한다. 서로 다른 level에서는 더 구체적인 명시 예외가 상위 결과를 override한다. Resource 예외가 Group-level 상호 충돌을 숨길 수 없으며 구성원 없는 동일 Group target 내부 충돌도 거부한다.

Project 일정 계산은 Project target rule만 사용한다. Resource workload 계산은 `Project < Resource Group < Resource` 순서로 명시적 `WORKING/NON_WORKING`을 override한다. 이 Resource Effective Calendar는 Task row의 `start_date/end_date`를 변경하지 않고 M/D와 일별 allocation 판정에만 사용한다.

Issue #261의 NO_EFFECT 예외도 원래 dayType을 저장한다. 글로벌 Group membership 교체는 하나의 IMMEDIATE transaction 안에서 모든 Project의 결과 Resource Calendar 충돌을 검사하고 실패하면 membership/catalog revision을 rollback한다. Resource 배정 유무나 활성 여부는 불변조건의 적용 범위를 줄이지 않는다.

신규 migration은 N/A다. 기존 `0006_work_calendars.sql`의 `day_type CHECK (day_type IN ('NON_WORKING','WORKING'))`, target 및 날짜 index가 새 계약을 이미 지원하며 column/constraint/index 변경이 없다. 기존 row는 그대로 새 계층 규칙으로 해석한다.

### Migration 0006 호환 원칙

- 기존 Project의 `project_holidays`는 Custom Project rule로 이관하며 국가 공휴일을 자동 추가하지 않는다.
- 신규 Project는 생성 시 2026 KR `FULL_PROJECT` 국가 rule/date를 materialize한다.
- 국가 fixture update는 기존 Project row를 조용히 다시 쓰지 않는다. 사용자가 Preview/저장을 수행할 때만 새 candidate가 저장된다.
- Calendar 교체와 Auto/Summary Task 재계산, Project revision 증가는 하나의 transaction에서 처리한다.

## Issue #184 Logistics Domain 영속 모델 (Migration 0009)

### 5.14 `project_processes`

공정 단계를 정의한다. Project 내 계층 트리(self-parent)와 순서를 가진다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `public_id` | TEXT | N | UUID public 식별자 (UNIQUE) |
| `project_id` | INTEGER | N | Project FK, cascade |
| `code` | TEXT | N | 공정 코드 (Project 내 UNIQUE) |
| `name` | TEXT | N | 공정명 (1~200자) |
| `parent_id` | INTEGER | Y | 상위 공정 PK (동일 프로젝트 composite FK, NO ACTION DEFERRED) |
| `sort_order` | INTEGER | N | 정렬 순서 (기본 0, >= 0) |
| `active` | INTEGER | N | 활성 여부 (0 또는 1, 기본 1) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

### 5.15 `project_equipment`

프로젝트 소유의 독립 설비 원본을 정의한다. 주 관리 공정(`process_id`)은 선택(0..1)이며 미지정은 SQL NULL이다. 실제 WorkArea 소유 공정과 독립이다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `public_id` | TEXT | N | UUID public 식별자 (UNIQUE) |
| `project_id` | INTEGER | N | Project FK, cascade |
| `process_id` | INTEGER | Y | 선택 주 관리 공정 PK (동일 프로젝트 composite FK, NO ACTION DEFERRED); NULL은 미지정 |
| `code` | TEXT | N | 설비 코드 (Project 내 UNIQUE) |
| `name` | TEXT | N | 설비명 (1~200자) |
| `equipment_type` | TEXT | N | `stocker \| agv \| amr \| oht \| conveyor \| other` |
| `management_unit` | TEXT | N | `unit \| fleet` |
| `quantity` | INTEGER | N | 수량 (unit=1 고정, fleet>=1 CHECK) |
| `manufacturer` | TEXT | N | 제조사 (기본 '') |
| `model` | TEXT | N | 모델명 (기본 '') |
| `description` | TEXT | N | 설명 (최대 4000자, 기본 '') |
| `active` | INTEGER | N | 활성 여부 (0 또는 1, 기본 1) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

### 5.16 `project_logistics_systems`

프로젝트 내 물류 소프트웨어 시스템을 정의한다. System Type과 업무 범위는 유지하며 제어/조율 관계는 저장하지 않는다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `public_id` | TEXT | N | UUID public 식별자 (UNIQUE) |
| `project_id` | INTEGER | N | Project FK, cascade |
| `code` | TEXT | N | 시스템 코드 (Project 내 UNIQUE) |
| `name` | TEXT | N | 시스템명 (1~200자) |
| `system_type` | TEXT | N | `scs \| acs \| ocs \| lcs \| mcs \| other` |
| `scope` | TEXT | N | `project \| processes` |
| `vendor` | TEXT | N | 벤더사 (기본 '') |
| `description` | TEXT | N | 설명 (최대 4000자, 기본 '') |
| `active` | INTEGER | N | 활성 여부 (0 또는 1, 기본 1) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

### 5.17 `project_system_processes`

Scope가 `processes`인 시스템과 담당 공정 간의 다대다 매핑 테이블이다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `project_id` | INTEGER | N | Project FK, cascade |
| `system_id` | INTEGER | N | 시스템 PK (동일 프로젝트 composite FK, cascade) |
| `process_id` | INTEGER | N | 공정 PK (동일 프로젝트 composite FK, cascade) |
| `created_at` | TEXT | N | UTC timestamp |

`UNIQUE(project_id, system_id, process_id)`

### 5.18 / 5.19 — 0042에서 폐기

두 관계 테이블의 원래 SQL은 불변0009/0015 Migration 이력이며 현행 schema에는 없다.

### 5.20 `project_equipment_resource_roles`

설비 담당자 역할 배정 테이블이다. 기존 리소스 카탈로그(`resources`)의 리소스를 설비에 배정하며, 역할은 설비 담당(`owner`) 또는 참여(`contributor`)이다. 설비당 주 담당자(`is_primary = 1`)는 최대 1개(`WHERE is_primary = 1` partial unique index)만 허용되며, `owner` 역할에만 주 담당자 지정이 가능하다 (`CHECK(is_primary = 0 OR role = 'owner')`). 리소스 삭제 시 배정 데이터 보존을 위해 `FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE NO ACTION`으로 보호된다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `project_id` | INTEGER | N | Project FK, cascade |
| `equipment_id` | INTEGER | N | 설비 PK (동일 프로젝트 composite FK, cascade) |
| `resource_id` | INTEGER | N | 리소스 PK (`resources.id` FK, NO ACTION) |
| `role` | TEXT | N | `owner \| contributor` |
| `is_primary` | INTEGER | N | 주 담당자 여부 (0 또는 1, 기본 0) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

`UNIQUE(project_id, equipment_id, resource_id, role)`

### 5.21 `project_system_resource_roles`

물류 시스템 PI/개발자 역할 배정 테이블이다. 기존 리소스 카탈로그(`resources`)의 리소스를 시스템에 배정하며, 역할은 책임자(`pi`) 또는 개발자(`developer`)이다. 시스템당 주 책임자(`is_primary = 1`)는 최대 1개(`WHERE is_primary = 1` partial unique index)만 허용되며, `pi` 역할에만 주 책임자 지정이 가능하다 (`CHECK(is_primary = 0 OR role = 'pi')`). 리소스 삭제 시 배정 데이터 보존을 위해 `FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE NO ACTION`으로 보호된다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `project_id` | INTEGER | N | Project FK, cascade |
| `system_id` | INTEGER | N | 시스템 PK (동일 프로젝트 composite FK, cascade) |
| `resource_id` | INTEGER | N | 리소스 PK (`resources.id` FK, NO ACTION) |
| `role` | TEXT | N | `pi \| developer` |
| `is_primary` | INTEGER | N | 주 책임자 여부 (0 또는 1, 기본 0) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

`UNIQUE(project_id, system_id, resource_id, role)`

### 5.22 `task_equipment_links`

Task(Summary, Task, Milestone)와 설비 간의 연결 테이블이다. `scope`는 `'self' | 'subtree'`를 가지며, 기본값은 `'self'`이고 Summary 작업에만 `'subtree'`(하위 작업 포함) 지정이 허용된다. Task 삭제 시 cascade 삭제되며 설비 단독 삭제 시 `NO ACTION DEFERRABLE INITIALLY DEFERRED`로 보호된다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `project_id` | INTEGER | N | Project FK, cascade |
| `task_id` | INTEGER | N | Task PK (동일 프로젝트 composite FK, cascade) |
| `equipment_id` | INTEGER | N | 설비 PK (동일 프로젝트 composite FK, NO ACTION) |
| `scope` | TEXT | N | `self \| subtree` (CHECK) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

`UNIQUE(project_id, task_id, equipment_id)`

### 5.23 `task_system_links`

Task(Summary, Task, Milestone)와 물류 시스템 간의 연결 테이블이다. `scope`는 `'self' | 'subtree'`를 가지며, 기본값은 `'self'`이고 Summary 작업에만 `'subtree'`(하위 작업 포함) 지정이 허용된다. Task 삭제 시 cascade 삭제되며 시스템 단독 삭제 시 `NO ACTION DEFERRABLE INITIALLY DEFERRED`로 보호된다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `project_id` | INTEGER | N | Project FK, cascade |
| `task_id` | INTEGER | N | Task PK (동일 프로젝트 composite FK, cascade) |
| `system_id` | INTEGER | N | 시스템 PK (동일 프로젝트 composite FK, NO ACTION) |
| `scope` | TEXT | N | `self \| subtree` (CHECK) |
| `created_at/updated_at` | TEXT | N | UTC timestamp |

`UNIQUE(project_id, task_id, system_id)`

### 5.24 `project_templates`

프로젝트 템플릿 등록 및 템플릿 기반 새 프로젝트 생성을 위한 전역 템플릿 보관 테이블이다 (Issue #195, `0012_project_templates.sql`). 기존 프로젝트에서 태스크(상대 근무일 offsetDays 기준), 링크, 리소스 배정, 물류 마스터(공정, 설비, 시스템, 역할, 링크) 스냅샷과 optional 명시 Milestone 소속 external references를 `content_json`에 비정규화 보관한다. 원본 프로젝트가 삭제되어도 템플릿은 보존되며(`source_project_id ON DELETE SET NULL`), 템플릿이 삭제되어도 이미 생성된 프로젝트는 영향받지 않는다.

| Column | Type | Null | 의미 |
|---|---|---:|---|
| `id` | INTEGER | N | PK |
| `public_id` | TEXT | N | 템플릿 Public UUID canonical lowercase (UNIQUE) |
| `name` | TEXT | N | 템플릿 명칭 (1~200자) |
| `description` | TEXT | N | 템플릿 설명 (최대 4000자, 기본 `''`) |
| `source_project_id` | INTEGER | Y | 원본 프로젝트 FK (`projects.id` ON DELETE SET NULL) |
| `source_project_name` | TEXT | Y | 원본 프로젝트 명칭 (원본 삭제 후에도 표시용 보존) |
| `active` | INTEGER | N | 활성 상태 (0 또는 1, 기본 1) |
| `task_count` | INTEGER | N | 작업 수 (Milestone 제외 일반/요약 작업 수, 기본 0) |
| `milestone_count` | INTEGER | N | Milestone 수 (기본 0) |
| `content_json` | TEXT | N | 템플릿 전체 스냅샷 JSON (태스크, 링크, 배정, 물류 마스터/연결) |
| `created_at` | TEXT | N | UTC timestamp |
| `updated_at` | TEXT | N | UTC timestamp |

인덱스:
- `project_templates_active_idx ON project_templates(active)`
- `project_templates_created_at_idx ON project_templates(created_at)`

## Issue #280 — Logistics Type Catalog

Migration `0015_logistics_type_catalog.sql`은 다음 글로벌 테이블을 추가한다.

- `logistics_type_catalog_state`: optimistic-concurrency revision
- `logistics_equipment_types`: `code` PK, display `name`, `active`, `sort_order`
- `logistics_system_types`: `code` PK, display `name`, `active`, `sort_order`
- `logistics_catalog_admin_credentials`: scrypt credential 1건
- `logistics_catalog_admin_sessions`: 전용 관리자 세션

`project_equipment.equipment_type`과 `project_logistics_systems.system_type`은 기존 fixed enum CHECK 대신 각 catalog `code`를 FK로 참조한다. Migration은 기존 관계/역할/task link를 임시 staging 후 원래 id와 type code로 복구하며 `foreign_key_check`를 통과해야 한다.

## Issue #288 Resource developer grade

Migration `0016_resource_developer_grade.sql`은 `resources.developer_grade TEXT NULL`을 추가한다.

허용값은 `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `EXPERT` 또는 `NULL`뿐이며 DB `CHECK`로 방어한다. 기존 Resource는 migration 후 `NULL`을 유지하고, 기존 `project_system_resource_roles.role = 'developer'` row는 변경하지 않는다. 역할 제거도 이 전역 속성을 자동 수정하지 않는다.


## Issue #289 — Project master catalog

Migration `0017_project_master_catalog.sql`은 `project_master_items`와 catalog revision, 전용 관리자 credential/session을 추가하고 `projects.business_unit_id/product_id/site_entity_id`를 nullable FK로 확장한다. 기존 Project는 migration 후 세 참조가 모두 NULL이며 임의 backfill을 하지 않는다.

`project_master_items`는 `BUSINESS_UNIT | PRODUCT | SITE_ENTITY` category, stable public ID/code, 표시명, active, sort_order를 가진다. `UNIQUE(category, code)`와 category별 참조 trigger로 잘못된 category 연결을 차단한다. Project FK는 `ON DELETE RESTRICT`이며 Project 삭제가 global master row를 삭제하지 않는다. `0016_resource_developer_grade.sql` 이후 순차 적용한다.

## Issue #345: 미산정 Summary와 migration 0018

`0018_empty_summary_schedule.sql`은 tasks를 재생성하고 모든 ID·외부 ID·parent/order·description/URL·Baseline·timestamp를 그대로 복사한다. 기존 migration checksum은 변경하지 않는다. leaf의 날짜/기간/진척 필수 규칙 및 Task/Milestone 기간 CHECK를 유지한다. Summary는 `auto/requested_start=NULL`이고 일정 4필드가 모두 NULL이거나 모두 유효한 값이어야 한다. 부분 NULL 조합은 DB CHECK로 거부한다.

미산정 Summary는 직접 자식이 0개이거나 자손이 빈 Summary들뿐인 경우다. 서버가 전체 계층에서 재계산하여 `start_date/end_date/duration/progress=NULL`을 저장하며 ID·type·직접 할당·물류 연결은 유지한다. 첫 실제 Leaf가 추가되면 집계값을 저장한다. 날짜가 있는 Milestone은 일정 있는 Leaf이며 기간 0을 미산정 판별에 쓰지 않는다.

참조되는 tasks table의 DROP이 Link/Assignment/물류 연결을 cascade 삭제하지 않게 migration runner가 해당 pending migration의 선언을 확인하고 **BEGIN 밖에서** FK enforcement를 잠시 끈다. 같은 IMMEDIATE transaction 안에서 재생성·ledger 기록·`foreign_key_check`를 완료한 뒤 commit하며 모든 실패를 rollback한다. finally에서 원래 FK 설정을 복원한다. 활성 transaction 안에서 이 재생성을 중첩 실행하지 않는다. 기존 table을 먼저 rename하는 방식은 사용하지 않는다.

실제 파일 SQLite 업그레이드/reopen과 SQL 실패·FK 위반 주입 rollback, ID/Link/Assignment/Baseline 보존은 `tests/server/db/database.test.ts`가 검증한다. 새 서버 시작 시 기본 FK ON 정책은 유지한다.


## Issue #303 — Task status migration 0019

`0019_task_status.sql`은 `tasks.status TEXT NOT NULL DEFAULT 'not_started'`를 추가하고 허용값을 `not_started | in_progress | completed`로 제한한다. 기존 row는 progress 기준으로 `100 → completed`, `0 < progress < 100 → in_progress`, `0 또는 Summary 미산정 값 → not_started`로 backfill한다.

Repository write는 status/progress 일관성을 검증한다. Summary schedule 갱신은 derived progress에서 status를 함께 갱신하며, subtree Copy는 원본의 명시적 status를 보존한다. Migration ledger는 0018 이후 0019를 순차 적용하고 실제 파일 reopen 및 invalid status CHECK를 회귀 테스트한다.

## Issue #412 — Resource global roles migration 0020

`0020_resource_roles.sql`은 Resource의 전역 역량 역할을 별도 M:N으로 저장하는 `resource_roles`를 추가한다. 기존 `resources.developer_grade`, `resource_group_members`, Project별 `project_equipment_resource_roles` / `project_system_resource_roles`는 변경하지 않는다.

`resource_roles`의 PK는 `(resource_id, role)`이며 role은 `PI | DEVELOPER | EQUIPMENT_OWNER`만 허용한다. Resource 삭제 시에만 role row를 cascade 삭제하고 역할 편집 자체는 다른 연결 정보를 수정하지 않는다. 기존 Resource에는 migration backfill을 하지 않아 역할 0개로 시작한다. `resource_roles_role_resource_idx(role, resource_id)`는 후속 역할 기반 검색/할당 필터가 role→resource 방향으로 조회할 수 있게 한다.

상세 결정과 검증 범위는 [ISSUE_412_RESOURCE_ROLES.md](ISSUE_412_RESOURCE_ROLES.md)를 따른다.

## Issue #485 — Task assignment 역할 비권위화 migration 0023

`0021_task_assignment_roles.sql`이 추가했던 nullable `task_assignments.assignment_role`은 기존 DB/백업 호환을 위해 컬럼 자체는 유지하지만 #485부터 non-authoritative다.

`0023_deprecate_task_assignment_roles.sql`은 기존 값을 모두 `NULL`로 정규화하고 `task_assignments_resource_role_idx`, assignment role INSERT/UPDATE guard, `resource_roles_assignment_delete_guard`를 제거한다. 신규 repository 저장도 항상 null을 기록한다.

역할의 Source of Truth는 `resource_roles(resource_id, role)`뿐이다. Global Role 변경은 Task assignment 참조 때문에 차단하지 않으며 `(project_id, task_id, resource_id)` unique invariant와 allocation index/Calendar 계약은 유지한다. Project Copy/Template은 Task별 역할을 복제하지 않는다.

## Issue #615 — 공통 공정 catalog와 명시 프로젝트 매핑

`0025_process_catalog.sql`은 0024 다음 additive migration이다. 기존 공정/Task/설비를 다시 쓰거나 이름·parent로 매핑을 추론하지 않는다. UUID public ID와 내부 INTEGER PK를 구분한다.

| 테이블 | 핵심 제약 |
| --- | --- |
| `process_catalog_state` | singleton(id=1), 독립 revision≥1 |
| `process_types` | public_id/code UNIQUE, name/active/sort_order |
| `product_standard_processes` | PRODUCT master FK + type FK, UNIQUE(product_id,code), UNIQUE(id,product_id,process_type_id), PRODUCT category insert/update trigger |
| `site_product_processes` | #538 business_unit_product_sites의 정확 triple FK, optional standard_process_id와 product/type 복합 FK, UNIQUE(triple,code), UNIQUE(triple,standard_process_id), UNIQUE(id,triple) |
| `work_areas` | occurrence 필수, UNIQUE(occurrence_id,code), UNIQUE(occurrence_id,id), occurrence reparent 금지 trigger |
| `project_process_occurrence_mappings` | PRIMARY KEY(project_id,project_process_id), local process 복합 FK, occurrence+triple 복합 FK, optional WorkArea+occurrence 복합 FK |

Project mapping insert/update와 Project triple 변경 trigger가 정확한 Project 선택 일치를 방어한다. 프로젝트 삭제는 local 매핑을 CASCADE하되 공통 master는 유지한다. occurrence/standard/type/WorkArea 참조는 RESTRICT와 Service 사용량 검사로 보호한다. 조회용 occurrence type/standard, mapping occurrence/WorkArea index와 triple/owner unique index를 둔다.

Service가 `IMMEDIATE` transaction에서 admin/edit session·expected revision·활성 상태·유효 triple·사용량을 다시 검사한다. 표준은 product ID만으로 공유하고 occurrence는 BU/product/site별로 독립이다. WorkArea는 0..N이며 NULL은 구역 미선택, 매핑 행 부재는 legacy/unmapped다. 표준 변경은 Project 공정 생성·삭제·자동 재매핑을 하지 않는다. 해당 F1 구현 당시에는 F2 테이블이 없었다. **F2에서는 migration0026으로 Target/typed member를 도입했고, F3 후보 #617에서 아래 migration0027로 WBS–Target binding을 추가한다.**

기존 migration checksum을 수정하지 않는다. fresh/0024 upgrade·foreign_key_check·restart는 관련 SQLite 테스트로 검증한다. 운영 적용/backup restore는 별도 NOT TESTED. 0025 적용 DB를 구버전 앱으로 단순 downgrade하지 않으며 사전 backup+대응 구버전 앱 복원 또는 forward migration을 사용한다.

## 0026 — Logistics Target typed membership (#616)

`db/migrations/0026_logistics_targets.sql` adds `logistics_targets` and `logistics_target_members`. Targets carry stable public UUID, project-local unique code, process/project_common scope, optional mapped occurrence-bound WorkArea, active/description. Typed members reference original `project_equipment` or `project_logistics_systems` through composite project FKs, with exactly-one checks and kind-specific unique indexes; member public IDs are fresh on re-add. Many Targets can reference the same original System or Equipment (including one MCS shared across Targets). Trigger guards stop equipment process changes and common System scope changes that would break Target invariants. An individual Target cannot persist empty members; deleting a Target removes membership references, not original equipment/system instances. Current same-project process mapping is mandatory for process scope. Scope mismatch, wrong WorkArea, duplicate pair and cross-project references fail rather than silently remap. Schema runs through the existing checksum migration ledger. Migration CLI의 신규 생성·재실행/26건 ledger 테스트는 Main #2710.1/Release #167.1에서 PASS; 기존 0025→0026 파일 SQLite의 실제 Target 저장·종료·재시작·FK 검증은 #672 전용 회귀를 추가했으며 새 PR CI 이전 NOT TESTED. 운영환경 backup/restore는 여전히 NOT TESTED.

## #616 Target nonempty COMMIT FK

Migration 0026은 `logistics_targets.anchor_member_id` required 필드와 `(project_id,id,anchor_member_id)` → `logistics_target_members(project_id,target_id,id)` `DEFERRABLE INITIALLY DEFERRED` composite FK로 빈 구성 commit을 막는다. 기존 last-member DELETE 트리거는 제거하고 서비스가 Target 생성·복사·Template 복원·멤버 교체 후 살아 있는 member를 anchor로 설정한다. 단일 transaction 내부의 old member 삭제→공정 전환→new member 생성은 허용하지만 마지막 member만 지운 COMMIT은 FK 실패한다. migration0026은 #616 원본 PR #631로 병합됐으며 v0.108.0 릴리스 코드에서 checksum ledger로 관리한다. 과거 0026 파일을 다시 작성하거나 checksum을 변경하지 않는다.

## Issue #617 — migration 0027 Task Target bindings

`db/migrations/0027_task_target_bindings.sql`은 0026 다음 additive migration이며 기존 checksum/Target/member/legacy 직접 링크 row를 변경하거나 backfill하지 않는다.

| 테이블 | 저장·제약 |
| --- | --- |
| `task_target_bindings` | public UUID UNIQUE, project/task/Target FK, `UNIQUE(project_id,task_id,target_id)`, scope self/subtree, selection whole/subset. Task 삭제 CASCADE, Target 참조는 deferred NO ACTION |
| `task_target_binding_members` | subset만 저장. `UNIQUE(binding_id,member_id)`, `(project_id,binding_id,target_id)` 및 `(project_id,target_id,member_id)` 복합FK로 같은 Project/Target 소유를 결속. member 참조는 deferred NO ACTION, binding 삭제 CASCADE |

subset binding의 required anchor는 자신의 subset row로 `DEFERRABLE INITIALLY DEFERRED` 복합FK를 가진다. 빈 subset commit은 실패하고 whole은 anchor NULL 및 subset row0이어야 한다. insert 및 selection 변경 trigger는 whole에 member가 남지 못하게 하고 binding의 public/project/task/Target identity와 member row update는 immutable이다. 교체는 transaction 내 삭제/재삽입으로 수행한다. deferred Target/member FK는 전체 Project cascade를 허용하되 단독 사용 중 삭제는 Service 및 commit FK로 거부한다.

subtree insert/update 및 Task type-change trigger는 Summary-only를 강제한다. coverage는 NULL 또는 양의 INTEGER이며 trigger가 같은 Target의 Equipment에만 현재 quantity 이하 값을 허용한다. System의 nonnull coverage와 shared Equipment quantity를 live coverage보다 작게 축소하는 변경은 DB에서도 거부한다. Service는 전체 binding/subset/활성/영향 및 Project revision을 IMMEDIATE transaction에서 다시 검증한다. 조회는 row/revision을 바꾸지 않는다. Project 삭제는 local graph만 삭제하고 글로벌 공정/Resource를 보존한다.

새 DB·0026 upgrade·FK 위반·실패 rollback·persisted restart는 #617 전용 SQLite 검증 대상이다. 로컬 실행 및 PR CI 증거는 [Work Packet](exec-plans/active/ISSUE_617.md)에서 구분하며 운영 DB migration/backup-restore 성공은 별도 NOT TESTED다.


## Migration 0032 — Project Issue ledger (#838–#840)

project_issues: id PK, public_id UUID unique, project_id -> projects ON DELETE CASCADE, title, description, reporter_name + nullable reporter_resource_public_id -> resources(public_id) ON DELETE SET NULL, assignee_name + nullable assignee_resource_public_id -> resources(public_id) ON DELETE SET NULL, occurred_on(YYYY-MM-DD), completed 0/1, completed_on(nullable), related_task_public_id -> tasks(public_id) ON DELETE SET NULL, related_task_text, created_at/updated_at.

- STRICT, CHECK 제목/내용/사용자 텍스트 최대치 및 (미완료↔완료일 NULL / 완료↔완료일 NOT NULL).
- 프로젝트별 안정 정렬 인덱스 (project_id,created_at DESC,id DESC)와 (project_id,completed,id DESC); Task/Resource 원본 삭제 시 FK는 NULL이지만 당시 표시 텍스트는 남아 기록 보존.
- 서버는 Task public ID가 같은 프로젝트에 속하는지 mutation transaction에서 검증한다. issue CRUD는 기존 projects.revision CAS로 일관성을 유지한다. 프로젝트 복제/JSON 내보내기에 Issue를 자동 포함시키지 않으며 별도 호환 이슈가 필요하다.

## Migration 0033 — Issue별 인증·논리 삭제 (#846, additive)

`db/migrations/0032_project_issues.sql` 원본은 체크섬/운영 migration ledger 보존을 위해 수정하지 않는다. `0033_project_issue_credentials_soft_delete.sql`은 기존 행을 하나도 삭제하지 않고 새 컬럼·인덱스·audit table/트리거만 추가한다.

| 컬럼/테이블 | 의미·제약 |
|---|---|
| `project_issues.credential_state` | `UNSET`(migration 이전 legacy의 DEFAULT) / `ACTIVE`(개별 비밀번호 설정 완료) |
| `password_kdf/salt/hash`, `scrypt_n/r/p/key_length` | nullable; ACTIVE는 scrypt/16-byte salt/32-byte hash/(32768,8,3,32)만 유효, UNSET는 전부 NULL |
| `credential_version` | UNSET는 0, 신규 생성은 1, reset 때 +1; KDF 이후 txn credential 재검증 |
| `lifecycle_state`, `deleted_at` | `ACTIVE` + NULL / `DELETED` + ISO 시각. 삭제 시 원래 Issue payload/created_at/수정시각(`updated_at`) 모두 보존 |
| `project_issue_credential_audit` | project FK CASCADE, issue FK CASCADE, action INITIALIZE/RESET, edit_session_id, request_id, created_at. 비밀번호·hash/salt는 기록하지 않음 |

- 기존 Issue는 migration 후 `credential_state=UNSET, credential_version=0, lifecycle_state=ACTIVE, deleted_at=NULL`로 남고 **암묵적 비밀번호 부여 금지**. Project 세션+프로젝트 비밀번호 재인증 후 명시적으로 최초 설정/재설정한다.
- `project_issues_visible_idx(project_id,lifecycle_state,created_at DESC,id DESC)`와 `project_issues_visible_status_idx(project_id,lifecycle_state,completed,id DESC)`, `project_issue_credential_audit_issue_idx(issue_id,created_at DESC)` 신규.
- INSERT/UPDATE credential/lifecycle 조합 trigger가 NULL verifier가 ACTIVE로 오염되거나 DELETED 시각 미기록을 차단한다. 기존 `completed↔completed_on` CHECK와 Task/Resource ON DELETE SET NULL 및 표시 이름 스냅샷은 불변.
- SELECT 요약 COUNT/SUM, 상태/문자열/페이지 쿼리에 모두 `lifecycle_state='ACTIVE'` 조건; 삭제된 Issue는 일반 API 조회/수정 불가.
- Issue 논리 삭제는 `UPDATE project_issues`이고, `DELETE FROM project_issues` 사용 금지. **Project 자체 삭제**는 기존 FK `ON DELETE CASCADE`로 처리되므로 `project_issues` 및 인증 감사 레코드도 프로젝트 삭제 복구/백업 정책에 종속된다.
- schema_migrations 신규 version 33; 기존 32 checksum은 불변. backup/export/restore 시 credentials BLOB, tombstone 상태 및 audit table 포함하는 원본 SQLite byte backup/restore가 필요하다. 운영 Migration/Rollback 검증은 별도 수행하고 새 PR CI 성공만으로 운영 증명을 대체하지 않는다.

참조: [Issue #846 Work Packet](exec-plans/active/ISSUE_846.md), [API](API.md), [Security](SECURITY.md).

## Migration 0034 — Project Issue 업무 상태 3단계 (#849, additive)

`0034_project_issue_business_status.sql`은 기존 0032/0033 체크섬을 변경하지 않고 `project_issues.issue_status TEXT NOT NULL DEFAULT 'registered'` 및 `CHECK (registered|in_progress|completed)`, 상태별 조회 index, INSERT/UPDATE 검증 trigger를 추가한다. 데이터 이관은 `completed=1 → completed`, `completed=0 → registered`; 업무 진행 여부는 이전 DB에 없으므로 임의로 진행 중으로 추정하지 않는다. DELETED row에도 동일하게 backfill하되 deleted_at, credential_state/hash/salt/audit·작성/수정 시각·Issue/Task/Resource 연결은 유지한다.

신규/수정 SQL은 `issue_status`와 레거시 `completed`, `completed_on`을 같은 transaction에서 기록한다. `status=completed ↔ completed=1 ↔ completed_on IS NOT NULL`를 trigger와 기존 CHECK로 강제하고 등록/진행 중은 completed=0/완료일 NULL이다. 서버 조회는 `lifecycle_state='ACTIVE'`만 모집단으로 삼고 전체/상태별 COUNT와 검색·page count/rows를 단일 deferred SQLite read transaction에서 계산한다. `open` 필터는 registered+in_progress; API status 생략은 기존 all로 남긴다. 원본 파일 reopen, 0033 checksum·DB payload 무손실 비교, FK, 중복 migration 실행 및 guard 음성 케이스는 #849 테스트에 추가한다. 운영 Migration과 rollback/복구는 배포 승인을 받은 뒤 별도 검증한다.

## Issue #342 — 국가 원본 Catalog (migration 0035)

`0035_country_calendar_catalog.sql`은 0034 이후 아래 세 테이블을 추가한다. 기존 Project/Task/Calendar/Link/Assignment/credential/session row를 재작성하지 않는다.

- `country_calendar_catalog_state`: singleton id 1, revision >= 1, updated_at, 32-byte `preview_secret` BLOB. migration이 randomblob(32)로 생성하고 Preview는 이를 읽기만 한다. secret은 HTTP/로그에 노출하지 않는다.
- `country_calendar_datasets`: internal id, country_code enum 7개, year 2026..2037, status OFFICIAL/UNAVAILABLE/SUPERSEDED, nullable source_version/source_url, created_at/updated_at. UNIQUE(country_code,year), OFFICIAL source 필수 CHECK.
- `country_calendar_dates`: dataset_id FK CASCADE, ISO date, name, day_type WORKING/NON_WORKING, source_key, created_at/updated_at. PK(dataset_id,date), enum/길이 CHECK. 실제 날짜와 연도/중복/공식 최소 1건은 service가 다시 검증한다.

84 managed slots는 7국가 × 12연도의 projection이다. DB는 override만 저장하며 row 부재는 해당 연도의 immutable built-in 또는 UNAVAILABLE empty slot로 해석한다. UNAVAILABLE/SUPERSEDED override를 삭제하지 않고 유지하여 built-in을 마스킹한다.

모든 actual import/CRUD/metadata 변경은 IMMEDIATE transaction에서 관리자 session/strict finite expiry/국가 catalog revision을 확인하고 단일 revision + 1과 저장을 원자 처리한다. no-op은 DB row/updatedAt/revision 변경 0이고 Preview도 DB write 0이다. 실패 중간 insert/revision mismatch는 전체 rollback한다. 국가 catalog revision은 Project와 다른 global catalog revision에서 분리된다.

Project가 계산하는 authority는 기존 `work_calendar_rules/work_calendar_dates`다. 국가 catalog 변경은 이 저장소에 쓰지 않는다. 명시적 Calendar 저장에서만 최신 OFFICIAL 원본을 복제하고 날짜별 sourceVersion을 보존한다. Copy/Template/Task 변경은 현재 materialized snapshot을 사용한다.

신규 Project의 seed availability는 같은 UTC year 현재 OFFICIAL KR → 국가 rule 없이 기본 주간 규칙이다. 과거 연도 fallback/미래 추정은 없다. 명시적 국가 적용은 미확보 시 422로 실패한다. migration/file reopen 및 mid-insert·revision failure rollback은 국가 catalog integration/service test에서 검증한다.


## Issue #917 — 설비 주 관리 공정 선택화 (migration 0039)

`project_equipment.process_id`만 NULL 허용으로 확장한다. 기존 0009/0015 등 checksum은 변경하지 않으며 모든 기존 비NULL 공정 값·정수 PK/public UUID·수량/역할/활성·timestamps·UNIQUE/FK·index/trigger를 보존한다. 부모 table rebuild는 기존 migration runner의 referenced-table-rebuild 경계를 사용하고 전체 transaction 내 복원·`foreign_key_check` 후 성공한다. 실패 시 ledger/DDL/관계 전체가 rollback되어야 한다.

자식 설비-System/Resource/Task/WorkArea/legacy Target/번역은 동일 원본을 참조한다. 미지정은 공정 FK를 만들지 않으며 실제 비NULL은 같은 프로젝트 공정 FK로 보호한다. legacy Target member가 남은 주 관리 공정 변경·해제는 null-safe DB guard와 service409로 차단한다. 공정 변경으로 WorkArea/Task/Owner/수량을 자동 재귀속하지 않는다. forward-only migration이므로 운영 복구에는 호환 DB snapshot과 digest 쌍이 필요하며 이미지 교체만으로 schema가 복원되지 않는다. 합성 upgrade/실패 rollback/restart/격리 복원 결과는 [Work Packet](exec-plans/active/ISSUE_917.md)과 [원장](ISSUE_917_FAILURE_ANALYSIS.md)에 구분한다.

## Issue #921 — forward-only 0040

0040_project_issue_equipment.sql은 project_issues.equipment_scope NOT NULL DEFAULT none CHECK를 추가한다. 기존 Issue/credential/description/status/Task/audit/soft-delete와001~0039 checksum은 변경하지 않는다. project_issue_equipment(project_id,issue_public_id,equipment_public_id) 및 project_issue_equipment_types(project_id,issue_public_id,equipment_type_code)는 복합 PK/Project-Issue FK·인덱스를 가진 선택 규칙 원장이다. 유형/all의 해석 결과를 row로 확장하지 않는다. 개별 설비는 Project+UUID FK(NO ACTION DEFERRABLE), 유형code는 immutable Catalog FK(RESTRICT)로 이력을 보호한다. soft-deleted Issue도 참조 보호를 유지하며 Project 전체 삭제는 Issue 관계 cascade 후 완료된다. scope별 관계 모순은 trigger와 단일 service validator가 차단하며 selected 비어있음은 service transaction에서 거부한다. 설비 hard-delete는 EQUIPMENT_IN_USE409, 비활성화는 허용한다. 코드 rollback은 downmigration이 아니며 이전 image에는 호환39백업을 복원해야 한다. [실제 검증](ISSUE_921_FAILURE_ANALYSIS.md).

## Issue #892 — additive migration 0041

`0041_ui_translation_overrides.sql`은 고정 UI 번역 전용 STRICT 테이블4개를 추가한다. 0001~0040 원본/checksum과0036 owner별 표시명 번역 테이블은 유지한다.

- `i18n_catalog_state`는 singleton id1, revision/published_revision>=1와 updated_at을 저장한다. draft 변경은 revision만 증가시키고 게시 변경은 두 revision을 증가시킨다.
- `i18n_overrides`는 namespace·stable key ID·ko/en/vi 복합 PK를 사용한다. source_signature는 현재 초안의 소스 signature다. draft_present는 null로 표현한 명시적 static 복귀와 초안 부재를 구별한다. draft_value/published_value는 string 또는 plural object의 JSON 문자열이고 published_signature를 별도로 보존한다. updated_by는 session ID에서 파생한 hash surrogate이며 raw cookie/token은 저장하지 않는다.
- `i18n_published_history`는 published revision별 전체 유효 게시 snapshot JSON, action·actor·created_at을 보존한다. revision1의 빈 snapshot은 초기 static 상태다. restore는 새 published revision을 생성하고 기존 history를 보존한다.
- `i18n_audit`는 locale별 SAVE_DRAFT/VALIDATE/PUBLISH/RETRACT/RESTORE의 before/after JSON·catalog/published revision·시각·actor를 누적한다. revision/id index는 조회를 지원한다.

각 변경은 IMMEDIATE transaction 안에서 Project Master session·catalog CAS·manifest signature·문구 검증을 다시 확인한다. publish의 실제 saved draft와 요청 값이 다르면409, stale CAS는412로 전체 rollback한다. withdraw/restore는 저장된 다른 draft를 보존한다. 공개 runtime는 저장된 published_value도 매번 현재 signature/locale/검증 계약에 대조하고 부적합 항목은 static fallback한다. DB schema CHECK는 ko/en/vi·길이·JSON history 형식을 제한하며 문구와 manifest의 권위 있는 검증은 service에서 수행한다.

합성 v40→v41 upgrade, 원본 checksum 보존, migration 실패 DDL/ledger rollback, 실제 SQLite online backup·격리 reopen·restart·integrity/FK 검사는 `tests/server/i18n/i18n-overrides.test.ts`에 있다. migration은 forward-only이며 운영 복원은 호환 DB snapshot과 release digest 쌍을 사용한다. 로컬 합성 복원 결과를 운영 복원 결과로 확장하지 않는다.

## Issue #931 migration 0043

`work_area_equipment_types(project_id, process_id, work_area_id, equipment_type)`는 실제 구역의 복합 owner FK 및 글로벌 설비 유형 FK를 사용한다. PK는 프로젝트·구역·유형이다. 기존 직접 연결을 DISTINCT로 backfill하며 신규 구역 링크와 유형 변경은 같은 트랜잭션에서 필요한 배치를 만든다. 사용 중인 유형 배치 제거는 거부한다. 기존 migration checksum은 보존한다.


## Issue #933 migration 0044

`0044_retire_shared_process_catalog.sql`은 forward-only다. 공용 공정 유형/제품 표준/현장 공정/구역, 번역, 매핑·Task/설비의 공용 링크, occurrence 기반 Target, 저장 Template의 공용 참조와 소유를 확인할 수 없는 구역을 먼저 검사한다. 레거시 원본이 하나라도 남으면 SQLite 트랜잭션과 migration ledger가 함께 rollback된다. 0001–0043의 SQL·checksum과 직접 WorkArea·설비·Task 원본, Project Master 분류는 보존한다.

`logistics_targets`를 재구축하고 동일 PK/공개 ID/anchor를 저장한다. 보존된 project-common 원본 및 member/binding은 동일한 행을 참조한다. process scope의 내부 Target과 선택 WorkArea는 프로젝트·공정·구역 복합 FK를 사용한다. 잘못된 구역·빈 Target·다른 프로젝트의 member 및 수량 보호는 기존 trigger 또는 FK에서 거부된다. 예전 공용 revision 값은 `project_work_area_context_state`로 이동한다. 운영 적용과 이전 앱 복원 조건은 [DEPLOYMENT](DEPLOYMENT.md)를 따른다.
