<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 데이터 소스

Azure Monitor 데이터 소스 플러그인을 사용하면 Azure Cloud에 있는 애플리케이션과 서비스의 가용성과 성능을 극대화하는 Azure 서비스인 Azure Monitor의 데이터를 쿼리하고 시각화할 수 있습니다.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 로그 | 예 |
| 트레이스 | 예 |
| 경보 | 예 |
| 어노테이션 | 예 |

!!! note

    Azure Monitor 데이터 소스에는 Grafana 12.3 이상이 필요합니다.

## 지원되는 Azure 클라우드

Azure Monitor 데이터 소스는 다음 Azure 클라우드 환경을 지원합니다.

- **Azure** - Azure 퍼블릭 클라우드(기본값)
- **Azure US Government** - Azure Government 클라우드
- **Azure China** - 21Vianet이 운영하는 Azure China 클라우드

## 지원되는 Azure 서비스

Azure Monitor 데이터 소스는 다음 Azure 서비스를 지원합니다.

| 서비스 | 설명 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Azure Monitor Metrics** | Azure 계정의 리소스에서 숫자 데이터를 수집합니다. 차원, 집계, 시간 단위 설정을 지원합니다. |
| **Azure Monitor Logs** | Kusto Query Language(KQL)를 사용하여 Azure 계정에서 로그와 성능 데이터를 수집합니다. |
| **Azure Resource Graph** | KQL을 사용하여 여러 구독의 Azure 리소스를 쿼리합니다. 인벤토리, 규정 준수, 리소스 관리에 유용합니다. |
| **Application Insights Traces** | 분산 트레이스 데이터를 수집하고 애플리케이션 구성 요소 전체에 걸쳐 요청을 연관 짓습니다. |

## 시작하기

다음 문서는 Azure Monitor 데이터 소스를 시작하는 데 도움이 됩니다.

- [Azure Monitor 데이터 소스 설정하기](configure/index.md) - 인증을 설정하고 Azure에 연결합니다
- [Azure Monitor 쿼리 편집기](query-editor/index.md) - Metrics, Logs, Traces, Resource Graph 쿼리를 만들고 편집합니다
- [템플릿 변수](template-variables/index.md) - Azure Monitor 변수로 동적 대시보드를 만듭니다
- [경보](alerting/index.md) - Azure Monitor 데이터를 사용하여 경보 규칙을 만듭니다
- [문제 해결하기](troubleshooting/index.md) - 일반적인 설정 및 쿼리 오류를 해결합니다

## 추가 기능

Azure Monitor 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [어노테이션](annotations/index.md)을 추가하여 Azure 로그 이벤트를 그래프에 겹쳐 표시합니다.
- 동적 대시보드를 위해 [템플릿 변수](template-variables/index.md)를 설정하고 사용합니다.
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 조작합니다.
- Metrics, Logs, Traces, Resource Graph 쿼리를 사용하여 [경보](alerting/index.md)와 기록 규칙을 설정합니다.
- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 Azure 데이터를 조사합니다.

## 사전 구축된 대시보드

Azure Monitor 플러그인에는 범주별로 정리된 사전 구축된 대시보드가 포함되어 있습니다.

**인프라 모니터링:**

- Azure / Infrastructure / Apps Monitoring
- Azure / Infrastructure / Compute Monitoring
- Azure / Infrastructure / Data Monitoring
- Azure / Infrastructure / Network Monitoring
- Azure / Infrastructure / Storage and Key Vaults Monitoring

**Azure Insights:**

- Azure / Insights / Applications
- Azure / Insights / Applications / Performance / Operations
- Azure / Insights / Applications / Performance / Dependencies
- Azure / Insights / Applications / Failures / Operations
- Azure / Insights / Applications / Failures / Dependencies
- Azure / Insights / Applications / Failures / Exceptions
- Azure / Insights / Applications Test Availability Geo Map
- Azure / Insights / CosmosDB
- Azure / Insights / Data Explorer Clusters
- Azure / Insights / Key Vaults
- Azure / Insights / Networks
- Azure / Insights / SQL Database
- Azure / Insights / Storage Accounts
- Azure / Insights / Virtual Machines by Resource Group
- Azure / Insights / Virtual Machines by Workspace

**기타:**

- Azure / Alert Consumption
- Azure / Azure PostgreSQL / Flexible Server Monitoring
- Azure Monitor / Container Insights / Syslog
- Azure / Resources Overview

사전 구축된 대시보드를 가져오려면 다음을 수행합니다.

1. **Connections** > **Data sources**로 이동합니다.
1. Azure Monitor 데이터 소스를 선택합니다.
1. **Dashboards** 탭을 클릭합니다.
1. 사용하려는 대시보드 옆의 **Import**를 클릭합니다.

## 플러그인 업데이트

현재의 모든 기능과 개선 사항을 사용할 수 있도록 플러그인 버전을 항상 최신 상태로 유지하세요. **Plugins and data** > **Plugins**로 이동하여 업데이트를 확인합니다. Grafana는 최신 Grafana 버전으로 업그레이드할 것을 권장하며, 이는 플러그인에도 적용됩니다.

!!! note

    Grafana Cloud에서는 플러그인이 자동으로 업데이트됩니다.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Azure Monitor 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources azuremonitor` 명령을 사용합니다.

```sh
# Discover subscriptions, resource groups, and resources
gcx datasources azuremonitor list-subscriptions -d <DATASOURCE_UID>
gcx datasources azuremonitor list-resource-groups -d <DATASOURCE_UID> --subscription <SUBSCRIPTION_ID>
gcx datasources azuremonitor list-resources -d <DATASOURCE_UID> --subscription <SUBSCRIPTION_ID> --resource-group my-rg

# List the metrics available for a resource
gcx datasources azuremonitor list-metrics -d <DATASOURCE_UID> --subscription <SUBSCRIPTION_ID> \
  --resource-group my-rg --namespace Microsoft.Compute/virtualMachines --resource my-vm

# Run a structured metrics query
gcx datasources azuremonitor query -d <DATASOURCE_UID> --subscription <SUBSCRIPTION_ID> \
  --resource-group my-rg --namespace Microsoft.Compute/virtualMachines --resource my-vm \
  --metric 'Percentage CPU' --aggregation Average --since 1h

# Query a Log Analytics workspace with KQL
gcx datasources azuremonitor logs query 'AppRequests | take 10' -d <DATASOURCE_UID> \
  --subscription <SUBSCRIPTION_ID> --resource-group my-rg --workspace my-workspace

# Query Azure Resource Graph with KQL
gcx datasources azuremonitor resource-graph query 'Resources | project name, type | limit 10' \
  -d <DATASOURCE_UID> --subscription <SUBSCRIPTION_ID>
```

_`<DATASOURCE_UID>`_ 부분을 Azure Monitor 데이터 소스의 UID로, _`<SUBSCRIPTION_ID>`_ 부분을 Azure 구독 ID로 바꾸세요. `gcx` 컨텍스트에 `datasources.azuremonitor`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. 메트릭 쿼리는 표현식 기반이 아니라 구조화되어 있으므로 `--subscription`, `--resource-group`, `--namespace`, `--resource`, `--metric`이 필수이며, `logs query`와 `resource-graph query`는 KQL을 받습니다. **Current User** 인증으로 설정된 데이터 소스는 API 토큰이나 서비스 계정으로 쿼리할 수 없습니다.

## 관련 자료

- [Azure Monitor 문서](https://learn.microsoft.com/en-us/azure/azure-monitor/)
- [Kusto Query Language(KQL) 레퍼런스](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/query/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
