<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/error-handling/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 오류 처리

redis-py를 사용할 때 오류를 처리하는 방법 알아보기

redis-py는 **예외**를 사용하여 오류를 알립니다. redis-py 문서는 주로 코드 예제에서 '정상 경로'를 보여 주며 간결함을 위해 오류 처리를 생략합니다.
이 페이지에서는 redis-py의 오류 처리가 작동하는 방식과 일반적인 오류 처리 패턴을 적용하는 방법을 설명합니다.
오류 유형과 처리 전략에 대한 개요는 [오류 처리](https://redis.io/docs/latest/develop/clients/error-handling/)를 참고하세요.
연결 관리, 타임아웃, 그 밖의 앱 안정성에 대한 자세한 내용은 [프로덕션 사용](produsage.md)도 참고하세요.

## 예외 계층 구조

redis-py는 예외를 계층 구조로 구성합니다. 기본 예외는 `redis.RedisError`이며, 아래와 같이 오류 유형별로 특정 하위 클래스가 있습니다.

```yaml
"RedisError":
    _meta:
        description: "Base class for all redis-py exceptions"
    "ConnectionError":
        "TimeoutError":
        "BusyLoadingError":
    "ResponseError":
    "InvalidResponse":
    "DataError":
    "PubSubError":
    "...":
        _meta:
            ellipsis: true
            description: "Other exception types"
```

### 주요 예외

다음은 redis-py 애플리케이션에서 가장 흔히 접하는 예외입니다.
이러한 오류와 원인에 대한 자세한 설명은 [오류 범주](https://redis.io/docs/latest/develop/clients/error-handling/#categories-of-errors)를 참고하세요.

| 예외 | 발생 시점 | 복구 가능 | 권장 조치 |
|---|---|---|---|
| `redis.ConnectionError` | 네트워크 또는 연결 문제 | ✅ | 백오프를 적용하여 재시도하거나 대안으로 폴백 |
| `redis.TimeoutError` | 작업이 타임아웃을 초과함 | ✅ | 백오프를 적용하여 재시도 |
| `redis.ResponseError` | 유효하지 않은 명령 또는 Redis 오류 응답 | ❌ | 명령이나 인수 수정 |
| `redis.DataError` | 데이터 직렬화/역직렬화 문제 | ⚠️ | 로그를 남기고, 캐시를 무효화하고, 최신 데이터 가져오기 |

각각의 일반적인 서버 오류가 발생시키는 redis-py 예외는 [Redis 오류 메시지](https://redis.io/docs/latest/develop/reference/errors/)를 참고하세요.

## 오류 처리 패턴 적용하기

[오류 처리](https://redis.io/docs/latest/develop/clients/error-handling/) 개요에서는 네 가지 주요 패턴을 설명합니다. 아래 섹션에서는 redis-py에서 이러한 패턴을 구현하는 방법을 보여 줍니다.

### 패턴 1: 빠른 실패

복구할 수 없는 오류를 나타내는 특정 예외를 잡아 다시 발생시킵니다(전체 설명은 [패턴 1: 빠른 실패](https://redis.io/docs/latest/develop/clients/error-handling/#pattern-1-fail-fast) 참고).

```python
import redis

r = redis.Redis()

try:
    result = r.get(key)
except redis.ResponseError:
    # This indicates a bug in the code
    raise
```

### 패턴 2: 점진적 기능 저하

연결 오류를 잡아 대안으로 폴백합니다(전체 설명은 [패턴 2: 점진적 기능 저하](https://redis.io/docs/latest/develop/clients/error-handling/#pattern-2-graceful-degradation) 참고).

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

### 패턴 3: 백오프를 적용한 재시도

타임아웃과 같은 일시적인 오류에 대해 재시도합니다(전체 설명은 [패턴 3: 백오프를 적용한 재시도](https://redis.io/docs/latest/develop/clients/error-handling/#pattern-3-retry-with-backoff) 참고). redis-py에는 다양하게 구성할 수 있는 내장 재시도 로직이 있습니다. 재시도 전략을 사용자 지정하거나 자체 전략을 제공할 수 있고, 어떤 오류를 재시도할지도 지정할 수 있습니다. 자세한 내용은 [프로덕션 사용](produsage.md#retries)을 참고하세요.

### 패턴 4: 로그를 남기고 계속하기

중요하지 않은 오류를 로그로 남기고 계속 진행합니다(전체 설명은 [패턴 4: 로그를 남기고 계속하기](https://redis.io/docs/latest/develop/clients/error-handling/#pattern-4-log-and-continue) 참고).

```python
try:
    r.set(key, value, ex=3600)
except redis.ConnectionError:
    logger.warning(f"Failed to cache {key}, continuing without cache")
    # Application continues normally
```

## 비동기 오류 처리

아래 예제와 같이 `async`/`await`를 사용할 때도 오류 처리는 일반적인 방식으로 작동합니다.

```python
import redis.asyncio as redis

async def get_with_fallback(key):
    r = await redis.from_url("redis://localhost")
    try:
        return await r.get(key)
    except redis.ConnectionError:
        logger.warning("Cache unavailable")
        return await database.get(key)
    finally:
        await r.aclose()
```

## 함께 보기

- [오류 처리](https://redis.io/docs/latest/develop/clients/error-handling/)
- [프로덕션 사용](produsage.md)
