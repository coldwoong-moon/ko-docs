<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/readonly/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# READONLY 오류

데이터를 변경하는 명령이 읽기 전용 복제본에 전송되었습니다.

데이터를 변경하는 명령을 복제본에 보내면 Redis는 이 오류를 반환합니다. 복제본은 프라이머리 데이터의 사본을 유지하며 기본적으로 읽기 전용입니다. 프라이머리만 쓰기를 수락합니다.

```
READONLY You can't write against a read only replica.
```

Lua 함수나 `#!lua` 줄로 시작하는 스크립트는 `no-writes` 플래그가 없으면 복제본에서 시작하기 전에 같은 오류를 받습니다. 이 줄이 없는 스크립트는 데이터를 변경하는 명령을 호출할 때 오류를 받으며, 끝에 스크립트의 세부 정보가 추가됩니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ReadOnlyError` | `You can't write against a read only replica.` |
| Jedis | `JedisDataException` | `READONLY You can't write against a read only replica.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('READONLY')` | `READONLY You can't write against a read only replica.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisReadOnlyException` | `READONLY You can't write against a read only replica.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsReadOnlyError(err)` | `READONLY You can't write against a read only replica.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('READONLY')` | `READONLY You can't write against a read only replica.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `No connection (requires writable - not eligible for replica) is active/available to service this operation: SET, …`<br>StackExchange.Redis는 복제본에 대한 쓰기를 직접 거부하므로 서버의 `READONLY` 오류가 도착하지 않습니다. |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'READONLY'` | `READONLY You can't write against a read only replica.` |
| redis-rb | `Redis::ReadOnlyError` | `READONLY You can't write against a read only replica. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ReadOnly)` | `ReadOnly: You can't write against a read only replica.` |

## 예제

```
> SET mykey "value"
(error) READONLY You can't write against a read only replica.
> GET mykey
"value"
```

## 해결 방법

[`ROLE`](https://redis.io/docs/latest/commands/role/)로 어떤 노드에 연결되어 있는지 확인하세요. 복제본은 첫 번째 항목으로 `slave`를 응답합니다.

- **프라이머리에 연결하려고 했습니다.** 앱 구성에서 호스트와 포트를 확인하세요.
- **프라이머리가 변경되었습니다.** 장애 조치 후에는 복제본이 새 프라이머리가 되고, 이전 프라이머리는 복제본으로 돌아올 수 있습니다. 그러면 고정된 주소에 연결하는 앱은 복제본에 연결하게 됩니다. [Redis Sentinel](../../../../operate/oss_and_stack/management/sentinel.md)을 통해 현재 프라이머리를 대신 찾아 주는 클라이언트를 사용하세요.

이 오류를 우회하기 위해 복제본을 쓰기 가능하게 만들지 마세요. `replica-read-only no` 설정은 역사적인 이유로 존재하며, 복제본에 쓰면 데이터가 프라이머리와 달라질 수 있습니다. [읽기 전용 복제본](../../../../operate/oss_and_stack/management/replication.md#read-only-replica)을 참고하세요.
