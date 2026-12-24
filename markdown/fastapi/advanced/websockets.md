<!-- 원문: https://fastapi.tiangolo.com/advanced/websockets/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# WebSockets { #websockets }

여러분은 **FastAPI**에서 [WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)를 사용할 수 있습니다.

## `websockets` 설치 { #install-websockets }

프로젝트에 `websockets`("WebSocket" 프로토콜을 쉽게 사용할 수 있게 해주는 Python 라이브러리)를 추가하세요:

```console
$ uv add websockets

---> 100%
```

## WebSockets 클라이언트 { #websockets-client }

### 프로덕션 환경에서 { #in-production }

여러분의 프로덕션 시스템에서는 React, Vue.js 또는 Angular와 같은 최신 프레임워크로 생성된 프런트엔드를 사용하고 있을 가능성이 높습니다.

그리고 백엔드와 WebSockets을 사용해 통신하려면 아마도 프런트엔드의 유틸리티를 사용할 것입니다.

또는 네이티브 코드로 WebSocket 백엔드와 직접 통신하는 네이티브 모바일 애플리케이션을 가질 수도 있습니다.

혹은 WebSocket 엔드포인트와 통신할 수 있는 다른 방법이 있을 수도 있습니다.

---

하지만 이번 예제에서는 일부 자바스크립트를 포함한 매우 간단한 HTML 문서를 사용하겠습니다. 모든 것을 긴 문자열 안에 넣습니다.

물론, 이는 최적의 방법이 아니며 프로덕션 환경에서는 사용하지 않을 것입니다.

프로덕션 환경에서는 위에서 설명한 옵션 중 하나를 사용할 것입니다.

그러나 이는 WebSockets의 서버 측에 집중하고 동작하는 예제를 제공하는 가장 간단한 방법입니다:

```python hl_lines="2 6-38 41-43"
from fastapi import FastAPI, WebSocket
from fastapi.responses import HTMLResponse

app = FastAPI()

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <form action="" onsubmit="sendMessage(event)">
            <input type="text" id="messageText" autocomplete="off"/>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
            </body>
</html>
"""


@app.get("/")
async def get():
    return HTMLResponse(html)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")
```


## `websocket` 생성하기 { #create-a-websocket }

**FastAPI** 애플리케이션에서 `websocket`을 생성합니다:

```python hl_lines="1 46-47"
from fastapi import FastAPI, WebSocket
from fastapi.responses import HTMLResponse

app = FastAPI()

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <form action="" onsubmit="sendMessage(event)">
            <input type="text" id="messageText" autocomplete="off"/>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
            </body>
</html>
"""


@app.get("/")
async def get():
    return HTMLResponse(html)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")
```



!!! note "기술 세부사항"


    `from starlette.websockets import WebSocket`을 사용할 수도 있습니다.

    **FastAPI**는 개발자를 위한 편의를 위해 동일한 `WebSocket`을 직접 제공합니다. 하지만 이는 Starlette에서 가져옵니다.



## 메시지를 대기하고 전송하기 { #await-for-messages-and-send-messages }

WebSocket 경로에서 메시지를 대기(`await`)하고 전송할 수 있습니다.

```python hl_lines="48-52"
from fastapi import FastAPI, WebSocket
from fastapi.responses import HTMLResponse

app = FastAPI()

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <form action="" onsubmit="sendMessage(event)">
            <input type="text" id="messageText" autocomplete="off"/>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
            </body>
</html>
"""


@app.get("/")
async def get():
    return HTMLResponse(html)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")
```


여러분은 이진 데이터, 텍스트, JSON 데이터를 받을 수 있고 전송할 수 있습니다.

## 시도해보기 { #try-it }

코드를 `main.py` 파일에 넣고 애플리케이션을 실행합니다:

