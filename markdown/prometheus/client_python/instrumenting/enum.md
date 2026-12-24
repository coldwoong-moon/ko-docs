<!-- 원문: https://prometheus.github.io/client_python/instrumenting/enum/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Enum

Enum은 어떤 대상이 현재 고정된 상태 집합 중 어느 상태에 있는지 추적합니다. 한 번에 하나의 상태만 활성화됩니다. 작업 상태 머신이나 수명 주기 단계 같은 것에 사용하세요.

```python
from prometheus_client import Enum
e = Enum('my_task_state', 'Description of enum',
        states=['starting', 'running', 'stopped'])
e.state('running')
```

Enum은 상태마다 하나의 시계열을 노출합니다.

- `<name>{<name>="<state>"}` - 현재 상태이면 1, 그렇지 않으면 0

나열된 첫 번째 상태가 기본값입니다.

참고: Enum 메트릭은 다중 프로세스 모드에서 작동하지 않습니다.

## 생성자

```python
Enum(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY, states=[])
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. 메트릭 이름 자체는 레이블 이름으로 사용할 수 없습니다. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 지원되지 않으며 `ValueError`를 발생시킵니다. Enum 메트릭은 단위를 가질 수 없습니다. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |
| `states` | `List[str]` | 필수 | 유효한 상태의 전체 목록. 비어 있지 않아야 합니다. 첫 번째 항목이 초기 상태입니다. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='worker', name='state'
# produces: myapp_worker_state
Enum('state', 'Worker state', states=['idle', 'running', 'error'], namespace='myapp', subsystem='worker')
```

## 메서드

### `state(state)`

현재 상태를 설정합니다. 값은 `states` 목록에 전달된 문자열 중 하나여야 합니다. 상태를 인식할 수 없으면 `ValueError`를 발생시킵니다.

```python
e.state('running')
e.state('stopped')
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

백그라운드 워커의 수명 주기 상태 추적:

```python
from prometheus_client import Enum, start_http_server

WORKER_STATE = Enum(
    'worker_state',
    'Current state of the background worker',
    states=['idle', 'running', 'error'],
    namespace='myapp',
)

def process_job():
    WORKER_STATE.state('running')
    try:
        # ... do work ...
        pass
    except Exception:
        WORKER_STATE.state('error')
        raise
    finally:
        WORKER_STATE.state('idle')

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```

이는 다음을 생성합니다.

```
myapp_worker_state{myapp_worker_state="idle"} 0.0
myapp_worker_state{myapp_worker_state="running"} 1.0
myapp_worker_state{myapp_worker_state="error"} 0.0
```
