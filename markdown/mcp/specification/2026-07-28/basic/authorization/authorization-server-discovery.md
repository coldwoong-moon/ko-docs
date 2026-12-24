<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 인가 서버 탐색

이 문서에서는 MCP 서버가 연관된 인가 서버를 MCP 클라이언트에 알리는 메커니즘과, MCP 클라이언트가 인가 서버 엔드포인트와 지원되는 기능을 파악하는 탐색 과정을 설명합니다.

## 인가 서버 위치

MCP 서버는 인가 서버의 위치를 나타내기 위해 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728)) 명세를 구현해야 합니다(**MUST**). MCP 서버가 반환하는 보호된 리소스 메타데이터 문서에는 적어도 하나의 인가 서버가 있는 `authorization_servers` 필드가 반드시 포함되어야 합니다(**MUST**).

`authorization_servers`의 구체적인 사용법은 이 명세의 범위를 벗어납니다. 구현자는 구현 세부 사항에 관한 안내를 위해 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 참고하는 것이 좋습니다.

구현자는 보호된 리소스 메타데이터 문서가 여러 인가 서버를 정의할 수 있다는 점에 유의해야 합니다. 어떤 인가 서버를 사용할지 선택하는 책임은 [RFC9728 섹션 7.6 "Authorization Servers"](https://datatracker.ietf.org/doc/html/rfc9728#name-authorization-servers)에 명시된 지침에 따라 MCP 클라이언트에 있습니다.

`authorization_servers`에 여러 인가 서버가 나열되어 있으면 각각은 독립적인 OAuth 2.0 인가 서버입니다. [RFC 6749 섹션 2.2](https://datatracker.ietf.org/doc/html/rfc6749#section-2.2)와 일관되게 클라이언트 식별자는 그것을 발급한 인가 서버에 고유합니다. 클라이언트는 인가 서버별로 별도의 등록 상태(클라이언트 자격 증명, 토큰)를 반드시 유지해야 하며(**MUST**), 한 인가 서버에 유효한 자격 증명이 다른 인가 서버에서도 받아들여질 것이라고 가정해서는 안 됩니다(**MUST NOT**). 클라이언트 자격 증명을 발급한 인가 서버와 연관시키는 요구 사항은 [인가 서버 바인딩](client-registration.md#authorization-server-binding)을 참고하세요.

## 보호된 리소스 메타데이터 탐색 요구 사항

MCP 서버는 MCP 클라이언트에 인가 서버 위치 정보를 제공하기 위해 다음 탐색 메커니즘 중 하나를 반드시 구현해야 합니다(**MUST**).

1. **WWW-Authenticate 헤더**: [RFC9728 섹션 5.1](https://datatracker.ietf.org/doc/html/rfc9728#name-www-authenticate-response)에 설명된 대로 `401 Unauthorized` 응답을 반환할 때 `WWW-Authenticate` HTTP 헤더의 `resource_metadata`에 리소스 메타데이터 URL을 포함합니다.

2. **Well-Known URI**: [RFC9728](https://datatracker.ietf.org/doc/html/rfc9728)에 명시된 대로 well-known URI에서 메타데이터를 제공합니다. 다음 중 하나일 수 있습니다.
    - 서버의 MCP 엔드포인트 경로: `https://example.com/public/mcp`는 `https://example.com/.well-known/oauth-protected-resource/public/mcp`에서 메타데이터를 호스팅할 수 있습니다
    - 루트: `https://example.com/.well-known/oauth-protected-resource`

MCP 클라이언트는 두 탐색 메커니즘을 반드시 모두 지원하고(**MUST**), 파싱한 `WWW-Authenticate` 헤더에 리소스 메타데이터 URL이 있으면 이를 사용해야 합니다. 없으면 위에 나열된 순서대로 well-known URI를 구성하고 요청하는 방식으로 반드시 대체해야 합니다(**MUST**).

MCP 클라이언트는 반드시 `WWW-Authenticate` 헤더를 파싱하고 MCP 서버의 `HTTP 401 Unauthorized` 응답에 적절히 대응할 수 있어야 합니다(**MUST**).

서버는 리소스에 접근하는 데 필요한 스코프를 나타내기 위해 `WWW-Authenticate` 챌린지에 `scope` 매개변수를 포함할 수도 있습니다. 스코프 의미와 연관된 클라이언트 동작은 [스코프 선택 전략](index.md#scope-selection-strategy) 섹션에 정의되어 있습니다.

## 인가 서버 메타데이터 탐색

MCP는 인가 서버 메타데이터 탐색에 [RFC 8414 섹션 3.1](https://datatracker.ietf.org/doc/html/rfc8414#section-3.1)에 정의된 기본 `oauth-authorization-server` well-known URI 접미사를 사용합니다. MCP는 애플리케이션별 well-known URI 접미사를 정의하지 않습니다.

서로 다른 발급자 URL 형식을 처리하고 OAuth 2.0 인가 서버 메타데이터 명세 및 OpenID Connect Discovery 1.0 명세와의 상호 운용성을 보장하기 위해, MCP 클라이언트는 인가 서버 메타데이터를 탐색할 때 반드시 여러 well-known 엔드포인트를 시도해야 합니다(**MUST**).

탐색 방식은 OAuth 2.0 인가 서버 메타데이터 탐색의 경우 [RFC 8414 섹션 3.1 "Authorization Server Metadata Request"](https://datatracker.ietf.org/doc/html/rfc8414#section-3.1)를, OpenID Connect Discovery 1.0 상호 운용성의 경우 [RFC 8414 섹션 5 "Compatibility Notes"](https://datatracker.ietf.org/doc/html/rfc8414#section-5)를 기반으로 합니다.

경로 구성 요소가 있는 발급자 URL(예: `https://auth.example.com/tenant1`)의 경우 클라이언트는 반드시 다음 우선순위로 엔드포인트를 시도해야 합니다(**MUST**).

1. 경로를 삽입한 OAuth 2.0 인가 서버 메타데이터: `https://auth.example.com/.well-known/oauth-authorization-server/tenant1`
2. 경로를 삽입한 OpenID Connect Discovery 1.0: `https://auth.example.com/.well-known/openid-configuration/tenant1`
3. 경로 뒤에 추가한 OpenID Connect Discovery 1.0: `https://auth.example.com/tenant1/.well-known/openid-configuration`

경로 구성 요소가 없는 발급자 URL(예: `https://auth.example.com`)의 경우 클라이언트는 반드시 다음을 시도해야 합니다(**MUST**).

1. OAuth 2.0 인가 서버 메타데이터: `https://auth.example.com/.well-known/oauth-authorization-server`
2. OpenID Connect Discovery 1.0: `https://auth.example.com/.well-known/openid-configuration`

메타데이터 문서를 가져온 뒤 MCP 클라이언트는 [RFC8414 섹션 3.3](https://datatracker.ietf.org/doc/html/rfc8414#section-3.3)이나 [OpenID Connect Discovery 섹션 4.3](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderConfigurationValidation)의 요구에 따라 반드시 이를 검증해야 합니다(**MUST**). 문서의 `issuer` 값은 well-known URL을 구성하는 데 사용한 발급자 식별자와 반드시 동일해야 합니다(**MUST**). 다르면 클라이언트는 메타데이터를 사용해서는 안 됩니다(**MUST NOT**). 예를 들어 `https://attacker.example/.well-known/oauth-authorization-server`에서 가져온 문서에 `"issuer": "https://honest.example"`이 있으면 반드시 거부해야 합니다(**MUST**).

## 시퀀스 다이어그램

다음 다이어그램은 흐름의 예를 개략적으로 보여 줍니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant M as MCP Server (Resource Server)
    participant A as Authorization Server

    Note over C: Attempt unauthenticated MCP request
    C->>M: MCP request without token
    M-->>C: HTTP 401 Unauthorized (may include WWW-Authenticate header)

    alt Header includes resource_metadata
        Note over C: Extract resource_metadata URL from header
        C->>M: GET resource_metadata URI
        M-->>C: Resource metadata with authorization server URL
    else No resource_metadata in header
        Note over C: Fallback to well-known URI probing
        Note over M: _Not applicable if the MCP server is at the root_
        C->>M: GET /.well-known/oauth-protected-resource/mcp
        alt Sub-path metadata found
            M-->>C: Resource metadata with authorization server URL
        else Sub-path not found
            C->>M: GET /.well-known/oauth-protected-resource
            alt Root metadata found
                M-->>C: Resource metadata with authorization server URL
            else Root metadata not found
                Note over C: Abort or use pre-configured values
            end
        end
    end

    Note over C: Validate RS metadata,<br />build AS metadata URL

    C->>A: GET Authorization server metadata endpoint
    Note over C,A: Try OAuth 2.0 and OpenID Connect<br/>discovery endpoints in priority order
    A-->>C: Authorization server metadata

    Note over C,A: OAuth 2.1 authorization flow happens here

    C->>A: Token request
    A-->>C: Access token

    C->>M: MCP request with access token
    M-->>C: MCP response
    Note over C,M: MCP communication continues with valid token
```
