<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/guides/missing-data/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보에서 누락된 데이터 처리하기

대상이 메트릭 데이터 보고를 중지하여 발생하는 데이터 누락은 경보 문제를 해결할 때 가장 흔한 문제 중 하나일 수 있습니다. 클라우드 네이티브 환경에서는 항상 일어나는 일입니다. 수요에 맞춰 파드나 노드가 축소되거나 작업 전체가 조용히 사라집니다.

이런 일이 발생하면 경보가 발생하지 않으며 시스템이 보고를 중지했다는 사실을 알아차리지 못할 수 있습니다.

때로는 일부 인스턴스의 데이터가 없는 것일 뿐입니다. 또 다른 경우에는 대상 전체에 도달할 수 없는 연결 문제입니다.

이 가이드에서는 기본 데이터가 누락되는 다양한 시나리오를 다루고, 그러한 경우에 대응하도록 경보를 설계하는 방법을 보여 줍니다. 도달할 수 없는 호스트나 네트워크 장애 문제를 해결하고 있다면 [연결 오류 처리하기 문서](connectivity-errors.md)도 참고하세요.

## No Data와 Missing Series 비교

[연결 오류](connectivity-errors.md)와 비슷하게, 인스턴스가 데이터 보고를 중지하는 몇 가지 일반적인 원인이 있습니다.

- 호스트 비정상 종료: 시스템이 다운되고 Prometheus가 대상 스크레이프를 중지합니다.
- 일시적인 네트워크 장애: 간헐적인 스크레이프 실패로 데이터 공백이 생깁니다.
- 배포 변경: 폐기, Kubernetes 파드 축출 또는 리소스 축소.
- 임시 워크로드: 메트릭이 의도적으로 보고를 중지합니다.
- 그 밖의 원인.

가장 먼저 이해해야 할 것은 쿼리 실패(또는 연결 오류), *No Data*, *Missing Series*의 차이입니다.

경보 쿼리는 인스턴스, 파드, 리전 또는 레이블 조합마다 하나씩 여러 시계열을 반환하는 경우가 많습니다. 이를 **다차원 경보**라고 하며, 하나의 경보 규칙이 여러 경보 인스턴스(경보)를 트리거할 수 있다는 뜻입니다.

예를 들어 애플리케이션이 배포된 리전에서 초 단위 지연 시간을 보고하는 `http_request_latency_seconds`라는 기록된 메트릭을 생각해 보세요. 쿼리는 리전마다 시계열 하나(예: `region1`과 `region2`)를 반환하고 경보 인스턴스 두 개만 생성합니다. 이 시나리오에서는 다음을 경험할 수 있습니다.

- 경보 규칙 쿼리가 실패하면 **연결 오류**.
- 쿼리가 성공적으로 실행되지만 데이터를 전혀 반환하지 않으면 **No Data**.
- 이전에 데이터를 반환했던 하나 이상의 특정 시계열이 누락되었지만 다른 시계열은 여전히 데이터를 반환하면 **Missing Series**.

*No Data*와 *Missing Series* 두 경우 모두 쿼리는 기술적으로 여전히 "작동"하지만, 이러한 상황을 처리하도록 명시적으로 설정하지 않으면 경보가 발생하지 않습니다.

다음 표는 앞의 예제를 사용하여 두 시나리오를 보여 줍니다. 경보는 어떤 리전에서든 지연 시간이 2초를 초과하면 트리거됩니다. `avg_over_time(http_request_latency_seconds[5m]) > 2`.

**No Data 시나리오:** 쿼리가 어떤 시계열에 대해서도 데이터를 반환하지 않습니다.

| 시간 | region1 | region2 | 트리거된 경보 |
| :---- | :--------- | :--------- | :--------------------------- |
| 00:00 | 1.5s 🟢 | 1s 🟢 | ✅ 경보 없음 |
| 01:00 | No Data ⚠️ | No Data ⚠️ | ⚠️ 경보 없음(드러나지 않는 실패) |
| 02:00 | 1.4s 🟢 | 1s 🟢 | ✅ 경보 없음 |

**MissingSeries 시나리오:** 특정 시계열(`region2`)만 사라집니다.

| 시간 | region1 | region2 | 트리거된 경보 |
| :---- | :------ | :---------------- | :--------------------------- |
| 00:00 | 1.5s 🟢 | 1s 🟢 | ✅ 경보 없음 |
| 01:00 | 1.6s 🟢 | Missing Series ⚠️ | ⚠️ 경보 없음(드러나지 않는 실패) |
| 02:00 | 1.4s 🟢 | 1s 🟢 | ✅ 경보 없음 |

