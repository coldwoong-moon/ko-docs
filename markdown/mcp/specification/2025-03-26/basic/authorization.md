<!-- 원문: https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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

- [OAuth 2.1 IETF 초안](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12)
- OAuth 2.0 Authorization Server Metadata([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))
- OAuth 2.0 Dynamic Client Registration Protocol([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))

## 인가 흐름

### 개요

1. MCP 인증 구현은 반드시 기밀 클라이언트와 공개 클라이언트 모두에 대한 적절한 보안 조치와 함께 OAuth 2.1을 구현해야 합니다(**MUST**).

2. MCP 인증 구현은 OAuth 2.0 동적 클라이언트 등록 프로토콜([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))을 지원하는 것이 좋습니다(**SHOULD**).

3. OAuth 2.0 인가 서버 메타데이터([RFC8414](https://datatracker.ietf.org/doc/html/rfc8414))를 MCP 서버는 구현하는 것이 좋고(**SHOULD**), MCP 클라이언트는 반드시 구현해야 합니다(**MUST**). 인가 서버 메타데이터를 지원하지 않는 서버는 반드시 기본 URI 스키마를 따라야 합니다(**MUST**).

### OAuth 그랜트 타입

OAuth는 액세스 토큰을 얻는 서로 다른 방법인 여러 흐름, 즉 그랜트 타입을 명시합니다. 각각은 서로 다른 사용 사례와 시나리오를 대상으로 합니다.

MCP 서버는 의도한 대상에 가장 잘 맞는 OAuth 그랜트 타입을 지원하는 것이 좋습니다(**SHOULD**). 예를 들면 다음과 같습니다.

1. 인가 코드(Authorization Code): 클라이언트가 (사람인) 최종 사용자를 대신해 동작할 때 유용합니다.
    - 예를 들어 에이전트가 SaaS 시스템이 구현한 MCP 도구를 호출합니다.
2. 클라이언트 자격 증명(Client Credentials): 클라이언트가 (사람이 아닌) 다른 애플리케이션입니다
    - 예를 들어 에이전트가 특정 매장의 재고를 확인하기 위해 보안이 적용된 MCP 도구를 호출합니다. 최종 사용자를 가장할 필요가 없습니다.

### 예: 인가 코드 그랜트

사용자 인증에 사용하는 인가 코드 그랜트 타입의 OAuth 2.1 흐름을 보여 줍니다.

**참고**: 다음 예에서는 MCP 서버가 인가 서버 역할도 한다고 가정합니다. 하지만 인가 서버는 별도의 독립적인 서비스로 배포할 수도 있습니다.

사람 사용자가 웹 브라우저로 OAuth 흐름을 완료하고, 자신을 개인적으로 식별하며 클라이언트가 자신을 대신해 동작할 수 있게 하는 액세스 토큰을 얻습니다.

인가가 필요하지만 클라이언트가 아직 이를 증명하지 않았으면 서버는 반드시 *HTTP 401 Unauthorized*로 응답해야 합니다(**MUST**).

클라이언트는 *HTTP 401 Unauthorized*를 받은 뒤 [OAuth 2.1 IETF 초안](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12#name-authorization-code-grant) 인가 흐름을 시작합니다.

다음은 PKCE를 사용하는 공개 클라이언트의 기본 OAuth 2.1을 보여 줍니다.

```mermaid
sequenceDiagram
    participant B as User-Agent (Browser)
    participant C as Client
    participant M as MCP Server

    C->>M: MCP Request
    M->>C: HTTP 401 Unauthorized
    Note over C: Generate code_verifier and code_challenge
    C->>B: Open browser with authorization URL + code_challenge
    B->>M: GET /authorize
    Note over M: User logs in and authorizes
    M->>B: Redirect to callback URL with auth code
    B->>C: Callback with authorization code
    C->>M: Token Request with code + code_verifier
    M->>C: Access Token (+ Refresh Token)
    C->>M: MCP Request with Access Token
    Note over C,M: Begin standard MCP message exchange
```

### 서버 메타데이터 탐색

서버 지원 기능 탐색은 다음을 따릅니다.

- MCP 클라이언트는 반드시 [RFC8414](https://datatracker.ietf.org/doc/html/rfc8414)에 정의된 OAuth 2.0 인가 서버 메타데이터 프로토콜을 따라야 합니다(*MUST*).
- MCP 서버는 OAuth 2.0 인가 서버 메타데이터 프로토콜을 따르는 것이 좋습니다(*SHOULD*).
- OAuth 2.0 인가 서버 메타데이터 프로토콜을 지원하지 않는 MCP 서버는 반드시 대체 URL을 지원해야 합니다(*MUST*).

탐색 흐름은 다음과 같습니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: GET /.well-known/oauth-authorization-server
    alt Discovery Success
        S->>C: 200 OK + Metadata Document
        Note over C: Use endpoints from metadata
    else Discovery Failed
        S->>C: 404 Not Found
        Note over C: Fall back to default endpoints
    end
    Note over C: Continue with authorization flow
```

#### 서버 메타데이터 탐색 헤더

MCP 클라이언트는 MCP 서버가 MCP 프로토콜 버전에 따라 응답할 수 있도록 서버 메타데이터 탐색 중에 `MCP-Protocol-Version: <protocol-version>` 헤더를 포함하는 것이 좋습니다(*SHOULD*).

예: `MCP-Protocol-Version: 2024-11-05`

#### 인가 기본 URL

인가 기본 URL은 반드시 MCP 서버 URL에서 기존 `path` 구성 요소를 모두 버려 결정해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

MCP 서버 URL이 `https://api.example.com/v1/mcp`이면 다음과 같습니다.

- 인가 기본 URL은 `https://api.example.com`입니다
- 메타데이터 엔드포인트는 반드시 `https://api.example.com/.well-known/oauth-authorization-server`에 있어야 합니다(**MUST**)

이렇게 하면 MCP 서버 URL의 경로 구성 요소와 관계없이 인가 엔드포인트가 항상 MCP 서버를 호스팅하는 도메인의 루트 수준에 위치합니다.

#### 메타데이터 탐색이 없는 서버를 위한 대체 방법

OAuth 2.0 인가 서버 메타데이터를 구현하지 않는 서버의 경우, 클라이언트는 반드시 [인가 기본 URL](#authorization-base-url)을 기준으로 한 다음 기본 엔드포인트 경로를 사용해야 합니다(**MUST**).

| 엔드포인트 | 기본 경로 | 설명 |
| --- | --- | --- |
| 인가 엔드포인트 | /authorize | 인가 요청에 사용합니다 |
| 토큰 엔드포인트 | /token | 토큰 교환과 갱신에 사용합니다 |
| 등록 엔드포인트 | /register | 동적 클라이언트 등록에 사용합니다 |

예를 들어 `https://api.example.com/v1/mcp`에서 호스팅되는 MCP 서버의 기본 엔드포인트는 다음과 같습니다.

- `https://api.example.com/authorize`
- `https://api.example.com/token`
- `https://api.example.com/register`

클라이언트는 기본 경로로 대체하기 전에 반드시 먼저 메타데이터 문서를 통해 엔드포인트를 탐색하려고 시도해야 합니다(**MUST**). 기본 경로를 사용할 때도 다른 모든 프로토콜 요구 사항은 그대로 유지됩니다.

### 동적 클라이언트 등록

MCP 클라이언트와 서버는 MCP 클라이언트가 사용자 상호작용 없이 OAuth 클라이언트 ID를 얻을 수 있도록 [OAuth 2.0 동적 클라이언트 등록 프로토콜](https://datatracker.ietf.org/doc/html/rfc7591)을 지원하는 것이 좋습니다(**SHOULD**). 이는 클라이언트가 새 서버에 자동으로 등록하는 표준화된 방법을 제공하며, 다음과 같은 이유로 MCP에 매우 중요합니다.

- 클라이언트는 가능한 모든 서버를 미리 알 수 없습니다
- 수동 등록은 사용자에게 불편을 줍니다
- 새 서버에 매끄럽게 연결할 수 있게 합니다
- 서버가 자체 등록 정책을 구현할 수 있습니다

동적 클라이언트 등록을 *지원하지 않는* MCP 서버는 클라이언트 ID(및 해당하는 경우 클라이언트 시크릿)를 얻는 다른 방법을 제공해야 합니다. 이러한 서버의 경우 MCP 클라이언트는 다음 중 하나를 수행해야 합니다.

1. 해당 MCP 서버 전용 클라이언트 ID(및 해당하는 경우 클라이언트 시크릿)를 하드코딩합니다.
2. 사용자가 직접 OAuth 클라이언트를 등록한 뒤(예: 서버가 호스팅하는 설정 인터페이스를 통해) 이러한 세부 정보를 입력할 수 있는 UI를 사용자에게 표시합니다.

### 인가 흐름 단계

전체 인가 흐름은 다음과 같이 진행됩니다.

```mermaid
sequenceDiagram
    participant B as User-Agent (Browser)
    participant C as Client
    participant M as MCP Server

    C->>M: GET /.well-known/oauth-authorization-server
    alt Server Supports Discovery
        M->>C: Authorization Server Metadata
    else No Discovery
        M->>C: 404 (Use default endpoints)
    end

    alt Dynamic Client Registration
        C->>M: POST /register
        M->>C: Client Credentials
    end

    Note over C: Generate PKCE Parameters
    C->>B: Open browser with authorization URL + code_challenge
    B->>M: Authorization Request
    Note over M: User /authorizes
    M->>B: Redirect to callback with authorization code
    B->>C: Authorization code callback
    C->>M: Token Request + code_verifier
    M->>C: Access Token (+ Refresh Token)
    C->>M: API Requests with Access Token
```

#### 결정 흐름 개요

```mermaid
flowchart TD
    A[Start Auth Flow] --> B{Check Metadata Discovery}
    B -->|Available| C[Use Metadata Endpoints]
    B -->|Not Available| D[Use Default Endpoints]

    C --> G{Check Registration Endpoint}
    D --> G

    G -->|Available| H[Perform Dynamic Registration]
    G -->|Not Available| I[Alternative Registration Required]

    H --> J[Start OAuth Flow]
    I --> J

    J --> K[Generate PKCE Parameters]
    K --> L[Request Authorization]
    L --> M[User Authorization]
    M --> N[Exchange Code for Tokens]
    N --> O[Use Access Token]
```

### 액세스 토큰 사용

#### 토큰 요구 사항

액세스 토큰 처리는 반드시 리소스 요청에 관한 [OAuth 2.1 섹션 5](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12#section-5)의 요구 사항을 준수해야 합니다(**MUST**). 구체적으로는 다음과 같습니다.

1. MCP 클라이언트는 Authorization 요청 헤더 필드([섹션 5.1.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12#section-5.1.1))를 반드시 사용해야 합니다(**MUST**).

```
Authorization: Bearer <access-token>
```

같은 논리적 세션의 일부이더라도, 인가는 클라이언트에서 서버로의 모든 HTTP 요청에 반드시 포함되어야 합니다(**MUST**).

2. 액세스 토큰은 URI 쿼리 문자열에 포함해서는 안 됩니다(**MUST NOT**)

요청 예는 다음과 같습니다.

```http
GET /v1/contexts HTTP/1.1
Host: mcp.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

#### 토큰 처리

리소스 서버는 [섹션 5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12#section-5.2)에 설명된 대로 액세스 토큰을 반드시 검증해야 합니다(**MUST**). 검증에 실패하면 서버는 반드시 [섹션 5.3](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-12#section-5.3)의 오류 처리 요구 사항에 따라 응답해야 합니다(**MUST**). 유효하지 않거나 만료된 토큰은 반드시 HTTP 401 응답을 받아야 합니다(**MUST**).

### 보안 고려 사항

다음 보안 요구 사항을 반드시 구현해야 합니다(**MUST**).

1. 클라이언트는 반드시 OAuth 2.0 모범 사례에 따라 토큰을 안전하게 저장해야 합니다(**MUST**)
2. 서버는 토큰 만료와 순환을 강제하는 것이 좋습니다(**SHOULD**)
3. 모든 인가 엔드포인트는 반드시 HTTPS로 제공해야 합니다(**MUST**)
4. 서버는 오픈 리디렉션 취약점을 방지하기 위해 리디렉션 URI를 반드시 검증해야 합니다(**MUST**)
5. 리디렉션 URI는 반드시 localhost URL이나 HTTPS URL이어야 합니다(**MUST**)

### 오류 처리

서버는 인가 오류에 대해 반드시 적절한 HTTP 상태 코드를 반환해야 합니다(**MUST**).

| 상태 코드 | 설명 | 용도 |
| --- | --- | --- |
| 401 | Unauthorized | 인가가 필요하거나 토큰이 유효하지 않음 |
| 403 | Forbidden | 유효하지 않은 스코프 또는 권한 부족 |
| 400 | Bad Request | 형식이 잘못된 인가 요청 |

### 구현 요구 사항

1. 구현은 반드시 OAuth 2.1 보안 모범 사례를 따라야 합니다(**MUST**)
2. PKCE는 모든 클라이언트에 필수입니다(**REQUIRED**)
3. 보안을 강화하기 위해 토큰 순환을 구현하는 것이 좋습니다(**SHOULD**)
4. 토큰 수명은 보안 요구 사항에 따라 제한하는 것이 좋습니다(**SHOULD**)

### 서드파티 인가 흐름

#### 개요

MCP 서버는 서드파티 인가 서버를 통한 위임된 인가를 지원할 수 있습니다(**MAY**). 이 흐름에서 MCP 서버는 (서드파티 인증 서버에 대한) OAuth 클라이언트 역할과 (MCP 클라이언트에 대한) OAuth 인가 서버 역할을 모두 합니다.

#### 흐름 설명

서드파티 인가 흐름은 다음 단계로 이루어집니다.

1. MCP 클라이언트가 MCP 서버와 표준 OAuth 흐름을 시작합니다
2. MCP 서버가 사용자를 서드파티 인가 서버로 리디렉션합니다
3. 사용자가 서드파티 서버에서 인가합니다
4. 서드파티 서버가 인가 코드와 함께 MCP 서버로 다시 리디렉션합니다
5. MCP 서버가 코드를 서드파티 액세스 토큰으로 교환합니다
6. MCP 서버가 서드파티 세션에 바인딩된 자체 액세스 토큰을 생성합니다
7. MCP 서버가 MCP 클라이언트와의 원래 OAuth 흐름을 완료합니다

```mermaid
sequenceDiagram
    participant B as User-Agent (Browser)
    participant C as MCP Client
    participant M as MCP Server
    participant T as Third-Party Auth Server

    C->>M: Initial OAuth Request
    M->>B: Redirect to Third-Party /authorize
    B->>T: Authorization Request
    Note over T: User authorizes
    T->>B: Redirect to MCP Server callback
    B->>M: Authorization code
    M->>T: Exchange code for token
    T->>M: Third-party access token
    Note over M: Generate bound MCP token
    M->>B: Redirect to MCP Client callback
    B->>C: MCP authorization code
    C->>M: Exchange code for token
    M->>C: MCP access token
```

#### 세션 바인딩 요구 사항

서드파티 인가를 구현하는 MCP 서버는 반드시 다음을 수행해야 합니다(**MUST**).

1. 서드파티 토큰과 발급된 MCP 토큰 사이의 안전한 매핑을 유지합니다
2. MCP 토큰을 인정하기 전에 서드파티 토큰의 상태를 검증합니다
3. 적절한 토큰 수명 주기 관리를 구현합니다
4. 서드파티 토큰의 만료와 갱신을 처리합니다

#### 보안 고려 사항

서드파티 인가를 구현할 때 서버는 반드시 다음을 수행해야 합니다(**MUST**).

1. 모든 리디렉션 URI를 검증합니다
2. 서드파티 자격 증명을 안전하게 저장합니다
3. 적절한 세션 타임아웃 처리를 구현합니다
4. 토큰 체이닝의 보안 영향을 고려합니다
5. 서드파티 인증 실패에 대한 적절한 오류 처리를 구현합니다

## 모범 사례

#### 공개 OAuth 2.1 클라이언트로서의 로컬 클라이언트

로컬 클라이언트는 OAuth 2.1을 공개 클라이언트로 구현할 것을 강력히 권장합니다.

1. 가로채기 공격을 방지하기 위해 인가 요청에 코드 챌린지(PKCE)를 활용합니다
2. 로컬 시스템에 적합한 안전한 토큰 저장을 구현합니다
3. 세션을 유지하기 위해 토큰 갱신 모범 사례를 따릅니다
4. 토큰 만료와 갱신을 올바르게 처리합니다

#### 인가 메타데이터 탐색

모든 클라이언트가 메타데이터 탐색을 구현할 것을 강력히 권장합니다. 이렇게 하면 사용자가 엔드포인트를 수동으로 제공하거나 클라이언트가 정의된 기본값으로 대체할 필요가 줄어듭니다.

#### 동적 클라이언트 등록

클라이언트는 MCP 서버의 집합을 미리 알 수 없으므로 동적 클라이언트 등록을 구현할 것을 강력히 권장합니다. 이를 통해 애플리케이션이 MCP 서버에 자동으로 등록할 수 있고, 사용자가 클라이언트 ID를 수동으로 얻을 필요가 없어집니다.
