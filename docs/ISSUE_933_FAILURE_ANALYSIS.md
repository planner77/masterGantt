# Issue #933 로컬 실패와 재검증

기준 main `b3377736f15cc0fce69fd10008dbe402bbe5a510`. 검증은 별도 로컬 Worktree 및 합성 SQLite/Chromium을 사용했다. [Work Packet](exec-plans/active/ISSUE_933.md), [Regression Index](REGRESSION_INDEX.md).

## F933-001 — 트리 소계 순서의 테스트 가정

- 2026-12-01 09:26 KST, LOCAL. `npm test -- tests/features/logistics/project-master-tree.test.ts tests/lib/i18n-translation-write-field.test.ts` exit 1, 7 PASS/1 FAIL. 합성 Fixture의 하위 공정이 부모의 root 삽입을 먼저 유도했다. 신규 테스트가 기존 트리의 실제 순서를 다르게 가정했다. 집계 값은 일치했다.
- 기존 트리 경로 순서를 그대로 사용하여 oracle의 행 순서를 맞추고 유형 단언은 코드 순으로 비교했다. 09:27 KST 동일 명령 8 PASS/exit 0. 후속 exact source 전체 검사는 필요하다.

## F933-002 — #931 설비 등록 테스트의 폐기 필드 단언

- 2026-12-01 09:27–09:30 KST, LOCAL. `npm run test:e2e -- tests/e2e/issue-762-process-workareas.spec.ts --output <isolated-results>` exit 1, 4 PASS/1 FAIL. 기준 source의 #931 단독 실행은 1 PASS였고 후보 회차에서 #931의 등록 테스트가 폐기한 WorkArea checkbox를 조회했다. 해당 회차 #932 공유 경로와 #933 작성 언어 고정, 검색 및 root 개요는 통과했다.
- 테스트를 읽기 전용 등록 문맥과 정확한 POST 링크·저장 재조회에 연결했다. 기존 합성 증거와 실패 trace는 보존한다. 후속 전체 영향 검사와 최종 admission은 미실행이다.

## F933-003 — 설비 등록 권한이 빠진 유형 조회 mock

- 2026-12-01 09:41 KST, LOCAL. 기존 #725/#726/#762/#931/#932/#785 및 `project-logistics-management.spec.ts`를 포함한 Chromium 5파일 exit 1, 36 PASS/1 FAIL. #726 유형 목록 복구 mock에는 실제 process-context의 `permission`이 없어서 권한을 확인하는 등록 폼의 저장 버튼이 차단됐다. 실제 HTTP/SQLite 등록과 #933 30개 M05 프로파일은 교차 실행에서 통과했다.
- mock을 실제 응답 계약의 읽기/편집 권한과 직접 구역 배열에 맞췄다. 제품의 권한 검사와 원래 유형 조회 중·실패·빈 목록·초안 보존 단언을 유지했다.

## F933-004 — 기준 이미지 메뉴 계측 대상 로케이터

- 2026-12-01 09:38 KST, LOCAL. 격리된 1.2.0 합성 fixture의 초기 Chromium 계측을 exact `Add process` 로케이터에서 중단했다. 조건부 편집 명령을 기준 요소로 사용했다.
- 읽기 전용에서도 노출되는 실제 root 메뉴의 첫 항목을 계측했다. 30개 기준 조합의 실제 트리 14px/20px, 선택 weight 650, 메뉴 16px/24px, weight 400을 확인했다. 후보의 두 소비자를 트리 기준 14px/20px에 맞췄다. 원래 줄 높이와 역할별 제목 크기를 반영한다.

## F933-005 — 공통 Typography 변경의 영향 매핑 누락

- 2026-12-01 09:43 KST, LOCAL_PREP. 후보 `6e6946ae270d787b9e8b59755b9ef04d00a87e09`의 `npm run verify:prepr -- --mode=fast --issue=933 --base=b3377736f15cc0fce69fd10008dbe402bbe5a510`가 실제 검사 전에 BLOCKED. 선택 65, UNKNOWN 6, missing 0이고 source/fingerprint가 유지됐다. `globals.css`, 공통 번역 입력/dialog, 신규 root overview 생산자에 소비자 매핑이 없었다.
- 기존 선택기에 실제 #929 작업 화면과 일정·Task/MDX, 공통 dialog 및 번역 입력, M05 단위·브라우저 소비자를 연결했다. 새 검사를 선택하고 UNKNOWN 차단을 유지한다. [로컬 관측](exec-plans/active/ISSUE_933.md).

