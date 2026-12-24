<!-- 원문: https://deepeval.com/guides/guides-tracing-multi-turn | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 애플리케이션 추적하기

**멀티턴 추적** 은 시간에 따른 여러 상호 작용에 걸쳐 사용자 상태, 컨텍스트 유지, 대화 이탈을 추적하는 일입니다. 각 요청이 분리되고 독립적인 단일 턴 애플리케이션과 달리, 대화형 에이전트(챗봇이나 지원 어시스턴트 등)는 서로 관련된 여러 턴으로 이루어지며, 이를 이어 붙여야 완전한 이야기가 됩니다. 개별 실행을 연결하면 애플리케이션이 장기 기억과 행동 일관성을 어떻게 처리하는지 모니터링할 수 있습니다.

!!! info "Info"
    **추적(trace)** 은 한 번의 주고받기(사용자 메시지 하나와 어시스턴트 응답 하나)를 나타냅니다. **스레드(thread)**(또는 세션)는 공유된 `thread_id`로 묶인 추적들의 시간순 시퀀스입니다.

## 멀티턴 시스템의 흔한 함정

멀티턴 시스템은 단일 턴 시스템과는 다른 방식으로 실패합니다. LLM은 따로 보면 완벽한 응답을 제공하면서도 다섯 턴짜리 대화의 맥락에서 보면 완전히 실패할 수 있습니다. 스레드 수준의 관측 가능성이 없으면 이런 점진적인 실패는 보이지 않습니다.

### 컨텍스트 망각

대화가 길어질수록 누적된 기록이 컨텍스트 윈도를 더 많이 차지합니다. 토큰 한도를 넘지 않도록 개발자는 오래된 메시지를 자르거나 요약하는 경우가 많습니다. 이를 부실하게 구현하면 모델이 대화 초반에 정해진 중요한 제약을 잊어버립니다.

다음은 컨텍스트 망각에 관해 관측 가능성이 답하고자 하는 핵심 질문입니다.

- **컨텍스트 윈도가 넘치나요?** 기록 배열이 너무 커지면 LLM이 시스템 프롬프트를 자르거나 가장 최근의 사용자 메시지를 버립니다.
- **모델이 사용자의 초기 제약을 유지하나요?** 사용자가 턴 1에서 "채식 메뉴"를 요청했다면 모델은 턴 4에서 스테이크 전문점을 제안해서는 안 됩니다.

### 주제 이탈

긴 대화는 자연스럽게 옆길로 샙니다. 하지만 작업 지향 봇(고객 지원 에이전트 등)에는 유지해야 할 특정한 경계와 페르소나가 있습니다. 시간이 지나면 모델이 사용자가 대화를 가로채도록 두거나, 모든 면에서 도움이 되려고 할당된 페르소나를 버릴 수 있습니다.

다음은 주제 이탈에 관해 관측 가능성이 답하고자 하는 핵심 질문입니다.

- **에이전트가 할당된 페르소나를 유지하나요?** 모델은 범용 AI 어시스턴트로 되돌아가지 않고 일관되게 의도된 에이전트(예: 은행 창구 직원)로 행동해야 합니다.
- **사용자가 대화를 가로채나요?** 모델은 주제에서 벗어난 요청을 들어주는 대신 대화를 의도된 도메인으로 되돌려야 합니다.

## 멀티턴 추적의 동작 방식

`deepeval`의 멀티턴 추적에 대한 개념 모델은 단순한 전제 위에 세워져 있습니다. **개별 턴을 추적한 다음 ID로 묶는다** 는 것입니다.

`deepeval`에는 "대화 시작"이나 "대화 종료" API가 없습니다. 대신 사용자가 메시지를 보낼 때마다 애플리케이션이 로직을 실행하고, `deepeval`이 그 실행을 표준 추적으로 자동 기록합니다. 이 별개의 추적들을 대화 하나로 이어 붙이려면 각 추적에 같은 `thread_id`를 태그로 붙이기만 하면 됩니다.

1. **턴 1** → 추적 A(`thread_id="session-123"`)
2. **턴 2** → 추적 B(`thread_id="session-123"`)
3. **턴 3** → 추적 C(`thread_id="session-123"`)

