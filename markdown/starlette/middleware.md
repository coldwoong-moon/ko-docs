<!-- 원문: https://starlette.dev/middleware/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 애플리케이션 전체에 적용되는 동작을 추가하기 위한 여러 미들웨어 클래스가
있습니다. 이들은 모두 표준 ASGI 미들웨어 클래스로 구현되어 있으며,
Starlette뿐 아니라 다른 어떤 ASGI 애플리케이션에도 적용할 수 있습니다.

## 미들웨어 사용

Starlette 애플리케이션 클래스를 사용하면 ASGI 미들웨어가 예외 핸들러로
감싸진 상태를 유지하도록 포함할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.httpsredirect import HTTPSRedirectMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

routes = ...

# Ensure that all requests include an 'example.com' or
# '*.example.com' host header, and strictly enforce https-only access.
middleware = [
    Middleware(
        TrustedHostMiddleware,
        allowed_hosts=['example.com', '*.example.com'],
    ),
    Middleware(HTTPSRedirectMiddleware)
]

app = Starlette(routes=routes, middleware=middleware)
```

모든 Starlette 애플리케이션은 기본적으로 두 개의 미들웨어를 자동으로 포함합니다.

* `ServerErrorMiddleware` - 애플리케이션 예외가 사용자 정의 500 페이지를 반환하거나, DEBUG 모드에서 애플리케이션 트레이스백을 표시할 수 있도록 합니다. *항상* 가장 바깥쪽 미들웨어 계층입니다.
* `ExceptionMiddleware` - 예외 핸들러를 추가하여, 예상되는 특정 유형의 예외 상황을 핸들러 함수와 연결할 수 있게 합니다. 예를 들어 엔드포인트 안에서 `HTTPException(status_code=404)`를 발생시키면 사용자 정의 404 페이지가 렌더링됩니다.

미들웨어는 위에서 아래 순서로 평가되므로, 예제 애플리케이션의 실행 흐름은
다음과 같습니다.

* 미들웨어
    * `ServerErrorMiddleware`
    * `TrustedHostMiddleware`
    * `HTTPSRedirectMiddleware`
    * `ExceptionMiddleware`
* 라우팅
* 엔드포인트

Starlette 패키지에서는 다음 미들웨어 구현을 사용할 수 있습니다.

## OpenTelemetry

들어오는 모든 HTTP 요청에 대해 OpenTelemetry 서버 스팬을 생성합니다. 스팬은
OpenTelemetry HTTP 시맨틱 컨벤션을 따르고, 요청 헤더에서 분산 추적 컨텍스트를 추출하며,
매칭된 라우트 템플릿을 이름과 `http.route` 속성에 사용합니다.

!!! warning "실험적 API"
    `OpenTelemetryMiddleware`는 실험적입니다. API와 내보내는 텔레메트리가 사용 중단 기간 없이
    마이너 릴리스에서 변경될 수 있습니다.

선택적 API 의존성은 `pip install opentelemetry-api`로 설치하거나,
`pip install "starlette[full]"`의 일부로 설치하세요. Starlette은 OpenTelemetry API만 사용합니다.
SDK와 익스포터는 애플리케이션이 선택하고 설정합니다. 설정된 트레이서 프로바이더가 없으면
미들웨어는 추적을 건너뜁니다.

**Pydantic Logfire**는 전역 OpenTelemetry 프로바이더를 설정합니다. Starlette 추적을 활성화하려면
미들웨어를 추가하세요.

```python
import logfire

from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.opentelemetry import OpenTelemetryMiddleware

logfire.configure()

app = Starlette(middleware=[Middleware(OpenTelemetryMiddleware)])
```

모든 표준 OpenTelemetry SDK 설정에도 똑같이 적용됩니다.

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter

from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.opentelemetry import OpenTelemetryMiddleware

tracer_provider = TracerProvider()
tracer_provider.add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(tracer_provider)

app = Starlette(middleware=[Middleware(OpenTelemetryMiddleware)])
```

전역 프로바이더를 설정하기 전에 앱을 만들어도 됩니다.

어떤 ASGI 애플리케이션이든 직접 감쌀 수도 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware.opentelemetry import OpenTelemetryMiddleware

app = OpenTelemetryMiddleware(Starlette())
```

같은 요청에 네이티브 미들웨어 인스턴스가 여러 개 있어도 스팬은 하나만 생성됩니다.

### URL 제외

`excluded_urls`에 쉼표로 구분된 문자열이나 정규 표현식의 시퀀스를 전달하세요. 표현식 중 하나라도
전체 요청 URL과 일치하면 미들웨어는 스팬을 생성하지 않습니다. 이는 헬스 체크, 준비 상태 프로브,
그리고 추적할 필요가 없는 그 밖의 대량 요청 엔드포인트에 유용합니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.opentelemetry import OpenTelemetryMiddleware
from starlette.requests import Request
from starlette.responses import PlainTextResponse
from starlette.routing import Route


async def homepage(request: Request) -> PlainTextResponse:
    return PlainTextResponse("Hello, world!")


app = Starlette(
    routes=[Route("/", homepage), Route("/health", homepage)],
    middleware=[
        Middleware(
            OpenTelemetryMiddleware,
            excluded_urls=r"/health$,/readiness$",
        )
    ],
)
```

## CORSMiddleware

브라우저의 교차 출처 요청을 허용하기 위해, 나가는 응답에 적절한 [CORS 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)를 추가합니다.

CORSMiddleware 구현이 사용하는 기본 매개변수는 제한적으로 설정되어 있으므로,
브라우저가 교차 도메인 컨텍스트에서 특정 출처, 메서드, 헤더를 사용할 수 있게
하려면 이를 명시적으로 활성화해야 합니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware

