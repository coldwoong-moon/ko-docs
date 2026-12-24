<!-- 원문: https://www.postgresql.org/docs/19/view-pg-backend-memory-contexts.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.5. `pg_backend_memory_contexts` {#VIEW-PG-BACKEND-MEMORY-CONTEXTS}

`pg_backend_memory_contexts` 뷰는 현재 세션에 연결된 서버 프로세스의 모든 메모리 컨텍스트를 표시합니다.

`pg_backend_memory_contexts`에는 메모리 컨텍스트마다 행이 하나씩 들어 있습니다.

**표 53.5. `pg_backend_memory_contexts` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>메모리 컨텍스트의 이름입니다 |
| `ident text`<br>메모리 컨텍스트의 식별 정보입니다. 이 필드는 1024바이트에서 잘립니다 |
| `type text`<br>메모리 컨텍스트의 유형입니다 |
| `level int4`<br>메모리 컨텍스트 계층 구조에서 컨텍스트의 수준이며, 1부터 시작합니다. 컨텍스트의 수준은 `path` 열에서 그 컨텍스트의 위치도 나타냅니다. |
| `path int4[]`<br>메모리 컨텍스트 계층 구조를 설명하는 일시적인 숫자 식별자의 배열입니다. 첫 번째 요소는 `TopMemoryContext`의 것이고, 이후의 요소에는 중간 부모가 들어 있으며, 마지막 요소에는 현재 컨텍스트의 식별자가 들어 있습니다. |
| `total_bytes int8`<br>이 메모리 컨텍스트에 할당된 총 바이트 수입니다 |
| `total_nblocks int8`<br>이 메모리 컨텍스트에 할당된 총 블록 수입니다 |
| `free_bytes int8`<br>바이트 단위의 여유 공간입니다 |
| `free_chunks int8`<br>여유 청크의 총수입니다 |
| `used_bytes int8`<br>바이트 단위의 사용된 공간입니다 |

기본적으로 `pg_backend_memory_contexts` 뷰는 슈퍼유저나 `pg_read_all_stats` 역할의 권한이 있는 역할만 읽을 수 있습니다.

메모리 컨텍스트는 쿼리를 실행하는 동안 생성되고 소멸되므로, `path` 열에 저장된 식별자는 같은 쿼리 안에서 뷰를 여러 번 호출할 때 안정적이지 않을 수 있습니다. 아래 예제는 이 열을 효과적으로 사용하는 방법을 보여 주며, `CacheMemoryContext`와 그 모든 자식이 사용하는 총 바이트 수를 계산합니다.

```sql
WITH memory_contexts AS (
    SELECT * FROM pg_backend_memory_contexts
)
SELECT sum(c1.total_bytes)
FROM memory_contexts c1, memory_contexts c2
WHERE c2.name = 'CacheMemoryContext'
AND c1.path[c2.level] = c2.path[c2.level];
```

뷰의 두 평가 사이에서 `path` 열의 컨텍스트 ID가 일치하도록 [공통 테이블 표현식](queries-with.md)을 사용합니다.
