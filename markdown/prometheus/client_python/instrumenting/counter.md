<!-- 원문: https://prometheus.github.io/client_python/instrumenting/counter/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 카운터

카운터는 올라가기만 하는 값을 추적합니다. 처리한 요청, 발생한 오류, 보낸 바이트처럼 세는 것에 사용하세요. 프로세스가 재시작되면 카운터는 0으로 재설정됩니다.

값이 내려갈 수 있다면 대신 [게이지](gauge.md)를 사용하세요.

```python
from prometheus_client import Counter
c = Counter('my_failures', 'Description of counter')
c.inc()     # Increment by 1
c.inc(1.6)  # Increment by given value
```

메트릭 이름에 `_total` 접미사가 있으면 제거됩니다. 카운터의 시계열을 노출할 때 `_total` 접미사가 추가됩니다. OpenMetrics에는 `_total` 접미사가 필요하므로, 이는 OpenMetrics와 Prometheus 텍스트 형식 사이의 호환성을 위한 것입니다.

## 생성자

```python
Counter(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. 시계열을 노출할 때 `_total` 접미사가 자동으로 덧붙습니다. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 메트릭 이름에 덧붙는 선택적 단위 접미사. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='http', name='requests_total'
# produces: myapp_http_requests_total
Counter('requests_total', 'Total requests', namespace='myapp', subsystem='http')
```

## 메서드

### `inc(amount=1, exemplar=None)`

카운터를 주어진 양만큼 증가시킵니다. 양은 음수가 아니어야 합니다.

```python
c.inc()       # increment by 1
c.inc(5)      # increment by 5
c.inc(0.7)    # fractional increments are allowed
```

관측값에 트레이스 컨텍스트를 붙이려면 `exemplar` 딕셔너리를 전달합니다. 예시(exemplar)는 OpenMetrics 형식에서만 렌더링됩니다. 자세한 내용은 [예시](exemplars.md)를 참고하세요.

```python
c.inc(exemplar={'trace_id': 'abc123'})
```

### `reset()`

카운터를 0으로 재설정합니다. 실제 Python 프로세스를 재시작하지 않고 논리적 프로세스가 재시작될 때 사용하세요.

```python
c.reset()
```

### `count_exceptions(exception=Exception)`

코드 블록이나 함수에서 발생한 예외를 셉니다. 데코레이터나 컨텍스트 관리자로 사용할 수 있습니다. 주어진 타입의 예외가 발생할 때마다 카운터를 증가시킵니다.

```python
@c.count_exceptions()
def f():
    pass

with c.count_exceptions():
    pass

# Count only a specific exception type
with c.count_exceptions(ValueError):
    pass
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

웹 애플리케이션에서 메서드와 상태 코드별로 HTTP 요청 추적:

```python
from prometheus_client import Counter, start_http_server

REQUESTS = Counter(
    'requests_total',
    'Total HTTP requests received',
    labelnames=['method', 'status'],
    namespace='myapp',
)
EXCEPTIONS = Counter(
    'exceptions_total',
    'Total unhandled exceptions',
    labelnames=['handler'],
    namespace='myapp',
)

def handle_request(method, handler):
    with EXCEPTIONS.labels(handler=handler).count_exceptions():
        # ... process the request ...
        status = '200'
    REQUESTS.labels(method=method, status=status).inc()

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```

이는 `myapp_requests_total{method="GET",status="200"}` 같은 시계열을 생성합니다.
