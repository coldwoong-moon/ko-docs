<!-- 원문: https://docs.langchain.com/langsmith/agent-server-scale | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 확장을 위한 Agent Server 구성하기

셀프 호스팅 배포에서 Agent Server를 조정합니다. 쓰기 부하, 읽기 부하, 다양한 부하 패턴을 위한 Helm 구성 예제를 다룹니다.

LangSmith Agent Server의 기본 구성은 다양한 워크로드에서 상당한 읽기 부하와 쓰기 부하를 처리하도록 설계되었습니다. 아래에 설명된 모범 사례를 따르면 특정 워크로드에 최적으로 동작하도록 Agent Server를 조정할 수 있습니다. 이 페이지는 셀프 호스팅 배포에서 Agent Server를 확장할 때의 고려 사항을 설명하고 구성 예제를 제공합니다.

이 페이지는 배포된 에이전트를 실행하는 Agent Server를 다룹니다. 트레이스를 수집하고 평가를 실행하는 셀프 호스팅 LangSmith 인스턴스를 확장하려면 [확장을 위한 LangSmith 구성하기](https://docs.langchain.com/langsmith/self-host-scale)를 참고하세요.

!!! tip

    API 서버와 큐 워커가 컨테이너 수준에서 어떻게 동작하는지 아직 익숙하지 않다면 먼저 [런타임 아키텍처](agent-server.md#runtime-architecture) 개요를 읽어 보세요.

[클라우드](cloud-platform-features.md#scaling)에서는 플랫폼이 자동으로 오토스케일링하므로 아래의 Helm 구성이 적용되지 않습니다.

컨트롤 플레인이 관리하는 셀프 호스팅 배포에서 `resource_spec`으로 CPU 목표, CPU 제한, 확장 및 축소 동작을 설정하려면 [Agent Server 오토스케일링 사용자 지정하기](https://docs.langchain.com/langsmith/self-hosted-autoscaling-overrides)를 참고하세요. 그 방법은 아래의 독립형 차트 예제와 별개입니다.

## 요청 동시성과 실행 동시성

Agent Server의 확장 방식은 서로 독립적인 두 종류의 동시성이 결정하며, 각각 따로 제어합니다.

- **요청 동시성**은 배포가 한 번에 처리하는 API 요청(실행 생성, 스레드 상태 읽기, 결과 스트리밍)의 수입니다. API 서버는 요청을 비동기로 처리하며, 요청 동시성은 API 서버 레플리카 수에 따라 수평으로 확장됩니다.
- **실행 동시성**은 한 번에 처리되는 실행의 수입니다. 단일 큐 워커는 최대 [`N_JOBS_PER_WORKER`](env-var-self-hosted.md)개(기본값 10)의 실행을 동시에 처리합니다. 실행 동시성의 상한은 큐 워커 수에 `N_JOBS_PER_WORKER`를 곱한 값입니다.

실행 생성은 빠른 쓰기 요청입니다. API 서버는 대기 중인 실행을 저장하고, 실행이 처리되기를 기다리지 않고 즉시 반환합니다. 모든 실행 슬롯이 사용 중이면 추가 실행은 슬롯이 빌 때까지 [큐](agent-server.md#run-execution-lifecycle)에서 기다립니다. `N_JOBS_PER_WORKER`를 높이거나 큐 워커를 추가하면 실행 처리량이 늘어나지만, 배포가 동시에 처리할 수 있는 요청 수는 바뀌지 않습니다.

## 쓰기 부하

쓰기 부하는 주로 다음 요인에서 발생합니다.

- 새 [실행](background-run.md) 생성
- 실행 처리 중 새 체크포인트 생성
- 장기 메모리에 쓰기
- 새 [스레드](use-threads.md) 생성
- 새 [어시스턴트](assistants.md) 생성
- 실행, 체크포인트, 스레드, 어시스턴트, 크론 작업 삭제

쓰기 부하를 주로 처리하는 구성 요소는 다음과 같습니다.

- API 서버: 최초 요청과 데이터베이스로의 데이터 저장을 처리합니다.
- 큐 워커: 실행의 처리를 담당합니다.
- Redis: 진행 중인 실행에 대한 임시 데이터의 저장을 처리합니다.
- Postgres: 실행, 스레드, 어시스턴트, 크론 작업, 체크포인팅, 장기 메모리를 포함한 모든 데이터의 저장을 처리합니다.

### 어시스턴트 특성에 따라 `N_JOBS_PER_WORKER` 조정하기

[`N_JOBS_PER_WORKER`](env-var-self-hosted.md)의 기본값은 10입니다. 어시스턴트의 특성에 따라 이 값을 변경해 단일 큐 워커가 한 번에 처리할 수 있는 최대 실행 수를 조정할 수 있습니다.

`N_JOBS_PER_WORKER`를 변경할 때의 일반적인 지침은 다음과 같습니다.

- 어시스턴트가 CPU 제약적이면 기본값 10으로 충분할 가능성이 높습니다. 큐 워커의 CPU 사용량이 과도하거나 실행 처리가 지연된다면 `N_JOBS_PER_WORKER`를 낮출 수 있습니다.
- 어시스턴트가 메모리 제약적이거나 큐 워커가 메모리 제한에 가까워지고 있다면 `N_JOBS_PER_WORKER`를 낮춰 워커당 동시 실행 수를 줄이세요.
- 어시스턴트가 IO 제약적이면 `N_JOBS_PER_WORKER`를 높여 워커당 더 많은 동시 실행을 처리하세요.

`N_JOBS_PER_WORKER`에는 상한이 없습니다. 하지만 큐 워커는 새 실행을 가져올 때 탐욕적으로 동작합니다. 즉, 사용 가능한 작업 수만큼 실행을 가져와 즉시 처리하기 시작합니다. 트래픽이 급증하는 환경에서 `N_JOBS_PER_WORKER`를 너무 높게 설정하면 워커 활용이 불균형해지고, 실행 처리 시간이 늘어나며, 큐 워커의 메모리 사용량이 높아질 수 있습니다.

### 동기 블로킹 작업 피하기

코드에서 동기 블로킹 작업을 피하고 비동기 작업을 우선 사용하세요. 긴 동기 작업은 메인 이벤트 루프를 블로킹하여 요청 시간과 실행 처리 시간을 늘리고 타임아웃을 일으킬 수 있습니다.

예를 들어 1초 동안 대기해야 하는 애플리케이션을 생각해 봅시다. 다음과 같은 동기 코드 대신

```python
import time

def my_function():
    time.sleep(1)
```

다음과 같은 비동기 코드를 사용하세요.

```python
import asyncio

async def my_function():
    await asyncio.sleep(1)
```

어시스턴트에 동기 블로킹 작업이 필요하다면 `asyncio.to_thread()`나 동등한 방법으로 실행하세요.

### 중복 체크포인팅 최소화하기

데이터의 내구성을 보장하는 데 필요한 최솟값으로 [`durability`](https://docs.langchain.com/oss/python/langgraph/checkpointers#durability-modes)를 설정해 중복 체크포인팅을 최소화하세요.

기본 내구성 모드는 `"async"`이며, 각 단계 후 비동기로 체크포인트를 씁니다. 어시스턴트가 실행의 최종 상태만 저장하면 된다면 `durability`를 `"exit"`로 설정해 실행의 최종 상태만 저장할 수 있습니다. 실행을 만들 때 다음과 같이 설정합니다.

```python
from langgraph_sdk import get_client

client = get_client(url=<DEPLOYMENT_URL>)
thread = await client.threads.create()
run = await client.runs.create(
    thread_id=thread["thread_id"],
    assistant_id="agent",
    durability="exit"
)
```

### 큐 워커 활성화하기

기본적으로 API 서버가 큐를 관리하며 큐 워커를 사용하지 않습니다. `queue.enabled`를 `true`로 설정해 큐 워커를 활성화하세요.

```yaml
queue:
  enabled: true
```

그러면 큐 관리가 API 서버에서 전용 큐 워커로 옮겨져 API 서버의 부하가 줄고, API 서버는 요청 처리에 집중할 수 있습니다.

### 예상 처리량에 맞게 작업 크기 정하기

이 절은 실행 처리 용량(큐 워커)의 크기를 정하며, 이는 요청 처리 용량(API 서버 레플리카)과 별개입니다. 자세한 내용은 [요청 동시성과 실행 동시성](#request-vs-run-concurrency)을 참고하세요.

병렬로 처리하는 실행이 많을수록 부하를 감당하는 데 더 많은 작업이 필요합니다. 사용 가능한 작업을 확장하는 주요 매개변수는 두 가지입니다.

- `number_of_queue_workers`: 프로비저닝한 큐 워커 수.
- `N_JOBS_PER_WORKER`: 단일 큐 워커가 한 번에 처리할 수 있는 실행 수. 기본값은 10입니다.

사용 가능한 작업 수는 다음 식으로 계산할 수 있습니다.

```
available_jobs = number_of_queue_workers * N_JOBS_PER_WORKER
```

처리량은 사용 가능한 작업이 초당 처리할 수 있는 실행 수입니다.

```
throughput_per_second = available_jobs / average_run_execution_time_seconds
```

따라서 예상되는 정상 상태 처리량을 지원하기 위해 프로비저닝해야 하는 최소 큐 워커 수는 다음과 같습니다.

```
number_of_queue_workers = throughput_per_second * average_run_execution_time_seconds / N_JOBS_PER_WORKER
```

### 급증하는 쓰기 워크로드를 위한 오토스케일링 구성하기

오토스케일링은 기본적으로 비활성화되어 있지만 급증하는 워크로드에서는 구성해야 합니다. 앞 절과 같은 계산을 사용해, 예상 최대 처리량을 기준으로 오토스케일러가 확장할 수 있는 최대 큐 워커 수를 정할 수 있습니다.

### 스트리밍을 위한 Redis 메모리 크기 정하기

Agent Server v0.19.0rc1부터 Redis는 모든 실행의 스트리밍 이벤트를 저장하므로, 실행이 스트리밍하는 양에 따라 메모리가 늘어납니다. 스레드에 새 이벤트가 생길 때마다 그 스레드에서 [`RESUMABLE_STREAM_TTL_SECONDS`](env-var-cloud.md#resumable_stream_ttl_seconds)(기본값 `120`초)보다 오래된 이벤트가 정리됩니다. 나머지 이벤트는 스레드의 가장 최근 이벤트로부터 `RESUMABLE_STREAM_TTL_SECONDS` 후에 만료되므로, 이벤트는 최대 TTL의 두 배 동안 Redis에 남습니다.

저장된 이벤트를 위해 Redis에는 최소한 다음 메모리가 필요합니다.

```
stream_memory_bytes = peak_streamed_bytes_per_second * (RESUMABLE_STREAM_TTL_SECONDS + min(p95_run_duration_seconds, RESUMABLE_STREAM_TTL_SECONDS)) * 1.35
```

계수 `1.35`는 Redis가 이벤트 바이트 외에 추가로 사용하는 메모리를 반영합니다. `stream_memory_bytes`를 `maxmemory`보다 작게 유지하고, 스트림을 재생하거나 읽는 클라이언트를 위한 여유 공간을 더 남겨 두세요. 예를 들어 기본 TTL에서 `maxmemory`가 제한의 75%인 2Gi Redis는 실행이 120초 이상 지속될 때 초당 최대 약 5MB, 실행이 짧을 때 초당 최대 약 10MB의 스트리밍 이벤트를 보관합니다.

셀프 호스팅 배포나 [`REDIS_URI_CUSTOM`](env-var-cloud.md#redis_uri_custom)으로 설정한 것처럼 직접 운영하는 Redis 인스턴스에서는 `maxmemory`를 메모리 제한보다 작게 설정하고 `maxmemory-policy`를 `noeviction`으로 설정하세요. Redis가 `maxmemory`에 도달하면 이벤트가 만료될 때까지 새 쓰기를 거부합니다. `maxmemory`가 없으면 가득 찬 Redis는 메모리가 부족해져 빈 상태로 다시 시작되며, 이때 큐에 있는 실행이 손실되고 열린 스트림이 모두 중단됩니다.

## 읽기 부하

읽기 부하는 주로 다음 요인에서 발생합니다.

- [실행](background-run.md)의 결과 가져오기
- [스레드](use-threads.md)의 상태 가져오기
- [실행](background-run.md), [스레드](use-threads.md), [크론 작업](cron-jobs.md), [어시스턴트](assistants.md) 검색
- 체크포인트와 장기 메모리 조회

읽기 부하를 주로 처리하는 구성 요소는 다음과 같습니다.

- API 서버: 요청과 데이터베이스에서의 직접 데이터 조회를 처리합니다.
- Postgres: 실행, 스레드, 어시스턴트, 크론 작업, 체크포인팅, 장기 메모리를 포함한 모든 데이터의 저장을 처리합니다.
- Redis: 큐 워커에서 API 서버로 스트리밍되는 메시지를 포함해 진행 중인 실행에 대한 임시 데이터의 저장을 처리합니다.

### 필터링으로 요청당 결과 줄이기

[Agent Server](agent-server.md)는 리소스 유형마다 검색 API를 제공합니다. 이 API들은 기본적으로 페이지네이션을 구현하며 다양한 필터링 옵션을 제공합니다. 필터링을 사용해 요청당 반환되는 리소스 수를 줄이고 성능을 개선하세요.

### TTL을 설정해 오래된 데이터 자동 삭제하기

[스레드에 TTL](configure-ttl.md)을 설정해 오래된 데이터를 자동으로 정리하세요. 연결된 스레드가 삭제되면 실행과 체크포인트도 자동으로 삭제됩니다.

### 폴링을 피하고 `/join`으로 실행 모니터링하기

`/join` API 엔드포인트를 사용해 실행 상태를 폴링하지 않도록 하세요. 이 메서드는 실행이 완료되면 실행의 최종 상태를 반환합니다.

실행의 출력을 실시간으로 모니터링해야 한다면 `/stream` API 엔드포인트를 사용하세요. 이 메서드는 실행의 최종 상태를 포함한 실행 출력을 스트리밍합니다.

### 급증하는 읽기 워크로드를 위한 오토스케일링 구성하기

오토스케일링은 기본적으로 비활성화되어 있지만 급증하는 워크로드에서는 구성해야 합니다. 예상 최대 처리량을 기준으로 오토스케일러가 확장할 수 있는 최대 API 서버 수를 정하세요.

## 구성 예제

!!! note

    정확한 최적 구성은 애플리케이션의 복잡도, 요청 패턴, 데이터 요구 사항에 따라 달라집니다. 다음 예제를 앞 절의 정보와 실제 사용 상황에 맞춰 활용해 필요에 따라 배포 구성을 업데이트하세요. 궁금한 점이 있으면 [support.langchain.com](https://support.langchain.com)으로 지원팀에 문의하세요.

다음 표는 다양한 부하 패턴(초당 읽기 요청 / 초당 쓰기 요청)과 표준 어시스턴트 특성(평균 실행 처리 시간 1초, 보통 수준의 CPU 및 메모리 사용량)에 대한 여러 Agent Server 구성을 비교합니다. 요청률은 필요한 정상 상태 실행 처리량을 결정하며 이는 큐 워커와 `N_JOBS_PER_WORKER`로 크기를 정합니다. API 서버 레플리카는 요청량 자체를 처리하도록 크기를 정합니다.

|  | **[낮음 / 낮음](#low-reads-low-writes)** | **[낮음 / 높음](#low-reads-high-writes)** | **[높음 / 낮음](#high-reads-low-writes)** | [중간 / 중간](#medium-reads-medium-writes) | [높음 / 높음](#high-reads-high-writes) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| <abbr title="배포가 초당 처리하는 쓰기 요청 수">초당 쓰기 요청</abbr> | 5 | 5 | 500 | 50 | 500 |
| <abbr title="배포가 초당 처리하는 읽기 요청 수">초당 읽기 요청</abbr> | 5 | 500 | 5 | 50 | 500 |
| **API 서버**<br />(서버당 1 CPU, 2Gi) | 1(기본값) | 6 | 10 | 3 | 15 |
| **큐 워커**<br />(워커당 1 CPU, 2Gi) | 1(기본값) | 10 | 1(기본값) | 5 | 10 |
| **`N_JOBS_PER_WORKER`** | 10(기본값) | 50 | 10 | 10 | 50 |
| **Redis 리소스** | 1 CPU<br />2 Gi(기본값) | 1 CPU<br />2 Gi(기본값) | 1 CPU<br />2 Gi(기본값) | 1 CPU<br />2 Gi(기본값) | 1 CPU<br />2 Gi(기본값) |
| **Postgres 리소스** | 2 CPU<br />8 Gi(기본값) | 4 CPU<br />16 Gi 메모리 | 4 CPU<br />16 Gi | 4 CPU<br />16 Gi 메모리 | 8 CPU<br />32 Gi 메모리 |

배포마다 Redis 크기를 정하려면 [`resource_spec`](https://docs.langchain.com/langsmith/api-ref-control-plane#resource-spec)의 `redis_cpu`, `redis_cpu_limit`, `redis_memory_mb`, `redis_memory_limit_mb` 필드를 설정하세요. Redis 메모리는 512~16384MB를 받으므로 최솟값은 512Mi입니다. Redis CPU에는 리스너 0.13.22 이상이, 2048 미만의 Redis 메모리에는 리스너 0.13.27 이상이 필요합니다. [리스너 버전 요구 사항](https://docs.langchain.com/langsmith/self-hosted-platform-features#listener-version-requirements)을 참고하세요.

Agent Server v0.19.0rc1부터 Redis 메모리는 실행이 스트리밍하는 양에 따라서도 달라집니다. 크기를 정하려면 [스트리밍을 위한 Redis 메모리 크기 정하기](#size-redis-memory-for-streaming)를 참고하세요.

예제의 부하 수준은 다음과 같이 정의합니다.

- 낮음은 초당 약 5개 요청을 뜻합니다
- 중간은 초당 약 50개 요청을 뜻합니다
- 높음은 초당 약 500개 요청을 뜻합니다

### 낮은 읽기, 낮은 쓰기

기본 [LangSmith Agent Server](agent-server.md) 구성으로 이 부하를 처리할 수 있습니다. 사용자 지정 리소스 구성이 필요하지 않습니다.

### 낮은 읽기, 높은 쓰기

배포가 처리하는 쓰기 요청은 많지만(초당 500개) 읽기 요청은 비교적 적습니다(초당 5개).

이 경우 다음과 같은 구성을 권장합니다.

```yaml
# Example configuration for low reads, high writes (5 read/500 write requests per second)
api:
  replicas: 6
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

queue:
  replicas: 10
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

config:
  numberOfJobsPerWorker: 50

redis:
  resources:
    requests:
      memory: "2Gi"
    limits:
      memory: "2Gi"

postgres:
  resources:
    requests:
      cpu: "4"
      memory: "16Gi"
    limits:
      cpu: "8"
      memory: "32Gi"
```

### 높은 읽기, 낮은 쓰기

읽기 요청은 많지만(초당 500개) 쓰기 요청은 비교적 적습니다(초당 5개).

이 경우 다음과 같은 구성을 권장합니다.

```yaml
# Example configuration for high reads, low writes (500 read/5 write requests per second)
api:
  replicas: 10
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

queue:
  replicas: 1  # Default, minimal write load
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

redis:
  resources:
    requests:
      memory: "2Gi"
    limits:
      memory: "2Gi"

postgres:
  resources:
    requests:
      cpu: "4"
      memory: "16Gi"
    limits:
      cpu: "8"
      memory: "32Gi"
  # Consider read replicas for high read scenarios
  readReplicas: 2
```

### 중간 읽기, 중간 쓰기

보통 수준의 읽기 부하와 쓰기 부하(초당 읽기 50개/쓰기 50개 요청)를 처리할 수 있는 균형 잡힌 구성입니다.

이 경우 다음과 같은 구성을 권장합니다.

```yaml
# Example configuration for medium reads, medium writes (50 read/50 write requests per second)
api:
  replicas: 3
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

queue:
  replicas: 5
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

redis:
  resources:
    requests:
      memory: "2Gi"
    limits:
      memory: "2Gi"

postgres:
  resources:
    requests:
      cpu: "4"
      memory: "16Gi"
    limits:
      cpu: "8"
      memory: "32Gi"
```

### 높은 읽기, 높은 쓰기

읽기 요청과 쓰기 요청이 모두 많습니다(초당 읽기 500개/쓰기 500개 요청).

이 경우 다음과 같은 구성을 권장합니다.

```yaml
# Example configuration for high reads, high writes (500 read/500 write requests per second)
api:
  replicas: 15
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

queue:
  replicas: 10
  resources:
    requests:
      cpu: "1"
      memory: "2Gi"
    limits:
      cpu: "2"
      memory: "4Gi"

config:
  numberOfJobsPerWorker: 50

redis:
  resources:
    requests:
      memory: "2Gi"
    limits:
      memory: "2Gi"

postgres:
  resources:
    requests:
      cpu: "8"
      memory: "32Gi"
    limits:
      cpu: "16"
      memory: "64Gi"
```

### 오토스케일링

배포에 트래픽 급증이 발생한다면 오토스케일링을 활성화해 부하를 처리하도록 API 서버와 큐 워커의 수를 확장할 수 있습니다.

다음은 높은 읽기와 높은 쓰기를 위한 오토스케일링 구성 예시입니다.

```yaml
api:
  autoscaling:
    enabled: true
    minReplicas: 15
    maxReplicas: 25

queue:
  autoscaling:
    enabled: true
    minReplicas: 10
    maxReplicas: 20
```

!!! note

    배포 환경에 권장 크기로 확장할 수 있는 충분한 리소스가 있는지 확인하세요. 최적의 성능을 보장하려면 애플리케이션과 인프라를 모니터링하세요. 리소스 사용량과 애플리케이션 성능을 추적하는 모니터링과 알림을 구현하는 것도 고려하세요.
