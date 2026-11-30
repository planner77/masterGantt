# Issue #932 실패·재검증 원장

[Work Packet](exec-plans/active/ISSUE_932.md). 착수 기준 `3b4992979758eda5ebf0374c72962ff27bb3cb8c`.

## F932-001 — Task 참조 설비의 WorkArea 변경과 AC04 충돌

2026-11-30 KST, LOCAL_PREP, BLOCKED. 분류는 요구/기존 계약 충돌이다. SQLite 합성 설비·Task fixture에서 현재 직접 Task 참조 후 WorkArea를 변경하면 409 `EQUIPMENT_WORK_AREA_IN_USE`이며 ordinary field와 Project revision도 유지된다. 기존 Target 참조에도 같은 409 보호가 적용된다. AC04의 성공 후 Task 관계 보존을 기존 API 동작 그대로 실현할 수 없다.

기준 source에서 `npm test -- tests/server/process-catalog/process-context-service.test.ts tests/server/process-catalog/project-work-areas.test.ts tests/server/templates/logistics-template-graph.test.ts`는 3파일 60 PASS, exit 0. 이는 현재 409가 회귀로 보호됨을 확인한 기준 검사다. 변경 source 검증은 미실행이다.

Owner가 AC04의 409 유지 또는 Task만 예외 허용 범위를 결정하면 동일 원장에 계약 결정과 회귀 실행을 추가한다. 참조 삭제, stale/권한, Task/Issue·KPI/일정·Copy/Template 영향은 변경 후에도 검증 대상이다.

### F932-001 후속 계약 결정

Owner가 선택지 2를 승인했다. Task 직접 연결만 WorkArea 변경 보호 대상에서 제거하고 기존 Target membership 및 원본 영구 삭제 보호를 각각 유지한다. 같은 endpoint와 transaction으로 링크를 변경하며 Task UUID 관계를 읽어 전후를 비교한다.

## F932-002 — WorkArea 배열의 UUID 정렬과 테스트 입력 순서 차이

2026-11-30 KST, UNIT, 최초 구현 중 `npm test -- tests/server/process-catalog/process-context-service.test.ts tests/lib/i18n-phase-c.test.ts`, exit 1, 22 PASS / 1 FAIL. PATCH 응답은 200이었고 같은 두 링크가 보존됐다. fixture는 입력 순서를 기대했지만 기존 DTO는 공정·구역 UUID 기준으로 정렬한다. 회귀에서 집합과 개수를 함께 단언하여 순서만 제외한다. 원본 ID·수량·Task 비교는 유지한다.

## F932-003 — 공유 유형의 기존 현지화 이름을 fixture가 축약

