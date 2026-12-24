<!-- 원문: https://www.postgresql.org/docs/19/auth-trust.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.4. trust 인증 {#AUTH-TRUST}

`trust` 인증을 지정하면 PostgreSQL은 서버에 연결할 수 있는 누구나 자신이 지정한 어떤 데이터베이스 사용자 이름(슈퍼유저 이름 포함)으로든 데이터베이스에 접근할 권한이 있다고 가정합니다. 물론 `database`와 `user` 열의 제한은 여전히 적용됩니다. 이 방법은 서버 연결에 대해 운영 체제 수준의 보호가 충분할 때만 사용해야 합니다.

`trust` 인증은 단일 사용자 워크스테이션의 로컬 연결에 적합하고 매우 편리합니다. 다중 사용자 머신에서는 보통 그 자체만으로는 적절하지 *않습니다*. 하지만 파일 시스템 권한을 사용하여 서버의 Unix 도메인 소켓 파일에 대한 접근을 제한하면 다중 사용자 머신에서도 `trust`를 사용할 수 있습니다. 그렇게 하려면 [19.3절](runtime-config-connection.md)에 설명된 대로 `unix_socket_permissions`(그리고 필요하면 `unix_socket_group`) 구성 매개변수를 설정하세요. 또는 `unix_socket_directories` 구성 매개변수를 설정하여 소켓 파일을 적절히 제한된 디렉터리에 둘 수 있습니다.

파일 시스템 권한을 설정하는 것은 Unix 소켓 연결에만 도움이 됩니다. 로컬 TCP/IP 연결은 파일 시스템 권한으로 제한되지 않습니다. 따라서 로컬 보안을 위해 파일 시스템 권한을 사용하려면 `pg_hba.conf`에서 `host ... 127.0.0.1 ...` 줄을 제거하거나 `trust`가 아닌 인증 방법으로 변경하세요.

`trust` 인증은 `trust`를 지정하는 `pg_hba.conf` 줄로 서버 연결이 허용된 모든 머신의 모든 사용자를 신뢰하는 경우에만 TCP/IP 연결에 적합합니다. localhost(127.0.0.1)에서의 연결이 아닌 TCP/IP 연결에 `trust`를 사용하는 것이 합리적인 경우는 드뭅니다.
