<!-- 원문: https://www.postgresql.org/docs/19/libpq-envars.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.15. 환경 변수 {#LIBPQ-ENVARS}

다음 환경 변수를 사용하여 기본 연결 매개변수 값을 선택할 수 있습니다. 호출하는 코드가 값을 직접 지정하지 않으면 [`PQconnectdb`](libpq-connect.md#LIBPQ-PQCONNECTDB), [`PQsetdbLogin`](libpq-connect.md#LIBPQ-PQSETDBLOGIN), [`PQsetdb`](libpq-connect.md#LIBPQ-PQSETDB)가 이 값을 사용합니다. 예를 들어 간단한 클라이언트 애플리케이션에 데이터베이스 연결 정보를 하드코딩하지 않으려고 할 때 유용합니다.

-   `PGHOST`는 [host](libpq-connect.md#LIBPQ-CONNECT-HOST) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLNEGOTIATION`은 [sslnegotiation](libpq-connect.md#LIBPQ-CONNECT-SSLNEGOTIATION) 연결 매개변수와 똑같이 동작합니다.

-   `PGHOSTADDR`은 [hostaddr](libpq-connect.md#LIBPQ-CONNECT-HOSTADDR) 연결 매개변수와 똑같이 동작합니다. DNS 조회 오버헤드를 피하기 위해 `PGHOST` 대신 또는 그에 더하여 설정할 수 있습니다.

-   `PGPORT`는 [port](libpq-connect.md#LIBPQ-CONNECT-PORT) 연결 매개변수와 똑같이 동작합니다.

-   `PGDATABASE`는 [dbname](libpq-connect.md#LIBPQ-CONNECT-DBNAME) 연결 매개변수와 똑같이 동작합니다.

-   `PGUSER`는 [user](libpq-connect.md#LIBPQ-CONNECT-USER) 연결 매개변수와 똑같이 동작합니다.

-   `PGPASSWORD`는 [password](libpq-connect.md#LIBPQ-CONNECT-PASSWORD) 연결 매개변수와 똑같이 동작합니다. 일부 운영 체제에서는 root가 아닌 사용자가 ps를 통해 프로세스의 환경 변수를 볼 수 있으므로, 보안상의 이유로 이 환경 변수의 사용은 권장하지 않습니다. 대신 비밀번호 파일을 사용하는 것을 고려하세요([32.16절](libpq-pgpass.md) 참고).

-   `PGPASSFILE`는 [passfile](libpq-connect.md#LIBPQ-CONNECT-PASSFILE) 연결 매개변수와 똑같이 동작합니다.

-   `PGREQUIREAUTH`는 [require_auth](libpq-connect.md#LIBPQ-CONNECT-REQUIRE-AUTH) 연결 매개변수와 똑같이 동작합니다.

-   `PGCHANNELBINDING`은 [channel_binding](libpq-connect.md#LIBPQ-CONNECT-CHANNEL-BINDING) 연결 매개변수와 똑같이 동작합니다.

-   `PGSERVICE`는 [service](libpq-connect.md#LIBPQ-CONNECT-SERVICE) 연결 매개변수와 똑같이 동작합니다.

-   `PGSERVICEFILE`은 사용자별 접속 서비스 파일의 이름을 지정합니다([32.17절](libpq-pgservice.md) 참고). 기본값은 `~/.pg_service.conf`이며, Microsoft Windows에서는 `%APPDATA%\postgresql\.pg_service.conf`입니다.

-   `PGOPTIONS`는 [options](libpq-connect.md#LIBPQ-CONNECT-OPTIONS) 연결 매개변수와 똑같이 동작합니다.

-   `PGAPPNAME`는 [application_name](libpq-connect.md#LIBPQ-CONNECT-APPLICATION-NAME) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLMODE`는 [sslmode](libpq-connect.md#LIBPQ-CONNECT-SSLMODE) 연결 매개변수와 똑같이 동작합니다.

-   `PGREQUIRESSL`은 [requiressl](libpq-connect.md#LIBPQ-CONNECT-REQUIRESSL) 연결 매개변수와 똑같이 동작합니다. 이 환경 변수는 `PGSSLMODE` 변수를 위해 사용 중단되었습니다. 두 변수를 모두 설정하면 이 변수의 효과가 억제됩니다.

-   `PGSSLCOMPRESSION`은 [sslcompression](libpq-connect.md#LIBPQ-CONNECT-SSLCOMPRESSION) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLCERT`는 [sslcert](libpq-connect.md#LIBPQ-CONNECT-SSLCERT) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLKEY`는 [sslkey](libpq-connect.md#LIBPQ-CONNECT-SSLKEY) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLCERTMODE`는 [sslcertmode](libpq-connect.md#LIBPQ-CONNECT-SSLCERTMODE) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLROOTCERT`는 [sslrootcert](libpq-connect.md#LIBPQ-CONNECT-SSLROOTCERT) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLCRL`은 [sslcrl](libpq-connect.md#LIBPQ-CONNECT-SSLCRL) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLCRLDIR`는 [sslcrldir](libpq-connect.md#LIBPQ-CONNECT-SSLCRLDIR) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLSNI`는 [sslsni](libpq-connect.md#LIBPQ-CONNECT-SSLSNI) 연결 매개변수와 똑같이 동작합니다.

-   `PGREQUIREPEER`는 [requirepeer](libpq-connect.md#LIBPQ-CONNECT-REQUIREPEER) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLMINPROTOCOLVERSION`은 [ssl_min_protocol_version](libpq-connect.md#LIBPQ-CONNECT-SSL-MIN-PROTOCOL-VERSION) 연결 매개변수와 똑같이 동작합니다.

-   `PGSSLMAXPROTOCOLVERSION`은 [ssl_max_protocol_version](libpq-connect.md#LIBPQ-CONNECT-SSL-MAX-PROTOCOL-VERSION) 연결 매개변수와 똑같이 동작합니다.

-   `PGGSSENCMODE`는 [gssencmode](libpq-connect.md#LIBPQ-CONNECT-GSSENCMODE) 연결 매개변수와 똑같이 동작합니다.

-   `PGKRBSRVNAME`는 [krbsrvname](libpq-connect.md#LIBPQ-CONNECT-KRBSRVNAME) 연결 매개변수와 똑같이 동작합니다.

-   `PGGSSLIB`는 [gsslib](libpq-connect.md#LIBPQ-CONNECT-GSSLIB) 연결 매개변수와 똑같이 동작합니다.

-   `PGGSSDELEGATION`은 [gssdelegation](libpq-connect.md#LIBPQ-CONNECT-GSSDELEGATION) 연결 매개변수와 똑같이 동작합니다.

-   `PGCONNECT_TIMEOUT`는 [connect_timeout](libpq-connect.md#LIBPQ-CONNECT-CONNECT-TIMEOUT) 연결 매개변수와 똑같이 동작합니다.

-   `PGCLIENTENCODING`은 [client_encoding](libpq-connect.md#LIBPQ-CONNECT-CLIENT-ENCODING) 연결 매개변수와 똑같이 동작합니다.

-   `PGTARGETSESSIONATTRS`는 [target_session_attrs](libpq-connect.md#LIBPQ-CONNECT-TARGET-SESSION-ATTRS) 연결 매개변수와 똑같이 동작합니다.

-   `PGLOADBALANCEHOSTS`는 [load_balance_hosts](libpq-connect.md#LIBPQ-CONNECT-LOAD-BALANCE-HOSTS) 연결 매개변수와 똑같이 동작합니다.

-   `PGMINPROTOCOLVERSION`은 [min_protocol_version](libpq-connect.md#LIBPQ-CONNECT-MIN-PROTOCOL-VERSION) 연결 매개변수와 똑같이 동작합니다.

-   `PGMAXPROTOCOLVERSION`은 [max_protocol_version](libpq-connect.md#LIBPQ-CONNECT-MAX-PROTOCOL-VERSION) 연결 매개변수와 똑같이 동작합니다.

-   `PGOAUTHCAFILE`는 [oauth_ca_file](libpq-connect.md#LIBPQ-CONNECT-OAUTH-CA-FILE) 연결 매개변수와 똑같이 동작합니다.

다음 환경 변수를 사용하여 각 PostgreSQL 세션의 기본 동작을 지정할 수 있습니다. (사용자별 또는 데이터베이스별로 기본 동작을 설정하는 방법은 [ALTER ROLE](sql-alterrole.md)과 [ALTER DATABASE](sql-alterdatabase.md) 명령도 참고하세요.)

-   `PGDATESTYLE`은 날짜/시간 표현의 기본 스타일을 설정합니다. (`SET datestyle TO ...`와 동등합니다.)

-   `PGTZ`는 기본 시간대를 설정합니다. (`SET timezone TO ...`와 동등합니다.)

-   `PGGEQO`는 유전적 쿼리 최적화기의 기본 모드를 설정합니다. (`SET geqo TO ...`와 동등합니다.)

이 환경 변수들의 올바른 값에 관한 정보는 SQL 명령 [SET](sql-set.md)을 참고하세요.

다음 환경 변수는 libpq의 내부 동작을 결정합니다. 이들은 컴파일할 때 정해진 기본값을 재정의합니다.

-   `PGSYSCONFDIR`은 `pg_service.conf` 파일이 들어 있는 디렉터리를 설정합니다. 향후 버전에서는 다른 시스템 전체 구성 파일도 포함될 수 있습니다.

-   `PGLOCALEDIR`은 메시지 지역화를 위한 `locale` 파일이 들어 있는 디렉터리를 설정합니다.
