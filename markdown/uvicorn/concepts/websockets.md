<!-- 원문: https://uvicorn.dev/concepts/websockets/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

**Uvicorn**은 [RFC 6455](https://datatracker.ietf.org/doc/html/rfc6455)에 정의된 웹소켓 프로토콜을 지원합니다.

## 업그레이드 과정

웹소켓 프로토콜은 HTTP 연결로 시작한 뒤 핸드셰이크 과정을 거쳐 웹소켓 연결로 "업그레이드"됩니다. 동작 방식은 다음과 같습니다:

```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant ASGI App

    Note over Client,ASGI App: WebSocket Handshake Process

    Client->>Server: HTTP GET Request
    Note right of Client: Headers:<br/>Upgrade: websocket<br/>Connection: Upgrade<br/>Sec-WebSocket-Key: [key]<br/>Sec-WebSocket-Version: 13

    Server->>ASGI App: websocket.connect event
    Note right of Server: Scope type: "websocket"

    alt Connection Accepted
        ASGI App->>Server: {"type": "websocket.accept"}
        Server->>Client: HTTP 101 Switching Protocols
        Note right of Server: Headers:<br/>Upgrade: websocket<br/>Connection: Upgrade<br/>Sec-WebSocket-Accept: [hash]

        Note over Client,ASGI App: WebSocket Connection Established

        loop Message Exchange
            Client->>Server: WebSocket Frame
            Server->>ASGI App: websocket.receive event
            ASGI App->>Server: {"type": "websocket.send", "text": "..."}
            Server->>Client: WebSocket Frame
        end

        alt Client Closes
            Client->>Server: Close Frame
            Server->>ASGI App: websocket.disconnect event
        else Server Closes
            ASGI App->>Server: {"type": "websocket.close"}
            Server->>Client: Close Frame
        end

    else Connection Rejected
        ASGI App->>Server: {"type": "websocket.http.response.start", "status": 403}
        Server->>Client: HTTP 403 Forbidden
    end
```

1. **최초 HTTP 요청**: 클라이언트는 웹소켓으로 업그레이드하고 싶다는 것을 나타내는 특별한 헤더와 함께 일반 HTTP GET 요청을 보냅니다:
    - `Upgrade: websocket`
    - `Connection: Upgrade`
    - `Sec-WebSocket-Key`: base64로 인코딩된 무작위 키
    - `Sec-WebSocket-Version: 13`

2. **서버 처리**: Uvicorn은 요청을 받아 웹소켓 스코프를 만들고 ASGI 애플리케이션에 `websocket.connect` 이벤트를 보냅니다.

3. **애플리케이션의 결정**: ASGI 앱은 인증, 권한 부여 또는 다른 로직에 따라 연결을 수락할지 거부할지 결정합니다.

4. **핸드셰이크 완료**: 수락하면 서버는 HTTP 101 상태와 계산된 `Sec-WebSocket-Accept` 헤더로 응답합니다.

5. **전이중 통신**: 업그레이드가 끝나면 클라이언트와 서버 모두 웹소켓 프레임을 사용해 언제든지 메시지를 보낼 수 있습니다.

6. **연결 종료**: 어느 쪽이든 종료 프레임으로 연결 닫기를 시작할 수 있습니다.

## ASGI 웹소켓 이벤트

**Uvicorn**은 웹소켓 프로토콜 메시지를 ASGI 이벤트로 변환합니다:

- `websocket.connect`: 클라이언트가 웹소켓 업그레이드를 요청할 때 전송됩니다
- `websocket.receive`: 클라이언트에서 메시지를 받을 때 전송됩니다
- `websocket.disconnect`: 연결이 닫힐 때 전송됩니다

ASGI 앱은 다음으로 응답할 수 있습니다:

- `websocket.accept`: 선택적인 하위 프로토콜과 함께 연결 업그레이드를 수락합니다
- `websocket.send`: 클라이언트에 메시지를 보냅니다
- `websocket.close`: 선택적인 상태 코드와 함께 연결을 닫습니다

자세한 내용은 [ASGI 문서](https://asgi.readthedocs.io/en/latest/specs/www.html#websocket)에서 읽을 수 있습니다.

## 프로토콜 구현

**Uvicorn**에는 웹소켓 프로토콜 구현이 세 가지 있습니다.

### WSProto 프로토콜

가장 먼저 구현된 것입니다. 하부에서 [`wsproto`](https://python-hyper.org/projects/wsproto/en/stable/) 패키지를 사용합니다.

`--ws` 옵션을 `wsproto`로 설정해 이 프로토콜을 선택할 수 있습니다.

### WebSocket 프로토콜

이 구현은 [`websockets`](https://websockets.readthedocs.io/) 패키지를 의존성으로 사용합니다.

기본적으로 `websockets`가 설치되어 있으면 Uvicorn은 이 프로토콜을 사용합니다.

### WebSockets SansIO 프로토콜

`websockets`가 이전 프로토콜을 실행하는 데 Uvicorn이 사용하던 API의 사용을 중단했으므로, `websockets` SansIO API를 사용하는 이 새 프로토콜을 만들어야 했습니다.

`--ws` 옵션을 `websockets-sansio`로 설정해 이 프로토콜을 선택할 수 있습니다.

!!! note "참고"
    SansIO 구현은 2025년 6월 Uvicorn 버전 0.35.0에서 릴리스되었습니다.
