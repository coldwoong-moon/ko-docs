<!-- 원문: https://www.postgresql.org/docs/19/pgbuffercache.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.25. pg_buffercache: PostgreSQL 버퍼 캐시 상태 검사 {#PGBUFFERCACHE}

`pg_buffercache` 모듈은 공유 버퍼 캐시에서 일어나는 일을 실시간으로 검사하는 수단을 제공합니다. 또한 테스트 목적으로 캐시에서 데이터를 축출하는 저수준 방법도 제공합니다.

이 모듈은 `pg_buffercache_pages()` 함수(`pg_buffercache` 뷰로 래핑됨), `pg_buffercache_os_pages()` 함수(`pg_buffercache_os_pages`와 `pg_buffercache_numa` 뷰로 래핑됨), `pg_buffercache_summary()` 함수, `pg_buffercache_usage_counts()` 함수, `pg_buffercache_evict()` 함수, `pg_buffercache_evict_relation()` 함수, `pg_buffercache_evict_all()` 함수, `pg_buffercache_mark_dirty()` 함수, `pg_buffercache_mark_dirty_relation()` 함수, `pg_buffercache_mark_dirty_all()` 함수를 제공합니다.

`pg_buffercache_pages()` 함수는 레코드 집합을 반환하며, 각 행은 공유 버퍼 항목 하나의 상태를 설명합니다. `pg_buffercache` 뷰는 편리하게 사용할 수 있도록 이 함수를 래핑합니다.

`pg_buffercache_os_pages()` 함수는 공유 버퍼 항목에 대한 OS 페이지 매핑을 제공합니다. 인수가 `true`이면 공유 버퍼 항목에 대한 NUMA 노드 매핑도 제공합니다(이 정보는 가져오는 속도가 훨씬 느리므로 `pg_buffercache_pages()` 자체에는 포함되어 있지 않습니다). `pg_buffercache_os_pages`와 `pg_buffercache_numa` 뷰는 편리하게 사용할 수 있도록 인수를 각각 `false`와 `true`로 설정하여 이 함수를 래핑합니다.

`pg_buffercache_summary()` 함수는 공유 버퍼 캐시의 상태를 요약한 단일 행을 반환합니다.

`pg_buffercache_usage_counts()` 함수는 레코드 집합을 반환하며, 각 행은 주어진 사용 횟수를 가진 버퍼의 수를 설명합니다.

기본적으로 위 함수들의 사용은 슈퍼유저와 `pg_monitor` 역할의 권한을 가진 역할로 제한됩니다. `GRANT`를 사용하여 다른 사용자에게 접근을 부여할 수 있습니다.

`pg_buffercache_evict()` 함수는 주어진 버퍼 식별자의 블록을 버퍼 풀에서 축출할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

`pg_buffercache_evict_relation()` 함수는 주어진 릴레이션 식별자의 릴레이션에 있는, 고정(pin)되지 않은 모든 공유 버퍼를 버퍼 풀에서 축출할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

`pg_buffercache_evict_all()` 함수는 버퍼 풀에서 고정되지 않은 모든 공유 버퍼를 축출할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

`pg_buffercache_mark_dirty()` 함수는 버퍼 풀에서 주어진 버퍼 식별자의 블록을 더티로 표시할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

`pg_buffercache_mark_dirty_relation()` 함수는 버퍼 풀에서 주어진 릴레이션 식별자의 릴레이션에 있는, 고정되지 않은 모든 공유 버퍼를 더티로 표시할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

`pg_buffercache_mark_dirty_all()` 함수는 버퍼 풀에서 고정되지 않은 모든 공유 버퍼를 더티로 표시할 수 있게 해 줍니다. 이 함수의 사용은 슈퍼유저로만 제한됩니다.

## F.25.1. `pg_buffercache` 뷰 {#PGBUFFERCACHE-PG-BUFFERCACHE}

