<!-- 원문: https://redis.io/docs/latest/develop/reference/modules/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 모듈 API

Redis 모듈 작성 소개

모듈 문서는 다음 페이지로 구성되어 있습니다.

- Redis 모듈 소개(이 파일). Redis 모듈 시스템과 API에 대한 개요입니다. 여기서부터 읽기 시작하는 것이 좋습니다.
- [네이티브 데이터 타입 구현하기](modules-native-types.md)는 모듈에 네이티브 데이터 타입을 구현하는 방법을 다룹니다.
- [블로킹 작업](modules-blocking-ops.md)은 즉시 응답하지 않고 Redis 서버를 차단하지 않은 채 클라이언트를 차단하며, 가능해지면 언제든 응답을 제공하는 블로킹 명령을 작성하는 방법을 보여 줍니다.
- [Redis 모듈 API 레퍼런스](https://redis.io/docs/latest/develop/reference/modules/modules-api-ref/)는 RedisModule 함수에 대한 module.c의 상단 주석에서 생성됩니다. 각 함수가 어떻게 동작하는지 이해하기에 좋은 레퍼런스입니다.

Redis 모듈을 사용하면 외부 모듈로 Redis 기능을 확장하여, 코어 자체에서 할 수 있는 것과 비슷한 기능을 갖춘 새로운 Redis 명령을 빠르게 구현할 수 있습니다.

Redis 모듈은 시작할 때 또는 [`MODULE LOAD`](https://redis.io/docs/latest/commands/module-load/) 명령을 사용하여 Redis에 로드할 수 있는 동적 라이브러리입니다. Redis는 `redismodule.h`라는 단일 C 헤더 파일의 형태로 C API를 내보냅니다. 모듈은 C로 작성하도록 되어 있지만, C++나 C 바인딩 기능이 있는 다른 언어를 사용하는 것도 가능할 것입니다.

모듈은 서로 다른 버전의 Redis에 로드되도록 설계되었으므로, 특정 버전의 Redis에서 실행하기 위해 모듈을 설계하거나 다시 컴파일할 필요가 없습니다. 이런 이유로 모듈은 특정 API 버전을 사용하여 Redis 코어에 등록합니다. 현재 API 버전은 "1"입니다.

이 문서는 Redis 모듈의 알파 버전에 대한 것입니다. API, 기능, 기타 세부 사항은 향후 변경될 수 있습니다.

## 모듈 로드하기

개발 중인 모듈을 테스트하려면 다음 `redis.conf` 구성 지시어를 사용하여 모듈을 로드할 수 있습니다.

```
loadmodule /path/to/mymodule.so
```

다음 명령을 사용하여 런타임에 모듈을 로드할 수도 있습니다.

```
MODULE LOAD /path/to/mymodule.so
```

로드된 모든 모듈을 나열하려면 다음을 사용하세요.

```
MODULE LIST
```

마지막으로 다음 명령을 사용하여 모듈을 언로드할 수 있습니다(원한다면 나중에 다시 로드할 수도 있습니다).

```
MODULE UNLOAD mymodule
```

위의 `mymodule`은 `.so` 접미사를 뺀 파일 이름이 아니라, 모듈이 Redis 코어에 자신을 등록할 때 사용한 이름이라는 점에 유의하세요.
이 이름은 [`MODULE LIST`](https://redis.io/docs/latest/commands/module-list/)를 사용하여 얻을 수 있습니다. 하지만 동적 라이브러리의 파일 이름을 모듈이 Redis 코어에 자신을 등록할 때 사용하는 이름과 같게 하는 것이 좋은 관행입니다.

## 작성할 수 있는 가장 간단한 모듈

모듈의 여러 부분을 보여 주기 위해, 여기서는 난수를 출력하는 명령을 구현하는 매우 간단한 모듈을 보여 드리겠습니다.

```
#include "redismodule.h"
#include <stdlib.h>

int HelloworldRand_RedisCommand(RedisModuleCtx *ctx, RedisModuleString **argv, int argc) {
    RedisModule_ReplyWithLongLong(ctx,rand());
    return REDISMODULE_OK;
}

int RedisModule_OnLoad(RedisModuleCtx *ctx, RedisModuleString **argv, int argc) {
    if (RedisModule_Init(ctx,"helloworld",1,REDISMODULE_APIVER_1)
        == REDISMODULE_ERR) return REDISMODULE_ERR;

    if (RedisModule_CreateCommand(ctx,"helloworld.rand",
        HelloworldRand_RedisCommand, "fast random",
        0, 0, 0) == REDISMODULE_ERR)
        return REDISMODULE_ERR;

    return REDISMODULE_OK;
}
```

예제 모듈에는 두 개의 함수가 있습니다. 하나는 HELLOWORLD.RAND라는 명령을 구현합니다. 이 함수는 해당 모듈에만 해당하는 것입니다. 하지만 `RedisModule_OnLoad()`라는 다른 함수는 모든 Redis 모듈에 있어야 합니다. 이 함수는 모듈이 초기화되고, 명령을 등록하고, 경우에 따라 사용하는 다른 비공개 데이터 구조를 등록하기 위한 진입점입니다.

`HELLOWORLD.RAND`의 경우처럼 모듈의 이름, 점, 마지막으로 명령 이름 순으로 모듈의 명령 이름을 짓는 것이 좋다는 점에 유의하세요. 이렇게 하면 충돌이 발생할 가능성이 줄어듭니다.

서로 다른 모듈에 충돌하는 명령이 있으면 Redis에서 동시에 동작할 수 없다는 점에 유의하세요. 모듈 중 하나에서 `RedisModule_CreateCommand` 함수가 실패하므로 모듈 로드가 오류 조건을 반환하며 중단되기 때문입니다.

## 모듈 초기화

위 예제는 `RedisModule_Init()` 함수의 사용법을 보여 줍니다.
이 함수는 모듈의 `OnLoad` 함수가 호출하는 첫 번째 함수여야 합니다.
다음은 함수 프로토타입입니다.

```
int RedisModule_Init(RedisModuleCtx *ctx, const char *modulename,
                     int module_version, int api_version);
```

`Init` 함수는 모듈이 주어진 이름과 버전([`MODULE LIST`](https://redis.io/docs/latest/commands/module-list/)가 보고하는 버전)을 가지고 있으며 특정 버전의 API를 사용하고자 한다는 것을 Redis 코어에 알립니다.

API 버전이 잘못되었거나, 이름이 이미 사용 중이거나, 기타 비슷한 오류가 있으면 함수는 `REDISMODULE_ERR`를 반환하며, 모듈의 `OnLoad` 함수는 가능한 한 빨리 오류를 반환해야 합니다.

`Init` 함수가 호출되기 전에는 다른 API 함수를 호출할 수 없습니다. 그렇지 않으면 모듈에 세그먼테이션 오류가 발생하고 Redis 인스턴스가 비정상 종료됩니다.

두 번째로 호출되는 함수인 `RedisModule_CreateCommand`는 Redis 코어에 명령을 등록하는 데 사용됩니다. 다음은 프로토타입입니다.

```
int RedisModule_CreateCommand(RedisModuleCtx *ctx, const char *name,
                              RedisModuleCmdFunc cmdfunc, const char *strflags,
                              int firstkey, int lastkey, int keystep);
```

보시다시피 대부분의 Redis 모듈 API 호출은 모두 첫 번째 인수로 모듈의 `context`를 받으므로, 이를 호출하는 모듈과 주어진 명령을 실행하는 명령 및 클라이언트 등에 대한 참조를 가집니다.

새로운 명령을 만들려면 위 함수에 컨텍스트, 명령의 이름, 명령을 구현하는 함수에 대한 포인터, 명령의 플래그, 명령 인수에서 키 이름의 위치가 필요합니다.

명령을 구현하는 함수의 프로토타입은 다음과 같아야 합니다.

```
int mycommand(RedisModuleCtx *ctx, RedisModuleString **argv, int argc);
```

명령 함수의 인수는 다른 모든 API 호출에 전달될 컨텍스트, 명령 인수 벡터, 사용자가 전달한 총 인수 수뿐입니다.

보시다시피 인수는 특정 데이터 타입인 `RedisModuleString`에 대한 포인터로 제공됩니다. 이는 접근하고 사용하기 위한 API 함수가 있는 불투명한 데이터 타입이며, 필드에 직접 접근할 필요가 전혀 없습니다.

예제 명령 구현을 자세히 살펴보면 또 다른 호출을 찾을 수 있습니다.

```
int RedisModule_ReplyWithLongLong(RedisModuleCtx *ctx, long long integer);
```

이 함수는 예를 들어 [`INCR`](https://redis.io/docs/latest/commands/incr/)이나 [`SCARD`](https://redis.io/docs/latest/commands/scard/) 같은 다른 Redis 명령과 똑같이, 명령을 호출한 클라이언트에 정수를 반환합니다.

## 모듈 정리

대부분의 경우 특별한 정리가 필요하지 않습니다.
모듈이 언로드되면 Redis는 자동으로 명령의 등록을 취소하고 알림 구독을 취소합니다.
하지만 모듈에 일부 영속적인 메모리나 구성이 포함된 경우, 모듈에 선택적인 `RedisModule_OnUnload` 함수를 포함할 수 있습니다.
모듈이 이 함수를 제공하면 모듈 언로드 과정에서 호출됩니다.
다음은 함수 프로토타입입니다.

```
int RedisModule_OnUnload(RedisModuleCtx *ctx);
```

`OnUnload` 함수는 `REDISMODULE_ERR`를 반환하여 모듈 언로드를 막을 수 있습니다.
그렇지 않으면 `REDISMODULE_OK`를 반환해야 합니다.

## Redis 모듈의 설정과 의존성

Redis 모듈은 Redis나 다른 라이브러리에 의존하지 않으며, 특정 `redismodule.h` 파일로 컴파일할 필요도 없습니다. 새로운 모듈을 만들려면 최근 버전의 `redismodule.h`를 소스 트리에 복사하고, 원하는 모든 라이브러리를 링크하고, `RedisModule_OnLoad()` 함수 심볼을 내보내는 동적 라이브러리를 만들기만 하면 됩니다.

모듈은 서로 다른 버전의 Redis에 로드할 수 있습니다.

모든 버전에서 특정 API 함수를 사용할 수 있는 것은 아니므로, 모듈을 새로운 Redis 버전과 이전 Redis 버전을 모두 지원하도록 설계할 수 있습니다.
현재 실행 중인 Redis 버전에 API 함수가 구현되어 있지 않으면 함수 포인터는 NULL로 설정됩니다.
이를 통해 모듈은 함수를 사용하기 전에 존재하는지 확인할 수 있습니다.

```
if (RedisModule_SetCommandInfo != NULL) {
    RedisModule_SetCommandInfo(cmd, &info);
}
```

최근 버전의 `redismodule.h`에는 편의 매크로 `RMAPI_FUNC_SUPPORTED(funcname)`이 정의되어 있습니다.
매크로를 사용할지 단순히 NULL과 비교할지는 개인 취향의 문제입니다.

## Redis 모듈에 구성 매개변수 전달하기

[`MODULE LOAD`](https://redis.io/docs/latest/commands/module-load/) 명령이나 `redis.conf` 파일의 `loadmodule` 지시어를 사용하여 모듈을 로드할 때, 사용자는 모듈 파일 이름 뒤에 인수를 추가하여 모듈에 구성 매개변수를 전달할 수 있습니다.

```
loadmodule mymodule.so foo bar 1234
```

위 예제에서 문자열 `foo`, `bar`, `1234`는 모듈 `OnLoad()` 함수의 `argv` 인수에 RedisModuleString 포인터의 배열로 전달됩니다. 전달된 인수의 수는 `argc`에 있습니다.

이러한 문자열에 접근하는 방법은 이 문서의 나머지 부분에서 설명합니다. 일반적으로 모듈은 모듈 전체에서 접근할 수 있는 `static` 전역 변수에 모듈 구성 매개변수를 저장하므로, 구성을 통해 여러 명령의 동작을 변경할 수 있습니다.

## RedisModuleString 객체 다루기

모듈 명령에 전달되는 명령 인수 벡터 `argv`와 다른 모듈 API 함수의 반환 값은 `RedisModuleString` 타입입니다.

보통은 모듈 문자열을 다른 API 호출에 직접 전달하지만, 때로는 문자열 객체에 직접 접근해야 할 수 있습니다.

문자열 객체를 다루기 위한 몇 가지 함수가 있습니다.

```
const char *RedisModule_StringPtrLen(RedisModuleString *string, size_t *len);
```

위 함수는 문자열의 포인터를 반환하고 `len`에 길이를 설정하여 문자열에 접근합니다.
`const` 포인터 한정자에서 알 수 있듯이 문자열 객체 포인터에는 절대 쓰면 안 됩니다.

하지만 원한다면 다음 API를 사용하여 새로운 문자열 객체를 만들 수 있습니다.

```
RedisModuleString *RedisModule_CreateString(RedisModuleCtx *ctx, const char *ptr, size_t len);
```

위 명령이 반환한 문자열은 `RedisModule_FreeString()`에 대한 해당 호출을 사용하여 해제해야 합니다.

```
void RedisModule_FreeString(RedisModuleString *str);
```

하지만 문자열을 해제하지 않아도 되게 하려면, 이 문서의 뒷부분에서 다루는 자동 메모리 관리가 이를 대신 처리해 주므로 좋은 대안이 될 수 있습니다.

인수 벡터 `argv`를 통해 제공된 문자열은 해제할 필요가 전혀 없다는 점에 유의하세요. 직접 만든 새 문자열이나, 반환된 문자열을 해제해야 한다고 명시된 다른 API가 반환한 새 문자열만 해제하면 됩니다.

## 숫자에서 문자열 만들기 또는 문자열을 숫자로 구문 분석하기

정수에서 새로운 문자열을 만드는 것은 매우 일반적인 작업이므로 이를 수행하는 함수가 있습니다.

```
RedisModuleString *mystr = RedisModule_CreateStringFromLongLong(ctx,10);
```

마찬가지로 문자열을 숫자로 구문 분석하려면 다음을 사용합니다.

```
long long myval;
if (RedisModule_StringToLongLong(ctx,argv[1],&myval) == REDISMODULE_OK) {
    /* Do something with 'myval' */
}
```

## 모듈에서 Redis 키에 접근하기

대부분의 Redis 모듈은 유용하려면 Redis 데이터 공간과 상호 작용해야 합니다(항상 그런 것은 아닙니다. 예를 들어 ID 생성기는 Redis 키를 전혀 건드리지 않을 수 있습니다). Redis 모듈에는 Redis 데이터 공간에 접근하기 위한 두 가지 API가 있습니다. 하나는 매우 빠른 접근과 Redis 데이터 구조를 조작하는 함수 집합을 제공하는 저수준 API입니다.
다른 API는 더 고수준이며, Lua 스크립트가 Redis에 접근하는 방식과 비슷하게 Redis 명령을 호출하고 결과를 가져올 수 있습니다.

고수준 API는 API로 제공되지 않는 Redis 기능에 접근하는 데도 유용합니다.

저수준 API를 사용하여 구현한 명령은 네이티브 Redis 명령의 속도와 비슷한 속도로 실행되므로, 일반적으로 모듈 개발자는 저수준 API를 선호해야 합니다. 하지만 고수준 API를 사용해야 하는 사례도 분명히 있습니다. 예를 들어 데이터에 접근하는 것이 아니라 데이터를 처리하는 것이 병목인 경우가 많습니다.

또한 때로는 저수준 API를 사용하는 것이 고수준 API에 비해 더 어렵지 않다는 점에 유의하세요.

## Redis 명령 호출하기

Redis에 접근하는 고수준 API는 `RedisModule_Call()` 함수와, `Call()`이 반환한 응답 객체에 접근하는 데 필요한 함수로 이루어집니다.

`RedisModule_Call`은 함수에 인수로 전달하는 객체의 종류를 지정하는 데 사용하는 형식 지정자가 있는 특별한 호출 규약을 사용합니다.

Redis 명령은 명령 이름과 인수 목록만 사용하여 호출합니다.
하지만 명령을 호출할 때 인수는 null로 끝나는 C 문자열, 명령 구현의 `argv` 매개변수에서 받은 RedisModuleString 객체, 포인터와 길이가 있는 바이너리 안전 C 버퍼 등 다양한 종류의 문자열에서 올 수 있습니다.

예를 들어 첫 번째 인수(키)로 RedisModuleString 객체 포인터의 배열인 인수 벡터 `argv`에서 받은 문자열을, 두 번째 인수(증가분)로 숫자 "10"을 나타내는 C 문자열을 사용하여 [`INCRBY`](https://redis.io/docs/latest/commands/incrby/)를 호출하려면 다음 함수 호출을 사용합니다.

```
RedisModuleCallReply *reply;
reply = RedisModule_Call(ctx,"INCRBY","sc",argv[1],"10");
```

첫 번째 인수는 컨텍스트이고, 두 번째는 항상 명령 이름이 담긴 null로 끝나는 C 문자열입니다. 세 번째 인수는 각 문자가 뒤따르는 인수의 타입에 해당하는 형식 지정자입니다.
위의 경우 `"sc"`는 RedisModuleString 객체와 null로 끝나는 C 문자열을 의미합니다. 나머지 인수는 지정된 대로 두 개의 인수입니다. 실제로 `argv[1]`은 RedisModuleString이고 `"10"`은 null로 끝나는 C 문자열입니다.

다음은 형식 지정자의 전체 목록입니다.

- **c**: null로 끝나는 C 문자열 포인터입니다.
- **b**: C 버퍼이며, C 문자열 포인터와 `size_t` 길이의 두 인수가 필요합니다.
- **s**: `argv`에서 받거나 RedisModuleString 객체를 반환하는 다른 Redis 모듈 API가 반환한 RedisModuleString입니다.
- **l**: long long 정수입니다.
- **v**: RedisModuleString 객체의 배열입니다.
- **!**: 이 수정자는 명령을 복제본과 AOF에 복제하도록 함수에 알리기만 합니다. 인수 구문 분석의 관점에서는 무시됩니다.
- **A**: 이 수정자는 `!`가 주어졌을 때 AOF 전파를 억제하도록 알립니다. 명령은 복제본에만 전파됩니다.
- **R**: 이 수정자는 `!`가 주어졌을 때 복제본 전파를 억제하도록 알립니다. 명령은 활성화된 경우 AOF에만 전파됩니다.

함수는 성공하면 `RedisModuleCallReply` 객체를 반환하고, 오류가 발생하면 NULL을 반환합니다.

명령 이름이 유효하지 않거나, 형식 지정자가 인식되지 않는 문자를 사용하거나, 잘못된 수의 인수로 명령을 호출하면 NULL이 반환됩니다. 위의 경우 `errno` 변수는 `EINVAL`로 설정됩니다. 클러스터가 활성화된 인스턴스에서 대상 키가 로컬이 아닌 해시 슬롯에 관한 것일 때도 NULL이 반환됩니다. 이 경우 `errno`는 `EPERM`으로 설정됩니다.

## RedisModuleCallReply 객체 다루기

`RedisModuleCall`은 `RedisModule_CallReply*` 함수군을 사용하여 접근할 수 있는 응답 객체를 반환합니다.

응답의 타입(Redis 프로토콜이 지원하는 데이터 타입 중 하나에 해당)을 얻으려면 `RedisModule_CallReplyType()` 함수를 사용합니다.

```
reply = RedisModule_Call(ctx,"INCRBY","sc",argv[1],"10");
if (RedisModule_CallReplyType(reply) == REDISMODULE_REPLY_INTEGER) {
    long long myval = RedisModule_CallReplyInteger(reply);
    /* Do something with myval. */
}
```

유효한 응답 타입은 다음과 같습니다.

- `REDISMODULE_REPLY_STRING` 벌크 문자열 또는 상태 응답.
- `REDISMODULE_REPLY_ERROR` 오류.
- `REDISMODULE_REPLY_INTEGER` 부호 있는 64비트 정수.
- `REDISMODULE_REPLY_ARRAY` 응답의 배열.
- `REDISMODULE_REPLY_NULL` NULL 응답.

문자열, 오류, 배열에는 연결된 길이가 있습니다. 문자열과 오류의 경우 길이는 문자열의 길이에 해당합니다. 배열의 경우 길이는 요소의 수입니다. 응답 길이를 얻으려면 다음 함수를 사용합니다.

```
size_t reply_len = RedisModule_CallReplyLength(reply);
```

정수 응답의 값을 얻으려면 위 예제에서 이미 보여 드린 것처럼 다음 함수를 사용합니다.

```
long long reply_integer_val = RedisModule_CallReplyInteger(reply);
```

잘못된 타입의 응답 객체로 호출하면 위 함수는 항상 `LLONG_MIN`을 반환합니다.

배열 응답의 하위 요소에는 다음과 같이 접근합니다.

```
RedisModuleCallReply *subreply;
subreply = RedisModule_CallReplyArrayElement(reply,idx);
```

범위를 벗어난 요소에 접근하려고 하면 위 함수는 NULL을 반환합니다.

문자열과 오류(문자열과 비슷하지만 타입이 다름)에는 다음과 같은 방법으로 접근할 수 있으며, 결과 포인터에 절대 쓰지 않도록 해야 합니다(잘못 사용하려면 상당히 명시적이어야 하도록 `const` 포인터로 반환됩니다).

```
size_t len;
char *ptr = RedisModule_CallReplyStringPtr(reply,&len);
```

응답 타입이 문자열이나 오류가 아니면 NULL이 반환됩니다.

RedisCallReply 객체는 모듈 문자열 객체(RedisModuleString 타입)와 같지 않습니다. 하지만 때로는 모듈 문자열을 기대하는 API 함수에 문자열이나 정수 타입의 응답을 전달해야 할 수 있습니다.

이런 경우 저수준 API를 사용하는 것이 명령을 구현하는 더 간단한 방법인지 평가해 보거나, 다음 함수를 사용하여 문자열, 오류, 정수 타입의 호출 응답에서 새로운 문자열 객체를 만들 수 있습니다.

```
RedisModuleString *mystr = RedisModule_CreateStringFromCallReply(myreply);
```

응답이 올바른 타입이 아니면 NULL이 반환됩니다.
반환된 문자열 객체는 평소처럼 `RedisModule_FreeString()`으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다(해당 섹션 참고).

## 호출 응답 객체 해제하기

응답 객체는 `RedisModule_FreeCallReply`를 사용하여 해제해야 합니다. 배열의 경우 최상위 응답만 해제하면 되며 중첩된 응답은 해제하지 않아도 됩니다.
현재 모듈 구현은 실수로 중첩된 응답 객체를 해제하더라도 비정상 종료되지 않도록 보호 기능을 제공하지만, 이 기능이 영원히 여기에 있을 것이라고 보장되지 않으므로 API의 일부로 간주해서는 안 됩니다.

자동 메모리 관리(이 문서의 뒷부분에서 설명)를 사용하면 응답을 해제할 필요가 없습니다(하지만 가능한 한 빨리 메모리를 해제하고 싶다면 여전히 해제할 수 있습니다).

## Redis 명령에서 값 반환하기

일반 Redis 명령과 마찬가지로 모듈을 통해 구현한 새로운 명령은 호출자에게 값을 반환할 수 있어야 합니다. API는 이 목적을 위해 Redis 프로토콜의 일반적인 타입과, 그러한 타입을 요소로 하는 배열을 반환하는 함수 집합을 내보냅니다. 또한 어떤 오류 문자열과 코드로든 오류를 반환할 수 있습니다(오류 코드는 "BUSY the sever is busy" 오류 메시지의 "BUSY" 문자열처럼 오류 메시지의 첫 대문자들입니다).

클라이언트에 응답을 보내는 모든 함수의 이름은 `RedisModule_ReplyWith<something>`입니다.

오류를 반환하려면 다음을 사용하세요.

```
RedisModule_ReplyWithError(RedisModuleCtx *ctx, const char *err);
```

잘못된 타입의 키 오류를 위해 미리 정의된 오류 문자열이 있습니다.

```
REDISMODULE_ERRORMSG_WRONGTYPE
```

사용 예:

```
RedisModule_ReplyWithError(ctx,"ERR invalid arguments");
```

`long long`으로 응답하는 방법은 위 예제에서 이미 살펴보았습니다.

```
RedisModule_ReplyWithLongLong(ctx,12345);
```

바이너리 값이나 줄바꿈을 포함할 수 없는(따라서 "OK" 같은 작은 단어를 보내는 데 적합한) 단순 문자열로 응답하려면 다음을 사용합니다.

```
RedisModule_ReplyWithSimpleString(ctx,"OK");
```

두 가지 서로 다른 함수를 사용하여 바이너리 안전한 "벌크 문자열"로 응답할 수 있습니다.

```
int RedisModule_ReplyWithStringBuffer(RedisModuleCtx *ctx, const char *buf, size_t len);

int RedisModule_ReplyWithString(RedisModuleCtx *ctx, RedisModuleString *str);
```

첫 번째 함수는 C 포인터와 길이를 받습니다. 두 번째는 RedisModuleString 객체를 받습니다. 가지고 있는 소스 타입에 따라 둘 중 하나를 사용하세요.

배열로 응답하려면 배열 길이를 내보내는 함수를 사용한 다음, 배열의 요소 수만큼 위 함수를 호출하기만 하면 됩니다.

```
RedisModule_ReplyWithArray(ctx,2);
RedisModule_ReplyWithStringBuffer(ctx,"age",3);
RedisModule_ReplyWithLongLong(ctx,22);
```

중첩 배열을 반환하는 것은 쉽습니다. 중첩된 배열 요소는 `RedisModule_ReplyWithArray()`를 다시 호출하고, 이어서 하위 배열 요소를 내보내는 호출을 사용하기만 하면 됩니다.

## 동적 길이의 배열 반환하기

때로는 배열의 항목 수를 미리 알 수 없습니다. 예를 들어 주어진 숫자의 소인수를 출력하는 FACTOR 명령을 구현하는 Redis 모듈을 생각해 보세요. 숫자를 소인수 분해하고 소인수를 배열에 저장한 다음 나중에 명령 응답을 생성하는 대신, 길이를 알 수 없는 배열 응답을 시작하고 나중에 길이를 설정하는 것이 더 나은 해결책입니다. 이는 `RedisModule_ReplyWithArray()`에 특수 인수를 사용하여 수행합니다.

```
RedisModule_ReplyWithArray(ctx, REDISMODULE_POSTPONED_LEN);
```

위 호출은 배열 응답을 시작하므로, 다른 `ReplyWith` 호출을 사용하여 배열 항목을 생성할 수 있습니다. 마지막으로 길이를 설정하려면 다음 호출을 사용하세요.

```
RedisModule_ReplySetArrayLength(ctx, number_of_items);
```

FACTOR 명령의 경우 이는 다음과 비슷한 코드가 됩니다.

```
RedisModule_ReplyWithArray(ctx, REDISMODULE_POSTPONED_LEN);
number_of_factors = 0;
while(still_factors) {
    RedisModule_ReplyWithLongLong(ctx, some_factor);
    number_of_factors++;
}
RedisModule_ReplySetArrayLength(ctx, number_of_factors);
```

이 기능의 또 다른 일반적인 사용 사례는 어떤 컬렉션의 배열을 반복하면서 일종의 필터링을 통과한 것만 반환하는 것입니다.

지연된 응답을 사용하는 여러 개의 중첩 배열을 가질 수도 있습니다.
각 `SetArray()` 호출은 해당하는 가장 최근의 `ReplyWithArray()` 호출의 길이를 설정합니다.

```
RedisModule_ReplyWithArray(ctx, REDISMODULE_POSTPONED_LEN);
... generate 100 elements ...
RedisModule_ReplyWithArray(ctx, REDISMODULE_POSTPONED_LEN);
... generate 10 elements ...
RedisModule_ReplySetArrayLength(ctx, 10);
RedisModule_ReplySetArrayLength(ctx, 100);
```

이렇게 하면 마지막 요소로 10개 항목의 배열을 가진 100개 항목의 배열이 만들어집니다.

## 인수 개수와 타입 확인

명령은 인수의 수와 키의 타입이 올바른지 확인해야 하는 경우가 많습니다. 잘못된 인수 개수를 보고하기 위해 `RedisModule_WrongArity()`라는 특정 함수가 있습니다. 사용법은 간단합니다.

```
if (argc != 2) return RedisModule_WrongArity(ctx);
```

잘못된 타입을 확인하려면 키를 열고 타입을 확인합니다.

```
RedisModuleKey *key = RedisModule_OpenKey(ctx,argv[1],
    REDISMODULE_READ|REDISMODULE_WRITE);

int keytype = RedisModule_KeyType(key);
if (keytype != REDISMODULE_KEYTYPE_STRING &&
    keytype != REDISMODULE_KEYTYPE_EMPTY)
{
    RedisModule_CloseKey(key);
    return RedisModule_ReplyWithError(ctx,REDISMODULE_ERRORMSG_WRONGTYPE);
}
```

키가 예상한 타입이거나 비어 있는 경우 모두 명령을 계속 진행하려는 경우가 많다는 점에 유의하세요.

## 키에 대한 저수준 접근

키에 대한 저수준 접근을 사용하면 Redis가 내장 명령을 구현하기 위해 내부적으로 사용하는 것과 비슷한 속도로 키에 연결된 값 객체에 직접 작업을 수행할 수 있습니다.

키를 열면 키 포인터가 반환되며, 이 포인터를 다른 모든 저수준 API 호출에 사용하여 키 또는 연결된 값에 작업을 수행합니다.

API는 매우 빠르도록 만들어졌으므로 런타임 검사를 너무 많이 할 수 없습니다. 따라서 사용자는 따라야 할 특정 규칙을 알고 있어야 합니다.

- 최소 하나의 인스턴스가 쓰기용으로 열려 있는 상태에서 같은 키를 여러 번 여는 것은 정의되지 않은 동작이며 비정상 종료로 이어질 수 있습니다.
- 키가 열려 있는 동안에는 저수준 키 API를 통해서만 접근해야 합니다. 예를 들어 키를 연 다음 `RedisModule_Call()` API를 사용하여 같은 키에 DEL을 호출하면 비정상 종료됩니다. 하지만 키를 열고, 저수준 API로 일부 작업을 수행하고, 키를 닫은 다음, 다른 API를 사용하여 같은 키를 관리하고, 나중에 다시 열어 작업을 더 수행하는 것은 안전합니다.

키를 열려면 `RedisModule_OpenKey` 함수를 사용합니다. 이 함수는 키 포인터를 반환하며, 값에 접근하고 수정하기 위한 이후의 모든 호출에 이 포인터를 사용합니다.

```
RedisModuleKey *key;
key = RedisModule_OpenKey(ctx,argv[1],REDISMODULE_READ);
```

두 번째 인수는 키 이름이며 `RedisModuleString` 객체여야 합니다.
세 번째 인수는 모드로, `REDISMODULE_READ` 또는 `REDISMODULE_WRITE`입니다.
`|`를 사용하여 두 모드를 비트 OR하면 두 모드 모두로 키를 열 수 있습니다. 현재 쓰기용으로 연 키는 읽기용으로도 접근할 수 있지만, 이는 구현 세부 사항으로 간주해야 합니다. 정상적인 모듈에서는 올바른 모드를 사용해야 합니다.

키에 쓰려고 시도할 때 키가 만들어지므로 존재하지 않는 키를 쓰기용으로 열 수 있습니다. 하지만 읽기용으로만 키를 열 때는 키가 존재하지 않으면 `RedisModule_OpenKey`가 NULL을 반환합니다.

키 사용을 마치면 다음을 사용하여 닫을 수 있습니다.

```
RedisModule_CloseKey(key);
```

자동 메모리 관리가 활성화되어 있으면 키를 반드시 닫아야 하는 것은 아니라는 점에 유의하세요. 모듈 함수가 반환되면 Redis가 아직 열려 있는 모든 키를 닫아 줍니다.

## 키 타입 가져오기

키의 값을 얻으려면 `RedisModule_KeyType()` 함수를 사용하세요.

```
int keytype = RedisModule_KeyType(key);
```

이 함수는 다음 값 중 하나를 반환합니다.

```
REDISMODULE_KEYTYPE_EMPTY
REDISMODULE_KEYTYPE_STRING
REDISMODULE_KEYTYPE_LIST
REDISMODULE_KEYTYPE_HASH
REDISMODULE_KEYTYPE_SET
REDISMODULE_KEYTYPE_ZSET
```

위의 값은 일반적인 Redis 키 타입에 빈 타입을 추가한 것입니다. 빈 타입은 키 포인터가 아직 존재하지 않는 빈 키와 연결되어 있음을 알립니다.

## 새로운 키 만들기

새로운 키를 만들려면 쓰기용으로 연 다음 키 쓰기 함수 중 하나를 사용하여 키에 쓰세요. 예:

```
RedisModuleKey *key;
key = RedisModule_OpenKey(ctx,argv[1],REDISMODULE_WRITE);
if (RedisModule_KeyType(key) == REDISMODULE_KEYTYPE_EMPTY) {
    RedisModule_StringSet(key,argv[2]);
}
```

## 키 삭제하기

다음을 사용하기만 하면 됩니다.

```
RedisModule_DeleteKey(key);
```

키가 쓰기용으로 열려 있지 않으면 함수는 `REDISMODULE_ERR`를 반환합니다.
키가 삭제된 후에는 새로운 키 명령의 대상이 될 수 있도록 설정된다는 점에 유의하세요. 예를 들어 `RedisModule_KeyType()`은 빈 키라고 반환하며, 키에 쓰면 새로운 키가 만들어집니다. 이때 (사용한 API에 따라) 다른 타입일 수도 있습니다.

## 키 만료(TTL) 관리하기

키 만료를 제어하기 위해, 키에 연결된 TTL(time to live)을 설정, 수정, 조회, 해제할 수 있는 두 가지 함수가 제공됩니다.

한 함수는 열린 키의 현재 만료 시간을 조회하는 데 사용됩니다.

```
mstime_t RedisModule_GetExpire(RedisModuleKey *key);
```

함수는 키의 TTL을 밀리초 단위로 반환하거나, 키에 연결된 만료 시간이 없거나 키가 아예 존재하지 않음을 알리는 특수 값인 `REDISMODULE_NO_EXPIRE`를 반환합니다(키 타입이 `REDISMODULE_KEYTYPE_EMPTY`인지 확인하여 두 경우를 구별할 수 있습니다).

키의 만료 시간을 변경하려면 대신 다음 함수를 사용합니다.

```
int RedisModule_SetExpire(RedisModuleKey *key, mstime_t expire);
```

존재하지 않는 키에 대해 호출하면 `REDISMODULE_ERR`가 반환됩니다. 이 함수는 존재하는 열린 키에만 만료 시간을 연결할 수 있기 때문입니다(존재하지 않는 열린 키는 데이터 타입별 쓰기 작업으로 새로운 값을 만드는 데만 유용합니다).

여기서도 `expire` 시간은 밀리초 단위로 지정합니다. 키에 현재 만료 시간이 없으면 새로운 만료 시간이 설정됩니다. 키에 이미 만료 시간이 있으면 새 값으로 바뀝니다.

키에 만료 시간이 있고 특수 값 `REDISMODULE_NO_EXPIRE`를 새로운 만료 시간으로 사용하면, Redis [`PERSIST`](https://redis.io/docs/latest/commands/persist/) 명령과 비슷하게 만료 시간이 제거됩니다. 키가 이미 영속적이었다면 아무 작업도 수행되지 않습니다.

## 값의 길이 얻기

열린 키에 연결된 값의 길이를 가져오는 단일 함수가 있습니다. 반환되는 길이는 값에 따라 다르며, 문자열의 경우 문자열 길이이고, 집계 데이터 타입의 경우 요소의 수(리스트, 세트, 정렬된 세트, 해시에 있는 요소의 수)입니다.

```
size_t len = RedisModule_ValueLength(key);
```

키가 존재하지 않으면 함수는 0을 반환합니다.

## 문자열 타입 API

Redis [`SET`](https://redis.io/docs/latest/commands/set/) 명령처럼 새로운 문자열 값을 설정하려면 다음을 사용합니다.

```
int RedisModule_StringSet(RedisModuleKey *key, RedisModuleString *str);
```

이 함수는 Redis [`SET`](https://redis.io/docs/latest/commands/set/) 명령 자체와 똑같이 동작합니다. 즉, (어떤 타입이든) 이전 값이 있으면 삭제됩니다.

기존 문자열 값에 접근할 때는 속도를 위해 DMA(직접 메모리 접근)를 사용합니다. API는 포인터와 길이를 반환하므로, 문자열에 직접 접근하고 필요하면 수정할 수 있습니다.

```
size_t len, j;
char *myptr = RedisModule_StringDMA(key,&len,REDISMODULE_WRITE);
for (j = 0; j < len; j++) myptr[j] = 'A';
```

위 예제에서는 문자열에 직접 씁니다. 쓰려면 반드시 `WRITE` 모드를 요청해야 한다는 점에 유의하세요.

DMA 포인터는 DMA 호출 후 포인터를 사용하기 전에 키에 다른 작업을 수행하지 않은 경우에만 유효합니다.

문자열을 직접 조작하려고 할 때 크기도 변경해야 하는 경우가 있습니다. 이를 위해 `RedisModule_StringTruncate` 함수를 사용합니다. 예:

```
RedisModule_StringTruncate(mykey,1024);
```

이 함수는 필요에 따라 문자열을 자르거나 늘리며, 이전 길이가 요청한 새 길이보다 작으면 0 바이트로 채웁니다.
`key`가 열린 빈 키에 연결되어 있어 문자열이 존재하지 않으면 문자열 값이 만들어져 키에 연결됩니다.

`StringTruncate()`를 호출할 때마다 이전 DMA 포인터가 유효하지 않을 수 있으므로 DMA 포인터를 다시 얻어야 한다는 점에 유의하세요.

## 리스트 타입 API

리스트 값에 값을 푸시하고 팝할 수 있습니다.

```
int RedisModule_ListPush(RedisModuleKey *key, int where, RedisModuleString *ele);
RedisModuleString *RedisModule_ListPop(RedisModuleKey *key, int where);
```

두 API 모두에서 `where` 인수는 다음 매크로를 사용하여 꼬리에서 푸시하거나 팝할지, 머리에서 할지를 지정합니다.

```
REDISMODULE_LIST_HEAD
REDISMODULE_LIST_TAIL
```

`RedisModule_ListPop()`이 반환한 요소는 `RedisModule_CreateString()`으로 만든 문자열과 같으며, `RedisModule_FreeString()`으로 해제하거나 자동 메모리 관리를 활성화하여 해제해야 합니다.

## 세트 타입 API

작업이 진행 중입니다.

## 정렬된 세트 타입 API

문서가 없습니다. 다음 함수에 대해서는 `module.c` 안의 상단 주석을 참고하세요.

- `RedisModule_ZsetAdd`
- `RedisModule_ZsetIncrby`
- `RedisModule_ZsetScore`
- `RedisModule_ZsetRem`

그리고 정렬된 세트 반복자의 경우 다음과 같습니다.

- `RedisModule_ZsetRangeStop`
- `RedisModule_ZsetFirstInScoreRange`
- `RedisModule_ZsetLastInScoreRange`
- `RedisModule_ZsetFirstInLexRange`
- `RedisModule_ZsetLastInLexRange`
- `RedisModule_ZsetRangeCurrentElement`
- `RedisModule_ZsetRangeNext`
- `RedisModule_ZsetRangePrev`
- `RedisModule_ZsetRangeEndReached`

## 해시 타입 API

문서가 없습니다. 다음 함수에 대해서는 `module.c` 안의 상단 주석을 참고하세요.

- `RedisModule_HashSet`
- `RedisModule_HashGet`

## 집계된 값 반복하기

작업이 진행 중입니다.

## 명령 복제하기

복제된 Redis 인스턴스의 맥락에서, 또는 영속성을 위해 AOF 파일을 사용하면서 모듈 명령을 일반 Redis 명령과 똑같이 사용하려면, 모듈 명령이 복제를 일관된 방식으로 처리하는 것이 중요합니다.

고수준 API를 사용하여 명령을 호출할 때, 다음 예제처럼 `RedisModule_Call()`의 형식 문자열에 "!" 수정자를 사용하면 복제가 자동으로 이루어집니다.

```
reply = RedisModule_Call(ctx,"INCRBY","!sc",argv[1],"10");
```

보시다시피 형식 지정자는 `"!sc"`입니다. 느낌표는 형식 지정자로 구문 분석되지 않지만, 내부적으로 명령에 "반드시 복제해야 함" 플래그를 지정합니다.

위 프로그래밍 방식을 사용하면 문제가 없습니다.
하지만 때로는 상황이 그보다 더 복잡하며 저수준 API를 사용하기도 합니다. 이 경우 명령 실행에 부작용이 없고 항상 일관되게 같은 작업을 수행한다면, 사용자가 실행한 그대로 명령을 복제할 수 있습니다. 이렇게 하려면 다음 함수를 호출하기만 하면 됩니다.

```
RedisModule_ReplicateVerbatim(ctx);
```

위 API를 사용할 때는 다른 복제 함수를 사용하지 않아야 합니다. 잘 섞인다는 보장이 없기 때문입니다.

하지만 이것이 유일한 옵션은 아닙니다. `RedisModule_Call()`과 비슷하지만 명령을 호출하는 대신 AOF / 복제본 스트림으로 보내는 API를 사용하여, 명령 실행의 효과로 복제할 명령을 Redis에 정확히 알려 줄 수도 있습니다. 예:

```
RedisModule_Replicate(ctx,"INCRBY","cl","foo",my_increment);
```

`RedisModule_Replicate`를 여러 번 호출할 수 있으며, 호출할 때마다 명령을 내보냅니다. 내보낸 모든 시퀀스는 `MULTI/EXEC` 트랜잭션으로 감싸이므로, AOF와 복제 효과는 단일 명령을 실행하는 것과 같습니다.

Redis 버전 7.0 이전에는 두 가지 형태의 복제를 섞으려는 경우(더 간단한 접근 방식이 있다면 반드시 좋은 생각은 아닙니다) `Call()` 복제와 `Replicate()` 복제에 규칙이 있다는 점에 유의하세요. `Call()`로 복제된 명령은 항상 최종 `MULTI/EXEC` 블록에서 먼저 내보내지고, `Replicate()`로 내보낸 모든 명령은 그 뒤에 옵니다.

## 자동 메모리 관리

일반적으로 C 언어로 프로그램을 작성할 때 프로그래머는 메모리를 수동으로 관리해야 합니다. 이것이 Redis 모듈 API에 문자열을 해제하고, 열린 키를 닫고, 응답을 해제하는 등의 함수가 있는 이유입니다.

하지만 명령은 격리된 환경에서 엄격한 API 집합으로 실행되므로, Redis는 약간의 성능을 대가로(대부분의 경우 매우 낮은 비용으로) 모듈에 자동 메모리 관리를 제공할 수 있습니다.

자동 메모리 관리가 활성화되면 다음과 같습니다.

1. 열린 키를 닫을 필요가 없습니다.
2. 응답을 해제할 필요가 없습니다.
3. RedisModuleString 객체를 해제할 필요가 없습니다.

하지만 원한다면 여전히 직접 할 수 있습니다. 예를 들어 자동 메모리 관리가 활성화되어 있더라도, 많은 문자열을 할당하는 루프 안에서는 더 이상 사용하지 않는 문자열을 해제하고 싶을 수 있습니다.

자동 메모리 관리를 활성화하려면 명령 구현을 시작할 때 다음 함수를 호출하기만 하면 됩니다.

```
RedisModule_AutoMemory(ctx);
```

보통은 자동 메모리 관리를 사용하는 것이 좋지만, 숙련된 C 프로그래머는 약간의 속도와 메모리 사용량 이점을 얻기 위해 사용하지 않을 수 있습니다.

## 모듈에서 메모리 할당하기

일반 C 프로그램은 `malloc()`과 `free()`를 사용하여 메모리를 동적으로 할당하고 해제합니다. Redis 모듈에서 malloc을 사용하는 것이 기술적으로 금지되어 있지는 않지만, `malloc`, `free`, `realloc`, `strdup`을 정확히 대체하는 Redis 모듈 전용 함수를 사용하는 것이 훨씬 더 좋습니다. 이러한 함수는 다음과 같습니다.

```
void *RedisModule_Alloc(size_t bytes);
void* RedisModule_Realloc(void *ptr, size_t bytes);
void RedisModule_Free(void *ptr);
void RedisModule_Calloc(size_t nmemb, size_t size);
char *RedisModule_Strdup(const char *str);
```

이 함수들은 동등한 `libc` 호출과 똑같이 동작하지만 Redis가 사용하는 것과 같은 할당자를 사용합니다. 이러한 함수를 사용하여 할당한 메모리는 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령의 메모리 섹션에 보고되고, `maxmemory` 정책을 적용할 때 계산에 포함되며, 전반적으로 Redis 실행 파일의 일급 시민입니다. 반대로 libc `malloc()`으로 모듈 안에서 할당한 메모리는 Redis에 보이지 않습니다.

메모리를 할당하는 데 모듈 함수를 사용하는 또 다른 이유는, 모듈 안에서 네이티브 데이터 타입을 만들 때 RDB 로드 함수가 (RDB 파일에서) 역직렬화한 문자열을 `RedisModule_Alloc()` 할당으로 직접 반환할 수 있다는 것입니다. 따라서 로드한 후 데이터 구조에 복사할 필요 없이 데이터 구조를 채우는 데 직접 사용할 수 있습니다.

## 풀 할당자

명령을 구현할 때, 명령 실행이 끝나면 유지되지 않고 단지 명령 자체를 실행하는 데만 쓰이는 작은 할당을 많이 수행해야 하는 경우가 있습니다.

이 작업은 Redis 풀 할당자를 사용하여 더 쉽게 수행할 수 있습니다.

```
void *RedisModule_PoolAlloc(RedisModuleCtx *ctx, size_t bytes);
```

이 함수는 `malloc()`과 비슷하게 동작하며, `bytes`보다 크거나 같은 다음 2의 거듭제곱에 정렬된 메모리를 반환합니다(최대 정렬은 8바이트). 하지만 메모리를 블록 단위로 할당하므로 할당의 오버헤드가 작으며, 더 중요한 것은 명령이 반환될 때 할당된 메모리가 자동으로 해제된다는 점입니다.

따라서 일반적으로 수명이 짧은 할당은 풀 할당자를 사용하기에 좋은 후보입니다.

## Redis 클러스터와 호환되는 명령 작성하기

문서가 없습니다. `module.c` 안의 다음 함수를 확인하세요.

```
RedisModule_IsKeysPositionRequest(ctx);
RedisModule_KeyAtPos(ctx,pos);
```