routes = ...

middleware = [
    Middleware(CORSMiddleware, allow_origins=['*'])
]

app = Starlette(routes=routes, middleware=middleware)
```

다음 인수를 지원합니다.

* `allow_origins` - 교차 출처 요청을 허용할 출처의 리스트. 예: `['https://example.org', 'https://www.example.org']`. 모든 출처를 허용하려면 `['*']`를 사용할 수 있습니다.
* `allow_origin_regex` - 교차 출처 요청을 허용할 출처와 매칭할 정규식 문자열. 예: `'https://[a-zA-Z0-9-]+\.example\.org'`. `.*`나 `.+`는 URL 특수 문자(`/`, `@`, `#`, `?`)와도 일치하여 출처 매칭이 지나치게 허용적이 될 수 있으므로 사용을 피하세요. 대신 `[a-zA-Z0-9-]+`와 같은 구체적인 문자 클래스를 사용하세요.
* `allow_methods` - 교차 출처 요청에 허용할 HTTP 메서드의 리스트. 기본값은 `['GET']`입니다. 모든 표준 메서드를 허용하려면 `['*']`를 사용할 수 있습니다.
* `allow_headers` - 교차 출처 요청에 지원할 HTTP 요청 헤더의 리스트. 기본값은 `[]`입니다. 모든 헤더를 허용하려면 `['*']`를 사용할 수 있습니다. `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` 헤더는 CORS 요청에 항상 허용됩니다.
* `allow_credentials` - 교차 출처 요청에 쿠키를 지원할지를 나타냅니다. 기본값은 `False`입니다. 또한 자격 증명을 허용하려면 `allow_origins`, `allow_methods`, `allow_headers`를 `['*']`로 설정할 수 없으며, 모두 명시적으로 지정해야 합니다.
* `allow_private_network` - 사설 네트워크를 통한 교차 출처 요청을 받을지를 나타냅니다. 기본값은 `False`입니다.
* `expose_headers` - 브라우저가 접근할 수 있게 할 응답 헤더를 나타냅니다. 기본값은 `[]`입니다.
* `max_age` - 브라우저가 CORS 응답을 캐시하는 최대 시간을 초 단위로 설정합니다. 기본값은 `600`입니다.

미들웨어는 두 가지 특정 유형의 HTTP 요청에 응답합니다.

#### CORS 사전 요청

`Origin`과 `Access-Control-Request-Method` 헤더가 있는 모든 `OPTIONS` 요청입니다.
이 경우 미들웨어는 들어오는 요청을 가로채고 적절한 CORS 헤더와 함께,
정보 제공 목적으로 200 또는 400 응답을 보냅니다.

#### 단순 요청

`Origin` 헤더가 있는 모든 요청입니다. 이 경우 미들웨어는 요청을 평소처럼
통과시키지만, 응답에 적절한 CORS 헤더를 포함합니다.

#### 사설 네트워크 접근(Private Network Access, PNA)

사설 네트워크 접근은 공용 네트워크의 웹사이트가 사설 네트워크의 서버에 접근하는 것을 제한하는 브라우저 보안 기능입니다.

웹사이트가 이러한 네트워크 간 요청을 시도하면 브라우저는 사전 요청에 `Access-Control-Request-Private-Network: true` 헤더를
보냅니다. `allow_private_network` 플래그가 `True`로 설정되어 있으면 미들웨어는 응답에 `Access-Control-Allow-Private-Network: true`
헤더를 포함하여 요청을 허용합니다. `False`로 설정되어 있으면 미들웨어는 400 응답을 반환하여 요청을 차단합니다.

### CORSMiddleware 전역 적용

Starlette 애플리케이션에서 CORSMiddleware를 사용할 때는, 처리되지 않은 예외로 생성되는 오류 응답에도 CORS 헤더가 적용되도록 하는 것이 중요합니다. 권장되는 해결책은 Starlette 애플리케이션 전체를 CORSMiddleware로 감싸는 것입니다. 이렇게 하면 ServerErrorMiddleware(또는 다른 바깥쪽 오류 처리 미들웨어)가 예외를 잡더라도 응답에 올바른 `Access-Control-Allow-Origin` 헤더가 반드시 포함됩니다.

예를 들어 Starlette의 middleware 매개변수를 통해 CORSMiddleware를 안쪽 `middleware`로 추가하는 대신, 다음과 같이 애플리케이션을 감쌀 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware.cors import CORSMiddleware

import uvicorn

app = Starlette()
app = CORSMiddleware(app=app, allow_origins=["*"])

# ... your routes and middleware configuration ...

if __name__ == '__main__':
    uvicorn.run(
        app,
        host='0.0.0.0',
        port=8000
    )