```mermaid
flowchart LR
    subgraph App[Your Application]
        direction TB
        T1[Trace A<br>turn 1<br>thread_id: session-123]
        T2[Trace B<br>turn 2<br>thread_id: session-123]
        T3[Trace C<br>turn 3<br>thread_id: session-123]
    end

    subgraph CA[Confident AI]
        TH[Thread session-123<br><br>Turn 1 → Turn 2 → Turn 3<br><br>TurnRelevancyMetric: 0.91<br>RoleAdherenceMetric: 0.87]
    end

    T1 -->|export| TH
    T2 -->|export| TH
    T3 -->|export| TH

    style T1 fill:#4A90D9,color:#fff,stroke:none
    style T2 fill:#4A90D9,color:#fff,stroke:none
    style T3 fill:#4A90D9,color:#fff,stroke:none
    style TH fill:#10B981,color:#fff,stroke:none
    style App fill:#F9FAFB,stroke:#E5E7EB
    style CA fill:#F0FDF4,stroke:#A7F3D0
```

이 추적들을 내보내면 Confident AI가 `"session-123"`을 공유하는 모든 추적을 자동으로 단일 **스레드** 로 묶습니다. 이를 통해 추적 C만 따로 평가하는 대신 전체 시퀀스의 품질을 평가할 수 있습니다.

!!! note "Note"
    `thread_id`는 사용자가 정의하는 문자열입니다. 같은 대화의 모든 턴에서 일관되기만 하면 데이터베이스 기본 키, UUID, 또는 사용자 ID와 타임스탬프의 조합을 사용할 수 있습니다.

## 대화 턴 계측하기

세션을 추적하려면 대화 턴의 루트 함수 안에서 `update_current_trace()` 함수에 `thread_id`를 전달해야 합니다.

`deepeval`은 대화 상태를 관리하지 않으므로, 채팅 기록을 조회하고 저장하는 일은 계속 애플리케이션이 처리해야 합니다. 추적은 실행을 기록할 뿐이며, 로직은 여러분이 관리합니다. 평소처럼 그 기록을 데코레이터가 붙은 함수에 전달하면 됩니다.

```python title="chatbot.py"
from deepeval.tracing import observe, update_current_trace

conversations = {}

@observe(type="llm")
async def generate_reply(history: list, user_message: str) -> str:
    messages = history + [{"role": "user", "content": user_message}]
    response = await async_client.chat.completions.create(
        model="gpt-4o",
        messages=messages
    )
    return response.choices[0].message.content

@observe
async def handle_turn(user_message: str, thread_id: str) -> str:
    update_current_trace(thread_id=thread_id)
    history = conversations.get(thread_id, [])
    response = await generate_reply(history, user_message)
    conversations[thread_id] = history + [
        {"role": "user", "content": user_message},
        {"role": "assistant", "content": response}
    ]
    return response
```

!!! tip "Tip"
    새 사용자 세션이 시작될 때 `thread_id`를 한 번 생성하고(예: `str(uuid.uuid4())` 사용), 사용자의 대화 기록과 함께 데이터베이스에 저장하세요.

## 턴별 컨텍스트 추적하기

챗봇이 검색 증강 생성(RAG)을 사용한다면 검색되는 문서는 턴마다 달라질 가능성이 높습니다. 멀티턴 RAG 지표가 환각 및 관련성 점수를 정확하게 계산하려면 어떤 턴에 정확히 어떤 문서가 검색되었는지 알아야 합니다.

턴이 진행되는 동안 `update_current_span()`을 사용해 검색기 스팬에 `retrieval_context`를 연결해야 합니다.

```python title="chatbot.py"
from deepeval.tracing import observe, update_current_span

@observe(type="retriever")
async def retrieve_context(user_message: str) -> list:
    # Simulated database search
    docs = ["DeepEval threads group traces by thread_id."]

    # Attach the context to this specific turn's retriever span
    update_current_span(retrieval_context=docs)

    return docs
```

## 스레드에 태그 붙이고 필터링하기

운영 환경에서는 대화 스레드가 수천 개씩 쌓입니다. 실패하는 세션을 효율적으로 찾거나 특정 사용자 집단을 비교하려면 각 추적에 `tags`와 `metadata`를 연결해야 합니다.

`tags`는 Confident AI에서 스레드를 필터링할 수 있는 레이블이 됩니다. `metadata`는 버전 관리, A/B 테스트 플래그 등 나중에 나누어 보고 싶은 모든 차원에 유용한 자유 형식 딕셔너리입니다.

