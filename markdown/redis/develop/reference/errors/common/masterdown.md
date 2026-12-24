<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/masterdown/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MASTERDOWN 오류

복제본이 프라이머리와의 링크를 잃었으며, 오래되었을 수 있는 데이터를 제공하지 않도록 설정되어 있습니다.

복제본은 프라이머리와의 연결을 잃었고 `replica-serve-stale-data` 설정이 `no`이면 이 오류를 반환합니다. 이 설정을 사용하면 복제본은 프라이머리에서 업데이트를 받을 수 없는 동안 명령을 거부합니다. 따라서 오래되었을 수 있는 데이터로 응답하는 일이 전혀 없습니다.

```
MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `MasterDownError` | `Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| Jedis | `JedisDataException` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('MASTERDOWN')` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsMasterDownError(err)` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('MASTERDOWN')` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'MASTERDOWN'` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |
| redis-rb | `Redis::ConnectionError` | `MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::MasterDown)` | `MasterDown: Link with MASTER is down and replica-serve-stale-data is set to 'no'.` |

## 해결 방법

1. 복제본에서 [`INFO replication`](https://redis.io/docs/latest/commands/info/)을 실행하세요. `master_link_status:down`은 링크가 끊어졌음을 확인해 줍니다. `master_host`와 `master_port`는 복제본이 연결하려고 하는 프라이머리의 주소를 보여 줍니다.
1. 프라이머리가 실행 중이고 복제본이 해당 주소로 프라이머리에 접근할 수 있는지 확인하세요.
1. 프라이머리에 비밀번호가 필요하면 복제본의 `masterauth` 설정에 비밀번호가 있는지 확인하세요. 프라이머리가 접근 제어 목록(ACL) 사용자를 사용하면 `masteruser`도 설정하세요. [마스터에 인증하도록 복제본 설정하기](../../../../operate/oss_and_stack/management/replication.md#setting-a-replica-to-authenticate-to-a-master)를 참고하세요.
1. 복제본의 로그에서 링크가 실패한 이유를 찾으세요.

앱이 오래되었을 수 있는 데이터를 사용할 수 있다면 기본값인 `replica-serve-stale-data yes`를 설정하세요. 그러면 링크가 끊어진 동안에도 복제본이 명령에 계속 응답합니다.