```console
$ uv run fastapi dev

INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

브라우저에서 [http://127.0.0.1:8000](http://127.0.0.1:8000)을 여세요.

간단한 페이지가 나타날 것입니다:

<img src="../../../fastapi/img/tutorial/websockets/image01.png.webp">

입력창에 메시지를 입력하고 전송할 수 있습니다:

<img src="../../../fastapi/img/tutorial/websockets/image02.png.webp">

그리고 WebSockets가 포함된 **FastAPI** 애플리케이션이 응답을 돌려줄 것입니다:

<img src="../../../fastapi/img/tutorial/websockets/image03.png.webp">

여러 메시지를 전송(그리고 수신)할 수 있습니다:

<img src="../../../fastapi/img/tutorial/websockets/image04.png.webp">

그리고 모든 메시지는 동일한 WebSocket 연결을 사용합니다.

## `Depends` 및 기타 사용하기 { #using-depends-and-others }

WebSocket 엔드포인트에서 `fastapi`에서 다음을 가져와 사용할 수 있습니다:

* `Depends`
* `Security`
* `Cookie`
* `Header`
* `Path`
* `Query`

이들은 다른 FastAPI 엔드포인트/*경로 처리*와 동일하게 동작합니다:

```python hl_lines="68-69 82"
from typing import Annotated

from fastapi import (
    Cookie,
    Depends,
    FastAPI,
    Query,
    WebSocket,
    WebSocketException,
    status,
)
from fastapi.responses import HTMLResponse

app = FastAPI()

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <form action="" onsubmit="sendMessage(event)">
            <label>Item ID: <input type="text" id="itemId" autocomplete="off" value="foo"/></label>
            <label>Token: <input type="text" id="token" autocomplete="off" value="some-key-token"/></label>
            <button onclick="connect(event)">Connect</button>
            <hr>
            <label>Message: <input type="text" id="messageText" autocomplete="off"/></label>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
            </body>
