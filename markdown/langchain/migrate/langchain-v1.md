<!-- 원문: https://docs.langchain.com/oss/python/migrate/langchain-v1 | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain v1 마이그레이션 안내서

??? note "코드베이스를 LangChain v1로 마이그레이션합니다."

    이 코드베이스를 LangChain v1(`langchain>=1.0.0` 및 `langchain-core>=1.0.0`)로 마이그레이션해. `langchain` 1.5와 `langchain-core` 1.8부터는 Python 3.11 이상을 사용해.

    주요 변경 사항은 다음과 같다.

    1. **패키지 네임스페이스 축소**: `langchain` 패키지는 에이전트, 메시지, 도구, 채팅 모델, 임베딩에 집중한다. 레거시 체인, 검색기, 인덱스, hub, `CacheBackedEmbeddings` 같은 임베딩 헬퍼, 커뮤니티 재내보내기는 `langchain-classic`으로 옮겨졌다. `langchain-classic`을 설치하고 해당 임포트를 `langchain_classic.*`로 업데이트해. `OutputFixingParser`는 `langchain.output_parsers` 대신 `langchain_classic.output_parsers`에서 임포트해. 커뮤니티 통합의 `langchain` 재내보내기에 의존하지 말고 제공자 패키지(예: `langchain-openai`)를 직접 설치해.
    2. **`create_react_agent` → `create_agent`**: `from langgraph.prebuilt import create_react_agent`를 `from langchain.agents import create_agent`로 바꿔. `prompt=`의 이름을 `system_prompt=`로 바꿔. `agent.invoke({"messages": [...]})` / `agent.stream(...)`으로 호출해. 사용 중단된 `langgraph.prebuilt` 에이전트 상태 헬퍼보다 `langchain.agents.AgentState`를 우선 사용해.
    3. **훅은 미들웨어로 변경**: `pre_model_hook=`, `post_model_hook=`, `state_modifier=` 사용자 지정을 `create_agent` 미들웨어(`before_model`, `after_model`, `@wrap_model_call`, `@wrap_tool_call`)로 바꿔. 휴먼 인 더 루프 도구 승인에는 `langchain.agents.middleware`의 `HumanInTheLoopMiddleware(interrupt_on={...})`를 사용해.
    4. **구조화된 출력**: `response_format=`은 유지하되 `langchain.agents.structured_output`의 `ToolStrategy` / `ProviderStrategy`를 사용해. `response_format=("please generate ...", Schema)` 같은 프롬프트 방식 출력 형식은 제거되었다.
    5. **스트리밍 노드 이름**: 스트리밍된 이벤트를 노드 이름으로 필터링하거나 매칭할 때 `"agent"`를 `"model"`로 바꿔.
    6. **런타임 컨텍스트**: `config["configurable"]`만 사용하는 대신 `invoke` / `stream`의 `context=` 인수(및 `create_agent`의 `context_schema=`)로 정적 컨텍스트를 전달해.
    7. **표준 콘텐츠 블록**: 제공자에 구애받지 않는 콘텐츠에는 `message.content_blocks`를 우선 사용해. 기존 `message.content`는 계속 유효하다.

    코드베이스에서 `create_react_agent`, `pre_model_hook`, `post_model_hook`, `state_modifier`, `langgraph.prebuilt`에서의 임포트, `langchain.chains`, `langchain.retrievers`, `langchain.indexes`, `langchain.hub` 같은 레거시 `langchain` 모듈을 검색해 필요한 변경을 적용해. 자동으로 마이그레이션할 수 없는 것은 모두 표시해.

이 안내서에서는 [LangChain v1](../releases/langchain-v1.md)과 이전 버전 사이의 주요 변경 사항을 설명합니다.

## 단순화된 패키지

`langchain` 패키지 네임스페이스는 에이전트의 필수 구성 요소에 집중하도록 v1에서 크게 축소되었습니다. 간소화된 패키지 덕분에 핵심 기능을 더 쉽게 발견하고 사용할 수 있습니다.

### 네임스페이스

