<!-- 원문: https://www.postgresql.org/docs/19/performance-tips.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 14장. 성능 팁 {#PERFORMANCE-TIPS}

쿼리 성능은 많은 것의 영향을 받을 수 있습니다. 일부는 사용자가 제어할 수 있지만, 다른 것은 시스템의 기반 설계에 근본적으로 내재되어 있습니다. 이 장에서는 PostgreSQL 성능을 이해하고 튜닝하는 데 도움이 되는 몇 가지 힌트를 제공합니다.

**목차**

-   [14.1. `EXPLAIN` 사용하기](using-explain.md)
    -   [14.1.1. `EXPLAIN` 기초](using-explain.md#USING-EXPLAIN-BASICS)
    -   [14.1.2. `EXPLAIN ANALYZE`](using-explain.md#USING-EXPLAIN-ANALYZE)
    -   [14.1.3. 주의 사항](using-explain.md#USING-EXPLAIN-CAVEATS)
-   [14.2. 플래너가 사용하는 통계](planner-stats.md)
    -   [14.2.1. 단일 열 통계](planner-stats.md#PLANNER-STATS-SINGLE-COLUMN)
    -   [14.2.2. 확장 통계](planner-stats.md#PLANNER-STATS-EXTENDED)
-   [14.3. 명시적 `JOIN` 절로 플래너 제어하기](explicit-joins.md)
-   [14.4. 데이터베이스 채우기](populate.md)
    -   [14.4.1. 자동 커밋 비활성화하기](populate.md#DISABLE-AUTOCOMMIT)
    -   [14.4.2. `COPY` 사용하기](populate.md#POPULATE-COPY-FROM)
    -   [14.4.3. 인덱스 제거하기](populate.md#POPULATE-RM-INDEXES)
    -   [14.4.4. 외래 키 제약 조건 제거하기](populate.md#POPULATE-RM-FKEYS)
    -   [14.4.5. `maintenance_work_mem` 늘리기](populate.md#POPULATE-WORK-MEM)
    -   [14.4.6. `max_wal_size` 늘리기](populate.md#POPULATE-MAX-WAL-SIZE)
    -   [14.4.7. WAL 아카이브와 스트리밍 복제 비활성화하기](populate.md#POPULATE-PITR)
    -   [14.4.8. 이후 `ANALYZE` 실행하기](populate.md#POPULATE-ANALYZE)
    -   [14.4.9. pg_dump에 관한 몇 가지 참고 사항](populate.md#POPULATE-PG-DUMP)
-   [14.5. 비내구성 설정](non-durability.md)