```

## SessionMiddleware

서명된 쿠키 기반의 HTTP 세션을 추가합니다. 세션 정보는 읽을 수 있지만 수정할 수는 없습니다.

세션 쿠키에는 항상 `"HttpOnly"` 플래그가 설정되어, 클라이언트 측 JavaScript가 접근하지 못하게 합니다.

세션 데이터는 `request.session` 딕셔너리 인터페이스로 접근하거나 수정합니다.

중첩된 값의 변경은 자동으로 추적되지 않습니다. 예를 들어 `request.session["cart"].append(item)`은 세션을 수정된 것으로 표시하지 않습니다. 변경 사항이 확실히 저장되도록 하려면 `request.session["cart"] = cart`와 같이 업데이트된 값을 세션에 다시 할당하세요.

다음 인수를 지원합니다.

* `secret_key` - 무작위 문자열이어야 합니다.
* `session_cookie` - 기본값은 "session"입니다.
* `max_age` - 세션 만료 시간(초). 기본값은 2주입니다. `None`으로 설정하면 쿠키는 브라우저 세션이 유지되는 동안 지속됩니다.
* `same_site` - SameSite 플래그는 브라우저가 크로스 사이트 요청과 함께 세션 쿠키를 보내지 못하게 합니다. 기본값은 `'lax'`입니다.
* `path` - 세션 쿠키에 설정되는 경로. 기본값은 `'/'`입니다.
* `https_only` - `"Secure"` 플래그를 설정해야 함을 나타냅니다(HTTPS에서만 사용할 수 있음). 기본값은 `False`입니다. 세션 쿠키가 HTTPS로만 전송되도록 프로덕션에서는 `True`로 설정하세요.
* `domain` - 하위 도메인 간 또는 교차 도메인 간에 쿠키를 공유하는 데 사용하는 쿠키의 도메인. 브라우저는 기본적으로 하위 도메인을 제외하고, 쿠키를 설정한 것과 같은 호스트를 도메인으로 사용합니다([참고 자료](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#domain_attribute)).
* `partitioned` - 세션 쿠키를 쓰거나 지울 때 `Partitioned` 플래그를 설정합니다. 기본값은 `False`입니다. 활성화할 때는 `https_only=True`로 설정하세요. 크로스 사이트 임베드에는 `same_site="none"`도 설정하세요. 이렇게 하면 임베드된 앱이 최상위 사이트마다 별도의 세션을 갖게 됩니다([참고 자료](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies/Partitioned_cookies)).


```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.sessions import SessionMiddleware

routes = ...

middleware = [
    Middleware(SessionMiddleware, secret_key=..., https_only=True)
]

app = Starlette(routes=routes, middleware=middleware)
```

## HTTPSRedirectMiddleware

들어오는 모든 요청이 `https` 또는 `wss`여야 하도록 강제합니다. `http`나 `ws`로
들어오는 모든 요청은 대신 보안 스킴으로 리디렉션됩니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.httpsredirect import HTTPSRedirectMiddleware

routes = ...

middleware = [
    Middleware(HTTPSRedirectMiddleware)
]

app = Starlette(routes=routes, middleware=middleware)
```

이 미들웨어 클래스에는 설정 옵션이 없습니다.

## TrustedHostMiddleware

HTTP Host 헤더 공격을 막기 위해, 들어오는 모든 요청에 `Host` 헤더가 올바르게
설정되어 있도록 강제합니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

routes = ...

middleware = [
    Middleware(TrustedHostMiddleware, allowed_hosts=['example.com', '*.example.com'])
]

app = Starlette(routes=routes, middleware=middleware)
```

다음 인수를 지원합니다.

* `allowed_hosts` - 호스트명으로 허용할 도메인 이름의 리스트. 하위 도메인을 매칭하기 위해
`*.example.com`과 같은 와일드카드 도메인을 지원합니다. IPv6 주소에는 `allowed_hosts=["[::1]"]`처럼
대괄호 표기법을 사용하세요. 모든 호스트명을 허용하려면
`allowed_hosts=["*"]`를 사용하거나 미들웨어를 생략하세요.
* `www_redirect` - True로 설정하면 허용된 호스트의 www가 없는 버전으로 온 요청을 www가 있는 버전으로 리디렉션합니다. 기본값은 `True`입니다.

들어오는 요청이 올바르게 검증되지 않으면 400 응답이 전송됩니다.

`request.url_for()`로 절대 URL을 만들 때는 항상 이 미들웨어를 사용하고, `allowed_hosts`에
여러분의 도메인을 나열하세요. 이러한 URL은 클라이언트가 제어하는 `Host` 헤더를 사용하며,
기본 `allowed_hosts`는 모든 호스트를 받아들입니다.
[프록시 뒤에서의 절대 URL](routing.md#absolute-urls-behind-a-proxy)을 참고하세요.

## RequestBodyLimitMiddleware

들어오는 HTTP 요청 본문의 총 크기를 제한합니다. 이 제한은 멀티파트 파일 데이터와
멀티파트 인코딩 오버헤드를 포함한 원시 본문 바이트에 적용됩니다.
제한을 초과하는 요청은 `413 Content Too Large` 응답을 받습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.body_limit import RequestBodyLimitMiddleware


routes = ...

middleware = [
    Middleware(RequestBodyLimitMiddleware, max_body_size=10 * 1024 * 1024)
]

app = Starlette(routes=routes, middleware=middleware)
```

다음 인수를 지원합니다.

* `max_body_size` - 음수가 아닌 최대 요청 본문 크기(바이트).

미들웨어는 가능한 경우 `Content-Length`를 사용해 지나치게 큰 본문을 읽기 전에 거부하며,
ASGI 서버로부터 받은 본문 바이트를 항상 셉니다. 이를 통해 `Content-Length`가 없는 요청도
지원하고, 실제보다 작게 표시된 헤더로 제한을 우회하는 것도
방지합니다.

## GZipMiddleware

`Accept-Encoding` 헤더에 `"gzip"`이 포함된 모든 요청에 대해 GZip 응답을 처리합니다.

미들웨어는 표준 응답과 스트리밍 응답을 모두 처리합니다.

??? info "스트리밍 응답의 압축"
    스트리밍 응답에서 미들웨어는 애플리케이션이 보내는 모든 청크마다 출력을 압축하여 내보내므로,
    압축기의 버퍼가 찰 때까지 기다리지 않고 청크가 생성되는 대로 클라이언트에 도달합니다.

    이는 압축률보다 적시 전달을 우선합니다. 작은 청크 여러 개는 큰 청크 몇 개보다 압축 효율이 떨어집니다.
    압축을 극대화하고 싶다면 산출하는 청크를 묶어서 처리하세요.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware


