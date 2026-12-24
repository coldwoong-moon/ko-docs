<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP의 인가 이해하기

OAuth 2.1을 사용해 민감한 리소스와 작업을 보호하는 MCP 서버의 안전한 인가를 구현하는 방법을 알아봅니다

Model Context Protocol(MCP)의 인가(authorization)는 MCP 서버가 노출하는 민감한 리소스와 작업에 대한 접근을 보호합니다. MCP 서버가 사용자 데이터나 관리 작업을 다룬다면, 인가를 통해 허용된 사용자만 엔드포인트에 접근하게 할 수 있습니다.

MCP 인가는 [OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13)을 따르며, 그 요구 사항을 충족하는 어떤 인가 시스템이나 신원 시스템과도 함께 동작합니다. 이 가이드에서는 흐름을 설명한 다음 작은 서버를 보호하는 방법을 보여 줍니다. 전체 요구 사항은 [인가 명세](../../../../specification/2026-07-28/basic/authorization/index.md)에 있습니다.

## 인가를 사용해야 하는 경우

MCP 서버에서 인가는 **선택 사항**입니다. 다음과 같은 경우에는 강력히 권장합니다.

- 서버가 이메일, 문서, 데이터베이스 같은 사용자별 데이터를 다루는 경우
- 누가 어떤 작업을 수행했는지 감사해야 하는 경우
- 서버가 사용자 동의가 필요한 API에 대한 접근 권한을 부여하는 경우
- 엄격한 접근 제어가 있는 엔터프라이즈 환경을 위해 개발하는 경우
- 사용자별로 요청 속도를 제한하거나 사용량을 추적하려는 경우

!!! tip "Tip"

    **로컬 MCP 서버의 인가**

    이 가이드의 OAuth 흐름은 HTTP 기반 트랜스포트를 위한 것입니다. [stdio 트랜스포트](../../../../specification/2026-07-28/basic/transports/stdio.md)를 사용하는 서버는 대신 환경에서 자격 증명을 가져오는 것이 좋습니다. 이러한 서버는 로컬에서 실행되므로, 서버에 내장된 라이브러리의 자격 증명을 사용할 수도 있습니다.

## 인가 흐름: 단계별 설명

세 당사자가 참여합니다. **MCP 서버**는 OAuth 리소스 서버입니다. 이 역할에서는 액세스 토큰을 검증하며 발급하지는 않습니다. **MCP 클라이언트**는 사용자를 대신해 동작하는 OAuth 클라이언트입니다. **인가 서버**는 사용자를 인증하고 MCP 서버용 토큰을 발급합니다. 인가 서버는 별도의 서비스일 수도 있고 MCP 서버와 함께 호스팅될 수도 있습니다.

```mermaid
sequenceDiagram
    participant B as Browser
    participant C as MCP Client
    participant M as MCP Server
    participant A as Authorization Server

    C->>M: MCP request without a token
    M-->>C: 401 with WWW-Authenticate
    C->>M: GET Protected Resource Metadata
    M-->>C: authorization_servers, scopes_supported
    C->>A: GET authorization server metadata
    A-->>C: Endpoints and capabilities
    Note over C,A: Client identifies itself:<br/>pre-registered ID or metadata document
    Note over C: Record the issuer
    C->>B: Open authorization URL<br/>(PKCE challenge, resource, scope)
    B->>A: User logs in and consents
    A-->>B: Redirect with code and iss
    B->>C: Authorization code
    Note over C: Validate iss
    C->>A: Code, PKCE verifier, resource
    A-->>C: Access token for this MCP server
    C->>M: MCP request with the token
    M-->>C: MCP response
```

### 1. 최초 요청

