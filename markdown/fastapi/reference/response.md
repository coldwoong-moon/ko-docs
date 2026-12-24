<!-- 원문: https://fastapi.tiangolo.com/reference/response/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `Response` 클래스

*경로 처리 함수*나 의존성의 매개변수를 `Response` 타입으로 선언하면 헤더나 쿠키와 같은 응답 데이터를 설정할 수 있습니다.

직접 사용하여 인스턴스를 만들고 *경로 처리*에서 반환할 수도 있습니다.

자세한 내용은 [사용자 정의 Response 반환에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/response-directly/#returning-a-custom-response)를 참고하세요.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import Response
```

<a id="starlette.responses.Response"></a>

## `fastapi.Response` {#fastapi.Response}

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

<a id="starlette.responses.Response.media_type"></a>

### `media_type` {#fastapi.Response.media_type}

`class-attribute` `instance-attribute`

```python
media_type = None
```

<a id="starlette.responses.Response.charset"></a>

### `charset` {#fastapi.Response.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

<a id="starlette.responses.Response.status_code"></a>

### `status_code` {#fastapi.Response.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.Response.background"></a>

### `background` {#fastapi.Response.background}

`instance-attribute`

```python
background = background
```

<a id="starlette.responses.Response.body"></a>

### `body` {#fastapi.Response.body}

`instance-attribute`

```python
body = self.render(content)
```

<a id="starlette.responses.Response.headers"></a>

### `headers` {#fastapi.Response.headers}

`property`

```python
headers
```

<a id="starlette.responses.Response.render"></a>

### `render` {#fastapi.Response.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

<a id="starlette.responses.Response.init_headers"></a>

### `init_headers` {#fastapi.Response.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

<a id="starlette.responses.Response.set_cookie"></a>

### `set_cookie` {#fastapi.Response.set_cookie}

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

### `delete_cookie` {#fastapi.Response.delete_cookie}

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
