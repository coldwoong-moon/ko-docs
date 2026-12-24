<!-- 원문: https://www.python-httpx.org/api/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발자 인터페이스

## 헬퍼 함수

!!! note
    이 함수들은 콘솔에서 HTTPX를 테스트하거나 적은 수의 요청을
    보낼 때만 사용하세요. `Client`를 사용하면
    HTTP/2와 커넥션 풀링이 활성화되어 더 효율적이고
    오래 유지되는 연결을 사용할 수 있습니다.

<a id="httpx.request"></a>

```python
httpx.request(method: str, url: URL | str, *, params: QueryParamTypes | None=None, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, trust_env: bool=True) -> Response
```

HTTP 요청을 보냅니다.

**매개변수:**

* **method** - 새 `Request` 객체의 HTTP 메서드: `GET`, `OPTIONS`,
`HEAD`, `POST`, `PUT`, `PATCH` 또는 `DELETE`.
* **url** - 새 `Request` 객체의 URL.
* **params** - *(선택 사항)* URL에 포함할 쿼리 매개변수. 문자열,
딕셔너리 또는 2-튜플의 시퀀스.
* **content** - *(선택 사항)* 요청 본문에 포함할 바이너리 콘텐츠.
바이트열 또는 바이트 이터레이터.
* **data** - *(선택 사항)* 요청 본문에 포함할 폼 데이터. 딕셔너리.
* **files** - *(선택 사항)* 요청 본문에 포함할 업로드 파일의
딕셔너리.
* **json** - *(선택 사항)* 요청 본문에 포함할 JSON 직렬화 가능
객체.
* **headers** - *(선택 사항)* 요청에 포함할 HTTP 헤더의
딕셔너리.
* **cookies** - *(선택 사항)* 요청에 포함할 쿠키 항목의
딕셔너리.
* **auth** - *(선택 사항)* 요청을 보낼 때 사용할 인증
클래스.
* **proxy** - *(선택 사항)* 모든 트래픽을 라우팅할 프록시 URL.
* **timeout** - *(선택 사항)* 요청을 보낼 때 사용할 타임아웃
설정.
* **follow_redirects** - *(선택 사항)* HTTP 리디렉션을 활성화하거나 비활성화합니다.
* **verify** - *(선택 사항)* 기본 CA 번들로 SSL 컨텍스트를 사용하려면 `True`,
검증을 비활성화하려면 `False`, 사용자 정의 컨텍스트를 사용하려면
`ssl.SSLContext`의 인스턴스.
* **trust_env** - *(선택 사항)* 설정에 환경 변수를 사용할지
활성화하거나 비활성화합니다.

**반환값:** `Response`

사용법:

```
>>> import httpx
>>> response = httpx.request('GET', 'https://httpbin.org/get')
>>> response
<Response [200 OK]>
```

<a id="httpx.get"></a>

