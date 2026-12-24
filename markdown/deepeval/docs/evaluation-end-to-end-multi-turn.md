<!-- 원문: https://deepeval.com/docs/evaluation-end-to-end-multi-turn | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 종단 간 평가

멀티턴 종단 간 평가는 단일 교환이 아니라 **전체 대화**를 평가합니다. 각 테스트 케이스는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)이고, 각 골든은 *시나리오*, *기대 결과*, *사용자가 누구인지*를 설명하는 [`ConversationalGolden`](evaluation-datasets.md#what-are-goldens)입니다.

아직 읽지 않았다면 개념과 멀티턴과 단일 턴의 비교를 알아보기 위해 [종단 간 개요](evaluation-end-to-end-llm-evals.md)를 읽어 보세요.

!!! note "Note"
    [단일 턴 종단 간 평가](evaluation-end-to-end-single-turn.md)와 달리 멀티턴은 아직 추적을 지원하지 않습니다.

## 멀티턴 종단 간 평가의 동작 방식

멀티턴 테스트 실행은 **시뮬레이션**(합성 사용자와 챗봇의 대화)과 **평가**(결과 대화에 지표 적용)의 두 단계로 이루어집니다.

1. 다음 어시스턴트 `Turn`을 반환하는 `model_callback`으로 챗봇을 감쌉니다.
2. `ConversationalGolden`의 데이터셋을 만듭니다. 각각 시나리오, 기대 결과, 시뮬레이션된 사용자의 페르소나를 설명합니다.
3. 골든과 콜백을 [`ConversationSimulator`](conversation-simulator.md)에 넘깁니다. 시뮬레이터는 시나리오가 끝까지 진행될 때까지 합성 사용자 역할로 챗봇과 대화하며, 골든마다 `ConversationalTestCase` 하나를 만들어 냅니다.
4. 테스트 케이스와 멀티턴 지표를 `evaluate()`에 전달하면 점수를 매기고 결과를 테스트 실행으로 모읍니다.

```mermaid
sequenceDiagram
    participant User as Your code
    participant Sim as ConversationSimulator
    participant Bot as Your chatbot (model callback)
    participant Eval as evaluate()
    participant M as Metrics

    User->>Sim: simulate(conversational goldens)
    loop For each golden
        loop Until expected outcome or max user simulations
            Sim->>Sim: simulator model generates user turn
            Sim->>Bot: ask for next reply
            Bot-->>Sim: assistant Turn
        end
        Sim->>Sim: build ConversationalTestCase
    end
    Sim-->>User: list of ConversationalTestCases
    User->>Eval: evaluate(test cases, metrics)
    par Concurrent metric execution
        Eval->>M: score(test_case)
        M-->>Eval: pass / fail + reason
    end
    Eval-->>User: EvaluationResult (test run)
```

## 단계별 안내

### 챗봇을 콜백으로 감싸기

`ConversationSimulator`에는 지금까지의 대화가 주어졌을 때 챗봇에 다음 응답을 요청할 방법이 필요합니다. 이를 `model_callback`으로 제공합니다.

<!-- -->

=== "Python"

    일반 함수나 `async` 함수 모두 될 수 있으며, 시뮬레이터가 어느 쪽인지 감지해 그에 맞게 디스패치합니다. 대부분의 최신 채팅 클라이언트가 비동기이므로 아래 예제는 `async def`를 사용하지만, 일반 `def`도 똑같이 잘 동작합니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python title="main.py"
        from typing import List
        from deepeval.test_case import Turn

        async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
            response = await your_chatbot(input, turns, thread_id)
            return Turn(role="assistant", content=response)
        ```

    === "OpenAI"

        ```python title="main.py"
        from typing import List
        from deepeval.test_case import Turn
        from openai import OpenAI

        client = OpenAI()

        async def model_callback(input: str, turns: List[Turn]) -> Turn:
            messages = [
                {"role": "system", "content": "You are a ticket purchasing assistant"},
                *[{"role": t.role, "content": t.content} for t in turns],
                {"role": "user", "content": input},
            ]
            response = await client.chat.completions.create(model="gpt-4.1", messages=messages)
            return Turn(role="assistant", content=response.choices[0].message.content)
        ```

    === "LangChain"

        ```python title="main.py"
        from langchain.agents import create_agent
        from langgraph.checkpoint.memory import InMemorySaver
        from deepeval.test_case import Turn

        agent = create_agent(
            model="openai:gpt-4o-mini",
            system_prompt="You are a ticket purchasing assistant.",
            checkpointer=InMemorySaver(),
        )

        async def model_callback(input: str, thread_id: str) -> Turn:
            result = agent.invoke(
                {"messages": [{"role": "user", "content": input}]},
                config={"configurable": {"thread_id": thread_id}},
            )
            return Turn(role="assistant", content=result["messages"][-1].content)
        ```

    === "LlamaIndex"

        ```python title="main.py"
        from llama_index.core.storage.chat_store import SimpleChatStore
        from llama_index.llms.openai import OpenAI
        from llama_index.core.chat_engine import SimpleChatEngine
        from llama_index.core.memory import ChatMemoryBuffer
        from deepeval.test_case import Turn

        chat_store = SimpleChatStore()
        llm = OpenAI(model="gpt-4")

        async def model_callback(input: str, thread_id: str) -> Turn:
            memory = ChatMemoryBuffer.from_defaults(chat_store=chat_store, chat_store_key=thread_id)
            chat_engine = SimpleChatEngine.from_defaults(llm=llm, memory=memory)
            response = chat_engine.chat(input)
            return Turn(role="assistant", content=response.response)
        ```

    === "OpenAI Agents"

        ```python title="main.py"
        from agents import Agent, Runner, SQLiteSession
        from deepeval.test_case import Turn

        sessions = {}
        agent = Agent(name="Test Assistant", instructions="You are a helpful assistant that answers questions concisely.")

        async def model_callback(input: str, thread_id: str) -> Turn:
            if thread_id not in sessions:
                sessions[thread_id] = SQLiteSession(thread_id)
            session = sessions[thread_id]
            result = await Runner.run(agent, input, session=session)
            return Turn(role="assistant", content=result.final_output)
        ```

    === "Pydantic"

        ```python title="main.py"
        from typing import List
        from datetime import datetime
        from pydantic_ai import Agent
        from pydantic_ai.messages import ModelRequest, ModelResponse, UserPromptPart, TextPart
        from deepeval.test_case import Turn

        agent = Agent('openai:gpt-4', system_prompt="You are a helpful assistant that answers questions concisely.")

        async def model_callback(input: str, turns: List[Turn]) -> Turn:
            message_history = []
            for turn in turns:
                if turn.role == "user":
                    message_history.append(ModelRequest(parts=[UserPromptPart(content=turn.content, timestamp=datetime.now())], kind='request'))
                elif turn.role == "assistant":
                    message_history.append(ModelResponse(parts=[TextPart(content=turn.content)], model_name='gpt-4', timestamp=datetime.now(), kind='response'))
            result = await agent.run(input, message_history=message_history)
            return Turn(role="assistant", content=result.output)
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript title="main.ts"

        export const modelCallback = async ({
          input,
          turns,
          threadId,
        }: {
          input: string;
          turns: Turn[];
          threadId: string;
        }): Promise<Turn> => {
          const response = await yourChatbot(input, turns, threadId);
          return new Turn({ role: "assistant", content: response });
        };
        ```

    === "OpenAI"

        ```typescript title="main.ts"

        const client = new OpenAI();

        export const modelCallback = async ({
          input,
          turns,
        }: {
          input: string;
          turns: Turn[];
        }): Promise<Turn> => {
          const messages = [
            { role: "system" as const, content: "You are a ticket purchasing assistant" },
            ...turns.map((t) => ({ role: t.role as "user" | "assistant", content: t.content })),
            { role: "user" as const, content: input },
          ];
          const response = await client.chat.completions.create({ model: "gpt-4.1", messages });
          return new Turn({
            role: "assistant",
            content: response.choices[0].message.content ?? "",
          });
        };
        ```

    === "LangChain"

        ```typescript title="main.ts"

        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          systemPrompt: "You are a ticket purchasing assistant.",
          checkpointer: new MemorySaver(),
        });

        export const modelCallback = async ({
          input,
          threadId,
        }: {
          input: string;
          threadId: string;
        }): Promise<Turn> => {
          const result = await agent.invoke(
            { messages: [{ role: "user", content: input }] },
            { configurable: { thread_id: threadId } },
          );
          const last = result.messages[result.messages.length - 1];
          return new Turn({ role: "assistant", content: String(last.content) });
        };
        ```

    <!-- -->

=== "Python"

    !!! info "Info"
        `model_callback`은 `input`(시뮬레이션된 사용자의 다음 메시지)을 받아야 하며, 선택적으로 `turns`(지금까지의 기록)와 `thread_id`(안정적인 세션 ID)를 받을 수 있습니다. 반드시 `Turn(role="assistant", content=...)`를 반환해야 합니다.

=== "TypeScript"

    !!! info "Info"
        `modelCallback`은 `input`(시뮬레이션된 사용자의 다음 메시지), `turns`(지금까지의 기록), `threadId`(안정적인 세션 ID)가 있는 단일 객체를 받습니다. 필요한 것만 구조 분해하세요. 반드시 `role: "assistant"`인 `Turn`으로 이행되어야 합니다.

<!-- -->

사용자 지정 인수 주입을 포함한 전체 콜백 규약은 [대화 시뮬레이터 → 모델 콜백](conversation-simulator-model-callback.md)을 참고하세요.

### 데이터셋 만들기

`ConversationalGolden`은 시뮬레이션된 사용자가 처한 상황, 성공이 어떤 모습인지, 사용자가 누구인지 설명합니다. 시뮬레이터가 순회할 수 있도록 골든의 리스트를 `EvaluationDataset`으로 감싸세요. 현재 골든이 있는 위치에 맞는 소스를 고르세요.

<!-- -->

=== "In Code"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import ConversationalGolden, EvaluationDataset, Persona

        goldens = [
            ConversationalGolden(
                scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
                expected_outcome="Successful purchase of a ticket.",
                persona=Persona(characteristics="Andy Byron is the CEO of Astronomer."),
            ),
            # ...
        ]

        dataset = EvaluationDataset(goldens=goldens)
        ```

    === "TypeScript"

        ```typescript
        import {
          ConversationalGolden,
          EvaluationDataset,
          Persona,
        } from "deepeval/dataset";

        const goldens = [
          new ConversationalGolden({
            scenario:
              "Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
            expectedOutcome: "Successful purchase of a ticket.",
            persona: new Persona({
              characteristics: "Andy Byron is the CEO of Astronomer.",
            }),
          }),
          // ...
        ];

        const dataset = new EvaluationDataset({ goldens });
        ```

    <!-- -->

    멀티턴 골든은 미리 작성된 턴이 아니라 시뮬레이션할 시나리오를 설명합니다.

