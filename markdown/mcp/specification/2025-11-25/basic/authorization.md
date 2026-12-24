<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 인가

## 소개

### 목적과 범위

Model Context Protocol은 트랜스포트 수준에서 인가 기능을 제공해, MCP 클라이언트가 리소스 소유자를 대신해 제한된 MCP 서버에 요청할 수 있게 합니다. 이 명세는 HTTP 기반 트랜스포트의 인가 흐름을 정의합니다.

### 프로토콜 요구 사항

인가는 MCP 구현에서 선택 사항입니다(**OPTIONAL**). 지원하는 경우는 다음과 같습니다.

- HTTP 기반 트랜스포트를 사용하는 구현은 이 명세를 준수하는 것이 좋습니다(**SHOULD**).
- STDIO 트랜스포트를 사용하는 구현은 이 명세를 따르지 말고(**SHOULD NOT**) 대신 환경에서 자격 증명을 가져오는 것이 좋습니다.
- 다른 트랜스포트를 사용하는 구현은 반드시 해당 프로토콜의 확립된 보안 모범 사례를 따라야 합니다(**MUST**).

### 표준 준수

이 인가 메커니즘은 아래에 나열된 확립된 명세를 기반으로 하지만, 단순성을 유지하면서 보안과 상호 운용성을 보장하기 위해 그 기능 중 선택된 부분 집합을 구현합니다.

- OAuth 2.1 IETF 초안([draft-ietf-oauth-v2-1-13](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13))
- OAuth 2.0 Authorization Server Metadata([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))
- OAuth 2.0 Dynamic Client Registration Protocol([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))
- OAuth 2.0 Protected Resource Metadata([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))
- OAuth Client ID Metadata Documents([draft-ietf-oauth-client-id-metadata-document-00](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00))

## 역할

