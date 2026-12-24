<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/client/sampling | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 샘플링

Model Context Protocol(MCP)은 서버가 클라이언트를 통해 언어 모델에 LLM 샘플링("완성" 또는 "생성")을 요청하는 표준화된 방법을 제공합니다. 이 흐름을 통해 클라이언트는 모델 접근, 선택, 권한에 대한 제어를 유지하고, 서버는 서버 API 키 없이도 AI 기능을 활용할 수 있습니다. 서버는 텍스트, 오디오, 이미지 기반 상호작용을 요청할 수 있으며, 선택적으로 MCP 서버의 컨텍스트를 프롬프트에 포함할 수 있습니다.

## 사용자 상호작용 모델

MCP의 샘플링은 다른 MCP 서버 기능 안에 LLM 호출이 *중첩되어* 발생할 수 있게 해 서버가 에이전트 동작을 구현할 수 있게 합니다.

구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 샘플링을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

!!! warning "Warning"

    신뢰와 안전 및 보안을 위해, 샘플링 요청을 거부할 수 있는 사람이 항상 과정에 참여하는 것이 좋습니다(**SHOULD**).

    애플리케이션은 다음을 수행하는 것이 좋습니다(**SHOULD**).

    - 샘플링 요청을 쉽고 직관적으로 검토할 수 있는 UI를 제공합니다
    - 사용자가 보내기 전에 프롬프트를 보고 편집할 수 있게 합니다
    - 전달하기 전에 생성된 응답을 검토할 수 있도록 표시합니다

## 샘플링의 도구

서버는 샘플링 요청에 `tools` 배열과 선택적 `toolChoice` 설정을 제공해 클라이언트의 LLM이 샘플링 중에 도구를 사용하도록 요청할 수 있습니다. 이를 통해 서버는 LLM이 도구를 호출하고, 결과를 받고, 대화를 계속하는 에이전트 동작을 모두 하나의 샘플링 요청 흐름 안에서 구현할 수 있습니다.

도구를 사용할 수 있는 샘플링 요청을 받으려면 클라이언트는 `sampling.tools` 지원 기능으로 도구 사용 지원을 반드시 선언해야 합니다(**MUST**). 서버는 `sampling.tools` 지원 기능으로 도구 사용 지원을 선언하지 않은 클라이언트에 도구를 사용할 수 있는 샘플링 요청을 보내서는 안 됩니다(**MUST NOT**).

## 지원 기능

