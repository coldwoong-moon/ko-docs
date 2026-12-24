<!-- 원문: https://www.postgresql.org/docs/19/xtypes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.13. 사용자 정의 타입 {#XTYPES}

[36.2절](extend-type-system.md)에서 설명한 것처럼 PostgreSQL은 새 데이터 타입을 지원하도록 확장할 수 있습니다. 이 절에서는 새 기본 타입, 즉 SQL 언어 수준 아래에서 정의되는 데이터 타입을 정의하는 방법을 설명합니다. 새 기본 타입을 생성하려면 그 타입에 대해 동작하는 함수를 저수준 언어, 보통 C로 구현해야 합니다.

이 절의 예는 소스 배포판의 `src/tutorial` 디렉터리에 있는 `complex.sql`과 `complex.c`에서 찾을 수 있습니다. 예를 실행하는 방법은 그 디렉터리의 `README` 파일을 참고하세요.

사용자 정의 타입에는 항상 입력 함수와 출력 함수가 있어야 합니다. 이 함수들은 타입이 (사용자의 입력과 사용자에 대한 출력을 위한) 문자열에서 어떻게 나타나는지와 타입이 메모리에서 어떻게 구성되는지를 결정합니다. 입력 함수는 null로 끝나는 문자열을 인수로 받아 타입의 내부(메모리) 표현을 반환합니다. 출력 함수는 타입의 내부 표현을 인수로 받아 null로 끝나는 문자열을 반환합니다. 타입을 단순히 저장하는 것 이상의 일을 하고 싶다면, 그 타입에 대해 원하는 연산을 구현하는 추가 함수를 제공해야 합니다.

복소수를 나타내는 `complex` 타입을 정의하고 싶다고 가정합시다. 메모리에서 복소수를 표현하는 자연스러운 방법은 다음 C 구조체입니다.

```text
typedef struct Complex {
    double      x;
    double      y;
} Complex;
```

이 타입은 단일 `Datum` 값에 들어가기에는 너무 크므로 참조로 전달되는 타입으로 만들어야 합니다.

타입의 외부 문자열 표현으로는 `(x,y)` 형식의 문자열을 선택합니다.

입력 함수와 출력 함수는 보통 작성하기 어렵지 않으며, 특히 출력 함수가 그렇습니다. 하지만 타입의 외부 문자열 표현을 정의할 때는, 결국 그 표현을 위한 완전하고 견고한 파서를 입력 함수로 작성해야 한다는 점을 기억하세요. 예를 들면 다음과 같습니다.

```text
PG_FUNCTION_INFO_V1(complex_in);

Datum
complex_in(PG_FUNCTION_ARGS)
{
    char       *str = PG_GETARG_CSTRING(0);
    double      x,
                y;
    Complex    *result;

    if (sscanf(str, " ( %lf , %lf )", &x, &y) != 2)
        ereport(ERROR,
                (errcode(ERRCODE_INVALID_TEXT_REPRESENTATION),
                 errmsg("invalid input syntax for type %s: \"%s\"",
                        "complex", str)));

    result = palloc_object(Complex);
    result->x = x;
    result->y = y;
    PG_RETURN_POINTER(result);
}
```

출력 함수는 간단히 다음과 같을 수 있습니다.

```text
PG_FUNCTION_INFO_V1(complex_out);

Datum
complex_out(PG_FUNCTION_ARGS)
{
    Complex    *complex = (Complex *) PG_GETARG_POINTER(0);
    char       *result;

    result = psprintf("(%g,%g)", complex->x, complex->y);
    PG_RETURN_CSTRING(result);
}
```

입력 함수와 출력 함수가 서로의 역함수가 되도록 주의해야 합니다. 그렇지 않으면 데이터를 파일로 덤프한 다음 다시 읽어 들여야 할 때 심각한 문제가 생깁니다. 이는 부동소수점 숫자가 관련될 때 특히 흔한 문제입니다.

선택적으로 사용자 정의 타입은 바이너리 입력 루틴과 출력 루틴을 제공할 수 있습니다. 바이너리 I/O는 보통 텍스트 I/O보다 빠르지만 이식성이 떨어집니다. 텍스트 I/O와 마찬가지로 외부 바이너리 표현이 정확히 무엇인지는 직접 정의해야 합니다. 대부분의 내장 데이터 타입은 머신에 독립적인 바이너리 표현을 제공하려고 합니다. `complex`의 경우 `float8` 타입의 바이너리 I/O 변환기에 편승하겠습니다.

```text
PG_FUNCTION_INFO_V1(complex_recv);

Datum
complex_recv(PG_FUNCTION_ARGS)
{
    StringInfo  buf = (StringInfo) PG_GETARG_POINTER(0);
    Complex    *result;

    result = (Complex *) palloc(sizeof(Complex));
    result->x = pq_getmsgfloat8(buf);
    result->y = pq_getmsgfloat8(buf);
    PG_RETURN_POINTER(result);
}

PG_FUNCTION_INFO_V1(complex_send);

Datum
complex_send(PG_FUNCTION_ARGS)
{
    Complex    *complex = (Complex *) PG_GETARG_POINTER(0);
    StringInfoData buf;

    pq_begintypsend(&buf);
    pq_sendfloat8(&buf, complex->x);
    pq_sendfloat8(&buf, complex->y);
    PG_RETURN_BYTEA_P(pq_endtypsend(&buf));
}
```

