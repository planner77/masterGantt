## Issue #925 — 영향 매핑 보완 (2026-11-28)

기존 selectImpact에 DTO·Workspace 정규화·WBS snapshot/projection·legacy fixture·i18n 소비자를 추가했다. facade와 bulk context/projection은 직접 import/동작 검사로 연결한다. UNKNOWN/missing 면제 없이 모든 모드의 exact source/base/fixture/환경·admission 규칙을 유지한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

## Issue #891 — 공통 Markdown/Issue 영향 소비자

기존 영향 매핑에 공통 Markdown editor/translation/CSS와 Issue host의 직접·인접 소비자를 추가한다. 기존 Issue/Task/폼 밀도/i18n Chromium과 서버 Markdown AST·형식 projection을 함께 선정한다. 이는 실행 PASS가 아니며 UNKNOWN/missing·source/fixture/환경·필수검사·admission 차단 기준을 유지한다. [실제 같은 source 검증](exec-plans/active/ISSUE_891.md).

# 로컬 검증 Gate

`npm run verify:prepr`는 기존 #697/#699 실행기를 확장한 **로컬 전용** 도구다. 현행 운영은 [Issue Lifecycle](ISSUE_LIFECYCLE.md), 테스트 선정은 [TEST_PLAN](TEST_PLAN.md)이 원본이다. PR·GitHub Actions·원격 CI·Trusted QA·Finalizer를 실행하지 않는다. `ci-like`는 로컬 모드 이름이며 원격 CI가 아니다.

## 1. 준비와 안전 경계

`LOCAL_ONLY`와 `CHATGPT_HANDOFF`는 동일 로컬 gate를 사용한다. [인계 후보](HANDOFF_WORKFLOW.md)의 exact SHA/base/diff·수신 확인은 검증의 입력 준비다. 원격 보관 또는 다른 환경의 SCOPED PASS를 admission으로 승계하지 않는다. 최신 main과 정렬하여 로컬 최종 source/fixture/환경을 고정한 후 기존 runner를 실제 실행한다. 인계용 ref의 안전한 보관은 본 runner의 게시 허가나 별도 검증 PASS를 만들지 않는다.

독립 worktree에서 package.json engines의 Node >=22·npm·git·Python3·package/lock·필요 Docker를 확인한다. 기존 서비스 디렉터리나 운영 DB를 사용하지 않는다. 의존성은 별도 worktree에서 명시적으로 `npm ci --prefer-offline --no-audit`, browser는 고정 package에 맞는 `npx --no-install playwright install --only-shell chromium`으로 준비한다. 실행기는 임의 재설치·sudo/apt·기존 서버 중지를 수행하지 않는다.

`.env*` 입력 변형·운영 환경변수는 모든 실행 모드에서 거부한다. `fast`의 production build는 표준 `.next`를 사용하며 기존 `.next`/`.runtime-tools`가 있으면 덮어쓰지 않고 BLOCKED한다. `PLAYWRIGHT_BASE_URL`/`APP_BASE_URL`/`DATABASE_PATH` 등 외부·운영 입력과 임의 Chromium executable, localhost:3100 점유를 거부한다. 검증 전에 안전한 새 worktree를 준비한다.

시작/종료의 base SHA·HEAD SHA·tracked diff/untracked bytes·fixture/lock digest·실행 환경을 비교한다. 호출마다 달라지는 관측 전용 CODEX_TOOL_CALL_ID는 PWD/TERM류 transient로 분리하고 trace hash로만 보존하며, 실제 PATH/버전/설치/동작 환경은 계속 검증한다. 입력 변경·오염·환경 불일치·취소는 PASS가 아니다. 자신이 만든 생성물만 정리하고 Playwright failure artifact는 로컬 보고에 보존한다. 공개 증거는 합성 fixture와 정제한 결과만 사용한다.

