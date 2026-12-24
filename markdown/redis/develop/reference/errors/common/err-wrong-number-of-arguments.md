<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/err-wrong-number-of-arguments/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ERR wrong number of arguments

명령의 인수가 너무 많거나 너무 적습니다.

명령의 인수가 받을 수 있는 것보다 많거나 적으면 Redis는 이 오류를 반환합니다. 메시지에는 명령 이름이 소문자로 표시됩니다. 하위 명령의 경우 `'config|get'`처럼 `|`로 연결된 두 이름을 모두 보여 줍니다.

```
ERR wrong number of arguments for 'get' command
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `wrong number of arguments for '<command>' command` |
| Jedis | `JedisDataException` | `ERR wrong number of arguments for '<command>' command` |
| node-redis | `SimpleError` | `ERR wrong number of arguments for '<command>' command` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `ERR wrong number of arguments for '<command>' command` |
| go-redis | `redis.Error` | `ERR wrong number of arguments for '<command>' command` |
| ioredis | `ReplyError` | `ERR wrong number of arguments for '<command>' command` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `ERR wrong number of arguments for '<command>' command` |
| Predis | `Predis\Response\ServerException` | `ERR wrong number of arguments for '<command>' command` |
| redis-rb | `Redis::CommandError` | `ERR wrong number of arguments for '<command>' command (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ResponseError)` | `ResponseError: wrong number of arguments for '<command>' command` |

## 예제

```
> GET
(error) ERR wrong number of arguments for 'get' command
> CONFIG GET
(error) ERR wrong number of arguments for 'config|get' command
```

## 해결 방법

- **인수가 누락되었거나 하나 더 많습니다.** 명령을 [`GET`](https://redis.io/docs/latest/commands/get/) 같은 해당 명령 페이지의 구문과 비교하세요.
- **코드가 빈 리스트를 전달했습니다.** [`DEL`](https://redis.io/docs/latest/commands/del/), [`MGET`](https://redis.io/docs/latest/commands/mget/), [`HSET`](https://redis.io/docs/latest/commands/hset/) 같은 명령에는 최소 하나의 키나 필드가 필요합니다. 코드가 리스트에서 인수를 만드는데 그 리스트가 비어 있으면 명령은 키를 전혀 받지 못합니다. 명령을 보내기 전에 빈 리스트인지 확인하세요.
- **공백이 있는 값이 여러 인수로 나뉘었습니다.** `redis-cli`에서 `GET my key`는 `my`와 `key`라는 두 개의 인수를 보냅니다. `GET "my key"`와 같이 공백이 포함된 값을 따옴표로 묶으세요.
- **명령이 `auth`이고 사용자 이름과 비밀번호를 전달했습니다.** Redis 6보다 오래된 서버는 비밀번호만 받습니다. 서버를 업그레이드하거나 비밀번호만 보내세요.
