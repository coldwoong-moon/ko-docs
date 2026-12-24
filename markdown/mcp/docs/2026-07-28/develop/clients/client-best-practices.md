<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/clients/client-best-practices | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 클라이언트 모범 사례

많은 서버와 도구를 다루는 MCP 호스트 애플리케이션을 확장하기 위한 패턴입니다.

에이전트 같은 MCP 호스트 애플리케이션이 더 많은 MCP 서버에 연결하고 수백, 수천 개의 도구에 접근하게 되면, 단순한 도구 관리 방식은 한계에 부딪힙니다. 모든 도구 정의를 미리 모델의 컨텍스트 윈도우에 불러오면 토큰이 낭비되고, 지연 시간이 늘어나며, 모델 성능이 떨어집니다. 순차적인 도구 호출 사이에 큰 중간 결과를 모델을 거쳐 전달하면 문제가 더 커집니다.

두 가지 패턴이 이 문제를 해결합니다. 도구 정의가 *언제* 컨텍스트에 들어오는지를 제어하는 **점진적 탐색**과, 도구를 *어떻게* 호출하는지를 제어하는 **프로그래밍 방식 도구 호출**입니다.

## 점진적 도구 탐색

단순한 MCP 호스트 구현은 대화를 시작할 때마다 연결된 모든 서버의 도구 정의를 모델에 직접 전달합니다. 도구가 몇 개뿐이라면 충분히 합리적입니다. 그러나 호스트가 수백 개의 도구를 노출하는 수십 개의 서버에 접근할 수 있다면, 모델이 사용자의 메시지를 읽기도 전에 정의만으로 컨텍스트 윈도우의 대부분을 소비할 수 있습니다.

![모든 도구를 미리 불러오는 방식과 필요할 때 도구를 탐색하는 방식의 비교. 미리 불러오는 방식은 정의에만 약 150,000토큰을 소비하지만, 점진적 탐색은 작업에 필요한 것만 불러와 약 2,000토큰을 사용한다.](../../../../../../mcp/images/progressive-discovery.svg)

점진적 탐색은 이를 방지합니다.

- 호스트는 평소처럼 `tools/list`로 도구 정의를 가져오지만, 모델의 컨텍스트에 넣는 것은 미룹니다.
- 호스트는 가벼운 `search_tools` 메타 도구를 모델에 제공합니다.
- 호스트는 필요한 경우에만 전체 정의를 컨텍스트에 불러옵니다.

### 점진적 탐색을 사용할 시점

점진적 탐색은 도구 정의가 컨텍스트 윈도우의 큰 부분을 차지할 때 사용하는 것이 가장 좋습니다. 도구 수가 적고 도구 정의가 컨텍스트 윈도우의 작은 부분만 차지한다면 모든 도구를 불러와도 괜찮습니다.
도구 정의가 사용 가능한 컨텍스트 윈도우의 상당 부분을 차지하게 되면 클라이언트는 점진적 탐색으로 전환하는 것이 좋습니다. 클라이언트가 전환 시점을 결정하는 임계값을 구현할 것을 권장합니다.

- 임계값을 컨텍스트 윈도우의 비율로 구현합니다. 예를 들면 1%~5%입니다.
- 도구 정의를 불러옵니다. 임계값에 도달하면 점진적 탐색으로 전환합니다.

### 탐색 전략 선택하기

모델이 `search_tools` 도구를 호출하면 검색 전략을 선택해야 합니다.

- **키워드 기반**: 키워드 일치(BM25, 정규식)를 사용합니다. 간단하고 효과적이며, 특히 도구 이름과 설명이 서술적일 때 좋습니다.
- **임베딩 기반**: 도구 설명에 대한 벡터 유사도 검색을 사용합니다. 동의어와 의미 기반 일치를 더 잘 처리합니다.
- **서브에이전트 기반**: 보조 모델, 주로 Claude Haiku나 Gemini Flash 같은 작고 빠른 모델이 작업에 맞는 도구를 선택합니다. 보통 매우 잘 동작하지만 임베딩 기반이나 키워드 기반 방식보다 비용이 더 들 수 있습니다.
- **하이브리드**: 여러 방식을 결합합니다. 예를 들어 키워드 순위와 임베딩 순위를 합산해 점수를 매기거나, 사용 사례나 쿼리에 따라 다른 전략을 선택합니다.

