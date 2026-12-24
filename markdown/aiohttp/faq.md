<!-- 원문: https://docs.aiohttp.org/en/stable/faq.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자주 묻는 질문(FAQ)

- [Flask처럼 @app.route 데코레이터를 만들 계획이 있나요?](#are-there-plans-for-an-app-route-decorator-like-in-flask)
- [aiohttp에 Flask의 “blueprint”나 Django의 “app” 같은 개념이 있나요?](#does-aiohttp-have-a-concept-like-flask-s-blueprint-or-django-s-app)
- [주어진 접두사로 시작하는 url과 일치하는 라우트는 어떻게 만드나요?](#how-do-i-create-a-route-that-matches-urls-with-a-given-prefix)
- [핸들러가 접근할 수 있도록 데이터베이스 연결을 어디에 두어야 하나요?](#where-do-i-put-my-database-connection-so-handlers-can-access-it)
- [미들웨어는 웹 핸들러가 사용할 데이터를 어떻게 저장할 수 있나요?](#how-can-middleware-store-data-for-web-handlers-to-use)
- [핸들러가 서로 다른 소스에서 들어오는 이벤트를 병렬로 받을 수 있나요?](#can-a-handler-receive-incoming-events-from-different-sources-in-parallel)
- [서버 쪽에서 프로그램으로 웹소켓을 닫으려면 어떻게 하나요?](#how-do-i-programmatically-close-a-websocket-server-side)
- [특정 IP 주소에서 요청을 보내려면 어떻게 하나요?](#how-do-i-make-a-request-from-a-specific-ip-address)
- [API 안정성과 사용 중단 정책은 어떻게 되나요?](#what-is-the-api-stability-and-deprecation-policy)
- [애플리케이션 전체에 gzip 압축을 활성화하려면 어떻게 하나요?](#how-do-i-enable-gzip-compression-globally-for-my-entire-application)
- [웹 서버 안에서 ClientSession을 어떻게 관리하나요?](#how-do-i-manage-a-clientsession-within-a-web-server)
- [하위 애플리케이션에서 데이터베이스 연결에 어떻게 접근하나요?](#how-do-i-access-database-connections-from-a-subapplication)
- [응답을 보낸 뒤 요청 핸들러에서 작업을 수행하려면 어떻게 하나요?](#how-do-i-perform-operations-in-a-request-handler-after-sending-the-response)
- [사용자 지정 미들웨어 응답이 올바르게 동작하도록 하려면 어떻게 하나요?](#how-do-i-make-sure-my-custom-middleware-response-will-behave-correctly)
- [이벤트 루프 밖에서 ClientSession을 만드는 것이 왜 위험한가요?](#why-is-creating-a-clientsession-outside-of-an-event-loop-dangerous)

## [Flask처럼 @app.route 데코레이터를 만들 계획이 있나요?](#id2)

aiohttp 2.3부터 [`RouteTableDef`](web_reference.md#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef")가 Flask의 `@app.route`와 비슷한 API를 제공합니다. [라우트를 등록하는 다른 방법](web_quickstart.md#aiohttp-web-alternative-routes-definition)을 참고하세요.

Flask의 `@app.route`와 달리 [`RouteTableDef`](web_reference.md#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef")는 모듈 네임스페이스에 `app`이 있을 필요가 없습니다(그런 방식은 순환 임포트로 이어지는 일이 많습니다).

대신 [`RouteTableDef`](web_reference.md#aiohttp.web.RouteTableDef "aiohttp.web.RouteTableDef")는 애플리케이션 인스턴스와 분리되어 있습니다:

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

## [aiohttp에 Flask의 “blueprint”나 Django의 “app” 같은 개념이 있나요?](#id3)

큰 애플리케이션을 작성한다면 Flask의 “blueprint”나 Django의 “app”과 비슷한 [중첩 애플리케이션](web_advanced.md#aiohttp-web-nested-applications)을 사용하는 것을 고려해 볼 만합니다.

참고: [중첩 애플리케이션](web_advanced.md#aiohttp-web-nested-applications).

## [주어진 접두사로 시작하는 url과 일치하는 라우트는 어떻게 만드나요?](#id4)

다음과 같이 할 수 있습니다:

```python
app.router.add_route('*', '/path/to/{tail:.+}', sink_handler)
```

첫 번째 인자 `*`는 모든 HTTP 메서드(*GET, POST, OPTIONS* 등)와 일치합니다. 두 번째 인자는 원하는 접두사를 가진 URL과 일치합니다. 세 번째 인자는 핸들러 함수입니다.

## [핸들러가 접근할 수 있도록 데이터베이스 연결을 어디에 두어야 하나요?](#id5)

[`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 객체는 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 인터페이스를 지원하며, 데이터베이스 연결이나 핸들러 사이에 공유하고 싶은 다른 리소스를 저장할 장소를 제공합니다.

```python
db_key = web.AppKey("db_key", DB)

async def go(request):
    db = request.app[db_key]
    cursor = await db.cursor()
    await cursor.execute('SELECT 42')
    # ...
    return web.Response(status=200, text='ok')

async def init_app(loop):
    app = Application(loop=loop)
    db = await create_connection(user='user', password='123')
    app[db_key] = db
    app.router.add_get('/', go)
    return app
```

## [미들웨어는 웹 핸들러가 사용할 데이터를 어떻게 저장할 수 있나요?](#id6)

[`aiohttp.web.Request`](web_reference.md#aiohttp.web.Request "aiohttp.web.Request")와 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")은 모두 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 인터페이스를 지원합니다.

따라서 요청 객체 안에 데이터를 저장할 수 있습니다.

```python
request_id_key = web.RequestKey("request_id_key", str)

@web.middleware
async def request_id_middleware(request, handler):
    request[request_id_key] = "some_request_id"
    return await handler(request)

async def handler(request):
    request_id = request[request_id_key]
```

예제는 <https://github.com/aio-libs/aiohttp_session> 코드를 참고하세요. `aiohttp_session.get_session(request)` 메서드는 `SESSION_KEY`를 사용해 요청별 세션 정보를 저장합니다.

aiohttp 3.0부터는 모든 응답 객체도 dict와 비슷한 구조입니다.

## [핸들러가 서로 다른 소스에서 들어오는 이벤트를 병렬로 받을 수 있나요?](#id7)

예.

예를 들어 두 가지 이벤트 소스가 있을 수 있습니다:

> 1. 최종 사용자의 이벤트를 위한 웹소켓
> 2. 애플리케이션의 다른 부분에서 오는 이벤트를 위한 Redis PubSub

이를 처리하는 가장 자연스러운 방법은 PubSub 처리를 위한 별도의 태스크를 만드는 것입니다.

[`aiohttp.web.WebSocketResponse.receive()`](web_reference.md#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive")를 병렬로 호출하는 것은 금지되어 있으며, 하나의 태스크만 웹소켓 읽기를 수행해야 합니다. 하지만 다른 태스크들이 같은 웹소켓 객체를 사용해 피어에 데이터를 보낼 수는 있습니다.

```python
async def handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    task = asyncio.create_task(
        read_subscription(ws, request.app[redis_key]))
    try:
        async for msg in ws:
            # handle incoming messages
            # use ws.send_str() to send data back
            ...

    finally:
        task.cancel()

async def read_subscription(ws, redis):
    channel, = await redis.subscribe('channel:1')

    try:
        async for msg in channel.iter():
            answer = process_the_message(msg)  # your function here
            await ws.send_str(answer)
    finally:
        await redis.unsubscribe('channel:1')
```

## [서버 쪽에서 프로그램으로 웹소켓을 닫으려면 어떻게 하나요?](#id8)

엔드포인트가 두 개인 애플리케이션이 있다고 합시다:

> 1. `/echo`: 사용자를 인증하는 웹소켓 에코 서버
> 2. `/logout_user`: 호출하면 그 사용자의 열린 웹소켓을 모두 닫음

한 가지 간단한 해결책은 [`aiohttp.web.Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application") 인스턴스에 사용자별 웹소켓 응답의 공유 레지스트리를 두고, `/logout_user` 핸들러에서 그 모두에 [`aiohttp.web.WebSocketResponse.close()`](web_reference.md#aiohttp.web.WebSocketResponse.close "aiohttp.web.WebSocketResponse.close")를 호출하는 것입니다:

```python
async def echo_handler(request):

    ws = web.WebSocketResponse()
    user_id = authenticate_user(request)
    await ws.prepare(request)
    request.app[websockets_key][user_id].add(ws)
    try:
        async for msg in ws:
            ws.send_str(msg.data)
    finally:
        request.app[websockets_key][user_id].remove(ws)

    return ws

async def logout_handler(request):

    user_id = authenticate_user(request)

    ws_closers = [ws.close()
                  for ws in request.app[websockets_key][user_id]
                  if not ws.closed]

    # Watch out, this will keep us from returning the response
    # until all are closed
    ws_closers and await asyncio.gather(*ws_closers)

    return web.Response(text='OK')

def main():
    loop = asyncio.get_event_loop()
    app = web.Application(loop=loop)
    app.router.add_route('GET', '/echo', echo_handler)
    app.router.add_route('POST', '/logout', logout_handler)
    app[websockets_key] = defaultdict(set)
    web.run_app(app, host='localhost', port=8080)
```

## [특정 IP 주소에서 요청을 보내려면 어떻게 하나요?](#id9)

시스템에 여러 IP 인터페이스가 있다면 소켓을 로컬에 바인딩하는 데 쓸 인터페이스를 하나 고를 수 있습니다:

```python
conn = aiohttp.TCPConnector(local_addr=('127.0.0.1', 0), loop=loop)
async with aiohttp.ClientSession(connector=conn) as session:
    ...
```

더 보기

[`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")와 `local_addr` 매개변수.

## [API 안정성과 사용 중단 정책은 어떻게 되나요?](#id10)

*aiohttp*는 [유의적 버전](https://semver.org)(SemVer)을 엄격히 따릅니다.

더 이상 쓰지 않는 어트리뷰트와 메서드는 문서에 *사용 중단*으로 표시되며 사용하면 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")이 발생합니다.

aiohttp `X.Y.Z`에서 `X`는 메이저 버전, `Y`는 마이너 버전, `Z`는 버그 수정 번호라고 합시다.

예를 들어 최신 릴리스 버전이 `aiohttp==3.0.6`이라면:

`3.0.7`은 버그를 수정하지만 새 기능은 없습니다.

`3.1.0`은 새 기능을 도입하고 일부 API를 사용 중단할 수 있지만 절대 제거하지는 않으며, 이전 릴리스의 버그 수정도 모두 병합됩니다.

`4.0.0`은 `3.Y` 버전들에서 모인 사용 중단 항목을 모두 제거하되, **마지막** `3.Y` 릴리스의 사용 중단 항목은 **제외**합니다. 그 항목들은 `5.0.0`에서 제거됩니다.

안타깝게도 **보안 취약점**이 발견되면 이 규칙을 어겨야 할 수도 있습니다. 하위 호환성을 깨지 않고는 보안 문제를 고칠 수 없다면, 버그 수정 릴리스가 호환성을 깨뜨릴 수 있습니다. 가능성은 낮지만 있을 수 있는 일입니다.

하위 호환되지 않는 모든 변경은 [변경 로그](https://docs.aiohttp.org/en/stable/changes.html#aiohttp-changes)에 명시적으로 표시됩니다.

## [애플리케이션 전체에 gzip 압축을 활성화하려면 어떻게 하나요?](#id11)

불가능합니다. 무엇을 압축하고 무엇을 압축하지 않을지 고르는 것은 까다로운 문제입니다.

전역 압축이 필요하다면 사용자 지정 미들웨어를 작성하세요. 또는 NGINX에서 압축을 활성화하세요(aiohttp를 리버스 프록시 뒤에 배포하고 계시죠?).

## [웹 서버 안에서 ClientSession을 어떻게 관리하나요?](#id12)

커넥션 풀링의 이점을 얻으려면 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")은 서버의 수명 동안 한 번만 만들어야 합니다.

세션은 내부에 쿠키를 저장합니다. 쿠키 처리가 필요 없다면 [`aiohttp.DummyCookieJar`](client_reference.md#aiohttp.DummyCookieJar "aiohttp.DummyCookieJar")를 사용하세요. http 호출마다 별도의 쿠키가 필요하지만 논리적 체인으로 처리해야 한다면, 하나의 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")를 별도의 클라이언트 세션들과 `connector_owner=False`와 함께 사용하세요.

## [하위 애플리케이션에서 데이터베이스 연결에 어떻게 접근하나요?](#id13)

하위 애플리케이션에서 메인(또는 바깥쪽) 앱으로의 접근을 제한한 것은 의도적인 선택입니다.

하위 애플리케이션은 설계상 격리된 단위입니다. 데이터베이스 객체를 공유해야 한다면 명시적으로 하세요:

```python
subapp[db_key] = mainapp[db_key]
mainapp.add_subapp("/prefix", subapp)
```

이는 [정리 컨텍스트](web_advanced.md#aiohttp-web-cleanup-ctx)에서도 할 수 있습니다:

```python
@contextlib.asynccontextmanager
async def db_context(app: web.Application) -> AsyncIterator[None]:
   async with create_db() as db:
      mainapp[db_key] = mainapp[subapp_key][db_key] = db
      yield

mainapp[subapp_key] = subapp
mainapp.add_subapp("/prefix", subapp)
mainapp.cleanup_ctx.append(db_context)
```

## [응답을 보낸 뒤 요청 핸들러에서 작업을 수행하려면 어떻게 하나요?](#id14)

응답 이후의 작업을 처리하는 미들웨어를 작성할 수 있지만, 이는 모든 요청 뒤에 실행됩니다. `aiohttp.web.Response.write_eof()`를 호출해 응답을 명시적으로 보낼 수 있습니다. 이 메서드는 핸들러가 반환되기 전에 전송을 시작하므로 후속 작업을 실행할 기회가 생깁니다:

```python
def ping_handler(request):
    """Send PONG and increase DB counter."""

    # explicitly send the response
    resp = web.json_response({'message': 'PONG'})
    await resp.prepare(request)
    await resp.write_eof()

    # increase the pong count
    request.app[db_key].inc_pong()

    return resp
```

[`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 객체를 반드시 반환해야 합니다. 응답이 이미 전송되었더라도 aiohttp 웹의 규약상 필요합니다.

## [사용자 지정 미들웨어 응답이 올바르게 동작하도록 하려면 어떻게 하나요?](#id15)

미들웨어 핸들러에서 사용자 지정 응답을 보내야 할 때가 있습니다. 필요할 때 항상 새 [`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response") 객체를 만들기만 하면 문제없습니다.

응답 객체는 유한 상태 기계(Finite State Machine)입니다. 서버가 한 번 보내고 나면 최종 상태에 도달하여 다시 사용할 수 없습니다.

다음 미들웨어는 두 번째 응답을 제공하는 순간 서버를 멈추게 합니다:

```python
from aiohttp import web

def misbehaved_middleware():
    # don't do this!
    cached = web.Response(status=200, text='Hi, I am cached!')

    @web.middleware
    async def middleware(request, handler):
        # ignoring response for the sake of this example
        _res = handler(request)
        return cached

    return middleware
```

기본 원칙은 *요청 하나에 응답 하나*입니다.

## [이벤트 루프 밖에서 ClientSession을 만드는 것이 왜 위험한가요?](#id16)

짧게 답하면, 모든 asyncio 객체의 수명 주기는 이벤트 루프의 수명 주기보다 짧아야 하기 때문입니다.

전체 설명은 더 깁니다. 모든 asyncio 객체는 이벤트 루프가 종료되기 전에 올바르게 완료되거나, 연결이 끊기거나, 닫혀야 합니다. 그렇지 않으면 예상치 못한 동작을 겪을 수 있습니다. 가장 나은 경우라면 닫히지 않은 리소스에 대한 경고가 나오고, 최악의 경우에는 프로그램이 그냥 멈추거나 기다리던 코루틴이 영영 재개되지 않습니다.

`mod.py`의 다음 코드를 보세요:

```python
import aiohttp

session = aiohttp.ClientSession()

async def fetch(url):
    async with session.get(url) as resp:
        return await resp.text()
```

세션은 현재 이벤트 루프 인스턴스를 가져와 비공개 변수에 저장합니다.

메인 모듈은 이 모듈을 임포트하고 `uvloop`(더 빠른 대체 이벤트 루프 구현)를 설치합니다.

`main.py`:

```python
import asyncio
import uvloop
import mod

asyncio.set_event_loop_policy(uvloop.EventLoopPolicy())
asyncio.run(main())
```

이 코드는 잘못되었습니다. `session`은 임포트 시점에 기본 `asyncio` 루프에 바인딩되지만, 루프는 **임포트 이후에** `set_event_loop()`로 바뀝니다. 그 결과 `fetch()` 호출이 멈춥니다.

임포트 의존성 지옥을 피하기 위해 *aiohttp*는 비동기 함수에서 `ClientSession`을 만들도록 권장합니다. 같은 정책이 `web.Application`에도 적용됩니다.

또 다른 사용 사례는 단위 테스트 작성입니다. 아주 많은 테스트 라이브러리(무엇보다 *aiohttp 테스트 도구*)가 테스트 함수를 실행할 때마다 새 루프 인스턴스를 만듭니다. 테스트를 격리하기 위해서입니다. 그렇지 않으면 이전 테스트에서 끝나지 않은 활동(타이머, 네트워크 패킷 등)이 현재 테스트를 방해하여 아주 알기 어렵고 불안정한 테스트 실패를 일으킬 수 있습니다.

참고: *클래스 변수*는 사실 숨겨진 전역 변수입니다. 다음 코드에는 `mod.py` 예제와 같은 문제가 있습니다. `session` 변수가 숨겨진 전역 객체입니다:

```python
class A:
    session = aiohttp.ClientSession()

    async def fetch(self, url):
        async with session.get(url) as resp:
            return await resp.text()
```
