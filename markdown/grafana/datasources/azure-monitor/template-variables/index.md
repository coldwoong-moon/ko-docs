<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 템플릿 변수

메트릭 쿼리에 리소스 그룹이나 리소스 이름 값 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
이를 통해 더 상호 작용적이고 동적이며 재사용 가능한 대시보드를 만들 수 있습니다.
Grafana에서는 이러한 변수를 템플릿 변수라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 시작하기 전에

- [Azure Monitor 데이터 소스를 설정](../configure/index.md)했는지 확인합니다.
- 템플릿 변수가 구독을 자동으로 채우게 하려면 데이터 소스 설정에서 **Default Subscription**을 설정합니다.

## 템플릿 변수 만들기

Azure Monitor용 템플릿 변수를 만들려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Variable**을 클릭합니다.
1. 변수 유형으로 **Query**를 선택합니다.
1. 변수의 **Name**을 입력합니다(예: `subscription`, `resourceGroup`, `resource`).
1. **Display** 드롭다운 목록에서 옵션을 선택하여 대시보드에서 변수가 표시되는 위치를 제어합니다.
1. **Open variable editor**를 클릭하여 **Query Variable** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 Azure Monitor 데이터 소스를 선택합니다.
1. **Query Type** 드롭다운 목록에서 적절한 쿼리 유형을 선택합니다([사용 가능한 쿼리 유형](#available-query-types) 참고).
1. 선택한 쿼리 유형에 필요한 추가 필드를 설정합니다.
1. **Preview**를 클릭하여 변수 값을 미리 봅니다.
1. **Close**를 클릭하여 쿼리 변수 편집기 대화 상자를 닫습니다.
1. 필요에 따라 **Multi-value**, **Include All value**, **Allow custom values** 같은 표시 옵션을 설정합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 사용 가능한 쿼리 유형

Azure Monitor 데이터 소스는 템플릿 변수에 대해 다음 쿼리 유형을 제공합니다.

| 쿼리 유형 | 설명 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Subscriptions** | 설정된 자격 증명으로 접근할 수 있는 Azure 구독 목록을 반환합니다. |
| **Resource Groups** | 지정한 구독의 리소스 그룹을 반환합니다. 다중 값 선택을 지원합니다. |
| **Namespaces** | 지정한 구독의 메트릭 네임스페이스를 반환합니다. 리소스 그룹을 지정하면 해당 그룹 내의 네임스페이스만 반환합니다. |
| **Regions** | 지정한 구독에서 사용할 수 있는 Azure 리전을 반환합니다. |
| **Resource Names** | 지정한 구독, 리소스 그룹, 네임스페이스의 리소스 이름을 반환합니다. 다중 값 선택을 지원합니다. |
| **Metric Names** | 지정한 리소스에서 사용할 수 있는 메트릭 이름을 반환합니다. |
| **Dimensions** | 지정한 메트릭의 차원 이름을 반환합니다. |
| **Dimension Values** | 지정한 차원의 값을 반환합니다. 값은 대시보드 시간 범위에 대해 쿼리됩니다. |
| **Workspaces** | 지정한 구독의 Log Analytics 작업 영역을 반환합니다. |
| **Logs** | KQL 쿼리를 실행하고 결과를 변수 값으로 반환합니다. [Logs 변수 만들기](#create-a-logs-variable)를 참고하세요. |
| **Custom Namespaces** | 지정한 리소스의 사용자 지정 메트릭 네임스페이스를 반환합니다. |
| **Custom Metric Names** | 지정한 리소스의 사용자 지정 메트릭 이름을 반환합니다. |

!!! note

    사용자 지정 메트릭은 구독이나 리소스 그룹에 대해 내보낼 수 없습니다. 사용자 지정 메트릭 네임스페이스나 사용자 지정 메트릭 이름을 가져올 때는 특정 리소스를 선택하세요.

## 계단식 변수 만들기

계단식 변수(종속 변수 또는 연쇄 변수라고도 함)를 사용하면 이전 선택에 따라 필터링되는 드롭다운 메뉴를 만들 수 있습니다. 구독에서 리소스 그룹, 특정 리소스로 드릴다운할 때 유용합니다.

### 예: 구독 → 리소스 그룹 → 리소스 이름

**1단계: 구독 변수 만들기**

1. `subscription`이라는 변수를 만듭니다.
1. **Query Type**을 **Subscriptions**로 설정합니다.

**2단계: 리소스 그룹 변수 만들기**

1. `resourceGroup`이라는 변수를 만듭니다.
1. **Query Type**을 **Resource Groups**로 설정합니다.
1. **Subscription** 필드에서 `$subscription`을 선택합니다.

**3단계: 리소스 이름 변수 만들기**

1. `resource`라는 변수를 만듭니다.
1. **Query Type**을 **Resource Names**로 설정합니다.
1. **Subscription** 필드에서 `$subscription`을 선택합니다.
1. **Resource Group** 필드에서 `$resourceGroup`을 선택합니다.
1. 리소스에 맞는 **Namespace**를 선택합니다(예: `Microsoft.Compute/virtualMachines`).

이제 구독을 변경하면 리소스 그룹 드롭다운이 자동으로 업데이트되고, 리소스 그룹을 변경하면 리소스 이름 드롭다운이 업데이트됩니다.

**Dimensions**와 **Dimension Values**도 같은 방식으로 연쇄됩니다. 둘 다 구독, 리소스 그룹, 네임스페이스, 리소스, 메트릭 이름이 필요합니다. **Custom Namespace**는 선택 사항입니다. **Dimension Values**에는 차원 이름도 필요합니다. 값이 대시보드 시간 범위에 대해 쿼리되므로 차원 값 변수의 경우 **Refresh**를 **On time range change**로 설정합니다.

## Logs 변수 만들기

**Logs** 쿼리 유형을 사용하면 KQL 쿼리로 변수 값을 채울 수 있습니다. 쿼리는 값이 담긴 단일 열을 반환해야 합니다.

**Logs 변수를 만들려면 다음을 수행합니다.**

1. **Query Type**이 **Logs**로 설정된 새 변수를 만듭니다.
1. **Resource**(Log Analytics 작업 영역 또는 Application Insights 리소스)를 선택합니다.
1. 단일 열을 반환하는 KQL 쿼리를 입력합니다.

### Logs 변수 쿼리 예제

| 쿼리 | 반환값 |
| ----------------------------------------- | ------------------------------------- |
| `Heartbeat \| distinct Computer` | 가상 머신 이름 목록 |
| `Perf \| distinct ObjectName` | 성능 객체 이름 목록 |
| `AzureActivity \| distinct ResourceGroup` | 활동이 있는 리소스 그룹 목록 |
| `AppRequests \| distinct Name` | 애플리케이션 요청 이름 목록 |

Logs 쿼리에서 다른 변수를 참조할 수 있습니다.

```kusto
workspace("$workspace").Heartbeat | distinct Computer
```

```kusto
workspace("$workspace").Perf
| where ObjectName == "$object"
| distinct CounterName
```

## 변수 새로 고침 옵션

**Refresh** 옵션을 설정하여 변수가 새로 고쳐지는 시점을 제어합니다.

| 옵션 | 동작 |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| **On dashboard load** | 대시보드가 로드될 때마다 변수가 새로 고쳐집니다. 자주 변경되지 않는 데이터에 가장 적합합니다. |
| **On time range change** | 대시보드 시간 범위가 변경될 때 변수가 새로 고쳐집니다. 시간에 민감한 쿼리에 사용합니다. |

변수가 많거나 쿼리가 복잡한 대시보드에서는 **On dashboard load**를 사용하여 성능을 개선합니다.

## 쿼리에서 변수 사용하기

템플릿 변수를 만든 후 `$` 접두사로 참조하여 Azure Monitor 쿼리에서 사용할 수 있습니다.

### Metrics 쿼리 예제

Metrics 쿼리에서 리소스 선택기 필드의 변수를 선택합니다.

- **Subscription**: `$subscription`
- **Resource Group**: `$resourceGroup`
- **Resource Name**: `$resource`

### Logs 쿼리 예제

KQL 쿼리에서 변수를 직접 참조합니다.

```kusto
Perf
| where ObjectName == "$object" and CounterName == "$metric"
| where TimeGenerated >= $__timeFrom() and TimeGenerated <= $__timeTo()
| where $__contains(Computer, $computer)
| summarize avg(CounterValue) by bin(TimeGenerated, $__interval), Computer
| order by TimeGenerated asc
```

## 다중 값 변수

**Resource Groups**와 **Resource Names** 변수에 대해 **Multi-value** 선택을 활성화할 수 있습니다. Metrics 쿼리에서 다중 값 변수를 사용할 때 선택한 모든 리소스는 다음을 충족해야 합니다.

- 같은 구독에 속해야 합니다.
- 같은 Azure 리전에 있어야 합니다.
- 같은 리소스 유형(네임스페이스)이어야 합니다.

!!! note

    다중 값 변수를 다른 변수 쿼리의 매개변수로 사용하면(예: 메트릭 이름을 가져올 때) 처음 선택한 값만 사용됩니다. 첫 번째 리소스 그룹과 리소스 이름 조합이 유효한지 확인하세요.

## 템플릿 변수 문제 해결

템플릿 변수에 문제가 발생하면 다음 해결 방법을 시도하세요. 추가 문제 해결은 [Azure Monitor 문제 해결 가이드](../troubleshooting/index.md#template-variable-errors)를 참고하세요.

### 변수가 값을 반환하지 않음

- Azure Monitor 데이터 소스가 올바르게 설정되어 있고 Azure에 연결할 수 있는지 확인합니다.
- 자격 증명에 요청한 리소스를 나열할 수 있는 적절한 권한이 있는지 확인합니다.
- 계단식 변수의 경우 상위 변수에 유효한 선택이 있는지 확인합니다.

### 변수 값이 오래됨

- **Refresh** 설정을 확인하고 필요하면 조정합니다.
- 변수 드롭다운 옆의 새로 고침 아이콘을 클릭하여 수동으로 새로 고칩니다.

### Grafana 업그레이드 후 변수가 작동하지 않음

Grafana를 업그레이드한 후 템플릿 변수가 `Properties found in series but missing valueProp and textProp` 같은 오류를 반환하면 일반적으로 특정 버전의 버그를 나타냅니다. 사용 중인 Grafana 버전의 최신 패치 릴리스로 업데이트하세요. Grafana Cloud의 경우 **stable** 릴리스 채널을 사용하고 있는지 확인합니다. 자세한 해결 방법은 [템플릿 변수 오류](../troubleshooting/index.md#template-variable-errors)를 참고하세요.

### 쿼리에서 다중 값 선택이 작동하지 않음

- 리소스가 요구 사항(같은 구독, 리전, 유형)을 충족하는지 확인합니다.
- Logs 쿼리의 경우 `$__contains()` 매크로를 사용하여 다중 값 변수를 올바르게 처리합니다.
