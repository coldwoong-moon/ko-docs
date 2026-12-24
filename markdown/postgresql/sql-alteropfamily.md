<!-- 원문: https://www.postgresql.org/docs/19/sql-alteropfamily.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER OPERATOR FAMILY {#SQL-ALTEROPFAMILY}

ALTER OPERATOR FAMILY: 연산자 패밀리의 정의를 변경합니다

## 개요

```text
ALTER OPERATOR FAMILY name USING index_method ADD
  {  OPERATOR strategy_number operator_name ( op_type, op_type )
              [ FOR SEARCH | FOR ORDER BY sort_family_name ]
   | FUNCTION support_number [ ( op_type [ , op_type ] ) ]
              function_name [ ( argument_type [, ...] ) ]
  } [, ... ]

ALTER OPERATOR FAMILY name USING index_method DROP
  {  OPERATOR strategy_number ( op_type [ , op_type ] )
   | FUNCTION support_number ( op_type [ , op_type ] )
  } [, ... ]

ALTER OPERATOR FAMILY name USING index_method
    RENAME TO new_name

ALTER OPERATOR FAMILY name USING index_method
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }

ALTER OPERATOR FAMILY name USING index_method
    SET SCHEMA new_schema
```

## 설명

`ALTER OPERATOR FAMILY`는 연산자 패밀리의 정의를 변경합니다. 패밀리에 연산자와 지원 함수를 추가하거나, 패밀리에서 제거하거나, 패밀리의 이름이나 소유자를 변경할 수 있습니다.

`ALTER OPERATOR FAMILY`로 패밀리에 추가한 연산자와 지원 함수는 패밀리 안의 특정 연산자 클래스의 일부가 아니라 패밀리 안에 "느슨하게" 속합니다. 이는 이 연산자와 함수가 패밀리의 의미 체계와 호환되지만, 특정 인덱스가 올바르게 동작하는 데 필수적인 것은 아님을 나타냅니다. (그렇게 필수적인 연산자와 함수는 대신 연산자 클래스의 일부로 선언해야 합니다. [CREATE OPERATOR CLASS](sql-createopclass.md)를 참고하세요.) PostgreSQL은 패밀리의 느슨한 구성원을 언제든지 패밀리에서 삭제할 수 있게 하지만, 연산자 클래스의 구성원은 전체 클래스와 그에 의존하는 인덱스를 삭제하지 않고는 삭제할 수 없습니다. 일반적으로 단일 데이터 타입 연산자와 함수는 그 특정 데이터 타입에 대한 인덱스를 지원하는 데 필요하므로 연산자 클래스의 일부가 되고, 데이터 타입 간 연산자와 함수는 패밀리의 느슨한 구성원이 됩니다.

`ALTER OPERATOR FAMILY`를 사용하려면 슈퍼유저여야 합니다. (잘못된 연산자 패밀리 정의는 서버를 혼란스럽게 하거나 충돌시킬 수도 있으므로 이러한 제한을 둡니다.)

현재 `ALTER OPERATOR FAMILY`는 연산자 패밀리 정의에 인덱스 메서드가 요구하는 모든 연산자와 함수가 포함되어 있는지, 또 연산자와 함수가 자체적으로 일관된 집합을 이루는지 검사하지 않습니다. 유효한 연산자 패밀리를 정의하는 것은 사용자의 책임입니다.

자세한 정보는 [36.16절](xindex.md)을 참고하세요.

## 매개변수

`name`
:   기존 연산자 패밀리의 이름(선택적으로 스키마로 한정)입니다.

`index_method`
:   이 연산자 패밀리가 대상으로 하는 인덱스 메서드의 이름입니다.

`strategy_number`
:   연산자 패밀리와 연관된 연산자에 대한 인덱스 메서드의 전략 번호입니다.

`operator_name`
:   연산자 패밀리와 연관된 연산자의 이름(선택적으로 스키마로 한정)입니다.

`op_type`
:   `OPERATOR` 절에서는 연산자의 피연산자 데이터 타입이거나, 전위 연산자를 나타내는 `NONE`입니다. `CREATE OPERATOR CLASS`의 비슷한 구문과 달리 피연산자 데이터 타입을 항상 지정해야 합니다.

    `ADD FUNCTION` 절에서는 함수가 지원하려는 피연산자 데이터 타입으로, 함수의 입력 데이터 타입과 다른 경우에 지정합니다. B-tree 비교 함수와 해시 함수의 경우 함수의 입력 데이터 타입이 항상 사용할 올바른 타입이므로 `op_type`을 지정할 필요가 없습니다. B-tree 정렬 지원 함수, B-Tree 동등 이미지 함수, 그리고 GiST, SP-GiST, GIN 연산자 클래스의 모든 함수의 경우 함수를 사용할 피연산자 데이터 타입을 지정해야 합니다.

    `DROP FUNCTION` 절에서는 함수가 지원하려는 피연산자 데이터 타입을 지정해야 합니다.

