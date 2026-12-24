<!-- 원문: https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# OAuth 클라이언트 자격 증명

OAuth 2.0 클라이언트 자격 증명 흐름을 사용하는 MCP의 기계 간 인증

OAuth 클라이언트 자격 증명 확장(`io.modelcontextprotocol/oauth-client-credentials`)은 MCP에 [OAuth 2.0 클라이언트 자격 증명 흐름](https://datatracker.ietf.org/doc/html/rfc6749#section-4.4) 지원을 추가합니다. 이를 통해 자동화된 시스템이 대화형 사용자 인가 없이 MCP 서버에 연결할 수 있습니다.

- **[명세](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/oauth-client-credentials/2026-07-28/oauth-client-credentials.mdx)**: OAuth 클라이언트 자격 증명 확장의 전체 기술 명세입니다.

## 개념

표준 MCP 인가 흐름에서는 사용자가 대화형으로 접근을 승인해야 합니다. 브라우저가 열리고, 사용자가 로그인한 다음 권한을 부여합니다. 사람에게는 잘 맞지만 사용자가 없으면 동작하지 않습니다.

OAuth 클라이언트 자격 증명 확장은 클라이언트가 위임받은 사용자 자격 증명이 아니라 애플리케이션 수준 자격 증명(클라이언트 ID와 시크릿, 또는 서명된 JWT 어설션)으로 인증할 수 있게 해 이 문제를 해결합니다. 클라이언트는 자신의 신원을 인가 서버에 직접 증명하고, 인가 서버는 브라우저 리디렉션이나 사용자 상호 작용 없이 액세스 토큰을 발급합니다.

## 사용하는 경우

다음과 같은 경우에 OAuth 클라이언트 자격 증명을 사용합니다.

- **백그라운드 서비스**가 사용자 없이 일정에 따라 또는 이벤트에 반응해 MCP 도구를 호출해야 하는 경우
- **CI/CD 파이프라인**이 자동화된 빌드, 테스트, 배포 워크플로의 일부로 MCP 서버를 호출하는 경우
- **서버 간 통합**이 최종 사용자가 관여하지 않는 두 백엔드 시스템을 연결하는 경우
- **데몬 프로세스**나 오래 실행되는 워커가 MCP 리소스에 지속적으로 접근해야 하는 경우

명시적으로 접근을 인가해야 하는 사람 사용자가 있는 통합이라면 표준 MCP 인가 흐름을 사용하세요.

## 동작 방식

이 확장은 두 가지 자격 증명 형식을 지원합니다.

### JWT Bearer 어설션(권장)

[RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523)에 정의된 JWT Bearer 어설션을 사용하면 클라이언트가 자신의 비공개 키로 토큰에 서명하고 이를 신원 증명으로 제시할 수 있습니다. 인가 서버는 클라이언트가 등록한 공개 키로 서명을 검증합니다.

```mermaid
sequenceDiagram
    participant Client
    participant AS as Authorization Server
    participant MCP as MCP Server

    Client->>AS: POST /token<br/>grant_type=client_credentials<br/>client_assertion_type=urn:ietf:params:<br/>oauth:client-assertion-type:jwt-bearer<br/>client_assertion=<signed JWT><br/>resource=<MCP server URI>
    AS-->>Client: access_token
    Client->>MCP: MCP request (Bearer token)
```

JWT 어설션에는 일반적으로 다음이 포함됩니다.

- `iss`: 클라이언트 ID(발급자)
- `sub`: 클라이언트 ID(인증 대상 주체)
- `aud`: 인가 서버의 발급자 식별자(메타데이터의 `issuer` 값)이며 이 값 하나만 사용합니다. RFC 7523이 허용했던 토큰 엔드포인트 URL은 [RFC 10070](https://www.rfc-editor.org/rfc/rfc10070.html)에서 허용하지 않습니다
- `exp`: 만료 시간
- `iat`: 발급 시간

### 클라이언트 시크릿

더 간단한 배포를 위해 이 확장은 `client_id`와 `client_secret`을 사용하는 표준 클라이언트 자격 증명 흐름도 지원합니다. 클라이언트는 자격 증명을 인가 서버의 토큰 엔드포인트로 직접 보내고 액세스 토큰을 받습니다.

```mermaid
sequenceDiagram
    participant Client
    participant AS as Authorization Server
    participant MCP as MCP Server

    Client->>AS: POST /token<br/>grant_type=client_credentials<br/>client_id + client_secret<br/>resource=<MCP server URI>
    AS-->>Client: access_token
    Client->>MCP: MCP request (Bearer token)
```

!!! warning "Warning"

    클라이언트 시크릿은 사용자 상호 작용 없이 접근을 허용하는 **수명이 긴 자격 증명**입니다. 시크릿이 유출되면 시크릿을 교체할 때까지 공격자가 들키지 않고 해당 애플리케이션으로 인증할 수 있습니다. 위험을 줄이려면 다음과 같이 합니다.

    - 시크릿은 시크릿 관리자에 저장하고, 소스 코드나 버전 관리에 커밋되는 환경 파일에는 절대로 저장하지 않습니다.
    - 시크릿을 정기적으로 교체하고, 침해가 의심되면 즉시 교체합니다.
    - 자격 증명의 스코프를 필요한 최소 권한으로 제한합니다.
    - 가능하면 JWT 어설션을 우선 사용합니다. 수명이 짧고 서명 키를 전송할 필요가 없습니다.

## 구현 가이드

### MCP 클라이언트

OAuth 클라이언트 자격 증명 확장을 사용하려면 클라이언트는 다음을 반드시 수행해야 합니다.

#### 1. 지원 선언하기

요청별 지원 기능에 이 확장을 포함합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "...",
  "params": {
    // Other fields...
    "_meta": {
      // Other fields...
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/oauth-client-credentials": {},
        },
      },
    },
  },
}
```

#### 2. 액세스 토큰 얻기

MCP 서버에 연결하기 전에 클라이언트 자격 증명 그랜트를 사용해 인가 서버에 토큰을 요청합니다.

#### 3. 토큰 포함하기

MCP 서버로 보내는 HTTP 요청의 `Authorization` 헤더에 토큰을 전달합니다.

```
Authorization: Bearer <access_token>
```

#### 4. 토큰 갱신 처리하기

클라이언트 자격 증명 토큰은 일반적으로 사용자가 위임한 토큰보다 수명이 짧습니다. 만료되기 전에 새 토큰을 얻도록 토큰 갱신 로직을 구현합니다.

### MCP 서버

클라이언트 자격 증명 토큰을 수락하려면 서버는 다음을 반드시 수행해야 합니다.

#### 1. 토큰 검증하기

요청마다 인가 서버의 공개 키를 기준으로(보통 JWKS 엔드포인트를 통해) JWT 서명과 클레임을 검증합니다.

#### 2. 스코프 확인하기

요청된 작업에 필요한 스코프가 토큰에 포함되어 있는지 확인합니다.

#### 3. 지원 알리기

선택 사항이지만 탐색 가능성을 위해 권장되는 방법으로, `server/discover` 응답에 이 확장을 포함합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    // Other fields...
    "capabilities": {
      "extensions": {
        "io.modelcontextprotocol/oauth-client-credentials": {},
      },
    },
  },
}
```

