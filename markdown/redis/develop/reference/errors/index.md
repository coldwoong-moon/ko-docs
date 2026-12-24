<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 오류 메시지

일반적인 Redis 오류 메시지의 의미와 해결 방법

명령이 실패하면 Redis는 결과 대신 오류 메시지로 응답합니다. 이 섹션에서는 [가장 일반적인 오류](common/index.md)를 설명하고, Redis 8.10이 반환할 수 있는 [모든 오류 메시지](all/index.md)를 나열합니다.

오류를 찾으려면 상자에 붙여 넣으세요. 클라이언트 라이브러리가 추가하는 예외 이름을 포함하여 터미널이나 로그의 전체 줄을 붙여 넣을 수 있습니다. 상자는 일반적인 오류와 모든 오류 메시지 목록을 모두 검색합니다.

[대화형 데모](https://redis.io/docs/latest/develop/reference/errors/)

## Redis가 오류를 보고하는 방법

Redis 서버의 오류 메시지는 오류 접두사(error prefix)라고 하는 대문자 단어로 시작합니다. 접두사 뒤에 설명이 이어집니다.

```
WRONGTYPE Operation against a key holding the wrong kind of value
```

접두사는 오류의 종류를 알려 주므로, 코드에서 설명을 읽지 않고도 확인할 수 있습니다. `ERR`는 범용 접두사입니다. 오류가 `ERR`로 시작하면 설명에서 무엇이 잘못되었는지 알려 줍니다.

Redis Search, JSON, 그리고 Redis와 함께 제공되는 다른 기능의 오류는 항상 이 규칙을 따르지는 않습니다. 대부분의 Redis Search 오류는 `SEARCH_INDEX_NOT_FOUND`와 같은 코드로 시작합니다. 일부 JSON, 확률적 데이터 타입, 시계열 오류에는 `Bad capacity`처럼 접두사가 전혀 없습니다. 이 경우 클라이언트 라이브러리는 메시지의 첫 번째 단어를 접두사로 취급합니다.

오류가 표시되는 방식은 도구에 따라 다릅니다.

- `redis-cli`는 메시지 앞에 `(error)`를 표시합니다.
- 클라이언트 라이브러리는 메시지가 포함된 예외를 발생시키거나 오류 값을 반환합니다. 일부 라이브러리는 일반적인 접두사를 자체 예외 클래스로 바꾸고 메시지에서 접두사를 제거합니다. 예를 들어 redis-py는 "`READONLY You can't write against a read only replica.`"를 "`ReadOnlyError: You can't write against a read only replica.`"로 보고합니다.

앱에서 오류를 처리하는 방법을 알아보려면 [오류 처리](../../clients/error-handling.md)를 참고하세요. 오류가 네트워크로 전송되는 방식을 알아보려면 Redis 직렬화 프로토콜(RESP) 명세의 [단순 오류](../protocol-spec.md#simple-errors)를 참고하세요.

## 일반적인 오류

[일반적인 오류](common/index.md)에서는 [`WRONGTYPE`](common/wrongtype.md), [`MOVED`](common/moved.md), [`NOAUTH`](common/noauth.md)처럼 가장 접하기 쉬운 오류를 설명합니다. 각 페이지에서는 오류의 의미, 예제, 해결 방법을 보여 줍니다.

## 모든 오류 메시지

[모든 오류 메시지 목록](all/index.md)은 Redis 8.10이 반환할 수 있는 모든 오류와 이를 반환하는 명령을 보여 줍니다. Redis의 각 부분마다 페이지가 있습니다.

- [Redis 서버](https://redis.io/docs/latest/develop/reference/errors/all/redis/)
- [벡터 세트](https://redis.io/docs/latest/develop/reference/errors/all/vector-sets/)
- [Redis Search](https://redis.io/docs/latest/develop/reference/errors/all/search/)
- [JSON](https://redis.io/docs/latest/develop/reference/errors/all/json/)
- [확률적 데이터 타입](https://redis.io/docs/latest/develop/reference/errors/all/probabilistic/)
- [시계열](https://redis.io/docs/latest/develop/reference/errors/all/time-series/)

## 자체 예외 클래스가 없는 오류

대부분의 클라이언트 라이브러리는 몇 가지 접두사에 대해서만 자체 예외 클래스를 가지고 있습니다. 다른 모든 오류는 하나의 일반적인 서버 오류 클래스로 발생시키며, 메시지의 접두사로 오류를 구별합니다. 다음 표는 각 클라이언트 라이브러리의 해당 클래스를 보여 줍니다. 특정 오류의 클래스는 해당 [일반적인 오류](common/index.md) 페이지를 참고하세요.

| 클라이언트 라이브러리 | 예외 또는 오류 타입 |
|---|---|
| redis-py | `ResponseError` |
| Jedis | `JedisDataException` |
| node-redis | `SimpleError` |
| Lettuce | `RedisCommandExecutionException`<br>비동기 API는 예외를 `ExecutionException`(`get()`) 또는 `CompletionException`(`join()`)으로 감쌉니다. |
| go-redis | `redis.Error` |
| ioredis | `ReplyError` |
| StackExchange.Redis | `RedisServerException`<br>NRedisStack은 StackExchange.Redis를 사용하므로 같은 예외를 발생시킵니다. 동기 API와 비동기 API는 같은 예외를 발생시킵니다. |
| Predis | `Predis\Response\ServerException` |
| redis-rb | `Redis::CommandError` |
| redis-rs | `ErrorKind::Extension`<br>동기 API와 비동기 API는 같은 오류를 발생시킵니다. |
