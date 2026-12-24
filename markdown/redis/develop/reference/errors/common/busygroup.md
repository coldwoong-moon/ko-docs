<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/busygroup/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# BUSYGROUP 오류

XGROUP CREATE가 이미 존재하는 소비자 그룹을 만들려고 했습니다.

스트림에 같은 이름의 소비자 그룹이 이미 있으면 Redis는 [`XGROUP CREATE`](https://redis.io/docs/latest/commands/xgroup-create/)에서 이 오류를 반환합니다.

```
BUSYGROUP Consumer Group name already exists
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `BUSYGROUP Consumer Group name already exists` |
| Jedis | `JedisDataException` | `BUSYGROUP Consumer Group name already exists` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('BUSYGROUP')` | `BUSYGROUP Consumer Group name already exists` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisBusyException` | `BUSYGROUP Consumer Group name already exists` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "BUSYGROUP")` | `BUSYGROUP Consumer Group name already exists` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('BUSYGROUP')` | `BUSYGROUP Consumer Group name already exists` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `BUSYGROUP Consumer Group name already exists` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'BUSYGROUP'` | `BUSYGROUP Consumer Group name already exists` |
| redis-rb | `Redis::CommandError` | `BUSYGROUP Consumer Group name already exists (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("BUSYGROUP")` | `"BUSYGROUP": Consumer Group name already exists` |

## 예제

```
> XGROUP CREATE mystream mygroup $ MKSTREAM
OK
> XGROUP CREATE mystream mygroup $ MKSTREAM
(error) BUSYGROUP Consumer Group name already exists
```

## 해결 방법

이 오류는 대부분 무해합니다. 많은 앱은 시작할 때마다 소비자 그룹을 만들므로, 처음 시작한 후에는 그룹이 이미 존재합니다. 이 경우 코드에서 이 오류를 포착하고 계속 진행하세요.

- **그룹이 읽기를 시작하는 위치를 변경하려면** 그룹을 다시 만드는 대신 [`XGROUP SETID`](https://redis.io/docs/latest/commands/xgroup-setid/)를 사용하세요.
- **처음부터 다시 시작하려면** [`XGROUP DESTROY`](https://redis.io/docs/latest/commands/xgroup-destroy/)로 그룹을 삭제한 다음 다시 만드세요. 그룹을 삭제하면 보류 중인 메시지 목록도 삭제됩니다. 보류 중인 메시지는 소비자가 읽었지만 아직 확인하지 않은 메시지입니다.
