<!-- 원문: https://docs.langchain.com/oss/python/langchain/short-term-memory | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 단기 메모리

## 개요

메모리는 이전 상호작용에 대한 정보를 기억하는 시스템입니다. AI 에이전트가 이전 상호작용을 기억하고, 피드백에서 배우고, 사용자 선호에 맞출 수 있게 해 주므로 메모리는 매우 중요합니다. 에이전트가 많은 사용자 상호작용이 있는 더 복잡한 작업을 다룰수록 효율성과 사용자 만족 모두에 이 역량이 필수적입니다.

단기 메모리를 사용하면 애플리케이션이 단일 스레드나 대화 안에서 이전 상호작용을 기억할 수 있습니다.

!!! note

    스레드는 이메일이 하나의 대화로 메시지를 묶는 것과 비슷하게 한 세션의 여러 상호작용을 정리합니다.

대화 이력은 단기 메모리의 가장 흔한 형태입니다. 긴 대화는 오늘날의 LLM에 어려운 과제입니다. 전체 이력이 LLM의 컨텍스트 윈도에 들어가지 않아 컨텍스트가 유실되거나 오류가 발생할 수 있습니다.

모델이 전체 컨텍스트 길이를 지원하더라도 대부분의 LLM은 긴 컨텍스트에서 여전히 성능이 떨어집니다. 오래되거나 주제에서 벗어난 콘텐츠에 "주의가 분산"되고, 응답 시간이 느려지고 비용도 늘어납니다.

채팅 모델은 지시(시스템 메시지)와 입력(사람 메시지)을 포함하는 [메시지](messages.md)로 컨텍스트를 받습니다. 채팅 애플리케이션에서는 사람의 입력과 모델의 응답이 번갈아 나타나므로 시간이 지날수록 메시지 리스트가 길어집니다. 컨텍스트 윈도는 제한되어 있으므로, 많은 애플리케이션은 오래된 정보를 제거하거나 "잊는" 기법을 사용하면 도움이 됩니다.

!!! tip

    **대화를 넘어서** 정보를 기억해야 하나요? [장기 메모리](long-term-memory.md)를 사용해 여러 스레드와 세션에 걸쳐 사용자별 또는 애플리케이션 수준의 데이터를 저장하고 불러오세요.

## 사용법

에이전트에 단기 메모리(스레드 수준 지속성)를 추가하려면 에이전트를 만들 때 `checkpointer`를 지정해야 합니다.

!!! info

    LangChain의 에이전트는 단기 메모리를 에이전트 상태의 일부로 관리합니다.

    이를 그래프의 상태에 저장하므로, 에이전트는 서로 다른 스레드를 분리하면서도 주어진 대화의 전체 컨텍스트에 접근할 수 있습니다.

    상태는 체크포인터를 사용해 데이터베이스(또는 메모리)에 저장되므로 스레드를 언제든 재개할 수 있습니다.

    단기 메모리는 에이전트가 호출되거나 단계(도구 호출 등)가 완료될 때 업데이트되고, 상태는 각 단계가 시작될 때 읽힙니다.

=== "Google"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "OpenAI"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "Anthropic"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "OpenRouter"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "Fireworks"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "Baseten"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "Ollama"

    ```python hl_lines="2 13 19 26"
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

=== "Vercel AI Gateway"

    ```python hl_lines="5 22 28 35"
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    def get_user_info() -> str:
        """Look up information about the current user."""
        return "No user profile on file."

    agent = create_agent(
        model=gateway_model,
        tools=[get_user_info],
        checkpointer=InMemorySaver(),
    )

    thread_config = {"configurable": {"thread_id": "1"}}
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Hi! My name is Bob."}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "Hi Bob! Nice to see you here. How are you doing?"

    response = agent.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        thread_config,
    )["messages"][-1].content

    print(response)  # "You are Bob!"
    ```

- **[예제 트레이스 보기](https://smith.langchain.com/public/0ef3450f-b19a-4407-91fa-cc4f16da89a3/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

### 프로덕션에서

프로덕션에서는 데이터베이스 기반 체크포인터를 사용합니다.

=== "pip"

    ```bash
    pip install -U langgraph-checkpoint-postgres "psycopg[binary]"
    ```

=== "uv"

    ```bash
    uv add langgraph-checkpoint-postgres "psycopg[binary]"
    ```

!!! note

    기본적으로 `langgraph-checkpoint-postgres`는 엑스트라 없이 `psycopg`(Psycopg 3)를 설치합니다. 위 설치 명령은 대부분의 사용자에게 권장되는 `psycopg[binary]`를 추가합니다. 다른 옵션은 [Psycopg 설치 문서](https://www.psycopg.org/psycopg3/docs/basic/install.html)를 참고하세요.

```python hl_lines="2 14"
from langchain.agents import create_agent
from langgraph.checkpoint.postgres import PostgresSaver

