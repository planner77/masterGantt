# #930 실패 분석과 검증 기록

최초 실패는 [#927 F927-005](ISSUE_927_FAILURE_ANALYSIS.md#f927-005--기존-734-저장-후-상세-post-pending의-단발-실패) 원장에 있다. 이 문서는 #930의 재현·원인 비교·교정을 기록한다. 최초 FAIL과 기존 #927 최종 재시험 PASS를 함께 보존한다.

## 원본 trace 재검토

`64db52acc86a4dc30008e78725dc8a32140894e7`에서 Task PATCH와 새 report POST는 HTTP 200이었다. 새 snapshot과 동일 spec, `data-ready=true` 뒤 `Task 원본` 버튼의 기존 5초 포커스 검사가 실패했다. trace의 마지막 details 요청은 이전 상세와 다른 새 snapshot을 사용했다. 이 요청은 `setNetworkInterceptionPatterns`가 시작되고 약 11.3ms 뒤, 끝나기 약 1.0ms 전에 시작됐다. trace 종료까지 응답과 `requestfailed` 이벤트가 없었다. 처음 상세를 열 때 중단된 별개 요청은 후속 details 200과 짝을 이룬다. 원본 서버는 health 200이었으며 teardown 관측에 OOM과 SQL 오류가 없었다. 원본에는 Chromium CDP `Fetch.requestPaused`의 원시 transcript가 없으므로 내부 시점은 아래 대조와 구분한다.

## 원인 범위를 좁힌 실험

- Playwright 1.63.0 코드는 마지막 `page.unroute()`에서 Chromium의 `Fetch.disable`을 보낸다. 고정 Chromium 153.0.8010.12에서 `NotifyClient()`는 쿠키와 요청 body를 비동기로 읽고, 끝나면 `waiting_for_resolution_`을 설정한다. 준비 중 `Detach()`가 실행되면 `interceptor_`가 없어지지만 시작 대기 중인 요청을 재개하지 않는다. Chromium의 변경은 준비 단계도 재개할 수 있도록 상태를 추가했다. [Playwright `unroute`](https://playwright.dev/docs/api/class-page#page-unroute), [고정 Chromium 소스](https://github.com/chromium/chromium/blob/153.0.8010.12/content/browser/devtools/devtools_url_loader_interceptor.cc), [수정 및 Chromium 회귀](https://github.com/chromium/chromium/commit/a8156242fd5eabbb3c04eba91eb9349a0fd0d7eb).
- 로컬 HTTP/CDP에서 동일 Chromium 153과 합성 Blob POST로 `Fetch.disable`을 요청 시작과 겹치게 했다. 8/8이 5초 동안 pending이었다. 서버 수신, `Fetch.requestPaused`, `Network.loadingFailed`가 각 0건이었다. 요청이 끝난 뒤 해제한 대조는 8/8 HTTP 수신과 응답을 확인했다. 동일 경합을 Chromium 158.0.8127.88에서 실행한 대조도 8/8 수신과 응답을 확인했다. JSON 문자열의 즉시 해제 대조 30회와 작은 Blob 대조 12회는 모두 응답했다. 합성 Blob 실험의 요청 body는 #734 기본 fixture와 다르다.
- 수정 전 원본 Git source에서 #734 단일 공개 테스트를 `--workers=1 --retries=0 --repeat-each=6 --trace=on`으로 실행했다. 6회 통과했다. Playwright driver의 해제 타이밍을 실제 상세 요청에 맞춘 별도 진단 8회도 통과했다. 이 중 관측한 `Fetch.requestPaused`가 해제 ACK 전에 도착하는 순서에서는 원본 증상을 만들지 못했다. 같은 Git source/합성 업무 데이터라도 driver를 계측한 실행은 SCOPED다.
- 격리 Chromium 네트워크 서비스 스케줄을 바꾼 진단은 report 완료 전에 서비스를 대기시켰을 때 report 전송도 함께 지연됨을 확인했다. report body 직후에만 대기시킨 진단에서는 정지 구간의 details 발신과, 해제 ACK 이후 서버 수신·200을 관측했다. 이 두 조건에서 발생한 지연을 원본의 5초 무응답과 같은 것으로 세지 않는다.
- 초기 renderer binding 계측은 Playwright 내부 binding에서 진단 payload를 잘못 처리해 별개 오류가 났다. 해당 probe 로그와 trace를 보존하고 계측 binding을 분리했다. 이는 #734 원본 실패의 재현 건수에 포함하지 않는다.

`LOCAL:930`에 진단 명령과 로그, JSON, trace를 보존한다. 원본은 `LOCAL:927-failed734-exact03`에 있다. 공개 기록에는 경로 템플릿, 정제한 이벤트와 판정만 담는다. 위 결과로 Chromium의 경합과 유력한 원본 원인을 확인했다. #734 원래 UI 시나리오의 같은 실패 재현과 최종 source 검증은 실제 결과로 추가한다.

## F930-001 — 진단 renderer binding과 Playwright listener 충돌

최초 renderer binding 진단에서 구분되지 않은 진단 payload가 Playwright binding의 JSON 파서에 전달됐다. 원본 소스의 details는 HTTP 200으로 끝났고 다른 단계에서 실패했다. private 진단에서 binding 이름을 분리하는 수정과 1.63.0 내부 seam의 로드 실패도 원본 로그 그대로 보존했다. 정상 discovery로 계측을 확인한 뒤 다시 실행한다. 이 단계의 FAIL은 제품 실패의 재현과 구분한다. `LOCAL:930/protocol-binding-string`, `LOCAL:930/protocol-binding-padded`.
