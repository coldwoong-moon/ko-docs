<!-- 원문: https://www.postgresql.org/docs/19/sql-createtableas.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TABLE AS {#SQL-CREATETABLEAS}

CREATE TABLE AS: 쿼리 결과로 새 테이블을 정의합니다

## 개요

```text
CREATE [ persistence_mode ] TABLE [ IF NOT EXISTS ] table_name
    [ ( column_name [, ...] ) ]
    [ USING method ]
    [ WITH ( storage_parameter [= value] [, ... ] ) | WITHOUT OIDS ]
    [ ON COMMIT { PRESERVE ROWS | DELETE ROWS | DROP } ]
    [ TABLESPACE tablespace_name ]
    AS query
    [ WITH [ NO ] DATA ]

where persistence_mode is:

{ [ GLOBAL | LOCAL ] { TEMPORARY | TEMP } } | UNLOGGED
```

## 설명

`CREATE TABLE AS`는 테이블을 만들고 `SELECT` 명령이 계산한 데이터로 채웁니다. 테이블 열은 `SELECT`의 출력 열과 관련된 이름과 데이터 타입을 갖습니다(새 열 이름의 명시적 목록을 제공하여 열 이름을 재정의할 수 있다는 점은 예외입니다).

`CREATE TABLE AS`는 뷰를 만드는 것과 어느 정도 비슷하지만 실제로는 상당히 다릅니다. 새 테이블을 만들고, 처음에 새 테이블을 채우기 위해 쿼리를 한 번만 평가합니다. 새 테이블은 쿼리의 원본 테이블에 대한 이후의 변경을 추적하지 않습니다. 반면 뷰는 쿼리될 때마다 뷰를 정의하는 `SELECT` 문을 다시 평가합니다.

`CREATE TABLE AS`에는 테이블에 사용되는 스키마에 대한 `CREATE` 권한이 필요합니다.

## 매개변수

`GLOBAL` 또는 `LOCAL`
:   호환성을 위해 무시됩니다. 이 키워드의 사용은 더 이상 권장되지 않습니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`TEMPORARY` 또는 `TEMP`
:   지정하면 테이블이 임시 테이블로 만들어집니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`UNLOGGED`
:   지정하면 테이블이 로그를 남기지 않는 테이블로 만들어집니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`IF NOT EXISTS`
:   같은 이름의 릴레이션이 이미 존재해도 오류를 발생시키지 않습니다. 단순히 알림을 발생시키고 테이블을 수정하지 않은 채로 둡니다.

`table_name`
:   만들 테이블의 이름(선택적으로 스키마로 한정)입니다.

`column_name`
:   새 테이블의 열 이름입니다. 열 이름을 제공하지 않으면 쿼리의 출력 열 이름에서 가져옵니다.

