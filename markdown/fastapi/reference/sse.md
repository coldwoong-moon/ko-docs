<!-- 원문: https://fastapi.tiangolo.com/reference/sse/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버 전송 이벤트 - `EventSourceResponse`와 `ServerSentEvent`

서버 전송 이벤트(SSE)를 스트리밍하려면 *경로 처리 함수*에서 `yield`를 사용하고 `response_class=EventSourceResponse`를 설정합니다.

`event`, `id`, `retry`, `comment`와 같은 SSE 필드를 설정해야 하면 일반 데이터 대신 `ServerSentEvent` 객체를 `yield`할 수 있습니다.

자세한 내용은 [서버 전송 이벤트(SSE)에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/server-sent-events/)를 참고하세요.

`fastapi.sse`에서 직접 임포트할 수 있습니다.

```python
from fastapi.sse import EventSourceResponse, ServerSentEvent
```

## `fastapi.sse.EventSourceResponse` {#fastapi.sse.EventSourceResponse}

```python
EventSourceResponse(
    content,
    status_code=200,
    headers=None,
    media_type=None,
    background=None,
)
```

기반 클래스: `StreamingResponse`

`text/event-stream` 미디어 타입의 스트리밍 응답입니다.

`yield`를 사용하는 *경로 처리*에서 `response_class=EventSourceResponse`로 사용하여 서버 전송 이벤트(SSE) 응답을 활성화합니다.

**모든 HTTP 메서드**(`GET`, `POST` 등)에서 작동하므로 `POST`로 SSE를 스트리밍하는 MCP와 같은 프로토콜과 호환됩니다.

실제 인코딩 로직은 FastAPI 라우팅 계층에 있습니다. 이 클래스는 주로 표시자 역할을 하며 올바른 `Content-Type`을 설정합니다.

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L227-L242)의 소스 코드

### `media_type` {#fastapi.sse.EventSourceResponse.media_type}

`class-attribute` `instance-attribute`

```python
media_type = 'text/event-stream'
```

<a id="starlette.responses.Response.charset"></a>

### `charset` {#fastapi.sse.EventSourceResponse.charset}

`class-attribute` `instance-attribute`

```python
charset = 'utf-8'
```

<a id="starlette.responses.StreamingResponse.status_code"></a>

### `status_code` {#fastapi.sse.EventSourceResponse.status_code}

`instance-attribute`

```python
status_code = status_code
```

<a id="starlette.responses.StreamingResponse.background"></a>

### `background` {#fastapi.sse.EventSourceResponse.background}

`instance-attribute`

```python
background = background
```

<a id="starlette.responses.Response.body"></a>

### `body` {#fastapi.sse.EventSourceResponse.body}

`instance-attribute`

```python
body = self.render(content)
```

<a id="starlette.responses.Response.headers"></a>

### `headers` {#fastapi.sse.EventSourceResponse.headers}

`property`

```python
headers
```

<a id="starlette.responses.StreamingResponse.body_iterator"></a>

### `body_iterator` {#fastapi.sse.EventSourceResponse.body_iterator}

`instance-attribute`

```python
body_iterator
```

<a id="starlette.responses.Response.render"></a>

### `render` {#fastapi.sse.EventSourceResponse.render}

```python
render(content)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L48-L53)의 소스 코드

<a id="starlette.responses.Response.init_headers"></a>

### `init_headers` {#fastapi.sse.EventSourceResponse.init_headers}

```python
init_headers(headers=None)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L55-L81)의 소스 코드

<a id="starlette.responses.Response.set_cookie"></a>

### `set_cookie` {#fastapi.sse.EventSourceResponse.set_cookie}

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

### `delete_cookie` {#fastapi.sse.EventSourceResponse.delete_cookie}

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

<a id="starlette.responses.StreamingResponse.listen_for_disconnect"></a>

### `listen_for_disconnect` {#fastapi.sse.EventSourceResponse.listen_for_disconnect}

`async`