샘플링을 지원하는 클라이언트는 [초기화](../basic/lifecycle.md#initialization) 중에 `sampling` 지원 기능을 반드시 선언해야 합니다(**MUST**).

**기본 샘플링:**

```json
{
  "capabilities": {
    "sampling": {}
  }
}
```

**도구 사용 지원:**

```json
{
  "capabilities": {
    "sampling": {
      "tools": {}
    }
  }
}
```

**컨텍스트 포함 지원(소프트 사용 중단됨):**

```json
{
  "capabilities": {
    "sampling": {
      "context": {}
    }
  }
}
```

!!! note "Note"

    `includeContext` 매개변수 값 `"thisServer"`와 `"allServers"`는 소프트 사용 중단되었습니다. 서버는 이 값들을 사용하지 않는 것이 좋으며(**SHOULD**)(예: 기본값이 `"none"`이므로 `includeContext`를 생략하면 됨), 클라이언트가 `sampling.context` 지원 기능을 선언하지 않았다면 사용하지 않는 것이 좋습니다(**SHOULD NOT**). 이 값들은 향후 명세 릴리스에서 제거될 수 있습니다.

## 프로토콜 메시지

### 메시지 생성하기

언어 모델 생성을 요청하려면 서버가 `sampling/createMessage` 요청을 보냅니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "What is the capital of France?"
        }
      }
    ],
    "modelPreferences": {
      "hints": [
        {
          "name": "claude-3-sonnet"
        }
      ],
      "intelligencePriority": 0.8,
      "speedPriority": 0.5
    },
    "systemPrompt": "You are a helpful assistant.",
    "maxTokens": 100
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "role": "assistant",
    "content": {
      "type": "text",
      "text": "The capital of France is Paris."
    },
    "model": "claude-3-sonnet-20240307",
    "stopReason": "endTurn"
  }
}
```

### 도구를 사용한 샘플링

다음 다이어그램은 여러 턴의 도구 루프를 포함해 도구를 사용한 샘플링의 전체 흐름을 보여 줍니다.

```mermaid
sequenceDiagram
    participant Server
    participant Client
    participant User
    participant LLM

    Note over Server,Client: Initial request with tools
    Server->>Client: sampling/createMessage<br/>(messages + tools)

    Note over Client,User: Human-in-the-loop review
    Client->>User: Present request for approval
    User-->>Client: Approve/modify

    Client->>LLM: Forward request with tools
    LLM-->>Client: Response with tool_use<br/>(stopReason: "toolUse")

    Client->>User: Present tool calls for review
    User-->>Client: Approve tool calls
    Client-->>Server: Return tool_use response

    Note over Server: Execute tool(s)
    Server->>Server: Run get_weather("Paris")<br/>Run get_weather("London")

    Note over Server,Client: Continue with tool results
    Server->>Client: sampling/createMessage<br/>(history + tool_results + tools)

    Client->>User: Present continuation
    User-->>Client: Approve

    Client->>LLM: Forward with tool results
    LLM-->>Client: Final text response<br/>(stopReason: "endTurn")

    Client->>User: Present response
    User-->>Client: Approve
    Client-->>Server: Return final response

    Note over Server: Server processes result<br/>(may continue conversation...)
```

도구 사용 기능이 있는 LLM 생성을 요청하려면 서버는 요청에 `tools`와 선택적으로 `toolChoice`를 포함합니다.

**요청(서버 -> 클라이언트):**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "What's the weather like in Paris and London?"
        }
      }
    ],
    "tools": [
      {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "inputSchema": {
          "type": "object",
          "properties": {
            "city": {
              "type": "string",
              "description": "City name"
            }
          },
          "required": ["city"]
        }
      }
    ],
    "toolChoice": {
      "mode": "auto"
    },
    "maxTokens": 1000
  }
}
```

**응답(클라이언트 -> 서버):**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "role": "assistant",
    "content": [
      {
        "type": "tool_use",
        "id": "call_abc123",
        "name": "get_weather",
        "input": {
          "city": "Paris"
        }
      },
      {
        "type": "tool_use",
        "id": "call_def456",
        "name": "get_weather",
        "input": {
          "city": "London"
        }
      }
    ],
    "model": "claude-3-sonnet-20240307",
    "stopReason": "toolUse"
  }
}
```

### 여러 턴의 도구 루프

LLM에서 도구 사용 요청을 받은 뒤 서버는 일반적으로 다음을 수행합니다.

1. 요청된 도구 사용을 실행합니다.
2. 도구 결과를 추가한 새 샘플링 요청을 보냅니다
3. LLM의 응답을 받습니다(새로운 도구 사용이 있을 수 있음)
4. 필요한 만큼 반복합니다(서버는 최대 반복 횟수를 제한할 수 있으며, 예를 들어 마지막 반복에서 최종 결과를 강제하기 위해 `toolChoice: {mode: "none"}`을 전달할 수 있음)

**도구 결과가 있는 후속 요청(서버 -> 클라이언트):**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "What's the weather like in Paris and London?"
        }
      },
      {
        "role": "assistant",
        "content": [
          {
            "type": "tool_use",
            "id": "call_abc123",
            "name": "get_weather",
            "input": { "city": "Paris" }
          },
          {
            "type": "tool_use",
            "id": "call_def456",
            "name": "get_weather",
            "input": { "city": "London" }
          }
        ]
      },
      {
        "role": "user",
        "content": [
          {
            "type": "tool_result",
            "toolUseId": "call_abc123",
            "content": [
              {
                "type": "text",
                "text": "Weather in Paris: 18°C, partly cloudy"
              }
            ]
          },
          {
            "type": "tool_result",
            "toolUseId": "call_def456",
            "content": [
              {
                "type": "text",
                "text": "Weather in London: 15°C, rainy"
              }
            ]
          }
        ]
      }
    ],
    "tools": [
      {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "inputSchema": {
          "type": "object",
          "properties": {
            "city": { "type": "string" }
          },
          "required": ["city"]
        }
      }
    ],
    "maxTokens": 1000
  }
}
```

