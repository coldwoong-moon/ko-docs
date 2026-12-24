<!-- 원문: https://www.postgresql.org/docs/19/sql-createtype.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TYPE {#SQL-CREATETYPE}

CREATE TYPE: 새 데이터 타입을 정의합니다

## 개요

```text
CREATE TYPE name AS
    ( [ attribute_name data_type [ COLLATE collation ] [, ... ] ] )

CREATE TYPE name AS ENUM
    ( [ 'label' [, ... ] ] )

CREATE TYPE name AS RANGE (
    SUBTYPE = subtype
    [ , SUBTYPE_OPCLASS = subtype_operator_class ]
    [ , COLLATION = collation ]
    [ , CANONICAL = canonical_function ]
    [ , SUBTYPE_DIFF = subtype_diff_function ]
    [ , MULTIRANGE_TYPE_NAME = multirange_type_name ]
)

CREATE TYPE name (
    INPUT = input_function,
    OUTPUT = output_function
    [ , RECEIVE = receive_function ]
    [ , SEND = send_function ]
    [ , TYPMOD_IN = type_modifier_input_function ]
    [ , TYPMOD_OUT = type_modifier_output_function ]
    [ , ANALYZE = analyze_function ]
    [ , SUBSCRIPT = subscript_function ]
    [ , INTERNALLENGTH = { internallength | VARIABLE } ]
    [ , PASSEDBYVALUE ]
    [ , ALIGNMENT = alignment ]
    [ , STORAGE = storage ]
    [ , LIKE = like_type ]
    [ , CATEGORY = category ]
    [ , PREFERRED = preferred ]
    [ , DEFAULT = default ]
    [ , ELEMENT = element ]
    [ , DELIMITER = delimiter ]
    [ , COLLATABLE = collatable ]
)

CREATE TYPE name
```

## 설명

`CREATE TYPE`은 현재 데이터베이스에서 사용할 새 데이터 타입을 등록합니다. 타입을 정의하는 사용자가 그 소유자가 됩니다.

스키마 이름을 지정하면 타입은 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 타입 이름은 같은 스키마에 있는 기존의 모든 타입이나 도메인의 이름과 달라야 합니다. (테이블에는 연결된 데이터 타입이 있으므로, 타입 이름은 같은 스키마에 있는 기존의 모든 테이블의 이름과도 달라야 합니다.)

위의 구문 개요에 나온 것처럼 `CREATE TYPE`에는 다섯 가지 형식이 있습니다. 이들은 각각 *복합 타입*, *열거형 타입*, *범위 타입*, *기본 타입*, *셸 타입*을 만듭니다. 앞의 네 가지는 아래에서 차례로 설명합니다. 셸 타입은 나중에 정의할 타입의 자리 표시자일 뿐이며, 타입 이름 외의 매개변수 없이 `CREATE TYPE`을 실행하여 만듭니다. 셸 타입은 범위 타입과 기본 타입을 만들 때 전방 참조로 필요하며, 해당 절에서 설명합니다.

### 복합 타입

`CREATE TYPE`의 첫 번째 형식은 복합 타입을 만듭니다. 복합 타입은 속성 이름과 데이터 타입의 목록으로 지정합니다. 속성의 데이터 타입이 콜레이션을 지원하면 속성의 콜레이션도 지정할 수 있습니다. 복합 타입은 본질적으로 테이블의 행 타입과 같지만, `CREATE TYPE`을 사용하면 타입을 정의하기만 하면 되는 경우에 실제 테이블을 만들 필요가 없습니다. 독립적인 복합 타입은 예를 들어 함수의 인수 타입이나 반환 타입으로 유용합니다.

복합 타입을 만들 수 있으려면 모든 속성 타입에 대한 `USAGE` 권한이 있어야 합니다.

### 열거형 타입 {#SQL-CREATETYPE-ENUM}

`CREATE TYPE`의 두 번째 형식은 [8.7절](datatype-enum.md)에서 설명한 열거형(enum) 타입을 만듭니다. 열거형 타입은 따옴표로 묶은 레이블의 목록을 받으며, 각 레이블의 길이는 `NAMEDATALEN` 바이트(표준 PostgreSQL 빌드에서는 64바이트)보다 짧아야 합니다. (레이블이 없는 열거형 타입을 만들 수 있지만, 그러한 타입은 [`ALTER TYPE`](sql-altertype.md)을 사용하여 레이블을 적어도 하나 추가하기 전에는 값을 담는 데 사용할 수 없습니다.)

### 범위 타입 {#SQL-CREATETYPE-RANGE}