브라우저 실행은 clean exact HEAD가 필요하다. 실행기는 `.prepr-reports/<run>/browser-source`에 동일 Head의 일회용 source snapshot을 만들고 입력 bytes가 원본과 같은지 확인한 뒤 기존 Playwright 설정·fixture를 실행한다. 동일하게 고정된 설치 의존성을 snapshot 내부로 CoW 또는 실제 파일 복사하여 self-contained 실행 root를 만든다. 복사 전후 dependency inventory/hash 일치를 확인하고 내부 상대 `.bin` 링크를 보존하되 snapshot 밖으로 해석되는 의존성·링크는 거부한다. snapshot에서 npm install/ci를 실행하거나 source·설치 입력을 수정하지 않으며 운영 URL/DB를 전달하지 않는다. E2E의 `.data/playwright.sqlite3*`, `.next-e2e*`, `test-results`, `playwright-report`는 snapshot 안의 격리 출력이다.

검사 전후 원본 checkout의 source/index/fixture/환경은 그대로여야 한다. snapshot도 제품·테스트·fixture·설정 bytes가 그대로여야 하며, 설치된 Next가 만드는 정확한 `next-env.d.ts` import/notice와 `tsconfig.json`의 격리 타입 출력 경로 include 추가만 생성 출력으로 검증한다. 다른 옵션·코드·fixture 변경은 BLOCKED다. 허용한 생성 출력의 전후 hash·차이를 보고하고 원본 파일을 복원하거나 source fingerprint에서 제외해 PASS를 만들지 않는다.

## 2. 모드와 실행 예시

| 모드 | 로컬 실행 범위 | 판정 경계 |
| --- | --- | --- |
| `fast` | version/discovery/문서·의존 확인, typecheck/lint·전체 Unit/Integration·production build | 공통 검사 결과. 영향 browser/Docker는 별도 확인 |
| `targeted` | 실제 파일의 영향 Unit·snapshot의 Chromium과 직접/인접/음성 consumer | browser는 clean exact HEAD 필요; 선정·제외 이유, UNKNOWN·미실행 보존 |
| `ci-like` | 공통 검사 + snapshot의 전체 Chromium | 단일 로컬 호스트 검증이며 원격 실행이 아님 |
| `docker` | Docker build/image policy + 격리 runtime/API/SQLite restart smoke | GHCR Push/Pull·운영 반영은 수행하지 않음 |
| `admit` | 동일 source 복수 보고서를 read-only 비교하고 공통+영향+필요 Docker의 완결성을 검사 | `admission.publishAllowed`는 로컬 준비 판정이며 인증된 서버 Gate·Owner 허가가 아님 |
| `--dry-run` | 영향·선정 계획만 조사 | NOT TESTED, admission PASS 증거로 사용할 수 없음 |

```bash
# 테스트 계획만 조사
npm run verify:prepr -- --mode=targeted --base=origin/main --issue=908 --dry-run

# 동일한 고정 baseline의 공통 검사
npm run verify:prepr -- --mode=fast --base=<baseline-main-sha> --issue=908

# 영향 consumer 실행
npm run verify:prepr -- --mode=targeted --base=<baseline-main-sha> --issue=908

# 코드·도구/컨테이너 영향의 Docker smoke
npm run verify:prepr -- --mode=docker --base=<baseline-main-sha> --issue=908

# 필요한 경우 전체 로컬 Chromium
npm run verify:prepr -- --mode=ci-like --base=<baseline-main-sha> --issue=908

# 최종 clean commit과 고정된 이전 baseline의 보고서를 결합(각 경로는 실제 생성 위치)
npm run verify:prepr -- --mode=admit --base=<baseline-main-sha> --issue=908 \
  --reports=.prepr-reports/<fast-run>/report.json \
  --reports=.prepr-reports/<targeted-run>/report.json \
  --reports=.prepr-reports/<docker-run>/report.json
```

`--include=tests/...`는 실존 테스트의 추가 선정, `--exclude=tests/...:reason`은 제외 근거 기록이며 필수 검사나 미해결 consumer를 면제하지 않는다. CLI `--risk`로 추론 위험을 낮추지 않는다. LOW UI라고 요청해도 shared code/interaction이면 MEDIUM/HIGH로 높인다.

과거 `diagnose --pr=... --failure-log=...`는 기존 원격 실패 원본의 재생 호환만 제공한다. 신규 admission은 PR 번호·check/run/status·test-merge·Trusted에 의존하지 않는다. 오래된 입력의 존재를 현재 검증 성공이나 Owner 승인으로 사용하지 않는다.

