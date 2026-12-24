<!-- 원문: https://docs.aiohttp.org/en/stable/web_lowlevel.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저수준 서버

이 주제에서는 [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 기반의 *저수준* API를 설명합니다.

## 개요

사용자에게 [서버](web.md#aiohttp-web)에서 소개한 애플리케이션, 라우터, 미들웨어, 시그널 같은 고수준 개념이 필요 없을 때도 있습니다.

필요한 것은 요청을 받아 응답 객체를 반환하는 비동기 콜러블을 지원하는 것뿐입니다.

이를 위해 [`aiohttp.web.Server`](web_reference.md#aiohttp.web.Server "aiohttp.web.Server") 클래스가 도입되었습니다. 이 클래스는 [`asyncio.loop.create_server()`](../python/library/asyncio-eventloop.md#asyncio.loop.create_server "(in Python v3.15)")의 *프로토콜 팩토리* 역할을 하며, 데이터 스트림을 *웹 핸들러*에 이어 주고 결과를 돌려보냅니다.

저수준 *웹 핸들러*는 [`BaseRequest`](web_reference.md#aiohttp.web.BaseRequest "aiohttp.web.BaseRequest") 매개변수 하나를 받아 다음 동작 중 하나를 수행해야 합니다:

> 1. HTTP 본문 전체를 메모리에 담은 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")를 반환합니다.
> 2. [`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")를 만들고, [`StreamResponse.prepare()`](web_reference.md#aiohttp.web.StreamResponse.prepare "aiohttp.web.StreamResponse.prepare") 호출로 헤더를 보내고, [`StreamResponse.write()`](web_reference.md#aiohttp.web.StreamResponse.write "aiohttp.web.StreamResponse.write")로 데이터 조각을 보낸 다음, 완료된 응답을 반환합니다.
> 3. [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")에서 파생된 예외를 발생시킵니다([예외](web_quickstart.md#aiohttp-web-exceptions) 절 참고).
>
>    [`HTTPException`](web_reference.md#aiohttp.web.HTTPException "aiohttp.web.HTTPException")에서 파생되지 않은 다른 모든 예외는 *500 Internal Server Error* 응답이 됩니다.
> 4. [`WebSocketResponse`](web_reference.md#aiohttp.web.WebSocketResponse "aiohttp.web.WebSocketResponse")를 사용해 웹소켓 연결을 시작하고 처리합니다([웹소켓(WebSocket)](web_quickstart.md#aiohttp-web-websockets) 참고).

## 기본적인 저수준 서버 실행하기

다음 코드는 아주 간단한 사용 예를 보여 줍니다:

```python
import asyncio
from aiohttp import web

async def handler(request):
    return web.Response(text="OK")

async def main():
    server = web.Server(handler)
    runner = web.ServerRunner(server)
    await runner.setup()
    site = web.TCPSite(runner, 'localhost', 8080)
    await site.start()

    print("======= Serving on http://127.0.0.1:8080/ ======")

    # pause here for very long time by serving HTTP requests and
    # waiting for keyboard interruption
    await asyncio.sleep(100*3600)

asyncio.run(main())
```

이 코드에는 BODY에 `"OK"`를 담은 일반 [`Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")를 반환하는 `handler`가 있습니다.

이 *handler*는 `server`(*프로토콜 팩토리* 역할을 하는 [`Server`](web_reference.md#aiohttp.web.Server "aiohttp.web.Server"))가 처리합니다. 네트워크 통신은 `http://127.0.0.1:8080/`을 제공하도록 [러너 API](web_reference.md#aiohttp-web-app-runners-reference)가 만듭니다.

핸들러는 `GET`, `POST`, 웹소켓 등 모든 *경로*의 모든 요청을 처리해야 합니다.

이 예제는 아주 기본적이어서 항상 `200 OK` 응답을 반환합니다. 실제 코드는 보통 훨씬 더 복잡합니다.
