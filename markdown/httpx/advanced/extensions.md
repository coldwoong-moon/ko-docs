<!-- 원문: https://www.python-httpx.org/advanced/extensions/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 확장

요청 및 응답 확장은 추가 정보를 넣을 수 있는, 타입이 지정되지 않은 공간을 제공합니다.

확장은 모든 트랜스포트에서 사용 가능하지는 않을 수 있는 기능, 그리고 하부 `httpcore` 패키지가 API로 사용하는 [단순화된 요청/응답 모델](https://www.encode.io/httpcore/extensions/)에 깔끔하게 들어맞지 않는 기능에 사용해야 합니다.

요청에서는 여러 확장이 지원됩니다:

```python
# Request timeouts actually implemented as an extension on
# the request, ensuring that they are passed throughout the
# entire call stack.
client = httpx.Client()
response = client.get(
    "https://www.example.com",
    extensions={"timeout": {"connect": 5.0}}
)
response.request.extensions["timeout"]
{"connect": 5.0}
```

그리고 응답에서는 다음과 같습니다:

```python
client = httpx.Client()
response = client.get("https://www.example.com")
print(response.extensions["http_version"])  # b"HTTP/1.1"
# Other server responses could have been
# b"HTTP/0.9", b"HTTP/1.0", or b"HTTP/1.1"
```

## 요청 확장

### `"trace"`

trace 확장을 사용하면 하부 `httpcore` 트랜스포트 안에서 일어나는 내부
이벤트 흐름을 모니터링하는 콜백 핸들러를 설치할 수 있습니다.

이를 설명하는 가장 간단한 방법은 예제를 보는 것입니다:

```python
import httpx

def log(event_name, info):
    print(event_name, info)

client = httpx.Client()
response = client.get("https://www.example.com/", extensions={"trace": log})
# connection.connect_tcp.started {'host': 'www.example.com', 'port': 443, 'local_address': None, 'timeout': None}
# connection.connect_tcp.complete {'return_value': <httpcore.backends.sync.SyncStream object at 0x1093f94d0>}
# connection.start_tls.started {'ssl_context': <ssl.SSLContext object at 0x1093ee750>, 'server_hostname': b'www.example.com', 'timeout': None}
# connection.start_tls.complete {'return_value': <httpcore.backends.sync.SyncStream object at 0x1093f9450>}
# http11.send_request_headers.started {'request': <Request [b'GET']>}
# http11.send_request_headers.complete {'return_value': None}
# http11.send_request_body.started {'request': <Request [b'GET']>}
# http11.send_request_body.complete {'return_value': None}
# http11.receive_response_headers.started {'request': <Request [b'GET']>}
# http11.receive_response_headers.complete {'return_value': (b'HTTP/1.1', 200, b'OK', [(b'Age', b'553715'), (b'Cache-Control', b'max-age=604800'), (b'Content-Type', b'text/html; charset=UTF-8'), (b'Date', b'Thu, 21 Oct 2021 17:08:42 GMT'), (b'Etag', b'"3147526947+ident"'), (b'Expires', b'Thu, 28 Oct 2021 17:08:42 GMT'), (b'Last-Modified', b'Thu, 17 Oct 2019 07:18:26 GMT'), (b'Server', b'ECS (nyb/1DCD)'), (b'Vary', b'Accept-Encoding'), (b'X-Cache', b'HIT'), (b'Content-Length', b'1256')])}
# http11.receive_response_body.started {'request': <Request [b'GET']>}
# http11.receive_response_body.complete {'return_value': None}
# http11.response_closed.started {}
# http11.response_closed.complete {'return_value': None}
```

여기서 `event_name`과 `info` 인자는 다음 중 하나가 됩니다:

* `{event_type}.{event_name}.started`, `<dictionary of keyword arguments>`
* `{event_type}.{event_name}.complete`, `{"return_value": <...>}`
* `{event_type}.{event_name}.failed`, `{"exception": <...>}`

비동기 코드를 사용할 때는 `"trace"`에 전달하는 핸들러 함수가 `async def ...` 함수여야 합니다.

현재 다음 이벤트 유형이 노출되어 있습니다...

**연결 수립**

* `"connection.connect_tcp"`
* `"connection.connect_unix_socket"`
* `"connection.start_tls"`

**HTTP/1.1 이벤트**

* `"http11.send_request_headers"`
* `"http11.send_request_body"`
* `"http11.receive_response"`
* `"http11.receive_response_body"`
* `"http11.response_closed"`

**HTTP/2 이벤트**

* `"http2.send_connection_init"`
* `"http2.send_request_headers"`
* `"http2.send_request_body"`
* `"http2.receive_response_headers"`
* `"http2.receive_response_body"`
* `"http2.response_closed"`

정확한 추적 이벤트 집합은 `httpcore`의 버전에 따라 변경될 수 있습니다. 특정 이벤트 집합에 의존해야 한다면 패키지 설치를 고정된 버전으로 핀(pin)하는 것이 좋습니다.

### `"sni_hostname"`

SSL 인증서가 제공하는 호스트 이름을 확인하는 데 사용되는 서버의 호스트 이름입니다.

표준 DNS 호스트 이름 조회 대신 명시적인 IP 주소에 연결하려면 이 요청 확장을 사용해야 합니다.

예를 들면 다음과 같습니다:

``` python
# Connect to '185.199.108.153' but use 'www.encode.io' in the Host header,
# and use 'www.encode.io' when SSL verifying the server hostname.
client = httpx.Client()
headers = {"Host": "www.encode.io"}
extensions = {"sni_hostname": "www.encode.io"}
response = client.get(
    "https://185.199.108.153/path",
    headers=headers,
    extensions=extensions
)
```

### `"timeout"`

`str: Optional[float]` 타임아웃 값의 딕셔너리입니다.

`'connect'`, `'read'`, `'write'`, `'pool'`에 대한 값을 포함할 수 있습니다.

예를 들면 다음과 같습니다:

```python
# Timeout if a connection takes more than 5 seconds to established, or if
# we are blocked waiting on the connection pool for more than 10 seconds.
client = httpx.Client()
response = client.get(
    "https://www.example.com",
    extensions={"timeout": {"connect": 5.0, "pool": 10.0}}
)
```

`httpx`의 타임아웃은 이 확장으로 구현되며, 타임아웃 값이 요청 인스턴스와 연결되어 스택 전체에 전달되도록 보장합니다. 일반적으로는 이 확장을 직접 다루지 말고 더 고수준인 `timeout` API를 사용해야 합니다.

### `"target"`

[URL 경로 대신 HTTP 타깃](https://datatracker.ietf.org/doc/html/rfc2616#section-5.1.2)으로 사용되는 타깃입니다.

이를 통해 그렇지 않으면 지원되지 않을 요청을 구성할 수 있습니다.

* 비표준 이스케이프가 적용된 URL 경로.
* 절대 URI를 사용하는 포워드 프록시 요청.
* 호스트 이름을 타깃으로 하여 `CONNECT`를 사용하는 터널링 프록시 요청.
* 서버 전체에 대한 `OPTIONS *` 요청.

몇 가지 예제입니다:

'target' 확장을 사용하여 표준 경로 이스케이프 규칙 없이 요청 보내기...

```python
# Typically a request to "https://www.example.com/test^path" would
# connect to "www.example.com" and send an HTTP/1.1 request like...
#
# GET /test%5Epath HTTP/1.1
#
# Using the target extension we can include the literal '^'...
#
# GET /test^path HTTP/1.1
#
# Note that requests must still be valid HTTP requests.
# For example including whitespace in the target will raise a `LocalProtocolError`.
extensions = {"target": b"/test^path"}
response = httpx.get("https://www.example.com", extensions=extensions)
```

`target` 확장을 사용하면 서버 전체에 대한 `OPTIONS *` 요청도 구성할 수 있습니다...

```python
# This will send the following request...
#
# CONNECT * HTTP/1.1
extensions = {"target": b"*"}
response = httpx.request("CONNECT", "https://www.example.com", extensions=extensions)
```

## 응답 확장

### `"http_version"`

바이트열로 된 HTTP 버전입니다. 예: `b"HTTP/1.1"`.

HTTP/1.1을 사용하는 경우 응답 줄에 명시적인 버전이 포함되며, 이 키의 값은 `b"HTTP/0.9"`, `b"HTTP/1.0"`, `b"HTTP/1.1"` 중 하나일 수 있습니다.

HTTP/2를 사용하는 경우 프로토콜에 추가적인 응답 버전 정보가 포함되지 않으며, 이 키의 값은 항상 `b"HTTP/2"`입니다.

### `"reason_phrase"`

바이트열로 된 HTTP 응답의 사유 구문(reason-phrase)입니다. 예: `b"OK"`. 일부 서버는 사용자 정의 사유 구문을 포함할 수 있지만, 이는 권장되지 않습니다.

HTTP/2부터는 전송되는 데이터에 사유 구문이 포함되지 않습니다.

키가 포함되어 있지 않으면 상태 코드에 따른 기본값이 사용될 수 있습니다.

### `"stream_id"`

HTTP/2가 사용되는 경우 `"stream_id"` 응답 확장에 접근하여 응답이 전송된 데이터 스트림의 ID를 확인할 수 있습니다.

### `"network_stream"`

`"network_stream"` 확장은 표준 요청/응답 모델을 벗어나 네트워크를 직접 읽거나 쓸 수 있는 API를 제공하여, 개발자가 HTTP `CONNECT`와 `Upgrade` 요청을 처리할 수 있게 합니다.

네트워크 스트림이 제공하는 인터페이스는 다음과 같습니다:

* `read(max_bytes, timeout = None) -> bytes`
* `write(buffer, timeout = None)`
* `close()`
* `start_tls(ssl_context, server_hostname = None, timeout = None) -> NetworkStream`
* `get_extra_info(info) -> Any`

이 API는 HTTP 프록시, WebSocket 업그레이드 및 기타 고급 사용 사례를 다루기 위한 토대로 사용할 수 있습니다.

네트워크 스트림을 직접 다루는 방법에 대한 자세한 내용은 [네트워크 백엔드 문서](https://www.encode.io/httpcore/network-backends/)를 참조하세요.

**추가 네트워크 정보**

네트워크 스트림 추상화를 통해 하부 소켓이 노출하는 다양한 저수준 정보에도 접근할 수 있습니다:

```python
response = httpx.get("https://www.example.com")
network_stream = response.extensions["network_stream"]

client_addr = network_stream.get_extra_info("client_addr")
server_addr = network_stream.get_extra_info("server_addr")
print("Client address", client_addr)
print("Server address", server_addr)
```

소켓 SSL 정보도 이 인터페이스를 통해 사용할 수 있지만, 접근하려면 하부 연결이 아직 열려 있는지 확인해야 합니다...

```python
with httpx.stream("GET", "https://www.example.com") as response:
    network_stream = response.extensions["network_stream"]

    ssl_object = network_stream.get_extra_info("ssl_object")
    print("TLS version", ssl_object.version())
```
