<!-- 원문: https://www.postgresql.org/docs/19/xfunc-c.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.10. C 언어 함수 {#XFUNC-C}

사용자 정의 함수는 C(또는 C++처럼 C와 호환되게 만들 수 있는 언어)로 작성할 수 있습니다. 이런 함수는 동적으로 로드할 수 있는 객체(공유 라이브러리라고도 함)로 컴파일되며, 필요할 때 서버가 로드합니다. 동적 로딩 기능이 "C 언어" 함수를 "내부(internal)" 함수와 구별하는 점입니다. 실제 코딩 규칙은 둘 다 본질적으로 같습니다. (따라서 표준 내부 함수 라이브러리는 사용자 정의 C 함수를 위한 풍부한 코딩 예의 원천입니다.)

현재 C 함수에는 호출 규약이 하나만 사용됩니다("버전 1"). 아래에 나와 있는 것처럼 함수에 대해 `PG_FUNCTION_INFO_V1()` 매크로 호출을 작성하여 그 호출 규약을 지원함을 나타냅니다.

## 36.10.1. 동적 로딩 {#XFUNC-C-DYNLOAD}

특정한 로드 가능 객체 파일에 있는 사용자 정의 함수가 세션에서 처음 호출될 때, 동적 로더는 함수를 호출할 수 있도록 그 객체 파일을 메모리에 로드합니다. 따라서 사용자 정의 C 함수에 대한 `CREATE FUNCTION`은 함수에 관한 두 가지 정보, 즉 로드 가능 객체 파일의 이름과 그 객체 파일 안에서 호출할 특정 함수의 C 이름(링크 심벌)을 지정해야 합니다. C 이름을 명시적으로 지정하지 않으면 SQL 함수 이름과 같다고 가정합니다.

`CREATE FUNCTION` 명령에 주어진 이름을 바탕으로 공유 객체 파일을 찾는 데는 다음 알고리즘이 사용됩니다.

1.  이름이 절대 경로이면 주어진 파일을 로드합니다.

2.  이름이 문자열 `$libdir`로 시작하면, 그 부분은 빌드 시점에 결정되는 PostgreSQL 패키지 라이브러리 디렉터리 이름으로 대체됩니다.

