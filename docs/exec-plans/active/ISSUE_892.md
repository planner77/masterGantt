# Issue #892 — 고정 UI 번역 관리

## PLAN

[#892](https://github.com/planner77/masterGantt/issues/892) FR01–04 / AC01–08. 시작 main `111a897b0dd6e463d1d5e3ad1269351685938c68`, v0.148.0, 격리 branch `local/issue-892`. #889, #890, #891은 종료됐고 현재 Gantt·Markdown 구현이 기준이다. 기존 발행 정책은 #905/#911의 현행 로컬 검증과 수동 게시를 따른다. 요청 범위는 분석·설계·구현·검증·문서·main·정식 GHCR·수동 종료·이번 작업 폴더 정리다. 운영 배포 승인 범위는 없음. 변경은 하위 호환 MINOR이며 최종 버전·태그·source는 게시 전 live 최신 상태를 바탕으로 고정한다.

위험 HIGH. 전역 공개 UI, 관리자 세션 및 Revision CAS, SQLite migration/복구, Gantt/MDX native 표시 상태가 영향을 받는다. 주요 범위는 공통 사전, 검증, 데이터와 감사, 관리 화면, 런타임 표시이며 Project 원본, Phase B 표시명, 편집 권한, 실제 shortcut, 계산 및 지원 언어는 기존 계약을 따른다.

소유권은 Manager 공용 manifest/런타임/adapter 및 통합·문서, backend 전용 migration/서버/route/security inventory 및 DB 테스트, frontend Project Master 진입/관리 화면 및 관련 Chromium, infra live 상태/게시 사전 준비다. 검토 기본 OWNER_MANAGED_LOCAL. 실제 독립 검토 및 Owner 업무 검수 결과는 검증에서 별도 기록한다.

## REUSE_REVIEW

- `REUSE_DECISION=EXTEND`. Owner의 #892 본문은 Project Master 전역 관리자 세션 재사용과 기존 static KO/EN/VI source를 명시했다. #342의 server-only 세션·Origin·strong If-Match 경계와 기존 rate-limit/DB/HTTP/백업 도구를 사용한다. 기존 owner 번역 migration/테이블, Project edit revision, Resource/Logistics 세션은 별도 계약이다.
- 고정 App source-key 병합 순서를 manifest에서 보존한다. 공식 SVAR Locale와 #890의 column restore, #891의 MDX translation 갱신을 사용한다. 미등록 제안 및 게시/초안/감사에 새 저장 경계가 필요하다.
- `TEST_LIFECYCLE_REVIEW=EXTEND/ADD/KEEP_UNIQUE/PARTIAL_OVERLAP`. `tests/lib/i18n-phase-{a,c}.test.ts`, `tests/lib/i18n-translation-write-field.test.ts`, `tests/e2e/{i18n,i18n-master-data,schedule-views,project-task-editor-persistence,project-issues}.spec.ts`, 관리자 세션 격리·SQLite/migration·backup 및 admission 테스트를 소비자 경계로 보존한다. 단위 validation/manifest 및 새 관리 HTTP/SQLite/Chromium은 기존 Phase B나 Gantt fixture의 독립 단언을 대체하지 않는다. 공통 테스트·영향 선정·Docker/readiness/SQLite restart·호환 격리 restore를 동일 clean candidate에서 검산한다.

## AC 검증 계획

| AC | 실제 검사 범위 |
| --- | --- |
| 01 | manifest 키/병합/시그니처, 검색/출처/상태, 미등록·폐기 |
| 02 | Project Master 관리자 양성 및 독립 session 음성, 초안→검증→게시→철회→감사/복원 |
| 03 | locale/shape/key/signature, Unicode·plain text·placeholder/plural/MDX·shortcut |
| 04 | SSR/static/304·오류/응답 순서·다중 컨텍스트 및 canonical write 0 |
| 05 | App/MDX/SVAR(WBS·Resource·설비) 표시 및 기존 Gantt/Editor/조회 회귀 |
| 06 | migration fresh/upgrade·기존 checksum, Copy/Template·owner 표시명, 복구/재시작 |
| 07 | 390/768/1024/1440/1920px·100/125%·KO/EN/VI, 내부 스크롤/keyboard·세션/412 |
| 08 | 공통 fast, 영향 Chromium/Unit, Docker, admission. 현행 정책상 원격 CI/Trusted QA N/A |

실행 결과와 정확 source/fixture/환경, 실패 원장, 게시 receipt 및 요청 종료 여부는 실제 실행을 근거로 연결한다.

## 문서 및 게시 인계

[관리자/런타임](../../I18N_OVERRIDES.md), 제품 설계·보안·API·DB schema·로그·배포·테스트 문서를 동기화한다. Phase A·B는 해당 단계의 역사와 owner 표시명 계약을 유지하며 Phase C 및 운영 가이드에 현재 동작을 연결한다. AGENTS의 공통 실행 정책은 이 기능에서 다루지 않는다.

실패 원본은 [#892 원장](../../ISSUE_892_FAILURE_ANALYSIS.md)에 둔다. 기존 #921 정식 승격 도구와 같은 로컬 publisher를 재사용한다. 후보 버전 `0.149.0`에 검증된 고유 SHA, exact SemVer, annotated `v0.149.0`를 연결하는 범위이며 운영 배포나 rolling alias 승격 권한은 포함하지 않는다. 라이브 main 및 보호 확인, same-source gate/OCI 검증, 최종 readback 뒤 실제 결과를 Issue FINAL에 연결한다.

### 최신 main 동기화

실행 경로는 `LOCAL_ONLY`다. 검증 중 #924가 반영되어 최종 검증 기준을 `18b8da1e96cf2e03f3120c2be105c1564ecaaf35`로 갱신했다. 해당 main을 첫 부모로 로컬 #892 변경을 통합했다. 이전 기준의 검사와 중단 기록은 [F892-021](../../ISSUE_892_FAILURE_ANALYSIS.md#f892-021--로컬-chromium-검증-도중-최신-main-이동)에 남겼다. 최신 기준·정확 후보·합성 증거·환경을 고정해 모든 필수 로컬 단계를 실행한다.
