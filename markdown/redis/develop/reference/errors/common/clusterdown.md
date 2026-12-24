<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/clusterdown/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# CLUSTERDOWN 오류

해시 슬롯에 동작하는 노드가 없어 클러스터가 명령을 처리할 수 없습니다.

Redis 클러스터는 명령을 처리할 수 없을 때 이 오류를 반환합니다. 메시지에는 두 가지 버전이 있습니다.

```
CLUSTERDOWN Hash slot not served
CLUSTERDOWN The cluster is down
```

- `Hash slot not served`는 키의 해시 슬롯을 제공하는 노드가 없다는 의미입니다. 이는 예를 들어 설정을 마치지 않은 클러스터처럼 일부 슬롯이 노드에 할당된 적이 없을 때 발생합니다.
- `The cluster is down`은 클러스터가 실패 상태라는 의미입니다. 기본적으로 클러스터는 해시 슬롯 중 하나라도 동작하는 노드가 없으면 명령 처리를 중단합니다. 예를 들어 프라이머리 노드에 장애가 발생했는데 이를 대신할 복제본이 없을 때 이런 일이 발생합니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ClusterDownError` | `The cluster is down` |
| Jedis | `JedisClusterException` | `CLUSTERDOWN The cluster is down` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('CLUSTERDOWN')` | `CLUSTERDOWN The cluster is down` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `CLUSTERDOWN The cluster is down` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsClusterDownError(err)` | `CLUSTERDOWN The cluster is down` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('CLUSTERDOWN')` | `CLUSTERDOWN The cluster is down` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `CLUSTERDOWN The cluster is down` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'CLUSTERDOWN'` | `CLUSTERDOWN The cluster is down` |
| redis-rb | `Redis::CommandError` | `CLUSTERDOWN The cluster is down (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ClusterDown)` | `ClusterDown: The cluster is down` |

## 예제

복제본이 없는 프라이머리에 장애가 발생하면 다른 노드는 자신의 키에 대해서도 명령 처리를 중단합니다.

```
> GET foo
(error) CLUSTERDOWN The cluster is down
```

## 해결 방법

1. [`CLUSTER INFO`](https://redis.io/docs/latest/commands/cluster-info/)로 클러스터의 상태를 확인하세요. `cluster_state:fail`은 클러스터가 다운되었다는 의미입니다. `cluster_slots_assigned`는 16384개 슬롯 중 노드가 있는 슬롯의 수를 보여 줍니다.
1. [`CLUSTER NODES`](https://redis.io/docs/latest/commands/cluster-nodes/)로 장애가 발생한 노드를 찾으세요. 장애가 발생한 노드의 플래그에는 `fail`이 있습니다.
1. 장애가 발생한 노드를 복구하거나 해당 슬롯을 동작하는 노드로 이동하세요. 슬롯이 할당된 적이 없다면 할당하세요. `redis-cli --cluster create`는 클러스터를 만들 때 모든 슬롯을 할당합니다.

프라이머리에 장애가 발생해도 클러스터가 계속 동작하게 하려면 각 프라이머리에 최소 하나의 복제본을 두세요. 그러면 복제본이 프라이머리를 대신합니다.

다음 두 설정은 일부 슬롯에 동작하는 노드가 없을 때 클러스터가 수행하는 작업을 변경합니다.

- `cluster-require-full-coverage no`를 사용하면 노드는 동작하는 노드가 있는 슬롯을 계속 제공합니다.
- `cluster-allow-reads-when-down yes`를 사용하면 클러스터가 실패 상태인 동안에도 노드가 읽기를 제공합니다. 이때 쓰기는 `CLUSTERDOWN The cluster is down and only accepts read commands`를 받습니다.

[Redis 클러스터 구성 매개변수](../../../../operate/oss_and_stack/management/scaling.md#redis-cluster-configuration-parameters)를 참고하세요.