일부 모델 제공자는 이미 내장 도구 검색을 제공합니다. 예를 들어 [OpenAI](https://developers.openai.com/api/docs/guides/tools-tool-search)와 [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)은 이를 기본으로 지원합니다. 사용하는 제공자의 문서에서 동등한 기능을 확인하세요. 사용할 수 있다면 사용자 정의 구현보다 플랫폼의 도구 검색을 선호할 수 있습니다. 제공자가 이를 제공하지 않거나 특화된 검색 로직(예: 도메인별 순위나 접근 제어 필터링)이 필요하면 직접 만드세요.

아래의 3계층 패턴은 사용자 정의 검색 기반 접근 방식을 자세히 보여 주지만, 계층화 원칙(카탈로그, 검사, 실행)은 검색 메커니즘과 관계없이 적용됩니다.

### 점진적 탐색 사용하기

점진적 탐색의 일반적인 구현 하나는 검색 기반의 3계층 접근 방식을 사용합니다.

**1계층: 카탈로그.** 호스트는 사용 가능한 기능을 검색하는 소수의 메타 도구를 노출합니다. `search_tools` 도구는 자연어 쿼리를 받아 일치하는 도구 이름을 간략한 설명과 함께 반환합니다.

```typescript
// The model calls a lightweight search tool
search_tools({ query: "update salesforce record" })

// Returns concise matches: names and one-line descriptions only
→ [
    { name: "salesforce_updateRecord", description: "Update fields on a Salesforce object" },
    { name: "salesforce_upsertRecord", description: "Insert or update based on external ID" }
  ]
```

**2계층: 검사.** 모델이 후보를 찾으면 해당 도구의 전체 정의(입력 스키마, 출력 스키마, 문서)만 가져옵니다.

```typescript
// The model inspects only the tool it needs
get_tool_details({ name: "salesforce_updateRecord" });
```

그러면 도구 하나의 완전한 스키마가 반환됩니다.

```json
{
  "name": "salesforce_updateRecord",
  "description": "Updates a record in Salesforce",
  "inputSchema": {
    "type": "object",
    "properties": {
      "objectType": {
        "type": "string",
        "description": "Salesforce object type"
      },
      "recordId": { "type": "string", "description": "Record ID to update" },
      "data": { "type": "object", "description": "Fields to update" }
    },
    "required": ["objectType", "recordId", "data"]
  }
}
```

**3계층: 실행.** 모델은 필요한 정의만 불러온 상태에서 인터페이스를 완전히 파악하고 도구를 호출합니다.

이 패턴은 토큰 사용량을 크게 줄이고 도구 선택의 정확도를 높일 수 있습니다. 모델은 관련 없는 수백 개의 도구를 훑어보는 대신 관련 있는 몇 개의 도구에 집중합니다. 다른 탐색 전략(임베딩, 서브에이전트 등)도 같은 계층화 원칙을 따르며, 카탈로그 계층에서 검색 메커니즘만 바꿉니다.

### 동적 서버 관리

점진적 탐색은 개별 도구를 넘어 서버 전체로 확장됩니다. 시작할 때 설정된 모든 서버에 연결하는 대신, 호스트는 다음과 같이 할 수 있습니다.

1. 사용 가능한 서버와 그 개략적인 설명을 담은 레지스트리를 유지합니다.
2. 모델이 해당 서버의 기능이 필요하다고 판단할 때만 서버에 연결합니다.
3. 현재 작업과 더 이상 관련이 없는 서버의 연결을 끊어 컨텍스트를 확보합니다.

```mermaid
sequenceDiagram
    participant Model
    participant Host
    participant Registry
    participant Server

    Model->>Host: search_available_servers("CRM")
    Host->>Registry: Query available servers
    Registry-->>Host: Salesforce server (not connected)
    Host-->>Model: Salesforce server available

    Model->>Host: enable_server("salesforce")
    Host->>Server: server/discover
    Server-->>Host: Supported versions + capabilities
    Host->>Server: tools/list
    Server-->>Host: Tool definitions
    Host-->>Model: Salesforce server connected

    Note over Model: Task complete

    Model->>Host: disable_server("salesforce")
    Host-->>Model: Server disconnected, context freed
```

이 방식은 사용자의 의도를 미리 알 수 없는 범용 에이전트에 특히 적합합니다. 에이전트는 항상 켜져 있는 최소한의 서버로 시작하고 필요에 따라 다른 서버에 연결합니다. [에이전트 스킬](../build-with-agent-skills.md)과 결합하면, 스킬 파일이 필요한 MCP 서버를 선언하고 호스트는 그 스킬이 호출될 때만 해당 서버에 연결할 수 있습니다.

### 구현 지침

점진적 탐색을 구현할 때는 다음 지침을 따르세요.

| 지침 | 이유 |
| --- | --- |
| **여러 상세 수준 제공하기** | 모델이 이름만, 이름과 설명, 전체 스키마 응답 중에서 선택하게 합니다. |
| **도구 정의 캐시하기** | 서버에서 한 번 가져온 정의는 호스트 쪽에 저장해, 나중에 다시 넣을 때 `tools/list` 왕복이 또 필요하지 않게 합니다. 이는 현재 모델의 컨텍스트에 있는 내용과는 별개입니다. |
| **`list_changed` 시 갱신하기** | 서버가 도구에 대해 `listChanged: true`를 선언하면 `toolsListChanged: true`로 [`subscriptions/listen`](../../../../specification/2026-07-28/basic/patterns/subscriptions.md) 스트림을 열고, 서버가 `notifications/tools/list_changed`를 보내면 검색 카탈로그를 다시 인덱싱합니다. |
| **서버별로 도구 묶기** | 모델이 관련 기능을 함께 추론할 수 있도록 도구를 출처 서버별로 정리해 표시합니다. |

### 캐싱

각 목록 결과(예: `tools/list`)와 각 `server/discover` 및 `resources/read` 결과에는 `ttlMs`와 `cacheScope` 힌트가 담겨 있습니다. 명세의 [캐싱 유틸리티](../../../../specification/2026-07-28/server/utilities/caching.md)에 정의된 대로 따르세요. 특히 `list_changed` 알림이 도착하면, TTL이 만료되기 전이라도 캐시된 목록을 오래된 것으로 취급하세요.

### 프롬프트 캐싱과의 상호작용

대부분의 제공자는 `tools` 배열을 포함한 프롬프트 접두부를 캐시합니다. 대화 도중에 도구 정의를 추가하거나 제거하면 그 캐시가 무효화되며, 그로 인한 캐시 미스가 제거한 정의보다 더 많은 토큰을 소비할 수 있습니다. 캐싱을 유지하려면 다음과 같이 하세요.

- `tools` 배열을 다시 정렬하지 말고 새로 찾은 정의를 캐시 중단점 뒤에 추가하거나, 배열이 전혀 바뀌지 않도록 모든 호출을 안정적인 단일 `call_tool({name, args})` 메타 도구로 라우팅하세요.
- 서버 연결 해제는 턴마다 하는 작업이 아니라 대화의 경계에서 하는 작업으로 취급하세요.
- 위의 도구 검색 링크와 함께 제공자의 캐싱 문서를 참고하세요.

## 프로그래밍 방식 도구 호출 / 코드 모드

직접 도구 호출에서는 모든 도구 호출이 한 번의 왕복입니다. 모델이 도구 호출을 생성하고, 클라이언트가 이를 실행하고, 전체 결과가 모델의 컨텍스트로 다시 들어갑니다. 작업에 여러 도구를 연결해야 할 때(문서를 읽고, 변환하고, 다른 곳에 쓰는 경우), 각 중간 결과는 모델과 아무 관련이 없어도 모델을 거치면서 토큰을 소비하고 지연 시간을 늘립니다.

프로그래밍 방식 도구 호출("코드 모드"라고도 합니다)은 클라이언트가 **도구 호출을 효과적으로 조합**하는 방법을 제공합니다. 모델은 도구를 직접 호출하는 대신 도구를 호출하는 코드를 작성합니다. 코드는 샌드박스 환경에서 실행되고, 최종 결과만 모델로 돌아옵니다.

프로그래밍 방식 도구 호출은 강력하며 MCP 도구와 리소스를 더 효율적으로 사용할 수 있게 하지만, 클라이언트가 샌드박스 환경을 구현해야 합니다.

![직접 도구 호출과 프로그래밍 방식 도구 호출의 비교. 직접 호출은 모든 중간 결과를 모델에 전달한다(약 100K 토큰 이상). 프로그래밍 방식 호출은 약 200토큰의 스크립트를 샌드박스에 보내고, 샌드박스는 도구 호출을 실행해 약 15토큰의 요약을 반환한다.](../../../../../../mcp/images/programmatic-tool-calling.svg)

### 동작 방식

호스트는 MCP 도구 스키마를 샌드박스 안에서 사용할 수 있는 타입이 지정된 API로 변환합니다. 모델은 도구가 필요하면 스크립트를 작성해 실행합니다.

**1단계: MCP 스키마에서 프로그래밍용 API를 생성합니다.** 호스트는 각 서버의 도구 정의를 읽고, 각 도구의 인수와 `outputSchema`에 기반한 타입이 지정된 함수를 만듭니다.

```typescript
// Auto-generated from the Logging MCP server's tool schema
interface LogEntry {
  timestamp: string;
  message: string;
  level: string;
}

function logging_getLogs(input: {
  level: "error" | "warn" | "info";
  since: number;
}): Promise<{ entries: LogEntry[] }> {
  return mcp.callTool<{ entries: LogEntry[] }>("logging_getLogs", input);
}

// Auto-generated from the Ticketing MCP server's tool schema
function ticketing_createIssue(input: {
  title: string;
  body?: string;
  priority: "low" | "medium" | "high";
}): Promise<{ issueId: string }> {
  return mcp.callTool<{ issueId: string }>("ticketing_createIssue", input);
}
```

MCP 서버는 각 도구에 선택적으로 [`outputSchema`](../../../../specification/2026-07-28/server/tools.md#output-schema)를 제공할 수 있습니다. 출력 스키마가 있으면 호스트는 정확한 반환 타입(위의 `LogEntry` 같은 타입)을 만들 수 있습니다.

출력 스키마가 없으면 간단한 방법을 우선하세요.

- **제네릭 타입을 사용하고 넘어갑니다.** `any`나 `string`을 받아들이고 구조화되지 않은 출력은 이후 단계에서 처리합니다. 진정한 해결책은 서버 작성자가 `outputSchema`를 제공하는 것입니다.
- 루프 밖의 단발성 호출에서는 **빠른 모델을 사용해 타입이 지정된 결과를 추출합니다**. 샌드박스 자체가 네트워크 연결을 열지 않도록, 호스트가 중개하는 `extract(value, ExpectedType)` 헬퍼를 MCP 도구 호출과 같은 스텁 가로채기 경로로 노출합니다. 이 헬퍼는 작은 모델(예: Claude Haiku나 Gemini Flash)로 라우팅해 값을 `ExpectedType`으로 강제 변환합니다. 호출마다 지연 시간이 늘고 필드를 지어내거나 빠뜨릴 수 있으므로, 사용하기 전에 결과가 `ExpectedType`에 맞는지 유효성을 검사하세요.

**2단계: 모델이 이 API를 사용하는 코드를 작성합니다.** 모델은 개별 도구 호출을 하면서 그 사이마다 전체 결과를 컨텍스트로 흘려보내는 대신, 하나의 스크립트를 작성합니다. "지난 한 시간의 모든 오류 로그를 찾아 고유한 오류마다 티켓을 등록하라"와 같은 작업을 생각해 보세요. 직접 도구 호출에서는 수천 개의 로그 항목이 모델의 컨텍스트를 거칩니다. 코드를 사용하면 모델은 샌드박스에서 필터링합니다.

```typescript
// Model-generated code, executes in sandbox
const logs = await logging_getLogs({
  level: "error",
  since: Date.now() - 3600000,
});

// Filter and deduplicate inside the sandbox, not in the model's context
const uniqueErrors = new Map<string, LogEntry>();
for (const log of logs.entries) {
  if (!uniqueErrors.has(log.message)) {
    uniqueErrors.set(log.message, log);
  }
}

for (const [message, log] of uniqueErrors) {
  await ticketing_createIssue({
    title: `Error: ${message}`,
    body: `First seen: ${log.timestamp}\nOccurrences: ${
      logs.entries.filter((l) => l.message === message).length
    }`,
    priority: "high",
  });
}

console.log(
  `Filed ${uniqueErrors.size} tickets from ${logs.entries.length} error logs`,
);
```

**3단계: 샌드박스가 코드를 실행합니다.** 샌드박스 안의 함수 호출은 가로채여 호스트 브로커를 통해 적절한 MCP 서버로 라우팅됩니다. 로그 데이터와 티켓 생성은 모델의 컨텍스트에 들어가지 않고 서버 사이에서 직접 오갑니다. 요약 한 줄인 `console.log` 출력만 모델로 돌아옵니다.

### 샌드박스 선택하기

적합한 샌드박스는 모델이 작성할 언어, 호스트 애플리케이션의 언어, 필요한 격리 수준에 따라 다릅니다. 이 표는 권장이 아니라 런타임의 예를 나열한 것이므로, 사용 사례에 맞게 성숙도를 평가하세요.

| 샌드박스 언어 | 런타임 / 라이브러리 | 호스트 언어 | 접근 방식 |
| --- | --- | --- | --- |
| **JavaScript** | [Deno](https://github.com/denoland/deno), `isolated-vm` | Rust / Node / CLI | 세분화된 권한을 갖춘 V8 기반 런타임입니다. 모든 권한을 비활성화해 완전히 차단할 수 있습니다. |
| **Python** | [Monty](https://github.com/pydantic/monty) *(실험적)* | Rust | AI 사용 사례를 위해 만들어진 최소한의 Python 인터프리터입니다. 기본적으로 I/O가 없습니다. |
| **TypeScript** | [pctx](https://github.com/portofcontext/pctx) *(초기 단계)* | Python / Rust | 저수준 Rust 지원과 함께 코드 모드 개념을 라이브러리로 통합합니다. |
| **모든 언어(Wasm 경유)** | [Wasmtime](https://github.com/bytecodealliance/wasmtime) | Rust / C / Go | 어떤 언어든 Wasm으로 컴파일해 기능(capability) 기반 보안으로 실행합니다. |

어떤 샌드박스를 사용하든 통합 패턴은 같습니다. 호스트는 함수 스텁을 주입하고, 프로세스 내부 채널이나 stdio 채널로 호출을 가로채고(따라서 네트워크 권한은 완전히 거부된 상태로 유지할 수 있습니다), 이를 `tools/call` 요청으로 MCP 서버에 전달합니다.

### 실행 아키텍처

구현에는 세 가지 구성 요소가 있습니다.

```mermaid
flowchart LR
    subgraph Host["MCP Host"]
        A[LLM] -->|writes code| B[Sandbox]
        B -->|function call| C[MCP Client]
        C -->|return value| B
        B -->|console output| A
    end
    C -->|tool call| D[MCP Server A]
    C -->|tool call| E[MCP Server B]
    D -->|result| C
    E -->|result| C
```

**샌드박스**는 직접적인 네트워크 접근이 없는 격리된 환경에서 모델이 생성한 코드를 실행합니다. 외부 세계와의 유일한 인터페이스는 호출을 호스트로 되돌려 보내는 생성된 함수 스텁입니다.

**호스트**는 브로커 역할을 합니다. 샌드박스에서 함수 호출을 받아 올바른 MCP 서버에 매핑하고, 도구 호출을 실행하고, 결과를 샌드박스에 반환합니다. 인가 토큰과 자격 증명은 호스트가 보관하며 생성된 코드에는 절대 노출되지 않습니다.

**모델**은 샌드박스가 반환하는 것, 보통 `console.log` 문의 출력이나 최종 반환값만 봅니다. 이를 통해 모델(그리고 클라이언트 개발자)은 컨텍스트 윈도우에 들어가는 내용을 정밀하게 제어할 수 있습니다.

### 보안 고려 사항

프로그래밍 방식 도구 호출은 신중한 샌드박싱이 필요한 코드 실행 영역을 만듭니다.

- **호출별 인가**: 명세의 관점에서 브로커는 여전히 MCP 호스트입니다. 직접 호출에 적용하는 것과 같은 사람 개입(human-in-the-loop) 확인 정책을 샌드박스에서 시작된 호출에도 적용하세요([도구: 보안](../../../../specification/2026-07-28/server/tools.md#security-considerations) 참고). 스크립트를 승인했다고 해서 스크립트가 실행 중에 하는 모든 도구 호출이 포괄적으로 승인되는 것은 아닙니다. 호스트는 반복할 때마다 묻는 대신 범주별 승인(예: "이 스크립트 실행에 대해 `ticketing_createIssue` 허용")을 부여할 수 있지만, 브로커는 여전히 각 호출을 그 승인에 따라 평가해야 합니다.
- **서버 간 데이터 흐름**: 한 서버의 도구 결과는 다른 서버에 신뢰할 수 없는 입력입니다. 브로커는 직접 호출과 같은 입력 검토 정책을 중개되는 호출에도 적용하는 것이 좋습니다. 출력을 잘라 내는 것만으로는 데이터 유출을 막을 수 없습니다.
- **네트워크 격리**: 샌드박스에는 직접적인 네트워크 접근이 없어야 합니다. 모든 외부 통신은 인가와 접근 제어를 적용하는 호스트 브로커를 거칩니다.
- **자격 증명 노출 금지**: API 키와 토큰은 호스트가 보관합니다. 생성된 코드는 타입이 지정된 함수를 호출하고, 호스트는 서버로 전달할 때 인증을 추가합니다.
- **리소스 제한**: 폭주하는 스크립트를 막기 위해 샌드박스 실행에 타임아웃과 메모리 제한을 설정하세요.
- **출력 필터링**: 샌드박스의 콘솔 출력을 모델에 다시 전달하기 전에 유효성을 검사하고 길이를 제한하세요.

### 오류 처리

MCP 도구 오류는 트랜스포트 실패가 아니라 [`isError: true`](../../../../specification/2026-07-28/server/tools.md#error-handling)가 담긴 성공 응답으로 도착합니다. 생성된 래퍼는 모델이 작성한 코드가 `try`/`catch`를 사용할 수 있도록 이를 예외로 변환하는 것이 좋습니다. 처리되지 않은 오류로 스크립트가 종료되면, 모델이 스스로 수정할 수 있도록 오류를 스크립트의 결과로 표시하세요. 이미 반영된 부분적인 부수 효과를 보고하는 책임은 모델에 있습니다.

## 두 패턴 결합하기

점진적 탐색과 프로그래밍 방식 도구 호출은 함께 사용하기 좋습니다. 모델은 탐색 도구로 필요한 도구를 찾고, 그 스키마를 불러온 다음, 한 번의 실행에서 여러 도구를 호출하는 하나의 스크립트를 작성합니다. 이 조합은 도구 정의의 토큰 비용*과* 도구 결과의 토큰 비용을 모두 최소화해, 모델의 컨텍스트가 데이터를 전달하는 대신 추론에 집중하게 합니다.
