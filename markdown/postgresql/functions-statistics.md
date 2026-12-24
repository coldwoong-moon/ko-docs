<!-- 원문: https://www.postgresql.org/docs/19/functions-statistics.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.32. 통계 정보 함수 {#FUNCTIONS-STATISTICS}

PostgreSQL은 `CREATE STATISTICS` 명령으로 정의한 복합 통계를 검사하는 함수를 제공합니다.

## 9.32.1. MCV 목록 검사 {#FUNCTIONS-STATISTICS-MCV}

```text
pg_mcv_list_items ( pg_mcv_list ) → setof record
```

`pg_mcv_list_items`는 다중 열 MCV 목록에 저장된 모든 항목을 설명하는 레코드의 집합을 반환합니다. 다음 열을 반환합니다.

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `index` | `integer` | MCV 목록에서 항목의 인덱스 |
| `values` | `text[]` | MCV 항목에 저장된 값 |
| `nulls` | `boolean[]` | `NULL` 값을 식별하는 플래그 |
| `frequency` | `double precision` | 이 MCV 항목의 빈도 |
| `base_frequency` | `double precision` | 이 MCV 항목의 기본 빈도 |

`pg_mcv_list_items` 함수는 다음과 같이 사용할 수 있습니다.

```sql
SELECT m.* FROM pg_statistic_ext join pg_statistic_ext_data on (oid = stxoid),
                pg_mcv_list_items(stxdmcv) m WHERE stxname = 'stts';
```

`pg_mcv_list` 타입의 값은 `pg_statistic_ext_data.stxdmcv` 열에서만 얻을 수 있습니다.
