<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/noauth/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# NOAUTH 오류

서버에 비밀번호가 필요하지만 연결이 인증되지 않았습니다.

서버에 비밀번호가 필요하지만 연결에서 아직 비밀번호를 보내지 않았으면 Redis는 이 오류를 반환합니다. 연결이 인증될 때까지 서버는 `PING`을 포함한 거의 모든 명령을 거부합니다.

```
NOAUTH Authentication required.
```

첫 번째 명령이 [`HELLO`](https://redis.io/docs/latest/commands/hello/)이면 오류는 같은 명령에서 인증하는 방법도 알려 줍니다: `NOAUTH HELLO must be called with the client already authenticated, otherwise the HELLO <proto> AUTH <user> <pass> option can be used to authenticate the client and select the RESP protocol version at the same time`.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `AuthenticationError` | `Authentication required.` |
| Jedis | `JedisAccessControlException` | `NOAUTH Authentication required.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('NOAUTH')` | `NOAUTH HELLO must be called with the client already authenticated, otherwise the HELLO <proto> AUTH <user> <pass> option can be used to authenticate the client and select the RESP protocol version at the same time`<br>node-redis는 연결할 때 `HELLO`를 보내므로 `connect()`가 이 오류를 발생시키며, 메시지에 `HELLO`가 표시됩니다. |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisConnectionException` | `Unable to connect to <host>/<unresolved>:<port>`<br>원인(cause)은 메시지가 `NOAUTH HELLO must be called with the client already authenticated…`인 `RedisCommandExecutionException`입니다. Lettuce는 연결할 때 인증하고 `HELLO`를 보내므로 `connect()`가 이 오류를 발생시킵니다. |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsAuthError(err)` | `NOAUTH Authentication required.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('NOAUTH')` | `NOAUTH Authentication required.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). There was an authentication failure; check that passwords (or client certificates) are configured correctly: (RedisServerException) NOAUTH Returned - connection has not yet authenticated`<br>StackExchange.Redis는 연결할 때 인증하므로 `Connect`가 이 오류를 발생시킵니다. |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'NOAUTH'` | `NOAUTH Authentication required.` |
| redis-rb | `Redis::CommandError` | `NOAUTH HELLO must be called with the client already authenticated, otherwise the HELLO <proto> AUTH <user> <pass> option can be used to authenticate the client and select the RESP protocol version at the same time (redis://<host>:<port>)`<br>redis-rb는 연결할 때 `HELLO`를 보내므로 메시지에 `HELLO`가 표시됩니다. |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("NOAUTH")` | `"NOAUTH": Authentication required.` |

## 예제

```
> GET mykey
(error) NOAUTH Authentication required.
> AUTH <password>
OK
> GET mykey
"value"
```

## 해결 방법

다른 명령을 보내기 전에 인증하세요. 비밀번호와 함께 [`AUTH`](https://redis.io/docs/latest/commands/auth/)를 사용하세요. 서버에 접근 제어 목록(ACL) 사용자가 있으면 `AUTH <username> <password>`와 같이 사용자 이름과 비밀번호를 제공하세요.

- **`redis-cli`에서는** `redis-cli --user <username> --pass <password>`와 같이 연결할 때 자격 증명을 제공하세요. 대신 프롬프트에서 비밀번호를 입력하려면 `--askpass`를 사용하세요.
- **클라이언트 라이브러리에서는** 연결 옵션에서 비밀번호와, 있는 경우 사용자 이름을 설정하세요. 대부분의 라이브러리는 `redis://<username>:<password>@<host>:<port>`와 같은 연결 URL로도 자격 증명을 받습니다.

비밀번호를 보냈는데 다른 오류가 발생했다면 [`WRONGPASS`](wrongpass.md)를 참고하세요. 비밀번호와 사용자에 대한 자세한 내용은 [인증](../../../../operate/oss_and_stack/management/security/index.md#authentication)을 참고하세요.