## F933-006 — 공통 검사 실행 중 SIGTERM

- 2026-12-01 09:47 KST, LOCAL_PREP. `24c08233d0a9e069463badb679c1bf930b85f7fc`의 `verify:prepr --mode=fast` 재실행이 전체 Unit 단계 중 종료코드 143으로 중단됐다. 해당 회차의 전체 판정 보고서가 생성되지 않았다. 최초 원인은 미확정이고 부분 테스트 출력은 보존했다.
- 동일 변경 source와 baseline, 설치 환경에서 새 보고서 경로로 재실행했다. 09:53 KST source stable, 공통 정적 검사·타입/린트, Unit/Integration 4,132 PASS·기존 벤치마크 3 SKIP와 production build가 성공했다. `LOCAL:933/prepr-fast-mapped.log`, `LOCAL:933/933-fast-retry/SUMMARY.md`.


## F933-007 — 공용 공정 의존성과 기존 fixture의 직접 모델 전환

- 2026-12-01 11:42–11:54 KST, LOCAL. 0044 적용 뒤 첫 전체 Unit/Integration 실행이 exit 1, 192 FAIL이었다. 직접 context 계산의 범위 검사가 옛 설비-공용 구역 table을 세었고, 실제 서버/브라우저의 합성 fixture와 migration·교환 기대치가 폐기 구조를 참조했다. 보존 Target guard와 전환 gate는 유지하면서 공용 참조를 제거하고 실제 소유·복사된 UUID·Template v9·0044 ledger를 검증하도록 변경했다.
- 11:57 KST 시작한 완료 전 후보의 재실행은 4,101 PASS, 0 FAIL, 기존 3 SKIP였다. 11:58 KST 집중 Chromium은 3 PASS였다. 실제 migration 7경우, 비활성 WorkArea 신규 연결 거절 및 실제 WBS 구역 원본 저장·복귀를 포함한다. 문서·영향 매핑 변경 이후 동일 최종 source gate는 별도다. LOCAL:933/933-d1-local.

## F933-008 — 폐기 경로의 영향 선택과 Next 생성 파일

- 2026-12-01 11:58–12:00 KST, LOCAL_PREP. 초기 dry-run은 영향 선택 UNKNOWN 6과 과거 테스트 경로 누락 2로 BLOCKED였다. 기존 경로의 승인된 폐기 대상 단언을 현재 직접 소유·독립 분류·참조 보존의 실제 통합 검증으로 교체했다. 직접 영향과 Next 격리 소비자를 HIGH 매핑에 연결했다. 직접 실행이 만든 Next 타입 경로는 대상 프로세스가 종료된 뒤 정리했다.
- 후속 dry-run은 159개 선택, Chromium 62개, UNKNOWN 0/누락 0으로 READY였다. dry-run에서 실제 검사는 실행하지 않았다. LOCAL:933/933-d1-impact-clean.


## F933-009 — 공통 검사와 격리 Chromium의 작업 경로 충돌

- 2026-12-01 12:03–12:14 KST, LOCAL_PREP. fast 및 영향 Chromium을 한 루트에서 겹쳐 실행했을 때 ESLint가 진단 브라우저 생성물과 일시적인 browser-source 파일을 읽었다. 실패 회차는 실제 공통 검사 FAIL로 보존한다. 후보 변경 중 시작한 4c26f898 Docker 회차도 source drift로 BLOCKED였다.
- 회차별 브라우저 log와 report는 저장소 밖으로 분리했다. 공식 fast는 격리 Chromium이 종료된 clean root에서 먼저 실행한다. `bcdd3e54`의 고정 Docker 재실행은 OCI 및 runtime/API·SQLite 재시작·무결성까지 PASS였다. 이 회차의 이미지와 결과는 후속 후보 source에 귀속하지 않는다.
- `bcdd3e54` 영향 Unit 1,337 PASS 뒤 Chromium에서 작업 영역을 다시 고정하는 과정의 SIGINT 중단은 전체 결과가 아니다. #725의 process-workareas opt-in 사전 준비는 삭제된 경로 대신 실제 WorkArea 경로를 확인하도록 교정한다. 기존 같은 origin·읽기 전용·동적 HTML404 거부를 유지한다. LOCAL:933/933-d1-local, LOCAL:933/933-d1-r2-docker.


## F933-010 — 직접 WorkArea 수정 대화상자의 초기 포커스

