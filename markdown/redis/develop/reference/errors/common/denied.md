<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/denied/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# DENIED 오류

서버에 비밀번호가 없어 보호 모드가 다른 컴퓨터의 연결을 거부했습니다.

다른 컴퓨터의 클라이언트가 보호 모드인 서버에 연결하면 Redis는 이 오류를 보냅니다. 보호 모드는 기본적으로 켜져 있습니다. 보호 모드가 켜져 있고 기본 사용자에게 비밀번호가 없는 동안, Redis는 루프백 인터페이스(`127.0.0.1` 또는 `::1`)를 통한 자신의 컴퓨터의 연결만 수락합니다. 다른 모든 연결에는 이 오류를 보낸 다음 연결을 닫습니다.

```
DENIED Redis is running in protected mode because protected mode is enabled and no password is set for the default user. In this mode connections are only accepted from the loopback interface. If you want to connect from external computers to Redis you may adopt one of the following solutions: 1) Just disable protected mode sending the command 'CONFIG SET protected-mode no' from the loopback interface by connecting to Redis from the same host the server is running, however MAKE SURE Redis is not publicly accessible from internet if you do so. Use CONFIG REWRITE to make this change permanent. 2) Alternatively you can just disable the protected mode by editing the Redis configuration file, and setting the protected mode option to 'no', and then restarting the server. 3) If you started the server manually just for testing, restart it with the '--protected-mode no' option. 4) Set up an authentication password for the default user. NOTE: You only need to do one of the above things in order for the server to start accepting connections from the outside.
```

일부 클라이언트 라이브러리는 이 메시지를 표시하지 않습니다. 예를 들어 redis-py는 `ConnectionError: Connection closed by server.`만 보고합니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ConnectionError` | `Connection closed by server.` |
| Jedis | `JedisConnectionException` | `Unexpected end of stream.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('DENIED')` | `DENIED Redis is running in protected mode because protected mode is enabled and no password is set for the default user. In this mode connections are only accepted from the loopback interface. ...` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisConnectionException` | `Unable to connect to <host>/<unresolved>:<port>`<br>원인(cause)은 `DENIED` 메시지가 있는 `RedisConnectionException`입니다. |
| go-redis | `io.EOF` | `EOF`<br>서버는 오류를 보낸 후 연결을 닫으며, 저희가 실행했을 때 go-redis는 오류 텍스트가 아니라 `EOF`를 보고했습니다. |
| ioredis | `Error` | `Connection is closed.`<br>서버는 오류를 보낸 후 연결을 닫습니다. |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). Error connecting right now. To allow this multiplexer to continue retrying until it's able to connect, use abortConnect=false in your connection string or AbortOnConnectFail=false; in your code.`<br>서버가 연결을 거부하면 `Connect`가 이 오류를 발생시킵니다. |
| Predis | `Predis\Connection\ConnectionException` | `Stream is already at the end [tcp://<host>:<port>]` |
| redis-rb | `Redis::CannotConnectError` | `EOFError (redis://<host>:<port>) (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Io` | `unexpected end of file`<br>서버는 오류를 보낸 후 연결을 닫습니다. 비동기 API는 `broken pipe`를 보고합니다. |

## 해결 방법

보호 모드는 비밀번호가 없는 서버를 네트워크로부터 격리합니다. 가장 안전한 해결 방법은 비밀번호를 설정하는 것입니다. 그러면 보호 모드에서도 인증하는 한 다른 컴퓨터가 연결할 수 있습니다.

1. 서버가 있는 컴퓨터에서 `redis-cli`로 연결하고 기본 사용자의 비밀번호를 설정하세요.

    ```
    > CONFIG SET requirepass <password>
    OK
    ```

    재시작 후에도 비밀번호를 유지하려면 구성 파일에 `requirepass <password>`도 설정하세요. 각자의 비밀번호를 가진 별도의 사용자를 만들려면 [접근 제어 목록(ACL)](../../../../operate/oss_and_stack/management/security/acl.md)을 참고하세요.

1. 앱이나 클라이언트에 비밀번호를 제공하세요. [`NOAUTH`](noauth.md#how-to-fix-it)를 참고하세요.

예를 들어 테스트하는 동안처럼 신뢰하는 네트워크에서만 서버에 접근할 수 있다면, 대신 보호 모드를 끌 수 있습니다. 구성 파일에서 `protected-mode no`를 설정하거나 `--protected-mode no`로 서버를 시작하세요. 인터넷에서 서버에 접근할 수 없는지 확인하세요.

[보호 모드](../../../../operate/oss_and_stack/management/security/index.md#protected-mode)를 참고하세요.
