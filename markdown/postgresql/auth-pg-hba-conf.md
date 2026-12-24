<!-- 원문: https://www.postgresql.org/docs/19/auth-pg-hba-conf.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.1. `pg_hba.conf` 파일 {#AUTH-PG-HBA-CONF}

클라이언트 인증은 구성 파일로 제어하며, 이 파일은 전통적으로 이름이 `pg_hba.conf`이고 데이터베이스 클러스터의 데이터 디렉터리에 저장됩니다. (HBA는 호스트 기반 인증(host-based authentication)을 뜻합니다.) [initdb](app-initdb.md)가 데이터 디렉터리를 초기화할 때 기본 `pg_hba.conf` 파일이 설치됩니다. 하지만 인증 구성 파일을 다른 곳에 둘 수도 있습니다. [hba_file](runtime-config-file-locations.md#GUC-HBA-FILE) 구성 매개변수를 참고하세요.

`pg_hba.conf` 파일은 시작할 때와 주 서버 프로세스가 SIGHUP 신호를 받을 때 읽습니다. 활성 시스템에서 파일을 편집하면, 파일을 다시 읽도록 (`pg_ctl reload`를 사용하거나, SQL 함수 `pg_reload_conf()`를 호출하거나, `kill -HUP`를 사용하여) postmaster에 신호를 보내야 합니다.

!!! note "Note"

    앞의 설명은 Microsoft Windows에는 해당하지 않습니다. Windows에서는 `pg_hba.conf` 파일의 변경 사항이 이후의 새 연결에 즉시 적용됩니다.

시스템 뷰 [`pg_hba_file_rules`](https://www.postgresql.org/docs/19/view-pg-hba-file-rules.html)는 `pg_hba.conf` 파일의 변경 사항을 미리 테스트하거나, 파일을 로드해도 원하는 효과가 나타나지 않을 때 문제를 진단하는 데 도움이 될 수 있습니다. 뷰에서 `error` 필드가 null이 아닌 행은 파일의 해당 줄에 문제가 있음을 나타냅니다.

`pg_hba.conf` 파일의 일반적인 형식은 한 줄에 하나씩 있는 레코드의 집합입니다. 빈 줄은 무시되며, `#` 주석 문자 뒤의 텍스트도 무시됩니다. 줄을 역슬래시로 끝내면 레코드를 다음 줄로 이어 쓸 수 있습니다. (역슬래시는 줄 끝에 있을 때를 제외하면 특별하지 않습니다.) 레코드는 공백이나 탭으로 구분된 여러 필드로 이루어집니다. 필드 값을 큰따옴표로 감싸면 필드에 공백이 포함될 수 있습니다. 데이터베이스, 사용자, 주소 필드의 키워드(예: `all` 또는 `replication`) 중 하나를 따옴표로 감싸면, 그 단어는 특별한 의미를 잃고 그 이름을 가진 데이터베이스, 사용자, 호스트와 일치할 뿐입니다. 역슬래시로 줄을 잇는 것은 따옴표로 감싼 텍스트나 주석 안에서도 적용됩니다.

각 인증 레코드는 연결 타입, 클라이언트 IP 주소 범위(연결 타입에 해당하는 경우), 데이터베이스 이름, 사용자 이름, 그리고 이 매개변수와 일치하는 연결에 사용할 인증 방법을 지정합니다. 연결 타입, 클라이언트 주소, 요청한 데이터베이스, 사용자 이름이 일치하는 첫 번째 레코드를 사용하여 인증을 수행합니다. "다음으로 넘어가기"나 "대체"는 없습니다. 한 레코드가 선택되고 인증에 실패하면 이후의 레코드는 고려되지 않습니다. 일치하는 레코드가 없으면 접근이 거부됩니다.

각 레코드는 포함 지시문이거나 인증 레코드일 수 있습니다. 포함 지시문은 추가 레코드가 들어 있는, 포함할 파일을 지정합니다. 레코드는 포함 지시문이 있던 자리에 삽입됩니다. 포함 지시문에는 `include`, `include_if_exists`, `include_dir` 지시문과 포함할 파일 또는 디렉터리의 두 필드만 있습니다. 파일이나 디렉터리는 상대 경로나 절대 경로일 수 있으며 큰따옴표로 감쌀 수 있습니다. `include_dir` 형식에서는 `.`으로 시작하지 않고 `.conf`로 끝나는 모든 파일이 포함됩니다. 포함 디렉터리 안의 여러 파일은 파일 이름 순서로 처리됩니다(C 로캘 규칙에 따름. 즉 숫자가 문자보다 먼저, 대문자가 소문자보다 먼저).

레코드는 여러 형식을 가질 수 있습니다.

```text
local               database  user  auth-method [auth-options]
host                database  user  address     auth-method  [auth-options]
hostssl             database  user  address     auth-method  [auth-options]
hostnossl           database  user  address     auth-method  [auth-options]
hostgssenc          database  user  address     auth-method  [auth-options]
hostnogssenc        database  user  address     auth-method  [auth-options]
host                database  user  IP-address  IP-mask      auth-method  [auth-options]
hostssl             database  user  IP-address  IP-mask      auth-method  [auth-options]
hostnossl           database  user  IP-address  IP-mask      auth-method  [auth-options]
hostgssenc          database  user  IP-address  IP-mask      auth-method  [auth-options]
hostnogssenc        database  user  IP-address  IP-mask      auth-method  [auth-options]
include             file
include_if_exists   file
include_dir         directory
```

필드의 의미는 다음과 같습니다.

`local`
:   이 레코드는 Unix 도메인 소켓을 사용하는 연결 시도와 일치합니다. 이 타입의 레코드가 없으면 Unix 도메인 소켓 연결이 허용되지 않습니다.

`host`
:   이 레코드는 TCP/IP를 사용하는 연결 시도와 일치합니다. `host` 레코드는 SSL 또는 비SSL 연결 시도, 그리고 GSSAPI로 암호화되거나 암호화되지 않은 연결 시도와 모두 일치합니다.

    !!! note "Note"

        기본 동작은 로컬 루프백 주소 `localhost`에서만 TCP/IP 연결을 수신 대기하는 것이므로, [listen_addresses](runtime-config-connection.md#GUC-LISTEN-ADDRESSES) 구성 매개변수에 적절한 값을 지정하여 서버를 시작하지 않으면 원격 TCP/IP 연결을 할 수 없습니다.

`hostssl`
:   이 레코드는 TCP/IP를 사용하는 연결 시도와 일치하지만, SSL 암호화로 연결할 때만 일치합니다.

    이 옵션을 사용하려면 서버가 SSL 지원을 포함하여 빌드되어 있어야 합니다. 또한 [ssl](runtime-config-connection.md#GUC-SSL) 구성 매개변수를 설정하여 SSL을 활성화해야 합니다(자세한 내용은 [18.9절](ssl-tcp.md)을 참고하세요). 그렇지 않으면 `hostssl` 레코드는 어떤 연결과도 일치할 수 없다는 경고를 로그에 남기는 것 외에는 무시됩니다.

`hostnossl`
:   이 레코드 타입은 `hostssl`과 반대로 동작합니다. SSL을 사용하지 않는 TCP/IP 연결 시도와만 일치합니다.

`hostgssenc`
:   이 레코드는 TCP/IP를 사용하는 연결 시도와 일치하지만, GSSAPI 암호화로 연결할 때만 일치합니다.

    이 옵션을 사용하려면 서버가 GSSAPI 지원을 포함하여 빌드되어 있어야 합니다. 그렇지 않으면 `hostgssenc` 레코드는 어떤 연결과도 일치할 수 없다는 경고를 로그에 남기는 것 외에는 무시됩니다.

`hostnogssenc`
:   이 레코드 타입은 `hostgssenc`와 반대로 동작합니다. GSSAPI 암호화를 사용하지 않는 TCP/IP 연결 시도와만 일치합니다.

`database`
:   이 레코드가 일치하는 데이터베이스 이름을 지정합니다. 값 `all`은 모든 데이터베이스와 일치하도록 지정합니다. 값 `sameuser`는 요청한 데이터베이스의 이름이 요청한 사용자와 같으면 레코드가 일치하도록 지정합니다. 값 `samerole`은 요청한 사용자가 요청한 데이터베이스와 이름이 같은 역할의 멤버여야 한다고 지정합니다. (`samegroup`은 더 이상 사용하지 않지만 여전히 받아들여지는 `samerole`의 다른 표기입니다.) `samerole`의 목적상 슈퍼유저는 직접 또는 간접적으로 명시적인 역할 멤버가 아니면 역할의 멤버로 간주되지 않으며, 단지 슈퍼유저라는 이유로 멤버가 되지는 않습니다. 값 `replication`은 물리적 복제 연결이 요청된 경우 레코드가 일치하도록 지정하지만, 논리적 복제 연결과는 일치하지 않습니다. 물리적 복제 연결은 특정 데이터베이스를 지정하지 않지만 논리적 복제 연결은 지정한다는 점에 유의하세요. 그 외의 경우 이 값은 특정 PostgreSQL 데이터베이스의 이름이거나 정규 표현식입니다. 쉼표로 구분하여 여러 데이터베이스 이름이나 정규 표현식을 제공할 수 있습니다.

    데이터베이스 이름이 슬래시(`/`)로 시작하면 이름의 나머지 부분은 정규 표현식으로 취급됩니다. (PostgreSQL의 정규 표현식 구문에 대한 자세한 내용은 [9.7.3.2절](functions-matching.md#POSIX-SYNTAX-DETAILS)을 참고하세요.)

    파일 이름 앞에 `@`를 붙여 데이터베이스 이름이나 정규 표현식이 들어 있는 별도의 파일을 지정할 수 있습니다.

`user`
:   이 레코드가 일치하는 데이터베이스 사용자 이름을 지정합니다. 값 `all`은 모든 사용자와 일치하도록 지정합니다. 그 외의 경우 이 값은 특정 데이터베이스 사용자의 이름이거나, 슬래시(`/`)로 시작하면 정규 표현식이거나, 앞에 `+`가 붙은 그룹 이름입니다. (PostgreSQL에서는 사용자와 그룹이 실제로 구별되지 않는다는 점을 기억하세요. `+` 표시는 사실 "이 역할의 직접 또는 간접 멤버인 모든 역할과 일치"를 의미하고, `+` 표시가 없는 이름은 그 특정 역할과만 일치합니다.) 이 목적상 슈퍼유저는 직접 또는 간접적으로 명시적인 역할 멤버인 경우에만 역할의 멤버로 간주되며, 단지 슈퍼유저라는 이유로 멤버가 되지는 않습니다. 쉼표로 구분하여 여러 사용자 이름이나 정규 표현식을 제공할 수 있습니다.

    사용자 이름이 슬래시(`/`)로 시작하면 이름의 나머지 부분은 정규 표현식으로 취급됩니다. (PostgreSQL의 정규 표현식 구문에 대한 자세한 내용은 [9.7.3.2절](functions-matching.md#POSIX-SYNTAX-DETAILS)을 참고하세요.)

    파일 이름 앞에 `@`를 붙여 사용자 이름이나 정규 표현식이 들어 있는 별도의 파일을 지정할 수 있습니다.

`address`
:   이 레코드가 일치하는 클라이언트 머신 주소를 지정합니다. 이 필드에는 호스트 이름, IP 주소 범위, 또는 아래에 언급하는 특수 키워드 중 하나가 들어갈 수 있습니다.

    IP 주소 범위는 범위의 시작 주소를 표준 숫자 표기법으로 쓰고, 그 뒤에 슬래시(`/`)와 CIDR 마스크 길이를 붙여 지정합니다. 마스크 길이는 클라이언트 IP 주소에서 일치해야 하는 상위 비트의 수를 나타냅니다. 주어진 IP 주소에서 이보다 오른쪽에 있는 비트는 0이어야 합니다. IP 주소, `/`, CIDR 마스크 길이 사이에는 공백이 없어야 합니다.

    이 방법으로 지정하는 IPv4 주소 범위의 일반적인 예로는 단일 호스트를 위한 `172.20.143.89/32`, 작은 네트워크를 위한 `172.20.143.0/24`, 더 큰 네트워크를 위한 `10.6.0.0/16`이 있습니다. IPv6 주소 범위는 단일 호스트의 경우 `::1/128`(이 경우 IPv6 루프백 주소), 작은 네트워크의 경우 `fe80::7a31:c1ff:0000:0000/96`과 같은 형태일 수 있습니다. `0.0.0.0/0`은 모든 IPv4 주소를 나타내고, `::0/0`은 모든 IPv6 주소를 나타냅니다. 단일 호스트를 지정하려면 IPv4에는 마스크 길이 32를, IPv6에는 128을 사용하세요. 네트워크 주소에서 뒤에 오는 0을 생략하지 마세요.

    IPv4 형식으로 지정한 항목은 IPv4 연결과만 일치하고, IPv6 형식으로 지정한 항목은 IPv6 연결과만 일치합니다. 나타내는 주소가 IPv4-in-IPv6 범위에 있더라도 마찬가지입니다.

    모든 IP 주소와 일치하도록 `all`을, 서버 자신의 IP 주소 중 어느 것과도 일치하도록 `samehost`를, 서버가 직접 연결된 서브넷의 모든 주소와 일치하도록 `samenet`을 쓸 수도 있습니다.

    호스트 이름을 지정하면(IP 주소 범위나 특수 키워드가 아닌 것은 모두 호스트 이름으로 취급됨), 그 이름을 클라이언트 IP 주소의 역방향 이름 확인(예: DNS를 사용하는 경우 역방향 DNS 조회) 결과와 비교합니다. 호스트 이름 비교는 대소문자를 구분하지 않습니다. 일치하면 호스트 이름에 대해 정방향 이름 확인(예: 정방향 DNS 조회)을 수행하여, 확인된 주소 중 클라이언트의 IP 주소와 같은 것이 있는지 검사합니다. 양방향이 모두 일치하면 항목이 일치하는 것으로 간주합니다. (`pg_hba.conf`에 사용하는 호스트 이름은 클라이언트 IP 주소의 주소-이름 확인이 반환하는 이름이어야 하며, 그렇지 않으면 줄이 일치하지 않습니다. 일부 호스트 이름 데이터베이스에서는 한 IP 주소를 여러 호스트 이름과 연결할 수 있지만, 운영 체제는 IP 주소 확인을 요청받으면 호스트 이름 하나만 반환합니다.)

    점(`.`)으로 시작하는 호스트 이름 지정은 실제 호스트 이름의 접미사와 일치합니다. 따라서 `.example.com`은 `foo.example.com`과 일치합니다(하지만 `example.com`만으로는 일치하지 않습니다).

    `pg_hba.conf`에 호스트 이름을 지정할 때는 이름 확인이 충분히 빠른지 확인해야 합니다. `nscd` 같은 로컬 이름 확인 캐시를 설정하면 유리할 수 있습니다. 또한 로그에서 IP 주소 대신 클라이언트의 호스트 이름을 보려면 구성 매개변수 `log_hostname`을 활성화하는 것이 좋을 수 있습니다.

    이 필드들은 `local` 레코드에는 적용되지 않습니다.

    !!! note "Note"

        사용자들은 때때로 왜 호스트 이름을, 클라이언트 IP 주소의 역방향 조회를 포함한 두 번의 이름 확인이라는 복잡해 보이는 방식으로 처리하는지 궁금해합니다. 클라이언트의 역방향 DNS 항목이 설정되어 있지 않거나 원하지 않는 호스트 이름이 나오면 이 기능을 사용하기가 복잡해집니다. 이렇게 하는 것은 주로 효율성 때문입니다. 이 방식에서는 연결 시도에 역방향 한 번과 정방향 한 번, 최대 두 번의 조회만 필요합니다. 어떤 주소의 이름 확인에 문제가 있으면 그 클라이언트만의 문제가 됩니다. 정방향 조회만 하는 가상의 대안 구현은 연결을 시도할 때마다 `pg_hba.conf`에 언급된 모든 호스트 이름을 확인해야 합니다. 나열된 이름이 많으면 상당히 느릴 수 있습니다. 그리고 호스트 이름 중 하나의 확인에 문제가 있으면 모두의 문제가 됩니다.

        또한 접미사 일치 기능을 구현하려면 역방향 조회가 필요합니다. 패턴과 비교하려면 실제 클라이언트 호스트 이름을 알아야 하기 때문입니다.

        이 동작은 Apache HTTP Server와 TCP Wrappers 같은 널리 쓰이는 다른 호스트 이름 기반 접근 제어 구현과 일치한다는 점에 유의하세요.

`IP-address`
`IP-mask`
:   이 두 필드는 `IP-address/mask-length` 표기법의 대안으로 사용할 수 있습니다. 마스크 길이를 지정하는 대신 실제 마스크를 별도의 열에 지정합니다. 예를 들어 `255.0.0.0`은 IPv4 CIDR 마스크 길이 8을 나타내고, `255.255.255.255`는 CIDR 마스크 길이 32를 나타냅니다.

    이 필드들은 `local` 레코드에는 적용되지 않습니다.

`auth-method`
:   연결이 이 레코드와 일치할 때 사용할 인증 방법을 지정합니다. 가능한 선택은 여기에 요약되어 있으며, 자세한 내용은 [20.3절](auth-methods.md)에 있습니다. 모든 옵션은 소문자이고 대소문자를 구분하여 취급되므로, `ldap` 같은 약어도 소문자로 지정해야 합니다.

    `trust`
    :   연결을 무조건 허용합니다. 이 방법을 사용하면 PostgreSQL 데이터베이스 서버에 연결할 수 있는 누구나 비밀번호나 다른 인증 없이 원하는 PostgreSQL 사용자로 로그인할 수 있습니다. 자세한 내용은 [20.4절](auth-trust.md)을 참고하세요.

    `reject`
    :   연결을 무조건 거부합니다. 그룹에서 특정 호스트를 "걸러 내는" 데 유용합니다. 예를 들어 `reject` 줄로 특정 호스트의 연결을 차단하고, 뒤의 줄로 특정 네트워크의 나머지 호스트가 연결할 수 있게 할 수 있습니다.

    `scram-sha-256`
    :   SCRAM-SHA-256 인증을 수행하여 사용자의 비밀번호를 확인합니다. 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

    `md5`
    :   SCRAM-SHA-256 또는 MD5 인증을 수행하여 사용자의 비밀번호를 확인합니다. 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

        !!! warning "Warning"

            MD5로 암호화된 비밀번호 지원은 더 이상 사용되지 않으며(deprecated) 향후 PostgreSQL 릴리스에서 제거될 예정입니다. 다른 비밀번호 타입으로 이전하는 방법에 대한 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

    `password`
    :   클라이언트가 인증을 위해 암호화되지 않은 비밀번호를 제공하도록 요구합니다. 비밀번호가 네트워크를 통해 평문으로 전송되므로 신뢰할 수 없는 네트워크에서는 사용하지 않아야 합니다. 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

    `gss`
    :   GSSAPI를 사용하여 사용자를 인증합니다. TCP/IP 연결에서만 사용할 수 있습니다. 자세한 내용은 [20.6절](gssapi-auth.md)을 참고하세요. GSSAPI 암호화와 함께 사용할 수 있습니다.

    `sspi`
    :   SSPI를 사용하여 사용자를 인증합니다. Windows에서만 사용할 수 있습니다. 자세한 내용은 [20.7절](sspi-auth.md)을 참고하세요.

    `ident`
    :   클라이언트의 ident 서버에 접속하여 클라이언트의 운영 체제 사용자 이름을 얻고, 요청한 데이터베이스 사용자 이름과 일치하는지 확인합니다. Ident 인증은 TCP/IP 연결에서만 사용할 수 있습니다. 로컬 연결에 지정하면 대신 peer 인증이 사용됩니다. 자세한 내용은 [20.8절](auth-ident.md)을 참고하세요.

    `peer`
    :   운영 체제에서 클라이언트의 운영 체제 사용자 이름을 얻고, 요청한 데이터베이스 사용자 이름과 일치하는지 확인합니다. 로컬 연결에서만 사용할 수 있습니다. 자세한 내용은 [20.9절](auth-peer.md)을 참고하세요.

    `ldap`
    :   LDAP 서버를 사용하여 인증합니다. 자세한 내용은 [20.10절](auth-ldap.md)을 참고하세요.

    `cert`
    :   SSL 클라이언트 인증서를 사용하여 인증합니다. 자세한 내용은 [20.11절](auth-cert.md)을 참고하세요.

    `pam`
    :   운영 체제가 제공하는 PAM(Pluggable Authentication Modules) 서비스를 사용하여 인증합니다. 자세한 내용은 [20.12절](auth-pam.md)을 참고하세요.

    `bsd`
    :   운영 체제가 제공하는 BSD 인증 서비스를 사용하여 인증합니다. 자세한 내용은 [20.13절](auth-bsd.md)을 참고하세요.

    `oauth`
    :   서드파티 OAuth 2.0 ID 공급자를 사용하여 인가하고 선택적으로 인증합니다. 베어러 토큰이 네트워크를 통해 평문으로 전송되므로 신뢰할 수 없는 네트워크에서는 사용하지 않아야 합니다. 자세한 내용은 [20.14절](auth-oauth.md)을 참고하세요.

`auth-options`
:   `auth-method` 필드 뒤에는 인증 방법의 옵션을 지정하는 `name=value` 형식의 필드가 올 수 있습니다. 어떤 인증 방법에 어떤 옵션을 사용할 수 있는지에 대한 자세한 내용은 아래에 나옵니다.

    아래에 나열된 방법별 옵션 외에, 방법과 관계없는 인증 옵션 `clientcert`가 있으며 모든 `hostssl` 레코드에 지정할 수 있습니다. 이 옵션은 `verify-ca` 또는 `verify-full`로 설정할 수 있습니다. 두 옵션 모두 클라이언트가 유효한(신뢰할 수 있는) SSL 인증서를 제시하도록 요구하며, `verify-full`은 추가로 인증서의 `cn`(Common Name)이 사용자 이름이나 적용 가능한 매핑과 일치하도록 강제합니다. 이 동작은 `cert` 인증 방법([20.11절](auth-cert.md) 참고)과 비슷하지만, 클라이언트 인증서 검증을 `hostssl` 항목을 지원하는 모든 인증 방법과 결합할 수 있게 합니다.

    클라이언트 인증서 인증을 사용하는 모든 레코드(즉, `cert` 인증 방법을 사용하거나 `clientcert` 옵션을 사용하는 레코드)에서는 `clientname` 옵션을 사용하여 클라이언트 인증서 자격 증명의 어느 부분과 비교할지 지정할 수 있습니다. 이 옵션은 두 값 중 하나를 가질 수 있습니다. 기본값인 `clientname=CN`을 지정하면 사용자 이름을 인증서의 `Common Name (CN)`과 비교합니다. 대신 `clientname=DN`을 지정하면 사용자 이름을 인증서의 전체 `Distinguished Name (DN)`과 비교합니다. 이 옵션은 아마 사용자 이름 맵과 함께 사용하는 것이 가장 좋을 것입니다. 비교는 [RFC 2253](https://datatracker.ietf.org/doc/html/rfc2253) 형식의 `DN`으로 수행합니다. 클라이언트 인증서의 `DN`을 이 형식으로 보려면 다음과 같이 합니다.

    ```text
    openssl x509 -in myclient.crt -noout -subject -nameopt RFC2253 | sed "s/^subject=//"
    ```

    이 옵션을 사용할 때, 특히 `DN`에 대해 정규 표현식 일치를 사용할 때는 주의해야 합니다.

`include`
:   이 줄은 주어진 파일의 내용으로 바뀝니다.

`include_if_exists`
:   파일이 존재하면 이 줄은 주어진 파일의 내용으로 바뀝니다. 그렇지 않으면 파일을 건너뛰었음을 나타내는 메시지를 로그에 남깁니다.

`include_dir`
:   이 줄은 디렉터리에서 찾은 파일 중 `.`으로 시작하지 않고 `.conf`로 끝나는 모든 파일의 내용으로 바뀌며, 파일 이름 순서로 처리됩니다(C 로캘 규칙에 따름. 즉 숫자가 문자보다 먼저, 대문자가 소문자보다 먼저).

`@` 구문으로 포함된 파일은 이름의 목록으로 읽으며, 이름은 공백이나 쉼표로 구분할 수 있습니다. 주석은 `pg_hba.conf`에서와 마찬가지로 `#`로 시작하며, 중첩된 `@` 구문이 허용됩니다. `@` 뒤의 파일 이름이 절대 경로가 아니면, 참조하는 파일이 있는 디렉터리를 기준으로 한 상대 경로로 간주합니다.

연결을 시도할 때마다 `pg_hba.conf` 레코드를 순서대로 검사하므로 레코드의 순서가 중요합니다. 일반적으로 앞의 레코드에는 엄격한 연결 일치 매개변수와 약한 인증 방법을 두고, 뒤의 레코드에는 느슨한 일치 매개변수와 강한 인증 방법을 둡니다. 예를 들어 로컬 TCP/IP 연결에는 `trust` 인증을 사용하고 원격 TCP/IP 연결에는 비밀번호를 요구하고 싶을 수 있습니다. 이 경우 127.0.0.1에서의 연결에 `trust` 인증을 지정하는 레코드가, 더 넓은 범위의 허용된 클라이언트 IP 주소에 비밀번호 인증을 지정하는 레코드보다 앞에 나옵니다.

!!! tip "Tip"

    특정 데이터베이스에 연결하려면 사용자는 `pg_hba.conf` 검사를 통과해야 할 뿐만 아니라 데이터베이스에 대한 `CONNECT` 권한도 있어야 합니다. 어떤 사용자가 어떤 데이터베이스에 연결할 수 있는지 제한하려면, `pg_hba.conf` 항목에 규칙을 넣는 것보다 `CONNECT` 권한을 부여하거나 취소하여 제어하는 것이 보통 더 쉽습니다.

`pg_hba.conf` 항목의 몇 가지 예가 [예제 20.1](#EXAMPLE-PG-HBA.CONF)에 나와 있습니다. 여러 인증 방법에 대한 자세한 내용은 다음 절을 참고하세요.

<a id="EXAMPLE-PG-HBA.CONF"></a>**예제 20.1. `pg_hba.conf` 항목의 예**

```bash
# Allow any user on the local system to connect to any database with
# any database user name using Unix-domain sockets (the default for local
# connections).
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     trust

# The same using local loopback TCP/IP connections.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             127.0.0.1/32            trust

# The same as the previous line, but using a separate netmask column
#
# TYPE  DATABASE        USER            IP-ADDRESS      IP-MASK             METHOD
host    all             all             127.0.0.1       255.255.255.255     trust

# The same over IPv6.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             ::1/128                 trust

# The same using a host name (would typically cover both IPv4 and IPv6).
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             localhost               trust

# The same using a regular expression for DATABASE, that allows connection
# to any databases with a name beginning with "db" and finishing with a
# number using two to four digits (like "db1234" or "db12").
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    "/^db\d{2,4}$"  all             localhost               trust

# Allow any user from any host with IP address 192.168.93.x to connect
# to database "postgres" as the same user name that ident reports for
# the connection (typically the operating system user name).
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    postgres        all             192.168.93.0/24         ident

# Allow any user from host 192.168.12.10 to connect to database
# "postgres" if the user's password is correctly supplied.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    postgres        all             192.168.12.10/32        scram-sha-256

# Allow any user from hosts in the example.com domain to connect to
# any database if the user's password is correctly supplied.
#
# Require SCRAM authentication for most users, but make an exception
# for user 'mike', who uses an older client that doesn't support SCRAM
# authentication.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             mike            .example.com            md5
host    all             all             .example.com            scram-sha-256

# In the absence of preceding "host" lines, these three lines will
# reject all connections from 192.168.54.1 (since that entry will be
# matched first), but allow GSSAPI-encrypted connections from anywhere else
# on the Internet.  The zero mask causes no bits of the host IP address to
# be considered, so it matches any host.  Unencrypted GSSAPI connections
# (which "fall through" to the third line since "hostgssenc" only matches
# encrypted GSSAPI connections) are allowed, but only from 192.168.12.10.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             192.168.54.1/32         reject
hostgssenc all          all             0.0.0.0/0               gss
host    all             all             192.168.12.10/32        gss

# Allow users from 192.168.x.x hosts to connect to any database, if
# they pass the ident check.  If, for example, ident says the user is
# "bryanh" and he requests to connect as PostgreSQL user "guest1", the
# connection is allowed if there is an entry in pg_ident.conf for map
# "omicron" that says "bryanh" is allowed to connect as "guest1".
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             192.168.0.0/16          ident map=omicron

# If these are the only four lines for local connections, they will
# allow local users to connect only to their own databases (databases
# with the same name as their database user name) except for users whose
# name end with "helpdesk", administrators and members of role "support",
# who can connect to all databases.  The file $PGDATA/admins contains a
# list of names of administrators.  Passwords are required in all cases.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   sameuser        all                                     scram-sha-256
local   all             /^.*helpdesk$                           scram-sha-256
local   all             @admins                                 scram-sha-256
local   all             +support                                scram-sha-256

# The last two lines above can be combined into a single line:
local   all             @admins,+support                        scram-sha-256

# The database column can also use lists and file names:
local   db1,db2,@demodbs  all                                   scram-sha-256
```
