<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 트랜스포트

MCP는 JSON-RPC를 사용해 메시지를 인코딩합니다. JSON-RPC 메시지는 반드시 UTF-8로 인코딩해야 합니다(**MUST**).

프로토콜은 현재 클라이언트-서버 통신을 위한 두 가지 표준 트랜스포트 메커니즘을 정의합니다.

1. [stdio](#stdio): 표준 입력과 표준 출력을 통한 통신
2. [Streamable HTTP](#streamable-http)

클라이언트는 가능하면 항상 stdio를 지원하는 것이 좋습니다(**SHOULD**).

클라이언트와 서버가 플러그인 방식으로 [사용자 정의 트랜스포트](#custom-transports)를 구현할 수도 있습니다.

## stdio

**stdio** 트랜스포트에서는 다음과 같습니다.

- 클라이언트가 MCP 서버를 서브프로세스로 실행합니다.
- 서버는 표준 입력(`stdin`)에서 JSON-RPC 메시지를 읽고 표준 출력(`stdout`)으로 메시지를 보냅니다.
- 메시지는 개별 JSON-RPC 요청, 알림, 응답입니다.
- 메시지는 줄바꿈으로 구분되며, 메시지 안에 줄바꿈이 포함되어서는 안 됩니다(**MUST NOT**).
- 서버는 정보, 디버그, 오류 메시지를 포함한 모든 로깅 목적으로 표준 오류(`stderr`)에 UTF-8 문자열을 쓸 수 있습니다(**MAY**).
- 클라이언트는 서버의 `stderr` 출력을 캡처하거나, 전달하거나, 무시할 수 있으며(**MAY**), `stderr` 출력이 오류 상황을 나타낸다고 가정하지 않는 것이 좋습니다(**SHOULD NOT**).
- 서버는 유효한 MCP 메시지가 아닌 것을 `stdout`에 써서는 안 됩니다(**MUST NOT**).
- 클라이언트는 유효한 MCP 메시지가 아닌 것을 서버의 `stdin`에 써서는 안 됩니다(**MUST NOT**).

```mermaid
sequenceDiagram
    participant Client
    participant Server Process

    Client->>+Server Process: Launch subprocess
    loop Message Exchange
        Client->>Server Process: Write to stdin
        Server Process->>Client: Write to stdout
        Server Process--)Client: Optional logs on stderr
    end
    Client->>Server Process: Close stdin, terminate subprocess
    deactivate Server Process
```

## Streamable HTTP

!!! info "Info"

    이는 프로토콜 버전 2024-11-05의 [HTTP+SSE 트랜스포트](../../2024-11-05/basic/transports.md#http-with-sse)를 대체합니다. 아래의 [하위 호환성](#backwards-compatibility) 가이드를 참고하세요.

**Streamable HTTP** 트랜스포트에서 서버는 여러 클라이언트 연결을 처리할 수 있는 독립적인 프로세스로 동작합니다. 이 트랜스포트는 HTTP POST와 GET 요청을 사용합니다. 서버는 여러 서버 메시지를 스트리밍하기 위해 선택적으로 [Server-Sent Events](https://en.wikipedia.org/wiki/Server-sent_events)(SSE)를 사용할 수 있습니다. 이를 통해 기본적인 MCP 서버는 물론, 스트리밍과 서버에서 클라이언트로의 알림 및 요청을 지원하는 기능이 더 풍부한 서버도 만들 수 있습니다.

서버는 POST와 GET 메서드를 모두 지원하는 단일 HTTP 엔드포인트 경로(이하 **MCP 엔드포인트**)를 반드시 제공해야 합니다(**MUST**). 예를 들어 `https://example.com/mcp` 같은 URL일 수 있습니다.

#### 보안 경고

Streamable HTTP 트랜스포트를 구현할 때는 다음을 따릅니다.

1. 서버는 DNS 리바인딩 공격을 방지하기 위해 들어오는 모든 연결의 `Origin` 헤더를 반드시 검증해야 합니다(**MUST**)
    - `Origin` 헤더가 있고 유효하지 않으면 서버는 반드시 HTTP 403 Forbidden으로 응답해야 합니다(**MUST**). HTTP 응답 본문은 `id`가 없는 JSON-RPC *오류 응답*으로 구성될 수 있습니다(**MAY**)
2. 로컬에서 실행할 때 서버는 모든 네트워크 인터페이스(0.0.0.0)가 아니라 localhost(127.0.0.1)에만 바인딩하는 것이 좋습니다(**SHOULD**)
3. 서버는 모든 연결에 적절한 인증을 구현하는 것이 좋습니다(**SHOULD**)

이러한 보호 조치가 없으면 공격자가 DNS 리바인딩을 사용해 원격 웹사이트에서 로컬 MCP 서버와 상호작용할 수 있습니다.

### 서버로 메시지 보내기

클라이언트가 보내는 모든 JSON-RPC 메시지는 반드시 MCP 엔드포인트에 대한 새 HTTP POST 요청이어야 합니다(**MUST**).

1. 클라이언트는 MCP 엔드포인트에 JSON-RPC 메시지를 보내는 데 반드시 HTTP POST를 사용해야 합니다(**MUST**).
2. 클라이언트는 지원하는 콘텐츠 타입으로 `application/json`과 `text/event-stream`을 모두 나열한 `Accept` 헤더를 반드시 포함해야 합니다(**MUST**).
3. POST 요청의 본문은 반드시 단일 JSON-RPC *요청*, *알림*, *응답*이어야 합니다(**MUST**).
4. 입력이 JSON-RPC *응답*이나 *알림*이면 다음과 같습니다.
    - 서버가 입력을 받아들이면 서버는 반드시 본문 없이 HTTP 상태 코드 202 Accepted를 반환해야 합니다(**MUST**).
    - 서버가 입력을 받아들일 수 없으면 반드시 HTTP 오류 상태 코드(예: 400 Bad Request)를 반환해야 합니다(**MUST**). HTTP 응답 본문은 `id`가 없는 JSON-RPC *오류 응답*으로 구성될 수 있습니다(**MAY**).
5. 입력이 JSON-RPC *요청*이면 서버는 반드시 SSE 스트림을 시작하는 `Content-Type: text/event-stream`이나 하나의 JSON 객체를 반환하는 `Content-Type: application/json` 중 하나를 반환해야 합니다(**MUST**). 클라이언트는 반드시 두 경우를 모두 지원해야 합니다(**MUST**).
6. 서버가 SSE 스트림을 시작하면 다음과 같습니다.
    - 서버는 클라이언트가 (해당 이벤트 ID를 `Last-Event-ID`로 사용해) 재연결할 준비를 할 수 있도록 이벤트 ID와 빈 `data` 필드로 이루어진 SSE 이벤트를 즉시 보내는 것이 좋습니다(**SHOULD**).
    - 이벤트 ID가 있는 SSE 이벤트를 클라이언트에 보낸 뒤, 서버는 오래 유지되는 연결을 붙잡고 있지 않기 위해 언제든지 (*SSE 스트림*을 종료하지 않고) *연결*을 닫을 수 있습니다(**MAY**). 그러면 클라이언트는 재연결을 시도해 SSE 스트림을 "폴링"하는 것이 좋습니다(**SHOULD**).
    - 서버가 *SSE 스트림*을 종료하기 전에 *연결*을 닫는다면, 연결을 닫기 전에 표준 [`retry`](https://html.spec.whatwg.org/multipage/server-sent-events.html#:~:text=field%20name%20is%20%22retry%22) 필드가 있는 SSE 이벤트를 보내는 것이 좋습니다(**SHOULD**). 클라이언트는 반드시 `retry` 필드를 준수해, 재연결을 시도하기 전에 주어진 밀리초 동안 기다려야 합니다(**MUST**).
    - SSE 스트림은 최종적으로 POST 본문에서 보낸 JSON-RPC *요청*에 대한 JSON-RPC *응답*을 포함하는 것이 좋습니다(**SHOULD**).
    - 서버는 JSON-RPC *응답*을 보내기 전에 JSON-RPC *요청*과 *알림*을 보낼 수 있습니다(**MAY**). 이러한 메시지는 원래 클라이언트 *요청*과 관련된 것이 좋습니다(**SHOULD**).
    - [세션](#session-management)이 만료되면 서버는 SSE 스트림을 종료할 수 있습니다(**MAY**).
    - JSON-RPC *응답*을 보낸 뒤 서버는 SSE 스트림을 종료하는 것이 좋습니다(**SHOULD**).
    - 연결 해제는 언제든지 발생할 수 있습니다(**MAY**)(예: 네트워크 상태 때문에). 따라서 다음을 따릅니다.
        - 연결 해제를 클라이언트가 요청을 취소한 것으로 해석하지 않는 것이 좋습니다(**SHOULD NOT**).
        - 취소하려면 클라이언트가 명시적으로 MCP `CancelledNotification`을 보내는 것이 좋습니다(**SHOULD**).
        - 연결 해제로 인한 메시지 손실을 피하기 위해 서버는 스트림을 [재개할 수 있게](#resumability-and-redelivery) 만들 수 있습니다(**MAY**).

### 서버의 메시지 수신 대기하기

1. 클라이언트는 MCP 엔드포인트에 HTTP GET을 보낼 수 있습니다(**MAY**). 이를 사용해 SSE 스트림을 열면, 클라이언트가 먼저 HTTP POST로 데이터를 보내지 않아도 서버가 클라이언트와 통신할 수 있습니다.
2. 클라이언트는 지원하는 콘텐츠 타입으로 `text/event-stream`을 나열한 `Accept` 헤더를 반드시 포함해야 합니다(**MUST**).
3. 서버는 반드시 이 HTTP GET에 대한 응답으로 `Content-Type: text/event-stream`을 반환하거나, 그렇지 않으면 이 엔드포인트에서 SSE 스트림을 제공하지 않음을 나타내는 HTTP 405 Method Not Allowed를 반환해야 합니다(**MUST**).
4. 서버가 SSE 스트림을 시작하면 다음과 같습니다.
    - 서버는 스트림에 JSON-RPC *요청*과 *알림*을 보낼 수 있습니다(**MAY**).
    - 이러한 메시지는 클라이언트에서 동시에 실행 중인 JSON-RPC *요청*과 관련이 없는 것이 좋습니다(**SHOULD**).
    - 이전 클라이언트 요청과 연관된 스트림을 [재개하는](#resumability-and-redelivery) 경우가 **아니라면** 서버는 스트림에 JSON-RPC *응답*을 보내서는 안 됩니다(**MUST NOT**).
    - 서버는 언제든지 SSE 스트림을 닫을 수 있습니다(**MAY**).
    - 서버가 *스트림*을 종료하지 않고 *연결*을 닫는다면, POST 요청에 대해 설명한 것과 같은 폴링 동작을 따르는 것이 좋습니다(**SHOULD**). 즉 `retry` 필드를 보내고 클라이언트가 재연결할 수 있게 합니다.
    - 클라이언트는 언제든지 SSE 스트림을 닫을 수 있습니다(**MAY**).

### 여러 연결

1. 클라이언트는 여러 SSE 스트림에 동시에 연결된 상태를 유지할 수 있습니다(**MAY**).
2. 서버는 각 JSON-RPC 메시지를 반드시 연결된 스트림 중 하나에만 보내야 합니다(**MUST**). 즉, 여러 스트림에 같은 메시지를 브로드캐스트해서는 안 됩니다(**MUST NOT**).
    - 스트림을 [재개할 수 있게](#resumability-and-redelivery) 만들어 메시지 손실 위험을 완화할 수 있습니다(**MAY**).

### 재개 가능성과 재전송

끊어진 연결의 재개와, 그러지 않으면 손실될 수 있는 메시지의 재전송을 지원하기 위해 다음을 따릅니다.

1. 서버는 [SSE 표준](https://html.spec.whatwg.org/multipage/server-sent-events.html#event-stream-interpretation)에 설명된 대로 SSE 이벤트에 `id` 필드를 첨부할 수 있습니다(**MAY**).
    - ID가 있으면 해당 [세션](#session-management) 안의 모든 스트림에서, 세션 관리를 사용하지 않으면 해당 클라이언트와의 모든 스트림에서 반드시 전역적으로 고유해야 합니다(**MUST**).
    - 이벤트 ID는 원래 스트림을 식별하기에 충분한 정보를 인코딩해, 서버가 `Last-Event-ID`를 올바른 스트림과 연관시킬 수 있게 하는 것이 좋습니다(**SHOULD**).
2. (네트워크 장애 때문이든 서버가 시작한 종료 때문이든) 연결 해제 뒤 재개하려는 클라이언트는 MCP 엔드포인트에 HTTP GET을 보내고, 마지막으로 받은 이벤트 ID를 나타내는 [`Last-Event-ID`](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header) 헤더를 포함하는 것이 좋습니다(**SHOULD**).
    - 서버는 이 헤더를 사용해 마지막 이벤트 ID 이후에 전송되었을 메시지를 *연결이 끊어진 스트림에서* 다시 재생하고, 그 지점부터 스트림을 재개할 수 있습니다(**MAY**).
    - 서버는 다른 스트림에서 전달되었을 메시지를 다시 재생해서는 안 됩니다(**MUST NOT**).
    - 이 메커니즘은 원래 스트림이 시작된 방법(POST 또는 GET)과 관계없이 적용됩니다. 재개는 항상 `Last-Event-ID`가 있는 HTTP GET으로 이루어집니다.

즉, 이러한 이벤트 ID는 해당 특정 스트림 안에서 커서 역할을 하도록 서버가 *스트림별로* 할당하는 것이 좋습니다.

### 세션 관리

MCP "세션"은 [초기화 단계](lifecycle.md)로 시작하는, 클라이언트와 서버 사이의 논리적으로 관련된 상호작용으로 이루어집니다. 상태를 유지하는 세션을 설정하려는 서버를 지원하기 위해 다음을 따릅니다.

1. Streamable HTTP 트랜스포트를 사용하는 서버는 초기화 시점에 `InitializeResult`가 담긴 HTTP 응답의 `MCP-Session-Id` 헤더에 세션 ID를 포함해 세션 ID를 할당할 수 있습니다(**MAY**).
    - 세션 ID는 전역적으로 고유하고 암호학적으로 안전한 것이 좋습니다(**SHOULD**)(예: 안전하게 생성된 UUID, JWT, 암호학적 해시).
    - 세션 ID는 반드시 표시 가능한 ASCII 문자(0x21부터 0x7E까지)만 포함해야 합니다(**MUST**).
    - 클라이언트는 세션 ID를 반드시 안전한 방식으로 처리해야 합니다(**MUST**). 자세한 내용은 [세션 하이재킹 완화](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices#session-hijacking)를 참고하세요.
2. 초기화 중에 서버가 `MCP-Session-Id`를 반환하면, Streamable HTTP 트랜스포트를 사용하는 클라이언트는 이후의 모든 HTTP 요청에서 `MCP-Session-Id` 헤더에 이를 반드시 포함해야 합니다(**MUST**).
    - 세션 ID가 필요한 서버는 `MCP-Session-Id` 헤더가 없는 요청(초기화 제외)에 HTTP 400 Bad Request로 응답하는 것이 좋습니다(**SHOULD**).
3. 서버는 언제든지 세션을 종료할 수 있으며(**MAY**), 그 뒤에는 해당 세션 ID가 있는 요청에 반드시 HTTP 404 Not Found로 응답해야 합니다(**MUST**).
4. 클라이언트가 `MCP-Session-Id`가 있는 요청에 대한 응답으로 HTTP 404를 받으면, 세션 ID를 첨부하지 않은 새 `InitializeRequest`를 보내 반드시 새 세션을 시작해야 합니다(**MUST**).
5. 특정 세션이 더 이상 필요 없는 클라이언트(예: 사용자가 클라이언트 애플리케이션을 떠나는 경우)는 `MCP-Session-Id` 헤더와 함께 MCP 엔드포인트에 HTTP DELETE를 보내 세션을 명시적으로 종료하는 것이 좋습니다(**SHOULD**).
    - 서버는 이 요청에 HTTP 405 Method Not Allowed로 응답해, 클라이언트가 세션을 종료하는 것을 허용하지 않음을 나타낼 수 있습니다(**MAY**).

### 시퀀스 다이어그램

```mermaid
sequenceDiagram
    participant Client
    participant Server

    note over Client, Server: initialization

    Client->>+Server: POST InitializeRequest
    Server->>-Client: InitializeResponse<br>MCP-Session-Id: 1868a90c...

    Client->>+Server: POST InitializedNotification<br>MCP-Session-Id: 1868a90c...
    Server->>-Client: 202 Accepted

    note over Client, Server: client requests
    Client->>+Server: POST ... request ...<br>MCP-Session-Id: 1868a90c...

    alt single HTTP response
      Server->>Client: ... response ...
    else server opens SSE stream
      loop while connection remains open
          Server-)Client: ... SSE messages from server ...
      end
      Server-)Client: SSE event: ... response ...
    end
    deactivate Server

    note over Client, Server: client notifications/responses
    Client->>+Server: POST ... notification/response ...<br>MCP-Session-Id: 1868a90c...
    Server->>-Client: 202 Accepted

    note over Client, Server: server requests
    Client->>+Server: GET<br>MCP-Session-Id: 1868a90c...
    loop while connection remains open
        Server-)Client: ... SSE messages from server ...
    end
    deactivate Server

```

### 프로토콜 버전 헤더

HTTP를 사용하는 경우 클라이언트는 MCP 서버가 MCP 프로토콜 버전에 따라 응답할 수 있도록, MCP 서버에 대한 이후의 모든 요청에 `MCP-Protocol-Version: <protocol-version>` HTTP 헤더를 반드시 포함해야 합니다(**MUST**).

예: `MCP-Protocol-Version: 2025-11-25`

클라이언트가 보내는 프로토콜 버전은 [초기화 중에 협상된](lifecycle.md#version-negotiation) 버전인 것이 좋습니다(**SHOULD**).

하위 호환성을 위해, 서버가 `MCP-Protocol-Version` 헤더를 받지 *못했고* 버전을 식별할 다른 방법(예: 초기화 중에 협상된 프로토콜 버전에 의존하는 방법)도 없으면, 서버는 프로토콜 버전을 `2025-03-26`으로 가정하는 것이 좋습니다(**SHOULD**).

서버가 유효하지 않거나 지원하지 않는 `MCP-Protocol-Version`이 있는 요청을 받으면 반드시 `400 Bad Request`로 응답해야 합니다(**MUST**).

### 하위 호환성

클라이언트와 서버는 다음과 같이 사용 중단된 [HTTP+SSE 트랜스포트](../../2024-11-05/basic/transports.md#http-with-sse)(프로토콜 버전 2024-11-05)와의 하위 호환성을 유지할 수 있습니다.

이전 클라이언트를 지원하려는 **서버**는 다음을 따르는 것이 좋습니다.

- Streamable HTTP 트랜스포트용으로 정의된 새 "MCP 엔드포인트"와 함께 이전 트랜스포트의 SSE 엔드포인트와 POST 엔드포인트를 모두 계속 호스팅합니다.
    - 이전 POST 엔드포인트와 새 MCP 엔드포인트를 결합할 수도 있지만, 불필요한 복잡성이 생길 수 있습니다.

이전 서버를 지원하려는 **클라이언트**는 다음을 따르는 것이 좋습니다.

1. 이전 트랜스포트를 사용하는 서버나 새 트랜스포트를 사용하는 서버를 가리킬 수 있는 MCP 서버 URL을 사용자에게서 받습니다.
2. 위에 정의된 `Accept` 헤더와 함께 서버 URL에 `InitializeRequest`를 POST하려고 시도합니다.
    - 성공하면 클라이언트는 이 서버가 새 Streamable HTTP 트랜스포트를 지원한다고 가정할 수 있습니다.
    - HTTP 상태 코드 "400 Bad Request", "404 Not Found", "405 Method Not Allowed" 중 하나로 실패하면 다음을 수행합니다.
        - SSE 스트림이 열리고 첫 이벤트로 `endpoint` 이벤트가 반환될 것으로 기대하며 서버 URL에 GET 요청을 보냅니다.
        - `endpoint` 이벤트가 도착하면 클라이언트는 이 서버가 이전 HTTP+SSE 트랜스포트를 실행한다고 가정할 수 있으며, 이후의 모든 통신에 해당 트랜스포트를 사용하는 것이 좋습니다.

## 사용자 정의 트랜스포트

클라이언트와 서버는 특정 요구에 맞게 추가적인 사용자 정의 트랜스포트 메커니즘을 구현할 수 있습니다(**MAY**). 프로토콜은 트랜스포트에 종속되지 않으며, 양방향 메시지 교환을 지원하는 모든 통신 채널에서 구현할 수 있습니다.

사용자 정의 트랜스포트를 지원하기로 선택한 구현자는 MCP가 정의한 JSON-RPC 메시지 형식과 수명 주기 요구 사항을 반드시 유지해야 합니다(**MUST**). 사용자 정의 트랜스포트는 상호 운용성을 돕기 위해 구체적인 연결 설정과 메시지 교환 패턴을 문서화하는 것이 좋습니다(**SHOULD**).
