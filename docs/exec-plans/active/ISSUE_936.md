# #936 공정·설비 관리 세로 스크롤

[Issue #936](https://github.com/planner77/masterGantt/issues/936)의 AC01~06을 적용한다. 기준 main은 `6425c86502f899fd1aa8d95685758e64a6c7d6c9` (2.2.0), 작업 브랜치는 `local/issue-936`이다. 2026-12-09 Owner가 분석, 설계, 구현, 테스트, 문서, 정식 GHCR 및 latest 승격, 불필요 작업 폴더 정리, 수동 종료를 위임했다. 출시 규칙에 따른 PATCH 후보는 2.2.1이다. 제품 배포 승인 범위는 GHCR 게시까지다.

## 재사용 및 검증 계획

- REUSE_DECISION=EXTEND. Issue §3의 범위 내에서 M05의 기존 트리·상세, #931/#933의 선택과 복원, #869의 실제 가용 높이와 단일 스크롤 원칙을 재사용한다. 공정·설비 집계, 권한, 저장, 공유 설비 원본 및 일정 동작을 보존한다.
- TEST_LIFECYCLE_REVIEW=EXTEND/KEEP_UNIQUE. 실제 SQLite/HTTP와 탐색 helper를 쓰는 `issue-762-process-workareas.spec.ts`에 세로 회귀를 추가한다. 기존 #931/#932/#933의 공유 경로, 편집, 복귀, 폭·언어·포인터 검증을 유지한다. UI artifact는 기존 v2 helper를 사용한다.
- M05 레이아웃 격리와 실측이 1차 목표다. 공식 버전 및 앱 host 높이 조건을 다루므로 로컬 release gate는 보수적으로 HIGH로 적용한다. SINGLE, OWNER_MANAGED_LOCAL. 독립 검토는 N/A.
- AC01은 기준의 DOM 측정과 실제 wheel을 기록한다. AC02~03은 같은 합성 fixture의 짧고 긴 콘텐츠, 5폭·3언어·fine/coarse, 낮은 화면과 크기 전환, 위치·스크롤·키보드 검증을 연결한다. AC04는 기존 M05 suite와 읽기 중 쓰기 0건 측정, AC05는 기존 workspace/layout·Issue·일정·Dashboard·기준정보 suite, AC06은 fast/targeted/Docker/admission 및 UX-13·14를 연결한다.
- 회귀 참조는 #869, F931-008(좁은 화면 트리 복귀), F933-005(공통 스타일 소비자), #935(일정 높이와 오늘 이동)다. 이번 작업은 M05 스타일, 기존 spec, 버전·영향 매핑 및 관련 문서를 수정한다.

## 확정 설계와 영향

앱 헤더와 프로젝트의 실제 콘텐츠 높이가 남기는 공간을 M05에 배정한다. 표준 데스크톱에서는 업무 영역 바깥으로 비활성 일정의 측정용 박스가 스크롤을 만들지 않도록 범위를 제한한다. 왼쪽은 트리, 오른쪽은 상세가 넘칠 때 각자의 스크롤을 가진다. 낮거나 좁은 창은 문서로, 충분히 넓고 높은 창에서 안내가 실제 가용 공간을 많이 차지하면 물류 panel로 책임을 이관한다. 좁은 화면의 트리↔상세 전환, 기존 트리 상태와 업무 저장·조회는 그대로 사용한다.

기준과 후보에 같은 30개 공정, 28개 설비, 22개 사용처를 넣어 긴 상세를 확인했다. [실패와 후속 비교](../../ISSUE_936_FAILURE_ANALYSIS.md)의 before/after 수치 및 wheel/키보드의 정확 출시 근거는 `.prepr-reports/936-release`에 둘 예정이다. UX-13/14의 UI 선언에는 기존 v2 manifest와 기본 ID 비노출, fine/coarse 트리 실측을 연결했다. Windows Chrome/Edge의 native 125% 확대, 실기기·AT, Owner UAT는 별도 결과로 남긴다.

DESIGN, UI_UX_GUIDELINES, PROJECT_UX, TARGET_RESOURCE_USER_GUIDE, TEST_PLAN, CHANGELOG 및 실패 원장·회귀 인덱스를 동기화했다. 물류 도메인/구현의 데이터 규칙, API/DB schema/마이그레이션, 권한, 번역 문구, 일정 엔진과 SVAR 계약에 변경이 없어 해당 문서는 N/A다. GHCR 게시 전 exact source를 검증하며 운영 배포는 게시와 별도로 기록한다.
