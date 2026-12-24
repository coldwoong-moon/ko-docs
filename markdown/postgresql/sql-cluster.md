<!-- 원문: https://www.postgresql.org/docs/19/sql-cluster.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CLUSTER {#SQL-CLUSTER}

CLUSTER: 인덱스에 따라 테이블을 클러스터링합니다

## 개요

```text
CLUSTER [ ( option [, ...] ) ] [ table_name [ USING index_name ] ]

where option can be one of:

    VERBOSE [ boolean ]
```

## 설명

`CLUSTER` 명령은 `USING INDEX` 절을 사용한 [REPACK](sql-repack.md)과 동등합니다. 자세한 내용은 그 페이지를 참고하세요.

## 매개변수

`table_name`
:   테이블의 이름(스키마로 한정할 수 있음)입니다.

`index_name`
:   인덱스의 이름입니다.

`VERBOSE`
:   각 테이블이 클러스터링될 때마다 `INFO` 수준으로 진행 상황 보고를 출력합니다.

`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

## 참고

테이블을 클러스터링하려면 테이블에 대한 `MAINTAIN` 권한이 있어야 합니다.

`CLUSTER`가 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

`CLUSTER`는 어떤 인덱스로 클러스터링했는지 기억하므로, 클러스터링하려는 테이블을 처음에 수동으로 클러스터링한 다음 매개변수 없이 `CLUSTER`를 실행하는 주기적인 유지 관리 스크립트를 설정하여 원하는 테이블이 주기적으로 다시 클러스터링되게 할 수 있습니다.

`CLUSTER`를 실행하는 각 백엔드는 `pg_stat_progress_cluster` 뷰에 진행 상황을 보고합니다. 자세한 내용은 [27.4.2절](progress-reporting.md#CLUSTER-PROGRESS-REPORTING)을 참고하세요.

파티션된 테이블을 클러스터링하면 지정한 파티션된 인덱스의 파티션을 사용하여 각 파티션이 클러스터링됩니다. 파티션된 테이블을 클러스터링할 때는 인덱스를 생략할 수 없습니다. 파티션된 테이블에 대한 `CLUSTER`는 트랜잭션 블록 안에서 실행할 수 없습니다.

## 예제

인덱스 `employees_ind`를 기준으로 테이블 `employees`를 클러스터링합니다.

```sql
CLUSTER employees USING employees_ind;
```

이전에 사용한 것과 같은 인덱스를 사용하여 `employees` 테이블을 클러스터링합니다.

```sql
CLUSTER employees;
```

데이터베이스에서 이전에 클러스터링한 적이 있는 모든 테이블을 클러스터링합니다.

```sql
CLUSTER;
```

## 호환성

SQL 표준에는 `CLUSTER` 문이 없습니다.

다음 구문은 PostgreSQL 17 이전에 사용되었으며 여전히 지원됩니다.

```text
CLUSTER [ VERBOSE ] [ table_name [ USING index_name ] ]
```

다음 구문은 PostgreSQL 8.3 이전에 사용되었으며 여전히 지원됩니다.

```text
CLUSTER index_name ON table_name
```

## 함께 보기

-   [REPACK](sql-repack.md)
-   [clusterdb](app-clusterdb.md)
-   [27.4.2절](progress-reporting.md#CLUSTER-PROGRESS-REPORTING)
