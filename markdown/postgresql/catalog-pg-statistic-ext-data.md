<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.53. `pg_statistic_ext_data` {#CATALOG-PG-STATISTIC-EXT-DATA}

`pg_statistic_ext_data` 카탈로그는 [`pg_statistic_ext`](catalog-pg-statistic-ext.md)에 정의된 확장된 플래너 통계의 데이터를 담습니다. 이 카탈로그의 각 행은 [`CREATE STATISTICS`](sql-createstatistics.md)로 생성한 *통계 객체*에 해당합니다.

보통 분석된 통계 객체마다 `stxdinherit` = `false`인 항목이 하나씩 있습니다. 테이블에 상속 자식이나 파티션이 있으면 `stxdinherit` = `true`인 두 번째 항목도 생성됩니다. 이 행은 상속 트리 전체에 대한 통계 객체, 즉 `SELECT * FROM table*`로 보게 될 데이터의 통계를 나타내는 반면, `stxdinherit` = `false` 행은 `SELECT * FROM ONLY table`의 결과를 나타냅니다.

[`pg_statistic`](catalog-pg-statistic.md)과 마찬가지로 `pg_statistic_ext_data`는 내용이 민감한 것으로 간주될 수 있으므로 공개적으로 읽을 수 있어서는 안 됩니다. (예: 열에서 가장 흔한 값의 조합은 꽤 흥미로울 수 있습니다.) [`pg_stats_ext`](view-pg-stats-ext.md)는 ([`pg_statistic_ext`](catalog-pg-statistic-ext.md)와 조인한 후) 현재 사용자가 소유한 테이블에 대한 정보만 노출하는, 공개적으로 읽을 수 있는 `pg_statistic_ext_data`에 대한 뷰입니다.

**표 52.53. `pg_statistic_ext_data` 열**

| 열 타입<br>설명 |
| --- |
| `stxoid oid` ([`pg_statistic_ext`](catalog-pg-statistic-ext.md).`oid` 참조)<br>이 데이터의 정의가 들어 있는 확장된 통계 객체입니다 |
| `stxdinherit bool`<br>참이면 통계에 지정된 릴레이션의 값뿐만 아니라 자식 테이블의 값도 포함됩니다 |
| `stxdndistinct pg_ndistinct`<br>`pg_ndistinct` 타입으로 직렬화된 n-distinct 개수입니다 |
| `stxddependencies pg_dependencies`<br>`pg_dependencies` 타입으로 직렬화된 함수 종속성 통계입니다 |
| `stxdmcv pg_mcv_list`<br>`pg_mcv_list` 타입으로 직렬화된 MCV(최빈값) 목록 통계입니다 |
| `stxdexpr pg_statistic[]`<br>`pg_statistic` 타입의 배열로 직렬화된 표현식별 통계입니다 |
