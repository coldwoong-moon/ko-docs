<!-- 원문: https://docs.langchain.com/oss/python/langgraph/interrupts | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 인터럽트

인터럽트(interrupt)를 사용하면 특정 지점에서 그래프 실행을 일시 정지하고 외부 입력을 기다렸다가 계속할 수 있습니다. 진행하려면 외부 입력이 필요한 휴먼 인 더 루프 패턴을 구현할 수 있습니다. 인터럽트가 발생하면 LangGraph는 [지속성](persistence.md) 계층으로 그래프 상태를 저장하고, 실행을 재개할 때까지 무기한 기다립니다.

인터럽트는 그래프 노드의 어느 지점에서든 `interrupt()` 함수를 호출하는 방식으로 작동합니다. 이 함수는 JSON으로 직렬화할 수 있는 모든 값을 받으며, 그 값은 호출자에게 전달됩니다. 계속할 준비가 되면 `Command`로 그래프를 다시 호출해 실행을 재개하고, 그 값이 노드 안의 `interrupt()` 호출의 반환값이 됩니다.

특정 노드의 앞이나 뒤에서 멈추는 정적 중단점과 달리 인터럽트는 **동적**입니다. 코드 어디에나 둘 수 있고 애플리케이션 로직에 따라 조건부로 사용할 수 있습니다.

- **체크포인트가 위치를 보존합니다:** 체크포인터가 정확한 그래프 상태를 기록하므로 오류 상태에서도 나중에 재개할 수 있습니다.
- **`thread_id`가 포인터입니다:** `config={"configurable": {"thread_id": ...}}`를 설정해 체크포인터에 어떤 상태를 불러올지 알려 줍니다.
- **인터럽트 페이로드는 `chunk["interrupts"]`로 전달됩니다:** `version="v2"`로 스트리밍하면 `interrupt()`에 전달한 값이 `values` 스트림 파트의 `interrupts` 필드에 나타나므로 그래프가 무엇을 기다리는지 알 수 있습니다.

선택한 `thread_id`는 사실상 영속적인 커서입니다. 재사용하면 같은 체크포인트에서 재개하고, 새 값을 사용하면 빈 상태의 완전히 새로운 스레드를 시작합니다.

## `interrupt`로 일시 정지하기

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 함수는 그래프 실행을 일시 정지하고 호출자에게 값을 반환합니다. 노드 안에서 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 LangGraph는 현재 그래프 상태를 저장하고 입력과 함께 실행을 재개할 때까지 기다립니다.

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 사용하려면 다음이 필요합니다.

1. 그래프 상태를 저장할 **체크포인터**(프로덕션에서는 영속 체크포인터를 사용하세요)
2. 런타임이 어떤 상태에서 재개할지 알 수 있도록 설정에 지정한 **스레드 ID**
3. 일시 정지하려는 곳에서의 `interrupt()` 호출(페이로드는 JSON으로 직렬화할 수 있어야 함)

```python
from langgraph.types import interrupt

def approval_node(state: State):
    # Pause and ask for approval
    approved = interrupt("Do you approve this action?")

    # When you resume, Command(resume=...) returns that value here
    return {"approved": approved}
```

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 다음 일이 일어납니다.

