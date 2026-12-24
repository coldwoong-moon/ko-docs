<!-- 원문: https://docs.langchain.com/langsmith/add-human-in-the-loop | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버 API를 사용한 휴먼 인 더 루프

에이전트나 워크플로의 도구 호출을 검토하고, 편집하고, 승인하려면 LangGraph의 [휴먼 인 더 루프](https://docs.langchain.com/oss/python/langgraph/interrupts) 기능을 사용하세요.

## 동적 인터럽트

=== "Python"

    ```python title="{}" hl_lines="2 34"
    from langgraph_sdk import get_client
    from langgraph_sdk.schema import Command
    client = get_client(url=<DEPLOYMENT_URL>)

    # Using the graph deployed with the name "agent"
    assistant_id = "agent"

    # create a thread
    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    # Run the graph until the interrupt is hit.
    result = await client.runs.wait(
        thread_id,
        assistant_id,
        input={"some_text": "original text"}   # (1)!
    )

    print(result['__interrupt__']) # (2)!
    # > [
    # >     {
    # >         'value': {'text_to_revise': 'original text'},
    # >         'resumable': True,
    # >         'ns': ['human_node:fc722478-2f21-0578-c572-d9fc4dd07c3b'],
    # >         'when': 'during'
    # >     }
    # > ]

    # Resume the graph
    print(await client.runs.wait(
        thread_id,
        assistant_id,
        command=Command(resume="Edited text")   # (3)!
    ))
    # > {'some_text': 'Edited text'}
    ```

    1. 그래프를 초기 상태로 호출합니다.
    2. 그래프가 인터럽트에 도달하면 페이로드와 메타데이터가 있는 인터럽트 객체를 반환합니다.

        3. `Command(resume=...)`로 그래프를 재개해 사람의 입력을 주입하고 실행을 계속합니다.

=== "cURL"

    스레드를 만듭니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads \
    --header 'Content-Type: application/json' \
    --data '{}'
    ```

    인터럽트에 도달할 때까지 그래프를 실행합니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"some_text\": \"original text\"}
    }"
    ```

    그래프를 재개합니다.

    ```bash
    curl --request POST \
     --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
     --header 'Content-Type: application/json' \
     --data "{
       \"assistant_id\": \"agent\",
       \"command\": {
         \"resume\": \"Edited text\"
       }
     }"
    ```

??? note "확장 예제: `interrupt` 사용하기"

    Agent Server에서 실행할 수 있는 예제 그래프입니다.
    자세한 내용은 [LangSmith 빠른 시작](deployment-quickstart.md)을 참고하세요.

    ```python title="{}" hl_lines="7 13"
    from typing import TypedDict

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.constants import START
    from langgraph.graph import StateGraph
    from langgraph.types import interrupt, Command

    class State(TypedDict):
        some_text: str

    def human_node(state: State):
        value = interrupt( # (1)!
            {
                "text_to_revise": state["some_text"] # (2)!
            }
        )
        return {
            "some_text": value # (3)!
        }

    # Build the graph
    graph_builder = StateGraph(State)
    graph_builder.add_node("human_node", human_node)
    graph_builder.add_edge(START, "human_node")

    graph = graph_builder.compile()
    ```

    1. `interrupt(...)`는 `human_node`에서 실행을 일시 중지하고 주어진 페이로드를 사람에게 표시합니다.
    2. JSON으로 직렬화할 수 있는 모든 값을 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 함수에 전달할 수 있습니다. 여기서는 수정할 텍스트가 담긴 dict입니다.
    3. 재개되면 `interrupt(...)`의 반환값은 사람이 제공한 입력이며, 이 값으로 상태를 업데이트합니다.

    Agent Server가 실행 중이면
    [LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)로 상호작용할 수 있습니다

    === "Python"

        ```python title="{}" hl_lines="2 34"
        from langgraph_sdk import get_client
        from langgraph_sdk.schema import Command
        client = get_client(url=<DEPLOYMENT_URL>)

        # Using the graph deployed with the name "agent"
        assistant_id = "agent"

        # create a thread
        thread = await client.threads.create()
        thread_id = thread["thread_id"]

        # Run the graph until the interrupt is hit.
        result = await client.runs.wait(
            thread_id,
            assistant_id,
            input={"some_text": "original text"}   # (1)!
        )

        print(result['__interrupt__']) # (2)!
        # > [
        # >     {
        # >         'value': {'text_to_revise': 'original text'},
        # >         'resumable': True,
        # >         'ns': ['human_node:fc722478-2f21-0578-c572-d9fc4dd07c3b'],
        # >         'when': 'during'
        # >     }
        # > ]

        # Resume the graph
        print(await client.runs.wait(
            thread_id,
            assistant_id,
            command=Command(resume="Edited text")   # (3)!
        ))
        # > {'some_text': 'Edited text'}
        ```

        1. 그래프를 초기 상태로 호출합니다.
        2. 그래프가 인터럽트에 도달하면 페이로드와 메타데이터가 있는 인터럽트 객체를 반환합니다.

            3. `Command(resume=...)`로 그래프를 재개해 사람의 입력을 주입하고 실행을 계속합니다.

    === "cURL"

        스레드를 만듭니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
        ```

        인터럽트에 도달할 때까지 그래프를 실행합니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
        --header 'Content-Type: application/json' \
        --data "{
          \"assistant_id\": \"agent\",
          \"input\": {\"some_text\": \"original text\"}
        }"
        ```

        그래프를 재개합니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
        --header 'Content-Type: application/json' \
        --data "{
          \"assistant_id\": \"agent\",
          \"command\": {
            \"resume\": \"Edited text\"
          }
        }"
        ```

## 정적 인터럽트

정적 인터럽트(정적 중단점이라고도 함)는 노드가 실행되기 전이나 후에 트리거됩니다.

!!! warning

    정적 인터럽트는 휴먼 인 더 루프 워크플로에 권장하지 **않습니다**. 디버깅과 테스트에 사용하는 것이 가장 좋습니다.

컴파일할 때 `interrupt_before`와 `interrupt_after`를 지정해 정적 인터럽트를 설정할 수 있습니다.

```python title="{}" hl_lines="1 2 3"
graph = graph_builder.compile( # (1)!
    interrupt_before=["node_a"], # (2)!
    interrupt_after=["node_b", "node_c"], # (3)!
)
```

1. 중단점은 `compile` 시점에 설정됩니다.
2. `interrupt_before`는 노드가 실행되기 전에 실행을 일시 중지할 노드를 지정합니다.
3. `interrupt_after`는 노드가 실행된 뒤에 실행을 일시 중지할 노드를 지정합니다.

또는 런타임에 정적 인터럽트를 설정할 수 있습니다.

=== "Python"

    ```python title="{}" hl_lines="1 5 6"
    await client.runs.wait( # (1)!
        thread_id,
        assistant_id,
        inputs=inputs,
        interrupt_before=["node_a"], # (2)!
        interrupt_after=["node_b", "node_c"] # (3)!
    )
    ```

    1. `interrupt_before`와 `interrupt_after` 매개변수로 `client.runs.wait`를 호출합니다. 이는 런타임 설정이며 호출마다 바꿀 수 있습니다.
    2. `interrupt_before`는 노드가 실행되기 전에 실행을 일시 중지할 노드를 지정합니다.
    3. `interrupt_after`는 노드가 실행된 뒤에 실행을 일시 중지할 노드를 지정합니다.

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
        \"assistant_id\": \"agent\",
        \"interrupt_before\": [\"node_a\"],
        \"interrupt_after\": [\"node_b\", \"node_c\"],
        \"input\": <INPUT>
    }"
    ```

