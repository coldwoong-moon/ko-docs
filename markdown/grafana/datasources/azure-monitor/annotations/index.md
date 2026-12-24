<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 어노테이션

[어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)은 그래프 위에 풍부한 이벤트 정보를 겹쳐 표시합니다. Azure Monitor Log Analytics 쿼리를 사용하여 대시보드에 중요한 이벤트, 배포, 경보, 기타 중요한 발생 사항을 표시하는 어노테이션을 만들 수 있습니다.

## 시작하기 전에

- Azure Monitor 데이터 소스를 설정했는지 확인합니다.
- 어노테이션에 사용할 데이터가 들어 있는 Log Analytics 작업 영역에 대한 접근 권한이 필요합니다.
- 어노테이션은 Log Analytics(KQL) 쿼리만 사용합니다. 메트릭, 트레이스, Azure Resource Graph 쿼리는 어노테이션에 지원되지 않습니다.

## 어노테이션 쿼리 만들기

대시보드에 Azure Monitor 어노테이션을 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.
1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란의 선택을 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 대시보드의 어디에 표시될지 제어합니다.
1. **Show in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 표시되는 패널을 제어합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 **Azure Monitor** 데이터 소스를 선택합니다.
1. **Logs** 서비스를 선택합니다.
1. **Resource**(Log Analytics 작업 영역 또는 Application Insights 리소스)를 선택합니다.
1. 어노테이션 데이터를 반환하는 KQL 쿼리를 작성합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 쿼리 요구 사항

KQL 쿼리는 Grafana가 어노테이션을 만드는 데 사용할 수 있는 열을 반환해야 합니다.

| 열 | 필수 | 설명 |
| ------------------ | ----------- | ------------------------------------------------------------------------------------------------ |
| `TimeGenerated` | 예 | 어노테이션의 타임스탬프입니다. Grafana는 이를 사용하여 시간 축에 어노테이션을 배치합니다. |
| `Text` | 권장 | 어노테이션 위에 마우스를 올리거나 클릭할 때 표시되는 어노테이션 텍스트입니다. |
| 추가 열 | 선택 사항 | 반환되는 다른 모든 열은 어노테이션 태그가 됩니다. |

!!! note

    결과를 대시보드의 시간 범위로 제한하려면 쿼리에 항상 시간 필터를 포함하세요. `$__timeFilter()` 매크로를 사용합니다.

## 어노테이션 쿼리 예제

다음 예제는 일반적인 어노테이션 사용 사례를 보여 줍니다.

### Azure 활동 로그 이벤트

리소스 수정, 배포, 관리 작업 같은 Azure 활동 로그 이벤트를 표시합니다.

```kusto
AzureActivity
| where $__timeFilter(TimeGenerated)
| where Level == "Error" or Level == "Warning" or CategoryValue == "Administrative"
| project TimeGenerated, Text=OperationNameValue, Level, ResourceGroup, Caller
| order by TimeGenerated desc
| take 100
```

### 배포 이벤트

배포 관련 활동을 표시합니다.

```kusto
AzureActivity
| where $__timeFilter(TimeGenerated)
| where OperationNameValue contains "deployments"
| project TimeGenerated, Text=strcat("Deployment: ", OperationNameValue), Status=ActivityStatusValue, ResourceGroup
| order by TimeGenerated desc
```

### Application Insights 예외

애플리케이션 예외를 어노테이션으로 표시합니다.

```kusto
AppExceptions
| where $__timeFilter(TimeGenerated)
| project TimeGenerated, Text=strcat(ProblemId, ": ", OuterMessage), SeverityLevel, AppRoleName
| order by TimeGenerated desc
| take 50
```

### Application Insights의 사용자 지정 이벤트

애플리케이션이 기록한 사용자 지정 이벤트를 표시합니다.

```kusto
AppEvents
| where $__timeFilter(TimeGenerated)
| where Name == "DeploymentStarted" or Name == "DeploymentCompleted"
| project TimeGenerated, Text=Name, AppRoleName
| order by TimeGenerated desc
```

### 보안 경보

