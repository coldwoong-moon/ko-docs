<!-- 원문: https://www.postgresql.org/docs/19/ecpg-variables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.4. 호스트 변수 사용하기 {#ECPG-VARIABLES}

[34.3절](ecpg-commands.md)에서 임베디드 SQL 프로그램에서 SQL 문을 실행하는 방법을 살펴보았습니다. 그중 일부 문은 고정된 값만 사용했으며, 사용자가 제공한 값을 문에 삽입하거나 쿼리가 반환한 값을 프로그램이 처리하게 하는 방법은 제공하지 않았습니다. 그런 종류의 문은 실제 애플리케이션에서 별로 유용하지 않습니다. 이 절에서는 *호스트 변수*라는 간단한 메커니즘을 사용하여 C 프로그램과 임베디드 SQL 문 사이에서 데이터를 전달하는 방법을 자세히 설명합니다. 임베디드 SQL 프로그램에서는 SQL 문을 *호스트 언어*인 C 프로그램 코드 안의 *게스트*로 간주합니다. 그래서 C 프로그램의 변수를 *호스트 변수*라고 합니다.

PostgreSQL 백엔드와 ECPG 애플리케이션 사이에서 값을 교환하는 또 다른 방법은 [34.7절](ecpg-descriptors.md)에서 설명하는 SQL 디스크립터를 사용하는 것입니다.

## 34.4.1. 개요 {#ECPG-VARIABLES-OVERVIEW}

임베디드 SQL에서는 C 프로그램과 SQL 문 사이에 데이터를 전달하는 일이 특히 간단합니다. 프로그램이 데이터를 문에 붙여 넣게 하면 값을 올바르게 따옴표로 묶는 등 여러 가지 복잡한 문제가 따르지만, 그 대신 C 변수의 이름 앞에 콜론을 붙여 SQL 문에 쓰기만 하면 됩니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL INSERT INTO sometable VALUES (:v1, 'foo', :v2);
```

이 문은 `v1`과 `v2`라는 두 C 변수를 참조하며, 일반 SQL 문자열 리터럴도 사용합니다. 이는 어느 한 종류의 데이터만 사용하도록 제한되지 않는다는 것을 보여 줍니다.

SQL 문에 C 변수를 삽입하는 이 방식은 SQL 문에서 값 표현식이 예상되는 곳이면 어디서나 작동합니다.

## 34.4.2. 선언 섹션 {#ECPG-DECLARE-SECTIONS}

쿼리의 매개변수처럼 프로그램에서 데이터베이스로 데이터를 전달하거나, 데이터베이스에서 프로그램으로 데이터를 다시 전달하려면, 이 데이터를 담을 C 변수를 특별히 표시된 섹션에서 선언하여 임베디드 SQL 전처리기가 그 변수를 알 수 있게 해야 합니다.

이 섹션은 다음으로 시작합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
```

그리고 다음으로 끝납니다.

```text
EXEC SQL END DECLARE SECTION;
```

이 두 줄 사이에는 다음과 같은 일반적인 C 변수 선언이 있어야 합니다.

```text
int   x = 4;
char  foo[16], bar[16];
```

보다시피 변수에 초깃값을 선택적으로 할당할 수 있습니다. 변수의 스코프는 프로그램 안에서 선언 섹션이 있는 위치에 따라 결정됩니다. 선언 섹션을 암시적으로 생성하는 다음 구문으로도 변수를 선언할 수 있습니다.

```text
EXEC SQL int i = 4;
```

프로그램에는 원하는 만큼 많은 선언 섹션을 둘 수 있습니다.

선언은 일반 C 변수로 출력 파일에도 그대로 출력되므로 다시 선언할 필요가 없습니다. SQL 명령에서 사용하지 않을 변수는 이 특수한 섹션 밖에서 평소처럼 선언할 수 있습니다.

구조체나 공용체의 정의도 `DECLARE` 섹션 안에 있어야 합니다. 그렇지 않으면 전처리기가 정의를 알지 못하므로 이러한 타입을 처리할 수 없습니다.

## 34.4.3. 쿼리 결과 가져오기 {#ECPG-RETRIEVING}

이제 프로그램이 생성한 데이터를 SQL 명령에 전달할 수 있습니다. 그렇다면 쿼리의 결과는 어떻게 가져올까요? 이를 위해 임베디드 SQL은 일반적인 명령인 `SELECT`와 `FETCH`의 특수한 변형을 제공합니다. 이 명령들에는 가져온 값을 어떤 호스트 변수에 저장할지 지정하는 특수한 `INTO` 절이 있습니다. `SELECT`는 단일 행만 반환하는 쿼리에 사용하고, `FETCH`는 커서를 사용하여 여러 행을 반환하는 쿼리에 사용합니다.

다음은 예제입니다.

