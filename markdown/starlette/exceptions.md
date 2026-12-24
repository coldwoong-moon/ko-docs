<!-- 원문: https://starlette.dev/exceptions/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에서는 사용자 정의 예외 핸들러를 설치하여, 오류나 처리된 예외가
발생했을 때 응답을 반환하는 방식을 다룰 수 있습니다.

```python
from starlette.applications import Starlette
from starlette.exceptions import HTTPException
from starlette.requests import Request
from starlette.responses import HTMLResponse


HTML_404_PAGE = ...
HTML_500_PAGE = ...


async def not_found(request: Request, exc: HTTPException):
    return HTMLResponse(content=HTML_404_PAGE, status_code=exc.status_code)

async def server_error(request: Request, exc: HTTPException):
    return HTMLResponse(content=HTML_500_PAGE, status_code=exc.status_code)


exception_handlers = {
    404: not_found,
    500: server_error
}

app = Starlette(routes=routes, exception_handlers=exception_handlers)
```

`debug`가 활성화된 상태에서 오류가 발생하면, Starlette은 설치된 500 핸들러를
사용하는 대신 트레이스백 응답을 보냅니다.

```python
app = Starlette(debug=True, routes=routes, exception_handlers=exception_handlers)
```

특정 상태 코드에 대한 핸들러를 등록하는 것 외에도, 예외 클래스에 대한
핸들러를 등록할 수 있습니다.

특히 내장 `HTTPException` 클래스가 처리되는 방식을 재정의하고 싶을 수
있습니다. 예를 들어 JSON 형식의 응답을 사용하려면 다음과 같이 합니다.

```python
async def http_exception(request: Request, exc: HTTPException):
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)

exception_handlers = {
    HTTPException: http_exception
}
```

`HTTPException`에는 `headers` 인수도 있습니다. 이를 통해 헤더를 응답 클래스로
전파할 수 있습니다.

```python
async def http_exception(request: Request, exc: HTTPException):
    return JSONResponse(
        {"detail": exc.detail},
        status_code=exc.status_code,
        headers=exc.headers
    )
```

`WebSocketException`이 처리되는 방식도 재정의하고 싶을 수 있습니다.

```python
async def websocket_exception(websocket: WebSocket, exc: WebSocketException):
    await websocket.close(code=1008)

exception_handlers = {
    WebSocketException: websocket_exception
}
```

## 오류와 처리된 예외

처리된 예외와 오류를 구분하는 것이 중요합니다.

처리된 예외는 오류 상황을 나타내지 않습니다. 처리된 예외는 적절한 HTTP 응답으로 변환된 다음
표준 미들웨어 스택을 통해 전송됩니다. 기본적으로 모든 처리된 예외를 관리하는 데
`HTTPException` 클래스가 사용됩니다.

오류는 애플리케이션 안에서 발생하는 그 밖의 모든 예외입니다. 이러한 경우는
예외로서 전체 미들웨어 스택을 거슬러 올라가야 합니다. 오류를 로깅하는
미들웨어는 예외가 서버까지 전달되도록 반드시 예외를 다시
발생시켜야 합니다.

실제로 사용되는 오류 핸들러는 `exception_handler[500]` 또는 `exception_handler[Exception]`입니다.
`500`과 `Exception` 두 키를 모두 사용할 수 있습니다. 아래를 참고하세요.

```python
async def handle_error(request: Request, exc: HTTPException):
    # Perform some logic
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)

exception_handlers = {
    Exception: handle_error  # or "500: handle_error"
}
```

[`BackgroundTask`](background.md)가 예외를 발생시키면 `handle_error` 함수가 처리하지만, 그 시점에는 이미
응답이 전송되었다는 점에 유의해야 합니다. 다시 말해 `handle_error`가 만든 응답은 버려집니다.
응답이 전송되기 전에 오류가 발생하면 응답 객체를 사용합니다. 위 예제에서는 반환된
`JSONResponse`가 이에 해당합니다.

이 동작을 올바르게 처리하기 위해 `Starlette` 애플리케이션의 미들웨어 스택은
다음과 같이 구성됩니다.

* `ServerErrorMiddleware` - 서버 오류가 발생하면 500 응답을 반환합니다.
* 설치된 미들웨어
* `ExceptionMiddleware` - 처리된 예외를 다루고 응답을 반환합니다.
* 라우터
* 엔드포인트

## HTTPException

`HTTPException` 클래스는 모든 처리된 예외에 사용할 수 있는 기본 클래스를 제공합니다.
`ExceptionMiddleware` 구현은 기본적으로 모든 `HTTPException`에 대해 일반 텍스트 HTTP 응답을 반환합니다.

* `HTTPException(status_code, detail=None, headers=None)`

`detail`을 제공하지 않으면 기본적으로 상태 코드의 표준 문구가 사용됩니다. 표준 문구가 없으면
빈 문자열이 기본값이 됩니다.

`HTTPException`은 라우팅이나 엔드포인트 안에서만 발생시켜야 합니다.
미들웨어 클래스는 대신 적절한 응답을 직접 반환해야 합니다.

웹소켓 엔드포인트에서 `HTTPException`을 사용할 수 있습니다. `websocket.accept()` 전에 발생하면
연결은 웹소켓 연결로 업그레이드되지 않고 적절한 HTTP 응답이 반환됩니다.

```python
from starlette.applications import Starlette
from starlette.exceptions import HTTPException
from starlette.routing import WebSocketRoute
from starlette.websockets import WebSocket


async def websocket_endpoint(websocket: WebSocket):
    raise HTTPException(status_code=400, detail="Bad request")


app = Starlette(routes=[WebSocketRoute("/ws", websocket_endpoint)])
```

## WebSocketException

`WebSocketException` 클래스를 사용해 웹소켓 엔드포인트 안에서 오류를 발생시킬 수 있습니다.

* `WebSocketException(code, reason=None)`

[명세](https://tools.ietf.org/html/rfc6455#section-7.4.1)에 유효한 것으로 정의된 모든 코드를 설정할 수 있습니다.