## 3. 보고와 admission

실행마다 Git 제외인 `.prepr-reports/<run>/report.json`과 `SUMMARY.md`를 만든다. issue·mode·risk, 시작/종료 source, fixture/lock·환경, 실제 명령/exit·시각/시간·해석 가능한 case 수, selected/excluded/UNKNOWN/missing, artifact·미실행/잔여 위험을 기록한다. 해석할 수 없는 case 수는 null/UNKNOWN이며 0 PASS가 아니다.

admit에는 `--issue=<Primary>`와 `--base=<고정된 이전 baseline SHA>`가 필요하다. base는 Head의 ancestor이며 Head와 같거나 diff가 비어 있으면 거부한다. `--reports`는 반복 선택 입력이고 동일 source의 `.prepr-reports` 저장 보고서도 자동 조회하므로 뒤의 같은 mode FAIL을 숨길 수 없다.

개별 모드 PASS와 `admission.publishAllowed=true`는 별개다. admission은 동일 Issue·clean exact Head/base/content·fixture/환경의 보고서를 결합해 공통 필수, 선정된 영향 테스트, 코드 변경의 필요한 Docker/runtime/API/SQLite를 충족하는지 확인한다. 실패·누락·dry-run·중단·stale source/fixture·환경 drift·unknown/임의 제외는 main Push/Publish/Close를 BLOCKED로 만든다. 인계 전용 ref 보관은 [HANDOFF_WORKFLOW](HANDOFF_WORKFLOW.md)의 안전성 전제에 한하며 admission 상태를 변경하지 않는다. 보고 뒤 source가 바뀌면 관련 검증을 재실행한다. 최종 commit 뒤 같은 launcher·환경·고정 base로 fast/targeted/docker/admit를 수행한다. docs-only도 공통 정적·전체 Unit/Integration·build를 실행하며 Docker만 N/A다. runner JSON·로그의 실제 bytes SHA와 파일별 passed/failed/skipped를 비교한다. 공통 Unit은 전체 발견 파일의 runner 결과와 실제 pass를 확인한다. 예외는 이번에 확인한 `tests/server/projects/task-dependency-performance.test.ts`의 기존 default 3SKIP뿐이며, `RUN_TASK_DEPENDENCY_BENCHMARK !== "1"`이고 해당 파일이 영향 선정·명시 include되지 않았을 때만 NOT TESTED 사유로 보존한다. 이 파일이 selected이면 실제 pass가 필요하다. 다른 skip-only·예상 개수 불일치·발견 파일 보고 누락은 BLOCKED이며 coveredTests에 skip-only를 넣지 않는다. snapshot의 runner 경로는 확인된 실행 root에서 원본의 canonical 테스트 경로로 귀속하며 원본 밖의 경로·누락·임의 변경을 실행 coverage로 인정하지 않는다. 로그·runner 결과·실패 artifact와 생성 출력 provenance를 로컬 보고에 보존한다. Docker PASS 이미지는 `report.dockerImage`로 유지·인계하고 admission에서 실제 daemon image ID/tag/source/platform을 다시 확인한다.

로컬 JSON/훅은 Owner 단말의 보조 수단이며 변조 방지된 인증 서버가 아니다. Manager는 실제 실행과 출처·AC를 대조하고 Owner의 대상 범위 승인, #911 live 설정과 최신 main을 별도로 확인한다. 이 도구는 Git/GHCR 쓰기를 수행하지 않는다.

### 후속 backup·publish 소비자

#912의 SQLite backup/restore CLI와 #909의 publisher는 기존 Gate의 실제 직접 테스트 소비자로 선정한다. 공통/영향/필요 Docker·admit를 같은 고정 source·launcher·환경에서 마친 뒤 [CI_CD의 게시 CLI](CI_CD.md#로컬-게시-cli)로 인계한다. `node scripts/verify-prepr.mjs`와 publisher의 직접 Node 실행을 사용할 수 있으며 npm/PATH/실제 기능 환경 차이를 transient로 숨기지 않는다. `--include`가 필요하면 Gate와 publisher에서 동일하게 지정한다.

