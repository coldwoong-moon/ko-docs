<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# No Data 및 Error 상태

Grafana 경보는 경보 규칙을 평가할 때의 일반적인 시나리오를 처리하기 위해 **No Data**와 **Error** 상태를 구현하며, 이러한 상태의 동작을 수정할 수 있습니다.

경보 인스턴스는 다음과 같은 특수 상태로 전환될 수 있습니다.

- [No Data 상태](#no-data-state)는 경보 규칙 쿼리가 성공적으로 실행되지만 데이터 포인트를 반환하지 않을 때 발생합니다.
- [Error 상태](#error-state)는 경보 규칙이 하나 이상의 쿼리를 성공적으로 평가하지 못할 때 발생합니다.

!!! note

    No Data와 Error 상태는 Grafana 관리형 경보 규칙에서만 지원됩니다.

!!! tip

    **Error**, **No Data**, **오래된** 경보 시나리오를 처리하는 일반적인 예제와 실용적인 지침은 [연결 오류 처리하기](https://grafana.com/docs/grafana/latest/alerting/guides/connectivity-errors/)와 [누락된 데이터 처리하기](https://grafana.com/docs/grafana/latest/alerting/guides/missing-data/) 가이드를 참고하세요.

## `Error` 상태 {#error-state}

**Error** 상태는 경보 규칙이 하나 이상의 쿼리를 성공적으로 평가하지 못할 때 트리거됩니다.

이는 평가 타임아웃(기본값: `30s`)이나 데이터 소스를 쿼리할 때의 반복된 실패(기본값: `3`)로 인해 발생할 수 있습니다. [`evaluation_timeout`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#evaluation_timeout)과 [`max_attempts`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#max_attempts) 옵션이 이러한 설정을 제어합니다.

**Error** 상태는 [대기 기간](index.md#pending-period)을 따릅니다. 경보 인스턴스는 `Normal → Pending → Error`로 전환됩니다. **Pending** 상태를 건너뛰고 즉시 **Error**로 들어가려면 대기 기간을 `0`으로 설정합니다.

경보 인스턴스가 **Error** 상태로 들어가면 Grafana는 기본적으로 새 [`DatasourceError` 경보](#no-data-and-error-alerts)를 트리거합니다. [`No Data` 또는 `Error` 상태 수정하기](#modify-the-no-data-or-error-state)에서 경보 규칙의 원하는 결과에 따라 이 동작을 제어할 수 있습니다.

## `No Data` 상태 {#no-data-state}

**No Data** 상태는 경보 규칙 쿼리가 성공적으로 실행되지만 데이터 포인트를 전혀 반환하지 않을 때 발생합니다.

**No Data** 상태는 [대기 기간](index.md#pending-period)을 따릅니다. 경보 인스턴스는 `Normal → Pending → No Data`로 전환됩니다. **Pending** 상태를 건너뛰고 즉시 **No Data**로 들어가려면 대기 기간을 `0`으로 설정합니다.

경보 인스턴스가 **No Data** 상태로 들어가면 Grafana는 기본적으로 새 [`DatasourceNoData` 경보](#no-data-and-error-alerts)를 트리거합니다. [`No Data` 또는 `Error` 상태 수정하기](#modify-the-no-data-or-error-state)에서 경보 규칙의 원하는 결과에 따라 이 동작을 제어할 수 있습니다.

## `No Data` 또는 `Error` 상태 수정하기 {#modify-the-no-data-or-error-state}

[그림: 경보 규칙 양식의 데이터 없음 및 오류 처리 설정 섹션 스크린샷](https://grafana.com/media/docs/alerting/screenshot-configure-no-and-error-handling.png)

[데이터 없음 및 오류 처리 설정하기](../../alerting-rules/create-grafana-managed-rule.md#configure-no-data-and-error-handling)에서 평가가 데이터를 반환하지 않거나 모든 값이 null일 때의 동작을 설정할 수 있습니다.

- **Set No Data state**(기본값)

    대기 기간이 `0`이면 경보 인스턴스는 즉시 **No Data**로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 데이터를 반환하지 않으면 **No Data**로 전환됩니다.

    **No Data** 상태로 들어가면 경보 규칙은 경보 규칙 이름, UID, 데이터 소스 UID의 레이블이 있는 새 `DatasourceNoData` 경보 인스턴스를 만듭니다.

- **Set Alerting state**

    대기 기간이 `0`이면 경보 인스턴스는 즉시 **Alerting**으로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 데이터를 반환하지 않거나 임계값을 위반하면 **Alerting**으로 전환됩니다.

- **Set Normal state**

    경보 인스턴스는 즉시 **Normal** 상태로 전환됩니다.

- **Keep last state**

    경보 인스턴스는 현재 상태를 유지합니다.

평가가 오류나 타임아웃을 반환할 때의 동작도 설정할 수 있습니다.

- **Set Error state**(기본값)

    대기 기간이 `0`이면 경보 인스턴스는 즉시 **Error**로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 오류를 반환하면 **Error**로 전환됩니다.

    **Error** 상태로 들어가면 경보 규칙은 경보 규칙 이름, UID, 데이터 소스 UID의 레이블이 있는 새 `DatasourceError` 경보 인스턴스를 만듭니다.

- **Set Alerting state**

    대기 기간이 `0`이면 경보 인스턴스는 즉시 **Alerting**으로 전환됩니다. 그렇지 않으면 **Pending** 상태로 전환된 다음, 대기 기간이 지나고 마지막 평가가 오류를 반환하거나 임계값을 위반하면 **Alerting**으로 전환됩니다.

- **Set Normal state**

    경보 인스턴스는 즉시 **Normal** 상태로 전환됩니다.

- **Keep last state**

    경보 인스턴스는 현재 상태를 유지합니다.

**No Data** 또는 **Error** 동작을 **Alerting** 또는 **Normal** 상태로 설정하도록 구성하면 Grafana는 알림의 `Values` 아래에 안정적인 필드 집합을 유지하려고 시도합니다. 쿼리가 데이터를 반환하지 않거나 오류를 반환하면 Grafana는 `Values`에서 마지막으로 알려진 필드 집합을 재사용하지만 측정된 값 대신 `-1`을 사용합니다.

### 마지막 상태 유지하기

"Keep Last State" 옵션은 일시적인 데이터 소스 문제를 완화하여 경보가 의도치 않게 발생, 해결, 재발생하는 것을 방지하는 데 도움이 됩니다.

하지만 엄격한 모니터링이 중요한 상황에서는 "Keep Last State" 옵션에만 의존하는 것이 적절하지 않을 수 있습니다. 대신 대안을 사용하거나 추가 경보 규칙을 구현하여 장기간의 데이터 소스 중단 문제가 감지되도록 하는 것을 고려하세요.

### `No Data`와 `Error` 경보 {#no-data-and-error-alerts}

경보 규칙 평가 결과가 `No Data` 또는 `Error` 상태이면 Grafana 경보는 다음 추가 레이블이 있는 새 경보 인스턴스를 만듭니다.

- `alertname`: 상태에 따라 `DatasourceNoData` 또는 `DatasourceError`입니다.
- `datasource_uid`: 상태를 유발한 데이터 소스의 UID입니다.
- `rulename`: 경보를 발생시킨 경보 규칙의 이름입니다.

`DatasourceNoData`와 `DatasourceError` 경보 인스턴스는 원래 경보 인스턴스와 독립적입니다. 레이블이 다르므로 원래 경보에 적용된 기존 사일런스, 음소거 시간, 알림 정책이 적용되지 않을 수 있습니다.

사일런스 추가, 알림 정책을 통한 라우팅 등의 작업을 레이블로 적용하여 일반 경보처럼 이러한 경보를 관리할 수 있습니다.

경보 규칙이 알림 정책을 사용하지 않고 선택한 수신 지점으로 알림을 직접 보내도록 설정되어 있으면 `DatasourceNoData`와 `DatasourceError` 경보도 해당 수신 지점으로 전송됩니다. 음소거나 그룹화 같은 경보 규칙에 정의된 추가 알림 설정은 유지됩니다.

### `No Data` 또는 `Error` 경보 줄이기

받는 **No Data** 또는 **Error** 상태 경보의 수를 최소화하려면 다음을 시도하세요.

1. **Keep last state** 옵션을 사용합니다. 자세한 내용은 아래 절을 참고하세요. 이 옵션을 사용하면 사용할 수 있는 데이터가 없을 때 경보가 **No Data** 상태로 전환되지 않고 마지막으로 알려진 상태를 유지합니다.
1. **No Data** 경보의 경우 쿼리의 시간 범위를 확장하여 경보 규칙을 최적화할 수 있습니다. 하지만 시간 범위가 너무 크면 쿼리 성능에 영향을 주고 타임아웃으로 인한 오류가 발생할 수 있습니다.

    **Error** 상태로 이어지는 타임아웃을 최소화하려면 시간 범위를 줄여 평가 주기마다 더 적은 데이터를 요청하세요.

1. [대기 기간](index.md#pending-period)을 늘리는 것을 고려하세요. **No Data**와 **Error** 상태는 대기 기간을 따르므로 기간이 길수록 일시적인 문제에 대한 `DatasourceNoData`와 `DatasourceError` 알림을 억제할 수 있습니다.

1. **Error** 경보로 인한 여러 알림을 줄이려면 `alertname=DatasourceError`로 관련된 모든 경보를 처리하는 [알림 정책](../notifications/notification-policies.md)을 정의하고, `datasource_uid` 레이블을 사용하여 같은 데이터 소스의 오류를 필터링하고 그룹화합니다.

1. [평가 타임아웃](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#evaluation_timeout)(기본값: `30s`)이나 [재시도 메커니즘(`max_attempts`)](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#max_attempts) 설정을 변경합니다. 모든 경보 규칙의 성능에 영향을 줄 수 있고 타임아웃이 너무 길면 평가가 누락될 수 있으므로 최후의 수단으로 사용해야 합니다. Grafana Cloud의 경우 [Cloud Portal](https://grafana.com/docs/grafana-cloud/account-management/support/#grafana-cloud-support-options)에서 지원 티켓을 여세요.

    !!! tip

        **Error**, **No Data**, **오래된** 경보 시나리오를 처리하는 일반적인 예제와 실용적인 지침은 [연결 오류 처리하기](https://grafana.com/docs/grafana/latest/alerting/guides/connectivity-errors/)와 [누락된 데이터 처리하기](https://grafana.com/docs/grafana/latest/alerting/guides/missing-data/) 가이드를 참고하세요.

## 문제 해결을 위한 `grafana_state_reason` {#grafana_state_reason-for-troubleshooting}

경우에 따라 경보 인스턴스가 모두에게 즉시 명확하지 않은 상태일 수 있습니다. 예를 들면 다음과 같습니다.

- "데이터 없음" 처리가 `No Data` 이외의 상태로 전환하도록 설정된 경우.
- "오류" 처리가 `Error` 이외의 상태로 전환하도록 설정된 경우.
- 경보 규칙이 삭제, 일시 중지되거나 경우에 따라 업데이트되면 경보 인스턴스도 `Normal` 상태로 전환됩니다.
- `Alerting` 상태의 [오래된 경보 인스턴스](stale-alert-instances.md)는 시리즈가 사라지면 `Normal` 상태로 전환됩니다.

이러한 상황에서는 평가 상태가 경보 상태와 다를 수 있으며, 알림을 받을 때 해당 상태인 이유를 이해해야 할 수 있습니다.

이러한 상황에는 경보 인스턴스가 현재 상태로 전환된 이유를 설명하는 `grafana_state_reason` 어노테이션이 포함됩니다. 예를 들면 다음과 같습니다.

- "데이터 없음" 또는 "오류" 처리가 `Normal` 상태로 전환되면 `grafana_state_reason` 어노테이션이 각각 **No Data** 또는 **Error** 값으로 포함됩니다.
- 경보 규칙이 삭제되거나 일시 중지되면 `grafana_state_reason`은 **Paused** 또는 **RuleDeleted**로 설정됩니다. 일부 업데이트의 경우 **Updated**로 설정됩니다.
- `Normal` 상태의 [오래된 경보 인스턴스](stale-alert-instances.md)에는 값이 **MissingSeries**인 `grafana_state_reason` 어노테이션이 포함됩니다.
