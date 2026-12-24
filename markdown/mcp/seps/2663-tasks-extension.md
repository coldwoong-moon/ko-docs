<!-- 원문: https://modelcontextprotocol.io/seps/2663-tasks-extension | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2663: 작업 확장

작업 확장

Final

Extensions Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2663 |
| **제목** | 작업 확장 |
| **상태** | Final |
| **유형** | Extensions Track |
| **작성일** | 2026-04-27 |
| **작성자** | Luca Chang ([@LucaButBoring](https://github.com/LucaButBoring)), Caitie McCaffrey ([@CaitieM20](https://github.com/CaitieM20)); Agents 워킹 그룹을 대표하여 |
| **후원자** | Caitie McCaffrey ([@CaitieM20](https://github.com/CaitieM20)) |
| **PR** | [#2663](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2663) |

---

## 초록

이 SEP는 서버가 `tools/call` 요청에 최종 결과 대신 비동기 *작업 핸들*로 응답하고, 클라이언트가 폴링으로 최종 결과를 가져올 수 있게 하는 확장을 정의합니다. 이 확장은 세 가지 메서드 `tasks/get`, `tasks/update`, `tasks/cancel`과 다형적 결과 판별자(`resultType: "task"`), 그리고 작업 상태, 진행 중인 서버에서 클라이언트로의 요청, 최종 결과나 오류를 담는 `Task` 형태를 도입합니다. 작업 생성은 서버가 주도합니다. 클라이언트는 요청별 지원 기능에 이 확장을 포함해 지원 여부를 알리고, 서버는 작업을 실제로 만들지를 요청별로 결정합니다.

작업은 MCP의 기초 구성 요소가 될 것이며, 향후 프로토콜 버전에서 지원될 것으로 예상됩니다. `2025-11-25` 명세의 실험적 `tasks` 기능은 프로토콜의 확장 메커니즘을 사용할 수 있게 될 때까지의 임시방편이었습니다. 이제 [확장](https://modelcontextprotocol.io/extensions/overview)이 [공식화](https://modelcontextprotocol.io/seps/2133-extensions.md)되었으므로, 작업을 공식 확장으로 옮기면 이 기능은 핵심 명세의 릴리스 주기에 얽매이지 않고 추가적인 실제 구현 피드백을 바탕으로 성숙하고 발전할 시간을 얻습니다. 확장이 안정되고 널리 채택되면 핵심 프로토콜로 승격하는 것이 목표입니다.

이 제안은 `2025-11-25` 릴리스에서 규정한 버전의 [작업](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks)을 핵심 프로토콜에서 *제거*하고 확장으로 옮깁니다. 또한 그 릴리스 이후의 구현 피드백과, `2026-06-30` 명세에 포함된 기본 프로토콜의 여러 변경 사항을 반영한 작업 업데이트를 제안합니다.

- [SEP-2260: 서버 요청을 클라이언트 요청과 연결하도록 요구](https://modelcontextprotocol.io/seps/2260-Require-Server-requests-to-be-associated-with-Client-requests.md)
- [SEP-2322: 다중 왕복 요청](https://modelcontextprotocol.io/seps/2322-MRTR.md)
- [SEP-2243: Streamable HTTP 트랜스포트를 위한 HTTP 헤더 표준화](https://modelcontextprotocol.io/seps/2243-http-standardization.md)
- [SEP-2567: 명시적 상태 핸들을 통한 세션 없는 MCP](https://modelcontextprotocol.io/seps/2567-sessionless-mcp.md)
- [SEP-2575: MCP를 무상태로 만들기](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)

## 동기

실험적 [작업](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks) 기능은 도구 호출, 사용자 입력 요청, 샘플링의 대체 실행 모드 역할을 했으며, 수신자가 최종 결과가 준비될 때까지 차단하는 대신 폴링 핸들을 반환할 수 있게 했습니다. 구현 경험을 통해 다음과 같은 여러 과제가 드러났습니다.

1. **핸드셰이크가 취약합니다.** 현재 작업은 메서드 수준의 지원 기능(`tasks.requests.tools.call`은 `tools/call`이 작업으로 확장될 수 있음(**MAY**)을 선언함)과 함께, 특정 도구가 그 확장을 받아들이는지 선언하는 도구 수준의 `execution.taskSupport` 필드를 노출합니다. 클라이언트는 요청에 `task` 매개변수를 전달해 자신의 작업 지원을 표현하지만, 메서드나 도구가 작업을 지원하지 않으면 이를 포함해서는 안 됩니다(**MUST NOT**). 따라서 작업을 사용하려는 클라이언트는 작업으로 확장된 요청을 보내기 전에 `tools/list` 호출로 상태를 미리 준비해야 하며, 도구를 동일한 방식으로 처리하기 위해 모든 요청에 무턱대고 `task` 매개변수를 붙일 수 없습니다. 이는 혼란스럽고 암묵적이며 실수하기 쉽습니다.

2. **`tasks/result`는 차단의 함정입니다.** 현재 흐름에서 `input_required`를 관찰한 클라이언트는 서버가 사용자 입력 요청이나 샘플링 요청을 곁들여 보낼 SSE 스트림을 확보할 수 있도록 `tasks/result`를 미리 호출해야 합니다. 그러면 `tasks/result`는 전체 작업이 완료될 때까지 차단됩니다. 이는 많은 클라이언트와 서버가 구현하고 싶어 하지 않는 오래 유지되는 영속 연결을 강제하며, 요청하지 않은 서버에서 클라이언트로의 요청을 전면 금지하는 [SEP-2260](https://modelcontextprotocol.io/seps/2260-Require-Server-requests-to-be-associated-with-Client-requests.md)과 충돌합니다. SEP-2260에 따르면 차단 동작을 정당화하던 SSE 의미 체계는 더 이상 적용되지 않습니다.

3. **`tasks/list`의 범위를 정의할 수 없습니다.** 클라이언트가 접근 권한이 없는 작업을 취소하거나 그 결과를 가져오지 못하게 하려면 모든 작업을 일종의 "인가 컨텍스트"에 묶어야 하며, 그 구현은 기존의 자체 권한 모델에 따라 개별 서버에 맡겨져 있습니다. 하지만 이러한 바인딩을 수행할 수 없는 경우가 많고, 그때는 작업 ID가 오염을 막는 유일한 방어선이 됩니다. 이 시나리오에서는 서버가 `tasks/list`를 지원하는 것 자체가 안전하지 않습니다. 대신 작업을 세션에 묶을 수도 있었지만, [SEP-2567](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2567)은 프로토콜에서 세션을 제거합니다. 서버가 일방적으로 정의할 수 있는 다른 자연스러운 범위는 없습니다. 작업 ID는 서버가 한 번에 하나씩 알아볼 수 있는 추측 불가능한 핸들이 될 수 있지만, 서버는 추가 상태 없이는 서로 관련 없는 두 핸들을 같은 호출자와 안정적으로 연관 지을 수 없습니다.

구현상의 과제 외에도 작업은 또 다른 구조적 문제에 직면해 있습니다. **클라이언트가 호스팅하는 작업을 더 이상 표현할 수 없습니다.** [SEP-1686](https://modelcontextprotocol.io/seps/1686-tasks.md)은 작업이 도구 호출에 결합되는 것을 피하려는 목적 등으로 클라이언트가 사용자 입력 요청과 샘플링을 위한 작업을 호스팅할 수 있게 했습니다. [SEP-2260](https://modelcontextprotocol.io/seps/2260-Require-Server-requests-to-be-associated-with-Client-requests.md)은 요청하지 않은 서버에서 클라이언트로의 요청을 모두 무효로 만듭니다. 클라이언트 호스팅 작업에서 서버가 클라이언트로 보내는 모든 폴링 요청은 정의상 요청하지 않은 것이 됩니다.

이 제안은 기능의 일부 측면을 다시 설계하고 작업을 공식 확장으로 옮겨 위의 문제를 해결하고자 합니다. 작업을 공식 확장으로 다시 정의하면 이 기능은 핵심 명세와 독립적으로 성숙하고 발전할 시간을 더 얻어 채택이 촉진됩니다. 재설계의 일부로 이 제안은 폴링 수명 주기를 `tasks/get`과 새로운 `tasks/update`로 통합해 차단 방식의 `tasks/result` 메서드를 제거합니다. 재설계에서는 서버가 요청받지 않아도(`task` 플래그가 없는 일반 요청에 대한 응답으로) 작업을 반환할 수 있으므로 요청별 사용 선택과 `tools/list` 준비 과정이 없어지고, 대신 확장 지원 기능이 유일한 핸드셰이크 지점이 됩니다. 마지막으로 이 제안은 [SEP-2260](https://modelcontextprotocol.io/seps/2260-Require-Server-requests-to-be-associated-with-Client-requests.md)을 준수하기 위해 클라이언트가 호스팅하는 사용자 입력 요청 및 샘플링 작업을 제거합니다.

## 명세

MCP 작업 확장을 사용하면 특정 요청을 **작업**으로 확장할 수 있습니다. 작업은 자신이 확장하는 요청의 기반 실행 상태에 관한 정보를 담는 영속적인 상태 머신이며, 클라이언트 폴링과 지연된 결과 조회를 위한 것입니다. 각 작업은 서버가 생성한 **작업 ID**로 고유하게 식별됩니다.

작업은 비용이 큰 계산과 일괄 처리 요청을 표현하는 데 유용하며, 외부 작업(job) API에 자연스럽게 대응됩니다.

### 확장 식별자

이 확장은 `io.modelcontextprotocol/tasks`로 식별됩니다.

### 지원 기능 협상

클라이언트와 서버는 각자의 지원 기능 객체에 작업 확장 지원을 선언합니다([SEP-2575: MCP를 무상태로 만들기](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)에서 업데이트된 형식 사용).

```jsonc
// Client to server, in per-request capabilities
{
  // Other request parameters...
  "params": {
    "_meta": {
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/tasks": {},
        },
      },
    },
  },
}
```

```jsonc
// Server to client, in response to server/discover
{
  "result": {
    // Other response parameters...
    "capabilities": {
      "extensions": {
        "io.modelcontextprotocol/tasks": {},
      },
    },
  },
}
```

현재 확장 전용 설정은 정의되어 있지 않습니다. 빈 객체는 지원함을 나타냅니다.

이 확장을 협상한 서버는 지원되는 모든 요청에 대해 자신의 재량에 따라 요청별로 표준 결과(예: `CallToolResult`) 대신 `CreateTaskResult`를 반환할 수 있습니다(**MAY**). 결정은 오직 서버가 합니다. 클라이언트는 요청 자체에 작업 선호를 표시하지 않습니다. 클라이언트가 확장 지원 기능을 선언했다고 해서 그 요청에 대한 응답으로 `CreateTaskResult`를 요구한다는 뜻은 아닙니다.

서버는 이전에 어떤 선언이 있었든, 요청에 확장 지원 기능을 포함하지 않은 클라이언트에 `CreateTaskResult`를 반환해서는 안 됩니다(**MUST NOT**). 이 확장을 협상한 클라이언트는 자신이 보내는 지원되는 모든 요청에 대한 응답으로 `CallToolResult`와 `CreateTaskResult` 중 어느 것이든 처리할 준비가 반드시 되어 있어야 합니다(**MUST**). 지원되지 않는 요청 유형에 대한 응답으로 `CreateTaskResult`를 받은 클라이언트는 이를 반드시 해당 요청에 대한 잘못된 응답으로 해석해야 합니다(**MUST**).

서버가 이 확장 지원 기능을 선언하지 않은 클라이언트의 요청을 `CreateTaskResult`를 반환하지 않고는 처리할 수 없다면, 서버는 반드시 코드 `-32021`(Missing Required Client Capability) 오류를 반환하고 오류 응답에 필요한 확장을 표시해야 합니다(**MUST**).

```jsonl
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    // MISSING_REQUIRED_CLIENT_CAPABILITY
    "code": -32021,
    // Message provided for example purposes only. The content of this example message is non-normative.
    "message": "Missing required client capability",
    "data": {
      "requiredCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/tasks": {}
        }
      }
    }
  }
}
```

### 지원되는 메서드

현재 다음 메서드가 작업으로 확장된 실행을 지원합니다.

- `tools/call`

이 명세는 향후 다른 요청 유형에 대해서도 작업을 지원하도록 확장될 수 있습니다. 구현은 이 명세의 향후 개정판에서 추가될 요청 유형을 수용할 수 있도록 설계해야 합니다(**SHOULD**).

### 다형적 결과

작업으로 확장할 수 있는 요청은 서로 다른 두 결과 형태, 즉 요청의 표준 결과나 `CreateTaskResult` 중 하나를 반환할 수 있습니다. 판별자는 [SEP-2322](https://modelcontextprotocol.io/seps/2322-MRTR.md)에서 도입한 결과 객체의 `resultType` 필드입니다.

```typescript
// "task" is introduced by this extension.
type ResultType = "complete" | "input_required" | "task" | string;
```

서버는 `CreateTaskResult`를 반환할 때 클라이언트가 표준 결과와 구별할 수 있도록 반드시 `resultType`을 `"task"`로 설정해야 합니다(**MUST**). 서버는 `CreateTaskResult` 이외의 결과 유형에서 `resultType`을 `"task"`로 설정해서는 안 됩니다(**MUST NOT**).

클라이언트 구현자에게 알려 둘 점은, 고정된 형태를 반환하는 기존 코드(예: `CallToolResult`를 반환하는 `tools/call` 메서드)가 공개 계약을 바꿀 필요는 없다는 것입니다. 내부에서 폴링 흐름을 투명하게 수행하고 완료된 최종 결과만 드러낼 수 있습니다. 새로운 구현 인터페이스는 작업 수명 주기를 활용할 수 있는 애플리케이션을 위해 이를 직접 노출할 수 있습니다(**MAY**).

### 작업

`Task`는 진행 중인 일에 대한 운영 메타데이터를 담습니다.

```typescript
interface Task {
  /** Stable identifier for this task. */
  taskId: string;

  /** Current task status. */
  status: "working" | "input_required" | "completed" | "cancelled" | "failed";

  /**
   * Optional message describing the current task state.
   * This can provide context for any status, for example (non-normative):
   * - Progress descriptions for "working"
   * - Work blocked on "input_required"
   * - Reasons for "cancelled" status
   * - Summaries for "completed" status
   * - Additional information for "failed" status (e.g., error details, what went wrong)
   *
   * This MAY be exposed to the end-user or model.
   */
  statusMessage?: string;

  /** ISO 8601 timestamp when the task was created. */
  createdAt: string;

  /** ISO 8601 timestamp when the task was last updated. */
  lastUpdatedAt: string;

  /**
   * Time-to-live duration from creation in integer milliseconds, null for unlimited.
   * The server may discard the task after the TTL elapses. This value MAY change
   * over the lifetime of a task.
   */
  ttlMs: number | null;

  /**
   * Suggested polling interval in integer milliseconds. Clients SHOULD honor
   * this value to avoid overwhelming the server. This value MAY change over
   * the lifetime of a task.
   */
  pollIntervalMs?: number;
}
```

#### 작업 상태

작업은 다음 상태 중 하나일 수 있습니다.

- `working`: 요청이 현재 처리되고 있습니다.
- `input_required`: 작업을 계속하려면 서버에 클라이언트의 입력이 필요합니다. `tasks/get` 응답은 `inputRequests` 필드에 미처리 요청을 포함합니다. 클라이언트는 반드시 이 필드를 검사해야 하며(**MUST**), 이후 `tasks/update` 요청의 `inputResponses` 필드를 통해 응답을 제공해야 합니다(**SHOULD**).
- `completed`: 요청이 성공적으로 완료되었으며 `result` 필드에서 결과를 사용할 수 있습니다. 여기에는 `isError: true`인 결과를 반환한 도구 호출도 포함됩니다.
- `failed`: 실행 중 JSON-RPC 오류로 요청이 실패했습니다. 작업에는 JSON-RPC 오류 세부 정보가 담긴 `error` 필드가 포함됩니다. 이 상태를 JSON-RPC가 아닌 오류에 사용해서는 안 됩니다(**MUST NOT**).
- `cancelled`: 요청이 완료되기 전에 취소되었습니다.

`Task`에서 파생된 형태는 상태별 페이로드 필드를 인라인으로 담으며, `tasks/get` 응답과 `notifications/tasks` 알림에서 사용됩니다.

```ts
/**
 * A task that is in a normal working state.
 * Used by tasks/get and notifications/tasks.
 */
export interface WorkingTask extends Task {
  status: "working";
}

/**
 * A task that is waiting for input from the client.
 * Used by tasks/get and notifications/tasks.
 */
export interface InputRequiredTask extends Task {
  status: "input_required";
  /**
   * Server-to-client requests that need to be fulfilled during task execution.
   * Keys are arbitrary identifiers for matching requests to responses.
   */
  inputRequests: InputRequests;
}

/**
 * A task that has completed successfully.
 * Used by tasks/get and notifications/tasks.
 */
export interface CompletedTask extends Task {
  status: "completed";
  /**
   * The final result of the task.
   * The structure matches the result type of the original request.
   * For example, a CallToolRequest task would return the CallToolResult structure.
   */
  result: JSONObject;
}

/**
 * A task that has failed due to a JSON-RPC error.
 * Used by tasks/get and notifications/tasks.
 */
export interface FailedTask extends Task {
  status: "failed";
  /**
   * The JSON-RPC error that caused the task to fail.
   */
  error: JSONObject;
}

/**
 * A task that has been cancelled.
 * Used by tasks/get and notifications/tasks.
 */
export interface CancelledTask extends Task {
  status: "cancelled";
}

/**
 * A union type representing a task with optional inlined result/error/inputRequests fields.
 * This type is used by tasks/get and notifications/tasks to provide complete task state
 * including terminal results or pending input requests.
 */
export type DetailedTask =
  WorkingTask | InputRequiredTask | CompletedTask | FailedTask | CancelledTask;
```

### 작업 생성

서버는 요청이 비동기로 처리될 것임을 나타내기 위해 해당 요청의 표준 결과 형태 대신 `CreateTaskResult`를 반환합니다.

```typescript
// resultType: "task"
type CreateTaskResult = Result & Task;
```

**요청 예시(CallToolRequest):**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "city": "New York"
    }
  }
}
```

**응답 예시(CreateTaskResult):**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "task",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "working",
    "statusMessage": "The operation is now in progress.",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttlMs": 60000,
    "pollIntervalMs": 5000
  }
}
```

포함된 `task`는 작업의 초기 상태이며, 반드시 그런 것은 아니지만 일반적으로 `status: "working"`입니다. 클라이언트는 이후의 모든 `tasks/get`, `tasks/update`, `tasks/cancel` 호출에 `task.taskId`를 사용합니다.

서버는 작업이 영구적으로 생성될 때까지, 즉 반환된 `taskId`에 대한 `tasks/get`이 성공할 수 있을 때까지 `CreateTaskResult`를 반환해서는 안 됩니다(**MUST NOT**). 최종 일관성(eventually consistent) 환경에서 서버는 응답하기 전에 반드시 일관성이 확보될 때까지 기다려야 합니다(**MUST**). 이 요구 사항 덕분에 클라이언트는 작업 생성 여부를 추측해 폴링할 필요가 없습니다.

작업 생성과 함께 다중 왕복 요청을 사용하는 서버 구현(예: 작업을 만들기 전에 `InputRequiredResult`를 통한 사용자 입력 요청이 필요한 도구)은 `CreateTaskResult`로 응답하기 전에 모든 MRTR 교환을 *동기적으로* 해결해야 합니다(**SHOULD**).

### 작업 폴링

클라이언트는 `tasks/get` 요청을 보내 작업 완료 여부를 폴링합니다.

클라이언트는 폴링 빈도를 정할 때 응답에 제공된 `pollIntervalMs`를 지켜야 합니다(**SHOULD**). `pollIntervalMs`는 작업 수명 동안 바뀔 수 있습니다(**MAY**). 서버는 기록된 `pollIntervalMs`보다 자주 폴링하는 클라이언트의 속도를 제한할 수 있습니다(**MAY**).

클라이언트는 작업이 종료 상태에 도달하거나 `tasks/cancel`을 호출할 때까지 계속 폴링해야 합니다(**SHOULD**). 클라이언트는 비정상 종료나 재시작 후에도 폴링을 재개할 수 있도록 작업 ID를 영속 저장소에 저장해야 합니다(**SHOULD**).

#### 요청

```typescript
interface GetTaskRequest extends JSONRPCRequest {
  method: "tasks/get";
  params: {
    /** Identifier of the task to query. */
    taskId: string;
  };
}
```

#### 응답

`tasks/get` 요청을 받으면 서버는 반드시 작업의 상태를 확인하고 그에 맞게 응답해야 합니다(**MUST**).

1. 상태가 `working`이면 서버는 반드시 상태가 `working`인 `Task` 객체를 반환해야 합니다(**MUST**).
2. 상태가 `input_required`이면 서버는 반드시 상태가 `input_required`이고 [다중 왕복 요청](https://modelcontextprotocol.io/seps/2322-MRTR.md)에 정의된 `inputRequests` 필드가 있는 `Task` 객체를 반환해야 합니다(**MUST**). `inputRequests` 필드에는 작업을 계속하기 전에 충족해야 하는, 서버가 클라이언트에 보낸 미처리 요청이 반드시 모두 포함되어야 합니다(**MUST**).
3. 상태가 `completed`이면 서버는 반드시 상태가 `completed`이고 작업의 최종 결과가 담긴 `result` 필드가 있는 `Task` 객체를 반환해야 합니다(**MUST**).
4. 상태가 `cancelled`이면 서버는 반드시 상태가 `cancelled`인 `Task` 객체를 반환해야 합니다(**MUST**).
5. 상태가 `failed`이면 서버는 반드시 상태가 `failed`인 `Task` 객체와 실행 중 발생한 오류를 반환해야 합니다(**MUST**).

```typescript
type GetTaskResult = Result & DetailedTask;
```

응답은 작업의 현재 상태에 맞는 응답 변형을 담습니다([작업 상태](#task-status) 참고). 이 객체는 `tasks/get` 요청의 표준 결과 형태이므로 `resultType` 필드를 반드시 `"complete"`로 설정해야 합니다(**MUST**).

작업의 `ttlMs`가 null이 아니면 클라이언트는 TTL을 최후의 안전장치로 취급할 수 있습니다(**MAY**). `createdAt`에 `ttlMs`를 더한 시간이 지난 뒤에도 작업의 관찰 가능한 상태에 업데이트가 반영되지 않았다면, 클라이언트는 그 작업을 더 이상 사용할 수 없는 것으로 간주할 수 있습니다(**MAY**). 반대로 서버는 TTL이 지난 뒤 언제든지 작업을 `failed`로 표시할 수 있고(**MAY**), 이후 언제든지 삭제할 수 있습니다. `ttlMs` 값은 작업 수명 동안 바뀔 수 있습니다(**MAY**).

### 작업 업데이트 요청

작업에 클라이언트의 입력이 필요하면(`input_required` 상태로 표시됨) 서버는 `tasks/get` 응답의 `inputRequests` 필드에 미처리 요청을 포함합니다([다중 왕복 요청](https://modelcontextprotocol.io/seps/2322-MRTR.md) 참고). 클라이언트는 이후 하나 이상의 `tasks/update` 요청에서 `inputResponses` 필드를 통해 응답을 제공합니다.

클라이언트가 `status: "input_required"`인 `tasks/get` 응답(또는 `notifications/tasks` 알림)을 관찰하면, 해당하는 `inputResponses`를 담은 하나 이상의 `tasks/update` 요청을 보내 `inputRequests`의 미처리 요청을 충족해야 합니다(**SHOULD**). `tasks/update`를 보낸 뒤 클라이언트는 작업이 종료 상태에 도달할 때까지 폴링(`tasks/get`)이나 알림(`notifications/tasks`)으로 작업 상태를 계속 관찰해야 합니다(**SHOULD**).

클라이언트는 반드시 `inputRequests`의 각 항목을 그에 해당하는 독립적인 서버에서 클라이언트로의 요청과 똑같이 취급해야 합니다(**MUST**). 예를 들어 `inputRequests`를 통해 드러난 사용자 입력 요청에는 직접적인 `elicitation/create` 요청과 같은 신뢰 모델과 사용자 대면 동작이 적용됩니다. 클라이언트는 같은 요청을 사용자나 모델에 두 번 이상 제시하지 않도록 연속된 폴링에 걸쳐 `inputRequests` 키의 중복을 제거해야 합니다(**SHOULD**).

`inputRequests`의 각 요청 키는 단일 작업의 수명 동안 반드시 고유해야 합니다(**MUST**). 서버는 어떤 키에 대한 응답이 전달된 뒤 그 키를 이후의 서버에서 클라이언트로의 요청에 재사용해서는 안 되며(**MUST NOT**), 작업 수명 동안 같은 키로 서로 다른 두 요청을 가리켜서도 안 됩니다(**MUST NOT**). 이로써 같은 식별자를 키로 하는 `inputResponses`가 항상 클라이언트가 예상하는 요청을 가리키는 것이 보장되고, 폴링에 걸쳐 중복을 제거하는 클라이언트의 모호함이 사라지며, 서버가 알 수 없거나 이미 충족된 요청에 대한 `inputResponses`를 무시할 수 있습니다.

#### 요청

```typescript
interface UpdateTaskRequest extends JSONRPCRequest {
  method: "tasks/update";
  params: {
    /** Identifier of the task to update. */
    taskId: string;

    /**
     * Responses to outstanding inputRequests previously surfaced by the
     * server. Shape per MRTR. Each key MUST correspond to a currently-
     * outstanding inputRequest key.
     */
    inputResponses: InputResponses;
  };
}
```

#### 응답

```typescript
type UpdateTaskResult = Result; // empty acknowledgement
```

성공하면 서버는 반드시 빈 결과로 요청의 수신을 확인해야 합니다(**MUST**). 수신 확인은 *최종 일관성*을 따릅니다. 서버는 작업의 관찰 가능한 상태(`tasks/get`이나 `notifications/tasks`를 통한)에 응답이 반영되기 전에 응답을 받아들이고 수신 확인을 반환할 수 있습니다(**MAY**). 서버는 `taskId`가 알려진 작업에 해당하지 않으면 JSON-RPC 오류를 반환해야 합니다(**SHOULD**). 클라이언트는 요청에 두 번 이상 응답하지 않도록 `inputRequests` 키를 추적해야 합니다(**SHOULD**).

서버는 작업에서 현재 미처리 상태가 아닌 키에 대응하는 `inputResponses` 응답을 무시해야 합니다(**SHOULD**). 여기에는 발급된 적 없는 키, 이미 응답된 키, 해당 요청이 다른 것으로 대체된 키가 포함됩니다. 서버는 응답의 일부(현재 미처리 키의 진부분 집합)만 받아들일 수도 있습니다(**MAY**).

`UpdateTaskResult`는 `tasks/update` 요청의 표준 결과 형태이므로 `resultType` 필드를 반드시 `"complete"`로 설정해야 합니다(**MUST**).

### 작업 취소

클라이언트는 진행 중인 작업을 취소하겠다는 의사를 알리기 위해 `tasks/cancel` 요청을 보냅니다. `notifications/cancelled` 알림을 작업 취소에 사용해서는 안 됩니다(**MUST NOT**).

#### 요청

```typescript
interface CancelTaskRequest extends JSONRPCRequest {
  method: "tasks/cancel";
  params: {
    taskId: string;
  };
}
```

#### 응답

```typescript
type CancelTaskResult = Result; // empty acknowledgement
```

서버는 반드시 빈 결과로 요청의 수신을 확인해야 합니다(**MUST**). 서버는 `taskId`가 알려진 작업에 해당하지 않으면 JSON-RPC 오류를 반환해야 합니다(**SHOULD**). 취소 처리는 *최종 일관성*을 따릅니다. 작업의 관찰 가능한 상태는 수신 확인 후에도 `working`(또는 다른 비종료 상태)으로 남아 있을 수 있으며(**MAY**), 취소가 효력을 발휘하기 전에 일이 끝났다면 결국 `cancelled`가 아닌 종료 상태에 도달할 수도 있습니다(**MAY**).

취소는 **협조적**입니다. 요청은 의사를 알릴 뿐이며, 이를 받아들일지와 언제 받아들일지는 서버가 결정합니다. 서버에는 일을 실제로 중단할 의무가 없고, 요청의 수신을 확인할 의무만 있습니다. 결국 `cancelled`로 전환된다는 보장은 없습니다.

클라이언트는 취소를 보내는 즉시 작업과 관련된 모든 상태를 삭제할 수 있습니다(**MAY**)(예: 이미 응답한 `inputRequests` 키 목록을 더 이상 유지할 필요가 없음). 클라이언트는 작업이 `cancelled` 상태에 도달하기를 기다리기 위해 `tasks/get`을 다시 폴링할 필요가 없습니다.

`CancelTaskResult`는 `tasks/cancel` 요청의 표준 결과 형태이므로 `resultType` 필드를 반드시 `"complete"`로 설정해야 합니다(**MUST**).

### 작업 상태 알림

서버는 클라이언트 폴링에 응답하는 것 외에도 `notifications/tasks` 알림으로 상태 업데이트를 푸시할 수 있습니다(**MAY**).

```typescript
export type TaskStatusNotificationParams = NotificationParams & Task;

export interface TaskStatusNotification extends JSONRPCNotification {
  method: "notifications/tasks";
  params: TaskStatusNotificationParams;
}
```

작업 상태 알림을 수신하기 시작하려면 클라이언트는 관심 있는 작업 ID 목록을 포함한 `subscriptions/listen` 요청을 서버에 보냅니다([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575) 참고).

```typescript
export interface SubscriptionsListenRequest extends Request {
  method: "subscriptions/listen";
  params: {
    // Other existing fields...
    notifications: {
      taskIds?: string[];
      // Other existing fields...
    };
  };
}
```

서버는 확인 응답 알림에 작업 상태 알림을 보내기로 동의한 작업 ID가 있으면 그 목록을 포함합니다.

```typescript
export interface SubscriptionsAcknowledgedNotification extends Notification {
  method: "notifications/subscriptions/acknowledged";
  params: {
    notifications: {
      /**
       * Subscribe to notifications/tasks for specific task IDs.
       */
      taskIds?: string[];
      // Other existing fields...
    };
  };
}
```

클라이언트가 작업 상태 알림을 요청하면서 `io.modelcontextprotocol/tasks` 확장 지원 기능을 선언하지 않으면, 서버는 반드시 누락된 지원 기능을 명시한 JSON-RPC 오류를 반환해야 합니다(**MUST**).

```jsonl
{
  "jsonrpc": "2.0",
  "id": 12,
  "error": {
    // MISSING_REQUIRED_CLIENT_CAPABILITY
    "code": -32021,
    // Message provided for example purposes only. The content of this example message is non-normative.
    "message": "Missing required client capability",
    "data": {
      "requiredCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/tasks": {}
        }
      }
    }
  }
}
```

각 알림은 현재 상태에 대한 완전한 `DetailedTask`를 담으며, 이는 그 순간 `tasks/get`이 반환했을 내용과 동일합니다.

**알림:**

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tasks",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "completed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 60000,
    "pollIntervalMs": 5000,
    "result": {
      "content": [
        {
          "type": "text",
          "text": "Operation completed successfully."
        }
      ],
      "isError": false
    }
  }
}
```

알림에는 전체 작업 객체가 포함되므로 클라이언트는 `tasks/get` 메서드를 폴링하지 않고도 완전한 작업 상태와 최종 결과에 접근할 수 있습니다. 클라이언트는 작업 상태 알림을 구독하면서 `tasks/get`을 계속 폴링할 수 있지만(**MAY**), 그럴 필요는 없습니다.

작업에 대한 `subscriptions/listen` 스트림으로 `notifications/progress`와 `notifications/message` 알림을 보내서는 안 되며(**MUST NOT**), 이 명세에서 이 알림들은 작업 전반에 걸쳐 지원되지 않습니다.

### Streamable HTTP: 라우팅 헤더

Streamable HTTP 트랜스포트로 `tasks/get`, `tasks/update`, `tasks/cancel`을 보낼 때 클라이언트는 반드시 `Mcp-Name` 헤더([SEP-2243](https://modelcontextprotocol.io/seps/2243-http-standardization.md)에서 정의)를 `params.taskId`의 값으로 설정해야 합니다(**MUST**). 이렇게 하면 트랜스포트 중개자와 로드 밸런서가 같은 작업에 대한 이후 요청을 그 상태를 보유한 서버 인스턴스로 라우팅할 수 있으며, 이는 올바른 동작을 위해 일반적으로 필요합니다. `Mcp-Method` 헤더는 [SEP-2243](https://modelcontextprotocol.io/seps/2243-http-standardization.md)에 따라 JSON-RPC 메서드 이름으로 설정합니다.

### 메시지 흐름 예시

사용자가 자신의 이름을 제공하도록 사용자 입력 요청이 필요한 간단한 도구 호출 `hello_world`를 생각해 봅시다. 도구 자체는 인수를 받지 않습니다.

이 도구를 호출하기 위해 클라이언트는 다음과 같이 `CallToolRequest`를 보냅니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "hello_world",
    "arguments": {},
    "_meta": {
      // Other metadata...
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/tasks": {},
        },
      },
    },
  },
}
```

서버는 (자체 로직으로) 이 일을 나타내는 작업을 만들기로 결정하고 즉시 `CreateTaskResult`를 반환합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "task",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "working",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000
  }
}
```

클라이언트는 `CreateTaskResult`를 받으면 `tasks/get`을 폴링하기 시작합니다.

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

작업이 `"working"` 상태인 동안 서버는 각 요청에 일반적인 작업 응답을 반환합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "working",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000
  }
}
```

마침내 서버는 사용자에게 사용자 입력 요청을 보내야 하는 지점에 도달합니다. 이를 알리기 위해 작업 상태를 `"input_required"`로 설정합니다. 클라이언트의 다음 `tasks/get` 요청에서 서버는 `inputRequests` 필드를 통해 사용자 입력 요청 페이로드를 보냅니다. 작업의 `inputRequests`는 [SEP-2322](https://modelcontextprotocol.io/seps/2322-MRTR.md) 다중 왕복 요청과 구조적으로 비슷하지만 별개의 메커니즘입니다. 작업의 `inputRequests`는 원래 메서드의 재시도가 아니라 `tasks/get`을 통해 드러나고 `tasks/update`를 통해 충족됩니다. `CreateTaskResult`를 반환하기 *전에* 클라이언트 입력이 필요한 서버(예: 계속할지 결정하기 위해)는 원래 요청에 다중 왕복 요청 흐름을 사용하고, 작업 실행 *중에* 클라이언트 입력이 필요한 서버는 여기에서 설명하는 `inputRequests`/`inputResponses` 메커니즘을 사용합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tasks/get",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

```json
{
  "id": 4,
  "jsonrpc": "2.0",
  "result": {
    "resultType": "complete",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "input_required",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000,
    "inputRequests": {
      "name": {
        "method": "elicitation/create",
        "params": {
          "mode": "form",
          "message": "Please enter your name.",
          "requestedSchema": {
            "type": "object",
            "properties": {
              "name": { "type": "string" }
            },
            "required": ["name"]
          }
        }
      }
    }
  }
}
```

빠짐없이 살펴보기 위해, 사용자가 사용자 입력 요청을 충족하기 *전에* 클라이언트가 `tasks/get`을 다시 폴링하는 경우를 생각해 봅시다. `inputRequests`는 사실상 작업과 관련된 모든 미처리 서버에서 클라이언트로의 요청을 특정 시점에 담은 스냅샷이므로, 클라이언트가 이미 이 정보를 보았더라도 서버는 같은 요청을 다시 포함합니다(클라이언트는 UX를 위해 같은 키의 `inputRequests` 중복을 제거하는 것이 권장됩니다).

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tasks/get",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

```json
{
  "id": 5,
  "jsonrpc": "2.0",
  "result": {
    "resultType": "complete",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "input_required",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000,
    "inputRequests": {
      "name": {
        "method": "elicitation/create",
        "params": {
          "mode": "form",
          "message": "Please enter your name.",
          "requestedSchema": {
            "type": "object",
            "properties": {
              "name": { "type": "string" }
            },
            "required": ["name"]
          }
        }
      }
    }
  }
}
```

사용자가 이름을 입력하면 클라이언트는 충족된 정보를 담아 `tasks/update` 요청을 보냅니다.

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tasks/update",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "inputResponses": {
      "name": {
        "action": "accept",
        "content": {
          "input": "Luca"
        }
      }
    }
  }
}
```

서버는 요청의 수신을 확인합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "result": {
    "resultType": "complete"
  }
}
```

서버는 이를 비동기로 처리하고 작업을 다시 `working` 상태로 옮깁니다.

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tasks/get",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

```json
{
  "id": 7,
  "jsonrpc": "2.0",
  "result": {
    "resultType": "complete",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "working",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000
  }
}
```

마침내 서버가 요청을 완료하면 최종 `CallToolResult`를 저장하고 작업을 `"completed"` 상태로 옮깁니다. 다음 `tasks/get` 요청에서 서버는 최종 도구 결과를 작업 객체에 인라인으로 담아 보냅니다.

```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "tasks/get",
  "params": {
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840"
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "result": {
    "resultType": "complete",
    "taskId": "786512e2-9e0d-44bd-8f29-789f320fe840",
    "status": "completed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:50:00Z",
    "ttlMs": 3600000,
    "pollIntervalMs": 5000,
    "result": {
      "content": [
        {
          "type": "text",
          "text": "Hello, Luca!"
        }
      ],
      "isError": false
    }
  }
}
```

### 오류 처리

작업은 두 가지 오류 보고 메커니즘을 사용합니다.

1. **프로토콜 오류**: 프로토콜 수준 문제에 대한 표준 JSON-RPC 오류
2. **작업 실행 오류**: 기반 요청 실행 중의 오류로, 작업 상태를 통해 보고됨

#### 프로토콜 오류

서버는 다음 프로토콜 오류 상황에서 반드시 표준 JSON-RPC 오류를 반환해야 합니다(**MUST**).

- 유효하지 않거나 존재하지 않는 `taskId`: `-32602`(Invalid params)
    - 서버는 `tasks/get`에 대해 반드시 이 오류를 반환해야 합니다(**MUST**).
    - 서버는 `tasks/update`와 `tasks/cancel`에 대해 이 오류를 반환해야 합니다(**SHOULD**).
- 내부 오류: `-32603`(Internal error)
- 필수 클라이언트 지원 기능 누락: `-32021`(Missing Required Client Capability)
    - 서버는 지원을 선언하지 않은 클라이언트가 `subscriptions/listen`에서 작업 알림을 요청하면 반드시 이 오류를 반환해야 합니다(**MUST**).
    - 서버는 지원을 선언하지 않은 클라이언트가 `tasks/get`, `tasks/update`, `tasks/cancel` 요청을 보내면 반드시 이 오류를 반환해야 합니다(**MUST**).

서버는 오류의 원인을 설명하는 유용한 오류 메시지를 제공해야 합니다(**SHOULD**).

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

서버는 작업을 무기한 보관할 필요가 없습니다. 서버가 만료된 작업을 제거했다면 작업을 찾을 수 없다는 오류를 반환하는 것은 명세를 준수하는 동작입니다.

#### 작업 실행 오류

기반 요청이 실행 중에 JSON-RPC 프로토콜 오류를 만나면 작업은 `failed` 상태로 바뀝니다. `tasks/get` 응답은 실패에 관한 진단 정보가 담긴 `statusMessage` 필드를 포함해야 하며(**SHOULD**), JSON-RPC 오류가 담긴 `error` 필드를 반드시 포함해야 합니다(**MUST**).

`failed` 상태를 `isError: true`로 완료된 도구 결과처럼 JSON-RPC가 아닌 오류를 나타내는 데 사용해서는 안 됩니다(**MUST NOT**). 프로토콜 메서드 결과의 맥락 안에서 발생한 오류에는 반드시 `completed` 상태를 사용하고 `result` 필드에 오류 세부 정보를 담아야 합니다(**MUST**). 이렇게 하면 프로토콜 수준의 결함(`failed` 상태 사용)과 그 밖의 결함이 확실하게 분리됩니다.

**예시: JSON-RPC 실행 오류가 있는 작업**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resultType": "task",
    "taskId": "786512e2-9e0d-44bd-8f29-789f820fe840",
    "status": "failed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttlMs": 3600000,
    "statusMessage": "Tool execution failed: API rate limit exceeded",
    "error": {
      "code": -32603,
      "message": "API rate limit exceeded"
    }
  }
}
```

**예시: 도구 오류로 완료된 도구 호출(isError: true)**

프로토콜 수준에서는 성공적으로 완료되었지만 도구 수준 오류(도구 결과의 `isError: true`로 표시됨)를 반환한 도구 호출의 경우, 작업은 `result` 필드에 도구 결과를 담아 `completed` 상태에 도달합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "resultType": "task",
    "taskId": "786512e2-9e0d-44bd-8f29-789f820fe840",
    "status": "completed",
    "createdAt": "2025-11-25T10:30:00Z",
    "lastUpdatedAt": "2025-11-25T10:40:00Z",
    "ttlMs": 3600000,
    "result": {
      "content": [
        {
          "type": "text",
          "text": "Failed to process request: invalid input"
        }
      ],
      "isError": true
    }
  }
}
```

`tasks/get` 엔드포인트는 기반 요청이 반환했을 내용을 그대로 반환합니다.

- 기반 요청이 JSON-RPC 오류로 끝났다면 작업은 `failed` 상태를 사용하고 `error` 필드에 반드시 그 JSON-RPC 오류를 담아야 합니다(**MUST**).
- 요청이 결과와 함께 완료되었다면(도구 결과가 `isError: true`인 경우에도) 작업은 `completed` 상태를 사용하고 `result` 필드에 반드시 그 결과를 담아야 합니다(**MUST**).

### 예약

- `tasks/` 메서드 접두사와 `notifications/tasks/` 알림 접두사는 이 확장을 위해 예약되어 있습니다.
- `resultType`의 결과 판별자 값 `"task"`는 이 확장을 위해 예약되어 있습니다.
- 레이블 `io.modelcontextprotocol/tasks`는 이 확장을 위해 예약되어 있습니다.

## 근거

### 요청하지 않은 작업과 즉시 결과의 비교

[대안 제안](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1905)은 즉시 결과의 경우를 개별적으로, 그리고 약간 다른 전제 조건으로 처리하려 했습니다. *만약* 작업이 지원되고 *또한* 클라이언트가 즉시 작업 결과를 지원한다면, *그때* 서버는 작업으로 확장된 요청에 대한 응답으로 일반 결과를 반환할 수 있습니다. 이 방식의 즉시 결과는 초기 작업 명세에 호환성이 깨지는 변경을 더하지 않는 것이었으므로 당시에는 더 나은 선택지로 보였습니다.

하지만 상태를 유지하는 프로토콜 상호 작용에서 [벗어나려](https://blog.modelcontextprotocol.io/posts/2025-12-19-mcp-transport-future/) 하고 있고 작업이 전반적으로 아직 실험적인 상태임을 고려하면, 지금은 전체 명세의 복잡도를 줄이고 작업을 MCP에 더 "네이티브"하게 만드는 다소 더 급진적인 변경을 제안할 가치가 있어 보입니다. 특히 요청하지 않은 작업을 허용하기로 한 선택은 (즉시 결과에 *더해*) 작업을 병렬적이고 다소 특수한 개념이 아니라 모든 영속적인 작업을 위한 일급 개념으로 승격하는 것을 의미합니다.

이는 제안된 [SEP-2322](https://modelcontextprotocol.io/seps/2322-MRTR.md)와 방향이 일치하지만 둘은 서로 결합되어 있지 않습니다.

### 읽기(`tasks/get`)와 쓰기(`tasks/update`)의 분리

이 재설계의 이전 초안에서는 `tasks/get`이 `inputResponses`를 담을 수 있어, 한 번의 왕복으로 응답을 제출하고 그 결과 상태까지 관찰할 수 있었습니다. 이러한 혼합에는 비용이 따릅니다. 읽기 경로가 멱등적이지 않게 되고(재시도된 `tasks/get`이 응답을 다시 제출할 수 있음), 읽기 경로가 쓰기의 최종 일관성 모델을 공유하도록 강제되며, 읽기를 캐시하거나 중복을 제거하려는 중개자가 복잡해집니다. 메서드를 분리하면 `tasks/get`은 어느 계층이든 안전하게 캐시하거나 재실행할 수 있는 순수하고 멱등적인 읽기로 남고, 최종 일관성 구간을 비롯한 쓰기 의미 체계는 `tasks/update`에 국한됩니다.

`tasks/update`가 수신 확인만 하는 응답 형태인 것도 같은 분리에서 비롯됩니다. 서버가 반환해야 하는 읽기 데이터 중 클라이언트가 후속 `tasks/get`으로 얻을 수 없는 것은 없으며, 응답에 `Task`를 포함하도록 강제하면 피하려는 비멱등성이 다시 생깁니다. 비용은 입력 한 차례마다 왕복이 한 번 추가되는 것이며, 작업에 실제로 클라이언트 요청이 필요할 때만 발생합니다.

### 작업 생성의 일관성

다음과 같은 새로운 요구 사항을 도입합니다.

> 서버는 작업이 영구적으로 생성될 때까지, 즉 반환된 `taskId`에 대한 `tasks/get`이 성공할 수 있을 때까지 `CreateTaskResult`를 반환해서는 안 됩니다(**MUST NOT**). 최종 일관성 환경에서 서버는 응답하기 전에 반드시 일관성이 확보될 때까지 기다려야 합니다(**MUST**). 이 요구 사항 덕분에 클라이언트는 작업 생성 여부를 추측해 폴링할 필요가 없습니다.

`tasks/update`나 `tasks/cancel`과 달리 작업 생성은 강한 일관성을 따릅니다. 그렇지 않으면 요청자는 작업이 조용히 유실된 것인지 아직 생성되지 않은 것인지 알 수 없어 추측성 `tasks/get` 요청을 보내게 되므로, 이를 피하려면 그래야 합니다. 반대로 `tasks/update`와 `tasks/cancel`에서 최종 일관성이 통하는 것은 클라이언트 동작이 그 작업의 결과에 좌우되지 않기 때문입니다(클라이언트는 어느 쪽이든 계속 폴링할 수 있음). 일관된 작업 생성은 원래 이렇게 동작하지 않던 분산 시스템의 지연 비용을 늘리지만, 이 요구 사항을 명시적으로 도입하면 클라이언트 구현이 단순해지고 정의되지 않은 동작의 원인이 하나 사라집니다.

이는 오래 실행되는 작업을 다루는 API 전반과도 일치합니다. 그러한 API는 일반적으로 작업의 수신이 확인되면 폴링 엔드포인트에서 그 작업을 찾을 수 있어야 한다고 요구합니다.

### 수신 확인만 하는 취소

`2025-11-25`의 작업 설계에서 `tasks/cancel`은 취소 시도 직후의 작업 상태를 설명하는 작업을 반환했습니다. 이 반환 형태는 동기 읽기를 의미합니다. 이를 채우려면 서버가 작업 상태를 조회해야 하기 때문입니다. 하지만 많은 애플리케이션에서 취소는 본질적으로 비동기적이므로(별도의 워커가 취소를 받아들일지와 언제 받아들일지를 결정함), 반환된 작업 객체는 많은 경우 다음 `tasks/get`이 보여 줄 내용을 단순히 반복할 뿐입니다. `tasks/cancel`을 수신 확인으로 줄이면 이 작업의 실제 의미와 일치합니다. 이 요청은 신호이지 상태 조회가 아닙니다. 취소 이후의 상태를 알고 싶은 클라이언트는 다른 모든 상태 관찰에 사용하는 것과 같은 코드 경로에서 `tasks/get`으로 확인합니다.

수신 확인의 최종 일관성은 `tasks/update`와 같은 분리입니다. 서버는 워커가 실제로 작업을 전환하기 전에 취소 요청을 기록하고 응답할 수 있으며, 클라이언트가 수신 확인을 강한 일관성으로 해석하게 하지 않습니다.

`tasks/update`와 `tasks/cancel`은 위의 이유로 수신 확인만 하는 응답 형태를 사용하지만, 알 수 없는 `taskId`처럼 명백히 유효하지 않은 요청에는 서버가 여전히 오류를 반환해야 합니다(**SHOULD**). 수신 확인만 하는 설계는 성공 경로에서 작업 상태를 동기적으로 읽지 않기 위한 것이지, 서버가 요청 시점에 감지할 수 있는 오류를 숨기기 위한 것이 아닙니다. 유효하지 않은 입력에 오류를 반환하면 클라이언트는 이후의 `tasks/get` 폴링을 통해 간접적으로 문제를 발견하는 대신 무언가 잘못되었다는 신호를 더 빨리 받습니다.

### 다중 왕복 요청과의 조합

다음과 같은 새로운 요구 사항을 도입합니다.

> 작업 생성과 함께 다중 왕복 요청을 사용하는 서버 구현(예: 작업을 만들기 전에 `InputRequiredResult`를 통한 사용자 입력 요청이 필요한 도구)은 `CreateTaskResult`로 응답하기 전에 모든 MRTR 교환을 *동기적으로* 해결해야 합니다(**SHOULD**).

MRTR([SEP-2322](https://modelcontextprotocol.io/seps/2322-MRTR.md))과 이 확장을 모두 지원하는 `tools/call`은 하나 이상의 `InputRequiredResult` 교환을 보내 입력을 동기적으로 모은 다음, `CreateTaskResult`로 비동기 실행에 넘기는 방식으로 둘을 순차적으로 사용할 수 있습니다. 이 조합은 `resultType` 판별자의 결과입니다. 각 응답은 독립적으로 유형이 지정되며, 클라이언트는 두 모드 사이에 상태를 유지하지 *않고* 받은 값에 따라 동작을 전환합니다. 이를 금지하려면 인위적인 제약을 부과해야 하는데, 클라이언트는 서버가 작업을 만들지 미리 알 수 없으므로 이를 강제할 프로토콜 수준의 메커니즘이 없습니다.

두 흐름은 필드 이름을 공유하지만 별도의 상태를 유지합니다. MRTR 단계는 서버가 `"input_required"`가 아닌 `resultType`을 반환하면 끝나며, 이 시점에 그 `inputRequests` 키는 소진됩니다. 작업 단계는 `CreateTaskResult`로 시작하며 *자체* `inputRequests` 키를 독립적으로 유지합니다. 작업 `inputRequests`의 키 고유성은 작업의 수명으로 범위가 한정되며 앞선 MRTR 단계의 키까지 확장되지 않습니다. 클라이언트는 두 흐름에 걸쳐 중복을 제거할 필요가 없습니다.

## 하위 호환성

`2025-11-25` 릴리스의 실험적 작업 기능은 이 확장과 **전송 형식이 호환되지 않습니다**. 두 인터페이스와 모두 상호 운용해야 하는 구현은 실험적 흐름과 확장 흐름을 병렬로 구현하고, 협상된 프로토콜 버전과 상대가 선언한 클라이언트 지원 기능에 따라 분기하는 방식으로 SDK 수준에서 중간 계층을 둘 수 있습니다. 다음 표는 각 조합에서 예상되는 동작을 요약합니다.

| 프로토콜 버전 | `tasks.*`(레거시) | `io.modelcontextprotocol/tasks` |
| --- | --- | --- |
| `2025-11-25` | `2025-11-25` 명세에 따른 레거시 실험적 작업입니다. 클라이언트는 `CallToolRequest`의 `task` 매개변수를 통해 요청별로 작업 확장을 선택하고, 서버는 그 명세에 따라 `tasks/result`, `tasks/get`, `tasks/cancel`과 (지원되는 경우) `tasks/list`를 사용합니다. 이 확장은 적용되지 않습니다. | 이 확장은 `2025-11-25` 프로토콜 버전에서 정의되지 않습니다. 서버는 이 지원 기능이 해당 프로토콜 버전에서 작업을 활성화하는 것으로 취급해서는 안 됩니다(**MUST NOT**). 요청은 클라이언트가 작업 지원 기능을 전혀 선언하지 않은 것처럼 진행됩니다. |
| `2026-06-30` | 레거시 지원 기능은 이 확장의 일부가 아닙니다. 서버는 레거시 지원 기능만 선언한 클라이언트를 반드시 이 확장에 대해 선언하지 않은 것으로 취급해야 합니다(**MUST**). 이 확장과 함께 `2025-11-25` 작업 명세를 동시에 지원하는 서버는 그러한 클라이언트의 `tasks/get`과 `tasks/cancel` 요청이 해당 흐름에서 생성된 작업에 대해 동작하도록 계속 허용해야 합니다(**SHOULD**). | 표준적인 경우입니다. 이 문서에 명시된 전체 작업 수명 주기를 따르며, `2025-11-25` 실험적 기능과 전송 수준에서 다음과 같은 차이가 있습니다.<ul><li>`tasks/result`가 제거되었습니다. 이를 호출하는 클라이언트는 반드시 `-32601`(Method Not Found)을 받아야 합니다(**MUST**).</li><li>`CallToolRequest`의 `task` 매개변수가 제거되었습니다. 서버는 이를 사용 선택으로 쓰지 말고 반드시 무시해야 합니다(**MUST**)(알 수 없는 필드로 취급).</li><li>`tasks.requests.*`, `tasks.cancel`, `tasks.list` 지원 기능 선언은 이 확장의 일부가 아닙니다. 이전에 이를 알리던 서버는 반드시 `io.modelcontextprotocol/tasks`를 선언하도록 마이그레이션해야 하며(**MUST**), 이 확장을 포함하는 어떤 프로토콜 버전에서도 레거시 지원 기능을 계속 알려서는 안 됩니다(**MUST NOT**).</li></ul> |

표준 `CallToolResult` 형태를 반환하는 서버, 즉 작업을 만들기로 선택하는 일이 전혀 없는 서버도 이 확장에서 명세를 완전히 준수합니다. 확장을 협상한 클라이언트는 확장된 모든 요청에 대해 반드시 두 결과 형태를 모두 처리해야 합니다(**MUST**).

## 보안 영향

- **작업 ID의 추측 불가능성.** 서버는 작업 ID를 서버에 저장된 상태에 대한 bearer 토큰으로 사용할 수 있습니다(**MAY**). 서버는 반드시 제3자가 열거하거나 추측할 수 없을 만큼 충분한 엔트로피로 작업 ID를 생성해야 합니다(**MUST**).
- **인증 바인딩.** 서버는 클라이언트가 작업에 접근할 권한이 있는지 확인하기 위해 반드시 작업 관련 요청마다 인증 및 인가 검사를 수행해야 합니다(**MUST**).
- **호출자 간 상관관계.** `tasks/list`가 없으므로 서버가 한 호출자의 작업이 존재한다는 사실을 다른 호출자에게 실수로 유출할 수 없습니다. 이는 범위가 잘못 지정된 목록이 관련 없는 작업 ID를 노출할 수 있었던 `2025-11-25` 작업 명세보다 개선된 점입니다.
- **입력 요청 신뢰 모델.** `inputRequests`는 사용자 입력 요청과 샘플링 페이로드를 서버에서 클라이언트를 거쳐 사용자나 모델로 전달합니다. 호스트는 반드시 이러한 페이로드에 표준 사용자 입력 요청/샘플링 요청과 같은 신뢰 모델을 적용해야 합니다(**MUST**). 작업은 신뢰 수준이 더 높은 채널이 아닙니다.

## 참조 구현

[mcpkit](https://github.com/panyam/mcpkit/blob/02cfbe0d2cada8167b9043b9130804c8638b0aa5/core/task_v2.go)에 구현되어 있습니다([사용 예시](https://github.com/panyam/mcpkit/tree/02cfbe0d2cada8167b9043b9130804c8638b0aa5/examples/tasks-v2) 참고).
