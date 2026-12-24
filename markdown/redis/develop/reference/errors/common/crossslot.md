<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/crossslot/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# CROSSSLOT 오류

명령이 서로 다른 해시 슬롯에 속하는 키를 사용했습니다.

하나의 명령이 서로 다른 해시 슬롯에 속하는 키를 사용하면 Redis 클러스터는 이 오류를 반환합니다. 클러스터는 키를 16384개의 해시 슬롯으로 나누며, 서로 다른 노드가 서로 다른 슬롯을 제공할 수 있습니다. [`MSET`](https://redis.io/docs/latest/commands/mset/)이나 [`MGET`](https://redis.io/docs/latest/commands/mget/)처럼 여러 키를 사용하는 명령은 모든 키가 같은 슬롯에 있을 때만 동작합니다.

```
CROSSSLOT Keys in request don't hash to the same slot
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ClusterCrossSlotError` | `Keys in request don't hash to the same slot` |
| Jedis | `JedisDataException` | `CROSSSLOT Keys in request don't hash to the same slot` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('CROSSSLOT')` | `CROSSSLOT Keys in request don't hash to the same slot` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `CROSSSLOT Keys in request don't hash to the same slot` |
| go-redis | `redis.Error`<br>테스트 방법: `errors.Is(err, redis.ErrCrossSlot)` | `CROSSSLOT Keys in request don't hash to the same slot` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('CROSSSLOT')` | `CROSSSLOT Keys in request don't hash to the same slot` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `CROSSSLOT Keys in request don't hash to the same slot` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'CROSSSLOT'` | `CROSSSLOT Keys in request don't hash to the same slot` |
| redis-rb | `Redis::CommandError` | `CROSSSLOT Keys in request don't hash to the same slot (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::CrossSlot)` | `CrossSlot: Keys in request don't hash to the same slot` |

## 예제

키 `user:1`과 `user:2`는 서로 다른 슬롯에 있으므로 하나의 `MGET`으로 읽을 수 없습니다.

```
> CLUSTER KEYSLOT user:1
(integer) 10778
> CLUSTER KEYSLOT user:2
(integer) 6777
> MGET user:1 user:2
(error) CROSSSLOT Keys in request don't hash to the same slot
```

## 해결 방법

- **해시 태그를 사용하여 관련 키를 같은 슬롯에 두세요.** 키 이름에 중괄호로 묶인 부분이 있으면 Redis는 그 부분만 사용하여 슬롯을 선택합니다. 따라서 `user:{42}:profile`과 `user:{42}:cart`는 항상 같은 슬롯에 있습니다.

    ```
    > CLUSTER KEYSLOT user:{42}:profile
    (integer) 8000
    > CLUSTER KEYSLOT user:{42}:cart
    (integer) 8000
    > MSET user:{42}:profile "..." user:{42}:cart "..."
    OK
    ```

    사용자 ID처럼 키가 공유하는 부분을 중괄호로 묶으세요. 너무 많은 키에 같은 태그를 지정하지 마세요. 같은 태그가 있는 모든 키는 같은 노드에 저장됩니다. [해시 태그](../../../../operate/oss_and_stack/reference/cluster-spec.md#hash-tags)를 참고하세요.

- **명령을 나누세요.** 각 키마다 하나의 명령을 보내거나, 같은 슬롯에 있는 키 그룹마다 하나의 명령을 보내세요. 일부 클러스터 클라이언트는 이 작업을 대신해 줄 수 있습니다. 예를 들어 redis-py의 `RedisCluster`에는 `mget_nonatomic()`과 `mset_nonatomic()`이 있습니다. 이름에서 알 수 있듯이 이 경우 키를 더 이상 한 번에 읽거나 쓰지 않습니다.

트랜잭션과 Lua 스크립트도 같은 규칙을 따릅니다. 사용하는 모든 키가 같은 슬롯에 있어야 합니다. [다중 키 작업](../../../using-commands/multi-key-operations.md)을 참고하세요.
