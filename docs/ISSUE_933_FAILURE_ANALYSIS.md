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
