<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/busy/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# BUSY 오류

Lua 스크립트나 함수가 너무 오래 실행되었으며, 끝날 때까지 Redis가 차단됩니다.

Redis는 Lua 스크립트나 함수가 `busy-reply-threshold` 설정(기본값 5초)보다 오래 실행되면 이 오류를 반환합니다. 스크립트가 실행되는 동안 Redis는 다른 명령을 실행하지 않습니다. 따라서 Redis는 다른 클라이언트를 기다리게 하는 대신, `PING`을 포함한 거의 모든 명령에 이 오류로 응답합니다.

```
BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
```

함수의 경우 메시지에는 `SCRIPT KILL` 대신 `FUNCTION KILL`이 표시됩니다. 오래 실행되는 모듈 명령은 `BUSY Redis is busy running a module command.`라는 비슷한 오류를 일으킵니다.

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| Jedis | `JedisBusyException` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('BUSY')` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisBusyException` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "BUSY")` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('BUSY')` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisConnectionException` | `It was not possible to connect to the redis server(s). Error connecting right now. To allow this multiplexer to continue retrying until it's able to connect, use abortConnect=false in your connection string or AbortOnConnectFail=false; in your code.`<br>StackExchange.Redis는 연결할 때 명령을 보내는데, 스크립트가 실행되는 동안 서버가 이를 거부했으므로 새로운 연결이 실패합니다. |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'BUSY'` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |
| redis-rb | `Redis::CommandError` | `BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("BUSY")` | `"BUSY": Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.` |

## 예제

다른 클라이언트가 끝나지 않는 스크립트를 실행하는 동안에는 다음과 같습니다.

```
> GET mykey
(error) BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
> SCRIPT KILL
OK
```

## 해결 방법

1. [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/)로 스크립트를 중지하거나, [`FUNCTION KILL`](https://redis.io/docs/latest/commands/function-kill/)로 함수를 중지하세요. 그러면 스크립트를 실행한 클라이언트는 `ERR Script killed by user with SCRIPT KILL`로 시작하는 오류를 받습니다.
1. 스크립트가 이미 데이터를 변경했다면 변경이 절반만 완료된 상태로 남게 되므로 Redis가 스크립트를 중지할 수 없습니다. 이 경우 `SCRIPT KILL`은 다음과 같이 실패합니다.

    ```
    UNKILLABLE Sorry the script already executed write commands against the dataset. You can either wait the script termination or kill the server in a hard way using the SHUTDOWN NOSAVE command.
    ```

    스크립트가 끝날 때까지 기다리거나, [`SHUTDOWN NOSAVE`](https://redis.io/docs/latest/commands/shutdown/)로 서버를 중지할 수 있습니다. `SHUTDOWN NOSAVE`를 사용하면 디스크에 저장되지 않은 모든 변경 사항이 손실됩니다.

1. 스크립트가 이렇게 오래 실행될 수 없도록 변경하세요. 일반적인 원인은 끝나지 않는 루프와, 한 번의 호출에서 너무 많은 키나 요소를 처리하는 스크립트입니다. 큰 작업은 여러 개의 작은 호출로 나누세요.

[최대 실행 시간](../../../programmability/index.md#maximum-execution-time)을 참고하세요.
