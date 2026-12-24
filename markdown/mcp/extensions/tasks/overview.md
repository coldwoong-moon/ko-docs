<!-- 원문: https://modelcontextprotocol.io/extensions/tasks/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 작업

오래 걸리는 MCP 작업의 비동기 실행

[ext-tasks 저장소](https://github.com/modelcontextprotocol/ext-tasks)에는 MCP 작업의 전체 명세와 문서가 있습니다.

- **[modelcontextprotocol/ext-tasks](https://github.com/modelcontextprotocol/ext-tasks)**: MCP 작업의 전체 명세와 문서입니다.

모든 도구 호출이 즉시 반환되는 것은 아닙니다. CI 파이프라인, 일괄 처리, 사람의 승인 같은 일부 작업은 몇 초, 몇 분, 또는 그 이상이 걸립니다. MCP 작업을 사용하면 서버가 차단하는 대신 영속적인 핸들을 반환할 수 있으므로, 클라이언트는 진행 상황을 폴링하고, 필요할 때 입력을 제공하고, 다시 연결한 뒤 최종 결과를 가져올 수 있습니다.

## 그냥 차단하면 안 되는 이유

작업이 끝날 때까지 연결을 열어 둘 수도 있습니다. 하지만 작업 확장은 차단 방식으로는 해결할 수 없는 다음 문제를 해결합니다.

- **오래 유지되는 연결이 없습니다.** 차단 방식은 작업이 진행되는 동안 연결을 점유합니다. 많은 클라이언트와 트랜스포트 중개자가 타임아웃을 적용하므로 몇 초를 넘으면 이 방식은 현실적이지 않습니다.
- **비정상 종료에 대한 복원력.** 작업 ID는 영속적인 핸들입니다. 클라이언트의 연결이 끊기거나 재시작되어도 같은 ID로 폴링을 재개할 수 있습니다.
- **진행 상황 가시성.** 작업에는 상태 메타데이터(`working`, `input_required`, `completed`, `failed`, `cancelled`)와 선택적인 상태 메시지가 있어 클라이언트가 진행 상황을 파악할 수 있습니다.
- **진행 중 상호 작용.** 작업에 입력이 필요하면(예: 사용자 확인을 위한 사용자 입력 요청) 작업은 `input_required`로 바뀌고 요청을 드러냅니다. 클라이언트는 `tasks/update`로 응답합니다. 두 번째 연결이나 요청하지 않은 서버발 클라이언트 메시지는 필요하지 않습니다.
- **서버 주도.** 작업을 만들지는 서버가 요청별로 결정합니다. 클라이언트는 확장 지원 기능을 통해 한 번만 사용을 선택하고, 도착하는 결과 형태가 무엇이든 처리합니다. 도구별 준비 과정이나 요청별 플래그가 없습니다.

## 작업의 동작 방식

작업은 표준 요청 흐름을 확장합니다. 서버가 요청이 오래 걸릴 것으로 판단하면 최종 결과 대신 작업 핸들을 반환합니다. 클라이언트는 완료될 때까지 폴링합니다.

1. **지원 기능 협상.** 클라이언트는 요청별 지원 기능에 `io.modelcontextprotocol/tasks`를 포함합니다. 서버는 자신의 `server/discover` 지원 기능에 같은 확장을 알립니다.

2. **작업 생성.** 지원되는 요청에 대한 응답으로 서버는 `taskId`, 초기 상태, TTL, 권장 폴링 간격이 담긴 `CreateTaskResult`(`resultType: "task"`로 식별)를 반환합니다. 작업은 응답을 보내기 전에 영구적으로 생성됩니다.

3. **폴링.** 클라이언트는 `taskId`로 `tasks/get`을 호출합니다. 응답에는 현재 상태가 담기며, 종료 상태인 경우 최종 결과나 오류가 담깁니다.

4. **진행 중 입력.** 작업이 `input_required`로 바뀌면 `tasks/get` 응답에 사용자 입력 요청이나 그 밖의 서버 요청이 담긴 `inputRequests` 맵이 포함됩니다. 클라이언트는 `tasks/update`로 이를 충족합니다.

5. **완료.** 상태가 `completed`가 되면 `result` 필드에는 원래 요청이 동기적으로 반환했을 내용이 들어 있습니다. 상태가 `failed`이면 `error` 필드에 JSON-RPC 오류가 들어 있습니다.

6. **취소.** 클라이언트는 언제든지 `tasks/cancel`을 보낼 수 있습니다. 취소는 협조적으로 이루어집니다. 서버는 취소 의사를 확인했다고 응답하지만 작업을 반드시 중단할 의무는 없습니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: tools/call (with tasks capability)
    Server-->>Client: CreateTaskResult (taskId, status: working)

    loop Poll until terminal
        Client->>Server: tasks/get (taskId)
        Server-->>Client: Task (status: working)
    end

    Note over Client,Server: Server needs user input
    Client->>Server: tasks/get (taskId)
    Server-->>Client: Task (status: input_required, inputRequests)
    Client->>Server: tasks/update (taskId, inputResponses)
    Server-->>Client: ack

    loop Poll until terminal
        Client->>Server: tasks/get (taskId)
        Server-->>Client: Task (status: working)
    end

    Client->>Server: tasks/get (taskId)
    Server-->>Client: Task (status: completed, result)
```

## 작업을 사용하는 경우

다음과 같은 사용 사례에는 작업이 잘 맞습니다.

**오래 걸리는 작업.** 몇 분에서 몇 시간이 걸리는 CI 파이프라인, 일괄 데이터 처리, 모델 학습 작업입니다.

**사람이 개입하는 워크플로.** 승인 관문, 검토 단계 등 사용자 확인을 위해 멈추는 모든 작업입니다. 작업은 `input_required`로 바뀌고 클라이언트가 요청을 표시합니다.

**외부 작업 시스템.** 서버가 이미 작업 ID를 사용하는 API(클라우드 배포, 비동기 API, 대기열에 넣는 작업)를 감싸고 있다면, 작업을 만들 때 태스크를 반환하고 작업이 끝나면 태스크를 완료 처리합니다.

**불안정한 연결.** 모바일 클라이언트, 간헐적으로 끊기는 네트워크, 연결이 끊어지는 환경입니다. 작업 ID는 연결이 끊겨도 유지됩니다.

**일괄 처리.** 많은 항목을 처리하며 부분 진행 상황이 의미 있는 작업(대량 가져오기, 대규모 업데이트)입니다. 상태 메시지로 진행 상황을 보고합니다.

## 작업 수명 주기

| 상태 | 의미 |
| --- | --- |
| `working` | 작업이 진행 중입니다. |
| `input_required` | 계속하려면 서버에 클라이언트 입력이 필요합니다. `inputRequests`를 참고하세요. |
| `completed` | 작업이 끝났습니다. `result` 필드에 최종 출력이 들어 있습니다. |
| `failed` | 실행 중에 JSON-RPC 오류가 발생했습니다. `error` 필드에 자세한 내용이 있습니다. |
| `cancelled` | 작업이 취소되었습니다(항상 받아들여지는 것은 아닙니다). |

`completed`, `failed`, `cancelled`는 종료 상태입니다. 이 상태가 되면 작업의 상태는 더 이상 바뀌지 않습니다.

## 알림

서버는 `notifications/tasks`로 상태 업데이트를 푸시할 수 있습니다. 클라이언트는 `subscriptions/listen` 메커니즘을 통해 이 알림을 수신하겠다고 선택합니다. 각 알림에는 작업의 전체 상태가 담겨 있으므로 추가로 `tasks/get`을 왕복 호출할 필요가 없습니다.

기본 방식은 폴링입니다. 서버가 알림을 지원하면 클라이언트는 폴링 대신 알림에 의존할 수 있습니다.

## 구현 가이드

### MCP 클라이언트

작업으로 확장된 응답을 처리하려면 클라이언트는 다음을 반드시 수행해야 합니다.

#### 1. 지원 선언하기

요청별 지원 기능에 이 확장을 포함합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "...",
  "params": {
    // Other fields...
    "_meta": {
      // Other fields...
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/tasks": {},
        },
      },
    },
  },
}
```

#### 2. 다형적 결과 처리하기

지원되는 요청(예: `tools/call`)을 보낼 때는 표준 결과나 `resultType: "task"`인 `CreateTaskResult` 중 어느 쪽이든 받을 수 있도록 준비합니다.

#### 3. 완료될 때까지 폴링하기

반환된 `taskId`로 `tasks/get`을 호출하고 `pollIntervalMs` 값을 지킵니다. 작업이 종료 상태(`completed`, `failed`, `cancelled`)가 될 때까지 계속 폴링합니다.

#### 4. 입력 요청 처리하기

작업 상태가 `input_required`이면 `inputRequests` 맵을 읽고, 요청을 사용자나 모델에 제시한 다음, `tasks/update`로 응답을 제출합니다.

#### 5. 작업 ID 저장하기

클라이언트가 비정상 종료되거나 재시작된 뒤에도 폴링을 재개할 수 있도록 작업 ID를 영구적으로 저장합니다.

### MCP 서버

서버에서 작업을 반환하려면 다음과 같이 합니다.

#### 1. 지원 알리기

`server/discover` 지원 기능에 이 확장을 포함합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    // Other fields...
    "capabilities": {
      "extensions": {
        "io.modelcontextprotocol/tasks": {},
      },
    },
  },
}
```

#### 2. 클라이언트 지원 기능 확인하기

`CreateTaskResult`를 반환하기 전에 클라이언트가 요청별 지원 기능에 이 확장을 포함했는지 확인합니다. 지원을 선언하지 않은 클라이언트에는 절대로 작업을 반환하지 않습니다.

#### 3. CreateTaskResult 반환하기

요청이 오래 걸릴 예정이면 `resultType: "task"`와 `Task` 객체로 응답합니다. 이 객체에는 고유한 `taskId`, 초기 상태, `ttlMs`, `pollIntervalMs`가 들어 있습니다. 응답을 보내기 전에 작업이 반드시 영구적으로 생성되어 있어야 합니다.

#### 4. tasks/get 제공하기

폴링할 때마다 현재 작업 상태를 반환합니다. 종료 상태에서는 `result`(`completed`인 경우)나 `error`(`failed`인 경우) 필드를 포함합니다.

#### 5. tasks/update 처리하기

처리되지 않은 `inputRequests`에 대응하는 키로 `inputResponses`를 받습니다. 빈 결과로 수신을 확인합니다. 알 수 없는 키나 이미 충족된 키에 대한 응답은 무시합니다.

#### 6. tasks/cancel 처리하기

취소 요청에는 빈 결과로 수신을 확인합니다. 가능하면 취소를 받아들이되, 취소는 협조적으로 이루어지므로 작업이 `cancelled`가 아닌 종료 상태에 도달할 수도 있습니다.

## 클라이언트 지원

!!! note "Note"

    MCP 작업은 [MCP 핵심 명세](../../specification/2026-07-28/index.md)의 확장입니다. 호스트 지원 여부는 클라이언트마다 다릅니다.

클라이언트별 확장 지원 여부는 [클라이언트 지원표](../client-matrix.md)를 참고하세요. 작업을 지원하려면 클라이언트와 서버 양쪽에서 명시적으로 사용을 선택해야 합니다.

## 명세

작업 확장은 [ext-tasks 저장소](https://github.com/modelcontextprotocol/ext-tasks)에 명세되어 있습니다. 표준 MCP [확장 협상](../overview.md#negotiation) 메커니즘을 사용합니다. 클라이언트는 각 요청의 `_meta`에 담아 보내는 `io.modelcontextprotocol/clientCapabilities`의 `extensions` 필드에 지원을 선언하고, 서버는 [`server/discover`](https://modelcontextprotocol.io/specification/draft/server/discover)가 반환하는 지원 기능에 자신의 지원을 알립니다.