다음 예제는 정적 인터럽트를 추가하는 방법을 보여 줍니다.

=== "Python"

    ```python
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>)

    # Using the graph deployed with the name "agent"
    assistant_id = "agent"

    # create a thread
    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    # Run the graph until the breakpoint
    result = await client.runs.wait(
        thread_id,
        assistant_id,
        input=inputs   # (1)!
    )

    # Resume the graph
    await client.runs.wait(
        thread_id,
        assistant_id,
        input=None   # (2)!
    )
    ```

    1. 첫 번째 중단점에 도달할 때까지 그래프를 실행합니다.
    2. 입력으로 `None`을 전달해 그래프를 재개합니다. 그러면 다음 중단점에 도달할 때까지 그래프가 실행됩니다.

=== "cURL"

    스레드를 만듭니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads \
    --header 'Content-Type: application/json' \
    --data '{}'
    ```

    중단점까지 그래프를 실행합니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": <INPUT>
    }"
    ```

    그래프를 재개합니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\"
    }"
    ```

## 더 알아보기

* [휴먼 인 더 루프 개념 안내](https://docs.langchain.com/oss/python/langgraph/interrupts): LangGraph 휴먼 인 더 루프 기능에 대해 자세히 알아보세요.
* [일반적인 패턴](https://docs.langchain.com/oss/python/langgraph/interrupts#common-patterns): 작업 승인/거부, 사용자 입력 요청, 도구 호출 검토, 사람 입력 검증 같은 패턴을 구현하는 방법을 알아보세요.
* [MCP를 통한 휴먼 인 더 루프](https://docs.langchain.com/langsmith/server-mcp-elicitation): MCP 클라이언트에서 인터럽트에 응답합니다.