backup의 정적 SQL prefix·manifest 검증, publisher `plan`/`verify`, 실제 exact digest runtime/격리 복원은 각각 다른 증거다. 도구의 출력·문서·과거 수동 게시 PASS만으로 새로운 runtime 또는 운영 복원 성공을 선언하지 않는다. 별도 전용 private 로그·backup key 경계는 [CI_CD](CI_CD.md)·[DEPLOYMENT](DEPLOYMENT.md)를 따른다.

## 4. 재작업과 원장

최초 FAIL·환경 BLOCKED·미실행을 `docs/ISSUE_<N>_FAILURE_ANALYSIS.md`에 append-only로 기록한다. 제품/fixture/환경/정책/UNKNOWN을 분류하고 수정 SHA와 재실행의 동일 source·결과를 추가한다. [Regression Index](REGRESSION_INDEX.md)와 관련 원장에서 같은 consumer를 조사하며 이전 PASS를 새 source에 전용하지 않는다. #907의 [원장 계약](ISSUE_LEDGER.md)·기계 검증 가능한 인덱스와 validator는 이번 #906/#907/#908 통합 구현 범위다. 등록·구현 사실과 실제 검증 성공을 구별하고 그 결과를 같은 source 증거에 연결한다.

과거 전체 절차·실패 입력 예시는 [보존 기록](history/owner-ci-retired-20261110/LOCAL_PREPR.md)에 있다. 그 안의 원격 실행 요구는 현재 gate가 아니다.

### UI 산출물 배치 후속 (#898/#899)

기존 sourceguard는 PNG/JSON도 tracked source 변경·untracked 입력으로 판정한다. 따라서 테스트의 새 화면/geometry 출력은 testInfo.outputPath를 사용하며 committed output/playwright의 역사 이미지/JSON은 수정하지 않는다. 알려진4개 legacy 생산자는 같은 Playwright 산출물로 이관했고 test/golden 입력·기대치는 바꾸지 않았다. 실패 보고/trace viewer나 진단 worktree를 source 아래에 보존해 root lint가 생성 JS를 읽는 경우에는 자기 증거를 source 밖으로 이동 보존한다. ESLint나 snapshot 검사를 약화하지 않는다. [최초 원장](ISSUE_898_FAILURE_ANALYSIS.md).


### Issue #917 — 설비 nullable 영향 매핑

기존 selectImpact 규칙에 Equipment/Template/WBS 공유 DTO·단일 logistics editor/dashboard·domain 번역 및 실제 target-project HTTP fixture의 직접 소비자를 추가했다. 공정0 nullable 테스트와17개 fixture import 소비자의 Chromium을 선정하며 기존 UNKNOWN/직접 server import/누락·제외/admission 규칙을 유지한다. 매핑은 실행 PASS가 아니고 [Work Packet](exec-plans/active/ISSUE_917.md)의 실제 같은 source 검사로 확인한다.

## 단일 로컬 검증 실행

```bash
npm run verify:prepr -- --mode=workflow --issue=922 --base=<고정-main-sha> --keyword=admission
```

`workflow`는 clean exact HEAD와 고정 ancestor base, 설치 환경, 영향 범위, 격리 빌드와 필요한 브라우저 자원을 검사한다. 같은 checkout의 단일 workflow lock을 잡고 기존 `fast` → 필요한 `targeted` → 필요한 `docker` → `admit`를 각 단계의 실제 명령으로 순차 실행한다. source/fixture/lock/환경을 단계 사이에 대조하고 기존 admission이 실제 녹색인 경우에만 PASS를 기록한다. 실행기 기본 마스크 022로 원본과 브라우저 스냅샷의 실행 권한을 맞추며 새 보고서 부모는 0700이다.

`--dry-run`은 `workflow.json`에 선정·미해결 후보, 필요한 단계와 NOT TESTED, 원장 Failure ID·원문 줄·실제 테스트를 기록한다. 반복 `--keyword`는 기존 인덱스의 도메인·증상을 좁히는 선택 입력이다. Manager는 원문과 직접·인접·음성 소비자를 확인하고 필요하면 `--include`를 추가한다. 승인 단계와 재사용 정책은 기존 규칙을 따른다.