- 2026-12-01 12:17–12:18 KST, LOCAL. #725 합성 HTTP Chromium에서 트리의 구역 수정 창을 열었을 때 이름 입력이 렌더됐으나 native `showModal()` 뒤 닫기 버튼으로 포커스가 갔다. 격리 포트 진단에 실제 이름 입력 포커스 단언 실패와 trace를 보관했다.
- 기존 공통 대화상자에 선택 초기 포커스 ref를 연결하고, 직접 WorkArea 수정에서 이름 입력을 지정한다. 열린 뒤 이름을 포커스하며 Escape와 원본 행 포커스 복원은 기존 API를 사용한다. 최종 동일 source의 #725에서 재실행한다. LOCAL:933/d1-browser-focused-retry.log.

## F933-011 — 읽기 전용 검사에 남은 공용 공정 UI 단언

- 2026-12-01 12:23–12:27 KST, LOCAL. `4e617e2d` 제품 코드의 격리 Chromium은 2 PASS/1 FAIL이었다. #725는 5폭의 구역 수정 초기 포커스와 Escape, 재시작 후 실제 PATCH 및 Task Context를 지나 읽기 전용 세션에서 폐기한 공용 공정 패널을 클릭하려다 테스트 제한 시간에 도달했다. #282의 1440px 프로젝트 생성과 #518의 5폭 작업공간 탭은 통과했다. LOCAL:933/focused-final.log 및 focused-final-results.
- #725의 읽기 전용 Oracle을 직접 공정의 식별 메뉴 접근, 구역 추가 명령 비노출, 실제 context의 `permission=readonly`로 전환한다. #762의 공용 패널 단언은 폐기 계약과 일치시키고 기존 직접 CRUD·권한·재시작 검사와 레거시 요청 0건 검증을 유지한다. 고정된 동일 최종 source의 영향 검사와 admission이 필요하다.

## F933-012 — 리소스 Group 행의 식별 정보 펼침 경로

- 2026-12-01 12:58–13:01 KST, LOCAL_PREP. `b2c7bd76` 영향 Chromium #623의 390/768/1024/1440/1920px 다섯 사례가 동일 위치에서 실패했다. 닫힌 Group 행에서 이전 식별 정보 버튼을 조회했다. 기준 main `b3377736`의 390px에서도 같은 단언의 예상 버튼 수 >0과 실제 0을 재현했다. 후보와 기준의 해당 Resource Group UI 코드는 동일하다. LOCAL:933/933-d1-b2c7bd76-targeted, LOCAL:933/resource-geometry-baseline.log.
- #928과 [F932-013](ISSUE_932_FAILURE_ANALYSIS.md#f932-013--선행-resource-화면의-펼친-상세와-525-테스트-불일치)에서 사용하는 이름 버튼으로 Group 행을 펼친 뒤 식별 정보 기본 닫힘, 명시 열기와 정확한 합성 코드/UUID를 확인한다. 기존 폭·정렬·키보드·스크롤과 조회 mutation 0 단언을 유지했다. 격리 후보 재실행 5 PASS, exit 0. 전체 영향 검사와 admission은 최종 같은 source에서 확인한다. LOCAL:933/resource-geometry-fixed.log 및 resource-geometry-fixed-results.
- 이전 영향 회차는 78 PASS/5 FAIL/1 중단/368 미실행이었다. 새 공정·WorkArea, #725 읽기 전용·재시작과 #726 직접·하위 작업 검사는 이 시점에 통과했다. 원본 HTML 보고서는 lint 입력 경로 밖에 보관했다. LOCAL:933/933-d1-b2c7bd76-playwright-report.

## F933-013 — 설비 대시보드 원본 수정의 구역 선택 단언

- 2026-12-01 13:57–14:02 KST, LOCAL_PREP. 후보 `fa7373d9` 영향 Chromium #734의 원본 편집 테스트가 D2에서 폐기한 WorkArea checkbox를 조회해 실패했다. #734의 다른 7개 시나리오와 관련 #733·#735 실제 HTTP/SQLite는 이 시점에 통과했다. LOCAL:933/933-d1-fa7373d9-targeted.
- 실제 원본 대화상자에서 선택 요소 비노출, 정확한 PATCH에서 `workAreaLinks`와 `workAreaIds` 생략, 저장 뒤 원본 ID 및 두 기존 관계 보존을 단언한다. 원래 초안·공유 영향 확인·새 snapshot·focus 복귀·쓰기 1건 검사를 유지했다. 격리 후보 1 PASS. LOCAL:933/equipment-drill-diagnostic.log.