| 모듈                    | 사용할 수 있는 것                              | 참고                              |
|-------------------------|------------------------------------------------|-----------------------------------|
| [`langchain.agents`](https://reference.langchain.com/python/langchain/agents)      | [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent), [`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState)                   | 핵심 에이전트 생성 기능 |
| [`langchain.messages`](https://reference.langchain.com/python/langchain/messages)    | 메시지 타입, [콘텐츠 블록](https://reference.langchain.com/python/langchain-core/messages/content/ContentBlock), [`trim_messages`](https://reference.langchain.com/python/langchain-core/messages/utils/trim_messages) | `langchain-core`에서 다시 내보냄 |
| [`langchain.tools`](https://reference.langchain.com/python/langchain/tools)       | [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool), [`BaseTool`](https://reference.langchain.com/python/langchain-core/tools/base/BaseTool), 주입 헬퍼          | `langchain-core`에서 다시 내보냄 |
| [`langchain.chat_models`](https://reference.langchain.com/python/langchain/models) | [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model), [`BaseChatModel`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel)             | 통합된 모델 초기화      |
| [`langchain.embeddings`](https://reference.langchain.com/python/langchain/embeddings)  | [`init_embeddings`](https://reference.langchain.com/python/langchain/embeddings/base/init_embeddings), [`Embeddings`](https://reference.langchain.com/python/langchain-core/embeddings/embeddings/Embeddings)                | 임베딩 모델                  |

### `langchain-classic`

`langchain` 패키지에서 다음 중 하나를 사용하고 있었다면 [`langchain-classic`](https://pypi.org/project/langchain-classic/)을 설치하고 임포트를 업데이트해야 합니다.

- 레거시 체인(`LLMChain`, `ConversationChain` 등)
- 검색기(예: `MultiQueryRetriever` 또는 이전 `langchain.retrievers` 모듈의 모든 것)
- 인덱싱 API
- hub 모듈(프로그래밍 방식으로 프롬프트를 관리하는 용도)
- 임베딩 모듈(예: `CacheBackedEmbeddings` 및 커뮤니티 임베딩)
- [`langchain-community`](https://pypi.org/project/langchain-community) 재내보내기
- 기타 사용 중단된 기능

=== "v1(신규)"

    ```python
    # Chains
    from langchain_classic.chains import LLMChain

    # Retrievers
    from langchain_classic.retrievers import ...

    # Indexing
    from langchain_classic.indexes import ...

    # Hub
    from langchain_classic import hub
    ```

=== "v0(이전)"

    ```python
    # Chains
    from langchain_classic.chains import LLMChain

    # Retrievers
    from langchain.retrievers import ...

    # Indexing
    from langchain.indexes import ...

    # Hub
    from langchain import hub
    ```

다음과 같이 설치합니다.

=== "pip"

    ```bash
    pip install langchain-classic
    ```

=== "uv"

    ```bash
    uv add langchain-classic
    ```

`OutputFixingParser`를 계속 사용하려면 `langchain.output_parsers` 대신 `langchain_classic.output_parsers`에서 임포트하세요. 예제와 대안은 [체인에서 파싱 오류 처리하기](../structured-output.md#handle-parsing-errors-in-chains)를 참고하세요.

---

## `create_agent`로 마이그레이션하기

v1.0 이전에는 에이전트를 만들 때 [`langgraph.prebuilt.create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)를 사용하도록 권장했습니다. 이제는 에이전트를 만들 때 [`langchain.agents.create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용하도록 권장합니다.

아래 표는 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)에서 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 바뀌면서 변경된 기능을 간략히 보여 줍니다.

| 절 | 요약: 변경된 내용 |
|---------|--------------|
| [임포트 경로](#import-path) | 패키지가 `langgraph.prebuilt`에서 `langchain.agents`로 이동 |
| [프롬프트](#prompts) | 매개변수 이름이 [`system_prompt`](https://reference.langchain.com/python/langchain/agents/#langchain.agents.create_agent(system_prompt))로 변경, 동적 프롬프트는 미들웨어 사용 |
| [모델 호출 전 훅](#pre-model-hook) | `before_model` 메서드가 있는 미들웨어로 대체 |
| [모델 호출 후 훅](#post-model-hook) | `after_model` 메서드가 있는 미들웨어로 대체 |
| [사용자 지정 상태](#custom-state) | `TypedDict`만 가능, [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema)나 미들웨어로 정의 가능 |
| [모델](#model) | 미들웨어를 통한 동적 선택, 미리 바인딩된 모델은 지원하지 않음 |
| [도구](#tools) | 도구 오류 처리가 `wrap_tool_call`이 있는 미들웨어로 이동 |
| [구조화된 출력](#structured-output) | 프롬프트 방식 출력 제거, `ToolStrategy`/`ProviderStrategy` 사용 |
| [스트리밍 노드 이름](#streaming-node-name-rename) | 노드 이름이 `"agent"`에서 `"model"`로 변경 |
| [런타임 컨텍스트](#runtime-context) | `config["configurable"]` 대신 `context` 인수를 통한 의존성 주입 |
| [네임스페이스](#simplified-package) | 에이전트 구성 요소에 집중하도록 간소화, 레거시 코드는 `langchain-classic`으로 이동 |

### 임포트 경로

미리 만들어진 에이전트의 임포트 경로가 `langgraph.prebuilt`에서 `langchain.agents`로 변경되었습니다.
함수 이름은 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)에서 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 변경되었습니다.

```python hl_lines="1 2"
from langgraph.prebuilt import create_react_agent
from langchain.agents import create_agent
```

자세한 내용은 [에이전트](../agents.md)를 참고하세요.

### 프롬프트

#### 정적 프롬프트 이름 변경

`prompt` 매개변수의 이름이 [`system_prompt`](https://reference.langchain.com/python/langchain/agents/#langchain.agents.create_agent(system_prompt))로 변경되었습니다.

=== "v1(신규)"

    ```python hl_lines="6"
    from langchain.agents import create_agent

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather],
        system_prompt="You are a helpful assistant"
    )
    ```

=== "v0(이전)"

    ```python hl_lines="6"
    from langgraph.prebuilt import create_react_agent

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather],
        prompt="You are a helpful assistant"
    )
    ```

#### `SystemMessage`를 문자열로

시스템 프롬프트에 [`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage) 객체를 사용한다면 문자열 콘텐츠를 추출하세요.

=== "v1(신규)"

    ```python hl_lines="6"
    from langchain.agents import create_agent

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather],
        system_prompt="You are a helpful assistant"
    )
    ```

=== "v0(이전)"

    ```python hl_lines="7"
    from langchain.messages import SystemMessage
    from langgraph.prebuilt import create_react_agent

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather],
        prompt=SystemMessage(content="You are a helpful assistant")
    )
    ```

#### 동적 프롬프트

동적 프롬프트는 핵심 컨텍스트 엔지니어링 패턴으로, 현재 대화 상태에 따라 모델에 전달하는 내용을 조정합니다. 이를 위해 [`@dynamic_prompt`](https://reference.langchain.com/python/langchain/agents/middleware/types/dynamic_prompt) 데코레이터를 사용하세요.

=== "v1(신규)"

    ```python hl_lines="9 12 13 28 33"
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest
    from langgraph.runtime import Runtime

    @dataclass
    class Context:
        user_role: str = "user"

    @dynamic_prompt
    def dynamic_prompt(request: ModelRequest) -> str:
        user_role = request.runtime.context.user_role
        base_prompt = "You are a helpful assistant."

        if user_role == "expert":
            prompt = (
                f"{base_prompt} Provide detailed technical responses."
            )
        elif user_role == "beginner":
            prompt = (
                f"{base_prompt} Explain concepts simply and avoid jargon."
            )
        else:
            prompt = base_prompt

        return prompt

    agent = create_agent(
        model="gpt-5.5",
        tools=tools,
        middleware=[dynamic_prompt],
        context_schema=Context
    )

    # Use with context
    agent.invoke(
        {"messages": [{"role": "user", "content": "Explain async programming"}]},
        context=Context(user_role="expert")
    )
    ```

=== "v0(이전)"

    ```python hl_lines="11"
    from dataclasses import dataclass

    from langgraph.prebuilt import create_react_agent, AgentState
    from langgraph.runtime import get_runtime

    @dataclass
    class Context:
        user_role: str

    def dynamic_prompt(state: AgentState) -> str:
        runtime = get_runtime(Context)
        user_role = runtime.context.user_role
        base_prompt = "You are a helpful assistant."

        if user_role == "expert":
            return f"{base_prompt} Provide detailed technical responses."
        elif user_role == "beginner":
            return f"{base_prompt} Explain concepts simply and avoid jargon."
        return base_prompt

    agent = create_react_agent(
        model="gpt-5.5",
        tools=tools,
        prompt=dynamic_prompt,
        context_schema=Context
    )

    # Use with context
    agent.invoke(
        {"messages": [{"role": "user", "content": "Explain async programming"}]},
        context=Context(user_role="expert")
    )
    ```

### 모델 호출 전 훅

이제 모델 호출 전 훅은 `before_model` 메서드가 있는 미들웨어로 구현됩니다.
이 새 패턴은 확장성이 더 좋습니다. 모델이 호출되기 전에 실행할 미들웨어를 여러 개 정의해
여러 에이전트에서 공통 패턴을 재사용할 수 있습니다.

일반적인 사용 사례는 다음과 같습니다.

* 대화 이력 요약하기
* 메시지 자르기
* PII 가리기 같은 입력 가드레일

이제 v1에는 요약 미들웨어가 내장되어 있습니다.

=== "v1(신규)"

    ```python hl_lines="8 9 10 11 12"
    from langchain.agents import create_agent
    from langchain.agents.middleware import SummarizationMiddleware

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=tools,
        middleware=[
            SummarizationMiddleware(
                model="claude-sonnet-4-6",
                trigger={"tokens": 1000}
            )
        ]
    )
    ```

=== "v0(이전)"

    ```python
    from langgraph.prebuilt import create_react_agent, AgentState

    def custom_summarization_function(state: AgentState):
        """Custom logic for message summarization."""
        ...

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=tools,
        pre_model_hook=custom_summarization_function
    )
    ```

### 모델 호출 후 훅

이제 모델 호출 후 훅은 `after_model` 메서드가 있는 미들웨어로 구현됩니다.
이 새 패턴은 확장성이 더 좋습니다. 모델이 호출된 뒤 실행할 미들웨어를 여러 개 정의해
여러 에이전트에서 공통 패턴을 재사용할 수 있습니다.

일반적인 사용 사례는 다음과 같습니다.

* [휴먼 인 더 루프](../human-in-the-loop.md)
* 출력 가드레일

v1에는 도구 호출에 대한 휴먼 인 더 루프 승인을 위한 미들웨어가 내장되어 있습니다.

=== "v1(신규)"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[read_email, send_email],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "send_email": {
                        "description": "Please review this email before sending",
                        "allowed_decisions": ["approve", "reject"]
                    }
                }
            )
        ]
    )
    ```

=== "v0(이전)"

    ```python
    from langgraph.prebuilt import create_react_agent
    from langgraph.prebuilt import AgentState

    def custom_human_in_the_loop_hook(state: AgentState):
        """Custom logic for human in the loop approval."""
        ...

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=[read_email, send_email],
        post_model_hook=custom_human_in_the_loop_hook
    )
    ```

### 사용자 지정 상태

사용자 지정 상태는 추가 필드로 기본 에이전트 상태를 확장합니다. 두 가지 방법으로 정의할 수 있습니다.

1. **[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)의 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema) 사용**: 도구에서 사용하는 상태에 가장 적합
2. **미들웨어 사용**: 특정 미들웨어 훅과 그 미들웨어에 연결된 도구가 관리하는 상태에 가장 적합

!!! note

    상태 확장의 범위를 관련 미들웨어와 도구로 개념상 한정할 수 있으므로, [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)의 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema)로 정의하는 것보다 미들웨어로 사용자 지정 상태를 정의하는 것이 좋습니다.

    `create_agent`의 `state_schema`는 하위 호환성을 위해 여전히 지원됩니다.

#### `state_schema`로 상태 정의하기

도구에서 사용자 지정 상태에 접근해야 하면 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema) 매개변수를 사용하세요.

=== "v1(신규)"

    ```python hl_lines="2 9 14 17 20"
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent, AgentState

    # Define custom state extending AgentState
    class CustomState(AgentState):
        user_name: str

    @tool
    def greet(
        runtime: ToolRuntime[None, CustomState]
    ) -> str:
        """Use this to greet the user by name."""
        user_name = runtime.state.get("user_name", "Unknown")
        return f"Hello {user_name}!"

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[greet],
        state_schema=CustomState
    )
    ```

=== "v0(이전)"

    ```python
    from typing import Annotated
    from langgraph.prebuilt import InjectedState, create_react_agent
    from langgraph.prebuilt.chat_agent_executor import AgentState

    class CustomState(AgentState):
        user_name: str

    def greet(
        state: Annotated[CustomState, InjectedState]
    ) -> str:
        """Use this to greet the user by name."""
        user_name = state["user_name"]
        return f"Hello {user_name}!"

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=[greet],
        state_schema=CustomState
    )
    ```

#### 미들웨어로 상태 정의하기

미들웨어도 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema) 어트리뷰트를 설정해 사용자 지정 상태를 정의할 수 있습니다.
이렇게 하면 상태 확장의 범위가 개념상 관련 미들웨어와 도구로 한정됩니다.

```python hl_lines="9 23"
from langchain.agents.middleware import AgentState, AgentMiddleware
from typing_extensions import NotRequired
from typing import Any

class CustomState(AgentState):
    model_call_count: NotRequired[int]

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
    model="claude-sonnet-4-6",
    tools=[...],
    middleware=[CallCounterMiddleware()]
)
```

미들웨어로 사용자 지정 상태를 정의하는 자세한 방법은 [미들웨어 문서](../middleware/overview.md)를 참고하세요.

#### 상태 타입 제한

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 상태 스키마로 `TypedDict`만 지원합니다. Pydantic 모델과 데이터클래스는 더 이상 지원하지 않습니다.

=== "v1(신규)"

    ```python hl_lines="4 10"
    from langchain.agents import AgentState, create_agent

    # AgentState is a TypedDict
    class CustomAgentState(AgentState):
        user_id: str

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=tools,
        state_schema=CustomAgentState
    )
    ```

=== "v0(이전)"

    ```python hl_lines="9"
    from typing_extensions import Annotated

    from pydantic import BaseModel
    from langgraph.graph import StateGraph
    from langgraph.graph.message import add_messages
    from langchain.messages import AnyMessage

    class AgentState(BaseModel):
        messages: Annotated[list[AnyMessage], add_messages]
        user_id: str

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=tools,
        state_schema=AgentState
    )
    ```

`BaseModel`을 상속하거나 `dataclass`로 데코레이트하는 대신 `langchain.agents.AgentState`를 상속하면 됩니다.
검증이 필요하면 대신 미들웨어 훅에서 처리하세요.

### 모델

동적 모델 선택을 사용하면 런타임 컨텍스트(예: 작업 복잡도, 비용 제약, 사용자 선호)에 따라 다른 모델을 선택할 수 있습니다. [`langgraph-prebuilt`](https://pypi.org/project/langgraph-prebuilt) v0.6에서 릴리스된 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)는 `model` 매개변수에 전달된 콜러블을 통해 동적 모델 선택과 도구 선택을 지원했습니다.

이 기능은 v1에서 미들웨어 인터페이스로 이식되었습니다.

#### 동적 모델 선택

=== "v1(신규)"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import (
        AgentMiddleware, ModelRequest
    )
    from langchain.agents.middleware.types import ModelResponse
    from langchain_openai import ChatOpenAI
    from typing import Callable

    basic_model = ChatOpenAI(model="gpt-5-nano")
    advanced_model = ChatOpenAI(model="gpt-5.5")

    class DynamicModelMiddleware(AgentMiddleware):

        def wrap_model_call(self, request: ModelRequest, handler: Callable[[ModelRequest], ModelResponse]) -> ModelResponse:
            if len(request.state.messages) > self.messages_threshold:
                model = advanced_model
            else:
                model = basic_model
            return handler(request.override(model=model))

        def __init__(self, messages_threshold: int) -> None:
            self.messages_threshold = messages_threshold

    agent = create_agent(
        model=basic_model,
        tools=tools,
        middleware=[DynamicModelMiddleware(messages_threshold=10)]
    )
    ```

=== "v0(이전)"

    ```python
    from langgraph.prebuilt import create_react_agent, AgentState
    from langchain_openai import ChatOpenAI

    basic_model = ChatOpenAI(model="gpt-5-nano")
    advanced_model = ChatOpenAI(model="gpt-5.5")

    def select_model(state: AgentState) -> BaseChatModel:
        # use a more advanced model for longer conversations
        if len(state.messages) > 10:
            return advanced_model
        return basic_model

    agent = create_react_agent(
        model=select_model,
        tools=tools,
    )
    ```

#### 미리 바인딩된 모델

구조화된 출력을 더 잘 지원하기 위해 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 더 이상 도구나 설정이 미리 바인딩된 모델을 받지 않습니다.

```python
# No longer supported
model_with_tools = ChatOpenAI().bind_tools([some_tool])
agent = create_agent(model_with_tools, tools=[])

# Use instead
agent = create_agent("gpt-5.4-mini", tools=[some_tool])
```

!!! note

    구조화된 출력을 사용하지 *않는* 경우에는 동적 모델 함수가 미리 바인딩된 모델을 반환할 수 있습니다.

### 도구

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)의 [`tools`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 인수는 다음의 리스트를 받습니다.

* LangChain [`BaseTool`](https://reference.langchain.com/python/langchain-core/tools/base/BaseTool) 인스턴스([`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool)로 데코레이트된 함수)
* 적절한 타입 힌트와 독스트링이 있는 콜러블 객체(함수)
* 내장 제공자 도구를 나타내는 `dict`

이 인수는 더 이상 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode) 인스턴스를 받지 않습니다.

=== "v1(신규)"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather, search_web]
    )
    ```

=== "v0(이전)"

    ```python hl_lines="6"
    from langgraph.prebuilt import create_react_agent, ToolNode

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=ToolNode([check_weather, search_web])
    )
    ```

#### 도구 오류 처리하기

이제 `wrap_tool_call` 메서드를 구현하는 미들웨어로 도구 오류 처리를 설정할 수 있습니다.

=== "v1(신규)"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage

    @wrap_tool_call
    def handle_tool_errors(request, handler):
        """Handle tool execution errors with custom messages."""
        try:
            return handler(request)
        except Exception as e:
            # Only handle errors that occur during tool execution due to invalid inputs
            # that pass schema validation but fail at runtime (e.g., invalid SQL syntax).
            # Do NOT handle:
            # - Network failures (use tool retry middleware instead)
            # - Incorrect tool implementation errors (should bubble up)
            # - Schema mismatch errors (already auto-handled by the framework)
            #
            # Return a custom error message to the model
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({str(e)})",
                tool_call_id=request.tool_call["id"]
            )

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[check_weather, search_web],
        middleware=[handle_tool_errors]
    )
    ```

=== "v0(이전)"

    ```python hl_lines="13"
    from langgraph.prebuilt import create_react_agent, ToolNode
    from langchain.messages import ToolMessage

    def handle_tool_error(error: Exception) -> str:
        """Custom error handler function."""
        return f"Tool error: Please check your input and try again. ({str(error)})"

    agent = create_react_agent(
        model="claude-sonnet-4-6",
        tools=ToolNode(
            [check_weather, search_web],
            handle_tool_errors=handle_tool_error
        )
    )
    ```

### 구조화된 출력

#### 노드 변경

이전에는 구조화된 출력을 메인 에이전트와 별도의 노드에서 생성했습니다. 이제는 그렇지 않습니다.
메인 루프에서 구조화된 출력을 생성해 비용과 지연 시간을 줄입니다.

#### 도구 전략과 제공자 전략

v1에는 두 가지 새로운 구조화된 출력 전략이 있습니다.

* `ToolStrategy`는 인위적인 도구 호출을 사용해 구조화된 출력을 생성합니다
* `ProviderStrategy`는 제공자 네이티브 구조화된 출력 생성을 사용합니다

=== "v1(신규)"

    ```python hl_lines="15"
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy, ProviderStrategy
    from pydantic import BaseModel

    class OutputSchema(BaseModel):
        summary: str
        sentiment: str

    # Using ToolStrategy
    agent = create_agent(
        model="gpt-5.4-mini",
        tools=tools,
        # explicitly using tool strategy
        response_format=ToolStrategy(OutputSchema)
    )
    ```

=== "v0(이전)"

    ```python hl_lines="12 21"
    from langgraph.prebuilt import create_react_agent
    from pydantic import BaseModel

    class OutputSchema(BaseModel):
        summary: str
        sentiment: str

    agent = create_react_agent(
        model="gpt-5.4-mini",
        tools=tools,
        # using tool strategy by default with no option for provider strategy
        response_format=OutputSchema
    )

    # OR

    agent = create_react_agent(
        model="gpt-5.4-mini",
        tools=tools,
        # using a custom prompt to instruct the model to generate the output schema
        response_format=("please generate ...", OutputSchema)
    )
    ```

#### 프롬프트 방식 출력 제거

**프롬프트 방식 출력**은 더 이상 `response_format` 인수를 통해 지원되지 않습니다. 인위적인 도구 호출이나 제공자 네이티브 구조화된 출력 같은
전략에 비해 프롬프트 방식 출력은 그다지 신뢰할 만하지 않은 것으로 드러났습니다.

### 스트리밍 노드 이름 변경

에이전트에서 이벤트를 스트리밍할 때 노드의 목적을 더 잘 반영하도록 노드 이름이 `"agent"`에서 `"model"`로 변경되었습니다.

### 런타임 컨텍스트

에이전트를 호출할 때는 두 종류의 데이터를 전달하고 싶은 경우가 많습니다.

* 대화 내내 변하는 동적 상태(예: 메시지 이력)
* 대화 중에 변하지 않는 정적 컨텍스트(예: 사용자 메타데이터)

v1에서는 `invoke`와 `stream`에 `context` 매개변수를 설정해 정적 컨텍스트를 사용할 수 있습니다.

=== "v1(신규)"

    ```python hl_lines="14 19"
    from dataclasses import dataclass

    from langchain.agents import create_agent

    @dataclass
    class Context:
        user_id: str
        session_id: str

    agent = create_agent(
        model=model,
        tools=tools,
        context_schema=Context
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Hello"}]},
        context=Context(user_id="123", session_id="abc")
    )
    ```

=== "v0(이전)"

    ```python hl_lines="9 10 11 12 13 14"
    from langgraph.prebuilt import create_react_agent

    agent = create_react_agent(model, tools)

    # Pass context via configurable
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Hello"}]},
        config={
            "configurable": {
                "user_id": "123",
                "session_id": "abc"
            }
        }
    )
    ```

!!! note

    이전의 `config["configurable"]` 패턴은 하위 호환성을 위해 여전히 작동하지만, 새 애플리케이션이나 v1로 마이그레이션하는 애플리케이션에는 새로운 `context` 매개변수를 사용하는 것이 좋습니다.

---

## 표준 콘텐츠

v1에서는 메시지에 제공자에 구애받지 않는 표준 콘텐츠 블록이 생겼습니다. [`message.content_blocks`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.messages.BaseMessage.content_blocks)로 접근하면 여러 제공자에서 일관되고 타입이 지정된 뷰를 얻습니다. 기존 [`message.content`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage) 필드는 문자열이나 제공자 네이티브 구조에 대해 바뀌지 않습니다.

### 변경된 내용

- 정규화된 콘텐츠를 위한 메시지의 새 [`content_blocks`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage) 프로퍼티
- [메시지](../messages.md#standard-content-blocks)에 문서화된 표준화된 블록 형태
- `LC_OUTPUT_VERSION=v1` 또는 `output_version="v1"`을 통해 표준 블록을 `content`로 직렬화하는 선택 기능

### 표준화된 콘텐츠 읽기

=== "v1(신규)"

    ```python
    from langchain.chat_models import init_chat_model

    model = init_chat_model("gpt-5-nano")
    response = model.invoke("Explain AI")

    for block in response.content_blocks:
        if block["type"] == "reasoning":
            print(block.get("reasoning"))
        elif block["type"] == "text":
            print(block.get("text"))
    ```

=== "v0(이전)"

    ```python
    # Provider-native formats vary; you needed per-provider handling
    response = model.invoke("Explain AI")
    for item in response.content:
        if item.get("type") == "reasoning":
            ...  # OpenAI-style reasoning
        elif item.get("type") == "thinking":
            ...  # Anthropic-style thinking
        elif item.get("type") == "text":
            ...  # Text
    ```

### 멀티모달 메시지 만들기

=== "v1(신규)"

    ```python
    from langchain.messages import HumanMessage

    message = HumanMessage(content_blocks=[
        {"type": "text", "text": "Describe this image."},
        {"type": "image", "url": "https://example.com/image.jpg"},
    ])
    res = model.invoke([message])
    ```

=== "v0(이전)"

    ```python
    from langchain.messages import HumanMessage

    message = HumanMessage(content=[
        # Provider-native structure
        {"type": "text", "text": "Describe this image."},
        {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}},
    ])
    res = model.invoke([message])
    ```

### 블록 형태의 예

```python
# Text block
text_block = {
    "type": "text",
    "text": "Hello world",
}

# Image block
image_block = {
    "type": "image",
    "url": "https://example.com/image.png",
    "mime_type": "image/png",
}
```

자세한 내용은 콘텐츠 블록 [레퍼런스](../messages.md#content-block-reference)를 참고하세요.

### 표준 콘텐츠 직렬화하기

표준 콘텐츠 블록은 기본적으로 `content` 어트리뷰트에 **직렬화되지 않습니다**. `content` 어트리뷰트에서 표준 콘텐츠 블록에 접근해야 하면(예: 클라이언트에 메시지를 보낼 때) `content`로 직렬화하도록 선택할 수 있습니다.

=== "환경 변수"

    ```bash
    export LC_OUTPUT_VERSION=v1
    ```

=== "초기화 매개변수"

    ```python
    from langchain.chat_models import init_chat_model

    model = init_chat_model(
        "gpt-5-nano",
        output_version="v1",
    )
    ```

!!! note

    자세히 알아보려면 [메시지](../messages.md#message-content), [표준 콘텐츠 블록](../messages.md#standard-content-blocks), [멀티모달](../messages.md#multimodal)을 참고하세요.

---

## 호환성을 깨는 변경 사항

### 최소 Python 버전 상향

`langchain` 1.0과 `langchain-core` 1.0에는 Python 3.10 이상이 필요합니다. `langchain` 1.5와 `langchain-core` 1.8에서는 최소 버전이 Python 3.11로 올라갑니다. Python 3.9는 2025년 10월에 [지원이 종료](https://devguide.python.org/versions/)되었습니다.

### 채팅 모델의 반환 타입 업데이트

채팅 모델 호출의 반환 타입 시그니처가 [`BaseMessage`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage)에서 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)로 수정되었습니다. [`bind_tools`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/bind_tools)를 구현하는 사용자 지정 채팅 모델은 반환 시그니처를 업데이트해야 합니다.

=== "v1(신규)"

    ```python
    def bind_tools(
            ...
        ) -> Runnable[LanguageModelInput, AIMessage]:
    ```

=== "v0(이전)"

    ```python
    def bind_tools(
            ...
        ) -> Runnable[LanguageModelInput, BaseMessage]:
    ```

### OpenAI Responses API의 기본 메시지 형식

이제 `langchain-openai`는 Responses API와 상호작용할 때 기본적으로 응답 항목을 메시지 `content`에 저장합니다. 이전 동작으로 되돌리려면 `LC_OUTPUT_VERSION` 환경 변수를 `v0`으로 설정하거나, [`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI)를 인스턴스화할 때 `output_version="v0"`을 지정하세요.

```python
# Enforce previous behavior with output_version flag
model = ChatOpenAI(model="gpt-5.4-mini", output_version="v0")
```

### `langchain-anthropic`의 기본 `max_tokens`

이제 `langchain-anthropic`의 `max_tokens` 매개변수는 이전 기본값인 `1024` 대신 선택한 모델에 따라 더 높은 값을 기본으로 사용합니다. 이전 기본값에 의존했다면 `max_tokens=1024`를 명시적으로 설정하세요.

### `langchain-classic`으로 옮겨진 레거시 코드

표준 인터페이스와 에이전트라는 초점에서 벗어난 기존 기능은 [`langchain-classic`](https://pypi.org/project/langchain-classic) 패키지로 옮겨졌습니다. 핵심 `langchain` 패키지에서 사용할 수 있는 것과 `langchain-classic`으로 옮겨진 것에 대한 자세한 내용은 [단순화된 네임스페이스](#simplified-package) 절을 참고하세요.

### 사용 중단된 API 제거

이미 사용 중단되어 1.0에서 제거될 예정이던 메서드, 함수, 기타 객체가 삭제되었습니다.

### text 프로퍼티

이제 프로퍼티이므로 메시지 객체에서 `.text()` 메서드를 사용할 때는 괄호를 빼야 합니다.

```python
# Property access
text = response.text

# Deprecated method call
text = response.text()
```

기존 사용 패턴(즉 `.text()`)은 계속 작동하지만 이제 경고를 내보냅니다. 메서드 형태는 v2에서 제거됩니다.

### `AIMessage`에서 `example` 매개변수 제거

[`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체에서 `example` 매개변수가 제거되었습니다. 필요에 따라 추가 메타데이터를 전달하려면 `additional_kwargs`를 사용하도록 마이그레이션하는 것이 좋습니다.

## 사소한 변경

- 이제 `AIMessageChunk` 객체에는 스트림의 마지막 청크를 나타내는 `'last'` 위치가 있는 `chunk_position` 어트리뷰트가 포함됩니다. 덕분에 스트리밍된 메시지를 더 명확하게 처리할 수 있습니다. 마지막 청크가 아니면 `chunk_position`은 `None`입니다.
- 이제 `LanguageModelOutputVar`의 타입은 [`BaseMessage`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage) 대신 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)입니다.
- 메시지 청크를 병합하는 로직(`AIMessageChunk.add`)이 병합된 청크의 최종 ID를 더 정교하게 선택하도록 업데이트되었습니다. LangChain이 생성한 ID보다 제공자가 할당한 ID를 우선합니다.
- 이제 기본적으로 `utf-8` 인코딩으로 파일을 엽니다.
- 이제 표준 테스트가 멀티모달 콘텐츠 블록을 사용합니다.

## 보관된 문서

이전 문서는 참고용으로 보관되어 있습니다.

- [v0.3 문서 콘텐츠](https://github.com/langchain-ai/langchain/tree/v0.3/docs/docs)
- [v0.3 API 레퍼런스](https://reference.langchain.com/v0.3/python/)
