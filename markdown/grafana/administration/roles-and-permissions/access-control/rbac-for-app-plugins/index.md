<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-for-app-plugins/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 앱 플러그인용 RBAC

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

RBAC를 사용하여 [앱 플러그인](../../../plugin-management/index.md#app-plugins)에 대한 접근을 관리할 수 있습니다.
각 앱 플러그인은 기본 Viewer, Editor, Admin 조직 역할에 기본 플러그인 권한 집합을 부여합니다.
RBAC를 사용하여 기본 조직 역할이 접근할 수 있는 앱 플러그인을 제한할 수 있습니다.
일부 앱 플러그인은 세분화된 RBAC를 지원하므로, 기본 조직 역할과 관계없이 팀과 사용자에게 이러한 앱 플러그인에 대한 추가 접근 권한을 부여할 수 있습니다.

## 앱 플러그인 접근 제한하기

기본적으로 Viewer, Editor, Admin은 조직 역할이 접근을 허용하는 모든 앱 플러그인에 접근할 수 있습니다.
이 기본 동작을 변경하여 기본 조직 역할이 앱 플러그인에 접근하지 못하게 하려면 [기본 역할의 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)해야 합니다.
자세히 알아보려면 [Viewer가 앱 플러그인에 접근하지 못하게 하는](../plan-rbac-rollout-strategy/index.md#prevent-viewers-from-accessing-an-app-plugin) 예제를 참고하세요.
제한된 앱 플러그인 집합에 대한 접근 권한을 부여하려면 플러그인 ID가 필요합니다. 플러그인 ID는 `plugin.json` 파일에서 찾거나 Grafana Cloud UI에서 앱 플러그인을 열었을 때 URL에서 찾을 수 있습니다.

앱 플러그인이 세분화된 RBAC를 지원하지 않는 한, 조직 역할로 해당 앱 플러그인에 접근할 수 없는 사용자에게 그 플러그인에 대한 접근 권한을 부여할 수 없습니다.

## 앱 플러그인에 대한 세분화된 접근

세분화된 RBAC를 지원하는 플러그인을 사용하면 플러그인 기능에 대한 접근을 더 세밀한 수준에서 관리할 수 있습니다.
예를 들어 Viewer 조직 역할의 사용자에게 앱 플러그인에 대한 관리자 접근 권한을 부여할 수 있습니다. 또는 Editor 조직 역할이 플러그인 리소스를 편집하지 못하게 제한할 수 있습니다.

모든 Grafana Cloud 앱 플러그인 역할, 기본 역할별 기본 권한, 사용할 수 있는 플러그인 역할을 한곳에 모은 참조 자료는 [Grafana Cloud 앱 플러그인 역할 정의](../plugin-role-definitions/index.md)를 참고하세요. 일부 플러그인에는 추가 배경 정보와 사용 사례를 담은 전용 RBAC 문서도 있으며, 아래 표에 링크되어 있습니다.

다음 표에는 세분화된 RBAC를 지원하는 앱 플러그인이 나열되어 있습니다.

| 앱 플러그인 | 앱 플러그인 ID | 앱 플러그인 권한 문서 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Access policies](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/) | `grafana-auth-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Adaptive Logs](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/logs-costs/adaptive-logs/) | `grafana-adaptivelogs-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Adaptive Metrics](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/metrics-costs/control-metrics-usage-via-adaptive-metrics/adaptive-metrics-plugin/) | `grafana-adaptive-metrics-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Adaptive Traces](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/traces-costs/) | `grafana-adaptivetraces-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Agent Observability](https://grafana.com/docs/grafana-cloud/observe-and-act/agent-observability/) | `grafana-agento11y-app` | [Agent Observability 보안 및 접근 제어](https://grafana.com/docs/grafana-cloud/observe-and-act/agent-observability/privacy-and-security/security/) |
| [Application Observability](https://grafana.com/docs/grafana-cloud/monitor-applications/application-observability/) | `grafana-app-observability-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Attributions](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/cost-attributions/) | `grafana-attributions-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Cloud Provider](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/) | `grafana-csp-app` | [Cloud Provider Observability 역할 기반 접근 제어](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/rbac/) |
| [Cost Management and Billing](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/) | `grafana-cmab-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Database Observability](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/database-observability/) | `grafana-dbo11y-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Fleet Management](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/) | `grafana-collector-app` | [Fleet Management용 역할 기반 접근 제어](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/set-up/role-based-access-control/) |
| [Frontend Observability](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/) | `grafana-kowalski-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Grafana Assistant](https://grafana.com/docs/grafana-cloud/alerting-and-irm/machine-learning/llm-plugin/) | `grafana-assistant-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Incident](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/incident/) | `grafana-incident-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Integrations and Connections](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/) | `grafana-easystart-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [IRM](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/) | `grafana-irm-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [IRM Labels](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/) | `grafana-labels-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Knowledge Graph](https://grafana.com/docs/grafana-cloud/monitor-applications/asserts/) | `grafana-asserts-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Kubernetes Monitoring](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/kubernetes-monitoring/) | `grafana-k8s-app` | [Kubernetes Monitoring 역할 기반 접근 제어](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/kubernetes-monitoring/configuration/control-access/#precision-access-with-rbac-custom-plugin-roles) |
| [Machine Learning](https://grafana.com/docs/grafana-cloud/alerting-and-irm/machine-learning/) | `grafana-ml-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [OnCall](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/oncall/) | `grafana-oncall-app` | [OnCall용 RBAC 설정하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/oncall/manage/user-and-team-management/#manage-users-and-teams-for-grafana-oncall) |
| [Performance Testing (k6)](https://grafana.com/docs/grafana-cloud/testing/k6/) | `k6-app` | [k6용 RBAC 설정하기](https://grafana.com/docs/grafana-cloud/testing/k6/projects-and-users/configure-rbac/) |
| [Private data source connect (PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/) | `grafana-pdc-app` | [플러그인 역할 정의](../plugin-role-definitions/index.md) |
| [Service Level Objective (SLO)](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/) | `grafana-slo-app` | [SLO용 RBAC 설정하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/set-up/rbac/) |
| [Session Replay](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/session-replay/) | `grafana-sessionreplay-app` | [Session Replay 역할 기반 접근 제어](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/session-replay/rbac/) |
| [Synthetic Monitoring](https://grafana.com/docs/grafana-cloud/testing/synthetic-monitoring/) | `grafana-synthetic-monitoring-app` | [Synthetic Monitoring용 RBAC 설정하기](https://grafana.com/docs/grafana-cloud/testing/synthetic-monitoring/user-and-team-management/) |

### 앱 플러그인에서 세분화된 접근 권한 취소하기

기본 역할에 부여된 모든 권한을 나열하려면 [역할을 쿼리하는 HTTP API 엔드포인트](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#get-a-role)를 사용합니다. 기본 역할 UID는 [RBAC 역할 정의 목록](../rbac-fixed-basic-role-definitions/index.md)에 나열되어 있습니다.

기본 역할에서 원하지 않는 플러그인 권한을 제거하려면 [기본 역할의 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)합니다.

## 앱 플러그인에 대한 추가 접근 권한 부여하기

앱 플러그인에 대한 접근 권한을 부여하려면 미리 정의된 [고정 플러그인 역할](../index.md#fixed-roles)을 사용하거나 특정 플러그인 권한이 있는 [사용자 지정 역할](../index.md#custom-roles)을 만들 수 있습니다.
RBAC 역할을 할당하는 방법을 알아보려면 [RBAC 역할 할당 문서](../assign-rbac-roles/index.md#assign-rbac-roles)를 참고하세요.