## SDK 예시

공식 MCP SDK는 클라이언트 자격 증명 인증을 기본으로 지원합니다. 두 SDK 모두 토큰 획득과 갱신을 자동으로 처리합니다.

### 1. SDK 설치하기

=== "TypeScript"

    ```bash
    npm install @modelcontextprotocol/client
    ```

=== "Python"

    ```bash
    pip install mcp
    ```

### 2. 공급자를 만들고 연결하기

각 샘플은 자격 증명을 발급한 인가 서버의 발급자를 고정합니다. 따라서 클라이언트는 MCP 서버가 알릴 수 있는 다른 어떤 인가 서버에도 자격 증명을 보내지 않습니다.

설정에 맞는 자격 증명 형식을 선택합니다.

#### 클라이언트 시크릿 사용하기

=== "TypeScript"

    ```typescript
    import {
      Client,
      ClientCredentialsProvider,
      StreamableHTTPClientTransport,
    } from "@modelcontextprotocol/client";

    const provider = new ClientCredentialsProvider({
      clientId: "my-service",
      clientSecret: "s3cr3t",
      expectedIssuer: "https://auth.example.com",
    });

    const client = new Client(
      { name: "my-service", version: "1.0.0" },
      { capabilities: {} },
    );

    const transport = new StreamableHTTPClientTransport(
      new URL("https://mcp.example.com/mcp"),
      { authProvider: provider },
    );

    await client.connect(transport);

    // Use the client
    const tools = await client.listTools();
    console.log(
      "Available tools:",
      tools.tools.map((t) => t.name),
    );

    await transport.close();
    ```

