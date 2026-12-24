<!-- 원문: https://docs.langchain.com/oss/python/langgraph/use-graph-api | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# Graph API 구축 체크리스트

Graph API로 만들면서 상태, 제어 흐름, Send, Command, 노드 옵션을 결정합니다.

이 안내서에서는 그래프를 만들 때 내려야 할 결정들을 차례로 살펴봅니다. 설치와 처음부터 끝까지의 에이전트 예제는 [LangGraph 빠른 시작](quickstart.md)을 참고하세요. 설계 안내는 [Graph API로 사고하기](thinking-in-graph-api.md)를, 개념은 [Graph API 개요](graph-api.md)를 참고하세요.

## 그래프 만들기

다음 결정을 순서대로 진행하세요. 각 단계에는 짧은 예제와 전체 레시피를 담은 방법 안내 링크가 있습니다.

1. **공유 상태 정의하기**

    노드들이 공유할 데이터와 업데이트를 병합하는 방법을 결정합니다.

    - 스키마를 고릅니다(`TypedDict`, 데이터클래스, TypeScript의 `StateSchema`).
    - 여러 노드가 쓰는 키에는 [리듀서](graph-api.md#reducers)를 추가합니다(예: 메시지 추가).
    - 그래프가 호출자에게 내부 채널을 숨겨야 하면 비공개 스키마나 입력/출력 스키마를 사용합니다.

    ```python
    import operator
    from typing import Annotated

    from typing_extensions import TypedDict

    class State(TypedDict):
        foo: int
        bar: Annotated[list[str], operator.add]
    ```

    여기서 `foo`는 덮어쓰고, `bar`는 `operator.add`로 추가합니다.

    스키마, 리듀서, 메시지, 비공개 상태는 [상태 정의와 업데이트](graph-api-state.md)를 참고하세요.

2. **제어 흐름 선택하기**

    노드 사이에서 작업이 어떻게 이동할지 결정합니다.

    - **순차 실행**: 정해진 순서의 고정된 단계.
    - **분기**: 조건부 에지가 상태를 보고 다음 노드를 고릅니다.
    - **병렬**: 여러 노드로 팬아웃한 다음 팬인합니다(리듀서를 함께 쓰는 경우가 많음).
    - **루프**: 종료 조건까지 반복하거나 [재귀 한도](graph-api.md#recursion-limit)로 실행을 제한합니다.

    다음 순차 그래프는 숫자가 짝수인지 확인한 다음 메시지를 만듭니다.

    ```python
    from typing_extensions import TypedDict

    from langgraph.graph import END, START, StateGraph

    class State(TypedDict):
        number: int
        is_even: bool
        message: str

    def check_even(state: State):
        return {"is_even": state["number"] % 2 == 0}

    def format_message(state: State):
        return {
            "message": (
                "The number is even." if state["is_even"] else "The number is odd."
            )
        }

    workflow = StateGraph(State)
    workflow.add_node("check_even", check_even)
    workflow.add_node("format_message", format_message)
    workflow.add_edge(START, "check_even")
    workflow.add_edge("check_even", "format_message")
    workflow.add_edge("format_message", END)
    graph = workflow.compile()

    graph.invoke({"number": 7})
    ```

    분기, 병렬 경로, 루프는 [순차 실행, 분기, 루프 만들기](graph-api-control-flow.md)를 참고하세요.

3. **Send나 Command가 필요한지 결정하기**

    대부분의 그래프에는 노드, 에지, 조건부 에지만 있으면 됩니다. 아래 경우에 해당하지 않으면 라우팅은 에지에 두세요. 패턴과 예제는 [Send와 Command 사용하기](graph-api-send-command.md)를 참고하세요.

    기본 모델로 충분하지 않을 때 추가 기능을 사용합니다.

    - 각기 다른 입력으로 항목마다 한 번씩 같은 노드를 실행해야 하고 항목 수를 런타임에만 알 수 있을 때(맵리듀스 / 오케스트레이터-워커) [`Send`](https://reference.langchain.com/python/langgraph/types/Send)를 사용합니다.
    - 한 단계에서 상태 업데이트와 다음 노드 선택을 모두 해야 하거나, [인터럽트](interrupts.md) 뒤에 재개하거나, 도구에서 상태를 업데이트할 때 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 사용합니다.

    ```python
    from typing import Literal

    from langgraph.types import Command, Send

    # Send: fan out one worker per item
    def continue_to_jokes(state: OverallState):
        return [Send("generate_joke", {"subject": s}) for s in state["subjects"]]

    # Command: update state and route in one return
    def my_node(state: State) -> Command[Literal["my_other_node"]]:
        return Command(
            update={"foo": "bar"},
            goto="my_other_node",
        )
    ```

4. **필요에 따라 노드 설정하기**

    신뢰성이나 비용이 중요하면 런타임 옵션을 추가합니다.

    - 불안정하거나 느린 단계를 위한 재시도와 타임아웃
    - 오류 핸들러와 그래프 전체 노드 기본값
    - 비용이 큰 반복 작업을 위한 캐싱
    - 상태에 속하지 않는 의존성을 위한 런타임 컨텍스트나 설정

    ```python
    from langgraph.types import RetryPolicy

    builder.add_node(
        "node_name",
        node_function,
        retry_policy=RetryPolicy(),
    )
    ```

    [노드 설정](graph-api-nodes.md)을 참고하세요.

5. **그래프 시각화하기**

    토폴로지를 검토하고 라우팅을 디버깅하기 위해 Mermaid나 PNG 다이어그램으로 렌더링합니다.

    ```python
    print(graph.get_graph().draw_mermaid())
    ```

    [그래프 시각화하기](graph-api-visualize.md)를 참고하세요.

## 다음 단계

- [Graph API로 사고하기](thinking-in-graph-api.md): 이메일 에이전트로 살펴보는 설계 안내
- [Graph API 개요](graph-api.md): 상태, 노드, 에지, `Send`, `Command`의 개념
- [상태 정의와 업데이트](graph-api-state.md)
- [순차 실행, 분기, 루프 만들기](graph-api-control-flow.md)
- [Send와 Command 사용하기](graph-api-send-command.md)
- [노드 설정](graph-api-nodes.md)
- [그래프 시각화하기](graph-api-visualize.md)
- [LangGraph 빠른 시작](quickstart.md): 처음부터 끝까지 만드는 계산기 에이전트
