<!-- 원문: https://www.python-httpx.org/advanced/authentication/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

인증은 요청별로 포함하거나...

```pycon
>>> auth = httpx.BasicAuth(username="username", password="secret")
>>> client = httpx.Client()
>>> response = client.get("https://www.example.com/", auth=auth)
```

클라이언트 인스턴스에 설정하여, 나가는 모든 요청에 인증 자격 증명이 포함되도록 할 수 있습니다...

```pycon
>>> auth = httpx.BasicAuth(username="username", password="secret")
>>> client = httpx.Client(auth=auth)
>>> response = client.get("https://www.example.com/")
```

## Basic 인증

HTTP basic 인증은 요청의 `Authorization` 헤더에 사용자 이름과 비밀번호를 단순하게 인코딩하여 사용하는 암호화되지 않은 인증 방식입니다. 암호화되지 않으므로 일반적으로 `https`를 통해서만 사용해야 하지만, 이것이 엄격하게 강제되지는 않습니다.

```pycon
>>> auth = httpx.BasicAuth(username="finley", password="secret")
>>> client = httpx.Client(auth=auth)
>>> response = client.get("https://httpbin.org/basic-auth/finley/secret")
>>> response
<Response [200 OK]>
```

## Digest 인증

HTTP digest 인증은 챌린지-응답 인증 방식입니다. basic 인증과 달리 암호화를 제공하며, 암호화되지 않은 `http` 연결에서 사용할 수 있습니다. 인증을 협상하기 위해 추가 왕복이 필요합니다.

```pycon
>>> auth = httpx.DigestAuth(username="olivia", password="secret")
>>> client = httpx.Client(auth=auth)
>>> response = client.get("https://httpbin.org/digest-auth/auth/olivia/secret")
>>> response
<Response [200 OK]>
>>> response.history
[<Response [401 UNAUTHORIZED]>]
```

## NetRC 인증

