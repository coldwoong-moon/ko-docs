<!-- 원문: https://redis.io/docs/latest/develop/reference/modules/modules-api-ref/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 모듈 API 레퍼런스

Redis 모듈 API 레퍼런스

!!! note "Note"

    이 페이지는 Redis 소스 코드에서 자동으로 생성됩니다. 문제를 보고하려면 [redis/redis 저장소에 이슈를 등록](https://github.com/redis/redis/issues/new?title=Feedback%20on%20Modules%20API%20reference)하세요.

## 섹션

- [힙 할당 원시 함수](#modules-api-reference)
- [명령 API](#modules-api-reference)
- [모듈 정보와 시간 측정](#modules-api-reference)
- [모듈의 자동 메모리 관리](#modules-api-reference)
- [문자열 객체 API](#modules-api-reference)
- [응답 API](#modules-api-reference)
- [명령 복제 API](#modules-api-reference)
- [DB 및 키 API – 일반 API](#modules-api-reference)
- [String 타입용 키 API](#modules-api-reference)
- [List 타입용 키 API](#modules-api-reference)
- [Sorted Set 타입용 키 API](#modules-api-reference)
- [Sorted Set 이터레이터용 키 API](#modules-api-reference)
- [Hash 타입용 키 API](#modules-api-reference)
- [Stream 타입용 키 API](#modules-api-reference)
- [모듈에서 Redis 명령 호출하기](#modules-api-reference)
- [모듈 데이터 타입](#modules-api-reference)
- [RDB 로드 및 저장 함수](#modules-api-reference)
- [키 다이제스트 API(모듈 타입용 DEBUG DIGEST 인터페이스)](#modules-api-reference)
- [모듈 데이터 타입용 AOF API](#modules-api-reference)
- [IO 컨텍스트 처리](#modules-api-reference)
- [로깅](#modules-api-reference)
- [모듈에서 클라이언트 차단하기](#modules-api-reference)
- [스레드 안전 컨텍스트](#modules-api-reference)
- [모듈 키스페이스 알림 API](#modules-api-reference)
- [모듈 클러스터 API](#modules-api-reference)
- [모듈 타이머 API](#modules-api-reference)
- [모듈 EventLoop API](#modules-api-reference)
- [모듈 ACL API](#modules-api-reference)
- [모듈 딕셔너리 API](#modules-api-reference)
- [모듈 Info 필드](#modules-api-reference)
- [모듈 유틸리티 API](#modules-api-reference)
- [모듈 API 내보내기/가져오기](#modules-api-reference)
- [모듈 명령 필터 API](#modules-api-reference)
- [키스페이스와 해시 스캔](#modules-api-reference)
- [모듈 fork API](#modules-api-reference)
- [서버 훅 구현](#modules-api-reference)
- [모듈 구성 API](#modules-api-reference)
- [RDB 로드/저장 API](#modules-api-reference)
- [구성 접근 API](#modules-api-reference)
- [키 제거(eviction) API](#modules-api-reference)
- [기타 API](#modules-api-reference)
- [조각 모음(defrag) API](#modules-api-reference)
- [함수 색인](#modules-api-reference)

<span id="section-heap-allocation-raw-functions"></span>

## 힙 할당 원시 함수

이 함수들로 할당한 메모리는 Redis 키 제거(eviction) 알고리즘에 반영되며 Redis 메모리 사용량 정보에 보고됩니다.

<span id="RedisModule_Alloc"></span>

### `RedisModule_Alloc`

```
void *RedisModule_Alloc(size_t bytes);
```

**사용 가능 버전:** 4.0.0

`malloc()`처럼 사용합니다. 이 함수로 할당한 메모리는 Redis INFO memory에 보고되고, maxmemory 설정에 따른 키 제거에 사용되며, 전반적으로 Redis가 할당한 메모리로 간주됩니다. `malloc()`은 사용하지 않는 것이 좋습니다. 이 함수는 충분한 메모리를 할당할 수 없으면 패닉을 일으킵니다.

<span id="RedisModule_TryAlloc"></span>

### `RedisModule_TryAlloc`

```
void *RedisModule_TryAlloc(size_t bytes);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_Alloc`](#redismodule_alloc)과 비슷하지만, 할당에 실패하면 패닉을 일으키는 대신 NULL을 반환합니다.

<span id="RedisModule_Calloc"></span>

### `RedisModule_Calloc`

```
void *RedisModule_Calloc(size_t nmemb, size_t size);
```

**사용 가능 버전:** 4.0.0

`calloc()`처럼 사용합니다. 이 함수로 할당한 메모리는 Redis INFO memory에 보고되고, maxmemory 설정에 따른 키 제거에 사용되며, 전반적으로 Redis가 할당한 메모리로 간주됩니다. `calloc()`을 직접 사용하지 않는 것이 좋습니다.

<span id="RedisModule_TryCalloc"></span>

### `RedisModule_TryCalloc`

```
void *RedisModule_TryCalloc(size_t nmemb, size_t size);
```

**사용 가능 버전:** 7.4.0

[`RedisModule_Calloc`](#redismodule_calloc)과 비슷하지만, 할당에 실패하면 패닉을 일으키는 대신 NULL을 반환합니다.

<span id="RedisModule_Realloc"></span>

### `RedisModule_Realloc`

```
void* RedisModule_Realloc(void *ptr, size_t bytes);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_Alloc()`](#redismodule_alloc)으로 얻은 메모리에 `realloc()`처럼 사용합니다.

<span id="RedisModule_TryRealloc"></span>

### `RedisModule_TryRealloc`

```
void *RedisModule_TryRealloc(void *ptr, size_t bytes);
```

**사용 가능 버전:** 7.4.0

[`RedisModule_Realloc`](#redismodule_realloc)과 비슷하지만, 할당에 실패하면 패닉을 일으키는 대신 NULL을 반환합니다.

<span id="RedisModule_Free"></span>

### `RedisModule_Free`

```
void RedisModule_Free(void *ptr);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_Alloc()`](#redismodule_alloc)과 [`RedisModule_Realloc()`](#redismodule_realloc)으로 얻은 메모리에 `free()`처럼 사용합니다. 단, 모듈 안에서 `malloc()`으로 할당한 메모리를 [`RedisModule_Free()`](#redismodule_free)로 해제하려고 해서는 안 됩니다.

<span id="RedisModule_Strdup"></span>

### `RedisModule_Strdup`

```
char *RedisModule_Strdup(const char *str);
```

**사용 가능 버전:** 4.0.0

`strdup()`과 같지만 [`RedisModule_Alloc()`](#redismodule_alloc)으로 할당한 메모리를 반환합니다.

<span id="RedisModule_PoolAlloc"></span>

### `RedisModule_PoolAlloc`

```
void *RedisModule_PoolAlloc(RedisModuleCtx *ctx, size_t bytes);
```

**사용 가능 버전:** 4.0.0

모듈 콜백 함수가 반환될 때 자동으로 해제되는 힙 할당 메모리를 반환합니다. 수명이 짧고 어차피 콜백이 반환될 때 해제해야 하는 작은 할당에 주로 적합합니다. 반환되는 메모리는 워드 크기 이상의 바이트를 요청하면 아키텍처 워드 크기에 맞춰 정렬되고, 그렇지 않으면 다음 2의 거듭제곱에 맞춰 정렬됩니다. 예를 들어 3바이트 요청은 4바이트로, 2바이트 요청은 2바이트로 정렬됩니다.

realloc 방식의 함수는 없습니다. 그런 기능이 필요한 경우에는 풀 할당자를 사용하는 것이 좋은 생각이 아니기 때문입니다.

`bytes`가 0이면 이 함수는 NULL을 반환합니다.

<span id="section-commands-api"></span>

## 명령 API

이 함수들은 사용자 정의 Redis 명령을 구현하는 데 사용합니다.

예제는 [https://redis.io/docs/latest/develop/reference/modules/](https://redis.io/docs/latest/develop/reference/modules/)를 참고하세요.

<span id="RedisModule_IsKeysPositionRequest"></span>

### `RedisModule_IsKeysPositionRequest`

```
int RedisModule_IsKeysPositionRequest(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

"getkeys-api" 플래그로 선언된 모듈 명령이 실행을 위해서가 아니라 키 위치를 얻기 위한 특수한 방식으로 호출된 경우 0이 아닌 값을 반환합니다. 그렇지 않으면 0을 반환합니다.

<span id="RedisModule_KeyAtPosWithFlags"></span>

### `RedisModule_KeyAtPosWithFlags`

```
void RedisModule_KeyAtPosWithFlags(RedisModuleCtx *ctx, int pos, int flags);
```

**사용 가능 버전:** 7.0.0

등록할 때 "getkeys-api"로 표시되어 키 위치를 얻기 위해 모듈 명령이 호출되면, 명령 구현은 [`RedisModule_IsKeysPositionRequest()`](#redismodule_iskeyspositionrequest) API로 이 특수 호출인지 확인하고 이 함수를 사용하여 키를 보고합니다.

지원되는 플래그는 [`RedisModule_SetCommandInfo`](#redismodule_setcommandinfo)에서 사용하는 플래그입니다. `REDISMODULE_CMD_KEY_`*를 참고하세요.

다음은 사용 방법의 예입니다.

```
if (RedisModule_IsKeysPositionRequest(ctx)) {
    RedisModule_KeyAtPosWithFlags(ctx, 2, REDISMODULE_CMD_KEY_RO | REDISMODULE_CMD_KEY_ACCESS);
    RedisModule_KeyAtPosWithFlags(ctx, 1, REDISMODULE_CMD_KEY_RW | REDISMODULE_CMD_KEY_UPDATE | REDISMODULE_CMD_KEY_ACCESS);
}
```

참고: 위 예제에서 키 가져오기 API는 key-spec으로 처리할 수도 있었습니다(권장). getkeys-api 구현은 모든 키를 포괄하는 key-spec을 선언할 수 없는 경우에만 필요합니다.

<span id="RedisModule_KeyAtPos"></span>

### `RedisModule_KeyAtPos`

```
void RedisModule_KeyAtPos(RedisModuleCtx *ctx, int pos);
```

**사용 가능 버전:** 4.0.0

이 API는 [`RedisModule_KeyAtPosWithFlags`](#redismodule_keyatposwithflags)가 추가되기 전부터 있었으며 현재는 사용 중단되었습니다. key-spec과 플래그가 도입되기 전의 이전 버전과 호환성을 유지하는 데 사용할 수 있습니다.

<span id="RedisModule_IsChannelsPositionRequest"></span>

### `RedisModule_IsChannelsPositionRequest`

```
int RedisModule_IsChannelsPositionRequest(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 7.0.0

"getchannels-api" 플래그로 선언된 모듈 명령이 실행을 위해서가 아니라 채널 위치를 얻기 위한 특수한 방식으로 호출된 경우 0이 아닌 값을 반환합니다. 그렇지 않으면 0을 반환합니다.

<span id="RedisModule_ChannelAtPosWithFlags"></span>

### `RedisModule_ChannelAtPosWithFlags`

```
void RedisModule_ChannelAtPosWithFlags(RedisModuleCtx *ctx,
                                       int pos,
                                       int flags);
```

**사용 가능 버전:** 7.0.0

등록할 때 "getchannels-api"로 표시되어 채널 위치를 얻기 위해 모듈 명령이 호출되면, 명령 구현은 [`RedisModule_IsChannelsPositionRequest()`](#redismodule_ischannelspositionrequest) API로 이 특수 호출인지 확인하고 이 함수를 사용하여 채널을 보고합니다.

지원되는 플래그는 다음과 같습니다.

- `REDISMODULE_CMD_CHANNEL_SUBSCRIBE`: 이 명령은 채널을 구독합니다.
- `REDISMODULE_CMD_CHANNEL_UNSUBSCRIBE`: 이 명령은 이 채널의 구독을 취소합니다.
- `REDISMODULE_CMD_CHANNEL_PUBLISH`: 이 명령은 이 채널에 발행합니다.
- `REDISMODULE_CMD_CHANNEL_PATTERN`: 특정 채널에 작용하는 대신 패턴으로 지정된 모든 채널에 작용합니다. Redis에서 제공하는 PSUBSCRIBE 및 PUNSUBSCRIBE 명령이 사용하는 것과 같은 접근 방식입니다. PUBLISH 권한과 함께 사용하기 위한 것이 아닙니다.

다음은 사용 방법의 예입니다.

```
if (RedisModule_IsChannelsPositionRequest(ctx)) {
    RedisModule_ChannelAtPosWithFlags(ctx, 1, REDISMODULE_CMD_CHANNEL_SUBSCRIBE | REDISMODULE_CMD_CHANNEL_PATTERN);
    RedisModule_ChannelAtPosWithFlags(ctx, 1, REDISMODULE_CMD_CHANNEL_PUBLISH);
}
```

참고: 채널을 선언하는 용도 중 하나는 ACL 권한 평가입니다. 이 맥락에서 구독 취소는 항상 허용되므로 명령은 구독 및 발행 권한에 대해서만 검사됩니다. 명령이 실행되기 전에 ACL을 검사할 수 있으므로 [`RedisModule_ACLCheckChannelPermissions`](#redismodule_aclcheckchannelpermissions)를 사용하는 것보다 이 방법을 권장합니다.

<span id="RedisModule_CreateCommand"></span>

### `RedisModule_CreateCommand`

```
int RedisModule_CreateCommand(RedisModuleCtx *ctx,
                              const char *name,
                              RedisModuleCmdFunc cmdfunc,
                              const char *strflags,
                              int firstkey,
                              int lastkey,
                              int keystep);
```

**사용 가능 버전:** 4.0.0

Redis 서버에 새 명령을 등록합니다. 이 명령은 RedisModule 호출 규약에 따라 함수 포인터 'cmdfunc'를 호출하여 처리됩니다.

다음의 경우 이 함수는 `REDISMODULE_ERR`을 반환합니다.

- 모듈 명령 생성이 `RedisModule_OnLoad` 밖에서 호출된 경우.
- 지정한 명령이 이미 사용 중인 경우.
- 명령 이름에 허용되지 않는 문자가 포함된 경우.
- 유효하지 않은 플래그 집합이 전달된 경우.

그렇지 않으면 `REDISMODULE_OK`를 반환하고 새 명령을 등록합니다.

이 함수는 모듈을 초기화하는 동안 `RedisModule_OnLoad()` 함수 안에서 호출해야 합니다. 초기화 함수 밖에서 이 함수를 호출할 때의 동작은 정의되어 있지 않습니다.

명령 함수 타입은 다음과 같습니다.

```
 int MyCommand_RedisCommand(RedisModuleCtx *ctx, RedisModuleString **argv, int argc);
```

그리고 항상 `REDISMODULE_OK`를 반환해야 합니다.

플래그 집합 'strflags'는 명령의 동작을 지정하며, "write deny-oom"처럼 공백으로 구분된 단어로 이루어진 C 문자열로 전달해야 합니다. 플래그 집합은 다음과 같습니다.

- **"write"**:     명령이 데이터 세트를 수정할 수 있습니다(데이터 세트에서 읽을 수도 있습니다).
- **"readonly"**:  명령이 키에서 데이터를 반환하지만 쓰지는 않습니다.
- **"admin"**:     명령이 관리용 명령입니다(복제를 변경하거나 비슷한 작업을 수행할 수 있습니다).
- **"deny-oom"**:  명령이 추가 메모리를 사용할 수 있으므로 메모리 부족 상태에서는 거부해야 합니다.
- **"deny-script"**:   Lua 스크립트에서 이 명령을 허용하지 않습니다.
- **"allow-loading"**: 서버가 데이터를 로드하는 동안 이 명령을 허용합니다. 데이터 세트와 상호작용하지 않는 명령만 이 모드에서 실행하도록 허용해야 합니다. 확실하지 않으면 이 플래그를 사용하지 마세요.
- **"pubsub"**:    명령이 Pub/Sub 채널에 무언가를 발행합니다.
- **"random"**:    같은 입력 인수와 키 값으로 시작하더라도 명령의 출력이 다를 수 있습니다. Redis 7.0부터 이 플래그는 사용 중단되었습니다. 명령을 "random"으로 선언하려면 명령 팁을 사용할 수 있습니다. https://redis.io/docs/latest/develop/reference/command-tips/ 를 참고하세요.
- **"allow-stale"**: 오래된 데이터를 제공하지 않는 슬레이브에서 명령을 실행할 수 있습니다. 이것이 무슨 뜻인지 모른다면 사용하지 마세요.
- **"no-monitor"**: 명령을 monitor에 전파하지 않습니다. 명령의 인수에 민감한 데이터가 있으면 사용하세요.
- **"no-slowlog"**: 이 명령을 slowlog에 기록하지 않습니다. 명령의 인수에 민감한 데이터가 있으면 사용하세요.
- **"fast"**:      명령의 시간 복잡도가 O(log(N))보다 크지 않습니다. 여기서 N은 컬렉션의 크기 또는 명령의 일반적인 확장성 문제를 나타내는 다른 값입니다.
- **"getkeys-api"**: 명령이 키에 해당하는 인수를 반환하는 인터페이스를 구현합니다. 명령 구문 때문에 start/stop/step만으로 충분하지 않을 때 사용합니다.
- **"no-cluster"**: 명령을 Redis Cluster에 등록하지 않아야 합니다. 예를 들어 키의 위치를 보고할 수 없거나, 프로그래밍 방식으로 키 이름을 만들거나, 그 밖의 이유로 클러스터에서 동작하도록 설계되지 않았기 때문입니다.
- **"no-auth"**:    인증되지 않은 클라이언트가 이 명령을 실행할 수 있습니다. 보통 클라이언트를 인증하는 데 쓰이는 명령이 사용합니다.
- **"may-replicate"**: 쓰기 명령이 아니더라도 이 명령이 복제 트래픽을 생성할 수 있습니다.
- **"no-mandatory-keys"**: 이 명령이 받을 수 있는 모든 키가 선택 사항입니다.
- **"blocking"**: 명령이 클라이언트를 차단할 가능성이 있습니다.
- **"allow-busy"**: 서버가 스크립트나 느린 모듈 명령 때문에 차단된 동안에도 명령을 허용합니다. RedisModule_Yield를 참고하세요.
- **"getchannels-api"**: 명령이 채널에 해당하는 인수를 반환하는 인터페이스를 구현합니다.
- **"internal"**: 내부 명령으로, 사용자 연결에 노출해서는 안 되는 명령입니다. 예를 들어 모듈이 호출하는 모듈 명령이나, (앞선 검사에 의존하여) ACL 검증을 수행하지 않는 명령이 해당합니다.
- **"touches-arbitrary-keys"**: 이 명령은 임의의 키(즉 argv로 제공되지 않은 키)를 수정할 수 있습니다. 이 플래그는 복제된 명령을 MULTI/EXEC로 감싸지 않도록 하는 데 사용됩니다.

마지막 세 매개변수는 새 명령의 인수 중 어느 것이 Redis 키인지 지정합니다. 자세한 내용은 [https://redis.io/commands/command](https://redis.io/commands/command)를 참고하세요.

- `firstkey`: 키인 첫 번째 인수의 1부터 시작하는 인덱스입니다. 위치 0은 항상 명령 이름 자체입니다. 키가 없는 명령은 0입니다.
- `lastkey`:  키인 마지막 인수의 1부터 시작하는 인덱스입니다. 음수는 마지막 인수부터 거꾸로 세는 것을 뜻합니다(-1은 제공된 마지막 인수를 의미합니다). 키가 없는 명령은 0입니다.
- `keystep`:  첫 번째 키 인덱스와 마지막 키 인덱스 사이의 간격입니다. 키가 없는 명령은 0입니다.

이 정보는 ACL, Cluster, `COMMAND` 명령에서 사용됩니다.

참고: 위에서 설명한 방식은 용도가 제한적이며, 일정한 인덱스에 있는 키를 찾는 데만 사용할 수 있습니다. 단순하지 않은 키 인수의 경우 0,0,0을 전달하고, [`RedisModule_SetCommandInfo`](#redismodule_setcommandinfo)로 더 발전된 방식의 key spec을 설정하고 [`RedisModule_SetCommandACLCategories`](#redismodule_setcommandaclcategories)로 명령의 Redis ACL 카테고리를 설정할 수 있습니다.

<span id="RedisModule_GetCommand"></span>

### `RedisModule_GetCommand`

```
RedisModuleCommand *RedisModule_GetCommand(RedisModuleCtx *ctx,
                                           const char *name);
```

**사용 가능 버전:** 7.0.0

명령 이름으로 모듈 명령을 나타내는 불투명 구조체를 가져옵니다. 이 구조체는 일부 명령 관련 API에서 사용됩니다.

다음 오류가 발생하면 NULL을 반환합니다.

- 명령을 찾을 수 없음
- 명령이 모듈 명령이 아님
- 명령이 호출한 모듈에 속하지 않음

<span id="RedisModule_CreateSubcommand"></span>

### `RedisModule_CreateSubcommand`

```
int RedisModule_CreateSubcommand(RedisModuleCommand *parent,
                                 const char *name,
                                 RedisModuleCmdFunc cmdfunc,
                                 const char *strflags,
                                 int firstkey,
                                 int lastkey,
                                 int keystep);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_CreateCommand`](#redismodule_createcommand)와 매우 비슷하지만, 다른 컨테이너 명령과 연결된 하위 명령을 만드는 데 사용한다는 점이 다릅니다.

예: 모듈에 구성 명령 MODULE.CONFIG가 있다면 GET과 SET은 개별 하위 명령이어야 합니다. MODULE.CONFIG는 명령이지만 유효한 `funcptr`로 등록해서는 안 됩니다.

```
 if (RedisModule_CreateCommand(ctx,"module.config",NULL,"",0,0,0) == REDISMODULE_ERR)
     return REDISMODULE_ERR;

 RedisModuleCommand *parent = RedisModule_GetCommand(ctx,,"module.config");

 if (RedisModule_CreateSubcommand(parent,"set",cmd_config_set,"",0,0,0) == REDISMODULE_ERR)
    return REDISMODULE_ERR;

 if (RedisModule_CreateSubcommand(parent,"get",cmd_config_get,"",0,0,0) == REDISMODULE_ERR)
    return REDISMODULE_ERR;
```

성공하면 `REDISMODULE_OK`를 반환하고, 다음 오류가 발생하면 `REDISMODULE_ERR`을 반환합니다.

- `strflags`를 파싱하는 중 오류 발생
- 명령이 `no-cluster`로 표시되었지만 클러스터 모드가 활성화됨
- `parent`가 이미 하위 명령임(명령 중첩은 한 단계까지만 허용됩니다)
- `parent`가 구현(`RedisModuleCmdFunc`)이 있는 명령임(부모 명령은 순수하게 하위 명령의 컨테이너여야 합니다)
- `parent`에 이미 `name`이라는 하위 명령이 있음
- 하위 명령 생성이 `RedisModule_OnLoad` 밖에서 호출됨

<span id="RedisModule_AddACLCategory"></span>

### `RedisModule_AddACLCategory`

```
int RedisModule_AddACLCategory(RedisModuleCtx *ctx, const char *name);
```

**사용 가능 버전:** 7.4.0

[`RedisModule_AddACLCategory`](#redismodule_addaclcategory)는 새 ACL 명령 카테고리를 추가하는 데 사용할 수 있습니다. 카테고리 이름에는 영숫자, 밑줄, 대시만 사용할 수 있습니다. 카테고리는 `RedisModule_OnLoad` 함수가 실행되는 동안에만 추가할 수 있습니다. 한 번 추가한 카테고리는 제거할 수 없습니다. 모든 모듈은 [`RedisModule_SetCommandACLCategories`](#redismodule_setcommandaclcategories)를 사용하여 추가된 카테고리에 명령을 등록할 수 있습니다.

반환값:

- 새 ACL 카테고리를 성공적으로 추가하면 `REDISMODULE_OK`.
- 실패하면 `REDISMODULE_ERR`.

오류가 발생하면 errno는 다음과 같이 설정됩니다.

- 이름에 유효하지 않은 문자가 있으면 EINVAL.
- 카테고리 이름이 이미 있으면 EBUSY.
- 카테고리 수가 최대 한도인 64개에 도달했으면 ENOMEM.

<span id="RedisModule_SetCommandACLCategories"></span>

### `RedisModule_SetCommandACLCategories`

```
int RedisModule_SetCommandACLCategories(RedisModuleCommand *command,
                                        const char *aclflags);
```

**사용 가능 버전:** 7.2.0

[`RedisModule_SetCommandACLCategories`](#redismodule_setcommandaclcategories)는 모듈 명령과 하위 명령에 ACL 카테고리를 설정하는 데 사용할 수 있습니다. ACL 카테고리 집합은 공백으로 구분된 C 문자열 'aclflags'로 전달해야 합니다.

예를 들어 acl 플래그 'write slow'는 명령을 write 및 slow ACL 카테고리에 속하는 것으로 표시합니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 오류가 발생하면 `REDISMODULE_ERR`을 반환합니다.

이 함수는 `RedisModule_OnLoad` 함수가 실행되는 동안에만 호출할 수 있습니다. 이 함수 밖에서 호출하면 오류를 반환합니다.

<span id="RedisModule_SetCommandInfo"></span>

### `RedisModule_SetCommandInfo`

```
int RedisModule_SetCommandInfo(RedisModuleCommand *command,
                               const RedisModuleCommandInfo *info);
```

**사용 가능 버전:** 7.0.0

추가 명령 정보를 설정합니다.

`COMMAND`, `COMMAND INFO`, `COMMAND DOCS`의 출력과 Cluster, ACL에 영향을 주며, 호출이 모듈 코드에 도달하기 전에 인수 개수가 잘못된 명령을 걸러내는 데 사용됩니다.

이 함수는 [`RedisModule_CreateCommand`](#redismodule_createcommand)로 명령을 만들고 [`RedisModule_GetCommand`](#redismodule_getcommand)로 명령 포인터를 가져온 뒤에 호출할 수 있습니다. 이 정보는 명령마다 한 번만 설정할 수 있으며 다음과 같은 구조를 가집니다.

```
typedef struct RedisModuleCommandInfo {
    const RedisModuleCommandInfoVersion *version;
    const char *summary;
    const char *complexity;
    const char *since;
    RedisModuleCommandHistoryEntry *history;
    const char *tips;
    int arity;
    RedisModuleCommandKeySpec *key_specs;
    RedisModuleCommandArg *args;
} RedisModuleCommandInfo;
```

`version`을 제외한 모든 필드는 선택 사항입니다. 필드 설명은 다음과 같습니다.

- `version`: 이 필드는 여러 Redis 버전과의 호환성을 가능하게 합니다. 항상 이 필드를 `REDISMODULE_COMMAND_INFO_VERSION`으로 설정하세요.

- `summary`: 명령에 대한 짧은 설명입니다(선택 사항).

- `complexity`: 복잡도 설명입니다(선택 사항).

- `since`: 명령이 도입된 버전입니다(선택 사항). 참고: Redis 버전이 아니라 모듈의 버전을 지정해야 합니다.

- `history`: `RedisModuleCommandHistoryEntry`의 배열입니다(선택 사항). 이는 다음 필드를 가진 구조체입니다.

    ```
      const char *since;
      const char *changes;
    ```

    `since`는 버전 문자열이고 `changes`는 변경 사항을 설명하는 문자열입니다. 배열은 0으로 채워진 항목, 즉 두 문자열이 모두 NULL로 설정된 항목으로 끝납니다.

- `tips`: 이 명령에 관한 팁을 공백으로 구분한 문자열로, 클라이언트와 프록시를 위한 것입니다. [https://redis.io/docs/latest/develop/reference/command-tips/](https://redis.io/docs/latest/develop/reference/command-tips/)를 참고하세요.

- `arity`: 명령 이름 자체를 포함한 인수의 개수입니다. 양수는 정확한 인수 개수를, 음수는 최소 인수 개수를 지정하므로 >= N을 나타내려면 -N을 사용합니다. Redis는 호출을 모듈에 전달하기 전에 유효성을 검사하므로, 모듈 명령 구현 안의 인수 개수 검사를 이것으로 대체할 수 있습니다. 값이 0이거나 arity 필드를 생략하면, 명령에 하위 명령이 있는 경우 -2와 같고 그렇지 않으면 -1과 같습니다.

- `key_specs`: `RedisModuleCommandKeySpec`의 배열로, memset으로 0을 채운 요소로 끝납니다. 이는 이전 [`RedisModule_CreateCommand`](#redismodule_createcommand) 인수인 `firstkey`, `lastkey`, `keystep`보다 키 인수의 위치를 더 잘 설명하려는 방식이며, 이 세 가지로 키 위치를 충분히 설명할 수 없을 때 필요합니다. 키 위치를 가져오는 과정은 두 단계입니다. 첫 번째 키를 어느 인덱스에서 찾을지 정하는 *검색 시작(begin search)*(BS)과, BS의 출력을 기준으로 어떤 인수가 키인지 알아내는 방법을 설명하는 *키 찾기(find keys)*(FK)입니다. 또한 키별 플래그도 있습니다.

    key-spec을 사용하면 RedisModule_CreateCommand에 지정한 세 값(firstkey, lastkey, keystep)이 다시 계산됩니다. 하지만 RedisModule_SetCommandInfo를 사용할 수 없는 이전 Redis 버전을 더 잘 지원하려면 RedisModule_CreateCommand에 이 세 매개변수를 제공하는 것이 여전히 유용합니다.

    key-spec이 "getkeys-api"(RedisModule_CreateCommand, RedisModule_IsKeysPositionRequest, RedisModule_KeyAtPosWithFlags 참고)를 완전히 대체하지는 않으므로, key-spec을 제공하면서 getkeys-api도 구현하는 것이 좋을 수 있습니다.

    key-spec의 구조는 다음과 같습니다.

    ```
      typedef struct RedisModuleCommandKeySpec {
          const char *notes;
          uint64_t flags;
          RedisModuleKeySpecBeginSearchType begin_search_type;
          union {
              struct {
                  int pos;
              } index;
              struct {
                  const char *keyword;
                  int startfrom;
              } keyword;
          } bs;
          RedisModuleKeySpecFindKeysType find_keys_type;
          union {
              struct {
                  int lastkey;
                  int keystep;
                  int limit;
              } range;
              struct {
                  int keynumidx;
                  int firstkey;
                  int keystep;
              } keynum;
          } fk;
      } RedisModuleCommandKeySpec;
    ```

    RedisModuleCommandKeySpec의 필드 설명은 다음과 같습니다.

    - `notes`: 이 key spec에 대한 선택적 참고 사항이나 설명입니다.

    - `flags`: 아래에서 설명하는 key-spec 플래그의 비트 OR입니다.

    - `begin_search_type`: 첫 번째 키를 찾는 방법을 설명합니다. 첫 번째 키를 결정하는 방법은 두 가지입니다.

        - `REDISMODULE_KSPEC_BS_UNKNOWN`: 키 인수가 어디서 시작하는지 알 수 있는 방법이 없습니다.
        - `REDISMODULE_KSPEC_BS_INDEX`: 키 인수가 일정한 인덱스에서 시작합니다.
        - `REDISMODULE_KSPEC_BS_KEYWORD`: 키 인수가 특정 키워드 바로 뒤에서 시작합니다.

    - `bs`: `begin_search_type` 필드의 값에 따라 `index` 또는 `keyword` 분기가 사용되는 공용체(union)입니다.

        - `bs.index.pos`: 키 검색을 시작하는 인덱스입니다. (`REDISMODULE_KSPEC_BS_INDEX`에만 해당합니다.)

        - `bs.keyword.keyword`: 키 인수의 시작을 나타내는 키워드(문자열)입니다. (`REDISMODULE_KSPEC_BS_KEYWORD`에만 해당합니다.)

        - `bs.keyword.startfrom`: 검색을 시작할 argv의 인덱스입니다. 음수일 수 있으며, 이는 끝에서부터 역방향으로 검색을 시작한다는 뜻입니다. 예: -2는 끝에서 두 번째 인수부터 역방향으로 시작한다는 뜻입니다. (`REDISMODULE_KSPEC_BS_KEYWORD`에만 해당합니다.)

    - `find_keys_type`: "검색 시작" 이후에 어떤 인수가 키인지 설명합니다. 전략은 다음과 같습니다.

        - `REDISMODULE_KSPEC_BS_UNKNOWN`: 키 인수가 어디에 있는지 알 수 있는 방법이 없습니다.
        - `REDISMODULE_KSPEC_FK_RANGE`: 키가 특정 인덱스에서(또는 마지막 인수를 기준으로 한 위치에서) 끝납니다.
        - `REDISMODULE_KSPEC_FK_KEYNUM`: 키 앞쪽 어딘가에 키 인수의 개수를 담은 인수가 있습니다.

        이 keyspec이 정확히 하나의 키를 설명하는 경우 `find_keys_type`과 `fk`는 생략할 수 있습니다.

    - `fk`: `find_keys_type` 필드의 값에 따라 `range` 또는 `keynum` 분기가 사용되는 공용체(union)입니다.

        - `fk.range`(`REDISMODULE_KSPEC_FK_RANGE`용): 다음 필드를 가진 구조체입니다.

            - `lastkey`: 검색 시작 단계의 결과를 기준으로 한 마지막 키의 인덱스입니다. 음수일 수 있으며, 이 경우에는 상대적인 값이 아닙니다. -1은 마지막 인수, -2는 마지막에서 바로 앞의 인수를 나타내며, 이후도 마찬가지입니다.

            - `keystep`: 키를 찾은 뒤 다음 키를 찾으려면 인수를 몇 개 건너뛰어야 하는지 나타냅니다.

            - `limit`: `lastkey`가 -1이면 `limit`을 사용하여 일정 비율에서 검색을 멈춥니다. 0과 1은 제한이 없음을 뜻합니다. 2는 남은 인수의 1/2, 3은 1/3을 뜻하며, 이후도 마찬가지입니다.

        - `fk.keynum`(`REDISMODULE_KSPEC_FK_KEYNUM`용): 다음 필드를 가진 구조체입니다.

            - `keynumidx`: 뒤따르는 키의 개수를 담은 인수의 인덱스로, 검색 시작 단계의 결과를 기준으로 합니다.

            - `firstkey`: 검색 시작 단계의 결과를 기준으로 한 첫 번째 키의 인덱스입니다. (보통 `keynumidx` 바로 뒤이며, 이 경우 `keynumidx + 1`로 설정해야 합니다.)

            - `keystep`: 키를 찾은 뒤 다음 키를 찾으려면 인수를 몇 개 건너뛰어야 하는지 나타냅니다.

    key-spec 플래그:

    처음 네 개는 명령이 *키의 값이나 메타데이터*에 실제로 하는 일을 나타내며, 반드시 사용자 데이터나 그에 미치는 영향을 나타내는 것은 아닙니다. 각 key-spec에는 이 중 정확히 하나가 있어야 합니다. 명확하게 삭제, 덮어쓰기, 읽기 전용이 아닌 작업은 모두 RW로 표시합니다.

    - `REDISMODULE_CMD_KEY_RO`: 읽기 전용입니다. 키의 값을 읽지만 반드시 반환하지는 않습니다.

    - `REDISMODULE_CMD_KEY_RW`: 읽기-쓰기입니다. 키의 값에 저장된 데이터나 키의 메타데이터를 수정합니다.

    - `REDISMODULE_CMD_KEY_OW`: 덮어쓰기입니다. 키의 값에 저장된 데이터를 덮어씁니다.

    - `REDISMODULE_CMD_KEY_RM`: 키를 삭제합니다.

    다음 네 개는 LRU, 타입, 카디널리티 같은 메타데이터가 아니라 *키의 값 안에 있는 사용자 데이터*를 나타냅니다. 사용자의 데이터(실제 입력 문자열 또는 TTL)를 사용/반환/복사/변경하는 논리적 작업을 가리킵니다. 메타데이터(타입, 개수, 데이터 존재 여부 등)의 수정이나 반환을 가리키지는 않습니다. ACCESS는 쓰기 작업인 INSERT, DELETE, UPDATE 중 하나와 조합할 수 있습니다. INSERT나 DELETE가 아닌 쓰기는 모두 UPDATE입니다.

    - `REDISMODULE_CMD_KEY_ACCESS`: 키의 값에 있는 사용자 데이터를 반환, 복사 또는 사용합니다.

    - `REDISMODULE_CMD_KEY_UPDATE`: 값의 데이터를 업데이트합니다. 새 값은 이전 값에 따라 달라질 수 있습니다.

    - `REDISMODULE_CMD_KEY_INSERT`: 기존 데이터를 수정하거나 삭제할 가능성 없이 값에 데이터를 추가합니다.

    - `REDISMODULE_CMD_KEY_DELETE`: 키의 값에서 일부 내용을 명시적으로 삭제합니다.

    기타 플래그:

    - `REDISMODULE_CMD_KEY_NOT_KEY`: 실제로는 키가 아니지만, 클러스터 모드에서 키인 것처럼 라우팅해야 합니다.

    - `REDISMODULE_CMD_KEY_INCOMPLETE`: keyspec이 포괄해야 할 모든 키를 가리키지 못할 수 있습니다.

    - `REDISMODULE_CMD_KEY_VARIABLE_FLAGS`: 일부 키의 플래그가 인수에 따라 다를 수 있습니다.

- `args`: `RedisModuleCommandArg`의 배열로, memset으로 0을 채운 요소로 끝납니다. `RedisModuleCommandArg`는 아래에서 설명하는 필드를 가진 구조체입니다.

    ```
      typedef struct RedisModuleCommandArg {
          const char *name;
          RedisModuleCommandArgType type;
          int key_spec_index;
          const char *token;
          const char *summary;
          const char *since;
          int flags;
          struct RedisModuleCommandArg *subargs;
      } RedisModuleCommandArg;
    ```

    필드 설명은 다음과 같습니다.

    - `name`: 인수의 이름입니다.

    - `type`: 인수의 타입입니다. 자세한 내용은 아래를 참고하세요. `REDISMODULE_ARG_TYPE_ONEOF`와 `REDISMODULE_ARG_TYPE_BLOCK` 타입은 인수에 하위 인수, 즉 `subargs`가 있어야 합니다.

    - `key_spec_index`: `type`이 `REDISMODULE_ARG_TYPE_KEY`이면 이 인수와 연결된 key-spec의 인덱스를 제공해야 합니다. 위의 `key_specs`를 참고하세요. 인수가 키가 아니면 -1을 지정할 수 있습니다.

    - `token`: 인수 앞에 오는 토큰입니다(선택 사항). 예: `SET`의 `seconds` 인수에는 `EX` 토큰이 있습니다. 인수가 토큰으로만 이루어진 경우(예: `SET`의 `NX`) 타입은 `REDISMODULE_ARG_TYPE_PURE_TOKEN`이어야 하고 `value`는 NULL이어야 합니다.

    - `summary`: 인수에 대한 짧은 설명입니다(선택 사항).

    - `since`: 이 인수가 포함된 첫 번째 버전입니다(선택 사항).

    - `flags`: `REDISMODULE_CMD_ARG_*` 매크로의 비트 OR입니다. 아래를 참고하세요.

    - `value`: 인수의 표시 값입니다. `COMMAND`의 출력으로 명령 구문을 만들 때 표시해야 하는 문자열입니다. `token`이 NULL이 아니면 토큰도 함께 표시해야 합니다.

    `RedisModuleCommandArgType` 설명은 다음과 같습니다.

    - `REDISMODULE_ARG_TYPE_STRING`: 문자열 인수입니다.
    - `REDISMODULE_ARG_TYPE_INTEGER`: 정수 인수입니다.
    - `REDISMODULE_ARG_TYPE_DOUBLE`: 배정밀도 부동 소수점 인수입니다.
    - `REDISMODULE_ARG_TYPE_KEY`: 키 이름을 나타내는 문자열 인수입니다.
    - `REDISMODULE_ARG_TYPE_PATTERN`: 문자열이지만 정규식 패턴입니다.
    - `REDISMODULE_ARG_TYPE_UNIX_TIME`: 정수이지만 Unix 타임스탬프입니다.
    - `REDISMODULE_ARG_TYPE_PURE_TOKEN`: 인수에 자리표시자가 없습니다. 값이 없는 토큰일 뿐입니다. 예: `SET` 명령의 `KEEPTTL` 옵션이 있습니다.
    - `REDISMODULE_ARG_TYPE_ONEOF`: 사용자가 몇 가지 하위 인수 중 하나만 선택할 수 있을 때 사용합니다. `subargs`가 필요합니다. 예: `SET`의 `NX` 및 `XX` 옵션이 있습니다.
    - `REDISMODULE_ARG_TYPE_BLOCK`: 여러 하위 인수를 하나로 묶고 싶을 때 사용합니다. 보통 그룹 전체를 "선택 사항"으로 만드는 것처럼 모든 하위 인수에 무언가를 적용하기 위해서입니다. `subargs`가 필요합니다. 예: `ZRANGE`의 `LIMIT offset count` 매개변수가 있습니다.

    명령 인수 플래그 설명은 다음과 같습니다.

    - `REDISMODULE_CMD_ARG_OPTIONAL`: 인수가 선택 사항입니다(SET 명령의 GET처럼).
    - `REDISMODULE_CMD_ARG_MULTIPLE`: 인수가 반복될 수 있습니다(DEL의 key처럼).
    - `REDISMODULE_CMD_ARG_MULTIPLE_TOKEN`: 인수가 반복될 수 있으며 토큰도 함께 반복됩니다(SORT의 `GET pattern`처럼).

성공하면 `REDISMODULE_OK`를 반환합니다. 오류가 발생하면 `REDISMODULE_ERR`을 반환하고, 유효하지 않은 정보가 제공되었으면 `errno`를 EINVAL로, 정보가 이미 설정되어 있으면 EEXIST로 설정합니다. 정보가 유효하지 않으면 어느 부분이 왜 유효하지 않은지 설명하는 경고가 로그에 기록됩니다.

<span id="section-module-information-and-time-measurement"></span>

## 모듈 정보와 시간 측정

<span id="RedisModule_IsModuleNameBusy"></span>

### `RedisModule_IsModuleNameBusy`

```
int RedisModule_IsModuleNameBusy(const char *name);
```

**사용 가능 버전:** 4.0.3

모듈 이름이 사용 중이면 0이 아닌 값을 반환합니다. 그렇지 않으면 0을 반환합니다.

<span id="RedisModule_Milliseconds"></span>

### `RedisModule_Milliseconds`

```
mstime_t RedisModule_Milliseconds(void);
```

**사용 가능 버전:** 4.0.0

현재 UNIX 시간을 밀리초 단위로 반환합니다.

<span id="RedisModule_MonotonicMicroseconds"></span>

### `RedisModule_MonotonicMicroseconds`

```
uint64_t RedisModule_MonotonicMicroseconds(void);
```

**사용 가능 버전:** 7.0.0

임의의 시점을 기준으로 한 마이크로초 카운터를 반환합니다.

<span id="RedisModule_Microseconds"></span>

### `RedisModule_Microseconds`

```
ustime_t RedisModule_Microseconds(void);
```

**사용 가능 버전:** 7.2.0

현재 UNIX 시간을 마이크로초 단위로 반환합니다.

<span id="RedisModule_CachedMicroseconds"></span>

### `RedisModule_CachedMicroseconds`

```
ustime_t RedisModule_CachedMicroseconds(void);
```

**사용 가능 버전:** 7.2.0

캐시된 UNIX 시간을 마이크로초 단위로 반환합니다. 이 값은 서버 cron 작업에서, 그리고 명령을 실행하기 전에 업데이트됩니다. 명령이 키스페이스 알림을 일으키고, 그로 인해 모듈이 [`RedisModule_Call`](#redismodule_call)을 실행하고, 다시 다른 알림이 발생하는 것과 같은 복잡한 호출 스택에 유용합니다. 이러한 모든 콜백이 같은 시계를 사용하는 것이 합리적입니다.

<span id="RedisModule_BlockedClientMeasureTimeStart"></span>

### `RedisModule_BlockedClientMeasureTimeStart`

```
int RedisModule_BlockedClientMeasureTimeStart(RedisModuleBlockedClient *bc);
```

**사용 가능 버전:** 6.2.0

[`RedisModule_BlockedClientMeasureTimeEnd()`](#redismodule_blockedclientmeasuretimeend)가 호출될 때 경과 실행 시간을 계산하기 위한 시작 시간으로 사용할 시점을 표시합니다. 같은 명령 안에서 [`RedisModule_BlockedClientMeasureTimeStart()`](#redismodule_blockedclientmeasuretimestart)와 [`RedisModule_BlockedClientMeasureTimeEnd()`](#redismodule_blockedclientmeasuretimeend)를 여러 번 호출하여 서로 독립적인 시간 간격을 백그라운드 지속 시간에 누적할 수 있습니다. 이 메서드는 항상 `REDISMODULE_OK`를 반환합니다.

이 함수는 스레드 안전하지 않습니다. 모듈 스레드와 차단 콜백(메인 스레드일 수 있음)에서 동시에 사용한다면 GIL 대신 호출자가 소유한 잠금으로 보호하는 것이 좋습니다.

<span id="RedisModule_BlockedClientMeasureTimeEnd"></span>

### `RedisModule_BlockedClientMeasureTimeEnd`

```
int RedisModule_BlockedClientMeasureTimeEnd(RedisModuleBlockedClient *bc);
```

**사용 가능 버전:** 6.2.0

경과 실행 시간을 계산하기 위한 종료 시간으로 사용할 시점을 표시합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 이 메서드는 이전에 시작 시간이 정의되지 않은 경우(즉 [`RedisModule_BlockedClientMeasureTimeStart`](#redismodule_blockedclientmeasuretimestart)가 호출되지 않은 경우)에만 `REDISMODULE_ERR`을 반환합니다.

이 함수는 스레드 안전하지 않습니다. 모듈 스레드와 차단 콜백(메인 스레드일 수 있음)에서 동시에 사용한다면 GIL 대신 호출자가 소유한 잠금으로 보호하는 것이 좋습니다.

<span id="RedisModule_Yield"></span>

### `RedisModule_Yield`

```
void RedisModule_Yield(RedisModuleCtx *ctx, int flags, const char *busy_reply);
```

**사용 가능 버전:** 7.0.0

이 API를 사용하면 모듈 명령이 오래 차단되며 실행되는 동안 Redis가 백그라운드 작업과 일부 명령을 처리하게 할 수 있습니다. 모듈은 이 API를 주기적으로 호출할 수 있습니다. flags는 다음 값의 비트 마스크입니다.

- `REDISMODULE_YIELD_FLAG_NONE`: 특별한 플래그가 없습니다. 일부 백그라운드 작업을 수행할 수 있지만 클라이언트 명령은 처리하지 않습니다.
- `REDISMODULE_YIELD_FLAG_CLIENTS`: Redis가 클라이언트 명령도 처리할 수 있습니다.

`busy_reply` 인수는 선택 사항이며, `-BUSY` 오류 코드 뒤에 오는 자세한 오류 문자열을 제어하는 데 사용할 수 있습니다.

`REDISMODULE_YIELD_FLAG_CLIENTS`를 사용하면 Redis는 `busy-reply-threshold` 구성으로 정의된 시간이 지난 뒤에야 클라이언트 명령을 처리하기 시작합니다. 이때 Redis는 대부분의 명령을 `-BUSY` 오류로 거부하기 시작하지만, `allow-busy` 플래그가 표시된 명령은 실행을 허용합니다. 이 API는 스레드 안전 컨텍스트에서(잠금 상태인 동안), 그리고 로드 중에도(`rdb_load` 콜백에서, 이 경우 -LOADING 오류로 명령을 거부합니다) 사용할 수 있습니다.

<span id="RedisModule_SetModuleOptions"></span>

### `RedisModule_SetModuleOptions`

```
void RedisModule_SetModuleOptions(RedisModuleCtx *ctx, int options);
```

**사용 가능 버전:** 6.0.0

기능이나 동작을 정의하는 비트 플래그를 설정합니다.

`REDISMODULE_OPTIONS_HANDLE_IO_ERRORS`: 읽기 오류가 발생하면 프로세스가 그냥 종료되므로 일반적으로 모듈은 이를 신경 쓸 필요가 없습니다. 하지만 이 플래그를 설정하면 repl-diskless-load가 활성화된 경우 이 기능이 동작할 수 있습니다. 모듈은 읽은 뒤 그 데이터를 사용하기 전에 [`RedisModule_IsIOError`](#redismodule_isioerror)를 사용해야 하며, 오류가 있으면 이를 상위로 전파하고 일부만 채워진 값과 그 값의 모든 할당을 해제할 수 있어야 합니다.

`REDISMODULE_OPTION_NO_IMPLICIT_SIGNAL_MODIFIED`: [`RedisModule_SignalModifiedKey()`](#redismodule_signalmodifiedkey)를 참고하세요.

`REDISMODULE_OPTIONS_HANDLE_REPL_ASYNC_LOAD`: 이 플래그를 설정하면 모듈이 디스크 없는 비동기 복제(repl-diskless-load=swapdb)를 인식하고 있으며, redis가 복제 중에 LOADING 상태로 차단되는 대신 읽기를 처리할 수 있음을 나타냅니다.

`REDISMODULE_OPTIONS_ALLOW_NESTED_KEYSPACE_NOTIFICATIONS`: 모듈이 중첩된 키스페이스 알림을 받으려 한다고 선언합니다. 기본적으로 Redis는 키스페이스 알림 콜백 안에서 발생한 키스페이스 알림을 보내지 않습니다. 이 플래그를 사용하면 이 동작을 변경하여 중첩된 키스페이스 알림을 보낼 수 있습니다. 주의: 활성화하면 모듈은 무한 재귀로부터 스스로를 보호해야 합니다.

<span id="RedisModule_SignalModifiedKey"></span>

### `RedisModule_SignalModifiedKey`

```
int RedisModule_SignalModifiedKey(RedisModuleCtx *ctx,
                                  RedisModuleString *keyname);
```

**사용 가능 버전:** 6.0.0

사용자 관점에서 키가 수정되었음을 알립니다(즉 WATCH와 클라이언트 측 캐싱을 무효화합니다).

쓰기용으로 연 키를 닫으면 이 작업이 자동으로 수행됩니다. 단, [`RedisModule_SetModuleOptions()`](#redismodule_setmoduleoptions)로 `REDISMODULE_OPTION_NO_IMPLICIT_SIGNAL_MODIFIED` 옵션을 설정한 경우는 예외입니다.

<span id="section-automatic-memory-management-for-modules"></span>

## 모듈의 자동 메모리 관리

<span id="RedisModule_AutoMemory"></span>

### `RedisModule_AutoMemory`

```
void RedisModule_AutoMemory(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

자동 메모리 관리를 활성화합니다.

자동 메모리를 사용하려는 명령 구현에서는 이 함수를 첫 번째 함수로 호출해야 합니다.

활성화하면 자동 메모리 관리가 키, 호출 응답, Redis 문자열 객체를 추적하고 명령이 반환되면 자동으로 해제합니다. 대부분의 경우 다음 함수를 호출할 필요가 없어집니다.

1. [`RedisModule_CloseKey()`](#redismodule_closekey)
2. [`RedisModule_FreeCallReply()`](#redismodule_freecallreply)
3. [`RedisModule_FreeString()`](#redismodule_freestring)

자동 메모리 관리를 활성화한 상태에서도 이 함수들을 사용할 수 있습니다. 예를 들어 할당을 많이 하는 루프를 최적화할 때 사용합니다.

<span id="section-string-objects-apis"></span>

## 문자열 객체 API

<span id="RedisModule_CreateString"></span>

### `RedisModule_CreateString`

```
RedisModuleString *RedisModule_CreateString(RedisModuleCtx *ctx,
                                            const char *ptr,
                                            size_t len);
```

**사용 가능 버전:** 4.0.0

새 모듈 문자열 객체를 만듭니다. 자동 메모리가 활성화되어 있지 않으면 반환된 문자열을 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제해야 합니다.

문자열은 `ptr`에서 시작하는 `len`바이트를 복사하여 만듭니다. 전달된 버퍼에 대한 참조는 유지하지 않습니다.

모듈 컨텍스트 'ctx'는 선택 사항이며, 컨텍스트 범위 밖에서 문자열을 만들려면 NULL일 수 있습니다. 단, 이 경우에는 자동 메모리 관리를 사용할 수 없으며 문자열 메모리를 직접 관리해야 합니다.

<span id="RedisModule_CreateStringPrintf"></span>

### `RedisModule_CreateStringPrintf`

```
RedisModuleString *RedisModule_CreateStringPrintf(RedisModuleCtx *ctx,
                                                  const char *fmt,
                                                  ...);
```

**사용 가능 버전:** 4.0.0

printf 형식과 인수로 새 모듈 문자열 객체를 만듭니다. 자동 메모리가 활성화되어 있지 않으면 반환된 문자열을 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제해야 합니다.

문자열은 sds 포매터 함수 `sdscatvprintf()`를 사용하여 만듭니다.

필요한 경우 전달하는 컨텍스트 'ctx'는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_CreateStringFromLongLong"></span>

### `RedisModule_CreateStringFromLongLong`

```
RedisModuleString *RedisModule_CreateStringFromLongLong(RedisModuleCtx *ctx,
                                                        long long ll);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_CreateString()`](#redismodule_createstring)과 같지만, 버퍼와 그 길이를 받는 대신 `long long` 정수로 문자열을 만듭니다.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

필요한 경우 전달하는 컨텍스트 'ctx'는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_CreateStringFromULongLong"></span>

### `RedisModule_CreateStringFromULongLong`

```
RedisModuleString *RedisModule_CreateStringFromULongLong(RedisModuleCtx *ctx,
                                                         unsigned long long ull);
```

**사용 가능 버전:** 7.0.3

[`RedisModule_CreateString()`](#redismodule_createstring)과 같지만, 버퍼와 그 길이를 받는 대신 `unsigned long long` 정수로 문자열을 만듭니다.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

필요한 경우 전달하는 컨텍스트 'ctx'는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_CreateStringFromDouble"></span>

### `RedisModule_CreateStringFromDouble`

```
RedisModuleString *RedisModule_CreateStringFromDouble(RedisModuleCtx *ctx,
                                                      double d);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_CreateString()`](#redismodule_createstring)과 같지만, 버퍼와 그 길이를 받는 대신 double로 문자열을 만듭니다.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

<span id="RedisModule_CreateStringFromLongDouble"></span>

### `RedisModule_CreateStringFromLongDouble`

```
RedisModuleString *RedisModule_CreateStringFromLongDouble(RedisModuleCtx *ctx,
                                                          long double ld,
                                                          int humanfriendly);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_CreateString()`](#redismodule_createstring)과 같지만, long double로 문자열을 만듭니다.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

필요한 경우 전달하는 컨텍스트 'ctx'는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_CreateStringFromString"></span>

### `RedisModule_CreateStringFromString`

```
RedisModuleString *RedisModule_CreateStringFromString(RedisModuleCtx *ctx,
                                                      const RedisModuleString *str);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_CreateString()`](#redismodule_createstring)과 같지만, 다른 `RedisModuleString`으로 문자열을 만듭니다.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

필요한 경우 전달하는 컨텍스트 'ctx'는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_CreateStringFromStreamID"></span>

### `RedisModule_CreateStringFromStreamID`

```
RedisModuleString *RedisModule_CreateStringFromStreamID(RedisModuleCtx *ctx,
                                                        const RedisModuleStreamID *id);
```

**사용 가능 버전:** 6.2.0

스트림 ID로 문자열을 만듭니다. 자동 메모리가 활성화되어 있지 않으면 반환된 문자열을 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제해야 합니다.

필요한 경우 전달하는 컨텍스트 `ctx`는 NULL일 수 있습니다. 자세한 내용은 [`RedisModule_CreateString()`](#redismodule_createstring) 문서를 참고하세요.

<span id="RedisModule_FreeString"></span>

### `RedisModule_FreeString`

```
void RedisModule_FreeString(RedisModuleCtx *ctx, RedisModuleString *str);
```

**사용 가능 버전:** 4.0.0

새 문자열 객체를 반환하는 Redis 모듈 API 호출 중 하나로 얻은 모듈 문자열 객체를 해제합니다.

자동 메모리 관리가 활성화되어 있을 때도 이 함수를 호출할 수 있습니다. 이 경우 문자열은 가능한 한 빨리 해제되고, 마지막에 해제할 문자열 풀에서 제거됩니다.

문자열을 NULL 컨텍스트 'ctx'로 만들었다면 문자열을 해제할 때도 ctx를 NULL로 전달할 수 있습니다(컨텍스트를 전달해도 문제는 없습니다). 컨텍스트로 만든 문자열은 해제할 때도 컨텍스트를 전달해야 하므로, 나중에 컨텍스트 밖에서 문자열을 해제하려면 반드시 NULL 컨텍스트로 만드세요.

이 API는 스레드 안전하지 않습니다. 이렇게 유지된 문자열이 클라이언트 명령 인수에서 온 것이라면 GIL을 잠근 상태에서 접근해야 합니다.

<span id="RedisModule_RetainString"></span>

### `RedisModule_RetainString`

```
void RedisModule_RetainString(RedisModuleCtx *ctx, RedisModuleString *str);
```

**사용 가능 버전:** 4.0.0

이 함수를 호출할 때마다 문자열 'str'을 실제로 해제하려면 [`RedisModule_FreeString()`](#redismodule_freestring)을 한 번 더 호출해야 합니다. 모듈 자동 메모리 관리를 활성화하여 이루어지는 문자열 자동 해제도 [`RedisModule_FreeString()`](#redismodule_freestring) 호출 한 번으로 계산됩니다(자동으로 실행될 뿐입니다).

보통 다음 조건이 동시에 참일 때 이 함수를 호출합니다.

1. 자동 메모리 관리가 활성화되어 있습니다.
2. 문자열 객체를 만들려고 합니다.
3. 만든 문자열 객체가, 이를 만든 콜백 함수(예: 명령 구현)가 반환된 *뒤에도* 살아 있어야 합니다.

보통 새 데이터 타입을 구현할 때처럼, 만든 문자열 객체를 자체 데이터 구조에 저장하기 위해 이렇게 합니다.

메모리 관리가 꺼져 있으면 RetainString()을 호출할 필요가 없습니다. FreeString()을 호출하지 않는 한, 만든 문자열은 항상 콜백 함수가 반환된 뒤에도 살아 있기 때문입니다.

이 함수는 NULL 컨텍스트로 호출할 수 있습니다.

문자열을 오랫동안 유지할 예정이라면 메모리 사용량을 최적화하기 위해 [`RedisModule_TrimStringAllocation()`](#redismodule_trimstringallocation)도 호출하는 것이 좋습니다.

다른 스레드에서 유지된 문자열을 참조하는 다중 스레드 모듈은 문자열을 유지하는 즉시 할당을 *반드시* 명시적으로 줄여야 합니다. 그렇게 하지 않으면 스레드 안전하지 않은 자동 축소가 일어날 수 있습니다.

이 API는 스레드 안전하지 않습니다. 이렇게 유지된 문자열이 클라이언트 명령 인수에서 온 것이라면 GIL을 잠근 상태에서 접근해야 합니다.

<span id="RedisModule_HoldString"></span>

### `RedisModule_HoldString`

```
RedisModuleString* RedisModule_HoldString(RedisModuleCtx *ctx,
                                          RedisModuleString *str);
```

**사용 가능 버전:** 6.0.7

이 함수는 [`RedisModule_RetainString()`](#redismodule_retainstring) 대신 사용할 수 있습니다. 둘의 주요 차이점은 이 함수는 항상 성공하지만 [`RedisModule_RetainString()`](#redismodule_retainstring)은 어설션 때문에 실패할 수 있다는 것입니다.

이 함수는 호출자가 소유하는 `RedisModuleString`에 대한 포인터를 반환합니다. 컨텍스트에서 자동 메모리 관리가 비활성화되어 있으면 [`RedisModule_FreeString()`](#redismodule_freestring)을 호출하여 문자열을 해제해야 합니다. 자동 메모리 관리가 활성화되어 있으면 [`RedisModule_FreeString()`](#redismodule_freestring)을 호출해도 되고, 자동으로 해제되도록 두어도 됩니다.

이 함수는 가능한 한 내부 `RedisModuleString`의 복사를 피하므로 [`RedisModule_CreateStringFromString()`](#redismodule_createstringfromstring)보다 효율적입니다. 이 함수의 단점은 반환된 `RedisModuleString`에 [`RedisModule_StringAppendBuffer()`](#redismodule_stringappendbuffer)를 사용하지 못할 수 있다는 것입니다.

이 함수는 NULL 컨텍스트로 호출할 수 있습니다.

문자열을 오랫동안 보유할 예정이라면 메모리 사용량을 최적화하기 위해 [`RedisModule_TrimStringAllocation()`](#redismodule_trimstringallocation)도 호출하는 것이 좋습니다.

다른 스레드에서 보유한 문자열을 참조하는 다중 스레드 모듈은 문자열을 보유하는 즉시 할당을 *반드시* 명시적으로 줄여야 합니다. 그렇게 하지 않으면 스레드 안전하지 않은 자동 축소가 일어날 수 있습니다.

이 API는 스레드 안전하지 않습니다. 이렇게 유지된 문자열이 클라이언트 명령 인수에서 온 것이라면 GIL을 잠근 상태에서 접근해야 합니다.

<span id="RedisModule_StringPtrLen"></span>

### `RedisModule_StringPtrLen`

```
const char *RedisModule_StringPtrLen(const RedisModuleString *str,
                                     size_t *len);
```

**사용 가능 버전:** 4.0.0

문자열 모듈 객체를 받아 문자열 포인터와 문자열 길이를 반환합니다. 반환된 포인터와 길이는 읽기 전용 접근에만 사용해야 하며 절대 수정해서는 안 됩니다.

<span id="RedisModule_StringToLongLong"></span>

### `RedisModule_StringToLongLong`

```
int RedisModule_StringToLongLong(const RedisModuleString *str, long long *ll);
```

**사용 가능 버전:** 4.0.0

문자열을 `long long` 정수로 변환하여 `*ll`에 저장합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 문자열을 유효하고 엄격한 `long long`(앞뒤 공백 없음)으로 파싱할 수 없으면 `REDISMODULE_ERR`을 반환합니다.

<span id="RedisModule_StringToULongLong"></span>

### `RedisModule_StringToULongLong`

```
int RedisModule_StringToULongLong(const RedisModuleString *str,
                                  unsigned long long *ull);
```

**사용 가능 버전:** 7.0.3

문자열을 `unsigned long long` 정수로 변환하여 `*ull`에 저장합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 문자열을 유효하고 엄격한 `unsigned long long`(앞뒤 공백 없음)으로 파싱할 수 없으면 `REDISMODULE_ERR`을 반환합니다.

<span id="RedisModule_StringToDouble"></span>

### `RedisModule_StringToDouble`

```
int RedisModule_StringToDouble(const RedisModuleString *str, double *d);
```

**사용 가능 버전:** 4.0.0

문자열을 double로 변환하여 `*d`에 저장합니다. 성공하면 `REDISMODULE_OK`를 반환하고, 문자열이 double 값의 유효한 문자열 표현이 아니면 `REDISMODULE_ERR`을 반환합니다.

<span id="RedisModule_StringToLongDouble"></span>

### `RedisModule_StringToLongDouble`

```
int RedisModule_StringToLongDouble(const RedisModuleString *str,
                                   long double *ld);
```

**사용 가능 버전:** 6.0.0

문자열을 long double로 변환하여 `*ld`에 저장합니다. 성공하면 `REDISMODULE_OK`를 반환하고, 문자열이 double 값의 유효한 문자열 표현이 아니면 `REDISMODULE_ERR`을 반환합니다.

<span id="RedisModule_StringToStreamID"></span>

### `RedisModule_StringToStreamID`

```
int RedisModule_StringToStreamID(const RedisModuleString *str,
                                 RedisModuleStreamID *id);
```

**사용 가능 버전:** 6.2.0

문자열을 스트림 ID로 변환하여 `*id`에 저장합니다. 성공하면 `REDISMODULE_OK`를 반환하고, 문자열이 스트림 ID의 유효한 문자열 표현이 아니면 `REDISMODULE_ERR`을 반환합니다. 특수 ID "+"와 "-"는 허용됩니다.

<span id="RedisModule_StringCompare"></span>

### `RedisModule_StringCompare`

```
int RedisModule_StringCompare(const RedisModuleString *a,
                              const RedisModuleString *b);
```

**사용 가능 버전:** 4.0.0

두 문자열 객체를 비교하여 a < b, a == b, a > b이면 각각 -1, 0, 1을 반환합니다. 문자열은 인코딩을 고려하거나 콜레이션을 시도하지 않고 두 개의 바이너리 블롭으로서 바이트 단위로 비교합니다.

<span id="RedisModule_StringAppendBuffer"></span>

### `RedisModule_StringAppendBuffer`

```
int RedisModule_StringAppendBuffer(RedisModuleCtx *ctx,
                                   RedisModuleString *str,
                                   const char *buf,
                                   size_t len);
```

**사용 가능 버전:** 4.0.0

지정한 버퍼를 문자열 'str'에 덧붙입니다. 문자열은 사용자가 만들었고 한 번만 참조되는 문자열이어야 합니다. 그렇지 않으면 `REDISMODULE_ERR`을 반환하고 작업을 수행하지 않습니다.

<span id="RedisModule_TrimStringAllocation"></span>

### `RedisModule_TrimStringAllocation`

```
void RedisModule_TrimStringAllocation(RedisModuleString *str);
```

**사용 가능 버전:** 7.0.0

`RedisModuleString`에 할당된 메모리 중 남는 부분이 있으면 줄입니다.

때로는 `RedisModuleString`에 필요한 것보다 많은 메모리가 할당되어 있을 수 있습니다. 네트워크 버퍼로 만든 argv 인수가 대표적입니다. 이 함수는 메모리를 재할당하여 이러한 문자열을 최적화하며, 수명이 짧지 않고 오랫동안 유지되는 문자열에 유용합니다.

이 작업은 *스레드 안전하지 않으며* 문자열에 대한 동시 접근이 없다고 보장될 때만 호출해야 합니다. 모듈 명령에서 argv 문자열을 다른 스레드가 사용할 수 있게 되기 전에 이 함수를 사용하는 것은 일반적으로 안전합니다.

현재 Redis는 모듈 명령이 반환될 때 유지된 문자열을 자동으로 줄이기도 합니다. 하지만 다음과 같은 이유로 명시적으로 줄이는 방법을 우선해야 합니다.

1. 향후 Redis 버전에서는 자동 축소가 없어질 수 있습니다.
2. 현재 구현된 자동 축소는 *스레드 안전하지 않습니다*. 최근에 유지된 문자열을 조작하는 백그라운드 스레드가 자동 축소와 경쟁 상태에 빠져 데이터가 손상될 수 있습니다.

<span id="section-reply-apis"></span>

## 응답 API

이 함수들은 클라이언트에 응답을 보내는 데 사용합니다.

대부분의 함수는 항상 `REDISMODULE_OK`를 반환하므로, 'return'과 함께 사용하여 다음과 같이 명령 구현에서 반환할 수 있습니다.

```
if (... some condition ...)
    return RedisModule_ReplyWithLongLong(ctx,mycount);
```

### 컬렉션 응답 함수

컬렉션 응답을 시작한 뒤 모듈은 컬렉션의 요소를 내보내기 위해 다른 `ReplyWith*` 방식의 함수를 호출해야 합니다. 컬렉션 타입에는 Array, Map, Set, Attribute가 있습니다.

요소 수를 미리 알 수 없는 컬렉션을 만들 때는 특수 플래그 `REDISMODULE_POSTPONED_LEN`(과거에는 `REDISMODULE_POSTPONED_ARRAY_LEN`)으로 함수를 호출하고, 실제 요소 수는 나중에 `RedisModule_ReplySet`*Length() 호출로 설정할 수 있습니다(여러 개가 있으면 가장 최근에 "열린" 개수를 설정합니다).

<span id="RedisModule_WrongArity"></span>

### `RedisModule_WrongArity`

```
int RedisModule_WrongArity(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

명령에 주어진 인수 개수에 관한 오류를 보내며, 오류 메시지에 명령 이름을 표시합니다. `REDISMODULE_OK`를 반환합니다.

예:

```
if (argc != 3) return RedisModule_WrongArity(ctx);
```

<span id="RedisModule_ReplyWithLongLong"></span>

### `RedisModule_ReplyWithLongLong`

```
int RedisModule_ReplyWithLongLong(RedisModuleCtx *ctx, long long ll);
```

**사용 가능 버전:** 4.0.0

지정한 `long long` 값으로 클라이언트에 정수 응답을 보냅니다. 이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithError"></span>

### `RedisModule_ReplyWithError`

```
int RedisModule_ReplyWithError(RedisModuleCtx *ctx, const char *err);
```

**사용 가능 버전:** 4.0.0

오류 'err'로 응답합니다.

'err'에는 맨 앞의 오류 코드를 포함한 오류 전체가 들어 있어야 합니다. 이 함수는 맨 앞의 "-"만 제공하므로, 예를 들어 다음과 같이 사용합니다.

```
RedisModule_ReplyWithError(ctx,"ERR Wrong Type");
```

다음과 같이만 사용해서는 안 됩니다.

```
RedisModule_ReplyWithError(ctx,"Wrong Type");
```

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithErrorFormat"></span>

### `RedisModule_ReplyWithErrorFormat`

```
int RedisModule_ReplyWithErrorFormat(RedisModuleCtx *ctx,
                                     const char *fmt,
                                     ...);
```

**사용 가능 버전:** 7.2.0

printf 형식과 인수로 만든 오류로 응답합니다.

'fmt'에는 맨 앞의 오류 코드를 포함한 오류 전체가 들어 있어야 합니다. 이 함수는 맨 앞의 "-"만 제공하므로, 예를 들어 다음과 같이 사용합니다.

```
RedisModule_ReplyWithErrorFormat(ctx,"ERR Wrong Type: %s",type);
```

다음과 같이만 사용해서는 안 됩니다.

```
RedisModule_ReplyWithErrorFormat(ctx,"Wrong Type: %s",type);
```

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithSimpleString"></span>

### `RedisModule_ReplyWithSimpleString`

```
int RedisModule_ReplyWithSimpleString(RedisModuleCtx *ctx, const char *msg);
```

**사용 가능 버전:** 4.0.0

단순 문자열(RESP 프로토콜의 `+... \r\n`)로 응답합니다. 이 응답은 "OK"나 비슷한 응답처럼 작은 비바이너리 문자열을 적은 오버헤드로 보낼 때만 적합합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithArray"></span>

### `RedisModule_ReplyWithArray`

```
int RedisModule_ReplyWithArray(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 4.0.0

'len'개의 요소를 가진 배열 타입으로 응답합니다.

배열 응답을 시작한 뒤 모듈은 배열의 요소를 내보내기 위해 다른 `ReplyWith*` 방식의 함수를 `len`번 호출해야 합니다. 자세한 내용은 응답 API 섹션을 참고하세요.

지연된 길이를 설정하려면 [`RedisModule_ReplySetArrayLength()`](#redismodule_replysetarraylength)를 사용하세요.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithMap"></span>

### `RedisModule_ReplyWithMap`

```
int RedisModule_ReplyWithMap(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

'len'개의 쌍을 가진 RESP3 Map 타입으로 응답합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

맵 응답을 시작한 뒤 모듈은 맵의 요소를 내보내기 위해 다른 `ReplyWith*` 방식의 함수를 `len*2`번 호출해야 합니다. 자세한 내용은 응답 API 섹션을 참고하세요.

연결된 클라이언트가 RESP2를 사용하면 응답은 평면 배열로 변환됩니다.

지연된 길이를 설정하려면 [`RedisModule_ReplySetMapLength()`](#redismodule_replysetmaplength)를 사용하세요.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithSet"></span>

### `RedisModule_ReplyWithSet`

```
int RedisModule_ReplyWithSet(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

'len'개의 요소를 가진 RESP3 Set 타입으로 응답합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

세트 응답을 시작한 뒤 모듈은 세트의 요소를 내보내기 위해 다른 `ReplyWith*` 방식의 함수를 `len`번 호출해야 합니다. 자세한 내용은 응답 API 섹션을 참고하세요.

연결된 클라이언트가 RESP2를 사용하면 응답은 배열 타입으로 변환됩니다.

지연된 길이를 설정하려면 [`RedisModule_ReplySetSetLength()`](#redismodule_replysetsetlength)를 사용하세요.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithAttribute"></span>

### `RedisModule_ReplyWithAttribute`

```
int RedisModule_ReplyWithAttribute(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

응답에 어트리뷰트(메타데이터)를 추가합니다. 실제 응답을 추가하기 전에 수행해야 합니다. [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)#attribute-type 을 참고하세요.

어트리뷰트 응답을 시작한 뒤 모듈은 어트리뷰트 맵의 요소를 내보내기 위해 다른 `ReplyWith*` 방식의 함수를 `len*2`번 호출해야 합니다. 자세한 내용은 응답 API 섹션을 참고하세요.

지연된 길이를 설정하려면 [`RedisModule_ReplySetAttributeLength()`](#redismodule_replysetattributelength)를 사용하세요.

RESP2에서는 지원되지 않아 `REDISMODULE_ERR`을 반환하며, 그 외에는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithNullArray"></span>

### `RedisModule_ReplyWithNullArray`

```
int RedisModule_ReplyWithNullArray(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

클라이언트에 null 배열로 응답합니다. RESP3에서는 단순히 null이고, RESP2에서는 null 배열입니다.

참고: RESP3에서는 Null 응답과 NullArray 응답에 차이가 없으므로, 모호함을 막으려면 이 API를 사용하지 말고 [`RedisModule_ReplyWithNull`](#redismodule_replywithnull)을 사용하는 것이 좋습니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithEmptyArray"></span>

### `RedisModule_ReplyWithEmptyArray`

```
int RedisModule_ReplyWithEmptyArray(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

클라이언트에 빈 배열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplySetArrayLength"></span>

### `RedisModule_ReplySetArrayLength`

```
void RedisModule_ReplySetArrayLength(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_ReplyWithArray()`](#redismodule_replywitharray)를 `REDISMODULE_POSTPONED_LEN` 인수와 함께 사용하면 배열의 요소로 출력할 항목 수를 미리 알 수 없으므로, 이 함수가 배열 길이를 설정하는 일을 맡습니다.

길이를 알 수 없는 배열 응답이 여러 개 대기 중일 수 있으므로, 이 함수는 항상 지연 방식으로 가장 최근에 만든 배열의 길이를 설정하도록 보장합니다.

예를 들어 [1,[10,20,30]] 같은 배열을 출력하려면 다음과 같이 작성할 수 있습니다.

```
 RedisModule_ReplyWithArray(ctx,REDISMODULE_POSTPONED_LEN);
 RedisModule_ReplyWithLongLong(ctx,1);
 RedisModule_ReplyWithArray(ctx,REDISMODULE_POSTPONED_LEN);
 RedisModule_ReplyWithLongLong(ctx,10);
 RedisModule_ReplyWithLongLong(ctx,20);
 RedisModule_ReplyWithLongLong(ctx,30);
 RedisModule_ReplySetArrayLength(ctx,3); // Set len of 10,20,30 array.
 RedisModule_ReplySetArrayLength(ctx,2); // Set len of top array
```

위 예제에서는 고정된 수의 요소를 만들기 때문에 배열 길이를 지연할 이유가 없습니다. 하지만 실제 코드에서는 이터레이터나 다른 방법으로 출력을 만들어 요소 수를 미리 계산하기 쉽지 않을 수 있습니다.

<span id="RedisModule_ReplySetMapLength"></span>

### `RedisModule_ReplySetMapLength`

```
void RedisModule_ReplySetMapLength(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_ReplySetArrayLength`](#redismodule_replysetarraylength)와 매우 비슷하지만, `len`은 맵의 컨텍스트에서 호출한 `ReplyWith*` 함수 수의 정확히 절반이어야 합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

<span id="RedisModule_ReplySetSetLength"></span>

### `RedisModule_ReplySetSetLength`

```
void RedisModule_ReplySetSetLength(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_ReplySetArrayLength`](#redismodule_replysetarraylength)와 매우 비슷합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

<span id="RedisModule_ReplySetAttributeLength"></span>

### `RedisModule_ReplySetAttributeLength`

```
void RedisModule_ReplySetAttributeLength(RedisModuleCtx *ctx, long len);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_ReplySetMapLength`](#redismodule_replysetmaplength)와 매우 비슷합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

[`RedisModule_ReplyWithAttribute`](#redismodule_replywithattribute)가 오류를 반환했다면 호출해서는 안 됩니다.

<span id="RedisModule_ReplyWithStringBuffer"></span>

### `RedisModule_ReplyWithStringBuffer`

```
int RedisModule_ReplyWithStringBuffer(RedisModuleCtx *ctx,
                                      const char *buf,
                                      size_t len);
```

**사용 가능 버전:** 4.0.0

C 버퍼 포인터와 길이를 입력으로 받아 벌크 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithCString"></span>

### `RedisModule_ReplyWithCString`

```
int RedisModule_ReplyWithCString(RedisModuleCtx *ctx, const char *buf);
```

**사용 가능 버전:** 5.0.6

null로 끝난다고 가정하는 C 버퍼 포인터를 입력으로 받아 벌크 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithString"></span>

### `RedisModule_ReplyWithString`

```
int RedisModule_ReplyWithString(RedisModuleCtx *ctx, RedisModuleString *str);
```

**사용 가능 버전:** 4.0.0

`RedisModuleString` 객체를 입력으로 받아 벌크 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithEmptyString"></span>

### `RedisModule_ReplyWithEmptyString`

```
int RedisModule_ReplyWithEmptyString(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

빈 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithVerbatimStringType"></span>

### `RedisModule_ReplyWithVerbatimStringType`

```
int RedisModule_ReplyWithVerbatimStringType(RedisModuleCtx *ctx,
                                            const char *buf,
                                            size_t len,
                                            const char *ext);
```

**사용 가능 버전:** 7.0.0

C 버퍼 포인터, 길이, 3자로 된 타입/확장자를 입력으로 받아, 이스케이프하거나 필터링해서는 안 되는 바이너리 안전 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithVerbatimString"></span>

### `RedisModule_ReplyWithVerbatimString`

```
int RedisModule_ReplyWithVerbatimString(RedisModuleCtx *ctx,
                                        const char *buf,
                                        size_t len);
```

**사용 가능 버전:** 6.0.0

C 버퍼 포인터와 길이를 입력으로 받아, 이스케이프하거나 필터링해서는 안 되는 바이너리 안전 문자열로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithNull"></span>

### `RedisModule_ReplyWithNull`

```
int RedisModule_ReplyWithNull(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

클라이언트에 NULL로 응답합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithBool"></span>

### `RedisModule_ReplyWithBool`

```
int RedisModule_ReplyWithBool(RedisModuleCtx *ctx, int b);
```

**사용 가능 버전:** 7.0.0

RESP3 Boolean 타입으로 응답합니다. RESP3에 관한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

RESP3에서는 불리언 타입입니다. RESP2에서는 true와 false에 대해 각각 "1"과 "0"인 문자열 응답입니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithCallReply"></span>

### `RedisModule_ReplyWithCallReply`

```
int RedisModule_ReplyWithCallReply(RedisModuleCtx *ctx,
                                   RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_Call()`](#redismodule_call)로 Redis 명령이 반환한 내용을 그대로 응답합니다. 이 함수는 어떤 명령을 실행하려고 [`RedisModule_Call()`](#redismodule_call)을 사용하면서, 그 명령에서 얻은 것과 정확히 같은 응답을 클라이언트에 보내려 할 때 유용합니다.

반환값:

- 성공하면 `REDISMODULE_OK`.
- 주어진 응답이 RESP3 형식이지만 클라이언트가 RESP2를 기대하면 `REDISMODULE_ERR`. 오류가 발생하면 응답을 RESP2로 변환하는 것(또는 오류를 반환하여 다르게 처리하는 것)은 모듈 작성자의 책임입니다. 모듈 작성자의 편의를 위해 [`RedisModule_Call`](#redismodule_call)의 fmt 인수에 매개변수로 `0`을 전달할 수 있습니다. 그러면 `RedisModuleCallReply`가 현재 클라이언트의 컨텍스트에 설정된 것과 같은 프로토콜(RESP2 또는 RESP3)로 반환됩니다.

<span id="RedisModule_ResetReplyBuffer"></span>

### `RedisModule_ResetReplyBuffer`

```
int RedisModule_ResetReplyBuffer(RedisModuleCtx *buffer);
```

**사용 가능 버전:** 미출시

[`RedisModule_CreateReplyBufferContext()`](#redismodule_createreplybuffercontext)로 만든 컨텍스트에 누적된 모든 응답을 버리고, 컨텍스트를 비어 있고 재사용할 수 있는 상태로 둡니다. 응답 프로토콜, 모듈 연결, 그 밖의 컨텍스트 상태는 유지됩니다. 완료되지 않은 지연 컬렉션과 지연된 오류는 경고나 오류 통계 집계 없이 버려집니다.

호출자는 버퍼에 대한 독점적 접근 권한을 가져야 합니다. 이 함수는 서버 잠금을 획득하지 않으며 워커 스레드에서 호출할 수 있습니다. `buffer`가 NULL이거나 응답 버퍼가 아니면 `REDISMODULE_ERR`을 반환합니다.

<span id="RedisModule_ReplyWithBufferedReply"></span>

### `RedisModule_ReplyWithBufferedReply`

```
int RedisModule_ReplyWithBufferedReply(RedisModuleCtx *ctx,
                                       RedisModuleCtx *buffer);
```

**사용 가능 버전:** 미출시

[`RedisModule_CreateReplyBufferContext()`](#redismodule_createreplybuffercontext)로 만든 컨텍스트에 누적된 응답을 `ctx`의 응답 대상에 덧붙입니다. 내용을 이동하므로 `buffer`는 비워지고 다시 사용할 수 있는 상태로 남습니다. 큰 응답은 페이로드를 복사하지 않고 응답 블록 목록을 이어 붙이는 방식으로 옮깁니다. 대상에는 열려 있는 지연된(postponed) 컬렉션이 있어도 됩니다.

대상은 명령, 차단된 클라이언트의 응답 콜백이나 타임아웃 콜백, 차단된 클라이언트에 연결된 스레드 안전 컨텍스트, 또는 다른 응답 버퍼일 수 있습니다. 대상이 다른 응답 버퍼이거나 차단된 클라이언트에 연결된 스레드 안전 컨텍스트이면 서버 잠금을 잡지 않은 채 워커 스레드에서 이 함수를 호출할 수 있습니다. 명령 컨텍스트와 차단된 클라이언트 콜백 컨텍스트는 반드시 서버 잠금을 잡은 상태로 정상적인 실행 컨텍스트에서만 사용해야 합니다. 호출자는 호출이 진행되는 동안 두 응답 누적 버퍼에 대한 배타적 접근을 보장해야 하며, 여기에는 동시에 일어나는 응답, 이동, 재설정, 해제를 막는 것도 포함됩니다. 컨텍스트와 차단된 클라이언트 핸들(있는 경우)은 호출이 끝날 때까지 유효해야 합니다.

다음의 경우 어느 누적 버퍼도 수정하지 않고 `REDISMODULE_ERR`를 반환합니다.

- `buffer`가 응답 버퍼 컨텍스트가 아닌 경우
- `buffer`에 열려 있는 `REDISMODULE_POSTPONED_LEN` 컬렉션이 있는 경우
- 대상에 응답 대상이 없는 경우
- 원본과 대상이 같은 누적 버퍼를 가리키는 경우
- 원본과 대상이 서로 다른 RESP 버전을 사용하는 경우

성공하면 `REDISMODULE_OK`를 반환하며, 대상이 응답을 버리더라도(예: 닫히는 중인 클라이언트) 원본을 소비합니다. 비워진 원본 컨텍스트는 여전히 모듈이 소유하므로 명시적으로 해제해야 합니다. 버려진 오류는 서버의 오류 통계에 추가되지 않습니다.

<span id="RedisModule_ReplyWithDouble"></span>

### `RedisModule_ReplyWithDouble`

```
int RedisModule_ReplyWithDouble(RedisModuleCtx *ctx, double d);
```

**사용 가능 버전:** 4.0.0

RESP3 Double 타입으로 응답합니다. RESP3에 대한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

double 값 'd'를 벌크 문자열로 변환한 문자열 응답을 보냅니다. 이 함수는 기본적으로 double을 C 버퍼에 문자열로 변환한 다음, 그 버퍼와 길이로 [`RedisModule_ReplyWithStringBuffer()`](#redismodule_replywithstringbuffer) 함수를 호출하는 것과 같습니다.

RESP3에서는 문자열에 double 태그가 붙지만, RESP2에서는 사용자가 직접 파싱해야 하는 일반 문자열일 뿐입니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithBigNumber"></span>

### `RedisModule_ReplyWithBigNumber`

```
int RedisModule_ReplyWithBigNumber(RedisModuleCtx *ctx,
                                   const char *bignum,
                                   size_t len);
```

**사용 가능 버전:** 7.0.0

RESP3 BigNumber 타입으로 응답합니다. RESP3에 대한 자세한 내용은 [https://github.com/antirez/RESP3/blob/master/spec.md](https://github.com/antirez/RESP3/blob/master/spec.md)를 참고하세요.

RESP3에서 이 응답은 BigNumber 태그가 붙은 길이 `len`의 문자열입니다. 다만 유효한 BigNumber인지 보장하는 것은 호출자의 책임입니다. RESP2에서는 일반 벌크 문자열 응답일 뿐입니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_ReplyWithLongDouble"></span>

### `RedisModule_ReplyWithLongDouble`

```
int RedisModule_ReplyWithLongDouble(RedisModuleCtx *ctx, long double ld);
```

**사용 가능 버전:** 6.0.0

long double 값 'ld'를 벌크 문자열로 변환한 문자열 응답을 보냅니다. 이 함수는 기본적으로 long double을 C 버퍼에 문자열로 변환한 다음, 그 버퍼와 길이로 [`RedisModule_ReplyWithStringBuffer()`](#redismodule_replywithstringbuffer) 함수를 호출하는 것과 같습니다. double 문자열은 사람이 읽기 쉬운 형식을 사용합니다(networking.c의 `addReplyHumanLongDouble` 참고).

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="section-commands-replication-api"></span>

## 명령 복제 API

<span id="RedisModule_Replicate"></span>

### `RedisModule_Replicate`

```
int RedisModule_Replicate(RedisModuleCtx *ctx,
                          const char *cmdname,
                          const char *fmt,
                          ...);
```

**사용 가능 버전:** 4.0.0

호출한 명령 구현이 실행된 결과로, 지정한 명령과 인수를 슬레이브와 AOF에 복제합니다.

복제된 명령은 항상 MULTI/EXEC로 감싸지며, 이 안에는 해당 모듈 명령 실행에서 복제된 모든 명령이 실행된 순서대로 들어갑니다.

모듈은 두 인터페이스 중 하나만 사용하도록 하는 것이 좋습니다.

이 명령은 [`RedisModule_Call()`](#redismodule_call)과 정확히 같은 인터페이스를 따르므로, 형식 지정자 집합을 전달하고 그 뒤에 형식 지정자와 일치하는 인수를 전달해야 합니다.

자세한 내용은 [`RedisModule_Call()`](#redismodule_call)을 참고하세요.

호출자는 특수 수정자 "A"와 "R"을 사용해 지정한 명령의 전파 대상에서 AOF나 레플리카를 제외할 수 있습니다. 사용하지 않으면 기본적으로 명령이 두 채널 모두에 전파됩니다.

#### 스레드 안전 컨텍스트에서 이 함수를 호출할 때의 주의 사항:

일반적으로 모듈 명령을 구현하는 콜백이나 Redis 모듈 API가 제공하는 다른 콜백에서 이 함수를 호출하면, Redis는 콜백의 컨텍스트에서 이 함수에 대한 모든 호출을 누적하고 모든 명령을 MULTI/EXEC 트랜잭션으로 감싸 전파합니다. 그러나 정해지지 않은 시간 동안 존재할 수 있고 마음대로 잠그고 잠금 해제할 수 있는 스레드 안전 컨텍스트에서 이 함수를 호출할 때는, 이 API가 스레드에 안전하지 않으며 반드시 GIL을 잡은 상태로 실행해야 한다는 점에 유의해야 합니다.

#### 반환값

형식 지정자가 유효하지 않거나 명령 이름이 알려진 명령에 해당하지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_ReplicateVerbatim"></span>

### `RedisModule_ReplicateVerbatim`

```
int RedisModule_ReplicateVerbatim(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

이 함수는 클라이언트가 호출한 그대로 명령을 복제합니다. 복제된 명령은 항상 MULTI/EXEC로 감싸지며, 이 안에는 해당 모듈 명령 실행에서 복제된 모든 명령이 실행된 순서대로 들어갑니다.

기본적으로 이 복제 방식은 명령을 호출된 그대로 슬레이브와 AOF 파일에 전파하고 싶을 때 유용합니다. 명령을 다시 실행하기만 하면 이전 상태에서 시작해 새 상태를 결정적으로 다시 만들 수 있기 때문입니다.

이 API는 스레드에 안전하지 않으며 반드시 GIL을 잡은 상태로 실행해야 한다는 점에 유의해야 합니다.

이 함수는 항상 `REDISMODULE_OK`를 반환합니다.

<span id="section-db-and-key-apis-generic-api"></span>

## DB 및 키 API: 일반 API

<span id="RedisModule_GetClientId"></span>

### `RedisModule_GetClientId`

```
unsigned long long RedisModule_GetClientId(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

현재 활성화된 모듈 명령을 호출한 현재 클라이언트의 ID를 반환합니다. 반환된 ID는 다음을 보장합니다.

1. ID는 클라이언트마다 다릅니다. 따라서 같은 클라이언트가 모듈 명령을 여러 번 실행하면 같은 ID를 가진 것으로 인식할 수 있고, 그렇지 않으면 ID가 다릅니다.
2. ID는 단조롭게 증가합니다. 나중에 서버에 연결하는 클라이언트는 이전에 나온 어떤 ID보다도 큰 ID를 받는 것이 보장됩니다.

유효한 ID는 1부터 2^64 - 1까지입니다. 0이 반환되면 함수가 호출된 현재 컨텍스트에서 ID를 가져올 방법이 없다는 뜻입니다.

ID를 얻은 뒤에는 다음 매크로를 사용해 명령이 실제로 AOF 로딩 컨텍스트에서 실행되고 있는지 확인할 수 있습니다.

```
 if (RedisModule_IsAOFClient(RedisModule_GetClientId(ctx)) {
     // Handle it differently.
 }
```

<span id="RedisModule_GetClientUserNameById"></span>

### `RedisModule_GetClientUserNameById`

```
RedisModuleString *RedisModule_GetClientUserNameById(RedisModuleCtx *ctx,
                                                     uint64_t id);
```

**사용 가능 버전:** 6.2.1

지정한 클라이언트 ID의 클라이언트가 사용하는 ACL 사용자 이름을 반환합니다. 클라이언트 ID는 [`RedisModule_GetClientId()`](#redismodule_getclientid) API로 얻을 수 있습니다. 클라이언트가 존재하지 않으면 NULL을 반환하고 errno를 ENOENT로 설정합니다. 클라이언트가 ACL 사용자를 사용하지 않으면 NULL을 반환하고 errno를 ENOTSUP으로 설정합니다.

<span id="RedisModule_GetClientInfoById"></span>

### `RedisModule_GetClientInfoById`

```
int RedisModule_GetClientInfoById(void *ci, uint64_t id);
```

**사용 가능 버전:** 6.0.0

지정한 ID([`RedisModule_GetClientId()`](#redismodule_getclientid) API로 미리 얻은 ID)를 가진 클라이언트에 대한 정보를 반환합니다. 클라이언트가 존재하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환합니다.

클라이언트가 존재하고 `ci` 포인터가 NULL이 아니라 올바른 `REDISMODULE_CLIENTINFO_INITIALIZER_V1`로 미리 초기화된 `RedisModuleClientInfoV`1 타입의 구조체를 가리키면, 구조체의 다음 필드가 채워집니다.

```
 uint64_t flags;         // REDISMODULE_CLIENTINFO_FLAG_*
 uint64_t id;            // Client ID
 char addr[46];          // IPv4 or IPv6 address.
 uint16_t port;          // TCP port.
 uint16_t db;            // Selected DB.
```

참고: 이 호출에서는 클라이언트 ID를 이미 알고 있으므로 구조체의 클라이언트 ID가 쓸모없습니다. 하지만 클라이언트 ID를 모르는 다른 컨텍스트에서도 같은 구조체가 반환되어 사용될 수 있습니다.

플래그의 의미는 다음과 같습니다.

```
REDISMODULE_CLIENTINFO_FLAG_SSL          Client using SSL connection.
REDISMODULE_CLIENTINFO_FLAG_PUBSUB       Client in Pub/Sub mode.
REDISMODULE_CLIENTINFO_FLAG_BLOCKED      Client blocked in command.
REDISMODULE_CLIENTINFO_FLAG_TRACKING     Client with keys tracking on.
REDISMODULE_CLIENTINFO_FLAG_UNIXSOCKET   Client using unix domain socket.
REDISMODULE_CLIENTINFO_FLAG_MULTI        Client in MULTI state.
```

한편 추가 정보가 필요 없을 때는 NULL을 전달해 클라이언트가 존재하는지만 확인할 수 있습니다.

클라이언트 정보 구조체를 반환받고 싶을 때의 올바른 사용법은 다음과 같습니다.

```
 RedisModuleClientInfo ci = REDISMODULE_CLIENTINFO_INITIALIZER;
 int retval = RedisModule_GetClientInfoById(&ci,client_id);
 if (retval == REDISMODULE_OK) {
     printf("Address: %s\n", ci.addr);
 }
```

<span id="RedisModule_GetClientNameById"></span>

### `RedisModule_GetClientNameById`

```
RedisModuleString *RedisModule_GetClientNameById(RedisModuleCtx *ctx,
                                                 uint64_t id);
```

**사용 가능 버전:** 7.0.3

지정한 ID를 가진 클라이언트 연결의 이름을 반환합니다.

클라이언트 ID가 존재하지 않거나 클라이언트에 연결된 이름이 없으면 NULL을 반환합니다.

<span id="RedisModule_SetClientNameById"></span>

### `RedisModule_SetClientNameById`

```
int RedisModule_SetClientNameById(uint64_t id, RedisModuleString *name);
```

**사용 가능 버전:** 7.0.3

지정한 ID를 가진 클라이언트의 이름을 설정합니다. 클라이언트가 `CLIENT SETNAME name`을 호출하는 것과 같습니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 errno를 다음과 같이 설정합니다.

- ENOENT: 클라이언트가 존재하지 않는 경우
- EINVAL: 이름에 유효하지 않은 문자가 포함된 경우

<span id="RedisModule_PublishMessage"></span>

### `RedisModule_PublishMessage`

```
int RedisModule_PublishMessage(RedisModuleCtx *ctx,
                               RedisModuleString *channel,
                               RedisModuleString *message);
```

**사용 가능 버전:** 6.0.0

구독자에게 메시지를 발행합니다(PUBLISH 명령 참고).

<span id="RedisModule_PublishMessageShard"></span>

### `RedisModule_PublishMessageShard`

```
int RedisModule_PublishMessageShard(RedisModuleCtx *ctx,
                                    RedisModuleString *channel,
                                    RedisModuleString *message);
```

**사용 가능 버전:** 7.0.0

샤드 구독자에게 메시지를 발행합니다(SPUBLISH 명령 참고).

<span id="RedisModule_GetSelectedDb"></span>

### `RedisModule_GetSelectedDb`

```
int RedisModule_GetSelectedDb(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

현재 선택된 DB를 반환합니다.

<span id="RedisModule_GetContextFlags"></span>

### `RedisModule_GetContextFlags`

```
int RedisModule_GetContextFlags(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.3

현재 컨텍스트의 플래그를 반환합니다. 플래그는 현재 요청 컨텍스트에 대한 정보(클라이언트가 Lua 스크립트인지 또는 MULTI 안에 있는지)와 복제, 지속성 등 Redis 인스턴스 전반에 대한 정보를 제공합니다.

NULL 컨텍스트로도 이 함수를 호출할 수 있지만, 이 경우 다음 플래그는 보고되지 않습니다.

- LUA, MULTI, REPLICATED, DIRTY(자세한 내용은 아래 참고)

사용 가능한 플래그와 그 의미는 다음과 같습니다.

- `REDISMODULE_CTX_FLAGS_LUA`: 명령이 Lua 스크립트에서 실행되고 있습니다.

- `REDISMODULE_CTX_FLAGS_MULTI`: 명령이 트랜잭션 안에서 실행되고 있습니다.

- `REDISMODULE_CTX_FLAGS_REPLICATED`: MASTER가 복제 링크를 통해 보낸 명령입니다.

- `REDISMODULE_CTX_FLAGS_MASTER`: Redis 인스턴스가 마스터입니다.

- `REDISMODULE_CTX_FLAGS_SLAVE`: Redis 인스턴스가 슬레이브입니다.

- `REDISMODULE_CTX_FLAGS_READONLY`: Redis 인스턴스가 읽기 전용입니다.

- `REDISMODULE_CTX_FLAGS_CLUSTER`: Redis 인스턴스가 클러스터 모드입니다.

- `REDISMODULE_CTX_FLAGS_AOF`: Redis 인스턴스에 AOF가 활성화되어 있습니다.

- `REDISMODULE_CTX_FLAGS_RDB`: 인스턴스에 RDB가 활성화되어 있습니다.

- `REDISMODULE_CTX_FLAGS_MAXMEMORY`: 인스턴스에 Maxmemory가 설정되어 있습니다.

- `REDISMODULE_CTX_FLAGS_EVICT`: Maxmemory가 설정되어 있고 키를 삭제할 수 있는 제거 정책이 있습니다.

- `REDISMODULE_CTX_FLAGS_OOM`: maxmemory 설정 기준으로 Redis의 메모리가 부족합니다.

- `REDISMODULE_CTX_FLAGS_OOM_WARNING`: maxmemory 수준에 도달하기까지 남은 메모리가 25% 미만입니다.

- `REDISMODULE_CTX_FLAGS_LOADING`: 서버가 RDB/AOF를 로드하고 있습니다.

- `REDISMODULE_CTX_FLAGS_REPLICA_IS_STALE`: 마스터와의 활성 링크가 없습니다.

- `REDISMODULE_CTX_FLAGS_REPLICA_IS_CONNECTING`: 레플리카가 마스터에 연결을 시도하고 있습니다.

- `REDISMODULE_CTX_FLAGS_REPLICA_IS_TRANSFERRING`: 마스터 -> 레플리카 RDB 전송이 진행 중입니다.

- `REDISMODULE_CTX_FLAGS_REPLICA_IS_ONLINE`: 레플리카에 마스터와의 활성 링크가 있습니다. STALE 상태의 반대입니다.

- `REDISMODULE_CTX_FLAGS_ACTIVE_CHILD`: 현재 활성 상태인 백그라운드 프로세스(RDB, AUX 또는 모듈)가 있습니다.

- `REDISMODULE_CTX_FLAGS_MULTI_DIRTY`: 더티 CAS(변경된 키) 때문에 다음 EXEC가 실패합니다.

- `REDISMODULE_CTX_FLAGS_IS_CHILD`: Redis가 현재 백그라운드 자식 프로세스 안에서 실행되고 있습니다.

- `REDISMODULE_CTX_FLAGS_RESP3`: 이 컨텍스트에 연결된 클라이언트가 RESP3를 사용하고 있음을 나타냅니다.

- `REDISMODULE_CTX_FLAGS_SERVER_STARTUP`: Redis 인스턴스가 시작되고 있습니다.

- `REDISMODULE_CTX_FLAGS_DEBUG_ENABLED`: 이 컨텍스트에 디버그 명령이 활성화되어 있습니다.
- `REDISMODULE_CTX_FLAGS_TRIM_IN_PROGRESS`: 슬롯 마이그레이션으로 인해 트리밍이 진행 중입니다.

<span id="RedisModule_AvoidReplicaTraffic"></span>

### `RedisModule_AvoidReplicaTraffic`

```
int RedisModule_AvoidReplicaTraffic(void);
```

**사용 가능 버전:** 6.0.0

클라이언트가 서버에 CLIENT PAUSE 명령을 보냈거나 Redis Cluster가 수동 장애 조치를 수행하면서 클라이언트를 일시 중지한 경우 true를 반환합니다. 레플리카가 있는 마스터에서 복제 채널에 데이터를 더 추가하지 않은 채, 레플리카의 복제 오프셋이 마스터의 오프셋과 일치하기를 기다리려 할 때 필요합니다. 오프셋이 일치하면 데이터 손실 없이 안전하게 마스터를 장애 조치할 수 있습니다.

그러나 모듈은 명령 실행 이외의 컨텍스트, 예를 들어 타임아웃 콜백이나 스레드 안전 컨텍스트 등에서 "!" 플래그와 함께 [`RedisModule_Call()`](#redismodule_call)을 호출하거나 [`RedisModule_Replicate()`](#redismodule_replicate)를 호출해 트래픽을 만들 수 있습니다. 모듈이 트래픽을 너무 많이 만들면 복제 채널로 보낼 데이터가 늘어나 마스터와 레플리카의 오프셋이 일치하기 어려워집니다.

따라서 이 함수가 true를 반환할 때 모듈은 복제 채널에 데이터를 만드는 매우 무거운 백그라운드 작업을 피하는 것이 좋습니다. 이 함수는 백그라운드 가비지 컬렉션 작업이 있는 모듈이나, 타이머 콜백 또는 다른 주기적 콜백에서 주기적으로 쓰기를 수행하고 복제하는 모듈에 주로 유용합니다.

<span id="RedisModule_SelectDb"></span>

### `RedisModule_SelectDb`

```
int RedisModule_SelectDb(RedisModuleCtx *ctx, int newid);
```

**사용 가능 버전:** 4.0.0

현재 선택된 DB를 변경합니다. id가 범위를 벗어나면 오류를 반환합니다.

이 함수를 호출하는 모듈이 구현한 Redis 명령이 반환된 뒤에도 클라이언트는 현재 선택된 DB를 유지합니다.

모듈 명령이 다른 DB에서 무언가를 변경한 다음 원래 DB로 돌아가려면, 먼저 [`RedisModule_GetSelectedDb()`](#redismodule_getselecteddb)를 호출해 두었다가 반환하기 전에 이전 DB 번호를 복원해야 합니다.

<span id="RedisModule_KeyExists"></span>

### `RedisModule_KeyExists`

```
int RedisModule_KeyExists(RedisModuleCtx *ctx, robj *keyname);
```

**사용 가능 버전:** 7.0.0

마지막 접근 시간에 영향을 주지 않고 키가 존재하는지 확인합니다.

이는 `REDISMODULE_READ` | `REDISMODULE_OPEN_KEY_NOTOUCH` 모드로 [`RedisModule_OpenKey`](#redismodule_openkey)를 호출한 다음 NULL이 반환되었는지 확인하고, NULL이 아니면 열린 키에 [`RedisModule_CloseKey`](#redismodule_closekey)를 호출하는 것과 같습니다.

<span id="RedisModule_OpenKey"></span>

### `RedisModule_OpenKey`

```
RedisModuleKey *RedisModule_OpenKey(RedisModuleCtx *ctx,
                                    robj *keyname,
                                    int mode);
```

**사용 가능 버전:** 4.0.0

Redis 키를 나타내는 핸들을 반환합니다. 이 키 핸들을 인수로 다른 API를 호출해 키에 대한 작업을 수행할 수 있습니다.

반환값은 키를 나타내는 핸들이며, 반드시 [`RedisModule_CloseKey()`](#redismodule_closekey)로 닫아야 합니다.

키가 존재하지 않는데 `REDISMODULE_WRITE` 모드를 요청하면 핸들은 그대로 반환됩니다. 아직 존재하지 않는 키(예를 들어 리스트 푸시 작업 뒤에 만들어질 키)에도 작업을 수행할 수 있기 때문입니다. 반면 모드가 `REDISMODULE_READ`뿐이고 키가 존재하지 않으면 NULL을 반환합니다. 그래도 NULL 값에 [`RedisModule_CloseKey()`](#redismodule_closekey)와 [`RedisModule_KeyType()`](#redismodule_keytype)을 호출하는 것은 안전합니다.

mode 인수로 API에 전달할 수 있는 추가 플래그는 다음과 같습니다.

- `REDISMODULE_OPEN_KEY_NOTOUCH` - 키를 열 때 LRU/LFU를 갱신하지 않습니다.
- `REDISMODULE_OPEN_KEY_NONOTIFY` - 키 미스가 발생해도 키스페이스 이벤트를 트리거하지 않습니다.
- `REDISMODULE_OPEN_KEY_NOSTATS` - 키스페이스 히트/미스 카운터를 갱신하지 않습니다.
- `REDISMODULE_OPEN_KEY_NOEXPIRE` - 지연 만료된 키를 삭제하지 않습니다.
- `REDISMODULE_OPEN_KEY_NOEFFECTS` - 키를 가져올 때 어떤 부수 효과도 일으키지 않습니다.
- `REDISMODULE_OPEN_KEY_ACCESS_EXPIRED` - 만료되었지만 아직 삭제되지 않은 키에 접근합니다.

<span id="RedisModule_GetOpenKeyModesAll"></span>

### `RedisModule_GetOpenKeyModesAll`

```
int RedisModule_GetOpenKeyModesAll(void);
```

**사용 가능 버전:** 7.2.0

전체 OpenKey 모드 마스크를 반환합니다. 모듈은 반환값을 사용해 현재 사용 중인 redis 서버 버전이 특정 OpenKey 모드 집합을 지원하는지 확인할 수 있습니다. 예:

```
   int supportedMode = RedisModule_GetOpenKeyModesAll();
   if (supportedMode & REDISMODULE_OPEN_KEY_NOTOUCH) {
         // REDISMODULE_OPEN_KEY_NOTOUCH is supported
   } else{
         // REDISMODULE_OPEN_KEY_NOTOUCH is not supported
   }
```

<span id="RedisModule_CloseKey"></span>

### `RedisModule_CloseKey`

```
void RedisModule_CloseKey(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키 핸들을 닫습니다.

<span id="RedisModule_KeyType"></span>

### `RedisModule_KeyType`

```
int RedisModule_KeyType(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키의 타입을 반환합니다. 키 포인터가 NULL이면 `REDISMODULE_KEYTYPE_EMPTY`를 반환합니다.

<span id="RedisModule_ValueLength"></span>

### `RedisModule_ValueLength`

```
size_t RedisModule_ValueLength(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키에 연결된 값의 길이를 반환합니다. 문자열이면 문자열의 길이입니다. 다른 모든 타입에서는 요소의 개수입니다(해시는 키만 셉니다).

키 포인터가 NULL이거나 키가 비어 있으면 0을 반환합니다.

<span id="RedisModule_DeleteKey"></span>

### `RedisModule_DeleteKey`

```
int RedisModule_DeleteKey(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키가 쓰기용으로 열려 있으면 키를 제거하고, 빈 키(필요할 때 만들어짐)로서 새 쓰기를 받을 수 있도록 설정합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 키가 쓰기용으로 열려 있지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_UnlinkKey"></span>

### `RedisModule_UnlinkKey`

```
int RedisModule_UnlinkKey(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.7

키가 쓰기용으로 열려 있으면 키를 unlink하고(즉 메모리를 즉시 회수하지 않고 비차단 방식으로 삭제하고), 빈 키(필요할 때 만들어짐)로서 새 쓰기를 받을 수 있도록 설정합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 키가 쓰기용으로 열려 있지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetExpire"></span>

### `RedisModule_GetExpire`

```
mstime_t RedisModule_GetExpire(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키의 만료 값을 남은 TTL의 밀리초로 반환합니다. 키에 연결된 TTL이 없거나 키가 비어 있으면 `REDISMODULE_NO_EXPIRE`를 반환합니다.

<span id="RedisModule_SetExpire"></span>

### `RedisModule_SetExpire`

```
int RedisModule_SetExpire(RedisModuleKey *key, mstime_t expire);
```

**사용 가능 버전:** 4.0.0

키에 새 만료를 설정합니다. 특수 만료 값 `REDISMODULE_NO_EXPIRE`를 설정하면 기존 만료가 있는 경우 취소됩니다(PERSIST 명령과 같음).

만료는 키가 가져야 할 TTL의 밀리초를 나타내는 양의 정수로 제공해야 합니다.

이 함수는 성공하면 `REDISMODULE_OK`를 반환하고, 키가 쓰기용으로 열려 있지 않거나 빈 키이면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetAbsExpire"></span>

### `RedisModule_GetAbsExpire`

```
mstime_t RedisModule_GetAbsExpire(RedisModuleKey *key);
```

**사용 가능 버전:** 6.2.2

키의 만료 값을 절대 Unix 타임스탬프로 반환합니다. 키에 연결된 TTL이 없거나 키가 비어 있으면 `REDISMODULE_NO_EXPIRE`를 반환합니다.

<span id="RedisModule_SetAbsExpire"></span>

### `RedisModule_SetAbsExpire`

```
int RedisModule_SetAbsExpire(RedisModuleKey *key, mstime_t expire);
```

**사용 가능 버전:** 6.2.2

키에 새 만료를 설정합니다. 특수 만료 값 `REDISMODULE_NO_EXPIRE`를 설정하면 기존 만료가 있는 경우 취소됩니다(PERSIST 명령과 같음).

만료는 키가 가져야 할 절대 Unix 타임스탬프를 나타내는 양의 정수로 제공해야 합니다.

이 함수는 성공하면 `REDISMODULE_OK`를 반환하고, 키가 쓰기용으로 열려 있지 않거나 빈 키이면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_CreateKeyMetaClass"></span>

### `RedisModule_CreateKeyMetaClass`

```
RedisModuleKeyMetaClassId RedisModule_CreateKeyMetaClass(RedisModuleCtx *ctx,;
```

**사용 가능 버전:** 8.6.0

모듈이 내보내는 새 키 메타데이터 클래스를 등록합니다.

키 메타데이터를 사용하면 모듈이 키의 타입에 관계없이 모든 Redis 키에 최대 8바이트의 메타데이터를 첨부할 수 있습니다. 이 메타데이터는 COPY, RENAME, MOVE 같은 키 작업을 거쳐도 유지되며, RDB 파일에 저장하고 RDB 파일에서 로드할 수 있습니다.

매개변수는 다음과 같습니다.

- **metaname**: Redis 모듈 생태계에서 반드시 고유해야 하는 4자 메타데이터 클래스 이름입니다. A-Z a-z 0-9와 두 문자 "-_"로 이루어진 문자 집합을 사용하세요. Redis는 내부적으로 앞에 "META-"를 붙여 9자 엔터티 이름을 만듭니다(예: "idx1"은 "META-idx1"이 됨). 소문자와 대문자를 함께 사용하면 충돌을 방지하는 데 도움이 됩니다.

- **metaver**: 인코딩 버전, 즉 모듈이 메타데이터를 저장하는 데 사용한 직렬화의 버전입니다. "metaname"이 일치하기만 하면 어떤 'metaver'를 사용했든 RDB 로딩은 메타데이터 클래스 콜백으로 전달되지만, 모듈은 로드해야 하는 인코딩이 모듈의 이전 버전에서 나온 것인지 알 수 있습니다. 예를 들어 모듈 "idx1"이 처음에 metaver=0을 사용했다고 합시다. 나중에 업그레이드한 뒤에는 메타데이터를 다른 형식으로 직렬화하고 metaver=1로 클래스를 등록하기 시작했습니다. 그래도 `rdb_load` 콜백이 metaver 값을 확인해 그에 맞게 동작할 수 있다면 이 모듈은 이전 버전이 만든 오래된 데이터를 계속 로드할 수 있습니다. metaver는 0에서 31 사이의 음수가 아닌 값이어야 합니다.

- **confPtr**는 `RedisModuleKeyMetaClassConfig` 구조체에 대한 포인터입니다. 이 구조체는 다음 예제처럼 구성과 콜백으로 채워야 합니다.

    ```
      RedisModuleKeyMetaClassConfig config = {
          .version = REDISMODULE_KEY_META_VERSION,
          .flags = 1 << REDISMODULE_META_ALLOW_IGNORE,
          .reset_value = 0,
          .copy = myMeta_CopyCallback,
          .rename = myMeta_RenameCallback,
          .move = myMeta_MoveCallback,
          .unlink = myMeta_UnlinkCallback,
          .free = myMeta_FreeCallback,
          .rdb_load = myMeta_RDBLoadCallback,
          .rdb_save = myMeta_RDBSaveCallback,
          .aof_rewrite = myMeta_AOFRewriteCallback,
          .defrag = myMeta_DefragCallback,
          .mem_usage = myMeta_MemUsageCallback,
          .free_effort = myMeta_FreeEffortCallback
      }
    ```

    Redis는 구성 구조체 자체의 소유권을 갖지 않습니다. `confPtr` 매개변수는 [`RedisModule_CreateKeyMetaClass()`](#redismodule_createkeymetaclass)를 호출하는 동안에만 유효하면 되며, 그 직후 해제할 수 있습니다.

- **version**: 모듈은 이 값을 반드시 `REDISMODULE_KEY_META_VERSION`으로 설정해야 합니다. 이 필드는 새 필드가 추가될 때 올라가며, Redis는 [`RedisModule_CreateKeyMetaClass()`](#redismodule_createkeymetaclass)에서 하위 호환성을 유지합니다. 0이거나 Redis가 아는 버전보다 큰 값은 거부됩니다.

- **flags**: 비트마스크입니다. 각 `REDISMODULE_META_`* 상수는 비트 인덱스이므로 플래그는 `1 << `REDISMODULE_META_ALLOW_IGNORE``처럼 설정합니다. 가장 낮은 플래그 비트 3개만 메타데이터와 함께 RDB로 직렬화됩니다. 현재 `REDISMODULE_META_ALLOW_IGNORE`를 지원합니다. 이 플래그를 설정하면 RDB를 로드할 때 모듈을 사용할 수 없거나 `rdb_load` 콜백이 NULL인 경우 메타데이터가 조용히 무시됩니다. 설정하지 않으면 메타데이터가 있는데 로드할 수 없을 때 RDB 로딩이 실패합니다.

- **reset_value**: 메타데이터를 키에서 "제거"할 때 재설정할 값입니다. 보통 0이지만 어떤 8바이트 값이든 될 수 있습니다. 메타데이터가 외부 리소스에 대한 포인터나 핸들러일 때 특히 중요합니다.

    중요한 보장: Redis는 meta != `reset_value`일 때만 콜백을 호출합니다.

- **copy**: COPY 명령에 대한 콜백 함수 포인터입니다(선택 사항).

    - 새 키에 `meta`를 첨부하려면 1을, 메타데이터를 첨부하지 않고 건너뛰려면 0을 반환합니다.
    - NULL이면 복사할 때 메타데이터가 무시됩니다.
    - `meta` 값을 그 자리에서 수정해 새 키에 다른 값을 만들 수 있습니다.

- **rename**: RENAME 명령에 대한 콜백 함수 포인터입니다(선택 사항).

    - 메타데이터를 유지하려면 1을, 버리려면 0을 반환합니다.
    - NULL이면 이름을 바꿀 때 메타데이터가 유지됩니다.
    - `meta` 값을 그 자리에서 수정해 새 키에 다른 값을 만들 수 있습니다.

- **move**: MOVE 명령에 대한 콜백 함수 포인터입니다(선택 사항).

    - 메타데이터를 유지하려면 1을, 버리려면 0을 반환합니다.
    - NULL이면 이동할 때 메타데이터가 유지됩니다.
    - `meta` 값을 그 자리에서 수정해 새 키에 다른 값을 만들 수 있습니다.

- **unlink**: unlink 작업에 대한 콜백 함수 포인터입니다(선택 사항).

    - 제공하지 않으면 unlink할 때 메타데이터가 무시됩니다.
    - 키가 곧 백그라운드 스레드에서 해제될 수 있음을 나타냅니다.
    - 수정할 수 있도록 meta에 대한 포인터가 제공됩니다. 메타데이터가 리소스에 대한 포인터나 핸들을 담고 있고 여기서 그 리소스를 해제한다면, free 콜백이 호출되지 않도록 `*meta=reset_value`로 설정해야 합니다(Redis는 meta == reset_value이면 콜백을 건너뜁니다. 위의 reset_value 설명을 참고하세요).

- **free**: 정리를 위한 콜백 함수 포인터입니다(선택 사항). 이 메타데이터가 있는 키가 삭제되거나 덮어써지거나 만료될 때, 또는 수명 주기 작업 중에 Redis가 키별 메타데이터를 해제해야 할 때 호출됩니다. 모듈이 8바이트를 핸들이나 포인터로 사용한다면 `meta`가 참조하는 모든 외부 할당을 해제해야 합니다. 이 콜백은 백그라운드 스레드에서 실행될 수 있으며 GIL의 보호를 받지 않습니다. 또한 RDB 로딩 중에 일부 메타데이터가 성공적으로 로드된 뒤 로딩이 실패하면 호출될 수도 있습니다. 이 경우 키가 아직 만들어지지 않았으므로 keyname은 NULL입니다.

- **rdb_load**: RDB 로딩을 위한 콜백 함수 포인터입니다(선택 사항).

    - RDB를 로드하는 동안 이 클래스의 메타데이터를 만나면 호출됩니다.
    - NULL일 때의 동작:

        > rdb_load가 NULL이고 REDISMODULE_META_ALLOW_IGNORE 플래그가 설정되어 있으면,

        RDB를 로드할 때 메타데이터가 조용히 무시됩니다.

        > rdb_load가 NULL이고 플래그가 설정되어 있지 않으면 RDB 로딩이 실패합니다.

        이는 이 클래스의 메타데이터를 만난 경우에 해당합니다.

    - 클래스가 등록되지 않았을 때의 동작:

        > 클래스가 REDISMODULE_META_ALLOW_IGNORE 플래그와 함께 저장되었지만

        로드 시점에 등록되어 있지 않으면 메타데이터가 조용히 무시됩니다.

        > 그렇지 않으면 RDB 로딩이 실패합니다.

    - 콜백의 책임:

        > RedisModule_Load*() API를 사용해 `rdb`에서 사용자 지정 직렬화 데이터를 읽습니다.
        > 역직렬화하여 8바이트 메타데이터 값을 재구성합니다.
        > 최종 8바이트 값을 `*meta`에 씁니다.
        > 적절한 상태 코드를 반환합니다(아래 참고).
        > 필요하면 `rdb`에서 데이터베이스 ID를 알아낼 수 있습니다. 연결된 키는

        이 콜백이 반환된 직후에 로드됩니다.

    - 매개변수:

        > rdb: RDB I/O 컨텍스트(RedisModule_Load*() 함수를 사용해 데이터를 읽음)
        > meta: 8바이트 메타데이터 슬롯에 대한 포인터(역직렬화한 값을 여기에 씀)
        > encver: 인코딩 버전(저장 시점의 메타데이터 클래스 버전)

    - 반환값:

        > 1: 값 `*meta`를 키에 첨부(성공)
        > 0: 메타데이터를 무시하거나 건너뜀(첨부하지 않지만 로딩은 계속하며, 오류가 아님)
        > -1: 오류 - RDB 로드를 중단(예: 유효하지 않은 데이터, 버전 비호환)

        ```
           Module MUST clean up any allocated metadata before returning -1.
        ```

        > 그 밖의 값도 오류로 처리되어 RDB 로드를 중단합니다.

- **rdb_save**: RDB 저장을 위한 콜백 함수 포인터입니다(선택 사항).

    - NULL로 설정하면 Redis가 메타데이터를 RDB에 저장하지 않습니다.
    - 콜백은 RDB 보조 함수 `RedisModule_Save*()`를 사용해 데이터를 써야 합니다.
    - `meta`는 8바이트 메타데이터 슬롯에 대한 포인터로 전달됩니다.
    - 콜백이 아무것도 쓰지 않으면 해당 키의 클래스 항목이 RDB에서 빠집니다. 즉 이 클래스에 대해 아무것도 저장되지 않습니다.

- **aof_rewrite**: AOF 재작성을 위한 콜백 함수 포인터입니다(선택 사항). AOF 재작성 중에 메타데이터를 재구성하는 명령을 내보내기 위해 호출됩니다. 중요: AOF/RDB 지속성이 올바르게 동작하려면, 서버 시작 시 저장된 데이터를 로드할 때 메타데이터 클래스를 사용할 수 있도록 `RedisModule_OnLoad()`에서 등록해야 합니다.

- **defrag**: 활성 조각 모음을 위해 예약되어 있습니다. 아직 Redis가 호출하지 않으므로 NULL로 설정하세요.

- **mem_usage**: MEMORY USAGE 명령을 위해 예약되어 있습니다. 아직 Redis가 호출하지 않으므로 NULL로 설정하세요.

- **free_effort**: 지연 해제 작업량 추정을 위해 예약되어 있습니다. 아직 Redis가 호출하지 않으므로 NULL로 설정하세요.

모듈 메타데이터 클래스는 동시에 최대 7개까지 등록할 수 있습니다.

[`RedisModule_CreateKeyMetaClass()`](#redismodule_createkeymetaclass)가 `RedisModule_OnLoad()` 함수 밖이면서 서버 시작 시점도 아닌 때에 호출된 경우, `confPtr`가 NULL이거나 그 `version`이 유효하지 않은 경우, 같은 이름으로 등록된 메타데이터 클래스가 이미 있는 경우, 메타데이터 클래스 이름이나 metaver가 유효하지 않은 경우, 또는 빈 클래스 슬롯이 없는 경우 음수 값을 반환합니다. 그렇지 않으면 새 메타데이터 클래스가 Redis에 등록되고 `RedisModuleKeyMetaClassId` 타입의 참조가 반환됩니다. 하나의 모듈이 여러 메타데이터 클래스를 등록할 수 있으므로, 함수 호출자는 나중에 모듈 메타데이터 API에서 사용할 수 있도록 이 참조를 전역 변수에 저장해야 합니다. 예제 코드 조각:

```
 static RedisModuleKeyMetaClassId IndexMetaClass;

 int RedisModule_OnLoad(RedisModuleCtx *ctx) {
     // some code here ...
     IndexMetaClass = RedisModule_CreateKeyMetaClass(...);
 }
```

<span id="RedisModule_ReleaseKeyMetaClass"></span>

### `RedisModule_ReleaseKeyMetaClass`

```
int RedisModule_ReleaseKeyMetaClass(RedisModuleKeyMetaClassId id);
```

**사용 가능 버전:** 8.6.0

ID로 클래스를 해제합니다. 성공하면 1, 실패하면 0을 반환합니다.

<span id="RedisModule_SetKeyMeta"></span>

### `RedisModule_SetKeyMeta`

```
int RedisModule_SetKeyMeta(RedisModuleKeyMetaClassId id,
                           RedisModuleKey *key,
                           uint64_t metadata);
```

**사용 가능 버전:** 8.6.0

열린 키에 클래스 id의 메타데이터를 설정합니다. 메타데이터가 이미 첨부되어 있으면 덮어씁니다. 새 값을 설정하기 전에 기존의 포인터 기반 메타데이터를 가져와 해제하는 것은 호출자의 책임입니다.

<span id="RedisModule_GetKeyMeta"></span>

### `RedisModule_GetKeyMeta`

```
int RedisModule_GetKeyMeta(RedisModuleKeyMetaClassId id,
                           RedisModuleKey *key,
                           uint64_t *metadata);
```

**사용 가능 버전:** 8.6.0

열린 키에서 클래스 id의 메타데이터를 가져옵니다.

<span id="RedisModule_ResetDataset"></span>

### `RedisModule_ResetDataset`

```
void RedisModule_ResetDataset(int restart_aof, int async);
```

**사용 가능 버전:** 6.0.0

FLUSHALL과 비슷한 작업을 수행하고, 선택적으로 새 AOF 파일을 시작합니다(활성화된 경우). `restart_aof`가 true이면 이 호출을 트리거한 명령이 AOF 파일에 전파되지 않도록 해야 합니다. async를 true로 설정하면 백그라운드 스레드가 db 내용을 해제합니다.

<span id="RedisModule_DbSize"></span>

### `RedisModule_DbSize`

```
unsigned long long RedisModule_DbSize(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

현재 db의 키 개수를 반환합니다.

<span id="RedisModule_RandomKey"></span>

### `RedisModule_RandomKey`

```
RedisModuleString *RedisModule_RandomKey(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

임의 키의 이름을 반환하거나, 현재 db가 비어 있으면 NULL을 반환합니다.

<span id="RedisModule_GetKeyNameFromOptCtx"></span>

### `RedisModule_GetKeyNameFromOptCtx`

```
const RedisModuleString *RedisModule_GetKeyNameFromOptCtx(RedisModuleKeyOptCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 이름을 반환합니다.

<span id="RedisModule_GetToKeyNameFromOptCtx"></span>

### `RedisModule_GetToKeyNameFromOptCtx`

```
const RedisModuleString *RedisModule_GetToKeyNameFromOptCtx(RedisModuleKeyOptCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 대상 키의 이름을 반환합니다.

<span id="RedisModule_GetDbIdFromOptCtx"></span>

### `RedisModule_GetDbIdFromOptCtx`

```
int RedisModule_GetDbIdFromOptCtx(RedisModuleKeyOptCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 dbid를 반환합니다.

<span id="RedisModule_GetToDbIdFromOptCtx"></span>

### `RedisModule_GetToDbIdFromOptCtx`

```
int RedisModule_GetToDbIdFromOptCtx(RedisModuleKeyOptCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 대상 dbid를 반환합니다.

<span id="section-key-api-for-string-type"></span>

## String 타입용 키 API

문자열의 길이를 반환하는 [`RedisModule_ValueLength()`](#redismodule_valuelength)도 참고하세요.

<span id="RedisModule_StringSet"></span>

### `RedisModule_StringSet`

```
int RedisModule_StringSet(RedisModuleKey *key, RedisModuleString *str);
```

**사용 가능 버전:** 4.0.0

키가 쓰기용으로 열려 있으면 지정한 문자열 'str'을 키의 값으로 설정하고, 이전 값이 있으면 삭제합니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 키가 쓰기용으로 열려 있지 않거나 활성 이터레이터가 있으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_StringDMA"></span>

### `RedisModule_StringDMA`

```
char *RedisModule_StringDMA(RedisModuleKey *key, size_t *len, int mode);
```

**사용 가능 버전:** 4.0.0

키에 연결된 문자열 값을 DMA 접근용으로 준비하고, 포인터와 크기(참조로 전달)를 반환합니다. 사용자는 이를 통해 포인터로 문자열에 직접 접근해 그 자리에서 읽거나 수정할 수 있습니다.

'mode'는 다음 플래그를 비트 OR로 조합해 만듭니다.

```
REDISMODULE_READ -- Read access
REDISMODULE_WRITE -- Write access
```

쓰기용으로 DMA를 요청하지 않았다면 반환된 포인터는 읽기 전용으로만 접근해야 합니다.

오류(잘못된 타입)가 발생하면 NULL을 반환합니다.

DMA 접근 규칙:

1. 포인터를 얻은 순간부터 DMA 접근으로 문자열을 읽거나 수정하려는 동안에는 키에 쓰는 다른 함수를 호출하면 안 됩니다.

2. [`RedisModule_StringTruncate()`](#redismodule_stringtruncate)를 호출할 때마다, DMA 접근을 계속하려면 [`RedisModule_StringDMA()`](#redismodule_stringdma)를 다시 호출해 새 포인터와 길이를 얻어야 합니다.

3. 반환된 포인터가 NULL이 아니지만 길이가 0이면 어떤 바이트도 건드릴 수 없습니다(문자열이 비어 있거나 키 자체가 비어 있음). 따라서 문자열을 늘려야 한다면 [`RedisModule_StringTruncate()`](#redismodule_stringtruncate)를 호출한 다음 StringDMA()를 다시 호출해 포인터를 얻어야 합니다.

<span id="RedisModule_StringTruncate"></span>

### `RedisModule_StringTruncate`

```
int RedisModule_StringTruncate(RedisModuleKey *key, size_t newlen);
```

**사용 가능 버전:** 4.0.0

키가 쓰기용으로 열려 있고 문자열 타입이면 크기를 조정하며, 새 길이가 이전 길이보다 크면 0바이트로 채웁니다.

이 호출 뒤에 새 포인터로 DMA 접근을 계속하려면 [`RedisModule_StringDMA()`](#redismodule_stringdma)를 다시 호출해야 합니다.

이 함수는 성공하면 `REDISMODULE_OK`를, 오류가 발생하면 `REDISMODULE_ERR`를 반환합니다. 오류는 키가 쓰기용으로 열려 있지 않거나, 문자열이 아니거나, 512MB를 초과하는 크기 조정을 요청한 경우입니다.

키가 비어 있으면, 요청한 새 길이 값이 0이 아닌 한 새 문자열 값으로 문자열 키가 만들어집니다.

<span id="section-key-api-for-list-type"></span>

## List 타입용 키 API

많은 리스트 함수가 인덱스로 요소에 접근합니다. 리스트는 본질적으로 이중 연결 리스트이므로 인덱스로 요소에 접근하는 것은 일반적으로 O(N) 연산입니다. 그러나 요소에 순차적으로 접근하거나 서로 가까운 인덱스로 접근하면, 함수는 리스트의 양 끝이 아니라 이전 인덱스에서부터 인덱스를 찾도록 최적화되어 있습니다.

따라서 간단한 for 루프로 효율적으로 순회할 수 있습니다.

```
long n = RedisModule_ValueLength(key);
for (long i = 0; i < n; i++) {
    RedisModuleString *elem = RedisModule_ListGet(key, i);
    // Do stuff...
}
```

[`RedisModule_ListPop`](#redismodule_listpop), [`RedisModule_ListSet`](#redismodule_listset) 또는 [`RedisModule_ListInsert`](#redismodule_listinsert)를 사용해 리스트를 수정하면 내부 이터레이터가 무효화되므로, 다음 작업에서는 선형 탐색이 필요합니다.

키가 열려 있는 동안 [`RedisModule_Call()`](#redismodule_call) 등 다른 방법으로 리스트를 수정하면 내부 이터레이터가 혼란에 빠지며, 그렇게 수정한 뒤 키를 사용하면 문제가 생길 수 있습니다. 이 경우 키를 다시 열어야 합니다.

리스트의 길이를 반환하는 [`RedisModule_ValueLength()`](#redismodule_valuelength)도 참고하세요.

<span id="RedisModule_ListPush"></span>

### `RedisModule_ListPush`

```
int RedisModule_ListPush(RedisModuleKey *key,
                         int where,
                         RedisModuleString *ele);
```

**사용 가능 버전:** 4.0.0

'where' 인수(`REDISMODULE_LIST_HEAD` 또는 `REDISMODULE_LIST_TAIL`)에 따라 리스트의 머리나 꼬리에 요소를 푸시합니다. 키가 쓰기용으로 열린 빈 키를 가리키면 키가 만들어집니다. 성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key 또는 ele가 NULL인 경우
- ENOTSUP: 키가 리스트가 아닌 다른 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우

참고: Redis 7.0 이전에는 이 함수가 `errno`를 설정하지 않았습니다.

<span id="RedisModule_ListPop"></span>

### `RedisModule_ListPop`

```
RedisModuleString *RedisModule_ListPop(RedisModuleKey *key, int where);
```

**사용 가능 버전:** 4.0.0

리스트에서 요소를 팝하여 모듈 문자열 객체로 반환합니다. 사용자는 이 객체를 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리를 활성화해 해제해야 합니다. `where` 인수는 요소를 리스트의 시작에서 팝할지 끝에서 팝할지 지정합니다(`REDISMODULE_LIST_HEAD` 또는 `REDISMODULE_LIST_TAIL`). 실패하면 NULL을 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key가 NULL인 경우
- ENOTSUP: 키가 비어 있거나 리스트가 아닌 다른 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우

참고: Redis 7.0 이전에는 이 함수가 `errno`를 설정하지 않았습니다.

<span id="RedisModule_ListGet"></span>

### `RedisModule_ListGet`

```
RedisModuleString *RedisModule_ListGet(RedisModuleKey *key, long index);
```

**사용 가능 버전:** 7.0.0

LINDEX 명령처럼 `key`에 저장된 리스트에서 인덱스 `index`에 있는 요소를 반환합니다. 요소는 [`RedisModule_FreeString()`](#redismodule_freestring)이나 자동 메모리 관리를 사용해 해제해야 합니다.

인덱스는 0부터 시작하므로 0은 첫 번째 요소, 1은 두 번째 요소를 뜻하며 이후도 마찬가지입니다. 음수 인덱스를 사용하면 리스트의 꼬리부터 요소를 지정할 수 있습니다. 이때 -1은 마지막 요소, -2는 끝에서 두 번째 요소를 뜻하며 이후도 마찬가지입니다.

지정한 키와 인덱스에서 값을 찾지 못하면 NULL을 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key가 NULL인 경우
- ENOTSUP: 키가 리스트가 아닌 경우
- EBADF: 키가 읽기용으로 열려 있지 않은 경우
- EDOM: 인덱스가 리스트에서 유효한 인덱스가 아닌 경우

<span id="RedisModule_ListSet"></span>

### `RedisModule_ListSet`

```
int RedisModule_ListSet(RedisModuleKey *key,
                        long index,
                        RedisModuleString *value);
```

**사용 가능 버전:** 7.0.0

`key`에 저장된 리스트에서 인덱스 `index`에 있는 요소를 교체합니다.

인덱스는 0부터 시작하므로 0은 첫 번째 요소, 1은 두 번째 요소를 뜻하며 이후도 마찬가지입니다. 음수 인덱스를 사용하면 리스트의 꼬리부터 요소를 지정할 수 있습니다. 이때 -1은 마지막 요소, -2는 끝에서 두 번째 요소를 뜻하며 이후도 마찬가지입니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key 또는 value가 NULL인 경우
- ENOTSUP: 키가 리스트가 아닌 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우
- EDOM: 인덱스가 리스트에서 유효한 인덱스가 아닌 경우

<span id="RedisModule_ListInsert"></span>

### `RedisModule_ListInsert`

```
int RedisModule_ListInsert(RedisModuleKey *key,
                           long index,
                           RedisModuleString *value);
```

**사용 가능 버전:** 7.0.0

지정한 인덱스에 요소를 삽입합니다.

인덱스는 0부터 시작하므로 0은 첫 번째 요소, 1은 두 번째 요소를 뜻하며 이후도 마찬가지입니다. 음수 인덱스를 사용하면 리스트의 꼬리부터 요소를 지정할 수 있습니다. 이때 -1은 마지막 요소, -2는 끝에서 두 번째 요소를 뜻하며 이후도 마찬가지입니다. 인덱스는 요소를 삽입한 뒤의 인덱스입니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key 또는 value가 NULL인 경우
- ENOTSUP: 키가 리스트가 아닌 다른 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우
- EDOM: 인덱스가 리스트에서 유효한 인덱스가 아닌 경우

<span id="RedisModule_ListDelete"></span>

### `RedisModule_ListDelete`

```
int RedisModule_ListDelete(RedisModuleKey *key, long index);
```

**사용 가능 버전:** 7.0.0

지정한 인덱스의 요소를 제거합니다. 인덱스는 0부터 시작합니다. 리스트의 끝에서부터 세는 음수 인덱스도 사용할 수 있습니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key 또는 value가 NULL인 경우
- ENOTSUP: 키가 리스트가 아닌 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우
- EDOM: 인덱스가 리스트에서 유효한 인덱스가 아닌 경우

<span id="section-key-api-for-sorted-set-type"></span>

## Sorted Set 타입용 키 API

정렬 집합의 길이를 반환하는 [`RedisModule_ValueLength()`](#redismodule_valuelength)도 참고하세요.

<span id="RedisModule_ZsetAdd"></span>

### `RedisModule_ZsetAdd`

```
int RedisModule_ZsetAdd(RedisModuleKey *key,
                        double score,
                        RedisModuleString *ele,
                        int *flagsptr);
```

**사용 가능 버전:** 4.0.0

지정한 'score'로 정렬 집합에 새 요소를 추가합니다. 요소가 이미 존재하면 점수를 업데이트합니다.

키가 쓰기용으로 설정된, 열려 있는 빈 키이면 값에 새 정렬 집합이 만들어집니다.

포인터를 통해 함수에 추가 플래그를 전달할 수 있습니다. 플래그는 입력을 받는 데에도, 함수가 반환될 때 상태를 전달하는 데에도 사용됩니다. 특별한 플래그를 사용하지 않으면 'flagsptr'은 NULL이어도 됩니다.

입력 플래그는 다음과 같습니다.

```
REDISMODULE_ZADD_XX: Element must already exist. Do nothing otherwise.
REDISMODULE_ZADD_NX: Element must not exist. Do nothing otherwise.
REDISMODULE_ZADD_GT: If element exists, new score must be greater than the current score. 
                     Do nothing otherwise. Can optionally be combined with XX.
REDISMODULE_ZADD_LT: If element exists, new score must be less than the current score.
                     Do nothing otherwise. Can optionally be combined with XX.
```

출력 플래그는 다음과 같습니다.

```
REDISMODULE_ZADD_ADDED: The new element was added to the sorted set.
REDISMODULE_ZADD_UPDATED: The score of the element was updated.
REDISMODULE_ZADD_NOP: No operation was performed because XX or NX flags.
```

성공하면 함수가 `REDISMODULE_OK`를 반환합니다. 다음 오류가 발생하면 `REDISMODULE_ERR`를 반환합니다.

- 키가 쓰기용으로 열려 있지 않은 경우
- 키의 타입이 잘못된 경우
- 'score' double 값이 숫자가 아닌(NaN) 경우

<span id="RedisModule_ZsetIncrby"></span>

### `RedisModule_ZsetIncrby`

```
int RedisModule_ZsetIncrby(RedisModuleKey *key,
                           double score,
                           RedisModuleString *ele,
                           int *flagsptr,
                           double *newscore);
```

**사용 가능 버전:** 4.0.0

이 함수는 [`RedisModule_ZsetAdd()`](#redismodule_zsetadd)와 똑같이 동작하지만, 새 점수를 설정하는 대신 기존 요소의 점수를 증가시킵니다. 요소가 아직 존재하지 않으면 이전 점수를 0으로 간주하고 추가합니다.

입력 및 출력 플래그와 반환값의 의미는 완전히 같습니다. 다만 이 함수는 'score'가 유효한 double 숫자이더라도 기존 점수에 더한 결과가 NaN(숫자가 아님)이 되면 `REDISMODULE_ERR`를 반환한다는 점만 다릅니다.

이 함수에는 추가 필드 'newscore'가 있습니다. NULL이 아니고 오류가 반환되지 않으면 증가 후 요소의 새 점수로 채워집니다.

<span id="RedisModule_ZsetRem"></span>

### `RedisModule_ZsetRem`

```
int RedisModule_ZsetRem(RedisModuleKey *key,
                        RedisModuleString *ele,
                        int *deleted);
```

**사용 가능 버전:** 4.0.0

정렬 집합에서 지정한 요소를 제거합니다. 이 함수는 성공하면 `REDISMODULE_OK`를 반환하고, 다음 조건 중 하나에 해당하면 `REDISMODULE_ERR`를 반환합니다.

- 키가 쓰기용으로 열려 있지 않은 경우
- 키의 타입이 잘못된 경우

반환값은 요소가 (존재했기 때문에) 실제로 제거되었는지를 나타내지 않으며, 함수가 성공적으로 실행되었는지만 나타냅니다.

요소가 제거되었는지 알려면 추가 인수 'deleted'를 전달해야 합니다. 이 인수는 참조로 전달된 정수를 작업 결과에 따라 1 또는 0으로 설정합니다. 호출자가 요소가 실제로 제거되었는지 알 필요가 없으면 'deleted' 인수는 NULL이어도 됩니다.

빈 키는 아무 작업도 하지 않는 방식으로 올바르게 처리됩니다.

<span id="RedisModule_ZsetScore"></span>

### `RedisModule_ZsetScore`

```
int RedisModule_ZsetScore(RedisModuleKey *key,
                          RedisModuleString *ele,
                          double *score);
```

**사용 가능 버전:** 4.0.0

성공하면 정렬 집합 요소 'ele'에 연결된 double 점수를 가져오고 `REDISMODULE_OK`를 반환합니다. 그렇지 않으면 다음 조건 중 하나에 해당함을 알리기 위해 `REDISMODULE_ERR`를 반환합니다.

- 정렬 집합에 해당 요소 'ele'가 없는 경우
- 키가 정렬 집합이 아닌 경우
- 키가 열려 있는 빈 키인 경우

<span id="section-key-api-for-sorted-set-iterator"></span>

## Sorted Set 이터레이터용 키 API

<span id="RedisModule_ZsetRangeStop"></span>

### `RedisModule_ZsetRangeStop`

```
void RedisModule_ZsetRangeStop(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

정렬 집합 순회를 중지합니다.

<span id="RedisModule_ZsetRangeEndReached"></span>

### `RedisModule_ZsetRangeEndReached`

```
int RedisModule_ZsetRangeEndReached(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

순회의 끝을 알리는 "범위의 끝(End of range)" 플래그 값을 반환합니다.

<span id="RedisModule_ZsetFirstInScoreRange"></span>

### `RedisModule_ZsetFirstInScoreRange`

```
int RedisModule_ZsetFirstInScoreRange(RedisModuleKey *key,
                                      double min,
                                      double max,
                                      int minex,
                                      int maxex);
```

**사용 가능 버전:** 4.0.0

지정한 범위의 첫 번째 요소를 찾아가는 정렬 집합 이터레이터를 설정합니다. 이터레이터가 올바르게 초기화되면 `REDISMODULE_OK`를 반환하고, 그렇지 않고 다음 조건에 해당하면 `REDISMODULE_ERR`를 반환합니다.

1. 키에 저장된 값이 정렬 집합이 아니거나 키가 비어 있는 경우

범위는 두 double 값 'min'과 'max'에 따라 지정됩니다. 다음 두 매크로를 사용하면 둘 다 무한대로 지정할 수 있습니다.

- `REDISMODULE_POSITIVE_INFINITE`: 양의 무한대 값
- `REDISMODULE_NEGATIVE_INFINITE`: 음의 무한대 값

'minex'와 'maxex' 매개변수가 true이면 각각 최솟값과 최댓값을 포함하지 않는(배타적) 범위를 설정합니다. 그렇지 않으면 포함합니다.

<span id="RedisModule_ZsetLastInScoreRange"></span>

### `RedisModule_ZsetLastInScoreRange`

```
int RedisModule_ZsetLastInScoreRange(RedisModuleKey *key,
                                     double min,
                                     double max,
                                     int minex,
                                     int maxex);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_ZsetFirstInScoreRange()`](#redismodule_zsetfirstinscorerange)와 똑같지만, 범위의 마지막 요소를 순회의 시작으로 선택합니다.

<span id="RedisModule_ZsetFirstInLexRange"></span>

### `RedisModule_ZsetFirstInLexRange`

```
int RedisModule_ZsetFirstInLexRange(RedisModuleKey *key,
                                    RedisModuleString *min,
                                    RedisModuleString *max);
```

**사용 가능 버전:** 4.0.0

지정한 사전순 범위의 첫 번째 요소를 찾아가는 정렬 집합 이터레이터를 설정합니다. 이터레이터가 올바르게 초기화되면 `REDISMODULE_OK`를 반환하고, 그렇지 않고 다음 조건에 해당하면 `REDISMODULE_ERR`를 반환합니다.

1. 키에 저장된 값이 정렬 집합이 아니거나 키가 비어 있는 경우
2. 사전순 범위 'min'과 'max'의 형식이 유효하지 않은 경우

'min'과 'max'는 ZRANGEBYLEX 명령에 전달하는 매개변수와 같은 형식의 두 `RedisModuleString` 객체로 제공해야 합니다. 이 함수는 객체의 소유권을 갖지 않으므로 이터레이터를 설정한 뒤 바로 해제할 수 있습니다.

<span id="RedisModule_ZsetLastInLexRange"></span>

### `RedisModule_ZsetLastInLexRange`

```
int RedisModule_ZsetLastInLexRange(RedisModuleKey *key,
                                   RedisModuleString *min,
                                   RedisModuleString *max);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_ZsetFirstInLexRange()`](#redismodule_zsetfirstinlexrange)와 똑같지만, 범위의 마지막 요소를 순회의 시작으로 선택합니다.

<span id="RedisModule_ZsetRangeCurrentElement"></span>

### `RedisModule_ZsetRangeCurrentElement`

```
RedisModuleString *RedisModule_ZsetRangeCurrentElement(RedisModuleKey *key,
                                                       double *score);
```

**사용 가능 버전:** 4.0.0

활성 정렬 집합 이터레이터의 현재 정렬 집합 요소를 반환합니다. 이터레이터에 지정된 범위에 요소가 하나도 없으면 NULL을 반환합니다.

<span id="RedisModule_ZsetRangeNext"></span>

### `RedisModule_ZsetRangeNext`

```
int RedisModule_ZsetRangeNext(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

정렬 집합 이터레이터의 다음 요소로 이동합니다. 다음 요소가 있었으면 1을, 이미 마지막 요소에 있거나 범위에 항목이 전혀 없으면 0을 반환합니다.

<span id="RedisModule_ZsetRangePrev"></span>

### `RedisModule_ZsetRangePrev`

```
int RedisModule_ZsetRangePrev(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

정렬 집합 이터레이터의 이전 요소로 이동합니다. 이전 요소가 있었으면 1을, 이미 첫 번째 요소에 있거나 범위에 항목이 전혀 없으면 0을 반환합니다.

<span id="section-key-api-for-hash-type"></span>

## Hash 타입용 키 API

해시의 필드 개수를 반환하는 [`RedisModule_ValueLength()`](#redismodule_valuelength)도 참고하세요.

<span id="RedisModule_HashSet"></span>

### `RedisModule_HashSet`

```
int RedisModule_HashSet(RedisModuleKey *key, int flags, ...);
```

**사용 가능 버전:** 4.0.0

지정한 해시 필드를 지정한 값으로 설정합니다. 키가 쓰기용으로 열린 빈 키이면, 지정한 필드를 설정할 수 있도록 빈 해시 값으로 키가 만들어집니다.

이 함수는 가변 인수 함수이며, 사용자는 필드 이름과 값의 쌍을 모두 `RedisModuleString` 포인터로 지정해야 합니다(CFIELD 옵션을 설정한 경우는 예외이며 뒤에서 설명함). 필드/값 포인터 쌍의 끝에는 가변 인수 함수에서 인수의 끝을 알리기 위해 마지막 인수로 NULL을 지정해야 합니다.

해시 argv[1]을 값 argv[2]로 설정하는 예:

```
 RedisModule_HashSet(key,REDISMODULE_HASH_NONE,argv[1],argv[2],NULL);
```

필드를 지정된 값 `REDISMODULE_HASH_DELETE`로 설정하면 이 함수로 필드를 (존재하는 경우) 삭제할 수도 있습니다.

```
 RedisModule_HashSet(key,REDISMODULE_HASH_NONE,argv[1],
                     REDISMODULE_HASH_DELETE,NULL);
```

명령의 동작은 지정한 플래그에 따라 달라지며, 특별한 동작이 필요 없으면 `REDISMODULE_HASH_NONE`으로 설정할 수 있습니다.

```
REDISMODULE_HASH_NX: The operation is performed only if the field was not
                     already existing in the hash.
REDISMODULE_HASH_XX: The operation is performed only if the field was
                     already existing, so that a new value could be
                     associated to an existing filed, but no new fields
                     are created.
REDISMODULE_HASH_CFIELDS: The field names passed are null terminated C
                          strings instead of RedisModuleString objects.
REDISMODULE_HASH_COUNT_ALL: Include the number of inserted fields in the
                            returned number, in addition to the number of
                            updated and deleted fields. (Added in Redis
                            6.2.)
```

NX를 지정하지 않으면 명령이 이전 필드 값을 새 값으로 덮어씁니다.

`REDISMODULE_HASH_CFIELDS`를 사용하면 필드 이름을 일반 C 문자열로 전달합니다. 예를 들어 필드 "foo"를 삭제하려면 다음 코드를 사용할 수 있습니다.

```
 RedisModule_HashSet(key,REDISMODULE_HASH_CFIELDS,"foo",
                     REDISMODULE_HASH_DELETE,NULL);
```

반환값:

호출 전에 해시에 존재하던 필드 중 업데이트되었거나(이전 값이 새 값으로 교체됨) 삭제된 필드의 개수입니다. `REDISMODULE_HASH_COUNT_ALL` 플래그를 설정하면 이전에 해시에 없다가 새로 삽입된 필드도 셉니다.

반환값이 0이면 `errno`가 다음과 같이 설정됩니다(Redis 6.2부터).

- EINVAL: 알 수 없는 플래그가 설정되어 있거나 key가 NULL인 경우
- ENOTSUP: 키가 Hash가 아닌 값에 연결된 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우
- ENOENT: 위의 반환값에서 설명한 대로 센 필드가 없는 경우. 실제로는 오류가 아닙니다. 모든 필드가 방금 만들어졌고 `COUNT_ALL` 플래그가 설정되지 않았거나, NX 및 XX 플래그 때문에 변경이 보류된 경우 반환값이 0일 수 있습니다.

주의: 이 함수의 반환값 의미는 Redis 6.2와 이전 버전 사이에 크게 다릅니다. 이 함수를 사용하는 모듈은 Redis 버전을 확인하고 그에 맞게 처리해야 합니다.

<span id="RedisModule_HashGet"></span>

### `RedisModule_HashGet`

```
int RedisModule_HashGet(RedisModuleKey *key, int flags, ...);
```

**사용 가능 버전:** 4.0.0

해시 값에서 필드를 가져옵니다. 이 함수는 가변 개수의 인수로 호출하며, 필드 이름(`RedisModuleString` 포인터)과 `RedisModuleString` 포인터에 대한 포인터를 번갈아 전달합니다. 후자는 필드가 존재하면 필드의 값으로, 존재하지 않으면 NULL로 설정됩니다. 필드/값 포인터 쌍의 끝에는 가변 인수 함수에서 인수의 끝을 알리기 위해 마지막 인수로 NULL을 지정해야 합니다.

사용 예는 다음과 같습니다.

```
 RedisModuleString *first, *second;
 RedisModule_HashGet(mykey,REDISMODULE_HASH_NONE,argv[1],&first,
                     argv[2],&second,NULL);
```

[`RedisModule_HashSet()`](#redismodule_hashset)과 마찬가지로 `REDISMODULE_HASH_NONE`이 아닌 플래그를 전달해 명령의 동작을 지정할 수 있습니다.

`REDISMODULE_HASH_CFIELDS`: 필드 이름을 null로 끝나는 C 문자열로 전달합니다.

`REDISMODULE_HASH_EXISTS`: `RedisModuleString` 포인터에 대한 포인터를 받아 필드의 값을 설정하는 대신, 필드가 존재하는지만 보고하며 각 쌍의 두 번째 요소로 정수 포인터를 받습니다.

`REDISMODULE_HASH_EXPIRE_TIME`: 해시에 있는 필드의 만료 시간을 가져옵니다. 이 함수는 각 쌍의 두 번째 요소로 `mstime_t` 포인터를 받습니다. 필드가 존재하지 않거나 만료가 없으면 값이 `REDISMODULE_NO_EXPIRE`로 설정됩니다. 이 플래그는 `REDISMODULE_HASH_EXISTS`와 함께 사용하면 안 됩니다.

`REDISMODULE_HASH_CFIELDS` 예:

```
 RedisModuleString *username, *hashedpass;
 RedisModule_HashGet(mykey,REDISMODULE_HASH_CFIELDS,"username",&username,"hp",&hashedpass, NULL);
```

`REDISMODULE_HASH_EXISTS` 예:

```
 int exists;
 RedisModule_HashGet(mykey,REDISMODULE_HASH_EXISTS,"username",&exists,NULL);
```

`REDISMODULE_HASH_EXPIRE_TIME` 예:

```
 mstime_t hpExpireTime; 
 RedisModule_HashGet(mykey,REDISMODULE_HASH_EXPIRE_TIME,"hp",&hpExpireTime,NULL);
```

이 함수는 성공하면 `REDISMODULE_OK`를 반환하고, 키가 해시 값이 아니면 `REDISMODULE_ERR`를 반환합니다.

메모리 관리:

반환된 `RedisModuleString` 객체는 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화해 해제해야 합니다.

<span id="RedisModule_HashFieldMinExpire"></span>

### `RedisModule_HashFieldMinExpire`

```
mstime_t RedisModule_HashFieldMinExpire(RedisModuleKey *key);
```

**사용 가능 버전:** 8.0.0

해시에 있는 필드의 최소 만료 시간을 가져옵니다.

반환:

- 만료가 설정된 필드가 하나 이상 있으면 해시 필드의 최소 만료 시간(밀리초)
- 만료가 설정된 필드가 없거나 키가 해시가 아니면 `REDISMODULE_NO_EXPIRE`

<span id="section-key-api-for-stream-type"></span>

## Stream 타입용 키 API

스트림에 대한 소개는 [https://redis.io/docs/latest/develop/data-types/streams/](https://redis.io/docs/latest/develop/data-types/streams/)를 참고하세요.

스트림 함수에서 사용하는 `RedisModuleStreamID` 타입은 64비트 필드 두 개가 있는 구조체이며 다음과 같이 정의됩니다.

```
typedef struct RedisModuleStreamID {
    uint64_t ms;
    uint64_t seq;
} RedisModuleStreamID;
```

스트림의 길이를 반환하는 [`RedisModule_ValueLength()`](#redismodule_valuelength)와 변환 함수 [`RedisModule_StringToStreamID()`](#redismodule_stringtostreamid) 및 [`RedisModule_CreateStringFromStreamID()`](#redismodule_createstringfromstreamid)도 참고하세요.

<span id="RedisModule_StreamAdd"></span>

### `RedisModule_StreamAdd`

```
int RedisModule_StreamAdd(RedisModuleKey *key,
                          int flags,
                          RedisModuleStreamID *id,
                          RedisModuleString **argv,
                          long numfields);
```

**사용 가능 버전:** 6.2.0

스트림에 항목을 추가합니다. 트리밍 없는 XADD와 같습니다.

- `key`: 스트림이 저장되어 있는(또는 저장될) 키
- `flags`: 다음으로 이루어진 비트 필드

    - `REDISMODULE_STREAM_ADD_AUTOID`: XADD 명령의 `*`처럼 스트림 ID를 자동으로 할당합니다.

- `id`: `AUTOID` 플래그가 설정되어 있으면 할당된 ID가 여기에 반환됩니다. `AUTOID`가 설정되어 있고 ID를 받을 필요가 없으면 NULL이어도 됩니다. `AUTOID`가 설정되어 있지 않으면 요청하는 ID입니다.
- `argv`: 필드와 값을 담은 `numfields * 2` 크기의 배열에 대한 포인터
- `numfields`: `argv`에 있는 필드-값 쌍의 개수

항목이 추가되면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: 유효하지 않은 인수로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키는 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우
- EDOM: 지정한 ID가 0-0이거나 스트림에 있는 다른 모든 ID보다 크지 않은 경우(AUTOID 플래그가 설정되지 않았을 때만)
- EFBIG: 스트림이 가능한 마지막 ID에 도달한 경우
- ERANGE: 요소가 너무 커서 저장할 수 없는 경우

<span id="RedisModule_StreamDelete"></span>

### `RedisModule_StreamDelete`

```
int RedisModule_StreamDelete(RedisModuleKey *key, RedisModuleStreamID *id);
```

**사용 가능 버전:** 6.2.0

스트림에서 항목을 삭제합니다.

- `key`: 쓰기용으로 열려 있고 스트림 이터레이터가 시작되지 않은 키
- `id`: 삭제할 항목의 스트림 ID

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: 유효하지 않은 인수로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키거나 키가 비어 있는 경우
- EBADF: 키가 쓰기용으로 열려 있지 않거나 스트림 이터레이터가 키에 연결되어 있는 경우
- ENOENT: 지정한 스트림 ID를 가진 항목이 없는 경우

스트림 이터레이터로 순회하면서 현재 항목을 삭제하려면 [`RedisModule_StreamIteratorDelete()`](#redismodule_streamiteratordelete)도 참고하세요.

<span id="RedisModule_StreamIteratorStart"></span>

### `RedisModule_StreamIteratorStart`

```
int RedisModule_StreamIteratorStart(RedisModuleKey *key,
                                    int flags,
                                    RedisModuleStreamID *start,
                                    RedisModuleStreamID *end);
```

**사용 가능 버전:** 6.2.0

스트림 이터레이터를 설정합니다.

- `key`: [`RedisModule_OpenKey()`](#redismodule_openkey)를 사용해 읽기용으로 연 스트림 키
- `flags`:

    - `REDISMODULE_STREAM_ITERATOR_EXCLUSIVE`: 순회하는 범위에 `start`와 `end`를 포함하지 않습니다.
    - `REDISMODULE_STREAM_ITERATOR_REVERSE`: 범위의 `end`부터 시작해 역순으로 순회합니다.

- `start`: 범위의 하한입니다. 스트림의 시작을 지정하려면 NULL을 사용합니다.
- `end`: 범위의 상한입니다. 스트림의 끝을 지정하려면 NULL을 사용합니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: 유효하지 않은 인수로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키거나 키가 비어 있는 경우
- EBADF: 키가 쓰기용으로 열려 있지 않거나 스트림 이터레이터가 이미 키에 연결되어 있는 경우
- EDOM: `start` 또는 `end`가 유효한 범위를 벗어난 경우

성공하면 `REDISMODULE_OK`를 반환하고, 키가 스트림을 가리키지 않거나 유효하지 않은 인수가 제공되면 `REDISMODULE_ERR`를 반환합니다.

스트림 ID는 [`RedisModule_StreamIteratorNextID()`](#redismodule_streamiteratornextid)로 가져오고, 각 스트림 ID의 필드와 값은 [`RedisModule_StreamIteratorNextField()`](#redismodule_streamiteratornextfield)로 가져옵니다. 이터레이터는 [`RedisModule_StreamIteratorStop()`](#redismodule_streamiteratorstop)을 호출해 해제합니다.

예(오류 처리 생략):

```
RedisModule_StreamIteratorStart(key, 0, startid_ptr, endid_ptr);
RedisModuleStreamID id;
long numfields;
while (RedisModule_StreamIteratorNextID(key, &id, &numfields) ==
       REDISMODULE_OK) {
    RedisModuleString *field, *value;
    while (RedisModule_StreamIteratorNextField(key, &field, &value) ==
           REDISMODULE_OK) {
        //
        // ... Do stuff ...
        //
        RedisModule_FreeString(ctx, field);
        RedisModule_FreeString(ctx, value);
    }
}
RedisModule_StreamIteratorStop(key);
```

<span id="RedisModule_StreamIteratorStop"></span>

### `RedisModule_StreamIteratorStop`

```
int RedisModule_StreamIteratorStop(RedisModuleKey *key);
```

**사용 가능 버전:** 6.2.0

[`RedisModule_StreamIteratorStart()`](#redismodule_streamiteratorstart)로 만든 스트림 이터레이터를 중지하고 메모리를 회수합니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: NULL 키로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키거나 키가 비어 있는 경우
- EBADF: 키가 쓰기용으로 열려 있지 않거나 키에 연결된 스트림 이터레이터가 없는 경우

<span id="RedisModule_StreamIteratorNextID"></span>

### `RedisModule_StreamIteratorNextID`

```
int RedisModule_StreamIteratorNextID(RedisModuleKey *key,
                                     RedisModuleStreamID *id,
                                     long *numfields);
```

**사용 가능 버전:** 6.2.0

다음 스트림 항목을 찾아 스트림 ID와 필드 개수를 반환합니다.

- `key`: [`RedisModule_StreamIteratorStart()`](#redismodule_streamiteratorstart)로 스트림 이터레이터를 시작한 키
- `id`: 반환되는 스트림 ID입니다. 필요 없으면 NULL을 사용합니다.
- `numfields`: 찾은 스트림 항목의 필드 개수입니다. 필요 없으면 NULL을 사용합니다.

항목을 찾으면 `REDISMODULE_OK`를 반환하고 `*id`와 `*numfields`를 설정합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: NULL 키로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키거나 키가 비어 있는 경우
- EBADF: 키에 연결된 스트림 이터레이터가 없는 경우
- ENOENT: 이터레이터의 범위에 더 이상 항목이 없는 경우

실제로는 [`RedisModule_StreamIteratorNextID()`](#redismodule_streamiteratornextid)를 [`RedisModule_StreamIteratorStart()`](#redismodule_streamiteratorstart) 호출이 성공한 뒤 같은 키로 호출했다면, 반환값 `REDISMODULE_ERR`는 더 이상 항목이 없다는 뜻이라고 가정해도 안전합니다.

필드와 값을 가져오려면 [`RedisModule_StreamIteratorNextField()`](#redismodule_streamiteratornextfield)를 사용하세요. [`RedisModule_StreamIteratorStart()`](#redismodule_streamiteratorstart)의 예제를 참고하세요.

<span id="RedisModule_StreamIteratorNextField"></span>

### `RedisModule_StreamIteratorNextField`

```
int RedisModule_StreamIteratorNextField(RedisModuleKey *key,
                                        RedisModuleString **field_ptr,
                                        RedisModuleString **value_ptr);
```

**사용 가능 버전:** 6.2.0

스트림 순회에서 현재 스트림 ID의 다음 필드와 해당 값을 가져옵니다. 각 필드-값 쌍을 가져오려면 [`RedisModule_StreamIteratorNextID()`](#redismodule_streamiteratornextid)를 호출한 뒤 이 함수를 반복해서 호출해야 합니다.

- `key`: 스트림 이터레이터를 시작한 키
- `field_ptr`: 필드가 반환되는 곳
- `value_ptr`: 값이 반환되는 곳

`REDISMODULE_OK`를 반환하고 `*field_ptr`과 `*value_ptr`이 새로 할당된 `RedisModuleString` 객체를 가리키게 합니다. 자동 메모리가 활성화되어 있으면 콜백이 끝날 때 문자열 객체가 자동으로 해제됩니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: NULL 키로 호출한 경우
- ENOTSUP: 키가 스트림이 아닌 타입의 값을 가리키거나 키가 비어 있는 경우
- EBADF: 키에 연결된 스트림 이터레이터가 없는 경우
- ENOENT: 현재 스트림 항목에 더 이상 필드가 없는 경우

실제로는 [`RedisModule_StreamIteratorNextField()`](#redismodule_streamiteratornextfield)를 [`RedisModule_StreamIteratorNextID()`](#redismodule_streamiteratornextid) 호출이 성공한 뒤 같은 키로 호출했다면, 반환값 `REDISMODULE_ERR`는 더 이상 필드가 없다는 뜻이라고 가정해도 안전합니다.

[`RedisModule_StreamIteratorStart()`](#redismodule_streamiteratorstart)의 예제를 참고하세요.

<span id="RedisModule_StreamIteratorDelete"></span>

### `RedisModule_StreamIteratorDelete`

```
int RedisModule_StreamIteratorDelete(RedisModuleKey *key);
```

**사용 가능 버전:** 6.2.0

순회하는 동안 현재 스트림 항목을 삭제합니다.

이 함수는 [`RedisModule_StreamIteratorNextID()`](#redismodule_streamiteratornextid)를 호출한 뒤나 [`RedisModule_StreamIteratorNextField()`](#redismodule_streamiteratornextfield)를 몇 번이든 호출한 뒤에 호출할 수 있습니다.

성공하면 `REDISMODULE_OK`를 반환합니다. 실패하면 `REDISMODULE_ERR`를 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: key가 NULL인 경우
- ENOTSUP: 키가 비어 있거나 스트림이 아닌 다른 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않거나 이터레이터가 시작되지 않은 경우
- ENOENT: 이터레이터에 현재 스트림 항목이 없는 경우

<span id="RedisModule_StreamTrimByLength"></span>

### `RedisModule_StreamTrimByLength`

```
long long RedisModule_StreamTrimByLength(RedisModuleKey *key,
                                         int flags,
                                         long long length);
```

**사용 가능 버전:** 6.2.0

MAXLEN을 사용한 XTRIM과 비슷하게 길이를 기준으로 스트림을 트리밍합니다.

- `key`: 쓰기용으로 열린 키
- `flags`: 다음으로 이루어진 비트 필드

    - `REDISMODULE_STREAM_TRIM_APPROX`: `~`를 사용한 XTRIM처럼, 성능이 향상된다면 덜 트리밍합니다.

- `length`: 트리밍한 뒤 유지할 스트림 항목의 개수

삭제된 항목의 개수를 반환합니다. 실패하면 음수 값을 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: 유효하지 않은 인수로 호출한 경우
- ENOTSUP: 키가 비어 있거나 스트림이 아닌 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우

<span id="RedisModule_StreamTrimByID"></span>

### `RedisModule_StreamTrimByID`

```
long long RedisModule_StreamTrimByID(RedisModuleKey *key,
                                     int flags,
                                     RedisModuleStreamID *id);
```

**사용 가능 버전:** 6.2.0

MINID를 사용한 XTRIM과 비슷하게 ID를 기준으로 스트림을 트리밍합니다.

- `key`: 쓰기용으로 열린 키
- `flags`: 다음으로 이루어진 비트 필드

    - `REDISMODULE_STREAM_TRIM_APPROX`: `~`를 사용한 XTRIM처럼, 성능이 향상된다면 덜 트리밍합니다.

- `id`: 트리밍한 뒤 유지할 가장 작은 스트림 ID

삭제된 항목의 개수를 반환합니다. 실패하면 음수 값을 반환하고 `errno`를 다음과 같이 설정합니다.

- EINVAL: 유효하지 않은 인수로 호출한 경우
- ENOTSUP: 키가 비어 있거나 스트림이 아닌 타입인 경우
- EBADF: 키가 쓰기용으로 열려 있지 않은 경우

<span id="section-calling-redis-commands-from-modules"></span>

## 모듈에서 Redis 명령 호출하기

[`RedisModule_Call()`](#redismodule_call)은 Redis에 명령을 보냅니다. 나머지 함수는 응답을 처리합니다.

<span id="RedisModule_FreeCallReply"></span>

### `RedisModule_FreeCallReply`

```
void RedisModule_FreeCallReply(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

Call 응답을 해제하고, 배열이면 그 안에 포함된 모든 중첩 응답도 해제합니다.

<span id="RedisModule_CallReplyType"></span>

### `RedisModule_CallReplyType`

```
int RedisModule_CallReplyType(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

응답 타입을 다음 중 하나로 반환합니다.

- `REDISMODULE_REPLY_UNKNOWN`
- `REDISMODULE_REPLY_STRING`
- `REDISMODULE_REPLY_ERROR`
- `REDISMODULE_REPLY_INTEGER`
- `REDISMODULE_REPLY_ARRAY`
- `REDISMODULE_REPLY_NULL`
- `REDISMODULE_REPLY_MAP`
- `REDISMODULE_REPLY_SET`
- `REDISMODULE_REPLY_BOOL`
- `REDISMODULE_REPLY_DOUBLE`
- `REDISMODULE_REPLY_BIG_NUMBER`
- `REDISMODULE_REPLY_VERBATIM_STRING`
- `REDISMODULE_REPLY_ATTRIBUTE`
- `REDISMODULE_REPLY_PROMISE`

<span id="RedisModule_CallReplyLength"></span>

### `RedisModule_CallReplyLength`

```
size_t RedisModule_CallReplyLength(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

해당하는 경우 응답 타입의 길이를 반환합니다.

<span id="RedisModule_CallReplyArrayElement"></span>

### `RedisModule_CallReplyArrayElement`

```
RedisModuleCallReply *RedisModule_CallReplyArrayElement(RedisModuleCallReply *reply,
                                                        size_t idx);
```

**사용 가능 버전:** 4.0.0

배열 응답의 'idx'번째 중첩 호출 응답 요소를 반환합니다. 응답 타입이 잘못되었거나 인덱스가 범위를 벗어나면 NULL을 반환합니다.

<span id="RedisModule_CallReplyInteger"></span>

### `RedisModule_CallReplyInteger`

```
long long RedisModule_CallReplyInteger(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

정수 응답의 `long long` 값을 반환합니다.

<span id="RedisModule_CallReplyDouble"></span>

### `RedisModule_CallReplyDouble`

```
double RedisModule_CallReplyDouble(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 7.0.0

double 응답의 double 값을 반환합니다.

<span id="RedisModule_CallReplyBigNumber"></span>

### `RedisModule_CallReplyBigNumber`

```
const char *RedisModule_CallReplyBigNumber(RedisModuleCallReply *reply,
                                           size_t *len);
```

**사용 가능 버전:** 7.0.0

big number 응답의 big number 값을 반환합니다.

<span id="RedisModule_CallReplyVerbatim"></span>

### `RedisModule_CallReplyVerbatim`

```
const char *RedisModule_CallReplyVerbatim(RedisModuleCallReply *reply,
                                          size_t *len,
                                          const char **format);
```

**사용 가능 버전:** 7.0.0

verbatim string 응답의 값을 반환합니다. 선택 사항인 출력 인수를 지정하면 verbatim 응답의 형식을 얻을 수 있습니다.

<span id="RedisModule_CallReplyBool"></span>

### `RedisModule_CallReplyBool`

```
int RedisModule_CallReplyBool(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 7.0.0

불리언 응답의 불리언 값을 반환합니다.

<span id="RedisModule_CallReplySetElement"></span>

### `RedisModule_CallReplySetElement`

```
RedisModuleCallReply *RedisModule_CallReplySetElement(RedisModuleCallReply *reply,
                                                      size_t idx);
```

**사용 가능 버전:** 7.0.0

집합 응답의 'idx'번째 중첩 호출 응답 요소를 반환합니다. 응답 타입이 잘못되었거나 인덱스가 범위를 벗어나면 NULL을 반환합니다.

<span id="RedisModule_CallReplyMapElement"></span>

### `RedisModule_CallReplyMapElement`

```
int RedisModule_CallReplyMapElement(RedisModuleCallReply *reply,
                                    size_t idx,
                                    RedisModuleCallReply **key,
                                    RedisModuleCallReply **val);
```

**사용 가능 버전:** 7.0.0

맵 응답의 'idx'번째 키와 값을 가져옵니다.

반환값:

- 성공하면 `REDISMODULE_OK`.
- idx가 범위를 벗어났거나 응답 타입이 잘못되었으면 `REDISMODULE_ERR`.

`key`와 `value` 인수는 참조로 값을 반환하는 데 사용되며, 필요하지 않으면 NULL이어도 됩니다.

<span id="RedisModule_CallReplyAttribute"></span>

### `RedisModule_CallReplyAttribute`

```
RedisModuleCallReply *RedisModule_CallReplyAttribute(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 7.0.0

주어진 응답의 어트리뷰트를 반환합니다. 어트리뷰트가 없으면 NULL을 반환합니다.

<span id="RedisModule_CallReplyAttributeElement"></span>

### `RedisModule_CallReplyAttributeElement`

```
int RedisModule_CallReplyAttributeElement(RedisModuleCallReply *reply,
                                          size_t idx,
                                          RedisModuleCallReply **key,
                                          RedisModuleCallReply **val);
```

**사용 가능 버전:** 7.0.0

어트리뷰트 응답의 'idx'번째 키와 값을 가져옵니다.

반환값:

- 성공하면 `REDISMODULE_OK`.
- idx가 범위를 벗어났거나 응답 타입이 잘못되었으면 `REDISMODULE_ERR`.

`key`와 `value` 인수는 참조로 값을 반환하는 데 사용되며, 필요하지 않으면 NULL이어도 됩니다.

<span id="RedisModule_CallReplyPromiseSetUnblockHandler"></span>

### `RedisModule_CallReplyPromiseSetUnblockHandler`

```
void RedisModule_CallReplyPromiseSetUnblockHandler(RedisModuleCallReply *reply,
                                                   RedisModuleOnUnblocked on_unblock,
                                                   void *private_data);
```

**사용 가능 버전:** 7.2.0

주어진 프로미스 `RedisModuleCallReply`에 차단 해제 핸들러(콜백과 비공개 데이터)를 설정합니다. 주어진 응답은 프로미스 타입(`REDISMODULE_REPLY_PROMISE`)이어야 합니다.

<span id="RedisModule_CallReplyPromiseAbort"></span>

### `RedisModule_CallReplyPromiseAbort`

```
int RedisModule_CallReplyPromiseAbort(RedisModuleCallReply *reply,
                                      void **private_data);
```

**사용 가능 버전:** 7.2.0

주어진 프로미스 `RedisModuleCallReply`의 실행을 중단합니다. 중단에 성공하면 `REDMODULE_OK`를 반환하고, 실행을 중단할 수 없으면(실행이 이미 끝난 경우) `REDISMODULE_ERR`를 반환합니다. 실행이 중단된 경우(`REDMODULE_OK`가 반환된 경우) `private_data` 출력 매개변수에는 '[`RedisModule_CallReplyPromiseSetUnblockHandler`](#redismodule_callreplypromisesetunblockhandler)'에 지정했던 비공개 데이터의 값이 설정되므로, 호출자가 비공개 데이터를 해제할 수 있습니다.

실행이 성공적으로 중단되었다면 차단 해제 핸들러가 호출되지 않는 것이 보장됩니다. 그렇지만 중단 작업은 성공했는데도 연산이 계속 진행될 수 있습니다. 예를 들어 모듈이 차단 명령을 구현하면서 연결 끊김 콜백을 따르지 않으면 이런 일이 생길 수 있습니다. 순수 Redis 명령에서는 이런 일이 생기지 않습니다.

<span id="RedisModule_CallReplyStringPtr"></span>

### `RedisModule_CallReplyStringPtr`

```
const char *RedisModule_CallReplyStringPtr(RedisModuleCallReply *reply,
                                           size_t *len);
```

**사용 가능 버전:** 4.0.0

문자열 또는 오류 응답의 포인터와 길이를 반환합니다.

<span id="RedisModule_CreateStringFromCallReply"></span>

### `RedisModule_CreateStringFromCallReply`

```
RedisModuleString *RedisModule_CreateStringFromCallReply(RedisModuleCallReply *reply);
```

**사용 가능 버전:** 4.0.0

문자열, 오류, 정수 타입의 호출 응답에서 새 문자열 객체를 만들어 반환합니다. 그 외의 경우(잘못된 응답 타입)에는 NULL을 반환합니다.

<span id="RedisModule_SetContextUser"></span>

### `RedisModule_SetContextUser`

```
void RedisModule_SetContextUser(RedisModuleCtx *ctx,
                                const RedisModuleUser *user);
```

**사용 가능 버전:** 7.0.6

[`RedisModule_Call`](#redismodule_call)이 사용할 사용자를 변경합니다(예: ACL 검사용).

<span id="RedisModule_GetContextUser"></span>

### `RedisModule_GetContextUser`

```
const RedisModuleUser *RedisModule_GetContextUser(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 8.8.0

[`RedisModule_SetContextUser`](#redismodule_setcontextuser)를 통해 컨텍스트에 연결된 사용자를 반환합니다. 컨텍스트에 사용자가 설정되지 않았으면 NULL을 반환합니다. 반환된 포인터는 컨텍스트에서 빌려 온 것이므로 해제해서는 안 됩니다.

<span id="RedisModule_Call"></span>

### `RedisModule_Call`

```
RedisModuleCallReply *RedisModule_Call(RedisModuleCtx *ctx,
                                       const char *cmdname,
                                       const char *fmt,
                                       ...);
```

**사용 가능 버전:** 4.0.0

모듈에서 임의의 Redis 명령을 호출하기 위해 공개된 API입니다.

- **cmdname**: 호출할 Redis 명령입니다.
- **fmt**: 명령의 인수에 대한 형식 지정자 문자열입니다. 각 인수는 유효한 타입 지정으로 지정해야 합니다. 형식 지정자에는 대응하는 인수가 없는 수정자 `!`, `A`, `3`, `R`도 포함할 수 있습니다.

    - `b` -- 인수가 버퍼이며, 바로 뒤에 버퍼의 길이를 나타내는 인수가 하나 더 옵니다.
    - `c` -- 인수가 일반 C 문자열(널로 끝남)을 가리키는 포인터입니다.
    - `l` -- 인수가 `long long` 정수입니다.
    - `s` -- 인수가 RedisModuleString입니다.
    - `v` -- 인수가 RedisModuleString의 벡터입니다.
    - `!` -- Redis 명령과 그 인수를 레플리카와 AOF로 보냅니다.
    - `A` -- AOF 전파를 억제하고 레플리카로만 보냅니다(`!` 필요).
    - `R` -- 레플리카 전파를 억제하고 AOF로만 보냅니다(`!` 필요).
    - `3` -- RESP3 응답을 반환합니다. 이 경우 명령의 응답이 달라집니다. 예를 들어 HGETALL은 평면 배열 대신 맵을 반환합니다.
    - `0` -- 응답을 자동 모드로 반환합니다. 즉 응답 형식이 주어진 RedisModuleCtx에 연결된 클라이언트와 같아집니다. 응답을 클라이언트에 직접 전달하려는 경우에 주로 사용합니다.
    - `C` -- 컨텍스트에 연결된 사용자로 명령을 실행합니다. 사용자는 명령을 직접 실행하여 컨텍스트를 생성한 클라이언트를 통해 자동으로 연결되거나, RedisModule_SetContextUser를 통해 연결됩니다. 컨텍스트가 실행된 명령에 의해 직접 생성된 것이 아니고(예: 백그라운드 컨텍스트) RedisModule_SetContextUser로 사용자를 설정하지도 않았다면 RedisModule_Call은 실패합니다. ACL 규칙에 따라 명령을 실행할 수 있는지 검사하고, 결정된 사용자로 명령을 실행하게 하므로, 스크립트 안의 ACL 검사처럼 이후에 사용자에 의존하는 동작이 예상대로 진행됩니다. 이 수정자가 없으면 명령은 Redis의 제한 없는 사용자로 실행됩니다. 내부 연결에서 명령을 보낼 때는 이 플래그가 무시되고 명령이 Redis의 제한 없는 사용자로 실행됩니다.
    - `S` -- 명령을 스크립트 모드로 실행합니다. 즉 스크립트 안에서 허용되지 않는 명령(`deny-script` 플래그가 지정된 명령, 예: SHUTDOWN)을 호출하면 오류가 발생합니다. 또한 스크립트 모드에서는 정상 레플리카가 충분하지 않거나(`min-replicas-to-write`로 구성) 서버가 디스크에 영속화할 수 없으면 쓰기 명령이 허용되지 않습니다.
    - `W` -- 쓰기 명령(`write` 플래그가 지정된 명령)의 실행을 허용하지 않습니다.
    - `M` -- 메모리 한도를 초과했을 때 `deny-oom` 플래그가 지정된 명령을 허용하지 않습니다.
    - `E` -- 오류를 RedisModuleCallReply로 반환합니다. 명령을 호출하기 전에 오류가 있으면 errno 메커니즘으로 오류가 반환됩니다. 이 플래그를 사용하면 관련 오류 메시지가 담긴 오류 CallReply로도 오류를 받을 수 있습니다.
    - 'D' -- "Dry Run" 모드입니다. 내부의 call()을 실행하기 전에 반환합니다. 모든 것이 성공하면 NULL을 반환하고, 그렇지 않으면 'E' 코드로 호출한 것처럼 오류를 나타내는 CallReply 객체를 반환합니다.
    - 'K' -- 차단 명령의 실행을 허용합니다. 활성화된 상태에서 명령이 차단되면 특별한 REDISMODULE_REPLY_PROMISE가 반환됩니다. 이 응답 타입은 명령이 차단되었으며 응답이 비동기로 제공된다는 것을 나타냅니다. 모듈은 이 응답 객체와 RedisModule_CallReplyPromiseSetUnblockHandler를 사용하여 명령의 차단이 해제될 때 호출될 핸들러를 설정할 수 있습니다. 핸들러는 명령 호출 직후에(그 사이에 Redis 잠금을 해제하지 않고) 설정해야 합니다. 핸들러를 설정하지 않으면 차단 명령은 계속 실행되지만 응답은 무시됩니다(실행 후 망각, fire and forget). 아래에서 설명하듯이 역할이 변경되는 경우 이는 위험하다는 점에 유의하세요. 아직 끝나지 않은 명령 호출은 RedisModule_CallReplyPromiseAbort를 사용하여 중단할 수 있습니다(자세한 내용은 RedisModule_CallReplyPromiseAbort 문서를 참고하세요). 역할이 변경될 때 실행을 중단하는 것도 모듈의 책임이며, 서버 이벤트를 사용하거나(인스턴스가 레플리카가 될 때 알림을 받기 위해) 원래 클라이언트의 연결 끊김 콜백에 의존하면 됩니다. 그렇게 하지 않으면 레플리카에서 쓰기 연산이 수행될 수 있습니다. 다른 호출 응답과 달리 프로미스 호출 응답은 **반드시** Redis GIL이 잠긴 상태에서 해제해야 합니다. 차단 해제 시 보장되는 것은 차단 해제 핸들러가 호출된다는 것뿐이라는 점에 유의하세요. 차단된 RedisModule_Call 때문에 모듈이 실제 클라이언트도 차단했다면(RedisModule_BlockClient 사용), 차단 해제 핸들러에서 이 클라이언트의 차단을 해제하는 것은 모듈의 책임입니다. 차단 해제 핸들러에서는 다음 작업만 수행할 수 있습니다.

        - RedisModule_Call을 사용하여 추가 Redis 명령 호출
        - RedisModule_OpenKey를 사용하여 키 열기
        - 레플리카 또는 AOF로 데이터 복제

        특히 다음과 같이 클라이언트와 관련된 Redis 모듈 API는 호출할 수 없습니다.

        - RedisModule_Reply* API
        - RedisModule_BlockClient
        - RedisModule_GetCurrentUserName

- **...**: Redis 명령에 전달할 실제 인수입니다.

성공하면 `RedisModuleCallReply` 객체가 반환됩니다. 그렇지 않으면 NULL이 반환되고 errno가 다음 값으로 설정됩니다.

- EBADF: 형식 지정자가 잘못되었습니다.
- EINVAL: 명령의 인수 개수가 잘못되었거나, 명령이 허용되지 않는 키별 알림 후 콜백(RedisModule_AddPostNotificationJobForKey) 안에서 명령이 실행되었습니다.
- ENOENT: 명령이 존재하지 않습니다.
- EPERM: Cluster 인스턴스에서 로컬이 아닌 슬롯에 있는 키로 연산을 수행했습니다.
- EROFS: 읽기 전용 상태의 Cluster 인스턴스에서 쓰기 명령을 보냈습니다.
- ENETDOWN: 클러스터가 다운된 상태에서 Cluster 인스턴스에 연산을 수행했습니다.
- ENOTSUP: 지정된 모듈 컨텍스트에 ACL 사용자가 없습니다.
- EACCES: ACL 규칙에 따라 명령을 실행할 수 없습니다.
- ENOSPC: 쓰기 명령 또는 deny-oom 명령이 허용되지 않습니다.
- ESPIPE: 스크립트 모드에서 허용되지 않는 명령입니다.

예제 코드 조각:

```
 reply = RedisModule_Call(ctx,"INCRBY","sc",argv[1],"10");
 if (RedisModule_CallReplyType(reply) == REDISMODULE_REPLY_INTEGER) {
   long long myval = RedisModule_CallReplyInteger(reply);
   // Do something with myval.
 }
```

이 API는 다음 위치에 문서화되어 있습니다. [https://redis.io/docs/latest/develop/reference/modules/](https://redis.io/docs/latest/develop/reference/modules/)

<span id="RedisModule_CallReplyProto"></span>

### `RedisModule_CallReplyProto`

```
const char *RedisModule_CallReplyProto(RedisModuleCallReply *reply,
                                       size_t *len);
```

**사용 가능 버전:** 4.0.0

응답 객체를 반환한 명령이 반환한 프로토콜의 포인터와 길이를 반환합니다.

<span id="section-modules-data-types"></span>

## 모듈 데이터 타입

String DMA나 기존 데이터 구조로 충분하지 않을 때는 새로운 데이터 타입을 처음부터 만들어 Redis에 내보낼 수 있습니다. 모듈은 내보낸 새 값을 처리하기 위한 콜백 집합을 제공해야 합니다(예: RDB 저장/로드, AOF 재작성 등을 제공하기 위해). 이 절에서는 이 API를 정의합니다.

<span id="RedisModule_CreateDataType"></span>

### `RedisModule_CreateDataType`

```
moduleType *RedisModule_CreateDataType(RedisModuleCtx *ctx,
                                       const char *name,
                                       int encver,
                                       void *typemethods_ptr);
```

**사용 가능 버전:** 4.0.0

모듈이 내보내는 새 데이터 타입을 등록합니다. 매개변수는 다음과 같습니다. 자세한 내용은 모듈 API 문서, 특히 [https://redis.io/docs/latest/develop/reference/modules/modules-native-types/](https://redis.io/docs/latest/develop/reference/modules/modules-native-types/)를 확인하세요.

- **name**: 9자로 된 데이터 타입 이름이며 Redis 모듈 생태계에서 반드시 고유해야 합니다. 창의적으로 지으면 충돌이 없을 것입니다. 문자 집합 A-Z a-z 9-0과 두 문자 "-_"를 사용하세요. 예를 들어 `<typename>-<vendor>` 형식을 사용하는 것이 좋습니다. 예를 들어 "tree-AntZ"는 "@antirez의 트리 데이터 구조"를 뜻할 수 있습니다. 소문자와 대문자를 함께 사용하면 충돌을 방지하는 데 도움이 됩니다.
- **encver**: 인코딩 버전, 즉 모듈이 데이터를 영속화하는 데 사용한 직렬화의 버전입니다. "name"이 일치하기만 하면 사용된 'encver'와 관계없이 RDB 로드가 타입 콜백으로 전달되지만, 모듈은 로드해야 하는 인코딩이 이전 버전의 모듈에서 온 것인지 알 수 있습니다. 예를 들어 모듈 "tree-AntZ"가 처음에는 encver=0을 사용했다고 합시다. 나중에 업그레이드 후 데이터를 다른 형식으로 직렬화하고 encver=1로 타입을 등록하기 시작했습니다. 그래도 `rdb_load` 콜백이 encver 값을 확인하고 그에 맞게 동작할 수 있다면 이 모듈은 이전 버전이 만든 오래된 데이터를 계속 로드할 수 있습니다. encver는 0에서 1023 사이의 양수 값이어야 합니다.

- **typemethods_ptr**는 `RedisModuleTypeMethods` 구조체를 가리키는 포인터이며, 다음 예제처럼 메서드 콜백과 구조체 버전으로 채워야 합니다.

    ```
      RedisModuleTypeMethods tm = {
          .version = REDISMODULE_TYPE_METHOD_VERSION,
          .rdb_load = myType_RDBLoadCallBack,
          .rdb_save = myType_RDBSaveCallBack,
          .aof_rewrite = myType_AOFRewriteCallBack,
          .free = myType_FreeCallBack,

          // Optional fields
          .digest = myType_DigestCallBack,
          .mem_usage = myType_MemUsageCallBack,
          .aux_load = myType_AuxRDBLoadCallBack,
          .aux_save = myType_AuxRDBSaveCallBack,
          .free_effort = myType_FreeEffortCallBack,
          .unlink = myType_UnlinkCallBack,
          .copy = myType_CopyCallback,
          .defrag = myType_DefragCallback

          // Enhanced optional fields
          .mem_usage2 = myType_MemUsageCallBack2,
          .free_effort2 = myType_FreeEffortCallBack2,
          .unlink2 = myType_UnlinkCallBack2,
          .copy2 = myType_CopyCallback2,
      }
    ```

- **rdb_load**: RDB 파일에서 데이터를 로드하는 콜백 함수 포인터입니다.
- **rdb_save**: RDB 파일에 데이터를 저장하는 콜백 함수 포인터입니다.
- **aof_rewrite**: 데이터를 명령으로 재작성하는 콜백 함수 포인터입니다.
- **digest**: `DEBUG DIGEST`에 사용되는 콜백 함수 포인터입니다.
- **free**: 타입 값을 해제할 수 있는 콜백 함수 포인터입니다.
- **aux_save**: 키스페이스 외부 데이터를 RDB 파일에 저장하는 콜백 함수 포인터입니다. 'when' 인수는 `REDISMODULE_AUX_BEFORE_RDB` 또는 `REDISMODULE_AUX_AFTER_RDB`입니다.
- **aux_load**: 키스페이스 외부 데이터를 RDB 파일에서 로드하는 콜백 함수 포인터입니다. `aux_save`와 비슷하게 성공하면 `REDISMODULE_OK`를, 그렇지 않으면 ERR을 반환합니다.
- **free_effort**: 모듈의 메모리를 지연 회수해야 하는지 판단하는 데 사용되는 콜백 함수 포인터입니다. 모듈은 값을 해제하는 데 드는 복잡도를 반환해야 합니다. 예를 들어 해제할 포인터의 개수입니다. 0을 반환하면 항상 비동기로 해제합니다.
- **unlink**: 키가 redis에 의해 DB에서 제거되었으며 곧 백그라운드 스레드에서 해제될 수 있음을 모듈에 알리는 데 사용되는 콜백 함수 포인터입니다. FLUSHALL/FLUSHDB(동기와 비동기 모두)에서는 호출되지 않으며, 모듈은 `RedisModuleEvent_FlushDB`를 사용하여 이를 후킹할 수 있습니다.
- **copy**: 지정된 키의 복사본을 만드는 데 사용되는 콜백 함수 포인터입니다. 모듈은 지정된 값의 깊은 복사를 수행하여 반환해야 합니다. 또한 원본 키와 대상 키의 이름에 대한 힌트가 제공됩니다. NULL 반환값은 오류로 간주되며 복사 작업은 실패합니다. 참고: 대상 키가 존재하여 덮어쓰는 경우 copy 콜백이 먼저 호출되고, 이어서 교체되는 값에 대해 free 콜백이 호출됩니다.

- **defrag**: 모듈에 키의 조각 모음을 요청하는 데 사용되는 콜백 함수 포인터입니다. 그러면 모듈은 포인터를 순회하면서 관련 `RedisModule_Defrag*()` 함수를 호출하여 포인터나 복합 타입의 조각 모음을 수행해야 합니다. 모듈은 [`RedisModule_DefragShouldStop()`](#redismodule_defragshouldstop)이 0을 반환하는 동안 계속 순회해야 하며, 끝났으면 0을, 할 일이 더 남아 있으면 0이 아닌 값을 반환해야 합니다. 작업이 더 필요하면 [`RedisModule_DefragCursorSet()`](#redismodule_defragcursorset)과 [`RedisModule_DefragCursorGet()`](#redismodule_defragcursorget)을 사용하여 여러 호출에 걸쳐 이 작업을 추적할 수 있습니다. 일반적으로 조각 모음 메커니즘은 시간 제한 없이 콜백을 호출하므로 [`RedisModule_DefragShouldStop()`](#redismodule_defragshouldstop)은 항상 0을 반환합니다. 시간 제한이 있고 커서를 지원하는 "late defrag" 메커니즘은 내부 복잡도가 상당하다고 판단된 키에만 사용됩니다. 이를 판단하기 위해 조각 모음 메커니즘은 `free_effort` 콜백과 'active-defrag-max-scan-fields' 구성 지시어를 사용합니다. 참고: 값은 `void**`로 전달되며, 최상위 값 포인터가 조각 모음되어 변경되면 함수가 포인터를 갱신해야 합니다.

- **mem_usage2**: `mem_usage`와 비슷하지만, 키 이름과 db ID 같은 메타 정보를 얻을 수 있도록 `RedisModuleKeyOptCtx` 매개변수를 제공하고, 크기 추정을 위한 `sample_size`도 제공합니다(MEMORY USAGE 명령 참고).
- **free_effort2**: `free_effort`와 비슷하지만, 키 이름과 db ID 같은 메타 정보를 얻을 수 있도록 `RedisModuleKeyOptCtx` 매개변수를 제공합니다.
- **unlink2**: `unlink`와 비슷하지만, 키 이름과 db ID 같은 메타 정보를 얻을 수 있도록 `RedisModuleKeyOptCtx` 매개변수를 제공합니다.
- **copy2**: `copy`와 비슷하지만, 키 이름들과 db ID들 같은 메타 정보를 얻을 수 있도록 `RedisModuleKeyOptCtx` 매개변수를 제공합니다.
- **aux_save2**: `aux_save`와 비슷하지만 의미가 조금 다릅니다. 모듈이 이 콜백에서 아무것도 저장하지 않으면 이 aux 필드에 관한 데이터가 RDB에 기록되지 않으며, 모듈이 로드되지 않은 경우에도 RDB를 로드할 수 있습니다.

참고: 모듈 이름 "AAAAAAAAA"는 예약되어 있어 오류를 일으킵니다. 게다가 꽤 형편없는 이름이기도 합니다.

[`RedisModule_CreateDataType()`](#redismodule_createdatatype)이 `RedisModule_OnLoad()` 함수 밖에서 호출되었거나, 같은 이름으로 타입을 등록한 모듈이 이미 있거나, 모듈 이름 또는 encver가 유효하지 않으면 NULL이 반환됩니다. 그렇지 않으면 새 타입이 Redis에 등록되고 `RedisModuleType` 타입의 참조가 반환됩니다. 모듈 하나가 여러 타입을 등록할 수 있으므로, 함수 호출자는 나중에 모듈 타입 API에서 사용할 수 있도록 이 참조를 전역 변수에 저장해야 합니다. 예제 코드 조각:

```
 static RedisModuleType *BalancedTreeType;

 int RedisModule_OnLoad(RedisModuleCtx *ctx) {
     // some code here ...
     BalancedTreeType = RedisModule_CreateDataType(...);
 }
```

<span id="RedisModule_ModuleTypeSetValue"></span>

### `RedisModule_ModuleTypeSetValue`

```
int RedisModule_ModuleTypeSetValue(RedisModuleKey *key,
                                   moduleType *mt,
                                   void *value);
```

**사용 가능 버전:** 4.0.0

키가 쓰기용으로 열려 있으면 지정된 모듈 타입 객체를 키의 값으로 설정하고, 이전 값이 있으면 삭제합니다. 성공하면 `REDISMODULE_OK`가 반환됩니다. 키가 쓰기용으로 열려 있지 않거나 활성 이터레이터가 있으면 `REDISMODULE_ERR`가 반환됩니다.

<span id="RedisModule_ModuleTypeGetType"></span>

### `RedisModule_ModuleTypeGetType`

```
moduleType *RedisModule_ModuleTypeGetType(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키에 대해 [`RedisModule_KeyType()`](#redismodule_keytype)이 `REDISMODULE_KEYTYPE_MODULE`을 반환했다고 가정하고, 키에 저장된 값의 모듈 타입 포인터를 반환합니다.

키가 NULL이거나, 모듈 타입과 연결되어 있지 않거나, 비어 있으면 대신 NULL이 반환됩니다.

<span id="RedisModule_ModuleTypeGetValue"></span>

### `RedisModule_ModuleTypeGetValue`

```
void *RedisModule_ModuleTypeGetValue(RedisModuleKey *key);
```

**사용 가능 버전:** 4.0.0

키에 대해 [`RedisModule_KeyType()`](#redismodule_keytype)이 `REDISMODULE_KEYTYPE_MODULE`을 반환했다고 가정하고, 사용자가 [`RedisModule_ModuleTypeSetValue()`](#redismodule_moduletypesetvalue)로 설정한 그대로 키에 저장된 모듈 타입의 저수준 값을 반환합니다.

키가 NULL이거나, 모듈 타입과 연결되어 있지 않거나, 비어 있으면 대신 NULL이 반환됩니다.

<span id="section-rdb-loading-and-saving-functions"></span>

## RDB 로드 및 저장 함수

<span id="RedisModule_IsIOError"></span>

### `RedisModule_IsIOError`

```
int RedisModule_IsIOError(RedisModuleIO *io);
```

**사용 가능 버전:** 6.0.0

이전의 IO API 중 하나라도 실패했으면 true를 반환합니다. `Load*` API의 경우 먼저 [`RedisModule_SetModuleOptions`](#redismodule_setmoduleoptions)로 `REDISMODULE_OPTIONS_HANDLE_IO_ERRORS` 플래그를 설정해야 합니다.

<span id="RedisModule_SaveUnsigned"></span>

### `RedisModule_SaveUnsigned`

```
void RedisModule_SaveUnsigned(RedisModuleIO *io, uint64_t value);
```

**사용 가능 버전:** 4.0.0

부호 없는 64비트 값을 RDB 파일에 저장합니다. 이 함수는 새 데이터 타입을 구현하는 모듈의 `rdb_save` 메서드 컨텍스트에서만 호출해야 합니다.

<span id="RedisModule_LoadUnsigned"></span>

### `RedisModule_LoadUnsigned`

```
uint64_t RedisModule_LoadUnsigned(RedisModuleIO *io);
```

**사용 가능 버전:** 4.0.0

RDB 파일에서 부호 없는 64비트 값을 로드합니다. 이 함수는 새 데이터 타입을 구현하는 모듈의 `rdb_load` 메서드 컨텍스트에서만 호출해야 합니다.

<span id="RedisModule_SaveSigned"></span>

### `RedisModule_SaveSigned`

```
void RedisModule_SaveSigned(RedisModuleIO *io, int64_t value);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_SaveUnsigned()`](#redismodule_saveunsigned)와 같지만 부호 있는 64비트 값을 대상으로 합니다.

<span id="RedisModule_LoadSigned"></span>

### `RedisModule_LoadSigned`

```
int64_t RedisModule_LoadSigned(RedisModuleIO *io);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_LoadUnsigned()`](#redismodule_loadunsigned)와 같지만 부호 있는 64비트 값을 대상으로 합니다.

<span id="RedisModule_SaveString"></span>

### `RedisModule_SaveString`

```
void RedisModule_SaveString(RedisModuleIO *io, RedisModuleString *s);
```

**사용 가능 버전:** 4.0.0

모듈 타입의 `rdb_save` 메서드 컨텍스트에서 `RedisModuleString`을 입력으로 받아 문자열을 RDB 파일에 저장합니다.

이 문자열은 나중에 [`RedisModule_LoadString()`](#redismodule_loadstring)이나 RDB 파일 안의 직렬화된 문자열을 기대하는 다른 Load 계열 함수로 로드할 수 있습니다.

<span id="RedisModule_SaveStringBuffer"></span>

### `RedisModule_SaveStringBuffer`

```
void RedisModule_SaveStringBuffer(RedisModuleIO *io,
                                  const char *str,
                                  size_t len);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_SaveString()`](#redismodule_savestring)과 같지만 원시 C 포인터와 길이를 입력으로 받습니다.

<span id="RedisModule_LoadString"></span>

### `RedisModule_LoadString`

```
RedisModuleString *RedisModule_LoadString(RedisModuleIO *io);
```

**사용 가능 버전:** 4.0.0

모듈 데이터 타입의 `rdb_load` 메서드 컨텍스트에서, 이전에 [`RedisModule_SaveString()`](#redismodule_savestring) 계열 함수로 저장한 문자열을 RDB 파일에서 로드합니다.

반환되는 문자열은 새로 할당된 `RedisModuleString` 객체이므로, 사용자는 언젠가 [`RedisModule_FreeString()`](#redismodule_freestring)을 호출하여 해제해야 합니다.

데이터 구조가 문자열을 `RedisModuleString` 객체로 저장하지 않는다면 비슷한 함수인 [`RedisModule_LoadStringBuffer()`](#redismodule_loadstringbuffer)를 대신 사용할 수 있습니다.

<span id="RedisModule_LoadStringBuffer"></span>

### `RedisModule_LoadStringBuffer`

```
char *RedisModule_LoadStringBuffer(RedisModuleIO *io, size_t *lenptr);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_LoadString()`](#redismodule_loadstring)과 같지만, [`RedisModule_Alloc()`](#redismodule_alloc)으로 할당되어 [`RedisModule_Realloc()`](#redismodule_realloc)이나 [`RedisModule_Free()`](#redismodule_free)로 크기를 조정하거나 해제할 수 있는 힙 할당 문자열을 반환합니다.

'*lenptr'이 NULL이 아니면 문자열의 크기가 그곳에 저장됩니다. 반환되는 문자열은 자동으로 NULL로 끝나지 않으며, RDB 파일에 저장된 그대로 로드됩니다.

<span id="RedisModule_SaveDouble"></span>

### `RedisModule_SaveDouble`

```
void RedisModule_SaveDouble(RedisModuleIO *io, double value);
```

**사용 가능 버전:** 4.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 double 값을 RDB 파일에 저장합니다. double은 유효한 숫자, NaN, 무한대일 수 있습니다. 값은 [`RedisModule_LoadDouble()`](#redismodule_loaddouble)로 다시 로드할 수 있습니다.

<span id="RedisModule_LoadDouble"></span>

### `RedisModule_LoadDouble`

```
double RedisModule_LoadDouble(RedisModuleIO *io);
```

**사용 가능 버전:** 4.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 [`RedisModule_SaveDouble()`](#redismodule_savedouble)로 저장한 double 값을 다시 로드합니다.

<span id="RedisModule_SaveFloat"></span>

### `RedisModule_SaveFloat`

```
void RedisModule_SaveFloat(RedisModuleIO *io, float value);
```

**사용 가능 버전:** 4.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 float 값을 RDB 파일에 저장합니다. float는 유효한 숫자, NaN, 무한대일 수 있습니다. 값은 [`RedisModule_LoadFloat()`](#redismodule_loadfloat)로 다시 로드할 수 있습니다.

<span id="RedisModule_LoadFloat"></span>

### `RedisModule_LoadFloat`

```
float RedisModule_LoadFloat(RedisModuleIO *io);
```

**사용 가능 버전:** 4.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 [`RedisModule_SaveFloat()`](#redismodule_savefloat)로 저장한 float 값을 다시 로드합니다.

<span id="RedisModule_SaveLongDouble"></span>

### `RedisModule_SaveLongDouble`

```
void RedisModule_SaveLongDouble(RedisModuleIO *io, long double value);
```

**사용 가능 버전:** 6.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 long double 값을 RDB 파일에 저장합니다. double은 유효한 숫자, NaN, 무한대일 수 있습니다. 값은 [`RedisModule_LoadLongDouble()`](#redismodule_loadlongdouble)로 다시 로드할 수 있습니다.

<span id="RedisModule_LoadLongDouble"></span>

### `RedisModule_LoadLongDouble`

```
long double RedisModule_LoadLongDouble(RedisModuleIO *io);
```

**사용 가능 버전:** 6.0.0

모듈 데이터 타입의 `rdb_save` 메서드 컨텍스트에서 [`RedisModule_SaveLongDouble()`](#redismodule_savelongdouble)로 저장한 long double 값을 다시 로드합니다.

<span id="section-key-digest-api-debug-digest-interface-for-modules-types"></span>

## 키 다이제스트 API(모듈 타입용 DEBUG DIGEST 인터페이스)

<span id="RedisModule_DigestAddStringBuffer"></span>

### `RedisModule_DigestAddStringBuffer`

```
void RedisModule_DigestAddStringBuffer(RedisModuleDigest *md,
                                       const char *ele,
                                       size_t len);
```

**사용 가능 버전:** 4.0.0

다이제스트에 새 요소를 추가합니다. 이 함수는 주어진 데이터 구조를 구성하는 모든 요소에 대해 하나씩 차례로 여러 번 호출할 수 있습니다. 항상 정해진 순서로 있는 요소를 모두 추가한 뒤에는 최종적으로 [`RedisModule_DigestEndSequence`](#redismodule_digestendsequence)를 호출해야 합니다. 자세한 내용은 Redis 모듈 데이터 타입 문서를 참고하세요. 다음은 Redis 데이터 타입을 예로 든 간단한 예제입니다.

순서가 없는 요소의 시퀀스를 추가할 때(예: Redis Set의 경우) 사용하는 패턴은 다음과 같습니다.

```
foreach element {
    AddElement(element);
    EndSequence();
}
```

Set은 순서가 없으므로 추가되는 각 요소의 위치는 다른 요소에 의존하지 않습니다. 하지만 Hash의 필드-값 쌍처럼 요소가 쌍으로 순서를 이루는 경우에는 다음과 같이 사용해야 합니다.

```
foreach key,value {
    AddElement(key);
    AddElement(value);
    EndSequence();
}
```

키와 값은 항상 위의 순서로 있지만, 각 키-값 쌍은 Redis 해시의 어느 위치에나 나타날 수 있기 때문입니다.

순서가 있는 요소의 목록은 다음과 같이 구현합니다.

```
foreach element {
    AddElement(element);
}
EndSequence();
```

<span id="RedisModule_DigestAddLongLong"></span>

### `RedisModule_DigestAddLongLong`

```
void RedisModule_DigestAddLongLong(RedisModuleDigest *md, long long ll);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_DigestAddStringBuffer()`](#redismodule_digestaddstringbuffer)와 같지만 `long long`을 입력으로 받아 문자열로 변환한 뒤 다이제스트에 추가합니다.

<span id="RedisModule_DigestEndSequence"></span>

### `RedisModule_DigestEndSequence`

```
void RedisModule_DigestEndSequence(RedisModuleDigest *md);
```

**사용 가능 버전:** 4.0.0

`RedisModule_DigestAddElement()` 문서를 참고하세요.

<span id="RedisModule_LoadDataTypeFromStringEncver"></span>

### `RedisModule_LoadDataTypeFromStringEncver`

```
void *RedisModule_LoadDataTypeFromStringEncver(const RedisModuleString *str,
                                               const moduleType *mt,
                                               int encver);
```

**사용 가능 버전:** 7.0.0

문자열 'str'에서 특정 인코딩 버전 'encver'로 된 모듈 데이터 타입 'mt'의 직렬화된 표현을 디코딩하여 새로 할당된 값을 반환합니다. 디코딩에 실패하면 NULL을 반환합니다.

이 호출은 기본적으로 모듈 데이터 타입이 구현하는 '`rdb_load`' 콜백을 재사용하여, Redis의 'DUMP' 및 'RESTORE' 명령이 구현된 방식과 비슷하게 모듈이 키를 임의로 직렬화/역직렬화할 수 있게 합니다.

모듈은 일반적으로 `REDISMODULE_OPTIONS_HANDLE_IO_ERRORS` 플래그를 사용하고, 역직렬화 코드가 IO 오류를 제대로 확인하고 처리하도록(할당된 버퍼를 해제하고 NULL을 반환하도록) 해야 합니다.

그렇게 하지 않으면 Redis는 손상되었거나 단순히 잘린 직렬화 데이터를 만났을 때 오류 메시지를 출력하고 프로세스를 종료합니다.

<span id="RedisModule_LoadDataTypeFromString"></span>

### `RedisModule_LoadDataTypeFromString`

```
void *RedisModule_LoadDataTypeFromString(const RedisModuleString *str,
                                         const moduleType *mt);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_LoadDataTypeFromStringEncver`](#redismodule_loaddatatypefromstringencver)와 비슷하며, 하위 호환성을 위해 유지되는 API의 원래 버전입니다.

<span id="RedisModule_SaveDataTypeToString"></span>

### `RedisModule_SaveDataTypeToString`

```
RedisModuleString *RedisModule_SaveDataTypeToString(RedisModuleCtx *ctx,
                                                    void *data,
                                                    const moduleType *mt);
```

**사용 가능 버전:** 6.0.0

모듈 데이터 타입 'mt'의 값 'data'를 직렬화된 형식으로 인코딩하여 새로 할당된 `RedisModuleString`으로 반환합니다.

이 호출은 기본적으로 모듈 데이터 타입이 구현하는 '`rdb_save`' 콜백을 재사용하여, Redis의 'DUMP' 및 'RESTORE' 명령이 구현된 방식과 비슷하게 모듈이 키를 임의로 직렬화/역직렬화할 수 있게 합니다.

<span id="RedisModule_GetKeyNameFromDigest"></span>

### `RedisModule_GetKeyNameFromDigest`

```
const RedisModuleString *RedisModule_GetKeyNameFromDigest(RedisModuleDigest *dig);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 이름을 반환합니다.

<span id="RedisModule_GetDbIdFromDigest"></span>

### `RedisModule_GetDbIdFromDigest`

```
int RedisModule_GetDbIdFromDigest(RedisModuleDigest *dig);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 데이터베이스 ID를 반환합니다.

<span id="section-aof-api-for-modules-data-types"></span>

## 모듈 데이터 타입용 AOF API

<span id="RedisModule_EmitAOF"></span>

### `RedisModule_EmitAOF`

```
void RedisModule_EmitAOF(RedisModuleIO *io,
                         const char *cmdname,
                         const char *fmt,
                         ...);
```

**사용 가능 버전:** 4.0.0

AOF 재작성 과정에서 AOF에 명령을 내보냅니다. 이 함수는 모듈이 내보낸 데이터 타입의 `aof_rewrite` 메서드 컨텍스트에서만 호출됩니다. 매개변수를 전달하는 방식은 [`RedisModule_Call()`](#redismodule_call)과 똑같지만, 오류 처리를 Redis 자체가 수행하므로 아무것도 반환하지 않습니다.

<span id="section-io-context-handling"></span>

## IO 컨텍스트 처리

<span id="RedisModule_GetKeyNameFromIO"></span>

### `RedisModule_GetKeyNameFromIO`

```
const RedisModuleString *RedisModule_GetKeyNameFromIO(RedisModuleIO *io);
```

**사용 가능 버전:** 5.0.5

현재 처리 중인 키의 이름을 반환합니다. 키 이름을 항상 사용할 수 있다는 보장이 없으므로 NULL을 반환할 수도 있습니다.

<span id="RedisModule_GetKeyNameFromModuleKey"></span>

### `RedisModule_GetKeyNameFromModuleKey`

```
const RedisModuleString *RedisModule_GetKeyNameFromModuleKey(RedisModuleKey *key);
```

**사용 가능 버전:** 6.0.0

`RedisModuleKey`에서 얻은 키 이름을 담은 `RedisModuleString`을 반환합니다.

<span id="RedisModule_GetDbIdFromModuleKey"></span>

### `RedisModule_GetDbIdFromModuleKey`

```
int RedisModule_GetDbIdFromModuleKey(RedisModuleKey *key);
```

**사용 가능 버전:** 7.0.0

`RedisModuleKey`에서 키의 데이터베이스 ID를 반환합니다.

<span id="RedisModule_GetDbIdFromIO"></span>

### `RedisModule_GetDbIdFromIO`

```
int RedisModule_GetDbIdFromIO(RedisModuleIO *io);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 데이터베이스 ID를 반환합니다. 이 정보를 항상 사용할 수 있다는 보장이 없으므로 -1을 반환할 수도 있습니다.

<span id="section-logging"></span>

## 로깅

<span id="RedisModule_Log"></span>

### `RedisModule_Log`

```
void RedisModule_Log(RedisModuleCtx *ctx,
                     const char *levelstr,
                     const char *fmt,
                     ...);
```

**사용 가능 버전:** 4.0.0

표준 Redis 로그에 로그 메시지를 출력합니다. 형식에는 printf와 비슷한 지정자를 사용할 수 있으며, level은 로그를 내보낼 때 사용할 로그 레벨을 나타내는 문자열로 다음 중 하나여야 합니다.

- "debug" (`REDISMODULE_LOGLEVEL_DEBUG`)
- "verbose" (`REDISMODULE_LOGLEVEL_VERBOSE`)
- "notice" (`REDISMODULE_LOGLEVEL_NOTICE`)
- "warning" (`REDISMODULE_LOGLEVEL_WARNING`)

지정된 로그 레벨이 유효하지 않으면 기본적으로 verbose가 사용됩니다. 이 함수가 내보낼 수 있는 로그 줄의 길이에는 고정된 한도가 있습니다. 이 한도는 명시되어 있지 않지만 텍스트 몇 줄보다는 길다는 것이 보장됩니다.

스레드나 콜백처럼 호출자의 컨텍스트에서 제공할 수 없는 경우 ctx 인수는 NULL이어도 되며, 이때는 모듈 이름 대신 일반적인 "module"이 사용됩니다.

<span id="RedisModule_LogIOError"></span>

### `RedisModule_LogIOError`

```
void RedisModule_LogIOError(RedisModuleIO *io,
                            const char *levelstr,
                            const char *fmt,
                            ...);
```

**사용 가능 버전:** 4.0.0

RDB / AOF 직렬화 콜백에서 발생한 오류를 기록합니다.

이 함수는 콜백이 어떤 심각한 이유로 데이터를 로드하거나 저장할 수 없어 호출자에게 심각한 오류를 반환할 때 사용해야 합니다.

<span id="RedisModule__Assert"></span>

### `RedisModule__Assert`

```
void RedisModule__Assert(const char *estr, const char *file, int line);
```

**사용 가능 버전:** 6.0.0

Redis와 비슷한 assert 함수입니다.

이 함수를 직접 호출하기보다는 매크로 `RedisModule_Assert(expression)`을 사용하는 것을 권장합니다.

어설션이 실패하면 서버가 종료되고, Redis 자체가 생성하는 정보와 똑같은 형태의 로그 정보가 출력됩니다.

<span id="RedisModule_LatencyAddSample"></span>

### `RedisModule_LatencyAddSample`

```
void RedisModule_LatencyAddSample(const char *event, mstime_t latency);
```

**사용 가능 버전:** 6.0.0

LATENCY 명령으로 관찰할 수 있도록 지연 시간 모니터에 이벤트를 추가합니다. 지연 시간이 구성된 latency-monitor-threshold보다 작으면 호출을 건너뜁니다.

<span id="section-blocking-clients-from-modules"></span>

## 모듈에서 클라이언트 차단하기

모듈의 차단 명령에 관한 가이드는 [https://redis.io/docs/latest/develop/reference/modules/modules-blocking-ops/](https://redis.io/docs/latest/develop/reference/modules/modules-blocking-ops/)를 참고하세요.

<span id="RedisModule_RegisterAuthCallback"></span>

### `RedisModule_RegisterAuthCallback`

```
void RedisModule_RegisterAuthCallback(RedisModuleCtx *ctx,
                                      RedisModuleAuthCallback cb);
```

**사용 가능 버전:** 7.2.0

이 API는 일반적인 비밀번호 기반 인증에 더해 실행할 콜백을 등록합니다. 여러 모듈에 걸쳐 여러 콜백을 등록할 수 있습니다. 모듈이 언로드되면 그 모듈이 등록한 모든 인증 콜백이 등록 해제됩니다. 콜백은 AUTH/HELLO(AUTH 필드가 제공된 경우) 명령이 호출될 때 가장 최근에 등록된 것부터 순서대로 시도됩니다. 콜백은 모듈 컨텍스트와 함께 사용자 이름과 비밀번호를 받아 호출되며, 다음 동작 중 하나를 수행해야 합니다.
(1) 인증 - `RedisModule_AuthenticateClient`* API를 사용하고 `REDISMODULE_AUTH_HANDLED`를 반환합니다. 그러면 인증 체인이 즉시 성공으로 끝나고 OK 응답이 추가됩니다.
(2) 인증 거부 - 클라이언트를 인증하거나 차단하지 않고 `REDISMODULE_AUTH_HANDLED`를 반환합니다. 선택적으로 `err`를 사용자 지정 오류 메시지로 설정할 수 있으며, `err`는 서버가 자동으로 해제합니다. 그러면 인증 체인이 즉시 실패로 끝나고 ERR 응답이 추가됩니다.
(3) 인증 중 클라이언트 차단 - [`RedisModule_BlockClientOnAuth`](#redismodule_blockclientonauth) API를 사용하고 `REDISMODULE_AUTH_HANDLED`를 반환합니다. 이때 클라이언트는 [`RedisModule_UnblockClient`](#redismodule_unblockclient) API가 사용될 때까지 차단되며, 이 API는 인증 응답 콜백([`RedisModule_BlockClientOnAuth`](#redismodule_blockclientonauth)를 통해 제공)을 트리거합니다. 이 응답 콜백에서 모듈은 인증하거나, 거부하거나, 인증 처리를 건너뛰어야 합니다.
(4) 인증 처리 건너뛰기 - 클라이언트를 차단하지 않고 `REDISMODULE_AUTH_NOT_HANDLED`를 반환합니다. 그러면 엔진이 다음 모듈 인증 콜백을 시도할 수 있습니다.
어떤 콜백도 인증하거나 인증을 거부하지 않으면 비밀번호 기반 인증이 시도되며, 그 결과에 따라 인증하거나 실패 로그를 추가하고 클라이언트에 응답합니다.

참고: 차단 방식의 모듈 인증이 진행되는 도중에 클라이언트 연결이 끊어지면, 해당 AUTH 또는 HELLO 명령은 INFO 명령 통계에 집계되지 않습니다.

다음은 비차단 방식의 모듈 기반 인증을 사용하는 방법을 보여 주는 예제입니다.

```
 int auth_cb(RedisModuleCtx *ctx, RedisModuleString *username, RedisModuleString *password, RedisModuleString **err) {
     const char *user = RedisModule_StringPtrLen(username, NULL);
     const char *pwd = RedisModule_StringPtrLen(password, NULL);
     if (!strcmp(user,"foo") && !strcmp(pwd,"valid_password")) {
         RedisModule_AuthenticateClientWithACLUser(ctx, "foo", 3, NULL, NULL, NULL);
         return REDISMODULE_AUTH_HANDLED;
     }

     else if (!strcmp(user,"foo") && !strcmp(pwd,"wrong_password")) {
         RedisModuleString *log = RedisModule_CreateString(ctx, "Module Auth", 11);
         RedisModule_ACLAddLogEntryByUserName(ctx, username, log, REDISMODULE_ACL_LOG_AUTH);
         RedisModule_FreeString(ctx, log);
         const char *err_msg = "Auth denied by Misc Module.";
         *err = RedisModule_CreateString(ctx, err_msg, strlen(err_msg));
         return REDISMODULE_AUTH_HANDLED;
     }
     return REDISMODULE_AUTH_NOT_HANDLED;
  }

 int RedisModule_OnLoad(RedisModuleCtx *ctx, RedisModuleString **argv, int argc) {
     if (RedisModule_Init(ctx,"authmodule",1,REDISMODULE_APIVER_1)== REDISMODULE_ERR)
         return REDISMODULE_ERR;
     RedisModule_RegisterAuthCallback(ctx, auth_cb);
     return REDISMODULE_OK;
 }
```

<span id="RedisModule_BlockClient"></span>

### `RedisModule_BlockClient`

```
RedisModuleBlockedClient *RedisModule_BlockClient(RedisModuleCtx *ctx,
                                                  RedisModuleCmdFunc reply_callback,
                                                  ;
```

**사용 가능 버전:** 4.0.0

차단 명령의 컨텍스트에서 클라이언트를 차단하고, 나중에 [`RedisModule_UnblockClient()`](#redismodule_unblockclient)를 호출하여 클라이언트의 차단을 해제할 때 사용할 핸들을 반환합니다. 인수로 콜백 함수와, 클라이언트의 차단이 해제되기까지의 타임아웃을 지정합니다.

콜백은 다음 컨텍스트에서 호출됩니다.

```
reply_callback:   called after a successful RedisModule_UnblockClient()
                  call in order to reply to the client and unblock it.

timeout_callback: called when the timeout is reached or if `CLIENT UNBLOCK`
                  is invoked, in order to send an error to the client.

free_privdata:    called in order to free the private data that is passed
                  by RedisModule_UnblockClient() call.
```

참고: 클라이언트가 강제 종료되었거나, 타임아웃되었거나, 연결이 끊어졌더라도 차단된 모든 클라이언트에 대해 [`RedisModule_UnblockClient`](#redismodule_unblockclient)를 호출해야 합니다. 그렇게 하지 않으면 메모리 누수가 발생합니다.

[`RedisModule_BlockClient()`](#redismodule_blockclient)를 사용할 수 없는 경우가 몇 가지 있습니다.

1. 클라이언트가 Lua 스크립트인 경우.
2. 클라이언트가 MULTI 블록을 실행 중인 경우.

이런 경우 [`RedisModule_BlockClient()`](#redismodule_blockclient)를 호출하면 클라이언트를 차단하지 **않고** 대신 특정 오류 응답을 생성합니다.

`timeout_callback` 함수를 등록한 모듈은 `CLIENT UNBLOCK` 명령으로도 차단을 해제할 수 있으며, 이 명령은 타임아웃 콜백을 트리거합니다. 콜백 함수를 등록하지 않으면 차단된 클라이언트는 차단 상태가 아닌 것처럼 취급되며 `CLIENT UNBLOCK`은 0을 반환합니다.

백그라운드 시간 측정: 기본적으로 차단된 명령에서 보낸 시간은 명령의 총 소요 시간에 포함되지 않습니다. 이 시간을 포함하려면 차단 명령의 백그라운드 작업 안에서 [`RedisModule_BlockedClientMeasureTimeStart()`](#redismodule_blockedclientmeasuretimestart)와 [`RedisModule_BlockedClientMeasureTimeEnd()`](#redismodule_blockedclientmeasuretimeend)를 한 번 또는 여러 번 사용해야 합니다.

<span id="RedisModule_BlockClientOnAuth"></span>

### `RedisModule_BlockClientOnAuth`

```
RedisModuleBlockedClient *RedisModule_BlockClientOnAuth(RedisModuleCtx *ctx,
                                                        RedisModuleAuthCallback reply_callback,
                                                        ;
```

**사용 가능 버전:** 7.2.0

백그라운드에서 모듈 인증을 수행하기 위해 현재 클라이언트를 차단합니다. 클라이언트에서 모듈 인증이 진행 중이 아니면 API는 NULL을 반환합니다. 그렇지 않으면 클라이언트가 차단되고 [`RedisModule_BlockClient`](#redismodule_blockclient) API와 비슷하게 `RedisModule_BlockedClient`가 반환됩니다. 참고: 이 API는 모듈 인증 콜백의 컨텍스트에서만 사용하세요.

<span id="RedisModule_BlockClientGetPrivateData"></span>

### `RedisModule_BlockClientGetPrivateData`

```
void *RedisModule_BlockClientGetPrivateData(RedisModuleBlockedClient *blocked_client);
```

**사용 가능 버전:** 7.2.0

이전에 차단된 클라이언트에 설정한 비공개 데이터를 가져옵니다.

<span id="RedisModule_BlockClientSetPrivateData"></span>

### `RedisModule_BlockClientSetPrivateData`

```
void RedisModule_BlockClientSetPrivateData(RedisModuleBlockedClient *blocked_client,
                                           void *private_data);
```

**사용 가능 버전:** 7.2.0

차단된 클라이언트에 비공개 데이터를 설정합니다.

<span id="RedisModule_BlockClientOnKeys"></span>

### `RedisModule_BlockClientOnKeys`

```
RedisModuleBlockedClient *RedisModule_BlockClientOnKeys(RedisModuleCtx *ctx,
                                                        RedisModuleCmdFunc reply_callback,
                                                        ;
```

**사용 가능 버전:** 6.0.0

이 호출은 [`RedisModule_BlockClient()`](#redismodule_blockclient)와 비슷하지만, 단순히 클라이언트를 차단하는 데 그치지 않고 특정 키가 "준비"되면, 즉 더 많은 데이터를 갖게 되면 자동으로 차단을 해제하도록 Redis에 요청합니다.

기본적으로 이는 BLPOP이나 BZPOPMAX 같은 일반적인 Redis 명령이 하는 일과 비슷합니다. 즉시 처리할 수 없으면 클라이언트가 차단되고, 나중에 키가 새 데이터를 받으면(예: 리스트 push) 클라이언트의 차단이 해제되고 처리됩니다.

그렇다면 이 모듈 API의 경우 클라이언트의 차단은 언제 해제될까요?

1. 리스트, 정렬 집합, 스트림 등 차단 연산이 연결된 타입의 키에서 차단한 경우, 해당 타입의 네이티브 차단 연산을 일반적으로 해제하는 연산이 관련 키에 수행되면 클라이언트의 차단이 해제될 수 있습니다. 따라서 리스트 키에서 차단하면 RPUSH 명령이 클라이언트의 차단을 해제할 수 있습니다.
2. 자체 네이티브 데이터 타입을 구현하거나 "1"에 더해 새로운 차단 해제 조건을 추가하려면 모듈 API [`RedisModule_SignalKeyAsReady()`](#redismodule_signalkeyasready)를 호출할 수 있습니다.

어쨌든 키가 준비되었다는 신호를 받았다고 해서 클라이언트의 차단을 해제해야 하는지는 확신할 수 없습니다. 예를 들어 이어지는 연산이 키를 변경하거나, 이 클라이언트보다 앞서 대기 중인 클라이언트가 먼저 처리되면서 키를 수정하여 다시 비울 수도 있습니다. 따라서 [`RedisModule_BlockClientOnKeys()`](#redismodule_blockclientonkeys)로 클라이언트를 차단하면 응답 콜백은 [`RedisModule_UnblockClient()`](#redismodule_unblockclient)가 호출된 뒤가 아니라 키가 준비되었다는 신호를 받을 때마다 호출됩니다. 응답 콜백이 클라이언트를 처리할 수 있으면 `REDISMODULE_OK`를 반환하고 클라이언트의 차단이 해제되며, 그렇지 않으면 `REDISMODULE_ERR`를 반환하고 나중에 다시 시도합니다.

응답 콜백은 API [`RedisModule_GetBlockedClientReadyKey()`](#redismodule_getblockedclientreadykey)를 호출하여 준비되었다는 신호를 받은 키에 접근할 수 있으며, 이 API는 키의 문자열 이름만 `RedisModuleString` 객체로 반환합니다.

이 시스템 덕분에 리스트에 항목이 5개 이상 있을 때만 클라이언트의 차단을 해제하는 것과 같은 복잡한 차단 시나리오나 더 정교한 로직을 구성할 수 있습니다.

[`RedisModule_BlockClient()`](#redismodule_blockclient)와의 또 다른 차이점은 여기서는 클라이언트를 차단할 때 비공개 데이터를 직접 전달한다는 것입니다. 이 데이터는 나중에 응답 콜백에서 접근할 수 있습니다. 일반적으로 [`RedisModule_BlockClient()`](#redismodule_blockclient)로 차단할 때는 클라이언트에 응답하기 위한 비공개 데이터를 [`RedisModule_UnblockClient()`](#redismodule_unblockclient)를 호출할 때 전달하지만, 여기서는 차단 해제를 Redis 자체가 수행하므로 비공개 데이터가 미리 있어야 합니다. 비공개 데이터는 구현하려는 특정 차단 해제 연산에 관한 정보를 저장하는 데 사용됩니다. 이 정보는 사용자가 제공한 `free_privdata` 콜백을 사용하여 해제됩니다.

하지만 응답 콜백은 명령의 인수 벡터에 접근할 수 있으므로 비공개 데이터가 필요하지 않은 경우가 많습니다.

참고: 일반적인 상황에서는 키에서 차단된 클라이언트에 대해 [`RedisModule_UnblockClient`](#redismodule_unblockclient)를 호출해서는 안 됩니다(키가 준비되거나 타임아웃이 발생합니다). 어떤 이유로 RedisModule_UnblockClient를 호출하고 싶다면 가능하기는 하지만, 모듈 스레드에서 호출해서는 안 되며 클라이언트는 타임아웃된 것처럼 처리됩니다(이 경우 타임아웃 콜백을 반드시 구현해야 합니다).

<span id="RedisModule_BlockClientOnKeysWithFlags"></span>

### `RedisModule_BlockClientOnKeysWithFlags`

```
RedisModuleBlockedClient *RedisModule_BlockClientOnKeysWithFlags(RedisModuleCtx *ctx,
                                                                 RedisModuleCmdFunc reply_callback,
                                                                 ;
```

**사용 가능 버전:** 7.2.0

[`RedisModule_BlockClientOnKeys`](#redismodule_blockclientonkeys)와 같지만 `REDISMODULE_BLOCK_`* 플래그를 받을 수 있습니다. 기본 동작([`RedisModule_BlockClientOnKeys`](#redismodule_blockclientonkeys)를 호출하는 것과 같음)을 뜻하는 `REDISMODULE_BLOCK_UNBLOCK_DEFAULT`를 지정할 수 있습니다.

flags는 다음 값의 비트 마스크입니다.

- `REDISMODULE_BLOCK_UNBLOCK_DELETED`: `keys` 중 하나라도 삭제되면 클라이언트를 깨워야 합니다. 키가 존재해야 하는 명령(예: XREADGROUP)에 주로 유용합니다.

<span id="RedisModule_SignalKeyAsReady"></span>

### `RedisModule_SignalKeyAsReady`

```
void RedisModule_SignalKeyAsReady(RedisModuleCtx *ctx, RedisModuleString *key);
```

**사용 가능 버전:** 6.0.0

이 함수는 [`RedisModule_BlockClientOnKeys()`](#redismodule_blockclientonkeys)로 키에서 차단된 클라이언트의 차단을 해제할 가능성을 만들기 위해 사용됩니다. 이 함수가 호출되면 이 키를 기다리며 차단된 모든 클라이언트의 `reply_callback`이 호출됩니다.

<span id="RedisModule_UnblockClient"></span>

### `RedisModule_UnblockClient`

```
int RedisModule_UnblockClient(RedisModuleBlockedClient *bc, void *privdata);
```

**사용 가능 버전:** 4.0.0

`RedisModule_BlockedClient`로 차단된 클라이언트의 차단을 해제합니다. 그러면 클라이언트에 응답하기 위해 응답 콜백이 호출됩니다. 응답 콜백은 'privdata' 인수에 접근할 수 있으므로, 이 함수의 호출자는 클라이언트에 실제로 응답하는 데 필요한 어떤 값이든 전달할 수 있습니다.

'privdata'의 일반적인 용도는 클라이언트에 전달해야 하는 무언가를 계산하는 스레드입니다. 계산이 느린 응답이나 네트워크를 통해 얻은 응답이 여기에 포함되며, 이에 국한되지 않습니다.

참고 1: 클라이언트를 [`RedisModule_BlockClient()`](#redismodule_blockclient)로 차단한 경우, 이 함수는 모듈이 생성한 스레드에서 호출할 수 있습니다.

참고 2: API [`RedisModule_BlockClientOnKeys()`](#redismodule_blockclientonkeys)를 사용하여 키에서 차단된 클라이언트의 차단을 해제할 때는 여기의 privdata 인수가 사용되지 않습니다. 이 API로 키에서 차단된 클라이언트의 차단을 해제하더라도 클라이언트는 어떤 응답을 받아야 하므로, 함수는 이를 위해 "timeout" 핸들러를 사용합니다([`RedisModule_BlockClientOnKeys()`](#redismodule_blockclientonkeys)에 제공한 privdata는 타임아웃 콜백에서 [`RedisModule_GetBlockedClientPrivateData`](#redismodule_getblockedclientprivatedata)를 통해 접근할 수 있습니다).

<span id="RedisModule_AbortBlock"></span>

### `RedisModule_AbortBlock`

```
int RedisModule_AbortBlock(RedisModuleBlockedClient *bc);
```

**사용 가능 버전:** 4.0.0

차단된 클라이언트의 차단 연산을 중단합니다. 어떤 콜백도 실행하지 않고 클라이언트의 차단이 해제됩니다.

<span id="RedisModule_SetDisconnectCallback"></span>

### `RedisModule_SetDisconnectCallback`

```
void RedisModule_SetDisconnectCallback(RedisModuleBlockedClient *bc,
                                       RedisModuleDisconnectFunc callback);
```

**사용 가능 버전:** 5.0.0

모듈이 [`RedisModule_UnblockClient()`](#redismodule_unblockclient)를 호출할 기회를 얻기 전에 차단된 클라이언트의 연결이 끊어지면 호출될 콜백을 설정합니다.

보통 이 콜백에서는 [`RedisModule_UnblockClient()`](#redismodule_unblockclient)를 안전하게 호출할 수 있도록 모듈 상태를 정리합니다. 그렇지 않으면 타임아웃이 큰 경우 클라이언트가 영원히 차단된 상태로 남게 됩니다.

참고:

1. 여기서 Reply* 계열 함수를 호출하는 것은 안전하지 않으며, 클라이언트가 이미 사라졌으므로 의미도 없습니다.

2. 타임아웃 때문에 클라이언트 연결이 끊어진 경우에는 이 콜백이 호출되지 않습니다. 이 경우 클라이언트의 차단이 자동으로 해제되고 타임아웃 콜백이 호출됩니다.

<span id="RedisModule_IsBlockedReplyRequest"></span>

### `RedisModule_IsBlockedReplyRequest`

```
int RedisModule_IsBlockedReplyRequest(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

차단된 클라이언트의 응답을 채우기 위해 모듈 명령이 호출되었으면 0이 아닌 값을 반환합니다.

<span id="RedisModule_IsBlockedTimeoutRequest"></span>

### `RedisModule_IsBlockedTimeoutRequest`

```
int RedisModule_IsBlockedTimeoutRequest(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

타임아웃된 차단된 클라이언트의 응답을 채우기 위해 모듈 명령이 호출되었으면 0이 아닌 값을 반환합니다.

<span id="RedisModule_GetBlockedClientPrivateData"></span>

### `RedisModule_GetBlockedClientPrivateData`

```
void *RedisModule_GetBlockedClientPrivateData(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

[`RedisModule_UnblockClient()`](#redismodule_unblockclient)로 설정한 비공개 데이터를 가져옵니다.

<span id="RedisModule_GetBlockedClientReadyKey"></span>

### `RedisModule_GetBlockedClientReadyKey`

```
RedisModuleString *RedisModule_GetBlockedClientReadyKey(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_BlockClientOnKeys()`](#redismodule_blockclientonkeys)로 차단된 클라이언트의 컨텍스트에서 응답 콜백이 호출될 때 준비된 키를 가져옵니다.

<span id="RedisModule_GetBlockedClientHandle"></span>

### `RedisModule_GetBlockedClientHandle`

```
RedisModuleBlockedClient *RedisModule_GetBlockedClientHandle(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 5.0.0

주어진 컨텍스트와 연결된 차단된 클라이언트를 가져옵니다. 모듈이 차단된 클라이언트 핸들의 참조를 보관하고 있어 이를 정리하려는 경우가 있으므로, 차단된 클라이언트의 응답 콜백과 타임아웃 콜백에서 유용합니다.

<span id="RedisModule_BlockedClientDisconnected"></span>

### `RedisModule_BlockedClientDisconnected`

```
int RedisModule_BlockedClientDisconnected(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 5.0.0

차단된 클라이언트의 해제(free) 콜백이 호출될 때, 클라이언트의 차단이 해제된 이유가 차단된 동안 연결이 끊어졌기 때문이면 true를 반환합니다.

<span id="section-thread-safe-contexts"></span>

## 스레드 안전 컨텍스트

<span id="RedisModule_GetThreadSafeContext"></span>

### `RedisModule_GetThreadSafeContext`

```
RedisModuleCtx *RedisModule_GetThreadSafeContext(RedisModuleBlockedClient *bc);
```

**사용 가능 버전:** 4.0.0

스레드 안에서 특정 모듈 API로 Redis 컨텍스트 호출을 하는 데 사용할 수 있는 컨텍스트를 반환합니다. 'bc'가 NULL이 아니면 모듈이 차단된 클라이언트에 바인딩되며, `RedisModule_Reply*` 계열 함수를 사용하여 클라이언트의 차단이 해제될 때 보낼 응답을 누적할 수 있습니다. 그렇지 않으면 스레드 안전 컨텍스트는 특정 클라이언트에서 분리됩니다.

응답이 아닌 API를 호출하려면 스레드 안전 컨텍스트를 다음과 같이 준비해야 합니다.

```
RedisModule_ThreadSafeContextLock(ctx);
... make your call here ...
RedisModule_ThreadSafeContextUnlock(ctx);
```

컨텍스트를 생성할 때 차단된 클라이언트를 사용했다면 `RedisModule_Reply*` 함수를 사용할 때는 이 작업이 필요하지 않습니다. 그렇지 않은 경우에는 `RedisModule_Reply`* 호출을 전혀 하지 않아야 합니다.

참고: 분리된 스레드 안전 컨텍스트를 생성한다면(bc가 NULL인 경우) [`RedisModule_GetDetachedThreadSafeContext`](#redismodule_getdetachedthreadsafecontext) 사용을 고려하세요. 이 함수는 모듈 ID도 유지하므로 로깅에 더 유용합니다.

<span id="RedisModule_CreateReplyBufferContext"></span>

### `RedisModule_CreateReplyBufferContext`

```
RedisModuleCtx *RedisModule_CreateReplyBufferContext(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 미출시

`ctx`의 응답 프로토콜을 사용하여 모듈이 소유하는 빈 응답 버퍼를 생성합니다. 입력은 명령 또는 차단된 클라이언트 콜백 컨텍스트, 차단된 클라이언트에 바인딩된 스레드 안전 컨텍스트, 다른 응답 버퍼 중 하나일 수 있습니다. 입력에 모듈이나 응답 대상이 없거나 모듈이 아직 로드 중이면 NULL을 반환합니다. 대기 중인 응답은 복사되지 않습니다.

버퍼는 입력 컨텍스트와 차단된 클라이언트보다 오래 유지될 수 있습니다. 모듈은 [`RedisModule_FreeThreadSafeContext()`](#redismodule_freethreadsafecontext)로 버퍼를 명시적으로 해제해야 합니다. 살아 있는 버퍼가 있으면 모듈을 언로드할 수 없습니다. 생성과 해제에는 서버 잠금이 필요하며, 일반 스레드 안전 컨텍스트를 사용하는 워커에서 호출할 때도 마찬가지입니다.

`RedisModule_ReplyWith`* 및 `RedisModule_ReplySet`*Length API는 서버 잠금 없이 버퍼에서 동작합니다. [`RedisModule_ReplyWithBufferedReply()`](#redismodule_replywithbufferedreply)는 버퍼의 내용을 대상으로 옮기고, 재사용할 수 있도록 버퍼를 비워 둡니다. 모듈은 직렬화, 이동, 인계, 정리 중에 동시 접근이 일어나지 않게 해야 합니다.

이 컨텍스트는 응답 전용입니다. 키 접근, [`RedisModule_Call()`](#redismodule_call), 서버 잠금 획득에는 사용하지 마세요.

<span id="RedisModule_GetDetachedThreadSafeContext"></span>

### `RedisModule_GetDetachedThreadSafeContext`

```
RedisModuleCtx *RedisModule_GetDetachedThreadSafeContext(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.9

특정 차단된 클라이언트와는 연결되지 않지만 모듈의 컨텍스트와는 연결된, 분리된 스레드 안전 컨텍스트를 반환합니다.

로깅 등의 목적으로 전역 컨텍스트를 오랫동안 보관하려는 모듈에 유용합니다.

<span id="RedisModule_FreeThreadSafeContext"></span>

### `RedisModule_FreeThreadSafeContext`

```
void RedisModule_FreeThreadSafeContext(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

스레드 안전 컨텍스트 또는 소유한 응답 버퍼를 해제합니다. 응답 버퍼의 경우 서버 잠금을 보유하고 있어야 하며, 호출자는 동시 접근이 일어나지 않게 해야 합니다. 완성되지 않은 컬렉션과 지연된 오류를 포함하여 게시되지 않은 내용은 폐기됩니다. 일반 스레드 안전 컨텍스트의 정리 및 잠금 요구 사항은 기존과 같습니다.

<span id="RedisModule_ThreadSafeContextLock"></span>

### `RedisModule_ThreadSafeContextLock`

```
void RedisModule_ThreadSafeContextLock(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

스레드 안전 API 호출을 실행하기 전에 서버 잠금을 획득합니다. 스레드 안전 컨텍스트에 연결된 차단된 클라이언트가 있을 때 `RedisModule_Reply*` 호출에는 필요하지 않습니다.

<span id="RedisModule_ThreadSafeContextTryLock"></span>

### `RedisModule_ThreadSafeContextTryLock`

```
int RedisModule_ThreadSafeContextTryLock(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.0.8

[`RedisModule_ThreadSafeContextLock`](#redismodule_threadsafecontextlock)과 비슷하지만, 서버 잠금이 이미 획득된 상태여도 이 함수는 차단되지 않습니다.

성공하면(잠금을 획득하면) `REDISMODULE_OK`가 반환되고, 그렇지 않으면 `REDISMODULE_ERR`가 반환되며 errno가 그에 맞게 설정됩니다.

<span id="RedisModule_ThreadSafeContextUnlock"></span>

### `RedisModule_ThreadSafeContextUnlock`

```
void RedisModule_ThreadSafeContextUnlock(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 4.0.0

스레드 안전 API 호출이 실행된 후 서버 잠금을 해제합니다.

<span id="section-module-keyspace-notifications-api"></span>

## 모듈 키스페이스 알림 API

<span id="RedisModule_SubscribeToKeyspaceEvents"></span>

### `RedisModule_SubscribeToKeyspaceEvents`

```
int RedisModule_SubscribeToKeyspaceEvents(RedisModuleCtx *ctx,
                                          int types,
                                          RedisModuleNotificationFunc callback);
```

**사용 가능 버전:** 4.0.9

키스페이스 알림을 구독합니다. 이는 키스페이스 알림 API의 저수준 버전입니다. 모듈은 키스페이스 이벤트가 발생할 때 알림을 받을 콜백을 등록할 수 있습니다.

알림 이벤트는 타입(문자열 이벤트, 집합 이벤트 등)별로 필터링되며, 구독자 콜백은 특정 이벤트 타입 마스크와 일치하는 이벤트만 받습니다.

[`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents)로 알림을 구독할 때 모듈은 구독자가 관심 있는 이벤트를 나타내는 이벤트 타입 마스크를 제공해야 합니다. 이 마스크는 다음 플래그를 OR로 조합한 값일 수 있습니다.

- `REDISMODULE_NOTIFY_GENERIC`: DEL, EXPIRE, RENAME 같은 일반 명령
- `REDISMODULE_NOTIFY_STRING`: 문자열 이벤트
- `REDISMODULE_NOTIFY_LIST`: 리스트 이벤트
- `REDISMODULE_NOTIFY_SET`: 집합 이벤트
- `REDISMODULE_NOTIFY_HASH`: 해시 이벤트
- `REDISMODULE_NOTIFY_ZSET`: 정렬 집합 이벤트
- `REDISMODULE_NOTIFY_EXPIRED`: 만료 이벤트
- `REDISMODULE_NOTIFY_EVICTED`: 제거(eviction) 이벤트
- `REDISMODULE_NOTIFY_STREAM`: 스트림 이벤트
- `REDISMODULE_NOTIFY_MODULE`: 모듈 타입 이벤트
- `REDISMODULE_NOTIFY_BITMAP`: 비트맵 이벤트(클래스 'b'). 네이티브 비트맵 키에 대한 SETBIT, BITFIELD, BITOP 쓰기는 이 클래스로 보고되지만, 문자열 비트맵에 대한 같은 명령은 계속 REDISMODULE_NOTIFY_STRING을 사용하므로, 모든 비트맵 쓰기를 원하는 모듈은 둘 다 구독해야 합니다. 이전 redismodule.h의 REDISMODULE_NOTIFY_ALL에는 이 플래그가 포함되지 않습니다.
- `REDISMODULE_NOTIFY_KEYMISS`: 키 미스 이벤트. 키 미스 이벤트는 읽기 명령 안에서 발생하는 유일한 이벤트 타입이라는 점에 유의하세요. 이 알림 안에서 쓰기 명령으로 RedisModule_Call을 수행하는 것은 잘못된 방식이며 권장하지 않습니다. 그렇게 하면 이벤트를 트리거한 읽기 명령이 AOF/레플리카로 복제됩니다.

- `REDISMODULE_NOTIFY_NEW`: 새 키 알림
- `REDISMODULE_NOTIFY_OVERWRITTEN`: 덮어쓰기 이벤트
- `REDISMODULE_NOTIFY_TYPE_CHANGED`: 타입 변경 이벤트
- `REDISMODULE_NOTIFY_KEY_TRIMMED`: 슬롯 마이그레이션 작업 후의 키 정리(trim) 이벤트
- `REDISMODULE_NOTIFY_RATE_LIMIT`: 속도 제한 이벤트
- `REDISMODULE_NOTIFY_ALL`: 모든 이벤트(`REDISMODULE_NOTIFY_KEYMISS`, REDISMODULE_NOTIFY_NEW, REDISMODULE_NOTIFY_OVERWRITTEN, REDISMODULE_NOTIFY_TYPE_CHANGED, REDISMODULE_NOTIFY_KEY_TRIMMED, REDISMODULE_NOTIFY_RATE_LIMIT 제외)
- `REDISMODULE_NOTIFY_LOADED`: 모듈에서만 사용할 수 있는 특별한 알림으로, 키가 영속 저장소에서 로드되었음을 나타냅니다. 이 이벤트가 발생할 때 주어진 키는 유지(retain)할 수 없으므로 대신 RedisModule_CreateStringFromString을 사용해야 한다는 점에 유의하세요.

키 이벤트와 키스페이스 이벤트는 구분하지 않으며, 키에 따라 수행할 동작을 필터링하는 것은 모듈의 몫입니다.

구독자 시그니처는 다음과 같습니다.

```
int (*RedisModuleNotificationFunc) (RedisModuleCtx *ctx, int type,
                                    const char *event,
                                    RedisModuleString *key);
```

`type`은 이벤트 타입 비트이며, 등록할 때 지정한 마스크와 일치해야 합니다. 이벤트 문자열은 실제로 실행되는 명령이고, key는 관련 Redis 키입니다.

알림 콜백은 클라이언트에 아무것도 보낼 수 없는 redis 컨텍스트로 실행되며, 이벤트가 발생한 db 번호가 선택된 db 번호로 설정됩니다.

모듈 알림이 동작하도록 redis.conf에서 알림을 활성화할 필요는 없습니다.

경고: 알림 콜백은 동기 방식으로 수행되므로 빨라야 합니다. 그렇지 않으면 Redis가 느려집니다. 오래 걸리는 동작이 필요하면 스레드를 사용하여 작업을 넘기세요.

또한 알림이 동기로 실행된다는 것은 알림 코드가 Redis 로직(명령 로직, 제거, 만료) 도중에 실행된다는 뜻입니다. 로직이 실행되는 동안 키스페이스를 변경하는 것은 위험하며 권장하지 않습니다. 키스페이스 이벤트에 쓰기 동작으로 반응하려면 [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob)을 참고하세요.

자세한 내용은 [https://redis.io/docs/latest/develop/use/keyspace-notifications/](https://redis.io/docs/latest/develop/use/keyspace-notifications/)를 참고하세요.

<span id="RedisModule_UnsubscribeFromKeyspaceEvents"></span>

### `RedisModule_UnsubscribeFromKeyspaceEvents`

```
int RedisModule_UnsubscribeFromKeyspaceEvents(RedisModuleCtx *ctx,
                                              int types,
                                              RedisModuleNotificationFunc callback);
```

**사용 가능 버전:** 8.2.0

[`RedisModule_UnsubscribeFromKeyspaceEvents`](#redismodule_unsubscribefromkeyspaceevents) - 특정 이벤트 타입의 키스페이스 알림에서 모듈의 콜백을 등록 해제합니다.

이 함수는 이벤트 마스크와 콜백 함수로 식별되는, 이전에 등록한 구독을 제거합니다. 모듈에 특정 이벤트의 알림이 더 이상 필요하지 않을 때 성능 오버헤드를 줄이는 데 유용합니다.

매개변수:

- ctx: 호출하는 모듈과 연결된 `RedisModuleCtx`입니다.
- types: 구독을 해제할 키스페이스 알림 타입을 나타내는 이벤트 마스크입니다.
- callback: 이 이벤트에 대해 원래 등록했던 콜백 함수 포인터입니다.

반환값:

- 구독을 성공적으로 제거하면 `REDISMODULE_OK`.
- 일치하는 구독을 찾지 못했거나 유효하지 않은 매개변수가 제공되었으면 `REDISMODULE_ERR`.

<span id="RedisModule_SubscribeToKeyspaceEventsWithSubkeys"></span>

### `RedisModule_SubscribeToKeyspaceEventsWithSubkeys`

```
int RedisModule_SubscribeToKeyspaceEventsWithSubkeys(RedisModuleCtx *ctx,
                                                     int types,
                                                     int flags,
                                                     RedisModuleNotificationWithSubkeysFunc callback);
```

**사용 가능 버전:** 8.8.0

하위 키(subkey) 정보가 포함된 키스페이스 알림을 구독합니다.

이는 [`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents)의 확장 버전입니다. 하위 키가 있으면 `subkeys` 배열과 `count`가 콜백에 전달됩니다. `subkeys`에는 영향을 받은 하위 키의 이름만 포함되고(값은 포함되지 않음), `count`는 요소의 개수입니다. 명령에 같은 하위 키가 두 번 이상 나타나면 배열에 중복이 포함될 수 있습니다(예: HSET key f1 v1 f1 v2는 subkeys=["f1","f1"], count=2를 생성합니다). 하위 키가 없으면 `subkeys`는 NULL이고 `count`는 0입니다. 하위 키가 없는 이벤트가 전달되는지는 `flags` 매개변수에 따라 달라집니다(아래 참고).

`types`는 모듈이 관심 있는 이벤트 타입의 비트 마스크입니다([`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents)와 같은 `REDISMODULE_NOTIFY_`* 플래그 사용).

`flags`는 전달 필터링을 제어합니다.

- `REDISMODULE_NOTIFY_FLAG_NONE`: 하위 키의 유무와 관계없이 일치하는 모든 이벤트에 대해 콜백이 호출되므로, 별도의 [`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents) 등록을 생략할 수 있습니다.
- `REDISMODULE_NOTIFY_FLAG_SUBKEYS_REQUIRED`: 하위 키가 비어 있지 않을 때만 콜백이 호출됩니다. 하위 키 정보가 없는 이벤트(예: SET, EXPIRE, DEL)는 건너뜁니다.

콜백 시그니처는 다음과 같습니다.
void callback(`RedisModuleCtx` *ctx, int type, const char *event,
RedisModuleString *key, RedisModuleString **subkeys, int count);

subkeys 배열과 그 내용은 콜백이 실행되는 동안에만 유효합니다. 내부 객체는 스택에 할당되었거나 임시 객체일 수 있으므로 [`RedisModule_RetainString`](#redismodule_retainstring)을 사용해서는 안 됩니다. 콜백 이후에도 하위 키를 유지하려면(예: [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob) 콜백에서) 반환하기 전에 [`RedisModule_HoldString`](#redismodule_holdstring)(정적 객체를 복사하여 처리함)이나 [`RedisModule_CreateStringFromString`](#redismodule_createstringfromstring)을 사용하여 깊은 복사를 만드세요.

<span id="RedisModule_UnsubscribeFromKeyspaceEventsWithSubkeys"></span>

### `RedisModule_UnsubscribeFromKeyspaceEventsWithSubkeys`

```
int RedisModule_UnsubscribeFromKeyspaceEventsWithSubkeys(RedisModuleCtx *ctx,
                                                         int types,
                                                         int flags,
                                                         RedisModuleNotificationWithSubkeysFunc callback);
```

**사용 가능 버전:** 8.8.0

특정 이벤트 타입에 대해 하위 키가 포함된 키스페이스 알림에서 모듈의 콜백을 등록 해제합니다.

이 함수는 이벤트 마스크, 전달 플래그, 콜백 함수로 식별되는, 이전에 등록한 구독을 제거합니다.

매개변수:

- ctx: 호출하는 모듈과 연결된 `RedisModuleCtx`입니다.
- types: 구독을 해제할 알림 타입을 나타내는 이벤트 마스크입니다.
- flags: 등록할 때 사용한 전달 플래그입니다.
- callback: 원래 등록했던 콜백 함수 포인터입니다.

반환값:

- 구독을 성공적으로 제거하면 `REDISMODULE_OK`.
- 일치하는 구독을 찾지 못했으면 `REDISMODULE_ERR`.

<span id="RedisModule_AddPostNotificationJob"></span>

### `RedisModule_AddPostNotificationJob`

```
int RedisModule_AddPostNotificationJob(RedisModuleCtx *ctx,
                                       RedisModulePostNotifyJobFunc callback,
                                       void *privdata,
                                       void (*free_privdata)(void*));
```

**사용 가능 버전:** 7.2.0

키스페이스 알림 콜백 안에서 실행 중일 때 쓰기 연산을 수행하는 것은 위험하며 절대 권장하지 않습니다([`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents) 참고). 이런 상황에서도 쓰기 동작을 수행할 수 있도록 Redis는 [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob) API를 제공합니다. 이 API를 사용하면 다음 조건이 충족됨이 보장될 때 Redis가 호출할 작업 콜백을 등록할 수 있습니다.

1. 어떤 쓰기 연산이든 안전하게 수행할 수 있습니다.
2. 작업이 키스페이스 알림과 함께 원자적으로 호출됩니다.

하나의 작업이 키스페이스 알림을 트리거하고, 그 알림이 다시 더 많은 작업을 트리거할 수 있다는 점에 유의하세요. 이 때문에 무한 루프에 빠질 우려가 있습니다. 무한 루프는 모듈에서 수정해야 하는 논리적 버그로 간주합니다. 실행을 중단하여 무한 루프를 막으려고 하면 기능의 정확성이 깨질 수 있으므로, Redis는 모듈을 무한 루프로부터 보호하려고 시도하지 않습니다.

'`free_pd`'는 NULL일 수 있으며, 이 경우 사용되지 않습니다.

성공하면 `REDISMODULE_OK`를 반환하고, 디스크에서 데이터(AOF 또는 RDB)를 로드하는 동안 호출되었거나 인스턴스가 읽기 전용 레플리카이면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_AddPostNotificationJobForKey"></span>

### `RedisModule_AddPostNotificationJobForKey`

```
int RedisModule_AddPostNotificationJobForKey(RedisModuleCtx *ctx,
                                             RedisModulePostNotifyJobPerKeyFunc callback,
                                             RedisModuleString *key,
                                             void *privdata,
                                             void (*free_privdata)(void*));
```

**사용 가능 버전:** 8.10.0

키별로 실행되는, [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob)의 자매 API입니다. 키스페이스 알림 핸들러(이 API의 범위인 단일 키 컨텍스트) 안에서만 호출할 수 있습니다. 각 호출은 작업을 호출자가 제공한 `key`에 바인딩하므로, MSET처럼 키마다 알림을 하나씩 내보내는 다중 키 명령은 영향을 받는 키마다 작업을 하나씩 등록할 수 있습니다.

실행 일정(이것이 키별 API와 [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob)을 구분하는 점이며, 이 API를 선택하면 다음 내용이 모두 적용됩니다):

- 모든 `call()`의 끝에서 실행되므로, MULTI/EXEC와 스크립트(EVAL/FCALL)의 하위 명령 사이에서 키별 효과를 관찰할 수 있습니다.
- AOF 재생 중에는 재생되는 모든 명령(단일 명령과 MULTI/EXEC의 각 하위 명령)의 끝에서 실행되므로, 다시 로드할 때 키별 상태가 재구성됩니다.
- 하위 명령 루프 밖에서 등록된 작업(예: 독립 실행 명령이 등록한 작업)은 가장 바깥쪽 실행 단위의 끝에서 실행됩니다. 실행은 공통 afterCommand() 핫 패스가 아니라 execCommand(multi.c), scriptCall(script.c), AOF 재생에서의 명시적인 드레인을 통해 이루어지므로, 이 기능을 사용하지 않는 독립 실행 명령에는 비용이 전혀 들지 않습니다.

작업은 제출된 순서대로 실행됩니다. `key`는 유효한 `RedisModuleString`이어야 합니다. 구현은 자체 참조를 획득하며, 호출자는 자신의 참조에 대한 소유권을 유지합니다. `free_pd`는 NULL일 수 있습니다.

단계 간 계약:

- 콜백은 [`RedisModule_SetKeyMeta`](#redismodule_setkeymeta) / [`RedisModule_GetKeyMeta`](#redismodule_getkeymeta)를 통한 모듈 연결 키 메타데이터처럼 복제되지 않고 AOF에도 저장되지 않는 상태만 건드려야 합니다(MUST). 같은 콜백이 마스터에서, 마스터가 전파한 명령을 받는 모든 레플리카에서, 그리고 AOF 재생 중에 실행됩니다. 각 인스턴스는 키별 상태를 독립적으로 유지하며, 모두 같은 KSN 스트림에 대해 같은 콜백을 실행하므로 상태가 수렴합니다.
- 콜백 안에서 키스페이스를 건드리는 것(예: `RedisModule_Call(..., "!...")`)은 계약 위반입니다. AOF 재생 시에는 AOF를 증폭시키고, 레플리카에서는 레플리카가 마스터와 달라지게 만듭니다. 런타임이 이를 강제합니다. 키별 콜백이 실행되는 동안 [`RedisModule_Call`](#redismodule_call)은 거부됩니다(errno == EINVAL과 함께 NULL을 반환하고 경고를 로그에 남기거나, `CALL_REPLIES_AS_ERRORS`가 요청된 경우 `-ERR` 호출 응답을 반환합니다).
- 콜백 안에서 키스페이스 알림을 발생시키는 것([`RedisModule_NotifyKeyspaceEvent`](#redismodule_notifykeyspaceevent) / [`RedisModule_NotifyKeyspaceEventWithSubkeys`](#redismodule_notifykeyspaceeventwithsubkeys))도 마찬가지로 거부됩니다(`REDISMODULE_ERR`를 반환하고 경고를 로그에 남깁니다). 중첩된 알림은 큐를 비우는 도중에 키별 작업을 추가로 큐에 넣을 수 있으므로, 콜백이 알림 후 큐에 부작용을 일으키지 않도록 하는 것입니다.

성공하면 `REDISMODULE_OK`를 반환하고, 키스페이스 알림 핸들러 밖에서 호출하면 `REDISMODULE_ERR`를 반환합니다. 이 API는 AOF 재생 중 읽기 전용 레플리카에서도 허용되므로, 키별 상태는 인스턴스가 관찰하는 키스페이스 이벤트와 계속 동기화된 상태를 유지합니다.

<span id="RedisModule_GetNotifyKeyspaceEvents"></span>

### `RedisModule_GetNotifyKeyspaceEvents`

```
int RedisModule_GetNotifyKeyspaceEvents(void);
```

**사용 가능 버전:** 6.0.0

구성된 notify-keyspace-events 비트맵을 가져옵니다(`RedisModuleNotificationFunc`에서 추가 필터링에 사용할 수 있습니다).

<span id="RedisModule_NotifyKeyspaceEvent"></span>

### `RedisModule_NotifyKeyspaceEvent`

```
int RedisModule_NotifyKeyspaceEvent(RedisModuleCtx *ctx,
                                    int type,
                                    const char *event,
                                    RedisModuleString *key);
```

**사용 가능 버전:** 6.0.0

notifyKeyspaceEvent를 모듈에 노출합니다.

<span id="RedisModule_NotifyKeyspaceEventWithSubkeys"></span>

### `RedisModule_NotifyKeyspaceEventWithSubkeys`

```
int RedisModule_NotifyKeyspaceEventWithSubkeys(RedisModuleCtx *ctx,
                                               int type,
                                               const char *event,
                                               ;
```

**사용 가능 버전:** 8.8.0

[`RedisModule_NotifyKeyspaceEvent`](#redismodule_notifykeyspaceevent)와 비슷하지만, 하위 키가 제공되면 하위 키 수준 알림도 발생시킵니다. 서버 구성에 따라 키 수준(keyspace/keyevent) 채널과 하위 키 수준(subkeyspace/subkeyevent/subkeyspaceitem/subkeyspaceevent) 채널 모두에 발행됩니다.

[`RedisModule_NotifyKeyspaceEvent`](#redismodule_notifykeyspaceevent)의 확장 버전이며 실제로 이를 대체할 수 있습니다. subkeys=NULL, count=0으로 호출하면 [`RedisModule_NotifyKeyspaceEvent`](#redismodule_notifykeyspaceevent)와 동일하게 동작합니다.

<span id="section-modules-cluster-api"></span>

## 모듈 클러스터 API

<span id="RedisModule_RegisterClusterMessageReceiver"></span>

### `RedisModule_RegisterClusterMessageReceiver`

```
void RedisModule_RegisterClusterMessageReceiver(RedisModuleCtx *ctx,
                                                uint8_t type,
                                                RedisModuleClusterMessageReceiver callback);
```

**사용 가능 버전:** 5.0.0

'type' 유형의 클러스터 메시지를 받을 콜백 수신자를 등록합니다. 이미 등록된 콜백이 있으면 콜백 함수를 제공된 함수로 교체합니다. 콜백이 NULL로 설정되어 있고 이 함수에 대한 콜백이 이미 있으면 콜백 등록을 해제합니다(따라서 이 API 호출은 수신자를 삭제할 때도 사용합니다).

<span id="RedisModule_SendClusterMessage"></span>

### `RedisModule_SendClusterMessage`

```
int RedisModule_SendClusterMessage(RedisModuleCtx *ctx,
                                   const char *target_id,
                                   uint8_t type,
                                   const char *msg,
                                   uint32_t len);
```

**사용 가능 버전:** 5.0.0

`target`이 NULL이면 클러스터의 모든 노드에 메시지를 보내고, 그렇지 않으면 지정된 대상에 보냅니다. 대상은 수신자 콜백이나 노드 순회 함수가 반환하는 `REDISMODULE_NODE_ID_LEN`바이트 노드 ID입니다.

메시지를 성공적으로 보냈으면 `REDISMODULE_OK`를 반환하고, 노드가 연결되어 있지 않거나 해당 노드 ID가 알려진 클러스터 노드에 대응하지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetClusterNodesList"></span>

### `RedisModule_GetClusterNodesList`

```
char **RedisModule_GetClusterNodesList(RedisModuleCtx *ctx, size_t *numnodes);
```

**사용 가능 버전:** 5.0.0

문자열 포인터 배열을 반환합니다. 각 문자열 포인터는 정확히 `REDISMODULE_NODE_ID_LEN`바이트인 클러스터 노드 ID를 가리킵니다(null 종료 문자 없음). 반환된 노드 ID의 개수는 `*numnodes`에 저장됩니다. 다만 Redis Cluster가 활성화되지 않은 Redis 인스턴스에서 실행 중인 모듈이 이 함수를 호출하면 NULL을 대신 반환합니다.

반환된 ID를 [`RedisModule_GetClusterNodeInfo()`](#redismodule_getclusternodeinfo)와 함께 사용하면 개별 노드에 관한 자세한 정보를 얻을 수 있습니다.

이 함수가 반환한 배열은 [`RedisModule_FreeClusterNodesList()`](#redismodule_freeclusternodeslist) 함수로 해제해야 합니다.

예:

```
size_t count, j;
char **ids = RedisModule_GetClusterNodesList(ctx,&count);
for (j = 0; j < count; j++) {
    RedisModule_Log(ctx,"notice","Node %.*s",
        REDISMODULE_NODE_ID_LEN,ids[j]);
}
RedisModule_FreeClusterNodesList(ids);
```

<span id="RedisModule_FreeClusterNodesList"></span>

### `RedisModule_FreeClusterNodesList`

```
void RedisModule_FreeClusterNodesList(char **ids);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_GetClusterNodesList`](#redismodule_getclusternodeslist)로 얻은 노드 목록을 해제합니다.

<span id="RedisModule_GetMyClusterID"></span>

### `RedisModule_GetMyClusterID`

```
const char *RedisModule_GetMyClusterID(void);
```

**사용 가능 버전:** 5.0.0

이 노드의 ID(`REDISMODULE_CLUSTER_ID_LEN`바이트)를 반환하며, 클러스터가 비활성화되어 있으면 NULL을 반환합니다.

<span id="RedisModule_GetClusterSize"></span>

### `RedisModule_GetClusterSize`

```
size_t RedisModule_GetClusterSize(void);
```

**사용 가능 버전:** 5.0.0

상태(handshake, noaddress, ...)와 관계없이 클러스터의 노드 수를 반환합니다. 따라서 실제 활성 노드 수는 이 수보다 작을 수 있지만 더 클 수는 없습니다. 인스턴스가 클러스터 모드가 아니면 0을 반환합니다.

<span id="RedisModule_GetClusterNodeInfo"></span>

### `RedisModule_GetClusterNodeInfo`

```
int RedisModule_GetClusterNodeInfo(RedisModuleCtx *ctx,
                                   const char *id,
                                   char *ip,
                                   char *master_id,
                                   int *port,
                                   int *flags);
```

**사용 가능 버전:** 5.0.0

지정된 'id'를 ID로 가진 노드의 정보를 채운 다음 `REDISMODULE_OK`를 반환합니다. 노드 ID의 형식이 잘못되었거나 이 로컬 노드의 관점에서 해당 노드 ID가 존재하지 않으면 `REDISMODULE_ERR`를 반환합니다.

특정 정보를 채울 필요가 없으면 인수 `ip`, `master_id`, `port`, `flags`는 NULL일 수 있습니다. `ip`와 `master_id`(인스턴스가 슬레이브인 경우에만 채워짐)를 지정하는 경우, 이들은 각각 최소 INET6_ADDRSTRLEN(46)바이트와 `REDISMODULE_NODE_ID_LEN`바이트를 담는 버퍼를 가리켜야 합니다. `ip`와 `master_id`로 기록되는 문자열은 null로 종료되지 않습니다.

보고되는 플래그 목록은 다음과 같습니다.

- `REDISMODULE_NODE_MYSELF`:       현재 노드
- `REDISMODULE_NODE_MASTER`:       노드가 마스터임
- `REDISMODULE_NODE_SLAVE`:        노드가 레플리카임
- `REDISMODULE_NODE_PFAIL`:        현재 노드가 보기에 해당 노드에 장애가 있음
- `REDISMODULE_NODE_FAIL`:         해당 노드에 장애가 있다고 클러스터가 합의함
- `REDISMODULE_NODE_NOFAILOVER`:   슬레이브가 절대 장애 조치를 하지 않도록 구성됨
- `REDISMODULE_NODE_PORT_TLS`:     반환된 포트가 TLS 포트임(Redis 8.12에서 추가됨)

<span id="RedisModule_GetClusterNodeSlotRanges"></span>

### `RedisModule_GetClusterNodeSlotRanges`

```
RedisModuleSlotRangeArray *RedisModule_GetClusterNodeSlotRanges(RedisModuleCtx *ctx,
                                                                const char *nodeid);
```

**사용 가능 버전:** 8.10.0

`nodeid`로 식별되는 클러스터 노드가 소유한 슬롯 범위를 반환합니다.

선택적으로 `ctx`를 제공하여 자동 메모리 관리를 활성화할 수 있습니다. 클러스터 모드가 비활성화되어 있거나(클러스터 노드가 존재하지 않음) `nodeid`와 일치하는 노드가 없으면 빈 배열을 반환합니다. 노드가 레플리카이면 그 마스터의 슬롯 범위를 반환합니다.

반환된 배열은 [`RedisModule_ClusterFreeSlotRanges()`](#redismodule_clusterfreeslotranges)로 해제해야 합니다.

<span id="RedisModule_SetClusterFlags"></span>

### `RedisModule_SetClusterFlags`

```
void RedisModule_SetClusterFlags(RedisModuleCtx *ctx, uint64_t flags);
```

**사용 가능 버전:** 5.0.0

Redis Cluster의 일반적인 동작을 변경하기 위해, 특히 특정 기능을 비활성화할 목적으로 Redis Cluster 플래그를 설정합니다. 클러스터 API를 사용하여 다른 분산 시스템을 만들면서도 Redis Cluster 메시지 버스는 그대로 사용하려는 모듈에 유용합니다. 설정할 수 있는 플래그는 다음과 같습니다.

- `CLUSTER_MODULE_FLAG_NO_FAILOVER`
- `CLUSTER_MODULE_FLAG_NO_REDIRECTION`

각 플래그의 효과는 다음과 같습니다.

- `NO_FAILOVER`: Redis Cluster 슬레이브가 죽은 마스터에 대해 장애 조치를 하지 못하게 합니다. 레플리카 마이그레이션 기능도 비활성화합니다.

- `NO_REDIRECTION`: 모든 노드가 Redis Cluster 알고리즘에 따른 파티셔닝을 시도하지 않고 모든 키를 받아들입니다. 슬롯 정보는 여전히 클러스터 전체에 전파되지만 효과는 없습니다.

<span id="RedisModule_ClusterDisableTrim"></span>

### `RedisModule_ClusterDisableTrim`

```
int RedisModule_ClusterDisableTrim(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 8.4.1

[`RedisModule_ClusterDisableTrim`](#redismodule_clusterdisabletrim)은 모듈이 슬롯 마이그레이션 후의 슬롯 트리밍을 일시적으로 막을 수 있게 합니다. 마이그레이션 중인 슬롯의 키에 의존하는 비동기 작업이 모듈에 있을 때 유용합니다. 이러한 키는 그대로 두면 트리밍되기 때문입니다.

모듈은 해당 작업을 완료하면 [`RedisModule_ClusterEnableTrim`](#redismodule_clusterenabletrim)을 호출하여 트리밍을 다시 활성화해야 합니다.

트리밍은 참조 카운터를 사용합니다. [`RedisModule_ClusterDisableTrim`](#redismodule_clusterdisabletrim)을 호출할 때마다 카운터가 증가하고, [`RedisModule_ClusterEnableTrim`](#redismodule_clusterenabletrim)을 호출할 때마다 감소합니다. 카운터가 0보다 큰 동안에는 트리밍이 비활성화된 상태로 유지됩니다.

자동 슬롯 트리밍을 비활성화합니다.

<span id="RedisModule_ClusterEnableTrim"></span>

### `RedisModule_ClusterEnableTrim`

```
int RedisModule_ClusterEnableTrim(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 8.4.1

자동 슬롯 트리밍을 활성화합니다. [`RedisModule_ClusterDisableTrim`](#redismodule_clusterdisabletrim)의 설명도 참고하세요.

<span id="RedisModule_ClusterKeySlot"></span>

### `RedisModule_ClusterKeySlot`

```
unsigned int RedisModule_ClusterKeySlot(RedisModuleString *key);
```

**사용 가능 버전:** 7.4.0

`CLUSTER KEYSLOT` 명령과 비슷하게 키의 클러스터 슬롯을 반환합니다. 이 함수는 클러스터 모드가 활성화되어 있지 않아도 동작합니다.

<span id="RedisModule_ClusterKeySlotC"></span>

### `RedisModule_ClusterKeySlotC`

```
unsigned int RedisModule_ClusterKeySlotC(const char *keystr, size_t keylen);
```

**사용 가능 버전:** 8.4.0

[`RedisModule_ClusterKeySlot`](#redismodule_clusterkeyslot)과 비슷하지만 char 포인터와 길이를 받습니다. `CLUSTER KEYSLOT` 명령과 비슷하게 키의 클러스터 슬롯을 반환합니다. 이 함수는 클러스터 모드가 활성화되어 있지 않아도 동작합니다.

<span id="RedisModule_ClusterCanonicalKeyNameInSlot"></span>

### `RedisModule_ClusterCanonicalKeyNameInSlot`

```
const char *RedisModule_ClusterCanonicalKeyNameInSlot(unsigned int slot);
```

**사용 가능 버전:** 7.4.0

키로 사용하거나 키 안의 해시 태그로 사용하면 그 키가 주어진 클러스터 슬롯에 매핑되는 짧은 문자열을 반환합니다. 슬롯이 유효한 슬롯이 아니면 NULL을 반환합니다.

<span id="RedisModule_ClusterCanAccessKeysInSlot"></span>

### `RedisModule_ClusterCanAccessKeysInSlot`

```
int RedisModule_ClusterCanAccessKeysInSlot(int slot);
```

**사용 가능 버전:** 8.4.0

지정된 슬롯의 키에 이 노드가 접근할 수 있으면 1을, 그렇지 않으면 0을 반환합니다.

이 함수는 다음과 같은 경우에 1을 반환합니다.

- 슬롯을 이 노드가 소유하거나, 이 노드가 레플리카일 때 그 마스터가 소유한 경우
- 이전 슬롯 마이그레이션 방식(CLUSTER SETSLOT <slot> IMPORTING ..)으로 슬롯을 가져오는 중인 경우
- 클러스터 모드가 아닌 경우(모든 슬롯에 접근 가능)

다음의 경우 0을 반환합니다.

- 유효하지 않은 슬롯 번호(< 0 또는 >= 16384)
- 다른 노드가 소유한 슬롯

<span id="RedisModule_ClusterPropagateForSlotMigration"></span>

### `RedisModule_ClusterPropagateForSlotMigration`

```
int RedisModule_ClusterPropagateForSlotMigration(RedisModuleCtx *ctx,
                                                 const char *cmdname,
                                                 const char *fmt,
                                                 ...);
```

**사용 가능 버전:** 8.4.0

슬롯 마이그레이션과 함께 명령을 전파합니다.

이 함수를 사용하면 모듈이 슬롯 마이그레이션의 일부로 대상 노드에 보낼 명령을 추가할 수 있습니다. 다음 이벤트 중 하나가 진행되는 동안에만 호출해야 합니다.

- `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_MODULE_PROPAGATE`: 실제 슬롯 데이터 마이그레이션이 시작되기 전에 명령이 전달됩니다. 이 이벤트는 슬롯 스냅샷 전달이 시작되기 직전에 포크된 자식 프로세스에서 발생합니다.
- `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_MODULE_PROPAGATE_END`: 마이그레이션의 맨 마지막, 즉 STREAM-EOF를 대상에 보내기 직전에 명령이 전달됩니다. 이 이벤트는 슬롯 쓰기가 일시 중지된 동안 메인 프로세스에서 발생합니다.

여러 명령을 복제하기 위해 같은 이벤트 안에서 이 함수를 여러 번 호출할 수 있습니다.

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값으로 설정합니다.

- EINVAL: 함수 인수 또는 형식 지정자가 유효하지 않습니다.
- EBADF: 올바른 컨텍스트에서 호출되지 않았습니다. 예를 들어 위에 나열된 이벤트 중 하나에서 호출되지 않은 경우입니다.
- ENOENT: 명령이 존재하지 않습니다.
- ENOTSUP: 명령이 여러 슬롯에 걸쳐 있습니다.
- ERANGE: 마이그레이션 중인 슬롯 범위에 속하지 않는 키가 명령에 포함되어 있습니다.

<span id="RedisModule_ClusterGetLocalSlotRanges"></span>

### `RedisModule_ClusterGetLocalSlotRanges`

```
RedisModuleSlotRangeArray *RedisModule_ClusterGetLocalSlotRanges(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 8.4.0

노드가 로컬로 소유한 슬롯 범위를 반환합니다.

선택적으로 `ctx`를 제공하여 자동 메모리 관리를 활성화할 수 있습니다. 클러스터 모드가 비활성화되어 있으면 배열에 모든 슬롯(0–16383)이 포함됩니다. 노드가 레플리카이면 그 마스터의 슬롯 범위를 반환합니다.

반환된 배열은 [`RedisModule_ClusterFreeSlotRanges()`](#redismodule_clusterfreeslotranges)로 해제해야 합니다.

<span id="RedisModule_ClusterFreeSlotRanges"></span>

### `RedisModule_ClusterFreeSlotRanges`

```
void RedisModule_ClusterFreeSlotRanges(RedisModuleCtx *ctx,
                                       RedisModuleSlotRangeArray *slots);
```

**사용 가능 버전:** 8.4.0

[`RedisModule_ClusterGetLocalSlotRanges()`](#redismodule_clustergetlocalslotranges)가 반환한 슬롯 범위 배열을 해제합니다. 배열을 컨텍스트와 함께 생성한 경우에만 `ctx` 포인터를 전달하세요.

<span id="section-modules-timers-api"></span>

## 모듈 타이머 API

모듈 타이머는 고정밀 "그린 타이머" 추상화입니다. 모든 모듈이 수백만 개의 타이머도 문제없이 등록할 수 있으며, 이때 실제 이벤트 루프에는 다음 이벤트를 처리하도록 모듈 타이머 하위 시스템을 깨우는 데 쓰는 타이머 하나만 있습니다.

모든 타이머는 만료 시간 순으로 정렬되어 기수 트리(radix tree)에 저장됩니다. 메인 Redis 이벤트 루프의 타이머 콜백이 호출되면 이미 만료된 타이머를 모두 하나씩 차례로 처리하려고 시도합니다. 그런 다음 다음에 처리할 모듈 타이머가 만료될 때 만료되는 타이머를 등록하고 이벤트 루프로 다시 들어갑니다.

활성 타이머 목록이 0으로 줄어들 때마다 메인 이벤트 루프 타이머의 등록을 해제하므로, 이 기능을 사용하지 않을 때는 오버헤드가 없습니다.

<span id="RedisModule_CreateTimer"></span>

### `RedisModule_CreateTimer`

```
RedisModuleTimerID RedisModule_CreateTimer(RedisModuleCtx *ctx,
                                           mstime_t period,
                                           RedisModuleTimerProc callback,
                                           void *data);
```

**사용 가능 버전:** 5.0.0

`period`밀리초 후에 발생하여 `data`를 인수로 지정된 함수를 호출하는 새 타이머를 생성합니다. 반환된 타이머 ID는 타이머의 정보를 얻거나 타이머가 발생하기 전에 중지하는 데 사용할 수 있습니다. 반복 타이머(`RedisModuleTimerProc` 콜백 안에서 타이머를 다시 등록)라는 일반적인 사용 사례에서는 이 API를 언제 호출하는지가 중요합니다. 'callback'의 시작 부분에서 호출하면 이벤트가 'period'마다 발생합니다. 'callback'의 끝부분에서 호출하면 이벤트 사이에 'period'밀리초의 간격이 생깁니다. ('callback'을 실행하는 데 걸리는 시간이 무시할 만한 수준이면 위의 두 설명은 같은 의미입니다.)

<span id="RedisModule_StopTimer"></span>

### `RedisModule_StopTimer`

```
int RedisModule_StopTimer(RedisModuleCtx *ctx,
                          RedisModuleTimerID id,
                          void **data);
```

**사용 가능 버전:** 5.0.0

타이머를 중지합니다. 타이머를 찾았고, 호출한 모듈에 속하며, 중지되었으면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환합니다. data 포인터가 NULL이 아니면 타이머를 생성할 때의 data 인수 값으로 설정됩니다.

<span id="RedisModule_GetTimerInfo"></span>

### `RedisModule_GetTimerInfo`

```
int RedisModule_GetTimerInfo(RedisModuleCtx *ctx,
                             RedisModuleTimerID id,
                             uint64_t *remaining,
                             void **data);
```

**사용 가능 버전:** 5.0.0

타이머에 관한 정보, 즉 발생하기까지 남은 시간(밀리초)과 타이머에 연결된 비공개 데이터 포인터를 얻습니다. 지정된 타이머가 존재하지 않거나 다른 모듈에 속하면 아무 정보도 반환하지 않고 `REDISMODULE_ERR`를 반환하며, 그렇지 않으면 `REDISMODULE_OK`를 반환합니다. 호출자에게 특정 정보가 필요하지 않으면 remaining 또는 data 인수는 NULL일 수 있습니다.

<span id="section-modules-eventloop-api"></span>

## 모듈 이벤트 루프 API

<span id="RedisModule_EventLoopAdd"></span>

### `RedisModule_EventLoopAdd`

```
int RedisModule_EventLoopAdd(int fd,
                             int mask,
                             RedisModuleEventLoopFunc func,
                             void *user_data);
```

**사용 가능 버전:** 7.0.0

이벤트 루프에 파이프/소켓 이벤트를 추가합니다.

- `mask`는 다음 값 중 하나여야 합니다.

    - `REDISMODULE_EVENTLOOP_READABLE`
    - `REDISMODULE_EVENTLOOP_WRITABLE`
    - `REDISMODULE_EVENTLOOP_READABLE | REDISMODULE_EVENTLOOP_WRITABLE`

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값으로 설정합니다.

- ERANGE: `fd`가 음수이거나 Redis 구성 `maxclients`보다 큽니다.
- EINVAL: `callback`이 NULL이거나 `mask` 값이 유효하지 않습니다.

내부 오류가 발생하면 `errno`가 다른 값을 가질 수도 있습니다.

예:

```
void onReadable(int fd, void *user_data, int mask) {
    char buf[32];
    int bytes = read(fd,buf,sizeof(buf));
    printf("Read %d bytes \n", bytes);
}
RedisModule_EventLoopAdd(fd, REDISMODULE_EVENTLOOP_READABLE, onReadable, NULL);
```

<span id="RedisModule_EventLoopDel"></span>

### `RedisModule_EventLoopDel`

```
int RedisModule_EventLoopDel(int fd, int mask);
```

**사용 가능 버전:** 7.0.0

이벤트 루프에서 파이프/소켓 이벤트를 삭제합니다.

- `mask`는 다음 값 중 하나여야 합니다.

    - `REDISMODULE_EVENTLOOP_READABLE`
    - `REDISMODULE_EVENTLOOP_WRITABLE`
    - `REDISMODULE_EVENTLOOP_READABLE | REDISMODULE_EVENTLOOP_WRITABLE`

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값으로 설정합니다.

- ERANGE: `fd`가 음수이거나 Redis 구성 `maxclients`보다 큽니다.
- EINVAL: `mask` 값이 유효하지 않습니다.

<span id="RedisModule_EventLoopAddOneShot"></span>

### `RedisModule_EventLoopAddOneShot`

```
int RedisModule_EventLoopAddOneShot(RedisModuleEventLoopOneShotFunc func,
                                    void *user_data);
```

**사용 가능 버전:** 7.0.0

다른 스레드에서 이 함수를 호출하여 Redis 메인 스레드에서 콜백을 실행시킬 수 있습니다. 성공하면 `REDISMODULE_OK`를 반환합니다. `func`가 NULL이면 `REDISMODULE_ERR`를 반환하고 errno를 EINVAL로 설정합니다.

<span id="section-modules-acl-api"></span>

## 모듈 ACL API

Redis 내부의 인증과 권한 부여에 대한 훅을 구현합니다.

<span id="RedisModule_CreateModuleUser"></span>

### `RedisModule_CreateModuleUser`

```
RedisModuleUser *RedisModule_CreateModuleUser(const char *name);
```

**사용 가능 버전:** 6.0.0

모듈이 클라이언트를 인증하는 데 사용할 수 있는 Redis ACL 사용자를 생성합니다. 사용자를 얻은 후 모듈은 `RedisModule_SetUserACL()` 함수를 사용하여 해당 사용자가 할 수 있는 작업을 설정해야 합니다. 구성이 끝나면 `RedisModule_AuthClientWithUser()` 함수로 이 사용자를 사용하여 지정된 ACL 규칙으로 연결을 인증할 수 있습니다.

다음 사항에 유의하세요.

- 여기에서 생성한 사용자는 ACL 명령의 목록에 나타나지 않습니다.
- 여기에서 생성한 사용자는 이름 중복 검사를 하지 않으므로, 같은 이름의 사용자를 만들지 않도록 하는 것은 이 함수를 호출하는 모듈의 책임입니다.
- 생성된 사용자는 여러 Redis 연결을 인증하는 데 사용할 수 있습니다.

호출자는 나중에 [`RedisModule_FreeModuleUser()`](#redismodule_freemoduleuser) 함수를 사용하여 사용자를 해제할 수 있습니다. 이 함수를 호출할 때 해당 사용자로 인증된 클라이언트가 아직 있으면 연결이 끊어집니다. 사용자를 해제하는 함수는 호출자가 정말로 사용자를 무효화하고 다른 권한을 가진 새 사용자를 정의하려는 경우에만 사용해야 합니다.

<span id="RedisModule_FreeModuleUser"></span>

### `RedisModule_FreeModuleUser`

```
int RedisModule_FreeModuleUser(RedisModuleUser *user);
```

**사용 가능 버전:** 6.0.0

주어진 사용자를 해제하고 그 사용자로 인증된 모든 클라이언트의 연결을 끊습니다. 자세한 사용법은 [`RedisModule_CreateModuleUser`](#redismodule_createmoduleuser)를 참고하세요.

<span id="RedisModule_SetModuleUserACL"></span>

### `RedisModule_SetModuleUserACL`

```
int RedisModule_SetModuleUserACL(RedisModuleUser *user, const char* acl);
```

**사용 가능 버전:** 6.0.0

redis 모듈 인터페이스로 생성한 사용자의 권한을 설정합니다. 구문은 ACL SETUSER와 같으므로 자세한 내용은 acl.c의 문서를 참고하세요. 자세한 사용법은 [`RedisModule_CreateModuleUser`](#redismodule_createmoduleuser)를 참고하세요.

성공하면 `REDISMODULE_OK`를, 실패하면 `REDISMODULE_ERR`를 반환하며 작업이 실패한 이유를 나타내는 errno를 설정합니다.

<span id="RedisModule_SetModuleUserACLString"></span>

### `RedisModule_SetModuleUserACLString`

```
int RedisModule_SetModuleUserACLString(RedisModuleCtx *ctx,
                                       RedisModuleUser *user,
                                       const char *acl,
                                       RedisModuleString **error);
```

**사용 가능 버전:** 7.0.6

redis ACL SETUSER 명령줄 API에서 사용하는 것과 같은 완전한 ACL 문자열로 사용자의 권한을 설정합니다. 한 번에 하나의 ACL 작업만 받는 [`RedisModule_SetModuleUserACL`](#redismodule_setmoduleuseracl)과는 다릅니다.

성공하면 `REDISMODULE_OK`를, 실패하면 `REDISMODULE_ERR`를 반환합니다. error에 `RedisModuleString`이 제공되면 오류를 설명하는 문자열이 반환됩니다.

<span id="RedisModule_GetModuleUserACLString"></span>

### `RedisModule_GetModuleUserACLString`

```
RedisModuleString *RedisModule_GetModuleUserACLString(RedisModuleUser *user);
```

**사용 가능 버전:** 7.0.6

주어진 사용자의 ACL 문자열을 가져옵니다. `RedisModuleString`을 반환합니다.

<span id="RedisModule_GetCurrentUserName"></span>

### `RedisModule_GetCurrentUserName`

```
RedisModuleString *RedisModule_GetCurrentUserName(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 컨텍스트 뒤에 있는 클라이언트 연결의 사용자 이름을 가져옵니다. 이 사용자 이름은 나중에 `RedisModuleUser`를 얻는 데 사용할 수 있습니다. 자세한 내용은 [`RedisModule_GetModuleUserFromUserName`](#redismodule_getmoduleuserfromusername)을 참고하세요.

반환된 문자열은 [`RedisModule_FreeString()`](#redismodule_freestring)으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

<span id="RedisModule_GetModuleUserFromUserName"></span>

### `RedisModule_GetModuleUserFromUserName`

```
RedisModuleUser *RedisModule_GetModuleUserFromUserName(RedisModuleString *name);
```

**사용 가능 버전:** 7.0.0

`RedisModuleUser`는 해당 사용자와 연결된 ACL 규칙에 따라 명령, 키 또는 채널을 실행하거나 접근할 수 있는지 검사하는 데 사용할 수 있습니다. 모듈이 ([`RedisModule_CreateModuleUser`](#redismodule_createmoduleuser)로 생성되지 않은) 일반 ACL 사용자에 대해 ACL 검사를 하려면, [`RedisModule_GetCurrentUserName`](#redismodule_getcurrentusername)으로 가져온 사용자 이름을 바탕으로 이 API에서 `RedisModuleUser`를 얻을 수 있습니다.

일반 ACL 사용자는 언제든지 삭제될 수 있으므로, 이 `RedisModuleUser`는 이 함수를 호출한 컨텍스트에서만 사용해야 합니다. 그 컨텍스트 밖에서 ACL 검사를 하려면 모듈이 사용자 이름을 저장해 두었다가 다른 컨텍스트에서 이 API를 호출하면 됩니다.

사용자가 비활성화되어 있거나 존재하지 않으면 NULL을 반환합니다. 호출자는 나중에 [`RedisModule_FreeModuleUser()`](#redismodule_freemoduleuser) 함수를 사용하여 사용자를 해제해야 합니다.

<span id="RedisModule_ACLCheckCommandPermissions"></span>

### `RedisModule_ACLCheckCommandPermissions`

```
int RedisModule_ACLCheckCommandPermissions(RedisModuleUser *user,
                                           RedisModuleString **argv,
                                           int argc);
```

**사용 가능 버전:** 7.0.0

사용자와 연결된 ACL에 따라 사용자가 명령을 실행할 수 있는지 검사합니다.

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값으로 설정합니다.

- ENOENT: 지정된 명령이 존재하지 않습니다.
- EINVAL: 지정된 명령의 인수 개수가 유효하지 않습니다.
- EACCES: ACL 규칙에 따라 명령을 실행할 수 없습니다.

<span id="RedisModule_ACLCheckKeyPermissions"></span>

### `RedisModule_ACLCheckKeyPermissions`

```
int RedisModule_ACLCheckKeyPermissions(RedisModuleUser *user,
                                       RedisModuleString *key,
                                       int flags);
```

**사용 가능 버전:** 7.0.0

사용자에게 연결된 ACL과 키 접근을 나타내는 플래그에 따라 사용자가 키에 접근할 수 있는지 검사합니다. 플래그는 keyspec에서 논리적 작업에 사용하는 것과 같습니다. 이 플래그는 [`RedisModule_SetCommandInfo`](#redismodule_setcommandinfo)에 `REDISMODULE_CMD_KEY_ACCESS`, `REDISMODULE_CMD_KEY_UPDATE`, `REDISMODULE_CMD_KEY_INSERT`, `REDISMODULE_CMD_KEY_DELETE` 플래그로 문서화되어 있습니다.

플래그를 제공하지 않더라도 이 명령이 성공을 반환하려면 사용자에게 키에 대한 접근 권한이 어느 정도 있어야 합니다.

사용자가 키에 접근할 수 있으면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값 중 하나로 설정합니다.

- EINVAL: 제공된 플래그가 유효하지 않습니다.
- EACCESS: 사용자에게 키에 접근할 권한이 없습니다.

<span id="RedisModule_ACLCheckKeyPrefixPermissions"></span>

### `RedisModule_ACLCheckKeyPrefixPermissions`

```
int RedisModule_ACLCheckKeyPrefixPermissions(RedisModuleUser *user,
                                             RedisModuleString *prefix,
                                             int flags);
```

**사용 가능 버전:** 8.0.0

사용자에게 연결된 ACL과 키 접근을 나타내는 플래그에 따라, 주어진 키 접두사와 일치하는 키에 사용자가 접근할 수 있는지 검사합니다. 플래그는 keyspec에서 논리적 작업에 사용하는 것과 같습니다. 이 플래그는 [`RedisModule_SetCommandInfo`](#redismodule_setcommandinfo)에 `REDISMODULE_CMD_KEY_ACCESS`, `REDISMODULE_CMD_KEY_UPDATE`, `REDISMODULE_CMD_KEY_INSERT`, `REDISMODULE_CMD_KEY_DELETE` 플래그로 문서화되어 있습니다.

플래그를 제공하지 않더라도 이 명령이 성공을 반환하려면 사용자에게 접두사와 일치하는 키에 대한 접근 권한이 어느 정도 있어야 합니다.

사용자가 접두사와 일치하는 키에 접근할 수 있으면 `REDISMODULE_OK`를 반환합니다. 그렇지 않으면 `REDISMODULE_ERR`를 반환하고 errno를 다음 값 중 하나로 설정합니다.

- EINVAL: 제공된 플래그가 유효하지 않습니다.
- EACCES: 사용자에게 접두사와 일치하는 키에 접근할 권한이 없습니다.

<span id="RedisModule_ACLCheckChannelPermissions"></span>

### `RedisModule_ACLCheckChannelPermissions`

```
int RedisModule_ACLCheckChannelPermissions(RedisModuleUser *user,
                                           RedisModuleString *ch,
                                           int flags);
```

**사용 가능 버전:** 7.0.0

주어진 접근 플래그를 바탕으로 사용자가 pubsub 채널에 접근할 수 있는지 검사합니다. 전달할 수 있는 플래그에 관한 자세한 내용은 [`RedisModule_ChannelAtPosWithFlags`](#redismodule_channelatposwithflags)를 참고하세요.

사용자가 pubsub 채널에 접근할 수 있으면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno를 다음 값 중 하나로 설정합니다.

- EINVAL: 제공된 플래그가 유효하지 않습니다.
- EACCESS: 사용자에게 pubsub 채널에 접근할 권한이 없습니다.

<span id="RedisModule_ACLAddLogEntry"></span>

### `RedisModule_ACLAddLogEntry`

```
int RedisModule_ACLAddLogEntry(RedisModuleCtx *ctx,
                               RedisModuleUser *user,
                               RedisModuleString *object,
                               RedisModuleACLLogEntryReason reason);
```

**사용 가능 버전:** 7.0.0

ACL 로그에 새 항목을 추가합니다. 성공하면 `REDISMODULE_OK`를, 오류가 발생하면 `REDISMODULE_ERR`를 반환합니다.

ACL 로그에 관한 자세한 내용은 [https://redis.io/commands/acl-log](https://redis.io/commands/acl-log)를 참고하세요.

<span id="RedisModule_ACLAddLogEntryByUserName"></span>

### `RedisModule_ACLAddLogEntryByUserName`

```
int RedisModule_ACLAddLogEntryByUserName(RedisModuleCtx *ctx,
                                         RedisModuleString *username,
                                         RedisModuleString *object,
                                         RedisModuleACLLogEntryReason reason);
```

**사용 가능 버전:** 7.2.0

제공된 `username` `RedisModuleString`으로 ACL 로그에 새 항목을 추가합니다. 성공하면 `REDISMODULE_OK`를, 오류가 발생하면 `REDISMODULE_ERR`를 반환합니다.

ACL 로그에 관한 자세한 내용은 [https://redis.io/commands/acl-log](https://redis.io/commands/acl-log)를 참고하세요.

<span id="RedisModule_AuthenticateClientWithUser"></span>

### `RedisModule_AuthenticateClientWithUser`

```
int RedisModule_AuthenticateClientWithUser(RedisModuleCtx *ctx,
                                           RedisModuleUser *module_user,
                                           RedisModuleUserChangedFunc callback,
                                           void *privdata,
                                           uint64_t *client_id);
```

**사용 가능 버전:** 6.0.0

제공된 redis acl 사용자로 현재 컨텍스트의 사용자를 인증합니다. 사용자가 비활성화되어 있으면 `REDISMODULE_ERR`를 반환합니다.

콜백, `client_id`, 인증의 일반적인 사용법에 관한 정보는 authenticateClientWithUser를 참고하세요.

<span id="RedisModule_AuthenticateClientWithACLUser"></span>

### `RedisModule_AuthenticateClientWithACLUser`

```
int RedisModule_AuthenticateClientWithACLUser(RedisModuleCtx *ctx,
                                              const char *name,
                                              size_t len,
                                              RedisModuleUserChangedFunc callback,
                                              void *privdata,
                                              uint64_t *client_id);
```

**사용 가능 버전:** 6.0.0

제공된 redis acl 사용자로 현재 컨텍스트의 사용자를 인증합니다. 사용자가 비활성화되어 있거나 존재하지 않으면 `REDISMODULE_ERR`를 반환합니다.

콜백, `client_id`, 인증의 일반적인 사용법에 관한 정보는 authenticateClientWithUser를 참고하세요.

<span id="RedisModule_DeauthenticateAndCloseClient"></span>

### `RedisModule_DeauthenticateAndCloseClient`

```
int RedisModule_DeauthenticateAndCloseClient(RedisModuleCtx *ctx,
                                             uint64_t client_id);
```

**사용 가능 버전:** 6.0.0

클라이언트의 인증을 해제하고 연결을 닫습니다. 클라이언트 리소스는 즉시 해제되지 않고 백그라운드 작업에서 정리됩니다. 대부분의 클라이언트는 사용자의 인증이 해제되는 상황을 처리하지 못하므로, 이것이 클라이언트의 인증을 해제하는 권장 방법입니다. 클라이언트가 존재하지 않으면 `REDISMODULE_ERR`를, 작업이 성공하면 `REDISMODULE_OK`를 반환합니다.

클라이언트 ID는 [`RedisModule_AuthenticateClientWithUser`](#redismodule_authenticateclientwithuser)와 [`RedisModule_AuthenticateClientWithACLUser`](#redismodule_authenticateclientwithacluser) API가 반환하지만, CLIENT api나 서버 이벤트를 통해서도 얻을 수 있습니다.

이 함수는 스레드 안전하지 않으며, 명령의 컨텍스트나 스레드 안전 컨텍스트 안에서 실행해야 합니다.

<span id="RedisModule_RedactClientCommandArgument"></span>

### `RedisModule_RedactClientCommandArgument`

```
int RedisModule_RedactClientCommandArgument(RedisModuleCtx *ctx, int pos);
```

**사용 가능 버전:** 7.0.0

주어진 위치에 지정된 클라이언트 명령 인수를 가립니다. 가려진 인수는 SLOWLOG나 MONITOR 같은 사용자 대상 명령에서 알아볼 수 없게 처리되며, 서버 로그에도 절대 기록되지 않습니다. 이 명령은 같은 위치에 대해 여러 번 호출할 수 있습니다.

위치 0인 명령 이름은 가릴 수 없습니다.

인수를 가렸으면 `REDISMODULE_OK`를 반환하고, 유효하지 않은 매개변수가 전달되었거나 위치가 클라이언트 인수 범위를 벗어나면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetClientCertificate"></span>

### `RedisModule_GetClientCertificate`

```
RedisModuleString *RedisModule_GetClientCertificate(RedisModuleCtx *ctx,
                                                    uint64_t client_id);
```

**사용 가능 버전:** 6.0.9

클라이언트가 이 연결을 인증하는 데 사용한 X.509 클라이언트 측 인증서를 반환합니다.

반환값은 할당된 `RedisModuleString`이며, PEM(Base64) 형식으로 인코딩된 X.509 인증서입니다. 호출자가 해제해야 합니다(또는 자동으로 해제되게 해야 합니다).

다음 조건에서는 NULL 값을 반환합니다.

- 연결 ID가 존재하지 않음
- 연결이 TLS 연결이 아님
- 연결이 TLS 연결이지만 클라이언트 인증서를 사용하지 않음

<span id="section-modules-dictionary-api"></span>

## 모듈 딕셔너리 API

일반적인 get / set / del / num-items API와 앞뒤로 이동할 수 있는 이터레이터를 갖춘 정렬된 딕셔너리(실제로는 기수 트리를 기반으로 함)를 구현합니다.

<span id="RedisModule_CreateDict"></span>

### `RedisModule_CreateDict`

```
RedisModuleDict *RedisModule_CreateDict(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 5.0.0

새 딕셔너리를 생성합니다. 'ctx' 포인터는 원하는 바에 따라 현재 모듈 컨텍스트이거나 NULL일 수 있습니다. 다음 규칙을 따르세요.

1. 딕셔너리를 생성한 모듈 콜백이 끝난 뒤에도 이 딕셔너리에 대한 참조를 유지할 계획이면 NULL 컨텍스트를 사용합니다.
2. 딕셔너리를 생성하는 시점에 사용할 수 있는 컨텍스트가 없으면 (당연히) NULL 컨텍스트를 사용합니다.
3. 하지만 딕셔너리의 수명이 콜백 범위로만 제한된다면 현재 콜백 컨텍스트를 'ctx' 인수로 사용합니다. 이 경우 자동 메모리 관리가 활성화되어 있으면 그 혜택을 누릴 수 있으며, 딕셔너리 메모리뿐 아니라 Next / Prev 딕셔너리 이터레이터 호출이 반환한 문자열도 회수됩니다.

<span id="RedisModule_FreeDict"></span>

### `RedisModule_FreeDict`

```
void RedisModule_FreeDict(RedisModuleCtx *ctx, RedisModuleDict *d);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_CreateDict()`](#redismodule_createdict)로 생성한 딕셔너리를 해제합니다. NULL을 전달하지 않고 컨텍스트를 사용하여 딕셔너리를 생성한 경우에만 컨텍스트 포인터 'ctx'를 전달해야 합니다.

<span id="RedisModule_DictSize"></span>

### `RedisModule_DictSize`

```
uint64_t RedisModule_DictSize(RedisModuleDict *d);
```

**사용 가능 버전:** 5.0.0

딕셔너리의 크기(키의 개수)를 반환합니다.

<span id="RedisModule_DictSetC"></span>

### `RedisModule_DictSetC`

```
int RedisModule_DictSetC(RedisModuleDict *d,
                         void *key,
                         size_t keylen,
                         void *ptr);
```

**사용 가능 버전:** 5.0.0

지정된 키를 딕셔너리에 저장하고 그 값을 포인터 'ptr'로 설정합니다. 키가 아직 존재하지 않아 성공적으로 추가되었으면 `REDISMODULE_OK`를 반환합니다. 키가 이미 존재하면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_DictReplaceC"></span>

### `RedisModule_DictReplaceC`

```
int RedisModule_DictReplaceC(RedisModuleDict *d,
                             void *key,
                             size_t keylen,
                             void *ptr);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictSetC()`](#redismodule_dictsetc)와 비슷하지만 키가 이미 존재하면 새 값으로 교체합니다.

<span id="RedisModule_DictSet"></span>

### `RedisModule_DictSet`

```
int RedisModule_DictSet(RedisModuleDict *d, RedisModuleString *key, void *ptr);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictSetC()`](#redismodule_dictsetc)와 비슷하지만 키를 `RedisModuleString`으로 받습니다.

<span id="RedisModule_DictReplace"></span>

### `RedisModule_DictReplace`

```
int RedisModule_DictReplace(RedisModuleDict *d,
                            RedisModuleString *key,
                            void *ptr);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictReplaceC()`](#redismodule_dictreplacec)와 비슷하지만 키를 `RedisModuleString`으로 받습니다.

<span id="RedisModule_DictGetC"></span>

### `RedisModule_DictGetC`

```
void *RedisModule_DictGetC(RedisModuleDict *d,
                           void *key,
                           size_t keylen,
                           int *nokey);
```

**사용 가능 버전:** 5.0.0

지정된 키에 저장된 값을 반환합니다. 키가 존재하지 않는 경우와 실제로 키에 NULL을 저장한 경우 모두 NULL을 반환합니다. 따라서 선택적으로 'nokey' 포인터가 NULL이 아니면, 키가 존재하지 않을 때 1로, 키가 존재할 때 0으로 참조를 통해 설정됩니다.

<span id="RedisModule_DictGet"></span>

### `RedisModule_DictGet`

```
void *RedisModule_DictGet(RedisModuleDict *d,
                          RedisModuleString *key,
                          int *nokey);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictGetC()`](#redismodule_dictgetc)와 비슷하지만 키를 `RedisModuleString`으로 받습니다.

<span id="RedisModule_DictDelC"></span>

### `RedisModule_DictDelC`

```
int RedisModule_DictDelC(RedisModuleDict *d,
                         void *key,
                         size_t keylen,
                         void *oldval);
```

**사용 가능 버전:** 5.0.0

딕셔너리에서 지정된 키를 제거합니다. 키를 찾아 삭제했으면 `REDISMODULE_OK`를 반환하고, 딕셔너리에 그런 키가 없으면 `REDISMODULE_ERR`를 반환합니다. 작업이 성공했을 때 'oldval'이 NULL이 아니면 '\*oldval'은 키가 삭제되기 전에 저장되어 있던 값으로 설정됩니다. 이 기능을 사용하면 키를 삭제하기 전에 [`RedisModule_DictGet()`](#redismodule_dictget)을 호출하지 않고도 값에 대한 포인터를 얻을 수 있습니다(예를 들어 값을 해제하기 위해).

<span id="RedisModule_DictDel"></span>

### `RedisModule_DictDel`

```
int RedisModule_DictDel(RedisModuleDict *d,
                        RedisModuleString *key,
                        void *oldval);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictDelC()`](#redismodule_dictdelc)와 비슷하지만 키를 `RedisModuleString`으로 받습니다.

<span id="RedisModule_DictIteratorStartC"></span>

### `RedisModule_DictIteratorStartC`

```
RedisModuleDictIter *RedisModule_DictIteratorStartC(RedisModuleDict *d,
                                                    const char *op,
                                                    void *key,
                                                    size_t keylen);
```

**사용 가능 버전:** 5.0.0

연산자 'op'를 적용하여 지정된 키부터 순회를 시작하도록 설정된 이터레이터를 반환합니다. 'op'는 첫 번째 요소를 찾는 데 사용할 비교 연산자를 지정하는 문자열입니다. 사용할 수 있는 연산자는 다음과 같습니다.

- `^`   – 첫 번째(사전순으로 가장 작은) 키를 찾습니다.
- `$`   – 마지막(사전순으로 가장 큰) 키를 찾습니다.
- `>`   – 지정된 키보다 큰 첫 번째 요소를 찾습니다.
- `>=`  – 지정된 키보다 크거나 같은 첫 번째 요소를 찾습니다.
- `<`   – 지정된 키보다 작은 첫 번째 요소를 찾습니다.
- `<=`  – 지정된 키보다 작거나 같은 첫 번째 요소를 찾습니다.
- `==`  – 지정된 키와 정확히 일치하는 첫 번째 요소를 찾습니다.

`^`와 `$`의 경우 전달된 키는 사용되지 않으므로 길이 0과 함께 NULL을 전달해도 됩니다.

전달된 키와 연산자로 순회를 시작할 요소를 찾을 수 없으면 [`RedisModule_DictNext()`](#redismodule_dictnext) / Prev()는 첫 번째 호출에서 바로 `REDISMODULE_ERR`를 반환하고, 그렇지 않으면 요소를 내놓습니다.

<span id="RedisModule_DictIteratorStart"></span>

### `RedisModule_DictIteratorStart`

```
RedisModuleDictIter *RedisModule_DictIteratorStart(RedisModuleDict *d,
                                                   const char *op,
                                                   RedisModuleString *key);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictIteratorStartC`](#redismodule_dictiteratorstartc)와 똑같지만 키를 `RedisModuleString`으로 전달합니다.

<span id="RedisModule_DictIteratorStop"></span>

### `RedisModule_DictIteratorStop`

```
void RedisModule_DictIteratorStop(RedisModuleDictIter *di);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictIteratorStart()`](#redismodule_dictiteratorstart)로 생성한 이터레이터를 해제합니다. 이 호출은 필수이며, 호출하지 않으면 모듈에 메모리 누수가 생깁니다.

<span id="RedisModule_DictIteratorReseekC"></span>

### `RedisModule_DictIteratorReseekC`

```
int RedisModule_DictIteratorReseekC(RedisModuleDictIter *di,
                                    const char *op,
                                    void *key,
                                    size_t keylen);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictIteratorStart()`](#redismodule_dictiteratorstart)로 이터레이터를 생성한 후 이 API 호출을 사용하여 이터레이터가 현재 선택한 요소를 변경할 수 있습니다. 연산자와 키에 따른 결과는 [`RedisModule_DictIteratorStart()`](#redismodule_dictiteratorstart) 함수와 똑같지만, 이 경우 반환값은 찾으려는 요소를 찾았으면 `REDISMODULE_OK`이고, 지정된 요소를 찾을 수 없으면 `REDISMODULE_ERR`입니다. 이터레이터의 위치는 원하는 만큼 여러 번 다시 지정할 수 있습니다.

<span id="RedisModule_DictIteratorReseek"></span>

### `RedisModule_DictIteratorReseek`

```
int RedisModule_DictIteratorReseek(RedisModuleDictIter *di,
                                   const char *op,
                                   RedisModuleString *key);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictIteratorReseekC()`](#redismodule_dictiteratorreseekc)와 비슷하지만 키를 `RedisModuleString`으로 받습니다.

<span id="RedisModule_DictNextC"></span>

### `RedisModule_DictNextC`

```
void *RedisModule_DictNextC(RedisModuleDictIter *di,
                            size_t *keylen,
                            void **dataptr);
```

**사용 가능 버전:** 5.0.0

딕셔너리 이터레이터 `di`의 현재 항목을 반환하고 다음 요소로 이동합니다. 이터레이터가 이미 마지막 요소를 내놓아 반환할 다른 요소가 없으면 NULL을 반환합니다. 그렇지 않으면 키를 나타내는 문자열에 대한 포인터를 제공하고, `*keylen` 길이를 참조를 통해 설정합니다(keylen이 NULL이 아닌 경우). `*dataptr`은 NULL이 아니면 반환된 키에 보조 데이터로 저장된 포인터의 값([`RedisModule_DictSet`](#redismodule_dictset) API로 설정한 값)으로 설정됩니다.

사용 예:

```
 ... create the iterator here ...
 char *key;
 void *data;
 while((key = RedisModule_DictNextC(iter,&keylen,&data)) != NULL) {
     printf("%.*s %p\n", (int)keylen, key, data);
 }
```

반환된 포인터가 void 타입인 이유는 바이너리 데이터가 들어 있는지에 따라 `char*`로 캐스팅하는 것이 적절할 때도 있고 unsigned `char*`로 캐스팅하는 것이 적절할 때도 있기 때문입니다. 따라서 이 API를 사용하기가 더 편해집니다.

반환된 포인터는 다음번 next/prev 이터레이터 단계를 호출할 때까지 유효합니다. 또한 이터레이터가 해제되면 포인터는 더 이상 유효하지 않습니다.

<span id="RedisModule_DictPrevC"></span>

### `RedisModule_DictPrevC`

```
void *RedisModule_DictPrevC(RedisModuleDictIter *di,
                            size_t *keylen,
                            void **dataptr);
```

**사용 가능 버전:** 5.0.0

이 함수는 [`RedisModule_DictNext()`](#redismodule_dictnext)와 똑같지만, 이터레이터에서 현재 선택된 요소를 반환한 후 다음 요소 대신 이전 요소(사전순으로 더 작은 요소)를 선택합니다.

<span id="RedisModule_DictNext"></span>

### `RedisModule_DictNext`

```
RedisModuleString *RedisModule_DictNext(RedisModuleCtx *ctx,
                                        RedisModuleDictIter *di,
                                        void **dataptr);
```

**사용 가능 버전:** 5.0.0

`RedisModuleNextC()`와 비슷하지만, 내부적으로 할당된 버퍼와 키 길이를 반환하는 대신 지정된 컨텍스트 'ctx'에 할당된 모듈 문자열 객체를 직접 반환합니다('ctx'는 주 API인 [`RedisModule_CreateString`](#redismodule_createstring)과 마찬가지로 NULL일 수 있습니다).

반환된 문자열 객체는 사용 후 직접 해제하거나, 자동 메모리 관리가 활성화된 컨텍스트를 사용하여 해제해야 합니다.

<span id="RedisModule_DictPrev"></span>

### `RedisModule_DictPrev`

```
RedisModuleString *RedisModule_DictPrev(RedisModuleCtx *ctx,
                                        RedisModuleDictIter *di,
                                        void **dataptr);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictNext()`](#redismodule_dictnext)와 비슷하지만, 이터레이터에서 현재 선택된 요소를 반환한 후 다음 요소 대신 이전 요소(사전순으로 더 작은 요소)를 선택합니다.

<span id="RedisModule_DictCompareC"></span>

### `RedisModule_DictCompareC`

```
int RedisModule_DictCompareC(RedisModuleDictIter *di,
                             const char *op,
                             void *key,
                             size_t keylen);
```

**사용 가능 버전:** 5.0.0

이터레이터가 현재 가리키는 요소를 연산자 'op'에 따라 key/keylen으로 주어진 지정 요소와 비교합니다(유효한 연산자의 집합은 [`RedisModule_DictIteratorStart`](#redismodule_dictiteratorstart)에서 유효한 것과 같습니다). 비교가 성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환합니다.

사전순 범위만 내보내려는 경우에 유용합니다. 루프에서 요소를 순회하면서 아직 범위 안에 있는지도 함께 확인할 수 있습니다.

이터레이터가 요소의 끝에 도달한 경우에도 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_DictCompare"></span>

### `RedisModule_DictCompare`

```
int RedisModule_DictCompare(RedisModuleDictIter *di,
                            const char *op,
                            RedisModuleString *key);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_DictCompareC`](#redismodule_dictcomparec)와 비슷하지만 현재 이터레이터 키와 비교할 키를 `RedisModuleString`으로 받습니다.

<span id="section-modules-info-fields"></span>

## 모듈 정보 필드

<span id="RedisModule_InfoAddSection"></span>

### `RedisModule_InfoAddSection`

```
int RedisModule_InfoAddSection(RedisModuleInfoCtx *ctx, const char *name);
```

**사용 가능 버전:** 6.0.0

필드를 추가하기 전에 새 섹션을 시작하는 데 사용합니다. 섹션 이름에는 `<modulename>_` 접두사가 붙으며 A-Z,a-z,0-9만 포함해야 합니다. NULL 또는 빈 문자열은 기본 섹션(`<modulename>`만)을 사용함을 나타냅니다. 반환값이 `REDISMODULE_ERR`이면 섹션을 건너뛰어야 하며 실제로 건너뛰게 됩니다.

<span id="RedisModule_InfoBeginDictField"></span>

### `RedisModule_InfoBeginDictField`

```
int RedisModule_InfoBeginDictField(RedisModuleInfoCtx *ctx, const char *name);
```

**사용 가능 버전:** 6.0.0

INFO KEYSPACE의 필드와 비슷한 dict 필드를 시작합니다. 일반 `RedisModule_InfoAddField`* 함수를 사용하여 이 필드에 항목을 추가하고 [`RedisModule_InfoEndDictField`](#redismodule_infoenddictfield)로 끝냅니다.

<span id="RedisModule_InfoEndDictField"></span>

### `RedisModule_InfoEndDictField`

```
int RedisModule_InfoEndDictField(RedisModuleInfoCtx *ctx);
```

**사용 가능 버전:** 6.0.0

dict 필드를 끝냅니다. [`RedisModule_InfoBeginDictField`](#redismodule_infobegindictfield)를 참고하세요.

<span id="RedisModule_InfoAddFieldString"></span>

### `RedisModule_InfoAddFieldString`

```
int RedisModule_InfoAddFieldString(RedisModuleInfoCtx *ctx,
                                   const char *field,
                                   RedisModuleString *value);
```

**사용 가능 버전:** 6.0.0

`RedisModuleInfoFunc`가 정보 필드를 추가하는 데 사용합니다. 각 필드에는 `<modulename>_` 접두사가 자동으로 붙습니다. 필드 이름이나 값에는 `\r\n` 또는 `:`가 포함되면 안 됩니다.

<span id="RedisModule_InfoAddFieldCString"></span>

### `RedisModule_InfoAddFieldCString`

```
int RedisModule_InfoAddFieldCString(RedisModuleInfoCtx *ctx,
                                    const char *field,
                                    const char *value);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_InfoAddFieldString()`](#redismodule_infoaddfieldstring)을 참고하세요.

<span id="RedisModule_InfoAddFieldDouble"></span>

### `RedisModule_InfoAddFieldDouble`

```
int RedisModule_InfoAddFieldDouble(RedisModuleInfoCtx *ctx,
                                   const char *field,
                                   double value);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_InfoAddFieldString()`](#redismodule_infoaddfieldstring)을 참고하세요.

<span id="RedisModule_InfoAddFieldLongLong"></span>

### `RedisModule_InfoAddFieldLongLong`

```
int RedisModule_InfoAddFieldLongLong(RedisModuleInfoCtx *ctx,
                                     const char *field,
                                     long long value);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_InfoAddFieldString()`](#redismodule_infoaddfieldstring)을 참고하세요.

<span id="RedisModule_InfoAddFieldULongLong"></span>

### `RedisModule_InfoAddFieldULongLong`

```
int RedisModule_InfoAddFieldULongLong(RedisModuleInfoCtx *ctx,
                                      const char *field,
                                      unsigned long long value);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_InfoAddFieldString()`](#redismodule_infoaddfieldstring)을 참고하세요.

<span id="RedisModule_RegisterInfoFunc"></span>

### `RedisModule_RegisterInfoFunc`

```
int RedisModule_RegisterInfoFunc(RedisModuleCtx *ctx, RedisModuleInfoFunc cb);
```

**사용 가능 버전:** 6.0.0

INFO 명령에 대한 콜백을 등록합니다. 콜백은 `RedisModule_InfoAddField*()` 함수를 호출하여 INFO 필드를 추가해야 합니다.

<span id="RedisModule_GetServerInfo"></span>

### `RedisModule_GetServerInfo`

```
RedisModuleServerInfoData *RedisModule_GetServerInfo(RedisModuleCtx *ctx,
                                                     const char *section);
```

**사용 가능 버전:** 6.0.0

INFO 명령이 반환하는 것과 비슷한 서버 정보를 가져옵니다. 이 함수는 NULL일 수 있는 선택적 'section' 인수를 받습니다. 반환값에는 출력이 담기며, [`RedisModule_ServerInfoGetField`](#redismodule_serverinfogetfield) 및 유사한 함수와 함께 사용하여 개별 필드를 가져올 수 있습니다. 사용이 끝나면 [`RedisModule_FreeServerInfo`](#redismodule_freeserverinfo)로 해제하거나, 활성화된 경우 자동 메모리 관리 메커니즘으로 해제해야 합니다.

<span id="RedisModule_FreeServerInfo"></span>

### `RedisModule_FreeServerInfo`

```
void RedisModule_FreeServerInfo(RedisModuleCtx *ctx,
                                RedisModuleServerInfoData *data);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_GetServerInfo()`](#redismodule_getserverinfo)로 생성한 데이터를 해제합니다. NULL을 전달하지 않고 컨텍스트를 사용하여 딕셔너리를 생성한 경우에만 컨텍스트 포인터 'ctx'를 전달해야 합니다.

<span id="RedisModule_ServerInfoGetField"></span>

### `RedisModule_ServerInfoGetField`

```
RedisModuleString *RedisModule_ServerInfoGetField(RedisModuleCtx *ctx,
                                                  RedisModuleServerInfoData *data,
                                                  const char* field);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_GetServerInfo()`](#redismodule_getserverinfo)로 수집한 데이터에서 필드의 값을 가져옵니다. 자동 메모리 메커니즘을 사용하여 반환된 문자열을 해제하려는 경우에만 컨텍스트 포인터 'ctx'를 전달해야 합니다. 필드를 찾을 수 없으면 반환값은 NULL입니다.

<span id="RedisModule_ServerInfoGetFieldC"></span>

### `RedisModule_ServerInfoGetFieldC`

```
const char *RedisModule_ServerInfoGetFieldC(RedisModuleServerInfoData *data,
                                            const char* field);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_ServerInfoGetField`](#redismodule_serverinfogetfield)와 비슷하지만 호출자가 해제하면 안 되는 char\*를 반환합니다.

<span id="RedisModule_ServerInfoGetFieldSigned"></span>

### `RedisModule_ServerInfoGetFieldSigned`

```
long long RedisModule_ServerInfoGetFieldSigned(RedisModuleServerInfoData *data,
                                               const char* field,
                                               int *out_err);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_GetServerInfo()`](#redismodule_getserverinfo)로 수집한 데이터에서 필드의 값을 가져옵니다. 필드를 찾을 수 없거나, 숫자가 아니거나, 범위를 벗어나면 반환값은 0이고 선택적 `out_err` 인수는 `REDISMODULE_ERR`로 설정됩니다.

<span id="RedisModule_ServerInfoGetFieldUnsigned"></span>

### `RedisModule_ServerInfoGetFieldUnsigned`

```
unsigned long long RedisModule_ServerInfoGetFieldUnsigned(RedisModuleServerInfoData *data,
                                                          const char* field,
                                                          int *out_err);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_GetServerInfo()`](#redismodule_getserverinfo)로 수집한 데이터에서 필드의 값을 가져옵니다. 필드를 찾을 수 없거나, 숫자가 아니거나, 범위를 벗어나면 반환값은 0이고 선택적 `out_err` 인수는 `REDISMODULE_ERR`로 설정됩니다.

<span id="RedisModule_ServerInfoGetFieldDouble"></span>

### `RedisModule_ServerInfoGetFieldDouble`

```
double RedisModule_ServerInfoGetFieldDouble(RedisModuleServerInfoData *data,
                                            const char* field,
                                            int *out_err);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_GetServerInfo()`](#redismodule_getserverinfo)로 수집한 데이터에서 필드의 값을 가져옵니다. 필드를 찾을 수 없거나 double이 아니면 반환값은 0이고 선택적 `out_err` 인수는 `REDISMODULE_ERR`로 설정됩니다.

<span id="section-modules-utility-apis"></span>

## 모듈 유틸리티 API

<span id="RedisModule_GetRandomBytes"></span>

### `RedisModule_GetRandomBytes`

```
void RedisModule_GetRandomBytes(unsigned char *dst, size_t len);
```

**사용 가능 버전:** 5.0.0

/dev/urandom으로 초기화한 시드와 함께 카운터 모드의 SHA1을 사용하여 무작위 바이트를 반환합니다. 이 함수는 빠르므로 운영 체제의 엔트로피 풀에 영향을 주지 않고 많은 바이트를 생성하는 데 사용할 수 있습니다. 현재 이 함수는 스레드 안전하지 않습니다.

<span id="RedisModule_GetRandomHexChars"></span>

### `RedisModule_GetRandomHexChars`

```
void RedisModule_GetRandomHexChars(char *dst, size_t len);
```

**사용 가능 버전:** 5.0.0

[`RedisModule_GetRandomBytes()`](#redismodule_getrandombytes)와 비슷하지만 문자열을 무작위 바이트로 설정하는 대신 16진수 문자 집합 [0-9a-f]의 무작위 문자로 설정합니다.

<span id="section-modules-api-exporting-importing"></span>

## 모듈 API 내보내기/가져오기

<span id="RedisModule_ExportSharedAPI"></span>

### `RedisModule_ExportSharedAPI`

```
int RedisModule_ExportSharedAPI(RedisModuleCtx *ctx,
                                const char *apiname,
                                void *func);
```

**사용 가능 버전:** 5.0.4

모듈이 어떤 API를 주어진 이름으로 내보내기 위해 이 함수를 호출합니다. 다른 모듈은 대칭되는 함수 [`RedisModule_GetSharedAPI()`](#redismodule_getsharedapi)를 호출하고 반환값을 올바른 함수 포인터로 캐스팅하여 이 API를 사용할 수 있습니다.

이름이 아직 사용되지 않았으면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 아무 작업도 수행하지 않습니다.

중요: apiname 인수는 정적 수명을 가진 문자열 리터럴이어야 합니다. 이 API는 해당 인수가 앞으로도 항상 유효하다는 사실에 의존합니다.

<span id="RedisModule_GetSharedAPI"></span>

### `RedisModule_GetSharedAPI`

```
void *RedisModule_GetSharedAPI(RedisModuleCtx *ctx, const char *apiname);
```

**사용 가능 버전:** 5.0.4

내보낸 API 포인터를 요청합니다. 반환값은 단순한 void 포인터이며 이 함수의 호출자가 올바른 함수 포인터로 캐스팅해야 합니다. 따라서 이는 모듈 간의 비공개 계약입니다.

요청한 API를 사용할 수 없으면 NULL을 반환합니다. 모듈은 서로 다른 시점에 서로 다른 순서로 로드될 수 있으므로, 이 함수 호출은 모듈의 일반적인 API 등록 단계에 넣어야 합니다. 이 단계는 모듈이 외부 API가 필요한 명령을 실행하려고 할 때마다 호출되며, 일부 API를 확인할 수 없으면 명령은 오류를 반환해야 합니다.

다음은 예입니다.

```
int ... myCommandImplementation(void) {
   if (getExternalAPIs() == 0) {
        reply with an error here if we cannot have the APIs
   }
   // Use the API:
   myFunctionPointer(foo);
}
```

그리고 registerAPI() 함수는 다음과 같습니다.

```
int getExternalAPIs(void) {
    static int api_loaded = 0;
    if (api_loaded != 0) return 1; // APIs already resolved.

    myFunctionPointer = RedisModule_GetSharedAPI("...");
    if (myFunctionPointer == NULL) return 0;

    return 1;
}
```

<span id="section-module-command-filter-api"></span>

## 모듈 명령 필터 API

<span id="RedisModule_RegisterCommandFilter"></span>

### `RedisModule_RegisterCommandFilter`

```
RedisModuleCommandFilter *RedisModule_RegisterCommandFilter(RedisModuleCtx *ctx,
                                                            RedisModuleCommandFilterFunc callback,
                                                            int flags);
```

**사용 가능 버전:** 5.0.5

새 명령 필터 함수를 등록합니다.

명령 필터링을 사용하면 모듈이 모든 명령의 실행 흐름에 끼어들어 Redis를 확장할 수 있습니다.

등록된 필터는 Redis가 *모든* 명령을 실행하기 전에 호출됩니다. 여기에는 핵심 Redis 명령과 모듈이 등록한 명령이 모두 포함됩니다. 필터는 다음을 포함한 모든 실행 경로에 적용됩니다.

1. 클라이언트에 의한 호출.
2. 모듈이 [`RedisModule_Call()`](#redismodule_call)을 통해 하는 호출.
3. Lua `redis.call()`을 통한 호출.
4. 마스터로부터의 명령 복제.

필터는 `RedisModuleCtx`와는 다르고 더 제한적인 특수 필터 컨텍스트에서 실행됩니다. 필터는 모든 명령에 영향을 주므로, Redis의 성능에 미치는 영향을 줄이려면 매우 효율적으로 구현해야 합니다. 유효한 컨텍스트가 필요한 모든 Redis 모듈 API 호출([`RedisModule_Call()`](#redismodule_call), [`RedisModule_OpenKey()`](#redismodule_openkey) 등)은 필터 컨텍스트에서 지원되지 않습니다.

`RedisModuleCommandFilterCtx`를 사용하여 실행되는 명령과 그 인수를 검사하거나 수정할 수 있습니다. 필터는 Redis가 명령 처리를 시작하기 전에 실행되므로, 변경 사항은 명령이 처리되는 방식에 영향을 줍니다. 예를 들어 모듈은 다음과 같은 방식으로 Redis 명령을 재정의할 수 있습니다.

1. Redis `SET` 명령의 확장 버전을 구현하는 `MODULE.SET` 명령을 등록합니다.
2. 특정 패턴의 키에 대한 `SET` 호출을 감지하는 명령 필터를 등록합니다. 감지되면 필터는 첫 번째 인수를 `SET`에서 `MODULE.SET`으로 교체합니다.
3. 필터 실행이 완료되면 Redis는 새 명령 이름을 기준으로 삼으므로 모듈 자체의 명령을 실행합니다.

위의 사용 사례에서 `MODULE.SET` 자체가 [`RedisModule_Call()`](#redismodule_call)을 사용하면 그 호출에도 필터가 적용됩니다. 이를 원하지 않으면 필터를 등록할 때 `REDISMODULE_CMDFILTER_NOSELF` 플래그를 설정할 수 있습니다.

`REDISMODULE_CMDFILTER_NOSELF` 플래그는 모듈 자신의 [`RedisModule_Call()`](#redismodule_call)에서 시작된 실행 흐름이 필터에 도달하지 못하게 합니다. 이 플래그는 실행이 모듈의 명령 컨텍스트나 차단 명령과 연결된 스레드 안전 컨텍스트에서 시작되는 한, 중첩된 흐름을 포함한 모든 실행 흐름에 효력이 있습니다.

분리된 스레드 안전 컨텍스트는 모듈과 연결되어 있지 *않으므로* 이 플래그로 보호할 수 없습니다.

(같은 모듈이나 서로 다른 모듈이) 여러 필터를 등록하면 등록된 순서대로 실행됩니다.

<span id="RedisModule_UnregisterCommandFilter"></span>

### `RedisModule_UnregisterCommandFilter`

```
int RedisModule_UnregisterCommandFilter(RedisModuleCtx *ctx,
                                        RedisModuleCommandFilter *filter);
```

**사용 가능 버전:** 5.0.5

명령 필터의 등록을 해제합니다.

<span id="RedisModule_CommandFilterArgsCount"></span>

### `RedisModule_CommandFilterArgsCount`

```
int RedisModule_CommandFilterArgsCount(RedisModuleCommandFilterCtx *fctx);
```

**사용 가능 버전:** 5.0.5

필터링된 명령이 가진 인수의 개수를 반환합니다. 인수의 개수에는 명령 자체도 포함됩니다.

<span id="RedisModule_CommandFilterArgGet"></span>

### `RedisModule_CommandFilterArgGet`

```
RedisModuleString *RedisModule_CommandFilterArgGet(RedisModuleCommandFilterCtx *fctx,
                                                   int pos);
```

**사용 가능 버전:** 5.0.5

지정된 명령 인수를 반환합니다. 첫 번째 인수(위치 0)는 명령 자체이고, 나머지는 사용자가 제공한 인수입니다.

<span id="RedisModule_CommandFilterArgInsert"></span>

### `RedisModule_CommandFilterArgInsert`

```
int RedisModule_CommandFilterArgInsert(RedisModuleCommandFilterCtx *fctx,
                                       int pos,
                                       RedisModuleString *arg);
```

**사용 가능 버전:** 5.0.5

지정된 위치에 새 인수를 삽입하여 필터링된 명령을 수정합니다. 지정된 `RedisModuleString` 인수는 필터 컨텍스트가 소멸된 후에도 Redis가 사용할 수 있으므로, 자동 메모리로 할당하거나 해제하거나 다른 곳에서 사용하면 안 됩니다.

<span id="RedisModule_CommandFilterArgReplace"></span>

### `RedisModule_CommandFilterArgReplace`

```
int RedisModule_CommandFilterArgReplace(RedisModuleCommandFilterCtx *fctx,
                                        int pos,
                                        RedisModuleString *arg);
```

**사용 가능 버전:** 5.0.5

기존 인수를 새 인수로 교체하여 필터링된 명령을 수정합니다. 지정된 `RedisModuleString` 인수는 필터 컨텍스트가 소멸된 후에도 Redis가 사용할 수 있으므로, 자동 메모리로 할당하거나 해제하거나 다른 곳에서 사용하면 안 됩니다.

<span id="RedisModule_CommandFilterArgDelete"></span>

### `RedisModule_CommandFilterArgDelete`

```
int RedisModule_CommandFilterArgDelete(RedisModuleCommandFilterCtx *fctx,
                                       int pos);
```

**사용 가능 버전:** 5.0.5

지정된 위치의 인수를 삭제하여 필터링된 명령을 수정합니다.

<span id="RedisModule_CommandFilterGetClientId"></span>

### `RedisModule_CommandFilterGetClientId`

```
unsigned long long RedisModule_CommandFilterGetClientId(RedisModuleCommandFilterCtx *fctx);
```

**사용 가능 버전:** 7.2.0

필터링 중인 명령을 실행한 클라이언트의 클라이언트 ID를 가져옵니다.

<span id="RedisModule_MallocSize"></span>

### `RedisModule_MallocSize`

```
size_t RedisModule_MallocSize(void* ptr);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_Alloc()`](#redismodule_alloc) 또는 [`RedisModule_Realloc()`](#redismodule_realloc)으로 할당한 포인터가 주어지면 그 포인터에 할당된 메모리의 양을 반환합니다. 내부 할당자가 때때로 더 많은 메모리를 할당하므로, 이 값은 할당 호출로 할당한 메모리와 다를 수(더 클 수) 있습니다.

<span id="RedisModule_MallocUsableSize"></span>

### `RedisModule_MallocUsableSize`

```
size_t RedisModule_MallocUsableSize(void *ptr);
```

**사용 가능 버전:** 7.0.1

[`RedisModule_MallocSize`](#redismodule_mallocsize)와 비슷하지만, [`RedisModule_MallocUsableSize`](#redismodule_mallocusablesize)는 모듈이 사용할 수 있는 메모리 크기를 반환한다는 점이 다릅니다.

<span id="RedisModule_MallocSizeString"></span>

### `RedisModule_MallocSizeString`

```
size_t RedisModule_MallocSizeString(RedisModuleString* str);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_MallocSize`](#redismodule_mallocsize)와 같지만 `RedisModuleString` 포인터에 대해 동작합니다.

<span id="RedisModule_MallocSizeDict"></span>

### `RedisModule_MallocSizeDict`

```
size_t RedisModule_MallocSizeDict(RedisModuleDict* dict);
```

**사용 가능 버전:** 7.0.0

[`RedisModule_MallocSize`](#redismodule_mallocsize)와 같지만 `RedisModuleDict` 포인터에 대해 동작합니다. 반환값은 내부 구조의 오버헤드일 뿐이며 키와 값의 할당 크기는 포함하지 않습니다.

<span id="RedisModule_GetUsedMemoryRatio"></span>

### `RedisModule_GetUsedMemoryRatio`

```
float RedisModule_GetUsedMemoryRatio(void);
```

**사용 가능 버전:** 6.0.0

Redis "maxmemory" 구성을 기준으로 현재 사용 중인 메모리의 양을 나타내는 0에서 1 사이의 숫자를 반환합니다.

- 0 - 메모리 제한이 구성되지 않았습니다.
- 0과 1 사이 - 사용된 메모리의 비율을 0-1 범위로 정규화한 값입니다.
- 정확히 1 - 메모리 제한에 도달했습니다.
- 1보다 큼 - 구성된 제한보다 많은 메모리를 사용했습니다.

<span id="RedisModule_GetUsedMemoryRatioEstimate"></span>

### `RedisModule_GetUsedMemoryRatioEstimate`

```
float RedisModule_GetUsedMemoryRatioEstimate(void);
```

**사용 가능 버전:** 미출시

[`RedisModule_GetUsedMemoryRatio()`](#redismodule_getusedmemoryratio)와 마찬가지로 Redis "maxmemory" 구성을 기준으로 현재 사용 중인 메모리의 양을 나타내는 0에서 1 사이의 숫자를 반환하지만, 다음 두 가지 차이가 있습니다.

- 사용된 메모리는 할당자의 원시 총량(INFO `used_memory`)입니다. [`RedisModule_GetUsedMemoryRatio()`](#redismodule_getusedmemoryratio)가 제외하는 복제 버퍼와 AOF 버퍼도 포함됩니다. 이 버퍼들을 읽는 것이 해당 API를 메인 스레드 전용으로 만드는 원인이기 때문입니다.
- 스레드 안전합니다. GIL을 보유하든 보유하지 않든 모든 스레드에서 호출할 수 있습니다.

이 값은 근삿값입니다. 사용된 메모리는 스레드별 카운터를 느슨하게(relaxed) 합산한 값이며, maxmemory 스냅샷은 구성이 변경될 때 메인 스레드가 갱신합니다.

- 0 - 메모리 제한이 구성되지 않았습니다.
- 0과 1 사이 - 사용된 메모리의 비율을 0-1 범위로 정규화한 값입니다.
- 정확히 1 - 메모리 제한에 도달했습니다.
- 1보다 큼 - 구성된 제한보다 많은 메모리를 사용했습니다.

<span id="section-scanning-keyspace-and-hashes"></span>

## 키스페이스와 해시 스캔하기

<span id="RedisModule_ScanCursorCreate"></span>

### `RedisModule_ScanCursorCreate`

```
RedisModuleScanCursor *RedisModule_ScanCursorCreate(void);
```

**사용 가능 버전:** 6.0.0

[`RedisModule_Scan`](#redismodule_scan)과 함께 사용할 새 커서를 생성합니다.

<span id="RedisModule_ScanCursorRestart"></span>

### `RedisModule_ScanCursorRestart`

```
void RedisModule_ScanCursorRestart(RedisModuleScanCursor *cursor);
```

**사용 가능 버전:** 6.0.0

기존 커서를 다시 시작합니다. 키를 다시 스캔하게 됩니다.

<span id="RedisModule_ScanCursorDestroy"></span>

### `RedisModule_ScanCursorDestroy`

```
void RedisModule_ScanCursorDestroy(RedisModuleScanCursor *cursor);
```

**사용 가능 버전:** 6.0.0

커서 구조체를 소멸시킵니다.

<span id="RedisModule_Scan"></span>

### `RedisModule_Scan`

```
int RedisModule_Scan(RedisModuleCtx *ctx,
                     RedisModuleScanCursor *cursor,
                     RedisModuleScanCB fn,
                     void *privdata);
```

**사용 가능 버전:** 6.0.0

모듈이 선택된 db의 모든 키와 값을 스캔할 수 있게 하는 스캔 API입니다.

스캔 구현을 위한 콜백입니다.

```
void scan_callback(RedisModuleCtx *ctx, RedisModuleString *keyname,
                   RedisModuleKey *key, void *privdata);
```

- `ctx`: 스캔에 제공된 redis 모듈 컨텍스트입니다.
- `keyname`: 호출자가 소유하며, 이 함수 이후에 사용하려면 참조를 유지(retain)해야 합니다.
- `key`: 키와 값에 관한 정보를 담습니다. 최선 노력(best effort) 방식으로 제공되므로 경우에 따라 NULL일 수 있으며, 이때는 [`RedisModule_OpenKey()`](#redismodule_openkey)를 사용해야 합니다(사용할 수 있습니다). CloseKey도 마찬가지입니다. 제공되는 경우에는 호출자가 소유하며 콜백이 반환될 때 해제됩니다.
- `privdata`: [`RedisModule_Scan()`](#redismodule_scan)에 제공된 사용자 데이터입니다.

사용 방법은 다음과 같습니다.

```
 RedisModuleScanCursor *c = RedisModule_ScanCursorCreate();
 while(RedisModule_Scan(ctx, c, callback, privateData));
 RedisModule_ScanCursorDestroy(c);
```

실제로 [`RedisModule_Scan`](#redismodule_scan)을 호출하는 동안 잠금을 획득한 상태라면 다른 스레드에서도 이 API를 사용할 수 있습니다.

```
 RedisModuleScanCursor *c = RedisModule_ScanCursorCreate();
 RedisModule_ThreadSafeContextLock(ctx);
 while(RedisModule_Scan(ctx, c, callback, privateData)){
     RedisModule_ThreadSafeContextUnlock(ctx);
     // do some background job
     RedisModule_ThreadSafeContextLock(ctx);
 }
 RedisModule_ScanCursorDestroy(c);
```

스캔할 요소가 더 있으면 1을, 그렇지 않으면 0을 반환하며, 호출이 실패하면 errno를 설정할 수 있습니다.

[`RedisModule_ScanCursorRestart`](#redismodule_scancursorrestart)를 사용하여 기존 커서를 다시 시작할 수도 있습니다.

중요: 이 API는 제공하는 보장의 관점에서 Redis SCAN 명령과 매우 비슷합니다. 즉, API가 중복된 키를 보고할 수 있지만, 스캔 과정의 시작부터 끝까지 존재한 모든 키를 적어도 한 번은 보고한다고 보장합니다.

참고: 콜백 안에서 데이터베이스를 변경하면 데이터베이스의 내부 상태가 바뀔 수 있다는 점에 유의해야 합니다. 예를 들어 현재 키를 삭제하거나 수정하는 것은 안전하지만, 다른 키를 삭제하는 것은 안전하지 않을 수 있습니다. 또한 순회하는 동안 Redis 키스페이스를 조작하면 더 많은 중복이 반환될 수 있습니다. 안전한 패턴은 수정하려는 키 이름을 다른 곳에 저장해 두고 순회가 완료된 후에 해당 키에 대한 작업을 수행하는 것입니다. 하지만 이 방법은 많은 메모리를 사용할 수 있으므로, 현재 키에 대한 작업이 안전하다는 점을 고려하면 가능한 경우 순회 중에 현재 키에 대해서만 작업하는 것이 합리적일 수 있습니다.

<span id="RedisModule_ScanKey"></span>

### `RedisModule_ScanKey`

```
int RedisModule_ScanKey(RedisModuleKey *key,
                        RedisModuleScanCursor *cursor,
                        RedisModuleScanKeyCB fn,
                        void *privdata);
```

**사용 가능 버전:** 6.0.0

모듈이 해시, 셋 또는 정렬된 셋 키의 요소를 스캔할 수 있게 하는 스캔 API입니다.

스캔 구현을 위한 콜백입니다.

```
void scan_callback(RedisModuleKey *key, RedisModuleString* field, RedisModuleString* value, void *privdata);
```

- key - 스캔에 제공된 redis 키 컨텍스트입니다.
- field - 필드 이름입니다. 호출자가 소유하며, 이 함수 이후에 사용하려면 참조를 유지(retain)해야 합니다.
- value - 값 문자열이며 셋 타입이면 NULL입니다. 호출자가 소유하며, 이 함수 이후에 사용하려면 참조를 유지(retain)해야 합니다.
- privdata - [`RedisModule_ScanKey`](#redismodule_scankey)에 제공된 사용자 데이터입니다.

사용 방법은 다음과 같습니다.

```
 RedisModuleScanCursor *c = RedisModule_ScanCursorCreate();
 RedisModuleKey *key = RedisModule_OpenKey(...);
 while(RedisModule_ScanKey(key, c, callback, privateData));
 RedisModule_CloseKey(key);
 RedisModule_ScanCursorDestroy(c);
```

실제로 [`RedisModule_ScanKey`](#redismodule_scankey)를 호출하는 동안 잠금을 획득한 상태이고 매번 키를 다시 연다면 다른 스레드에서도 이 API를 사용할 수 있습니다.

```
 RedisModuleScanCursor *c = RedisModule_ScanCursorCreate();
 RedisModule_ThreadSafeContextLock(ctx);
 RedisModuleKey *key = RedisModule_OpenKey(...);
 while(RedisModule_ScanKey(ctx, c, callback, privateData)){
     RedisModule_CloseKey(key);
     RedisModule_ThreadSafeContextUnlock(ctx);
     // do some background job
     RedisModule_ThreadSafeContextLock(ctx);
     key = RedisModule_OpenKey(...);
 }
 RedisModule_CloseKey(key);
 RedisModule_ScanCursorDestroy(c);
```

스캔할 요소가 더 있으면 1을, 그렇지 않으면 0을 반환하며, 호출이 실패하면 errno를 설정할 수 있습니다. [`RedisModule_ScanCursorRestart`](#redismodule_scancursorrestart)를 사용하여 기존 커서를 다시 시작할 수도 있습니다.

참고: 스캔은 한 요소를 두 번 이상 반환할 수 있으며, 콜백 안에서 키를 수정하면 안 됩니다.

<span id="section-module-fork-api"></span>

## 모듈 포크 API

<span id="RedisModule_Fork"></span>

### `RedisModule_Fork`

```
int RedisModule_Fork(RedisModuleForkDoneHandler cb, void *user_data);
```

**사용 가능 버전:** 6.0.0

메인 프로세스의 현재 고정된 스냅샷으로 백그라운드 자식 프로세스를 생성합니다. 트래픽에 영향을 주거나 트래픽을 멈추지 않고, 스레드와 GIL 잠금 없이도 백그라운드에서 처리를 수행할 수 있습니다. Redis는 동시에 하나의 포크만 허용합니다. 자식이 종료하려면 [`RedisModule_ExitFromChild`](#redismodule_exitfromchild)를 호출해야 합니다. 부모가 자식을 강제 종료하려면 [`RedisModule_KillForkChild`](#redismodule_killforkchild)를 호출해야 합니다. 완료 핸들러 콜백은 자식이 종료되었을 때(강제 종료된 경우는 제외) 부모 프로세스에서 실행됩니다. 반환값: 실패하면 -1이며, 성공하면 부모 프로세스는 자식의 양수 PID를 받고 자식 프로세스는 0을 받습니다.

<span id="RedisModule_SendChildHeartbeat"></span>

### `RedisModule_SendChildHeartbeat`

```
void RedisModule_SendChildHeartbeat(double progress);
```

**사용 가능 버전:** 6.2.0

모듈은 포크된 자식에서 이 함수를 가끔씩 호출하는 것이 좋습니다. 그러면 진행 상황과 COW 메모리를 부모에 보고할 수 있고, 이 정보는 INFO에 표시됩니다. `progress` 인수는 0과 1 사이의 값이어야 하며, 사용할 수 없으면 -1이어야 합니다.

<span id="RedisModule_ExitFromChild"></span>

### `RedisModule_ExitFromChild`

```
int RedisModule_ExitFromChild(int retcode);
```

**사용 가능 버전:** 6.0.0

자식 프로세스를 종료하려고 할 때 자식 프로세스에서 호출합니다. retcode는 부모 프로세스에서 실행되는 완료 핸들러에 제공됩니다.

<span id="RedisModule_KillForkChild"></span>

### `RedisModule_KillForkChild`

```
int RedisModule_KillForkChild(int child_pid);
```

**사용 가능 버전:** 6.0.0

부모 프로세스에서 포크된 자식 프로세스를 강제 종료하는 데 사용할 수 있습니다. `child_pid`는 [`RedisModule_Fork`](#redismodule_fork)의 반환값입니다.

<span id="section-server-hooks-implementation"></span>

## 서버 훅 구현

<span id="RedisModule_SubscribeToServerEvent"></span>

### `RedisModule_SubscribeToServerEvent`

```
int RedisModule_SubscribeToServerEvent(RedisModuleCtx *ctx,
                                       RedisModuleEvent event,
                                       RedisModuleEventCallback callback);
```

**사용 가능 버전:** 6.0.0

지정된 서버 이벤트가 발생할 때 콜백을 통해 알림을 받도록 등록합니다. 콜백은 이벤트를 인수로 하여 호출되며, 추가 인수로 이벤트별 특정 타입으로 캐스팅해야 하는 void 포인터를 받습니다(다만 콜백에 전달할 추가 정보가 없어 NULL만 사용하는 이벤트가 많습니다).

콜백이 NULL이고 이전 구독이 있었으면 모듈의 구독이 해제됩니다. 이전 구독이 있었고 콜백이 null이 아니면 이전 콜백이 새 콜백으로 교체됩니다.

콜백은 다음 타입이어야 합니다.

```
int (*RedisModuleEventCallback)(RedisModuleCtx *ctx,
                                RedisModuleEvent eid,
                                uint64_t subevent,
                                void *data);
```

'ctx'는 콜백이 다른 모듈 API를 호출하는 데 사용할 수 있는 일반 Redis 모듈 컨텍스트입니다. 'eid'는 이벤트 자체이며, 모듈이 여러 이벤트를 구독한 경우에만 유용합니다. 이 구조체의 'id' 필드를 사용하면 해당 이벤트가 이 콜백으로 등록한 이벤트 중 하나인지 확인할 수 있습니다. 'subevent' 필드는 발생한 이벤트에 따라 달라집니다.

마지막으로 'data' 포인터는 특정 이벤트에 한해 더 많은 관련 데이터로 채워질 수 있습니다.

다음은 'eid'로 사용할 수 있는 이벤트와 관련 하위 이벤트의 목록입니다.

- `RedisModuleEvent_ReplicationRoleChanged`:

    이 이벤트는 인스턴스가 마스터에서 레플리카로 또는 그 반대로 전환될 때 호출됩니다. 다만 레플리카가 레플리카로 유지되면서 다른 마스터와 복제를 시작할 때도 호출됩니다.

    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_REPLROLECHANGED_NOW_MASTER`
    - `REDISMODULE_SUBEVENT_REPLROLECHANGED_NOW_REPLICA`

    콜백은 'data' 필드를 다음 필드가 있는 `RedisModuleReplicationInfo` 구조체로 캐스팅할 수 있습니다.

    ```
      int master; // true if master, false if replica
      char *masterhost; // master instance hostname for NOW_REPLICA
      int masterport; // master instance port for NOW_REPLICA
      char *replid1; // Main replication ID
      char *replid2; // Secondary replication ID
      uint64_t repl1_offset; // Main replication offset
      uint64_t repl2_offset; // Offset of replid2 validity
    ```

- `RedisModuleEvent_Persistence`

    이 이벤트는 RDB 저장이나 AOF 재작성이 시작되고 끝날 때 호출됩니다. 사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_PERSISTENCE_RDB_START`
    - `REDISMODULE_SUBEVENT_PERSISTENCE_AOF_START`
    - `REDISMODULE_SUBEVENT_PERSISTENCE_SYNC_RDB_START`
    - `REDISMODULE_SUBEVENT_PERSISTENCE_SYNC_AOF_START`
    - `REDISMODULE_SUBEVENT_PERSISTENCE_ENDED`
    - `REDISMODULE_SUBEVENT_PERSISTENCE_FAILED`

    위 이벤트는 사용자가 BGSAVE 같은 관련 명령을 호출할 때뿐 아니라 내부 서버 트리거로 인해 저장 작업이나 AOF 재작성이 일어날 때도 발생합니다. SYNC_RDB_START 하위 이벤트는 SAVE 명령, FLUSHALL 또는 서버 종료로 인해 포그라운드에서 발생합니다. 그 밖의 RDB 및 AOF 하위 이벤트는 백그라운드의 포크된 자식에서 실행되므로, 모듈이 취하는 동작은 생성되는 AOF나 RDB에만 영향을 줄 수 있고 부모 프로세스에 반영되거나 연결된 클라이언트와 명령에 영향을 주지는 않습니다. 또한 rdb-preamble을 사용하는 AOF의 경우 AOF_START 하위 이벤트가 결국 RDB 내용을 저장하게 될 수도 있습니다.

- `RedisModuleEvent_FlushDB`

    FLUSHALL, FLUSHDB 또는 내부 플러시(예를 들어 레플리카 동기화 후 복제로 인한 플러시)가 발생했습니다. 사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_FLUSHDB_START`
    - `REDISMODULE_SUBEVENT_FLUSHDB_END`

    data 포인터는 다음 필드가 있는 RedisModuleFlushInfo 구조체로 캐스팅할 수 있습니다.

    ```
      int32_t async;  // True if the flush is done in a thread.
                      // See for instance FLUSHALL ASYNC.
                      // In this case the END callback is invoked
                      // immediately after the database is put
                      // in the free list of the thread.
      int32_t dbnum;  // Flushed database number, -1 for all the DBs
                      // in the case of the FLUSHALL operation.
    ```

    start 이벤트는 작업이 시작되기 *전에* 호출되므로, 콜백이 아직 해제되지 않은 키스페이스에 대해 DBSIZE나 다른 작업을 호출할 수 있습니다.

- `RedisModuleEvent_Loading`

    로딩 작업 시 호출됩니다. 서버가 시작될 때뿐 아니라, 첫 동기화 후 레플리카가 마스터에서 받은 RDB 파일을 로드할 때도 호출됩니다. 사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_LOADING_RDB_START`
    - `REDISMODULE_SUBEVENT_LOADING_AOF_START`
    - `REDISMODULE_SUBEVENT_LOADING_REPL_START`
    - `REDISMODULE_SUBEVENT_LOADING_ENDED`
    - `REDISMODULE_SUBEVENT_LOADING_FAILED`

    rdb-preamble을 사용하는 경우 AOF 로딩이 RDB 데이터로 시작될 수 있으며, 이때는 AOF_START 이벤트만 받게 됩니다.

- `RedisModuleEvent_ClientChange`

    클라이언트가 연결되거나 연결이 끊어질 때 호출됩니다. data 포인터는 RedisModule_GetClientInfoById()에 문서화된 RedisModuleClientInfo 구조체로 캐스팅할 수 있습니다. 사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_CLIENT_CHANGE_CONNECTED`
    - `REDISMODULE_SUBEVENT_CLIENT_CHANGE_DISCONNECTED`

- `RedisModuleEvent_Shutdown`

    서버가 종료되는 중입니다. 사용할 수 있는 하위 이벤트가 없습니다.

- `RedisModuleEvent_ReplicaChange`

    이 이벤트는 인스턴스(마스터 또는 레플리카일 수 있음)에 새 온라인 레플리카가 생기거나, 레플리카의 연결이 끊어져 레플리카를 잃을 때 호출됩니다. 사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_REPLICA_CHANGE_ONLINE`
    - `REDISMODULE_SUBEVENT_REPLICA_CHANGE_OFFLINE`

    아직까지는 추가 정보를 사용할 수 없습니다. 향후 Redis 버전에는 연결된 레플리카와 그 상태를 열거하는 API가 제공될 예정입니다.

- `RedisModuleEvent_CronLoop`

    이 이벤트는 Redis가 특정 관리 작업을 하기 위해 serverCron() 함수를 호출할 때마다 호출됩니다. 때때로 작업을 수행해야 하는 모듈은 이 콜백을 사용할 수 있습니다. 일반적으로 Redis는 이 함수를 초당 10번 호출하지만, "hz" 구성에 따라 달라집니다. 사용할 수 있는 하위 이벤트가 없습니다.

    data 포인터는 다음 필드가 있는 RedisModuleCronLoop 구조체로 캐스팅할 수 있습니다.

    ```
      int32_t hz;  // Approximate number of events per second.
    ```

- `RedisModuleEvent_MasterLinkChange`

    마스터와의 복제 링크가 정상 동작(up)하게 되거나 끊어졌을 때(down) 이를 알리기 위해 레플리카에서 호출됩니다. 마스터에 막 연결되었을 때는 링크가 up 상태로 간주되지 않으며, 복제가 올바르게 진행되고 있을 때만 up 상태로 간주됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_MASTER_LINK_UP`
    - `REDISMODULE_SUBEVENT_MASTER_LINK_DOWN`

- `RedisModuleEvent_ModuleChange`

    이 이벤트는 새 모듈이 로드되거나 모듈이 언로드될 때 호출됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_MODULE_LOADED`
    - `REDISMODULE_SUBEVENT_MODULE_UNLOADED`

    데이터 포인터는 다음 필드를 가진 RedisModuleModuleChange 구조체로 캐스팅할 수 있습니다.

    ```
      const char* module_name;  // Name of module loaded or unloaded.
      int32_t module_version;  // Module version.
    ```

- `RedisModuleEvent_LoadingProgress`

    이 이벤트는 RDB 또는 AOF 파일이 로드되는 동안 반복해서 호출됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_LOADING_PROGRESS_RDB`
    - `REDISMODULE_SUBEVENT_LOADING_PROGRESS_AOF`

    데이터 포인터는 다음 필드를 가진 RedisModuleLoadingProgress 구조체로 캐스팅할 수 있습니다.

    ```
      int32_t hz;  // Approximate number of events per second.
      int32_t progress;  // Approximate progress between 0 and 1024,
                         // or -1 if unknown.
    ```

- `RedisModuleEvent_SwapDB`

    이 이벤트는 SWAPDB 명령이 성공적으로 실행되었을 때 호출됩니다.
    현재 이 이벤트 호출에 사용할 수 있는 하위 이벤트는 없습니다.

    데이터 포인터는 다음 필드를 가진 RedisModuleSwapDbInfo 구조체로 캐스팅할 수 있습니다.

    ```
      int32_t dbnum_first;    // Swap Db first dbnum
      int32_t dbnum_second;   // Swap Db second dbnum
    ```

- `RedisModuleEvent_ReplBackup`

    경고: Replication Backup 이벤트는 Redis 7.0부터 사용 중단되었으며 절대 발생하지 않습니다. repl-diskless-load가 swapdb로 설정되었을 때 이제 비동기 복제 로딩(Async Replication Loading) 이벤트가 어떻게 트리거되는지 알아보려면 RedisModuleEvent_ReplAsyncLoad를 참고하세요.

    repl-diskless-load 구성이 swapdb로 설정되어 있고, 나중에 복원할 수 있도록 Redis가 현재 데이터베이스를 백업해야 할 때 호출됩니다. 전역 데이터가 있고 aux_load 및 aux_save 콜백도 있을 수 있는 모듈은 이 알림을 사용하여 전역 데이터를 백업, 복원, 폐기해야 할 수 있습니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_REPL_BACKUP_CREATE`
    - `REDISMODULE_SUBEVENT_REPL_BACKUP_RESTORE`
    - `REDISMODULE_SUBEVENT_REPL_BACKUP_DISCARD`

- `RedisModuleEvent_ReplAsyncLoad`

    repl-diskless-load 구성이 swapdb로 설정되어 있고, 데이터 세트 이력이 같은(복제 ID가 일치하는) 마스터와 복제가 일어날 때 호출됩니다.
    이 경우 Redis는 소켓에서 새 데이터베이스를 메모리로 로드하는 동안 현재 데이터 세트를 제공합니다.
    이 메커니즘을 활성화하려면 모듈이 REDISMODULE_OPTIONS_HANDLE_REPL_ASYNC_LOAD 플래그를 통해 이 메커니즘을 지원한다고 선언해야 합니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_REPL_ASYNC_LOAD_STARTED`
    - `REDISMODULE_SUBEVENT_REPL_ASYNC_LOAD_ABORTED`
    - `REDISMODULE_SUBEVENT_REPL_ASYNC_LOAD_COMPLETED`

- `RedisModuleEvent_ForkChild`

    포크된 자식 프로세스(AOFRW, RDBSAVE, 모듈 포크 등)가 생성되거나 종료될 때 호출됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_FORK_CHILD_BORN`
    - `REDISMODULE_SUBEVENT_FORK_CHILD_DIED`

- `RedisModuleEvent_EventLoop`

    이벤트 루프가 반복될 때마다, 이벤트 루프가 잠들기 직전이나 깨어난 직후에 한 번 호출됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_EVENTLOOP_BEFORE_SLEEP`
    - `REDISMODULE_SUBEVENT_EVENTLOOP_AFTER_SLEEP`

- `RedisModule_Event_Config`

    구성 이벤트가 일어날 때 호출됩니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_CONFIG_CHANGE`

    데이터 포인터는 다음 필드를 가진 RedisModuleConfigChange 구조체로 캐스팅할 수 있습니다.

    ```
      const char **config_names; // An array of C string pointers containing the
                                 // name of each modified configuration item 
      uint32_t num_changes;      // The number of elements in the config_names array
    ```

- `RedisModule_Event_Key`

    키가 키스페이스에서 제거될 때 호출됩니다. 이 이벤트 안에서는 어떤 키도 수정할 수 없습니다.
    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_KEY_DELETED`
    - `REDISMODULE_SUBEVENT_KEY_EXPIRED`
    - `REDISMODULE_SUBEVENT_KEY_EVICTED`
    - `REDISMODULE_SUBEVENT_KEY_OVERWRITTEN`

    데이터 포인터는 다음 필드를 가진 RedisModuleKeyInfo 구조체로 캐스팅할 수 있습니다.

    ```
      RedisModuleKey *key;    // Key name
    ```

- `RedisModuleEvent_ClusterSlotMigration`

    원자적 슬롯 마이그레이션(atomic slot migration, ASM) 이벤트가 일어날 때 호출됩니다. IMPORT 이벤트는 슬롯 마이그레이션 작업의 대상 측에서 트리거됩니다. 모듈은 이 알림을 통해 다가올 소유권 변경에 대비하거나, 클러스터 구성에 새 소유자가 반영된 뒤 성공적으로 완료되었음을 확인하거나, 실패를 감지할 수 있습니다. 실패한 경우 슬롯 소유권은 원본 측에 그대로 남습니다.

    마찬가지로 MIGRATE 이벤트는 슬롯 마이그레이션 작업의 원본 측에서 트리거되며, 모듈이 소유권 변경에 대비하고 슬롯 마이그레이션의 완료를 확인할 수 있게 합니다. MIGRATE_MODULE_PROPAGATE 이벤트는 스냅샷 전달 직전에 포크에서 트리거됩니다. 모듈은 이 이벤트를 사용하여 가장 먼저 전달될 명령을 큐에 넣을 수 있습니다. MIGRATE_MODULE_PROPAGATE_END 이벤트는 마이그레이션의 맨 마지막, STREAM-EOF가 전송되기 직전에 메인 프로세스에서 트리거됩니다. 모듈은 이 이벤트를 사용하여 가장 마지막에 전달될 명령을 큐에 넣을 수 있습니다. 자세한 내용은 RedisModule_ClusterPropagateForSlotMigration()을 참고하세요.

    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_IMPORT_STARTED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_IMPORT_FAILED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_IMPORT_COMPLETED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_STARTED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_FAILED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_COMPLETED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_MODULE_PROPAGATE`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_MIGRATE_MODULE_PROPAGATE_END`

    데이터 포인터는 다음 필드를 가진 RedisModuleClusterSlotMigrationInfo 구조체로 캐스팅할 수 있습니다.

    ```
      char source_node_id[REDISMODULE_NODE_ID_LEN + 1];
      char destination_node_id[REDISMODULE_NODE_ID_LEN + 1];
      const char *task_id;               // Task ID
      RedisModuleSlotRangeArray *slots;  // Slot ranges
    ```

- `RedisModuleEvent_ClusterSlotMigrationTrim`

    슬롯 마이그레이션 이후 키를 트리밍할 때 호출됩니다. 마이그레이션이 성공한 뒤 마이그레이션된 키를 정리하기 위해 원본 측에서 발생하거나, 가져오기가 실패한 뒤 일부만 가져온 데이터를 폐기하기 위해 대상 측에서 발생합니다. 두 가지 방식이 지원됩니다. 첫 번째 방식에서는 키가 백그라운드 스레드에서 삭제되며, 이는 TRIM_BACKGROUND 이벤트로 보고됩니다. 두 번째 방식에서는 멈춤을 피하기 위해 Redis가 cron 루프를 통해 메인 스레드에서 점진적으로 삭제를 수행하며, 이는 TRIM_STARTED 및 TRIM_COMPLETED 이벤트로 보고됩니다. 삭제할 때마다 REDISMODULE_NOTIFY_KEY_TRIMMED가 발생하므로 모듈은 개별 키 삭제에 반응할 수 있습니다. Redis는 방식을 자동으로 선택합니다. 기본값은 백그라운드이며, 모듈이 REDISMODULE_NOTIFY_KEY_TRIMMED를 구독하면 메인 스레드 트리밍으로 전환합니다.

    사용할 수 있는 하위 이벤트는 다음과 같습니다.

    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_TRIM_STARTED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_TRIM_COMPLETED`
    - `REDISMODULE_SUBEVENT_CLUSTER_SLOT_MIGRATION_TRIM_BACKGROUND`

    데이터 포인터는 다음 필드를 가진 RedisModuleClusterSlotMigrationTrimInfo 구조체로 캐스팅할 수 있습니다.

    ```
      RedisModuleSlotRangeArray *slots;  // Slot ranges
    ```

- `RedisModuleEvent_ClusterTopologyChange`

    클러스터 모드에서 클러스터의 토폴로지가 변경될 때 호출됩니다. 즉 클러스터가 처음 준비되었을 때, 슬롯 소유권이나 노드 구성원이 변경될 때(리샤딩, 노드 참여 또는 이탈), 프라이머리가 변경될 때(장애 조치 또는 레플리카 승격) 호출됩니다. 이 이벤트를 사용하면 다른 샤드로 라우팅하는 모듈(예: 슬롯 범위를 이용하는 모듈)이 폴링하거나 명시적인 명령을 요구하지 않고도 캐시해 둔 클러스터 정보를 새로 고칠 수 있습니다. 이벤트 발생은 이벤트 루프 반복당 최대 한 번으로 디바운스되므로, 많은 슬롯에 영향을 주는 한 번의 재배치는 이벤트 하나만 만듭니다.

    이 이벤트에는 의미 있는 하위 이벤트가 없습니다(항상 하위 이벤트 0으로 발생합니다).

    데이터 포인터는 RedisModuleClusterTopologyChangeInfo 구조체로 캐스팅할 수 있습니다. 이 구조체의 `change_flags` 필드는 (디바운스되었을 수 있는) 이 알림의 원인이 된 사유들의 비트마스크입니다.

    - `REDISMODULE_CLUSTER_TOPOLOGY_CHANGE_FLAG_SLOT`:
        슬롯 소유권이 변경되었습니다.
    - `REDISMODULE_CLUSTER_TOPOLOGY_CHANGE_FLAG_ROLE`:
        노드의 프라이머리/레플리카 역할이 변경되었습니다(예: 장애 조치).
    - `REDISMODULE_CLUSTER_TOPOLOGY_CHANGE_FLAG_STATE`:
        클러스터의 OK/FAIL 상태가 변경되었습니다(시작 시 클러스터가 처음 준비되는 경우도 포함합니다).
    - `REDISMODULE_CLUSTER_TOPOLOGY_CHANGE_FLAG_NODE`:
        노드가 클러스터에 참여하거나 클러스터에서 이탈했거나, 기존 노드의 주소(IP, 호스트 이름 또는 포트)가 변경되었습니다.

    둘 이상의 비트가 설정될 수 있습니다. 변경 사유 외에 새 토폴로지에 대해 필요한 다른 정보는 모듈이 클러스터 정보 API(예: `CLUSTER SLOTS`, RedisModule_GetClusterNodesList / RedisModule_GetClusterNodeInfo / RedisModule_GetClusterSize)를 통해 읽습니다.

이 함수는 모듈이 지정된 이벤트를 성공적으로 구독하면 `REDISMODULE_OK`를 반환합니다. 잘못된 컨텍스트에서 API를 호출하거나 지원되지 않는 이벤트를 지정하면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_IsSubEventSupported"></span>

### `RedisModule_IsSubEventSupported`

```
int RedisModule_IsSubEventSupported(RedisModuleEvent event, int64_t subevent);
```

**사용 가능 버전:** 6.0.9

주어진 서버 이벤트와 하위 이벤트에 대해, 하위 이벤트가 지원되지 않으면 0을, 지원되면 0이 아닌 값을 반환합니다.

<span id="section-module-configurations-api"></span>

## 모듈 구성 API

<span id="RedisModule_RegisterStringConfig"></span>

### `RedisModule_RegisterStringConfig`

```
int RedisModule_RegisterStringConfig(RedisModuleCtx *ctx,
                                     const char *name,
                                     const char *default_val,
                                     unsigned int flags,
                                     RedisModuleConfigGetStringFunc getfn,
                                     RedisModuleConfigSetStringFunc setfn,
                                     RedisModuleConfigApplyFunc applyfn,
                                     void *privdata);
```

**사용 가능 버전:** 7.0.0

Redis 사용자가 Redis 구성 파일과 `CONFIG SET`, `CONFIG GET`, `CONFIG REWRITE` 명령을 통해 다룰 수 있는 문자열 구성을 생성합니다.

실제 구성 값은 모듈이 소유하며, 값에 접근하거나 값을 조작할 수 있도록 `getfn`, `setfn` 콜백과 선택 사항인 `applyfn` 콜백을 Redis에 제공합니다. `getfn` 콜백은 모듈에서 값을 가져오고, `setfn` 콜백은 모듈 구성에 저장할 값을 제공합니다.
선택 사항인 `applyfn` 콜백은 `CONFIG SET` 명령이 `setfn` 콜백을 사용하여 하나 이상의 구성을 수정한 뒤에 호출되며, 여러 구성이 함께 변경된 뒤 구성을 원자적으로 적용하는 데 사용할 수 있습니다.
하나의 `CONFIG SET` 명령으로 `applyfn` 콜백이 있는 구성이 여러 개 설정된 경우, `applyfn` 함수와 `privdata` 포인터가 동일하면 중복이 제거되어 콜백이 한 번만 실행됩니다.
제공된 값이 유효하지 않거나 사용할 수 없으면 `setfn`과 `applyfn` 모두 오류를 반환할 수 있습니다.
또한 구성은 값의 타입을 선언하며, Redis가 이 타입의 유효성을 검사하여 모듈에 제공합니다. 구성 시스템은 다음 타입을 제공합니다.

- Redis 문자열: 바이너리 안전(binary safe) 문자열 데이터입니다.
- 열거형(Enum): 등록할 때 제공되는 유한한 개수의 문자열 토큰 중 하나입니다.
- 숫자(Numeric): 64비트 부호 있는 정수이며, 최솟값과 최댓값도 지원합니다.
- 불리언(Bool): yes 또는 no 값입니다.

`setfn` 콜백은 값이 성공적으로 적용되면 `REDISMODULE_OK`를 반환해야 합니다. 값을 적용할 수 없으면 `REDISMODULE_ERR`를 반환할 수도 있으며, 클라이언트에 제공할 `RedisModuleString` 오류 메시지를 *err 포인터에 설정할 수 있습니다.
이 `RedisModuleString`은 set 콜백에서 반환된 뒤 Redis가 해제합니다.

모든 구성은 이름, 타입, 기본값, 콜백에서 사용할 수 있는 비공개 데이터, 그리고 구성의 동작을 바꾸는 여러 플래그와 함께 등록됩니다.
이름에는 영숫자 문자나 대시만 사용할 수 있습니다. 지원되는 플래그는 다음과 같습니다.

- `REDISMODULE_CONFIG_DEFAULT`: 구성의 기본 플래그입니다. 시작 후에 수정할 수 있는 구성을 생성합니다.
- `REDISMODULE_CONFIG_IMMUTABLE`: 이 구성은 로드 시점에만 제공할 수 있습니다.
- `REDISMODULE_CONFIG_SENSITIVE`: 이 구성에 저장된 값은 모든 로깅에서 가려집니다.
- `REDISMODULE_CONFIG_HIDDEN`: 패턴 매칭을 사용하는 `CONFIG GET`에서 이름이 숨겨집니다.
- `REDISMODULE_CONFIG_PROTECTED`: 이 구성은 enable-protected-configs의 값에 따라서만 수정할 수 있습니다.
- `REDISMODULE_CONFIG_DENY_LOADING`: 이 구성은 서버가 데이터를 로드하는 동안 수정할 수 없습니다.
- `REDISMODULE_CONFIG_MEMORY`: 숫자 구성의 경우, 데이터 단위 표기를 그에 해당하는 바이트 값으로 변환합니다.
- `REDISMODULE_CONFIG_BITFLAGS`: 열거형 구성의 경우, 여러 항목을 비트 플래그로 결합할 수 있게 합니다.

기본값은 구성 파일이나 명령줄로 값이 제공되지 않은 경우 시작할 때 값을 설정하는 데 사용됩니다. 또한 구성을 다시 쓸 때(config rewrite) 비교 대상으로도 사용됩니다.

참고:

1. 문자열 구성을 설정할 때 set 콜백에 전달된 문자열은 실행 후 해제되므로 모듈이 이를 유지(retain)해야 합니다.
2. 문자열 구성을 가져올 때 문자열은 소비되지 않으며 실행 후에도 유효합니다.

구현 예:

```
RedisModuleString *strval;
int adjustable = 1;
RedisModuleString *getStringConfigCommand(const char *name, void *privdata) {
    return strval;
}

int setStringConfigCommand(const char *name, RedisModuleString *new, void *privdata, RedisModuleString **err) {
   if (adjustable) {
       RedisModule_Free(strval);
       RedisModule_RetainString(NULL, new);
       strval = new;
       return REDISMODULE_OK;
   }
   *err = RedisModule_CreateString(NULL, "Not adjustable.", 15);
   return REDISMODULE_ERR;
}
...
RedisModule_RegisterStringConfig(ctx, "string", NULL, REDISMODULE_CONFIG_DEFAULT, getStringConfigCommand, setStringConfigCommand, NULL, NULL);
```

등록에 실패하면 `REDISMODULE_ERR`가 반환되고 다음 errno 중 하나가 설정됩니다.

- EBUSY: `RedisModule_OnLoad` 밖에서 구성을 등록했습니다.
- EINVAL: 제공된 플래그가 등록에 유효하지 않거나 구성 이름에 유효하지 않은 문자가 포함되어 있습니다.
- EALREADY: 제공된 구성 이름이 이미 사용 중입니다.

<span id="RedisModule_RegisterBoolConfig"></span>

### `RedisModule_RegisterBoolConfig`

```
int RedisModule_RegisterBoolConfig(RedisModuleCtx *ctx,
                                   const char *name,
                                   int default_val,
                                   unsigned int flags,
                                   RedisModuleConfigGetBoolFunc getfn,
                                   RedisModuleConfigSetBoolFunc setfn,
                                   RedisModuleConfigApplyFunc applyfn,
                                   void *privdata);
```

**사용 가능 버전:** 7.0.0

서버 클라이언트가 `CONFIG SET`, `CONFIG GET`, `CONFIG REWRITE` 명령을 통해 다룰 수 있는 불리언 구성을 생성합니다. 구성에 대한 자세한 정보는 [`RedisModule_RegisterStringConfig`](#redismodule_registerstringconfig)를 참고하세요.

<span id="RedisModule_RegisterEnumConfig"></span>

### `RedisModule_RegisterEnumConfig`

```
int RedisModule_RegisterEnumConfig(RedisModuleCtx *ctx,
                                   const char *name,
                                   int default_val,
                                   unsigned int flags,
                                   const char **enum_values,
                                   const int *int_values,
                                   int num_enum_vals,
                                   RedisModuleConfigGetEnumFunc getfn,
                                   RedisModuleConfigSetEnumFunc setfn,
                                   RedisModuleConfigApplyFunc applyfn,
                                   void *privdata);
```

**사용 가능 버전:** 7.0.0

서버 클라이언트가 `CONFIG SET`, `CONFIG GET`, `CONFIG REWRITE` 명령을 통해 다룰 수 있는 열거형 구성을 생성합니다.
열거형 구성은 문자열 토큰과 그에 대응하는 정숫값의 집합이며, Redis 클라이언트에는 문자열 값이 노출되지만 Redis와 모듈에 전달되는 값은 정숫값입니다. 이 값들은 널로 끝나는 C 문자열의 배열인 `enum_values`와, `enum_values`에 인덱스가 대응하는 짝이 있는 열거형 값의 배열인 `int_vals`에 정의됩니다.
구현 예:
const char *enum_vals[3] = {"first", "second", "third"};
const int int_vals[3] = {0, 2, 4};
int enum_val = 0;

```
 int getEnumConfigCommand(const char *name, void *privdata) {
     return enum_val;
 }
  
 int setEnumConfigCommand(const char *name, int val, void *privdata, const char **err) {
     enum_val = val;
     return REDISMODULE_OK;
 }
 ...
 RedisModule_RegisterEnumConfig(ctx, "enum", 0, REDISMODULE_CONFIG_DEFAULT, enum_vals, int_vals, 3, getEnumConfigCommand, setEnumConfigCommand, NULL, NULL);
```

`REDISMODULE_CONFIG_BITFLAGS`를 사용하면 여러 열거형 문자열을 비트 플래그로 하나의 정수에 결합할 수 있습니다. 이 경우 선호하는 조합이 먼저 오도록 열거형을 정렬하는 것이 좋습니다.

구성에 대한 자세한 일반 정보는 [`RedisModule_RegisterStringConfig`](#redismodule_registerstringconfig)를 참고하세요.

<span id="RedisModule_RegisterNumericConfig"></span>

### `RedisModule_RegisterNumericConfig`

```
int RedisModule_RegisterNumericConfig(RedisModuleCtx *ctx,
                                      const char *name,
                                      long long default_val,
                                      unsigned int flags,
                                      long long min,
                                      long long max,
                                      RedisModuleConfigGetNumericFunc getfn,
                                      RedisModuleConfigSetNumericFunc setfn,
                                      RedisModuleConfigApplyFunc applyfn,
                                      void *privdata);
```

**사용 가능 버전:** 7.0.0

서버 클라이언트가 `CONFIG SET`, `CONFIG GET`, `CONFIG REWRITE` 명령을 통해 다룰 수 있는 정수 구성을 생성합니다. 구성에 대한 자세한 정보는 [`RedisModule_RegisterStringConfig`](#redismodule_registerstringconfig)를 참고하세요.

<span id="RedisModule_LoadDefaultConfigs"></span>

### `RedisModule_LoadDefaultConfigs`

```
int RedisModule_LoadDefaultConfigs(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 8.0.0

모듈이 등록한 매개변수의 모든 기본 구성을 적용합니다.
[`RedisModule_LoadConfigs`](#redismodule_loadconfigs)가 실제 값을 적용하기 전에 모듈이 구성 값을 변경하려는 경우에만 이 함수를 호출하세요.
그렇지 않으면 [`RedisModule_LoadConfigs`](#redismodule_loadconfigs)를 호출하는 것으로 충분하며, 필요한 경우 이 함수가 이미 기본값을 설정합니다.
이를 통해 기본값과 사용자가 제공한 값을 구분하고, 기본값 설정과 사용자 값 설정 사이에 다른 변경 사항을 적용할 수 있습니다.
다음과 같이 호출하면 `REDISMODULE_ERR`를 반환합니다.

1. `RedisModule_OnLoad` 밖에서 호출한 경우
2. 두 번 이상 호출한 경우
3. [`RedisModule_LoadConfigs`](#redismodule_loadconfigs) 호출 이후에 호출한 경우

<span id="RedisModule_LoadConfigs"></span>

### `RedisModule_LoadConfigs`

```
int RedisModule_LoadConfigs(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 7.0.0

모듈 로드 시 대기 중인 모든 구성을 적용합니다. `RedisModule_OnLoad` 안에서 모듈의 모든 구성을 등록한 뒤에 호출해야 합니다.
`RedisModule_OnLoad` 밖에서 호출하면 `REDISMODULE_ERR`를 반환합니다.
구성이 `MODULE LOADEX`로 제공되거나 시작 인수로 제공되는 경우 이 API를 호출해야 합니다.

<span id="section-rdb-load-save-api"></span>

## RDB 로드/저장 API

<span id="RedisModule_RdbStreamCreateFromFile"></span>

### `RedisModule_RdbStreamCreateFromFile`

```
RedisModuleRdbStream *RedisModule_RdbStreamCreateFromFile(const char *filename);
```

**사용 가능 버전:** 7.2.0

RDB를 파일에 저장하거나 파일에서 로드하기 위한 스트림 객체를 생성합니다.

이 함수는 호출자가 소유하는 `RedisModuleRdbStream`에 대한 포인터를 반환합니다. 객체를 해제하려면 [`RedisModule_RdbStreamFree()`](#redismodule_rdbstreamfree)를 호출해야 합니다.

<span id="RedisModule_RdbStreamFree"></span>

### `RedisModule_RdbStreamFree`

```
void RedisModule_RdbStreamFree(RedisModuleRdbStream *stream);
```

**사용 가능 버전:** 7.2.0

RDB 스트림 객체를 해제합니다.

<span id="RedisModule_RdbLoad"></span>

### `RedisModule_RdbLoad`

```
int RedisModule_RdbLoad(RedisModuleCtx *ctx,
                        RedisModuleRdbStream *stream,
                        int flags);
```

**사용 가능 버전:** 7.2.0

`stream`에서 RDB 파일을 로드합니다. 먼저 데이터 세트를 비운 다음 RDB 파일을 로드합니다.

`flags`는 0이어야 합니다. 이 매개변수는 나중에 사용하기 위한 것입니다.

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno가 그에 맞게 설정됩니다.

예:

```
RedisModuleRdbStream *s = RedisModule_RdbStreamCreateFromFile("exp.rdb");
RedisModule_RdbLoad(ctx, s, 0);
RedisModule_RdbStreamFree(s);
```

<span id="RedisModule_RdbSave"></span>

### `RedisModule_RdbSave`

```
int RedisModule_RdbSave(RedisModuleCtx *ctx,
                        RedisModuleRdbStream *stream,
                        int flags);
```

**사용 가능 버전:** 7.2.0

데이터 세트를 RDB 스트림에 저장합니다.

`flags`는 0이어야 합니다. 이 매개변수는 나중에 사용하기 위한 것입니다.

성공하면 `REDISMODULE_OK`를 반환하고, 그렇지 않으면 `REDISMODULE_ERR`를 반환하며 errno가 그에 맞게 설정됩니다.

예:

```
RedisModuleRdbStream *s = RedisModule_RdbStreamCreateFromFile("exp.rdb");
RedisModule_RdbSave(ctx, s, 0);
RedisModule_RdbStreamFree(s);
```

<span id="RedisModule_GetInternalSecret"></span>

### `RedisModule_GetInternalSecret`

```
const char* RedisModule_GetInternalSecret(RedisModuleCtx *ctx, size_t *len);
```

**사용 가능 버전:** 8.0.0

클러스터의 내부 시크릿을 반환합니다.
클러스터의 노드에 내부 연결로 인증하여 내부 명령을 실행할 권한을 얻는 데 사용해야 합니다.

<span id="section-config-access-api"></span>

## 구성 접근 API

<span id="RedisModule_ConfigIteratorCreate"></span>

### `RedisModule_ConfigIteratorCreate`

```
RedisModuleConfigIterator *RedisModule_ConfigIteratorCreate(RedisModuleCtx *ctx,
                                                            const char *pattern);
```

**사용 가능 버전:** 8.2.0

모든 구성에 대한 이터레이터를 가져옵니다.
자동 메모리를 사용하려면 선택적으로 `ctx`를 제공할 수 있습니다.
구성을 이름으로 필터링하려면 선택적으로 `pattern`을 제공할 수 있습니다. `pattern`이 NULL이면 모든 구성이 반환됩니다.

반환된 이터레이터는 [`RedisModule_ConfigIteratorNext()`](#redismodule_configiteratornext)를 사용하여 모든 구성을 순회하는 데 사용할 수 있습니다.

사용 예:

```
// Below is same as [`RedisModule_ConfigIteratorCreate`](#RedisModule_ConfigIteratorCreate)(ctx, NULL)
`RedisModuleConfigIterator` *iter = [`RedisModule_ConfigIteratorCreate`](#RedisModule_ConfigIteratorCreate)(ctx, "*");
const char *config_name = NULL;
while ((`config_name` = [`RedisModule_ConfigIteratorNext`](#RedisModule_ConfigIteratorNext)(iter)) != NULL) {
    RedisModuleString *value = NULL;
    if (RedisModule_ConfigGet(ctx, config_name, &value) == REDISMODULE_OK) {
        // Do something with `value`...
        RedisModule_FreeString(ctx, value);
    }
}
[`RedisModule_ConfigIteratorRelease`](#RedisModule_ConfigIteratorRelease)(ctx, iter);

// Or optionally one can check the type to get the config value directly
// via the appropriate API in case performance is of consideration
iter = [`RedisModule_ConfigIteratorCreate`](#RedisModule_ConfigIteratorCreate)(ctx, "*");
while ((`config_name` = [`RedisModule_ConfigIteratorNext`](#RedisModule_ConfigIteratorNext)(iter)) != NULL) {
    RedisModuleConfigType type = RedisModule_ConfigGetType(config_name);
    if (type == REDISMODULE_CONFIG_TYPE_STRING) {
        RedisModuleString *value;
        RedisModule_ConfigGet(ctx, config_name, &value);
        // Do something with `value`...
        RedisModule_FreeString(ctx, value);
    } if (type == REDISMODULE_CONFIG_TYPE_NUMERIC) {
        long long value;
        RedisModule_ConfigGetNumeric(ctx, config_name, &value);
        // Do something with `value`...
    } else if (type == REDISMODULE_CONFIG_TYPE_BOOL) {
        int value;
        RedisModule_ConfigGetBool(ctx, config_name, &value);
        // Do something with `value`...
    } else if (type == REDISMODULE_CONFIG_TYPE_ENUM) {
        RedisModuleString *value;
        RedisModule_ConfigGetEnum(ctx, config_name, &value);
        // Do something with `value`...
        RedisModule_Free(value);
    }
}
[`RedisModule_ConfigIteratorRelease`](#RedisModule_ConfigIteratorRelease)(ctx, iter);
```

`RedisModuleConfigIterator`에 대한 포인터를 반환합니다. 자동 메모리가 활성화되어 있지 않으면 호출자가 [`RedisModule_ConfigIteratorRelease()`](#redismodule_configiteratorrelease)를 사용하여 이터레이터를 해제해야 합니다.

<span id="RedisModule_ConfigIteratorRelease"></span>

### `RedisModule_ConfigIteratorRelease`

```
void RedisModule_ConfigIteratorRelease(RedisModuleCtx *ctx,
                                       RedisModuleConfigIterator *iter);
```

**사용 가능 버전:** 8.2.0

[`RedisModule_ConfigIteratorCreate()`](#redismodule_configiteratorcreate)가 반환한 이터레이터를 해제합니다. 자동 메모리가 활성화되어 있고 수동 해제가 필요하면, 이터레이터를 생성할 때 사용한 것과 같은 `RedisModuleCtx`를 전달해야 합니다.

<span id="RedisModule_ConfigGetType"></span>

### `RedisModule_ConfigGetType`

```
int RedisModule_ConfigGetType(const char *name, RedisModuleConfigType *res);
```

**사용 가능 버전:** 8.2.0

구성의 타입을 `RedisModuleConfigType`으로 가져옵니다. 범용 [`RedisModule_ConfigGet`](#redismodule_configget) 및 [`RedisModule_ConfigSet`](#redismodule_configset) API의 성능이 좋지 않은 경우, 적절한 함수로 구성 값을 가져오거나 설정하기 위해 이 함수를 사용할 수 있습니다.

이 함수는 구성을 순회할 때 사용하도록 만들어졌습니다. 사용 예는 [`RedisModule_ConfigIteratorNext()`](#redismodule_configiteratornext)를 참고하세요. 개별 구성을 설정하거나 가져오는 경우에는 redis.conf에서(또는 모듈이 추가한 구성이라면 다른 출처를 통해) 구성 타입을 직접 확인하고, 이 함수를 호출할 필요 없이 적절한 함수를 사용할 수 있습니다.

구성 타입 설명:

- `REDISMODULE_CONFIG_TYPE_BOOL`: 구성이 불리언입니다. `RedisModule_Config`(Get/Set)Bool을 사용할 수 있습니다.
- `REDISMODULE_CONFIG_TYPE_NUMERIC`: 구성이 숫자 값입니다. `RedisModule_Config`(Get/Set)Numeric을 사용할 수 있습니다.
- `REDISMODULE_CONFIG_TYPE_STRING`: 구성이 문자열입니다. 범용 `RedisModule_Config`(Get/Set)를 사용할 수 있습니다.
- `REDISMODULE_CONFIG_TYPE_ENUM`: 구성이 열거형입니다. `RedisModule_Config`(Get/Set)Enum을 사용할 수 있습니다.

주어진 이름의 구성이 존재하면 `res`에 해당 타입이 채워지고, 그렇지 않으면 `REDISMODULE_ERR`가 반환됩니다.

<span id="RedisModule_ConfigIteratorNext"></span>

### `RedisModule_ConfigIteratorNext`

```
const char *RedisModule_ConfigIteratorNext(RedisModuleConfigIterator *iter);
```

**사용 가능 버전:** 8.2.0

구성 이터레이터의 다음 요소로 이동합니다.

다음 구성의 이름을 반환하며, 구성이 더 없으면 NULL을 반환합니다.
반환된 문자열은 소유권이 없으므로 해제해서는 안 됩니다.
이터레이터를 생성할 때 패턴을 제공했다면 패턴과 일치하는 구성만 반환됩니다.

사용 예는 [`RedisModule_ConfigIteratorCreate()`](#redismodule_configiteratorcreate)를 참고하세요.

<span id="RedisModule_ConfigGet"></span>

### `RedisModule_ConfigGet`

```
int RedisModule_ConfigGet(RedisModuleCtx *ctx,
                          const char *name,
                          RedisModuleString **res);
```

**사용 가능 버전:** 8.2.0

구성 값을 문자열로 가져옵니다. 이 함수는 타입에 관계없이 모든 구성의 값을 가져오는 데 사용할 수 있습니다.

문자열은 모듈이 할당하며, 자동 메모리가 활성화되어 있지 않으면 호출자가 해제해야 합니다.

구성이 존재하지 않으면 `REDISMODULE_ERR`가 반환되고, 그렇지 않으면 `REDISMODULE_OK`가 반환되며 `res`에 값이 채워집니다.

<span id="RedisModule_ConfigGetBool"></span>

### `RedisModule_ConfigGetBool`

```
int RedisModule_ConfigGetBool(RedisModuleCtx *ctx, const char *name, int *res);
```

**사용 가능 버전:** 8.2.0

불리언 구성의 값을 가져옵니다.

구성이 존재하지 않거나 불리언 구성이 아니면 `REDISMODULE_ERR`가 반환되고, 그렇지 않으면 `REDISMODULE_OK`가 반환되며 `res`에 값이 채워집니다.

<span id="RedisModule_ConfigGetEnum"></span>

### `RedisModule_ConfigGetEnum`

```
int RedisModule_ConfigGetEnum(RedisModuleCtx *ctx,
                              const char *name,
                              RedisModuleString **res);
```

**사용 가능 버전:** 8.2.0

열거형 구성의 값을 가져옵니다.

구성이 존재하지 않거나 열거형 구성이 아니면 `REDISMODULE_ERR`가 반환되고, 그렇지 않으면 `REDISMODULE_OK`가 반환되며 `res`에 값이 채워집니다.
구성에 인수가 여러 개 있으면 공백으로 구분된 문자열로 반환됩니다.

<span id="RedisModule_ConfigGetNumeric"></span>

### `RedisModule_ConfigGetNumeric`

```
int RedisModule_ConfigGetNumeric(RedisModuleCtx *ctx,
                                 const char *name,
                                 long long *res);
```

**사용 가능 버전:** 8.2.0

숫자 구성의 값을 가져옵니다.

구성이 존재하지 않거나 숫자 구성이 아니면 `REDISMODULE_ERR`가 반환되고, 그렇지 않으면 `REDISMODULE_OK`가 반환되며 `res`에 값이 채워집니다.

<span id="RedisModule_ConfigSet"></span>

### `RedisModule_ConfigSet`

```
int RedisModule_ConfigSet(RedisModuleCtx *ctx,
                          const char *name,
                          RedisModuleString *value,
                          RedisModuleString **err);
```

**사용 가능 버전:** 8.2.0

구성의 값을 설정합니다.

이 함수는 타입에 관계없이 모든 구성의 값을 설정하는 데 사용할 수 있습니다. 구성이 여러 인수를 받는 경우 값은 공백으로 구분된 문자열이어야 합니다.

값 설정에 실패하면 `REDISMODULE_ERR`가 반환되고, `err`가 NULL이 아니면 오류 메시지가 채워집니다.

<span id="RedisModule_ConfigSetBool"></span>

### `RedisModule_ConfigSetBool`

```
int RedisModule_ConfigSetBool(RedisModuleCtx *ctx,
                              const char *name,
                              int value,
                              RedisModuleString **err);
```

**사용 가능 버전:** 8.2.0

불리언 구성의 값을 설정합니다.

반환 값은 [`RedisModule_ConfigSet`](#redismodule_configset)을 참고하세요.

<span id="RedisModule_ConfigSetEnum"></span>

### `RedisModule_ConfigSetEnum`

```
int RedisModule_ConfigSetEnum(RedisModuleCtx *ctx,
                              const char *name,
                              RedisModuleString *value,
                              RedisModuleString **err);
```

**사용 가능 버전:** 8.2.0

열거형 구성의 값을 설정합니다.

구성이 여러 인수를 받는 경우 value 매개변수는 공백으로 구분된 문자열이어야 합니다.

반환 값은 [`RedisModule_ConfigSet`](#redismodule_configset)을 참고하세요.

<span id="RedisModule_ConfigSetNumeric"></span>

### `RedisModule_ConfigSetNumeric`

```
int RedisModule_ConfigSetNumeric(RedisModuleCtx *ctx,
                                 const char *name,
                                 long long value,
                                 RedisModuleString **err);
```

**사용 가능 버전:** 8.2.0

숫자 구성의 값을 설정합니다.
전달하는 값이 백분율을 뜻하는 경우 음수 값으로 전달해야 합니다.
부호 없는 구성의 경우 값을 (long long)으로 캐스팅하여 전달하세요. 내부 타입 검사가 이를 처리합니다.

반환 값은 [`RedisModule_ConfigSet`](#redismodule_configset)을 참고하세요.

<span id="section-key-eviction-api"></span>

## 키 제거(eviction) API

<span id="RedisModule_SetLRU"></span>

### `RedisModule_SetLRU`

```
int RedisModule_SetLRU(RedisModuleKey *key, mstime_t lru_idle);
```

**사용 가능 버전:** 6.0.0

LRU 기반 제거를 위한 키의 마지막 접근 시간을 설정합니다. 서버의 maxmemory 정책이 LFU 기반이면 관련이 없습니다. 값은 밀리초 단위의 유휴 시간입니다.
LRU가 업데이트되었으면 `REDISMODULE_OK`를, 그렇지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetLRU"></span>

### `RedisModule_GetLRU`

```
int RedisModule_GetLRU(RedisModuleKey *key, mstime_t *lru_idle);
```

**사용 가능 버전:** 6.0.0

키의 마지막 접근 시간을 가져옵니다.
값은 밀리초 단위의 유휴 시간이며, 서버의 제거 정책이 LFU 기반이면 -1입니다.
키가 유효하면 `REDISMODULE_OK`를 반환합니다.

<span id="RedisModule_SetLFU"></span>

### `RedisModule_SetLFU`

```
int RedisModule_SetLFU(RedisModuleKey *key, long long lfu_freq);
```

**사용 가능 버전:** 6.0.0

키의 접근 빈도를 설정합니다. 서버의 maxmemory 정책이 LFU 기반인 경우에만 관련이 있습니다.
빈도는 접근 빈도를 나타내기만 하는 로그 카운터입니다(255 이하여야 합니다).
LFU가 업데이트되었으면 `REDISMODULE_OK`를, 그렇지 않으면 `REDISMODULE_ERR`를 반환합니다.

<span id="RedisModule_GetLFU"></span>

### `RedisModule_GetLFU`

```
int RedisModule_GetLFU(RedisModuleKey *key, long long *lfu_freq);
```

**사용 가능 버전:** 6.0.0

키의 접근 빈도를 가져오며, 서버의 제거 정책이 LFU 기반이 아니면 -1을 가져옵니다.
키가 유효하면 `REDISMODULE_OK`를 반환합니다.

<span id="section-miscellaneous-apis"></span>

## 기타 API

<span id="RedisModule_GetModuleOptionsAll"></span>

### `RedisModule_GetModuleOptionsAll`

```
int RedisModule_GetModuleOptionsAll(void);
```

**사용 가능 버전:** 7.2.0

전체 모듈 옵션 플래그 마스크를 반환합니다. 모듈은 이 반환 값을 사용하여 사용 중인 Redis 서버 버전이 특정 모듈 옵션 집합을 지원하는지 확인할 수 있습니다.
예:

```
   int supportedFlags = RedisModule_GetModuleOptionsAll();
   if (supportedFlags & REDISMODULE_OPTIONS_ALLOW_NESTED_KEYSPACE_NOTIFICATIONS) {
         // REDISMODULE_OPTIONS_ALLOW_NESTED_KEYSPACE_NOTIFICATIONS is supported
   } else{
         // REDISMODULE_OPTIONS_ALLOW_NESTED_KEYSPACE_NOTIFICATIONS is not supported
   }
```

<span id="RedisModule_GetContextFlagsAll"></span>

### `RedisModule_GetContextFlagsAll`

```
int RedisModule_GetContextFlagsAll(void);
```

**사용 가능 버전:** 6.0.9

전체 ContextFlags 마스크를 반환합니다. 모듈은 이 반환 값을 사용하여 사용 중인 Redis 서버 버전이 특정 플래그 집합을 지원하는지 확인할 수 있습니다.
예:

```
   int supportedFlags = RedisModule_GetContextFlagsAll();
   if (supportedFlags & REDISMODULE_CTX_FLAGS_MULTI) {
         // REDISMODULE_CTX_FLAGS_MULTI is supported
   } else{
         // REDISMODULE_CTX_FLAGS_MULTI is not supported
   }
```

<span id="RedisModule_GetKeyspaceNotificationFlagsAll"></span>

### `RedisModule_GetKeyspaceNotificationFlagsAll`

```
int RedisModule_GetKeyspaceNotificationFlagsAll(void);
```

**사용 가능 버전:** 6.0.9

전체 KeyspaceNotification 마스크를 반환합니다. 모듈은 이 반환 값을 사용하여 사용 중인 Redis 서버 버전이 특정 플래그 집합을 지원하는지 확인할 수 있습니다.
예:

```
   int supportedFlags = RedisModule_GetKeyspaceNotificationFlagsAll();
   if (supportedFlags & REDISMODULE_NOTIFY_LOADED) {
         // REDISMODULE_NOTIFY_LOADED is supported
   } else{
         // REDISMODULE_NOTIFY_LOADED is not supported
   }
```

<span id="RedisModule_GetServerVersion"></span>

### `RedisModule_GetServerVersion`

```
int RedisModule_GetServerVersion(void);
```

**사용 가능 버전:** 6.0.9

Redis 버전을 0x00MMmmpp 형식으로 반환합니다.
예를 들어 6.0.7의 경우 반환 값은 0x00060007입니다.

<span id="RedisModule_GetTypeMethodVersion"></span>

### `RedisModule_GetTypeMethodVersion`

```
int RedisModule_GetTypeMethodVersion(void);
```

**사용 가능 버전:** 6.2.0

현재 redis-server 런타임의 `REDISMODULE_TYPE_METHOD_VERSION` 값을 반환합니다.
[`RedisModule_CreateDataType`](#redismodule_createdatatype)을 호출할 때 이 값을 사용하면 `RedisModuleTypeMethods`의 어떤 필드가 지원되고 어떤 필드가 무시되는지 알 수 있습니다.

<span id="RedisModule_ModuleTypeReplaceValue"></span>

### `RedisModule_ModuleTypeReplaceValue`

```
int RedisModule_ModuleTypeReplaceValue(RedisModuleKey *key,
                                       moduleType *mt,
                                       void *new_value,
                                       void **old_value);
```

**사용 가능 버전:** 6.0.0

모듈 타입에 할당된 값을 교체합니다.

키는 쓰기용으로 열려 있어야 하고, 기존 값이 있어야 하며, 호출자가 지정한 것과 일치하는 moduleType을 가져야 합니다.

기존 값을 해제하는 [`RedisModule_ModuleTypeSetValue()`](#redismodule_moduletypesetvalue)와 달리, 이 함수는 단순히 기존 값을 새 값과 맞바꿉니다.

이 함수는 성공하면 `REDISMODULE_OK`를 반환하고, 다음과 같은 오류가 있으면 `REDISMODULE_ERR`를 반환합니다.

1. 키가 쓰기용으로 열려 있지 않습니다.
2. 키가 모듈 데이터 타입 키가 아닙니다.
3. 키가 'mt'가 아닌 다른 모듈 데이터 타입입니다.

`old_value`가 NULL이 아니면 기존 값이 참조로 반환됩니다.

<span id="RedisModule_GetCommandKeysWithFlags"></span>

### `RedisModule_GetCommandKeysWithFlags`

```
int *RedisModule_GetCommandKeysWithFlags(RedisModuleCtx *ctx,
                                         RedisModuleString **argv,
                                         int argc,
                                         int *num_keys,
                                         int **out_flags);
```

**사용 가능 버전:** 7.0.0

지정된 명령의 인수를 파싱하여 모든 키 이름 인수의 인덱스가 담긴 배열을 반환합니다. 이 함수는 본질적으로 `COMMAND GETKEYS`를 더 효율적으로 수행하는 방법입니다.

`out_flags` 인수는 선택 사항이며 NULL로 설정할 수 있습니다.
제공하면 반환된 배열의 키 인덱스와 대응하는 인덱스에 `REDISMODULE_CMD_KEY_` 플래그가 채워집니다.

반환 값이 NULL이면 지정된 명령에 키가 없거나 오류가 발생했음을 나타냅니다. 오류 상황은 다음과 같이 errno를 설정하여 나타냅니다.

- ENOENT: 지정된 명령이 존재하지 않습니다.
- EINVAL: 지정된 명령의 인수 개수(arity)가 유효하지 않습니다.

참고: 반환된 배열은 Redis 모듈 객체가 아니므로 자동 메모리를 사용하더라도 자동으로 해제되지 않습니다. 호출자가 [`RedisModule_Free()`](#redismodule_free)를 명시적으로 호출하여 해제해야 하며, `out_flags` 포인터를 사용한 경우 이 포인터도 마찬가지입니다.

<span id="RedisModule_GetCommandKeys"></span>

### `RedisModule_GetCommandKeys`

```
int *RedisModule_GetCommandKeys(RedisModuleCtx *ctx,
                                RedisModuleString **argv,
                                int argc,
                                int *num_keys);
```

**사용 가능 버전:** 6.0.9

플래그가 필요하지 않을 때 사용하며, [`RedisModule_GetCommandKeysWithFlags`](#redismodule_getcommandkeyswithflags)와 동일합니다.

<span id="RedisModule_GetCurrentCommandName"></span>

### `RedisModule_GetCurrentCommandName`

```
const char *RedisModule_GetCurrentCommandName(RedisModuleCtx *ctx);
```

**사용 가능 버전:** 6.2.5

현재 실행 중인 명령의 이름을 반환합니다.

<span id="section-defrag-api"></span>

## 조각 모음 API

<span id="RedisModule_RegisterDefragFunc"></span>

### `RedisModule_RegisterDefragFunc`

```
int RedisModule_RegisterDefragFunc(RedisModuleCtx *ctx,
                                   RedisModuleDefragFunc cb);
```

**사용 가능 버전:** 6.2.0

전역 데이터, 즉 모듈이 할당할 수 있는 것 중 특정 데이터 타입에 묶이지 않은 모든 것에 대한 조각 모음(defrag) 콜백을 등록합니다.

<span id="RedisModule_RegisterDefragFunc2"></span>

### `RedisModule_RegisterDefragFunc2`

```
int RedisModule_RegisterDefragFunc2(RedisModuleCtx *ctx,
                                    RedisModuleDefragFunc2 cb);
```

**사용 가능 버전:** 8.0.0

전역 데이터, 즉 모듈이 할당할 수 있는 것 중 특정 데이터 타입에 묶이지 않은 모든 것에 대한 조각 모음 콜백을 등록합니다.
이 함수는 [`RedisModule_RegisterDefragFunc`](#redismodule_registerdefragfunc)의 고급 버전입니다. 반환 값이 있는 콜백을 받으며, 콜백 안에서 [`RedisModule_DefragShouldStop`](#redismodule_defragshouldstop)을 사용하여 나중에 다시 호출되어야 하는지, 아니면 완료되었는지(0 반환)를 나타낼 수 있습니다.

<span id="RedisModule_RegisterDefragCallbacks"></span>

### `RedisModule_RegisterDefragCallbacks`

```
int RedisModule_RegisterDefragCallbacks(RedisModuleCtx *ctx,
                                        RedisModuleDefragFunc start,
                                        RedisModuleDefragFunc end);
```

**사용 가능 버전:** 8.0.0

조각 모음 작업이 시작되고 끝날 때 호출될 조각 모음 콜백을 등록합니다.

이 콜백은 [`RedisModule_RegisterDefragFunc`](#redismodule_registerdefragfunc)와 같지만, 조각 모음 작업이 시작되고 끝날 때 콜백이 호출된다고 가정할 수도 있습니다.

<span id="RedisModule_DefragShouldStop"></span>

### `RedisModule_DefragShouldStop`

```
int RedisModule_DefragShouldStop(RedisModuleDefragCtx *ctx);
```

**사용 가능 버전:** 6.2.0

데이터 타입 조각 모음 콜백이 복잡한 구조를 순회할 때는 이 함수를 주기적으로 호출해야 합니다. 0(거짓)이 반환되면 콜백이 작업을 계속해도 된다는 뜻입니다. 0이 아닌 값(참)이 반환되면 중지해야 한다는 뜻입니다.

중지할 때 콜백은 [`RedisModule_DefragCursorSet()`](#redismodule_defragcursorset)을 사용하여 위치를 저장해 두고, 나중에 [`RedisModule_DefragCursorGet()`](#redismodule_defragcursorget)을 사용하여 조각 모음을 재개할 수 있습니다.

중지할 때 해야 할 작업이 더 남아 있으면 콜백은 1을 반환해야 합니다. 그렇지 않으면 0을 반환해야 합니다.

<span id="RedisModule_DefragCursorSet"></span>

### `RedisModule_DefragCursorSet`

```
int RedisModule_DefragCursorSet(RedisModuleDefragCtx *ctx,
                                unsigned long cursor);
```

**사용 가능 버전:** 6.2.0

나중에 다시 사용할 수 있도록 임의의 커서 값을 저장합니다.

이 함수는 [`RedisModule_DefragShouldStop()`](#redismodule_defragshouldstop)이 0이 아닌 값을 반환했고, 조각 모음 콜백이 데이터 타입을 끝까지 순회하지 못한 채 종료하려는 경우에만 호출해야 합니다.

이 동작은 지연 조각 모음(late defrag)이 수행되는 경우로 한정됩니다. 지연 조각 모음은 `free_effort` 콜백을 구현하고, 조각 모음 'active-defrag-max-scan-fields' 구성 지시문보다 큰 `free_effort` 값을 반환하는 키에 대해 선택됩니다.

더 작은 키, `free_effort`를 구현하지 않은 키, 전역 조각 모음 콜백은 지연 조각 모음 모드로 호출되지 않습니다. 이러한 경우 이 함수를 호출하면 `REDISMODULE_ERR`를 반환합니다.

모듈은 커서를 사용하여 모듈 데이터 타입 안에서의 진행 상황을 나타낼 수 있습니다. 또한 커서와 관련된 추가 정보를 로컬에 저장하고, 새 키의 순회가 시작되는 시점을 나타내는 플래그로 커서를 사용할 수도 있습니다. 이는 여러 키의 조각 모음이 동시에 수행되지 않음을 API가 보장하기 때문에 가능합니다.

<span id="RedisModule_DefragCursorGet"></span>

### `RedisModule_DefragCursorGet`

```
int RedisModule_DefragCursorGet(RedisModuleDefragCtx *ctx,
                                unsigned long *cursor);
```

**사용 가능 버전:** 6.2.0

이전에 [`RedisModule_DefragCursorSet()`](#redismodule_defragcursorset)을 사용하여 저장한 커서 값을 가져옵니다.

지연 조각 모음 작업에서 호출한 것이 아니면 `REDISMODULE_ERR`가 반환되며 커서는 무시해야 합니다. 조각 모음 커서에 대한 자세한 내용은 [`RedisModule_DefragCursorSet()`](#redismodule_defragcursorset)을 참고하세요.

<span id="RedisModule_DefragAlloc"></span>

### `RedisModule_DefragAlloc`

```
void *RedisModule_DefragAlloc(RedisModuleDefragCtx *ctx, void *ptr);
```

**사용 가능 버전:** 6.2.0

이전에 [`RedisModule_Alloc`](#redismodule_alloc), [`RedisModule_Calloc`](#redismodule_calloc) 등으로 할당한 메모리의 조각 모음을 수행합니다.
조각 모음 과정에서는 `realloc()`처럼 새 메모리 블록을 할당하고 내용을 그곳으로 복사합니다.

조각 모음이 필요하지 않았으면 NULL이 반환되며 이 작업은 다른 영향을 주지 않습니다.

NULL이 아닌 값이 반환되면 호출자는 기존 포인터 대신 새 포인터를 사용하고 기존 포인터에 대한 모든 참조를 업데이트해야 합니다. 기존 포인터는 다시 사용해서는 안 됩니다.

<span id="RedisModule_DefragAllocRaw"></span>

### `RedisModule_DefragAllocRaw`

```
void *RedisModule_DefragAllocRaw(RedisModuleDefragCtx *ctx, size_t size);
```

**사용 가능 버전:** 8.0.0

조각 모음용 메모리를 할당합니다.

일반적인 경우 사용자는 소유자가 하나인 포인터를 재할당하기만 하면 됩니다. 이러한 사용 사례에는 [`RedisModule_DefragAlloc`](#redismodule_defragalloc)으로 충분합니다. 하지만 어떤 사용 사례에서는 서로 다른 키에 여러 소유자가 있는 포인터를 교체하고 싶을 수 있습니다.
이러한 경우 다른 키가 여전히 기존 값에 대한 포인터를 유지하고 있으므로 제자리 교체는 동작하지 않습니다.

[`RedisModule_DefragAllocRaw`](#redismodule_defragallocraw)와 [`RedisModule_DefragFreeRaw`](#redismodule_defragfreeraw)를 사용하면 조각 모음용 메모리를 언제 할당하고 언제 해제할지 제어할 수 있어 더 복잡한 조각 모음 사용 사례를 지원할 수 있습니다.

<span id="RedisModule_DefragFreeRaw"></span>

### `RedisModule_DefragFreeRaw`

```
void RedisModule_DefragFreeRaw(RedisModuleDefragCtx *ctx, void *ptr);
```

**사용 가능 버전:** 8.0.0

조각 모음용 메모리를 해제합니다.

자세한 정보는 [`RedisModule_DefragAllocRaw`](#redismodule_defragallocraw)를 참고하세요.

<span id="RedisModule_DefragRedisModuleString"></span>

### `RedisModule_DefragRedisModuleString`

```
RedisModuleString *RedisModule_DefragRedisModuleString(RedisModuleDefragCtx *ctx,
                                                       RedisModuleString *str);
```

**사용 가능 버전:** 6.2.0

이전에 [`RedisModule_Alloc`](#redismodule_alloc), [`RedisModule_Calloc`](#redismodule_calloc) 등으로 할당한 `RedisModuleString`의 조각 모음을 수행합니다.
조각 모음 과정의 동작 방식에 대한 자세한 정보는 [`RedisModule_DefragAlloc()`](#redismodule_defragalloc)을 참고하세요.

참고: 참조가 하나뿐인 문자열만 조각 모음을 할 수 있습니다.
일반적으로 이는 [`RedisModule_RetainString`](#redismodule_retainstring)이나 [`RedisModule_HoldString`](#redismodule_holdstring)으로 유지한 문자열은 조각 모음을 할 수 없을 수도 있다는 뜻입니다. 한 가지 예외는 명령의 argv입니다. 모듈이 이를 유지하면 결국 참조가 하나만 남습니다(명령 콜백이 반환되는 즉시 Redis 측의 참조가 해제되기 때문입니다).

<span id="RedisModule_DefragRedisModuleDict"></span>

### `RedisModule_DefragRedisModuleDict`

```
RedisModuleDict *RedisModule_DefragRedisModuleDict(RedisModuleDefragCtx *ctx,
                                                   RedisModuleDict *dict,
                                                   RedisModuleDefragDictValueCallback valueCB,
                                                   RedisModuleString **seekTo);
```

**사용 가능 버전:** 8.0.0

Redis 모듈 딕셔너리의 내용을 스캔하고 각 값에 대해 값 콜백을 호출하여 딕셔너리의 조각 모음을 수행합니다.

콜백은 딕셔너리의 현재 값을 받으며, 값이 다른 주소로 재할당된 경우 newptr을 새 포인터로 업데이트해야 합니다. 콜백은 키 이름도 받지만 이는 참고용일 뿐입니다.
콜백은 이 노드의 조각 모음이 완료되면 0을, 노드에 작업이 더 필요하면 1을 반환합니다.

이 API는 이어서 진행할 탐색 위치를 받고 다음 호출에서 탐색할 다음 위치를 반환하는 방식으로(순회가 완료되면 NULL을 반환) 점진적으로 동작할 수 있습니다.

이 API는 딕셔너리가 새 주소로 재할당된 경우 새 딕셔너리를 반환합니다(진입 시 *seekTo가 NULL인 경우에만 시도합니다).

<span id="RedisModule_GetKeyNameFromDefragCtx"></span>

### `RedisModule_GetKeyNameFromDefragCtx`

```
const RedisModuleString *RedisModule_GetKeyNameFromDefragCtx(RedisModuleDefragCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 이름을 반환합니다.
키 이름을 항상 사용할 수 있다는 보장은 없으므로 NULL을 반환할 수 있습니다.

<span id="RedisModule_GetDbIdFromDefragCtx"></span>

### `RedisModule_GetDbIdFromDefragCtx`

```
int RedisModule_GetDbIdFromDefragCtx(RedisModuleDefragCtx *ctx);
```

**사용 가능 버전:** 7.0.0

현재 처리 중인 키의 데이터베이스 ID를 반환합니다.
이 정보를 항상 사용할 수 있다는 보장은 없으므로 -1을 반환할 수 있습니다.

<span id="section-function-index"></span>

## 함수 색인

- [`RedisModule_ACLAddLogEntry`](#redismodule_acladdlogentry)
- [`RedisModule_ACLAddLogEntryByUserName`](#redismodule_acladdlogentrybyusername)
- [`RedisModule_ACLCheckChannelPermissions`](#redismodule_aclcheckchannelpermissions)
- [`RedisModule_ACLCheckCommandPermissions`](#redismodule_aclcheckcommandpermissions)
- [`RedisModule_ACLCheckKeyPermissions`](#redismodule_aclcheckkeypermissions)
- [`RedisModule_ACLCheckKeyPrefixPermissions`](#redismodule_aclcheckkeyprefixpermissions)
- [`RedisModule_AbortBlock`](#redismodule_abortblock)
- [`RedisModule_AddACLCategory`](#redismodule_addaclcategory)
- [`RedisModule_AddPostNotificationJob`](#redismodule_addpostnotificationjob)
- [`RedisModule_AddPostNotificationJobForKey`](#redismodule_addpostnotificationjobforkey)
- [`RedisModule_Alloc`](#redismodule_alloc)
- [`RedisModule_AuthenticateClientWithACLUser`](#redismodule_authenticateclientwithacluser)
- [`RedisModule_AuthenticateClientWithUser`](#redismodule_authenticateclientwithuser)
- [`RedisModule_AutoMemory`](#redismodule_automemory)
- [`RedisModule_AvoidReplicaTraffic`](#redismodule_avoidreplicatraffic)
- [`RedisModule_BlockClient`](#redismodule_blockclient)
- [`RedisModule_BlockClientGetPrivateData`](#redismodule_blockclientgetprivatedata)
- [`RedisModule_BlockClientOnAuth`](#redismodule_blockclientonauth)
- [`RedisModule_BlockClientOnKeys`](#redismodule_blockclientonkeys)
- [`RedisModule_BlockClientOnKeysWithFlags`](#redismodule_blockclientonkeyswithflags)
- [`RedisModule_BlockClientSetPrivateData`](#redismodule_blockclientsetprivatedata)
- [`RedisModule_BlockedClientDisconnected`](#redismodule_blockedclientdisconnected)
- [`RedisModule_BlockedClientMeasureTimeEnd`](#redismodule_blockedclientmeasuretimeend)
- [`RedisModule_BlockedClientMeasureTimeStart`](#redismodule_blockedclientmeasuretimestart)
- [`RedisModule_CachedMicroseconds`](#redismodule_cachedmicroseconds)
- [`RedisModule_Call`](#redismodule_call)
- [`RedisModule_CallReplyArrayElement`](#redismodule_callreplyarrayelement)
- [`RedisModule_CallReplyAttribute`](#redismodule_callreplyattribute)
- [`RedisModule_CallReplyAttributeElement`](#redismodule_callreplyattributeelement)
- [`RedisModule_CallReplyBigNumber`](#redismodule_callreplybignumber)
- [`RedisModule_CallReplyBool`](#redismodule_callreplybool)
- [`RedisModule_CallReplyDouble`](#redismodule_callreplydouble)
- [`RedisModule_CallReplyInteger`](#redismodule_callreplyinteger)
- [`RedisModule_CallReplyLength`](#redismodule_callreplylength)
- [`RedisModule_CallReplyMapElement`](#redismodule_callreplymapelement)
- [`RedisModule_CallReplyPromiseAbort`](#redismodule_callreplypromiseabort)
- [`RedisModule_CallReplyPromiseSetUnblockHandler`](#redismodule_callreplypromisesetunblockhandler)
- [`RedisModule_CallReplyProto`](#redismodule_callreplyproto)
- [`RedisModule_CallReplySetElement`](#redismodule_callreplysetelement)
- [`RedisModule_CallReplyStringPtr`](#redismodule_callreplystringptr)
- [`RedisModule_CallReplyType`](#redismodule_callreplytype)
- [`RedisModule_CallReplyVerbatim`](#redismodule_callreplyverbatim)
- [`RedisModule_Calloc`](#redismodule_calloc)
- [`RedisModule_ChannelAtPosWithFlags`](#redismodule_channelatposwithflags)
- [`RedisModule_CloseKey`](#redismodule_closekey)
- [`RedisModule_ClusterCanAccessKeysInSlot`](#redismodule_clustercanaccesskeysinslot)
- [`RedisModule_ClusterCanonicalKeyNameInSlot`](#redismodule_clustercanonicalkeynameinslot)
- [`RedisModule_ClusterDisableTrim`](#redismodule_clusterdisabletrim)
- [`RedisModule_ClusterEnableTrim`](#redismodule_clusterenabletrim)
- [`RedisModule_ClusterFreeSlotRanges`](#redismodule_clusterfreeslotranges)
- [`RedisModule_ClusterGetLocalSlotRanges`](#redismodule_clustergetlocalslotranges)
- [`RedisModule_ClusterKeySlot`](#redismodule_clusterkeyslot)
- [`RedisModule_ClusterKeySlotC`](#redismodule_clusterkeyslotc)
- [`RedisModule_ClusterPropagateForSlotMigration`](#redismodule_clusterpropagateforslotmigration)
- [`RedisModule_CommandFilterArgDelete`](#redismodule_commandfilterargdelete)
- [`RedisModule_CommandFilterArgGet`](#redismodule_commandfilterargget)
- [`RedisModule_CommandFilterArgInsert`](#redismodule_commandfilterarginsert)
- [`RedisModule_CommandFilterArgReplace`](#redismodule_commandfilterargreplace)
- [`RedisModule_CommandFilterArgsCount`](#redismodule_commandfilterargscount)
- [`RedisModule_CommandFilterGetClientId`](#redismodule_commandfiltergetclientid)
- [`RedisModule_ConfigGet`](#redismodule_configget)
- [`RedisModule_ConfigGetBool`](#redismodule_configgetbool)
- [`RedisModule_ConfigGetEnum`](#redismodule_configgetenum)
- [`RedisModule_ConfigGetNumeric`](#redismodule_configgetnumeric)
- [`RedisModule_ConfigGetType`](#redismodule_configgettype)
- [`RedisModule_ConfigIteratorCreate`](#redismodule_configiteratorcreate)
- [`RedisModule_ConfigIteratorNext`](#redismodule_configiteratornext)
- [`RedisModule_ConfigIteratorRelease`](#redismodule_configiteratorrelease)
- [`RedisModule_ConfigSet`](#redismodule_configset)
- [`RedisModule_ConfigSetBool`](#redismodule_configsetbool)
- [`RedisModule_ConfigSetEnum`](#redismodule_configsetenum)
- [`RedisModule_ConfigSetNumeric`](#redismodule_configsetnumeric)
- [`RedisModule_CreateCommand`](#redismodule_createcommand)
- [`RedisModule_CreateDataType`](#redismodule_createdatatype)
- [`RedisModule_CreateDict`](#redismodule_createdict)
- [`RedisModule_CreateKeyMetaClass`](#redismodule_createkeymetaclass)
- [`RedisModule_CreateModuleUser`](#redismodule_createmoduleuser)
- [`RedisModule_CreateReplyBufferContext`](#redismodule_createreplybuffercontext)
- [`RedisModule_CreateString`](#redismodule_createstring)
- [`RedisModule_CreateStringFromCallReply`](#redismodule_createstringfromcallreply)
- [`RedisModule_CreateStringFromDouble`](#redismodule_createstringfromdouble)
- [`RedisModule_CreateStringFromLongDouble`](#redismodule_createstringfromlongdouble)
- [`RedisModule_CreateStringFromLongLong`](#redismodule_createstringfromlonglong)
- [`RedisModule_CreateStringFromStreamID`](#redismodule_createstringfromstreamid)
- [`RedisModule_CreateStringFromString`](#redismodule_createstringfromstring)
- [`RedisModule_CreateStringFromULongLong`](#redismodule_createstringfromulonglong)
- [`RedisModule_CreateStringPrintf`](#redismodule_createstringprintf)
- [`RedisModule_CreateSubcommand`](#redismodule_createsubcommand)
- [`RedisModule_CreateTimer`](#redismodule_createtimer)
- [`RedisModule_DbSize`](#redismodule_dbsize)
- [`RedisModule_DeauthenticateAndCloseClient`](#redismodule_deauthenticateandcloseclient)
- [`RedisModule_DefragAlloc`](#redismodule_defragalloc)
- [`RedisModule_DefragAllocRaw`](#redismodule_defragallocraw)
- [`RedisModule_DefragCursorGet`](#redismodule_defragcursorget)
- [`RedisModule_DefragCursorSet`](#redismodule_defragcursorset)
- [`RedisModule_DefragFreeRaw`](#redismodule_defragfreeraw)
- [`RedisModule_DefragRedisModuleDict`](#redismodule_defragredismoduledict)
- [`RedisModule_DefragRedisModuleString`](#redismodule_defragredismodulestring)
- [`RedisModule_DefragShouldStop`](#redismodule_defragshouldstop)
- [`RedisModule_DeleteKey`](#redismodule_deletekey)
- [`RedisModule_DictCompare`](#redismodule_dictcompare)
- [`RedisModule_DictCompareC`](#redismodule_dictcomparec)
- [`RedisModule_DictDel`](#redismodule_dictdel)
- [`RedisModule_DictDelC`](#redismodule_dictdelc)
- [`RedisModule_DictGet`](#redismodule_dictget)
- [`RedisModule_DictGetC`](#redismodule_dictgetc)
- [`RedisModule_DictIteratorReseek`](#redismodule_dictiteratorreseek)
- [`RedisModule_DictIteratorReseekC`](#redismodule_dictiteratorreseekc)
- [`RedisModule_DictIteratorStart`](#redismodule_dictiteratorstart)
- [`RedisModule_DictIteratorStartC`](#redismodule_dictiteratorstartc)
- [`RedisModule_DictIteratorStop`](#redismodule_dictiteratorstop)
- [`RedisModule_DictNext`](#redismodule_dictnext)
- [`RedisModule_DictNextC`](#redismodule_dictnextc)
- [`RedisModule_DictPrev`](#redismodule_dictprev)
- [`RedisModule_DictPrevC`](#redismodule_dictprevc)
- [`RedisModule_DictReplace`](#redismodule_dictreplace)
- [`RedisModule_DictReplaceC`](#redismodule_dictreplacec)
- [`RedisModule_DictSet`](#redismodule_dictset)
- [`RedisModule_DictSetC`](#redismodule_dictsetc)
- [`RedisModule_DictSize`](#redismodule_dictsize)
- [`RedisModule_DigestAddLongLong`](#redismodule_digestaddlonglong)
- [`RedisModule_DigestAddStringBuffer`](#redismodule_digestaddstringbuffer)
- [`RedisModule_DigestEndSequence`](#redismodule_digestendsequence)
- [`RedisModule_EmitAOF`](#redismodule_emitaof)
- [`RedisModule_EventLoopAdd`](#redismodule_eventloopadd)
- [`RedisModule_EventLoopAddOneShot`](#redismodule_eventloopaddoneshot)
- [`RedisModule_EventLoopDel`](#redismodule_eventloopdel)
- [`RedisModule_ExitFromChild`](#redismodule_exitfromchild)
- [`RedisModule_ExportSharedAPI`](#redismodule_exportsharedapi)
- [`RedisModule_Fork`](#redismodule_fork)
- [`RedisModule_Free`](#redismodule_free)
- [`RedisModule_FreeCallReply`](#redismodule_freecallreply)
- [`RedisModule_FreeClusterNodesList`](#redismodule_freeclusternodeslist)
- [`RedisModule_FreeDict`](#redismodule_freedict)
- [`RedisModule_FreeModuleUser`](#redismodule_freemoduleuser)
- [`RedisModule_FreeServerInfo`](#redismodule_freeserverinfo)
- [`RedisModule_FreeString`](#redismodule_freestring)
- [`RedisModule_FreeThreadSafeContext`](#redismodule_freethreadsafecontext)
- [`RedisModule_GetAbsExpire`](#redismodule_getabsexpire)
- [`RedisModule_GetBlockedClientHandle`](#redismodule_getblockedclienthandle)
- [`RedisModule_GetBlockedClientPrivateData`](#redismodule_getblockedclientprivatedata)
- [`RedisModule_GetBlockedClientReadyKey`](#redismodule_getblockedclientreadykey)
- [`RedisModule_GetClientCertificate`](#redismodule_getclientcertificate)
- [`RedisModule_GetClientId`](#redismodule_getclientid)
- [`RedisModule_GetClientInfoById`](#redismodule_getclientinfobyid)
- [`RedisModule_GetClientNameById`](#redismodule_getclientnamebyid)
- [`RedisModule_GetClientUserNameById`](#redismodule_getclientusernamebyid)
- [`RedisModule_GetClusterNodeInfo`](#redismodule_getclusternodeinfo)
- [`RedisModule_GetClusterNodeSlotRanges`](#redismodule_getclusternodeslotranges)
- [`RedisModule_GetClusterNodesList`](#redismodule_getclusternodeslist)
- [`RedisModule_GetClusterSize`](#redismodule_getclustersize)
- [`RedisModule_GetCommand`](#redismodule_getcommand)
- [`RedisModule_GetCommandKeys`](#redismodule_getcommandkeys)
- [`RedisModule_GetCommandKeysWithFlags`](#redismodule_getcommandkeyswithflags)
- [`RedisModule_GetContextFlags`](#redismodule_getcontextflags)
- [`RedisModule_GetContextFlagsAll`](#redismodule_getcontextflagsall)
- [`RedisModule_GetContextUser`](#redismodule_getcontextuser)
- [`RedisModule_GetCurrentCommandName`](#redismodule_getcurrentcommandname)
- [`RedisModule_GetCurrentUserName`](#redismodule_getcurrentusername)
- [`RedisModule_GetDbIdFromDefragCtx`](#redismodule_getdbidfromdefragctx)
- [`RedisModule_GetDbIdFromDigest`](#redismodule_getdbidfromdigest)
- [`RedisModule_GetDbIdFromIO`](#redismodule_getdbidfromio)
- [`RedisModule_GetDbIdFromModuleKey`](#redismodule_getdbidfrommodulekey)
- [`RedisModule_GetDbIdFromOptCtx`](#redismodule_getdbidfromoptctx)
- [`RedisModule_GetDetachedThreadSafeContext`](#redismodule_getdetachedthreadsafecontext)
- [`RedisModule_GetExpire`](#redismodule_getexpire)
- [`RedisModule_GetInternalSecret`](#redismodule_getinternalsecret)
- [`RedisModule_GetKeyMeta`](#redismodule_getkeymeta)
- [`RedisModule_GetKeyNameFromDefragCtx`](#redismodule_getkeynamefromdefragctx)
- [`RedisModule_GetKeyNameFromDigest`](#redismodule_getkeynamefromdigest)
- [`RedisModule_GetKeyNameFromIO`](#redismodule_getkeynamefromio)
- [`RedisModule_GetKeyNameFromModuleKey`](#redismodule_getkeynamefrommodulekey)
- [`RedisModule_GetKeyNameFromOptCtx`](#redismodule_getkeynamefromoptctx)
- [`RedisModule_GetKeyspaceNotificationFlagsAll`](#redismodule_getkeyspacenotificationflagsall)
- [`RedisModule_GetLFU`](#redismodule_getlfu)
- [`RedisModule_GetLRU`](#redismodule_getlru)
- [`RedisModule_GetModuleOptionsAll`](#redismodule_getmoduleoptionsall)
- [`RedisModule_GetModuleUserACLString`](#redismodule_getmoduleuseraclstring)
- [`RedisModule_GetModuleUserFromUserName`](#redismodule_getmoduleuserfromusername)
- [`RedisModule_GetMyClusterID`](#redismodule_getmyclusterid)
- [`RedisModule_GetNotifyKeyspaceEvents`](#redismodule_getnotifykeyspaceevents)
- [`RedisModule_GetOpenKeyModesAll`](#redismodule_getopenkeymodesall)
- [`RedisModule_GetRandomBytes`](#redismodule_getrandombytes)
- [`RedisModule_GetRandomHexChars`](#redismodule_getrandomhexchars)
- [`RedisModule_GetSelectedDb`](#redismodule_getselecteddb)
- [`RedisModule_GetServerInfo`](#redismodule_getserverinfo)
- [`RedisModule_GetServerVersion`](#redismodule_getserverversion)
- [`RedisModule_GetSharedAPI`](#redismodule_getsharedapi)
- [`RedisModule_GetThreadSafeContext`](#redismodule_getthreadsafecontext)
- [`RedisModule_GetTimerInfo`](#redismodule_gettimerinfo)
- [`RedisModule_GetToDbIdFromOptCtx`](#redismodule_gettodbidfromoptctx)
- [`RedisModule_GetToKeyNameFromOptCtx`](#redismodule_gettokeynamefromoptctx)
- [`RedisModule_GetTypeMethodVersion`](#redismodule_gettypemethodversion)
- [`RedisModule_GetUsedMemoryRatio`](#redismodule_getusedmemoryratio)
- [`RedisModule_GetUsedMemoryRatioEstimate`](#redismodule_getusedmemoryratioestimate)
- [`RedisModule_HashFieldMinExpire`](#redismodule_hashfieldminexpire)
- [`RedisModule_HashGet`](#redismodule_hashget)
- [`RedisModule_HashSet`](#redismodule_hashset)
- [`RedisModule_HoldString`](#redismodule_holdstring)
- [`RedisModule_InfoAddFieldCString`](#redismodule_infoaddfieldcstring)
- [`RedisModule_InfoAddFieldDouble`](#redismodule_infoaddfielddouble)
- [`RedisModule_InfoAddFieldLongLong`](#redismodule_infoaddfieldlonglong)
- [`RedisModule_InfoAddFieldString`](#redismodule_infoaddfieldstring)
- [`RedisModule_InfoAddFieldULongLong`](#redismodule_infoaddfieldulonglong)
- [`RedisModule_InfoAddSection`](#redismodule_infoaddsection)
- [`RedisModule_InfoBeginDictField`](#redismodule_infobegindictfield)
- [`RedisModule_InfoEndDictField`](#redismodule_infoenddictfield)
- [`RedisModule_IsBlockedReplyRequest`](#redismodule_isblockedreplyrequest)
- [`RedisModule_IsBlockedTimeoutRequest`](#redismodule_isblockedtimeoutrequest)
- [`RedisModule_IsChannelsPositionRequest`](#redismodule_ischannelspositionrequest)
- [`RedisModule_IsIOError`](#redismodule_isioerror)
- [`RedisModule_IsKeysPositionRequest`](#redismodule_iskeyspositionrequest)
- [`RedisModule_IsModuleNameBusy`](#redismodule_ismodulenamebusy)
- [`RedisModule_IsSubEventSupported`](#redismodule_issubeventsupported)
- [`RedisModule_KeyAtPos`](#redismodule_keyatpos)
- [`RedisModule_KeyAtPosWithFlags`](#redismodule_keyatposwithflags)
- [`RedisModule_KeyExists`](#redismodule_keyexists)
- [`RedisModule_KeyType`](#redismodule_keytype)
- [`RedisModule_KillForkChild`](#redismodule_killforkchild)
- [`RedisModule_LatencyAddSample`](#redismodule_latencyaddsample)
- [`RedisModule_ListDelete`](#redismodule_listdelete)
- [`RedisModule_ListGet`](#redismodule_listget)
- [`RedisModule_ListInsert`](#redismodule_listinsert)
- [`RedisModule_ListPop`](#redismodule_listpop)
- [`RedisModule_ListPush`](#redismodule_listpush)
- [`RedisModule_ListSet`](#redismodule_listset)
- [`RedisModule_LoadConfigs`](#redismodule_loadconfigs)
- [`RedisModule_LoadDataTypeFromString`](#redismodule_loaddatatypefromstring)
- [`RedisModule_LoadDataTypeFromStringEncver`](#redismodule_loaddatatypefromstringencver)
- [`RedisModule_LoadDefaultConfigs`](#redismodule_loaddefaultconfigs)
- [`RedisModule_LoadDouble`](#redismodule_loaddouble)
- [`RedisModule_LoadFloat`](#redismodule_loadfloat)
- [`RedisModule_LoadLongDouble`](#redismodule_loadlongdouble)
- [`RedisModule_LoadSigned`](#redismodule_loadsigned)
- [`RedisModule_LoadString`](#redismodule_loadstring)
- [`RedisModule_LoadStringBuffer`](#redismodule_loadstringbuffer)
- [`RedisModule_LoadUnsigned`](#redismodule_loadunsigned)
- [`RedisModule_Log`](#redismodule_log)
- [`RedisModule_LogIOError`](#redismodule_logioerror)
- [`RedisModule_MallocSize`](#redismodule_mallocsize)
- [`RedisModule_MallocSizeDict`](#redismodule_mallocsizedict)
- [`RedisModule_MallocSizeString`](#redismodule_mallocsizestring)
- [`RedisModule_MallocUsableSize`](#redismodule_mallocusablesize)
- [`RedisModule_Microseconds`](#redismodule_microseconds)
- [`RedisModule_Milliseconds`](#redismodule_milliseconds)
- [`RedisModule_ModuleTypeGetType`](#redismodule_moduletypegettype)
- [`RedisModule_ModuleTypeGetValue`](#redismodule_moduletypegetvalue)
- [`RedisModule_ModuleTypeReplaceValue`](#redismodule_moduletypereplacevalue)
- [`RedisModule_ModuleTypeSetValue`](#redismodule_moduletypesetvalue)
- [`RedisModule_MonotonicMicroseconds`](#redismodule_monotonicmicroseconds)
- [`RedisModule_NotifyKeyspaceEvent`](#redismodule_notifykeyspaceevent)
- [`RedisModule_NotifyKeyspaceEventWithSubkeys`](#redismodule_notifykeyspaceeventwithsubkeys)
- [`RedisModule_OpenKey`](#redismodule_openkey)
- [`RedisModule_PoolAlloc`](#redismodule_poolalloc)
- [`RedisModule_PublishMessage`](#redismodule_publishmessage)
- [`RedisModule_PublishMessageShard`](#redismodule_publishmessageshard)
- [`RedisModule_RandomKey`](#redismodule_randomkey)
- [`RedisModule_RdbLoad`](#redismodule_rdbload)
- [`RedisModule_RdbSave`](#redismodule_rdbsave)
- [`RedisModule_RdbStreamCreateFromFile`](#redismodule_rdbstreamcreatefromfile)
- [`RedisModule_RdbStreamFree`](#redismodule_rdbstreamfree)
- [`RedisModule_Realloc`](#redismodule_realloc)
- [`RedisModule_RedactClientCommandArgument`](#redismodule_redactclientcommandargument)
- [`RedisModule_RegisterAuthCallback`](#redismodule_registerauthcallback)
- [`RedisModule_RegisterBoolConfig`](#redismodule_registerboolconfig)
- [`RedisModule_RegisterClusterMessageReceiver`](#redismodule_registerclustermessagereceiver)
- [`RedisModule_RegisterCommandFilter`](#redismodule_registercommandfilter)
- [`RedisModule_RegisterDefragCallbacks`](#redismodule_registerdefragcallbacks)
- [`RedisModule_RegisterDefragFunc`](#redismodule_registerdefragfunc)
- [`RedisModule_RegisterDefragFunc2`](#redismodule_registerdefragfunc2)
- [`RedisModule_RegisterEnumConfig`](#redismodule_registerenumconfig)
- [`RedisModule_RegisterInfoFunc`](#redismodule_registerinfofunc)
- [`RedisModule_RegisterNumericConfig`](#redismodule_registernumericconfig)
- [`RedisModule_RegisterStringConfig`](#redismodule_registerstringconfig)
- [`RedisModule_ReleaseKeyMetaClass`](#redismodule_releasekeymetaclass)
- [`RedisModule_Replicate`](#redismodule_replicate)
- [`RedisModule_ReplicateVerbatim`](#redismodule_replicateverbatim)
- [`RedisModule_ReplySetArrayLength`](#redismodule_replysetarraylength)
- [`RedisModule_ReplySetAttributeLength`](#redismodule_replysetattributelength)
- [`RedisModule_ReplySetMapLength`](#redismodule_replysetmaplength)
- [`RedisModule_ReplySetSetLength`](#redismodule_replysetsetlength)
- [`RedisModule_ReplyWithArray`](#redismodule_replywitharray)
- [`RedisModule_ReplyWithAttribute`](#redismodule_replywithattribute)
- [`RedisModule_ReplyWithBigNumber`](#redismodule_replywithbignumber)
- [`RedisModule_ReplyWithBool`](#redismodule_replywithbool)
- [`RedisModule_ReplyWithBufferedReply`](#redismodule_replywithbufferedreply)
- [`RedisModule_ReplyWithCString`](#redismodule_replywithcstring)
- [`RedisModule_ReplyWithCallReply`](#redismodule_replywithcallreply)
- [`RedisModule_ReplyWithDouble`](#redismodule_replywithdouble)
- [`RedisModule_ReplyWithEmptyArray`](#redismodule_replywithemptyarray)
- [`RedisModule_ReplyWithEmptyString`](#redismodule_replywithemptystring)
- [`RedisModule_ReplyWithError`](#redismodule_replywitherror)
- [`RedisModule_ReplyWithErrorFormat`](#redismodule_replywitherrorformat)
- [`RedisModule_ReplyWithLongDouble`](#redismodule_replywithlongdouble)
- [`RedisModule_ReplyWithLongLong`](#redismodule_replywithlonglong)
- [`RedisModule_ReplyWithMap`](#redismodule_replywithmap)
- [`RedisModule_ReplyWithNull`](#redismodule_replywithnull)
- [`RedisModule_ReplyWithNullArray`](#redismodule_replywithnullarray)
- [`RedisModule_ReplyWithSet`](#redismodule_replywithset)
- [`RedisModule_ReplyWithSimpleString`](#redismodule_replywithsimplestring)
- [`RedisModule_ReplyWithString`](#redismodule_replywithstring)
- [`RedisModule_ReplyWithStringBuffer`](#redismodule_replywithstringbuffer)
- [`RedisModule_ReplyWithVerbatimString`](#redismodule_replywithverbatimstring)
- [`RedisModule_ReplyWithVerbatimStringType`](#redismodule_replywithverbatimstringtype)
- [`RedisModule_ResetDataset`](#redismodule_resetdataset)
- [`RedisModule_ResetReplyBuffer`](#redismodule_resetreplybuffer)
- [`RedisModule_RetainString`](#redismodule_retainstring)
- [`RedisModule_SaveDataTypeToString`](#redismodule_savedatatypetostring)
- [`RedisModule_SaveDouble`](#redismodule_savedouble)
- [`RedisModule_SaveFloat`](#redismodule_savefloat)
- [`RedisModule_SaveLongDouble`](#redismodule_savelongdouble)
- [`RedisModule_SaveSigned`](#redismodule_savesigned)
- [`RedisModule_SaveString`](#redismodule_savestring)
- [`RedisModule_SaveStringBuffer`](#redismodule_savestringbuffer)
- [`RedisModule_SaveUnsigned`](#redismodule_saveunsigned)
- [`RedisModule_Scan`](#redismodule_scan)
- [`RedisModule_ScanCursorCreate`](#redismodule_scancursorcreate)
- [`RedisModule_ScanCursorDestroy`](#redismodule_scancursordestroy)
- [`RedisModule_ScanCursorRestart`](#redismodule_scancursorrestart)
- [`RedisModule_ScanKey`](#redismodule_scankey)
- [`RedisModule_SelectDb`](#redismodule_selectdb)
- [`RedisModule_SendChildHeartbeat`](#redismodule_sendchildheartbeat)
- [`RedisModule_SendClusterMessage`](#redismodule_sendclustermessage)
- [`RedisModule_ServerInfoGetField`](#redismodule_serverinfogetfield)
- [`RedisModule_ServerInfoGetFieldC`](#redismodule_serverinfogetfieldc)
- [`RedisModule_ServerInfoGetFieldDouble`](#redismodule_serverinfogetfielddouble)
- [`RedisModule_ServerInfoGetFieldSigned`](#redismodule_serverinfogetfieldsigned)
- [`RedisModule_ServerInfoGetFieldUnsigned`](#redismodule_serverinfogetfieldunsigned)
- [`RedisModule_SetAbsExpire`](#redismodule_setabsexpire)
- [`RedisModule_SetClientNameById`](#redismodule_setclientnamebyid)
- [`RedisModule_SetClusterFlags`](#redismodule_setclusterflags)
- [`RedisModule_SetCommandACLCategories`](#redismodule_setcommandaclcategories)
- [`RedisModule_SetCommandInfo`](#redismodule_setcommandinfo)
- [`RedisModule_SetContextUser`](#redismodule_setcontextuser)
- [`RedisModule_SetDisconnectCallback`](#redismodule_setdisconnectcallback)
- [`RedisModule_SetExpire`](#redismodule_setexpire)
- [`RedisModule_SetKeyMeta`](#redismodule_setkeymeta)
- [`RedisModule_SetLFU`](#redismodule_setlfu)
- [`RedisModule_SetLRU`](#redismodule_setlru)
- [`RedisModule_SetModuleOptions`](#redismodule_setmoduleoptions)
- [`RedisModule_SetModuleUserACL`](#redismodule_setmoduleuseracl)
- [`RedisModule_SetModuleUserACLString`](#redismodule_setmoduleuseraclstring)
- [`RedisModule_SignalKeyAsReady`](#redismodule_signalkeyasready)
- [`RedisModule_SignalModifiedKey`](#redismodule_signalmodifiedkey)
- [`RedisModule_StopTimer`](#redismodule_stoptimer)
- [`RedisModule_Strdup`](#redismodule_strdup)
- [`RedisModule_StreamAdd`](#redismodule_streamadd)
- [`RedisModule_StreamDelete`](#redismodule_streamdelete)
- [`RedisModule_StreamIteratorDelete`](#redismodule_streamiteratordelete)
- [`RedisModule_StreamIteratorNextField`](#redismodule_streamiteratornextfield)
- [`RedisModule_StreamIteratorNextID`](#redismodule_streamiteratornextid)
- [`RedisModule_StreamIteratorStart`](#redismodule_streamiteratorstart)
- [`RedisModule_StreamIteratorStop`](#redismodule_streamiteratorstop)
- [`RedisModule_StreamTrimByID`](#redismodule_streamtrimbyid)
- [`RedisModule_StreamTrimByLength`](#redismodule_streamtrimbylength)
- [`RedisModule_StringAppendBuffer`](#redismodule_stringappendbuffer)
- [`RedisModule_StringCompare`](#redismodule_stringcompare)
- [`RedisModule_StringDMA`](#redismodule_stringdma)
- [`RedisModule_StringPtrLen`](#redismodule_stringptrlen)
- [`RedisModule_StringSet`](#redismodule_stringset)
- [`RedisModule_StringToDouble`](#redismodule_stringtodouble)
- [`RedisModule_StringToLongDouble`](#redismodule_stringtolongdouble)
- [`RedisModule_StringToLongLong`](#redismodule_stringtolonglong)
- [`RedisModule_StringToStreamID`](#redismodule_stringtostreamid)
- [`RedisModule_StringToULongLong`](#redismodule_stringtoulonglong)
- [`RedisModule_StringTruncate`](#redismodule_stringtruncate)
- [`RedisModule_SubscribeToKeyspaceEvents`](#redismodule_subscribetokeyspaceevents)
- [`RedisModule_SubscribeToKeyspaceEventsWithSubkeys`](#redismodule_subscribetokeyspaceeventswithsubkeys)
- [`RedisModule_SubscribeToServerEvent`](#redismodule_subscribetoserverevent)
- [`RedisModule_ThreadSafeContextLock`](#redismodule_threadsafecontextlock)
- [`RedisModule_ThreadSafeContextTryLock`](#redismodule_threadsafecontexttrylock)
- [`RedisModule_ThreadSafeContextUnlock`](#redismodule_threadsafecontextunlock)
- [`RedisModule_TrimStringAllocation`](#redismodule_trimstringallocation)
- [`RedisModule_TryAlloc`](#redismodule_tryalloc)
- [`RedisModule_TryCalloc`](#redismodule_trycalloc)
- [`RedisModule_TryRealloc`](#redismodule_tryrealloc)
- [`RedisModule_UnblockClient`](#redismodule_unblockclient)
- [`RedisModule_UnlinkKey`](#redismodule_unlinkkey)
- [`RedisModule_UnregisterCommandFilter`](#redismodule_unregistercommandfilter)
- [`RedisModule_UnsubscribeFromKeyspaceEvents`](#redismodule_unsubscribefromkeyspaceevents)
- [`RedisModule_UnsubscribeFromKeyspaceEventsWithSubkeys`](#redismodule_unsubscribefromkeyspaceeventswithsubkeys)
- [`RedisModule_ValueLength`](#redismodule_valuelength)
- [`RedisModule_WrongArity`](#redismodule_wrongarity)
- [`RedisModule_Yield`](#redismodule_yield)
- [`RedisModule_ZsetAdd`](#redismodule_zsetadd)
- [`RedisModule_ZsetFirstInLexRange`](#redismodule_zsetfirstinlexrange)
- [`RedisModule_ZsetFirstInScoreRange`](#redismodule_zsetfirstinscorerange)
- [`RedisModule_ZsetIncrby`](#redismodule_zsetincrby)
- [`RedisModule_ZsetLastInLexRange`](#redismodule_zsetlastinlexrange)
- [`RedisModule_ZsetLastInScoreRange`](#redismodule_zsetlastinscorerange)
- [`RedisModule_ZsetRangeCurrentElement`](#redismodule_zsetrangecurrentelement)
- [`RedisModule_ZsetRangeEndReached`](#redismodule_zsetrangeendreached)
- [`RedisModule_ZsetRangeNext`](#redismodule_zsetrangenext)
- [`RedisModule_ZsetRangePrev`](#redismodule_zsetrangeprev)
- [`RedisModule_ZsetRangeStop`](#redismodule_zsetrangestop)
- [`RedisModule_ZsetRem`](#redismodule_zsetrem)
- [`RedisModule_ZsetScore`](#redismodule_zsetscore)
- [`RedisModule__Assert`](#redismodule__assert)
