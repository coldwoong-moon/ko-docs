<!-- 원문: https://www.python-httpx.org/troubleshooting/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 문제 해결

이 페이지에서는 HTTPX로 개발하는 동안 마주칠 수 있는 일반적인 문제와 가능한 해결책을 나열합니다.

## 프록시

---

### 프록시 사용 시 HTTPS 요청에서 "`The handshake operation timed out`" 발생

**설명**: 프록시를 사용하여 HTTPS 요청을 보낼 때 다음과 같은 예외가 표시됩니다:

```console
httpx.ProxyError: _ssl.c:1091: The handshake operation timed out
```

**유사 이슈**: [encode/httpx#1412](https://github.com/encode/httpx/issues/1412), [encode/httpx#1433](https://github.com/encode/httpx/issues/1433)

**해결책**: 프록시를 다음과 같이 설정했을 가능성이 큽니다...

```python
mounts = {
  "http://": httpx.HTTPTransport(proxy="http://myproxy.org"),
  "https://": httpx.HTTPTransport(proxy="https://myproxy.org"),
}
```

이 설정은 HTTP 요청에는 HTTP로, HTTPS 요청에는 HTTPS로 프록시에 연결하라고 HTTPX에 지시하는 것입니다.

하지만 위의 에러가 발생한다면 프록시가 HTTPS를 통한 연결을 지원하지 않을 가능성이 큽니다. 걱정하지 마세요. [흔히 겪는 문제](advanced/proxies.md#http-proxies)입니다.

HTTPS 프록시의 스킴을 `https://...` 대신 `http://...`로 변경하세요:

```python
mounts = {
  "http://": httpx.HTTPTransport(proxy="http://myproxy.org"),
  "https://": httpx.HTTPTransport(proxy="http://myproxy.org"),
}
```

다음과 같이 단순화할 수 있습니다:

```python
proxy = "http://myproxy.org"
with httpx.Client(proxy=proxy) as client:
  ...
```

자세한 내용은 [프록시: FORWARD와 TUNNEL 비교](advanced/proxies.md#forward-vs-tunnel)를 참조하세요.

---

### HTTPS 프록시로 요청을 보낼 때 에러 발생

**설명**: 프록시가 HTTPS를 통한 연결을 _지원하는데도_ 다음과 같은 에러가 표시됩니다...

```console
httpx.ProxyError: [SSL: PRE_MAC_LENGTH_TOO_LONG] invalid alert (_ssl.c:1091)
```

**유사 이슈**: [encode/httpx#1424](https://github.com/encode/httpx/issues/1424).

**해결책**: HTTPX는 현재 HTTPS 프록시를 제대로 지원하지 않습니다. 이 기능에 관심이 있다면 [encode/httpx#1434](https://github.com/encode/httpx/issues/1434)를 확인하고 도움을 주는 것을 고려해 주세요.