1. [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출한 정확한 지점에서 **그래프 실행이 중단됩니다**
2. 나중에 실행을 재개할 수 있도록 체크포인터로 **상태가 저장됩니다**. 프로덕션에서는 영속 체크포인터(예: 데이터베이스 기반)를 사용해야 합니다
3. **값이 반환됩니다**. `version="v2"`를 사용하면 `result.interrupts`로(기본 v1 호출 API에서는 `__interrupt__` 아래로) 호출자에게 전달됩니다. JSON으로 직렬화할 수 있는 모든 값(문자열, 객체, 배열 등)이 가능합니다

4. 응답과 함께 실행을 재개할 때까지 **그래프가 무기한 기다립니다**
5. 재개하면 **응답이 노드로 다시 전달되어** `interrupt()` 호출의 반환값이 됩니다

## 인터럽트 재개하기

인터럽트로 실행이 일시 정지된 뒤에는 재개 값을 담은 `Command`로 그래프를 다시 호출해 재개합니다. 재개 값은 `interrupt` 호출로 다시 전달되어, 노드가 외부 입력을 가지고 실행을 계속할 수 있습니다.

`version="v2"`에서 `graph.invoke(...)`는 [`GraphOutput`](https://reference.langchain.com/python/langgraph/types/GraphOutput)을 반환합니다. `interrupts` 필드에는 `interrupt()`에 전달한 페이로드가, `value` 필드에는 그래프 상태가 들어 있습니다.

```python
from langgraph.types import Command

# Initial run - hits the interrupt and pauses
# thread_id is the persistent pointer (stores a stable ID in production)
config = {"configurable": {"thread_id": "thread-1"}}
result = graph.invoke({"input": "data"}, config=config, version="v2")

# result is a GraphOutput with .value and .interrupts
# .interrupts contains the payloads passed to interrupt()
print(result.interrupts)
# > (Interrupt(value='Do you approve this action?'),)

# Resume with the human's response
# The resume payload becomes the return value of interrupt() inside the node
resumed = graph.invoke(Command(resume=True), config=config, version="v2")
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/e1f77a37-1042-40af-95df-74229da16161/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

!!! note

    `version="v2"`를 사용하지 않으면 `graph.invoke(...)`는 `result["__interrupt__"]` 아래에 인터럽트를 표시합니다.

**재개할 때의 핵심 사항은 다음과 같습니다.**

- 재개할 때는 인터럽트가 발생했을 때 사용한 것과 **같은 스레드 ID**를 사용해야 합니다
- `Command(resume=...)`에 전달한 값이 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출의 반환값이 됩니다
- 재개하면 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출한 노드가 처음부터 다시 시작하므로, [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 앞의 코드가 다시 실행됩니다
- JSON으로 직렬화할 수 있는 모든 값을 재개 값으로 전달할 수 있으며, 타입이 지정된 `response_schema`를 지정하면 검증을 거칩니다

!!! warning

    `Command(resume=...)`는 `invoke()`/`stream()`의 입력으로 쓰도록 만든 **유일한** `Command` 패턴입니다. 다른 `Command` 매개변수(`update`, `goto`, `graph`)는 [노드 함수에서 반환](graph-api.md#command)하기 위한 것입니다. 여러 턴의 대화를 이어 가려고 `Command(update=...)`를 입력으로 전달하지 마세요. 대신 일반 입력 딕셔너리를 전달하세요.

## 인터럽트 응답 스키마 정의하기

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)의 `response_schema` 인수는 그래프를 재개할 때 기대하는 입력을 기술합니다. 클라이언트는 이 스키마로 타입이 지정된 입력 양식을 렌더링할 수 있습니다.

!!! note

    인터럽트 응답 스키마에는 `langgraph>=1.2.12`가 필요합니다.

재개 값을 검증하려면 Pydantic 모델 클래스, `typing_extensions`의 `TypedDict`, 또는 데이터클래스를 전달합니다. LangGraph는 그 타입을 JSON 스키마로 변환해 인터럽트의 `value` 페이로드와 별도로 `Interrupt.response_schema`에 포함합니다. 이 스키마는 호출자에게 반환되는 인터럽트와 체크포인트 태스크의 인터럽트에서 확인할 수 있습니다.

이 예제는 LangGraph의 인터럽트 테스트에 있는 승인 스키마를 사용합니다.

```python
from typing import Any

from pydantic import BaseModel
from typing_extensions import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import START, StateGraph
from langgraph.types import Command, interrupt

class Decision(BaseModel):
    approved: bool
    note: str | None = None

class State(TypedDict):
    answer: Any

def node(state: State) -> State:
    answer = interrupt({"question": "approve?"}, response_schema=Decision)
    return {"answer": answer}

graph = (
    StateGraph(State)
    .add_node("node", node)
    .add_edge(START, "node")
    .compile(checkpointer=InMemorySaver())
)
config = {"configurable": {"thread_id": "1"}}

result = graph.invoke({"answer": None}, config)
pending = result["__interrupt__"][0]
assert pending.response_schema == Decision.model_json_schema()

result = graph.invoke(Command(resume={"approved": True}), config)
assert result["answer"] == Decision(approved=True)
```

타입이 지정된 스키마를 사용하면 `interrupt()`는 검증된 객체를 반환합니다. Pydantic 모델 인스턴스, `TypedDict`의 경우 딕셔너리, 또는 데이터클래스 인스턴스입니다. Pydantic의 검증 및 변환 규칙이 적용됩니다. 입력이 유효하지 않으면 `pydantic.ValidationError`가 발생하며, 같은 스레드 ID를 사용해 수정한 `Command(resume=...)`로 다시 시도할 수 있습니다.

JSON 스키마 딕셔너리를 `response_schema`로 전달할 수도 있습니다. LangGraph는 그 딕셔너리를 그대로 노출하지만 재개 값을 그에 대해 검증하지는 **않습니다**. `response_schema`를 생략하면 값은 `None`이고, 재개 값은 스키마 검증 없이 그대로 전달됩니다.

Studio는 인터럽트 응답 스키마를 JSON 편집기 대신 타입이 지정된 입력 필드로 렌더링합니다. 다음 Studio 컴포넌트 미리 보기는 승인, 메모, 숫자 금액 필드가 있는 예제 데이터를 사용합니다.

![승인 토글, 메모 필드, 125.50으로 설정된 숫자 금액이 있는 Studio 인터럽트 양식](../../langgraph/img/langgraph-interrupt-response-schema.png.webp)

## 흔한 패턴

인터럽트의 핵심은 실행을 일시 정지하고 외부 입력을 기다릴 수 있다는 점입니다. 다음과 같은 다양한 용도에 유용합니다.

- [승인 워크플로](#approve-or-reject): 중요한 작업(API 호출, 데이터베이스 변경, 금융 거래)을 실행하기 전에 일시 정지합니다
- [여러 인터럽트 처리하기](#handling-multiple-interrupts): 한 번의 호출로 여러 인터럽트를 재개할 때 인터럽트 ID와 재개 값을 짝지웁니다
- [검토와 수정](#review-and-edit-state): 계속하기 전에 사람이 LLM 출력이나 도구 호출을 검토하고 수정하게 합니다
- [도구 호출 중단하기](#interrupts-in-tools): 도구 호출을 실행하기 전에 일시 정지해 검토하고 수정합니다
- [사람의 입력 검증하기](#validating-human-input): 다음 단계로 진행하기 전에 일시 정지해 사람의 입력을 검증합니다

### 휴먼 인 더 루프(HITL) 인터럽트와 함께 스트리밍하기

휴먼 인 더 루프 워크플로가 있는 대화형 에이전트를 만들 때는, 실시간 피드백을 위해 메시지 청크를 스트리밍하면서 같은 루프에서 인터럽트를 처리할 수 있습니다. 실행이 일시 정지될 때까지 스트리밍하고, 사용자에게 물은 다음, 재개 `Command`로 다시 스트리밍합니다. 인터럽트 없이 실행이 끝날 때까지 반복합니다.

`"messages"`와 `"values"` 스트림 모드를 사용하고, 그래프에 서브그래프가 있으면 `subgraphs=True`를 함께 사용합니다.

```python
from langchain.messages import AIMessage
from langgraph.types import Command

stream_input: dict | Command = initial_input

while True:
    interrupts = ()
    for chunk in graph.stream(
        stream_input,
        config=config,
        stream_mode=["messages", "values"],
        subgraphs=True,
        version="v2",
    ):
        if chunk["type"] == "messages":
            message, _ = chunk["data"]
            if isinstance(message, AIMessage) and message.text:
                display_streaming_content(message.text)
        elif chunk["type"] == "values" and chunk["interrupts"]:
            interrupts = chunk["interrupts"]

    if not interrupts:
        break

    user_response = get_user_input(interrupts[0].value)
    stream_input = Command(resume=user_response)
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/d9c7132e-1b79-497a-a842-a8751821a24d/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

- **`version="v2"`**: 모든 청크는 `type`, `ns`, `data` 키가 있는 `StreamPart` 딕셔너리입니다. `"values"` 파트의 `chunk["interrupts"]`에는 대기 중인 인터럽트도 들어 있습니다.
- **`chunk["type"]`**: 타입 추론을 위해 스트림 모드(`"messages"`, `"values"` 등)로 타입을 좁힙니다
- **`chunk["ns"]`**: 출처 그래프를 식별합니다(루트는 빈 튜플, 서브그래프는 값이 채워짐)
- **`subgraphs=True`**: 중첩된 그래프의 메시지 청크도 스트리밍합니다. 서브그래프에서 발생한 인터럽트는 이 설정과 관계없이 루트 그래프의 파트에 도달합니다.
- **`Command(resume=...)`**: 사용자가 제공한 데이터로 그래프 실행을 재개합니다

### 여러 인터럽트 처리하기

병렬 분기가 동시에 중단되면(예: 각각 `interrupt()`를 호출하는 여러 노드로 팬아웃) 한 번의 호출로 여러 인터럽트를 재개해야 할 수 있습니다.
한 번의 호출로 여러 인터럽트를 재개할 때는 각 인터럽트 ID를 재개 값에 매핑하세요.
그러면 런타임에 각 응답이 올바른 인터럽트와 짝지어집니다.

```python
from typing import Annotated, TypedDict
import operator

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

class State(TypedDict):
    vals: Annotated[list[str], operator.add]

def node_a(state):
    answer = interrupt("question_a")
    return {"vals": [f"a:{answer}"]}

def node_b(state):
    answer = interrupt("question_b")
    return {"vals": [f"b:{answer}"]}

graph = (
    StateGraph(State)
    .add_node("a", node_a)
    .add_node("b", node_b)
    .add_edge(START, "a")
    .add_edge(START, "b")
    .add_edge("a", END)
    .add_edge("b", END)
    .compile(checkpointer=InMemorySaver())
)

config = {"configurable": {"thread_id": "1"}}

# Step 1: invoke with version="v2" to get typed GraphOutput
# Both parallel nodes hit interrupt() and pause
interrupted_result = graph.invoke({"vals": []}, config, version="v2")
print(interrupted_result.interrupts)
# > (Interrupt(value='question_a', id='...'), Interrupt(value='question_b', id='...'))

# Step 2: resume all pending interrupts at once
resume_map = {
    i.id: f"answer for {i.value}" for i in interrupted_result.interrupts
}
result = graph.invoke(Command(resume=resume_map), config, version="v2")

print("Final state:", result.value)
# Final state: {'vals': ['a:answer for question_a', 'b:answer for question_b']}
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/a5fcddff-2ff1-4c50-aa7f-aad857792f71/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

### 승인 또는 거부

인터럽트의 가장 흔한 용도 중 하나는 중요한 작업 전에 일시 정지하고 승인을 요청하는 것입니다. 예를 들어 API 호출, 데이터베이스 변경, 기타 중요한 결정을 사람이 승인하도록 요청할 수 있습니다.

```python
from typing import Literal
from langgraph.types import interrupt, Command

def approval_node(state: State) -> Command[Literal["proceed", "cancel"]]:
    # Pause execution. The payload shows up in result.interrupts (v2) or result["__interrupt__"] (v1)
    is_approved = interrupt({
        "question": "Do you want to proceed with this action?",
        "details": state["action_details"]
    })

    # Route based on the response
    if is_approved:
        return Command(goto="proceed")  # Runs after the resume payload is provided
    else:
        return Command(goto="cancel")
```

그래프를 재개할 때 승인하려면 `True`를, 거부하려면 `False`를 전달합니다.

```python
# To approve
graph.invoke(Command(resume=True), config=config, version="v2")

# To reject
graph.invoke(Command(resume=False), config=config, version="v2")
```

??? note "전체 예제"

    ```python
    from typing import Literal, Optional, TypedDict

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Command, interrupt

    class ApprovalState(TypedDict):
        action_details: str
        status: Optional[Literal["pending", "approved", "rejected"]]

    def approval_node(state: ApprovalState) -> Command[Literal["proceed", "cancel"]]:
        # Expose details so the caller can render them in a UI
        decision = interrupt(
            {
                "question": "Approve this action?",
                "details": state["action_details"],
            }
        )

        # Route to the appropriate node after resume
        return Command(goto="proceed" if decision else "cancel")

    def proceed_node(state: ApprovalState):
        return {"status": "approved"}

    def cancel_node(state: ApprovalState):
        return {"status": "rejected"}

    builder = StateGraph(ApprovalState)
    builder.add_node("approval", approval_node)
    builder.add_node("proceed", proceed_node)
    builder.add_node("cancel", cancel_node)
    builder.add_edge(START, "approval")
    builder.add_edge("proceed", END)
    builder.add_edge("cancel", END)

    # Use a more durable checkpointer in production
    checkpointer = InMemorySaver()
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "approval-123"}}
    initial = graph.invoke(
        {"action_details": "Transfer $500", "status": "pending"},
        config=config,
        version="v2",
    )
    print(initial.interrupts)  # -> (Interrupt(value={'question': ..., 'details': ...}),)

    # Resume with the decision; True routes to proceed, False to cancel
    resumed = graph.invoke(Command(resume=True), config=config, version="v2")
    print(resumed.value["status"])
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/7b654d4b-c773-4183-8b00-ca0457104e9f/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

