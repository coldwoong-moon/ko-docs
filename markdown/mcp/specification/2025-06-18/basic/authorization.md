<!-- 원문: https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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

## 인가 흐름

### 역할

보호된 *MCP 서버*는 액세스 토큰을 사용하는 보호된 리소스 요청을 받아들이고 응답할 수 있는 [OAuth 2.1 리소스 서버](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*MCP 클라이언트*는 리소스 소유자를 대신해 보호된 리소스 요청을 하는 [OAuth 2.1 클라이언트](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#name-roles) 역할을 합니다.

*인가 서버*는 (필요하면) 사용자와 상호작용하고 MCP 서버에서 사용할 액세스 토큰을 발급하는 책임을 집니다. 인가 서버의 구현 세부 사항은 이 명세의 범위를 벗어납니다. 리소스 서버와 함께 호스팅할 수도 있고 별도의 주체일 수도 있습니다. [인가 서버 탐색 섹션](#authorization-server-discovery)에서는 MCP 서버가 대응하는 인가 서버의 위치를 클라이언트에 알리는 방법을 명시합니다.

### 개요

1. 인가 서버는 반드시 기밀 클라이언트와 공개 클라이언트 모두에 대한 적절한 보안 조치와 함께 OAuth 2.1을 구현해야 합니다(**MUST**).

1. 인가 서버와 MCP 클라이언트는 OAuth 2.0 동적 클라이언트 등록 프로토콜([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))을 지원하는 것이 좋습니다(**SHOULD**).

1. MCP 서버는 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 구현해야 합니다(**MUST**). MCP 클라이언트는 인가 서버 탐색에 반드시 OAuth 2.0 보호된 리소스 메타데이터를 사용해야 합니다(**MUST**).

1. 인가 서버는 반드시 OAuth 2.0 인가 서버 메타데이터([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))를 제공해야 합니다(**MUST**). MCP 클라이언트는 반드시 OAuth 2.0 인가 서버 메타데이터를 사용해야 합니다(**MUST**).

### 인가 서버 탐색

이 섹션에서는 MCP 서버가 연관된 인가 서버를 MCP 클라이언트에 알리는 메커니즘과, MCP 클라이언트가 인가 서버 엔드포인트와 지원되는 기능을 파악하는 탐색 과정을 설명합니다.

#### 인가 서버 위치

MCP 서버는 인가 서버의 위치를 나타내기 위해 반드시 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728)) 명세를 구현해야 합니다(**MUST**). MCP 서버가 반환하는 보호된 리소스 메타데이터 문서에는 적어도 하나의 인가 서버가 있는 `authorization_servers` 필드가 반드시 포함되어야 합니다(**MUST**).

`authorization_servers`의 구체적인 사용법은 이 명세의 범위를 벗어납니다. 구현자는 구현 세부 사항에 관한 안내를 위해 OAuth 2.0 보호된 리소스 메타데이터([RFC9728](https://datatracker.ietf.org/doc/html/rfc9728))를 참고하는 것이 좋습니다.

구현자는 보호된 리소스 메타데이터 문서가 여러 인가 서버를 정의할 수 있다는 점에 유의해야 합니다. 어떤 인가 서버를 사용할지 선택하는 책임은 [RFC9728 섹션 7.6 "Authorization Servers"](https://datatracker.ietf.org/doc/html/rfc9728#name-authorization-servers)에 명시된 지침에 따라 MCP 클라이언트에 있습니다.

MCP 서버는 *401 Unauthorized*를 반환할 때 [RFC9728 섹션 5.1 "WWW-Authenticate Response"](https://datatracker.ietf.org/doc/html/rfc9728#name-www-authenticate-response)에 설명된 대로 리소스 서버 메타데이터 URL의 위치를 나타내기 위해 반드시 HTTP 헤더 `WWW-Authenticate`를 사용해야 합니다(**MUST**).

MCP 클라이언트는 반드시 `WWW-Authenticate` 헤더를 파싱하고 MCP 서버의 `HTTP 401 Unauthorized` 응답에 적절히 대응할 수 있어야 합니다(**MUST**).

#### 서버 메타데이터 탐색

MCP 클라이언트는 인가 서버와 상호작용하는 데 필요한 정보를 얻기 위해 반드시 OAuth 2.0 인가 서버 메타데이터 [RFC8414](https://datatracker.ietf.org/doc/html/rfc8414) 명세를 따라야 합니다(**MUST**).

#### 시퀀스 다이어그램

다음 다이어그램은 흐름의 예를 개략적으로 보여 줍니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant M as MCP Server (Resource Server)
    participant A as Authorization Server

    C->>M: MCP request without token
    M-->>C: HTTP 401 Unauthorized with WWW-Authenticate header
    Note over C: Extract resource_metadata<br />from WWW-Authenticate

    C->>M: GET /.well-known/oauth-protected-resource
    M-->>C: Resource metadata with authorization server URL
    Note over C: Validate RS metadata,<br />build AS metadata URL

    C->>A: GET /.well-known/oauth-authorization-server
    A-->>C: Authorization server metadata

    Note over C,A: OAuth 2.1 authorization flow happens here

    C->>A: Token request
    A-->>C: Access token

    C->>M: MCP request with access token
    M-->>C: MCP response
    Note over C,M: MCP communication continues with valid token
```

### 동적 클라이언트 등록

MCP 클라이언트와 인가 서버는 MCP 클라이언트가 사용자 상호작용 없이 OAuth 클라이언트 ID를 얻을 수 있도록 OAuth 2.0 동적 클라이언트 등록 프로토콜 [RFC7591](https://datatracker.ietf.org/doc/html/rfc7591)을 지원하는 것이 좋습니다(**SHOULD**). 이는 클라이언트가 새 인가 서버에 자동으로 등록하는 표준화된 방법을 제공하며, 다음과 같은 이유로 MCP에 매우 중요합니다.

- 클라이언트는 가능한 모든 MCP 서버와 그 인가 서버를 미리 알지 못할 수 있습니다.
- 수동 등록은 사용자에게 불편을 줍니다.
- 새 MCP 서버와 그 인가 서버에 매끄럽게 연결할 수 있게 합니다.
- 인가 서버가 자체 등록 정책을 구현할 수 있습니다.

동적 클라이언트 등록을 *지원하지 않는* 인가 서버는 클라이언트 ID(및 해당하는 경우 클라이언트 자격 증명)를 얻는 다른 방법을 제공해야 합니다. 이러한 인가 서버의 경우 MCP 클라이언트는 다음 중 하나를 수행해야 합니다.

1. MCP 클라이언트가 해당 인가 서버와 상호작용할 때 사용할 클라이언트 ID(및 해당하는 경우 클라이언트 자격 증명)를 하드코딩합니다.
2. 사용자가 직접 OAuth 클라이언트를 등록한 뒤(예: 서버가 호스팅하는 설정 인터페이스를 통해) 이러한 세부 정보를 입력할 수 있는 UI를 제공합니다.

### 인가 흐름 단계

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

    C->>A: GET /.well-known/oauth-authorization-server
    A->>C: Authorization server metadata response

    alt Dynamic client registration
        C->>A: POST /register
        A->>C: Client Credentials
    end

    Note over C: Generate PKCE parameters<br/>Include resource parameter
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

#### 리소스 매개변수 구현

MCP 클라이언트는 토큰을 요청하는 대상 리소스를 명시적으로 지정하기 위해 [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)에 정의된 OAuth 2.0 리소스 지시자를 반드시 구현해야 합니다(**MUST**). `resource` 매개변수는 다음을 따릅니다.

1. 인가 요청과 토큰 요청 모두에 반드시 포함되어야 합니다(**MUST**).
2. 클라이언트가 토큰을 사용하려는 MCP 서버를 반드시 식별해야 합니다(**MUST**).
3. [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#name-access-token-request)에 정의된 MCP 서버의 표준 URI를 반드시 사용해야 합니다(**MUST**).

##### 표준 서버 URI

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

### 액세스 토큰 사용

#### 토큰 요구 사항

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

#### 토큰 처리

OAuth 2.1 리소스 서버 역할을 하는 MCP 서버는 [OAuth 2.1 섹션 5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.2)에 설명된 대로 액세스 토큰을 반드시 검증해야 합니다(**MUST**). MCP 서버는 [RFC 8707 섹션 2](https://www.rfc-editor.org/rfc/rfc8707.html#section-2)에 따라 액세스 토큰이 자신을 의도한 대상으로 해 발급되었는지 반드시 검증해야 합니다(**MUST**). 검증에 실패하면 서버는 반드시 [OAuth 2.1 섹션 5.3](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-5.3)의 오류 처리 요구 사항에 따라 응답해야 합니다(**MUST**). 유효하지 않거나 만료된 토큰은 반드시 HTTP 401 응답을 받아야 합니다(**MUST**).

MCP 클라이언트는 MCP 서버의 인가 서버가 발급한 토큰이 아닌 다른 토큰을 MCP 서버에 보내서는 안 됩니다(**MUST NOT**).

인가 서버는 반드시 자신의 리소스에 사용할 수 있는 유효한 토큰만 받아들여야 합니다(**MUST**).

MCP 서버는 그 밖의 토큰을 받아들이거나 전달해서는 안 됩니다(**MUST NOT**).

### 오류 처리

서버는 인가 오류에 대해 반드시 적절한 HTTP 상태 코드를 반환해야 합니다(**MUST**).

| 상태 코드 | 설명 | 용도 |
| --- | --- | --- |
| 401 | Unauthorized | 인가가 필요하거나 토큰이 유효하지 않음 |
| 403 | Forbidden | 유효하지 않은 스코프 또는 권한 부족 |
| 400 | Bad Request | 형식이 잘못된 인가 요청 |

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

이를 완화하기 위해 MCP 클라이언트는 [OAuth 2.1 섹션 7.5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5.2)에 따라 반드시 PKCE를 구현해야 합니다(**MUST**). PKCE는 클라이언트가 비밀 검증자와 챌린지 쌍을 만들도록 요구해 원래 요청자만 인가 코드를 토큰으로 교환할 수 있게 함으로써 인가 코드 가로채기와 인젝션 공격을 방지하는 데 도움이 됩니다.

### 오픈 리디렉션

공격자는 사용자를 피싱 사이트로 유도하기 위해 악의적인 리디렉션 URI를 만들 수 있습니다.

MCP 클라이언트는 반드시 인가 서버에 리디렉션 URI를 등록해 두어야 합니다(**MUST**).

인가 서버는 리디렉션 공격을 방지하기 위해 정확한 리디렉션 URI를 사전 등록된 값과 비교해 반드시 검증해야 합니다(**MUST**).

MCP 클라이언트는 인가 코드 흐름에서 state 매개변수를 사용하고 검증하며, 원래 state를 포함하지 않거나 일치하지 않는 결과를 폐기하는 것이 좋습니다(**SHOULD**).

인가 서버는 [OAuth 2.1 섹션 7.12.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.12.2)에 제시된 제안에 따라 사용자 에이전트를 신뢰할 수 없는 URI로 리디렉션하지 않도록 반드시 예방 조치를 취해야 합니다(**MUST**).

인가 서버는 리디렉션 URI를 신뢰하는 경우에만 사용자 에이전트를 자동으로 리디렉션하는 것이 좋습니다(**SHOULD**). URI를 신뢰할 수 없으면 인가 서버는 사용자에게 알리고 사용자의 올바른 결정에 맡길 수 있습니다(MAY).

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