routes = ...

middleware = [
    Middleware(GZipMiddleware, minimum_size=1000, compresslevel=9)
]

app = Starlette(routes=routes, middleware=middleware)
```

다음 인수를 지원합니다.

* `minimum_size` - 이 최소 크기(바이트)보다 작은 응답은 GZip으로 압축하지 않습니다. 기본값은 `500`입니다.
* `compresslevel` - GZip 압축 시 사용됩니다. 1에서 9까지의 정수입니다. 기본값은 `9`입니다. 값이 낮으면 압축은 빨라지지만 파일 크기가 커지고, 값이 높으면 압축은 느려지지만 파일 크기가 작아집니다.
* `thread_minimum_size` - 최소 이 크기 이상인 본문 청크를 워커 스레드에서 압축하여 이벤트 루프의 응답성을 유지합니다. 기본값은 `131072`(128 KiB)입니다. 이보다 작은 청크는 길어야 몇 밀리초 안에 인라인으로 압축되며, 이 경우 워커 스레드로 디스패치하는 고정 비용이 더 클 것입니다.
* `exclude_content_types` - 절대 압축하지 않는 콘텐츠 타입. 응답의 `Content-Type` 미디어 타입이 이 값 중 하나와 같거나 `"image/*"`와 같은 `type/*` 항목과 일치하면 제외됩니다. 매칭은 대소문자를 구분하지 않으며 `charset`과 같은 매개변수는 무시합니다. 기본값은 `DEFAULT_EXCLUDED_CONTENT_TYPES`(대체하지 않고 확장할 수 있도록 임포트 가능)로, `text/event-stream`, 네이티브 gRPC(`application/grpc`, `application/grpc+proto` 및 그 밖의 `application/grpc+...` 하위 타입도 포함), 그리고 이미 압축된 형식인 zip 및 gzip 아카이브, 일반적인 래스터 이미지 타입, `video/*`, `audio/*`, WOFF 글꼴입니다. `image/svg+xml`은 의도적으로 제외하지 않았습니다. SVG는 텍스트여서 압축이 잘 되기 때문입니다.

미들웨어는 두 번 인코딩되는 것을 막기 위해 이미 `Content-Encoding`이 설정된 응답을, 범위 의미 체계를
온전히 유지하기 위해 부분 콘텐츠 응답(상태 `206`)을 GZip으로 압축하지 않습니다. `Content-Type`이
`exclude_content_types`에 있는 응답도 압축하지 않습니다. 기본적으로 여기에는 서버 전송 이벤트의 압축을 피하기 위한
`text/event-stream`과, 압축해도 이득 없이 CPU만 낭비하게 되는 이미 압축된 형식이
포함됩니다.

## BaseHTTPMiddleware

요청/응답 인터페이스를 대상으로 ASGI 미들웨어를 작성할 수 있게 해 주는 추상
클래스입니다.

### 사용법

`BaseHTTPMiddleware`를 사용해 미들웨어 클래스를 구현하려면
`async def dispatch(request, call_next)` 메서드를 재정의해야 합니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.base import BaseHTTPMiddleware


class CustomHeaderMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers['Custom'] = 'Example'
        return response

routes = ...

middleware = [
    Middleware(CustomHeaderMiddleware)
]

app = Starlette(routes=routes, middleware=middleware)
```

미들웨어 클래스에 설정 옵션을 제공하려면 `__init__` 메서드를 재정의해야 하며,
이때 첫 번째 인수는 `app`이고 나머지 인수는 선택적 키워드 인수가 되도록
해야 합니다. 이렇게 하는 경우 인스턴스에 `app` 어트리뷰트를 반드시
설정하세요.

```python
class CustomHeaderMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, header_value='Example'):
        super().__init__(app)
        self.header_value = header_value

    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers['Custom'] = self.header_value
        return response


middleware = [
    Middleware(CustomHeaderMiddleware, header_value='Customized')
]

app = Starlette(routes=routes, middleware=middleware)
```

미들웨어 클래스는 `__init__` 메서드 밖에서 자신의 상태를 수정해서는 안 됩니다.
대신 미들웨어 인스턴스를 변경하지 말고, 상태를 `dispatch` 메서드의 지역에 두거나
명시적으로 전달해야 합니다.

### 제한 사항

현재 `BaseHTTPMiddleware`에는 다음과 같은 알려진 제한 사항이 있습니다.

- `BaseHTTPMiddleware`를 사용하면 [`contextvars.ContextVar`](https://docs.python.org/3/library/contextvars.html#contextvars.ContextVar)의 변경 사항이 위쪽으로 전파되지 않습니다. 즉 엔드포인트에서 `ContextVar`에 값을 설정하고 미들웨어에서 읽으려고 하면, 엔드포인트에서 설정한 값과 다르다는 것을 알게 됩니다(이 동작의 예는 [이 테스트](https://github.com/Kludex/starlette/blob/621abc747a6604825190b93467918a0ec6456a24/tests/middleware/test_base.py#L192-L223)를 참고하세요). 중요한 점은, 이는 또한 `BaseHTTPMiddleware`가 미들웨어 스택의 앞쪽에 위치하면 `contextvars` 전파에 의존하는 뒤쪽의 모든 순수 ASGI 미들웨어에서 전파가 깨진다는 것을 의미합니다.

이러한 제한을 극복하려면 아래와 같이 [순수 ASGI 미들웨어](#pure-asgi-middleware)를 사용하세요.

## 순수 ASGI 미들웨어

[ASGI 명세](https://asgi.readthedocs.io/en/latest/) 덕분에, 다음 애플리케이션을 호출하는 ASGI 애플리케이션의 연쇄 형태로 ASGI 인터페이스를 직접 사용해 ASGI 미들웨어를 구현할 수 있습니다. 실제로 Starlette과 함께 제공되는 미들웨어 클래스는 이렇게 구현되어 있습니다.

이 저수준 접근 방식은 동작을 더 세밀하게 제어할 수 있게 하고, 프레임워크와 서버 간의 상호 운용성을 높여 줍니다. 또한 [`BaseHTTPMiddleware`의 제한 사항](#limitations)을 극복합니다.

### 순수 ASGI 미들웨어 작성

ASGI 미들웨어를 만드는 가장 일반적인 방법은 클래스를 사용하는 것입니다.

```python
class ASGIMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        await self.app(scope, receive, send)
```

위의 미들웨어는 가장 기본적인 ASGI 미들웨어입니다. 생성자의 인수로 부모 ASGI 애플리케이션을 받고, 그 부모 애플리케이션을 호출하는 `async __call__` 메서드를 구현합니다.

[`asgi-cors`](https://github.com/simonw/asgi-cors/blob/10ef64bfcc6cd8d16f3014077f20a0fb8544ec39/asgi_cors.py)와 같은 일부 구현은 함수를 사용하는 다른 스타일을 따릅니다.

```python
import functools

def asgi_middleware():
    def asgi_decorator(app):

        @functools.wraps(app)
        async def wrapped_app(scope, receive, send):
            await app(scope, receive, send)

        return wrapped_app

    return asgi_decorator
```

어떤 경우든 ASGI 미들웨어는 `scope`, `receive`, `send`라는 세 개의 인수를 받는 콜러블이어야 합니다.

* `scope`는 연결에 대한 정보를 담은 딕셔너리로, `scope["type"]`은 다음 중 하나일 수 있습니다.
    * [`"http"`](https://asgi.readthedocs.io/en/latest/specs/www.html#http-connection-scope): HTTP 요청.
    * [`"websocket"`](https://asgi.readthedocs.io/en/latest/specs/www.html#websocket-connection-scope): 웹소켓 연결.
    * [`"lifespan"`](https://asgi.readthedocs.io/en/latest/specs/lifespan.html#scope): ASGI lifespan 메시지.
* `receive`와 `send`는 ASGI 서버와 ASGI 이벤트 메시지를 주고받는 데 사용할 수 있습니다. 이에 대해서는 아래에서 더 다룹니다. 이 메시지의 타입과 내용은 스코프 타입에 따라 달라집니다. 자세한 내용은 [ASGI 명세](https://asgi.readthedocs.io/en/latest/specs/index.html)를 참고하세요.

### 순수 ASGI 미들웨어 사용

순수 ASGI 미들웨어는 다른 미들웨어와 똑같이 사용할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware

from .middleware import ASGIMiddleware

routes = ...

middleware = [
    Middleware(ASGIMiddleware),
]

app = Starlette(..., middleware=middleware)
```

[미들웨어 사용](#using-middleware)도 참고하세요.

### 타입 어노테이션

미들웨어에 어노테이션을 다는 방법은 두 가지입니다. Starlette 자체를 사용하거나 [`asgiref`](https://github.com/django/asgiref)를 사용하는 것입니다.

* Starlette 사용: 대부분의 일반적인 사용 사례에 적합합니다.

```python
from starlette.types import ASGIApp, Message, Scope, Receive, Send


class ASGIMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_wrapper(message: Message) -> None:
            # ... Do something
            await send(message)

        await self.app(scope, receive, send_wrapper)
```

* [`asgiref`](https://github.com/django/asgiref) 사용: 더 엄격한 타입 힌트를 위한 방법입니다.

```python
from asgiref.typing import ASGI3Application, ASGIReceiveCallable, ASGISendCallable, Scope
from asgiref.typing import ASGIReceiveEvent, ASGISendEvent


class ASGIMiddleware:
    def __init__(self, app: ASGI3Application) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: ASGIReceiveCallable, send: ASGISendCallable) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_wrapper(message: ASGISendEvent) -> None:
            # ... Do something
            await send(message)

        return await self.app(scope, receive, send_wrapper)
```

### 일반적인 패턴

#### 특정 요청만 처리하기

ASGI 미들웨어는 `scope`의 내용에 따라 특정 동작을 적용할 수 있습니다.

예를 들어 HTTP 요청만 처리하려면 다음과 같이 작성합니다.

```python
class ASGIMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        ...  # Do something here!

        await self.app(scope, receive, send)
```

마찬가지로 웹소켓 전용 미들웨어는 `scope["type"] != "websocket"`으로 걸러 냅니다.

미들웨어는 요청 메서드, URL, 헤더 등에 따라 다르게 동작할 수도 있습니다.

#### Starlette 구성 요소 재사용

Starlette은 ASGI `scope`, `receive`, `send` 인수를 받는 여러 자료 구조를 제공하여, 더 높은 추상화 수준에서 작업할 수 있게 해 줍니다. 이러한 자료 구조로는 [`Request`](requests.md#request), [`Headers`](requests.md#headers), [`QueryParams`](requests.md#query-parameters), [`URL`](requests.md#url) 등이 있습니다.

예를 들어 HTTP 요청을 더 쉽게 검사하기 위해 `Request`를 인스턴스화할 수 있습니다.

```python
from starlette.requests import Request

class ASGIMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            request = Request(scope)
            ... # Use `request.method`, `request.url`, `request.headers`, etc.

        await self.app(scope, receive, send)
```

[응답](responses.md)도 ASGI 애플리케이션이므로 재사용할 수 있습니다.

#### 조기 응답 보내기

연결 `scope`를 검사하면 조건에 따라 다른 ASGI 앱을 호출할 수 있습니다. 앱을 호출하지 않고 응답을 보내는 것이 한 가지 사용 사례입니다.

예를 들어 이 미들웨어는 딕셔너리를 사용해 요청된 경로에 따라 영구 리디렉션을 수행합니다. 라우트의 URL 패턴을 리팩터링해야 할 때 레거시 URL을 계속 지원하는 데 사용할 수 있습니다.

```python
from starlette.datastructures import URL
from starlette.responses import RedirectResponse

class RedirectsMiddleware:
    def __init__(self, app, path_mapping: dict):
        self.app = app
        self.path_mapping = path_mapping

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        url = URL(scope=scope)

        if url.path in self.path_mapping:
            url = url.replace(path=self.path_mapping[url.path])
            response = RedirectResponse(url, status_code=301)
            await response(scope, receive, send)
            return

        await self.app(scope, receive, send)
```

사용 예는 다음과 같습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware

routes = ...

redirections = {
    "/v1/resource/": "/v2/resource/",
    # ...
}

middleware = [
    Middleware(RedirectsMiddleware, path_mapping=redirections),
]

app = Starlette(routes=routes, middleware=middleware)
```


#### 요청 검사 또는 수정

`scope`를 조작하여 요청 정보에 접근하거나 변경할 수 있습니다. 이 패턴의 완전한 예는, 프런트엔드 프록시 뒤에서 서비스할 때 `scope`를 검사하고 조정하는 Uvicorn의 [`ProxyHeadersMiddleware`](https://github.com/encode/uvicorn/blob/fd4386fefb8fe8a4568831a7d8b2930d5fb61455/uvicorn/middleware/proxy_headers.py)를 참고하세요.

또한 `receive` ASGI 콜러블을 감싸면 [`http.request`](https://asgi.readthedocs.io/en/latest/specs/www.html#request-receive-event) ASGI 이벤트 메시지를 조작하여 HTTP 요청 본문에 접근하거나 수정할 수 있습니다.

예를 들어 다음 미들웨어는 들어오는 요청 본문의 크기를 계산하고 로깅합니다.

```python
class LoggedRequestBodySizeMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        body_size = 0

        async def receive_logging_request_body_size():
            nonlocal body_size

            message = await receive()
            assert message["type"] == "http.request"

            body_size += len(message.get("body", b""))

            if not message.get("more_body", False):
                print(f"Size of request body was: {body_size} bytes")

            return message

        await self.app(scope, receive_logging_request_body_size, send)
```

마찬가지로 웹소켓 미들웨어는 [`websocket.receive`](https://asgi.readthedocs.io/en/latest/specs/www.html#receive-receive-event) ASGI 이벤트 메시지를 조작하여 들어오는 웹소켓 데이터를 검사하거나 변경할 수 있습니다.

HTTP 요청 본문을 변경하는 예는 [`msgpack-asgi`](https://github.com/florimondmanca/msgpack-asgi)를 참고하세요.

#### 응답 검사 또는 수정

`send` ASGI 콜러블을 감싸면 기반 애플리케이션이 보내는 HTTP 응답을 검사하거나 수정할 수 있습니다. 이렇게 하려면 [`http.response.start`](https://asgi.readthedocs.io/en/latest/specs/www.html#response-start-send-event) 또는 [`http.response.body`](https://asgi.readthedocs.io/en/latest/specs/www.html#response-body-send-event) ASGI 이벤트 메시지에 반응하면 됩니다.

예를 들어 이 미들웨어는 고정된 추가 응답 헤더를 더합니다.

```python
from starlette.datastructures import MutableHeaders

class ExtraResponseHeadersMiddleware:
    def __init__(self, app, headers):
        self.app = app
        self.headers = headers

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_with_extra_headers(message):
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                for key, value in self.headers:
                    headers.append(key, value)

            await send(message)

        await self.app(scope, receive, send_with_extra_headers)
```

HTTP 응답을 검사하고 설정 가능한 HTTP 접근 로그 줄을 기록하는 예는 [`asgi-logger`](https://github.com/Kludex/asgi-logger/blob/main/asgi_logger/middleware.py)도 참고하세요.

마찬가지로 웹소켓 미들웨어는 [`websocket.send`](https://asgi.readthedocs.io/en/latest/specs/www.html#send-send-event) ASGI 이벤트 메시지를 조작하여 나가는 웹소켓 데이터를 검사하거나 변경할 수 있습니다.

응답 본문을 변경하는 경우에는 새 응답 본문의 길이와 일치하도록 응답의 `Content-Length` 헤더를 업데이트해야 한다는 점에 유의하세요. 완전한 예는 [`brotli-asgi`](https://github.com/fullonic/brotli-asgi)를 참고하세요.

#### 엔드포인트에 정보 전달

기반 앱이나 엔드포인트와 정보를 공유해야 한다면 `scope` 딕셔너리에 저장하면 됩니다. 이는 관례이며(예를 들어 Starlette은 라우팅 정보를 엔드포인트와 공유하는 데 이 방법을 사용합니다) ASGI 명세의 일부는 아니라는 점에 유의하세요. 이렇게 할 때는 다른 미들웨어나 애플리케이션이 사용할 가능성이 낮은 키를 사용하여 충돌을 피하세요.

예를 들어 아래 미들웨어를 포함하면 엔드포인트에서 `request.scope["asgi_transaction_id"]`에 접근할 수 있습니다.

```python
import uuid

class TransactionIDMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        scope["asgi_transaction_id"] = uuid.uuid4()
        await self.app(scope, receive, send)
```

#### 정리와 오류 처리

정리 작업을 수행하거나 오류를 처리하기 위해 애플리케이션을 `try/except/finally` 블록이나 컨텍스트 매니저로 감쌀 수 있습니다.

예를 들어 다음 미들웨어는 메트릭을 수집하고 애플리케이션 예외를 처리할 수 있습니다.

```python
import time

class MonitoringMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        start = time.time()
        try:
            await self.app(scope, receive, send)
        except Exception as exc:
            ...  # Process the exception
            raise
        finally:
            end = time.time()
            elapsed = end - start
            ...  # Submit `elapsed` as a metric to a monitoring backend
```

이 패턴의 완전한 예는 [`timing-asgi`](https://github.com/steinnes/timing-asgi)도 참고하세요.

### 주의할 점

#### ASGI 미들웨어는 상태를 갖지 않아야 합니다

ASGI는 동시 요청을 처리하도록 설계되었으므로, 연결별 상태의 범위는 모두 `__call__` 구현 안으로 한정해야 합니다. 그렇게 하지 않으면 보통 요청 간에 변수 읽기/쓰기가 충돌하게 되고, 버그가 발생할 가능성이 매우 높습니다.

예를 들어 다음 코드는 응답에 `X-Mock` 헤더가 있으면 조건에 따라 응답 본문을 교체합니다.

=== "✅ Do"

    ```python
    from starlette.datastructures import Headers

    class MockResponseBodyMiddleware:
        def __init__(self, app, content):
            self.app = app
            self.content = content

        async def __call__(self, scope, receive, send):
            if scope["type"] != "http":
                await self.app(scope, receive, send)
                return

            # A flag that we will turn `True` if the HTTP response
            # has the 'X-Mock' header.
            # ✅: Scoped to this function.
            should_mock = False

            async def maybe_send_with_mock_content(message):
                nonlocal should_mock

                if message["type"] == "http.response.start":
                    headers = Headers(raw=message["headers"])
                    should_mock = headers.get("X-Mock") == "1"
                    await send(message)

                elif message["type"] == "http.response.body":
                    if should_mock:
                        message = {"type": "http.response.body", "body": self.content}
                    await send(message)

            await self.app(scope, receive, maybe_send_with_mock_content)
    ```

=== "❌ Don't"

    ```python hl_lines="7-8"
    from starlette.datastructures import Headers

    class MockResponseBodyMiddleware:
        def __init__(self, app, content):
            self.app = app
            self.content = content
            # ❌: This variable would be read and written across requests!
            self.should_mock = False

        async def __call__(self, scope, receive, send):
            if scope["type"] != "http":
                await self.app(scope, receive, send)
                return

            async def maybe_send_with_mock_content(message):
                if message["type"] == "http.response.start":
                    headers = Headers(raw=message["headers"])
                    self.should_mock = headers.get("X-Mock") == "1"
                    await send(message)

                elif message["type"] == "http.response.body":
                    if self.should_mock:
                        message = {"type": "http.response.body", "body": self.content}
                    await send(message)

            await self.app(scope, receive, maybe_send_with_mock_content)
    ```

이러한 잠재적 함정을 다루는 완전한 구현 예는 [`GZipMiddleware`](https://github.com/Kludex/starlette/blob/9ef1b91c9c043197da6c3f38aa153fd874b95527/starlette/middleware/gzip.py)도 참고하세요.

### 더 읽을거리

이 문서는 ASGI 미들웨어를 만드는 방법에 대한 좋은 토대를 갖추기에 충분할 것입니다.

그렇지만 이 주제에 관한 훌륭한 글들도 있습니다.

- [ASGI 소개: 비동기 Python 웹 생태계의 등장(Introduction to ASGI: Emergence of an Async Python Web Ecosystem)](https://florimond.dev/en/posts/2019/08/introduction-to-asgi-async-python-web/)
- [ASGI 미들웨어를 작성하는 방법(How to write ASGI middleware)](https://pgjones.dev/blog/how-to-write-asgi-middleware-2021/)

## 다른 프레임워크에서 미들웨어 사용

다른 ASGI 애플리케이션을 ASGI 미들웨어로 감싸려면, 애플리케이션 인스턴스를
감싸는 더 일반적인 패턴을 사용해야 합니다.

```python
app = TrustedHostMiddleware(app, allowed_hosts=['example.com'])
```

Starlette 애플리케이션 인스턴스에도 이렇게 할 수 있지만,
`middleware=<List of Middleware instances>` 방식을 사용하는 편이 좋습니다. 이 방식은 다음과 같은 장점이 있기 때문입니다.

* 모든 것이 가장 바깥쪽의 단일 `ServerErrorMiddleware`로 감싸진 상태를 유지하도록 합니다.
* 최상위 `app` 인스턴스를 보존합니다.

## 라우트 그룹에 미들웨어 적용

`Mount` 인스턴스에도 미들웨어를 추가할 수 있으며, 이를 통해 라우트 그룹이나 하위 애플리케이션에 미들웨어를 적용할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.routing import Mount, Route


routes = [
    Mount(
        "/",
        routes=[
            Route(
                "/example",
                endpoint=...,
            )
        ],
        middleware=[Middleware(GZipMiddleware)]
    )
]

app = Starlette(routes=routes)
```

이렇게 사용한 미들웨어는 `Starlette` 애플리케이션에 적용한 미들웨어와 달리 예외 처리 미들웨어로 감싸지지 *않는다는* 점에 유의하세요.
이는 `Response`를 검사하거나 수정하는 미들웨어에만 해당하므로 대개 문제가 되지 않으며, 그런 경우에도 아마 이 로직을 오류 응답에 적용하고 싶지는 않을 것입니다.
일부 라우트에서만 오류 응답에 미들웨어 로직을 적용하고 싶다면 몇 가지 방법이 있습니다.

* `Mount`에 `ExceptionMiddleware`를 추가합니다.
* 미들웨어에 `try/except` 블록을 추가하고 거기서 오류 응답을 반환합니다.
* 표시와 처리를 두 개의 미들웨어로 나눕니다. 하나는 `Mount`에 두어 응답에 처리가 필요하다고 표시하고(예를 들어 `scope["log-response"] = True`를 설정), 다른 하나는 `Starlette` 애플리케이션에 적용하여 실제 무거운 작업을 수행하게 합니다.

`Route`와 `WebSocketRoute` 클래스도 `middleware` 인수를 받으며, 이를 통해 단일 라우트에 미들웨어를 적용할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.routing import Route


routes = [
    Route(
        "/example",
        endpoint=...,
        middleware=[Middleware(GZipMiddleware)]
    )
]

app = Starlette(routes=routes)
```

`Router` 클래스에도 미들웨어를 적용할 수 있으며, 이를 통해 라우트 그룹에 미들웨어를 적용할 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.routing import Route, Router


routes = [
    Route("/example", endpoint=...),
    Route("/another", endpoint=...),
]

router = Router(routes=routes, middleware=[Middleware(GZipMiddleware)])
```

## 서드파티 미들웨어

#### [asgi-auth-github](https://github.com/simonw/asgi-auth-github)

이 미들웨어는 어떤 ASGI 애플리케이션에든 인증을 추가하여, 사용자가 GitHub 계정으로
([OAuth](https://developer.github.com/apps/building-oauth-apps/authorizing-oauth-apps/)를 통해) 로그인하도록 요구합니다.
접근은 특정 사용자나 특정 GitHub 조직 또는 팀의 구성원으로 제한할 수 있습니다.

#### [asgi-csrf](https://github.com/simonw/asgi-csrf)

CSRF 공격으로부터 보호하는 미들웨어. 이 미들웨어는 Double Submit Cookie 패턴을 구현합니다. 쿠키를 설정한 다음, csrftoken 숨김 폼 필드 또는 `x-csrftoken` HTTP 헤더와 비교합니다.

#### [AuthlibMiddleware](https://github.com/aogier/starlette-authlib)

[authlib의 jwt](https://docs.authlib.org/en/latest/jose/jwt.html) 모듈을 사용하는,
Starlette 세션 미들웨어를 그대로 대체할 수 있는 미들웨어.

#### [BugsnagMiddleware](https://github.com/ashinabraham/starlette-bugsnag)

예외를 [Bugsnag](https://www.bugsnag.com/)에 로깅하는 미들웨어 클래스.

#### [CSRFMiddleware](https://github.com/frankie567/starlette-csrf)

CSRF 공격으로부터 보호하는 미들웨어. 이 미들웨어는 Double Submit Cookie 패턴을 구현합니다. 쿠키를 설정한 다음, `x-csrftoken` HTTP 헤더와 비교합니다.

#### [EarlyDataMiddleware](https://github.com/HarrySky/starlette-early-data)

[TLSv1.3 조기 데이터(early data)](https://tools.ietf.org/html/rfc8470) 요청을 감지하고 거부하는 미들웨어와 데코레이터.

#### [PrometheusMiddleware](https://github.com/perdy/starlette-prometheus)

진행 중인 요청, 소요 시간 등 요청 및 응답과 관련된 Prometheus 메트릭을 수집하는 미들웨어 클래스.

#### [ProxyHeadersMiddleware](https://github.com/encode/uvicorn/blob/main/uvicorn/middleware/proxy_headers.py)

Uvicorn에는 프록시 서버를 사용할 때 `X-Forwarded-Proto`와 `X-Forwarded-For` 헤더를 기반으로
클라이언트 IP 주소를 판별하는 미들웨어 클래스가 포함되어 있습니다. 더 복잡한 프록시 설정에는 이 미들웨어를 조정해서 사용하고 싶을 수 있습니다.

#### [RateLimitMiddleware](https://github.com/abersheeran/asgi-ratelimit)

속도 제한 미들웨어. 정규 표현식으로 url을 매칭하고, 규칙이 유연하며, 폭넓게 사용자 정의할 수 있습니다. 사용하기 매우 쉽습니다.

#### [RequestIdMiddleware](https://github.com/snok/asgi-correlation-id)

요청 ID를 읽거나 생성하여 애플리케이션 로그에 붙이는 미들웨어 클래스.

#### [RollbarMiddleware](https://docs.rollbar.com/docs/starlette)

예외, 오류, 로그 메시지를 [Rollbar](https://www.rollbar.com)에 로깅하는 미들웨어 클래스.

#### [StarletteOpentracing](https://github.com/acidjunk/starlette-opentracing)

[OpenTracing.io](https://opentracing.io/) 호환 트레이서로 추적 정보를 내보내는 미들웨어 클래스로,
분산 애플리케이션을 프로파일링하고 모니터링하는 데 사용할 수 있습니다.

#### [SecureCookiesMiddleware](https://github.com/thearchitector/starlette-securecookies)

Starlette 애플리케이션에 자동 쿠키 암호화와 복호화를 추가하는 사용자 정의 가능한 미들웨어로,
기존의 쿠키 기반 미들웨어도 추가로 지원합니다.

#### [TimingMiddleware](https://github.com/steinnes/timing-asgi)

거쳐 가는 각 요청의 시간 정보(CPU 시간과 실제 경과 시간)를 내보내는 미들웨어 클래스.
이 시간 정보를 statsd 메트릭으로 내보내는 방법에 대한 예제도 포함되어 있습니다.

#### [WSGIMiddleware](https://github.com/abersheeran/a2wsgi)

WSGI 애플리케이션을 ASGI 애플리케이션으로 변환하는 미들웨어 클래스.
