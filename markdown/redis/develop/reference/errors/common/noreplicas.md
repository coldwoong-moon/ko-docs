<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/noreplicas/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# NOREPLICAS 오류

프라이머리는 충분한 복제본이 연결되어 있을 때만 쓰기를 수락하는데, 복제본이 충분하지 않습니다.

쓰기를 보냈지만 `min-replicas-to-write` 설정이 요구하는 것보다 적은 수의 복제본이 연결되어 있으면 프라이머리는 이 오류를 반환합니다. 이 설정은 프라이머리에 장애가 발생했을 때 손실될 수 있는 데이터의 양을 제한합니다. 읽기는 여전히 동작합니다. 충분한 복제본이 연결되면 쓰기가 다시 동작하기 시작합니다.

복제본은 최신 상태일 때만 계산에 포함됩니다. 각 복제본은 매초 프라이머리에 보고합니다. 복제본이 `min-replicas-max-lag`초보다 오래 보고하지 않으면 프라이머리는 그 복제본을 계산에 포함하지 않습니다.

```
NOREPLICAS Not enough good replicas to write.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `NOREPLICAS Not enough good replicas to write.` |
| Jedis | `JedisDataException` | `NOREPLICAS Not enough good replicas to write.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('NOREPLICAS')` | `NOREPLICAS Not enough good replicas to write.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `NOREPLICAS Not enough good replicas to write.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsNoReplicasError(err)` | `NOREPLICAS Not enough good replicas to write.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('NOREPLICAS')` | `NOREPLICAS Not enough good replicas to write.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `NOREPLICAS Not enough good replicas to write.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'NOREPLICAS'` | `NOREPLICAS Not enough good replicas to write.` |
| redis-rb | `Redis::CommandError` | `NOREPLICAS Not enough good replicas to write. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("NOREPLICAS")` | `"NOREPLICAS": Not enough good replicas to write.` |

## 해결 방법

1. 프라이머리에서 [`INFO replication`](https://redis.io/docs/latest/commands/info/)을 실행하세요. `connected_slaves`는 연결된 복제본의 수를 보여 줍니다. `slave0`, `slave1` 등의 각 줄은 복제본의 주소와 초 단위의 `lag`를 보여 줍니다.
1. 누락되었거나 지연되는 복제본을 수정하세요. 실행 중이고 프라이머리에 접근할 수 있는지 확인하세요. 복제본에서 `INFO replication`은 프라이머리와의 링크 상태를 보여 줍니다.
1. 더 적은 수의 복제본으로도 쓰기가 동작해야 한다면 `min-replicas-to-write`를 낮추세요. 확인을 끄려면 `0`으로 설정하세요.

[N개의 복제본이 연결된 경우에만 쓰기 허용하기](../../../../operate/oss_and_stack/management/replication.md#allow-writes-only-with-n-attached-replicas)를 참고하세요.
