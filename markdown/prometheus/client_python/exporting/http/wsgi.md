<!-- 원문: https://prometheus.github.io/client_python/exporting/http/wsgi/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# WSGI

Prometheus를 [WSGI](http://wsgi.readthedocs.org/en/latest/)와 함께 사용하려면 WSGI 애플리케이션을 만드는 `make_wsgi_app`을 사용합니다.

```python
from prometheus_client import make_wsgi_app
from wsgiref.simple_server import make_server

app = make_wsgi_app()
httpd = make_server('', 8000, app)
httpd.serve_forever()
```

이런 애플리케이션은 Prometheus 메트릭을 WSGI 앱과 통합할 때 유용합니다.

`start_wsgi_server` 메서드를 사용하면 새 스레드에서 WSGI 참조 구현을 통해 메트릭을 제공할 수 있습니다.

```python
from prometheus_client import start_wsgi_server

start_wsgi_server(8000)
```

기본적으로 WSGI 애플리케이션은 Prometheus가 사용하는 `Accept-Encoding:gzip` 헤더를 존중하며, 그런 헤더가 있으면 응답을 압축합니다. 다음과 같이 앱을 만들 때 `disable_compression=True`를 전달하여 이 동작을 비활성화할 수 있습니다.

```python
app = make_wsgi_app(disable_compression=True)
```

## API 레퍼런스

### `make_wsgi_app(registry=REGISTRY, disable_compression=False)`

레지스트리의 메트릭을 제공하는 WSGI 애플리케이션을 만듭니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `registry` | `Collector` | `REGISTRY` | 메트릭을 제공할 레지스트리. |
| `disable_compression` | `bool` | `False` | `True`이면 클라이언트가 `Accept-Encoding: gzip`을 보내더라도 응답을 gzip으로 압축하지 않습니다. |

```python
from prometheus_client import make_wsgi_app, CollectorRegistry

registry = CollectorRegistry()
app = make_wsgi_app(registry, disable_compression=True)
```

### `start_wsgi_server(port, addr='0.0.0.0', registry=REGISTRY, certfile=None, keyfile=None, client_cafile=None, client_capath=None, protocol=ssl.PROTOCOL_TLS_SERVER, client_auth_required=False, tls_min_version=None, tls_max_version=None)`

메트릭을 제공하는 WSGI 서버를 데몬 스레드로 시작합니다. `start_http_server`는 이 함수의 별칭이며 동일한 매개변수를 받습니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `port` | `int` | 필수 | 수신 대기할 포트. |
| `addr` | `str` | `'0.0.0.0'` | 바인드할 주소. |
| `registry` | `Collector` | `REGISTRY` | 메트릭을 제공할 레지스트리. |
| `certfile` | `Optional[str]` | `None` | 서버 인증서의 경로. HTTPS를 활성화하려면 `keyfile`과 함께 설정합니다. |
| `keyfile` | `Optional[str]` | `None` | `certfile`의 개인 키 경로. |
| `client_cafile` | `Optional[str]` | `None` | `client_auth_required=True`일 때 클라이언트 인증서의 유효성을 검사하는 데 사용하는 CA 인증서 파일. |
| `client_capath` | `Optional[str]` | `None` | CA 인증서 디렉터리. `client_cafile`과 같은 방식으로 사용됩니다. |
| `protocol` | `int` | `ssl.PROTOCOL_TLS_SERVER` | SSL/TLS 프로토콜 버전. |
| `client_auth_required` | `bool` | `False` | `True`이면 클라이언트 인증서를 요구하고 유효성을 검사합니다(mTLS). |
| `tls_min_version` | `Optional[ssl.TLSVersion]` | `None` | 허용할 최소 TLS 버전. |
| `tls_max_version` | `Optional[ssl.TLSVersion]` | `None` | 허용할 최대 TLS 버전. |

`(WSGIServer, threading.Thread)` 튜플을 반환하며, 이를 사용해 서버를 종료할 수 있습니다.

```python
from prometheus_client import start_wsgi_server

server, t = start_wsgi_server(8000)
server.shutdown()
server.server_close()
t.join()
```
