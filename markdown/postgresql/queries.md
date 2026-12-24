<!-- 원문: https://www.postgresql.org/docs/19/queries.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7장. 쿼리 {#QUERIES}

앞 장들에서는 테이블을 생성하고, 데이터로 채우고, 그 데이터를 조작하는 방법을 설명했습니다. 이제 마침내 데이터베이스에서 데이터를 가져오는 방법을 살펴봅니다.

**목차**

-   [7.1. 개요](queries-overview.md)
-   [7.2. 테이블 표현식](queries-table-expressions.md)
    -   [7.2.1. `FROM` 절](queries-table-expressions.md#QUERIES-FROM)
    -   [7.2.2. `WHERE` 절](queries-table-expressions.md#QUERIES-WHERE)
    -   [7.2.3. `GROUP BY`와 `HAVING` 절](queries-table-expressions.md#QUERIES-GROUP)
    -   [7.2.4. `GROUPING SETS`, `CUBE`, `ROLLUP`](queries-table-expressions.md#QUERIES-GROUPING-SETS)
    -   [7.2.5. 윈도 함수 처리](queries-table-expressions.md#QUERIES-WINDOW)
-   [7.3. 선택 목록](queries-select-lists.md)
    -   [7.3.1. SELECT 목록 항목](queries-select-lists.md#QUERIES-SELECT-LIST-ITEMS)
    -   [7.3.2. 열 레이블](queries-select-lists.md#QUERIES-COLUMN-LABELS)
    -   [7.3.3. `DISTINCT`](queries-select-lists.md#QUERIES-DISTINCT)
-   [7.4. 쿼리 결합하기 (`UNION`, `INTERSECT`, `EXCEPT`)](queries-union.md)
-   [7.5. 행 정렬하기 (`ORDER BY`)](queries-order.md)
-   [7.6. `LIMIT`와 `OFFSET`](queries-limit.md)
-   [7.7. `VALUES` 목록](queries-values.md)
-   [7.8. `WITH` 쿼리 (공통 테이블 표현식)](queries-with.md)
    -   [7.8.1. `WITH` 안의 `SELECT`](queries-with.md#QUERIES-WITH-SELECT)
    -   [7.8.2. 재귀 쿼리](queries-with.md#QUERIES-WITH-RECURSIVE)
    -   [7.8.3. 공통 테이블 표현식의 구체화](queries-with.md#QUERIES-WITH-CTE-MATERIALIZATION)
    -   [7.8.4. `WITH` 안의 데이터 수정 문](queries-with.md#QUERIES-WITH-MODIFYING)
