<!-- 원문: https://www.postgresql.org/docs/19/ssl-tcp.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.9. SSL을 사용한 안전한 TCP/IP 연결 {#SSL-TCP}

PostgreSQL은 보안을 강화하기 위해 SSL 연결을 사용하여 클라이언트/서버 통신을 암호화하는 기능을 기본적으로 지원합니다. 이를 위해서는 클라이언트와 서버 시스템 모두에 OpenSSL이 설치되어 있어야 하고, PostgreSQL을 빌드할 때 지원을 활성화해야 합니다([17장](installation.md) 참고).

SSL과 TLS라는 용어는 TLS 프로토콜을 사용하는 안전한 암호화 연결을 뜻하는 말로 서로 바꾸어 쓰는 경우가 많습니다. SSL 프로토콜은 TLS 프로토콜의 전신이며, SSL 프로토콜이 더 이상 지원되지 않음에도 암호화된 연결을 가리키는 데 여전히 SSL이라는 용어를 사용합니다. PostgreSQL에서는 SSL과 TLS를 같은 뜻으로 사용합니다.

## 18.9.1. 기본 설정 {#SSL-SETUP}

SSL 지원을 포함하여 컴파일했다면, `postgresql.conf`에서 [ssl](runtime-config-connection.md#GUC-SSL) 매개변수를 `on`으로 설정하여 TLS 프로토콜을 사용한 암호화 연결 지원을 활성화한 상태로 PostgreSQL 서버를 시작할 수 있습니다. 서버는 같은 TCP 포트에서 일반 연결과 SSL 연결을 모두 받으며, 연결하는 클라이언트와 SSL을 사용할지 협상합니다. 기본적으로 이는 클라이언트의 선택에 달려 있습니다. 일부 또는 모든 연결에 SSL 사용을 요구하도록 서버를 설정하는 방법은 [20.1절](auth-pg-hba-conf.md)을 참고하세요.

SSL 모드로 시작하려면 서버 인증서와 개인 키가 담긴 파일이 있어야 합니다. 기본적으로 이 파일들은 서버의 데이터 디렉터리에 각각 `server.crt`와 `server.key`라는 이름으로 있어야 하지만, 구성 매개변수 [ssl_cert_file](runtime-config-connection.md#GUC-SSL-CERT-FILE)과 [ssl_key_file](runtime-config-connection.md#GUC-SSL-KEY-FILE)을 사용하여 다른 이름과 위치를 지정할 수 있습니다.

Unix 시스템에서 `server.key`의 권한은 다른 사용자나 그룹의 모든 접근을 허용하지 않아야 합니다. `chmod 0600 server.key` 명령으로 이렇게 할 수 있습니다. 또는 파일을 root가 소유하고 그룹에 읽기 권한을 줄 수도 있습니다(즉 `0640` 권한). 이 설정은 운영 체제가 인증서와 키 파일을 관리하는 설치를 위한 것입니다. 그런 경우 PostgreSQL 서버를 실행하는 사용자를 해당 인증서와 키 파일에 접근할 수 있는 그룹의 멤버로 만들어야 합니다.

데이터 디렉터리가 그룹 읽기 접근을 허용한다면, 위에서 설명한 보안 요구 사항을 지키기 위해 인증서 파일을 데이터 디렉터리 밖에 두어야 할 수도 있습니다. 일반적으로 그룹 접근은 권한이 없는 사용자가 데이터베이스를 백업할 수 있도록 활성화하는데, 이 경우 백업 소프트웨어가 인증서 파일을 읽을 수 없어 오류가 발생할 가능성이 큽니다.

개인 키가 암호문(passphrase)으로 보호되어 있으면, 서버는 암호문을 묻고 입력될 때까지 시작하지 않습니다. 기본적으로 암호문을 사용하면 서버를 다시 시작하지 않고 서버의 SSL 구성을 변경하는 기능이 비활성화되지만, [ssl_passphrase_command_supports_reload](runtime-config-connection.md#GUC-SSL-PASSPHRASE-COMMAND-SUPPORTS-RELOAD)를 참고하세요. 또한 Windows에서는 암호문으로 보호된 개인 키를 전혀 사용할 수 없습니다.

`server.crt`의 첫 번째 인증서는 서버의 개인 키와 일치해야 하므로 서버의 인증서여야 합니다. "중간" 인증 기관의 인증서도 파일에 덧붙일 수 있습니다. 루트 인증서와 중간 인증서가 `v3_ca` 확장으로 만들어졌다면, 이렇게 함으로써 클라이언트에 중간 인증서를 저장할 필요가 없어집니다. (이 확장은 인증서의 기본 제약인 `CA`를 `true`로 설정합니다.) 그러면 중간 인증서를 더 쉽게 만료시킬 수 있습니다.

루트 인증서를 `server.crt`에 추가할 필요는 없습니다. 대신 클라이언트에 서버 인증서 체인의 루트 인증서가 있어야 합니다.

## 18.9.2. OpenSSL 구성 {#SSL-OPENSSL-CONFIG}

PostgreSQL은 시스템 전체 OpenSSL 구성 파일을 읽습니다. 기본적으로 이 파일의 이름은 `openssl.cnf`이며 `openssl version -d`가 보고하는 디렉터리에 있습니다. 환경 변수 `OPENSSL_CONF`를 원하는 구성 파일의 이름으로 설정하여 이 기본값을 재정의할 수 있습니다.

OpenSSL은 다양한 강도의 여러 암호와 인증 알고리즘을 지원합니다. 암호 목록은 OpenSSL 구성 파일에서 지정할 수 있지만, `postgresql.conf`에서 [ssl_ciphers](runtime-config-connection.md#GUC-SSL-CIPHERS)를 수정하여 데이터베이스 서버가 사용할 암호를 따로 지정할 수 있습니다.

!!! note "Note"

    `NULL-SHA`나 `NULL-MD5` 암호를 사용하면 암호화 오버헤드 없이 인증만 할 수 있습니다. 하지만 중간자가 클라이언트와 서버 사이의 통신을 읽고 전달할 수 있습니다. 또한 암호화 오버헤드는 인증 오버헤드에 비하면 아주 작습니다. 이런 이유로 NULL 암호는 권장하지 않습니다.

## 18.9.3. 클라이언트 인증서 사용 {#SSL-CLIENT-CERTIFICATES}

클라이언트가 신뢰할 수 있는 인증서를 제공하도록 요구하려면, 신뢰하는 루트 인증 기관(CA)의 인증서를 데이터 디렉터리의 파일에 넣고, `postgresql.conf`에서 [ssl_ca_file](runtime-config-connection.md#GUC-SSL-CA-FILE) 매개변수를 새 파일 이름으로 설정하고, `pg_hba.conf`의 적절한 `hostssl` 줄에 인증 옵션 `clientcert=verify-ca` 또는 `clientcert=verify-full`을 추가하세요. 그러면 SSL 연결을 시작할 때 클라이언트에 인증서를 요청합니다. (클라이언트에서 인증서를 설정하는 방법은 [32.19절](https://www.postgresql.org/docs/19/libpq-ssl.html)을 참고하세요.)

`clientcert=verify-ca`가 있는 `hostssl` 항목의 경우, 서버는 클라이언트의 인증서가 신뢰할 수 있는 인증 기관 중 하나가 서명한 것인지 확인합니다. `clientcert=verify-full`을 지정하면 서버는 인증서 체인을 확인할 뿐만 아니라, 사용자 이름이나 그 매핑이 제공된 인증서의 `cn`(Common Name)과 일치하는지도 검사합니다. `cert` 인증 방법을 사용할 때는 항상 인증서 체인 검증이 보장된다는 점에 유의하세요([20.11절](auth-cert.md) 참고).

기존 루트 인증서로 이어지는 중간 인증서를 클라이언트에 저장하지 않으려면 [ssl_ca_file](runtime-config-connection.md#GUC-SSL-CA-FILE) 파일에 넣을 수도 있습니다(루트 인증서와 중간 인증서가 `v3_ca` 확장으로 만들어졌다고 가정합니다). [ssl_crl_file](runtime-config-connection.md#GUC-SSL-CRL-FILE) 또는 [ssl_crl_dir](runtime-config-connection.md#GUC-SSL-CRL-DIR) 매개변수가 설정되어 있으면 인증서 폐기 목록(CRL) 항목도 검사합니다.

`clientcert` 인증 옵션은 모든 인증 방법에 사용할 수 있지만, `pg_hba.conf`에서 `hostssl`로 지정된 줄에서만 사용할 수 있습니다. `clientcert`를 지정하지 않으면 서버는 클라이언트 인증서가 제시되고 CA가 구성된 경우에만 CA 파일을 기준으로 클라이언트 인증서를 확인합니다.

사용자가 로그인할 때 인증서를 제공하도록 강제하는 방법은 두 가지입니다.

첫 번째 방법은 `pg_hba.conf`의 `hostssl` 항목에 `cert` 인증 방법을 사용하는 것으로, 인증서 자체를 인증에 사용하면서 SSL 연결 보안도 제공합니다. 자세한 내용은 [20.11절](auth-cert.md)을 참고하세요. (`cert` 인증 방법을 사용할 때는 `clientcert` 옵션을 명시적으로 지정할 필요가 없습니다.) 이 경우 인증서에 제공된 `cn`(Common Name)을 사용자 이름이나 해당하는 매핑과 비교하여 검사합니다.

두 번째 방법은 `clientcert` 인증 옵션을 `verify-ca`나 `verify-full`로 설정하여, `hostssl` 항목에 대한 임의의 인증 방법과 클라이언트 인증서 확인을 결합하는 것입니다. 전자는 인증서가 유효한지만 강제하며, 후자는 인증서의 `cn`(Common Name)이 사용자 이름이나 해당하는 매핑과 일치하는지도 보장합니다.

## 18.9.4. SSL 서버 파일 사용 {#SSL-SERVER-FILES}

[표 18.2](#SSL-FILE-USAGE)에는 서버의 SSL 설정과 관련된 파일이 요약되어 있습니다. (표시된 파일 이름은 기본 이름입니다. 로컬에서 구성한 이름은 다를 수 있습니다.)

<a id="SSL-FILE-USAGE"></a>**표 18.2. SSL 서버 파일 사용**

| 파일 | 내용 | 효과 |
| --- | --- | --- |
| [ssl_cert_file](runtime-config-connection.md#GUC-SSL-CERT-FILE) (`$PGDATA/server.crt`) | 서버 인증서 | 서버의 신원을 나타내기 위해 클라이언트로 전송됩니다 |
| [ssl_key_file](runtime-config-connection.md#GUC-SSL-KEY-FILE) (`$PGDATA/server.key`) | 서버 개인 키 | 서버 인증서를 소유자가 보냈음을 증명합니다. 인증서 소유자가 신뢰할 수 있음을 나타내지는 않습니다 |
| [ssl_ca_file](runtime-config-connection.md#GUC-SSL-CA-FILE) | 신뢰할 수 있는 인증 기관 | 클라이언트 인증서가 신뢰할 수 있는 인증 기관의 서명을 받았는지 검사합니다 |
| [ssl_crl_file](runtime-config-connection.md#GUC-SSL-CRL-FILE) | 인증 기관이 폐기한 인증서 | 클라이언트 인증서가 이 목록에 없어야 합니다 |
| `$PGDATA/pg_hosts.conf` | SNI 구성 | 어떤 서버 호스트 이름에 어떤 인증서를 사용할지 정의합니다 |

서버는 시작할 때와 서버 구성을 다시 로드할 때마다 이 파일들을 읽습니다. Windows 시스템에서는 새 클라이언트 연결을 위해 새 백엔드 프로세스가 생성될 때마다 다시 읽습니다.

서버를 시작할 때 이 파일들에서 오류가 감지되면 서버는 시작을 거부합니다. 하지만 구성을 다시 로드하는 중에 오류가 감지되면 파일은 무시되고 이전 SSL 구성을 계속 사용합니다. Windows 시스템에서는 백엔드를 시작할 때 이 파일들에서 오류가 감지되면 해당 백엔드가 SSL 연결을 맺을 수 없습니다. 이 모든 경우에 오류 상태가 서버 로그에 보고됩니다.

## 18.9.5. 인증서 생성 {#SSL-CERTIFICATE-CREATION}

365일 동안 유효한 서버용 간단한 자체 서명 인증서를 만들려면 다음 OpenSSL 명령을 사용하세요. `dbhost.yourdomain.com`은 서버의 호스트 이름으로 바꾸세요.

```text
openssl req -new -x509 -days 365 -nodes -text -out server.crt \
  -keyout server.key -subj "/CN=dbhost.yourdomain.com"
```

그런 다음 다음을 실행합니다.

```text
chmod og-rwx server.key
```

파일의 권한이 이보다 느슨하면 서버가 파일을 거부하기 때문입니다. 서버 개인 키와 인증서를 만드는 방법에 대한 자세한 내용은 OpenSSL 문서를 참고하세요.

자체 서명 인증서는 테스트에 사용할 수 있지만, 운영 환경에서는 인증 기관(CA)(보통 전사적 루트 CA)이 서명한 인증서를 사용해야 합니다.

클라이언트가 신원을 검증할 수 있는 서버 인증서를 만들려면, 먼저 인증서 서명 요청(CSR)과 공개/개인 키 파일을 만듭니다.

```text
openssl req -new -nodes -text -out root.csr \
  -keyout root.key -subj "/CN=root.yourdomain.com"
chmod og-rwx root.key
```

그런 다음 키로 요청에 서명하여 루트 인증 기관을 만듭니다(Linux의 기본 OpenSSL 구성 파일 위치 사용).

```text
openssl x509 -req -in root.csr -text -days 3650 \
  -extfile /etc/ssl/openssl.cnf -extensions v3_ca \
  -signkey root.key -out root.crt
```

마지막으로 새 루트 인증 기관이 서명한 서버 인증서를 만듭니다.

```text
openssl req -new -nodes -text -out server.csr \
  -keyout server.key -subj "/CN=dbhost.yourdomain.com"
chmod og-rwx server.key

openssl x509 -req -in server.csr -text -days 365 \
  -CA root.crt -CAkey root.key -CAcreateserial \
  -out server.crt
```

`server.crt`와 `server.key`는 서버에 저장하고, `root.crt`는 클라이언트에 저장하여 서버의 리프 인증서가 신뢰할 수 있는 루트 인증서로 서명되었는지 클라이언트가 확인할 수 있게 해야 합니다. `root.key`는 나중에 인증서를 만들 때 사용할 수 있도록 오프라인에 보관해야 합니다.

중간 인증서를 포함하는 신뢰 체인을 만들 수도 있습니다.

```bash
# root
openssl req -new -nodes -text -out root.csr \
  -keyout root.key -subj "/CN=root.yourdomain.com"
chmod og-rwx root.key
openssl x509 -req -in root.csr -text -days 3650 \
  -extfile /etc/ssl/openssl.cnf -extensions v3_ca \
  -signkey root.key -out root.crt

# intermediate
openssl req -new -nodes -text -out intermediate.csr \
  -keyout intermediate.key -subj "/CN=intermediate.yourdomain.com"
chmod og-rwx intermediate.key
openssl x509 -req -in intermediate.csr -text -days 1825 \
  -extfile /etc/ssl/openssl.cnf -extensions v3_ca \
  -CA root.crt -CAkey root.key -CAcreateserial \
  -out intermediate.crt

# leaf
openssl req -new -nodes -text -out server.csr \
  -keyout server.key -subj "/CN=dbhost.yourdomain.com"
chmod og-rwx server.key
openssl x509 -req -in server.csr -text -days 365 \
  -CA intermediate.crt -CAkey intermediate.key -CAcreateserial \
  -out server.crt
```

`server.crt`와 `intermediate.crt`는 하나의 인증서 파일 번들로 이어 붙여 서버에 저장해야 합니다. `server.key`도 서버에 저장해야 합니다. `root.crt`는 클라이언트에 저장하여, 서버의 리프 인증서가 신뢰할 수 있는 루트 인증서로 이어지는 인증서 체인으로 서명되었는지 클라이언트가 확인할 수 있게 해야 합니다. `root.key`와 `intermediate.key`는 나중에 인증서를 만들 때 사용할 수 있도록 오프라인에 보관해야 합니다.

## 18.9.6. SNI 구성 {#SSL-SNI}

[ssl_sni](runtime-config-connection.md#GUC-SSL-SNI) 구성 매개변수를 사용하여 PostgreSQL에 SNI(Server Name Indication)를 구성할 수 있습니다. PostgreSQL은 SSL 연결 핸드셰이크에서 TLS 호스트 이름 확장을 검사하고, [hosts_file](runtime-config-file-locations.md#GUC-HOSTS-FILE) 구성 파일의 항목에 따라 연결에 사용할 올바른 인증서, 키, CA 인증서를 선택합니다.

[hosts_file](runtime-config-file-locations.md#GUC-HOSTS-FILE) 구성 파일에는 다음과 같은 일반적인 형식의 줄이 들어 있습니다.

```text
hostname SSL_certificate SSL_key [ SSL_CA_certificate [ SSL_passphrase_cmd [ SSL_passphrase_cmd_reload ] ] ]
include file
include_if_exists file
include_dir directory
```

주석, 공백, 줄 이어짐, 포함 지시문은 [hba_file](runtime-config-file-locations.md#GUC-HBA-FILE)과 같은 방식으로 처리됩니다. `hostname`은 SSL 핸드셰이크의 `hostname` TLS 확장과 대소문자를 구분하지 않고 비교합니다. `SSL_certificate`, `SSL_key`, `SSL_CA_certificate`, `SSL_passphrase_cmd`, `SSL_passphrase_cmd_reload`는 각각 [ssl_cert_file](runtime-config-connection.md#GUC-SSL-CERT-FILE), [ssl_key_file](runtime-config-connection.md#GUC-SSL-KEY-FILE), [ssl_ca_file](runtime-config-connection.md#GUC-SSL-CA-FILE), [ssl_passphrase_command](runtime-config-connection.md#GUC-SSL-PASSPHRASE-COMMAND), [ssl_passphrase_command_supports_reload](runtime-config-connection.md#GUC-SSL-PASSPHRASE-COMMAND-SUPPORTS-RELOAD)처럼 처리됩니다. `SSL_CA_certificate`, `SSL_passphrase_cmd`, `SSL_passphrase_cmd_reload`를 제외한 모든 필드는 필수입니다. `SSL_passphrase_cmd`를 제공하고 `SSL_passphrase_cmd_reload`를 제공하지 않으면 `SSL_passphrase_cmd_reload`의 기본값은 `off`입니다.

Windows에서는 플랫폼의 프로세스 모델이 다르기 때문에 모든 연결이 구성을 다시 로드하므로, `SSL_passphrase_cmd`가 있는 모든 항목에서 `SSL_passphrase_cmd_reload`를 `on`으로 설정해야 합니다. 백엔드를 시작할 때 항목을 로드하지 못하면 해당 항목의 호스트에 대한 SSL 연결은 실패하지만, 다른 항목은 계속 사용할 수 있습니다.

`hostname`은 연결에 대한 리터럴 호스트 이름, `/no_sni/` 또는 `*`일 수 있습니다. 이 값들이 어떻게 사용되는지에 대한 자세한 내용은 [표 18.3](#HOSTNAME-VALUES)에 있습니다.

<a id="HOSTNAME-VALUES"></a>**표 18.3. hostname 필드 값**

| 호스트 항목 | 호스트 이름 확장 | 설명 |
| --- | --- | --- |
| `hostname` | 필수 | 연결에 지정된 호스트에 대한 연결에 사용할 인증서와 키입니다. 쉼표로 구분된 목록을 사용하여 여러 호스트 이름을 정의할 수 있습니다. 인증서와 키는 목록에 있는 모든 호스트에 대한 연결에 사용됩니다. |
| `/no_sni/` | 허용되지 않음 | `sslsni`가 정의되지 않은 연결에 사용할 인증서와 키입니다. |
| `*` | 필수 아님 | 기본 호스트이며 모든 연결과 일치합니다. |

[hosts_file](runtime-config-file-locations.md#GUC-HOSTS-FILE)이 비어 있거나 없으면 `postgresql.conf`의 SSL 구성이 모든 연결에 사용됩니다. [hosts_file](runtime-config-file-locations.md#GUC-HOSTS-FILE)이 비어 있지 않으면 `postgresql.conf`의 인증서 및 키 설정보다 우선합니다.

현재 서로 다른 인증서에 서로 다른 `clientname` 값을 설정할 수 없습니다. [hba_file](runtime-config-file-locations.md#GUC-HBA-FILE)의 `clientname` 설정은 SNI를 사용한 연결로 어떤 인증서 집합이 로드되었는지와 관계없이 인증 중에 적용됩니다.

`postgresql.conf`의 CRL 구성은 SNI 사용 여부와 관계없이 모든 연결에 적용됩니다.
