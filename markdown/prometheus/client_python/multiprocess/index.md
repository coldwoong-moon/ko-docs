<!-- 원문: https://prometheus.github.io/client_python/multiprocess/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 프로세스 모드

Prometheus 클라이언트 라이브러리는 메트릭이 워커 사이에 공유되는 스레드 모델을 전제로 합니다. 이는 대규모 워크로드를 처리하기 위해 스레드보다 프로세스를 두는 것이 일반적인 Python 같은 언어에서는 그다지 잘 작동하지 않습니다.

이를 처리하기 위해 클라이언트 라이브러리를 다중 프로세스 모드로 둘 수 있습니다. 여기에는 여러 제한이 있습니다.

- 레지스트리를 평소처럼 사용할 수 없습니다.
    - 인스턴스화된 모든 메트릭이 수집됩니다.
    - 나중에 `MultiProcessCollector`가 사용하는 레지스트리에 메트릭을 등록하면 중복 메트릭이 내보내질 수 있습니다.
    - 메트릭 필터링은 생성자가 `support_collectors_without_names=True`로 호출된 경우에만 작동하며, 비효율적일 수 있습니다.
- 사용자 지정 수집기(예: cpu 및 메모리 메트릭)가 작동하지 않습니다.
- 게이지에서 `set_function`을 사용할 수 없습니다.
- Info와 Enum 메트릭이 작동하지 않습니다.
- pushgateway를 사용할 수 없습니다.
- 게이지에서 `pid` 레이블을 사용할 수 없습니다.
- 예시(exemplar)가 지원되지 않습니다.
- 레이블의 제거(remove)와 비우기(clear)는 현재 다중 프로세스 모드에서 지원되지 않습니다.

작동시키려면 여러 단계가 필요합니다.

**1. 배포**:

`PROMETHEUS_MULTIPROC_DIR` 환경 변수를 클라이언트 라이브러리가 메트릭에 사용할 수 있는 디렉터리로 설정해야 합니다. 이 디렉터리는 존재해야 하며, 프로세스/Gunicorn 실행 사이에 메트릭이 만들어지기 전에 비워야 합니다. 이를 수행하기에 가장 간단한 곳은 시작 셸 스크립트입니다.

```shell
rm -rf "$PROMETHEUS_MULTIPROC_DIR"
mkdir -p "$PROMETHEUS_MULTIPROC_DIR"
exec gunicorn ...
```

이미 메트릭을 정의한 프로세스 안에서(예: Celery `worker_init` 시그널 핸들러에서) 디렉터리를 비우면 그 프로세스의 메트릭이 망가집니다. 레이블이 없는 메트릭은 메트릭이 정의되는 즉시(보통 임포트 시점) 값을 만들고, 그와 함께 그 메트릭 타입에 대한 프로세스의 `.db` 파일을 만듭니다. 파일이 삭제된 뒤에도 프로세스는 계속 그 파일에 쓰므로, 비운 뒤 처음 사용되는 레이블이 있는 메트릭을 포함해 그 프로세스에서 해당 타입의 모든 메트릭이 조용히 보고되지 않게 됩니다. Gunicorn 워커나 Celery prefork 풀처럼 비운 뒤에 포크된 프로세스는 새 파일을 열므로 영향을 받지 않지만, `threads` 또는 `solo` 풀을 실행하는 Celery 워커는 영향을 받습니다.

이 환경 변수는 Python에서 직접 설정하지 말고 시작 셸 스크립트에서 설정해야 합니다(그렇지 않으면 자식 프로세스로 전파되지 않을 수 있음).

참고: Linux용 Windows 하위 시스템(WSL)에서는 `PROMETHEUS_MULTIPROC_DIR`을 Windows에서 마운트된 경로(예: `/mnt/c/...`)가 아니라 Linux 네이티브 파일 시스템 경로(예: `/tmp` 또는 `/home/<user>`)로 설정하세요. Windows에서 마운트된 파일 시스템에서는 프로세스별 메트릭 파일이 잘못된 내부 오프셋으로 기록되어 수집기가 조용히 아무 데이터도 읽지 못할 수 있습니다.

이 디렉터리에는 메모리 기반 파일 시스템을 선호하세요. `tmpfs` 마운트, `/dev/shm`, 또는 Kubernetes에서는 `medium: Memory`인 `emptyDir` 볼륨입니다. 모든 메트릭 업데이트는 이 디렉터리의 메모리 매핑 파일에 기록됩니다. 디스크 기반 파일 시스템에서는 디스크가 바쁜 동안 커널이 그 쓰기를 1초 이상 기다리게 할 수 있고, 스레드는 기다리는 동안 GIL을 보유하므로 프로세스의 모든 스레드가 멈춥니다. 메모리 기반 파일 시스템의 파일은 머신이나 컨테이너의 메모리에 포함됩니다.

**2. 메트릭 수집기**:

