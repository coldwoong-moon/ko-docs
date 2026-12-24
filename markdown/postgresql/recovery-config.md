<!-- 원문: https://www.postgresql.org/docs/19/recovery-config.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# O.1. `recovery.conf` 파일이 `postgresql.conf`에 병합됨 {#RECOVERY-CONFIG}

PostgreSQL 11 이하에서는 복제본과 대기 서버를 관리하는 데 `recovery.conf`라는 구성 파일을 사용했습니다. 이 파일에 대한 지원은 PostgreSQL 12에서 제거되었습니다. 이 변경에 대한 자세한 내용은 [PostgreSQL 12 릴리스 노트](release-prior.md)를 참고하세요.

PostgreSQL 12 이상에서는 [아카이브 복구, 스트리밍 복제, PITR](continuous-archiving.md)을 [일반 서버 구성 매개변수](runtime-config-replication.md#RUNTIME-CONFIG-REPLICATION-STANDBY)로 구성합니다. 이 매개변수는 다른 매개변수와 마찬가지로 `postgresql.conf`에서 또는 [ALTER SYSTEM](sql-altersystem.md)을 통해 설정합니다.

`recovery.conf`가 존재하면 서버가 시작되지 않습니다.

PostgreSQL 15 이하에는 `promote_trigger_file`(12 이전에는 `trigger_file`) 설정이 있었습니다. 대신 `pg_ctl promote`를 사용하거나 `pg_promote()`를 호출하여 대기 서버를 승격하세요.

`standby_mode` 설정은 제거되었습니다. 대신 데이터 디렉터리의 `standby.signal` 파일을 사용합니다. 자세한 내용은 [대기 서버의 작동](warm-standby.md#STANDBY-SERVER-OPERATION)을 참고하세요.
