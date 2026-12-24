<!-- 원문: https://docs.langchain.com/langsmith/use-remote-graph | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# RemoteGraph로 배포와 상호작용하는 방법

[`RemoteGraph`](https://reference.langchain.com/python/langgraph/pregel/remote/RemoteGraph)는 [배포](deploy-overview.md)를 마치 로컬 그래프처럼 다룰 수 있게 해 주는 클라이언트 측 인터페이스입니다. [`CompiledGraph`](https://docs.langchain.com/oss/python/langgraph/graph-api#compiling-your-graph)와 동등한 API를 제공하므로, 개발 환경과 프로덕션 환경에서 같은 메서드(`invoke()`, `stream()`, `get_state()` 등)를 사용할 수 있습니다. 이 페이지에서는 `RemoteGraph`를 초기화하고 상호작용하는 방법을 설명합니다.

`RemoteGraph`는 다음과 같은 경우에 유용합니다.

- 개발과 배포의 분리: `CompiledGraph`로 그래프를 로컬에서 만들고 테스트한 뒤 LangSmith에 배포하고, 같은 API 인터페이스로 작업하면서 프로덕션에서 [`RemoteGraph`를 사용해](#initialize-the-graph) 호출합니다.
- 스레드 수준 영속성: 스레드 ID를 사용해 여러 호출에 걸쳐 대화의 [상태를 영속화하고 가져옵니다](#persist-state-at-the-thread-level).
- 서브그래프 포함: `RemoteGraph`를 다른 그래프 안에 [서브그래프](#use-as-a-subgraph)로 포함해 다중 에이전트 워크플로를 위한 모듈식 그래프를 조합합니다.
- 재사용 가능한 워크플로: 배포된 그래프를 노드나 [도구](https://reference.langchain.com/python/langsmith/deployment/remote_graph/#langgraph.pregel.remote.RemoteGraph.as_tool)로 사용해 복잡한 로직을 재사용하고 노출합니다.

!!! warning

    **중요: 같은 배포를 호출하지 마세요**

    `RemoteGraph`는 다른 배포의 그래프를 호출하도록 설계되었습니다. 교착 상태와 리소스 고갈로 이어질 수 있으므로 `RemoteGraph`로 자기 자신이나 같은 배포의 다른 그래프를 호출하지 마세요. 대신 같은 배포 안의 그래프에는 로컬 그래프 조합이나 [서브그래프](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)를 사용하세요.

## 사전 준비 사항

`RemoteGraph`를 시작하기 전에 다음이 있는지 확인하세요.

- 그래프를 개발하고 관리하는 [LangSmith](observability.md)에 대한 접근 권한.
- 원격 상호작용을 위해 배포된 그래프를 호스팅하는, 실행 중인 [Agent Server](agent-server.md).

## 그래프 초기화하기

`RemoteGraph`를 초기화할 때는 항상 다음을 지정해야 합니다.

- `name`: 상호작용할 그래프의 이름 **또는** 어시스턴트 ID입니다. 그래프 이름을 지정하면 기본 어시스턴트가 사용됩니다. 어시스턴트 ID를 지정하면 그 어시스턴트가 사용됩니다. 그래프 이름은 배포의 `langgraph.json` 설정 파일에서 사용하는 이름과 같습니다.
- `api_key`: 유효한 [LangSmith API 키](create-account-api-key.md)입니다. 환경 변수(`LANGSMITH_API_KEY`)로 설정하거나 `api_key` 인수에 직접 전달할 수 있습니다. `LangGraphClient` / `SyncLangGraphClient`를 `api_key` 인수로 초기화했다면 `client` / `sync_client` 인수로 API 키를 제공할 수도 있습니다.

또한 다음 중 하나를 제공해야 합니다.

- [`url`](#use-a-url): 상호작용할 배포의 URL입니다. `url` 인수를 전달하면 제공된 URL, 헤더(제공한 경우), 기본 구성 값(예: 타임아웃)을 사용해 동기 클라이언트와 비동기 클라이언트가 모두 만들어집니다.
- [`client`](#use-a-client): 배포와 비동기로 상호작용하기 위한 `LangGraphClient` 인스턴스입니다(예: `.astream()`, `.ainvoke()`, `.aget_state()`, `.aupdate_state()` 사용).
- `sync_client`: 배포와 동기로 상호작용하기 위한 `SyncLangGraphClient` 인스턴스입니다(예: `.stream()`, `.invoke()`, `.get_state()`, `.update_state()` 사용).

!!! note

    `client`나 `sync_client`를 `url` 인수와 함께 전달하면 `url` 인수보다 우선합니다. `client` / `sync_client` / `url` 인수를 하나도 제공하지 않으면 런타임에 `RemoteGraph`에서 `ValueError`가 발생합니다.

### URL 사용하기

=== "Python"

    ```python
    from langgraph.pregel.remote import RemoteGraph

    url = "<DEPLOYMENT_URL>"

    # Using graph name (uses default assistant)
    graph_name = "agent"
    remote_graph = RemoteGraph(graph_name, url=url)

    # Using assistant ID
    assistant_id = "<ASSISTANT_ID>"
    remote_graph = RemoteGraph(assistant_id, url=url)
    ```

### 클라이언트 사용하기

=== "Python"

    ```python
    from langgraph_sdk import get_client, get_sync_client
    from langgraph.pregel.remote import RemoteGraph

    url = "<DEPLOYMENT_URL>"
    client = get_client(url=url)
    sync_client = get_sync_client(url=url)

    # Using graph name (uses default assistant)
    graph_name = "agent"
    remote_graph = RemoteGraph(graph_name, client=client, sync_client=sync_client)

    # Using assistant ID
    assistant_id = "<ASSISTANT_ID>"
    remote_graph = RemoteGraph(assistant_id, client=client, sync_client=sync_client)
    ```

## 그래프 호출하기

`RemoteGraph`는 `CompiledGraph`와 같은 Runnable 인터페이스를 구현하므로 컴파일된 그래프와 같은 방식으로 사용할 수 있습니다. `.invoke()`, `.stream()`, `.get_state()`, `.update_state()`를 포함한 표준 메서드 전체와 그 비동기 변형을 지원합니다.

### 비동기 방식

!!! note

    그래프를 비동기로 사용하려면 `RemoteGraph`를 초기화할 때 `url` 또는 `client`를 제공해야 합니다.

=== "Python"

    ```python
    # invoke the graph
    result = await remote_graph.ainvoke({
        "messages": [{"role": "user", "content": "what's the weather in sf"}]
    })

    # stream outputs from the graph
    async for chunk in remote_graph.astream({
        "messages": [{"role": "user", "content": "what's the weather in la"}]
    }):
        print(chunk)
    ```

### 동기 방식

!!! note

    그래프를 동기로 사용하려면 `RemoteGraph`를 초기화할 때 `url` 또는 `sync_client`를 제공해야 합니다.

=== "Python"

    ```python
    # invoke the graph
    result = remote_graph.invoke({
        "messages": [{"role": "user", "content": "what's the weather in sf"}]
    })

    # stream outputs from the graph
    for chunk in remote_graph.stream({
        "messages": [{"role": "user", "content": "what's the weather in la"}]
    }):
        print(chunk)
    ```

## 스레드 수준에서 상태 영속화하기

기본적으로 그래프 실행(예: `.invoke()`나 `.stream()`으로 한 호출)은 상태 비저장입니다. 즉, 실행 후 중간 체크포인트와 최종 상태가 영속화되지 않습니다.

휴먼 인 더 루프 워크플로를 지원하는 경우처럼 실행의 출력을 보존하려면 스레드를 만들고 `config` 인수로 그 ID를 전달하면 됩니다. 일반적인 컴파일된 그래프와 똑같이 동작합니다.

!!! note

    `RemoteGraph`는 config에서 `recursion_limit`, `tags`, `metadata`, `configurable`만 배포로 보내며, `configurable`의 `thread_id`를 실행의 스레드로 보냅니다. `run_id`와 `run_name`은 버리므로 사용자 지정 실행 ID나 실행 이름을 설정할 수 없습니다. 실행 ID는 Agent Server가 할당합니다.

=== "Python"

    ```python
    from langgraph_sdk import get_sync_client

    url = "<DEPLOYMENT_URL>"
    graph_name = "agent"
    sync_client = get_sync_client(url=url)
    remote_graph = RemoteGraph(graph_name, url=url)

    # create a thread (or use an existing thread instead)
    thread = sync_client.threads.create()

    # invoke the graph with the thread config
    config = {"configurable": {"thread_id": thread["thread_id"]}}
    result = remote_graph.invoke({
        "messages": [{"role": "user", "content": "what's the weather in sf"}]
    }, config=config)

    # verify that the state was persisted to the thread
    thread_state = remote_graph.get_state(config)
    print(thread_state)
    ```

## 서브그래프로 사용하기

!!! note

    `RemoteGraph` 서브그래프 노드가 있는 그래프에 `checkpointer`를 사용해야 한다면 스레드 ID로 UUID를 사용하세요.

그래프는 여러 `RemoteGraph` 인스턴스를 [*서브그래프*](https://docs.langchain.com/oss/python/langgraph/use-subgraphs) 노드로 호출할 수도 있습니다. 이를 통해 서로 다른 책임을 별도의 그래프로 나눈, 모듈식이고 확장 가능한 워크플로를 만들 수 있습니다.

`RemoteGraph`는 일반 `CompiledGraph`와 같은 인터페이스를 제공하므로 다른 그래프 안에서 서브그래프로 직접 사용할 수 있습니다. 예를 들면 다음과 같습니다.

=== "Python"

    ```python
    from langgraph_sdk import get_sync_client
    from langgraph.graph import StateGraph, MessagesState, START
    from typing import TypedDict

    url = "<DEPLOYMENT_URL>"
    graph_name = "agent"
    remote_graph = RemoteGraph(graph_name, url=url)

    # define parent graph
    builder = StateGraph(MessagesState)
    # add remote graph directly as a node
    builder.add_node("child", remote_graph)
    builder.add_edge(START, "child")
    graph = builder.compile()

    # invoke the parent graph
    result = graph.invoke({
        "messages": [{"role": "user", "content": "what's the weather in sf"}]
    })
    print(result)

    # stream outputs from both the parent graph and subgraph
    for chunk in graph.stream({
        "messages": [{"role": "user", "content": "what's the weather in sf"}]
    }, subgraphs=True):
        print(chunk)
    ```
