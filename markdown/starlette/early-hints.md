<!-- 원문: https://starlette.dev/early-hints/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 ASGI [`http.response.early_hint`](https://asgi.readthedocs.io/en/latest/extensions.html#early-hints)
확장을 통해 [HTTP 103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103)를
지원합니다. Early Hints를 사용하면 엔드포인트가 최종 응답을 준비하는 동안 클라이언트가 리소스 로딩을 시작할 수 있습니다.

### `Request.send_early_hints`

최종 응답 전에 하나 이상의 `Link` 헤더 값을 보내는 데 사용합니다. ASGI 서버가 Early Hints를
지원하지 않으면 이 메서드는 아무 일도 하지 않습니다.

시그니처: `send_early_hints(link, *additional_links)`

* `link` - [RFC 8288](https://www.rfc-editor.org/rfc/rfc8288.html) `Link` 헤더 값.
* `additional_links` - 추가 `Link` 헤더 값.

```python
from __future__ import annotations

import anyio

from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import HTMLResponse, Response
from starlette.routing import Route


async def homepage(request: Request) -> HTMLResponse:
    await request.send_early_hints(
        "</static/style.css>; rel=preload; as=style",
        "</static/app.js>; rel=modulepreload",
    )

    await anyio.sleep(1)
    return HTMLResponse("""
        <!doctype html>
        <html lang="en">
            <head>
                <title>Early Hints</title>
                <link rel="stylesheet" href="/static/style.css">
                <script type="module" src="/static/app.js"></script>
            </head>
            <body><h1>Hello!</h1></body>
        </html>
    """)


async def stylesheet(request: Request) -> Response:
    return Response("body { font-family: sans-serif; }", media_type="text/css")


async def javascript(request: Request) -> Response:
    return Response(
        'document.querySelector("h1").textContent = "Hello from Starlette!";',
        media_type="text/javascript",
    )


app = Starlette(
    routes=[
        Route("/", endpoint=homepage),
        Route("/static/style.css", endpoint=stylesheet),
        Route("/static/app.js", endpoint=javascript),
    ]
)
```

1초간의 sleep은 데이터베이스 쿼리와 같은 느린 작업을 흉내 냅니다. 이 작업 전에 힌트를 보내므로
클라이언트는 기다리는 동안 스타일시트와 스크립트를 불러올 수 있습니다. 이 예제는 두 자산을 모두 라우트로
제공하므로 별도의 정적 파일을 만들 필요가 없습니다.

Early Hints를 클라이언트로 보내는 것은 ASGI 서버의 책임입니다. 예를 들어 Hypercorn은 HTTP/2와 HTTP/3에서
이 확장을 지원합니다. 브라우저는 Early Hints를 무시할 수 있으므로, 최종 응답에서도 여전히 리소스를
참조해야 합니다.
