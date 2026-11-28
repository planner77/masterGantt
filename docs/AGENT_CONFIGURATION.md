# Agent 역할·모델 설정

## 실행 결정

[#924](https://github.com/planner77/masterGantt/issues/924)의 `workflow_mode`(LOCAL_ONLY 기본 / CHATGPT_HANDOFF 선택)는 환경 간 전달 방식이다. `execution_mode`(SINGLE/MULTI) 및 실제 모델·effort와 독립이며, 인계만으로 하위 Agent를 spawn하지 않는다. [인계 기준](HANDOFF_WORKFLOW.md).

모든 작업은 Manager 단독 `SINGLE`로 시작한다. 조회·전달·테스트 실행·로그 집계는 Manager나 결정적 도구가 수행한다. 위임은 분리할 수 있는 업무, 실제 전문성 또는 독립 QA가 필요한 경우에 최소 역할로 수행한다. 독립 QA는 작업 위험과 검토 가치에 따라 판단한다.

| 실행 모드 | 적용 조건 | 예 |
| --- | --- | --- |
| `SINGLE` + medium | 기본. Manager가 한 범위를 맡을 수 있을 때 | 문구 수정, 준비된 재현 검증 |
| `SINGLE` + high | 결합도가 높고 한 영역에 깊은 판단이 필요할 때 | 한 스케줄링 알고리즘의 계획 또는 회귀 분석 |
| `MULTI` + medium | 분리된 업무가 병행 가능하고 위임 비용보다 가치가 클 때 | UI 구현과 영향 API 계약의 읽기 전용 조사 |
| `MULTI` + high | 공유 경계의 복합 위험과 독립 검토가 모두 필요할 때 | DB 마이그레이션 구현과 복원 근거의 독립 검토 |

[Work Packet](AGENT_PROMPTS.md)에 실행 모드·위임/승격 사유·실제 모델/effort·범위·쓰기 소유권·의존성·근거·종료 조건을 남긴다. 같은 파일은 한 writer가 맡는다. 하위 Agent는 독립 범위에서 수행하고 완료 근거를 반환한 뒤 종료한다. 동시와 누적 spawn 수를 별도로 기록한다. 중첩이 필요하면 Manager가 기대 효과와 종료 조건을 먼저 명시한다.

## 역할별 설정

설정 원본은 `.codex/config.toml`, 쓰기 역할의 `.codex/agents/`, 읽기 전용 역할의 `.codex/read-only-roles/`다. 아래 모델을 사용할 수 없는 환경에서는 명시적으로 차단하거나 확인된 모델을 새 근거와 함께 선택한다. 조용한 fallback을 하지 않는다. 모델·effort 판단은 요청 설정과 실제 런타임 메타데이터를 대조한 결과를 남긴다.

| 역할 | 기본 모델 / effort | 작업별 조정 |
| --- | --- | --- |
| Main/Manager | gpt-6.2-sol / medium | 결합도·위험 근거가 있으면 high |
| researcher | gpt-6-luna / medium | 복잡한 공식 근거 조사에는 Sol. 읽기 전용 |
| ui_ux | gpt-6.1-terra / medium | 공통 Gantt의 복합 상태·브라우저 경합에는 Sol/high. 읽기 전용 |
| frontend | gpt-6.2-sol / medium | 격리된 시각 작업에는 Terra/medium. 공통 상태·무결성에는 Sol/high |
| backend | gpt-6.2-sol / medium | DB·인증·공유 계약은 high |
| scheduler | gpt-6.2-sol / high | 고난도 일정 알고리즘은 Astra/high 후보 |
| excel_vba | gpt-6-luna / medium | 복잡한 승인 범위의 변환은 Sol |
| infra | gpt-6.2-sol / medium | 보안·복원·난해한 실행 오류는 high |
| qa_docs | gpt-6.2-sol / medium | HIGH 독립 검토는 high. 읽기 전용 |
| 조건부 승격 | gpt-6.2-astra / high | Sol/high의 한계나 고난도 근거를 기록한다. xhigh/max는 실제 가용성을 확인해 한시적으로 선택한다. |

Codex CLI 0.171.0은 `[features.multi_agent_v2]`의 동시 한도에 root를 포함한다. 설정값 4로 하위 Agent 최대 3개를 허용한다. 한도 변경은 실측과 Owner 검토를 거친다. V2의 모델 override를 명시적으로 사용하고, 퇴역한 `multi_agent` 플래그를 추가하지 않는다. 프로젝트 설정 반영은 새 세션에서 확인한다.

### 읽기 전용 위임

Codex CLI 0.171.0은 네이티브 V2 하위 Agent에 부모의 sandbox를 상속시킨다. `sandbox_mode`가 있는 역할 파일을 읽어도 경계를 낮추지 않는다. 읽기 전용 역할 세 개는 쓰기 가능한 부모의 네이티브 역할 목록 밖에 두고, 독립 read-only 세션으로 실행한다. [실제 권한 실측](ISSUE_922_FAILURE_ANALYSIS.md#f922-007--v2-읽기-전용-역할의-부모-권한-상속) · [0.171.0 역할 설정 적용 코드](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/agent/role.rs).

```bash
python3 scripts/codex-readonly-role.py qa_docs '고정 source의 요구·실제 검증 근거를 읽고 차단 사유와 근거를 반환한다.' --effort high
```

Python 3.11 이상에서 실행한다. 실행기는 역할의 같은 모델과 업무 지침을 사용하고, read-only sandbox, 승인 요청 차단, 앱·플러그인·hook 제한 및 단독 실행을 CLI에 적용한다. 보고용 JSONL은 접근 제한된 ignored 디렉터리에 보존한다. Manager는 네이티브 하위 Agent와 별도로 실행한 읽기 전용 역할을 함께 최대 3개로 관리하고, 별도 세션의 모델·effort·source·종료 조건을 Work Packet에 기록한다.

로컬 검사·정확 source·원장·Owner 승인 경계는 [Issue Lifecycle](ISSUE_LIFECYCLE.md)과 [로컬 QA](QA_REVIEW_POLICY.md)를 따른다. 과거 비용·구성은 [보존 기록](history/owner-ci-retired-20261110/AGENT_CONFIGURATION.md)에 있다. [0.171.0 설정 스키마](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/config.schema.json).
