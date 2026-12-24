<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/err-unknown-command/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# ERR unknown command

서버가 명령 이름을 인식하지 못합니다.

Redis는 보낸 명령을 인식하지 못할 때 이 오류를 반환합니다. 메시지에는 명령 이름과 처음 몇 개의 인수가 반복되므로 서버가 받은 내용을 정확히 볼 수 있습니다. 인수가 없는 명령의 경우 `ERR unknown command 'FOO'`처럼 명령 이름 다음에 메시지가 끝납니다.

```
ERR unknown command 'FOO', with args beginning with: 'bar'
```

## 클라이언트 라이브러리에서

| 클라이언트 라이브러리 | 예외 또는 오류 타입 | 메시지 |
|---|---|---|
| redis-py | `ResponseError` | `unknown command '<command>', with args beginning with: <args>` |
| Jedis | `JedisDataException` | `ERR unknown command '<command>', with args beginning with: <args>` |
| node-redis | `SimpleError` | `ERR unknown command '<command>', with args beginning with: <args>` |
| Lettuce<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. | `RedisCommandExecutionException` | `ERR unknown command '<command>', with args beginning with: <args>` |
| go-redis | `redis.Error` | `ERR unknown command '<command>', with args beginning with: <args>` |
| ioredis | `ReplyError` | `ERR unknown command '<command>', with args beginning with: <args>` |
| StackExchange.Redis<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. | `RedisServerException` | `ERR unknown command '<command>', with args beginning with: <args>` |
| Predis | `Predis\Response\ServerException` | `ERR unknown command '<command>', with args beginning with: <args>` |
| redis-rb | `Redis::CommandError` | `ERR unknown command '<command>', with args beginning with: <args> (redis://<host>:<port>)` |
| redis-rs<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. | `ErrorKind::Server(ServerErrorKind::ResponseError)` | `ResponseError: unknown command '<command>', with args beginning with: <args>` |

## 예제

```
> FOO bar
(error) ERR unknown command 'FOO', with args beginning with: 'bar'
```

`CONFIG`처럼 하위 명령이 있는 명령은 알지 못하는 하위 명령에 대해 비슷한 오류를 반환합니다.

```
> CONFIG FOO
(error) ERR unknown subcommand 'FOO'. Try CONFIG HELP.
```

## 해결 방법

- **명령 이름의 철자가 틀렸습니다.** [`GET`](https://redis.io/docs/latest/commands/get/) 같은 해당 명령의 페이지에서 이름을 확인하세요.
- **명령이 서버보다 최신입니다.** 각 명령 페이지에는 명령이 추가된 버전이 **Available since** 아래에 표시됩니다. 서버의 버전을 확인하려면 [`INFO server`](https://redis.io/docs/latest/commands/info/)를 실행하고 `redis_version` 필드를 확인하세요. 명령이 필요하면 서버를 업그레이드하세요.
- **명령에 서버가 포함하지 않는 기능이 필요합니다.** 예를 들어 `JSON.SET`과 `FT.SEARCH`는 서버에 JSON과 Redis Search가 포함되어 있을 때만 동작합니다. 일부 Redis 빌드와 패키지에는 포함되어 있지 않습니다. 서버가 로드한 모듈을 확인하려면 [`MODULE LIST`](https://redis.io/docs/latest/commands/module-list/)를 실행하세요.
- **서버의 구성이 명령의 이름을 바꾸거나 명령을 비활성화했습니다.** `rename-command` 설정은 명령에 다른 이름을 지정하거나 명령을 제거할 수 있습니다. [특정 명령 허용하지 않기](../../../../operate/oss_and_stack/management/security/index.md#disallowing-specific-commands)를 참고하세요.

트랜잭션에서 알 수 없는 명령은 [`EXEC`](https://redis.io/docs/latest/commands/exec/)도 [`EXECABORT`](execabort.md)로 실패하게 합니다.
