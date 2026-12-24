<!-- 원문: https://www.postgresql.org/docs/19/maintenance.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 24장. 일상적인 데이터베이스 유지 관리 작업 {#MAINTENANCE}

모든 데이터베이스 소프트웨어와 마찬가지로 PostgreSQL도 최적의 성능을 얻으려면 특정 작업을 정기적으로 수행해야 합니다. 여기서 설명하는 작업은 *필수*이지만, 본질적으로 반복적이므로 cron 스크립트나 Windows의 작업 스케줄러 같은 표준 도구를 사용하여 쉽게 자동화할 수 있습니다. 적절한 스크립트를 설정하고 성공적으로 실행되는지 확인하는 것은 데이터베이스 관리자의 책임입니다.

분명한 유지 관리 작업 중 하나는 정기적인 일정에 따라 데이터의 백업 사본을 만드는 것입니다. 최근 백업이 없으면 재해(디스크 장애, 화재, 중요한 테이블의 실수로 인한 삭제 등)가 발생한 후 복구할 가능성이 없습니다. PostgreSQL에서 사용할 수 있는 백업과 복구 메커니즘은 [25장](backup.md)에서 자세히 설명합니다.

유지 관리 작업의 또 다른 주요 범주는 데이터베이스의 주기적인 "vacuum"입니다. 이 작업은 [24.1절](routine-vacuuming.md)에서 설명합니다. 이와 밀접하게 관련된 것이 쿼리 플래너가 사용할 통계의 업데이트이며, [24.1.3절](routine-vacuuming.md#VACUUM-FOR-STATISTICS)에서 설명합니다.

주기적으로 주의를 기울여야 할 수 있는 또 다른 작업은 로그 파일 관리입니다. 이는 [24.3절](logfile-maintenance.md)에서 설명합니다.

[check_postgres](https://bucardo.org/check_postgres/)를 사용하여 데이터베이스 상태를 모니터링하고 비정상적인 상태를 보고할 수 있습니다. check_postgres는 Nagios 및 MRTG와 통합되지만 단독으로 실행할 수도 있습니다.

PostgreSQL은 다른 일부 데이터베이스 관리 시스템에 비해 유지 관리가 적게 필요합니다. 그렇더라도 이런 작업에 적절한 주의를 기울이면 시스템을 쾌적하고 생산적으로 사용하는 데 큰 도움이 됩니다.

**목차**

-   [24.1. 정기적인 vacuum 작업](routine-vacuuming.md)
    -   [24.1.1. vacuum의 기초](routine-vacuuming.md#VACUUM-BASICS)
    -   [24.1.2. 디스크 공간 회수하기](routine-vacuuming.md#VACUUM-FOR-SPACE-RECOVERY)
    -   [24.1.3. 플래너 통계 업데이트하기](routine-vacuuming.md#VACUUM-FOR-STATISTICS)
    -   [24.1.4. 가시성 맵 업데이트하기](routine-vacuuming.md#VACUUM-FOR-VISIBILITY-MAP)
    -   [24.1.5. 트랜잭션 ID 순환 장애 막기](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)
    -   [24.1.6. autovacuum 데몬](routine-vacuuming.md#AUTOVACUUM)
    -   [24.1.7. 병렬 vacuum](routine-vacuuming.md#PARALLEL-VACUUM)
-   [24.2. 정기적인 재인덱싱](routine-reindex.md)
-   [24.3. 로그 파일 유지 관리](logfile-maintenance.md)
