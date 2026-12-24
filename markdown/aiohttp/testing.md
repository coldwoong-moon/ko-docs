<!-- 원문: https://docs.aiohttp.org/en/stable/testing.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트

## aiohttp 웹 서버 테스트하기

aiohttp는 웹 서버 테스트를 아주 쉽게 작성하게 해 주는 *pytest*용 플러그인을 제공하며, [unittest](#aiohttp-testing-unittest-example) 같은 다른 프레임워크로 테스트하기 위한 [테스트 프레임워크에 구애받지 않는 유틸리티](#aiohttp-testing-framework-agnostic-utilities)도 제공합니다.

테스트를 작성하기 전에, 루프와 상호작용하는 [테스트하기 쉬운 서비스를 작성하는 방법](#aiohttp-testing-writing-testable-services)도 읽어 보면 좋습니다.

pytest 플러그인을 사용하려면 [pytest-aiohttp](https://pypi.python.org/pypi/pytest-aiohttp) 라이브러리를 설치하세요:

```shell
$ pip install pytest-aiohttp
```

어떤 이유로 *pytest-aiohttp*를 설치하고 싶지 않다면, 같은 기능을 위해 `conftest.py`에 `pytest_plugins = 'aiohttp.pytest_plugin'` 줄을 넣어도 됩니다.

### 테스트 클라이언트와 서버

*aiohttp* 테스트 유틸리티는 aiohttp 기반 웹 서버를 테스트하기 위한 뼈대를 제공합니다.

이는 테스트 서버 실행과 이 서버로 HTTP 요청 보내기, 두 부분으로 이루어집니다.

[`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer")는 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 기반 서버를 실행하고, [`RawTestServer`](#aiohttp.test_utils.RawTestServer "aiohttp.test_utils.RawTestServer")는 [`aiohttp.web.Server`](web_reference.md#aiohttp.web.Server "aiohttp.web.Server") 저수준 서버를 시작합니다.

이 서버들에 HTTP 요청을 보내려면 테스트 클라이언트인 [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient") 인스턴스를 만들어야 합니다.

이 클라이언트는 *ws_connect*, *get*, *post* 등 흔한 작업에 대한 프록시 메서드를 제공하여 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")을 캡슐화합니다.

### Pytest

[pytest-aiohttp](https://pypi.python.org/pypi/pytest-aiohttp) 플러그인에서 사용할 수 있는 [`aiohttp_client`](#pytest_aiohttp.aiohttp_client "pytest_aiohttp.aiohttp_client") 픽스처로 앱을 테스트할 요청을 보내는 클라이언트를 만들 수 있습니다.

이 예제들을 실행하려면 –asyncio-mode=auto를 사용하거나 pytest 설정 파일에 다음을 추가해야 합니다:

```python
asyncio_mode = auto
```

간단한 테스트는 다음과 같습니다:

```python
from aiohttp import web

async def hello(request):
    return web.Response(text='Hello, world')

async def test_hello(aiohttp_client):
    app = web.Application()
    app.router.add_get('/', hello)
    client = await aiohttp_client(app)
    resp = await client.get('/')
    assert resp.status == 200
    text = await resp.text()
    assert 'Hello, world' in text
```

또한 앱 인스턴스에 접근할 수 있게 해 주므로 테스트에서 앱의 상태를 확인할 수 있습니다. 앱 테스트 클라이언트를 만드는 픽스처를 사용하면 테스트를 더욱 간결하게 만들 수 있습니다:

```python
import pytest
from aiohttp import web

value = web.AppKey("value", str)

async def previous(request):
    if request.method == 'POST':
        request.app[value] = (await request.post())['value']
        return web.Response(body=b'thanks for the data')
    return web.Response(
        body='value: {}'.format(request.app[value]).encode('utf-8'))

@pytest.fixture
async def cli(aiohttp_client):
    app = web.Application()
    app.router.add_get('/', previous)
    app.router.add_post('/', previous)
    return await aiohttp_client(app)

async def test_set_value(cli):
    resp = await cli.post('/', data={'value': 'foo'})
    assert resp.status == 200
    assert await resp.text() == 'thanks for the data'
    assert cli.server.app[value] == 'foo'

async def test_get_value(cli):
    cli.server.app[value] = 'bar'
    resp = await cli.get('/')
    assert resp.status == 200
    assert await resp.text() == 'value: bar'
```

Pytest 도구에는 다음 픽스처가 있습니다:

**pytest_aiohttp.aiohttp_server(*app*, *, *port=None*, *kwargs*)**
  [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer")를 만드는 픽스처 팩토리입니다:

  ```python
  async def test_f(aiohttp_server):
      app = web.Application()
      # fill route table

      server = await aiohttp_server(app)
  ```

  서버는 테스트 함수가 끝날 때 소멸됩니다.

  ***app*은 서버를 시작하는 데 사용되는**
    [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")입니다.

  *port*는 선택 사항으로, 서버가 실행되는 포트입니다. 제공하지 않으면 사용되지 않는 임의의 포트를 사용합니다.

  버전 3.0에 추가.

  ***kwargs*는 다음에 전달되는 매개변수입니다**
    [`aiohttp.web.Application.make_handler()`](web_reference.md#aiohttp.web.Application.make_handler "aiohttp.web.Application.make_handler")

  버전 3.0에서 변경.

  버전 3.2부터 폐지됨: 픽스처 이름이 `test_server`에서 `aiohttp_server`로 바뀌었습니다.

**pytest_aiohttp.aiohttp_client(*app*, *server_kwargs=None*, *kwargs*)**

**pytest_aiohttp.aiohttp_client(*server*, *kwargs*)**

**pytest_aiohttp.aiohttp_client(*raw_server*, *kwargs*)**
  테스트 대상 서버에 접근하기 위한 [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient")를 만드는 픽스처 팩토리입니다:

  ```python
  async def test_f(aiohttp_client):
      app = web.Application()
      # fill route table

      client = await aiohttp_client(app)
      resp = await client.get('/')
  ```

  *client*와 응답은 테스트 함수가 끝난 뒤 정리됩니다.

  이 픽스처는 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application"), [`aiohttp.test_utils.TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer") 또는 [`aiohttp.test_utils.RawTestServer`](#aiohttp.test_utils.RawTestServer "aiohttp.test_utils.RawTestServer") 인스턴스를 받습니다.

  *server_kwargs*는 앱을 전달했을 때 테스트 서버에 전달되는 매개변수이며, 그렇지 않으면 무시됩니다.

  *kwargs*는 [`aiohttp.test_utils.TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient") 생성자에 전달되는 매개변수입니다.

  버전 3.0에서 변경: 픽스처 이름이 `test_client`에서 `aiohttp_client`로 바뀌었습니다.

**pytest_aiohttp.aiohttp_raw_server(*handler*, *, *port=None*, *kwargs*)**
  주어진 웹 핸들러에서 [`RawTestServer`](#aiohttp.test_utils.RawTestServer "aiohttp.test_utils.RawTestServer") 인스턴스를 만드는 픽스처 팩토리입니다.:

  ```python
  async def test_f(aiohttp_raw_server, aiohttp_client):

      async def handler(request):
          return web.Response(text="OK")

      raw_server = await aiohttp_raw_server(handler)
      client = await aiohttp_client(raw_server)
      resp = await client.get('/')
  ```

  *handler*는 요청을 받아 응답을 반환하는 코루틴이어야 합니다. 예:

  *port*는 선택 사항으로, 서버가 실행되는 포트입니다. 제공하지 않으면 사용되지 않는 임의의 포트를 사용합니다.

  버전 3.0에 추가.

**pytest_aiohttp.aiohttp_unused_port**
  IPv4 TCP 프로토콜에서 사용되지 않는 포트 번호를 반환하는 함수입니다:

  ```python
  async def test_f(aiohttp_client, aiohttp_unused_port):
      port = aiohttp_unused_port()
      app = web.Application()
      # fill route table

      client = await aiohttp_client(app, server_kwargs={'port': port})
      ...
  ```

  버전 3.0에서 변경: 픽스처 이름이 `unused_port`에서 `aiohttp_unused_port`로 바뀌었습니다.

### Unittest

표준 라이브러리의 unittest나 unittest 기반 기능으로 애플리케이션을 테스트할 수 있도록 AioHTTPTestCase가 제공됩니다:

```python
from aiohttp.test_utils import AioHTTPTestCase
from aiohttp import web

class MyAppTestCase(AioHTTPTestCase):

    async def get_application(self):
        """
        Override the get_app method to return your application.
        """
        async def hello(request):
            return web.Response(text='Hello, world')

        app = web.Application()
        app.router.add_get('/', hello)
        return app

    async def test_example(self):
        async with self.client.request("GET", "/") as resp:
            self.assertEqual(resp.status, 200)
            text = await resp.text()
        self.assertIn("Hello, world", text)
```

**class aiohttp.test_utils.AioHTTPTestCase[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase)**
  aiohttp를 사용하는 웹 애플리케이션을 unittest로 테스트할 수 있게 해 주는 기반 클래스입니다.

  [`unittest.IsolatedAsyncioTestCase`](../python/library/unittest.md#unittest.IsolatedAsyncioTestCase "(in Python v3.15)")에서 파생되었습니다

  상속된 메서드와 동작은 [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)")와 [`unittest.IsolatedAsyncioTestCase`](../python/library/unittest.md#unittest.IsolatedAsyncioTestCase "(in Python v3.15)")를 참고하세요.

  이 클래스는 추가로 다음을 제공합니다:

  **client**
    aiohttp 테스트 클라이언트, [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient") 인스턴스입니다.

  **server**
    aiohttp 테스트 서버, [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer") 인스턴스입니다.

    버전 2.3에 추가.

  **app**
    [`get_application()`](#aiohttp.test_utils.AioHTTPTestCase.get_application "aiohttp.test_utils.AioHTTPTestCase.get_application")이 반환한 애플리케이션([`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스)입니다.

  **async get_client()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase.get_client)**
    > 이 비동기 메서드는 테스트에 사용할 [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient") 객체를 반환하도록 재정의할 수 있습니다.
    >
    > **반환:**
    >   [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient") 인스턴스.
    >
    > 버전 2.3에 추가.

  **async get_server()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase.get_server)**
    > 이 비동기 메서드는 테스트에 사용할 [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer") 객체를 반환하도록 재정의할 수 있습니다.
    >
    > **반환:**
    >   [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer") 인스턴스.
    >
    > 버전 2.3에 추가.

  **async get_application()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase.get_application)**
    > 이 비동기 메서드는 테스트할 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 객체를 반환하도록 재정의해야 합니다.
    >
    > **반환:**
    >   [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스.

  **async asyncSetUp()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase.asyncSetUp)**
    > 이 비동기 메서드는 `TestCase`의 `setUp` 단계에서 비동기 코드를 실행하도록 재정의할 수 있습니다:
    >
    > ```python
    > async def asyncSetUp(self):
    >     await super().asyncSetUp()
    >     await foo()
    > ```
    >
    > 버전 2.3에 추가.
    >
    > 버전 3.8에서 변경: `await super().asyncSetUp()` 호출이 필요합니다.

  **async asyncTearDown()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#AioHTTPTestCase.asyncTearDown)**
    > 이 비동기 메서드는 `TestCase`의 `tearDown` 단계에서 비동기 코드를 실행하도록 재정의할 수 있습니다:
    >
    > ```python
    > async def asyncTearDown(self):
    >     await super().asyncTearDown()
    >     await foo()
    > ```
    >
    > 버전 2.3에 추가.
    >
    > 버전 3.8에서 변경: `await super().asyncTearDown()` 호출이 필요합니다.

#### 가짜 요청 객체 만들기

aiohttp는 가짜 [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 객체를 만드는 테스트 유틸리티 [`aiohttp.test_utils.make_mocked_request()`](#aiohttp.test_utils.make_mocked_request "aiohttp.test_utils.make_mocked_request")를 제공합니다. 핸들러 테스트 같은 간단한 단위 테스트나 실제 서버에서 재현하기 어려운 오류 조건을 시뮬레이션하는 데 유용할 수 있습니다:

```python
from aiohttp import web
from aiohttp.test_utils import make_mocked_request

def handler(request):
    assert request.headers.get('token') == 'x'
    return web.Response(body=b'data')

def test_handler():
    req = make_mocked_request('GET', '/', headers={'token': 'x'})
    resp = handler(req)
    assert resp.body == b'data'
```

경고

웹 핸들러의 비즈니스 객체를 테스트하는 데 [`make_mocked_request()`](#aiohttp.test_utils.make_mocked_request "aiohttp.test_utils.make_mocked_request")를 아무 데나 적용하는 것은 권장하지 않습니다. 앞의 예제들에서 보인 것처럼 테스트 클라이언트와 ‘localhost’를 통한 실제 네트워킹을 사용하세요.

[`make_mocked_request()`](#aiohttp.test_utils.make_mocked_request "aiohttp.test_utils.make_mocked_request")는 일반적인 방법으로는 테스트하기가 극히 어렵거나 아예 불가능한 복잡한 경우(예: 네트워크 오류 흉내 내기)를 테스트하기 위해서만 존재합니다.

**aiohttp.test_utils.make_mocked_request(*method*, *path*, *headers=None*, *, *version=HttpVersion(1, 1)*, *closing=False*, *app=None*, *match_info=sentinel*, *reader=sentinel*, *writer=sentinel*, *transport=sentinel*, *payload=sentinel*, *sslcontext=None*, *loop=...*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#make_mocked_request)**
  테스트 용도로 모의 web.Request를 만듭니다.

  전체 웹 서버를 띄우는 것이 과하거나 특정 조건과 오류를 일으키기 어려운 단위 테스트에서 유용합니다.

  **매개변수:**
    - **method** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – GET, POST 같은 HTTP 메서드를 나타내는 str.
    - **path** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 호스트나 스킴 없이 *PATH INFO*를 포함하는 URL(str)
    - **headers** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")*,* [*multidict.CIMultiDict*](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)")*,* [*list*](../python/builtins/stdtypes.md#list "(in Python v3.15)") *of* [*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")*(*[*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")*,* [*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")*)*) – 헤더를 담은 매핑. multidict.CIMultiDict 생성자가 받는 것이면 무엇이든 됩니다.
    - **match_info** ([*dict*](../python/builtins/stdtypes.md#dict "(in Python v3.15)")) – url 매개변수와 일치시킬 정보를 담은 매핑.
    - **version** (*aiohttp.protocol.HttpVersion*) – 인코딩된 HTTP 버전을 담은 namedtuple
    - **closing** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 응답 뒤에 연결을 닫아야 함을 나타내는 플래그.
    - **app** ([*aiohttp.web.Application*](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")) – 가짜 요청에 연결된 aiohttp.web 애플리케이션
    - **writer** (*aiohttp.StreamWriter*) – 나가는 데이터를 관리하는 객체
    - **transport** ([*asyncio.Transport*](../python/library/asyncio-protocol.md#asyncio.Transport "(in Python v3.15)")) – asyncio 전송 인스턴스
    - **payload** ([*aiohttp.StreamReader*](streams.md#aiohttp.StreamReader "aiohttp.StreamReader")) – 원시 페이로드 리더 객체
    - **sslcontext** ([*ssl.SSLContext*](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")) – HTTPS 연결을 위한 ssl.SSLContext 객체
    - **loop** ([`asyncio.AbstractEventLoop`](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)")) – 이벤트 루프 인스턴스. 기본값은 모의 루프입니다.

  **반환:**
    [`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 객체.

  버전 2.3에 추가: *match_info* 매개변수.

## 프레임워크에 구애받지 않는 유틸리티

고수준 테스트 생성:

```python
from aiohttp.test_utils import TestClient, TestServer
from aiohttp import request

async def test():
    app = _create_example_app()
    async with TestClient(TestServer(app)) as client:

        async def test_get_route():
            nonlocal client
            resp = await client.get("/")
            assert resp.status == 200
            text = await resp.text()
            assert "Hello, world" in text

        await test_get_route()
```

생성/해체를 더 세밀하게 다루고 싶다면 TestClient 객체를 직접 사용할 수 있습니다:

```python
from aiohttp.test_utils import TestClient, TestServer

async def test():
    app = _create_example_app()
    client = TestClient(TestServer(app))
    await client.start_server()
    root = "http://127.0.0.1:{}".format(port)

    async def test_get_route():
        resp = await client.get("/")
        assert resp.status == 200
        text = await resp.text()
        assert "Hello, world" in text

    await test_get_route()
    await client.close()
```

제공되는 유틸리티의 전체 목록은 [`api 레퍼런스`](#module-aiohttp.test_utils "aiohttp.test_utils")에서 볼 수 있습니다

외부 서비스와 통신하는 클라이언트 코드를 종단 간 테스트할 때는, aiohttp의 비공개 내부를 패치하는 대신 작은 가짜 서버를 실행할 것을 권장합니다. `examples/fake_server.py` 데모가 이런 방식을 보여 줍니다. 로컬 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 시작하고, 사용자 지정 리졸버가 그것을 가리키게 한 다음, 제어된 그 엔드포인트에 대해 클라이언트를 실행합니다.

## 테스트 API 레퍼런스

### 테스트 서버

주어진 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스를 임의의 TCP 포트에서 실행합니다.

생성한 뒤에는 서버가 아직 시작되지 않은 상태입니다. 실제로 서버를 시작하려면 [`start_server()`](#aiohttp.test_utils.BaseTestServer.start_server "aiohttp.test_utils.BaseTestServer.start_server")를, 중지하고 정리하려면 [`close()`](#aiohttp.test_utils.BaseTestServer.close "aiohttp.test_utils.BaseTestServer.close")를 사용하세요.

테스트 서버는 보통 서버에 접근하기 위한 편리한 클라이언트 메서드를 제공하는 [`aiohttp.test_utils.TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient")와 함께 동작합니다.

**class aiohttp.test_utils.BaseTestServer(*, *scheme='http'*, *host='127.0.0.1'*, *port=None*, *socket_factory=get_port_socket*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#BaseTestServer)**
  테스트 서버의 기반 클래스입니다.

  **매개변수:**
    - **scheme** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 스킴. 기본값은 보호되지 않는 `"http"`입니다.
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – TCP 소켓의 호스트. 기본값은 IPv4 *로컬 호스트*(`'127.0.0.1'`)입니다.
    - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      TCP 소켓의 선택적 포트. 제공하지 않으면 사용되지 않는 임의의 포트를 사용합니다.

      버전 3.0에 추가.
    - **socket_factory** ([*collections.abc.Callable*](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")*[**[*[*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")*,*[*int*](../python/builtins/functions.md#int "(in Python v3.15)")*,**socket.AddressFamily**]**,*[*socket.socket*](../python/library/socket.md#socket.socket "(in Python v3.15)")*]*) –

      **선택 사항**
        서버용 소켓을 만드는 팩토리. 기본적으로 TCP 소켓을 만들어 `host`와 `port`에 바인딩합니다.

      버전 3.8에 추가.

  **scheme**
    테스트 대상 애플리케이션의 *스킴*. 보호되지 않는 실행은 `'http'`, TLS로 암호화된 서버는 `'https'`입니다.

  **host**
    테스트 서버를 시작하는 데 사용된 *host*입니다.

  **port**
    테스트 서버를 시작하는 데 사용된 *port*입니다.

  **handler**
    HTTP 요청을 처리하는 데 사용되는 [`aiohttp.web.Server`](web_reference.md#aiohttp.web.Server "aiohttp.web.Server")입니다.

  **server**
    수락된 연결을 관리하는 데 사용되는 `asyncio.AbstractServer`입니다.

  **socket_factory**
    서버 소켓을 만들고 바인딩하는 데 사용되는 *socket_factory*입니다.

    버전 3.8에 추가.

  **async start_server(*loop=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#BaseTestServer.start_server)**
    **매개변수:**
      **loop** ([*asyncio.AbstractEventLoop*](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)")) – 사용할 event_loop

    테스트 서버를 시작합니다.

  **async close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#BaseTestServer.close)**
    실행 중인 테스트 서버를 중지하고 마칩니다.

  **make_url(*path*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#BaseTestServer.make_url)**
    주어진 *path*에 대한 *절대* [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 반환합니다.

**class aiohttp.test_utils.RawTestServer(*handler*, *, *scheme='http'*, *host='127.0.0.1'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#RawTestServer)**
  저수준 테스트 서버입니다([`BaseTestServer`](#aiohttp.test_utils.BaseTestServer "aiohttp.test_utils.BaseTestServer")에서 파생).

  **매개변수:**
    - **handler** –

      웹 요청을 처리하는 코루틴. 핸들러는 [`aiohttp.web.BaseRequest`](web_reference.md#aiohttp.web.BaseRequest "aiohttp.web.BaseRequest")를 받아 [`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")나 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 같은 응답 인스턴스를 반환해야 합니다.

      200이 아닌 HTTP 응답을 알리기 위해 핸들러가 [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")을 발생시킬 수 있습니다.
    - **scheme** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 스킴. 기본값은 보호되지 않는 `"http"`입니다.
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – TCP 소켓의 호스트. 기본값은 IPv4 *로컬 호스트*(`'127.0.0.1'`)입니다.
    - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      TCP 소켓의 선택적 포트. 제공하지 않으면 사용되지 않는 임의의 포트를 사용합니다.

      버전 3.0에 추가.

**class aiohttp.test_utils.TestServer(*app*, *, *scheme='http'*, *host='127.0.0.1'*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestServer)**
  [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 시작하기 위한 테스트 서버입니다([`BaseTestServer`](#aiohttp.test_utils.BaseTestServer "aiohttp.test_utils.BaseTestServer")에서 파생).

  **매개변수:**
    - **app** – 실행할 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스.
    - **scheme** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 스킴. 기본값은 보호되지 않는 `"http"`입니다.
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – TCP 소켓의 호스트. 기본값은 IPv4 *로컬 호스트*(`'127.0.0.1'`)입니다.
    - **port** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) –

      TCP 소켓의 선택적 포트. 제공하지 않으면 사용되지 않는 임의의 포트를 사용합니다.

      버전 3.0에 추가.

  **app**
    실행할 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스.

### 테스트 클라이언트

**class aiohttp.test_utils.TestClient(*app_or_server*, *, *loop=None*, *scheme='http'*, *host='127.0.0.1'*, *cookie_jar=None*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient)**
  테스트 대상 서버를 호출하는 데 사용하는 테스트 클라이언트입니다.

  **매개변수:**
    - **app_or_server** –

      클라이언트 요청을 보낼 대상인 [`BaseTestServer`](#aiohttp.test_utils.BaseTestServer "aiohttp.test_utils.BaseTestServer") 인스턴스.

      [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 전달하려면 먼저 `TestServer(app)`으로 [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer")로 변환해야 합니다.
    - **cookie_jar** – 선택적인 [`aiohttp.CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar") 인스턴스. `CookieJar(unsafe=True, treat_as_secure_origin="http://127.0.0.1")` 옵션과 함께 쓰면 유용할 수 있습니다.
    - **scheme** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – HTTP 스킴. 기본값은 보호되지 않는 `"http"`입니다.
    - **loop** ([*asyncio.AbstractEventLoop*](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)")) – 사용할 event_loop
    - **host** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – TCP 소켓의 호스트. 기본값은 IPv4 *로컬 호스트*(`'127.0.0.1'`)입니다.

  **scheme**
    테스트 대상 애플리케이션의 *스킴*. 보호되지 않는 실행은 `'http'`, TLS로 암호화된 서버는 `'https'`입니다.

  **host**
    테스트 서버를 시작하는 데 사용된 *host*입니다.

  **port**
    서버를 시작하는 데 사용된 *port*입니다

  **server**
    클라이언트와 함께 사용되는 [`BaseTestServer`](#aiohttp.test_utils.BaseTestServer "aiohttp.test_utils.BaseTestServer") 테스트 서버 인스턴스입니다.

  **app**
    `self.server.app`의 별칭입니다. `self.server`가 [`TestServer`](#aiohttp.test_utils.TestServer "aiohttp.test_utils.TestServer") 인스턴스가 아니면(예: 저수준 서버를 테스트하는 [`RawTestServer`](#aiohttp.test_utils.RawTestServer "aiohttp.test_utils.RawTestServer") 인스턴스) `None`을 반환합니다.

  **session**
    내부 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")입니다.

    [`TestClient`](#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient")의 메서드와 달리, 클라이언트 세션 요청은 조회하는 url에 호스트를 자동으로 포함하지 않으므로 리소스의 절대 경로가 필요합니다.

  **async start_server(*kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.start_server)**
    테스트 서버를 시작합니다.

  **async close()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.close)**
    실행 중인 테스트 서버를 중지하고 마칩니다.

  **make_url(*path*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.make_url)**
    주어진 *path*에 대한 *절대* [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)")을 반환합니다.

  **async request(*method*, *path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.request)**
    요청을 테스트 대상 http 서버로 보냅니다.

    loop 키워드 인자가 테스트 서버가 사용하는 인스턴스로 재정의된다는 점을 제외하면 인터페이스는 [`aiohttp.ClientSession.request()`](client_reference.md#aiohttp.ClientSession.request "aiohttp.ClientSession.request")와 같습니다.

  **async get(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.get)**
    HTTP GET 요청을 수행합니다.

  **async post(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.post)**
    HTTP POST 요청을 수행합니다.

  **async options(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.options)**
    HTTP OPTIONS 요청을 수행합니다.

  **async head(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.head)**
    HTTP HEAD 요청을 수행합니다.

  **async put(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.put)**
    HTTP PUT 요청을 수행합니다.

  **async patch(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.patch)**
    HTTP PATCH 요청을 수행합니다.

  **async delete(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.delete)**
    HTTP DELETE 요청을 수행합니다.

  **async ws_connect(*path*, args*, *kwargs*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#TestClient.ws_connect)**
    웹소켓 연결을 시작합니다.

    이 api는 [`aiohttp.ClientSession.ws_connect()`](client_reference.md#aiohttp.ClientSession.ws_connect "aiohttp.ClientSession.ws_connect")에 해당합니다.

### 유틸리티

**aiohttp.test_utils.make_mocked_coro(*return_value*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#make_mocked_coro)**
  코루틴 모의 객체를 만듭니다.

  *return_value*를 반환하는 코루틴처럼 동작합니다. 하지만 모의 객체이기도 하므로 보통의 [`Mock`](../python/library/unittest.mock.md#unittest.mock.Mock "(in Python v3.15)")처럼 테스트할 수 있습니다:

  ```python
  mocked = make_mocked_coro(1)
  assert 1 == await mocked(1, 2)
  mocked.assert_called_with(1, 2)
  ```

  **매개변수:**
    **return_value** – 모의 객체가 호출되었을 때 반환할 값.

  **반환:**
    호출되면 *return_value*를 반환하는 코루틴처럼 동작하는 모의 객체입니다.

**aiohttp.test_utils.unused_port()[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#unused_port)**
  IPv4 TCP 프로토콜에서 사용되지 않는 포트 번호를 반환합니다.

  **반환 int:**
    테스트 서버가 재사용할 수 있는 임시 포트 번호.

**aiohttp.test_utils.loop_context(*loop_factory=<function asyncio.new_event_loop>*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#loop_context)**
  테스트 용도로 event_loop를 만드는 컨텍스트 관리자입니다.

  테스트 루프의 생성과 정리를 처리합니다.

**aiohttp.test_utils.setup_test_loop(*loop_factory=<function asyncio.new_event_loop>*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#setup_test_loop)**
  [`asyncio.AbstractEventLoop`](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)") 인스턴스를 만들어 반환합니다.

  호출자는 루프 사용을 마치면 teardown_test_loop도 호출해야 합니다.

  참고

  부수 효과로 이 함수는 [`asyncio.set_event_loop()`](../python/library/asyncio-eventloop.md#asyncio.set_event_loop "(in Python v3.15)") 호출을 통해 asyncio *기본 루프*를 바꿉니다.

  이전 기본 루프는 복원되지 않습니다.

  테스트 모음에서는 문제가 되지 않을 것입니다. 어차피 모든 테스트가 새 테스트 루프 인스턴스를 기대하기 때문입니다.

  버전 3.1에서 변경: 이 함수는 만들어진 이벤트 루프를 *기본값*으로 설치합니다.

**aiohttp.test_utils.teardown_test_loop(*loop*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/test_utils.html#teardown_test_loop)**
  setup_test_loop로 만든 event_loop를 해체하고 정리합니다.

  **매개변수:**
    **loop** ([*asyncio.AbstractEventLoop*](../python/library/asyncio-eventloop.md#asyncio.AbstractEventLoop "(in Python v3.15)")) – 해체할 루프