I/O 함수를 작성하고 공유 라이브러리로 컴파일했으면 SQL에서 `complex` 타입을 정의할 수 있습니다. 먼저 셸 타입으로 선언합니다.

```sql
CREATE TYPE complex;
```

이는 I/O 함수를 정의하는 동안 타입을 참조할 수 있게 해 주는 자리 표시자 역할을 합니다. 이제 I/O 함수를 정의할 수 있습니다.

```sql
CREATE FUNCTION complex_in(cstring)
    RETURNS complex
    AS 'filename'
    LANGUAGE C IMMUTABLE STRICT;

CREATE FUNCTION complex_out(complex)
    RETURNS cstring
    AS 'filename'
    LANGUAGE C IMMUTABLE STRICT;

CREATE FUNCTION complex_recv(internal)
   RETURNS complex
   AS 'filename'
   LANGUAGE C IMMUTABLE STRICT;

CREATE FUNCTION complex_send(complex)
   RETURNS bytea
   AS 'filename'
   LANGUAGE C IMMUTABLE STRICT;
```

마지막으로 데이터 타입의 전체 정의를 제공할 수 있습니다.

```sql
CREATE TYPE complex (
   internallength = 16,
   input = complex_in,
   output = complex_out,
   receive = complex_recv,
   send = complex_send,
   alignment = double
);
```

새 기본 타입을 정의하면 PostgreSQL은 그 타입의 배열에 대한 지원을 자동으로 제공합니다. 배열 타입의 이름은 보통 기본 타입의 이름 앞에 밑줄 문자(`_`)를 붙인 것입니다.

데이터 타입이 존재하게 되면, 그 데이터 타입에 대한 유용한 연산을 제공하는 추가 함수를 선언할 수 있습니다. 그런 다음 함수 위에 연산자를 정의할 수 있고, 필요하면 데이터 타입의 인덱싱을 지원하는 연산자 클래스를 생성할 수 있습니다. 이러한 추가 계층은 이어지는 절에서 다룹니다.

데이터 타입의 내부 표현이 가변 길이이면, 내부 표현은 가변 길이 데이터의 표준 배치를 따라야 합니다. 처음 네 바이트는 직접 접근하지 않는 `char[4]` 필드(관례적으로 `vl_len_`이라는 이름을 붙임)여야 합니다. `SET_VARSIZE()` 매크로를 사용하여 이 필드에 데이텀의 총 크기(길이 필드 자체 포함)를 저장하고, `VARSIZE()`를 사용하여 가져와야 합니다. (이 매크로들이 존재하는 이유는 플랫폼에 따라 길이 필드가 인코딩될 수 있기 때문입니다.)

자세한 내용은 [CREATE TYPE](sql-createtype.md) 명령의 설명을 참고하세요.

## 36.13.1. TOAST 고려 사항 {#XTYPES-TOAST}

