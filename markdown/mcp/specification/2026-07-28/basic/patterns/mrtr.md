<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 다중 왕복 요청

!!! note "Note"

    다중 왕복 요청(Multi Round-Trip Requests, MRTR)은 MCP 명세의 이 버전에서 도입되었습니다. 이는 서버가 시작하는 요청을 보내던 이전 방식을 대체합니다. 서버는 `roots/list`, `sampling/createMessage`, `elicitation/create` 같은 서버에서 클라이언트로의 요청을 반드시 MRTR 패턴으로 보내야 합니다(**MUST**). 서버가 시작하는 요청의 이전 패턴은 더 이상 지원되지 않습니다. 이는 호환성을 깨는 변경입니다.

!!! note "Note"

    간결함을 위해 이 페이지의 요청 예제에서는 `_meta` 요청 메타데이터(`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientInfo`, `io.modelcontextprotocol/clientCapabilities`)를 생략합니다. 모든 요청에는 필수 `_meta` 필드가 반드시 포함되어야 합니다(**MUST**). [`_meta`](../index.md#_meta)를 참고하세요.

## 다중 왕복 요청

Model Context Protocol(MCP)은 클라이언트 요청을 처리하는 동안 서버가 사용자에게 추가 정보를 요청하는 여러 방법(`roots/list`, `sampling/createMessage`, `elicitation/create` 등)을 정의합니다. **다중 왕복 요청** 패턴은 서버 인스턴스 사이에 공유 저장소 계층을 두거나 상태를 유지하는 부하 분산을 요구하지 않고도 이러한 서버 요청을 처리하는 표준화된 방법을 제공합니다.

상위 수준의 흐름은 다음과 같이 동작합니다.

1. 클라이언트가 작업을 수행하는 데 필요한 매개변수와 함께 초기 요청을 서버에 보냅니다.
1. 서버가 요청을 처리하는 데 추가 정보가 필요하다고 판단하고 더 많은 정보를 요청하는 응답을 보냅니다.
1. 클라이언트가 사용자나 다른 원천에서 요청된 정보를 수집한 뒤, 요청된 추가 정보를 포함해 원래 요청을 재시도합니다.
1. 서버가 작업을 완료하기에 충분한 정보가 있다고 판단하고 최종 결과로 응답합니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: client request (id: 1, request params)
    note over S: Server needs more info <br/> to process request.
    S-->>C: Request for additional input.

    note over C: Client gathers input and <br/> retries initial request.
    C->>S: client request (id: 2, request params, requested input)
    note over S: Server has enough information <br/> to complete the request.
    S-->>C: Result (id: 2, result)
```

### 핵심 타입

이 흐름은 MCP에서 다음 타입으로 구현됩니다.

#### InputRequests

[`InputRequests`](https://modelcontextprotocol.io/specification/2026-07-28/schema#inputrequests) 객체는 서버에서 클라이언트로의 요청을 담은 맵입니다. 키는 서버가 할당한 문자열 식별자이고, 값은 요청 객체(예: [`ElicitRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#elicitrequest), [`CreateMessageRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#createmessagerequest), [`ListRootsRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#listrootsrequest))입니다.

```json
{
  "github_login": {
    "method": "elicitation/create",
    "params": {
      "mode": "form",
      "message": "Please provide your GitHub username",
      "requestedSchema": {
        "type": "object",
        "properties": {
          "name": { "type": "string" }
        },
        "required": ["name"]
      }
    }
  },
  "capital_of_france": {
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
      "systemPrompt": "You are a helpful assistant.",
      "maxTokens": 100
    }
  }
}
```

#### InputResponses

[`InputResponses`](https://modelcontextprotocol.io/specification/2026-07-28/schema#inputresponses) 객체는 서버 요청에 대한 클라이언트 응답을 담은 맵입니다. 키는 `InputRequests` 맵의 키에 대응하고, 값은 각 요청에 대한 클라이언트의 결과(예: [`ElicitResult`](https://modelcontextprotocol.io/specification/2026-07-28/schema#elicitresult), [`CreateMessageResult`](https://modelcontextprotocol.io/specification/2026-07-28/schema#createmessageresult), [`ListRootsResult`](https://modelcontextprotocol.io/specification/2026-07-28/schema#listrootsresult))입니다.

```json
{
  "github_login": {
    "action": "accept",
    "content": {
      "name": "octocat"
    }
  },
  "capital_of_france": {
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

#### InputRequiredResult

[`InputRequiredResult`](https://modelcontextprotocol.io/specification/2026-07-28/schema#inputrequiredresult)는 요청을 완료하기 전에 추가 입력이 필요함을 나타내는 [`Result`](../index.md#responses) 타입입니다.

- `inputRequests` *(선택)*: 클라이언트가 처리해야 하는, 서버가 시작한 요청을 담은 [`InputRequests`](https://modelcontextprotocol.io/specification/2026-07-28/schema#inputrequests) 맵입니다.
- `requestState` *(선택)*: 서버에만 의미가 있는 불투명한 문자열입니다. 클라이언트는 그 내용을 검사하거나, 파싱하거나, 수정하거나, 어떤 가정도 해서는 안 됩니다(**MUST NOT**).

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "input_required",
    "inputRequests": {
      // Elicitation request.
      "github_login": {
        "method": "elicitation/create",
        "params": {
          "mode": "form",
          "message": "Please provide your GitHub username",
          "requestedSchema": {
            "type": "object",
            "properties": {
              "name": { "type": "string" }
            },
            "required": ["name"]
          }
        }
      },
      // Sampling request.
      "capital_of_france": {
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
            "hints": [{ "name": "claude-3-sonnet" }],
            "intelligencePriority": 0.8,
            "speedPriority": 0.5
          },
          "systemPrompt": "You are a helpful assistant.",
          "maxTokens": 100
        }
      }
    },
    "requestState": "AEAD-protected blob"
  }
}
```

### 지원되는 요청

서버는 다음 클라이언트 요청에 `InputRequiredResult` 응답을 보낼 수 있습니다(**MAY**).

| 클라이언트 요청 | InputRequiredResult 지원 |
| --- | --- |
| [`prompts/get`](../../server/prompts.md#getting-a-prompt) | 예 |
| [`resources/read`](../../server/resources.md#reading-resources) | 예 |
| [`tools/call`](../../server/tools.md#calling-tools) | 예 |

서버는 그 밖의 클라이언트 요청에 `InputRequiredResult` 응답을 보내서는 안 됩니다(**MUST NOT**).

### 기본 워크플로

기본 워크플로는 서버가 클라이언트-서버 요청의 일부로 클라이언트에 추가 입력을 요청하는 방법을 설명합니다. 이 예에서는 클라이언트 요청으로 `tools/call`을 사용하지만, 위에 나열된 지원되는 모든 요청에 같은 패턴이 적용됩니다.

특히 이 방식을 사용하면 서버는 서버 측 상태를 전혀 유지하지 않고도 추가 정보를 요청할 수 있습니다. 서버는 필요한 컨텍스트를 `requestState` 필드에 인코딩하고, 클라이언트는 재시도할 때 이를 그대로 돌려보냅니다.

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    C->>S: tools/call (id: 1)
    note over S: Server needs more info via Elicitation
    S-->>C: InputRequiredResult (id: 1, ElicitRequest, requestState)
    note over C,S: Initial Request Terminated

    C->>U: Prompts user for input
    U-->>C: Provides responses

    note over C: Client retries tool call <br/> with inputResponses and requestState
    C->>S: tools/call (id: 2, ElicitResult, requestState)
    note over S: Server reconstitutes state<br/>Completes execution
    S-->>C: Result (id: 2, CallToolResult)
```

각 단계의 요청은 완전히 독립적입니다. 재시도를 처리하는 서버에는 재시도 요청에 직접 들어 있는 것 외에 다른 정보가 필요하지 않습니다.

#### 서버 요구 사항(기본 워크플로)

1. 서버는 모든 [지원되는 클라이언트 요청](#supported-requests)에 `InputRequiredResult`로 응답할 수 있습니다(**MAY**).
1. `InputRequiredResult`는 `inputRequests` 필드를 포함할 수 있습니다(**MAY**).
    - `inputRequests`의 키는 서버가 할당한 식별자이며 요청 범위 안에서 반드시 고유해야 합니다(**MUST**).
    - `inputRequests`의 값은 반드시 [`ElicitRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#elicitrequest), [`CreateMessageRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#createmessagerequest), [`ListRootsRequest`](https://modelcontextprotocol.io/specification/2026-07-28/schema#listrootsrequest) 중 하나인 요청 객체여야 합니다(**MUST**)

1. `InputRequiredResult`는 `requestState` 필드를 포함할 수 있습니다(**MAY**). 지정하면 이 필드는 서버에만 의미가 있는 불투명한 문자열입니다. 서버는 어떤 형식으로든(예: base64로 인코딩한 JSON, 암호화된 JWT, 직렬화된 바이너리) 자유롭게 상태를 인코딩할 수 있습니다.
1. 클라이언트 요청에 `requestState` 필드가 있으면 서버는 `requestState`를 반드시 공격자가 제어하는 입력으로 취급해야 합니다(**MUST**). `requestState`가 인가, 리소스 접근, 비즈니스 로직에 영향을 주면 서버는 반드시 그 무결성을 보호하고(예: HMAC 또는 AEAD)(**MUST**) 검증에 실패한 상태를 반드시 거부해야 합니다(**MUST**). 변조가 요청 실패보다 나쁜 결과를 일으킬 수 없을 때에만 무결성 보호를 생략할 수 있습니다(**MAY**).
1. 재전송 공격을 방지하기 위해 서버는 무결성이 보호되는 `requestState` 페이로드 안에 다음을 포함하고 받을 때 각각을 검증하는 것이 좋습니다(**SHOULD**).
    - 인증된 주체. 다른 주체가 제시한 상태를 거부합니다.
    - 짧은 만료 시간(TTL). 만료된 뒤에 제시된 상태를 거부합니다.
    - 원래 요청의 식별자. 예를 들어 메서드 이름과 주요 매개변수의 다이제스트이며, 일치하지 않는 요청에 제시된 상태를 거부합니다.

        !!! warning "Warning"

            이러한 조치는 재전송 가능 기간을 제한하고 사용자 간 및 요청 간 재사용을 방지하지만, 그 자체로 일회성 사용을 보장하지는 않습니다. 주어진 `requestState`를 최대 한 번만 사용해야 하는 서버(예: 일회성 교환)는 반드시 서버 측에서 그 불변 조건을 강제해야 합니다(**MUST**).

1. 서버는 모든 `InputRequiredResult` 응답에 `inputRequests`와 `requestState` 중 적어도 하나를 반드시 포함해야 합니다(**MUST**).
1. 서버는 클라이언트가 지원 기능에서 지원을 선언하지 않은 `inputRequests`를 보내서는 안 됩니다(**MUST NOT**). 예를 들어 클라이언트가 `elicitation` 지원을 선언하지 않으면 서버는 `inputRequests` 필드에 `elicitation/create` 요청을 포함해서는 안 됩니다(**MUST NOT**).
1. 서버는 클라이언트가 `inputRequests`를 처리하거나 원래 요청을 재시도할 것이라고 가정해서는 안 됩니다(**MUST NOT**). 요청을 완료하는 데 필요한 것을 얻을 때까지 사용자에게 반복해서 정보를 요청하려면, 서버는 같은 요청의 여러 시도에 `InputRequiredResult`를 반환하기로 선택할 수 있습니다(**MAY**).

#### 클라이언트 요구 사항(기본 워크플로)

1. 클라이언트가 `inputRequests` 필드가 있는 `InputRequiredResult`를 받으면, 원래 요청을 재시도하기 전에 반드시 요청된 입력을 구성해야 합니다(**MUST**). `InputRequiredResult`에 `inputRequests` 필드가 *없으면* 클라이언트는 원래 요청을 즉시 재시도할 수 있습니다(**MAY**).
1. `InputRequiredResult`에 `requestState` 필드가 있으면 클라이언트는 원래 요청을 재시도할 때 반드시 그 필드의 정확한 값을 그대로 돌려보내야 합니다(**MUST**). 클라이언트는 `requestState`의 내용을 검사하거나, 파싱하거나, 수정하거나, 어떤 가정도 해서는 안 됩니다(**MUST NOT**). `InputRequiredResult`에 `requestState` 필드가 없으면 클라이언트는 재시도에 이를 포함해서는 안 됩니다(**MUST NOT**).
1. 초기 요청과 재시도는 독립적인 요청이므로 JSON-RPC `id`는 반드시 서로 달라야 합니다(**MUST**).
1. `inputRequests`와 `requestState` 필드는 모두 클라이언트의 원래 요청 재시도에만 영향을 줍니다. 클라이언트가 병렬로 보낼 수 있는 다른 요청에 사용해서는 안 됩니다(**MUST NOT**).

### 오류 처리

서버는 클라이언트가 제공한 데이터가 유효한 `InputResponses` 객체인지, 그 안의 정보를 올바르게 파싱할 수 있는지 검증하는 것이 좋습니다(**SHOULD**). 프로토콜 오류(형식이 잘못된 JSON, 유효하지 않은 스키마, 내부 서버 오류)는 적절한 오류 코드와 메시지가 있는 JSON-RPC 오류 응답을 반환하는 것이 좋습니다(**SHOULD**).

`InputResponses` 객체에 예상하지 못한 추가 매개변수가 제공되면, 서버는 인식하지 못하거나 필요하지 않은 정보를 무시하는 것이 좋습니다(**SHOULD**).

클라이언트가 이전 `InputRequests`에서 요청된 정보를 모두 보내지 않았고 서버가 요청을 처리하는 데 누락된 정보가 필요하면, 서버는 오류를 반환하는 대신 누락된 정보를 다시 요청하는 새 `InputRequiredResult`로 응답하는 것이 좋습니다(**SHOULD**).

### 보안 고려 사항

`requestState`는 클라이언트를 거치므로, 악의적이거나 침해된 클라이언트가 이를 수정해 서버 동작을 바꾸거나, 인가 검사를 우회하거나, 서버 로직을 손상시키려고 시도할 수 있습니다. 서버는 위의 [서버 요구 사항](#server-requirements-basic-workflow)에 설명된 대로 반드시 요청 상태를 검증해야 합니다(**MUST**).
