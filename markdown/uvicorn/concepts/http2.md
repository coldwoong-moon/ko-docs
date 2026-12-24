<!-- 원문: https://uvicorn.dev/concepts/http2/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

**Uvicorn**은 [`zttp`](https://zttp.marcelotryle.com/) 파서를 기반으로 HTTP/2를 실험적으로 지원합니다.

!!! warning "실험적 기능"
    HTTP/2 지원은 현재 **실험적**이며 **기본적으로 활성화되어 있지 않습니다**.

## 개요

HTTP/2는 몇 가지 핵심 기능을 도입합니다:

- **다중화**: 하나의 TCP 연결로 여러 요청과 응답을 동시에 보낼 수 있습니다
- **헤더 압축**: HPACK으로 HTTP 헤더를 압축하여 오버헤드를 줄입니다
- **바이너리 프로토콜**: HTTP/1.1의 텍스트 기반 형식보다 더 효율적으로 파싱합니다

## HTTP/2 활성화하기

HTTP/2 지원에는 `zttp` 패키지가 필요합니다:

```bash
pip install zttp
```

활성화하려면 `zttp` HTTP 구현을 선택하고 `--http2`를 전달하세요:

=== "Command Line"
    ```bash
    uvicorn main:app --http zttp --http2
    ```

=== "Programmatic"
    ```python
    import uvicorn

    uvicorn.run("main:app", http="zttp", http2=True)
    ```

`--http2` 옵션은 `zttp`가 두 HTTP 버전을 모두 제공하게 합니다. 각 연결은 클라이언트가 사용하는 것에 따라 HTTP/1.1이나 HTTP/2로 디스패치됩니다. 이 옵션이 없으면 `zttp`는 HTTP/1.1만 제공합니다. 이 기본값 덕분에 실험적인 HTTP/2 지원은 명시적으로 선택해야만 활성화됩니다.

## 연결 방법

### h2: TLS를 통한 HTTP/2(권장)

HTTPS를 사용할 때 HTTP/2는 TLS 핸드셰이크 중에 **ALPN**(Application-Layer Protocol Negotiation)으로 협상됩니다. 이것이 HTTP/2를 사용하는 가장 흔한 방법이며, 웹 브라우저가 지원하는 유일한 방법입니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: TLS Handshake with ALPN

    Client->>Server: ClientHello
    Note right of Client: ALPN: h2, http/1.1

    Server->>Client: ServerHello
    Note right of Server: ALPN: h2

    Note over Client,Server: TLS Handshake Complete

    Client->>Server: Connection Preface
    Note right of Client: PRI * HTTP/2.0
    Client->>Server: Client SETTINGS Frame
    Server->>Client: Server SETTINGS Frame

    Note over Client,Server: HTTP/2 Connection Established

    Client->>Server: HEADERS (Stream 1)
    Server->>Client: HEADERS + DATA (Stream 1)
```

로컬에서 테스트하려면 자체 서명 인증서를 생성할 수 있습니다:

```bash
openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"
```

그런 다음 간단한 ASGI 애플리케이션을 만듭니다:

```python title="main.py"
async def app(scope, receive, send):
    await send({"type": "http.response.start", "status": 200, "headers": []})
    await send({"type": "http.response.body", "body": b"ok"})
```

`--http zttp --http2`와 SSL 인증서 파일로 Uvicorn을 실행합니다:

```bash
uvicorn main:app --http zttp --http2 --ssl-keyfile key.pem --ssl-certfile cert.pem
```

curl로 연결을 테스트할 수 있습니다(`-k`는 자체 서명 인증서의 검증을 건너뜁니다):

```bash
curl -v --http2 -k https://localhost:8000/
```

### h2c: 사전 지식에 의한 평문 HTTP/2

평문 연결에서 Uvicorn은 HTTP/2를 직접 사용하는 클라이언트를 받아들이며, 이를 "사전 지식(prior knowledge)" h2c라고 합니다. 클라이언트가 HTTP/1.1 요청 대신 HTTP/2 프리페이스로 연결을 열면 Uvicorn은 그 자리에서 프로토콜을 전환합니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Note over Client,Server: Cleartext TCP Connection

    Client->>Server: Connection Preface
    Note right of Client: PRI * HTTP/2.0
    Client->>Server: Client SETTINGS Frame
    Server->>Client: Server SETTINGS Frame

    Note over Client,Server: HTTP/2 Connection Established

    Client->>Server: HEADERS + DATA (Stream 1)
    Server->>Client: HEADERS + DATA (Stream 1)
```

같은 `main.py`를 사용합니다:

```bash
uvicorn main:app --http zttp --http2
```

```bash
curl -v --http2-prior-knowledge http://localhost:8000/
```

이것은 프록시가 평문 HTTP/2 업스트림에 사용하는 메커니즘이므로, 프록시와 Uvicorn 사이의 HTTP/2는 TLS 없이도 동작합니다. 활성화하는 방법은 프록시마다 다릅니다. Traefik과 Caddy는 `h2c://` 업스트림 URL을 사용하고, Envoy는 클러스터에서 HTTP/2를 설정합니다.

!!! warning "h2c는 평문입니다"
    사전 지식 h2c는 전송 암호화나 피어 인증을 제공하지 않습니다. 신뢰할 수 있는 사설 네트워크(예: 프록시에서 Uvicorn까지의 구간)로 제한하고, 신뢰할 수 없는 구간에는 TLS를 통한 HTTP/2를 사용하세요.

!!! warning "경고"
    HTTP/1.1 `Upgrade: h2c` 메커니즘은 **지원하지 않습니다**. 업그레이드 요청은 일반 HTTP/1.1로 처리되며, 이는 RFC 7540이 명시적으로 허용하는 것입니다. 브라우저는 h2c를 전혀 지원하지 않으며 TLS를 통한 HTTP/2만 사용합니다.

## ASGI 스코프

HTTP/2로 요청이 들어오면 ASGI 스코프의 `http_version`이 `"2"`로 설정됩니다:

```python
async def app(scope, receive, send):
    assert scope["type"] == "http"
    print(f"HTTP Version: {scope['http_version']}")  # "2" for HTTP/2
```

## Early Hints

Uvicorn은 HTTP/2 요청에 대해 `http.response.early_hint` ASGI 확장을 알립니다. 최종 응답 전에 하나 이상의 `103 Early Hints` 응답을 보낼 수 있습니다:

```python title="main.py"
async def app(scope, receive, send):
    if "http.response.early_hint" in scope.get("extensions", {}):
        await send(
            {
                "type": "http.response.early_hint",
                "links": [b"</style.css>; rel=preload; as=style"],
            }
        )

    await send({"type": "http.response.start", "status": 200, "headers": []})
    await send({"type": "http.response.body", "body": b"ok"})
```

`links`의 각 값은 `103` 응답에서 별도의 `Link` 헤더가 됩니다.

## 리버스 프록시와 함께 사용하기

프로덕션에서 Uvicorn은 보통 Nginx, Caddy, HAProxy 같은 리버스 프록시 뒤에 배포됩니다. 프록시는 TLS를 종료하고 클라이언트에 HTTP/2를 제공하면서, Uvicorn과는 HTTP/1.1이나 HTTP/2로 통신할 수 있습니다.

```mermaid
flowchart LR
    Client <-->|HTTP/2 over TLS| Proxy
    Proxy <-->|HTTP/1.1 or HTTP/2| Uvicorn

    style Client fill:#e1f5fe
    style Proxy fill:#fff3e0
    style Uvicorn fill:#e8f5e9
```

### 프록시의 HTTP/2 업스트림 지원

**HTTP/2 업스트림**은 프록시와 Uvicorn 사이에 사용되는 프로토콜을 가리킵니다. 최신 프록시는 모두 클라이언트 연결에 HTTP/2를 지원하지만, 백엔드 서버로의 HTTP/2 지원은 제각각입니다.

**다중화**는 하나의 TCP 연결로 여러 요청을 동시에 보내는 HTTP/2의 기능입니다. 일부 프록시는 HTTP/2 업스트림을 지원하지만 요청마다 새 연결을 열므로 진정한 다중화를 하지는 않습니다.

작성 시점의 프록시 지원 상태는 다음과 같습니다:

| 프록시 | HTTP/2 업스트림 | 다중화 | 활성화 방법 | 문서 |
|-------|-----------------|--------------|------------|---------------|
| **Envoy** | 예 | 예 | 클러스터의 HTTP/2 프로토콜 옵션 | [연결 풀링 문서](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/connection_pooling) |
| **Caddy** | 예 | 예 | `h2c://` 업스트림(실험적), 또는 TLS의 경우 transport의 `versions 2` | [reverse_proxy 문서](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) |
| **HAProxy** | 예 | 예 | 서버 줄의 `proto h2`(평문), `ssl alpn h2,http/1.1`(TLS) | [HTTP/2 문서](https://www.haproxy.com/documentation/hapee/latest/load-balancing/protocols/http-2/) |
| **Traefik** | 예 | 예 | `h2c://` 서비스 URL | [ServersTransport 문서](https://doc.traefik.io/traefik/routing/services/) |
| **Apache** | 예(2.4.19+) | 아니요 | `ProxyPass`의 `h2://` / `h2c://`(HTTP/1.1 폴백 없음) | [mod_proxy_http2 문서](https://httpd.apache.org/docs/current/mod/mod_proxy_http2.html) |
| **Nginx** | 예(1.29.4+) | 아니요 | `proxy_http_version 2;`(`ngx_http_v2_module` 필요) | [ngx_http_proxy_module 문서](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_http_version) |

Uvicorn은 두 가지 업스트림 방식을 모두 지원합니다. 평문 사전 지식 h2c와, 프록시에서 Uvicorn까지의 구간이 TLS를 사용할 때 ALPN을 통한 TLS 위의 HTTP/2입니다.

### 성능 고려 사항

HTTP/2는 다음과 같은 경우에 가장 이점이 큽니다:

- **지연 시간이 긴 연결**: 다중화가 왕복 오버헤드를 줄입니다
- **많은 동시 요청**: 여러 스트림이 하나의 연결을 공유합니다
- **큰 헤더**: HPACK 압축이 헤더 오버헤드를 줄입니다

(프록시에서 백엔드까지처럼) 지연 시간이 짧은 내부 연결에서는 keepalive를 사용하는 HTTP/1.1이 HTTP/2와 비슷한 성능을 내는 경우가 많습니다. 설정과 디버깅이 더 간단하므로 대부분의 배포에서 여전히 권장되는 기본값입니다.

## 응답 트레일러

트레일러는 응답 본문 뒤에 보내는 헤더입니다. 체크섬이나 최종 처리 통계처럼 스트리밍 중에 비로소 알 수 있는 값을, 전체 응답을 먼저 버퍼링하지 않고 보내는 데 사용할 수 있습니다.

또한 `grpc-status`와 선택적인 `grpc-message` 트레일러로 호출 결과를 보고하는 [gRPC](https://github.com/grpc/grpc/blob/master/doc/PROTOCOL-HTTP2.md)를 구현한 ASGI 애플리케이션도 제공할 수 있게 해 줍니다.

```python
import uvicorn


async def app(scope, receive, send):
    trailers = "http.response.trailers" in scope.get("extensions", {})
    await send({"type": "http.response.start", "status": 200, "trailers": trailers})
    await send({"type": "http.response.body", "body": b"Hello, world!"})
    if trailers:
        await send({
            "type": "http.response.trailers",
            "headers": [(b"x-result", b"ok")],
            "more_trailers": False,
        })


if __name__ == "__main__":
    uvicorn.run(app, http="zttp", http2=True, lifespan="off")
```

트레일러를 받으려면 클라이언트가 `TE: trailers`를 보내야 합니다. 트레일러 메시지를 둘 이상 보내려면 `more_trailers=True`로 설정하세요. Uvicorn은 그 헤더들을 합치고 마지막 메시지에서 응답을 완료합니다.

## 흐름 제어와 종료

```bash
uvicorn main:app --http zttp --http2 --timeout-keep-alive 5 --timeout-graceful-shutdown 30
```

HTTP/2에서는 클라이언트가 받아들일 응답 데이터의 양을 제한할 수 있습니다. 앱이 클라이언트가 받아들이는 것보다 빠르게 응답을 끝내면, Uvicorn은 나머지를 큐에 보관하고 클라이언트가 `WINDOW_UPDATE` 프레임으로 크레딧을 더 부여할 때마다 전송합니다.

큐에 있는 바이트가 전송될 때까지 연결은 열려 있습니다:

- **정상 종료**는 `503`으로 새 스트림을 거부하고, 마지막 응답이 완전히 전송되면 연결을 닫습니다.
- **클라이언트의 `GOAWAY`**도 같은 방식으로 처리됩니다.
- **`--timeout-keep-alive`**는 여전히 적용됩니다. 진행 중인 요청이 없으면 클라이언트가 프레임을 보낼 때마다 다시 시작되므로, 크레딧 부여를 멈춘 클라이언트가 그 시간만큼 조용하면 연결을 닫고 응답의 나머지를 버립니다.

!!! tip "`--timeout-graceful-shutdown`으로 정상 종료를 제한하세요"
    크레딧을 계속 천천히 부여하는 클라이언트는 응답이 끝날 때까지 연결을 열어 둘 수 있습니다. `--timeout-graceful-shutdown`이 없으면 종료는 그것을 기다립니다.

## 현재의 제한 사항

구현이 아직 초기 단계이며 일부 프로토콜 기능은 완성되지 않았습니다:

- HTTP/2 서버 푸시와 `Expect: 100-continue`는 지원하지 않습니다.
- HTTP/2를 통한 웹소켓(RFC 8441 확장 `CONNECT`)은 지원하지 않습니다. `--http zttp --http2`를 사용해도 웹소켓 연결은 여전히 동작하며, HTTP/1.1로 제공됩니다.
