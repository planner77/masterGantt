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
