<!-- 원문: https://docs.aiohttp.org/en/stable/web_quickstart.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹 서버 빠른 시작

## 간단한 웹 서버 실행하기

웹 서버를 구현하려면 먼저 [요청 핸들러](#aiohttp-web-handler)를 만듭니다.

요청 핸들러는 [`Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스를 유일한 매개변수로 받고 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 인스턴스를 반환하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")이어야 합니다:

```python
from aiohttp import web

async def hello(request):
    return web.Response(text="Hello, world")
```

다음으로 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스를 만들고 특정 *HTTP 메서드*와 *경로*에 요청 핸들러를 등록합니다:

```python
app = web.Application()
app.add_routes([web.get('/', hello)])
```

그런 다음 [`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app") 호출로 애플리케이션을 실행합니다:

```python
web.run_app(app)
```

이게 전부입니다. 이제 `http://localhost:8080/`으로 가서 결과를 확인하세요.

또는 *라우트 데코레이터*를 선호한다면 *라우트 테이블*을 만들고 [web-handler](glossary.md#term-web-handler)를 등록하세요:

```python
routes = web.RouteTableDef()

@routes.get('/')
async def hello(request):
    return web.Response(text="Hello, world")

app = web.Application()
app.add_routes(routes)
web.run_app(app)
```

두 방법은 본질적으로 같은 일을 하며 차이는 취향뿐입니다. 유명한 `urls.py`를 쓰는 *Django 스타일*을 선호하는지, 멋진 라우트 데코레이터를 쓰는 *Flask*를 선호하는지에 달려 있습니다.

*aiohttp* 서버 문서는 두 방법이 동등하다는 점을 강조하기 위해 코드 조각에서 둘 다 사용하며, 한 스타일에서 다른 스타일로 바꾸는 것은 아주 간단합니다.

더 보기

[정상 종료](web_advanced.md#aiohttp-web-graceful-shutdown) 절에서는 [`run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")이 하는 일과 복잡한 서버 초기화/종료를 처음부터 구현하는 방법을 설명합니다.

*비동기* 웹 애플리케이션 제공이나 여러 호스트 지원 같은 더 복잡한 경우를 다루는 방법은 [애플리케이션 러너](web_advanced.md#aiohttp-web-app-runners)를 참고하세요.

## 명령줄 인터페이스(CLI)

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *개발* 중에 TCP/IP로 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")을 빠르게 제공하기 위한 기본적인 CLI를 구현합니다:

```shell
$ python -m aiohttp.web -H localhost -P 8080 package.module:init_func
```

`package.module:init_func`는 임포트할 수 있는 [callable](glossary.md#term-callable)이어야 하며, 파싱되지 않은 명령줄 인자의 리스트를 받아 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스를 설정한 뒤 반환해야 합니다:

```python
def init_func(argv):
    app = web.Application()
    app.router.add_get("/", index_handler)
    return app
```

참고

로컬 개발에는 보통 [aiohttp-devtools](https://github.com/aio-libs/aiohttp-devtools) 를 사용할 것을 권장합니다.

## 핸들러

요청 핸들러는 [`Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request") 인스턴스를 유일한 인자로 받고 [`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")에서 파생된 인스턴스(예: [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response"))를 반환하는 [코루틴](../python/library/asyncio-task.md#coroutine "(in Python v3.15)")이어야 합니다:

```python
async def handler(request):
    return web.Response()
```

핸들러가 요청을 처리하게 하려면 [`get()`](web_reference.md#aiohttp.web.get "aiohttp.web.get")과 [`post()`](web_reference.md#aiohttp.web.post "aiohttp.web.post") 같은 헬퍼를 사용해 [`Application.add_routes()`](web_reference.md#aiohttp.web.Application.add_routes "aiohttp.web.Application.add_routes")로 특정 라우트(*HTTP 메서드*와 *경로* 쌍)에 등록합니다:

```python
app.add_routes([web.get('/', handler),
                web.post('/post', post_handler),
                web.put('/put', put_handler)])
```

또는 *라우트 데코레이터*를 사용합니다:

```python
routes = web.RouteTableDef()

@routes.get('/')
async def get_handler(request):
    ...

@routes.post('/post')
async def post_handler(request):
    ...

@routes.put('/put')
async def put_handler(request):
    ...

app.add_routes(routes)
```

[`route()`](web_reference.md#aiohttp.web.route "aiohttp.web.route")나 [`RouteTableDef.route()`](web_reference.md#aiohttp.web.RouteTableDef.route "aiohttp.web.RouteTableDef.route")는 와일드카드 *HTTP 메서드*도 지원하므로, 핸들러가 **어떤** *HTTP 메서드*든 해당 *경로*로 들어오는 요청을 처리하게 할 수 있습니다:

```python
app.add_routes([web.route('*', '/path', all_handler)])
```

*HTTP 메서드*는 나중에 요청 핸들러에서 [`aiohttp.web.BaseRequest.method`](web_reference.md#aiohttp.web.BaseRequest.method "aiohttp.web.BaseRequest.method") 프로퍼티로 조회할 수 있습니다.

기본적으로 `GET` 메서드로 추가한 엔드포인트는 `HEAD` 요청도 받아들이며, `GET` 요청일 때와 같은 응답 헤더를 반환합니다. 라우트에서 `HEAD` 요청을 거부할 수도 있습니다:

```python
web.get('/', handler, allow_head=False)
```

여기서 `handler`는 `HEAD` 요청에 호출되지 않으며, 서버는 `405: Method Not Allowed`로 응답합니다.

더 보기

[피어 연결 끊김](web_advanced.md#aiohttp-web-peer-disconnection) 절에서는 클라이언트 연결이 끊겼을 때 핸들러가 어떻게 동작하는지와 이를 최적으로 처리하는 방법을 설명합니다.

## 리소스와 라우트

내부적으로 라우트는 [`Application.router`](web_reference.md#aiohttp.web.Application.router "aiohttp.web.Application.router")([`UrlDispatcher`](web_reference.md#aiohttp.web.UrlDispatcher "aiohttp.web.UrlDispatcher") 인스턴스)가 처리합니다.

*라우터*는 *리소스*의 리스트입니다.

리소스는 요청된 URL에 대응하는 *라우트 테이블*의 항목입니다.

리소스는 다시 하나 이상의 *라우트*를 가집니다.

라우트는 *웹 핸들러*를 호출해 *HTTP 메서드*를 처리하는 것에 해당합니다.

따라서 *라우트*를 추가하면 내부에서 *리소스* 객체가 만들어집니다.

라이브러리 구현은 같은 경로에 대해 이어지는 모든 라우트 추가를 **병합**하여, 모든 HTTP 메서드에 대해 리소스를 하나만 추가합니다.

다음 두 예제를 보세요:

```python
app.add_routes([web.get('/path1', get_1),
                web.post('/path1', post_1),
                web.get('/path2', get_2),
                web.post('/path2', post_2)]
```

그리고:

```python
app.add_routes([web.get('/path1', get_1),
                web.get('/path2', get_2),
                web.post('/path2', post_2),
                web.post('/path1', post_1)]
```

첫 번째가 *최적화된* 것입니다. 이제 무슨 뜻인지 아셨을 것입니다.

### 가변 리소스

리소스는 *가변 경로*를 가질 수도 있습니다. 예를 들어 경로가 `'/a/{name}/c'`인 리소스는 `'/a/b/c'`, `'/a/1/c'`, `'/a/etc/c'` 같은 경로로 들어오는 모든 요청과 일치합니다.

가변 *부분*은 `{identifier}` 형식으로 지정하며, `identifier`는 나중에 [요청 핸들러](#aiohttp-web-handler)에서 그 *부분*과 일치한 값에 접근하는 데 사용할 수 있습니다. [`Request.match_info`](web_reference.md#aiohttp.web.Request.match_info "aiohttp.web.Request.match_info") 매핑에서 `identifier`를 조회하면 됩니다:

```python
@routes.get('/{name}')
async def variable_handler(request):
    return web.Response(
        text="Hello, {}".format(request.match_info['name']))
```

기본적으로 각 *부분*은 정규식 `[^{}/]+`와 일치합니다.

`{identifier:regex}` 형식으로 사용자 지정 정규식을 지정할 수도 있습니다:

```python
web.get(r'/{name:\d+}', handler)
```

### 이름 있는 리소스로 URL 역생성하기

라우트에는 *이름*도 줄 수 있습니다:

```python
@routes.get('/root', name='root')
async def handler(request):
    ...
```

이 이름은 나중에(예: [요청 핸들러](#aiohttp-web-handler)에서) 그 리소스에 접근하고 *URL*을 만드는 데 사용할 수 있습니다:

```python
url = request.app.router['root'].url_for().with_query({"a": "b", "c": "d"})
assert url == URL('/root?a=b&c=d')
```

더 흥미로운 예는 [가변 리소스](#aiohttp-web-variable-handler)의 *URL*을 만드는 것입니다:

```python
app.router.add_resource(r'/{user}/info', name='user-info')
```

이 경우 라우트의 *부분*들도 전달할 수 있습니다:

```python
url = request.app.router['user-info'].url_for(user='john_doe')
url_with_qs = url.with_query("a=b")
assert url_with_qs == '/john_doe/info?a=b'
```

### 핸들러를 클래스로 정리하기

위에서 설명했듯이 [핸들러](#aiohttp-web-handler)는 일급 코루틴일 수 있습니다:

```python
async def hello(request):
    return web.Response(text="Hello, world")

app.router.add_get('/', hello)
```

하지만 논리적으로 비슷한 핸들러들을 Python *클래스*로 묶는 편이 편리할 때도 있습니다.

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 구현 방식을 강제하지 않으므로, 애플리케이션 개발자는 원한다면 핸들러를 클래스로 정리할 수 있습니다:

```python
class Handler:

    def __init__(self):
        pass

    async def handle_intro(self, request):
        return web.Response(text="Hello, world")

    async def handle_greeting(self, request):
        name = request.match_info.get('name', "Anonymous")
        txt = "Hello, {}".format(name)
        return web.Response(text=txt)

handler = Handler()
app.add_routes([web.get('/intro', handler.handle_intro),
                web.get('/greet/{name}', handler.handle_greeting)])
```

### 클래스 기반 뷰

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 *클래스 기반 뷰*를 지원합니다.

[`View`](web_reference.md#aiohttp.web.View "aiohttp.web.View")를 상속하고 http 요청을 처리하는 메서드를 정의할 수 있습니다:

```python
class MyView(web.View):
    async def get(self):
        return await get_resp(self.request)

    async def post(self):
        return await post_resp(self.request)
```

핸들러는 *self*만 받고, 일반적인 [web-handler](glossary.md#term-web-handler)처럼 응답 객체를 반환하는 코루틴이어야 합니다. 요청 객체는 [`View.request`](web_reference.md#aiohttp.web.View.request "aiohttp.web.View.request") 프로퍼티로 가져올 수 있습니다.

뷰(위 예제의 `MyView`)를 구현한 다음에는 애플리케이션의 라우터에 등록해야 합니다:

```python
web.view('/path/to', MyView)
```

또는:

```python
@routes.view('/path/to')
class MyView(web.View):
    ...
```

이 예제는 */path/to*에 대한 GET과 POST 요청을 처리하지만, 구현되지 않은 HTTP 메서드에는 *405 Method not allowed* 예외를 발생시킵니다.

### 리소스 뷰

라우터에 등록된 *모든* 리소스는 [`UrlDispatcher.resources()`](web_reference.md#aiohttp.web.UrlDispatcher.resources "aiohttp.web.UrlDispatcher.resources") 메서드로 볼 수 있습니다:

```python
for resource in app.router.resources():
    print(resource)
```

*이름*을 주어 등록한 *일부* 리소스는 [`UrlDispatcher.named_resources()`](web_reference.md#aiohttp.web.UrlDispatcher.named_resources "aiohttp.web.UrlDispatcher.named_resources") 메서드로 볼 수 있습니다:

```python
for name, resource in app.router.named_resources().items():
    print(name, resource)
```

## 라우트를 등록하는 다른 방법

위에서 보인 코드 예제는 새 라우트를 추가하는 데 `app.router.add_get(...)` 등을 호출하는 *명령형* 스타일을 사용합니다.

두 가지 대안이 있습니다. 라우트 테이블과 라우트 데코레이터입니다.

라우트 테이블은 Django 방식과 비슷합니다:

```python
async def handle_get(request):
    ...

async def handle_post(request):
    ...

app.router.add_routes([web.get('/get', handle_get),
                       web.post('/post', handle_post),
```

이 코드는 [`add_routes()`](web_reference.md#aiohttp.web.UrlDispatcher.add_routes "aiohttp.web.UrlDispatcher.add_routes")를 호출하여, [`aiohttp.web.get()`](web_reference.md#aiohttp.web.get "aiohttp.web.get")이나 [`aiohttp.web.post()`](web_reference.md#aiohttp.web.post "aiohttp.web.post") 함수로 만든 *라우트 정의*([`aiohttp.web.RouteDef`](web_reference.md#aiohttp.web.RouteDef "aiohttp.web.RouteDef") 인스턴스)의 리스트를 등록합니다.

더 보기

[RouteDef와 StaticDef](web_reference.md#aiohttp-web-route-def) 레퍼런스.

라우트 데코레이터는 Flask 방식에 더 가깝습니다:

```python
routes = web.RouteTableDef()

@routes.get('/get')
async def handle_get(request):
    ...

@routes.post('/post')
async def handle_post(request):
    ...

app.router.add_routes(routes)
```

클래스 기반 뷰에 데코레이터를 사용할 수도 있습니다:

```python
routes = web.RouteTableDef()

@routes.view("/view")
class MyView(web.View):
    async def get(self):
        ...

    async def post(self):
        ...

app.router.add_routes(routes)
```

이 예제는 먼저 [`aiohttp.web.RouteTableDef`](web_reference.md#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef") 컨테이너를 만듭니다.

이 컨테이너는 새 라우트를 등록하기 위한 [`aiohttp.web.RouteTableDef.get()`](web_reference.md#aiohttp.web.RouteTableDef.get "aiohttp.web.RouteTableDef.get"), [`aiohttp.web.RouteTableDef.post()`](web_reference.md#aiohttp.web.RouteTableDef.post "aiohttp.web.RouteTableDef.post") 등의 데코레이터가 추가된 리스트 비슷한 객체입니다.

컨테이너를 채운 다음에는 [`add_routes()`](web_reference.md#aiohttp.web.UrlDispatcher.add_routes "aiohttp.web.UrlDispatcher.add_routes")를 사용해 등록된 *라우트 정의*를 애플리케이션의 라우터에 추가합니다.

더 보기

[RouteTableDef](web_reference.md#aiohttp-web-route-table-def) 레퍼런스.

세 가지 방법(명령형 호출, 라우트 테이블, 데코레이터)은 모두 동등하므로, 선호하는 것을 사용하거나 원하는 대로 섞어 쓸 수도 있습니다.

버전 2.3에 추가.

## JSON 응답

응답으로 JSON 데이터를 반환하는 일은 흔하므로, [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 JSON을 반환하기 위한 단축 함수 [`aiohttp.web.json_response()`](web_reference.md#aiohttp.web.json_response "aiohttp.web.json_response")를 제공합니다:

```python
async def handler(request):
    data = {'some': 'data'}
    return web.json_response(data)
```

이 단축 함수는 [`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 인스턴스를 반환하므로, 예를 들어 핸들러에서 반환하기 전에 쿠키를 설정할 수 있습니다.

## 사용자 세션

여러 요청에 걸쳐 사용자 데이터를 저장할 컨테이너가 필요할 때가 많습니다. 이 개념을 보통 *세션*이라고 합니다.

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")에는 내장된 *세션* 개념이 없지만, *세션* 지원을 추가하는 서드 파티 라이브러리 `aiohttp_session`이 있습니다:

```python
import asyncio
import time
import base64
from cryptography import fernet
from aiohttp import web
from aiohttp_session import setup, get_session, session_middleware
from aiohttp_session.cookie_storage import EncryptedCookieStorage

async def handler(request):
    session = await get_session(request)

    last_visit = session.get("last_visit")
    session["last_visit"] = time.time()
    text = "Last visited: {}".format(last_visit)

    return web.Response(text=text)

async def make_app():
    app = web.Application()
    # secret_key must be 32 url-safe base64-encoded bytes
    fernet_key = fernet.Fernet.generate_key()
    secret_key = base64.urlsafe_b64decode(fernet_key)
    setup(app, EncryptedCookieStorage(secret_key))
    app.add_routes([web.get('/', handler)])
    return app

web.run_app(make_app())
```

## HTTP 폼

HTTP 폼은 별도 준비 없이 지원됩니다.

폼의 메서드가 `"GET"`(`<form method="get">`)이면 [`aiohttp.web.BaseRequest.query`](web_reference.md#aiohttp.web.BaseRequest.query "aiohttp.web.BaseRequest.query")로 폼 데이터를 가져옵니다.

`"POST"` 메서드의 폼 데이터에 접근하려면 [`aiohttp.web.BaseRequest.post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")나 [`aiohttp.web.BaseRequest.multipart()`](web_reference.md#aiohttp.web.BaseRequest.multipart "aiohttp.web.BaseRequest.multipart")를 사용하세요.

[`aiohttp.web.BaseRequest.post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")는 `'application/x-www-form-urlencoded'`와 `'multipart/form-data'` 폼 데이터 인코딩(예: `<form enctype="multipart/form-data">`)을 모두 받습니다. 파일 데이터는 임시 디렉터리에 저장합니다. 본문이 client_max_size를 초과하거나 폼의 필드가 client_max_fields개(기본값 1000, 0이면 제한 없음)보다 많으면 post는 `HTTPRequestEntityTooLarge` 예외를 발생시킵니다. 효율을 위해서는 [`aiohttp.web.BaseRequest.multipart()`](web_reference.md#aiohttp.web.BaseRequest.multipart "aiohttp.web.BaseRequest.multipart")를 사용하세요. 큰 파일을 업로드할 때 특히 효과적입니다([파일 업로드](#aiohttp-web-file-upload)).

다음 폼으로 제출된 값은:

```html
<form action="/login" method="post" accept-charset="utf-8"
      enctype="application/x-www-form-urlencoded">

    <label for="login">Login</label>
    <input id="login" name="login" type="text" value="" autofocus/>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" value=""/>

    <input type="submit" value="login"/>
</form>
```

다음과 같이 접근할 수 있습니다:

```python
async def do_login(request):
    data = await request.post()
    login = data['login']
    password = data['password']
```

## 파일 업로드

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 브라우저에서 업로드한 파일을 처리하는 기능을 내장하고 있습니다.

먼저 HTML `<form>` 요소의 *enctype* 어트리뷰트가 `enctype="multipart/form-data"`로 설정되어 있는지 확인하세요. 예를 들어 다음은 MP3 파일을 받는 폼입니다:

```html
<form action="/store/mp3" method="post" accept-charset="utf-8"
      enctype="multipart/form-data">

    <label for="mp3">Mp3</label>
    <input id="mp3" name="mp3" type="file" value=""/>

    <input type="submit" value="submit"/>
</form>
```

그러면 [요청 핸들러](#aiohttp-web-handler)에서 파일 입력 필드에 [`FileField`](web_reference.md#aiohttp.web.FileField "aiohttp.web.FileField") 인스턴스로 접근할 수 있습니다. [`FileField`](web_reference.md#aiohttp.web.FileField "aiohttp.web.FileField")는 파일과 그 메타데이터 일부를 담는 단순한 컨테이너입니다:

```python
async def store_mp3_handler(request):

    # WARNING: don't do that if you plan to receive large files!
    data = await request.post()

    mp3 = data['mp3']

    # .filename contains the name of the file in string format.
    filename = mp3.filename

    # .file contains the actual file data that needs to be stored somewhere.
    mp3_file = data['mp3'].file

    content = mp3_file.read()

    return web.Response(body=content,
                        headers=MultiDict(
                            {'CONTENT-DISPOSITION': mp3_file}))
```

위 예제의 큰 경고가 눈에 띄었을 것입니다. 일반적인 문제는 [`aiohttp.web.BaseRequest.post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")가 페이로드 전체를 메모리로 읽어 OOM 오류가 발생할 수 있다는 것입니다. 이를 피하려면 멀티파트 업로드에는 [멀티파트 리더](multipart.md#aiohttp-multipart)를 반환하는 [`aiohttp.web.BaseRequest.multipart()`](web_reference.md#aiohttp.web.BaseRequest.multipart "aiohttp.web.BaseRequest.multipart")를 사용해야 합니다:

```python
async def store_mp3_handler(request):

    reader = await request.multipart()

    # /!\ Don't forget to validate your inputs /!\

    # reader.next() will `yield` the fields of your form

    field = await reader.next()
    assert field.name == 'name'
    name = await field.read(decode=True)

    field = await reader.next()
    assert field.name == 'mp3'
    filename = field.filename
    # You cannot rely on Content-Length if transfer is chunked.
    size = 0
    with open(os.path.join('/spool/yarrr-media/mp3/', filename), 'wb') as f:
        while True:
            chunk = await field.read_chunk()  # 8192 bytes by default.
            if not chunk:
                break
            size += len(chunk)
            f.write(chunk)

    return web.Response(text='{} sized of {} successfully stored'
                             ''.format(filename, size))
```

## 웹소켓(WebSocket)

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 별도 준비 없이 *웹소켓*을 지원합니다.

*웹소켓*을 설정하려면 [요청 핸들러](#aiohttp-web-handler)에서 [`WebSocketResponse`](web_reference.md#aiohttp.web.WebSocketResponse "aiohttp.web.WebSocketResponse")를 만들어 피어와 통신하는 데 사용하세요:

```python
async def websocket_handler(request):

    ws = web.WebSocketResponse()
    await ws.prepare(request)

    async for msg in ws:
        if msg.type == aiohttp.WSMsgType.TEXT:
            if msg.data == 'close':
                await ws.close()
            else:
                await ws.send_str(msg.data + '/answer')
        elif msg.type == aiohttp.WSMsgType.ERROR:
            print('ws connection closed with exception %s' %
                  ws.exception())

    print('websocket connection closed')

    return ws
```

이 핸들러는 HTTP GET 처리기로 등록해야 합니다:

```python
app.add_routes([web.get('/ws', websocket_handler)])
```

## 리디렉션

사용자를 다른 엔드포인트로 리디렉션하려면 절대 URL, 상대 URL 또는 뷰 이름(라우터의 인자)으로 `HTTPFound`를 발생시키세요:

```python
raise web.HTTPFound('/redirect')
```

다음 예제는 라우트에서 이름이 ‘login’인 뷰로 리디렉션하는 것을 보여 줍니다:

```python
async def handler(request):
    location = request.app.router['login'].url_for()
    raise web.HTTPFound(location=location)

router.add_get('/handler', handler)
router.add_get('/login', login_handler, name='login')
```

로그인 검증을 포함한 예제:

```python
@aiohttp_jinja2.template('login.html')
async def login(request):

    if request.method == 'POST':
        form = await request.post()
        error = validate_login(form)
        if error:
            return {'error': error}
        else:
            # login form is valid
            location = request.app.router['index'].url_for()
            raise web.HTTPFound(location=location)

    return {}

app.router.add_get('/', index, name='index')
app.router.add_get('/login', login, name='login')
app.router.add_post('/login', login, name='login')
```

## 예외

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 모든 *HTTP 상태 코드*에 대한 예외 집합을 정의합니다.

각 예외는 [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")의 서브클래스이며 HTTP 상태 코드 하나에 대응합니다:

```python
async def handler(request):
    raise aiohttp.web.HTTPFound('/redirect')
```

경고

[`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")이나 그 서브클래스를 반환하는 것은 사용이 중단되었으며 이후 aiohttp 버전에서 제거될 예정입니다.

각 예외 클래스에는 [**RFC 2068**](https://datatracker.ietf.org/doc/html/rfc2068.html)에 따른 상태 코드가 있습니다. 100~300번대 코드는 실제로는 오류가 아니고, 400번대는 클라이언트 오류, 500번대는 서버 오류입니다.

HTTP 예외 계층도:

```python
Exception
  HTTPException
    HTTPSuccessful
      * 200 - HTTPOk
      * 201 - HTTPCreated
      * 202 - HTTPAccepted
      * 203 - HTTPNonAuthoritativeInformation
      * 204 - HTTPNoContent
      * 205 - HTTPResetContent
      * 206 - HTTPPartialContent
    HTTPRedirection
      * 300 - HTTPMultipleChoices
      * 301 - HTTPMovedPermanently
      * 302 - HTTPFound
      * 303 - HTTPSeeOther
      * 304 - HTTPNotModified
      * 305 - HTTPUseProxy
      * 307 - HTTPTemporaryRedirect
      * 308 - HTTPPermanentRedirect
    HTTPError
      HTTPClientError
        * 400 - HTTPBadRequest
        * 401 - HTTPUnauthorized
        * 402 - HTTPPaymentRequired
        * 403 - HTTPForbidden
        * 404 - HTTPNotFound
        * 405 - HTTPMethodNotAllowed
        * 406 - HTTPNotAcceptable
        * 407 - HTTPProxyAuthenticationRequired
        * 408 - HTTPRequestTimeout
        * 409 - HTTPConflict
        * 410 - HTTPGone
        * 411 - HTTPLengthRequired
        * 412 - HTTPPreconditionFailed
        * 413 - HTTPRequestEntityTooLarge
        * 414 - HTTPRequestURITooLong
        * 415 - HTTPUnsupportedMediaType
        * 416 - HTTPRequestRangeNotSatisfiable
        * 417 - HTTPExpectationFailed
        * 421 - HTTPMisdirectedRequest
        * 422 - HTTPUnprocessableEntity
        * 424 - HTTPFailedDependency
        * 426 - HTTPUpgradeRequired
        * 428 - HTTPPreconditionRequired
        * 429 - HTTPTooManyRequests
        * 431 - HTTPRequestHeaderFieldsTooLarge
        * 451 - HTTPUnavailableForLegalReasons
      HTTPServerError
        * 500 - HTTPInternalServerError
        * 501 - HTTPNotImplemented
        * 502 - HTTPBadGateway
        * 503 - HTTPServiceUnavailable
        * 504 - HTTPGatewayTimeout
        * 505 - HTTPVersionNotSupported
        * 506 - HTTPVariantAlsoNegotiates
        * 507 - HTTPInsufficientStorage
        * 510 - HTTPNotExtended
        * 511 - HTTPNetworkAuthenticationRequired
```

모든 HTTP 예외는 생성자 시그니처가 같습니다:

```python
HTTPNotFound(*, headers=None, reason=None,
             body=None, text=None, content_type=None)
```

직접 지정하지 않으면 *headers*는 *기본 응답 헤더*에 추가됩니다.

`HTTPMultipleChoices`, `HTTPMovedPermanently`, `HTTPFound`, `HTTPSeeOther`, `HTTPUseProxy`, `HTTPTemporaryRedirect` 클래스의 생성자 시그니처는 다음과 같습니다:

```python
HTTPFound(location, *, headers=None, reason=None,
          body=None, text=None, content_type=None)
```

여기서 *location*은 *Location HTTP 헤더*의 값입니다.

`HTTPMethodNotAllowed`는 들어온 지원되지 않는 메서드와 허용되는 메서드의 리스트를 제공하여 만듭니다:

```python
HTTPMethodNotAllowed(method, allowed_methods, *,
                     headers=None, reason=None,
                     body=None, text=None, content_type=None)
```

`HTTPUnavailableForLegalReasons`는 (차단을 시행하는 주체로서) 자신을 가리키는 `link`와, `text`에 담은 차단에 대한 설명으로 만들어야 합니다:

```python
HTTPUnavailableForLegalReasons(link, *,
                               headers=None, reason=None,
                               body=None, text=None, content_type=None)
```
