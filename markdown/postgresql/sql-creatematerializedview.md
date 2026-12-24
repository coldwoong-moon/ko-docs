<!-- 원문: https://www.postgresql.org/docs/19/sql-creatematerializedview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE MATERIALIZED VIEW {#SQL-CREATEMATERIALIZEDVIEW}

CREATE MATERIALIZED VIEW: 새 구체화된 뷰를 정의합니다

## 개요

```text
CREATE MATERIALIZED VIEW [ IF NOT EXISTS ] table_name
    [ (column_name [, ...] ) ]
    [ USING method ]
    [ WITH ( storage_parameter [= value] [, ... ] ) ]
    [ TABLESPACE tablespace_name ]
    AS query
    [ WITH [ NO ] DATA ]
```

## 설명

`CREATE MATERIALIZED VIEW`는 쿼리의 구체화된 뷰를 정의합니다. (`WITH NO DATA`를 사용하지 않는 한) 명령을 실행할 때 쿼리가 실행되어 뷰를 채우는 데 사용되며, 나중에 `REFRESH MATERIALIZED VIEW`를 사용하여 새로 고칠 수 있습니다.

`CREATE MATERIALIZED VIEW`는 뷰를 초기화하는 데 사용된 쿼리도 기억하여 나중에 필요할 때 새로 고칠 수 있다는 점을 제외하면 `CREATE TABLE AS`와 비슷합니다. 구체화된 뷰는 테이블과 같은 속성을 많이 가지고 있지만, 임시 구체화된 뷰는 지원되지 않습니다.

`CREATE MATERIALIZED VIEW`에는 구체화된 뷰에 사용되는 스키마에 대한 `CREATE` 권한이 필요합니다.

## 매개변수

`IF NOT EXISTS`
:   같은 이름의 구체화된 뷰가 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 구체화된 뷰가 만들어졌을 구체화된 뷰와 비슷하다는 보장은 없다는 점에 유의하세요.

`table_name`
:   만들 구체화된 뷰의 이름(선택적으로 스키마로 한정)입니다. 이름은 같은 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다.

`column_name`
:   새 구체화된 뷰의 열 이름입니다. 열 이름을 제공하지 않으면 쿼리의 출력 열 이름에서 가져옵니다.

`USING method`
:   이 선택적 절은 새 구체화된 뷰의 내용을 저장하는 데 사용할 테이블 접근 메서드를 지정합니다. 이 메서드는 `TABLE` 유형의 접근 메서드여야 합니다. 자세한 정보는 [62장](https://www.postgresql.org/docs/19/tableam.html)을 참고하세요. 이 옵션을 지정하지 않으면 새 구체화된 뷰에 기본 테이블 접근 메서드가 선택됩니다. 자세한 정보는 [default_table_access_method](runtime-config-client.md#GUC-DEFAULT-TABLE-ACCESS-METHOD)를 참고하세요.

`WITH ( storage_parameter [= value] [, ... ] )`
:   이 절은 새 구체화된 뷰의 선택적 저장소 매개변수를 지정합니다. 자세한 정보는 [CREATE TABLE](sql-createtable.md) 문서의 [저장소 매개변수](sql-createtable.md#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요. `CREATE TABLE`에 지원되는 모든 매개변수는 `CREATE MATERIALIZED VIEW`에도 지원됩니다. 자세한 정보는 [CREATE TABLE](sql-createtable.md)을 참고하세요.

`TABLESPACE tablespace_name`
:   `tablespace_name`은 새 구체화된 뷰를 만들 테이블스페이스의 이름입니다. 지정하지 않으면 [default_tablespace](runtime-config-client.md#GUC-DEFAULT-TABLESPACE)를 참조합니다.

`query`
:   [`SELECT`](sql-select.md), [`TABLE`](sql-select.md#SQL-TABLE), [`VALUES`](sql-values.md) 명령입니다. 이 쿼리는 보안이 제한된 작업 안에서 실행됩니다. 특히 스스로 임시 테이블을 만드는 함수에 대한 호출은 실패합니다. 또한 쿼리가 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

`WITH [ NO ] DATA`
:   이 절은 구체화된 뷰를 만들 때 데이터를 채울지 여부를 지정합니다. 채우지 않으면 구체화된 뷰는 스캔할 수 없음으로 표시되며 `REFRESH MATERIALIZED VIEW`를 사용할 때까지 쿼리할 수 없습니다.

## 호환성

`CREATE MATERIALIZED VIEW`는 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER MATERIALIZED VIEW](sql-altermaterializedview.md)
-   [CREATE TABLE AS](sql-createtableas.md)
-   [CREATE VIEW](sql-createview.md)
-   [DROP MATERIALIZED VIEW](sql-dropmaterializedview.md)
-   [REFRESH MATERIALIZED VIEW](sql-refreshmaterializedview.md)
