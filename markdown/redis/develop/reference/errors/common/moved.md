<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/moved/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MOVED 오류

키가 다른 클러스터 노드가 제공하는 해시 슬롯에 속합니다.

키를 제공하지 않는 노드에 명령을 보내면 Redis 클러스터는 이 오류를 반환합니다. 오류는 어떤 노드가 키를 제공하는지 알려 줍니다. 클러스터를 지원하는 클라이언트는 오류를 읽고, 올바른 노드에 명령을 다시 보내고, 클러스터 맵을 업데이트합니다.

클러스터는 키를 16384개의 해시 슬롯으로 나누며, 각 프라이머리 노드는 일부 슬롯을 제공합니다. 오류는 키의 슬롯 번호와 이를 제공하는 노드의 주소를 알려 줍니다.

```
MOVED 12182 127.0.0.1:6463
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `MovedError` | `<slot> <endpoint>:<port>`<br>`RedisCluster`는 리디렉션을 직접 따르며, 따를 수 없는 경우에만 이 오류를 발생시킵니다. |
| Jedis | `JedisMovedDataException` | `MOVED <slot> <endpoint>:<port>`<br>`JedisCluster`는 리디렉션을 직접 따르며, 따를 수 없는 경우에만 이 오류를 발생시킵니다. |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('MOVED')` | `MOVED <slot> <endpoint>:<port>`<br>`createCluster`는 리디렉션을 직접 따르며, 기본적으로 16번 시도한 후 `MaxCommandRedirectionsError`를 던집니다. |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `MOVED <slot> <endpoint>:<port>`<br>`RedisClusterClient`는 리디렉션을 직접 따르며, 기본적으로 5번 리디렉션한 후 이 오류를 발생시킵니다. |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsMovedError(err)` | `MOVED <slot> <endpoint>:<port>`<br>`ClusterClient`는 리디렉션을 직접 따르며, `MaxRedirects`번(기본값 3) 시도한 후 이 오류를 반환합니다. |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('MOVED')` | `MOVED <slot> <endpoint>:<port>` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `(none)` | StackExchange.Redis는 클러스터에 연결할 때 각 슬롯을 어떤 노드가 담고 있는지 학습하고 그곳으로 명령을 보내므로, `MOVED` 오류가 코드에 도달하지 않습니다. |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'MOVED'` | `MOVED <slot> <endpoint>:<port>` |
| redis-rb | `Redis::CommandError` | `MOVED <slot> <endpoint>:<port> (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::Moved)` | `Moved: <slot> <endpoint>:<port>` |

## 예제

```
> GET foo
(error) MOVED 12182 127.0.0.1:6463
```

## 해결 방법

- **클라이언트가 클러스터를 지원하지 않습니다.** `MOVED` 오류를 대신 따라가는 클러스터 클라이언트를 사용하세요. 예를 들어 redis-py에서는 `Redis` 대신 `RedisCluster`를 사용하세요. [Redis 클러스터에 연결하기](../../../clients/redis-py/connect.md#connect-to-a-redis-cluster)를 참고하세요.
- **`redis-cli`를 사용하고 있습니다.** `redis-cli`가 오류를 따라 올바른 노드로 이동하도록 `redis-cli -c -h <host> -p <port>`와 같이 `-c` 옵션을 추가하세요.

클러스터 명세의 [MOVED 리디렉션](../../../../operate/oss_and_stack/reference/cluster-spec.md#moved-redirection)을 참고하세요.
