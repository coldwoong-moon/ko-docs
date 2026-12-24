<!-- 원문: https://uvicorn.dev/concepts/asgi/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

## ASGI

**Uvicorn**은 애플리케이션과 상호 작용하는 데 [ASGI 명세](https://asgi.readthedocs.io/en/latest/)를 사용합니다.

애플리케이션은 세 개의 인자를 받는 비동기 콜러블을 노출해야 합니다:

* `scope` - 들어오는 연결에 관한 정보를 담은 딕셔너리.
* `receive` - 서버에서 들어오는 메시지를 받는 채널.
* `send` - 서버로 나가는 메시지를 보내는 채널.

흔히 사용하는 두 가지 패턴은 함수 기반 애플리케이션:

```python
async def app(scope, receive, send):
    assert scope['type'] == 'http'
    ...
```

또는 인스턴스 기반 애플리케이션입니다:

```python
class App:
    async def __call__(self, scope, receive, send):
        assert scope['type'] == 'http'
        ...

app = App()
```

처리하지 않는 스코프 타입에 대해서는 애플리케이션이 예외를 발생시키는 것이 좋은 관행입니다.

`scope` 인자의 내용과 `receive`, `send`가 기대하는 메시지는 사용 중인 프로토콜에 따라 달라집니다.

HTTP 메시지의 형식은 [ASGI HTTP 메시지 형식](https://asgi.readthedocs.io/en/latest/specs/www.html)에 설명되어 있습니다.

### HTTP 스코프

들어오는 HTTP 요청은 다음과 같은 연결 `scope`를 가질 수 있습니다:

```python
{
    'type': 'http',
    'scheme': 'http',
    'root_path': '',
    'server': ('127.0.0.1', 8000),
    'http_version': '1.1',
    'method': 'GET',
    'path': '/',
    'headers': [
        (b'host', b'127.0.0.1:8000'),
        (b'user-agent', b'curl/7.51.0'),
        (b'accept', b'*/*')
    ]
}
```

### HTTP 메시지

인스턴스 코루틴은 `send` 코루틴에 메시지를 보내 서버와 통신합니다.

```python
await send({
    'type': 'http.response.start',
    'status': 200,
    'headers': [
        [b'content-type', b'text/plain'],
    ]
})
await send({
    'type': 'http.response.body',
    'body': b'Hello, world!',
})
```

### 요청과 응답

다음은 들어오는 요청에 사용된 메서드와 경로를 표시하는 예입니다:

```python
async def app(scope, receive, send):
    """
    Echo the method and path back in an HTTP response.
    """
    assert scope['type'] == 'http'

    body = f'Received {scope["method"]} request to {scope["path"]}'
    await send({
        'type': 'http.response.start',
        'status': 200,
        'headers': [
            [b'content-type', b'text/plain'],
        ]
    })
    await send({
        'type': 'http.response.body',
        'body': body.encode('utf-8'),
    })
```

### 요청 본문 읽기

`receive` 코루틴에서 메시지를 가져오면 asyncio 태스크 풀을 블로킹하지 않고 요청 본문을 스트리밍할 수 있습니다.

```python
async def read_body(receive):
    """
    Read and return the entire body from an incoming ASGI message.
    """
    body = b''
    more_body = True

    while more_body:
        message = await receive()
        body += message.get('body', b'')
        more_body = message.get('more_body', False)

    return body


async def app(scope, receive, send):
    """
    Echo the request body back in an HTTP response.
    """
    body = await read_body(receive)
    await send({
        'type': 'http.response.start',
        'status': 200,
        'headers': [
            (b'content-type', b'text/plain'),
            (b'content-length', str(len(body)).encode())
        ]
    })
    await send({
        'type': 'http.response.body',
        'body': body,
    })
```

### 응답 스트리밍

`send` 코루틴에 여러 개의 `http.response.body` 메시지를 보내 응답을 스트리밍할 수 있습니다.

```python
import asyncio


async def app(scope, receive, send):
    """
    Send a slowly streaming HTTP response back to the client.
    """
    await send({
        'type': 'http.response.start',
        'status': 200,
        'headers': [
            [b'content-type', b'text/plain'],
        ]
    })
    for chunk in [b'Hello', b', ', b'world!']:
        await send({
            'type': 'http.response.body',
            'body': chunk,
            'more_body': True
        })
        await asyncio.sleep(1)
    await send({
        'type': 'http.response.body',
        'body': b'',
    })
```

---

## 왜 ASGI인가요?

잘 자리 잡은 Python 웹 프레임워크는 대부분 WSGI 기반 프레임워크로 시작했습니다.

WSGI 애플리케이션은 요청을 받아 응답을 반환하는 단일 동기 콜러블입니다. 그래서 롱 폴링 HTTP나 웹소켓 연결처럼 오래 유지되는 연결을 허용하지 않으며, WSGI는 이를 잘 지원하지 않습니다.

비동기 동시성 모델을 사용하면 가벼운 백그라운드 태스크 같은 선택지도 생기고, 느린 HTTP 요청을 다룰 때처럼 네트워크 I/O에서 오랫동안 블로킹되는 엔드포인트에 대한 제약도 줄어듭니다.

---

## 다른 ASGI 서버

ASGI 프로토콜의 강점은 서버 구현을 애플리케이션 프레임워크에서 분리한다는 것입니다. 덕분에 서로 연동되는 웹 서버와 애플리케이션 프레임워크의 생태계가 가능해집니다.

### Daphne

최초의 ASGI 서버 구현은 원래 Django Channels를 구동하기 위해 개발된 [Daphne 웹 서버](https://github.com/django/daphne)입니다.

프로덕션에서 널리 실행되고 있으며 HTTP/1.1, HTTP/2, 웹소켓을 지원합니다.

여기에 나온 모든 예제 애플리케이션은 `daphne`으로도 똑같이 실행할 수 있습니다.

```shell
pip install daphne
daphne app:App
```

### Hypercorn

[Hypercorn](https://github.com/pgjones/hypercorn)은 처음에는 Quart 웹 프레임워크의 일부였다가 독립된 ASGI 서버로 분리되었습니다.

Hypercorn은 HTTP/1.1, HTTP/2, HTTP/3, 웹소켓을 지원합니다.

```shell
pip install hypercorn
hypercorn app:App
```

---

## ASGI 프레임워크

Uvicorn, Daphne, Hypercorn으로 모든 ASGI 프레임워크를 실행할 수 있습니다.

작은 서비스라면 ASGI 애플리케이션을 직접 작성할 수도 있습니다.

### Starlette

[Starlette](https://github.com/Kludex/starlette)는 가벼운 ASGI 프레임워크이자 툴킷입니다.

고성능 asyncio 서비스를 만들기에 이상적이며 HTTP와 웹소켓을 모두 지원합니다.

### Django Channels

ASGI 명세는 원래 [Django Channels](https://channels.readthedocs.io/en/latest/)에서 사용하기 위해 설계되었습니다.

Channels는 스레드 기반 프레임워크 백엔드에 비동기 프런트엔드를 제공한다는 점에서 다른 ASGI 프레임워크와 조금 다릅니다. 애플리케이션 코드는 여전히 표준 스레드 컨텍스트에서 실행하면서, Django가 웹소켓, 백그라운드 태스크, 오래 실행되는 연결을 지원하게 해 줍니다.

### Quart

[Quart](https://pgjones.gitlab.io/quart/)는 Flask와 비슷한 ASGI 웹 프레임워크입니다.

### FastAPI

[**FastAPI**](https://github.com/tiangolo/fastapi)는 **Starlette**와 **Pydantic**에 기반한 API 프레임워크로, **APIStar**의 이전 서버 버전에서 큰 영감을 받았습니다.

Python 3.6 이상의 타입 선언으로 API 함수의 매개변수를 작성하면 자동 데이터 변환, 데이터 검증, (JSON Schema를 포함한) OpenAPI 스키마, 대화형 API 문서 UI를 얻을 수 있습니다.

### BlackSheep

[BlackSheep](https://www.neoteroi.dev/blacksheep/)은 Flask와 ASP.NET Core에서 영감을 받은 ASGI 기반 웹 프레임워크입니다.

가장 두드러진 기능은 내장된 의존성 주입 지원, 요청 핸들러의 타입 어노테이션을 이용한 매개변수 자동 바인딩, OpenAPI 문서와 Swagger UI의 자동 생성입니다.

### Falcon

[Falcon](https://falconframework.org)은 신뢰성, 정확성, 대규모에서의 성능에 초점을 맞춘 Python용 미니멀리즘 REST 및 앱 백엔드 프레임워크입니다.

### Muffin

[Muffin](https://github.com/klen/muffin)은 Python 3를 위한 빠르고 가벼운 비동기 ASGI 웹 프레임워크입니다.

### Litestar

[Litestar](https://litestar.dev)는 강력하고 가벼우며 유연한 ASGI 프레임워크입니다.

데이터 직렬화와 검증부터 웹소켓, ORM 통합, 세션 관리, 인증 등에 이르기까지 현대적인 API를 만드는 데 필요한 모든 것을 포함합니다.

### Panther

[Panther](https://PantherPy.github.io/)는 Python 3.10 이상으로 비동기 API를 만들기 위한 빠르고 친근한 웹 프레임워크입니다.

문서 지향 데이터베이스, 캐싱 시스템, 인증 및 권한 클래스, 시각적 API 모니터링을 내장하고 있으며 웹소켓, 스로틀링, 미들웨어도 지원합니다.
