<!-- 원문: https://fastapi.tiangolo.com/reference/websockets/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# WebSockets

WebSockets를 정의할 때는 보통 `WebSocket` 타입의 매개변수를 선언하며, 이를 사용하여 클라이언트에서 데이터를 읽고 클라이언트로 데이터를 보낼 수 있습니다.

자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

Starlette가 직접 제공하지만 `fastapi`에서 임포트할 수 있습니다.

```python
from fastapi import WebSocket
```

!!! tip "팁"
    HTTP와 WebSockets 모두와 호환되는 의존성을 정의하려면 `Request`나 `WebSocket` 대신 `HTTPConnection`을 받는 매개변수를 정의할 수 있습니다.

<a id="starlette.websockets.WebSocket"></a>

## `fastapi.WebSocket` {#fastapi.WebSocket}

```python
WebSocket(scope, receive, send)
```

기반 클래스: `HTTPConnection[StateT]`

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L33-L39)의 소스 코드

<a id="starlette.requests.HTTPConnection.scope"></a>

### `scope` {#fastapi.WebSocket.scope}

`instance-attribute`

```python
scope = scope
```

<a id="starlette.requests.HTTPConnection.app"></a>

### `app` {#fastapi.WebSocket.app}

`property`

```python
app
```

<a id="starlette.requests.HTTPConnection.url"></a>

### `url` {#fastapi.WebSocket.url}

`property`

```python
url
```

<a id="starlette.requests.HTTPConnection.base_url"></a>

### `base_url` {#fastapi.WebSocket.base_url}

`property`

```python
base_url
```

<a id="starlette.requests.HTTPConnection.headers"></a>

### `headers` {#fastapi.WebSocket.headers}

`property`

```python
headers
```

<a id="starlette.requests.HTTPConnection.query_params"></a>

### `query_params` {#fastapi.WebSocket.query_params}

`property`

```python
query_params
```

<a id="starlette.requests.HTTPConnection.path_params"></a>

### `path_params` {#fastapi.WebSocket.path_params}

`property`

```python
path_params
```

<a id="starlette.requests.HTTPConnection.cookies"></a>

### `cookies` {#fastapi.WebSocket.cookies}

`property`

```python
cookies
```

<a id="starlette.requests.HTTPConnection.client"></a>

### `client` {#fastapi.WebSocket.client}

`property`

```python
client
```

<a id="starlette.requests.HTTPConnection.state"></a>

### `state` {#fastapi.WebSocket.state}

`property`

```python
state
```

<a id="starlette.websockets.WebSocket.client_state"></a>

### `client_state` {#fastapi.WebSocket.client_state}

`instance-attribute`

```python
client_state = WebSocketState.CONNECTING
```

<a id="starlette.websockets.WebSocket.application_state"></a>

### `application_state` {#fastapi.WebSocket.application_state}

`instance-attribute`

```python
application_state = WebSocketState.CONNECTING
```

<a id="starlette.requests.HTTPConnection.url_for"></a>

### `url_for` {#fastapi.WebSocket.url_for}

```python
url_for(name, /, **path_params)
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L198-L203)의 소스 코드

<a id="starlette.websockets.WebSocket.receive"></a>

### `receive` {#fastapi.WebSocket.receive}

`async`

```python
receive()
```

유효한 상태 전환을 보장하면서 ASGI 웹소켓 메시지를 수신합니다.

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L41-L63)의 소스 코드

<a id="starlette.websockets.WebSocket.send"></a>

### `send` {#fastapi.WebSocket.send}

`async`

```python
send(message)
```

유효한 상태 전환을 보장하면서 ASGI 웹소켓 메시지를 보냅니다.

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L65-L104)의 소스 코드

<a id="starlette.websockets.WebSocket.accept"></a>

### `accept` {#fastapi.WebSocket.accept}

`async`

```python
accept(subprotocol=None, headers=None)
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L106-L116)의 소스 코드

<a id="starlette.websockets.WebSocket.receive_text"></a>

### `receive_text` {#fastapi.WebSocket.receive_text}

`async`

```python
receive_text()
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L122-L127)의 소스 코드

<a id="starlette.websockets.WebSocket.receive_bytes"></a>

### `receive_bytes` {#fastapi.WebSocket.receive_bytes}

`async`

```python
receive_bytes()
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L129-L134)의 소스 코드

