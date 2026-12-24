<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/observability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 관찰 가능성

최적화와 디버깅을 위해 클라이언트의 활동을 모니터링합니다.

`redis-py`는 메트릭을 수집하기 위한 [OpenTelemetry](https://opentelemetry.io/)(OTel)
계측을 기본으로 지원합니다. 이는 문제를 진단하고 애플리케이션의 성능과
연결 복원력을 개선하는 데 매우 유용할 수 있습니다.
Redis 클라이언트 관찰 가능성에 대한 소개와 사용 가능한 메트릭에 대한
레퍼런스 안내는
[관찰 가능성 개요](https://redis.io/docs/latest/develop/clients/observability/)를
참고하세요.

이 페이지에서는 로컬 [Grafana](https://grafana.com/) 인스턴스에 대한
예제 구성을 사용하여 `redis-py`에서 OTel 계측을 활성화하고 사용하는 방법을
설명합니다. 적합한 Grafana 대시보드를 설정하는 방법은 GitHub의
[관찰 가능성 데모 리포지토리](https://github.com/redis-developer/redis-client-observability)를
참고하세요.

## 설치

다음 명령으로 `redis-py`의 OTel 지원을 설치합니다.

```bash
pip install redis[otel]
```

## 가져오기

먼저 필요한 OTel 및 Redis 모듈을 가져옵니다.

```python
# OpenTelemetry metrics API
from opentelemetry import metrics
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter

# Redis observability API
from redis.observability.providers import get_observability_instance
from redis.observability.config import OTelConfig, MetricGroup

# Redis client
import redis
```

기초: Redis 관찰 가능성, OpenTelemetry 메트릭, Redis 작업에 필요한 라이브러리 가져오기

## 미터 프로바이더 구성하기

OTel은 [미터 프로바이더](https://opentelemetry.io/docs/concepts/signals/metrics/#meter-provider)를
사용하여 메트릭 정보를 수집하는 객체를 만듭니다. 아래 예제는
10초마다 메트릭을 로컬 Grafana 인스턴스로 내보내도록 미터 프로바이더를
구성하지만, 다른 내보내기 옵션에 대한 자세한 내용은
[OpenTelemetry Python 문서](https://opentelemetry.io/docs/languages/python/)를 참고하세요.

```python
exporter = OTLPMetricExporter(endpoint="http://localhost:4318/v1/metrics")
reader = PeriodicExportingMetricReader(exporter=exporter, export_interval_millis=10000)
provider = MeterProvider(metric_readers=[reader])
metrics.set_meter_provider(provider)
```

기초: 10초마다 메트릭을 로컬 Grafana 인스턴스로 내보내도록 미터 프로바이더 구성하기

## Redis 클라이언트 구성하기

애플리케이션당 한 번만 OTel용 클라이언트 라이브러리를 구성합니다. 이렇게 하면
만드는 모든 Redis 연결에서 OTel이 활성화됩니다. 아래 예제는 초기화 중에
`OTelConfig` 객체를 통해 관찰 가능성 인스턴스에 전달할 수 있는
옵션을 보여 줍니다.

```python
otel = get_observability_instance()
otel.init(OTelConfig(
    # Metric groups to enable (default: CONNECTION_BASIC | RESILIENCY)
    metric_groups=[
        MetricGroup.CONNECTION_BASIC,    # Connection creation time, relaxed timeout
        MetricGroup.CONNECTION_ADVANCED, # Connection wait time, timeouts, closed connections
        MetricGroup.COMMAND,             # Command execution duration
        MetricGroup.RESILIENCY,          # Error counts, maintenance notifications
        MetricGroup.PUBSUB,              # PubSub message counts
        MetricGroup.STREAMING,           # Stream message lag
        MetricGroup.CSC,                 # Client Side Caching metrics
    ],

    # Filter which commands to track
    include_commands=['GET', 'SET', 'HGET'],  # Only track these commands
    # OR
    exclude_commands=['DEBUG', 'SLOWLOG'],    # Track all except these

    # Privacy controls
    hide_pubsub_channel_names=True,  # Hide channel names in PubSub metrics
    hide_stream_names=True,          # Hide stream names in streaming metrics

    # Custom histogram buckets
    buckets_operation_duration=[
        0.0001, 0.00025, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1,
        0.25, 0.5, 1, 2.5,
    ],
    buckets_stream_processing_duration=[
        0.0001, 0.00025, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1,
        0.25, 0.5, 1, 2.5,
    ],
    buckets_connection_create_time=[
        0.0001, 0.00025, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1,
        0.25, 0.5, 1, 2.5,
    ],
    buckets_connection_wait_time=[
        0.0001, 0.00025, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1,
        0.25, 0.5, 1, 2.5,
    ],
))
```

기초: 메트릭 그룹 목록과 선택적 명령 필터링 및 개인 정보 보호 제어로 Redis 관찰 가능성 구성하기

`OTelConfig`에 사용할 수 있는 옵션은 아래 표에 설명되어 있습니다.

| 옵션 | 타입 | 설명 |
| --- | --- | --- |
| `metric_groups` | `List[MetricGroup]` | 활성화할 메트릭 그룹의 목록입니다. 기본적으로 `CONNECTION_BASIC`과 `RESILIENCY`만 활성화됩니다. 사용 가능한 그룹의 목록은 [Redis 메트릭 그룹](https://redis.io/docs/latest/develop/clients/observability/#redis-metric-groups)을 참고하세요. |
| `include_commands` | `List[str]` | 추적할 Redis 명령의 목록입니다. 설정하면 이 명령만 추적합니다. Redis 명령 이름과 Python 메서드 이름이 다른 경우 Python 메서드 이름이 아니라 Redis 명령 이름을 사용해야 한다는 점에 유의하세요. |
| `exclude_commands` | `List[str]` | 추적에서 제외할 Redis 명령의 목록입니다. 설정하면 이 명령을 제외한 모든 명령을 추적합니다. Redis 명령 이름과 Python 메서드 이름이 다른 경우 Python 메서드 이름이 아니라 Redis 명령 이름을 사용해야 한다는 점에 유의하세요. |
| `hide_pubsub_channel_names` | `bool` | true이면 pub/sub 메트릭의 채널 이름을 숨깁니다. |
| `hide_stream_names` | `bool` | true이면 스트리밍 메트릭의 스트림 이름을 숨깁니다. |
| `buckets_operation_duration` | `List[float]` | [`operation.duration`](https://redis.io/docs/latest/develop/clients/observability/#metric-db.client.operation.duration) 히스토그램의 버킷 경계 목록입니다(아래 [사용자 정의 히스토그램 버킷](#custom-histogram-buckets) 참고). |
| `buckets_stream_processing_duration` | `List[float]` | [`stream.lag`](https://redis.io/docs/latest/develop/clients/observability/#metric-redis.client.stream.lag) 히스토그램의 버킷 경계 목록입니다(아래 [사용자 정의 히스토그램 버킷](#custom-histogram-buckets) 참고). |
| `buckets_connection_create_time` | `List[float]` | [`connection.create.time`](https://redis.io/docs/latest/develop/clients/observability/#metric-db.client.connection.create_time) 히스토그램의 버킷 경계 목록입니다(아래 [사용자 정의 히스토그램 버킷](#custom-histogram-buckets) 참고). |
| `buckets_connection_wait_time` | `List[float]` | [`connection.wait.time`](https://redis.io/docs/latest/develop/clients/observability/#metric-db.client.connection.wait_time) 히스토그램의 버킷 경계 목록입니다(아래 [사용자 정의 히스토그램 버킷](#custom-histogram-buckets) 참고). |

### 사용자 정의 히스토그램 버킷 {#custom-histogram-buckets}

히스토그램 메트릭에는 합리적인 기본 버킷 집합이 정의되어 있지만,
필요에 맞게 버킷 경계를 사용자 정의할 수 있습니다(버킷은 히스토그램의
각 막대에 대해 집계되는 데이터 값의 범위입니다). `OTelConfig` 객체를 만들 때
증가하는 float 값의 목록을 `buckets_xxx` 옵션에 전달합니다.
목록의 첫 번째 값과 마지막 값은 각각 히스토그램의 하한과 상한이며,
그 사이의 값은 버킷 경계를 정의합니다.

## Redis 사용하기

클라이언트를 구성하면 만드는 모든 Redis 연결이 자동으로 계측되고
수집된 메트릭이 구성한 대상으로
내보내집니다.

아래 예제는 가장 간단한 Redis 연결과 몇 가지 명령을 보여 주지만,
더 현실적인 방식으로 다양한 명령을 호출하는 예제는
[관찰 가능성 데모 리포지토리](https://github.com/redis-developer/redis-client-observability)를
참고하세요.

```python
r = redis.Redis(host='localhost', port=6379)
r.set('key', 'value')  # Metrics collected automatically
r.get('key')
```

기초: 자동 계측과 함께 Redis 사용하기

## 종료

애플리케이션을 종료할 때는 대기 중인 모든 메트릭이 내보내지도록
`shutdown()` 메서드를 호출해야 합니다.

```python
otel.shutdown()
```

기초: Redis 관찰 가능성 종료하기
