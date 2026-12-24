<!-- 원문: https://www.postgresql.org/docs/19/sql-createopclass.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE OPERATOR CLASS {#SQL-CREATEOPCLASS}

CREATE OPERATOR CLASS: 새 연산자 클래스를 정의합니다

## 개요

```text
CREATE OPERATOR CLASS name [ DEFAULT ] FOR TYPE data_type
  USING index_method [ FAMILY family_name ] AS
  {  OPERATOR strategy_number operator_name [ ( op_type, op_type ) ] [ FOR SEARCH | FOR ORDER BY sort_family_name ]
   | FUNCTION support_number [ ( op_type [ , op_type ] ) ] function_name ( argument_type [, ...] )
   | STORAGE storage_type
  } [, ... ]
```

## 설명

`CREATE OPERATOR CLASS`는 새 연산자 클래스를 만듭니다. 연산자 클래스는 특정 데이터 타입을 인덱스와 함께 사용하는 방법을 정의합니다. 연산자 클래스는 이 데이터 타입과 이 인덱스 메서드에 대해 특정 연산자가 특정 역할 또는 "전략"을 맡도록 지정합니다. 연산자 클래스는 또한 인덱스 열에 대해 그 연산자 클래스가 선택될 때 인덱스 메서드가 사용할 지원 함수도 지정합니다. 연산자 클래스를 만들기 전에 연산자 클래스가 사용하는 모든 연산자와 함수를 정의해야 합니다.

스키마 이름을 지정하면 연산자 클래스가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다. 같은 스키마의 두 연산자 클래스는 서로 다른 인덱스 메서드에 대한 것인 경우에만 같은 이름을 가질 수 있습니다.

연산자 클래스를 정의한 사용자가 그 소유자가 됩니다. 현재는 만드는 사용자가 슈퍼유저여야 합니다. (잘못된 연산자 클래스 정의는 서버를 혼란스럽게 하거나 충돌시킬 수도 있으므로 이러한 제한을 둡니다.)

현재 `CREATE OPERATOR CLASS`는 연산자 클래스 정의에 인덱스 메서드가 요구하는 모든 연산자와 함수가 포함되어 있는지, 또 연산자와 함수가 자체적으로 일관된 집합을 이루는지 검사하지 않습니다. 유효한 연산자 클래스를 정의하는 것은 사용자의 책임입니다.

관련된 연산자 클래스는 *연산자 패밀리*로 묶을 수 있습니다. 기존 패밀리에 새 연산자 클래스를 추가하려면 `CREATE OPERATOR CLASS`에 `FAMILY` 옵션을 지정하세요. 이 옵션이 없으면 새 클래스는 새 클래스와 이름이 같은 패밀리에 놓입니다(그 패밀리가 아직 존재하지 않으면 만듭니다).

자세한 정보는 [36.16절](xindex.md)을 참고하세요.

## 매개변수

`name`
:   만들 연산자 클래스의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`DEFAULT`
:   이것이 있으면 연산자 클래스가 그 데이터 타입의 기본 연산자 클래스가 됩니다. 특정 데이터 타입과 인덱스 메서드에 대해 최대 하나의 연산자 클래스만 기본값이 될 수 있습니다.

`data_type`
:   이 연산자 클래스가 대상으로 하는 열 데이터 타입입니다.

`index_method`
:   이 연산자 클래스가 대상으로 하는 인덱스 메서드의 이름입니다.

`family_name`
:   이 연산자 클래스를 추가할 기존 연산자 패밀리의 이름입니다. 지정하지 않으면 연산자 클래스와 이름이 같은 패밀리를 사용합니다(아직 존재하지 않으면 만듭니다).

`strategy_number`
:   연산자 클래스와 연관된 연산자에 대한 인덱스 메서드의 전략 번호입니다.

`operator_name`
:   연산자 클래스와 연관된 연산자의 이름(선택적으로 스키마로 한정)입니다.

