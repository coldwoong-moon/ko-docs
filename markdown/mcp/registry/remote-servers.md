<!-- 원문: https://modelcontextprotocol.io/registry/remote-servers | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 원격 서버 게시하기

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

MCP 레지스트리는 `server.json`의 `remotes` 프로퍼티를 통해 원격 MCP 서버를 지원합니다.

```json hl_lines="7-12" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/acme-analytics",
  "title": "ACME Analytics",
  "description": "Real-time business intelligence and reporting platform",
  "version": "2.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://analytics.example.com/mcp"
    }
  ]
}
```

원격 서버는 지정된 URL에서 반드시 공개적으로 접근할 수 있어야 합니다(**MUST**).

`remotes`만 있는 서버에는 `packages` 항목이 필요하지 않으므로, [패키지 유형](package-types.md)에 설명된 패키지 소유권 확인이 적용되지 않습니다.

## 소유권 확인

게시할 때 레지스트리는 [인증 방법](authentication.md)을 사용해 서버 `name`에 있는 네임스페이스를 통제하고 있는지 확인합니다. 인증 방법과 관계없이 원격 URL을 통제하고 있는지는 확인하지 **않습니다**.

- [GitHub 인증](authentication.md#github-authentication)을 사용하는 경우, 이름이 `io.github.my-username/weather`인 서버는 원격 URL을 제공하는 도메인이 아니라 `my-username` GitHub 계정을 통제하고 있음을 증명합니다.
- [DNS 인증](authentication.md#dns-authentication)이나 [HTTP 인증](authentication.md#http-authentication)을 사용하는 경우, 이름이 `com.example/weather`인 서버는 `example.com`을 통제하고 있음을 증명하지만, 레지스트리는 원격 URL이 `example.com`에 있는지 확인하지 않습니다.

원격 URL이 통제하고 있는 도메인에 있다면, 서버 이름에 그 도메인이 반영되도록 DNS 인증이나 HTTP 인증을 사용하는 것을 고려하세요. 그러면 사용자가 서버 이름과 원격 URL이 같은 게시자의 것임을 알 수 있습니다.

여러 서버 이름이 같은 원격 URL을 참조할 수 있습니다. 기존 등록 항목이 그 URL을 선점하지 않으며, 다른 게시자가 자신이 통제하는 네임스페이스로 그 URL을 등록하는 것을 막지도 않습니다. URL을 공유한다고 해서 다른 게시자의 등록 항목을 게시, 편집하거나 상태를 변경할 권한이 생기지는 않습니다.

소비자는 레지스트리 레코드를 원격 URL이 아니라 서버 이름과 버전으로 식별하는 것이 좋습니다. URL로 조회하면 각기 다른 메타데이터, 헤더, 템플릿 변수를 가진 여러 서버 이름이 일치할 수 있습니다. 공유된 URL을 근거로 구성을 병합하거나 게시자의 소유권이나 보증을 추론하지 마세요.

## 트랜스포트 유형

원격 서버는 Streamable HTTP 트랜스포트를 사용하는 것이 좋습니다. SSE 트랜스포트는 [사용 중단(deprecated)](https://modelcontextprotocol.io/specification/draft/deprecated)되었으므로 기존 클라이언트를 지원하기 위한 경우에만 `"sse"` 원격 항목을 게시합니다. 원격 서버는 서로 다른 URL에서 두 트랜스포트를 동시에 지원할 수도 있습니다.

`remotes` 항목의 `type` 프로퍼티를 `"streamable-http"`나 `"sse"`로 설정해 트랜스포트를 지정합니다.

```json hl_lines="9 13" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/acme-analytics",
  "title": "ACME Analytics",
  "description": "Real-time business intelligence and reporting platform",
  "version": "2.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://analytics.example.com/mcp"
    },
    {
      "type": "sse",
      "url": "https://analytics.example.com/sse"
    }
  ]
}
```

## URL 템플릿 변수

원격 서버는 `{curly_braces}` 표기법으로 URL 템플릿 변수를 정의할 수 있습니다. 이를 통해 단일 서버 정의로 구성 가능한 값을 가진 여러 엔드포인트를 지원하는 멀티테넌트 배포가 가능합니다.

```json hl_lines="10-17" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/acme-analytics",
  "title": "ACME Analytics",
  "description": "Real-time business intelligence and reporting platform",
  "version": "2.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://{tenant_id}.analytics.example.com/mcp",
      "variables": {
        "tenant_id": {
          "description": "Your tenant identifier (e.g., 'us-cell1', 'emea-cell1')",
          "isRequired": true
        }
      }
    }
  ]
}
```

이 서버를 구성할 때 사용자가 `tenant_id` 값을 제공하면 URL 템플릿이 적절한 엔드포인트(예: `https://us-cell1.analytics.example.com/mcp`)로 해석됩니다.

변수는 `default`, `choices`, `isSecret` 같은 추가 프로퍼티를 지원합니다.

```json hl_lines="12-22" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/multi-region-mcp",
  "title": "Multi-Region MCP",
  "description": "MCP server with regional endpoints",
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://api.example.com/{region}/mcp",
      "variables": {
        "region": {
          "description": "Deployment region",
          "isRequired": true,
          "choices": [
            "us-east-1",
            "eu-west-1",
            "ap-southeast-1"
          ],
          "default": "us-east-1"
        }
      }
    }
  ]
}
```

## HTTP 헤더

`remotes` 항목에 `headers` 프로퍼티를 추가해 MCP 클라이언트가 특정 HTTP 헤더를 보내도록 지시할 수 있습니다.

```json hl_lines="11-18" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/acme-analytics",
  "title": "ACME Analytics",
  "description": "Real-time business intelligence and reporting platform",
  "version": "2.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://analytics.example.com/mcp",
      "headers": [
        {
          "name": "X-API-Key",
          "description": "API key for authentication",
          "isRequired": true,
          "isSecret": true
        }
      ]
    }
  ]
}
```

## 원격 설치와 비원격 설치 모두 지원하기

`server.json`에서 `remotes` 프로퍼티는 `packages` 프로퍼티와 함께 존재할 수 있으므로, MCP 호스트 애플리케이션이 선호하는 설치 방법을 선택할 수 있습니다.

```json hl_lines="7-22" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/email-integration-mcp",
  "title": "Email Integration",
  "description": "Send emails and manage email accounts",
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://email.example.com/mcp"
    }
  ],
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@example/email-integration-mcp",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```
