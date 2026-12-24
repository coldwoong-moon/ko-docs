<!-- 원문: https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 사용자 입력 요청(elicitation)

!!! note "Note"

    사용자 입력 요청(elicitation)은 MCP 명세의 이 버전에서 새로 도입되었으며, 설계는 향후 프로토콜 버전에서 발전할 수 있습니다.

Model Context Protocol(MCP)은 상호작용 중에 서버가 클라이언트를 통해 사용자에게 추가 정보를 요청하는 표준화된 방법을 제공합니다. 이 흐름을 통해 클라이언트는 사용자 상호작용과 데이터 공유에 대한 제어를 유지하고, 서버는 필요한 정보를 동적으로 수집할 수 있습니다. 서버는 응답을 검증하는 JSON 스키마와 함께 사용자에게 구조화된 데이터를 요청합니다.

## 사용자 상호작용 모델

MCP의 사용자 입력 요청은 다른 MCP 서버 기능 안에 사용자 입력 요청이 *중첩되어* 발생할 수 있게 해 서버가 대화형 워크플로를 구현할 수 있게 합니다.

구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 사용자 입력 요청을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

!!! warning "Warning"

    신뢰와 안전 및 보안을 위해 다음을 따릅니다.

    - 서버는 민감한 정보를 요청하는 데 사용자 입력 요청을 사용해서는 안 됩니다(**MUST NOT**).

    애플리케이션은 다음을 수행하는 것이 좋습니다(**SHOULD**).

    - 어떤 서버가 정보를 요청하는지 명확히 보여 주는 UI를 제공합니다
    - 사용자가 보내기 전에 응답을 검토하고 수정할 수 있게 합니다
    - 사용자 개인 정보를 존중하고 명확한 거절 및 취소 옵션을 제공합니다

## 지원 기능

사용자 입력 요청을 지원하는 클라이언트는 [초기화](../basic/lifecycle.md#initialization) 중에 `elicitation` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "elicitation": {}
  }
}
```

## 프로토콜 메시지

### 사용자 입력 요청 만들기

사용자에게 정보를 요청하려면 서버가 `elicitation/create` 요청을 보냅니다.

#### 단순 텍스트 요청

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "elicitation/create",
  "params": {
    "message": "Please provide your GitHub username",
    "requestedSchema": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string"
        }
      },
      "required": ["name"]
    }
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "action": "accept",
    "content": {
      "name": "octocat"
    }
  }
}
```

#### 구조화된 데이터 요청

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "elicitation/create",
  "params": {
    "message": "Please provide your contact information",
    "requestedSchema": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "description": "Your full name"
        },
        "email": {
          "type": "string",
          "format": "email",
          "description": "Your email address"
        },
        "age": {
          "type": "number",
          "minimum": 18,
          "description": "Your age"
        }
      },
      "required": ["name", "email"]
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
    "action": "accept",
    "content": {
      "name": "Monalisa Octocat",
      "email": "octocat@github.com",
      "age": 30
    }
  }
}
```

**거절 응답 예:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "action": "decline"
  }
}
```

**취소 응답 예:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "action": "cancel"
  }
}
```

## 메시지 흐름

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server

    Note over Server,Client: Server initiates elicitation
    Server->>Client: elicitation/create

    Note over Client,User: Human interaction
    Client->>User: Present elicitation UI
    User-->>Client: Provide requested information

    Note over Server,Client: Complete request
    Client-->>Server: Return user response

    Note over Server: Continue processing with new information
```

## 요청 스키마

`requestedSchema` 필드를 사용하면 서버가 JSON Schema의 제한된 부분 집합으로 예상되는 응답의 구조를 정의할 수 있습니다. 클라이언트 구현을 단순화하기 위해 사용자 입력 요청 스키마는 기본 타입 프로퍼티만 있는 평평한 객체로 제한됩니다.

```json
"requestedSchema": {
  "type": "object",
  "properties": {
    "propertyName": {
      "type": "string",
      "title": "Display Name",
      "description": "Description of the property"
    },
    "anotherProperty": {
      "type": "number",
      "minimum": 0,
      "maximum": 100
    }
  },
  "required": ["propertyName"]
}
```