이 뷰가 노출하는 열의 정의는 [표 F.14](#PGBUFFERCACHE-COLUMNS)에 나와 있습니다.

<a id="PGBUFFERCACHE-COLUMNS"></a>**표 F.14. `pg_buffercache` 열**

| 열 타입<br>설명 |
| --- |
| `bufferid integer`<br>1..`shared_buffers` 범위의 ID입니다 |
| `relfilenode oid`([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relfilenode`를 참조)<br>릴레이션의 파일노드 번호입니다 |
| `reltablespace oid`([`pg_tablespace`](https://www.postgresql.org/docs/19/catalog-pg-tablespace.html).`oid`를 참조)<br>릴레이션의 테이블스페이스 OID입니다 |
| `reldatabase oid`([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`oid`를 참조)<br>릴레이션의 데이터베이스 OID입니다 |
| `relforknumber smallint`<br>릴레이션 안의 포크 번호입니다. `common/relpath.h`를 참고하세요 |
| `relblocknumber bigint`<br>릴레이션 안의 페이지 번호입니다 |
| `isdirty boolean`<br>페이지가 더티인지 여부입니다 |
| `usagecount smallint`<br>클록 스윕 접근 횟수입니다 |
| `pinning_backends integer`<br>이 버퍼를 고정하고 있는 백엔드의 수입니다 |

공유 캐시의 각 버퍼마다 행이 하나씩 있습니다. 사용되지 않는 버퍼는 `bufferid`를 제외한 모든 필드가 null로 표시됩니다. 공유 시스템 카탈로그는 데이터베이스 0에 속한 것으로 표시됩니다.

캐시는 모든 데이터베이스가 공유하므로, 보통 현재 데이터베이스에 속하지 않는 릴레이션의 페이지가 있습니다. 이는 일부 행에 대해 `pg_class`에 일치하는 조인 행이 없을 수 있으며, 심지어 잘못된 조인이 있을 수도 있다는 의미입니다. `pg_class`와 조인하려는 경우, `reldatabase`가 현재 데이터베이스의 OID이거나 0인 행으로 조인을 제한하는 것이 좋습니다.

뷰가 표시할 버퍼 상태 데이터를 복사할 때 버퍼 관리자 잠금을 획득하지 않으므로, `pg_buffercache` 뷰에 접근하는 것이 정상적인 버퍼 활동에 주는 영향은 적지만, 모든 버퍼에 걸쳐 일관된 결과 집합을 제공하지는 않습니다. 하지만 각 버퍼의 정보가 그 자체로 일관됨은 보장합니다.

## F.25.2. `pg_buffercache_os_pages` 뷰 {#PGBUFFERCACHE-PG-BUFFERCACHE-OS-PAGES}

이 뷰가 노출하는 열의 정의는 [표 F.15](#PGBUFFERCACHE-OS-PAGES-COLUMNS)에 나와 있습니다.

<a id="PGBUFFERCACHE-OS-PAGES-COLUMNS"></a>**표 F.15. `pg_buffercache_os_pages` 열**

| 열 타입<br>설명 |
| --- |
| `bufferid integer`<br>1..`shared_buffers` 범위의 ID입니다 |
| `os_page_num bigint`<br>이 버퍼의 OS 메모리 페이지 번호입니다 |

## F.25.3. `pg_buffercache_numa` 뷰 {#PGBUFFERCACHE-PG-BUFFERCACHE-NUMA}

이 뷰가 노출하는 열의 정의는 [표 F.16](#PGBUFFERCACHE-NUMA-COLUMNS)에 나와 있습니다.

<a id="PGBUFFERCACHE-NUMA-COLUMNS"></a>**표 F.16. `pg_buffercache_numa` 열**

| 열 타입<br>설명 |
| --- |
| `bufferid integer`<br>1..`shared_buffers` 범위의 ID입니다 |
| `os_page_num bigint`<br>이 버퍼의 OS 메모리 페이지 번호입니다 |
| `numa_node int`<br>NUMA 노드의 ID입니다 |

각 페이지의 NUMA 노드 ID를 조회하려면 메모리 페이지가 페이지 인되어야 하므로, 이 함수를 처음 실행할 때는 눈에 띄게 시간이 걸릴 수 있습니다. (첫 실행이든 아니든) 모든 경우에 이 정보를 가져오는 것은 비용이 많이 들며, 높은 빈도로 뷰를 쿼리하는 것은 권장하지 않습니다.

!!! warning "Warning"

    NUMA 노드를 결정할 때 이 뷰는 공유 메모리 세그먼트의 모든 메모리 페이지를 건드립니다. 이는 공유 메모리가 아직 할당되지 않았으면 할당을 강제하며, (시스템 구성에 따라) 메모리가 단일 NUMA 노드에 할당될 수 있습니다.

## F.25.4. `pg_buffercache_summary()` 함수 {#PGBUFFERCACHE-SUMMARY}

이 함수가 노출하는 열의 정의는 [표 F.17](#PGBUFFERCACHE-SUMMARY-COLUMNS)에 나와 있습니다.

<a id="PGBUFFERCACHE-SUMMARY-COLUMNS"></a>**표 F.17. `pg_buffercache_summary()` 출력 열**

| 열 타입<br>설명 |
| --- |
| `buffers_used int4`<br>사용 중인 공유 버퍼의 수입니다 |
| `buffers_unused int4`<br>사용되지 않는 공유 버퍼의 수입니다 |
| `buffers_dirty int4`<br>더티 공유 버퍼의 수입니다 |
| `buffers_pinned int4`<br>고정된 공유 버퍼의 수입니다 |
| `usagecount_avg float8`<br>사용 중인 공유 버퍼의 평균 사용 횟수입니다 |

`pg_buffercache_summary()` 함수는 모든 공유 버퍼의 상태를 요약한 단일 행을 반환합니다. 비슷하고 더 자세한 정보는 `pg_buffercache` 뷰가 제공하지만, `pg_buffercache_summary()`가 비용이 훨씬 적게 듭니다.

`pg_buffercache` 뷰와 마찬가지로 `pg_buffercache_summary()`는 버퍼 관리자 잠금을 획득하지 않습니다. 따라서 동시 활동으로 인해 결과에 사소한 부정확함이 있을 수 있습니다.

## F.25.5. `pg_buffercache_usage_counts()` 함수 {#PGBUFFERCACHE-USAGE-COUNTS}

이 함수가 노출하는 열의 정의는 [표 F.18](#PGBUFFERCACHE_USAGE_COUNTS-COLUMNS)에 나와 있습니다.

<a id="PGBUFFERCACHE_USAGE_COUNTS-COLUMNS"></a>**표 F.18. `pg_buffercache_usage_counts()` 출력 열**

| 열 타입<br>설명 |
| --- |
| `usage_count int4`<br>가능한 버퍼 사용 횟수입니다 |
| `buffers int4`<br>그 사용 횟수를 가진 버퍼의 수입니다 |
| `dirty int4`<br>그 사용 횟수를 가진 더티 버퍼의 수입니다 |
| `pinned int4`<br>그 사용 횟수를 가진 고정된 버퍼의 수입니다 |

`pg_buffercache_usage_counts()` 함수는 가능한 사용 횟수 값별로 집계하여 모든 공유 버퍼의 상태를 요약한 행 집합을 반환합니다. 비슷하고 더 자세한 정보는 `pg_buffercache` 뷰가 제공하지만, `pg_buffercache_usage_counts()`가 비용이 훨씬 적게 듭니다.

`pg_buffercache` 뷰와 마찬가지로 `pg_buffercache_usage_counts()`는 버퍼 관리자 잠금을 획득하지 않습니다. 따라서 동시 활동으로 인해 결과에 사소한 부정확함이 있을 수 있습니다.

## F.25.6. `pg_buffercache_evict()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT}

`pg_buffercache_evict()` 함수는 `pg_buffercache` 뷰의 `bufferid` 열에 표시되는 버퍼 식별자를 받습니다. 버퍼가 축출되고 플러시되었는지에 관한 정보를 반환합니다. `buffer_evicted` 열은 성공하면 true이고, 버퍼가 유효하지 않았거나, 고정되어 있어서 축출할 수 없었거나, 버퍼를 기록하려고 시도한 후에 다시 더티가 되었으면 false입니다. `buffer_flushed` 열은 버퍼가 플러시되었으면 true입니다. 이는 반드시 버퍼를 우리가 플러시했다는 의미는 아니며, 다른 누군가가 플러시했을 수도 있습니다. 동시 활동으로 인해 언제든지 버퍼가 다시 유효해질 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.7. `pg_buffercache_evict_relation()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT-RELATION}

`pg_buffercache_evict_relation()` 함수는 `pg_buffercache_evict()` 함수와 매우 비슷합니다. 차이점은 `pg_buffercache_evict_relation()`은 버퍼 식별자 대신 릴레이션 식별자를 받는다는 것입니다. 그 릴레이션의 모든 포크에 대한 모든 버퍼를 축출하려고 시도합니다. 축출된 버퍼의 수, 플러시된 버퍼의 수, 축출할 수 없었던 버퍼의 수를 반환합니다. 플러시된 버퍼는 반드시 우리가 플러시한 것은 아니며, 다른 누군가가 플러시했을 수도 있습니다. 동시 활동으로 인해 버퍼가 즉시 다시 읽혀 들어올 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.8. `pg_buffercache_evict_all()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-EVICT-ALL}

`pg_buffercache_evict_all()` 함수는 `pg_buffercache_evict()` 함수와 매우 비슷합니다. 차이점은 `pg_buffercache_evict_all()` 함수는 인수를 받지 않고, 대신 버퍼 풀의 모든 버퍼를 축출하려고 시도한다는 것입니다. 축출된 버퍼의 수, 플러시된 버퍼의 수, 축출할 수 없었던 버퍼의 수를 반환합니다. 플러시된 버퍼는 반드시 우리가 플러시한 것은 아니며, 다른 누군가가 플러시했을 수도 있습니다. 동시 활동으로 인해 버퍼가 즉시 다시 읽혀 들어올 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.9. `pg_buffercache_mark_dirty()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY}

`pg_buffercache_mark_dirty()` 함수는 `pg_buffercache` 뷰의 `bufferid` 열에 표시되는 버퍼 식별자를 받습니다. 버퍼가 더티로 표시되었는지에 관한 정보를 반환합니다. `buffer_dirtied` 열은 성공하면 true이고, 버퍼가 이미 더티였거나, 버퍼가 유효하지 않았거나, 고정되어 있어서 더티로 표시할 수 없었으면 false입니다. `buffer_already_dirty` 열은 버퍼가 이미 더티여서 더티로 표시할 수 없었으면 true입니다. 동시 활동으로 인해 언제든지 버퍼가 다시 유효해질 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.10. `pg_buffercache_mark_dirty_relation()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY-RELATION}

