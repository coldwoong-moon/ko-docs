<!-- 원문: https://fastapi.tiangolo.com/reference/exceptions/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 예외 - `HTTPException`과 `WebSocketException`

클라이언트에 오류를 표시하기 위해 발생시킬 수 있는 예외입니다.

예외를 발생시키면 일반적인 Python에서처럼 나머지 실행이 중단됩니다. 이렇게 하면 코드의 어디에서든 이 예외를 발생시켜 요청을 중단하고 클라이언트에 오류를 표시할 수 있습니다.

다음을 사용할 수 있습니다.

* `HTTPException`
* `WebSocketException`

이 예외들은 `fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import HTTPException, WebSocketException
```

<a id="fastapi.exceptions.HTTPException"></a>

## `fastapi.HTTPException` {#fastapi.HTTPException}

```python
HTTPException(status_code, detail=None, headers=None)
```

기반 클래스: `StarletteHTTPException`

클라이언트에 오류를 표시하기 위해 직접 작성한 코드에서 발생시킬 수 있는 HTTP 예외입니다.

클라이언트 오류, 잘못된 인증, 잘못된 데이터 등을 위한 것입니다. 코드의 서버 오류를 위한 것이 아닙니다.

자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/)를 참고하세요.

#### 예제

```python
from fastapi import FastAPI, HTTPException

app = FastAPI()

items = {"foo": "The Foo Wrestlers"}

@app.get("/items/{item_id}")
async def read_item(item_id: str):
    if item_id not in items:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"item": items[item_id]}
```

**매개변수:**

- **`status_code`** (`int`)

    클라이언트로 보낼 HTTP 상태 코드입니다.

    자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/#use-httpexception)를 참고하세요.

- **`detail`** (`Any`) (기본값: `None`)

    JSON 응답의 `detail` 키에 담아 클라이언트로 보낼 임의의 데이터입니다.

    자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/#use-httpexception)를 참고하세요.

- **`headers`** (`Mapping[str, str] | None`) (기본값: `None`)

    응답에서 클라이언트로 보낼 임의의 헤더입니다.

    자세한 내용은 [오류 처리에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/handling-errors/#add-custom-headers)를 참고하세요.

[`fastapi/exceptions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/exceptions.py#L45-L83)의 소스 코드

<a id="starlette.exceptions.HTTPException.status_code"></a>

### `status_code` {#fastapi.HTTPException.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.exceptions.HTTPException.detail"></a>

### `detail` {#fastapi.HTTPException.detail}

`instance-attribute`

```python
detail = detail
```

<a id="starlette.exceptions.HTTPException.headers"></a>

### `headers` {#fastapi.HTTPException.headers}

`instance-attribute`

```python
headers = headers
```

<a id="fastapi.exceptions.WebSocketException"></a>

## `fastapi.WebSocketException` {#fastapi.WebSocketException}

```python
WebSocketException(code, reason=None)
```

기반 클래스: `StarletteWebSocketException`

클라이언트에 오류를 표시하기 위해 직접 작성한 코드에서 발생시킬 수 있는 웹소켓 예외입니다.

클라이언트 오류, 잘못된 인증, 잘못된 데이터 등을 위한 것입니다. 코드의 서버 오류를 위한 것이 아닙니다.

자세한 내용은 [WebSockets에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/websockets/)를 참고하세요.

#### 예제

```python
from typing import Annotated

from fastapi import (
    Cookie,
    FastAPI,
    WebSocket,
    WebSocketException,
    status,
)

app = FastAPI()

@app.websocket("/items/{item_id}/ws")
async def websocket_endpoint(
    *,
    websocket: WebSocket,
    session: Annotated[str | None, Cookie()] = None,
    item_id: str,
):
    if session is None:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Session cookie is: {session}")
        await websocket.send_text(f"Message text was: {data}, for item ID: {item_id}")
```

**매개변수:**

- **`code`** (`int`)

    [명세에 정의된 유효한 코드](https://datatracker.ietf.org/doc/html/rfc6455#section-7.4.1) 중 하나인 종료 코드입니다.

- **`reason`** (`str | None`) (기본값: `None`)

    웹소켓 연결을 닫는 이유입니다.

    UTF-8로 인코딩된 데이터입니다. 이유를 어떻게 해석할지는 애플리케이션에 달려 있으며 웹소켓 명세에서는 지정하지 않습니다.

    사람이 읽을 수 있거나 클라이언트 코드 등이 해석할 수 있는 텍스트를 포함할 수 있습니다.

[`fastapi/exceptions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/exceptions.py#L128-L154)의 소스 코드

<a id="starlette.exceptions.WebSocketException.code"></a>

### `code` {#fastapi.WebSocketException.code}

`instance-attribute`

```python
code = code
```

<a id="starlette.exceptions.WebSocketException.reason"></a>

### `reason` {#fastapi.WebSocketException.reason}

`instance-attribute`

```python
reason = reason or ''
```
