<!-- 원문: https://www.postgresql.org/docs/19/view-pg-stats.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.31. `pg_stats` {#VIEW-PG-STATS}

`pg_stats` 뷰는 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html) 카탈로그에 저장된 정보에 접근할 수 있게 해 줍니다. 이 뷰는 사용자가 읽을 권한이 있는 테이블에 해당하는 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html) 행에만 접근을 허용하므로, 이 뷰에 대한 공개 읽기 접근을 허용해도 안전합니다.

`pg_stats`는 기반 카탈로그보다 더 읽기 쉬운 형식으로 정보를 제공하도록 설계되기도 했습니다. 그 대가로 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html)에 새로운 슬롯 유형이 정의될 때마다 스키마를 확장해야 합니다.

**표 53.31. `pg_stats` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>테이블의 이름입니다 |
| `tableid oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>테이블의 OID입니다 |
| `attname name` ([`pg_attribute`](https://www.postgresql.org/docs/19/catalog-pg-attribute.html).`attname` 참조)<br>이 행이 설명하는 열의 이름입니다 |
| `attnum int2` ([`pg_attribute`](https://www.postgresql.org/docs/19/catalog-pg-attribute.html).`attnum` 참조)<br>이 행이 설명하는 열의 번호입니다 |
| `inherited bool`<br>true이면 이 행에는 지정한 테이블의 값만이 아니라 자식 테이블의 값도 포함됩니다 |
| `null_frac float4`<br>null인 열 항목의 비율입니다 |
| `avg_width int4`<br>열 항목의 바이트 단위 평균 너비입니다 |
| `n_distinct float4`<br>0보다 크면 열에 있는 고유한 값의 추정 개수입니다. 0보다 작으면 고유한 값의 개수를 행 수로 나눈 값의 음수입니다. (음수 형식은 테이블이 커짐에 따라 고유한 값의 개수가 증가할 가능성이 높다고 `ANALYZE`가 판단할 때 사용되고, 양수 형식은 열에 고정된 개수의 가능한 값이 있는 것으로 보일 때 사용됩니다.) 예를 들어 -1은 고유한 값의 개수가 행 수와 같은 고유 열을 나타냅니다. |
| `most_common_vals anyarray`<br>열에서 가장 흔한 값의 목록입니다. (다른 값보다 더 흔해 보이는 값이 없으면 null입니다.) |
| `most_common_freqs float4[]`<br>가장 흔한 값의 빈도 목록, 즉 각 값의 발생 횟수를 전체 행 수로 나눈 값의 목록입니다. (`most_common_vals`가 null이면 null입니다.) |
| `histogram_bounds anyarray`<br>열의 값을 개체 수가 대략 같은 그룹으로 나누는 값의 목록입니다. `most_common_vals`에 있는 값은 (있는 경우) 이 히스토그램 계산에서 제외됩니다. (열 데이터 타입에 `<` 연산자가 없거나 `most_common_vals` 목록이 전체 모집단을 차지하면 이 열은 null입니다.) |
| `correlation float4`<br>물리적 행 순서와 열 값의 논리적 순서 사이의 통계적 상관관계입니다. 범위는 -1에서 +1까지입니다. 값이 -1이나 +1에 가까우면, 디스크에 대한 랜덤 접근이 줄어들기 때문에 0에 가까울 때보다 그 열에 대한 인덱스 스캔의 비용이 더 저렴한 것으로 추정됩니다. (열 데이터 타입에 `<` 연산자가 없으면 이 열은 null입니다.) |
| `most_common_elems anyarray`<br>열의 값 안에 가장 자주 나타나는 null이 아닌 요소 값의 목록입니다. (스칼라 타입이면 null입니다.) |
| `most_common_elem_freqs float4[]`<br>가장 흔한 요소 값의 빈도 목록, 즉 주어진 값의 인스턴스가 적어도 하나 들어 있는 행의 비율 목록입니다. 요소별 빈도 뒤에 두 개나 세 개의 추가 값이 이어집니다. 이는 앞에 나온 요소별 빈도의 최솟값과 최댓값, 그리고 선택적으로 null 요소의 빈도입니다. (`most_common_elems`가 null이면 null입니다.) |
| `elem_count_histogram float4[]`<br>열의 값 안에 있는 고유한 null이 아닌 요소 값 개수의 히스토그램이며, 그 뒤에 고유한 null이 아닌 요소의 평균 개수가 이어집니다. (스칼라 타입이면 null입니다.) |
| `range_length_histogram anyarray`<br>범위 타입 열에서 비어 있지 않고 null이 아닌 범위 값의 길이 히스토그램입니다. (범위가 아닌 타입이면 null입니다.)<br>이 히스토그램은 범위 경계가 포함 경계인지에 관계없이 `subtype_diff` 범위 함수를 사용하여 계산됩니다. |
| `range_empty_frac float4`<br>값이 빈 범위인 열 항목의 비율입니다. (범위가 아닌 타입이면 null입니다.) |
| `range_bounds_histogram anyarray`<br>비어 있지 않고 null이 아닌 범위 값의 하한과 상한의 히스토그램입니다. (범위가 아닌 타입이면 null입니다.)<br>이 두 히스토그램은 하나의 범위 배열로 표현되며, 그 하한이 하한의 히스토그램을 나타내고 상한이 상한의 히스토그램을 나타냅니다. |

배열 필드의 최대 항목 수는 [`ALTER TABLE SET STATISTICS`](sql-altertable.md) 명령을 사용하여 열마다 제어하거나, [default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 런타임 매개변수를 설정하여 전역적으로 제어할 수 있습니다.
