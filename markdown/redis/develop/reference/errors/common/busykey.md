<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/busykey/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# BUSYKEY 오류

RESTORE가 이미 존재하는 키를 만들려고 했습니다.

[`RESTORE`](https://redis.io/docs/latest/commands/restore/)가 이미 존재하는 키를 만들려고 하면 Redis는 이 오류를 반환합니다. `RESTORE`는 [`DUMP`](https://redis.io/docs/latest/commands/dump/)가 직렬화한 값에서 키를 만듭니다. 기본적으로 기존 키를 덮어쓰지 않습니다.

```
BUSYKEY Target key name already exists.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `BUSYKEY Target key name already exists.` |
| Jedis | `JedisDataException` | `BUSYKEY Target key name already exists.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('BUSYKEY')` | `BUSYKEY Target key name already exists.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisBusyException` | `BUSYKEY Target key name already exists.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "BUSYKEY")` | `BUSYKEY Target key name already exists.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('BUSYKEY')` | `BUSYKEY Target key name already exists.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `BUSYKEY Target key name already exists.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'BUSYKEY'` | `BUSYKEY Target key name already exists.` |
| redis-rb | `Redis::CommandError` | `BUSYKEY Target key name already exists. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("BUSYKEY")` | `"BUSYKEY": Target key name already exists.` |

## 예제

```
> SET mykey "value"
OK
> RESTORE mykey 0 "<serialized-value>"
(error) BUSYKEY Target key name already exists.
```

## 해결 방법

- **기존 키를 바꾸려면** `RESTORE mykey 0 "<serialized-value>" REPLACE`와 같이 `REPLACE` 옵션을 추가하세요.
- **기존 키를 유지하려면** 다른 키 이름으로 값을 복원하세요.

키를 다른 Redis 서버로 이동하는 [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)에도 대상 서버에 이미 존재하는 키를 위한 `REPLACE` 옵션이 있습니다.
