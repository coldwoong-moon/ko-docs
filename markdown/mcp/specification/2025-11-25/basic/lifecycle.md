<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 수명 주기

Model Context Protocol(MCP)은 올바른 지원 기능 협상과 상태 관리를 보장하는 클라이언트-서버 연결의 엄격한 수명 주기를 정의합니다.

1. **초기화**: 지원 기능 협상과 프로토콜 버전 합의
2. **운영**: 일반적인 프로토콜 통신
3. **종료**: 연결의 정상 종료

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: Initialization Phase
    activate Client
    Client->>+Server: initialize request
    Server-->>Client: initialize response
    Client--)Server: initialized notification

    Note over Client,Server: Operation Phase
    rect rgb(200, 220, 250)
        note over Client,Server: Normal protocol operations
    end

    Note over Client,Server: Shutdown
    Client--)-Server: Disconnect
    deactivate Server
    Note over Client,Server: Connection closed
```

## 수명 주기 단계

### 초기화

초기화 단계는 반드시 클라이언트와 서버 사이의 첫 번째 상호작용이어야 합니다(**MUST**). 이 단계에서 클라이언트와 서버는 다음을 수행합니다.

- 프로토콜 버전 호환성을 확인합니다
- 지원 기능을 교환하고 협상합니다
- 구현 세부 정보를 공유합니다

클라이언트는 다음을 담은 `initialize` 요청을 보내 반드시 이 단계를 시작해야 합니다(**MUST**).

- 지원하는 프로토콜 버전
- 클라이언트 지원 기능
- 클라이언트 구현 정보

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-11-25",
    "capabilities": {
      "roots": {
        "listChanged": true
      },
      "sampling": {},
      "elicitation": {
        "form": {},
        "url": {}
      },
      "tasks": {
        "requests": {
          "elicitation": {
            "create": {}
          },
          "sampling": {
            "createMessage": {}
          }
        }
      }
    },
    "clientInfo": {
      "name": "ExampleClient",
      "title": "Example Client Display Name",
      "version": "1.0.0",
      "description": "An example MCP client application",
      "icons": [
        {
          "src": "https://example.com/icon.png",
          "mimeType": "image/png",
          "sizes": ["48x48"]
        }
      ],
      "websiteUrl": "https://example.com"
    }
  }
}
```

