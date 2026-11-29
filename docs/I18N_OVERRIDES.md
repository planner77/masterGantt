## Issue #925 — 폐기 키와 게시 이력 (2026-11-28)

KO/EN/VI 관계 전용 UI 키를 정적 사전/manifest에서 제거했다. 기존 published/draft override·audit/history는 삭제하지 않는다. 기존 obsolete 처리와 runtime entry/signature 검증으로 폐기 키 게시값을 적용하지 않으며 관리 이력은 보존한다. 다른 override·자유 입력·도메인 번역은 유지한다.

[설계·AC·실제 검증·원장](exec-plans/active/ISSUE_925.md)을 따른다. 최종 검증·게시 완료의 선기록이 아니다.

# 고정 UI 번역 관리

[Issue #892](https://github.com/planner77/masterGantt/issues/892) · [검증 계획](exec-plans/active/ISSUE_892.md) · [실패 원장](ISSUE_892_FAILURE_ANALYSIS.md)

## 운영자 흐름

프로젝트 기준정보 관리 → **다국어 관리**로 들어갑니다. 기존 Project Master 전역 관리자 세션을 사용합니다. 검색어는 키, 문구, 출처, 저장된 초안과 게시 문구에서 찾습니다. 각 행에서 기본 번역, 출처, 적용 문구와 상태를 확인합니다. 행의 문구를 선택하면 상세가 열립니다. 식별 정보를 펼쳐 전체 기술 키를 확인하거나 복사할 수 있습니다. 각 언어의 문구와 적용 출처를 비교하고 필요한 언어만 수정합니다. **Override 제거**는 해당 언어가 게시된 정적 문구로 돌아가도록 예약합니다.

1. 초안을 저장하고 서버 검증 결과를 확인합니다.
2. 미리보기에서 예시 변수와 장문을 확인합니다. 업무 명령과 안전 안내의 의미, 실제 화면의 문구 길이 및 보조 기술 안내도 검수합니다.
3. 의미와 표시를 확인했다는 항목에 체크하고 **게시**를 누릅니다. 현재 탭은 즉시 새 조회를 요청하며 다른 활성 탭은 다음 주기에 반영합니다.
4. **게시 철회**는 그 키의 모든 게시 언어를 기본 문구로 돌립니다. **이 버전 복원**은 선택한 게시 revision의 전체 카탈로그를 새 revision으로 복원합니다. 해당 시점의 원문 서명이 현재 소스와 맞아야 복원됩니다.

세션 만료나 동시 변경에서 현재 탭의 초안을 유지합니다. 명시 새로고침이 진행되는 동안 편집과 변경 요청을 잠급니다. 재인증하거나 최신 목록을 받은 뒤 서로 다른 내용을 확인하고 작업을 재개합니다. 미등록 제안과 미사용 후보는 게시할 수 없습니다. 제안 항목이 실제 화면 문구가 되려면 제품 코드에 등록하고 새 버전을 배포해야 합니다.

## Source manifest와 런타임

- App ID는 `app:<고정 source key>`입니다. 점진적 안정 ID는 기존 `issue.action.register` 같은 immutable key 명명법을 따릅니다. 현재 병합 순서는 신규 관리 문구 → Issue 설비 → 작업공간 표시 → 일정 View → Phase C → core → shell → domains → domain-errors이며 뒤에 있는 사전이 우선합니다. 기존 17개 겹침은 테스트에서 명시하며 새 충돌은 변경의 근거와 함께 검토합니다.
- 미사용 후보는 UI 소스의 문자열 및 고정 동적 descriptor를 검사한 목록입니다. 런타임 도달성 증명은 아니며 후보의 등록 상태를 점검하는 데 사용합니다. UI 참조·사전 변경 뒤 `node --import tsx scripts/i18n-consumer-inventory.ts --write`로 생성 모듈을 갱신하며 테스트에서 결과를 대조합니다. 생성 목록은 컴파일된 모듈을 통해 읽으므로 Standalone 이미지에 원본 파일이 필요하지 않습니다.
- SVAR Gantt·Core·Calendar의 지원 문자열과 설치 MDXEditor 4.3.3에서 제품이 사용하는 문구에 별도 ID가 있습니다. 사전의 승자 namespace, 한국어 source, 세 언어 기본값과 plural 분기, 등록 상태를 정확한 canonical JSON 서명으로 비교합니다. 서명이 다른 초안·게시본은 관리자 화면에서 검토 대상으로 표시합니다.
- Next의 지원 배포 경로는 canonical origin의 루트입니다. HTTPS/reverse proxy는 기존 `APP_BASE_URL` 및 [HTTP 운영 계약](HTTP_OPERATION.md)에 따라 UI와 같은 origin의 `/api/i18n/runtime` 및 관리자 경로를 전달합니다. 변경 감지에는 ETag를 사용합니다.
- SSR과 첫 hydration은 한국어 정적 사전을 사용합니다. hydration 후 세 언어의 게시본을 단일 응답으로 받아 원자적으로 교체합니다. 활성 탭은 15초마다 한 번 조회하며 최대5초의 요청 제한이 있습니다. 탭 포커스 또는 같은 탭에서 게시가 끝나면 추가 재검증합니다. 브라우저가 중지된 탭의 타이머는 재개 또는 포커스할 때 다시 확인합니다. 304는 현재 snapshot을 보존합니다. 네트워크/SQLite 오류는 정적 문구로 복귀합니다. 전체 DB 백업 복원으로 게시 revision이 감소하면 동일한 ETag의 연속 두 응답으로 확인한 뒤 반영합니다.
- 고정 UI 텍스트를 React text로 렌더합니다. 문장 변수는 보간하며 사용자 원문은 번역 key로 재해석하지 않습니다. [Phase B](I18N_PHASE_B.md)의 owner별 표시명, 도메인 원본, 날짜/숫자 계산, 단축키 동작은 기존 경로를 사용합니다. MDX toolbar의 실제 keyboard chord는 설치 버전의 binding을 유지합니다.
- Gantt의 화면 표현은 [SVAR Locale](https://docs.svar.dev/react/gantt/guides/appearance/localization/)와 기존 #890 공개 열/선택/scroll 복원을 사용합니다. [MDXEditor translation](https://mdxeditor.dev/editor/docs/i18n) 적용은 기존 편집기의 #891 publish 경로를 따릅니다.

## 배포와 복구

초안 수정, 게시, 철회, 이력 복원은 SQLite에서 바로 적용됩니다. 신규 소스 문자열 또는 소비자 추가는 빌드와 배포가 필요합니다. Schema 0041은 additive입니다. 운영 반영 전 [백업·격리 복원 절차](DEPLOYMENT.md)로 현재 운영 DB를 백업하고 호환 image와 복원본의 기동을 검증합니다. 예전 image로 전환하는 경우에도 DB Migration ledger는 DB에 남으므로 이전 DB snapshot과 호환 image의 조합을 검증합니다.


## Issue #923 문법 도움말

문법 도움말의 제목·닫기·설명·섹션 이름은 기존 `mdx.ui:helpTitle` 등 MDX UI 후보로 관리한다. 게시/철회는 열린 편집기의 초안·원문·undo를 초기화하지 않고 표시 문구만 반영한다. 실제 Markdown 원문 예제와 단축키 메타데이터는 정적 지원 계약으로 유지한다. 문구 변경이 지원 문법이나 저장 형식을 추가하지 않는다.
