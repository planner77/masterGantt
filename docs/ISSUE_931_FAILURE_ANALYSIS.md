# Issue #931 실패·재검증 원장

기준 main `ceba4e9deb0d829f51f9c568339b0ffd36af4066`, 로컬 전용 구현, 운영 DB 입력 없음. [Work Packet](exec-plans/active/ISSUE_931.md).

## F931-001 — 0043 및 통합 화면 소비자 검증 실패

첫 `npm run test`는 4,091 PASS, 33 FAIL, 기존 benchmark 3 SKIP이었다. 최신 migration 원장·schema 기대값, historical v30/v40/v42 격리, 권한 라우트 목록, 고정 문구 사전과 이전 screenKey 기대값이 영향을 받았다. 두 번째 전체 실행은 4,123 PASS, 3 FAIL, 3 SKIP이었다. 실패는 신규 schema table/index, migration CLI count, 정확 v42와 latest source를 혼용한 과거 보존 검사였다. 이력은 [Regression Index](REGRESSION_INDEX.md)에 연결한다.

기존 역사 fixture를 맞는 버전으로 분리하고 최신 migration·route inventory와 i18n 기대값을 갱신했다. 최종 판정은 exact source의 공통·영향·Docker·UI admission 실행을 따른다.

## F931-002 — 최초 GitHub 조회 실패

`gh issue view 931 --comments`는 Projects classic GraphQL 필드로 exit 1이었다. 첫 REST 조회와 fetch는 이름 해석 오류가 발생했다. 후속 REST 조회로 실제 Issue 본문·댓글과 main SHA를 읽었다. 네트워크나 API 조회 결과는 최종 Push 직전 live snapshot을 대체하지 않는다.

## F931-003 — 원장 검증에 수동 외부 장애 연결

로컬 원장 validator 첫 확장 검산에서 exit 1을 관측했다. F931-002는 저장소에서 재현하는 테스트가 없는 외부 CLI 장애이므로 실제 REST 재시도와 함께 이 원장에 보존한다. 기계 인덱스에서는 저장소 회귀 테스트가 있는 항목을 연결한다.

## F931-004 — 첫 exact fast 정적 검사

`891f9b0fa5ae36f9ce94d1f51362825bbb3f9975`에서 `node scripts/verify-prepr.mjs --mode=fast --base=ceba4e9deb0d829f51f9c568339b0ffd36af4066 --issue=931` 실행 중 typecheck exit 2가 발생했다. 유형 객체에는 ID 필드가 없으며 TypeScript의 구조적 narrowing은 존재 여부만 확인한 값을 unknown으로 유지했다. 식별 정보 대화상자에 문자열 ID만 전달하도록 교정했다. 원본 보고서는 LOCAL:931/fast01이다.

## F931-005 — 브라우저 사전 산출물 차단

`1b48ddb83063e2824381ca557ce33cb8dd6942e3`의 첫 targeted에서 영향 Unit/Integration 991건을 통과했다. 초기 직접 Chromium 실행의 SQLite·Next·브라우저 출력이 작업 폴더에 있어 browser snapshot 진입이 BLOCKED였다. 합성 DB 및 산출물을 LOCAL:931/initial-browser-artifacts로 옮기고 같은 source로 재시도했다.

## F931-006 — 영향 Gantt 회귀 실패와 중단

동일 source의 다음 targeted Chromium 332건 중 9 PASS, SC-05 연결 단절 1 FAIL, 1 중단, 321 미실행. 실패는 Task B locator 미발견이었다. 이후 이전 화면 테스트를 통합 화면 조작으로 이관하는 재작업을 위해 해당 source의 실행을 중단했다. snapshot dependency bytes 불일치도 보고됐다. 두 결과 모두 현재 source의 전체 검증 근거가 아니다. LOCAL:931/targeted02.

같은 이전 source에서 fast는 타입·lint·Unit/Integration 4,126 PASS와 기존 opt-in 3 SKIP·프로덕션 빌드 PASS였다. Docker는 exact source OCI build, image policy, readiness, API·SQLite restart·integrity/FK 검사를 통과했다. 이 이미지는 로컬 검증용이다.

## F931-007 — 생성된 Playwright 보고서의 lint 진입

`b9494ccba3e3c781abfc439187a0c20598da9a98`의 fast에서 보존된 이전 run의 HTML trace viewer JavaScript가 lint 탐색에 들어왔다. lint는 259 errors/2,815 warnings로 종료했다. 원본 run을 LOCAL:931/verification-runs로 이동하고 수집된 증거를 보존한다.

