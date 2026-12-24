<!-- 원문: https://neo4j.com/docs/python-manual/current/connect-advanced/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 고급 연결 정보

## 연결 URI {#_connection_uri}

드라이버는 다음 형식의 URI에 대한 연결을 지원합니다.

```
<SCHEME>://<HOST>[:<PORT>[?policy=<POLICY-NAME>]]
```

- `<SCHEME>`은 `neo4j`, `neo4j+s`, `neo4j+ssc`, `bolt`, `bolt+s`, `bolt+ssc` 중 하나입니다.
- `<HOST>`는 Neo4j 서버가 있는 호스트 이름입니다.
- `<PORT>`는 선택 사항이며, [Bolt](#Bolt) 프로토콜을 사용할 수 있는 포트를 나타냅니다.
- `<POLICY-NAME>`은 선택적인 *서버 정책* 이름입니다. [서버 정책](https://neo4j.com/docs/operations-manual/current/clustering/clustering-advanced/multi-data-center-routing/)은 사용하기 전에 설정해야 합니다.

!!! note "Note"

    드라이버는 `example.com/neo4j/`와 같은 중첩 경로에 대한 연결을 지원하지 않습니다. 서버는 도메인 루트에서 접근할 수 있어야 합니다.

## 연결 프로토콜과 보안 {#_connection_protocols_and_security}

드라이버와 서버 간의 통신은 Bolt를 통해 이루어집니다. 서버 URI의 스킴에 따라 연결이 암호화되는지, 암호화된다면 어떤 유형의 인증서를 허용하는지가 결정됩니다.

| URL 스킴 | 암호화 | 설명 |
| --- | --- | --- |
| neo4j | ✗ | 로컬 설정의 기본값 |
| neo4j+s | ✓ (CA가 서명한 인증서만) | Aura의 기본값 |
| neo4j+ssc | ✓ (CA 서명 인증서와 자체 서명 인증서) |  |

!!! tip "Tip"

    연결에 성공하면 인스턴스가 실제 클러스터 환경이든 단일 시스템 환경이든 관계없이 드라이버는 서버에서 *라우팅 테이블*을 받습니다. 드라이버의 라우팅 동작은 [Neo4j의 클러스터링](https://neo4j.com/docs/operations-manual/current/clustering/)과 함께 작동하여 읽기/쓰기 트랜잭션을 적절한 클러스터 멤버로 보냅니다. *특정* 시스템을 대상으로 하려면 대신 `bolt`, `bolt+s`, `bolt+ssc` URI 스킴을 사용하세요.

사용할 연결 스킴은 직접 선택하는 것이 아니라 서버의 요구 사항에 따라 결정됩니다. 연결 전에는 메타데이터가 노출되지 않으므로 올바른 서버 스킴을 미리 알고 있어야 합니다. 연결 스킴은 인스턴스 URI의 일부입니다. 확실하지 않으면 데이터베이스 관리자에게 문의하세요.

## 인증 방법 {#authentication-methods}

### 기본 인증(기본값) {#_basic_authentication_default}

기본 인증 스킴은 전통적인 사용자 이름과 비밀번호를 사용합니다.

```python
from neo4j import GraphDatabase

driver = GraphDatabase.driver(URI, auth=(USERNAME, PASSWORD))
```

기본 인증 스킴은 LDAP 서버에 대한 인증에도 사용할 수 있습니다(Enterprise Edition 전용).

### Kerberos 인증 {#_kerberos_authentication}

Kerberos 인증 스킴에는 base64로 인코딩된 티켓이 필요합니다. 서버에 [Kerberos 애드온이 설치](https://neo4j.com/docs/kerberos-add-on/current/deployment/)되어 있어야만 사용할 수 있습니다.

```python
from neo4j import GraphDatabase, kerberos_auth

driver = GraphDatabase.driver(URI, auth=kerberos_auth(ticket))
```

### Bearer 인증 {#_bearer_authentication}

Bearer 인증 스킴에는 Neo4j의 [Single Sign-On 기능](https://neo4j.com/docs/operations-manual/current/authentication-authorization/sso-integration)을 통해 ID 공급자가 제공한, base64로 인코딩된 토큰이 필요합니다.

```python
from neo4j import GraphDatabase, bearer_auth

driver = GraphDatabase.driver(URI, auth=bearer_auth(token))
```

!!! note "Note"

    Bearer 인증 스킴을 사용하려면 [서버에서 Single Sign-On을 구성](https://neo4j.com/docs/operations-manual/current/authentication-authorization/sso-integration)해야 합니다. 구성이 끝나면 클라이언트는 [Discovery API](https://neo4j.com/docs/http-api/5/endpoints/#discovery-api)를 통해 Neo4j의 구성을 알아낼 수 있습니다.

### 사용자 정의 인증 {#_custom_authentication}

사용자 정의 인증 스킴을 사용하는 서버에 로그인하려면 [`custom_auth`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.custom_auth) 함수를 사용하세요.

### 인증 없음 {#_no_authentication}

서버에서 인증이 비활성화되어 있으면 인증 매개변수를 완전히 생략할 수 있습니다.

## 인증 토큰 교체 {#rotating-tokens}

만료가 예상되는 인증 토큰(예: SSO)을 교체할 수 있습니다. 토큰의 유효 기간보다 오래 실행되는 트랜잭션은 다시 인증하지 않고 끝까지 진행되지만, 같은 세션 안의 서로 다른 트랜잭션은 서로 다른 인증 토큰으로 작동할 수 있습니다.

교체되는 토큰을 사용하려면 `Driver`를 인스턴스화할 때 정적 인증 토큰 대신 [`AuthManager`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.AuthManager) 인스턴스(비동기 드라이버의 경우 [`AsyncAuthManager`](https://neo4j.com/docs/api/python-driver/current/async_api.html#neo4j.auth_management.AsyncAuthManager))를 제공해야 합니다. 가장 쉽게 시작하는 방법은 [내장 `AuthManager` 구현 중 하나](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.AuthManagers)를 사용하는 것입니다.

**60초마다 만료되는 bearer 토큰 교체하기**

```python
import neo4j
from neo4j.auth_management import (
    AuthManagers,
    ExpiringAuth,
)

def auth_provider():
    # Some way to get a token
    sso_token = get_sso_token()
    # Assume we know tokens expire every 60 seconds
    expires_in = 60
    # Include a little buffer so that new token is fetched before the old one expires
    expires_in -= 10

    auth = neo4j.bearer_auth(sso_token)
    return ExpiringAuth(auth=auth).expires_in(expires_in)

with neo4j.GraphDatabase.driver(
    URI,
    auth=AuthManagers.bearer(auth_provider)
) as driver:
    ...
```

!!! note "Note"

    이 API를 사용자를 전환하는 데 사용해서는 안 됩니다. 인증 관리자는 항상 같은 ID에 대한 토큰을 반환해야 합니다. 사용자는 [쿼리 수준](query-simple.md#impersonation)과 [세션 수준](transactions.md#impersonation) 모두에서 전환할 수 있습니다.

!!! warning "Warning"

    `AuthManagers`(`AuthManagers.expiration_based()`에 전달하는 공급자 함수 포함)는 교착 상태와 정의되지 않은 동작을 유발할 수 있으므로 어떤 방식으로도 드라이버와 상호 작용해서는 안 됩니다.

## 상호 TLS(2단계 인증으로서의 클라이언트 측 인증서) {#mtls}

*Aura에서 사용할 수 없음*

상호 TLS(mTLS)를 사용하면 서버에 인증할 때 두 번째 요소로 클라이언트 인증서를 사용할 수 있습니다. 인증서는 인증 토큰과 함께만 사용할 수 있으며, 서버에서 인증이 비활성화되어 있지 않은 한 일반 인증을 대체하지 않습니다.

클라이언트의 인증서와 공개 키는 서버의 `<NEO4J_HOME>/certificates/bolt/trusted` 디렉터리에 두어야 합니다. 서버 설정에 대한 자세한 내용은 [Bolt를 통한 SSL 구성](https://neo4j.com/docs/operations-manual/current/security/ssl-framework/#ssl-bolt-config)을 참고하세요.

!!! note "Note"

    mTLS가 작동하려면 드라이버와 서버의 연결이 암호화되어야 합니다. 즉 [연결 URI 스킴](#_connection_protocols_and_security)이 `+s` 또는 `+ssc`여야 합니다(예: `neo4j+s://example.com:7687`).

=== "static certificate"

    정적 인증서에는 [`ClientCertificateProviders.static()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.ClientCertificateProviders.static)을 사용하세요.<br>

    이 메서드는 [`ClientCertificate`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.ClientCertificate) 인스턴스를 받으며, 이 인스턴스는 Python의 [`ssl.SSLContext.load_cert_chain()`](https://docs.python.org/3/library/ssl.html#ssl.SSLContext.load_cert_chain)과 같은 매개변수를 받습니다.

    ```python
    import neo4j
    from neo4j.auth_management import (
        ClientCertificate,
        ClientCertificateProviders,
    )
    URI = "<database-uri>"
    AUTH = ("<username>", "<password>")
    cert_provider = ClientCertificateProviders.static(
        ClientCertificate(
            # path to certificate
            "path/to/cert.pem",
            # path to private key (optional; needed if certificate does not contain private key too)
            "path/to/key.pem",
            # password to decrypt private key (can be function or string) (optional)
            lambda: "password",
        )
    )
    with neo4j.GraphDatabase.driver(
        URI,
        auth=AUTH,
        client_certificate=cert_provider,
    ) as driver:
        ...
    ```

=== "rotating certificate"

    교체되는 인증서에는 [`ClientCertificateProviders.rotating()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.ClientCertificateProviders.rotating)을 사용하세요.<br>

    이 메서드는 [`ClientCertificate`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.ClientCertificate) 인스턴스를 받습니다.

    ```python
    import neo4j
    from neo4j.auth_management import (
        ClientCertificate,
        ClientCertificateProviders,
    )
    URI = "<database-uri>"
    AUTH = ("<username>", "<password>")
    cert_provider = ClientCertificateProviders.rotating(
        ClientCertificate(
            # path to public certificate to load
            "path/to/cert.pem",
            # path to private key to load
            "path/to/key.pem",
            # password to decrypt private key (can be a function or string)
            # see also Python's ssl.SSLContext.load_cert_chain()
            lambda: "password",
        )
    )
    driver = neo4j.GraphDatabase.driver(
       URI
       auth=(USERNAME, PASSWORD),
       client_certificate=cert_provider
    )
    # use the driver...
    # ... until the certificate needs to be rotated
    cert_provider.update_certificate(
        ClientCertificate(
            certfile="path/to/new/cert.pem",
            keyfile="path/to/new/key.pem",
            password=lambda: "new_super_secret_password"
        )
    )
    # use the driver again, until the certificate needs to be
    # rotated again
    # ...
    ```

자세한 내용은 [API 문서 → `ClientCertificateProvider`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.auth_management.ClientCertificateProvider)를 참고하세요.

## 사용자 정의 주소 리졸버 {#custom-address-resolver}

`Driver` 객체를 만들 때 *리졸버* 함수를 지정하면 DNS 해석에 앞서 드라이버가 받은 주소를 해석할 수 있습니다. 리졸버 함수는 [`Address`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Address) 객체와 함께 호출되며, [`Address`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Address) 객체(또는 `Address` 객체를 만드는 데 사용할 수 있는 값)의 이터러블을 반환해야 합니다.

!!! note "Note"

    사용자 정의 주소 리졸버는 URI 스킴(아래 예제에서는 `neo4j://`)을 변경할 수 없습니다.

**포트 `9999`의 `example.com`에 대한 연결을 포트 `7687`의 `localhost`로 해석하기**

```python
import neo4j

def custom_resolver(socket_address):
    # assert isinstance(socket_address, neo4j.Address)
    if socket_address != ("example.com", 9999):
        raise OSError(f"Unexpected socket address {socket_address!r}")

    # You can return any neo4j.Address object
    yield neo4j.Address(("localhost", 7687))  # IPv4
    yield neo4j.Address(("::1", 7687, 0, 0))  # IPv6
    yield neo4j.Address.parse("localhost:7687")
    yield neo4j.Address.parse("[::1]:7687")

    # or any tuple that can be passed to neo4j.Address().
    # This will initially be interpreted as IPv4, but DNS resolution
    # will turn it into IPv6 if appropriate.
    yield "::1", 7687
    # This will be interpreted as IPv6 directly, but DNS resolution will
    # still happen.
    yield "::1", 7687, 0, 0
    yield "127.0.0.1", 7687

driver = neo4j.GraphDatabase.driver("neo4j://example.com:9999",
                                    auth=(USERNAME, PASSWORD),
                                    resolver=custom_resolver)
```

## 원격 측정 비활성화하기 {#telemetry}

드라이버는 연결하는 서버가 요청하면 익명 사용 통계를 서버로 보낼 수 있습니다. 원격 측정은 서버 쪽에서 구성 설정 [`server.bolt.telemetry.enabled`](https://neo4j.com/docs/operations-manual/current/configuration/configuration-settings/#config_server.bolt.telemetry.enabled)로 관리합니다. 기본적으로 원격 측정은 자체 관리 인스턴스에서는 비활성화되어 있고 Aura 인스턴스에서는 활성화되어 있습니다.

연결할 때 `telemetry_disabled=True`를 설정하면 드라이버는 어떤 원격 측정 데이터도 보내지 않습니다.

**드라이버 쪽에서 원격 측정 비활성화하기**

```python
import neo4j

driver = neo4j.GraphDatabase.driver(URI, auth=(USERNAME, PASSWORD), telemetry_disabled=True)
```

어떤 정보가 전송되는지에 대한 자세한 내용은 [API 문서 → `telemetry_disabled`](https://neo4j.com/docs/api/python-driver/current/api.html#telemetry-disabled)를 참고하세요.

## 추가 연결 매개변수 {#_further_connection_parameters}

`Driver`의 모든 구성 매개변수는 [API 문서](https://neo4j.com/docs/api/python-driver/current/api.html#driver-configuration)에서 확인할 수 있습니다.

## 용어집 {#_glossary}

<a id="LTS"></a>LTS
:   *장기 지원*(Long Term Support) 릴리스는 여러 해 동안 지원이 보장되는 릴리스입니다. Neo4j 4.4와 5.26이 LTS 버전입니다.

<a id="Aura"></a>Aura
:   [Aura](https://neo4j.com/product/auradb/)는 Neo4j의 완전관리형 클라우드 서비스입니다. 무료 요금제와 유료 요금제가 모두 있습니다.

<a id="Cypher"></a>Cypher
:   [Cypher](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/)는 데이터베이스에서 데이터를 가져올 수 있는 Neo4j의 그래프 쿼리 언어입니다. SQL과 비슷하지만 그래프를 위한 언어입니다.

<a id="APOC"></a>APOC
:   [Awesome Procedures On Cypher(APOC)](https://neo4j.com/docs/apoc/current/)는 Cypher 자체로는 쉽게 표현할 수 없는 (많은) 함수를 모아 놓은 라이브러리입니다.

<a id="Bolt"></a>Bolt
:   [Bolt](https://neo4j.com/docs/bolt/current/)는 Neo4j 인스턴스와 드라이버 사이의 상호 작용에 사용되는 프로토콜입니다. 기본적으로 포트 7687에서 수신 대기합니다.

<a id="ACID"></a>ACID
:   원자성(Atomicity), 일관성(Consistency), 격리성(Isolation), 지속성(Durability)(ACID)은 데이터베이스 트랜잭션이 안정적으로 처리되도록 보장하는 속성입니다. ACID를 준수하는 DBMS는 장애가 발생하더라도 데이터베이스의 데이터가 정확하고 일관되게 유지되도록 합니다.

<a id="eventual_consistency"></a>최종 일관성(eventual consistency)
:   모든 클러스터 멤버가 *어느 시점에는* 데이터의 최신 버전을 저장하게 된다고 보장하면 그 데이터베이스는 최종 일관성을 가집니다.

<a id="causal_consistency"></a>인과적 일관성(causal consistency)
:   클러스터의 모든 멤버가 읽기 쿼리와 쓰기 쿼리를 같은 순서로 보게 되면 그 데이터베이스는 인과적 일관성을 가집니다. 이는 *최종 일관성*보다 강한 보장입니다.

<a id="NULL"></a>NULL
:   널 표시는 타입이 아니라 값이 없음을 나타내는 자리표시자입니다. 자세한 내용은 [Cypher → `null` 다루기](https://neo4j.com/docs/cypher-manual/current/values-and-types/working-with-null/)를 참고하세요.

<a id="transaction"></a>트랜잭션(transaction)
:   트랜잭션은 전체가 *커밋*되거나 실패 시 *롤백*되는 작업 단위입니다. 은행 이체를 예로 들 수 있습니다. 은행 이체에는 여러 단계가 있지만, 한 계좌에서 돈이 빠져나갔는데 다른 계좌에는 입금되지 않는 일을 막으려면 *모든* 단계가 성공하거나 모두 되돌려져야 합니다.

<a id="backpressure"></a>백프레셔(backpressure)
:   백프레셔는 데이터의 흐름에 반대로 작용하는 힘입니다. 클라이언트가 처리할 수 있는 속도보다 빠르게 들어오는 데이터에 압도되지 않도록 합니다.

<a id="bookmark"></a>북마크(bookmark)
:   *북마크*는 데이터베이스의 어떤 상태를 나타내는 토큰입니다. 쿼리와 함께 하나 이상의 북마크를 전달하면, 서버는 북마크가 나타내는 상태가 확립되기 전에는 그 쿼리가 실행되지 않도록 합니다.

<a id="transaction_function"></a>트랜잭션 함수(transaction function)
:   트랜잭션 함수는 `execute_read` 또는 `execute_write` 호출로 실행되는 콜백입니다. 서버 장애가 발생하면 드라이버가 콜백을 자동으로 다시 실행합니다.

<a id="Driver"></a>드라이버(Driver)
:   [`Driver`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver) 객체는 Neo4j 데이터베이스와 연결을 맺는 데 필요한 세부 정보를 담고 있습니다.
