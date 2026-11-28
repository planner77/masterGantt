# 보존 기록 — docs/AGENT_CONFIGURATION.md

> 2026-11-10 Owner 결정 이전의 비규범적 이력이다. 신규 작업·Push·게시·종료의 gate로 사용하지 않는다. 원본 기준 commit: `4aad8865972e3446f0d34c7ffcfd2bbab439e366`. 아래 본문은 누락 없이 보존하고 로컬 링크 경로만 보존 위치에 맞게 조정했다. 현재 계약은 [Issue Lifecycle](../../ISSUE_LIFECYCLE.md)을 따른다.

---

## Issue #831 — GPT-6.1 Terra 역할별 선택 (2026-10-27)

### 결정 및 범위

OpenAI 공식 [Terra 발표(한국어)](https://openai.com/ko-KR/index/introducing-gpt-6-1-terra/), [Terra 모델 카드](https://developers.openai.com/api/docs/models/gpt-6.1-terra), [Sol 발표](https://openai.com/ko-KR/index/introducing-gpt-6-1-sol/)와 [모델 단가](https://help.openai.com/en/articles/20001415-chatgpt-rate-card-enterprise-token-based-pricing)를 바탕으로 기존 [#347 Sol 배치](https://github.com/planner77/masterGantt/issues/347)를 갱신한다. **모든 Agent를 Terra로 바꾸지 않는다.** 사용자 요청의 목적/성능/비용을 분리하여 **UI/UX와 Frontend의 기본값만 조건부로 Terra/medium**으로 변경한다. 실측되지 않은 비용·속도·성공률 개선은 추정으로만 표시한다.

| Codex 역할 | #347 활성 값(전) | #831 값(후) | 결정 근거 |
| --- | --- | --- | --- |
| Main / Manager | `gpt-6.1-sol` / high | **유지** | 요구사항·Architecture·위험/병합/승인 판단 |
| researcher (read-only) | `gpt-6-luna` / medium | **유지** | 다량의 반복 공식 자료 탐색·비교; Terra보다 낮은 토큰비 |
| ui_ux (read-only) | `gpt-6.1-sol` / medium | **`gpt-6.1-terra` / medium** | 화면·시각적 이해·interaction review에 특화 |
| frontend | `gpt-6.1-sol` / medium | **`gpt-6.1-terra` / medium (시범)** | 제한된 React/UI/CSS·테스트 구현; 고위험 구현은 승격 |
| backend | `gpt-6.1-sol` / high | **유지** | SQLite, API, 인증, transaction/revision 위험 |
| scheduler | `gpt-6.1-sol` / high | **유지** | scheduling 알고리즘·달력·의존성 경계 |
| excel_vba | `gpt-6-luna` / medium | **유지** | 명세 기반 반복 구조화 변환 |
| infra | `gpt-6.1-sol` / high | **유지** | CI 실패 provenance·권한·GHCR·release fail-closed |
| qa_docs (read-only) | `gpt-6.1-sol` / high | **유지** | 독립 보안/회귀/계약 리뷰 |

`AGENTS.md` 5절은 이 활성 모델 표를 따른다. 실제 설정은 `.codex/config.toml`과 `.codex/agents/{role}.toml`이다. `sandbox_mode`, 담당 범위, GitHub 권한, `max_concurrent_threads_per_session = 6`, `OWNER_MANAGED`/독립 QA, 기존 PR Required Quality/E2E/Docker와 Trusted/Owner, Main/GHCR/Finalizer는 **변경하지 않는다**. Application API/DB/UI, package version, 정식 release는 N/A.

### 비용/성능 근거와 해석 경계

| Standard API 1M tokens | GPT-6 Luna | GPT-6.1 Terra | GPT-6.1 Sol | GPT-6 Astra |
| --- | ---: | ---: | ---: | ---: |
| 일반 입력 | $0.10 | $1.00 | $2.00 | $10.00 |
| 캐시 입력 | $0.01 | $0.05 | $0.10 | $1.00 |
| 출력 | $0.50 | $5.00 | $10.00 | $50.00 |

동일한 **비캐시 입력 400만 + 출력 100만** 토큰 구성의 단순 산식: Luna **$0.90**, Terra **$9**, Sol **$18**, Astra **$90**. 실제 사용량이나 예산 추정이 아니다. Codex/Work 구독 한도와 API/token 청구는 별개이며, reasoning 토큰·캐시 유지·long-context 할증·재실행·부가 도구비·CI 재작업 비용이 달라지면 task당 절감률도 달라진다. 같은 입력/출력 토큰 구성에서는 Terra가 Sol의 절반 가격이나, **동일 성과를 위해 토큰·시도량이 2배 이상 필요하면 비용 이점이 사라질 수 있다**. Luna 대비 Terra의 토큰비는 10배이므로 기계적 승격을 금지한다.

OpenAI 공식 발표에서는 Agents' Last Exam medium 설정에서 Terra가 GPT-5.6 Terra 대비 약 15%p 높은 점수와 약 1/3 비용, Sol/Astra 대비 3배 이상 빠른 작업 종료를 보고한다. Terminal-Bench 4.0 max에서 Terra 50.3% (GPT-5.6 Terra 21.5%)이며 **최상위 복잡 코딩은 Sol/Astra가 적합**하다고 명시한다. 해당 측정은 *masterGantt* 작업, Medium frontend 코드 품질, GitHub Actions 최초 성공률에 대한 직접 증거가 아니다. `gpt-6.1-terra`는 OpenAI API와 Codex에서 지원된다고 발표되었으나 사용자 실행 환경의 모델 접근/실제 실행 메타데이터는 별도 확인한다.

### 작업 난이도별 배정·승격 (자동 fallback 금지)

1. **UI/UX (Terra medium):** 캡처/화면의 정보 구조, 컴포넌트 구성, 밀도·정렬, 상호작용·접근성 근거 비교의 read-only 분석. 공통 상태/설계 범위 상충, 인증·민감 UX, 다단계 실시간 상태·Gantt native interaction의 복잡한 결정은 Manager에게 **Sol high 작업별 승격 요청**.
2. **Frontend (Terra medium):** 범위가 명확한 CSS, 단일/제한된 컴포넌트, 제약이 명확한 React/UI와 관련 Vitest/Playwright 보완을 우선 수행. **SVAR drag/resize/dependency, 대규모 계층/summary/state 동기화, auth/revision, 경쟁/성능, 잘못된 대상 이벤트 및 재발 CI 실패**는 Sol high로 별도 작업/세션 명시적 승격 후 변경·검토. 해당 위험을 Terra 단독으로 해소했다고 간주하지 않는다.
3. **Researcher/Excel (Luna medium):** 공식 자료 대량 조사/구조화 매핑은 유지. 화면/기술 도면의 비정형 이미지 해석, 복잡 VBA 디버깅은 필요성이 명확할 때 Terra medium **명시적 작업별 승격**. 데이터·보안·API 계약 변경에는 Sol high 사용.
4. **Manager/Backend/Scheduler/Infra/QA (Sol high):** 기존 기본값 유지. Sol high로도 증거·고난도 해법이 불충분한 경우에 한하여 Manager가 **Astra를 해당 범위에 일시 지정**하며 범위/실제 모델/결과를 문서화한다.

Manager는 PLAN/REWORK에서 작업 위험 분류→역할 선택→기본 모델 확인→필요 시 모델 변경과 이유를 **Issue Work Packet/Result Contract에 명시**한다. 정적 TOML이 세션 중 자동 모델 전환을 의미하지 않는다. 실제 런타임이 작업별 explicit model override/별도 세션을 지원하는지 먼저 확인하고, 지원하지 않으면 즉시 승격됐다고 표시하지 않는다. 모델 미지원, 호출 실패, 컨텍스트 부족은 **BLOCKED 또는 NOT TESTED**로 구분하고 무단 silent downgrade는 금지한다. 기존 `qa_docs` 독립 검토/Owner ACCEPT는 모델 품질 점수가 대신할 수 없다.

### 시범 측정, acceptance, rollback

- 초기 동종 UI 구현 **10개 작업**(가능한 범위)에서 정확한 역할/모델/effort/runtime ID, 입력·캐시·출력·reasoning tokens(접근 가능 시), 재시도/수정 작업량, 작업시간, PR 첫 Full CI 결과, 제품·E2E 직접 회귀, Owner 수동 보완을 동종 **Sol 기준선**과 비교한다. 측정이 부족하면 절감 효과 **NOT TESTED/INSUFFICIENT_DATA**.
- 사용자/Owner의 품질 기준과 구체적 CI 실패·기능 회귀는 비용보다 우선한다. Terra 사용과 관련 있는 P1 이상 제품 회귀가 시범 중 **2건** 발생하거나, 동종 작업 대비 수정/Runner 비용이 절감분을 지속적으로 상회하면 **frontend만 우선 Sol 6.1/medium으로 되돌리는 PR**을 권고한다. Terra 모델이 실제 선택되지 않으면 측정을 유효한 시범으로 간주하지 않는다.
- 유효한 TOML, `AGENTS.md` 활성 표, 기존 Agent QA 지침 및 `tests/scripts/agent-model-selection.test.ts`·`tests/scripts/agent-qa-contract.test.ts`의 정적 회귀를 확인한다. GitHub Actions와 실제 Codex 실행은 **서로 독립한 검증**이며 이 문서/설정 변경만으로 전부 PASS로 보고하지 않는다.
- 고위험 cross-cutting Agent 설정 변경이므로 `HIGH/OWNER_MANAGED/qa_required=true`, 새 PR HEAD의 기존 Quality/E2E/Docker·Trusted QA·Owner ACCEPT 확인 전 병합 금지. `release_required=false`, `release_authorized=false`.

---

## Issue #598 후속 — 활성 Agent QA 지침 (2026-10-17)

- 현재 정책은 [QA Review Policy](../../QA_REVIEW_POLICY.md)에 따르며, 적용 위치는 TOML의 **`developer_instructions` 내부**다. 파일 끝 주석은 실행 지침이 아니다.
- 기본 `OWNER_MANAGED`/호환 `AUTOMATED_MANAGER`에서 HIGH/보호 경로라도 독립 인간 Reviewer 의무 없음. `qa_required=true`는 Required CI·default-branch Trusted QA·문서/AC·리뷰·HIGH 위험 Owner 검토를 의미하며 `AGENT`를 명시 선택할 때만 실제 독립 Reviewer PASS가 필요하다.
- [Agent 지침 회귀 테스트](../../../tests/scripts/agent-qa-contract.test.ts)는 실제 활성 문자열을 검사한다. GitHub Actions 원격 검증 및 Owner 승인은 별도 증거다.

## Issue #598 — Owner 중심 QA 운영 (2026-10-10)

기본 `qa_method=OWNER_MANAGED` (`AUTOMATED_MANAGER`는 호환 alias), `AGENT`는 선택적 독립 검토이다. 보호된 CI/workflow/scripts/package/QA·보안 정책과 HIGH를 포함하여 별도 인간 Reviewer GitHub APPROVED는 필수가 아니다. 대신 최신 PR Head/base에 관한 원본 Quality/E2E/Docker 세 required aggregate PASS, strict main, unresolved review thread 0, docs/AC, 기본 브랜치 trusted read-only validator 및 고위험 수동 점검을 모두 유지한다. `automated_qa=PASS`와 `independent_qa=N/A(Owner-managed, 독립 검토 없음)`은 `manager_decision=ACCEPT`가 아니다. Owner의 명시적 병합 지시는 GitHub 인증 신원·대상 PR/HEAD/base/run/attempt/잔여위험을 확인한 뒤 감사 기록으로 남기며 수동 JSON 영수증은 요구하지 않는다. 변경 검증기 자기 승인, PR 내용/봇 댓글을 이용한 위조 승인, stale run 및 CI 우회는 차단한다. 이 정책 자체의 bootstrap PR은 기존 main validator가 protected를 BLOCKED하는 원장을 유지하며 세 필수 CI 성공·일회성 Owner 전환 승인 전 병합하지 않는다. 메인 임시 GHCR candidate와 finalizer는 동일, 정식 release는 `release_required && release_authorized`만 허용한다. [QA 정책](../../QA_REVIEW_POLICY.md)을 최신 기준으로 삼으며 아래 #565/#580/#595 이전 필수 인간 reviewer 지침보다 우선한다.

## #580 — 독립 QA F1–F4 보완 및 Source SHA 검증 (2026-10-10)

- [독립 QA FAIL/REWORK](https://github.com/planner77/masterGantt/pull/587#issuecomment-6091333221) 후 보완: (F1) `.github/actions/**`, `scripts/**`, `deploy/**`, `tests/config/**` 및 CI 실행 설정 파일의 수정·rename을 AUTO QA에서 차단 (F2) trusted workflow는 event `github.sha`에 고정 checkout하고 실제 checkout `git rev-parse HEAD` 동등성 검사 및 `validator_sha` JSON 원장 기록 (F3) `policy` PR CI에서 Python QA unittest를 **실제로 실행**, LOW/MEDIUM/HIGH 및 HIGH Manager 위험 수용 누락, protected edit, metadata HEAD/base 회귀 보존 (F4) 현재 역할/소유권 표에 AGENT/AUTOMATED_MANAGER 기준 적용.
- bootstrap의 `qa_bootstrap=success`는 Trusted QA를 실행하지 않았다는 의미를 보존하며 자동 QA PASS가 아니다. 신규 Trusted workflow가 main에 반영된 뒤에만 default-branch 검증이 가능하다. 이 Workflow Run은 기본 브랜치에 연결되므로 PR Head Ruleset required check로 자동 강제됐다고 보고하지 않는다. 독립 QA는 해당 검토자의 새 SHA 증거 필수, Manager ACCEPT는 별도.
- SHA 변경 이후 기존 CI #2358.1와 독립 FAIL은 새 SHA의 PASS 근거가 아니다. 정책의 관리자 승인을 임의로 생략하거나 기존 3개 required checks/main/GHCR를 약화하지 않는다.


### Issue #580 · Review P1/P2 후속: protected main QA 신뢰 경계

- **신뢰 출처:** `.github/workflows/qa-final-trusted.yml`은 기본 브랜치에서 `workflow_run(CI completed)`를 수신하고, `main`의 검증 스크립트로 원본 CI Run ID/Attempt·Head/base·필수 세 Check·리뷰·문서/AC를 재조회한다. `pull_request` Workflow의 `QA Final — Automated`는 **참고용**이며 PR 작성자가 workflow를 바꿀 수 있기 때문에 신뢰된 병합 승인 근거가 아니다.
- **API 검증:** 변경 파일의 `filename` 및 rename `previous_filename` 모두를 보호 목록/보안 정책 목록과 비교한다. 보안/QA/CI 정책 또는 실행 지침 자체를 변경하는 PR은 자동 PASS가 아니라 독립 Reviewer 필요. PR `edited`는 같은 Head라도 이전 성공한 **동일 base SHA**의 full-run 3개 gate 증거가 있어야 한다. 성공 보고서에는 `decision_reason`을 반드시 남긴다.
- **Bootstrap·Required:** #580 PR은 아직 base에 trusted workflow가 없으므로 신뢰 검증 **NOT TESTED**. 독립 `qa_docs`/승인된 별도 인간 Reviewer의 exact-head QA Final 및 Manager ACCEPT 없이는 MERGE_READY가 아니다. `workflow_run`의 Status는 **기본 브랜치 SHA**에 붙으며 자동으로 PR Head의 Ruleset required check가 되지 않는다. 관리자 승인, 예상 source/검증 방식 확인 전 자동 차단 기능을 주장하거나 신규 Required Check를 추가하지 않는다.
- **권한:** trusted workflow 자체는 `contents/actions/pull-requests/issues: read`만 사용, PR 코드 checkout/명령 실행, PAT/추가 Secret, `pull_request_target` 없음. GHCR/릴리스/기존 세 Required Gate 불변. 인증되지 않은 워크플로 이름만으로 Merge Gate를 자동 강제했다고 보고하지 않는다.
- **적용:** 신규 정책은 #580 PR이 적법한 독립 검토·승인 뒤 main에 병합된 이후에만 적용한다. 자동 QA가 구현됐다 하더라도 실제 main Trusted Run을 확인하기 전까지 `AUTOMATED_MANAGER`를 사용할 수 없다.

## Issue #580 — Actions QA Final 대체 Gate (2026-10-10)

- `qa_method=AGENT`: 실제 독립 `qa_docs`/별도 인간 Reviewer의 exact-HEAD 검토 증거가 있어야 한다. CI 성공으로 독립 QA PASS를 주장하지 않는다.
- `qa_method=AUTOMATED_MANAGER`: 기본 브랜치의 실제 `QA Final — Trusted` 검증이 PASS하고 PR의 세 필수 CI도 완료된 후에도 Head별 `Manager ACCEPT`와 위험도별 수동/업무 검토를 분리해 기록한다. 독립 QA는 `N/A(대체 경로)`다.
- LOW/MEDIUM/HIGH 및 기존 세 required checks, DOC_SYNC, 미해결 리뷰 해결, latest HEAD, main CI/GHCR/release gate는 유지한다. HIGH는 scope별 수동 검토·잔여 위험 명시적 수용이 필요하다.
- `.github/workflows/ci.yml` / 검증기/보안 정책 자체가 변경되는 PR은 **trusted base validator가 자동 PASS하지 않으며**, 별도 독립 검토와 Manager 승인 필요. 최초 #580 bootstrap PR 역시 자동 PASS를 주장할 수 없다.
- 현재 GitHub Ruleset Required Check에는 이 신규 Job이 자동 추가되지 않는다. 관리자 승인·설정·expected source 검증 전에는 **운영상 수동 Gate**다. GitHub review count=0도 Manager ACCEPT를 강제하지 않는다.
- 관리자 승인 후 Ruleset을 설정하기 전, 최근 PR에서 QA Job 안정적 표시/성공·실패, expected source, path skip, 재검증/롤백을 확인한다. rollback 시 신규 required check만 사전 승인 후 제거하고 기존 세 check는 유지한다.
- `AUTOMATED_MANAGER` 경로의 자동 판정은 문서 구조·AC 맵·review 상태만 검사한다. 의미적 요구사항/UX/보안 적합성은 Manager 수동 확인 사항이다. 결과 계약: `issue/pr/qa_method/risk_level/rule_version/pr_head_sha/base_or_test_merge_sha/workflow_run_id/run_attempt/quality_evidence/e2e_evidence/docker_evidence/documentation_sync/ac_test_coverage/unresolved_review/automated_qa/independent_qa/manager_decision/residual_risks/decision_reason`.
- 계획·PR에는 `qa_method`, `risk_level`, 선택 이유, Head SHA, document impact, 각 AC의 test mapping, 잔여 위험을 필수로 기록한다. Manager ACCEPT 댓글은 승인 주체, 일시, 정확한 SHA, 범위, 미검증/위험수용을 담는다.
- `AGENT` 경로와 `AUTOMATED_MANAGER` 선택은 독립 QA 실제 실행 유무에 기반한다. 차후 Head가 변경되면 기존 CI·QA·Manager ACCEPT 판정은 stale.
- 이 정책은 #580 구현 PR이 병합되기 전에는 현행 #565 독립 QA 요구를 완화하지 않는다.

# Agent configuration validation

## Issue #565 — 병합 후 독립 QA F1 실행 지침 보완 (2026-10-10)

[독립 QA 검토 결과](https://github.com/planner77/masterGantt/issues/565#issuecomment-6083701630)에서 `.codex/agents/infra.toml`의 기존 병합 조건(`qa_docs` 무조건 요구)이 [위험도별 QA 정책](../../QA_REVIEW_POLICY.md)과 충돌한 것이 확인됐다. 변경 대상은 실제 Agent가 읽는 `developer_instructions`이며 문서 템플릿만 변경해서는 해결되지 않는다.

- `infra.toml`: `qa_required=true`에는 실제 `qa_docs` 또는 승인된 별도 인간 Reviewer의 정확한 Head QA_FINAL PASS, `qa_required=false`에는 Manager의 근거 있는 N/A와 ACCEPT를 적용한다. 병합 뒤 main CI/GHCR exact-SHA·digest 증거도 필요한 Reviewer 또는 Manager가 검토한다.
- `frontend.toml` / `ui-ux.toml`: 설계·구현 자체 PASS가 필요한 독립 QA를 대신하지 못한다는 원칙을 보존하고, 독립 Reviewer가 필수인 경우와 합법적인 N/A 경우를 구분한다.
- `qa-docs.toml`: read-only 독립 QA 역할·반환 계약이 변경되지 않아 갱신 N/A. 나머지 Agent TOML도 QA 필수 병합 전제 표현에 대한 변경 영향 분석 후 갱신 N/A.
- TOML syntax 및 [회귀 매트릭스](../../TEST_PLAN.md)의 LOW/MEDIUM/HIGH, Head 갱신, 리뷰·CI·문서 Gate, #580 비도입 조건을 확인한다. 실제 원격 CI와 별도 독립 Reviewer 검토는 새로운 PR Head로 판정한다.

기존 모델/effort·기본 역할·토큰 권한·Workflow/Ruleset·release_required/release_authorized/GHCR 정책과 application version `0.103.1`은 변경하지 않는다. `.codex/` 파일을 포함하는 PR은 docs-only 자동 판정 여부를 변경 파일 기준으로 확인하며, 이번 범위는 새 PR CI 검증까지만이다.


## Issue #565 — 위험도별 QA Reviewer 선택 (적용은 정책 PR 병합 이후)

실행 환경에서 `qa_docs` Sub-Agent는 **선택 가능한 독립 Reviewer**이지 모든 LOW/MEDIUM Issue에서 무조건 기동해야 하는 역할이 아니다. Manager는 [QA_REVIEW_POLICY.md](../../QA_REVIEW_POLICY.md)의 HIGH 우선 위험 분류로 `qa_required`를 결정한다. LOW 및 증거가 충분한 일부 MEDIUM은 `QA_FINAL=N/A(reason)` 후 Manager ACCEPT가 가능하다. HIGH·독립 검토 필수 MEDIUM은 실제 `qa_docs` 또는 승인된 별도 인간 Reviewer의 Head 연결 PASS가 필요하며, Sub-Agent 미지원과 Reviewer 부재가 동시에 발생하면 BLOCKED다. Agent 명세/TOML 존재는 실행 증거가 아니다.

#580의 Actions 자동 QA 대체 경로는 Bootstrap PR의 독립 QA·병합, 기본 브랜치 trusted workflow 실제 검증 전 **미도입** 상태다. 기존 모델·effort 설정, 역할의 read-only 경계와 사용자 승인·CI/GHCR 조건은 변경하지 않는다. 아래 날짜별 섹션은 각 변경 당시 결정 이력이다.

## 2026-09-30: GPT-6.1 Sol 가성비 중심 역할 재배치 (#347)

GPT-6.1 Sol 출시를 반영하여 상시 Astra 배치를 제거하고, 복잡 작업의 기본 모델을 GPT-6.1 Sol로 통일한다. OpenAI 공식 모델 가이드에서 GPT-6.1 Sol은 복잡한 coding, computer use, professional work에 대해 near-Astra 성능을 더 낮은 비용으로 제공하는 균형형 모델로 안내된다. GPT-6 Luna는 focused/high-volume 작업의 비용 효율 모델로 유지한다.

| 역할 | 설정 | 배치 근거 |
| --- | --- | --- |
| Main / Manager | `gpt-6.1-sol` / high | 복잡한 요구사항/통합 판단의 기본값. Astra는 예외적 수동 승격 |
| researcher | `gpt-6-luna` / medium / read-only | 반복 문서 탐색·비교 중심 |
| ui_ux | `gpt-6.1-sol` / medium / read-only | 설계/검토는 복합 추론이 필요하지만 코드 구현 책임 없음 |
| frontend | `gpt-6.1-sol` / medium | UI 구현·테스트의 균형형 기본값 |
| backend | `gpt-6.1-sol` / high | API/DB/Auth 계약과 보안 영향 |
| scheduler | `gpt-6.1-sol` / high | 일정 알고리즘과 경계조건 추론 |
| excel_vba | `gpt-6-luna` / medium | 명확한 schema 기반 정형 변환 작업 중심 |
| infra | `gpt-6.1-sol` / high | CI/CD·GHCR·권한·release fail-closed 판단 |
| qa_docs | `gpt-6.1-sol` / high / read-only | 독립 검토와 교차 계약 확인 |

### 비용/품질 정책

- Standard short-context API 기준 GPT-6 Astra는 입력 $10/1M, 출력 $50/1M이며 GPT-6.1 Sol은 입력 $2/1M, 출력 $10/1M으로 단가가 약 5배 차이 난다.
- GPT-6.1 Sol은 GPT-6 Sol과 uncached 입력/출력 단가가 같고 cached input 단가는 더 낮다.
- 따라서 Astra를 역할에 고정하지 않는다. Manager가 보안/Architecture/release/복잡 알고리즘 등에서 GPT-6.1 Sol High 결과가 충분하지 않다고 판단하는 경우에만 해당 작업을 Astra로 일시 승격한다.
- Luna 배치는 범위가 명확하고 반복성이 높은 역할로 제한한다. 작업 중 계약 변경·보안 판단·복잡한 디버깅이 필요해지면 Manager에게 반환하여 GPT-6.1 Sol로 승격한다.
- reasoning effort, sandbox 경계, 역할 책임, 동시 실행 한도 6은 이 변경으로 완화하지 않는다.

공식 근거:
- OpenAI GPT-6.1 Sol model page: `https://developers.openai.com/api/docs/models/gpt-6.1-sol`
- OpenAI GPT-6 model guide: `https://developers.openai.com/api/docs/guides/latest-model`
- OpenAI pricing: `https://developers.openai.com/api/docs/pricing`

이 변경은 Agent 설정/운영 문서에 한정되므로 application version 변경과 정식 제품 release는 N/A다. 저장소의 model 문자열은 실행 환경에 대한 요청값이며 실제 모델 접근 가능 여부와 runtime metadata는 새 세션에서 별도로 검증한다.

## 2026-09-24: GitHub Issue Progress Log 운영 계약 (#149)

사용자가 요구사항을 GitHub Issue로 등록하는 운영 방식을 기준으로, Issue를 요구사항 Source뿐 아니라 작업 진행 기록의 기준점으로 사용하도록 Agent 계약을 보강했다.

- Manager는 PLAN 확정, 주요 phase 전환, FAIL/BLOCKED, 특이사항, 사용자/maintainer 결정 필요, 재개, 종료 시 Issue에 구조화된 진행 기록을 남긴다.
- 기록 유형은 `PLAN`, `STATUS`, `EXCEPTION`, `DECISION_REQUIRED`, `RESUME`, `FINAL`로 표준화한다.
- Sub-Agent는 직접 Issue 댓글을 남기는 대신 Result Contract의 ISSUE_LOG 필드로 기록 후보와 evidence를 Manager에게 반환한다.
- researcher/ui_ux/qa_docs의 read-only 경계는 유지한다. infra는 Work Packet에서 명시적으로 위임받은 운영 범위의 STATUS/EXCEPTION만 직접 기록할 수 있다.
- 반복 polling/세부 명령은 기록하지 않고 사람이 현재 상태와 다음 조치를 파악하는 데 필요한 의미 있는 변화만 남긴다.
- Secret/PAT/Password/Token/.env/민감 runtime·DB 정보는 Issue/PR 댓글에도 남기지 않는다.

이 변경은 Agent 운영 문서에 한정되므로 application version은 유지하며 정식 제품 release는 N/A다. 실제 GitHub 댓글 작성 권한과 원격 실행 여부는 runtime 권한을 따른다.

## 2026-09-24: GPT-6 Sol/Luna 역할별 재배치 (#131)

새 모델 추가에 따라 역할의 추론 난이도, 변경 위험, 반복 처리량을 기준으로 모델을 재배치했다. Manager/scheduler/infra는 GPT-6 Astra를 유지하고, 구현 및 독립 검토 역할은 GPT-6 Sol, 반복적인 공식 문서 탐색·비교 중심 researcher는 GPT-6 Luna를 사용한다.

| 역할 | 설정 |
| --- | --- |
| Main / Manager | `gpt-6-astra` / high |
| researcher | `gpt-6-luna` / medium / read-only |
| ui_ux | `gpt-6-sol` / high / read-only |
| frontend | `gpt-6-sol` / medium |
| backend | `gpt-6-sol` / high |
| scheduler | `gpt-6-astra` / high |
| excel_vba | `gpt-6-sol` / medium |
| infra | `gpt-6-astra` / high |
| qa_docs | `gpt-6-sol` / high / read-only |

reasoning effort, sandbox 경계, 역할 책임, 동시 실행 한도 6은 유지한다. 이 변경은 Agent 설정/문서에 한정되며 application version 변경과 정식 제품 release는 필요하지 않다. 저장소의 model 문자열은 실행 환경에 대한 요청값이며 실제 모델 접근 가능 여부와 runtime metadata는 새 세션에서 별도로 검증한다.

## 2026-09-22: UI/UX 전담 역할과 Issue Lifecycle (#87)

### 결정과 책임

#74/#75/#76의 편집창·목록·Workspace 요구는 개별 UI 구현을 넘어 정보 구조, action/status 계층과 화면 간 일관성을 다룬다. 기존 frontend와 설계 책임을 분리하기 위해 `ui_ux`를 추가한다. 작은 문구/CSS 수정은 frontend가 UI/UX를 겸임하여 불필요한 Agent 실행을 줄인다.

| 역할 | 현재 요청 설정 | 책임 경계 |
| --- | --- | --- |
| Main / Manager | gpt-6-astra / high 유지 | Issue 분석·자동 배분·단계/파일 소유권·버전/승인·최종 판단 |
| ui_ux | gpt-6-sol / high / read-only | 정보 구조·interaction·반응형·접근성 설계와 구현 증거 비교 |
| frontend | gpt-6-sol / medium | UI/test 구현, 작은 변경의 UI/UX 겸임, browser 증거 |
| infra | gpt-6-astra / high 유지 | branch/PR/CI/merge 및 main/정식 GHCR 게시·digest 검증 |
| qa_docs | gpt-6-sol / high / read-only | 요구사항/코드/테스트/문서/UI·GHCR 증거 독립 검토 |

researcher는 반복 조사·비교 처리량을 위해 gpt-6-luna / medium으로 전환하고, backend/excel_vba는 gpt-6-sol로 전환한다. scheduler는 고난도 일정 도메인 추론을 위해 gpt-6-astra / high를 유지한다. 전문 역할은 총 8개이며 동시 실행 한도는 기존 6이다. 역할 수와 동시 실행 수는 다르다. 별도의 Manager Sub-Agent는 만들지 않는다.

### 실행 규칙의 연결

- [AGENTS.md](../../../AGENTS.md): 모든 역할의 공통 진입점과 Manager의 명시적 위임 지시.
- [ISSUE_LIFECYCLE.md](../../ISSUE_LIFECYCLE.md): 선택표, 위임/반환 계약, 파일 소유권, 단계 gate, REWORK/재개, GHCR 게시와 종료 조건.
- [UI_UX_GUIDELINES.md](../../UI_UX_GUIDELINES.md): #76 UX-01~12 선행 기준과 SVAR demo/API 확인, 상태·접근성·반응형 검증.
- [.codex/agents/ui-ux.toml](https://github.com/planner77/masterGantt/blob/5d840bd99d62ddbc8a74352fcc1362de8cacbf37/.codex/agents/ui-ux.toml): 새 역할의 Source of Truth. frontend/qa_docs 설정에도 협업 계약을 연결한다.

ui_ux와 qa_docs는 읽기 중심으로 결과를 반환한다. 설계 문서 반영은 Manager/지정 작성자, UI/test 수정은 frontend다. GHCR 게시에 새 Agent를 추가하지 않고 기존 infra에 배정한다. 정식 release가 필요한 이슈는 version/tag/Release CI/digest 검증 전 종료하지 않는다. 임시 ci-image는 정식 배포 이미지가 아니다.

### 설정과 실제 실행의 구분

공식 [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) 문서에서 프로젝트 `.codex/agents/*.toml`, name/description/developer_instructions, AGENTS 지침에 따른 위임을 확인했다. name이 역할 ID이며 파일명과 하이픈/밑줄이 달라도 된다. 기존 `.codex/config.toml`의 `max_concurrent_threads_per_session = 6`과 Manager 설정은 변경하지 않는다.

새 세션에서 프로젝트 설정이 로드되고 ui_ux가 선택 가능한지, 실제 model/effort와 read-only 경계, 위임/반환/종료를 확인해야 한다. 설정/정적 검사만으로 model access나 독립 실행을 입증하지 않는다. 읽기 전용 sandbox가 connector 쓰기 권한까지 강제한다고 가정하지 않는다.

최초 `c69f0b7` 변경은 지침/Agent 설정만 포함했다. 이후 사용자가 남은 병합·main 검증·브랜치 정리를 요청하여 Issue #87 한정 cleanup workflow와 전용 회귀 스크립트를 추가했다. 두 파일은 완료 증거를 보존한 뒤 Issue #124에서 퇴역했고, 현재는 [공통 cleanup 도구](../../../scripts/safe_branch_cleanup.py)와 [공통 회귀 검증](../../../scripts/verify-safe-branch-cleanup.py)을 사용한다. 따라서 최종 변경을 workflow/권한 변경이 없는 것으로 설명하지 않는다. 신규 cleanup job은 `contents: write`, `actions: read`, `pull-requests: read`를 사용하고 별도 PR validation은 `contents: read`만 사용한다. 대상은 PR #88의 고정 작업 브랜치 하나이며 실제 main CI/GHCR 성공·merge commit·검증 SHA를 확인한 뒤에만 조건부 삭제한다. 기존 `ci.yml`/`release-image.yml`, 제품 version/source/API/DB, Secrets·보호 설정과 정식 release는 변경하지 않는다. 운영 계약은 [CI_CD.md](../../CI_CD.md) 9절, 검증은 [REMOTE_VALIDATION.md](../../REMOTE_VALIDATION.md)와 [TEST_PLAN.md](../../TEST_PLAN.md), 후속 범위는 [ISSUE_87_COMPLETION.md](../../ISSUE_87_COMPLETION.md)를 따른다.

정적 검사·PR CI·main 임시 GHCR·실제 branch 정리·실제 Agent 실행은 별도 상태로 Issue/PR에 기록한다. Sub-Agent 도구가 없는 세션의 순차 검토를 독립 qa_docs 실행으로 표시하지 않는다. 이 문서 작성은 #76의 실제 Workspace 구현 완료가 아니다.

아래 2026-09-12 절은 기존 결정 이력이다.

## 2026-09-12: GitHub-first validation 적용

코드 변경 검증 정책을 로컬 전체 실행 중심에서 GitHub Actions 중심으로 전환했다. 상세 정책은 `docs/REMOTE_VALIDATION.md`가 Source of Truth다.

### Agent별 적용

| 역할 | 검증 책임 |
| --- | --- |
| Main / Manager | PR head SHA의 GitHub Actions `quality/e2e/docker`가 성공하기 전 코드 변경을 최종 ACCEPT하지 않는다. main artifact 범위는 GHCR exact digest 결과까지 확인한다. |
| frontend | 변경 관련 Local Fast Feedback과 필요한 Playwright test/fixture를 작성하고 PR 원격 검증으로 전달한다. |
| backend | 변경 관련 Unit/Integration Local Fast Feedback과 API/DB/Auth 테스트를 작성하고 PR 원격 검증으로 전달한다. |
| scheduler | Algorithm Unit Test를 작성하고 관련 Local Fast Feedback 후 PR 전체 회귀 검증으로 전달한다. |
| excel_vba | 자동화 가능한 schema/fixture는 GitHub Actions에서 검증하고 실제 Windows Excel/VBA/DRM은 Environment-specific Validation으로 분리한다. |
| infra | PR `quality/e2e/docker`와 main GHCR immutable image/exact digest smoke의 원격 운영 및 실패 분석을 담당한다. |
| qa_docs | Local 결과와 Remote 결과를 분리하고 코드 변경의 공식 전체 회귀 판정은 실제 GitHub Actions 결과를 우선한다. |
| researcher | 읽기 중심 조사 역할이므로 구현 검증 workflow 책임은 추가하지 않는다. |

모든 구현 Agent는 매 변경마다 전체 Vitest/Playwright/Docker smoke를 로컬 완료 조건으로 반복하지 않는다. 변경과 직접 관련된 Local Fast Feedback은 유지하며, 전체 회귀의 공식 증거는 GitHub Actions다. GitHub-hosted runner로 대체할 수 없는 Windows Excel/DRM, 실제 reverse proxy/TLS, backup/restore, 수동 UX는 별도 환경 검증으로 유지한다.

검증 상태는 PASS/FAIL/BLOCKED/NOT TESTED를 구분한다. 로컬 PASS를 원격 PASS로, PR PASS를 main GHCR artifact PASS로 과대 표시하지 않는다.

## 2026-09-12: GitHub / CI / GHCR 담당 역할 확장

기존 `.codex/agents/infra.toml`의 Docker/Compose, GitHub Actions CI, Semantic Version Release Gate, GHCR publish/digest smoke 책임을 확장하여 GitHub 운영 설정과 CI 장애 대응까지 `infra`가 주 담당한다. 별도 GitHub/CI Agent는 추가하지 않는다.

| 항목 | 현재 설정 |
| --- | --- |
| Main / Manager | `gpt-6-astra` / high |
| researcher | `gpt-5.6-terra` / medium / read-only |
| frontend | `gpt-5.6-terra` / medium |
| backend | `gpt-5.6-sol` / high |
| scheduler | `gpt-6-astra` / high |
| excel_vba | `gpt-5.6-sol` / medium |
| infra | `gpt-6-astra` / high |
| qa_docs | `gpt-5.6-sol` / high / read-only |

모델/effort는 설정 요청값이며 실제 실행 모델과 지원 여부는 실행 환경에서 별도 확인한다. `.codex/config.toml`의 Manager 설정과 동시 실행 한도는 변경하지 않는다.

### 검증 범위

- `.codex/agents/*.toml`은 각 역할의 Source of Truth이며 `AGENTS.md`는 공통 작업/검증 원칙을 제공한다.
- 역할 지시문은 `docs/REMOTE_VALIDATION.md`를 직접 참조하도록 갱신했다.
- 실제 Codex custom agent 자동 탐색, model access, sandbox enforcement는 repository 정적 설정만으로 입증하지 않는다.
- GitHub 관리자 설정, Secrets, GHCR visibility/접근 권한, release 발행/운영 배포는 별도 권한/승인 대상이다.
- 변경된 지시문 자체의 공식 회귀 상태는 해당 PR의 실제 GitHub Actions run으로 판정한다.

### 실행 시 확인

새 세션/설정 reload 후 Manager는 구현 Agent에게 작업을 배정할 때 Local Fast Feedback과 Remote Required Validation을 분리해 보고하도록 한다. `infra`는 GitHub run/job/step/head SHA와 GHCR digest를 근거로 보고하고 `qa_docs`는 독립 판정한다. 지원되지 않는 모델은 조용히 대체하지 않고 Manager에게 보고한다.

관련 문서: `AGENTS.md`, `docs/REMOTE_VALIDATION.md`, `docs/GITHUB_OPERATIONS.md`, `docs/CI_CD.md`, `docs/TEST_PLAN.md`.

## 2026-09-22: Issue Lifecycle v2와 Agent Prompt 표준 (#109)

#87에서 만든 자동 역할 선택/단계 gate를 모든 Agent의 공통 실행 계약으로 확장했다.

- `docs/AGENT_PROMPTS.md`를 추가하여 Manager Work Packet, 공통 Result Contract, Domain 구현, Research/UI 설계, 독립 QA, Infra, REWORK/Resume prompt를 표준화한다.
- `AGENTS.md`와 `docs/ISSUE_LIFECYCLE.md`는 lifecycle phase, version/release 판단, 파일 소유권, stale PASS 처리, handoff를 공통 규칙으로 정의한다.
- 모든 `.codex/agents/*.toml`은 두 문서를 작업 전 읽고 자신의 역할 경계 안에서 packet을 수행하도록 연결한다.
- frontend/backend/scheduler/excel_vba는 application/domain 구현 및 Local Fast Feedback을 담당한다. `infra`는 workflow/Docker/Compose/GHCR·배포 설정 등 infrastructure-only Issue에서 **구현 Agent**이자 branch/PR/CI/merge/main GHCR/cleanup 운영 담당이다. 따라서 구현 역할 요약에서 infra를 제외하지 않는다. researcher/ui_ux/qa_docs는 read-only다.
- application version은 실행 코드/API/DB/배포 계약을 바꾸지 않는 Agent 지침 변경이므로 `0.23.0`을 유지한다. 정식 release는 N/A이며 main workflow가 수행하는 임시 GHCR 검증은 별도 실제 결과로 확인한다.

정적 TOML/문서 유효성은 실제 Sub-Agent 실행 또는 GitHub Actions PASS를 대체하지 않는다. 새 세션에서는 Work Packet이 실제 Agent에게 전달되고 Result Contract가 반환되는지 별도 실행 증거로 확인한다.

### DOCUMENTATION_SYNC 독립 Gate

Issue 조치와 Local Fast Feedback 뒤, QA 진입 전에 `DOCUMENTATION_SYNC`를 독립 Phase로 둔다.

- PLAN 단계의 Work Packet에 `required_docs`와 `documentation_owner`를 **반드시 명시**한다. 암묵적 소유자로 진행하지 않는다.
- 구현 결과에 직접 대응하는 문서는 지정 구현 Agent(frontend/backend/scheduler/excel_vba 또는 infrastructure-only Issue의 infra)를 기본 후보로 한다. researcher/ui_ux/qa_docs처럼 read-only Agent의 결과를 문서화해야 하는 경우에는 Manager 또는 Manager가 지정한 Write Agent를 `documentation_owner`로 지정한다. 공용 문서는 Manager가 단일 작성자를 지정한다.
- 영향 문서를 실제 갱신하거나 항목별 `N/A` 근거를 남겨야 Gate PASS가 가능하다.
- `qa_docs`는 문서를 직접 작성하지 않고 DOCUMENTATION_SYNC의 완결성과 코드/계약/문서 일치 여부를 독립 검토한다.
- 구현 또는 계약이 다시 바뀌면 이전 DOCUMENTATION_SYNC PASS는 stale이며 QA 전 재수행한다.
- 문서 영향이 없는 변경도 Gate를 생략하지 않고 영향 분석 결과와 N/A 근거를 남긴다.
