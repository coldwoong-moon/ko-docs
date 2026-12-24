<!-- 원문: https://redis.io/docs/latest/develop/clients/error-handling/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 오류 처리

Redis 클라이언트 라이브러리를 사용할 때 오류를 처리하는 방법을 알아봅니다.

Redis로 작업할 때는 네트워크 문제, 유효하지 않은 명령, 리소스 제약 등 다양한 이유로 오류가 발생할 수 있습니다. 이 가이드에서는 접할 수 있는 오류의 유형과 이를 효과적으로 처리하는 방법을 설명합니다.

## 오류의 범주

Redis 오류는 네 가지 주요 범주로 나뉩니다. 아래 표는 각 유형에 대한 간략한 개요를 제공합니다. 오류 유형을 클릭하면 일반적인 원인, 예, 처리 전략, 코드 예제가 포함된 자세한 섹션으로 이동합니다.

| 오류 유형 | 일반적인 원인 | 처리해야 하는 경우 | 예 |
|---|---|---|---|
| [연결 오류](#connection-errors) | 네트워크 문제, 서버 다운, 인증 실패, 타임아웃, 풀 고갈 | 거의 항상 | `ConnectionError`, `TimeoutError`, `AuthenticationError` |
| [명령 오류](#command-errors) | 명령의 오타, 잘못된 인수, 유효하지 않은 타입, 지원되지 않는 명령 | 드묾(보통 버그를 나타냄) | `ResponseError`, `WRONGTYPE`, `ERR unknown command` |
| [데이터 오류](#data-errors) | 직렬화 실패, 손상된 데이터, 타입 불일치 | 때때로(데이터 소스에 따라 다름) | `JSONDecodeError`, `SerializationError`, `WRONGTYPE` |
| [리소스 오류](#resource-errors) | 메모리 한도, 풀 고갈, 너무 많은 연결, 키 제거 | 때때로(일부는 일시적임) | `OOM`, 풀 타임아웃, `LOADING` |

특정 서버 오류 메시지와 각 클라이언트 라이브러리가 이에 대해 발생시키는 예외를 조회하려면 [Redis 오류 메시지](../reference/errors/index.md)를 참고하세요.

### 연결 오류

연결 오류는 애플리케이션이 Redis와 통신할 수 없을 때 발생합니다. 이러한 오류는 보통 일시적이며 복구할 수 있는 경우가 많습니다.

**일반적인 원인:**

- 네트워크 연결 문제
- Redis 서버가 다운되었거나 접근할 수 없음
- 인증 실패
- 연결 타임아웃
- 연결 풀 고갈

**예:**

- `ConnectionError`: 네트워크 장애 또는 서버에 접근할 수 없음
- `TimeoutError`: 작업이 구성된 타임아웃을 초과함
- `AuthenticationError`: 유효하지 않은 자격 증명

**처리해야 하는 경우:** 거의 항상. 연결 오류는 보통 일시적이므로 재시도 로직이나 대체 전략을 구현하는 것이 좋습니다.

**전략 예:**

```mermaid
graph TB
    A["Try to connect<br/>to Redis"]
    A -->|Success| B(["Use the result"])
    A -->|Failure| C{Error type?}
    C -->|Timeout| D(["Retry with<br/>exponential backoff"])
    C -->|Auth failure| E(["Check credentials<br/>and fail"])
    C -->|Network error| F(["Fallback to<br/>alternative data source"])
```

### 명령 오류

명령 오류는 Redis가 유효하지 않거나 형식이 잘못된 명령을 받을 때 발생합니다. 이러한 오류는 보통 코드의 버그를 나타냅니다.

**일반적인 원인:**

- 명령 이름의 오타
- 잘못된 인수 수
- 유효하지 않은 인수 타입(예를 들어 [리스트](../data-types/lists.md) 명령에 [문자열](../data-types/strings/index.md) 키를 제공하는 경우)
- 사용 중인 Redis 버전에 존재하지 않는 명령 사용

**예:**

- `ResponseError`: 유효하지 않은 명령 또는 구문 오류
- `WRONGTYPE Operation against a key holding the wrong kind of value`
- `ERR unknown command`

**처리해야 하는 경우:** 드묾. 이러한 오류는 보통 프로그래밍 오류를 나타내므로, 런타임에 처리하려고 하기보다 코드의 오류를 수정해야 합니다. 하지만 유효하지 않은 사용자 입력과 같은 일부 경우는 처리할 가치가 있을 수 있습니다.

**예:**

```mermaid
graph TB
    A["User provides<br/>JSONPath expression"]
    A --> B["Try to execute it"]
    direction TB
    B -->|ResponseError| C["Log the error"]
    C --> D(["Return default value<br/>or error message to user"])
    B -->|Success| E(["Use the result"])
```

### 데이터 오류

데이터 오류는 직렬화 실패나 데이터 손상처럼 데이터 자체에 문제가 있을 때 발생합니다.

**일반적인 원인:**

- 객체를 JSON으로 직렬화할 수 없음
- 캐시된 데이터가 손상됨
- 유효하지 않은 데이터를 역직렬화하려고 시도함

**예:**

- `JSONDecodeError`: JSON 데이터를 역직렬화할 수 없음
- `SerializationError`: 객체를 직렬화할 수 없음

**처리해야 하는 경우:** 때때로. 오류가 사용자 입력이나 외부 데이터 때문이라면 적절하게 처리하세요. 코드 때문이라면 코드를 수정하세요.

**예:**

```mermaid
graph TB
    A["Read cached data"]
    A --> B["Try to deserialize"]
    B -->|Success| C(["Use the data"])
    B -->|Deserialization fails| D["Log the error"]
    D --> E["Delete corrupted<br/>cache entry"]
    E --> F(["Fetch fresh data<br/>from source"])
```

### 리소스 오류

리소스 오류는 Redis의 리소스가 부족하거나 한도에 도달했을 때 발생합니다.

**일반적인 원인:**

- 메모리 한도에 도달함
- 연결 풀이 고갈됨
- 너무 많은 연결
- 메모리 압박으로 인한 키 제거

**예:**

- `OOM command not allowed when used memory > 'maxmemory'`
- 연결 풀 타임아웃
- `LOADING Redis is loading the dataset in memory`

**처리해야 하는 경우:** 때때로. 일부 리소스 오류는 일시적이지만(Redis 로드 중), 다른 오류는 구성 문제를 나타냅니다.

**예:**

```mermaid
graph TB
    A{Resource error<br/>occurred?}
    A -->|Redis loading| B(["Retry after<br/>a delay"])
    A -->|Memory full| C(["Check Redis<br/>configuration and data"])
    A -->|Pool exhausted| D(["Increase pool size<br/>or reduce concurrency"])
```

## 오류 처리 패턴

### 패턴 1: 빠른 실패

오류를 복구할 수 없거나 오류가 코드의 버그를 나타낼 때 사용하세요.

**사용해야 하는 경우:**

- 명령 오류(유효하지 않은 구문)
- 인증 오류
- 프로그래밍 오류

**예:**

```python
try:
    result = r.get(key)
except redis.ResponseError as e:
    # This indicates a bug in our code
    raise  # Re-raise the exception
```

### 패턴 2: 단계적 기능 축소

필요한 데이터를 얻는 대체 방법이 있어서, 선호하는 코드 대신 대체 방법을 사용할 수 있을 때 사용하세요.

**사용해야 하는 경우:**

- 캐시 읽기(데이터베이스로 대체)
- 세션 읽기(기본값으로 대체)
- 선택적 데이터(사용할 수 없으면 건너뜀)

**예:**

```python
try:
    cached_value = r.get(key)
    if cached_value:
        return cached_value
except redis.ConnectionError:
    logger.warning("Cache unavailable, using database")

# Fallback to database
return database.get(key)
```

### 패턴 3: 백오프를 사용한 재시도

오류가 네트워크 부하나 다른 일시적인 조건 때문일 수 있을 때 사용하세요.

**사용해야 하는 경우:**

- 연결 타임아웃
- 일시적인 네트워크 문제
- Redis가 데이터를 로드하는 중

**예:**

```python
import time

max_retries = 3
retry_delay = 0.1

for attempt in range(max_retries):
    try:
        return r.get(key)
    except redis.TimeoutError:
        if attempt < max_retries - 1:
            time.sleep(retry_delay)
            retry_delay *= 2  # Exponential backoff
        else:
            raise
```

클라이언트 라이브러리가 재시도 로직을 대신 구현해 주는 경우가 많으므로, 재시도를 직접 구현하는 대신 올바른 구성을 제공하기만 하면 될 수 있다는 점에 유의하세요. 각 클라이언트 라이브러리의 재시도 구성을 설명하는 페이지에 대한 링크는 아래의 [클라이언트별 오류 처리](#client-specific-error-handling)를 참고하세요.

### 패턴 4: 기록하고 계속하기

작업이 애플리케이션에 중요하지 않을 때 사용하세요.

**사용해야 하는 경우:**

- 캐시 쓰기(데이터 손실을 허용할 수 있음)
- 중요하지 않은 업데이트
- 메트릭 수집

**예:**

```python
try:
    r.set(key, value, ex=3600)
except redis.ConnectionError:
    logger.warning(f"Failed to cache {key}, continuing without cache")
    # Application continues normally
```

## 의사 결정 트리: 오류를 처리하는 방법

```mermaid
graph LR
    Start{Error occurred?}

    Start -->|Connection error| C1{Operation type?}
    C1 -->|Read| C2["Graceful degradation<br/>fallback"]
    C1 -->|Write| C3["Log and continue<br/>or retry"]
    C1 -->|Critical| C4["Retry with backoff"]

    Start -->|Command error| Cmd1{Error source?}
    Cmd1 -->|User input| Cmd2["Log and return<br/>error to user"]
    Cmd1 -->|Your code| Cmd3["Fail fast<br/>fix the bug"]

    Start -->|Data error| D1{Operation type?}
    D1 -->|Read| D2["Log, invalidate,<br/>fallback"]
    D1 -->|Write| D3["Log and fail<br/>data is invalid"]

    Start -->|Resource error| R1{Error type?}
    R1 -->|Redis loading| R2["Retry with backoff"]
    R1 -->|Pool exhausted| R3["Increase pool size"]
    R1 -->|Memory full| R4["Check configuration"]
```

## 로깅과 모니터링

프로덕션에서는 오류가 발생할 때 기록하고 로그에서 패턴을 모니터링하는 것이 유용할 수 있습니다. 이를 통해 어떤 오류가 가장 일반적인지, 재시도 및 대체 전략이 효과적인지 파악할 수 있습니다. 일부 Redis 클라이언트 라이브러리에는 이 정보를 제공할 수 있는 계측 기능이 내장되어 있다는 점에 유의하세요(전체 설명은 [관측성](https://redis.io/docs/latest/develop/clients/observability/) 참고).

### 기록할 내용

- **오류 유형과 메시지:** 무엇이 잘못되었나요?
- **컨텍스트:** 어떤 키인가요? 어떤 작업인가요?
- **타임스탬프:** 언제 발생했나요?
- **재시도 정보:** 재시도인가요? 몇 번 시도했나요?

**예:**

```python
logger.error(
    "Redis operation failed",
    extra={
        "error_type": type(e).__name__,
        "operation": "get",
        "key": key,
        "attempt": attempt,
        "timestamp": datetime.now().isoformat(),
    }
)
```

### 모니터링할 내용

- **오류율:** 분당 오류가 몇 개인가요?
- **오류 유형:** 어떤 오류가 가장 일반적인가요?
- **복구 성공:** 재시도가 몇 번 성공하나요?
- **대체 사용:** 대체 전략을 얼마나 자주 사용하나요?

이러한 메트릭은 패턴과 잠재적인 문제를 파악하는 데 도움이 됩니다.

## 일반적인 실수

### 모든 예외 포착하기

**문제:** 모든 예외를 포착하면 예상하지 못한 오류까지 포착하여 버그를 숨길 수 있습니다.

**예(잘못됨):**

```python
try:
    result = r.get(key)
except Exception:  # Too broad - some errors indicate code problems.
    pass
```

**더 나은 접근 방식:** 특정 예외 유형을 포착하세요.

**예(올바름):**

```python
try:
    result = r.get(key)
except redis.ConnectionError:
    # Handle connection error
    pass
```

### 오류 유형을 구별하지 않기

**문제:** 오류마다 다른 처리가 필요합니다. 예를 들어 구문 오류는 재시도해도 도움이 되지 않습니다.

**예(잘못됨):**

```python
try:
    result = r.get(key)
except redis.ResponseError:
    # Retry? This won't help if it's a syntax error.
    retry()
```

**더 나은 접근 방식:** 복구할 수 있는지 여부에 따라 각 오류 유형을 다르게 처리하세요.

**예(올바름):**

```python
try:
    result = r.get(key)
except redis.TimeoutError:
    retry()  # Retry on timeout
except redis.ResponseError:
    raise   # Fail on syntax error
```

### 연결 풀 오류 무시하기

**문제:** 연결 풀 오류는 해결해야 하는 구성 또는 동시성 문제를 나타냅니다.

**예(잘못됨):**

```python
# Pool is exhausted, but we don't handle it
result = r.get(key)  # Might timeout waiting for connection
```

**더 나은 접근 방식:** 풀 사용량을 모니터링하고 필요하면 크기를 늘리세요.

## 클라이언트별 오류 처리

클라이언트 라이브러리의 예외에 대한 자세한 내용은 다음을 참고하세요.

- [redis-py 오류 처리](redis-py/error-handling.md)
- [Node.js 오류 처리](https://redis.io/docs/latest/develop/clients/nodejs/error-handling/)
- [Java(Jedis) 오류 처리](https://redis.io/docs/latest/develop/clients/jedis/error-handling/)
- [Java(Lettuce) 오류 처리](https://redis.io/docs/latest/develop/clients/lettuce/error-handling/)
- [Go(go-redis) 오류 처리](https://redis.io/docs/latest/develop/clients/go/error-handling/)
- [.NET(StackExchange.Redis) 오류 처리](https://redis.io/docs/latest/develop/clients/dotnet/error-handling/)
- [PHP(Predis) 오류 처리](https://redis.io/docs/latest/develop/clients/php/error-handling/)
- [Ruby(redis-rb) 오류 처리](https://redis.io/docs/latest/develop/clients/ruby/error-handling/)
