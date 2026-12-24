<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/err-max-clients/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ERR max number of clients reached

서버에 이미 한도가 허용하는 만큼의 연결이 있습니다.

새로운 클라이언트가 연결했지만 서버에 이미 한도가 허용하는 만큼의 연결이 있으면 Redis는 이 오류를 반환합니다. 한도는 `maxclients` 설정이며 기본값은 10,000입니다. Redis는 오류를 보낸 다음 새 연결을 닫습니다.

```
ERR max number of clients reached
```

클러스터에서는 다른 클러스터 노드의 연결도 한도에 포함되며, 메시지는 `ERR max number of clients + cluster connections reached`입니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ConnectionError` | `max number of clients reached` |
| Jedis | `JedisConnectionException` | `Unexpected end of stream.` |
| node-redis | `SimpleError` | `ERR max number of clients reached` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisConnectionException` | `Unable to connect to <host>/<unresolved>:<port>`<br>원인(cause)은 메시지가 `ERR max number of clients reached`인 `RedisCommandExecutionException`입니다. |
| go-redis | `io.EOF` | `EOF`<br>서버는 오류를 보낸 후 연결을 닫으며, 저희가 실행했을 때 go-redis는 오류 텍스트가 아니라 `EOF`를 보고했습니다. |
| ioredis | `Error` | `Connection is closed.`<br>서버는 오류를 보낸 후 연결을 닫습니다. |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). Error connecting right now. To allow this multiplexer to continue retrying until it's able to connect, use abortConnect=false in your connection string or AbortOnConnectFail=false; in your code.`<br>서버가 연결을 거부하면 `Connect`가 이 오류를 발생시킵니다. |
| Predis | `Predis\Connection\ConnectionException` | `Stream is already at the end [tcp://<host>:<port>]` |
| redis-rb | `Redis::CannotConnectError` | `EOFError (redis://<host>:<port>) (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Io` | `unexpected end of file`<br>서버는 오류를 보낸 후 연결을 닫습니다. 비동기 API는 `broken pipe`를 보고합니다. |

## 해결 방법

1. [`INFO clients`](https://redis.io/docs/latest/commands/info/)로 연결된 클라이언트 수를 확인하세요. `connected_clients`는 연결 수를, `maxclients`는 한도를 보여 줍니다.
1. [`CLIENT LIST`](https://redis.io/docs/latest/commands/client-list/)로 연결이 어디에서 오는지 알아내세요. 각 줄은 `addr`에 연결의 주소를, `name`에 이름을, `idle`에 유휴 상태였던 시간(초)을 보여 줍니다. 같은 앱에서 온 많은 연결이 오랫동안 유휴 상태로 있으면 보통 앱이 연결을 닫지 않는다는 의미입니다.
1. 원인을 해결하세요.

    - **앱이 요청마다 새로운 연결을 엽니다.** 앱이 시작될 때 하나의 클라이언트나 하나의 연결 풀을 만들고 재사용하세요. 예를 들어 redis-py의 경우 [연결 풀로 연결하기](../../../clients/redis-py/connect.md#connect-with-a-connection-pool)를 참고하세요.
    - **앱의 많은 사본이 각각 큰 풀을 유지합니다.** 총 연결 수는 풀 크기에 사본 수를 곱한 값입니다. 풀을 더 작게 만드세요.
    - **유휴 연결이 닫히지 않습니다.** 기본적으로 Redis는 유휴 연결을 절대 닫지 않습니다. `timeout`을 Redis가 유휴 연결을 닫을 때까지의 시간(초)으로 설정하세요. [클라이언트 타임아웃](../../clients.md#client-timeouts)을 참고하세요.
    - **더 많은 연결이 필요합니다.** `maxclients`를 늘리세요. 각 연결은 파일 디스크립터도 사용하므로 운영 체제의 한도도 확인하세요. [최대 동시 연결 클라이언트 수](../../clients.md#maximum-concurrent-connected-clients)를 참고하세요.
