<!-- 원문: https://fastapi.tiangolo.com/reference/responses/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 정의 응답 클래스 - 파일, HTML, 리디렉션, 스트리밍 등

인스턴스를 만들어 *경로 처리*에서 직접 반환할 수 있는 여러 사용자 정의 응답 클래스가 있습니다.

자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/)를 참고하세요.

`fastapi.responses`에서 직접 임포트할 수 있습니다.

```python
from fastapi.responses import (
    FileResponse,
    HTMLResponse,
    JSONResponse,
    ORJSONResponse,
    PlainTextResponse,
    RedirectResponse,
    Response,
    StreamingResponse,
    UJSONResponse,
)
```

## FastAPI 응답

JSON 성능을 최적화하기 위한 사용자 정의 FastAPI 응답 클래스가 두 개 있었습니다.

하지만 이제 [응답 모델 - 반환 타입](https://fastapi.tiangolo.com/tutorial/response-model/)을 사용하면 더 나은 성능을 얻을 수 있으므로 이 클래스들은 사용 중단되었습니다.

그렇게 하면 Pydantic이 Rust 쪽에서 데이터를 JSON 바이트로 직렬화하므로 이러한 사용자 정의 JSON 응답보다 더 나은 성능을 얻습니다.

자세한 내용은 [사용자 정의 응답 - HTML, Stream, 파일, 기타 - `orjson` 또는 응답 모델](https://fastapi.tiangolo.com/advanced/custom-response/#orjson-or-response-model)을 참고하세요.

## `fastapi.responses.UJSONResponse` {#fastapi.responses.UJSONResponse}

```python
UJSONResponse(
    content,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `JSONResponse`

ujson 라이브러리를 사용하여 데이터를 JSON으로 직렬화하는 JSON 응답입니다.

**사용 중단**: `UJSONResponse`는 사용 중단되었습니다. 이제 FastAPI는 반환 타입이나 응답 모델이 설정되어 있으면 Pydantic을 통해 데이터를 JSON 바이트로 직접 직렬화합니다. 이 방식이 더 빠르며 사용자 정의 응답 클래스도 필요하지 않습니다.

자세한 내용은 [사용자 정의 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#orjson-or-response-model)와 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

**참고**: `ujson`은 FastAPI에 포함되어 있지 않으므로 별도로 설치해야 합니다. 예: `pip install ujson`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L186-L194)의 소스 코드

<a id="starlette.responses.Response.charset"></a>

### `charset` {#fastapi.responses.UJSONResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

<a id="starlette.responses.Response.status_code"></a>

### `status_code` {#fastapi.responses.UJSONResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.JSONResponse.media_type"></a>

### `media_type` {#fastapi.responses.UJSONResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'application/json'
```

<a id="starlette.responses.Response.body"></a>

### `body` {#fastapi.responses.UJSONResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

<a id="starlette.responses.Response.background"></a>

### `background` {#fastapi.responses.UJSONResponse.background}

`instance-attribute`

```python
background = background
```

<a id="starlette.responses.Response.headers"></a>

### `headers` {#fastapi.responses.UJSONResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.UJSONResponse.render}

```python
render(content)
```

[`fastapi/responses.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/responses.py#L64-L66)의 소스 코드

<a id="starlette.responses.Response.init_headers"></a>

### `init_headers` {#fastapi.responses.UJSONResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

<a id="starlette.responses.Response.set_cookie"></a>

### `set_cookie` {#fastapi.responses.UJSONResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

<a id="starlette.responses.Response.delete_cookie"></a>

### `delete_cookie` {#fastapi.responses.UJSONResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

## `fastapi.responses.ORJSONResponse` {#fastapi.responses.ORJSONResponse}

```python
ORJSONResponse(
    content,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `JSONResponse`

orjson 라이브러리를 사용하여 데이터를 JSON으로 직렬화하는 JSON 응답입니다.

**사용 중단**: `ORJSONResponse`는 사용 중단되었습니다. 이제 FastAPI는 반환 타입이나 응답 모델이 설정되어 있으면 Pydantic을 통해 데이터를 JSON 바이트로 직접 직렬화합니다. 이 방식이 더 빠르며 사용자 정의 응답 클래스도 필요하지 않습니다.

자세한 내용은 [사용자 정의 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/#orjson-or-response-model)와 [응답 모델에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

**참고**: `orjson`은 FastAPI에 포함되어 있지 않으므로 별도로 설치해야 합니다. 예: `pip install orjson`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L186-L194)의 소스 코드

### `charset` {#fastapi.responses.ORJSONResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.ORJSONResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

### `media_type` {#fastapi.responses.ORJSONResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'application/json'
```

### `body` {#fastapi.responses.ORJSONResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.ORJSONResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.ORJSONResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.ORJSONResponse.render}

```python
render(content)
```

[`fastapi/responses.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/responses.py#L94-L98)의 소스 코드

### `init_headers` {#fastapi.responses.ORJSONResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.ORJSONResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.ORJSONResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

## Starlette 응답

모든 응답에 관한 자세한 내용은 [사용자 정의 응답에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/custom-response/)와 [응답에 관한 Starlette 문서](https://starlette.dev/responses/)를 참고하세요.

<a id="starlette.responses.FileResponse"></a>

## `fastapi.responses.FileResponse` {#fastapi.responses.FileResponse}

```python
FileResponse(
    path,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
    filename=None,
    stat_result=None,
    content_disposition_type='attachment',
)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L302-L331)의 소스 코드

<a id="starlette.responses.FileResponse.chunk_size"></a>

### `chunk_size` {#fastapi.responses.FileResponse.chunk_size}

`class-attribute` `instance-attribute`

```python
chunk_size = 64 * 1024
```

### `charset` {#fastapi.responses.FileResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

<a id="starlette.responses.FileResponse.status_code"></a>

### `status_code` {#fastapi.responses.FileResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.FileResponse.media_type"></a>

### `media_type` {#fastapi.responses.FileResponse.media_type}

`instance-attribute`

```python
media_type = media_type
```

### `body` {#fastapi.responses.FileResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

<a id="starlette.responses.FileResponse.background"></a>

### `background` {#fastapi.responses.FileResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.FileResponse.headers}

`property`

```python
headers
```

<a id="starlette.responses.Response.render"></a>

### `render` {#fastapi.responses.FileResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.FileResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.FileResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.FileResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.HTMLResponse"></a>

## `fastapi.responses.HTMLResponse` {#fastapi.responses.HTMLResponse}

```python
HTMLResponse(
    content=None,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L33-L46)의 소스 코드

### `charset` {#fastapi.responses.HTMLResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.HTMLResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.HTMLResponse.media_type"></a>

### `media_type` {#fastapi.responses.HTMLResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'text/html'
```

### `body` {#fastapi.responses.HTMLResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.HTMLResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.HTMLResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.HTMLResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.HTMLResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.HTMLResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.HTMLResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.JSONResponse"></a>

## `fastapi.responses.JSONResponse` {#fastapi.responses.JSONResponse}

```python
JSONResponse(
    content,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L186-L194)의 소스 코드

### `charset` {#fastapi.responses.JSONResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.JSONResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

### `media_type` {#fastapi.responses.JSONResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'application/json'
```

### `body` {#fastapi.responses.JSONResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.JSONResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.JSONResponse.headers}

`property`

```python
headers
```

<a id="starlette.responses.JSONResponse.render"></a>

### `render` {#fastapi.responses.JSONResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L196-L203)의 소스 코드

### `init_headers` {#fastapi.responses.JSONResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.JSONResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.JSONResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.PlainTextResponse"></a>

## `fastapi.responses.PlainTextResponse` {#fastapi.responses.PlainTextResponse}

```python
PlainTextResponse(
    content=None,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L33-L46)의 소스 코드

### `charset` {#fastapi.responses.PlainTextResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.PlainTextResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.PlainTextResponse.media_type"></a>

### `media_type` {#fastapi.responses.PlainTextResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'text/plain'
```

### `body` {#fastapi.responses.PlainTextResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.PlainTextResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.PlainTextResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.PlainTextResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.PlainTextResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.PlainTextResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.PlainTextResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.RedirectResponse"></a>

## `fastapi.responses.RedirectResponse` {#fastapi.responses.RedirectResponse}

```python
RedirectResponse(url, status_code=307, headers=None, background=None)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L207-L215)의 소스 코드

### `charset` {#fastapi.responses.RedirectResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.RedirectResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.Response.media_type"></a>

### `media_type` {#fastapi.responses.RedirectResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = None
```

### `body` {#fastapi.responses.RedirectResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.RedirectResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.RedirectResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.RedirectResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.RedirectResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.RedirectResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.RedirectResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.Response"></a>

## `fastapi.responses.Response` {#fastapi.responses.Response}

```python
Response(
    content=None,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L33-L46)의 소스 코드

### `charset` {#fastapi.responses.Response.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

### `status_code` {#fastapi.responses.Response.status_code}

`instance-attribute`

```python
status_code = status_code
```

### `media_type` {#fastapi.responses.Response.media_type}

`class-attribute` `instance-attribute`

```python
media_type = None
```

### `body` {#fastapi.responses.Response.body}

`instance-attribute`

```python
body = self.render(content)
```

### `background` {#fastapi.responses.Response.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.Response.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.Response.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.Response.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.Response.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.Response.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드

<a id="starlette.responses.StreamingResponse"></a>

## `fastapi.responses.StreamingResponse` {#fastapi.responses.StreamingResponse}

```python
StreamingResponse(
    content,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `Response`

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L227-L242)의 소스 코드

<a id="starlette.responses.StreamingResponse.body_iterator"></a>

### `body_iterator` {#fastapi.responses.StreamingResponse.body_iterator}

`instance-attribute`

```python
body_iterator
```

### `charset` {#fastapi.responses.StreamingResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

<a id="starlette.responses.StreamingResponse.status_code"></a>

### `status_code` {#fastapi.responses.StreamingResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.StreamingResponse.media_type"></a>

### `media_type` {#fastapi.responses.StreamingResponse.media_type}

`instance-attribute`

```python
media_type = self.media_type if media_type is None else media_type
```

### `body` {#fastapi.responses.StreamingResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

<a id="starlette.responses.StreamingResponse.background"></a>

### `background` {#fastapi.responses.StreamingResponse.background}

`instance-attribute`

```python
background = background
```

### `headers` {#fastapi.responses.StreamingResponse.headers}

`property`

```python
headers
```

### `render` {#fastapi.responses.StreamingResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

### `init_headers` {#fastapi.responses.StreamingResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

### `set_cookie` {#fastapi.responses.StreamingResponse.set_cookie}

```python
set_cookie(
    key,
    value='',
    max_age=None,
    expires=None,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L89-L132)의 소스 코드

### `delete_cookie` {#fastapi.responses.StreamingResponse.delete_cookie}

```python
delete_cookie(
    key,
    path='/',
    domain=None,
    secure=False,
    httponly=False,
    samesite='lax',
    partitioned=False,
)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L134-L154)의 소스 코드
