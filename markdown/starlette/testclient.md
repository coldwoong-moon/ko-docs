<!-- 원문: https://starlette.dev/testclient/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


### starlette.testclient.TestClient

```python
TestClient(
    app: ASGIApp,
    base_url: str='http://testserver',
    raise_server_exceptions: bool=True,
    root_path: str='',
    backend: Literal['asyncio', 'trio']='asyncio',
    backend_options: dict[str, Any] | None=None,
    cookies: httpx._types.CookieTypes | None=None,
    headers: dict[str, str] | None=None,
    follow_redirects: bool=True,
    client: tuple[str, int]=('testclient', 50000),
)
```

테스트 클라이언트를 사용하면 `httpx2` 라이브러리로 ASGI 애플리케이션에
요청을 보낼 수 있습니다.

!!! note "참고"
    `TestClient`는 `httpx2`를 기반으로 만들어졌습니다. 일반 `httpx`도 아직 지원되지만
    사용 중단되었으므로, 대신 `httpx2`(`starlette[full]`에 포함)를 설치하세요.

```python
from starlette.responses import HTMLResponse
from starlette.testclient import TestClient


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = HTMLResponse('<html><body>Hello, world!</body></html>')
    await response(scope, receive, send)


def test_app():
    client = TestClient(app)
    response = client.get('/')
    assert response.status_code == 200
```

테스트 클라이언트는 다른 `httpx2` 세션과 동일한 인터페이스를 제공합니다.
특히 요청을 보내는 호출은 어웨이터블이 아니라 표준 함수 호출이라는 점에
유의하세요.

인증, 세션 쿠키 처리, 파일 업로드 등 `httpx2`의 모든 표준 API를
사용할 수 있습니다.

예를 들어 TestClient에 헤더를 설정하려면 다음과 같이 합니다.

```python
client = TestClient(app)

# Set headers on the client for future requests
client.headers = {"Authorization": "..."}
response = client.get("/")

# Set headers for each request separately
response = client.get("/", headers={"Authorization": "..."})
```

또 TestClient로 파일을 보내려면 다음과 같이 합니다.

```python
client = TestClient(app)

# Send a single file
with open("example.txt", "rb") as f:
    response = client.post("/form", files={"file": f})

# Send multiple files
with open("example.txt", "rb") as f1:
    with open("example.png", "rb") as f2:
        files = {"file1": f1, "file2": ("filename", f2, "image/png")}
        response = client.post("/form", files=files)
```