=== "Pull from Confident AI"

    코드 한 줄로 Confident AI에서 데이터셋을 가져올 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.pull(alias="My Multi-Turn Dataset")
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.pull({ alias: "My Multi-Turn Dataset" });
        ```

    <!-- -->

    Confident AI에서는 실패한 운영 추적이 엔지니어, QA, 도메인 전문가, PM 같은 적절한 주석자에게 전달되고, 여기에서 가져오는 데이터셋의 골든이 됩니다. 자세한 내용은 [Confident AI 데이터셋 문서](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)를 참고하세요.

=== "Load from CSV"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_csv_file(
            file_path="conversations.csv",
            scenario_col_name="scenario",
            expected_outcome_col_name="expected_outcome",
            user_description_col_name="user_description",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromCSV({ filePath: "conversations.csv" });
        ```

        `scenario` 열이 있는 행은 `ConversationalGolden`이 되므로, 열이 이미 `deepeval`의 이름을 사용한다면 `keys`를 재정의할 필요가 없습니다.

    <!-- -->

    `turns`와 `context` 열을 불러오거나 모든 열의 이름을 바꾸는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

=== "Load from JSON"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_json_file(
            file_path="conversations.json",
            scenario_key_name="scenario",
            expected_outcome_key_name="expected_outcome",
            persona_key_name="persona",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromJSON({ filePath: "conversations.json" });
        ```

    <!-- -->

    `turns`와 `context` 키를 불러오거나 `.jsonl` 파일에서 골든을 한 줄씩 읽는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

<!-- -->

!!! note "Note"
    `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담으며, 둘을 함께 담지 않습니다. 둘을 섞은 파일은 오류를 일으킵니다.

!!! tip "Tip"
    이 페이지에서는 평가 실행을 위해 골든을 **마련하는 것**만 다룹니다. 데이터셋을 **유지**하려면(Confident AI로 푸시, CSV/JSON으로 저장, 실행 간 버전 관리) 저장과 수명 주기의 전체 내용을 다루는 [데이터셋 페이지](evaluation-datasets.md)를 참고하세요.

### 턴 시뮬레이션하기

골든과 콜백을 `ConversationSimulator`에 넘겨 `ConversationalTestCase`의 리스트를 만듭니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.simulator import ConversationSimulator

    simulator = ConversationSimulator(model_callback=model_callback)
    conversational_test_cases = simulator.simulate(
        conversational_goldens=dataset.goldens,
        max_user_simulations=10,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationSimulator } from "deepeval";
    import { ConversationalGolden } from "deepeval/dataset";

    const simulator = new ConversationSimulator({ modelCallback });
    const conversationalTestCases = await simulator.simulate({
      conversationalGoldens: dataset.goldens as ConversationalGolden[],
      maxUserSimulations: 10,
    });
    ```

<!-- -->

시뮬레이터는 여기에서 다룬 것 외에도 추가 구성을 제공합니다. 전체 기능은 [중지 로직](conversation-simulator-stopping-logic.md), [사용자 지정 템플릿](conversation-simulator-custom-templates.md), [수명 주기 훅](conversation-simulator-lifecycle-hooks.md)을 참고하세요.

??? note "클릭하여 시뮬레이션된 테스트 케이스 예시 보기"

    시뮬레이터는 골든의 `scenario`와 `expected_outcome`을 그대로 전달하고 `turns`를 채웁니다.

    <!-- -->

    === "Python"

        ```python
        ConversationalTestCase(
            scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
            expected_outcome="Successful purchase of a ticket.",
            turns=[
                Turn(role="user", content="Hi, I'd like to buy a VIP ticket for the Coldplay show."),
                Turn(role="assistant", content="Sure — which date and city are you looking for?"),
                Turn(role="user", content="The November 12 show in NYC."),
                Turn(role="assistant", content="Got it. That'll be $850. Shall I proceed?"),
                # ...
            ],
        )
        ```

    === "TypeScript"

        ```typescript
        new ConversationalTestCase({
          scenario: "Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
          expectedOutcome: "Successful purchase of a ticket.",
          turns: [
            new Turn({ role: "user", content: "Hi, I'd like to buy a VIP ticket for the Coldplay show." }),
            new Turn({ role: "assistant", content: "Sure — which date and city are you looking for?" }),
            new Turn({ role: "user", content: "The November 12 show in NYC." }),
            new Turn({ role: "assistant", content: "Got it. That'll be $850. Shall I proceed?" }),
          ],
        });
        ```

    <!-- -->

### `evaluate()` 실행하기

시뮬레이션된 테스트 케이스와 멀티턴 지표를 `evaluate()`에 전달합니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Async"

        기본값입니다. 가장 빠르게 실행되도록 지표가 여러 대화에 걸쳐 동시에 디스패치됩니다.

        ```python title="main.py"
        from deepeval import evaluate
        from deepeval.metrics import TurnRelevancyMetric

        evaluate(
            test_cases=conversational_test_cases,
            metrics=[TurnRelevancyMetric()],
        )
        ```

    === "Sync"

        대화에 한 번에 하나씩 점수를 매기려면 `AsyncConfig(run_async=False)`를 전달하세요. 디버깅, 속도 제한이 있는 공급자, 또는 (일부 Jupyter 환경처럼) asyncio가 방해가 되는 곳에서 유용합니다.

        ```python title="main.py"
        from deepeval import evaluate
        from deepeval.evaluate import AsyncConfig
        from deepeval.metrics import TurnRelevancyMetric

        evaluate(
            test_cases=conversational_test_cases,
            metrics=[TurnRelevancyMetric()],
            async_config=AsyncConfig(run_async=False),
        )
        ```

    <!-- -->

    멀티턴 종단 간 평가를 위해 `evaluate()`를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **6개**가 있습니다.

    - `test_cases`: `ConversationalTestCase`의 리스트(또는 `EvaluationDataset`)입니다. 같은 테스트 실행에 `LLMTestCase`와 `ConversationalTestCase`를 섞을 수 없습니다.
    - `metrics`: `BaseConversationalMetric` 타입의 지표 리스트입니다. 전체 목록(예: `TurnRelevancyMetric`, `KnowledgeRetentionMetric`, `RoleAdherenceMetric`, `ConversationCompletenessMetric`)은 [멀티턴 지표](metrics-introduction.md#default-metrics)를 참고하세요. `classifiers`를 제공하면 생략할 수 있습니다.
    - [선택 사항] `classifiers`: 지표와 함께 각 대화에 레이블을 붙이는 [`Classifier`](classifiers-custom.md)의 리스트입니다. [분류기](classifiers-introduction.md)를 참고하세요.
    - [선택 사항] `identifier`: 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `async_config`: 동시성을 제어하는 `AsyncConfig`입니다. [비동기 구성](evaluation-flags-and-configs.md#async-configs)을 참고하세요.
    - [선택 사항] `display_config`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `error_config`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cache_config`: 캐싱을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

    !!! info "분류기 추가하기"
        `LLMTestCase`에 레이블을 붙이는 것과 같은 `Classifier`가 `ConversationalTestCase`에도 레이블을 붙이며, 모든 턴과 함께 시나리오와 기대 결과를 읽습니다. 지표 옆에 `classifiers=`를 전달하세요. 분류기는 테스트 케이스에 `expected_labels`가 설정된 경우에만 대화를 통과시키거나 실패시킵니다.

        ```python
        from deepeval.classifiers import Classifier
        from deepeval import evaluate

        resolution = Classifier(name="resolution", labels=["resolved", "unresolved", "handed_over"])

        evaluate(
            test_cases=conversational_test_cases,
            metrics=[TurnRelevancyMetric()],
            classifiers=[resolution],
        )
        ```

        기대 레이블의 동작 방식은 [분류기 소개](classifiers-introduction.md#expected-labels)를 참고하세요.

=== "TypeScript"

    지표는 여러 대화에 걸쳐 동시에 디스패치되므로 `evaluate()`는 항상 await합니다.

    ```typescript title="main.ts"
    import { evaluate } from "deepeval";
    import { TurnRelevancyMetric } from "deepeval/metrics";

    await evaluate(conversationalTestCases, [new TurnRelevancyMetric()]);
    ```

    멀티턴 종단 간 평가를 위해 `evaluate()`를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **5개**가 있습니다. 필수 매개변수 두 개는 위치 인수이고, 선택적 매개변수는 세 번째 옵션 객체에 넣습니다.

    - `testCases`: `ConversationalTestCase`의 배열입니다. 같은 테스트 실행에 `LLMTestCase`와 `ConversationalTestCase`를 섞을 수 없습니다.
    - `metrics`: `BaseConversationalMetric` 타입의 지표 배열입니다. 전체 목록(예: `TurnRelevancyMetric`, `KnowledgeRetentionMetric`, `RoleAdherenceMetric`, `ConversationCompletenessMetric`)은 [멀티턴 지표](metrics-introduction.md#default-metrics)를 참고하세요.
    - [선택 사항] `identifier`: 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `hyperparameters`: 이 출력을 만들어 낸 모델, 프롬프트, 설정입니다. [하이퍼파라미터](#hyperparameters)를 참고하세요.
    - [선택 사항] `displayConfig`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `errorConfig`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cacheConfig`: 캐싱을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

<!-- -->

=== "Python"

    **시뮬레이션**과 **평가**에는 별도의 동시성 제어가 있습니다. `ConversationSimulator(max_concurrent=...)`는 얼마나 많은 대화를 병렬로 시뮬레이션할지 결정하고, `AsyncConfig`는 완성된 대화에 점수를 매기는 방식에만 영향을 줍니다.

=== "TypeScript"

    **시뮬레이션**과 **평가**는 별도의 단계입니다. 시뮬레이터는 모든 골든을 동시에 실행하고 모든 대화가 완료되면 이행되며, 그런 다음에야 완성된 대화에 점수를 매깁니다.

<!-- -->

`deepeval login`으로 Confident AI에 로그인했다면 테스트 실행이 그곳에도 나타납니다.

[Confident AI에서 평가를 실행한 뒤의 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 지표 점수 및 이유와 함께 전체 대화를 검토합니다.

## 하이퍼파라미터

어떤 구성이 어떤 점수를 만들었는지 기록하기 위해 각 테스트 실행과 함께 모델, 프롬프트, 기타 구성 값을 기록하세요. 값은 `str | int | float` 또는 [`Prompt`](evaluation-prompts.md)여야 합니다. `evaluate()`에 직접 전달하세요.

<!-- -->

=== "Python"

    ```python
    evaluate(
        test_cases=conversational_test_cases,
        metrics=[TurnRelevancyMetric()],
        hyperparameters={"model": "gpt-4.1", "system_prompt": "Be concise."},
    )
    ```

=== "TypeScript"

    ```typescript
    await evaluate(conversationalTestCases, [new TurnRelevancyMetric()], {
      hyperparameters: { model: "gpt-4.1", systemPrompt: "Be concise." },
    });
    ```

<!-- -->

값은 테스트 실행과 함께 저장되며, 로그인했다면 Confident AI에도 저장됩니다.

## CI/CD에서 실행하기

모든 PR에서 멀티턴 종단 간 평가를 실행하려면 모듈을 불러올 때 대화를 한 번 시뮬레이션한 다음, `pytest` 테스트 안에서 각각에 대해 단언하세요.

<!-- -->

=== "Python"

    ```python title="test_chatbot.py"
    import pytest
    from deepeval import assert_test
    from deepeval.test_case import ConversationalTestCase
    from deepeval.metrics import TurnRelevancyMetric
    from deepeval.simulator import ConversationSimulator
    from your_app import model_callback

    simulator = ConversationSimulator(model_callback=model_callback)
    test_cases = simulator.simulate(
        conversational_goldens=dataset.goldens,
        max_user_simulations=10,
    )

    @pytest.mark.parametrize("test_case", test_cases)
    def test_chatbot(test_case: ConversationalTestCase):
        assert_test(test_case=test_case, metrics=[TurnRelevancyMetric()])
    ```

    ```bash
    deepeval test run test_chatbot.py
    ```

=== "TypeScript"

    ```typescript title="chatbot.test.ts"
    import { it, expect } from "vitest";
    import { ConversationalGolden } from "deepeval/dataset";
    import { TurnRelevancyMetric } from "deepeval/metrics";
    import { ConversationSimulator } from "deepeval";
    import { modelCallback } from "./your-app";
    import "deepeval/vitest";

    const simulator = new ConversationSimulator({ modelCallback });
    const testCases = await simulator.simulate({
      conversationalGoldens: dataset.goldens as ConversationalGolden[],
      maxUserSimulations: 10,
    });

    it.each(testCases)(
      "stays relevant across the conversation #%$",
      async (testCase) => {
        await expect(testCase).toPass([new TurnRelevancyMetric()]);
      },
    );
    ```

    ```bash
    npx deepeval test run chatbot.test.ts
    ```

<!-- -->

단언 매개변수, YAML 파이프라인 예제, `deepeval test run` 플래그는 [CI/CD에서 단위 테스트하기](evaluation-unit-testing-in-ci-cd.md)를 참고하세요.

## 자주 묻는 질문

??? question "멀티턴 종단 간 평가란 무엇인가요?"
    사용자와 챗봇 또는 어시스턴트 사이의 전체 대화를 평가하며, 단일 응답이 아니라 주고받은 내용 전체에 점수를 매깁니다. 컨텍스트가 턴을 넘어 이어지는 모든 앱에 알맞은 방식입니다.

??? question "챗봇을 콜백으로 감싸야 하는 이유는 무엇인가요?"
    모델 콜백은 지금까지의 대화가 주어졌을 때 다음 턴을 위해 챗봇을 호출하는 방법을 `deepeval`에 알려 줍니다. 이를 통해 [대화 시뮬레이터](conversation-simulator.md)가 현실적인 멀티턴 대화를 자동으로 이끌 수 있습니다.

??? question "모든 대화의 대본을 직접 작성해야 하나요?"
    아니요. 시나리오와 사용자 페르소나로 `ConversationalGolden`을 정의한 다음, 설정한 시뮬레이션 사용자 턴 수의 한도까지 `ConversationSimulator.simulate()`가 턴을 생성하게 하면 됩니다.

??? question "멀티턴 앱을 위한 구성 요소 수준 평가가 있나요?"
    아니요. 구성 요소 수준 평가는 단일 턴 사용 사례에만 적용됩니다. 멀티턴 앱은 전체 대화에 걸쳐 종단 간으로 평가합니다.

??? question "CI/CD에서 멀티턴 평가를 실행하려면 어떻게 하나요?"
    모듈을 불러올 때 대화를 한 번 시뮬레이션한 다음, 언어의 테스트 러너에 있는 테스트 안에서 각 `ConversationalTestCase`에 대해 단언하고 `deepeval test run`으로 실행하세요.

??? question "운영 환경에서 실패한 대화를 잡아낼 수 있나요?"
    네. 멀티턴 실행은 로컬에서 동작하며, 서비스가 시작되면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 대화 추적을 드러내고, 적절한 주석자에게 전달하고, 다음 평가를 위한 대화형 골든으로 바꿉니다. 선택 사항이며 코드를 바꿀 필요가 없습니다.