```python
listen_for_disconnect(receive)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L244-L248)의 소스 코드

<a id="starlette.responses.StreamingResponse.stream_response"></a>

### `stream_response` {#fastapi.sse.EventSourceResponse.stream_response}

`async`

```python
stream_response(send)
```

[`starlette/responses.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/responses.py#L250-L257)의 소스 코드

## `fastapi.sse.ServerSentEvent` {#fastapi.sse.ServerSentEvent}

기반 클래스: `BaseModel`

하나의 서버 전송 이벤트를 나타냅니다.

`response_class=EventSourceResponse`를 사용하는 *경로 처리 함수*에서 `yield`하면 각 `ServerSentEvent`가 [SSE 전송 형식](https://html.spec.whatwg.org/multipage/server-sent-events.html#parsing-an-event-stream)(`text/event-stream`)으로 인코딩됩니다.

대신 일반 객체(dict, Pydantic 모델 등)를 yield하면 자동으로 JSON으로 인코딩되어 `data:` 필드로 전송됩니다.

**일반 문자열을 포함한** 모든 `data` 값은 JSON으로 직렬화됩니다.

예를 들어 `data="hello"`는 전송 시 (따옴표가 있는) `data: "hello"`가 됩니다.

[`fastapi/sse.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/sse.py#L52-L156)의 소스 코드

### `data` {#fastapi.sse.ServerSentEvent.data}

`class-attribute` `instance-attribute`

```python
data = None
```

이벤트 페이로드입니다.

JSON으로 직렬화할 수 있는 값이면 무엇이든 됩니다. Pydantic 모델, 딕셔너리, 리스트, 문자열, 숫자 등입니다. **항상** JSON으로 직렬화됩니다. 문자열에는 따옴표가 붙습니다(`"hello"`는 전송 시 `data: "hello"`가 됩니다).

`raw_data`와 함께 사용할 수 없습니다.

### `raw_data` {#fastapi.sse.ServerSentEvent.raw_data}

`class-attribute` `instance-attribute`

```python
raw_data = None
```

JSON 인코딩 **없이** `data:` 필드로 보낼 원시 문자열입니다.

미리 서식을 지정한 텍스트, HTML 조각, CSV 줄 또는 JSON이 아닌 페이로드를 보내야 할 때 사용합니다. 문자열은 있는 그대로 `data:` 필드에 직접 들어갑니다.

`data`와 함께 사용할 수 없습니다.

### `event` {#fastapi.sse.ServerSentEvent.event}

`class-attribute` `instance-attribute`

```python
event = None
```

선택적 이벤트 유형 이름입니다.

브라우저의 `addEventListener(event, ...)`에 대응합니다. 생략하면 브라우저는 일반 `message` 이벤트로 디스패치합니다. 한 줄이어야 합니다.

### `id` {#fastapi.sse.ServerSentEvent.id}

`class-attribute` `instance-attribute`

```python
id = None
```

선택적 이벤트 ID입니다.

브라우저는 자동으로 다시 연결할 때 이 값을 `Last-Event-ID` 헤더로 다시 보냅니다. **한 줄이어야 하며** null(`\0`) 문자를 포함해서는 안 됩니다.

### `retry` {#fastapi.sse.ServerSentEvent.retry}

`class-attribute` `instance-attribute`

```python
retry = None
```

**밀리초** 단위의 선택적 재연결 시간입니다.

연결이 끊긴 후 다시 연결하기 전에 얼마나 기다릴지 브라우저에 알려 줍니다. 음수가 아닌 정수여야 합니다.

### `comment` {#fastapi.sse.ServerSentEvent.comment}

`class-attribute` `instance-attribute`

```python
comment = None
```

선택적 주석 줄입니다.

SSE 전송 형식에서 주석 줄은 `:`로 시작하며 `EventSource` 클라이언트는 이를 무시합니다. 프록시나 로드 밸런서의 타임아웃을 방지하기 위한 연결 유지(keep-alive) 핑에 유용합니다.
