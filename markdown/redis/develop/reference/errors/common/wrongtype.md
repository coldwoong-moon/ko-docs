<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/wrongtype/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# WRONGTYPE 오류

다른 데이터 타입을 담고 있는 키에 명령을 사용했습니다.

명령이 다루는 것과 다른 데이터 타입을 담고 있는 키에 명령을 실행하면 Redis는 이 오류를 반환합니다. 각 키는 문자열, 리스트, 해시 같은 하나의 데이터 타입을 담고 있으며, 각 명령은 그중 하나에서만 동작합니다.

```
WRONGTYPE Operation against a key holding the wrong kind of value
```

일부 명령은 이 오류를 다르게 표현합니다. JSON 명령은 `Existing key has wrong Redis type`을 반환합니다. HyperLogLog 명령은 문자열을 담고 있지만 HyperLogLog가 아닌 키에 대해 `WRONGTYPE Key is not a valid HyperLogLog string value.`를 반환합니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| Jedis | `JedisDataException` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('WRONGTYPE')` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "WRONGTYPE")` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('WRONGTYPE')` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'WRONGTYPE'` | `WRONGTYPE Operation against a key holding the wrong kind of value` |
| redis-rb | `Redis::WrongTypeError` | `WRONGTYPE Operation against a key holding the wrong kind of value (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("WRONGTYPE")` | `"WRONGTYPE": Operation against a key holding the wrong kind of value` |

## 예제

[`GET`](https://redis.io/docs/latest/commands/get/)은 문자열에서 동작하므로 리스트를 담고 있는 키에서는 실패합니다.

```
> RPUSH mylist "a"
(integer) 1
> GET mylist
(error) WRONGTYPE Operation against a key holding the wrong kind of value
```

## 해결 방법

[`TYPE`](https://redis.io/docs/latest/commands/type/)으로 키가 무엇을 담고 있는지 알아내세요.

```
> TYPE mylist
list
```

그런 다음 어떤 원인에 해당하는지 확인하세요.

- **다른 타입의 명령을 사용했습니다.** 대신 키의 타입에 맞는 명령을 사용하세요. 예를 들어 리스트를 읽으려면 [`LRANGE`](https://redis.io/docs/latest/commands/lrange/)를, 해시의 필드를 읽으려면 [`HGET`](https://redis.io/docs/latest/commands/hget/)을 사용하세요. 각 타입이 지원하는 명령은 [데이터 타입](../../../data-types/index.md)을 참고하세요.
- **앱의 두 부분이 서로 다른 데이터에 같은 키 이름을 사용합니다.** 해시에는 `user:`, 리스트에는 `queue:`와 같이 각 종류의 데이터에 고유한 키 접두사를 지정하세요.
- **키가 아직 앱의 이전 버전의 데이터를 담고 있습니다.** 오래된 데이터가 더 이상 필요하지 않으면 [`DEL`](https://redis.io/docs/latest/commands/del/)로 키를 삭제하고 다시 쓰세요.
