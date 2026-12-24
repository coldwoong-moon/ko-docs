<!-- 원문: https://www.postgresql.org/docs/19/sql-dropfunction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP FUNCTION {#SQL-DROPFUNCTION}

DROP FUNCTION: 함수를 제거합니다

## 개요

```text
DROP FUNCTION [ IF EXISTS ] name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] [, ...]
    [ CASCADE | RESTRICT ]
```

## 설명

`DROP FUNCTION`은 기존 함수의 정의를 제거합니다. 이 명령을 실행하려면 사용자가 함수의 소유자여야 합니다. 이름은 같고 인수 목록이 다른 여러 함수가 존재할 수 있으므로 함수의 인수 타입을 지정해야 합니다.

## 매개변수

`IF EXISTS`
:   함수가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 함수의 이름(선택적으로 스키마로 한정)입니다. 인수 목록을 지정하지 않으면 이름이 그 스키마에서 고유해야 합니다.

`argmode`
:   인수의 모드로, `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다. 함수를 식별하는 데는 입력 인수만 필요하므로, `DROP FUNCTION`은 실제로 `OUT` 인수에 주의를 기울이지 않는다는 점에 유의하세요. 따라서 `IN`, `INOUT`, `VARIADIC` 인수를 나열하는 것으로 충분합니다.

`argname`
:   인수의 이름입니다. 함수를 식별하는 데는 인수 데이터 타입만 필요하므로, `DROP FUNCTION`은 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   함수에 인수가 있으면 그 인수의 데이터 타입(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   함수에 의존하는 객체(예: 연산자나 트리거)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 함수의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPFUNCTION-EXAMPLES}

다음 명령은 제곱근 함수를 제거합니다.

```sql
DROP FUNCTION sqrt(integer);
```

하나의 명령으로 여러 함수를 삭제하려면 다음과 같이 합니다.

```sql
DROP FUNCTION sqrt(integer), sqrt(bigint);
```

함수 이름이 스키마에서 고유하면 인수 목록 없이 함수를 참조할 수 있습니다.

```sql
DROP FUNCTION update_employee_salaries;
```

이는 다음과 다르다는 점에 유의하세요.

```sql
DROP FUNCTION update_employee_salaries();
```

위의 것은 인수가 0개인 함수를 가리키지만, 첫 번째 형태는 이름이 고유하기만 하면 0개를 포함하여 인수가 몇 개인 함수든 가리킬 수 있습니다.

## 호환성 {#SQL-DROPFUNCTION-COMPATIBILITY}

이 명령은 다음과 같은 PostgreSQL 확장과 함께 SQL 표준을 따릅니다.

-   표준은 명령당 함수 하나만 삭제할 수 있게 합니다.

-   `IF EXISTS` 옵션

-   인수 모드와 이름을 지정하는 기능

## 함께 보기

-   [CREATE FUNCTION](sql-createfunction.md)
-   [ALTER FUNCTION](sql-alterfunction.md)
-   [DROP PROCEDURE](sql-dropprocedure.md)
-   [DROP ROUTINE](sql-droproutine.md)
