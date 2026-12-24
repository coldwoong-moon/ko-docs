<!-- 원문: https://www.postgresql.org/docs/19/view-pg-shmem-allocations-numa.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.30. `pg_shmem_allocations_numa` {#VIEW-PG-SHMEM-ALLOCATIONS-NUMA}

`pg_shmem_allocations_numa`는 서버의 주 공유 메모리 세그먼트에 있는 공유 메모리 할당이 NUMA 노드에 어떻게 분산되어 있는지 보여 줍니다. 여기에는 PostgreSQL 자체가 할당한 메모리와 [36.10.11절](xfunc-c.md#XFUNC-SHARED-ADDIN)에서 자세히 설명하는 메커니즘을 사용하여 확장이 할당한 메모리가 모두 포함됩니다. 공유 메모리 세그먼트가 여러 NUMA 노드에 걸쳐 있으면 이 뷰는 각 공유 메모리 세그먼트에 대해 여러 행을 출력합니다. 이 뷰는 매우 느리고, 공유 메모리가 이전에 사용되지 않은 경우 공유 메모리를 할당하게 될 수 있으므로 모니터링 시스템에서 쿼리하면 안 됩니다. 이 뷰의 현재 제한은 익명 공유 메모리 할당을 보여 주지 않는다는 것입니다.

이 뷰에는 동적 공유 메모리 인프라를 사용하여 할당한 메모리가 포함되지 않는다는 점에 유의하세요.

!!! warning "Warning"

    NUMA 노드를 결정할 때 이 뷰는 공유 메모리 세그먼트의 모든 메모리 페이지를 건드립니다. 이는 공유 메모리가 아직 할당되지 않았으면 할당을 강제하며, (시스템 구성에 따라) 메모리가 단일 NUMA 노드에 할당될 수 있습니다.

**표 53.30. `pg_shmem_allocations_numa` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>공유 메모리 할당의 이름입니다. |
| `numa_node int4`<br>NUMA 노드의 ID입니다 |
| `size int8`<br>이 특정 NUMA 메모리 노드에 있는 할당의 바이트 단위 크기입니다 |

기본적으로 `pg_shmem_allocations_numa` 뷰는 슈퍼유저 또는 `pg_read_all_stats` 역할의 권한을 가진 역할만 읽을 수 있습니다.
