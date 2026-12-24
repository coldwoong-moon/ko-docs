<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/nogroup/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# NOGROUP 오류

스트림 명령이 존재하지 않는 소비자 그룹이나 스트림을 지정했습니다.

스트림 명령이 존재하지 않는 소비자 그룹을 사용하면 Redis는 이 오류를 반환합니다. 스트림 키와 그룹 중 어느 것이든 없을 수 있으므로 메시지에는 둘 다 표시됩니다. [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/), [`XPENDING`](https://redis.io/docs/latest/commands/xpending/), [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/), [`XGROUP CREATECONSUMER`](https://redis.io/docs/latest/commands/xgroup-createconsumer/) 같은 명령이 이 오류를 반환할 수 있습니다.

```
NOGROUP No such key 'mystream' or consumer group 'mygroup' in XREADGROUP with GROUP option
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| Jedis | `JedisDataException` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('NOGROUP')` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "NOGROUP")` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('NOGROUP')` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'NOGROUP'` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |
| redis-rb | `Redis::CommandError` | `NOGROUP No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("NOGROUP")` | `"NOGROUP": No such key '<key>' or consumer group '<group>' in XREADGROUP with GROUP option` |

## 예제

```
> XREADGROUP GROUP mygroup consumer1 STREAMS mystream >
(error) NOGROUP No such key 'mystream' or consumer group 'mygroup' in XREADGROUP with GROUP option
```

## 해결 방법

- **그룹이 만들어지지 않았습니다.** 소비자가 그룹에서 읽기 전에 [`XGROUP CREATE`](https://redis.io/docs/latest/commands/xgroup-create/)로 그룹을 만드세요. 스트림이 아직 존재하지 않는다면 `MKSTREAM`을 추가하여 스트림도 만드세요.

    ```
    > XGROUP CREATE mystream mygroup $ MKSTREAM
    OK
    ```

    `MKSTREAM`이 없으면 존재하지 않는 스트림에 대한 그룹을 만들 수 없습니다.

    ```
    ERR The XGROUP subcommand requires the key to exist. Note that for CREATE you may want to use the MKSTREAM option to create an empty stream automatically.
    ```

- **스트림이 삭제되었습니다.** 소비자 그룹은 스트림의 일부입니다. 따라서 스트림 키가 삭제되거나 만료되면 그룹도 삭제됩니다. 그룹을 다시 만드세요.
- **키 또는 그룹 이름이 다릅니다.** 이름은 대소문자를 구분합니다. 스트림의 그룹을 나열하려면 [`XINFO GROUPS`](https://redis.io/docs/latest/commands/xinfo-groups/)를 실행하세요.

여러 소비자가 시작할 때 그룹을 만든다면 [`BUSYGROUP`](busygroup.md)을 참고하세요. 소비자 그룹에 대한 자세한 내용은 [소비자 그룹](../../../data-types/streams/index.md#consumer-groups)을 참고하세요.
