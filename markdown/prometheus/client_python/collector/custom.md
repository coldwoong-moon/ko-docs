<!-- 원문: https://prometheus.github.io/client_python/collector/custom/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 수집기

코드를 제어할 수 없어 직접 계측할 수 없는 경우가 있습니다. 이런 경우에는 다른 시스템의 메트릭을 프록시해야 합니다.

그러려면 사용자 지정 수집기를 만들어야 합니다. 예를 들면 다음과 같습니다.

```python
from prometheus_client.core import GaugeMetricFamily, CounterMetricFamily, REGISTRY
from prometheus_client.registry import Collector

class CustomCollector(Collector):
    def collect(self):
        yield GaugeMetricFamily('my_gauge', 'Help text', value=7)
        c = CounterMetricFamily('my_counter_total', 'Help text', labels=['foo'])
        c.add_metric(['bar'], 1.7)
        c.add_metric(['baz'], 3.8)
        yield c

REGISTRY.register(CustomCollector())
```

`SummaryMetricFamily`, `HistogramMetricFamily`, `InfoMetricFamily`도 비슷하게 작동합니다.

수집기는 `collect`와 같은 형식으로 메트릭을 반환하는 `describe` 메서드를 구현할 수 있습니다(샘플을 포함할 필요는 없음). 이는 `CollectorRegistry`가 노출하는 시계열의 이름을 미리 결정하여 충돌과 중복 등록을 감지하는 데 사용됩니다.

보통 사용자 지정 수집기는 `describe`를 구현할 필요가 없습니다. `describe`가 구현되지 않았고 CollectorRegistry가 `auto_describe=True`로 만들어졌다면(기본 레지스트리의 경우), 등록 시점에 `describe` 대신 `collect`가 호출됩니다. 이것이 문제를 일으킬 수 있다면 적절한 `describe`를 구현하거나, 그것이 실용적이지 않다면 `describe`가 빈 목록을 반환하게 하세요.

## 수집기 프로토콜

수집기는 `collect` 메서드를 구현하는 모든 객체입니다. 선택적으로 `describe`도 구현할 수 있습니다.

### `collect()`

메트릭 패밀리 객체(`GaugeMetricFamily`, `CounterMetricFamily` 등)의 이터러블을 반환합니다. 레지스트리가 스크레이프될 때마다 호출됩니다.

`yield`를 사용하는 것이 `collect()`를 구현하는 관용적인 방법입니다. 이렇게 하면 메서드가 제너레이터가 되며, 레지스트리는 먼저 중간 목록을 만들지 않고 이를 지연 순회합니다. 스크레이프마다 `collect()`가 새로 호출되므로 스크레이프 사이에 상태가 이어지지 않습니다.

### `describe()`

수집기가 생성하는 메트릭 이름을 결정하는 데만 사용되는 메트릭 패밀리 객체의 이터러블을 반환합니다. 반환된 객체의 샘플은 무시됩니다. 구현되지 않았고 레지스트리가 `auto_describe=True`이면 등록 시점에 대신 `collect`가 호출됩니다.

## value와 labels

모든 메트릭 패밀리 생성자는 인라인 데이터나 `labels` 중 하나를 받지만 둘 다 받지는 않습니다. 인라인 데이터 매개변수의 이름은 타입에 따라 다릅니다. Gauge, Counter, Info는 `value`, Summary는 `count_value`/`sum_value`, Histogram은 `buckets`입니다.

- 생성자에서 직접 레이블 없는 단일 메트릭을 내보내려면 인라인 데이터를 전달합니다.
- 레이블이 있는 메트릭을 내보내려면 `labels`(레이블 이름의 시퀀스)를 전달한 다음 `add_metric`을 한 번 이상 호출합니다.

```python
# single unlabelled value
GaugeMetricFamily('my_gauge', 'Help text', value=7)

# labelled metrics via add_metric
g = GaugeMetricFamily('my_gauge', 'Help text', labels=['region'])
g.add_metric(['us-east-1'], 3)
g.add_metric(['eu-west-1'], 5)
```

## API 레퍼런스

아래 예제는 `collect()` 메서드 본문 안에서의 사용법을 보여 줍니다. 각 코드 조각은 이 페이지 맨 위의 예제처럼 사용자 지정 수집기 클래스 안에 두어야 합니다.

### GaugeMetricFamily

