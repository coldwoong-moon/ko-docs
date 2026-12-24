<!-- 원문: https://prometheus.github.io/client_python/collector/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 수집기

# 프로세스 수집기

Python 클라이언트는 프로세스의 CPU 사용량, RAM, 파일 디스크립터, 시작 시간에 대한 메트릭을 자동으로 내보냅니다. 이들은 모두 `process` 접두사가 붙으며 현재 Linux에서만 사용할 수 있습니다.

namespace와 pid 생성자 인수를 사용하면 다른 프로세스에 대한 메트릭을 내보낼 수 있습니다. 예를 들면 다음과 같습니다.

```
ProcessCollector(namespace='mydaemon', pid=lambda: open('/var/run/daemon.pid').read())
```

# 플랫폼 수집기

클라이언트는 Python에 대한 일부 메타데이터도 자동으로 내보냅니다. Jython을 사용하면 사용 중인 JVM에 대한 메타데이터도 포함됩니다. 이 정보는 `python_info` 메트릭의 레이블로 제공됩니다. 정보를 담는 것은 레이블이므로 메트릭의 값은 1입니다.

# 기본 수집기 메트릭 비활성화

기본적으로 수집된 `process`, `gc`, `platform` 수집기 메트릭이 내보내집니다. 이 정보가 도움이 되지 않으면 다음과 같이 비활성화할 수 있습니다.

```python
import prometheus_client

prometheus_client.REGISTRY.unregister(prometheus_client.GC_COLLECTOR)
prometheus_client.REGISTRY.unregister(prometheus_client.PLATFORM_COLLECTOR)
prometheus_client.REGISTRY.unregister(prometheus_client.PROCESS_COLLECTOR)
```

## API 레퍼런스

### ProcessCollector

```python
ProcessCollector(namespace='', pid=lambda: 'self', proc='/proc', registry=REGISTRY)
```

`/proc`에서 프로세스 메트릭을 수집합니다. Linux에서만 사용할 수 있습니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `namespace` | `str` | `''` | 모든 메트릭 이름에 추가되는 접두사. 예를 들어 `'mydaemon'`은 `mydaemon_process_cpu_seconds_total`을 생성합니다. |
| `pid` | `Callable[[], int or str]` | `lambda: 'self'` | 모니터링할 PID를 반환하는 호출 가능 객체. `'self'`는 현재 프로세스를 모니터링합니다. |
| `proc` | `str` | `'/proc'` | proc 파일 시스템의 경로. 테스트나 마운트 지점이 표준이 아닌 컨테이너 환경에서 유용합니다. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. |

내보내는 메트릭:

| 메트릭 | 설명 |
|--------|-------------|
| `process_cpu_seconds_total` | 총 사용자 및 시스템 CPU 시간(초). |
| `process_virtual_memory_bytes` | 가상 메모리 크기(바이트). |
| `process_resident_memory_bytes` | 상주 메모리 크기(바이트). |
| `process_start_time_seconds` | Unix 에포크 이후의 시작 시간(초). |
| `process_open_fds` | 열린 파일 디스크립터 수. |
| `process_max_fds` | 열린 파일 디스크립터의 최대 수. |

모듈 수준의 `PROCESS_COLLECTOR`는 `REGISTRY`에 등록된 기본 인스턴스입니다.

### PlatformCollector

```python
PlatformCollector(registry=REGISTRY, platform=None)
```

Python 런타임 메타데이터를 레이블이 있는 `python_info` 게이지 메트릭으로 내보냅니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. |
| `platform` | 모듈 | `None` | `platform` 모듈을 재정의합니다. 테스트용입니다. |

`python_info`의 레이블: `version`, `implementation`, `major`, `minor`, `patchlevel`.
Jython에서는 추가 레이블 `jvm_version`, `jvm_release`, `jvm_vendor`, `jvm_name`이 추가됩니다.

모듈 수준의 `PLATFORM_COLLECTOR`는 `REGISTRY`에 등록된 기본 인스턴스입니다.

### GCCollector

```python
GCCollector(registry=REGISTRY)
```

Python 가비지 컬렉터 통계를 내보냅니다. CPython에서만 활성화됩니다(다른 구현에서는 조용히 건너뜀).

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. |

내보내는 메트릭:

| 메트릭 | 설명 |
|--------|-------------|
| `python_gc_objects_collected_total` | GC 중에 수집된 객체(세대별). |
| `python_gc_objects_uncollectable_total` | GC 중에 발견된 수집할 수 없는 객체(세대별). |
| `python_gc_collections_total` | 각 세대가 수집된 횟수. |

모듈 수준의 `GC_COLLECTOR`는 `REGISTRY`에 등록된 기본 인스턴스입니다.
