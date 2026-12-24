<!-- 원문: https://www.postgresql.org/docs/19/libpq-ssl.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.19. SSL 지원 {#LIBPQ-SSL}

PostgreSQL은 보안을 강화하기 위해 TLS 프로토콜을 사용하는 SSL 연결로 클라이언트/서버 통신을 암호화하는 기능을 기본적으로 지원합니다. 서버 쪽 SSL 기능에 관한 자세한 내용은 [18.9절](ssl-tcp.md)을 참고하세요.

libpq는 시스템 전체 OpenSSL 구성 파일을 읽습니다. 기본적으로 이 파일의 이름은 `openssl.cnf`이며 `openssl version -d`가 보고하는 디렉터리에 있습니다. 환경 변수 `OPENSSL_CONF`를 원하는 구성 파일의 이름으로 설정하여 이 기본값을 재정의할 수 있습니다.

## 32.19.1. 클라이언트의 서버 인증서 검증 {#LIBQ-SSL-CERTIFICATES}

기본적으로 PostgreSQL은 서버 인증서를 전혀 검증하지 않습니다. 이는 (예를 들어 DNS 레코드를 수정하거나 서버 IP 주소를 가로채서) 클라이언트가 알지 못하는 사이에 서버의 신원을 위장할 수 있다는 뜻입니다. 위장을 막으려면 클라이언트가 신뢰 체인을 통해 서버의 신원을 검증할 수 있어야 합니다. 신뢰 체인은 한 컴퓨터에 루트(자체 서명된) 인증 기관(CA) 인증서를 두고, 다른 컴퓨터에 루트 인증서로 *서명된* 리프 인증서를 두어 만듭니다. 루트 인증서로 서명되고 리프 인증서에 서명하는 "중간" 인증서를 사용할 수도 있습니다.

클라이언트가 서버의 신원을 검증할 수 있게 하려면 클라이언트에 루트 인증서를 두고, 서버에 루트 인증서로 서명된 리프 인증서를 두세요. 서버가 클라이언트의 신원을 검증할 수 있게 하려면 서버에 루트 인증서를 두고, 클라이언트에 루트 인증서로 서명된 리프 인증서를 두세요. 하나 이상의 중간 인증서(보통 리프 인증서와 함께 저장됨)를 사용하여 리프 인증서를 루트 인증서에 연결할 수도 있습니다.

신뢰 체인이 만들어지면, 클라이언트가 서버가 보낸 리프 인증서를 검증하는 방법은 두 가지입니다. 매개변수 `sslmode`가 `verify-ca`로 설정되어 있으면, libpq는 클라이언트에 저장된 루트 인증서까지 인증서 체인을 확인하여 서버를 신뢰할 수 있는지 검증합니다. `sslmode`가 `verify-full`로 설정되어 있으면, libpq는 서버 호스트 이름이 서버 인증서에 저장된 이름과 일치하는지*도* 검증합니다. 서버 인증서를 검증할 수 없으면 SSL 연결이 실패합니다. 보안에 민감한 대부분의 환경에서는 `verify-full`을 권장합니다.

`verify-full` 모드에서는 호스트 이름을 인증서의 주체 대체 이름(Subject Alternative Name) 어트리뷰트(SAN)와 비교하거나, `dNSName` 유형의 SAN이 없으면 일반 이름(Common Name) 어트리뷰트와 비교합니다. 인증서의 이름 어트리뷰트가 별표(`*`)로 시작하면 별표는 와일드카드로 취급되며, 점(`.`)을 *제외한* 모든 문자와 일치합니다. 이는 인증서가 하위 도메인과는 일치하지 않는다는 뜻입니다. 호스트 이름 대신 IP 주소를 사용하여 연결하면, (DNS 조회를 하지 않고) IP 주소를 `iPAddress`나 `dNSName` 유형의 SAN과 비교합니다. `iPAddress` SAN이 없고 일치하는 `dNSName` SAN도 없으면 호스트 IP 주소를 일반 이름 어트리뷰트와 비교합니다.