데이터 타입의 값이 (내부 형식에서) 크기가 다양하면, 보통 데이터 타입을 TOAST할 수 있게 만드는 것이 바람직합니다([66.2절](https://www.postgresql.org/docs/19/storage-toast.html) 참고). 값이 항상 너무 작아서 압축하거나 외부에 저장할 수 없더라도 그렇게 해야 합니다. TOAST는 헤더 오버헤드를 줄여 작은 데이터에서도 공간을 절약할 수 있기 때문입니다.

TOAST 저장을 지원하려면, 데이터 타입에 대해 동작하는 C 함수는 전달받은 TOAST된 값을 `PG_DETOAST_DATUM`을 사용하여 항상 주의 깊게 풀어야 합니다. (이 세부 사항은 관례적으로 타입별 `GETARG_DATATYPE_P` 매크로를 정의하여 숨깁니다.) 그런 다음 `CREATE TYPE` 명령을 실행할 때 내부 길이를 `variable`로 지정하고 `plain` 외의 적절한 저장 옵션을 선택합니다.

데이터 정렬이 중요하지 않으면(특정 함수에서만 그렇거나, 데이터 타입이 어차피 바이트 정렬을 지정하기 때문에) `PG_DETOAST_DATUM`의 오버헤드 일부를 피할 수 있습니다. 대신 `PG_DETOAST_DATUM_PACKED`를 사용하고(관례적으로 `GETARG_DATATYPE_PP` 매크로를 정의하여 숨깁니다), 매크로 `VARSIZE_ANY_EXHDR`과 `VARDATA_ANY`를 사용하여 포장되어 있을 수 있는 데이텀에 접근할 수 있습니다. 역시 데이터 타입 정의가 정렬을 지정하더라도 이 매크로들이 반환하는 데이터는 정렬되어 있지 않습니다. 정렬이 중요하면 일반 `PG_DETOAST_DATUM` 인터페이스를 거쳐야 합니다.

!!! note "Note"

    오래된 코드에서는 `vl_len_`을 `char[4]` 대신 `int32` 필드로 선언하는 경우가 많습니다. 구조체 정의에 적어도 `int32` 정렬을 가진 다른 필드가 있는 한 이는 괜찮습니다. 하지만 정렬되지 않았을 수 있는 데이텀을 다룰 때 그런 구조체 정의를 사용하는 것은 위험합니다. 컴파일러가 이를 데이텀이 실제로 정렬되어 있다고 가정해도 된다는 허가로 받아들여, 정렬에 엄격한 아키텍처에서 코어 덤프로 이어질 수 있습니다.

TOAST 지원이 가능하게 하는 또 다른 기능은 디스크에 저장된 형식보다 다루기 편한 *확장된* 메모리 내 데이터 표현을 가질 수 있다는 것입니다. 일반적인, 즉 "평평한" varlena 저장 형식은 결국 바이트 덩어리일 뿐입니다. 메모리의 다른 위치로 복사될 수 있으므로, 예를 들어 포인터를 담을 수 없습니다. 복잡한 데이터 타입의 경우 평평한 형식은 다루는 데 비용이 꽤 많이 들 수 있으므로, PostgreSQL은 평평한 형식을 계산에 더 적합한 표현으로 "확장"한 다음, 데이터 타입의 함수들 사이에서 그 형식을 메모리 안에서 전달하는 방법을 제공합니다.

확장된 저장을 사용하려면 데이터 타입은 `src/include/utils/expandeddatum.h`에 있는 규칙을 따르는 확장된 형식을 정의하고, 평평한 varlena 값을 확장된 형식으로 "확장"하는 함수와 확장된 형식을 일반 varlena 표현으로 다시 "평탄화"하는 함수를 제공해야 합니다. 그런 다음 데이터 타입의 모든 C 함수가 두 표현 중 어느 것이든 받아들일 수 있게 해야 합니다. 받는 즉시 하나를 다른 것으로 변환하는 방식도 가능합니다. 표준 `PG_DETOAST_DATUM` 매크로는 확장된 입력을 일반적인 평평한 형식으로 변환하도록 정의되어 있으므로, 데이터 타입의 기존 함수를 모두 한꺼번에 고칠 필요는 없습니다. 따라서 평평한 varlena 형식을 다루는 기존 함수는 확장된 입력에 대해 약간 비효율적이기는 하지만 계속 동작합니다. 더 나은 성능이 중요해지지 않는 한 변환할 필요가 없습니다.

확장된 표현을 다룰 줄 아는 C 함수는 보통 두 범주로 나뉩니다. 확장된 형식만 처리할 수 있는 함수와, 확장된 varlena 입력과 평평한 varlena 입력을 모두 처리할 수 있는 함수입니다. 전자는 작성하기 더 쉽지만 전체적으로 덜 효율적일 수 있습니다. 함수 하나에서 사용하기 위해 평평한 입력을 확장된 형식으로 변환하는 비용이 확장된 형식에서 동작하여 절약되는 것보다 클 수 있기 때문입니다. 확장된 형식만 처리하면 되는 경우, 평평한 입력을 확장된 형식으로 변환하는 것을 인수를 가져오는 매크로 안에 숨길 수 있으므로, 함수는 전통적인 varlena 입력을 다루는 함수보다 더 복잡해 보이지 않습니다. 두 유형의 입력을 모두 처리하려면, 외부 varlena 입력, 짧은 헤더의 varlena 입력, 압축된 varlena 입력은 detoast하지만 확장된 입력은 그렇게 하지 않는 인수 가져오기 함수를 작성하세요. 그런 함수는 평평한 varlena 형식과 확장된 형식의 공용체에 대한 포인터를 반환하는 것으로 정의할 수 있습니다. 호출하는 쪽은 `VARATT_IS_EXPANDED_HEADER()` 매크로를 사용하여 어떤 형식을 받았는지 판단할 수 있습니다.

TOAST 기반 구조는 일반 varlena 값을 확장된 값과 구별할 수 있게 할 뿐만 아니라, 확장된 값에 대한 "읽기-쓰기" 포인터와 "읽기 전용" 포인터도 구별합니다. 확장된 값을 검사하기만 하거나, 안전하고 의미상 보이지 않는 방식으로만 변경하는 C 함수는 어떤 유형의 포인터를 받는지 신경 쓸 필요가 없습니다. 입력 값의 수정된 버전을 생성하는 C 함수는 읽기-쓰기 포인터를 받으면 확장된 입력 값을 제자리에서 수정할 수 있지만, 읽기 전용 포인터를 받으면 입력을 수정해서는 안 됩니다. 그 경우 먼저 값을 복사하여 수정할 새 값을 만들어야 합니다. 새 확장된 값을 구성한 C 함수는 항상 그 값에 대한 읽기-쓰기 포인터를 반환해야 합니다. 또한 읽기-쓰기 확장된 값을 제자리에서 수정하는 C 함수는 중간에 실패하더라도 값을 정상적인 상태로 남겨 두도록 주의해야 합니다.

확장된 값을 다루는 예는 표준 배열 기반 구조, 특히 `src/backend/utils/adt/array_expanded.c`를 참고하세요.
