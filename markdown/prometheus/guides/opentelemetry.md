<!-- 원문: https://prometheus.io/docs/guides/opentelemetry/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus를 OpenTelemetry 백엔드로 사용하기

Prometheus는 [HTTP](https://opentelemetry.io/docs/specs/otlp/#otlphttp)를 통한 [OTLP](https://opentelemetry.io/docs/specs/otlp)("OpenTelemetry Protocol"이라고도 함) 수집을 지원합니다.

## OTLP 수신기 활성화

OTLP 수신기는 Remote Write 수신기와 마찬가지로 기본적으로 비활성화되어 있습니다. Prometheus는 어떤 인증도 없이 작동할 수 있으므로, 명시적으로 설정하지 않은 상태에서 들어오는 트래픽을 받아들이는 것은 안전하지 않기 때문입니다.

수신기를 활성화하려면 CLI 플래그 `--web.enable-otlp-receiver`를 켜야 합니다. 그러면 Prometheus가 HTTP `/api/v1/otlp/v1/metrics` 경로에서 OTLP 메트릭 수신을 제공합니다.

```shell
$ prometheus --web.enable-otlp-receiver
```

## OpenTelemetry 메트릭을 Prometheus 서버로 보내기

일반적으로 OTLP 메트릭 트래픽의 소스에 Prometheus 엔드포인트와 OTLP의 [HTTP](https://opentelemetry.io/docs/specs/otlp/#otlphttp) 모드를 사용해야 한다는 사실을 알려 주어야 합니다(보통 gRPC가 기본값임).

OpenTelemetry SDK와 계측 라이브러리는 보통 [표준 환경 변수](https://opentelemetry.io/docs/languages/sdk-configuration/)로 설정할 수 있습니다. 다음은 localhost의 Prometheus 서버로 OpenTelemetry 메트릭을 보내는 데 필요한 OpenTelemetry 변수입니다.

```shell
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:9090/api/v1/otlp
```

참고:

* [OpenTelemtry 명세](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.50.0/specification/protocol/exporter.md#endpoint-urls-for-otlphttp)에는 OTEL_EXPORTER_OTLP_METRICS_ENDPOINT 환경 변수를 기본 URL로 사용해야 한다고 명시되어 있습니다. 시그널 `/v1/metrics`는 자동으로 덧붙습니다.
* [opentelemetry-python #2443](https://github.com/open-telemetry/opentelemetry-python/issues/2443)도 참고하세요.

트레이스와 로그를 끕니다.

```shell
export OTEL_TRACES_EXPORTER=none
export OTEL_LOGS_EXPORTER=none
```

OpenTelemetry 메트릭의 기본 푸시 간격은 60초입니다. 다음은 푸시 간격을 15초로 설정합니다.

```shell
export OTEL_METRIC_EXPORT_INTERVAL=15000
```

계측 라이브러리가 `service.name`과 `service.instance.id`를 기본으로 제공하지 않는다면 이를 설정하는 것을 강력히 권장합니다.

```shell
export OTEL_SERVICE_NAME="my-example-service"
export OTEL_RESOURCE_ATTRIBUTES="service.instance.id=$(uuidgen)"
```

위 내용은 시스템에서 `uuidgen` 명령을 사용할 수 있다고 가정합니다. `service.instance.id`가 각 인스턴스마다 고유하고, 리소스 어트리뷰트가 바뀔 때마다 새 `service.instance.id`가 생성되도록 하세요. [권장되는](https://github.com/open-telemetry/semantic-conventions/tree/main/docs/resource) 방법은 인스턴스를 시작할 때마다 새 UUID를 생성하는 것입니다.

## Prometheus 설정하기

이 절에서는 OpenTelemetry 흐름을 활성화하고 튜닝하기 위해 권장되는 Prometheus 서버의 다양한 설정 측면을 설명합니다.

아래 절에서 사용할 예제 Prometheus 설정 [파일](https://github.com/prometheus/prometheus/blob/main/documentation/examples/prometheus-otlp.yml)을 참고하세요.

### 순서가 어긋난 수집 활성화

순서가 어긋난 수집을 활성화하고 싶을 수 있는 이유는 여러 가지입니다.

예를 들어 OpenTelemetry 수집기는 배치 처리를 권장하며, Prometheus로 데이터를 보내는 수집기의 복제본이 여러 개 있을 수 있습니다. 그 샘플의 순서를 정하는 메커니즘이 없으므로 순서가 어긋날 수 있습니다.

순서가 어긋난 수집을 활성화하려면 다음으로 Prometheus 설정 파일을 확장해야 합니다.

```shell
storage:
  tsdb:
    out_of_order_time_window: 30m
```

대부분의 경우 30분의 순서 어긋남 허용이면 충분했지만, 필요에 맞게 이 값을 조정하세요.

### 리소스 어트리뷰트 승격

경험과 커뮤니티와의 대화를 바탕으로, 흔히 볼 수 있는 모든 리소스 어트리뷰트 중에서 모든 OTLP 메트릭에 붙일 가치가 있는 것들이 있음을 알게 되었습니다.

기본적으로 Prometheus는 어떤 어트리뷰트도 승격하지 않습니다. 승격하고 싶은 것이 있다면 Prometheus 설정 파일의 이 섹션에서 할 수 있습니다. 다음 코드 조각은 승격할 어트리뷰트의 모범 사례 집합을 보여 줍니다.

```yaml
otlp:
  # Recommended attributes to be promoted to labels.
  promote_resource_attributes:
    - service.instance.id
    - service.name
    - service.namespace
    - service.version
    - cloud.availability_zone
    - cloud.region
    - container.name
    - deployment.environment
    - deployment.environment.name
    - k8s.cluster.name
    - k8s.container.name
    - k8s.cronjob.name
    - k8s.daemonset.name
    - k8s.deployment.name
    - k8s.job.name
    - k8s.namespace.name
    - k8s.pod.name
    - k8s.replicaset.name
    - k8s.statefulset.name
```

## 쿼리 시점에 리소스 어트리뷰트 포함하기

기본적으로 `service.instance.id`, `service.namespace`, `service.name`을 제외한 모든 OTel 리소스 어트리뷰트는 특별한 `target_info` 메트릭의 레이블로 변환됩니다.
이는 승격하지 않는 OTel 리소스 어트리뷰트에 대해서도 `target_info`와 조인하여 해당 레이블을 쿼리에 포함할 수 있음을 뜻합니다.
이를 위해 다음 플래그로 쉬운 조인을 위한 실험적 PromQL 함수 `info`를 활성화하는 것을 권장합니다.

```shell
--enable-feature=promql-experimental-functions
```

그런 쿼리의 예는 다음과 같습니다.

```promql
info(rate(http_server_request_duration_seconds_count[2m]), {k8s_cluster_name=~".+"})
```

또는 원시 조인 쿼리로도 같은 일을 할 수 있습니다.

```promql
rate(http_server_request_duration_seconds_count[2m])
* on (job, instance) group_left (k8s_cluster_name)
target_info
```

위 두 쿼리에서는 `rate(http_server_request_duration_seconds_count[2m])`에서 나온 시계열에, 같은 `job` 및 `instance` 레이블을 공유하는 `target_info` 시계열의 `k8s_cluster_name` 레이블이 추가됩니다.
달리 말하면 `job`과 `instance` 레이블은 SQL 외래 키와 비슷하게 `http_server_request_duration_seconds_count`와 `target_info` 사이에 공유됩니다.
반면 `k8s_cluster_name` 레이블은 OTel 리소스 어트리뷰트 `k8s.cluster.name`에 해당합니다(달리 설정하지 않는 한 Prometheus는 점을 밑줄로 변환함).

다만 `info` 함수는 `job` 및 `instance` 레이블이 일치하는 `target_info` 시계열만 선택하므로 일반적으로 원시 조인 쿼리보다 성능이 좋다는 점을 알아 두세요.
아마도 더 중요한 점은 `info` 함수가 조인 쿼리 접근 방식의 오래되고 다소 난해한 문제를 해결한다는 것입니다.
조인에 사용되는 레이블(이른바 식별 레이블)이 아닌 다른 레이블의 값이 바뀌면(즉, 변동이 생기면), 이전 `target_info` 버전이 스테일로 표시되지 않는 한 PromQL 룩백 델타 기간(기본값 5분) 동안 `target_info`의 이전 버전과 새 버전이 겹칩니다.
이 기간에는 일치하는 서로 다른 `target_info` 시계열이 두 개 있으므로 `target_info`에 대한 조인 쿼리가 실패합니다.
다행히 `info` 함수는 항상 최신 샘플이 있는 시계열을 선택하므로 이 문제를 겪지 않습니다!

그렇다면 `target_info` 메트릭과 OTel 리소스 어트리뷰트의 관계는 무엇일까요?
Prometheus가 OTLP 쓰기 요청을 처리할 때, 포함된 리소스에 `service.instance.id` 및/또는 `service.name` 어트리뷰트가 있으면 Prometheus는 모든 (OTel) 리소스에 대해 정보 메트릭 `target_info`를 생성합니다.
이러한 각 `target_info` 시계열에 `service.instance.id` 리소스 어트리뷰트의 값을 가진 `instance` 레이블과 `service.name` 리소스 어트리뷰트의 값을 가진 `job` 레이블을 추가합니다.
리소스 어트리뷰트 `service.namespace`가 있으면 `job` 레이블 값의 앞에 붙습니다(즉, `<service.namespace>/<service.name>`).

기본적으로 `service.name`, `service.namespace`, `service.instance.id` 자체는 `job`과 `instance`로 변환되므로 `target_info`에 추가되지 않습니다.
그러나 다음 설정 매개변수를 활성화하면 `job`과 `instance`로의 변환에 더해 이들을 `target_info`에 직접 추가할 수 있습니다(`otlp.translation_strategy`가 `UnderscoreEscapingWithSuffixes`이면 점을 밑줄로 바꾸는 정규화를 거침).

```
otlp:
  keep_identifying_resource_attributes: true
```

나머지 리소스 어트리뷰트도 `target_info` 시계열에 레이블로 추가되며, `otlp.translation_strategy`가 `UnderscoreEscapingWithSuffixes`이면 이름이 Prometheus 형식으로 변환됩니다(예: 점이 밑줄로 변환됨).
리소스에 `service.instance.id`와 `service.name` 어트리뷰트가 모두 없으면 해당하는 `target_info` 시계열이 생성되지 않습니다.

Prometheus는 리소스의 각 OTel 메트릭을 해당하는 Prometheus 시계열로 변환하고, (`target_info`가 생성된 경우) 올바른 `instance`와 `job` 레이블을 추가합니다.

## UTF-8

3.x 버전부터 Prometheus는 메트릭 이름과 레이블에 UTF-8을 지원하므로 [OpenTelemetry의 Prometheus 정규화 변환기 패키지](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/pkg/translator/prometheus)를 생략할 수 있습니다. Prometheus가 콘텐츠 협상을 통해 UTF-8 문자를 허용한다고 알릴 때, 메트릭 이름에 이전에 지원되지 않던 문자가 들어 있을 것을 요구하지는 않는다는 점에 유의하세요. OTLP 메트릭은 엔드포인트의 설정에 따라 여러 방식으로 변환될 수 있습니다. 따라서 Prometheus 스토리지와 UI에서는 UTF-8이 기본적으로 활성화되어 있지만, OTLP 메트릭 수신기에 대해서는 `translation_strategy`를 설정해야 하며, 기본값은 이전 정규화인 `UnderscoreEscapingWithSuffixes`입니다.

가능한 변환 전략은 네 가지이며, 그중 두 가지는 Prometheus에서 UTF-8 지원이 활성화되어 있어야 합니다.

* `UnderscoreEscapingWithSuffixes`, 기본값입니다. 클래식 [Prometheus 메트릭 이름 호환성](../practices/naming.md)을 위해 메트릭 이름을 완전히 이스케이프하며, 타입과 단위 접미사를 덧붙입니다.
* `UnderscoreEscapingWithoutSuffixes`. UnderscoreEscapingWithSuffixes와 비슷하게 메트릭 이름을 완전히 이스케이프하지만 타입과 단위 접미사를 덧붙이지 않습니다. 이 모드는 여러 관점에서 바람직하지 않으며, 접미사가 없으면 메트릭 이름 충돌이 발생할 수 있다는 점을 알고 신중한 테스트와 함께만 활성화해야 합니다. Otel과의 대칭성과 제한된 문자 지원 사이의 이런 균형을 선호하는 일부 조직이 사용합니다.
* `NoUTF8EscapingWithSuffixes`는 특수 문자를 `_`로 바꾸는 것을 비활성화하여 OpenTelemetry 메트릭 형식, 특히 [시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/general/metrics/)을 네이티브로 사용할 수 있게 합니다. 타입이나 단위가 다른 같은 이름의 여러 메트릭과의 충돌을 막기 위해 단위와 카운터의 `_total` 같은 특수 접미사가 붙는다는 점에 유의하세요. 이 모드를 사용하려면 UTF-8을 활성화해야 합니다.
* `NoTranslation`. 이 전략은 모든 메트릭 및 레이블 이름 변환을 우회하여 변경하지 않고 그대로 전달합니다. 이 모드를 사용하려면 UTF-8을 활성화해야 합니다. 접미사가 없으면 같은 이름의 여러 메트릭이 서로 다른 타입이나 단위를 가질 때 충돌이 발생할 수 있다는 점에 유의하세요.

```
otlp:
  # Ingest OTLP data keeping UTF-8 characters in metric/label names.
  translation_strategy: NoTranslation
```

## 델타 시간성

[OpenTelemetry 명세에 따르면](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#temporality) 델타 시간성과 누적 시간성이 모두 지원됩니다. 델타 시간성은 statsd와 graphite 같은 시스템에서 일반적이지만, Prometheus에서는 누적 시간성이 기본입니다.

현재 Prometheus는 [OpenTelemetry-Collector-contrib](https://github.com/open-telemetry/opentelemetry-collector-contrib)의 [델타-누적 프로세서](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatocumulativeprocessor)를 내장하고 있으며, 이는 델타를 수집해 Prometheus의 TSDB에 저장하기 전에 동등한 누적 표현으로 변환할 수 있습니다.

이 기능은 ***실험적***이므로, 사용하려면 기능 플래그 `otlp-deltatocumulative`를 활성화하여 Prometheus를 시작하세요.

팀은 OTLP 델타를 더 효율적으로 처리하는 방법을 아직 작업 중입니다.
