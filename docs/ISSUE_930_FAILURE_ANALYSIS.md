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

## 실제 #734 화면과 원래 포커스 단언 재현

격리된 실제 Next/SQLite 앱과 원본 `64db52ac`의 seed, 테스트 파일, Task PATCH, snapshot/동일 spec와 포커스 단언을 사용했다. 외부 진단 preload는 새 snapshot의 details 요청의 JSON 내용과 `AbortSignal`을 유지한 채 768 KiB의 trailing whitespace가 포함된 Blob으로 인코딩해 Chromium의 준비 구간을 늘렸다. renderer 시작 알림과 기존 `unroute()`가 겹칠 때 원래 `Fetch.disable`을 전달했다. 1 MiB API 제한 안에서 실행했다. 원래 업무 데이터와 제품/test 파일은 바꾸지 않았고, 전송 표현과 CDP 스케줄을 바꾼 실행은 SCOPED다.

수정 전 3/3에서 PATCH와 새 report는 HTTP 200이었다. 원래 5초 `toBeFocused`에서 실패했다. DOM은 `상세 확인 중…`이었고 Chromium은 새 요청을 기록했지만 HTTP 수신·응답, `Fetch.requestPaused`, 취소/실패가 없었다. 발신 시점의 원래 `AbortSignal.aborted`는 모두 `false`였다. 원본의 비진단 반복 6회는 모두 통과했으므로 자연 발생 확률을 추정하지 않는다.

같은 source에 #734 테스트의 route 수명 변경만 적용한 대조 3/3, 현재 main에 같은 변경을 적용한 대조 3/3에서 실제 details HTTP 200 뒤 원래 이름/포커스와 stale 409까지 통과했다. 변경은 report 보류와 scope 음성 검사를 같은 page handler 안에서 수행해 원래 낡은 report 검사와 `finally` 해제, 실제 details 전달을 유지한다. 테스트 사이에는 기존 Playwright 페이지 격리가 route를 정리한다. timeout·retry·제품 동작·API·권한·데이터 변경은 없다. `LOCAL:930/protocol-binding-bounded`, `LOCAL:930/protocol-binding-fixed-original`, `LOCAL:930/protocol-binding-fixed`.

## F930-002 — 원래 170개 선택의 탐색 재실행 중단

원본 #927의 24파일·170케이스로 worker 수명을 비교하는 추가 실행을 시작했다. 15개 통과까지 관측했을 때 최종 #930 검증과 공유 3100 포트·자원 일정을 조정하기 위해 이 탐색 run을 직접 중단했다. exit 130이다. 원래 Task 케이스는 이 run에서 NOT TESTED이며, #927 원본 전체 run의 실제 관측·원본 source의 단독 반복·별도 전체 #734 파일 실행을 비교 근거로 사용한다. 중단 로그와 JSON을 `LOCAL:930/original-suite`에 보존한다. 이 중단의 상태는 후보 최종 required gate 상태와 구분한다.

## F930-003 — 후보 공통 검사에서 기존 5초 검증 도구 검사 실패

`0a81dfe9c4af46e976290f50bad6fb52dd934b00`의 `fast`에서 버전·발견·링크·원장·의존성·타입·lint는 PASS이고 Unit은 4,125 PASS, 1 FAIL, 기존 benchmark 3 SKIP이었다. `tests/scripts/prepr-verifier.test.ts:824`의 운영 DB/URL 환경 차단 검사에서 5초 timeout이 발생했다. 준비 빌드는 NOT TESTED다. 당시 원본과 후보의 진단 Chromium이 같은 호스트에서 실행 중이었다. 자원 경합을 가설로 두고 다른 브라우저 진단이 끝난 뒤 최종 source를 순차 재검증한다. timeout이나 기존 검사 기준을 변경하지 않는다. `LOCAL:930/fast01`.

## F930-004 — 브라우저 스냅샷 생성 시 체크아웃 실행 권한 다름

`e428894547be2abf023533065dfca0f9e1e085fe`에서 공통의 4,126 PASS, 기존 benchmark 3 SKIP 및 production build, 영향 Unit 189 PASS를 확인했다. 이후 `targeted`는 `snapshot 입력 bytes가 검증 source와 다릅니다`로 BLOCKED되어 Chromium은 NOT TESTED였다. 작업 폴더를 만들 때 적용한 umask 077로 추적된 `deploy/docker/container-entrypoint.sh`가 로컬에서 0700이었다. 격리 스냅샷이 사용하는 기본 umask 022의 같은 Git Head 작업 폴더에서는 0755였다. 호스트 파일 실행 권한이 content fingerprint에 포함되어 두 지문이 달라졌다.

