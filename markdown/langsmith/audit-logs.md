<!-- 원문: https://docs.langchain.com/langsmith/audit-logs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 감사 로그

보안, 규정 준수, 운영 가시성을 위해 LangSmith 조직 전체의 관리 작업을 추적하고 검토합니다.

!!! note

    감사 로그는 [**Enterprise** 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다. Enterprise로 업그레이드하는 데 관심이 있다면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

LangSmith 감사 로그는 조직 안에서 수행된 관리 및 구성 작업을 변조하기 어려운 기록으로 제공합니다. 다음과 같은 질문에 답하는 데 도움이 됩니다.

- API 키, 데이터셋, 배포를 **누가** 삭제했습니까?
- 새 구성원이 초대되거나, 역할이 수정되거나, 예제가 업데이트된 것은 **언제**입니까?
- 청구, SSO, 데이터 보존 구성 중 **무엇**이 변경되었습니까?
- **어떤** 데이터셋, 에이전트, 에이전트 환경, 프롬프트 웹훅이 수정되었습니까?

감사 로그는 보안 검토, 규정 준수 요구 사항, 전반적인 운영 가시성에 유용합니다.

## 사전 요구 사항

- 조직이 [**Enterprise** 플랜](https://docs.langchain.com/langsmith/pricing-plans)을 사용해야 합니다.
- 감사 로그를 보려면 `organization:audit-logs:read` 권한이 있어야 합니다. [Organization Admin](rbac.md#organization-admin)과 Organization Operator 역할에 이 권한이 포함됩니다.

## 기록되는 내용

감사 로그는 조직 설정, 구성원, 자격 증명, 워크스페이스, 기타 리소스의 변경 사항을 기록합니다. 각 이벤트에는 타임스탬프, 행위자, 작업 이름, 영향을 받은 리소스, 성공 여부가 포함됩니다. 작업 이름의 전체 목록은 [추적 대상 작업 레퍼런스](#tracked-operations-reference)를 참고하세요.

### SSO 프로비저닝 이벤트

LangSmith Cloud와 셀프 호스팅 Helm 차트 버전 0.19.0-rc.37 이상에서는 `provision_sso_user`로 필터링하여 [적시(just-in-time) 프로비저닝](jit-invite-sso.md#jit-provisioning)이 SSO 로그인 중에 조직 또는 워크스페이스 멤버십을 만든 시점을 확인할 수 있습니다. LangSmith는 새 멤버십에 대해 조직 범위 이벤트를 하나 기록하고, 프로비저닝된 사용자를 행위자로 식별합니다. 멤버십을 만들지 않는 로그인은 이 이벤트를 생성하지 않습니다.

API 응답에서 `unmapped.original_audit_log.enrichments.sso_provisioning`은 로그인 방법(`saml`, `oidc` 또는 `self_hosted_oidc`)을 식별하며, 해당하는 경우 만들어진 멤버십의 역할 ID와 워크스페이스 ID를 포함합니다. 워크스페이스 필터 없이 조직 범위에서 쿼리하세요. 프로비저닝이 사용자를 워크스페이스에 추가하더라도 이 이벤트에는 `workspace_id`가 없습니다.

## UI에서 감사 로그 보기

`organization:audit-logs:read` 권한이 있는 사용자는 **Organization Settings > Audit logs**에서 감사 로그를 살펴볼 수 있습니다.

표에는 각 이벤트의 시간, 행위자, 워크스페이스, 작업, 상태, 영향을 받은 리소스가 표시됩니다. 행을 클릭하면 전체 원시 이벤트를 JSON으로 볼 수 있습니다. 표 위의 필터를 사용해 결과를 좁히세요.

감사 로그는 [API](#query-audit-logs-via-api)로도 사용할 수 있습니다.

## 보존

감사 로그는 최대 **400일** 동안 보존됩니다. 400일이 지난 이벤트는 자동으로 제거될 수 있습니다.

## 셀프 호스팅 배포에서 감사 로그 활성화하기

감사 로그는 Helm 차트 **0.12.33** 이상을 실행하는 [셀프 호스팅](self-hosted.md) LangSmith 인스턴스에서 사용할 수 있습니다. 기록되는 개별 작업의 범위는 시간이 지나면서 확대되었습니다. 각 작업이 도입된 차트 버전은 [셀프 호스팅 버전별 지원 여부](#self-hosted-version-availability)를 참고하세요.

업그레이드한 후 다음 방법 중 하나를 사용해 감사 로그를 활성화하세요.

- **특정 조직에서 활성화하기:** LangSmith PostgreSQL 데이터베이스에서 다음을 실행합니다. `<organization_id>`는 UI의 조직 설정 페이지에서 복사한 ID로 바꾸세요.

    ```sql
    UPDATE organizations SET config = config || '{"can_use_audit_logs": true}' WHERE id = '<organization_id>' AND NOT is_personal;
    ```

- **모든 조직에서 활성화하기:** `values.yaml`의 `commonEnv`에 다음 환경 변수를 추가합니다.

    ```yaml
    DEFAULT_ORG_FEATURE_CAN_USE_AUDIT_LOGS: "true"
    ```

    !!! note

        이 환경 변수는 개인 조직에는 영향을 주지 않습니다.

셀프 호스팅 릴리스에 대한 자세한 내용은 [셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)를 참고하세요.

## API로 감사 로그 쿼리하기

감사 로그 이벤트를 가져오려면 `GET /api/v1/audit-logs` 엔드포인트([API 레퍼런스](https://docs.langchain.com/langsmith/smith-api/audit-logs/get-audit-logs))를 사용하세요. 결과는 [OCSF API Activity](https://schema.ocsf.io/1.7.0/classes/api_activity) 스키마를 따릅니다.

### 요청 예시

```bash
curl -G \
  'https://api.smith.langchain.com/api/v1/audit-logs' \
  -H 'accept: application/json' \
  -H 'X-API-Key: lsv2_sk_...' \
  -H 'X-Organization-Id: abc123...' \
  -d 'limit=2' \
  --data-urlencode 'start_time=2026-01-01T18:35:16.232Z' \
  --data-urlencode 'end_time=2026-01-13T18:35:16.232Z' \
  --data-urlencode 'operations=create_api_key' \
  --data-urlencode 'operations=delete_api_key'
```

## 응답 형식

감사 로그 이벤트는 [OCSF v1.7.0 API Activity (Class UID 6003)](https://schema.ocsf.io/1.7.0/classes/api_activity) 형식으로 반환됩니다. 주요 필드는 다음과 같습니다.

| 필드 | 설명 |
|-----------|-------------|
| `actor.user.uid` | 작업을 수행한 사용자의 UUID. |
| `actor.user.credential_uid` | 요청을 인증하는 데 사용된 API 키, PAT 또는 서비스 키의 UUID. 사용자가 세션으로 인증한 경우(예: UI)에는 `null`입니다. |
| `api.operation` | LangSmith 작업 이름(예: `create_api_key`, `delete_workspace`). 모든 값은 [추적 대상 작업 레퍼런스](#tracked-operations-reference)를 참고하세요. |
| `status` | `Success`, `Failure` 또는 `Unknown`. |
| `resources` | 작업의 영향을 받은 리소스의 UUID 목록(예: 업데이트된 역할, 만들어진 워크스페이스). |
| `metadata.uid` | 이 감사 로그 이벤트의 고유 식별자. |
| `unmapped.original_audit_log` | `organization_id`와 `workspace_id`를 포함한 LangSmith 고유 형식의 전체 감사 로그 레코드. |
| `unmapped.original_audit_log.enrichments.resource_owner_ls_user_id` | 작업 대상 리소스를 소유한 구성원의 UUID. 개인 액세스 토큰 비활성화나 삭제처럼 이 값을 기록하는 작업에만 있습니다. 값이 `actor.user.uid`와 다르면 관리자가 다른 구성원의 리소스에 작업을 수행했다는 뜻입니다. |

## 외부 시스템으로 전달하기

감사 로그 이벤트를 외부 SIEM이나 로깅 플랫폼으로 전달하려면 새로운 시간 창의 이벤트를 매번 가져오는 예약 함수를 실행하세요. 이벤트가 요청 후 약 1분 뒤에 나타날 수 있으므로 각 시간 창은 현재 시각보다 2분 전에 끝내세요. 전체 접근 방식과 Splunk를 사용한 실제 예시는 [감사 로그를 SIEM으로 전달하기](audit-logs-siem.md)를 참고하세요.

## 추적 대상 작업 레퍼런스

현재 지원되는 `api.operation` 값의 목록은 [감사 로그 가져오기 API 레퍼런스](https://docs.langchain.com/langsmith/smith-api/audit-logs/get-audit-logs)의 `operations` 매개변수를 참고하세요.

## 셀프 호스팅 버전별 지원 여부

다음 목록은 각 작업이 도입된 [셀프 호스팅](self-hosted.md) Helm 차트 버전을 보여 줍니다. 작업은 이후의 모든 버전에서 사용할 수 있습니다. 이 절은 [셀프 호스팅](self-hosted.md) 배포에만 적용됩니다. LangSmith [Cloud](cloud.md)에서는 나열된 모든 작업을 사용할 수 있습니다. `provision_sso_user`의 시험판 지원 범위는 [SSO 프로비저닝 이벤트](#sso-provisioning-events)를 참고하세요.

!!! note

    `0.15.0-rc.*` 릴리스 후보에서 도입된 작업은 `0.15.0` 안정 릴리스 이상에서 사용할 수 있습니다. 채널에 대한 자세한 내용은 [릴리스 정책](release-versions.md)을 참고하세요.

??? note "0.12.33"

    `add_member_to_workspace`, `add_members_to_workspace_batch`, `cancel_bulk_export`, `create_api_key`, `create_bulk_export`, `create_bulk_export_destination`, `create_personal_access_token`, `create_service_key`, `create_tag_key`, `create_tag_value`, `create_tagging`, `create_workspace`, `delete_api_key`, `delete_personal_access_token`, `delete_service_key`, `delete_tag_key`, `delete_tag_value`, `delete_tagging`, `delete_usage_limit`, `delete_workspace`, `delete_workspace_member`, `delete_workspace_pending_member`, `set_tenant_handle`, `unshare_entities`, `update_organization_info`, `update_tag_key`, `update_tag_value`, `update_ttl_settings`, `update_usage_limit`, `update_workspace`, `update_workspace_member`, `update_workspace_secrets`

??? note "0.12.34"

    `add_basic_auth_users_to_org`, `clone_chart_section`, `confirm_payment_checkout_session`, `create_chart`, `create_chart_section`, `create_deployment`, `create_model_price_map`, `create_org_chart`, `create_org_chart_section`, `create_payment_account_link`, `create_payment_checkout_session`, `create_payment_setup_intent`, `create_role`, `create_sso_settings`, `delete_chart`, `delete_chart_section`, `delete_deployment`, `delete_model_price_map`, `delete_org_chart`, `delete_org_chart_section`, `delete_org_member`, `delete_org_pending_member`, `delete_role`, `delete_sso_settings`, `invite_user_to_org`, `invite_users_to_org_batch`, `update_basic_auth_user`, `update_business_info`, `update_chart`, `update_chart_section`, `update_default_sso_provision_organization`, `update_deployment`, `update_login_methods`, `update_model_price_map`, `update_org_chart`, `update_org_chart_section`, `update_org_member`, `update_payment_method`, `update_payment_plan`, `update_role`, `update_sso_settings`

??? note "0.13.3"

    `update_bulk_export_destination`

??? note "0.13.32"

    `clone_dataset`, `create_comparative_experiment`, `create_csv_dataset`, `create_dataset`, `create_example`, `create_examples`, `create_experiment_via_upload`, `create_playground_experiment`, `create_prompt_webhook`, `delete_comparative_experiment`, `delete_dataset`, `delete_datasets`, `delete_example`, `delete_examples`, `delete_prompt_webhook`, `delete_tracer_session`, `delete_tracer_sessions`, `read_bulk_export_destination`, `share_dataset`, `test_prompt_webhook`, `unshare_dataset`, `update_dataset`, `update_dataset_splits`, `update_dataset_version`, `update_example`, `update_examples`, `update_prompt_webhook`, `update_tracer_session`

??? note "0.13.37"

    `attach_access_policies`, `create_access_policy`, `create_scim_group`, `create_scim_token`, `create_scim_user`, `delete_access_policy`, `delete_scim_group`, `delete_scim_token`, `delete_scim_user`, `list_access_policies`, `read_access_policy`, `read_role_access_policies`, `update_scim_group`, `update_scim_token`, `update_scim_user`

??? note "0.15.0-rc.1"

    `add_annotation_queue_reviewer`, `add_runs_to_annotation_queue`, `batch_query_trace_messages`, `bulk_delete_evaluators`, `claim_pending_organization_invite`, `claim_pending_workspace_invite`, `confirm_sso_user_email`, `count_examples`, `create_alert_rule`, `create_annotation_queue`, `create_annotation_queue_run_status`, `create_commit`, `create_directory_commit`, `create_evaluator`, `create_experiment_view_override`, `create_feedback_config`, `create_feedback_formula`, `create_filter_view`, `create_fleet_usage_limit`, `create_fleet_webhook`, `create_forge_configuration`, `create_gateway_policy`, `create_hub_environment`, `create_insights_job`, `create_insights_job_config`, `create_mcp_server`, `create_mcp_vendor_settings`, `create_onboarding_state`, `create_organization`, `create_playground_settings`, `create_prompt_canvas_quick_action`, `create_sandbox_proxy_profile`, `create_service_account`, `create_tenant`, `create_tool`, `delete_alert_rule`, `delete_annotation_queue`, `delete_annotation_queue_run`, `delete_annotation_queue_runs`, `delete_annotation_queues`, `delete_directory`, `delete_evaluator`, `delete_experiment_view_override`, `delete_feature_default_model`, `delete_feature_disabled_model`, `delete_feedback_config`, `delete_feedback_formula`, `delete_filter_view`, `delete_fleet_usage_limit`, `delete_fleet_webhook`, `delete_forge_configuration`, `delete_gateway_policy`, `delete_hub_environment`, `delete_insights_job`, `delete_insights_job_config`, `delete_mcp_server`, `delete_mcp_vendor_settings`, `delete_pending_organization_invite`, `delete_pending_workspace_invite`, `delete_playground_settings`, `delete_prompt_canvas_quick_action`, `delete_runs`, `delete_sandbox_proxy_profile`, `delete_service_account`, `delete_tool`, `diff_dataset_versions`, `download_dataset`, `evaluate_experiment`, `execute_custom_code`, `export_annotation_queue`, `export_granular_usage_csv`, `export_usage_backfill_csv`, `generate_dataset`, `generate_insights_job_config`, `generate_runs_query`, `generate_shared_dataset_query`, `get_annotation_queue`, `get_annotation_queue_archived_size`, `get_annotation_queue_run`, `get_annotation_queue_runs`, `get_annotation_queue_size`, `get_annotation_queue_total_size`, `get_annotation_queues_for_run`, `get_audit_logs`, `get_bulk_export`, `get_bulk_export_run`, `get_bulk_export_runs`, `get_bulk_export_runs_filtered`, `get_company_info`, `get_dataset_comparison_view`, `get_dataset_version`, `get_dataset_versions`, `get_example`, `get_experiment_view_override`, `get_experiment_view_overrides`, `get_feedback_formula`, `get_filter_view`, `get_granular_usage`, `get_insights_job`, `get_insights_job_runs`, `get_login_methods`, `get_mcp_tools`, `get_onboarding_state`, `get_org_dashboard`, `get_org_usage`, `get_org_usage_limits`, `get_organization_billing_info`, `get_organization_info`, `get_pairwise_queue`, `get_run_cluster`, `get_shared_examples_count`, `get_shared_tokens`, `get_sso_settings`, `get_sso_settings_current`, `get_tag_key`, `get_tag_value`, `get_usage_limits`, `get_workspace_stats`, `get_workspace_usage_limits_info`, `invalidate_mcp_tools_cache`, `list_annotation_queues`, `list_bulk_export_destinations`, `list_bulk_exports`, `list_chart_sections`, `list_examples`, `list_feedback_configs`, `list_feedback_formulas`, `list_filter_views`, `list_insights_job_configs`, `list_insights_jobs`, `list_org_members`, `list_org_personal_access_tokens`, `list_org_service_keys`, `list_organization_roles`, `list_organizations`, `list_pairwise_entries`, `list_pairwise_queues`, `list_pending_organization_invites`, `list_pending_workspace_invites`, `list_permissions`, `list_service_accounts`, `list_tag_keys`, `list_tag_values`, `list_taggings`, `list_tags`, `list_tags_for_resource`, `list_workspace_members`, `list_workspaces`, `login`, `mcp_proxy`, `mcp_proxy_get`, `populate_annotation_queue`, `query_run`, `query_runs`, `query_thread_traces`, `query_threads`, `query_trace`, `query_trace_messages`, `read_chart`, `read_chart_preview`, `read_chart_section`, `read_charts`, `read_dataset_delta`, `read_dataset_share_state`, `read_example`, `read_examples`, `read_feedback`, `read_feedbacks`, `read_model_price_map`, `read_run`, `read_runs`, `read_shared_delta`, `read_shared_delta_stream`, `read_tracing_dashboard`, `register_mcp_server_oauth`, `remove_annotation_queue_reviewer`, `rename_filter_view`, `resolve_annotation_queue_run`, `send_sso_email_confirmation`, `stream_dataset_comparison_view`, `stream_feedback_delta`, `submit_nps_response`, `sync_examples`, `test_alert_rule`, `test_fleet_webhook`, `trigger_forge_configuration`, `update_alert_rule`, `update_annotation_queue`, `update_annotation_queue_run`, `update_evaluator`, `update_experiment_view_override`, `update_feedback_config`, `update_feedback_formula`, `update_filter_view`, `update_fleet_usage_limit`, `update_fleet_webhook`, `update_forge_configuration`, `update_gateway_policy`, `update_hub_environment`, `update_insights_job`, `update_insights_job_config`, `update_mcp_server`, `update_mcp_vendor_settings`, `update_onboarding_state`, `update_playground_settings`, `update_prompt_canvas_quick_action`, `update_sandbox_proxy_profile`, `update_self_hosted_customer`, `update_self_hosted_license`, `update_tool`, `upsert_feature_default_model`, `upsert_feature_disabled_model`, `validate_example`, `validate_examples`

??? note "0.15.0"

    `create_provisioned_saas_org`, `create_self_hosted_customer`, `invite_provisioned_org_member`, `mint_self_hosted_license`

??? note "0.16.0"

    `export_granular_usage_deployments_csv`, `export_granular_usage_traces_csv`, `get_granular_usage_deployments`, `get_granular_usage_traces`, `update_service_key`

??? note "0.17.0"

    `create_agent`, `create_agent_runtime_binding`, `delete_agent`, `list_all_org_personal_access_tokens`, `revoke_personal_access_token`, `update_agent`

??? note "0.18.0"

    `create_agent_environment`, `mint_agent_access_token`

0.16.0에서는 트레이스 작업과 배포 작업이 `get_granular_usage`와 `export_granular_usage_csv`를 대체하며, 이 두 작업은 0.16.0 이상에서 기록되지 않습니다.

## FAQ

??? note "감사 로그는 누가 볼 수 있습니까?"

    `organization:audit-logs:read` 권한이 있는 사용자가 감사 로그에 접근할 수 있습니다. [**Organization Admin**](rbac.md#organization-admin)과 [**Organization Operator**](rbac.md#organization-operator) 역할에 이 권한이 포함됩니다. 워크스페이스 수준 역할로는 감사 로그에 접근할 수 없습니다.

??? note "Plus 또는 Developer 플랜에서 감사 로그를 사용할 수 있습니까?"

    아니요. 감사 로그는 Enterprise 기능입니다. 플랜에 대한 자세한 내용은 [가격](https://www.langchain.com/pricing)을 참고하세요.

??? note "감사 로그를 볼 수 있는 UI가 있습니까?"

    예. [UI에서 감사 로그 보기](#view-audit-logs-in-the-ui)를 참고하세요. 감사 로그는 [API](#query-audit-logs-via-api)로도 사용할 수 있습니다.

??? note "읽기 작업도 기록됩니까?"

    현재 감사 로그는 주로 쓰기 작업에 초점을 맞추고 있습니다. 앞으로 더 많은 읽기 작업에 대한 지원이 추가될 수 있습니다.

??? note "앞으로 더 많은 작업이 추적됩니까?"

    예. 추적 대상 작업의 범위는 시간이 지나면서 확대됩니다. [추적 대상 작업 레퍼런스](#tracked-operations-reference)는 항상 현재 지원되는 작업을 반영합니다.

??? note "OCSF가 아닌 형식으로 감사 로그를 받을 수 있습니까?"

    API는 이벤트를 OCSF 형식으로만 반환합니다. 다른 형태의 데이터가 필요하면 각 이벤트의 `unmapped.original_audit_log` 필드에 들어 있는 원시 LangSmith 감사 로그 레코드를 사용하세요.

??? note "OCSF란 무엇입니까?"

    [Open Cybersecurity Schema Framework (OCSF)](https://schema.ocsf.io/)는 보안 이벤트 데이터를 위한 개방형 표준입니다. LangSmith는 감사 로그 이벤트를 OCSF v1.7.0 API Activity (Class 6003) 객체로 반환합니다.