=== "Python"

    ```python
    import asyncio

    import httpx2

    from mcp import Client
    from mcp.client.auth.extensions.client_credentials import (
        ClientCredentialsOAuthProvider,
    )
    from mcp.client.streamable_http import streamable_http_client
    from mcp.shared.auth import OAuthClientInformationFull, OAuthToken


    class InMemoryTokenStorage:
        def __init__(self) -> None:
            self.tokens: OAuthToken | None = None
            self.client_info: OAuthClientInformationFull | None = None

        async def get_tokens(self) -> OAuthToken | None:
            return self.tokens

        async def set_tokens(self, tokens: OAuthToken) -> None:
            self.tokens = tokens

        async def get_client_info(self) -> OAuthClientInformationFull | None:
            return self.client_info

        async def set_client_info(self, client_info: OAuthClientInformationFull) -> None:
            self.client_info = client_info


    provider = ClientCredentialsOAuthProvider(
        server_url="https://mcp.example.com/mcp",
        storage=InMemoryTokenStorage(),
        client_id="my-service",
        client_secret="s3cr3t",
        scope="read write",
        issuer="https://auth.example.com",
    )


    async def main() -> None:
        async with httpx2.AsyncClient(auth=provider) as http_client:
            transport = streamable_http_client(
                "https://mcp.example.com/mcp",
                http_client=http_client,
            )
            async with Client(transport) as client:
                # Use the client
                tools = await client.list_tools()
                print("Available tools:", [t.name for t in tools.tools])


    if __name__ == "__main__":
        asyncio.run(main())
    ```

#### JWT 비공개 키 사용하기

=== "TypeScript"

    ```typescript
    import {
      Client,
      PrivateKeyJwtProvider,
      StreamableHTTPClientTransport,
    } from "@modelcontextprotocol/client";

    const provider = new PrivateKeyJwtProvider({
      clientId: "my-service",
      privateKey: process.env.CLIENT_PRIVATE_KEY_PEM,
      algorithm: "RS256",
      expectedIssuer: "https://auth.example.com",
    });

    const client = new Client(
      { name: "my-service", version: "1.0.0" },
      { capabilities: {} },
    );

    const transport = new StreamableHTTPClientTransport(
      new URL("https://mcp.example.com/mcp"),
      { authProvider: provider },
    );

    await client.connect(transport);

    // Use the client
    const tools = await client.listTools();
    console.log(
      "Available tools:",
      tools.tools.map((t) => t.name),
    );

    await transport.close();
    ```

=== "Python"

    ```python
    import asyncio
    from pathlib import Path

    import httpx2

    from mcp import Client
    from mcp.client.auth.extensions.client_credentials import (
        PrivateKeyJWTOAuthProvider,
        SignedJWTParameters,
    )
    from mcp.client.streamable_http import streamable_http_client
    from mcp.shared.auth import OAuthClientInformationFull, OAuthToken


    class InMemoryTokenStorage:
        def __init__(self) -> None:
            self.tokens: OAuthToken | None = None
            self.client_info: OAuthClientInformationFull | None = None

        async def get_tokens(self) -> OAuthToken | None:
            return self.tokens

        async def set_tokens(self, tokens: OAuthToken) -> None:
            self.tokens = tokens

        async def get_client_info(self) -> OAuthClientInformationFull | None:
            return self.client_info

        async def set_client_info(self, client_info: OAuthClientInformationFull) -> None:
            self.client_info = client_info


    # Create a signed JWT assertion provider from key parameters
    jwt_params = SignedJWTParameters(
        issuer="my-service",
        subject="my-service",
        signing_key=Path("private_key.pem").read_text(),
        signing_algorithm="RS256",
        lifetime_seconds=300,
    )

    provider = PrivateKeyJWTOAuthProvider(
        server_url="https://mcp.example.com/mcp",
        storage=InMemoryTokenStorage(),
        client_id="my-service",
        assertion_provider=jwt_params.create_assertion_provider(),
        scope="read write",
        issuer="https://auth.example.com",
    )


    async def main() -> None:
        async with httpx2.AsyncClient(auth=provider) as http_client:
            transport = streamable_http_client(
                "https://mcp.example.com/mcp",
                http_client=http_client,
            )
            async with Client(transport) as client:
                # Use the client
                tools = await client.list_tools()
                print("Available tools:", [t.name for t in tools.tools])


    if __name__ == "__main__":
        asyncio.run(main())
    ```

## 클라이언트 지원

!!! note "Note"

    이 확장의 지원 여부는 클라이언트마다 다릅니다. 확장은 명시적으로 사용을 선택해야 하며 기본적으로 활성화되는 일은 없습니다.

MCP 클라이언트별 현재 구현 상태는 [클라이언트 지원표](../client-matrix.md)에서 확인하세요.

## 관련 자료

- **[ext-auth 저장소](https://github.com/modelcontextprotocol/ext-auth)**: 소스 코드와 참조 구현
- **[전체 명세](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/oauth-client-credentials/2026-07-28/oauth-client-credentials.mdx)**: 규범적 요구 사항이 담긴 기술 명세
- **[RFC 6749: 클라이언트 자격 증명 그랜트](https://datatracker.ietf.org/doc/html/rfc6749#section-4.4)**: 기반이 되는 OAuth 2.0 명세
- **[RFC 7523: JWT Bearer 어설션](https://datatracker.ietf.org/doc/html/rfc7523)**: JWT 어설션 형식 명세
