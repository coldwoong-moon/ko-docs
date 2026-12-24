<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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
- OAuth 2.0 Bearer Token Usage([RFC6750](https://datatracker.ietf.org/doc/html/rfc6750))
- OAuth 2.0 Authorization Server Metadata([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))
- OAuth 2.0 Dynamic Client Registration Protocol([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))
- Resource Indicators for OAuth 2.0([RFC8707](https://www.rfc-editor.org/rfc/rfc8707.html))
- OAuth 2.0 Protected Resource Metadata([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))
- OAuth 2.0 Authorization Server Issuer Identification([RFC9207](https://datatracker.ietf.org/doc/html/rfc9207))
- OAuth Client ID Metadata Documents([draft-ietf-oauth-client-id-metadata-document-00](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00))
- [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)
- OpenID Connect Dynamic Client Registration 1.0([OpenID Connect Registration](https://openid.net/specs/openid-connect-registration-1_0.html))

## 역할

보호된 *MCP 서버*는 액세스 토큰을 사용하는 보호된 리소스 요청을 받아들이고 응답할 수 있는 [OAuth 2.1 리소스 서버](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*MCP 클라이언트*는 리소스 소유자를 대신해 보호된 리소스 요청을 하는 [OAuth 2.1 클라이언트](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*인가 서버*는 (필요하면) 사용자와 상호작용하고 MCP 서버에서 사용할 액세스 토큰을 발급하는 책임을 집니다. 인가 서버의 구현 세부 사항은 이 명세의 범위를 벗어납니다. 리소스 서버와 함께 호스팅할 수도 있고 별도의 주체일 수도 있습니다. [인가 서버 탐색](authorization-server-discovery.md)에서는 MCP 서버가 대응하는 인가 서버의 위치를 클라이언트에 알리는 방법을 명시합니다.

## 개요

1. 인가 서버는 반드시 기밀 클라이언트와 공개 클라이언트 모두에 대한 적절한 보안 조치와 함께 OAuth 2.1을 구현해야 합니다(**MUST**).

2. 인가 서버와 MCP 클라이언트는 [OAuth 클라이언트 ID 메타데이터 문서](client-registration.md#client-id-metadata-documents)([draft-ietf-oauth-client-id-metadata-document-00](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00))를 지원하는 것이 좋습니다(**SHOULD**).

3. 인가 서버와 MCP 클라이언트는 OAuth 2.0 동적 클라이언트 등록 프로토콜([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))을 지원할 수 있습니다(**MAY**). [동적 클라이언트 등록](client-registration.md#dynamic-client-registration)은 사용 중단되었으며, 클라이언트 ID 메타데이터 문서를 지원하지 않는 인가 서버와의 하위 호환성을 위해 유지됩니다.

4. MCP 서버는 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 구현해야 합니다(**MUST**). MCP 클라이언트는 [인가 서버 탐색](authorization-server-discovery.md)에 반드시 OAuth 2.0 보호된 리소스 메타데이터를 사용해야 합니다(**MUST**).

5. MCP 인가 서버는 다음 탐색 메커니즘 중 적어도 하나를 반드시 제공해야 합니다(**MUST**).
    - OAuth 2.0 인가 서버 메타데이터([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))
    - [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)

    MCP 클라이언트는 인가 서버와 상호작용하는 데 필요한 정보를 얻기 위해 두 [탐색 메커니즘](authorization-server-discovery.md#authorization-server-metadata-discovery)을 반드시 모두 지원해야 합니다(**MUST**).

## 인가 서버 탐색

MCP 서버는 OAuth 2.0 보호된 리소스 메타데이터를 통해 연관된 인가 서버를 알리고, MCP 클라이언트는 인가 서버 메타데이터 탐색을 통해 인가 서버 엔드포인트와 지원되는 기능을 파악합니다. 구현은 [인가 서버 탐색](authorization-server-discovery.md)에 정의된 규범적 탐색 요구 사항을 반드시 따라야 합니다(**MUST**).

## 클라이언트 등록

인가 흐름을 시작하기 전에 MCP 클라이언트는 [클라이언트 등록](client-registration.md)에 정의된 요구 사항과 선택 우선순위에 따라 클라이언트 ID 메타데이터 문서, 사전 등록, 동적 클라이언트 등록이라는 세 가지 등록 메커니즘 중 하나로 반드시 클라이언트 ID를 얻어야 합니다(**MUST**).

## 스코프 선택 전략

MCP 서버는 리소스에 접근하는 데 필요한 스코프를 나타내기 위해 [RFC 6750 섹션 3](https://datatracker.ietf.org/doc/html/rfc6750#section-3)에 정의된 대로 `WWW-Authenticate` 헤더에 `scope` 매개변수를 포함하는 것이 좋습니다(**SHOULD**). 이렇게 하면 클라이언트는 최소 권한 원칙에 따라 인가 중에 요청할 적절한 스코프를 즉시 안내받고, 과도한 권한을 요청하지 않게 됩니다.

`WWW-Authenticate` 챌린지에 포함된 스코프는 `scopes_supported`와 일치하거나, 그 부분 집합이나 상위 집합이거나, 엄격한 부분 집합도 상위 집합도 아닌 다른 모음일 수 있습니다(**MAY**). 클라이언트는 챌린지에 제시된 스코프 집합과 `scopes_supported` 사이에 특정한 집합 관계가 있다고 가정해서는 안 됩니다(**MUST NOT**). 클라이언트는 챌린지에 제공된 스코프를 반드시 현재 작업에 대해 권위 있는 것으로 취급해야 합니다(**MUST**). 이 스코프들은 현재 요청을 충족하는 데 필요합니다. 다시 인가할 때 클라이언트는 다른 작업에 필요한 권한을 잃지 않도록 이 스코프를 이전에 부여된 스코프와 함께 포함하는 것이 좋습니다(**SHOULD**)([단계적 인가 흐름](#step-up-authorization-flow) 참고). 서버는 스코프 집합을 구성하는 방식의 일관성을 위해 노력하는 것이 좋지만(**SHOULD**), 동적으로 발급되는 모든 스코프를 `scopes_supported`로 노출할 필요는 없습니다.

스코프 안내가 있는 401 응답의 예는 다음과 같습니다.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                         scope="files:read"
```

인가 흐름을 구현할 때 MCP 클라이언트는 의도한 작업에 필요한 스코프만 요청해 최소 권한 원칙을 따르는 것이 좋습니다(**SHOULD**). 초기 인가 핸드셰이크 중에 MCP 클라이언트는 스코프 선택에 다음 우선순위를 따르는 것이 좋습니다(**SHOULD**).

1. 제공된 경우 401 응답의 초기 `WWW-Authenticate` 헤더에 있는 **`scope` 매개변수를 사용합니다**
2. **`scope`를 사용할 수 없으면** 보호된 리소스 메타데이터 문서의 `scopes_supported`에 정의된 모든 스코프를 사용하고, `scopes_supported`가 정의되지 않았으면 `scope` 매개변수를 생략합니다.

`scopes_supported` 필드는 기본 기능에 필요한 최소한의 스코프 집합을 나타내기 위한 것이며([스코프 최소화](../../../../docs/2026-07-28/tutorials/security/security_best_practices.md#scope-minimization) 참고), 추가 스코프는 [스코프 챌린지 처리](#scope-challenge-handling) 섹션에 설명된 단계적 인가 흐름 단계를 통해 점진적으로 요청합니다.

## 인가 흐름 단계

흐름에 표시된 등록 단계는 [클라이언트 등록](client-registration.md)에 정의된 메커니즘 중 하나를 사용합니다.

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

    Note over C: Generate PKCE parameters<br/>Include resource parameter<br/>Apply scope selection strategy<br/>Record expected issuer
    C->>B: Open browser with authorization URL + code_challenge + resource
    B->>A: Authorization request with resource parameter
    Note over A: User authorizes
    A->>B: Redirect to callback with authorization code + iss
    B->>C: Authorization code callback
    Note over C: Validate iss against recorded issuer (RFC 9207)
    C->>A: Token request + code_verifier + resource
    A->>C: Access token (+ refresh token)
    C->>M: MCP request with access token
    M-->>C: MCP response
    Note over C,M: MCP communication continues with valid token
```

### 인가 응답 유효성 검사

사용자 에이전트를 리디렉션하기 전에 클라이언트는 선택한 인가 서버의 검증된 메타데이터 문서([인가 서버 메타데이터 탐색](authorization-server-discovery.md#authorization-server-metadata-discovery) 참고)에서 `issuer` 값을 반드시 기록하고(**MUST**), PKCE 코드 검증자(및 사용하는 경우 `state` 값)를 저장하는 데 사용하는 것과 같은 요청별 레코드에 연관시켜야 합니다. 이 섹션의 유효성 검사는 기록된 값이 진짜라는 점에 의존합니다. 예상 발급자를 검증되지 않은 원천에서 얻었다면 아무런 보호도 제공하지 않습니다.

MCP 인가 서버는 [RFC9207 섹션 2](https://datatracker.ietf.org/doc/html/rfc9207#section-2)에 정의된 대로 오류 응답을 포함한 인가 응답에 `iss` 매개변수를 포함하는 것이 좋습니다(**SHOULD**). `iss` 매개변수를 포함하는 인가 서버는 메타데이터에서 `authorization_response_iss_parameter_supported`를 `true`로 설정해 이를 반드시 알려야 합니다(**MUST**)([RFC9207 섹션 2.3](https://datatracker.ietf.org/doc/html/rfc9207#section-2.3)).

인가 응답을 받으면 MCP 클라이언트는 인가 코드를 토큰 엔드포인트에 전송하기 전에 반드시 [RFC9207 섹션 2.4](https://datatracker.ietf.org/doc/html/rfc9207#section-2.4)의 유효성 검사를 적용해야 합니다(**MUST**).

| `authorization_response_iss_parameter_supported` | 응답의 `iss` | 클라이언트 동작 |
| --- | --- | --- |
| `true` | 있음 | 단순 문자열 비교로 기록된 발급자와 비교합니다([RFC3986 섹션 6.2.1][1]) |
| `true` | 없음 | 응답을 거부합니다 |
| `false` 또는 없음 | 있음 | 단순 문자열 비교로 기록된 발급자와 비교합니다([RFC3986 섹션 6.2.1][1]) |
| `false` 또는 없음 | 없음 | 계속 진행합니다 |

[1]: https://datatracker.ietf.org/doc/html/rfc3986#section-6.2.1

세 번째 행은 [RFC9207 섹션 2.4](https://datatracker.ietf.org/doc/html/rfc9207#section-2.4)의 로컬 정책 조항을 적용합니다. 메타데이터를 업데이트하기 전에 `iss`를 내보내는 인가 서버를 수용하기 위해, 이 명세는 메타데이터로 알렸는지와 관계없이 존재하는 `iss`를 기록된 발급자와 비교합니다.

이 명세의 향후 리비전에서는 인가 서버의 `iss` 포함을 **SHOULD**에서 **MUST**로 격상할 것으로 예상됩니다. 구현자는 그 전환을 쉽게 하기 위해 지금 `iss`를 내보내고 검증하는 것이 권장됩니다. `iss`가 없을 때 클라이언트의 거부 동작은 그 리비전이 업그레이드 경로를 정의할 때까지 계속 `authorization_response_iss_parameter_supported`를 기준으로 합니다.

[RFC 9207 섹션 2.4](https://datatracker.ietf.org/doc/html/rfc9207#section-2.4)에 따라 `application/x-www-form-urlencoded` 응답에서 `iss` 값을 디코딩한 뒤, 클라이언트는 비교하기 전에 스킴이나 호스트의 대소문자 변환, 기본 포트 생략, 후행 슬래시 정규화, 퍼센트 인코딩 정규화([RFC 3986 섹션 6.2.2-6.2.3](https://datatracker.ietf.org/doc/html/rfc3986#section-6.2.2))를 적용해서는 안 됩니다(**MUST NOT**).

이 유효성 검사는 오류 응답에도 똑같이 적용됩니다. 일치하지 않으면 클라이언트는 `error`, `error_description`, `error_uri`에 따라 동작하거나 이를 표시해서는 안 됩니다(**MUST NOT**).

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

인가는 클라이언트에서 서버로의 모든 HTTP 요청에 반드시 포함되어야 합니다(**MUST**).

2. 액세스 토큰은 URI 쿼리 문자열에 포함해서는 안 됩니다(**MUST NOT**)

요청 예는 다음과 같습니다.

```http
POST /mcp HTTP/1.1
Host: mcp.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/list

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

### 토큰 처리

OAuth 2.1 리소스 서버 역할을 하는 MCP 서버는 [OAuth 2.1 섹션 5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.2)에 설명된 대로 액세스 토큰을 반드시 검증해야 합니다(**MUST**). MCP 서버는 [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#section-2)에 따라 액세스 토큰이 자신을 의도한 대상으로 해 발급되었는지 반드시 검증해야 합니다(**MUST**). 검증에 실패하면 서버는 반드시 [OAuth 2.1 섹션 5.3](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.3)의 오류 처리 요구 사항에 따라 응답해야 합니다(**MUST**). 유효하지 않거나 만료된 토큰은 반드시 HTTP 401 응답을 받아야 합니다(**MUST**).

MCP 클라이언트는 MCP 서버의 인가 서버가 발급한 토큰이 아닌 다른 토큰을 MCP 서버에 보내서는 안 됩니다(**MUST NOT**).

MCP 서버는 반드시 자신의 리소스에 사용할 수 있는 유효한 토큰만 받아들여야 합니다(**MUST**).

MCP 서버는 그 밖의 토큰을 받아들이거나 전달해서는 안 됩니다(**MUST NOT**).

## 리프레시 토큰

이 섹션에서는 MCP 클라이언트와 MCP 서버가 OAuth와 OpenID Connect 모두에서 리프레시 토큰을 처리하거나 발급할 때의 지침을 제공합니다.

리프레시 토큰을 원하는 **MCP 클라이언트**는 다음을 따릅니다.

- [OAuth 2.1 섹션 4.3](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-4.3)에 명시된 대로 전송과 저장 중에 리프레시 토큰을 반드시 기밀로 유지해야 합니다(**MUST**)
- `grant_types` 클라이언트 메타데이터에 `refresh_token`을 포함하는 것이 좋습니다(**SHOULD**)
- 인가 서버 메타데이터의 `scopes_supported`에 `offline_access`가 있으면 인가 요청과 토큰 요청의 `scope` 매개변수에 이를 추가할 수 있습니다(**MAY**)
- 리프레시 토큰이 발급될 것이라고 가정해서는 안 됩니다(**MUST NOT**). 인가 서버(AS)가 재량권을 가집니다

리프레시 토큰은 리소스 요구 사항이 아니므로 **MCP 서버**(보호된 리소스)는 `WWW-Authenticate` 스코프나 보호된 리소스 메타데이터의 `scopes_supported`에 `offline_access`를 포함하지 않는 것이 좋습니다(**SHOULD NOT**).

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

**서버 스코프 관리**: 스코프 부족 오류로 응답할 때 서버는 [RFC 6750 섹션 3.1](https://datatracker.ietf.org/doc/html/rfc6750#section-3.1)과 일관되게 현재 작업을 충족하는 데 필요한 스코프를 `scope` 매개변수에 포함하는 것이 좋습니다(**SHOULD**). `scope` 어트리뷰트는 요청된 리소스에 접근하는 데 필요한 스코프를 설명합니다. 서버는 클라이언트에 이전에 부여된 스코프를 포함할 필요가 없습니다.

서버가 어떤 스코프 포함 전략을 채택하든, 서버는 현재 작업에 필요한 모든 스코프를 하나의 챌린지에 포함하는 것이 좋습니다(**SHOULD**). 점진적으로 챌린지를 보내면(누락된 스코프 하나를 반환한 뒤 이후 재시도에서 또 다른 스코프를 반환함) 하나의 작업에 여러 번의 인가 왕복이 필요해지고 사용자 경험이 나빠집니다. 필요한 스코프는 특정 요청 인수와 컨텍스트에 따라 동적으로 결정될 수 있지만, 일단 결정되면 함께 내보내는 것이 좋습니다.

서버는 클라이언트에 예측 가능한 동작을 제공하기 위해 스코프 포함 전략을 일관되게 유지하는 것이 좋습니다(**SHOULD**).

잘못 설정된 스코프는 잦은 사용자 상호작용을 요구할 수 있으므로, 서버는 응답에 포함할 스코프를 결정할 때 사용자 경험에 미치는 영향을 고려하는 것이 좋습니다(**SHOULD**).

여러 작업에 걸친 스코프 누적은 클라이언트 측의 책임입니다. 스코프 합집합 요구 사항은 [단계적 인가 흐름](#step-up-authorization-flow)을 참고하세요.

스코프 부족 응답의 예는 다음과 같습니다.

```http
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope",
                         scope="files:write",
                         resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                         error_description="File write permission required for this operation"
```

#### 단계적 인가 흐름

클라이언트는 초기 인가 중이나 런타임에 스코프 관련 오류(`insufficient_scope`)를 받습니다. 클라이언트는 단계적 인가 흐름을 통해 늘어난 스코프 집합으로 새 액세스 토큰을 요청하거나 다른 적절한 방법으로 오류를 처리해 이러한 오류에 대응하는 것이 좋습니다(**SHOULD**). 사용자를 대신해 동작하는 클라이언트는 단계적 인가 흐름을 시도하는 것이 좋습니다(**SHOULD**). 자신을 위해 동작하는 클라이언트(`client_credentials` 클라이언트)는 단계적 인가 흐름을 시도하거나 요청을 즉시 중단할 수 있습니다(**MAY**).

흐름은 다음과 같습니다.

1. 인가 서버 응답이나 `WWW-Authenticate` 헤더에서 **오류 정보를 파싱합니다**
2. 클라이언트가 이전에 요청한 스코프 집합과 현재 챌린지의 스코프를 합집합으로 계산해 **필요한 스코프를 결정합니다**. 이렇게 하면 서버가 [RFC 6750 섹션 3.1](https://datatracker.ietf.org/doc/html/rfc6750#section-3.1)에 따라 작업별 스코프 챌린지를 내보낼 때 이전에 부여된 권한이 유지됩니다. 클라이언트는 초기 스코프 선택에 관한 안내를 위해 [스코프 선택 전략](#scope-selection-strategy)도 참고할 수 있습니다(**MAY**).
3. 결정된 스코프 집합으로 **(재)인가를 시작합니다**
4. 새 인가로 **원래 요청을 재시도합니다**. 몇 번을 넘지 않게 합니다. 그래도 실패하면 영구적인 인가 실패로 취급합니다

클라이언트는 같은 리소스와 작업 조합에 대한 반복적인 실패를 피하기 위해 재시도 한도를 구현하고(**SHOULD**) 스코프 업그레이드 시도를 추적하는 것이 좋습니다(**SHOULD**).

서버는 토큰이 작업에 충분한지 결정할 때, 더 넓은 스코프가 더 좁은 스코프를 포함하는 스코프 계층을 반드시 고려해야 합니다(**MUST**).

## 보안 고려 사항

이 명세의 구현은 토큰 대상 바인딩과 유효성 검사, 토큰 탈취, 통신 보안, 인가 코드 보호, 혼합 공격과 혼동된 대리인 공격, 오픈 리디렉션, 클라이언트 ID 메타데이터 문서 보안을 다루는 [보안 고려 사항](security-considerations.md)의 규범적 보안 요구 사항을 반드시 따라야 합니다(**MUST**).

## MCP 인가 확장

핵심 프로토콜에는 추가적인 인가 메커니즘을 정의하는 여러 인가 확장이 있습니다. 이러한 확장의 특징은 다음과 같습니다.

- **선택적** - 구현은 이러한 확장을 채택하기로 선택할 수 있습니다
- **추가적** - 확장은 핵심 프로토콜 기능을 수정하거나 깨뜨리지 않으며, 핵심 프로토콜 동작을 유지하면서 새로운 기능을 추가합니다
- **조합 가능** - 확장은 모듈식이며 충돌 없이 함께 동작하도록 설계되어, 구현이 여러 확장을 동시에 채택할 수 있습니다
- **독립적인 버전 관리** - 확장은 핵심 MCP 버전 주기를 따르지만 필요에 따라 독립적인 버전 관리를 채택할 수 있습니다

지원되는 확장 목록은 [MCP 인가 확장](https://github.com/modelcontextprotocol/ext-auth) 저장소에서 확인할 수 있습니다.
