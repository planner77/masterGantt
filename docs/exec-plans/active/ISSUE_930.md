# #930 Task 저장 뒤 상세 요청 진단과 교정

[Issue #930](https://github.com/planner77/masterGantt/issues/930), [#927 최초 실패](../../ISSUE_927_FAILURE_ANALYSIS.md#f927-005--기존-734-저장-후-상세-post-pending의-단발-실패), [진단 원장](../../ISSUE_930_FAILURE_ANALYSIS.md). 현재 main 기준은 `b0989327113fd4ac161581eb96e0c36d9644273a` (1.1.2), 원본 관측 source는 `64db52acc86a4dc30008e78725dc8a32140894e7`이다. 격리 checkout과 합성 HTTP/SQLite fixture를 사용한다.

## REUSE_DECISION 및 설계

`EXTEND`로 기존 #734 Browser spec, 보고서 인수 검증과 isolated application fixture를 재사용한다. Owner의 #930 AC가 같은 저장 흐름, 단언, 합성 입력과 공정·System·Resource 인접 소비자를 요구한다. 기존 단언을 유지한 채 #734의 같은 페이지에서 `route`를 한 번만 등록한다. 보고서를 보류했다가 기존 `finally`에서 해제한다. 저장 뒤 실제 details POST는 `route.continue()`로 같은 서버에 전달한다. 이후 명시적으로 stale 검증을 시작한 뒤 scope만 409로 응답한다. route의 수명은 Playwright의 테스트별 page fixture에 맡긴다.

변경 파일은 #734 및 #730 spec, 분석·원장·인덱스, SemVer 원본과 변경 이력이다. 제품 UI·API·DB·권한·스케줄링·Excel·i18n·Docker 계약 문서는 제품 동작을 그대로 사용하므로 해당 변경이 없다. 진단 코드는 작업 저장소 밖에 둔다. 테스트와 문서에 접근할 수 있는 담당은 Manager이며 독립 QA는 별도 실행 결과가 있을 때만 보고한다.

## TEST_LIFECYCLE_REVIEW

- 기존 #734를 `EXTEND/KEEP_UNIQUE`로 유지한다. 실제 Task PATCH 200, report 200 및 새 snapshot/같은 spec, pending 동안 원본 명령 차단, 상세의 새 Task 이름과 기존 5000ms focus, Escape 뒤 stale 409 및 편집 창 미표시를 검사한다. 원래 사례 120초와 retry 0을 사용한다. 다른 #734 케이스 그대로 권한 401, revision 412, Task/Assignment 선택과 취소를 검사한다.
- 인접 공정·System·Resource의 `wbs-view-composer`와 공통 projection, stale/revalidation 소비자를 영향 검사로 선택한다. 관련 파일은 #730, #733~#737, `logistics-dashboard-request-state`, `resource-drill-api`, `resource-drill-dashboard`, `resource-drill-ui`, #751 성능 관측 spec이다. `wbs-view-transport`, `wbs-dashboard-views-http`, 공정/설비/System/Resource projection, #751 fixture 검사를 공통 및 영향 검증으로 확인한다. 제외한 unrelated 브라우저 시나리오는 이번 #734 spec 수명과 projection을 소비하지 않는다.
- #730에서 발견된 구 표시 단언은 #928의 리소스 식별 정보 계약에 맞춰 갱신한다. 기본 코드 비표시, 요청 후 정확 코드와 원본 ID를 함께 검증하고 취소·복귀·권한 단언을 유지한다.
- 짧은 CDP 진단은 실제 Chromium에서 해제 경합을 분류한다. 최종 승인은 원래 UI 검사와 같은 final source/fixture의 공통·영향·Docker·admit 결과를 사용한다. 원래 단언에서 같은 실패를 재현한 경우와 통과한 경우를 [실패 원장](../../ISSUE_930_FAILURE_ANALYSIS.md)에 기록한다.

## 게시와 종료 범위

HIGH 진단 및 실패 재작업 경로. 원격 main/보호 및 Actions 설정, 유지 태그와 권한을 직전 조회한다. Owner의 본 요청 범위는 정식 patch `1.1.3`의 고유 SHA 이미지, exact `1.1.3`, annotated `v1.1.3`, `latest` 동일 digest 승격이다. 운영 배포는 별도 요청에 따른다. 원인 및 재현 근거와 필수 exact-source gate에 따라 모든 원격 쓰기와 종료를 결정한다.

## UI 정책 적용성

`UI_POLICY_APPLICABILITY=N_A`, `UI_POLICY_RESULT=N_A`. 이번 변경은 기존 브라우저 테스트의 실행 수명·단언과 정식 버전 메타데이터의 교정이다. `ID_DISPLAY_AUDIT`와 `DENSITY_PROFILE` 신규 측정은 제품 표시 변경이 없어 N_A다. #730이 검사하는 기존 UX-13 기본 비노출과 요청형 코드·ID를 [현행 선언](../../ui-policy/ISSUE_930.json)과 기존 실제 Chromium에 연결한다. UX-14 제품 밀도 변경은 없다. 영향 WBS 화면의 기존 Chromium 단언은 모두 실측한다.
