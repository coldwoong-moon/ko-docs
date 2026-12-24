<!-- 원문: https://modelcontextprotocol.io/specification/2025-03-26/server/tools | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 도구

Model Context Protocol(MCP)을 사용하면 서버가 언어 모델이 호출할 수 있는 도구를 노출할 수 있습니다. 도구를 사용하면 모델이 데이터베이스 조회, API 호출, 계산 수행처럼 외부 시스템과 상호작용할 수 있습니다. 각 도구는 이름으로 고유하게 식별되며 스키마를 설명하는 메타데이터를 포함합니다.

## 사용자 상호작용 모델

MCP의 도구는 **모델이 제어**하도록 설계되었습니다. 즉 언어 모델이 맥락에 대한 이해와 사용자의 프롬프트를 기반으로 도구를 자동으로 탐색하고 호출할 수 있습니다.

하지만 구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 도구를 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

!!! warning "Warning"

    신뢰와 안전 및 보안을 위해, 도구 호출을 거부할 수 있는 사람이 항상 과정에 참여하는 것이 좋습니다(**SHOULD**).

    애플리케이션은 다음을 수행하는 것이 좋습니다(**SHOULD**).

    - 어떤 도구가 AI 모델에 노출되는지 명확히 보여 주는 UI를 제공합니다
    - 도구가 호출될 때 명확한 시각적 표시를 넣습니다
    - 사람이 과정에 참여하도록 작업에 대한 확인 프롬프트를 사용자에게 표시합니다

## 지원 기능

도구를 지원하는 서버는 `tools` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "tools": {
      "listChanged": true
    }
  }
}
```

`listChanged`는 사용 가능한 도구 목록이 변경될 때 서버가 알림을 내보내는지를 나타냅니다.

## 프로토콜 메시지

### 도구 목록 가져오기

사용 가능한 도구를 탐색하려면 클라이언트가 `tools/list` 요청을 보냅니다. 이 작업은 [페이지네이션](utilities/pagination.md)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {
    "cursor": "optional-cursor-value"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "get_weather",
        "description": "Get current weather information for a location",
        "inputSchema": {
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "City name or zip code"
            }
          },
          "required": ["location"]
        }
      }
    ],
    "nextCursor": "next-page-cursor"
  }
}
```

### 도구 호출하기

도구를 호출하려면 클라이언트가 `tools/call` 요청을 보냅니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "New York"
    }
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Current weather in New York:\nTemperature: 72°F\nConditions: Partly cloudy"
      }
    ],
    "isError": false
  }
}
```

### 목록 변경 알림

사용 가능한 도구 목록이 변경되면 `listChanged` 지원 기능을 선언한 서버는 알림을 보내는 것이 좋습니다(**SHOULD**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed"
}
```

## 메시지 흐름

```mermaid
sequenceDiagram
    participant LLM
    participant Client
    participant Server

    Note over Client,Server: Discovery
    Client->>Server: tools/list
    Server-->>Client: List of tools

    Note over Client,LLM: Tool Selection
    LLM->>Client: Select tool to use

    Note over Client,Server: Invocation
    Client->>Server: tools/call
    Server-->>Client: Tool result
    Client->>LLM: Process result

    Note over Client,Server: Updates
    Server--)Client: tools/list_changed
    Client->>Server: tools/list
    Server-->>Client: Updated tools
```

## 데이터 타입

### 도구

도구 정의에는 다음이 포함됩니다.

- `name`: 도구의 고유 식별자
- `description`: 사람이 읽을 수 있는 기능 설명
- `inputSchema`: 예상되는 매개변수를 정의하는 JSON 스키마
- `annotations`: 도구 동작을 설명하는 선택적 프로퍼티

!!! warning "Warning"

    신뢰와 안전 및 보안을 위해, 클라이언트는 신뢰할 수 있는 서버에서 온 것이 아니면 도구 어노테이션을 반드시 신뢰할 수 없는 것으로 간주해야 합니다(**MUST**).

### 도구 결과

도구 결과에는 서로 다른 타입의 여러 콘텐츠 항목이 포함될 수 있습니다.

#### 텍스트 콘텐츠

```json
{
  "type": "text",
  "text": "Tool result text"
}
```

#### 이미지 콘텐츠

```json
{
  "type": "image",
  "data": "base64-encoded-data",
  "mimeType": "image/png"
}
```

#### 오디오 콘텐츠

```json
{
  "type": "audio",
  "data": "base64-encoded-audio-data",
  "mimeType": "audio/wav"
}
```

#### 포함된 리소스

추가 컨텍스트나 데이터를 제공하기 위해, 나중에 클라이언트가 구독하거나 다시 가져올 수 있는 URI와 함께 [리소스](resources.md)를 포함할 수 있습니다(**MAY**).

```json
{
  "type": "resource",
  "resource": {
    "uri": "resource://example",
    "mimeType": "text/plain",
    "text": "Resource content"
  }
}
```

## 오류 처리

도구는 두 가지 오류 보고 메커니즘을 사용합니다.

1. **프로토콜 오류**: 다음과 같은 문제에 대한 표준 JSON-RPC 오류입니다.
    - 알 수 없는 도구
    - 유효하지 않은 인수
    - 서버 오류

2. **도구 실행 오류**: `isError: true`와 함께 도구 결과로 보고됩니다.
    - API 실패
    - 유효하지 않은 입력 데이터
    - 비즈니스 로직 오류

프로토콜 오류의 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32602,
    "message": "Unknown tool: invalid_tool_name"
  }
}
```

도구 실행 오류의 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Failed to fetch weather data: API rate limit exceeded"
      }
    ],
    "isError": true
  }
}
```

## 보안 고려 사항

1. 서버는 반드시 다음을 수행해야 합니다(**MUST**).
    - 모든 도구 입력의 유효성을 검사합니다
    - 적절한 접근 제어를 구현합니다
    - 도구 호출의 속도를 제한합니다
    - 도구 출력을 정제합니다

2. 클라이언트는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 민감한 작업에 대해 사용자 확인을 요청합니다
    - 악의적이거나 우발적인 데이터 유출을 막기 위해 서버를 호출하기 전에 도구 입력을 사용자에게 보여 줍니다
    - LLM에 전달하기 전에 도구 결과의 유효성을 검사합니다
    - 도구 호출에 타임아웃을 구현합니다
    - 감사 목적으로 도구 사용을 로그에 기록합니다