```python
GaugeMetricFamily(name, documentation, value=None, labels=None, unit='')
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | `/metrics` 출력에 표시되는 도움말 텍스트. |
| `value` | `float` | `None` | 이 값으로 레이블 없는 단일 샘플을 내보냅니다. `labels`와 함께 사용할 수 없습니다. |
| `labels` | `Sequence[str]` | `None` | 레이블 이름. `add_metric`과 함께 사용합니다. `value`와 함께 사용할 수 없습니다. |
| `unit` | `str` | `''` | 메트릭 이름에 덧붙는 선택적 단위 접미사. |

#### `add_metric(labels, value, timestamp=None)`

메트릭 패밀리에 레이블이 있는 샘플을 추가합니다.

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| `labels` | `Sequence[str]` | `labels` 생성자 인수와 같은 순서의 레이블 값. |
| `value` | `float` | 게이지 값. |
| `timestamp` | `float` 또는 `Timestamp` | 샘플의 선택적 Unix 타임스탬프. |

```python
g = GaugeMetricFamily('temperature_celsius', 'Temperature by location', labels=['location'])
g.add_metric(['living_room'], 21.5)
g.add_metric(['basement'], 18.0)
yield g
```

### CounterMetricFamily

```python
CounterMetricFamily(name, documentation, value=None, labels=None, created=None, unit='', exemplar=None)
```

`name`이 `_total`로 끝나면 접미사가 자동으로 제거되므로 메트릭은 접미사 없이 저장되고, 노출할 때 `_total` 접미사가 추가됩니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. 끝의 `_total`은 제거되고 노출할 때 다시 추가됩니다. |
| `documentation` | `str` | 필수 | 도움말 텍스트. |
| `value` | `float` | `None` | 레이블 없는 단일 샘플을 내보냅니다. `labels`와 함께 사용할 수 없습니다. |
| `labels` | `Sequence[str]` | `None` | 레이블 이름. `add_metric`과 함께 사용합니다. `value`와 함께 사용할 수 없습니다. |
| `created` | `float` | `None` | 카운터가 생성된 시점의 Unix 타임스탬프. `value`가 설정된 경우에만 사용됩니다. |
| `unit` | `str` | `''` | 선택적 단위 접미사. |
| `exemplar` | `Exemplar` | `None` | 단일 값 형태의 예시(exemplar). `value`가 설정된 경우에만 사용됩니다. |

#### `add_metric(labels, value, created=None, timestamp=None, exemplar=None)`

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| `labels` | `Sequence[str]` | 레이블 값. |
| `value` | `float` | 카운터 값. |
| `created` | `float` | 카운터가 생성된 시점의 선택적 Unix 타임스탬프. |
| `timestamp` | `float` 또는 `Timestamp` | 샘플의 선택적 Unix 타임스탬프. |
| `exemplar` | `Exemplar` | 선택적 예시(exemplar). [예시](../instrumenting/exemplars.md)를 참고하세요. |

```python
c = CounterMetricFamily('http_requests_total', 'HTTP requests by status', labels=['status'])
c.add_metric(['200'], 1200)
c.add_metric(['404'], 43)
c.add_metric(['500'], 7)
yield c
```

### SummaryMetricFamily

```python
SummaryMetricFamily(name, documentation, count_value=None, sum_value=None, labels=None, unit='')
```

`count_value`와 `sum_value`는 항상 함께 제공하거나 둘 다 제공하지 않아야 합니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | 도움말 텍스트. |
| `count_value` | `int` | `None` | 레이블 없는 단일 메트릭의 관측 횟수. `sum_value`와 함께 사용해야 합니다. |
| `sum_value` | `float` | `None` | 레이블 없는 단일 메트릭의 관측값 합계. `count_value`와 함께 사용해야 합니다. |
| `labels` | `Sequence[str]` | `None` | 레이블 이름. `add_metric`과 함께 사용합니다. `count_value`/`sum_value`와 함께 사용할 수 없습니다. |
| `unit` | `str` | `''` | 선택적 단위 접미사. |

#### `add_metric(labels, count_value, sum_value, timestamp=None)`

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| `labels` | `Sequence[str]` | 레이블 값. |
| `count_value` | `int` | 관측 횟수. |
| `sum_value` | `float` | 관측된 모든 값의 합계. |
| `timestamp` | `float` 또는 `Timestamp` | 샘플의 선택적 Unix 타임스탬프. |

```python
s = SummaryMetricFamily('rpc_duration_seconds', 'RPC duration', labels=['method'])
s.add_metric(['get'], count_value=1000, sum_value=53.2)
s.add_metric(['put'], count_value=400, sum_value=28.7)
yield s
```

### HistogramMetricFamily

```python
HistogramMetricFamily(name, documentation, buckets=None, sum_value=None, labels=None, unit='')
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | 도움말 텍스트. |
| `buckets` | `Sequence` | `None` | 레이블 없는 단일 메트릭의 버킷 데이터. 각 항목은 `(le, value)` 쌍 또는 `(le, value, exemplar)` 삼중쌍입니다. `+Inf` 버킷을 포함해야 합니다. `labels`와 함께 사용할 수 없습니다. |
| `sum_value` | `float` | `None` | 관측값 합계. `buckets` 없이 설정할 수 없습니다. 음수 버킷이 있는 히스토그램에서는 생략됩니다. |
| `labels` | `Sequence[str]` | `None` | 레이블 이름. `add_metric`과 함께 사용합니다. `buckets`와 함께 사용할 수 없습니다. |
| `unit` | `str` | `''` | 선택적 단위 접미사. |

