<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 쿼리 편집기

Grafana는 [Explore 페이지](../../../visualizations/explore/index.md)에 Azure Monitor 데이터 소스용 쿼리 편집기를 제공합니다. 대시보드 패널에서도 Azure Monitor 쿼리 편집기에 접근할 수 있습니다. 패널 오른쪽 위의 메뉴를 클릭하고 **Edit**를 선택하세요.

이 문서에서는 Azure Monitor 데이터 소스에 특화된 쿼리를 설명합니다.
Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

Azure Monitor 데이터 소스는 Azure Monitor Metrics와 Logs, Azure Resource Graph, Application Insights Traces의 데이터를 쿼리할 수 있습니다. 각 소스에는 자체 전용 쿼리 편집기가 있습니다.

## 시작하기 전에

- [Azure Monitor 데이터 소스를 설정](../configure/index.md)했는지 확인합니다.
- 자격 증명에 쿼리하려는 리소스에 대한 적절한 권한이 있는지 확인합니다.

## 주요 개념

Azure Monitor를 처음 사용한다면 이 문서 전반에서 사용되는 주요 용어는 다음과 같습니다.

| 용어 | 설명 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **KQL(Kusto Query Language)** | Azure Monitor Logs와 Azure Resource Graph에 사용되는 쿼리 언어입니다. KQL은 Unix 명령과 비슷한 파이프 기반 구문을 사용하며 읽기 전용 데이터 탐색에 최적화되어 있습니다. SQL을 알고 있다면 [SQL to Kusto 치트 시트](https://docs.microsoft.com/en-us/azure/data-explorer/kusto/query/sqlcheatsheet)가 시작하는 데 도움이 됩니다. |
| **Log Analytics workspace** | Azure 리소스, 애플리케이션, 서비스의 로그 데이터를 수집하고 저장하는 Azure 리소스입니다. 이 데이터는 KQL을 사용하여 쿼리합니다. |
| **Application Insights** | Azure의 애플리케이션 성능 모니터링(APM) 서비스입니다. 애플리케이션에서 요청, 예외, 트레이스 같은 텔레메트리 데이터를 수집합니다. |
| **메트릭과 로그 비교** | **메트릭**은 일정한 간격으로 수집되는 가벼운 숫자 값입니다(예: CPU 백분율). **로그**는 다양한 스키마를 가진 이벤트의 상세 기록입니다(예: 요청 로그, 오류 메시지). 메트릭은 시각적 쿼리 빌더를 사용하고, 로그에는 KQL이 필요합니다. |

## 쿼리 편집기 모드 선택하기

Azure Monitor 데이터 소스의 쿼리 편집기에는 쿼리하려는 Azure 서비스에 따라 네 가지 모드가 있습니다.

- [Azure Monitor Metrics](#query-azure-monitor-metrics)용 **Metrics**
- [Azure Monitor Logs](#query-azure-monitor-logs)용 **Logs**
- [Application Insights Traces](#query-application-insights-traces)용 **Traces**
- [Azure Resource Graph](#query-azure-resource-graph)용 **Azure Resource Graph**

## Azure Monitor Metrics 쿼리하기

Azure Monitor Metrics는 [지원되는 리소스](https://docs.microsoft.com/en-us/azure/azure-monitor/monitor-reference)에서 숫자 데이터를 수집하며, 이를 쿼리하여 리소스의 상태와 사용량을 조사하고 가용성과 성능을 극대화할 수 있습니다.

Monitor Metrics는 숫자 데이터만 특정 구조로 저장하는 가벼운 형식을 사용하고 실시간에 가까운 시나리오를 지원하므로 문제를 빠르게 감지하는 데 유용합니다.
반면 Azure Monitor Logs는 각각 고유한 구조를 가진 다양한 데이터 유형을 저장할 수 있습니다.

[Image: 시간에 따른 CPU 백분율을 시각화하는 Azure Monitor Metrics 샘플 쿼리](https://grafana.com/static/img/docs/azure-monitor/query-editor-metrics.png)

### Metrics 쿼리 만들기

**Metrics 쿼리를 만들려면 다음을 수행합니다.**

1. Grafana 패널에서 **Azure Monitor** 데이터 소스를 선택합니다.
1. **Metrics** 서비스를 선택합니다.
1. 구독, 리소스 그룹, 리소스 유형, 리소스 필드를 사용하여 메트릭을 쿼리할 리소스를 선택합니다. 같은 구독, 리전, 리소스 유형에 속하면 여러 리소스를 선택할 수도 있습니다. 제한된 수의 리소스 유형만 이 기능을 지원한다는 점에 유의하세요.
1. 기본값과 다른 네임스페이스를 선택하려면(예를 들어 여러 네임스페이스로 구성된 스토리지 계정 같은 리소스를 선택하려면) **Namespace** 옵션을 사용합니다.

    !!! note

        Azure Monitor Metrics API가 반환하는 모든 메트릭에 값이 있는 것은 아닙니다.

    > 데이터 소스는 각 구독에서 지원되는 메트릭 목록을 가져오며 값이 전혀 없는 메트릭은 무시합니다.

1. **Metric** 필드에서 메트릭을 선택합니다.

선택적으로 추가 집계를 적용하거나 차원으로 필터링할 수 있습니다.

1. 집계를 기본값인 평균에서 최솟값, 최댓값 또는 합계 값을 표시하도록 변경합니다.
1. 사용자 지정 시간 단위를 지정합니다. 기본적으로 Grafana는 선택한 시간 범위를 기반으로 시간 단위 간격을 자동으로 선택합니다.
1. 차원이 여러 개인 메트릭의 경우 반환된 메트릭을 분할하고 필터링할 수 있습니다.
    예를 들어 Application Insights 종속성 호출 메트릭은 성공한 호출과 실패한 호출에 대해 여러 시계열을 반환할 수 있습니다.

[Image: 차원을 보여 주는 Azure Monitor Metrics 스크린샷](https://grafana.com/static/img/docs/azure-monitor/query-editor-metrics-dimensions.png)

사용 가능한 옵션은 선택한 메트릭과 관련된 항목에 따라 달라집니다.

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

### 범례 별칭 형식 지정하기

별칭을 사용하여 Metrics의 범례 레이블을 변경할 수 있습니다.
Legend Format 필드에서 아래에 정의된 별칭을 원하는 방식으로 조합할 수 있습니다.

예를 들면 다음과 같습니다.

- `Blob Type: {{ blobtype }}`은 `Blob Type: PageBlob`, `Blob Type: BlockBlob`이 됩니다
- `{{ resourcegroup }} - {{ resourcename }}`은 `production - web_server`가 됩니다

| 별칭 패턴 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `{{ subscriptionid }}` | 구독 ID로 대체됩니다. |
| `{{ subscription }}` | 구독 이름으로 대체됩니다. |
| `{{ resourcegroup }}` | 리소스 그룹으로 대체됩니다. |
| `{{ namespace }}` | `Microsoft.Compute/virtualMachines` 같은 리소스 유형 또는 네임스페이스로 대체됩니다. |
| `{{ resourcename }}` | 리소스 이름으로 대체됩니다. |
| `{{ metric }}` | "Percentage CPU" 같은 메트릭 이름으로 대체됩니다. |
| _`{{ arbitraryDimensionID }}`_ | 지정한 차원의 값으로 대체됩니다. 예를 들어 `{{ blobtype }}`은 `BlockBlob`이 됩니다. |
| `{{ dimensionname }}` | _(하위 호환성을 위한 레거시)_ 첫 번째 차원의 이름으로 대체됩니다. |
| `{{ dimensionvalue }}` | _(하위 호환성을 위한 레거시)_ 첫 번째 차원의 값으로 대체됩니다. |

### 차원으로 필터링하기

일부 메트릭에는 추가 메타데이터를 연결하는 차원도 있습니다.
차원은 메트릭의 각 값에 할당된 키-값 쌍으로 표현됩니다.
Grafana는 차원 값을 기반으로 메트릭을 표시하고 필터링할 수 있습니다.

데이터 소스는 [Monitor Metrics API 문서](https://docs.microsoft.com/en-us/rest/api/monitor/metrics/list)에 자세히 설명된 `equals`, `not equals`, `starts with` 연산자를 지원합니다.

대시보드 변수에서 차원이나 차원의 필터 값을 선택하려면 [사용 가능한 쿼리 유형](../template-variables/index.md#available-query-types)을 참고하세요.

다차원 메트릭에 대한 자세한 내용은 [Azure Monitor 데이터 플랫폼 메트릭 문서](https://docs.microsoft.com/en-us/azure/azure-monitor/essentials/data-platform-metrics#multi-dimensional-metrics)와 [Azure Monitor 필터링 문서](https://docs.microsoft.com/en-us/azure/azure-monitor/essentials/metrics-charts#filters)를 참고하세요.

## Azure Monitor Logs 쿼리하기

Azure Monitor Logs는 [지원되는 리소스](https://docs.microsoft.com/en-us/azure/azure-monitor/monitor-reference)에서 로그와 성능 데이터를 수집하고 구성하며, [Kusto Query Language(KQL)](https://docs.microsoft.com/en-us/azure/data-explorer/kusto/query/)로 여러 데이터 소스를 함께 쿼리할 수 있게 합니다.

Azure Monitor Metrics는 단순화된 숫자 데이터만 저장하지만, Logs는 각각 고유한 구조를 가진 다양한 데이터 유형을 저장할 수 있습니다.
KQL을 사용하여 Logs 데이터에 대한 복잡한 분석을 수행할 수도 있습니다.

Azure Monitor 데이터 소스는 [Basic Logs](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1) 테이블 쿼리도 지원합니다(Log Analytics 작업 영역에 있는 경우). 이 기능은 데이터 소스 설정에서 활성화해야 합니다.

[Image: 성공한 요청과 실패한 요청을 비교하는 Azure Monitor Logs 샘플 쿼리](https://grafana.com/static/img/docs/azure-monitor/query-editor-logs.png)

### Logs 쿼리 빌더(공개 미리 보기)

!!! note

    Logs 쿼리 빌더는 [공개 미리 보기 기능](https://grafana.com/docs/release-life-cycle/)입니다. 모든 Grafana 환경에서 활성화되어 있지는 않을 수 있습니다.

Logs 쿼리 빌더는 KQL을 작성하지 않고 Azure Monitor Logs 쿼리를 작성할 수 있는 시각적 인터페이스를 제공합니다. KQL을 처음 사용하거나 쿼리를 빠르게 작성하려는 경우에 유용합니다.

**Logs 쿼리 빌더를 활성화하려면 다음을 수행합니다.**

1. Grafana 설정에서 `azureMonitorLogsBuilderEditor` [기능 토글](../../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화합니다.
1. 변경 사항을 적용하려면 Grafana를 재시작합니다.

**Builder 모드와 Code 모드를 전환하려면 다음을 참고합니다.**

이 기능을 활성화하면 Logs 쿼리 편집기에 **Builder / Code** 토글이 나타납니다.

- **Builder**: 시각적 인터페이스를 사용하여 테이블, 열, 필터, 집계를 선택합니다. 빌더가 KQL 쿼리를 생성합니다.
- **Code**: KQL 쿼리를 직접 작성합니다. 전체 KQL 기능이 필요한 복잡한 쿼리에는 이 모드를 사용합니다.

새 쿼리는 기본적으로 Builder 모드로 열립니다. 원시 KQL로 만든 기존 쿼리는 Code 모드로 유지됩니다. Builder 모드로 전환하면 빌더가 시간 필터링을 관리하므로 시간 범위 설정이 자동으로 **Dashboard**로 변경됩니다.

!!! note

    언제든지 Builder 모드에서 Code 모드로 전환하여 생성된 KQL을 보거나 편집할 수 있습니다. 그러나 Code 모드에서 Builder 모드로 전환하면 빌더 인터페이스에서 표현할 수 없는 복잡한 쿼리가 보존되지 않을 수 있습니다.

### Logs 쿼리 만들기

**Logs 쿼리를 만들려면 다음을 수행합니다.**

1. Grafana 패널에서 **Azure Monitor** 데이터 소스를 선택합니다.
1. **Logs** 서비스를 선택합니다.
1. 쿼리할 리소스를 선택합니다. 같은 유형이면 여러 리소스를 선택할 수 있습니다.

    또는 단일 리소스 그룹이나 구독 아래의 모든 리소스를 동적으로 쿼리할 수 있습니다.

    !!! note

        쿼리에 시간 범위가 지정되어 있으면 쿼리 시간 범위와 대시보드 시간 범위가 겹치는 부분이 사용됩니다. 자세한 내용은 [API 문서를
        참고하세요.](https://learn.microsoft.com/en-us/rest/api/loganalytics/dataaccess/query/get?tabs=HTTP#uri-parameters)

1. KQL 쿼리를 입력합니다.

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

**Basic Logs 쿼리를 만들려면 다음을 수행합니다.**

1. [데이터 소스 설정](../configure/index.md#enable-basic-logs)에서 데이터 소스의 **Enable Basic Logs** 토글이 활성화되어 있는지 확인합니다.
1. Grafana 패널에서 **Azure Monitor** 데이터 소스를 선택합니다.
1. **Logs** 서비스를 선택합니다.
1. 쿼리할 단일 리소스를 선택합니다. Basic Logs 쿼리는 단일 작업 영역 리소스만 지원합니다.
1. **Logs** 토글을 **Analytics**에서 **Basic**으로 전환합니다. 추가 비용이 발생할 수 있음을 알리는 확인 대화 상자가 표시됩니다.
1. KQL 쿼리를 입력합니다.

!!! caution

    Azure는 Basic Logs 쿼리에 쿼리 단위로 요금을 청구합니다. 이 기능을 사용하기 전에 [Azure 가격 문서](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1)를 검토하세요.

Basic Logs 쿼리에는 다음과 같은 제한 사항이 있습니다.

- **시간 범위:** 항상 대시보드 시간 범위가 사용됩니다. 쿼리 자체에 시간 범위를 지정할 수 없습니다.
- **단일 리소스:** 단일 Log Analytics 작업 영역만 쿼리할 수 있습니다. 다중 리소스 선택은 지원되지 않습니다.
- **경보:** 경보 규칙을 만들 때는 Basic Logs 쿼리를 사용할 수 없습니다.
- **KQL 제한:** 일부 KQL 연산자는 지원되지 않습니다. 전체 제한 사항 목록은 [Azure 문서](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query?tabs=portal-1#limitations)를 참고하세요.

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

### Logs 결과 행 제한

Logs 쿼리가 **Logs** 결과 형식을 사용하면 로그 시각화가 모든 행을 한 번에 렌더링하므로, Grafana는 브라우저 탭이 비정상 종료되지 않도록 결과를 30,000행으로 자릅니다. 결과가 잘리면 Grafana는 제한에 도달했다는 알림과 함께 처음 30,000행을 반환합니다.

이 제한을 제거하려면 Grafana 설정에서 `azureMonitorDisableLogLimit` [기능 토글](../../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화합니다.

!!! caution

    행 제한을 비활성화하면 매우 큰 결과 집합에서 브라우저 성능이 저하될 수 있습니다. `summarize`로 집계하거나 시간 범위를 좁혀 반환되는 행 수를 줄이는 것이 좋습니다.

### Logs 쿼리 예제

Azure Monitor Logs 쿼리는 SQL과 비슷한 풍부한 언어인 Kusto Query Language(KQL)로 작성합니다.

Azure 문서에는 KQL을 배우는 데 도움이 되는 리소스가 있습니다.

- [Azure Monitor의 로그 쿼리](https://docs.microsoft.com/en-us/azure/azure-monitor/logs/log-query-overview)
- [Kusto 시작하기](https://docs.microsoft.com/en-us/azure/data-explorer/kusto/concepts/)
- [튜토리얼: Azure Monitor에서 Kusto 쿼리 사용하기](https://docs.microsoft.com/en-us/azure/data-explorer/kusto/query/tutorial?pivots=azuremonitor)
- [SQL to Kusto 치트 시트](https://docs.microsoft.com/en-us/azure/data-explorer/kusto/query/sqlcheatsheet)

!!! note

    **시간 범위:** 쿼리에 사용되는 시간 범위는 시간 범위 스위치로 수정할 수 있습니다.

    - **Query**를 선택하면 쿼리 안에 지정된 시간 범위만 사용합니다.
    - **Dashboard**를 선택하면 Grafana 대시보드 시간 범위만 사용합니다.
    - 쿼리에 시간 범위가 지정되지 않으면 기본 Log Analytics 시간 범위가 적용됩니다.

    자세한 내용은 [Azure Monitor Logs API 문서](https://learn.microsoft.com/en-us/rest/api/loganalytics/dataaccess/query/get?tabs=HTTP#uri-parameters)를 참고하세요. 이전에 `Intersection` 옵션을 사용했다면 `Dashboard`로 마이그레이션되었습니다.

다음 예제 쿼리는 5분 시간 단위로 평균을 낸 가상 머신의 CPU 성능을 반환합니다.

```kusto
Perf
// $__timeFilter is a special Grafana macro that filters the results to the time span of the dashboard
| where $__timeFilter(TimeGenerated)
| where CounterName == "% Processor Time"
| summarize avg(CounterValue) by bin(TimeGenerated, 5m), Computer
| order by TimeGenerated asc
```

시간에 따라 변하는 값에는 시계열 쿼리를 사용하며, 일반적으로 Time series 패널 같은 그래프 시각화에 사용합니다.
각 쿼리는 최소한 `datetime` 열과 숫자 값 열을 반환해야 합니다.
결과는 `datetime` 열을 기준으로 오름차순으로 정렬되어 있어야 합니다.

숫자도 아니고 `datetime`도 아닌 열이 하나 이상 있는 쿼리를 만들 수도 있습니다.
Azure Monitor는 이러한 열을 차원으로 간주하며, 응답에서 레이블이 됩니다.

예를 들어 다음 쿼리는 시간, Computer, CounterName별로 그룹화된 집계 개수를 반환합니다.

```kusto
Perf
| where $__timeFilter(TimeGenerated)
| summarize count() by bin(TimeGenerated, 1h), Computer, CounterName
| order by TimeGenerated asc
```

여러 차원의 유무와 관계없이 추가 숫자 값 열을 선택할 수도 있습니다.
예를 들어 다음 쿼리는 시간, Computer, CounterName, InstanceName별 개수와 평균값을 반환합니다.

```kusto
Perf
| where $__timeFilter(TimeGenerated)
| summarize Samples=count(), ["Avg Value"]=avg(CounterValue)
    by bin(TimeGenerated, $__interval), Computer, CounterName, InstanceName
| order by TimeGenerated asc
```

Table 패널에서 테이블 쿼리를 사용하여 열과 행 목록을 만듭니다.
다음 쿼리는 지정한 여섯 개의 열이 있는 행을 반환합니다.

```kusto
AzureActivity
| where $__timeFilter()
| project TimeGenerated, ResourceGroup, Category, OperationName, ActivityStatus, Caller
| order by TimeGenerated desc
```

### Logs 쿼리에서 매크로 사용하기

쿼리 작성을 돕기 위해 `where` 절에서 여러 Grafana 매크로를 사용할 수 있습니다.

| 매크로 | 설명 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `$__timeFilter()` | 결과를 대시보드의 시간 범위로 필터링합니다. 예: `TimeGenerated >= datetime(2018-06-05T18:09:58.907Z) and TimeGenerated <= datetime(2018-06-05T20:09:58.907Z)`. |
| `$__timeFilter(datetimeColumn)` | `$__timeFilter()`와 같지만 필터링할 사용자 지정 필드를 지정합니다. |
| `$__timeFrom()` | 대시보드 시간 범위의 시작을 반환합니다. 예: `datetime(2018-06-05T18:09:58.907Z)`. |
| `$__timeTo()` | 대시보드 시간 범위의 끝을 반환합니다. 예: `datetime(2018-06-05T20:09:58.907Z)`. |
| `$__escapeMulti($myVar)` | 다중 값 템플릿 변수의 허용되지 않는 문자를 이스케이프합니다. `$myVar`의 값이 문자열 `'\\grafana-vm\Network(eth0)\Total','\\hello!'`이면 이를 사용하여 `@'\\grafana-vm\Network(eth0)\Total', @'\\hello!'`로 확장합니다. 단일 값 변수를 사용하는 경우에는 대신 변수를 인라인으로 이스케이프합니다: `@'\$myVar'`. |
| `$__contains(colName, $myVar)` | 다중 값 템플릿 변수를 확장합니다. `$myVar`의 값이 `'value1','value2'`이면 이를 사용하여 `colName in ('value1','value2')`로 확장합니다. `All` 옵션을 사용하는 경우 `Include All Option` 체크박스를 선택하고 `Custom all value` 필드에 `all` 값을 입력합니다. `$myVar`의 값이 `all`이면 매크로는 대신 `1 == 1`로 확장됩니다. 옵션이 많은 템플릿 변수의 경우 큰 "where..in" 절을 만들지 않아도 되므로 성능이 향상됩니다. |

또한 Grafana에는 간격을 초 단위로 계산하는 내장 [`$__interval` 매크로](../../../visualizations/panels-visualizations/query-transform-data/index.md#query-options)가 있습니다.

## Azure Resource Graph 쿼리하기

Azure Resource Graph(ARG)는 환경을 더 효과적으로 관리할 수 있도록 효율적인 리소스 탐색과 여러 구독에 걸친 대규모 쿼리 기능으로 Azure Resource Management를 확장하기 위해 설계된 Azure 서비스입니다.
ARG를 쿼리하면 복잡한 필터링으로 리소스를 쿼리하고, 거버넌스 요구 사항에 따라 리소스를 반복적으로 탐색하고, 방대한 클라우드 환경에서 정책 적용의 영향을 평가할 수 있습니다.

[Image: 계정의 가상 머신을 나열하는 Azure Resource Graph 샘플 쿼리](https://grafana.com/static/img/docs/azure-monitor/query-editor-arg.png)

### Resource Graph 쿼리 만들기

ARG 쿼리는 [Kusto Query Language(KQL)](https://docs.microsoft.com/en-us/azure/governance/resource-graph/concepts/query-language)의 변형으로 작성하지만, 모든 Kusto 언어 기능을 ARG에서 사용할 수 있는 것은 아닙니다.

Azure Resource Graph 쿼리는 테이블 데이터 형식으로 지정됩니다.

Azure 자격 증명으로 여러 구독에 접근할 수 있는 경우 쿼리를 입력하기 전에 여러 구독을 선택할 수 있습니다. 쿼리의 범위를 변경하여 디렉터리를 대상으로 쿼리를 실행할 수도 있습니다.

!!! note

    디렉터리 수준에서 작동하는 일부 쿼리는 구독 수준에서 작동하지 않을 수 있으며 그 반대도 마찬가지입니다.

### Resource Graph 쿼리 예제

Azure 문서에는 시작하는 데 도움이 되는 [샘플 쿼리](https://docs.microsoft.com/en-gb/azure/governance/resource-graph/samples/starter)도 있습니다.

**리소스 속성으로 결과 정렬하기:**

다음 쿼리는 선택한 구독의 모든 리소스를 반환하지만 이름, 유형, 위치 속성만 반환합니다.

```kusto
Resources
| project name, type, location
| order by name asc
```

이 쿼리는 `order by`를 사용하여 `name` 속성을 기준으로 속성을 오름차순(`asc`)으로 정렬합니다.
정렬할 속성과 순서(`asc` 또는 `desc`)를 변경할 수 있습니다.
이 쿼리는 `project`를 사용하여 나열된 속성만 결과에 표시합니다.
이를 사용하여 쿼리에서 속성을 추가하거나 제거할 수 있습니다.

**복잡한 필터링으로 리소스 쿼리하기:**

태그 이름과 값으로 Azure 리소스를 필터링할 수 있습니다.

예를 들어 다음 쿼리는 `environment` 태그 값이 `Internal`인 리소스 목록을 반환합니다.

```kusto
Resources
| where tags.environment=~'internal'
| project name
```

이 쿼리는 `type` 매칭에 `=~`를 사용하여 쿼리가 대소문자를 구분하지 않도록 합니다.
다른 속성과 함께 `project`를 사용하거나 속성을 더 추가하거나 제거할 수도 있습니다.

**속성별로 값을 그룹화하고 집계하기:**

`summarize`와 `count`를 사용하여 속성별로 값을 그룹화하고 집계하는 방법을 정의할 수 있습니다.

예를 들어 다음 쿼리는 권장 사항별로 정상, 비정상, 해당 없음 리소스의 개수를 반환합니다.

```kusto
securityresources
| where type == 'microsoft.security/assessments'
| extend resourceId=id,
    recommendationId=name,
    resourceType=type,
    recommendationName=properties.displayName,
    source=properties.resourceDetails.Source,
    recommendationState=properties.status.code,
    description=properties.metadata.description,
    assessmentType=properties.metadata.assessmentType,
    remediationDescription=properties.metadata.remediationDescription,
    policyDefinitionId=properties.metadata.policyDefinitionId,
    implementationEffort=properties.metadata.implementationEffort,
    recommendationSeverity=properties.metadata.severity,
    category=properties.metadata.categories,
    userImpact=properties.metadata.userImpact,
    threats=properties.metadata.threats,
    portalLink=properties.links.azurePortal
| summarize numberOfResources=count(resourceId) by tostring(recommendationName), tostring(recommendationState)
```

ARG에서 많은 중첩 속성(`properties.displayName`)은 `dynamic` 유형이므로 연산하려면 `tostring()`을 사용하여 문자열로 캐스팅해야 합니다.

### Resource Graph 쿼리에서 매크로 사용하기

쿼리 작성을 돕기 위해 `where` 절에서 여러 Grafana 매크로를 사용할 수 있습니다.

| 매크로 | 설명 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$__timeFilter()` | `timestamp ≥ datetime(2018-06-05T18:09:58.907Z) and timestamp ≤ datetime(2018-06-05T20:09:58.907Z)`로 확장되며, 시작 및 끝 날짜/시간 값은 Grafana 시간 선택기에서 가져옵니다. |
| `$__timeFilter(datetimeColumn)` | `datetimeColumn ≥ datetime(2018-06-05T18:09:58.907Z) and datetimeColumn ≤ datetime(2018-06-05T20:09:58.907Z)`로 확장되며, 시작 및 끝 날짜/시간 값은 Grafana 시간 선택기에서 가져옵니다. |
| `$__timeFrom()` | Grafana 선택기에서 대시보드 시간 범위의 시작을 반환합니다. 예: `datetime(2018-06-05T18:09:58.907Z)`. |
| `$__timeTo()` | Grafana 선택기에서 대시보드 시간 범위의 끝을 반환합니다. 예: `datetime(2018-06-05T20:09:58.907Z)`. |
| `$__escapeMulti($myVar)` | 다중 값 템플릿 변수의 허용되지 않는 문자를 이스케이프합니다. `$myVar`의 값이 문자열 `'\\grafana-vm\Network(eth0)\Total','\\hello!'`이면 이를 `@'\\grafana-vm\Network(eth0)\Total', @'\\hello!'`로 확장합니다. 단일 값 변수를 사용하는 경우에는 대신 변수를 인라인으로 이스케이프합니다: `@'\$myVar'`. |
| `$__contains(colName, $myVar)` | 다중 값 템플릿 변수를 확장합니다. `$myVar`의 값이 `'value1','value2'`이면 이를 `colName in ('value1','value2')`로 확장합니다. `All` 옵션을 사용하는 경우 `Include All Option` 체크박스를 선택하고 `Custom all value` 필드에 `all` 값을 입력합니다. `$myVar`의 값이 `all`이면 대신 `1 == 1`로 확장됩니다. 옵션이 많은 템플릿 변수의 경우 큰 "where..in" 절을 만들지 않아도 되므로 성능이 향상됩니다. |

## Application Insights Traces 쿼리하기

[Azure Application Insights](https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview?tabs=net)는 애플리케이션 성능 모니터링(APM) 기능을 제공하는 서비스입니다. Application Insights를 사용하여 메트릭, 텔레메트리, 트레이스 로깅 데이터를 수집할 수 있습니다.

Application Insights는 트레이스 데이터를 기반 Log Analytics 작업 영역에 저장하며, 애플리케이션 개발자의 필요에 따라 추가 지원 정보를 제공하도록 트레이스를 [확장](https://learn.microsoft.com/en-us/azure/azure-monitor/app/api-custom-events-metrics)할 수 있습니다.

### Traces 쿼리 만들기

**Traces 쿼리를 만들려면 다음을 수행합니다.**

1. Grafana 패널에서 **Azure Monitor** 데이터 소스를 선택합니다.
1. **Traces** 서비스를 선택합니다.
1. 쿼리할 리소스를 선택합니다. 같은 유형이면 여러 리소스를 선택할 수 있습니다.

    !!! note

        이 쿼리 유형은 Application Insights 리소스만 지원합니다.

1. (선택 사항) **Operation ID** 값을 지정하여 트레이스를 필터링합니다.
1. (선택 사항) 필터링할 **event types**를 지정합니다.
1. (선택 사항) 필터링할 **event properties**를 지정합니다.
1. (선택 사항) **Result format**을 변경하여 표 형식과 트레이스 형식을 전환합니다.

    !!! note

        트레이스 형식을 선택하면 이벤트가 `trace` 유형만으로 필터링됩니다. 이 형식은 Trace 시각화와 함께 사용하세요.

쿼리를 실행하면 패널 또는 대시보드 시간 범위로 지정된 기간 내의 모든 트레이스 데이터가 반환됩니다.

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

## 경보 및 기록 규칙에 쿼리 사용하기

모든 Azure Monitor 쿼리 유형(Metrics, Logs, Azure Resource Graph, Traces)을 Grafana Alerting 및 기록 규칙과 함께 사용할 수 있습니다.

경보 규칙 만들기, 지원되는 쿼리 유형, 인증 요구 사항, 예제에 대한 자세한 내용은 [Azure Monitor 경보](../alerting/index.md)를 참고하세요.

## 대규모 Azure 리소스 데이터 세트 다루기

요청이 [허용되는 최대 레코드 수](https://docs.microsoft.com/en-us/azure/governance/resource-graph/concepts/work-with-data#paging-results)를 초과하면 결과가 페이지로 나뉘고 결과의 첫 페이지만 반환됩니다.
필터를 사용하여 반환되는 레코드 수를 해당 값 아래로 줄일 수 있습니다.

## 다음 단계

- [템플릿 변수를 사용](../template-variables/index.md)하여 동적이고 재사용 가능한 대시보드 만들기
- [어노테이션을 추가](../annotations/index.md)하여 그래프 위에 이벤트를 겹쳐 표시하기
- Azure Monitor 데이터를 기반으로 경보 규칙을 만들려면 [경보를 설정합니다](../alerting/index.md)
- 일반적인 쿼리 및 설정 문제는 [문제 해결하기](../troubleshooting/index.md)를 참고합니다