### 상태 검토와 수정

계속하기 전에 사람이 그래프 상태의 일부를 검토하고 수정하게 하고 싶을 때가 있습니다. LLM의 오류를 바로잡거나, 빠진 정보를 추가하거나, 조정할 때 유용합니다.

```python
from langgraph.types import interrupt

def review_node(state: State):
    # Pause and show the current content for review (surfaces in result.interrupts with v2)
    edited_content = interrupt({
        "instruction": "Review and edit this content",
        "content": state["generated_text"]
    })

    # Update the state with the edited version
    return {"generated_text": edited_content}
```

재개할 때 수정된 내용을 제공합니다.

```python
graph.invoke(
    Command(resume="The edited and improved text"),  # Value becomes the return from interrupt()
    config=config,
    version="v2",
)
```

??? note "전체 예제"

    ```python
    from typing import TypedDict

    from langgraph.checkpoint.memory import MemorySaver
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Command, interrupt

    class ReviewState(TypedDict):
        generated_text: str

    def review_node(state: ReviewState):
        # Ask a reviewer to edit the generated content
        updated = interrupt(
            {
                "instruction": "Review and edit this content",
                "content": state["generated_text"],
            }
        )
        return {"generated_text": updated}

    builder = StateGraph(ReviewState)
    builder.add_node("review", review_node)
    builder.add_edge(START, "review")
    builder.add_edge("review", END)

    checkpointer = MemorySaver()
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "review-42"}}
    initial = graph.invoke({"generated_text": "Initial draft"}, config=config, version="v2")
    print(initial.interrupts)  # -> (Interrupt(value={'instruction': ..., 'content': ...}),)

    # Resume with the edited text from the reviewer
    final_state = graph.invoke(
        Command(resume="Improved draft after review"),
        config=config,
        version="v2",
    )
    print(final_state.value["generated_text"])  # -> "Improved draft after review"
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/d7dff951-4b3d-4945-ac71-61fa4b130f81/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

### 도구 안의 인터럽트

도구 함수 안에 직접 인터럽트를 둘 수도 있습니다. 그러면 도구가 호출될 때마다 도구 자체가 승인을 위해 일시 정지하고, 실행 전에 사람이 도구 호출을 검토하고 수정할 수 있습니다.

먼저 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 사용하는 도구를 정의합니다.

```python
from langchain.tools import tool
from langgraph.types import interrupt

