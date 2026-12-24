<!-- 원문: https://modelcontextprotocol.io/specification/2025-03-26/client/sampling | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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

## 지원 기능

샘플링을 지원하는 클라이언트는 [초기화](../basic/lifecycle.md#initialization) 중에 `sampling` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "sampling": {}
  }
}
```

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

오류 예는 다음과 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -1,
    "message": "User rejected sampling request"
  }
}
```

## 보안 고려 사항

1. 클라이언트는 사용자 승인 제어를 구현하는 것이 좋습니다(**SHOULD**)
2. 양쪽 모두 메시지 콘텐츠의 유효성을 검사하는 것이 좋습니다(**SHOULD**)
3. 클라이언트는 모델 기본 설정 힌트를 존중하는 것이 좋습니다(**SHOULD**)
4. 클라이언트는 속도 제한을 구현하는 것이 좋습니다(**SHOULD**)
5. 양쪽 모두 민감한 데이터를 반드시 적절히 처리해야 합니다(**MUST**)
