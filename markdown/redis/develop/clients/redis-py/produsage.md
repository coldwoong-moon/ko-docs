<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/produsage/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 프로덕션 사용

`redis-py` 앱을 프로덕션에 사용할 수 있도록 준비하기

이 가이드에서는 프로덕션 환경에서 최상의 안정성과 성능을 얻기 위한 권장 사항을 제공합니다.

## 체크리스트

아래 체크리스트의 각 항목은 권장 사항을 설명하는 섹션으로 연결됩니다. 체크리스트 아이콘을 사용하여 권장 사항 구현의 진행 상황을 기록하세요.

```text
- [ ] [Client-side caching](#client-side-caching)
- [ ] [Retries](#retries)
- [ ] [Health checks](#health-checks)
- [ ] [Exception handling](#exception-handling)
- [ ] [Timeouts](#timeouts)
- [ ] [Smart client handoffs](#smart-client-handoffs)
- [ ] [Monitor performance and errors](#monitor-performance-and-errors)
```

## 권장 사항

아래 섹션에서는 프로덕션 환경을 위한 권장 사항을 제공합니다. 일부는 특정 사용 사례에 해당하지 않을 수 있습니다.

### 클라이언트 측 캐싱

[클라이언트 측 캐싱](https://redis.io/docs/latest/develop/clients/client-side-caching/)은 읽기 전용 명령의 결과를 로컬 캐시에 저장하는 것입니다. 나중에 같은 명령을 다시 실행하면 서버에 접속하지 않고 캐시에서 결과를 얻을 수 있습니다. 이렇게 하면 클라이언트의 명령 실행 시간이 단축되고 네트워크 트래픽과 서버 부하도 줄어듭니다. 자세한 내용과 예제 코드는 [클라이언트 측 캐싱을 사용하여 연결하기](connect.md#connect-using-client-side-caching)를 참고하세요.

### 재시도

Redis 연결과 명령은 일시적인 네트워크 중단이나 타임아웃과 같은 일시적인 문제로 실패하는 경우가 많습니다. 이러한 경우 처음에는 실패하더라도 몇 번 시도하면 대개 작업이 성공합니다.

`redis-py`는 오류가 발생하면 명령을 자동으로 재시도할 수 있습니다. 버전 8.0.0부터 기본 동작은 실패한 명령을 최대 10번 재시도하는 것입니다.
연속된 시도 사이의 간격은 [지수 백오프](https://en.wikipedia.org/wiki/Exponential_backoff)를 사용하여 계산하며, 둘 이상의 연결이 서로 동기화되어 명령을 재시도하는 것을 피하기 위해 약간의 무작위 '지터'를 추가합니다.

`Retry` 클래스의 인스턴스를 사용하여 기본 동작을 재정의할 수 있습니다. 실패 후 재시도할 횟수와 원하는 백오프 전략을 지정하세요.
연결할 때 `retry` 매개변수에 `Retry` 객체를 전달하세요.
예를 들어 아래 코드의 연결은 실패 후 8번 반복해서 시도하는 (지터가 없는) 지수 백오프 전략을 사용합니다.

```python
from redis.backoff import ExponentialBackoff
from redis.retry import Retry

# Run 8 retries with exponential backoff strategy.
retry = Retry(ExponentialBackoff(), 8)

r = Redis(
  retry=retry,
    .
    .
)
```

명령이 `Retry` 클래스의 `supported_errors` 속성에 나열된 예외를 발생시키면 재시도가 트리거됩니다.
기본적으로 이 리스트에는 `ConnectionError`와 `TimeoutError`만 포함되지만, 인스턴스를 만들 때 원하는 예외를 직접 설정할 수 있습니다.

```python
# Only retry after a `TimeoutError`.
retry = Retry(ExponentialBackoff(), 3, supported_errors=(TimeoutError,))
```

연결할 때 `retry_on_error` 매개변수를 사용하여 기본 리스트에 예외를 추가할 수도 있습니다.

```python
# Add `BusyLoadingError` to the default list of exceptions.
from redis.exceptions import (
   BusyLoadingError,
)
    .
    .

r = Redis(
  retry=retry,
  retry_on_error=[BusyLoadingError],
    .
    .
)
```

v8.2.0부터는 `Retry`에 `is_retryable` 함수도 전달할 수 있습니다. 클라이언트는 오류의 타입이 `supported_errors`에 있고 *동시에* 이 함수가 해당 오류에 대해 `True`를 반환하는 경우에만 재시도합니다. `redis.retry.is_retryable_connect_error` 함수는 Unix 소켓 경로가 존재하지 않으면 `False`를 반환하므로, 클라이언트는 백오프를 적용하여 재시도하는 대신 즉시 실패합니다.
서버가 시작되는 동안의 연결 거부와 같은 다른 연결 오류는 여전히 재시도합니다.

```python
from redis.backoff import ExponentialBackoff
from redis.retry import Retry, is_retryable_connect_error

retry = Retry(ExponentialBackoff(), 3, is_retryable=is_retryable_connect_error)

r = Redis(
  unix_socket_path="/var/run/redis/redis.sock",
  retry=retry,
)
```

Redis 클러스터에 대한 연결에는 `retry` 인스턴스를 지정할 수 있지만, 예외 리스트는 구성할 수 없으며 항상 `TimeoutError`, `ConnectionError`, `ClusterDownError`로 설정됩니다.

### 상태 확인

코드가 Redis 서버에 계속해서 접근하지 않는다면, 연결이 작동하는지 확인하기 위해 주기적으로(예: 몇 초에 한 번) '상태 확인'을 하는 것이 유용할 수 있습니다.
연결할 때(`Redis` 또는 `ConnectionPool` 사용) `health_check_interval` 매개변수를 초 단위의 정수로 설정하세요. 연결이 이 간격보다 오래 유휴 상태로 있으면, 클라이언트 명령을 계속하기 전에 자동으로 [`PING`](https://redis.io/docs/latest/commands/ping/) 명령을 실행하고 응답을 확인합니다.

```python
# Issue a health check if the connection is idle for longer
# than three seconds.
r = Redis(
  health_check_interval = 3,
    .
    .
)
```

상태 확인은 사용자가 문제를 보고하기를 기다리지 않고 가능한 한 빨리 문제를 감지하는 데 도움이 됩니다. 상태 확인도 다른 명령과 마찬가지로 연결에 지정한 전략을 사용하여 [재시도](#retries)된다는 점에 유의하세요.

### 예외 처리

Redis는 명령의 반환 값을 사용하여 많은 오류를 처리하지만, 예외가 발생할 수 있는 상황도 있습니다. 프로덕션 코드에서는 예외가 발생할 수 있는 모든 곳에서 예외를 처리해야 합니다.

`redis.exceptions` 모듈에서 확인해야 하는 예외를 가져오세요. 아래 목록에서는 가장 일반적인 예외 몇 가지를 설명합니다.

- `ConnectionError`: 연결 시도가 실패할 때(예: 연결 매개변수가 유효하지 않거나 서버를 사용할 수 없을 때), 그리고 때로는 [상태 확인](#health-checks)이 실패할 때 발생합니다. 인증 실패를 위한 `AuthenticationError`라는 하위 클래스도 있습니다.
- `ResponseError`: 유효한 응답이 없는 작업을 시도할 때 발생합니다. 예를 들어 잘못된 타입의 키에 명령을 실행하거나(문자열 키에 ['LPUSH'](../../data-types/lists.md#automatic-creation-and-removal-of-keys) 명령을 시도하는 경우 등), 이미 존재하는 이름으로 [인덱스](../../ai/search-and-query/indexing/index.md)를 만들거나, [스트림 항목](../../data-types/streams/index.md#entry-ids)에 유효하지 않은 ID를 사용하는 경우입니다.
- `TimeoutError`: [재시도](#retries)했는데도 명령의 타임아웃이 계속 발생할 때 발생합니다.
- `WatchError`: 트랜잭션 도중에 [감시 중인 키](transpipe.md#watch-keys-for-changes)가 수정될 때 발생합니다.

### 타임아웃

명령을 실행하거나 연결을 시도하면 클라이언트는 서버의 응답을 기다립니다. 서버가 일정 시간 안에 응답하지 않으면 클라이언트는 `TimeoutError`를 발생시킵니다. 버전 8.0.0부터 연결과 명령 모두의 기본 타임아웃은 5초입니다. 이전 버전에는 기본 타임아웃이 없습니다. 연결할 때 `socket_connect_timeout`과 `socket_timeout` 매개변수를 사용하여 타임아웃을 직접 설정할 수 있습니다.

```python
# Set a 15-second timeout for connections and a
# 5-second timeout for commands.
r = Redis(
  socket_connect_timeout=15,
  socket_timeout=5,
    .
    .
)
```

타임아웃을 사용 사례에 적절한 값으로 설정하도록 주의하세요.
타임아웃이 너무 짧으면 시간이 더 주어졌다면 성공했을 명령을 `redis-py`가 재시도할 수 있습니다. 반면 타임아웃이 너무 길면 절대 도착하지 않을 응답을 기다리면서 앱이 불필요하게 멈춰 있을 수 있습니다.

### 스마트 클라이언트 핸드오프

*스마트 클라이언트 핸드오프(SCH)*는 계획된 서버 유지 관리가 시작되기 직전에 클라이언트에 이를 능동적으로 알릴 수 있게 해 주는 Redis Cloud 및 Redis Software 서버의 기능입니다. 이를 통해 클라이언트는 서비스 중단을 피하기 위한 조치를 취할 수 있습니다.

SCH에 대한 자세한 내용은 [스마트 클라이언트 핸드오프](https://redis.io/docs/latest/develop/clients/sch/)를, 예제 코드는 [스마트 클라이언트 핸드오프를 사용하여 연결하기](connect.md#connect-using-smart-client-handoffs-sch)를 참고하세요.

### 성능과 오류 모니터링

`redis-py`는 [OpenTelemetry](https://opentelemetry.io/)를 지원합니다. 이를 통해 명령 실행을 추적하고 서버의 성능을 모니터링할 수 있습니다.
이 정보를 사용하여 사용자가 보고하기 전에 문제를 감지할 수 있습니다. 자세한 내용은 [관측 가능성](observability.md)을 참고하세요.

서버에서 CPU 시간과 네트워크 대역폭을 가장 많이 사용하는 키를 찾으려면 [`HOTKEYS`](https://redis.io/docs/latest/commands/hotkeys/) 명령을 사용하세요.
