<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 작업

!!! note "Note"

    작업(task)은 MCP 명세의 2025-11-25 버전에서 도입되었으며 현재 **실험적**인 기능으로 간주됩니다. 작업의 설계와 동작은 향후 프로토콜 버전에서 발전할 수 있습니다.

Model Context Protocol(MCP)을 사용하면 요청자(통신 방향에 따라 클라이언트나 서버일 수 있음)가 **작업**으로 요청을 증강할 수 있습니다. 작업은 자신이 감싸는 요청의 기반 실행 상태에 관한 정보를 담는 영속적인 상태 머신이며, 요청자의 폴링과 지연된 결과 조회를 위한 것입니다. 각 작업은 수신자가 생성한 **작업 ID**로 고유하게 식별됩니다.

작업은 비용이 큰 계산과 일괄 처리 요청을 나타내는 데 유용하며, 외부 작업(job) API와 매끄럽게 통합됩니다.

## 정의

작업은 당사자를 "요청자" 또는 "수신자"로 나타내며, 정의는 다음과 같습니다.

- **요청자(Requestor):** 작업 증강 요청의 발신자입니다. 클라이언트일 수도 있고 서버일 수도 있습니다. 어느 쪽이든 작업을 만들 수 있습니다.
- **수신자(Receiver):** 작업 증강 요청의 수신자이자 작업을 실행하는 주체입니다. 클라이언트일 수도 있고 서버일 수도 있습니다. 어느 쪽이든 작업을 받아 실행할 수 있습니다.

## 사용자 상호작용 모델

작업은 **요청자가 주도**하도록 설계되었습니다. 요청자는 작업으로 요청을 증강하고 그 작업의 결과를 폴링할 책임이 있습니다. 한편 수신자는 어떤 요청이 작업 기반 실행을 지원하는지(지원하는 요청이 있다면) 엄격히 제어하고 그 작업의 수명 주기를 관리합니다.

이러한 요청자 주도 방식은 결정적인 응답 처리를 보장하고, 요청자만이 조율하기에 충분한 컨텍스트를 가진 동시 요청 전송 같은 정교한 패턴을 가능하게 합니다.

구현은 필요에 맞는 어떤 인터페이스 패턴으로든 자유롭게 작업을 노출할 수 있습니다. 프로토콜 자체는 특정 사용자 상호작용 모델을 강제하지 않습니다.

## 지원 기능

작업 증강 요청을 지원하는 서버와 클라이언트는 초기화 중에 `tasks` 지원 기능을 반드시 선언해야 합니다(**MUST**). `tasks` 지원 기능은 요청 범주별로 구성되며, 불리언 프로퍼티로 어떤 요청 타입이 작업 증강을 지원하는지 나타냅니다.

### 서버 지원 기능

서버는 작업을 지원하는지와, 지원한다면 어떤 서버 측 요청을 작업으로 증강할 수 있는지를 선언합니다.

| 지원 기능 | 설명 |
| --- | --- |
| `tasks.list` | 서버가 `tasks/list` 오퍼레이션을 지원합니다 |
| `tasks.cancel` | 서버가 `tasks/cancel` 오퍼레이션을 지원합니다 |
| `tasks.requests.tools.call` | 서버가 작업 증강 `tools/call` 요청을 지원합니다 |

```json
{
  "capabilities": {
    "tasks": {
      "list": {},
      "cancel": {},
      "requests": {
        "tools": {
          "call": {}
        }
      }
    }
  }
}
```

### 클라이언트 지원 기능

클라이언트는 작업을 지원하는지와, 지원한다면 어떤 클라이언트 측 요청을 작업으로 증강할 수 있는지를 선언합니다.

| 지원 기능 | 설명 |
| --- | --- |
| `tasks.list` | 클라이언트가 `tasks/list` 오퍼레이션을 지원합니다 |
| `tasks.cancel` | 클라이언트가 `tasks/cancel` 오퍼레이션을 지원합니다 |
| `tasks.requests.sampling.createMessage` | 클라이언트가 작업 증강 `sampling/createMessage` 요청을 지원합니다 |
| `tasks.requests.elicitation.create` | 클라이언트가 작업 증강 `elicitation/create` 요청을 지원합니다 |

```json
{
  "capabilities": {
    "tasks": {
      "list": {},
      "cancel": {},
      "requests": {
        "sampling": {
          "createMessage": {}
        },
        "elicitation": {
          "create": {}
        }
      }
    }
  }
}
```

### 지원 기능 협상

초기화 단계에서 양쪽은 어떤 오퍼레이션이 작업 기반 실행을 지원하는지 정하기 위해 `tasks` 지원 기능을 교환합니다. 요청자는 수신자가 대응하는 지원 기능을 선언한 경우에만 작업으로 요청을 증강하는 것이 좋습니다(**SHOULD**).

예를 들어 서버의 지원 기능에 `tasks.requests.tools.call: {}`가 있으면 클라이언트는 `tools/call` 요청을 작업으로 증강할 수 있습니다. 클라이언트의 지원 기능에 `tasks.requests.sampling.createMessage: {}`가 있으면 서버는 `sampling/createMessage` 요청을 작업으로 증강할 수 있습니다.

