<!-- 원문: https://starlette.dev/applications/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


### starlette.applications.Starlette

```python
Starlette(
    debug: bool=False,
    routes: Sequence[BaseRoute] | None=None,
    middleware: Sequence[Middleware] | None=None,
    exception_handlers: Mapping[Any, ExceptionHandler] | None=None,
    lifespan: Lifespan[AppType] | None=None,
    *,
    max_body_size: int | None=None,
)
```

Starlette 애플리케이션을 생성합니다.

애플리케이션을 초기화합니다.

**매개변수:**

* `debug` - 오류 발생 시 디버그 트레이스백을 반환해야 하는지를 나타내는 불리언.
* `routes` - 들어오는 HTTP 및 웹소켓 요청을 처리할 라우트의 리스트.
* `middleware` - 모든 요청에 대해 실행할 미들웨어의 리스트. starlette 애플리케이션은 항상 두 개의 미들웨어 클래스를 자동으로 포함합니다. `ServerErrorMiddleware`는 전체 스택 어디에서든 발생하는 잡히지 않은 오류를 처리하도록 가장 바깥쪽 미들웨어로 추가됩니다. `ExceptionMiddleware`는 라우팅이나 엔드포인트에서 발생하는 처리된 예외를 다루도록 가장 안쪽 미들웨어로 추가됩니다.
* `exception_handlers` - 정수 상태 코드 또는 예외 클래스 타입을, 예외를 처리하는 콜러블로 연결하는 매핑. 예외 핸들러 콜러블은 `handler(request, exc) -> response` 형태여야 하며, 일반 함수 또는 비동기 함수일 수 있습니다.
* `lifespan` - 시작 및 종료 작업을 수행하는 데 사용할 수 있는 수명 주기 컨텍스트 함수. `on_startup`과 `on_shutdown` 핸들러를 대체하는 새로운 방식입니다. 둘 중 하나만 사용하고, 함께 사용하지 마세요.
* `max_body_size` - HTTP 요청 본문의 최대 총 크기(바이트)이며 음수가 아니어야 합니다. 기본값인 `None`은 요청 본문 크기를 제한하지 않습니다.

Starlette에는 다른 모든 기능을 깔끔하게 하나로 묶어 주는 애플리케이션 클래스
`Starlette`이 있습니다.

```python
from contextlib import asynccontextmanager

from starlette.applications import Starlette
from starlette.responses import PlainTextResponse
from starlette.routing import Route, Mount, WebSocketRoute
from starlette.staticfiles import StaticFiles


def homepage(request):
    return PlainTextResponse('Hello, world!')

def user_me(request):
    username = "John Doe"
    return PlainTextResponse('Hello, %s!' % username)

def user(request):
    username = request.path_params['username']
    return PlainTextResponse('Hello, %s!' % username)

async def websocket_endpoint(websocket):
    await websocket.accept()
    await websocket.send_text('Hello, websocket!')
    await websocket.close()

@asynccontextmanager
async def lifespan(app):
    print('Startup')
    yield
    print('Shutdown')


routes = [
    Route('/', homepage),
    Route('/user/me', user_me),
    Route('/user/{username}', user),
    WebSocketRoute('/ws', websocket_endpoint),
    Mount('/static', StaticFiles(directory="static")),
]

app = Starlette(debug=True, routes=routes, lifespan=lifespan)
```

### 앱 인스턴스에 상태 저장

범용 `app.state` 어트리뷰트를 사용해 애플리케이션 인스턴스에 임의의 추가 상태를
저장할 수 있습니다.

예를 들면 다음과 같습니다.

```python
app.state.ADMIN_EMAIL = 'admin@example.org'
```

### 앱 인스턴스에 접근

`request`를 사용할 수 있는 곳(즉 엔드포인트와 미들웨어)에서는 `request.app`으로 앱에 접근할 수 있습니다.