```python title="chatbot.py"
@observe
async def handle_turn(user_message: str, thread_id: str) -> str:
    update_current_trace(
        thread_id=thread_id,
        tags=["customer-support", "billing"],
        metadata={
            "turn_number": len(conversations.get(thread_id, [])) + 1,
            "model_version": "v2.1",
            "user_plan": "enterprise"
        }
    )
    # ... rest of logic
```

!!! tip "Tip"
    넓은 분류(제품 영역, 에이전트 유형)에는 `tags`를, 정밀하고 쿼리할 수 있는 값(모델 버전, A/B 변형, 세션 등급)에는 `metadata`를 사용하세요. 둘 다 로컬의 원시 추적 딕셔너리에서 사용할 수 있으며, 운영 환경에서는 실패하는 스레드를 특정 집단으로 좁힐 수 있게 해 줍니다.

## 프레임워크 통합

LangGraph, Pydantic AI, CrewAI, LlamaIndex로 대화형 애플리케이션을 만들고 있다면, deepeval의 네이티브 통합이 `thread_id`를 직접 지원하므로 `update_current_trace()`를 직접 호출할 필요가 없습니다. 턴마다 같은 `thread_id`를 전달하면 deepeval이 Confident AI에서 그 추적들을 자동으로 단일 스레드로 묶습니다.

<!-- -->

=== "LangGraph"

    LangGraph가 `thread_id`별로 대화 상태를 유지하도록 `checkpointer`와 함께 `StateGraph`를 컴파일한 다음, 같은 `thread_id`를 `CallbackHandler`에 전달하세요. 그러면 deepeval이 결과 추적들을 Confident AI에서 스레드 하나로 묶습니다.

    ```python title="chatbot.py"
    from langchain.chat_models import init_chat_model
    from langgraph.graph import StateGraph, MessagesState, START, END
    from langgraph.checkpoint.memory import InMemorySaver

    from deepeval.integrations.langchain import CallbackHandler

    llm = init_chat_model("openai:gpt-4o-mini")

    def chatbot(state: MessagesState):
        return {"messages": [llm.invoke(state["messages"])]}

    graph = (
        StateGraph(MessagesState)
        .add_node(chatbot)
        .add_edge(START, "chatbot")
        .add_edge("chatbot", END)
        .compile(checkpointer=InMemorySaver())
    )

    thread_id = "session-123"

    # Turn 1 — start a new thread
    graph.invoke(
        {"messages": [{"role": "user", "content": "Hi, my name is Alice."}]},
        config={
            "configurable": {"thread_id": thread_id},
            "callbacks": [CallbackHandler(thread_id=thread_id)],
        },
    )

    # Turn 2 — checkpointer auto-loads Turn 1's history; same thread_id stitches the traces
    graph.invoke(
        {"messages": [{"role": "user", "content": "What's my name?"}]},
        config={
            "configurable": {"thread_id": thread_id},
            "callbacks": [CallbackHandler(thread_id=thread_id)],
        },
    )
    ```

=== "Pydantic AI"

    에이전트를 생성할 때 `ConfidentInstrumentationSettings`에 `thread_id`를 전달하세요. 그 에이전트 인스턴스에 대한 모든 `run_sync` 또는 `run` 호출에 같은 스레드 태그가 붙고 그에 따라 묶입니다.

    ```python title="chatbot.py"
    from pydantic_ai import Agent

    from deepeval.integrations.pydantic_ai import ConfidentInstrumentationSettings

    thread_id = "session-123"

    agent = Agent(
        "openai:gpt-4o-mini",
        instructions="You are a helpful customer support assistant.",
        instrument=ConfidentInstrumentationSettings(thread_id=thread_id),
    )

    # Turn 1 — start a new thread
    result1 = agent.run_sync("Hi, my name is Alice.")

    # Turn 2 — same thread_id on the settings stitches this trace to Turn 1
    result2 = agent.run_sync("What's my name?")
    ```

=== "CrewAI"

    각 `crew.kickoff()` 호출을 같은 `thread_id`를 사용하는 `trace()` 컨텍스트 매니저로 감싸세요. deepeval이 결과 추적마다 스레드 태그를 붙이고 Confident AI가 이를 세션으로 묶습니다.

    ```python title="chatbot.py"
    from crewai import Task, Crew, Agent

    from deepeval.integrations.crewai import instrument_crewai
    from deepeval.tracing import trace

    instrument_crewai()

    # ... agent, task, and crew setup ...

    thread_id = "session-123"

    # Turn 1 — start a new thread
    with trace(thread_id=thread_id):
        crew.kickoff({"message": "Hi, my name is Alice."})

    # Turn 2 — same thread_id stitches this trace to Turn 1
    with trace(thread_id=thread_id):
        crew.kickoff({"message": "What's my name?"})
    ```

