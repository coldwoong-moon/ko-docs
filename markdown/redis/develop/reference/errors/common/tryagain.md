<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/tryagain/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# TRYAGAIN 오류

클러스터 노드 간에 해시 슬롯이 마이그레이션되는 동안 명령이 여러 키에 접근했습니다.

여러 키를 사용하는 명령이 해시 슬롯이 다른 노드로 이동하는 동안 실행되면 Redis 클러스터는 이 오류를 반환합니다. 일부 키는 아직 이전 노드에 있고 일부는 그렇지 않으므로 어느 노드도 명령을 실행할 수 없습니다. 이 오류는 일시적입니다. 슬롯 이동이 끝나면 멈춥니다.

```
TRYAGAIN Multiple keys request during rehashing of slot
```

비슷한 오류인 `TRYAGAIN Slot is being trimmed`는 예를 들어 `SFLUSH` 이후처럼 노드가 슬롯의 모든 키를 삭제하는 동안 쓰기가 노드에 도달했다는 의미입니다. 이 오류도 일시적입니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `TryAgainError` | `Multiple keys request during rehashing of slot` |
| Jedis | `JedisDataException` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('TRYAGAIN')` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsTryAgainError(err)` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('TRYAGAIN')` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'TRYAGAIN'` | `TRYAGAIN Multiple keys request during rehashing of slot` |
| redis-rb | `Redis::CommandError` | `TRYAGAIN Multiple keys request during rehashing of slot (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::TryAgain)` | `TryAgain: Multiple keys request during rehashing of slot` |

## 예제

이동하는 동안 이전 노드에는 아직 `user:{42}:profile`이 있지만, `user:{42}:cart`는 이미 새 노드에 있습니다.

```
> MGET user:{42}:profile user:{42}:cart
(error) TRYAGAIN Multiple keys request during rehashing of slot
```

## 해결 방법

잠시 기다린 후 명령을 다시 보내세요. 클러스터 클라이언트는 보통 대신 재시도해 줍니다. 예를 들어 redis-py의 `RedisCluster`는 명령을 몇 번 재시도합니다. 그 후에도 슬롯이 여전히 이동 중이면 `ClusterError: TTL exhausted.`를 발생시킵니다.

오류가 사라지지 않으면 슬롯이 이동 중간에 멈춰 있을 수 있습니다. 확인하려면 `redis-cli --cluster check <host>:<port>`를 실행하세요. 이 명령은 아직 열려 있는, 즉 이동 중인 모든 슬롯을 나열합니다. [Redis 클러스터로 확장하기](../../../../operate/oss_and_stack/management/scaling.md)를 참고하세요.
