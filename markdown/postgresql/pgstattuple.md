<!-- 원문: https://www.postgresql.org/docs/19/pgstattuple.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.35. pgstattuple: 튜플 수준 통계 얻기 {#PGSTATTUPLE}

`pgstattuple` 모듈은 튜플 수준 통계를 얻는 다양한 함수를 제공합니다.

이 함수들은 페이지 수준의 상세 정보를 반환하므로 기본적으로 접근이 제한됩니다. 기본적으로 `pg_stat_scan_tables` 역할만 `EXECUTE` 권한을 가집니다. 물론 슈퍼유저는 이 제한을 우회합니다. 확장을 설치한 후 사용자는 `GRANT` 명령을 실행하여 함수에 대한 권한을 변경해 다른 사용자가 실행할 수 있게 할 수 있습니다. 하지만 그런 사용자를 대신 `pg_stat_scan_tables` 역할에 추가하는 것이 더 나을 수 있습니다.

## F.35.1. 함수 {#PGSTATTUPLE-FUNCS}

`pgstattuple(regclass) returns record`
:   `pgstattuple`은 릴레이션의 물리적 길이, "죽은" 튜플의 비율, 그 밖의 정보를 반환합니다. 이는 vacuum이 필요한지 판단하는 데 도움이 될 수 있습니다. 인수는 대상 릴레이션의 이름(선택적으로 스키마로 한정) 또는 OID입니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM pgstattuple('pg_catalog.pg_proc');
    -[ RECORD 1 ]------+-------
    table_len          | 458752
    tuple_count        | 1470
    tuple_len          | 438896
    tuple_percent      | 95.67
    dead_tuple_count   | 11
    dead_tuple_len     | 3157
    dead_tuple_percent | 0.69
    free_space         | 8932
    free_percent       | 1.95
    ```

    출력 열은 [표 F.25](#PGSTATTUPLE-COLUMNS)에서 설명합니다.

    <a id="PGSTATTUPLE-COLUMNS"></a>**표 F.25. `pgstattuple` 출력 열**

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `table_len` | `bigint` | 바이트 단위의 물리적 릴레이션 길이입니다 |
    | `tuple_count` | `bigint` | 살아 있는 튜플의 수입니다 |
    | `tuple_len` | `bigint` | 바이트 단위의 살아 있는 튜플의 총 길이입니다 |
    | `tuple_percent` | `float8` | 살아 있는 튜플의 비율(%)입니다 |
    | `dead_tuple_count` | `bigint` | 죽은 튜플의 수입니다 |
    | `dead_tuple_len` | `bigint` | 바이트 단위의 죽은 튜플의 총 길이입니다 |
    | `dead_tuple_percent` | `float8` | 죽은 튜플의 비율(%)입니다 |
    | `free_space` | `bigint` | 바이트 단위의 총 여유 공간입니다 |
    | `free_percent` | `float8` | 여유 공간의 비율(%)입니다 |

    !!! note "Note"

        `table_len`은 항상 `tuple_len`, `dead_tuple_len`, `free_space`의 합보다 큽니다. 그 차이는 고정된 페이지 오버헤드, 튜플에 대한 포인터의 페이지별 테이블, 그리고 튜플이 올바르게 정렬되도록 하기 위한 패딩 때문입니다.

    `pgstattuple`은 릴레이션에 대해 읽기 잠금만 획득합니다. 따라서 결과는 순간적인 스냅숏을 반영하지 않으며, 동시 업데이트가 결과에 영향을 줍니다.

    `pgstattuple`은 `HeapTupleSatisfiesDirty`가 false를 반환하면 튜플이 "죽은" 것으로 판단합니다.

`pgstattuple(text) returns record`
:   대상 릴레이션을 TEXT로 지정한다는 점을 제외하면 `pgstattuple(regclass)`와 같습니다. 이 함수는 지금까지 하위 호환성 때문에 유지되고 있으며, 앞으로의 어떤 릴리스에서 사용 중단될 것입니다.

`pgstatindex(regclass) returns record`
:   `pgstatindex`는 B-tree 인덱스에 관한 정보를 보여 주는 레코드를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM pgstatindex('pg_cast_oid_index');
    -[ RECORD 1 ]------+------
    version            | 2
    tree_level         | 0
    index_size         | 16384
    root_block_no      | 1
    internal_pages     | 0
    leaf_pages         | 1
    empty_pages        | 0
    deleted_pages      | 0
    avg_leaf_density   | 54.27
    leaf_fragmentation | 0
    ```

    출력 열은 다음과 같습니다.

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `version` | `integer` | B-tree 버전 번호입니다 |
    | `tree_level` | `integer` | 루트 페이지의 트리 수준입니다 |
    | `index_size` | `bigint` | 바이트 단위의 총 인덱스 크기입니다 |
    | `root_block_no` | `bigint` | 루트 페이지의 위치입니다(없으면 0) |
    | `internal_pages` | `bigint` | "내부"(상위 수준) 페이지의 수입니다 |
    | `leaf_pages` | `bigint` | 리프 페이지의 수입니다 |
    | `empty_pages` | `bigint` | 빈 페이지의 수입니다 |
    | `deleted_pages` | `bigint` | 삭제된 페이지의 수입니다 |
    | `avg_leaf_density` | `float8` | 리프 페이지의 평균 밀도입니다 |
    | `leaf_fragmentation` | `float8` | 리프 페이지 단편화입니다 |

    보고되는 `index_size`에는 인덱스의 메타페이지도 포함되므로, 보통 `internal_pages + leaf_pages + empty_pages + deleted_pages`로 설명되는 것보다 한 페이지 더 많은 크기에 해당합니다. `avg_leaf_density`는 인덱스 크기 가운데 사용자 데이터가 차지하는 비율입니다. 인덱스의 기본 채우기 비율(fillfactor)은 90이므로, 무시할 수 없는 크기로 새로 빌드한 인덱스에서는 약 90이어야 하지만 보통 시간이 지나면서 나빠집니다. `leaf_fragmentation`은 무질서의 정도를 나타냅니다. `leaf_fragmentation`이 높을수록 인덱스 리프 페이지의 물리적 순서가 논리적 순서에서 점점 더 벗어남을 나타냅니다. 인덱스의 큰 부분을 디스크에서 읽는 경우 이는 상당한 영향을 줄 수 있습니다.

    `pgstattuple`과 마찬가지로 결과는 페이지별로 누적되므로, 전체 인덱스의 순간적인 스냅숏을 나타낸다고 기대해서는 안 됩니다.