`USING method`
:   이 선택적 절은 새 테이블의 내용을 저장하는 데 사용할 테이블 접근 메서드를 지정합니다. 이 메서드는 `TABLE` 타입의 접근 메서드여야 합니다. 자세한 정보는 [62장](https://www.postgresql.org/docs/19/tableam.html)을 참고하세요. 이 옵션을 지정하지 않으면 새 테이블에 기본 테이블 접근 메서드가 선택됩니다. 자세한 정보는 [default_table_access_method](runtime-config-client.md#GUC-DEFAULT-TABLE-ACCESS-METHOD)를 참고하세요.

`WITH ( storage_parameter [= value] [, ... ] )`
:   이 절은 새 테이블의 선택적 저장소 매개변수를 지정합니다. 자세한 정보는 [CREATE TABLE](sql-createtable.md) 문서의 [저장소 매개변수](sql-createtable.md#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요. 하위 호환성을 위해 테이블의 `WITH` 절에는 새 테이블의 행에 OID(객체 식별자)가 들어 있지 않아야 함을 지정하는 `OIDS=FALSE`도 포함할 수 있습니다. `OIDS=TRUE`는 더 이상 지원되지 않습니다.

`WITHOUT OIDS`
:   이는 테이블을 `WITHOUT OIDS`로 선언하는 하위 호환 구문입니다. `WITH OIDS`로 테이블을 만드는 것은 더 이상 지원되지 않습니다.

`ON COMMIT`
:   트랜잭션 블록이 끝날 때 임시 테이블의 동작은 `ON COMMIT`을 사용하여 제어할 수 있습니다. 세 가지 옵션은 다음과 같습니다.

    `PRESERVE ROWS`
    :   트랜잭션이 끝날 때 특별한 동작을 수행하지 않습니다. 이것이 기본 동작입니다.

    `DELETE ROWS`
    :   각 트랜잭션 블록이 끝날 때 임시 테이블의 모든 행이 삭제됩니다. 본질적으로 커밋할 때마다 자동 [`TRUNCATE`](sql-truncate.md)가 수행됩니다.

    `DROP`
    :   현재 트랜잭션 블록이 끝날 때 임시 테이블이 삭제됩니다.

`TABLESPACE tablespace_name`
:   `tablespace_name`은 새 테이블을 만들 테이블스페이스의 이름입니다. 지정하지 않으면 [default_tablespace](runtime-config-client.md#GUC-DEFAULT-TABLESPACE)를 참조하고, 테이블이 임시 테이블이면 [temp_tablespaces](runtime-config-client.md#GUC-TEMP-TABLESPACES)를 참조합니다.

`query`
:   [`SELECT`](sql-select.md), [`TABLE`](sql-select.md#SQL-TABLE), [`VALUES`](sql-values.md) 명령이거나, 준비된 `SELECT`, `TABLE`, `VALUES` 쿼리를 실행하는 [`EXECUTE`](sql-execute.md) 명령입니다.

`WITH [ NO ] DATA`
:   이 절은 쿼리가 만든 데이터를 새 테이블에 복사할지 여부를 지정합니다. 복사하지 않으면 테이블 구조만 복사됩니다. 기본값은 데이터를 복사하는 것입니다.

## 참고

이 명령은 기능적으로 [SELECT INTO](sql-selectinto.md)와 비슷하지만, `SELECT INTO` 구문의 다른 용도와 혼동될 가능성이 더 작으므로 이 명령이 선호됩니다. 게다가 `CREATE TABLE AS`는 `SELECT INTO`가 제공하는 기능의 상위 집합을 제공합니다.

## 예제

테이블 `films`의 최근 항목만으로 이루어진 새 테이블 `films_recent`를 만들려면 다음과 같이 합니다.

```sql
CREATE TABLE films_recent AS
  SELECT * FROM films WHERE date_prod >= '2002-01-01';
```

테이블을 완전히 복사하려면 `TABLE` 명령을 사용하는 짧은 형식도 사용할 수 있습니다.

```sql
CREATE TABLE films2 AS
  TABLE films;
```

준비된 문을 사용하여 테이블 `films`의 최근 항목만으로 이루어진 새 임시 테이블 `films_recent`를 만들려면 다음과 같이 합니다. 새 테이블은 커밋할 때 삭제됩니다.

```sql
PREPARE recentfilms(date) AS
  SELECT * FROM films WHERE date_prod > $1;
CREATE TEMP TABLE films_recent ON COMMIT DROP AS
  EXECUTE recentfilms('2002-01-01');
```

## 호환성

`CREATE TABLE AS`는 SQL 표준을 따릅니다. 다음은 비표준 확장입니다.

-   표준은 하위 쿼리 절을 괄호로 감싸도록 요구합니다. PostgreSQL에서는 이 괄호가 선택 사항입니다.

-   표준에서는 `WITH [ NO ] DATA` 절이 필수입니다. PostgreSQL에서는 선택 사항입니다.

-   PostgreSQL은 표준과 상당히 다른 방식으로 임시 테이블을 처리합니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

-   `WITH` 절은 PostgreSQL 확장이며, 저장소 매개변수는 표준에 없습니다.

-   PostgreSQL의 테이블스페이스 개념은 표준의 일부가 아닙니다. 따라서 `TABLESPACE` 절은 확장입니다.

## 함께 보기

-   [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)
-   [CREATE TABLE](sql-createtable.md)
-   [EXECUTE](sql-execute.md)
-   [SELECT](sql-select.md)
-   [SELECT INTO](sql-selectinto.md)
-   [VALUES](sql-values.md)