실제 실행 결과는 `SUMMARY.md`와 `workflow.json`에 기록한다. 최초 실패 시 후속 단계는 NOT TESTED로 남기고 원본 하위 보고/로그·재현 명령·로컬 `FIRST_FAILURE.txt`·실패 지문을 보존한다. 성공 로그와 원시 trace는 접근 제한된 보고서에서 필요할 때 확인한다. 원인을 고친 뒤 새 보고서 디렉터리에서 재실행한다. 비정상 종료로 lock이 남으면 해당 PID 및 하위 검증 프로세스 종료를 확인한 뒤 본 실행의 lock만 정리한다. 이 명령은 모델 호출이나 원격 변경을 실행하지 않는다.

### #922 증거 재사용 검토 명령

```bash
node scripts/prepr-evidence-review.mjs --mode=unit --base=<고정-main-sha> \
  --fast=.prepr-reports/<fast>/report.json --targeted=.prepr-reports/<targeted>/report.json \
  --test=tests/scripts/codex-usage.test.ts --discover=true
node scripts/prepr-evidence-review.mjs --mode=docs --base=<고정-main-sha> \
  --checkout=<문서후보-worktree> --prior-checkout=<제품검증-worktree> \
  --admit=.prepr-reports/<이전-admit>/report.json --run=<고유-검토-이름>
```

