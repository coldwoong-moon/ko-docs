<!-- 원문: https://prometheus.github.io/client_python/instrumenting/summary/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서머리

서머리는 관측값을 샘플링하고 총 개수와 합계를 추적합니다. 이벤트의 크기나 기간을 추적하고 평균을 계산하려 하지만 Prometheus 쿼리에서 버킷별 세부 내역이나 분위수가 필요하지 않을 때 사용하세요.

Python 클라이언트는 로컬에서 분위수를 계산하지 않습니다. p50/p95/p99가 필요하면 대신 [히스토그램](histogram.md)을 사용하세요.

```python
from prometheus_client import Summary
s = Summary('request_latency_seconds', 'Description of summary')
s.observe(4.7)    # Observe 4.7 (seconds in this case)
```

서머리는 메트릭마다 두 개의 시계열을 노출합니다.

- `<name>_count` - 총 관측 횟수
- `<name>_sum` - 관측된 모든 값의 합계

## 생성자

```python
Summary(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. 참고: `quantile`은 예약되어 있어 레이블 이름으로 사용할 수 없습니다. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 메트릭 이름에 덧붙는 선택적 단위 접미사. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='worker', name='task_duration_seconds'
# produces: myapp_worker_task_duration_seconds
Summary('task_duration_seconds', 'Task duration', namespace='myapp', subsystem='worker')
```

## 메서드

### `observe(amount)`

단일 관측값을 기록합니다. 양은 일반적으로 양수 또는 0입니다.

```python
s.observe(0.43)   # observe 430ms
s.observe(1024)   # observe 1024 bytes
```

### `time()`

코드 블록이나 함수의 기간(초)을 관측해 서머리에 추가합니다. 가장 최근 기간만 유지하는 `Gauge.time()`과 달리 모든 호출이 누적됩니다. 데코레이터나 컨텍스트 관리자로 사용할 수 있습니다.

```python
@s.time()
def process():
    pass

with s.time():
    pass

with s.time() as t:
    pass
print(t.duration) # observed time in seconds.
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

백그라운드 작업의 기간 추적:

```python
from prometheus_client import Summary, start_http_server

TASK_DURATION = Summary(
    'task_duration_seconds',
    'Time spent processing background tasks',
    labelnames=['task_type'],
    namespace='myapp',
)

def run_task(task_type, task):
    with TASK_DURATION.labels(task_type=task_type).time():
        # ... run the task ...
        pass

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```

이는 다음을 생성합니다.

```
myapp_task_duration_seconds_count{task_type="email"} 120
myapp_task_duration_seconds_sum{task_type="email"} 48.3
```

PromQL에서 다음과 같이 평균 기간을 계산할 수 있습니다.

```
rate(myapp_task_duration_seconds_sum[5m]) / rate(myapp_task_duration_seconds_count[5m])
```
