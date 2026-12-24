<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-query.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.7. 쿼리 계획 {#RUNTIME-CONFIG-QUERY}

## 19.7.1. 플래너 방법 구성 {#RUNTIME-CONFIG-QUERY-ENABLE}

이 구성 매개변수들은 쿼리 최적화기가 선택하는 쿼리 플랜에 영향을 주는 거친 방법을 제공합니다. 특정 쿼리에 대해 최적화기가 선택한 기본 플랜이 최적이 아니라면, *임시적인* 해결책은 이 구성 매개변수 중 하나를 사용하여 최적화기가 다른 플랜을 선택하도록 강제하는 것입니다. 최적화기가 선택하는 플랜의 품질을 개선하는 더 좋은 방법으로는 플래너 비용 상수 조정([19.7.2절](#RUNTIME-CONFIG-QUERY-CONSTANTS) 참고), [`ANALYZE`](sql-analyze.md) 수동 실행, [default_statistics_target](#GUC-DEFAULT-STATISTICS-TARGET) 구성 매개변수의 값 늘리기, `ALTER TABLE SET STATISTICS`를 사용하여 특정 열에 대해 수집하는 통계의 양 늘리기가 있습니다.

<a id="GUC-ENABLE-ASYNC-APPEND"></a>`enable_async_append` (`boolean`)
:   쿼리 플래너가 비동기 인식 append 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-BITMAPSCAN"></a>`enable_bitmapscan` (`boolean`)
:   쿼리 플래너가 비트맵 스캔 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-DISTINCT-REORDERING"></a>`enable_distinct_reordering` (`boolean`)
:   쿼리 플래너가 입력 경로의 경로 키(pathkey)와 일치하도록 DISTINCT 키의 순서를 바꾸는 기능을 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-EAGER-AGGREGATE"></a>`enable_eager_aggregate` (`boolean`)
:   쿼리 플래너가 집계를 부분적으로 조인 아래로 밀어 넣고 모든 릴레이션이 조인된 후에 마무리하는 기능을 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-GATHERMERGE"></a>`enable_gathermerge` (`boolean`)
:   쿼리 플래너가 gather merge 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-GROUP-BY-REORDERING"></a>`enable_group_by_reordering` (`boolean`)
:   쿼리 플래너가 인덱스 스캔 같은 플랜 자식 노드의 키 순서로 정렬된 `GROUP BY` 키를 제공하는 플랜을 만들지 제어합니다. 비활성화하면 쿼리 플래너는 `ORDER BY` 절이 있는 경우 그 절과 일치하도록만 `GROUP BY` 키가 정렬된 플랜을 만듭니다. 활성화하면 플래너는 더 효율적인 플랜을 만들려고 합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-HASHAGG"></a>`enable_hashagg` (`boolean`)
:   쿼리 플래너가 해시 집계 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-HASHJOIN"></a>`enable_hashjoin` (`boolean`)
:   쿼리 플래너가 해시 조인 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-INCREMENTAL-SORT"></a>`enable_incremental_sort` (`boolean`)
:   쿼리 플래너가 증분 정렬 단계를 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-INDEXSCAN"></a>`enable_indexscan` (`boolean`)
:   쿼리 플래너가 인덱스 스캔과 인덱스 전용 스캔 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다. [enable_indexonlyscan](#GUC-ENABLE-INDEXONLYSCAN)도 참고하세요.

<a id="GUC-ENABLE-INDEXONLYSCAN"></a>`enable_indexonlyscan` (`boolean`)
:   쿼리 플래너가 인덱스 전용 스캔 플랜 타입([11.9절](indexes-index-only-scans.md) 참고)을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다. 쿼리 플래너가 인덱스 전용 스캔을 고려하게 하려면 [enable_indexscan](#GUC-ENABLE-INDEXSCAN) 설정도 활성화되어 있어야 합니다.

<a id="GUC-ENABLE-MATERIAL"></a>`enable_material` (`boolean`)
:   쿼리 플래너가 구체화를 사용할지 활성화하거나 비활성화합니다. 구체화를 완전히 억제하는 것은 불가능하지만, 이 변수를 끄면 정확성을 위해 필요한 경우를 제외하고 플래너가 구체화 노드를 삽입하지 않습니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-MEMOIZE"></a>`enable_memoize` (`boolean`)
:   쿼리 플래너가 중첩 루프 조인 안의 매개변수화된 스캔 결과를 캐시하기 위해 memoize 플랜을 사용할지 활성화하거나 비활성화합니다. 이 플랜 타입을 사용하면 현재 매개변수에 대한 결과가 이미 캐시에 있을 때 기반 플랜의 스캔을 건너뛸 수 있습니다. 새 항목을 위한 공간이 더 필요하면 덜 자주 조회되는 결과가 캐시에서 제거될 수 있습니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-MERGEJOIN"></a>`enable_mergejoin` (`boolean`)
:   쿼리 플래너가 병합 조인 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-NESTLOOP"></a>`enable_nestloop` (`boolean`)
:   쿼리 플래너가 중첩 루프 조인 플랜을 사용할지 활성화하거나 비활성화합니다. 중첩 루프 조인을 완전히 억제하는 것은 불가능하지만, 이 변수를 끄면 사용할 수 있는 다른 방법이 있을 때 플래너가 이를 사용하지 않는 쪽으로 기울게 됩니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-PARALLEL-APPEND"></a>`enable_parallel_append` (`boolean`)
:   쿼리 플래너가 병렬 인식 append 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-PARALLEL-HASH"></a>`enable_parallel_hash` (`boolean`)
:   쿼리 플래너가 병렬 해시를 사용하는 해시 조인 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 해시 조인 플랜도 활성화되어 있지 않으면 효과가 없습니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-PARTITION-PRUNING"></a>`enable_partition_pruning` (`boolean`)
:   쿼리 플래너가 쿼리 플랜에서 파티션된 테이블의 파티션을 제거하는 기능을 활성화하거나 비활성화합니다. 이는 쿼리 실행기가 쿼리를 실행하는 동안 파티션을 제거(무시)할 수 있는 쿼리 플랜을 플래너가 생성하는 기능도 제어합니다. 기본값은 `on`입니다. 자세한 내용은 [5.13.4절](ddl-partitioning.md#DDL-PARTITION-PRUNING)을 참고하세요.

<a id="GUC-ENABLE-PARTITIONWISE-JOIN"></a>`enable_partitionwise_join` (`boolean`)
:   쿼리 플래너가 파티션 단위 조인을 사용할지 활성화하거나 비활성화합니다. 파티션 단위 조인을 사용하면 파티션된 테이블 간의 조인을 서로 일치하는 파티션을 조인하여 수행할 수 있습니다. 현재 파티션 단위 조인은 조인 조건에 모든 파티션 키가 포함되고, 파티션 키의 데이터 타입이 같으며, 자식 파티션 집합이 일대일로 일치하는 경우에만 적용됩니다. 이 설정을 활성화하면 최종 플랜에 나타나는, `work_mem`으로 메모리 사용이 제한되는 노드의 수가 스캔하는 파티션 수에 비례하여 늘어날 수 있습니다. 그 결과 쿼리를 실행하는 동안 전체 메모리 소비가 크게 늘어날 수 있습니다. 쿼리 계획도 메모리와 CPU 측면에서 비용이 상당히 커집니다. 기본값은 `off`입니다.

<a id="GUC-ENABLE-PARTITIONWISE-AGGREGATE"></a>`enable_partitionwise_aggregate` (`boolean`)
:   쿼리 플래너가 파티션 단위 그룹화나 집계를 사용할지 활성화하거나 비활성화합니다. 이를 사용하면 파티션된 테이블에 대한 그룹화나 집계를 각 파티션에서 별도로 수행할 수 있습니다. `GROUP BY` 절에 파티션 키가 포함되지 않으면 파티션별로는 부분 집계만 수행할 수 있으며, 마무리는 나중에 해야 합니다. 이 설정을 활성화하면 최종 플랜에 나타나는, `work_mem`으로 메모리 사용이 제한되는 노드의 수가 스캔하는 파티션 수에 비례하여 늘어날 수 있습니다. 그 결과 쿼리를 실행하는 동안 전체 메모리 소비가 크게 늘어날 수 있습니다. 쿼리 계획도 메모리와 CPU 측면에서 비용이 상당히 커집니다. 기본값은 `off`입니다.

<a id="GUC-ENABLE-PRESORTED-AGGREGATE"></a>`enable_presorted_aggregate` (`boolean`)
:   쿼리 플래너가 쿼리의 `ORDER BY` / `DISTINCT` 집계 함수에 필요한 순서로 미리 정렬된 행을 제공하는 플랜을 만들지 제어합니다. 비활성화하면 쿼리 플래너는 `ORDER BY`나 `DISTINCT` 절이 있는 각 집계 함수의 집계를 수행하기 전에 실행기가 항상 정렬을 수행해야 하는 플랜을 만듭니다. 활성화하면 플래너는 집계 함수에 필요한 순서로 미리 정렬된 입력을 제공하는 더 효율적인 플랜을 만들려고 합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-SELF-JOIN-ELIMINATION"></a>`enable_self_join_elimination` (`boolean`)
:   쿼리 트리를 분석하여 자체 조인을 의미가 같은 단일 스캔으로 바꾸는 쿼리 플래너의 최적화를 활성화하거나 비활성화합니다. 일반 테이블만 고려합니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-SEQSCAN"></a>`enable_seqscan` (`boolean`)
:   쿼리 플래너가 순차 스캔 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 순차 스캔을 완전히 억제하는 것은 불가능하지만, 이 변수를 끄면 사용할 수 있는 다른 방법이 있을 때 플래너가 이를 사용하지 않는 쪽으로 기울게 됩니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-SORT"></a>`enable_sort` (`boolean`)
:   쿼리 플래너가 명시적인 정렬 단계를 사용할지 활성화하거나 비활성화합니다. 명시적인 정렬을 완전히 억제하는 것은 불가능하지만, 이 변수를 끄면 사용할 수 있는 다른 방법이 있을 때 플래너가 이를 사용하지 않는 쪽으로 기울게 됩니다. 기본값은 `on`입니다.

<a id="GUC-ENABLE-TIDSCAN"></a>`enable_tidscan` (`boolean`)
:   쿼리 플래너가 TID 스캔 플랜 타입을 사용할지 활성화하거나 비활성화합니다. 기본값은 `on`입니다.

## 19.7.2. 플래너 비용 상수 {#RUNTIME-CONFIG-QUERY-CONSTANTS}

이 절에서 설명하는 *비용* 변수는 임의의 척도로 측정됩니다. 상대적인 값만 중요하므로, 모두 같은 비율로 늘리거나 줄여도 플래너의 선택은 바뀌지 않습니다. 기본적으로 이 비용 변수들은 순차 페이지 가져오기의 비용을 기준으로 합니다. 즉 관례상 `seq_page_cost`를 `1.0`으로 설정하고 다른 비용 변수를 이를 기준으로 설정합니다. 하지만 원한다면 특정 머신에서의 실제 실행 시간(밀리초) 같은 다른 척도를 사용할 수 있습니다.

!!! note "Note"

    안타깝게도 비용 변수의 이상적인 값을 결정하는 명확한 방법은 없습니다. 특정 설치가 받을 모든 쿼리에 대한 평균으로 취급하는 것이 가장 좋습니다. 따라서 몇 번의 실험만을 근거로 이 값을 변경하는 것은 매우 위험합니다.

<a id="GUC-SEQ-PAGE-COST"></a>`seq_page_cost` (`floating point`)
:   일련의 순차 가져오기에 속하는 디스크 페이지 가져오기의 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 1.0입니다. 같은 이름의 테이블스페이스 매개변수를 설정하여 특정 테이블스페이스의 테이블과 인덱스에 대해 이 값을 재정의할 수 있습니다([ALTER TABLESPACE](sql-altertablespace.md) 참고).

<a id="GUC-RANDOM-PAGE-COST"></a>`random_page_cost` (`floating point`)
:   순차적으로 가져오지 않는 디스크 페이지의 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 4.0입니다. 같은 이름의 테이블스페이스 매개변수를 설정하여 특정 테이블스페이스의 테이블과 인덱스에 대해 이 값을 재정의할 수 있습니다([ALTER TABLESPACE](sql-altertablespace.md) 참고).

    `seq_page_cost`에 비해 이 값을 줄이면 시스템이 인덱스 스캔을 선호하게 되고, 높이면 인덱스 스캔이 상대적으로 더 비싸 보이게 됩니다. 두 값을 함께 높이거나 낮추어, 이어지는 매개변수가 나타내는 CPU 비용에 대한 디스크 I/O 비용의 상대적 중요도를 변경할 수 있습니다.

    영구 저장소에 대한 무작위 접근은 일반적으로 순차 접근의 네 배보다 훨씬 비쌉니다. 하지만 인덱스를 통한 읽기 같은 저장소에 대한 무작위 접근은 대부분 캐시에 있다고 가정하므로 더 낮은 기본값(4.0)을 사용합니다. 또한 네트워크 연결 저장소의 지연 시간은 무작위 접근의 상대적 오버헤드를 줄이는 경향이 있습니다.

    캐시되는 빈도가 기본값이 반영하는 것보다 낮고 네트워크 지연 시간이 매우 짧다고 생각한다면, random_page_cost를 늘려 무작위 저장소 읽기의 실제 비용을 더 잘 반영할 수 있습니다. 자기 디스크처럼 순차 읽기에 비해 무작위 읽기 비용이 높은 저장소도 random_page_cost 값을 높이면 더 잘 모델링할 수 있습니다. 반대로 데이터베이스가 전체 서버 메모리보다 작은 경우처럼 데이터가 완전히 캐시에 있을 가능성이 크거나 네트워크 지연 시간이 길다면, random_page_cost를 줄이는 것이 적절할 수 있습니다.

    !!! tip "Tip"

        시스템에서 `random_page_cost`를 `seq_page_cost`보다 작게 설정할 수는 있지만, 물리적으로 합리적이지 않습니다. 하지만 데이터베이스가 전부 RAM에 캐시되어 있다면 페이지에 순서 없이 접근해도 불이익이 없으므로 둘을 같게 설정하는 것이 합리적입니다. 또한 캐시 비율이 높은 데이터베이스에서는 이미 RAM에 있는 페이지를 가져오는 비용이 일반적인 경우보다 훨씬 작으므로, CPU 매개변수에 비해 두 값을 모두 낮추어야 합니다.

<a id="GUC-CPU-TUPLE-COST"></a>`cpu_tuple_cost` (`floating point`)
:   쿼리 중에 각 행을 처리하는 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 0.01입니다.

<a id="GUC-CPU-INDEX-TUPLE-COST"></a>`cpu_index_tuple_cost` (`floating point`)
:   인덱스 스캔 중에 각 인덱스 항목을 처리하는 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 0.005입니다.

<a id="GUC-CPU-OPERATOR-COST"></a>`cpu_operator_cost` (`floating point`)
:   쿼리 중에 실행되는 각 연산자나 함수를 처리하는 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 0.0025입니다.

<a id="GUC-PARALLEL-SETUP-COST"></a>`parallel_setup_cost` (`floating point`)
:   병렬 워커 프로세스를 시작하는 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 1000입니다.

<a id="GUC-PARALLEL-TUPLE-COST"></a>`parallel_tuple_cost` (`floating point`)
:   병렬 워커 프로세스에서 다른 프로세스로 튜플 하나를 전송하는 비용에 대한 플래너의 추정치를 설정합니다. 기본값은 0.1입니다.

<a id="GUC-MIN-PARALLEL-TABLE-SCAN-SIZE"></a>`min_parallel_table_scan_size` (`integer`)
:   병렬 스캔을 고려하기 위해 스캔해야 하는 테이블 데이터의 최소량을 설정합니다. 병렬 순차 스캔에서는 스캔하는 테이블 데이터의 양이 항상 테이블 크기와 같지만, 인덱스를 사용하면 일반적으로 스캔하는 테이블 데이터의 양이 더 적습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 8메가바이트(`8MB`)입니다.

<a id="GUC-MIN-PARALLEL-INDEX-SCAN-SIZE"></a>`min_parallel_index_scan_size` (`integer`)
:   병렬 스캔을 고려하기 위해 스캔해야 하는 인덱스 데이터의 최소량을 설정합니다. 병렬 인덱스 스캔은 일반적으로 전체 인덱스에 접근하지 않으며, 중요한 것은 스캔이 실제로 접근할 것으로 플래너가 예상하는 페이지 수라는 점에 유의하세요. 이 매개변수는 특정 인덱스가 병렬 vacuum에 참여할 수 있는지 결정하는 데에도 사용됩니다. [VACUUM](sql-vacuum.md)을 참고하세요. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 512킬로바이트(`512kB`)입니다.

<a id="GUC-EFFECTIVE-CACHE-SIZE"></a>`effective_cache_size` (`integer`)
:   단일 쿼리가 사용할 수 있는 디스크 캐시의 유효 크기에 대한 플래너의 가정을 설정합니다. 이는 인덱스를 사용하는 비용의 추정에 반영되며, 값이 높을수록 인덱스 스캔을 사용할 가능성이 커지고 낮을수록 순차 스캔을 사용할 가능성이 커집니다. 이 매개변수를 설정할 때는 PostgreSQL의 공유 버퍼와 커널 디스크 캐시 중 PostgreSQL 데이터 파일에 사용될 부분을 모두 고려해야 합니다. 다만 일부 데이터는 양쪽에 모두 있을 수 있습니다. 또한 서로 다른 테이블에 대한 동시 쿼리는 사용 가능한 공간을 나누어 써야 하므로 예상되는 동시 쿼리 수도 고려하세요. 이 매개변수는 PostgreSQL이 할당하는 공유 메모리의 크기에 영향을 주지 않고 커널 디스크 캐시를 예약하지도 않으며, 추정 목적으로만 사용됩니다. 또한 시스템은 쿼리 사이에 데이터가 디스크 캐시에 남아 있다고 가정하지 않습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 4기가바이트(`4GB`)입니다. (`BLCKSZ`가 8kB가 아니면 기본값은 그에 비례하여 조정됩니다.)

<a id="GUC-MIN-EAGER-AGG-GROUP-SIZE"></a>`min_eager_agg_group_size` (`floating point`)
:   조기 집계(eager aggregation) 적용을 고려하기 위해 필요한 최소 평균 그룹 크기를 설정합니다. 조기 집계가 행 수를 크게 줄이지 못할 때 그 오버헤드를 피하는 데 도움이 됩니다. 기본값은 `8`입니다.

<a id="GUC-JIT-ABOVE-COST"></a>`jit_above_cost` (`floating point`)
:   JIT 컴파일이 활성화되어 있을 때([30장](jit.md) 참고), 이 값을 넘으면 JIT 컴파일이 작동하는 쿼리 비용을 설정합니다. JIT를 수행하면 계획 시간이 들지만 쿼리 실행이 빨라질 수 있습니다. `-1`로 설정하면 JIT 컴파일이 비활성화됩니다. 기본값은 `100000`입니다.

<a id="GUC-JIT-INLINE-ABOVE-COST"></a>`jit_inline_above_cost` (`floating point`)
:   이 값을 넘으면 JIT 컴파일이 함수와 연산자를 인라인하려고 시도하는 쿼리 비용을 설정합니다. 인라인하면 계획 시간이 늘어나지만 실행 속도가 향상될 수 있습니다. 이 값을 `jit_above_cost`보다 작게 설정하는 것은 의미가 없습니다. `-1`로 설정하면 인라인이 비활성화됩니다. 기본값은 `500000`입니다.

<a id="GUC-JIT-OPTIMIZE-ABOVE-COST"></a>`jit_optimize_above_cost` (`floating point`)
:   이 값을 넘으면 JIT 컴파일이 비용이 큰 최적화를 적용하는 쿼리 비용을 설정합니다. 이런 최적화는 계획 시간을 늘리지만 실행 속도를 향상시킬 수 있습니다. 이 값을 `jit_above_cost`보다 작게 설정하는 것은 의미가 없으며, `jit_inline_above_cost`보다 크게 설정해도 도움이 될 가능성은 낮습니다. `-1`로 설정하면 비용이 큰 최적화가 비활성화됩니다. 기본값은 `500000`입니다.

## 19.7.3. 유전 알고리즘 쿼리 최적화기 {#RUNTIME-CONFIG-QUERY-GEQO}

유전적 쿼리 최적화기(GEQO)는 휴리스틱 탐색을 사용하여 쿼리를 계획하는 알고리즘입니다. 복잡한 쿼리(많은 릴레이션을 조인하는 쿼리)의 계획 시간을 줄여 주지만, 때때로 일반적인 완전 탐색 알고리즘이 찾는 것보다 못한 플랜을 만듭니다. 자세한 내용은 [61장](https://www.postgresql.org/docs/19/geqo.html)을 참고하세요.

<a id="GUC-GEQO"></a>`geqo` (`boolean`)
:   유전적 쿼리 최적화를 활성화하거나 비활성화합니다. 기본적으로 켜져 있습니다. 운영 환경에서는 보통 끄지 않는 것이 가장 좋으며, `geqo_threshold` 변수로 GEQO를 더 세밀하게 제어할 수 있습니다.

<a id="GUC-GEQO-THRESHOLD"></a>`geqo_threshold` (`integer`)
:   관련된 `FROM` 항목이 최소 이 수만큼인 쿼리를 계획할 때 유전적 쿼리 최적화를 사용합니다. (`FULL OUTER JOIN` 구문은 `FROM` 항목 하나로만 센다는 점에 유의하세요.) 기본값은 12입니다. 더 단순한 쿼리에는 보통 일반적인 완전 탐색 플래너를 사용하는 것이 가장 좋지만, 테이블이 많은 쿼리에서는 완전 탐색에 너무 오래 걸리며 흔히 최적이 아닌 플랜을 실행하는 불이익보다 더 오래 걸립니다. 따라서 쿼리 크기에 대한 임계값은 GEQO 사용을 관리하는 편리한 방법입니다.

<a id="GUC-GEQO-EFFORT"></a>`geqo_effort` (`integer`)
:   GEQO에서 계획 시간과 쿼리 플랜 품질 사이의 절충을 제어합니다. 이 변수는 1부터 10까지 범위의 정수여야 합니다. 기본값은 5입니다. 값이 클수록 쿼리 계획에 걸리는 시간이 늘어나지만, 효율적인 쿼리 플랜이 선택될 가능성도 커집니다.

    `geqo_effort`는 실제로 직접 하는 일이 없습니다. GEQO의 동작에 영향을 주는 다른 변수(아래에서 설명)의 기본값을 계산하는 데에만 사용됩니다. 원한다면 다른 매개변수를 직접 설정할 수 있습니다.

<a id="GUC-GEQO-POOL-SIZE"></a>`geqo_pool_size` (`integer`)
:   GEQO가 사용하는 풀 크기, 즉 유전적 개체군의 개체 수를 제어합니다. 최소 2여야 하며, 유용한 값은 일반적으로 100부터 1000까지입니다. 0(기본 설정)으로 설정하면 `geqo_effort`와 쿼리의 테이블 수를 바탕으로 적절한 값을 선택합니다.

<a id="GUC-GEQO-GENERATIONS"></a>`geqo_generations` (`integer`)
:   GEQO가 사용하는 세대 수, 즉 알고리즘의 반복 횟수를 제어합니다. 최소 1이어야 하며, 유용한 값은 풀 크기와 같은 범위입니다. 0(기본 설정)으로 설정하면 `geqo_pool_size`를 바탕으로 적절한 값을 선택합니다.

<a id="GUC-GEQO-SELECTION-BIAS"></a>`geqo_selection_bias` (`floating point`)
:   GEQO가 사용하는 선택 편향을 제어합니다. 선택 편향은 개체군 내의 선택 압력입니다. 값은 1.50부터 2.00까지이며, 후자가 기본값입니다.

<a id="GUC-GEQO-SEED"></a>`geqo_seed` (`floating point`)
:   GEQO가 조인 순서 탐색 공간에서 무작위 경로를 선택하는 데 사용하는 난수 생성기의 초깃값을 제어합니다. 값의 범위는 0(기본값)부터 1까지입니다. 값을 바꾸면 탐색하는 조인 경로의 집합이 바뀌며, 그 결과 찾아낸 최선의 경로가 더 좋아질 수도 나빠질 수도 있습니다.

## 19.7.4. 기타 플래너 옵션 {#RUNTIME-CONFIG-QUERY-OTHER}

<a id="GUC-DEFAULT-STATISTICS-TARGET"></a>`default_statistics_target` (`integer`)
:   `ALTER TABLE SET STATISTICS`로 열별 대상을 설정하지 않은 테이블 열의 기본 통계 대상을 설정합니다. 값이 클수록 `ANALYZE`를 수행하는 데 필요한 시간이 늘어나지만, 플래너 추정의 품질이 향상될 수 있습니다. 기본값은 100입니다. PostgreSQL 쿼리 플래너가 통계를 사용하는 방법에 대한 자세한 내용은 [14.2절](planner-stats.md)을 참고하세요.

<a id="GUC-CONSTRAINT-EXCLUSION"></a>`constraint_exclusion` (`enum`)
:   쿼리 플래너가 쿼리를 최적화하기 위해 테이블 제약 조건을 사용하는 방식을 제어합니다. `constraint_exclusion`에 허용되는 값은 `on`(모든 테이블의 제약 조건 검사), `off`(제약 조건을 검사하지 않음), `partition`(상속 자식 테이블과 `UNION ALL` 서브쿼리에 대해서만 제약 조건 검사)입니다. 기본 설정은 `partition`입니다. 전통적인 상속 트리와 함께 성능을 향상시키는 데 자주 사용됩니다.

    이 매개변수가 특정 테이블에 대해 허용하면, 플래너는 쿼리 조건을 테이블의 `CHECK` 제약 조건과 비교하고, 조건이 제약 조건과 모순되는 테이블의 스캔을 생략합니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE TABLE parent(key integer, ...);
    CREATE TABLE child1000(CHECK (key BETWEEN 1000 AND 1999)) INHERITS(parent);
    CREATE TABLE child2000(CHECK (key BETWEEN 2000 AND 2999)) INHERITS(parent);
    ...
    SELECT * FROM parent WHERE key = 2400;
    ```

    제약 조건 배제가 활성화되어 있으면 이 `SELECT`는 `child1000`을 전혀 스캔하지 않으므로 성능이 향상됩니다.

    현재 제약 조건 배제는 상속 트리로 테이블 파티셔닝을 구현하는 데 자주 사용되는 경우에만 기본적으로 활성화됩니다. 모든 테이블에 대해 켜면 단순한 쿼리에서 꽤 눈에 띄는 추가 계획 오버헤드가 발생하며, 대부분 단순한 쿼리에는 이점이 없습니다. 전통적인 상속을 사용하여 파티션한 테이블이 없다면 완전히 끄는 편이 나을 수 있습니다. (파티션된 테이블에 대한 동등한 기능은 별도의 매개변수 [enable_partition_pruning](#GUC-ENABLE-PARTITION-PRUNING)으로 제어한다는 점에 유의하세요.)

    제약 조건 배제를 사용하여 파티셔닝을 구현하는 방법에 대한 자세한 내용은 [5.13.5절](ddl-partitioning.md#DDL-PARTITIONING-CONSTRAINT-EXCLUSION)을 참고하세요.

<a id="GUC-CURSOR-TUPLE-FRACTION"></a>`cursor_tuple_fraction` (`floating point`)
:   커서의 행 중 가져올 비율에 대한 플래너의 추정치를 설정합니다. 기본값은 0.1입니다. 이 설정의 값이 작으면 플래너가 커서에 "빠른 시작" 플랜을 사용하는 쪽으로 기울며, 이 플랜은 처음 몇 행을 빨리 가져오지만 모든 행을 가져오는 데에는 오래 걸릴 수 있습니다. 값이 클수록 전체 추정 시간에 더 비중을 둡니다. 최대 설정인 1.0에서는 커서가 일반 쿼리와 똑같이 계획되어, 첫 행이 얼마나 빨리 전달되는지가 아니라 전체 추정 시간만 고려합니다.

<a id="GUC-FROM-COLLAPSE-LIMIT"></a>`from_collapse_limit` (`integer`)
:   결과 `FROM` 목록의 항목 수가 이 값 이하이면 플래너는 하위 쿼리를 상위 쿼리에 병합합니다. 값이 작을수록 계획 시간이 줄지만 더 못한 쿼리 플랜이 나올 수 있습니다. 기본값은 8입니다. 자세한 내용은 [14.3절](explicit-joins.md)을 참고하세요.

    이 값을 [geqo_threshold](#GUC-GEQO-THRESHOLD) 이상으로 설정하면 GEQO 플래너를 사용하게 되어 최적이 아닌 플랜이 나올 수 있습니다. [19.7.3절](#RUNTIME-CONFIG-QUERY-GEQO)을 참고하세요.

<a id="GUC-JIT"></a>`jit` (`boolean`)
:   사용할 수 있는 경우 PostgreSQL이 JIT 컴파일을 사용할지 결정합니다([30장](jit.md) 참고). 기본값은 `off`입니다.

<a id="GUC-JOIN-COLLAPSE-LIMIT"></a>`join_collapse_limit` (`integer`)
:   결과 목록의 항목 수가 이 값 이하이면 플래너는 명시적인 `JOIN` 구문(`FULL JOIN` 제외)을 `FROM` 항목의 목록으로 다시 씁니다. 값이 작을수록 계획 시간이 줄지만 더 못한 쿼리 플랜이 나올 수 있습니다.

    기본적으로 이 변수는 `from_collapse_limit`과 같게 설정되며, 대부분의 용도에 적합합니다. 1로 설정하면 명시적인 `JOIN`의 순서를 바꾸지 않습니다. 따라서 쿼리에 지정한 명시적인 조인 순서가 릴레이션이 조인되는 실제 순서가 됩니다. 쿼리 플래너가 항상 최적의 조인 순서를 선택하는 것은 아니므로, 고급 사용자는 이 변수를 일시적으로 1로 설정하고 원하는 조인 순서를 명시적으로 지정할 수 있습니다. 자세한 내용은 [14.3절](explicit-joins.md)을 참고하세요.

    이 값을 [geqo_threshold](#GUC-GEQO-THRESHOLD) 이상으로 설정하면 GEQO 플래너를 사용하게 되어 최적이 아닌 플랜이 나올 수 있습니다. [19.7.3절](#RUNTIME-CONFIG-QUERY-GEQO)을 참고하세요.

<a id="GUC-PLAN-CACHE-MODE"></a>`plan_cache_mode` (`enum`)
:   준비된 문(명시적으로 준비했거나, 예를 들어 PL/pgSQL이 암시적으로 생성한 것)은 사용자 정의 플랜이나 일반 플랜을 사용하여 실행할 수 있습니다. 사용자 정의 플랜은 실행할 때마다 특정 매개변수 값 집합을 사용하여 새로 만들며, 일반 플랜은 매개변수 값에 의존하지 않고 여러 실행에서 재사용할 수 있습니다. 따라서 일반 플랜을 사용하면 계획 시간이 절약되지만, 이상적인 플랜이 매개변수 값에 크게 의존한다면 일반 플랜은 비효율적일 수 있습니다. 이 옵션 중에서의 선택은 일반적으로 자동으로 이루어지지만 `plan_cache_mode`로 재정의할 수 있습니다. 허용되는 값은 `auto`(기본값), `force_custom_plan`, `force_generic_plan`입니다. 이 설정은 캐시된 플랜을 준비할 때가 아니라 실행할 때 고려됩니다. 자세한 내용은 [PREPARE](sql-prepare.md)를 참고하세요.

<a id="GUC-RECURSIVE-WORKTABLE-FACTOR"></a>`recursive_worktable_factor` (`floating point`)
:   [재귀 쿼리](queries-with.md#QUERIES-WITH-RECURSIVE)의 작업 테이블 평균 크기에 대한 플래너의 추정치를, 쿼리의 초기 비재귀 항의 추정 크기에 대한 배수로 설정합니다. 이는 플래너가 작업 테이블을 쿼리의 다른 테이블과 조인하는 가장 적절한 방법을 선택하는 데 도움이 됩니다. 기본값은 `10.0`입니다. 예를 들어 최단 경로 쿼리처럼 한 단계에서 다음 단계로의 "팬아웃"이 낮은 재귀에서는 `1.0` 같은 더 작은 값이 도움이 될 수 있습니다. 그래프 분석 쿼리는 기본값보다 큰 값에서 이점을 얻을 수 있습니다.
