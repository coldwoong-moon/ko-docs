<!-- 원문: https://docs.langchain.com/langsmith/distributed-tracing | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 분산 추적 구현하기

때로는 여러 서비스에 걸친 요청을 추적해야 합니다.

LangSmith는 분산 추적을 기본으로 지원하며, 컨텍스트 전파 헤더(`langsmith-trace`와 메타데이터/태그를 위한 선택적 `baggage`)를 사용해 서비스 전반에서 한 트레이스 안의 실행을 연결합니다.

클라이언트-서버 구성 예:

* 트레이스가 클라이언트에서 시작됩니다
* 서버에서 이어집니다

!!! warning

    **신뢰할 수 있는 서비스의 분산 추적 헤더만 받으세요.** `langsmith-trace`와 `baggage` 헤더는 신뢰할 수 있는 추적 컨텍스트로 사용됩니다. 신뢰할 수 없는 제3자나 공용 인터넷에서 직접 요청을 받는 서비스에는 `TracingMiddleware`를 추가하지 마세요(또는 들어오는 요청 헤더를 추적 `parent`로 전달하지 마세요). 분산 추적은 내부의 서비스 간 호출로 한정하고, 게이트웨이나 프록시에서 신뢰할 수 없는 인바운드 요청의 이 헤더를 제거하세요. 외부 호출자의 `baggage`를 신뢰하면 외부 호출자가 실행이 기록되는 방식에 영향을 줄 수 있습니다.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 서비스 전반의 요청을 추적하도록 도와줍니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## Python의 분산 추적

```python
# client.py
from langsmith.run_helpers import get_current_run_tree, traceable
import httpx

@traceable
async def my_client_function():
    headers = {}
    async with httpx.AsyncClient(base_url="...") as client:
        if run_tree := get_current_run_tree():
            # add langsmith-id to headers
            headers.update(run_tree.to_headers())
        return await client.post("/my-route", headers=headers)
```

그러면 서버(또는 다른 서비스)가 헤더를 적절히 처리해 트레이스를 이어 갈 수 있습니다. asgi 앱인 Starlette이나 FastAPI를 사용한다면 LangSmith의 `TracingMiddleware`로 분산 트레이스를 연결할 수 있습니다.

!!! info

    `TracingMiddleware` 클래스는 `langsmith==0.1.133`에서 추가되었습니다.

FastAPI를 사용하는 예제:

```python
from langsmith import traceable
from langsmith.middleware import TracingMiddleware
from fastapi import FastAPI, Request

app = FastAPI()  # Or Flask, Django, or any other framework
app.add_middleware(TracingMiddleware)

@traceable
async def some_function():
    ...

@app.post("/my-route")
async def fake_route(request: Request):
    return await some_function()
```

또는 Starlette에서:

```python
from starlette.applications import Starlette
from starlette.middleware import Middleware
from langsmith.middleware import TracingMiddleware

routes = ...
middleware = [
    Middleware(TracingMiddleware),
]
app = Starlette(..., middleware=middleware)
```

다른 서버 프레임워크를 사용한다면 `langsmith_extra`로 헤더를 전달해 언제든지 분산 트레이스를 "받을" 수 있습니다.

```python
# server.py
import langsmith as ls
from fastapi import FastAPI, Request

@ls.traceable
async def my_application():
    ...

app = FastAPI()  # Or Flask, Django, or any other framework

@app.post("/my-route")
async def fake_route(request: Request):
    # request.headers:  {"langsmith-trace": "..."}
    # as well as optional metadata/tags in `baggage`
    with ls.tracing_context(parent=request.headers):
        return await my_application()
```

위 예제는 `tracing_context` 컨텍스트 관리자를 사용합니다. `@traceable`로 감싼 메서드의 `langsmith_extra` 매개변수에 부모 실행 컨텍스트를 직접 지정할 수도 있습니다.

```python
# ... same as above

@app.post("/my-route")
async def fake_route(request: Request):
    # request.headers:  {"langsmith-trace": "..."}
    my_application(langsmith_extra={"parent": request.headers})
```

## TypeScript의 분산 추적

!!! note

    TypeScript의 분산 추적에는 `langsmith>=0.1.31`이 필요합니다

먼저 클라이언트에서 현재 실행 트리를 얻어 `langsmith-trace`와 `baggage` 헤더 값으로 변환하고, 이를 서버로 전달합니다.

```typescript
// client.mts
import { getCurrentRunTree, traceable } from "langsmith/traceable";

const client = traceable(
    async () => {
        const runTree = getCurrentRunTree();
        return await fetch("...", {
            method: "POST",
            headers: runTree.toHeaders(),
        }).then((a) => a.text());
    },
    { name: "client" }
);

await client();
```

그런 다음 서버는 헤더를 다시 실행 트리로 변환하고 이를 사용해 추적을 이어 갑니다.

새로 만든 실행 트리를 추적 가능한 함수에 전달하려면 `withRunTree` 헬퍼를 사용할 수 있습니다. 이 헬퍼는 추적 가능한 호출 안에서 실행 트리가 전파되도록 보장합니다.

=== "Express.JS"

    ```typescript
    // server.mts
    import { RunTree } from "langsmith";
    import { traceable, withRunTree } from "langsmith/traceable";
    import express from "express";
    import bodyParser from "body-parser";

        const server = traceable(
            (text: string) => `Hello from the server! Received "${text}"`,
            { name: "server" }
        );

        const app = express();
        app.use(bodyParser.text());

    app.post("/", async (req, res) => {
        const runTree = RunTree.fromHeaders(req.headers);
        const result = await withRunTree(runTree, () => server(req.body));
        res.send(result);
    });
    ```

=== "Hono"

    ```typescript
    // server.mts
    import { RunTree } from "langsmith";
    import { traceable, withRunTree } from "langsmith/traceable";
    import { Hono } from "hono";

        const server = traceable(
            (text: string) => `Hello from the server! Received "${text}"`,
            { name: "server" }
        );

        const app = new Hono();

    app.post("/", async (c) => {
        const body = await c.req.text();
        const runTree = RunTree.fromHeaders(c.req.raw.headers);
        const result = await withRunTree(runTree, () => server(body));
        return c.body(result);
    });
    ```
