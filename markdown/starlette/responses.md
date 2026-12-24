<!-- 원문: https://starlette.dev/responses/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 `send` 채널로 적절한 ASGI 메시지를 돌려보내는 일을 처리하는
몇 가지 응답 클래스가 있습니다.

### Response

시그니처: `Response(content, status_code=200, headers=None, media_type=None)`

* `content` - 문자열 또는 바이트 문자열.
* `status_code` - 정수 HTTP 상태 코드.
* `headers` - 문자열로 이루어진 딕셔너리.
* `media_type` - 미디어 타입을 나타내는 문자열. 예: "text/html"

Starlette은 Content-Length 헤더를 자동으로 포함합니다. 또한 media_type에
기반한 Content-Type 헤더도 포함하며, `media_type`에 문자 집합이 이미 지정되어 있지 않으면
텍스트 타입에 문자 집합을 덧붙입니다.

응답을 인스턴스화한 다음에는 ASGI 애플리케이션 인스턴스로 호출하여
전송할 수 있습니다.

```python
from starlette.responses import Response


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = Response('Hello, world!', media_type='text/plain')
    await response(scope, receive, send)
```
#### 쿠키 설정

Starlette은 응답 객체에 쿠키를 설정할 수 있는 `set_cookie` 메서드를 제공합니다.

시그니처: `Response.set_cookie(key, value, max_age=None, expires=None, path="/", domain=None, secure=False, httponly=False, samesite="lax", partitioned=False)`

* `key` - 쿠키의 키가 될 문자열.
* `value` - 쿠키의 값이 될 문자열.
* `max_age` - 쿠키의 수명을 초 단위로 정의하는 정수. 음의 정수나 값 `0`은 쿠키를 즉시 폐기합니다. `Optional`
* `expires` - 쿠키가 만료될 때까지의 초 수를 정의하는 정수 또는 datetime. `Optional`
* `path` - 쿠키가 적용될 라우트의 부분집합을 지정하는 문자열. `Optional`
* `domain` - 쿠키가 유효한 도메인을 지정하는 문자열. `Optional`
* `secure` - 요청이 SSL과 HTTPS 프로토콜을 사용하는 경우에만 쿠키를 서버로 전송함을 나타내는 bool. `Optional`
* `httponly` - JavaScript에서 `Document.cookie` 프로퍼티, `XMLHttpRequest` 또는 `Request` API를 통해 쿠키에 접근할 수 없음을 나타내는 bool. `Optional`
* `samesite` - 쿠키의 samesite 전략을 지정하는 문자열. 유효한 값은 `'lax'`, `'strict'`, `'none'`입니다. 기본값은 `'lax'`입니다. `Optional`
* `partitioned` - 이 크로스 사이트 쿠키를 처음 설정된 것과 동일한 최상위 컨텍스트에서만 사용할 수 있어야 함을 사용자 에이전트에 알리는 bool. Python 3.14 이상에서만 사용할 수 있으며, 그렇지 않으면 오류가 발생합니다. `Optional`

#### 쿠키 삭제

반대로 Starlette은 설정된 쿠키를 수동으로 만료시키는 `delete_cookie` 메서드도 제공합니다.

시그니처: `Response.delete_cookie(key, path='/', domain=None, secure=False, httponly=False, samesite="lax", partitioned=False)`

Python 3.14 이상에서 파티션된 쿠키를 삭제하려면 다음과 같이 합니다.

```python
from starlette.responses import Response

response = Response()
response.delete_cookie("session", secure=True, samesite="none", partitioned=True)
```

현재 파티션의 쿠키를 만료시키려면 `partitioned=True`를 전달하세요. 기본값은 `False`입니다.
동일한 최상위 사이트 컨텍스트 안에서, 원래 쿠키와 같은 `path`와 `domain`을 사용하세요.
크로스 사이트 요청에는 `samesite="none"`을 사용하세요.

!!! warning "파티션된 쿠키에는 Secure가 필요합니다"
    HTTPS에서 파티션된 쿠키를 삭제할 때는 `secure=True`를 전달하세요.
    브라우저는 `Secure` 없이 `Partitioned`가 포함된 만료 헤더를 거부합니다.


### HTMLResponse

텍스트나 바이트를 받아 HTML 응답을 반환합니다.

```python
from starlette.responses import HTMLResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = HTMLResponse('<html><body><h1>Hello, world!</h1></body></html>')
    await response(scope, receive, send)
```

### PlainTextResponse

텍스트나 바이트를 받아 일반 텍스트 응답을 반환합니다.

