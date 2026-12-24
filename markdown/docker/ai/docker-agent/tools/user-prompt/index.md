<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/user-prompt/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# User Prompt 도구

_에이전트 실행 중에 사용자에게 질문하고 대화형 입력을 받습니다._

## 개요

user prompt 도구를 사용하면 에이전트가 실행 중에 사용자에게 질문하고 입력을 받을 수 있습니다. 이를 통해 에이전트가 진행하기 전에 설명, 확인 또는 추가 정보가 필요한 대화형 워크플로를 만들 수 있습니다.

!!! note "Note"

    **사용 시점**

    - 에이전트가 진행하기 전에 명확한 설명이 필요할 때
    - 자격 증명이나 구성 값을 수집할 때
    - 선택지를 제시하고 사용자의 결정을 받을 때
    - 파괴적이거나 중요한 작업을 확인받을 때

## 구성

```yaml
agents:
  assistant:
    model: openai/gpt-4o
    description: Interactive assistant
    instruction: |
      You are a helpful assistant. When you need information
      from the user, use the user_prompt tool to ask them.
    toolsets:
      - type: user_prompt
      - type: filesystem
      - type: shell
```

## 도구 인터페이스

`user_prompt` 도구는 다음 매개변수를 받습니다.

| 매개변수  | 타입   | 필수     | 설명                                                                                               |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------------------- |
| `message` | string | ✓        | 표시할 질문 또는 프롬프트입니다.                                                                   |
| `title`   | string | ✗        | TUI 대화 상자의 선택적 제목입니다. 제공하지 않으면 기본값은 `"Question"`입니다.                    |
| `schema`  | object | ✗        | 예상되는 응답 구조(객체 또는 기본 타입)를 정의하는 JSON 스키마입니다.                              |

## 응답 형식

도구는 JSON 응답을 반환합니다.

```json
{
  "action": "accept",
  "content": {
    "field1": "user value",
    "field2": true
  }
}
```

### Action 값

| Action    | 의미                                       |
| --------- | ------------------------------------------ |
| `accept`  | 사용자가 응답을 제공함(`content` 확인)     |
| `decline` | 사용자가 답변을 거절함                     |
| `cancel`  | 사용자가 프롬프트를 취소함                 |

## 스키마 예시

### 단순 문자열 입력

```json
{
  "type": "string",
  "title": "API Key",
  "description": "Enter your API key"
}
```

### 객관식 선택

```json
{
  "type": "string",
  "enum": ["development", "staging", "production"],
  "title": "Environment",
  "description": "Select the target environment"
}
```

### 불리언 확인

```json
{
  "type": "boolean",
  "title": "Confirm",
  "description": "Are you sure you want to proceed?"
}
```

### 여러 필드가 있는 객체

```json
{
  "type": "object",
  "properties": {
    "username": {
      "type": "string",
      "description": "Your username"
    },
    "password": {
      "type": "string",
      "description": "Your password"
    },
    "remember": {
      "type": "boolean",
      "description": "Remember credentials"
    }
  },
  "required": ["username", "password"]
}
```

### 숫자 입력

```json
{
  "type": "integer",
  "title": "Port Number",
  "description": "Enter the port number (1024-65535)",
  "minimum": 1024,
  "maximum": 65535
}
```

## 사용 예

에이전트는 user prompt 도구를 다음과 같이 사용할 수 있습니다.

```text
Agent: I need to deploy this application. Let me ask which environment to target.

[Calls user_prompt with message: "Which environment should I deploy to?"
 and schema with enum: ["development", "staging", "production"]]

User selects: "staging"

Agent: Great, I'll deploy to staging. Let me confirm this action.

[Calls user_prompt with message: "Deploy to staging? This will replace the current version."
 and schema with type: "boolean"]

User confirms: true

Agent: Deploying to staging...
```

## UI 표시

프롬프트가 표시되는 방식은 인터페이스에 따라 다릅니다.

- **TUI**: 적절한 입력 컨트롤이 있는 대화형 대화 상자를 표시합니다
- **CLI(exec 모드)**: 프롬프트를 출력하고 표준 입력에서 읽습니다
- **API/MCP**: 클라이언트에 elicitation 요청을 반환합니다

!!! tip "Tip"

    **모범 사례**

    명확하고 간결한 메시지를 제공하세요. 질문하는 이유와 정보가 어디에 사용되는지에 관한 맥락을 포함하세요. 설명이 있는 스키마를 사용해 예상되는 입력 형식을 사용자에게 안내하세요.

## 응답 처리하기

에이전트는 가능한 모든 action을 처리해야 합니다.

- **accept**: `content`를 처리하고 계속합니다
- **decline**: 거절을 인지하고 다른 방법을 시도하거나 필요한 것을 설명합니다
- **cancel**: 현재 작업을 정상적으로 중지합니다

!!! warning "Warning"

    **컨텍스트 요구 사항**

    user prompt 도구를 사용하려면 elicitation 핸들러가 구성되어 있어야 합니다. TUI와 CLI 모드에서 작동하지만 모든 컨텍스트에서 사용할 수 있는 것은 아닙니다(예: 일부 MCP 클라이언트 구성).
