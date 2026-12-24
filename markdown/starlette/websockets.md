<!-- 원문: https://starlette.dev/websockets/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 HTTP 요청과 비슷한 역할을 하지만 웹소켓에서 데이터를
주고받을 수 있게 해 주는 `WebSocket` 클래스가 있습니다.

### WebSocket

시그니처: `WebSocket(scope, receive, send)`

```python
from starlette.websockets import WebSocket


async def app(scope, receive, send):
    websocket = WebSocket(scope=scope, receive=receive, send=send)
    await websocket.accept()
    await websocket.send_text('Hello, world!')
    await websocket.close()
```

웹소켓은 매핑 인터페이스를 제공하므로 `scope`와 같은 방식으로
사용할 수 있습니다.

예를 들어 `websocket['path']`는 ASGI 경로를 반환합니다.

#### URL

웹소켓 URL은 `websocket.url`로 접근합니다.

이 프로퍼티는 실제로 `str`의 하위 클래스이며, URL에서 파싱할 수 있는
모든 구성 요소도 함께 제공합니다.

예: `websocket.url.path`, `websocket.url.port`, `websocket.url.scheme`.

#### 헤더

헤더는 대소문자를 구분하지 않는 불변 멀티 딕셔너리로 제공됩니다.

예: `websocket.headers['sec-websocket-version']`

#### 쿼리 매개변수

쿼리 매개변수는 불변 멀티 딕셔너리로 제공됩니다.

예: `websocket.query_params['search']`

#### 경로 매개변수

라우터의 경로 매개변수는 딕셔너리 인터페이스로 제공됩니다.

예: `websocket.path_params['username']`

### 연결 수락

* `await websocket.accept(subprotocol=None, headers=None)`

### 데이터 보내기

* `await websocket.send_text(data)`
* `await websocket.send_bytes(data)`
* `await websocket.send_json(data)`

0.10.0 버전부터 JSON 메시지는 기본적으로 텍스트 데이터 프레임으로 전송됩니다.
바이너리 데이터 프레임으로 JSON을 보내려면 `websocket.send_json(data, mode="binary")`를 사용하세요.

### 데이터 받기

* `await websocket.receive_text()`
* `await websocket.receive_bytes()`
* `await websocket.receive_json()`

`starlette.websockets.WebSocketDisconnect()`를 발생시킬 수 있습니다.

0.10.0 버전부터 JSON 메시지는 기본적으로 텍스트 데이터 프레임으로 수신됩니다.
바이너리 데이터 프레임으로 JSON을 받으려면 `websocket.receive_json(mode="binary")`를 사용하세요.

### 데이터 순회

* `websocket.iter_text()`
* `websocket.iter_bytes()`
* `websocket.iter_json()`

`receive_text`, `receive_bytes`, `receive_json`과 비슷하지만
비동기 이터레이터를 반환합니다.

```python hl_lines="7-8"
from starlette.websockets import WebSocket


async def app(scope, receive, send):
    websocket = WebSocket(scope=scope, receive=receive, send=send)
    await websocket.accept()
    async for message in websocket.iter_text():
        await websocket.send_text(f"Message text was: {message}")
    await websocket.close()
```

`starlette.websockets.WebSocketDisconnect`가 발생하면 이터레이터가 종료됩니다.

### 연결 닫기

* `await websocket.close(code=1000, reason=None)`

### 메시지 보내고 받기

원시 ASGI 메시지를 보내거나 받아야 한다면 원시 `send`와 `receive` 콜러블을
사용하는 대신 `websocket.send()`와 `websocket.receive()`를
사용해야 합니다. 이렇게 하면 웹소켓의 상태가 올바르게
갱신됩니다.

* `await websocket.send(message)`
* `await websocket.receive()`

### 거부 응답 보내기

`websocket.accept()`를 호출하기 전에 `websocket.close()`를 호출하면
서버가 자동으로 클라이언트에 HTTP 403 오류를 보냅니다.

다른 오류 응답을 보내고 싶다면 `websocket.send_denial_response()`
메서드를 사용할 수 있습니다. 이 메서드는 응답을 보낸 다음
연결을 닫습니다.

* `await websocket.send_denial_response(response)`

이를 위해서는 ASGI 서버가 WebSocket Denial Response 확장을
지원해야 합니다. 지원하지 않으면 `RuntimeError`가 발생합니다.

`Starlette` 환경에서는 `HTTPException`을 사용해서도 같은 결과를 얻을 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.exceptions import HTTPException
from starlette.routing import WebSocketRoute
from starlette.websockets import WebSocket


def is_authorized(subprotocols: list[str]):
    if len(subprotocols) != 2:
        return False
    if subprotocols[0] != "Authorization":
        return False
    # Here we are hard coding the token, in a real application you would validate the token
    # against a database or an external service.
    if subprotocols[1] != "token":
        return False
    return True


async def websocket_endpoint(websocket: WebSocket):
    subprotocols = websocket.scope["subprotocols"]
    if not is_authorized(subprotocols):
        raise HTTPException(status_code=401, detail="Unauthorized")
    await websocket.accept("Authorization")
    await websocket.send_text("Hello, world!")
    await websocket.close()


app = Starlette(debug=True, routes=[WebSocketRoute("/ws", websocket_endpoint)])
```

<!-- Test the above with `npx wscat -c ws://localhost:8000/ws -s Authorization -s token` -->