**최종 응답(클라이언트 -> 서버):**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "role": "assistant",
    "content": {
      "type": "text",
      "text": "Based on the current weather data:\n\n- **Paris**: 18°C and partly cloudy - quite pleasant!\n- **London**: 15°C and rainy - you'll want an umbrella.\n\nParis has slightly warmer and drier conditions today."
    },
    "model": "claude-3-sonnet-20240307",
    "stopReason": "endTurn"
  }
}
```

## 메시지 콘텐츠 제약 조건

### 도구 결과 메시지

사용자 메시지에 도구 결과(type: "tool_result")가 있으면 반드시 도구 결과만 포함해야 합니다(**MUST**). 같은 메시지에 도구 결과를 다른 콘텐츠 타입(텍스트, 이미지, 오디오)과 섞는 것은 허용되지 않습니다.

이 제약 조건은 도구 결과에 전용 역할을 사용하는 제공자 API(예: OpenAI의 "tool" 역할, Gemini의 "function" 역할)와의 호환성을 보장합니다.

**유효함 - 단일 도구 결과:**

```json
{
  "role": "user",
  "content": {
    "type": "tool_result",
    "toolUseId": "call_123",
    "content": [{ "type": "text", "text": "Result data" }]
  }
}
```

**유효함 - 여러 도구 결과:**

```json
{
  "role": "user",
  "content": [
    {
      "type": "tool_result",
      "toolUseId": "call_123",
      "content": [{ "type": "text", "text": "Result 1" }]
    },
    {
      "type": "tool_result",
      "toolUseId": "call_456",
      "content": [{ "type": "text", "text": "Result 2" }]
    }
  ]
}
```

**유효하지 않음 - 혼합 콘텐츠:**

```json
{
  "role": "user",
  "content": [
    {
      "type": "text",
      "text": "Here are the results:"
    },
    {
      "type": "tool_result",
      "toolUseId": "call_123",
      "content": [{ "type": "text", "text": "Result data" }]
    }
  ]
}
```

### 도구 사용과 결과의 균형

샘플링에서 도구를 사용할 때 `ToolUseContent` 블록이 있는 모든 어시스턴트 메시지 다음에는, 다른 어떤 메시지보다 먼저 `ToolResultContent` 블록으로만 이루어진 사용자 메시지가 반드시 와야 합니다(**MUST**). 이때 각 도구 사용(예: `id: $id`)은 대응하는 도구 결과(`toolUseId: $id`)와 짝을 이룹니다.

이 요구 사항은 다음을 보장합니다.

- 대화를 계속하기 전에 도구 사용이 항상 해결됩니다
- 제공자 API가 여러 도구 사용을 동시에 처리하고 결과를 병렬로 가져올 수 있습니다
- 대화가 일관된 요청-응답 패턴을 유지합니다

**유효한 순서의 예:**

1. 사용자 메시지: "What's the weather like in Paris and London?"
2. 어시스턴트 메시지: `ToolUseContent`(`id: "call_abc123", name: "get_weather", input: {city: "Paris"}`) + `ToolUseContent`(`id: "call_def456", name: "get_weather", input: {city: "London"}`)
3. 사용자 메시지: `ToolResultContent`(`toolUseId: "call_abc123", content: "18°C, partly cloudy"`) + `ToolResultContent`(`toolUseId: "call_def456", content: "15°C, rainy"`)
4. 어시스턴트 메시지: 두 도시의 날씨를 비교하는 텍스트 응답

**유효하지 않은 순서 - 도구 결과 누락:**

1. 사용자 메시지: "What's the weather like in Paris and London?"
2. 어시스턴트 메시지: `ToolUseContent`(`id: "call_abc123", name: "get_weather", input: {city: "Paris"}`) + `ToolUseContent`(`id: "call_def456", name: "get_weather", input: {city: "London"}`)
3. 사용자 메시지: `ToolResultContent`(`toolUseId: "call_abc123", content: "18°C, partly cloudy"`) ← call_def456의 결과 누락
4. 어시스턴트 메시지: 텍스트 응답(유효하지 않음 - 모든 도구 사용이 해결되지 않음)

## API 간 호환성

샘플링 명세는 여러 LLM 제공자 API(Claude, OpenAI, Gemini 등)에서 동작하도록 설계되었습니다. 호환성을 위한 주요 설계 결정은 다음과 같습니다.

### 메시지 역할

MCP는 "user"와 "assistant"라는 두 가지 역할을 사용합니다.

도구 사용 요청은 CreateMessageResult에서 "assistant" 역할로 전송됩니다. 도구 결과는 메시지에서 "user" 역할로 다시 전송됩니다. 도구 결과가 있는 메시지는 다른 종류의 콘텐츠를 포함할 수 없습니다.

### 도구 선택 모드

`CreateMessageRequest.params.toolChoice`는 모델의 도구 사용 능력을 제어합니다.

- `{mode: "auto"}`: 모델이 도구 사용 여부를 결정합니다(기본값)
- `{mode: "required"}`: 모델은 완료하기 전에 반드시 하나 이상의 도구를 사용해야 합니다(MUST)
- `{mode: "none"}`: 모델은 도구를 사용해서는 안 됩니다(MUST NOT)

### 병렬 도구 사용

MCP는 모델이 여러 도구 사용 요청을 병렬로 하는 것을 허용합니다(`ToolUseContent` 배열을 반환함). 모든 주요 제공자 API가 이를 지원합니다.

- **Claude**: 병렬 도구 사용을 기본적으로 지원합니다
- **OpenAI**: 병렬 도구 호출을 지원합니다(`parallel_tool_calls: false`로 비활성화할 수 있음)
- **Gemini**: 병렬 함수 호출을 기본적으로 지원합니다

병렬 도구 사용 비활성화를 지원하는 제공자를 래핑하는 구현은 이를 확장으로 노출할 수 있지만(MAY), 핵심 MCP 명세의 일부는 아닙니다.

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Server
    participant Client
    participant User
    participant LLM

    Note over Server,Client: Server initiates sampling
    Server->>Client: sampling/createMessage

    Note over Client,User: Human-in-the-loop review
    Client->>User: Present request for approval
    User-->>Client: Review and approve/modify

    Note over Client,LLM: Model interaction
    Client->>LLM: Forward approved request
    LLM-->>Client: Return generation

    Note over Client,User: Response review
    Client->>User: Present response for approval
    User-->>Client: Review and approve/modify

    Note over Server,Client: Complete request
    Client-->>Server: Return approved response
```