`pgstatindex(text) returns record`
:   대상 인덱스를 TEXT로 지정한다는 점을 제외하면 `pgstatindex(regclass)`와 같습니다. 이 함수는 지금까지 하위 호환성 때문에 유지되고 있으며, 앞으로의 어떤 릴리스에서 사용 중단될 것입니다.

`pgstatginindex(regclass) returns record`
:   `pgstatginindex`는 GIN 인덱스에 관한 정보를 보여 주는 레코드를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM pgstatginindex('test_gin_index');
    -[ RECORD 1 ]--+--
    version        | 1
    pending_pages  | 0
    pending_tuples | 0
    ```

    출력 열은 다음과 같습니다.

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `version` | `integer` | GIN 버전 번호입니다 |
    | `pending_pages` | `integer` | 대기 목록에 있는 페이지의 수입니다 |
    | `pending_tuples` | `bigint` | 대기 목록에 있는 튜플의 수입니다 |

`pgstathashindex(regclass) returns record`
:   `pgstathashindex`는 HASH 인덱스에 관한 정보를 보여 주는 레코드를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM pgstathashindex('con_hash_index');
    -[ RECORD 1 ]--+-----------------
    version        | 4
    bucket_pages   | 33081
    overflow_pages | 0
    bitmap_pages   | 1
    unused_pages   | 32455
    live_items     | 10204006
    dead_items     | 0
    free_percent   | 61.8005949100872
    ```

    출력 열은 다음과 같습니다.

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `version` | `integer` | HASH 버전 번호입니다 |
    | `bucket_pages` | `bigint` | 버킷 페이지의 수입니다 |
    | `overflow_pages` | `bigint` | 오버플로 페이지의 수입니다 |
    | `bitmap_pages` | `bigint` | 비트맵 페이지의 수입니다 |
    | `unused_pages` | `bigint` | 사용되지 않는 페이지의 수입니다 |
    | `live_items` | `bigint` | 살아 있는 튜플의 수입니다 |
    | `dead_tuples` | `bigint` | 죽은 튜플의 수입니다 |
    | `free_percent` | `float` | 여유 공간의 비율(%)입니다 |

