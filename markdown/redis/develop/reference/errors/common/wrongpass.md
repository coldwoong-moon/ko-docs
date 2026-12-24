<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/wrongpass/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# WRONGPASS 오류

사용자 이름이나 비밀번호가 틀렸거나 사용자가 비활성화되어 있습니다.

Redis는 인증할 수 없을 때 [`AUTH`](https://redis.io/docs/latest/commands/auth/)나 [`HELLO`](https://redis.io/docs/latest/commands/hello/)에서 이 오류를 반환합니다. 보안을 위해 다음 각 경우에 메시지가 같습니다.

- 비밀번호가 틀렸습니다.
- 사용자가 존재하지 않습니다.
- 사용자가 존재하지만 비활성화되어 있습니다.

```
WRONGPASS invalid username-password pair or user is disabled.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `AuthenticationError` | `invalid username-password pair or user is disabled.` |
| Jedis | `JedisAccessControlException` | `WRONGPASS invalid username-password pair or user is disabled.`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 `ERR AUTH <password> called without any password configured for the default user…`가 반환되며, 이는 `JedisDataException`입니다. |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('WRONGPASS')` | `WRONGPASS invalid username-password pair or user is disabled.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisConnectionException` | `Unable to connect to <host>/<unresolved>:<port>`<br>원인(cause)은 서버의 `WRONGPASS` 메시지가 있는 `RedisCommandExecutionException`입니다. 비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 `RedisConnectionException` 없이 `ERR AUTH <password> called without any password configured…` 메시지가 있는 `RedisCommandExecutionException`이 발생합니다. |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsAuthError(err)` | `WRONGPASS invalid username-password pair or user is disabled.`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 `ERR AUTH <password> called without any password configured…`가 반환되며, 이 오류에는 자체 확인 함수가 없습니다. |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('WRONGPASS')` | `WRONGPASS invalid username-password pair or user is disabled.`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 `ERR AUTH <password> called without any password configured…`가 반환됩니다. |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). There was an authentication failure; check that passwords (or client certificates) are configured correctly: (RedisServerException) SimpleError: WRONGPASS invalid username-password pair or user is disabled.`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 메시지가 `ERR AUTH <password> called without any password configured…`인 `RedisServerException`이 발생합니다. |
| Predis | `Predis\Connection\ConnectionException` | `Failed: WRONGPASS invalid username-password pair or user is disabled. [tcp://<host>:<port>]`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 메시지가 `ERR AUTH <password> called without any password configured…`인 `Predis\Response\ServerException`이 발생합니다. |
| redis-rb | `Redis::CannotConnectError` | `WRONGPASS invalid username-password pair or user is disabled. (redis://<host>:<port>)`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 메시지가 `ERR AUTH <password> called without any password configured…`인 `Redis::CommandError`가 발생합니다. |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::AuthenticationFailed` | `Password authentication failed - AuthenticationFailed`<br>비밀번호가 없는 사용자에 대해 비밀번호로 `AUTH`를 실행하면 메시지가 `ResponseError: AUTH <password> called without any password configured…`인 `ErrorKind::Server(ServerErrorKind::ResponseError)`가 반환됩니다. |

## 해결 방법

- **앱이 사용하는 자격 증명을 확인하세요.** 다른 환경의 비밀번호인지, 비밀번호 끝에 공백이나 줄바꿈이 있는지, 사용자 이름이 누락되었는지 확인하세요. 사용자 이름이 없으면 `AUTH`는 `default` 사용자의 비밀번호를 확인합니다.
- **사용자가 존재하고 활성화되어 있는지 확인하세요.** 관리자는 [`ACL USERS`](https://redis.io/docs/latest/commands/acl-users/)로 사용자를 나열하고, [`ACL GETUSER`](https://redis.io/docs/latest/commands/acl-getuser/)로 사용자의 설정을 볼 수 있습니다. 비활성화된 사용자에게는 `off` 플래그가 있습니다. 활성화하려면 `ACL SETUSER <username> on`을 실행하세요.

비밀번호가 없는 서버에 비밀번호를 보내면 다른 오류가 발생합니다.

```
ERR AUTH <password> called without any password configured for the default user. Are you sure your configuration is correct?
```

이 경우 앱 구성에서 비밀번호를 제거하거나 서버에 비밀번호를 설정하세요. [접근 제어 목록(ACL)](../../../../operate/oss_and_stack/management/security/acl.md)을 참고하세요.