두 경우 모두 무언가가 조용히 고장 났습니다.

## Prometheus에서 누락된 데이터 감지하기

Prometheus는 쿼리가 데이터를 반환하지 않을 때 경보를 발생시키지 않습니다. 쿼리 오류와 마찬가지로 보고할 것이 없다고 가정할 뿐입니다. 명시적으로 확인하지 않는 한 누락된 데이터는 기존 경보를 트리거하지 않습니다.

Prometheus에서 누락된 데이터를 포착하는 일반적인 방법은 `absent_over_time` 함수를 사용하는 것입니다.

`absent_over_time(http_request_latency_seconds[5m]) == 1`

이 식은 `http_request_latency_seconds`의 모든 시계열이 5분 동안 없을 때 트리거되어, 메트릭 전체가 사라지는 *No Data* 사례를 포착합니다.

그러나 `absent_over_time()`은 레이블을 보존하지 않으므로 어떤 특정 시계열이 누락되었는지 감지할 수 없습니다. 경보는 어떤 시계열이 보고를 중지했는지 알려 주지 않고 쿼리가 데이터를 반환하지 않는다는 사실만 알려 줍니다.

리전이나 레이블별로 누락된 데이터를 확인하려면 다음과 같이 경보 쿼리에 레이블을 지정할 수 있습니다.

```promQL
# Detect missing data in region1
absent_over_time(http_request_latency_seconds{region="region1"}[5m]) == 1

# Detect missing data in region2
absent_over_time(http_request_latency_seconds{region="region2"}[5m]) == 1
```

하지만 이 방법은 확장성이 좋지 않습니다. 레이블 집합마다 하드코딩된 쿼리를 두는 것은 신뢰할 수 없으며, 인스턴스가 언제든지 나타나거나 사라질 수 있는 동적 클라우드 환경에서는 특히 그렇습니다.

특정 대상이 사라진 시점을 감지하는 방법은 아래의 **누락된 시계열의 경보 인스턴스 축출하기**를 참고하세요. Grafana가 이 경우를 처리하는 방식과 감지를 설정하는 방법을 자세히 설명합니다.

## Grafana 경보에서 No Data 문제 관리하기

Prometheus는 누락된 데이터를 감지하는 `absent_over_time()` 같은 함수를 제공하지만, Graphite, InfluxDB, PostgreSQL 등 Grafana 경보에서 사용할 수 있는 모든 데이터 소스가 비슷한 함수를 지원하는 것은 아닙니다.

이를 처리하기 위해 Grafana 경보는 내장 `No Data` 상태 로직을 구현하므로 `absent_*` 쿼리로 누락된 데이터를 감지할 필요가 없습니다. 대신 데이터가 반환되지 않을 때 경보가 어떻게 동작할지 경보 규칙 설정에서 지정할 수 있습니다.

