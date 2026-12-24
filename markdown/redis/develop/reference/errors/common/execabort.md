<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/execabort/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# EXECABORT 오류

명령 중 하나에 오류가 있어 트랜잭션이 폐기되었습니다.

트랜잭션의 명령을 큐에 넣을 수 없으면 Redis는 [`EXEC`](https://redis.io/docs/latest/commands/exec/)에서 이 오류를 반환합니다. 그런 다음 Redis는 전체 트랜잭션을 폐기하므로 어떤 명령도 실행되지 않습니다.

```
EXECABORT Transaction discarded because of previous errors.
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `Command # <n> (<command>) of pipeline caused error: <error>`<br>redis-py는 `EXECABORT`가 아니라 큐에 넣지 못한 명령의 오류를 발생시킵니다. |
| Jedis | `JedisDataException` | `EXECABORT Transaction discarded because of previous errors.`<br>큐에 넣지 못한 명령의 오류는 억제된 예외(suppressed exception)로 예외에 첨부됩니다. |
| node-redis | `SimpleError` | `ERR unknown command '<command>'`<br>`exec()`는 `EXECABORT`가 아니라 큐에 넣지 못한 명령의 오류로 거부(reject)됩니다. |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `EXECABORT Transaction discarded because of previous errors.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.IsExecAbortError(err)` | `EXECABORT Transaction discarded because of previous errors.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('EXECABORT')` | `EXECABORT Transaction discarded because of previous errors.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `EXECABORT Transaction discarded because of previous errors.` |
| Predis | `Predis\Transaction\AbortedMultiExecException` | `ERR unknown command '<command>'`<br>`transaction()`은 `EXECABORT`가 아니라 큐에 넣지 못한 명령의 오류를 던집니다. |
| redis-rb | `Redis::CommandError` | `ERR unknown command '<command>' (redis://<host>:<port>)`<br>`multi`는 `EXECABORT`가 아니라 큐에 넣지 못한 명령의 오류를 발생시킵니다. |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ExecAbort)` | `Transaction aborted: [(Index <n>, error: <error>)]` |

## 예제

[`MULTI`](https://redis.io/docs/latest/commands/multi/)와 `EXEC` 사이에서 Redis는 나중에 실행할 각 명령을 큐에 넣습니다. 알 수 없는 명령 이름처럼 오류가 있는 명령은 큐에 들어가지 않고 거부됩니다. 그러면 `EXEC`는 트랜잭션 실행을 거부합니다.

```
> MULTI
OK
> FOO
(error) ERR unknown command 'FOO'
> SET a 1
QUEUED
> EXEC
(error) EXECABORT Transaction discarded because of previous errors.
```

## 해결 방법

트랜잭션의 각 명령에 대한 응답을 확인하세요. 실패한 명령은 `QUEUED` 대신 오류를 받았으며, 그 오류가 무엇을 고쳐야 하는지 알려 줍니다. 일반적인 오류로는 [`ERR unknown command`](err-unknown-command.md)와 [`ERR wrong number of arguments`](err-wrong-number-of-arguments.md)가 있습니다.

Redis가 `EXEC` 명령 자체를 거부하면 메시지의 콜론 뒤에 이유가 표시됩니다. 예를 들어 사용자에게 `EXEC` 실행이 허용되지 않으면 다음과 같습니다.

```
EXECABORT Transaction discarded because of: NOPERM User <username> has no permissions to run the 'exec' command
```

`EXEC`가 명령을 실행하는 동안 발생하는 오류는 트랜잭션을 폐기하지 않습니다. 예를 들어 [`WRONGTYPE`](wrongtype.md) 오류는 해당 명령만 실패하게 합니다. 다른 명령은 여전히 실행되며, `EXEC`는 응답 목록에 오류를 반환합니다. [트랜잭션 내 오류](../../../using-commands/transactions.md#errors-inside-a-transaction)를 참고하세요.