`pg_buffercache_mark_dirty_relation()` 함수는 `pg_buffercache_mark_dirty()` 함수와 매우 비슷합니다. 차이점은 `pg_buffercache_mark_dirty_relation()` 함수는 버퍼 식별자 대신 릴레이션 식별자를 받는다는 것입니다. 그 릴레이션의 모든 포크에 대한 모든 버퍼를 더티로 표시하려고 시도합니다. 더티로 표시된 버퍼의 수, 이미 더티였던 버퍼의 수, 이미 고정되었거나 유효하지 않아서 건너뛴 버퍼의 수를 반환합니다. 동시 활동으로 인해 언제든지 버퍼가 다시 유효해질 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.11. `pg_buffercache_mark_dirty_all()` 함수 {#PGBUFFERCACHE-PG-BUFFERCACHE-MARK-DIRTY-ALL}

`pg_buffercache_mark_dirty_all()` 함수는 `pg_buffercache_mark_dirty()` 함수와 매우 비슷합니다. 차이점은 `pg_buffercache_mark_dirty_all()`은 버퍼 풀의 모든 버퍼를 더티로 표시하려고 시도한다는 것입니다. 더티로 표시된 버퍼의 수, 이미 더티였던 버퍼의 수, 이미 고정되었거나 유효하지 않아서 건너뛴 버퍼의 수를 반환합니다. 동시 활동으로 인해 언제든지 버퍼가 다시 유효해질 수 있으므로, 결과는 반환되는 즉시 최신이 아니게 됩니다. 이 함수는 개발자 테스트만을 위한 것입니다.

## F.25.12. 출력 예 {#PGBUFFERCACHE-SAMPLE-OUTPUT}

```text
regression=# SELECT n.nspname, c.relname, count(*) AS buffers
             FROM pg_buffercache b JOIN pg_class c
             ON b.relfilenode = pg_relation_filenode(c.oid) AND
                b.reldatabase IN (0, (SELECT oid FROM pg_database
                                      WHERE datname = current_database()))
             JOIN pg_namespace n ON n.oid = c.relnamespace
             GROUP BY n.nspname, c.relname
             ORDER BY 3 DESC
             LIMIT 10;

  nspname   |        relname         | buffers
------------+------------------------+---------
 public     | delete_test_table      |     593
 public     | delete_test_table_pkey |     494
 pg_catalog | pg_attribute           |     472
 public     | quad_poly_tbl          |     353
 public     | tenk2                  |     349
 public     | tenk1                  |     349
 public     | gin_test_idx           |     306
 pg_catalog | pg_largeobject         |     206
 public     | gin_test_tbl           |     188
 public     | spgist_text_tbl        |     182
(10 rows)

regression=# SELECT pages_per_buffer, COUNT(*) as buffer_count
             FROM (
                   SELECT bufferid, COUNT(*) as pages_per_buffer
                   FROM pg_buffercache_os_pages
                   GROUP BY bufferid
                  )
             GROUP BY pages_per_buffer
             ORDER BY pages_per_buffer;

 pages_per_buffer | buffer_count
------------------+--------------
                1 |       261120
                2 |         1024
(2 rows)

regression=# SELECT n.nspname, c.relname, count(*) AS buffers_on_multiple_pages
             FROM pg_buffercache b JOIN pg_class c
             ON b.relfilenode = pg_relation_filenode(c.oid) AND
                b.reldatabase IN (0, (SELECT oid FROM pg_database
                                      WHERE datname = current_database()))
             JOIN pg_namespace n ON n.oid = c.relnamespace
             JOIN (SELECT bufferid FROM pg_buffercache_os_pages
                   GROUP BY bufferid HAVING count(*) > 1) m on m.bufferid = b.bufferid
             GROUP BY n.nspname, c.relname
             ORDER BY 3 DESC
             LIMIT 10;

  nspname   |           relname            | buffers_on_multiple_pages
------------+------------------------------+---------------------------
 public     | delete_test_table            |                         3
 public     | gin_test_idx                 |                         2
 pg_catalog | pg_depend                    |                         2
 public     | quad_poly_tbl                |                         2
 pg_catalog | pg_depend_reference_index    |                         1
 pg_catalog | pg_index_indexrelid_index    |                         1
 pg_catalog | pg_constraint_contypid_index |                         1
 pg_catalog | pg_statistic                 |                         1
 pg_catalog | pg_depend_depender_index     |                         1
 pg_catalog | pg_operator                  |                         1
(10 rows)

regression=# SELECT * FROM pg_buffercache_summary();
 buffers_used | buffers_unused | buffers_dirty | buffers_pinned | usagecount_avg
--------------+----------------+---------------+----------------+----------------
          248 |        2096904 |            39 |              0 |       3.141129
(1 row)


regression=# SELECT * FROM pg_buffercache_usage_counts();
 usage_count | buffers | dirty | pinned
-------------+---------+-------+--------
           0 |   14650 |     0 |      0
           1 |    1436 |   671 |      0
           2 |     102 |    88 |      0
           3 |      23 |    21 |      0
           4 |       9 |     7 |      0
           5 |     164 |   106 |      0
(6 rows)
```

## F.25.13. 저자 {#PGBUFFERCACHE-AUTHORS}

Mark Kirkwood [markir@paradise.net.nz](mailto:markir@paradise.net.nz)

설계 제안: Neil Conway [neilc@samurai.com](mailto:neilc@samurai.com)

디버깅 조언: Tom Lane [tgl@sss.pgh.pa.us](mailto:tgl@sss.pgh.pa.us)