로컬 실행 권한만 0755로 맞춘 뒤 같은 Head의 표준 체크아웃과 content fingerprint가 일치했다. 파일 내용·Git mode·검증 코드는 그대로다. 최초 BLOCKED와 해당 source의 공통 PASS를 보존하고, 권한을 정정한 새 최종 source에서 모든 필수 단계를 다시 실행한다. `LOCAL:930/checkout-mode-proof.json`, `LOCAL:930/final-targeted`.

## F930-005 — 기존 #730 표시 단언이 #928 승인 계약보다 앞선 상태

`3d511fc07ab55379a97717172a52317599ecfdbb`의 표준 스냅샷에서 영향 Unit 189 PASS 후 #730 `실제 HTTP Milestone·리소스·WorkArea 원본 ID와 취소 후 정확한 조회 복귀`가 실패했다. 리소스 배정 대화상자의 canonical 행은 실제 표시되었지만 기본 행에 `R730`이 없었다. 현재 제품의 [#928 요청형 식별 정보](exec-plans/active/ISSUE_928.md) 계약은 기본 행에서 코드를 숨기고 사용자가 식별 정보를 열면 원문 코드와 리소스 ID를 보여준다. #930의 라우팅 변경과 무관하게 기존 단언이 예전 배치를 기대했다. 원본 trace의 실제 행·5초 timeout은 `LOCAL:930/failed-730-exact-targeted`에 보존한다.

기존 테스트에서 canonical 행의 표시, 기본 코드 비표시, 식별 정보 열기 후 원문 코드 `R730`과 정확한 ID를 검사한다. Milestone·WorkArea·권한·mutation 0·Gantt 인스턴스·닫은 뒤 포커스 단언을 유지한다. 같은 제품과 합성 fixture의 교정 #730 단독 실행 1/1 PASS를 `LOCAL:930/730-recovery`에 보존했다. 교정 전 브라우저 84개 선택은 결정적인 실패를 보존한 뒤 중단했다. 18 PASS·1 FAIL 관측, 이후 65 NOT TESTED, Playwright exit 130, 스냅샷 검증 PASS다. 정식 후보에서 기존 영향 범위를 다시 끝까지 실행한다.

## F930-006 — 이전 Chromium 실패의 HTML viewer가 root lint 입력에 포함됨

