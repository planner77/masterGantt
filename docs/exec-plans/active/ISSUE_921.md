# Issue #921 — Issue 설비·유형 선택

## PLAN / REUSE_REVIEW (2026-11-15)
- 원본: https://github.com/planner77/masterGantt/issues/921 및 최신 댓글6895025413. 이전 등록 전용 문구의 종료점은 현재 Owner 구현 요청으로 대체한다. 이전 draft는 검증 근거가 아니다.
- baseline/main/base: 5d840bd99d62ddbc8a74352fcc1362de8cacbf37, branch local/issue-921, 격리 checkout /home/planner/Dev/masterGantt-921. 원 checkout의 compose 수정·untracked 산출물 보존.
- risk_level=HIGH: SQLite migration/권한/공유 DTO/Task handoff. 요청 종료점: 필수 검사 모두 PASS→일반 main FF Push→정식 GHCR/digest smoke→FINAL/수동 종료 위임. 운영 배포는 요청 없음(N/A).
- current_version=0.147.1; 예정 version=0.148.0(새 기능 minor), 정식 게시 승인=현재 Owner 요청9, rolling/latest는 별도 승인 없음.
- manager/implementation/docs=현재 Codex 단일 writer; 별도 agent 없음. qa_method=OWNER_MANAGED_LOCAL; independent_qa=N/A(별도 독립 검토 미실행). writable=Issue DTO/service/handler/공통 UI/CSS/i18n/신규0040/설비 삭제 guard/기존 영향 테스트/관련 문서. 기존 migration 및 사용자 변경은 read-only.
- REUSE_DECISION=EXTEND; Owner 근거=Issue 본문4 및 현재 요청3. 기존 dialog/Markdown/Issue credentials/revision/read gate, LogisticsService.getTaskLogisticsLinks/getLogisticsDto 및 Catalog repository 재사용. 설비군=logistics_equipment_types.code; fleet는 개별 UUID1개. 신규 master/계산 규칙/Task writer 없음.
- 삭제 정책: 명시 UUID/code 관계의 FK NO ACTION/RESTRICT, hard-delete 409 guard; soft-deleted Issue도 이력 참조 유지. Project 전체 삭제 cascade 허용. 기존 inactive 선택 보존, 신규 inactive 선택 금지. Catalog에 설비0 유형도 선택 가능. 공개 projection은 글로벌 usageCount를 제외한다.
- TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 기존 project-issues server/E2E, Task logistics 직접/상속/legacy, #726 E2E, migration/backup/restore를 확장·유지. #854 handoff 응답역전, #869 scroll/열, #885 Markdown, #891 툴팁/resize, #917 nullable 및 #866 locale 소비자를 선정한다. 기존 timeout/retry/skip/고유 assertion은 완화하지 않는다.
- 원장 조사: ISSUE_LEDGER/REGRESSION_INDEX.* 및 #854/#869/#885/#891/#917/#726 원본 조사. 과거 CI는 현행 실행 지침 아님. #891 생성물/source drift·준비 API 지연 실패, #917 upgrade/DB graph 보존, #854 delayed canonical handoff를 회귀에 유지.
- required: version/discovery/docs/ledger, typecheck/lint/full Unit+Integration/build, 영향 Chromium(5폭/3언어/125% 상당/keyboard/error/stale), migration39→40/fresh/reapply/실패rollback/FK/backup/restore/restart, Docker/API/SQLite, same-source fast/targeted/docker/admit. 실제 결과 전부 NOT TESTED.
- source fingerprint/fixture/lock/environment: 최종 실행기에서 수집. Node22.14.0/npm11.10.0/Docker29.8.0 관측; npm ci 격리 설치 완료. dependency 변경 없음.
- required_docs: DESIGN/REQUIREMENTS/API/DB_SCHEMA/PROJECT_ISSUES_USER_GUIDE/TASK_EDITOR/UI_UX_GUIDELINES/LOGISTICS_DOMAIN_DESIGN/TEST_PLAN/CHANGELOG/본Packet/원장/Regression Index. ARCHITECTURE(관계 read model 설명), SECURITY(권한 불변), I18N(표시/ID 보존) 영향 검토. 원격 CI/PR/자동 Finalizer=N/A(Owner 금지).
- 未완료/UNKNOWN은 Push/Publish/Close 차단. #911 live Actions/rules/actor 권한은 Push 직전 재조회. issue_comment_writer=manager, allowed=PLAN/STATUS/EXCEPTION/FINAL.