보호된 *MCP 서버*는 액세스 토큰을 사용하는 보호된 리소스 요청을 받아들이고 응답할 수 있는 [OAuth 2.1 리소스 서버](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*MCP 클라이언트*는 리소스 소유자를 대신해 보호된 리소스 요청을 하는 [OAuth 2.1 클라이언트](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*인가 서버*는 (필요하면) 사용자와 상호작용하고 MCP 서버에서 사용할 액세스 토큰을 발급하는 책임을 집니다. 인가 서버의 구현 세부 사항은 이 명세의 범위를 벗어납니다. 리소스 서버와 함께 호스팅할 수도 있고 별도의 주체일 수도 있습니다. [인가 서버 탐색 섹션](#authorization-server-discovery)에서는 MCP 서버가 대응하는 인가 서버의 위치를 클라이언트에 알리는 방법을 명시합니다.

## 개요

1. 인가 서버는 반드시 기밀 클라이언트와 공개 클라이언트 모두에 대한 적절한 보안 조치와 함께 OAuth 2.1을 구현해야 합니다(**MUST**).

2. 인가 서버와 MCP 클라이언트는 OAuth 클라이언트 ID 메타데이터 문서([draft-ietf-oauth-client-id-metadata-document-00](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00))를 지원하는 것이 좋습니다(**SHOULD**).

3. 인가 서버와 MCP 클라이언트는 OAuth 2.0 동적 클라이언트 등록 프로토콜([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))을 지원할 수 있습니다(**MAY**).

4. MCP 서버는 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 구현해야 합니다(**MUST**). MCP 클라이언트는 인가 서버 탐색에 반드시 OAuth 2.0 보호된 리소스 메타데이터를 사용해야 합니다(**MUST**).

5. MCP 인가 서버는 다음 탐색 메커니즘 중 적어도 하나를 반드시 제공해야 합니다(**MUST**).
    - OAuth 2.0 인가 서버 메타데이터([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))
    - [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)

    MCP 클라이언트는 인가 서버와 상호작용하는 데 필요한 정보를 얻기 위해 두 탐색 메커니즘을 반드시 모두 지원해야 합니다(**MUST**).

## 인가 서버 탐색

이 섹션에서는 MCP 서버가 연관된 인가 서버를 MCP 클라이언트에 알리는 메커니즘과, MCP 클라이언트가 인가 서버 엔드포인트와 지원되는 기능을 파악하는 탐색 과정을 설명합니다.

### 인가 서버 위치

MCP 서버는 인가 서버의 위치를 나타내기 위해 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728)) 명세를 구현해야 합니다(**MUST**). MCP 서버가 반환하는 보호된 리소스 메타데이터 문서에는 적어도 하나의 인가 서버가 있는 `authorization_servers` 필드가 반드시 포함되어야 합니다(**MUST**).

`authorization_servers`의 구체적인 사용법은 이 명세의 범위를 벗어납니다. 구현자는 구현 세부 사항에 관한 안내를 위해 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 참고하는 것이 좋습니다.

구현자는 보호된 리소스 메타데이터 문서가 여러 인가 서버를 정의할 수 있다는 점에 유의해야 합니다. 어떤 인가 서버를 사용할지 선택하는 책임은 [RFC9728 섹션 7.6 "Authorization Servers"](https://datatracker.ietf.org/doc/html/rfc9728#name-authorization-servers)에 명시된 지침에 따라 MCP 클라이언트에 있습니다.

### 보호된 리소스 메타데이터 탐색 요구 사항

MCP 서버는 MCP 클라이언트에 인가 서버 위치 정보를 제공하기 위해 다음 탐색 메커니즘 중 하나를 반드시 구현해야 합니다(**MUST**).

1. **WWW-Authenticate 헤더**: [RFC9728 섹션 5.1](https://datatracker.ietf.org/doc/html/rfc9728#name-www-authenticate-response)에 설명된 대로 `401 Unauthorized` 응답을 반환할 때 `WWW-Authenticate` HTTP 헤더의 `resource_metadata`에 리소스 메타데이터 URL을 포함합니다.

2. **Well-Known URI**: [RFC9728](https://datatracker.ietf.org/doc/html/rfc9728)에 명시된 대로 well-known URI에서 메타데이터를 제공합니다. 다음 중 하나일 수 있습니다.
    - 서버의 MCP 엔드포인트 경로: `https://example.com/public/mcp`는 `https://example.com/.well-known/oauth-protected-resource/public/mcp`에서 메타데이터를 호스팅할 수 있습니다
    - 루트: `https://example.com/.well-known/oauth-protected-resource`

MCP 클라이언트는 두 탐색 메커니즘을 반드시 모두 지원하고(**MUST**), 파싱한 `WWW-Authenticate` 헤더에 리소스 메타데이터 URL이 있으면 이를 사용해야 합니다. 없으면 위에 나열된 순서대로 well-known URI를 구성하고 요청하는 방식으로 반드시 대체해야 합니다(**MUST**).

MCP 서버는 리소스에 접근하는 데 필요한 스코프를 나타내기 위해 [RFC 6750 섹션 3](https://datatracker.ietf.org/doc/html/rfc6750#section-3)에 정의된 대로 `WWW-Authenticate` 헤더에 `scope` 매개변수를 포함하는 것이 좋습니다(**SHOULD**). 이렇게 하면 클라이언트는 최소 권한 원칙에 따라 인가 중에 요청할 적절한 스코프를 즉시 안내받고, 과도한 권한을 요청하지 않게 됩니다.

`WWW-Authenticate` 챌린지에 포함된 스코프는 `scopes_supported`와 일치하거나, 그 부분 집합이나 상위 집합이거나, 엄격한 부분 집합도 상위 집합도 아닌 다른 모음일 수 있습니다(**MAY**). 클라이언트는 챌린지에 제시된 스코프 집합과 `scopes_supported` 사이에 특정한 집합 관계가 있다고 가정해서는 안 됩니다(**MUST NOT**). 클라이언트는 챌린지에 제공된 스코프를 반드시 현재 요청을 충족하는 데 권위 있는 것으로 취급해야 합니다(**MUST**). 서버는 스코프 집합을 구성하는 방식의 일관성을 위해 노력하는 것이 좋지만(**SHOULD**), 동적으로 발급되는 모든 스코프를 `scopes_supported`로 노출할 필요는 없습니다.

스코프 안내가 있는 401 응답의 예는 다음과 같습니다.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                         scope="files:read"
```

MCP 클라이언트는 반드시 `WWW-Authenticate` 헤더를 파싱하고 MCP 서버의 `HTTP 401 Unauthorized` 응답에 적절히 대응할 수 있어야 합니다(**MUST**).

`scope` 매개변수가 없으면 클라이언트는 [스코프 선택 전략](#scope-selection-strategy) 섹션에 정의된 대체 동작을 적용하는 것이 좋습니다(**SHOULD**).

### 인가 서버 메타데이터 탐색

서로 다른 발급자 URL 형식을 처리하고 OAuth 2.0 인가 서버 메타데이터 명세 및 OpenID Connect Discovery 1.0 명세와의 상호 운용성을 보장하기 위해, MCP 클라이언트는 인가 서버 메타데이터를 탐색할 때 반드시 여러 well-known 엔드포인트를 시도해야 합니다(**MUST**).

탐색 방식은 OAuth 2.0 인가 서버 메타데이터 탐색의 경우 [RFC8414 섹션 3.1 "Authorization Server Metadata Request"](https://datatracker.ietf.org/doc/html/rfc8414#section-3.1)를, OpenID Connect Discovery 1.0 상호 운용성의 경우 [RFC8414 섹션 5 "Compatibility Notes"](https://datatracker.ietf.org/doc/html/rfc8414#section-5)를 기반으로 합니다.

경로 구성 요소가 있는 발급자 URL(예: `https://auth.example.com/tenant1`)의 경우 클라이언트는 반드시 다음 우선순위로 엔드포인트를 시도해야 합니다(**MUST**).

1. 경로를 삽입한 OAuth 2.0 인가 서버 메타데이터: `https://auth.example.com/.well-known/oauth-authorization-server/tenant1`
2. 경로를 삽입한 OpenID Connect Discovery 1.0: `https://auth.example.com/.well-known/openid-configuration/tenant1`
3. 경로 뒤에 추가한 OpenID Connect Discovery 1.0: `https://auth.example.com/tenant1/.well-known/openid-configuration`

경로 구성 요소가 없는 발급자 URL(예: `https://auth.example.com`)의 경우 클라이언트는 반드시 다음을 시도해야 합니다(**MUST**).

1. OAuth 2.0 인가 서버 메타데이터: `https://auth.example.com/.well-known/oauth-authorization-server`
2. OpenID Connect Discovery 1.0: `https://auth.example.com/.well-known/openid-configuration`

### 인가 서버 탐색 시퀀스 다이어그램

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

## 클라이언트 등록 방식

MCP는 세 가지 클라이언트 등록 메커니즘을 지원합니다. 시나리오에 따라 선택하세요.

- **클라이언트 ID 메타데이터 문서**: 클라이언트와 서버 사이에 사전 관계가 없는 경우(가장 일반적)
- **사전 등록**: 클라이언트와 서버 사이에 기존 관계가 있는 경우
- **동적 클라이언트 등록**: 하위 호환성이나 특정 요구 사항이 있는 경우

모든 옵션을 지원하는 클라이언트는 다음 우선순위를 따르는 것이 좋습니다(**SHOULD**).

1. 클라이언트가 해당 서버에 대해 사전 등록된 클라이언트 정보를 가지고 있으면 이를 사용합니다
2. 인가 서버가 지원을 나타내면(OAuth 인가 서버 메타데이터의 `client_id_metadata_document_supported`를 통해) 클라이언트 ID 메타데이터 문서를 사용합니다
3. 인가 서버가 지원하면(OAuth 인가 서버 메타데이터의 `registration_endpoint`를 통해) 대체 수단으로 동적 클라이언트 등록을 사용합니다
4. 다른 옵션을 사용할 수 없으면 사용자에게 클라이언트 정보를 입력하도록 요청합니다

### 클라이언트 ID 메타데이터 문서

MCP 클라이언트와 인가 서버는 [OAuth 클라이언트 ID 메타데이터 문서](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)에 명시된 OAuth 클라이언트 ID 메타데이터 문서를 지원하는 것이 좋습니다(**SHOULD**). 이 방식을 사용하면 클라이언트가 HTTPS URL을 클라이언트 식별자로 사용할 수 있으며, URL은 클라이언트 메타데이터가 있는 JSON 문서를 가리킵니다. 이는 서버와 클라이언트 사이에 기존 관계가 없는 일반적인 MCP 시나리오를 해결합니다.

#### 구현 요구 사항

클라이언트 ID 메타데이터 문서를 지원하는 MCP 구현은 [OAuth 클라이언트 ID 메타데이터 문서](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)에 명시된 요구 사항을 반드시 따라야 합니다(**MUST**). 주요 요구 사항은 다음과 같습니다.

**MCP 클라이언트:**

- 클라이언트는 RFC 요구 사항에 따라 메타데이터 문서를 반드시 HTTPS URL에서 호스팅해야 합니다(**MUST**)
- `client_id` URL은 반드시 "https" 스킴을 사용하고 경로 구성 요소를 포함해야 합니다(**MUST**). 예: `https://example.com/client.json`
- 메타데이터 문서에는 최소한 `client_id`, `client_name`, `redirect_uris` 프로퍼티가 반드시 포함되어야 합니다(**MUST**)
- 클라이언트는 메타데이터의 `client_id` 값이 문서 URL과 정확히 일치하도록 반드시 보장해야 합니다(**MUST**)
- 클라이언트는 [클라이언트 ID 메타데이터 문서 섹션 6.2](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6.2)에 설명된 대로 적절한 JWKS 설정과 함께 클라이언트 인증(예: 토큰 엔드포인트에 대한 요청)에 `private_key_jwt`를 사용할 수 있습니다(**MAY**)

**인가 서버:**

- URL 형식의 client_id를 만나면 메타데이터 문서를 가져오는 것이 좋습니다(**SHOULD**)
- 가져온 문서의 `client_id`가 URL과 정확히 일치하는지 반드시 검증해야 합니다(**MUST**)
- HTTP 캐시 헤더를 준수해 메타데이터를 캐시하는 것이 좋습니다(**SHOULD**)
- 인가 요청에 제시된 리디렉션 URI를 메타데이터 문서의 리디렉션 URI와 비교해 반드시 검증해야 합니다(**MUST**)
- 문서 구조가 유효한 JSON이고 필수 필드를 포함하는지 반드시 검증해야 합니다(**MUST**)
- [클라이언트 ID 메타데이터 문서 섹션 6](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6)의 보안 고려 사항을 따르는 것이 좋습니다(**SHOULD**)

#### 메타데이터 문서 예

```json
{
  "client_id": "https://app.example.com/oauth/client-metadata.json",
  "client_name": "Example MCP Client",
  "client_uri": "https://app.example.com",
  "logo_uri": "https://app.example.com/logo.png",
  "redirect_uris": [
    "http://127.0.0.1:3000/callback",
    "http://localhost:3000/callback"
  ],
  "grant_types": ["authorization_code"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}
```

#### 클라이언트 ID 메타데이터 문서 흐름

다음 다이어그램은 클라이언트 ID 메타데이터 문서를 사용할 때의 전체 흐름을 보여 줍니다.

```mermaid
sequenceDiagram
    participant User
    participant Client as MCP Client
    participant Server as Authorization Server
    participant Metadata as Metadata Endpoint<br/>(Client's HTTPS URL)
    participant Resource as MCP Server

    Note over Client,Metadata: Client hosts metadata at<br/>https://app.example.com/oauth/metadata.json

    User->>Client: Initiates connection to MCP Server
    Client->>Server: Authorization Request<br/>client_id=https://app.example.com/oauth/metadata.json<br/>redirect_uri=http://localhost:3000/callback

    Server->>User: Authentication prompt
    User->>Server: Provides credentials
    Note over Server: Authenticates user

    Note over Server: Detects URL-formatted client_id

    Server->>Metadata: GET https://app.example.com/oauth/metadata.json
    Metadata-->>Server: JSON Metadata Document<br/>{client_id, client_name, redirect_uris, ...}

    Note over Server: Validates:<br/>1. client_id matches URL<br/>2. redirect_uri in allowed list<br/>3. Document structure valid<br/>4. (Optional) Domain allowed via trust policy

    alt Validation Success
        Server->>User: Display consent page with client_name
        User->>Server: Approves access
        Server->>Client: Authorization code via redirect_uri
        Client->>Server: Exchange code for token<br/>client_id=https://app.example.com/oauth/metadata.json
        Server-->>Client: Access token
        Client->>Resource: MCP requests with access token
        Resource-->>Client: MCP responses
    else Validation Failure
        Server->>User: Error response<br/>error=invalid_client or invalid_request
    end

    Note over Server: Cache metadata for future requests<br/>(respecting HTTP cache headers)
```

#### 탐색

인가 서버는 OAuth 인가 서버 메타데이터에 다음 프로퍼티를 포함해 클라이언트 ID 메타데이터 문서를 사용하는 클라이언트를 지원함을 알립니다.

```json
{
  "client_id_metadata_document_supported": true
}
```

MCP 클라이언트는 이 기능을 확인하는 것이 좋으며(**SHOULD**), 사용할 수 없으면 동적 클라이언트 등록이나 사전 등록으로 대체할 수 있습니다(**MAY**).

### 사전 등록

MCP 클라이언트는 사전 등록 흐름에서 제공되는 것과 같은 정적 클라이언트 자격 증명 옵션을 지원하는 것이 좋습니다(**SHOULD**). 다음과 같은 방법이 있습니다.

1. MCP 클라이언트가 해당 인가 서버와 상호작용할 때 사용할 클라이언트 ID(및 해당하는 경우 클라이언트 자격 증명)를 하드코딩합니다.
2. 사용자가 직접 OAuth 클라이언트를 등록한 뒤(예: 서버가 호스팅하는 설정 인터페이스를 통해) 이러한 세부 정보를 입력할 수 있는 UI를 제공합니다.

### 동적 클라이언트 등록

MCP 클라이언트와 인가 서버는 MCP 클라이언트가 사용자 상호작용 없이 OAuth 클라이언트 ID를 얻을 수 있도록 OAuth 2.0 동적 클라이언트 등록 프로토콜 [RFC7591](https://datatracker.ietf.org/doc/html/rfc7591)을 지원할 수 있습니다(**MAY**). 이 옵션은 이전 버전의 MCP 인가 명세와의 하위 호환성을 위해 포함되었습니다.

## 스코프 선택 전략

인가 흐름을 구현할 때 MCP 클라이언트는 의도한 작업에 필요한 스코프만 요청해 최소 권한 원칙을 따르는 것이 좋습니다(**SHOULD**). 초기 인가 핸드셰이크 중에 MCP 클라이언트는 스코프 선택에 다음 우선순위를 따르는 것이 좋습니다(**SHOULD**).

1. 제공된 경우 401 응답의 초기 `WWW-Authenticate` 헤더에 있는 **`scope` 매개변수를 사용합니다**
2. **`scope`를 사용할 수 없으면** 보호된 리소스 메타데이터 문서의 `scopes_supported`에 정의된 모든 스코프를 사용하고, `scopes_supported`가 정의되지 않았으면 `scope` 매개변수를 생략합니다.

이 방식은 MCP 클라이언트의 범용적인 특성을 수용합니다. MCP 클라이언트는 일반적으로 개별 스코프 선택에 관해 충분한 정보에 기반한 결정을 내릴 도메인별 지식이 없습니다. 사용 가능한 모든 스코프를 요청하면 인가 서버와 최종 사용자가 동의 과정에서 적절한 권한을 결정할 수 있습니다.

이 방식은 최소 권한 원칙을 따르면서 사용자의 불편을 최소화합니다. `scopes_supported` 필드는 기본 기능에 필요한 최소한의 스코프 집합을 나타내기 위한 것이며([스코프 최소화](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#scope-minimization) 참고), 추가 스코프는 [스코프 챌린지 처리](#scope-challenge-handling) 섹션에 설명된 단계적 인가 흐름 단계를 통해 점진적으로 요청합니다.

## 인가 흐름 단계

전체 인가 흐름은 다음과 같이 진행됩니다.

```mermaid
sequenceDiagram
    participant B as User-Agent (Browser)
    participant C as Client
    participant M as MCP Server (Resource Server)
    participant A as Authorization Server

    C->>M: MCP request without token
    M->>C: HTTP 401 Unauthorized with WWW-Authenticate header
    Note over C: Extract resource_metadata URL from WWW-Authenticate

    C->>M: Request Protected Resource Metadata
    M->>C: Return metadata

    Note over C: Parse metadata and extract authorization server(s)<br/>Client determines AS to use

    C->>A: GET Authorization server metadata endpoint
    Note over C,A: Try OAuth 2.0 and OpenID Connect<br/>discovery endpoints in priority order
    A-->>C: Authorization server metadata

    alt Client ID Metadata Documents
        Note over C: Client uses HTTPS URL as client_id
        Note over A: Server detects URL-formatted client_id
        A->>C: Fetch metadata from client_id URL
        C-->>A: JSON metadata document
        Note over A: Validate metadata and redirect_uris
    else Dynamic client registration
        C->>A: POST /register
        A->>C: Client Credentials
    else Pre-registered client
        Note over C: Use existing client_id
    end

    Note over C: Generate PKCE parameters<br/>Include resource parameter<br/>Apply scope selection strategy
    C->>B: Open browser with authorization URL + code_challenge + resource
    B->>A: Authorization request with resource parameter
    Note over A: User authorizes
    A->>B: Redirect to callback with authorization code
    B->>C: Authorization code callback
    C->>A: Token request + code_verifier + resource
    A->>C: Access token (+ refresh token)
    C->>M: MCP request with access token
    M-->>C: MCP response
    Note over C,M: MCP communication continues with valid token
```

## 리소스 매개변수 구현

MCP 클라이언트는 토큰을 요청하는 대상 리소스를 명시적으로 지정하기 위해 [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)에 정의된 OAuth 2.0 리소스 지시자를 반드시 구현해야 합니다(**MUST**). `resource` 매개변수는 다음을 따릅니다.

1. 인가 요청과 토큰 요청 모두에 반드시 포함되어야 합니다(**MUST**).
2. 클라이언트가 토큰을 사용하려는 MCP 서버를 반드시 식별해야 합니다(**MUST**).
3. [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#name-access-token-request)에 정의된 MCP 서버의 표준 URI를 반드시 사용해야 합니다(**MUST**).

### 표준 서버 URI

이 명세의 목적상 MCP 서버의 표준 URI는 [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#section-2)에 명시된 리소스 식별자로 정의되며 [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728)의 `resource` 매개변수와 일치합니다.

MCP 클라이언트는 [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707)의 안내에 따라 접근하려는 MCP 서버에 대해 제공할 수 있는 가장 구체적인 URI를 제공하는 것이 좋습니다(**SHOULD**). 표준 형식은 소문자 스킴과 호스트 구성 요소를 사용하지만, 구현은 견고성과 상호 운용성을 위해 대문자 스킴과 호스트 구성 요소를 받아들이는 것이 좋습니다(**SHOULD**).

유효한 표준 URI의 예는 다음과 같습니다.

- `https://mcp.example.com/mcp`
- `https://mcp.example.com`
- `https://mcp.example.com:8443`
- `https://mcp.example.com/server/mcp`(개별 MCP 서버를 식별하는 데 경로 구성 요소가 필요한 경우)

유효하지 않은 표준 URI의 예는 다음과 같습니다.

- `mcp.example.com`(스킴 없음)
- `https://mcp.example.com#fragment`(프래그먼트 포함)

> **참고:** [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986)에 따르면 `https://mcp.example.com/`(후행 슬래시 있음)과 `https://mcp.example.com`(후행 슬래시 없음)은 모두 기술적으로 유효한 절대 URI이지만, 구현은 특정 리소스에서 후행 슬래시가 의미상 중요한 경우가 아니라면 상호 운용성을 높이기 위해 후행 슬래시가 없는 형식을 일관되게 사용하는 것이 좋습니다(**SHOULD**).

예를 들어 `https://mcp.example.com`의 MCP 서버에 접근하는 경우 인가 요청에는 다음이 포함됩니다.

```
&resource=https%3A%2F%2Fmcp.example.com
```

MCP 클라이언트는 인가 서버의 지원 여부와 관계없이 이 매개변수를 반드시 보내야 합니다(**MUST**).

## 액세스 토큰 사용

### 토큰 요구 사항

MCP 서버에 요청할 때 액세스 토큰 처리는 반드시 [OAuth 2.1 섹션 5 "Resource Requests"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5)에 정의된 요구 사항을 준수해야 합니다(**MUST**). 구체적으로는 다음과 같습니다.

1. MCP 클라이언트는 [OAuth 2.1 섹션 5.1.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.1.1)에 정의된 Authorization 요청 헤더 필드를 반드시 사용해야 합니다(**MUST**).

```
Authorization: Bearer <access-token>
```

같은 논리적 세션의 일부이더라도, 인가는 클라이언트에서 서버로의 모든 HTTP 요청에 반드시 포함되어야 합니다(**MUST**).

2. 액세스 토큰은 URI 쿼리 문자열에 포함해서는 안 됩니다(**MUST NOT**)

요청 예는 다음과 같습니다.

```http
GET /mcp HTTP/1.1
Host: mcp.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### 토큰 처리

OAuth 2.1 리소스 서버 역할을 하는 MCP 서버는 [OAuth 2.1 섹션 5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.2)에 설명된 대로 액세스 토큰을 반드시 검증해야 합니다(**MUST**). MCP 서버는 [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#section-2)에 따라 액세스 토큰이 자신을 의도한 대상으로 해 발급되었는지 반드시 검증해야 합니다(**MUST**). 검증에 실패하면 서버는 반드시 [OAuth 2.1 섹션 5.3](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.3)의 오류 처리 요구 사항에 따라 응답해야 합니다(**MUST**). 유효하지 않거나 만료된 토큰은 반드시 HTTP 401 응답을 받아야 합니다(**MUST**).

MCP 클라이언트는 MCP 서버의 인가 서버가 발급한 토큰이 아닌 다른 토큰을 MCP 서버에 보내서는 안 됩니다(**MUST NOT**).

MCP 서버는 반드시 자신의 리소스에 사용할 수 있는 유효한 토큰만 받아들여야 합니다(**MUST**).

MCP 서버는 그 밖의 토큰을 받아들이거나 전달해서는 안 됩니다(**MUST NOT**).

## 오류 처리

서버는 인가 오류에 대해 반드시 적절한 HTTP 상태 코드를 반환해야 합니다(**MUST**).

| 상태 코드 | 설명 | 용도 |
| --- | --- | --- |
| 401 | Unauthorized | 인가가 필요하거나 토큰이 유효하지 않음 |
| 403 | Forbidden | 유효하지 않은 스코프 또는 권한 부족 |
| 400 | Bad Request | 형식이 잘못된 인가 요청 |

### 스코프 챌린지 처리

이 섹션에서는 클라이언트가 이미 토큰을 가지고 있지만 추가 권한이 필요할 때 런타임 작업 중 발생하는 스코프 부족 오류를 처리하는 방법을 다룹니다. 이는 [OAuth 2.1 섹션 5](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5)에 정의된 오류 처리 패턴을 따르고 [RFC 9728(OAuth 2.0 보호된 리소스 메타데이터)](https://datatracker.ietf.org/doc/html/rfc9728)의 메타데이터 필드를 활용합니다.

#### 런타임 스코프 부족 오류

클라이언트가 런타임 작업 중 스코프가 부족한 액세스 토큰으로 요청하면 서버는 다음과 같이 응답하는 것이 좋습니다(**SHOULD**).

- `HTTP 403 Forbidden` 상태 코드([RFC 6750 섹션 3.1](https://datatracker.ietf.org/doc/html/rfc6750#section-3.1)에 따름)
- `Bearer` 스킴과 추가 매개변수가 있는 `WWW-Authenticate` 헤더
    - `error="insufficient_scope"` - 인가 실패의 구체적인 유형을 나타냅니다
    - `scope="required_scope1 required_scope2"` - 작업에 필요한 최소 스코프를 지정합니다
    - `resource_metadata` - 보호된 리소스 메타데이터 문서의 URI입니다(401 응답과의 일관성을 위함)
    - `error_description`(선택) - 사람이 읽을 수 있는 오류 설명입니다

**서버 스코프 관리**: 스코프 부족 오류로 응답할 때 서버는 현재 요청을 충족하는 데 필요한 스코프를 `scope` 매개변수에 포함하는 것이 좋습니다(**SHOULD**).

서버는 어떤 스코프를 포함할지 유연하게 결정할 수 있습니다.

- **최소 방식**: 특정 작업에 새로 필요한 스코프를 포함합니다. 기존에 부여된 스코프도 필요하다면 클라이언트가 이전에 부여된 권한을 잃지 않도록 함께 포함합니다.
- **권장 방식**: 클라이언트가 이전에 부여된 권한을 잃지 않도록 관련된 기존 스코프와 새로 필요한 스코프를 모두 포함합니다
- **확장 방식**: 기존 스코프, 새로 필요한 스코프, 일반적으로 함께 사용되는 관련 스코프를 포함합니다

선택은 사용자 경험에 미치는 영향과 인가의 번거로움에 대한 서버의 평가에 따라 달라집니다.

서버는 클라이언트에 예측 가능한 동작을 제공하기 위해 스코프 포함 전략을 일관되게 유지하는 것이 좋습니다(**SHOULD**).

잘못 설정된 스코프는 잦은 사용자 상호작용을 요구할 수 있으므로, 서버는 응답에 포함할 스코프를 결정할 때 사용자 경험에 미치는 영향을 고려하는 것이 좋습니다(**SHOULD**).

스코프 부족 응답의 예는 다음과 같습니다.

```http
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope",
                         scope="files:read files:write user:profile",
                         resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                         error_description="Additional file write permission required"
```

#### 단계적 인가 흐름

클라이언트는 초기 인가 중이나 런타임에 스코프 관련 오류(`insufficient_scope`)를 받습니다. 클라이언트는 단계적 인가 흐름을 통해 늘어난 스코프 집합으로 새 액세스 토큰을 요청하거나 다른 적절한 방법으로 오류를 처리해 이러한 오류에 대응하는 것이 좋습니다(**SHOULD**). 사용자를 대신해 동작하는 클라이언트는 단계적 인가 흐름을 시도하는 것이 좋습니다(**SHOULD**). 자신을 위해 동작하는 클라이언트(`client_credentials` 클라이언트)는 단계적 인가 흐름을 시도하거나 요청을 즉시 중단할 수 있습니다(**MAY**).

흐름은 다음과 같습니다.

1. 인가 서버 응답이나 `WWW-Authenticate` 헤더에서 **오류 정보를 파싱합니다**
2. [스코프 선택 전략](#scope-selection-strategy)에 설명된 대로 **필요한 스코프를 결정합니다**.
3. 결정된 스코프 집합으로 **(재)인가를 시작합니다**
4. 새 인가로 **원래 요청을 재시도합니다**. 몇 번을 넘지 않게 하고, 그래도 실패하면 영구적인 인가 실패로 취급합니다

클라이언트는 같은 리소스와 작업 조합에 대한 반복적인 실패를 피하기 위해 재시도 한도를 구현하고(**SHOULD**) 스코프 업그레이드 시도를 추적하는 것이 좋습니다(**SHOULD**).

## 보안 고려 사항

구현은 [OAuth 2.1 섹션 7. "Security Considerations"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#name-security-considerations)에 제시된 OAuth 2.1 보안 모범 사례를 반드시 따라야 합니다(**MUST**).

### 토큰 대상 바인딩과 유효성 검사

[RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html) 리소스 지시자는 **인가 서버가 이 기능을 지원하는 경우** 토큰을 의도한 대상에 바인딩해 중요한 보안 이점을 제공합니다. 현재와 미래의 채택을 가능하게 하기 위해 다음을 따릅니다.

- MCP 클라이언트는 [리소스 매개변수 구현](#resource-parameter-implementation) 섹션에 명시된 대로 인가 요청과 토큰 요청에 `resource` 매개변수를 반드시 포함해야 합니다(**MUST**)
- MCP 서버는 제시된 토큰이 자신이 사용하도록 발급되었는지 반드시 검증해야 합니다(**MUST**)

[보안 모범 사례 문서](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#token-passthrough)에서는 토큰 대상 유효성 검사가 중요한 이유와 토큰 패스스루가 명시적으로 금지되는 이유를 설명합니다.

### 토큰 탈취

클라이언트가 저장한 토큰이나 서버에 캐시되거나 로그에 기록된 토큰을 얻은 공격자는 리소스 서버에 정당해 보이는 요청으로 보호된 리소스에 접근할 수 있습니다.

클라이언트와 서버는 반드시 안전한 토큰 저장을 구현하고 [OAuth 2.1 섹션 7.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.1)에 설명된 OAuth 모범 사례를 따라야 합니다(**MUST**).

인가 서버는 유출된 토큰의 영향을 줄이기 위해 수명이 짧은 액세스 토큰을 발급하는 것이 좋습니다(**SHOULD**). 공개 클라이언트의 경우 인가 서버는 [OAuth 2.1 섹션 4.3.1 "Token Endpoint Extension"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-4.3.1)에 설명된 대로 리프레시 토큰을 반드시 순환해야 합니다(**MUST**).

### 통신 보안

구현은 [OAuth 2.1 섹션 1.5 "Communication Security"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-1.5)를 반드시 따라야 합니다(**MUST**).

구체적으로는 다음과 같습니다.

1. 모든 인가 서버 엔드포인트는 반드시 HTTPS로 제공해야 합니다(**MUST**).
1. 모든 리디렉션 URI는 반드시 `localhost`이거나 HTTPS를 사용해야 합니다(**MUST**).

### 인가 코드 보호

인가 응답에 들어 있는 인가 코드에 접근한 공격자는 인가 코드를 액세스 토큰으로 교환하거나 다른 방식으로 인가 코드를 이용하려고 시도할 수 있습니다([OAuth 2.1 섹션 7.5](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5)에 자세히 설명됨).

이를 완화하기 위해 MCP 클라이언트는 [OAuth 2.1 섹션 7.5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5.2)에 따라 반드시 PKCE를 구현하고(**MUST**), 인가를 진행하기 전에 반드시 PKCE 지원을 확인해야 합니다(**MUST**). PKCE는 클라이언트가 비밀 검증자와 챌린지 쌍을 만들도록 요구해 원래 요청자만 인가 코드를 토큰으로 교환할 수 있게 함으로써 인가 코드 가로채기와 인젝션 공격을 방지하는 데 도움이 됩니다.

MCP 클라이언트는 [OAuth 2.1 섹션 4.1.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-4.1.1)의 요구에 따라 기술적으로 가능한 경우 반드시 `S256` 코드 챌린지 메서드를 사용해야 합니다(**MUST**).

OAuth 2.1과 PKCE 명세는 클라이언트가 PKCE 지원을 탐색하는 메커니즘을 정의하지 않으므로, MCP 클라이언트는 이 기능을 확인하기 위해 반드시 인가 서버 메타데이터에 의존해야 합니다(**MUST**).

- **OAuth 2.0 인가 서버 메타데이터**: `code_challenge_methods_supported`가 없으면 인가 서버는 PKCE를 지원하지 않는 것이며 MCP 클라이언트는 반드시 진행을 거부해야 합니다(**MUST**).

- **OpenID Connect Discovery 1.0**: [OpenID 제공자 메타데이터](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderMetadata)는 `code_challenge_methods_supported`를 정의하지 않지만, OpenID 제공자는 일반적으로 이 필드를 포함합니다. MCP 클라이언트는 제공자 메타데이터 응답에 `code_challenge_methods_supported`가 있는지 반드시 확인해야 합니다(**MUST**). 필드가 없으면 MCP 클라이언트는 반드시 진행을 거부해야 합니다(**MUST**).

OpenID Connect Discovery 1.0을 제공하는 인가 서버는 MCP 호환성을 보장하기 위해 메타데이터에 `code_challenge_methods_supported`를 반드시 포함해야 합니다(**MUST**).

### 오픈 리디렉션

공격자는 사용자를 피싱 사이트로 유도하기 위해 악의적인 리디렉션 URI를 만들 수 있습니다.

MCP 클라이언트는 반드시 인가 서버에 리디렉션 URI를 등록해 두어야 합니다(**MUST**).

인가 서버는 리디렉션 공격을 방지하기 위해 정확한 리디렉션 URI를 사전 등록된 값과 비교해 반드시 검증해야 합니다(**MUST**).

MCP 클라이언트는 인가 코드 흐름에서 state 매개변수를 사용하고 검증하며, 원래 state를 포함하지 않거나 일치하지 않는 결과를 폐기하는 것이 좋습니다(**SHOULD**).

인가 서버는 [OAuth 2.1 섹션 7.12.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.12.2)에 제시된 제안에 따라 사용자 에이전트를 신뢰할 수 없는 URI로 리디렉션하지 않도록 반드시 예방 조치를 취해야 합니다(**MUST**).

인가 서버는 리디렉션 URI를 신뢰하는 경우에만 사용자 에이전트를 자동으로 리디렉션하는 것이 좋습니다(**SHOULD**). URI를 신뢰할 수 없으면 인가 서버는 사용자에게 알리고 사용자의 올바른 결정에 맡길 수 있습니다(MAY).

### 클라이언트 ID 메타데이터 문서 보안

클라이언트 ID 메타데이터 문서를 구현할 때 인가 서버는 [OAuth 클라이언트 ID 메타데이터 문서 섹션 6](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00#name-security-considerations)에 자세히 설명된 보안 영향을 반드시 고려해야 합니다(**MUST**). 주요 고려 사항은 다음과 같습니다.

#### 인가 서버 남용 방지

인가 서버는 알 수 없는 클라이언트에서 URL을 입력으로 받아 그 URL을 가져옵니다. 악의적인 클라이언트는 이를 이용해 인가 서버가 임의의 URL에 요청하도록 유발할 수 있습니다. 예를 들어 인가 서버가 접근할 수 있는 비공개 관리 엔드포인트에 요청하게 할 수 있습니다.

메타데이터 문서를 가져오는 인가 서버는 [OAuth 클라이언트 ID 메타데이터 문서: 서버 측 요청 위조(SSRF) 공격](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00#name-server-side-request-forgery)에 설명된 [서버 측 요청 위조(SSRF)](https://developer.mozilla.org/docs/Web/Security/Attacks/SSRF) 위험을 고려하는 것이 좋습니다(**SHOULD**).

#### localhost 리디렉션 URI 위험

클라이언트 ID 메타데이터 문서만으로는 `localhost` URL 사칭을 방지할 수 없습니다. 공격자는 다음과 같은 방법으로 어떤 클라이언트든 사칭할 수 있습니다.

1. 정당한 클라이언트의 메타데이터 URL을 자신의 `client_id`로 제공합니다
2. 임의의 `localhost` 포트에 바인딩하고 그 주소를 redirect_uri로 제공합니다
3. 사용자가 승인하면 리디렉션을 통해 인가 코드를 받습니다

서버에는 정당한 클라이언트의 메타데이터 문서가, 사용자에게는 정당한 클라이언트의 이름이 보이므로 공격을 감지하기 어렵습니다.

인가 서버는 다음을 따릅니다.

- `localhost` 전용 리디렉션 URI에 대해 추가 경고를 표시하는 것이 좋습니다(**SHOULD**)
- 보안을 강화하기 위해 추가 증명 메커니즘을 요구할 수 있습니다(**MAY**)
- 인가 중에 리디렉션 URI 호스트 이름을 반드시 명확하게 표시해야 합니다(**MUST**)

#### 신뢰 정책

인가 서버는 도메인 기반 신뢰 정책을 구현할 수 있습니다(**MAY**).

- 신뢰할 수 있는 도메인의 허용 목록(보호된 서버의 경우)
- 모든 HTTPS `client_id` 수락(개방형 서버의 경우)
- 알 수 없는 도메인에 대한 평판 확인
- 도메인 연령이나 인증서 유효성 검사에 따른 제한
- 피싱을 방지하기 위해 CIMD와 그 밖의 연관된 클라이언트 호스트 이름을 눈에 띄게 표시

서버는 자신의 접근 정책에 대한 완전한 제어권을 유지합니다.

### 혼동된 대리인 문제

공격자는 서드파티 API의 중개자 역할을 하는 MCP 서버를 악용해 [혼동된 대리인 취약점](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#confused-deputy-problem)을 일으킬 수 있습니다. 탈취한 인가 코드를 사용해 사용자 동의 없이 액세스 토큰을 얻을 수 있습니다.

정적 클라이언트 ID를 사용하는 MCP 프록시 서버는 서드파티 인가 서버(추가 동의가 필요할 수 있음)로 전달하기 전에 동적으로 등록된 각 클라이언트에 대해 반드시 사용자 동의를 얻어야 합니다(**MUST**).

### 액세스 토큰 권한 제한

서버가 다른 리소스용으로 발급된 토큰을 받아들이면 공격자가 무단으로 접근하거나 다른 방식으로 MCP 서버를 침해할 수 있습니다.

이 취약점에는 두 가지 중요한 측면이 있습니다.

1. **대상 유효성 검사 실패.** MCP 서버가 토큰이 자신을 위해 의도된 것인지 확인하지 않으면(예: [RFC9068](https://www.rfc-editor.org/rfc/rfc9068.html)에 언급된 대상 클레임을 통해) 원래 다른 서비스용으로 발급된 토큰을 받아들일 수 있습니다. 이는 OAuth의 근본적인 보안 경계를 깨뜨려, 공격자가 정당한 토큰을 의도하지 않은 다른 서비스에 재사용할 수 있게 합니다.
2. **토큰 패스스루.** MCP 서버가 잘못된 대상의 토큰을 받아들일 뿐만 아니라 이 토큰을 수정하지 않고 다운스트림 서비스로 전달하면 ["혼동된 대리인" 문제](#confused-deputy-problem)를 일으킬 수 있습니다. 이 경우 다운스트림 API는 토큰이 MCP 서버에서 온 것처럼 잘못 신뢰하거나 업스트림 API가 토큰을 검증했다고 가정할 수 있습니다. 자세한 내용은 보안 모범 사례 가이드의 [토큰 패스스루 섹션](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#token-passthrough)을 참고하세요.

MCP 서버는 요청을 처리하기 전에 액세스 토큰이 해당 MCP 서버용으로 발급되었는지 확인해 반드시 액세스 토큰을 검증하고(**MUST**), 권한이 없는 당사자에게 데이터가 반환되지 않도록 필요한 모든 조치를 취해야 합니다.

MCP 서버는 들어오는 토큰을 검증하기 위해 [OAuth 2.1 - 섹션 5.2](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#section-5.2)의 지침을 반드시 따라야 합니다(**MUST**).

MCP 서버는 반드시 자신을 위해 의도된 토큰만 받아들여야 하며(**MUST**), 대상 클레임에 자신을 포함하지 않는 토큰을 반드시 거부하거나(**MUST**) 다른 방식으로 자신이 토큰의 의도된 수신자인지 확인해야 합니다. 자세한 내용은 [보안 모범 사례의 토큰 패스스루 섹션](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#token-passthrough)을 참고하세요.

MCP 서버가 업스트림 API에 요청하면 해당 API에 대해 OAuth 클라이언트 역할을 할 수 있습니다. 업스트림 API에서 사용하는 액세스 토큰은 업스트림 인가 서버가 발급한 별도의 토큰입니다. MCP 서버는 MCP 클라이언트에서 받은 토큰을 그대로 전달해서는 안 됩니다(**MUST NOT**).

MCP 클라이언트는 토큰을 요청하는 대상 리소스를 명시적으로 지정하기 위해 [RFC 8707 - Resource Indicators for OAuth 2.0](https://www.rfc-editor.org/rfc/rfc8707.html)에 정의된 `resource` 매개변수를 반드시 구현하고 사용해야 합니다(**MUST**). 이 요구 사항은 [RFC 9728 섹션 7.4](https://datatracker.ietf.org/doc/html/rfc9728#section-7.4)의 권장 사항과 일치합니다. 이렇게 하면 액세스 토큰이 의도한 리소스에 바인딩되어 다른 서비스에서 오용될 수 없습니다.

## MCP 인가 확장

핵심 프로토콜에는 추가적인 인가 메커니즘을 정의하는 여러 인가 확장이 있습니다. 이러한 확장의 특징은 다음과 같습니다.

- **선택적** - 구현은 이러한 확장을 채택하기로 선택할 수 있습니다
- **추가적** - 확장은 핵심 프로토콜 기능을 수정하거나 깨뜨리지 않으며, 핵심 프로토콜 동작을 유지하면서 새로운 기능을 추가합니다
- **조합 가능** - 확장은 모듈식이며 충돌 없이 함께 동작하도록 설계되어, 구현이 여러 확장을 동시에 채택할 수 있습니다
- **독립적인 버전 관리** - 확장은 핵심 MCP 버전 주기를 따르지만 필요에 따라 독립적인 버전 관리를 채택할 수 있습니다

지원되는 확장 목록은 [MCP 인가 확장](https://github.com/modelcontextprotocol/ext-auth) 저장소에서 확인할 수 있습니다.
