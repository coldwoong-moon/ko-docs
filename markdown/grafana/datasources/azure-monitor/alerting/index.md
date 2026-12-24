<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/azure-monitor/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Monitor 경보

Azure Monitor 데이터 소스는 [Grafana Alerting](../../../alerting/index.md)과 [Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)을 지원하므로 Azure 메트릭, 로그, 트레이스, 리소스 데이터를 기반으로 경보 규칙을 만들 수 있습니다. Azure 환경을 모니터링하고 특정 조건이 충족되면 알림을 받을 수 있습니다.

## 시작하기 전에

- Grafana에서 경보 규칙을 만들 수 있는 적절한 권한이 있는지 확인합니다.
- Azure Monitor 데이터 소스가 설정되어 있고 올바르게 작동하는지 확인합니다.
- [Grafana Alerting 개념](../../../alerting/fundamentals/index.md)을 숙지합니다.
- **중요**: 데이터 소스가 지원되는 인증 방법을 사용하는지 확인합니다. [인증 요구 사항](#authentication-requirements)을 참고하세요.

## 경보에 지원되는 쿼리 유형

모든 Azure Monitor 쿼리 유형은 경보와 기록 규칙을 지원합니다.

| 쿼리 유형 | 사용 사례 | 참고 |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------- |
| Metrics | Azure 리소스 메트릭에 대한 임계값 기반 경보 | 경보에 가장 적합합니다. 시계열 데이터를 반환합니다 |
| Logs | 로그 패턴, 오류 수, 임계값에 대한 경보 | KQL을 사용하여 데이터를 숫자 값으로 집계합니다 |
| Azure Resource Graph | 리소스 상태 또는 설정 변경에 대한 경보 | 개수 집계를 사용하여 숫자 데이터를 반환합니다 |
| Traces | 트레이스 데이터와 애플리케이션 성능에 대한 경보 | 집계를 사용하여 평가할 숫자 값을 반환합니다 |

!!! note

    경보 쿼리는 Grafana가 임계값과 비교하여 평가할 수 있는 숫자 데이터를 반환해야 합니다. 텍스트나 숫자가 아닌 데이터만 반환하는 쿼리는 경보에 직접 사용할 수 없습니다.

## 인증 요구 사항

경보와 기록 규칙은 사용자 컨텍스트 없이 백그라운드 프로세스로 실행됩니다. 즉, 서비스 수준 인증이 필요하며 모든 인증 방법에서 작동하지는 않습니다.

| 인증 방법 | 지원 여부 |
| ------------------------------------- | ------------------------------------- |
| App Registration(클라이언트 시크릿) | ✓ |
| App Registration(클라이언트 인증서) | ✓ |
| Managed Identity | ✓ |
| Workload Identity | ✓ |
| Current User | ✓(대체 서비스 자격 증명 사용) |

!!! note

    **Current User** 인증을 사용하는 경우 경보와 기록 규칙이 작동하려면 **대체 서비스 자격 증명**을 설정해야 합니다. 백그라운드 작업에서는 사용자 자격 증명을 사용할 수 없으므로 Grafana는 대신 대체 자격 증명을 사용합니다. 대체 자격 증명을 설정하는 방법에 대한 자세한 내용은 [데이터 소스 설정하기](../configure/index.md)를 참고하세요.

## 경보 규칙 만들기

Azure Monitor 데이터를 사용하여 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Define query and alert condition** 섹션에서 다음을 수행합니다.
    - Azure Monitor 데이터 소스를 선택합니다.
    - 쿼리를 설정합니다(예: CPU 사용량에 대한 Metrics 쿼리 또는 KQL을 사용하는 Logs 쿼리).
    - 쿼리가 여러 시리즈를 반환하면 **Reduce** 표현식을 추가합니다.
    - 경보 조건을 정의하는 **Threshold** 표현식을 추가합니다.
1. **Set evaluation behavior**를 설정합니다.
    - 폴더와 평가 그룹을 선택하거나 만듭니다.
    - 평가 간격(경보를 확인하는 빈도)을 설정합니다.
    - 대기 기간(경보가 발생하기 전에 조건이 참이어야 하는 기간)을 설정합니다.
1. 알림에 맥락을 제공하는 레이블과 어노테이션을 추가합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 예제: VM CPU 사용량 경보

이 예제는 가상 머신 CPU 사용량이 80%를 초과하면 발생하는 경보를 만듭니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Service**: Metrics
    - **Resource**: 가상 머신을 선택합니다
    - **Metric namespace**: `Microsoft.Compute/virtualMachines`
    - **Metric**: `Percentage CPU`
    - **Aggregation**: `Average`
1. 표현식을 추가합니다.
    - **Reduce**: Last(가장 최근의 데이터 포인트를 가져옴)
    - **Threshold**: Is above 80
1. 5분의 보류 기간을 두고 1분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 예제: 오류 로그 수 경보

이 예제는 KQL 쿼리를 사용하여 오류 로그가 임계값을 초과하면 경보를 보냅니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Service**: Logs
    - **Resource**: Log Analytics 작업 영역을 선택합니다
    - **Query**:

        ```kusto
        AppExceptions
        | where TimeGenerated > ago(5m)
        | summarize ErrorCount = count() by bin(TimeGenerated, 1m)
        ```

1. 표현식을 추가합니다.
    - **Reduce**: Max(해당 기간의 가장 높은 수를 가져옴)
    - **Threshold**: Is above 10
1. 5분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 예제: 리소스 수 경보

이 예제는 Azure Resource Graph를 사용하여 실행 중인 가상 머신 수가 임계값 아래로 떨어지면 경보를 보냅니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Service**: Azure Resource Graph
    - **Subscriptions**: 구독을 선택합니다
    - **Query**:

        ```kusto
        resources
        | where type == "microsoft.compute/virtualmachines"
        | where properties.extended.instanceView.powerState.displayStatus == "VM running"
        | summarize RunningVMs = count()
        ```

1. 표현식을 추가합니다.
    - **Reduce**: Last
    - **Threshold**: Is below 3
1. 5분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 모범 사례

Azure Monitor 데이터로 안정적이고 효율적인 경보를 만들려면 다음 권장 사항을 따르세요.

### 적절한 쿼리 간격 사용하기

- 경보 평가 간격을 Azure Monitor의 최소 데이터 해상도보다 크거나 같게 설정합니다.
- Azure Monitor Metrics는 일반적으로 최소 1분 단위입니다.
- 매우 짧은 간격(1분 미만)은 평가 타임아웃을 일으키거나 데이터 포인트를 놓칠 수 있으므로 피합니다.

### 여러 시리즈 축소하기

Azure Monitor 쿼리가 여러 시계열을 반환하는 경우(예: 여러 VM의 CPU 사용량) **Reduce** 표현식을 사용하여 집계합니다.

- **Last**: 가장 최근 값 사용
- **Mean**: 모든 시리즈의 평균
- **Max/Min**: 가장 높거나 낮은 값 사용
- **Sum**: 모든 시리즈의 합계

### Log Analytics 쿼리 최적화하기

경보에 사용되는 Logs 쿼리의 경우 다음을 따릅니다.

- `summarize`를 사용하여 데이터를 숫자 값으로 집계합니다.
- `ago()`나 `TimeGenerated`를 사용하여 적절한 시간 필터를 포함합니다.
- 큰 결과 집합을 반환하지 않도록 하고, 쿼리에서 데이터를 집계합니다.
- 경보 규칙에 사용하기 전에 Explore에서 쿼리를 테스트합니다.

### 데이터 없음 상태 처리하기

데이터가 반환되지 않을 때의 동작을 설정합니다.

1. 경보 규칙에서 **Configure no data and error handling**을 찾습니다.
1. 적절한 동작을 선택합니다.
    - **No Data**: 경보를 현재 상태로 유지
    - **Alerting**: 데이터 없음을 경보 조건으로 취급
    - **OK**: 데이터 없음을 정상 상태로 취급

### 경보를 만들기 전에 쿼리 테스트하기

경보를 만들기 전에 항상 쿼리가 예상한 데이터를 반환하는지 확인하세요.

1. **Explore**로 이동합니다.
1. Azure Monitor 데이터 소스를 선택합니다.
1. 경보에 사용하려는 쿼리를 실행합니다.
1. 데이터 형식과 값이 올바른지 확인합니다.
1. 쿼리가 임계값 평가에 적합한 숫자 데이터를 반환하는지 확인합니다.

## 문제 해결

Azure Monitor 경보가 예상대로 작동하지 않으면 다음 절을 사용하여 일반적인 문제를 진단하고 해결하세요.

### 경보가 발생하지 않음

- 데이터 소스가 지원되는 인증 방법을 사용하는지 확인합니다. Current User 인증을 사용하는 경우 대체 서비스 자격 증명이 설정되어 있는지 확인합니다.
- Explore에서 쿼리가 숫자 데이터를 반환하는지 확인합니다.
- 평가 간격이 데이터를 사용할 수 있게 될 만큼 충분한 시간을 주는지 확인합니다.
- 경보 UI에서 경보 규칙의 상태(health)와 오류 메시지를 검토합니다.

### 경보 평가 중 인증 오류

경보가 평가될 때 인증 오류가 표시되면 다음을 수행합니다.

- 데이터 소스가 App Registration, Managed Identity, Workload Identity 또는 대체 서비스 자격 증명이 있는 Current User로 설정되어 있는지 확인합니다.
- App Registration을 사용하는 경우 클라이언트 시크릿이 만료되지 않았는지 확인합니다.
- Current User를 사용하는 경우 대체 서비스 자격 증명이 설정되어 있고 유효한지 확인합니다.
- 서비스 주체에 Azure 리소스에 대한 적절한 권한이 있는지 확인합니다.

### 쿼리 타임아웃 오류

- **데이터 소스 타임아웃을 늘립니다.** 기본 타임아웃은 30초이지만 Azure Log Analytics 쿼리에는 최대 3분이 걸릴 수 있습니다. Azure Monitor 데이터 소스 설정을 열고 **Misc**로 스크롤하여 **Timeout**을 `300`으로 설정합니다. [쿼리 타임아웃](../configure/index.md#query-timeout)을 참고하세요.
- 복잡한 KQL 쿼리를 단순화합니다.
- Log Analytics 쿼리의 시간 범위를 줄입니다.
- 더 구체적인 필터를 추가하여 결과 집합을 좁힙니다.
- 경보 평가 간격이 쿼리 지속 시간을 수용할 만큼 충분히 긴지 확인합니다.

추가 문제 해결 도움말은 [Azure Monitor 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 추가 자료

- [Grafana Alerting 문서](../../../alerting/index.md)
- [경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)
- [Azure Monitor 쿼리 편집기](../query-editor/index.md)
- [Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)