```python
httpx.get(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`GET` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

`GET` 요청은 요청 본문을 포함하지 않아야 하므로, 이 함수에서는 `data`, `files`, `json`, `content`
매개변수를 사용할 수 없습니다.

<a id="httpx.options"></a>

```python
httpx.options(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`OPTIONS` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

`OPTIONS` 요청은 요청 본문을 포함하지 않아야 하므로, 이 함수에서는 `data`, `files`, `json`, `content`
매개변수를 사용할 수 없습니다.

<a id="httpx.head"></a>

```python
httpx.head(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`HEAD` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

`HEAD` 요청은 요청 본문을 포함하지 않아야 하므로, 이 함수에서는 `data`, `files`, `json`, `content`
매개변수를 사용할 수 없습니다.

<a id="httpx.post"></a>

```python
httpx.post(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`POST` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.put"></a>

```python
httpx.put(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`PUT` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.patch"></a>

```python
httpx.patch(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, trust_env: bool=True) -> Response
```

`PATCH` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.delete"></a>

```python
httpx.delete(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, follow_redirects: bool=False, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, verify: ssl.SSLContext | str | bool=True, trust_env: bool=True) -> Response
```

`DELETE` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

`DELETE` 요청은 요청 본문을 포함하지 않아야 하므로, 이 함수에서는 `data`, `files`, `json`, `content`
매개변수를 사용할 수 없습니다.

<a id="httpx.stream"></a>

```python
httpx.stream(method: str, url: URL | str, *, params: QueryParamTypes | None=None, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | None=None, proxy: ProxyTypes | None=None, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, follow_redirects: bool=False, verify: ssl.SSLContext | str | bool=True, trust_env: bool=True) -> typing.Iterator[Response]
```

응답 본문을 한 번에 메모리에 로드하는 대신 스트리밍하는,
`httpx.request()`의 대안입니다.

**매개변수**: `httpx.request`를 참조하세요.

함께 보기: [스트리밍 응답][0]

[0]: quickstart.md#streaming-responses

## `Client`

<a id="httpx.Client"></a>

```python
class httpx.Client(*, auth: AuthTypes | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, verify: ssl.SSLContext | str | bool=True, cert: CertTypes | None=None, trust_env: bool=True, http1: bool=True, http2: bool=False, proxy: ProxyTypes | None=None, mounts: None | typing.Mapping[str, BaseTransport | None]=None, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, follow_redirects: bool=False, limits: Limits=DEFAULT_LIMITS, max_redirects: int=DEFAULT_MAX_REDIRECTS, event_hooks: None | typing.Mapping[str, list[EventHook]]=None, base_url: URL | str='', transport: BaseTransport | None=None, default_encoding: str | typing.Callable[[bytes], str]='utf-8')
```

커넥션 풀링, HTTP/2, 리디렉션, 쿠키 유지 등을 갖춘 HTTP 클라이언트입니다.

스레드 간에 공유할 수 있습니다.

사용법:

```python
>>> client = httpx.Client()
>>> response = client.get('https://example.org')
```

**매개변수:**

* **auth** - *(선택 사항)* 요청을 보낼 때 사용할 인증
클래스.
* **params** - *(선택 사항)* 요청 URL에 포함할 쿼리 매개변수. 문자열,
딕셔너리 또는 2-튜플의 시퀀스.
* **headers** - *(선택 사항)* 요청을 보낼 때 포함할 HTTP 헤더의
딕셔너리.
* **cookies** - *(선택 사항)* 요청을 보낼 때 포함할 쿠키 항목의
딕셔너리.
* **verify** - *(선택 사항)* 기본 CA 번들로 SSL 컨텍스트를 사용하려면 `True`,
검증을 비활성화하려면 `False`, 사용자 정의 컨텍스트를 사용하려면
`ssl.SSLContext`의 인스턴스.
* **http2** - *(선택 사항)* HTTP/2 지원을 활성화할지 나타내는 불리언.
기본값은 `False`입니다.
* **proxy** - *(선택 사항)* 모든 트래픽을 라우팅할 프록시 URL.
* **timeout** - *(선택 사항)* 요청을 보낼 때 사용할 타임아웃
설정.
* **limits** - *(선택 사항)* 사용할 제한 설정.
* **max_redirects** - *(선택 사항)* 따라갈 리디렉션 응답의
최대 수.
* **base_url** - *(선택 사항)* 요청 URL을 만들 때 기준으로 사용할
URL.
* **transport** - *(선택 사항)* 네트워크로 요청을 보내는 데 사용할
트랜스포트 클래스.
* **trust_env** - *(선택 사항)* 설정에 환경 변수를 사용할지
활성화하거나 비활성화합니다.
* **default_encoding** - *(선택 사항)* 응답의 Content-Type 헤더에 charset 정보가
포함되어 있지 않은 경우, 응답 텍스트를 디코딩하는 데 사용할 기본 인코딩.
문자 집합을 자동으로 감지하려면 콜러블로 설정하세요. 기본값: "utf-8".

<a id="httpx.Client.headers"></a>

```python
httpx.Client.headers
```

요청을 보낼 때 포함할 HTTP 헤더.

<a id="httpx.Client.cookies"></a>

```python
httpx.Client.cookies
```

요청을 보낼 때 포함할 쿠키 값.

<a id="httpx.Client.params"></a>

```python
httpx.Client.params
```

요청을 보낼 때 URL에 포함할 쿼리 매개변수.

<a id="httpx.Client.auth"></a>

```python
httpx.Client.auth
```

요청 수준에서 전달된 것이 없을 때 사용되는 인증 클래스.

함께 보기: [인증][0].

[0]: quickstart.md#authentication

<a id="httpx.Client.request"></a>

```python
httpx.Client.request(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

요청을 만들어 보냅니다.

다음과 동등합니다:

```python
request = client.build_request(...)
response = client.send(request, ...)
```

다양한 매개변수가 클라이언트 수준 설정과 병합되는 방식은
`Client.build_request()`, `Client.send()` 및
[설정 병합][0]을 참조하세요.

[0]: advanced/clients.md#merging-of-configuration

<a id="httpx.Client.get"></a>

```python
httpx.Client.get(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`GET` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.head"></a>

```python
httpx.Client.head(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`HEAD` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.options"></a>

```python
httpx.Client.options(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`OPTIONS` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.post"></a>

```python
httpx.Client.post(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`POST` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.put"></a>

```python
httpx.Client.put(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`PUT` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.patch"></a>

```python
httpx.Client.patch(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`PATCH` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.delete"></a>

```python
httpx.Client.delete(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`DELETE` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.Client.stream"></a>

```python
httpx.Client.stream(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> typing.Iterator[Response]
```

응답 본문을 한 번에 메모리에 로드하는 대신 스트리밍하는,
`httpx.request()`의 대안입니다.

**매개변수**: `httpx.request`를 참조하세요.

함께 보기: [스트리밍 응답][0]

[0]: quickstart.md#streaming-responses

<a id="httpx.Client.build_request"></a>

```python
httpx.Client.build_request(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Request
```

요청 인스턴스를 만들어 반환합니다.

* `params`, `headers`, `cookies` 인자는
클라이언트에 설정된 값과 병합됩니다.
* `url` 인자는 클라이언트에 설정된 `base_url`과 병합됩니다.

함께 보기: [Request 인스턴스][0]

[0]: advanced/clients.md#request-instances

<a id="httpx.Client.send"></a>

```python
httpx.Client.send(request: Request, *, stream: bool=False, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT) -> Response
```

요청을 보냅니다.

요청은 수정되지 않고 있는 그대로 전송됩니다.

일반적으로는 클라이언트 수준 설정이 요청에 병합되도록
`Client.build_request()`로 요청을 만드는 것이 좋지만,
명시적인 `httpx.Request()`를 전달하는 것도 지원됩니다.

함께 보기: [Request 인스턴스][0]

[0]: advanced/clients.md#request-instances

<a id="httpx.Client.close"></a>

```python
httpx.Client.close() -> None
```

트랜스포트와 프록시를 닫습니다.

## `AsyncClient`

<a id="httpx.AsyncClient"></a>

```python
class httpx.AsyncClient(*, auth: AuthTypes | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, verify: ssl.SSLContext | str | bool=True, cert: CertTypes | None=None, http1: bool=True, http2: bool=False, proxy: ProxyTypes | None=None, mounts: None | typing.Mapping[str, AsyncBaseTransport | None]=None, timeout: TimeoutTypes=DEFAULT_TIMEOUT_CONFIG, follow_redirects: bool=False, limits: Limits=DEFAULT_LIMITS, max_redirects: int=DEFAULT_MAX_REDIRECTS, event_hooks: None | typing.Mapping[str, list[EventHook]]=None, base_url: URL | str='', transport: AsyncBaseTransport | None=None, trust_env: bool=True, default_encoding: str | typing.Callable[[bytes], str]='utf-8')
```

커넥션 풀링, HTTP/2, 리디렉션, 쿠키 유지 등을 갖춘
비동기 HTTP 클라이언트입니다.

태스크 간에 공유할 수 있습니다.

사용법:

```python
>>> async with httpx.AsyncClient() as client:
>>>     response = await client.get('https://example.org')
```

**매개변수:**

* **auth** - *(선택 사항)* 요청을 보낼 때 사용할 인증
클래스.
* **params** - *(선택 사항)* 요청 URL에 포함할 쿼리 매개변수. 문자열,
딕셔너리 또는 2-튜플의 시퀀스.
* **headers** - *(선택 사항)* 요청을 보낼 때 포함할 HTTP 헤더의
딕셔너리.
* **cookies** - *(선택 사항)* 요청을 보낼 때 포함할 쿠키 항목의
딕셔너리.
* **verify** - *(선택 사항)* 기본 CA 번들로 SSL 컨텍스트를 사용하려면 `True`,
검증을 비활성화하려면 `False`, 사용자 정의 컨텍스트를 사용하려면
`ssl.SSLContext`의 인스턴스.
* **http2** - *(선택 사항)* HTTP/2 지원을 활성화할지 나타내는 불리언.
기본값은 `False`입니다.
* **proxy** - *(선택 사항)* 모든 트래픽을 라우팅할 프록시 URL.
* **timeout** - *(선택 사항)* 요청을 보낼 때 사용할 타임아웃
설정.
* **limits** - *(선택 사항)* 사용할 제한 설정.
* **max_redirects** - *(선택 사항)* 따라갈 리디렉션 응답의
최대 수.
* **base_url** - *(선택 사항)* 요청 URL을 만들 때 기준으로 사용할
URL.
* **transport** - *(선택 사항)* 네트워크로 요청을 보내는 데 사용할
트랜스포트 클래스.
* **trust_env** - *(선택 사항)* 설정에 환경 변수를 사용할지
활성화하거나 비활성화합니다.
* **default_encoding** - *(선택 사항)* 응답의 Content-Type 헤더에 charset 정보가
포함되어 있지 않은 경우, 응답 텍스트를 디코딩하는 데 사용할 기본 인코딩.
문자 집합을 자동으로 감지하려면 콜러블로 설정하세요. 기본값: "utf-8".

<a id="httpx.AsyncClient.headers"></a>

```python
httpx.AsyncClient.headers
```

요청을 보낼 때 포함할 HTTP 헤더.

<a id="httpx.AsyncClient.cookies"></a>

```python
httpx.AsyncClient.cookies
```

요청을 보낼 때 포함할 쿠키 값.

<a id="httpx.AsyncClient.params"></a>

```python
httpx.AsyncClient.params
```

요청을 보낼 때 URL에 포함할 쿼리 매개변수.

<a id="httpx.AsyncClient.auth"></a>

```python
httpx.AsyncClient.auth
```

요청 수준에서 전달된 것이 없을 때 사용되는 인증 클래스.

함께 보기: [인증][0].

[0]: quickstart.md#authentication

<a id="httpx.AsyncClient.request"></a>

```python
async httpx.AsyncClient.request(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

요청을 만들어 보냅니다.

다음과 동등합니다:

```python
request = client.build_request(...)
response = await client.send(request, ...)
```

다양한 매개변수가 클라이언트 수준 설정과 병합되는 방식은
`AsyncClient.build_request()`, `AsyncClient.send()` 및
[설정 병합][0]을 참조하세요.

[0]: advanced/clients.md#merging-of-configuration

<a id="httpx.AsyncClient.get"></a>

```python
async httpx.AsyncClient.get(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`GET` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.head"></a>

```python
async httpx.AsyncClient.head(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`HEAD` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.options"></a>

```python
async httpx.AsyncClient.options(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`OPTIONS` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.post"></a>

```python
async httpx.AsyncClient.post(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`POST` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.put"></a>

```python
async httpx.AsyncClient.put(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`PUT` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.patch"></a>

```python
async httpx.AsyncClient.patch(url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`PATCH` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.delete"></a>

```python
async httpx.AsyncClient.delete(url: URL | str, *, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Response
```

`DELETE` 요청을 보냅니다.

**매개변수**: `httpx.request`를 참조하세요.

<a id="httpx.AsyncClient.stream"></a>

```python
async httpx.AsyncClient.stream(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> typing.AsyncIterator[Response]
```

응답 본문을 한 번에 메모리에 로드하는 대신 스트리밍하는,
`httpx.request()`의 대안입니다.

**매개변수**: `httpx.request`를 참조하세요.

함께 보기: [스트리밍 응답][0]

[0]: quickstart.md#streaming-responses

<a id="httpx.AsyncClient.build_request"></a>

```python
httpx.AsyncClient.build_request(method: str, url: URL | str, *, content: RequestContent | None=None, data: RequestData | None=None, files: RequestFiles | None=None, json: typing.Any | None=None, params: QueryParamTypes | None=None, headers: HeaderTypes | None=None, cookies: CookieTypes | None=None, timeout: TimeoutTypes | UseClientDefault=USE_CLIENT_DEFAULT, extensions: RequestExtensions | None=None) -> Request
```

요청 인스턴스를 만들어 반환합니다.

* `params`, `headers`, `cookies` 인자는
클라이언트에 설정된 값과 병합됩니다.
* `url` 인자는 클라이언트에 설정된 `base_url`과 병합됩니다.

함께 보기: [Request 인스턴스][0]

[0]: advanced/clients.md#request-instances

<a id="httpx.AsyncClient.send"></a>

```python
async httpx.AsyncClient.send(request: Request, *, stream: bool=False, auth: AuthTypes | UseClientDefault | None=USE_CLIENT_DEFAULT, follow_redirects: bool | UseClientDefault=USE_CLIENT_DEFAULT) -> Response
```

요청을 보냅니다.

요청은 수정되지 않고 있는 그대로 전송됩니다.

일반적으로는 클라이언트 수준 설정이 요청에 병합되도록
`AsyncClient.build_request()`로 요청을 만드는 것이 좋지만,
명시적인 `httpx.Request()`를 전달하는 것도 지원됩니다.

함께 보기: [Request 인스턴스][0]

[0]: advanced/clients.md#request-instances

<a id="httpx.AsyncClient.aclose"></a>

```python
async httpx.AsyncClient.aclose() -> None
```

트랜스포트와 프록시를 닫습니다.


## `Response`

*HTTP 응답.*

* `def __init__(...)`
* `.status_code` - **int**
* `.reason_phrase` - **str**
* `.http_version` - `"HTTP/2"` 또는 `"HTTP/1.1"`
* `.url` - **URL**
* `.headers` - **Headers**
* `.content` - **bytes**
* `.text` - **str**
* `.encoding` - **str**
* `.is_redirect` - **bool**
* `.request` - **Request**
* `.next_request` - **Optional[Request]**
* `.cookies` - **Cookies**
* `.history` - **List[Response]**
* `.elapsed` - **[timedelta](https://docs.python.org/3/library/datetime.html)**
  * 요청을 보낸 시점부터 해당 요청에 대해 수신한 응답에서 `close()`를 호출한 시점까지 경과한 시간.
  총 경과 시간(초)을 올바르게 얻으려면
  [total_seconds()](https://docs.python.org/3/library/datetime.html#datetime.timedelta.total_seconds)를 사용합니다.
* `def .raise_for_status()` - **Response**
* `def .json()` - **Any**
* `def .read()` - **bytes**
* `def .iter_raw([chunk_size])` - **바이트 이터레이터**
* `def .iter_bytes([chunk_size])` - **바이트 이터레이터**
* `def .iter_text([chunk_size])` - **텍스트 이터레이터**
* `def .iter_lines()` - **텍스트 이터레이터**
* `def .close()` - **None**
* `def .next()` - **Response**
* `def .aread()` - **bytes**
* `def .aiter_raw([chunk_size])` - **비동기 바이트 이터레이터**
* `def .aiter_bytes([chunk_size])` - **비동기 바이트 이터레이터**
* `def .aiter_text([chunk_size])` - **비동기 텍스트 이터레이터**
* `def .aiter_lines()` - **비동기 텍스트 이터레이터**
* `def .aclose()` - **None**
* `def .anext()` - **Response**

## `Request`

*HTTP 요청. 네트워크로 전송되는 내용을 정확히 제어하기 위해
명시적으로 생성할 수 있습니다.*

```pycon
>>> request = httpx.Request("GET", "https://example.org", headers={'host': 'example.org'})
>>> response = client.send(request)
```

* `def __init__(method, url, [params], [headers], [cookies], [content], [data], [files], [json], [stream])`
* `.method` - **str**
* `.url` - **URL**
* `.content` - **byte**, **바이트 이터레이터** 또는 **비동기 바이트 이터레이터**
* `.headers` - **Headers**
* `.cookies` - **Cookies**

## `URL`

*IDNA를 지원하는 정규화된 URL.*

```pycon
>>> url = URL("https://example.org/")
>>> url.host
'example.org'
```

* `def __init__(url, **kwargs)`
* `.scheme` - **str**
* `.authority` - **str**
* `.host` - **str**
* `.port` - **int**
* `.path` - **str**
* `.query` - **str**
* `.raw_path` - **str**
* `.fragment` - **str**
* `.is_ssl` - **bool**
* `.is_absolute_url` - **bool**
* `.is_relative_url` - **bool**
* `def .copy_with([scheme], [authority], [path], [query], [fragment])` - **URL**

## `Headers`

*대소문자를 구분하지 않는 다중 딕셔너리.*

```pycon
>>> headers = Headers({'Content-Type': 'application/json'})
>>> headers['content-type']
'application/json'
```

* `def __init__(self, headers, encoding=None)`
* `def copy()` - **Headers**

## `Cookies`

*딕셔너리와 유사한 쿠키 저장소.*

```pycon
>>> cookies = Cookies()
>>> cookies.set("name", "value", domain="example.org")
```

* `def __init__(cookies: [dict, Cookies, CookieJar])`
* `.jar` - **CookieJar**
* `def extract_cookies(response)`
* `def set_cookie_header(request)`
* `def set(name, value, [domain], [path])`
* `def get(name, [domain], [path])`
* `def delete(name, [domain], [path])`
* `def clear([domain], [path])`
* *표준 가변 매핑 인터페이스*

## `Proxy`

*프록시 서버의 설정.*

```pycon
>>> proxy = Proxy("http://proxy.example.com:8030")
>>> client = Client(proxy=proxy)
```

* `def __init__(url, [ssl_context], [auth], [headers])`
* `.url` - **URL**
* `.auth` - **tuple[str, str]**
* `.headers` - **Headers**
* `.ssl_context` - **SSLContext**
