<!-- 원문: https://starlette.dev/routing/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

## HTTP 라우팅

Starlette에는 단순하지만 유능한 요청 라우팅 시스템이 있습니다. 라우팅 테이블은
라우트의 리스트로 정의하며, 애플리케이션을 인스턴스화할 때 전달합니다.

```python
from starlette.applications import Starlette
from starlette.responses import PlainTextResponse
from starlette.routing import Route


async def homepage(request):
    return PlainTextResponse("Homepage")

async def about(request):
    return PlainTextResponse("About")


routes = [
    Route("/", endpoint=homepage),
    Route("/about", endpoint=about),
]

app = Starlette(routes=routes)
```

`endpoint` 인수는 다음 중 하나일 수 있습니다.

* 하나의 `request` 인수를 받아 응답을 반환해야 하는
일반 함수 또는 비동기 함수.
* Starlette의 [HTTPEndpoint](endpoints.md#httpendpoint)와 같이 ASGI 인터페이스를 구현하는 클래스.

## 경로 매개변수

경로에는 URI 템플릿 스타일을 사용해 경로 구성 요소를 캡처할 수 있습니다.

```python
Route('/users/{username}', user)
```
기본적으로 경로의 끝이나 다음 `/`까지의 문자를 캡처합니다.

변환기를 사용해 캡처되는 내용을 바꿀 수 있습니다. 사용 가능한 변환기는 다음과 같습니다.

* `str`은 문자열을 반환하며, 기본값입니다.
* `int`는 Python 정수를 반환합니다.
* `float`는 Python 부동소수점 수를 반환합니다.
* `uuid`는 Python `uuid.UUID` 인스턴스를 반환합니다.
* `path`는 추가로 나오는 `/` 문자를 포함하여 경로의 나머지 부분을 반환합니다.

변환기는 다음과 같이 앞에 콜론을 붙여 사용합니다.

```python
Route('/users/{user_id:int}', user)
Route('/floating-point/{number:float}', floating_point)
Route('/uploaded/{rest_of_path:path}', uploaded)
```

정의되어 있지 않은 다른 변환기가 필요하면 직접 만들 수 있습니다.
아래는 `datetime` 변환기를 만들고 등록하는 방법의 예입니다.

```python
from datetime import datetime

from starlette.convertors import Convertor, register_url_convertor


class DateTimeConvertor(Convertor):
    regex = "[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(.[0-9]+)?"

    def convert(self, value: str) -> datetime:
        return datetime.strptime(value, "%Y-%m-%dT%H:%M:%S")

    def to_string(self, value: datetime) -> str:
        return value.strftime("%Y-%m-%dT%H:%M:%S")

register_url_convertor("datetime", DateTimeConvertor())
```

등록한 다음에는 다음과 같이 사용할 수 있습니다.

```python
Route('/history/{date:datetime}', history)
```

경로 매개변수는 요청에서 `request.path_params` 딕셔너리로
제공됩니다.

```python
async def user(request):
    user_id = request.path_params['user_id']
    ...
```

## HTTP 메서드 처리

라우트는 엔드포인트가 어떤 HTTP 메서드를 처리하는지도 지정할 수 있습니다.

```python
Route('/users/{user_id:int}', user, methods=["GET", "POST"])
```

따로 지정하지 않으면 함수 엔드포인트는 기본적으로 `GET` 요청만 받습니다.

## 라우트 하위 마운트

대규모 애플리케이션에서는 공통 경로 접두사를 기준으로 라우팅 테이블의 일부를
분리하고 싶을 수 있습니다.

```python
routes = [
    Route('/', homepage),
    Mount('/users', routes=[
        Route('/', users, methods=['GET', 'POST']),
        Route('/{username}', user),
    ])
]
```

이 방식을 사용하면 라우팅 테이블의 서로 다른 부분을 프로젝트의
서로 다른 부분에서 정의할 수 있습니다.

```python
from myproject import users, auth

routes = [
    Route('/', homepage),
    Mount('/users', routes=users.routes),
    Mount('/auth', routes=auth.routes),
]
```

마운트를 사용해 Starlette 애플리케이션 안에 하위 애플리케이션을
포함할 수도 있습니다. 예를 들면 다음과 같습니다.

```python
# This is a standalone static files server:
app = StaticFiles(directory="static")

# This is a static files server mounted within a Starlette application,
# underneath the "/static" path.
routes = [
    ...
    Mount("/static", app=StaticFiles(directory="static"), name="static")
]

app = Starlette(routes=routes)
```

## URL 역방향 조회

리디렉션 응답을 반환해야 하는 경우처럼 특정 라우트의 URL을 생성할 수 있어야 하는
경우가 자주 있습니다.

* 시그니처: `url_for(name, **path_params) -> URL`

```python
routes = [
    Route("/", homepage, name="homepage")
]

# We can use the following to return a URL...
url = request.url_for("homepage")
```

URL 조회에는 경로 매개변수를 포함할 수 있습니다.

```python
routes = [
    Route("/users/{username}", user, name="user_detail")
]

# We can use the following to return a URL...
url = request.url_for("user_detail", username=...)
```

`Mount`에 `name`이 있으면 하위 마운트의 URL 역방향 조회에는
`{prefix}:{name}` 형식을 사용해야 합니다.

```python
routes = [
    Mount("/users", name="users", routes=[
        Route("/", user, name="user_list"),
        Route("/{username}", user, name="user_detail")
    ])
]

# We can use the following to return URLs...
url = request.url_for("users:user_list")
url = request.url_for("users:user_detail", username=...)
```

마운트된 애플리케이션에는 `path=...` 매개변수를 포함할 수 있습니다.

```python
routes = [
    ...
    Mount("/static", app=StaticFiles(directory="static"), name="static")
]

# We can use the following to return URLs...
url = request.url_for("static", path="/css/base.css")
```

`request` 인스턴스가 없는 경우에는 애플리케이션을 대상으로 역방향 조회를 할 수 있지만,
이 경우에는 URL 경로만 반환됩니다.

```python
url = app.url_path_for("user_detail", username=...)
```

!!! note "`app.url_path_for()`는 `root_path`를 무시합니다"
    애플리케이션은 요청이 도착할 때까지 ASGI `root_path`를 알지 못합니다. 앱이 접두사 아래에서
    제공된다면 대신 `request.url_for(...).path`를 사용하세요.

### 사이트 내부 링크의 경로

`request.url_for()`는 스킴과 호스트가 있는 절대 URL을 반환합니다. 같은 사이트의
다른 페이지로 가는 링크에는 경로만 있으면 됩니다.

```python
from starlette.responses import RedirectResponse


async def login(request):
    return RedirectResponse(request.url_for("user_detail", username="tom").path)
```

경로에는 ASGI `root_path`가 포함되므로, 서버가 `root_path`를 설정하는 한(다음 절 참고) 프록시가
접두사 아래에서 앱을 제공할 때도 올바르게 유지됩니다. 브라우저는 이미 사용한 주소를 기준으로
경로를 해석하므로 스킴과 호스트가 잘못될 수 없습니다.

템플릿에서도 똑같이 동작합니다.

```html
<link href="{{ url_for('static', path='/css/base.css').path }}" rel="stylesheet" />
```

!!! note "`Host` 아래의 라우트에는 전체 URL이 필요합니다"
    [`Host`](#host-based-routing) 안의 라우트는 현재 요청과 다른 호스트에 있을 수 있습니다.
    경로만으로는 잘못된 사이트를 가리키게 되므로 전체 URL을 유지하세요.

### 프록시 뒤에서의 절대 URL

이메일 속 링크, OAuth 콜백, API가 반환하는 URL처럼 절대 URL이어야 하는 경우가 있습니다.
`request.url_for()`는 들어오는 요청으로부터 절대 URL을 만듭니다.

| 부분 | 출처 |
| --- | --- |
| 스킴 | 서버가 설정하는 ASGI `scheme`. |
| 호스트 | `Host` 헤더, 또는 헤더가 없으면 ASGI `server`. |
| 경로 접두사 | ASGI `root_path`. |

리버스 프록시 뒤에서 서버는 클라이언트가 아니라 프록시로부터 오는 연결을 봅니다.
공개 URL을 얻으려면 다음이 모두 필요합니다.

* 스킴이 `https`가 되도록, 서버가 프록시에서 온 `X-Forwarded-Proto` 헤더를
  신뢰해야 합니다. Uvicorn에서는 `--proxy-headers`와 `--forwarded-allow-ips`를 사용하세요.
  [프록시와 전달된 헤더](https://uvicorn.dev/deployment/#proxies-and-forwarded-headers)를 참고하세요.
* 프록시가 원래의 `Host` 헤더를 전달해야 합니다. Uvicorn은 `X-Forwarded-Host`를 읽지 않습니다.
  nginx에서는 `proxy_set_header Host $host;`를 추가하세요.
* 프록시가 접두사 아래에서 앱을 제공하면서 그 접두사를 제거한다면, 서버가 ASGI
  `root_path`를 그 접두사로 설정해야 합니다. Uvicorn에서는 `--root-path /prefix`를 사용하세요.

!!! warning "`Host` 헤더는 클라이언트가 제어합니다"
    누구나 `Host: evil.com`이 담긴 요청을 보낼 수 있고, 그러면 `url_for()`는
    `http://evil.com/...`을 반환합니다. 그 URL이 비밀번호 재설정 이메일이나 리디렉션에 쓰이면
    사용자를 공격자에게 보내게 됩니다. 절대 URL을 만들 때는 항상
    [`TrustedHostMiddleware`](middleware.md#trustedhostmiddleware)로 알 수 없는 호스트를
    거부하세요. 기본값은 모든 호스트를 허용하므로 `allowed_hosts`에 여러분의 도메인을
    나열하세요.

공개 주소가 고정되어 있다면 `Host` 헤더를 사용하지 않고 직접 설정할 수 있습니다.

```python
async def auth(request):
    callback = request.url_for("auth_callback").replace(scheme="https", netloc="example.com")
    ...
```

## 호스트 기반 라우팅

같은 경로에 대해 `Host` 헤더에 따라 서로 다른 라우트를 사용하고 싶은 경우입니다.

매칭할 때 `Host` 헤더에서 포트는 제거된다는 점에 유의하세요.
예를 들어 `Host (host='example.org:3600', ...)`는 `Host` 헤더에
`3600`이 아닌 포트가 있거나 포트가 없더라도
(`example.org:5600`, `example.org`) 처리됩니다.
따라서 `url_for`에서 사용하기 위해 포트가 필요하다면 지정해도 됩니다.

호스트 기반 라우트를 애플리케이션에 연결하는 방법은 여러 가지입니다.

```python
site = Router(routes=[...])  # Add your `Route` entries here.
api = Router(routes=[...])  # Add your `Route` entries here.
news = Router(routes=[...])  # Add your `Route` entries here.

routes = [
    Host('api.example.org', api, name="site_api")
]

app = Starlette(routes=routes)

app.host('www.example.org', site, name="main_site")

news_host = Host('news.example.org', news)
app.router.routes.append(news_host)
```

URL 조회에는 경로 매개변수와 마찬가지로 호스트 매개변수를 포함할 수 있습니다.

```python
routes = [
    Host("{subdomain}.example.org", name="sub", app=Router(routes=[
        Mount("/users", name="users", routes=[
            Route("/", user, name="user_list"),
            Route("/{username}", user, name="user_detail")
        ])
    ]))
]
...
url = request.url_for("sub:users:user_detail", username=..., subdomain=...)
url = request.url_for("sub:users:user_list", subdomain=...)
```

## 라우트 우선순위

들어오는 경로는 각 `Route`와 순서대로 매칭됩니다.

들어오는 경로와 둘 이상의 라우트가 매칭될 수 있는 경우, 더 구체적인 라우트를
일반적인 라우트보다 앞에 나열하도록 주의해야 합니다.

예를 들면 다음과 같습니다.

```python
# Don't do this: `/users/me` will never match incoming requests.
routes = [
    Route('/users/{username}', user),
    Route('/users/me', current_user),
]

# Do this: `/users/me` is tested first.
routes = [
    Route('/users/me', current_user),
    Route('/users/{username}', user),
]
```

## Router 인스턴스 다루기

저수준에서 작업한다면 `Starlette` 애플리케이션을 만드는 대신 순수한 `Router`
인스턴스를 사용하고 싶을 수 있습니다. 이렇게 하면 어떤 미들웨어로도 감싸지 않고
애플리케이션 라우팅만 제공하는 가벼운 ASGI 애플리케이션을
얻을 수 있습니다.

```python
app = Router(routes=[
    Route('/', homepage),
    Mount('/users', routes=[
        Route('/', users, methods=['GET', 'POST']),
        Route('/{username}', user),
    ])
])
```

## 요청 본문 크기 제한

애플리케이션이 받아들이는 요청 본문의 총 바이트 수를 제한하려면 음수가 아닌
`max_body_size`를 사용하세요. 이 제한에는 멀티파트 파일 데이터와
멀티파트 인코딩 오버헤드가 포함됩니다. 기본값은 `None`이며, 이는 제한이 없는
기존 동작을 유지합니다.

```python
app = Starlette(
    routes=[
        Route("/", homepage),
        Route("/upload", upload, methods=["POST"], max_body_size=100 * 1024 * 1024),
    ],
    max_body_size=10 * 1024 * 1024,
)
```

`Router`와 `Mount`도 `max_body_size`를 받습니다. 라우팅이 끝나면 안쪽 라우트,
마운트 또는 라우터의 제한이 바깥쪽 제한을 재정의합니다. 이를 통해 업로드 라우트가
애플리케이션의 나머지 부분보다 더 큰 본문을 받도록 할 수 있습니다.

애플리케이션 미들웨어는 라우팅 전에 실행됩니다. 이러한 미들웨어가 본문을 읽으면,
라우트가 제한을 높이기 전에 그 바이트에 애플리케이션 수준의 제한이 적용됩니다.
본문을 소비하는 애플리케이션 미들웨어를 사용할 때는 가장 큰 정상 라우트를 감당할 만큼
애플리케이션 제한을 충분히 크게 유지하세요.

Starlette은 ASGI 서버로부터 받은 실제 본문 바이트를 셉니다.
`Content-Length`는 지나치게 큰 요청을 일찍 거부하는 데에만 사용되며, 제한을 적용하는
근거로 신뢰하지 않습니다. 리버스 프록시의 요청 본문 제한과 임시 저장소 할당량은
배포 수준의 추가적인 보호 장치를 제공합니다.

## 웹소켓 라우팅

웹소켓 엔드포인트를 다룰 때는 일반적인 `Route` 대신 `WebSocketRoute`를
사용해야 합니다.

`WebSocketRoute`의 경로 매개변수와 URL 역방향 조회는 HTTP `Route`와 동일하게
동작하며, 위의 HTTP [Route](#http-routing) 절에서 확인할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.routing import WebSocketRoute


async def websocket_index(websocket):
    await websocket.accept()
    await websocket.send_text("Hello, websocket!")
    await websocket.close()


async def websocket_user(websocket):
    name = websocket.path_params["name"]
    await websocket.accept()
    await websocket.send_text(f"Hello, {name}")
    await websocket.close()


routes = [
    WebSocketRoute("/", endpoint=websocket_index),
    WebSocketRoute("/{name}", endpoint=websocket_user),
]

app = Starlette(routes=routes)
```

`endpoint` 인수는 다음 중 하나일 수 있습니다.

* 하나의 `websocket` 인수를 받는 비동기 함수.
* Starlette의 [WebSocketEndpoint](endpoints.md#websocketendpoint)와 같이 ASGI 인터페이스를 구현하는 클래스.
