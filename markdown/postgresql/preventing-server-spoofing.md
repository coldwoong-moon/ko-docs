<!-- 원문: https://www.postgresql.org/docs/19/preventing-server-spoofing.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.7. 서버 스푸핑 방지 {#PREVENTING-SERVER-SPOOFING}

서버가 실행 중인 동안에는 악의적인 사용자가 정상적인 데이터베이스 서버를 대신할 수 없습니다. 하지만 서버가 중지되어 있을 때는 로컬 사용자가 자신의 서버를 시작하여 정상적인 서버로 위장(스푸핑)할 수 있습니다. 위장 서버는 클라이언트가 보낸 비밀번호와 쿼리를 읽을 수 있지만, 디렉터리 권한 덕분에 `PGDATA` 디렉터리는 여전히 안전하므로 데이터를 반환할 수는 없습니다. 어떤 사용자든 데이터베이스 서버를 시작할 수 있기 때문에 스푸핑이 가능하며, 클라이언트는 특별히 구성하지 않는 한 유효하지 않은 서버를 식별할 수 없습니다.

`local` 연결의 스푸핑을 막는 한 가지 방법은 신뢰할 수 있는 로컬 사용자만 쓰기 권한을 갖는 Unix 도메인 소켓 디렉터리([unix_socket_directories](runtime-config-connection.md#GUC-UNIX-SOCKET-DIRECTORIES))를 사용하는 것입니다. 그러면 악의적인 사용자가 그 디렉터리에 자신의 소켓 파일을 만들 수 없습니다. 일부 애플리케이션이 여전히 소켓 파일로 `/tmp`를 참조하여 스푸핑에 취약할 수 있다는 점이 걱정된다면, 운영 체제가 시작할 때 재배치된 소켓 파일을 가리키는 심볼릭 링크 `/tmp/.s.PGSQL.5432`를 만드세요. 심볼릭 링크가 제거되지 않도록 `/tmp` 정리 스크립트도 수정해야 할 수 있습니다.

`local` 연결을 위한 또 다른 방법은 클라이언트가 [`requirepeer`](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-REQUIREPEER)를 사용하여 소켓에 연결된 서버 프로세스의 필수 소유자를 지정하는 것입니다.

TCP 연결의 스푸핑을 막으려면 SSL 인증서를 사용하고 클라이언트가 서버의 인증서를 확인하도록 하거나, GSSAPI 암호화를 사용하세요(별도의 연결이라면 둘 다 사용할 수도 있습니다).

SSL로 스푸핑을 막으려면 서버가 `hostssl` 연결만 받아들이도록 구성하고([20.1절](auth-pg-hba-conf.md)) SSL 키와 인증서 파일을 갖추어야 합니다([18.9절](ssl-tcp.md)). TCP 클라이언트는 `sslmode=verify-ca` 또는 `verify-full`을 사용하여 연결하고 적절한 루트 인증서 파일을 설치해 두어야 합니다([32.19.1절](https://www.postgresql.org/docs/19/libpq-ssl.html#LIBQ-SSL-CERTIFICATES)). 또는 `sslrootcert=system`을 사용하여 SSL 구현이 정의한 [시스템 CA 풀](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-SSLROOTCERT)을 사용할 수 있습니다. 이 경우 공개 CA가 서명한 인증서를 얻는 것은 일반적으로 아주 쉬우므로, 안전을 위해 `sslmode=verify-full`이 강제됩니다.

네트워크를 통해 [scram-sha-256](auth-password.md) 비밀번호 인증을 사용할 때 서버 스푸핑이 일어나지 않게 하려면, SSL을 사용하고 앞 단락에서 설명한 스푸핑 방지 방법 중 하나로 서버에 연결해야 합니다. 또한 libpq의 SCRAM 구현은 인증 교환 전체를 보호할 수 없지만, `channel_binding=require` 연결 매개변수를 사용하면 서버 스푸핑을 완화할 수 있습니다. 악성 서버를 사용하여 SCRAM 교환을 가로챈 공격자는 오프라인 분석으로 클라이언트의 해시된 비밀번호를 알아낼 가능성이 있습니다.

GSSAPI로 스푸핑을 막으려면 서버가 `hostgssenc` 연결만 받아들이도록 구성하고([20.1절](auth-pg-hba-conf.md)) 이 연결에 `gss` 인증을 사용해야 합니다. TCP 클라이언트는 `gssencmode=require`를 사용하여 연결해야 합니다.