보안 관련 경보를 표시합니다.

```kusto
SecurityAlert
| where $__timeFilter(TimeGenerated)
| project TimeGenerated, Text=AlertName, Severity=AlertSeverity, Description
| order by TimeGenerated desc
| take 50
```

### 리소스 상태 이벤트

리소스 상태의 변경을 표시합니다.

```kusto
AzureActivity
| where $__timeFilter(TimeGenerated)
| where CategoryValue == "ResourceHealth"
| project TimeGenerated, Text=OperationNameValue, Status=ActivityStatusValue, ResourceId
| order by TimeGenerated desc
```

### VM 시작 및 중지 이벤트

가상 머신 상태 변경을 표시합니다.

```kusto
AzureActivity
| where $__timeFilter(TimeGenerated)
| where OperationNameValue has_any ("start", "deallocate", "restart")
| where ResourceProviderValue == "MICROSOFT.COMPUTE"
| project TimeGenerated, Text=OperationNameValue, VM=Resource, Status=ActivityStatusValue
| order by TimeGenerated desc
```

### 자동 크기 조정 이벤트

자동 크기 조정 작업을 표시합니다.

```kusto
AzureActivity
| where $__timeFilter(TimeGenerated)
| where OperationNameValue contains "autoscale"
| project TimeGenerated, Text=strcat("Autoscale: ", OperationNameValue), Status=ActivityStatusValue, ResourceGroup
| order by TimeGenerated desc
```

## 어노테이션 모양 사용자 지정하기

어노테이션 쿼리를 만든 후 모양을 사용자 지정할 수 있습니다.

| 설정 | 설명 |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| **Color** | 어노테이션 마커의 색상을 선택합니다. 서로 다른 색상을 사용하여 어노테이션 유형을 구분합니다. |
| **Show in** | 어노테이션을 표시할 패널을 선택합니다. |
| **Filter by** | 어노테이션이 나타나는 시점을 제한하는 필터를 추가합니다. |

## 모범 사례

어노테이션을 만들 때 다음 권장 사항을 따르세요.

1. **결과 제한하기**: 항상 `take`나 `limit`을 사용하여 어노테이션 수를 제한합니다. 어노테이션이 너무 많으면 대시보드가 복잡해지고 성능에 영향을 줄 수 있습니다.

2. **시간 필터 사용하기**: 쿼리가 대시보드의 시간 범위 내 데이터만 반환하도록 `$__timeFilter()`를 포함합니다.

3. **의미 있는 텍스트 만들기**: `strcat()`이나 `project`를 사용하여 한눈에 맥락을 파악할 수 있는 설명적인 어노테이션 텍스트를 만듭니다.

4. **관련 태그 추가하기**: 필터링에 사용할 수 있는 클릭 가능한 태그가 되는 `ResourceGroup`, `Severity`, `Status` 같은 열을 포함합니다.

5. **설명적인 이름 사용하기**: 대시보드 사용자가 의미를 이해할 수 있도록 어노테이션 이름을 명확하게 지정합니다(예: "Production Deployments", "Critical Alerts").

## 어노테이션 문제 해결하기

어노테이션이 예상대로 나타나지 않으면 다음 해결 방법을 시도하세요.

### 어노테이션이 나타나지 않음

- 선택한 시간 범위에서 쿼리가 데이터를 반환하는지 확인합니다.
- 쿼리에 `TimeGenerated` 열이 포함되어 있는지 확인합니다.
- Azure Portal의 Log Analytics 쿼리 편집기에서 쿼리를 테스트합니다.
- 어노테이션이 활성화되어 있는지(토글이 켜져 있는지) 확인합니다.

### 어노테이션이 너무 많음

- 쿼리에 더 구체적인 필터를 추가합니다.
- `take`를 사용하여 결과를 제한합니다.
- 시간 범위를 좁힙니다.

### 어노테이션이 잘못된 시간에 나타남

- `TimeGenerated` 열에 올바른 타임스탬프가 들어 있는지 확인합니다.
- 대시보드의 시간대 설정을 확인합니다.