```text
/*
 * assume this table:
 * CREATE TABLE test1 (a int, b varchar(50));
 */

EXEC SQL BEGIN DECLARE SECTION;
int v1;
VARCHAR v2;
EXEC SQL END DECLARE SECTION;

 ...

EXEC SQL SELECT a, b INTO :v1, :v2 FROM test;
```

즉 `INTO` 절은 select 목록과 `FROM` 절 사이에 나타납니다. select 목록의 요소 수와 `INTO` 뒤의 목록(대상 목록이라고도 함)의 요소 수는 같아야 합니다.

다음은 `FETCH` 명령을 사용하는 예입니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
int v1;
VARCHAR v2;
EXEC SQL END DECLARE SECTION;

 ...

EXEC SQL DECLARE foo CURSOR FOR SELECT a, b FROM test;

 ...

do
{
    ...
    EXEC SQL FETCH NEXT FROM foo INTO :v1, :v2;
    ...
} while (...);
```

여기서 `INTO` 절은 모든 일반 절 뒤에 나타납니다.

## 34.4.4. 타입 매핑 {#ECPG-VARIABLES-TYPE-MAPPING}

쿼리 결과를 서버에서 가져오거나 입력 매개변수가 있는 SQL 문을 실행할 때처럼, ECPG 애플리케이션이 PostgreSQL 서버와 C 애플리케이션 사이에서 값을 교환할 때는 PostgreSQL 데이터 타입과 호스트 언어 변수 타입(구체적으로는 C 언어 데이터 타입) 사이에서 값을 변환해야 합니다. ECPG의 핵심 중 하나는 대부분의 경우 이를 자동으로 처리해 준다는 것입니다.

이 점에서 데이터 타입에는 두 종류가 있습니다. `integer`와 `text` 같은 일부 단순한 PostgreSQL 데이터 타입은 애플리케이션이 직접 읽고 쓸 수 있습니다. `timestamp`와 `numeric` 같은 다른 PostgreSQL 데이터 타입은 특수한 라이브러리 함수를 통해서만 접근할 수 있습니다. [34.4.4.2절](#ECPG-SPECIAL-TYPES)을 참고하세요.

[표 34.1](#ECPG-DATATYPE-HOSTVARS-TABLE)은 어떤 PostgreSQL 데이터 타입이 어떤 C 데이터 타입에 대응하는지 보여 줍니다. 특정 PostgreSQL 데이터 타입의 값을 보내거나 받으려면 선언 섹션에서 대응하는 C 데이터 타입의 C 변수를 선언해야 합니다.

<a id="ECPG-DATATYPE-HOSTVARS-TABLE"></a>**표 34.1. PostgreSQL 데이터 타입과 C 변수 타입 간의 매핑**

| PostgreSQL 데이터 타입 | 호스트 변수 타입 |
| --- | --- |
| `smallint` | `short` |
| `integer` | `int` |
| `bigint` | `long long int` |
| `decimal` | `decimal`[^1] |
| `numeric` | `numeric`[^1] |
| `real` | `float` |
| `double precision` | `double` |
| `smallserial` | `short` |
| `serial` | `int` |
| `bigserial` | `long long int` |
| `oid` | `unsigned int` |
| `character(n)`, `varchar(n)`, `text` | `char[n+1]`, `VARCHAR[n+1]` |
| `name` | `char[NAMEDATALEN]` |
| `timestamp` | `timestamp`[^1] |
| `interval` | `interval`[^1] |
| `date` | `date`[^1] |
| `boolean` | `bool`[^2] |
| `bytea` | `char *`, `bytea[n]` |

### 34.4.4.1. 문자열 처리하기 {#ECPG-CHAR}

`varchar`와 `text` 같은 SQL 문자열 데이터 타입을 처리하기 위해 호스트 변수를 선언하는 방법은 두 가지입니다.

한 가지 방법은 `char`의 배열인 `char[]`를 사용하는 것입니다. 이것은 C에서 문자 데이터를 처리하는 가장 일반적인 방법입니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    char str[50];
EXEC SQL END DECLARE SECTION;
```

길이는 직접 관리해야 한다는 점에 유의하세요. 이 호스트 변수를 49자보다 긴 문자열을 반환하는 쿼리의 대상 변수로 사용하면 버퍼 오버플로가 발생합니다.

다른 방법은 ECPG가 제공하는 특수한 타입인 `VARCHAR` 타입을 사용하는 것입니다. `VARCHAR` 타입의 배열 정의는 변수마다 이름 있는 `struct`로 변환됩니다. 다음과 같은 선언은

```text
VARCHAR var[180];
```

다음과 같이 변환됩니다.

```text
struct varchar_var { int len; char arr[180]; } var;
```

