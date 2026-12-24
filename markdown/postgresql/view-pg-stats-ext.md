<!-- 원문: https://www.postgresql.org/docs/19/view-pg-stats-ext.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.32. `pg_stats_ext` {#VIEW-PG-STATS-EXT}

`pg_stats_ext` 뷰는 데이터베이스에 있는 각 확장 통계 객체에 관한 정보에 접근할 수 있게 해 주며, [`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html)과 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html) 카탈로그에 저장된 정보를 결합합니다. 이 뷰는 사용자가 소유한 테이블에 해당하는 [`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html)과 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html) 행에만 접근을 허용하므로, 이 뷰에 대한 공개 읽기 접근을 허용해도 안전합니다.

`pg_stats_ext`는 기반 카탈로그보다 더 읽기 쉬운 형식으로 정보를 제공하도록 설계되기도 했습니다. 그 대가로 [`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html)에 새로운 유형의 확장 통계가 추가될 때마다 스키마를 확장해야 합니다.

**표 53.32. `pg_stats_ext` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>테이블의 이름입니다 |
| `tableid oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>테이블의 OID입니다 |
| `statistics_schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>확장 통계 객체가 들어 있는 스키마의 이름입니다 |
| `statistics_name name` ([`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html).`stxname` 참조)<br>확장 통계 객체의 이름입니다 |
| `statistics_id oid` ([`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html).`oid` 참조)<br>확장 통계 객체의 OID입니다 |
| `statistics_owner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>확장 통계 객체의 소유자입니다 |
| `attnames name[]` ([`pg_attribute`](https://www.postgresql.org/docs/19/catalog-pg-attribute.html).`attname` 참조)<br>확장 통계 객체에 포함된 열의 이름입니다 |
| `exprs text[]`<br>확장 통계 객체에 포함된 표현식입니다 |
| `kinds char[]`<br>이 레코드에 대해 활성화된 확장 통계 객체의 유형입니다 |
| `inherited bool` ([`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html).`stxdinherit` 참조)<br>참이면 통계에 지정된 릴레이션의 값뿐만 아니라 자식 테이블의 값도 포함됩니다 |
| `n_distinct pg_ndistinct`<br>열 값 조합의 N-고유 개수입니다. 0보다 크면 조합에 있는 고유 값의 추정 개수입니다. 0보다 작으면 고유 값의 개수를 행 수로 나눈 값에 음수를 취한 것입니다. (음수 형식은 `ANALYZE`가 테이블이 커짐에 따라 고유 값의 개수가 늘어날 가능성이 높다고 판단할 때 사용하고, 양수 형식은 열이 가질 수 있는 값의 개수가 고정된 것으로 보일 때 사용합니다.) 예를 들어 -1은 고유 조합의 개수가 행 수와 같은 고유한 열 조합을 나타냅니다. |
| `dependencies pg_dependencies`<br>함수적 종속성 통계입니다 |
| `most_common_vals text[]`<br>열에서 가장 흔한 값 조합의 목록입니다. (다른 것보다 더 흔해 보이는 조합이 없으면 null입니다.) |
| `most_common_val_nulls bool[]`<br>가장 흔한 값 조합에 대한 NULL 플래그의 목록입니다. (`most_common_vals`가 null이면 null입니다.) |
| `most_common_freqs float8[]`<br>가장 흔한 조합의 빈도 목록, 즉 각 조합의 출현 횟수를 전체 행 수로 나눈 값입니다. (`most_common_vals`가 null이면 null입니다.) |
| `most_common_base_freqs float8[]`<br>가장 흔한 조합의 기본 빈도 목록, 즉 값별 빈도의 곱입니다. (`most_common_vals`가 null이면 null입니다.) |

배열 필드의 최대 항목 수는 [`ALTER TABLE SET STATISTICS`](sql-altertable.md) 명령을 사용하여 열마다 제어하거나, [default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 런타임 매개변수를 설정하여 전역적으로 제어할 수 있습니다.
