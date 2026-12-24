<!-- 원문: https://prometheus.github.io/client_python/instrumenting/histogram/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 히스토그램

히스토그램은 관측값을 샘플링하고 설정 가능한 버킷별로 셉니다. 요청 지연 시간이나 응답 크기 같은 분포를 추적하고 쿼리에서 분위수(p50, p95, p99)를 계산해야 할 때 사용하세요.

```python
from prometheus_client import Histogram
h = Histogram('request_latency_seconds', 'Description of histogram')
h.observe(4.7)    # Observe 4.7 (seconds in this case)
```

히스토그램은 메트릭마다 세 개의 시계열을 노출합니다.

- `<name>_bucket{le="<bound>"}` - 값이 le 이하인 관측 횟수(누적)
- `<name>_sum` - 관측된 모든 값의 합계
- `<name>_count` - 총 관측 횟수

가장 낮은 버킷 경계가 음수이면 OpenMetrics 1.0 출력에서는 `_sum`과 `_count`가 빠집니다. OpenMetrics 1.0은 음수 버킷이 있는 히스토그램의 합계를 허용하지 않으며 합계와 함께일 때만 `_count`를 허용하기 때문입니다. `+Inf` 버킷에는 여전히 개수가 있습니다. OpenMetrics 2.0을 포함한 다른 형식은 둘 다 유지합니다.

## 생성자

```python
Histogram(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY, buckets=DEFAULT_BUCKETS)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. 참고: `le`는 예약되어 있어 레이블 이름으로 사용할 수 없습니다. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 메트릭 이름에 덧붙는 선택적 단위 접미사. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |
| `buckets` | `Sequence[float]` | `DEFAULT_BUCKETS` | 히스토그램 버킷의 상한. 오름차순이어야 합니다. `+Inf`는 항상 자동으로 덧붙습니다. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='http', name='request_duration_seconds'
# produces: myapp_http_request_duration_seconds
Histogram('request_duration_seconds', 'Latency', namespace='myapp', subsystem='http')
```

기본 버킷은 일반적인 웹/RPC 요청 지연 시간(초)을 포괄하도록 의도되었으며 `Histogram.DEFAULT_BUCKETS`로 접근할 수 있습니다.

```
.005, .01, .025, .05, .075, .1, .25, .5, .75, 1.0, 2.5, 5.0, 7.5, 10.0, +Inf
```

워크로드에 맞게 조정된 버킷으로 재정의하려면 다음과 같이 합니다.

```python
h = Histogram('request_latency_seconds', 'Latency', buckets=[.1, .5, 1, 2, 5])
```

## 메서드

### `observe(amount, exemplar=None)`

단일 관측값을 기록합니다. 양은 일반적으로 양수 또는 0입니다.

```python
h.observe(0.43)   # observe 430ms
```

관측값에 트레이스 컨텍스트를 붙이려면 `exemplar` 딕셔너리를 전달합니다. 예시(exemplar)는 OpenMetrics 형식에서만 렌더링됩니다. 자세한 내용은 [예시](exemplars.md)를 참고하세요.

```python
h.observe(0.43, exemplar={'trace_id': 'abc123'})
```

### `time()`

코드 블록이나 함수의 기간(초)을 관측해 히스토그램에 추가합니다. 가장 최근 기간만 유지하는 `Gauge.time()`과 달리 모든 호출이 누적됩니다. 데코레이터나 컨텍스트 관리자로 사용할 수 있습니다.

```python
@h.time()
def process():
    pass

with h.time():
    pass

with h.time() as t:
    pass
print(t.duration) # observed time in seconds.
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

워크로드에 맞게 조정된 사용자 지정 버킷으로 HTTP 요청 지연 시간 추적:

```python
from prometheus_client import Histogram, start_http_server

REQUEST_LATENCY = Histogram(
    'request_duration_seconds',
    'HTTP request latency',
    labelnames=['method', 'endpoint'],
    namespace='myapp',
    buckets=[.01, .05, .1, .25, .5, 1, 2.5, 5],
)

def handle_request(method, endpoint):
    with REQUEST_LATENCY.labels(method=method, endpoint=endpoint).time():
        # ... handle the request ...
        pass

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```

이는 다음과 같은 시계열을 생성합니다.

```
myapp_request_duration_seconds_bucket{method="GET",endpoint="/api/users",le="0.1"} 42
myapp_request_duration_seconds_sum{method="GET",endpoint="/api/users"} 3.7
myapp_request_duration_seconds_count{method="GET",endpoint="/api/users"} 50
```
