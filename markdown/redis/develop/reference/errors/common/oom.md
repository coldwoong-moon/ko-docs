<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/oom/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# OOM 오류

Redis가 메모리 한도에 도달했으며 새로운 데이터를 위한 공간을 만들 수 없습니다.

Redis는 메모리 한도에 도달했고 명령을 위한 메모리를 확보할 수 없을 때 이 오류를 반환합니다. 한도는 `maxmemory` 설정입니다. 데이터를 추가하는 명령은 실패하지만, 데이터를 읽거나 삭제하는 명령은 여전히 동작합니다. OOM은 메모리 부족(out of memory)을 의미합니다.

```
OOM command not allowed when used memory > 'maxmemory'.
```

Lua 함수나 `#!lua` 줄로 시작하는 스크립트는 `allow-oom` 또는 `no-writes` 플래그가 없으면 시작하기 전에 같은 오류를 받습니다. 이 줄이 없는 스크립트는 데이터를 추가하는 명령을 호출할 때 오류를 받으며, 끝에 스크립트의 세부 정보가 추가됩니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `OutOfMemoryError` | `command not allowed when used memory > 'maxmemory'.` |
| Jedis | `JedisDataException` | `OOM command not allowed when used memory > 'maxmemory'.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('OOM')` | `OOM command not allowed when used memory > 'maxmemory'.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `OOM command not allowed when used memory > 'maxmemory'.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsOOMError(err)` | `OOM command not allowed when used memory > 'maxmemory'.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('OOM')` | `OOM command not allowed when used memory > 'maxmemory'.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `OOM command not allowed when used memory > 'maxmemory'.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'OOM'` | `OOM command not allowed when used memory > 'maxmemory'.` |
| redis-rb | `Redis::OutOfMemoryError` | `OOM command not allowed when used memory > 'maxmemory'. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("OOM")` | `"OOM": command not allowed when used memory > 'maxmemory'.` |

## 예제

```
> SET newkey "value"
(error) OOM command not allowed when used memory > 'maxmemory'.
> GET oldkey
"value"
```

## 해결 방법

먼저 [`INFO memory`](https://redis.io/docs/latest/commands/info/)로 Redis가 사용하는 메모리 양을 확인하세요. `used_memory_human`을 `maxmemory_human`의 한도와 비교하고 `maxmemory_policy`를 확인하세요. 정책은 Redis가 한도에 도달했을 때 수행할 작업을 결정합니다. 기본 정책인 `noeviction`을 사용하면 Redis는 공간을 만들기 위해 키를 제거하지 않습니다. 대신 이 오류를 반환합니다.

그런 다음 해결 방법을 선택하세요.

- **Redis가 키를 제거하게 하세요.** Redis를 캐시로 사용한다면 `allkeys-lru` 같은 제거 정책을 설정하세요. 그러면 Redis는 새로운 키를 위한 공간을 만들기 위해 가장 오래전에 사용된 키를 제거합니다. [제거 정책](../../eviction/index.md#eviction-policies)을 참고하세요.
- **키에 만료 시간을 설정하세요.** `volatile-*` 정책은 TTL(time to live)이라고도 하는 만료 시간이 있는 키만 제거합니다. 만료 시간이 있는 키가 없으면 Redis는 메모리를 확보할 수 없으며, `noeviction`과 마찬가지로 이 오류를 반환합니다.
- 머신에 메모리가 충분하면 `maxmemory`로 **메모리 한도를 늘리세요**. [`maxmemory` 구성 지시어 사용하기](../../eviction/index.md#maxmem)를 참고하세요.
- **메모리를 적게 사용하세요.** 더 이상 필요하지 않은 키를 삭제하세요. 같은 데이터를 더 적은 메모리에 저장하는 방법은 [메모리 최적화](../../../../operate/oss_and_stack/management/optimization/memory-optimization.md)를 참고하세요.
