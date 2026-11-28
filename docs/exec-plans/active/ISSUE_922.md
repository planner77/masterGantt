# Issue #922 Work Packet

## PLAN · Phase A

- Primary [#922](https://github.com/planner77/masterGantt/issues/922), 관련 #895(재사용), #908(로컬 검증), [#920 F920-008](../../ISSUE_920_FAILURE_ANALYSIS.md#f920-008--후속-문서-admission에-실제-targeted-실행-누락). Owner가 이 대화에서 Phase A 로컬 계측 및 기준선 수집 착수를 승인했다. 종료점은 Phase A 로컬 결과 보고다. B–F 및 Push/GHCR/배포/이슈 종료는 미승인이다.
- 범위는 AC01의 기준선, 수집기, 사용량 정의와 중복·누락 검증 및 그에 해당하는 AC09 기록이다. 검증 정책을 다루는 상위 이슈 위험도 HIGH. Phase A 계측은 로컬 읽기 전용 소비자이며 제품 UI·런타임·모델 설정·검증 정책을 변경하지 않는다.
- Base/수집 시작 source `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`, package `0.147.1` 유지, 독립 `local/issue-922-phase-a` 작업 트리, lock SHA-256 `d23294c2e4024bac722b2c2544092c23b9de5183989c12b44ff2f720fb315521`. Node 22.14.0, npm 11.10.0, Codex CLI 0.171.0. 합성 프롬프트와 로컬 원본 근거는 `.prepr-reports/issue-922/`와 Codex 세션 저장소에 접근 제한하여 보관한다.
- Manager 단독(`SINGLE`, 위임·추가 spawn 0), 변경 범위는 계측 CLI·테스트·이 Work Packet과 필요한 영향 매핑이다. 제품 빌드 입력 조사 및 이미지 판단은 로컬 검증 기록에 연결한다. 독립 QA는 별도 검토로 기록한다. 이 Work Packet과 원장 증거는 GitHub Issue 댓글 없이 로컬에 보존한다.

## REUSE_REVIEW

- `REUSE_DECISION=EXTEND`로 기존 `verify:prepr`의 구조화 보고·`reportChecksum`을 읽기 전용으로 소비하고, Work Packet과 Regression Index를 재사용한다. Owner 근거는 #922 §3의 기존 자산 우선 재사용 및 Phase A 승인이다. `admit`의 판단·실행 의무와 원장 계약은 `REUSE_AS_IS`다. 기존 `scripts/`, `tests/scripts/` 검색에서 Codex usage 어댑터가 확인되지 않아 Node 내장 모듈로 독립 호출 가능한 계측 소비자만 추가한다.
- `TEST_LIFECYCLE_REVIEW`는 기존 prepr 테스트를 유지한다. 고유 경계(누적·증분·중단·재개·중복 thread·자식 누락·원시 자료 비노출·검증 보고 소비)에 합성 입력으로 직접 회귀를 추가한다. 기존 assertion/timeout/retry/skip/fixture는 유지한다.
- `AC_TEST_COVERAGE`는 합성 입력으로 보고 계산·음성 경계를, 고정 base의 Codex 실행/세션으로 현재 설치 버전의 관측을 확인한다. 역사 입력의 근거와 관측 불가 값은 구분한다. 공통 `fast`, 직접 `targeted`, 필요한 `docker`와 `admit`의 실제 실행 및 이미지 판단은 최종 실행 상태에 기록한다.

## Phase A 사용법과 계산 계약

1. `umask 077`로 생성 권한을 제한한다. `codex exec --json` 표준출력과 표준오류, CLI exit·wall time, 실제 턴에 대응하는 로컬 rollout 파일 경로를 ignored `.prepr-reports/<run>/`에 보관한다. `--ephemeral`에서는 rollout이 수집되지 않아 thread family 검산이 불가능하다. 동일 스레드를 재개한 출력은 같은 attempt의 `exec` 배열에 시간 순서대로 넣고, 각 rollout 파일은 한 번 넣는다.
2. 같은 폴더에 `{"issue":922,"phase":"A","attempts":[{"source":"<40자 Git SHA>","rollouts":["<root.jsonl>","<child.jsonl>"],"exec":[{"file":"initial.jsonl","exitCode":0,"wallTimeMs":6200}],"reports":["<verify-prepr report.json>"],"wallTimeMs":6200}]}` 형태로 `manifest.json`을 작성한다. 각 attempt는 스레드 트리 한 개다. 경로는 manifest 기준이며 과거 Codex 저장소의 절대 경로도 지원한다. `reportIssue`, `reworkCount`, `operationalRegressionCount`는 근거가 있는 경우에만 입력한다. `exec`와 `reports`는 선택이다.
3. `node scripts/codex-usage.mjs .prepr-reports/<run>/manifest.json > .prepr-reports/<run>/summary.json`으로 집계한다. Exit 0은 제출한 범위의 계측 대조 완료, 1은 부분 또는 미수집, 2는 입력 오류다. 요약은 순번과 체크섬으로 원본을 참조한다. 원문·원래 식별자·파일 경로는 접근 제한된 로컬에 보관한다.

- `turn.completed.usage`와 롤아웃 `total_token_usage`는 스레드 누적값이다. 스레드별 최신 검산값을 1회 사용하고 `last_token_usage`는 변화량 점검에 사용한다. 입력+출력을 관측 총 토큰으로 정의한다. 캐시 입력과 추론 출력은 각각 해당 토큰의 부분집합이다. 이 값은 API 가격 추정 및 실제 Codex 구독 청구량과 단위가 다르다. [설치 버전 exec 소스](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs), [프로토콜 소스](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/protocol/src/protocol.rs).
- v2 하위 스레드의 선행 복제 이벤트는 `subagent_history_start_ordinal`로 구분한다. 부모·자식 ID 및 세션을 대조하고, 자식 파일 수와 관측된 `spawn_agent` 호출 수가 일치하는지 점검한다. `delegationRequests`는 생성·명시적 조향 요청 수이고 `collaborationMessages`는 구분 가능한 협업 메시지 수다. 모델과 effort는 rollout 턴에 기록된 값이다. 닫힌 수집 범위 밖의 세션은 알 수 없다. `PARTIAL`의 관측값 전체를 완료 기준선으로 승계할 수 없으며, 회귀·재작업 집계와 파일별 소요시간처럼 근거가 없는 값은 `null`로 둔다.
- `verify:prepr` 보고는 issue/source/schema/checksum을 비교하고 단계별 건수·소요시간·실행 결과를 추출한다. 파일별 assertion 수는 원본이 제공하는 경우에 한해 파일명 해시와 함께 기록한다. 성공 여부 및 admission은 기존 검사기가 판단한다.

## Phase A 기준선 관측

| 수집 범위 | 입력 | 캐시 입력 | 출력 | 추론 출력 | 입력+출력 | 판정 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| CLI 0.171.0, 합성 초기 턴 및 같은 세션 재개 | 32,378 | 28,160 | 16 | 0 | 32,394 | MEASURED, root 1 및 spawn 0, CLI 합계 11.43초 |
| CLI 0.171.0, SIGINT 후 동일 세션 재개 | 14,478 | 0 | 9 | 0 | 14,487 관측 | PARTIAL, 중단된 턴 UNKNOWN, CLI 합계 8.00초 |
| 과거 프로젝트 롤아웃 0.167.2, 완료 root 1 및 자식 2 | 7,354,344 | 7,145,984 | 26,736 | 5,335 | 7,381,080 | 제출 스레드 MEASURED, 전체 업무·시간·품질 baseline UNKNOWN |
| 과거 프로젝트 롤아웃 0.169.0, root 1 및 자식 4 | 59,579,364 | 58,758,656 | 135,377 | 44,949 | 59,714,741 관측 | PARTIAL, 미완료 턴 포함 |

- 초기 CLI exit 0의 누적은 16,179, 재개 exit 0의 누적은 32,394다. 재개 증분 16,215는 롤아웃 변화량과 일치한다. SIGINT 실행은 exit 1, 재개는 exit 0이었다. 실행 요청 모델은 `gpt-6.1-sol/high`이며 정상 턴의 롤아웃 기록과 일치한다.
- 0.167.2의 root 누적 4,025,484와 자식 누적 2,824,200·531,396은 각 스레드의 자체 증분과 일치한다. 0.169.0에서 자식 합계가 root보다 큰 기록도 있어 root 총량으로 스레드 가족 전체를 대체할 수 없다. 현재 설치 버전에서 새 Multi-Agent smoke 및 Phase F의 동일 AC/품질 조건 비교는 미실행이다. 두 과거 샘플은 기존 프로젝트 기록에 대한 계측 사례이고, 합성 CLI 범위와 업무가 달라 절감률 비교에서 제외한다.
- 정제 요약 `LOCAL:922-baseline-summary`, `LOCAL:922-interruption-summary`, `LOCAL:922-historical-3-summary`, `LOCAL:922-historical-1-summary`. 최초 WIP 실패 및 회복은 [Phase A 원장](../../ISSUE_922_FAILURE_ANALYSIS.md)에 있다.

## 문서와 로컬 검증 범위

- Work Packet과 실패 원장·Regression Index를 갱신했다. 제품 요구·UI·API·DB·스케줄링 및 i18n 계약 영향은 N/A(로컬 CLI). Agent 구성·운영·QA 정책은 적용 변경 없음이다. `.dockerignore`는 문서와 테스트를 제외하지만 build stage `COPY . .`에 스크립트 변경이 포함되어 기존 기준대로 Docker 검증을 실행한다. 영향 Chromium은 브라우저 소비 경로가 없어 선정 0이다.
- 현재 실행 근거는 `LOCAL:922-workflow-reports`에 연결한다. QA 방식은 `OWNER_MANAGED_LOCAL`, 별도 독립 검토 N/A(미수행). 제품 이미지 게시, 배포, 이슈 종료는 승인된 Phase A 범위 밖이다.

## Phase A 로컬 결과

고정 source `d52464f43ffe34b4f5ea48456fb1c9c74c28a5ab`, base `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`, fixture `567a8f11add07cd52d0de18ab5e6529466f97d8cd2f72642d24901c1c5da325b`에서 아래를 실행했다. 네 보고서의 source·환경 fingerprint와 시작/종료 근거가 일치했다. 공통·영향 명령에 동일한 `--include=tests/scripts/issue-ledger-verifier.test.ts`를 사용했다.

| 모드 | exit | 실제 결과 |
| --- | ---: | --- |
| fast | 1 | 전체 Unit·Integration 4,019 PASS, 기존 3 SKIP, 정적 검사 PASS, Next.js 보안 검사로 production build FAIL |
| targeted | 0 | 3파일 79 PASS, Chromium N/A(영향 선정 0) |
| docker | 0 | 10단계 PASS, 격리 runtime/API 및 SQLite 재시작·무결성 확인 |
| admit | 1 | BLOCKED, 최신 fast 실패로 `publishAllowed=false` |

- 수집기에서 실제 네 보고서를 읽어 상태와 Unit 실행 건수를 대조했다. 수집용 Codex CLI는 합성 응답 3개, 세션 유지 및 SIGINT 후 재개를 확인했다. 0.171.0의 새 Multi-Agent 실행, 업무 전체 절감률 및 독립 QA는 미실행이다.
- 보안 차단은 [F922-002](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-002--nextjs-보안-경고로-공통-빌드와-admission-차단)에 있다. 이 후속 증거 기록의 exact-source 전수 검증은 미실행이다. 위 결과의 source는 `d52464f4`에 귀속된다.

## F922-002 보안 패치 재작업

- Owner의 계속 진행 요청을 직전 보고의 Next.js 보안 패치와 Phase A 로컬 재검증 승인으로 적용한다. base는 원격 main `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`, 작업 시작 `a2e95f8d`, 위험도 HIGH다. npm production audit가 제시한 현행 안정판 16.4.6으로 `next`·`@next/env`와 8개 SWC 잠금을 고정한다. 제품 버전 0.147.1을 사용한다. [보안 수정](https://github.com/vercel/next.js/releases/tag/v16.4.5) · [선택 버전](https://github.com/vercel/next.js/releases/tag/v16.4.6).
- `REUSE_DECISION=EXTEND`로 #762의 정확 npm registry/SRI 잠금 예외와 테스트를 사용한다. 16.4.2 승인 기록과 역사적 캡처는 보존하며 현재 입력은 16.4.6의 정확한 잠금 메타데이터를 대조한다. 기존 보안 취약 버전 거부, 변조된 Next SRI/SWC URL 거부, 다른 패키지 strict 비교를 검사한다. 기존 실행기·admission·정책은 계속 사용한다.
- `TEST_LIFECYCLE_REVIEW`는 기존 #762·#552의 runtime fixture 및 브라우저 테스트를 유지한다. production audit, lock diff 및 clean install, `fast`, `targeted`(Gantt runtime, auth 및 task 저장 소비자), `docker`, `admit`를 동일 source에서 수행한다. 매니저 단독이며 종료점은 로컬 재검증이다.
- 수정 후보 `b722ae5a`의 production audit는 exit 0 및 0건, 기존 Core 캡처와 검증기 집중 회귀는 4파일 68건 통과였다. 공식 레지스트리와 Next 관련 잠금 10개를 대조했다. 최종 source의 별도 `fast`·`targeted`·`docker`·`admit` 및 audit 결과와 source/fixture/환경 지문은 `LOCAL:922-next-final-validation`에 연결한다.

## Phase B–F Work Packet

- Owner 목표 `#922를 끝까지 구현하여 완료하세요`에 따라 B–F를 순서대로 수행한다. 원격 main `5d840bd9`, 로컬 Phase A 검증 커밋 `46eaeeea`, 기존 모델/역할 설정과 로컬 검증기를 기준으로 삼는다. 마일스톤과 AC 근거는 이 Packet에 누적한다. D/E의 게이트 완화는 각각 실측 계약 제시 후 등재된 Owner 승인으로 전환한다. 원격 반영·태그·배포·수동 종료는 각 실행 단계의 권한/근거와 승인 범위에서 판단한다.
- HIGH. `REUSE_DECISION=EXTEND`로 8개 역할과 `.codex` 규칙, `verify:prepr`·admission 및 기존 원장/인덱스·테스트를 확장한다. B는 모델/권한/한도와 Agent 계약, C는 로컬 실행기·보고와 Regression Index 소비자, D/E는 음성 포함 검증 계약과 별도 승인, F는 같은 고정 입력의 비교 실험이다. 기존 정확 source 필수 문턱과 테스트 단언은 보존한다.
- 실행 기본 `SINGLE`. B의 합성 역할·한도 실측에서만 `MULTI`를 쓰며, 역할별 독립적인 고정 응답, 읽기 전용 합성 checkout, 종료 조건은 요청 역할/모델/effort와 고정 응답 확인이다. 합성 실행은 제품 변경이나 독립 검토 근거가 아니다.

### B/C 구현·실행 근거

- B `TEST_LIFECYCLE_REVIEW`는 기존 Agent 모델/권한/QA 계약 테스트를 유지하고 V2 한도 및 Single 우선·지침 byte 예산을 추가한다. CLI 0.171.0 strict config 격리 smoke에서 root Sol/medium 및 Astra/high, 역할 설정 8개와 Sol/Astra/high 하위 override 2개, 미지원 모델 exit 1을 실제 턴의 모델·effort 및 종료 응답으로 대조했다. root-only smoke는 spawn 0이다. `SINGLE` 기본과 `MULTI` 합성 범위의 원본은 `LOCAL:922-phase-b-runtime-summary`에 연결한다. [V2 한도 실측](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-003--v2-동시-하위-실행-한도-해석).
- C `TEST_LIFECYCLE_REVIEW`는 기존 검사와 admission을 유지하고 `verify:prepr --mode=workflow`에만 순차 실행·간결한 집계를 추가한다. 기존 [로컬 검사](../../LOCAL_PREPR.md#단일-로컬-검증-실행)에 사용법을 기록했다. `AC_TEST_COVERAGE`는 기존 CLI 실패·권한·증거 위조 경계와 합성 workflow 계획/운영 입력/실패 중단 검사, exact workflow 실제 실행을 포함한다. 집중 회귀는 3파일 78건 통과했다. `LOCAL:922-focused-bc`.

### D/E 실험 경계

- `REUSE_DECISION=EXTEND`로 기존 local prepr receipt, 실제 Vitest JSON, Git tree 및 원래 `admit`를 대조한다. 실험 명령은 승인 판단을 위한 근거를 출력하며 기존 workflow의 옵션·케이스·admission을 그대로 사용한다. D의 최초 대상은 실제 file/내용과 산출물을 확인할 수 있는 격리 script suite다. E의 최초 비제품 후보는 #922 Work Packet의 일반 설명 수정 1경로였다. 런타임/검증 정책 및 Markdown 소비 원장은 제품·검증 입력에 남긴다.
- D는 고정 source `46eaeeea`의 기존 fast와 targeted raw Vitest JSON에서 `tests/scripts/codex-usage.test.ts`의 유일한 케이스 이름·경로·상태 6개가 일치했음을 확인했다. 이 관측은 영향 실행 생략 허용 근거로 사용하지 않는다. 나머지 비교·음성·별도 Owner 적용 승인까지 실제 targeted 모드를 유지한다. `LOCAL:922-phase-d-real-comparison`.
- D/E 검토기 `scripts/prepr-evidence-review.mjs`는 실행기와 admission으로 연결되지 않는다. 최초 D 허용 후보는 `tests/scripts/codex-usage.test.ts` 한 파일이다. 새 Vitest 발견은 동적 케이스 이름을 실제 이름과 같게 반환하지 않을 수 있으며, 일치하는 확정 실행 ID가 없으면 대상 실행을 유지한다. 전체 설치 바이트·결정적 실행 조건·실행 중 source 증명이 빠진 기존 영수증은 새 reuse 권한이 될 수 없다. E의 최초 Work Packet 후보는 독립 검토 후 [순수 관측 기록](ISSUE_922_VERIFICATION_OBSERVATIONS.md) 1개로 좁혔다. Case count 행만 누적하고, Work Packet·지침·인덱스·실패 원장과 다른 문서·소스는 제품/검증 지문에 둔다. [검토 명령과 전제](../../LOCAL_PREPR.md#922-증거-재사용-검토-명령).
- `TEST_LIFECYCLE_REVIEW`는 실제 Vitest full/targeted 기록·정확 Git proof의 새 음성 테스트를 사용한다. 케이스 이름·조건·checksum·미실행·source/env 변경과 문서 혼합·이동·symlink를 합성으로 검사한다. 첫 E 테스트 하네스의 JSON 중복 출력과 교정 근거는 `LOCAL:922-evidence-focused`와 `LOCAL:922-evidence-focused-discovery`에 보존했다. 게이트는 기존 테스트와 exact-source 실행을 유지한다.

### F 파일럿 계획

동일 후보 기준에서 독립 작업 트리 쌍으로 비교한다. 대조는 이전 Manager Sol 6.1/high 및 개별 로컬 검사 흐름, 실험은 Sol 6.2와 범위에 따른 effort, C 단일 실행을 사용한다. 제품 입력·회귀·실패 조건과 실제 검사 범위를 쌍마다 고정한다. D/E는 승인 전 그림자 비교이며 실행을 줄이지 않는다. 아래 작업은 제품 반영과 구분한 합성 실험이다.

| 위험 | 대표 작업 | 핵심 수용 기준 |
| --- | --- | --- |
| LOW | Work Packet의 로컬 보고 문구 | 지정 문장 한 개, 그 외 변경 없음, Markdown·기존 공통 검사 |
| MEDIUM | Gantt Task Editor 기간 문자열의 10진수 계약 | 양의 정수 및 마일스톤 0 유지, 지수·16진수·부호·분수 거부, 기존 일정 요청과 Chromium 경계 유지 |
| HIGH | 검증 CLI의 중복 단일값 옵션 거부 | 중복 `--base`·`--issue`·`--mode`를 preflight 전에 거부, 반복 `--include`/`--reports` 동작과 기존 admission 유지 |

CLI 실행과 원본 rollout을 고정 base에 연결한다. 테스트 산출물은 각 작업의 실제 변경 커밋에 `validationSource`로 별도 연결한다. 작업별 샘플 수·콘텐츠 지문, 시작 순서, 실행·재실행, 시간·토큰, 모델·effort·캐시, 실제 검증 결과를 저장한다. 모드와 모델 동시 변경의 교란을 명시하고 D/E의 조기 절감률은 산정하지 않는다.

D 실제 그림자 검토에서 source `93dcc990`과 `tests/scripts/codex-usage.test.ts`의 fast/targeted/새 발견 ID 6개가 일치했다. 첫 실제 발견의 인자 회귀는 [F922-005](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-005--vitest-선택-인자가-출력-경로로-소비됨)에 기록했다. 검증 중 source가 영향을 받아 첫 C 전체 시도를 중단했고, 통합 후보에서 새 workflow를 수행한다.

E 독립 `qa_docs` 검토에서 기존 Work Packet allowlist와 replay 회귀 누락을 발견했다. 관측 전용 경로와 행 계약으로 수정했고 [F922-006](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-006--관측-경로와-승인-자료가-섞인-문서-허용-범위)에 지적과 실제 WIP 31건을 보존했다. E 승인 전 Work Packet은 full gate가 필요하다.

B 권한 실측은 쓰기 가능 부모의 V2 read-only 역할이 부모 filesystem 권한을 상속한다는 추가 차단을 확인했다. 네이티브 쓰기 역할 다섯 개를 유지하고 읽기 전용 역할 세 개는 독립 launcher로 실행한다. 세 역할 각각의 실제 모델·effort·read-only sandbox, 쓰기 거부 및 이전 네이티브 역할 호출 거부를 합성 입력으로 확인했다. 집중 회귀 79건은 WIP 증거다. [F922-007](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-007--v2-읽기-전용-역할의-부모-권한-상속) · [실행 설정](../../AGENT_CONFIGURATION.md#읽기-전용-위임).

### 검증된 A–E의 통합 근거

- 현재 CLI 0.171.0의 별도 합성 Multi 실행은 root 151,156과 자식 16,862·16,843·16,912를 실제 롤아웃 증분으로 대조했다. 중복을 제거한 합계는 201,773이다. 중단 초기 턴의 미관측 사용량은 UNKNOWN으로 유지한다. `LOCAL:922-current-cli-family-counter-check`.
- V2 쓰기 가능 부모에서 하위 역할이 권한을 상속하는 문제를 재현했다. 독립 read-only 실행기의 researcher, ui_ux, qa_docs 세 역할에서 실제 읽기·모델·effort 및 read-only sandbox를 확인했다. 대표 합성 쓰기는 OS에서 거부됐고, 쓰기 가능 부모의 이전 researcher 요청은 unknown agent type으로 차단됐다. 기본 Single smoke는 spawn 0이며 root 포함 한도와 세 하위 실행은 합성 Multi로 확인했다. [F922-007](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-007--v2-읽기-전용-역할의-부모-권한-상속). `LOCAL:922-verified-read-only-route`.
- 통합 후보 `3b5567322d42f4a928c0f65519bd9e62aea9404e`, base `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`, fixture `82a75da94ec7540ff2041872b06468b686c9c048d5eb6b8822f24f8691b1afc9`에 `node scripts/verify-prepr.mjs --mode=workflow --base=5d840bd99d62ddbc8a74352fcc1362de8cacbf37 --issue=922 --include=tests/scripts/issue-ledger-verifier.test.ts --include=tests/e2e/project-edit-authorization.spec.ts --include=tests/e2e/project-task-persistence.spec.ts --report-dir=.prepr-reports/issue-922/role-safe-retry`를 실행했다. Node 22.14.0, npm 11.10.0, Git 밖 전용 임시 경로, 환경 지문 `f78baceb9993196ffe9e6545fe3a680e629dd173bf0b18b83d1cf92ff6ae5734` 및 시작·종료 source가 각 단계에서 일치했다. 아래 결과는 해당 SHA에 귀속한다. `LOCAL:922-role-safe-retry`.

| 통합 로컬 모드 | 실제 exit | 결과 |
| --- | ---: | --- |
| fast | 0 | 정적 검사와 production build PASS, Unit·Integration 4,048 PASS, 기존 3 SKIP |
| targeted | 0 | Unit 149 PASS, Chromium 12 PASS |
| docker | 0 | 10단계 PASS, 격리 API·SQLite 영속성 및 무결성 확인 |
| admit | 0 | 현재 소스 보고서에서 `publishAllowed=true` |

- 위 재실행 전 처음 전체 Unit에서 기존 게시 검증 4건이 실패했다. 해당 suite 단독 37건과 전용 임시 경로에서의 전체 재실행 결과를 최초 실패와 별도로 보존했다. [F922-008](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-008--전체-unit-임시-경로의-git-ancestor-검사-실패).
- D는 기존 전수 게이트를 통과한 `f9f43d6e4cf25df335aab799225db311634b1e2b`의 실제 fast·targeted 결과, 새 읽기 전용 발견의 같은 고유 케이스 7개를 대조했다. E는 같은 source의 원본 `admit` 재실행과 관측 문서만 추가한 `7e4fe4bc4ae68a978e21235f460bfa2f6fd18df6`의 Markdown·원장 검사에서 모두 exit 0이었다. E의 설치 바이트와 제품 지문은 두 source에서 일치했다. `qa_docs`의 최초 범위 지적과 수정 재검토를 보존했다. D/E 모두 `COMPARISON_PASS`, `authorizesReuse=false`이며 각각 Owner 적용 결정 대기 중이다. 사용자 승인용 세부 계약과 로컬 원본은 `LOCAL:922-reuse-approval-packet`, `LOCAL:922-phase-d-final`, `LOCAL:922-phase-e-final`에 연결한다.

### F 파일럿의 구현 관측

공통 base `3b5567322d42f4a928c0f65519bd9e62aea9404e`. 모든 실행은 local Codex CLI 0.171.0 및 실제 모델/effort 롤아웃으로 확인했고, 모드와 모델을 동시에 비교했다. 각 위험 한 쌍이며 검증 결과와 대기시간은 여기에 포함하지 않았다.

| 범위·순서 | 커밋 | 모델·effort | 입력+출력 | 캐시 입력 | 추론 출력 | 구현 초 | 독립 수용 | 재작업 | 가정 API USD |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| low-control · 1 | `cd76222e` | gpt-6.1-sol/high | 129,123 | 92,672 | 169 | 26.411 | 통과 | 0 | $0.0888 |
| low-treatment · 2 | `bfa9c4e9` | gpt-6.2-sol/medium | 57,327 | 44,416 | 0 | 17.533 | 통과 | 0 | $0.0339 |
| medium-treatment · 3 | `e0a6fca9` | gpt-6.2-sol/medium | 194,664 | 140,672 | 232 | 57.229 | 통과 | 0 | $0.1399 |
| medium-control · 4 | `93631df8` | gpt-6.1-sol/high | 387,976 | 339,840 | 814 | 91.812 | 통과 | 0 | $0.1585 |
| high-control · 5 | `3088756c` | gpt-6.1-sol/high | 461,432 | 406,400 | 804 | 88.804 | 통과 | 0 | $0.1764 |
| high-treatment · 6 | `7603ec60` | gpt-6.2-sol/high | 717,315 | 655,488 | 1,869 | 156.672 | 통과 | 0 | $0.2384 |

실행 6건은 각각 root 1개, spawn 0개다. 기록된 요청의 최대 입력은 60,263이다. API Standard 단가는 일반 입력 2달러, 캐시 입력 0.10달러, 출력 10달러를 100만 토큰당 적용했다. 캐시 쓰기 요금과 Codex 구독 실청구는 미수집이다. [OpenAI API Pricing](https://developers.openai.com/api/docs/pricing).

시행 전 추가 독립 검사에서 LOW는 두 변경 문서가 바이트 단위로 일치했고, MEDIUM은 유효/무효 기간·기준선·마일스톤 경계 모두 통과했다. HIGH의 실행기 파일은 같은 바이트였고, 반복 include는 dry-run 선택, 반복 reports는 실제 누락 근거 차단까지 확인했다. 두 dry-run은 실행 검증 증거가 아니다. MEDIUM 합성 확인 도구 자체의 최초 입력 구성 오류와 HIGH 초기 확인의 모드 전용 응답은 로컬 원본으로 남겼다.

구현 단계의 입력+출력은 대조 978,531, 실험 969,306(−0.9%)이다. LOW −55.6%, MEDIUM −49.8%, HIGH +55.5%였다. 구현 wall time은 대조 207.027초, 실험 231.434초다. API Standard 가정값은 대조 $0.4237, 실험 $0.4122다. 구독 청구와 장기 운영 회귀는 UNKNOWN이다. 캐시 상태는 로컬 측정치이며 코호트 간 상태를 고정하지 않았다. 위험도별 한 쌍이고 모델·effort·실행 방식이 함께 변하므로 원인별 절감 효과를 분리할 수 없다.

구현 세션을 추가로 재개한 사례는 0건이다. 구현 중 모델이 호출한 Unit은 대조 MEDIUM/HIGH 각 1회, 실험 MEDIUM 1회/HIGH 4회였다. HIGH 실험군은 같은 세션 안에서 세 번 실패한 뒤 테스트 하네스를 수정해 집중 6건을 통과했다. 30~50% 절감 가설을 통합 결과로 뒷받침하지 못했고, HIGH 비교에서는 기존 품질 게이트·단독 high와 필요한 독립 검토 경계를 유지한다. 추가 관측은 같은 모델·effort·캐시 조건으로 기존 모드와 workflow를 각각 비교해야 한다. [F922-009](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-009--high-파일럿-내-unit-재실행). [F922-010](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-010--파일럿-구현-토큰-절감-가설-미달). `LOCAL:922-pilot-paired-summary` `LOCAL:922-pilot-api-standard-price-scenario`.

### F 파일럿의 실제 전체 검증

표의 합계는 측정된 구현·독립 수용과 로컬 검증의 wall time을 더한 값이다. 코호트 간 대기·설치·별도 검토 시간은 포함하지 않는다. 대조군은 개별 모드, 실험군은 `workflow` 한 번으로 각 저장소의 고정 SHA를 검증했다.

| 범위 | 공통 Unit PASS | 기존 Unit SKIP | 영향 Unit PASS | Chromium PASS | Docker | `admit` | 검증 초 | 구현+검증 초 |
| --- | ---: | ---: | ---: | ---: | --- | --- | ---: | ---: |
| low-control | 4,048 | 3 | 22 | N/A | N/A | PASS | 315.631 | 342.042 |
| low-treatment | 4,048 | 3 | 22 | N/A | N/A | PASS | 294.387 | 311.920 |
| medium-control | 4,096 | 3 | 137 | 58 | 10 PASS | PASS | 1530.497 | 1622.309 |
| medium-treatment | 4,055 | 3 | 96 | 58 | 10 PASS | PASS | 1734.393 | 1791.622 |
| high-control | 4,054 | 3 | 82 | N/A | 10 PASS | PASS | 517.421 | 606.225 |
| high-treatment | 4,054 | 3 | 82 | N/A | 10 PASS | PASS | 520.292 | 676.964 |

LOW의 양쪽 `admit`은 동일한 공통 검사, 영향 경로 1개와 Docker 적용 여부를 확인했다. base·fixture·lock·환경 지문이 일치했다.

MEDIUM의 양쪽 `admit`은 동일한 공통 검사, 영향 경로 9개와 Docker 적용 여부를 확인했다. base·fixture·lock·환경 지문이 일치했다.

HIGH의 양쪽 `admit`은 동일한 공통 검사, 영향 경로 2개와 Docker 적용 여부를 확인했다. base·fixture·lock·환경 지문이 일치했다.

세 작업의 합계로 대조군 978,531→실험군 969,306토큰(-0.9%), 구현+검증 2570.576→2780.506초(+8.2%)였다. 여섯 후보의 독립 수용과 필수 검증이 통과했다. 기존 세 skip과 HIGH 구현 세션 재실행은 별도 기록했다. 표본이 위험도당 한 쌍이며 운영 회귀 관찰은 아직 없다. `LOCAL:922-pilot-paired-summary`.

### 수용 기준과 최종 기록 위치

| 기준 | 대조할 실제 근거 | 현재 남은 판정 |
| --- | --- | --- |
| AC01 | Phase A 초기·동일 세션 재개와 SIGINT 후 재개, 과거 제출 범위의 UNKNOWN, CLI 0.171.0 root+child 증분 재검산. `LOCAL:922-current-cli-family-counter-check` | 각 스레드의 유일 총량과 누락 표기를 확인했다. |
| AC02 | 실제 Sol/Astra·Terra/Luna 역할 smoke와 미지원 모델 차단, 현재 세 독립 읽기 전용 역할 및 대표 실제 쓰기 거부. [F922-007](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-007--v2-읽기-전용-역할의-부모-권한-상속) | 설치 CLI 0.171.0에서 대조했다. |
| AC03 | 기본 root-only 0 하위 실행, 실제 V2 동시 상한, 독립 하위 역할·high override의 관측과 여섯 파일럿의 단일 세션. [Agent 운영 계약](../../AGENT_CONFIGURATION.md) | 실행 모드·사유·종료 조건과 관측 동시/누적을 대조했다. |
| AC04 | 기존 `fast`·`targeted`·`docker`·`admit`을 호출한 통합 receipt, 같은 소스에서 최초 실패 후 미실행 분류와 정확 재실행. [F922-008](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-008--전체-unit-임시-경로의-git-ancestor-검사-실패) | 기존 게이트의 운영 입력·지문·실패 차단을 유지한다. |
| AC05 | 단일 Work Packet, Regression Index 조회와 최초 실패 발췌, 현재 AGENTS 지침 예산과 역할·QA 계약 자동 검사, D/E 읽기 전용 독립 검토. [로컬 검증 계약](../../LOCAL_PREPR.md) | 문서·설정·회귀를 일치시켰다. |
| AC06 | 같은 합성 suite의 fast·targeted와 새 발견에서 일치한 실제 ID 7건, 누락·skip·변조·조건 차이 차단 회귀. `LOCAL:922-phase-d-final` | 그림자 비교 PASS. 게이트 적용은 별도 Owner 결정 대기다. |
| AC07 | 이전 exact `admit` 재실행, 최종 관측 문서 링크·원장 검사, 설치·제품 지문 일치, 범위·이름 변경·변조 거부. `LOCAL:922-phase-e-final` | 그림자 비교 PASS. 게이트 적용은 별도 Owner 결정 대기다. |
| AC08 | LOW·MEDIUM·HIGH 쌍별 검증과 구현 토큰·wall time·같은 세션 재실행·표본 한계. [F922-009](../../ISSUE_922_FAILURE_ANALYSIS.md#f922-009--high-파일럿-내-unit-재실행) | 여섯 후보의 필수 검증이 실제로 통과했다. 절감 가설의 결과와 보완 조건은 F922-010에 기록했다. |
| AC09 | REUSE_REVIEW, TEST_LIFECYCLE_REVIEW, AC_TEST_COVERAGE와 원장 검산. 통합 `3b556732` exact-source 전수 통과. `LOCAL:922-role-safe-retry` | 결과를 담은 마지막 커밋을 같은 전수 게이트로 검증한다. |
| AC10 | #905/#911/#912의 수동 단계, 포장 도구 공식 서명·고정 binary·도구 옵션 대조. `LOCAL:922-publish-tool-validation` | 빌드 입력을 바꾼 Next.js 보안 수정이 포함되어 이미지 적용 가능 범위를 별도 승인한다. main·GHCR·운영 배포·종료는 각각 승인과 실행 증거가 필요하다. |

Phase C 사용 중 철회가 필요하면 문서와 운영 절차에서 기존 `fast`, `targeted`, `docker`, `admit` 개별 호출로 복귀한다. 기존 모드를 유지하고 두 LOW 경로에서 같은 입증 결과를 확인했다. Agent 설정을 철회할 때는 이전 역할 설정의 검증된 커밋과 현재 권한 경계를 비교한다. 보안 잠금 변경은 별도 커밋 `b722ae5a`에 연결되어 있다. 이미지 게시 전 exact SHA와 고유 `sha-<full SHA>` 태그를 대조하며, 승인된 운영 배포에는 기존 정상 digest·호환 SQLite 백업과 검증 절차를 연결한다. [게시 계약](../../CI_CD.md) · [배포·복구 계약](../../DEPLOYMENT.md).

배포 준비에서 main과 검증 소스 `3b556732`의 SQLite 마이그레이션 Git tree가 일치했고 복원 CLI와 Dockerfile도 동일했다. 같은 소스의 실제 합성 백업·복원 Unit 16건과 Docker API·SQLite 영속성/무결성 두 단계가 통과했다. 운영 백업의 실제 출처·호환 이미지 및 복원 준비는 승인된 배포 단계의 증거로 확인한다. `LOCAL:922-deployment-compatibility-preflight`.

MEDIUM 공통 Unit은 대조군 4,096건, 실험군 4,055건을 통과했다. 두 후보가 변경한 Task Editor suite에서 대조 97건과 실험 56건의 차이가 나왔다. 수정되지 않은 323개 suite는 case와 결과가 일치했다. 그중 322개는 원본 이름이 직접 일치했고, 한 suite는 시험 입력으로 생성한 UUID가 제목에 들어가 비교에서 해당 값만 정규화했다. 이 차이는 소요시간 비교의 해석에 포함한다. `LOCAL:922-pilot-medium-paired-unit-evidence`.

MEDIUM의 Chromium 58건은 두 실제 JSON 보고서의 case ID·상태가 모두 일치했다. `admit`의 필수 검증과 환경 지문도 일치했다. 소요 시간은 대조 1622.309초, 실험 1791.622초로 실험군이 10.4% 길었다. 모델·캐시·테스트 구현이 함께 달라 이 차이를 실행 모드별 효과로 분리하지 않는다. `LOCAL:922-pilot-medium-paired-browser-evidence`.

HIGH 후보의 실제 검증 CLI 파일은 두 커밋에서 같은 Git blob이다. 공통 Unit 4,054건과 영향 Unit 82건을 각각 통과했고, 영향 Unit 경로도 일치했다. 이 파일럿의 Chromium은 영향 선정 범위 밖이다. `LOCAL:922-pilot-high-paired-unit-evidence`.

동일 production lock `121bf26e4c2d872c34a764fc8444de67f5b72421dd92023890c43b1357652183`의 `npm audit --omit=dev --json` 재실행은 exit 0이며 알려진 취약점 0건이었다. `LOCAL:922-production-audit-current`.
