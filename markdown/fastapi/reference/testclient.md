<!-- 원문: https://fastapi.tiangolo.com/reference/testclient/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트 클라이언트 - `TestClient`

`TestClient` 클래스를 사용하면 실제 HTTP 및 소켓 연결을 만들지 않고 FastAPI 코드와 직접 통신하여 FastAPI 애플리케이션을 테스트할 수 있습니다.

자세한 내용은 [테스팅에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/testing/)를 참고하세요.

`fastapi.testclient`에서 직접 임포트할 수 있습니다.

```python
from fastapi.testclient import TestClient
```

<a id="starlette.testclient.TestClient"></a>

## `fastapi.testclient.TestClient` {#fastapi.testclient.TestClient}

```python
TestClient(
    app,
    base_url='http://testserver',
    raise_server_exceptions=True,
    root_path='',
    backend='asyncio',
    backend_options=None,
    cookies=None,
    headers=None,
    follow_redirects=True,
    client=('testclient', 50000),
)
```

기반 클래스: `httpx.Client`

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L390-L428)의 소스 코드

<a id="httpx._client.BaseClient.headers"></a>

### `headers` {#fastapi.testclient.TestClient.headers}

`property` `writable`

```python
headers
```

요청을 보낼 때 포함할 HTTP 헤더입니다.

<a id="httpx._client.BaseClient.follow_redirects"></a>

### `follow_redirects` {#fastapi.testclient.TestClient.follow_redirects}

`instance-attribute`

```python
follow_redirects = follow_redirects
```

<a id="httpx._client.BaseClient.max_redirects"></a>

### `max_redirects` {#fastapi.testclient.TestClient.max_redirects}

`instance-attribute`

```python
max_redirects = max_redirects
```

<a id="httpx._client.BaseClient.is_closed"></a>

### `is_closed` {#fastapi.testclient.TestClient.is_closed}

`property`

```python
is_closed
```

클라이언트가 닫혔는지 확인합니다.

<a id="httpx._client.BaseClient.trust_env"></a>

### `trust_env` {#fastapi.testclient.TestClient.trust_env}

`property`

```python
trust_env
```

<a id="httpx._client.BaseClient.timeout"></a>

### `timeout` {#fastapi.testclient.TestClient.timeout}

`property` `writable`

```python
timeout
```

<a id="httpx._client.BaseClient.event_hooks"></a>

### `event_hooks` {#fastapi.testclient.TestClient.event_hooks}

`property` `writable`

```python
event_hooks
```

<a id="httpx._client.BaseClient.auth"></a>

### `auth` {#fastapi.testclient.TestClient.auth}

`property` `writable`

```python
auth
```

요청 수준에서 전달된 것이 없을 때 사용하는 인증 클래스입니다.