## F931-006 후속 분리 실행

기준 main에서 SC-05 연결 단절을 분리 실행해 1 PASS를 관측했다. `060e59536aa03c2a9fbd529d64bcae2d7366af62` 제품 source의 후속 분리 실행에서 #931 실물 HTTP/Chromium 시나리오는 1 PASS였고, SC-05에서 첫 인라인 입력 초점 미발견 1 FAIL을 관측했다. 기존 `renameInline`과 같은 `data-task-inline-editable` 조건을 해당 첫 클릭 전에 확인하도록 보완했다. 기존 실패의 두 관측을 같은 근본 원인으로 단정하지 않는다.

## F931-008 — 좁은 화면의 이전 WorkArea 테스트 조작

`68498c64db0511c20719a5b5384065adc66020f3`에서 격리 Chromium 집중 4건 중 SC-05 연결 단절, #762 Task·설비 저장/412, #931 통합 검증은 통과했다. 기존 #762 구역 CRUD는 모바일 상세 전환 뒤 숨겨진 트리를 조회하여 실패했다. 좁은 폭에서는 탐색으로 돌아간 뒤 트리의 overflow를 측정하도록 바꿨고, 해당 `#762` 케이스의 분리 재실행은 1 PASS였다. LOCAL:931/focus-exact 및 LOCAL:931/narrow-recheck.

## 합성 v42 백업·복원

로컬 운영과 같은 1.0.1 이미지에서 새 합성 프로젝트로 SQLite Online Backup을 생성했다. 1.0.1과 이전 1.1.0 검증 이미지에 각각 격리 복원했다. 42/43 schema ledger, integrity/FK, 설비 원본 UUID·수량·null 주 관리 공정·구역 연결, 43의 `amr` 배치 backfill을 확인했다. 첫 fixture 생성은 400이었고, 기존 registry smoke의 유효 입력을 사용해 통과했다. 실운영 DB 및 볼륨 입력은 범위 밖이었다. LOCAL:931/compatible-restore01·02.

## F931-009 — 후보 보호 조건의 초기 실행 실패

격리 후보에서 외부 base URL로 직접 Chromium을 실행할 때 합성 서버를 미기동해 연결이 거부됐다. 서버를 시작한 뒤 재실행에서 구역 선택 버튼 JSX 구문 오류가 발견됐다. 구문 교정 이후 typecheck와 #931 실물 HTTP/Chromium 시나리오가 통과했다. 배치에서 설비를 등록할 때 해당 구역과 유형이 유지되고 주 관리 공정은 미지정으로 저장되는 것을 조회로 확인했다. LOCAL:931/guard-browser01·02·03.

정제한 별도 측정으로 1.0.1과 후보 각 30개 언어·폭·입력 조합을 비교하고 노드 명령과 트리 밀도를 검토했다. 같은 source 적격성과 전체 영향 runner 결과는 최종 admit에서 판정한다. LOCAL:931/layout-comparison-reviewed.

## F931-010 — 미사용 다국어 키 원장 동기화

`8da333221aa118aa941d539273eeb2909c70dad3`의 targeted Unit에서 990 PASS와 1 FAIL을 관측했다. 기술 UUID를 기본 표시에서 제거하면서 기존 문구의 현재 소비자가 없어졌고, 미사용 키 목록을 생성하는 단계가 빠졌다. 기존 번역 원문과 게시 이력을 보존하고 인벤토리를 다시 생성했다. `tests/lib/i18n-overrides.test.ts` 및 `tests/lib/i18n-phase-c.test.ts` 분리 재검사는 12 PASS였다. 교정을 위해 이전 후보의 공통·Docker 검사를 중단했다. LOCAL:931/final-targeted·final-fast·final-docker·i18n-final.

## F931-011 — 구역과 공정 미지정에 함께 표시되는 기존 설비

`803ab20ec71a46eaf95367759fce56fbcfa43b1c`의 전체 영향 Chromium에서 #726의 마지막 재조회 검사가 동명 treeitem 두 건을 찾고 실패했다. 기존 응답 검사는 설비 원본 1건과 실제 구역 연결을 확인했다. 브라우저 실패 snapshot에는 실제 구역의 읽기 전용 경로와 공정 미지정 경로가 각각 있었다. 이 설비의 주 관리 공정은 미지정이다. 기존 단일 행 단언을 두 경로의 탐색과 동일 상세 제목 검증으로 대체한다. 전체 실행과 실패 원본은 LOCAL:931/release-targeted에 보존한다.