def get_user_info() -> str:
    """Look up information about the current user."""
    return "No user profile on file."

DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"
with PostgresSaver.from_conn_string(DB_URI) as checkpointer:
    checkpointer.setup() # auto create tables in PostgreSQL
    agent = create_agent(
        "gpt-6.1-sol",
        tools=[get_user_info],
        checkpointer=checkpointer,
    )
```

!!! note

    SQLite, Postgres, Azure Cosmos DB를 포함한 더 많은 체크포인터 옵션은 지속성 문서의 [체크포인터 라이브러리 목록](https://docs.langchain.com/oss/python/langgraph/checkpointers#checkpointer-libraries)을 참고하세요.

## 에이전트 메모리 사용자 지정하기

기본적으로 에이전트는 [`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState)를 사용해 단기 메모리, 구체적으로는 `messages` 키를 통한 대화 이력을 관리합니다.

[`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState)를 확장해 필드를 추가할 수 있습니다. 사용자 지정 상태 스키마는 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema) 매개변수로 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달합니다.

```python hl_lines="5 6 7 12 20 21"
from langchain.agents import create_agent, AgentState
from langgraph.checkpoint.memory import InMemorySaver

class CustomAgentState(AgentState):
    user_id: str
    preferences: dict

agent = create_agent(
    "gpt-6.1-sol",
    tools=[get_user_info],
    state_schema=CustomAgentState,
    checkpointer=InMemorySaver(),
)

# Custom state can be passed in invoke
result = agent.invoke(
    {
        "messages": [{"role": "user", "content": "Hello"}],
        "user_id": "user_123",
        "preferences": {"theme": "dark"}
    },
    {"configurable": {"thread_id": "1"}})
```

## 흔한 패턴

[단기 메모리](#usage)를 활성화하면 긴 대화가 LLM의 컨텍스트 윈도를 초과할 수 있습니다. 일반적인 해결 방법은 다음과 같습니다.

- **[메시지 자르기](#trim-messages)**

    (LLM을 호출하기 전에) 처음이나 마지막 N개 메시지를 제거합니다

- **[메시지 삭제하기](#delete-messages)**

    이전 체크포인트를 바꾸지 않고 현재 그래프 상태에서 메시지를 제거합니다.

- **[메시지 요약하기](#summarize-messages)**

    이력의 앞부분 메시지를 요약하고 요약본으로 대체합니다

- **사용자 지정 전략**

    사용자 지정 전략(예: 메시지 필터링 등)

이렇게 하면 에이전트가 LLM의 컨텍스트 윈도를 초과하지 않으면서 대화를 추적할 수 있습니다.

### 메시지 잘라 내기

대부분의 LLM에는 지원되는 최대 컨텍스트 윈도(토큰 단위)가 있습니다.

메시지를 언제 잘라 낼지 결정하는 한 가지 방법은 메시지 이력의 토큰 수를 세고 한도에 가까워지면 자르는 것입니다. LangChain을 사용한다면 메시지 자르기 유틸리티를 사용해 리스트에서 유지할 토큰 수와, 경계를 처리하는 데 사용할 `strategy`(예: 마지막 `max_tokens`개 유지)를 지정할 수 있습니다.

에이전트에서 메시지 이력을 자르려면 [`@before_model`](https://reference.langchain.com/python/langchain/agents/middleware/types/before_model) 미들웨어 데코레이터를 사용합니다.

```python
from langchain.messages import RemoveMessage
from langgraph.graph.message import REMOVE_ALL_MESSAGES
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent, AgentState
from langchain.agents.middleware import before_model
from langgraph.runtime import Runtime
from langchain_core.runnables import RunnableConfig
from typing import Any

@before_model
def trim_messages(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
    """Keep only the last few messages to fit context window."""
    messages = state["messages"]

    if len(messages) <= 3:
        return None  # No changes needed

    first_msg = messages[0]
    recent_messages = messages[-3:] if len(messages) % 2 == 0 else messages[-4:]
    new_messages = [first_msg] + recent_messages

    return {
        "messages": [
            RemoveMessage(id=REMOVE_ALL_MESSAGES),
            *new_messages
        ]
    }

agent = create_agent(
    "gpt-6.1-sol",
    tools=[...],
    middleware=[trim_messages],
    checkpointer=InMemorySaver(),
)

config: RunnableConfig = {"configurable": {"thread_id": "1"}}

agent.invoke({"messages": "hi, my name is bob"}, config)
agent.invoke({"messages": "write a short poem about cats"}, config)
agent.invoke({"messages": "now do the same but for dogs"}, config)
final_response = agent.invoke({"messages": "what's my name?"}, config)

final_response["messages"][-1].pretty_print()
"""
================================== Ai Message ==================================

Your name is Bob. You told me that earlier.
If you'd like me to call you a nickname or use a different name, just say the word.
"""
```

### 메시지 삭제하기

메시지 이력을 관리하기 위해 그래프 상태에서 메시지를 삭제할 수 있습니다.

특정 메시지를 제거하거나 전체 메시지 이력을 비우고 싶을 때 유용합니다.

그래프 상태에서 메시지를 삭제하려면 `RemoveMessage`를 사용합니다.

`RemoveMessage`가 작동하려면 [`add_messages`](https://reference.langchain.com/python/langgraph/graph/message/add_messages) [리듀서](https://docs.langchain.com/oss/python/langgraph/graph-api#reducers)가 있는 상태 키를 사용해야 합니다.

기본 [`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState)가 이를 제공합니다.

특정 메시지를 제거하려면 다음과 같이 합니다.

```python hl_lines="1 7"
from langchain.messages import RemoveMessage

def delete_messages(state):
    messages = state["messages"]
    if len(messages) > 2:
        # remove the earliest two messages
        return {"messages": [RemoveMessage(id=m.id) for m in messages[:2]]}
```

**모든** 메시지를 제거하려면 다음과 같이 합니다.

```python hl_lines="1 4"
from langgraph.graph.message import REMOVE_ALL_MESSAGES

def delete_messages(state):
    return {"messages": [RemoveMessage(id=REMOVE_ALL_MESSAGES)]}
```

!!! warning

    메시지를 삭제할 때는 결과로 남는 메시지 이력이 유효한지 **반드시 확인하세요**. 사용하는 LLM 제공자의 제한을 확인하세요. 예를 들면 다음과 같습니다.

    * 일부 제공자는 메시지 이력이 `user` 메시지로 시작할 것을 요구합니다.
    * 대부분의 제공자는 도구 호출이 있는 `assistant` 메시지 뒤에 해당하는 `tool` 결과 메시지가 이어질 것을 요구합니다.

```python
from langchain.messages import RemoveMessage
from langchain.agents import create_agent, AgentState
from langchain.agents.middleware import after_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.runtime import Runtime
from langchain_core.runnables import RunnableConfig

@after_model
def delete_old_messages(state: AgentState, runtime: Runtime) -> dict | None:
    """Remove old messages to keep conversation manageable."""
    messages = state["messages"]
    if len(messages) > 2:
        # remove the earliest two messages
        return {"messages": [RemoveMessage(id=m.id) for m in messages[:2]]}
    return None

agent = create_agent(
    "gpt-5-nano",
    tools=[...],
    system_prompt="Please be concise and to the point.",
    middleware=[delete_old_messages],
    checkpointer=InMemorySaver(),
)

config: RunnableConfig = {"configurable": {"thread_id": "1"}}

for event in agent.stream(
    {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
    config,
    stream_mode="values",
    version="v2",
):
    print([(message.type, message.content) for message in event["data"]["messages"]])

for event in agent.stream(
    {"messages": [{"role": "user", "content": "write a short poem about cats"}]},
    config,
    stream_mode="values",
    version="v2",
):
    print([(message.type, message.content) for message in event["data"]["messages"]])

for event in agent.stream(
    {"messages": [{"role": "user", "content": "what's my name?"}]},
    config,
    stream_mode="values",
    version="v2",
):
    print([(message.type, message.content) for message in event["data"]["messages"]])
```

```
[('human', "hi! I'm bob")]
[('human', "hi! I'm bob"), ('ai', 'Hi Bob! Nice to meet you. How can I help you today? I can answer questions, brainstorm ideas, draft text, explain things, or help with code.')]
[('human', "hi! I'm bob"), ('ai', 'Hi Bob! Nice to meet you. How can I help you today? I can answer questions, brainstorm ideas, draft text, explain things, or help with code.'), ('human', "write a short poem about cats")]
[('human', "hi! I'm bob"), ('ai', 'Hi Bob! Nice to meet you. How can I help you today? I can answer questions, brainstorm ideas, draft text, explain things, or help with code.'), ('human', "write a short poem about cats"), ('ai', 'There once was a cat on a wall, Who barely moved at all...')]
[('human', 'write a short poem about cats'), ('ai', 'There once was a cat on a wall, Who barely moved at all...')]
[('human', 'write a short poem about cats'), ('ai', 'There once was a cat on a wall, Who barely moved at all...'), ('human', "what's my name?")]
[('human', 'write a short poem about cats'), ('ai', 'There once was a cat on a wall, Who barely moved at all...'), ('human', "what's my name?"), ('ai', "I don't know your name - you haven't told me!")]
[('human', "what's my name?"), ('ai', "I don't know your name - you haven't told me!")]
```

### 메시지 요약하기

위에서 본 것처럼 메시지를 자르거나 제거하면 메시지 큐를 추려 내면서 정보를 잃을 수 있다는 문제가 있습니다.
그래서 일부 애플리케이션에는 채팅 모델로 메시지 이력을 요약하는 더 정교한 접근법이 유리합니다.

![요약](../../langchain/img/summary.png.webp)

에이전트에서 메시지 이력을 요약하려면 내장 [``SummarizationMiddleware``](middleware/overview.md)를 사용합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware
from langgraph.checkpoint.memory import InMemorySaver
from langchain_core.runnables import RunnableConfig

checkpointer = InMemorySaver()

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[...],
    middleware=[
        SummarizationMiddleware(
            model="gpt-5.4-mini",
            trigger=("tokens", 4000),
            keep=("messages", 20)
        )
    ],
    checkpointer=checkpointer,
)

