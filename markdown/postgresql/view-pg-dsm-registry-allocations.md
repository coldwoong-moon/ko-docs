<!-- 원문: https://www.postgresql.org/docs/19/view-pg-dsm-registry-allocations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.8. `pg_dsm_registry_allocations` {#VIEW-PG-DSM-REGISTRY-ALLOCATIONS}

`pg_dsm_registry_allocations` 뷰는 동적 공유 메모리(DSM) 레지스트리에서 추적하는 공유 메모리 할당을 보여 줍니다. 여기에는 [36.10.11.3절](xfunc-c.md#XFUNC-SHARED-ADDIN-DYNAMIC)에서 자세히 설명하는 메커니즘을 사용하여 확장이 할당한 메모리가 포함됩니다.

**표 53.8. `pg_dsm_registry_allocations` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>DSM 레지스트리에 있는 할당의 이름입니다. |
| `type text`<br>할당의 유형입니다. 가능한 값은 `segment`, `area`, `hash`이며, 각각 동적 공유 메모리 세그먼트, 영역, 해시 테이블에 해당합니다. |
| `size int8`<br>바이트 단위의 할당 크기입니다. 초기화에 실패한 항목은 NULL입니다. |

기본적으로 `pg_dsm_registry_allocations` 뷰는 슈퍼유저 또는 `pg_read_all_stats` 역할의 권한을 가진 역할만 읽을 수 있습니다.