[인증](https://www.python-httpx.org/quickstart/#authentication)도 참고하세요.

<a id="httpx._client.BaseClient.base_url"></a>

### `base_url` {#fastapi.testclient.TestClient.base_url}

`property` `writable`

```python
base_url
```

상대 URL로 요청을 보낼 때 사용할 기본 URL입니다.

<a id="httpx._client.BaseClient.cookies"></a>

### `cookies` {#fastapi.testclient.TestClient.cookies}

`property` `writable`

```python
cookies
```

요청을 보낼 때 포함할 쿠키 값입니다.

<a id="httpx._client.BaseClient.params"></a>

### `params` {#fastapi.testclient.TestClient.params}

`property` `writable`

```python
params
```

요청을 보낼 때 URL에 포함할 쿼리 매개변수입니다.

<a id="starlette.testclient.TestClient.task"></a>

### `task` {#fastapi.testclient.TestClient.task}

`instance-attribute`

```python
task
```

<a id="starlette.testclient.TestClient.portal"></a>

### `portal` {#fastapi.testclient.TestClient.portal}

`class-attribute` `instance-attribute`

```python
portal = None
```

<a id="starlette.testclient.TestClient.async_backend"></a>

### `async_backend` {#fastapi.testclient.TestClient.async_backend}

`instance-attribute`

```python
async_backend = _AsyncBackend(backend=backend, backend_options=backend_options or {})
```

<a id="starlette.testclient.TestClient.app"></a>

### `app` {#fastapi.testclient.TestClient.app}

`instance-attribute`

```python
app = asgi_app
```

<a id="starlette.testclient.TestClient.app_state"></a>

### `app_state` {#fastapi.testclient.TestClient.app_state}

`instance-attribute`

```python
app_state = {}
```

<a id="httpx._client.BaseClient.build_request"></a>

### `build_request` {#fastapi.testclient.TestClient.build_request}

```python
build_request(
    method,
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

요청 인스턴스를 만들어 반환합니다.

* `params`, `headers`, `cookies` 인수는 클라이언트에 설정된 값과 병합됩니다.
* `url` 인수는 클라이언트에 설정된 `base_url`과 병합됩니다.

[요청 인스턴스](https://www.python-httpx.org/advanced/clients/#request-instances)도 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L340-L389)의 소스 코드

<a id="httpx._client.Client.stream"></a>

### `stream` {#fastapi.testclient.TestClient.stream}

```python
stream(
    method,
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`httpx.request()`의 대안으로, 응답 본문을 한 번에 메모리에 로드하는 대신 스트리밍합니다.

**매개변수**: `httpx.request`를 참고하세요.

[스트리밍 응답](https://www.python-httpx.org/quickstart#streaming-responses)도 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L827-L877)의 소스 코드

<a id="httpx._client.Client.send"></a>

### `send` {#fastapi.testclient.TestClient.send}

```python
send(
    request,
    *,
    stream=False,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
)
```

요청을 보냅니다.

요청은 수정하지 않고 있는 그대로 전송됩니다.

보통은 클라이언트 수준의 구성이 요청에 병합되도록 `Client.build_request()`로 요청을 만들지만, 명시적인 `httpx.Request()`를 전달하는 것도 지원합니다.

[요청 인스턴스](https://www.python-httpx.org/advanced/clients/#request-instances)도 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L879-L928)의 소스 코드

<a id="httpx._client.Client.get"></a>

### `get` {#fastapi.testclient.TestClient.get}

```python
get(
    url,
    *,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`GET` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1036-L1063)의 소스 코드

<a id="httpx._client.Client.options"></a>

### `options` {#fastapi.testclient.TestClient.options}

```python
options(
    url,
    *,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`OPTIONS` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1065-L1092)의 소스 코드

<a id="httpx._client.Client.head"></a>

### `head` {#fastapi.testclient.TestClient.head}

```python
head(
    url,
    *,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`HEAD` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1094-L1121)의 소스 코드

<a id="httpx._client.Client.post"></a>

### `post` {#fastapi.testclient.TestClient.post}

```python
post(
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`POST` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1123-L1158)의 소스 코드

<a id="httpx._client.Client.put"></a>

### `put` {#fastapi.testclient.TestClient.put}

```python
put(
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`PUT` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1160-L1195)의 소스 코드

<a id="httpx._client.Client.patch"></a>

### `patch` {#fastapi.testclient.TestClient.patch}

```python
patch(
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`PATCH` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1197-L1232)의 소스 코드

<a id="httpx._client.Client.delete"></a>

### `delete` {#fastapi.testclient.TestClient.delete}

```python
delete(
    url,
    *,
    params=None,
    headers=None,
    cookies=None,
    auth=USE_CLIENT_DEFAULT,
    follow_redirects=USE_CLIENT_DEFAULT,
    timeout=USE_CLIENT_DEFAULT,
    extensions=None,
)
```

`DELETE` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참고하세요.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1234-L1261)의 소스 코드

<a id="httpx._client.Client.close"></a>

### `close` {#fastapi.testclient.TestClient.close}

```python
close()
```

전송 계층(transport)과 프록시를 닫습니다.

[`httpx/_client.py`](https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L1263-L1273)의 소스 코드

<a id="starlette.testclient.TestClient.request"></a>

### `request` {#fastapi.testclient.TestClient.request}

```python
request(
    method,
    url,
    *,
    content=None,
    data=None,
    files=None,
    json=None,
    params=None,
    headers=None,
    cookies=None,
    auth=httpx._client.USE_CLIENT_DEFAULT,
    follow_redirects=httpx._client.USE_CLIENT_DEFAULT,
    timeout=httpx._client.USE_CLIENT_DEFAULT,
    extensions=None,
)
```

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L438-L477)의 소스 코드

<a id="starlette.testclient.TestClient.websocket_connect"></a>

### `websocket_connect` {#fastapi.testclient.TestClient.websocket_connect}

```python
websocket_connect(url, subprotocols=None, **kwargs)
```

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L479-L500)의 소스 코드

<a id="starlette.testclient.TestClient.lifespan"></a>

### `lifespan` {#fastapi.testclient.TestClient.lifespan}

`async`

```python
lifespan()
```

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L530-L535)의 소스 코드

<a id="starlette.testclient.TestClient.wait_startup"></a>

### `wait_startup` {#fastapi.testclient.TestClient.wait_startup}

`async`

```python
wait_startup()
```

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L537-L552)의 소스 코드

<a id="starlette.testclient.TestClient.wait_shutdown"></a>

### `wait_shutdown` {#fastapi.testclient.TestClient.wait_shutdown}

`async`

```python
wait_shutdown()
```

[`starlette/testclient.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/testclient.py#L554-L568)의 소스 코드
