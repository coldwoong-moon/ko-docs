<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/agent-integration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Lens를 에이전트 프레임워크와 통합하기

Agent Memory, Agent Playbooks, Context Gateway 전반에 걸쳐 LangGraph, OpenAI Agents SDK, Google ADK, 자체 에이전트 루프를 Lens로 추적합니다.

Lens에서 에이전트 실행을 추적하려면 실행을 감싸는 턴을 여세요. 메모리 회상이나 모델 호출과 같이 에이전트가 실행 안에서 수행하는 각 단계가 그 턴에 기록됩니다. 턴과 단계에 대한 자세한 내용은 [Lens 개념](concepts.md)을 참고하세요.

시작하기 전에 [빠른 시작](quickstart.md#configure-the-sdk)에서 Lens 연결 값을 가져오세요. 프레임워크 예제에는 `OPENAI_API_KEY`와 같은 모델 공급자 키도 필요합니다.

## 턴을 여는 위치

| 프레임워크 | 턴으로 감쌀 대상 |
| --------- | -------------------- |
| LangGraph | `app.invoke()` 또는 `app.ainvoke()`. Iris 서비스가 연결되어 있으면 `attach()`가 턴을 대신 엽니다. |
| OpenAI Agents SDK | `Runner.run()` |
| Google Agent Development Kit(ADK) | `runner.run_async()` |
| 자체 루프 | 메시지 하나를 처리하는 핸들러 |

턴 안의 모델 호출을 추적하려면 `redis-iris[llm-tracing]`을 설치하고 시작할 때 `lens.init()`을 호출하세요. [모델 호출 추적하기](instrument.md#trace-model-calls)를 참고하세요.

## 여러 Iris 서비스에 걸쳐 턴 하나 추적하기

에이전트가 Agent Memory, Agent Playbooks, Context Gateway를 사용하는 경우, 하나의 Lens 턴에서 각 Iris 서비스가 에이전트의 응답에 어떻게 기여했는지 볼 수 있습니다. 이 예제에는 각 Iris 서비스의 연결 값이 필요합니다.

`workflows.turn()`은 모델 전에 각 서비스의 컨텍스트 단계를 실행하고, 모델 후에 각 서비스의 기록(write-back)을 실행합니다. 모든 서비스 호출이 턴에 합류합니다.

=== "Python"

    ```python
    from redis_iris import Iris, lens, workflows
    from redis_iris.hooks import stack

    lens.init(agent_id="support-bot")

    iris = Iris.from_env()
    memory = iris.agent_memory(assistant_id="support-bot")
    playbook = iris.agent_playbooks()
    gateway = iris.context_gateway()

    hooks = stack(memory.hooks(), playbook.disclosure(audience="support"))

    def run_agent(context, message, tools):
        # Your model and tool loop goes here. It receives the Iris context and tools.
        return "Your refund was issued on May 2."

    def handle(owner, message, thread_id):
        with lens.turn(thread_id, user_id=owner) as outer:
            with workflows.turn(hooks, message, owner=owner, session=thread_id) as turn:
                tools = [*gateway.model_tools(), *hooks.tools()]
                answer = run_agent(turn.context, message, tools)
                turn.record(answer)
            outer.set_outcome("completed")
        return answer

    print(handle("user-1042", "Where can I see my refund status?", "thread-1"))
    ```

턴에는 메모리 회상과 Agent Playbooks 발견, 이어서 에이전트가 수행하는 Context Gateway 도구 호출, 그리고 기록이 표시됩니다. 비동기 코드에서는 `workflows.aturn()`이 서비스의 컨텍스트 단계를 동시에 실행합니다. 결과는 바깥쪽 `lens.turn()`이 설정합니다. 턴이 이미 열려 있으면 `workflows.turn()`과 `attach()`는 새 턴을 시작하지 않고 그 턴에 단계를 추가합니다.

## LangGraph

LangGraph와 LangChain OpenAI 통합을 설치합니다.

```bash
python -m pip install 'redis-iris[llm-tracing]' langgraph langchain-openai
```

그래프 실행을 `lens.turn()`으로 감쌉니다. LangGraph의 스레드 ID는 대화를 식별하므로 이를 Lens 세션 ID로 전달합니다.

=== "Python"

    ```python
    from langchain_openai import ChatOpenAI
    from langgraph.graph import END, START, MessagesState, StateGraph

    from redis_iris import lens

    lens.init(agent_id="support-bot")
    model = ChatOpenAI(model="gpt-4o-mini")

    def assistant(state: MessagesState):
        return {"messages": [model.invoke(state["messages"])]}

    graph = StateGraph(MessagesState)
    graph.add_node("assistant", assistant)
    graph.add_edge(START, "assistant")
    graph.add_edge("assistant", END)
    app = graph.compile()

    thread_id = "thread-1"
    with lens.turn(thread_id, user_id="user-1042") as turn:
        result = app.invoke(
            {"messages": [("user", "Where can I see my refund status?")]},
            {"configurable": {"thread_id": thread_id}},
        )
        turn.set_outcome("completed")

    print(result["messages"][-1].content)
    ```

그래프의 각 모델 호출이 토큰 수와 함께 턴에 합류합니다.

### Iris 서비스 연결하기

그래프가 Agent Memory 또는 Agent Playbooks를 사용하는 경우, `attach()`는 첫 노드 앞에 서비스의 컨텍스트를 추가하고 마지막 노드 뒤에 서비스의 기록을 추가합니다. Lens가 켜져 있으면 연결된 그래프의 모든 실행이 하나의 턴이 됩니다. 세션은 실행 구성의 `thread_id`에서, 사용자는 `user_id`에서 가져옵니다.

=== "Python"

    ```python
    from redis_iris import AgentMemory
    from redis_iris.integrations.langgraph import attach

    memory = AgentMemory.from_env()
    app = attach(memory, graph).compile()

    result = app.invoke(
        {"messages": [("user", "Where can I see my refund status?")]},
        {"configurable": {"user_id": "user-1042", "thread_id": "thread-1"}},
    )
    ```

`attach()`에는 `langgraph` extra가 필요합니다: `python -m pip install 'redis-iris[langgraph]'`.

## OpenAI Agents SDK

OpenAI Agents SDK를 설치합니다.

```bash
python -m pip install 'redis-iris[llm-tracing]' openai-agents
```

`Runner.run()`을 `lens.turn()`으로 감쌉니다.

=== "Python"

    ```python
    import asyncio

    from agents import Agent, Runner

    from redis_iris import lens

    lens.init(agent_id="support-bot")
    agent = Agent(name="Support", instructions="Answer refund questions in two sentences.")

    async def handle(session_id, user_id, message):
        with lens.turn(session_id, user_id=user_id) as turn:
            result = await Runner.run(agent, message)
            turn.set_outcome("completed")
        return result.final_output

    print(asyncio.run(handle("session-1", "user-1042", "Where can I see my refund status?")))
    ```

OpenAI Agents SDK는 OpenAI 클라이언트를 통해 모델을 호출하므로, 각 모델 호출이 토큰 수와 함께 턴에 합류합니다.

## Google ADK

Google ADK를 설치합니다.

```bash
python -m pip install redis-iris google-adk
```

`runner.run_async()` 루프를 `lens.turn()`으로 감쌉니다.

=== "Python"

    ```python
    import asyncio

    from google.adk.agents import Agent
    from google.adk.runners import InMemoryRunner
    from google.genai import types

    from redis_iris import lens

    lens.init(agent_id="support-bot")
    agent = Agent(
        name="support",
        model="gemini-2.0-flash",
        instruction="Answer refund questions in two sentences.",
    )
    runner = InMemoryRunner(agent, app_name="support")

    async def handle(session_id, user_id, message):
        await runner.session_service.create_session(
            app_name="support", user_id=user_id, session_id=session_id
        )
        content = types.Content(role="user", parts=[types.Part(text=message)])
        answer = ""
        with lens.turn(session_id, user_id=user_id) as turn:
            async for event in runner.run_async(
                user_id=user_id, session_id=session_id, new_message=content
            ):
                if event.is_final_response() and event.content:
                    answer = event.content.parts[0].text
            turn.set_outcome("completed")
        return answer

    print(asyncio.run(handle("session-1", "user-1042", "Where can I see my refund status?")))
    ```

턴은 에이전트 실행, 그 결과, 에이전트가 수행하는 모든 Iris 서비스 호출을 기록합니다. 이 예제는 Gemini 모델을 사용하며 `GOOGLE_API_KEY`가 필요합니다.

## 자체 에이전트 루프

메시지 하나를 처리하는 핸들러를 `lens.turn()`으로 감싸고 각 경로에서 결과를 설정합니다.

=== "Python"

    ```python
    from redis_iris import lens

    def call_model(message, context):
        # Your model call goes here.
        return "Your refund was issued on May 2."

    def handle(session_id, user_id, message):
        with lens.turn(session_id, user_id=user_id) as turn:
            try:
                answer = call_model(message, context=[])
            except Exception:
                turn.set_outcome("failed")
                raise
            turn.set_outcome("completed")
        return answer

    print(handle("session-1", "user-1042", "Where can I see my refund status?"))
    ```

`handle()`을 호출할 때마다 전달한 세션 ID와 사용자 ID 아래에 턴 하나가 기록됩니다. 모델이 답변하면 턴이 `completed`로, 호출에서 예외가 발생하면 `failed`로 표시됩니다. 어떤 컨텍스트가 모델에 도달했는지 보려면 같은 턴 안에서 검색과 프롬프트 조립을 기록하세요.

## 다음 단계

- [에이전트 계측하기](instrument.md): 검색, 메모리 회상, 프롬프트 조립, 사용자 지정 단계를 기록합니다.
- [세션 검사하기](inspect-sessions.md): 추적한 턴을 Lens 사용자 인터페이스(UI)에서 읽습니다.
- [세션과 턴 쿼리하기](read-api.md): 코드에서 턴을 읽습니다.
