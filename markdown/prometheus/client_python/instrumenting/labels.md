<!-- 원문: https://prometheus.github.io/client_python/instrumenting/labels/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레이블

모든 메트릭은 레이블을 가질 수 있으며, 이를 통해 관련된 시계열을 그룹화할 수 있습니다.

[이름 짓기](../../practices/naming.md)와 [레이블](../../practices/instrumentation.md#use-labels)에 대한 모범 사례를 참고하세요.

카운터를 예로 들면 다음과 같습니다.

```python
from prometheus_client import Counter
c = Counter('my_requests_total', 'HTTP Failures', ['method', 'endpoint'])
c.labels('get', '/').inc()
c.labels('post', '/submit').inc()
```

레이블은 키워드 인수로도 전달할 수 있습니다.

```python
from prometheus_client import Counter
c = Counter('my_requests_total', 'HTTP Failures', ['method', 'endpoint'])
c.labels(method='get', endpoint='/').inc()
c.labels(method='post', endpoint='/submit').inc()
```

클라이언트는 레이블이 어떤 값을 가질 수 있는지 알 수 없으므로 레이블이 있는 메트릭은 선언할 때 초기화되지 않습니다. `.labels()` 메서드만 호출하여 레이블 값을 초기화하는 것이 좋습니다.

```python
from prometheus_client import Counter
c = Counter('my_requests_total', 'HTTP Failures', ['method', 'endpoint'])
c.labels('get', '/')
c.labels('post', '/submit')
```

## 레이블 집합 제거

### `remove(*labelvalues)`

메트릭에서 특정 레이블 집합을 제거합니다. 값은 `labelnames`를 선언한 것과 같은 순서로 전달해야 합니다.

```python
c = Counter('my_requests_total', 'HTTP Failures', ['method', 'endpoint'])
c.labels('get', '/').inc()
c.remove('get', '/')
```

### `remove_by_labels(labels)`

주어진 레이블 이름과 값의 딕셔너리와 부분적으로 일치하는 모든 레이블 집합을 제거합니다.

```python
c.remove_by_labels({'method': 'get'})  # removes all labelsets where method='get'
```

### `clear()`

메트릭에서 모든 레이블 집합을 한 번에 제거합니다.

```python
c.clear()
```