#### `add_metric(labels, buckets, sum_value, timestamp=None)`

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| `labels` | `Sequence[str]` | 레이블 값. |
| `buckets` | `Sequence` | 버킷 데이터. 각 항목은 `(le, value)` 쌍 또는 `(le, value, exemplar)` 삼중쌍입니다. 정렬되어 있어야 하고 `+Inf`를 포함해야 합니다. |
| `sum_value` | `float` 또는 `None` | 관측된 모든 값의 합계. 음수 버킷이 있는 히스토그램에는 `None`을 전달합니다. |
| `timestamp` | `float` 또는 `Timestamp` | 선택적 Unix 타임스탬프. |

```python
h = HistogramMetricFamily('request_size_bytes', 'Request sizes', labels=['handler'])
h.add_metric(
    ['api'],
    buckets=[('100', 5), ('1000', 42), ('+Inf', 50)],
    sum_value=18350.0,
)
yield h
```

### InfoMetricFamily

```python
InfoMetricFamily(name, documentation, value=None, labels=None)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. `_info` 접미사는 노출할 때 자동으로 추가됩니다. |
| `documentation` | `str` | 필수 | 도움말 텍스트. |
| `value` | `Dict[str, str]` | `None` | 레이블 없는 단일 info 메트릭의 키-값 레이블 쌍. `labels`와 함께 사용할 수 없습니다. |
| `labels` | `Sequence[str]` | `None` | 바깥쪽 그룹화를 위한 레이블 이름. `add_metric`과 함께 사용합니다. `value`와 함께 사용할 수 없습니다. |

#### `add_metric(labels, value, timestamp=None)`

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| `labels` | `Sequence[str]` | 바깥쪽 레이블 값(`labels` 생성자 인수에서 가져옴). |
| `value` | `Dict[str, str]` | info 페이로드를 구성하는 키-값 레이블 쌍. |
| `timestamp` | `float` 또는 `Timestamp` | 선택적 Unix 타임스탬프. |

레이블 없는 단일 info 메트릭:

```python
yield InfoMetricFamily('build', 'Build metadata', value={'version': '1.2.3', 'commit': 'abc123'})
```

레이블 있음. 서비스마다 info 메트릭 하나:

```python
i = InfoMetricFamily('service_build', 'Per-service build info', labels=['service'])
i.add_metric(['auth'], {'version': '2.0.1', 'commit': 'def456'})
i.add_metric(['api'], {'version': '1.9.0', 'commit': 'ghi789'})
yield i
```

## 실제 예제

외부 소스의 메트릭 프록시:

```python
from prometheus_client.core import CounterMetricFamily, GaugeMetricFamily, REGISTRY
from prometheus_client.registry import Collector
from prometheus_client import start_http_server

# Simulated external data source
_QUEUE_STATS = {
    'orders': {'depth': 14, 'processed': 9821},
    'notifications': {'depth': 3, 'processed': 45210},
}

class QueueCollector(Collector):
    def collect(self):
        depth = GaugeMetricFamily(
            'queue_depth',
            'Current number of messages waiting in the queue',
            labels=['queue'],
        )
        processed = CounterMetricFamily(
            'queue_messages_processed_total',
            'Total messages processed from the queue',
            labels=['queue'],
        )
        for name, stats in _QUEUE_STATS.items():
            depth.add_metric([name], stats['depth'])
            processed.add_metric([name], stats['processed'])
        yield depth
        yield processed

REGISTRY.register(QueueCollector())

if __name__ == '__main__':
    start_http_server(8000)
    import time
    while True:
        time.sleep(1)
```
