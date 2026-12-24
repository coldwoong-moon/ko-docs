<!-- 원문: https://docs.langchain.com/langsmith/human-in-the-loop-time-travel | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버 API로 시간 여행 사용하기

LangGraph는 이전 체크포인트에서 실행을 재개하는 [**시간 여행(time travel)**](https://docs.langchain.com/oss/python/langgraph/use-time-travel) 기능을 제공합니다. 같은 상태를 다시 재생할 수도 있고, 상태를 수정해 다른 가능성을 탐색할 수도 있습니다. 어떤 경우든 과거 실행을 재개하면 이력에 새 포크가 만들어집니다.

LangSmith Agent Server API 로(LangGraph SDK를 통해) 시간 여행을 하려면 다음과 같이 합니다.

1. **그래프 실행**: [LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)의 [client.runs.wait](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.RunsClient.wait) 또는 [client.runs.stream](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.RunsClient.stream) API를 사용해 초기 입력으로 그래프를 실행합니다.
2. **기존 스레드에서 체크포인트 식별**: [client.threads.get_history](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/get_history) 메서드로 특정 `thread_id`의 실행 이력을 가져와 원하는 `checkpoint_id`를 찾습니다.
    또는 실행을 멈추고 싶은 노드 앞에 [중단점](https://docs.langchain.com/oss/python/langgraph/interrupts)을 설정합니다. 그러면 그 중단점까지 기록된 가장 최근 체크포인트를 찾을 수 있습니다.
3. **(선택) 그래프 상태 수정**: [client.threads.update_state](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/update_state) 메서드로 해당 체크포인트의 그래프 상태를 수정하고 바뀐 상태에서 실행을 재개합니다.
4. **체크포인트에서 실행 재개**: [client.runs.wait](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.RunsClient.wait) 또는 [client.runs.stream](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.RunsClient.stream) API를 입력 `None`과 해당 `thread_id` 및 `checkpoint_id`로 호출합니다.

## 워크플로에서 시간 여행 사용하기

??? note "예제 그래프"

    ```python
    from typing_extensions import TypedDict, NotRequired
    from langgraph.graph import StateGraph, START, END
    from langchain.chat_models import init_chat_model
    from langgraph.checkpoint.memory import InMemorySaver

    class State(TypedDict):
        topic: NotRequired[str]
        joke: NotRequired[str]

    model = init_chat_model(
        "claude-sonnet-4-6",
        temperature=0,
    )

    def generate_topic(state: State):
        """LLM call to generate a topic for the joke"""
        msg = model.invoke("Give me a funny topic for a joke")
        return {"topic": msg.content}

    def write_joke(state: State):
        """LLM call to write a joke based on the topic"""
        msg = model.invoke(f"Write a short joke about {state['topic']}")
        return {"joke": msg.content}

    # Build workflow
    builder = StateGraph(State)

    # Add nodes
    builder.add_node("generate_topic", generate_topic)
    builder.add_node("write_joke", write_joke)

    # Add edges to connect nodes
    builder.add_edge(START, "generate_topic")
    builder.add_edge("generate_topic", "write_joke")

    # Compile
    graph = builder.compile()
    ```

### 1. 그래프 실행

=== "Python"

    ```python
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>)

    # Using the graph deployed with the name "agent"
    assistant_id = "agent"

    # create a thread
    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    # Run the graph
    result = await client.runs.wait(
        thread_id,
        assistant_id,
        input={}
    )
    ```

=== "cURL"

    스레드를 만듭니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads \
    --header 'Content-Type: application/json' \
    --data '{}'
    ```

    그래프를 실행합니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {}
    }"
    ```

### 2. 체크포인트 식별

=== "Python"

    ```python
    # The states are returned in reverse chronological order.
    states = await client.threads.get_history(thread_id)
    selected_state = states[1]
    print(selected_state)
    ```

=== "cURL"

    ```bash
    curl --request GET \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/history \
    --header 'Content-Type: application/json'
    ```

<a id="optional"></a>

### 3. 상태 업데이트

[`update_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.update_state)는 새 체크포인트를 만듭니다. 새 체크포인트는 같은 스레드에 연결되지만 체크포인트 ID는 새로 부여됩니다.

=== "Python"

    ```python title="{}" hl_lines="4"
    new_config = await client.threads.update_state(
        thread_id,
        {"topic": "chickens"},
        checkpoint_id=selected_state["checkpoint_id"]
    )
    print(new_config)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/state \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"checkpoint_id\": <CHECKPOINT_ID>,
      \"values\": {\"topic\": \"chickens\"}
    }"
    ```

### 4. 체크포인트에서 실행 재개

=== "Python"

    ```python title="{}" hl_lines="4 5"
    await client.runs.wait(
        thread_id,
        assistant_id,
        input=None,
        checkpoint_id=new_config["checkpoint_id"]
    )
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"checkpoint_id\": <CHECKPOINT_ID>
    }"
    ```

## 더 알아보기

* [**LangGraph 시간 여행 안내**](https://docs.langchain.com/oss/python/langgraph/use-time-travel): LangGraph에서 시간 여행을 사용하는 방법을 더 알아봅니다.
