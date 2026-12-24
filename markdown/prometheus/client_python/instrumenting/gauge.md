<!-- 원문: https://prometheus.github.io/client_python/instrumenting/gauge/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 게이지

게이지는 올라가거나 내려갈 수 있는 값을 추적합니다. 활성 연결, 큐 깊이, 메모리 사용량, 온도처럼 특정 시점에 샘플링하는 것에 사용하세요.

```python
from prometheus_client import Gauge
g = Gauge('my_inprogress_requests', 'Description of gauge')
g.inc()      # Increment by 1
g.dec(10)    # Decrement by given value
g.set(4.2)   # Set to a given value
```

## 생성자

```python
Gauge(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY, multiprocess_mode='all')
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 메트릭 이름에 덧붙는 선택적 단위 접미사. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |
| `multiprocess_mode` | `str` | `'all'` | 여러 프로세스에 걸쳐 이 게이지를 집계하는 방법. [다중 프로세스 모드](../multiprocess/index.md)를 참고하세요. 옵션: `all`, `liveall`, `min`, `livemin`, `max`, `livemax`, `sum`, `livesum`, `mostrecent`, `livemostrecent`. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='db', name='connections_active'
# produces: myapp_db_connections_active
Gauge('connections_active', 'Active DB connections', namespace='myapp', subsystem='db')
```

## 메서드

### `inc(amount=1)`

게이지를 주어진 양만큼 증가시킵니다.

```python
g.inc()    # increment by 1
g.inc(3)   # increment by 3
```

참고: `multiprocess_mode`가 `mostrecent` 또는 `livemostrecent`이면 `RuntimeError`를 발생시킵니다.

### `dec(amount=1)`

게이지를 주어진 양만큼 감소시킵니다.

```python
g.dec()    # decrement by 1
g.dec(3)   # decrement by 3
```

참고: `multiprocess_mode`가 `mostrecent` 또는 `livemostrecent`이면 `RuntimeError`를 발생시킵니다.

### `set(value)`

게이지를 주어진 값으로 설정합니다.

```python
g.set(42.5)
```

### `set_to_current_time()`

게이지를 현재 Unix 타임스탬프(초)로 설정합니다. 이벤트가 마지막으로 발생한 시점을 추적하는 데 유용합니다.

```python
g.set_to_current_time()
```

### `track_inprogress()`

코드 블록이나 함수에 진입할 때 게이지를 증가시키고 빠져나갈 때 감소시킵니다. 데코레이터나 컨텍스트 관리자로 사용할 수 있습니다.

```python
@g.track_inprogress()
def process_job():
    pass

with g.track_inprogress():
    pass
```

### `time()`

게이지를 코드 블록이나 함수의 가장 최근 실행 기간(초)으로 설정합니다. 모든 관측값을 누적하는 `Histogram.time()`과 `Summary.time()`과 달리, 이는 매번 게이지를 최신 기간으로 덮어씁니다. 데코레이터나 컨텍스트 관리자로 사용할 수 있습니다.

```python
@g.time()
def process():
    pass

with g.time():
    pass

with g.time() as t:
    pass
print(t.duration) # observed time in seconds.
```

### `set_function(f)`

게이지 값을 반환하는 콜백 함수를 바인딩합니다. 함수는 메트릭이 스크레이프될 때마다 호출됩니다. 이를 호출한 뒤에는 다른 모든 메서드가 아무 동작도 하지 않게 됩니다.

```python
queue = []
g.set_function(lambda: len(queue))
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

활성 데이터베이스 연결과 큐 깊이 추적:

```python
from prometheus_client import Gauge, start_http_server

ACTIVE_CONNECTIONS = Gauge(
    'connections_active',
    'Number of active database connections',
    namespace='myapp',
)
QUEUE_SIZE = Gauge(
    'job_queue_size',
    'Number of jobs waiting in the queue',
    namespace='myapp',
)

job_queue = []
QUEUE_SIZE.set_function(lambda: len(job_queue))

def acquire_connection():
    ACTIVE_CONNECTIONS.inc()

def release_connection():
    ACTIVE_CONNECTIONS.dec()

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```
