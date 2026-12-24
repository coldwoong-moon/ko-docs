<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/noscript/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# NOSCRIPT 오류

EVALSHA가 서버의 스크립트 캐시에 없는 스크립트를 요청했습니다.

[`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)로 Lua 스크립트를 실행했지만 서버의 스크립트 캐시에 스크립트가 없으면 Redis는 이 오류를 반환합니다. `EVALSHA`는 스크립트의 소스에서 계산한 짧은 코드인 SHA1(Secure Hash Algorithm 1) 다이제스트로 스크립트를 실행합니다. 서버는 이미 로드한 스크립트의 다이제스트만 알고 있습니다.

```
NOSCRIPT No matching script. Please use EVAL.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `NoScriptError` | `No matching script. Please use EVAL.` |
| Jedis | `JedisNoScriptException` | `NOSCRIPT No matching script. Please use EVAL.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('NOSCRIPT')` | `NOSCRIPT No matching script. Please use EVAL.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisNoScriptException` | `NOSCRIPT No matching script. Please use EVAL.` |
| go-redis | `redis.Error`<br>테스트 방법: `errors.Is(err, redis.ErrNoScript)` | `NOSCRIPT No matching script. Please use EVAL.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('NOSCRIPT')` | `NOSCRIPT No matching script. Please use EVAL.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `NOSCRIPT No matching script. Please use EVAL.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'NOSCRIPT'` | `NOSCRIPT No matching script. Please use EVAL.` |
| redis-rb | `Redis::NoScriptError` | `NOSCRIPT No matching script. Please use EVAL. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::NoScript)` | `NoScript: No matching script. Please use EVAL.` |

## 예제

```
> EVALSHA ffffffffffffffffffffffffffffffffffffffff 0
(error) NOSCRIPT No matching script. Please use EVAL.
```

## 해결 방법

스크립트 캐시는 데이터와 함께 저장되지 않습니다. 서버가 재시작될 때, 복제본이 프라이머리가 될 때, 누군가 [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/)를 실행할 때 비워집니다. 따라서 코드는 언제든지 이 오류가 발생할 것을 예상해야 합니다.

- **코드에서 오류를 처리하세요.** `NOSCRIPT`를 받으면 [`SCRIPT LOAD`](https://redis.io/docs/latest/commands/script-load/)로 스크립트를 로드하거나 [`EVAL`](https://redis.io/docs/latest/commands/eval/)로 한 번 실행하세요. 그런 다음 `EVALSHA`를 다시 호출하세요. 대부분의 클라이언트 라이브러리는 이 작업을 대신해 줄 수 있습니다. 예를 들어 redis-py의 `register_script()`가 반환하는 스크립트 객체는 이 오류를 받으면 스크립트를 다시 로드합니다.
- **대신 함수를 사용하세요.** [함수](../../../programmability/functions-intro.md)는 데이터와 함께 저장되고 복제되므로 재시작이나 장애 조치 후에도 그대로 있습니다.

[스크립트 캐시](../../../programmability/eval-intro.md#script-cache)를 참고하세요.