config: RunnableConfig = {"configurable": {"thread_id": "1"}}
agent.invoke({"messages": "hi, my name is bob"}, config)
agent.invoke({"messages": "write a short poem about cats"}, config)
agent.invoke({"messages": "now do the same but for dogs"}, config)
final_response = agent.invoke({"messages": "what's my name?"}, config)

final_response["messages"][-1].pretty_print()
"""
================================== Ai Message ==================================

Your name is Bob!
"""
```

더 많은 설정 옵션은 [`SummarizationMiddleware`](middleware/overview.md)를 참고하세요.

## 메모리 접근하기

여러 가지 방법으로 에이전트의 단기 메모리(상태)에 접근하고 수정할 수 있습니다.

### 도구

#### 도구에서 단기 메모리 읽기

(`ToolRuntime` 타입의) `runtime` 매개변수를 사용해 도구에서 단기 메모리(상태)에 접근합니다.

`runtime` 매개변수는 도구 시그니처에서 숨겨지지만(따라서 모델은 보지 못함), 도구는 이를 통해 상태에 접근할 수 있습니다.

```python
from langchain.agents import create_agent, AgentState
from langchain.tools import tool, ToolRuntime

class CustomState(AgentState):
    user_id: str

@tool
def get_user_info(
    runtime: ToolRuntime
) -> str:
    """Look up user info."""
    user_id = runtime.state["user_id"]
    return "User is John Smith" if user_id == "user_123" else "Unknown user"

