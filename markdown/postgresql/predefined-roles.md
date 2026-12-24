<!-- 원문: https://www.postgresql.org/docs/19/predefined-roles.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 21.5. 사전 정의된 역할 {#PREDEFINED-ROLES}

PostgreSQL은 흔히 필요한 특정한 특권적 기능과 정보에 대한 접근을 제공하는 미리 정의된 역할 집합을 제공합니다. 관리자(`CREATEROLE` 권한이 있는 역할 포함)는 자신의 환경에 있는 사용자나 다른 역할에 이 역할들을 `GRANT`하여, 그 사용자에게 지정한 기능과 정보에 대한 접근을 제공할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
GRANT pg_signal_backend TO admin_user;
```

!!! warning "Warning"

    이 역할들을 부여할 때는 필요한 곳에서만 사용되도록 주의하고, 이 역할들이 특권 정보에 대한 접근을 허용한다는 점을 이해해야 합니다.

미리 정의된 역할은 아래에서 설명합니다. 추가 기능이 더해지면서 각 역할의 구체적인 권한이 향후 바뀔 수 있다는 점에 유의하세요. 관리자는 릴리스 노트에서 변경 사항을 확인해야 합니다.

<a id="PREDEFINED-ROLE-PG-CHECKPOINT"></a>`pg_checkpoint`
:   `pg_checkpoint`는 [`CHECKPOINT`](sql-checkpoint.md) 명령을 실행할 수 있게 합니다.

<a id="PREDEFINED-ROLE-PG-CREATE-SUBSCRIPTION"></a>`pg_create_subscription`
:   `pg_create_subscription`은 데이터베이스에 대한 `CREATE` 권한이 있는 사용자가 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)을 실행할 수 있게 합니다.

<a id="PREDEFINED-ROLE-PG-DATABASE-OWNER"></a>`pg_database_owner`
:   `pg_database_owner`에는 항상 정확히 하나의 암시적 멤버, 즉 현재 데이터베이스 소유자가 있습니다. 이 역할에는 어떤 역할의 멤버십도 부여할 수 없으며, 어떤 역할에도 `pg_database_owner`의 멤버십을 부여할 수 없습니다. 하지만 다른 역할과 마찬가지로 객체를 소유하고 접근 권한을 부여받을 수 있습니다. 따라서 `pg_database_owner`가 템플릿 데이터베이스 안에서 권한을 가지면, 그 템플릿으로 만든 데이터베이스의 각 소유자가 그 권한을 갖게 됩니다. 처음에 이 역할은 `public` 스키마를 소유하므로, 각 데이터베이스 소유자가 그 스키마의 로컬 사용을 관리합니다.

<a id="PREDEFINED-ROLE-PG-MAINTAIN"></a>`pg_maintain`
:   `pg_maintain`은 모든 릴레이션에 대해 `MAINTAIN` 권한이 있는 것처럼 [`VACUUM`](sql-vacuum.md), [`ANALYZE`](sql-analyze.md), [`CLUSTER`](sql-cluster.md), [`REPACK`](sql-repack.md), [`REFRESH MATERIALIZED VIEW`](sql-refreshmaterializedview.md), [`REINDEX`](sql-reindex.md), [`LOCK TABLE`](sql-lock.md)을 실행할 수 있게 합니다.

<a id="PREDEFINED-ROLE-PG-MONITOR"></a>`pg_monitor`
`pg_read_all_settings`
`pg_read_all_stats`
`pg_stat_scan_tables`
:   이 역할들은 관리자가 데이터베이스 서버를 모니터링하기 위한 역할을 쉽게 구성할 수 있게 하기 위한 것입니다. 일반적으로 슈퍼유저로 제한되는 여러 유용한 구성 설정, 통계, 기타 시스템 정보를 읽을 수 있게 하는 공통 권한 집합을 부여합니다.

    `pg_monitor`는 여러 모니터링 뷰와 함수를 읽거나 실행할 수 있게 합니다. 이 역할은 `pg_read_all_settings`, `pg_read_all_stats`, `pg_stat_scan_tables`의 멤버입니다.

    `pg_read_all_settings`는 일반적으로 슈퍼유저에게만 보이는 것을 포함하여 모든 구성 변수를 읽을 수 있게 합니다.

    `pg_read_all_stats`는 일반적으로 슈퍼유저에게만 보이는 것을 포함하여 모든 pg_stat\_\* 뷰를 읽고 여러 통계 관련 확장을 사용할 수 있게 합니다.

    `pg_stat_scan_tables`는 테이블에 `ACCESS SHARE` 잠금을 잠재적으로 오랫동안 획득할 수 있는 모니터링 함수(예: [pgrowlocks](pgrowlocks.md) 확장의 `pgrowlocks(text)`)를 실행할 수 있게 합니다.

<a id="PREDEFINED-ROLE-PG-READ-ALL-DATA"></a>`pg_read_all_data`
`pg_write_all_data`
:   `pg_read_all_data`는 모든 데이터(테이블, 뷰, 시퀀스, 대형 객체)에 대한 `SELECT` 권한과 모든 스키마에 대한 `USAGE` 권한이 있는 것처럼 그 데이터를 읽을 수 있게 합니다. 이 역할은 행 수준 보안(RLS) 정책을 우회하지 않습니다. RLS를 사용 중이라면 관리자는 이 역할을 부여하는 역할에 `BYPASSRLS`를 설정하고 싶을 수 있습니다.

    `pg_write_all_data`는 모든 데이터(테이블, 뷰, 시퀀스, 대형 객체)에 대한 `INSERT`, `UPDATE`, `DELETE` 권한과 모든 스키마에 대한 `USAGE` 권한이 있는 것처럼 그 데이터를 쓸 수 있게 합니다. 이 역할은 행 수준 보안(RLS) 정책을 우회하지 않습니다. RLS를 사용 중이라면 관리자는 이 역할을 부여하는 역할에 `BYPASSRLS`를 설정하고 싶을 수 있습니다.

<a id="PREDEFINED-ROLE-PG-READ-SERVER-FILES"></a>`pg_read_server_files`
`pg_write_server_files`
`pg_execute_server_program`
:   이 역할들은 데이터베이스를 실행하는 사용자로서 데이터베이스 서버의 파일에 접근하고 프로그램을 실행할 수 있는, 신뢰할 수 있지만 슈퍼유저는 아닌 역할을 관리자가 둘 수 있게 하기 위한 것입니다. 이 역할들은 파일에 직접 접근할 때 데이터베이스 수준의 모든 권한 검사를 우회하며, 슈퍼유저 수준의 접근 권한을 얻는 데 사용될 수 있습니다. 따라서 이 역할들을 사용자에게 부여할 때는 각별히 주의해야 합니다.

    `pg_read_server_files`는 `COPY`와 다른 파일 접근 함수를 사용하여, 서버에서 데이터베이스가 접근할 수 있는 모든 위치의 파일을 읽을 수 있게 합니다.

    `pg_write_server_files`는 `COPY`와 다른 파일 접근 함수를 사용하여, 서버에서 데이터베이스가 접근할 수 있는 모든 위치의 파일에 쓸 수 있게 합니다.

    `pg_execute_server_program`은 `COPY`와 서버 측 프로그램을 실행할 수 있는 다른 함수를 사용하여, 데이터베이스를 실행하는 사용자로서 데이터베이스 서버에서 프로그램을 실행할 수 있게 합니다.

<a id="PREDEFINED-ROLE-PG-SIGNAL-AUTOVACUUM-WORKER"></a>`pg_signal_autovacuum_worker`
:   `pg_signal_autovacuum_worker`는 autovacuum 워커에 신호를 보내 현재 테이블의 vacuum을 취소하거나 세션을 종료할 수 있게 합니다. [9.29.2절](functions-admin.md#FUNCTIONS-ADMIN-SIGNAL)을 참고하세요.

<a id="PREDEFINED-ROLE-PG-SIGNAL-BACKEND"></a>`pg_signal_backend`
:   `pg_signal_backend`는 다른 백엔드에 신호를 보내 쿼리를 취소하거나 세션을 종료할 수 있게 합니다. 이 역할은 슈퍼유저가 소유한 백엔드에 신호를 보내는 것은 허용하지 않는다는 점에 유의하세요. [9.29.2절](functions-admin.md#FUNCTIONS-ADMIN-SIGNAL)을 참고하세요.

<a id="PREDEFINED-ROLE-PG-USE-RESERVED-CONNECTIONS"></a>`pg_use_reserved_connections`
:   `pg_use_reserved_connections`는 [reserved_connections](runtime-config-connection.md#GUC-RESERVED-CONNECTIONS)로 예약된 연결 슬롯을 사용할 수 있게 합니다.
