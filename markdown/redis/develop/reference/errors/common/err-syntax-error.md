<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/err-syntax-error/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ERR syntax error

명령의 옵션 철자가 틀렸거나, 잘못된 위치에 있거나, 함께 사용할 수 없습니다.

Redis는 명령의 옵션을 이해할 수 없을 때 이 오류를 반환합니다. 명령 이름은 올바르지만 옵션이 명령의 구문을 따르지 않습니다.

```
ERR syntax error
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `syntax error` |
| Jedis | `JedisDataException` | `ERR syntax error` |
| node-redis | `SimpleError` | `ERR syntax error` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `ERR syntax error` |
| go-redis | `redis.Error` | `ERR syntax error` |
| ioredis | `ReplyError` | `ERR syntax error` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `ERR syntax error` |
| Predis | `Predis\Response\ServerException` | `ERR syntax error` |
| redis-rb | `Redis::CommandError` | `ERR syntax error (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ResponseError)` | `ResponseError: syntax error` |

## 예제

[`SET`](https://redis.io/docs/latest/commands/set/)의 `NX`와 `XX` 옵션은 함께 사용할 수 없습니다.

```
> SET mykey "value" NX XX
(error) ERR syntax error
```

## 해결 방법

메시지는 어떤 옵션이 잘못되었는지 알려 주지 않습니다. 각 옵션을 명령 페이지의 구문과 비교하고 다음과 같은 일반적인 실수가 있는지 확인하세요.

- `SET`의 `NX`와 `XX`처럼 **함께 사용할 수 없는 옵션**.
- **철자가 틀린 옵션 또는 서버가 아직 지원하지 않는 옵션.** 각 명령 페이지의 기록 섹션에는 각 옵션이 추가된 버전이 나열되어 있습니다.
- **잘못된 위치에 있는 옵션.** 예를 들어 [`ZADD`](https://redis.io/docs/latest/commands/zadd/)에서 `NX` 같은 옵션은 점수와 멤버 앞에 옵니다. `ZADD myset NX 1 "a"`는 동작하지만 `ZADD myset 1 "a" NX`는 이 오류를 일으킵니다.
- **공백이 있는데 따옴표로 묶지 않은 값.** `redis-cli`에서 `SET greeting hello world`는 `world`를 추가 옵션으로 보냅니다. `SET greeting "hello world"`와 같이 값을 따옴표로 묶으세요.
