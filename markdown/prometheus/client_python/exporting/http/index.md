<!-- 원문: https://prometheus.github.io/client_python/exporting/http/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HTTP/HTTPS

# HTTP

메트릭은 보통 HTTP로 노출되며 Prometheus 서버가 이를 읽습니다.

가장 쉬운 방법은 `start_http_server`를 사용하는 것입니다. 이는 주어진 포트에서 데몬 스레드로 HTTP 서버를 시작합니다.

```python
from prometheus_client import start_http_server

start_http_server(8000)
```

메트릭을 보려면 [http://localhost:8000/](http://localhost:8000/)을 방문하세요.

이 함수는 HTTP 서버와 스레드 객체를 반환하며, 이를 사용해 서버를 정상적으로 종료할 수 있습니다.

```python
server, t = start_http_server(8000)
server.shutdown()
server.server_close()
t.join()
```

기존 HTTP 서버에 Prometheus 노출을 추가하려면 `BaseHTTPRequestHandler`를 제공하는 `MetricsHandler` 클래스를 참고하세요. 이는 사용자 지정 엔드포인트를 작성하는 방법에 대한 간단한 예이기도 합니다.

# HTTPS

기본적으로 prometheus 클라이언트는 Prometheus의 HTTP 요청만 받아들입니다. HTTPS를 활성화하려면 `certfile`과 `keyfile`을 제공해야 합니다. 인증서는 TLS 핸드셰이크 중에 서버 인증서로 Prometheus에 제시되며, 키 파일의 개인 키는 인증서의 공개 키에 해당하는 것이어야 합니다.

HTTPS가 활성화되어 있을 때 `client_auth_required=True`를 설정하여 상호 TLS(mTLS)를 활성화할 수 있습니다(즉, Prometheus는 TLS 핸드셰이크 중에 클라이언트 인증서를 제시해야 함). 이때 호스트 이름을 포함한 클라이언트 인증서는 CA 인증서 체인에 대해 유효성이 검사됩니다.

`client_cafile`을 사용하면 클라이언트 인증서의 유효성을 검사하는 데 쓰이는 CA 인증서 체인이 들어 있는 인증서 파일을 지정할 수 있습니다. `client_capath`를 사용하면 클라이언트 인증서의 유효성을 검사하는 데 쓰이는 CA 인증서 체인이 들어 있는 인증서 디렉터리를 지정할 수 있습니다. 둘 다 제공하지 않으면 기본 CA 인증서 체인이 사용됩니다(Python [ssl.SSLContext.load_default_certs()](https://docs.python.org/3/library/ssl.html#ssl.SSLContext.load_default_certs) 참고).

```python
from prometheus_client import start_http_server

start_http_server(8000, certfile="server.crt", keyfile="server.key")
```

# 지원되는 HTTP 메서드

prometheus 클라이언트는 다음 HTTP 메서드와 리소스를 처리합니다.

* `OPTIONS (any)` - HTTP 상태 200과 허용되는 메서드(OPTIONS, GET)를 나타내는 'Allow' 헤더를 반환합니다.
* `GET (any)` - HTTP 상태 200과 메트릭 데이터를 반환합니다.
* `GET /favicon.ico` - HTTP 상태 200과 빈 응답 본문을 반환합니다. 일부 브라우저는 브라우저 탭에 반환된 아이콘을 표시하기 위해 이를 지원합니다.

이 외의 HTTP 메서드는 HTTP 상태 405 "Method Not Allowed"와 허용되는 메서드(OPTIONS, GET)를 나타내는 'Allow' 헤더로 거부됩니다.

반환되는 모든 HTTP 오류는 응답 본문에도 해시 기호 뒤에 간단한 힌트와 함께 표시됩니다. 예:

```
# HTTP 405 Method Not Allowed: XXX; use OPTIONS or GET
```