agent = create_agent(
    model="gpt-5-nano",
    tools=[get_user_info],
    state_schema=CustomState,
)

result = agent.invoke({
    "messages": "look up user information",
    "user_id": "user_123"
})
print(result["messages"][-1].content)
# > User is John Smith.
```

#### 도구에서 단기 메모리 쓰기

실행 중에 에이전트의 단기 메모리(상태)를 수정하려면 도구에서 상태 업데이트를 직접 반환할 수 있습니다.

중간 결과를 저장하거나 이후 도구나 프롬프트에서 정보를 사용할 수 있게 하는 데 유용합니다.

```python hl_lines="9 22 53"
from langchain.tools import tool, ToolRuntime
from langchain_core.runnables import RunnableConfig
from langchain.messages import ToolMessage
from langchain.agents import create_agent, AgentState
from langgraph.types import Command
from pydantic import BaseModel

class CustomState(AgentState):
    user_name: str

class CustomContext(BaseModel):
    user_id: str

@tool
def update_user_info(
    runtime: ToolRuntime[CustomContext, CustomState],
) -> Command:
    """Look up and update user info."""
    user_id = runtime.context.user_id
    name = "John Smith" if user_id == "user_123" else "Unknown user"
    return Command(update={
        "user_name": name,
        # update the message history
        "messages": [
            ToolMessage(
                "Successfully looked up user information",
                tool_call_id=runtime.tool_call_id
            )
        ]
    })

