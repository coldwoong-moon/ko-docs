<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 사용자 입력 요청(elicitation)

Model Context Protocol(MCP)은 상호작용 중에 서버가 클라이언트를 통해 사용자에게 추가 정보를 요청하는 표준화된 방법을 제공합니다. 이 흐름을 통해 클라이언트는 사용자 상호작용과 데이터 공유에 대한 제어를 유지하고, 서버는 필요한 정보를 동적으로 수집할 수 있습니다.

사용자 입력 요청은 두 가지 모드를 지원합니다.

- **폼 모드**: 서버가 응답을 검증하는 선택적 JSON 스키마와 함께 사용자에게 구조화된 데이터를 요청할 수 있습니다
- **URL 모드**: MCP 클라이언트를 거치면 *안 되는* 민감한 상호작용을 위해 서버가 사용자를 외부 URL로 안내할 수 있습니다

## 사용자 상호작용 모델

MCP의 사용자 입력 요청은 다른 MCP 서버 기능 안에 사용자 입력 요청이 *중첩되어* 발생할 수 있게 해 서버가 대화형 워크플로를 구현할 수 있게 합니다.

구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 사용자 입력 요청을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

!!! warning "Warning"

    신뢰와 안전 및 보안을 위해 다음을 따릅니다.

    - 서버는 비밀번호, API 키, 액세스 토큰, 결제 자격 증명 같은 민감한 정보를 요청하는 데 폼 모드 사용자 입력 요청을 사용해서는 안 됩니다(**MUST NOT**)
    - 서버는 이러한 민감한 정보가 관련된 상호작용에 반드시 [URL 모드](#url-mode-elicitation-requests)를 사용해야 합니다(**MUST**)

    이 맥락에서 "민감한 정보"는 접근 권한을 부여하거나 거래를 승인하는 시크릿과 자격 증명을 의미합니다. 일반적인 연락처나 프로필 정보(이름, 이메일 주소, 사용자 이름 등)는 일률적으로 금지되지 않습니다. 이러한 데이터를 폼 모드로 요청할지는 서버의 재량이며, 사용자가 검토하고 거절할 수 있어야 합니다.

    MCP 클라이언트는 반드시 다음을 수행해야 합니다(**MUST**).

    - 어떤 서버가 정보를 요청하는지 명확히 보여 주는 UI를 제공합니다
    - 사용자 개인 정보를 존중하고 명확한 거절 및 취소 옵션을 제공합니다
    - 폼 모드의 경우 사용자가 보내기 전에 응답을 검토하고 수정할 수 있게 합니다
    - URL 모드의 경우 대상 URL로 이동하기 전에 대상 도메인/호스트를 명확히 표시하고 사용자 동의를 얻습니다

## 지원 기능

사용자 입력 요청을 지원하는 클라이언트는 [초기화](../basic/lifecycle.md#initialization) 중에 `elicitation` 지원 기능을 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "elicitation": {
      "form": {},
      "url": {}
    }
  }
}
```

하위 호환성을 위해 빈 지원 기능 객체는 `form` 모드만 지원한다고 선언하는 것과 같습니다.

```jsonc
{
  "capabilities": {
    "elicitation": {}, // Equivalent to { "form": {} }
  },
}
```

`elicitation` 지원 기능을 선언하는 클라이언트는 반드시 적어도 하나의 모드(`form` 또는 `url`)를 지원해야 합니다(**MUST**).

서버는 클라이언트가 지원하지 않는 모드로 사용자 입력 요청을 보내서는 안 됩니다(**MUST NOT**).

## 프로토콜 메시지

### 사용자 입력 요청 보내기

사용자에게 정보를 요청하려면 서버가 `elicitation/create` 요청을 보냅니다.

모든 사용자 입력 요청에는 다음 매개변수가 반드시 포함되어야 합니다(**MUST**).

| 이름 | 타입 | 옵션 | 설명 |
| --- | --- | --- | --- |
| `mode` | string | `form`, `url` | 사용자 입력 요청의 모드입니다. 폼 모드에서는 선택 사항입니다(생략하면 기본값은 `"form"`). |
| `message` | string | | 상호작용이 필요한 이유를 설명하는, 사람이 읽을 수 있는 메시지입니다. |

`mode` 매개변수는 사용자 입력 요청의 유형을 지정합니다.

- `"form"`: 선택적 스키마 유효성 검사가 있는 대역 내 구조화된 데이터 수집입니다. 데이터가 클라이언트에 노출됩니다.
- `"url"`: URL 이동을 통한 대역 외 상호작용입니다. (URL 자체를 제외한) 데이터는 클라이언트에 노출되지 **않습니다**.

하위 호환성을 위해 서버는 폼 모드 사용자 입력 요청에서 `mode` 필드를 생략할 수 있습니다(**MAY**). 클라이언트는 `mode` 필드가 없는 요청을 반드시 폼 모드로 취급해야 합니다(**MUST**).

### 폼 모드 사용자 입력 요청

폼 모드 사용자 입력 요청을 사용하면 서버가 MCP 클라이언트를 통해 직접 구조화된 데이터를 수집할 수 있습니다.

폼 모드 사용자 입력 요청은 반드시 `mode: "form"`을 지정하거나 `mode` 필드를 생략하고(**MUST**) 다음 추가 매개변수를 포함해야 합니다.

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `requestedSchema` | object | 예상되는 응답의 구조를 정의하는 JSON 스키마입니다. |

#### 요청 스키마

`requestedSchema` 매개변수를 사용하면 서버가 JSON Schema의 제한된 부분 집합으로 예상되는 응답의 구조를 정의할 수 있습니다.

클라이언트 사용자 경험을 단순화하기 위해 폼 모드 사용자 입력 요청 스키마는 기본 타입 프로퍼티만 있는 평평한 객체로 제한됩니다.

스키마는 다음 기본 타입으로 제한됩니다.

1. **문자열 스키마**

    ```json
    {
      "type": "string",
      "title": "Display Name",
      "description": "Description text",
      "minLength": 3,
      "maxLength": 50,
      "pattern": "^[A-Za-z]+$",
      "format": "email",
      "default": "user@example.com"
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
      "maximum": 100,
      "default": 50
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

    단일 선택 열거형(제목 없음):

    ```json
    {
      "type": "string",
      "title": "Color Selection",
      "description": "Choose your favorite color",
      "enum": ["Red", "Green", "Blue"],
      "default": "Red"
    }
    ```

    단일 선택 열거형(제목 있음):

    ```json
    {
      "type": "string",
      "title": "Color Selection",
      "description": "Choose your favorite color",
      "oneOf": [
        { "const": "#FF0000", "title": "Red" },
        { "const": "#00FF00", "title": "Green" },
        { "const": "#0000FF", "title": "Blue" }
      ],
      "default": "#FF0000"
    }
    ```

    다중 선택 열거형(제목 없음):

    ```json
    {
      "type": "array",
      "title": "Color Selection",
      "description": "Choose your favorite colors",
      "minItems": 1,
      "maxItems": 2,
      "items": {
        "type": "string",
        "enum": ["Red", "Green", "Blue"]
      },
      "default": ["Red", "Green"]
    }
    ```

    다중 선택 열거형(제목 있음):

    ```json
    {
      "type": "array",
      "title": "Color Selection",
      "description": "Choose your favorite colors",
      "minItems": 1,
      "maxItems": 2,
      "items": {
        "anyOf": [
          { "const": "#FF0000", "title": "Red" },
          { "const": "#00FF00", "title": "Green" },
          { "const": "#0000FF", "title": "Blue" }
        ]
      },
      "default": ["#FF0000", "#00FF00"]
    }
    ```

클라이언트는 이 스키마를 사용해 다음을 수행할 수 있습니다.

1. 적절한 입력 폼을 생성합니다
2. 보내기 전에 사용자 입력의 유효성을 검사합니다
3. 사용자에게 더 나은 안내를 제공합니다

모든 기본 타입은 합리적인 시작점을 제공하기 위해 선택적 기본값을 지원합니다. 기본값을 지원하는 클라이언트는 폼 필드를 이 값으로 미리 채우는 것이 좋습니다(SHOULD).

복잡한 중첩 구조, (열거형을 넘어서는) 객체의 배열, 그 밖의 고급 JSON Schema 기능은 클라이언트 사용자 경험을 단순화하기 위해 의도적으로 지원하지 않습니다.

#### 예: 단순 텍스트 요청

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "elicitation/create",
  "params": {
    "mode": "form",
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

#### 예: 구조화된 데이터 요청

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "elicitation/create",
  "params": {
    "mode": "form",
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

### URL 모드 사용자 입력 요청

!!! note "Note"

    **새 기능:** URL 모드 사용자 입력 요청은 MCP 명세의 `2025-11-25` 버전에서 도입되었습니다. 설계와 구현은 향후 프로토콜 리비전에서 변경될 수 있습니다.

URL 모드 사용자 입력 요청을 사용하면 서버가 MCP 클라이언트를 거쳐서는 안 되는 대역 외 상호작용을 위해 사용자를 외부 URL로 안내할 수 있습니다. 이는 인증 흐름, 결제 처리, 그 밖의 민감하거나 보안이 필요한 작업에 필수적입니다.

URL 모드 사용자 입력 요청은 반드시 `mode: "url"`과 `message`를 지정하고(**MUST**) 다음 추가 매개변수를 포함해야 합니다.

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `url` | string | 사용자가 이동해야 하는 URL입니다. |
| `elicitationId` | string | 사용자 입력 요청의 고유 식별자입니다. |

`url` 매개변수에는 반드시 유효한 URL이 있어야 합니다(**MUST**).

!!! note "Note"

    **중요**: URL 모드 사용자 입력 요청은 MCP 서버에 대한 MCP 클라이언트의 접근을 인가하기 위한 것이 *아닙니다*(이는 [MCP 인가](../basic/authorization.md)가 처리함). 대신 MCP 서버가 사용자를 대신해 민감한 정보나 서드파티 인가를 얻어야 할 때 사용합니다. MCP 클라이언트의 베어러 토큰은 변경되지 않습니다. 클라이언트의 유일한 책임은 서버가 사용자에게 열도록 요청하는 URL에 관한 맥락을 사용자에게 제공하는 것입니다.

#### 예: 민감한 데이터 요청

이 예에서는 민감한 정보(예: API 키)를 제공할 수 있는 안전한 URL로 사용자를 안내하는 URL 모드 사용자 입력 요청을 보여 줍니다. 같은 요청으로 사용자를 OAuth 인가 흐름이나 결제 흐름으로 안내할 수도 있습니다. 다른 점은 URL과 메시지뿐입니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "elicitation/create",
  "params": {
    "mode": "url",
    "elicitationId": "550e8400-e29b-41d4-a716-446655440000",
    "url": "https://mcp.example.com/ui/set_api_key",
    "message": "Please provide your API key to continue."
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "action": "accept"
  }
}
```

`action: "accept"`인 응답은 사용자가 상호작용에 동의했음을 나타냅니다. 상호작용이 완료되었다는 의미는 아닙니다. 상호작용은 대역 외에서 발생하며, 서버가 완료를 나타내는 알림을 보내기 전까지 클라이언트는 결과를 알지 못합니다.

### URL 모드 사용자 입력 요청의 완료 알림

서버는 URL 모드 사용자 입력 요청으로 시작된 대역 외 상호작용이 완료되면 `notifications/elicitation/complete` 알림을 보낼 수 있습니다(**MAY**). 이를 통해 클라이언트는 적절한 경우 프로그래밍 방식으로 대응할 수 있습니다.

알림을 보내는 서버는 다음을 따릅니다.

- 반드시 사용자 입력 요청을 시작한 클라이언트에만 알림을 보내야 합니다(**MUST**).
- 원래 `elicitation/create` 요청에서 설정된 `elicitationId`를 반드시 포함해야 합니다(**MUST**).

클라이언트는 다음을 따릅니다.

- 알 수 없거나 이미 완료된 ID를 참조하는 알림을 반드시 무시해야 합니다(**MUST**).
- [URLElicitationRequiredError](#error-handling)를 받은 요청을 자동으로 재시도하거나, 사용자 인터페이스를 업데이트하거나, 다른 방식으로 상호작용을 계속하기 위해 이 알림을 기다릴 수 있습니다(**MAY**).
- 알림이 끝내 도착하지 않는 경우에도 사용자가 원래 요청을 재시도하거나 취소할 수 있는(또는 다른 방식으로 클라이언트와의 상호작용을 재개할 수 있는) 수동 제어를 제공하는 것이 좋습니다(**SHOULD**).

#### 예

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/elicitation/complete",
  "params": {
    "elicitationId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### URL 사용자 입력 요청 필요 오류

사용자 입력 요청이 완료될 때까지 요청을 처리할 수 없으면, 서버는 URL 모드 사용자 입력 요청이 필요함을 클라이언트에 나타내기 위해 [`URLElicitationRequiredError`](#error-handling)(코드 `-32042`)를 반환할 수 있습니다(**MAY**). 서버는 URL 모드 사용자 입력 요청이 필요한 경우가 아니면 이 오류를 반환해서는 안 됩니다(**MUST NOT**).

오류에는 원래 요청을 재시도하기 전에 완료해야 하는 사용자 입력 요청의 목록이 반드시 포함되어야 합니다(**MUST**).

오류에 반환되는 모든 사용자 입력 요청은 반드시 URL 모드 사용자 입력 요청이어야 하고 `elicitationId` 프로퍼티가 있어야 합니다(**MUST**).

**오류 응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "error": {
    "code": -32042, // URL_ELICITATION_REQUIRED
    "message": "This request requires more information.",
    "data": {
      "elicitations": [
        {
          "mode": "url",
          "elicitationId": "550e8400-e29b-41d4-a716-446655440000",
          "url": "https://mcp.example.com/connect?elicitationId=550e8400-e29b-41d4-a716-446655440000",
          "message": "Authorization is required to access your Example Co files."
        }
      ]
    }
  }
}
```

## 메시지 흐름

### 폼 모드 흐름

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server

    Note over Server: Server initiates elicitation
    Server->>Client: elicitation/create (mode: form)

    Note over User,Client: Present elicitation UI
    User-->>Client: Provide requested information

    Note over Server,Client: Complete request
    Client->>Server: Return user response

    Note over Server: Continue processing with new information
```

### URL 모드 흐름

```mermaid
sequenceDiagram
    participant UserAgent as User Agent (Browser)
    participant User
    participant Client
    participant Server

    Note over Server: Server initiates elicitation
    Server->>Client: elicitation/create (mode: url)

    Client->>User: Present consent to open URL
    User-->>Client: Provide consent

    Client->>UserAgent: Open URL
    Client->>Server: Accept response

    Note over User,UserAgent: User interaction
    UserAgent-->>Server: Interaction complete
    Server-->>Client: notifications/elicitation/complete (optional)

    Note over Server: Continue processing with new information
```

### 사용자 입력 요청 필요 오류가 있는 URL 모드 흐름

```mermaid
sequenceDiagram
    participant UserAgent as User Agent (Browser)
    participant User
    participant Client
    participant Server

    Client->>Server: tools/call

    Note over Server: Server needs authorization
    Server->>Client: URLElicitationRequiredError
    Note over Client: Client notes the original request can be retried after elicitation

    Client->>User: Present consent to open URL
    User-->>Client: Provide consent

    Client->>UserAgent: Open URL

    Note over User,UserAgent: User interaction

    UserAgent-->>Server: Interaction complete
    Server-->>Client: notifications/elicitation/complete (optional)

    Client->>Server: Retry tools/call (optional)
```

## 응답 동작

사용자 입력 응답은 서로 다른 사용자 동작을 명확히 구별하기 위해 세 가지 동작 모델을 사용합니다. 이 동작은 폼 모드와 URL 모드 모두에 적용됩니다.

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
    - 폼 모드: `content` 필드에 요청된 스키마와 일치하는 제출된 데이터가 있습니다
    - URL 모드: `content` 필드가 생략됩니다
    - 예: 사용자가 "Submit", "OK", "Confirm" 등을 클릭했습니다

2. **거절**(`action: "decline"`): 사용자가 명시적으로 요청을 거절했습니다
    - `content` 필드는 일반적으로 생략됩니다
    - 예: 사용자가 "Reject", "Decline", "No" 등을 클릭했습니다

3. **취소**(`action: "cancel"`): 사용자가 명시적으로 선택하지 않고 닫았습니다
    - `content` 필드는 일반적으로 생략됩니다
    - 예: 사용자가 대화 상자를 닫거나, 바깥쪽을 클릭하거나, Escape를 누르거나, 브라우저를 로드하지 못했습니다

서버는 각 상태를 적절히 처리하는 것이 좋습니다.

- **수락**: 제출된 데이터를 처리합니다
- **거절**: 명시적인 거절을 처리합니다(예: 대안 제시)
- **취소**: 닫기를 처리합니다(예: 나중에 다시 요청)

## 구현 고려 사항

### 상태 유지

사용자 입력 요청의 실제 용도 대부분에서는 서버가 사용자에 관한 상태를 유지해야 합니다.

- 필요한 정보가 수집되었는지 여부(예: 폼 모드 사용자 입력 요청을 통한 사용자의 표시 이름)
- 리소스 접근 상태(예: URL 모드 사용자 입력 요청을 통한 API 키나 결제 흐름)

사용자 입력 요청을 구현하는 서버는 [보안 모범 사례](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices) 문서의 지침에 따라 이 상태를 반드시 개별 사용자와 안전하게 연관시켜야 합니다(**MUST**). 구체적으로는 다음과 같습니다.

- 상태를 세션 ID만으로 연관시켜서는 안 됩니다(**MUST NOT**)
- 상태 저장소는 반드시 무단 접근으로부터 보호해야 합니다(**MUST**)
- 원격 MCP 서버의 경우 가능하면 사용자 식별 정보를 반드시 [MCP 인가](../basic/authorization.md)로 얻은 자격 증명에서 도출해야 합니다(**MUST**)(예: `sub` 클레임)

!!! note "Note"

    이 섹션의 예는 비규범적이며 사용자 입력 요청의 가능한 용도를 보여 줍니다. 구현자는 보안 모범 사례를 유지하면서 이러한 패턴을 구체적인 요구 사항에 맞게 조정하는 것이 좋습니다.

### 민감한 데이터를 위한 URL 모드 사용자 입력 요청

민감한 정보(예: 자격 증명, 결제 정보)가 필요한 외부 API와 상호작용하는 서버의 경우, URL 모드 사용자 입력 요청은 사용자가 이 정보를 MCP 클라이언트에 노출하지 않고 제공할 수 있는 안전한 메커니즘을 제공합니다.

이 패턴은 다음과 같습니다.

1. 서버가 사용자를 안전한 웹 페이지(HTTPS로 제공됨)로 안내합니다
2. 페이지는 사용자가 신뢰하는 도메인에서 브랜드가 적용된 폼 UI를 표시합니다
3. 사용자가 안전한 폼에 민감한 자격 증명을 직접 입력합니다
4. 서버가 사용자의 신원에 바인딩해 자격 증명을 안전하게 저장합니다
5. 이후의 MCP 요청은 API 접근에 이 저장된 자격 증명을 사용합니다

이 방식을 사용하면 민감한 자격 증명이 LLM 컨텍스트, MCP 클라이언트, 중간 MCP 서버를 절대 거치지 않으므로 클라이언트 측 로깅이나 다른 공격 벡터를 통한 노출 위험이 줄어듭니다.

### OAuth 흐름을 위한 URL 모드 사용자 입력 요청

URL 모드 사용자 입력 요청을 사용하면 MCP 서버가 서드파티 리소스 서버에 대한 OAuth 클라이언트 역할을 하는 패턴을 구현할 수 있습니다. URL 모드 사용자 입력 요청으로 가능해지는 외부 API 인가는 [MCP 인가](../basic/authorization.md)와 별개입니다. MCP 서버는 자신에 대해 사용자를 인가하는 데 URL 모드 사용자 입력 요청에 의존해서는 안 됩니다(**MUST NOT**).

#### 차이점 이해하기

- **MCP 인가**: MCP 클라이언트와 MCP 서버 사이의 필수 OAuth 흐름([인가 명세](../basic/authorization.md)에서 다룸)
- **외부(서드파티) 인가**: URL 모드 사용자 입력 요청으로 시작하는, MCP 서버와 서드파티 리소스 서버 사이의 선택적 인가

외부 인가에서 서버는 다음 두 역할을 모두 합니다.

- (MCP 클라이언트에 대한) OAuth 리소스 서버
- (서드파티 리소스 서버에 대한) OAuth 클라이언트

시나리오 예는 다음과 같습니다.

- MCP 클라이언트가 MCP 서버에 연결합니다
- MCP 서버는 다양한 서드파티 서비스와 통합됩니다
- MCP 클라이언트가 서드파티 서비스에 접근해야 하는 도구를 호출하면, MCP 서버에 해당 서비스의 자격 증명이 필요합니다

중요한 보안 요구 사항은 다음과 같습니다.

1. **서드파티 자격 증명은 MCP 클라이언트를 거쳐서는 안 됩니다(MUST NOT)**: 보안 경계를 보호하기 위해 클라이언트는 서드파티 자격 증명을 절대 볼 수 없어야 합니다
2. **MCP 서버는 서드파티 서비스에 클라이언트의 자격 증명을 사용해서는 안 됩니다(MUST NOT)**: 이는 금지된 [토큰 패스스루](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#token-passthrough)에 해당합니다
3. **사용자는 반드시 MCP 서버를 직접 인가해야 합니다(MUST)**: 상호작용은 MCP 클라이언트가 관여하지 않고 MCP 프로토콜 밖에서 발생합니다
4. **MCP 서버가 토큰을 책임집니다**: MCP 서버는 URL 모드 사용자 입력 요청으로 얻은 서드파티 토큰을 저장하고 관리할 책임이 있습니다(즉 MCP 서버는 상태를 유지해야 합니다).

URL 모드 사용자 입력 요청으로 얻은 자격 증명은 MCP 클라이언트가 사용하는 MCP 서버 자격 증명과 다릅니다. MCP 서버는 URL 모드 사용자 입력 요청으로 얻은 자격 증명을 MCP 클라이언트에 전송해서는 안 됩니다(**MUST NOT**).

!!! note "Note"

    MCP 서버가 패스스루 프록시 역할을 할 수 없는 이유에 관한 추가 배경은 보안 모범 사례 문서의 [토큰 패스스루 섹션](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#token-passthrough)을 참고하세요.

#### 구현 패턴

URL 모드 사용자 입력 요청으로 외부 인가를 구현하는 과정은 다음과 같습니다.

1. MCP 서버가 서드파티 서비스에 대한 OAuth 클라이언트 역할을 하며 인가 URL을 생성합니다
2. MCP 서버가 사용자 입력 요청을 사용자의 신원과 연관시키는(바인딩하는) 내부 상태를 저장합니다.
3. MCP 서버가 인가 흐름을 시작할 수 있는 URL과 함께 URL 모드 사용자 입력 요청을 클라이언트에 보냅니다.
4. 사용자가 서드파티 인가 서버와 직접 OAuth 흐름을 완료합니다
5. 서드파티 인가 서버가 MCP 서버로 다시 리디렉션합니다
6. MCP 서버가 사용자의 신원에 바인딩해 서드파티 토큰을 안전하게 저장합니다
7. 이후의 MCP 요청은 서드파티 리소스 서버에 대한 API 접근에 이 저장된 토큰을 활용할 수 있습니다

다음은 이 패턴을 구현하는 방법의 비규범적 예입니다.

```mermaid
sequenceDiagram
    participant User
    participant UserAgent as User Agent (Browser)
    participant 3AS as 3rd Party AS
    participant 3RS as 3rd Party RS
    participant Client as MCP Client
    participant Server as MCP Server

    Client->>Server: tools/call
    Note over Server: Needs 3rd-party authorization for user
    Note over Server: Store state (bind the elicitation request to the user)
    Server->>Client: URLElicitationRequiredError<br> (mode: "url", url: "https://mcp.example.com/connect?...")
    Note over Client: Client notes the tools/call request can be retried later
    Client->>User: Present consent to open URL
    User->>Client: Provide consent
    Client->>UserAgent: Open URL
    Client->>Server: Accept response
    UserAgent->>Server: Load connect route
    Note over Server: Confirm: user is logged into MCP Server or MCP AS<br>Confirm: elicitation user matches session user
    Server->>UserAgent: Redirect to third-party authorization endpoint
    UserAgent->>3AS: Load authorize route
    Note over 3AS,User: User interaction (OAuth flow):<br>User consents to scoped MCP Server access
    3AS->>UserAgent: redirect to MCP Server's redirect_uri
    UserAgent->>Server: load redirect_uri page
    Note over Server: Confirm: redirect_uri belongs to MCP Server
    Server->>3AS: Exchange authorization code for  OAuth tokens
    3AS->>Server: Grants tokens
    Note over Server: Bind tokens to MCP user identity
    Server-->>Client: notifications/elicitation/complete (optional)
    Client->>Server: Retry tools/call
    Note over Server: Retrieve token bound to user identity
    Server->>3RS: Call 3rd-party API
```

이 패턴은 명확한 보안 경계를 유지하면서 사용자 인가가 필요한 서드파티 서비스와의 풍부한 통합을 가능하게 합니다.

## 오류 처리

서버는 일반적인 실패 사례에 반드시 표준 JSON-RPC 오류를 반환해야 합니다(**MUST**).

- 사용자 입력 요청이 완료될 때까지 요청을 처리할 수 없음: `-32042`(`URLElicitationRequiredError`)

클라이언트는 일반적인 실패 사례에 반드시 표준 JSON-RPC 오류를 반환해야 합니다(**MUST**).

- 서버가 클라이언트 지원 기능에 선언되지 않은 모드로 `elicitation/create` 요청을 보냄: `-32602`(Invalid params)

## 보안 고려 사항

1. 서버는 사용자 입력 요청을 반드시 클라이언트와 사용자 신원에 바인딩해야 합니다(**MUST**)
1. 클라이언트는 어떤 서버가 정보를 요청하는지 반드시 명확하게 표시해야 합니다(**MUST**)
1. 클라이언트는 사용자 승인 제어를 구현하는 것이 좋습니다(**SHOULD**)
1. 클라이언트는 사용자가 언제든지 사용자 입력 요청을 거절할 수 있게 하는 것이 좋습니다(**SHOULD**)
1. 클라이언트는 속도 제한을 구현하는 것이 좋습니다(**SHOULD**)
1. 클라이언트는 어떤 정보를 왜 요청하는지 명확히 알 수 있는 방식으로 사용자 입력 요청을 표시하는 것이 좋습니다(**SHOULD**)

### 안전한 URL 처리

사용자 입력을 요청하는 MCP 서버는 다음을 따릅니다.

1. URL 모드 사용자 입력 요청에서 클라이언트에 보내는 URL에 자격 증명, 개인 식별 정보 등 최종 사용자에 관한 민감한 정보를 포함해서는 안 됩니다(**MUST NOT**).
2. 악의적인 클라이언트가 사용자를 사칭하는 데 URL을 사용할 수 있으므로, 보호된 리소스에 접근하도록 미리 인증된 URL을 제공해서는 안 됩니다(**MUST NOT**).
3. 폼 모드 사용자 입력 요청의 어떤 필드에도 클릭할 수 있도록 의도된 URL을 포함하지 않는 것이 좋습니다(**SHOULD NOT**).
4. 개발 환경이 아니면 HTTPS URL을 사용하는 것이 좋습니다(**SHOULD**).

이러한 서버 요구 사항은 클라이언트 측 규칙(아래)을 일관되게 적용할 수 있도록, 클라이언트 구현이 언제 사용자에게 URL을 표시할지에 관한 명확한 규칙을 갖게 합니다.

URL 모드 사용자 입력 요청을 구현하는 클라이언트는 사용자가 모르고 악의적인 링크를 클릭하는 것을 방지하기 위해 반드시 URL을 신중하게 처리해야 합니다(**MUST**).

URL 모드 사용자 입력 요청을 처리할 때 MCP 클라이언트는 다음을 따릅니다.

1. URL이나 그 메타데이터를 자동으로 미리 가져와서는 안 됩니다(**MUST NOT**).
2. 사용자의 명시적인 동의 없이 URL을 열어서는 안 됩니다(**MUST NOT**).
3. 동의를 받기 전에 사용자가 확인할 수 있도록 전체 URL을 반드시 표시해야 합니다(**MUST**).
4. 클라이언트나 LLM이 콘텐츠나 사용자 입력을 검사할 수 없는 안전한 방식으로 서버가 제공한 URL을 반드시 열어야 합니다(**MUST**). 예를 들어 iOS에서 [SFSafariViewController](https://developer.apple.com/documentation/safariservices/sfsafariviewcontroller)는 적합하지만 [WkWebView](https://developer.apple.com/documentation/webkit/wkwebview)는 적합하지 않습니다.
5. 하위 도메인 스푸핑을 완화하기 위해 URL의 도메인을 강조 표시하는 것이 좋습니다(**SHOULD**).
6. 모호하거나 의심스러운 URI(예: Punycode가 있는 URI)에 대해 경고하는 것이 좋습니다(**SHOULD**).
7. URL 모드 사용자 입력 요청의 `url` 필드(위에 자세히 설명된 제한 적용)를 제외하고, 사용자 입력 요청의 어떤 필드에서도 URL을 클릭할 수 있게 렌더링하지 않는 것이 좋습니다(**SHOULD NOT**).

### 사용자 식별하기

클라이언트가 제공한 사용자 식별 정보는 위조될 수 있으므로 서버는 서버 측 검증 없이 이에 의존해서는 안 됩니다(**MUST NOT**). 대신 서버는 [보안 모범 사례](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices)를 따르는 것이 좋습니다(**SHOULD**).

비규범적 예는 다음과 같습니다.

- 잘못된 방법: "I am joe@example.com" 같은 사용자 입력을 권위 있는 것으로 취급합니다
- 올바른 방법: 사용자를 식별하는 데 [인가](../basic/authorization.md)에 의존합니다

### 폼 모드 보안

1. 서버는 폼 모드로 민감한 정보(비밀번호, API 키 등)를 요청해서는 안 됩니다(**MUST NOT**)
2. 클라이언트는 제공된 스키마를 기준으로 모든 응답의 유효성을 검사하는 것이 좋습니다(**SHOULD**)
3. 서버는 받은 데이터가 요청된 스키마와 일치하는지 검증하는 것이 좋습니다(**SHOULD**)

#### 피싱

URL 모드 사용자 입력 요청은 공격자가 피해자에게 보내는 데 사용할 수 있는 URL을 반환합니다. MCP 서버는 정보를 받아들이기 전에 URL을 여는 사용자의 신원을 반드시 확인해야 합니다(**MUST**).

일반적으로 신원 확인은 브라우저의 세션 쿠키나 이에 상응하는 것을 통해 [MCP 인가 서버](../basic/authorization.md)를 활용해 사용자를 식별하는 방식으로 이루어집니다.

예를 들어 URL 모드 사용자 입력 요청은 서버가 다른 리소스 서버의 OAuth 클라이언트 역할을 하는 OAuth 흐름을 수행하는 데 사용할 수 있습니다. 적절한 완화 조치가 없으면 다음과 같은 피싱 공격이 가능합니다.

1. 정상 서버에 연결된 악의적인 사용자(Alice)가 사용자 입력 요청을 유발합니다
2. 정상 서버가 서드파티 인가 서버의 OAuth 클라이언트 역할을 하며 인가 URL을 생성합니다
3. Alice의 클라이언트가 URL을 표시하고 동의를 요청합니다
4. Alice는 링크를 클릭하는 대신, 같은 정상 서버의 피해 사용자(Bob)를 속여 링크를 클릭하게 합니다
5. Bob은 정상 서버에 대한 자신의 연결을 인가한다고 생각하면서 링크를 열고 인가를 완료합니다
6. 정상 서버는 서드파티 인가 서버에서 콜백/리디렉션을 받고, 이를 Alice의 요청이라고 가정합니다
7. 서드파티 서버의 토큰이 Bob이 아니라 Alice의 세션과 신원에 바인딩되어 계정 탈취가 발생합니다

이 공격을 방지하기 위해 서버는 사용자 입력 요청을 시작한 사용자(MCP 클라이언트를 통해 서버에 접근하는 최종 사용자)가 인가 흐름을 완료하는 사용자와 같은 사용자인지 반드시 보장해야 합니다(**MUST**).

이를 달성하는 방법은 여러 가지이며, 가장 좋은 방법은 구체적인 구현에 따라 다릅니다.

일반적인 비규범적 예로, MCP 서버가 웹으로 접근 가능하고 서드파티 인가 코드 흐름을 수행하려는 경우를 생각해 보겠습니다. 피싱 공격을 방지하기 위해 서버는 서드파티 인가 엔드포인트가 아니라 `https://mcp.example.com/connect?elicitationId=...`로의 URL 모드 사용자 입력 요청을 만듭니다. 이 "연결 URL"은 페이지를 연 사용자가 사용자 입력 요청이 생성된 대상과 같은 사용자인지 보장해야 합니다. 예를 들어 사용자에게 유효한 세션 쿠키가 있는지, 그 세션 쿠키가 URL 모드 사용자 입력 요청을 생성하기 위해 MCP 클라이언트를 사용하던 사용자와 같은 사용자의 것인지 확인합니다. 이는 MCP 서버의 인가 서버에서 얻은 권위 있는 주체(`sub` 클레임)를 세션 쿠키의 주체와 비교해 수행할 수 있습니다. 그 페이지에서 같은 사용자임을 확인하면 사용자를 `https://example.com/authorize?...`의 서드파티 인가 서버로 보내 일반적인 OAuth 흐름을 완료할 수 있습니다.

다른 경우에는 서버가 웹으로 접근할 수 없어 세션 쿠키로 사용자를 식별하지 못할 수도 있습니다. 이 경우 서버는 사용자 입력 요청 URL을 여는 사용자가 사용자 입력 요청이 생성된 대상과 같은 사용자인지 식별하기 위해 다른 메커니즘을 사용해야 합니다.

모든 구현에서 서버는 사용자의 신원을 판단하는 메커니즘이 공격자가 사용자 입력 요청 URL을 수정할 수 있는 공격에 견딜 수 있도록 반드시 보장해야 합니다(**MUST**).
