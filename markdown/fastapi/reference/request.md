<!-- 원문: https://fastapi.tiangolo.com/reference/request/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `Request` 클래스

*경로 처리 함수*나 의존성의 매개변수를 `Request` 타입으로 선언하면 검증 등을 거치지 않고 원시 요청 객체에 직접 접근할 수 있습니다.

자세한 내용은 [Request 직접 사용하기에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/using-request-directly/)를 참고하세요.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import Request
```

!!! tip "팁"
    HTTP와 WebSockets 모두와 호환되는 의존성을 정의하려면 `Request`나 `WebSocket` 대신 `HTTPConnection`을 받는 매개변수를 정의할 수 있습니다.

<a id="starlette.requests.Request"></a>

## `fastapi.Request` {#fastapi.Request}

```python
Request(scope, receive=empty_receive, send=empty_send)
```

기반 클래스: `HTTPConnection[StateT]`

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L217-L224)의 소스 코드

<a id="starlette.requests.HTTPConnection.scope"></a>

### `scope` {#fastapi.Request.scope}

`instance-attribute`

```python
scope = scope
```

<a id="starlette.requests.HTTPConnection.app"></a>

### `app` {#fastapi.Request.app}

`property`

```python
app
```

<a id="starlette.requests.HTTPConnection.url"></a>

### `url` {#fastapi.Request.url}

`property`

```python
url
```

<a id="starlette.requests.HTTPConnection.base_url"></a>

### `base_url` {#fastapi.Request.base_url}

`property`

```python
base_url
```

<a id="starlette.requests.HTTPConnection.headers"></a>

### `headers` {#fastapi.Request.headers}

`property`

```python
headers
```

<a id="starlette.requests.HTTPConnection.query_params"></a>

### `query_params` {#fastapi.Request.query_params}

`property`

```python
query_params
```

<a id="starlette.requests.HTTPConnection.path_params"></a>

### `path_params` {#fastapi.Request.path_params}

`property`

```python
path_params
```

<a id="starlette.requests.HTTPConnection.cookies"></a>

### `cookies` {#fastapi.Request.cookies}

`property`

```python
cookies
```

<a id="starlette.requests.HTTPConnection.client"></a>

### `client` {#fastapi.Request.client}

`property`

```python
client
```

<a id="starlette.requests.HTTPConnection.session"></a>

### `session` {#fastapi.Request.session}

`property`

```python
session
```

<a id="starlette.requests.HTTPConnection.auth"></a>

### `auth` {#fastapi.Request.auth}

`property`

```python
auth
```

<a id="starlette.requests.HTTPConnection.user"></a>

### `user` {#fastapi.Request.user}

`property`

```python
user
```

<a id="starlette.requests.HTTPConnection.state"></a>

### `state` {#fastapi.Request.state}

`property`

```python
state
```

<a id="starlette.requests.Request.method"></a>

### `method` {#fastapi.Request.method}

`property`

```python
method
```

<a id="starlette.requests.Request.receive"></a>

### `receive` {#fastapi.Request.receive}

`property`

```python
receive
```

<a id="starlette.requests.HTTPConnection.url_for"></a>

### `url_for` {#fastapi.Request.url_for}

```python
url_for(name, /, **path_params)
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L198-L203)의 소스 코드

<a id="starlette.requests.Request.stream"></a>

### `stream` {#fastapi.Request.stream}

`async`

```python
stream()
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L234-L252)의 소스 코드

<a id="starlette.requests.Request.body"></a>

### `body` {#fastapi.Request.body}

`async`

```python
body()
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L254-L260)의 소스 코드

<a id="starlette.requests.Request.json"></a>

### `json` {#fastapi.Request.json}

`async`

```python
json()
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L262-L266)의 소스 코드

<a id="starlette.requests.Request.form"></a>

### `form` {#fastapi.Request.form}

```python
form(*, max_files=1000, max_fields=1000, max_part_size=1024 * 1024)
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L313-L322)의 소스 코드

<a id="starlette.requests.Request.close"></a>

### `close` {#fastapi.Request.close}

`async`

```python
close()
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L324-L326)의 소스 코드

<a id="starlette.requests.Request.is_disconnected"></a>

### `is_disconnected` {#fastapi.Request.is_disconnected}

`async`

```python
is_disconnected()
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L328-L340)의 소스 코드

<a id="starlette.requests.Request.send_push_promise"></a>

### `send_push_promise` {#fastapi.Request.send_push_promise}

`async`

```python
send_push_promise(path)
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L342-L348)의 소스 코드