멤버 `arr`은 끝의 0 바이트를 포함한 문자열을 담습니다. 따라서 문자열을 `VARCHAR` 호스트 변수에 저장하려면 0 바이트 종료 문자를 포함한 길이로 호스트 변수를 선언해야 합니다. 멤버 `len`은 `arr`에 저장된 문자열에서 끝의 0 바이트를 제외한 길이를 담습니다. 호스트 변수를 쿼리의 입력으로 사용할 때 `strlen(arr)`과 `len`이 다르면 더 짧은 쪽을 사용합니다.

`VARCHAR`는 대문자나 소문자로 쓸 수 있지만, 대소문자를 섞어 쓸 수는 없습니다.

`char` 호스트 변수와 `VARCHAR` 호스트 변수는 다른 SQL 타입의 값도 담을 수 있으며, 이 값은 문자열 형태로 저장됩니다.

### 34.4.4.2. 특수 데이터 타입에 접근하기 {#ECPG-SPECIAL-TYPES}

ECPG에는 PostgreSQL 서버의 일부 특수한 데이터 타입과 쉽게 상호작용할 수 있게 해 주는 특수 타입이 있습니다. 특히 `numeric`, `decimal`, `date`, `timestamp`, `interval` 타입에 대한 지원을 구현합니다. 이 데이터 타입은 내부 구조가 복잡하므로 기본 호스트 변수 타입(`int`, `long long int`, `char[]` 등)에 유용하게 매핑할 수 없습니다. 애플리케이션은 호스트 변수를 특수 타입으로 선언하고 pgtypes 라이브러리의 함수로 접근하여 이러한 타입을 다룹니다. [34.6절](ecpg-pgtypes.md)에서 자세히 설명하는 pgtypes 라이브러리에는 이 타입을 다루는 기본 함수가 들어 있으므로, 예를 들어 타임스탬프에 간격을 더하기 위해 SQL 서버에 쿼리를 보낼 필요가 없습니다.

이어지는 하위 절에서는 이러한 특수 데이터 타입을 설명합니다. pgtypes 라이브러리 함수에 대한 자세한 내용은 [34.6절](ecpg-pgtypes.md)을 참고하세요.

#### 34.4.4.2.1. timestamp, date {#ECPG-SPECIAL-TYPES-TIMESTAMP-DATE}

다음은 ECPG 호스트 애플리케이션에서 `timestamp` 변수를 처리하는 패턴입니다.

먼저 프로그램에 `timestamp` 타입의 헤더 파일을 포함해야 합니다.

```text
#include <pgtypes_timestamp.h>
```

다음으로 선언 섹션에서 호스트 변수를 `timestamp` 타입으로 선언합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
timestamp ts;
EXEC SQL END DECLARE SECTION;
```

그리고 호스트 변수로 값을 읽어 들인 뒤 pgtypes 라이브러리 함수를 사용하여 처리합니다. 다음 예에서는 `PGTYPEStimestamp_to_asc()` 함수로 `timestamp` 값을 텍스트(ASCII) 형태로 변환합니다.

```text
EXEC SQL SELECT now()::timestamp INTO :ts;

printf("ts = %s\n", PGTYPEStimestamp_to_asc(ts));
```

이 예는 다음과 같은 결과를 보여 줍니다.

```text
ts = 2010-06-27 18:03:56.949343
```

DATE 타입도 같은 방식으로 처리할 수 있습니다. 프로그램에 `pgtypes_date.h`를 포함하고, 호스트 변수를 date 타입으로 선언하고, `PGTYPESdate_to_asc()` 함수를 사용하여 DATE 값을 텍스트 형태로 변환해야 합니다. pgtypes 라이브러리 함수에 대한 자세한 내용은 [34.6절](ecpg-pgtypes.md)을 참고하세요.

#### 34.4.4.2.2. interval {#ECPG-TYPE-INTERVAL}

`interval` 타입의 처리도 `timestamp` 타입 및 `date` 타입과 비슷합니다. 하지만 `interval` 타입 값에는 메모리를 명시적으로 할당해야 합니다. 즉 변수의 메모리 공간을 스택 메모리가 아니라 힙 메모리에 할당해야 합니다.

다음은 예제 프로그램입니다.

```text
#include <stdio.h>
#include <stdlib.h>
#include <pgtypes_interval.h>

