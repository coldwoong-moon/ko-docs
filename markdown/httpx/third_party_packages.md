<!-- 원문: https://www.python-httpx.org/third_party_packages/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 서드 파티 패키지

HTTPX의 사용이 늘어나면서 HTTPX와 통합되거나 HTTPX에 의존하는 도구와 라이브러리를 만드는 개발자 커뮤니티도 커지고 있습니다. 그중 일부를 소개합니다.

<!-- NOTE: Entries are alphabetised. -->

## 플러그인

### Hishel

[GitHub](https://github.com/karpetrosyan/hishel) - [문서](https://hishel.com/)

HTTPX와 HTTP Core를 위한 우아한 HTTP 캐시 구현.

### HTTPX-Auth

[GitHub](https://github.com/Colin-b/httpx_auth) - [문서](https://colin-b.github.io/httpx_auth/)

HTTPX의 [인증 매개변수](advanced/authentication.md#customizing-authentication)와 함께 사용할 인증 클래스를 제공합니다.

### httpx-caching

[Github](https://github.com/johtso/httpx-caching)

이 패키지는 HTTPX에 캐싱 기능을 추가합니다

### httpx-secure

[GitHub](https://github.com/Zaczero/httpx-secure)

DNS 캐싱과 사용자 정의 검증을 지원하는, httpx에 바로 적용할 수 있는 SSRF 방어.

### httpx-socks

[GitHub](https://github.com/romis2012/httpx-socks)

httpx용 프록시(HTTP, SOCKS) 트랜스포트.

### httpx-sse

[GitHub](https://github.com/florimondmanca/httpx-sse)

HTTPX로 Server-Sent Events(SSE)를 소비할 수 있게 합니다.

### httpx-retries

[GitHub](https://github.com/will-ockmore/httpx-retries) - [문서](https://will-ockmore.github.io/httpx-retries/)

HTTPX를 위한 재시도 계층.

### httpx-ws

[GitHub](https://github.com/frankie567/httpx-ws) - [문서](https://frankie567.github.io/httpx-ws/)

HTTPX를 위한 WebSocket 지원.

### pytest-HTTPX

[GitHub](https://github.com/Colin-b/pytest_httpx) - [문서](https://colin-b.github.io/pytest_httpx/)

테스트 케이스 안에서 HTTPX를 모킹하는 [pytest](https://docs.pytest.org/en/latest/) 픽스처를 제공합니다.

### RESPX

[GitHub](https://github.com/lundberg/respx) - [문서](https://lundberg.github.io/respx/)

HTTPX를 모킹하기 위한 유틸리티.

### rpc.py

[Github](https://github.com/abersheeran/rpc.py) - [문서](https://github.com/abersheeran/rpc.py#rpcpy)

ASGI/WSGI 기반의 빠르고 강력한 RPC 프레임워크. RPC 서비스의 클라이언트로 HTTPX를 사용합니다.

## HTTPX를 지원하는 라이브러리

### Authlib

[GitHub](https://github.com/lepture/authlib) - [문서](https://docs.authlib.org/en/latest/)

OAuth 및 OpenID Connect 클라이언트와 서버를 구축하기 위한 Python 라이브러리. [OAuth HTTPX 클라이언트](https://docs.authlib.org/en/latest/client/httpx.html)를 포함합니다.

### Gidgethub

[GitHub](https://github.com/brettcannon/gidgethub) - [문서](https://gidgethub.readthedocs.io/en/latest/index.html)

비동기 GitHub API 라이브러리. [HTTPX 지원](https://gidgethub.readthedocs.io/en/latest/httpx.html)을 포함합니다.

### httpdbg

[GitHub](https://github.com/cle-b/httpdbg) - [문서](https://httpdbg.readthedocs.io/)

Python 개발자가 Python 프로그램의 HTTP(S) 클라이언트 요청을 쉽게 디버그할 수 있게 해 주는 도구.

### VCR.py

[GitHub](https://github.com/kevin1024/vcrpy) - [문서](https://vcrpy.readthedocs.io/)

요청을 기록하고 재생합니다.

## Gist

### urllib3-transport

[GitHub](https://gist.github.com/florimondmanca/d56764d78d748eb9f73165da388e546e)

이 공개 gist는 충분히 검증된 [`urllib3`](https://urllib3.readthedocs.io) 라이브러리 위에 구현한 [사용자 정의 트랜스포트](advanced/transports.md#custom-transports)의 예제 구현을 제공합니다.
