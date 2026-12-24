<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-statistic-ext.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.52. `pg_statistic_ext` {#CATALOG-PG-STATISTIC-EXT}

`pg_statistic_ext` 카탈로그는 확장된 플래너 통계의 정의를 담습니다. 이 카탈로그의 각 행은 [`CREATE STATISTICS`](sql-createstatistics.md)로 생성한 *통계 객체*에 해당합니다.

**표 52.52. `pg_statistic_ext` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `stxrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 객체가 설명하는 열이 들어 있는 테이블입니다 |
| `stxname name`<br>통계 객체의 이름입니다 |
| `stxnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 통계 객체가 들어 있는 네임스페이스의 OID입니다 |
| `stxowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>통계 객체의 소유자입니다 |
| `stxkeys int2vector` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>이 통계 객체가 어떤 테이블 열을 포괄하는지 나타내는 어트리뷰트 번호의 배열입니다. 예를 들어 값 `1 3`은 첫 번째와 세 번째 테이블 열을 포괄함을 의미합니다 |
| `stxstattarget int2`<br>`stxstattarget`은 [`ANALYZE`](sql-analyze.md)가 이 통계 객체에 대해 축적하는 통계의 상세 수준을 제어합니다. 0은 통계를 수집하지 않아야 함을 나타냅니다. null 값은 참조되는 열의 통계 대상이 설정되어 있으면 그 최댓값을, 그렇지 않으면 시스템 기본 통계 대상을 사용하라는 뜻입니다. `stxstattarget`의 양수 값은 수집할 "최빈값"의 목표 개수를 결정합니다. |
| `stxkind char[]`<br>활성화된 통계 종류의 코드를 담은 배열입니다. 유효한 값은 다음과 같습니다. n-distinct 통계는 `d`, 함수 종속성 통계는 `f`, 최빈값(MCV) 목록 통계는 `m`, 표현식 통계는 `e`입니다 |
| `stxexprs pg_node_tree`<br>단순 열 참조가 아닌 통계 객체 어트리뷰트의 표현식 트리(`nodeToString()` 표현)입니다. 표현식마다 요소가 하나씩 있는 목록입니다. 모든 통계 객체 어트리뷰트가 단순 참조이면 null입니다. |

`pg_statistic_ext` 항목은 [`CREATE STATISTICS`](sql-createstatistics.md) 중에 완전히 채워지지만, 실제 통계 값은 그때 계산되지 않습니다. 이후의 [`ANALYZE`](sql-analyze.md) 명령이 원하는 값을 계산하여 [`pg_statistic_ext_data`](catalog-pg-statistic-ext-data.md) 카탈로그의 항목을 채웁니다.
