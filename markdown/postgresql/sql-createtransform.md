<!-- 원문: https://www.postgresql.org/docs/19/sql-createtransform.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TRANSFORM {#SQL-CREATETRANSFORM}

CREATE TRANSFORM: 새 트랜스폼을 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] TRANSFORM FOR type_name LANGUAGE lang_name (
    FROM SQL WITH FUNCTION from_sql_function_name [ (argument_type [, ...]) ],
    TO SQL WITH FUNCTION to_sql_function_name [ (argument_type [, ...]) ]
);
```

## 설명 {#SQL-CREATETRANSFORM-DESCRIPTION}

`CREATE TRANSFORM`은 새 트랜스폼을 정의합니다. `CREATE OR REPLACE TRANSFORM`은 새 트랜스폼을 만들거나 기존 정의를 대체합니다.

트랜스폼은 데이터 타입을 절차적 언어에 맞게 조정하는 방법을 지정합니다. 예를 들어 `hstore` 타입을 사용하는 PL/Python 함수를 작성할 때, PL/Python은 `hstore` 값을 Python 환경에서 어떻게 나타낼지 미리 알지 못합니다. 언어 구현은 보통 기본적으로 텍스트 표현을 사용하지만, 예를 들어 연관 배열이나 리스트가 더 적절한 경우에는 불편합니다.

트랜스폼은 다음 두 함수를 지정합니다.

-   타입을 SQL 환경에서 언어로 변환하는 "from SQL" 함수입니다. 이 함수는 그 언어로 작성된 함수의 인수에 대해 호출됩니다.

-   타입을 언어에서 SQL 환경으로 변환하는 "to SQL" 함수입니다. 이 함수는 그 언어로 작성된 함수의 반환 값에 대해 호출됩니다.

이 두 함수를 모두 제공할 필요는 없습니다. 하나를 지정하지 않으면 필요한 경우 언어별 기본 동작이 사용됩니다. (특정 방향의 변환이 아예 일어나지 않게 하려면 항상 오류를 내는 트랜스폼 함수를 작성할 수도 있습니다.)

트랜스폼을 만들 수 있으려면 타입을 소유하고 타입에 대한 `USAGE` 권한이 있어야 하며, 언어에 대한 `USAGE` 권한이 있어야 하고, from-SQL 함수와 to-SQL 함수를 지정하는 경우 그 함수를 소유하고 함수에 대한 `EXECUTE` 권한이 있어야 합니다.

## 매개변수

`type_name`
:   변환의 데이터 타입의 이름입니다.

`lang_name`
:   변환의 언어의 이름입니다.

`from_sql_function_name[(argument_type [, ...])]`
:   타입을 SQL 환경에서 언어로 변환하는 함수의 이름입니다. `internal` 타입의 인수 하나를 받고 `internal` 타입을 반환해야 합니다. 실제 인수는 트랜스폼 대상 타입이 되며, 함수는 그런 것처럼 코딩해야 합니다. (하지만 `internal` 타입의 인수가 적어도 하나 없으면 `internal`을 반환하는 SQL 수준 함수를 선언하는 것이 허용되지 않습니다.) 실제 반환 값은 언어 구현에 고유한 것이 됩니다. 인수 목록을 지정하지 않으면 함수 이름이 스키마 안에서 고유해야 합니다.

`to_sql_function_name[(argument_type [, ...])]`
:   타입을 언어에서 SQL 환경으로 변환하는 함수의 이름입니다. `internal` 타입의 인수 하나를 받고 트랜스폼 대상 타입을 반환해야 합니다. 실제 인수 값은 언어 구현에 고유한 것이 됩니다. 인수 목록을 지정하지 않으면 함수 이름이 스키마 안에서 고유해야 합니다.

## 참고 {#SQL-CREATETRANSFORM-NOTES}

트랜스폼을 제거하려면 [`DROP TRANSFORM`](sql-droptransform.md)을 사용하세요.

## 예제 {#SQL-CREATETRANSFORM-EXAMPLES}

타입 `hstore`와 언어 `plpython3u`에 대한 트랜스폼을 만들려면 먼저 타입과 언어를 설정합니다.

```sql
CREATE TYPE hstore ...;

CREATE EXTENSION plpython3u;
```

그런 다음 필요한 함수를 만듭니다.

```sql
CREATE FUNCTION hstore_to_plpython(val internal) RETURNS internal
LANGUAGE C STRICT IMMUTABLE
AS ...;

CREATE FUNCTION plpython_to_hstore(val internal) RETURNS hstore
LANGUAGE C STRICT IMMUTABLE
AS ...;
```

마지막으로 트랜스폼을 만들어 이들을 모두 연결합니다.

```sql
CREATE TRANSFORM FOR hstore LANGUAGE plpython3u (
    FROM SQL WITH FUNCTION hstore_to_plpython(internal),
    TO SQL WITH FUNCTION plpython_to_hstore(internal)
);
```

실제로는 이 명령들을 확장으로 감쌉니다.

`contrib` 부분에는 트랜스폼을 제공하는 확장이 여러 개 들어 있으며, 실제 예제로 활용할 수 있습니다.

## 호환성 {#SQL-CREATETRANSFORM-COMPAT}

이 형식의 `CREATE TRANSFORM`은 PostgreSQL 확장입니다. SQL 표준에 `CREATE TRANSFORM` 명령이 있지만, 데이터 타입을 클라이언트 언어에 맞게 조정하기 위한 것입니다. PostgreSQL은 그 용법을 지원하지 않습니다.

## 함께 보기 {#SQL-CREATETRANSFORM-SEEALSO}

[CREATE FUNCTION](sql-createfunction.md), [CREATE LANGUAGE](sql-createlanguage.md), [CREATE TYPE](sql-createtype.md), [DROP TRANSFORM](sql-droptransform.md)
