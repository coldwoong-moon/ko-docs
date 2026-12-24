<!-- 원문: https://redis.io/docs/latest/develop/reference/modules/modules-blocking-ops/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 모듈과 블로킹 명령

Redis 모듈에서 블로킹 명령을 구현하는 방법

Redis의 내장 명령 집합에는 몇 가지 블로킹 명령이 있습니다.
가장 많이 사용되는 것 중 하나는 리스트에 요소가 도착하기를 기다리며 차단되는 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/)(또는 대칭적인 [`BRPOP`](https://redis.io/docs/latest/commands/brpop/))입니다.

블로킹 명령에 대한 흥미로운 사실은 전체 서버를 차단하지 않고 명령을 호출한 클라이언트만 차단한다는 것입니다. 보통 차단하는 이유는 어떤 외부 이벤트가 발생할 것으로 예상하기 때문입니다. 이는 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/)의 경우처럼 Redis 데이터 구조의 변경일 수도 있고, 스레드에서 진행되는 긴 계산일 수도 있고, 네트워크에서 데이터를 받는 것일 수도 있습니다.

Redis 모듈도 블로킹 명령을 구현할 수 있습니다. 이 문서는 API가 어떻게 동작하는지 보여 주고 블로킹 명령을 모델링하는 데 사용할 수 있는 몇 가지 패턴을 설명합니다.

차단과 재개의 동작 방식
---

*참고: 블로킹 API를 적용하는 방법에 대한 이해하기 쉬운 예제로, Redis 소스 트리의 `src/modules` 디렉터리에 있는 `helloblock.c` 예제를 확인해 보는 것이 좋습니다.*

Redis 모듈에서 명령은 사용자가 특정 명령을 호출할 때 Redis 코어가 호출하는 콜백 함수로 구현됩니다. 일반적으로 콜백은 클라이언트에 어떤 응답을 보내고 실행을 종료합니다. 대신 다음 함수를 사용하면, 모듈 명령을 구현하는 함수가 클라이언트를 차단 상태로 전환하도록 요청할 수 있습니다.

```
RedisModuleBlockedClient *RedisModule_BlockClient(RedisModuleCtx *ctx, RedisModuleCmdFunc reply_callback, RedisModuleCmdFunc timeout_callback, void (*free_privdata)(void*), long long timeout_ms);
```

이 함수는 나중에 클라이언트의 차단을 해제하는 데 사용되는 `RedisModuleBlockedClient` 객체를 반환합니다. 인수의 의미는 다음과 같습니다.

- `ctx`는 API의 나머지 부분에서와 마찬가지로 명령 실행 컨텍스트입니다.
- `reply_callback`은 일반 명령 함수와 같은 프로토타입을 가진 콜백으로, 클라이언트의 차단이 해제될 때 클라이언트에 응답을 반환하기 위해 호출됩니다.
- `timeout_callback`은 일반 명령 함수와 같은 프로토타입을 가진 콜백으로, 클라이언트가 `ms` 타임아웃에 도달했을 때 호출됩니다.
- `free_privdata`는 비공개 데이터를 해제하기 위해 호출되는 콜백입니다. 비공개 데이터는 클라이언트의 차단을 해제하는 데 사용하는 API와 클라이언트에 응답을 보내는 콜백 사이에 전달되는 데이터에 대한 포인터입니다. 이 메커니즘이 어떻게 동작하는지는 이 문서의 뒷부분에서 살펴보겠습니다.
- `ms`는 밀리초 단위의 타임아웃입니다. 타임아웃에 도달하면 타임아웃 콜백이 호출되고 클라이언트가 자동으로 중단됩니다.

클라이언트가 차단되면 다음 API로 차단을 해제할 수 있습니다.

```
int RedisModule_UnblockClient(RedisModuleBlockedClient *bc, void *privdata);
```

이 함수는 이전 `RedisModule_BlockClient()` 호출이 반환한 차단된 클라이언트 객체를 인수로 받아 클라이언트의 차단을 해제합니다.
클라이언트의 차단이 해제되기 직전에, 클라이언트가 차단될 때 지정한 `reply_callback` 함수가 호출됩니다. 이 함수는 여기서 사용한 `privdata` 포인터에 접근할 수 있습니다.

중요: 위 함수는 스레드 안전하며, 클라이언트를 차단한 명령을 구현하기 위해 작업을 수행하는 스레드 안에서 호출할 수 있습니다.

`privdata` 데이터는 클라이언트의 차단이 해제될 때 `free_privdata` 콜백을 사용하여 자동으로 해제됩니다. 클라이언트가 타임아웃되거나 서버와의 연결을 끊는 경우 **응답 콜백이 전혀 호출되지 않을 수 있으므로** 이는 유용합니다. 따라서 필요할 때 전달된 데이터를 해제하는 책임을 외부 함수가 갖는 것이 중요합니다.

API가 어떻게 동작하는지 더 잘 이해하기 위해, 클라이언트를 1초 동안 차단한 다음 "Hello!"를 응답으로 보내는 명령을 작성한다고 상상해 볼 수 있습니다.

참고: 예제를 간단하게 유지하기 위해 인수 개수 확인과 기타 중요하지 않은 사항은 이 명령에 구현하지 않았습니다.

```
int Example_RedisCommand(RedisModuleCtx *ctx, RedisModuleString **argv,
                         int argc)
{
    RedisModuleBlockedClient *bc =
        RedisModule_BlockClient(ctx,reply_func,timeout_func,NULL,0);

    pthread_t tid;
    pthread_create(&tid,NULL,threadmain,bc);

    return REDISMODULE_OK;
}

void *threadmain(void *arg) {
    RedisModuleBlockedClient *bc = arg;

    sleep(1); /* Wait one second and unblock. */
    RedisModule_UnblockClient(bc,NULL);
}
```

위 명령은 클라이언트를 가능한 한 빨리 차단하고, 1초 동안 기다린 후 클라이언트의 차단을 해제할 스레드를 생성합니다. 응답 콜백과 타임아웃 콜백을 살펴보겠습니다. 우리의 경우 서로 다른 응답 타입으로 클라이언트에 응답할 뿐이므로 둘은 매우 비슷합니다.

```
int reply_func(RedisModuleCtx *ctx, RedisModuleString **argv,
               int argc)
{
    return RedisModule_ReplyWithSimpleString(ctx,"Hello!");
}

int timeout_func(RedisModuleCtx *ctx, RedisModuleString **argv,
               int argc)
{
    return RedisModule_ReplyWithNull(ctx);
}
```

응답 콜백은 클라이언트에 "Hello!" 문자열을 보내기만 합니다.
여기서 중요한 부분은 스레드에서 클라이언트의 차단을 해제할 때 응답 콜백이 호출된다는 것입니다.

타임아웃 명령은 `NULL`을 반환합니다. 실제 Redis 블로킹 명령이 타임아웃될 때 흔히 이렇게 됩니다.

차단을 해제할 때 응답 데이터 전달하기
---

위 예제는 이해하기 쉽지만 실제 블로킹 명령 구현의 중요한 현실적 측면이 빠져 있습니다. 응답 함수는 클라이언트에 무엇을 응답해야 하는지 알아야 하는 경우가 많으며, 이 정보는 흔히 클라이언트의 차단을 해제할 때 제공됩니다.

스레드가 1초 동안 기다린 후 난수를 생성하도록 위 예제를 수정할 수 있습니다. 이를 실제로 비용이 많이 드는 어떤 작업이라고 생각할 수 있습니다. 그런 다음 이 난수를 응답 함수에 전달하여 명령 호출자에게 반환할 수 있습니다. 이것이 동작하도록 함수를 다음과 같이 수정합니다.

```
void *threadmain(void *arg) {
    RedisModuleBlockedClient *bc = arg;

    sleep(1); /* Wait one second and unblock. */

    long *mynumber = RedisModule_Alloc(sizeof(long));
    *mynumber = rand();
    RedisModule_UnblockClient(bc,mynumber);
}
```

보시다시피 이제 차단 해제 호출은 `mynumber` 포인터라는 비공개 데이터를 응답 콜백에 전달합니다. 이 비공개 데이터를 얻기 위해 응답 콜백은 다음 함수를 사용합니다.

```
void *RedisModule_GetBlockedClientPrivateData(RedisModuleCtx *ctx);
```

따라서 응답 콜백은 다음과 같이 수정됩니다.

```
int reply_func(RedisModuleCtx *ctx, RedisModuleString **argv,
               int argc)
{
    long *mynumber = RedisModule_GetBlockedClientPrivateData(ctx);
    /* IMPORTANT: don't free mynumber here, but in the
     * free privdata callback. */
    return RedisModule_ReplyWithLongLong(ctx,mynumber);
}
```

할당된 long 값을 해제해야 하므로, `RedisModule_BlockClient()`로 클라이언트를 차단할 때 `free_privdata` 함수도 전달해야 한다는 점에 유의하세요. 콜백은 다음과 같습니다.

```
void free_privdata(void *privdata) {
    RedisModule_Free(privdata);
}
```

참고: 클라이언트가 연결을 끊거나 타임아웃되면 응답 함수가 호출되지 않을 수 있으므로, 비공개 데이터는 `free_privdata` 콜백에서 해제하는 것이 가장 좋다는 점을 강조하는 것이 중요합니다.

또한 항상 `GetBlockedClientPrivateData()` API를 사용하여 타임아웃 콜백에서도 비공개 데이터에 접근할 수 있다는 점에 유의하세요.

클라이언트 차단 중단하기
---

때때로 발생하는 한 가지 문제는 논블로킹 명령을 구현하기 위해 리소스를 할당해야 한다는 것입니다. 따라서 클라이언트를 차단한 다음 예를 들어 스레드를 만들려고 하지만, 스레드 생성 함수가 오류를 반환합니다. 이러한 상황에서 복구하려면 어떻게 해야 할까요? 클라이언트를 차단된 상태로 두고 싶지도 않고, `UnblockClient()`를 호출하고 싶지도 않습니다. 그러면 응답 콜백이 호출되기 때문입니다.

이 경우 가장 좋은 방법은 다음 함수를 사용하는 것입니다.

```
int RedisModule_AbortBlock(RedisModuleBlockedClient *bc);
```

실제로는 다음과 같이 사용합니다.

```
int Example_RedisCommand(RedisModuleCtx *ctx, RedisModuleString **argv,
                         int argc)
{
    RedisModuleBlockedClient *bc =
        RedisModule_BlockClient(ctx,reply_func,timeout_func,NULL,0);

    pthread_t tid;
    if (pthread_create(&tid,NULL,threadmain,bc) != 0) {
        RedisModule_AbortBlock(bc);
        RedisModule_ReplyWithError(ctx,"Sorry can't create a thread");
    }

    return REDISMODULE_OK;
}
```

클라이언트의 차단은 해제되지만 응답 콜백은 호출되지 않습니다.

단일 함수로 명령, 응답 콜백, 타임아웃 콜백 구현하기
---

다음 함수를 사용하면 기본 명령 함수를 구현하는 함수와 같은 함수로 응답과 콜백을 구현할 수 있습니다.

```
int RedisModule_IsBlockedReplyRequest(RedisModuleCtx *ctx);
int RedisModule_IsBlockedTimeoutRequest(RedisModuleCtx *ctx);
```

따라서 별도의 응답 콜백과 타임아웃 콜백을 사용하지 않고 예제 명령을 다음과 같이 다시 작성할 수 있습니다.

```
int Example_RedisCommand(RedisModuleCtx *ctx, RedisModuleString **argv,
                         int argc)
{
    if (RedisModule_IsBlockedReplyRequest(ctx)) {
        long *mynumber = RedisModule_GetBlockedClientPrivateData(ctx);
        return RedisModule_ReplyWithLongLong(ctx,mynumber);
    } else if (RedisModule_IsBlockedTimeoutRequest) {
        return RedisModule_ReplyWithNull(ctx);
    }

    RedisModuleBlockedClient *bc =
        RedisModule_BlockClient(ctx,reply_func,timeout_func,NULL,0);

    pthread_t tid;
    if (pthread_create(&tid,NULL,threadmain,bc) != 0) {
        RedisModule_AbortBlock(bc);
        RedisModule_ReplyWithError(ctx,"Sorry can't create a thread");
    }

    return REDISMODULE_OK;
}
```

기능적으로는 같지만, 명령 로직의 대부분을 단일 함수에 집중시키는 덜 장황한 구현을 선호하는 사람들이 있을 것입니다.

스레드 안에서 데이터 사본으로 작업하기
---

명령의 느린 부분을 구현하는 스레드를 사용할 때 흥미로운 패턴은 데이터의 사본으로 작업하는 것입니다. 이렇게 하면 키에서 어떤 작업이 수행되는 동안 사용자는 계속 이전 버전을 보게 됩니다. 하지만 스레드가 작업을 종료하면 표현이 서로 바뀌고 처리된 새로운 버전이 사용됩니다.

이 접근 방식의 예로 [Neural Redis 모듈](https://github.com/antirez/neural-redis)이 있습니다. 이 모듈에서 신경망은 서로 다른 스레드에서 학습되며, 그동안에도 사용자는 이전 버전을 실행하고 검사할 수 있습니다.

향후 작업
---

스레드에서 Redis 모듈 API를 안전한 방식으로 호출할 수 있도록 하는 API가 현재 작업 중이며, 이를 통해 스레드로 실행되는 명령이 데이터 공간에 접근하고 점진적인 작업을 수행할 수 있게 됩니다.

이 기능의 예상 완료 시점은 없지만, 언젠가 Redis 4.0 릴리스가 진행되는 과정에서 나타날 수 있습니다.