`fa43971c2619dbdf630a42cd718e05400c5dc045`의 공통 검사에서 lint가 중단됐다. 오류 259건은 모두 F930-005 실행의 `.prepr-reports/930-exact-targeted/playwright-report/trace` 아래 Playwright 생성 JavaScript에 귀속된다. 생성 HTML viewer를 private `LOCAL:930/failed-730-exact-targeted/playwright-report`로 이동했다. 원본 report JSON, step 로그, runner 결과와 trace bytes를 유지했다. ESLint 범위·규칙과 제품/test source는 그대로다. 처음 lint FAIL과 Unit/production build NOT TESTED를 보존하고 새로운 최종 source에서 검사한다. [#927의 동일한 산출물 격리 근거](ISSUE_927_FAILURE_ANALYSIS.md).

## F930-007 — #730 격리 앱 준비가 120초 안에 끝나지 않음

`a9ea6b8b3e95f9bf02c586485abd586559516011`의 공통 검증 및 production build와 영향 Unit 189가 통과했다. Chromium #730 `실제 HTTP 원본 Task·Assignment 복귀, 응답 역전·오류 차단·구버전 설정 복구`는 UI 본문 전 `isolatedApplicationRuntime` setup에서 기존 120초 제한으로 FAIL했다. trace에 해당 setup 시간은 남았지만 실제 준비 단계 내부 원인을 식별할 서버·전송 기록은 없다. 같은 Git source의 독립 원래 케이스는 1/1 PASS했다. 제품·테스트·timeout·retry 변경 없이 fresh TMPDIR와 표준 실행 권한에서 영향 검사를 전부 새로 실행한다.

그 회차에서 #730 수정 케이스와 #734 8건(원래 Task 포커스 포함)은 모두 통과했다. 84개 계획 중 28 PASS·1 FAIL 뒤 세부 근거를 보존하고 중단했다. 중단 중인 1개와 시작 전 54개는 완료 결과가 없다. Playwright exit 130, 스냅샷 provenance PASS다. HTML viewer와 원래 실패 trace는 저장소 밖 `LOCAL:930/failed-730-fixture-setup`, 단독 검사 출력은 `LOCAL:930/730-setup-control`에 보존했다.

## F930-008 — Issue UI 적용성 선언 누락으로 admission 차단

`8b6cd5e92dde976afaa74cb0e22646b4e1f90cdb`에서 공통 4,126 PASS와 기존 benchmark 3 SKIP, production build, 영향 Unit 189 PASS, Chromium 84 PASS, 스냅샷 검산과 Docker/실제 API/SQLite 재시작이 모두 통과했다. 그 source의 최종 `admit`는 `docs/ui-policy/ISSUE_930.json` 누락으로 BLOCKED됐다. 해당성 schema, 이유와 결과의 세 항목을 요구했다. 실제 실패와 모든 검사 보고서는 유지한다. `LOCAL:930/clean-admit`.

#930은 브라우저 spec·문서와 버전 메타데이터만 변경한다. UI 적용성의 구체적인 N_A를 [Issue 선언](ui-policy/ISSUE_930.json)에 추가한다. 기존 제품의 영향 브라우저 검증은 계속 필수다. 처음의 신선한 검증을 선언이 포함된 새 source에 승계하지 않고 같은 환경에서 공통·영향·Docker·admit를 모두 재실행한다.

## F930-009 — Docker의 Node 헤더 체크섬 다운로드 연결 시간 초과

`21fcf959f9d6a8cf9f56ebadc0e9d9665856ce13`에서 공통 4,126 PASS·기존 3 SKIP·production build, 영향 Unit 189 PASS·Chromium 84 PASS와 스냅샷 검산을 확인했다. Docker Buildx의 `npm ci`가 `better-sqlite3`의 native build 중 Node 26.8.2 헤더 tar HTTP 200 뒤 공식 `SHASUMS256.txt`에 연결할 때 10초 timeout으로 exit 1이었다. 빌더 정리는 통과했고 해당 회차의 이미지 smoke와 admission은 NOT TESTED다. 원본 Buildx 로그와 실패 보고서는 `LOCAL:930/policy-docker`에 보존한다. [#751의 동일 다운로드 경계](ISSUE_751_FAILURE_ANALYSIS.md).

호스트 재조회에서 공식 체크섬을 확인했다. 같은 Node 26.8.2의 이전 로컬 검증 runtime으로 격리 bridge의 공식 체크섬 파일과 헤더를 다시 요청해 모두 HTTP 200과 SHA-256 일치를 확인했다. 이 진단은 새 source의 Docker gate를 대체할 수 없다. 다음 정확 source 검증에서 Docker를 먼저 실행하며 Dockerfile, Node 버전과 체크섬 검사는 변경하지 않는다. `LOCAL:930/node26-docker-connectivity.log`.

## F930-010 — GHCR 게시 사전검증의 인증 파일명 불일치

`5bc1807692e9d04777818250d50b1adbf3a21b9f`는 영향 Unit 189 PASS·Chromium 84 PASS, 공통 Unit/Integration 4,126 PASS·기존 benchmark 3 SKIP·build, OCI/Docker·API·SQLite 재시작, UI N_A와 admission을 실제 통과해 main에 fast-forward했다. 첫 고유 태그 게시 호출에서 로컬 GHCR 인증 파일명이 승인된 `config.json` 형식에 맞지 않아 BLOCKED됐다. registry write 시도와 태그 생성은 없었다. 인증 파일 내용을 공개하지 않고 저장소 밖 소유자 전용 경로에 같은 인증을 `config.json` 및 0600으로 구성했다.

같은 source·도구 환경으로 재실행해 원래 검증한 OCI의 고유 SHA 태그를 게시했다. Registry index `sha256:5be0b1689bc3c6ccae60aaed117fc743d15767da72cc313f29ddffacf5f8f05c`, 실제 digest graph와 Docker Pull, API·SQLite smoke, source와 환경 불변을 확인했다. 원본 BLOCKED와 후속 VERIFIED 영수증을 각각 `LOCAL:930/unique-publish.log`와 `LOCAL:930/unique-publish-02.log`에 보존한다. 이 문서 후속의 이미지 게시 범위는 N_A로, 제품 이미지의 정확한 source는 위 SHA다. 정식 버전·latest의 실제 결과는 [#930 최종 기록](https://github.com/planner77/masterGantt/issues/930)과 연결한다.