`sort_family_name`
:   정렬 연산자와 연관된 정렬 순서를 설명하는 기존 `btree` 연산자 패밀리의 이름(선택적으로 스키마로 한정)입니다.

    `FOR SEARCH`와 `FOR ORDER BY` 가운데 어느 것도 지정하지 않으면 `FOR SEARCH`가 기본값입니다.

`support_number`
:   연산자 패밀리와 연관된 함수에 대한 인덱스 메서드의 지원 함수 번호입니다.

`function_name`
:   연산자 패밀리의 인덱스 메서드 지원 함수인 함수의 이름(선택적으로 스키마로 한정)입니다. 인수 목록을 지정하지 않으면 이름이 스키마 안에서 고유해야 합니다.

`argument_type`
:   함수의 매개변수 데이터 타입입니다.

`new_name`
:   연산자 패밀리의 새 이름입니다.

`new_owner`
:   연산자 패밀리의 새 소유자입니다.

`new_schema`
:   연산자 패밀리의 새 스키마입니다.

`OPERATOR`와 `FUNCTION` 절은 어떤 순서로든 쓸 수 있습니다.

## 참고

`DROP` 구문은 전략 번호나 지원 번호와 입력 데이터 타입으로 연산자 패밀리의 "슬롯"만 지정한다는 점에 주목하세요. 슬롯을 차지하고 있는 연산자나 함수의 이름은 언급하지 않습니다. 또한 `DROP FUNCTION`의 경우 지정할 타입은 함수가 지원하려는 입력 데이터 타입입니다. GiST, SP-GiST, GIN 인덱스의 경우 이는 함수의 실제 입력 인수 타입과 아무 관련이 없을 수 있습니다.

인덱스 메커니즘은 함수를 사용하기 전에 함수에 대한 접근 권한을 검사하지 않으므로, 연산자 패밀리에 함수나 연산자를 포함하는 것은 그에 대한 공개 실행 권한을 부여하는 것과 마찬가지입니다. 연산자 패밀리에 유용한 종류의 함수에서는 보통 문제가 되지 않습니다.

연산자를 SQL 함수로 정의해서는 안 됩니다. SQL 함수는 호출하는 쿼리에 인라인될 가능성이 높으며, 그러면 옵티마이저가 쿼리가 인덱스와 일치한다는 것을 인식하지 못하게 됩니다.

## 예제

다음 예제 명령은 데이터 타입 `int4`와 `int2`에 대한 B-tree 연산자 클래스가 이미 들어 있는 연산자 패밀리에 데이터 타입 간 연산자와 지원 함수를 추가합니다.

```sql
ALTER OPERATOR FAMILY integer_ops USING btree ADD

  -- int4 vs int2
  OPERATOR 1 < (int4, int2) ,
  OPERATOR 2 <= (int4, int2) ,
  OPERATOR 3 = (int4, int2) ,
  OPERATOR 4 >= (int4, int2) ,
  OPERATOR 5 > (int4, int2) ,
  FUNCTION 1 btint42cmp(int4, int2) ,

  -- int2 vs int4
  OPERATOR 1 < (int2, int4) ,
  OPERATOR 2 <= (int2, int4) ,
  OPERATOR 3 = (int2, int4) ,
  OPERATOR 4 >= (int2, int4) ,
  OPERATOR 5 > (int2, int4) ,
  FUNCTION 1 btint24cmp(int2, int4) ;
```

이 항목들을 다시 제거하려면 다음과 같이 합니다.

```sql
ALTER OPERATOR FAMILY integer_ops USING btree DROP

  -- int4 vs int2
  OPERATOR 1 (int4, int2) ,
  OPERATOR 2 (int4, int2) ,
  OPERATOR 3 (int4, int2) ,
  OPERATOR 4 (int4, int2) ,
  OPERATOR 5 (int4, int2) ,
  FUNCTION 1 (int4, int2) ,

  -- int2 vs int4
  OPERATOR 1 (int2, int4) ,
  OPERATOR 2 (int2, int4) ,
  OPERATOR 3 (int2, int4) ,
  OPERATOR 4 (int2, int4) ,
  OPERATOR 5 (int2, int4) ,
  FUNCTION 1 (int2, int4) ;
```

## 호환성

SQL 표준에는 `ALTER OPERATOR FAMILY` 문이 없습니다.

## 함께 보기

-   [CREATE OPERATOR FAMILY](sql-createopfamily.md)
-   [DROP OPERATOR FAMILY](sql-dropopfamily.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [ALTER OPERATOR CLASS](sql-alteropclass.md)
-   [DROP OPERATOR CLASS](sql-dropopclass.md)