!!! note "Note"

    이전 버전의 PostgreSQL과의 하위 호환성을 위해, 호스트 IP 주소는 [RFC 6125](https://datatracker.ietf.org/doc/html/rfc6125)와 다른 방식으로 검증됩니다. 호스트 IP 주소는 항상 `iPAddress` SAN뿐만 아니라 `dNSName` SAN과도 비교하며, 관련 SAN이 없으면 일반 이름 어트리뷰트와 비교할 수 있습니다.

서버 인증서를 검증할 수 있게 하려면 사용자의 홈 디렉터리에 있는 `~/.postgresql/root.crt` 파일에 하나 이상의 루트 인증서를 두어야 합니다. (Microsoft Windows에서 이 파일의 이름은 `%APPDATA%\postgresql\root.crt`입니다.) 서버가 보낸 인증서 체인을 클라이언트에 저장된 루트 인증서에 연결하는 데 중간 인증서가 필요하면, 중간 인증서도 이 파일에 추가해야 합니다.

`~/.postgresql/root.crl` 파일(Microsoft Windows에서는 `%APPDATA%\postgresql\root.crl`)이 존재하면 인증서 폐기 목록(CRL) 항목도 검사합니다.

루트 인증서 파일과 CRL의 위치는 연결 매개변수 `sslrootcert`와 `sslcrl` 또는 환경 변수 `PGSSLROOTCERT`와 `PGSSLCRL`을 설정하여 변경할 수 있습니다. `sslcrldir`이나 환경 변수 `PGSSLCRLDIR`을 사용하여 CRL 파일이 들어 있는 디렉터리를 지정할 수도 있습니다.

!!! note "Note"

    이전 버전의 PostgreSQL과의 하위 호환성을 위해, 루트 CA 파일이 존재하면 `sslmode=require`의 동작은 `verify-ca`의 동작과 같습니다. 즉, 서버 인증서를 CA에 대해 검증합니다. 이 동작에 의존하는 것은 권장하지 않으며, 인증서 검증이 필요한 애플리케이션은 항상 `verify-ca`나 `verify-full`을 사용해야 합니다.

## 32.19.2. 클라이언트 인증서 {#LIBPQ-SSL-CLIENTCERT}

서버가 클라이언트의 리프 인증서를 요청하여 클라이언트의 신원을 검증하려고 하면, libpq는 사용자의 홈 디렉터리에 있는 `~/.postgresql/postgresql.crt` 파일에 저장된 인증서를 보냅니다. 이 인증서는 서버가 신뢰하는 루트 인증서까지 체인으로 이어져야 합니다. 일치하는 개인 키 파일 `~/.postgresql/postgresql.key`도 있어야 합니다. Microsoft Windows에서 이 파일들의 이름은 `%APPDATA%\postgresql\postgresql.crt`와 `%APPDATA%\postgresql\postgresql.key`입니다. 인증서 파일과 키 파일의 위치는 연결 매개변수 `sslcert`와 `sslkey` 또는 환경 변수 `PGSSLCERT`와 `PGSSLKEY`로 재정의할 수 있습니다.

Unix 시스템에서 개인 키 파일의 권한은 다른 모든 사용자(world)나 그룹의 접근을 허용하지 않아야 합니다. `chmod 0600 ~/.postgresql/postgresql.key`와 같은 명령으로 이렇게 할 수 있습니다. 또는 파일을 root가 소유하고 그룹 읽기 접근을 허용할 수 있습니다(즉, `0640` 권한). 그 설정은 운영 체제가 인증서 파일과 키 파일을 관리하는 설치 환경을 위한 것입니다. 그런 경우 libpq의 사용자를 그 인증서 파일과 키 파일에 접근할 수 있는 그룹의 멤버로 만들어야 합니다. (Microsoft Windows에서는 `%APPDATA%\postgresql` 디렉터리가 안전한 것으로 간주되므로 파일 권한 검사를 하지 않습니다.)

`postgresql.crt`의 첫 번째 인증서는 클라이언트의 개인 키와 일치해야 하므로 클라이언트의 인증서여야 합니다. 선택적으로 파일에 "중간" 인증서를 덧붙일 수 있습니다. 이렇게 하면 서버([ssl_ca_file](runtime-config-connection.md#GUC-SSL-CA-FILE))에 중간 인증서를 저장하지 않아도 됩니다.

인증서와 키는 PEM 또는 ASN.1 DER 형식일 수 있습니다.

키는 평문으로 저장하거나, AES-128처럼 OpenSSL이 지원하는 알고리즘을 사용하여 암호문(passphrase)으로 암호화하여 저장할 수 있습니다. 키를 암호화하여 저장하면 연결 옵션 [sslpassword](libpq-connect.md#LIBPQ-CONNECT-SSLPASSWORD)로 암호문을 제공할 수 있습니다. 암호화된 키를 제공했는데 `sslpassword` 옵션이 없거나 비어 있으면, TTY를 사용할 수 있는 경우 OpenSSL이 `Enter PEM pass phrase:` 프롬프트로 비밀번호를 대화형으로 요청합니다. 애플리케이션은 자체 키 비밀번호 콜백을 제공하여 클라이언트 인증서 프롬프트와 `sslpassword` 매개변수의 처리를 재정의할 수 있습니다. [`PQsetSSLKeyPassHook_OpenSSL`](libpq-connect.md#LIBPQ-PQSETSSLKEYPASSHOOK-OPENSSL)을 참고하세요.

인증서를 만드는 방법은 [18.9.5절](ssl-tcp.md#SSL-CERTIFICATE-CREATION)을 참고하세요.

## 32.19.3. 여러 모드에서 제공되는 보호 {#LIBPQ-SSL-PROTECTION}

`sslmode` 매개변수의 여러 값은 서로 다른 수준의 보호를 제공합니다. SSL은 세 가지 유형의 공격에 대한 보호를 제공할 수 있습니다.

도청
:   제삼자가 클라이언트와 서버 사이의 네트워크 트래픽을 살펴볼 수 있으면, 연결 정보(사용자 이름과 비밀번호 포함)와 전달되는 데이터를 모두 읽을 수 있습니다. SSL은 이를 막기 위해 암호화를 사용합니다.

중간자(Man-in-the-middle, MITM)
:   제삼자가 클라이언트와 서버 사이를 지나가는 데이터를 수정할 수 있으면, 서버인 척할 수 있으므로 *데이터가 암호화되어 있더라도* 데이터를 보고 수정할 수 있습니다. 그런 다음 제삼자는 연결 정보와 데이터를 원래 서버로 전달하여 이 공격을 감지할 수 없게 만들 수 있습니다. 이를 수행하는 일반적인 수단에는 DNS 포이즈닝과 주소 하이재킹이 있으며, 이로 인해 클라이언트가 의도한 것과 다른 서버로 안내됩니다. 이를 달성할 수 있는 다른 공격 방법도 여러 가지 있습니다. SSL은 이를 막기 위해 인증서 검증을 사용하여 서버를 클라이언트에 인증합니다.

사칭
:   제삼자가 권한이 부여된 클라이언트인 척할 수 있으면, 접근해서는 안 되는 데이터에 쉽게 접근할 수 있습니다. 일반적으로 이는 안전하지 않은 비밀번호 관리로 인해 일어날 수 있습니다. SSL은 이를 막기 위해 클라이언트 인증서를 사용하여 유효한 인증서를 가진 사람만 서버에 접근할 수 있게 합니다.

연결이 SSL로 보호된다는 것을 확실히 하려면, 연결이 맺어지기 전에 *클라이언트와 서버 모두*에 SSL 사용이 구성되어 있어야 합니다. 서버에만 구성되어 있으면, 클라이언트는 서버가 높은 보안을 요구한다는 것을 알기 전에 민감한 정보(예: 비밀번호)를 보내게 될 수 있습니다. libpq에서는 `sslmode` 매개변수를 `verify-full`이나 `verify-ca`로 설정하고, 검증에 사용할 루트 인증서를 시스템에 제공하여 안전한 연결을 보장할 수 있습니다. 이는 암호화된 웹 브라우징에 `https` URL을 사용하는 것과 비슷합니다.

서버가 인증되고 나면 클라이언트는 민감한 데이터를 전달할 수 있습니다. 이는 이 시점까지 클라이언트가 인증에 인증서가 사용될지 알 필요가 없으며, 따라서 이를 서버 구성에만 지정해도 안전하다는 뜻입니다.

모든 SSL 옵션에는 암호화와 키 교환의 형태로 오버헤드가 따르므로, 성능과 보안 사이에서 절충해야 합니다. [표 32.1](#LIBPQ-SSL-SSLMODE-STATEMENTS)은 여러 `sslmode` 값이 어떤 위험으로부터 보호하는지, 그리고 보안과 오버헤드에 관해 어떤 입장을 나타내는지 보여 줍니다.

<a id="LIBPQ-SSL-SSLMODE-STATEMENTS"></a>**표 32.1. SSL 모드 설명**

| `sslmode` | 도청 보호 | MITM 보호 | 입장 |
| --- | --- | --- | --- |
| `disable` | 아니요 | 아니요 | 보안에 신경 쓰지 않으며, 암호화의 오버헤드를 부담하고 싶지 않습니다. |
| `allow` | 경우에 따라 다름 | 아니요 | 보안에 신경 쓰지 않지만, 서버가 고집하면 암호화의 오버헤드를 부담하겠습니다. |
| `prefer` | 경우에 따라 다름 | 아니요 | 암호화에 신경 쓰지 않지만, 서버가 지원하면 암호화의 오버헤드를 부담하고 싶습니다. |
| `require` | 예 | 아니요 | 데이터가 암호화되기를 원하며, 오버헤드를 받아들입니다. 항상 원하는 서버에 연결되도록 네트워크가 보장해 줄 것이라고 신뢰합니다. |
| `verify-ca` | 예 | CA 정책에 따라 다름 | 데이터가 암호화되기를 원하며, 오버헤드를 받아들입니다. 신뢰하는 서버에 연결된다는 것을 확실히 하고 싶습니다. |
| `verify-full` | 예 | 예 | 데이터가 암호화되기를 원하며, 오버헤드를 받아들입니다. 신뢰하는 서버에 연결되고, 그 서버가 지정한 서버라는 것을 확실히 하고 싶습니다. |

`verify-ca`와 `verify-full`의 차이는 루트 CA의 정책에 따라 달라집니다. 공개 CA를 사용하면 `verify-ca`는 *다른 누군가가* 그 CA에 등록했을 수 있는 서버에 대한 연결을 허용합니다. 이 경우에는 항상 `verify-full`을 사용해야 합니다. 로컬 CA나 심지어 자체 서명된 인증서를 사용하면, `verify-ca`를 사용하는 것만으로 충분한 보호를 제공하는 경우가 많습니다.

`sslmode`의 기본값은 `prefer`입니다. 표에 나온 것처럼 이는 보안 관점에서는 의미가 없으며, 가능하면 성능 오버헤드만 약속할 뿐입니다. 하위 호환성을 위해서만 기본값으로 제공되며, 안전한 배포에는 권장하지 않습니다.

## 32.19.4. SSL 클라이언트 파일 사용 {#LIBPQ-SSL-FILEUSAGE}

[표 32.2](#LIBPQ-SSL-FILE-USAGE)는 클라이언트의 SSL 설정과 관련된 파일을 요약합니다.

<a id="LIBPQ-SSL-FILE-USAGE"></a>**표 32.2. libpq/클라이언트 SSL 파일 사용**

| 파일 | 내용 | 효과 |
| --- | --- | --- |
| `~/.postgresql/postgresql.crt` | 클라이언트 인증서 | 서버로 보냄 |
| `~/.postgresql/postgresql.key` | 클라이언트 개인 키 | 클라이언트 인증서를 소유자가 보냈음을 증명합니다. 인증서 소유자를 신뢰할 수 있음을 나타내지는 않습니다 |
| `~/.postgresql/root.crt` | 신뢰할 수 있는 인증 기관 | 신뢰할 수 있는 인증 기관이 서버 인증서에 서명했는지 확인합니다 |
| `~/.postgresql/root.crl` | 인증 기관이 폐기한 인증서 | 서버 인증서가 이 목록에 있으면 안 됩니다 |

## 32.19.5. SSL 라이브러리 초기화 {#LIBPQ-SSL-INITIALIZE}

OpenSSL 버전 1.0.2 이하를 사용하면서 이전 버전의 PostgreSQL과 호환되어야 하는 애플리케이션은 SSL 라이브러리를 사용하기 전에 초기화해야 합니다. `libssl` 및/또는 `libcrypto` 라이브러리를 초기화하는 애플리케이션은 [`PQinitOpenSSL`](#LIBPQ-PQINITOPENSSL)을 호출하여 `libssl` 및/또는 `libcrypto` 라이브러리를 애플리케이션이 이미 초기화했음을 libpq에 알려야 하며, 그러면 libpq가 그 라이브러리를 다시 초기화하지 않습니다. 하지만 OpenSSL 버전 1.1.0 이상을 사용할 때는 중복 초기화가 더 이상 문제가 되지 않으므로 이렇게 할 필요가 없습니다.

사용 방법에 관한 자세한 내용은 대상으로 하는 PostgreSQL 버전의 문서를 참고하세요.

<a id="LIBPQ-PQINITOPENSSL"></a>`PQinitOpenSSL`
:   애플리케이션이 초기화할 보안 라이브러리를 선택할 수 있게 합니다.

    ```text
    void PQinitOpenSSL(int do_ssl, int do_crypto);
    ```

    이 함수는 사용 중단되었고 하위 호환성을 위해서만 존재하며, 아무 일도 하지 않습니다.

<a id="LIBPQ-PQINITSSL"></a>`PQinitSSL`
:   애플리케이션이 초기화할 보안 라이브러리를 선택할 수 있게 합니다.

    ```text
    void PQinitSSL(int do_ssl);
    ```

    이 함수는 `PQinitOpenSSL(do_ssl, do_ssl)`과 동등합니다. 이 함수는 사용 중단되었고 하위 호환성을 위해서만 존재하며, 아무 일도 하지 않습니다.

    [`PQinitSSL`](#LIBPQ-PQINITSSL)과 [`PQinitOpenSSL`](#LIBPQ-PQINITOPENSSL)은 하위 호환성을 위해 유지되지만, PostgreSQL 18부터는 더 이상 필요하지 않습니다. [`PQinitSSL`](#LIBPQ-PQINITSSL)은 PostgreSQL 8.0부터 존재했고 [`PQinitOpenSSL`](#LIBPQ-PQINITOPENSSL)은 PostgreSQL 8.4에서 추가되었으므로, 이전 버전의 libpq와 함께 동작해야 하는 애플리케이션에는 [`PQinitSSL`](#LIBPQ-PQINITSSL)이 더 나을 수 있습니다.