int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    interval *in;
EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO testdb;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    in = PGTYPESinterval_new();
    EXEC SQL SELECT '1 min'::interval INTO :in;
    printf("interval = %s\n", PGTYPESinterval_to_asc(in));
    PGTYPESinterval_free(in);

    EXEC SQL COMMIT;
    EXEC SQL DISCONNECT ALL;
    return 0;
}
```

#### 34.4.4.2.3. numeric, decimal {#ECPG-TYPE-NUMERIC-DECIMAL}

`numeric` 타입과 `decimal` 타입의 처리는 `interval` 타입과 비슷합니다. 포인터를 정의하고, 힙에 메모리 공간을 할당하고, pgtypes 라이브러리 함수를 사용하여 변수에 접근해야 합니다. pgtypes 라이브러리 함수에 대한 자세한 내용은 [34.6절](ecpg-pgtypes.md)을 참고하세요.

`decimal` 타입 전용으로 제공되는 함수는 없습니다. 추가로 처리하려면 애플리케이션이 pgtypes 라이브러리 함수를 사용하여 `numeric` 변수로 변환해야 합니다.

다음은 `numeric` 타입 변수와 `decimal` 타입 변수를 처리하는 예제 프로그램입니다.

```text
#include <stdio.h>
#include <stdlib.h>
#include <pgtypes_numeric.h>

EXEC SQL WHENEVER SQLERROR STOP;

int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    numeric *num;
    numeric *num2;
    decimal *dec;
EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO testdb;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    num = PGTYPESnumeric_new();
    dec = PGTYPESdecimal_new();

    EXEC SQL SELECT 12.345::numeric(4,2), 23.456::decimal(4,2) INTO :num, :dec;

    printf("numeric = %s\n", PGTYPESnumeric_to_asc(num, 0));
    printf("numeric = %s\n", PGTYPESnumeric_to_asc(num, 1));
    printf("numeric = %s\n", PGTYPESnumeric_to_asc(num, 2));

    /* Convert decimal to numeric to show a decimal value. */
    num2 = PGTYPESnumeric_new();
    PGTYPESnumeric_from_decimal(dec, num2);

    printf("decimal = %s\n", PGTYPESnumeric_to_asc(num2, 0));
    printf("decimal = %s\n", PGTYPESnumeric_to_asc(num2, 1));
    printf("decimal = %s\n", PGTYPESnumeric_to_asc(num2, 2));

    PGTYPESnumeric_free(num2);
    PGTYPESdecimal_free(dec);
    PGTYPESnumeric_free(num);

    EXEC SQL COMMIT;
    EXEC SQL DISCONNECT ALL;
    return 0;
}
```

#### 34.4.4.2.4. bytea {#ECPG-SPECIAL-TYPES-BYTEA}

`bytea` 타입의 처리는 `VARCHAR`와 비슷합니다. `bytea` 타입의 배열 정의는 변수마다 이름 있는 struct로 변환됩니다. 다음과 같은 선언은

```text
bytea var[180];
```

다음과 같이 변환됩니다.

```text
struct bytea_var { int len; char arr[180]; } var;
```

멤버 `arr`은 바이너리 형식 데이터를 담습니다. `VARCHAR`와 달리 `'\0'`도 데이터의 일부로 처리할 수 있습니다. 데이터는 ecpglib이 16진수 형식과 상호 변환하여 보내고 받습니다.

!!! note "Note"

    `bytea` 변수는 [bytea_output](runtime-config-client.md#GUC-BYTEA-OUTPUT)이 `hex`로 설정된 경우에만 사용할 수 있습니다.

### 34.4.4.3. 기본 타입이 아닌 타입의 호스트 변수 {#ECPG-VARIABLES-NONPRIMITIVE-C}

호스트 변수로 배열, typedef, 구조체, 포인터도 사용할 수 있습니다.

#### 34.4.4.3.1. 배열 {#ECPG-VARIABLES-ARRAYS}

배열을 호스트 변수로 사용하는 경우는 두 가지입니다. 첫 번째는 [34.4.4.1절](#ECPG-CHAR)에서 설명한 것처럼 `char[]`나 `VARCHAR[]`에 텍스트 문자열을 저장하는 방법입니다. 두 번째는 커서를 사용하지 않고 쿼리 결과에서 여러 행을 가져오는 것입니다. 배열이 없으면 여러 행으로 이루어진 쿼리 결과를 처리하기 위해 커서와 `FETCH` 명령을 사용해야 합니다. 하지만 배열 호스트 변수를 사용하면 여러 행을 한꺼번에 받을 수 있습니다. 배열의 길이는 모든 행을 수용할 수 있도록 정의해야 하며, 그렇지 않으면 버퍼 오버플로가 발생할 가능성이 큽니다.

다음 예는 `pg_database` 시스템 테이블을 스캔하여 사용 가능한 데이터베이스의 모든 OID와 이름을 보여 줍니다.

```text
int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    int dbid[8];
    char dbname[8][16];
    int i;
