<!-- 원문: https://www.postgresql.org/docs/19/sql-refreshmaterializedview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# REFRESH MATERIALIZED VIEW {#SQL-REFRESHMATERIALIZEDVIEW}

REFRESH MATERIALIZED VIEW: 구체화된 뷰의 내용을 바꿉니다

## 개요

```text
REFRESH MATERIALIZED VIEW [ CONCURRENTLY ] name
    [ WITH [ NO ] DATA ]
```

## 설명

`REFRESH MATERIALIZED VIEW`는 구체화된 뷰의 내용을 완전히 바꿉니다. 이 명령을 실행하려면 구체화된 뷰에 대한 `MAINTAIN` 권한이 있어야 합니다. 이전 내용은 버려집니다. `WITH DATA`를 지정하면(또는 기본값이면) 기반 질의를 실행하여 새 데이터를 제공하고, 구체화된 뷰는 스캔할 수 있는 상태가 됩니다. `WITH NO DATA`를 지정하면 새 데이터가 생성되지 않고 구체화된 뷰는 스캔할 수 없는 상태가 됩니다.

`CONCURRENTLY`와 `WITH NO DATA`는 함께 지정할 수 없습니다.

## 매개변수

`CONCURRENTLY`
:   구체화된 뷰에 대한 동시 select를 차단하지 않고 구체화된 뷰를 새로 고칩니다. 이 옵션이 없으면 많은 행에 영향을 주는 새로 고침은 자원을 더 적게 사용하고 더 빨리 완료되는 경향이 있지만, 구체화된 뷰에서 읽으려는 다른 연결을 차단할 수 있습니다. 영향을 받는 행의 수가 적은 경우에는 이 옵션이 더 빠를 수 있습니다.

    이 옵션은 열 이름만 사용하고 모든 행을 포함하는 `UNIQUE` 인덱스가 구체화된 뷰에 적어도 하나 있는 경우에만 허용됩니다. 즉, 표현식 인덱스이거나 `WHERE` 절을 포함해서는 안 됩니다.

    이 옵션은 구체화된 뷰가 이미 채워져 있을 때만 사용할 수 있습니다.

    이 옵션을 사용하더라도 하나의 구체화된 뷰에 대해서는 한 번에 하나의 `REFRESH`만 실행할 수 있습니다.

`name`
:   새로 고칠 구체화된 뷰의 이름(선택적으로 스키마로 한정)입니다.

## 참고

구체화된 뷰를 정의하는 질의에 `ORDER BY` 절이 있으면 구체화된 뷰의 원래 내용은 그 방식으로 정렬됩니다. 하지만 `REFRESH MATERIALIZED VIEW`는 그 순서를 유지한다고 보장하지 않습니다.

`REFRESH MATERIALIZED VIEW`가 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

## 예제

다음 명령은 구체화된 뷰의 정의에 있는 질의를 사용하여 `order_summary`라는 구체화된 뷰의 내용을 바꾸고, 스캔할 수 있는 상태로 둡니다.

```sql
REFRESH MATERIALIZED VIEW order_summary;
```

다음 명령은 구체화된 뷰 `annual_statistics_basis`와 연관된 저장 공간을 해제하고, 스캔할 수 없는 상태로 둡니다.

```sql
REFRESH MATERIALIZED VIEW annual_statistics_basis WITH NO DATA;
```

## 호환성

`REFRESH MATERIALIZED VIEW`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)
-   [ALTER MATERIALIZED VIEW](sql-altermaterializedview.md)
-   [DROP MATERIALIZED VIEW](sql-dropmaterializedview.md)
