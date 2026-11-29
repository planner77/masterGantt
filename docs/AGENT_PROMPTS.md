# Issue Work Packet과 Agent 반환 계약

현행 흐름은 [Issue Lifecycle](ISSUE_LIFECYCLE.md), 테스트는 [TEST_PLAN](TEST_PLAN.md), 실행기는 [LOCAL_PREPR](LOCAL_PREPR.md)이 원본이다. 모든 위험도에서 PR·원격 CI·Trusted QA·자동 Finalizer를 사용하지 않는다. [과거 서식](history/owner-ci-retired-20261110/AGENT_PROMPTS.md)은 이력 조회용이다.

## 1. Manager Work Packet

실제 Issue·현재 main·기존 코드/테스트·관련 [Regression Index](REGRESSION_INDEX.md)/실패 원장을 먼저 읽고 아래를 작성한다. 빈 값이나 미확인은 UNKNOWN/NOT TESTED/BLOCKED로 구분한다.

```text
ISSUE
- repository / primary_issue / related_issues / issue_url / title
- lifecycle_phase / requested_endpoint
REQUIREMENT
- goal / acceptance_criteria / scope / non_scope / dependencies
- risk_level: LOW | MEDIUM | HIGH
- risk_reason / risk_triggers / affected_paths
BASELINE
- main_sha / base_sha / working_branch / source_head_sha / source_fingerprint
- changed_files / fixture_digest / lock_digest / environment_versions
VERSION_RELEASE
- current_version / version_decision / version_reason
- publish_required / publish_authorized / authorization_evidence
- exact_source / unique_tag_scope / semver_or_rolling_authorization
- deploy_requested / deploy_authorized / backup_id / compatible_rollback_digest
OWNERSHIP
- manager / implementation_agent / collaborators / reviewer
- writable_files / read_only_files / shared_interfaces / blocked_files
EXECUTION
- workflow_mode: LOCAL_ONLY | CHATGPT_HANDOFF (default LOCAL_ONLY; see HANDOFF_WORKFLOW)
- workflow_reason / handoff_authorization (CHATGPT_HANDOFF only)
- execution_mode: SINGLE | MULTI
- delegation_reason / escalation_reason / spawn_count / maximum_live_children
- per assignment: role / requested_model_effort / actual_model_effort / task_scope
- write_paths / read_only_paths / dependencies / expected_evidence / stop_condition
REUSE_REVIEW
- REUSE_DECISION: REUSE_AS_IS | EXTEND | NEW_APPROVED | N_A_APPROVED
- REUSE_CANDIDATES / REUSE_CONDITIONS / REUSE_OWNER_EVIDENCE
TEST_LIFECYCLE_REVIEW
- changed_contract / existing_search_paths_cases_fixtures / lifecycle_decision
- direct_adjacent_negative_consumers / ac_test_coverage
- selected / excluded_with_reasons / unknown / missing / residual_risks
UI_POLICY
- UI_POLICY_APPLICABILITY: UI | N_A + reason
- ID_DISPLAY_AUDIT: screen / field / default_visible / on_demand_access / approval
- DENSITY_PROFILE: host / input / viewport / expected / actual / exception
- UI_POLICY_RESULT: PASS | FAIL | BLOCKED | NOT TESTED | N_A(reason)
- ac_clause_test_evidence / reviewed_by / untested_combinations
VALIDATION
- required_local_commands / expected_environment / source_stability
- reports / actual_exit_counts / artifacts / admission
- qa_method: OWNER_MANAGED_LOCAL | AGENT_LOCAL
- qa_required / independent_reviewer_identity / independent_qa
- manager_decision / owner_decision
- required_docs / documentation_owner / docs_updated_or_n_a
- environment_specific_validation / live_transition_evidence_911
- failure_ledger / regression_index_links / evidence_required
ISSUE_LOG
- issue_comment_writer: manager | infra | NONE
- issue_comment_allowed_types
- issue_log_type / issue_log_summary / decision_required / evidence
HANDOFF
- predecessor_result / expected_output / next_owner / stop_conditions
- optional CHATGPT_HANDOFF: status / handoff_branch / handoff_base_sha / handoff_commit_sha / tree_sha / changed_paths
- optional CHATGPT_HANDOFF: writer / recipient / reuse_and_test_refs / executed_and_untested / failure_ledger_refs / live_ref_safety_evidence / accept_or_rework_reason
- LOCAL_ONLY: cross-environment handoff fields N/A; no extra packet or branch
```

`release_required/release_authorized`를 기존 서식 호환으로 사용하면 고유 SHA 게시·정식 SemVer·rolling tag 범위를 명시한다. 일반 “전체 Lifecycle” 요청만으로 정식 버전/운영 배포 승인을 만들지 않는다. 동일 범위의 명확한 게시 승인은 반복 질문하지 않는다.

