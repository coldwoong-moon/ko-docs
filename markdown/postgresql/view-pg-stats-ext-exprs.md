<!-- 원문: https://www.postgresql.org/docs/19/view-pg-stats-ext-exprs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.33. `pg_stats_ext_exprs` {#VIEW-PG-STATS-EXT-EXPRS}

`pg_stats_ext_exprs` 뷰는 확장 통계 객체에 포함된 모든 표현식에 관한 정보에 접근할 수 있게 해 주며, [`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html)과 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html) 카탈로그에 저장된 정보를 결합합니다. 이 뷰는 사용자가 소유한 테이블에 해당하는 [`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html)과 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html) 행에만 접근을 허용하므로, 이 뷰에 대한 공개 읽기 접근을 허용해도 안전합니다.

`pg_stats_ext_exprs`는 기반 카탈로그보다 더 읽기 쉬운 형식으로 정보를 제공하도록 설계되기도 했습니다. 그 대가로 `pg_statistic_ext`의 통계 구조가 바뀔 때마다 스키마를 확장해야 합니다.

**표 53.33. `pg_stats_ext_exprs` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>통계 객체가 정의된 테이블의 이름입니다 |
| `tableid oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>통계 객체가 정의된 테이블의 OID입니다 |
| `statistics_schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>확장 통계 객체가 들어 있는 스키마의 이름입니다 |
| `statistics_name name` ([`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html).`stxname` 참조)<br>확장 통계 객체의 이름입니다 |
| `statistics_id oid` ([`pg_statistic_ext`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html).`oid` 참조)<br>확장 통계 객체의 OID입니다 |
| `statistics_owner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>확장 통계 객체의 소유자입니다 |
| `expr text`<br>확장 통계 객체에 포함된 표현식입니다 |
| `inherited bool` ([`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html).`stxdinherit` 참조)<br>참이면 통계에 지정된 릴레이션의 값뿐만 아니라 자식 테이블의 값도 포함됩니다 |
| `null_frac float4`<br>표현식 항목 중 null인 것의 비율입니다 |
| `avg_width int4`<br>표현식 항목의 바이트 단위 평균 너비입니다 |
| `n_distinct float4`<br>0보다 크면 표현식에 있는 고유 값의 추정 개수입니다. 0보다 작으면 고유 값의 개수를 행 수로 나눈 값에 음수를 취한 것입니다. (음수 형식은 `ANALYZE`가 테이블이 커짐에 따라 고유 값의 개수가 늘어날 가능성이 높다고 판단할 때 사용하고, 양수 형식은 표현식이 가질 수 있는 값의 개수가 고정된 것으로 보일 때 사용합니다.) 예를 들어 -1은 고유 값의 개수가 행 수와 같은 고유한 표현식을 나타냅니다. |
| `most_common_vals anyarray`<br>표현식에서 가장 흔한 값의 목록입니다. (다른 것보다 더 흔해 보이는 값이 없으면 null입니다.) |
| `most_common_freqs float4[]`<br>가장 흔한 값의 빈도 목록, 즉 각 값의 발생 횟수를 전체 행 수로 나눈 값의 목록입니다. (`most_common_vals`가 null이면 null입니다.) |
| `histogram_bounds anyarray`<br>표현식의 값을 대략 같은 개수의 그룹으로 나누는 값의 목록입니다. `most_common_vals`의 값이 있으면 이 히스토그램 계산에서 제외됩니다. (표현식의 데이터 타입에 `<` 연산자가 없거나 `most_common_vals` 목록이 전체 모집단을 차지하면 이 표현식은 null입니다.) |
| `correlation float4`<br>물리적 행 순서와 표현식 값의 논리적 순서 사이의 통계적 상관관계입니다. 범위는 -1에서 +1까지입니다. 값이 -1이나 +1에 가까우면 디스크에 대한 임의 접근이 줄어들기 때문에, 0에 가까울 때보다 표현식에 대한 인덱스 스캔이 더 저렴한 것으로 추정됩니다. (표현식의 데이터 타입에 `<` 연산자가 없으면 이 표현식은 null입니다.) |
| `most_common_elems anyarray`<br>표현식의 값 안에 가장 자주 나타나는 null이 아닌 요소 값의 목록입니다. (스칼라 타입이면 null입니다.) |
| `most_common_elem_freqs float4[]`<br>가장 흔한 요소 값의 빈도 목록, 즉 주어진 값의 인스턴스가 적어도 하나 들어 있는 행의 비율 목록입니다. 요소별 빈도 뒤에 두 개나 세 개의 추가 값이 이어집니다. 이는 앞에 나온 요소별 빈도의 최솟값과 최댓값, 그리고 선택적으로 null 요소의 빈도입니다. (`most_common_elems`가 null이면 null입니다.) |
| `elem_count_histogram float4[]`<br>표현식의 값 안에 있는 null이 아닌 고유 요소 값의 개수에 대한 히스토그램이며, 그 뒤에 null이 아닌 고유 요소의 평균 개수가 이어집니다. (스칼라 타입이면 null입니다.) |
| `range_length_histogram anyarray`<br>표현식에서 비어 있지 않고 null이 아닌 범위 값의 길이에 대한 히스토그램입니다. (범위 타입이 아니면 null입니다.)<br>이 히스토그램은 범위 경계가 포함 경계인지에 관계없이 `subtype_diff` 범위 함수를 사용하여 계산됩니다. |
| `range_empty_frac float4`<br>표현식 항목 중 값이 빈 범위인 것의 비율입니다. (범위 타입이 아니면 null입니다.) |
| `range_bounds_histogram anyarray`<br>비어 있지 않고 null이 아닌 범위 값의 하한과 상한의 히스토그램입니다. (범위가 아닌 타입이면 null입니다.)<br>이 두 히스토그램은 하나의 범위 배열로 표현되며, 그 하한이 하한의 히스토그램을 나타내고 상한이 상한의 히스토그램을 나타냅니다. |

배열 필드의 최대 항목 수는 [`ALTER TABLE SET STATISTICS`](sql-altertable.md) 명령을 사용하여 열마다 제어하거나, [default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 런타임 매개변수를 설정하여 전역적으로 제어할 수 있습니다.