애플리케이션은 새 `CollectorRegistry`를 초기화하고 그 안에 다중 프로세스 수집기를 저장해야 합니다. 메트릭이 `MultiProcessCollector`가 사용하는 수집기에 스스로 등록되는 것을 피하기 위해 요청 컨텍스트 안에서 이 레지스트리를 만드는 것이 모범 사례입니다. 메트릭이 등록된 레지스트리를 `MultiProcessCollector`가 사용하면, 다중 프로세스용 하나와 요청을 처리하는 프로세스용 하나로 중복 메트릭이 내보내질 수 있습니다.

```python
from prometheus_client import multiprocess
from prometheus_client import generate_latest, CollectorRegistry, CONTENT_TYPE_LATEST, Counter

MY_COUNTER = Counter('my_counter', 'Description of my counter')

# Expose metrics.
def app(environ, start_response):
    registry = CollectorRegistry(support_collectors_without_names=True)
    multiprocess.MultiProcessCollector(registry)
    data = generate_latest(registry)
    status = '200 OK'
    response_headers = [
        ('Content-type', CONTENT_TYPE_LATEST),
        ('Content-Length', str(len(data)))
    ]
    start_response(status, response_headers)
    return iter([data])
```

**3. Gunicorn 설정**:

`gunicorn` 설정 파일에는 다음 함수가 포함되어야 합니다.

```python
from prometheus_client import multiprocess

def child_exit(server, worker):
    multiprocess.mark_process_dead(worker.pid)
```

**4. 메트릭 튜닝(게이지)**:

다중 프로세스 애플리케이션에서 `Gauge`를 사용할 때는 각 프로세스가 보고한 메트릭을 어떻게 처리할지 결정해야 합니다. 게이지에는 실행할 수 있는 여러 모드가 있으며 `multiprocess_mode` 매개변수로 선택할 수 있습니다.

- 'all': 기본값. (살아 있거나 죽은) 프로세스마다 시계열을 반환하며, 프로세스의 `pid`로 레이블됩니다(레이블은 내부적으로 추가됨).
- 'min': (살아 있거나 죽은) 모든 프로세스 값의 최솟값인 단일 시계열을 반환합니다.
- 'max': (살아 있거나 죽은) 모든 프로세스 값의 최댓값인 단일 시계열을 반환합니다.
- 'sum': (살아 있거나 죽은) 모든 프로세스 값의 합계인 단일 시계열을 반환합니다.
- 'mostrecent': (살아 있거나 죽은) 모든 프로세스 중 가장 최근 값인 단일 시계열을 반환합니다.

모드 앞에 'live'를 붙이면 같은 결과를 반환하되 살아 있는 프로세스만 고려합니다(예: 'liveall, 'livesum', 'livemax', 'livemin', 'livemostrecent').

```python
from prometheus_client import Gauge

# Example gauge
IN_PROGRESS = Gauge("inprogress_requests", "help", multiprocess_mode='livesum')
```

## API 레퍼런스

### `MultiProcessCollector(registry, path=None)`

다중 프로세스 디렉터리의 모든 프로세스가 기록한 메트릭을 집계하는 수집기입니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `registry` | `CollectorRegistry` | 필수 | 등록할 레지스트리. 중복 메트릭을 피하려면 요청 컨텍스트 안에서 만든 레지스트리를 전달합니다. |
| `path` | `Optional[str]` | `None` | 프로세스별 메트릭 파일이 들어 있는 디렉터리의 경로. 기본값은 `PROMETHEUS_MULTIPROC_DIR` 환경 변수입니다. |

`path`가 설정되지 않았거나 기존 디렉터리를 가리키지 않으면 `ValueError`를 발생시킵니다.

```python
from prometheus_client import multiprocess, CollectorRegistry

def app(environ, start_response):
    registry = CollectorRegistry(support_collectors_without_names=True)
    multiprocess.MultiProcessCollector(registry)
    ...
```

환경 변수 대신 사용자 지정 경로를 사용하려면 다음과 같이 합니다.

```python
collector = multiprocess.MultiProcessCollector(registry, path='/var/run/prom')
```

### `mark_process_dead(pid, path=None)`

죽은 프로세스의 프로세스별 메트릭 파일을 제거합니다. 오래된 `live*` 게이지 값이 쌓이는 것을 막으려면 워커가 종료될 때 프로세스 관리자에서 이를 호출하세요.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `pid` | `int` | 필수 | 종료된 프로세스의 PID. |
| `path` | `Optional[str]` | `None` | 다중 프로세스 디렉터리의 경로. 기본값은 `PROMETHEUS_MULTIPROC_DIR` 환경 변수입니다. |

`None`을 반환합니다. `live*` 게이지 모드(예: `livesum`, `liveall`)의 파일만 제거합니다. live가 아닌 모드의 파일은 그대로 남으므로 재시작 시 디렉터리를 비울 때까지 마지막 값이 계속 표시됩니다.

```python
# Gunicorn config
from prometheus_client import multiprocess

def child_exit(server, worker):
    multiprocess.mark_process_dead(worker.pid)
```
