<!-- 원문: https://modelcontextprotocol.io/specification/2024-11-05/basic/transports | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 트랜스포트

MCP는 현재 클라이언트-서버 통신을 위한 두 가지 표준 트랜스포트 메커니즘을 정의합니다.

1. [stdio](#stdio): 표준 입력과 표준 출력을 통한 통신
2. [Server-Sent Events를 사용하는 HTTP](#http-with-sse)(SSE)

클라이언트는 가능하면 항상 stdio를 지원하는 것이 좋습니다(**SHOULD**).

클라이언트와 서버가 플러그인 방식으로 [사용자 정의 트랜스포트](#custom-transports)를 구현할 수도 있습니다.

## stdio

**stdio** 트랜스포트에서는 다음과 같습니다.

- 클라이언트가 MCP 서버를 서브프로세스로 실행합니다.
- 서버는 표준 입력(`stdin`)으로 JSON-RPC 메시지를 받고 표준 출력(`stdout`)에 응답을 씁니다.
- 메시지는 줄바꿈으로 구분되며, 메시지 안에 줄바꿈이 포함되어서는 안 됩니다(**MUST NOT**).
- 서버는 로깅 목적으로 표준 오류(`stderr`)에 UTF-8 문자열을 쓸 수 있습니다(**MAY**). 클라이언트는 이 로그를 캡처하거나, 전달하거나, 무시할 수 있습니다(**MAY**).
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

## SSE를 사용하는 HTTP

**SSE** 트랜스포트에서 서버는 여러 클라이언트 연결을 처리할 수 있는 독립적인 프로세스로 동작합니다.

#### 보안 경고

SSE를 사용하는 HTTP 트랜스포트를 구현할 때는 다음을 따릅니다.

1. 서버는 DNS 리바인딩 공격을 방지하기 위해 들어오는 모든 연결의 `Origin` 헤더를 반드시 검증해야 합니다(**MUST**)
2. 로컬에서 실행할 때 서버는 모든 네트워크 인터페이스(0.0.0.0)가 아니라 localhost(127.0.0.1)에만 바인딩하는 것이 좋습니다(**SHOULD**)
3. 서버는 모든 연결에 적절한 인증을 구현하는 것이 좋습니다(**SHOULD**)

이러한 보호 조치가 없으면 공격자가 DNS 리바인딩을 사용해 원격 웹사이트에서 로컬 MCP 서버와 상호작용할 수 있습니다.

서버는 반드시 두 개의 엔드포인트를 제공해야 합니다(**MUST**).

1. 클라이언트가 연결을 설정하고 서버에서 메시지를 받기 위한 SSE 엔드포인트
2. 클라이언트가 서버에 메시지를 보내기 위한 일반 HTTP POST 엔드포인트

클라이언트가 연결하면 서버는 클라이언트가 메시지를 보내는 데 사용할 URI가 담긴 `endpoint` 이벤트를 반드시 보내야 합니다(**MUST**). 이후의 모든 클라이언트 메시지는 반드시 이 엔드포인트에 대한 HTTP POST 요청으로 보내야 합니다(**MUST**).

서버 메시지는 SSE `message` 이벤트로 전송되며, 메시지 내용은 이벤트 데이터에 JSON으로 인코딩됩니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: Open SSE connection
    Server->>Client: endpoint event
    loop Message Exchange
        Client->>Server: HTTP POST messages
        Server->>Client: SSE message events
    end
    Client->>Server: Close SSE connection
```

## 사용자 정의 트랜스포트

클라이언트와 서버는 특정 요구에 맞게 추가적인 사용자 정의 트랜스포트 메커니즘을 구현할 수 있습니다(**MAY**). 프로토콜은 트랜스포트에 종속되지 않으며, 양방향 메시지 교환을 지원하는 모든 통신 채널에서 구현할 수 있습니다.

사용자 정의 트랜스포트를 지원하기로 선택한 구현자는 MCP가 정의한 JSON-RPC 메시지 형식과 수명 주기 요구 사항을 반드시 유지해야 합니다(**MUST**). 사용자 정의 트랜스포트는 상호 운용성을 돕기 위해 구체적인 연결 설정과 메시지 교환 패턴을 문서화하는 것이 좋습니다(**SHOULD**).
