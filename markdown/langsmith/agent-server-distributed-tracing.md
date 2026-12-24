<!-- 원문: https://docs.langchain.com/langsmith/agent-server-distributed-tracing | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server의 분산 트레이싱

RemoteGraph나 SDK를 사용해 다른 서비스에서 배포된 Agent Server를 호출할 때 트레이스를 하나로 통합합니다.

다른 서비스에서 배포된 [Agent Server](agent-server.md)를 호출할 때 트레이스 컨텍스트를 전파하면 전체 요청이 LangSmith에서 하나의 통합된 트레이스로 나타납니다. 여기에는 HTTP 헤더로 컨텍스트를 전파하는 LangSmith의 [분산 트레이싱](distributed-tracing.md) 기능을 사용합니다.

## 작동 방식

분산 트레이싱은 컨텍스트 전파 헤더를 사용해 여러 서비스의 실행을 연결합니다.

1. **클라이언트**가 현재 실행에서 트레이스 컨텍스트를 추론해 HTTP 헤더로 보냅니다.
2. **서버**가 헤더를 읽어 `langsmith-trace`와 `langsmith-project` configurable 값으로 실행의 config와 메타데이터에 추가합니다. 에이전트가 사용될 때 이 값으로 해당 실행의 트레이싱 컨텍스트를 설정할지는 직접 선택할 수 있습니다.

사용되는 헤더는 다음과 같습니다.

- `langsmith-trace`: 트레이스의 점 구분 순서(dotted order)를 담습니다.
- `baggage`: LangSmith 프로젝트와 그 밖의 선택적 태그 및 메타데이터를 지정합니다.

분산 트레이싱을 사용하려면 클라이언트와 서버 양쪽에서 모두 사용하도록 설정해야 합니다.

## 서버 구성하기

분산 트레이스 컨텍스트를 받으려면 그래프가 config에서 트레이스 헤더를 읽어 트레이싱 컨텍스트를 설정해야 합니다. 헤더는 `configurable` 필드를 통해 `langsmith-trace`와 `langsmith-project`로 전달됩니다.

!!! warning

    분산 트레이싱 헤더(`langsmith-trace`, `baggage`)는 신뢰할 수 있는 트레이싱 컨텍스트로 처리됩니다. 신뢰할 수 있는 내부 서비스가 호출하는 배포에서만 들어오는 트레이스 컨텍스트를 적용하도록 서버를 구성하세요. Agent Server가 신뢰할 수 없는 제삼자나 공개 인터넷에서 직접 요청을 받는다면 이 헤더를 트레이싱 컨텍스트로 전파하지 말고 게이트웨이나 프록시에서 제거하세요. 외부 호출자가 보낸 `baggage`를 신뢰하면 그 호출자가 실행이 기록되는 방식에 영향을 줄 수 있습니다.

```python
import contextlib
import langsmith as ls
from langgraph.graph import StateGraph, MessagesState

# Define your graph
builder = StateGraph(MessagesState)
# ... add nodes and edges ...
my_graph = builder.compile()

@contextlib.contextmanager
async def graph(config):
    configurable = config.get("configurable", {})
    parent_trace = configurable.get("langsmith-trace")
    parent_project = configurable.get("langsmith-project")
    # If you want to also include metadata and tags from the client
    metadata = configurable.get("langsmith-metadata")
    tags = configurable.get("langsmith-tags")
    with ls.tracing_context(parent=parent_trace, project_name=parent_project, metadata=metadata, tags=tags):
        yield my_graph
```

이 `graph` 함수를 `langgraph.json`에서 내보냅니다.

```json
{
  "graphs": {
    "agent": "./src/agent.py:graph"
  }
}
```

## 클라이언트에서 연결하기

=== "RemoteGraph"

    [`RemoteGraph`](https://reference.langchain.com/python/langgraph/pregel/remote/RemoteGraph)를 초기화할 때 `distributed_tracing=True`를 설정합니다. 그러면 모든 요청에 트레이스 헤더가 자동으로 전파됩니다.

    ```python
    from langgraph.graph import StateGraph
    from langgraph.pregel.remote import RemoteGraph

    remote_graph = RemoteGraph(
        "agent",
        url="<DEPLOYMENT_URL>",
        distributed_tracing=True,  # Enable trace propagation
    )

    def subgraph_node(query: str):
        # Trace context is automatically propagated
        return remote_graph.invoke({
            "messages": [{"role": "user", "content": query}]
        })['messages'][-1]['content']

    # The RemoteGraph is called in the context of some on going work.
    # This could be a parent LangGraph agent, code traced with `@ls.traceable`,
    # or any other instrumented code.
    graph = (
            StateGraph(str)
                .add_node(subgraph_node)
                .add_edge("__start__", "subgraph_node")
                .compile()
    )
    # The remote graph's execution will appear as a child of this trace
    result = graph.invoke("What's the weather in SF?")
    ```

=== "SDK"

    [LangGraph SDK](reference.md)를 직접 사용한다면 `run_tree.to_headers()`로 트레이스 헤더를 수동으로 전파합니다.

    ```python
    from langgraph_sdk import get_client
    import langsmith as ls

    client = get_client(url="<DEPLOYMENT_URL>")

    with ls.trace("call_remote_agent", inputs={"query": query}) as rt:
        headers = rt.to_headers()
        async for chunk in client.runs.stream(
            thread_id=None,
            assistant_id="agent",
            input={"messages": [{"role": "user", "content": query}]},
            stream_mode="values",
            headers=headers,  # Pass trace headers
        ):
            pass
        return chunk

    result = await call_remote_agent("What's the weather in SF?")
    ```

## 관련 문서

- [분산 트레이싱](distributed-tracing.md): 분산 트레이싱의 일반적인 개념과 패턴
- [RemoteGraph](use-remote-graph.md): RemoteGraph로 배포와 상호작용하는 전체 안내