클라이언트가 유효한 토큰 없이 요청을 보내면 서버는 `401 Unauthorized`로 응답합니다. `WWW-Authenticate` 헤더는 [보호된 리소스 메타데이터(PRM)](https://datatracker.ietf.org/doc/html/rfc9728) 문서를 가리킬 수 있습니다. 리소스에 접근하는 데 필요한 스코프도 명시하는 것이 좋습니다.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://your-server.com/.well-known/oauth-protected-resource/mcp",
                         scope="mcp:tools"
```

클라이언트는 챌린지에 명시된 스코프를 요청하는 것이 좋습니다. 챌린지에 스코프가 없으면 PRM 문서의 `scopes_supported`에 있는 모든 스코프를 요청하는 것이 좋습니다. 그것도 없으면 `scope` 매개변수를 생략합니다. [스코프 선택 전략](../../../../specification/2026-07-28/basic/authorization/index.md#scope-selection-strategy)을 참고하세요.

서버는 `resource_metadata` 포인터를 포함하거나 잘 알려진(well-known) URI에서 PRM 문서를 제공해야 합니다. 둘 다 할 수도 있습니다. 포인터가 없으면 클라이언트는 먼저 `/.well-known/oauth-protected-resource` 뒤에 MCP 엔드포인트의 경로를 붙인 URL을 시도합니다. 그런 다음 경로가 없는 같은 URL을 시도합니다. [보호된 리소스 메타데이터 탐색 요구 사항](../../../../specification/2026-07-28/basic/authorization/authorization-server-discovery.md#protected-resource-metadata-discovery-requirements)을 참고하세요.

### 2. 보호된 리소스 메타데이터 탐색

클라이언트는 PRM 문서를 가져와 MCP 서버가 신뢰하는 인가 서버를 알아냅니다. `authorization_servers`에는 항목이 하나 이상 있어야 합니다.

```json
{
  "resource": "https://your-server.com/mcp",
  "authorization_servers": ["https://auth.your-server.com"],
  "scopes_supported": ["mcp:tools"]
}
```

`resource`는 MCP 서버를 식별합니다. 클라이언트가 연결하는 정확한 URL을 사용하세요. [RFC 9728 섹션 3.3](https://datatracker.ietf.org/doc/html/rfc9728#section-3.3)에 따르면 클라이언트는 `resource`가 일치하지 않는 문서를 사용해서는 안 됩니다.

### 3. 인가 서버 탐색

클라이언트는 인가 서버를 선택하고 그 메타데이터를 가져옵니다. 메타데이터는 [OAuth 2.0 인가 서버 메타데이터](https://datatracker.ietf.org/doc/html/rfc8414) URL이나 [OpenID Connect Discovery](https://openid.net/specs/openid-connect-discovery-1_0.html) URL에 있을 수 있습니다. 클라이언트는 둘 다 지원해야 하며, [명세에 정의된 순서](../../../../specification/2026-07-28/basic/authorization/authorization-server-discovery.md#authorization-server-metadata-discovery)대로 URL을 시도해야 합니다.

```json
{
  "issuer": "https://auth.your-server.com",
  "authorization_endpoint": "https://auth.your-server.com/authorize",
  "token_endpoint": "https://auth.your-server.com/token",
  "jwks_uri": "https://auth.your-server.com/jwks",
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code", "refresh_token"],
  "token_endpoint_auth_methods_supported": ["none"],
  "code_challenge_methods_supported": ["S256"],
  "client_id_metadata_document_supported": true,
  "authorization_response_iss_parameter_supported": true
}
```

클라이언트는 다음 두 값을 확인해야 합니다.

- `issuer`는 메타데이터 URL을 만드는 데 사용한 발급자 식별자와 동일해야 합니다. 그렇지 않으면 클라이언트는 그 문서를 사용해서는 안 됩니다.
- `code_challenge_methods_supported`가 있어야 합니다. 없으면 인가 서버가 PKCE를 지원하지 않는 것이므로 클라이언트는 진행을 거부해야 합니다.

### 4. 클라이언트 등록

클라이언트에는 인가 서버가 받아들이는 클라이언트 ID가 필요합니다. 선택지는 [클라이언트 등록 방식](#client-registration-approaches)에 요약되어 있습니다.

### 5. 사용자 인가

클라이언트는 `authorization_endpoint`에서 브라우저를 엽니다. 요청에는 [PKCE](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5.2)의 `code_challenge`와, MCP 서버의 URL로 설정된 `resource` 매개변수([RFC 8707](https://datatracker.ietf.org/doc/html/rfc8707))가 포함됩니다.

```http
GET /authorize?response_type=code
    &client_id=https%3A%2F%2Fapp.example.com%2Foauth%2Fclient-metadata.json
    &redirect_uri=http%3A%2F%2F127.0.0.1%3A8090%2Fcallback
    &scope=mcp%3Atools
    &resource=https%3A%2F%2Fyour-server.com%2Fmcp
    &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
    &code_challenge_method=S256
    &state=af0ifjsldkj HTTP/1.1
Host: auth.your-server.com
```

이 예제의 줄바꿈은 읽기 쉽게 하려고 넣은 것일 뿐입니다.

사용자가 로그인하고 동의하면 인가 서버는 `code`와 `state`를 담아 클라이언트로 다시 리디렉션합니다. [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)을 지원하면 `iss`도 반환합니다.

클라이언트는 브라우저를 열기 전에 검증된 메타데이터의 `issuer`를 기록해야 합니다. 코드를 교환하기 전에는 두 값 모두 정규화하지 않은 채 그 발급자와 비교해 [`iss`를 검증](../../../../specification/2026-07-28/basic/authorization/index.md#authorization-response-validation)해야 합니다. 인가 서버가 `iss` 지원을 알린다면, 클라이언트는 이를 생략한 응답을 거부해야 합니다. 오류 응답에도 같은 검사가 적용됩니다. 검사에 실패하면 클라이언트는 그 오류에 따라 동작하거나 오류를 표시해서는 안 됩니다.

클라이언트는 `state`가 없거나 자신이 보낸 값과 다른 응답도 버리는 것이 좋습니다.

그런 다음 클라이언트는 코드, PKCE 검증값, 같은 `resource` 값을 `token_endpoint`로 보냅니다. 클라이언트는 액세스 토큰을 받으며, 인가 서버는 리프레시 토큰도 함께 반환할 수 있습니다.

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "mcp:tools"
}
```

### 6. 인증된 요청 보내기

클라이언트는 **모든** HTTP 요청의 `Authorization` 헤더에 액세스 토큰을 담아 보내며, URL에는 절대 넣지 않습니다.

```http
POST /mcp HTTP/1.1
Host: your-server.com
Authorization: Bearer eyJhbGciOiJSUzI1NiIs...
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

MCP 서버는 요청을 처리하기 전에 토큰을 검증하고 토큰이 이 서버용으로 발급되었는지 확인합니다. 유효하지 않거나 만료된 토큰에는 `401`을 반환합니다.

토큰은 유효하지만 스코프가 부족하면, 서버는 `403 Forbidden`과 `insufficient_scope` 챌린지로 응답하는 것이 좋습니다.

```http
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope",
                         scope="mcp:tools",
                         resource_metadata="https://your-server.com/.well-known/oauth-protected-resource/mcp"
```

그러면 클라이언트는 [단계적 인가 흐름](../../../../specification/2026-07-28/basic/authorization/index.md#step-up-authorization-flow)을 시작하는 것이 좋습니다. 챌린지에 있는 스코프를 이전에 요청했던 스코프와 함께 요청하며, 재시도 횟수를 제한하는 것이 좋습니다.

## 클라이언트 등록 방식

| 방식 | 사용할 때 |
| --- | --- |
| **사전 등록** | 클라이언트가 이미 이 인가 서버의 자격 증명을 가지고 있을 때 |
| **클라이언트 ID 메타데이터 문서** | 클라이언트와 서버 사이에 사전 관계가 없을 때(가장 일반적) |

둘 다 지원하는 클라이언트는 이 순서대로 시도하는 것이 좋습니다. 둘 다 사용할 수 없으면, 인가 서버에 등록된 클라이언트의 클라이언트 ID와 (있는 경우) 클라이언트 시크릿을 입력하도록 사용자에게 요청하는 것이 좋습니다. [클라이언트 등록](../../../../specification/2026-07-28/basic/authorization/client-registration.md)을 참고하세요.

!!! warning "Warning"

    동적 클라이언트 등록(DCR)은 프로토콜 버전 `2026-07-28`부터 [사용 중단](../../../../specification/2026-07-28/deprecated.md)되었습니다. 새 구현에서는 대신 [클라이언트 ID 메타데이터 문서](#client-id-metadata-documents)(CIMD)를 사용하는 것이 좋습니다.

    기존 클라이언트는 사용자에게 클라이언트 ID와 시크릿을 요청하기 전에 [DCR로 대체](../../../../specification/2026-07-28/basic/authorization/client-registration.md#dynamic-client-registration)할 수 있습니다. 이는 인가 서버가 CIMD를 지원하지 않고 `registration_endpoint`를 통해 런타임에 클라이언트가 등록할 수 있게 하는 경우에 해당합니다.

### 클라이언트 ID 메타데이터 문서

[클라이언트 ID 메타데이터 문서](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)(CIMD)를 사용하면 클라이언트는 HTTPS URL을 `client_id`로 사용하고 그 위치에 JSON 문서를 호스팅합니다. 인가 서버는 인가 요청을 받으면 이 문서를 가져와 유효성을 검사합니다.

```json
{
  "client_id": "https://app.example.com/oauth/client-metadata.json",
  "client_name": "Example MCP Client",
  "redirect_uris": ["http://127.0.0.1:8090/callback"],
  "grant_types": ["authorization_code", "refresh_token"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}
```

URL은 `https`를 사용하고 `/oauth/client-metadata.json` 같은 경로를 포함해야 합니다. 문서에는 최소한 `client_id`, `client_name`, `redirect_uris`가 있어야 하며, `client_id`는 URL과 정확히 일치해야 합니다.

인가 서버는 `"client_id_metadata_document_supported": true`로 지원을 알립니다. 클라이언트는 CIMD를 지원하는 모든 인가 서버에 같은 클라이언트 ID를 사용할 수 있습니다. MCP 서버가 인가 서버를 바꾸더라도 다시 등록할 필요가 없습니다.

### 사전 등록

클라이언트 ID를 (필요하면 자격 증명과 함께) 미리 설정합니다. 이 값은 클라이언트에 내장하거나 사용자가 입력할 수 있습니다.

자격 증명은 그것을 발급한 인가 서버에 속합니다. 클라이언트는 자격 증명을 `issuer`별로 저장해야 하며 다른 발급자에 절대 사용해서는 안 됩니다. [인가 서버 바인딩](../../../../specification/2026-07-28/basic/authorization/client-registration.md#authorization-server-binding)을 참고하세요.

## 인가 서버 선택하기

기존 신원 제공자나 인가 서버 제품을 사용하세요. 클라이언트 등록은 클라이언트와 인가 서버 사이에서 이루어지므로, MCP 서버에는 등록 코드가 필요하지 않습니다.

선택하기 전에 다음 사항을 확인하세요.

- **대상(audience).** MCP 서버는 자신을 위해 발급되지 않은 토큰을 거부해야 합니다. 클라이언트가 보낸 `resource` 값은 토큰의 대상, 즉 JWT의 `aud` 클레임이 되어야 합니다. 일부 제품은 이를 위한 설정이 필요하거나, 대신 스코프에 대상을 설정하게 합니다. 항상 자체 식별자를 사용하는 제품도 있습니다. 그런 경우에는 대상을 그 식별자와 비교하고, 서버의 URL은 PRM의 `resource`로 유지하세요. 식별자는 이 MCP 서버에만 속해야 하므로, 하나의 애플리케이션 등록을 여러 서버가 공유하지 마세요.
- **메타데이터.** RFC 8414나 OpenID Connect Discovery를 통해 메타데이터를 제공해야 합니다. 메타데이터에는 `code_challenge_methods_supported`가 있어야 합니다. 실제 문서를 확인하세요. 일부 제품은 PKCE를 지원하면서도 이 값을 빠뜨리는데, 그러면 명세를 따르는 클라이언트는 연결을 거부합니다.
- **CIMD.** `client_id_metadata_document_supported`로 알리는 CIMD를 지원하는 것이 좋습니다. 일부 제품에서는 이를 활성화하거나, 허용할 클라이언트 도메인을 나열해야 합니다.
- **토큰 형식.** 아래 예제에는 서명된 JWT 액세스 토큰이 필요합니다. 그렇지 않으면 벤더 SDK나 인트로스펙션 엔드포인트 같은 다른 토큰 검증 방법이 필요합니다.
- **공개 클라이언트.** 많은 MCP 클라이언트에는 시크릿이 없습니다. 인가 서버는 이러한 클라이언트를 받아들여야 하며, `token_endpoint_auth_methods_supported`에 `none`이 포함되어 있는 것이 좋습니다.
- **스코프.** `mcp:tools` 같은 스코프를 정의하고, 연결할 클라이언트가 사용할 수 있게 하세요. 일부 제품은 스코프 이름에 접두사를 붙입니다. 그런 제품을 사용한다면 예제에서 `mcp:tools`를 사용하는 모든 곳에 전체 이름을 사용하세요. 스코프를 둘 이상 정의한다면 [스코프 최소화](security_best_practices.md#scope-minimization)를 읽고, 기본적인 사용에 필요한 스코프만 `scopes_supported`에 나열하세요.
- **토큰 수명.** 도난당한 토큰은 만료될 때까지 동작하므로 액세스 토큰의 수명은 짧은 것이 좋습니다. 인가 서버는 공개 클라이언트의 리프레시 토큰을 교체(rotate)해야 합니다.
- **응답의 발급자.** 인가 응답에 `iss`를 반환하는 것이 좋습니다. 반환한다면 `authorization_response_iss_parameter_supported`를 알려야 합니다.

!!! tip "Tip"

    **로컬에서 테스트하기**

    자신의 컴퓨터에서 인가 서버를 실행할 수 있습니다. 예를 들어 [Keycloak](https://www.keycloak.org/securing-apps/mcp-authz-server)은 CIMD와 리소스 지시자(resource indicators)를 실험적으로 지원합니다. 둘 다 활성화하려면 `--features=cimd,resource-indicators`로 시작하세요. 그런 다음 CIMD용 클라이언트 정책을 만들고, 리소스 지시자 허용 목록에 서버의 URL을 추가해야 합니다.

## 구현 예제

아래 예제는 `add`라는 도구 하나가 있는 MCP 서버를 보호합니다. 각 서버는 `http://localhost:3000/mcp`에서 실행되고, `mcp:tools` 스코프를 요구하며, RS256으로 서명된 JWT 액세스 토큰을 받습니다. 실행하기 전에 다음 값을 변경하세요.

- `ISSUER`는 인가 서버 메타데이터의 정확한 `issuer` 값입니다.
- `METADATA_URL`은 그 메타데이터의 URL입니다. `https://auth.example.com/tenant1`처럼 발급자에 경로가 있으면, RFC 8414 URL은 `https://auth.example.com/.well-known/oauth-authorization-server/tenant1`이고 OpenID Connect URL은 보통 `https://auth.example.com/tenant1/.well-known/openid-configuration`입니다.
- `RS256`(C#에서는 `RsaSha256`)은 서명 알고리즘입니다. 인가 서버가 다른 알고리즘을 사용하면 변경하세요. 그런 경우 Python에서는 게시된 키에 `alg` 값이 있어야 합니다.
- `mcp:tools`는 필요한 스코프입니다.
- 예상 대상은 서버 URL입니다. 인가 서버가 `aud`에 자체 식별자를 넣는다면 변경하세요. TypeScript와 Python에서는 `audience` 옵션이고, C#에서는 `ValidAudience`입니다.

C# 예제에서는 처음 두 값의 이름이 `issuer`와 `metadataUrl`입니다. TypeScript와 Python 예제는 시작할 때 메타데이터를 가져오므로, 인가 서버에 연결할 수 없으면 종료됩니다.

=== "TypeScript"

    [TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/v2/) 패키지, JWT 라이브러리, Zod 4를 설치하세요.

    ```bash
    npm install @modelcontextprotocol/server@^2.3.0 @modelcontextprotocol/express@^2.0.2 \
      @modelcontextprotocol/node express jose zod@4
    npm install --save-dev tsx @types/express
    ```

    `package.json`에 `"type": "module"`을 설정하고 `server.ts`를 만드세요.

    ```typescript
    import {
      createMcpExpressApp,
      getOAuthProtectedResourceMetadataUrl,
      mcpAuthMetadataRouter,
      requireBearerAuth,
    } from "@modelcontextprotocol/express";
    import { toNodeHandler } from "@modelcontextprotocol/node";
    import {
      createMcpHandler,
      McpServer,
      OAuthError,
      OAuthErrorCode,
    } from "@modelcontextprotocol/server";
    import type { AuthInfo, OAuthMetadata } from "@modelcontextprotocol/server";
    import { createRemoteJWKSet, errors, jwtVerify } from "jose";
    import * as z from "zod";

    // The authorization server's issuer identifier, and where it publishes metadata
    const ISSUER = "https://auth.example.com";
    const METADATA_URL =
      "https://auth.example.com/.well-known/oauth-authorization-server";

    // The URL clients connect to, which is also the audience of their tokens
    const MCP_SERVER_URL = new URL("http://localhost:3000/mcp");

    const metadataResponse = await fetch(METADATA_URL);
    if (!metadataResponse.ok) {
      throw new Error(`Metadata request failed: ${metadataResponse.status}`);
    }
    const oauthMetadata = (await metadataResponse.json()) as OAuthMetadata;
    if (oauthMetadata.issuer !== ISSUER) {
      throw new Error(`Unexpected issuer: ${oauthMetadata.issuer}`);
    }
    const jwks = createRemoteJWKSet(new URL(String(oauthMetadata.jwks_uri)));

    // Errors that mean the keys could not be fetched, not that the token is bad
    const JWKS_OUTAGE = [
      "ERR_JWKS_TIMEOUT",
      "ERR_JWKS_INVALID",
      "ERR_JOSE_GENERIC",
    ];

    async function verifyAccessToken(token: string): Promise<AuthInfo> {
      try {
        const { payload } = await jwtVerify(token, jwks, {
          algorithms: ["RS256"],
          issuer: ISSUER,
          audience: MCP_SERVER_URL.href,
          requiredClaims: ["exp"],
          clockTolerance: 30,
        });

        return {
          token,
          clientId: String(payload.client_id ?? payload.azp ?? ""),
          scopes: typeof payload.scope === "string" ? payload.scope.split(" ") : [],
          expiresAt: payload.exp,
          // jwtVerify has checked that the token's audience is this server
          resource: MCP_SERVER_URL,
          extra: { sub: payload.sub },
        };
      } catch (error) {
        // requireBearerAuth answers 401 for an OAuthError with this code, and 500
        // for any other exception.
        if (
          error instanceof errors.JOSEError &&
          !JWKS_OUTAGE.includes(error.code)
        ) {
          throw new OAuthError(OAuthErrorCode.InvalidToken, "Invalid access token");
        }
        console.error("Could not verify the token:", error);
        throw error;
      }
    }

    function createServer() {
      const server = new McpServer({ name: "math", version: "1.0.0" });

      server.registerTool(
        "add",
        {
          description: "Add two numbers together",
          inputSchema: z.object({ a: z.number(), b: z.number() }),
        },
        async ({ a, b }) => ({
          content: [{ type: "text", text: String(a + b) }],
        }),
      );

      return server;
    }

    const app = createMcpExpressApp();

    app.use(
      mcpAuthMetadataRouter({
        oauthMetadata,
        resourceServerUrl: MCP_SERVER_URL,
        scopesSupported: ["mcp:tools"],
      }),
    );

    const requireAuth = requireBearerAuth({
      verifier: { verifyAccessToken },
      requiredScopes: ["mcp:tools"],
      expectedResource: MCP_SERVER_URL,
      resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(MCP_SERVER_URL),
    });

    const handler = toNodeHandler(createMcpHandler(createServer));
    app.all("/mcp", requireAuth, (req, res) => void handler(req, res, req.body));

    app.listen(3000, "127.0.0.1", (error) => {
      if (error) throw error;
      console.log(`MCP server listening on ${MCP_SERVER_URL}`);
    });
    ```

    - `mcpAuthMetadataRouter`는 `/.well-known/oauth-protected-resource/mcp`에서 PRM 문서를 제공합니다. 또한 MCP 서버에서 인가 서버 메타데이터를 찾는 이전 클라이언트를 위해 해당 메타데이터도 그대로 제공합니다.
    - `requireBearerAuth`는 모든 요청에서 검증기를 실행합니다. 토큰이 없거나 유효하지 않으면 `401` 챌린지로, 스코프가 없으면 `403` 챌린지로 응답합니다.
    - `jwtVerify`는 서명, 발급자, 대상, 수명을 검사합니다. `expectedResource`는 토큰을 살펴보지 않으므로 `audience` 옵션을 유지하세요. `expectedResource`는 검증기가 다른 리소스를 보고하거나 리소스를 보고하지 않으면 토큰을 거부합니다. 이 기능에는 `@modelcontextprotocol/express` 2.0.2가 필요하며, 이전 버전은 이를 무시합니다.
    - `createMcpExpressApp`은 localhost에 바인딩된 서버의 `Host`와 `Origin` 헤더를 검증합니다.

    서버를 실행하세요.

    ```bash
    npx tsx server.ts
    ```

    단일 도구에 스코프를 요구하려면 TypeScript SDK 문서의 [인가 요구하기](https://ts.sdk.modelcontextprotocol.io/v2/serving/authorization)를 참고하세요.

=== "Python"

    [Python SDK](https://py.sdk.modelcontextprotocol.io), HTTPX2, 그리고 RS256에 필요한 `crypto` extra가 포함된 PyJWT를 설치하세요.

    ```bash
    pip install "mcp>=2.2" "httpx2>=2.5" "pyjwt[crypto]>=2.14"
    ```

    `server.py`를 만드세요.

    ```python
    import asyncio

    import httpx2
    import jwt

    from mcp.server import MCPServer
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from mcp.server.auth.settings import AuthSettings

    # The authorization server's issuer identifier, and where it publishes metadata
    ISSUER = "https://auth.example.com"
    METADATA_URL = "https://auth.example.com/.well-known/oauth-authorization-server"

    # The URL clients connect to, which is also the audience of their tokens
    MCP_SERVER_URL = "http://localhost:3000/mcp"


    class JWTTokenVerifier(TokenVerifier):
        def __init__(self) -> None:
            metadata = httpx2.get(METADATA_URL).raise_for_status().json()
            if metadata["issuer"] != ISSUER:
                raise RuntimeError(f"Unexpected issuer: {metadata['issuer']}")
            self.jwks_client = jwt.PyJWKClient(metadata["jwks_uri"], timeout=5)

        async def verify_token(self, token: str) -> AccessToken | None:
            try:
                # PyJWKClient blocks while it fetches keys, so keep it off the event loop
                signing_key = await asyncio.to_thread(
                    self.jwks_client.get_signing_key_from_jwt, token
                )
                claims = jwt.decode(
                    token,
                    signing_key,
                    algorithms=["RS256"],
                    issuer=ISSUER,
                    audience=MCP_SERVER_URL,
                    leeway=30,
                    options={"require": ["exp"]},
                )
            except jwt.PyJWKClientConnectionError:
                # An unreachable JWKS endpoint is an outage, not an invalid token
                raise
            except jwt.PyJWTError:
                return None

            scope = claims.get("scope")

            return AccessToken(
                token=token,
                client_id=claims.get("client_id") or claims.get("azp") or "",
                scopes=scope.split() if isinstance(scope, str) else [],
                expires_at=int(claims["exp"]),
                # jwt.decode has checked that the token's audience is this server
                resource=MCP_SERVER_URL,
                subject=claims.get("sub"),
                claims=claims,
            )


    mcp = MCPServer(
        "Math",
        token_verifier=JWTTokenVerifier(),
        # model_validate keeps ISSUER as it is. AnyHttpUrl(ISSUER) would add a trailing
        # slash, and the issuer is compared character by character.
        auth=AuthSettings.model_validate(
            {
                "issuer_url": ISSUER,
                "resource_server_url": MCP_SERVER_URL,
                "required_scopes": ["mcp:tools"],
                "validate_token_resource": True,
            }
        ),
    )


    @mcp.tool()
    def add(a: float, b: float) -> float:
        """Add two numbers together."""
        return a + b


    if __name__ == "__main__":
        mcp.run(transport="streamable-http", port=3000)
    ```

    - SDK는 `/.well-known/oauth-protected-resource/mcp`에서 PRM 문서를 제공하며 `AuthSettings`로부터 이를 만듭니다.
    - `verify_token`에서 `None`을 반환하면 `401` 챌린지가 생성됩니다. `required_scopes` 중 하나가 없는 토큰에는 `403` 챌린지를 반환합니다.
    - `jwt.decode`는 서명, 발급자, 대상, 수명을 검사합니다. `validate_token_resource`는 토큰을 살펴보지 않으므로 `audience` 인수를 유지하세요. 이 설정은 `AccessToken.resource`가 `resource_server_url`이 아니면 SDK가 토큰을 거부하게 합니다. 버전 2.2가 필요하며, 이전 버전은 이를 무시합니다.
    - SDK는 챌린지에 `scope`를 넣지 않습니다. 클라이언트는 `401` 이후에는 대신 `scopes_supported`에서 스코프를 찾습니다. `403` 이후에는 일부 클라이언트가 이미 가진 스코프만 요청하므로, 단계적 인가로 부족한 스코프를 얻지 못할 수 있습니다.

    서버를 실행하세요.

    ```bash
    python server.py
    ```

    자세한 내용은 Python SDK 문서의 [인가](https://py.sdk.modelcontextprotocol.io/run/authorization/)를 참고하세요.

=== "C#"

    이 예제는 .NET 10에서 [C# SDK](https://csharp.sdk.modelcontextprotocol.io)와 ASP.NET Core의 JWT bearer 인증을 사용합니다. `ProtectedMcpServer.csproj`를 만드세요.

    ```xml
    <Project Sdk="Microsoft.NET.Sdk.Web">

      <PropertyGroup>
        <TargetFramework>net10.0</TargetFramework>
        <Nullable>enable</Nullable>
        <ImplicitUsings>enable</ImplicitUsings>
      </PropertyGroup>

      <ItemGroup>
        <PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="10.0.14" />
        <PackageReference Include="ModelContextProtocol.AspNetCore" Version="2.4.0" />
      </ItemGroup>

    </Project>
    ```

    `Program.cs`를 만드세요.

    ```csharp
    using System.ComponentModel;
    using Microsoft.AspNetCore.Authentication.JwtBearer;
    using Microsoft.IdentityModel.Tokens;
    using ModelContextProtocol.Server;

    // The authorization server's issuer identifier, and where it publishes metadata
    var issuer = "https://auth.example.com";
    var metadataUrl = "https://auth.example.com/.well-known/oauth-authorization-server";

    // The URL clients connect to, which is also the audience of their tokens
    var mcpServerUrl = "http://localhost:3000/mcp";

    var serverOrigin = new Uri(mcpServerUrl).GetLeftPart(UriPartial.Authority);
    var mcpPath = new Uri(mcpServerUrl).AbsolutePath.TrimEnd('/');
    var resourceMetadataUrl = $"{serverOrigin}/.well-known/oauth-protected-resource{mcpPath}";

    // Browser origins and host names that the server doesn't reject
    string[] allowedOrigins = [serverOrigin];
    var allowedHosts = "localhost;127.0.0.1;[::1]";

    var builder = WebApplication.CreateBuilder(args);
    builder.Configuration["AllowedHosts"] = allowedHosts;

    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MetadataAddress = metadataUrl;
        options.BackchannelTimeout = TimeSpan.FromSeconds(5);
        options.RefreshInterval = TimeSpan.FromSeconds(30);
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            // ValidIssuer alone would also accept the issuer named in the metadata
            IssuerValidatorUsingConfiguration = (tokenIssuer, _, _, configuration) =>
                tokenIssuer == issuer && configuration?.Issuer == issuer
                    ? tokenIssuer
                    : throw new SecurityTokenInvalidIssuerException("Unexpected issuer"),
            ValidAudience = mcpServerUrl,
            IgnoreTrailingSlashWhenValidatingAudience = false,
            ClockSkew = TimeSpan.FromSeconds(30),
            NameClaimType = "sub",
            ValidAlgorithms = [SecurityAlgorithms.RsaSha256],
        };
        options.Events = new JwtBearerEvents
        {
            // Point clients to the PRM document and name the scope they need
            OnChallenge = context =>
            {
                context.HandleResponse();
                var error = context.AuthenticateFailure is null ? "" : "error=\"invalid_token\", ";
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                context.Response.Headers.WWWAuthenticate =
                    $"Bearer {error}scope=\"mcp:tools\", resource_metadata=\"{resourceMetadataUrl}\"";
                return Task.CompletedTask;
            },
            // If the signing keys were never downloaded, this throws and the client gets a 500
            OnAuthenticationFailed = context => context.Options.ConfigurationManager!
                .GetConfigurationAsync(context.HttpContext.RequestAborted),
            // Tell clients which scope they need when a valid token lacks it
            OnForbidden = context =>
            {
                context.Response.Headers.WWWAuthenticate =
                    $"Bearer error=\"insufficient_scope\", scope=\"mcp:tools\", resource_metadata=\"{resourceMetadataUrl}\"";
                return Task.CompletedTask;
            },
        };
    })
    .AddMcp(options =>
    {
        options.ResourceMetadata = new()
        {
            Resource = mcpServerUrl,
            AuthorizationServers = { issuer },
            ScopesSupported = ["mcp:tools"],
        };
    });

    builder.Services.AddAuthorizationBuilder()
        .AddPolicy("mcp:tools", policy => policy
            .RequireAuthenticatedUser()
            .RequireAssertion(context => context.User.FindAll("scope")
                .SelectMany(claim => claim.Value.Split(' '))
                .Contains("mcp:tools")));

    builder.Services.AddMcpServer()
        .WithHttpTransport()
        .WithTools<MathTools>();

    var app = builder.Build();

    // Reject browser requests from other origins, which protects against DNS rebinding
    app.Use(async (context, next) =>
    {
        var origin = context.Request.Headers.Origin.ToString();
        if (origin.Length > 0 && context.Request.Path.StartsWithSegments(mcpPath)
            && !allowedOrigins.Contains(origin))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
        await next();
    });

    app.UseAuthentication();
    app.UseAuthorization();

    app.MapMcp(mcpPath).RequireAuthorization("mcp:tools");

    app.Run("http://localhost:3000");

    [McpServerToolType]
    public sealed class MathTools
    {
        [McpServerTool, Description("Add two numbers together.")]
        public static double Add(double a, double b) => a + b;
    }
    ```

    - `AddMcp`는 `/.well-known/oauth-protected-resource/mcp`에서 PRM 문서를 제공합니다.
    - `AddJwtBearer`는 서명 키를 내려받고 서명, 발급자, 대상, 수명을 검증합니다. 기본적으로 토큰이 만료된 뒤 5분 동안은 토큰을 받아들이므로, 예제에서는 `ClockSkew`를 설정합니다. `Authority` 옵션은 OpenID Connect Discovery 메타데이터만 찾으므로, 예제에서는 `MetadataAddress`를 설정합니다.
    - `mcp:tools` 정책은 스코프를 강제합니다. `RequireAuthorization()`만 사용하면 유효한 토큰은 무엇이든 받아들입니다.
    - `OnChallenge`와 `OnForbidden`은 `401`과 `403` 챌린지를 작성합니다. SDK 자체의 `401` 챌린지에는 `scope`가 없고, 프록시 뒤에서는 `resource_metadata` URL이 잘못될 수 있습니다. `403` 챌린지는 보내지 않습니다.
    - JWT bearer 인증은 HTTPS로만 메타데이터를 내려받습니다. 다른 URL을 사용하면 요청이 `500`으로 실패합니다. 로컬 인가 서버가 일반 HTTP를 사용한다면 `AddJwtBearer`에서 `options.RequireHttpsMetadata = false`를 설정하세요. 개발 환경에서만 이렇게 하세요.
    - `OnAuthenticationFailed`는 서버가 서명 키를 한 번도 내려받지 못했을 때 `500`으로 응답하게 합니다. 이것이 없으면 ASP.NET Core는 `401`로 응답합니다.
    - ASP.NET Core는 12시간마다, 또는 알 수 없는 키를 발견했을 때 서명 키를 다시 내려받습니다. 내려받기가 끝날 때까지 알 수 없는 키에는 `401`로 응답합니다. 기본적으로 이 작업은 최대 5분에 한 번만 수행하므로, 새 키가 그 시간만큼 거부될 수 있습니다. 예제에서는 이 시간을 줄이기 위해 `RefreshInterval`을 설정합니다.
    - [트랜스포트 명세](../../../../specification/2026-07-28/basic/transports/streamable-http.md)는 서버가 `Origin` 헤더를 검증하도록 요구합니다. SDK는 이를 수행하지 않으므로 예제에서는 미들웨어에서 처리합니다.

    서버를 실행하세요.

    ```bash
    dotnet run
    ```

    `[Authorize]`를 사용한 도구별 인가는 C# SDK 문서의 [신원과 역할 전파](https://csharp.sdk.modelcontextprotocol.io/concepts/identity/identity.html)를 참고하세요. 도구에 대한 `[Authorize]` 검사가 실패하면 `403` 챌린지 없이 JSON-RPC 오류를 반환하므로, 클라이언트는 이로부터 단계적 인가를 시작할 수 없습니다.

### 불투명 토큰

인가 서버가 불투명(opaque) 토큰을 발급한다면, SDK나 검증 API가 있는 경우 그것을 사용하세요. [토큰 인트로스펙션](https://datatracker.ietf.org/doc/html/rfc7662)을 지원한다면 메타데이터에 `introspection_endpoint`로 엔드포인트가 나열됩니다.

!!! note "Note"

    인트로스펙션 엔드포인트를 호출하려면 MCP 서버가 인가 서버에 자체 자격 증명을 가지고 있어야 하며, 자신을 위해 발급된 토큰을 조회할 권한이 있어야 합니다. 이 권한이 없으면 인가 서버가 오류를 반환하는 대신 유효한 토큰을 비활성으로 보고할 수 있습니다.

인트로스펙션을 사용할 때는 응답이 다음을 모두 충족하지 않으면 토큰을 거부하세요.

| 필드 | 요구 사항 |
| --- | --- |
| `active` | `true`여야 합니다. |
| `aud` | 있어야 하며, 예상 대상(보통 서버의 URL)을 포함해야 합니다. |
| `exp` | 미래의 시각이어야 합니다. |

스코프가 없다는 이유로 토큰을 거부하지 마세요. `scope` 값을 SDK에 전달하면, SDK가 부족한 스코프에 `403` 챌린지로 응답하므로 클라이언트가 이를 요청할 수 있습니다. 토큰을 거부하면 `401`이 생성됩니다.

!!! note "Note"

    RFC 7662에서 `aud`, `scope`, `exp`는 선택 사항입니다. 인가 서버가 이를 반환하는지 확인하고, 빠진 것이 있으면 활성화하세요. 응답에 `aud`나 `exp`가 없는 토큰은 거부하세요.

인트로스펙션 엔드포인트에 연결할 수 없거나 오류를 반환하면, 클라이언트에 `5xx`로 응답하세요. `401`을 반환하면 클라이언트가 사용자를 다시 로그인하게 합니다. 여기에는 인트로스펙션 엔드포인트가 반환한 `401`도 포함되며, 이는 인가 서버가 MCP 서버의 자격 증명을 거부했다는 뜻입니다.

토큰이나 결과를 캐시한다면 토큰을 암호화하고, 각 항목은 토큰이 만료되기 전에 삭제하세요.

TypeScript SDK와 Python SDK에서는 검증기에서 토큰을 검증하세요. 위 예제처럼 `expectedResource`(TypeScript)나 `validate_token_resource`(Python)를 설정하면, SDK는 검증기가 반환한 `resource` 값을 서버의 URL과 비교합니다. 토큰의 대상은 확인하지 않으므로 `resource`를 반환하기 전에 `aud`를 확인하세요. 인트로스펙션이 실패하면 검증기에서 예외를 발생시키세요. 그러면 클라이언트는 `5xx`를 받습니다. TypeScript에서는 `OAuthError`가 아닌 오류를 발생시키세요. Python에서는 `None`을 반환하지 말고 예외를 발생시키세요.

C#으로 작성한 MCP 서버에서는 인가 서버의 ASP.NET Core 라이브러리가 있으면 `AddJwtBearer` 대신 그것을 사용하세요. 그렇지 않고 인가 서버가 인트로스펙션을 지원한다면 [`Duende.AspNetCore.Authentication.OAuth2Introspection`](https://www.nuget.org/packages/Duende.AspNetCore.Authentication.OAuth2Introspection) 패키지의 `AddOAuth2Introspection`을 사용하세요. 이 핸들러를 사용할 때는 다음과 같이 하세요.

- `OnTokenValidated` 이벤트에서 `aud`를 확인하세요. 핸들러는 이를 검증하지 않습니다.
- `OnAuthenticationFailed`에서 `context.Error`를 확인하고, 토큰이 비활성인 경우가 아니라면 예외를 발생시켜 클라이언트가 `500`을 받게 하세요. 핸들러는 인트로스펙션 실패에 비활성 토큰과 똑같이 `401`로 응답합니다.
- `401`과 `403` 챌린지는 `IAuthorizationMiddlewareResultHandler` 같은 다른 곳에서 작성하세요. 이 핸들러에는 `OnChallenge`나 `OnForbidden` 이벤트가 없으며, `401`에 `WWW-Authenticate` 헤더가 없습니다.

### localhost를 넘어 배포하기

서버 URL을 클라이언트가 연결하는 정확한 `https` URL로 변경하세요. 이 URL은 PRM의 `resource`와 예상 대상으로 사용됩니다. 경로가 `/mcp`가 아니라면 라우트도 변경하세요. TypeScript에서는 `app.all` 경로, Python에서는 `mcp.run`의 `streamable_http_path` 인수입니다. C# 예제는 URL에서 경로를 가져옵니다. TypeScript에서 `new URL()`은 경로가 없는 URL에 마지막 슬래시를 추가하므로, 토큰의 `aud`에도 슬래시가 포함되어야 합니다.

클라이언트는 HTTPS로 서버에 접근해야 합니다. 예제는 일반 HTTP로 제공하므로, TLS를 종료하고 원래의 `Host` 헤더를 유지하는 리버스 프록시나 로드 밸런서 뒤에 두세요. 프록시가 같은 컴퓨터에서 실행된다면, 계속 localhost에서 수신하고 허용되는 호스트와 origin만 변경하세요.

예제는 localhost에서만 수신하며 `Host` 헤더가 다른 요청을 거부합니다. 허용할 호스트와 브라우저 origin을 설정하세요.

- **TypeScript**: `createMcpExpressApp`에 `host`, `allowedHosts`, `allowedOrigins`를 전달하고 `app.listen`에 지정한 주소를 변경하세요. 두 목록 모두 스킴이나 포트가 없는 호스트 이름을 받습니다. 연결하는 브라우저 클라이언트가 없으면 빈 `allowedOrigins` 목록을 전달하세요. 이 목록이 없으면 SDK가 `Origin`을 확인하지 않습니다. Express가 클라이언트에 스택 트레이스를 보내지 않도록 `NODE_ENV=production`을 설정하세요.
- **Python**: `mcp.run`에 `host`와, `transport_security`로 `TransportSecuritySettings` 객체를 전달하세요. 이 클래스는 `mcp.server.transport_security`에서 임포트하고 `allowed_hosts`와 `allowed_origins`를 설정하세요. `host`를 변경하면서 이 설정을 빠뜨리면 SDK는 두 헤더를 모두 확인하지 않습니다. 호스트는 포트가 있으면 포트까지 포함해 `Host` 헤더와 정확히 일치해야 하고, origin에는 스킴이 포함되어야 합니다. 모든 포트를 허용하려면 항목을 `:*`로 끝내세요.
- **C#**: `app.Run`에 지정한 URL을 `http://0.0.0.0:3000`처럼 수신할 주소로 변경하세요. 항목에 스킴이 포함되는 `allowedOrigins`와, 항목에 스킴이나 포트가 없는 `allowedHosts`를 변경하세요.

origin을 허용한다고 해서 CORS가 활성화되지는 않습니다. 브라우저에서 실행되는 클라이언트에는 인증 전에 프리플라이트 요청에 응답하고 `WWW-Authenticate` 헤더를 노출하는 CORS 미들웨어도 필요합니다.

이 프로토콜 리비전에는 세션이 없으므로, 서버가 이 리비전만 지원한다면 `Mcp-Session-Id` 헤더를 무시하세요. 이전 클라이언트도 받아들인다면, 세션 ID를 호출자가 누구인지에 대한 증명으로 절대 사용하지 마세요. 2025-11-25 문서의 [세션 하이재킹](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#session-hijacking)을 참고하세요.

## 서버 테스트하기

먼저 탐색을 확인하세요. 다음 요청에는 토큰이 필요하지 않습니다.

```bash
curl -i -X POST http://localhost:3000/mcp
curl http://localhost:3000/.well-known/oauth-protected-resource/mcp
```

첫 번째 명령은 `WWW-Authenticate` 헤더와 함께 `401`을 출력해야 합니다. 두 번째 명령은 서버의 URL과 발급자가 포함된 PRM 문서를 출력해야 합니다.

또한 `METADATA_URL`을 열어 `code_challenge_methods_supported`가 포함되어 있는지 확인하세요. 이 값이 없어도 동작하는 클라이언트가 있고, 연결을 거부하는 클라이언트도 있습니다.

그런 다음 Node.js 22.23.4+, 24.22.1+ 또는 26.12.1+가 필요한 [MCP Inspector](../../tools/inspector/authorization.md)로 전체 흐름을 실행하세요. 아래 명령은 로그인 흐름을 실행하고 도구를 호출합니다.

```bash
npx @modelcontextprotocol/inspector --cli http://localhost:3000/mcp --transport http \
  --protocol-era modern \
  --client-metadata-url https://app.example.com/oauth/client-metadata.json \
  --method tools/call --tool-name add --tool-arg a=2 b=3
```

`--protocol-era modern`은 Inspector가 2026-07-28 프로토콜을 사용하게 합니다.

기본적으로 Inspector의 리디렉션 URI는 `http://127.0.0.1:6276/oauth/callback`입니다(`--callback-url`로 변경할 수 있으며, 루프백 주소여야 합니다). `--client-metadata-url`은 직접 호스팅하는 메타데이터 문서의 URL이며, 문서의 `redirect_uris`에 이 리디렉션 URI가 있어야 합니다. 인가 서버가 이 문서를 가져올 수 있어야 합니다. 사전 등록된 클라이언트의 경우 리디렉션 URI를 등록하고 대신 `--client-id`를 사용하세요. 클라이언트에 시크릿이 있으면 `--client-secret`도 함께 사용하세요.

[Visual Studio Code](https://code.visualstudio.com) 같은 클라이언트에서 연결할 수도 있습니다. 명령 팔레트에서 **MCP: Add Server**를 실행하고, HTTP를 선택한 뒤 `http://localhost:3000/mcp`를 입력하세요.

!!! note "Note"

    **일반적인 문제**

    - **인가 서버가 클라이언트 ID를 거부합니다.** 인가 서버가 자신의 네트워크에서 `client_id` URL을 가져올 수 있어야 합니다. 신뢰할 수 있는 클라이언트 도메인 목록이 있다면, 목록에 URL의 호스트가 포함되어야 합니다.
    - **메타데이터 문서가 유효하지 않습니다.** `client_id`는 마지막 슬래시를 포함해 문서의 URL과 동일해야 합니다. 요청의 리디렉션 URI는 `redirect_uris`에 있어야 합니다. 인가 서버는 루프백 IP 주소의 경우 모든 포트를 허용하는 것이 좋지만, 포트까지 비교하는 서버도 있습니다.
    - **인가 서버가 `resource` 값을 거부합니다.** 경로와 마지막 슬래시를 포함해, 클라이언트가 보내는 그대로 서버의 URL을 등록하세요. 오류는 `invalid_target`일 수 있습니다.
    - **로그인에 성공한 뒤 Inspector가 `auth_required`를 출력합니다.** 서버가 새 토큰을 거부한 것입니다. 이 명령은 `401`과 `403`에 같은 메시지를 출력합니다. 어느 쪽인지 확인하려면 `curl -i -X POST http://localhost:3000/mcp -H "Content-Type: application/json" -H "Authorization: Bearer <token>"`으로 토큰을 보내세요.
    - **설정을 고친 뒤에도 Inspector가 계속 실패합니다.** Inspector는 실행 사이에 토큰과 클라이언트 세부 정보를 유지합니다. 이를 버리려면 `--relogin`을 추가하세요.
    - **모든 토큰이 `401`을 받습니다.** 테스트 토큰을 디코딩하세요. `iss`는 `ISSUER`와 정확히 같아야 하고, `aud`에는 정확한 예상 대상(예제에서는 `http://localhost:3000/mcp`)이 있어야 합니다. 토큰이 JWT가 아니라면 [불투명 토큰](#opaque-tokens)을 참고하세요. 두 서버의 시계가 일치하는지도 확인하세요.
    - **모든 토큰이 `403`을 받습니다.** 응답에 `insufficient_scope` 오류가 있다면 토큰의 `scope` 클레임에 `mcp:tools`가 없는 것입니다. 일부 인가 서버는 `scp` 같은 클레임을 사용하거나 문자열 대신 배열을 사용합니다. 클레임을 읽는 코드를 변경하세요. 토큰이 클라이언트가 요청하는 것보다 짧은 이름을 사용한다면 그곳에서 전체 이름으로 변환하세요. 그런 오류가 없다면 `Host`나 `Origin` 헤더가 거부되었을 수 있습니다. 거부된 `Host`에 대해 Python SDK는 `421`로, ASP.NET Core는 `400`으로 응답합니다.
    - **클라이언트가 흐름을 시작하기를 거부합니다.** 인가 서버 메타데이터에 `code_challenge_methods_supported`가 있는지, `issuer`가 PRM 문서와 일치하는지 확인하세요.

## 흔한 함정과 피하는 방법

공격과 예방 방법은 [보안 모범 사례](security_best_practices.md)를, 명세의 요구 사항은 [보안 고려 사항](../../../../specification/2026-07-28/basic/authorization/security-considerations.md)을 읽어 보세요. 이 주제는 다음과 같은 경우에 가장 중요합니다.

- **서버가 다른 API를 호출하는 경우**: API마다 별도의 토큰을 얻어야 합니다. [토큰 패스스루](security_best_practices.md#token-passthrough)를 참고하세요.
- **서버가 하나의 정적 클라이언트 ID로 OAuth를 프록시하는 경우**: MCP 클라이언트마다 사용자의 동의를 받아야 합니다. [혼동된 대리인 문제](security_best_practices.md#confused-deputy-problem)를 참고하세요.
- **도구가 상태 핸들을 반환하는 경우**: [상태 핸들 하이재킹](security_best_practices.md#state-handle-hijacking)을 참고하세요.
- **클라이언트를 만드는 경우**: [혼합 공격(Mix-Up Attacks)](security_best_practices.md#mix-up-attacks), [OAuth 인가 URL 유효성 검사](security_best_practices.md#oauth-authorization-url-validation), [서버 측 요청 위조](security_best_practices.md#server-side-request-forgery-ssrf)를 참고하세요.

아래 목록은 보호된 서버와 그 인가 서버에서 흔히 하는 그 밖의 실수를 다룹니다.

- **토큰 검증을 직접 작성하지 마세요**. 서명 확인, 클레임 검증, 인가 결정에는 충분히 테스트된 라이브러리를 사용하세요.
- **항상 대상을 검증하세요**. 인가 서버가 올바르게 서명한 토큰이라도 다른 서비스용일 수 있습니다. 대상을 서버의 URL이나, 인가 서버가 이 서버에만 사용하는 식별자와 정확히 비교하세요. `api`처럼 여러 서버가 공유하는 값은 받아들이지 마세요.
- **액세스 토큰만 받아들이세요**. ID 토큰은 절대 받아들이지 마세요. 인가 서버가 [RFC 9068](https://datatracker.ietf.org/doc/html/rfc9068)을 따른다면 토큰의 `typ` 헤더가 `at+jwt`나 `application/at+jwt`인지 확인하세요. 많은 인가 서버가 다른 값을 사용하므로 예제에서는 이를 확인하지 않습니다.
- **하나의 발급자만 받아들이세요**. 서버가 멀티 테넌트로 설계된 것이 아니라면 다른 발급자나 테넌트의 토큰은 거부하세요.
- **완전한 챌린지를 반환하세요**. SDK가 허용한다면 `401`과 `403` 챌린지에 `resource_metadata`와 `scope`를 포함하세요. 작업에 필요한 모든 스코프를 한 번에 나열하세요. 서버에는 리프레시 토큰이 필요하지 않으므로 챌린지와 `scopes_supported`에서 `offline_access`를 빼세요.
- **장애 시에는 `5xx`를 반환하세요**. 서버가 JWKS나 인트로스펙션 엔드포인트에 연결할 수 없으면 TypeScript와 Python 예제처럼 `5xx` 상태를 반환하세요. C# 예제는 키를 한 번 내려받을 때까지만 이렇게 합니다. `401`은 사용자를 다시 로그인하게 만들지만 문제를 해결하지는 못합니다.
- **클라이언트와 서버의 자격 증명을 분리하세요**. MCP 서버의 인트로스펙션 자격 증명을 최종 사용자 흐름에 사용하지 마세요.
- **자격 증명을 로그에 남기지 마세요**. 로그에서 `Authorization` 헤더, 토큰, 인가 코드, 시크릿을 제거하세요. 클라이언트에는 일반적인 오류를 반환하고 세부 정보는 자체 로그에 보관하세요.
- **동적 클라이언트 등록을 제한하세요**. 인가 서버가 열린 `registration_endpoint`로 [DCR](#client-registration-approaches)을 지원한다면 누구나 클라이언트를 등록할 수 있습니다. 클라이언트가 DCR에 의존하지 않는다면 비활성화하세요. 그렇지 않다면 신뢰할 수 있는 호스트와 요청 속도 제한 같은 제어로 등록을 제한하세요.

## 관련 표준과 문서

MCP 인가는 다음 명세를 기반으로 합니다.

- **[OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13)**: 핵심 인가 프레임워크
- **[RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728)**: 보호된 리소스 메타데이터
- **[RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414)**: 인가 서버 메타데이터
- **[OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)**: RFC 8414의 대안
- **[RFC 8707](https://datatracker.ietf.org/doc/html/rfc8707)**: 리소스 지시자
- **[RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)**: 인가 서버 발급자 식별
- **[OAuth Client ID Metadata Document](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)**: URL 형태의 클라이언트 ID
- **[RFC 6750](https://datatracker.ietf.org/doc/html/rfc6750)**: Bearer 토큰 사용법

자세한 내용은 다음을 참고하세요.

- [인가 명세](../../../../specification/2026-07-28/basic/authorization/index.md)
- [보안 모범 사례](security_best_practices.md)
- [인가 확장](../../../../extensions/auth/overview.md): 머신 간 인가와 기업 관리형 인가
- [사용 가능한 MCP SDK](../../sdk.md)