첫 분리 실행은 외부 서버 환경의 인증 fixture 차이로 401이었고, 별도 포트의 첫 기동은 의존성 symlink 때문에 Turbopack이 시작하지 못했다. 의존성을 별도 복제한 실행에서 경로 버튼의 구분자까지 접근 가능한 이름에 포함된 것을 확인하고 경로 이름 검사를 교정했다. 같은 격리 환경에서 #726의 두 경로와 기존 #917의 미지정 설비 시나리오가 각각 통과했다. LOCAL:931/focus-726·focus-726-isolated·focus-726-isolated-proper·focus-726-and-consumers.

수정 후보로 전환하기 위해 이전 source에서 Chromium을 중단했다. 이전 실행은 56 PASS, 1 FAIL, 1 중단, 274 미실행이다. 실행하지 않은 본선 케이스는 분리 결과로 면제하지 않는다.

## F931-012 — 보관 Chromium 산출물이 공통 린트에 포함됨

`ab551e539e2097ea4c4ef7dea86f73c86d44e61c`에서 공통 lint는 이전 브라우저 실행의 trace viewer와 작업 트리에 남은 Next 생성 파일을 읽어 실패했다. 이전 산출물 디렉터리를 비공개 확인 경로에 옮기고, 공통 검사와 Chromium snapshot 검증을 순차 실행한다. 실제 제품 lint 규칙과 입증 기준은 유지한다. LOCAL:931/exact2-fast·verification-runs.

## F931-013 — 이전 화면 복원 검사가 옛 탭 이름을 기대함

WorkArea·오류 복구·정확한 대시보드 원본 이동 등을 포함한 분리 Chromium에서 37 PASS와 #785 1 FAIL을 관측했다. 기존 `master.targets` 입력은 통합 탭에 도착하고 전환을 알렸으나 테스트는 폐기된 탭과 URL을 찾았다. #518의 기준정보 탭 배열과 #724의 복원 기대값에도 이전 이름이 남아 있었다. 실제 `master.logistics` URL·저장 키·활성 탭 및 세 이전 입력을 검증하도록 수정했다. #785/#518/#724 분리 재실행은 4 PASS였다. 수정 전 마지막 본선은 27 PASS, 1 중단, 304 미실행이다. LOCAL:931/focus-931-dashboard·focus-aliases·exact2-targeted.

## F931-014 — 설비 원본 이동 중 숨겨진 대시보드 조회

`245853700b177092f3065e37d9147ff34970e3e6`의 영향 Chromium에서 #734의 설비 원본 dirty/PATCH 사례가 120초 후 실패했다. 실제 브라우저는 선택 설비의 편집기와 공유 사용처 확인을 통합 기준정보 탭에서 열었다. 이 상태에서 기존 테스트는 가시 대시보드의 이전 확인 ID를 조회했다. 원본을 열기 직전에 이전 ID를 읽도록 옮기고 기존 실제 PATCH·새 report·revision/snapshot·경로·초점 단언을 유지했다. 별도 합성 실제 HTTP 재실행은 1 PASS였다. 실패 위치와 관측 증상은 #930의 기존 상세 POST 대기와 다르다. LOCAL:931/exact3-targeted·focus-734.

## F931-015 — 담당 리소스 회귀의 이전 표 진입점

`6dd6d641ececc45fc33e454cd89c77538d5f14bc`의 영향 Chromium을 끝까지 실행해 325 PASS, 6 FAIL, 기존 조건형 검사 1 SKIP을 확인했다. 6건은 `task-link-load-safety`의 이전 설비 표 `담당자` 버튼을 찾다가 시간 초과됐다. 합성 설비가 빈 공정 목록의 존재하지 않는 `proc-1`을 참조한 것도 함께 확인했다. 지원되는 주 관리 공정 미지정 설비를 합성 입력으로 삼고, 통합 트리의 `담당 리소스` 명령을 통해 동일 배정 편집기에 진입하도록 교정했다. 이름·식별 정보·동명 원본·재시도·권한·If-Match·저장 차단 단언과 기존 시스템 진입은 유지했다. 동일 파일의 분리 재실행은 22 PASS였다. 본선 실행의 source/환경 및 브라우저 snapshot 감사는 안정적이었다. LOCAL:931/exact4-targeted·focus-263.
