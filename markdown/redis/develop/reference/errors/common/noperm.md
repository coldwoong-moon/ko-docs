<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/noperm/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# NOPERM 오류

사용자가 인증되었지만 명령을 실행하거나 키를 사용하는 것이 허용되지 않습니다.

인증되었지만 사용자의 접근 제어 목록(ACL) 규칙이 요청한 작업을 허용하지 않으면 Redis는 이 오류를 반환합니다. 메시지는 명령과 키 중 무엇이 거부되었는지 알려 줍니다.

```
NOPERM User app has no permissions to run the 'set' command
NOPERM No permissions to access a key
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `NoPermissionError` | `User <username> has no permissions to run the '<command>' command` |
| Jedis | `JedisAccessControlException` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('NOPERM')` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsPermissionError(err)` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('NOPERM')` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). Error connecting right now. To allow this multiplexer to continue retrying until it's able to connect, use abortConnect=false in your connection string or AbortOnConnectFail=false; in your code.`<br>StackExchange.Redis는 연결할 때 명령을 보내는데, 이 예제에 있는 사용자의 ACL 규칙이 이를 거부했습니다. |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'NOPERM'` | `NOPERM User <username> has no permissions to run the '<command>' command` |
| redis-rb | `Redis::PermissionError` | `NOPERM User <username> has no permissions to run the '<command>' command (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::NoPerm)` | `NoPerm: User <username> has no permissions to run the '<command>' command` |

## 예제

사용자 `app`은 `GET`만, 그것도 `allowed:`로 시작하는 키에서만 실행할 수 있습니다.

```
> ACL SETUSER app on ><password> +get ~allowed:*
OK
> AUTH app <password>
OK
> SET allowed:1 "x"
(error) NOPERM User app has no permissions to run the 'set' command
> GET other
(error) NOPERM No permissions to access a key
```

## 해결 방법

1. 무엇이 거부되었는지 알아내세요. 관리자로 [`ACL LOG`](https://redis.io/docs/latest/commands/acl-log/)를 실행하세요. 각 항목은 사용자, `command`나 `key` 같은 `reason`, 명령 또는 키 이름인 `object`를 보여 줍니다.
1. [`ACL WHOAMI`](https://redis.io/docs/latest/commands/acl-whoami/)로 앱이 어떤 사용자로 연결되어 있는지 확인하세요.
1. 권한이 있는 사용자로 연결하거나, [`ACL SETUSER`](https://redis.io/docs/latest/commands/acl-setuser/)로 사용자의 규칙을 변경하세요. 예를 들어 `ACL SETUSER app +set`은 사용자가 `SET`을 실행할 수 있게 하고, `ACL SETUSER app ~other`는 키 `other`를 사용할 수 있게 합니다.

[ACL 규칙](../../../../operate/oss_and_stack/management/security/acl.md#acl-rules)과 [키 권한](../../../../operate/oss_and_stack/management/security/acl.md#key-permissions)을 참고하세요.
