## 현행 검증 권한과 과거 실행 이력

아래 인증·권한·API·데이터 보안 경계는 현행 제품 계약이다. 실행·게시 검증은 [LOCAL_PREPR](LOCAL_PREPR.md)·[TEST_PLAN](TEST_PLAN.md)과 [로컬 공급망 계약](#로컬-게시와-image-supply-chain)을 따른다. Owner 2026-11-10 정책으로 모든 위험도에서 PR·원격 CI·Trusted QA·자동 Finalizer를 사용하지 않는다.

개별 Issue·PR·Run·SHA에 결속된 기존 CI/Required/Trusted/MERGE_READY 문구는 당시 검증 절차와 판정의 보존 이력이다. 해당 원본의 PASS/FAIL/NOT TESTED와 승인 범위를 유지하며 신규 source의 실행 요구나 성공 근거로 사용하지 않는다. 그 기록이 보호하는 보안·회귀 테스트 경계는 새 source에서 현재 로컬 Gate로 검증한다. 이 구분은 아래 인증·데이터 계약을 과거화하거나 테스트를 면제하지 않는다.

## Issue #881 — Project workspace 표시/권한 경계 (2026-11-07)

설정의 조회는 #479 Project read gate, 변경은 유효한 해당 Project edit session + exact Origin + strong If-Match + revision transaction 내 auth 재검증을 요구한다. 타 Project·조회 세션만 있음·만료·위조 owner_name·전역 관리자 credential·Issue 비밀번호로는 저장할 수 없다. 탭 숨김/URL fallback은 사용자 화면 탐색일 뿐 API ACL을 변경하지 않는다. Owner-only 인증은 #882 별도 과제이며 이번 버전의 보안 보장은 '프로젝트 편집 세션'이다.

---

## Issue #880 — 일정 View source와 canonical 편집

`GET /api/projects/{publicId}/schedule-view-source`는 기존 Project read gate를 적용하고 service의 동일 SQLite 읽기 snapshot에서 public/private·same-project session 권한을 다시 확인한다. Project에 배정된 개인 및 직접 배정/그 개인 소속 Group만 반환하며 관계 없는 전역 개인 정보/관리자 catalog 권한을 노출하지 않는다. 모든 설비와 유효 관계는 같은 Project에 한정한다. 응답은 private/no-store/nosniff이고 조회는 Project revision·원본 Task/Assignment/설비·session을 쓰지 않는다.

조회 전용 UI는 권한 근거가 아니다. 비-WBS adapter는 native mutation API를 가지지 않고 hidden WBS의 keyboard/context/native writer 진입도 차단한다. 실제 작업 정보 열기만 canonical Task ID로 기존 Editor에 전달하며 server session/Origin/strong If-Match/Project 격리는 유지한다. stale/실패 자료로 잘못된 원본을 열거나 권한 만료를 편집 허용으로 처리하지 않는다. API/SQLite/HTTP와 실제 브라우저 결과는 [#880 실행 계획](exec-plans/active/ISSUE_880.md) 및 [원장](ISSUE_880_FAILURE_ANALYSIS.md)에서 구분한다.

## Issue #866 Phase B — 원본 owner별 번역 쓰기 경계 (2026-11-05)

- translations는 기존 CRUD DTO의 선택 필드이고 별도 공개 writer 없음. Global master/logistics type/process/resource group 쓰기에는 해당 글로벌 관리자 인증, project logistics/workarea에는 해당 Project edit session을 재사용하며 기존 Origin/CSRF, If-Match/Revision CAS, project isolation, password/session/KDF와 감사 계약을 변경하지 않는다.
- 한 owner×locale 한 행, 고정 테이블 allowlist 및 FK CASCADE. 번역 입력은 NFC+trim, 비어 있으면 해제, 미지원 locale·제어문자·유효하지 않은 surrogate·200 codepoint 초과 거부한다. 프런트는 text만 렌더하며 HTML 삽입 안 함.
- Project Copy/Template은 source owner identity를 새 owner로 재매핑하여 누출 방지하고 Export에서 표현 불가능한 번역은 명시 거부(409). 보안·경합 검증의 새 PR HEAD는 CI 전 NOT TESTED이며 실제 세션 만료/권한 회수/DB backup-restore가 추가로 필요하다. [Phase B](I18N_PHASE_B.md).

## Issue #865 — 사내 LLM outbound 및 secret 격리 (2026-11-04)

LLM은 기본 OFF의 Node.js server-only 모듈이며 등록된 provider/model만 명시적으로 호출한다. API key 전체 JSON은 runtime secret으로 취급하며 `NEXT_PUBLIC_*`, 이미지 layer/build arg, URL, 사용자 응답/로그/telemetry·CI artifact에 노출하지 않는다. 로컬/사설망 endpoint만 허용하도록 DNS 결과·연결 주소를 검증하고 외부 IP/메타데이터/link-local/redirect를 차단한다. HTTPS를 기본으로 사용하고 사내 HTTP 및 무인증 접속은 각각 별도 opt-in 정책을 적용한다. Prompt/응답 원문과 upstream 예외 메시지는 출력하지 않고 고정 오류 코드로 처리한다. Project 데이터 자동 수집/전송 및 신규 공개 LLM route 없음. 실제 운영망 DNS·CA·인증서 승인은 운영자 검증이 필요하다. [설정 문서](LLM_CONFIGURATION.md).

## Issue #479 PR #794 F-001 — 외부 Private read와 내부 신뢰 Snapshot 구분 (2026-10-24)

[Codex P1 review #1](https://github.com/planner77/masterGantt/pull/794#discussion_r4366096194)의 percent-encoding 우회를 막기 위해 `URL.pathname`의 raw segment를 Next route parameter와 동일한 단일 `decodeURIComponent` 후 canonical UUIDv4로 검사한다. 잘못된 percent sequence, encoded slash/double-encoded/noncanonical ID는 데이터를 조회하지 않고404 거부한다. 정상 encoded UUID는 동일한 Project session으로 authorization한다.

[Codex P1 review #2](https://github.com/planner77/masterGantt/pull/794#discussion_r4366096195)에 따라 외부 `handleReadProject`와 SSR은 **반드시** `projectReadAccess` + `getAuthorizedReadonlySnapshot`를 호출한다. 기존 `getReadonlySnapshot`은 **HTTP에 직접 노출하면 안 되는 trusted internal aggregate reader**로 유지한다. JSON/Excel/SVG Export·Import·완료된 Mutation 응답은 중앙 `withApiRequestLogging` gateway가 권한을 검사한 뒤 내부 reader를 사용할 수 있다. UI/DTO readonly는 인증이 아니다. Gate가 없는 새 외부 endpoint에서 trusted reader를 직접 연결하면 P1 보안 회귀다. 세 Required Check/Trusted QA/Owner 보호는 불변. [원본 CI 실패와 테스트 미실행](ISSUE_479_FAILURE_ANALYSIS.md).

## Issue #479 — visibility-aware Project read gate

Project list `GET /api/projects` stays discoverable and shows `visibility`. `/api/projects/{publicId}` and all scoped GET/read-only POST/Export routes are guarded by server application middleware: public anonymous readonly, private same-Project current edit-session only. The original cookie parser enforces exact URL/cookie name, malformed-cookie rejection, Project binding, expiry/revocation and auth_version. Existing session-issuance/current/revocation routes keep their own authentication/rate-limit. Unauthenticated private reads return generic `401 PROJECT_LOCKED`, `private,no-store`, `nosniff`; never embed project name, Task, hash/salt, session, internal ID in responses or SSR document title.

The canonical ProjectService has an independent read guard for direct snapshot consumers. Visibility mutation requires edit session, exact Origin and strong If-Match, increments revision once but does not alter password/hash or auth_version. Single last-unlocked-Project cookie and password KDF semantics remain. This is a private detailed read gate, **not** an invisible-list/SSO/RBAC/readonly-password feature. End-to-end wrong/foreign/expired/rotated session and all route bypass tests remain official CI evidence requirements. [Work Packet](exec-plans/active/ISSUE_479.md).

## Issue #792 — 원본 scope patch의 보안·트랜잭션 경계

신규 `/api/projects/{publicId}/tasks/{taskId}/legacy-binding-sources`는 GET optional session read, POST preview/ PATCH apply만 제공한다. 쓰기는 정확 application Origin 검증, Project edit cookie/session token hash+authVersion/expiry, strong If-Match project revision, UUIDv4 Task/source, bounded strict JSON, owner Project FK를 강제하고 **IMMEDIATE transaction 시작 뒤 권한/revision/source snapshot**을 재검증한다. 제시한 fingerprint와 preview token은 그 시점에 읽은 whole/subset/member/coverage/원본 graph·영향에 묶인다. 토큰만으로 권한 우회 불가하며 타 Project·상속 소스·비Summary·임의 field/Target writer 호출을 막는다.

성공 시 단일 `task_target_bindings.scope` 수정과 revision+1, 원본 FK/UUID 및 member/coverage·원본 컨텍스트 postcheck 불일치 시 409/rollback. `self→subtree` 확대에서는 Target/선택 member의 비활성 상태를 차단하고 계획된 provenance 경로가 기존 제한을 초과하면 preview 422로 거부한다. 에러/응답은 `private, no-store`/`nosniff`, request ID를 사용하며 SQL 원본/credential을 공개하지 않는다. 기존 retired 410 API를 복구하거나 CSRF 보호 강도를 완화하지 않는다. 공격/동시성/운영 DB 실증과 QA/Owner 위험 수용은 아직 NOT TESTED다. [API](API.md#issue-792--레거시-summary-직접-관계-적용-범위-한정-편집)·[Packet](exec-plans/active/ISSUE_792.md).

## Issue #785 — 공개 경로 퇴역과 호환 읽기 방어

전용 Logistics Target 경로의 410은 기존 Project 검증·Origin·edit-session·strong If-Match 방어를 보존한 종료 응답이다. UI 제거만으로 외부 쓰기를 남겨 두지 않으며 retired method는 실제 데이터/revision을 변경하지 않는다. 내부 legacy service는 지원 Copy/Template·격리 테스트 fixture·읽기 해석에 한정하고 runtime 테스트 seed API를 추가하지 않는다.

새 실물 영향 조회와 resource/WBS v2는 기존 Project read·bounded input·same snapshot·private no-store/nosniff를 따른다. 외부 source ID/표시 ID를 권한 근거로 신뢰하지 않는다. 비정상 FK/교차 Project·부분 snapshot은 명시 실패하고 기존 원본과 transaction rollback을 보존한다. v1 명시 호환은 새 작성 권한이 아니다. Owner HIGH/Required3/Trusted·release 권한 정책은 변경하지 않는다. [API](API.md), [실행 경계](exec-plans/active/ISSUE_785.md).

## Issue #556 — Zod 운영 의존성 High 감사 차단과 잔여 입력 크기 보호 (2026-10-24)

[PR #786 Full CI #3193.1](https://github.com/planner77/masterGantt/actions/runs/40028881375)에서 Zod4.6.2에 대해 [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)(collection validation의 비정상 메모리 소비, High)가 `npm audit --omit=dev`를 차단했다. 정확 `zod@4.6.7` [업스트림 릴리스](https://github.com/colinhacks/zod/releases/tag/v4.6.7) 및 manifest/lock/SRI로 운영 패키지를 교정하지만, 권고 severity/CI policy/Required/Trusted QA/Owner Gate를 우회하지 않는다. 새 Head 원격 `npm ci`·audit PASS 및 실제 Next/Chromium/Docker 호환은 아직 검증되지 않았다.

**잔여 보안 경계:** Zod를 최신 패치로 올렸다는 사실만으로 크기 상한 없는 배열·집합·맵의 모든 메모리 고갈 위험까지 해결되었다고 보장하지 않는다. JSON 전송 byte/depth, route 입력 건수, 중첩 컨테이너 최대 길이 및 처리 예산을 서버에서 계속 검증한다. 이번 PR은 기존 input schema/API/auth/DB 계약을 바꾸지 않고 취약 dependency 패치 및 승인된 역사적 테스트 캡처 비교만 한정 수정한다. 역사적 캡처의 Zod4.6.2와 Next16.3.8 원본은 삭제·덮어쓰지 않으며 `approved-zod-4.6.7-lock.json`의 실제 registry/SRI/metadata를 정확히 검증한 비교용 메모리 사본만 정규화한다. 전수 unbounded schema 감사나 운영 공격 내성 검증은 **NOT TESTED**이며, 추가 검토 시 별도 범위로 진행한다.

[Issue #556 누적 실패 원장](ISSUE_556_FAILURE_ANALYSIS.md)의 F-001 E2E와 F-002 dependency audit, [Work Packet](exec-plans/active/ISSUE_556.md)의 TEST_LIFECYCLE_REVIEW를 구분한다. 새 exact-Head Full CI·Owner/Trusted 검증과 승인 전 MERGE_READY=BLOCKED, release_authorized=false.

---

## Issue #762 — Next.js 16.4.2 보안 패치의 역사적 Gantt 캡처 검증 계약 (2026-10-22)

[Full #3160.1](https://github.com/planner77/masterGantt/actions/runs/39843514111)에서 Next.js 16.4.2의 production audit는 통과했지만, 구 Gantt Core 브라우저 capture fixture의 Next.js 16.3.8 잠금 파일과 현재 `package.json`/`package-lock.json`의 비교가 Vitest 네 사례에서 실패했다. 역사적 기록과 해시를 바꾸어 현재 설치의 PASS라고 주장하지 않는다. `tests/fixtures/gantt-state-consistency/capture-install.ts`는 `approved-next-16.4.2-lock.json`의 **Next.js/`@next/env` 및 8개 플랫폼 `@next/swc-*` 전체 lock package object**를 SRI·registry URL/architecture/optional/dependencies까지 일치시킨 후에만 구 캡처 비교용 메모리 객체에서 16.3.8로 정규화한다. 그 외 manifest metadata·scripts·모든 563개 lock entry 및 Core 원본 캡처 해시는 기존 strict equality 유지.

공식 안전성은 PR Head의 `npm audit --omit=dev`, `npm ci`, Vitest 역사 캡처·변조 음성 회귀, Next build/Docker standalone 및 전체 Chromium8 실제 실행과 default-main Trusted/Owner 승인으로 검증하며 static fixture 테스트는 패치 버전의 실제 HTTP/운영/Chromium 검증을 대체하지 않는다. 수정 사유/검증/미실행: [#762 단일 실패 원장 F-006](ISSUE_762_FAILURE_ANALYSIS.md). Runtime token/auth/SQLite, 원래 캡처와 공개 SVAR 2.7.3 버전, CI 보안 gate는 불변.

---

## Issue #762 — Next.js 16.4.2 production dependency 긴급 보안 패치 (2026-10-22)

[Full PR CI #3155.3](https://github.com/planner77/masterGantt/actions/runs/39793693125)에서 기존 `next@16.3.8`의 `npm audit --omit=dev`가 1 critical을 검출했다. 외부 보안 권고 [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw)(SVG RCE), [GHSA-673q-mjm6-r5xr](https://github.com/advisories/GHSA-673q-mjm6-r5xr)(use cache Typed Array RCE), [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r)(App Router Server Actions DoS)는 Next 16.0.0~16.4.0 영향·16.4.1 최초 패치를 공표했다. 실제 npm audit는 `next@16.4.2`를 제공하는 수정안으로 표시했다. 정확한 `next` + `@next/env` 및 8개 플랫폼 SWC optional dependency의 manifest/lock을 16.4.2로 고정한다. 기존 `sharp@0.35.5`는 권고의 SVG workaround 최소치를 이미 충족하며 별도로 변경하지 않는다.

운영보안 게이트 `npm audit --omit=dev`를 예외처리·skip·allowlist하지 않는다. `npm ci`는 exact SRI/lock version 확인을, CI Quality와 Production Build/Docker smoke는 새 Next 런타임 호환을, Chromium8은 기존 UI·Task·설비/공정/WorkArea 직접·legacy 경로를 검증해야 한다. 로컬 네트워크가 npm registry DNS에 접근하지 못해 새로운 후보의 실제 의존성 설치/감사/실행은 PR Full 원격 재검증 전 **NOT TESTED**다. 이전 Head #3155.1의 Full8 PASS는 수정된 보안 버전의 PASS로 소급하지 않는다.

단일 실패 원장: [#762 F-004/F-005](ISSUE_762_FAILURE_ANALYSIS.md#8-f-004--f-005--full-3155-attempt별-원격-비교-및-nextjs-production-audit-보완-2026-10-22). 정식 게시와 Owner HIGH 위험 수용은 별도.

---

## Issue #762 — Project WorkArea mutation 권한

신규 Project 직접 구역의 POST/PATCH/DELETE는 기존 Project-scoped edit session·정확 Origin·strong If-Match를 적용하고 transaction 안에서 권한과 revision을 다시 확인한다. Project/공정/구역 UUID의 실제 owner와 활성·사용량을 서버에서 검증한다. 다른 Project/공정 구역 연결·owner 변경·중복·사용 중 삭제는 전체 거부하고 관계/Project revision의 부분 저장을 남기지 않는다.

Project edit는 global catalog admin 권한을 부여하지 않는다. legacy shared 구역은 Project 경로에서 읽기 전용이고 기존 catalog 관리자 mutation을 사용한다. 신규 공정/직접 구역은 분류 triple 미지정으로 차단하지 않으며 분류 권한 검증을 제거하는 의미가 아니다. DTO/정제 증거에는 public ID만 제공하고 실제 SQLite·backup·session·secret은 게시하지 않는다. 기존 public-read/no-store/nosniff와 readonly UI를 유지한다.

## Issue #731 — KPI 전용 읽기 경로

`GET /api/projects/{publicId}/logistics/kpi?source=integrated`는 기존 Project direct readonly와 같은 public-read이며 route security inventory에 mutation0으로 등록한다. 편집 session을 만들거나 Owner/PI/등록 참여를 편집 ACL로 사용하지 않는다. Project UUID·strict source/filter 및 snapshot 조건을 검증하고 `private, no-store`·`nosniff` 응답을 사용한다. 공개 응답은 같은 Project 원본의 최소 이름/ID·관계/진단 범위이며 password/session·내부 DB ID를 추가하지 않는다. Task/Assignment/master 편집은 기존 Origin/session/If-Match 경계를 계속 적용한다. 실제 수용·오류 검증 상태는 [Work Packet](exec-plans/active/ISSUE_731.md)을 따른다.

## Issue #729 — bounded WBS 조회와 원본 범위

신규 versioned 다관점 POST는 public-read이며 편집 session을 요구하지 않는다. 기존 읽기 전용 POST와 같이 정확 Origin·bounded JSON 입력, canonical Project ID 및 서버 strict schema를 검증한다. 조회는 revision/Task/Assignment/등록/기준정보 mutation0이다. 저장된 Project와 명시 등록/해당 Project 사용·책임으로 연결된 Resource만 읽고 전역 사용자 전체를 응답하지 않는다.

클라이언트의 path/원시 ID/행 key는 권한이나 범위 증명이 아니다. 서버가 동일 snapshot/spec/filter에서 선택 경로와 Task/Assignment 범위를 다시 계산하고 foreign ID·유효하지 않은 경로·stale를 거부한다. 상세·drill의 공유 Milestone 조인은 현재 Task 범위를 확장하지 않는다. 요청·rows/cells/source/계산량/응답 bytes 예산은 유한하며 초과 시 절삭 총계 없이 전체 실패한다. no-store/nosniff와 기존 편집 session/Origin/strong revision·Excel Export 보호는 유지한다. [API](API.md#issue-729--versioned-wbs-다관점-조회) 및 [검증 원장](exec-plans/active/ISSUE_729.md) 참조.

# Security

## Issue #623 — 통합 수용의 권한·원자성·복구

기존 public read와 보호 mutation의 session/Origin/strong If-Match,exact canonical Assignment·source/current scope를 실제 HTTP/Chromium·SQLite로 검증한다. 조회/그룹/페이지는 저장0,각 실제 편집은 저장1·원본 ID 보존,401/409/412·잘못된 참조·migration 실패는 부분 저장0을 확인한다. Target/master/Calendar/Resource 변경은 구 report/detail/Excel 성공과 혼합하지 않는다.

합성 DB/화면·제한된 numeric/UUID/hash evidence만 게시하며 실제 backup/DB/WAL/SHM·password/token/.env·운영 로그는 포함하지 않는다. 기존 formula inlineStr/XML escape·한도·no-store/nosniff·포맷 loss guard를 검증하며 보안 정책을 완화하지 않는다. [운영 절차](TARGET_RESOURCE_OPERATIONS.md), [수용표](TARGET_RESOURCE_ACCEPTANCE.md)에서 운영 restore/환경별 미검증을 구별한다.

## Issue #622 — Target Plan·Resource Excel 안전 경계

기존 public read Plan/detail의 Target/member 근거는 같은 Project read guard·snapshot·bounded page/source/JSON 검증 안에서 제공한다. 선택 밖 Project 참고도 같은 Capacity R의 해당 Project 배정이며 전사 Resource 정보를 조회하지 않는다. 정확 Assignment 수정은 기존 session/Origin/strong If-Match·canonical Task/개인 ID 검증을 그대로 사용한다.

Resource Excel opt-in의 Target 조건은 공통 strict parser로 검증하고 source/current context와 Target/master fingerprint를 같은 read transaction에서 확인한다. stale는 공개 export412로 전체 실패한다. Plain Target-bearing 일정/JSON의 손실 방지는 유지하며 보고서 opt-in만 명시 current/project 근거를 append한다. Target label/분류 문자열은 inlineStr/XML escape·문자 한도·불허 문자 검사로 보호하고 formula/매크로/외부 workbook 관계를 생성하지 않는다. 기존 읽기/편집 권한·no-store/nosniff·본문8KiB 및 row/cell/XML/ZIP·원본/응답 예산을 높이지 않는다. 안전 회귀와 환경별 미검증은 [#622 Work Packet](exec-plans/active/ISSUE_622.md)을 따른다.

## Issue #538 — Project master relation mutation

`POST|DELETE /api/project-master/admin/relations`은 기준정보 관리자 전용 세션, 동일 Origin, strong catalog `If-Match`와 atomic revision 증가를 요구한다. Project 편집권은 관계 수정권을 부여하지 않는다. 참조 중 링크 해제 및 child link가 남은 parent 해제는 서버에서 409로 보호한다. 클라이언트 선택지 필터만으로 API 직접 호출을 신뢰하지 않으며 create/update/template은 조합을 서버에서 검증한다. 비정상·stale 요청의 mutation은 rollback되어 기존 Project/relations를 변경하지 않는다.

## Issue #460 — 단계 mutation과 데이터 유실 방지

새 `POST /api/projects/{publicId}/milestone-memberships`는 route security inventory의 `origin-session-if-match` 보호 mutation이다. Task PATCH의 Membership도 동일 session/Origin/strong revision 및 transaction 내 최신 권한 재검증을 사용한다. type/Project/FK/unique/완료 구조/완료 가능 조건을 서버에서 확인하고 client effective/Ready/legacy flag를 신뢰하지 않는다. 실패 시 Task 필드·소속·revision을 전부 rollback하며 공개 오류에는 public Task ID만 제공한다.

기존 mixed 관계는 보존하되 신규 mixed는 거부한다. 완료 구조 변경을 name/progress UI 상태로 우회할 수 없다. Issue #464의 Copy/Template/Excel은 explicit remap과 보존 검증을 수행하며 검증 불가능한 상태는 전체 거부한다. 보호된 JSON preview/commit은 Origin/session 및 file/target/revision digest 재검증 후 원자 저장을 수행한다. Password/session/token/internal SQL을 Membership DTO/export/로그에 추가하지 않는다. [Stage Gate 계약과 경로 inventory](MILESTONE_STAGE_GATES.md)를 따른다.


## Issue #464 — Import/Export와 Template 권한 재검증

Production Import routes는 이전 unavailable stub를 사용하지 않는다. Preview도 exact Origin과 Project edit session을 요구하며 commit은 strong If-Match와 X-Import-Preview-Digest를 추가로 검사한다. 파일 read 전 authorization을 확인하고 read/IMMEDIATE transaction 안에서 현재 Project binding/authVersion/expiry/revocation을 다시 확인한다. digest는 exact raw bytes+target publicId+baseRevision을 묶는 consistency 값이며 client를 신뢰하는 권한 토큰이나 preview 실행 증명은 아니다. sourceTaskId/source Project UUID는 FK가 아니고 새 UUID만 발급한다. 새 Completed Milestone은 기존 full E/P guard를 통과해야 하며 server Copy의 trusted historical baseline을 import에서 허용하지 않는다.

파일5 MiB, multipart framing16 KiB, JSON syntax depth64, Task5000/Link20000/perTask predecessor100을 제한한다. Content-Length와 실제 stream bytes를 확인한 뒤 bounded buffer에 대해서만 multipart를 파싱한다. unknown/duplicate/text part, fatal UTF-8 오류, 두 BOM, decoded duplicate JSON key, derived/client bypass field, 새 mixed Link, malformed target/collision/완료 상태는 전체 거부한다. Task description/HTTP(S) URL은 기존 public validator로 재검증하며 URL을 fetch하지 않는다. 실패는 Task/Link/membership/revision 전체 rollback이고 request/error log에 파일 내용·Password·session token·내부 SQL을 추가하지 않는다. 기존 rate-limit 표의 Import10회/분은 별도 계획이며 이번 구현이 해당 rate limiter를 추가했다고 주장하지 않는다.

JSON/Excel Export는 readonly Origin+strong revision 보호이며 edit session을 요구하지 않는다. JSON scope는 strict full project이고 새 route security inventory의 origin-if-match-read다. 같은 SQLite read snapshot/clock에서 revision을 확인하며 no-store/nosniff/UUID filename을 유지한다. JSON의5 MiB 및 Excel text32767/Stage50000행 등 한도를 넘으면 전체 실패하며 식별자/Link 생략·절삭이 없다. Workbook은 inlineStr/escaping/no formula 정책을 유지한다. legacy 시트의 외부 관계는 그대로이고 #529 opt-in Resource Report만 검증 Project direct hyperlink 관계 1개를 허용한다. Calendar source metadata의 exceptions 우선/legacy holidays fallback은 동일 날짜 중복 적용을 방지하며 대상 Calendar의 authority를 바꾸지 않는다.

Template create의 기존 validSession이 revokedAt를 검사하지 않는 실제 결함을 관련 SQLite 회귀에서 확인하여 보존 담당이 보강했다. 이제 source public/internal Project와 session Project/id binding, revokedAt=null, session/project authVersion, tokenHash와 expiry를 재검증한다. wrong-public-id/wrong-project-id/expired/authVersion/revoked 회귀를 추가하며 기존 TTL/Origin/authorization scope는 유지한다. Copy ack는 완료/Assignment/권한 guard를 우회하지 않는다. 실제 LFF와 최초 실패는 TEST_PLAN을 따르며 원격 CI나 운영 proxy 검증과 구분한다.


> **Issue #8 전송 정책:** production 기본값은 HTTPS다. `ALLOW_INSECURE_HTTP=true`와 canonical HTTP `APP_BASE_URL`을 함께 설정한 내부망은 production HTTP도 지원한다. 시작·readiness·공유 URL·모든 인증 경로는 같은 정책을 사용한다. `SESSION_COOKIE_SECURE`는 미사용 예약값이며 제거했다. HTTP에서는 `mastergantt_edit`, HTTPS production에서는 `__Host-mastergantt_edit; Secure`를 사용하고 HttpOnly·SameSite=Strict·Path=/·TTL 및 Domain 미설정을 유지한다. 아래 과거 검증 이력의 HTTPS-only 표현은 당시 기준이다. 현재 운영·전환 절차는 [HTTP_OPERATION](HTTP_OPERATION.md)을 따른다.


## 1. Security Model

이 문서는 Project별 Edit Password와 browser edit session을 사용하는 초기 보안 정책의 Source of Truth이다. W02에서 DB 격리·parameter binding을, W04에서 생성 bootstrap과 Direct Readonly를 구현했다. W05는 password verification, session consumption·revoke·rotation과 Project metadata 보호 mutation을, W07은 root Task/Milestone 보호 mutation을 구현했다. W24는 같은 서버 권한 경계 안에 Project 영구 삭제와 child hierarchy mutation을 추가했다. 자동화·독립 검증 범위와 후속 Link/Import 보안 경계는 각 검증 기록에서 구분한다.

핵심 경계는 다음과 같다.

- `/projects/{publicId}` 접근과 Project schedule 조회는 기본 Readonly이다.
- Public Project URL은 편의를 위한 주소일 뿐 secret 또는 access-control boundary가 아니다. URL을 아는 사람은 Project name, description, task, dependency를 읽을 수 있으므로 **기밀성이 보장되지 않는다**.
- Edit Password를 정상 검증해 Project-scoped session을 받은 browser만 변경할 수 있다.
- Frontend의 edit mode, 숨겨진 button, client validation은 authorization 근거가 아니다.
- 모든 Project mutation, import preview/commit, password 변경에서 server가 session과 URL Project의 binding을 재검증한다.
- D02 사용자 승인(2026-09-12)에 따라 앱에 접속 가능한 모든 사용자가 Project 목록을 조회할 수 있다. 목록은 publicId, 이름, 설명, 생성/수정 시각만 공개하며 내부 ID, password/hash/salt, session 정보는 제외한다. 목록 조회는 편집 권한을 부여하지 않으며 모든 Mutation의 기존 Project별 인증을 유지한다. 인터넷 공개나 upstream 접근 경계 설정은 별도 배포 결정이다.

이 모델이 조직의 일정 데이터 기밀성 요구를 만족하지 못하면 공개 Readonly 모델을 유지한 채 UUID를 더 길게 만드는 것으로 해결하지 않는다. Reverse proxy/SSO 또는 별도 read authorization 요구사항을 먼저 추가해야 한다.

## 2. Edit Password 저장과 검증

### 저장 형식

Node.js `node:crypto`의 `scrypt`를 사용한다.

1. Project 생성 또는 password 변경 시 `randomBytes(16)` 이상의 독립 salt를 생성한다.
2. Password를 scrypt로 derivation한다.
3. DB에는 algorithm, salt, derived key, N/r/p/key length만 저장한다.
4. Password 원문, reversible encryption 결과, fast unsalted hash는 저장하지 않는다.

초기 배포 profile 가정은 OWASP의 동등 최소 조합 중 메모리와 CPU를 절충한 `N=2^15, r=8, p=3`, derived key 32 bytes이다. Node `maxmem`은 이 profile이 요구하는 메모리보다 충분히 크게 명시한다. 실제 production image와 memory limit에서 benchmark하고, 정상 검증이 1초 미만이며 동시 unlock이 service를 고갈시키지 않는지 확인한 뒤 parameter를 확정한다. Parameter는 row에 저장해 향후 성공 login 때 상향 rehash할 수 있게 한다.

Password policy의 초기 가정은 다음과 같다.

- 최소 12자, 최대 UTF-8 1024 bytes
- Unicode와 공백을 포함할 수 있으며 server가 trim 또는 Unicode normalization으로 원문을 바꾸지 않음
- 전송은 기본 HTTPS를 사용한다. Issue #8의 명시적 내부망 HTTP opt-in에서는 평문 전송 위험을 별도로 수용해야 한다.
- Password를 URL, analytics, telemetry, log context에 넣지 않음

조직 password 정책이 있으면 이 가정보다 우선한다.

W04는 위 저장 profile(`N=32768, r=8, p=3`, key 32 bytes, salt 16 bytes, `maxmem=64 MiB`)과 입력 길이, 동시 scrypt 2개 상한을 구현했다. Project와 최초 session digest는 같은 transaction에 저장하되 비동기 scrypt는 transaction 밖에서 실행한다. Production hardware benchmark와 parameter 승인은 D03/W16 전까지 남아 있다.

### 검증

다음 검증 경계는 W05에서 구현했다.

- DB에 저장한 parameter와 salt로 candidate를 동일하게 derivation한다.
- 기대값과 실제값을 같은 길이의 Buffer로 만들고 `crypto.timingSafeEqual`로 비교한다.
- Project가 없거나 hash record가 손상된 경우에도 unlock response는 일반 `401 INVALID_CREDENTIALS`로 통일한다. 가능한 경우 고정 dummy scrypt를 수행해 큰 timing 차이를 줄인다.
- Rate limit을 비싼 scrypt 계산 전에 검사하고, KDF 동시 실행 수를 제한한다.
- Async `crypto.scrypt`는 DB write transaction 밖에서 수행한다.
- Password 변경은 새 salt/hash 저장, `projects.auth_version` 증가, 모든 기존 session revoke, Project revision 증가를 하나의 transaction으로 처리한다.

## 3. Edit Session

### Token lifecycle

- 성공 unlock마다 `randomBytes(32)`로 최소 256-bit token을 새로 만들고 base64url로 cookie에 저장한다.
- DB에는 token 원문이 아니라 `SHA-256(token)` digest만 저장한다. Password에는 SHA-256을 사용하지 않지만, 충분한 entropy의 random bearer token lookup에는 적합하다.
- Session은 반드시 하나의 internal `project_id`와 발급 당시 `auth_version`에 binding한다.
- URL의 `publicId`가 가리키는 Project, session의 `project_id`, 현재 `auth_version`이 모두 같아야 한다.
- 초기 absolute TTL은 8시간(`28,800`초)으로 가정하며 server-side `expires_at`을 최종 기준으로 삼는다. Cookie `Max-Age`만 신뢰하지 않는다.
- Logout은 DB session을 revoke하고 Cookie를 만료시킨다. 만료/revoke row는 주기적으로 bounded batch 삭제한다.
- Unlock마다 token을 rotate한다. Password 변경은 이전 모든 session revoke와 호출자 새 session 발급을 같은 transaction에서 처리하고 204/새 ETag/Set-Cookie를 반환한다.

W04는 생성 시 32-byte random token을 발급해 browser Cookie에는 base64url 원문을, DB에는 SHA-256 digest·Project ID·`auth_version`·8시간 만료만 저장했다. W05는 실제 요청에서 digest를 조회해 binding/strict expiry(`expires_at > now`)/revoke/auth-version을 판정한다. Current-session GET은 DB와 TTL을 변경하지 않는다. Unlock과 password rotation lifecycle transaction에서는 만료 또는 revoke row를 한 번에 최대 100개만 정리한다.

### Cookie

Production HTTPS의 기본 Cookie 제안:

```text
__Host-mastergantt_edit=<opaque-token>;
Path=/;
HttpOnly;
Secure;
SameSite=Strict;
Max-Age=28800
```

`Domain`은 설정하지 않는다. `__Host-` prefix는 `Secure`와 `Path=/` 조건을 만족할 때만 사용한다. Local HTTP 개발과 명시적으로 허용한 production HTTP는 `mastergantt_edit`를 사용한다. HTTPS production에서는 `Secure`와 `__Host-` 이름을 항상 유지한다.

하나의 Cookie는 현재 unlock session 하나를 나타내며 다른 Project mutation에는 사용할 수 없다. 여러 Project를 동시에 edit해야 한다는 명시적 UX 요구가 생기면 cookie name/path 전략 또는 server-side session collection을 재설계한다. Token을 JavaScript, localStorage, sessionStorage에 복사하지 않는다.

다른 Project URL에서 logout을 호출했을 때 Cookie token이 소유 Project 기준으로 credential integrity, binding, revoke, auth-version, strict expiry를 모두 만족하는 경우에는 해당 유효 session과 root Cookie를 보존한다. 단순히 session row가 존재하는 것만으로 보존하지 않으며 expired/revoked/auth-version-invalid/corrupt-owner/unknown token은 대상 Project를 변경하지 않고 Cookie만 만료한다.

Cookie serializer는 production HTTPS에서 `__Host-mastergantt_edit`, `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`, `Max-Age=28800`, Domain 없음으로 검증했다. HTTP는 개발/명시적 production opt-in에서 `mastergantt_edit` 이름과 Secure 없음으로 분리한다. Cookie header는 8 KiB·100 pair 상한과 중복/형식 검사를 적용한다. Direct snapshot GET은 Cookie가 있어도 계속 Readonly이고 별도 current-session GET만 edit 표시를 동기화한다.

## 4. Server-side Authorization

각 protected Route Handler는 동일 authorization middleware/service를 거친다.

W05는 이 공통 경계를 Project metadata PATCH와 edit-password PUT에, W07은 Task POST/PATCH/DELETE에 적용했다. Project DELETE도 같은 Origin/session/If-Match 경계를 사용하며 성공 시 현재 Cookie를 만료한다. W04 create는 preexisting session이 없는 bootstrap 예외다. 후속 Calendar/Link/Import Route는 추가되는 즉시 같은 inventory와 검증 경계를 통과해야 한다.

1. URL `publicId` 형식 검증
2. Cookie 존재 및 최대 길이 검증
3. Token digest 계산
4. Session + Project를 parameter-bound query로 조회
5. revoked/expiry/auth-version/project binding 검증
6. Mutation의 `Origin`과 `If-Match` 검증
7. 검증된 internal `project_id`만 Service/Repository에 전달

Repository query는 항상 검증된 `project_id`를 포함한다. Task/link external ID가 전역 unique라고 가정하지 않는다. Parent와 Link 양 끝은 composite foreign key로도 Project isolation을 강제한다.

보호 대상에는 최소 다음이 포함된다.

- Project metadata, calendar, password 변경
- Project와 그 Project-scoped 일정·session의 영구 삭제
- Task create/update/delete/reorder/reparent
- Dependency create/update/delete
- Import preview와 import commit
- 이후 추가되는 모든 일정 변경 API

Project 생성은 preexisting session이 존재할 수 없는 명시적 예외이다. Same-Origin 검사, payload 제한, password hashing, creation rate limit을 거친다. 성공 시 생성 transaction과 연결된 최초 edit session을 발급한다.

Project 삭제는 `DELETE /api/projects/{publicId}`에서만 수행한다. Handler의 사전 검사 뒤에도 `IMMEDIATE` write transaction 안에서 session·Project binding·auth version·strict expiry와 revision을 다시 확인한다. Project row 삭제와 FK cascade에 의한 holiday/task/link/edit-session 정리는 하나의 원자적 변경이며 실패하면 전체 rollback한다. 다른 Project Cookie는 현행 단일 root Cookie 구조에서도 대상 Project 권한이 아니므로 `401`로 거부하고 보존한다. 성공한 대상 Cookie만 동일 속성으로 만료한다. UI 확인은 실수 방지 장치이며 server authorization을 대신하지 않는다.

## 5. CSRF와 Origin 정책

Cookie 인증 mutation은 CSRF 방어를 다음처럼 적용한다.

- GET/HEAD는 상태를 변경하지 않는다.
- POST/PATCH/PUT/DELETE는 `Origin` header를 필수로 받고 `APP_BASE_URL`의 scheme/host/port와 정확히 비교한다.
- Missing, `null`, parse 불가, 복수 Origin, 다른 Origin은 `403 ORIGIN_NOT_ALLOWED`로 거부한다.
- `APP_BASE_URL`은 trusted deployment configuration이며 forwarded Host로 동적으로 만들지 않는다.
- CORS credential access를 기본 비활성화하고 allow-all origin을 사용하지 않는다.
- `SameSite=Strict` Cookie를 defense-in-depth로 사용한다.
- 가능하면 `Sec-Fetch-Site`가 `same-origin` 또는 정책상 허용된 값인지 추가 검증하되 Origin 검사를 대체하지 않는다.

초기 same-origin web UI에는 JavaScript가 읽는 별도 CSRF token을 두지 않는다. 향후 cross-origin client나 외부 API를 허용하면 bearer/API authentication과 CSRF 모델을 새로 결정한다.

Project create와 unlock도 Origin을 검사한다. 이 endpoint들은 기존 Cookie 권한을 소비하지 않더라도 password/hash CPU abuse와 원치 않는 Project 생성을 막아야 한다.

## 6. Rate Limit과 Abuse 방어

외부 Redis를 추가하지 않고 single-instance 전제를 유지한다. Application의 bounded in-memory limiter와 reverse proxy limiter를 함께 사용하는 초기 제안은 다음과 같다.

| Operation | 초기 application limit 가정 | Key |
|---|---|---|
| Project create | 5회/1시간 | W04는 process-global `unattributed`; trusted peer IP 확정 후 세분화 |
| Unlock | 10회/15분 | client IP + Project public ID |
| Unlock global guard | 50회/15분 | client IP |
| Import preview/commit | 각 10회/분 | session + Project |
| Excel export | 10회/분 | client IP + Project |

모든 limit은 burst를 제한하고 `429` 및 가능한 경우 `Retry-After`를 반환한다. 성공 login도 짧은 burst limit에 포함해 공격자가 성공/실패 차이를 이용하기 어렵게 한다. In-memory limiter는 restart 시 상태가 사라지므로 internet-facing deployment의 유일한 방어로 간주하지 않는다.

Next Route의 표준 `Request`만으로 신뢰할 socket peer를 얻지 못하고 proxy 경계도 D03이라 create limiter는 모든 caller를 하나의 process-global key로 묶어 fail closed한다. Project Unlock도 forwarded header를 사용하지 않고 process-global 50회/15분과 canonical Project별 10회/15분을 함께 적용한다. Resource 관리자 로그인은 동기 scrypt의 event-loop 비용을 무제한 노출하지 않도록 별도 process-global 20회/15분 fail-closed limiter를 KDF 전에 적용한다. Project key map은 1,024개로 제한하고 만료 key를 정리하며 capacity 초과는 fail closed한다. 이 process-local limiter는 restart 시 초기화되고 여러 정상 사용자가 global 한도를 공유한다. D03/W16에서 trusted proxy hop과 peer 전달 방식을 확정한 뒤 application key를 세분화하고 proxy의 persistent limit을 함께 적용한다. 잘못된 proxy trust는 rate limit 우회와 log spoofing을 만든다.

추가 resource limit:

- Password 최대 bytes와 KDF concurrency semaphore
- JSON/CSV byte, nesting depth, row/task/link 수
- Task name/description/external ID 문자열 길이
- Hierarchy depth, dependency count, graph/date traversal 상한
- Export 대상 row/date span과 동시 workbook 생성 수
- Request timeout과 slow body read 제한

정확한 수치는 benchmark와 실제 reverse proxy 구성 후 deployment owner가 승인한다.

## 7. Optimistic Concurrency와 원자성

권한이 있다는 사실은 stale write를 허용하지 않는다. Project 생성/unlock/logout 외 mutation은 aggregate revision `If-Match`를 요구한다.

- Revision은 transaction 안에서 compare-and-increment한다.
- 권한/Origin 검증 후에도 DB revision이 달라지면 write하지 않는다.
- Task/link/calendar/import 변경과 Scheduling Engine 결과 저장은 all-or-nothing이다.
- Import preview의 `baseRevision`은 lock이 아니며 commit 때 재검증한다.
- Preview는 authenticated non-mutating POST로 Session과 Origin은 필수지만 If-Match는 요구하지 않는다. DB와 revision을 변경하지 않는다.
- Manual schedule conflict, circular dependency, duplicate ID, DB error가 하나라도 발생하면 전체 rollback한다.

이 정책은 데이터 손상과 lost update를 줄이지만 session 탈취를 막지는 않으므로 Cookie/TLS/XSS 방어가 별도로 필요하다.

## 8. Input, Import, Export 안전

### 일반 입력과 SQL

- Server가 Zod schema와 domain validation을 모두 수행한다.
- JSON unknown field는 기본적으로 거부해 mass assignment를 막는다.
- SQL 값은 모두 parameter binding한다.
- 사용자 제공 sort/filter field는 allowlist mapping 후 사용한다.
- `externalId`는 불투명한 case-sensitive 값으로 다루고 앞뒤 공백을 허용하지 않는다.
- 사용자 문자열을 HTML로 직접 삽입하지 않고 React의 기본 escaping을 유지한다.

### Import

- DRM 원본 Excel을 server가 직접 열거나 DRM 해제/우회를 시도하지 않는다.
- 승인된 VBA가 생성한 JSON/CSV만 다루며 browser validation 결과를 신뢰하지 않는다.
- MIME/확장자만 신뢰하지 않고 실제 JSON/CSV parse 결과를 검증한다.
- JSON `schemaVersion`, required field, date, progress, type, tasks 배열 기반 sibling 순서, parent/dependency, cycle을 검증한다.
- CSV cell을 formula나 code로 평가하지 않는다.
- Unknown schema version, unsupported dependency/lag, 오류 row를 누락하거나 자동 보정하지 않는다.
- Import는 create-only transaction이며 partial result를 저장하지 않는다.
- 원본 import body와 task names를 일반 access log에 기록하지 않고 schema version, byte/row count, 결과 code만 남긴다.

CSV는 공동 검토한 IMPORT_SCHEMA.md 1.0을 따른다. Predecessor JSON array cell, 동일 metadata, UTF-8/RFC4180을 검증하고 row 순서를 sibling order로 보존한다. Planning QA는 통과했으며 실제 parser 구현·실행 검증은 아직 미완료다.

### Gantt SVG/PNG export (#245)

SVG export POST는 readonly 경로이지만 exact `Origin`, strong `If-Match`, canonical public ID, 8 KiB JSON 상한과 strict schema를 적용한다. 서버는 canonical snapshot만 SVG로 렌더하며 사용자 문자열을 XML text로 escape하고 script/event handler/`foreignObject`/외부 resource를 생성하지 않는다. URL 필드는 hyperlink로 바꾸지 않고 password/session/secret을 파일이나 로그에 기록하지 않는다. SVG/PNG 크기는 서버 및 브라우저에서 제한하고 오류 시 부분 파일을 내보내지 않는다. 세부 계약은 [IMAGE_EXPORT.md](IMAGE_EXPORT.md)를 따른다.

### Excel export

- handcrafted OOXML writer는 사용자 문자열을 XML-escaped inlineStr로 기록하고 formula/rich value로 해석하지 않는다. 기존 Logistics/Resource Effort의 apostrophe 정책을 유지하고 신규 Resource report는 원문 literal text를 보존한다. finite raw 숫자는 numeric cell, null/미설정은 공란이며 0~100 진척/Load에 percent style을 적용하지 않는다.
- `=`, `+`, `-`, `@`로 시작하는 사용자 값도 formula로 만들지 않도록 workbook XML round-trip test를 둔다.
- 외부 hyperlink는 검증한 `APP_BASE_URL`과 Project public UUID로 만든 direct URL 하나만 허용한다.
- Task/description에 들어 있는 URL을 자동 hyperlink로 만들지 않는다.
- Filename은 server 생성 UUID 기반 ASCII allowlist로 만들고 CR/LF와 path separator를 허용하지 않는다.
- Password, hash, session, Cookie, internal DB ID를 workbook metadata/cell/URL에 포함하지 않는다.

## 9. APP_BASE_URL과 URL 안전

W04 Project create handler는 요청을 처리하기 전에 `APP_BASE_URL`을 다음 조건으로 검증하고 실패를 안전한 `500 CONFIGURATION_ERROR`로 반환한다. W16 production startup/readiness에서도 같은 검증을 수행해 잘못된 설정으로 server가 ready가 되지 않게 하는 것은 후속이다.

- 절대 `http:` 또는 `https:` URL
- Production은 `https:` 필수
- username/password, query, fragment 없음
- 필요한 deployment base path 정책을 명시적으로 적용

Project URL은 URL parser로 base와 `/projects/{canonicalUuid}`를 결합한다. Request Host, forwarded Host 또는 사용자 입력으로 export hyperlink를 만들지 않아 host-header injection을 피한다.

## 10. Logging, Error, Secret 처리

반드시 redact하거나 기록하지 않는 값:

- `editPassword`, `newEditPassword`, Resource 관리자 `password`/`newPassword`/`confirmPassword`
- `Cookie`, `Set-Cookie`, session token/digest
- password salt/hash/KDF derived key
- 전체 import payload
- 환경변수와 `.env` 내용

Structured log에는 request ID, route template, method, status, duration, Project public ID(운영 분류에 따라 hash 가능), entity counts, 안정 오류 code만 기록한다. Authorization header나 raw URL query를 통째로 남기지 않는다.

Client error는 SQL, stack trace, native module error, filesystem path를 숨긴다. Server log도 secret이 들어갈 수 있는 error object/request body를 그대로 serialize하지 않는다. Incorrect password와 unknown Project의 unlock message를 구분하지 않는다.

## 11. Transport와 Browser 보안

Production은 HTTPS만 사용하고 HTTP는 trusted proxy에서 redirect한다. Proxy TLS termination을 사용할 경우 application이 trusted proxy와 production mode를 정확히 인식해야 `Secure` Cookie를 보장할 수 있다.

권장 header baseline:

```text
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: 불필요한 capability 비활성화
```

HSTS는 HTTPS 운영과 subdomain 영향 범위를 검토한 deployment owner가 proxy에서 활성화한다. SVAR나 필요한 style/script 자원이 CSP에 요구하는 항목은 공식 배포 asset을 확인해 최소 범위만 추가하며 임의의 wildcard를 넣지 않는다.

## 12. Database와 Backup

- SQLite file, WAL/SHM, backup을 image/Git/public web root에 넣지 않는다.
- Container process user와 backup operator에게 필요한 최소 filesystem permission만 준다.
- SQLite 자체 암호화를 가정하지 않는다. Host/volume/backup access control이 at-rest boundary이다.
- Backup에는 password hash와 session digest가 포함되므로 민감 데이터로 취급하고 접근/보존/폐기 정책을 둔다.
- Restore 후 만료 session 정리를 수행하며, 보안 사고 복구라면 `auth_version` 증가 또는 session table 정리로 모두 revoke한다.
- `PRAGMA foreign_keys=ON`, integrity/foreign-key check, parameter-bound query를 검증한다.

### 로컬 게시와 image supply chain

Owner 2026-11-10 정책에 따라 모든 위험도에서 PR·GitHub Actions·원격 CI·Trusted QA·자동 Finalizer를 실행하지 않는다. 과거 공급망 절의 전체 원문은 [보존 기록](history/owner-ci-retired-20261110/SECURITY_SUPPLY_CHAIN.md)이다. 당시 특정 credential 재사용 수용이나 remote job 권한은 신규 작업에 대한 포괄 승인·인증 근거가 아니다.

- [LOCAL_PREPR](LOCAL_PREPR.md)의 clean exact source/head/base·fixture/lock·환경·실제 공통/영향/위험별 검사와 admission을 확인한 뒤 승인된 범위만 게시한다. 필수 FAIL/BLOCKED/NOT TESTED·source drift·입력 오염은 Push/Publish/Close를 차단한다. 로컬 JSON이나 OCI label 자기신고는 인증된 서버 gate가 아니다.
- registry 인증은 로컬 credential store의 최소 package read/write 권한을 사용한다. 토큰·Cookie·환경값을 Git/Issue·build arg·OCI label·cache key·보고/원시 로그에 전달하지 않는다. 승인된 helper가 process memory로 인증하더라도 값·Authorization header·파생 secret을 출력하지 않는다.
- Node base image는 검토한 digest로 고정하고 builder/runtime의 ABI·distribution/libc·architecture를 일치시킨다. 의존성 갱신은 lock·release notes·해당 로컬 회귀와 실제 native SQLite/runtime smoke로 검토한다. 보존한 외부 Action 참조의 full SHA는 과거 자산의 불변성 기준이며 현재 실행 gate가 아니다.
- `.env*`, SQLite/WAL/SHM, backup, log, test artifact, `.git`, `.prepr-reports`의 복제 source/원시 보고/관리자 snapshot을 Docker build context와 image layer에서 제외한다.
- exact source에서 한 번 build한 OCI 산출물과 실제 smoke한 runtime image의 identity를 대조한다. BuildKit SBOM/provenance의 실제 생성·보존·게시 여부를 검증하고 로컬 Docker store에서 유실된 attestation을 보존한 것으로 주장하지 않는다. 세부 build/receipt·게시 계약은 [CI_CD](CI_CD.md)를 따른다.
- Owner가 승인한 고유 `sha-<full SHA>` 또는 별도 승인된 exact version만 게시하고 tag collision을 차단한다. 기존 immutable tag를 덮지 않는다. 정상 및 직전 정상 rollback digest는 보존하며 자동 Finalizer/cleanup으로 삭제하지 않는다. rolling alias는 별도 승인·검증 범위다.
- 게시한 registry manifest digest를 대조한 뒤 exact digest로 새로 pull한다. image policy·source revision·architecture·entrypoint·readiness·Project/Task authorization/쓰기·native SQLite·restart persistence를 운영과 분리한 합성 환경에서 실제 검증한다. mutable latest만의 Pull은 검증 근거가 아니다.
- Production runtime configuration은 migration 전에 canonical URL/path를 검사하고 readiness도 DB open 전 fail closed한다. 데이터 위험 배포는 호환 backup+image digest의 복원 준비를 별도로 확인한다. 이미지 교체만으로 forward-only schema migration을 취소하지 않는다.
- credential 노출 이력과 원본 판정은 보존하고 원문 credential을 열람·문서화·복사하지 않는다. 재사용의 과거 범위별 위험 수용을 신규 source·다른 credential의 일반적 안전 판정으로 확대하지 않는다.

## 13. 주요 Threat와 대응

| Threat | 대응 |
|---|---|
| Password DB 유출 후 offline guessing | project별 random salt, memory-hard scrypt, parameter 저장/상향, password policy |
| Online guessing/KDF DoS | generic error, layered rate limit, KDF concurrency/size limit |
| Session DB 유출 | random bearer token 원문 미저장, digest만 저장, TTL/revoke |
| Session theft | HTTPS, HttpOnly/Secure/SameSite Cookie, CSP/XSS 방어, rotation |
| CSRF | exact Origin, SameSite Strict, credentialed CORS 비활성화 |
| IDOR/cross-project write | session-project binding, 모든 query의 project_id, composite FK |
| Lost update | If-Match aggregate revision과 atomic transaction |
| SQL injection | Repository only, prepared statement, structural allowlist |
| Malicious/oversized import | byte/entity/depth/date 상한, server revalidation, no formula execution, rollback |
| Excel formula/link injection | user value를 text로 강제, hyperlink allowlist, XML/Excel QA |
| Host header poisoning | trusted APP_BASE_URL만 사용 |
| Public data overexposure | direct links가 비밀이 아님을 명시, list route 미확정/비활성화 |
| 비신뢰 source의 token/package 탈취 | clean source·lock/입력 검증, 로컬 최소 registry 권한, credential 출력/이미지 반입 금지 |
| base image/의존성 공급망 변조 | base digest pin, lock/변경 검토·실제 로컬 runtime/native 검증, 보존한 SBOM/provenance |
| Mutable image로 인한 재현 불가 | 고유 SHA/승인된 exact version·digest 사용, collision/overwrite 차단, 정상·직전 digest 보존 |
| 검증 누락/다른 source의 package 게시 | 같은 source의 로컬 필수 검사·admission·build/runtime identity 대조, 실패/미검증 차단 |
| SHA 게시를 운영 반영·version 승인으로 오인 | 고유 SHA 게시·exact version/rolling 승인·운영 배포와 복원 검증을 구분 |
| 유료 기능 미지원인데 보호·attestation이 적용됐다고 오인 | remote API/run 증거와 plan 확인, GitHub Attestation opt-in, BuildKit SBOM/provenance와 구분 |

## 14. Security 검증 목록

아래는 전체 보안 검증 계획이다. W04의 생성 bootstrap, W05의 password/session·Project 보호 mutation에 이어 W07 root Task/Milestone authorization과 현재 Route inventory의 자동화·독립 QA를 **PASS**했다. W02의 cross-project FK와 W07 Project-scoped Task/Link Repository 기반도 PASS다. W20의 로컬 image supply-chain 자동화는 PASS했지만 원격 Actions/GHCR 증거 전에는 remote publish를 PASS로 간주하지 않는다. 외부 Link/Import의 실제 authorization과 운영 access log·proxy/KDF benchmark는 후속이다. [W07 근거 및 한계](W07_REVIEW.md), [W20 근거 및 한계](W20_REVIEW.md), [CI/CD](CI_CD.md)

- 동일 password의 Project 두 개가 서로 다른 salt/hash를 가짐 — W04 PASS
- Password 원문/후보가 DB, response/error/URL/DOM에 없음 — W04 PASS; server log/workbook은 NOT TESTED
- Correct/incorrect/unknown/corrupt credential unlock, dummy KDF와 bounded rate limit — W05 PASS
- Session token DB 원문 부재 — W04 PASS; wrong-project/expired/revoked/auth-version/credential-integrity mismatch 거부와 idempotent logout — W05 PASS
- Production Cookie의 HttpOnly/Secure/SameSite/Path/Domain 속성 — W04 PASS
- Create의 missing/null/cross Origin 거부 — W04 PASS; W05 unlock/logout/metadata/password Origin과 현재 Route/CORS inventory — W05 PASS
- Session 없이 Project metadata/password mutation 거부 — W05 PASS; root Task mutation — W07 PASS; Calendar/Link/Import는 후속
- Public Task UUID와 valid wrong-Project Cookie를 결합해도 Task read/write 불가, parent/link composite FK와 Repository Project scope — W02/W07 PASS
- Metadata/password의 missing·malformed·stale revision과 동시 동일 revision write — W05 PASS; Task의 missing/stale revision, 실제 동시 HTTP write 하나만 성공, create/update/delete fault rollback — W07 PASS; hierarchy/FS/import rollback은 후속
- Import size/depth/count/date traversal 상한
- Export formula/hyperlink/filename injection과 secret scan
- `.env`, SQLite, WAL/SHM, backup의 Git/image 제외
- Dependency audit, Node/native module/runtime compatibility, production security header
- PR/manual read-only token, main/release publish 최소 권한, Action SHA/base digest, commit/release tag 공간, SBOM/provenance, GHCR digest pull 및 HTTP persistence smoke

## 15. Decision Required

- D02의 앱 접속자 전체 목록 공개 정책에 맞는 운영 네트워크/upstream 접근 경계
- Readonly Project 내용에 조직 기밀성이 필요한지; 필요하다면 별도 read authorization 설계
- 조직 password 최소 길이/복잡도/rotation 정책
- Production hardware에서 scrypt profile과 KDF concurrency benchmark 승인
- Session 8시간 TTL과 동시에 여러 Project edit UX 승인
- Trusted proxy hop, application/proxy rate-limit 수치와 persistent limiter 필요 여부
- Backup encryption, 보존 기간, 복구 시 session revoke 운영 절차

D04의 GHCR private·consumer 최소 pull 권한·main/tag 보호 의도·release authority 정책은 2026-09-12 결정 완료했다. Repository admin 인증은 이후 성공했지만 private repository의 ruleset API는 현재 plan에서 403이었다. D05에서 사용자는 현재 private 요금제를 유지하고 ruleset 미강제 위험을 명시적으로 수용했다. 보호가 적용됐다고 표시하지 않으며 지정 maintainer와 문서화된 절차를 운영 통제로 유지한다. Private GitHub Artifact Attestation은 비활성으로 두고 BuildKit SBOM/provenance를 필수로 유지한다.

## 16. 근거 자료

- [Node.js Crypto: scrypt, randomBytes, randomUUID, timingSafeEqual](https://nodejs.org/api/crypto.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html)


## Issue #99 경량 비밀번호 정책

현재 1~3명 내부 운영 범위에서 Project 편집 및 Resource 관리의 **신규/변경 비밀번호**는 1~12 Unicode 문자이며 문자 종류 조합을 강제하지 않는다. Project 비밀번호는 기존 scrypt 저장을 유지한다. Resource 관리자 비밀번호는 최초 DB 자격증명이 없을 때만 환경변수를 seed로 해시 저장하고 이후 DB 값을 우선한다. 업그레이드 호환성을 위해 이전 정책에서 사용하던 16자 이상 환경변수 값은 bounded legacy bootstrap credential로 최초 로그인에서 허용하고 즉시 DB 해시로 이관할 수 있지만, 이후 UI 변경값에는 1~12자 정책을 적용한다. 변경 시 해당 Resource 관리자 세션을 모두 revoke한 뒤 호출자 세션만 재발급한다. 기존 Project와 Resource 권한 영역은 서로 독립적이다.

## Logistics Catalog Administrator (Issue #280)

물류 유형 관리 권한은 Project edit 및 Resource Catalog 관리자와 분리한 `logistics_catalog_admin` 경계다. `LOGISTICS_CATALOG_ADMIN_PASSWORD`는 신규 DB에 credential이 없을 때만 bootstrap seed로 사용하며 평문을 DB/API/log에 저장하지 않는다. 실제 credential은 scrypt hash+salt로 SQLite에 저장된다.

관리 세션은 별도 HttpOnly/SameSite=Strict cookie를 사용하고 HTTPS에서는 Secure/`__Host-` 규칙을 적용한다. 로그인과 모든 mutation은 canonical `APP_BASE_URL`의 exact Origin 검사를 수행하며 로그인은 fixed-window rate limit을 적용한다. 비밀번호 변경 시 기존 물류 관리자 세션을 revoke하고 호출자에게 새 세션을 발급한다.



## Issue #289 — Project master 관리자 보안 경계

프로젝트 기준정보 변경은 Project edit session 및 Resource/Logistics 관리자와 분리된 `PROJECT_MASTER_ADMIN_PASSWORD` bootstrap credential과 전용 HttpOnly/SameSite=Strict Cookie를 사용한다. bootstrap 값은 DB credential이 없을 때만 seed하며 원문 비밀번호와 session token은 DB·응답·로그에 저장하지 않는다. HTTPS production에서는 `__Host-` Cookie와 Secure 속성을 적용한다.

관리자 로그인은 #280 물류 관리자와 같은 bounded process-global 제한(20회/15분)을 적용한 뒤 KDF를 수행한다. 관리자 mutation은 exact Origin과 catalog revision을 서버에서 다시 검증하며 UI 로그인 상태를 권한 근거로 사용하지 않는다. 비밀번호 회전 시 기존 project-master 관리자 세션은 모두 revoke하고, 사용 중 stable code 변경과 FK parent 삭제는 fail-closed 처리한다.


## Issue #463 — readonly Milestone 대시보드

`GET /api/projects/{publicId}/milestone-dashboard`는 route security inventory의 `public-read`, mutatesState=false다. 기존 Project direct read와 같은 공개 범위이며 편집 세션·Origin·If-Match를 요구하지 않는다. query는 allowlist/단일 scalar/UUID/enum/date/숫자/개수·길이 제한으로 서버에서 검증한다. bound Project repository 조회 및 동일 read transaction을 사용하고 unknown valid filter ID는 empty-match 처리한다. 응답은 public ID와 Project 관련 최소 표시 metadata만 포함하며 credential/session/token/internal PK/SQL/stack/path를 포함하지 않는다. 응답과 오류는 no-store다.

이 조회 추가와 명시 M/M 설정은 보호 mutation의 Origin/session/revision 검증을 제거하지 않는다. production HTTPS 및 명시 내부망 HTTP 지원은 기존 공용 URL parser/cookie 정책과 [HTTP 운영](HTTP_OPERATION.md)을 유지한다. 새로운 비밀번호·권한·세션·환경 secret을 만들지 않는다.


## Issue #524 Resource Dashboard public read

신규 report/details GET 두 경로는 route security inventory의 public-read/stateless다. 서버가 canonical UUIDv4와 Project 존재를 확인하며 편집 쿠키를 읽기 권한으로 승격하거나 신규 쿠키를 발급하지 않는다. Project에 연결되지 않은 catalog ID/다른 Project Task·Milestone은 공개 selection으로 사용할 수 없다. Repository는 해당 Project Task 직접 참조 Resource, 직접 Group 참조 또는 그 Resource의 Group만 projection하고 전역 미할당 인력·Group 전체 멤버·description·내부PK/비밀번호/KDF/session/token을 DTO에 넣지 않는다.

성공과 오류는 private/no-store·nosniff·request ID이며 CORS/Origin/session/revision mutation 정책을 변경하지 않는다. same-snapshot SHA256은 권한 token이 아니라 현재 보고서의 정합성 identity다. Detail에서 source/filter/날짜/환산이 바뀌면409 stale이고 기존 KPI와 새 행을 성공으로 혼합하지 않는다. unknown scalar/잘못된 배열·날짜·페이지·selector는400, 유한 raw/cell/path/JSON 예산 초과는422다. raw query/SQL/stack/secret을 공개 오류로 전달하지 않으며 새 migration·report 저장 원장이 없다. [KPI/API 계약](RESOURCE_KPI_DASHBOARD.md)을 따른다.


## Issue #526 Group 자식 조회와 비교 범위

resource-dashboard/group-children GET은 inventory public-read/mutatesState=false이며 기존 UUIDv4+Project 존재 guard, private/no-store·nosniff·request ID를 사용한다. 상세 resourceId는 Group selector에서만 허용하며 Project 연결과 실제 해당 Group membership을 서버에서 검증한다. filtered-out valid member는 empty, 미연결/다른 Group 개인은 INVALID_SELECTION이다. Group 전체/글로벌 미배정 개인을 공개하는 API로 확장하지 않는다.

reference/excluded scope는 동일 필터 중 Milestone 조건만 제거한 해당 Project 개인 Assignment 집합이다. snapshot identity를 먼저 재확인하며 SHA는 권한 token이 아니다. group children query/page/cells/JSON은 유한 allowlist/상한으로 검증하고 초과값을 완전 합계로 절삭하지 않는다. Origin/session/revision 보호 mutation, HTTPS/명시 HTTP cookie 정책, password/secret/SQL 비노출은 불변이다. [조회 계약](API.md#issue-526-milestone-roll-up-조회-확장)을 따른다.


## Issue #527 Resource Plan public read

신규 Plan daily/day-resources/day-assignments GET 세 경로는 inventory public-read/mutatesState=false이며 canonical UUIDv4+Project 존재 guard를 유지한다. 쿠키/편집 권한 없이 같은 공개 Project 범위에서 조회하고 보호 mutation의 exact Origin/session/revision과 production HTTPS·명시 HTTP 쿠키 정책을 변경하지 않는다. Capacity R는 일반 Task 개인 Assignment 이력으로 한정하고 전역 미배정 Group 구성원·책임 참조뿐인 개인은 Plan 인력으로 공개하지 않는다. 안전 metadata에는 이름/code/분류만 포함하며 description/내부PK/password/KDF/token/SQL/stack은 포함하지 않는다.

모든 상세는 snapshot을 먼저 재확인하고 normalized filter/range/asOf/M/M 및 parent periodId/date/selector/demandScope를 검증한다. SHA는 권한 token이 아니다. stale409, malformed/foreign400, resource-day/assignment-day/matrix/JSON 예산422를 구별하며 임의 절삭이나 오류 원문 공개를 하지 않는다. Group 표시 조건은 전체 Calendar 소속을 변경하지 않는다. 성공·오류 private/no-store/nosniff/X-Request-ID와 unsupported mutation405를 유지한다. [API](API.md#issue-527-resource-plan-공개-조회)를 따른다.

## Issue #528 — 공개 읽기 POST scope query

`resource-dashboard/scope` GET은 public-read/mutatesState=false, `resource-dashboard/query` POST는 inventory `origin-public-query-read`/mutatesState=false다. POST는 검증된 APP_BASE_URL과 exact Origin을 비교하며 production HTTPS 기본값/명시 ALLOW_INSECURE_HTTP=true 내부망 HTTP 정책을 재사용한다. 편집 session이나 mutation revision 보호를 제거하지 않는다. 조회는 session 없이 허용하고 모든 응답에 private/no-store/nosniff/request ID를 적용하며 쿠키·credentialed CORS·권한 token·서버 scope ledger를 만들지 않는다.

POST는 실제 UTF-8 byte1MiB, content-type/charset/content-encoding, strict object/selector/filter/UUID allowlist와 raw source ID5000/8000 상한을 검사한다. unknown/foreign selector는400, 원본 fingerprint와 환경 M-D 정책 변경은409이며 문법 정상인 descriptor의 foreign 의미 검사보다 stale을 먼저 판정한다. 원본/계산/직렬화 한도는422, 전송 한도는413이고 부분 scope를 완전한 결과로 반환하지 않는다. dataSnapshotId/snapshotId는 최신 데이터 비교용이며 authorization token이 아니다. Project 연결 Catalog만 fingerprint/enrichment하고 SQL/password/session 원문을 공개하지 않는다. 실제 원장 변경과 protected mutation denied/no-cookie/no-mutation 회귀는 [TEST_PLAN](TEST_PLAN.md)을 따른다.


## Issue #529 Excel Resource report opt-in 보안

기존 origin-if-match-read Export의 exact Origin·strong If-Match·실제 UTF-8 stream8KiB·readonly/no session 정책은 유지한다. source raw fingerprint/Calendar/Catalog/Project와 actual 대상 range/asOf/환산값·출처·provided 여부를 같은 read transaction에서 검증한다. 과거 raw source 또는 scope-bound current snapshot 불일치는 Export412로 전체 실패하며 fresh Project GET으로 이전 context를 대체하지 않는다. 요청 shape400, body413, 계산/row/cell/XML/ZIP 예산422를 구별하고 ID/시트/문자열을 절삭하지 않는다.

opt-in Workbook 전체 typed 입력(snapshot/legacy workload/Stage/Resource bundle)의 XML1.0 불허 문자·U+FFFE/U+FFFF·unpaired surrogate는 JSON escaping 이전에도 검증해 EXPORT_UNSUPPORTED로 전체 실패한다. tab/LF/CR와 유효 supplementary Unicode/=+-@ 원문을 보존한다. 신규 시트당50000/전체150000행·1000000실제셀·opt-in 전체XML32MiB/ZIP16MiB의 사전/최종 actualbyte 검증은 legacy opt-in 없는 파일에 적용하지 않는다.

신규 Resource Report에만 validated APP_BASE_URL parser에서 만든 canonical `/projects/{publicId}` external hyperlink relationship 1개를 허용한다. writer는 server-only canonicalProjectUrl만 받고 request에 URL 필드는 없다. Task/user URL·credential·query·fragment·secret은 relationship target으로 만들지 않는다. Password/hash/session/Cookie/internal SQL/DB ID를 보고서·오류·로그에 추가하지 않는다. 성공/오류 private,no-store/nosniff/no-cookie와 UUID filename은 유지한다. [API](API.md#issue-529-resource-보고서-excel-opt-in)를 따른다.

## Issue #530 공개 조회와 편집 권한 통합 회귀

Resource GET의 Project UUID 공개 읽기, query POST의 exact Origin, Excel POST의 exact Origin·strong `If-Match`와 보호 Task mutation의 edit session을 실제 HTTP로 각각 확인한다. 공개 읽기와 Export는 edit session 없이 허용한다. `private, no-store`는 응답 cache 정책이며 private Project authorization 모델을 뜻하지 않는다. 현재 별도의 private Project 모델은 없고 공개 링크 보유자의 읽기를 차단하는 신규 권한을 이 회귀에 추가하지 않는다. 조직 SSO/reverse proxy 접근 통제는 해당 운영 환경의 별도 검증이다.

회귀는 foreign Project ID 거부, stale report/export 실패, 조회/Export 전후 canonical snapshot 불변, 쿠키 발급 없음과 Workbook 내 credential 필드 없음·서버 생성 Project hyperlink를 확인한다. 합성 admin/edit password는 disposable test instance의 fixture에만 사용하며 운영 secret이나 SQLite 파일을 게시하지 않는다. 신규 session/token 저장소·Origin 예외·권한 우회는 없다.

## Issue #615 — 공정 catalog 권한·동시성

공통 catalog 읽기/쓰기 및 standard diff/apply는 기존 Project Master admin cookie/session을 요구한다. Project edit cookie로 관리자 권한을 얻지 못한다. mutation은 정확 Origin + strong If-Match(process catalog revision)을 요구하고 body 대기 이후 IMMEDIATE transaction에서 관리자 만료/폐기·revision을 재검증한다. catalog 조회/오류에도 `Cache-Control: private, no-store`를 사용한다.

Project context는 현재 direct-link public readonly 정책을 적용한다. 존재하는 Project는 edit cookie 없이 readonly context를 읽고 유효한 Project edit session이면 permission=edit다. 이 API가 새로운 private Project 모드를 도입하지 않으며 public ID+정확 선택 triple로만 데이터를 제한한다. Project mapping은 edit session/Origin/strong If-Match(Project revision) + body processCatalogRevision을 transaction 안에서 검증한다. foreign Project process·다른 BU/product/site occurrence·다른 occurrence WorkArea를 거부하고 실패 시 전체 rollback한다. 공통 admin 권한으로 Project edit 권한을 대신하지 않는다.

미인증401, Origin403, 참조/활성/분류 충돌409, stale revision412를 구분하며 일반500으로 FK 원문/SQL/비밀값을 노출하지 않는다. UUID/허용 필드/검색 길이/limit/JSON body 크기를 제한한다. 비활성 기존 참조는 보존하고 신규 참조만 거부한다. 관리자 비밀값·세션·실제 DB/log를 Git/Issue/PR에 기록하지 않는다. 운영 TLS/proxy 검증은 별도다.

## Target write authority (#616)

GET Target and usage follow the Project logistics read policy. Create/PATCH/DELETE requires the existing Project edit session, exact trusted Origin and strong If-Match; checks repeat inside IMMEDIATE SQL transaction after request body await. Composite project FKs and process/WorkArea FK reject foreign instances. Shared instance memberships never elevate Project edit permission to global catalog admin. Unsupported lossy Template/JSON paths fail closed. Target mutation, inline instance creation and Project revision commit or roll back together. Generic Project auth/Origin/revision policy and historical F2 service tests passed on v0.108.0 Main #2710.1/Release #167.1; dedicated Target HTTP 401/403/409/412, bad ETag, malformed/oversize, rollback tests are newly added in #672 and **NOT TESTED until its exact-Head PR CI**. Product API and authorization policy remain unchanged.

## #616 versioned Template graph security

Template 저장은 유효한 소스 Project edit-session/strong revision을 확인한 transactional source snapshot에서 F1 occurrence/WorkArea와 F2 typed instance/Target 관계를 수집한다. Template 생성 시 common catalog를 수정하지 않는다. Instantiate는 기존 Origin/create rate limit과 새 Project atomic write를 재사용하며 BU/Product/Site triple·global occurrence/WorkArea·typed member ID를 서버에서 재검증한다. 부재, 중복, 외부 공정, unsupported graphVersion은 409로 전체 rollback한다. Legacy Template은 무그래프 호환, schedule-only JSON 1.1은 Target이 있으면 기존 409 차단 유지.

## Issue #620 — Target 보고 조회 신뢰 경계

Resource–Target 보고는 기존 Project public UUID read를 재사용한다. 별도 private Project 모델이나 조회용 edit password 요구를 추가하지 않으며 Project 편집 세션을 master 관리 권한으로 확대하지 않는다. 기존 protected mutation/admin의 session/Origin/strong If-Match 및401/403은 그대로다. 조회는 `private, no-store`·nosniff이며 Task/Target/기준정보나 revision을 변경하지 않는다.

Target/member/binding·공정 매핑·관련 master 이름/active는 동일 read transaction의 fingerprint에 결속한다. report/detail/drill에서 stale source 또는 현재 Target 참조 변경은409로 거부한다. `exactAssignments`의 출처 제한을 공동담당자의 다른 Assignment로 확대하지 않는다. Target/member 필터의 서로 다른 binding 혼합, 같은 kind의 다른 member type/instance 혼합을 금지한다. canonical public ID를 사용하며 내부 PK·다른 Project Target/instance·글로벌 미할당 Resource/membership을 응답하지 않는다.

새 조건 없는 기존 보고 호환을 유지하고 unknown/cross-project 선택은400, fan-out/cell/응답 예산 초과는422로 전체 거부한다. 오류에 SQL/stack/secret을 포함하지 않으며 부분총계를 완전한 결과로 반환하지 않는다. 전체 Project 참고는 현재 Project 안의 명시 범위이며 다른 Project 데이터 접근 권한이 아니다. [API](API.md), [R2 검증 원장](exec-plans/active/ISSUE_620.md)을 참조한다.
## Issue #621 — Resource Target 조회·정확 Assignment 수정 경계

Target 계층·비교·필터·헤더 상세는 기존 공개 Project read/Resource 보고 scope를 사용하며 저장 권한이나 revision을 변경하지 않는다. #528 exactAssignments source 제한은 Target 조건과 교집합으로 전달하고 공동담당자 전체로 확대하지 않는다. 서버 총계·참고 scope·snapshot 검증과 bounded report 오류를 유지한다.

Assignment 수정은 기존 Task assignments PUT의 optional `editAssignmentId`로 요청하며 기존 session·Origin·strong If-Match·catalog revision을 그대로 적용한다. Project/Task/resource에 속한 정확 Assignment를 검증한 뒤 선택 row만 갱신한다. 다른 Task/Project·Group·가상 Target 헤더·잘못된 ID/기간/allocation은 원자적으로 거부한다. 기존 generic 교체의 의미를 우회하거나 권한 없는 보존/수정 경로를 만들지 않는다. 공동담당자의 allocation=null·비활성/legacy 값은 조회상 원본이며 해당 exact 수정의 대상이 아니다.

readonly/401/409/412·pending/dirty·응답역전에서 기존 Editor 초안·취소/재조회 guard를 사용한다. Client 표시 상태는 서버 authorization 근거가 아니며 저장 후 report는 최신 canonical snapshot 또는 명시 stale다. 실제 실행 범위는 [#621 Work Packet](exec-plans/active/ISSUE_621.md)에 기록한다.

## Issue #785 — Zod 운영 의존성 보안 패치 (2026-10-24)

[GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)는 Zod의 과도한 컬렉션 검증 시 메모리 고갈 위험(High, 취약 <4.6.6, 최초 패치4.6.6)을 기술한다. PR #787 [Full #3192.1](https://github.com/planner77/masterGantt/actions/runs/40028478592)에서 기존 정확 `zod@4.6.2`로 `npm audit --omit=dev` 실패. 실행 환경이 제시한 안정 패치 `4.6.7`을 정확 production dependency와 npm lock registry/SRI에만 적용한다. `npm audit fix --force`, 검사 skip/Ruleset 약화 금지.

과거 SVAR/Gantt의 `package-original.snapshot.txt`와 `package-lock-original.snapshot.txt`는 수정하지 않는다. `capture-install.ts`가 기존 정확 Next security 예외 외에 `approved-zod-4.6.7-lock.json`의 정확 Zod metadata만 메모리에서 원본으로 정규화하고 모든 다른 차이를 거부한다. 새 HEAD의 실제 npm ci/audit, 원본 Zod parser/보안·history capture/전체 Vitest, E2E8, Docker/QA/Owner는 별도 검증 대상이며 CI 시작 전 NOT TESTED.


## Project Issues 권한·논리 삭제 (#838–#840 / #846)

**현재 권한 변경 (#854; #846 당시 POST edit session 정책 대체)**: POST(신규 등록)은 **Project 조회 권한**만 필요하며 edit session은 요구하지 않는다. 공개 Project의 읽기 전용 방문자도 등록할 수 있고 비공개 Project는 기존 session-based read gate가 필요하다. Origin + strong If-Match 및 transaction read-grant/revision 재확인은 유지한다. PATCH/DELETE(보호된 Issue 변경·삭제)는 **각 Issue의 개별 scrypt 비밀번호**가 기준이므로 해당 Project 편집 세션만으로 우회할 수 없다. 공개 Project의 읽기 전용 방문자는 정확한 Issue 비밀번호로 해당 Issue만 편집 가능하고 다른 Task·Resource·Project 데이터는 변경 불가. 비공개 Project는 Issue 비밀번호 전에 기존 read gate를 통과해야 하며, 변동 중 잠김 전환도 mutation transaction에서 검증한다.

신규 Issue의 verifier는 랜덤 16-byte salt + scrypt(N=32768,r=8,p=3,32-byte) KDF 저장; 원문/복호화 가능한 암호를 저장하지 않고 시점 안전 비교와 서버 KDF 동시성 제한을 사용한다. 8~128자/512-byte 제한, strict input allowlist, JSON 16KiB, Origin/CSRF, rate-limit(인스턴스별 global 100/15분, Issue별 10/15분), requestId/보안 에러 감사(No secrets)를 적용한다. 다중 App replica 배포 시 in-memory limiter는 별도 인스턴스 간 공유하지 않으므로 프록시/중앙 제한 또는 single-writer 배치를 권장한다.

현재 프로젝트 비밀번호 입력은 신규 Issue 비밀번호의 제어문자·512-byte 제한을 적용하지 않는다. 기존 `parseUnlockProjectInput`의 well-formed Unicode/최대 1024-byte 계약을 재사용하므로 이전에 허용된 탭·줄바꿈/다국어 프로젝트 비밀번호도 인증 가능하다. 오직 **신규 Issue 암호**에 강화된 no-control 정책을 적용한다.

레거시 `credential_state=UNSET` Issue는 default password/claim 허용 금지, 관리자 명시적 `/credential` 초기 설정만 가능. Project edit session + 실제 Project 비밀번호(별도 KDF 재검증) + revision 일치 필요. 분실 시 RESET도 동일 수단만 제공하며 `project_issue_credential_audit`에 action/sessionId/requestId/time을 기록한다. 관리자라 해도 Issue 내용 PATCH/DELETE bypass는 불가. credential version/비밀값 snapshot을 KDF 후 transaction에서 다시 확인해 재설정/삭제 경합을 막는다.

`DELETE`는 `project_issues` 행을 삭제하지 않고 lifecycle_state='DELETED', deleted_at·updated_at을 설정. 전체 목록/검색/summary/KPI에서 삭제 상태 필터를 공통 적용한다. Task·Resource 원본 FK 삭제는 해당 Issue 연결만 NULL, 이름/설명 보존. Project 자체 삭제/백업은 이전처럼 ON DELETE CASCADE를 따른다. 삭제 Issue 재열람/일반 복구/credential reset 경로는 제공하지 않는다.

Issue 내용 텍스트는 HTML 실행 없이 React escape하며 본문 raw URL은 그대로 저장한다. 폼에서 별도 링크 미리보기는 제거했다. 일반 링크 렌더링을 다시 도입할 경우 http(s) 프로토콜/rel=noopener noreferrer 및 XSS 음성 검증 필수. no-store, scoped project read grant, If-Match CAS, DTO에 salt/hash 미포함, 로그에 원문/해시/입력 body 미기록을 유지한다.

### #849 업무 상태 변경의 인증·삭제 보호

상태 변경(등록/진행 중/완료)은 다른 Issue 본문 변경과 동일한 보안 mutation이다. #846 개별 Issue 비밀번호(또는 Project 편집 권한자의 별도 credential initialize/reset)·private Project read gate·Origin·strong If-Match·credential 재검증·request ID/rate limit을 우회하지 않는다. 업무 `issue_status`와 논리 `lifecycle_state`는 완전히 독립이고 DELETED는 모든 보통 조회·상태별 KPI에서 제외된다. 구 `completed`와 완료일을 호환 유지하되 API 입력 모순은 400, DB 직접 쓰기 모순은 0034 trigger에서 실패한다. 새로운 상태 선택으로 Task/Gantt 또는 Project 수정 권한을 부여하지 않는다.


### #854 공개 조회자 Issue 등록 보호

- 새 Issue는 등록 시 비밀번호+확인이 필수이며, 개별 salted scrypt verifier만 보관한다. 등록만으로 Task/WBS/Resource 편집 세션이나 보호 Issue의 PATCH/DELETE 권한을 취득하지 않는다. 기존 Issue 비밀번호 초기 설정/재설정은 Project 편집 세션과 현재 프로젝트 비밀번호 모두 요구한다.
- POST는 정확 Origin/CSRF, 16KiB bounded JSON, 입력 allowlist, strong If-Match, 프로젝트 read gate 및 SQLite IMMEDIATE transaction에서 Project visibility/revision/Task·Resource scope를 재검증한다. 공개/비공개 전환 경합에서도 등록 권한을 재검증한다.
- 단일 앱 인스턴스 기준 공개 Issue 등록은 global 120/15분 및 Project별 20/15분 공유 budget. Rate Limit은 조회 권한 검증 이후 인증 비용 이전에 소비하고 429 ISSUE_CREATE_RATE_LIMITED/Retry-After를 돌려준다. IP attribution 신뢰 경로가 확보되지 않아 클라이언트별 분리를 가장하지 않으며, 위조 가능한 X-Forwarded-For는 거부한다. 다중 인스턴스·reverse proxy 환경의 추가 보호는 신뢰된 ingress 공통 limiter/운영 권한 승인 과제로 남긴다. [작업 계획](exec-plans/active/ISSUE_854.md).

## Issue #342 — 국가 Catalog 관리자

기존 Project Master admin session을 재사용하며 Project edit-session은 Catalog 권한이 아니다. Preview를 포함한 POST/PATCH/DELETE는 exact Origin·strong If-Match를 요구한다. body 읽기 후 transaction에서 session expiry/회수/revision을 재검사한다. JSON duplicate keys·잘못된UTF-8·CSV closing quote 뒤 문자·unknown/null 필드를 전체 거부한다. Preview token은 파일 원문/format/대상/catalog revision/session/최대10분 만료를 결속하며 Apply 시 재검증한다. 출처 URL은 credentials 없는HTTP(S) 문자열만 저장하고 runtime fetch/명령·수식 실행은 하지 않는다. 상세 한도는 [API](API.md)의 #342 계약을 따른다.

## Issue #866 — Phase C 국제화의 신뢰 경계 (2026-11-05)

locale과 화면 번역은 authorization이 아니다. Project edit session, 공용 관리자 세션, private read grant, Origin/CSRF, strong If-Match·revision/CAS 및 Issue별 credential 검증을 그대로 사용한다. 관리형 translations는 기존 owner CRUD 안에서 검증하고 시작 revision과 함께 보존한 초안은 401/412·목록 갱신 뒤 stale 저장을 허용하지 않는다.

사전 key는 앱 소유 고정 문구·고정 label에 제한한다. 사용자 이름·Issue 본문·URL·사람 이름은 opaque parameter로 React text escape하며 자동 번역/HTML 실행하지 않는다. 오류는 검토된 key/code와 기존 계약상 안전한 domain detail를 보존하고 unknown 예외는 화면별 fallback으로 처리한다. 임의 server message를 신뢰된 고정 문구로 승격하거나 validation detail를 일괄 generic 처리하지 않는다. 알림 descriptor·복사에도 code/requestId allowlist를 유지하고 password/session/token·원본 요청 body를 추가하지 않는다. 언어 저장용 localStorage는 비밀 저장소가 아니다. [Phase C 설계](I18N_PHASE_C.md) 및 기존 보안 정책을 함께 따른다. HIGH / OWNER_MANAGED의 로컬 Agent PASS는 독립 인간 QA 또는 Owner ACCEPT가 아니며 새 Head 원격 검증은 NOT TESTED다.


## #866 — Localized error-message provenance (C004)

Never promote unknown API `error.message` to an internationalization key merely because it matches a static dictionary string. Country-calendar preserves opaque server messages and validation row/path context as escaped React text while translating only app-authored feedback. WBS transport maps approved error codes and HTTP statuses to fixed display strings; `safeApiError` uses an exact approved code/message pair for domain-specific text and generic known-code/context fallback otherwise. No change to Origin/CSRF, authorization, revision CAS, 401/412 recovery, DB, transport, logs or request bodies. See docs/I18N_PHASE_C.md and provenance tests.


## Issue #866 C005 — 오류 코드 사전의 직접 소유 키와 출처

신뢰되지 않은 응답 code를 고정 안내 사전에 매핑할 때는 `Object.hasOwn`으로 명시 등록한 키인지 확인한다. `__proto__`/`constructor`/`toString` 등 상속 속성을 승인 메시지 배열·번역 key로 사용하지 않는다. 승인 domain message는 정확한 code/message 쌍에만 허용하며 알 수 없는 code는 화면별 고정 fallback을 사용한다. WBS의 HTTP401/403/409/412 우선순위와 Import warning 원문 code/path는 유지한다.

국가 캘린더는 서버에서 실제 받은 문자열·검토된 field/row 상세를 opaque React text로 보존한다. 메시지가 없는 오류의 앱 소유 fallback은 현재 언어로 번역하며, 동일한 글자라는 이유로 서버 원문을 번역 key로 승격하지 않는다. 이 경계 검증은 인증·Origin·CAS·전체 오류 소비자의 보안 감사 또는 새 Head Trusted/Owner 승인 PASS가 아니다. [실패·보완 근거](ISSUE_866_FAILURE_ANALYSIS.md)의 C005를 따른다.

## Issue #922 — Next.js 16.4.6 보안 수정

16.4.2 설치가 [공식 보안 권고](https://github.com/vercel/next.js/releases/tag/v16.4.5)의 영향 범위에 포함되어 Phase A의 production build와 admission이 차단됐다. npm audit의 안정판 수정안인 [16.4.6](https://github.com/vercel/next.js/releases/tag/v16.4.6)으로 `next`, `@next/env`, 8개 SWC 패키지를 고정한다. #762의 과거 잠금 승인 자료와 Core 캡처는 기존 상태로 보존한다. 현재 캡처 검증은 16.4.6의 전체 정확한 잠금 기록을 대조한 뒤 역사적 데이터와의 strict 비교를 수행한다. 재검증 방법과 원래 실패는 [Work Packet](exec-plans/active/ISSUE_922.md#f922-002-보안-패치-재작업) 및 [실패 원장](ISSUE_922_FAILURE_ANALYSIS.md#f922-002--nextjs-보안-경고로-공통-빌드와-admission-차단)에 있다.

## Issue #892 — 고정 UI 번역 게시 권한

Project Master 관리자 세션만 초안·이력과 번역 변경에 접근한다. 명령은 exact Origin, rate limit 및 strong `If-Match`를 요구하며 SQLite 트랜잭션에서 세션·revision·서명·내용을 다시 확인한다. 공용 경로는 현재 static manifest와 호환되는 게시 문자열만 제공한다. 초안, 관리자 정보, 감사와 도메인 원본은 공개 응답에서 제외한다. 단축키와 변수의 실제 동작은 고정하며 문구는 React text로 렌더한다. [관리 계약](I18N_OVERRIDES.md)
