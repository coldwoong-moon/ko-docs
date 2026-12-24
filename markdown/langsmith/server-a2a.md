<!-- 원문: https://docs.langchain.com/langsmith/server-a2a | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server의 A2A 엔드포인트

A2A 프로토콜을 사용해 LangSmith의 분산 추적과 함께 에이전트 간 통신을 구현합니다.

[Agent2Agent(A2A)](https://a2a-protocol.org/latest/)는 대화형 AI 에이전트 간 통신을 위한 Google의 프로토콜입니다. [LangSmith는 A2A 지원을 구현](https://docs.langchain.com/langsmith/server-api-ref)하므로, 에이전트가 표준화된 프로토콜로 다른 A2A 호환 에이전트와 통신할 수 있습니다.

A2A 엔드포인트는 [Agent Server](agent-server.md)의 `/a2a/{assistant_id}`에서 사용할 수 있습니다.

## 프로토콜 버전

Agent Server는 A2A **v1.0** JSON-RPC 바인딩을 사용하며 v0.3 메서드 이름도 받으므로 기존 v0.3 클라이언트가 계속 동작합니다. 스트리밍 응답을 포함한 v1 응답 형태를 선택하려면 `A2A-Version: 1.0`을 보내세요. 헤더가 없거나 비어 있거나 `0.3`이면 레거시 응답 형태가 유지됩니다. 메서드 이름만으로는 v1 와이어 형태가 선택되지 않습니다.

협상은 메이저 버전과 마이너 버전을 비교하고 숫자 패치 구성 요소는 무시합니다. 예를 들어 `1.0.1`은 v1 출력을, `0.3.1`은 레거시 출력을 선택합니다. 지원되지 않는 메이저/마이너 버전과 형식이 잘못된 헤더 값은 JSON-RPC 오류 `-32009`를 반환합니다. 앞뒤 공백은 무시됩니다.

!!! note

    와이어 버전 협상에는 Agent Server `0.19.0` 이상이 필요합니다. 이전 릴리스는 `A2A-Version`을 무시하고 항상 레거시 응답 형태를 반환합니다.

에이전트 카드는 인터페이스 하나를 선언합니다.

```json
"supportedInterfaces": [
  {
    "url": "https://your-deployment/a2a/{assistant_id}",
    "protocolBinding": "JSONRPC",
    "protocolVersion": "1.0"
  }
]
```

!!! warning

    v1 와이어 협상이 없으면 메서드 이름이 응답의 enum 대소문자를 선택합니다. v1.0 이름은 SCREAMING_SNAKE_CASE(`TASK_STATE_WORKING`, `ROLE_AGENT`)를 반환하고, v0.3 이름은 소문자(`working`, `agent`)를 반환합니다. 클라이언트마다 한 계열을 골라 계속 사용하세요. 봉투(envelope)도 메서드에 따라 달라집니다. `SendMessage`는 태스크를 `result.task`로 감싸고, `GetTask`와 모든 v0.3 메서드는 `result`에 직접 반환합니다. `ListTasks`는 `result.tasks`를 반환합니다.

    v1 와이어 협상을 사용하면 두 메서드 계열 모두 SCREAMING_SNAKE_CASE enum을 반환합니다. 전송 메서드는 태스크를 `result.task`로 감싸고, 태스크 조회는 `result`에 직접 반환하며, `ListTasks`는 `result.tasks`를 반환합니다.

헤더는 응답의 다음 부분도 변경합니다.

| 영역 | 레거시 출력 | V1 출력 |
|---|---|---|
| 태스크, 메시지, 파트 | `kind`와 중첩된 파일 필드를 포함 | 프로토콜 `kind`를 생략하고 `url` / `raw`, `mediaType`, `filename`을 사용 |
| 스트리밍 이벤트 | `final`이 있는 평면 객체 | `statusUpdate` / `artifactUpdate` 래퍼 |
| 도구 결과 봉투 | `tool_results`. 기존 클라이언트를 위해 유지 | 서버가 생성한 봉투는 `toolResults`. 애플리케이션 데이터는 그대로 유지 |
| 타임스탬프 | `+00:00` 접미사가 있는 UTC | `Z` 접미사가 있는 UTC |

!!! warning

    `a2a-sdk` Python 패키지 1.x로 만든 클라이언트는 기본적으로 모든 요청에 `A2A-Version: 1.0`을 보냅니다. 배포가 Agent Server `0.19.0`으로 업그레이드되면 이러한 클라이언트는 자기 쪽에서 아무것도 바꾸지 않아도 v1 응답 형태를 받기 시작합니다. 업그레이드하기 전에 `kind`, `final`, 중첩된 `file` 필드 또는 `tool_results`를 읽는 클라이언트 코드를 업데이트하세요.

## 지원되는 메서드

| v1.0 이름 | v0.3 이름 | 지원 여부 |
|---|---|---|
| `SendMessage` | `message/send` | 예, 기본적으로 블로킹. [실행이 끝나기 전에 반환하기](#return-before-the-run-finishes) 참고 |
| `SendStreamingMessage` | `message/stream` | 예, Server-Sent Events |
| `GetTask` | `tasks/get` | 예 |
| `CancelTask` | `tasks/cancel` | 예 |
| `ListTasks` | — | 예 |
| `GetExtendedAgentCard` | — | 예, v1.0 이름으로만 |
| `SubscribeToTask` | — | 아직 지원하지 않음, `-32601` 반환 |
| `*TaskPushNotificationConfig` | — | 아직 지원하지 않음, `-32601` 반환 |

v0.3 이름은 정확히 네 개만 받습니다: `message/send`, `message/stream`, `tasks/get`, `tasks/cancel`. `agent/getAuthenticatedExtendedCard`와 `tasks/resubscribe`를 포함한 나머지는 모두 `-32601 Method not found`를 반환합니다.

JSON-RPC 바인딩만 사용할 수 있습니다. gRPC와 HTTP+JSON은 구현되어 있지 않습니다.

### 실행이 끝나기 전에 반환하기

기본적으로 `SendMessage`는 실행이 끝날 때까지 요청을 열어 둡니다. 실행이 만들어지는 즉시 태스크를 받으려면 `configuration`에서 `returnImmediately`를 `true`로 설정하세요.

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "SendMessage",
  "params": {
    "message": {
      "role": "ROLE_USER",
      "parts": [{"text": "hello"}],
      "messageId": "message-1"
    },
    "configuration": {"returnImmediately": true}
  }
}
```

응답은 `TASK_STATE_SUBMITTED` 또는 `TASK_STATE_WORKING` 상태의 태스크이며 아티팩트는 없습니다. 상태가 종료 상태나 `TASK_STATE_INPUT_REQUIRED`가 될 때까지 반환된 `id`로 `GetTask`를 폴링하세요. 완료된 태스크는 블로킹 `SendMessage`가 반환하는 것과 같은 파트로 에이전트의 답변을 `artifacts`에 담고 있습니다.

- **`returnImmediately`**: v1.0 플래그. 두 플래그를 모두 보내면 우선합니다.
- **`blocking`**: v0.3 플래그. `"blocking": false`는 `"returnImmediately": true`와 같이 동작합니다.

각 플래그는 불리언이나 `null`이어야 하며, `null`은 설정하지 않은 것으로 간주합니다. 다른 값은 실행이 만들어지기 전에 `-32602`를 반환합니다.

### 응답의 태스크 기록

컨텍스트에는 많은 태스크가 있습니다. 기본적으로 `SendMessage`, `GetTask`, `ListTasks`는 요청한 태스크뿐 아니라 **전체 컨텍스트**의 기록을 반환합니다. 컨텍스트의 두 번째 태스크는 첫 번째 태스크의 메시지를 다시 보내므로, 모든 기록 항목을 렌더링하는 클라이언트는 이전 도구 결과와 A2UI 페이로드를 포함해 이전 턴을 다시 표시합니다.

요청한 태스크에 속한 메시지만 받으려면 `historyScope`를 `task`로 설정하세요. 기본값은 `context`로 유지되므로 기존 통합에는 영향이 없습니다.

옵션을 넣는 위치는 메서드에 따라 다릅니다. `SendMessage`는 `configuration`에서 읽습니다.

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "SendMessage",
  "params": {
    "message": {
      "role": "ROLE_USER",
      "parts": [{"text": "Second request"}],
      "messageId": "message-2",
      "contextId": "8b1f0e5c-9a3d-4f27-b0c8-2e6a5d4c1b7a"
    },
    "configuration": {"historyScope": "task"}
  }
}
```

`GetTask`와 `ListTasks`는 `params`에서 직접 읽습니다.

```json
{"jsonrpc": "2.0", "id": "2", "method": "GetTask",
 "params": {"id": "<taskId>", "historyScope": "task"}}
```

클라이언트가 요청 본문에 필드를 추가할 수 없다면 대신 헤더를 보내세요. 요청에 명시한 값이 헤더보다 우선합니다.

```
LangGraph-A2A-History-Scope: task
```

에이전트 카드는 `capabilities.extensions`에서 이 기능을 알리므로, 지원된다고 가정하지 않고 감지할 수 있습니다.

```json
{
  "uri": "https://langchain.com/a2a/extensions/history-scope/v1",
  "description": "Choose task-only or full-context response history",
  "required": false,
  "params": {
    "header": "LangGraph-A2A-History-Scope",
    "values": ["context", "task"],
    "default": "context",
    "methods": ["SendMessage", "GetTask", "ListTasks"]
  }
}
```

알아 둘 만한 제한이 세 가지 있습니다.

- 스트리밍은 두 기록 옵션을 모두 무시합니다. `SendStreamingMessage`는 `historyScope`도 `historyLength`도 읽지 않으며, 이를 보내도 오류를 반환하지 않습니다. 따라서 SSE에서는 둘 중 어느 것에도 의존하지 마세요.
- `historyLength`의 상한은 10입니다. 더 큰 값은 `historyLength cannot exceed 10`과 함께 `-32602`를 반환합니다.
- 범위는 `historyLength`보다 먼저 적용되므로 *해당 태스크의* 마지막 N개 메시지를 받습니다.

인식할 수 없는 값은 `historyScope must be 'context' or 'task'`와 함께 `-32602`를 반환합니다. `historyscope`처럼 대소문자가 잘못된 키는 오류가 아닙니다. 무시되고 아무 알림 없이 전체 컨텍스트 기록을 받게 되므로, 필터링이 동작하지 않는 것 같으면 철자를 확인하세요.

!!! warning

    완료된 태스크의 `taskId`를 다시 보내지 마세요. 새 턴마다 같은 컨텍스트 안에서 새 태스크가 시작되므로 `contextId`만 보내세요. 종료된 태스크를 지정한 메시지는 `-32004`로 거부되고, 다른 에이전트가 발급한 `taskId`는 `-32001`로 거부됩니다.

### 인터럽트

그래프가 `interrupt()`를 호출하면 태스크는 `TASK_STATE_INPUT_REQUIRED`로 바뀌고 이름이 `Interrupt`인 아티팩트를 담습니다. 아티팩트에는 대기 중인 인터럽트마다 `DataPart`가 하나씩 있습니다.

```json
{
  "name": "Interrupt",
  "description": "Agent requires input to continue",
  "parts": [
    {
      "kind": "data",
      "data": {
        "id": "<interruptId>",
        "value": "<value passed to interrupt()>",
        "response_schema": "<JSON Schema for the resume value>"
      }
    }
  ]
}
```

`response_schema`는 그래프가 `interrupt()`에 전달한 경우에만 나타납니다.

재개하려면 인터럽트된 태스크의 `taskId`와 `contextId`로 메시지를 보내세요. 재개 값은 `{"data": {"resume": true}}`처럼 `DataPart`의 `resume` 키에 넣거나 텍스트 파트로 보냅니다. 텍스트 파트는 그대로 재개 값으로 사용됩니다. `resume` `DataPart`는 최대 하나만 보내세요. 둘 이상이면 `-32602`를 반환합니다.

태스크가 입력을 기다리고 있지 않으면 `resume` `DataPart`는 `-32602`를 반환하지만, 텍스트 파트는 재개 값이 아니라 일반 메시지로 처리됩니다.

## 에이전트 카드 검색

각 어시스턴트는 자신의 기능을 설명하고 다른 에이전트가 연결하는 데 필요한 정보를 제공하는 A2A 에이전트 카드를 자동으로 노출합니다. 다음을 사용해 모든 어시스턴트의 에이전트 카드를 가져올 수 있습니다.

```
GET /.well-known/agent-card.json?assistant_id={assistant_id}
```

에이전트 카드에는 어시스턴트의 이름, 설명, 사용할 수 있는 스킬, 지원되는 입력/출력 모드, 통신용 A2A 엔드포인트 URL이 포함됩니다.

요청에 `assistant_id`가 없을 때 카드를 제공하려면 [`DEFAULT_A2A_ASSISTANT_ID`](env-var-self-hosted.md) 환경 변수를 설정하세요. 에이전트 카드 URL에 내부 호스트가 표시되면 `LANGGRAPH_API_URL`을 배포의 공개 URL로 설정하세요.

## 선택적 기능

이 기능들은 Assistants API의 `metadata.a2a`를 통해 어시스턴트별로 구성합니다. `langgraph.json`으로는 어시스턴트 메타데이터를 설정할 수 없으므로 배포한 뒤 어시스턴트를 패치하세요.

### 입력 및 출력 모드 선언하기

```json
{
  "metadata": {
    "a2a": {
      "input_modes": ["text/plain", "application/pdf"],
      "output_modes": ["text/plain", "application/pdf"]
    }
  }
}
```

이 값은 카드의 `defaultInputModes`/`defaultOutputModes`와 생성된 스킬의 모드에 모두 사용됩니다. 알리는 용도일 뿐이므로 선언되지 않은 모드도 여전히 받습니다. 교체는 필드별로 이루어지므로 둘 다 재정의하려면 둘 다 보내세요. 빈 목록은 거부됩니다.

### 파일 파트

`FilePart`는 양방향으로 동작합니다. 들어오는 파일, 이미지, 오디오, 비디오 파트는 LangChain 콘텐츠 블록이 됩니다. 나가는 콘텐츠 블록은 태스크 기록과 스트리밍된 최종 아티팩트에서 다시 `FilePart`로 매핑됩니다. MIME 타입, URI, 파일 이름은 그대로 전달되고, 인라인 데이터는 표준 base64로 다시 인코딩됩니다.

들어오는 파트는 v0.3 `file` 객체나 v1 `url` 및 `raw` 멤버를 사용할 수 있으며, `mediaType`과 `filename`은 선택 사항입니다. Agent Server는 `A2A-Version` 헤더의 값과 관계없이 두 형식을 모두 받으며, `url` 값을 직접 가져오지는 않습니다. `url`이나 `raw`를 다른 콘텐츠 멤버(`text`, `data`, `url`, `raw`, `file`)와 결합한 파트는 JSON-RPC 오류 `-32602`를 반환합니다. `A2A-Version: 1.0`에서는 모든 파트에 콘텐츠 멤버가 정확히 하나 있어야 하며, 그렇지 않은 파트는 `-32602`를 반환합니다.

### A2UI v0.9

A2UI는 기본적으로 꺼져 있습니다. 환경 변수로 배포의 모든 어시스턴트에 대해 켤 수 있습니다.

```bash
A2A_A2UI_ENABLED=true
```

또는 어시스턴트별로 사용을 선택할 수 있습니다.

```json
{ "metadata": { "a2a": { "a2ui": true } } }
```

어시스턴트별 `a2ui` 값은 `A2A_A2UI_ENABLED`보다 우선하므로, 활성화된 배포에서 특정 어시스턴트만 A2UI를 끌 수도 있습니다. 각 실행은 시작할 때의 설정을 기록하므로, 설정을 변경한 뒤에도 `GetTask`와 `ListTasks`는 기존 태스크를 같은 방식으로 렌더링합니다.

A2UI가 활성화되면 카드는 확장을 알리고 두 모드 목록에 표준 MIME 타입을 추가합니다.

```json
"capabilities": {
  "extensions": [
    {
      "uri": "https://a2ui.org/a2a-extension/a2ui/v0.9",
      "description": "Ability to render A2UI v0.9",
      "required": false,
      "params": {
        "v0.9": {
          "supportedCatalogIds": [],
          "acceptsInlineCatalogs": false
        }
      }
    }
  ]
}
```

클라이언트는 `A2A-Extensions` 헤더에 확장의 URI를 보내 요청별로 확장을 활성화합니다. 레거시 `X-A2A-Extensions` 헤더도 동작합니다.

```text
A2A-Extensions: https://a2ui.org/a2a-extension/a2ui/v0.9
```

서버는 A2UI v0.9 스키마가 정의하는 위치인 `params.message.metadata`(`a2uiClientCapabilities`와 `a2uiClientDataModel`)에서 A2UI 클라이언트 기능과 클라이언트 데이터 모델을 읽습니다. 기능은 `{"v0.9": {"supportedCatalogIds": [...]}}`처럼 태그가 지정된 형태를 사용합니다. 평면 기능 객체는 거부됩니다.

A2UI `DataPart`는 A2UI 메시지 객체 하나 또는 메시지 배열을 담으며, `metadata.mimeType`은 A2UI MIME 타입으로 설정합니다.

- **`application/json+a2ui`**: 표준 타입. 카드가 이 타입을 알리고 응답은 기본적으로 이 타입을 사용합니다.
- **`application/a2ui+json`**: 입력에서 받습니다. 요청이 이 타입을 사용하면 이후의 `GetTask` 읽기를 포함해 해당 태스크의 응답도 이 타입을 그대로 돌려줍니다.

페이로드는 양방향 모두 v0.9 스키마에 대조해 검증합니다. 클라이언트가 보낸 유효하지 않은 페이로드는 `-32602`를 반환합니다. 에이전트의 답변에 유효하지 않은 페이로드가 있으면 요청이 `-32603`으로 실패합니다. A2UI 파트는 `SendMessage`, `GetTask`, 최종 `SendStreamingMessage` 아티팩트에서 보존됩니다.

서버는 어시스턴트에 A2UI가 활성화되어 있고 클라이언트가 확장 헤더를 보낸 경우에만 A2UI 출력을 게시합니다. 그렇지 않으면 요청을 실패시키는 대신 에이전트의 출력에서 A2UI 블록을 제거하고 나머지 답변을 반환합니다.

클라이언트 입력은 더 엄격합니다. A2UI가 활성화되지 않은 어시스턴트로 보내거나 확장 헤더 없이 보낸 A2UI `DataPart`는 `-32602`를 반환합니다.

도구의 결과를 A2UI로 게시하려면 배포에 도구 이름을 나열하세요. 도구의 결과는 A2UI JSON이어야 합니다.

```bash
A2A_A2UI_TOOL_CALL_RESULTS=generative_ui_tool,another_tool
```

나열된 도구의 결과는 요청에 대해 A2UI가 활성화된 경우에만 A2UI `DataPart`로 전송됩니다. 오류 결과와 검증에 실패한 결과는 제거됩니다.

### 도구 결과 필터링하기

기본적으로 연관된 모든 도구 결과가 `DataPart`로 게시됩니다. 일부만 게시하려면 배포에 도구 이름의 허용 목록을 설정하세요.

```bash
A2A_ALLOWED_TOOL_CALL_RESULTS=generative_ui_tool,another_tool
```

설정하지 않으면 모든 도구 결과가 게시됩니다. 필터는 태스크 기록과 스트리밍에 모두 적용됩니다.

## 요구 사항

| 기능 | 최소 버전 |
|---|---|
| A2A 엔드포인트 | `langgraph-api >= 0.4.21` |
| 들어오는 `FilePart` | `0.12.0` |
| 도구 결과 `DataPart` | `0.12.2` |
| `A2A_ALLOWED_TOOL_CALL_RESULTS` | `0.12.4` |
| 나가는 `FilePart`, 구성 가능한 카드 모드 | `0.13.0` |
| A2UI v0.9, `A2A_A2UI_ENABLED`, `A2A_A2UI_TOOL_CALL_RESULTS` | `0.15.0` |
| `historyScope` | `0.15.0` |
| 인터럽트 아티팩트의 `response_schema` | `0.16.0` |
| `SendMessage`의 `returnImmediately`와 `blocking` | `0.18.0` |
| `A2A-Version` 와이어 협상, v1 `url` 및 `raw` 입력 파트 | `0.19.0` |

```bash
pip install "langgraph-api>=0.19.0"
```

A2A 텍스트 파트와 파일 파트를 받으려면 그래프의 상태에 `messages` 키가 있어야 합니다. 입력 스키마에 `messages` 필드가 없는 어시스턴트는 설명이 담긴 오류와 함께 거부됩니다.

## A2A 호환 에이전트 만들기

이 예제는 OpenAI의 API로 들어오는 메시지를 처리하고 대화 상태를 유지하는 A2A 호환 에이전트를 만듭니다. 에이전트는 메시지 기반 상태 구조를 정의하고 A2A 프로토콜의 메시지 형식을 처리합니다.

[A2A "text" 파트](https://a2a-protocol.org/dev/specification/#651-textpart-object)와 호환되려면 에이전트의 상태에 `messages` 키가 있어야 합니다.

A2A 프로토콜은 대화의 연속성을 유지하기 위해 두 가지 식별자를 사용합니다.

* `contextId`: 메시지를 대화 스레드로 묶습니다(세션 ID와 비슷함)
* `taskId`: 그 대화 안의 개별 요청을 식별합니다

첫 메시지에서는 둘 다 생략하세요. 에이전트가 생성해 반환합니다. 대화의 이후 모든 메시지에서는 이전 응답의 `contextId`를 다시 보내고 `taskId`는 생략하세요. 그러면 턴마다 같은 대화 안에서 새 태스크가 열립니다. 입력을 기다리는 태스크처럼 아직 실행 중인 태스크에 추가할 때만 `taskId`를 보내세요.

**LangSmith 추적:** Agent Server A2A 엔드포인트는 LangSmith 추적을 위해 A2A `contextId`를 자동으로 `thread_id`로 변환하여 대화의 모든 메시지를 하나의 스레드로 묶습니다.

예를 들면 다음과 같습니다.

```python
"""LangGraph A2A conversational agent.

Supports the A2A protocol with messages input for conversational interactions.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any, Dict, List, TypedDict

from langgraph.graph import StateGraph
from langgraph.runtime import Runtime
from openai import AsyncOpenAI

class Context(TypedDict):
    """Context parameters for the agent."""
    my_configurable_param: str

@dataclass
class State:
    """Input state for the agent.

    Defines the initial structure for A2A conversational messages.
    """
    messages: List[Dict[str, Any]]

async def call_model(state: State, runtime: Runtime[Context]) -> Dict[str, Any]:
    """Process conversational messages and returns output using OpenAI."""
    # Initialize OpenAI client
    client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    # Process the incoming messages
    latest_message = state.messages[-1] if state.messages else {}
    user_content = latest_message.get("content", "No message content")

    # Create messages for OpenAI API
    openai_messages = [
        {
            "role": "system",
            "content": "You are a helpful conversational agent. Keep responses brief and engaging."
        },
        {
            "role": "user",
            "content": user_content
        }
    ]

    try:
        # Make OpenAI API call
        response = await client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=openai_messages,
            max_tokens=100,
            temperature=0.7
        )

        ai_response = response.choices[0].message.content

    except Exception as e:
        ai_response = f"I received your message but had trouble processing it. Error: {str(e)[:50]}..."

    # Create a response message
    response_message = {
        "role": "assistant",
        "content": ai_response
    }

    return {
        "messages": state.messages + [response_message]
    }

# Define the graph
graph = (
    StateGraph(State, context_schema=Context)
    .add_node(call_model)
    .add_edge("__start__", "call_model")
    .compile()
)
```

## 에이전트 간 통신

에이전트가 `langgraph dev`로 로컬에서 실행되거나 [프로덕션에 배포](deploy-overview.md)되면 A2A 프로토콜을 사용해 에이전트 간 통신을 구현할 수 있습니다.

이 예제는 두 에이전트가 서로의 A2A 엔드포인트로 JSON-RPC 메시지를 보내 통신하는 방법을 보여 줍니다. 스크립트는 각 에이전트가 상대의 응답을 처리하고 대화를 이어 가는 멀티턴 대화를 시뮬레이션합니다.

```python
#!/usr/bin/env python3
"""Agent-to-Agent conversation simulation using the LangGraph A2A endpoint."""

import asyncio
import aiohttp
import os
from langsmith import uuid7
def extract_text(result: dict) -> str:
    """Best-effort extraction of response text from an A2A result."""
    if "error" in result:
        raise RuntimeError(f"A2A error {result['error']['code']}: {result['error']['message']}")

    for art in result.get("result", {}).get("artifacts", []) or []:
        for part in art.get("parts", []) or []:
            if part.get("kind") == "text" and part.get("text"):
                return part["text"]

    msg = (result.get("result", {}).get("status", {}) or {}).get("message", {}) or {}
    for part in msg.get("parts", []) or []:
        if part.get("kind") == "text" and part.get("text"):
            return part["text"]

    return "(no text found)"

async def send_message(session, port, assistant_id, text, context_id=None):
    """Send an A2A message. Returns (response_text, returned_context_id)."""
    url = f"http://127.0.0.1:{port}/a2a/{assistant_id}"

    message = {
        "role": "user",
        "parts": [{"kind": "text", "text": text}],
        "messageId": str(uuid7()),
    }

    # A2A multi-turn continuity: reuse contextId across turns and agents.
    # Do not reuse taskId — each turn starts a new task within the same context.
    if context_id:
        message["contextId"] = context_id

    payload = {
        "jsonrpc": "2.0",
        "id": str(uuid7()),
        "method": "message/send",
        "params": {"message": message},
    }

    headers = {"Accept": "application/json"}
    async with session.post(url, json=payload, headers=headers) as response:
        result = await response.json()

    text = extract_text(result)
    returned_context_id = result.get("result", {}).get("contextId") or context_id
    return text, returned_context_id

async def simulate_conversation():
    """Simulate a conversation between two agents."""

    #Assistant IDs
    agent_a_id = os.getenv("AGENT_A_ID")
    agent_b_id = os.getenv("AGENT_B_ID")

    if not agent_a_id or not agent_b_id:
        print("Set AGENT_A_ID and AGENT_B_ID environment variables")
        return

    message = "Hello! Let's have a conversation."
    context_id = None

    async with aiohttp.ClientSession() as session:
        for i in range(3):
            print(f"--- Round {i + 1} ---")

            message, context_id = await send_message(
                session, 2024, agent_a_id, message, context_id=context_id
            )
            print(f"🔵 Agent A: {message}")

            message, context_id = await send_message(
                session, 2025, agent_b_id, message, context_id=context_id
            )
            print(f"🔴 Agent B: {message}\n")

if __name__ == "__main__":
    asyncio.run(simulate_conversation())
```

동작하는 전체 예제는 다음을 참고하세요.

- [통신하는 두 LangGraph 에이전트](https://github.com/langchain-samples/A2A-langgraph) - A2A 프로토콜을 사용하는 두 LangGraph 에이전트의 예제
- [LangChain 에이전트와 통신하는 Google ADK 에이전트](https://github.com/langchain-samples/A2A-google-adk) - A2A 프로토콜로 LangChain 에이전트와 상호작용하는 Google ADK 에이전트의 예제

## 분산 추적

LangGraph가 아닌 에이전트의 경우 추적하기 전에 [에이전트를 등록하고 에이전트 주소 지정을 구성](create-an-agent.md#configure-tracing-for-the-agent)하세요. LangSmith 배포는 이미 자체 에이전트를 프로비저닝합니다.

여러 에이전트가 A2A로 통신할 때 LangSmith는 모든 [트레이스](observability-concepts.md#traces)를 하나의 [스레드](observability-concepts.md#threads)로 묶어 전체 다중 에이전트 대화를 통합된 보기로 제공할 수 있습니다.

### contextId가 thread_id에 매핑되는 방식

Agent Server A2A 엔드포인트는 LangSmith 추적을 위해 A2A `contextId`를 자동으로 `thread_id`로 변환합니다. 즉, 별도의 구성을 하지 않아도 참여하는 모든 에이전트에 걸친 대화의 모든 메시지가 LangSmith에서 같은 스레드로 묶입니다.

흐름은 다음과 같습니다.

1. 첫 메시지에서 클라이언트는 `contextId`를 생략합니다. 서버가 하나를 생성해 응답으로 반환합니다.
1. 클라이언트는 대화의 연속성을 유지하기 위해 이후 모든 메시지에 `contextId`를 전달합니다.
1. Agent Server는 LangSmith [메타데이터](add-metadata-tags.md)에서 `contextId`를 `thread_id`에 매핑하므로 모든 턴이 같은 스레드에 나타납니다.

!!! warning

    `contextId`는 LangGraph `thread_id`로 직접 사용되므로 UUID여야 합니다. 자체 식별자를 만들지 말고 서버가 반환한 값을 그대로 돌려보내세요. `session-42` 같은 `contextId`는 `Failed to create run: Invalid thread ID` 메시지와 함께 `-32602`로 거부됩니다.

### 여러 에이전트에 걸친 추적

서로 다른 프레임워크의 에이전트가 A2A로 통신할 때 트레이스를 하나로 묶는 것은 `contextId`입니다. 첫 번째 에이전트가 반환한 `contextId`를 그 에이전트와 다른 에이전트에 보내는 이후의 모든 요청에서 재사용하세요.

!!! warning

    Agent Server는 JSON-RPC 페이로드의 최상위 `metadata` 필드를 읽지 않습니다. 클라이언트가 LangGraph `thread_id`를 직접 설정할 방법은 없으며, 항상 `contextId`가 사용됩니다. Agent Server 배포에 `metadata.thread_id`를 보내도 아무 효과가 없습니다.

다음 코드 조각은 핵심 개념을 보여 줍니다. 두 에이전트가 있는 실행 가능한 전체 구현은 [Google ADK + LangChain 예제](https://github.com/langchain-samples/A2A-google-adk/blob/main/test_agent_conversation.py)를 참고하세요.

```python
import asyncio
import aiohttp
from langsmith import uuid7
async def send_message(session, url, text, context_id=None):
    """Send an A2A message and return (response_text, context_id)."""

    # --- 1. Build the message ---
    # On follow-up turns, include contextId inside the message object so the server
    # associates them with the ongoing conversation. Do not resend taskId: each turn
    # opens a new task within that conversation.
    message = {
        "role": "user",
        "parts": [{"kind": "text", "text": text}],
        "messageId": str(uuid7()),
    }
    if context_id:
        message["contextId"] = context_id

    # --- 2. Send it ---
    # contextId travels inside the message. Agent Server turns it into the
    # LangGraph thread_id, so no separate tracing field is needed.
    payload = {
        "jsonrpc": "2.0",
        "id": str(uuid7()),
        "method": "message/send",
        "params": {"message": message},
    }

    async with session.post(url, json=payload, headers={"Accept": "application/json"}) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}: {await response.text()}")
        result = await response.json()

    if "error" in result:
        raise RuntimeError(result["error"].get("message", "Unknown error"))

    result_obj = result.get("result", {})
    returned_context_id = result_obj.get("contextId") or context_id
    text_out = next(
        (
            part.get("text", "")
            for art in result_obj.get("artifacts", []) or []
            for part in art.get("parts", []) or []
            if part.get("kind") == "text"
        ),
        "(no text)",
    )
    return text_out, returned_context_id

async def run_conversation(agent_a_url, agent_b_url):
    # --- 3. Share the context across agents ---
    # The first response carries a contextId. Pass it to every agent from then
    # on, and all their traces land in one LangSmith thread.
    context_id = None
    message = "Hello! Let's collaborate."

    async with aiohttp.ClientSession() as session:
        for _ in range(3):
            message, context_id = await send_message(
                session, agent_a_url, message, context_id=context_id
            )

            message, context_id = await send_message(
                session, agent_b_url, message, context_id=context_id
            )

asyncio.run(run_conversation(
    "http://localhost:2024/a2a/<agent_a_assistant_id>",
    "http://localhost:2025/a2a/<agent_b_assistant_id>",
))
```

**1. 메시지 만들기**: 서버가 진행 중인 대화와 연결할 수 있도록 후속 턴에서는 `message` 객체 안에 `contextId`를 포함하세요. 첫 메시지에서는 생략합니다. 서버가 `contextId`를 생성해 응답으로 반환하기 때문입니다. 끝난 턴의 `taskId`를 다시 보내지 마세요.

**2. 보내기**: `contextId`는 `params.message` 안에 담겨 전달됩니다. Agent Server가 이를 LangGraph `thread_id`로 사용하므로 별도로 설정할 추적 필드가 없습니다.

**3. 에이전트 간에 컨텍스트 공유하기**: 첫 번째 에이전트가 `contextId`를 발급하게 한 다음, 대화의 나머지 동안 모든 에이전트에 같은 값을 전달하세요. 이렇게 해야 트레이스가 하나의 스레드로 묶입니다.

### LangGraph가 아닌 에이전트에서 thread_id 받기

[이전 절](#tracing-across-multiple-agents)은 메시지를 보낼 때 `contextId`를 전파하는 클라이언트 측을 다룹니다. 에이전트 중 하나가 LangGraph로 만들어지지 않았다면, 트레이스가 같은 LangSmith 스레드에 들어가도록 받는 쪽에서도 `contextId`를 읽어 스레드 식별자로 첨부해야 합니다. `langsmith.integrations.otel.configure()`로 자동 추적을 설정하고, 들어오는 A2A 요청에서 `params.message.contextId`를 읽으세요.

```python
from fastapi import FastAPI, Request
from langsmith.integrations.otel import configure as configure_otel
from opentelemetry import trace
import json

# --- 1. Configure OTel ---
# Set up automatic tracing to LangSmith for your non-LangGraph agent.
configure_otel()
tracer = trace.get_tracer(__name__)

app = FastAPI()

@app.middleware("http")
async def set_thread_id_middleware(request: Request, call_next):
    thread_id = None
    if request.method == "POST":
        body_bytes = await request.body()
        if body_bytes:
            # --- 2. Extract contextId from the incoming A2A message ---
            try:
                body = json.loads(body_bytes)
                thread_id = body["params"]["message"].get("contextId")
            except (ValueError, KeyError, TypeError):
                pass
            # Re-inject the body so downstream handlers can still read it
            async def receive():
                return {"type": "http.request", "body": body_bytes}
            request._receive = receive

    # --- 3. Attach thread_id to the trace ---
    # langsmith.metadata.thread_id groups this trace with others in the same thread.
    with tracer.start_as_current_span("agent") as span:
        if thread_id:
            span.set_attribute("langsmith.metadata.thread_id", thread_id)
        return await call_next(request)
```

이 미들웨어 뒤에 `app`에 에이전트 라우트를 등록하세요.

!!! note

    환경에 `LANGSMITH_API_KEY`, `LANGSMITH_AGENT_ID`, `LANGSMITH_AGENT_ENVIRONMENT`를 설정하세요. 대화의 모든 참여자는 트레이스를 함께 볼 수 있도록 같은 추적 대상을 사용해야 합니다.

### LangSmith에서 트레이스 보기

다중 에이전트 대화를 실행한 뒤 [LangSmith UI](https://smith.langchain.com)를 열고 **Threads**로 이동하세요. 참여한 모든 에이전트의 모든 턴이 공유된 `thread_id`로 식별되는 하나의 스레드에 나타납니다.

## 통합 테스트하기

### 자체 배포를 대상으로 테스트하기

카드를 가져온 다음 메시지를 보냅니다.

```bash
curl "https://your-deployment/a2a/{assistant_id}/.well-known/agent-card.json"
```

```bash
curl -X POST "https://your-deployment/a2a/{assistant_id}" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "SendMessage",
    "params": {
      "message": {
        "role": "ROLE_USER",
        "parts": [{"text": "hello"}],
        "messageId": "test-1"
      }
    }
  }'
```

응답에는 `result.task.id`와 `result.task.contextId`가 있습니다. 대화를 계속하려면 다음 메시지에서 `contextId`를 재사용하세요.

스트리밍하려면 `Accept: text/event-stream`을 보내고 `SendStreamingMessage`를 사용하세요. 첫 번째 이벤트는 `Task`이며, 상태 업데이트와 아티팩트 업데이트가 이어집니다.

### 공식 적합성 테스트 모음을 대상으로 테스트하기

A2A는 [a2aproject/a2a-tck](https://github.com/a2aproject/a2a-tck)에 기술 호환성 키트(Technology Compatibility Kit)를 공개합니다. 이 키트는 RFC 2119 수준에 따라 구현을 평가하며, 자체 엔드포인트를 포함한 모든 A2A 엔드포인트에서 동작합니다.

```bash
./run_tck.py --sut-host https://your-deployment/a2a/{assistant_id} --transport jsonrpc
```

!!! note

    TCK는 `docs/SUT_REQUIREMENTS.md`에 설명된 `tck-input-required` 같은 `messageId` 접두사로 일부 시나리오를 진행합니다. 이러한 접두사를 구현하지 않은 그래프에서는 해당 요구 사항이 실패가 아니라 건너뜀으로 보고됩니다.

### 현재 Agent Server가 실패하는 항목

Agent Server는 모든 CI 빌드에서 필수 검사로 TCK를 실행하며, 저장소에 체크인된 알려진 실패 목록을 기준으로 통과 여부를 판단합니다. 새로운 실패가 나타나면 CI가 실패하고, 목록에 있는 요구 사항이 통과하기 시작해도 실패하므로 목록이 서버의 실제 동작과 어긋날 수 없습니다.

특정 기능을 기반으로 개발하기 전에 다음을 읽어 보세요.

| 차이 | 관찰되는 현상 |
|---|---|
| `SubscribeToTask` | 명세가 `-32001`을 요구하는 곳에서 `-32601`을 반환 |
| 푸시 알림 구성 | 명세가 `-32003`을 요구하는 곳에서 `-32601`을 반환 |
| 오류에 `data`가 없음 | `google.rpc.ErrorInfo` 이유나 도메인이 첨부되지 않음 |
| 에이전트 카드 캐싱 | `Cache-Control`, `ETag`, `Last-Modified` 헤더가 없음 |
| `GetExtendedAgentCard` | 제공되지만 `capabilities.extendedAgentCard`로 알리지 않음 |

## A2A 비활성화하기

A2A 엔드포인트를 비활성화하려면 `langgraph.json` 구성 파일에서 `disable_a2a`를 `true`로 설정하세요.

```json
{
  "$schema": "https://langgra.ph/schema.json",
  "http": {
    "disable_a2a": true
  }
}
```