## F933-014 — 같은 source Docker 다운로드와 플랫폼 바이너리

- 2026-12-01 13:16–13:31 KST, LOCAL_PREP. `fa7373d9`에서 첫 Docker는 고정 lockfile의 `npm ci` 단계 ECONNRESET, 첫 재시도는 설치 708개 뒤 Linux x64 GNU Lightning CSS native binary 누락으로 운영 빌드를 통과하지 못했다. 두 원본 보고서를 보존했다. lockfile의 URL/버전/CPU/OS, npm registry 연결과 해당 tarball 응답을 확인했다.
- 같은 exact source의 다음 재실행에서는 709개 패키지 설치, 로컬 OCI·readiness·실제 API·SQLite 재시작/무결성을 통과했다. LOCAL:933/933-d1-fa7373d9-docker, LOCAL:933/933-d1-fa7373d9-docker-retry, LOCAL:933/933-d1-fa7373d9-docker-net-retry. 세 회차의 mode와 source는 동일하다.

## F933-015 — Excel Chromium 산출물의 source snapshot 덮어쓰기

- 2026-12-01 13:17–15:09 KST, LOCAL_PREP. `fa7373d9` 전체 452 사례는 450 PASS, #734 1 FAIL, 기존 before 전용 캡처 1 SKIP였다. Chromium snapshot audit에서 `output/playwright/issue-529-resource-export/`의 `native-workbook.json`, `peer-control-after.json`, `peer-restore-cancel.json`이 바뀌어 mode는 BLOCKED다. 허용된 Next 생성 파일 두 개 외에 바뀐 추적 파일은 이 세 JSON이며 미추적 source는 0개다.
- [#891 출력 경계 회귀](ISSUE_891_FAILURE_ANALYSIS.md)와 같이 `testInfo.outputPath`에 새 증거를 저장한다. 이전에 커밋한 세 JSON과 guard를 보존한다. 실제 다운로드/스냅샷/포커스/화면 상태 검사의 단언은 동일하다. LOCAL:933/933-d1-fa7373d9-targeted의 runner·audit·실패 trace와 이동한 원본 HTML 참조.

## F933-016 — 운영 볼륨 읽기 전용 Online Backup 차단 및 안전 재시도

- 2026-12-01, 제품 source `9bc0eafcf28eab2dd78937c81856f67d428ac0d1`의 1.2.0→2.0.0 운영 전환. 첫 정지 단계 진입은 08:10:48 UTC였다. 배포 전 새 일관 암호화 백업과 격리 복원이 필요했으나, 정지 볼륨의 읽기 전용 Online Backup에서 백업 파일에 데이터가 기록되지 않았다. 0044 적용 전 보조 컨테이너를 중지했다. 전환 래퍼는 종료 코드 137을 기록했고 이전 1.2.0의 정상 가동 및 읽기를 확인했다. 백업 내부 호출의 자력 종료 코드, 최초 시도의 정확한 종료 시각 및 근본 오류는 미수집이다. LOCAL:933/cutover-first.
- 별도 재시도에서 운영 쓰기를 차단하고 정지 볼륨의 읽기 전용 복사본을 격리 tmpfs에 두는 절차를 합성 데이터로 검증했다. 이 절차로 실제 암호화 백업 `mg-933-20261201T081314Z`를 생성하고 검증했다. 이전 1.2.0 exact digest `sha256:d6fa3ff36f8ac918490b64bb7277e435a62c6add5035271a1d64c517390dee0c`로 격리 복원한 뒤 readiness·프로젝트 조회·재시작·SQLite 확인을 통과했다. 동일 백업에서 새 2.0.0 이미지의 전진 전환도 검증했다. LOCAL:933/cutover-retry.
- 실제 0044 전환은 08:13:24 UTC에 시작했고 08:13:35 UTC에 운영 검증을 마쳤다. 전환 래퍼는 종료 코드 0을 기록했다. 참조 0건으로 적용했고 전후 보존 대상 지문 일치, SQLite 무결성 `ok`, FK 위반 0건, 운영 healthy, 읽기 전용 작업 구역 조회, 폐기 API 404를 확인했다. 진단 작업 폴더·볼륨·평문 복원 파일을 정리하고 암호화 백업과 이전 정상 digest를 보존했다. [운영 결과](https://github.com/planner77/masterGantt/issues/933#issuecomment-7305072699), [Owner 수용](https://github.com/planner77/masterGantt/issues/933#issuecomment-7305538820).