EXEC SQL END DECLARE SECTION;

    memset(dbname, 0, sizeof(char)* 16 * 8);
    memset(dbid, 0, sizeof(int) * 8);

    EXEC SQL CONNECT TO testdb;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    /* Retrieve multiple rows into arrays at once. */
    EXEC SQL SELECT oid,datname INTO :dbid, :dbname FROM pg_database;

    for (i = 0; i < 8; i++)
        printf("oid=%d, dbname=%s\n", dbid[i], dbname[i]);

    EXEC SQL COMMIT;
    EXEC SQL DISCONNECT ALL;
    return 0;
}
```

이 예는 다음 결과를 보여 줍니다. (정확한 값은 로컬 환경에 따라 다릅니다.)

```text
oid=1, dbname=template1
oid=11510, dbname=template0
oid=11511, dbname=postgres
oid=313780, dbname=testdb
oid=0, dbname=
oid=0, dbname=
oid=0, dbname=
```

#### 34.4.4.3.2. 구조체 {#ECPG-VARIABLES-STRUCT}

멤버 이름이 쿼리 결과의 열 이름과 일치하는 구조체를 사용하여 여러 열을 한꺼번에 가져올 수 있습니다. 구조체를 사용하면 여러 열 값을 하나의 호스트 변수로 처리할 수 있습니다.

다음 예는 `pg_database` 시스템 테이블에서 `pg_database_size()` 함수를 사용하여 사용 가능한 데이터베이스의 OID, 이름, 크기를 가져옵니다. 이 예에서는 `SELECT` 결과의 각 열과 이름이 일치하는 멤버를 가진 구조체 변수 `dbinfo_t`를 사용하여, `FETCH` 문에 여러 호스트 변수를 넣지 않고 결과 행 하나를 가져옵니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    typedef struct
    {
       int oid;
       char datname[65];
       long long int size;
    } dbinfo_t;

    dbinfo_t dbval;
EXEC SQL END DECLARE SECTION;

    memset(&dbval, 0, sizeof(dbinfo_t));

    EXEC SQL DECLARE cur1 CURSOR FOR SELECT oid, datname, pg_database_size(oid) AS size FROM pg_database;
    EXEC SQL OPEN cur1;

    /* when end of result set reached, break out of while loop */
    EXEC SQL WHENEVER NOT FOUND DO BREAK;

    while (1)
    {
        /* Fetch multiple columns into one structure. */
        EXEC SQL FETCH FROM cur1 INTO :dbval;

        /* Print members of the structure. */
        printf("oid=%d, datname=%s, size=%lld\n", dbval.oid, dbval.datname, dbval.size);
    }

    EXEC SQL CLOSE cur1;
```

이 예는 다음 결과를 보여 줍니다. (정확한 값은 로컬 환경에 따라 다릅니다.)

```text
oid=1, datname=template1, size=4324580
oid=11510, datname=template0, size=4243460
oid=11511, datname=postgres, size=4324580
oid=313780, datname=testdb, size=8183012
```

구조체 호스트 변수는 구조체의 필드 수만큼 열을 "흡수"합니다. 추가 열은 다른 호스트 변수에 할당할 수 있습니다. 예를 들어 위 프로그램은 `size` 변수를 구조체 밖에 두어 다음과 같이 재구성할 수도 있습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    typedef struct
    {
       int oid;
       char datname[65];
    } dbinfo_t;

    dbinfo_t dbval;
    long long int size;
EXEC SQL END DECLARE SECTION;

    memset(&dbval, 0, sizeof(dbinfo_t));

    EXEC SQL DECLARE cur1 CURSOR FOR SELECT oid, datname, pg_database_size(oid) AS size FROM pg_database;
    EXEC SQL OPEN cur1;

    /* when end of result set reached, break out of while loop */
    EXEC SQL WHENEVER NOT FOUND DO BREAK;

    while (1)
    {
        /* Fetch multiple columns into one structure. */
        EXEC SQL FETCH FROM cur1 INTO :dbval, :size;

        /* Print members of the structure. */
        printf("oid=%d, datname=%s, size=%lld\n", dbval.oid, dbval.datname, size);
    }

    EXEC SQL CLOSE cur1;
```

#### 34.4.4.3.3. typedef {#ECPG-VARIABLES-NONPRIMITIVE-C-TYPEDEFS}

새 타입을 이미 존재하는 타입에 매핑하려면 `typedef` 키워드를 사용합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    typedef char mychartype[40];
    typedef long serial_t;
EXEC SQL END DECLARE SECTION;
```

다음과 같이 사용할 수도 있습니다.

```text
EXEC SQL TYPE serial_t IS long;
```

이 선언은 선언 섹션에 속할 필요가 없습니다. 즉 typedef를 일반 C 문으로 작성할 수도 있습니다.