HTTPX는 인증에 [`.netrc` 설정 파일](https://everything.curl.dev/usingcurl/netrc)을 사용하도록 설정할 수 있습니다.

`.netrc` 설정 파일을 사용하면 인증 자격 증명을 지정된 호스트와 연결할 수 있습니다. netrc 파일에 있는 호스트로 요청을 보내면 HTTP basic 인증을 사용하여 사용자 이름과 비밀번호가 포함됩니다.

`.netrc` 파일 예제:

```
machine example.org
login example-username
password example-password

machine python-httpx.org
login other-username
password other-password
```

`httpx`에서 `.netrc` 인증을 설정하는 몇 가지 예제입니다.

사용자 홈 디렉터리의 기본 `.netrc` 파일 사용하기:

```pycon
>>> auth = httpx.NetRCAuth()
>>> client = httpx.Client(auth=auth)
```

`.netrc` 파일의 명시적인 경로 사용하기:

```pycon
>>> auth = httpx.NetRCAuth(file="/path/to/.netrc")
>>> client = httpx.Client(auth=auth)
```

`NETRC` 환경 변수로 `.netrc` 파일의 경로를 설정하거나,
없으면 기본값으로 대체하기.

```pycon
>>> auth = httpx.NetRCAuth(file=os.environ.get("NETRC"))
>>> client = httpx.Client(auth=auth)
```

`NetRCAuth()` 클래스는 [Python 표준 라이브러리의 `netrc.netrc()` 함수](https://docs.python.org/3/library/netrc.html)를 사용합니다. `.netrc` 파일을 찾을 수 없거나 구문 분석할 수 없는 경우 발생할 수 있는 예외에 대한 자세한 내용은 해당 문서를 참조하세요.

## 사용자 정의 인증 방식

요청을 보내거나 클라이언트를 인스턴스화할 때 `auth` 인자로 사용할 인증 방식을 전달할 수 있습니다. `auth` 인자는 다음 중 하나일 수 있습니다...

* basic 인증에 사용할 `username`/`password`의 2-튜플.
* `httpx.BasicAuth()`, `httpx.DigestAuth()` 또는 `httpx.NetRCAuth()`의 인스턴스.
* 요청을 받아 인증된 요청 인스턴스를 반환하는 콜러블.
* `httpx.Auth` 서브클래스의 인스턴스.

이 중 가장 복잡한 것은 마지막 항목으로, 하나 이상의 요청을 수반하는 인증 흐름을 만들 수 있게 해 줍니다. `httpx.Auth`의 서브클래스는 `def auth_flow(request)`를 구현하고, 보내야 하는 모든 요청을 yield 해야 합니다...

```python
class MyCustomAuth(httpx.Auth):
    def __init__(self, token):
        self.token = token

    def auth_flow(self, request):
        # Send the request, with a custom `X-Authentication` header.
        request.headers['X-Authentication'] = self.token
        yield request
```

인증 흐름에 둘 이상의 요청이 필요하다면 여러 번 yield 하고 각각의 응답을 얻을 수 있습니다...

```python
class MyCustomAuth(httpx.Auth):
    def __init__(self, token):
        self.token = token

    def auth_flow(self, request):
      response = yield request
      if response.status_code == 401:
          # If the server issues a 401 response then resend the request,
          # with a custom `X-Authentication` header.
          request.headers['X-Authentication'] = self.token
          yield request
```

사용자 정의 인증 클래스는 동기 및 비동기 클라이언트 인스턴스 모두에서 사용할 수 있도록 어떤 I/O도 수행하지 않게 설계되었습니다. 요청 본문이 필요한 인증 방식을 구현하는 경우에는 클래스의 `requires_request_body` 프로퍼티로 이를 표시해야 합니다.

그러면 `.auth_flow()` 메서드 안에서 `request.content`에 접근할 수 있습니다.

```python
class MyCustomAuth(httpx.Auth):
    requires_request_body = True

    def __init__(self, token):
        self.token = token

    def auth_flow(self, request):
      response = yield request
      if response.status_code == 401:
          # If the server issues a 401 response then resend the request,
          # with a custom `X-Authentication` header.
          request.headers['X-Authentication'] = self.sign_request(...)
          yield request

    def sign_request(self, request):
        # Create a request signature, based on `request.method`, `request.url`,
        # `request.headers`, and `request.content`.
        ...
```

마찬가지로, 응답 본문에 접근해야 하는 방식을 구현하는 경우에는 `requires_response_body` 프로퍼티를 사용합니다. 그러면 `response.content`, `response.text`, `response.json()` 등 응답 본문의 프로퍼티와 메서드에 접근할 수 있습니다.

```python
class MyCustomAuth(httpx.Auth):
    requires_response_body = True

    def __init__(self, access_token, refresh_token, refresh_url):
        self.access_token = access_token
        self.refresh_token = refresh_token
        self.refresh_url = refresh_url

    def auth_flow(self, request):
        request.headers["X-Authentication"] = self.access_token
        response = yield request

        if response.status_code == 401:
            # If the server issues a 401 response, then issue a request to
            # refresh tokens, and resend the request.
            refresh_response = yield self.build_refresh_request()
            self.update_tokens(refresh_response)

            request.headers["X-Authentication"] = self.access_token
            yield request

    def build_refresh_request(self):
        # Return an `httpx.Request` for refreshing tokens.
        ...

    def update_tokens(self, response):
        # Update the `.access_token` and `.refresh_token` tokens
        # based on a refresh response.
        data = response.json()
        ...
```

디스크 기반 캐시에 접근하는 등 HTTP 요청 이외의 I/O를 _꼭_ 수행해야 하거나 락과 같은 동시성 프리미티브를 사용해야 한다면, (`.auth_flow()` 대신) `.sync_auth_flow()`와 `.async_auth_flow()`를 재정의해야 합니다. 전자는 `httpx.Client`가 사용하고 후자는 `httpx.AsyncClient`가 사용합니다.

```python
import asyncio
import threading
import httpx


class MyCustomAuth(httpx.Auth):
    def __init__(self):
        self._sync_lock = threading.RLock()
        self._async_lock = asyncio.Lock()

    def sync_get_token(self):
        with self._sync_lock:
            ...

    def sync_auth_flow(self, request):
        token = self.sync_get_token()
        request.headers["Authorization"] = f"Token {token}"
        yield request

    async def async_get_token(self):
        async with self._async_lock:
            ...

    async def async_auth_flow(self, request):
        token = await self.async_get_token()
        request.headers["Authorization"] = f"Token {token}"
        yield request
```

두 메서드 중 하나만 지원하려는 경우에도 나머지를 재정의하되, 명시적인 `RuntimeError`를 발생시켜야 합니다.

```python
import httpx
import sync_only_library


class MyCustomAuth(httpx.Auth):
    def sync_auth_flow(self, request):
        token = sync_only_library.get_token(...)
        request.headers["Authorization"] = f"Token {token}"
        yield request

    async def async_auth_flow(self, request):
        raise RuntimeError("Cannot use a sync authentication class with httpx.AsyncClient")
```