@tool
def send_email(to: str, subject: str, body: str):
    """Send an email to a recipient."""

    # Pause before sending. The payload surfaces in result.interrupts (v2)
    response = interrupt({
        "action": "send_email",
        "to": to,
        "subject": subject,
        "body": body,
        "message": "Approve sending this email?"
    })

    if response.get("action") == "approve":
        # Resume value can override inputs before executing
        final_to = response.get("to", to)
        final_subject = response.get("subject", subject)
        final_body = response.get("body", body)
        return f"Email sent to {final_to} with subject '{final_subject}'"
    return "Email cancelled by user"
```

이 방식은 승인 로직을 도구 자체에 두어 그래프의 여러 부분에서 재사용하고 싶을 때 유용합니다. LLM은 도구를 자연스럽게 호출할 수 있고, 도구가 호출될 때마다 인터럽트가 실행을 일시 정지하므로 작업을 승인, 수정, 취소할 수 있습니다.

??? note "전체 예제"

    ```python
    import sqlite3
    import operator
    from typing import TypedDict, Annotated, Literal
    from langchain.tools import tool
    from langchain_anthropic import ChatAnthropic
    from langgraph.checkpoint.sqlite import SqliteSaver
    from langgraph.graph import StateGraph, START, END
    from langgraph.types import Command, interrupt
    from langchain.messages import AnyMessage, SystemMessage, ToolMessage

    class AgentState(TypedDict):
        messages: Annotated[list[AnyMessage], operator.add]

    @tool
    def send_email(to: str, subject: str, body: str):
        """Send an email to a recipient."""

        # Pause before sending. The payload surfaces in result.interrupts (v2)
        response = interrupt({
            "action": "send_email",
            "to": to,
            "subject": subject,
            "body": body,
            "message": "Approve sending this email?",
        })

        if response.get("action") == "approve":
            final_to = response.get("to", to)
            final_subject = response.get("subject", subject)
            final_body = response.get("body", body)

            # Actually send the email (your implementation here)
            print(f"[send_email] to={final_to} subject={final_subject} body={final_body}")
            return f"Email sent to {final_to}"

        return "Email cancelled by user"

    model = ChatAnthropic(model="claude-sonnet-4-6").bind_tools([send_email])
    tools_by_name = {"send_email": send_email}

    def agent_node(state: AgentState):
        # LLM may decide to call the tool; interrupt pauses before sending
        result = model.invoke(state["messages"])
        return {"messages": [result]}

    def tool_node(state: AgentState):
        """Performs the tool call"""
        result = []
        for tool_call in state["messages"][-1].tool_calls:
            tool = tools_by_name[tool_call["name"]]
            observation = tool.invoke(tool_call["args"])
            result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
        return {"messages": result}

    def should_continue(state: AgentState) -> Literal["tool_node", END]:
        """Decide if we should continue the loop or stop based upon whether the LLM made a tool call"""
        messages = state["messages"]
        last_message = messages[-1]

        if last_message.tool_calls:
            return "tool_node"
        return END

    builder = StateGraph(AgentState)
    builder.add_node("agent", agent_node)
    builder.add_node("tool_node", tool_node)

    builder.add_edge(START, "agent")
    builder.add_conditional_edges("agent", should_continue, ["tool_node", END])  # Routes to "tools" or END
    builder.add_edge("tool_node", "agent")  # Loop back after tools

    checkpointer = SqliteSaver(
        sqlite3.connect("tool-approval.db", check_same_thread=False)
    )
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "email-workflow"}}
    initial = graph.invoke(
        {
            "messages": [
                {"role": "user", "content": "Send an email to alice@example.com about the meeting"}
            ]
        },
        config=config,
        version="v2",
    )
    print(initial.interrupts)  # -> (Interrupt(value={'action': 'send_email', ...}),)

    # Resume with approval and optionally edited arguments
    resumed = graph.invoke(
        Command(resume={"action": "approve", "subject": "Updated subject"}),
        config=config,
        version="v2",
    )
    print(resumed.value["messages"][-1])  # -> Tool result returned by send_email
    ```

### 사람의 입력 검증하기

사람의 입력을 검증하고 값이 유효하지 않으면 다시 물어야 할 때가 있습니다. 권장하는 방법은 **노드 호출당 한 번** `interrupt()`를 호출하고, 오류 메시지를 상태에 저장한 채 노드에서 반환한 다음, 유효한 값이 제공될 때까지 **조건부 에지**로 노드에 되돌아오는 것입니다.

!!! warning

    **하나의 노드 안에서 `while True` + `interrupt()` 루프를 피하세요.** 노드는 재개할 때마다 처음부터 다시 실행되므로([인터럽트 규칙](#rules-of-interrupts) 참고), `interrupt()`를 여러 번 호출하는 루프는 재개할 때마다 이전 반복을 모두 재생합니다. 첫 번째 재개는 반복 1개를, 두 번째는 2개를 재생하는 식입니다.

올바른 패턴은 다음과 같습니다.

1. 다시 물을 질문을 상태에 저장합니다(예: `pending_question`).
2. 노드에서 상태의 현재 질문을 전달해 `interrupt()`를 **정확히 한 번** 호출합니다.
3. 답변이 유효하지 않으면 업데이트된 `pending_question`을 반환해 다음 호출에서 다시 묻게 합니다.
4. `add_conditional_edges`를 사용해 유효한 값을 얻을 때까지 노드로 다시 라우팅합니다.

```python
from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt

class FormState(TypedDict):
    age: int | None
    pending_question: str | None

def get_age_node(state: FormState):
    question = state.get("pending_question") or "What is your age?"
    answer = interrupt(question)  # called exactly once per invocation
    if isinstance(answer, int) and answer > 0:
        return {"age": answer, "pending_question": None}
    return {"pending_question": f"'{answer}' is not a valid age. Please enter a positive number."}

def route(state: FormState):
    return END if state.get("age") is not None else "collect_age"

builder = StateGraph(FormState)
builder.add_node("collect_age", get_age_node)
builder.add_edge(START, "collect_age")
builder.add_conditional_edges("collect_age", route)
```

이 예제에서 답변이 유효하지 않으면 노드는 업데이트된 질문을 반환합니다. 같은 그래프 실행 안에서 조건부 에지가 노드를 다시 호출하고, 이 새 호출이 `interrupt()`에서 일시 정지합니다. 이후 재개할 때도 노드는 처음부터 다시 시작하므로 `interrupt()` 앞의 코드가 다시 실행됩니다. [인터럽트 규칙](#rules-of-interrupts)을 참고하세요.

??? note "전체 예제"

    ```python
    from typing import TypedDict

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Command, interrupt

    class FormState(TypedDict):
        age: int | None
        pending_question: str | None

    def get_age_node(state: FormState):
        question = state.get("pending_question") or "What is your age?"
        answer = interrupt(question)  # called exactly once per node invocation
        print(f"I got {answer}")  # runs exactly once per resume
        if isinstance(answer, int) and answer > 0:
            return {"age": answer, "pending_question": None}
        return {"pending_question": f"'{answer}' is not a valid age. Please enter a positive number."}

    def route(state: FormState):
        # Loop back to collect_age until we have a valid age
        return END if state.get("age") is not None else "collect_age"

    builder = StateGraph(FormState)
    builder.add_node("collect_age", get_age_node)
    builder.add_edge(START, "collect_age")
    builder.add_conditional_edges("collect_age", route)

    checkpointer = InMemorySaver()
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "form-1"}}
    first = graph.invoke({"age": None, "pending_question": None}, config=config, version="v2")
    print(first.interrupts)  # -> (Interrupt(value='What is your age?', ...),)

    # Provide invalid data; the node re-prompts via the conditional edge
    retry = graph.invoke(Command(resume="thirty"), config=config, version="v2")
    print(retry.interrupts)  # -> (Interrupt(value="'thirty' is not a valid age...", ...),)

    # Provide valid data; route() returns END and the graph finishes
    final = graph.invoke(Command(resume=30), config=config, version="v2")
    print(final.value["age"])  # -> 30
    ```

## 인터럽트 규칙

노드 안에서 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 LangGraph는 런타임에 일시 정지를 알리는 예외를 발생시켜 실행을 중단합니다. 이 예외는 호출 스택을 타고 올라가 런타임이 잡으며, 런타임은 그래프에 현재 상태를 저장하고 외부 입력을 기다리라고 알립니다.

(요청한 입력을 제공한 뒤) 실행이 재개되면 런타임은 노드 전체를 처음부터 다시 시작합니다. [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출한 바로 그 줄에서 재개하지 않습니다. 즉 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 앞에서 실행된 코드가 다시 실행됩니다. 그래서 인터럽트가 기대대로 작동하게 하려면 지켜야 할 중요한 규칙이 몇 가지 있습니다.

### `interrupt` 호출을 try/except로 감싸지 않기

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)는 특별한 예외를 던져 호출 지점에서 실행을 일시 정지합니다. [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 try/except 블록으로 감싸면 이 예외를 잡게 되어 인터럽트가 그래프로 전달되지 않습니다.

* ✅ [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 오류가 나기 쉬운 코드와 분리하세요
* ✅ try/except 블록에서 구체적인 예외 타입을 사용하세요

=== "로직 분리"

    ```python
    def node_a(state: State):
        # ✅ Good: interrupting first, then handling
        # error conditions separately
        interrupt("What's your name?")
        try:
            fetch_data()  # This can fail
        except Exception as e:
            print(e)
        return state
    ```

=== "명시적 예외 처리"

    ```python
    def node_a(state: State):
        # ✅ Good: catching specific exception types
        # will not catch the interrupt exception
        try:
            name = interrupt("What's your name?")
            fetch_data()  # This can fail
        except NetworkException as e:
            print(e)
        return state
    ```

* 🔴 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 예외 타입 없는 try/except 블록으로 감싸지 마세요

```python
def node_a(state: State):
    # ❌ Bad: wrapping interrupt in bare try/except
    # will catch the interrupt exception
    try:
        interrupt("What's your name?")
    except Exception as e:
        print(e)
    return state