`typedef`로 선언한 단어는 같은 프로그램에서 이후 `EXEC SQL` 명령의 SQL 키워드로 사용할 수 없습니다. 예를 들어 다음은 작동하지 않습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    typedef int start;
EXEC SQL END DECLARE SECTION;
...
EXEC SQL START TRANSACTION;
```

ECPG는 `START`를 더 이상 SQL 키워드로 인식하지 않고 typedef로만 인식하므로 `START TRANSACTION`에 대해 구문 오류를 보고합니다. (이러한 충돌이 있는데 typedef의 이름을 바꾸는 것이 현실적이지 않다면 [동적 SQL](ecpg-dynamic.md)을 사용하여 SQL 명령을 작성할 수 있습니다.)

!!! note "Note"

    v16 이전의 PostgreSQL 릴리스에서 SQL 키워드를 typedef 이름으로 사용하면, 그 이름을 SQL 키워드로 사용할 때가 아니라 typedef 자체를 사용할 때 구문 오류가 발생하기 쉬웠습니다. 새로운 동작은 새 키워드가 있는 새 PostgreSQL 릴리스에서 기존 ECPG 애플리케이션을 다시 컴파일할 때 문제를 일으킬 가능성이 더 낮습니다.

#### 34.4.4.3.4. 포인터 {#ECPG-VARIABLES-NONPRIMITIVE-C-POINTERS}

가장 일반적인 타입에 대한 포인터를 선언할 수 있습니다. 하지만 자동 할당 없이는 포인터를 쿼리의 대상 변수로 사용할 수 없다는 점에 유의하세요. 자동 할당에 대한 자세한 내용은 [34.7절](ecpg-descriptors.md)을 참고하세요.

```text
EXEC SQL BEGIN DECLARE SECTION;
    int   *intp;
    char **charp;
EXEC SQL END DECLARE SECTION;
```

## 34.4.5. 비기본 SQL 데이터 타입 다루기 {#ECPG-VARIABLES-NONPRIMITIVE-SQL}

이 절에는 ECPG 애플리케이션에서 스칼라가 아닌 SQL 수준 데이터 타입과 사용자 정의 SQL 수준 데이터 타입을 처리하는 방법에 대한 정보가 있습니다. 이것은 앞 절에서 설명한, 기본 타입이 아닌 호스트 변수의 처리와는 다르다는 점에 유의하세요.

### 34.4.5.1. 배열 {#ECPG-VARIABLES-NONPRIMITIVE-SQL-ARRAYS}

다차원 SQL 수준 배열은 ECPG에서 직접 지원되지 않습니다. 1차원 SQL 수준 배열은 C 배열 호스트 변수에 매핑할 수 있고, 그 반대도 가능합니다. 하지만 문을 생성할 때 ecpg는 열의 타입을 알지 못하므로, C 배열이 대응하는 SQL 수준 배열에 입력되는지 확인할 수 없습니다. SQL 문의 출력을 처리할 때는 ecpg가 필요한 정보를 가지고 있으므로 둘 다 배열인지 확인합니다.

쿼리가 배열의 *요소*에 개별적으로 접근하면 ECPG에서 배열을 사용하지 않아도 됩니다. 이때는 요소 타입에 매핑할 수 있는 타입의 호스트 변수를 사용해야 합니다. 예를 들어 열 타입이 `integer`의 배열이면 `int` 타입의 호스트 변수를 사용할 수 있습니다. 또한 요소 타입이 `varchar`나 `text`이면 `char[]`나 `VARCHAR[]` 타입의 호스트 변수를 사용할 수 있습니다.

예를 들어 보겠습니다. 다음 테이블이 있다고 가정합니다.

```text
CREATE TABLE t3 (
    ii integer[]
);

testdb=> SELECT * FROM t3;
     ii
-------------
 {1,2,3,4,5}
(1 row)
```

다음 예제 프로그램은 배열의 네 번째 요소를 가져와 `int` 타입의 호스트 변수에 저장합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
int ii;
EXEC SQL END DECLARE SECTION;

EXEC SQL DECLARE cur1 CURSOR FOR SELECT ii[4] FROM t3;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    EXEC SQL FETCH FROM cur1 INTO :ii ;
    printf("ii=%d\n", ii);
}

EXEC SQL CLOSE cur1;
```

이 예는 다음 결과를 보여 줍니다.

```text
ii=4
```

여러 배열 요소를 배열 타입 호스트 변수의 여러 요소에 매핑하려면 배열 열의 각 요소와 호스트 변수 배열의 각 요소를 따로 관리해야 합니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
int ii_a[8];
EXEC SQL END DECLARE SECTION;

EXEC SQL DECLARE cur1 CURSOR FOR SELECT ii[1], ii[2], ii[3], ii[4] FROM t3;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    EXEC SQL FETCH FROM cur1 INTO :ii_a[0], :ii_a[1], :ii_a[2], :ii_a[3];
    ...
}
```

다시 한번 유의할 점은, 다음은

```text
EXEC SQL BEGIN DECLARE SECTION;
int ii_a[8];
EXEC SQL END DECLARE SECTION;

