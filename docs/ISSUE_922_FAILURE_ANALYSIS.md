# Issue #922 실패 원장

## F922-001 — 잘못된 JSONL 레코드 분류

2026-11-27 23:38 KST, source `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`의 Phase A WIP에서 `npm test -- --maxWorkers=2 tests/scripts/codex-usage.test.ts tests/scripts/prepr-verifier.test.ts` exit 1(56 PASS, 1 FAIL)이었다. 합성 JSON 문자열은 레코드가 아니므로 입력 오류 exit 2가 기대값이었고, 파서는 이를 사용량 미수집 exit 1로 분류했다. 검증 오류 분류는 도구 결함이며 운영 영향은 없다. `LOCAL:922-wip-targeted`

파싱 결과가 `type`이 있는 레코드인지 확인하도록 수정했다. 23:39 KST에 같은 명령을 실행해 exit 0(57 PASS)을 관측했다. WIP에는 source fingerprint 미수집이며 최종 admission 증거는 별도 `verify:prepr` 실행에 연결한다. `LOCAL:922-wip-targeted-fixed`

## F922-002 — Next.js 보안 경고로 공통 빌드와 admission 차단

2026-11-27 23:46 KST, exact source `d52464f43ffe34b4f5ea48456fb1c9c74c28a5ab`의 `verify:prepr --mode=fast`가 exit 1이었다. Unit·Integration 4,019 PASS / 기존 3 SKIP 이후 production build의 Next.js 16.4.2 보안 검사가 `SecurityFatalError`로 중단됐다. `npm audit --omit=dev --json`은 exit 1, moderate 취약 패키지 1개와 관련 권고 7건을 보고했다. 해당 범위의 최초 수정은 16.4.5이며 npm audit가 제시한 버전은 16.4.6이다. 운영 환경의 적용 조건은 조사 범위 밖이다. [Next.js 보안 릴리스](https://github.com/vercel/next.js/releases/tag/v16.4.5). `LOCAL:922-fast` `LOCAL:922-npm-audit`

같은 source/fixture/환경에서 영향 Unit 79 PASS와 격리 Docker 10단계 PASS를 확인했다. 23:51 KST `verify:prepr --mode=admit`는 공통 빌드 실패를 반영해 exit 1, `publishAllowed=false`였다. 원본 보고를 보존하며, 의존성 보안 수정이 별도 승인되어 적용된 후 해당 source로 최종 검증을 다시 수행해야 한다. `LOCAL:922-targeted` `LOCAL:922-docker` `LOCAL:922-admit`

2026-11-28, 수정 후보 `b722ae5a18566c17cfdd0301b2fc4f7ebe47293b`에서 Next.js 16.4.6 고정 후 `npm audit --omit=dev --json` exit 0, 취약 패키지 0개를 확인했다. npm 레지스트리 `dist.integrity`·tarball과 Next 관련 잠금 10개를 대조했고, 기존 Core 캡처·검증기 회귀는 68건 통과했다. 이 결과는 수정 후보의 검사이며 최종 source의 공통·영향·Docker·admission은 별도 실행한다. `LOCAL:922-next-audit-candidate` `LOCAL:922-next-fixture-candidate` `LOCAL:922-next-registry-lock-verified`

## F922-003 — V2 동시 하위 실행 한도 해석

Codex 0.171.0의 합성 smoke에서 기존 `[agents]` 한도 3만 적용한 경우 네 번째 하위 spawn이 시작됐다. V2 전용 한도를 3으로 설정하니 root와 두 하위 실행 뒤 세 번째와 네 번째가 거부됐다. V2 한도 4에서 root + 하위 3개가 시작됐고 네 번째 요청은 `agent thread limit reached`가 확인됐다. CLI 자체 exit 0과 협업 도구의 거부는 별개로 기록했다. 프로젝트 설정은 검증된 V2 전용 한도를 사용한다. `LOCAL:922-phase-b-runtime-summary`

## F922-004 — 문서 지문 테스트 하네스의 중복 JSON

Phase E의 첫 합성 테스트에서 인라인 Node 실행의 첫 인수가 검토기 파일 경로와 같아 모듈을 import하는 동안 CLI 본문도 실행됐다. 두 JSON 응답이 이어져 9건 실패, D 관련 7건 통과였다. 하네스에 별도 첫 인수를 추가해 import와 CLI 실행을 구분했고 같은 회귀 16건 통과를 확인했다. `LOCAL:922-evidence-focused` `LOCAL:922-evidence-focused-discovery`

## F922-005 — Vitest 선택 인자가 출력 경로로 소비됨

D의 첫 실제 case discovery에서 `--json` 바로 뒤의 대상이 선택 인자 대신 출력 경로로 해석됐다. 해당 합성 Vitest suite가 발견 JSON 2,653행 레코드로 덮어써졌고, 별도 checkout에 없던 C 검증의 source에도 영향이 발생했다. 생성물을 ignored 위치에 보존하고 `93dcc990`의 원본 바이트로 복구했다. 같은 C workflow에서 완료된 fast와 targeted 보고를 보존했고 진행 중 Docker·workflow를 SIGINT로 종료했다. 이 시도의 최종 admission은 미실행 상태다. `LOCAL:922-phase-bc-exact` `LOCAL:922-phase-d-actual`

선택 경로를 먼저 지정하고 `--json`을 마지막 인자로 옮겼다. source 쓰기 여부와 인자 순서를 단위 회귀로 확인했다. 수정 후 원본 checkout은 clean, 실제 fast/targeted 및 새 발견의 ID 6개가 일치했고 검토 결과 `authorizesReuse=false`를 확인했다. 통합 후보는 별도의 동일 source workflow로 재검증한다. `LOCAL:922-evidence-readonly-discovery` `LOCAL:922-phase-d-actual-recovered`

## F922-006 — 관측 경로와 승인 자료가 섞인 문서 허용 범위

독립 `qa_docs` 검토 `/root/evidence_review`는 정확 source `00dccf9e`에서 Work Packet 전체 경로 허용이 승인·검증 의무를 바꾼 문서도 관측용으로 분류할 수 있다고 지적했다. 문서 지문 단위 테스트가 prior admission 재실행·설치 바이트·Markdown/원장 실패를 직접 검사하지 않는 점도 지적했다. 해당 후보의 실행을 작업 중단으로 남겼다. `LOCAL:922-integrated-exact` `LOCAL:922-independent-evidence-review`

별도의 순수 관측 파일과 append-only 날짜·케이스 수 행을 사용한다. Work Packet·원장·운영 계약은 검증 입력 지문에 포함한다. 원본 앞부분 변경과 승인 문단 추가, replay 실패·설치 drift·receipt 변조·문서 검사 실패의 음성 회귀를 추가했다. WIP 두 파일 31건을 확인했으며 exact-source 검증과 실제 replay는 별도다. `LOCAL:922-evidence-independent-followup`

## F922-007 — V2 읽기 전용 역할의 부모 권한 상속

설치 CLI 0.171.0에서 부모가 `workspace-write`면 역할 TOML이 `read-only`여도 세 하위 세션의 실제 permission이 `workspace-write`였다. `researcher`가 폐기 가능한 합성 marker를 생성했다. 역할에서 shell 기능을 끈 뒤에도 V2의 별도 편집 기능이 합성 marker를 생성했다. 이전에 read-only 부모로 수행한 모델 smoke는 이 경계를 검증하지 못했다. `LOCAL:922-read-only-role-probe` `LOCAL:922-role-feature-guard`

읽기 전용 역할 세 개를 독립 `codex exec --sandbox read-only` 경로로 옮겨 역할 8개를 유지했다. 세 역할 모두 실제 샌드박스·모델·effort와 합성 읽기를 확인했다. 쓰기 가능 부모의 이전 역할 요청은 `unknown agent_type`으로 거부됐다. 독립 read-only 환경의 합성 쓰기는 파일시스템 검사에서 거부됐다. `LOCAL:922-verified-read-only-route`

런처 인자 회귀의 최초 WIP 문자열 표기 오류로 해당 suite가 transform 단계에서 실패했다. 인용부호 수정 뒤 같은 3개 파일의 79건이 통과했다. `LOCAL:922-role-safety-focused` `LOCAL:922-role-safety-focused-recovered`

## F922-008 — 전체 Unit 임시 경로의 Git ancestor 검사 실패

2026-11-28 KST, 고정 source `3b5567322d42f4a928c0f65519bd9e62aea9404e`에서 첫 workflow `fast`의 기존 `tests/scripts/local-publish.test.ts` 합성 게시 검증이 비공개 증거 경로의 Git ancestor 검사에서 막혔다. 전체 Unit exit 1, 4044 PASS, 4 FAIL, 기존 3 SKIP이다. Production build와 후속 targeted·Docker·admission은 미실행이다. 당시 공용 임시 경로의 Git 상태가 달라진 원인은 UNKNOWN이다. `LOCAL:922-role-safe-exact`

같은 source의 해당 suite를 집중 실행해 37건 통과를 확인했다. Git 밖의 권한 0700 임시 경로를 전체 workflow에 고정해, fixture와 lock을 보존한 별도 환경에서 다시 검증했다. 재실행 fast Unit exit 0, 4048 PASS, 0 FAIL, 기존 3 SKIP이며 production build도 통과했다. 같은 환경에 연결된 전체 재실행에서 targeted Unit 149건, Chromium 12건, Docker 10단계와 최종 admission이 통과했다. `LOCAL:922-role-safe-retry`

## F922-009 — HIGH 파일럿 내 Unit 재실행

HIGH 실험군 `7603ec60`의 구현 턴에서 동일 suite를 네 번 실행했다. 최초 집중 실행 exit 1, 6 FAIL과 필터 제외 54였다. 전체 suite 실행 exit 1, 30 PASS·30 FAIL에는 `spawnSync git EPERM`가 있었다. 다음 집중 실행 exit 1, 3 PASS·7 FAIL과 필터 제외 50이었다. 하위 프로세스 stdout·stderr를 별도 파일 descriptor로 받도록 합성 하네스를 수정한 뒤 집중 실행 exit 0, 6 PASS와 필터 제외 54를 확인했다. 독립 실행은 중복 옵션을 차단한 실제 CLI 결과와 반복 가능한 옵션의 허용 경계를 확인했다. `LOCAL:922-pilot-high-treatment-exec`.

위 실행은 같은 턴 안의 세 번 재실행과 테스트 하네스 수정으로 집계한다. 별도 Codex 재개는 없었다. 집중 실행의 필터 제외와 파일럿의 전체 공통·영향 검사에서 적용하는 기존 skip을 구분한다. 합성 변경은 파일럿 작업 트리에 한정해 보존한다. `LOCAL:922-pilot-implementation-unit-calls`.

## F922-010 — 파일럿 구현 토큰 절감 가설 미달

고정 base `3b5567322d42f4a928c0f65519bd9e62aea9404e`에서 독립 수용을 통과한 합성 구현 세션 6개의 입력+출력 토큰은 대조군 978,531, 실험군 969,306였다. 합산 절감률은 0.94%이며 HIGH 실험군은 55.5% 늘었다. 실제 계측 가설 비교는 exit 1이었다. 이 계산의 범위는 구현 세션이며, 가설 결과와 필수 검증·admission 판정은 별도다. `LOCAL:922-pilot-implementation-hypothesis`.

위험도별 한 쌍에서 모델·effort·캐시·같은 세션 재실행이 함께 변했다. 기존 품질 게이트와 독립 검토 범위를 유지하며, 원인별 효과는 같은 모델·effort·캐시 조건에서 개별 실행과 `workflow`를 다시 비교한다. 운영 회귀와 추후 재작업은 실제 관찰이 필요한 별도 항목이다.
