<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# Streamable HTTP

!!! info "Info"

    Streamable HTTP는 프로토콜 버전 2024-11-05의 [HTTP+SSE 트랜스포트][http-sse]를 대체하기 위해 프로토콜 버전 2025-03-26에서 도입되었습니다.

!!! info "Info"

    리비전 2026-07-28에서 Streamable HTTP의 동작이 변경되었습니다. 클라이언트는 하위 호환성을 올바르게 처리해야 합니다. 변경 사항은 다음과 같습니다.

    - GET 스트림 엔드포인트 제거
    - 프로토콜 수준 세션 제거

    [변경 로그](../../changelog.md)와 아래의 [하위 호환성](#backward-compatibility)을 참고하세요.

**Streamable HTTP** 트랜스포트에서 서버는 여러 클라이언트 연결을 처리할 수 있는 독립적인 프로세스로 동작합니다. 간단히 보면 다음과 같습니다.

- 서버는 POST를 받는 단일 HTTP 엔드포인트(**MCP 엔드포인트**)를 노출합니다.
- 클라이언트는 모든 JSON-RPC 요청이나 알림을 각각 별도의 HTTP POST로 보냅니다.
- 서버는 각 요청에 단일 JSON 객체나, 요청 관련 알림에 이어 최종 응답을 전달하는 해당 요청 범위의 [Server-Sent Events][sse](SSE) 스트림으로 답합니다.
- 서버에서 클라이언트로의 상호작용(샘플링, 사용자 입력 요청, 루트)은 [다중 왕복 요청(MRTR)][mrtr]([SEP-2322][sep-2322])에 따라 결과 안에 입력 요청으로 포함됩니다.
- 오래 유지되는 변경 알림(목록 변경과 리소스 업데이트 등)은 [`subscriptions/listen`][subscriptions-listen] 요청의 응답 스트림으로 전달됩니다.

이러한 상호작용의 시퀀스 다이어그램은 [메시지 흐름](#message-flow)을 참고하세요.

서버는 POST를 지원하는 단일 HTTP 엔드포인트 경로(이하 **MCP 엔드포인트**)를 반드시 제공해야 합니다(**MUST**). 예를 들어 `https://example.com/mcp` 같은 URL일 수 있습니다.

[http-sse]: https://modelcontextprotocol.io/specification/2024-11-05/basic/transports#http-with-sse
[sse]: https://en.wikipedia.org/wiki/Server-sent_events

## 보안과 엔드포인트

Streamable HTTP 트랜스포트를 구현할 때는 다음을 따릅니다.

1. 서버는 DNS 리바인딩 공격을 방지하기 위해 들어오는 모든 연결의 `Origin` 헤더를 반드시 검증해야 합니다(**MUST**).
    - `Origin` 헤더가 있고 유효하지 않으면 서버는 반드시 HTTP 403 Forbidden으로 응답해야 합니다(**MUST**). HTTP 응답 본문은 `id`가 없는 JSON-RPC *오류 응답*으로 구성될 수 있습니다(**MAY**).
2. 로컬에서 실행할 때 서버는 모든 네트워크 인터페이스(0.0.0.0)가 아니라 localhost(127.0.0.1)에만 바인딩하는 것이 좋습니다(**SHOULD**).
3. 서버는 모든 연결에 적절한 인증을 구현하는 것이 좋습니다(**SHOULD**).

이러한 보호 조치가 없으면 공격자가 DNS 리바인딩을 사용해 원격 웹사이트에서 로컬 MCP 서버와 상호작용할 수 있습니다.

## 메시지 보내기

클라이언트가 보내는 모든 JSON-RPC 메시지는 반드시 MCP 엔드포인트에 대한 새 HTTP POST 요청이어야 합니다(**MUST**).

1. 클라이언트는 JSON-RPC 메시지를 보내는 데 반드시 HTTP POST를 사용해야 합니다(**MUST**).
2. 클라이언트는 지원하는 콘텐츠 타입으로 `application/json`과 `text/event-stream`을 모두 나열한 `Accept` 헤더를 반드시 포함해야 합니다(**MUST**).
3. 클라이언트는 각 POST 요청에 [요청 메타데이터 헤더](#request-metadata)를 반드시 포함해야 합니다(**MUST**).
4. HTTP POST의 본문은 반드시 단일 JSON-RPC *요청* 또는 *알림*이어야 합니다(**MUST**). 클라이언트는 JSON-RPC *응답*을 보내서는 안 됩니다(**MUST NOT**).
5. 본문이 JSON-RPC *알림*이면 다음과 같습니다.
    - 서버가 받아들이면 서버는 반드시 본문 없이 HTTP 상태 코드 `202 Accepted`를 반환해야 합니다(**MUST**).
    - 서버가 받아들일 수 없으면 반드시 HTTP 오류 상태 코드(예: `400 Bad Request`)를 반환해야 합니다(**MUST**). HTTP 응답 본문은 `id`가 없는 JSON-RPC *오류 응답*으로 구성될 수 있습니다(**MAY**).
6. 본문이 JSON-RPC *요청*이면 서버는 반드시 `Content-Type: application/json`(단일 JSON 객체)이나 `Content-Type: text/event-stream`(SSE 응답 스트림)을 반환해야 합니다(**MUST**). 클라이언트는 반드시 둘 다 지원해야 합니다(**MUST**).

!!! note "Note"

    핵심 프로토콜의 이 리비전은 Streamable HTTP에서 클라이언트에서 서버로의 *알림*을 정의하지 않습니다. 핵심 프로토콜에서 클라이언트가 보내는 유일한 알림인 `notifications/cancelled`는 [stdio](stdio.md) 트랜스포트에서만 사용합니다. Streamable HTTP에서는 SSE 응답 스트림을 닫는 것 자체가 취소 신호이며 `notifications/cancelled` 메시지는 예상되지 않습니다([취소][cancellation] 참고). 위의 알림 규칙은 알림 POST의 트랜스포트 메커니즘을 설명합니다. 알림 POST의 헤더 요구 사항은 이 리비전에서 정의하지 않습니다.

## 메시지 받기

서버가 SSE 응답 스트림(`Content-Type: text/event-stream`)을 반환하면 다음과 같습니다.

- 서버는 최종 응답 전에 JSON-RPC *알림*을 보낼 수 있습니다(**MAY**). 예를 들면 [`notifications/progress`][notifications-progress]나 [`notifications/message`][notifications-message]입니다. 이러한 알림은 반드시 원래 클라이언트 요청과 관련되어야 합니다(**MUST**).
- 서버는 이 스트림에 독립적인 JSON-RPC *요청*을 보내서는 안 됩니다(**MUST NOT**). 서버에서 클라이언트로의 상호작용(샘플링, 사용자 입력 요청, 루트 목록)은 이 스트림이나 다른 스트림에 별도의 요청으로 전달되지 않고, [MRTR][mrtr]([SEP-2322][sep-2322])에 따라 [`InputRequiredResult`][input-required-result] 안에 입력 요청으로 포함됩니다. 이는 서버가 SSE 스트림에 이러한 요청을 보낼 수 있었던 프로토콜 버전 `2025-03-26`부터 `2025-11-25`까지의 Streamable HTTP에서 변경된 점입니다.
- 최종 JSON-RPC *응답*은 스트림을 종료하는 것이 좋습니다(**SHOULD**).

오래 유지되는 알림 스트림은 [`subscriptions/listen`][subscriptions-listen] 요청을 보내 얻습니다. 서버의 응답 자체가 열린 상태를 유지하며 클라이언트가 선택한 변경 알림(`notifications/tools/list_changed`나 `notifications/resources/updated` 등)을 전달하는 SSE 스트림입니다. `notifications/progress`와 `notifications/message` 같은 요청 범위의 알림은 수신 스트림으로 전달되지 **않으며**, 관련 요청의 응답 스트림으로만 흐릅니다.

SSE 스트림을 시작할 때 서버는 HTTP 응답에 `X-Accel-Buffering: no` 헤더를 포함하는 것이 좋습니다(**SHOULD**). 이 헤더는 리버스 프록시(nginx 등)에 응답 버퍼링을 비활성화하도록 지시해, SSE 이벤트가 버퍼에 머물지 않고 클라이언트에 즉시 전달되게 합니다. 이 헤더가 없으면 프록시가 클라이언트에 보내기 전에 메시지를 모아 둘 수 있으며, 이로 인해 원하지 않는 지연이 생기고 SSE 통신의 실시간 특성이 깨질 수 있습니다.

!!! note "Note"

    오래 유지되는 스트림, 특히 [`subscriptions/listen`][subscriptions-listen] 응답 스트림의 경우 서버는 연결 유지를 위해 주기적으로 SSE 주석 줄(콜론으로 시작하는 줄, 예: `:\r\n`)을 내보내는 것이 권장됩니다. 이렇게 하면 흐르는 알림이 없는 조용한 기간에 중개자나 클라이언트 유휴 타임아웃으로 연결이 닫히지 않습니다. [SSE 명세][sse]에 따르면 콜론으로 시작하는 모든 줄은 이벤트 데이터를 담지 않는 주석입니다. 클라이언트는 이러한 줄을 무시해야 하며 형식이 잘못된 입력으로 취급해서는 안 됩니다.

`Last-Event-ID`를 통한 재개 가능한 SSE 스트림은 지원되지 않습니다.

[notifications-progress]: ../patterns/progress.md
[notifications-message]: ../../server/utilities/logging.md
[input-required-result]: https://modelcontextprotocol.io/specification/2026-07-28/schema#inputrequiredresult
[mrtr]: ../patterns/mrtr.md
[sep-2322]: https://modelcontextprotocol.io/seps/2322-MRTR
[subscriptions-listen]: ../patterns/subscriptions.md

## 메시지 흐름

다음 다이어그램은 단일 MCP 엔드포인트의 메시지 흐름을 보여 줍니다.

**요청과 응답.** 각 요청은 별도의 POST이며, 서버는 요청마다 단일 JSON 객체로 응답할지 SSE 스트림으로 응답할지 선택합니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    note over Client,Server: Simple response
    Client->>Server: POST tools/call (JSON-RPC request)
    Server-->>Client: 200 OK, application/json<br/>JSON-RPC response

    note over Client,Server: Streaming response
    Client->>Server: POST tools/call (JSON-RPC request)
    note over Server: Opens SSE stream<br/>scoped to this request
    Server-->>Client: SSE: notifications/progress
    Server-->>Client: SSE: notifications/progress
    Server-->>Client: SSE: JSON-RPC response
    note over Client,Server: Stream closes

    note over Client,Server: Notification
    Client->>Server: POST (JSON-RPC notification)
    Server-->>Client: 202 Accepted
```

**서버에서 클라이언트로의 상호작용(MRTR).** 서버에 클라이언트의 입력(샘플링, 사용자 입력 요청, 루트)이 필요하면 자체 JSON-RPC 요청을 보내지 않습니다. `inputRequests`가 있는 [`InputRequiredResult`][input-required-result]를 반환하고, 클라이언트는 그에 맞는 `inputResponses`와 함께 원래 요청을 재시도합니다([다중 왕복 요청][mrtr] 참고).

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: POST tools/call (id: 1)
    note over Server: Needs user input or<br/>an LLM completion
    Server-->>Client: InputRequiredResult<br/>(inputRequests: elicitation/create)
    note over Client: Gathers the requested input
    Client->>Server: POST tools/call (id: 2)<br/>(original params + inputResponses)
    Server-->>Client: Final result
```

**변경 알림.** 서버가 시작하는 변경 알림을 원하는 클라이언트는 [`subscriptions/listen`][subscriptions-listen]으로 오래 유지되는 스트림을 엽니다. 응답 스트림은 열린 상태를 유지하며 클라이언트가 선택한 알림 유형만 전달합니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: POST subscriptions/listen<br/>(notification filter)
    Server-->>Client: SSE: notifications/subscriptions/acknowledged
    note over Client,Server: Stream stays open
    Server-->>Client: SSE: notifications/tools/list_changed
    Server-->>Client: SSE: notifications/resources/updated
    note over Client,Server: Until the client or server closes the stream
```

## 취소

서버는 SSE 응답 스트림이 닫히면 반드시 해당 요청의 취소로 취급해야 합니다(**MUST**). 각 요청에 자체 응답 스트림이 있으므로 트랜스포트 수준의 연결 해제는 모호하지 않습니다. 서버는 취소된 요청에 대한 작업을 가능한 한 빨리 중지하는 것이 좋으며(**SHOULD**), 해당 요청에 대해 더 이상 메시지를 보내서는 안 됩니다(**MUST NOT**). 전체 규칙은 [취소][cancellation]를 참고하세요.

[cancellation]: ../patterns/cancellation.md

## 요청 메타데이터

Streamable HTTP 트랜스포트는 중개자(로드 밸런서, 게이트웨이, 관측 도구)가 본문을 파싱하지 않고도 요청을 라우팅하고 검사할 수 있도록 선택된 JSON-RPC 본문 필드를 HTTP 헤더에 미러링합니다.

### 프로토콜 버전 헤더

MCP 엔드포인트에 대한 모든 POST 요청은 반드시 `MCP-Protocol-Version` 헤더를 포함해야 합니다(**MUST**).

예: `MCP-Protocol-Version: 2026-07-28`

헤더 값은 요청 본문의 `_meta`에 담긴 `io.modelcontextprotocol/protocolVersion` 필드와 반드시 일치해야 합니다(**MUST**). 값이 일치하지 않으면 서버는 반드시 `400 Bad Request`와 `HeaderMismatch` JSON-RPC 오류로 요청을 거부해야 합니다(**MUST**)([서버 유효성 검사](#server-validation) 참고).

서버가 요청된 프로토콜 버전을 구현하지 않으면(서버가 모르는 버전이든, 서버가 지원하지 않기로 한 알려진 버전이든), 반드시 `400 Bad Request`와 지원하는 버전을 나열한 [`UnsupportedProtocolVersionError`][unsupported-version]로 응답해야 합니다(**MUST**). 협상 흐름은 [버전 관리: 프로토콜 버전 협상][lifecycle-version]을 참고하세요.

서버가 요청된 RPC 메서드를 구현하지 않으면 반드시 `404 Not Found`와 코드가 `-32601`(`Method not found`)인 JSON-RPC 오류로 응답해야 합니다(**MUST**). JSON-RPC 오류 본문은 이 경우를 모던 MCP 엔드포인트를 호스팅하지 않는 레거시 [HTTP+SSE][http-sse] 서버가 반환하는 `404`와 구별해 줍니다([하위 호환성](#backward-compatibility) 참고).

`2025-06-18`보다 이전 프로토콜 버전(`MCP-Protocol-Version` 헤더를 정의하지 않았음)을 구현하는 클라이언트를 지원하는 서버는 헤더를 생략한 요청을 프로토콜 버전 `2025-03-26`으로 취급할 수 있습니다(**MAY**). 이러한 클라이언트를 지원하지 않는 서버는 [서버 유효성 검사](#server-validation)에 따라 헤더가 없는 요청을 반드시 거부해야 합니다(**MUST**).

[unsupported-version]: https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror
[lifecycle-version]: ../versioning.md#protocol-version-negotiation

### 표준 요청 헤더

| 헤더 이름 | 원본 필드 | 필수 대상 |
| --- | --- | --- |
| `Mcp-Method` | `method` | 모든 요청 |
| `Mcp-Name` | `params.name` 또는 `params.uri` | `tools/call`, `resources/read`, `prompts/get` 요청 |

이 헤더들은 준수를 위해 필수입니다(**REQUIRED**).

`Mcp-Name`의 원본 값을 일반 ASCII 헤더 값으로 안전하게 표현할 수 없으면, 클라이언트는 반드시 [값 인코딩](#value-encoding)에 설명된 Base64 표식 형식으로 인코딩해야 합니다(**MUST**).

**`tools/call` 요청:**

```http
POST /mcp HTTP/1.1
Host: example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: get_weather

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "Seattle, WA"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

**`resources/read` 요청:**

```http
POST /mcp HTTP/1.1
Host: example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: resources/read
Mcp-Name: file:///projects/myapp/config.json

{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/read",
  "params": {
    "uri": "file:///projects/myapp/config.json",
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

### 도구 매개변수에서 가져온 사용자 정의 헤더

MCP 서버는 도구의 `inputSchema` 안에 있는 매개변수 스키마의 `x-mcp-header` 확장 프로퍼티를 사용해 특정 도구 매개변수를 HTTP 헤더에 미러링하도록 지정할 수 있습니다(**MAY**). 도구 매개변수에 어노테이션을 추가하는 자세한 방법은 [도구 정의][tool-definitions]를 참고하세요.

`x-mcp-header` 사용은 서버에는 선택 사항이지만, 클라이언트는 반드시 이 기능을 지원해야 합니다(**MUST**). 서버의 도구 정의에 `x-mcp-header` 어노테이션이 있으면 명세를 준수하는 클라이언트는 지정된 매개변수 값을 반드시 HTTP 헤더에 미러링해야 합니다(**MUST**).

[tool-definitions]: ../../server/tools.md#x-mcp-header

#### 스키마 확장

`x-mcp-header` 프로퍼티는 헤더 이름 `Mcp-Param-{name}`을 구성하는 데 사용할 이름 부분을 지정합니다.

**`x-mcp-header` 값의 제약 조건**:

- 비어 있어서는 안 됩니다(**MUST NOT**)
- 반드시 HTTP 필드 이름 토큰 구문(`1*tchar`, [RFC 9110 섹션 5.1](https://datatracker.ietf.org/doc/html/rfc9110#section-5.1))과 일치해야 합니다(**MUST**)
- 캐리지 리턴(CR, `\r`)이나 줄 바꿈(LF, `\n`)을 포함한 제어 문자가 있어서는 안 됩니다(**MUST NOT**)
- `inputSchema`의 모든 `x-mcp-header` 값 중에서 대소문자를 구분하지 않고 반드시 고유해야 합니다(**MUST**)
- 반드시 기본 타입(integer, string, boolean)의 매개변수에만 적용해야 합니다(**MUST**). 타입이 `number`인 매개변수는 허용되지 않습니다. 정수 값은 반드시 JavaScript의 안전한 범위(−2<sup>53</sup>+1부터 2<sup>53</sup>−1까지) 안에 있어야 합니다(**MUST**)
- 반드시 스키마 루트에서 *정적으로 도달할 수 있는* 프로퍼티, 즉 `properties` 키로만 이루어진 사슬을 통해 도달할 수 있는 프로퍼티에만 적용해야 합니다(**MUST**). 사슬은 `items`(또는 다른 배열 키워드), 조합 키워드(`oneOf`, `anyOf`, `allOf`, `not`), 조건 키워드(`if`/`then`/`else`), `$ref`를 거쳐서는 안 됩니다(**MUST NOT**). 사슬의 모든 단계가 `properties` 키이면 중첩된 객체 프로퍼티도 허용됩니다. 다른 곳에 있는 `x-mcp-header` 어노테이션은 어노테이션을, 따라서 도구 정의를 유효하지 않게 만듭니다.

헤더 추출은 어노테이션이 추가된 프로퍼티의 정확한 프로퍼티 경로(그 프로퍼티로 이어지는 `properties` 키의 사슬)에서 인스턴스 값을 읽는 것으로 정의됩니다. 호출 인수의 해당 경로에 값이 없으면 헤더를 생략합니다.

Streamable HTTP 트랜스포트를 사용하는 클라이언트는 `x-mcp-header` 값이 하나라도 이러한 제약 조건을 위반하는 도구 정의를 반드시 거부해야 합니다(**MUST**). 거부란 클라이언트가 `tools/list` 결과에서 유효하지 않은 도구를 반드시 제외해야 한다는 의미입니다(**MUST**). 클라이언트는 도구 정의를 거부할 때 도구 이름과 거부 이유를 포함한 경고를 로그에 기록하는 것이 좋습니다(**SHOULD**). 이렇게 하면 형식이 잘못된 도구 정의 하나 때문에 다른 유효한 도구를 사용하지 못하게 되는 일이 없습니다. 다른 트랜스포트(예: stdio)를 사용하는 클라이언트는 `x-mcp-header` 어노테이션을 완전히 무시할 수 있습니다(**MAY**).

**도구 정의 예:**

```json
{
  "name": "execute_sql",
  "description": "Execute SQL on Google Cloud Spanner",
  "inputSchema": {
    "type": "object",
    "properties": {
      "region": {
        "type": "string",
        "description": "The region to execute the query in",
        "x-mcp-header": "Region"
      },
      "query": {
        "type": "string",
        "description": "The SQL query to execute"
      }
    },
    "required": ["region", "query"]
  }
}
```

**결과 HTTP 요청:**

```http
POST /mcp HTTP/1.1
Host: example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: execute_sql
Mcp-Param-Region: us-west1

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "name": "execute_sql",
    "arguments": {
      "region": "us-west1",
      "query": "SELECT * FROM users"
    }
  }
}
```

#### 값 인코딩

클라이언트는 안전한 전송을 보장하고 인젝션 공격을 방지하기 위해 매개변수 값을 HTTP 헤더에 포함하기 전에 반드시 인코딩해야 합니다(**MUST**).

**타입 변환**: 매개변수 값을 문자열 표현으로 변환합니다.

- `string`: 값을 그대로 사용합니다
- `integer`: 10진수 문자열 표현으로 변환합니다(예: `42`, `-7`)
- `boolean`: 소문자 `"true"` 또는 `"false"`로 변환합니다

[RFC 9110][rfc9110-values]에 따라 HTTP 헤더 필드 값은 표시 가능한 ASCII 문자(0x21-0x7E), 공백(0x20), 수평 탭(0x09)으로 이루어져야 합니다. 값을 일반 ASCII 헤더 값으로 안전하게 표현할 수 없으면(예: ASCII가 아닌 문자나 제어 문자가 있거나 앞뒤에 공백이 있음), 클라이언트는 반드시 다음 형식으로 UTF-8 표현의 Base64 인코딩을 사용해야 합니다(**MUST**).

```text
Mcp-Param-{Name}: =?base64?{Base64EncodedValue}?=
```

같은 인코딩 규칙이 `Mcp-Name` 헤더 값에도 적용됩니다. 도구와 프롬프트 이름은 헤더에 안전한 문자로 제한하는 것이 권장될 뿐이므로(**SHOULD**), 안전한 집합을 벗어난 이름(또는 리소스 URI)은 다음과 같이 전달됩니다.

```text
Mcp-Name: =?base64?{Base64EncodedValue}?=
```

접두사 `=?base64?`와 접미사 `?=`는 값이 Base64로 인코딩되었음을 나타냅니다. 이 표식은 대소문자를 구분하며 반드시 표시된 그대로(소문자) 나타나야 합니다(**MUST**). 이러한 값을 검사해야 하는 서버와 중개자는 반드시 그에 따라 디코딩해야 합니다(**MUST**). 특히 서버는 [서버 유효성 검사](#server-validation) 중에 인코딩된 `Mcp-Name`이나 `Mcp-Param-{Name}` 값을 대응하는 요청 본문 값과 비교하기 전에 반드시 디코딩해야 합니다(**MUST**).

모호함을 피하기 위해 클라이언트는 표식 패턴과 일치하는(즉 `=?base64?`로 시작하고 `?=`로 끝나는) 일반 ASCII 값도 반드시 Base64로 인코딩해야 합니다(**MUST**).

**인코딩 예:**

| 원래 값 | 이유 | 인코딩된 헤더 값 |
| --- | --- | --- |
| `"us-west1"` | 일반 ASCII | `Mcp-Param-Region: us-west1` |
| `"Hello, 世界"` | ASCII가 아닌 문자 포함 | `Mcp-Param-Greeting: =?base64?SGVsbG8sIOS4lueVjA==?=` |
| `" padded "` | 앞뒤 공백 | `Mcp-Param-Text: =?base64?IHBhZGRlZCA=?=` |
| `"line1\nline2"` | 줄바꿈 포함 | `Mcp-Param-Text: =?base64?bGluZTEKbGluZTI=?=` |
| `"=?base64?literal?="` | 표식 패턴과 일치 | `Mcp-Param-Val: =?base64?PT9iYXNlNjQ/bGl0ZXJhbD89?=` |

[rfc9110-values]: https://datatracker.ietf.org/doc/html/rfc9110#name-field-values

#### 클라이언트 동작

HTTP 트랜스포트로 `tools/call` 요청을 구성할 때 클라이언트는 반드시 다음을 수행해야 합니다(**MUST**).

1. 요청 본문에서 표준 헤더의 값을 추출합니다(예: `method`, `params.name`, `params.uri`).
2. 요청에 `Mcp-Method` 헤더와, 해당한다면 `Mcp-Name` 헤더를 추가합니다.
3. 도구의 `inputSchema`에서 `x-mcp-header`로 표시된 프로퍼티를 검사하고, 어노테이션이 추가된 각 프로퍼티의 정확한 프로퍼티 경로에서 값을 추출합니다. 값이 없으면 헤더를 생략합니다([스키마 확장](#schema-extension) 참고).
4. [값 인코딩](#value-encoding) 규칙에 따라 값을 인코딩합니다.
5. 요청에 `Mcp-Param-{Name}: {Value}` 헤더를 추가합니다.

필수 `Mcp-Param-*` 헤더가 없거나 본문과 일치하지 않아 서버가 [`HeaderMismatch`](#server-validation) 오류로 요청을 거부하면, 클라이언트는 `tools/list`를 호출해 도구의 `inputSchema`에 변경이 있는지 확인한 뒤 적절한 헤더로 원래 요청을 재시도하는 것이 좋습니다(**SHOULD**).

#### 사용자 정의 헤더에 대한 서버 동작

`Mcp-Param-{Name}` 헤더를 인식하지 못하는 중간 서버는 [HTTP 시맨틱 RFC][http-semantics]의 요구에 따라 반드시 이를 전달하고 그 외에는 무시해야 합니다(**MUST**).

서버는 유효하지 않은 문자([값 인코딩](#value-encoding) 참고)가 있는 인식된 `Mcp-Param-{Name}` 헤더가 있는 요청을 반드시 거부해야 합니다(**MUST**).

메시지 본문을 처리하는 모든 서버는, Base64로 인코딩된 경우 디코딩한 뒤의 인코딩된 헤더 값이 요청 본문의 대응하는 값과 일치하는지 반드시 검증해야 합니다(**MUST**). 검증이 하나라도 실패하면 서버는 반드시 `400 Bad Request` HTTP 상태와 JSON-RPC 오류 코드 `-32020`(`HeaderMismatch`)으로 요청을 거부해야 합니다(**MUST**).

| 시나리오 | 클라이언트 동작 | 서버 동작 |
| --- | --- | --- |
| 매개변수 값이 제공됨 | 클라이언트는 반드시 헤더를 포함해야 함(MUST) | 서버는 반드시 헤더가 본문과 일치하는지 검증해야 함(MUST) |
| 매개변수 값이 `null`임 | 클라이언트는 반드시 헤더를 생략해야 함(MUST) | 서버는 헤더를 기대해서는 안 됨(MUST NOT) |
| 매개변수가 인수에 없음 | 클라이언트는 반드시 헤더를 생략해야 함(MUST) | 서버는 헤더를 기대해서는 안 됨(MUST NOT) |
| 클라이언트가 헤더를 생략했지만 값이 본문에 있음 | 명세를 준수하지 않는 클라이언트 | 서버는 반드시 요청을 거부해야 함(MUST) |

[http-semantics]: https://www.rfc-editor.org/rfc/rfc9110.html#name-field-names

### 대소문자 구분

헤더 이름([RFC 9110][rfc9110-names]에서는 "필드 이름"이라고 함)은 대소문자를 구분하지 않습니다. 클라이언트와 서버는 헤더 이름을 반드시 대소문자를 구분하지 않고 비교해야 합니다(**MUST**). 헤더 *값*(메서드 이름 등)은 대소문자를 구분합니다.

[rfc9110-names]: https://datatracker.ietf.org/doc/html/rfc9110#name-field-names

### 서버 유효성 검사

요청 본문을 처리하는 서버는 헤더에 지정된 값이 요청 본문의 대응하는 값과 일치하지 않는 요청을 반드시 거부해야 합니다(**MUST**). 이렇게 하면 네트워크의 서로 다른 구성 요소가 서로 다른 신뢰 원천에 의존할 때(예: 로드 밸런서는 헤더 값으로 라우팅하는데 MCP 서버는 본문 값을 기준으로 실행함) 생길 수 있는 보안 취약점을 방지합니다.

!!! note "Note"

    정수 매개변수 값을 검증할 때 서버는 헤더 값과 본문 값을 문자열이 아니라 숫자로 비교하는 것이 좋습니다(**SHOULD**)(예: `42.0`과 `42`는 같은 것으로 간주함).

헤더 유효성 검사 실패로 요청을 거부할 때 서버는 반드시 HTTP 상태 `400 Bad Request`를 반환하고(**MUST**) 다음 오류 코드를 사용하는 JSON-RPC 오류 응답을 반드시 포함해야 합니다(**MUST**).

| 코드 | 이름 | 설명 |
| --- | --- | --- |
| `-32020` | [`HeaderMismatch`](https://modelcontextprotocol.io/specification/2026-07-28/schema#headermismatcherror) | HTTP 헤더가 요청 본문의 대응하는 값과 일치하지 않거나, 필수 헤더가 없거나 형식이 잘못되었습니다. |

이 오류 코드는 MCP 명세가 프로토콜 정의 오류용으로 예약한 하위 범위에서 할당되었습니다. [오류 코드](../index.md#error-codes)를 참고하세요.

**오류 응답 예:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32020,
    "message": "Header mismatch: Mcp-Name header value 'foo' does not match body value 'bar'"
  }
}
```

유효성 검사 실패 조건은 다음과 같습니다.

- 필수 표준 헤더(`MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`)가 없습니다.
- 헤더 값이 대응하는 요청 본문 값과 일치하지 않습니다. Base64 표식 인코딩을 허용하는 헤더(`Mcp-Name`과 `Mcp-Param-{Name}`)의 경우 서버는 본문 값과 비교하기 전에 인코딩된 값을 반드시 디코딩해야 합니다(**MUST**)([값 인코딩](#value-encoding) 참고).
- 헤더 값에 유효하지 않은 문자가 있습니다.

!!! note "Note"

    중개자는 유효성 검사 실패에 대해 반드시 적절한 HTTP 오류 상태(예: `400 Bad Request`)를 반환해야 하지만(**MUST**), JSON-RPC 오류 응답을 반환할 필요는 없습니다.

!!! note "Note"

    미러링된 헤더를 기반으로 정책을 강제하는 중개자(예: 테넌트별 라우팅이나 속도 제한)는 `MCP-Protocol-Version` 헤더가 헤더와 본문의 유효성 검사를 요구하는 버전을 나타내는지 확인하는 것이 좋습니다(**SHOULD**). 버전이 더 오래되었거나 헤더가 없으면, 중개자는 검증되지 않은 헤더 값을 신뢰하지 말고 요청을 거부하는 것이 좋습니다(**SHOULD**).

## 하위 호환성

모던(요청별 메타데이터) MCP 버전과 `initialize` 핸드셰이크가 필요한 레거시 버전을 모두 지원하는 클라이언트는 모던 요청을 먼저 시도해 서버가 어느 세대를 구현하는지 감지할 수 있습니다(**MAY**). `400 Bad Request`를 받으면 클라이언트는 대체하기 전에 응답 본문을 검사하는 것이 좋습니다(**SHOULD**). 모던 서버도 [`UnsupportedProtocolVersionError`][unsupported-version], `MissingRequiredClientCapabilityError`, 헤더 유효성 검사 실패에 `400`을 사용하기 때문입니다.

- 본문에 인식된 모던 JSON-RPC 오류가 있으면 서버는 MCP의 모던 버전을 사용합니다. 대체하지 말고 알려진 `supported` 버전으로 재시도하거나 요청을 수정합니다.
- 본문이 비어 있거나 인식된 모던 JSON-RPC 오류가 아니면 `initialize`로 대체하고 이후 요청에 레거시 버전을 계속 사용합니다.

세대 모델과 구현자를 위한 호환성 매트릭스는 [버전 관리: 하위 호환성][lifecycle-compat]을 참고하세요.

### 이전 Streamable HTTP 리비전

프로토콜 버전 `2025-03-26`부터 [`2025-11-25`](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)까지도 Streamable HTTP 트랜스포트를 사용했지만 형태가 달랐습니다. 서버는 `Mcp-Session-Id` 헤더로 세션을 할당할 수 있었고(HTTP DELETE로 종료), 클라이언트는 HTTP GET으로 독립적인 SSE 스트림을 열어 서버가 시작하는 메시지를 받을 수 있었고, 서버는 SSE 스트림에 JSON-RPC *요청*을 보낼 수 있었으며, 스트림은 `Last-Event-ID`로 재개할 수 있었습니다. 이러한 메커니즘은 모두 이 리비전에 포함되지 않습니다.

이 리비전만 지원하는 서버가 이전 클라이언트에서 이러한 트래픽을 받으면 다음과 같이 응답하는 것이 좋습니다(**SHOULD**).

- MCP 엔드포인트에 대한 HTTP GET 또는 DELETE: `405 Method Not Allowed`로 응답합니다.
- 요청의 `Mcp-Session-Id` 헤더: 무시하고, 세션 ID를 발급하거나 그대로 돌려보내지 않습니다.
- `Last-Event-ID` 헤더: 무시합니다. 스트림은 재개할 수 없습니다.

이러한 프로토콜 버전을 사용하는 상대방과 상호 운용해야 하는 서버와 클라이언트는 위에 설명된 버전 협상 대체 방식에 더해 해당 리비전에 설명된 동작을 구현합니다(예: [2025-11-25: Streamable HTTP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http)).

### HTTP+SSE 트랜스포트(2024-11-05)

!!! warning "Warning"

    **사용 중단됨**: 프로토콜 버전 2024-11-05의 [HTTP+SSE 트랜스포트][http-sse]는 프로토콜 버전 `2025-03-26`부터 사용 중단되었으며 [기능 수명 주기 정책](https://modelcontextprotocol.io/community/feature-lifecycle#deprecating-a-feature)([SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596))에 따라 사용 중단으로 분류됩니다. 새 구현에서는 이를 채택하지 않는 것이 좋으며(**SHOULD NOT**), 기존 구현은 [Streamable HTTP](#)로 마이그레이션하는 것이 좋습니다(**SHOULD**). 향후 리비전에서 제거될 수 있습니다. [사용 중단된 기능 레지스트리](../../deprecated.md)를 참고하세요.

클라이언트와 서버는 다음과 같이 사용 중단된 [HTTP+SSE 트랜스포트][http-sse](프로토콜 버전 2024-11-05)와의 하위 호환성을 유지할 수 있습니다.

이전 클라이언트를 지원하려는 **서버**는 다음을 따르는 것이 좋습니다.

- Streamable HTTP 트랜스포트용으로 정의된 새 "MCP 엔드포인트"와 함께 이전 트랜스포트의 SSE 엔드포인트와 POST 엔드포인트를 모두 계속 호스팅합니다.
    - 이전 POST 엔드포인트와 새 MCP 엔드포인트를 결합할 수도 있지만 불필요한 복잡성이 생길 수 있습니다.

이전 서버를 지원하려는 **클라이언트**는 다음을 따르는 것이 좋습니다.

1. 이전 트랜스포트를 사용하는 서버나 새 트랜스포트를 사용하는 서버를 가리킬 수 있는 MCP 서버 URL을 사용자에게서 받습니다.
2. 위에 정의된 `Accept` 헤더와 함께 서버 URL에 요청을 POST해 봅니다.
    - 성공하면 클라이언트는 이 서버가 새 Streamable HTTP 트랜스포트를 지원한다고 가정할 수 있습니다.
    - HTTP 상태 코드 `400 Bad Request`, `404 Not Found`, `405 Method Not Allowed`로 실패하고 **동시에** 응답 본문이 인식된 모던 JSON-RPC 오류가 아니면(모던 서버는 지원되지 않는 버전, 알 수 없는 메서드, 헤더 유효성 검사 실패에 대해 이를 반환함) 다음과 같습니다.
        - 서버 URL에 GET 요청을 보냅니다. 이 요청으로 SSE 스트림이 열리고 첫 번째 이벤트로 `endpoint` 이벤트가 반환될 것으로 기대합니다.
        - `endpoint` 이벤트가 도착하면 클라이언트는 서버가 이전 HTTP+SSE 트랜스포트를 실행하고 있다고 가정할 수 있으며, 이후의 모든 통신에 그 트랜스포트를 사용하는 것이 좋습니다.

[lifecycle-compat]: ../versioning.md#backward-compatibility-with-initialization-based-versions