EXEC SQL DECLARE cur1 CURSOR FOR SELECT ii FROM t3;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    /* WRONG */
    EXEC SQL FETCH FROM cur1 INTO :ii_a;
    ...
}
```

이 경우 올바르게 작동하지 않는다는 것입니다. 배열 타입 열을 배열 호스트 변수에 직접 매핑할 수 없기 때문입니다.

또 다른 우회 방법은 배열을 외부 문자열 표현으로 `char[]`나 `VARCHAR[]` 타입의 호스트 변수에 저장하는 것입니다. 이 표현에 대한 자세한 내용은 [8.15.2절](arrays.md#ARRAYS-INPUT)을 참고하세요. 이 경우 호스트 프로그램에서 (텍스트 표현을 파싱하는 추가 처리 없이는) 배열에 배열로서 자연스럽게 접근할 수 없다는 점에 유의하세요.

### 34.4.5.2. 복합 타입 {#ECPG-VARIABLES-NONPRIMITIVE-SQL-COMPOSITE}

복합 타입은 ECPG에서 직접 지원되지 않지만 쉬운 우회 방법이 있습니다. 사용할 수 있는 우회 방법은 위에서 배열에 대해 설명한 것과 비슷합니다. 각 어트리뷰트에 개별적으로 접근하거나 외부 문자열 표현을 사용하면 됩니다.

이어지는 예에서는 다음 타입과 테이블이 있다고 가정합니다.

```sql
CREATE TYPE comp_t AS (intval integer, textval varchar(32));
CREATE TABLE t4 (compval comp_t);
INSERT INTO t4 VALUES ( (256, 'PostgreSQL') );
```

가장 확실한 해결책은 각 어트리뷰트에 개별적으로 접근하는 것입니다. 다음 프로그램은 `comp_t` 타입의 각 어트리뷰트를 따로 선택하여 예제 테이블에서 데이터를 가져옵니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
int intval;
varchar textval[33];
EXEC SQL END DECLARE SECTION;

/* Put each element of the composite type column in the SELECT list. */
EXEC SQL DECLARE cur1 CURSOR FOR SELECT (compval).intval, (compval).textval FROM t4;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    /* Fetch each element of the composite type column into host variables. */
    EXEC SQL FETCH FROM cur1 INTO :intval, :textval;

    printf("intval=%d, textval=%s\n", intval, textval.arr);
}

EXEC SQL CLOSE cur1;
```

이 예를 개선하기 위해 `FETCH` 명령에서 값을 저장할 호스트 변수를 하나의 구조체로 모을 수 있습니다. 구조체 형태의 호스트 변수에 대한 자세한 내용은 [34.4.4.3.2절](#ECPG-VARIABLES-STRUCT)을 참고하세요. 구조체로 바꾸려면 예를 아래와 같이 수정할 수 있습니다. 두 호스트 변수 `intval`과 `textval`은 `comp_t` 구조체의 멤버가 되고, `FETCH` 명령에는 구조체를 지정합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
typedef struct
{
    int intval;
    varchar textval[33];
} comp_t;

comp_t compval;
EXEC SQL END DECLARE SECTION;

/* Put each element of the composite type column in the SELECT list. */
EXEC SQL DECLARE cur1 CURSOR FOR SELECT (compval).intval, (compval).textval FROM t4;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    /* Put all values in the SELECT list into one structure. */
    EXEC SQL FETCH FROM cur1 INTO :compval;

    printf("intval=%d, textval=%s\n", compval.intval, compval.textval.arr);
}

EXEC SQL CLOSE cur1;
```

`FETCH` 명령에서는 구조체를 사용하지만 `SELECT` 절에서는 어트리뷰트 이름을 하나씩 지정합니다. 복합 타입 값의 모든 어트리뷰트를 요청하는 `*`를 사용하면 이를 개선할 수 있습니다.

```text
...
EXEC SQL DECLARE cur1 CURSOR FOR SELECT (compval).* FROM t4;
EXEC SQL OPEN cur1;

EXEC SQL WHENEVER NOT FOUND DO BREAK;

