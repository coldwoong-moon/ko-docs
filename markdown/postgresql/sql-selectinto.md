<!-- 원문: https://www.postgresql.org/docs/19/sql-selectinto.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SELECT INTO {#SQL-SELECTINTO}

SELECT INTO: 쿼리 결과로 새 테이블을 정의합니다

## 개요

```text
[ WITH [ RECURSIVE ] with_query [, ...] ]
SELECT [ ALL | DISTINCT [ ON ( expression [, ...] ) ] ]
    [ { * | expression [ [ AS ] output_name ] } [, ...] ]
    INTO [ TEMPORARY | TEMP | UNLOGGED ] [ TABLE ] new_table
    [ FROM from_item [, ...] ]
    [ WHERE condition ]
    [ GROUP BY [ ALL | DISTINCT ] grouping_element [, ...] ]
    [ HAVING condition ]
    [ WINDOW window_name AS ( window_definition ) [, ...] ]
    [ { UNION | INTERSECT | EXCEPT } [ ALL | DISTINCT ] select ]
    [ ORDER BY expression [ ASC | DESC | USING operator ] [ NULLS { FIRST | LAST } ] [, ...] ]
    [ LIMIT { count | ALL } ]
    [ OFFSET start [ ROW | ROWS ] ]
    [ FETCH { FIRST | NEXT } [ count ] { ROW | ROWS } { ONLY | WITH TIES } ]
    [ FOR { UPDATE | NO KEY UPDATE | SHARE | KEY SHARE } [ OF from_reference [, ...] ] [ NOWAIT | SKIP LOCKED ] [...] ]
```

## 설명

`SELECT INTO`는 새 테이블을 만들고 쿼리로 계산한 데이터로 채웁니다. 일반 `SELECT`와 달리 데이터는 클라이언트에 반환되지 않습니다. 새 테이블의 열은 `SELECT`의 출력 열과 연관된 이름과 데이터 타입을 갖습니다.

## 매개변수

`TEMPORARY` 또는 `TEMP`
:   지정하면 테이블이 임시 테이블로 만들어집니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`UNLOGGED`
:   지정하면 테이블이 로그를 남기지 않는 테이블로 만들어집니다. 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`new_table`
:   만들 테이블의 이름(선택적으로 스키마로 한정)입니다.

다른 모든 매개변수는 [SELECT](sql-select.md)에 자세히 설명되어 있습니다.

## 참고

[`CREATE TABLE AS`](sql-createtableas.md)는 기능적으로 `SELECT INTO`와 비슷합니다. ECPG와 PL/pgSQL은 `INTO` 절을 다르게 해석하여 이 형식의 `SELECT INTO`를 사용할 수 없으므로 `CREATE TABLE AS`가 권장되는 구문입니다. 또한 `CREATE TABLE AS`는 `SELECT INTO`가 제공하는 기능의 상위 집합을 제공합니다.

`CREATE TABLE AS`와 달리 `SELECT INTO`에서는 [`USING method`](sql-createtable.md#SQL-CREATETABLE-METHOD)를 사용한 테이블의 접근 메서드나 [`TABLESPACE tablespace_name`](sql-createtable.md#SQL-CREATETABLE-TABLESPACE)을 사용한 테이블의 테이블스페이스와 같은 속성을 지정할 수 없습니다. 필요하면 `CREATE TABLE AS`를 사용하세요. 따라서 새 테이블에는 기본 테이블 접근 메서드가 선택됩니다. 자세한 정보는 [default_table_access_method](runtime-config-client.md#GUC-DEFAULT-TABLE-ACCESS-METHOD)를 참고하세요.

## 예제

테이블 `films`의 최근 항목만으로 이루어진 새 테이블 `films_recent`를 만들려면 다음과 같이 합니다.

```sql
SELECT * INTO films_recent FROM films WHERE date_prod >= '2002-01-01';
```

## 호환성

SQL 표준은 새 테이블을 만드는 것이 아니라 호스트 프로그램의 스칼라 변수로 값을 선택하는 것을 나타내기 위해 `SELECT INTO`를 사용합니다. 실제로 ECPG([34장](https://www.postgresql.org/docs/19/ecpg.html) 참고)와 PL/pgSQL([41장](plpgsql.md) 참고)에서 볼 수 있는 용법이 이것입니다. 테이블 생성을 나타내기 위해 `SELECT INTO`를 사용하는 PostgreSQL의 용법은 역사적인 것입니다. 다른 일부 SQL 구현도 `SELECT INTO`를 이런 방식으로 사용합니다(하지만 대부분의 SQL 구현은 대신 `CREATE TABLE AS`를 지원합니다). 이러한 호환성 고려 사항을 제외하면 새 코드에서는 이 목적에 `CREATE TABLE AS`를 사용하는 것이 가장 좋습니다.

## 함께 보기

-   [CREATE TABLE AS](sql-createtableas.md)