`pg_relpages(regclass) returns bigint`
:   `pg_relpages`는 릴레이션의 페이지 수를 반환합니다.

`pg_relpages(text) returns bigint`
:   대상 릴레이션을 TEXT로 지정한다는 점을 제외하면 `pg_relpages(regclass)`와 같습니다. 이 함수는 지금까지 하위 호환성 때문에 유지되고 있으며, 앞으로의 어떤 릴리스에서 사용 중단될 것입니다.

`pgstattuple_approx(regclass) returns record`
:   `pgstattuple_approx`는 근사 결과를 반환하는, `pgstattuple`의 더 빠른 대안입니다. 인수는 대상 릴레이션의 이름 또는 OID입니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM pgstattuple_approx('pg_catalog.pg_proc'::regclass);
    -[ RECORD 1 ]--------+-------
    table_len            | 573440
    scanned_percent      | 2
    approx_tuple_count   | 2740
    approx_tuple_len     | 561210
    approx_tuple_percent | 97.87
    dead_tuple_count     | 0
    dead_tuple_len       | 0
    dead_tuple_percent   | 0
    approx_free_space    | 11996
    approx_free_percent  | 2.09
    ```

    출력 열은 [표 F.26](#PGSTATAPPROX-COLUMNS)에서 설명합니다.

    `pgstattuple`은 항상 전체 테이블 스캔을 수행하여 살아 있는 튜플과 죽은 튜플의 정확한 수(와 크기)와 여유 공간을 반환하는 반면, `pgstattuple_approx`는 전체 테이블 스캔을 피하려고 하며, 정확한 죽은 튜플 통계와 함께 살아 있는 튜플의 수와 크기 및 여유 공간의 근삿값을 반환합니다.

    이는 가시성 맵에 따라 보이는 튜플만 있는 페이지를 건너뛰는 방식으로 이루어집니다(페이지에 해당하는 VM 비트가 설정되어 있으면 죽은 튜플이 없는 것으로 가정합니다). 그런 페이지에 대해서는 여유 공간 맵에서 여유 공간 값을 얻고, 페이지의 나머지 공간은 살아 있는 튜플이 차지하는 것으로 가정합니다.

    건너뛸 수 없는 페이지의 경우 각 튜플을 스캔하면서 그 존재와 크기를 적절한 카운터에 기록하고 페이지의 여유 공간을 합산합니다. 마지막으로 스캔한 페이지와 튜플의 수를 바탕으로 살아 있는 튜플의 총 수를 추정합니다(VACUUM이 pg_class.reltuples를 추정하는 것과 같은 방식입니다).

    <a id="PGSTATAPPROX-COLUMNS"></a>**표 F.26. `pgstattuple_approx` 출력 열**

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `table_len` | `bigint` | 바이트 단위의 물리적 릴레이션 길이입니다(정확한 값) |
    | `scanned_percent` | `float8` | 스캔한 테이블의 비율(%)입니다 |
    | `approx_tuple_count` | `bigint` | 살아 있는 튜플의 수입니다(추정값) |
    | `approx_tuple_len` | `bigint` | 바이트 단위의 살아 있는 튜플의 총 길이입니다(추정값) |
    | `approx_tuple_percent` | `float8` | 살아 있는 튜플의 비율(%)입니다 |
    | `dead_tuple_count` | `bigint` | 죽은 튜플의 수입니다(정확한 값) |
    | `dead_tuple_len` | `bigint` | 바이트 단위의 죽은 튜플의 총 길이입니다(정확한 값) |
    | `dead_tuple_percent` | `float8` | 죽은 튜플의 비율(%)입니다 |
    | `approx_free_space` | `bigint` | 바이트 단위의 총 여유 공간입니다(추정값) |
    | `approx_free_percent` | `float8` | 여유 공간의 비율(%)입니다 |

    위 출력에서 여유 공간 수치는 `pgstattuple` 출력과 정확히 일치하지 않을 수 있습니다. 여유 공간 맵이 정확한 수치를 제공하기는 하지만 바이트 단위까지 정확하다고 보장되지는 않기 때문입니다.

## F.35.2. 저자 {#PGSTATTUPLE-AUTHORS}

Tatsuo Ishii, Satoshi Nagayasu, Abhijit Menon-Sen