<a id="starlette.websockets.WebSocket.receive_json"></a>

### `receive_json` {#fastapi.WebSocket.receive_json}

`async`

```python
receive_json(mode='text')
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L136-L148)의 소스 코드

<a id="starlette.websockets.WebSocket.iter_text"></a>

### `iter_text` {#fastapi.WebSocket.iter_text}

`async`

```python
iter_text()
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L150-L155)의 소스 코드

<a id="starlette.websockets.WebSocket.iter_bytes"></a>

### `iter_bytes` {#fastapi.WebSocket.iter_bytes}

`async`

```python
iter_bytes()
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L157-L162)의 소스 코드

<a id="starlette.websockets.WebSocket.iter_json"></a>

### `iter_json` {#fastapi.WebSocket.iter_json}

`async`

```python
iter_json()
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L164-L169)의 소스 코드

<a id="starlette.websockets.WebSocket.send_text"></a>

### `send_text` {#fastapi.WebSocket.send_text}

`async`

```python
send_text(data)
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L171-L172)의 소스 코드

<a id="starlette.websockets.WebSocket.send_bytes"></a>

### `send_bytes` {#fastapi.WebSocket.send_bytes}

`async`

```python
send_bytes(data)
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L174-L175)의 소스 코드

<a id="starlette.websockets.WebSocket.send_json"></a>

### `send_json` {#fastapi.WebSocket.send_json}

`async`

```python
send_json(data, mode='text')
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L177-L184)의 소스 코드

<a id="starlette.websockets.WebSocket.close"></a>

### `close` {#fastapi.WebSocket.close}

`async`

```python
close(code=1000, reason=None)
```

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L186-L187)의 소스 코드

## WebSockets - 추가 클래스

WebSockets를 처리하기 위한 추가 클래스입니다.

Starlette가 직접 제공하지만 `fastapi`에서 임포트할 수 있습니다.

```python
from fastapi.websockets import WebSocketDisconnect, WebSocketState
```

<a id="starlette.websockets.WebSocketDisconnect"></a>

## `fastapi.websockets.WebSocketDisconnect` {#fastapi.websockets.WebSocketDisconnect}

```python
WebSocketDisconnect(code=1000, reason=None)
```

기반 클래스: `Exception`

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L21-L23)의 소스 코드

<a id="starlette.websockets.WebSocketDisconnect.code"></a>

### `code` {#fastapi.websockets.WebSocketDisconnect.code}

`instance-attribute`

```python
code = code
```

<a id="starlette.websockets.WebSocketDisconnect.reason"></a>

### `reason` {#fastapi.websockets.WebSocketDisconnect.reason}

`instance-attribute`

```python
reason = reason or ''
```

클라이언트 연결이 끊어지면 `WebSocketDisconnect` 예외가 발생하며, 이를 잡을 수 있습니다.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import WebSocketDisconnect
```

자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/#handling-disconnections-and-multiple-clients)를 참고하세요.

<a id="starlette.websockets.WebSocketState"></a>

## `fastapi.websockets.WebSocketState` {#fastapi.websockets.WebSocketState}

기반 클래스: `enum.Enum`

[`starlette/websockets.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/websockets.py#L13-L17)의 소스 코드

<a id="starlette.websockets.WebSocketState.CONNECTING"></a>

### `CONNECTING` {#fastapi.websockets.WebSocketState.CONNECTING}

`class-attribute` `instance-attribute`

```python
CONNECTING = 0
```

<a id="starlette.websockets.WebSocketState.CONNECTED"></a>

### `CONNECTED` {#fastapi.websockets.WebSocketState.CONNECTED}

`class-attribute` `instance-attribute`

```python
CONNECTED = 1
```

<a id="starlette.websockets.WebSocketState.DISCONNECTED"></a>

### `DISCONNECTED` {#fastapi.websockets.WebSocketState.DISCONNECTED}

`class-attribute` `instance-attribute`

```python
DISCONNECTED = 2
```

<a id="starlette.websockets.WebSocketState.RESPONSE"></a>

### `RESPONSE` {#fastapi.websockets.WebSocketState.RESPONSE}

`class-attribute` `instance-attribute`

```python
RESPONSE = 3
```

`WebSocketState`는 웹소켓 연결의 가능한 상태를 나타내는 열거형입니다.
