<!-- 원문: https://fastapi.tiangolo.com/reference/httpconnection/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# `HTTPConnection` 클래스

HTTP와 WebSockets 모두와 호환되는 의존성을 정의하려면 `Request`나 `WebSocket` 대신 `HTTPConnection`을 받는 매개변수를 정의할 수 있습니다.

`fastapi.requests`에서 임포트할 수 있습니다.

```python
from fastapi.requests import HTTPConnection
```

<a id="starlette.requests.HTTPConnection"></a>

## `fastapi.requests.HTTPConnection` {#fastapi.requests.HTTPConnection}

```python
HTTPConnection(scope, receive=None)
```

기반 클래스: `Mapping[str, Any]`, `Generic[StateT]`

들어오는 HTTP 연결의 기본 클래스로, `Request`와 `WebSocket` 모두에 공통된 기능을 제공하는 데 사용합니다.

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L86-L88)의 소스 코드

<a id="starlette.requests.HTTPConnection.scope"></a>

### `scope` {#fastapi.requests.HTTPConnection.scope}

`instance-attribute`

```python
scope = scope
```

<a id="starlette.requests.HTTPConnection.app"></a>

### `app` {#fastapi.requests.HTTPConnection.app}

`property`

```python
app
```

<a id="starlette.requests.HTTPConnection.url"></a>

### `url` {#fastapi.requests.HTTPConnection.url}

`property`

```python
url
```

<a id="starlette.requests.HTTPConnection.base_url"></a>

### `base_url` {#fastapi.requests.HTTPConnection.base_url}

`property`

```python
base_url
```

<a id="starlette.requests.HTTPConnection.headers"></a>

### `headers` {#fastapi.requests.HTTPConnection.headers}

`property`

```python
headers
```

<a id="starlette.requests.HTTPConnection.query_params"></a>

### `query_params` {#fastapi.requests.HTTPConnection.query_params}

`property`

```python
query_params
```

<a id="starlette.requests.HTTPConnection.path_params"></a>

### `path_params` {#fastapi.requests.HTTPConnection.path_params}

`property`

```python
path_params
```

<a id="starlette.requests.HTTPConnection.cookies"></a>

### `cookies` {#fastapi.requests.HTTPConnection.cookies}

`property`

```python
cookies
```

<a id="starlette.requests.HTTPConnection.client"></a>

### `client` {#fastapi.requests.HTTPConnection.client}

`property`

```python
client
```

<a id="starlette.requests.HTTPConnection.session"></a>

### `session` {#fastapi.requests.HTTPConnection.session}

`property`

```python
session
```

<a id="starlette.requests.HTTPConnection.auth"></a>

### `auth` {#fastapi.requests.HTTPConnection.auth}

`property`

```python
auth
```

<a id="starlette.requests.HTTPConnection.user"></a>

### `user` {#fastapi.requests.HTTPConnection.user}

`property`

```python
user
```

<a id="starlette.requests.HTTPConnection.state"></a>

### `state` {#fastapi.requests.HTTPConnection.state}

`property`

```python
state
```

<a id="starlette.requests.HTTPConnection.url_for"></a>

### `url_for` {#fastapi.requests.HTTPConnection.url_for}

```python
url_for(name, /, **path_params)
```

[`starlette/requests.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/requests.py#L198-L203)의 소스 코드
