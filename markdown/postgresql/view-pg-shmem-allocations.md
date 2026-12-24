<!-- 원문: https://www.postgresql.org/docs/19/view-pg-shmem-allocations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.29. `pg_shmem_allocations` {#VIEW-PG-SHMEM-ALLOCATIONS}

`pg_shmem_allocations` 뷰는 서버의 주 공유 메모리 세그먼트에서 이루어진 할당을 보여 줍니다. 여기에는 PostgreSQL 자체가 할당한 메모리와, [36.10.11절](xfunc-c.md#XFUNC-SHARED-ADDIN)에 자세히 설명된 메커니즘을 사용하여 확장이 할당한 메모리가 모두 포함됩니다.

이 뷰에는 동적 공유 메모리 인프라를 사용하여 할당한 메모리가 포함되지 않는다는 점에 유의하세요.

**표 53.29. `pg_shmem_allocations` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>공유 메모리 할당의 이름입니다. 사용되지 않는 메모리이면 NULL이고, 익명 할당이면 `<anonymous>`입니다. |
| `off int8`<br>할당이 시작되는 오프셋입니다. 익명 할당과 관련된 세부 정보는 알 수 없으므로, 익명 할당이면 NULL입니다. |
| `size int8`<br>바이트 단위의 할당 크기입니다 |
| `allocated_size int8`<br>패딩을 포함한 바이트 단위의 할당 크기입니다. 익명 할당의 경우 패딩에 관한 정보를 사용할 수 없으므로 `size` 열과 `allocated_size` 열이 항상 같습니다. 여유 메모리에서는 패딩이 의미가 없으므로 이 경우에도 두 열이 같습니다. |

익명 할당은 `ShmemRequestStruct()`나 `ShmemRequestHash()`를 통하지 않고 `ShmemAlloc()`으로 직접 이루어진 할당입니다.

기본적으로 `pg_shmem_allocations` 뷰는 슈퍼유저나 `pg_read_all_stats` 역할의 권한이 있는 역할만 읽을 수 있습니다.