```

### 노드 안에서 `interrupt` 호출 순서를 바꾸지 않기

한 노드에서 여러 인터럽트를 사용하는 일은 흔하지만, 주의해서 다루지 않으면 예상하지 못한 동작으로 이어질 수 있습니다.

노드에 여러 인터럽트 호출이 있으면 LangGraph는 그 노드를 실행하는 태스크에 해당하는 재개 값 목록을 유지합니다. 실행이 재개될 때마다 노드의 처음부터 시작합니다. 인터럽트를 만날 때마다 LangGraph는 태스크의 재개 목록에 일치하는 값이 있는지 확인합니다. 일치 여부는 **엄격하게 인덱스 기준**이므로 노드 안에서 인터럽트 호출의 순서가 중요합니다.

* ✅ 노드를 실행할 때마다 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 일관되게 유지하세요

```python
def node_a(state: State):
    # ✅ Good: interrupt calls happen in the same order every time
    name = interrupt("What's your name?")
    age = interrupt("What's your age?")
    city = interrupt("What's your city?")

    return {
        "name": name,
        "age": age,
        "city": city
    }
```

* 🔴 노드 안에서 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 조건부로 건너뛰지 마세요
* 🔴 실행마다 결정적이지 않은 로직으로 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출을 반복하지 마세요. `while True` 검증 루프도 포함됩니다. 대신 조건부 에지를 사용하세요([사람의 입력 검증하기](#validating-human-input) 참고)

=== "인터럽트 건너뛰기"

    ```python
    def node_a(state: State):
        # ❌ Bad: conditionally skipping interrupts changes the order
        name = interrupt("What's your name?")

        # On first run, this might skip the interrupt
        # On resume, it might not skip it - causing index mismatch
        if state.get("needs_age"):
            age = interrupt("What's your age?")

        city = interrupt("What's your city?")

        return {"name": name, "city": city}
    ```

=== "인터럽트 반복"

    ```python
    def node_a(state: State):
        # ❌ Bad: looping based on non-deterministic data
        # The number of interrupts changes between executions
        results = []
        for item in state.get("dynamic_list", []):  # List might change between runs
            result = interrupt(f"Approve {item}?")
            results.append(result)

        return {"results": results}
    ```

### `interrupt` 호출에 복잡한 값을 전달하지 않기

사용하는 체크포인터에 따라 복잡한 값은 직렬화할 수 없을 수 있습니다(예: 함수는 직렬화할 수 없음). 어떤 배포 환경에도 그래프를 적용할 수 있도록, 무리 없이 직렬화할 수 있는 값만 사용하는 것이 모범 사례입니다.

* ✅ [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)에는 JSON으로 직렬화할 수 있는 단순한 타입을 전달하세요
* ✅ 단순한 값을 담은 딕셔너리/객체를 전달하세요

=== "단순 값"

    ```python
    def node_a(state: State):
        # ✅ Good: passing simple types that are serializable
        name = interrupt("What's your name?")
        count = interrupt(42)
        approved = interrupt(True)

        return {"name": name, "count": count, "approved": approved}
    ```

=== "구조화된 데이터"

    ```python
    def node_a(state: State):
        # ✅ Good: passing dictionaries with simple values
        response = interrupt({
            "question": "Enter user details",
            "fields": ["name", "email", "age"],
            "current_values": state.get("user", {})
        })

        return {"user": response}
    ```

* 🔴 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)에 함수, 클래스 인스턴스, 기타 복잡한 객체를 전달하지 마세요

=== "함수"

    ```python
    def validate_input(value):
        return len(value) > 0

    def node_a(state: State):
        # ❌ Bad: passing a function to interrupt
        # The function cannot be serialized
        response = interrupt({
            "question": "What's your name?",
            "validator": validate_input  # This will fail
        })
        return {"name": response}
    ```

=== "클래스 인스턴스"

    ```python
    class DataProcessor:
        def __init__(self, config):
            self.config = config

    def node_a(state: State):
        processor = DataProcessor({"mode": "strict"})

        # ❌ Bad: passing a class instance to interrupt
        # The instance cannot be serialized
        response = interrupt({
            "question": "Enter data to process",
            "processor": processor  # This will fail
        })
        return {"result": response}
    ```

### `interrupt` 앞에서 호출하는 부수 효과는 멱등해야 합니다

인터럽트는 자신을 호출한 노드를 다시 실행하는 방식으로 작동하므로, [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 앞에서 호출하는 부수 효과는 (이상적으로는) 멱등해야 합니다. 참고로 멱등성이란 같은 작업을 여러 번 적용해도 첫 실행 이후로 결과가 바뀌지 않는 성질을 뜻합니다.

예를 들어 노드 안에 레코드를 업데이트하는 API 호출이 있다고 합시다. 그 호출 뒤에 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 노드가 재개될 때마다 API 호출이 여러 번 다시 실행되어, 처음 업데이트를 덮어쓰거나 중복 레코드를 만들 수 있습니다.

* ✅ [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 앞에서는 멱등한 작업을 사용하세요
* ✅ 부수 효과는 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출 뒤에 두세요
* ✅ 가능하면 부수 효과를 별도의 노드로 분리하세요
* ✅ 오래 중단된 뒤에는 상태를 변경하는 부수 효과 전에 외부 상태(가격, 재고, 정책)를 다시 읽으세요. 일시 정지 이전의 상황이 여전히 유효하다고 가정하지 마세요.

아래의 승인 후 예제에서는 승인에 성공했을 때만 부수 효과가 실행됩니다. 노드가 부수 효과를 커밋한 뒤 완료되기 전에 실패하면, 노드를 재시도할 때 효과가 반복될 수 있습니다. 멱등한 작업을 사용하거나 외부 시스템에서 쓰기의 중복을 제거하세요.

=== "멱등 연산"

    ```python
    def node_a(state: State):
        # ✅ Good: using upsert operation which is idempotent
        # Running this multiple times will have the same result
        db.upsert_user(
            user_id=state["user_id"],
            status="pending_approval"
        )

        approved = interrupt("Approve this change?")

        return {"approved": approved}
    ```

=== "인터럽트 뒤의 부수 효과"

    ```python
    def node_a(state: State):
        # ✅ Good: placing side effect after the interrupt
        # Approval gates this side effect; retries still need idempotency
        approved = interrupt("Approve this change?")

        if approved:
            db.create_audit_log(
                user_id=state["user_id"],
                action="approved"
            )

        return {"approved": approved}
    ```

=== "다른 노드로 분리"

    ```python
    def approval_node(state: State):
        # ✅ Good: only handling the interrupt in this node
        approved = interrupt("Approve this change?")

        return {"approved": approved}

    def notification_node(state: State):
        # ✅ Good: side effect happens in a separate node
        # Approval gates this side effect; retries still need idempotency
        if (state.approved):
            send_notification(
                user_id=state["user_id"],
                status="approved"
            )

        return state
    ```

* 🔴 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 앞에서 멱등하지 않은 작업을 수행하지 마세요
* 🔴 존재 여부를 확인하지 않고 새 레코드를 만들지 마세요

=== "레코드 만들기"

    ```python
    def node_a(state: State):
        # ❌ Bad: creating a new record before interrupt
        # This will create duplicate records on each resume
        audit_id = db.create_audit_log({
            "user_id": state["user_id"],
            "action": "pending_approval",
            "timestamp": datetime.now()
        })

        approved = interrupt("Approve this change?")

        return {"approved": approved, "audit_id": audit_id}
    ```

=== "리스트에 추가"

    ```python
    def node_a(state: State):
        # ❌ Bad: appending to a list before interrupt
        # This will add duplicate entries on each resume
        db.append_to_history(state["user_id"], "approval_requested")

        approved = interrupt("Approve this change?")

        return {"approved": approved}
    ```

### 승인이 그래프 바깥에서 이루어지는 경우

일부 워크플로는 승인과 작업 실행에 외부 시스템을 사용합니다. 그런 경우 재개 값을 승인 결정 자체가 아니라 운영자가 돌아왔다는 확인으로 취급하세요.

- 관리 대상 작업을 한 노드에서 제출하고, 별도의 인터럽트 전에 그 식별자를 체크포인트에 저장합니다.
- 재개하면 외부 시스템에서 그 작업의 상태를 확인합니다. 승인이 아직 대기 중이면 새 작업을 제출하지 말고 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 다시 호출합니다.
- 일시 정지 중에 권한이 바뀔 수 있다면, 승인된 작업을 수행하기 전에 권한이 여전히 유효한지 확인합니다. 철회가 즉시 효력을 가져야 한다면 효과가 커밋되는 곳에서 그 검사를 강제합니다.
- 요청이 바뀌면 재개 페이로드로 원래 요청을 고쳐 쓰지 말고 새 관리 대상 작업을 제출합니다.

## 함수로 호출한 서브그래프와 함께 사용하기

노드 안에서 서브그래프를 호출하면, 부모 그래프는 서브그래프를 호출해 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)가 발생한 **노드의 처음**부터 실행을 재개합니다. 마찬가지로 **서브그래프**도 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출한 노드의 처음부터 재개합니다.

```python
def node_in_parent_graph(state: State):
    some_code()  # <-- This will re-execute when resumed
    # Invoke a subgraph as a function.
    # The subgraph contains an `interrupt` call.
    subgraph_result = subgraph.invoke(some_input)
    # ...