`capabilities.tasks`가 정의되지 않았으면 상대방은 요청 중에 작업을 만들려고 시도하지 않는 것이 좋습니다(**SHOULD NOT**).

`capabilities.tasks.requests`의 지원 기능 집합은 전체 목록입니다. 요청 타입이 없으면 작업 증강을 지원하지 않습니다.

`capabilities.tasks.list`는 해당 당사자가 `tasks/list` 오퍼레이션을 지원하는지를 제어합니다.

`capabilities.tasks.cancel`은 해당 당사자가 `tasks/cancel` 오퍼레이션을 지원하는지를 제어합니다.

### 도구 수준 협상

도구 호출은 작업 증강에서 특별히 고려됩니다. `tools/list`의 결과에서 도구는 `execution.taskSupport`로 작업 지원을 선언하며, 이 값이 있으면 `"required"`, `"optional"`, `"forbidden"` 중 하나일 수 있습니다.

이는 다음 규칙에 따라 지원 기능에 더해지는 세밀한 계층으로 해석해야 합니다.

1. 서버의 지원 기능에 `tasks.requests.tools.call`이 없으면, 클라이언트는 `execution.taskSupport` 값과 관계없이 해당 서버의 도구에 작업 증강을 사용하려고 시도해서는 안 됩니다(**MUST NOT**).
1. 서버의 지원 기능에 `tasks.requests.tools.call`이 있으면, 클라이언트는 `execution.taskSupport` 값을 고려해 그에 맞게 처리합니다.
    1. `execution.taskSupport`가 없거나 `"forbidden"`이면 클라이언트는 도구를 작업으로 호출하려고 시도해서는 안 됩니다(**MUST NOT**). 클라이언트가 이를 시도하면 서버는 `-32601`(Method not found) 오류를 반환하는 것이 좋습니다(**SHOULD**). 이것이 기본 동작입니다.
    1. `execution.taskSupport`가 `"optional"`이면 클라이언트는 도구를 작업으로 호출하거나 일반 요청으로 호출할 수 있습니다(**MAY**).
    1. `execution.taskSupport`가 `"required"`이면 클라이언트는 반드시 도구를 작업으로 호출해야 합니다(**MUST**). 클라이언트가 이를 시도하지 않으면 서버는 반드시 `-32601`(Method not found) 오류를 반환해야 합니다(**MUST**).

## 프로토콜 메시지

### 작업 만들기

작업 증강 요청은 일반 요청과 다른 2단계 응답 패턴을 따릅니다.

- **일반 요청**: 서버가 요청을 처리하고 실제 오퍼레이션 결과를 직접 반환합니다.
- **작업 증강 요청**: 서버가 요청을 수락하고 작업 데이터가 담긴 `CreateTaskResult`를 즉시 반환합니다. 실제 오퍼레이션 결과는 나중에 작업이 완료된 뒤 `tasks/result`를 통해 사용할 수 있습니다.

작업을 만들려면 요청자가 요청 매개변수에 `task` 필드를 포함한 요청을 보냅니다. 요청자는 생성 이후 원하는 작업 수명 기간(밀리초)을 나타내는 `ttl` 값을 포함할 수 있습니다(**MAY**).

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "city": "New York"
    },
    "task": {
      "ttl": 60000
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
    "task": {
      "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
      "status": "working",
      "statusMessage": "The operation is now in progress.",
      "createdAt": "2025-11-25T10:30:00Z",
      "lastUpdatedAt": "2025-11-25T10:40:00Z",
      "ttl": 60000,
      "pollInterval": 5000
    }
  }
}
```

수신자가 작업 증강 요청을 수락하면 작업 데이터가 담긴 [`CreateTaskResult`](../../schema.md#createtaskresult)를 반환합니다. 응답에는 실제 오퍼레이션 결과가 포함되지 않습니다. 실제 결과(예: `tools/call`의 도구 결과)는 작업이 완료된 뒤 `tasks/result`를 통해서만 사용할 수 있습니다.

!!! note "Note"

    `tools/call` 요청에 대한 응답으로 작업이 만들어지면, 호스트 애플리케이션은 작업이 실행되는 동안 모델에 제어권을 돌려주고 싶을 수 있습니다. 이렇게 하면 모델은 작업이 완료되기를 기다리는 동안 다른 요청을 계속 처리하거나 추가 작업을 수행할 수 있습니다.

    이 패턴을 지원하기 위해 서버는 `CreateTaskResult`의 `_meta` 필드에 선택적 `io.modelcontextprotocol/model-immediate-response` 키를 제공할 수 있습니다. 이 키의 값은 모델에 즉시 도구 결과로 전달하기 위한 문자열이어야 합니다. 서버가 이 필드를 제공하지 않으면 호스트 애플리케이션은 미리 정의된 자체 메시지로 대체할 수 있습니다.

    이 안내는 구속력이 없으며 특정 사용 사례를 고려한 잠정적인 로직입니다. 이 동작은 향후 프로토콜 버전에서 `CreateTaskResult`의 일부로 공식화되거나 수정될 수 있습니다.

### 작업 가져오기

!!! note "Note"

    Streamable HTTP(SSE) 트랜스포트에서 클라이언트는 `tasks/get` 요청에 대한 응답으로 서버가 연 SSE 스트림의 연결을 언제든지 끊을 수 있습니다(**MAY**).

    이 참고 사항은 SSE 스트림의 구체적인 사용법을 규정하지 않지만, 모든 구현은 기존 [Streamable HTTP 트랜스포트 명세](../transports.md#sending-messages-to-the-server)를 반드시 계속 준수해야 합니다(**MUST**).

요청자는 [`tasks/get`](../../schema.md#tasks%2Fget) 요청을 보내 작업 완료를 폴링합니다. 요청자는 폴링 빈도를 결정할 때 응답에 제공된 `pollInterval`을 준수하는 것이 좋습니다(**SHOULD**).

요청자는 작업이 종료 상태(`completed`, `failed`, `cancelled`)에 도달하거나 [`input_required`](#input-required-status) 상태를 만날 때까지 폴링을 계속하는 것이 좋습니다(**SHOULD**). `tasks/result`를 호출한다고 해서 요청자가 폴링을 중지해야 하는 것은 아닙니다. 요청자는 `tasks/result`가 완료되기를 적극적으로 기다리고 있지 않다면 `tasks/get`으로 작업 상태를 계속 폴링하는 것이 좋습니다(**SHOULD**).

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tasks/get",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "working",
    "statusMessage": "The operation is now in progress.",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttl": 30000,
    "pollInterval": 5000
  }
}
```

