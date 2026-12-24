<!-- 원문: https://www.python-httpx.org/exceptions/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 예외

이 페이지에서는 HTTPX를 사용할 때 발생할 수 있는 예외를 나열합니다.

HTTPX 예외를 다루는 방법에 대한 개요는 [예외 (빠른 시작)](quickstart.md#exceptions)을 참조하세요.

## 예외 계층

* HTTPError
    * RequestError
        * TransportError
            * TimeoutException
                * ConnectTimeout
                * ReadTimeout
                * WriteTimeout
                * PoolTimeout
            * NetworkError
                * ConnectError
                * ReadError
                * WriteError
                * CloseError
            * ProtocolError
                * LocalProtocolError
                * RemoteProtocolError
            * ProxyError
            * UnsupportedProtocol
        * DecodingError
        * TooManyRedirects
    * HTTPStatusError
* InvalidURL
* CookieConflict
* StreamError
    * StreamConsumed
    * ResponseNotRead
    * RequestNotRead
    * StreamClosed

---

## 예외 클래스

<a id="httpx.HTTPError"></a>

```python
class httpx.HTTPError(message: str)
```

`RequestError`와 `HTTPStatusError`의 베이스 클래스.

요청을 보낸 다음 `.raise_for_status()`를 호출할 때
`try...except` 블록에 유용합니다.

예를 들면 다음과 같습니다:

```
try:
    response = httpx.get("https://www.example.com")
    response.raise_for_status()
except httpx.HTTPError as exc:
    print(f"HTTP Exception for {exc.request.url} - {exc}")
```

<a id="httpx.RequestError"></a>

```python
class httpx.RequestError(message: str, *, request: Request | None=None)
```

`.request()`를 실행할 때 발생할 수 있는 모든 예외의 베이스 클래스.

<a id="httpx.TransportError"></a>

```python
class httpx.TransportError
```

Transport API 수준에서 발생하는 모든 예외의 베이스 클래스.

<a id="httpx.TimeoutException"></a>

```python
class httpx.TimeoutException
```

타임아웃 에러의 베이스 클래스.

작업 시간이 초과되었습니다.

<a id="httpx.ConnectTimeout"></a>

```python
class httpx.ConnectTimeout
```

호스트에 연결하는 동안 시간이 초과되었습니다.

<a id="httpx.ReadTimeout"></a>

```python
class httpx.ReadTimeout
```

호스트에서 데이터를 수신하는 동안 시간이 초과되었습니다.

<a id="httpx.WriteTimeout"></a>

```python
class httpx.WriteTimeout
```

호스트로 데이터를 전송하는 동안 시간이 초과되었습니다.

<a id="httpx.PoolTimeout"></a>

```python
class httpx.PoolTimeout
```

풀에서 연결을 획득하기 위해 기다리는 동안 시간이 초과되었습니다.

<a id="httpx.NetworkError"></a>

```python
class httpx.NetworkError
```

네트워크 관련 에러의 베이스 클래스.

네트워크와 상호 작용하는 동안 에러가 발생했습니다.

<a id="httpx.ConnectError"></a>

```python
class httpx.ConnectError
```

연결을 수립하지 못했습니다.

<a id="httpx.ReadError"></a>

```python
class httpx.ReadError
```

네트워크에서 데이터를 수신하지 못했습니다.

<a id="httpx.WriteError"></a>

```python
class httpx.WriteError
```

네트워크를 통해 데이터를 전송하지 못했습니다.

<a id="httpx.CloseError"></a>

```python
class httpx.CloseError
```

연결을 닫지 못했습니다.

<a id="httpx.ProtocolError"></a>

```python
class httpx.ProtocolError
```

프로토콜을 위반했습니다.

<a id="httpx.LocalProtocolError"></a>

```python
class httpx.LocalProtocolError
```

클라이언트가 프로토콜을 위반했습니다.

예를 들어, 사용자가 `Request` 인스턴스를 명시적으로 인스턴스화하면서
필수인 `Host:` 헤더를 포함하지 않고 `client.send()`를 사용하여
직접 보낸 경우입니다.

<a id="httpx.RemoteProtocolError"></a>

```python
class httpx.RemoteProtocolError
```

서버가 프로토콜을 위반했습니다.

예를 들어, 형식이 잘못된 HTTP를 반환한 경우입니다.

<a id="httpx.ProxyError"></a>

```python
class httpx.ProxyError
```

프록시 연결을 수립하는 동안 에러가 발생했습니다.

<a id="httpx.UnsupportedProtocol"></a>

```python
class httpx.UnsupportedProtocol
```

지원되지 않는 프로토콜로 요청을 보내려고 시도했습니다.

예를 들어, `ftp://www.example.com`으로 요청을 보낸 경우입니다.

<a id="httpx.DecodingError"></a>

```python
class httpx.DecodingError
```

형식이 잘못된 인코딩으로 인해 응답의 디코딩에 실패했습니다.

<a id="httpx.TooManyRedirects"></a>

```python
class httpx.TooManyRedirects
```

리디렉션이 너무 많습니다.

<a id="httpx.HTTPStatusError"></a>

```python
class httpx.HTTPStatusError(message: str, *, request: Request, response: Response)
```

응답의 HTTP 상태가 4xx 또는 5xx 에러였습니다.

`response.raise_for_status()`를 호출할 때 발생할 수 있습니다

<a id="httpx.InvalidURL"></a>

```python
class httpx.InvalidURL(message: str)
```

URL의 형식이 올바르지 않거나 구문 분석할 수 없습니다.

<a id="httpx.CookieConflict"></a>

```python
class httpx.CookieConflict(message: str)
```

이름으로 쿠키를 조회하려고 했지만 여러 쿠키가 존재했습니다.

`response.cookies.get(...)`을 호출할 때 발생할 수 있습니다.

<a id="httpx.StreamError"></a>

```python
class httpx.StreamError(message: str)
```

스트림 예외의 베이스 클래스.

개발자가 유효하지 않은 방식으로 요청 스트림에 접근하는
실수를 했습니다.

<a id="httpx.StreamConsumed"></a>

```python
class httpx.StreamConsumed()
```

콘텐츠를 읽거나 스트리밍하려고 했지만, 콘텐츠가 이미
스트리밍되었습니다.

<a id="httpx.StreamClosed"></a>

```python
class httpx.StreamClosed()
```

응답 콘텐츠를 읽거나 스트리밍하려고 했지만, 요청이
닫혔습니다.

<a id="httpx.ResponseNotRead"></a>

```python
class httpx.ResponseNotRead()
```

`read()`를 호출하지 않고 스트리밍 응답 콘텐츠에 접근하려고 했습니다.

<a id="httpx.RequestNotRead"></a>

```python
class httpx.RequestNotRead()
```

`read()`를 호출하지 않고 스트리밍 요청 콘텐츠에 접근하려고 했습니다.
