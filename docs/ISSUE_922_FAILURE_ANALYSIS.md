# Issue #922 실패 원장

## F922-001 — 잘못된 JSONL 레코드 분류

2026-11-27 23:38 KST, source `5d840bd99d62ddbc8a74352fcc1362de8cacbf37`의 Phase A WIP에서 `npm test -- --maxWorkers=2 tests/scripts/codex-usage.test.ts tests/scripts/prepr-verifier.test.ts` exit 1(56 PASS, 1 FAIL)이었다. 합성 JSON 문자열은 레코드가 아니므로 입력 오류 exit 2가 기대값이었고, 파서는 이를 사용량 미수집 exit 1로 분류했다. 검증 오류 분류는 도구 결함이며 운영 영향은 없다. `LOCAL:922-wip-targeted`

파싱 결과가 `type`이 있는 레코드인지 확인하도록 수정했다. 23:39 KST에 같은 명령을 실행해 exit 0(57 PASS)을 관측했다. WIP에는 source fingerprint 미수집이며 최종 admission 증거는 별도 `verify:prepr` 실행에 연결한다. `LOCAL:922-wip-targeted-fixed`
