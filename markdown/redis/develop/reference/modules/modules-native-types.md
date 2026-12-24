<!-- 원문: https://redis.io/docs/latest/develop/reference/modules/modules-native-types/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 네이티브 타입용 모듈 API

Redis 모듈에서 네이티브 타입을 사용하는 방법

Redis 모듈은 Redis 명령을 호출하여 고수준에서, 그리고 데이터 구조를 직접 조작하여 저수준에서 모두 Redis 내장 데이터 구조에 접근할 수 있습니다.

이러한 기능을 사용하여 기존 Redis 데이터 구조 위에 새로운 추상화를 만들거나, 문자열 DMA를 사용하여 모듈 데이터 구조를 Redis 문자열로 인코딩하면, 새로운 데이터 타입을 내보내는 것처럼 *느껴지는* 모듈을 만들 수 있습니다. 하지만 더 복잡한 문제의 경우 이것만으로는 충분하지 않으며, 모듈 안에 새로운 데이터 구조를 구현해야 합니다.

네이티브 Redis 데이터 구조처럼 느껴지는 새로운 데이터 구조를 구현하는 Redis 모듈의 기능을 **네이티브 타입 지원**이라고 합니다. 이 문서는 새로운 데이터 구조를 만들고 RDB 파일의 직렬화, AOF의 재작성 과정, [`TYPE`](https://redis.io/docs/latest/commands/type/) 명령을 통한 타입 보고 등을 처리하기 위해 Redis 모듈 시스템이 내보내는 API를 설명합니다.

## 네이티브 타입 개요

네이티브 타입을 내보내는 모듈은 다음과 같은 주요 부분으로 구성됩니다.

- 어떤 종류의 새로운 데이터 구조와, 그 새로운 데이터 구조에서 작동하는 명령의 구현.
- RDB 저장, RDB 로드, AOF 재작성, 키에 연결된 값의 해제, `DEBUG DIGEST` 명령에 사용할 값 다이제스트(해시)의 계산을 처리하는 콜백 집합.
- 각 모듈 네이티브 데이터 타입에 고유한 9자 이름.
- 모듈이 RDB 파일에서 이전 표현을 로드할 수 있도록, 모듈별 데이터 버전을 RDB 파일에 영속화하는 데 사용하는 인코딩 버전.

RDB 로드, 저장, AOF 재작성을 처리하는 것은 언뜻 복잡해 보일 수 있지만, 모듈 API는 사용자가 읽기/쓰기 오류를 처리할 필요 없이 이 모든 것을 처리하는 매우 고수준의 함수를 제공합니다. 따라서 실질적으로 Redis용 새로운 데이터 구조를 작성하는 것은 간단한 작업입니다.

Redis 배포판 안의 `/modules/hellotype.c` 파일에서 네이티브 타입 구현의 **매우 이해하기 쉬우면서도** 완전한 예제를 볼 수 있습니다.
실제로 어떻게 적용되는지 보려면 이 예제 구현을 살펴보면서 문서를 읽는 것이 좋습니다.

## 새로운 데이터 타입 등록하기

새로운 네이티브 타입을 Redis 코어에 등록하려면, 모듈은 데이터 타입에 대한 참조를 담을 전역 변수를 선언해야 합니다.
데이터 타입을 등록하는 API는 전역 변수에 저장될 데이터 타입 참조를 반환합니다.

```
static RedisModuleType *MyType;
#define MYTYPE_ENCODING_VERSION 0

int RedisModule_OnLoad(RedisModuleCtx *ctx) {
RedisModuleTypeMethods tm = {
    .version = REDISMODULE_TYPE_METHOD_VERSION,
    .rdb_load = MyTypeRDBLoad,
    .rdb_save = MyTypeRDBSave,
    .aof_rewrite = MyTypeAOFRewrite,
    .free = MyTypeFree
};

    MyType = RedisModule_CreateDataType(ctx, "MyType-AZ",
    MYTYPE_ENCODING_VERSION, &tm);
    if (MyType == NULL) return REDISMODULE_ERR;
}
```

위 예제에서 볼 수 있듯이 새로운 타입을 등록하려면 API 호출이 하나만 필요합니다. 하지만 여러 함수 포인터가 인수로 전달됩니다. 일부는 선택 사항이고 일부는 필수입니다. 위의 메서드 집합은 *반드시* 전달해야 하지만, `.digest`와 `.mem_usage`는 선택 사항이며 현재 모듈 내부에서 실제로 지원되지 않으므로 지금은 무시해도 됩니다.

`ctx` 인수는 `OnLoad` 함수에서 받는 컨텍스트입니다.
타입 `name`은 `A-Z`, `a-z`, `0-9`와 밑줄 `_` 및 빼기 `-` 문자를 포함하는 문자 집합으로 된 9자 이름입니다.

**이 이름은** Redis 생태계의 각 데이터 타입에 대해 **고유해야 한다**는 점에 유의하세요. 따라서 창의력을 발휘하고, 합리적이라면 소문자와 대문자를 모두 사용하고, 타입 이름과 모듈 작성자의 이름을 섞는 관례를 사용하여 고유한 9자 이름을 만드세요.

**참고:** 이름이 정확히 9자인 것이 매우 중요합니다. 그렇지 않으면 타입 등록이 실패합니다. 이유를 이해하려면 계속 읽어 보세요.

예를 들어 *b-tree* 데이터 구조를 만들고 있고 이름이 *antirez*라면 타입을 **btree1-az**라고 부를 것입니다. 64비트 정수로 변환된 이름은 타입을 저장할 때 RDB 파일 안에 저장되며, RDB 데이터를 로드할 때 어떤 모듈이 데이터를 로드할 수 있는지 확인하는 데 사용됩니다. Redis가 일치하는 모듈을 찾지 못하면, 데이터를 로드하는 데 어떤 모듈이 없는지에 대한 단서를 사용자에게 제공하기 위해 정수를 다시 이름으로 변환합니다.

타입 이름은 등록된 타입을 담고 있는 키로 [`TYPE`](https://redis.io/docs/latest/commands/type/) 명령을 호출할 때의 응답으로도 사용됩니다.

`encver` 인수는 모듈이 RDB 파일 안에 데이터를 저장하는 데 사용하는 인코딩 버전입니다. 예를 들어 인코딩 버전 0으로 시작할 수 있지만, 나중에 모듈의 버전 2.0을 릴리스할 때 인코딩을 더 나은 것으로 전환할 수 있습니다. 새로운 모듈은 인코딩 버전 1로 등록되므로, 새로운 RDB 파일을 저장할 때 새 버전이 디스크에 저장됩니다. 하지만 RDB 파일을 로드할 때는 다른 인코딩 버전의 데이터가 발견되더라도 모듈의 `rdb_load` 메서드가 호출되므로(그리고 인코딩 버전이 `rdb_load`에 인수로 전달되므로), 모듈은 여전히 오래된 RDB 파일을 로드할 수 있습니다.

마지막 인수는 타입 메서드를 등록 함수에 전달하는 데 사용하는 구조체입니다. `rdb_load`, `rdb_save`, `aof_rewrite`, `digest`, `free`, `mem_usage`는 모두 다음과 같은 프로토타입과 용도를 가진 콜백입니다.

```
typedef void *(*RedisModuleTypeLoadFunc)(RedisModuleIO *rdb, int encver);
typedef void (*RedisModuleTypeSaveFunc)(RedisModuleIO *rdb, void *value);
typedef void (*RedisModuleTypeRewriteFunc)(RedisModuleIO *aof, RedisModuleString *key, void *value);
typedef size_t (*RedisModuleTypeMemUsageFunc)(void *value);
typedef void (*RedisModuleTypeDigestFunc)(RedisModuleDigest *digest, void *value);
typedef void (*RedisModuleTypeFreeFunc)(void *value);
```

- `rdb_load`는 RDB 파일에서 데이터를 로드할 때 호출됩니다. `rdb_save`가 생성하는 것과 같은 형식으로 데이터를 로드합니다.
- `rdb_save`는 RDB 파일에 데이터를 저장할 때 호출됩니다.
- `aof_rewrite`는 AOF가 재작성되고 있고, 모듈이 주어진 키의 내용을 다시 만드는 명령 시퀀스가 무엇인지 Redis에 알려야 할 때 호출됩니다.
- `digest`는 `DEBUG DIGEST`가 실행되고 이 모듈 타입을 담고 있는 키가 발견될 때 호출됩니다. 현재는 아직 구현되지 않았으므로 함수를 비워 둘 수 있습니다.
- `mem_usage`는 [`MEMORY`](https://redis.io/docs/latest/commands/memory/) 명령이 특정 키가 소비하는 총 메모리를 요청할 때 호출되며, 모듈 값이 사용하는 바이트 수를 얻는 데 사용됩니다.
- `free`는 모듈 네이티브 타입이 있는 키가 [`DEL`](https://redis.io/docs/latest/commands/del/)이나 다른 방법으로 삭제될 때, 모듈이 그러한 값에 연결된 메모리를 회수할 수 있도록 호출됩니다.

### 모듈 타입에 9자 이름이 필요한 이유

Redis가 RDB 파일에 영속화할 때 모듈별 데이터 타입도 영속화해야 합니다. RDB 파일은 다음과 같은 키-값 쌍의 시퀀스입니다.

```
[1 byte type] [key] [a type specific value]
```

1바이트 타입은 문자열, 리스트, 세트 등을 식별합니다. 모듈 데이터의 경우 `module data`라는 특수 값으로 설정되지만, 당연히 이것만으로는 충분하지 않습니다. 특정 값을 로드하고 처리할 수 있는 특정 모듈 타입과 연결하는 데 필요한 정보가 필요합니다.

따라서 모듈에 대한 `type specific value`를 저장할 때 앞에 64비트 정수를 붙입니다. 64비트는 해당 특정 타입을 처리할 수 있는 모듈을 조회하는 데 필요한 정보를 저장하기에 충분히 크지만, 최종 RDB 파일을 너무 크게 만들지 않고 RDB 안에 저장하는 각 모듈 값 앞에 붙일 수 있을 만큼 짧습니다. 동시에 값 앞에 64비트 *서명*을 붙이는 이 해결책은 RDB 헤더에 모듈별 타입 목록을 정의하는 것과 같은 이상한 작업을 할 필요가 없습니다. 모든 것이 아주 간단합니다.

그렇다면 주어진 모듈을 안정적으로 식별하기 위해 64비트에 무엇을 저장할 수 있을까요? 64개 기호로 된 문자 집합을 만들면 6비트 문자 9개를 쉽게 저장할 수 있고, 10비트가 남습니다. 이 비트는 타입의 *인코딩 버전*을 저장하는 데 사용되므로, 같은 타입이 앞으로 발전하여 RDB 파일을 위한 더 효율적이거나 업데이트된 다른 직렬화 형식을 제공할 수 있습니다.

따라서 각 모듈 값 앞에 저장되는 64비트 접두사는 다음과 같습니다.

```
6|6|6|6|6|6|6|6|6|10
```

처음 9개 요소는 6비트 문자이고, 마지막 10비트는 인코딩 버전입니다.

RDB 파일을 다시 로드할 때는 64비트 값을 읽고, 마지막 10비트를 마스킹하고, 모듈 타입 캐시에서 일치하는 모듈을 검색합니다.
일치하는 모듈이 발견되면 10비트 인코딩 버전을 인수로 하여 RDB 파일 값을 로드하는 메서드가 호출됩니다. 따라서 모듈은 여러 버전을 지원할 수 있는 경우 어떤 버전의 데이터 레이아웃을 로드해야 하는지 알 수 있습니다.

이 모든 것에서 흥미로운 점은, 이 서명을 가진 로드된 모듈이 없어서 모듈 타입을 확인할 수 없는 경우 64비트 값을 다시 9자 이름으로 변환하여 모듈 타입 이름이 포함된 오류를 사용자에게 출력할 수 있다는 것입니다! 따라서 사용자는 무엇이 잘못되었는지 즉시 알 수 있습니다.

### 키 설정하기와 가져오기

`RedisModule_OnLoad()` 함수에서 새로운 데이터 타입을 등록한 후에는 네이티브 타입을 값으로 가지는 Redis 키를 설정할 수도 있어야 합니다.

이는 일반적으로 키에 데이터를 쓰는 명령의 맥락에서 발생합니다.
네이티브 타입 API를 사용하면 키에 모듈 네이티브 데이터 타입을 설정하고 가져올 수 있으며, 주어진 키가 이미 특정 데이터 타입의 값에 연결되어 있는지 테스트할 수 있습니다.

API는 이를 처리하기 위해 일반적인 모듈 `RedisModule_OpenKey()` 저수준 키 접근 인터페이스를 사용합니다. 다음은 네이티브 타입의 비공개 데이터 구조를 Redis 키에 설정하는 예입니다.

```
RedisModuleKey *key = RedisModule_OpenKey(ctx,keyname,REDISMODULE_WRITE);
struct some_private_struct *data = createMyDataStructure();
RedisModule_ModuleTypeSetValue(key,MyType,data);
```

`RedisModule_ModuleTypeSetValue()` 함수는 쓰기용으로 열린 키 핸들과 함께 사용되며 세 개의 인수를 받습니다. 키 핸들, 타입 등록 중에 얻은 네이티브 타입에 대한 참조, 마지막으로 모듈 네이티브 타입을 구현하는 비공개 데이터가 담긴 `void*` 포인터입니다.

Redis는 데이터에 무엇이 들어 있는지 전혀 알지 못한다는 점에 유의하세요. 타입에 대한 작업을 수행하기 위해 메서드 등록 중에 제공한 콜백을 호출할 뿐입니다.

마찬가지로 다음 함수를 사용하여 키에서 비공개 데이터를 가져올 수 있습니다.

```
struct some_private_struct *data;
data = RedisModule_ModuleTypeGetValue(key);
```

키가 네이티브 타입을 값으로 가지고 있는지 테스트할 수도 있습니다.

```
if (RedisModule_ModuleTypeGetType(key) == MyType) {
    /* ... do something ... */
}
```

하지만 호출이 올바르게 동작하려면 키가 비어 있는지, 올바른 종류의 값을 포함하는지 등을 확인해야 합니다. 따라서 네이티브 타입에 쓰는 명령을 구현하는 관용적인 코드는 다음과 같습니다.

```
RedisModuleKey *key = RedisModule_OpenKey(ctx,argv[1],
    REDISMODULE_READ|REDISMODULE_WRITE);
int type = RedisModule_KeyType(key);
if (type != REDISMODULE_KEYTYPE_EMPTY &&
    RedisModule_ModuleTypeGetType(key) != MyType)
{
    return RedisModule_ReplyWithError(ctx,REDISMODULE_ERRORMSG_WRONGTYPE);
}
```

그런 다음 키가 잘못된 타입이 아님을 성공적으로 확인했고 키에 쓰려고 한다면, 보통 키가 비어 있으면 새로운 데이터 구조를 만들고, 이미 값이 있으면 키에 연결된 값에 대한 참조를 가져옵니다.

```
/* Create an empty value object if the key is currently empty. */
struct some_private_struct *data;
if (type == REDISMODULE_KEYTYPE_EMPTY) {
    data = createMyDataStructure();
    RedisModule_ModuleTypeSetValue(key,MyTyke,data);
} else {
    data = RedisModule_ModuleTypeGetValue(key);
}
/* Do something with 'data'... */
```

### free 메서드

이미 언급했듯이 Redis가 네이티브 타입 값을 담고 있는 키를 해제해야 할 때, 메모리를 해제하려면 모듈의 도움이 필요합니다. 이것이 타입 등록 중에 `free` 콜백을 전달하는 이유입니다.

```
typedef void (*RedisModuleTypeFreeFunc)(void *value);
```

데이터 구조가 단일 할당으로 구성되어 있다고 가정하면, free 메서드의 간단한 구현은 다음과 같을 수 있습니다.

```
void MyTypeFreeCallback(void *value) {
    RedisModule_Free(value);
}
```

하지만 더 현실적인 구현은 void 포인터를 어떤 구조체로 캐스팅하고 값을 구성하는 모든 리소스를 해제하여, 더 복잡한 메모리 회수를 수행하는 함수를 호출합니다.

### RDB 로드 및 저장 메서드

RDB 저장 및 로드 콜백은 디스크에 데이터 타입의 표현을 만들고 다시 로드해야 합니다. Redis는 RDB 파일 안에 다음 타입을 자동으로 저장할 수 있는 고수준 API를 제공합니다.

- 부호 없는 64비트 정수.
- 부호 있는 64비트 정수.
- Double.
- 문자열.

위의 기본 타입을 사용하여 실행 가능한 표현을 찾는 것은 모듈의 몫입니다. 하지만 정수와 double 값은 아키텍처와 *엔디언*에 구애받지 않는 방식으로 저장되고 로드되는 반면, 예를 들어 원시 문자열 저장 API를 사용하여 디스크에 구조체를 저장하는 경우에는 이러한 세부 사항을 직접 처리해야 한다는 점에 유의하세요.

다음은 RDB 저장 및 로드를 수행하는 함수 목록입니다.

```
void RedisModule_SaveUnsigned(RedisModuleIO *io, uint64_t value);
uint64_t RedisModule_LoadUnsigned(RedisModuleIO *io);
void RedisModule_SaveSigned(RedisModuleIO *io, int64_t value);
int64_t RedisModule_LoadSigned(RedisModuleIO *io);
void RedisModule_SaveString(RedisModuleIO *io, RedisModuleString *s);
void RedisModule_SaveStringBuffer(RedisModuleIO *io, const char *str, size_t len);
RedisModuleString *RedisModule_LoadString(RedisModuleIO *io);
char *RedisModule_LoadStringBuffer(RedisModuleIO *io, size_t *lenptr);
void RedisModule_SaveDouble(RedisModuleIO *io, double value);
double RedisModule_LoadDouble(RedisModuleIO *io);
```

이 함수들은 모듈의 오류 검사가 필요하지 않으며, 모듈은 항상 호출이 성공한다고 가정할 수 있습니다.

예를 들어 다음 구조를 가진 double 값의 배열을 구현하는 네이티브 타입이 있다고 상상해 보세요.

```
struct double_array {
    size_t count;
    double *values;
};
```

`rdb_save` 메서드는 다음과 같을 수 있습니다.

```
void DoubleArrayRDBSave(RedisModuleIO *io, void *ptr) {
    struct dobule_array *da = ptr;
    RedisModule_SaveUnsigned(io,da->count);
    for (size_t j = 0; j < da->count; j++)
        RedisModule_SaveDouble(io,da->values[j]);
}
```

요소의 수를 저장하고 이어서 각 double 값을 저장했습니다. 따라서 나중에 `rdb_load` 메서드에서 구조를 로드해야 할 때는 다음과 같이 합니다.

```
void *DoubleArrayRDBLoad(RedisModuleIO *io, int encver) {
    if (encver != DOUBLE_ARRAY_ENC_VER) {
        /* We should actually log an error here, or try to implement
           the ability to load older versions of our data structure. */
        return NULL;
    }

    struct double_array *da;
    da = RedisModule_Alloc(sizeof(*da));
    da->count = RedisModule_LoadUnsigned(io);
    da->values = RedisModule_Alloc(da->count * sizeof(double));
    for (size_t j = 0; j < da->count; j++)
        da->values[j] = RedisModule_LoadDouble(io);
    return da;
}
```

로드 콜백은 RDB 파일에 저장한 데이터로 데이터 구조를 재구성할 뿐입니다.

디스크에 쓰고 읽는 API에는 오류 처리가 없지만, 읽은 내용이 올바르지 않아 보이는 경우 로드 콜백은 오류로 NULL을 반환할 수 있다는 점에 유의하세요. 이 경우 Redis는 패닉 상태가 됩니다.

### AOF 재작성

```
void RedisModule_EmitAOF(RedisModuleIO *io, const char *cmdname, const char *fmt, ...);
```

### 메모리 할당하기

모듈 데이터 타입은 네이티브 데이터 구조를 구현하는 데 사용하는 힙 메모리를 할당, 재할당, 해제하기 위해 `RedisModule_Alloc()` 함수군을 사용하도록 노력해야 합니다(자세한 내용은 다른 Redis 모듈 문서 참고).

이는 Redis가 모듈이 사용하는 메모리를 계산에 포함할 수 있게 하는 데 유용할 뿐만 아니라 다음과 같은 장점도 있습니다.

- Redis는 `jemalloc` 할당자를 사용하며, 이는 libc 할당자를 사용할 때 발생할 수 있는 조각화 문제를 흔히 방지합니다.
- RDB 파일에서 문자열을 로드할 때 네이티브 타입 API는 `RedisModule_Alloc()`으로 직접 할당된 문자열을 반환할 수 있으므로, 모듈은 데이터의 불필요한 복사를 피하면서 이 메모리를 데이터 구조 표현에 직접 연결할 수 있습니다.

데이터 구조를 구현하는 외부 라이브러리를 사용하더라도, 모듈 API가 제공하는 할당 함수는 `malloc()`, `realloc()`, `free()`, `strdup()`과 정확히 호환되므로, 이러한 함수를 사용하도록 라이브러리를 변환하는 것은 간단합니다.

libc `malloc()`을 사용하는 외부 라이브러리가 있고 모든 호출을 Redis 모듈 API 호출로 수동으로 바꾸는 것을 피하려면, 간단한 매크로를 사용하여 libc 호출을 Redis API 호출로 바꾸는 접근 방식이 있습니다. 다음과 같은 방법이 동작할 수 있습니다.

```
#define malloc RedisModule_Alloc
#define realloc RedisModule_Realloc
#define free RedisModule_Free
#define strdup RedisModule_Strdup
```

하지만 libc 호출과 Redis API 호출을 섞으면 문제와 비정상 종료가 발생한다는 점을 명심하세요. 따라서 매크로를 사용하여 호출을 바꾸는 경우, 모든 호출이 올바르게 바뀌었는지, 그리고 대체된 호출이 있는 코드가 예를 들어 libc `malloc()`을 사용하여 할당한 포인터로 `RedisModule_Free()`를 호출하려고 시도하지 않는지 확인해야 합니다.