서버는 반드시 자신의 지원 기능과 정보로 응답해야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-11-25",
    "capabilities": {
      "logging": {},
      "prompts": {
        "listChanged": true
      },
      "resources": {
        "subscribe": true,
        "listChanged": true
      },
      "tools": {
        "listChanged": true
      },
      "tasks": {
        "list": {},
        "cancel": {},
        "requests": {
          "tools": {
            "call": {}
          }
        }
      }
    },
    "serverInfo": {
      "name": "ExampleServer",
      "title": "Example Server Display Name",
      "version": "1.0.0",
      "description": "An example MCP server providing tools and resources",
      "icons": [
        {
          "src": "https://example.com/server-icon.svg",
          "mimeType": "image/svg+xml",
          "sizes": ["any"]
        }
      ],
      "websiteUrl": "https://example.com/server"
    },
    "instructions": "Optional instructions for the client"
  }
}
```

초기화에 성공하면 클라이언트는 일반 작업을 시작할 준비가 되었음을 나타내기 위해 반드시 `initialized` 알림을 보내야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

- 클라이언트는 서버가 `initialize` 요청에 응답하기 전에 [핑](utilities/ping.md) 외의 요청을 보내지 않는 것이 좋습니다(**SHOULD NOT**).
- 서버는 `initialized` 알림을 받기 전에 [핑](utilities/ping.md)과 [로깅](../server/utilities/logging.md) 외의 요청을 보내지 않는 것이 좋습니다(**SHOULD NOT**).

#### 버전 협상

`initialize` 요청에서 클라이언트는 자신이 지원하는 프로토콜 버전을 반드시 보내야 합니다(**MUST**). 이 버전은 클라이언트가 지원하는 *최신* 버전인 것이 좋습니다(**SHOULD**).

서버가 요청된 프로토콜 버전을 지원하면 반드시 같은 버전으로 응답해야 합니다(**MUST**). 그렇지 않으면 서버는 반드시 자신이 지원하는 다른 프로토콜 버전으로 응답해야 합니다(**MUST**). 이 버전은 서버가 지원하는 *최신* 버전인 것이 좋습니다(**SHOULD**).

클라이언트가 서버 응답의 버전을 지원하지 않으면 연결을 끊는 것이 좋습니다(**SHOULD**).

!!! note "Note"

    HTTP를 사용하는 경우 클라이언트는 MCP 서버에 대한 이후의 모든 요청에 `MCP-Protocol-Version: <protocol-version>` HTTP 헤더를 반드시 포함해야 합니다(**MUST**). 자세한 내용은 [트랜스포트의 프로토콜 버전 헤더 섹션](transports.md#protocol-version-header)을 참고하세요.

#### 지원 기능 협상

클라이언트와 서버의 지원 기능은 세션 동안 어떤 선택적 프로토콜 기능을 사용할 수 있는지 정합니다.

주요 지원 기능은 다음과 같습니다.

| 분류 | 지원 기능 | 설명 |
| --- | --- | --- |
| 클라이언트 | `roots` | 파일 시스템 [루트](../client/roots.md)를 제공하는 기능 |
| 클라이언트 | `sampling` | LLM [샘플링](../client/sampling.md) 요청 지원 |
| 클라이언트 | `elicitation` | 서버의 [사용자 입력 요청(elicitation)](../client/elicitation.md) 지원 |
| 클라이언트 | `tasks` | [작업 증강](utilities/tasks.md) 클라이언트 요청 지원 |
| 클라이언트 | `experimental` | 비표준 실험적 기능 지원에 대한 설명 |
| 서버 | `prompts` | [프롬프트 템플릿](../server/prompts.md) 제공 |
| 서버 | `resources` | 읽을 수 있는 [리소스](../server/resources.md) 제공 |
| 서버 | `tools` | 호출할 수 있는 [도구](../server/tools.md) 노출 |
| 서버 | `logging` | 구조화된 [로그 메시지](../server/utilities/logging.md) 출력 |
| 서버 | `completions` | 인수 [자동 완성](../server/utilities/completion.md) 지원 |
| 서버 | `tasks` | [작업 증강](utilities/tasks.md) 서버 요청 지원 |
| 서버 | `experimental` | 비표준 실험적 기능 지원에 대한 설명 |

지원 기능 객체는 다음과 같은 하위 지원 기능을 설명할 수 있습니다.

- `listChanged`: 목록 변경 알림 지원(프롬프트, 리소스, 도구)
- `subscribe`: 개별 항목의 변경 구독 지원(리소스만)

### 운영

운영 단계에서 클라이언트와 서버는 협상된 지원 기능에 따라 메시지를 교환합니다.

양쪽 모두 반드시 다음을 따라야 합니다(**MUST**).

- 협상된 프로토콜 버전을 준수합니다
- 성공적으로 협상된 지원 기능만 사용합니다

### 종료

종료 단계에서는 한쪽(보통 클라이언트)이 프로토콜 연결을 깔끔하게 종료합니다. 특정한 종료 메시지는 정의되어 있지 않습니다. 대신 기반 트랜스포트 메커니즘을 사용해 연결 종료를 알리는 것이 좋습니다.

#### stdio

stdio [트랜스포트](transports.md)의 경우 클라이언트는 다음과 같이 종료를 시작하는 것이 좋습니다(**SHOULD**).

1. 먼저 자식 프로세스(서버)로의 입력 스트림을 닫습니다
2. 서버가 종료되기를 기다리고, 합리적인 시간 안에 서버가 종료되지 않으면 `SIGTERM`을 보냅니다
3. `SIGTERM` 후 합리적인 시간 안에 서버가 종료되지 않으면 `SIGKILL`을 보냅니다

서버는 클라이언트로의 출력 스트림을 닫고 종료해 종료를 시작할 수 있습니다(**MAY**).

#### HTTP

HTTP [트랜스포트](transports.md)의 경우 연관된 HTTP 연결을 닫는 것으로 종료를 나타냅니다.

## 타임아웃

구현은 연결 중단과 리소스 고갈을 방지하기 위해 보내는 모든 요청에 타임아웃을 설정하는 것이 좋습니다(**SHOULD**). 요청이 타임아웃 기간 안에 성공 응답이나 오류 응답을 받지 못하면, 발신자는 해당 요청에 대한 [취소 알림](utilities/cancellation.md)을 보내고 응답 대기를 중단하는 것이 좋습니다(**SHOULD**).

SDK와 그 밖의 미들웨어는 요청별로 이러한 타임아웃을 설정할 수 있게 하는 것이 좋습니다(**SHOULD**).

구현은 요청에 해당하는 [진행 상황 알림](utilities/progress.md)을 받으면 타임아웃 시계를 재설정하기로 선택할 수 있습니다(**MAY**). 실제로 작업이 진행 중임을 의미하기 때문입니다. 하지만 구현은 오동작하는 클라이언트나 서버의 영향을 제한하기 위해 진행 상황 알림과 관계없이 항상 최대 타임아웃을 강제하는 것이 좋습니다(**SHOULD**).

## 오류 처리

구현은 다음 오류 사례를 처리할 준비가 되어 있는 것이 좋습니다(**SHOULD**).

- 프로토콜 버전 불일치
- 필수 지원 기능 협상 실패
- 요청 [타임아웃](#timeouts)

초기화 오류의 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32602,
    "message": "Unsupported protocol version",
    "data": {
      "supported": ["2024-11-05"],
      "requested": "1.0.0"
    }
  }
}
```