</html>
"""


@app.get("/")
async def get():
    return HTMLResponse(html)


async def get_cookie_or_token(
    websocket: WebSocket,
    session: Annotated[str | None, Cookie()] = None,
    token: Annotated[str | None, Query()] = None,
):
    if session is None and token is None:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)
    return session or token


@app.websocket("/items/{item_id}/ws")
async def websocket_endpoint(
    *,
    websocket: WebSocket,
    item_id: str,
    q: int | None = None,
    cookie_or_token: Annotated[str, Depends(get_cookie_or_token)],
):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(
            f"Session cookie or query token value is: {cookie_or_token}"
        )
        if q is not None:
            await websocket.send_text(f"Query parameter q is: {q}")
        await websocket.send_text(f"Message text was: {data}, for item ID: {item_id}")
```


??? note "🤓 다른 버전 및 변형"



    === "non-Annotated"



        !!! tip


            가능하면 `Annotated` 버전을 사용하세요.



        ```python
        from fastapi import (
            Cookie,
            Depends,
            FastAPI,
            Query,
            WebSocket,
            WebSocketException,
            status,
        )
        from fastapi.responses import HTMLResponse

        app = FastAPI()

        html = """
        <!DOCTYPE html>
        <html>
            <head>
                <title>Chat</title>
            </head>
            <body>
                <h1>WebSocket Chat</h1>
                <form action="" onsubmit="sendMessage(event)">
                    <label>Item ID: <input type="text" id="itemId" autocomplete="off" value="foo"/></label>
                    <label>Token: <input type="text" id="token" autocomplete="off" value="some-key-token"/></label>
                    <button onclick="connect(event)">Connect</button>
                    <hr>
                    <label>Message: <input type="text" id="messageText" autocomplete="off"/></label>
                    <button>Send</button>
                </form>
                <ul id='messages'>
                </ul>
                    </body>
        </html>
        """


        @app.get("/")
        async def get():
            return HTMLResponse(html)


        async def get_cookie_or_token(
            websocket: WebSocket,
            session: str | None = Cookie(default=None),
            token: str | None = Query(default=None),
        ):
            if session is None and token is None:
                raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)
            return session or token


        @app.websocket("/items/{item_id}/ws")
        async def websocket_endpoint(
            websocket: WebSocket,
            item_id: str,
            q: int | None = None,
            cookie_or_token: str = Depends(get_cookie_or_token),
        ):
            await websocket.accept()
            while True:
                data = await websocket.receive_text()
                await websocket.send_text(
                    f"Session cookie or query token value is: {cookie_or_token}"
                )
                if q is not None:
                    await websocket.send_text(f"Query parameter q is: {q}")
                await websocket.send_text(f"Message text was: {data}, for item ID: {item_id}")
        ```






!!! note "참고"


    WebSocket이기 때문에 `HTTPException`을 발생시키는 것은 적절하지 않습니다. 대신 `WebSocketException`을 발생시킵니다.

    명세서에 정의된 [유효한 코드](https://tools.ietf.org/html/rfc6455#section-7.4.1)를 사용하여 종료 코드를 설정할 수 있습니다.



### 종속성을 가진 WebSockets 시도해보기 { #try-the-websockets-with-dependencies }

애플리케이션을 실행합니다:

```console
$ uv run fastapi dev

INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

브라우저에서 [http://127.0.0.1:8000](http://127.0.0.1:8000)을 여세요.

여기에서 다음을 설정할 수 있습니다:

* 경로에 사용된 "Item ID".
* 쿼리 매개변수로 사용된 "Token".


!!! tip "팁"


    쿼리 `token`은 종속성에 의해 처리됩니다.



이렇게 하면 WebSocket에 연결하고 메시지를 전송 및 수신할 수 있습니다:

<img src="../../../fastapi/img/tutorial/websockets/image05.png.webp">

## 연결 해제 및 다중 클라이언트 처리 { #handling-disconnections-and-multiple-clients }

WebSocket 연결이 닫히면, `await websocket.receive_text()`가 `WebSocketDisconnect` 예외를 발생시킵니다. 그러면 이 예제처럼 이를 잡아 처리할 수 있습니다.

```python hl_lines="79-81"
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse

app = FastAPI()

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <h2>Your ID: <span id="ws-id"></span></h2>
        <form action="" onsubmit="sendMessage(event)">
            <input type="text" id="messageText" autocomplete="off"/>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
            </body>
</html>
"""


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)


manager = ConnectionManager()


@app.get("/")
async def get():
    return HTMLResponse(html)


@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: int):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.send_personal_message(f"You wrote: {data}", websocket)
            await manager.broadcast(f"Client #{client_id} says: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"Client #{client_id} left the chat")
```


테스트해보기:

* 여러 브라우저 탭에서 앱을 엽니다.
* 각 탭에서 메시지를 작성합니다.
* 그런 다음 탭 중 하나를 닫아보세요.

`WebSocketDisconnect` 예외가 발생하며, 다른 모든 클라이언트가 다음과 같은 메시지를 수신합니다:

```
Client #1596980209979 left the chat
```


!!! tip "팁"


    위 앱은 여러 WebSocket 연결에 메시지를 처리하고 브로드캐스트하는 방법을 보여주는 최소한의 간단한 예제입니다.

    하지만 모든 것을 메모리의 단일 리스트로 처리하므로, 프로세스가 실행 중인 동안만 동작하며 단일 프로세스에서만 작동한다는 점을 기억하세요.

    FastAPI와 쉽게 통합할 수 있으면서 더 견고하고 Redis, PostgreSQL 등을 지원하는 도구가 필요하다면, [encode/broadcaster](https://github.com/encode/broadcaster)를 확인하세요.



## 추가 정보 { #more-info }

다음 옵션에 대해 더 알아보려면 Starlette의 문서를 확인하세요:

* [`WebSocket` 클래스](https://starlette.dev/websockets/).
* [클래스 기반 WebSocket 처리](https://starlette.dev/endpoints/#websocketendpoint).