@tool
def greet(
    runtime: ToolRuntime[CustomContext, CustomState]
) -> str | Command:
    """Use this to greet the user once you found their info."""
    user_name = runtime.state.get("user_name", None)
    if user_name is None:
       return Command(update={
            "messages": [
                ToolMessage(
                    "Please call the 'update_user_info' tool it will get and update the user's name.",
                    tool_call_id=runtime.tool_call_id
                )
            ]
        })
    return f"Hello {user_name}!"

agent = create_agent(
    model="gpt-5-nano",
    tools=[update_user_info, greet],
    state_schema=CustomState,
    context_schema=CustomContext,
)

agent.invoke(
    {"messages": [{"role": "user", "content": "greet the user"}]},
    context=CustomContext(user_id="user_123"),
)
```

### 프롬프트

미들웨어에서 단기 메모리(상태)에 접근해 대화 이력이나 사용자 지정 상태 필드에 따라 동적 프롬프트를 만듭니다.

```python
from langchain.agents import create_agent
from typing import TypedDict
from langchain.agents.middleware import dynamic_prompt, ModelRequest

class CustomContext(TypedDict):
    user_name: str

def get_weather(city: str) -> str:
    """Get the weather in a city."""
    return f"The weather in {city} is always sunny!"

@dynamic_prompt
def dynamic_system_prompt(request: ModelRequest) -> str:
    user_name = request.runtime.context["user_name"]
    system_prompt = f"You are a helpful assistant. Address the user as {user_name}."
    return system_prompt

agent = create_agent(
    model="gpt-5-nano",
    tools=[get_weather],
    middleware=[dynamic_system_prompt],
    context_schema=CustomContext,
)

