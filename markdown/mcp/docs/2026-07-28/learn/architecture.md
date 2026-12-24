<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 아키텍처 개요

이 Model Context Protocol(MCP) 개요에서는 MCP의 [범위](#scope)와 [핵심 개념](#concepts-of-mcp)을 설명하고, 각 핵심 개념을 보여 주는 [예제](#example)를 제공합니다.

MCP SDK가 많은 관심사를 추상화해 주므로, 대부분의 개발자에게는 [데이터 계층 프로토콜](#data-layer-protocol) 절이 가장 유용할 것입니다. 이 절에서는 MCP 서버가 AI 애플리케이션에 컨텍스트를 제공하는 방법을 설명합니다.

구체적인 구현 세부 사항은 [언어별 SDK](../sdk.md)의 문서를 참고하세요.

## 범위

Model Context Protocol에는 다음 프로젝트가 포함됩니다.

- [MCP 명세](https://modelcontextprotocol.io/specification/latest): 클라이언트와 서버의 구현 요구 사항을 설명하는 MCP의 명세입니다.
- [MCP SDK](../sdk.md): MCP를 구현하는 여러 프로그래밍 언어용 SDK입니다.
- **MCP 개발 도구**: [MCP Inspector](https://github.com/modelcontextprotocol/inspector)를 비롯해 MCP 서버와 클라이언트를 개발하기 위한 도구입니다.
- [MCP 레퍼런스 서버 구현](https://github.com/modelcontextprotocol/servers): MCP 서버의 레퍼런스 구현입니다.

!!! note "Note"

    MCP는 컨텍스트 교환을 위한 프로토콜에만 집중합니다. AI 애플리케이션이 LLM을 사용하는 방식이나 제공받은 컨텍스트를 관리하는 방식은 규정하지 않습니다.

## MCP의 개념

### 참여자

MCP는 클라이언트-서버 아키텍처를 따릅니다. [Claude Code](https://www.anthropic.com/claude-code)나 [Claude Desktop](https://www.claude.ai/download) 같은 AI 애플리케이션인 MCP 호스트가 하나 이상의 MCP 서버에 연결합니다. MCP 호스트는 MCP 서버마다 MCP 클라이언트를 하나씩 만들어 이를 수행합니다. 각 MCP 클라이언트는 대응하는 MCP 서버와 전용 연결을 유지합니다.

STDIO 트랜스포트를 사용하는 로컬 MCP 서버는 보통 하나의 MCP 클라이언트를 처리하는 반면, Streamable HTTP 트랜스포트를 사용하는 원격 MCP 서버는 보통 여러 MCP 클라이언트를 처리합니다.

MCP 아키텍처의 주요 참여자는 다음과 같습니다.

- **MCP 호스트**: 하나 또는 여러 개의 MCP 클라이언트를 조율하고 관리하는 AI 애플리케이션
- **MCP 클라이언트**: MCP 서버와의 연결을 유지하고, MCP 호스트가 사용할 컨텍스트를 MCP 서버에서 얻는 구성 요소
- **MCP 서버**: MCP 클라이언트에 컨텍스트를 제공하는 프로그램

**예를 들어**, Visual Studio Code는 MCP 호스트로 동작합니다. Visual Studio Code가 [Sentry MCP 서버](https://docs.sentry.io/product/sentry-mcp/) 같은 MCP 서버에 연결하면, Visual Studio Code 런타임은 Sentry MCP 서버와의 연결을 유지하는 MCP 클라이언트 객체를 인스턴스화합니다.
이어서 Visual Studio Code가 [로컬 파일 시스템 서버](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem) 같은 다른 MCP 서버에 연결하면, Visual Studio Code 런타임은 이 연결을 유지할 MCP 클라이언트 객체를 추가로 인스턴스화합니다.

```mermaid
graph TB
    subgraph "MCP Host (AI Application)"
        Client1["MCP Client 1"]
        Client2["MCP Client 2"]
        Client3["MCP Client 3"]
        Client4["MCP Client 4"]
    end

    ServerA["MCP Server A - Local<br/>(e.g. Filesystem)"]
    ServerB["MCP Server B - Local<br/>(e.g. Database)"]
    ServerC["MCP Server C - Remote<br/>(e.g. Sentry)"]

    Client1 ---|"Dedicated<br/>connection"| ServerA
    Client2 ---|"Dedicated<br/>connection"| ServerB
    Client3 ---|"Dedicated<br/>connection"| ServerC
    Client4 ---|"Dedicated<br/>connection"| ServerC
```

**MCP 서버**는 실행 위치와 관계없이 컨텍스트 데이터를 제공하는 프로그램을 가리킵니다. MCP 서버는 로컬에서도 원격에서도 실행될 수 있습니다. 예를 들어 Claude Desktop이 [파일 시스템 서버](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)를 시작하면, 이 서버는 STDIO 트랜스포트를 사용하므로 같은 컴퓨터에서 로컬로 실행됩니다. 이를 흔히 "로컬" MCP 서버라고 합니다. 공식 [Sentry MCP 서버](https://docs.sentry.io/product/sentry-mcp/)는 Sentry 플랫폼에서 실행되며 Streamable HTTP 트랜스포트를 사용합니다. 이를 흔히 "원격" MCP 서버라고 합니다.

### 계층

MCP는 두 계층으로 구성됩니다.

- **데이터 계층**: 클라이언트와 서버 간 통신을 위한 JSON-RPC 기반 프로토콜을 정의합니다. 지원 기능(capability)과 버전 탐색, 그리고 도구, 리소스, 프롬프트, 알림 같은 핵심 프리미티브가 포함됩니다.
- **트랜스포트 계층**: 클라이언트와 서버 간 데이터 교환을 가능하게 하는 통신 메커니즘과 채널을 정의합니다. 트랜스포트별 연결 수립, 메시지 프레이밍, 인가가 포함됩니다.

개념적으로 데이터 계층은 안쪽 계층이고 트랜스포트 계층은 바깥쪽 계층입니다.

#### 데이터 계층

데이터 계층은 메시지 구조와 의미를 정의하는 [JSON-RPC 2.0](https://www.jsonrpc.org/) 기반 교환 프로토콜을 구현합니다.
이 계층에는 다음이 포함됩니다.

- **탐색**: 클라이언트가 `server/discover` 요청으로 서버가 지원하는 프로토콜 버전, 지원 기능, 신원을 조회할 수 있게 합니다
- **서버 기능**: 서버가 AI 작업을 위한 도구, 컨텍스트 데이터를 위한 리소스, 상호작용 템플릿을 위한 프롬프트 등 핵심 기능을 클라이언트와 주고받으며 제공할 수 있게 합니다
- **클라이언트 기능**: 서버가 사용자에게 입력을 요청할 수 있게 합니다.
- **유틸리티 기능**: 실시간 업데이트를 위한 알림, 오래 걸리는 작업의 진행 상황 추적 같은 추가 기능을 지원합니다

#### 트랜스포트 계층

트랜스포트 계층은 클라이언트와 서버 간의 통신 채널과 인증을 관리합니다. MCP 참여자 간의 연결 수립, 메시지 프레이밍, 보안 통신을 처리합니다.

MCP는 두 가지 트랜스포트 메커니즘을 지원합니다.

- **stdio 트랜스포트**: 표준 입출력 스트림을 사용해 같은 컴퓨터의 로컬 프로세스끼리 직접 통신합니다. 네트워크 오버헤드 없이 최적의 성능을 제공합니다.
- **Streamable HTTP 트랜스포트**: 클라이언트에서 서버로 보내는 메시지에 HTTP POST를 사용하며, 선택적으로 Server-Sent Events를 사용해 스트리밍을 지원합니다. 이 트랜스포트는 원격 서버와의 통신을 가능하게 하고, bearer 토큰, API 키, 사용자 정의 헤더를 포함한 표준 HTTP 인증 방법을 지원합니다. MCP는 인증 토큰을 얻을 때 OAuth를 사용할 것을 권장합니다.

트랜스포트 계층은 통신 세부 사항을 프로토콜 계층에서 추상화하므로, 모든 트랜스포트 메커니즘에서 동일한 JSON-RPC 2.0 메시지 형식을 사용할 수 있습니다.

### 데이터 계층 프로토콜

MCP의 핵심은 MCP 클라이언트와 MCP 서버 사이의 스키마와 의미를 정의하는 것입니다. 개발자에게는 데이터 계층, 특히 [프리미티브](#primitives) 집합이 MCP에서 가장 흥미로운 부분일 것입니다. 이 부분은 개발자가 MCP 서버에서 MCP 클라이언트로 컨텍스트를 공유하는 방법을 정의합니다.

MCP는 기반 RPC 프로토콜로 [JSON-RPC 2.0](https://www.jsonrpc.org/)을 사용합니다. 클라이언트가 요청을 보내면 서버가 응답합니다. 서버는 [다중 왕복 요청(Multi Round-Trip Requests)](../../../specification/2026-07-28/basic/patterns/mrtr.md) 패턴을 통해 클라이언트에 입력을 요청할 수 있습니다. 응답이 필요하지 않을 때는 알림을 사용할 수 있습니다.

#### 무상태성과 탐색

MCP는 <abbr title="모든 요청에 처리에 필요한 정보가 전부 들어 있으므로 서버는 이전 요청에서 아무것도 추론하지 않습니다">무상태 프로토콜</abbr>입니다. 모든 요청은 `_meta` 필드에 프로토콜 버전과 그 요청에 관련된 <abbr title="도구, 리소스, 프롬프트처럼 클라이언트나 서버가 지원하는 기능과 작업">지원 기능</abbr>을 담으므로, 서버는 각 요청을 독립적으로 처리할 수 있습니다. 클라이언트는 그렇게 하지 않도록 설정된 경우가 아니라면 같은 필드에 자신의 신원도 밝히는 것이 좋습니다. 서버는 필수인 [`server/discover`](../../../specification/2026-07-28/server/discover.md) 요청을 통해 지원하는 버전과 지원 기능을 알리며, 클라이언트는 다른 요청보다 먼저 이 요청을 보낼 수 있습니다. 자세한 내용은 [명세](../../../specification/2026-07-28/basic/index.md#statelessness)에서 확인할 수 있으며, [예제](#example)에서는 요청별 메타데이터와 탐색 순서를 보여 줍니다.

#### 프리미티브

MCP 프리미티브는 MCP에서 가장 중요한 개념입니다. 클라이언트와 서버가 서로에게 제공할 수 있는 것을 정의합니다. 프리미티브는 AI 애플리케이션과 공유할 수 있는 컨텍스트 정보의 종류와 수행할 수 있는 작업의 범위를 규정합니다.

MCP는 *서버*가 노출할 수 있는 세 가지 핵심 프리미티브를 정의합니다.

- **도구**: AI 애플리케이션이 작업을 수행하기 위해 호출할 수 있는 실행 가능한 함수(예: 파일 작업, API 호출, 데이터베이스 쿼리)
- **리소스**: AI 애플리케이션에 컨텍스트 정보를 제공하는 데이터 소스(예: 파일 내용, 데이터베이스 레코드, API 응답)
- **프롬프트**: 언어 모델과의 상호작용을 구조화하는 데 도움이 되는 재사용 가능한 템플릿(예: 시스템 프롬프트, 퓨샷 예시)

각 프리미티브 유형에는 탐색을 위한 메서드(`*/list`)와, 조회(`resources/read`, `prompts/get`) 또는 실행(`tools/call`)을 위한 메서드가 있습니다.
MCP 클라이언트는 `*/list` 메서드를 사용해 사용 가능한 프리미티브를 탐색합니다. 예를 들어 클라이언트는 사용 가능한 도구를 나열하고(`tools/list`), 이를 모델에 제공하고, 모델이 호출하는 도구를 실행할 수 있습니다(`tools/call`). 이 설계 덕분에 목록은 동적으로 바뀔 수 있습니다.

구체적인 예로, 데이터베이스에 대한 컨텍스트를 제공하는 MCP 서버를 생각해 보세요. 이 서버는 데이터베이스를 쿼리하는 도구, 데이터베이스의 스키마를 담은 리소스, 도구와 상호작용하기 위한 퓨샷 예시가 포함된 프롬프트를 노출할 수 있습니다.

서버 프리미티브에 대한 자세한 내용은 [서버 개념](server-concepts.md)을 참고하세요.

MCP는 *클라이언트*가 노출할 수 있는 프리미티브도 정의합니다. 이 프리미티브를 사용하면 MCP 서버 작성자가 더 풍부한 상호작용을 만들 수 있습니다.

- **사용자 입력 요청(elicitation)**: 서버가 사용자에게 추가 정보를 요청할 수 있게 합니다. 서버 작성자가 사용자에게서 더 많은 정보를 얻거나 작업에 대한 확인을 받고 싶을 때 유용합니다. 서버는 `elicitation/create` 메서드로 사용자 입력을 요청합니다.

사용자 입력 요청은 [다중 왕복 요청](../../../specification/2026-07-28/basic/patterns/mrtr.md) 패턴을 통해 전달되며, [사용자 입력 요청 개요](client-concepts.md#elicitation)에서 설명합니다.

클라이언트 프리미티브에 대한 자세한 내용은 [클라이언트 개념](client-concepts.md)을 참고하세요.

클라이언트 기능인 루트(roots)와 샘플링(sampling), 그리고 서버 기능인 프로토콜 로깅은 프로토콜 버전 `2026-07-28`부터 [사용 중단](../../../specification/2026-07-28/deprecated.md)되었습니다. 새 구현에서는 다음 대안을 사용하는 것이 좋습니다.

- **루트**: 도구 매개변수, 리소스 URI 또는 서버 설정을 통해 디렉터리나 파일을 전달합니다.
- **샘플링**: LLM 제공자의 API와 직접 통합합니다. 프로토콜은 클라이언트를 통해 completion을 요청하는 기능의 대체 수단을 정의하지 않습니다.
- **로깅**: stdio 서버에서는 [`stderr`에 로그를 남기고](../tools/debugging.md#implementing-logging), 그 외에는 [OpenTelemetry](https://opentelemetry.io/)를 사용합니다.

프로토콜은 서버와 클라이언트 프리미티브 외에도 핵심 프로토콜 위에 구축되는 선택적 [확장](../../../extensions/overview.md)을 지원합니다. 예를 들어 [Tasks 확장](../../../extensions/tasks/overview.md)을 사용하면 서버가 오래 걸리는 요청에 대해 지속성 있는 핸들을 반환할 수 있으므로, 클라이언트는 상태를 폴링하고 나중에 결과를 가져올 수 있습니다.

#### 알림

프로토콜은 서버와 클라이언트 사이의 동적 업데이트를 위해 실시간 알림을 지원합니다. 예를 들어 서버에서 사용 가능한 도구가 바뀌면(새 기능이 제공되거나 기존 도구가 수정되는 경우 등), 서버는 도구 업데이트 알림을 보내 연결된 클라이언트에 변경 사항을 알릴 수 있습니다. 알림은 JSON-RPC 2.0 알림 메시지로 전송되며 응답을 기대하지 않습니다. 변경 알림은 명시적으로 신청해야 합니다. 클라이언트가 받고 싶은 알림 유형을 지정해 수명이 긴 [`subscriptions/listen`](../../../specification/2026-07-28/basic/patterns/subscriptions.md) 스트림을 열면, 서버는 그 스트림으로 일치하는 알림을 전달합니다.

## 예제

### 데이터 계층

이 절에서는 데이터 계층 프로토콜에 초점을 맞춰 MCP 클라이언트와 서버의 상호작용을 단계별로 살펴봅니다. JSON-RPC 2.0 메시지를 사용해 탐색, 도구 작업, 알림을 보여 줍니다.

#### 1. 탐색

[무상태성과 탐색](#statelessness-and-discovery) 절에서 설명한 것처럼, 모든 MCP 요청은 `_meta` 필드에 프로토콜 버전과 클라이언트 지원 기능을 담으며, 클라이언트는 여기에 자신의 신원도 포함하는 것이 좋습니다. 다른 요청을 보내기 전에 서버가 무엇을 지원하는지 알고 싶은 클라이언트는 모든 서버가 구현해야 하는 `server/discover` 요청을 보냅니다. 탐색 응답은 보통 캐시할 수 있으므로, 재사용하면 요청마다 탐색 과정을 수행할 필요가 없습니다.

=== "Discover Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 1,
      "method": "server/discover",
      "params": {
        "_meta": {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": {
            "name": "example-client",
            "version": "1.0.0"
          },
          "io.modelcontextprotocol/clientCapabilities": {
            "elicitation": {}
          }
        }
      }
    }
    ```

=== "Discover Response"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 1,
      "result": {
        "resultType": "complete",
        "supportedVersions": ["2026-07-28"],
        "capabilities": {
          "tools": {
            "listChanged": true
          },
          "resources": {}
        },
        "_meta": {
          "io.modelcontextprotocol/serverInfo": {
            "name": "example-server",
            "version": "1.0.0"
          }
        },
        "ttlMs": 3600000,
        "cacheScope": "public"
      }
    }
    ```

#### 탐색 교환 이해하기

`_meta` 필드와 탐색 응답은 함께 여러 목적을 수행합니다.

1. **프로토콜 버전 선택**: `io.modelcontextprotocol/protocolVersion` 필드는 클라이언트가 이 요청에서 사용하는 버전을 선언하고, 응답의 `supportedVersions`는 서버가 받아들이는 버전을 나열합니다. 서버가 요청된 버전을 지원하지 않으면 지원하는 버전을 나열한 `UnsupportedProtocolVersionError`로 요청을 거부하고, 클라이언트는 서로 지원하는 버전으로 다시 시도합니다.

2. **지원 기능 탐색**: 클라이언트는 모든 요청에서 `io.modelcontextprotocol/clientCapabilities`에 자신의 지원 기능을 선언하고, 서버는 `server/discover`에서 자신의 `capabilities` 객체를 반환합니다. 이를 통해 각 당사자는 상대가 어떤 [프리미티브](#primitives)를 처리할 수 있는지(도구, 리소스, 프롬프트)와 변경 [알림](#notifications)을 사용할 수 있는지를 알 수 있으므로, 지원되지 않는 작업을 시도하지 않습니다.

3. **신원 교환**: 요청의 `_meta`에 있는 `io.modelcontextprotocol/clientInfo` 필드와 결과의 `_meta`에 있는 `io.modelcontextprotocol/serverInfo` 필드는 표시, 로깅, 디버깅에 쓸 식별 정보와 버전 정보를 제공합니다.

이 예제에서 주고받는 메시지는 MCP 지원 기능을 선언하는 방법을 보여 줍니다.

**클라이언트 지원 기능**:

- `"elicitation": {}` - 클라이언트는 서버가 요청할 때 사용자에게서 추가 입력을 받을 수 있다고 선언합니다

**서버 지원 기능**:

- `"tools": {"listChanged": true}` - 서버는 도구 프리미티브를 지원하며 [`subscriptions/listen`](../../../specification/2026-07-28/basic/patterns/subscriptions.md)의 `toolsListChanged` 필터를 처리할 수 있습니다. 이 필터를 요청하는 클라이언트는 도구 목록이 바뀔 때 `notifications/tools/list_changed`를 받습니다.
- `"resources": {}` - 서버는 리소스 프리미티브도 지원합니다(`resources/list`와 `resources/read` 메서드를 처리할 수 있습니다)

`server/discover` 호출은 선택 사항입니다. 모든 요청이 같은 `_meta` 필드를 담으므로, 클라이언트는 어떤 요청이든 바로 보내고 버전 오류가 돌아오면 그때 처리해도 됩니다. 탐색은 서버의 신원, 지원 기능, 지원 버전을 한 번의 요청으로 가져오는 편리한 방법입니다.

#### AI 애플리케이션에서의 동작 방식

AI 애플리케이션의 MCP 클라이언트 관리자는 설정된 서버에 연결하고, 탐색한 지원 기능을 나중에 사용할 수 있도록 저장합니다. 애플리케이션은 이 정보를 사용해 어떤 서버가 특정 종류의 기능(도구, 리소스, 프롬프트)을 제공할 수 있는지, 실시간 업데이트를 지원하는지를 판단합니다. Python SDK에서는 클라이언트가 연결하는 동안 탐색이 이루어집니다. 그 결과는 이후 클라이언트 객체에서 사용할 수 있습니다.

```python title="Pseudo-code for AI application discovery"
# Pseudo Code
async with Client(stdio_client(server_config)) as client:
    if client.server_capabilities.tools:
        app.register_mcp_server(client, supports_tools=True)
    app.set_server_ready(client)
```

#### 2. 도구 탐색(프리미티브)

클라이언트는 `tools/list` 요청을 보내 사용 가능한 도구를 탐색할 수 있습니다. 이 요청은 MCP 도구 탐색 메커니즘의 기본입니다. 클라이언트는 도구를 사용하기 전에 서버에서 어떤 도구를 사용할 수 있는지 파악할 수 있습니다.

=== "Tools List Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 2,
      "method": "tools/list",
      "params": {
        "_meta": {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": {
            "name": "example-client",
            "version": "1.0.0"
          },
          "io.modelcontextprotocol/clientCapabilities": {
            "elicitation": {}
          }
        }
      }
    }
    ```

=== "Tools List Response"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 2,
      "result": {
        "resultType": "complete",
        "tools": [
          {
            "name": "calculator_arithmetic",
            "title": "Calculator",
            "description": "Perform mathematical calculations including basic arithmetic, trigonometric functions, and algebraic operations",
            "inputSchema": {
              "type": "object",
              "properties": {
                "expression": {
                  "type": "string",
                  "description": "Mathematical expression to evaluate (e.g., '2 + 3 * 4', 'sin(30)', 'sqrt(16)')"
                }
              },
              "required": ["expression"]
            }
          },
          {
            "name": "weather_current",
            "title": "Weather Information",
            "description": "Get current weather information for any location worldwide",
            "inputSchema": {
              "type": "object",
              "properties": {
                "location": {
                  "type": "string",
                  "description": "City name, address, or coordinates (latitude,longitude)"
                },
                "units": {
                  "type": "string",
                  "enum": ["metric", "imperial", "kelvin"],
                  "description": "Temperature units to use in response",
                  "default": "metric"
                }
              },
              "required": ["location"]
            }
          }
        ],
        "ttlMs": 300000,
        "cacheScope": "public",
        "_meta": {
          "io.modelcontextprotocol/serverInfo": {
            "name": "example-server",
            "version": "1.0.0"
          }
        }
      }
    }
    ```

#### 도구 탐색 요청 이해하기

`tools/list` 요청에는 모든 MCP 요청에 포함되는 표준 `_meta` 필드 외에 다른 매개변수가 필요하지 않습니다. [페이지네이션](../../../specification/2026-07-28/server/utilities/pagination.md)을 위한 선택적 `cursor` 매개변수도 받지만, 위 예제에서는 생략했습니다.

#### 도구 탐색 응답 이해하기

응답에는 사용 가능한 각 도구의 포괄적인 메타데이터를 제공하는 `tools` 배열이 들어 있습니다. 이러한 배열 기반 구조 덕분에 서버는 서로 다른 기능 사이의 경계를 명확히 유지하면서 여러 도구를 동시에 노출할 수 있습니다.

응답의 각 도구 객체에는 다음과 같은 주요 필드가 있습니다.

- **`name`**: 서버의 네임스페이스 안에서 도구를 식별하는 고유한 식별자입니다. 도구 실행의 기본 키로 사용되며 명확한 이름 규칙을 따르는 것이 좋습니다(예: 단순히 `calculate`보다는 `calculator_arithmetic`)
- **`title`**: 클라이언트가 사용자에게 보여 줄 수 있는, 사람이 읽기 쉬운 도구의 표시 이름입니다
- **`description`**: 도구가 하는 일과 사용할 시점에 대한 자세한 설명입니다
- **`inputSchema`**: 기대하는 입력 매개변수를 정의하는 JSON Schema로, 타입 유효성 검사를 가능하게 하고 필수 매개변수와 선택적 매개변수를 명확히 문서화합니다

결과에는 `"resultType": "complete"`가 표시되며 캐시 관련 필드 두 개가 들어 있습니다. `ttlMs`는 밀리초 단위의 신선도 힌트이므로 이 도구 목록은 5분 동안 캐시할 수 있습니다. `cacheScope`는 누가 응답을 재사용할 수 있는지를 나타냅니다. 전체 규칙은 명세의 [캐싱 유틸리티](../../../specification/2026-07-28/server/utilities/caching.md)에 정의되어 있습니다.

#### AI 애플리케이션에서의 동작 방식

AI 애플리케이션은 연결된 모든 MCP 서버에서 사용 가능한 도구를 가져와 언어 모델이 접근할 수 있는 통합 도구 레지스트리로 결합합니다. 이를 통해 LLM은 자신이 수행할 수 있는 작업을 이해하고, 대화 중에 적절한 도구 호출을 자동으로 생성합니다.

```python title="Pseudo-code for AI application tool discovery"
# Pseudo-code using MCP Python SDK patterns
available_tools = []
for client in app.mcp_clients():
    tools_response = await client.list_tools()
    available_tools.extend(tools_response.tools)
conversation.register_available_tools(available_tools)
```

여러 서버를 통합하는 클라이언트는 모든 도구를 미리 불러오는 대신 [점진적 도구 탐색](../develop/clients/client-best-practices.md#progressive-tool-discovery)을 사용할 수 있습니다.

#### 3. 도구 실행(프리미티브)

이제 클라이언트는 `tools/call` 메서드를 사용해 도구를 실행할 수 있습니다. 이는 MCP 프리미티브가 실제로 어떻게 사용되는지를 보여 줍니다. 사용 가능한 도구를 탐색한 뒤, 클라이언트는 적절한 인수로 도구를 호출할 수 있습니다.

#### 도구 실행 요청 이해하기

`tools/call` 요청은 타입 안전성과 클라이언트와 서버 간의 명확한 통신을 보장하는 구조화된 형식을 따릅니다. 단순화한 이름이 아니라 탐색 응답에 있는 정확한 도구 이름(`weather_current`)을 사용한다는 점에 유의하세요.

=== "Tool Call Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 3,
      "method": "tools/call",
      "params": {
        "name": "weather_current",
        "arguments": {
          "location": "San Francisco",
          "units": "imperial"
        },
        "_meta": {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": {
            "name": "example-client",
            "version": "1.0.0"
          },
          "io.modelcontextprotocol/clientCapabilities": {
            "elicitation": {}
          }
        }
      }
    }
    ```

=== "Tool Call Response"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 3,
      "result": {
        "resultType": "complete",
        "content": [
          {
            "type": "text",
            "text": "Current weather in San Francisco: 68°F, partly cloudy with light winds from the west at 8 mph. Humidity: 65%"
          }
        ],
        "_meta": {
          "io.modelcontextprotocol/serverInfo": {
            "name": "example-server",
            "version": "1.0.0"
          }
        }
      }
    }
    ```

#### 도구 실행의 핵심 요소

요청 구조에는 다음과 같은 중요한 구성 요소가 포함됩니다.

1. **`name`**: 탐색 응답에 있는 도구 이름(`weather_current`)과 정확히 일치해야 합니다. 이를 통해 서버는 실행할 도구를 올바르게 식별할 수 있습니다.

2. **`arguments`**: 도구의 `inputSchema`에 정의된 입력 매개변수를 담습니다. 이 예제에서는 다음과 같습니다.
    - `location`: "San Francisco"(필수 매개변수)
    - `units`: "imperial"(선택적 매개변수, 지정하지 않으면 기본값은 "metric")

3. **`_meta`**: 표준 요청별 필드를 담습니다. 모든 MCP 요청에 반드시 포함해야 하는 프로토콜 버전과 클라이언트 지원 기능, 그리고 클라이언트가 그렇게 하지 않도록 설정된 경우가 아니라면 포함하는 것이 좋은 클라이언트의 신원입니다.

4. **JSON-RPC 구조**: 요청과 응답을 서로 연관시키기 위해 고유한 `id`를 가진 표준 JSON-RPC 2.0 형식을 사용합니다.

#### 도구 실행 응답 이해하기

응답은 MCP의 유연한 콘텐츠 시스템을 보여 줍니다.

1. **`content` 배열**: 도구 응답은 콘텐츠 객체의 배열을 반환하므로 풍부한 다중 형식 응답(텍스트, 이미지, 리소스 등)이 가능합니다

2. **콘텐츠 타입**: 각 콘텐츠 객체에는 `type` 필드가 있습니다. 이 예제에서 `"type": "text"`는 [텍스트 콘텐츠](../../../specification/2026-07-28/server/tools.md#text-content)를 나타냅니다. 도구 결과에는 [이미지](../../../specification/2026-07-28/server/tools.md#image-content)(`image`), [오디오](../../../specification/2026-07-28/server/tools.md#audio-content)(`audio`), [리소스 링크](../../../specification/2026-07-28/server/tools.md#resource-links)(`resource_link`), [임베드된 리소스](../../../specification/2026-07-28/server/tools.md#embedded-resources)(`resource`)도 포함될 수 있습니다. 모든 모델이 이 타입을 전부 받아들이는 것은 아니므로, 클라이언트는 모델이 지원하지 않는 콘텐츠를 처리해야 할 수도 있습니다.

3. **구조화된 콘텐츠**(선택 사항): 도구는 결과의 `structuredContent` 필드에 JSON 값으로 [구조화된 콘텐츠](../../../specification/2026-07-28/server/tools.md#structured-content)를 반환할 수도 있습니다. 이 예제의 도구는 텍스트만 반환합니다.

이러한 실행 패턴을 통해 AI 애플리케이션은 서버 기능을 동적으로 호출하고, 언어 모델과의 대화에 통합할 수 있는 구조화된 응답을 받을 수 있습니다.

#### AI 애플리케이션에서의 동작 방식

대화 중에 언어 모델이 도구를 사용하기로 결정하면, AI 애플리케이션은 도구 호출을 가로채 적절한 MCP 서버로 라우팅하고 실행한 뒤, 결과를 대화 흐름의 일부로 LLM에 반환합니다. 이를 통해 LLM은 실시간 데이터에 접근하고 외부 세계에서 작업을 수행할 수 있습니다.

```python
# Pseudo-code for AI application tool execution
async def handle_tool_call(conversation, tool_name, arguments):
    client = app.find_mcp_client_for_tool(tool_name)
    result = await client.call_tool(tool_name, arguments)
    conversation.add_tool_result(result.content)
```

#### 4. 실시간 업데이트(알림)

MCP는 실시간 알림을 지원하므로, 서버는 클라이언트가 폴링하지 않아도 변경 사항을 알릴 수 있습니다. 여기서는 클라이언트의 동기화와 반응성을 유지하는 핵심 기능인 알림 시스템을 보여 줍니다.

#### 변경 사항 구독하기

변경 알림은 명시적으로 신청해야 합니다. 알림을 받으려면 클라이언트가 원하는 이벤트 유형을 지정한 `notifications` 필터와 함께 [`subscriptions/listen`](../../../specification/2026-07-28/basic/patterns/subscriptions.md) 요청을 보내 수명이 긴 알림 스트림을 엽니다. 여기서 클라이언트는 도구 목록 변경을 요청합니다.

```json title="Listen Request"
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "subscriptions/listen",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    },
    "notifications": {
      "toolsListChanged": true
    }
  }
}
```

모든 클라이언트 요청은 `_meta`에 `io.modelcontextprotocol/protocolVersion`과 `io.modelcontextprotocol/clientCapabilities` 필드를, 그리고 보통 `io.modelcontextprotocol/clientInfo`도 담으므로, 서버는 연결 상태에 의존하지 않고 클라이언트를 식별할 수 있습니다.

서버는 `notifications/subscriptions/acknowledged`로 구독을 확인합니다. 이는 `_meta`에 해당 구독의 ID를 담은 첫 번째 메시지이며, 서버는 이보다 먼저 그 구독에 대한 다른 알림을 보내지 않습니다. 이 메시지의 `notifications` 필드는 요청된 필터 중 서버가 처리하기로 동의한 부분을 나타내며, 지원되지 않는 알림 유형은 생략됩니다.

```json title="Acknowledgment"
{
  "jsonrpc": "2.0",
  "method": "notifications/subscriptions/acknowledged",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 4
    },
    "notifications": {
      "toolsListChanged": true
    }
  }
}
```

#### 도구 목록 변경 알림 이해하기

확인 이후 서버에서 사용 가능한 도구가 바뀌면(예: 새 기능이 제공되거나, 기존 도구가 수정되거나, 도구를 일시적으로 사용할 수 없게 되는 경우), 서버는 그 스트림으로 알림을 전달합니다.

```json title="Notification"
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 4
    }
  }
}
```

#### MCP 알림의 주요 특징

1. **응답 불필요**: 알림에는 `id` 필드가 없다는 점에 주목하세요. 이는 응답을 기대하지도 보내지도 않는 JSON-RPC 2.0 알림의 의미를 따른 것입니다.

2. **신청 기반**: 이 알림은 `subscriptions/listen` 필터에서 `"toolsListChanged": true`를 요청한 클라이언트에만 전송되며, 도구 지원 기능에 `"listChanged": true`를 선언한 서버에서만 사용할 수 있습니다(1단계 참고).

3. **구독 ID 표시**: 스트림의 모든 알림은 `_meta`에 `io.modelcontextprotocol/subscriptionId`를 담습니다. 그 값은 스트림을 연 `subscriptions/listen` 요청의 JSON-RPC ID(이 예제에서는 `4`)이므로, 클라이언트는 각 알림을 그 알림을 발생시킨 구독과 연관시킬 수 있습니다.

4. **이벤트 기반**: 서버는 내부 상태 변화에 따라 알림을 보낼 시점을 결정하므로, MCP 연결은 동적이고 반응성이 좋습니다.

5. **최선형(best effort) 전달**: 모든 알림이 전송되거나 수신된다는 보장은 없으며, 특히 트랜스포트가 다시 연결될 때 그렇습니다. 클라이언트는 결과의 신선도를 유지하기 위해 폴링도 함께 사용하는 것이 좋습니다.

#### 알림에 대한 클라이언트의 반응

이 알림을 받으면 클라이언트는 보통 갱신된 도구 목록을 요청합니다. 이렇게 만들어지는 갱신 주기를 통해 클라이언트는 사용 가능한 도구를 항상 최신 상태로 파악합니다.

```json title="Request"
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

#### 알림이 중요한 이유

이 알림 시스템은 다음과 같은 이유로 중요합니다.

1. **동적 환경**: 도구는 서버 상태, 외부 의존성, 사용자 권한에 따라 생기거나 사라질 수 있습니다
2. **효율성**: 업데이트가 발생하면 클라이언트에 알려 주므로 폴링 빈도를 줄일 수 있습니다
3. **일관성**: 클라이언트가 사용 가능한 서버 지원 기능을 최신 상태로 파악하도록 돕습니다
4. **실시간 협업**: 변화하는 컨텍스트에 적응할 수 있는 반응성 좋은 AI 애플리케이션을 가능하게 합니다

이 알림 패턴은 도구를 넘어 다른 MCP 프리미티브에도 적용되어, 클라이언트와 서버 사이의 포괄적인 실시간 동기화를 가능하게 합니다.

#### AI 애플리케이션에서의 동작 방식

AI 애플리케이션은 관심 있는 변경 사항에 대한 알림 스트림을 열어 둡니다. 알림이 도착하면 즉시 도구 레지스트리를 갱신하고 LLM이 사용할 수 있는 기능을 업데이트합니다. 이를 통해 진행 중인 대화는 항상 가장 최신의 도구 집합에 접근할 수 있고, LLM은 새 기능이 제공되는 대로 동적으로 적응할 수 있습니다.

```python
# Pseudo-code for AI application notification handling
async def follow_tool_changes(client):
    async with client.listen(tools_list_changed=True) as sub:
        async for _event in sub:
            tools_response = await client.list_tools()
            app.update_available_tools(client, tools_response.tools)
            if app.conversation.is_active():
                app.conversation.notify_llm_of_new_capabilities()
```