### 작업 결과 가져오기

!!! note "Note"

    Streamable HTTP(SSE) 트랜스포트에서 클라이언트는 `tasks/result` 요청에 대한 응답으로 서버가 연 SSE 스트림의 연결을 언제든지 끊을 수 있습니다(**MAY**).

    이 참고 사항은 SSE 스트림의 구체적인 사용법을 규정하지 않지만, 모든 구현은 기존 [Streamable HTTP 트랜스포트 명세](../transports.md#sending-messages-to-the-server)를 반드시 계속 준수해야 합니다(**MUST**).

작업이 완료된 뒤 오퍼레이션 결과는 [`tasks/result`](../../schema.md#tasks%2Fresult)로 가져옵니다. 이는 작업 데이터만 담긴 초기 `CreateTaskResult` 응답과 다릅니다. 결과 구조는 원래 요청 타입과 일치합니다(예: `tools/call`의 경우 `CallToolResult`).

완료된 작업의 결과를 가져오려면 요청자가 `tasks/result` 요청을 보낼 수 있습니다.

`tasks/result`는 작업이 종료 상태에 도달할 때까지 차단되지만, 이전 `tasks/result` 요청이 실패하거나 취소된 경우처럼 요청자가 결과를 기다리며 적극적으로 차단되어 있지 않다면 `tasks/get`으로 폴링을 병렬로 계속할 수 있습니다. 이를 통해 요청자는 `tasks/result`를 호출한 뒤에도 작업이 실행되는 동안 상태 변경을 모니터링하거나 진행 상황 업데이트를 표시할 수 있습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tasks/result",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Current weather in New York:\nTemperature: 72°F\nConditions: Partly cloudy"
      }
    ],
    "isError": false,
    "_meta": {
      "io.modelcontextprotocol/related-task": {
        "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
      }
    }
  }
}
```

### 작업 상태 알림

작업 상태가 변경되면 수신자는 변경을 요청자에게 알리기 위해 [`notifications/tasks/status`](../../schema.md#notifications%2Ftasks%2Fstatus) 알림을 보낼 수 있습니다(**MAY**). 이 알림에는 전체 작업 상태가 포함됩니다.

**알림:**

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tasks/status",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "completed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttl": 60000,
    "pollInterval": 5000
  }
}
```

