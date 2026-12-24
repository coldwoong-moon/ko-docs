<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/ask/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ASK 오류

키의 해시 슬롯이 다른 클러스터 노드로 이동하는 중이며, 키가 이미 그곳에 있을 수 있습니다.

Redis 클러스터는 예를 들어 클러스터를 리샤딩하는 동안처럼 해시 슬롯이 한 노드에서 다른 노드로 이동하는 중일 때 이 오류를 반환합니다. 요청한 키가 명령을 보낸 노드에 없으므로 이미 새 노드에 있을 수 있습니다. 오류는 슬롯 번호와 새 노드의 주소를 알려 줍니다.

```
ASK 8000 127.0.0.1:6461
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `AskError` | `<slot> <endpoint>:<port>`<br>`RedisCluster`는 리디렉션을 직접 따르며, 따를 수 없는 경우에만 이 오류를 발생시킵니다. |
| Jedis | `JedisAskDataException` | `ASK <slot> <endpoint>:<port>`<br>`JedisCluster`는 리디렉션을 직접 따르며, 따를 수 없는 경우에만 이 오류를 발생시킵니다. |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('ASK')` | `ASK <slot> <endpoint>:<port>`<br>`createCluster`는 리디렉션을 직접 따르며, 기본적으로 16번 시도한 후 `MaxCommandRedirectionsError`를 던집니다. |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `ASK <slot> <endpoint>:<port>`<br>`RedisClusterClient`는 리디렉션을 직접 따르며, 기본적으로 5번 리디렉션한 후 이 오류를 발생시킵니다. |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsAskError(err)` | `ASK <slot> <endpoint>:<port>`<br>`ClusterClient`는 리디렉션을 직접 따르며, `MaxRedirects`번(기본값 3) 시도한 후 이 오류를 반환합니다. |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('ASK')` | `ASK <slot> <endpoint>:<port>` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'ASK'` | `ASK <slot> <endpoint>:<port>` |
| redis-rb | `Redis::CommandError` | `ASK <slot> <endpoint>:<port> (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::Ask)` | `Ask: <slot> <endpoint>:<port>` |

## 예제

이동하는 동안 이전 노드에는 더 이상 키가 없습니다.

```
> GET user:{42}:cart
(error) ASK 8000 127.0.0.1:6461
```

## 해결 방법

- **클라이언트가 클러스터를 지원하지 않습니다.** [`MOVED`](moved.md) 오류와 마찬가지로 `ASK` 오류를 대신 처리해 주는 클러스터 클라이언트를 사용하세요. `redis-cli`에서는 `-c` 옵션을 추가하세요.
- **리디렉션을 직접 처리합니다.** 오류에 있는 노드에 [`ASKING`](https://redis.io/docs/latest/commands/asking/)을 보낸 다음, 그 노드에 명령을 다시 보내세요. `ASKING`이 없으면 새 노드는 `MOVED`로 응답하며 이전 노드로 다시 안내합니다. `MOVED`와 달리 클러스터 맵을 업데이트하지 마세요. 이동이 끝날 때까지 슬롯은 여전히 이전 노드에 속하므로, 이후의 명령은 먼저 이전 노드에 보내세요.

클러스터 명세의 [ASK 리디렉션](../../../../operate/oss_and_stack/reference/cluster-spec.md#ask-redirection)을 참고하세요.