환경 간 작업 전달은 [HANDOFF_WORKFLOW](HANDOFF_WORKFLOW.md), Agent 수/추론 강도 판단은 [Agent 구성](AGENT_CONFIGURATION.md)을 따른다. 하나의 Work Packet에 역할별 범위를 연결한다. 읽기 전용 역할은 [전용 실행 경로](AGENT_CONFIGURATION.md#읽기-전용-위임)로 분리한다. 다음 단계에는 바뀐 요구, 근거 경로, 권한과 종료 조건만 전달하고 독립 QA가 필요한 원본·diff·로그에 접근할 수 있게 한다.

## 2. Agent Result Contract

```text
ISSUE RESULT
- issue / phase / agent / actual_runtime_identity / requested_model_effort / actual_model_effort
- workflow_mode / handoff_status (if applicable)
- execution_mode / spawn_count / evidence_links / stop_condition_result
- status: PASS | FAIL | BLOCKED | NOT TESTED
- baseline_sha_checked / source_head / source_fingerprint / environment
- risk_level_checked / qa_method / reviewer_identity / independent_qa
- manager_decision / owner_decision
UI_POLICY
- UI_POLICY_APPLICABILITY / ID_DISPLAY_AUDIT / DENSITY_PROFILE / UI_POLICY_RESULT
- ac_clause_test_evidence / exceptions_approved / untested_combinations
WORK
- findings / changes / files_changed / commit_or_head
- tests_executed / actual_commands_exit_counts / selected_excluded
- source_fixture_environment_stable / admission
- documentation_impact / required_docs / docs_updated / docs_n_a_reasons
EVIDENCE
- local_reports / artifacts / ledger_failure_ids / source_digest_backup_links
- push_status / ghcr_status / deployment_status / unverified_items
RISK
- regressions / security_permission_risk / residual_risk
ISSUE_LOG
- type / summary / decision_required / evidence
- posted_by / comment_url_or_id (위임돼 실제 게시했을 때만)
HANDOFF
- next_phase / next_owner / rework_required / rework_reason
- optional handoff_branch / exact_commit_sha / received_sha / acceptance / current_writer / unverified_items
```

## 3. 역할별 경계

Manager는 계획·위험·소유권·버전/게시/배포 승인 범위·단계 전환·문서·Owner FINAL을 책임진다. CHATGPT_HANDOFF 수신 완료 후 로컬 Manager가 같은 Work Packet과 단일 writer 책임을 승계한다. 인계 ref 보관은 main/GHCR/종료 승인이 아니다. 별도 Manager Sub-Agent를 만들지 않는다. 실제 도구와 모델 가용성을 확인하고 실행하지 않은 독립 검토를 주장하지 않는다.

frontend/backend/scheduler/excel_vba 및 infrastructure-only 구현 infra는 지정 파일과 관련 테스트·문서를 수행한다. 다른 Agent 변경을 되돌리거나 scope/interface/version/Push/GHCR/종료를 독자 결정하지 않는다. researcher/ui_ux/qa_docs는 read-only이며 구현/문서 쓰기를 하지 않는다. qa_docs는 구현자 보고를 그대로 승인하지 않고 정확 source·AC·diff·문서·실제 로컬 결과를 비교한다.

infra는 승인된 local build/main fast-forward Push/GHCR digest smoke·복구 증거만 수행한다. #911 live 설정·동일 source admission·Owner 승인 범위 전에는 main Push/Publish하지 않는다. 인계 전용 ref의 미검증 후보 보관은 [HANDOFF_WORKFLOW](HANDOFF_WORKFLOW.md)의 별도 안전 계약과 명시 위임 범위에서만 수행한다. 자동 workflow·Finalizer를 시작하거나 gate를 우회하지 않는다. Issue 댓글은 명시 위임된 STATUS/EXCEPTION만 쓴다.

재작업은 기존 Issue/branch를 사용하고 최초 FAIL과 새 source를 연결한다. source/fixture/환경 변화 뒤 관련 테스트·admission·문서/QA를 재검증한다. 필수 미통과 상태는 BLOCKED이며 미게시/미배포와 구분한다.

역할 지침의 일반 `Push/Publish/Close 차단`은 최종 main·게시·종료 gate다. 선택적 미검증 handoff ref 보관에만 HANDOFF_WORKFLOW의 좁은 예외를 적용하며 역할 지침을 제품 검증 면제로 해석하지 않는다.


## UI 정책 책임 (#927)

모든 Issue의 Manager는 UI 해당성/UI_POLICY_RESULT와 [admission 선언](LOCAL_PREPR.md#ui-정책-admission-927)을 확정한다. frontend는 실제 화면/필드 ID 감사·host별 density·computed/geometry/keyboard/touch 및 AC→UX→실제test/evidence를 작성한다. 실제 위임한 ui_ux는 설계와 구현을 read-only 비교하고 qa_docs는 정확 source/diff/실행근거·예외누락을 독립 검토한다. 기본 SINGLE 및 OWNER_MANAGED_LOCAL을 유지하며 위임 미실행을 독립PASS로 쓰지 않는다. 결과누락/미승인예외/필수FAIL·BLOCKED·NOT TESTED는 main/게시/종료를 차단한다.