3.  이름에 디렉터리 부분이 들어 있지 않으면, 구성 변수 [dynamic_library_path](runtime-config-client.md#GUC-DYNAMIC-LIBRARY-PATH)에 지정된 경로에서 파일을 검색합니다.

4.  그렇지 않으면(파일을 경로에서 찾지 못했거나, 절대 경로가 아닌 디렉터리 부분이 들어 있으면) 동적 로더는 이름을 주어진 그대로 사용하려고 시도하며, 이는 실패할 가능성이 높습니다. (현재 작업 디렉터리에 의존하는 것은 신뢰할 수 없습니다.)

이 순서로 동작하지 않으면, 플랫폼별 공유 라이브러리 파일 이름 확장자(보통 `.so`)를 주어진 이름에 붙이고 이 순서를 다시 시도합니다. 그것도 실패하면 로드가 실패합니다.

공유 라이브러리는 `$libdir`을 기준으로 하거나 동적 라이브러리 경로를 통해 찾게 하는 것이 좋습니다. 이렇게 하면 새 설치가 다른 위치에 있는 경우 버전 업그레이드가 간단해집니다. `$libdir`이 나타내는 실제 디렉터리는 `pg_config --pkglibdir` 명령으로 알아낼 수 있습니다.

PostgreSQL 서버를 실행하는 사용자 ID는 로드하려는 파일까지의 경로를 통과할 수 있어야 합니다. 파일이나 상위 디렉터리를 postgres 사용자가 읽을 수 없거나 실행할 수 없게 만드는 것은 흔한 실수입니다.

어느 경우든 `CREATE FUNCTION` 명령에 주어진 파일 이름은 시스템 카탈로그에 그대로 기록되므로, 파일을 다시 로드해야 할 때도 같은 절차가 적용됩니다.

!!! note "Note"

    PostgreSQL은 C 함수를 자동으로 컴파일하지 않습니다. 객체 파일은 `CREATE FUNCTION` 명령에서 참조하기 전에 컴파일해야 합니다. 추가 정보는 [36.10.5절](#DFUNC)을 참고하세요.

동적으로 로드되는 객체 파일이 호환되지 않는 서버에 로드되지 않도록, PostgreSQL은 파일에 적절한 내용의 "매직 블록"이 들어 있는지 확인합니다. 이를 통해 서버는 PostgreSQL의 다른 주 버전용으로 컴파일된 코드와 같은 명백한 비호환성을 감지할 수 있습니다. 매직 블록을 포함하려면, 헤더 `fmgr.h`를 포함한 후 모듈 소스 파일 중 하나(그리고 하나에만)에 다음을 작성하세요.

```text
PG_MODULE_MAGIC;
```

또는 다음과 같이 할 수도 있습니다.

```text
PG_MODULE_MAGIC_EXT(parameters);
```

`PG_MODULE_MAGIC_EXT` 변형은 모듈에 관한 추가 정보를 지정할 수 있게 해 줍니다. 현재는 이름 및/또는 버전 문자열을 추가할 수 있습니다. (앞으로 더 많은 필드가 허용될 수 있습니다.) 다음과 같이 작성하세요.

```text
PG_MODULE_MAGIC_EXT(
    .name = "my_module_name",
    .version = "1.2.3"
);
```

이후 `pg_get_loaded_modules()` 함수로 이름과 버전을 조사할 수 있습니다. PostgreSQL은 버전 문자열의 의미를 제한하지 않지만, 유의적 버전 규칙을 사용하는 것이 좋습니다.

동적으로 로드된 객체 파일은 처음 사용된 후 메모리에 유지됩니다. 같은 세션에서 그 파일의 함수를 이후에 호출할 때는 심벌 테이블 조회라는 작은 오버헤드만 발생합니다. 예를 들어 다시 컴파일한 후 객체 파일을 강제로 다시 로드해야 하면 새 세션을 시작하세요.

선택적으로, 동적으로 로드되는 파일에는 초기화 함수가 들어 있을 수 있습니다. 파일에 `_PG_init`이라는 함수가 포함되어 있으면, 파일을 로드한 직후 그 함수가 호출됩니다. 이 함수는 매개변수를 받지 않으며 void를 반환해야 합니다. 현재 동적으로 로드된 파일을 언로드하는 방법은 없습니다.

## 36.10.2. C 언어 함수의 기본 타입 {#XFUNC-C-BASETYPE}

C 언어 함수를 작성하는 방법을 알려면 PostgreSQL이 기본 데이터 타입을 내부적으로 어떻게 표현하는지, 그리고 이를 함수에 어떻게 전달하고 함수에서 어떻게 받는지 알아야 합니다. 내부적으로 PostgreSQL은 기본 타입을 "메모리 덩어리"로 간주합니다. 타입에 대해 정의하는 사용자 정의 함수가 PostgreSQL이 그 타입을 다루는 방식을 정의합니다. 즉 PostgreSQL은 디스크에서 데이터를 저장하고 가져오기만 하며, 데이터를 입력하고 처리하고 출력하는 데는 사용자 정의 함수를 사용합니다.

기본 타입은 다음 세 가지 내부 형식 중 하나를 가질 수 있습니다.

-   값으로 전달, 고정 길이

-   참조로 전달, 고정 길이

-   참조로 전달, 가변 길이

값으로 전달되는 타입의 길이는 1, 2, 4, 8바이트만 가능합니다. 타입은 모든 아키텍처에서 (바이트 단위) 크기가 같도록 주의해서 정의해야 합니다. 예를 들어 `long` 타입은 어떤 머신에서는 4바이트이고 다른 머신에서는 8바이트이므로 위험하지만, `int` 타입은 대부분의 Unix 머신에서 4바이트입니다. Unix 머신에서 `int4` 타입의 합리적인 구현은 다음과 같을 수 있습니다.

```text
/* 4-byte integer, passed by value */
typedef int int4;
```

(실제 PostgreSQL C 코드에서는 이 타입을 `int32`라고 합니다. C에서는 `intXX`가 `XX`*비트*를 의미하는 것이 관례이기 때문입니다. 따라서 C 타입 `int8`의 크기는 1바이트라는 점에도 유의하세요. SQL 타입 `int8`은 C에서 `int64`라고 합니다. [표 36.2](#XFUNC-C-TYPE-TABLE)도 참고하세요.)

반면 어떤 크기의 고정 길이 타입이든 참조로 전달할 수 있습니다. 예를 들어 다음은 PostgreSQL 타입의 구현 예입니다.

```text
/* 16-byte structure, passed by reference */
typedef struct
{
    double  x, y;
} Point;
```

이런 타입을 PostgreSQL 함수에 전달하거나 함수에서 받을 때는 그 타입에 대한 포인터만 사용할 수 있습니다. 그런 타입의 값을 반환하려면 `palloc`으로 알맞은 양의 메모리를 할당하고, 할당한 메모리를 채운 다음, 그에 대한 포인터를 반환하세요. (또한 같은 데이터 타입인 입력 인수 중 하나와 같은 값을 반환하고 싶을 뿐이라면, 추가 `palloc`을 건너뛰고 입력 값에 대한 포인터를 그냥 반환할 수 있습니다.)

마지막으로 모든 가변 길이 타입도 참조로 전달해야 합니다. 모든 가변 길이 타입은 정확히 4바이트인 불투명한 길이 필드로 시작해야 하며, 이 필드는 `SET_VARSIZE`로 설정합니다. 이 필드를 절대 직접 설정하지 마세요! 그 타입 안에 저장할 모든 데이터는 길이 필드 바로 뒤의 메모리에 있어야 합니다. 길이 필드에는 구조체의 총 길이가 들어 있습니다. 즉 길이 필드 자체의 크기도 포함됩니다.

또 다른 중요한 점은 데이터 타입 값 안에 초기화되지 않은 비트를 남기지 않는 것입니다. 예를 들어 구조체에 있을 수 있는 정렬 패딩 바이트를 0으로 채우도록 주의하세요. 이렇게 하지 않으면 논리적으로 동등한 데이터 타입 상수를 플래너가 같지 않은 것으로 볼 수 있으며, (잘못되지는 않더라도) 비효율적인 플랜으로 이어집니다.

!!! warning "Warning"

    참조로 전달된 입력 값의 내용은 *절대로* 수정하지 마세요. 그렇게 하면 주어진 포인터가 디스크 버퍼를 직접 가리킬 수 있으므로 디스크의 데이터를 손상시킬 가능성이 있습니다. 이 규칙의 유일한 예외는 [36.12절](xaggr.md)에서 설명합니다.

예를 들어 `text` 타입을 다음과 같이 정의할 수 있습니다.

```text
typedef struct {
    int32 length;
    char data[FLEXIBLE_ARRAY_MEMBER];
} text;
```

`[FLEXIBLE_ARRAY_MEMBER]` 표기는 데이터 부분의 실제 길이가 이 선언으로 지정되지 않음을 의미합니다.

가변 길이 타입을 다룰 때는 올바른 양의 메모리를 할당하고 길이 필드를 올바르게 설정하도록 주의해야 합니다. 예를 들어 `text` 구조체에 40바이트를 저장하고 싶다면 다음과 같은 코드 조각을 사용할 수 있습니다.

```text
#include "postgres.h"
...
char buffer[40]; /* our source data */
...
text *destination = (text *) palloc(VARHDRSZ + 40);
SET_VARSIZE(destination, VARHDRSZ + 40);
memcpy(destination->data, buffer, 40);
...
```

`VARHDRSZ`는 `sizeof(int32)`와 같지만, 가변 길이 타입의 오버헤드 크기를 가리킬 때는 매크로 `VARHDRSZ`를 사용하는 것이 좋은 스타일로 간주됩니다. 또한 길이 필드는 단순한 할당이 아니라 *반드시* `SET_VARSIZE` 함수를 사용하여 설정해야 합니다.

[표 36.2](#XFUNC-C-TYPE-TABLE)는 PostgreSQL의 많은 내장 SQL 데이터 타입에 대응하는 C 타입을 보여 줍니다. "정의된 곳" 열은 타입 정의를 얻기 위해 포함해야 하는 헤더 파일을 나타냅니다. (실제 정의는 나열된 파일이 포함하는 다른 파일에 있을 수 있습니다. 사용자는 정의된 인터페이스를 따르는 것이 좋습니다.) 서버 코드의 소스 파일에서는 항상 `postgres.h`를 맨 먼저 포함해야 한다는 점에 유의하세요. 어차피 필요한 여러 가지를 선언하고 있으며, 다른 헤더를 먼저 포함하면 이식성 문제가 생길 수 있기 때문입니다.

<a id="XFUNC-C-TYPE-TABLE"></a>**표 36.2. 내장 SQL 타입에 대응하는 C 타입**

| SQL 타입 | C 타입 | 정의된 곳 |
| --- | --- | --- |
| `boolean` | `bool` | `postgres.h`(컴파일러 내장일 수 있음) |
| `box` | `BOX*` | `utils/geo_decls.h` |
| `bytea` | `bytea*` | `postgres.h` |
| `"char"` | `char` | (컴파일러 내장) |
| `character` | `BpChar*` | `postgres.h` |
| `cid` | `CommandId` | `postgres.h` |
| `date` | `DateADT` | `utils/date.h` |
| `float4` (`real`) | `float4` | `postgres.h` |
| `float8` (`double precision`) | `float8` | `postgres.h` |
| `int2` (`smallint`) | `int16` | `postgres.h` |
| `int4` (`integer`) | `int32` | `postgres.h` |
| `int8` (`bigint`) | `int64` | `postgres.h` |
| `interval` | `Interval*` | `datatype/timestamp.h` |
| `lseg` | `LSEG*` | `utils/geo_decls.h` |
| `name` | `Name` | `postgres.h` |
| `numeric` | `Numeric` | `utils/numeric.h` |
| `oid` | `Oid` | `postgres.h` |
| `oidvector` | `oidvector*` | `postgres.h` |
| `path` | `PATH*` | `utils/geo_decls.h` |
| `point` | `POINT*` | `utils/geo_decls.h` |
| `regproc` | `RegProcedure` | `postgres.h` |
| `text` | `text*` | `postgres.h` |
| `tid` | `ItemPointer` | `storage/itemptr.h` |
| `time` | `TimeADT` | `utils/date.h` |
| `time with time zone` | `TimeTzADT` | `utils/date.h` |
| `timestamp` | `Timestamp` | `datatype/timestamp.h` |
| `timestamp with time zone` | `TimestampTz` | `datatype/timestamp.h` |
| `varchar` | `VarChar*` | `postgres.h` |
| `xid` | `TransactionId` | `postgres.h` |

이제 기본 타입의 가능한 구조를 모두 살펴보았으므로, 실제 함수의 예를 보일 수 있습니다.

## 36.10.3. 버전 1 호출 규약 {#XFUNC-C-V1-CALL-CONV}

버전 1 호출 규약은 매크로를 사용하여 인수와 결과를 전달하는 복잡함을 대부분 숨깁니다. 버전 1 함수의 C 선언은 항상 다음과 같습니다.

```text
Datum funcname(PG_FUNCTION_ARGS)
```

또한 다음 매크로 호출이

```text
PG_FUNCTION_INFO_V1(funcname);
```

같은 소스 파일에 있어야 합니다. (관례적으로 함수 바로 앞에 작성합니다.) PostgreSQL은 모든 내부 함수가 버전 1 규약을 사용한다고 가정하므로, `internal` 언어 함수에는 이 매크로 호출이 필요하지 않습니다. 하지만 동적으로 로드되는 함수에는 필요합니다.

버전 1 함수에서 각 실제 인수는 인수의 데이터 타입에 대응하는 `PG_GETARG_xxx()` 매크로를 사용하여 가져옵니다. (엄격하지 않은 함수에서는 그 전에 `PG_ARGISNULL()`을 사용하여 인수가 null인지 확인해야 합니다. 아래를 참고하세요.) 결과는 반환 타입에 대한 `PG_RETURN_xxx()` 매크로를 사용하여 반환합니다. `PG_GETARG_xxx()`는 가져올 함수 인수의 번호를 인수로 받으며, 번호는 0부터 시작합니다. `PG_RETURN_xxx()`는 반환할 실제 값을 인수로 받습니다.

다른 버전 1 함수를 호출하려면 `DirectFunctionCalln(func, arg1, ..., argn)`을 사용할 수 있습니다. 이는 SQL 시그니처와 비슷한 인터페이스를 사용하여 표준 내부 함수 라이브러리에 정의된 함수를 호출하고 싶을 때 특히 유용합니다.

이 편의 함수들과 비슷한 함수들은 `fmgr.h`에서 찾을 수 있습니다. `DirectFunctionCalln` 계열은 첫 번째 인수로 C 함수 이름을 받습니다. 대상 함수의 OID를 받는 `OidFunctionCalln`과 그 밖의 몇 가지 변형도 있습니다. 이들은 모두 함수의 인수가 `Datum`으로 제공되기를 기대하며, 마찬가지로 `Datum`을 반환합니다. 이 편의 함수들을 사용할 때는 인수도 결과도 NULL일 수 없다는 점에 유의하세요.

예를 들어 C에서 `starts_with(text, text)` 함수를 호출하려면, 카탈로그를 검색하여 그 C 구현이 `Datum text_starts_with(PG_FUNCTION_ARGS)` 함수임을 알아낼 수 있습니다. 보통은 `DirectFunctionCall2(text_starts_with, ...)`를 사용하여 그런 함수를 호출합니다. 하지만 `starts_with(text, text)`는 콜레이션 정보가 필요하므로, 그렇게 호출하면 "could not determine which collation to use for string comparison"으로 실패합니다. 대신 `DirectFunctionCall2Coll(text_starts_with, ...)`을 사용하고 원하는 콜레이션을 제공해야 하며, 이는 아래 예에 나와 있는 것처럼 보통 `PG_GET_COLLATION()`에서 그대로 전달합니다.

`fmgr.h`는 C 타입과 `Datum` 사이의 변환을 쉽게 해 주는 매크로도 제공합니다. 예를 들어 `Datum`을 `text*`로 바꾸려면 `DatumGetTextPP(X)`를 사용할 수 있습니다. 일부 타입에는 역변환을 위한 `TypeGetDatum(X)`와 같은 이름의 매크로가 있지만 `text*`에는 없습니다. 이를 위해서는 일반 매크로 `PointerGetDatum(X)`를 사용하면 충분합니다. 확장이 추가 타입을 정의하는 경우, 보통 그 타입에 대해서도 비슷한 매크로를 정의하는 것이 편리합니다.

다음은 버전 1 호출 규약을 사용하는 몇 가지 예입니다.

```text
#include "postgres.h"
#include <string.h>
#include "fmgr.h"
#include "utils/geo_decls.h"
#include "varatt.h"

PG_MODULE_MAGIC;

/* by value */

PG_FUNCTION_INFO_V1(add_one);

Datum
add_one(PG_FUNCTION_ARGS)
{
    int32   arg = PG_GETARG_INT32(0);

    PG_RETURN_INT32(arg + 1);
}

/* by reference, fixed length */

PG_FUNCTION_INFO_V1(add_one_float8);

Datum
add_one_float8(PG_FUNCTION_ARGS)
{
    /* The macros for FLOAT8 hide its pass-by-reference nature. */
    float8   arg = PG_GETARG_FLOAT8(0);

    PG_RETURN_FLOAT8(arg + 1.0);
}

PG_FUNCTION_INFO_V1(makepoint);

Datum
makepoint(PG_FUNCTION_ARGS)
{
    /* Here, the pass-by-reference nature of Point is not hidden. */
    Point     *pointx = PG_GETARG_POINT_P(0);
    Point     *pointy = PG_GETARG_POINT_P(1);
    Point     *new_point = palloc_object(Point);

    new_point->x = pointx->x;
    new_point->y = pointy->y;

    PG_RETURN_POINT_P(new_point);
}

/* by reference, variable length */

PG_FUNCTION_INFO_V1(copytext);

Datum
copytext(PG_FUNCTION_ARGS)
{
    text     *t = PG_GETARG_TEXT_PP(0);

    /*
     * VARSIZE_ANY_EXHDR is the size of the struct in bytes, minus the
     * VARHDRSZ or VARHDRSZ_SHORT of its header.  Construct the copy with a
     * full-length header.
     */
    text     *new_t = (text *) palloc(VARSIZE_ANY_EXHDR(t) + VARHDRSZ);
    SET_VARSIZE(new_t, VARSIZE_ANY_EXHDR(t) + VARHDRSZ);

    /*
     * VARDATA is a pointer to the data region of the new struct.  The source
     * could be a short datum, so retrieve its data through VARDATA_ANY.
     */
    memcpy(VARDATA(new_t),          /* destination */
           VARDATA_ANY(t),          /* source */
           VARSIZE_ANY_EXHDR(t));   /* how many bytes */
    PG_RETURN_TEXT_P(new_t);
}

PG_FUNCTION_INFO_V1(concat_text);

Datum
concat_text(PG_FUNCTION_ARGS)
{
    text  *arg1 = PG_GETARG_TEXT_PP(0);
    text  *arg2 = PG_GETARG_TEXT_PP(1);
    int32 arg1_size = VARSIZE_ANY_EXHDR(arg1);
    int32 arg2_size = VARSIZE_ANY_EXHDR(arg2);
    int32 new_text_size = arg1_size + arg2_size + VARHDRSZ;
    text *new_text = (text *) palloc(new_text_size);

    SET_VARSIZE(new_text, new_text_size);
    memcpy(VARDATA(new_text), VARDATA_ANY(arg1), arg1_size);
    memcpy(VARDATA(new_text) + arg1_size, VARDATA_ANY(arg2), arg2_size);
    PG_RETURN_TEXT_P(new_text);
}

/* A wrapper around starts_with(text, text) */

PG_FUNCTION_INFO_V1(t_starts_with);

Datum
t_starts_with(PG_FUNCTION_ARGS)
{
    text       *t1 = PG_GETARG_TEXT_PP(0);
    text       *t2 = PG_GETARG_TEXT_PP(1);
    Oid         collid = PG_GET_COLLATION();
    bool        result;

    result = DatumGetBool(DirectFunctionCall2Coll(text_starts_with,
                                                  collid,
                                                  PointerGetDatum(t1),
                                                  PointerGetDatum(t2)));
    PG_RETURN_BOOL(result);
}
```

위의 코드가 파일 `funcs.c`에 준비되어 공유 객체로 컴파일되었다고 가정하면, 다음과 같은 명령으로 PostgreSQL에 함수를 정의할 수 있습니다.

```sql
CREATE FUNCTION add_one(integer) RETURNS integer
     AS 'DIRECTORY/funcs', 'add_one'
     LANGUAGE C STRICT;

-- note overloading of SQL function name "add_one"
CREATE FUNCTION add_one(double precision) RETURNS double precision
     AS 'DIRECTORY/funcs', 'add_one_float8'
     LANGUAGE C STRICT;

CREATE FUNCTION makepoint(point, point) RETURNS point
     AS 'DIRECTORY/funcs', 'makepoint'
     LANGUAGE C STRICT;

CREATE FUNCTION copytext(text) RETURNS text
     AS 'DIRECTORY/funcs', 'copytext'
     LANGUAGE C STRICT;

CREATE FUNCTION concat_text(text, text) RETURNS text
     AS 'DIRECTORY/funcs', 'concat_text'
     LANGUAGE C STRICT;

CREATE FUNCTION t_starts_with(text, text) RETURNS boolean
     AS 'DIRECTORY/funcs', 't_starts_with'
     LANGUAGE C STRICT;
```

여기에서 `DIRECTORY`는 공유 라이브러리 파일의 디렉터리(예를 들어 이 절에서 사용하는 예의 코드가 들어 있는 PostgreSQL 자습서 디렉터리)를 나타냅니다. (더 좋은 스타일은 `DIRECTORY`를 검색 경로에 추가한 후 `AS` 절에서 `'funcs'`만 사용하는 것입니다. 어느 경우든 공유 라이브러리의 시스템별 확장자(보통 `.so`)는 생략할 수 있습니다.)

함수를 "strict"로 지정했다는 점에 주목하세요. 이는 입력 값 중 하나라도 null이면 시스템이 자동으로 null 결과를 가정해야 한다는 의미입니다. 이렇게 하면 함수 코드에서 null 입력을 확인하지 않아도 됩니다. 이것이 없으면 `PG_ARGISNULL()`을 사용하여 null 값을 명시적으로 확인해야 합니다.

매크로 `PG_ARGISNULL(n)`은 함수가 각 입력이 null인지 테스트할 수 있게 해 줍니다. (물론 이는 "strict"로 선언하지 않은 함수에서만 필요합니다.) `PG_GETARG_xxx()` 매크로와 마찬가지로 입력 인수는 0부터 셉니다. 인수가 null이 아님을 확인할 때까지 `PG_GETARG_xxx()`를 실행하지 말아야 한다는 점에 유의하세요. null 결과를 반환하려면 `PG_RETURN_NULL()`을 실행하세요. 이는 strict 함수와 strict가 아닌 함수 모두에서 동작합니다.

언뜻 보면 버전 1 코딩 규칙은 일반 `C` 호출 규약을 사용하는 것에 비해 그저 무의미하게 난해한 것으로 보일 수 있습니다. 하지만 이를 통해 `NULL`이 될 수 있는 인수/반환 값과 "TOAST된"(압축되거나 행 외부에 저장된) 값을 다룰 수 있습니다.

버전 1 인터페이스가 제공하는 다른 옵션은 `PG_GETARG_xxx()` 매크로의 두 가지 변형입니다. 첫 번째인 `PG_GETARG_xxx_COPY()`는 써도 안전한, 지정한 인수의 사본을 반환하는 것을 보장합니다. (일반 매크로는 테이블에 물리적으로 저장된 값에 대한 포인터를 반환하는 경우가 있으며, 여기에는 써서는 안 됩니다. `PG_GETARG_xxx_COPY()` 매크로를 사용하면 쓸 수 있는 결과가 보장됩니다.) 두 번째 변형은 세 개의 인수를 받는 `PG_GETARG_xxx_SLICE()` 매크로입니다. 첫 번째는 (위와 같이) 함수 인수의 번호입니다. 두 번째와 세 번째는 반환할 구간의 오프셋과 길이입니다. 오프셋은 0부터 세며, 음수 길이는 값의 나머지를 반환하도록 요청합니다. 이 매크로들은 큰 값의 저장 타입이 "external"인 경우 값의 일부에 더 효율적으로 접근할 수 있게 해 줍니다. (열의 저장 타입은 `ALTER TABLE tablename ALTER COLUMN colname SET STORAGE storagetype`으로 지정할 수 있습니다. `storagetype`은 `plain`, `external`, `extended`, `main` 중 하나입니다.)

마지막으로 버전 1 함수 호출 규약을 사용하면 집합 결과를 반환하고([36.10.9절](#XFUNC-C-RETURN-SET)), 트리거 함수([37장](triggers.md))와 절차적 언어 호출 핸들러([57장](https://www.postgresql.org/docs/19/plhandler.html))를 구현할 수 있습니다. 자세한 내용은 소스 배포판의 `src/backend/utils/fmgr/README`를 참고하세요.

## 36.10.4. 코드 작성 {#XFUNC-C-CODE}

더 고급 주제로 넘어가기 전에 PostgreSQL C 언어 함수의 몇 가지 코딩 규칙을 다루어야 합니다. C가 아닌 언어로 작성한 함수를 PostgreSQL에 로드하는 것이 가능할 수도 있지만, C++, FORTRAN, Pascal 같은 다른 언어는 C와 같은 호출 규약을 따르지 않는 경우가 많으므로 (가능하더라도) 보통 어렵습니다. 즉 다른 언어는 함수 사이에서 인수와 반환 값을 같은 방식으로 전달하지 않습니다. 이러한 이유로 C 언어 함수가 실제로 C로 작성되었다고 가정하겠습니다.

C 함수를 작성하고 빌드하는 기본 규칙은 다음과 같습니다.

-   `pg_config --includedir-server`를 사용하여 시스템(또는 사용자가 실행할 시스템)에서 PostgreSQL 서버 헤더 파일이 설치된 위치를 알아내세요.

-   코드를 PostgreSQL에 동적으로 로드할 수 있도록 컴파일하고 링크하려면 항상 특별한 플래그가 필요합니다. 특정 운영 체제에서 이를 수행하는 방법에 대한 자세한 설명은 [36.10.5절](#DFUNC)을 참고하세요.

-   [36.10.1절](#XFUNC-C-DYNLOAD)에서 설명한 대로 공유 라이브러리에 "매직 블록"을 정의하는 것을 잊지 마세요.

-   메모리를 할당할 때는 대응하는 C 라이브러리 함수 `malloc`과 `free` 대신 PostgreSQL 함수 `palloc`과 `pfree`를 사용하세요. `palloc`으로 할당한 메모리는 각 트랜잭션이 끝날 때 자동으로 해제되므로 메모리 누수를 방지합니다.

-   항상 `memset`을 사용하여 구조체의 바이트를 0으로 채우세요(또는 처음부터 `palloc0`으로 할당하세요). 구조체의 각 필드에 값을 할당하더라도, 쓰레기 값이 들어 있는 정렬 패딩(구조체의 구멍)이 있을 수 있습니다. 이렇게 하지 않으면 해시를 계산하기 위해 자료 구조의 의미 있는 비트만 골라내야 하므로 해시 인덱스나 해시 조인을 지원하기 어렵습니다. 플래너도 때때로 비트 단위 동등으로 상수를 비교하는 것에 의존하므로, 논리적으로 동등한 값이 비트 단위로 같지 않으면 바람직하지 않은 계획 결과를 얻을 수 있습니다.

-   대부분의 내부 PostgreSQL 타입은 `postgres.h`에 선언되어 있고, 함수 관리자 인터페이스(`PG_FUNCTION_ARGS` 등)는 `fmgr.h`에 있으므로, 적어도 이 두 파일은 포함해야 합니다. 이식성을 위해 다른 시스템 헤더 파일이나 사용자 헤더 파일보다 앞서 `postgres.h`를 *맨 먼저* 포함하는 것이 가장 좋습니다. `postgres.h`를 포함하면 `elog.h`와 `palloc.h`도 포함됩니다.

-   객체 파일 안에 정의된 심벌 이름은 서로, 또는 PostgreSQL 서버 실행 파일에 정의된 심벌과 충돌해서는 안 됩니다. 이런 취지의 오류 메시지가 나타나면 함수나 변수의 이름을 바꾸어야 합니다.

## 36.10.5. 동적으로 로드되는 함수의 컴파일과 링크 {#DFUNC}

C로 작성한 PostgreSQL 확장 함수를 사용하려면, 먼저 서버가 동적으로 로드할 수 있는 파일을 생성하도록 특별한 방식으로 컴파일하고 링크해야 합니다. 정확히 말하면 *공유 라이브러리*를 만들어야 합니다.

이 절에 들어 있는 것 이상의 정보는 운영 체제의 문서, 특히 C 컴파일러 `cc`와 링크 편집기 `ld`의 매뉴얼 페이지를 읽어야 합니다. 또한 PostgreSQL 소스 코드의 `contrib` 디렉터리에는 동작하는 예가 여럿 들어 있습니다. 하지만 이 예들에 의존하면 모듈이 PostgreSQL 소스 코드의 가용성에 의존하게 됩니다.

공유 라이브러리를 만드는 것은 일반적으로 실행 파일을 링크하는 것과 비슷합니다. 먼저 소스 파일을 객체 파일로 컴파일한 다음 객체 파일들을 함께 링크합니다. 객체 파일은 *위치 독립 코드*(PIC)로 만들어야 하며, 이는 개념적으로 실행 파일이 로드할 때 메모리의 임의의 위치에 배치할 수 있다는 의미입니다. (실행 파일용 객체 파일은 보통 그렇게 컴파일하지 않습니다.) 공유 라이브러리를 링크하는 명령에는 실행 파일을 링크하는 것과 구별하는 특별한 플래그가 들어 있습니다(적어도 이론상으로는 그렇습니다. 일부 시스템에서는 실제가 훨씬 지저분합니다).

다음 예에서는 소스 코드가 파일 `foo.c`에 있고 공유 라이브러리 `foo.so`를 만든다고 가정합니다. 별도로 언급하지 않는 한 중간 객체 파일의 이름은 `foo.o`입니다. 공유 라이브러리에는 둘 이상의 객체 파일이 들어 있을 수 있지만, 여기에서는 하나만 사용합니다.

FreeBSD
:   PIC를 만드는 컴파일러 플래그는 `-fPIC`입니다. 공유 라이브러리를 만드는 컴파일러 플래그는 `-shared`입니다.

    ```text
    cc -fPIC -c foo.c
    cc -shared -o foo.so foo.o
    ```

    이는 FreeBSD 버전 13.0부터 적용되며, 이전 버전은 `gcc` 컴파일러를 사용했습니다.

Linux
:   PIC를 만드는 컴파일러 플래그는 `-fPIC`입니다. 공유 라이브러리를 만드는 컴파일러 플래그는 `-shared`입니다. 완전한 예는 다음과 같습니다.

    ```text
    cc -fPIC -c foo.c
    cc -shared -o foo.so foo.o
    ```

macOS
:   다음은 예입니다. 개발자 도구가 설치되어 있다고 가정합니다.

    ```text
    cc -c foo.c
    cc -bundle -flat_namespace -undefined suppress -o foo.so foo.o
    ```

NetBSD
:   PIC를 만드는 컴파일러 플래그는 `-fPIC`입니다. ELF 시스템에서는 `-shared` 플래그를 지정한 컴파일러를 사용하여 공유 라이브러리를 링크합니다. ELF가 아닌 오래된 시스템에서는 `ld -Bshareable`을 사용합니다.

    ```text
    gcc -fPIC -c foo.c
    gcc -shared -o foo.so foo.o
    ```

OpenBSD
:   PIC를 만드는 컴파일러 플래그는 `-fPIC`입니다. 공유 라이브러리를 링크하는 데는 `ld -Bshareable`을 사용합니다.

    ```text
    gcc -fPIC -c foo.c
    ld -Bshareable -o foo.so foo.o
    ```

Solaris
:   PIC를 만드는 컴파일러 플래그는 GCC에서 `-fPIC`입니다. 공유 라이브러리를 링크하는 컴파일러 옵션은 GCC에서 `-shared`입니다.

    ```text
    gcc -fPIC -c foo.c
    gcc -shared -o foo.so foo.o
    ```

!!! tip "Tip"

    이것이 너무 복잡하다면, 플랫폼 차이를 균일한 인터페이스 뒤에 숨겨 주는 [GNU Libtool](https://www.gnu.org/software/libtool/) 사용을 고려하세요.

그 결과로 나온 공유 라이브러리 파일을 PostgreSQL에 로드할 수 있습니다. `CREATE FUNCTION` 명령에 파일 이름을 지정할 때는 중간 객체 파일이 아니라 공유 라이브러리 파일의 이름을 지정해야 합니다. 시스템의 표준 공유 라이브러리 확장자(보통 `.so`나 `.sl`)는 `CREATE FUNCTION` 명령에서 생략할 수 있으며, 최상의 이식성을 위해 보통 생략해야 한다는 점에 유의하세요.

서버가 공유 라이브러리 파일을 어디에서 찾을 것으로 예상하는지는 [36.10.1절](#XFUNC-C-DYNLOAD)을 다시 참고하세요.

## 36.10.6. 서버 API와 ABI 안정성 지침 {#XFUNC-API-ABI-STABILITY-GUIDANCE}

이 절에는 PostgreSQL 서버의 API 및 ABI 안정성에 관한, 확장과 그 밖의 서버 플러그인 작성자를 위한 지침이 들어 있습니다.

### 36.10.6.1. 일반 사항 {#XFUNC-GUIDANCE-GENERAL}

PostgreSQL 서버에는 함수 관리자(이 장에서 설명하는 fmgr), SPI([45장](https://www.postgresql.org/docs/19/spi.html)), 확장을 위해 특별히 설계된 다양한 훅과 같이 서버 플러그인을 위한 경계가 분명한 API가 여럿 있습니다. 이 인터페이스들은 장기적인 안정성과 호환성을 위해 신중하게 관리됩니다. 하지만 서버의 전역 함수와 변수 전체가 사실상 공개적으로 사용할 수 있는 API를 구성하며, 그 대부분은 확장성과 장기적인 안정성을 염두에 두고 설계되지 않았습니다.

따라서 이 인터페이스들을 활용하는 것은 유효하지만, 잘 다져진 길에서 멀리 벗어날수록 언젠가 API나 ABI 호환성 문제를 만날 가능성이 높아집니다. 확장 작성자는 요구 사항에 관한 피드백을 제공하는 것이 좋습니다. 그러면 시간이 지나 새로운 사용 패턴이 생겨남에 따라, 특정 인터페이스를 더 안정된 것으로 간주하거나 더 잘 설계된 새 인터페이스를 추가할 수 있습니다.

### 36.10.6.2. API 호환성 {#XFUNC-GUIDANCE-API-COMPATIBILITY}

API, 즉 애플리케이션 프로그래밍 인터페이스는 컴파일 시점에 사용되는 인터페이스입니다.

#### 36.10.6.2.1. 주 버전 {#XFUNC-GUIDANCE-API-MAJOR-VERSIONS}

PostgreSQL 주 버전 사이의 API 호환성은 전혀 약속하지 *않습니다*. 따라서 여러 주 버전에서 동작하게 하려면 확장 코드의 소스를 변경해야 할 수 있습니다. 이는 보통 `#if PG_VERSION_NUM >= 160000`과 같은 전처리기 조건으로 관리할 수 있습니다. 경계가 분명한 인터페이스를 넘어서는 인터페이스를 사용하는 정교한 확장은 보통 서버 주 버전마다 그런 변경이 몇 가지 필요합니다.

#### 36.10.6.2.2. 부 버전 {#XFUNC-GUIDANCE-API-MNINOR-VERSIONS}

PostgreSQL은 부 릴리스에서 서버 API가 깨지는 것을 피하려고 노력합니다. 일반적으로 한 부 릴리스에서 컴파일되고 동작하는 확장 코드는 과거든 미래든 같은 주 버전의 다른 부 릴리스에서도 컴파일되고 동작해야 합니다.

변경이 *꼭* 필요한 경우에는 확장의 요구 사항을 고려하여 신중하게 관리합니다. 그런 변경은 릴리스 노트([부록 E](https://www.postgresql.org/docs/19/release.html))에서 알립니다.

### 36.10.6.3. ABI 호환성 {#XFUNC-GUIDANCE-ABI-COMPATIBILITY}

ABI, 즉 애플리케이션 바이너리 인터페이스는 실행 시점에 사용되는 인터페이스입니다.

#### 36.10.6.3.1. 주 버전 {#XFUNC-GUIDANCE-ABI-MAJOR-VERSIONS}

주 버전이 다른 서버는 의도적으로 호환되지 않는 ABI를 가집니다. 따라서 서버 API를 사용하는 확장은 주 릴리스마다 다시 컴파일해야 합니다. `PG_MODULE_MAGIC`([36.10.1절](#XFUNC-C-DYNLOAD) 참고)을 포함하면 한 주 버전용으로 컴파일된 코드가 다른 주 버전에서 거부됩니다.

#### 36.10.6.3.2. 부 버전 {#XFUNC-GUIDANCE-ABI-MNINOR-VERSIONS}

PostgreSQL은 부 릴리스에서 서버 ABI가 깨지는 것을 피하려고 노력합니다. 일반적으로 어떤 부 릴리스에 대해 컴파일한 확장은 과거든 미래든 같은 주 버전의 다른 부 릴리스에서도 동작해야 합니다.

변경이 *꼭* 필요한 경우 PostgreSQL은 가능한 한 가장 영향이 적은 변경을 선택합니다. 예를 들어 새 필드를 패딩 공간에 끼워 넣거나 구조체의 끝에 추가합니다. 이런 종류의 변경은 확장이 매우 특이한 코드 패턴을 사용하지 않는 한 확장에 영향을 주지 않아야 합니다.

하지만 드물게 그런 영향이 적은 변경조차 비현실적이거나 불가능할 수 있습니다. 그런 경우 변경은 확장의 요구 사항을 고려하여 신중하게 관리됩니다. 그런 변경도 릴리스 노트([부록 E](https://www.postgresql.org/docs/19/release.html))에 문서화됩니다.

하지만 서버의 많은 부분은 공개적으로 사용할 수 있는 API로 설계되거나 유지 관리되지 않는다는 점(그리고 대부분의 경우 실제 경계도 잘 정의되어 있지 않다는 점)에 유의하세요. 긴급한 필요가 생기면, 그런 부분의 변경은 잘 정의되고 널리 사용되는 인터페이스의 변경보다 확장 코드를 덜 고려하여 이루어질 수밖에 없습니다.

또한 그런 변경을 자동으로 감지하는 수단이 없으므로 이는 보장이 아니지만, 역사적으로 그런 호환성을 깨는 변경은 극히 드물었습니다.

## 36.10.7. 복합 타입 인수 {#XFUNC-C-COMPOSITE-TYPE-ARGS}

복합 타입은 C 구조체처럼 고정된 배치를 가지지 않습니다. 복합 타입의 인스턴스에는 null 필드가 들어 있을 수 있습니다. 또한 상속 계층에 속하는 복합 타입은 같은 상속 계층의 다른 구성원과 다른 필드를 가질 수 있습니다. 따라서 PostgreSQL은 C에서 복합 타입의 필드에 접근하기 위한 함수 인터페이스를 제공합니다.

다음 쿼리에 답하는 함수를 작성하고 싶다고 가정합시다.

```sql
SELECT name, c_overpaid(emp, 1500) AS overpaid
    FROM emp
    WHERE name = 'Bill' OR name = 'Sam';
```

버전 1 호출 규약을 사용하여 `c_overpaid`를 다음과 같이 정의할 수 있습니다.

```text
#include "postgres.h"
#include "executor/executor.h"  /* for GetAttributeByName() */

PG_MODULE_MAGIC;

PG_FUNCTION_INFO_V1(c_overpaid);

Datum
c_overpaid(PG_FUNCTION_ARGS)
{
    HeapTupleHeader  t = PG_GETARG_HEAPTUPLEHEADER(0);
    int32            limit = PG_GETARG_INT32(1);
    bool isnull;
    Datum salary;

    salary = GetAttributeByName(t, "salary", &isnull);
    if (isnull)
        PG_RETURN_BOOL(false);
    /* Alternatively, we might prefer to do PG_RETURN_NULL() for null salary. */

    PG_RETURN_BOOL(DatumGetInt32(salary) > limit);
}
```

`GetAttributeByName`은 지정한 행에서 어트리뷰트를 반환하는 PostgreSQL 시스템 함수입니다. 세 개의 인수, 즉 함수에 전달된 `HeapTupleHeader` 타입의 인수, 원하는 어트리뷰트의 이름, 어트리뷰트가 null인지 알려 주는 반환 매개변수를 받습니다. `GetAttributeByName`은 `Datum` 값을 반환하며, 적절한 `DatumGetXXX()` 함수를 사용하여 올바른 데이터 타입으로 변환할 수 있습니다. null 플래그가 설정되어 있으면 반환 값은 의미가 없다는 점에 유의하세요. 결과로 무언가를 하려고 하기 전에 항상 null 플래그를 확인하세요.

이름 대신 열 번호로 대상 어트리뷰트를 선택하는 `GetAttributeByNum`도 있습니다.

다음 명령은 SQL에서 함수 `c_overpaid`를 선언합니다.

```sql
CREATE FUNCTION c_overpaid(emp, integer) RETURNS boolean
    AS 'DIRECTORY/funcs', 'c_overpaid'
    LANGUAGE C STRICT;
```

입력 인수가 NULL인지 확인하지 않아도 되도록 `STRICT`를 사용했다는 점에 주목하세요.

## 36.10.8. 행(복합 타입) 반환 {#XFUNC-C-RETURNING-ROWS}

C 언어 함수에서 행 또는 복합 타입 값을 반환하려면, 복합 데이터 타입을 만드는 복잡함을 대부분 숨겨 주는 매크로와 함수를 제공하는 특별한 API를 사용할 수 있습니다. 이 API를 사용하려면 소스 파일에 다음을 포함해야 합니다.

```text
#include "funcapi.h"
```

복합 데이터 값(이하 "튜플")을 만드는 방법은 두 가지입니다. Datum 값의 배열로 만들거나, 튜플의 열 데이터 타입의 입력 변환 함수에 전달할 수 있는 C 문자열의 배열로 만들 수 있습니다. 어느 경우든 먼저 튜플 구조에 대한 `TupleDesc` 디스크립터를 얻거나 구성해야 합니다. Datum을 다룰 때는 `TupleDesc`를 `BlessTupleDesc`에 전달한 다음 각 행에 대해 `heap_form_tuple`을 호출합니다. C 문자열을 다룰 때는 `TupleDesc`를 `TupleDescGetAttInMetadata`에 전달한 다음 각 행에 대해 `BuildTupleFromCStrings`를 호출합니다. 튜플의 집합을 반환하는 함수의 경우, 설정 단계는 모두 함수의 첫 번째 호출 중에 한 번만 수행할 수 있습니다.

필요한 `TupleDesc`를 설정하는 데 사용할 수 있는 헬퍼 함수가 여럿 있습니다. 복합 값을 반환하는 대부분의 함수에서 권장하는 방법은 다음을 호출하는 것입니다.

```text
TypeFuncClass get_call_result_type(FunctionCallInfo fcinfo,
                                   Oid *resultTypeId,
                                   TupleDesc *resultTupleDesc)
```

이때 호출하는 함수 자체에 전달된 것과 같은 `fcinfo` 구조체를 전달합니다. (물론 이를 위해서는 버전 1 호출 규약을 사용해야 합니다.) `resultTypeId`는 `NULL`로 지정하거나, 함수의 결과 타입 OID를 받을 지역 변수의 주소로 지정할 수 있습니다. `resultTupleDesc`는 지역 `TupleDesc` 변수의 주소여야 합니다. 결과가 `TYPEFUNC_COMPOSITE`인지 확인하세요. 그렇다면 `resultTupleDesc`가 필요한 `TupleDesc`로 채워진 것입니다. (그렇지 않으면 "function returning record called in context that cannot accept type record"와 같은 취지의 오류를 보고할 수 있습니다.)

!!! tip "Tip"

    `get_call_result_type`은 다형 함수 결과의 실제 타입을 알아낼 수 있으므로, 복합 타입을 반환하는 함수뿐만 아니라 스칼라 다형 결과를 반환하는 함수에서도 유용합니다. `resultTypeId` 출력은 주로 다형 스칼라를 반환하는 함수에 유용합니다.

!!! note "Note"

    `get_call_result_type`에는 형제 함수 `get_expr_result_type`이 있으며, 표현식 트리로 표현된 함수 호출의 예상 출력 타입을 알아내는 데 사용할 수 있습니다. 이는 함수 자체의 외부에서 결과 타입을 결정하려고 할 때 사용할 수 있습니다. 함수의 OID만 사용할 수 있을 때 쓸 수 있는 `get_func_result_type`도 있습니다. 하지만 이 함수들은 `record`를 반환하도록 선언된 함수를 다룰 수 없고, `get_func_result_type`은 다형 타입을 알아낼 수 없으므로, `get_call_result_type`을 우선적으로 사용해야 합니다.

`TupleDesc`를 얻는, 더 오래되고 이제 사용 중단된 함수는 다음과 같습니다.

```text
TupleDesc RelationNameGetTupleDesc(const char *relname)
```

이는 이름을 지정한 릴레이션의 행 타입에 대한 `TupleDesc`를 얻는 함수입니다. 그리고 다음은

```text
TupleDesc TypeGetTupleDesc(Oid typeoid, List *colaliases)
```

타입 OID를 바탕으로 `TupleDesc`를 얻는 함수입니다. 이는 기본 타입이나 복합 타입의 `TupleDesc`를 얻는 데 사용할 수 있습니다. 하지만 `record`를 반환하는 함수에는 동작하지 않으며, 다형 타입을 알아낼 수 없습니다.

`TupleDesc`를 얻었으면, Datum을 다룰 계획인 경우 다음을 호출하세요.

```text
TupleDesc BlessTupleDesc(TupleDesc tupdesc)
```

또는 C 문자열을 다룰 계획인 경우 다음을 호출하세요.

```text
AttInMetadata *TupleDescGetAttInMetadata(TupleDesc tupdesc)
```

집합을 반환하는 함수를 작성하는 경우, 이 함수들의 결과를 `FuncCallContext` 구조체에 저장할 수 있습니다. 각각 `tuple_desc` 필드나 `attinmeta` 필드를 사용하세요.

Datum을 다룰 때는 다음을 사용하여

```text
HeapTuple heap_form_tuple(TupleDesc tupdesc, Datum *values, bool *isnull)
```

Datum 형식의 사용자 데이터로 `HeapTuple`을 만드세요.

C 문자열을 다룰 때는 다음을 사용하여

```text
HeapTuple BuildTupleFromCStrings(AttInMetadata *attinmeta, char **values)
```

C 문자열 형식의 사용자 데이터로 `HeapTuple`을 만드세요. `values`는 반환 행의 각 어트리뷰트마다 하나씩인 C 문자열의 배열입니다. 각 C 문자열은 어트리뷰트 데이터 타입의 입력 함수가 기대하는 형식이어야 합니다. 어트리뷰트 중 하나에 대해 null 값을 반환하려면, `values` 배열의 해당 포인터를 `NULL`로 설정해야 합니다. 이 함수는 반환하는 각 행마다 다시 호출해야 합니다.

함수에서 반환할 튜플을 만들었으면 이를 `Datum`으로 변환해야 합니다. 다음을 사용하여

```text
HeapTupleGetDatum(HeapTuple tuple)
```

`HeapTuple`을 유효한 Datum으로 변환하세요. 이 `Datum`은 단일 행만 반환하려는 경우 직접 반환할 수 있고, 집합 반환 함수에서 현재 반환 값으로 사용할 수도 있습니다.

예는 다음 절에 나옵니다.

## 36.10.9. 집합 반환 {#XFUNC-C-RETURN-SET}

C 언어 함수가 집합(여러 행)을 반환하는 방법은 두 가지입니다. *ValuePerCall* 모드라는 방법에서는 집합 반환 함수가 (매번 같은 인수를 전달받아) 반복적으로 호출되며, 호출마다 새 행 하나를 반환하다가 더 반환할 행이 없으면 NULL을 반환하여 이를 알립니다. 따라서 집합 반환 함수(SRF)는 무엇을 하고 있었는지 기억하고 각 호출에서 올바른 다음 항목을 반환할 수 있도록 호출 사이에 충분한 상태를 저장해야 합니다. *Materialize* 모드라는 다른 방법에서는 SRF가 전체 결과가 들어 있는 tuplestore 객체를 채워서 반환합니다. 그러면 전체 결과에 대해 한 번만 호출되며, 호출 간 상태가 필요하지 않습니다.

ValuePerCall 모드를 사용할 때는 쿼리가 끝까지 실행된다는 보장이 없다는 점을 기억하는 것이 중요합니다. 즉 `LIMIT`와 같은 옵션 때문에, 모든 행을 가져오기 전에 실행기가 집합 반환 함수의 호출을 중지할 수 있습니다. 이는 마지막 호출에서 정리 활동을 수행하는 것이 안전하지 않다는 의미입니다. 마지막 호출이 결코 일어나지 않을 수 있기 때문입니다. 파일 디스크립터와 같은 외부 자원에 접근해야 하는 함수에는 Materialize 모드를 사용하는 것이 좋습니다.

이 절의 나머지 부분에서는 ValuePerCall 모드를 사용하는 SRF에 흔히 사용되는(반드시 사용해야 하는 것은 아닌) 헬퍼 매크로 집합을 설명합니다. Materialize 모드에 관한 추가 세부 사항은 `src/backend/utils/fmgr/README`에서 찾을 수 있습니다. 또한 PostgreSQL 소스 배포판의 `contrib` 모듈에는 ValuePerCall 모드와 Materialize 모드를 모두 사용하는 SRF의 예가 많이 들어 있습니다.

여기에서 설명하는 ValuePerCall 지원 매크로를 사용하려면 `funcapi.h`를 포함하세요. 이 매크로들은 호출 사이에 저장해야 하는 상태가 들어 있는 `FuncCallContext` 구조체를 다룹니다. 호출하는 SRF 안에서 `fcinfo->flinfo->fn_extra`는 호출 사이에 `FuncCallContext`에 대한 포인터를 보관하는 데 사용됩니다. 매크로는 처음 사용할 때 그 필드를 자동으로 채우며, 이후 사용할 때 같은 포인터가 그곳에 있을 것으로 기대합니다.

```text
typedef struct FuncCallContext
{
    /*
     * Number of times we've been called before
     *
     * call_cntr is initialized to 0 for you by SRF_FIRSTCALL_INIT(), and
     * incremented for you every time SRF_RETURN_NEXT() is called.
     */
    uint64 call_cntr;

    /*
     * OPTIONAL maximum number of calls
     *
     * max_calls is here for convenience only and setting it is optional.
     * If not set, you must provide alternative means to know when the
     * function is done.
     */
    uint64 max_calls;

    /*
     * OPTIONAL pointer to miscellaneous user-provided context information
     *
     * user_fctx is for use as a pointer to your own data to retain
     * arbitrary context information between calls of your function.
     */
    void *user_fctx;

    /*
     * OPTIONAL pointer to struct containing attribute type input metadata
     *
     * attinmeta is for use when returning tuples (i.e., composite data types)
     * and is not used when returning base data types. It is only needed
     * if you intend to use BuildTupleFromCStrings() to create the return
     * tuple.
     */
    AttInMetadata *attinmeta;

    /*
     * memory context used for structures that must live for multiple calls
     *
     * multi_call_memory_ctx is set by SRF_FIRSTCALL_INIT() for you, and used
     * by SRF_RETURN_DONE() for cleanup. It is the most appropriate memory
     * context for any memory that is to be reused across multiple calls
     * of the SRF.
     */
    MemoryContext multi_call_memory_ctx;

    /*
     * OPTIONAL pointer to struct containing tuple description
     *
     * tuple_desc is for use when returning tuples (i.e., composite data types)
     * and is only needed if you are going to build the tuples with
     * heap_form_tuple() rather than with BuildTupleFromCStrings().  Note that
     * the TupleDesc pointer stored here should usually have been run through
     * BlessTupleDesc() first.
     */
    TupleDesc tuple_desc;

} FuncCallContext;
```

이 기반 구조를 사용하는 SRF가 사용할 매크로는 다음과 같습니다.

```text
SRF_IS_FIRSTCALL()
```

함수가 처음 호출되는 것인지 이후에 호출되는 것인지 판단하는 데 이것을 사용하세요. 첫 번째 호출에서(만) 다음을 호출하여

```text
SRF_FIRSTCALL_INIT()
```

`FuncCallContext`를 초기화하세요. 첫 번째를 포함한 모든 함수 호출에서 다음을 호출하여

```text
SRF_PERCALL_SETUP()
```

`FuncCallContext`를 사용할 준비를 하세요.

현재 호출에서 함수가 반환할 데이터가 있으면 다음을 사용하여

```text
SRF_RETURN_NEXT(funcctx, result)
```

호출한 쪽에 반환하세요. (`result`는 `Datum` 타입이어야 하며, 단일 값이거나 위에서 설명한 대로 준비한 튜플입니다.) 마지막으로 함수가 데이터 반환을 마치면 다음을 사용하여

```text
SRF_RETURN_DONE(funcctx)
```

SRF를 정리하고 종료하세요.

SRF가 호출될 때 현재인 메모리 컨텍스트는 호출 사이에 지워지는 일시적인 컨텍스트입니다. 이는 `palloc`을 사용하여 할당한 모든 것에 대해 `pfree`를 호출할 필요가 없다는 의미입니다. 어차피 사라지기 때문입니다. 하지만 호출 사이에 유지되는 자료 구조를 할당하려면 다른 곳에 두어야 합니다. `multi_call_memory_ctx`가 참조하는 메모리 컨텍스트는 SRF의 실행이 끝날 때까지 살아 있어야 하는 모든 데이터에 적합한 위치입니다. 대부분의 경우 이는 첫 번째 호출 설정을 하는 동안 `multi_call_memory_ctx`로 전환해야 한다는 의미입니다. 이런 호출 간 자료 구조에 대한 포인터를 보관하는 데는 `funcctx->user_fctx`를 사용하세요. (`multi_call_memory_ctx`에 할당한 데이터는 쿼리가 끝날 때 자동으로 사라지므로, 그 데이터도 수동으로 해제할 필요가 없습니다.)

!!! warning "Warning"

    함수의 실제 인수는 호출 사이에 변경되지 않지만, 일시적인 컨텍스트에서 인수 값을 detoast하면(보통 `PG_GETARG_xxx` 매크로가 투명하게 수행합니다) detoast된 사본은 주기마다 해제됩니다. 따라서 `user_fctx`에 그런 값에 대한 참조를 유지하려면, detoast한 후 `multi_call_memory_ctx`로 복사하거나, 그 컨텍스트에서만 값을 detoast하도록 해야 합니다.

완전한 의사 코드 예는 다음과 같습니다.

```text
Datum
my_set_returning_function(PG_FUNCTION_ARGS)
{
    FuncCallContext  *funcctx;
    Datum             result;
    further declarations as needed

    if (SRF_IS_FIRSTCALL())
    {
        MemoryContext oldcontext;

        funcctx = SRF_FIRSTCALL_INIT();
        oldcontext = MemoryContextSwitchTo(funcctx->multi_call_memory_ctx);
        /* One-time setup code appears here: */
        user code
        if returning composite
            build TupleDesc, and perhaps AttInMetadata
        endif returning composite
        user code
        MemoryContextSwitchTo(oldcontext);
    }

    /* Each-time setup code appears here: */
    user code
    funcctx = SRF_PERCALL_SETUP();
    user code

    /* this is just one way we might test whether we are done: */
    if (funcctx->call_cntr < funcctx->max_calls)
    {
        /* Here we want to return another item: */
        user code
        obtain result Datum
        SRF_RETURN_NEXT(funcctx, result);
    }
    else
    {
        /* Here we are done returning items, so just report that fact. */
        /* (Resist the temptation to put cleanup code here.) */
        SRF_RETURN_DONE(funcctx);
    }
}
```

복합 타입을 반환하는 간단한 SRF의 완전한 예는 다음과 같습니다.

```text
PG_FUNCTION_INFO_V1(retcomposite);

Datum
retcomposite(PG_FUNCTION_ARGS)
{
    FuncCallContext     *funcctx;
    int                  call_cntr;
    int                  max_calls;
    TupleDesc            tupdesc;
    AttInMetadata       *attinmeta;

    /* stuff done only on the first call of the function */
    if (SRF_IS_FIRSTCALL())
    {
        MemoryContext   oldcontext;

        /* create a function context for cross-call persistence */
        funcctx = SRF_FIRSTCALL_INIT();

        /* switch to memory context appropriate for multiple function calls */
        oldcontext = MemoryContextSwitchTo(funcctx->multi_call_memory_ctx);

        /* total number of tuples to be returned */
        funcctx->max_calls = PG_GETARG_INT32(0);

        /* Build a tuple descriptor for our result type */
        if (get_call_result_type(fcinfo, NULL, &tupdesc) != TYPEFUNC_COMPOSITE)
            ereport(ERROR,
                    (errcode(ERRCODE_FEATURE_NOT_SUPPORTED),
                     errmsg("function returning record called in context "
                            "that cannot accept type record")));

        /*
         * generate attribute metadata needed later to produce tuples from raw
         * C strings
         */
        attinmeta = TupleDescGetAttInMetadata(tupdesc);
        funcctx->attinmeta = attinmeta;

        MemoryContextSwitchTo(oldcontext);
    }

    /* stuff done on every call of the function */
    funcctx = SRF_PERCALL_SETUP();

    call_cntr = funcctx->call_cntr;
    max_calls = funcctx->max_calls;
    attinmeta = funcctx->attinmeta;

    if (call_cntr < max_calls)    /* do when there is more left to send */
    {
        char       **values;
        HeapTuple    tuple;
        Datum        result;

        /*
         * Prepare a values array for building the returned tuple.
         * This should be an array of C strings which will
         * be processed later by the type input functions.
         */
        values = (char **) palloc(3 * sizeof(char *));
        values[0] = (char *) palloc(16 * sizeof(char));
        values[1] = (char *) palloc(16 * sizeof(char));
        values[2] = (char *) palloc(16 * sizeof(char));

        snprintf(values[0], 16, "%d", 1 * PG_GETARG_INT32(1));
        snprintf(values[1], 16, "%d", 2 * PG_GETARG_INT32(1));
        snprintf(values[2], 16, "%d", 3 * PG_GETARG_INT32(1));

        /* build a tuple */
        tuple = BuildTupleFromCStrings(attinmeta, values);

        /* make the tuple into a datum */
        result = HeapTupleGetDatum(tuple);

        /* clean up (this is not really necessary) */
        pfree(values[0]);
        pfree(values[1]);
        pfree(values[2]);
        pfree(values);

        SRF_RETURN_NEXT(funcctx, result);
    }
    else    /* do when there is no more left */
    {
        SRF_RETURN_DONE(funcctx);
    }
}
```

SQL에서 이 함수를 선언하는 한 가지 방법은 다음과 같습니다.

```sql
CREATE TYPE __retcomposite AS (f1 integer, f2 integer, f3 integer);

CREATE OR REPLACE FUNCTION retcomposite(integer, integer)
    RETURNS SETOF __retcomposite
    AS 'filename', 'retcomposite'
    LANGUAGE C IMMUTABLE STRICT;
```

다른 방법은 OUT 매개변수를 사용하는 것입니다.

```sql
CREATE OR REPLACE FUNCTION retcomposite(IN integer, IN integer,
    OUT f1 integer, OUT f2 integer, OUT f3 integer)
    RETURNS SETOF record
    AS 'filename', 'retcomposite'
    LANGUAGE C IMMUTABLE STRICT;
```

이 방법에서 함수의 출력 타입은 형식상 익명 `record` 타입이라는 점에 주목하세요.

## 36.10.10. 다형성 인수와 반환 타입 {#XFUNC-C-POLYMORPHIC}

C 언어 함수는 [36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)에서 설명한 다형 타입을 받고 반환하도록 선언할 수 있습니다. 함수의 인수나 반환 타입이 다형 타입으로 정의되어 있으면, 함수 작성자는 어떤 데이터 타입으로 호출될지 또는 어떤 타입을 반환해야 하는지 미리 알 수 없습니다. `fmgr.h`에는 버전 1 C 함수가 인수의 실제 데이터 타입과 반환할 것으로 기대되는 타입을 알아낼 수 있게 해 주는 두 가지 루틴이 있습니다. 이 루틴들은 `get_fn_expr_rettype(FmgrInfo *flinfo)`와 `get_fn_expr_argtype(FmgrInfo *flinfo, int argnum)`입니다. 이들은 결과 타입이나 인수 타입의 OID를 반환하며, 정보를 사용할 수 없으면 `InvalidOid`를 반환합니다. 구조체 `flinfo`에는 보통 `fcinfo->flinfo`로 접근합니다. 매개변수 `argnum`은 0부터 시작합니다. `get_fn_expr_rettype` 대신 `get_call_result_type`을 사용할 수도 있습니다. 가변 인수가 배열로 병합되었는지 알아내는 데 사용할 수 있는 `get_fn_expr_variadic`도 있습니다. 일반 배열 타입을 받는 가변 인수 함수에서는 그런 병합이 항상 일어나므로, 이는 주로 `VARIADIC "any"` 함수에 유용합니다.

예를 들어 임의의 타입의 단일 요소를 받아 그 타입의 1차원 배열을 반환하는 함수를 작성하고 싶다고 가정합시다.

```text
PG_FUNCTION_INFO_V1(make_array);
Datum
make_array(PG_FUNCTION_ARGS)
{
    ArrayType  *result;
    Oid         element_type = get_fn_expr_argtype(fcinfo->flinfo, 0);
    Datum       element;
    bool        isnull;
    int16       typlen;
    bool        typbyval;
    char        typalign;
    int         ndims;
    int         dims[MAXDIM];
    int         lbs[MAXDIM];

    if (!OidIsValid(element_type))
        elog(ERROR, "could not determine data type of input");

    /* get the provided element, being careful in case it's NULL */
    isnull = PG_ARGISNULL(0);
    if (isnull)
        element = (Datum) 0;
    else
        element = PG_GETARG_DATUM(0);

    /* we have one dimension */
    ndims = 1;
    /* and one element */
    dims[0] = 1;
    /* and lower bound is 1 */
    lbs[0] = 1;

    /* get required info about the element type */
    get_typlenbyvalalign(element_type, &typlen, &typbyval, &typalign);

    /* now build the array */
    result = construct_md_array(&element, &isnull, ndims, dims, lbs,
                                element_type, typlen, typbyval, typalign);

    PG_RETURN_ARRAYTYPE_P(result);
}
```

다음 명령은 SQL에서 함수 `make_array`를 선언합니다.

```sql
CREATE FUNCTION make_array(anyelement) RETURNS anyarray
    AS 'DIRECTORY/funcs', 'make_array'
    LANGUAGE C IMMUTABLE;
```

C 언어 함수에서만 사용할 수 있는 다형성의 변형이 있습니다. `"any"` 타입의 매개변수를 받도록 선언할 수 있습니다. (이 타입 이름은 SQL 예약어이기도 하므로 큰따옴표로 묶어야 한다는 점에 유의하세요.) 이는 `anyelement`처럼 동작하지만, 서로 다른 `"any"` 인수가 같은 타입이도록 제한하지 않으며, 함수의 결과 타입을 결정하는 데 도움이 되지도 않습니다. C 언어 함수는 마지막 매개변수를 `VARIADIC "any"`로 선언할 수도 있습니다. 이는 임의의 타입(반드시 같은 타입일 필요는 없음)의 실제 인수 하나 이상과 일치합니다. 일반 가변 인수 함수와 달리 이 인수들은 배열로 모이지 *않으며*, 함수에 개별적으로 전달될 뿐입니다. 이 기능을 사용할 때는 `PG_NARGS()` 매크로와 위에서 설명한 방법을 사용하여 실제 인수의 개수와 타입을 판단해야 합니다. 또한 그런 함수의 사용자는 함수가 배열 요소를 개별 인수로 취급할 것으로 기대하고 함수 호출에서 `VARIADIC` 키워드를 사용하고 싶어 할 수 있습니다. 원한다면 함수 자체가 `get_fn_expr_variadic`을 사용하여 실제 인수가 `VARIADIC`으로 표시되었음을 감지한 후 그 동작을 구현해야 합니다.

## 36.10.11. 공유 메모리 {#XFUNC-SHARED-ADDIN}

### 36.10.11.1. 시작 시 공유 메모리 요청하기 {#XFUNC-SHARED-ADDIN-AT-STARTUP}

애드인은 서버 시작 시 공유 메모리를 예약할 수 있습니다. 그렇게 하려면 애드인의 공유 라이브러리를 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 지정하여 미리 로드해야 합니다. 공유 라이브러리는 `_PG_init` 함수에서 콜백을 등록해야 하며, 이 콜백은 시스템 시작의 알맞은 단계에서 호출되어 공유 메모리를 초기화합니다. 다음은 예입니다.

```text
typedef struct MyShmemData {
    LWLock      lock;    /* protects the fields below */

    ... shared memory contents ...
} MyShmemData;

static MyShmemData *MyShmem;    /* pointer to the struct in shared memory */

static void my_shmem_request(void *arg);
static void my_shmem_init(void *arg);

const ShmemCallbacks my_shmem_callbacks = {
    .request_fn = my_shmem_request,
    .init_fn = my_shmem_init,
};

/*
 * Module load callback
 */
void
_PG_init(void)
{
    /*
     * In order to create our shared memory area, we have to be loaded via
     * shared_preload_libraries.
     */
    if (!process_shared_preload_libraries_in_progress)
        return;

    /* Register our shared memory needs */
    RegisterShmemCallbacks(&my_shmem_callbacks);
}

/* callback to request shmem space */
static void
my_shmem_request(void *arg)
{
    ShmemRequestStruct(.name = "My shmem area",
                       .size = sizeof(MyShmemData),
                       .ptr = (void **) &MyShmem,
        );
}

/* callback to initialize the contents of the MyShmem area at startup */
static void
my_shmem_init(void *arg)
{
    int         tranche_id;

    /* Initialize the lock */
    tranche_id = LWLockNewTrancheId("my tranche name");
    LWLockInitialize(&MyShmem->lock, tranche_id);

    ... initialize the rest of MyShmem fields ...
}
```

`request_fn` 콜백은 시스템 시작 중, 공유 메모리가 할당되기 전에 호출됩니다. 이 콜백은 `ShmemRequestStruct()`를 호출하여 애드인에 필요한 공유 메모리를 등록해야 합니다. `ShmemRequestStruct()`는 메모리를 즉시 할당하거나 초기화하지 않으며, 시작 순서의 나중에 할당될 공간을 등록할 뿐이라는 점에 유의하세요. 메모리는 할당될 때 0으로 초기화됩니다. 더 복잡한 초기화가 필요하면 `init_fn()` 콜백을 설정하세요. 이 콜백은 메모리가 할당되고 0으로 초기화된 후, 다른 프로세스가 실행되기 전에 호출되므로 잠금이 필요하지 않습니다.

Windows에서는 `attach_fn` 콜백이 있으면 모든 백엔드 시작 시에도 추가로 호출됩니다. 이는 다른 시스템에서는 `fork()`를 통해 상속되는, 공유 메모리 영역과 관련된 추가 백엔드별 상태를 초기화하는 데 사용할 수 있습니다.

공유 메모리를 할당하는 예는 PostgreSQL 소스 트리의 `contrib/pg_stat_statements/pg_stat_statements.c`에서 찾을 수 있습니다.

### 36.10.11.2. 시작 후 `ShmemRequestStruct`로 공유 메모리 요청하기 {#XFUNC-SHARED-ADDIN-AFTER-STARTUP}

`ShmemRequestStruct()`는 시스템 시작 후에도 호출할 수 있으며, 이는 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 지정하지 않은 애드인 라이브러리에서 작은 할당을 허용하는 데 유용합니다. 하지만 시작 후에는 사용할 수 있는 공유 메모리가 충분하지 않으면 할당이 실패할 수 있습니다. 시스템은 시작 후의 할당을 위해 약간의 메모리를 예약하지만 그 예약은 작습니다.

기본적으로 `RegisterShmemCallbacks()`는 시스템 시작 후에 호출하면 오류로 실패합니다. 시작 후에 사용하려면 인수 `ShmemCallbacks` 구조체에 `SHMEM_CALLBACKS_ALLOW_AFTER_STARTUP` 플래그를 설정하여 위험을 인지했음을 나타내야 합니다.

시작 후에 `RegisterShmemCallbacks()`를 호출하면, 요청한 메모리 영역이 다른 백엔드에 의해 이미 초기화되었는지에 따라 적절한 콜백을 즉시 호출합니다. 콜백은 내부 잠금(ShmemIndexLock)을 보유한 상태에서 호출되며, 이는 두 백엔드가 동시에 메모리 영역을 초기화하려고 하는 경쟁 조건을 방지합니다. 어떤 이유로든 할당이나 초기화가 실패하면 공유 메모리 영역은 버려진 상태로 남으며, 서버를 재시작할 때까지 이를 연결하거나 다시 초기화하려는 모든 시도는 실패합니다.

이미 할당된 공유 메모리 영역에 연결하는 백엔드는 보통 그 영역을 할당하는 데 사용한 것과 같은 `size`를 `ShmemRequestStruct()`에 전달해야 합니다. 일치하지 않으면 오류가 발생합니다. 연결하는 백엔드가 크기를 미리 알지 못하면 대신 `SHMEM_ATTACH_UNKNOWN_SIZE`를 전달하여 이 교차 검사를 건너뛸 수 있습니다. `SHMEM_ATTACH_UNKNOWN_SIZE`는 이미 존재하는 영역에 연결하는 데만 사용할 수 있습니다. 영역을 할당하기 전에 사용하면 오류가 발생합니다.

### 36.10.11.3. 시작 후 동적 공유 메모리 할당하기 {#XFUNC-SHARED-ADDIN-DYNAMIC}

서버 시작 후에 할 수 있는, 공유 메모리를 예약하는 더 유연한 다른 방법이 있습니다. 그렇게 하려면 공유 메모리를 사용할 각 백엔드가 다음을 호출하여 그에 대한 포인터를 얻어야 합니다.

```text
void *GetNamedDSMSegment(const char *name, size_t size,
                         void (*init_callback) (void *ptr, void *arg),
                         bool *found, void *arg)
```

주어진 이름의 동적 공유 메모리 세그먼트가 아직 존재하지 않으면, 이 함수는 세그먼트를 할당하고 제공된 `init_callback` 콜백 함수로 초기화합니다. 세그먼트가 이미 다른 백엔드에 의해 할당되고 초기화되었으면, 이 함수는 단순히 기존 동적 공유 메모리 세그먼트를 현재 백엔드에 연결합니다. 전자의 경우 `GetNamedDSMSegment`는 `void *arg` 인수를 `init_callback`에 전달합니다. 이는 여러 DSM 세그먼트에 초기화 콜백 함수를 재사용하는 데 특히 유용합니다.

`GetNamedDSMSegment`는 하나의 백엔드만 세그먼트를 할당하고 초기화하며, 다른 모든 백엔드는 완전히 할당되고 초기화된 세그먼트에 대한 포인터를 받도록 보장합니다.

`GetNamedDSMSegment`의 완전한 사용 예는 PostgreSQL 소스 트리의 `src/test/modules/test_dsm_registry/test_dsm_registry.c`에서 찾을 수 있습니다.

## 36.10.12. LWLock {#XFUNC-ADDIN-LWLOCKS}

### 36.10.12.1. 시작 시 LWLock 요청하기 {#XFUNC-ADDIN-LWLOCKS-AT-STARTUP}

애드인은 서버 시작 시 LWLock을 예약할 수 있습니다. 서버 시작 시 예약하는 공유 메모리와 마찬가지로, 애드인의 공유 라이브러리를 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 지정하여 미리 로드해야 하며, 공유 라이브러리는 `_PG_init` 함수에서 `shmem_request_hook`을 등록해야 합니다. 이 `shmem_request_hook`은 다음을 호출하여 LWLock을 예약할 수 있습니다.

```text
void RequestNamedLWLockTranche(const char *tranche_name, int num_lwlocks)
```

이는 `num_lwlocks`개의 LWLock 배열을 `tranche_name`이라는 이름으로 사용할 수 있도록 보장합니다. 이 배열에 대한 포인터는 다음을 호출하여 얻을 수 있습니다.

```text
LWLockPadded *GetNamedLWLockTranche(const char *tranche_name)
```

### 36.10.12.2. 시작 후 LWLock 요청하기 {#XFUNC-ADDIN-LWLOCKS-AFTER-STARTUP}

서버 시작 후에, 그리고 `shmem_request_hook` 밖에서 할 수 있는, LWLock을 얻는 더 유연한 다른 방법이 있습니다. 그렇게 하려면 먼저 다음을 호출하여 `tranche_id`를 할당하세요.

```text
int LWLockNewTrancheId(const char *name)
```

다음으로 새 `tranche_id`를 인수로 전달하여 각 LWLock을 초기화하세요.

```text
void LWLockInitialize(LWLock *lock, int tranche_id)
```

공유 메모리와 비슷하게, 각 백엔드는 하나의 프로세스만 새 `tranche_id`를 할당하고 각 새 LWLock을 초기화하도록 보장해야 합니다. 이를 수행하는 한 가지 방법은 `AddinShmemInitLock`을 배타적으로 보유한 상태에서 공유 메모리 초기화 코드 안에서만 이 함수들을 호출하는 것입니다. `GetNamedDSMSegment`를 사용하는 경우, `init_callback` 콜백 함수에서 이 함수들을 호출하면 경쟁 조건을 피하기에 충분합니다.

`LWLockNewTrancheId`와 `LWLockInitialize`의 완전한 사용 예는 PostgreSQL 소스 트리의 `contrib/pg_prewarm/autoprewarm.c`에서 찾을 수 있습니다.

## 36.10.13. 사용자 정의 대기 이벤트 {#XFUNC-ADDIN-WAIT-EVENTS}

애드인은 다음을 호출하여 대기 이벤트 타입 `Extension` 아래에 사용자 정의 대기 이벤트를 정의할 수 있습니다.

```text
uint32 WaitEventExtensionNew(const char *wait_event_name)
```

대기 이벤트는 사용자에게 보이는 사용자 정의 문자열과 연관됩니다. 예는 PostgreSQL 소스 트리의 `src/test/modules/worker_spi`에서 찾을 수 있습니다.

사용자 정의 대기 이벤트는 [`pg_stat_activity`](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW)에서 볼 수 있습니다.

```text
=# SELECT wait_event_type, wait_event FROM pg_stat_activity
     WHERE backend_type ~ 'worker_spi';
 wait_event_type |  wait_event
-----------------+---------------
 Extension       | WorkerSpiMain
(1 row)
```

## 36.10.14. 주입 지점 {#XFUNC-ADDIN-INJECTION-POINTS}

주어진 `name`을 가진 주입 지점(injection point)은 다음 매크로를 사용하여 선언합니다.

```text
INJECTION_POINT(name, arg);
```

서버 코드 안의 전략적 지점에 이미 선언된 주입 지점이 몇 개 있습니다. 새 주입 지점을 추가한 후, 그 주입 지점을 바이너리에서 사용할 수 있게 하려면 코드를 컴파일해야 합니다. C 언어로 작성한 애드인은 같은 매크로를 사용하여 자체 코드에 주입 지점을 선언할 수 있습니다. 주입 지점 이름에는 소문자를 사용하고 단어는 대시로 구분해야 합니다. `arg`는 실행 시점에 콜백에 주어지는 선택적 인수 값입니다.

주입 지점을 실행하려면 작은 양의 메모리를 할당해야 할 수 있으며, 이는 실패할 수 있습니다. 동적 할당이 허용되지 않는 임계 구역에 주입 지점이 필요하면, 다음 매크로를 사용하는 2단계 접근 방식을 쓸 수 있습니다.

```text
INJECTION_POINT_LOAD(name);
INJECTION_POINT_CACHED(name, arg);
```

임계 구역에 들어가기 전에 `INJECTION_POINT_LOAD`를 호출하세요. 이는 공유 메모리 상태를 확인하고, 활성 상태이면 콜백을 백엔드 전용 메모리에 로드합니다. 임계 구역 안에서는 `INJECTION_POINT_CACHED`를 사용하여 콜백을 실행하세요.

애드인은 다음을 호출하여 이미 선언된 주입 지점에 콜백을 연결할 수 있습니다.

```text
extern void InjectionPointAttach(const char *name,
                                 const char *library,
                                 const char *function,
                                 const void *private_data,
                                 int private_data_size);
```

`name`은 주입 지점의 이름이며, 실행 중에 이 지점에 도달하면 `library`에서 로드한 `function`을 실행합니다. `private_data`는 크기가 `private_data_size`인 전용 데이터 영역이며, 실행될 때 콜백에 인수로 주어집니다.

다음은 `InjectionPointCallback`에 대한 콜백의 예입니다.

```text
static void
custom_injection_callback(const char *name,
                          const void *private_data,
                          void *arg)
{
    uint32 wait_event_info = WaitEventInjectionPointNew(name);

    pgstat_report_wait_start(wait_event_info);
    elog(NOTICE, "%s: executed custom callback", name);
    pgstat_report_wait_end();
}
```

이 콜백은 심각도 `NOTICE`로 서버 오류 로그에 메시지를 출력하지만, 콜백은 더 복잡한 논리를 구현할 수 있습니다.

주입 지점에 도달했을 때 수행할 동작을 정의하는 다른 방법은 테스트 코드를 일반 소스 코드와 나란히 추가하는 것입니다. 이는 예를 들어 동작이 로드된 모듈에서 접근할 수 없는 지역 변수에 의존하는 경우 유용할 수 있습니다. 그러면 `IS_INJECTION_POINT_ATTACHED` 매크로를 사용하여 주입 지점이 연결되어 있는지 확인할 수 있습니다. 예를 들면 다음과 같습니다.

```text
#ifdef USE_INJECTION_POINTS
if (IS_INJECTION_POINT_ATTACHED("before-foobar"))
{
    /* change a local variable if injection point is attached */
    local_var = 123;

    /* also execute the callback */
    INJECTION_POINT_CACHED("before-foobar", NULL);
}
#endif
```

`IS_INJECTION_POINT_ATTACHED` 매크로는 주입 지점에 연결된 콜백을 실행하지 않는다는 점에 유의하세요. 콜백을 실행하려면 위의 예처럼 `INJECTION_POINT_CACHED`도 호출해야 합니다.

선택적으로 다음을 호출하여 주입 지점의 연결을 해제할 수 있습니다.

```text
extern bool InjectionPointDetach(const char *name);
```

성공하면 `true`가 반환되고, 그렇지 않으면 `false`가 반환됩니다.

주입 지점에 연결된 콜백은 `InjectionPointAttach`가 호출된 후에 시작된 백엔드를 포함하여 모든 백엔드에서 사용할 수 있습니다. 서버가 실행되는 동안, 또는 `InjectionPointDetach`를 사용하여 주입 지점의 연결을 해제할 때까지 연결된 상태로 유지됩니다.

예는 PostgreSQL 소스 트리의 `src/test/modules/injection_points`에서 찾을 수 있습니다.

주입 지점을 활성화하려면 `configure`에서는 `--enable-injection-points`, Meson에서는 `-Dinjection_points=true`가 필요합니다.

## 36.10.15. 사용자 정의 누적 통계 {#XFUNC-ADDIN-CUSTOM-CUMULATIVE-STATISTICS}

C 언어로 작성한 애드인은 [누적 통계 시스템](monitoring-stats.md#MONITORING-STATS-SETUP)에 등록된 사용자 정의 유형의 누적 통계를 사용할 수 있습니다.

먼저 등록할 사용자 정의 유형과 관련된 모든 정보를 포함하는 `PgStat_KindInfo`를 정의하세요. 예를 들면 다음과 같습니다.

```text
static const PgStat_KindInfo custom_stats = {
    .name = "custom_stats",
    .fixed_amount = false,
    .shared_size = sizeof(PgStatShared_Custom),
    .shared_data_off = offsetof(PgStatShared_Custom, stats),
    .shared_data_len = sizeof(((PgStatShared_Custom *) 0)->stats),
    .pending_size = sizeof(PgStat_StatCustomEntry),
}
```

그런 다음 이 사용자 정의 유형을 사용해야 하는 각 백엔드는 `pgstat_register_kind`와, 이 유형의 통계와 관련된 항목을 저장하는 데 사용할 고유 ID로 이를 등록해야 합니다.

```text
extern PgStat_Kind pgstat_register_kind(PgStat_Kind kind,
                                        const PgStat_KindInfo *kind_info);
```

새 확장을 개발하는 동안에는 `kind`에 `PGSTAT_KIND_EXPERIMENTAL`을 사용하세요. 확장을 사용자에게 릴리스할 준비가 되면 [Custom Cumulative Statistics](https://wiki.postgresql.org/wiki/CustomCumulativeStats) 페이지에서 kind ID를 예약하세요.

`PgStat_KindInfo`의 API에 관한 자세한 내용은 `src/include/utils/pgstat_internal.h`에서 찾을 수 있습니다.

등록된 통계 유형은 이름, 그리고 공유 메모리에서 서버 전체에 공유되는 고유 ID와 연관됩니다. 사용자 정의 유형의 통계를 사용하는 각 백엔드는 각 사용자 정의 `PgStat_KindInfo`의 정보를 저장하는 로컬 캐시를 유지합니다.

사용자 정의 누적 통계 유형을 구현하는 확장 모듈을 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 넣어 PostgreSQL 시작 중 일찍 로드되게 하세요.

사용자 정의 통계를 등록하고 사용하는 방법을 설명하는 예는 `src/test/modules/test_custom_stats`에서 찾을 수 있습니다.

## 36.10.16. 확장에 C++ 사용 {#EXTEND-CPP}

PostgreSQL 백엔드는 C로 작성되어 있지만, 다음 지침을 따르면 C++로 확장을 작성할 수 있습니다.

-   백엔드가 접근하는 모든 함수는 백엔드에 C 인터페이스를 제공해야 합니다. 그러면 이 C 함수들이 C++ 함수를 호출할 수 있습니다. 예를 들어 백엔드가 접근하는 함수에는 `extern "C"` 링키지가 필요합니다. 이는 백엔드와 C++ 코드 사이에서 포인터로 전달되는 모든 함수에도 필요합니다.

-   적절한 할당 해제 방법을 사용하여 메모리를 해제하세요. 예를 들어 대부분의 백엔드 메모리는 `palloc()`을 사용하여 할당되므로 `pfree()`를 사용하여 해제하세요. 그런 경우 C++의 `delete`를 사용하면 실패합니다.

-   예외가 C 코드로 전파되지 않게 하세요(모든 `extern "C"` 함수의 최상위 수준에 모든 예외를 잡는 블록을 사용하세요). 메모리 부족과 같은 사건이 여전히 예외를 발생시킬 수 있으므로, C++ 코드가 명시적으로 예외를 발생시키지 않더라도 이는 필요합니다. 모든 예외를 잡아서 적절한 오류를 C 인터페이스로 다시 전달해야 합니다. 가능하면 C++를 `-fno-exceptions`로 컴파일하여 예외를 완전히 없애세요. 그런 경우 C++ 코드에서 실패를 확인해야 합니다. 예를 들어 `new()`가 NULL을 반환하는지 확인하세요.

-   C++ 코드에서 백엔드 함수를 호출하는 경우 C++ 호출 스택에 평범한 자료 구조(POD)만 들어 있도록 하세요. 백엔드 오류는 멀리 떨어진 `longjmp()`를 생성하며, 이는 POD가 아닌 객체가 있는 C++ 호출 스택을 제대로 되감지 않기 때문에 이것이 필요합니다.

요약하면, C++ 코드를 백엔드와 접속하는 `extern "C"` 함수들의 벽 뒤에 두고, 예외, 메모리, 호출 스택의 누출을 피하는 것이 가장 좋습니다.
