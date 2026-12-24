<!-- 원문: https://www.postgresql.org/docs/19/backup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 25장. 백업과 복원 {#BACKUP}

귀중한 데이터가 들어 있는 모든 것과 마찬가지로 PostgreSQL 데이터베이스도 정기적으로 백업해야 합니다. 절차는 본질적으로 간단하지만, 기반이 되는 기술과 가정을 명확하게 이해하는 것이 중요합니다.

PostgreSQL 데이터를 백업하는 데는 근본적으로 다른 세 가지 방법이 있습니다.

-   SQL 덤프

-   파일 시스템 수준 백업

-   연속 아카이빙

각 방법에는 장점과 단점이 있으며, 다음 절에서 차례로 설명합니다.

**목차**

-   [25.1. SQL 덤프](backup-dump.md)
    -   [25.1.1. 덤프 복원하기](backup-dump.md#BACKUP-DUMP-RESTORE)
    -   [25.1.2. pg_dumpall 사용하기](backup-dump.md#BACKUP-DUMP-ALL)
    -   [25.1.3. 큰 데이터베이스 처리하기](backup-dump.md#BACKUP-DUMP-LARGE)
-   [25.2. 파일 시스템 수준 백업](backup-file.md)
-   [25.3. 연속 아카이빙과 시점 복구(PITR)](continuous-archiving.md)
    -   [25.3.1. WAL 아카이빙 설정하기](continuous-archiving.md#BACKUP-ARCHIVING-WAL)
    -   [25.3.2. 베이스 백업 만들기](continuous-archiving.md#BACKUP-BASE-BACKUP)
    -   [25.3.3. 증분 백업 만들기](continuous-archiving.md#BACKUP-INCREMENTAL-BACKUP)
    -   [25.3.4. 저수준 API를 사용하여 베이스 백업 만들기](continuous-archiving.md#BACKUP-LOWLEVEL-BASE-BACKUP)
    -   [25.3.5. 연속 아카이브 백업을 사용하여 복구하기](continuous-archiving.md#BACKUP-PITR-RECOVERY)
    -   [25.3.6. 타임라인](continuous-archiving.md#BACKUP-TIMELINES)
    -   [25.3.7. 팁과 예](continuous-archiving.md#BACKUP-TIPS)
    -   [25.3.8. 주의 사항](continuous-archiving.md#CONTINUOUS-ARCHIVING-CAVEATS)
