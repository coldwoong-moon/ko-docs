<!-- 원문: https://uvicorn.dev/concepts/lifespan/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Uvicorn은 ASGI 서버이므로 [ASGI lifespan 프로토콜](https://asgi.readthedocs.io/en/latest/specs/lifespan.html)을 지원합니다. 이를 통해 애플리케이션의 **시작**과 **종료** 이벤트를 실행할 수 있습니다.

lifespan 프로토콜은 데이터베이스 연결, 캐시, 다른 서비스처럼 애플리케이션의 수명 내내 사용할 수 있어야 하는 리소스를 초기화하는 데 유용합니다.

lifespan은 **애플리케이션 인스턴스마다 한 번만** 실행된다는 점을 기억하세요. 워커가 여럿이면 각 워커가 lifespan을 독립적으로 실행합니다.

## Lifespan 아키텍처

lifespan 프로토콜은 메인 애플리케이션과 나란히 형제 태스크로 실행되어 둘이 동시에 실행될 수 있습니다.

Uvicorn이 lifespan 태스크와 메인 애플리케이션 태스크를 어떻게 처리하는지 봅시다:

```mermaid
sequenceDiagram
    participant Server as Uvicorn Server
    participant LifespanTask as Lifespan Task
    participant AppTask as Application Task
    participant UserApp as User Application

    Note over Server: ✅ Server starts

    Server->>+LifespanTask: spawn_task(lifespan_handler)

    LifespanTask->>UserApp: {"type": "lifespan.startup"}

    Note over UserApp: Initialize databases, caches, etc.

    UserApp-->>LifespanTask: {"type": "lifespan.startup.complete"}
    LifespanTask->>Server: ✅ Startup complete

    Server->>+AppTask: spawn_task(application_handler)
    Note over AppTask: ✅ Ready for requests

    rect rgb(240, 248, 255)
        Note over LifespanTask, AppTask: Both tasks running concurrently

        par Lifespan maintains state
            LifespanTask->>LifespanTask: Keep lifespan connection alive
        and Application serves requests
            AppTask->>UserApp: HTTP/WebSocket requests
            UserApp-->>AppTask: Responses
        end
    end

    Note over Server: Shutdown signal received

    Server->>AppTask: Stop accepting new connections
    AppTask->>AppTask: Complete pending requests

    LifespanTask->>UserApp: {"type": "lifespan.shutdown"}

    Note over UserApp: Cleanup databases, caches, etc.

    UserApp-->>LifespanTask: {"type": "lifespan.shutdown.complete"}

    LifespanTask->>-Server: Lifespan task complete
    AppTask->>-Server: Application task complete

    Note over Server: ✅ Server stopped
```

lifespan 태스크를 형제 태스크로 실행하는 것은 의도적인 설계 결정입니다. 애플리케이션 태스크를 생성하는 부모 태스크로 구현할 수도 있었습니다. 이 결정에 따라, lifespan 태스크에서 [`ContextVar`][contextvars.ContextVar]를 만들면 애플리케이션 태스크에서는 사용할 수 없습니다.

## 사용법

lifespan 프로토콜을 구현하는 최소한의 (하지만 완전한) ASGI 애플리케이션 예를 봅시다:

```python title="ASGI application with lifespan" hl_lines="3-11"
async def app(scope, receive, send):
    if scope['type'] == 'lifespan':
        while True:
            message = await receive()
            if message['type'] == 'lifespan.startup':
                print("Application is starting up...")
                await send({'type': 'lifespan.startup.complete'})
            elif message['type'] == 'lifespan.shutdown':
                print("Application is shutting down...")
                await send({'type': 'lifespan.shutdown.complete'})
                return
    elif scope['type'] == 'http':
        await send({
            'type': 'http.response.start',
            'status': 200,
            'headers': [(b'content-type', b'text/plain')],
        })
        await send({'type': 'http.response.body', 'body': b'Hello, World!'})
    else:
        raise RuntimeError("This server doesn't support WebSocket.")
```

위 애플리케이션은 `uvicorn main:app`으로 실행할 수 있습니다. 그러면 애플리케이션이 시작될 때 print 문의 출력을 볼 수 있습니다. HTTP 요청을 보내 볼 수도 있으며, "Hello, World!"로 응답합니다. 서버를 중지하면(`CTRL + C`) `"Application is shutting down..."`을 출력합니다.

## Lifespan 비활성화하기

lifespan 프로토콜을 비활성화하고 싶다면 Uvicorn을 실행할 때 `lifespan` 옵션을 `off`로 설정하면 됩니다:

```bash
uvicorn main:app --lifespan off
```

기본적으로 Uvicorn은 애플리케이션이 지원하면 lifespan 프로토콜을 자동으로 활성화합니다.

[contextvars.ContextVar]: https://docs.python.org/3/library/contextvars.html#contextvars.ContextVar