## 데이터 타입

### 메시지

샘플링 메시지에는 다음이 포함될 수 있습니다.

#### 텍스트 콘텐츠

```json
{
  "type": "text",
  "text": "The message content"
}
```

#### 이미지 콘텐츠

```json
{
  "type": "image",
  "data": "base64-encoded-image-data",
  "mimeType": "image/jpeg"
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

### 모델 기본 설정

서버와 클라이언트가 서로 다른 모델을 제공하는 다른 AI 제공자를 사용할 수 있으므로, MCP의 모델 선택에는 신중한 추상화가 필요합니다. 클라이언트가 정확히 그 모델에 접근할 수 없거나 다른 제공자의 동등한 모델을 선호할 수 있으므로 서버는 단순히 이름으로 특정 모델을 요청할 수 없습니다.

이를 해결하기 위해 MCP는 추상적인 능력 우선순위와 선택적 모델 힌트를 결합한 기본 설정 시스템을 구현합니다.

#### 능력 우선순위

서버는 정규화된 세 가지 우선순위 값(0-1)으로 필요를 표현합니다.

- `costPriority`: 비용 최소화가 얼마나 중요한가? 값이 클수록 더 저렴한 모델을 선호합니다.
- `speedPriority`: 낮은 지연 시간이 얼마나 중요한가? 값이 클수록 더 빠른 모델을 선호합니다.
- `intelligencePriority`: 고급 능력이 얼마나 중요한가? 값이 클수록 더 능력 있는 모델을 선호합니다.

#### 모델 힌트

우선순위는 특성을 기반으로 모델을 선택하는 데 도움이 되지만, `hints`를 사용하면 서버가 특정 모델이나 모델 제품군을 제안할 수 있습니다.

- 힌트는 모델 이름과 유연하게 일치할 수 있는 부분 문자열로 취급됩니다
- 여러 힌트는 선호 순서대로 평가됩니다
- 클라이언트는 힌트를 다른 제공자의 동등한 모델에 대응시킬 수 있습니다(**MAY**)
- 힌트는 권고 사항이며, 최종 모델 선택은 클라이언트가 합니다

예를 들면 다음과 같습니다.

```json
{
  "hints": [
    { "name": "claude-3-sonnet" }, // Prefer Sonnet-class models
    { "name": "claude" } // Fall back to any Claude model
  ],
  "costPriority": 0.3, // Cost is less important
  "speedPriority": 0.8, // Speed is very important
  "intelligencePriority": 0.5 // Moderate capability needs
}
```

클라이언트는 이러한 기본 설정을 처리해 사용 가능한 옵션에서 적절한 모델을 선택합니다. 예를 들어 클라이언트가 Claude 모델에는 접근할 수 없지만 Gemini가 있다면, 비슷한 능력을 기준으로 sonnet 힌트를 `gemini-1.5-pro`에 대응시킬 수 있습니다.

## 오류 처리

클라이언트는 일반적인 실패 사례에 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 사용자가 샘플링 요청을 거절함: `-1`
- 요청에 도구 결과가 누락됨: `-32602`(Invalid params)
- 도구 결과가 다른 콘텐츠와 섞임: `-32602`(Invalid params)

오류의 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -1,
    "message": "User rejected sampling request"
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "error": {
    "code": -32602,
    "message": "Tool result missing in request"
  }
}
```

## 보안 고려 사항

1. 클라이언트는 사용자 승인 제어를 구현하는 것이 좋습니다(**SHOULD**)
2. 양쪽 모두 메시지 콘텐츠의 유효성을 검사하는 것이 좋습니다(**SHOULD**)
3. 클라이언트는 모델 기본 설정 힌트를 존중하는 것이 좋습니다(**SHOULD**)
4. 클라이언트는 속도 제한을 구현하는 것이 좋습니다(**SHOULD**)
5. 양쪽 모두 민감한 데이터를 반드시 적절히 처리해야 합니다(**MUST**)

샘플링에서 도구를 사용하면 추가적인 보안 고려 사항이 적용됩니다.

6. 서버는 `stopReason: "toolUse"`에 응답할 때 각 `ToolUseContent` 항목에 일치하는 `toolUseId`가 있는 `ToolResultContent` 항목으로 응답하고, 사용자 메시지에 도구 결과만 있도록(다른 콘텐츠 타입 없음) 반드시 보장해야 합니다(**MUST**)
7. 양쪽 모두 도구 루프의 반복 한도를 구현하는 것이 좋습니다(**SHOULD**)