오류 처리와 비슷하게 Grafana는 기본적으로 특별한 *No data* 경보를 트리거하며 이 동작을 제어할 수 있게 해 줍니다. [**Configure no data and error handling**](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md#modify-the-no-data-or-error-state)에서 **Alert state if no data or all values are null**을 클릭하고 다음 옵션 중 하나를 선택하세요.

- **No Data(기본값):** *No data*를 특정한 문제로 취급하여 새 `DatasourceNoData` 경보를 트리거합니다.
- **Alerting:** 데이터가 사라지면 기존의 각 경보 인스턴스를 `Alerting` 상태로 전환합니다.
- **Normal:** 누락된 데이터를 무시하고 모든 인스턴스를 `Normal` 상태로 전환합니다. 실험적 서비스, 산발적인 작업, 주기적인 보고서처럼 간헐적으로 데이터를 받는 경우에 유용합니다.
- **Keep Last State:** 데이터가 돌아올 때까지 경보를 이전 상태로 둡니다. 불안정한 익스포터나 노이즈가 많은 환경처럼 짧은 메트릭 공백이 정기적으로 발생하는 환경에서 흔히 사용됩니다.

    [그림: Grafana 경보의 `Configure no data handling` 옵션 스크린샷.](https://grafana.com/media/docs/alerting/alert-rule-configure-no-data.png)

### DatasourceNoData 알림 관리하기

Grafana는 [NoData 경보](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md#no-data-and-error-alerts)를 트리거할 때 원래 경보 인스턴스와 별개인 고유한 경보 인스턴스를 만듭니다. 이러한 경보는 다르게 동작합니다.

- 전용 `alertname: DatasourceNoData`를 사용합니다.
- 원래 경보 인스턴스의 모든 레이블을 상속하지는 않습니다.

이 때문에 `DatasourceNoData` 경보의 알림을 처리하려면 전용 구성이 필요할 수 있습니다. 일반적인 권장 사항은 [중복된 DatasourceError 경보 줄이기](connectivity-errors.md#reducing-notification-fatigue-from-datasourceerror-alerts)를 참고하세요. 비슷한 방법을 *NoData* 경보에도 적용할 수 있습니다.

## 누락된 시계열의 경보 인스턴스 축출하기

*MissingSeries*는 전체가 아니라 일부 시계열만 사라질 때 발생합니다. 이 경우는 미묘하지만 중요합니다.

Grafana는 두 번의 평가 간격 후에 누락된 시계열을 [**오래됨(stale)**](../fundamentals/alert-rule-evaluation/stale-alert-instances.md)으로 표시하고 경보 인스턴스 축출 과정을 트리거합니다. 내부에서는 다음과 같은 일이 일어납니다.

- 데이터가 누락된 경보 인스턴스는 두 번의 평가 간격 동안 마지막 상태를 유지합니다.
- 그 후에도 데이터가 여전히 누락되면 다음과 같이 됩니다.
    - Grafana가 `grafana_state_reason: MissingSeries` 어노테이션을 추가합니다.
    - 경보 인스턴스가 `Normal` 상태로 전환됩니다.
    - 경보가 이전에 발생 중이었다면 **해결 알림**이 전송됩니다.
    - **경보 인스턴스가** Grafana UI에서 **제거됩니다**.

경보 인스턴스가 오래된 상태가 되면 사라지기 전에 [경보 기록](../monitor-status/view-alert-state-history.md)에서 `Normal (Missing Series)`로 확인할 수 있습니다. 다음 표는 앞의 예제에서 축출 과정을 보여 줍니다.

| 시간 | region1 | region2 | 트리거된 경보 |
| :---- | :-------------------- | :----------------------------------- | :----------------------------------------------------------------------- |
| 00:00 | 1.5s 🟢 | 1s 🟢 | 🟢🟢 경보 없음 |
| 01:00 | 3s 🔴 <br> `Alerting` | 3s 🔴 <br> `Alerting` | 🔴🔴 두 리전 모두에 대해 경보 인스턴스가 트리거됨 |
| 02:00 | 1.6s 🟢 | `(MissingSeries)`⚠️ <br> `Alerting` ️ | 🟢🔴 Region2가 누락되었으며 상태가 유지됨. |
| 03:00 | 1.4s 🟢 | `(MissingSeries)` <br> `Normal` | 🟢🟢 `region2`가 해결되고 📩 알림이 전송되었으며 인스턴스가 축출됨. |
| 04:00 | 1.4s 🟢 | — | 🟢 경보 없음. `region2`가 축출됨. |

### MissingSeries가 No Data 동작과 다른 이유는 무엇인가요?

오토스케일링 그룹, 임시 파드, 스팟 인스턴스 같은 동적 환경에서는 시계열이 자연스럽게 생기고 사라집니다. **MissingSeries**는 보통 인프라나 배포의 변경을 나타냅니다.

기본적으로 **No Data**는 잠재적인 문제를 나타내기 위해 경보를 트리거합니다.

**MissingSeries**의 축출 과정은 파드나 인스턴스가 사라질 때 경보 플래핑을 방지하여 경보 노이즈를 줄이도록 설계되었습니다.

스케일 이벤트가 잦은 환경에서는 개별 인프라 신호보다 증상 기반 경보를 우선시하고, 개별 인스턴스를 명시적으로 추적해야 하는 경우가 아니라면 집계 경보를 사용하세요.

### MissingSeries 알림 처리하기

오래된 경보 인스턴스는 발생 상태(예: `Alerting`, `No Data`, `Error`)에서 `Normal`로 전환되면 **해결 알림**을 트리거합니다. 이때 [`grafana_state_reason` 어노테이션](../fundamentals/alert-rule-evaluation/nodata-and-error-states.md#grafana_state_reason-for-troubleshooting)이 **MissingSeries**로 설정되어, 경보가 복구로 해결된 것이 아니라 시계열 데이터가 누락되어 축출되었음을 나타냅니다.

이러한 알림을 인식하면 적절하게 처리하는 데 도움이 됩니다. 예를 들면 다음과 같습니다.

- `grafana_state_reason` 어노테이션을 표시하여 **MissingSeries** 경보를 명확하게 식별합니다.
- 또는 `grafana_state_reason` 어노테이션을 사용하여 이러한 경보를 다르게 처리합니다.

또한 이러한 알림을 검토하여 무언가 고장 났는지 또는 경보가 불필요했는지 확인하세요. 노이즈를 줄이려면 다음과 같이 하세요.

- 계획된 유지 관리나 롤아웃 중에는 경보를 사일런스하거나 음소거합니다.
- 생기고 사라질 것으로 예상되는 시계열에 대해 트리거되지 않도록 경보 규칙을 조정하고, 대신 집계된 경보를 사용합니다.

### Prometheus에서 누락된 시계열 감지하기

앞에서 `region`과 같은 특정 레이블의 누락된 데이터를 감지하는 방법을 예제로 살펴보았습니다.

```promQL
# Detect missing data in region1
absent_over_time(http_request_latency_seconds{region="region1"}[5m]) == 1

# Detect missing data in region2
absent_over_time(http_request_latency_seconds{region="region2"}[5m]) == 1
```

그러나 이 방법은 가능한 모든 `region` 값을 하드코딩해야 하므로 확장성이 좋지 않습니다.

대안으로 `present_over_time` 함수를 사용하여 누락된 시계열을 동적으로 감지하는 경보 규칙을 만들 수 있습니다.

```promQL
present_over_time(http_request_latency_seconds{}[24h])
unless
present_over_time(http_request_latency_seconds{}[10m])
```

또는 region과 같은 레이블로 그룹화하려면 다음과 같이 합니다.

```promQL
group(present_over_time(http_request_latency_seconds{}[24h])) by (region)
unless
group(present_over_time(http_request_latency_seconds{}[10m])) by (region)
```

이 쿼리는 지난 24시간 중 어느 시점에든 존재했지만 지난 10분 동안에는 존재하지 않은 리전(또는 다른 대상)을 찾습니다. 그러면 경보 규칙이 누락된 리전마다 경보 인스턴스를 트리거합니다. 모든 레이블이나 대상 차원에 동일한 기법을 적용할 수 있습니다.

## 결론

누락된 데이터가 항상 장애인 것은 아닙니다. 동적 환경에서 특정 대상이 보고를 중지할 때 흔히 나타나는 시나리오입니다.

Grafana 경보는 서로 다른 시나리오를 자동으로 처리합니다. 다음과 같이 생각하면 됩니다.

- `DatasourceNoData`와 `MissingSeries` 알림은 일반 경보처럼 동작하지 않으므로 이를 이해하세요.
- Grafana의 *No Data* 처리 옵션을 사용하여 쿼리가 아무것도 반환하지 않을 때 일어날 일을 정의하세요.
- *NoData*가 문제가 되지 않는다면 항상 데이터를 반환하도록 쿼리를 다시 작성하는 것을 고려하세요. 예를 들어 Prometheus에서 `your_metric_query OR on() vector(0)`을 사용하면 `your_metric_query`가 아무것도 반환하지 않을 때 `0`을 반환합니다.
- Prometheus에서 `absent_over_time()`이나 `present_over_time`을 사용하여 메트릭이나 대상이 사라지는 시점을 감지하세요.
- 스크레이프 지연으로 인해 데이터가 자주 누락된다면 데이터 지연을 고려하는 기법을 사용하세요.
    - 늦게 도착하는 데이터 포인트를 고려하여 실시간보다 약간 뒤처져 평가하도록 Grafana의 **Time Range** 쿼리 옵션을 조정하세요(예: **To**를 `now-1m`으로 설정).
    - Prometheus에서는 `last_over_time(metric_name[10m])`을 사용하여 지정된 시간 범위 안에서 가장 최근 샘플을 선택할 수 있습니다.
- 기본적으로 모든 인스턴스에 대해 경보를 보내지 마세요. 동적 환경에서는 누락된 개별 인스턴스가 사용자에게 직접 영향을 주지 않는 한 증상을 집계하여 경보를 보내는 것이 더 좋습니다.
- 사라지는 데이터로 인해 노이즈가 너무 많다면 경보를 조정하거나, `Keep Last State`를 사용하거나, 해당 경보를 다르게 라우팅하는 것을 고려하세요.
- 경보 쿼리 실패와 관련된 연결 문제는 함께 제공되는 가이드 [Grafana 경보에서 연결 오류 처리하기](connectivity-errors.md)를 참고하세요.
