<!-- 원문: https://www.postgresql.org/docs/19/sql-alteraggregate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER AGGREGATE {#SQL-ALTERAGGREGATE}

ALTER AGGREGATE: 집계 함수의 정의를 변경합니다

## 개요

```text
ALTER AGGREGATE name ( aggregate_signature ) RENAME TO new_name
ALTER AGGREGATE name ( aggregate_signature )
                OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER AGGREGATE name ( aggregate_signature ) SET SCHEMA new_schema

where aggregate_signature is:

* |
[ argmode ] [ argname ] argtype [ , ... ] |
[ [ argmode ] [ argname ] argtype [ , ... ] ] ORDER BY [ argmode ] [ argname ] argtype [ , ... ]
```

## 설명

`ALTER AGGREGATE`는 집계 함수의 정의를 변경합니다.

`ALTER AGGREGATE`를 사용하려면 집계 함수를 소유해야 합니다. 집계 함수의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 집계 함수의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 집계 함수를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 집계 함수의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 집계 함수의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로 `IN`이나 `VARIADIC`입니다. 생략하면 기본값은 `IN`입니다.

`argname`
:   인수의 이름입니다. 집계 함수를 식별하는 데는 인수 데이터 타입만 필요하므로 `ALTER AGGREGATE`는 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   집계 함수가 처리하는 입력 데이터 타입입니다. 인수가 없는 집계 함수를 참조하려면 인수 지정 목록 자리에 `*`를 쓰세요. 순서 집합 집계 함수를 참조하려면 직접 인수 지정과 집계되는 인수 지정 사이에 `ORDER BY`를 쓰세요.

`new_name`
:   집계 함수의 새 이름입니다.

`new_owner`
:   집계 함수의 새 소유자입니다.

`new_schema`
:   집계 함수의 새 스키마입니다.

## 참고

순서 집합 집계를 참조할 때 권장하는 구문은 [`CREATE AGGREGATE`](sql-createaggregate.md)에서와 같은 방식으로 직접 인수 지정과 집계되는 인수 지정 사이에 `ORDER BY`를 쓰는 것입니다. 하지만 `ORDER BY`를 생략하고 직접 인수 지정과 집계되는 인수 지정을 하나의 목록으로 이어 쓰더라도 동작합니다. 이 축약된 형식에서 직접 인수 목록과 집계되는 인수 목록 모두에 `VARIADIC "any"`를 사용했으면 `VARIADIC "any"`를 한 번만 쓰세요.

`ALTER AGGREGATE`는 이름과 같은 집계의 일반적인 속성만 다룹니다. 지원 함수와 같은 집계의 집계 고유 속성을 변경하려면 `CREATE OR REPLACE AGGREGATE`로 정의를 완전히 교체하세요.

## 예제

타입 `integer`에 대한 집계 함수 `myavg`의 이름을 `my_average`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER AGGREGATE myavg(integer) RENAME TO my_average;
```

타입 `integer`에 대한 집계 함수 `myavg`의 소유자를 `joe`로 변경하려면 다음과 같이 합니다.

```sql
ALTER AGGREGATE myavg(integer) OWNER TO joe;
```

타입 `float8`의 직접 인수와 타입 `integer`의 집계되는 인수를 가진 순서 집합 집계 `mypercentile`을 스키마 `myschema`로 이동하려면 다음과 같이 합니다.

```sql
ALTER AGGREGATE mypercentile(float8 ORDER BY integer) SET SCHEMA myschema;
```

다음도 동작합니다.

```sql
ALTER AGGREGATE mypercentile(float8, integer) SET SCHEMA myschema;
```

## 호환성

SQL 표준에는 `ALTER AGGREGATE` 문이 없습니다.

## 함께 보기

-   [CREATE AGGREGATE](sql-createaggregate.md)
-   [DROP AGGREGATE](sql-dropaggregate.md)