- Unit 비교는 같은 실제 source·fixture·lock·환경과 승인된 Vitest 명령을 요구한다. 원본 step log/result bytes·file results·selected path를 대조한 뒤 실제 `fullName`의 유일성·성공 및 양쪽 집합 일치를 검산한다. 선택 `--discover=true`는 같은 설치에서 실제 발견 목록을 추가 대조한다. 첫 검토 대상은 격리 합성 파일 1개다. 순서·seed·worker 조건 차이, 불완전한 설치 provenance, 동적 ID·공유 fixture·SQLite/Chromium/Docker에 대한 보강 전에는 각 검증을 독립 실행한다.
- 문서 비교는 이미 추적된 [#922 순수 관측 파일](exec-plans/active/ISSUE_922_VERIFICATION_OBSERVATIONS.md)에 날짜·케이스 수를 한 줄씩 추가한 경우를 검토한다. 원본 bytes 보존과 추가 행 형식을 검사한다. 검토 명령이 두 SHA의 전체 tree를 지문에 연결하며, `rename`, 신규/삭제 경로, 혼합 입력, symlink, 정책/원장 변경을 차단한다. 기존 제품 checkout의 실제 `admit`를 다시 실행하고 양쪽 설치 내용과 후보 Markdown 링크·append-only 원장 검사도 확인한다. 이 경로는 Docker context에서 제외되고 기존 제품 입력 및 검증 정책은 제품 지문에 포함된다.
- 두 명령은 검토 결과에 `authorizesReuse=false`를 기록한다. 현재 workflow는 원래 검사 및 admission을 실행한다. 실제 계약·allowlist와 검증 결과를 제시한 후 Owner가 승인한 경우에 한해 적용을 별도 추진한다.

### #925 간접 fixture 소비자 보완

#730 공통 구성기/#737 Target0 교차 수치와 Milestone HTTP fixture의 실제 모든 importer를 선정한다. 기존 mode positive는 폐기 입력 부재/거부와 보존된 전체·선택 모집단 검산으로 전환했다. 신규 importer가 매핑에서 빠지면 selector 회귀가 FAIL하며 UNKNOWN/missing을 면제하지 않는다. [최초 drift와 교정](ISSUE_925_FAILURE_ANALYSIS.md#f925-007--간접-chromium-소비자의-폐기-mode-기대선정-누락).

## #925 영향 Chromium의 기존 증거 출력

선정된 기존 8개 화면·geometry 생산자는 새 PNG/JSON을 `test.info().outputPath`로 기록한다. 물류 요청/연결 오류·파생 dialog·이름 우선/도움말·Milestone Grid·리소스 현황·Workspace 화면이며, committed `output/playwright`와 `docs/evidence`의 역사 자료를 덮지 않는다. 이는 기존 #898 출력 경계 적용이며 source/의존성 guard, ignored 입력, snapshot 허용 생성물, 필수 검증 조건을 변경하지 않는다. [최초 차단과 범위 한정 회복](ISSUE_925_FAILURE_ANALYSIS.md).

## UI 정책 admission (#927)

모든 Issue는 source에 추적되는 `docs/ui-policy/ISSUE_<N>.json`으로 UI 해당성을 기록한다. 기본 SINGLE·로컬 검증 경로는 유지한다. `verify-prepr`는 각 실행 보고에 선언을 보존하고 `admit`는 현재 source의 선언을 다시 읽어 `validateUiPolicy`와 실제 선정/통과 runner 파일을 결합한다. publisher도 기존 `admit` 재호출을 거치므로 같은 차단을 적용한다. 누락/잘못된 Issue/schema/공백 이유, UI producer의 N_A, UI 결과 FAIL/BLOCKED/NOT TESTED/UNKNOWN, 누락된 audit/profile/evidence·미승인 예외는 publishAllowed=false다. 개별 fast/targeted PASS는 최종 정책 admission PASS가 아니다.

UI 없는 예(실제 이유 작성):

```json
{"schemaVersion":1,"issue":927,"applicability":"N_A","reason":"제품 presentation 변경 없는 로컬 도구·정책 교정","result":"N_A"}
```

UI 변경은 다음 필드를 모두 작성한다. 이 선언도 추적 source이므로 수정 후 최종 clean commit에서 검증한다.

```json
{
  "schemaVersion": 1, "issue": 1234, "applicability": "UI",
  "reason": "변경 화면과 표시 계약", "result": "PASS", "reviewedBy": "실제 Manager 신원",
  "idDisplayAudit": [{"screen":"P01","field":"projectId","defaultVisible":false,"onDemandAccess":"기존 메뉴의 식별 정보; keyboard/touch","result":"PASS"}],
  "densityProfiles": [{"host":"프로젝트 목록","input":"fine","viewport":"1440x900","expected":"기존 host profile","actual":"실측값 및 상세 근거 참조","result":"PASS"}],
  "evidence": [
    {"ac":"AC1","clause":"UX-13","test":"tests/e2e/issue-717-name-first.spec.ts","artifact":".prepr-reports/실제-run/browser-source/test-results/실제-case/ui-evidence-state.json"},
    {"ac":"AC3","clause":"UX-14","test":"tests/e2e/issue-717-name-first.spec.ts","artifact":".prepr-reports/실제-run/browser-source/test-results/실제-case/ui-evidence-state.json"}
  ]
}
```

기본 ID 노출 row는 `businessPurpose`, `minimumExposure`, `approval`(해당 Owner 결정의 repository Issue/comment URL)이 필수다. density row의 `exception:true`는 `exceptionReason`과 `approval`이 필수다. 승인 링크의 실제 내용/범위는 Manager가 검토한다. `evidence.test`는 실제 영향 selected와 같은 source의 성공 runner coverage 양쪽에 있어야 한다. 누락 소비자를 `--include`로 선정하고 전체 검증/게시 단계에서 같은 옵션을 유지한다.

기계 검사는 선언 구조·테스트 실행과 `.prepr-reports` 내부 실제 manifest를 검사한다. 기존 #896 v2 validator를 재사용해 현재 source/base/test-merge SHA·Issue·test/helper bytes와 PNG/geometry/fixture 해시를 확인한다. flow PASS·DATA_CAPTURED·해당 AC·실패 측정0을 요구하고 누락/출처 drift/손상/symlink를 차단한다. manifest 경로는 사전 관측 후 선언에 고정하고 최종 commit에서 같은 테스트를 재실행해 만든다. 자동 무결성 검사는 화면 적합성·승인 진위를 판정하지 않는다. Manager가 #896 manifest/실제 파일·해시·source/fixture/환경·최종 runner 결과를 비교하고 시각적 적합성 및 누락 조합을 별도로 기록한다. #896 validator와 실제 Chromium/검토를 생략하는 면제가 아니다. UI producer 탐지는 components/features/app/i18n의 보수적인 경로 판단이며 다른 경로의 UI 영향은 Manager가 UI로 명시한다. 기존 제품의 감사 차이는 후속 범위와 구분하며 신규 변경의 FAIL을 숨기지 않는다.
