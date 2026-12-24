<!-- 원문: https://docs.langchain.com/oss/python/langchain/test/unit-testing | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 단위 테스트

가짜 채팅 모델과 인메모리 지속성을 사용해 API 호출 없이 에이전트 로직을 테스트합니다.

단위 테스트는 에이전트의 작고 결정적인 부분을 격리해서 실행합니다. 실제 LLM을 인메모리 페이크(픽스처라고도 함)로 대체하면 정확한 응답(텍스트, 도구 호출, 오류)을 스크립트로 작성할 수 있으므로, 테스트가 API 키 없이 빠르고 무료이며 반복 가능해집니다.

## 모의 채팅 모델

LangChain은 텍스트 응답을 모의하기 위한 [`GenericFakeChatModel`](https://reference.langchain.com/python/langchain-core/language_models/fake_chat_models/GenericFakeChatModel)을 제공합니다. 응답([`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체나 문자열)의 이터레이터를 받아 호출마다 하나씩 반환합니다. 일반 사용과 스트리밍 사용을 모두 지원합니다.

```python
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain.messages import AIMessage, ToolCall

model = GenericFakeChatModel(messages=iter([
    AIMessage(content="", tool_calls=[ToolCall(name="foo", args={"bar": "baz"}, id="call_1")]),
    "bar"
]))

model.invoke("hello")
# AIMessage(content='', ..., tool_calls=[{'name': 'foo', 'args': {'bar': 'baz'}, 'id': 'call_1', 'type': 'tool_call'}])
```

모델을 다시 호출하면 이터레이터의 다음 항목을 반환합니다.

```python
model.invoke("hello, again!")
# AIMessage(content='bar', ...)
```

## `FakeListChatModel`로 일반 텍스트 반환하기

텍스트 응답만 필요한 테스트에는 `FakeListChatModel`을 사용하세요. 문자열 리스트를 받으므로 `AIMessage` 객체를 생성할 필요가 없습니다.

```python
from langchain_core.language_models import FakeListChatModel

model = FakeListChatModel(responses=["Paris", "The Eiffel Tower"])

model.invoke("What is the capital of France?")
# AIMessage(content='Paris', ...)

model.invoke("What is a famous landmark there?")
# AIMessage(content='The Eiffel Tower', ...)
```

`FakeListChatModel`은 응답을 순환합니다. 리스트의 항목 수보다 많이 호출하면 첫 번째 응답부터 다시 시작합니다. 도구 호출처럼 각 턴을 정확히 제어해야 할 때는 `GenericFakeChatModel`을 사용하세요.

## 도구 호출 루프 테스트하기

에이전트는 일반적으로 도구를 호출한 다음 결과를 사용해 답합니다. 이 루프를 스크립트로 작성하려면 가짜 모델에 도구 호출과 최종 답변, 두 가지 응답을 제공하세요.

`GenericFakeChatModel`은 도구를 전달할 때 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)가 호출하는 `bind_tools`를 구현하지 않습니다. `bind_tools`가 모델을 그대로 반환하도록 서브클래스를 만드세요.

```python
from langchain.agents import create_agent
from langchain.messages import AIMessage, HumanMessage, ToolCall
from langchain.tools import tool
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel

class FakeToolCallingModel(GenericFakeChatModel):
    def bind_tools(self, tools, **kwargs):
        return self

@tool
def get_weather(city: str) -> str:
    """Get the weather for a city."""
    return f"72°F and sunny in {city}"

def test_agent_calls_tool_then_answers():
    model = FakeToolCallingModel(messages=iter([
        # Turn 1: the model calls the tool
        AIMessage(
            content="",
            tool_calls=[ToolCall(name="get_weather", args={"city": "Tokyo"}, id="call_1")],
        ),
        # Turn 2: the model answers using the tool result
        AIMessage(content="It is 72°F and sunny in Tokyo."),
    ]))
    agent = create_agent(model, tools=[get_weather])

    result = agent.invoke({"messages": [HumanMessage(content="Weather in Tokyo?")]})

    tool_call_messages = [
        m for m in result["messages"] if isinstance(m, AIMessage) and m.tool_calls
    ]
    assert len(tool_call_messages) == 1
    assert tool_call_messages[0].tool_calls[0]["name"] == "get_weather"
    assert "Tokyo" in result["messages"][-1].text
```

## pytest 픽스처로 가짜 모델 공유하기

여러 테스트에서 가짜 모델을 재사용하려면 `pytest` 픽스처에서 반환하세요. 이 예제는 이전 절의 `FakeToolCallingModel`과 `get_weather`를 사용합니다.

```python
import pytest
from langchain.agents import create_agent
from langchain.messages import AIMessage, HumanMessage, ToolCall

@pytest.fixture
def weather_model():
    return FakeToolCallingModel(messages=iter([
        AIMessage(
            content="",
            tool_calls=[ToolCall(name="get_weather", args={"city": "Tokyo"}, id="call_1")],
        ),
        AIMessage(content="It is 72°F and sunny in Tokyo."),
    ]))

def test_tool_is_called(weather_model):
    agent = create_agent(weather_model, tools=[get_weather])
    result = agent.invoke({"messages": [HumanMessage(content="Weather in Tokyo?")]})
    tool_call_messages = [
        m for m in result["messages"] if isinstance(m, AIMessage) and m.tool_calls
    ]
    assert tool_call_messages[0].tool_calls[0]["name"] == "get_weather"

def test_final_response(weather_model):
    agent = create_agent(weather_model, tools=[get_weather])
    result = agent.invoke({"messages": [HumanMessage(content="Weather in Tokyo?")]})
    assert "Tokyo" in result["messages"][-1].text
```

!!! note

    `GenericFakeChatModel`은 이터레이터에서 응답을 읽으며, 소진된 이터레이터는 재사용할 수 없습니다. 픽스처를 테스트마다 새 모델을 만드는 기본 `function` 스코프로 유지하세요. `module`이나 `session` 스코프는 이터레이터 하나를 공유하므로, 이터레이터가 소진되면 이후 테스트가 실패합니다.

## InMemorySaver 체크포인터

테스트 중에 지속성을 활성화하려면 [`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver) 체크포인터를 사용할 수 있습니다. 여러 턴을 시뮬레이션해 상태에 의존하는 동작을 테스트할 수 있습니다.

```python
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent
from langchain.messages import HumanMessage

agent = create_agent(
    model,
    tools=[],
    checkpointer=InMemorySaver()
)

# First invocation
agent.invoke(
    {"messages": [HumanMessage(content="I live in Sydney, Australia")]},
    config={"configurable": {"thread_id": "session-1"}}
)

# Second invocation: the first message is persisted (Sydney location), so the model returns GMT+10 time
agent.invoke(
    {"messages": [HumanMessage(content="What's my local time?")]},
    config={"configurable": {"thread_id": "session-1"}}
)
```

## 다음 단계

실제 모델 제공자 API로 에이전트를 테스트하는 방법은 [통합 테스트](integration-testing.md)에서 알아보세요.