`CREATE TYPE`의 세 번째 형식은 [8.17절](rangetypes.md)에서 설명한 새 범위 타입을 만듭니다.

범위 타입의 `subtype`은 (범위 타입의 값의 순서를 결정하기 위한) 연결된 b-tree 연산자 클래스가 있는 모든 타입이 될 수 있습니다. 보통은 하위 타입의 기본 b-tree 연산자 클래스를 사용하여 순서를 결정합니다. 기본값이 아닌 연산자 클래스를 사용하려면 `subtype_opclass`로 그 이름을 지정하세요. 하위 타입이 콜레이션을 지원하고 범위의 순서에 기본값이 아닌 콜레이션을 사용하려면 `collation` 옵션으로 원하는 콜레이션을 지정하세요.

선택적 `canonical` 함수는 정의되는 범위 타입의 인수 하나를 받아 같은 타입의 값을 반환해야 합니다. 이 함수는 해당하는 경우 범위 값을 정규 형식으로 변환하는 데 사용됩니다. 자세한 정보는 [8.17.8절](rangetypes.md#RANGETYPES-DEFINING)을 참고하세요. `canonical` 함수는 범위 타입을 선언하기 전에 정의해야 하므로 만들기가 조금 까다롭습니다. 이렇게 하려면 먼저 이름과 소유자 외에는 아무 속성도 없는 자리 표시자 타입인 셸 타입을 만들어야 합니다. 추가 매개변수 없이 `CREATE TYPE name` 명령을 실행하면 됩니다. 그런 다음 셸 타입을 인수와 결과로 사용하여 함수를 선언할 수 있고, 마지막으로 같은 이름을 사용하여 범위 타입을 선언할 수 있습니다. 그러면 셸 타입 항목이 유효한 범위 타입으로 자동으로 교체됩니다.

선택적 `subtype_diff` 함수는 `subtype` 타입의 값 두 개를 인수로 받아 주어진 두 값의 차이를 나타내는 `double precision` 값을 반환해야 합니다. 선택 사항이지만, 이 함수를 제공하면 범위 타입 열의 GiST 인덱스가 훨씬 효율적이 됩니다. 자세한 정보는 [8.17.8절](rangetypes.md#RANGETYPES-DEFINING)을 참고하세요.

선택적 `multirange_type_name` 매개변수는 해당 다중 범위 타입의 이름을 지정합니다. 지정하지 않으면 이 이름은 다음과 같이 자동으로 선택됩니다. 범위 타입 이름에 부분 문자열 `range`가 들어 있으면, 범위 타입 이름에서 부분 문자열 `range`를 `multirange`로 바꾸어 다중 범위 타입 이름을 만듭니다. 그러지 않으면 범위 타입 이름에 `_multirange` 접미사를 붙여 다중 범위 타입 이름을 만듭니다.

범위 타입을 만들 수 있으려면 하위 타입에 대한 `USAGE` 권한이 있어야 합니다.

### 기본 타입

`CREATE TYPE`의 네 번째 형식은 새 기본 타입(스칼라 타입)을 만듭니다. 새 기본 타입을 만들려면 슈퍼유저여야 합니다. (잘못된 타입 정의는 서버를 혼란스럽게 하거나 심지어 충돌시킬 수 있기 때문에 이러한 제한이 있습니다.)

매개변수는 위에 나온 순서뿐 아니라 어떤 순서로든 나타날 수 있으며, 대부분은 선택 사항입니다. 타입을 정의하기 전에 (`CREATE FUNCTION`을 사용하여) 두 개 이상의 함수를 등록해야 합니다. 지원 함수 `input_function`과 `output_function`은 필수이고, 함수 `receive_function`, `send_function`, `type_modifier_input_function`, `type_modifier_output_function`, `analyze_function`, `subscript_function`은 선택 사항입니다. 일반적으로 이 함수들은 C나 다른 저수준 언어로 작성해야 합니다.

`input_function`은 타입의 외부 텍스트 표현을 그 타입에 대해 정의된 연산자와 함수가 사용하는 내부 표현으로 변환합니다. `output_function`은 반대로 변환합니다. 입력 함수는 타입 `cstring`의 인수 하나를 받도록 선언하거나, 타입 `cstring`, `oid`, `integer`의 인수 세 개를 받도록 선언할 수 있습니다. 첫 번째 인수는 C 문자열로 된 입력 텍스트이고, 두 번째 인수는 타입 자체의 OID이며(배열 타입은 예외로, 대신 요소 타입의 OID를 받습니다), 세 번째는 알려져 있는 경우 대상 열의 `typmod`입니다(알려져 있지 않으면 -1이 전달됩니다). 입력 함수는 데이터 타입 자체의 값을 반환해야 합니다. 보통 입력 함수는 STRICT로 선언해야 합니다. 그러지 않으면 NULL 입력 값을 읽을 때 NULL인 첫 번째 매개변수로 호출됩니다. 이 경우에도 함수는 오류를 발생시키지 않는 한 NULL을 반환해야 합니다. (이 경우는 주로 NULL 입력을 거부해야 할 수도 있는 도메인 입력 함수를 지원하기 위한 것입니다.) 출력 함수는 새 데이터 타입의 인수 하나를 받도록 선언해야 합니다. 출력 함수는 타입 `cstring`을 반환해야 합니다. 출력 함수는 NULL 값에 대해서는 호출되지 않습니다.

선택적 `receive_function`은 타입의 외부 바이너리 표현을 내부 표현으로 변환합니다. 이 함수를 제공하지 않으면 타입은 바이너리 입력에 사용할 수 없습니다. 바이너리 표현은 적절히 이식성이 있으면서도 내부 형식으로 변환하는 비용이 적도록 선택해야 합니다. (예를 들어 표준 정수 데이터 타입은 외부 바이너리 표현으로 네트워크 바이트 순서를 사용하고, 내부 표현은 머신 고유의 바이트 순서입니다.) 수신 함수는 값이 유효한지 확인하기 위해 적절한 검사를 수행해야 합니다. 수신 함수는 타입 `internal`의 인수 하나를 받도록 선언하거나, 타입 `internal`, `oid`, `integer`의 인수 세 개를 받도록 선언할 수 있습니다. 첫 번째 인수는 받은 바이트 문자열이 들어 있는 `StringInfo` 버퍼에 대한 포인터이고, 선택적 인수는 텍스트 입력 함수의 경우와 같습니다. 수신 함수는 데이터 타입 자체의 값을 반환해야 합니다. 보통 수신 함수는 STRICT로 선언해야 합니다. 그러지 않으면 NULL 입력 값을 읽을 때 NULL인 첫 번째 매개변수로 호출됩니다. 이 경우에도 함수는 오류를 발생시키지 않는 한 NULL을 반환해야 합니다. (이 경우는 주로 NULL 입력을 거부해야 할 수도 있는 도메인 수신 함수를 지원하기 위한 것입니다.) 마찬가지로 선택적 `send_function`은 내부 표현을 외부 바이너리 표현으로 변환합니다. 이 함수를 제공하지 않으면 타입은 바이너리 출력에 사용할 수 없습니다. 송신 함수는 새 데이터 타입의 인수 하나를 받도록 선언해야 합니다. 송신 함수는 타입 `bytea`를 반환해야 합니다. 송신 함수는 NULL 값에 대해서는 호출되지 않습니다.

이쯤에서 새 타입을 만들기 전에 입력 함수와 출력 함수를 만들어야 하는데 어떻게 이 함수들이 새 타입의 결과나 인수를 갖도록 선언할 수 있는지 궁금할 것입니다. 답은 먼저 타입을, 이름과 소유자 외에는 아무 속성도 없는 자리 표시자 타입인 *셸 타입*으로 정의하는 것입니다. 추가 매개변수 없이 `CREATE TYPE name` 명령을 실행하면 됩니다. 그런 다음 셸 타입을 참조하여 C I/O 함수를 정의할 수 있습니다. 마지막으로 완전한 정의가 있는 `CREATE TYPE`이 셸 항목을 완전하고 유효한 타입 정의로 교체하며, 그 후에는 새 타입을 정상적으로 사용할 수 있습니다.

선택적 `type_modifier_input_function`과 `type_modifier_output_function`은 타입이 수정자, 즉 `char(5)`나 `numeric(30,2)`처럼 타입 선언에 붙는 선택적 제약을 지원하는 경우에 필요합니다. PostgreSQL에서 사용자 정의 타입은 하나 이상의 단순한 상수나 식별자를 수정자로 받을 수 있습니다. 하지만 이 정보는 시스템 카탈로그에 저장할 수 있도록 음수가 아닌 단일 정수 값에 담을 수 있어야 합니다. `type_modifier_input_function`에는 선언된 수정자가 `cstring` 배열의 형태로 전달됩니다. 이 함수는 값이 유효한지 확인하고(잘못되었으면 오류를 발생시킴), 올바르면 열의 "typmod"로 저장될 음수가 아닌 단일 `integer` 값을 반환해야 합니다. 타입에 `type_modifier_input_function`이 없으면 타입 수정자는 거부됩니다. `type_modifier_output_function`은 내부 정수 typmod 값을 사용자에게 표시할 올바른 형식으로 다시 변환합니다. 이 함수는 타입 이름에 덧붙일 정확한 문자열인 `cstring` 값을 반환해야 합니다. 예를 들어 `numeric`의 함수는 `(30,2)`를 반환할 수 있습니다. `type_modifier_output_function`은 생략할 수 있으며, 그 경우 기본 표시 형식은 저장된 typmod 정수 값을 괄호로 감싼 것입니다.

선택적 `analyze_function`은 데이터 타입의 열에 대해 타입 고유의 통계 수집을 수행합니다. 기본적으로 `ANALYZE`는 타입에 기본 b-tree 연산자 클래스가 있으면 타입의 "같음" 연산자와 "보다 작음" 연산자를 사용하여 통계를 수집하려고 시도합니다. 스칼라가 아닌 타입에는 이 동작이 적합하지 않을 가능성이 크므로, 사용자 정의 분석 함수를 지정하여 재정의할 수 있습니다. 분석 함수는 타입 `internal`의 인수 하나를 받고 `boolean` 결과를 반환하도록 선언해야 합니다. 분석 함수의 자세한 API는 `src/include/commands/vacuum.h`에 있습니다.

선택적 `subscript_function`을 사용하면 SQL 명령에서 데이터 타입에 첨자를 사용할 수 있습니다. 이 함수를 지정한다고 해서 타입이 "진정한" 배열 타입으로 간주되지는 않습니다. 예를 들어 `ARRAY[]` 구성의 결과 타입 후보가 되지 않습니다. 하지만 타입의 값에 첨자를 사용하는 것이 거기에서 데이터를 추출하는 자연스러운 표기법이면, `subscript_function`을 작성하여 그것이 의미하는 바를 정의할 수 있습니다. 첨자 함수는 타입 `internal`의 인수 하나를 받고, 첨자 처리를 구현하는 메서드(함수)의 구조체에 대한 포인터인 `internal` 결과를 반환하도록 선언해야 합니다. 첨자 함수의 자세한 API는 `src/include/nodes/subscripting.h`에 있습니다. `src/backend/utils/adt/arraysubs.c`에 있는 배열 구현이나 `contrib/hstore/hstore_subs.c`에 있는 더 간단한 코드를 읽는 것도 유용할 수 있습니다. 추가 정보는 아래의 [배열 타입](#SQL-CREATETYPE-ARRAY)에 나옵니다.

새 타입의 내부 표현의 세부 사항은 I/O 함수와 그 타입을 다루기 위해 만든 다른 함수만 알고 있지만, PostgreSQL에 선언해야 하는 내부 표현의 속성이 몇 가지 있습니다. 그 가운데 가장 중요한 것은 `internallength`입니다. 기본 데이터 타입은 고정 길이일 수 있으며, 이 경우 `internallength`는 양의 정수입니다. 또는 가변 길이일 수 있으며, 이는 `internallength`를 `VARIABLE`로 설정하여 나타냅니다. (내부적으로는 `typlen`을 -1로 설정하여 표현합니다.) 모든 가변 길이 타입의 내부 표현은 타입의 이 값의 전체 길이를 나타내는 4바이트 정수로 시작해야 합니다. (길이 필드는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)에서 설명한 것처럼 인코딩되는 경우가 많다는 점에 유의하세요. 이 필드에 직접 접근하는 것은 현명하지 않습니다.)

선택적 플래그 `PASSEDBYVALUE`는 이 데이터 타입의 값이 참조가 아니라 값으로 전달됨을 나타냅니다. 값으로 전달되는 타입은 고정 길이여야 하며, 그 내부 표현은 `Datum` 타입의 크기(일부 머신에서는 4바이트, 다른 머신에서는 8바이트)보다 클 수 없습니다.

`alignment` 매개변수는 데이터 타입에 필요한 저장소 정렬을 지정합니다. 허용되는 값은 1, 2, 4, 8바이트 경계에 대한 정렬에 해당합니다. 가변 길이 타입은 반드시 첫 번째 구성 요소로 `int4`가 들어 있으므로 정렬이 적어도 4여야 한다는 점에 유의하세요.

`storage` 매개변수를 사용하면 가변 길이 데이터 타입의 저장 전략을 선택할 수 있습니다. (고정 길이 타입에는 `plain`만 허용됩니다.) `plain`은 타입의 데이터를 항상 인라인으로 저장하고 압축하지 않도록 지정합니다. `extended`는 시스템이 먼저 긴 데이터 값을 압축하려고 시도하고, 그래도 너무 길면 값을 메인 테이블 행 밖으로 옮기도록 지정합니다. `external`은 값을 메인 테이블 밖으로 옮길 수 있게 하지만, 시스템은 값을 압축하려고 시도하지 않습니다. `main`은 압축을 허용하지만 값을 메인 테이블 밖으로 옮기는 것을 억제합니다. (이 저장 전략을 가진 데이터 항목도 행을 맞출 다른 방법이 없으면 메인 테이블 밖으로 옮겨질 수 있지만, `extended`와 `external` 항목보다 우선적으로 메인 테이블에 유지됩니다.)

`plain`을 제외한 모든 `storage` 값은 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)과 [36.13.1절](xtypes.md#XTYPES-TOAST)에서 설명한 것처럼 데이터 타입의 함수가 *TOAST된* 값을 처리할 수 있음을 의미합니다. 구체적으로 어떤 다른 값을 지정했는지는 TOAST할 수 있는 데이터 타입의 열에 대한 기본 TOAST 저장 전략을 결정할 뿐입니다. 사용자는 `ALTER TABLE SET STORAGE`를 사용하여 개별 열에 다른 전략을 선택할 수 있습니다.

`like_type` 매개변수는 데이터 타입의 기본적인 표현 속성을 지정하는 다른 방법, 즉 기존 타입에서 복사하는 방법을 제공합니다. `internallength`, `passedbyvalue`, `alignment`, `storage`의 값은 이름을 지정한 타입에서 복사됩니다. (`LIKE` 절과 함께 이 값들을 지정하여 일부를 재정의할 수 있지만, 보통은 바람직하지 않습니다.) 이렇게 표현을 지정하는 방법은 새 타입의 저수준 구현이 어떤 식으로든 기존 타입에 "얹혀 가는" 경우에 특히 유용합니다.

`category`와 `preferred` 매개변수를 사용하면 모호한 상황에서 어떤 암시적 캐스트를 적용할지 제어할 수 있습니다. 각 데이터 타입은 단일 ASCII 문자로 이름이 지정된 범주에 속하며, 각 타입은 그 범주 안에서 "선호"되거나 선호되지 않습니다. 파서는 오버로딩된 함수나 연산자를 결정하는 데 이 규칙이 도움이 될 때 선호되는 타입으로의 캐스트를 (같은 범주 안의 다른 타입에서만) 선호합니다. 자세한 내용은 [10장](typeconv.md)을 참고하세요. 다른 타입과의 암시적 캐스트가 없는 타입의 경우 이 설정을 기본값으로 두면 충분합니다. 하지만 암시적 캐스트가 있는 관련된 타입 그룹의 경우, 모두 한 범주에 속하는 것으로 표시하고 그 범주 안에서 "가장 일반적인" 타입 한두 개를 선호되는 것으로 선택하면 도움이 되는 경우가 많습니다. `category` 매개변수는 숫자 타입이나 문자열 타입과 같은 기존 내장 범주에 사용자 정의 타입을 추가할 때 특히 유용합니다. 하지만 완전히 사용자가 정의한 새 타입 범주를 만들 수도 있습니다. 그러한 범주의 이름으로는 대문자가 아닌 ASCII 문자를 선택하세요.

사용자가 데이터 타입의 열의 기본값을 null 값이 아닌 다른 값으로 하고 싶은 경우에 기본값을 지정할 수 있습니다. `DEFAULT` 키워드로 기본값을 지정하세요. (이러한 기본값은 특정 열에 연결된 명시적 `DEFAULT` 절로 재정의할 수 있습니다.)

타입이 고정 길이 배열 타입임을 나타내려면 `ELEMENT` 키워드를 사용하여 배열 요소의 타입을 지정하세요. 예를 들어 4바이트 정수(`int4`)의 배열을 정의하려면 `ELEMENT = int4`를 지정합니다. 자세한 내용은 아래의 [배열 타입](#SQL-CREATETYPE-ARRAY)을 참고하세요.

이 타입의 배열의 외부 표현에서 값 사이에 사용할 구분자를 나타내려면 `delimiter`를 특정 문자로 설정할 수 있습니다. 기본 구분자는 쉼표(`,`)입니다. 구분자는 배열 타입 자체가 아니라 배열 요소 타입과 연결된다는 점에 유의하세요.

선택적 불리언 매개변수 `collatable`이 true이면, 타입의 열 정의와 표현식은 `COLLATE` 절을 사용하여 콜레이션 정보를 가질 수 있습니다. 실제로 콜레이션 정보를 사용하는 것은 그 타입을 처리하는 함수의 구현에 달려 있습니다. 타입을 콜레이션 지원으로 표시한다고 해서 자동으로 이루어지지는 않습니다.

### 배열 타입 {#SQL-CREATETYPE-ARRAY}

사용자 정의 타입을 만들 때마다 PostgreSQL은 연결된 배열 타입을 자동으로 만듭니다. 그 이름은 요소 타입의 이름 앞에 밑줄을 붙인 것이며, 길이를 `NAMEDATALEN` 바이트보다 짧게 유지하기 위해 필요하면 잘립니다. (이렇게 생성된 이름이 기존 타입 이름과 충돌하면, 충돌하지 않는 이름을 찾을 때까지 이 과정을 반복합니다.) 이 암시적으로 만들어진 배열 타입은 가변 길이이며 내장 입력 함수와 출력 함수인 `array_in`과 `array_out`을 사용합니다. 또한 시스템은 사용자 정의 타입에 대한 `ARRAY[]`와 같은 구성에 이 타입을 사용합니다. 배열 타입은 요소 타입의 소유자나 스키마의 변경을 따라가며, 요소 타입이 삭제되면 함께 삭제됩니다.

시스템이 올바른 배열 타입을 자동으로 만든다면 왜 `ELEMENT` 옵션이 있는지 의문이 들 수 있습니다. `ELEMENT`를 사용하는 것이 유용한 주된 경우는, 내부적으로 여러 개의 동일한 것으로 이루어진 배열인 고정 길이 타입을 만들면서, 타입 전체에 대해 제공하려는 작업 외에 첨자를 사용하여 이것들에 직접 접근할 수 있게 하려는 경우입니다. 예를 들어 타입 `point`는 단지 두 개의 부동 소수점 숫자로 표현되며, `point[0]`과 `point[1]`을 사용하여 접근할 수 있습니다. 이 기능은 내부 형식이 정확히 동일한 고정 길이 필드의 나열인 고정 길이 타입에서만 동작한다는 점에 유의하세요. 역사적인 이유로(즉, 명백히 잘못되었지만 바꾸기에는 너무 늦었습니다) 고정 길이 배열 타입의 첨자는 가변 길이 배열처럼 1이 아니라 0부터 시작합니다.

`SUBSCRIPT` 옵션을 지정하면 시스템이 달리 배열 타입으로 간주하지 않는 데이터 타입에도 첨자를 사용할 수 있습니다. 방금 설명한 고정 길이 배열의 동작은 실제로 `SUBSCRIPT` 핸들러 함수 `raw_array_subscript_handler`로 구현되어 있으며, 고정 길이 타입에 `SUBSCRIPT`를 쓰지 않고 `ELEMENT`를 지정하면 이 함수가 자동으로 사용됩니다.

사용자 정의 `SUBSCRIPT` 함수를 지정할 때, `SUBSCRIPT` 핸들러 함수가 무엇을 반환할지 알아내기 위해 `typelem`을 참조해야 하는 경우가 아니면 `ELEMENT`를 지정할 필요가 없습니다. `ELEMENT`를 지정하면 시스템은 새 타입이 요소 타입을 포함하거나 어떤 식으로든 요소 타입에 물리적으로 의존한다고 가정한다는 점에 주의하세요. 따라서 예를 들어 의존하는 타입의 열이 있으면 요소 타입의 속성을 변경할 수 없습니다.

## 매개변수

`name`
:   만들 타입의 이름(선택적으로 스키마로 한정)입니다.

`attribute_name`
:   복합 타입의 속성(열) 이름입니다.

`data_type`
:   복합 타입의 열이 될 기존 데이터 타입의 이름입니다.

`collation`
:   복합 타입의 열이나 범위 타입과 연결할 기존 콜레이션의 이름입니다.

`label`
:   열거형 타입의 한 값과 연결된 텍스트 레이블을 나타내는 문자열 리터럴입니다.

`subtype`
:   범위 타입이 그 범위를 나타낼 요소 타입의 이름입니다.

`subtype_operator_class`
:   하위 타입의 b-tree 연산자 클래스의 이름입니다.

`canonical_function`
:   범위 타입의 정규화 함수의 이름입니다.

`subtype_diff_function`
:   하위 타입의 차이 함수의 이름입니다.

`multirange_type_name`
:   해당 다중 범위 타입의 이름입니다.

`input_function`
:   타입의 외부 텍스트 형식의 데이터를 내부 형식으로 변환하는 함수의 이름입니다.

`output_function`
:   타입의 내부 형식의 데이터를 외부 텍스트 형식으로 변환하는 함수의 이름입니다.

`receive_function`
:   타입의 외부 바이너리 형식의 데이터를 내부 형식으로 변환하는 함수의 이름입니다.

`send_function`
:   타입의 내부 형식의 데이터를 외부 바이너리 형식으로 변환하는 함수의 이름입니다.

`type_modifier_input_function`
:   타입의 수정자 배열을 내부 형식으로 변환하는 함수의 이름입니다.

`type_modifier_output_function`
:   타입의 수정자의 내부 형식을 외부 텍스트 형식으로 변환하는 함수의 이름입니다.

`analyze_function`
:   데이터 타입의 통계 분석을 수행하는 함수의 이름입니다.

`subscript_function`
:   데이터 타입의 값에 첨자를 사용하면 무엇을 하는지 정의하는 함수의 이름입니다.

`internallength`
:   새 타입의 내부 표현의 길이를 바이트 단위로 지정하는 숫자 상수입니다. 기본 가정은 가변 길이입니다.

`alignment`
:   데이터 타입의 저장소 정렬 요구 사항입니다. 지정하는 경우 `char`, `int2`, `int4`, `double` 가운데 하나여야 합니다. 기본값은 `int4`입니다.

`storage`
:   데이터 타입의 저장 전략입니다. 지정하는 경우 `plain`, `external`, `extended`, `main` 가운데 하나여야 합니다. 기본값은 `plain`입니다.

`like_type`
:   새 타입이 같은 표현을 갖게 될 기존 데이터 타입의 이름입니다. 이 `CREATE TYPE` 명령의 다른 곳에서 명시적으로 지정하여 재정의하지 않는 한, `internallength`, `passedbyvalue`, `alignment`, `storage`의 값은 그 타입에서 복사됩니다.

`category`
:   이 타입의 범주 코드(단일 ASCII 문자)입니다. 기본값은 "사용자 정의 타입"을 나타내는 `'U'`입니다. 다른 표준 범주 코드는 [표 52.65](https://www.postgresql.org/docs/19/catalog-pg-type.html#CATALOG-TYPCATEGORY-TABLE)에 있습니다. 사용자 정의 범주를 만들기 위해 다른 ASCII 문자를 선택할 수도 있습니다.

`preferred`
:   이 타입이 그 타입 범주 안에서 선호되는 타입이면 true, 그러지 않으면 false입니다. 기본값은 false입니다. 기존 타입 범주 안에 새로운 선호되는 타입을 만들면 동작이 놀랍게 변경될 수 있으므로 매우 주의하세요.

`default`
:   데이터 타입의 기본값입니다. 생략하면 기본값은 null입니다.

`element`
:   만드는 타입이 배열이며, 이것은 배열 요소의 타입을 지정합니다.

`delimiter`
:   이 타입으로 만든 배열에서 값 사이에 사용할 구분자 문자입니다.

`collatable`
:   이 타입의 연산이 콜레이션 정보를 사용할 수 있으면 true입니다. 기본값은 false입니다.

## 참고 {#SQL-CREATETYPE-NOTES}

데이터 타입이 만들어진 후에는 그 사용에 제한이 없으므로, 기본 타입이나 범위 타입을 만드는 것은 타입 정의에 언급된 함수에 대한 공개 실행 권한을 부여하는 것과 마찬가지입니다. 타입 정의에 유용한 종류의 함수에서는 보통 문제가 되지 않습니다. 하지만 타입을 외부 형식으로 변환하거나 외부 형식에서 변환하는 동안 "비밀" 정보를 사용해야 하는 방식으로 타입을 설계하려면 먼저 신중히 생각해 보는 것이 좋습니다.

PostgreSQL 버전 8.3 이전에는 생성된 배열 타입의 이름이 항상 정확히 요소 타입의 이름 앞에 밑줄 문자(`_`) 하나를 붙인 것이었습니다. (따라서 타입 이름의 길이는 다른 이름보다 한 문자 적게 제한되었습니다.) 지금도 보통은 그렇지만, 최대 길이의 이름이거나 밑줄로 시작하는 사용자 타입 이름과 충돌하는 경우에는 배열 타입 이름이 이와 다를 수 있습니다. 따라서 이 규칙에 의존하는 코드를 작성하는 것은 더 이상 권장되지 않습니다. 대신 `pg_type.typarray`를 사용하여 주어진 타입과 연결된 배열 타입을 찾으세요.

밑줄로 시작하는 타입 이름과 테이블 이름은 사용하지 않는 것이 좋을 수 있습니다. 서버는 사용자가 지정한 이름과의 충돌을 피하기 위해 생성된 배열 타입 이름을 변경하지만, 특히 밑줄로 시작하는 타입 이름이 항상 배열을 나타낸다고 가정할 수 있는 오래된 클라이언트 소프트웨어에서는 여전히 혼동의 위험이 있습니다.

PostgreSQL 버전 8.2 이전에는 셸 타입 생성 구문 `CREATE TYPE name`이 없었습니다. 새 기본 타입을 만드는 방법은 먼저 입력 함수를 만드는 것이었습니다. 이 방식에서 PostgreSQL은 입력 함수의 반환 타입으로 새 데이터 타입의 이름을 처음 보게 됩니다. 이 상황에서 셸 타입이 암시적으로 만들어지며, 그런 다음 나머지 I/O 함수의 정의에서 이를 참조할 수 있습니다. 이 방식은 여전히 동작하지만 더 이상 권장되지 않으며 향후 릴리스에서 금지될 수 있습니다. 또한 함수 정의의 단순한 오타 때문에 카탈로그가 셸 타입으로 어지럽혀지는 것을 피하기 위해, 입력 함수를 C로 작성한 경우에만 이 방식으로 셸 타입이 만들어집니다.

PostgreSQL 버전 16 이상에서는 기본 타입의 입력 함수가 이전 버전처럼 `ereport()` 예외를 발생시키는 대신, 새로운 `errsave()`/`ereturn()` 메커니즘을 사용하여 "소프트" 오류를 반환하는 것이 바람직합니다. 자세한 정보는 `src/backend/utils/fmgr/README`를 참고하세요.

## 예제

다음 예제는 복합 타입을 만들고 함수 정의에 사용합니다.

```sql
CREATE TYPE compfoo AS (f1 int, f2 text);

CREATE FUNCTION getfoo() RETURNS SETOF compfoo AS $$
    SELECT fooid, fooname FROM foo
$$ LANGUAGE SQL;
```

다음 예제는 열거형 타입을 만들고 테이블 정의에 사용합니다.

```sql
CREATE TYPE bug_status AS ENUM ('new', 'open', 'closed');

CREATE TABLE bug (
    id serial,
    description text,
    status bug_status
);
```

다음 예제는 범위 타입을 만듭니다.

```sql
CREATE TYPE float8_range AS RANGE (subtype = float8, subtype_diff = float8mi);
```

다음 예제는 기본 데이터 타입 `box`를 만든 다음 이 타입을 테이블 정의에 사용합니다.

```sql
CREATE TYPE box;

CREATE FUNCTION my_box_in_function(cstring) RETURNS box AS ... ;
CREATE FUNCTION my_box_out_function(box) RETURNS cstring AS ... ;

CREATE TYPE box (
    INTERNALLENGTH = 16,
    INPUT = my_box_in_function,
    OUTPUT = my_box_out_function
);

CREATE TABLE myboxes (
    id integer,
    description box
);
```

`box`의 내부 구조가 네 개의 `float4` 요소로 이루어진 배열이면 대신 다음을 사용할 수 있습니다.

```sql
CREATE TYPE box (
    INTERNALLENGTH = 16,
    INPUT = my_box_in_function,
    OUTPUT = my_box_out_function,
    ELEMENT = float4
);
```

이렇게 하면 첨자를 사용하여 상자 값의 구성 요소 숫자에 접근할 수 있습니다. 그 외에는 타입이 이전과 같이 동작합니다.

다음 예제는 대형 객체 타입을 만들고 테이블 정의에 사용합니다.

```sql
CREATE TYPE bigobj (
    INPUT = lo_filein, OUTPUT = lo_fileout,
    INTERNALLENGTH = VARIABLE
);
CREATE TABLE big_objs (
    id integer,
    obj bigobj
);
```

적절한 입력 함수와 출력 함수를 포함한 더 많은 예제는 [36.13절](xtypes.md)에 있습니다.

## 호환성 {#SQL-CREATETYPE-COMPATIBILITY}

복합 타입을 만드는 `CREATE TYPE` 명령의 첫 번째 형식은 SQL 표준을 따릅니다. 다른 형식은 PostgreSQL 확장입니다. SQL 표준의 `CREATE TYPE` 문은 PostgreSQL에 구현되지 않은 다른 형식도 정의합니다.

속성이 없는 복합 타입을 만드는 기능은 (`CREATE TABLE`에서의 같은 경우와 비슷하게) 표준에서 벗어난 PostgreSQL 고유의 동작입니다.

## 함께 보기 {#SQL-CREATETYPE-SEE-ALSO}

-   [ALTER TYPE](sql-altertype.md)
-   [CREATE DOMAIN](sql-createdomain.md)
-   [CREATE FUNCTION](sql-createfunction.md)
-   [DROP TYPE](sql-droptype.md)
