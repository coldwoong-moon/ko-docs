<!-- 원문: https://www.python-httpx.org/http2/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# HTTP/2

HTTP/2는 HTTP 프로토콜의 주요한 새 버전으로, 훨씬 더 효율적인 전송을
제공하며 성능상의 이점을 얻을 가능성이 있습니다. HTTP/2는 요청이나 응답의
핵심 의미를 바꾸지 않지만, 데이터가 서버와 오가는 방식을
변경합니다.

HTTP/1.1이 사용하는 텍스트 형식과 달리 HTTP/2는 바이너리 형식입니다.
바이너리 형식은 완전한 요청 및 응답 다중화와 HTTP 헤더의 효율적인
압축을 제공합니다. 스트림 다중화란, HTTP/1.1에서는 동시 요청마다
하나의 TCP 스트림이 필요한 반면 HTTP/2에서는 단일 TCP 스트림이
여러 동시 요청을 처리할 수 있다는 의미입니다.

HTTP/2는 응답 우선순위 지정과 서버 푸시 같은 기능도
지원합니다.

HTTP/2에 대한 포괄적인 안내서로는 "[http2 explained](https://http2-explained.haxx.se/)"를 살펴보세요.

## HTTP/2 활성화하기

`httpx` 클라이언트를 사용할 때 HTTP/2 지원은 기본적으로 활성화되어 있지 않습니다.
HTTP/1.1은 성숙하고 충분히 검증된 전송 계층이며, 현시점에서는 HTTP/1.1
구현이 더 견고한 선택지라고 볼 수 있기 때문입니다.
향후 버전의 `httpx`에서는 HTTP/2 지원을 기본적으로 활성화할 수도 있습니다.

동시성이 높은 요청을 보내고 있다면 HTTP/2 지원을 시도해 보는 것을
고려할 수 있습니다. 먼저 선택 사항인 HTTP/2 의존성을
설치해야 합니다...

```shell
$ pip install httpx[http2]
```

그런 다음 HTTP/2 지원을 활성화하여 클라이언트를 인스턴스화합니다:

```python
client = httpx.AsyncClient(http2=True)
...
```

클라이언트를 컨텍스트 관리자로 인스턴스화하여 모든 HTTP 연결의
스코프가 잘 지정되고, 컨텍스트 블록이 종료되면 닫히도록
보장할 수도 있습니다.

```python
async with httpx.AsyncClient(http2=True) as client:
    ...
```

HTTP/2 지원은 `Client`와 `AsyncClient` 모두에서 사용할 수 있지만,
많은 동시 요청을 보내는 경우에는 일반적으로 비동기 컨텍스트에서
더 유용합니다.

## HTTP 버전 확인하기

클라이언트에서 HTTP/2 지원을 활성화한다고 해서 *반드시* 요청과 응답이
HTTP/2로 전송되는 것은 아닙니다. 클라이언트와 서버 *모두*
HTTP/2를 지원해야 하기 때문입니다. HTTP/1.1만 지원하는 서버에
연결하면 클라이언트는 대신 표준 HTTP/1.1 연결을 사용합니다.

응답의 `.http_version` 프로퍼티를 확인하면 어떤 버전의 HTTP 프로토콜이
사용되었는지 알 수 있습니다.

```python
client = httpx.AsyncClient(http2=True)
response = await client.get(...)
print(response.http_version)  # "HTTP/1.0", "HTTP/1.1", or "HTTP/2".
```