## AC→검증 계획
AC1: 공통69rem viewport cap/기존높이·스크롤·열·MDX를 기존 geometry 사례 확장.
AC2/3: catalog code + individual UUID 혼합/동적 all/유형0개/중복제거/비활성 및 삭제 guard를 server+UI roundtrip.
AC4: canonical direct/inherited/legacy effective ID 최초1회, Task/locale/refresh/오류 시 draft 보존·복구를 기존 handoff 확장.
AC5: strict parser·legacy POST/PATCH·foreign/invalid/inactive/oversize·read/private/origin/credential/CAS/원자성.
AC6: 기존 migration bytes 불변·Issue/credential/audit/Task 보존·native runner upgrade/reapply/실패rollback/FK·SQLite backup/restore.
AC7: 최종 exact source 로컬 runner/admission·Docker·문서/원장·live gate·GHCR smoke. 미실행은 PASS 아님.

## 구현 후보 427d9ef6 이후 검증 준비
- 427d9ef6 clean fast01은 TypeScript5오류로 FAIL. source/환경 stable이며 후속 공통 Unit/build는 미실행이다. 타입 교정 후 새 source에서 전부 재실행한다.
- 영향 계획48개 테스트파일(Chromium13spec), unknown0/missing0. shared fixture 변경은 회피하고 해당 Issue spec의 options mock만 확장했다. 실제 저장·Task 직접/상속/legacy는 #726의 isolated HTTP/SQLite 경로에서 검증한다.
- 문서 UPDATED: DESIGN/REQUIREMENTS/API/DB_SCHEMA/ARCHITECTURE/Issue guide/Task editor/UI UX/logistics domain/TEST_PLAN/CHANGELOG/본 Packet/원장/인덱스.
- SECURITY=N/A(기존read/credential/admin/Origin/CAS 경계 유지; 신규 projection 상세는API에명시). LOGGING=N/A(기존no-store/requestId/정제 오류 gateway 유지, 원문/비밀번호 logging추가없음). I18N_PHASE_A/B/C=N/A(고정ko/en/vi와기존displayName fallback 적용, ID/code/locale 저장정책불변). IMPORT_SCHEMA/IMPORT_EXPORT/VBA_EXPORT=N/A(Issue 및신규선택을copy/export하지않음). SCHEDULING_ENGINE/GANTT_ADAPTER_ADR=N/A(일정/Core2.7.3 변경없음). CI_CD/DEPLOYMENT=N/A(기존수동게시/복구CLI재사용,운영배포미요청).
- Installed SVAR2.7.3와 공식 Editor guide(https://docs.svar.dev/react/gantt/guides/ui-layout/editor/) 대조: Task Editor Core/PRO로 Issue 저장 모델을 대체하지 않음. Next16.4.2 route handler guide의 async params와 WebResponse 규칙을 따른다.

기존42rem이하 media의 전체 gutter1rem(양쪽0.5rem)·padding0.75rem을 유지한다. 데스크톱은기존양쪽1rem과69rem상한을쓴다. UI는유형code/설비code·모델·활성상태를표시하고명시적설비재조회가수동draft를보존한다.

## 최종 후보 전 집중 교정 결과
- SCOPED unit10:3files90PASS; unit11:1file22PASS(0040 실제 혼합 선택·Issue 비밀번호의 native backup/격리 restore/restart 포함). 최초failfast02의8개소비자 기대값을교정하고보안inventory의명시expected도등록했다. 이결과는새source전체검증을대체하지않는다.
- Chromium별도진단: e2e02 오류복구1PASS/geometry1FAIL, e2e03 실제mixed/Task/DB/15geometry1PASS(34.7초). source/browserworktree·수정oracle차이를보존한다. 원인F921-010은작은화면의기존gutter이고제품CSS상한은완화하지않았다.
- 최신selector는유형code/설비typecode·활성상태와명시조회버튼을제공한다. 조회버튼및locale변경후선택보존을기존오류복구case로확장했다. ProjectCopy는Issue/선택관계0건임을원본보존과함께검사한다.
- 최종검증은다음clean commit의fast/targeted(영향Chromium13spec)/Docker/admit결과로판정한다. 이후source를변경하지않고실제최종근거는GitHub Issue STATUS/FINAL에추가한다. 앞의NOT TESTED/미게시상태는각기록작성시점의사실이다.

## 2026-11-16 최종 재작업 source/환경 고정
- 7cf0469b의공통fast03=322파일4022PASS/기존opt-in3SKIP/type/lint/build/source·env stable PASS, Docker01=실제OCI/runtime/API/SQLite/restart PASS. local index4e8aff3d8cf070d1243657eeb745fd080654846008615772c2ace0c0d0a96f2c는미게시다.
- targeted01은빈사전HTML출력으로BLOCKED, targeted02는영향Unit527PASS·Chromium90중35PASS/1FAIL/1중단/53미실행이며dependency audit도BLOCKED. 이source는전체PASS아니며Push/게시금지다.
- F921-013/015: source미준비/실패현재대상은미확인으로표시하고재조회중details DOM을유지하여펼침·선택/초안을보존한다. 제어만disabled다. 서버회귀에실제복합FK(타Project)/중복PK/미등록type FK/scope trigger거부단언추가;집중22PASS.
- F921-014 실제합성복구6단계PASS:이전df146825/0.147.1 exact indexa87b9a3e2157aae2e5bb4e8f4a84bc2ba03c19d59e1fc01e3b446a200121f54a + 새40 image. 암호화온라인backup39/restore→40/credential·혼합저장/restart/40암호화restore/구image40거부/39호환image rollback. backup I921-before-40-S8PsYX,after I921-after-40-S8PsYX. 운영DB/실배포/offhost를검사하지않았다.
- 최종후속commit은새격리worktree /home/planner/Dev/masterGantt-921-final에npm ci로설치한다. 공통fast 완료후targeted, 그후Docker/admit를순차실행한다. 테스트/검증guard/timeout/retry/skip예외는변경하지않으며snapshot실행중원본Vitest를병행하지않는다. 이전관측은원장에남기되최종same-source PASS로전용하지않는다.
- 최종source는기존raw source/fixture/lock/설치전후지문과actualexit/count로판정하고관련private복구tool도그source이미지로재실행한다. `admission.publishAllowed`와현재live GitHub gate 전에는Push/GHCR/종료금지. 최종실행근거는Issue STATUS/FINAL에정확SHA/digest로누적한다.

## F921-017 후속 최종 검증 위치

96a9e38f의공통full/type/lint/build PASS 및엄격snapshot설치5hash동일을검산했다. 다만90Chromium중38PASS/2폭기대FAIL/1중단/49미실행으로전체BLOCKED이며Docker/게시후속은실행하지않았다. 기존#891의Task폭1120/모든높이검사를유지하고Issue폭736×1.5만갱신한다. 후속clean source는새worktree /home/planner/Dev/masterGantt-921-verified에npm ci후fast→targeted→Docker/6단계합성복구→admit를순차실행한다. 이전결과를새sourcePASS로승계하지않는다.


## 2026-11-28 재개 / 최신 main 통합 / #897 검수 인계

- Owner 요청: #921 분석·설계·구현·정식 GHCR 게시·조건부 수동 종료. 본문의 등록 전용 종료점은 후속 구현 요청/댓글로 대체됐다. 운영 배포는 요청되지 않았다. version=0.148.0, 고유 SHA 및 exact 0.148.0 / annotated v0.148.0 승인; rolling/latest는 승인 범위 밖이다.
- 최신 baseline/main=53194713caf5a26dbc29327bdbd629db3eb95674. 이전 후보2b5b7c8f의 변경과 최신 Next16.4.6 보안 수정·#922 검증 도구를 새 local/issue-921-20261128 worktree에서 통합한다. 원 checkout/기존 후보와 원시 증거는 보존했다. package/lock은0.148.0과최신의존성을동시에유지하고, 회귀 인덱스는 main 원본순서 뒤 #921을 append한다. 기존 migration1..39 bytes 불변.
- execution_mode=SINGLE; manager/implementation/docs=현재 Codex, spawn_count=0, maximum_live_children=0. 높은 결합도의 DB/인증/선택 초안/Task handoff를 단일 writer로 검토한다. 독립 QA 미실행(N/A); qa_method=OWNER_MANAGED_LOCAL. 실제 모델/effort는 세션이 노출한 범위만 기록하며 별도 모델 실행을 주장하지 않는다.
- REUSE_DECISION=EXTEND 재확정: 기존 Issue dialog/credentials/CAS/read gate, LogisticsService의 effectiveEquipmentIds, Catalog repository, migration runner, #896 captureSyntheticUiEvidence와 기존 Playwright fixture를 재사용. TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 기존 높이/Task 폭/설비 nullable/다국어/보안/복구 단언 유지. 별도 selector master/preview 체계/원격CI 없음.
- 최신 installed Next16.4.6 route handler 문서와 async params 계약을 확인한다. SVAR Core2.7.3는 변하지 않으며 Issue는 app-owned form/DB다. UI 스킬의 keyboard/focus 권고를 기존 modal Tab trap과 summary/checkbox 실제 흐름에 적용한다.
- 검증은 최신 source/lock/환경에서 workflow fast→targeted→docker→admit 순차 수행한다. 이전96 source의4022PASS와폭회귀실패는 새 source의 PASS로 승계하지 않는다. UNKNOWN/missing0 및 모든 필수 검사 성공 전 Push/게시/종료 금지. 원격 live Actions=false, actor Push=true, active deletion/non_fast_forward를 재개 시 조회했고 Push 직전 다시 조회한다.

### UI_EVIDENCE_CONTRACT / #897 로컬 UAT 시범

| AC/계약 | 기존 테스트와 실제 수집 | 판정/남은 범위 |
| --- | --- | --- |
| AC1 공통69rem·gutter·본문 overflow | issue-726-task-logistics.spec.ts의 #921 실제HTTP/SQLite 흐름: 5폭×ko/en/vi canonical v2 PNG/geometry/fixture/flow와 DESIGN 수치 연결 | 실제 실행 전 NOT TESTED. 등록/수정 공통·높이/MDX는 기존 project-issues와 task-editor-persistence 회귀 유지 |
| AC2~4 유형code/개별UUID/Task effective 최초1회/수동draft | 같은 테스트의 직접+상속+legacy4UUID와유형2/개별4 혼합·locale 동일DOM·POST·동적추가·all→개별→none·PATCH | 수집flow는 그 시점까지 완료한 단계만 PASS; 최종 test 결과는 Playwright report 별도 대조 |
| AC5~6 권한/무손실·복구 | 기존 server/HTTP/migration/backup/restore와Docker실행 | PNG가DB/보안성공을대체하지않음 |
| #897 Owner 로컬 UAT | 같은 최종 source/digest의 localhost·분리합성SQLite와 manifest를 인계 | Owner 실제조작/결정은 NOT TESTED. 자동PASS나종료위임을UAT_ACCEPTED로변환하지않음. 실제수용/REWORK후FINAL판정 |

- helper 원본의 dirty/workingDiffSha256와 runner snapshot audit를 함께 보존한다. Next 생성 metadata가 있는 dirty capture도 clean이라고 수정하지 않는다. 다른 source/fixture/image·이전수용/dirty/drift를승격하지않고최종인계에한계를명시한다. native125%는 viewport상당만확인하며실장치확대/AT/운영DB/offhost는미검증이다.
- DOCUMENTATION_SYNC: 기존 #921 계약 문서·CHANGELOG 유지, 본Packet/UI_EVIDENCE/TEST_PLAN에#897인계추가. SECURITY/LOGGING/I18N/import/export/scheduling/CI_CD/DEPLOYMENT의이전N/A근거는변하지않는다. 실행후근거는Issue STATUS/FINAL에exactSHA와보고서digest로추가한다.


### 재개 workflow01의 F921-018 / 새 source 경계

77ed969b는공통fast4058PASS/기존3SKIP와영향Unit538PASS였으나새v2캡처의한국어group locator가EN에서timeout되어24PASS/1FAIL/1중단/64미실행이다. Manager가이실행만중단했다. 원본보고/trace/KO5manifest·source/dependency감사는보존한다. 언어독립동일fieldset식별과기존accessible name단언을유지하고새clean source에서전체순차검증을다시실행한다. 최초새source집중결과도전체gate와구분한다.


workflow02는이전보존HTMLtrace의루트lint혼입을확인해중단했다(F921-019). source/환경은stable이며Unit/build이후는미실행이다. workflow01전체원본을Git밖private위치에bytes불변보존하고새source순차검증을수행한다. 생성JS를ESLint/정책에서새로제외하지않는다.