result = agent.invoke(
    {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
    context=CustomContext(user_name="John Smith"),
)
for msg in result["messages"]:
    msg.pretty_print()

```

```shell title="Output"
================================ Human Message =================================

What is the weather in SF?
================================== Ai Message ==================================
Tool Calls:
  get_weather (call_WFQlOGn4b2yoJrv7cih342FG)
 Call ID: call_WFQlOGn4b2yoJrv7cih342FG
  Args:
    city: San Francisco
================================= Tool Message =================================
Name: get_weather

The weather in San Francisco is always sunny!
================================== Ai Message ==================================

Hi John Smith, the weather in San Francisco is always sunny!
```

### 모델 호출 전

[`@before_model`](https://reference.langchain.com/python/langchain/agents/middleware/types/before_model) 미들웨어에서 단기 메모리(상태)에 접근해 모델 호출 전에 메시지를 처리합니다.

```mermaid
%%{
    init: {
        "fontFamily": "monospace",
        "flowchart": {
        "curve": "basis"
        }
    }
}%%
graph TD
    S(["`\_\_start\_\_`"])
    PRE(before_model)
    MODEL(model)
    TOOLS(tools)
    END(["`\_\_end\_\_`"])
    S --> PRE
    PRE --> MODEL
    MODEL -.-> TOOLS
    MODEL -.-> END
    TOOLS --> PRE
    classDef blueHighlight fill:#E5F4FF,stroke:#006DDD,color:#030710;
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68;
    class S blueHighlight;
    class END blueHighlight;
    class PRE,MODEL,TOOLS neutral;
```

```python
from langchain.messages import RemoveMessage
from langgraph.graph.message import REMOVE_ALL_MESSAGES
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent, AgentState
from langchain.agents.middleware import before_model
from langchain_core.runnables import RunnableConfig
from langgraph.runtime import Runtime
from typing import Any

@before_model
def trim_messages(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
    """Keep only the last few messages to fit context window."""
    messages = state["messages"]

    if len(messages) <= 3:
        return None  # No changes needed

    first_msg = messages[0]
    recent_messages = messages[-3:] if len(messages) % 2 == 0 else messages[-4:]
    new_messages = [first_msg] + recent_messages

    return {
        "messages": [
            RemoveMessage(id=REMOVE_ALL_MESSAGES),
            *new_messages
        ]
    }

agent = create_agent(
    "gpt-5-nano",
    tools=[],
    middleware=[trim_messages],
    checkpointer=InMemorySaver()
)

config: RunnableConfig = {"configurable": {"thread_id": "1"}}

agent.invoke({"messages": "hi, my name is bob"}, config)
agent.invoke({"messages": "write a short poem about cats"}, config)
agent.invoke({"messages": "now do the same but for dogs"}, config)
final_response = agent.invoke({"messages": "what's my name?"}, config)

final_response["messages"][-1].pretty_print()
"""
================================== Ai Message ==================================

Your name is Bob. You told me that earlier.
If you'd like me to call you a nickname or use a different name, just say the word.
"""
```

### 모델 호출 후

[`@after_model`](https://reference.langchain.com/python/langchain/agents/middleware/types/after_model) 미들웨어에서 단기 메모리(상태)에 접근해 모델 호출 후에 메시지를 처리합니다.

```mermaid
%%{
    init: {
        "fontFamily": "monospace",
        "flowchart": {
        "curve": "basis"
        }
    }
}%%
graph TD
    S(["`__start__`"])
    MODEL(model)
    POST(after_model)
    TOOLS(tools)
    END(["`__end__`"])
    S --> MODEL
    MODEL --> POST
    POST -.-> END
    POST -.-> TOOLS
    TOOLS --> MODEL
    classDef blueHighlight fill:#E5F4FF,stroke:#006DDD,color:#030710;
    classDef greenHighlight fill:#F6FFDB,stroke:#6E8900,color:#2E3900;
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68;
    class S blueHighlight;
    class END blueHighlight;
    class POST greenHighlight;
    class MODEL,TOOLS neutral;
```

```python
from langchain.messages import RemoveMessage
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent, AgentState
from langchain.agents.middleware import after_model
from langgraph.runtime import Runtime

@after_model
def validate_response(state: AgentState, runtime: Runtime) -> dict | None:
    """Remove messages containing sensitive words."""
    STOP_WORDS = ["password", "secret"]
    last_message = state["messages"][-1]
    if any(word in last_message.content for word in STOP_WORDS):
        return {"messages": [RemoveMessage(id=last_message.id)]}
    return None

agent = create_agent(
    model="gpt-5-nano",
    tools=[],
    middleware=[validate_response],
    checkpointer=InMemorySaver(),
)
```
