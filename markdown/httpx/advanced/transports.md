<!-- 원문: https://www.python-httpx.org/advanced/transports/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

HTTPX의 `Client`는 `transport` 인자도 받습니다. 이 인자를 사용하면 요청을
실제로 보내는 데 사용할 사용자 정의 트랜스포트 객체를 제공할 수
있습니다.

## HTTP 트랜스포트

일부 고급 설정에서는 트랜스포트 클래스를 직접 인스턴스화하여
클라이언트 인스턴스에 전달해야 할 수 있습니다. 한 가지 예로
이 저수준 API를 통해서만 사용할 수 있는 `local_address` 설정이 있습니다.

```pycon
>>> import httpx
>>> transport = httpx.HTTPTransport(local_address="0.0.0.0")
>>> client = httpx.Client(transport=transport)
```

연결 재시도도 이 인터페이스를 통해 사용할 수 있습니다. `httpx.ConnectError`나 `httpx.ConnectTimeout`이 발생하면 요청이 지정된 횟수만큼 재시도되므로, 불안정한 네트워크에서도 더 원활하게 동작할 수 있습니다. 읽기/쓰기 에러를 처리하거나 `503 Service Unavailable`에 대응하는 등 다른 형태의 재시도 동작이 필요하다면 [tenacity](https://github.com/jd/tenacity) 같은 범용 도구를 고려하세요.

```pycon
>>> import httpx
>>> transport = httpx.HTTPTransport(retries=1)
>>> client = httpx.Client(transport=transport)
```

마찬가지로, 트랜스포트를 직접 인스턴스화하면 유닉스 도메인 소켓(Unix Domain Socket)을 통해 연결하는
`uds` 옵션을 사용할 수 있으며, 이 옵션은 이 저수준 API를 통해서만 사용할 수 있습니다:

```pycon
>>> import httpx
>>> # Connect to the Docker API via a Unix Socket.
>>> transport = httpx.HTTPTransport(uds="/var/run/docker.sock")
>>> client = httpx.Client(transport=transport)
>>> response = client.get("http://docker/info")
>>> response.json()
{"ID": "...", "Containers": 4, "Images": 74, ...}
```

## WSGI 트랜스포트

WSGI 프로토콜을 사용하여 Python 웹 애플리케이션을 직접 호출하도록 `httpx` 클라이언트를 설정할 수 있습니다.

이는 특히 다음 두 가지 주요 사용 사례에서 유용합니다:

* 테스트 케이스 안에서 `httpx`를 클라이언트로 사용하기.
* 테스트 중이나 개발 또는 스테이징 환경에서 외부 서비스를 모킹하기.

### 예제

다음은 Flask 애플리케이션과 통합하는 예제입니다:

```python
from flask import Flask
import httpx


app = Flask(__name__)

@app.route("/")
def hello():
    return "Hello World!"

transport = httpx.WSGITransport(app=app)
with httpx.Client(transport=transport, base_url="http://testserver") as client:
    r = client.get("/")
    assert r.status_code == 200
    assert r.text == "Hello World!"
```

### 설정

더 복잡한 경우에는 WSGI 트랜스포트를 사용자 정의해야 할 수 있습니다. 이를 통해 다음을 할 수 있습니다:

* `raise_app_exceptions=False`로 설정하여 예외를 발생시키는 대신 500 에러 응답을 검사합니다.
* `script_name`(WSGI)을 설정하여 WSGI 애플리케이션을 하위 경로에 마운트합니다.
* `remote_addr`(WSGI)을 설정하여 요청에 지정된 클라이언트 주소를 사용합니다.

예를 들면 다음과 같습니다:

```python
# Instantiate a client that makes WSGI requests with a client IP of "1.2.3.4".
transport = httpx.WSGITransport(app=app, remote_addr="1.2.3.4")
with httpx.Client(transport=transport, base_url="http://testserver") as client:
    ...
```

## ASGI 트랜스포트

ASGI 프로토콜을 사용하여 비동기 Python 웹 애플리케이션을 직접 호출하도록 `httpx` 클라이언트를 설정할 수 있습니다.

이는 특히 다음 두 가지 주요 사용 사례에서 유용합니다:

* 테스트 케이스 안에서 `httpx`를 클라이언트로 사용하기.
* 테스트 중이나 개발 또는 스테이징 환경에서 외부 서비스를 모킹하기.

### 예제

다음 Starlette 애플리케이션을 예로 들어 보겠습니다:

```python
from starlette.applications import Starlette
from starlette.responses import HTMLResponse
from starlette.routing import Route


async def hello(request):
    return HTMLResponse("Hello World!")


app = Starlette(routes=[Route("/", hello)])
```

다음과 같이 애플리케이션에 직접 요청을 보낼 수 있습니다:

```python
transport = httpx.ASGITransport(app=app)

async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
    r = await client.get("/")
    assert r.status_code == 200
    assert r.text == "Hello World!"
```

### 설정

더 복잡한 경우에는 ASGI 트랜스포트를 사용자 정의해야 할 수 있습니다. 이를 통해 다음을 할 수 있습니다:

* `raise_app_exceptions=False`로 설정하여 예외를 발생시키는 대신 500 에러 응답을 검사합니다.
* `root_path`를 설정하여 ASGI 애플리케이션을 하위 경로에 마운트합니다.
* `client`를 설정하여 요청에 지정된 클라이언트 주소를 사용합니다.

예를 들면 다음과 같습니다:

```python
# Instantiate a client that makes ASGI requests with a client IP of "1.2.3.4",
# on port 123.
transport = httpx.ASGITransport(app=app, client=("1.2.3.4", 123))
async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
    ...
```

`client`와 `root_path` 키에 대한 자세한 내용은 [ASGI 문서](https://asgi.readthedocs.io/en/latest/specs/www.html#connection-scope)를 참조하세요.

### ASGI 시작과 종료

앱의 ASGI lifespan 이벤트를 트리거하는 것은 HTTPX의 범위에 포함되지 않습니다.

하지만 [asgi-lifespan](https://github.com/florimondmanca/asgi-lifespan#usage)의 `LifespanManager`를 `AsyncClient`와 함께 사용하는 것을 권장합니다.

## 사용자 정의 트랜스포트

트랜스포트 인스턴스는 단일 요청을 보내고 응답을 반환하는 일을 다루는
저수준 Transport API를 구현해야 합니다. `Client`와 함께 사용할 트랜스포트를
구현하려면 `httpx.BaseTransport`를 서브클래싱하고,
`AsyncClient`와 함께 사용할 트랜스포트를 구현하려면
`httpx.AsyncBaseTransport`를 서브클래싱해야 합니다.

트랜스포트 API 계층에서는 익숙한 `Request`와
`Response` 모델을 사용합니다.

Transport API의 세부 사항에 대한 자세한 내용은 `handle_request`와 `handle_async_request`의
독스트링을 참조하세요.

사용자 정의 트랜스포트 구현의 완전한 예제는 다음과 같습니다:

```python
import json
import httpx

class HelloWorldTransport(httpx.BaseTransport):
    """
    A mock transport that always returns a JSON "Hello, world!" response.
    """

    def handle_request(self, request):
        return httpx.Response(200, json={"text": "Hello, world!"})
```

다음 예제는 사용자 정의 트랜스포트와 `httpx.Mounts`를 사용하여 `http://` 요청을 항상 리디렉션합니다.

```python
class HTTPSRedirect(httpx.BaseTransport):
    """
    A transport that always redirects to HTTPS.
    """
    def handle_request(self, request):
        url = request.url.copy_with(scheme="https")
        return httpx.Response(303, headers={"Location": str(url)})

# A client where any `http` requests are always redirected to `https`
transport = httpx.Mounts({
    'http://': HTTPSRedirect()
    'https://': httpx.HTTPTransport()
})
client = httpx.Client(transport=transport)
```

여기서 유용한 패턴은 기본 HTTP 구현을 감싸는 사용자 정의 트랜스포트 클래스입니다. 예를 들면 다음과 같습니다...

```python
class DebuggingTransport(httpx.BaseTransport):
    def __init__(self, **kwargs):
        self._wrapper = httpx.HTTPTransport(**kwargs)

    def handle_request(self, request):
        print(f">>> {request}")
        response = self._wrapper.handle_request(request)
        print(f"<<< {response}")
        return response

    def close(self):
        self._wrapper.close()

transport = DebuggingTransport()
client = httpx.Client(transport=transport)
```

다음은 여러 프록시에 걸쳐 라운드 로빈을 사용하는 또 다른 사례입니다...

```python
class ProxyRoundRobin(httpx.BaseTransport):
    def __init__(self, proxies, **kwargs):
        self._transports = [
            httpx.HTTPTransport(proxy=proxy, **kwargs)
            for proxy in proxies
        ]
        self._idx = 0

    def handle_request(self, request):
        transport = self._transports[self._idx]
        self._idx = (self._idx + 1) % len(self._transports)
        return transport.handle_request(request)

    def close(self):
        for transport in self._transports:
            transport.close()

proxies = [
    httpx.Proxy("http://127.0.0.1:8081"),
    httpx.Proxy("http://127.0.0.1:8082"),
    httpx.Proxy("http://127.0.0.1:8083"),
]
transport = ProxyRoundRobin(proxies=proxies)
client = httpx.Client(transport=transport)
```

## 모의 트랜스포트

테스트 중에는 실제 네트워크 요청을 보내는 대신 트랜스포트를 모킹하여
미리 정해진 응답을 반환할 수 있으면 유용한 경우가 많습니다.

`httpx.MockTransport` 클래스는 요청을 미리 정해진 응답에 매핑하는 데 사용할 수 있는
핸들러 함수를 받습니다:

```python
def handler(request):
    return httpx.Response(200, json={"text": "Hello, world!"})


# Switch to a mock transport, if the TESTING environment variable is set.
if os.environ.get('TESTING', '').upper() == "TRUE":
    transport = httpx.MockTransport(handler)
else:
    transport = httpx.HTTPTransport()

client = httpx.Client(transport=transport)
```

더 고급 사용 사례에는 [서드 파티
모킹 라이브러리인 RESPX](https://lundberg.github.io/respx/)나 [pytest-httpx 라이브러리](https://github.com/Colin-b/pytest_httpx)를 살펴볼 수 있습니다.

## 트랜스포트 마운트하기

[프록시 라우팅을 지정할 때와 같은 방식](#routing)으로, 지정된 스킴이나 도메인에
트랜스포트를 마운트하여 나가는 요청이 어떤 트랜스포트를 통해
라우팅될지 제어할 수도 있습니다.

```python
import httpx

class HTTPSRedirectTransport(httpx.BaseTransport):
    """
    A transport that always redirects to HTTPS.
    """

    def handle_request(self, method, url, headers, stream, extensions):
        scheme, host, port, path = url
        if port is None:
            location = b"https://%s%s" % (host, path)
        else:
            location = b"https://%s:%d%s" % (host, port, path)
        stream = httpx.ByteStream(b"")
        headers = [(b"location", location)]
        extensions = {}
        return 303, headers, stream, extensions


# A client where any `http` requests are always redirected to `https`
mounts = {'http://': HTTPSRedirectTransport()}
client = httpx.Client(mounts=mounts)
```

마운트된 트랜스포트를 활용하는 방법을 보여 주는 몇 가지 예시입니다...

지정된 단일 도메인에서 HTTP/2 비활성화하기...

```python
mounts = {
    "all://": httpx.HTTPTransport(http2=True),
    "all://*example.org": httpx.HTTPTransport()
}
client = httpx.Client(mounts=mounts)
```

지정된 도메인에 대한 요청 모킹하기:

```python
# All requests to "example.org" should be mocked out.
# Other requests occur as usual.
def handler(request):
    return httpx.Response(200, json={"text": "Hello, World!"})

mounts = {"all://example.org": httpx.MockTransport(handler)}
client = httpx.Client(mounts=mounts)
```

사용자 정의 스킴 지원 추가하기:

```python
# Support URLs like "file:///Users/sylvia_green/websites/new_client/index.html"
mounts = {"file://": FileSystemTransport()}
client = httpx.Client(mounts=mounts)
```

### 라우팅

HTTPX는 요청을 라우팅하는 강력한 메커니즘을 제공하며, 각 요청에 어떤 트랜스포트를 사용할지 지정하는 복잡한 규칙을 작성할 수 있습니다.

`mounts` 딕셔너리는 URL 패턴을 HTTP 트랜스포트에 매핑합니다. HTTPX는 요청된 URL을 URL 패턴과 대조하여 어떤 트랜스포트를 사용할지(있다면) 결정합니다. 대조는 가장 구체적인 URL 패턴(예: `https://<domain>:<port>`)에서 가장 덜 구체적인 패턴(예: `https://`) 순으로 이루어집니다.

HTTPX는 **스킴**, **도메인**, **포트** 또는 이들의 조합을 기반으로 한 요청 라우팅을 지원합니다.

### 와일드카드 라우팅

모든 것을 하나의 트랜스포트로 라우팅합니다...

```python
mounts = {
    "all://": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

### 스킴 라우팅

HTTP 요청은 한 트랜스포트로, HTTPS 요청은 다른 트랜스포트로 라우팅합니다...

```python
mounts = {
    "http://": httpx.HTTPTransport(proxy="http://localhost:8030"),
    "https://": httpx.HTTPTransport(proxy="http://localhost:8031"),
}
```

### 도메인 라우팅

"example.com" 도메인의 모든 요청을 프록시하고, 다른 요청은 그대로 통과시킵니다...

```python
mounts = {
    "all://example.com": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

"example.com" 도메인의 HTTP 요청을 프록시하고, HTTPS 및 기타 요청은 그대로 통과시킵니다...

```python
mounts = {
    "http://example.com": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

"example.com"과 그 하위 도메인에 대한 모든 요청을 프록시하고, 다른 요청은 그대로 통과시킵니다...

```python
mounts = {
    "all://*example.com": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

"example.com"의 엄격한 하위 도메인에 대한 모든 요청을 프록시하고, "example.com" 및 기타 요청은 그대로 통과시킵니다...

```python
mounts = {
    "all://*.example.com": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

### 포트 라우팅

"example.com"의 포트 1234에 대한 HTTPS 요청을 프록시합니다...

```python
mounts = {
    "https://example.com:1234": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

포트 1234의 모든 요청을 프록시합니다...

```python
mounts = {
    "all://*:1234": httpx.HTTPTransport(proxy="http://localhost:8030"),
}
```

### 프록시 제외 지원

트랜스포트를 통해 라우팅되지 _않아야_ 하는 요청을 정의할 수도 있습니다.

그렇게 하려면 프록시 URL로 `None`을 전달합니다. 예를 들면 다음과 같습니다...

```python
mounts = {
    # Route requests through a proxy by default...
    "all://": httpx.HTTPTransport(proxy="http://localhost:8031"),
    # Except those for "example.com".
    "all://example.com": None,
}
```

### 복잡한 설정 예제

위에서 설명한 라우팅 기능을 조합하여 복잡한 프록시 라우팅 설정을 구성할 수 있습니다. 예를 들면 다음과 같습니다...

```python
mounts = {
    # Route all traffic through a proxy by default...
    "all://": httpx.HTTPTransport(proxy="http://localhost:8030"),
    # But don't use proxies for HTTPS requests to "domain.io"...
    "https://domain.io": None,
    # And use another proxy for requests to "example.com" and its subdomains...
    "all://*example.com": httpx.HTTPTransport(proxy="http://localhost:8031"),
    # And yet another proxy if HTTP is used,
    # and the "internal" subdomain on port 5550 is requested...
    "http://internal.example.com:5550": httpx.HTTPTransport(proxy="http://localhost:8032"),
}
```

### 환경 변수

클라이언트 마운트 딕셔너리를 제어하는 데 사용할 수 있는 환경 변수도 있습니다.
이를 사용하여 클라이언트의 HTTP 프록시를 설정할 수 있습니다.

자세한 내용은 [`HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`](../environment_variables.md#http_proxy-https_proxy-all_proxy)와
[`NO_PROXY`](../environment_variables.md#no_proxy) 문서를 참조하세요.
