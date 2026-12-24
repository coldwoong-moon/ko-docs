<!-- 원문: https://prometheus.github.io/client_python/registry/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레지스트리

`CollectorRegistry`는 레지스트리가 스크레이프될 때 메트릭이 노출되는 모든 수집기를 보유합니다. 전역 기본 레지스트리는 `REGISTRY`이며, 달리 지정하지 않는 한 모든 메트릭 생성자가 자동으로 여기에 등록됩니다.

```python
from prometheus_client import REGISTRY, CollectorRegistry

# Use the default global registry
from prometheus_client import Counter
c = Counter('my_counter', 'A counter')  # registered with REGISTRY automatically

# Create an isolated registry, e.g. for testing
r = CollectorRegistry()
c2 = Counter('my_counter', 'A counter', registry=r)
```

## 생성자

```python
CollectorRegistry(auto_describe=False, target_info=None, support_collectors_without_names=False)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `auto_describe` | `bool` | `False` | `True`이면 수집기가 `describe()`를 구현하지 않은 경우 등록 시점에 수집기의 `collect()`를 호출합니다. 중복된 메트릭 이름을 감지하는 데 사용됩니다. 기본 `REGISTRY`는 `auto_describe=True`로 만들어집니다. |
| `target_info` | `Dict[str, str]` | `None` | `target_info` 메트릭으로 붙일 키-값 레이블. 생성 후 `set_target_info`를 호출하는 것과 동등합니다. |
| `support_collectors_without_names` | `bool` | `False` | `True`이면 이름 있는 메트릭을 생성하지 않는(즉, `describe()`가 빈 목록을 반환하는) 수집기의 등록을 허용합니다. |

## 메서드

### `register(collector)`

이 레지스트리에 수집기를 등록합니다. 수집기가 생성하는 메트릭 이름 중 하나라도 이미 등록되어 있으면 `ValueError`를 발생시킵니다.

```python
from prometheus_client.registry import Collector

class MyCollector(Collector):
    def collect(self):
        ...

REGISTRY.register(MyCollector())
```

### `unregister(collector)`

이전에 등록한 수집기를 제거합니다.

```python
from prometheus_client import GC_COLLECTOR
REGISTRY.unregister(GC_COLLECTOR)
```

### `collect()`

등록된 모든 수집기의 모든 메트릭을 산출합니다. `target_info` 메트릭이 설정되어 있으면 그것도 산출합니다.

```python
for metric in REGISTRY.collect():
    print(metric.name, metric.type)
```

### `restricted_registry(names)`

이름을 지정한 메트릭만 노출하는 이 레지스트리의 뷰를 반환합니다. 부분 스크레이프에 유용합니다. `generate_latest` 및 내장 HTTP 서버와 함께 사용하는 방법은 [제한된 레지스트리](../restricted-registry/index.md)를 참고하세요.

```python
from prometheus_client import generate_latest

subset = REGISTRY.restricted_registry(['python_info', 'process_cpu_seconds_total'])
output = generate_latest(subset)
```

### `get_sample_value(name, labels=None)`

단일 샘플의 현재 값을 반환하며, 찾지 못하면 `None`을 반환합니다. 단위 테스트에서 사용하기 위한 것이며 프로덕션 용도로는 효율적이지 않습니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 접미사를 포함한 전체 샘플 이름(예: `'my_counter_total'`). |
| `labels` | `Dict[str, str]` | `{}` | 매칭할 레이블 키-값 쌍. 빈 딕셔너리는 레이블 없는 샘플과 일치합니다. |

```python
from prometheus_client import Counter, CollectorRegistry

r = CollectorRegistry()
c = Counter('requests_total', 'Total requests', registry=r)
c.inc(3)

assert r.get_sample_value('requests_total') == 3.0
```

### `set_target_info(labels)`

`target_info` 메트릭으로 노출되는 타깃 메타데이터 레이블을 설정하거나 대체합니다. target info 메트릭을 제거하려면 `None`을 전달합니다.

```python
REGISTRY.set_target_info({'env': 'production', 'region': 'us-east-1'})
```

### `get_target_info()`

현재 target info 레이블을 `Dict[str, str]`로 반환하며, 설정되지 않았으면 `None`을 반환합니다.

```python
info = REGISTRY.get_target_info()
```

## 전역 REGISTRY

`REGISTRY`는 모듈 수준의 기본 인스턴스이며 다음과 같이 만들어집니다.

```python
REGISTRY = CollectorRegistry(auto_describe=True)
```

모든 메트릭 생성자(`Counter`, `Gauge` 등)는 기본적으로 `REGISTRY`에 등록됩니다. 등록을 건너뛰려면 `registry=None`을 전달하고, 사용자 지정 레지스트리를 사용하려면 다른 `CollectorRegistry` 인스턴스를 전달합니다.

```python
from prometheus_client import Counter, CollectorRegistry

# skip global registration — useful in tests
c = Counter('my_counter', 'A counter', registry=None)

# register with a custom registry
r = CollectorRegistry()
c2 = Counter('my_counter', 'A counter', registry=r)
```
