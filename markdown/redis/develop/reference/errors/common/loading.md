<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/loading/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LOADING 오류

Redis가 아직 데이터를 메모리에 로드하는 중이어서 명령을 처리할 수 없습니다.

Redis는 데이터를 메모리에 로드하는 동안 이 오류를 반환합니다. 이는 서버가 시작되어 디스크에서 데이터 파일을 읽을 때 발생합니다. 복제본이 프라이머리에서 받은 데이터의 전체 사본을 로드하는 동안에도 발생할 수 있습니다. 로드가 끝날 때까지 대부분의 명령이 실패합니다.

```
LOADING Redis is loading the dataset in memory
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `BusyLoadingError` | `Redis is loading the dataset in memory` |
| Jedis | `JedisDataException` | `LOADING Redis is loading the dataset in memory` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('LOADING')` | `LOADING Redis is loading the dataset in memory` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisLoadingException` | `LOADING Redis is loading the dataset in memory` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsLoadingError(err)` | `LOADING Redis is loading the dataset in memory` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('LOADING')` | `LOADING Redis is loading the dataset in memory`<br>기본적으로 ioredis는 서버가 데이터를 로드하는 동안 기다리므로 명령이 실패하지 않습니다. 이 오류를 받으려면 `enableReadyCheck: false`를 설정하세요. |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `LOADING Redis is loading the dataset in memory` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'LOADING'` | `LOADING Redis is loading the dataset in memory` |
| redis-rb | `Redis::CommandError` | `LOADING Redis is loading the dataset in memory (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::BusyLoading)` | `BusyLoading: Redis is loading the dataset in memory` |

## 예제

Redis가 로드하는 동안 `PING`을 포함한 대부분의 명령은 이 오류를 반환합니다. `INFO` 같은 몇 가지 명령은 여전히 동작합니다.

```
> GET mykey
(error) LOADING Redis is loading the dataset in memory
> PING
(error) LOADING Redis is loading the dataset in memory
> INFO persistence
# Persistence
loading:1
...
```

## 해결 방법

로드가 끝날 때까지 기다린 다음 명령을 다시 보내세요. 데이터 집합이 클수록 로드 시간이 길어집니다. 진행 상황을 확인하려면 [`INFO persistence`](https://redis.io/docs/latest/commands/info/)를 실행하세요. `loading:1`은 Redis가 아직 로드 중이라는 의미이며, `loading_eta_seconds`는 남은 시간을 추정합니다.

앱에서는 이 오류를 일시적인 것으로 취급하고 지연 후 명령을 재시도하세요. [백오프를 사용한 재시도](../../../clients/error-handling.md#pattern-3-retry-with-backoff)를 참고하세요.
