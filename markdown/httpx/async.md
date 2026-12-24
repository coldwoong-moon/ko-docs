<!-- 원문: https://www.python-httpx.org/async/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 비동기 지원

HTTPX는 기본적으로 표준 동기 API를 제공하지만, 필요한 경우
비동기 클라이언트를 사용할 수 있는 선택지도 제공합니다.

비동기는 멀티스레딩보다 훨씬 효율적인 동시성 모델이며,
상당한 성능상의 이점을 제공하고 WebSocket처럼
오래 유지되는 네트워크 연결을 사용할 수 있게 해 줍니다.

비동기 웹 프레임워크로 작업하고 있다면 나가는 HTTP 요청을 보낼 때도
비동기 클라이언트를 사용하는 것이 좋습니다.

## 비동기 요청 보내기

비동기 요청을 보내려면 `AsyncClient`가 필요합니다.

```pycon
>>> async with httpx.AsyncClient() as client:
...     r = await client.get('https://www.example.com/')
...
>>> r
<Response [200 OK]>
```

!!! tip
    이 코드를 대화형으로 실행해 보려면 [IPython](https://ipython.readthedocs.io/en/stable/)이나 Python 3.9 이상에서 `python -m asyncio`를 사용하세요. 이들은 콘솔에서 `async`/`await` 표현식 실행을 지원합니다.

## API 차이점

비동기 클라이언트를 사용하는 경우 비동기 메서드를 사용하는
API가 몇 가지 있습니다.

### 요청 보내기

요청 메서드는 모두 비동기이므로, 다음 모두에 대해 `response = await client.get(...)` 스타일을 사용해야 합니다:

* `AsyncClient.get(url, ...)`
* `AsyncClient.options(url, ...)`
* `AsyncClient.head(url, ...)`
* `AsyncClient.post(url, ...)`
* `AsyncClient.put(url, ...)`
* `AsyncClient.patch(url, ...)`
* `AsyncClient.delete(url, ...)`
* `AsyncClient.request(method, url, ...)`
* `AsyncClient.send(request, ...)`

### 클라이언트 열기와 닫기

컨텍스트로 관리되는 클라이언트를 원하면 `async with httpx.AsyncClient()`를 사용합니다...

```python
async with httpx.AsyncClient() as client:
    ...
```

!!! warning
    커넥션 풀링의 이점을 최대한 얻으려면 여러 클라이언트 인스턴스를 만들지 않도록 하세요. 예를 들어 "핫 루프" 안에서 `async with`를 사용하는 경우가 이에 해당합니다. 스코프가 지정된 단일 클라이언트를 필요한 곳마다 전달하거나, 단일 전역 클라이언트 인스턴스를 두면 됩니다.

또는 클라이언트를 명시적으로 닫으려면 `await client.aclose()`를 사용합니다:

```python
client = httpx.AsyncClient()
...
await client.aclose()
```

### 스트리밍 응답

`AsyncClient.stream(method, url, ...)` 메서드는 비동기 컨텍스트 블록입니다.

```pycon
>>> client = httpx.AsyncClient()
>>> async with client.stream('GET', 'https://www.example.com/') as response:
...     async for chunk in response.aiter_bytes():
...         ...
```

비동기 응답 스트리밍 메서드는 다음과 같습니다:

* `Response.aread()` - 스트림 블록 안에서 응답을 조건부로 읽습니다.
* `Response.aiter_bytes()` - 응답 콘텐츠를 바이트열로 스트리밍합니다.
* `Response.aiter_text()` - 응답 콘텐츠를 텍스트로 스트리밍합니다.
* `Response.aiter_lines()` - 응답 콘텐츠를 텍스트 줄 단위로 스트리밍합니다.
* `Response.aiter_raw()` - 콘텐츠 디코딩을 적용하지 않고 원시 응답 바이트를 스트리밍합니다.
* `Response.aclose()` - 응답을 닫습니다. `.stream` 블록이 종료 시 응답을 자동으로 닫으므로 보통은 필요하지 않습니다.

컨텍스트 블록을 사용하기 어려운 상황에서는 `client.send(..., stream=True)`로 [`Request` 인스턴스](advanced/clients.md#request-instances)를 보내 "수동 모드"로 들어갈 수 있습니다.

[Starlette](https://www.starlette.io)을 사용하여 응답을 스트리밍 웹 엔드포인트로 전달하는 상황의 예제입니다:

```python
import httpx
from starlette.background import BackgroundTask
from starlette.responses import StreamingResponse

client = httpx.AsyncClient()

async def home(request):
    req = client.build_request("GET", "https://www.example.com/")
    r = await client.send(req, stream=True)
    return StreamingResponse(r.aiter_text(), background=BackgroundTask(r.aclose))
```

!!! warning
    이 "수동 스트리밍 모드"를 사용할 때는 `Response.aclose()`가 결국 호출되도록 보장하는 것이 개발자의 의무입니다. 그렇게 하지 않으면 연결이 열린 채로 남아, 이후 리소스 누수로 이어질 가능성이 큽니다.

### 스트리밍 요청

`AsyncClient` 인스턴스로 스트리밍 요청 본문을 보낼 때는 바이트 제너레이터 대신 비동기 바이트 제너레이터를 사용해야 합니다:

```python
async def upload_bytes():
    ...  # yield byte content

await client.post(url, content=upload_bytes())
```

### 명시적인 트랜스포트 인스턴스

트랜스포트 인스턴스를 직접 만들 때는 `httpx.AsyncHTTPTransport`를 사용해야 합니다.

예를 들면 다음과 같습니다:

```pycon
>>> import httpx
>>> transport = httpx.AsyncHTTPTransport(retries=1)
>>> async with httpx.AsyncClient(transport=transport) as client:
>>>     ...
```

## 지원되는 비동기 환경

HTTPX는 비동기 환경으로 `asyncio` 또는 `trio`를 지원합니다.

소켓 작업과 동시성 프리미티브의 백엔드로 둘 중 어느 것을
사용할지 자동으로 감지합니다.

### [AsyncIO](https://docs.python.org/3/library/asyncio.html)

AsyncIO는 async/await 구문으로 동시성 코드를 작성하기 위한
Python의 [내장 라이브러리](https://docs.python.org/3/library/asyncio.html)입니다.

```python
import asyncio
import httpx

async def main():
    async with httpx.AsyncClient() as client:
        response = await client.get('https://www.example.com/')
        print(response)

asyncio.run(main())
```

### [Trio](https://github.com/python-trio/trio)

Trio는 [구조적 동시성 원칙](https://en.wikipedia.org/wiki/Structured_concurrency)을 중심으로 설계된
[대안 비동기 라이브러리](https://trio.readthedocs.io/en/stable/)입니다.

```python
import httpx
import trio

async def main():
    async with httpx.AsyncClient() as client:
        response = await client.get('https://www.example.com/')
        print(response)

trio.run(main)
```

!!! important
    Trio 백엔드를 사용하려면 `trio` 패키지가 설치되어 있어야 합니다.


### [AnyIO](https://github.com/agronholm/anyio)

AnyIO는 `asyncio` 또는 `trio` 위에서 동작하는 [비동기 네트워킹 및 동시성 라이브러리](https://anyio.readthedocs.io/)입니다. 선택한 백엔드(기본값은 `asyncio`)의 네이티브 라이브러리와 잘 어우러집니다.

```python
import httpx
import anyio

async def main():
    async with httpx.AsyncClient() as client:
        response = await client.get('https://www.example.com/')
        print(response)

anyio.run(main, backend='trio')
```

## Python 웹 앱 호출하기

ASGI 애플리케이션을 직접 호출하는 방법에 대한 자세한 내용은 [`ASGITransport` 문서](advanced/transports.md#asgitransport)를 참조하세요.