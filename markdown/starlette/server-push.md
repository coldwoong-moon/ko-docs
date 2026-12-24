<!-- 원문: https://starlette.dev/server-push/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette은 HTTP/2 및 HTTP/3 서버 푸시를 지원하므로, 리소스를 클라이언트로
푸시하여 페이지 로딩 시간을 단축할 수 있습니다.

### `Request.send_push_promise`

리소스에 대한 서버 푸시를 시작하는 데 사용합니다. 서버 푸시를 사용할 수 없으면
이 메서드는 아무 일도 하지 않습니다.

시그니처: `send_push_promise(path)`

* `path` - 리소스의 경로를 나타내는 문자열.

```python
from starlette.applications import Starlette
from starlette.responses import HTMLResponse
from starlette.routing import Route, Mount
from starlette.staticfiles import StaticFiles


async def homepage(request):
    """
    Homepage which uses server push to deliver the stylesheet.
    """
    await request.send_push_promise("/static/style.css")
    return HTMLResponse(
        '<html><head><link rel="stylesheet" href="/static/style.css"/></head></html>'
    )

routes = [
    Route("/", endpoint=homepage),
    Mount("/static", StaticFiles(directory="static"), name="static")
]

app = Starlette(routes=routes)
```