### 지원되는 스키마 타입

스키마는 다음 기본 타입으로 제한됩니다.

1. **문자열 스키마**

    ```json
    {
      "type": "string",
      "title": "Display Name",
      "description": "Description text",
      "minLength": 3,
      "maxLength": 50,
      "format": "email" // Supported: "email", "uri", "date", "date-time"
    }
    ```

    지원되는 형식: `email`, `uri`, `date`, `date-time`

2. **숫자 스키마**

    ```json
    {
      "type": "number", // or "integer"
      "title": "Display Name",
      "description": "Description text",
      "minimum": 0,
      "maximum": 100
    }
    ```

3. **불리언 스키마**

    ```json
    {
      "type": "boolean",
      "title": "Display Name",
      "description": "Description text",
      "default": false
    }
    ```

4. **열거형 스키마**

    ```json
    {
      "type": "string",
      "title": "Display Name",
      "description": "Description text",
      "enum": ["option1", "option2", "option3"],
      "enumNames": ["Option 1", "Option 2", "Option 3"]
    }
    ```

클라이언트는 이 스키마를 사용해 다음을 수행할 수 있습니다.

1. 적절한 입력 폼을 생성합니다
2. 보내기 전에 사용자 입력의 유효성을 검사합니다
3. 사용자에게 더 나은 안내를 제공합니다

복잡한 중첩 구조, 객체의 배열, 그 밖의 고급 JSON Schema 기능은 클라이언트 구현을 단순화하기 위해 의도적으로 지원하지 않습니다.

## 응답 동작

사용자 입력 응답은 서로 다른 사용자 동작을 명확히 구별하기 위해 세 가지 동작 모델을 사용합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "action": "accept", // or "decline" or "cancel"
    "content": {
      "propertyName": "value",
      "anotherProperty": 42
    }
  }
}
```

세 가지 응답 동작은 다음과 같습니다.

1. **수락**(`action: "accept"`): 사용자가 명시적으로 승인하고 데이터와 함께 제출했습니다
    - `content` 필드에 요청된 스키마와 일치하는 제출된 데이터가 있습니다
    - 예: 사용자가 "Submit", "OK", "Confirm" 등을 클릭했습니다

2. **거절**(`action: "decline"`): 사용자가 명시적으로 요청을 거절했습니다
    - `content` 필드는 일반적으로 생략됩니다
    - 예: 사용자가 "Reject", "Decline", "No" 등을 클릭했습니다

3. **취소**(`action: "cancel"`): 사용자가 명시적으로 선택하지 않고 닫았습니다
    - `content` 필드는 일반적으로 생략됩니다
    - 예: 사용자가 대화 상자를 닫거나, 바깥쪽을 클릭하거나, Escape를 누르는 등의 동작을 했습니다

서버는 각 상태를 적절히 처리하는 것이 좋습니다.

- **수락**: 제출된 데이터를 처리합니다
- **거절**: 명시적인 거절을 처리합니다(예: 대안 제시)
- **취소**: 닫기를 처리합니다(예: 나중에 다시 요청)

## 보안 고려 사항

1. 서버는 사용자 입력 요청으로 민감한 정보를 요청해서는 안 됩니다(**MUST NOT**)
2. 클라이언트는 사용자 승인 제어를 구현하는 것이 좋습니다(**SHOULD**)
3. 양쪽 모두 제공된 스키마를 기준으로 사용자 입력 내용의 유효성을 검사하는 것이 좋습니다(**SHOULD**)
4. 클라이언트는 어떤 서버가 정보를 요청하는지 명확하게 표시하는 것이 좋습니다(**SHOULD**)
5. 클라이언트는 사용자가 언제든지 사용자 입력 요청을 거절할 수 있게 하는 것이 좋습니다(**SHOULD**)
6. 클라이언트는 속도 제한을 구현하는 것이 좋습니다(**SHOULD**)
7. 클라이언트는 어떤 정보를 왜 요청하는지 명확히 알 수 있는 방식으로 사용자 입력 요청을 표시하는 것이 좋습니다(**SHOULD**)
