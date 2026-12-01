# #934 Project Issue 관계 검색과 등록 버튼

[Owner 결정·AC01–AC10](https://github.com/planner77/masterGantt/issues/934)을 기준으로 I01 등록 CTA, I02 관련 Task 및 설비 선택, 영속 UX-14를 구현한다. 기준 main은 `43d3fb3fe7749c2be159eaf488fa4949bb03a06b`이며 제품/운영 버전은 2.0.0이다. 운영 source는 `9bc0eafcf28eab2dd78937c81856f67d428ac0d1`이다. 기존 #921 영향 매핑을 따라 HIGH로 검사한다. 설비 선택과 Task-origin 소비자의 실제 권한·저장·공통 정책 검증을 포함한다. 서버 계약, migration, WBS/Gantt, 기준정보 및 #932 구현은 범위 밖이다.

요청 종료점은 로컬 검증, 일반 main fast-forward, 기존 게시 도구의 고유 SHA·정식 SemVer·annotated Git 태그와 `latest` 승격, 검증 digest의 로컬 운영 반영, 명시 요청 범위의 수동 종료·임시 폴더 정리다. 하위 호환 기능 확장으로 2.1.0을 적용한다. 운영 배포 전 일관 암호화 백업을 검증하고 직전 정상 digest와 호환 복구를 확인한다.

Manager가 Issue 범위의 UI·번역·테스트·문서와 운영 gate를 담당한다. QA는 OWNER_MANAGED_LOCAL이고 독립 검토는 아직 실행하지 않았다. 개발 워크트리를 운영 Compose 폴더와 분리한다.

## REUSE_DECISION / TEST_LIFECYCLE_REVIEW

Owner C 승인에 따라 EXTEND. 기존 Project Issue 폼 및 Task DTO와 기존 canonical preorder, 설비 options/readiness/revision과 UUID·유형 resolver를 사용한다. 검색어·확정 Task 값을 분리하고 접힌 WBS 및 명시 동작을 제공한다. 유형·설비 선택은 원래 저장 및 범위 규칙을 유지한다. 기존 UI token/폼 스크롤과 UX 정책 v2 증거 검산을 확장한다. 신규 dependency, API, DB 변경은 필요 없다.

- AC01/02/08. EXTEND `project-issues.spec.ts`의 #869 실측 및 #929 UI 정책 helper. 등록 버튼과 동급 조회/편집 컨트롤, 다섯 폭과 세 언어, fine/coarse 및 패널 스크롤·키보드·포커스를 비교한다.
- AC03/04/05/09. EXTEND 같은 spec의 Issue 조회·등록과 Task-origin fixture. 이름/IME·계층·100건 경계·선택/취소·쓰기 부재를 검증한다. 순수 계층 projection의 순서·Summary 범위·동명은 별도 실패 경계를 다룬다.
- AC06/07/08/09. EXTEND `project-issues.spec.ts`의 설비 실패·재조회/키보드와 `issue-726-task-logistics.spec.ts`의 실제 HTTP/SQLite 설비 선택. KEEP_UNIQUE #921/#923 원본 저장과 #891 Markdown·폭·초안·권한, `project-task-editor-persistence` 및 i18n 회귀. 설비 다중 경로는 기존 options가 현재 제공하는 canonical ID 범위에서 검증한다.
- AC10. 기존 fast/targeted/docker/admit와 동일 source의 GHCR digest runtime 및 운영 배포 전 검증. 별도 OS/AT/실기기와 별도 Owner UAT는 실제 시행 결과가 있을 때만 기록한다.

[회귀 인덱스](../../REGRESSION_INDEX.md)의 #921/#923/#929/#933을 참고했다. API·스키마·보안·스케줄러·Excel 계약 문서는 기존 계약을 재사용하므로 변경 사유가 없다. 실행 전 상태는 PLAN/NOT TESTED이며 이전 검증은 새 source 근거가 아니다.

## UI 계약 감사와 변경 전 실측

- CHANGE. I01 등록 CTA와 I02 관계 검색·선택. I01의 조회 input/select/검색은 기존 밀도·semantic token을 유지한다. I02는 본문/비밀번호·기존 복구·Task-origin·Markdown 초안을 그대로 연결한다.
- KEEP. Gantt 34/44, 반복 dashboard 36/44, 관리 40/44, 명시 편집 44, 설비와 Task의 선택 목록 34/44 프로파일을 적용한다. 관련 소비자는 기존 #929 화면별 감사 및 영향 테스트를 참조한다. 신규 밀도 예외 없음. 기존 native select의 computed 스타일 차이는 UX-14 기록을 따른다.
- 고정 baseline의 별도 worktree에서 동일 stateful-project 합성 입력의 한국어 Chromium 5폭×2 pointer 실측 1 PASS. 1440px fine 등록 40px, 주변 검색 36px이며 등록의 글자·줄 높이는 14/20px, 양쪽 block pad 8px, border 1px였다. 1440px fine 첫 행 Y=323, I02 설비 기본 영역 164px, 내용 편집기 Y=604.5였다. 390px fine 첫 행 Y=477, 설비 202px, 내용 Y=956.5였다. coarse 등록은 44px였다. 해당 근거는 운영 DB·운영 화면에서 캡처한 것이 아닌 baseline 합성 fixture 실측이다.