후보 `ebf2623e`, 2026-11-30 KST, PLAYWRIGHT, exit 1. 격리 E2E에서 1건 실행했다. 검사 구역에 실제 렌더된 유형은 `AMR (자율이동로봇)`인데 새 테스트가 정확히 `AMR`을 요구해 focus 검사가 실패했다. [#931의 catalog 표시명](PROJECT_UX.md#issue-931-공정설비-관리)을 유지하고 검사 구역 바로 아래의 실제 유형 행과 보이는 포커스를 검증하도록 locator를 고쳤다. 최초 결과는 LOCAL:932/browser-initial.log와 합성 trace에 보존했다.

## F932-004 — 공유 연결 대화상자의 최초 검색 포커스

후보 `4f4f5bdf`, 2026-11-30 KST, PLAYWRIGHT, exit 1. 실제 dialog가 열리고 검색 입력은 렌더됐지만 기본 포커스는 검색으로 이동하지 않았다. React의 autoFocus는 닫힌 native dialog에 mount하는 시점에 시도되므로 WorkspaceDialog의 `showModal()`을 위한 DOM `autofocus`를 기존 dialog 패턴으로 지정했다. 원본 로그/trace는 LOCAL:932/browser-matrix.log 및 해당 진단 checkout에 있다.

## F932-005 — 검색 입력의 Escape가 native dialog보다 먼저 소비됨

후보 `27c325fe`, 2026-11-30 KST, PLAYWRIGHT, exit 1. 신규 흐름은 공유 추가/해제와 Task 보존, 원본 삭제 거부 및 첫 5폭 측정까지 실행했다. 내용이 있는 searchbox에서 Escape가 검색만 지우고 dialog를 닫지 않았다. 기존 WorkspaceDialog의 controlledEscape로 Escape를 dialog가 소유하고 pending일 때 잠금을 유지하도록 고쳤다. 원본은 LOCAL:932/browser-focus.log에 보존했다.

## F932-006 — Vitest 별칭으로 신규 트리 단위 검사가 수집되지 않음

2026-11-30 KST, UNIT, `npm test -- tests/features/logistics/project-master-tree.test.ts`, exit 1. Vitest 설정의 런타임 import에서 Next의 `@/` alias를 사용할 수 없었다. 기존 logistics helper와 같이 상대 런타임 경로를 사용해 실행했고 같은 파일 2건이 통과했다.

### 집중 재검증

`25cc87b8`에서 `npm run test:e2e -- --project=chromium --workers=1 --retries=0 tests/e2e/issue-762-process-workareas.spec.ts --grep '#932'`가 1 PASS, exit 0이었다. 같은 fixture에서 Task 참조 보존, 공유 추가·해제와 마지막 연결, 삭제 보호, 실제 stale 412, pending Escape 잠금, 검색창 초기 포커스, 30개 화면 크기·언어·입력 조합과 읽기 전용 터치를 검사했다. 최초 실패와 별도 후보의 집중 PASS를 같은 최종 admission으로 합산하지 않는다.

## F932-007 — 공통 lint의 공유 후보 memo 의존성 불일치

후보 `8ed3b8fe`, 2026-11-30 KST, STATIC. `verify-prepr --mode=fast --issue=932`의 lint exit 1. React Compiler가 후보 산출의 의존성을 노드 전체로 추론했다. 필요한 유형 코드만 먼저 꺼내 사용하도록 고쳤다. 공유 트리 설명도 표준 `aria-describedby`로 연결하고 브라우저에서 접근성 설명을 확인한다. [로컬 근거] LOCAL:932/fast01.log.

## F932-008 — 기존 고정 번역 키와 새 공유 상태 키 충돌

후보 `8ed3b8fe`, 2026-11-30 KST, UNIT. `verify-prepr --mode=targeted --issue=932`의 단위 검사에서 742 PASS / 1 FAIL과 종료를 기록했다. #892의 기존 키 충돌 목록에 공유 상세의 새 `사용 상태` 키가 추가되었다. 용도가 구체적인 `공정 사용 상태`를 사용해 기존 카탈로그 우선순위를 유지한다. 최초 targeted는 공통 lint 실패를 검토하며 중단했고 Chromium 단계는 미실행이다. [로컬 근거] LOCAL:932/targeted01.log.

## F932-009 — #726 기존 Task 브라우저 검사에 이전 409 단언이 남음

후보 `09b46bd6`, 2026-11-30 KST. 공통 검사, 영향 Unit 743건 및 Docker/SQLite가 통과했다. 영향 Chromium 제48번 #726의 실제 PATCH는 새 승인 계약의 200이었고 이전 테스트의 409 단언에서 FAIL했다. 첫 49건 중 48 PASS / 1 FAIL까지 관측한 뒤 Chromium 실행을 중단했다. 전체 targeted는 BLOCKED이며 나머지 케이스는 미실행이다. LOCAL:932/targeted02.log 및 #726의 원본 trace를 보존한다.

동일 #726 흐름에서 실제 PATCH 200, Project revision 1회 증가, 설비 UUID·수량·주 관리 공정·Task/Summary 관계 보존을 단언한다. 기존 Origin403, revision412, session401의 전체 무변경 검사는 유지한다. 기존 Target의 409는 ProcessContext의 별도 검사에 남긴다.

## F932-010 — #726 성공 응답 뒤 Task 조회의 정상 revision 증가

후보 `91cd7fbf`의 #726/#932 집중 Chromium은 1 PASS / 1 FAIL, exit 1이었다. #932는 통과했다. #726의 PATCH는 200이었고 Task 직접·상속 관계 차이는 없었다. 조회 응답 envelope의 `projectRevision`만 14→15로 바뀌었으며 고정된 구 revision과 비교한 fixture가 실패했다. 전체 Task snapshot·관계 배열·원본 UUID와 수량을 계속 비교하고 envelope에는 이미 확인한 새 revision을 기대한다. 이 후보의 병행 공통/Docker는 취소했다. LOCAL:932/browser-approved-contract.log, LOCAL:932/fast03.log, LOCAL:932/docker02.log.

## F932-011 — 선행 Milestone 화면의 ID 위치와 #463 테스트 불일치

2026-12-01 KST, PLAYWRIGHT. 후보 `18717ccd`의 영향 Chromium #139에서 전체 상태 표 안의 닫힌 원문 disclosure가 0개라 실패했다. 기준 main `3b499297`의 동일 테스트를 별도 로컬 Chromium에서 재현해 같은 위치에서 1 FAIL을 확인했다. 현행 #928 화면은 표에는 이름을 표시하고 원문 ID는 원인/관리 패널에서 요청할 때 제공한다.

합성 테스트를 현행 원인 패널의 기본 비노출, Enter로 명시 열기, 정확한 Task UUID 값과 Escape 복귀를 검증하도록 교정했다. 표에서 원문 disclosure가 없는 계약과 기존 다섯 폭 표·키보드·문서 overflow 검사도 유지한다. 기준 제품에 테스트만 교정한 대조는 1 PASS, exit 0이다. LOCAL:932/browser-463-baseline.log, LOCAL:932/browser-463-baseline-corrected.log.

## F932-012 — 로컬 Chromium 프로젝트 생성 제한에서 Retry-After 상한 1초 초과

후보 `18717ccd`, 2026-12-01 KST, PLAYWRIGHT. 실제 격리 서버에서 첫 다섯 생성은 성공하고 여섯 번째는 429와 `RATE_LIMITED`를 반환했다. 두 번째 인스턴스의 `Retry-After`가 3601초여서 기존 3600초 상한 테스트에서 실패했다. 변경 source에는 제한기나 해당 테스트 변경이 없다.

고정 창의 최초 timestamp보다 새 timestamp가 이르면 기존 산식에 같은 결과가 생김을 명시 시각 합성 입력에서 확인했다. 실행 당시 호스트 시계 보정 원인은 관측하지 못했다. 별도로 기준 제품의 동일 제한 fixture를 두 번씩 실행하여 4 PASS를 관측했다. 원본 첫 실패와 맞춘 최종 Chromium 실행을 별도로 판단한다. 시간·권한·테스트 상한을 유지한다. LOCAL:932/targeted03.log, LOCAL:932/browser-rate-clock-diagnostic.log.

## F932-013 — 선행 Resource 화면의 펼친 상세와 #525 테스트 불일치

2026-12-01 KST, PLAYWRIGHT. 후보 `18717ccd`의 영향 Chromium #233에서 이전 표 행 헤더의 `details`가 없어 실패했다. 기준 main의 같은 #525 실 HTTP/SQLite 테스트도 동일 위치에서 1 FAIL이었다. 현행 #928 화면의 리소스 표는 이름 버튼을 표시하고 펼친 행에서 요청형 식별 정보를 제공한다.

표 헤더의 원문 비노출, 이름으로 상세 열기, 식별 정보의 기본 닫힘, 명시 열기 후 정확 코드/UUID를 검사한다. 배정·시점·stale·진단·readonly에 대한 기존 단언은 보존했다. 기준 제품에 테스트만 교정한 대조 1 PASS, exit 0. LOCAL:932/browser-525-baseline.log, LOCAL:932/browser-525-baseline-corrected.log.

## F932-014 — WSL 시계 역행으로 최종 Chromium 검증 중단

2026-12-01 KST, 후보 `3c3984ae`, PLAYWRIGHT. 첫 최종 실행은 57 PASS와 #917 스크린샷 타임아웃 1 FAIL 이후 중단됐다. 실행 환경에서 WSL 시스템 시계가 반복해서 역행했다. #917 타임아웃의 직접 원인은 확인하지 못했다. 같은 후보의 #917과 #932 집중 실행은 2 PASS였다.

Windows 동기화 복구 후에도 WSL에서 한 차례 역행을 재현했다. Hyper-V 동기화를 유지하고 Ubuntu의 중복 시간 동기화를 중지했다. 이후 180초 동안 0.2초를 넘는 시계 변동은 없었고 안정화 후 Windows와의 차이는 약 1ms였다. 재개한 동일 후보의 필수 Chromium에서 #917이 35.4초에 통과했다. 이 실행의 전체 판정은 F932-015의 별도 실패로 중단됐다. LOCAL:932/targeted05.log, LOCAL:932/clock-recovery-20261201.log, LOCAL:932/targeted06.log.

## F932-015 — #931 합성 서버의 저장 후 읽기 요청 연결 재설정

2026-12-01 KST, 후보 `3c3984ae`, PLAYWRIGHT. 전체 영향 Chromium 중 #931 교차 구역 Fleet 흐름에서 유형을 저장하고 실제 `process-context`를 읽을 때 `ECONNRESET`이 발생했다. 그 뒤 #932 공유 연결·해제와 Task 참조 유지 시나리오는 통과했다. 기존 실행은 115 PASS, 1 FAIL, 1 중단, 160 미실행을 기록한 뒤 중단했다.

같은 파일의 #762 테스트에서 쓰는 격리 HTTP 진단 및 GET 전용 복구 방식을 #931의 `process-context`와 Project 조회에 적용한다. 두 읽기 요청은 `Connection: close`를 사용하며, 기존 도우미가 연결 재설정만 최초 원본을 기록한 후 한 번 재시도한다. 실제 HTTP 상태, 저장 결과 및 탐색·형상 검사는 계속 단언한다. 새 소스의 전체 검증은 별도로 기록한다. LOCAL:932/targeted06.log, LOCAL:932/932-targeted06 Chromium trace.
