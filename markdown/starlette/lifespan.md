<!-- 원문: https://starlette.dev/lifespan/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette 애플리케이션은 애플리케이션이 시작되기 전이나 종료될 때
실행해야 하는 코드를 처리하기 위해 수명 주기(lifespan) 핸들러를
등록할 수 있습니다.

```python
import contextlib

from starlette.applications import Starlette


@contextlib.asynccontextmanager
async def lifespan(app):
    async with some_async_resource():
        print("Run at startup!")
        yield
        print("Run on shutdown!")


routes = [
    ...
]

app = Starlette(routes=routes, lifespan=lifespan)
```

Starlette은 lifespan이 실행될 때까지 들어오는 요청을 처리하기 시작하지 않습니다.

lifespan의 정리 부분은 모든 연결이 닫히고 모든 프로세스 내 백그라운드 작업이
완료되면 실행됩니다.

비동기 작업을 관리하는 데는 [`anyio.create_task_group()`](https://anyio.readthedocs.io/en/stable/tasks.html)
사용을 고려하세요.

## Lifespan 상태

lifespan에는 `state`라는 개념이 있습니다. `state`는 lifespan과 요청 사이에
객체를 공유하는 데 사용할 수 있는 딕셔너리입니다.

```python
import contextlib
from typing import AsyncIterator, TypedDict

import httpx
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import PlainTextResponse
from starlette.routing import Route


class State(TypedDict):
    http_client: httpx.AsyncClient


@contextlib.asynccontextmanager
async def lifespan(app: Starlette) -> AsyncIterator[State]:
    async with httpx.AsyncClient() as client:
        yield {"http_client": client}


async def homepage(request: Request) -> PlainTextResponse:
    client = request.state.http_client
    response = await client.get("https://www.example.com")
    return PlainTextResponse(response.text)


app = Starlette(
    lifespan=lifespan,
    routes=[Route("/", homepage)]
)
```

요청에서 받는 `state`는 lifespan 핸들러에서 받은 상태의 **얕은** 복사본입니다.

## 상태에 접근

상태는 어트리뷰트 방식 또는 딕셔너리 방식 구문으로 접근할 수 있습니다.

딕셔너리 방식 구문은 Starlette 0.52.0(2026년 1월)에서 도입되었습니다. `Request`가 상태 타입에 대한
제네릭이 되었으므로, lifespan 상태를 사용할 때의 타입 안전성을 높이려는
취지였습니다.

```python
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import TypedDict

import httpx
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import PlainTextResponse
from starlette.routing import Route


class State(TypedDict):
    http_client: httpx.AsyncClient


@asynccontextmanager
async def lifespan(app: Starlette) -> AsyncIterator[State]:
    async with httpx.AsyncClient() as client:
        yield {"http_client": client}


async def homepage(request: Request[State]) -> PlainTextResponse:
    client = request.state["http_client"]

    reveal_type(client)  # Revealed type is 'httpx.AsyncClient'

    response = await client.get("https://www.example.com")
    return PlainTextResponse(response.text)

app = Starlette(lifespan=lifespan, routes=[Route("/", homepage)])
```

웹소켓에서도 동작합니다.

```python
async def websocket_endpoint(websocket: WebSocket[State]) -> None:
    await websocket.accept()
    client = websocket.state["http_client"]
    response = await client.get("https://www.example.com")
    await websocket.send_text(response.text)
    await websocket.close()


app = Starlette(lifespan=lifespan, routes=[WebSocketRoute("/ws", websocket_endpoint)])
```

!!! note "참고"
    딕셔너리 방식 대신 어트리뷰트 방식 접근으로 이 기능을 구현하려는 시도가 많았지만,
    호환성을 깨는 변경이 되거나 타이핑상의 제약이 있어 만족스러운 것이
    없었습니다.

    자세한 내용은 다음을 참고하세요.

    - [@Kludex/starlette#issues/3005](https://github.com/Kludex/starlette/issues/3005)
    - [@python/typing#discussions/1457](https://github.com/python/typing/discussions/1457)
    - [@Kludex/starlette#pull/3036](https://github.com/Kludex/starlette/pull/3036)

## 테스트에서 lifespan 실행

lifespan이 호출되도록 하려면 `TestClient`를 컨텍스트 매니저로 사용해야 합니다.

```python
from example import app
from starlette.testclient import TestClient


def test_homepage():
    with TestClient(app) as client:
        # Application's lifespan is called on entering the block.
        response = client.get("/")
        assert response.status_code == 200

    # And the lifespan's teardown is run when exiting the block.
```