while (1)
{
    /* Put all values in the SELECT list into one structure. */
    EXEC SQL FETCH FROM cur1 INTO :compval;

    printf("intval=%d, textval=%s\n", compval.intval, compval.textval.arr);
}
...
```

이렇게 하면 ECPG가 복합 타입 자체를 이해하지 못하더라도, 복합 타입을 거의 매끄럽게 구조체에 매핑할 수 있습니다.

마지막으로, 복합 타입 값을 외부 문자열 표현으로 `char[]`나 `VARCHAR[]` 타입의 호스트 변수에 저장할 수도 있습니다. 하지만 이 방법으로는 호스트 프로그램에서 값의 필드에 쉽게 접근할 수 없습니다.

### 34.4.5.3. 사용자 정의 기본 타입 {#ECPG-VARIABLES-NONPRIMITIVE-SQL-USER-DEFINED-BASE-TYPES}

새로운 사용자 정의 기본 타입은 ECPG에서 직접 지원되지 않습니다. 외부 문자열 표현과 `char[]`나 `VARCHAR[]` 타입의 호스트 변수를 사용할 수 있으며, 이 해결책은 실제로 많은 타입에 적절하고 충분합니다.

다음은 [36.13절](xtypes.md)의 예에 나온 데이터 타입 `complex`를 사용하는 예입니다. 이 타입의 외부 문자열 표현은 `(%f,%f)`이며, [36.13절](xtypes.md)의 `complex_in()` 함수와 `complex_out()` 함수에 정의되어 있습니다. 다음 예는 complex 타입 값 `(1,1)`과 `(3,3)`을 열 `a`와 `b`에 삽입한 다음, 테이블에서 이를 선택합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
    varchar a[64];
    varchar b[64];
EXEC SQL END DECLARE SECTION;

    EXEC SQL INSERT INTO test_complex VALUES ('(1,1)', '(3,3)');

    EXEC SQL DECLARE cur1 CURSOR FOR SELECT a, b FROM test_complex;
    EXEC SQL OPEN cur1;

    EXEC SQL WHENEVER NOT FOUND DO BREAK;

    while (1)
    {
        EXEC SQL FETCH FROM cur1 INTO :a, :b;
        printf("a=%s, b=%s\n", a.arr, b.arr);
    }

    EXEC SQL CLOSE cur1;
```

이 예는 다음 결과를 보여 줍니다.

```text
a=(1,1), b=(3,3)
```

또 다른 우회 방법은 ECPG에서 사용자 정의 타입을 직접 사용하지 않고, 사용자 정의 타입과 ECPG가 처리할 수 있는 기본 타입 사이를 변환하는 함수나 캐스트를 생성하는 것입니다. 하지만 타입 캐스트, 특히 암시적 타입 캐스트를 타입 시스템에 도입할 때는 매우 신중해야 한다는 점에 유의하세요.

예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION create_complex(r double, i double) RETURNS complex
LANGUAGE SQL
IMMUTABLE
AS $$ SELECT $1 * complex '(1,0')' + $2 * complex '(0,1)' $$;
```

이렇게 정의하고 나면 다음은

```text
EXEC SQL BEGIN DECLARE SECTION;
double a, b, c, d;
EXEC SQL END DECLARE SECTION;

a = 1;
b = 2;
c = 3;
d = 4;

EXEC SQL INSERT INTO test_complex VALUES (create_complex(:a, :b), create_complex(:c, :d));
```

다음과 같은 효과가 있습니다.

```text
EXEC SQL INSERT INTO test_complex VALUES ('(1,2)', '(3,4)');
```

## 34.4.6. 지시자 {#ECPG-INDICATORS}

위의 예들은 널 값을 처리하지 않습니다. 실제로 값을 가져오는 예제는 데이터베이스에서 널 값을 가져오면 오류를 발생시킵니다. 데이터베이스에 널 값을 전달하거나 데이터베이스에서 널 값을 가져오려면, 데이터를 담는 각 호스트 변수에 두 번째 호스트 변수 지정을 덧붙여야 합니다. 이 두 번째 호스트 변수를 *지시자*라고 하며, 데이터가 널인지 알려 주는 플래그를 담습니다. 널이면 실제 호스트 변수의 값은 무시됩니다. 다음은 널 값을 올바르게 가져오는 예입니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
VARCHAR val;
int val_ind;
EXEC SQL END DECLARE SECTION:

 ...

EXEC SQL SELECT b INTO :val :val_ind FROM test1;
```

지시자 변수 `val_ind`는 값이 널이 아니었으면 0이 되고, 값이 널이었으면 음수가 됩니다. (Oracle 전용 동작을 활성화하려면 [34.16절](ecpg-oracle-compat.md)을 참고하세요.)

지시자에는 또 다른 기능이 있습니다. 지시자 값이 양수이면 값이 널은 아니지만 호스트 변수에 저장될 때 잘렸다는 뜻입니다.

전처리기 `ecpg`에 인수 `-r no_indicator`를 전달하면 "no-indicator" 모드로 작동합니다. no-indicator 모드에서 지시자 변수를 지정하지 않으면, (입력과 출력에서) 널 값은 문자열 타입의 경우 빈 문자열로, 정수 타입의 경우 해당 타입이 가질 수 있는 가장 작은 값(예를 들어 `int`의 경우 `INT_MIN`)으로 표시됩니다.

[^1]: 이 타입은 특수한 라이브러리 함수를 통해서만 접근할 수 있습니다. [34.4.4.2절](#ECPG-SPECIAL-TYPES)을 참고하세요.

[^2]: 네이티브가 아니면 `ecpglib.h`에 선언됨
