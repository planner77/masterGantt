# Issue #892 로컬 실패 원장

[Issue #892](https://github.com/planner77/masterGantt/issues/892) · [Work Packet](exec-plans/active/ISSUE_892.md) · [Regression Index](REGRESSION_INDEX.md)

## F892-001 — 초안 TypeScript 검사 실패

Node 22.14.0, npm 11.10.0에서 `npm run typecheck -- --pretty false` exit 2였다. Catalog literal union을 manifest에서 `MessageEntry`로 읽는 경계 3개와 등록 키 narrowing 1개가 실패했다. 초기 작성 단계의 미고정 후보 결과다. 공용 manifest와 서버의 타입 경계를 교정한 뒤 집중 typecheck exit 0을 확인했다.

## F892-002 — 집중 Vitest의 경로 alias 실패

14:30:01 KST 집중 실행에서 3개 suite가 import에 실패했고 테스트가 실행되지 않았다. Vitest 설정은 신규 manifest가 쓰던 TypeScript `@/` 경로를 해석하지 못했다. 상대경로로 교정하고 14:30:18 KST 재실행에서 i18n 3개 파일, 17건 PASS를 확인했다. 이 결과는 작업 중 후보의 제한 검사다.

## F892-003 — 합성 관리자 인증 fixture 401

2026-11-28 Chromium 예비 실행에서 최초 POST /api/project-master/admin-sessions 및 뒤이은 private GET이 401로 끝났다. 관리자 로그인 입력으로 돌아가 검색 요소를 찾지 못했으며 120초 elapsed, 0 PASS/1 FAIL, exit 1이다. trace의 HTTP 상태와 설치 코드를 대조해 합성 초기 비밀번호 길이 13자가 기존 bootstrap 조건의 제외 구간에 있음을 확인했다. 합성 fixture를 17자로 조정했다. 브라우저 renderer의 실제 동작과 최종 같은 source 검증은 재실행에서 판정한다. 원시 trace는 로컬에 보존한다.

## F892-004 — 백엔드 집중 검사의 기존 테이블명 오타

백엔드 집중 Vitest의 이전 카탈로그 revision 비영향 테스트가 `logistics_catalog_state`를 조회해 실제 테이블이 없다는 오류로 실패했다. 11건 중 10 PASS/1 FAIL, exit 1이다. 테스트의 조회를 현재 schema에 있는 `logistics_type_catalog_state`로 교정했다.

## F892-005 — 브라우저 시험의 필드 locator 범위 오류

05:33~05:35 UTC 두 번째 집중 실행은 기존 Project Master 로그인, 다국어 목록과 상세 열기까지 성공했다. 중첩된 `has` locator가 상세 영역을 중복 스코프에 넣어 한국어 초안 입력을 찾지 못했다. 120초 timeout, exit 1, 0 PASS/1 FAIL이다. UI와 일치하는 언어 영역별 locator로 교정하며 최초 예비 trace는 로컬에 보존한다.

## F892-006 — 신규 원장 레코드의 필드명 및 case 누락

추가한 네 failure에서 Primary Issue 필드명이 schema와 달랐고 연결한 테스트 case 이름이 비어 있었다. 고정 base를 지정한 `verify-issue-ledger.mjs` 검산이 여덟 오류로 실패했다. 기존 레코드는 보존하고 새 레코드만 교정한 뒤 같은 명령이 exit 0을 반환했다.

## F892-007 — 독립 Chromium snapshot의 의존성 symlink

소스 불변 확인용 진단 snapshot에서 checkout 바깥 node_modules symlink를 Turbopack이 거부했다. 준비 중 실행을 중단해 exit 130이며 제품 테스트는 실행되지 않았다. 같은 설치 내용을 hardlink로 연결한 독립 snapshot을 만들었다.

## F892-008 — 412 오류의 테스트 locator 중복

독립 Chromium에서 실제 로그인, 초안 저장·검증, 게시와 별도 브라우저 적용 및 철회에 도달했다. 412 이후 전역 alert 검사에 Next route announcer까지 매칭되어 strict mode가 실패했다. 관리자 영역으로 locator를 한정했다. 세션 회수와 반응형 후속 확인은 이 케이스에서 미도달이다. 같은 진단의 별도 native 125%·KO/EN/VI·장문/Tab 검사는 18초에 PASS였다.

## F892-009 — Markdown 본문과 placeholder의 locator 중복

독립 Chromium의 #892 Task·Gantt 케이스에서 selector가 실제 contenteditable과 placeholder 모두에 매칭되어 strict mode로 실패했다. 8.5초 scoped 실패다. 실제 contenteditable로 범위를 제한했다. 게시 갱신과 fallback 후 동일 편집 상태 확인은 재실행에서 판정한다.

## F892-010 — 412 이후 초안 검사 locator 범위 불일치

독립 probe 4에서 412 다음 `toHaveValue`가 상세 영역의 input을 찾지 못했다. 같은 실패 snapshot에는 해당 locale의 보존된 실제 값이 표시됐다. 실제 KR 편집 영역과 input을 고정한 probe 6은 수동 새로고침 경합까지 포함한 단일 관리자 흐름 30.2초 PASS였다. 최종 source gate와 별개로 보존한다.

## F892-011 — additive migration의 기대 목록 갱신

14:41:29 KST 영향 Unit 19파일 197건 중 195 PASS/2 FAIL이었다. 새 테이블 4개와 전체 pending migration 갯수를 기존 테스트가 반영하지 않았다. 14:42:38 KST 후속 198건 중 196 PASS/2 FAIL은 새 index 목록과 기존 Project cascade 기대에 전역 번역 테이블을 잘못 넣은 교정 오류였다. 기존 Project cascade 범위는 복구하고 전체 schema의 정확 목록을 갱신했다. 14:43:02 KST 해당 영향 검사는 19파일 198건 모두 PASS였다.

## 독립 소스 검토에서 보완한 항목

공식 native Gantt의 header 정규화가 다른 문자열 키와 동일한 게시 최종값을 다시 번역하는 경계를 검토했다. 충돌 때 Grid 공개 header cell에서 문구를 text로 한 번만 렌더한다. 실제 게시 browser 테스트에 동시 충돌 값을 넣었다. 기존 관리자 수동 갱신과 저장 후 조회의 revision 경합, 공개 snapshot의 실제 백업 복원 이후 낮아진 revision, 언어별 게시 검증 결과를 현재 적용 문구 대조와 함께 검토했다. 정확 source의 재검증 결과를 업무 이슈에 연결한다.

## F892-012 — 새로고침 중 초안 경합 검토로 후보 fast 중단

`717390cbaacb76f9cd4cf377a2490c50c0a654f4`의 fast가 정적 7단계를 통과했다. 독립 검토가 지연된 관리자 GET 도중 새로 입력한 초안도 보호해야 함을 찾아 Unit 실행 중 이 후보를 중단했다. 실제 05:47:11.511~05:50:42.777 UTC, exit 1, report BLOCKED, source/환경 stable이다. Unit 전체·production build 결과는 미완료이며 후속 커밋에서 다시 검사한다.

## F892-013 — 지연 GET의 Playwright 정리 경합

격리 브라우저의 지연된 목록 조회 중 언어 입력, Override 제거, 저장이 비활성임을 확인했다. 다만 요청 재개 완료 전 `unroute`가 실행되어 Playwright가 `Route is already handled`로 실패했다. 응답 진행 완료를 먼저 기다리도록 진단 harness 순서를 교정했다.

## F892-014 — 전체 Unit의 테스트·라우트 인벤토리와 영향 규칙

`48bf042971bdc0091d37f8351aa5db48db89e0c1`의 첫 전체 workflow는 05:55:09.652 UTC에 fast Unit에서 실패했다. 4,075 PASS, 3 FAIL, 기존 벤치마크 3 SKIP이다. 원인은 새 관리자 spec의 보존 인벤토리 등록 누락, 공용 번역 영향 규칙의 독립 조회 panel 단독 변경에 대한 과도한 매칭, 그리고 기존 정확 보안 route 기대 목록의 새 3개 경로 누락이다. 원본 계획의 147개 역사 기록은 보존하고 현재 spec 인벤토리를 148개로 갱신했다. 기존 panel rule은 해당 실제 조회/locale 회귀를 담당하며 공용 manifest/runtime 변경의 새 소비자는 별도로 검증한다. 세 API는 현재 명령/보안 expected 목록에 추가했다.

## F892-015 — 현재 spec 수와 역사적 spec 수를 비교한 집중 회귀

위 수정을 적용한 첫 집중 검사에서 역사 메타데이터 147개와 신규 spec을 추가한 현재 148개를 직접 비교하는 과거 단언 하나가 남아 78 PASS/1 FAIL, exit 1이었다. 기록 당시 147개와 현재 148개를 각각 정확 검사하는 구조로 교정했다. 집중 재실행 4파일 85건 PASS, exit 0이며 새 후보의 전체 workflow는 별도로 실행한다.

## F892-016 — #816/#822 32px 격리 fixture 실행 준비 중단

`2453b4aac718959966fe8eb8e1dcedefd617c090` 동일 source/환경의 영향 검사에서 32px 케이스의 `isolatedApplicationRuntime` 준비가 약 120.054초에 종료됐다. 제품 시험은 0ms로 실행되지 않았다. trace 안에는 서버 준비/네트워크 진단이 없어 정확한 하위 지연 원인은 UNKNOWN이다. 같은 회귀의 34px와 28px 케이스는 원래 실행에서 PASS였다. 같은 Git source의 독립 실제 32px 단일 진단도 exit 0, 19.1초 PASS였다. fixture 및 기존 시간 제한을 유지하며 최종 전체 재검증으로 판정한다.

## F892-017 — #891 390px 우클릭 전 문서 스크롤 정착

같은 정확 source의 영향 검사에서 390px Task Editor의 메뉴 visible 통과 뒤 메뉴 count가 0으로 5초 동안 유지됐다. 원래 trace의 HTML scrollTop은 우클릭 전 1px, 메뉴가 나타났을 때 73px, count 검사 직전 52px였다. 마지막 공개 번역 GET은 우클릭보다 약 720ms 먼저 완료됐다. #891 F891-028의 브라우저 스크롤 경합과 일치하지만 정확한 닫힘 callback은 미확정으로 보존한다.

독립 원래 케이스 재실행은 24.1초에 PASS였다. 실제 메뉴를 여는 대상 행을 먼저 중앙으로 스크롤하고 기존 Gantt 정착 검사로 현재 API/HTTP revision·행·native geometry를 확인한 다음 우클릭한다. 범위는 390px의 기존 준비 동작이다. 기존 메뉴·다이얼로그·5폭 단언과 시간 제한을 유지했다. 교정 진단은 17.2초 PASS였으며 두 우클릭 전후 HTML scrollTop이 52px에서 동일했다.

두 원본 실패가 포함된 영향 검사 `06:01:56.348–06:50:28.669 UTC`는 Unit 795 PASS, Chromium 210 PASS/2 FAIL/0 SKIP, exit 1이다. source/환경 stable, Chromium snapshot audit PASS다. 당시 Docker 및 admission은 미실행이다.

## F892-018 — 보존 HTML trace 산출물의 lint 혼입

`9f7c620df02060b7817e24f855d0543c31aaf2df`의 fast 첫 실행은 06:52:48.792 UTC에 lint exit 1로 끝났다. 오류 259건은 모두 이전 workflow02가 생성한 HTML trace viewer assets에서 나왔다. 같은 checkout의 원본 실행 결과·runner JSON·trace zip을 보존하고 HTML viewer 디렉터리만 저장소 밖 전용 증거 폴더로 옮겼다. ESLint 규칙 및 제품 코드를 바꾸지 않았다. [F921-019](ISSUE_921_FAILURE_ANALYSIS.md)의 기존 산출물 보존 절차를 재사용했다. 이후 필수 단계는 이 실행에서 미실행이다.

## F892-019 — #456 Chromium 화면 캡처 응답 timeout

`1e5367ba9e2cd95880dda3987af244b73c97d944`의 동일 source 영향 실행 `06:58:45.114–07:57:57.222 UTC`은 Unit 795 PASS 뒤 Chromium 209 PASS/3 FAIL/0 SKIP, exit 1이었다. 이전 32px 준비와 #891 390px 메뉴 케이스 및 #892 신규 네 케이스는 이 실행에서 모두 PASS였다. 새 세 실패는 #456 첫 screenshot에서 글꼴 로드 완료 후 화면 캡처가 각각 약 117초, 88초, 25초 동안 반환되지 않은 경우다. 해당 호출 전 UI 경로에 도달했다. 원본 screenshot trace에는 캡처 시작 뒤 새 main-frame document 요청이 없어 캡처 지연의 하위 원인은 UNKNOWN이다. source/환경 stable과 browser snapshot audit PASS는 전체 Chromium 실패와 구분한다.

같은 Git source의 독립 Chromium 3건은 33.7초에 PASS였고 캡처 옵션만 기존 UI 증거 방식인 `animations: "disabled"`로 일치시킨 독립 실행도 29.2초에 3건 PASS였다. 독립 환경에서 지연을 재현하지 못했으므로 원인 규명으로 해석하지 않는다. 캡처 때만 애니메이션을 안정화하고 다섯 폭의 실제 이미지·geometry와 상호작용 단언, 시간 제한을 유지한다. [Playwright screenshot API](https://playwright.dev/docs/api/class-page#page-screenshot)

## F892-020 — Standalone Docker에 번역 후보 원본 파일 포함

`1b67838834b35647fec885b132e40f57409dde43` Docker 검증은 OCI build·SBOM/provenance 검증과 로컬 image load를 통과했다. 08:11:54.139 UTC에 image policy가 exit 1로 끝났다. 같은 로드 산출물을 재검사하니 금지된 `/app/src` 아래 파일은 `lib/i18n/unused-app-messages.json` 하나였다. Next.js Standalone output tracing에서 import한 원본 JSON이 포함됐다. 목록은 동일한 값을 가진 생성 TypeScript 모듈로 바꾸고, 인벤토리 생성 시 자기 자신의 상수는 참조 후보에서 제외한다. 목록 재생성 단언과 이미지 정책을 유지한다. 이 실패의 로컬 OCI index는 `sha256:8dc88475d5a55c5d36e1f675b644d5a1d56b1fc23586b17c297f9a21a750bf5c`이며 GHCR에는 게시하지 않았다.

## F892-021 — 로컬 Chromium 검증 도중 최신 main 이동

`617cd33da0076f6e4b9b14c814800776ec0105c0`의 시작 기준은 `111a897b0dd6e463d1d5e3ad1269351685938c68`였다. #924가 원격 main을 `18b8da1e96cf2e03f3120c2be105c1564ecaaf35`로 갱신했다. 원래 targeted 동작은 시작 기준으로 고정됐지만 시각 증거의 기본 `origin/main` 조회가 변경된 기준을 기록했다. 출처 검사에서 차이를 확인하고 08:43:32.958 UTC에 검증을 중단했다. 실제 검증기 exit 1/BLOCKED, 영향 Unit 795 PASS, Chromium 56 PASS/1 중단/155 미실행이다. 이전 후보의 fast와 Docker 및 브라우저 원본은 해당 source로 보관한다.

새 main을 첫 부모로 #892 구현을 통합했다. #924의 원장 prefix와 문서 및 테스트를 보존한다. 새 후보에서 검증과 시각 증거에 동일 exact 기준 및 source를 고정하고 공통·영향 Chromium·Docker·admission을 재실행한다.
