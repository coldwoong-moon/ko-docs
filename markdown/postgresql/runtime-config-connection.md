<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-connection.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.3. 연결과 인증 {#RUNTIME-CONFIG-CONNECTION}

## 19.3.1. 연결 설정 {#RUNTIME-CONFIG-CONNECTION-SETTINGS}

<a id="GUC-LISTEN-ADDRESSES"></a>`listen_addresses` (`string`)
:   서버가 클라이언트 애플리케이션의 연결을 받기 위해 대기할 TCP/IP 주소를 지정합니다. 값은 호스트 이름이나 숫자 IP 주소를 쉼표로 구분한 목록의 형태입니다. 특수 항목 `*`는 사용 가능한 모든 IP 인터페이스에 해당합니다. `0.0.0.0` 항목은 모든 IPv4 주소에서, `::` 항목은 모든 IPv6 주소에서 대기하게 합니다. 목록이 비어 있으면 서버는 어떤 IP 인터페이스에서도 대기하지 않으며, 이 경우 Unix 도메인 소켓으로만 연결할 수 있습니다. 목록이 비어 있지 않으면 서버는 하나 이상의 TCP/IP 주소에서 대기할 수 있으면 시작합니다. 열 수 없는 TCP/IP 주소에 대해서는 경고를 내보냅니다. 기본값은 localhost이며, 로컬 TCP/IP "루프백" 연결만 허용합니다.

    클라이언트 인증([20장](client-authentication.md))으로 누가 서버에 접근할 수 있는지 세밀하게 제어할 수 있는 한편, `listen_addresses`는 어떤 인터페이스가 연결 시도를 받아들일지 제어합니다. 이는 안전하지 않은 네트워크 인터페이스에서 악의적인 연결 요청이 반복되는 것을 막는 데 도움이 될 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-PORT"></a>`port` (`integer`)
:   서버가 대기하는 TCP 포트입니다. 기본값은 5432입니다. 서버가 대기하는 모든 IP 주소에 같은 포트 번호를 사용한다는 점에 유의하세요. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MAX-CONNECTIONS"></a>`max_connections` (`integer`)
:   데이터베이스 서버에 대한 최대 동시 연결 수를 결정합니다. 기본값은 일반적으로 연결 100개이지만, 커널 설정이 이를 지원하지 않으면(initdb 중에 결정됨) 더 적을 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    PostgreSQL은 `max_connections` 값을 직접 기준으로 하여 특정 리소스의 크기를 정합니다. 이 값을 늘리면 공유 메모리를 포함하여 이런 리소스가 더 많이 할당됩니다.

    대기 서버를 실행할 때는 이 매개변수를 주 서버의 값과 같거나 더 큰 값으로 설정해야 합니다. 그렇지 않으면 대기 서버에서 쿼리가 허용되지 않습니다.

<a id="GUC-RESERVED-CONNECTIONS"></a>`reserved_connections` (`integer`)
:   [pg_use_reserved_connections](predefined-roles.md#PREDEFINED-ROLE-PG-USE-RESERVED-CONNECTIONS) 역할의 권한을 가진 역할의 연결을 위해 예약되는 연결 "슬롯"의 수를 결정합니다. 비어 있는 연결 슬롯 수가 [superuser_reserved_connections](#GUC-SUPERUSER-RESERVED-CONNECTIONS)보다 크지만 `superuser_reserved_connections`와 `reserved_connections`의 합보다 작거나 같으면, 새 연결은 슈퍼유저와 `pg_use_reserved_connections`의 권한을 가진 역할에 대해서만 받아들여집니다. 사용 가능한 연결 슬롯이 `superuser_reserved_connections`개 이하이면 새 연결은 슈퍼유저에 대해서만 받아들여집니다.

    기본값은 연결 0개입니다. 값은 `max_connections`에서 `superuser_reserved_connections`를 뺀 값보다 작아야 합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-SUPERUSER-RESERVED-CONNECTIONS"></a>`superuser_reserved_connections` (`integer`)
:   PostgreSQL 슈퍼유저의 연결을 위해 예약되는 연결 "슬롯"의 수를 결정합니다. 동시에 활성화될 수 있는 연결은 최대 [max_connections](#GUC-MAX-CONNECTIONS)개입니다. 활성 동시 연결 수가 `max_connections`에서 `superuser_reserved_connections`를 뺀 값 이상이면, 새 연결은 슈퍼유저에 대해서만 받아들여집니다. 이 매개변수로 예약되는 연결 슬롯은 [reserved_connections](#GUC-RESERVED-CONNECTIONS)로 예약된 슬롯이 모두 소진된 후 비상시에 사용하기 위한 최종 예비분입니다.

    기본값은 연결 3개입니다. 값은 `max_connections`에서 `reserved_connections`를 뺀 값보다 작아야 합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-UNIX-SOCKET-DIRECTORIES"></a>`unix_socket_directories` (`string`)
:   서버가 클라이언트 애플리케이션의 연결을 받기 위해 대기할 Unix 도메인 소켓의 디렉터리를 지정합니다. 여러 디렉터리를 쉼표로 구분하여 나열하면 여러 소켓을 만들 수 있습니다. 항목 사이의 공백은 무시되며, 디렉터리 이름에 공백이나 쉼표를 포함해야 한다면 이름을 큰따옴표로 감싸세요. 빈 값은 어떤 Unix 도메인 소켓에서도 대기하지 않도록 지정하며, 이 경우 TCP/IP 소켓으로만 서버에 연결할 수 있습니다.

    `@`로 시작하는 값은 추상 네임스페이스에 Unix 도메인 소켓을 만들도록 지정합니다(현재 Linux에서만 지원됨). 이 경우 값은 "디렉터리"를 지정하는 것이 아니라, 파일 시스템 네임스페이스에서와 같은 방식으로 실제 소켓 이름을 계산하는 데 쓰이는 접두사를 지정합니다. 추상 소켓 이름 접두사는 파일 시스템 위치가 아니므로 자유롭게 선택할 수 있지만, 관례상 `@/tmp`처럼 파일 시스템과 비슷한 값을 사용합니다.

    기본값은 일반적으로 `/tmp`이지만 빌드할 때 변경할 수 있습니다. Windows에서는 기본값이 비어 있으며, 이는 기본적으로 Unix 도메인 소켓을 만들지 않는다는 뜻입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    이름이 `.s.PGSQL.nnnn`(`nnnn`은 서버의 포트 번호)인 소켓 파일 자체 외에, `.s.PGSQL.nnnn.lock`이라는 일반 파일이 `unix_socket_directories`의 각 디렉터리에 만들어집니다. 두 파일 모두 절대 수동으로 제거해서는 안 됩니다. 추상 네임스페이스의 소켓에는 잠금 파일을 만들지 않습니다.

<a id="GUC-UNIX-SOCKET-GROUP"></a>`unix_socket_group` (`string`)
:   Unix 도메인 소켓을 소유하는 그룹을 설정합니다. (소켓을 소유하는 사용자는 항상 서버를 시작하는 사용자입니다.) `unix_socket_permissions` 매개변수와 함께 사용하면 Unix 도메인 연결에 대한 추가 접근 제어 메커니즘으로 쓸 수 있습니다. 기본값은 빈 문자열이며, 서버 사용자의 기본 그룹을 사용합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    이 매개변수는 Windows에서 지원되지 않습니다. 어떤 설정이든 무시됩니다. 또한 추상 네임스페이스의 소켓에는 파일 소유자가 없으므로 그 경우에도 이 설정은 무시됩니다.

<a id="GUC-UNIX-SOCKET-PERMISSIONS"></a>`unix_socket_permissions` (`integer`)
:   Unix 도메인 소켓의 접근 권한을 설정합니다. Unix 도메인 소켓은 일반적인 Unix 파일 시스템 권한 집합을 사용합니다. 매개변수 값은 `chmod`와 `umask` 시스템 호출이 받아들이는 형식으로 지정한 숫자 모드여야 합니다. (관례적인 8진수 형식을 사용하려면 숫자가 `0`(영)으로 시작해야 합니다.)

    기본 권한은 `0777`이며, 누구나 연결할 수 있다는 뜻입니다. 합리적인 대안으로는 `0770`(사용자와 그룹만, `unix_socket_group`도 참고)과 `0700`(사용자만)이 있습니다. (Unix 도메인 소켓에서는 쓰기 권한만 의미가 있으므로 읽기나 실행 권한을 설정하거나 취소하는 것은 의미가 없다는 점에 유의하세요.)

    이 접근 제어 메커니즘은 [20장](client-authentication.md)에서 설명하는 메커니즘과 독립적입니다.

    이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    이 매개변수는 소켓 권한을 완전히 무시하는 시스템, 특히 Solaris 10 이후의 Solaris에서는 의미가 없습니다. 그런 시스템에서는 `unix_socket_directories`가 원하는 대상에게만 검색 권한이 제한된 디렉터리를 가리키게 하여 비슷한 효과를 얻을 수 있습니다.

    추상 네임스페이스의 소켓에는 파일 권한이 없으므로 그 경우에도 이 설정은 무시됩니다.

<a id="GUC-BONJOUR"></a>`bonjour` (`boolean`)
:   Bonjour로 서버의 존재를 알리는 기능을 활성화합니다. 기본값은 off입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-BONJOUR-NAME"></a>`bonjour_name` (`string`)
:   Bonjour 서비스 이름을 지정합니다. 이 매개변수를 빈 문자열 `''`(기본값)로 설정하면 컴퓨터 이름을 사용합니다. Bonjour 지원 없이 컴파일된 서버에서는 이 매개변수가 무시됩니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.3.2. TCP 설정 {#RUNTIME-CONFIG-TCP-SETTINGS}

<a id="GUC-TCP-KEEPALIVES-IDLE"></a>`tcp_keepalives_idle` (`integer`)
:   네트워크 활동이 없는 상태가 얼마나 지속되면 운영 체제가 클라이언트에 TCP keepalive 메시지를 보낼지 지정합니다. 단위 없이 값을 지정하면 초로 간주합니다. 값 0(기본값)은 운영 체제의 기본값을 선택합니다. Windows는 시스템 기본값을 읽는 방법을 제공하지 않으므로, Windows에서 0으로 설정하면 이 매개변수는 2시간으로 설정됩니다. 이 매개변수는 `TCP_KEEPIDLE`이나 이에 해당하는 소켓 옵션을 지원하는 시스템과 Windows에서만 지원되며, 다른 시스템에서는 0이어야 합니다. Unix 도메인 소켓으로 연결된 세션에서는 이 매개변수가 무시되고 항상 0으로 읽힙니다.

<a id="GUC-TCP-KEEPALIVES-INTERVAL"></a>`tcp_keepalives_interval` (`integer`)
:   클라이언트가 확인 응답하지 않은 TCP keepalive 메시지를 얼마 후에 다시 전송할지 지정합니다. 단위 없이 값을 지정하면 초로 간주합니다. 값 0(기본값)은 운영 체제의 기본값을 선택합니다. Windows는 시스템 기본값을 읽는 방법을 제공하지 않으므로, Windows에서 0으로 설정하면 이 매개변수는 1초로 설정됩니다. 이 매개변수는 `TCP_KEEPINTVL`이나 이에 해당하는 소켓 옵션을 지원하는 시스템과 Windows에서만 지원되며, 다른 시스템에서는 0이어야 합니다. Unix 도메인 소켓으로 연결된 세션에서는 이 매개변수가 무시되고 항상 0으로 읽힙니다.

<a id="GUC-TCP-KEEPALIVES-COUNT"></a>`tcp_keepalives_count` (`integer`)
:   클라이언트에 대한 서버의 연결이 끊어졌다고 간주하기까지 잃어버려도 되는 TCP keepalive 메시지의 수를 지정합니다. 값 0(기본값)은 운영 체제의 기본값을 선택합니다. 이 매개변수는 `TCP_KEEPCNT`나 이에 해당하는 소켓 옵션을 지원하는 시스템에서만 지원되며(Windows는 포함되지 않음), 다른 시스템에서는 0이어야 합니다. Unix 도메인 소켓으로 연결된 세션에서는 이 매개변수가 무시되고 항상 0으로 읽힙니다.

<a id="GUC-TCP-USER-TIMEOUT"></a>`tcp_user_timeout` (`integer`)
:   전송된 데이터가 확인 응답되지 않은 상태로 얼마나 지속되면 TCP 연결을 강제로 닫을지 지정합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 운영 체제의 기본값을 선택합니다. 이 매개변수는 `TCP_USER_TIMEOUT`을 지원하는 시스템에서만 지원되며(Windows는 포함되지 않음), 다른 시스템에서는 0이어야 합니다. Unix 도메인 소켓으로 연결된 세션에서는 이 매개변수가 무시되고 항상 0으로 읽힙니다.

<a id="GUC-CLIENT-CONNECTION-CHECK-INTERVAL"></a>`client_connection_check_interval` (`integer`)
:   쿼리를 실행하는 동안 클라이언트가 아직 연결되어 있는지 선택적으로 검사하는 시간 간격을 설정합니다. 이 검사는 소켓을 폴링하여 수행되며, 커널이 연결이 닫혔다고 보고하면 오래 실행되는 쿼리를 더 빨리 중단할 수 있게 합니다.

    이 옵션은 Linux, macOS, illumos, BSD 계열 운영 체제가 노출하는 커널 이벤트에 의존하며, 현재 다른 시스템에서는 사용할 수 없습니다.

    단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 `0`이며, 연결 검사를 비활성화합니다. 연결 검사가 없으면 서버는 다음에 소켓과 상호 작용할 때, 즉 데이터를 기다리거나 받거나 보낼 때만 연결이 끊어졌음을 감지합니다.

    네트워크 장애를 포함한 모든 시나리오에서 커널 자체가 끊어진 TCP 연결을 알려진 시간 안에 안정적으로 감지하게 하려면, 운영 체제의 TCP keepalive 설정이나 PostgreSQL의 [tcp_keepalives_idle](#GUC-TCP-KEEPALIVES-IDLE), [tcp_keepalives_interval](#GUC-TCP-KEEPALIVES-INTERVAL), [tcp_keepalives_count](#GUC-TCP-KEEPALIVES-COUNT) 설정을 조정해야 할 수도 있습니다.

## 19.3.3. 인증 {#RUNTIME-CONFIG-CONNECTION-AUTHENTICATION}

<a id="GUC-AUTHENTICATION-TIMEOUT"></a>`authentication_timeout` (`integer`)
:   클라이언트 인증을 완료하는 데 허용되는 최대 시간입니다. 연결하려는 클라이언트가 이 시간 안에 인증 프로토콜을 완료하지 못하면 서버는 연결을 닫습니다. 이렇게 하면 멈춘 클라이언트가 연결을 무기한 차지하는 것을 막을 수 있습니다. 단위 없이 값을 지정하면 초로 간주합니다. 기본값은 1분(`1m`)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-PASSWORD-ENCRYPTION"></a>`password_encryption` (`enum`)
:   [CREATE ROLE](sql-createrole.md) 또는 [ALTER ROLE](sql-alterrole.md)에서 비밀번호를 지정할 때 이 매개변수는 비밀번호를 암호화하는 데 사용할 알고리즘을 결정합니다. 가능한 값은 비밀번호를 SCRAM-SHA-256으로 암호화하는 `scram-sha-256`과 비밀번호를 MD5 해시로 저장하는 `md5`입니다. 기본값은 `scram-sha-256`입니다.

    오래된 클라이언트는 SCRAM 인증 메커니즘을 지원하지 않을 수 있으며, 따라서 SCRAM-SHA-256으로 암호화된 비밀번호와 함께 작동하지 않을 수 있다는 점에 유의하세요. 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

    !!! warning "Warning"

        MD5로 암호화된 비밀번호 지원은 더 이상 사용되지 않으며(deprecated) 향후 PostgreSQL 릴리스에서 제거될 예정입니다. 다른 비밀번호 타입으로 이전하는 방법에 대한 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

<a id="GUC-SCRAM-ITERATIONS"></a>`scram_iterations` (`integer`)
:   SCRAM-SHA-256을 사용하여 비밀번호를 암호화할 때 수행할 계산 반복 횟수입니다. 기본값은 `4096`입니다. 반복 횟수가 많을수록 저장된 비밀번호에 대한 무차별 대입 공격을 더 잘 방어하지만 인증이 느려집니다. 반복 횟수는 암호화할 때 고정되므로, 값을 변경해도 SCRAM-SHA-256으로 암호화된 기존 비밀번호에는 영향이 없습니다. 변경된 값을 사용하려면 새 비밀번호를 설정해야 합니다.

    !!! note "Note"

        역할 비밀번호를 `postgresql.conf` 파일이나 서버 명령줄에 지정된 `scram_iterations` 값과 다른 반복 횟수로 만들었다면, 인증되지 않은 사용자가 연결 시도에 대한 서버 응답의 차이를 관찰하여 해당 역할의 존재를 알아낼 수 있습니다. 이 점이 우려된다면 모든 역할 비밀번호를 만들 때 `scram_iterations`가 `postgresql.conf` 파일이나 서버 명령줄에 지정된 값으로 설정되어 있는지 확인하세요.

<a id="GUC-PASSWORD-EXPIRATION-WARNING-THRESHOLD"></a>`password_expiration_warning_threshold` (`integer`)
:   이 매개변수가 0보다 크면, 비밀번호 인증에 성공했을 때 인증된 역할의 비밀번호가 만료되기까지 남은 시간이 이보다 짧은 경우 서버가 `WARNING`을 내보냅니다. 역할의 비밀번호는 `CREATE ROLE` 또는 `ALTER ROLE`의 `VALID UNTIL` 절에 날짜를 지정한 경우에만 만료된다는 점에 유의하세요. 단위 없이 값을 지정하면 초로 간주합니다. 기본값은 7일입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-MD5-PASSWORD-WARNINGS"></a>`md5_password_warnings` (`boolean`)
:   MD5로 암호화된 비밀번호로 인증에 성공했을 때, 또는 `CREATE ROLE`이나 `ALTER ROLE` 문이 MD5로 암호화된 비밀번호를 설정할 때 MD5 비밀번호의 사용 중단 예고에 대한 `WARNING`을 생성할지 제어합니다. 기본값은 `on`입니다.

<a id="GUC-KRB-SERVER-KEYFILE"></a>`krb_server_keyfile` (`string`)
:   서버의 Kerberos 키 파일 위치를 설정합니다. 기본값은 `FILE:/usr/local/pgsql/etc/krb5.keytab`입니다(디렉터리 부분은 빌드할 때 `sysconfdir`로 지정한 값이며, `pg_config --sysconfdir`로 확인할 수 있습니다). 이 매개변수를 빈 문자열로 설정하면 무시되고 시스템 종속적인 기본값을 사용합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [20.6절](gssapi-auth.md)을 참고하세요.

<a id="GUC-KRB-CASEINS-USERS"></a>`krb_caseins_users` (`boolean`)
:   GSSAPI 사용자 이름을 대소문자 구분 없이 처리할지 설정합니다. 기본값은 `off`(대소문자 구분)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-GSS-ACCEPT-DELEGATION"></a>`gss_accept_delegation` (`boolean`)
:   클라이언트의 GSSAPI 위임을 받아들일지 설정합니다. 기본값은 `off`이며, 클라이언트의 자격 증명을 받아들이지 *않는다는* 뜻입니다. `on`으로 변경하면 서버는 클라이언트가 위임한 자격 증명을 받아들입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-OAUTH-VALIDATOR-LIBRARIES"></a>`oauth_validator_libraries` (`string`)
:   OAuth 연결 토큰을 검증하는 데 사용할 라이브러리를 설정합니다. 검증기 라이브러리를 하나만 제공하면 모든 OAuth 연결에 기본적으로 사용됩니다. 그렇지 않으면 모든 [`oauth` HBA 항목](auth-oauth.md)에서 이 목록 중에서 선택한 `validator`를 명시적으로 설정해야 합니다. 빈 문자열(기본값)로 설정하면 OAuth 연결은 거부됩니다. 이 매개변수는 `postgresql.conf` 파일에서만 설정할 수 있습니다.

    검증기 모듈은 별도로 구현하거나 구해야 합니다. PostgreSQL에는 기본 구현이 포함되어 있지 않습니다. OAuth 검증기 구현에 대한 자세한 내용은 [50장](https://www.postgresql.org/docs/19/oauth-validators.html)을 참고하세요.

## 19.3.4. SSL {#RUNTIME-CONFIG-CONNECTION-SSL}

SSL 설정에 대한 자세한 내용은 [18.9절](ssl-tcp.md)을 참고하세요. TLS 프로토콜을 사용한 전송 암호화를 제어하는 구성 매개변수는 SSL 프로토콜 지원이 중단되었음에도 역사적인 이유로 `ssl`이라는 이름을 사용합니다. 이 맥락에서 SSL은 TLS와 같은 뜻으로 사용됩니다.

<a id="GUC-SSL"></a>`ssl` (`boolean`)
:   SSL 연결을 활성화합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `off`입니다.

<a id="GUC-SSL-CA-FILE"></a>`ssl_ca_file` (`string`)
:   SSL 서버 인증 기관(CA)이 담긴 파일의 이름을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 비어 있으며, CA 파일을 로드하지 않고 클라이언트 인증서 확인도 수행하지 않는다는 뜻입니다.

<a id="GUC-SSL-CERT-FILE"></a>`ssl_cert_file` (`string`)
:   SSL 서버 인증서가 담긴 파일의 이름을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `server.crt`입니다.

<a id="GUC-SSL-CRL-FILE"></a>`ssl_crl_file` (`string`)
:   SSL 클라이언트 인증서 폐기 목록(CRL)이 담긴 파일의 이름을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 비어 있으며, ([ssl_crl_dir](#GUC-SSL-CRL-DIR)이 설정되어 있지 않으면) CRL 파일을 로드하지 않는다는 뜻입니다.

<a id="GUC-SSL-CRL-DIR"></a>`ssl_crl_dir` (`string`)
:   SSL 클라이언트 인증서 폐기 목록(CRL)이 담긴 디렉터리의 이름을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 비어 있으며, ([ssl_crl_file](#GUC-SSL-CRL-FILE)이 설정되어 있지 않으면) CRL을 사용하지 않는다는 뜻입니다.

    디렉터리는 OpenSSL 명령 `openssl rehash` 또는 `c_rehash`로 준비해야 합니다. 자세한 내용은 해당 문서를 참고하세요.

    이 설정을 사용하면 지정한 디렉터리의 CRL은 연결할 때 필요에 따라 로드됩니다. 디렉터리에 새 CRL을 추가할 수 있으며, 추가하면 즉시 사용됩니다. 이는 서버를 시작할 때나 구성을 다시 로드할 때 파일의 CRL을 로드하는 [ssl_crl_file](#GUC-SSL-CRL-FILE)과 다릅니다. 두 설정을 함께 사용할 수 있습니다.

<a id="GUC-SSL-KEY-FILE"></a>`ssl_key_file` (`string`)
:   SSL 서버 개인 키가 담긴 파일의 이름을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `server.key`입니다.

<a id="GUC-SSL-TLS13-CIPHERS"></a>`ssl_tls13_ciphers` (`string`)
:   TLS 버전 1.3을 사용하는 연결에 허용되는 암호 스위트의 목록을 지정합니다. 콜론으로 구분된 목록을 사용하여 여러 암호 스위트를 지정할 수 있습니다. 비워 두면 OpenSSL의 기본 암호 스위트 집합을 사용합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-CIPHERS"></a>`ssl_ciphers` (`string`)
:   TLS 버전 1.2 이하를 사용하는 연결에 허용되는 SSL 암호의 목록을 지정합니다. TLS 버전 1.3 연결은 [ssl_tls13_ciphers](#GUC-SSL-TLS13-CIPHERS)를 참고하세요. 이 설정의 구문과 지원되는 값의 목록은 OpenSSL 패키지의 ciphers 매뉴얼 페이지를 참고하세요. 기본값은 `HIGH:MEDIUM:+3DES:!aNULL`입니다. 특별한 보안 요구 사항이 없다면 보통 기본값이 합리적인 선택입니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    기본값에 대한 설명은 다음과 같습니다.

    <a id="GUC-SSL-CIPHERS-HIGH"></a>`HIGH`
    :   `HIGH` 그룹의 암호(예: AES, Camellia, 3DES)를 사용하는 암호 스위트입니다.

    <a id="GUC-SSL-CIPHERS-MEDIUM"></a>`MEDIUM`
    :   `MEDIUM` 그룹의 암호(예: RC4, SEED)를 사용하는 암호 스위트입니다.

    <a id="GUC-SSL-CIPHERS-PLUS-3DES"></a>`+3DES`
    :   `HIGH`에 대한 OpenSSL의 기본 순서는 3DES를 AES128보다 높게 두므로 문제가 있습니다. 3DES는 AES128보다 보안성이 낮고 훨씬 느리므로 이는 잘못된 순서입니다. `+3DES`는 이를 다른 모든 `HIGH`와 `MEDIUM` 암호 뒤로 옮깁니다.

    <a id="GUC-SSL-CIPHERS-NOT-ANULL"></a>`!aNULL`
    :   인증을 수행하지 않는 익명 암호 스위트를 비활성화합니다. 이런 암호 스위트는 MITM 공격에 취약하므로 사용해서는 안 됩니다.

    사용 가능한 암호 스위트의 세부 사항은 OpenSSL 버전에 따라 다릅니다. 현재 설치된 OpenSSL 버전의 실제 세부 사항을 보려면 `openssl ciphers -v 'HIGH:MEDIUM:+3DES:!aNULL'` 명령을 사용하세요. 이 목록은 런타임에 서버 키 타입에 따라 필터링된다는 점에 유의하세요.

<a id="GUC-SSL-PREFER-SERVER-CIPHERS"></a>`ssl_prefer_server_ciphers` (`boolean`)
:   클라이언트의 SSL 암호 선호도가 아니라 서버의 선호도를 사용할지 지정합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `on`입니다.

    9.4 이전의 PostgreSQL 버전에는 이 설정이 없으며 항상 클라이언트의 선호도를 사용합니다. 이 설정은 주로 그런 버전과의 하위 호환성을 위한 것입니다. 서버가 적절하게 구성되어 있을 가능성이 더 크므로 보통 서버의 선호도를 사용하는 것이 더 좋습니다.

<a id="GUC-SSL-GROUPS"></a>`ssl_groups` (`string`)
:   TLS 키 교환에 사용할 명명된 그룹을 지정합니다. 연결하는 모든 클라이언트가 이를 지원해야 합니다. 콜론으로 구분된 목록을 사용하여 여러 그룹을 지정할 수 있습니다. 서버 인증서가 사용하는 키 타입과 일치할 필요는 없습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `X25519:prime256v1`입니다.

    !!! note "Note"

        OpenSSL이 FIPS 모드로 구성된 경우 `X25519`는 허용되지 않으므로, FIPS 모드를 활성화할 때는 서버 구성에서 제거해야 합니다.

    가장 흔한 그룹의 OpenSSL 이름은 `prime256v1`(NIST P-256), `secp384r1`(NIST P-384), `secp521r1`(NIST P-521)입니다. 사용 가능한 그룹의 일부 목록은 `openssl ecparam -list_curves` 명령으로 볼 수 있습니다. 다만 그중 일부는 TLS에 사용할 수 없으며, 지원되는 많은 그룹 이름과 별칭이 빠져 있습니다.

    18.0 이전의 PostgreSQL 버전에서는 이 설정의 이름이 `ssl_ecdh_curve`였고 단일 값만 받아들였습니다.

<a id="GUC-SSL-MIN-PROTOCOL-VERSION"></a>`ssl_min_protocol_version` (`enum`)
:   사용할 최소 SSL/TLS 프로토콜 버전을 설정합니다. 현재 유효한 값은 `TLSv1`, `TLSv1.1`, `TLSv1.2`, `TLSv1.3`입니다. 오래된 버전의 OpenSSL 라이브러리는 모든 값을 지원하지는 않으며, 지원되지 않는 설정을 선택하면 오류가 발생합니다. TLS 1.0 이전의 프로토콜 버전, 즉 SSL 버전 2와 3은 항상 비활성화됩니다.

    기본값은 `TLSv1.2`이며, 이 글을 쓰는 시점의 업계 모범 사례를 충족합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-MAX-PROTOCOL-VERSION"></a>`ssl_max_protocol_version` (`enum`)
:   사용할 최대 SSL/TLS 프로토콜 버전을 설정합니다. 유효한 값은 [ssl_min_protocol_version](#GUC-SSL-MIN-PROTOCOL-VERSION)과 같으며, 추가로 모든 프로토콜 버전을 허용하는 빈 문자열을 사용할 수 있습니다. 기본값은 모든 버전을 허용하는 것입니다. 최대 프로토콜 버전 설정은 주로 테스트할 때나 일부 구성 요소가 새로운 프로토콜로 작동하는 데 문제가 있을 때 유용합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-DH-PARAMS-FILE"></a>`ssl_dh_params_file` (`string`)
:   이른바 임시(ephemeral) DH 계열 SSL 암호에 사용되는 Diffie-Hellman 매개변수가 담긴 파일의 이름을 지정합니다. 기본값은 비어 있으며, 이 경우 컴파일할 때 포함된 기본 DH 매개변수를 사용합니다. 사용자 정의 DH 매개변수를 사용하면 공격자가 잘 알려진 컴파일된 DH 매개변수를 해독하더라도 노출이 줄어듭니다. `openssl dhparam -out dhparams.pem 2048` 명령으로 자신의 DH 매개변수 파일을 만들 수 있습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-PASSPHRASE-COMMAND"></a>`ssl_passphrase_command` (`string`)
:   개인 키 같은 SSL 파일을 복호화하기 위한 암호문(passphrase)을 얻어야 할 때 호출할 외부 명령을 설정합니다. 기본적으로 이 매개변수는 비어 있으며, 내장된 프롬프트 메커니즘을 사용한다는 뜻입니다.

    명령은 암호문을 표준 출력으로 출력하고 코드 0으로 종료해야 합니다. 매개변수 값에서 `%p`는 프롬프트 문자열로 바뀝니다. (리터럴 `%`는 `%%`로 쓰세요.) 프롬프트 문자열에는 공백이 들어 있을 가능성이 크므로 적절히 따옴표로 감싸야 한다는 점에 유의하세요. 출력 끝에 줄 바꿈이 있으면 하나를 제거합니다.

    명령이 실제로 사용자에게 암호문을 물어야 하는 것은 아닙니다. 파일에서 읽거나 키체인 기능에서 얻거나 비슷한 방법을 사용할 수 있습니다. 선택한 메커니즘이 충분히 안전한지 확인하는 것은 사용자의 책임입니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-PASSPHRASE-COMMAND-SUPPORTS-RELOAD"></a>`ssl_passphrase_command_supports_reload` (`boolean`)
:   이 매개변수는 구성을 다시 로드하는 중에 키 파일에 암호문이 필요한 경우에도 `ssl_passphrase_command`로 설정한 암호문 명령을 호출할지 결정합니다. 이 매개변수가 `off`(기본값)이면 다시 로드하는 동안 `ssl_passphrase_command`가 무시되고, 암호문이 필요한 경우 SSL 구성은 다시 로드되지 않습니다. 이 설정은 프롬프트에 TTY가 필요한 명령에 적합한데, 서버가 실행 중일 때는 TTY를 사용할 수 없을 수 있기 때문입니다. 예를 들어 암호문을 파일에서 얻는 경우에는 이 매개변수를 on으로 설정하는 것이 적절할 수 있습니다.

    Windows에서는 플랫폼의 프로세스 모델이 다르기 때문에 모든 연결이 구성을 다시 로드하므로, Windows에서 실행할 때는 이 매개변수를 `on`으로 설정해야 합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SSL-SNI"></a>`ssl_sni` (`boolean`)
:   SSL 연결에 대한 SNI 구성을 활성화합니다. `on`으로 설정하면 [hosts_file](runtime-config-file-locations.md#GUC-HOSTS-FILE)의 호스트 구성을 사용합니다. 자세한 내용은 [18.9.6절](ssl-tcp.md#SSL-SNI)을 참고하세요.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `off`입니다.
