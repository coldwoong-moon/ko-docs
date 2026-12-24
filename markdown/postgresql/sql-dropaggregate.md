<!-- 원문: https://www.postgresql.org/docs/19/sql-dropaggregate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP AGGREGATE {#SQL-DROPAGGREGATE}

DROP AGGREGATE: 집계 함수를 제거합니다

## 개요

```text
DROP AGGREGATE [ IF EXISTS ] name ( aggregate_signature ) [, ...] [ CASCADE | RESTRICT ]

where aggregate_signature is:

* |
[ argmode ] [ argname ] argtype [ , ... ] |
[ [ argmode ] [ argname ] argtype [ , ... ] ] ORDER BY [ argmode ] [ argname ] argtype [ , ... ]
```

## 설명

`DROP AGGREGATE`는 기존 집계 함수를 제거합니다. 이 명령을 실행하려면 현재 사용자가 집계 함수의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   집계가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 집계 함수의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로 `IN`이나 `VARIADIC`입니다. 생략하면 기본값은 `IN`입니다.

`argname`
:   인수의 이름입니다. 집계 함수를 식별하는 데는 인수 데이터 타입만 필요하므로, `DROP AGGREGATE`는 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   집계 함수가 처리하는 입력 데이터 타입입니다. 인수가 없는 집계 함수를 참조하려면 인수 지정 목록 자리에 `*`를 쓰세요. 순서 집합 집계 함수를 참조하려면 직접 인수 지정과 집계되는 인수 지정 사이에 `ORDER BY`를 쓰세요.

`CASCADE`
:   집계 함수에 의존하는 객체(예: 이를 사용하는 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 집계 함수의 삭제를 거부합니다. 이것이 기본값입니다.

## 참고

순서 집합 집계를 참조하는 대체 구문은 [ALTER AGGREGATE](sql-alteraggregate.md)에 설명되어 있습니다.

## 예제

타입 `integer`에 대한 집계 함수 `myavg`를 제거하려면 다음과 같이 합니다.

```sql
DROP AGGREGATE myavg(integer);
```

임의의 정렬 열 목록과 그에 일치하는 직접 인수 목록을 받는 가상 집합 집계 함수 `myrank`를 제거하려면 다음과 같이 합니다.

```sql
DROP AGGREGATE myrank(VARIADIC "any" ORDER BY VARIADIC "any");
```

하나의 명령으로 여러 집계 함수를 제거하려면 다음과 같이 합니다.

```sql
DROP AGGREGATE myavg(integer), myavg(bigint);
```

## 호환성

SQL 표준에는 `DROP AGGREGATE` 문이 없습니다.

## 함께 보기

-   [ALTER AGGREGATE](sql-alteraggregate.md)
-   [CREATE AGGREGATE](sql-createaggregate.md)
