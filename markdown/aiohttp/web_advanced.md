<!-- 원문: https://docs.aiohttp.org/en/stable/web_advanced.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹 서버 고급 사용법

## 유니코드 지원

*aiohttp*는 들어오는 요청 경로를 [리쿼팅](glossary.md#term-requoting)합니다.

유니코드(비 ASCII) 기호는 *라우트 추가*와 *해석* 양쪽에서 투명하게 처리됩니다(내부적으로는 모든 것이 [yarl](glossary.md#term-yarl) 라이브러리에 의해 [percent-encoding](glossary.md#term-percent-encoding) 형식으로 변환됩니다).

하지만 [가변 리소스](web_quickstart.md#aiohttp-web-variable-handler)에 사용자 지정 정규식을 사용하는 경우에는 URL이 *퍼센트 인코딩*된다는 점에 주의하세요. 유니코드 패턴을 전달하면 *리쿼팅된* 경로와 일치하지 않습니다.

## 피어 연결 끊김

*aiohttp*에는 클라이언트 연결 끊김을 처리하는 두 가지 방식이 있습니다. asyncio에 익숙하거나 애플리케이션의 확장성이 중요하다면 핸들러 취소 방식을 사용할 것을 권장합니다.

### 읽기/쓰기 시 예외 발생(기본값)

클라이언트 피어가 사라지면, 이후의 읽기나 쓰기에서 [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)")나 [`ConnectionResetError`](../python/builtins/exceptions.md#ConnectionResetError "(in Python v3.15)") 같은 더 구체적인 예외가 발생합니다.

이 동작은 Flask나 Django 같은 전통적인 WSGI 프레임워크와 비슷합니다.

연결이 끊기는 이유는 다양합니다. 네트워크 문제일 수도 있고, 피어 쪽에서 서버 응답을 다 읽지 않고 명시적으로 소켓을 닫은 것일 수도 있습니다.

*aiohttp*는 연결 끊김을 올바르게 처리하지만, 명시적으로 처리할 수도 있습니다. 예:

```python
async def handler(request):
    try:
        text = await request.text()
    except OSError:
        # disconnected
```

### 웹 핸들러 취소

이 방식은 [`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")의 `handler_cancellation` 매개변수로 활성화할 수 있습니다.

클라이언트 연결이 끊기면 웹 핸들러 태스크가 취소됩니다. 응답을 받을 클라이언트가 없을 때 서버의 부하를 줄일 수 있으므로 권장됩니다. 또한 (공격자가 서버 리소스를 낭비시키려면 연결을 계속 열어 두어야 하므로) 애플리케이션이 DoS 공격을 더 잘 견디게 하는 데도 도움이 될 수 있습니다.

이 동작은 Flask나 Django 같은 전통적인 WSGI 프레임워크와 매우 다릅니다. 코드에 문제를 일으키지 않고 올바르게 사용하려면 asyncio에 대한 상당한 지식이 필요합니다. 여기서는 그 복잡성과 이를 다루는 데 필요한 방법을 이해하는 데 도움이 되는 예제를 몇 가지 제공합니다.

경고

클라이언트가 응답 BODY를 다 읽지 않고 연결을 끊으면 [web-handler](glossary.md#term-web-handler) 실행은 모든 `await`나 `async with`에서 취소될 수 있습니다.

이것이 바람직한 동작일 때도 있습니다. `GET` 요청을 처리하면서 코드가 데이터베이스나 다른 웹 리소스에서 데이터를 가져올 수 있는데, 이 작업은 느릴 수 있습니다.

이 작업을 취소하는 것은 좋은 생각입니다. 클라이언트가 이미 연결을 끊었으므로, 클라이언트에 돌려보낼 가망도 없는 데이터를 DB에서 가져오느라 시간과 리소스(메모리 등)를 낭비할 이유가 없습니다.

하지만 취소가 나쁠 때도 있습니다. `POST` 요청에서는 연결이 닫히는지와 상관없이 DB에 데이터를 저장해야 하는 경우가 아주 많습니다.

취소 방지는 여러 방법으로 구현할 수 있습니다:

- 데이터를 저장하는 코루틴에 [`aiojobs.aiohttp.shield()`](https://aiojobs.readthedocs.io/en/stable/api.html#aiojobs.aiohttp.shield "(aiojobs에서)")를 적용합니다.
- [aiojobs](http://aiojobs.readthedocs.io/en/latest/)나 다른 서드 파티 라이브러리를 사용해 백그라운드에서 태스크를 실행합니다.

[`aiojobs.aiohttp.shield()`](https://aiojobs.readthedocs.io/en/stable/api.html#aiojobs.aiohttp.shield "(aiojobs에서)")는 잘 동작합니다. 유일한 단점은 웹 핸들러를 핸들러 자체와 보호할 코드라는 두 개의 비동기 함수로 나누어야 한다는 것입니다.

경고

이 용도로 [`asyncio.shield()`](../python/library/asyncio-task.md#asyncio.shield "(in Python v3.15)")를 사용하는 것은 권장하지 않습니다. 보호된 태스크를 애플리케이션이 추적할 수 없으므로 애플리케이션 종료 중에 그 태스크가 취소될 위험이 있기 때문입니다. [aiojobs](http://aiojobs.readthedocs.io/en/latest/)가 제공하는 함수는 안쪽 태스크를 스케줄러가 추적하고 정리 단계에서 기다린다는 점만 빼고 같은 방식으로 동작합니다.

예를 들어 다음 코드는 안전하지 않습니다:

```python
from aiojobs.aiohttp import shield

async def handler(request):
    await shield(request, write_to_redis(request))
    await shield(request, write_to_postgres(request))
    return web.Response(text="OK")
```

REDIS에 데이터를 저장하는 동안 취소가 일어날 수 있고, 그러면 `write_to_postgres` 함수가 호출되지 않아 데이터가 일관되지 않은 상태로 남을 수 있습니다.

대신 다음과 같이 작성해야 합니다:

```python
async def write_data(request):
    await write_to_redis(request)
    await write_to_postgres(request)

async def handler(request):
    await shield(request, write_data(request))
    return web.Response(text="OK")
```

또는 완료를 기다리지 않고 태스크를 생성하고 싶다면, 새 백그라운드 작업을 생성하는 API를 제공하는 [aiojobs](http://aiojobs.readthedocs.io/en/latest/)를 사용할 수 있습니다. 이 라이브러리는 예약된 모든 활동을 내부 데이터 구조에 저장하며 정상적으로 종료할 수 있습니다:

```python
from aiojobs.aiohttp import setup, spawn

async def handler(request):
    await spawn(request, write_data())
    return web.Response()

app = web.Application()
setup(app)
app.router.add_get("/", handler)
```

경고

이 용도로 [`asyncio.create_task()`](../python/library/asyncio-task.md#asyncio.create_task "(in Python v3.15)")를 사용하지 마세요. 모든 태스크는 코드의 어느 시점에서든 await해야 하며(`aiojobs`는 이를 대신 처리해 줍니다), 그렇지 않으면 정당한 예외가 숨겨지고 경고가 발생합니다.

[`asyncio.create_task()`](../python/library/asyncio-task.md#asyncio.create_task "(in Python v3.15)")를 사용하기 좋은 경우는, 다른 데이터를 처리하는 동안 무언가를 실행하면서도 반환하기 전에 태스크가 완료되었음을 보장하고 싶을 때입니다:

```python
async def handler(request):
    t = asyncio.create_task(get_some_data())
    ...  # Do some other things, while data is being fetched.
    data = await t
    return web.Response(text=data)
```

또 하나의 방법은 [`aiojobs.aiohttp.atomic()`](https://aiojobs.readthedocs.io/en/stable/api.html#aiojobs.aiohttp.atomic "(aiojobs에서)") 데코레이터를 사용해 핸들러 전체를 새 작업으로 실행하는 것입니다. 이는 사실상 특정 핸들러에서만 기본 연결 끊김 동작을 되살리는 것입니다:

```python
from aiojobs.aiohttp import atomic

@atomic
async def handler(request):
    await write_to_db()
    return web.Response()

app = web.Application()
setup(app)
app.router.add_post("/", handler)
```

이렇게 하면 비동기 함수 `handler` 전체가 취소되지 않으므로 `write_to_db`가 중단되는 일이 없습니다.

## run_app과 Gunicorn에 코루틴 전달하기

[`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")은 애플리케이션 인스턴스나 애플리케이션을 만드는 코루틴을 받습니다. 코루틴 기반 방식에서는 앱을 만들기 전에 비동기 IO를 수행할 수 있습니다:

```python
async def app_factory():
    await pre_init()
    app = web.Application()
    app.router.add_get(...)
    return app

web.run_app(app_factory())
```

Gunicorn 워커도 팩토리를 지원합니다. Gunicorn의 경우 팩토리는 매개변수를 받지 않아야 합니다:

```python
async def my_web_app():
    app = web.Application()
    app.router.add_get(...)
    return app
```

gunicorn을 시작합니다:

```shell
$ gunicorn my_app_module:my_web_app --bind localhost:8080 --worker-class aiohttp.GunicornWebWorker
```

버전 3.1에 추가.

## 사용자 지정 라우팅 기준

단순한 *HTTP 메서드*와 *경로* 쌍보다 더 복잡한 기준으로 [핸들러](web_quickstart.md#aiohttp-web-handler)를 등록해야 할 때가 있습니다.

[`UrlDispatcher`](web_reference.md#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher")는 추가 기준을 지원하지 않지만, 애플리케이션에 두 번째 라우팅 계층을 구현하면 사용자 지정 조건에 따른 라우팅을 할 수 있습니다.

다음 예제는 *HTTP Accept* 헤더에 따른 사용자 지정 라우팅을 보여 줍니다:

```python
class AcceptChooser:

    def __init__(self):
        self._accepts = {}

    async def do_route(self, request):
        for accept in request.headers.getall('ACCEPT', []):
            acceptor = self._accepts.get(accept)
            if acceptor is not None:
                return (await acceptor(request))
        raise HTTPNotAcceptable()

    def reg_acceptor(self, accept, handler):
        self._accepts[accept] = handler

async def handle_json(request):
    # do json handling

async def handle_xml(request):
    # do xml handling

chooser = AcceptChooser()
app.add_routes([web.get('/', chooser.do_route)])

chooser.reg_acceptor('application/json', handle_json)
chooser.reg_acceptor('application/xml', handle_xml)
```

## 정적 파일 처리

정적 파일(이미지, JavaScript, CSS 파일 등)을 처리하는 가장 좋은 방법은 [nginx](https://nginx.org/) 같은 [Reverse Proxy](https://en.wikipedia.org/wiki/Reverse_proxy) 나 [CDN](https://en.wikipedia.org/wiki/Content_delivery_network) 서비스를 사용하는 것입니다.

하지만 개발할 때는 aiohttp 서버가 직접 정적 파일을 처리하게 하는 것이 아주 편리합니다.

그렇게 하려면 [`RouteTableDef.static()`](web_reference.md#aiohttp.web.RouteTableDef.static "aiohttp.web.RouteTableDef.static")이나 [`static()`](web_reference.md#aiohttp.web.static "aiohttp.web.static") 호출로 새 정적 라우트를 등록하면 됩니다:

```python
app.add_routes([web.static('/prefix', path_to_static_folder)])

routes.static('/prefix', path_to_static_folder)
```

정적 라우트 안의 디렉터리에 접근하면 서버는 기본적으로 클라이언트에 `HTTP/403 Forbidden`으로 응답합니다. `show_index` 매개변수를 `True`로 설정하면 대신 폴더 목록을 표시하게 할 수 있습니다:

```python
web.static('/prefix', path_to_static_folder, show_index=True)
```

정적 디렉터리 밖을 가리키는 심볼릭 링크에 접근하면 서버는 기본적으로 클라이언트에 `HTTP/404 Not Found`로 응답합니다. 서버가 정적 루트 밖을 가리키는 심볼릭 링크를 따라가도록 허용하려면 `follow_symlinks` 매개변수를 `True`로 설정해야 합니다:

```python
web.static('/prefix', path_to_static_folder, follow_symlinks=True)
```

조심

`follow_symlinks`를 활성화하면 보안 위험이 될 수 있으며 디렉터리 순회(directory traversal) 공격으로 이어질 수 있습니다. 정적 디렉터리 안의 다른 위치를 가리키는 심볼릭 링크를 따라가는 데는 이 옵션이 필요하지 **않습니다**. 이 옵션은 보안 샌드박스를 벗어나는 데만 쓰입니다. 이 옵션을 활성화하는 것은 강력히 만류하며, 원격 사용자가 서버에 접근할 수 없는 로컬 개발 환경의 예외적인 경우에만 사용해야 합니다.

캐시 무효화(cache busting)를 활성화하려면 `append_version` 매개변수를 `True`로 설정할 수 있습니다

캐시 무효화는 JavaScript나 CSS 파일 같은 리소스의 파일 이름에 파일 버전 해시를 덧붙이는 과정입니다. 이렇게 하면 파일이 바뀌었을 때 클라이언트가 최신 버전을 받지 못할까 걱정하지 않고 브라우저에 이 파일들을 무기한 캐시하라고 지시할 수 있다는 성능상 이점이 있습니다:

```python
web.static('/prefix', path_to_static_folder, append_version=True)
```

## 템플릿 렌더링

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 템플릿 렌더링을 기본으로 지원하지 않습니다.

하지만 *aiohttp* 저자들이 지원하는 서드 파티 라이브러리 `aiohttp_jinja2`가 있습니다.

사용법은 꽤 간단합니다. 먼저 [`aiohttp_jinja2.setup()`](https://aiohttp-jinja2.readthedocs.io/en/stable/api.html#aiohttp_jinja2.setup "(aiohttpjinja2에서)")을 호출해 *jinja2 환경*을 설정합니다:

```python
app = web.Application()
aiohttp_jinja2.setup(app,
    loader=jinja2.FileSystemLoader('/path/to/templates/folder'))
```

그런 다음 [핸들러](web_quickstart.md#aiohttp-web-handler)에서 템플릿 엔진을 사용할 수 있습니다. 가장 편리한 방법은 핸들러를 [`aiohttp_jinja2.template()`](https://aiohttp-jinja2.readthedocs.io/en/stable/api.html#aiohttp_jinja2.template "(aiohttpjinja2에서)") 데코레이터로 감싸는 것입니다:

```python
@aiohttp_jinja2.template('tmpl.jinja2')
async def handler(request):
    return {'name': 'Andrew', 'surname': 'Svetlov'}
```

[Mako](http://www.makotemplates.org/) 템플릿 엔진을 선호한다면 [aiohttp_mako](https://github.com/aio-libs/aiohttp_mako) 라이브러리를 살펴보세요.

경고

[`aiohttp_jinja2.template()`](https://aiohttp-jinja2.readthedocs.io/en/stable/api.html#aiohttp_jinja2.template "(aiohttpjinja2에서)")은 [`RouteTableDef.get()`](web_reference.md#aiohttp.web.RouteTableDef.get "aiohttp.web.RouteTableDef.get") 계열 데코레이터보다 **먼저** 적용해야 합니다. 즉 *첫 번째*(체인에서 가장 *아래쪽* 데코레이터)여야 합니다:

```python
@routes.get('/path')
@aiohttp_jinja2.template('tmpl.jinja2')
async def handler(request):
    return {'name': 'Andrew', 'surname': 'Svetlov'}
```

## 웹소켓에서 같은 태스크로 읽기

*웹소켓*에서 읽기(`await ws.receive()`)는 요청 핸들러 *태스크* 안에서 **만** 해야 합니다. 하지만 *웹소켓*에 쓰기(`ws.send_str(...)`), 닫기(`await ws.close()`), 핸들러 태스크 취소는 다른 태스크에 맡길 수 있습니다. [FAQ 절](faq.md#aiohttp-faq-terminating-websockets)도 참고하세요.

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 들어오는 요청마다 처리를 위한 암시적 [`asyncio.Task`](../python/library/asyncio-task.md#asyncio.Task "(in Python v3.15)")를 만듭니다.

참고

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 자체는 *LONG-POLLING* 등으로 강등하지 않고 *웹소켓*만 지원하지만, 저희 팀은 SockJS 호환 서버 코드를 구현하기 위한 aiohttp 기반 라이브러리 [SockJS](https://github.com/aio-libs/sockjs)를 지원합니다.

경고

웹소켓에서 병렬로 읽는 것은 금지되어 있으며, 두 태스크에서 [`WebSocketResponse.receive()`](web_reference.md#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive")를 호출할 수 없습니다.

이 문제를 해결하는 방법은 [FAQ 절](faq.md#aiohttp-faq-parallel-event-sources)을 참고하세요.

## 데이터 공유, 즉 싱글턴은 사양합니다

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *전역 변수*, 즉 *싱글턴*의 사용을 권장하지 않습니다. 모든 변수는 *전역이 아닌* 자체 컨텍스트를 가져야 합니다.

전역 변수는 변수의 상태 변화를 추적하기 복잡하게 만들기 때문에 일반적으로 나쁜 관행으로 여겨집니다.

*aiohttp*는 설계상 전역 변수를 사용하지 않으며, 덕분에 사용자가 겪는 버그나 예상치 못한 동작이 줄어듭니다. 예를 들어 한 요청을 위해 작성된 i18n 번역 문자열이 다른 요청에 제공되는 일을 막아 줍니다.

그래서 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")과 [`Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request")는 [`collections.abc.MutableMapping`](../python/library/collections.abc.md#collections.abc.MutableMapping "(in Python v3.15)") 인터페이스를 지원하여(즉 dict와 비슷한 객체여서) 데이터 저장소로 사용할 수 있습니다.

### 애플리케이션의 설정

*전역과 비슷한* 변수를 저장하려면 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스에 자유롭게 저장하세요:

```python
app['my_private_key'] = data
```

그리고 [web-handler](glossary.md#term-web-handler)에서 다시 가져옵니다:

```python
async def handler(request):
    data = request.app['my_private_key']
```

[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 키 대신 [`AppKey`](web_reference.md#aiohttp.web.AppKey "aiohttp.web.AppKey")를 사용할 것을 권장합니다. 타입 안전성을 위해서는(예: mypy로 검사할 때) 이것이 필요합니다:

```python
my_private_key = web.AppKey("my_private_key", str)
app[my_private_key] = data

async def handler(request: web.Request):
    data = request.app[my_private_key]
    # reveal_type(data) -> str
```

[중첩 애플리케이션](#aiohttp-web-nested-applications)의 경우 바람직한 조회 전략은 다음과 같을 수 있습니다:

1. 현재 중첩 애플리케이션에서 키를 찾습니다.
2. 키를 찾지 못하면 부모 애플리케이션에서 계속 찾습니다.

이를 위해 읽기 전용 프로퍼티 [`Request.config_dict`](web_reference.md#aiohttp.web.Request.config_dict "aiohttp.web.Request.config_dict")를 사용하세요:

```python
async def handler(request):
    data = request.config_dict[my_private_key]
```

이런 식으로 app 객체를 사용해 데이터베이스 연결이나 애플리케이션 전체에서 필요한 다른 것을 재사용할 수 있습니다.

자세한 내용은 다음 레퍼런스 절을 참고하세요: [애플리케이션과 라우터](web_reference.md#aiohttp-web-app-and-router).

### 요청의 저장소

[`Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request")의 수명 동안에만 필요한 변수는 [`Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request")에 저장할 수 있습니다. [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")과 비슷하게 [`RequestKey`](web_reference.md#aiohttp.web.RequestKey "aiohttp.web.RequestKey") 인스턴스나 문자열을 키로 사용할 수 있습니다:

```python
my_private_key = web.RequestKey("my_private_key", str)

async def handler(request):
  request[my_private_key] = "data"
  ...
```

이는 주로 [미들웨어](#aiohttp-web-middlewares)와 [시그널](#aiohttp-web-signals) 핸들러가 체인의 다음 핸들러가 이어서 처리할 데이터를 저장하는 데 유용합니다.

### 응답의 저장소

[`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")와 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 객체도 [`collections.abc.MutableMapping`](../python/library/collections.abc.md#collections.abc.MutableMapping "(in Python v3.15)") 인터페이스를 지원합니다. 핸들러의 모든 작업이 끝난 뒤 시그널이나 미들웨어와 데이터를 공유하고 싶을 때 유용합니다:

```python
my_metric_key = web.ResponseKey("my_metric_key", int)

async def handler(request):
  [ do all the work ]
  response[my_metric_key] = 123
  return response
```

### 이름 짓기 힌트

다른 *aiohttp* 사용자나 서드 파티 라이브러리와 충돌하지 않도록, 데이터를 저장할 때는 고유한 키 이름을 고르세요.

코드를 PyPI에 게시했다면 프로젝트 이름은 고유할 가능성이 높으므로 키로 써도 안전합니다. 그렇지 않다면 회사 이름/URL에 기반한 것이면 충분합니다(예: `org.company.app`).

## ContextVars 지원

asyncio에는 컨텍스트 로컬 저장소(asyncio 태스크에서도 동작하는, 스레드 로컬 개념의 일반화)로 [`컨텍스트 변수`](../python/library/contextvars.md#module-contextvars "(in Python v3.15)")가 있습니다.

*aiohttp* 서버는 이를 다음과 같은 방식으로 지원합니다:

- 서버는 자신을 만들 때 사용된 현재 태스크의 컨텍스트를 상속합니다. [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")은 앱을 실행하는 모든 하부 작업을 처리하는 태스크를 실행하지만, 대신 [애플리케이션 러너](#aiohttp-web-app-runners)를 사용할 수도 있습니다.
- 애플리케이션 초기화/종료 이벤트([`Application.cleanup_ctx`](web_reference.md#aiohttp.web.Application.cleanup_ctx "aiohttp.web.Application.cleanup_ctx"), [`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup"), [`Application.on_shutdown`](web_reference.md#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown"), [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup"))는 같은 컨텍스트 안에서 실행됩니다.

  예를 들어 애플리케이션 시작 시 이루어진 모든 컨텍스트 수정은 정리할 때 볼 수 있습니다.
- 요청을 처리할 때마다 *aiohttp*는 컨텍스트 사본을 만듭니다. [web-handler](glossary.md#term-web-handler)에는 초기화 단계에서 설치된 모든 변수가 있습니다. 하지만 핸들러나 미들웨어가 수정한 컨텍스트는 다른 HTTP 요청 처리 호출에서 보이지 않습니다.

컨텍스트 변수 사용 예:

```python
from contextvars import ContextVar

from aiohttp import web

VAR = ContextVar('VAR', default='default')

async def coro():
    return VAR.get()

async def handler(request):
    var = VAR.get()
    VAR.set('handler')
    ret = await coro()
    return web.Response(text='\n'.join([var,
                                        ret]))

async def on_startup(app):
    print('on_startup', VAR.get())
    VAR.set('on_startup')

async def on_cleanup(app):
    print('on_cleanup', VAR.get())
    VAR.set('on_cleanup')

async def init():
    print('init', VAR.get())
    VAR.set('init')
    app = web.Application()
    app.router.add_get('/', handler)

    app.on_startup.append(on_startup)
    app.on_cleanup.append(on_cleanup)
    return app

web.run_app(init())
print('done', VAR.get())
```

버전 3.5에 추가.

## 미들웨어

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *미들웨어*를 통해 [요청 핸들러](web_quickstart.md#aiohttp-web-handler)를 사용자 지정하는 강력한 메커니즘을 제공합니다.

*미들웨어*는 요청이나 응답을 수정할 수 있는 코루틴입니다. 예를 들어 다음은 응답에 `' wink'`를 덧붙이는 간단한 *미들웨어*입니다:

```python
from aiohttp import web
from typing import Callable, Awaitable

@web.middleware
async def middleware(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    resp = await handler(request)
    resp.text = resp.text + ' wink'
    return resp
```

참고

이 예제는 스트리밍 응답이나 웹소켓에서는 동작하지 않습니다

모든 *미들웨어*는 [`요청`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스와 *handler*라는 두 매개변수를 받아, 응답을 반환하거나 예외를 발생시켜야 합니다. 예외가 [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")의 인스턴스가 아니면 미들웨어 체인을 처리한 뒤 `500` `HTTPInternalServerError`로 변환됩니다.

경고

두 번째 인자의 이름은 정확히 *handler*여야 합니다.

[`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 만들 때 이 *미들웨어*들을 키워드 전용 `middlewares` 매개변수에 전달합니다:

```python
app = web.Application(middlewares=[middleware_1,
                                   middleware_2])
```

내부적으로는 원래 핸들러에 미들웨어 체인을 역순으로 적용하여 하나의 [요청 핸들러](web_quickstart.md#aiohttp-web-handler)가 만들어지고, `RequestHandler`가 이를 일반 *핸들러*로 호출합니다.

*미들웨어*는 그 자체가 코루틴이므로, 새 핸들러를 만들 때 데이터베이스 호출 같은 추가 `await` 호출을 수행할 수 있습니다.

*미들웨어*는 보통 핸들러를 호출하지만 무시할 수도 있습니다. 예를 들어 사용자에게 하부 리소스에 접근할 권한이 없다면 *403 Forbidden 페이지*를 표시하거나 `HTTPForbidden` 예외를 발생시킬 수 있습니다. 또한 핸들러가 발생시킨 오류를 렌더링하거나, *CORS* 처리 같은 전처리나 후처리를 수행할 수도 있습니다.

다음 코드는 미들웨어의 실행 순서를 보여 줍니다:

```python
from aiohttp import web
from typing import Callable, Awaitable

async def test(request: web.Request) -> web.Response:
    print('Handler function called')
    return web.Response(text="Hello")

@web.middleware
async def middleware1(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    print('Middleware 1 called')
    response = await handler(request)
    print('Middleware 1 finished')
    return response

@web.middleware
async def middleware2(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    print('Middleware 2 called')
    response = await handler(request)
    print('Middleware 2 finished')
    return response

app = web.Application(middlewares=[middleware1, middleware2])
app.router.add_get('/', test)
web.run_app(app)
```

출력 결과:

```python
Middleware 1 called
Middleware 2 called
Handler function called
Middleware 2 finished
Middleware 1 finished
```

### 요청 본문 스트림 소비

경고

미들웨어가 ([`read()`](web_reference.md#aiohttp.web.BaseRequest.read "aiohttp.web.BaseRequest.read"), [`text()`](web_reference.md#aiohttp.web.BaseRequest.text "aiohttp.web.BaseRequest.text"), [`json()`](web_reference.md#aiohttp.web.BaseRequest.json "aiohttp.web.BaseRequest.json"), [`post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")를 사용해) 요청 본문을 읽으면 본문 스트림이 소비됩니다. 하지만 이 고수준 메서드들은 결과를 캐시하므로, 핸들러나 다른 미들웨어가 이후에 호출하면 캐시된 같은 값을 반환합니다.

중요한 차이는 다음과 같습니다:

- 고수준 메서드([`read()`](web_reference.md#aiohttp.web.BaseRequest.read "aiohttp.web.BaseRequest.read"), [`text()`](web_reference.md#aiohttp.web.BaseRequest.text "aiohttp.web.BaseRequest.text"), [`json()`](web_reference.md#aiohttp.web.BaseRequest.json "aiohttp.web.BaseRequest.json"), [`post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post"))는 결과를 내부에 캐시하므로 여러 번 호출할 수 있고 같은 값을 반환합니다.
- [`content`](web_reference.md#aiohttp.web.BaseRequest.content "aiohttp.web.BaseRequest.content")를 통해 스트림에 직접 접근하면 이런 캐시 동작이 **없습니다**. `request.content`에서 직접 읽고 나면(예: `await request.content.read()`) 이후의 읽기는 빈 바이트를 반환합니다.

요청 본문을 기록하는 다음 미들웨어를 보세요:

```python
from aiohttp import web
from typing import Callable, Awaitable

async def logging_middleware(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    # This consumes the request body stream
    body = await request.text()
    print(f"Request body: {body}")
    return await handler(request)

async def handler(request: web.Request) -> web.Response:
    # This will return the same value that was read in the middleware
    # (i.e., the cached result, not an empty string)
    body = await request.text()
    return web.Response(text=f"Received: {body}")
```

반면 스트림에 직접 접근하는 경우는 다음과 같습니다(미들웨어에서는 권장하지 않음):

```python
async def stream_middleware(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    # Reading directly from the stream - this consumes it!
    data = await request.content.read()
    print(f"Stream data: {data}")
    return await handler(request)

async def handler(request: web.Request) -> web.Response:
    # This will return empty bytes because the stream was already consumed
    data = await request.content.read()
    # data will be b'' (empty bytes)

    # However, high-level methods would still work if called for the first time:
    # body = await request.text()  # This would read from internal cache if available
    return web.Response(text=f"Received: {data}")
```

미들웨어와 핸들러 사이에 공유해야 하는 원시 스트림 데이터를 다룰 때:

```python
raw_body_key = web.RequestKey("raw_body_key", bytes)

async def stream_parsing_middleware(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    # Read stream once and store the data
    raw_data = await request.content.read()
    request[raw_body_key] = raw_data
    return await handler(request)

async def handler(request: web.Request) -> web.Response:
    # Access the stored data instead of reading the stream again
    raw_data = request.get(raw_body_key, b'')
    return web.Response(body=raw_data)
```

### 예제

미들웨어의 흔한 용도는 사용자 지정 오류 페이지를 구현하는 것입니다. 다음 예제는 JSON REST 서비스에 어울리도록 404 오류를 JSON 응답으로 렌더링합니다:

```python
from aiohttp import web

@web.middleware
async def error_middleware(request, handler):
    try:
        response = await handler(request)
        if response.status != 404:
            return response
        message = response.message
    except web.HTTPException as ex:
        if ex.status != 404:
            raise
        message = ex.reason
    return web.json_response({'error': message})

app = web.Application(middlewares=[error_middleware])
```

### 미들웨어 팩토리

*미들웨어 팩토리*는 전달된 인자로 미들웨어를 만드는 함수입니다. 예를 들어 다음은 간단한 *미들웨어 팩토리*입니다:

```python
def middleware_factory(text):
    @middleware
    async def sample_middleware(request, handler):
        resp = await handler(request)
        resp.text = resp.text + text
        return resp
    return sample_middleware
```

일반 미들웨어와 달리, 함수 자체가 아니라 미들웨어 팩토리의 결과가 필요하다는 점을 기억하세요. 따라서 앱에 미들웨어 팩토리를 전달할 때는 실제로 호출해야 합니다:

```python
app = web.Application(middlewares=[middleware_factory(' wink')])
```

## 시그널

[미들웨어](#aiohttp-web-middlewares)는 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")가 준비되기 전이나 후에 [요청 핸들러](web_quickstart.md#aiohttp-web-handler)를 사용자 지정할 수 있지만, [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")가 준비되는 **동안에는** 사용자 지정할 수 없습니다. 이를 위해 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *시그널*을 제공합니다.

예를 들어 미들웨어는 *준비되지 않은* 응답의 HTTP 헤더만 바꿀 수 있지만([`StreamResponse.prepare()`](web_reference.md#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare") 참고), 스트리밍 응답과 웹소켓의 HTTP 헤더를 바꿀 훅이 필요할 때도 있습니다. 이는 기본 헤더가 계산된 뒤 헤더가 전송되기 직전에 호출되는 [`Application.on_response_prepare`](web_reference.md#aiohttp.web.Application.on_response_prepare "aiohttp.web.Application.on_response_prepare") 시그널을 구독하여 해결할 수 있습니다:

```python
async def on_prepare(request, response):
    response.headers['My-Header'] = 'value'

app.on_response_prepare.append(on_prepare)
```

또한 애플리케이션 구성 요소를 설정하고 해체하기 위해 [`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup")과 [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 시그널을 구독할 수 있습니다.

다음 예제는 asyncpg 연결 엔진을 올바르게 초기화하고 폐기합니다:

```python
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

pg_engine = web.AppKey("pg_engine", AsyncEngine)

async def create_pg(app):
    app[pg_engine] = await create_async_engine(
        "postgresql+asyncpg://postgre:@localhost:5432/postgre"
    )

async def dispose_pg(app):
    await app[pg_engine].dispose()

app.on_startup.append(create_pg)
app.on_cleanup.append(dispose_pg)
```

시그널 핸들러는 값을 반환해서는 안 되지만, 들어오는 가변 매개변수를 수정할 수 있습니다.

시그널 핸들러는 추가된 순서대로 차례로 실행됩니다. *aiohttp* 3.0부터 모든 핸들러는 비동기여야 합니다.

## 정리 컨텍스트

단순한 [`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup") / [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 쌍에는 여전히 함정이 있습니다. 시그널 핸들러들이 서로 독립적이라는 점입니다.

예를 들어 *시작* 시그널에 `[create_pg, create_redis]`가 있고 *정리* 시그널에 `[dispose_pg, dispose_redis]`가 있다고 합시다.

예컨대 `create_pg(app)` 호출이 실패하면 `create_redis(app)`는 호출되지 않습니다. 하지만 애플리케이션을 정리할 때는 `dispose_pg(app)`와 `dispose_redis(app)`가 둘 다 여전히 호출됩니다. *정리 시그널*은 시작/정리 쌍과 그 실행 상태를 알지 못하기 때문입니다.

해결책은 [`Application.cleanup_ctx`](web_reference.md#aiohttp.web.Application.cleanup_ctx "aiohttp.web.Application.cleanup_ctx")를 사용하는 것입니다:

```python
@contextlib.asynccontextmanager
async def pg_engine(app: web.Application):
    app[pg_engine] = await create_async_engine(
        "postgresql+asyncpg://postgre:@localhost:5432/postgre"
    )
    yield
    await app[pg_engine].dispose()

app.cleanup_ctx.append(pg_engine)
```

이 어트리뷰트는 *비동기 제너레이터*의 리스트이며, `yield` *앞*의 코드는 초기화 단계(*시작* 시 호출)이고 `yield` *뒤*의 코드는 *정리* 시 실행됩니다. 제너레이터에는 `yield`가 하나만 있어야 합니다.

*aiohttp*는 *시작 코드*가 성공적으로 끝난 경우에만 *정리 코드*가 호출되도록 보장합니다.

버전 3.1에 추가.

## 중첩 애플리케이션

하위 애플리케이션은 거대한 단일 코드 베이스의 문제를 해결하기 위해 설계되었습니다. 자체 비즈니스 로직과 관리 패널, 디버그 도구 모음 같은 도구가 있는 프로젝트가 있다고 가정해 봅시다.

관리 패널은 본질적으로 별개의 애플리케이션이지만, 모든 URL은 `/admin` 같은 접두사로 제공됩니다.

따라서 `admin`이라는 완전히 별개의 애플리케이션을 만들고 [`Application.add_subapp()`](web_reference.md#aiohttp.web.Application.add_subapp "aiohttp.web.Application.add_subapp")을 사용해 접두사와 함께 메인 앱에 연결하겠습니다:

```python
admin = web.Application()
# setup admin routes, signals and middlewares

app.add_subapp('/admin/', admin)
```

`app`과 `admin`의 미들웨어와 시그널은 연쇄됩니다.

즉 URL이 `'/admin/something'`이면 `app`의 미들웨어가 먼저 적용되고, 호출 체인에서 그다음이 `admin.middlewares`입니다.

[`Application.on_response_prepare`](web_reference.md#aiohttp.web.Application.on_response_prepare "aiohttp.web.Application.on_response_prepare") 시그널도 마찬가지입니다. 처리 중인 URL이 `admin` 하위 애플리케이션으로 라우팅되면 이 시그널은 최상위 `app`과 `admin` 모두에 전달됩니다.

[`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup"), [`Application.on_shutdown`](web_reference.md#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown"), [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 같은 공통 시그널은 등록된 모든 하위 애플리케이션에 전달됩니다. 전달되는 매개변수는 최상위 애플리케이션이 아니라 하위 애플리케이션 인스턴스입니다.

3단계 하위 애플리케이션을 2단계 하위 애플리케이션에 중첩할 수 있으며, 중첩 단계에는 제한이 없습니다.

하위 애플리케이션의 URL 역생성은 올바른 접두사가 붙은 url을 생성해야 합니다.

하지만 URL을 얻으려면 하위 애플리케이션의 라우터를 사용해야 합니다:

```python
admin = web.Application()
admin.add_routes([web.get('/resource', handler, name='name')])

app.add_subapp('/admin/', admin)

url = admin.router['name'].url_for()
```

예제에서 생성된 `url`의 값은 `URL('/admin/resource')`가 됩니다.

메인 애플리케이션이 하위 애플리케이션의 URL을 역생성해야 한다면 다음과 같은 명시적인 방법을 사용할 수 있습니다:

```python
admin = web.Application()
admin_key = web.AppKey('admin_key', web.Application)
admin.add_routes([web.get('/resource', handler, name='name')])

app.add_subapp('/admin/', admin)
app[admin_key] = admin

async def handler(request: web.Request):  # main application's handler
    admin = request.app[admin_key]
    url = admin.router['name'].url_for()
```

## *Expect* 헤더

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *Expect* 헤더를 지원합니다. 기본적으로 클라이언트에 `HTTP/1.1 100 Continue` 줄을 보내거나, 헤더 값이 “100-continue”가 아니면 `HTTPExpectationFailed`를 발생시킵니다. 라우트별로 사용자 지정 *Expect* 헤더 핸들러를 지정할 수 있습니다. 요청에 *Expect* 헤더가 있으면, 모든 헤더를 받은 뒤 애플리케이션의 [미들웨어](#aiohttp-web-middlewares)와 라우트 핸들러를 처리하기 전에 이 핸들러가 호출됩니다. 핸들러는 *None*을 반환할 수 있으며, 그 경우 요청 처리는 평소처럼 계속됩니다. 핸들러가 [`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse") 클래스의 인스턴스를 반환하면 *요청 핸들러*는 그것을 응답으로 사용합니다. 핸들러는 [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")의 서브클래스를 발생시킬 수도 있습니다. 이 경우 이후의 처리는 모두 이루어지지 않고 클라이언트는 해당하는 http 응답을 받습니다.

참고

요청의 Expect 필드에 있는 기대 값을 이해하지 못하거나 따를 수 없는 서버는 적절한 오류 상태로 응답해야 합니다(MUST). 기대 중 하나라도 충족할 수 없다면 서버는 417 (Expectation Failed) 상태로 응답해야 하고(MUST), 요청에 다른 문제가 있다면 다른 4xx 상태로 응답해야 합니다.

<http://www.w3.org/Protocols/rfc2616/rfc2616-sec14.html#sec14.20>

모든 검사를 통과하면 사용자 지정 핸들러는 반환하기 전에 *HTTP/1.1 100 Continue* 상태 코드를 *반드시* 기록해야 합니다.

다음 예제는 *Expect* 헤더에 대한 사용자 지정 핸들러를 설정하는 방법을 보여 줍니다:

```python
async def check_auth(request):
    if request.version != aiohttp.HttpVersion11:
        return

    if request.headers.get('EXPECT') != '100-continue':
        raise HTTPExpectationFailed(text="Unknown Expect: %s" % expect)

    if request.headers.get('AUTHORIZATION') is None:
        raise HTTPForbidden()

    request.transport.write(b"HTTP/1.1 100 Continue\r\n\r\n")

async def hello(request):
    return web.Response(body=b"Hello, world")

app = web.Application()
app.add_routes([web.add_get('/', hello, expect_handler=check_auth)])
```

## 사용자 지정 리소스 구현

사용자 지정 리소스를 등록하려면 `register_resource()`를 사용하세요. 리소스 인스턴스는 AbstractResource 인터페이스를 구현해야 합니다.

## 애플리케이션 러너

[`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")은 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 실행하는 간단한 *블로킹* API를 제공합니다.

애플리케이션을 *비동기로* 시작하거나 여러 HOST/PORT에서 제공하려면 [`AppRunner`](web_reference.md#aiohttp.web.AppRunner "aiohttp.web.AppRunner")가 있습니다.

`'localhost'`, 포트 `8080`에서 HTTP 사이트를 제공하는 간단한 시작 코드는 다음과 같습니다:

```python
runner = web.AppRunner(app)
await runner.setup()
site = web.TCPSite(runner, 'localhost', 8080)
await site.start()

while True:
    await asyncio.sleep(3600)  # sleep forever
```

제공을 중지하려면 [`AppRunner.cleanup()`](web_reference.md#aiohttp.web.AppRunner.cleanup "aiohttp.web.AppRunner.cleanup")을 호출하세요:

```python
await runner.cleanup()
```

버전 3.0에 추가.

## 정상 종료

그냥 모든 연결을 닫아서 *aiohttp 웹 서버*를 중지하는 것이 항상 만족스럽지는 않습니다.

aiohttp를 [`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")으로 실행하면 다음 단계에 따라 정상 종료를 시도합니다([러너](#aiohttp-web-app-runners)를 사용하는 경우 [`AppRunner.cleanup()`](web_reference.md#aiohttp.web.AppRunner.cleanup "aiohttp.web.AppRunner.cleanup")을 호출하면 7단계를 제외한 이 단계들이 수행됩니다).

1. 소켓에서 수신 대기하는 각 사이트를 중지하여 새 연결이 거부되게 합니다.
2. 유휴 keep-alive 연결을 닫습니다(활성 연결은 완료되면 닫히도록 설정합니다).
3. [`Application.on_shutdown`](web_reference.md#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown") 시그널을 호출합니다. 이 시그널은 웹소켓처럼 오래 지속되는 연결을 종료하는 데 사용해야 합니다(아래 참고).
4. 실행 중인 핸들러가 완료될 때까지 잠시 기다립니다. 이렇게 하면 대기 중인 핸들러가 성공적으로 완료될 수 있습니다. 타임아웃은 [`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")의 `shutdown_timeout`으로 조정할 수 있습니다.
5. 남은 연결을 닫고 그 핸들러를 취소합니다. 취소되는 핸들러를 잠시 기다리며, 이 시간도 `shutdown_timeout`으로 조정할 수 있습니다.
6. [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 시그널을 호출합니다. 이 시그널은 (DB 연결 같은) 리소스를 정리하는 데 사용해야 합니다. 여기에는 백그라운드 태스크가 성공적으로 완료되도록 보장하는 데 쓸 수 있는 [정리 컨텍스트](#aiohttp-web-cleanup-ctx)의 완료도 포함됩니다(예는 [핸들러 취소](#web-handler-cancellation)나 [aiojobs](http://aiojobs.readthedocs.io/en/latest/)참고).
7. 남은 태스크를 취소하고 완료되기를 기다립니다.

### 웹소켓 종료

한 가지 문제는 애플리케이션이 [웹소켓](glossary.md#term-websocket)이나 *데이터 스트리밍*을 지원한다면 서버가 종료될 때 열린 연결이 있을 가능성이 높다는 것입니다.

*라이브러리*는 그 연결을 정상적으로 닫는 방법을 알지 못하지만, 개발자가 [`Application.on_shutdown`](web_reference.md#aiohttp.web.Application.on_shutdown "aiohttp.web.Application.on_shutdown") 시그널 핸들러를 등록해 도울 수 있습니다.

개발자는 열린 연결의 목록을 유지해야 합니다([`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")이 좋은 후보입니다).

다음 [websocket](glossary.md#term-websocket) 코드는 웹소켓 핸들러의 예를 보여 줍니다:

```python
from aiohttp import web
import weakref

app = web.Application()
websockets = web.AppKey("websockets", weakref.WeakSet)
app[websockets] = weakref.WeakSet()

async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)

    request.app[websockets].add(ws)
    try:
        async for msg in ws:
            ...
    finally:
        request.app[websockets].discard(ws)

    return ws
```

그러면 시그널 핸들러는 다음과 같은 모습일 수 있습니다:

```python
from aiohttp import WSCloseCode

async def on_shutdown(app):
    for ws in set(app[websockets]):
        await ws.close(code=WSCloseCode.GOING_AWAY, message="Server shutdown")

app.on_shutdown.append(on_shutdown)
```

## 절대 타임아웃 값의 올림

*aiohttp*는 값이 5초 이상이면 내부 타임아웃 값을 **올림**합니다. 타임아웃은 `current_time + timeout`보다 큰 다음 정수 초에 만료됩니다.

절대 타임아웃 값의 올림에 관한 자세한 내용은 [타임아웃](client_quickstart.md#aiohttp-client-timeouts)에서 볼 수 있습니다.

기본 임곗값은 `handler_args` 매개변수를 사용해 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 수준에서 설정할 수 있습니다.

```python
app = web.Application(handler_args={"timeout_ceil_threshold": 1})
```

## 백그라운드 태스크

애플리케이션이 시작된 직후에 비동기 작업을 수행해야 할 때가 있습니다.

더 나아가 정교한 시스템에서는 애플리케이션의 요청 핸들러와 함께 이벤트 루프에서 백그라운드 태스크를 실행해야 할 수도 있습니다. 메시지 큐나 그 밖의 네트워크 메시지/이벤트 소스(예: ZeroMQ, Redis Pub/Sub, AMQP 등)를 수신 대기하다가 받은 메시지에 애플리케이션 안에서 반응하는 경우가 그렇습니다.

예를 들어 백그라운드 태스크가 `zmq.SUB` 소켓에서 ZeroMQ를 수신 대기하다가, 가져온 메시지를 처리하여 애플리케이션 어딘가(예: `application['websockets']` 리스트)에 저장된, 웹소켓으로 연결된 클라이언트들에게 전달할 수 있습니다.

이렇게 짧거나 오래 실행되는 백그라운드 태스크를 실행할 수 있도록, aiohttp는 애플리케이션의 요청 핸들러와 함께 실행될 [`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup") 시그널 핸들러를 등록하는 기능을 제공합니다.

예를 들어 금방 끝나는 태스크 하나와 애플리케이션이 살아 있는 동안 계속되는 장기 실행 태스크 두 개를 실행해야 한다고 합시다. 아래 예제처럼 적절한 백그라운드 태스크를 [`Application.on_startup`](web_reference.md#aiohttp.web.Application.on_startup "aiohttp.web.Application.on_startup") 시그널 핸들러나 [`Application.cleanup_ctx`](web_reference.md#aiohttp.web.Application.cleanup_ctx "aiohttp.web.Application.cleanup_ctx")로 등록할 수 있습니다:

```python
async def listen_to_redis(app: web.Application):
    client = redis.from_url("redis://localhost:6379")
    channel = "news"
    async with client.pubsub() as pubsub:
        await pubsub.subscribe(channel)
        while True:
            msg = await pubsub.get_message(ignore_subscribe_messages=True)
            if msg is not None:
                for ws in app["websockets"]:
                    await ws.send_str("{}: {}".format(channel, msg))

@contextlib.asynccontextmanager
async def background_tasks(app):
    app[redis_listener] = asyncio.create_task(listen_to_redis(app))

    yield

    app[redis_listener].cancel()
    with contextlib.suppress(asyncio.CancelledError):
        await app[redis_listener]

app = web.Application()
redis_listener = web.AppKey("redis_listener", asyncio.Task[None])
app.cleanup_ctx.append(background_tasks)
web.run_app(app)
```

`listen_to_redis` 태스크는 영원히 실행됩니다. 올바르게 종료하려면 [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup") 시그널 핸들러를 사용해 취소를 보낼 수 있습니다.

### 복잡한 애플리케이션

aiohttp가 애플리케이션의 유일한 부분이 아니어서, aiohttp [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")과 함께 추가 태스크나 프로세스를 실행해야 할 때도 있습니다.

일반적으로 이를 달성하는 가장 좋은 방법은 [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")을 프로그램의 진입점으로 사용하는 것입니다. 그러면 다른 태스크들은 [`Application.startup`](web_reference.md#aiohttp.web.Application.startup "aiohttp.web.Application.startup")과 [`Application.on_cleanup`](web_reference.md#aiohttp.web.Application.on_cleanup "aiohttp.web.Application.on_cleanup")을 통해 실행할 수 있습니다. [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")이 프로그램 전체의 수명 주기를 제어하게 하면 코드가 더 견고해지고, 태스크가 애플리케이션과 함께 시작되고 중지됨을 보장할 수 있습니다.

예를 들어 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")과 함께 오래 지속되는 태스크를 실행하는 일은 다음과 같은 [정리 컨텍스트](#aiohttp-web-cleanup-ctx) 함수로 할 수 있습니다:

```python
@contextlib.asynccontextmanager
async def run_other_task(_app):
    task = asyncio.create_task(other_long_task())

    yield

    task.cancel()
    with suppress(asyncio.CancelledError):
        await task  # Ensure any exceptions etc. are raised.

app.cleanup_ctx.append(run_other_task)
```

또는 다음과 같은 식으로 별도의 프로세스를 실행할 수 있습니다:

```python
@contextlib.asynccontextmanager
async def run_process(_app):
    proc = await asyncio.create_subprocess_exec(path)

    yield

    if proc.returncode is None:
        proc.terminate()
    await proc.wait()

app.cleanup_ctx.append(run_process)
```

## 오류 페이지 처리하기

*404 Not Found*나 *500 Internal Error* 같은 페이지는 사용자 지정 미들웨어로 처리할 수 있습니다. 예는 [polls 데모](https://aiohttp-demos.readthedocs.io/en/latest/tutorial.html#aiohttp-demos-polls-middlewares "(aiohttpdemos에서)")를 참고하세요.

## 프록시 뒤에 배포하기

[서버 배포](deployment.md#aiohttp-deployment)에서 설명했듯이, 프로덕션에서는 [nginx](glossary.md#term-nginx) 같은 *리버스 프록시 서버* 뒤에 *aiohttp* 웹 서버를 배포하는 것이 바람직합니다.

이렇게 하면 [`BaseRequest.scheme`](web_reference.md#aiohttp.web.BaseRequest.scheme "aiohttp.web.BaseRequest.scheme"), [`BaseRequest.host`](web_reference.md#aiohttp.web.BaseRequest.host "aiohttp.web.BaseRequest.host"), [`BaseRequest.remote`](web_reference.md#aiohttp.web.BaseRequest.remote "aiohttp.web.BaseRequest.remote") 같은 프로퍼티의 값이 올바르지 않게 됩니다.

실제 값은 프록시 서버에서 받아야 하며, 보통 `Forwarded`나 옛 방식인 `X-Forwarded-For`, `X-Forwarded-Host`, `X-Forwarded-Proto` HTTP 헤더가 사용됩니다.

*aiohttp*는 기본적으로 *forwarded* 헤더를 고려하지 않습니다. *보안 문제*가 생기기 때문입니다. HTTP 클라이언트도 이 헤더를 추가하여 신뢰할 수 없는 데이터 값을 밀어 넣을 수 있습니다.

그래서 *aiohttp 서버*는 *리버스 프록시 설정*과 긴밀하게 맞춘 사용자 지정 미들웨어에서 *forwarded* 헤더를 설정해야 합니다.

[`BaseRequest.scheme`](web_reference.md#aiohttp.web.BaseRequest.scheme "aiohttp.web.BaseRequest.scheme"), [`BaseRequest.host`](web_reference.md#aiohttp.web.BaseRequest.host "aiohttp.web.BaseRequest.host"), [`BaseRequest.remote`](web_reference.md#aiohttp.web.BaseRequest.remote "aiohttp.web.BaseRequest.remote"), [`BaseRequest.client_max_size`](web_reference.md#aiohttp.web.BaseRequest.client_max_size "aiohttp.web.BaseRequest.client_max_size"), [`BaseRequest.client_max_fields`](web_reference.md#aiohttp.web.BaseRequest.client_max_fields "aiohttp.web.BaseRequest.client_max_fields")를 바꾸려면 미들웨어에서 [`BaseRequest.clone()`](web_reference.md#aiohttp.web.BaseRequest.clone "aiohttp.web.BaseRequest.clone")을 사용할 수 있습니다.

더 보기

<https://github.com/aio-libs/aiohttp-remotes> 는 `Forwarded`와 `X-Forwarded-*` HTTP 헤더에 따라 *scheme*, *host*, *remote* 어트리뷰트를 수정하는 안전한 헬퍼를 제공합니다.

## CORS 지원

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 자체는 [교차 출처 리소스 공유](https://en.wikipedia.org/wiki/Cross-origin_resource_sharing) 를 지원하지 않지만, 이를 위한 aiohttp 플러그인 [aiohttp-cors](https://github.com/aio-libs/aiohttp-cors) 가 있습니다.

## 디버그 도구 모음

[aiohttp-debugtoolbar](https://github.com/aio-libs/aiohttp_debugtoolbar) 는 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 애플리케이션을 개발하는 동안 디버깅 도구 모음을 제공하는 아주 유용한 라이브러리입니다.

`pip`로 설치하세요:

```shell
$ pip install aiohttp_debugtoolbar
```

`aiohttp_debugtoolbar.setup()`을 호출하기만 하면 됩니다:

```python
import aiohttp_debugtoolbar
from aiohttp_debugtoolbar import toolbar_middleware_factory

app = web.Application()
aiohttp_debugtoolbar.setup(app)
```

도구 모음을 사용할 준비가 되었습니다. 즐기세요!!!

## 개발 도구

[aiohttp-devtools](https://github.com/aio-libs/aiohttp-devtools) 는 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 애플리케이션 개발을 간단하게 해 주는 두 가지 도구를 제공합니다.

`pip`로 설치하세요:

```shell
$ pip install aiohttp-devtools
```

`adev runserver`는 자동 리로드, 라이브 리로드, 정적 파일 제공 기능을 갖춘 개발 서버를 제공합니다.

로컬에서 앱을 만들고 실행하는 방법에 관한 문서와 전체 튜토리얼은 [aiohttp-devtools](https://github.com/aio-libs/aiohttp-devtools) 에서 볼 수 있습니다.