```python
from starlette.responses import PlainTextResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = PlainTextResponse('Hello, world!')
    await response(scope, receive, send)
```

### JSONResponse

데이터를 받아 `application/json`으로 인코딩된 응답을 반환합니다.

```python
from starlette.responses import JSONResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = JSONResponse({'hello': 'world'})
    await response(scope, receive, send)
```

#### 사용자 정의 JSON 직렬화

JSON 직렬화를 세밀하게 제어해야 한다면 `JSONResponse`의 하위 클래스를 만들고
`render` 메서드를 재정의하면 됩니다.

예를 들어 [orjson](https://pypi.org/project/orjson/)과 같은
서드파티 JSON 라이브러리를 사용하려면 다음과 같이 합니다.

```python
from typing import Any

import orjson
from starlette.responses import JSONResponse


class OrjsonResponse(JSONResponse):
    def render(self, content: Any) -> bytes:
        return orjson.dumps(content)
```

일반적으로는 특정 엔드포인트를 미세하게 최적화하거나 비표준 객체 타입을 직렬화해야
하는 경우가 아니라면 *아마도* 기본적으로 `JSONResponse`를 계속 사용하는 것이
좋을 것입니다.

### RedirectResponse

HTTP 리디렉션을 반환합니다. 기본적으로 307 상태 코드를 사용합니다.

```python
from starlette.responses import PlainTextResponse, RedirectResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    if scope['path'] != '/':
        response = RedirectResponse(url='/')
    else:
        response = PlainTextResponse('Hello, world!')
    await response(scope, receive, send)
```

### StreamingResponse

비동기 제너레이터 또는 일반 제너레이터/이터레이터를 받아 응답 본문을 스트리밍합니다.

```python
from starlette.responses import StreamingResponse
import asyncio


async def slow_numbers(minimum, maximum):
    yield '<html><body><ul>'
    for number in range(minimum, maximum + 1):
        yield '<li>%d</li>' % number
        await asyncio.sleep(0.5)
    yield '</ul></body></html>'


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    generator = slow_numbers(1, 10)
    response = StreamingResponse(generator, media_type='text/html')
    await response(scope, receive, send)
```

(`open()`으로 생성되는 것과 같은) <a href="https://docs.python.org/3/glossary.html#term-file-like-object" target="_blank">파일류</a> 객체는 일반 이터레이터라는 점을 기억하세요. 따라서 `StreamingResponse`에서 직접 반환할 수 있습니다.

### FileResponse

파일을 응답으로 비동기 스트리밍합니다.

인스턴스화할 때 다른 응답 타입과는 다른 인수들을 받습니다.

* `path` - 스트리밍할 파일의 경로.
* `headers` - 포함할 사용자 정의 헤더(딕셔너리).
* `media_type` - 미디어 타입을 나타내는 문자열. 설정하지 않으면 파일 이름이나 경로로 미디어 타입을 추론합니다.
* `filename` - 설정하면 응답의 `Content-Disposition`에 포함됩니다.
* `content_disposition_type` - 응답의 `Content-Disposition`에 포함됩니다. "attachment"(기본값) 또는 "inline"으로 설정할 수 있습니다.

파일 응답에는 적절한 `Content-Length`, `Last-Modified`, `ETag` 헤더가 포함됩니다.

```python
from starlette.responses import FileResponse


async def app(scope, receive, send):
    assert scope['type'] == 'http'
    response = FileResponse('statics/favicon.ico')
    await response(scope, receive, send)
```

파일 응답은 [HTTP 범위 요청](https://developer.mozilla.org/en-US/docs/Web/HTTP/Range_requests)도 지원합니다.

파일이 존재하면 응답에 `Accept-Ranges: bytes` 헤더가 포함됩니다. 현재는 `bytes`
범위 단위만 지원됩니다.

요청에 `Range` 헤더가 있고 파일이 존재하면, 응답은 요청된 바이트 범위를 담은 `206 Partial Content` 응답이
됩니다. 범위가 유효하지 않으면 응답은 `416 Range Not Satisfiable` 응답이 됩니다.

## 서드파티 응답

#### [EventSourceResponse](https://github.com/sysid/sse-starlette)

[서버 전송 이벤트(Server-Sent Events)](https://html.spec.whatwg.org/multipage/server-sent-events.html)를 구현하는 응답 클래스입니다. 웹소켓의 복잡함 없이 서버에서 클라이언트로 이벤트를 스트리밍할 수 있게 해 줍니다.