=== "LlamaIndex"

    각 `agent.run()` 호출을 같은 `thread_id`를 사용하는 `trace()` 컨텍스트 매니저로 감싸세요. deepeval이 결과 추적마다 스레드 ID를 연결하고, Confident AI가 이를 세션으로 묶습니다.

    ```python title="chatbot.py"
    import asyncio
    import llama_index.core.instrumentation as instrument

    from llama_index.llms.openai import OpenAI
    from llama_index.core.agent import FunctionAgent

    from deepeval.integrations.llama_index import instrument_llama_index
    from deepeval.tracing import trace

    instrument_llama_index(instrument.get_dispatcher())

    agent = FunctionAgent(
        tools=[],
        llm=OpenAI(model="gpt-4o-mini"),
        system_prompt="You are a helpful customer support assistant.",
    )

    thread_id = "session-123"

    async def run(message: str):
        # Wrap each turn in a trace() context with the same thread_id
        with trace(thread_id=thread_id):
            return await agent.run(message)

    # Turn 1 — start a new thread
    asyncio.run(run("Hi, my name is Alice."))

    # Turn 2 — same thread_id stitches this trace to Turn 1
    asyncio.run(run("What's my name?"))
    ```

<!-- -->

!!! note "Note"
    여기에 나온 통합은 스레드 이어 붙이기에 초점을 맞춥니다. 태그와 메타데이터를 추가하고 Confident AI에서 스레드를 모니터링하는 것을 포함한 전체 옵션은 [LangGraph](https://deepeval.com/integrations/langgraph), [Pydantic AI](https://deepeval.com/integrations/pydanticai), [CrewAI](https://deepeval.com/integrations/crewai), [LlamaIndex](https://deepeval.com/integrations/llamaindex)의 전용 통합 문서를 참고하세요.

## 운영 환경에서 실패하는 스레드 잡아내기

운영 환경에서 멀티턴 LLM 심사자를 로컬로 실행하면 애플리케이션의 응답 스트림이 막히고 사용자 경험이 나빠지므로, 대화 평가는 비동기로 실행해야 합니다. 더 중요한 점은 실제 사용자가 시뮬레이션된 시나리오에서 전혀 다루지 않은 대화를 하게 되며, 다음 평가는 바로 그 실패하는 스레드에서 만들어야 한다는 것입니다.

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 운영 스레드를 드러내고, 실패 유형별로 묶고, 다음 시뮬레이션 실행을 위한 `ConversationalGolden`으로 바꿔 줍니다.

### 실패하는 스레드를 골든으로 바꾸기

실패하는 스레드를 턴마다 다시 재생해 모델이 어디에서 주제를 벗어났는지, 어디에서 사용자의 제약을 잊었는지 정확히 짚어내세요. 그런 다음 이를 `ConversationalGolden`으로 바꾸어, 다음 시뮬레이션 실행이 무너진 대화를 테스트하게 하세요.

[Confident AI의 실패하는 스레드](https://www.confident-ai.com/docs/llm-tracing/evaluations): 실패하는 대화의 모든 턴을 사용자가 본 그대로 다시 재생하세요.

### 필요할 때 평가 실행하기

`evaluate_thread()`를 사용해 언제든지 특정 스레드에 대한 평가를 실행할 수도 있습니다. 턴마다 점진적으로 평가하는 대신, 스레드가 완전히 끝난 뒤에 평가하고 싶을 때 유용합니다.

```python title="chatbot.py"
from deepeval.tracing import evaluate_thread

# Trigger evaluation for a specific thread by its ID
evaluate_thread(thread_id="session-123", metric_collection="my-thread-metrics")
```

Confident AI는 `"session-123"`을 공유하는 모든 추적에서 전체 스레드를 재구성하고, `evaluate_thread` 메서드에 전달된 지표 컬렉션을 비동기로 실행합니다. 대화에 명확한 종료 상태가 있는 지원 또는 영업 워크플로에 특히 유용합니다. 개별 턴마다 평가하지 않고 세션이 닫힐 때까지 기다린 다음 전체를 한 번에 평가합니다.

!!! note "Note"
    `evaluate_thread()`를 사용하려면 Confident AI에 연결되어 있어야 합니다. 호출하기 전에 `deepeval login`을 실행했는지 확인하세요.

## 맺음말

이 안내서에서는 개별 추적을 이어 붙여 대화형 에이전트의 장기적인 상태와 행동 일관성을 모니터링하는 방법을 배웠습니다.

- **`update_current_trace(thread_id=...)`** 는 분리된 추적을 통합된 세션 기록으로 묶습니다.
- **상태 관리** 는 여전히 여러분의 책임입니다. `deepeval`은 실행을 관찰하지만 대화 기억을 로컬에 저장하지 않습니다.
- **`update_current_span(retrieval_context=...)`** 는 특정 턴에 컨텍스트를 연결하여 멀티턴 RAG 평가를 가능하게 합니다.

!!! info "개발과 운영 비교"
    - **개발**: 애플리케이션이 `thread_id`와 사용자 지정 컨텍스트를 턴에 걸쳐 제대로 전파하는지 확인하는 데 집중하세요. 원시 추적 딕셔너리에서 추적이 올바르게 묶이는지 확인하세요.
    - **운영**: 스레드를 Confident AI로 내보내고, 실패하는 대화를 잡아내고, 다음 시뮬레이션 실행을 위한 골든으로 바꾸세요.

## 자주 묻는 질문

??? question "멀티턴 추적이란 무엇인가요?"
    멀티턴 추적은 턴별 추적을 단일 대화 스레드로 묶어, 전체 사용자 세션에 걸친 컨텍스트 유지, 역할 준수, 주제 이탈을 모니터링할 수 있게 하는 일입니다.

??? question "DeepEval에서 추적과 스레드의 차이는 무엇인가요?"
    추적은 한 번의 주고받기(사용자 메시지 하나와 어시스턴트 응답 하나)입니다. 스레드는 공유된 `thread_id`로 묶인 추적들의 시간순 시퀀스이며, `ConversationalTestCase`의 운영 환경 버전입니다.

??? question "추적을 멀티턴 스레드로 어떻게 이어 붙이나요?"
    `update_current_trace(thread_id=...)`를 사용해 각 턴별 추적에 같은 `thread_id` 태그를 붙이세요. DeepEval은 이 ID를 사용해 분리된 추적에서 전체 대화를 재구성하며, 추적을 내보내면 [Confident AI](https://www.confident-ai.com/products/llm-observability)도 마찬가지로 재구성합니다.

??? question "대화 기억은 어디에 저장되나요?"
    기억 관리는 여전히 여러분의 책임입니다. DeepEval은 실행을 관찰하지만 대화 상태를 대신 저장하지 않습니다. 애플리케이션이 평소에 하던 방식대로 대화 기록을 모델에 전달하면 DeepEval이 각 호출을 추적합니다.

??? question "특정 턴에 `retrieval_context`를 어떻게 연결하나요?"
    해당 턴의 검색기 단계 안에서 `update_current_span(retrieval_context=...)`를 사용하세요. 그러면 `TurnFaithfulnessMetric` 같은 멀티턴 RAG 지표가 추가 연결 작업 없이 동작합니다.

??? question "필요할 때 완전한 스레드를 어떻게 평가하나요?"
    대화가 끝난 뒤 `evaluate_thread(thread_id=..., metric_collection=...)`를 호출하세요. Confident AI가 그 ID를 공유하는 모든 추적에서 전체 스레드를 재구성하고 지표 컬렉션을 비동기로 실행합니다. 명확한 종료 상태가 있는 지원 또는 영업 워크플로에 유용합니다.

## 다음 단계와 추가 자료

이제 대화형 에이전트가 계측되었으니, 멀티턴 평가 파이프라인을 자동화하고 고품질 데이터셋을 선별하기 시작할 수 있습니다.

1. **대화 시뮬레이션하기**: [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)에서 테스트 대화 수백 개를 자동으로 생성하는 방법을 알아보세요
2. **멀티턴 지표 검토하기**: [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)에서 대화 평가의 구체적인 공식을 이해하세요
3. **골든 데이터셋 선별하기**: [평가 데이터셋](../docs/evaluation-datasets.md)을 사용해 실패하는 운영 스레드를 테스트 벤치로 내보내세요
4. **커뮤니티 참여하기**: 질문이 있으신가요? [DeepEval Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요. 기꺼이 도와드리겠습니다!

**축하합니다 🎉!** 이제 어떤 멀티턴 LLM 애플리케이션이든 운영 수준의 추적으로 계측하는 데 필요한 지식을 갖추었습니다.