`op_type`
:   `OPERATOR` 절에서는 연산자의 피연산자 데이터 타입이거나, 전위 연산자를 나타내는 `NONE`입니다. 피연산자 데이터 타입이 연산자 클래스의 데이터 타입과 같은 일반적인 경우에는 생략할 수 있습니다.

    `FUNCTION` 절에서는 함수가 지원하려는 피연산자 데이터 타입으로, 함수의 입력 데이터 타입(B-tree 비교 함수와 해시 함수의 경우)이나 클래스의 데이터 타입(B-tree 정렬 지원 함수, B-tree 동등 이미지 함수, 그리고 GiST, SP-GiST, GIN, BRIN 연산자 클래스의 모든 함수의 경우)과 다른 경우에 지정합니다. 이 기본값들은 올바르므로, 데이터 타입 간 비교를 지원하려는 B-tree 정렬 지원 함수의 경우를 제외하면 `FUNCTION` 절에 `op_type`을 지정할 필요가 없습니다.

`sort_family_name`
:   정렬 연산자와 연관된 정렬 순서를 설명하는 기존 `btree` 연산자 패밀리의 이름(선택적으로 스키마로 한정)입니다.

    `FOR SEARCH`와 `FOR ORDER BY` 가운데 어느 것도 지정하지 않으면 `FOR SEARCH`가 기본값입니다.

`support_number`
:   연산자 클래스와 연관된 함수에 대한 인덱스 메서드의 지원 함수 번호입니다.

`function_name`
:   연산자 클래스의 인덱스 메서드 지원 함수인 함수의 이름(선택적으로 스키마로 한정)입니다.

`argument_type`
:   함수의 매개변수 데이터 타입입니다.

`storage_type`
:   인덱스에 실제로 저장되는 데이터 타입입니다. 보통 이것은 열 데이터 타입과 같지만, 일부 인덱스 메서드(현재 GiST, GIN, SP-GiST, BRIN)에서는 다를 수 있습니다. 인덱스 메서드가 다른 타입의 사용을 허용하지 않으면 `STORAGE` 절을 생략해야 합니다. 열 `data_type`을 `anyarray`로 지정한 경우 `storage_type`을 `anyelement`로 선언하여, 인덱스 항목이 각 특정 인덱스가 만들어지는 실제 배열 타입에 속하는 요소 타입의 구성원임을 나타낼 수 있습니다.

`OPERATOR`, `FUNCTION`, `STORAGE` 절은 어떤 순서로든 쓸 수 있습니다.

## 참고

인덱스 메커니즘은 함수를 사용하기 전에 함수에 대한 접근 권한을 검사하지 않으므로, 연산자 클래스에 함수나 연산자를 포함하는 것은 그에 대한 공개 실행 권한을 부여하는 것과 마찬가지입니다. 연산자 클래스에 유용한 종류의 함수에서는 보통 문제가 되지 않습니다.

연산자를 SQL 함수로 정의해서는 안 됩니다. SQL 함수는 호출하는 쿼리에 인라인될 가능성이 높으며, 그러면 옵티마이저가 쿼리가 인덱스와 일치한다는 것을 인식하지 못하게 됩니다.

## 예제

다음 예제 명령은 데이터 타입 `_int4`(`int4`의 배열)에 대한 GiST 인덱스 연산자 클래스를 정의합니다. 전체 예제는 [intarray](intarray.md) 모듈을 참고하세요.

```sql
CREATE OPERATOR CLASS gist__int_ops
    DEFAULT FOR TYPE _int4 USING gist AS
        OPERATOR        3       &&,
        OPERATOR        6       = (anyarray, anyarray),
        OPERATOR        7       @>,
        OPERATOR        8       <@,
        OPERATOR        20      @@ (_int4, query_int),
        FUNCTION        1       g_int_consistent (internal, _int4, smallint, oid, internal),
        FUNCTION        2       g_int_union (internal, internal),
        FUNCTION        3       g_int_compress (internal),
        FUNCTION        4       g_int_decompress (internal),
        FUNCTION        5       g_int_penalty (internal, internal, internal),
        FUNCTION        6       g_int_picksplit (internal, internal),
        FUNCTION        7       g_int_same (_int4, _int4, internal);
```

## 호환성

`CREATE OPERATOR CLASS`는 PostgreSQL 확장입니다. SQL 표준에는 `CREATE OPERATOR CLASS` 문이 없습니다.

## 함께 보기

-   [ALTER OPERATOR CLASS](sql-alteropclass.md)
-   [DROP OPERATOR CLASS](sql-dropopclass.md)
-   [CREATE OPERATOR FAMILY](sql-createopfamily.md)
-   [ALTER OPERATOR FAMILY](sql-alteropfamily.md)
