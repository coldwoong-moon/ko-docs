<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/err-not-an-integer/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ERR value is not an integer or out of range

명령에 정수가 필요하지만 저장된 값이나 인수가 정수가 아닙니다.

명령에 정수가 필요한데 다른 것을 받으면 Redis는 이 오류를 반환합니다. 문제는 전달한 인수일 수도 있고 키에 저장된 값일 수도 있습니다.

```
ERR value is not an integer or out of range
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `value is not an integer or out of range` |
| Jedis | `JedisDataException` | `ERR value is not an integer or out of range` |
| node-redis | `SimpleError` | `ERR value is not an integer or out of range` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `ERR value is not an integer or out of range` |
| go-redis | `redis.Error` | `ERR value is not an integer or out of range` |
| ioredis | `ReplyError` | `ERR value is not an integer or out of range` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `ERR value is not an integer or out of range` |
| Predis | `Predis\Response\ServerException` | `ERR value is not an integer or out of range` |
| redis-rb | `Redis::CommandError` | `ERR value is not an integer or out of range (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ResponseError)` | `ResponseError: value is not an integer or out of range` |

## 예제

[`INCR`](https://redis.io/docs/latest/commands/incr/)은 키에 저장된 숫자에 1을 더하므로, 키가 텍스트를 담고 있으면 실패합니다.

```
> SET counter "abc"
OK
> INCR counter
(error) ERR value is not an integer or out of range
```

숫자여야 하는 인수도 같은 오류를 일으킵니다.

```
> EXPIRE counter ten
(error) ERR value is not an integer or out of range
```

## 해결 방법

- **키가 텍스트나 소수를 담고 있습니다.** `INCR`, `DECR`, `INCRBY`, `DECRBY`는 `10`이나 `-3` 같은 정수에서만 동작합니다. `1.5` 같은 값도 이 오류를 일으킵니다. 소수에 더하려면 [`INCRBYFLOAT`](https://redis.io/docs/latest/commands/incrbyfloat/)을 사용하세요.
- **인수가 정수가 아닙니다.** 만료 시간과 개수 같은 인수는 숫자로 작성한 정수여야 합니다. `10s`나 `2.5`처럼 단위나 소수가 있는지 확인하세요.
- **숫자가 너무 큽니다.** Redis는 이러한 숫자를 부호 있는 64비트 정수로 저장하므로 가장 큰 값은 9223372036854775807입니다. 증가시킨 결과가 이 값을 넘으면 오류는 `ERR increment or decrement would overflow`입니다.

`INCRBYFLOAT`처럼 소수를 받는 명령은 값이 숫자가 아닐 때 `ERR value is not a valid float`라는 비슷한 오류를 반환합니다.