알림에는 업데이트된 `status`와 (있는 경우) `statusMessage`를 포함한 전체 [`Task`](../../schema.md#task) 객체가 있습니다. 이를 통해 요청자는 추가로 `tasks/get` 요청을 하지 않고도 완전한 작업 상태에 접근할 수 있습니다.

이 알림은 선택 사항이므로 요청자는 이 알림을 받는 것에 의존해서는 안 됩니다(**MUST NOT**). 수신자는 상태 알림을 보낼 필요가 없으며 특정 상태 전환에 대해서만 보내기로 선택할 수 있습니다. 요청자는 상태 업데이트를 확실히 받기 위해 `tasks/get`으로 폴링을 계속하는 것이 좋습니다(**SHOULD**).

### 작업 목록 가져오기

작업 목록을 가져오려면 요청자가 [`tasks/list`](../../schema.md#tasks%2Flist) 요청을 보낼 수 있습니다. 이 오퍼레이션은 페이지네이션을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tasks/list",
  "params": {
    "cursor": "optional-cursor-value"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "tasks": [
      {
        "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
        "status": "working",
        "createdAt": "2025-11-25T10:30:00Z",
        "lastUpdatedAt": "2025-11-25T10:40:00Z",
        "ttl": 30000,
        "pollInterval": 5000
      },
      {
        "taskId": "abc123-def456-ghi789",
        "status": "completed",
        "createdAt": "2025-11-25T09:15:00Z",
        "lastUpdatedAt": "2025-11-25T10:40:00Z",
        "ttl": 60000
      }
    ],
    "nextCursor": "next-page-cursor"
  }
}
```

### 작업 취소하기

작업을 명시적으로 취소하려면 요청자가 [`tasks/cancel`](../../schema.md#tasks%2Fcancel) 요청을 보낼 수 있습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tasks/cancel",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "result": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "cancelled",
    "statusMessage": "The task was cancelled by request.",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttl": 30000,
    "pollInterval": 5000
  }
}
```

## 동작 요구 사항

이 요구 사항은 작업 증강 요청의 수신을 지원하는 모든 당사자에게 적용됩니다.

### 작업 지원과 처리

1. 어떤 요청 타입에 대해 작업 지원 기능을 선언하지 않은 수신자는 작업 증강 메타데이터가 있더라도 무시하고 해당 타입의 요청을 반드시 일반적으로 처리해야 합니다(**MUST**).
1. 어떤 요청 타입에 대해 작업 지원 기능을 선언한 수신자는 작업으로 증강되지 않은 요청에 오류를 반환해 요청자가 작업 증강을 사용하도록 요구할 수 있습니다(**MAY**).

### 작업 ID 요구 사항

1. 작업 ID는 반드시 문자열 값이어야 합니다(**MUST**).
1. 작업 ID는 반드시 작업을 만들 때 수신자가 생성해야 합니다(**MUST**).
1. 작업 ID는 수신자가 제어하는 모든 작업에서 반드시 고유해야 합니다(**MUST**).

### 작업 상태 수명 주기

1. 작업은 만들어질 때 반드시 `working` 상태로 시작해야 합니다(**MUST**).
1. 수신자는 반드시 다음 유효한 경로로만 작업을 전환해야 합니다(**MUST**).
    1. `working`에서: `input_required`, `completed`, `failed`, `cancelled`로 이동할 수 있습니다
    1. `input_required`에서: `working`, `completed`, `failed`, `cancelled`로 이동할 수 있습니다
    1. 상태가 `completed`, `failed`, `cancelled`인 작업은 종료 상태이며 다른 어떤 상태로도 전환해서는 안 됩니다(**MUST NOT**)

**작업 상태의 상태 다이어그램:**

```mermaid
stateDiagram-v2
    [*] --> working

    working --> input_required
    working --> terminal

    input_required --> working
    input_required --> terminal

    terminal --> [*]

    note right of terminal
        Terminal states:
        • completed
        • failed
        • cancelled
    end note
```

### 입력 필요 상태

!!! note "Note"

    Streamable HTTP(SSE) 트랜스포트에서 서버는 응답 메시지를 전달한 뒤 SSE 스트림을 닫는 경우가 많아, 이후의 작업 메시지에 어떤 스트림이 사용되는지 모호해질 수 있습니다.

    서버는 클라이언트로 보낼 메시지를 큐에 넣어 다른 응답과 함께 작업 관련 메시지를 사이드 채널로 전달하는 방식으로 이를 처리할 수 있습니다.

    서버는 작업 폴링과 결과 조회 중에 SSE 스트림을 관리하는 방법을 유연하게 정할 수 있으며, 클라이언트는 HTTP GET 스트림을 포함한 어떤 SSE 스트림으로든 메시지가 전달될 것으로 예상하는 것이 좋습니다(**SHOULD**). 가능한 방식 중 하나는 `tasks/result`에서 SSE 스트림을 유지하는 것입니다(`input_required` 상태에 관한 참고 사항 참고). 클라이언트가 결과를 폴링하겠다는 의사를 나타냈으므로, 서버는 가능하면 `tasks/get` 요청에 대한 응답으로 SSE 스트림으로 업그레이드하지 않는 것이 좋습니다(**SHOULD NOT**).

    이 참고 사항은 SSE 스트림의 구체적인 사용법을 규정하지 않지만, 모든 구현은 기존 [Streamable HTTP 트랜스포트 명세](../transports.md#sending-messages-to-the-server)를 반드시 계속 준수해야 합니다(**MUST**).

1. 작업 수신자가 작업을 완료하는 데 필요한, 요청자에게 보낼 메시지를 가지고 있으면 수신자는 작업을 `input_required` 상태로 옮기는 것이 좋습니다(**SHOULD**).
1. 수신자는 요청을 작업과 연관시키기 위해 요청에 `io.modelcontextprotocol/related-task` 메타데이터를 반드시 포함해야 합니다(**MUST**).
1. 요청자가 `input_required` 상태를 만나면 선제적으로 `tasks/result`를 호출하는 것이 좋습니다(**SHOULD**).
1. 수신자가 필요한 입력을 모두 받으면 작업은 `input_required` 상태에서 벗어나는(일반적으로 `working`으로 돌아가는) 것이 좋습니다(**SHOULD**).

### TTL과 리소스 관리

1. 수신자는 작업이 만들어진 시점을 나타내기 위해 모든 작업 응답에 [ISO 8601](https://datatracker.ietf.org/doc/html/rfc3339#section-5) 형식의 `createdAt` 타임스탬프를 반드시 포함해야 합니다(**MUST**).
1. 수신자는 작업이 마지막으로 업데이트된 시점을 나타내기 위해 모든 작업 응답에 [ISO 8601](https://datatracker.ietf.org/doc/html/rfc3339#section-5) 형식의 `lastUpdatedAt` 타임스탬프를 반드시 포함해야 합니다(**MUST**).
1. 수신자는 요청된 `ttl` 기간을 재정의할 수 있습니다(**MAY**).
1. 수신자는 `tasks/get` 응답에 실제 `ttl` 기간(무제한이면 `null`)을 반드시 포함해야 합니다(**MUST**).
1. 작업의 `ttl` 수명이 지나면 수신자는 작업 상태와 관계없이 작업과 그 결과를 삭제할 수 있습니다(**MAY**).
1. 수신자는 폴링 간격을 제안하기 위해 `tasks/get` 응답에 `pollInterval` 값(밀리초)을 포함할 수 있습니다(**MAY**). 요청자는 이 값이 제공되면 준수하는 것이 좋습니다(**SHOULD**).

### 결과 조회

1. 작업 증강 요청을 수락한 수신자는 반드시 `CreateTaskResult`를 응답으로 반환해야 합니다(**MUST**). 이 결과는 작업을 수락한 뒤 가능한 한 빨리 반환하는 것이 좋습니다(**SHOULD**).
1. 수신자가 종료 상태(`completed`, `failed`, `cancelled`)인 작업에 대한 `tasks/result` 요청을 받으면, 성공 결과든 JSON-RPC 오류든 반드시 기반 요청의 최종 결과를 반환해야 합니다(**MUST**).
1. 수신자가 종료 상태가 아닌 다른 상태(`working` 또는 `input_required`)인 작업에 대한 `tasks/result` 요청을 받으면, 작업이 종료 상태에 도달할 때까지 반드시 응답을 차단해야 합니다(**MUST**).
1. 종료 상태인 작업의 경우 수신자는 성공 결과든 JSON-RPC 오류든 반드시 기반 요청이 반환했을 내용을 정확히 그대로 `tasks/result`에서 반환해야 합니다(**MUST**).

### 작업 관련 메시지 연관시키기

1. 작업과 관련된 모든 요청, 알림, 응답은 `_meta` 필드에 `io.modelcontextprotocol/related-task` 키를 반드시 포함해야 하며(**MUST**), 그 값은 연관된 작업 ID와 일치하는 `taskId`가 있는 객체로 설정합니다.
    1. 예를 들어 작업 증강 도구 호출이 의존하는 사용자 입력 요청은 반드시 해당 도구 호출의 작업과 같은 관련 작업 ID를 공유해야 합니다(**MUST**).
1. `tasks/get`, `tasks/result`, `tasks/cancel` 오퍼레이션의 경우, 대상 작업을 식별하는 신뢰할 수 있는 원천으로 반드시 요청의 `taskId` 매개변수를 사용해야 합니다(**MUST**). 요청자는 이러한 요청에 `io.modelcontextprotocol/related-task` 메타데이터를 포함하지 않는 것이 좋으며(**SHOULD NOT**), 수신자는 이러한 메타데이터가 있으면 반드시 무시하고 RPC 메서드 매개변수를 우선해야 합니다(**MUST**).
    마찬가지로 `tasks/get`, `tasks/list`, `tasks/cancel` 오퍼레이션의 경우, `taskId`가 이미 응답 구조에 있으므로 수신자는 결과 메시지에 `io.modelcontextprotocol/related-task` 메타데이터를 포함하지 않는 것이 좋습니다(**SHOULD NOT**).

### 작업 알림

1. 수신자는 작업의 상태가 변경되면 `notifications/tasks/status` 알림을 보낼 수 있습니다(**MAY**).
1. `notifications/tasks/status` 알림은 선택 사항이므로 요청자는 이를 받는 것에 의존해서는 안 됩니다(**MUST NOT**).
1. `notifications/tasks/status` 알림을 보낼 때는 작업 ID가 이미 알림 매개변수에 있으므로 `io.modelcontextprotocol/related-task` 메타데이터를 포함하지 않는 것이 좋습니다(**SHOULD NOT**).

### 작업 진행 상황 알림

작업 증강 요청은 [진행 상황](progress.md) 명세에 정의된 진행 상황 알림을 지원합니다. 초기 요청에서 제공된 `progressToken`은 작업의 수명 전체에 걸쳐 유효합니다.

### 작업 목록

1. 수신자는 단일 응답에 반환되는 작업의 수를 제한하기 위해 커서 기반 페이지네이션을 사용하는 것이 좋습니다(**SHOULD**).
1. 사용 가능한 작업이 더 있으면 수신자는 응답에 `nextCursor`를 반드시 포함해야 합니다(**MUST**).
1. 요청자는 커서를 반드시 불투명한 토큰으로 취급하고 파싱하거나 수정하려고 시도하지 않아야 합니다(**MUST**).
1. 요청자가 `tasks/get`으로 가져올 수 있는 작업은 해당 요청자가 `tasks/list`로도 반드시 가져올 수 있어야 합니다(**MUST**).

### 작업 취소

1. 수신자는 이미 종료 상태(`completed`, `failed`, `cancelled`)인 작업에 대한 취소 요청을 반드시 오류 코드 `-32602`(Invalid params)로 거부해야 합니다(**MUST**).
1. 유효한 취소 요청을 받으면 수신자는 작업 실행을 중지하려고 시도하는 것이 좋으며(**SHOULD**), 응답을 보내기 전에 반드시 작업을 `cancelled` 상태로 전환해야 합니다(**MUST**).
1. 작업이 취소되면 실행이 계속되어 완료되거나 실패하더라도 반드시 `cancelled` 상태를 유지해야 합니다(**MUST**).
1. `tasks/cancel` 오퍼레이션은 삭제 동작을 정의하지 않습니다. 하지만 수신자는 취소 직후나 작업의 `ttl`이 만료된 뒤를 포함해 언제든지 재량에 따라 취소된 작업을 삭제할 수 있습니다(**MAY**).
1. 요청자는 취소된 작업이 특정 기간 동안 보존된다는 것에 의존하지 않는 것이 좋으며(**SHOULD NOT**), 필요한 정보는 취소하기 전에 가져오는 것이 좋습니다.

## 메시지 흐름

### 기본 작업 수명 주기

```mermaid
sequenceDiagram
    participant C as Client (Requestor)
    participant S as Server (Receiver)
    Note over C,S: 1. Task Creation
    C->>S: Request with task field (ttl)
    activate S
    S->>C: CreateTaskResult (taskId, status: working, ttl, pollInterval)
    deactivate S
    Note over C,S: 2. Task Polling
    C->>S: tasks/get (taskId)
    activate S
    S->>C: working
    deactivate S
    Note over S: Task processing continues...
    C->>S: tasks/get (taskId)
    activate S
    S->>C: working
    deactivate S
    Note over S: Task completes
    C->>S: tasks/get (taskId)
    activate S
    S->>C: completed
    deactivate S
    Note over C,S: 3. Result Retrieval
    C->>S: tasks/result (taskId)
    activate S
    S->>C: Result content
    deactivate S
    Note over C,S: 4. Cleanup
    Note over S: After ttl period from creation, task is cleaned up
```

### 사용자 입력 요청이 있는 작업 증강 도구 호출

```mermaid
sequenceDiagram
    participant U as User
    participant LLM
    participant C as Client (Requestor)
    participant S as Server (Receiver)

    Note over LLM,C: LLM initiates request
    LLM->>C: Request operation

    Note over C,S: Client augments with task
    C->>S: tools/call (ttl: 3600000)
    activate S
    S->>C: CreateTaskResult (task-123, status: working)
    deactivate S

    Note over LLM,C: Client continues processing other requests<br/>while task executes in background
    LLM->>C: Request other operation
    C->>LLM: Other operation result

    Note over C,S: Client polls for status
    C->>S: tasks/get (task-123)
    activate S
    S->>C: working
    deactivate S

    Note over S: Server needs information from client<br/>Task moves to input_required

    Note over C,S: Client polls and discovers input_required
    C->>S: tasks/get (task-123)
    activate S
    S->>C: input_required
    deactivate S

    Note over C,S: Client opens result stream
    C->>S: tasks/result (task-123)
    activate S
    S->>C: elicitation/create (related-task: task-123)
    activate C
    C->>U: Prompt user for input
    U->>C: Provide information
    C->>S: elicitation response (related-task: task-123)
    deactivate C
    deactivate S

    Note over C,S: Client closes result stream and resumes polling

    Note over S: Task continues processing...<br/>Task moves back to working

    C->>S: tasks/get (task-123)
    activate S
    S->>C: working
    deactivate S

    Note over S: Task completes

    Note over C,S: Client polls and discovers completion
    C->>S: tasks/get (task-123)
    activate S
    S->>C: completed
    deactivate S

    Note over C,S: Client retrieves final results
    C->>S: tasks/result (task-123)
    activate S
    S->>C: Result content
    deactivate S
    C->>LLM: Process result

    Note over S: Results retained for ttl period from creation
```

### 작업 증강 샘플링 요청

```mermaid
sequenceDiagram
    participant U as User
    participant LLM
    participant C as Client (Receiver)
    participant S as Server (Requestor)

    Note over S: Server decides to initiate request

    Note over S,C: Server requests client operation (task-augmented)
    S->>C: sampling/createMessage (ttl: 3600000)
    activate C
    C->>S: CreateTaskResult (request-789, status: working)
    deactivate C

    Note over S: Server continues processing<br/>while waiting for result

    Note over S,C: Server polls for result
    S->>C: tasks/get (request-789)
    activate C
    C->>S: working
    deactivate C

    Note over C,U: Client may present request to user
    C->>U: Review request
    U->>C: Approve request

    Note over C,LLM: Client may involve LLM
    C->>LLM: Request completion
    LLM->>C: Return completion

    Note over C,U: Client may present result to user
    C->>U: Review result
    U->>C: Approve result

    Note over S,C: Server polls and discovers completion
    S->>C: tasks/get (request-789)
    activate C
    C->>S: completed
    deactivate C

    Note over S,C: Server retrieves result
    S->>C: tasks/result (request-789)
    activate C
    C->>S: Result content
    deactivate C

    Note over S: Server continues processing

    Note over C: Results retained for ttl period from creation
```

### 작업 취소 흐름

```mermaid
sequenceDiagram
    participant C as Client (Requestor)
    participant S as Server (Receiver)

    Note over C,S: 1. Task Creation
    C->>S: tools/call (request ID: 42, ttl: 60000)
    activate S
    S->>C: CreateTaskResult (task-123, status: working)
    deactivate S

    Note over C,S: 2. Task Processing
    C->>S: tasks/get (task-123)
    activate S
    S->>C: working
    deactivate S

    Note over C,S: 3. Client Cancellation
    Note over C: User requests cancellation
    C->>S: tasks/cancel (taskId: task-123)
    activate S

    Note over S: Server stops execution (best effort)
    Note over S: Task moves to cancelled status

    S->>C: Task (status: cancelled)
    deactivate S

    Note over C: Client receives confirmation

    Note over S: Server may delete task at its discretion
```

## 데이터 타입

### 작업

작업은 요청의 실행 상태를 나타냅니다. 작업 상태에는 다음이 포함됩니다.

- `taskId`: 작업의 고유 식별자
- `status`: 작업 실행의 현재 상태
- `statusMessage`: 현재 상태를 설명하는, 사람이 읽을 수 있는 선택적 메시지(실패한 작업의 오류 세부 정보를 포함해 어떤 상태에든 있을 수 있음)
- `createdAt`: 작업이 만들어진 시점의 ISO 8601 타임스탬프
- `ttl`: 생성 후 작업이 삭제될 수 있을 때까지의 시간(밀리초)
- `pollInterval`: 상태 확인 사이의 권장 시간(밀리초)
- `lastUpdatedAt`: 작업 상태가 마지막으로 업데이트된 시점의 ISO 8601 타임스탬프

### 작업 상태

작업은 다음 상태 중 하나일 수 있습니다.

- `working`: 요청이 현재 처리되고 있습니다.
- `input_required`: 수신자에게 요청자의 입력이 필요합니다. 작업이 종료 상태에 도달하지 않았더라도 요청자는 입력 요청을 받기 위해 `tasks/result`를 호출하는 것이 좋습니다.
- `completed`: 요청이 성공적으로 완료되었으며 결과를 사용할 수 있습니다.
- `failed`: 연관된 요청이 성공적으로 완료되지 않았습니다. 특히 도구 호출의 경우 도구 호출 결과의 `isError`가 true로 설정된 경우도 포함됩니다.
- `cancelled`: 요청이 완료되기 전에 취소되었습니다.

### 작업 매개변수

작업 실행으로 요청을 증강할 때는 요청 매개변수에 `task` 필드를 포함합니다.

```json
{
  "task": {
    "ttl": 60000
  }
}
```

필드는 다음과 같습니다.

- `ttl`(number, 선택): 생성 시점부터 작업을 보존하도록 요청하는 기간(밀리초)

### 관련 작업 메타데이터

작업과 연관된 모든 요청, 응답, 알림은 `_meta`에 `io.modelcontextprotocol/related-task` 키를 반드시 포함해야 합니다(**MUST**).

```json
{
  "io.modelcontextprotocol/related-task": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

이는 전체 요청 수명 주기에 걸쳐 메시지를 원래 작업과 연관시킵니다.

`tasks/get`, `tasks/list`, `tasks/cancel` 오퍼레이션의 경우, `taskId`가 이미 메시지 구조에 있으므로 요청자와 수신자는 메시지에 이 메타데이터를 포함하지 않는 것이 좋습니다(**SHOULD NOT**). `tasks/result` 오퍼레이션은 결과 구조 자체에 작업 ID가 없으므로 응답에 이 메타데이터를 반드시 포함해야 합니다(**MUST**).

## 오류 처리

작업은 두 가지 오류 보고 메커니즘을 사용합니다.

1. **프로토콜 오류**: 프로토콜 수준의 문제에 대한 표준 JSON-RPC 오류
1. **작업 실행 오류**: 작업 상태를 통해 보고되는, 기반 요청 실행의 오류

### 프로토콜 오류

수신자는 다음 프로토콜 오류 사례에 반드시 표준 JSON-RPC 오류를 반환해야 합니다(**MUST**).

- `tasks/get`, `tasks/result`, `tasks/cancel`의 `taskId`가 유효하지 않거나 존재하지 않음: `-32602`(Invalid params)
- `tasks/list`의 커서가 유효하지 않거나 존재하지 않음: `-32602`(Invalid params)
- 이미 종료 상태인 작업을 취소하려고 시도함: `-32602`(Invalid params)
- 내부 오류: `-32603`(Internal error)

또한 수신자는 다음 오류를 반환할 수 있습니다(**MAY**).

- 수신자가 해당 요청 타입에 작업 증강을 요구하는데 작업으로 증강되지 않은 요청을 받음: `-32600`(Invalid request)

수신자는 오류의 원인을 설명하는 유용한 오류 메시지를 제공하는 것이 좋습니다(**SHOULD**).

**예: 작업 증강 필요**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Task augmentation required for tools/call requests"
  }
}
```

**예: 작업을 찾을 수 없음**

```json
{
  "jsonrpc": "2.0",
  "id": 70,
  "error": {
    "code": -32602,
    "message": "Failed to retrieve task: Task not found"
  }
}
```

**예: 작업 만료됨**

```json
{
  "jsonrpc": "2.0",
  "id": 71,
  "error": {
    "code": -32602,
    "message": "Failed to retrieve task: Task has expired"
  }
}
```

!!! note "Note"

    수신자는 작업을 무기한 보존할 필요가 없습니다. 만료된 작업을 제거했다면 작업을 찾을 수 없다는 오류를 반환하는 것은 명세를 준수하는 동작입니다.

**예: 작업 취소 거부됨(이미 종료됨)**

```json
{
  "jsonrpc": "2.0",
  "id": 74,
  "error": {
    "code": -32602,
    "message": "Cannot cancel task: already in terminal status 'completed'"
  }
}
```

### 작업 실행 오류

기반 요청이 성공적으로 완료되지 않으면 작업은 `failed` 상태로 이동합니다. 여기에는 요청 실행 중의 JSON-RPC 프로토콜 오류나, 특히 도구 호출의 경우 도구 결과의 `isError`가 true로 설정된 경우가 포함됩니다. `tasks/get` 응답에는 실패에 관한 진단 정보가 담긴 `statusMessage` 필드를 포함하는 것이 좋습니다(**SHOULD**).

**예: 실행 오류가 있는 작업**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f820fe840",
    "status": "failed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttl": 30000,
    "statusMessage": "Tool execution failed: API rate limit exceeded"
  }
}
```

도구 호출 요청을 감싸는 작업의 경우, 도구 결과의 `isError`가 `true`로 설정되면 작업은 `failed` 상태에 도달하는 것이 좋습니다.

`tasks/result` 엔드포인트는 기반 요청이 반환했을 내용을 정확히 그대로 반환합니다.

- 기반 요청의 결과가 JSON-RPC 오류이면 `tasks/result`는 반드시 같은 JSON-RPC 오류를 반환해야 합니다(**MUST**).
- 요청이 JSON-RPC 응답으로 완료되었으면 `tasks/result`는 반드시 그 결과가 담긴 성공적인 JSON-RPC 응답을 반환해야 합니다(**MUST**).

## 보안 고려 사항

### 작업 격리와 접근 제어

작업 ID는 작업 상태와 결과에 접근하는 주요 메커니즘입니다. 적절한 접근 제어가 없으면 작업 ID를 추측하거나 얻을 수 있는 누구나 민감한 정보에 접근하거나 자신이 만들지 않은 작업을 조작할 수 있습니다.

인가 컨텍스트가 제공되면 수신자는 작업을 반드시 해당 컨텍스트에 바인딩해야 합니다(**MUST**).

컨텍스트 바인딩이 모든 애플리케이션에서 현실적인 것은 아닙니다. 일부 MCP 서버는 단일 사용자 도구처럼 인가가 없는 환경에서 동작하거나 인가를 지원하지 않는 트랜스포트를 사용합니다. 이러한 시나리오에서는 작업 ID를 추측할 수 있는 모든 요청자가 작업 결과에 접근할 수 있으므로, 수신자는 이 제한 사항을 명확히 문서화하는 것이 좋습니다(**SHOULD**). 컨텍스트 바인딩을 사용할 수 없으면 수신자는 추측을 방지하기에 충분한 엔트로피를 가진 암호학적으로 안전한 작업 ID를 반드시 생성해야 하며(**MUST**), 노출 기간을 줄이기 위해 더 짧은 TTL 기간 사용을 고려하는 것이 좋습니다. 또한 작업 ID의 엔트로피와 관계없이 작업 목록은 모든 요청자에게 작업 메타데이터를 노출하므로, 요청자를 식별할 수 없는 수신자는 `tasks.list` 지원 기능을 선언하지 않는 것이 좋습니다(**SHOULD NOT**).

컨텍스트 바인딩을 사용할 수 있으면 수신자는 요청자와 같은 인가 컨텍스트에 속하지 않는 작업에 대한 `tasks/get`, `tasks/result`, `tasks/cancel` 요청을 반드시 거부해야 합니다(**MUST**). `tasks/list` 요청의 경우 수신자는 반환되는 작업 목록에 요청자의 인가 컨텍스트와 연관된 작업만 포함되도록 반드시 보장해야 합니다(**MUST**).

또한 수신자는 서비스 거부 공격과 열거 공격을 방지하기 위해 작업 오퍼레이션에 속도 제한을 구현하는 것이 좋습니다(**SHOULD**).

### 리소스 관리

1. 수신자는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    1. 요청자별 동시 작업 수에 한도를 강제합니다
    1. 리소스가 무기한 보존되는 것을 방지하기 위해 최대 `ttl` 기간을 강제합니다
    1. 리소스를 확보하기 위해 만료된 작업을 신속히 정리합니다
    1. 지원하는 최대 `ttl` 기간을 문서화합니다
    1. 요청자별 최대 동시 작업 수를 문서화합니다
    1. 리소스 사용량에 대한 모니터링과 경보를 구현합니다

### 감사와 로깅

1. 수신자는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    1. 감사 목적으로 작업 생성, 완료, 조회 이벤트를 로그에 기록합니다
    1. 사용할 수 있으면 로그에 인증 컨텍스트를 포함합니다
    1. 의심스러운 패턴을 모니터링합니다(예: 다수의 작업 조회 실패, 지나친 폴링)
1. 요청자는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    1. 디버깅과 감사 목적으로 작업 수명 주기 이벤트를 로그에 기록합니다
    1. 작업 ID와 연관된 오퍼레이션을 추적합니다
