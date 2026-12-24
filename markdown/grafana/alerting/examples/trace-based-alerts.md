<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/trace-based-alerts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이스 기반 경보 예제

메트릭은 대부분의 경보 시스템의 기반입니다. 보통 무언가 잘못되었다는 첫 번째 신호이지만, 장애가 *어디에서* 또는 *왜* 발생하는지를 항상 나타내지는 않습니다.

트레이스는 요청이 시스템을 통과하는 전체 경로를 보여 주어 이러한 공백을 메웁니다. 트레이스는 여러 서비스에 걸친 워크플로를 매핑하여 요청이 어디에서 느려지거나 실패하는지 나타냅니다.

[그림: 트레이스 보기](https://grafana.com/media/docs/alerting/screenshot-traces-visualization-11.5.png)

트레이스는 소요 시간과 오류를 특정 서비스와 스팬에 직접 보고하므로 영향을 받는 구성 요소와 서비스 범위를 찾는 데 도움이 됩니다. 이러한 추가 컨텍스트가 있으면 트레이싱 데이터에 대한 경보를 통해 **근본 원인을 더 빠르게 식별**할 수 있습니다.

두 가지 주요 방법으로 Grafana 경보에서 트레이스 기반 경보를 만들 수 있습니다.

- 트레이싱 데이터에서 생성된 메트릭 쿼리하기.
- Grafana Tempo에서 사용할 수 있는 트레이스용 쿼리 언어인 TraceQL 사용하기.

이 가이드에서는 Grafana에서 **트레이스 기반 경보**를 설정하는 입문 예제와 여러 방법을 제공합니다. 트레이싱 데이터는 일반적으로 **OpenTelemetry(OTel)** 계측을 사용하여 수집됩니다. OTel을 사용하면 다양한 애플리케이션과 환경의 트레이스 데이터를 Grafana에 통합할 수 있습니다.

## 스팬 메트릭에 대한 경보

OpenTelemetry는 트레이싱 데이터를 Prometheus 방식의 메트릭으로 변환하는 프로세서를 제공합니다.

**서비스 그래프**와 **스팬 메트릭** 프로세서는 Alloy와 Tempo에서 트레이스로부터 Prometheus 메트릭을 생성하는 표준 옵션입니다. 샘플링된 스팬에서 비율, 오류, 소요 시간(RED) 메트릭을 생성할 수 있습니다.

그런 다음 트레이스에서 파생된 메트릭을 쿼리하는 경보 규칙을 만들 수 있습니다.

[그림: 트레이스가 있는데 왜 메트릭이 필요한가요?](https://grafana.com/media/docs/alerting/why-trace-based-metrics.png)

[서비스 그래프 메트릭](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/)은 서비스 간 통신과 종속성의 상태에 중점을 둡니다. 서비스 간 호출을 측정하여 Grafana가 서비스 토폴로지를 추론하는 데 도움을 줍니다. 그러나 두 서비스 간의 상호 작용만 측정하며 클라이언트 서비스의 내부 처리 시간은 포함하지 않습니다.

서비스 그래프 메트릭을 사용하여 네트워크 성능 저하나 서비스 메시 문제 같은 인프라 문제를 감지할 수 있습니다.

트레이스 기반 경보에는 [스팬 메트릭](https://grafana.com/docs/tempo/latest/metrics-from-traces/span-metrics/)을 사용하세요.

**스팬 메트릭**은 서비스 요청의 전체 처리 시간을 측정하여, 서비스 간 통신뿐 아니라 서비스 내부에서 일어나는 일도 포착합니다. 내부 처리와 다운스트림 호출 대기에 걸린 시간이 포함되므로 **서비스 성능에 대한 종단 간 모습**을 제공합니다.

스팬 메트릭을 만드는 방법에 따라 다음 스팬 메트릭이 생성됩니다.

| 스팬 메트릭 생성기 | 메트릭 이름 | Prometheus 메트릭 유형 | 설명 |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------- | :---------------------------- | :--------------------------- |
| [Alloy](https://grafana.com/docs/alloy/latest/reference/components/otelcol/otelcol.connector.spanmetrics/) 및 [OTEL 스팬 메트릭 커넥터](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/connector/spanmetricsconnector) | `traces_span_metrics_calls_total` | 카운터 | 스팬의 총수 |
| | `traces_span_metrics_duration_seconds` | 히스토그램(네이티브 또는 클래식) | 스팬의 소요 시간 |
| [Tempo](https://grafana.com/docs/tempo/latest/metrics-from-traces/span-metrics/span-metrics-metrics-generator/) 및 [Grafana Cloud Application Observability](https://grafana.com/docs/grafana-cloud/monitor-applications/application-observability/setup/metrics-labels/) | `traces_spanmetrics_calls_total` | 카운터 | 스팬의 총수 |
| | `traces_spanmetrics_latency` | 히스토그램(네이티브 또는 클래식) | 스팬의 소요 시간 |
| | `traces_spanmetrics_size_total` | 카운터 | 수집된 스팬의 총 크기 |

각 메트릭에는 기본적으로 `service`, `span_name`, `span_kind`, `status_code`, `status_message`, `job`, `instance` 레이블이 포함됩니다.

메트릭 생성기에서 히스토그램, 이그젬플러, 메트릭 차원, 기타 옵션을 설정하여 트레이스가 메트릭으로 변환되는 방식을 사용자 지정할 수 있습니다.

다음 예제에서는 이러한 옵션 중 하나나 다른 방법을 사용하여 스팬 메트릭이 이미 생성되었다고 가정합니다.

### 느린 스팬 작업 감지하기

이 예제에서는 서비스가 처리하는 작업이 느려지는 시점을 감지하는 경보 규칙을 정의하는 방법을 보여 줍니다.

쿼리를 살펴보기 전에 쿼리의 작동 방식을 결정하는 몇 가지 [트레이스 요소](https://grafana.com/docs/tempo/latest/introduction/trace-structure/)를 검토하면 유용합니다.

- 트레이스는 여러 스팬과 서비스를 통과하는 단일 요청이나 트랜잭션을 나타냅니다. 스팬은 서비스 안의 특정 작업을 가리킵니다.
- 각 스팬에는 작업 이름(`span_name`)과 소요 시간(메트릭 값)뿐 아니라 [스팬 상태](https://opentelemetry.io/docs/concepts/signals/traces/#span-status)(`status_code`)와 [스팬 종류](https://opentelemetry.io/docs/concepts/signals/traces/#span-kind)(`span_kind`) 같은 추가 필드가 포함됩니다.
- 서버 스팬은 요청의 수신 측에서 수행된 작업을 나타내고, 클라이언트 스팬은 응답을 기다리는 아웃바운드 호출(부모 스팬)을 나타냅니다(클라이언트 → 서버).

특정 서비스 안의 느린 인바운드 작업을 감지하려면 서버 스팬의 백분위수 지연 시간이 임계값을 초과하는 시점을 감지하는 경보 규칙을 정의할 수 있습니다. 예를 들면 다음과 같습니다.

*요청의 95%(오류 제외)가 2초보다 빠르게 완료되지 않는 경우를 감지합니다.*

#### 네이티브 히스토그램 사용하기

다음 PromQL 쿼리는 `traces_span_metrics_duration_seconds` 네이티브 히스토그램 메트릭을 사용하여 경보 규칙 쿼리를 정의합니다.

```promql
histogram_quantile(0.95,
 sum by (span_name) (
   rate(traces_span_metrics_duration_seconds{
     service_name="<SERVICE_NAME>",
     span_kind="SPAN_KIND_SERVER",
     status_code!="STATUS_CODE_ERROR"
   }[10m])
 )
) > 2
```

쿼리를 나누어 살펴보면 다음과 같습니다.

- `traces_span_metrics_duration_seconds`
    Alloy나 OTEL 컬렉터를 사용하여 스팬에서 생성된 네이티브 히스토그램입니다. 메트릭은 다음으로 필터링됩니다.
    - `service_name="<SERVICE_NAME>"`은 특정 서비스를 대상으로 합니다.
    - `span_kind="SPAN_KIND_SERVER"`는 인바운드 요청을 처리하는 스팬을 선택합니다.
    - `status_code!="STATUS_CODE_ERROR"`는 오류로 끝난 스팬을 제외합니다.

    *다른 스팬 메트릭 생성기를 사용하는 경우 `traces_spanmetrics_latency`를 쿼리해야 합니다.*

- `rate(...[10m])`
    히스토그램을 지난 10분 동안의 초당 히스토그램(해당 기간의 초당 스팬 분포)으로 변환합니다.
    이렇게 하면 시간 범위가 명시적이 되고 `histogram_*` 함수를 사용하여 지난 10분 동안의 지연 시간을 계산할 수 있습니다.
- `sum by (span_name)( … )`
    같은 `span_name`을 공유하는 모든 시계열을 병합합니다. 그러면 스팬 이름(작업)마다 경보 인스턴스 하나를 생성하는 [다차원 경보](multi-dimensional-alerts.md)가 만들어집니다.
- `histogram_quantile(0.95, ...)`
    rate를 적용한 후 히스토그램에서 p95 지연 시간을 계산합니다.
    쿼리는 **즉시 Prometheus 쿼리**로 실행되어 10분 시간 범위에 대한 단일 값을 반환합니다.
- `> 2`
    임계값 조건을 정의합니다. p95 지연 시간이 2초를 초과하는 시계열만 반환합니다.
    또는 다음 스크린샷과 같이 UI에서 이 임계값을 Grafana 경보 표현식으로 설정할 수 있습니다.

    [그림: 스팬 메트릭을 쿼리하고 임계값 표현식을 사용하는 경보 규칙](https://grafana.com/media/docs/alerting/trace-based-alertrule-screenshot.png)

#### 클래식 히스토그램 사용하기

네이티브 히스토그램은 Prometheus v3.8.0부터 안정화되었습니다. 따라서 스팬 메트릭 생성기가 지연 시간 스팬 메트릭으로 클래식 히스토그램(`traces_span_metrics_duration_seconds` 또는 `traces_spanmetrics_latency`)을 만들 수 있습니다.

클래식 히스토그램을 사용하면 메트릭은 같지만 메트릭 형식이 달라집니다. 클래식 히스토그램은 고정된 버킷이 있는 히스토그램을 나타내며 세 가지 메트릭을 노출합니다.

- `_bucket`: 관측값의 누적 버킷.
- `_sum`: 모든 관측값의 총합.
- `_count`: 관측값의 개수.

백분위수, 특히 특정 임계값(예: `` `2s` ``)을 초과하는 백분위수를 정확하게 계산하려면 다음과 같이 명시적 버킷으로 클래식 히스토그램을 설정해야 합니다.

```shell
["100ms", "250ms", "1s", "2s", "5s"]
```

`otelcol.connector.spanmetrics`는 [`explicit` 블록](https://grafana.com/docs/alloy/latest/reference/components/otelcol/otelcol.connector.spanmetrics/#explicit)을 사용하여 버킷을 설정할 수 있습니다. Tempo의 메트릭 생성기는 [`span_metrics.histogram_buckets` 설정](https://grafana.com/docs/tempo/latest/configuration/#metrics-generator)을 지정할 수 있습니다.

클래식 히스토그램에 해당하는 PromQL은 다음과 같습니다.

```promql
histogram_quantile(0.95,
 sum by (span_name, le) (
   rate(traces_span_metrics_duration_seconds_bucket{
     service_name="<SERVICE_NAME>",
     span_kind="SPAN_KIND_SERVER",
     status_code!="STATUS_CODE_ERROR"
   }[10m])
 )
) > 2
```

네이티브 히스토그램 예제와 비교한 주요 차이점은 다음과 같습니다.

- 원하는 임계값(예: `2s`)과 일치하는 히스토그램 버킷을 설정해야 합니다.
- 기본 메트릭이 아니라 `_bucket` 메트릭을 쿼리해야 합니다.
- `histogram_quantile` 계산을 위해 `sum by (…)` 그룹화에 `le`를 포함해야 합니다.

나머지는 모두 동일합니다.

!!! note

    이 예제의 경보 규칙은 고유한 스팬 이름마다 경보 인스턴스 하나가 있는 [다차원 경보](multi-dimensional-alerts.md)를 만듭니다.

    `/product/1234` 같은 동적 스팬 라우트는 고유한 스팬마다 별도의 메트릭 차원과 경보를 만들 수 있으며, 양이 많으면 메트릭 비용과 성능에 큰 영향을 줄 수 있습니다.

    카디널리티가 높은 데이터를 방지하려면 [`http.route`](https://opentelemetry.io/docs/specs/semconv/registry/attributes/http/)와 [`url.template`](https://opentelemetry.io/docs/specs/semconv/registry/attributes/url/) 같은 시맨틱 어트리뷰트를 사용하여 동적 라우트를 `/product/{id}`처럼 정규화하고, 차원을 `service_name`, `status_code`, `http_method` 같은 카디널리티가 낮은 필드로 제한하세요.

### 높은 오류율 감지하기

이 예제에서는 작업의 오류율이 20%를 초과하는 시점을 감지하는 경보 규칙을 정의합니다. 이 오류율 경보를 사용하여 5xx 응답이나 내부 장애 같은 요청 오류의 증가를 식별할 수 있습니다.

다음 쿼리는 각 서비스와 작업에 대해 실패한 서버 스팬의 비율을 계산합니다.

```promql
(
  sum by (service, span_name) (
    rate(traces_span_metrics_calls_total{
      span_kind="SPAN_KIND_SERVER",
      status_code="STATUS_CODE_ERROR"
    }[10m])
  )
/
  sum by (service, span_name) (
    rate(traces_span_metrics_calls_total{
      span_kind="SPAN_KIND_SERVER"
    }[10m])
  )
) > 0.2
```

쿼리를 나누어 살펴보면 다음과 같습니다

- `traces_span_metrics_calls_total`
    완료된 스팬 작업 수를 추적하는, 스팬에서 생성된 카운터 메트릭입니다.
    - `span_kind="SPAN_KIND_SERVER"`는 인바운드 요청을 처리하는 스팬을 선택합니다.
    - `status_code="STATUS_CODE_ERROR"`는 오류로 끝난 스팬만 선택합니다.
    - 분모에서 `status_code` 필터를 생략하면 모든 스팬이 포함되어 전체 스팬 수가 반환됩니다.

    *메트릭 생성기가 대신 `traces_spanmetrics_calls_total` 메트릭을 만드는지 확인하고 메트릭 이름을 조정하세요.*

- `rate(...[10m])`
    누적 히스토그램을 지난 10분 동안의 초당 히스토그램(해당 기간의 초당 스팬 분포)으로 변환합니다.
    이렇게 하면 시간 범위가 명시적이 되고 지난 10분 동안의 카운터를 계산할 수 있습니다.
- `sum by (service, span_name)( … )`
    서비스와 작업별로 집계하여 `(service, span_name)` 조합마다 경보 인스턴스 하나를 만듭니다.
    이는 모든 서비스에 적용되는 [다차원 경보](multi-dimensional-alerts.md)로, 어떤 서비스와 해당 작업이 실패하고 있는지 식별하는 데 도움이 됩니다.
- `sum by () (...) / sum by () (...)`
    실패한 스팬을 전체 스팬으로 나누어 작업별 오류율을 계산합니다.
    결과는 `0`과 `1,` 사이의 비율이며, `1`은 모든 작업이 실패했음을 의미합니다.
    쿼리는 **즉시 Prometheus 쿼리**로 실행되어 10분 시간 범위에 대한 단일 값을 반환합니다.
- `> 0.2`
    임계값 조건을 정의합니다. 오류율이 스팬의 20%보다 높은 시계열만 반환합니다.
    또는 UI에서 이 임계값을 Grafana 경보 표현식으로 설정할 수 있습니다.

### 트래픽 가드레일 활성화하기

트래픽이 매우 적으면 느리거나 실패한 요청 하나만으로도 경보가 트리거될 수 있습니다.

트래픽이 적은 기간에 이러한 유형의 거짓 양성을 피하려면 경보 규칙 쿼리에 **최소 트래픽 조건**을 포함할 수 있습니다. 예를 들면 다음과 같습니다.

```promql
sum by (service, span_name)(
  increase(traces_span_metrics_calls_total{
    span_kind="SPAN_KIND_SERVER"
  }[10m])
) > 300
```

이 쿼리는 10분 동안 300개를 초과하는 요청을 처리한 스팬만 반환합니다.

이러한 최소 트래픽 수준은 거짓 양성을 방지하는 데 도움이 되며, 경보가 트리거되기 전에 충분한 수의 스팬을 평가하도록 보장합니다.

이 트래픽 조건을 **오류율** 쿼리와 결합하여 두 조건이 모두 충족될 때만 경보가 발생하도록 할 수 있습니다.

```promql
((
  sum by (service, span_name) (
    rate(traces_span_metrics_calls_total{
      span_kind="SPAN_KIND_SERVER",
      status_code="STATUS_CODE_ERROR"
    }[10m])
  )
/
  sum by (service, span_name) (
    rate(traces_span_metrics_calls_total{
      span_kind="SPAN_KIND_SERVER"
    }[10m])
  )
) > 0.2)
and
(
    sum by (service, span_name)(
    increase(traces_span_metrics_calls_total{
      span_kind="SPAN_KIND_SERVER"
    }[10m])
) > 300 )

```

특정 스팬에 대해 다음과 같은 경우 경보가 발생합니다.

- 지난 10분 동안 **오류율이 20%를 초과**하는 경우.
- 지난 10분 동안 스팬이 **300개 이상의 요청을 처리**한 경우.

**또는** 경보를 별도의 쿼리로 나누고 수학 표현식을 임계값으로 사용하여 결합할 수 있습니다. 아래 예제에서 `$ErrorRateCondition`은 오류율 쿼리의 Grafana 참조이고, `$TrafficCondition`은 트래픽 쿼리의 참조입니다.

[그림: 두 쿼리를 기반으로 한 임계값이 있는 경보 규칙](https://grafana.com/media/docs/alerting/traffic-guardrail-with-separate-queries.png)

이 경우 두 쿼리가 모두 같은 레이블로 그룹화되도록 해야 합니다.

이 방법의 장점은 독립적인 두 쿼리의 결과를 모두 관찰할 수 있다는 것입니다. 그런 다음 [`$values` 변수](../alerting-rules/templates/reference.md#values)를 통해 쿼리 결과에 접근하여 알림에 표시하거나 사용자 지정 레이블에 사용할 수 있습니다.

쿼리를 나누는 방법의 잠재적인 단점은 각 쿼리가 별도로 실행된다는 것입니다. 이는 백엔드 부하를 늘리고 쿼리 성능에 영향을 줄 수 있으며, 활성 경보가 많은 환경에서는 특히 그렇습니다.

이 트래픽 가드레일 패턴은 모든 경보 규칙에 적용할 수 있습니다.

## TraceQL 사용하기

TraceQL은 Grafana Tempo에서 트레이스를 검색하고 필터링하기 위한 쿼리 언어로, `PromQL` 및 `LogQL`과 비슷한 구문을 사용합니다.

TraceQL을 사용하면 트레이싱 데이터를 스팬 메트릭으로 변환하는 과정을 건너뛰고 원시 트레이스 데이터를 직접 쿼리할 수 있습니다. 트레이스 구조, 어트리뷰트 또는 리소스 메타데이터를 기반으로 더 유연하게 필터링할 수 있으며, 메트릭 생성을 기다리지 않으므로 문제를 더 빠르게 감지할 수 있습니다.

TraceQL이 모든 시나리오에 적합한 것은 아닙니다. 예를 들면 다음과 같습니다.

- **장기 분석에 부적합**
    트레이스 데이터는 메트릭보다 보존 기간이 훨씬 짧습니다. 과거 데이터를 모니터링하려면 핵심 트레이싱 데이터를 메트릭으로 변환하여 중요한 데이터가 지속되도록 하는 것이 좋습니다.
- **샘플링 후의 경보에 부적합**
    TraceQL은 Tempo에 실제로 저장된 트레이스만 쿼리할 수 있습니다. 샘플링으로 트레이스의 많은 부분이 삭제되면 TraceQL 기반 경보가 실제 문제를 놓칠 수 있습니다. 샘플링 전에 스팬 메트릭을 생성하는 방법에 대한 지침은 [샘플링 고려하기](#consider-sampling)를 참고하세요.

    !!! caution

        TraceQL 경보는 Grafana v12.1 이상에서 사용할 수 있으며 [비공개 미리 보기 기능](https://grafana.com/docs/release-life-cycle/)으로 지원됩니다.
        엔지니어링 및 온콜 지원은 제공되지 않습니다. SLA도 제공되지 않습니다.

        TraceQL은 트레이스 데이터에서 직접 문제를 탐색하고 감지하는 데 강력할 수 있지만, **TraceQL을 사용한 경보는 아직 프로덕션 환경에서 사용해서는 안 됩니다**. 현재는 테스트와 실험 용도로 사용하세요.

### 느린 스팬 작업 감지하기

다음 예제에서는 TraceQL을 사용하여 앞의 **느린 스팬 작업을 감지한 경보 규칙**을 다시 만드는 방법을 보여 줍니다.

다음 단계에 따라 경보를 만듭니다.

1. TraceQL 경보 활성화하기

    경보에서 TraceQL을 사용하려면 [Grafana 설정에서 실험적 **`tempoAlerting`** 기능 플래그](../../setup-grafana/configure-grafana/index.md#feature_toggles)를 활성화해야 합니다.

    Grafana Cloud를 사용하는 경우 지원팀에 문의하여 TraceQL 경보를 활성화하세요.

1. 경보 쿼리 설정하기

    경보 규칙에서 **Tempo** 데이터 소스를 선택한 다음 원래 PromQL 쿼리를 동등한 TraceQL 쿼리로 변환합니다.

    ```traceql
    {status != error && kind = server && .service.name = "<SERVICE_NAME>"}
    | quantile_over_time(duration, .95) by (name)
    ```

    이 쿼리는 특정 서비스에 대해 오류를 제외한 모든 서버 스팬의 **p95 지연 시간**을 계산하고 스팬 이름별로 그룹화합니다.

1. 시간 범위 설정하기

    현재 TraceQL 경보는 범위 쿼리만 지원합니다.
    시간 범위를 정의하려면 쿼리 시간 범위를 **지난 10분**으로 설정하세요.

    - From: `now-10m`
    - To: `now`

        [그림: TraceQL 경보 규칙의 시간 범위 설정](https://grafana.com/media/docs/alerting/traceql-alert-configure-time-range.png)

1. 리듀서 표현식을 추가합니다.

    범위 쿼리는 단일 값이 아니라 시계열 데이터를 반환합니다. 따라서 경보 규칙은 임계값과 비교하기 전에 시계열 데이터를 단일 숫자 값으로 **축약**해야 합니다.

    **Reduce** 표현식을 추가하여 쿼리 결과를 단일 값으로 변환합니다.

1. 임계값 조건을 설정합니다.

    p95 지연 시간이 2초를 초과할 때 발생하도록 **Threshold** 표현식을 만듭니다. **$B > 2**.

    [그림: TraceQL 쿼리의 리듀서와 임계값 표현식을 보여 주는 경보 규칙 설정](https://grafana.com/media/docs/alerting/traceql-alert-configure-threshold.png)

이 최종 경보는 스팬 메트릭 대신 원시 트레이스 데이터를 사용하여 특정 서비스의 서버 스팬 중 95%(오류 제외)가 완료되는 데 2초보다 오래 걸리는 시점을 감지합니다.

### 높은 오류율 감지하기

다음 예제에서는 TraceQL을 사용하여 앞의 **높은 오류율을 감지한 경보 규칙**을 다시 만드는 방법을 보여 줍니다.

!!! note

    단일 TraceQL 쿼리에서 오류율을 계산하려면 TraceQL 메트릭 쿼리 간의 산술 연산을 지원하는 Grafana Tempo v3.1 이상이 필요합니다.

다음 단계에 따라 경보를 만듭니다.

1. TraceQL 경보 활성화하기

    경보에서 TraceQL을 사용하려면 [Grafana 설정에서 실험적 **`tempoAlerting`** 기능 플래그](../../setup-grafana/configure-grafana/index.md#feature_toggles)를 활성화해야 합니다.

    Grafana Cloud를 사용하는 경우 지원팀에 문의하여 TraceQL 경보를 활성화하세요.

1. 경보 쿼리를 설정합니다.

    경보 규칙에서 **Tempo** 데이터 소스를 선택한 다음 아래 TraceQL 쿼리를 입력합니다.

    ```traceql
    ({status = error && kind = server} | rate() by (resource.service.name, name))
    /
    ({kind = server} | rate() by (resource.service.name, name))
    ```

    쿼리를 나누어 살펴보면 다음과 같습니다.

    - `{status = error && kind = server} | rate()`
        오류로 끝난 서버 스팬의 초당 비율을 계산합니다.
    - `{kind = server} | rate()`
        모든 서버 스팬의 초당 비율을 계산합니다. `status` 필터를 생략하면 모든 스팬이 포함되어 전체 값이 반환됩니다.
    - `by (resource.service.name, name)`
        결과를 서비스와 작업별로 그룹화하여 `(service, operation)` 조합마다 경보 인스턴스 하나를 만듭니다. 이는 모든 서비스에 적용되는 [다차원 경보](multi-dimensional-alerts.md)입니다.
    - `( … ) / ( … )`
        실패한 스팬을 전체 스팬으로 나누어 작업별 오류율을 계산합니다. 결과는 `0`과 `1` 사이의 비율이며, `1`은 모든 작업이 실패했음을 의미합니다.

    오류가 없는 작업은 시계열을 반환하지 않으므로 경보를 트리거하지 않습니다.

1. 시간 범위를 설정합니다.

    TraceQL 경보는 범위 쿼리만 지원하므로 쿼리 시간 범위를 **지난 10분**으로 설정합니다.

    - From: `now-10m`
    - To: `now`

1. 리듀서 표현식을 추가합니다.

    **Reduce** 표현식을 추가하여 쿼리가 반환한 시계열을 경보 인스턴스마다 단일 값으로 변환합니다.

1. 임계값 조건을 설정합니다.

    오류율이 20%를 초과할 때 발생하도록 **Threshold** 표현식을 만듭니다. **$B > 0.2**.

    [그림: TraceQL 오류율 쿼리의 리듀서와 임계값 표현식을 보여 주는 경보 규칙 설정](https://grafana.com/media/docs/alerting/traceql-error-rate-alert-configure-threshold.png)

이 최종 경보는 스팬 메트릭 대신 원시 트레이스 데이터를 사용하여 서비스 작업의 서버 스팬 중 20%를 초과하는 스팬이 오류로 끝나는 시점을 감지합니다.

### 트래픽 가드레일 활성화하기

다음 추가 예제에서는 TraceQL을 사용하여 앞의 **트래픽 가드레일** 조건을 다시 만드는 방법을 보여 줍니다.

1. 트래픽 쿼리를 추가하고 시간 범위를 지난 10분으로 설정합니다.

    두 번째 쿼리를 추가하고 **Tempo** 데이터 소스를 선택한 다음 아래 TraceQL 쿼리를 입력합니다.

    ```traceql
    {kind = server} | count_over_time() by (resource.service.name, name)
    ```

    이 쿼리는 쿼리 시간 범위 동안 각 서비스와 작업의 서버 스팬 수를 반환합니다. 두 쿼리는 모두 같은 레이블로 그룹화해야 합니다.

1. 각 TraceQL 쿼리에 **Reduce** 표현식을 추가합니다.
    - `TrafficPerSpan`: 트래픽 쿼리를 축약합니다.
    - `ErrorRate`: 오류율 쿼리의 표현식 이름을 바꿉니다.

1. 경보 조건을 설정합니다.

    **Threshold** 표현식을 두 조건을 결합하는 **Math** 표현식으로 바꾸고 경보 조건으로 설정합니다.

    ```
    $ErrorRate > 0.2 && $TrafficPerSpan > 300
    ```

이제 지난 10분 동안 **오류율이 20%를 초과**하고 작업이 **300개를 초과하는 요청을 처리**하면 경보가 발생합니다.

## 샘플링 고려하기 {#consider-sampling}

[샘플링](https://grafana.com/docs/tempo/latest/set-up-for-tracing/instrument-send/set-up-collector/tail-sampling/)은 비용 절감을 위해 수집되는 스팬의 양을 줄이는 데 사용되는 기법입니다. 결합하여 사용할 수 있는 두 가지 주요 전략이 있습니다.

- **헤드 샘플링**: 스팬을 기록할지 삭제할지를 트레이스가 시작될 때 결정합니다. 조건은 확률적으로(트레이스의 일정 비율) 또는 특정 작업을 필터링하여 설정할 수 있습니다.
- **테일 샘플링**: 트레이스가 완료된 후에 결정합니다. 이를 통해 느리거나 실패한 요청처럼 더 관심 있는 작업을 샘플링할 수 있습니다.

**헤드 샘플링**을 사용하는 경우 스팬 메트릭과 TraceQL 모두 전체 트레이스의 일부만 나타내므로 이에 대한 경보는 주의해서 설정해야 합니다.

**테일 샘플링**을 사용하는 경우 샘플링 결정이 내려지기 전에 스팬 메트릭을 생성하는 것이 중요합니다. [Grafana Cloud Adaptive Traces](https://grafana.com/docs/grafana-cloud/adaptive-telemetry/adaptive-traces/)는 이를 자동으로 처리합니다. Alloy나 OpenTelemetry Collector에서는 SpanMetrics 커넥터가 필터링이나 [테일 샘플링 프로세서](https://grafana.com/docs/alloy/latest/reference/components/otelcol/otelcol.processor.tail_sampling/)보다 먼저 실행되도록 하세요.

TraceQL은 Tempo에 저장된 트레이스만 쿼리합니다. 테일 샘플링이 실패하거나 느린 트레이스를 유지하면 저장된 트레이스에서 오류와 느린 요청이 과대 대표되므로, TraceQL로 계산한 오류율과 지연 시간 백분위수가 실제 트래픽보다 높게 나타납니다. 경보가 모든 트래픽을 반영해야 한다면 샘플링 전에 생성된 스팬 메트릭을 사용하세요.

## 추가 자료

관련 주제를 살펴보고 이 가이드의 예제를 확장하려면 다음 자료를 참고하세요.

- [트레이스 구조](https://grafana.com/docs/tempo/latest/introduction/trace-structure/): 트레이스와 스팬이 어떻게 구성되는지 알아봅니다.

- [Grafana Tempo 문서](https://grafana.com/docs/tempo/latest/): Grafana의 오픈 소스 트레이싱 백엔드에 대한 전체 레퍼런스입니다.

- [Tempo의 메트릭 생성기를 사용한 스팬 메트릭](https://grafana.com/docs/tempo/latest/metrics-from-traces/span-metrics/span-metrics-metrics-generator/): Tempo의 내장 메트릭 생성기로 트레이스에서 직접 스팬 메트릭을 생성합니다.

- [Grafana Alloy를 사용한 스팬 메트릭](https://grafana.com/docs/tempo/latest/metrics-from-traces/span-metrics/span-metrics-alloy/): OpenTelemetry(OTel) 트레이스에서 스팬 메트릭을 내보내도록 Alloy를 설정합니다.

- [다차원 경보](multi-dimensional-alerts.md): 이 예제처럼 경보 규칙마다 여러 경보 인스턴스를 트리거하는 방법을 알아봅니다.

- [Grafana SLO 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/): 스팬 메트릭을 사용하여 Grafana에서 서비스 수준 목표(SLO)를 정의합니다.
- [트레이스 샘플링](https://grafana.com/docs/tempo/latest/set-up-for-tracing/instrument-send/set-up-collector/tail-sampling/#sampling): Grafana Tempo의 전략과 설정을 살펴봅니다.

    !!! note

        OpenTelemetry 계측은 스팬과 독립적으로 메트릭을 기록할 수 있습니다.

        이러한 [OTEL 메트릭](https://opentelemetry.io/docs/specs/semconv/general/metrics/)은 트레이스에서 파생되지 않으며 샘플링의 영향을 받지 않습니다. 스팬에서 파생된 메트릭의 대안으로 사용할 수 있습니다.
