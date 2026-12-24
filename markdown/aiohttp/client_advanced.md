<!-- 원문: https://docs.aiohttp.org/en/stable/client_advanced.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 고급 사용법

## 클라이언트 세션

[`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")은 모든 클라이언트 API 작업의 심장이자 주된 진입점입니다.

먼저 세션을 만들고, 그 인스턴스로 HTTP 요청을 수행하고 웹소켓 연결을 시작합니다.

세션은 쿠키 저장소와 커넥션 풀을 가지고 있으므로, 같은 세션이 보내는 HTTP 요청 사이에 쿠키와 연결이 공유됩니다.

## 사용자 지정 요청 헤더

요청에 HTTP 헤더를 추가해야 한다면 *headers* 매개변수에 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")로 전달하세요.

예를 들어 content-type을 직접 지정하려면:

```python
url = 'http://example.com/image'
payload = b'GIF89a\x01\x00\x01\x00\x00\xff\x00,\x00\x00'
          b'\x00\x00\x01\x00\x01\x00\x00\x02\x00;'
headers = {'content-type': 'image/gif'}

await session.post(url,
                   data=payload,
                   headers=headers)
```

모든 세션 요청에 적용할 기본 헤더를 설정할 수도 있습니다:

```python
headers={"Authorization": "Basic bG9naW46cGFzcw=="}
async with aiohttp.ClientSession(headers=headers) as session:
    async with session.get("http://httpbin.org/headers") as r:
        json_body = await r.json()
        assert json_body['headers']['Authorization'] == \
            'Basic bG9naW46cGFzcw=='
```

일반적인 사용 사례는 JSON 본문을 보내는 것입니다. 위에서 보인 것처럼 content type을 직접 지정할 수도 있지만, 전용 키워드 `json`을 사용하는 편이 더 편리합니다:

```python
await session.post(url, json={'example': 'text'})
```

*text/plain*의 경우:

```python
await session.post(url, data='Привет, Мир!')
```

## 인증

HTTP 기본 인증(Basic Authentication)의 경우 [`encode_basic_auth()`](client_reference.md#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth")로 `Authorization` 헤더를 만들어 `headers`로 전달하세요:

```python
from aiohttp import ClientSession, encode_basic_auth

headers = {"Authorization": encode_basic_auth("user", "pass")}
async with ClientSession(headers=headers) as session:
    ...
```

버전 3.14부터 폐지됨: `auth` 매개변수와 [`BasicAuth`](client_reference.md#aiohttp.BasicAuth "aiohttp.BasicAuth") 클래스는 사용이 중단되었으며 4.0에서 제거될 예정입니다. 위에서 보인 것처럼 [`encode_basic_auth()`](client_reference.md#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth")를 `headers` 매개변수와 함께 사용하세요.

HTTP 다이제스트 인증의 경우 [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware") 클라이언트 미들웨어를 사용하세요:

```python
from aiohttp import ClientSession, DigestAuthMiddleware

# Create the middleware with your credentials
digest_auth = DigestAuthMiddleware(login="user", password="password")

# Pass it to the ClientSession as a tuple
async with ClientSession(middlewares=(digest_auth,)) as session:
    # The middleware will automatically handle auth challenges
    async with session.get("https://example.com/protected") as resp:
        print(await resp.text())
```

[`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware")는 RFC 7616에 따라 HTTP 다이제스트 인증을 구현하며, 기본 인증보다 더 안전한 대안을 제공합니다. MD5, SHA, SHA-256, SHA-512와 그 세션 변형을 포함한 모든 표준 해시 알고리즘을 지원하고, ‘auth’와 ‘auth-int’ 보호 품질(qop) 옵션을 모두 지원합니다. 이 미들웨어는 401 응답을 가로채 올바른 자격 증명으로 재시도함으로써 인증 흐름을 자동으로 처리합니다.

요청이 리디렉션되고 리디렉션 URL에 자격 증명이 포함되어 있으면, 그 자격 증명이 이전에 설정한 자격 증명보다 우선한다는 점에 유의하세요. 즉 `http://user@example.com`이 `http://other_user@example.com`으로 리디렉션하면 두 번째 요청은 `other_user`로 인증됩니다. `auth` 매개변수와 *최초* URL의 인증 정보를 둘 다 제공하면 [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다.

다른 인증 흐름의 경우 `Authorization` 헤더를 직접 설정할 수 있습니다:

```python
headers = {"Authorization": "Bearer eyJh...0M30"}
async with ClientSession(headers=headers) as session:
    ...
```

세션의 인증 헤더는 필요할 때마다 갱신할 수 있습니다. 예를 들면:

```python
session.headers["Authorization"] = "Bearer eyJh...1OH0"
```

[`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 인스턴스를 만들 때 헤더 딕셔너리의 *사본*이 어트리뷰트로 설정된다는 점에 유의하세요([`multidict.CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)") 객체로). 원래 딕셔너리를 갱신해도 아무 효과가 없습니다.

인증 헤더 값이 주기적으로 만료되는 경우, [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 태스크를 사용해 백그라운드에서 세션의 기본 헤더를 갱신할 수 있습니다.

참고

다른 호스트나 프로토콜로 리디렉션되면 `Authorization` 헤더는 제거됩니다.

## 클라이언트 미들웨어

클라이언트는 요청과 응답을 가로채는 미들웨어를 지원합니다. 인증, 로깅, 요청/응답 수정, 재시도 등에 유용합니다.

더 많은 예제와 흔히 쓰는 미들웨어 패턴은 [클라이언트 미들웨어 쿡북](client_middleware_cookbook.md#aiohttp-client-middleware-cookbook)을 참고하세요.

### 미들웨어 만들기

미들웨어를 만들려면 요청 객체와 핸들러 함수를 받아 응답을 반환하는 비동기 함수(또는 호출 가능한 클래스)를 정의합니다. 미들웨어는 [`ClientMiddlewareType`](client_reference.md#aiohttp.ClientMiddlewareType "aiohttp.ClientMiddlewareType") 시그니처를 따라야 합니다:

```python
async def auth_middleware(req: ClientRequest, handler: ClientHandlerType) -> ClientResponse:
    req.headers["Authorization"] = get_auth_header()
    return await handler(req)
```

### 미들웨어 사용하기

미들웨어는 클라이언트 세션이나 개별 요청에 적용할 수 있습니다:

```python
# Apply to all requests in a session
async with ClientSession(middlewares=(my_middleware,)) as session:
    resp = await session.get("http://example.com")

# Apply to a specific request
async with ClientSession() as session:
    resp = await session.get("http://example.com", middlewares=(my_middleware,))
```

### 미들웨어 체이닝

여러 미들웨어는 나열된 순서대로 적용됩니다:

```python
# Middlewares are applied in order: logging -> auth -> request
async with ClientSession(middlewares=(logging_middleware, auth_middleware)) as session:
    async with session.get("http://example.com") as resp:
        ...
```

미들웨어 순서에서 이해해야 할 핵심은 실행 흐름이 다음 패턴을 따른다는 것입니다:

1. 리스트의 첫 번째 미들웨어가 가장 먼저 호출되어, 핸들러를 호출하기 전까지의 코드를 실행합니다
2. 핸들러는 체인의 다음 미들웨어입니다(더 이상 미들웨어가 없으면 요청 핸들러입니다)
3. 핸들러가 응답을 반환하면, 마지막 미들웨어의 핸들러 호출 바로 다음부터 실행이 이어집니다
4. 이렇게 하여 중첩된 “양파 같은” 실행 패턴이 만들어집니다

예를 들어 `middlewares=(middleware1, middleware2)`라면 실행 순서는 다음과 같습니다:

1. `middleware1` 진입(요청 전 코드)
2. `middleware2` 진입(요청 전 코드)
3. 실제 요청 핸들러 실행
4. `middleware2` 종료(응답 후 코드)
5. `middleware1` 종료(응답 후 코드)

이런 평면 구조는 미들웨어가 모든 재시도 전에 한 번만 적용되는 것이 아니라, 클라이언트의 재시도 루프 안에서 재시도할 때마다 적용된다는 뜻입니다. 덕분에 미들웨어는 재시도할 때마다 요청을 새로 수정할 수 있습니다.

예를 들어 재시도 미들웨어와 로깅 미들웨어가 있고 재시도되는 모든 요청을 따로 기록하고 싶다면 `middlewares=(retry_mw, logging_mw)`로 지정해야 합니다. 순서를 뒤집어 `middlewares=(logging_mw, retry_mw)`로 하면 재시도를 몇 번 하든 한 번만 기록합니다.

참고

클라이언트 미들웨어는 강력한 기능이지만 신중하게 사용해야 합니다. 미들웨어마다 요청 처리에 오버헤드가 더해집니다. 정적 헤더 추가 같은 단순한 사용 사례에는 요청 매개변수(예: `headers`)나 세션 설정을 대신 쓸 수 있는 경우가 많습니다.

## 사용자 지정 쿠키

자신의 쿠키를 서버에 보내려면 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 생성자의 *cookies* 매개변수를 사용할 수 있습니다:

```python
url = 'http://httpbin.org/cookies'
cookies = {'cookies_are': 'working'}
async with ClientSession(cookies=cookies) as session:
    async with session.get(url) as resp:
        assert await resp.json() == {
           "cookies": {"cookies_are": "working"}}
```

참고

`httpbin.org/cookies` 엔드포인트는 요청 쿠키를 JSON으로 인코딩한 본문으로 반환합니다. 세션 쿠키에 접근하려면 [`ClientSession.cookie_jar`](client_reference.md#aiohttp.ClientSession.cookie_jar "aiohttp.ClientSession.cookie_jar")를 참고하세요.

[`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")을 사용해 여러 요청 사이에 쿠키를 공유할 수 있습니다:

```python
async with aiohttp.ClientSession() as session:
    async with session.get(
        "http://httpbin.org/cookies/set?my_cookie=my_value",
        allow_redirects=False
    ) as resp:
        assert resp.cookies["my_cookie"].value == "my_value"
    async with session.get("http://httpbin.org/cookies") as r:
        json_body = await r.json()
        assert json_body["cookies"]["my_cookie"] == "my_value"
```

## 응답 헤더와 쿠키

서버 응답의 [`ClientResponse.headers`](client_reference.md#aiohttp.ClientResponse.headers "aiohttp.ClientResponse.headers")를 [`CIMultiDictProxy`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDictProxy "(multidict에서)")로 볼 수 있습니다:

```python
assert resp.headers == {
    'ACCESS-CONTROL-ALLOW-ORIGIN': '*',
    'CONTENT-TYPE': 'application/json',
    'DATE': 'Tue, 15 Jul 2014 16:49:51 GMT',
    'SERVER': 'gunicorn/18.0',
    'CONTENT-LENGTH': '331',
    'CONNECTION': 'keep-alive'}
```

다만 이 딕셔너리는 특별합니다. 오직 HTTP 헤더를 위해 만들어진 것이기 때문입니다. [RFC 7230](http://tools.ietf.org/html/rfc7230#section-3.2) 에 따르면 HTTP 헤더 이름은 대소문자를 구분하지 않습니다. 또한 HTTP 프로토콜처럼 같은 키에 여러 값을 지원합니다.

따라서 어떤 대소문자를 써도 헤더에 접근할 수 있습니다:

```python
assert resp.headers['Content-Type'] == 'application/json'

assert resp.headers.get('content-type') == 'application/json'
```

모든 헤더는 `surrogateescape` 옵션을 사용하는 UTF-8로 바이너리 데이터에서 변환됩니다. 대부분의 경우 잘 동작하지만, 서버가 비표준 인코딩을 사용한다면 변환되지 않은 데이터가 필요할 때도 있습니다. 이런 헤더는 [**RFC 7230**](https://datatracker.ietf.org/doc/html/rfc7230.html) 관점에서는 형식이 잘못되었지만, [`ClientResponse.raw_headers`](client_reference.md#aiohttp.ClientResponse.raw_headers "aiohttp.ClientResponse.raw_headers") 프로퍼티로 가져올 수 있습니다:

```python
assert resp.raw_headers == (
    (b'SERVER', b'nginx'),
    (b'DATE', b'Sat, 09 Jan 2016 20:28:40 GMT'),
    (b'CONTENT-TYPE', b'text/html; charset=utf-8'),
    (b'CONTENT-LENGTH', b'12150'),
    (b'CONNECTION', b'keep-alive'))
```

응답에 *HTTP 쿠키*가 들어 있다면 빠르게 접근할 수 있습니다:

```python
url = 'http://example.com/some/cookie/setting/url'
async with session.get(url) as resp:
    print(resp.cookies['example_cookie_name'])
```

참고

응답 쿠키에는 리디렉션 체인의 **마지막** 요청의 `Set-Cookie` 헤더에 있던 값만 들어 있습니다. 모든 리디렉션 요청의 쿠키를 모으려면 [aiohttp.ClientSession](#aiohttp-client-session) 객체를 사용하세요.

## 리디렉션 기록

요청이 리디렉션되었다면 [`history`](client_reference.md#aiohttp.ClientResponse.history "aiohttp.ClientResponse.history") 어트리뷰트로 이전 응답들을 볼 수 있습니다:

```python
resp = await session.get('http://example.com/some/redirect/')
assert resp.status == 200
assert resp.url = URL('http://example.com/some/other/url/')
assert len(resp.history) == 1
assert resp.history[0].status == 301
assert resp.history[0].url = URL(
    'http://example.com/some/redirect/')
```

리디렉션이 일어나지 않았거나 `allow_redirects`가 `False`로 설정되어 있으면 history는 빈 시퀀스입니다.

## 쿠키 저장소(Cookie Jar)

### 쿠키 안전성

기본적으로 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")은 엄격한 버전의 [`aiohttp.CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")를 사용합니다. [**RFC 2109**](https://datatracker.ietf.org/doc/html/rfc2109.html)는 DNS 이름 대신 IP 주소를 가진 URL(예: `http://127.0.0.1:80/cookie`)에서 쿠키를 받는 것을 명시적으로 금지합니다.

이는 바람직하지만, 테스트를 위해 이런 쿠키를 지원하도록 켜야 할 때도 있습니다. [`aiohttp.CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar") 생성자에 `unsafe=True`를 전달하면 됩니다:

```python
jar = aiohttp.CookieJar(unsafe=True)
session = aiohttp.ClientSession(cookie_jar=jar)
```

### 쿠키 인용 처리 루틴

클라이언트는 [**RFC 2109**](https://datatracker.ietf.org/doc/html/rfc2109.html)를 따르는 `SimpleCookie` 인용 처리 루틴을 사용하며, 이 RFC는 다시 [**RFC 2068**](https://datatracker.ietf.org/doc/html/rfc2068.html)의 문자 정의를 참조합니다. 이 루틴은 텍스트가 아닌 모든 문자를 4글자 시퀀스, 즉 슬래시와 그 문자에 해당하는 세 자리 8진수로 변환하는 양방향 인용 알고리즘을 제공합니다. `\`나 `"`는 모두 앞에 `\` 슬래시를 붙여 인용합니다. (RFC가 말하는 것과 달리) 브라우저가 실제로 쿠키를 다루는 방식 때문에 `,`와 `;`도 인코딩합니다.

일부 백엔드 시스템은 인용된 쿠키를 지원하지 않습니다. [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar") 생성자에 `quote_cookie=False`를 전달해 이 인용 처리 루틴을 건너뛸 수 있습니다:

```python
jar = aiohttp.CookieJar(quote_cookie=False)
session = aiohttp.ClientSession(cookie_jar=jar)
```

### 더미 쿠키 저장소

쿠키 처리가 바람직하지 않을 때도 있습니다. 이를 위해 클라이언트 세션에 [`aiohttp.DummyCookieJar`](client_reference.md#aiohttp.DummyCookieJar "aiohttp.DummyCookieJar") 인스턴스를 전달할 수 있습니다:

```python
jar = aiohttp.DummyCookieJar()
session = aiohttp.ClientSession(cookie_jar=jar)
```

## 미리 압축한 데이터 업로드하기

aiohttp에 전달하기 전에 이미 압축된 데이터를 업로드하려면, 사용한 압축 알고리즘 이름(보통 `deflate`나 `gzip`)을 `Content-Encoding` 헤더의 값으로 하여 요청 함수를 호출하세요:

```python
async def my_coroutine(session, headers, my_data):
    data = zlib.compress(my_data)
    headers = {'Content-Encoding': 'deflate'}
    async with session.post('http://httpbin.org/post',
                            data=data,
                            headers=headers)
        pass
```

## JSON 응답의 콘텐츠 유형 검증 비활성화하기

표준은 JSON의 `Content-Type` HTTP 헤더를 `application/json`이나 그 확장 형식(예: `application/vnd.custom-type+json`)으로 명시적으로 제한합니다. 안타깝게도 일부 서버는 `text/html` 같은 잘못된 유형을 보냅니다.

이 문제는 두 가지 방법으로 우회할 수 있습니다:

1. 예상되는 유형을 명시적으로 전달합니다(이 경우 검사는 확장 형식 지원 없이 엄격하게 이루어지므로 `custom/xxx+type`은 허용되지 않습니다):

   `await resp.json(content_type='custom/type')`.
2. 검사를 완전히 비활성화합니다:

   `await resp.json(content_type=None)`.

## 클라이언트 추적

[`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 인스턴스가 제공하는 시그널에 리스너 코루틴을 붙여 특정 요청의 실행 흐름을 따라갈 수 있습니다. 이 인스턴스를 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 생성자의 매개변수로 사용하면 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig")가 지원하는 여러 시그널을 발생시키는 클라이언트가 만들어집니다. 기본적으로 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 클래스의 인스턴스는 시그널 기능이 비활성화되어 있습니다. 다음 코드는 요청 흐름의 시작과 끝 시그널을 따라가는 방법을 보여 줍니다:

```python
async def on_request_start(
        session, trace_config_ctx, params):
    print("Starting request")

async def on_request_end(session, trace_config_ctx, params):
    print("Ending request")

trace_config = aiohttp.TraceConfig()
trace_config.on_request_start.append(on_request_start)
trace_config.on_request_end.append(on_request_end)
async with aiohttp.ClientSession(
        trace_configs=[trace_config]) as client:
    client.get('http://example.com/some/redirect/')
```

`trace_configs`는 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 클래스의 인스턴스를 담을 수 있는 리스트로, 서로 다른 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 인스턴스에서 온 시그널 핸들러를 실행할 수 있게 해 줍니다. 다음 예제는 성격이 다른 두 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig")를 설치하여 각 시그널 처리에서 제 역할을 하게 하는 방법을 보여 줍니다:

```python
from mylib.traceconfig import AuditRequest
from mylib.traceconfig import XRay

async with aiohttp.ClientSession(
        trace_configs=[AuditRequest(), XRay()]) as client:
    client.get('http://example.com/some/redirect/')
```

모든 시그널은 첫 번째 매개변수로 그 시그널과 관련된 특정 요청이 사용한 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 인스턴스를, 두 번째 매개변수로 `trace_config_ctx`라는 [`SimpleNamespace`](../python/library/types.md#types.SimpleNamespace "(in Python v3.15)") 인스턴스를 받습니다. `trace_config_ctx` 객체는 같은 요청과 같은 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 클래스에 속한 여러 시그널 사이에서 상태를 공유하는 데 사용할 수 있습니다. 예를 들면:

```python
async def on_request_start(
        session, trace_config_ctx, params):
    trace_config_ctx.start = asyncio.get_event_loop().time()

async def on_request_end(session, trace_config_ctx, params):
    elapsed = asyncio.get_event_loop().time() - trace_config_ctx.start
    print("Request took {}".format(elapsed))
```

`trace_config_ctx` 매개변수는 기본적으로 요청 흐름이 시작될 때 초기화되는 [`SimpleNamespace`](../python/library/types.md#types.SimpleNamespace "(in Python v3.15)")입니다. 하지만 이 객체를 만드는 데 쓰이는 팩토리는 [`TraceConfig`](tracing_reference.md#aiohttp.TraceConfig "aiohttp.TraceConfig") 클래스의 `trace_config_ctx_factory` 생성자 매개변수로 바꿀 수 있습니다.

`trace_request_ctx` 매개변수는 요청 실행을 시작할 때 줄 수 있고, 모든 HTTP 메서드가 받으며, `trace_config_ctx_factory` 팩토리에 키워드 인자로 전달됩니다. 이 매개변수는 요청 시점에만 얻을 수 있는 데이터를 전달할 때 유용합니다. 예를 들면:

```python
async def on_request_start(
        session, trace_config_ctx, params):
    print(trace_config_ctx.trace_request_ctx)

session.get('http://example.com/some/redirect/',
            trace_request_ctx={'foo': 'bar'})
```

더 보기

지원되는 여러 시그널에 관한 자세한 내용은 [추적 레퍼런스](tracing_reference.md#aiohttp-client-tracing-reference) 절을 참고하세요.

## 커넥터

요청의 *전송* 계층을 조정하거나 바꾸려면 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")과 그 계열에 사용자 지정 *커넥터*를 전달할 수 있습니다. 예를 들면:

```python
conn = aiohttp.TCPConnector()
session = aiohttp.ClientSession(connector=conn)
```

참고

기본적으로 *세션* 객체는 커넥터의 소유권을 가지며, 무엇보다 *세션*이 닫힐 때 연결을 닫습니다. 같은 *커넥터*를 여러 *세션* 인스턴스에서 공유하고 싶다면 각 *세션* 인스턴스에 *connector_owner* 매개변수를 **False**로 주어야 합니다.

더 보기

여러 커넥터 유형과 설정 옵션에 관한 자세한 내용은 [커넥터](client_reference.md#aiohttp-client-reference-connectors) 절을 참고하세요.

### 커넥션 풀 크기 제한하기

동시에 열리는 연결 수를 제한하려면 *커넥터*에 *limit* 매개변수를 전달할 수 있습니다:

```python
conn = aiohttp.TCPConnector(limit=30)
```

이 예제는 병렬 연결의 총수를 30으로 제한합니다.

기본값은 100입니다.

명시적으로 제한을 두지 않으려면 0을 전달하세요. 예를 들면:

```python
conn = aiohttp.TCPConnector(limit=0)
```

같은 엔드포인트(`(host, port, is_ssl)` 3개 묶음)에 동시에 열리는 연결 수를 제한하려면 *커넥터*에 *limit_per_host* 매개변수를 전달할 수 있습니다:

```python
conn = aiohttp.TCPConnector(limit_per_host=30)
```

이 예제는 같은 엔드포인트로의 병렬 연결 수를 30으로 제한합니다.

기본값은 0입니다(호스트별 제한 없음).

### DNS 캐시 조정하기

기본적으로 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")는 DNS 캐시 테이블이 활성화되어 있으며, 해석 결과를 기본 10초 동안 캐시합니다. 이 동작은 다음 예제처럼 해석 결과의 TTL을 바꾸거나:

```python
conn = aiohttp.TCPConnector(ttl_dns_cache=300)
```

다음 예제처럼 DNS 캐시 테이블 사용을 비활성화하여 바꿀 수 있습니다. 비활성화하면 모든 요청이 결국 DNS 해석을 수행합니다:

```python
conn = aiohttp.TCPConnector(use_dns_cache=False)
```

### 사용자 지정 네임서버로 해석하기

호스트 이름을 해석할 때 사용할 네임서버를 지정하려면 [aiodns](glossary.md#term-aiodns)가 필요합니다:

```python
from aiohttp.resolver import AsyncResolver

resolver = AsyncResolver(nameservers=["8.8.8.8", "8.8.4.4"])
conn = aiohttp.TCPConnector(resolver=resolver)
```

### 유닉스 도메인 소켓

HTTP 서버가 유닉스 도메인 소켓을 사용한다면 [`UnixConnector`](client_reference.md#aiohttp.UnixConnector "aiohttp.UnixConnector")를 사용할 수 있습니다:

```python
conn = aiohttp.UnixConnector(path='/path/to/socket')
session = aiohttp.ClientSession(connector=conn)
```

요청 URL은 다른 커넥터와 거의 같은 방식으로 동작합니다. 프로토콜은 여전히 HTTP이므로 `http://` 스킴을 그대로 사용해야 합니다. 커넥터는 항상 소켓으로 라우팅하지만, URL의 도메인/포트는 여전히 `Host` 헤더를 만드는 데 쓰이므로 반드시 포함해야 합니다. 예를 들면:

```python
async with session.get('http://localhost/get') as resp:
    ...
```

### 사용자 지정 소켓 생성

기본 소켓이 사용 사례에 충분하지 않다면, [`SocketFactoryType`](client_reference.md#aiohttp.SocketFactoryType "aiohttp.SocketFactoryType")을 구현하는 선택적 `socket_factory`를 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 전달하세요. 이것은 클래스 객체의 수명 동안 모든 소켓을 만드는 데 사용됩니다. 예를 들어 연결이 죽었다고 판단하는 조건을 바꾸고 싶을 수 있습니다. 다음은 모든 소켓이 9*7200 = 18시간을 따르게 합니다:

```python
import socket

def socket_factory(addr_info):
    family, type_, proto, _, _ = addr_info
    sock = socket.socket(family=family, type=type_, proto=proto)
    sock.setsockopt(socket.SOL_SOCKET,  socket.SO_KEEPALIVE,  True)
    sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_KEEPIDLE,  7200)
    sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_KEEPCNT,      9)
    return sock

conn = aiohttp.TCPConnector(socket_factory=socket_factory)
```

지원되는 플랫폼에서는 `socket_factory`를 특정 네트워크 인터페이스에 바인딩하는 데 사용할 수도 있습니다:

```python
def socket_factory(addr_info):
    family, type_, proto, _, _ = addr_info
    sock = socket.socket(family=family, type=type_, proto=proto)
    sock.setsockopt(
        socket.SOL_SOCKET, socket.SO_BINDTODEVICE, b'eth0'
    )
    return sock

conn = aiohttp.TCPConnector(socket_factory=socket_factory)
```

### Windows의 명명된 파이프

HTTP 서버가 명명된 파이프를 사용한다면 `NamedPipeConnector`를 사용할 수 있습니다:

```python
conn = aiohttp.NamedPipeConnector(path=r'\\.\pipe\<name-of-pipe>')
session = aiohttp.ClientSession(connector=conn)
```

ProactorEventLoop에서만 동작합니다

## TCP 소켓의 SSL 제어

기본적으로 *aiohttp*는 HTTPS 프로토콜에 엄격한 검사를 사용합니다. *ssl*을 `False`로 설정해 인증서 검사를 완화할 수 있습니다:

```python
r = await session.get('https://example.com', ssl=False)
```

사용자 지정 ssl 매개변수를 설정해야 한다면(예: 자신의 인증서 파일 사용) [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") 인스턴스를 만들어 [`ClientSession.request()`](client_reference.md#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 메서드에 전달하거나, `ClientSession(connector=TCPConnector(ssl=ssl_context))`로 세션 전체에 설정할 수 있습니다.

ssl 검증에 실패하면 명시적인 오류가 발생합니다

[`aiohttp.ClientConnectorSSLError`](client_reference.md#aiohttp.ClientConnectorSSLError "aiohttp.ClientConnectorSSLError"):

```python
try:
    await session.get('https://expired.badssl.com/')
except aiohttp.ClientConnectorSSLError as e:
    assert isinstance(e, ssl.SSLError)
```

[`aiohttp.ClientConnectorCertificateError`](client_reference.md#aiohttp.ClientConnectorCertificateError "aiohttp.ClientConnectorCertificateError"):

```python
try:
    await session.get('https://wrong.host.badssl.com/')
except aiohttp.ClientConnectorCertificateError as e:
    assert isinstance(e, ssl.CertificateError)
```

ssl 관련 오류 두 가지를 모두 건너뛰어야 한다면

[`aiohttp.ClientSSLError`](client_reference.md#aiohttp.ClientSSLError "aiohttp.ClientSSLError"):

```python
try:
    await session.get('https://expired.badssl.com/')
except aiohttp.ClientSSLError as e:
    assert isinstance(e, ssl.SSLError)

try:
    await session.get('https://wrong.host.badssl.com/')
except aiohttp.ClientSSLError as e:
    assert isinstance(e, ssl.CertificateError)
```

### 예제: certifi 사용하기

기본적으로 Python은 시스템 CA 인증서를 사용합니다. 드물게 이 인증서가 설치되어 있지 않거나 Python이 찾지 못해 ssl.SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate 같은 오류가 발생할 수 있습니다

이 문제를 우회하는 한 가지 방법은 certifi 패키지를 사용하는 것입니다:

```python
ssl_context = ssl.create_default_context(cafile=certifi.where())
async with ClientSession(connector=TCPConnector(ssl=ssl_context)) as sess:
    ...
```

### 예제: 자체 서명 인증서 사용하기

*자체 서명* 인증서를 검증해야 한다면 키 쌍과 함께 [`ssl.SSLContext.load_cert_chain()`](../python/library/ssl.md#ssl.SSLContext.load_cert_chain "(in Python v3.15)") 호출을 추가해야 합니다:

```python
ssl_context = ssl.create_default_context()
ssl_context.load_cert_chain("/path/to/client/public/device.pem",
                            "/path/to/client/private/device.key")
async with sess.get("https://example.com", ssl=ssl_context) as resp:
    ...
```

### 예제: 인증서 지문 검증하기

*SHA256* 지문으로 인증서를 검증할 수도 있습니다:

```python
# Attempt to connect to https://www.python.org
# with a pin to a bogus certificate:
bad_fp = b'0'*64
exc = None
try:
    r = await session.get('https://www.python.org',
                          ssl=aiohttp.Fingerprint(bad_fp))
except aiohttp.FingerprintMismatch as e:
    exc = e
assert exc is not None
assert exc.expected == bad_fp

# www.python.org cert's actual fingerprint
assert exc.got == b'...'
```

이것은 DER로 인코딩된 인증서의 지문이라는 점에 유의하세요. 인증서가 PEM 형식이라면 예를 들어 다음과 같이 DER로 변환할 수 있습니다:

```python
openssl x509 -in crt.pem -inform PEM -outform DER > crt.der
```

참고

팁: 16진수 다이제스트를 바이너리 바이트 문자열로 변환하려면 [`binascii.unhexlify()`](../python/library/binascii.md#binascii.unhexlify "(in Python v3.15)")를 사용할 수 있습니다.

*ssl* 매개변수는 기본값으로 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 전달할 수 있으며, [`ClientSession.get()`](client_reference.md#aiohttp.ClientSession.get "aiohttp.ClientSession.get") 등에 준 값이 기본값보다 우선합니다.

## 프록시 지원

aiohttp는 일반 HTTP 프록시와, HTTP CONNECT 메서드로 HTTPS로 업그레이드할 수 있는 HTTP 프록시를 지원합니다. `https://`로 연결해야 하는 프록시는 제한적으로만 지원합니다. 자세한 내용은 아래 정보 상자를 참고하세요. 연결하려면 *proxy* 매개변수를 사용하세요:

```python
async with aiohttp.ClientSession() as session:
    async with session.get("http://python.org",
                           proxy="http://proxy.com") as resp:
        print(resp.status)
```

프록시 인증도 지원합니다:

```python
from aiohttp import encode_basic_auth

async with aiohttp.ClientSession() as session:
    proxy_headers = {"Proxy-Authorization": encode_basic_auth("user", "pass")}
    async with session.get("http://python.org",
                           proxy="http://proxy.com",
                           proxy_headers=proxy_headers) as resp:
        print(resp.status)
```

인증 자격 증명은 프록시 URL에 담아 전달할 수 있습니다:

```python
session.get("http://python.org",
            proxy="http://user:pass@some.proxy.com")
```

기본 프록시를 설정할 수도 있습니다:

```python
proxy_headers = {"Proxy-Authorization": encode_basic_auth("user", "pass")}
async with aiohttp.ClientSession(
    proxy="http://proxy.com", proxy_headers=proxy_headers
) as session:
    async with session.get("http://python.org") as resp:
        print(resp.status)
```

버전 3.14부터 폐지됨: `proxy_auth` 매개변수는 사용이 중단되었으며 4.0에서 제거될 예정입니다. 위에서 보인 것처럼 [`encode_basic_auth()`](client_reference.md#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth")를 `proxy_headers={"Proxy-Authorization": ...}`와 함께 사용하세요.

`requests` 라이브러리와 달리 기본적으로는 환경 변수를 읽지 않습니다. 하지만 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 생성자에 `trust_env=True`를 전달하면 읽을 수 있습니다:

```python
async with aiohttp.ClientSession(trust_env=True) as session:
    async with session.get("http://python.org") as resp:
        print(resp.status)
```

참고

aiohttp는 [`urllib.request.getproxies()`](../python/library/urllib.request.md#urllib.request.getproxies "(in Python v3.15)")를 사용해 프록시 설정을 읽고(예: *HTTP_PROXY* 등의 환경 변수) *HTTP*, *HTTPS*, *WS*, *WSS* 스킴에 적용합니다.

`no_proxy`에 정의된 호스트는 프록시를 우회합니다.

버전 3.8에 추가: *WS_PROXY*와 *WSS_PROXY*는 aiohttp v3.8부터 지원됩니다.

`~/.netrc` 파일이 있으면 프록시 자격 증명을 그 파일에서 가져옵니다(자세한 내용은 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 참고).

주의

현재(Python 3.10) [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)")가 사용하는 전송에서는 TLS 안의 TLS 지원이 비활성화되어 있습니다. 앞으로 나올 Python 릴리스(가령 v3.11)에서 어트리뷰트 하나를 바꾸면 *그냥 동작할™* 것입니다.

aiohttp v3.8 이상은 이에 대한 준비가 되어 있으며 TLS 안의 TLS, 즉 HTTPS 프록시 터널을 통해 HTTPS 요청을 보내는 기능을 지원하는 코드가 들어 있습니다.

⚠️ 사용하는 Python 런타임이 TLS 안의 TLS 지원을 선언하지 않는 동안에는 aiohttp에 버그를 등록하지 말고, CPython 업스트림에서 이 기능을 활성화하도록 도와주세요. 그동안 이 기능이 *정말로* 필요하다면 동작하게 하는 데 도움이 될 수 있는 패치가 있으니 앱의 코드 베이스에 포함하세요: <https://github.com/aio-libs/aiohttp/discussions/6044#discussioncomment-1432443>.

중요

사용자 지정 [`ssl.SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") 인스턴스를 제공할 때는, 그것이 접속하려는 HTTPS 엔드포인트와 TLS 세션을 수립하는 데뿐 아니라 HTTPS 프록시로의 TLS 터널을 수립하는 데도 사용된다는 점을 염두에 두세요. 뜻밖의 일을 피하려면 엔드포인트와 프록시가 사용하는 TLS 인증서를 모두 인식하는 신뢰 체인을 설정해야 합니다.

## 정상 종료

`async with` 블록이 끝날 때(또는 [`ClientSession.close()`](client_reference.md#aiohttp.ClientSession.close "aiohttp.ClientSession.close")를 직접 호출하여) [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")이 닫히더라도, asyncio의 내부 구현 때문에 하부 연결은 열린 채로 남습니다. 실제로는 잠시 후에 하부 연결이 닫힙니다. 하지만 하부 연결이 닫히기 전에 이벤트 루프가 멈추면 `ResourceWarning: unclosed transport` 경고가 발생합니다(경고가 활성화된 경우).

이런 상황을 피하려면 이벤트 루프를 닫기 전에 짧은 지연을 추가하여, 열려 있는 하부 연결이 닫힐 수 있게 해야 합니다.

SSL을 쓰지 않는 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 경우 단순한 0초 sleep(`await asyncio.sleep(0)`)이면 충분합니다:

```python
async def read_website():
    async with aiohttp.ClientSession() as session:
        async with session.get('http://example.org/') as resp:
            await resp.read()
    # Zero-sleep to allow underlying connections to close
    await asyncio.sleep(0)
```

SSL을 쓰는 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 경우 애플리케이션은 닫기 전에 잠시 기다려야 합니다:

```python
...
# Wait 250 ms for the underlying SSL connections to close
await asyncio.sleep(0.250)
```

적절한 대기 시간은 애플리케이션마다 다르다는 점에 유의하세요.

asyncio 내부가 변경되어 aiohttp 스스로 하부 연결이 닫히기를 기다릴 수 있게 되면 이 모든 것은 결국 필요 없어질 것입니다. 진행 상황은 이슈 [#1925](https://github.com/aio-libs/aiohttp/issues/1925) 를 참고하세요.

## 문자 집합 감지

[`ClientResponse.text()`](client_reference.md#aiohttp.ClientResponse.text "aiohttp.ClientResponse.text")를 사용할 때 [`UnicodeDecodeError`](../python/builtins/exceptions.md#UnicodeDecodeError "(in Python v3.15)")가 발생한다면, 응답에 본문을 디코딩하는 데 필요한 문자 집합이 포함되어 있지 않기 때문일 수 있습니다.

요청의 올바른 인코딩을 알고 있다면 인코딩을 매개변수로 지정하면 됩니다(예: `resp.text("windows-1252")`).

또는 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")이 받는 `fallback_charset_resolver` 매개변수를 사용해 문자 집합 추측 기능을 도입할 수 있습니다. Content-Type 헤더에 문자 집합이 없으면 이 함수가 호출되어 문자 집합 인코딩을 얻습니다. 예를 들어 `chardetng_py` 라이브러리와 함께 사용할 수 있습니다:

```python
from chardetng_py import detect

def charset_resolver(resp: ClientResponse, body: bytes) -> str:
    tld = resp.url.host.rsplit(".", maxsplit=1)[-1]
    return detect(body, allow_utf8=True, tld=tld.encode())

ClientSession(fallback_charset_resolver=charset_resolver)
```

또는 `chardetng_py`가 맞지 않는다면 `charset-normalizer`도 하나의 선택지입니다:

```python
from charset_normalizer import detect

ClientSession(fallback_charset_resolver=lambda r, b: detect(b)["encoding"] or "utf-8")
```
