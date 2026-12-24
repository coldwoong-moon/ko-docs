<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/server/prompts | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 프롬프트

Model Context Protocol(MCP)은 서버가 프롬프트 템플릿을 클라이언트에 노출하는 표준화된 방법을 제공합니다. 프롬프트를 사용하면 서버가 언어 모델과 상호작용하기 위한 구조화된 메시지와 지침을 제공할 수 있습니다. 클라이언트는 사용 가능한 프롬프트를 탐색하고, 내용을 가져오고, 인수를 제공해 사용자 정의할 수 있습니다.

## 사용자 상호작용 모델

프롬프트는 **사용자가 제어**하도록 설계되었습니다. 즉 사용자가 명시적으로 선택해 사용할 수 있게 하려는 의도로 서버에서 클라이언트로 노출됩니다.

일반적으로 프롬프트는 사용자 인터페이스에서 사용자가 시작한 명령으로 실행되며, 이를 통해 사용자는 사용 가능한 프롬프트를 자연스럽게 찾고 호출할 수 있습니다.

예를 들어 슬래시 명령으로 표시할 수 있습니다.

![슬래시 명령으로 노출된 프롬프트의 예](../../../../../mcp/specification/2025-11-25/server/slash-command.png)

하지만 구현자는 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 프롬프트를 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

프롬프트를 지원하는 서버는 [초기화](../basic/lifecycle.md#initialization) 중에 `prompts` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "prompts": {
      "listChanged": true
    }
  }
}
```

`listChanged`는 사용 가능한 프롬프트 목록이 변경될 때 서버가 알림을 내보내는지를 나타냅니다.

## 프로토콜 메시지

### 프롬프트 목록 가져오기

사용 가능한 프롬프트를 가져오려면 클라이언트가 `prompts/list` 요청을 보냅니다. 이 작업은 [페이지네이션](utilities/pagination.md)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "prompts/list",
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
    "prompts": [
      {
        "name": "code_review",
        "title": "Request Code Review",
        "description": "Asks the LLM to analyze code quality and suggest improvements",
        "arguments": [
          {
            "name": "code",
            "description": "The code to review",
            "required": true
          }
        ],
        "icons": [
          {
            "src": "https://example.com/review-icon.svg",
            "mimeType": "image/svg+xml",
            "sizes": ["any"]
          }
        ]
      }
    ],
    "nextCursor": "next-page-cursor"
  }
}
```

### 프롬프트 가져오기

특정 프롬프트를 가져오려면 클라이언트가 `prompts/get` 요청을 보냅니다. 인수는 [자동 완성 API](utilities/completion.md)를 통해 자동 완성할 수 있습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "prompts/get",
  "params": {
    "name": "code_review",
    "arguments": {
      "code": "def hello():\n    print('world')"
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
    "description": "Code review prompt",
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "Please review this Python code:\ndef hello():\n    print('world')"
        }
      }
    ]
  }
}
```

### 목록 변경 알림

사용 가능한 프롬프트 목록이 변경되면 `listChanged` 지원 기능을 선언한 서버는 알림을 보내는 것이 좋습니다(**SHOULD**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/prompts/list_changed"
}
```

## 메시지 흐름

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: Discovery
    Client->>Server: prompts/list
    Server-->>Client: List of prompts

    Note over Client,Server: Usage
    Client->>Server: prompts/get
    Server-->>Client: Prompt content

    opt listChanged
      Note over Client,Server: Changes
      Server--)Client: prompts/list_changed
      Client->>Server: prompts/list
      Server-->>Client: Updated prompts
    end
```

## 데이터 타입

### 프롬프트

프롬프트 정의에는 다음이 포함됩니다.

- `name`: 프롬프트의 고유 식별자
- `title`: 표시 목적으로 사용하는, 사람이 읽을 수 있는 선택적 프롬프트 이름
- `description`: 사람이 읽을 수 있는 선택적 설명
- `icons`: 사용자 인터페이스에 표시할 선택적 아이콘 배열
- `arguments`: 사용자 정의를 위한 선택적 인수 목록

### PromptMessage

프롬프트의 메시지에는 다음이 포함될 수 있습니다.

- `role`: 화자를 나타내는 "user" 또는 "assistant"
- `content`: 다음 콘텐츠 타입 중 하나

!!! note "Note"

    프롬프트 메시지의 모든 콘텐츠 타입은 대상, 우선순위, 수정 시간에 관한 메타데이터를 위한 선택적 [어노테이션](resources.md#annotations)을 지원합니다.

#### 텍스트 콘텐츠

텍스트 콘텐츠는 일반 텍스트 메시지를 나타냅니다.

```json
{
  "type": "text",
  "text": "The text content of the message"
}
```

이는 자연어 상호작용에 사용하는 가장 일반적인 콘텐츠 타입입니다.

#### 이미지 콘텐츠

이미지 콘텐츠를 사용하면 메시지에 시각적 정보를 포함할 수 있습니다.

```json
{
  "type": "image",
  "data": "base64-encoded-image-data",
  "mimeType": "image/png"
}
```

이미지 데이터는 반드시 base64로 인코딩하고 유효한 MIME 타입을 포함해야 합니다(**MUST**). 이를 통해 시각적 맥락이 중요한 멀티모달 상호작용이 가능해집니다.

#### 오디오 콘텐츠

오디오 콘텐츠를 사용하면 메시지에 오디오 정보를 포함할 수 있습니다.

```json
{
  "type": "audio",
  "data": "base64-encoded-audio-data",
  "mimeType": "audio/wav"
}
```

오디오 데이터는 반드시 base64로 인코딩하고 유효한 MIME 타입을 포함해야 합니다(MUST). 이를 통해 오디오 맥락이 중요한 멀티모달 상호작용이 가능해집니다.

#### 포함된 리소스

포함된 리소스를 사용하면 메시지에서 서버 측 리소스를 직접 참조할 수 있습니다.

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

리소스는 텍스트나 바이너리(blob) 데이터를 포함할 수 있으며 반드시 다음을 포함해야 합니다(**MUST**).

- 유효한 리소스 URI
- 적절한 MIME 타입
- 텍스트 콘텐츠 또는 base64로 인코딩된 blob 데이터

포함된 리소스를 사용하면 프롬프트가 문서, 코드 샘플, 그 밖의 참고 자료처럼 서버가 관리하는 콘텐츠를 대화 흐름에 매끄럽게 직접 통합할 수 있습니다.

## 오류 처리

서버는 일반적인 실패 사례에 표준 JSON-RPC 오류를 반환하는 것이 좋습니다(**SHOULD**).

- 유효하지 않은 프롬프트 이름: `-32602`(Invalid params)
- 필수 인수 누락: `-32602`(Invalid params)
- 내부 오류: `-32603`(Internal error)

## 구현 고려 사항

1. 서버는 처리하기 전에 프롬프트 인수의 유효성을 검사하는 것이 좋습니다(**SHOULD**)
2. 클라이언트는 큰 프롬프트 목록의 페이지네이션을 처리하는 것이 좋습니다(**SHOULD**)
3. 양쪽 모두 지원 기능 협상을 준수하는 것이 좋습니다(**SHOULD**)

## 보안

구현은 인젝션 공격이나 리소스에 대한 무단 접근을 방지하기 위해 모든 프롬프트 입력과 출력의 유효성을 반드시 신중하게 검사해야 합니다(**MUST**).
