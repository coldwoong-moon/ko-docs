<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-catalogs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.5. 논리적 디코딩과 관련된 시스템 카탈로그 {#LOGICALDECODING-CATALOGS}

[`pg_replication_slots`](https://www.postgresql.org/docs/19/view-pg-replication-slots.html) 뷰와 [`pg_stat_replication`](monitoring-stats.md#MONITORING-PG-STAT-REPLICATION-VIEW) 뷰는 각각 복제 슬롯과 스트리밍 복제 접속의 현재 상태에 관한 정보를 제공합니다. 이 뷰들은 물리 복제와 논리 복제 모두에 적용됩니다. [`pg_stat_replication_slots`](monitoring-stats.md#MONITORING-PG-STAT-REPLICATION-SLOTS-VIEW) 뷰는 논리 복제 슬롯에 관한 통계 정보를 제공합니다.
