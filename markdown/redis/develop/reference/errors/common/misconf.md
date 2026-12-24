<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/misconf/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MISCONF 오류

Redis가 데이터를 디스크에 저장할 수 없어 쓰기 수락을 중단했습니다.

Redis는 데이터를 디스크에 저장할 수 없을 때 이 오류를 반환합니다. 문제를 알아차릴 수 있도록, Redis는 저장이 다시 동작할 때까지 데이터를 변경하는 명령을 거부합니다. 데이터를 읽는 명령은 여전히 동작합니다. 메시지는 Redis가 데이터를 저장하는 방식에 따라 다릅니다.

- **스냅샷.** 스냅샷을 저장하려는 마지막 시도가 실패했습니다. RDB(Redis Database) 파일이라고도 하는 스냅샷은 특정 시점의 모든 데이터 사본입니다.

    ```
    MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.
    ```

- **추가 전용 파일.** Redis가 데이터의 모든 변경 사항을 기록하는 추가 전용 파일(AOF)에 쓸 수 없었습니다. 메시지는 운영 체제가 제공한 이유로 끝납니다.

    ```
    MISCONF Errors writing to the AOF file: No space left on device
    ```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| Jedis | `JedisDataException` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| node-redis | `SimpleError`<br>테스트 방법: `err.message.startsWith('MISCONF')` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| go-redis | `redis.Error`<br>테스트 방법: `redis.HasErrorPrefix(err, "MISCONF")` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| ioredis | `ReplyError`<br>테스트 방법: `err.message.startsWith('MISCONF')` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| Predis | `Predis\Response\ServerException`<br>테스트 방법: `$e->getErrorType() === 'MISCONF'` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |
| redis-rb | `Redis::CommandError` | `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error. (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Extension`<br>테스트 방법: `err.code() == Some("MISCONF")` | `"MISCONF": Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands that may modify the data set are disabled, because this instance is configured to report errors during writes if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about the RDB error.` |

## 해결 방법

1. 저장이 실패한 이유를 알아내세요. Redis 로그에 이유가 표시됩니다. 예를 들면 다음과 같습니다.

    ```
    Failed opening the temp RDB file temp-56018.rdb (in server root dir /var/lib/redis) for saving: Permission denied
    ```

    문제를 확인하려면 [`INFO persistence`](https://redis.io/docs/latest/commands/info/)를 실행하세요. `rdb_last_bgsave_status:err`는 마지막 스냅샷이 실패했다는 의미이고, `aof_last_write_status:err`는 AOF에 대한 마지막 쓰기가 실패했다는 의미입니다.

1. 원인을 해결하세요. 가장 일반적인 원인은 다음과 같습니다.

    - **디스크가 가득 찼습니다.** Redis 데이터 디렉터리가 있는 디스크의 공간을 확보하세요. 디렉터리를 찾으려면 `CONFIG GET dir`을 실행하세요.
    - **Redis가 데이터 디렉터리에 쓸 수 없습니다.** Redis를 실행하는 사용자가 해당 디렉터리에 파일을 만들 수 있는지 확인하세요.
    - **Redis가 스냅샷을 시작할 수 없었습니다.** Redis는 `fork()`로 만든 백그라운드 프로세스에서 스냅샷을 저장합니다. Linux에서는 시스템의 메모리가 부족하면 실패할 수 있습니다. [관리 가이드](../../../../operate/oss_and_stack/management/admin.md)에서는 `vm.overcommit_memory = 1`을 설정할 것을 권장합니다.

1. Redis가 다시 저장하게 하세요.

    - 스냅샷의 경우 [`BGSAVE`](https://redis.io/docs/latest/commands/bgsave/)를 실행하세요. 스냅샷이 성공하면 Redis는 다시 쓰기를 수락합니다.
    - AOF의 경우 아무것도 할 필요가 없습니다. Redis는 매초 파일에 다시 쓰려고 시도하며, 쓰기가 성공하는 즉시 다시 쓰기를 수락합니다.

오래되었을 수 있는 스냅샷을 허용할 수 있다면, `CONFIG SET stop-writes-on-bgsave-error no`를 사용하여 스냅샷이 실패한 후에도 쓰기를 계속 수락하도록 Redis에 지시할 수 있습니다. 그러면 스냅샷에 대해 이 오류가 발생하지 않지만, 저장이 동작을 멈춰도 알아차리지 못합니다. 이 설정은 AOF에는 적용되지 않습니다. [영속성](../../../../operate/oss_and_stack/management/persistence.md)을 참고하세요.