자세한 내용은 `httpx2` [문서](https://pydantic.dev/docs/httpx2/advanced/clients/)에서 확인할 수 있습니다.

기본적으로 `TestClient`는 애플리케이션에서 발생하는 모든 예외를 발생시킵니다.
경우에 따라서는 클라이언트가 서버 예외를 발생시키게 하는 대신 500 오류 응답의
내용을 테스트하고 싶을 수 있습니다. 이 경우에는
`client = TestClient(app, raise_server_exceptions=False)`를 사용해야 합니다.

!!! note

    `TestClient`가 `lifespan` 핸들러를 실행하게 하려면
    `TestClient`를 컨텍스트 매니저로 사용해야 합니다. `TestClient`를
    인스턴스화하는 시점에는 실행되지 않습니다. 자세한 내용은
    [여기](lifespan.md#running-lifespan-in-tests)에서 확인할 수 있습니다.

### HTTP 트레일러

`TestClient`는 ASGI HTTP 트레일러 확장을 지원합니다. 요청이 완료된 다음
`response.extensions["http.response.trailers"]`에서 트레일러 필드를 읽으세요.

```python
from starlette.testclient import TestClient
from starlette.types import Receive, Scope, Send


async def app(scope: Scope, receive: Receive, send: Send) -> None:
    await send({
        "type": "http.response.start", "status": 200,
        "headers": [(b"trailer", b"x-result")], "trailers": True,
    })
    await send({"type": "http.response.body", "body": b"hello"})
    await send({"type": "http.response.trailers", "headers": [(b"x-result", b"complete")]})


def test_trailers() -> None:
    response = TestClient(app).get("/", headers={"TE": "trailers"})
    assert response.content == b"hello"
    assert response.extensions["http.response.trailers"] == [(b"x-result", b"complete")]
```

이 확장에는 원시 바이트 쌍의 리스트가 담깁니다. 여러 트레일러 메시지에 걸쳐 필드 순서와
중복을 보존합니다. 트레일러는 `response.headers`와 분리되어 유지됩니다.
트레일러를 선언하지 않은 응답의 결과에는 트레일러 확장이 없습니다.

`raise_server_exceptions=True`이면 트레일러 순서가 유효하지 않거나 마지막 트레일러 없이 반환할 때
어서션 오류가 발생합니다. `raise_server_exceptions=False`이면 결과에는
애플리케이션이 실패하거나 반환하기 전에 받은 트레일러만 담깁니다.

테스트 트랜스포트는 `TE` 협상과 관계없이 ASGI 트레일러를 수집합니다. HTTP/2 프레이밍이나
요청과 응답의 동시 스트리밍은 흉내 내지 않습니다. 이러한 전송 동작을 검증하려면
실제 서버와 클라이언트를 사용하세요.

### 디버그 정보

`TestClient`는 ASGI [`http.response.debug`](https://asgi.readthedocs.io/en/latest/extensions.html#debug)
확장을 지원합니다. 애플리케이션이 보낸 `info` 딕셔너리는
`response.extensions["http.response.debug"]`로 제공되며, 이를 통해 사용자 정의 응답 클래스가
테스트에 추가 디버그 정보를 제공할 수 있습니다.

이는 응답 본문에 대해 어서션하려면 본문을 다시 파싱해야 하는 경우에 유용합니다.
행을 CSV 파일로 렌더링하는 응답 클래스를 생각해 보세요. 디버그 확장을 통해 행을 보내면
테스트에서 직렬화된 본문 대신 원본 데이터에 대해 어서션할 수 있습니다.

```python
import csv
import io

from starlette.responses import Response


class CSVResponse(Response):
    media_type = "text/csv"

    def __init__(self, rows):
        self.rows = rows
        buffer = io.StringIO()
        csv.writer(buffer).writerows(rows)
        super().__init__(buffer.getvalue())

    async def __call__(self, scope, receive, send):
        if "http.response.debug" in scope.get("extensions", {}):
            await send({"type": "http.response.debug", "info": {"rows": self.rows}})
        await super().__call__(scope, receive, send)


def test_export():
    client = TestClient(app)
    response = client.get("/export")
    rows = response.extensions["http.response.debug"]["rows"]
    assert rows[0] == ("id", "username", "joined")
    assert len(rows) == 101
```

템플릿 응답은 같은 확장을 사용해 `.template`과 `.context` 응답 어트리뷰트를
제공합니다. [템플릿 응답 테스트](templates.md#testing-template-responses)를 참고하세요.
`info` 딕셔너리는 `template`/`context` 키를 담고 있을 때도 항상
`response.extensions["http.response.debug"]`로 사용할 수 있습니다.

### 클라이언트 주소 변경

기본적으로 TestClient는 클라이언트 호스트를 `"testclient"`로, 포트를 `50000`으로 설정합니다.

`TestClient` 인스턴스의 `client` 어트리뷰트를 설정하여 클라이언트 주소를 변경할 수 있습니다.

```python
client = TestClient(app, client=('localhost', 8000))
```

### 비동기 백엔드 선택

`TestClient`는 `backend`(문자열)와 `backend_options`(딕셔너리) 인수를 받습니다.
이 옵션들은 `anyio.start_blocking_portal()`로 전달됩니다.
허용되는 백엔드 옵션에 대한 자세한 내용은
[anyio 문서](https://anyio.readthedocs.io/en/stable/basics.html#backend-options)를 참고하세요.
기본적으로 `asyncio`를 기본 옵션으로 사용합니다.

`Trio`를 실행하려면 `backend="trio"`를 전달하세요. 예를 들면 다음과 같습니다.

```python
def test_app():
    with TestClient(app, backend="trio") as client:
       ...
```

`uvloop`과 함께 `asyncio`를 실행하려면 `backend_options={"use_uvloop": True}`를 전달하세요. 예를 들면 다음과 같습니다.

```python
def test_app():
    with TestClient(app, backend_options={"use_uvloop": True}) as client:
       ...
```

### 웹소켓 세션 테스트

테스트 클라이언트로 웹소켓 세션도 테스트할 수 있습니다.

초기 핸드셰이크를 구성하는 데 `httpx2` 라이브러리가 사용되므로, http 테스트와
웹소켓 테스트에서 동일한 인증 옵션과 그 밖의 헤더를 사용할 수
있습니다.

```python
from starlette.testclient import TestClient
from starlette.websockets import WebSocket


async def app(scope, receive, send):
    assert scope['type'] == 'websocket'
    websocket = WebSocket(scope, receive=receive, send=send)
    await websocket.accept()
    await websocket.send_text('Hello, world!')
    await websocket.close()


def test_app():
    client = TestClient(app)
    with client.websocket_connect('/') as websocket:
        data = websocket.receive_text()
        assert data == 'Hello, world!'
```

세션의 연산은 어웨이터블이 아니라 표준 함수 호출입니다.

세션은 반드시 컨텍스트가 관리되는 `with` 블록 안에서 사용하는 것이 중요합니다.
그래야 ASGI 애플리케이션이 실행되는 백그라운드 스레드가 제대로 종료되고,
애플리케이션 안에서 발생한 모든 예외가 항상 테스트 클라이언트에서
발생하게 됩니다.

#### 테스트 세션 수립

* `.websocket_connect(url, subprotocols=None, **options)` - `httpx2.get()`과 동일한 인수를 받습니다.

애플리케이션이 웹소켓 연결을 수락하지 않으면 `starlette.websockets.WebSocketDisconnect`를 발생시킬 수 있습니다.

`websocket_connect()`는 반드시 컨텍스트 매니저로(`with` 블록 안에서) 사용해야 합니다.

!!! note "참고"
    `websocket_connect`는 `params` 인수를 지원하지 않습니다. 쿼리 인수를 전달해야 한다면 URL에 직접
    하드코딩하세요.

    ```python
    with client.websocket_connect('/path?foo=bar') as websocket:
        ...
    ```

#### 데이터 보내기

* `.send_text(data)` - 지정한 텍스트를 애플리케이션으로 보냅니다.
* `.send_bytes(data)` - 지정한 바이트를 애플리케이션으로 보냅니다.
* `.send_json(data, mode="text")` - 지정한 데이터를 애플리케이션으로 보냅니다. 바이너리 데이터 프레임으로 JSON을 보내려면 `mode="binary"`를 사용하세요.

#### 데이터 받기

* `.receive_text()` - 애플리케이션이 보낸 텍스트가 들어오기를 기다렸다가 반환합니다.
* `.receive_bytes()` - 애플리케이션이 보낸 바이트 문자열이 들어오기를 기다렸다가 반환합니다.
* `.receive_json(mode="text")` - 애플리케이션이 보낸 json 데이터가 들어오기를 기다렸다가 반환합니다. 바이너리 데이터 프레임으로 JSON을 받으려면 `mode="binary"`를 사용하세요.

`starlette.websockets.WebSocketDisconnect`를 발생시킬 수 있습니다.

#### 연결 닫기

* `.close(code=1000)` - 클라이언트 측에서 웹소켓 연결을 닫습니다.

### 비동기 테스트

애플리케이션 외부에서 비동기 작업을 하고 싶을 때가 있습니다.
예를 들어 앱을 호출한 다음, 기존의 비동기 데이터베이스 클라이언트나 인프라를 사용해
데이터베이스의 상태를 확인하고 싶을 수 있습니다.

이런 상황에서는 `TestClient`를 사용하기가 어렵습니다. `TestClient`는 자체 이벤트 루프를 만드는데, (데이터베이스 연결과 같은)
비동기 리소스는 이벤트 루프 간에 공유할 수 없는 경우가 많기 때문입니다.
이를 우회하는 가장 간단한 방법은 테스트 전체를 비동기로 만들고 [httpx2.AsyncClient]와 같은 비동기 클라이언트를 사용하는 것입니다.

다음은 그러한 테스트의 예입니다.

```python
from httpx2 import AsyncClient, ASGITransport
from starlette.applications import Starlette
from starlette.routing import Route
from starlette.requests import Request
from starlette.responses import PlainTextResponse


def hello(request: Request) -> PlainTextResponse:
    return PlainTextResponse("Hello World!")


app = Starlette(routes=[Route("/", hello)])


# if you're using pytest, you'll need to add an async marker like:
# @pytest.mark.anyio  # using https://github.com/agronholm/anyio
# or install and configure pytest-asyncio (https://github.com/pytest-dev/pytest-asyncio)
async def test_app() -> None:
    # note: you _must_ set `base_url` for relative urls like "/" to work
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        r = await client.get("/")
        assert r.status_code == 200
        assert r.text == "Hello World!"
```

!!! warning "pytest 이벤트 루프 픽스처는 TestClient를 설정하지 않습니다"

    `event_loop` 픽스처를 정의해도 `TestClient`가 그 루프를 사용하게 되지는 않습니다.
    동기 테스트에서는 [lifespan](lifespan.md#lifespan-state)에서 리소스를 생성하고 닫으며,
    [`TestClient`를 컨텍스트 매니저로](lifespan.md#running-lifespan-in-tests) 사용하세요.

[httpx2.AsyncClient]: https://pydantic.dev/docs/httpx2/advanced/transports/#asgi-transport
