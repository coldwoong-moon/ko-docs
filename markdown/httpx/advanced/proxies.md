<!-- 원문: https://www.python-httpx.org/advanced/proxies/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

HTTPX는 클라이언트 초기화 또는 `httpx.get(..., proxy=...)` 같은 최상위 API 함수에 전달하는 `proxy` 매개변수를 통해 [HTTP 프록시](https://en.wikipedia.org/wiki/Proxy_server#Web_proxy_servers) 설정을 지원합니다.

<div align="center">
    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Open_proxy_h2g2bob.svg/480px-Open_proxy_h2g2bob.svg.png"/>
    <figcaption><em>프록시의 동작 방식 다이어그램(출처: Wikipedia). 왼쪽의 "Internet" 구름은 프록시를 통해 <code>example.com</code>을 요청하는 HTTPX 클라이언트일 수 있습니다.</em></figcaption>
</div>

## HTTP 프록시

모든 트래픽(HTTP 및 HTTPS)을 `http://localhost:8030`에 있는 프록시로 라우팅하려면 프록시 URL을 클라이언트에 전달합니다...

```python
with httpx.Client(proxy="http://localhost:8030") as client:
    ...
```

더 고급 사용 사례에서는 마운트 `dict`를 전달합니다. 예를 들어, HTTP와 HTTPS 요청을 각각 `http://localhost:8030`과 `http://localhost:8031`에 있는 서로 다른 2개의 프록시로 라우팅하려면 프록시 URL의 `dict`를 전달합니다:

```python
proxy_mounts = {
    "http://": httpx.HTTPTransport(proxy="http://localhost:8030"),
    "https://": httpx.HTTPTransport(proxy="http://localhost:8031"),
}

with httpx.Client(mounts=proxy_mounts) as client:
    ...
```

프록시 라우팅에 대한 자세한 내용은 [라우팅](#routing) 섹션을 참조하세요.

!!! tip "주의할 점"
    대부분의 경우 `https://` 키의 프록시 URL은 `http://` 스킴을 _사용해야 합니다_(오타가 아닙니다!).

    HTTP 프록시를 사용하려면 프록시 서버와의 연결을 먼저 시작해야 하기 때문입니다. 사용 중인 프록시가 HTTPS를 통한 연결을 지원할 수도 있지만, 대부분의 프록시는 HTTP를 통한 연결만 지원합니다.

    자세한 내용은 [FORWARD와 TUNNEL 비교](#forward-vs-tunnel)를 참조하세요.

## 인증

프록시 자격 증명은 프록시 URL의 `userinfo` 부분으로 전달할 수 있습니다. 예를 들면 다음과 같습니다:

```python
with httpx.Client(proxy="http://username:password@localhost:8030") as client:
    ...
```

## 프록시 메커니즘

!!! note
    이 섹션에서는 **고급** 프록시 개념과 기능을 설명합니다.

### FORWARD와 TUNNEL 비교

일반적으로 프록시를 통해 HTTP 요청을 보내는 흐름은 다음과 같습니다:

1. 클라이언트가 프록시에 연결합니다(초기 연결 요청).
2. 프록시가 사용자를 대신하여 서버로 데이터를 전송합니다.

2/ 단계가 정확히 어떻게 수행되는지는 다음 두 가지 프록시 메커니즘 중 어느 것이 사용되는지에 따라 달라집니다:

* **포워딩(Forwarding)**: 프록시가 사용자를 대신하여 요청을 보내고, 서버에서 얻은 응답을 돌려보냅니다.
* **터널링(Tunnelling)**: 프록시가 사용자를 대신하여 서버와 TCP 연결을 수립하고, 클라이언트는 이 연결을 재사용하여 요청을 보내고 응답을 받습니다. 이를 [HTTP 터널](https://en.wikipedia.org/wiki/HTTP_tunnel)이라고 합니다. 이 메커니즘 덕분에 HTTP 프록시에서 HTTPS를 사용하는 웹 사이트에 접근할 수 있습니다(클라이언트는 프록시가 제공한 TCP 연결 위에서 서버와 TLS 핸드셰이크를 수행하여 연결을 HTTPS로 "업그레이드"합니다).

### 프록시 문제 해결

프록시를 설정할 때 문제가 발생하면 [문제 해결 가이드](../troubleshooting.md#proxies)를 참조하세요.

## SOCKS

`httpcore`는 HTTP 프록시 외에 SOCKS 프로토콜을 사용하는 프록시도 지원합니다.
이는 선택적 기능으로, 사용하기 전에 추가 서드 파티 라이브러리를 설치해야 합니다.

`pip`를 사용하여 SOCKS 지원을 설치할 수 있습니다:

```shell
$ pip install httpx[socks]
```

이제 SOCKS 프로토콜을 사용하는 프록시를 통해 요청을 보내도록 클라이언트를 설정할 수 있습니다:

```python
httpx.Client(proxy='socks5://user:pass@host:port')
```
