<!-- 원문: https://starlette.dev/authentication/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 인증과 권한을 처리하는 단순하지만 강력한 인터페이스를 제공합니다.
적절한 인증 백엔드와 함께 `AuthenticationMiddleware`를 설치하면
엔드포인트에서 `request.user`와 `request.auth` 인터페이스를
사용할 수 있습니다.


```python
from starlette.applications import Starlette
from starlette.authentication import (
    AuthCredentials, AuthenticationBackend, AuthenticationError, SimpleUser
)
from starlette.middleware import Middleware
from starlette.middleware.authentication import AuthenticationMiddleware
from starlette.responses import PlainTextResponse
from starlette.routing import Route
import base64
import binascii


class BasicAuthBackend(AuthenticationBackend):
    async def authenticate(self, conn):
        if "Authorization" not in conn.headers:
            return

        auth = conn.headers["Authorization"]
        try:
            scheme, credentials = auth.split()
            if scheme.lower() != 'basic':
                return
            decoded = base64.b64decode(credentials).decode("ascii")
        except (ValueError, UnicodeDecodeError, binascii.Error) as exc:
            raise AuthenticationError('Invalid basic auth credentials')

        username, _, password = decoded.partition(":")
        # TODO: You'd want to verify the username and password here.
        return AuthCredentials(["authenticated"]), SimpleUser(username)


async def homepage(request):
    if request.user.is_authenticated:
        return PlainTextResponse('Hello, ' + request.user.display_name)
    return PlainTextResponse('Hello, you')

routes = [
    Route("/", endpoint=homepage)
]

middleware = [
    Middleware(AuthenticationMiddleware, backend=BasicAuthBackend())
]

app = Starlette(routes=routes, middleware=middleware)
```

## 사용자

`AuthenticationMiddleware`를 설치하면 엔드포인트나 다른 미들웨어에서
`request.user` 인터페이스를 사용할 수 있습니다.

이 인터페이스는 `BaseUser`의 하위 클래스여야 하며, 두 개의 프로퍼티와 함께
사용자 모델에 포함된 그 밖의 정보를 제공합니다.

* `.is_authenticated`
* `.display_name`

Starlette은 `UnauthenticatedUser()`와 `SimpleUser(username)`이라는
두 가지 내장 사용자 구현을 제공합니다.

## AuthCredentials

인증 자격 증명을 사용자와 별개의 개념으로 다루는 것이 중요합니다.
인증 체계는 사용자 신원과 독립적으로 특정 권한을 제한하거나
부여할 수 있어야 합니다.

`AuthCredentials` 클래스는 `request.auth`가 제공하는 기본 인터페이스를
제공합니다.

* `.scopes`

## 권한

권한은 엔드포인트 데코레이터로 구현되며, 들어오는 요청에 필요한
인증 스코프가 포함되어 있도록 강제합니다.

```python
from starlette.authentication import requires


@requires('authenticated')
async def dashboard(request):
    ...
```

하나 또는 여러 개의 필수 스코프를 포함할 수 있습니다.

```python
from starlette.authentication import requires


@requires(['authenticated', 'admin'])
async def dashboard(request):
    ...
```

기본적으로 권한이 부여되지 않으면 403 응답이 반환됩니다.
예를 들어 인증되지 않은 사용자에게 URL 구조에 대한 정보를 숨기는 등,
이를 사용자 정의하고 싶은 경우가 있을 수 있습니다.

```python
from starlette.authentication import requires


@requires(['authenticated', 'admin'], status_code=404)
async def dashboard(request):
    ...
```

!!! note "참고"
    `status_code` 매개변수는 웹소켓에서 지원되지 않습니다. 웹소켓에는 항상 403 (Forbidden)
    상태 코드가 사용됩니다.

또는 인증되지 않은 사용자를 다른 페이지로 리디렉션하고 싶을 수도
있습니다.

```python
from starlette.authentication import requires


async def homepage(request):
    ...


@requires('authenticated', redirect='homepage')
async def dashboard(request):
    ...
```

사용자를 리디렉션하면, 리디렉션된 페이지에는 원래 요청한 URL이 `next` 쿼리 매개변수로 포함됩니다.

```python
from starlette.authentication import requires
from starlette.responses import RedirectResponse


@requires('authenticated', redirect='login')
async def admin(request):
    ...


async def login(request):
    if request.method == "POST":
        # Now that the user is authenticated,
        # we can send them to their original request destination
        if request.user.is_authenticated:
            next_url = request.query_params.get("next")
            if next_url:
                return RedirectResponse(next_url)
            return RedirectResponse("/")
```

클래스 기반 엔드포인트에서는 클래스의 메서드를 데코레이터로
감싸야 합니다.

```python
from starlette.authentication import requires
from starlette.endpoints import HTTPEndpoint


class Dashboard(HTTPEndpoint):
    @requires("authenticated")
    async def get(self, request):
        ...
```

## 사용자 정의 인증 오류 응답

인증 백엔드가 `AuthenticationError`를 발생시켰을 때 전송되는 오류 응답을
사용자 정의할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.authentication import AuthenticationMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse


def on_auth_error(request: Request, exc: Exception):
    return JSONResponse({"error": str(exc)}, status_code=401)

app = Starlette(
    middleware=[
        Middleware(AuthenticationMiddleware, backend=BasicAuthBackend(), on_error=on_auth_error),
    ],
)
```
