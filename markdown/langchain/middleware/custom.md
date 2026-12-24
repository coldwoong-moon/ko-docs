<!-- 원문: https://docs.langchain.com/oss/python/langchain/middleware/custom | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 미들웨어

에이전트 실행 흐름의 특정 지점에서 실행되는 훅을 구현해 사용자 지정 미들웨어를 만듭니다.

## 훅

미들웨어는 에이전트 실행을 가로채는 두 가지 방식의 훅을 제공합니다.

- **[노드 방식 훅](#node-style-hooks)**

    특정 실행 지점에서 순차적으로 실행됩니다.

- **[래핑 방식 훅](#wrap-style-hooks)**

    각 모델 호출이나 도구 호출을 감싸 실행됩니다.

### 노드 방식 훅

특정 실행 지점에서 순차적으로 실행됩니다. 로깅, 검증, 상태 업데이트에 사용하세요.

미들웨어에 필요한 훅을 고르세요. 노드 방식 훅과 래핑 방식 훅 중에서 선택할 수 있습니다.

**노드 방식 훅**은 특정 실행 지점에서 실행됩니다.

| 훅 | 실행 시점 |
|------|-------------|
| `before_agent` | 에이전트가 시작되기 전(호출당 한 번) |
| `before_model` | 각 모델 호출 전 |
| `after_model` | 각 모델 응답 후 |
| `after_agent` | 에이전트가 완료된 후(호출당 한 번) |

**래핑 방식 훅**은 각 호출을 감싸 실행되며 실행을 제어할 수 있게 해 줍니다.

| 훅 | 실행 시점 |
|------|-------------|
| `wrap_model_call` | 각 모델 호출을 감싸서 |
| `wrap_tool_call` | 각 도구 호출을 감싸서 |

**예제:**

=== "데코레이터"

    ```python
    from langchain.agents.middleware import before_model, after_model, AgentState
    from langchain.messages import AIMessage
    from langgraph.runtime import Runtime
    from typing import Any

    @before_model(can_jump_to=["end"])
    def check_message_limit(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        if len(state["messages"]) >= 50:
            return {
                "messages": [AIMessage("Conversation limit reached.")],
                "jump_to": "end"
            }
        return None

    @after_model
    def log_response(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        print(f"Model returned: {state['messages'][-1].content}")
        return None
    ```

=== "클래스"

    ```python
    from langchain.agents.middleware import AgentMiddleware, AgentState, hook_config
    from langchain.messages import AIMessage
    from langgraph.runtime import Runtime
    from typing import Any

    class MessageLimitMiddleware(AgentMiddleware):
        def __init__(self, max_messages: int = 50):
            super().__init__()
            self.max_messages = max_messages

        @hook_config(can_jump_to=["end"])
        def before_model(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
            if len(state["messages"]) >= self.max_messages:
                return {
                    "messages": [AIMessage("Conversation limit reached.")],
                    "jump_to": "end"
                }
            return None

        def after_model(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
            print(f"Model returned: {state['messages'][-1].content}")
            return None
    ```

### 래핑 방식 훅

실행을 가로채고 핸들러가 호출되는 시점을 제어합니다. 재시도, 캐싱, 변환에 사용하세요.

핸들러를 호출하지 않을지(단축), 한 번 호출할지(일반 흐름), 여러 번 호출할지(재시도 로직) 직접 결정합니다.

**사용할 수 있는 훅:**

- `wrap_model_call`: 각 모델 호출을 감쌉니다
- `wrap_tool_call`: 각 도구 호출을 감쌉니다

**예제:**

=== "데코레이터"

    ```python
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @wrap_model_call
    def retry_model(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        for attempt in range(3):
            try:
                return handler(request)
            except Exception as e:
                if attempt == 2:
                    raise
                print(f"Retry {attempt + 1}/3 after error: {e}")
    ```

=== "클래스"

    ```python
    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse
    from typing import Callable

    class RetryMiddleware(AgentMiddleware):
        def __init__(self, max_retries: int = 3):
            super().__init__()
            self.max_retries = max_retries

        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            for attempt in range(self.max_retries):
                try:
                    return handler(request)
                except Exception as e:
                    if attempt == self.max_retries - 1:
                        raise
                    print(f"Retry {attempt + 1}/{self.max_retries} after error: {e}")
    ```

## 상태 업데이트

노드 방식 훅과 래핑 방식 훅 모두 에이전트 상태를 업데이트할 수 있습니다. 메커니즘은 서로 다릅니다.

- **노드 방식 훅**(`before_agent`, `before_model`, `after_model`, `after_agent`): dict를 직접 반환합니다. dict는 그래프의 리듀서를 사용해 에이전트 상태에 적용됩니다.
- **래핑 방식 훅**(`wrap_model_call`, `wrap_tool_call`): 모델 호출에서는 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)가 있는 [`ExtendedModelResponse`](https://reference.langchain.com/python/langchain/agents/middleware/types/ExtendedModelResponse)를 반환해 모델 응답과 함께 상태 업데이트를 주입합니다. 도구 호출에서는 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 직접 반환합니다. 요약 시작 지점, 사용량 메타데이터, 요청이나 응답에서 계산한 사용자 지정 필드처럼 모델 호출이나 도구 호출 중에 실행되는 로직에 따라 상태를 추적하거나 업데이트해야 할 때 사용하세요.

### 노드 방식 훅

노드 방식 훅에서 dict를 반환하면 업데이트가 에이전트 상태에 병합됩니다. dict의 키는 상태 필드에 대응합니다.

```python
from langchain.agents.middleware import after_model, AgentState
from langgraph.runtime import Runtime
from typing import Any
from typing_extensions import NotRequired

class TrackingState(AgentState):
    model_call_count: NotRequired[int]

@after_model(state_schema=TrackingState)
def increment_after_model(state: TrackingState, runtime: Runtime) -> dict[str, Any] | None:
    return {"model_call_count": state.get("model_call_count", 0) + 1}
```

### 래핑 방식 훅

모델 호출 계층에서 상태 업데이트를 주입하려면 `wrap_model_call`에서 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)가 있는 [`ExtendedModelResponse`](https://reference.langchain.com/python/langchain/agents/middleware/types/ExtendedModelResponse)를 반환합니다.

```python
from typing import Callable
from langchain.agents.middleware import (
    wrap_model_call,
    ModelRequest,
    ModelResponse,
    AgentState,
    ExtendedModelResponse
)
from langgraph.types import Command
from typing_extensions import NotRequired

class UsageTrackingState(AgentState):
    """Agent state with token usage tracking."""

    last_model_call_tokens: NotRequired[int]

@wrap_model_call(state_schema=UsageTrackingState)
def track_usage(
    request: ModelRequest,
    handler: Callable[[ModelRequest], ModelResponse],
) -> ExtendedModelResponse:
    response = handler(request)
    return ExtendedModelResponse(
        model_response=response,
        command=Command(update={"last_model_call_tokens": 150}),
    )
```

[`Command`](https://reference.langchain.com/python/langgraph/types/Command)는 그래프의 리듀서를 거치므로 업데이트가 올바르게 적용되고, 메시지는 기존 상태를 대체하지 않고 추가됩니다.

#### 여러 미들웨어의 조합

여러 미들웨어 계층이 `ExtendedModelResponse`를 반환하면 커맨드들이 조합됩니다.

- **커맨드는 리듀서를 통해 적용됩니다:** 각 `Command`는 별도의 상태 업데이트가 됩니다. 메시지의 경우 추가된다는 뜻입니다.
- **충돌하면 바깥쪽이 우선합니다:** 리듀서가 없는 상태 필드에서는 커맨드가 안쪽부터 적용된 다음 바깥쪽이 적용됩니다. 키가 충돌하면 가장 바깥 미들웨어의 값이 우선합니다.
- **재시도에 안전합니다:** 바깥 미들웨어가 `handler()`를 여러 번 호출할 수 있는 로직(예: 재시도 로직)을 구현하면, 이전 호출의 커맨드는 버려집니다.

```python
from typing import Annotated, Callable

from langchain.agents.middleware import (
    AgentMiddleware,
    AgentState,
    ExtendedModelResponse,
    ModelRequest,
    ModelResponse,
)
from langchain.messages import SystemMessage
from langgraph.types import Command
from typing_extensions import NotRequired

def _last_wins(_a: str, b: str) -> str:
    """Reducer: last writer wins (outer overwrites inner)."""
    return b

class CustomMiddlewareState(AgentState):
    """Agent state: trace_layer uses last-wins (outer wins), messages use additive reducer."""

    # Non-reducer field with last-wins: both middleware write; outermost value wins
    trace_layer: NotRequired[Annotated[str, _last_wins]]

class OuterMiddleware(AgentMiddleware):
    def wrap_model_call(
        self,
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ExtendedModelResponse:
        response = handler(request)
        return ExtendedModelResponse(
            model_response=response,
            command=Command(update={
                "trace_layer": "outer",
                "messages": [SystemMessage(content="[Outer ran]")],
            }),
        )

class InnerMiddleware(AgentMiddleware):
    """Adds trace_layer and message. Outer adds to same keys; trace_layer: outer wins, messages: additive."""

    def wrap_model_call(
        self,
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ):
        response = handler(request)
        return ExtendedModelResponse(
            model_response=response,
            command=Command(update={
                "trace_layer": "inner",
                "messages": [SystemMessage(content="[Inner ran]")],
            }),
        )
```

## 미들웨어 만들기

미들웨어는 두 가지 방법으로 만들 수 있습니다.

- **[데코레이터 기반 미들웨어](#decorator-based-middleware)**

    훅이 하나인 미들웨어를 빠르고 간단하게 만듭니다. 데코레이터로 개별 함수를 감쌉니다.

- **[클래스 기반 미들웨어](#class-based-middleware)**

    훅이나 설정이 여러 개인 복잡한 미들웨어에 더 강력합니다.

### 데코레이터 기반 미들웨어

훅이 하나인 미들웨어를 빠르고 간단하게 만듭니다. 데코레이터로 개별 함수를 감쌉니다.

**사용할 수 있는 데코레이터:**

**노드 방식:**

- [`@before_agent`](https://reference.langchain.com/python/langchain/agents/middleware/types/before_agent): 에이전트가 시작되기 전에 실행됩니다(호출당 한 번)
- [`@before_model`](https://reference.langchain.com/python/langchain/agents/middleware/types/before_model): 각 모델 호출 전에 실행됩니다
- [`@after_model`](https://reference.langchain.com/python/langchain/agents/middleware/types/after_model): 각 모델 응답 후에 실행됩니다
- [`@after_agent`](https://reference.langchain.com/python/langchain/agents/middleware/types/after_agent): 에이전트가 완료된 후에 실행됩니다(호출당 한 번)

**래핑 방식:**

- [`@wrap_model_call`](https://reference.langchain.com/python/langchain/agents/middleware/types/wrap_model_call): 각 모델 호출을 사용자 지정 로직으로 감쌉니다
- [`@wrap_tool_call`](https://reference.langchain.com/python/langchain/agents/middleware/types/wrap_tool_call): 각 도구 호출을 사용자 지정 로직으로 감쌉니다

**편의 기능:**

- [`@dynamic_prompt`](https://reference.langchain.com/python/langchain/agents/middleware/types/dynamic_prompt): 동적 시스템 프롬프트를 생성합니다

**예제:**

```python
from langchain.agents.middleware import (
    before_model,
    wrap_model_call,
    AgentState,
    ModelRequest,
    ModelResponse,
)
from langchain.agents import create_agent
from langgraph.runtime import Runtime
from typing import Any, Callable

@before_model
def log_before_model(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
    print(f"About to call model with {len(state['messages'])} messages")
    return None

@wrap_model_call
def retry_model(
    request: ModelRequest,
    handler: Callable[[ModelRequest], ModelResponse],
) -> ModelResponse:
    for attempt in range(3):
        try:
            return handler(request)
        except Exception as e:
            if attempt == 2:
                raise
            print(f"Retry {attempt + 1}/3 after error: {e}")

agent = create_agent(
    model="gpt-6.1-sol",
    middleware=[log_before_model, retry_model],
    tools=[...],
)
```

**데코레이터를 사용할 시점:**

- 훅이 하나만 필요할 때
- 복잡한 설정이 없을 때
- 빠르게 프로토타입을 만들 때

### 클래스 기반 미들웨어

훅이나 설정이 여러 개인 복잡한 미들웨어에 더 강력합니다. 같은 훅에 동기 구현과 비동기 구현을 모두 정의해야 하거나, 하나의 미들웨어에 여러 훅을 결합하고 싶을 때 클래스를 사용하세요.

`AgentMiddleware` 서브클래스는 에이전트 팩토리가 컴파일 시점에 읽는 두 가지 클래스 어트리뷰트를 선언할 수 있습니다.

- `state_schema`: 사용자 지정 필드로 에이전트 상태를 확장합니다. [사용자 지정 상태 스키마](#custom-state-schema)를 참고하세요.
- `tools`: 미들웨어와 함께 제공되는 추가 도구를 등록합니다(예: 할 일 목록 미들웨어의 `write_todos`).

**예제:**

```python
from langchain.agents.middleware import (
    AgentMiddleware,
    AgentState,
    ModelRequest,
    ModelResponse,
)
from langgraph.runtime import Runtime
from typing import Any, Callable

class LoggingMiddleware(AgentMiddleware):
    def before_model(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        print(f"About to call model with {len(state['messages'])} messages")
        return None

    def after_model(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        print(f"Model returned: {state['messages'][-1].content}")
        return None

    async def abefore_model(
        self, state: AgentState, runtime: Runtime
    ) -> dict[str, Any] | None:
        # Async version of before_model
        return None

    async def aafter_model(
        self, state: AgentState, runtime: Runtime
    ) -> dict[str, Any] | None:
        # Async version of after_model
        print(f"Model returned: {state['messages'][-1].content}")
        return None

agent = create_agent(
    model="gpt-6.1-sol",
    middleware=[LoggingMiddleware()],
    tools=[...],
)
```

**클래스를 사용할 시점:**

- 같은 훅에 동기 구현과 비동기 구현을 모두 정의할 때
- 하나의 미들웨어에 여러 훅이 필요할 때
- 복잡한 설정이 필요할 때(예: 설정 가능한 임계값, 사용자 지정 모델)
- 초기화 시점에 설정해 여러 프로젝트에서 재사용할 때

## 사용자 지정 상태 스키마

미들웨어가 여러 훅에 걸쳐 상태를 추적해야 하면 사용자 지정 속성으로 에이전트의 상태를 확장할 수 있습니다. 이를 통해 미들웨어는 다음을 할 수 있습니다.

- **실행에 걸쳐 상태 추적하기**: 에이전트의 실행 수명 주기 동안 유지되는 카운터, 플래그, 기타 값을 관리합니다
- **훅 사이에 데이터 공유하기**: `before_model`에서 `after_model`로, 또는 서로 다른 미들웨어 인스턴스 사이에 정보를 전달합니다

- **횡단 관심사 구현하기**: 핵심 에이전트 로직을 수정하지 않고 속도 제한, 사용량 추적, 사용자 컨텍스트, 감사 로깅 같은 기능을 추가합니다
- **조건부 결정 내리기**: 누적된 상태를 사용해 실행을 계속할지, 다른 노드로 점프할지, 동작을 동적으로 수정할지 결정합니다

=== "데코레이터"

    ```python
    from langchain.agents import create_agent
    from langchain.messages import HumanMessage
    from langchain.agents.middleware import AgentState, before_model, after_model
    from typing_extensions import NotRequired
    from typing import Any
    from langgraph.runtime import Runtime

    class CustomState(AgentState):
        model_call_count: NotRequired[int]
        user_id: NotRequired[str]

    @before_model(state_schema=CustomState, can_jump_to=["end"])
    def check_call_limit(state: CustomState, runtime: Runtime) -> dict[str, Any] | None:
        count = state.get("model_call_count", 0)
        if count > 10:
            return {"jump_to": "end"}
        return None

    @after_model(state_schema=CustomState)
    def increment_counter(state: CustomState, runtime: Runtime) -> dict[str, Any] | None:
        return {"model_call_count": state.get("model_call_count", 0) + 1}

    agent = create_agent(
        model="gpt-6.1-sol",
        middleware=[check_call_limit, increment_counter],
        tools=[],
    )

    # Invoke with custom state
    result = agent.invoke({
        "messages": [HumanMessage("Hello")],
        "model_call_count": 0,
        "user_id": "user-123",
    })
    ```

=== "클래스"

    ```python
    from langchain.agents import create_agent
    from langchain.messages import HumanMessage
    from langchain.agents.middleware import AgentState, AgentMiddleware
    from typing_extensions import NotRequired
    from typing import Any

    class CustomState(AgentState):
        model_call_count: NotRequired[int]
        user_id: NotRequired[str]

    class CallCounterMiddleware(AgentMiddleware[CustomState]):
        state_schema = CustomState

        def before_model(self, state: CustomState, runtime) -> dict[str, Any] | None:
            count = state.get("model_call_count", 0)
            if count > 10:
                return {"jump_to": "end"}
            return None

        def after_model(self, state: CustomState, runtime) -> dict[str, Any] | None:
            return {"model_call_count": state.get("model_call_count", 0) + 1}

    agent = create_agent(
        model="gpt-6.1-sol",
        middleware=[CallCounterMiddleware()],
        tools=[],
    )

    # Invoke with custom state
    result = agent.invoke({
        "messages": [HumanMessage("Hello")],
        "model_call_count": 0,
        "user_id": "user-123",
    })
    ```

## 실행 순서

여러 미들웨어를 사용할 때는 실행 방식을 이해하세요.

```python
agent = create_agent(
    model="gpt-6.1-sol",
    middleware=[middleware1, middleware2, middleware3],
    tools=[...],
)
```

??? note "실행 흐름"

    **before 훅은 순서대로 실행됩니다.**

    1. `middleware1.before_agent()`
    2. `middleware2.before_agent()`
    3. `middleware3.before_agent()`

    **에이전트 루프 시작**

    4. `middleware1.before_model()`
    5. `middleware2.before_model()`
    6. `middleware3.before_model()`

    **wrap 훅은 함수 호출처럼 중첩됩니다.**

    7. `middleware1.wrap_model_call()` → `middleware2.wrap_model_call()` → `middleware3.wrap_model_call()` → 모델

    **after 훅은 역순으로 실행됩니다.**

    8. `middleware3.after_model()`
    9. `middleware2.after_model()`
    10. `middleware1.after_model()`

    **에이전트 루프 종료**

    11. `middleware3.after_agent()`
    12. `middleware2.after_agent()`
    13. `middleware1.after_agent()`

**주요 규칙:**

- `before_*` 훅: 처음부터 마지막 순서로
- `after_*` 훅: 마지막부터 처음 순서로(역순)
- `wrap_*` 훅: 중첩(첫 번째 미들웨어가 나머지를 모두 감쌈)

## 에이전트 점프

미들웨어에서 일찍 종료하려면 `jump_to`가 있는 딕셔너리를 반환합니다.

**사용할 수 있는 점프 대상:**

- `'end'`: 에이전트 실행의 끝(또는 첫 번째 `after_agent` 훅)으로 점프합니다
- `'tools'`: 도구 노드로 점프합니다
- `'model'`: 모델 노드(또는 첫 번째 `before_model` 훅)로 점프합니다

=== "데코레이터"

    ```python
    from langchain.agents.middleware import after_model, hook_config, AgentState
    from langchain.messages import AIMessage
    from langgraph.runtime import Runtime
    from typing import Any

    @after_model
    @hook_config(can_jump_to=["end"])
    def check_for_blocked(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        last_message = state["messages"][-1]
        if "BLOCKED" in last_message.content:
            return {
                "messages": [AIMessage("I cannot respond to that request.")],
                "jump_to": "end"
            }
        return None
    ```

=== "클래스"

    ```python
    from langchain.agents.middleware import AgentMiddleware, hook_config, AgentState
    from langchain.messages import AIMessage
    from langgraph.runtime import Runtime
    from typing import Any

    class BlockedContentMiddleware(AgentMiddleware):
        @hook_config(can_jump_to=["end"])
        def after_model(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
            last_message = state["messages"][-1]
            if "BLOCKED" in last_message.content:
                return {
                    "messages": [AIMessage("I cannot respond to that request.")],
                    "jump_to": "end"
                }
            return None
    ```

## 추적 설정하기

!!! note

    `langchain>=1.3.15`가 필요합니다.

미들웨어 훅 스팬은 기본적으로 입력과 출력을 추적합니다. 기록하는 내용을 조정하려면 `trace_policy`를 설정하세요. `TracePolicy`는 추적되는 값을 변환하는 `process_inputs`와 `process_outputs` 같은 콜러블을 받으며, `omit_payload`는 값을 완전히 제외합니다. 전체 메시지 이력이 미들웨어의 기능에 유의미한 정보를 주지 않을 때 최적화 수단으로 유용할 수 있습니다.

미들웨어의 트레이스에서 입력 페이로드를 제외하려면 다음과 같이 합니다.

```python
from langchain.agents.middleware import AgentMiddleware, TracePolicy, omit_payload

class MyMiddleware(AgentMiddleware):
    trace_policy = TracePolicy(process_inputs=omit_payload)
```

모든 미들웨어에 정책을 적용하려면 전역 기본값을 설정합니다.

```python
from langchain.agents.middleware import configure_trace_policy, TracePolicy, omit_payload

configure_trace_policy(TracePolicy(process_inputs=omit_payload))  # pass None to clear
```

미들웨어 자체의 `trace_policy`는 전역 기본값을 재정의합니다.

## 모범 사례

1. 미들웨어의 초점을 분명히 유지하세요. 각 미들웨어는 한 가지 일을 잘해야 합니다
2. 오류를 적절히 처리하세요. 미들웨어 오류 때문에 에이전트가 비정상 종료되지 않게 하세요
3. **알맞은 훅 타입을 사용하세요**.

    - 순차 로직(로깅, 검증)에는 노드 방식
    - 제어 흐름(재시도, 폴백, 캐싱)에는 래핑 방식

4. 사용자 지정 상태 속성을 명확하게 문서화하세요
5. 통합하기 전에 미들웨어를 독립적으로 단위 테스트하세요
6. 실행 순서를 고려하세요. 중요한 미들웨어를 리스트의 앞에 두세요
7. 가능하면 내장 미들웨어를 사용하세요

## 예제

### 동적 프롬프트

각 모델 호출 전에 컨텍스트, 사용자별 지시, 기타 정보를 주입하기 위해 런타임에 시스템 프롬프트를 동적으로 수정합니다. 미들웨어의 가장 흔한 사용 사례 중 하나입니다.

`ModelRequest`의 `system_message` 필드를 사용해 시스템 프롬프트를 읽고 수정합니다. 이 필드에는 (문자열 `system_prompt`로 에이전트를 만들었더라도) [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체가 들어 있습니다.

=== "데코레이터"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import ModelRequest, ModelResponse, wrap_model_call
    from langchain.messages import SystemMessage

    @wrap_model_call
    def add_context(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        new_content = list(request.system_message.content_blocks) + [
            {"type": "text", "text": "Additional context."}
        ]
        new_system_message = SystemMessage(content=new_content)
        return handler(request.override(system_message=new_system_message))
    ```

=== "클래스"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse

    class ContextMiddleware(AgentMiddleware):
        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            new_content = list(request.system_message.content_blocks) + [
                {"type": "text", "text": "Additional context."}
            ]
            new_system_message = SystemMessage(content=new_content)
            return handler(request.override(system_message=new_system_message))
    ```

!!! note

    - 에이전트를 `system_prompt="string"`으로 만들었더라도 `ModelRequest.system_message`는 항상 [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체입니다
    - 원래 콘텐츠가 문자열이든 리스트든 콘텐츠를 블록 리스트로 접근하려면 `SystemMessage.content_blocks`를 사용하세요
    - 시스템 메시지를 수정할 때는 `content_blocks`를 사용하고 새 블록을 추가해 기존 구조를 유지하세요
    - 캐시 제어 같은 고급 사용 사례에서는 `create_agent`의 `system_prompt` 매개변수에 [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체를 직접 전달할 수 있습니다

### 동적 모델 선택

=== "데코레이터"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import ModelRequest, ModelResponse, wrap_model_call
    from langchain.chat_models import init_chat_model

    complex_model = init_chat_model("claude-sonnet-4-6")
    simple_model = init_chat_model("claude-haiku-4-5-20251001")

    @wrap_model_call
    def dynamic_model(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        if len(request.messages) > 10:
            model = complex_model
        else:
            model = simple_model
        return handler(request.override(model=model))
    ```

=== "클래스"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse
    from langchain.chat_models import init_chat_model

    complex_model = init_chat_model("claude-sonnet-4-6")
    simple_model = init_chat_model("claude-haiku-4-5-20251001")

    class DynamicModelMiddleware(AgentMiddleware):
        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            if len(request.messages) > 10:
                model = complex_model
            else:
                model = simple_model
            return handler(request.override(model=model))
    ```

### 도구 동적으로 선택하기

성능과 정확도를 높이기 위해 런타임에 관련 도구를 선택합니다. 이 절에서는 미리 등록된 도구를 필터링하는 방법을 다룹니다. (MCP 서버 등에서) 런타임에 발견되는 도구를 등록하는 방법은 [런타임 도구 등록](../tools.md#dynamic-tool-selection)을 참고하세요.

**이점:**

- **더 짧은 프롬프트**: 관련 도구만 노출해 복잡도를 줄입니다
- **더 나은 정확도**: 선택지가 적을수록 모델이 올바르게 선택합니다
- **권한 제어**: 사용자 접근 권한에 따라 도구를 동적으로 필터링합니다

=== "데코레이터"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @wrap_model_call
    def select_tools(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        """Middleware to select relevant tools based on state/context."""
        # Select a small, relevant subset of tools based on state/context
        relevant_tools = select_relevant_tools(request.state, request.runtime)
        return handler(request.override(tools=relevant_tools))

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=all_tools,  # All available tools need to be registered upfront
        middleware=[select_tools],
    )
    ```

=== "클래스"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse
    from typing import Callable

    class ToolSelectorMiddleware(AgentMiddleware):
        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            """Middleware to select relevant tools based on state/context."""
            # Select a small, relevant subset of tools based on state/context
            relevant_tools = select_relevant_tools(request.state, request.runtime)
            return handler(request.override(tools=relevant_tools))

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=all_tools,  # All available tools need to be registered upfront
        middleware=[ToolSelectorMiddleware()],
    )
    ```

### 도구 호출 모니터링

=== "데코레이터"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest
    from langgraph.types import Command

    @wrap_tool_call
    def monitor_tool(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage | Command],
    ) -> ToolMessage | Command:
        print(f"Executing tool: {request.tool_call['name']}")
        print(f"Arguments: {request.tool_call['args']}")
        try:
            result = handler(request)
            print("Tool completed successfully")
            return result
        except Exception as e:
            print(f"Tool failed: {e}")
            raise
    ```

=== "클래스"

    ```python
    from collections.abc import Callable

    from langchain.agents.middleware import AgentMiddleware
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest
    from langgraph.types import Command

    class ToolMonitoringMiddleware(AgentMiddleware):
        def wrap_tool_call(
            self,
            request: ToolCallRequest,
            handler: Callable[[ToolCallRequest], ToolMessage | Command],
        ) -> ToolMessage | Command:
            print(f"Executing tool: {request.tool_call['name']}")
            print(f"Arguments: {request.tool_call['args']}")
            try:
                result = handler(request)
                print("Tool completed successfully")
                return result
            except Exception as e:
                print(f"Tool failed: {e}")
                raise
    ```

### 프롬프트 캐싱(Anthropic)

Anthropic 모델을 사용할 때는 캐시 제어 지시자가 있는 구조화된 콘텐츠 블록을 사용해 큰 시스템 프롬프트를 캐싱합니다.

=== "데코레이터"

    ```python
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from langchain.messages import SystemMessage
    from typing import Callable

    @wrap_model_call
    def add_cached_context(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        # Always work with content blocks
        new_content = list(request.system_message.content_blocks) + [
            {
                "type": "text",
                "text": "Here is a large document to analyze:\n\n<document>...</document>",
                # content up until this point is cached
                "cache_control": {"type": "ephemeral"}
            }
        ]

        new_system_message = SystemMessage(content=new_content)
        return handler(request.override(system_message=new_system_message))
    ```

=== "클래스"

    ```python
    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse
    from langchain.messages import SystemMessage
    from typing import Callable

    class CachedContextMiddleware(AgentMiddleware):
        def wrap_model_call(
            self,
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse],
        ) -> ModelResponse:
            # Always work with content blocks
            new_content = list(request.system_message.content_blocks) + [
                {
                    "type": "text",
                    "text": "Here is a large document to analyze:\n\n<document>...</document>",
                    "cache_control": {"type": "ephemeral"}  # This content will be cached
                }
            ]

            new_system_message = SystemMessage(content=new_content)
            return handler(request.override(system_message=new_system_message))
    ```

**참고:**

- 에이전트를 `system_prompt="string"`으로 만들었더라도 `ModelRequest.system_message`는 항상 [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체입니다
- 원래 콘텐츠가 문자열이든 리스트든 콘텐츠를 블록 리스트로 접근하려면 `SystemMessage.content_blocks`를 사용하세요
- 시스템 메시지를 수정할 때는 `content_blocks`를 사용하고 새 블록을 추가해 기존 구조를 유지하세요
- 캐시 제어 같은 고급 사용 사례에서는 `create_agent`의 `system_prompt` 매개변수에 [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체를 직접 전달할 수 있습니다

## 추가 자료

- [미들웨어 API 레퍼런스](https://reference.langchain.com/python/langchain/middleware/)
- [내장 미들웨어](built-in.md)
- [에이전트 테스트](../test/index.md)