def node_in_subgraph(state: State):
    some_other_code()  # <-- This will also re-execute when resumed
    result = interrupt("What's your name?")
    # ...
```

## 인터럽트로 디버깅하기

그래프를 디버깅하고 테스트하려면 정적 인터럽트를 중단점으로 사용해 그래프 실행을 한 노드씩 진행할 수 있습니다. 정적 인터럽트는 노드가 실행되기 전이나 후의 정해진 지점에서 발생합니다. 그래프를 컴파일할 때 `interrupt_before`와 `interrupt_after`를 지정해 설정합니다.

!!! note

    휴먼 인 더 루프 워크플로에는 정적 인터럽트를 권장하지 **않습니다**. 대신 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 함수를 사용하세요.

=== "컴파일 시점"

    ```python hl_lines="2 3 15 18"
    graph = builder.compile(
        interrupt_before=["node_a"],
        interrupt_after=["node_b", "node_c"],
        checkpointer=checkpointer,
    )

    # Pass a thread ID to the graph
    config = {
        "configurable": {
            "thread_id": "some_thread"
        }
    }

    # Run the graph until the breakpoint
    graph.invoke(inputs, config=config)

    # Resume the graph
    graph.invoke(None, config=config)
    ```

    1. 중단점은 `compile` 시점에 설정합니다.
    2. `interrupt_before`는 실행 전에 일시 정지할 노드를 지정합니다.
    3. `interrupt_after`는 실행 후에 일시 정지할 노드를 지정합니다.
    4. 중단점을 사용하려면 체크포인터가 필요합니다.
    5. 첫 번째 중단점에 도달할 때까지 그래프가 실행됩니다.
    6. 입력에 `None`을 전달해 그래프를 재개합니다. 다음 중단점에 도달할 때까지 그래프가 실행됩니다.

=== "실행 시점"

    ```python hl_lines="10 11 18 19"
    config = {
        "configurable": {
            "thread_id": "some_thread"
        }
    }

    # Run the graph until the breakpoint
    graph.invoke(
        inputs,
        interrupt_before=["node_a"],
        interrupt_after=["node_b", "node_c"],
        config=config,
    )

    # Resume the graph. Pass the same interrupt settings again.
    graph.invoke(
        None,
        interrupt_before=["node_a"],
        interrupt_after=["node_b", "node_c"],
        config=config,
    )
    ```

    1. `invoke`를 호출할 때마다 `interrupt_before`와 `interrupt_after`를 전달합니다. 이는 실행 시점 설정이며 다음 호출까지 유지되지 않습니다.
    2. `interrupt_before`는 실행 전에 일시 정지할 노드를 지정합니다.
    3. `interrupt_after`는 실행 후에 일시 정지할 노드를 지정합니다.
    4. 첫 번째 중단점에 도달할 때까지 그래프가 실행됩니다.
    5. 입력에 `None`을 전달하고 같은 인터럽트 설정을 사용해 재개합니다. 그래프는 다음 중단점까지 실행됩니다. 재개할 때 인터럽트 설정을 생략하면 그 중단점 없이 실행이 계속됩니다.

!!! tip

    인터럽트를 디버깅하려면 [LangSmith](https://docs.langchain.com/langsmith/observability)를 사용하세요.

### LangSmith Studio 사용하기

[LangSmith Studio](https://docs.langchain.com/langsmith/studio)를 사용하면 그래프를 실행하기 전에 UI에서 정적 인터럽트를 설정할 수 있습니다. 실행 중 어느 지점에서든 UI로 그래프 상태를 살펴볼 수도 있습니다.

![이미지](../../langgraph/img/static-interrupt.png.webp)
