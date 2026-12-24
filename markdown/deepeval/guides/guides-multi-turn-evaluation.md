<!-- 원문: https://deepeval.com/guides/guides-multi-turn-evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 평가

**멀티턴 평가** 는 LLM 시스템이 여러 턴의 대화에 걸쳐 얼마나 잘 컨텍스트를 유지하고, 관련성 있는 응답을 생성하고, 사용자의 의도를 충족하는지 측정하는 과정입니다. 그런데 먼저, 멀티턴 평가는 정확히 무엇이 다를까요?

챗봇, 고객 지원 에이전트, 대화형 어시스턴트 같은 멀티턴 LLM 애플리케이션은 사용자와 AI가 이전 메시지를 바탕으로 이어 가는 주고받기를 위해 설계됩니다. 입력 하나를 처리해 출력 하나를 만드는 단일 턴 LLM 애플리케이션과 달리, 멀티턴 시스템은 대화 기록을 추적하고, 앞서 나온 말을 기억하고, 변화하는 컨텍스트에 따라 응답을 조정해야 합니다.

!!! info "Info"
    멀티턴 평가의 근본적인 어려움은 **대화가 비결정적** 이라는 것입니다. n번째 AI 응답은 (n-1)번째 사용자 메시지에 의존하고, 그 메시지는 다시 이전의 모든 주고받기에 의존합니다. 그래서 표준화된 벤치마크가 단일 턴 평가보다 훨씬 어렵습니다.

좋은 결과는 어느 한 응답이 아니라 대화 전체에 걸쳐 유지되는 품질에 달려 있으므로, 멀티턴 평가는 대화를 전체적으로 평가하면서 개별 턴의 품질도 평가하는 데 초점을 맞춥니다.

*멀티턴 지표를 더 깊이 알아보려면 [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)를 참고하세요. 대화 생성을 자동화하려면 [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)를 참고하세요.*

## 멀티턴 평가와 단일 턴 평가 비교

멀티턴 평가 워크플로에 들어가기 전에, 왜 단일 턴 평가와 근본적으로 다른 접근 방식이 필요한지 이해하는 것이 중요합니다.

### 단일 턴 평가

단일 턴 평가에는 입력 하나가 출력 하나를 만든다는 단순한 대응 관계가 있습니다. 그 출력이 정확한지, 관련성이 있는지, 컨텍스트에 충실한지 평가합니다. 테스트 케이스는 그 자체로 완결됩니다.

```mermaid
flowchart LR
    A[Input] --> B[LLM] --> C[Output]
    C --> D{Evaluate}
```

단일 턴 평가에서는 입력-출력 쌍의 데이터셋을 만들고 각각에 대해 독립적으로 지표를 실행할 수 있습니다. 테스트 케이스 사이에는 의존성이 없으며, 각각이 따로 존재합니다.

### 멀티턴 평가

멀티턴 평가는 각 응답이 그 앞의 전체 대화 기록에 의존하므로 근본적으로 다릅니다. 따로 보면 관련이 없어 보이는 응답도 세 턴 전에 논의한 내용을 고려하면 완벽하게 적절할 수 있습니다.

```mermaid
flowchart LR
    subgraph Conversation["Conversation (n turns)"]
        direction LR
        U["User ↔ Assistant"]
    end
    Conversation --> E{Evaluate}
```

이로 인해 두 가지 핵심 과제가 생깁니다.

1. **기대 출력을 미리 정의할 수 없습니다.** 각 사용자 메시지는 이전 어시스턴트 응답에 의존하므로 대화가 어떤 모습일지 미리 알 수 없습니다. 그래서 `deepeval`은 고정된 입력-출력 쌍 대신 **시나리오** 를 사용합니다. 실제로 어떻게 동작하는지는 [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)를 참고하세요.

2. **품질이 유지되어야 합니다.** 완벽한 응답을 다섯 번 하고 형편없는 응답을 한 번 하는 LLM은 여전히 실패한 것입니다. 멀티턴 지표는 개별 턴뿐만 아니라 대화 전체의 일관성을 평가해야 합니다.

![사용자 입력 턴과 LLM 출력 턴이 번갈아 나오고 선택적인 시나리오, 기대 결과, 사용자 설명이 있는 멀티턴 LLM 상호 작용](../../../deepeval/media/diagrams/in-house/evaluation/conversational-test-case.webp)

`deepeval`에서 멀티턴 상호 작용은 [`ConversationalGolden`](../docs/conversation-simulator.md#simulate-a-conversation)으로 정의한 **시나리오** 별로 묶입니다. 두 대화가 같은 시나리오(예: "환불을 요구하는 화난 사용자")에서 일어나면, 정확한 메시지가 다르더라도 비교할 수 있는 것으로 간주합니다.

## 멀티턴 AI의 흔한 함정

멀티턴 대화는 단일 턴 시스템에서는 일어날 수 없는 방식으로 실패할 수 있습니다. 이러한 실패 유형을 이해하는 것이 견고한 평가 파이프라인을 구축하는 첫걸음입니다.

### 컨텍스트 및 기억 실패

멀티턴 실패에서 가장 흔한 범주는 턴에 걸쳐 컨텍스트를 유지하는 것과 관련이 있습니다.

- **이전 정보를 잊어버림**: 사용자가 턴 1에서 이름을 말했는데 어시스턴트가 턴 5에서 다시 묻습니다. 이는 신뢰를 무너뜨리고 불만을 일으킵니다.
- **앞선 발언과 모순됨**: 어시스턴트가 턴 2에서 제품 A를 추천한 다음, 모순을 인정하지 않은 채 턴 6에서 제품 A가 품절이라고 말합니다.
- **대화의 흐름을 놓침**: 여러 주제가 얽힌 복잡한 대화에서 어시스턴트가 현재 어떤 주제를 논의하고 있는지 놓칠 수 있습니다.

### 응답 품질 실패

기억이 완벽하더라도 개별 응답은 실패할 수 있습니다.

- **관련 없는 응답**: 어시스턴트가 방금 사용자가 한 말을 다루지 않는 응답을 생성하며, 컨텍스트 윈도 관리가 부실한 것이 원인인 경우가 많습니다.
- **역할 위반**: 고객 지원 어시스턴트가 갑자기 의료 조언을 하기 시작하거나, 전문 어시스턴트가 지나치게 격식 없는 말투를 사용합니다.
- **불완전한 해결**: 어시스턴트가 사용자 요청의 일부는 처리하지만 다른 측면을 무시해 사용자를 만족시키지 못합니다.

### 대화 흐름 실패

개별 턴을 넘어 전체 대화의 전개가 무너질 수 있습니다.

- **해결에 도달하지 못함**: 대화가 사용자의 문제를 끝내 해결하지 못한 채 맴돕니다. 어시스턴트가 답을 듣고도 행동하지 않으면서 계속 명확히 해 달라는 질문만 하는 경우가 많습니다.
- **성급한 종료**: 사용자의 요구가 완전히 충족되기 전에 어시스턴트가 대화를 끝내거나 주제를 바꿉니다.
- **주제 이탈**: 어시스턴트가 되돌리지 않는 가운데 대화가 사용자의 원래 의도에서 점차 멀어집니다.

## 멀티턴 평가 워크플로

멀티턴 평가는 서로에게 결과를 넘겨주는 두 환경에 걸쳐 있습니다.

- **개발**: 대화 시나리오를 정의하고, 사용자 상호 작용을 시뮬레이션하고, 멀티턴 지표로 벤치마크합니다.
- **운영**: 운영 추적을 Confident AI에서 스레드로 묶고 실패하는 대화를 잡아냅니다.

실패하는 스레드는 개발 데이터셋의 `ConversationalGolden`이 되므로, 다음 벤치마크는 운영 환경에서 무너진 대화를 다룹니다.

```mermaid
flowchart TD
    subgraph Development["Development"]
        A["1. Define Scenarios\n(ConversationalGoldens)"] --> B["2. Simulate Conversations\n(ConversationSimulator)"]
        B --> C["3. Run Multi-Turn Metrics\n(evaluate)"]
        C --> D["4. Analyze Results\n(Test Run)"]
        D -->|Iterate| A
    end
    subgraph Production["Production"]
        E["Production Threads\n(Confident AI)"] --> F["Async Evaluations"]
        F --> G["Failing Threads\n(Failure Modes)"]
        G -->|"Turn into goldens"| A
    end
    D --> E
```

!!! caution "Caution"
    흔한 지름길은 과거의 대화를 내보내 벤치마크로 지표를 실행하는 것입니다. 그 대화들은 여러분의 *현재* 시스템에 의해 만들어진 것이므로 이 방법에는 결함이 있습니다. 다음을 하지 못합니다.

    - 새로운 프롬프트 변경을 스트레스 테스트하기
    - 본 적 없는 시나리오의 회귀를 잡아내기
    - 사용자가 아직 마주치지 않은 엣지 케이스를 드러내기

    대신 **[시나리오 기반 시뮬레이션](guides-multi-turn-simulation.md)** 을 사용하세요. 필요할 때마다 새롭고 다양한 대화를 생성하므로, 운영 트래픽과 독립적으로 발전하는 재현 가능한 테스트 벤치를 얻을 수 있습니다.

## 개발 단계의 멀티턴 평가

개발 단계의 평가는 벤치마크, 즉 개선을 측정하기 위해 멀티턴 LLM 애플리케이션의 여러 버전을 같은 시나리오 집합에서 비교하는 일입니다.

```mermaid
sequenceDiagram
    participant S as ConversationSimulator
    participant C as Your LLM Application
    participant G as ConversationalGolden

    G->>S: Scenario + User Description
    loop Until outcome reached or max turns
        S->>C: Simulated user message
        C->>S: Assistant response
        S->>S: Check if expected outcome reached
    end
    S->>S: Create ConversationalTestCase
```

시뮬레이션은 세 단계로 동작합니다.

1. `ConversationalGolden`이 시나리오와 페르소나를 `ConversationSimulator`에 넣어 줍니다.
2. 시뮬레이터가 사용자 메시지를 생성하고 여러분의 LLM이 응답하며, 기대한 결과에 도달하거나 최대 턴 수에 이를 때까지 이를 반복합니다.
3. 전체 대화가 평가를 위해 `ConversationalTestCase`로 묶입니다.

### 시나리오 정의하기

멀티턴 평가는 미리 정의한 입력-출력 쌍 대신 테스트하려는 대화 상황에 대한 설명인 **시나리오** 로 시작합니다. `deepeval`에서는 이를 [`ConversationalGolden`](../docs/conversation-simulator.md#simulate-a-conversation)으로 나타냅니다.

```python
from deepeval.dataset import EvaluationDataset, ConversationalGolden, Persona

dataset = EvaluationDataset(goldens=[
    ConversationalGolden(
        scenario="Frustrated customer requesting a refund for a defective product",
        expected_outcome="Customer receives refund confirmation and apology",
        persona=Persona(characteristics="Impatient customer who has already contacted support twice"),
    ),
    ConversationalGolden(
        scenario="New user asking for help setting up their account",
        expected_outcome="User successfully creates account and understands key features",
        persona=Persona(characteristics="Non-technical user, first time using the product"),
    ),
    ConversationalGolden(
        scenario="User asking complex technical questions about API integration",
        expected_outcome="User gets accurate technical guidance with code examples",
        persona=Persona(characteristics="Senior software engineer integrating the product's REST API"),
    ),
])
```

각 골든은 정확한 메시지를 지시하지 않으면서 *대화가 무엇에 관한 것인지* 와 *성공이 어떤 모습인지* 를 정의합니다. 이것이 멀티턴 벤치마크를 가능하게 하는 핵심 통찰입니다.

!!! tip "Tip"
    애플리케이션의 주요 사용 사례, 엣지 케이스, 실패하기 쉬운 상황을 다루는 다양한 시나리오를 20개 이상 목표로 하세요. 시나리오가 많을수록 벤치마크가 견고해집니다.

### 대화 시뮬레이션하기

모든 테스트 케이스마다 LLM과 직접 대화하는 것은 시간이 많이 들고 재현할 수 없습니다. `deepeval`의 [`ConversationSimulator`](../docs/conversation-simulator.md)는 사용자 역할을 맡아 시나리오를 바탕으로 대화를 이끌어 이를 자동화합니다. 시뮬레이션 개념, 콜백 패턴, 고급 사용법을 깊이 알아보려면 [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)를 참고하세요.

설정 방법은 다음과 같습니다.

```python
from deepeval.test_case import Turn
from deepeval.conversation_simulator import ConversationSimulator

# Wrap your LLM application in a callback
async def model_callback(input: str, turns: list, thread_id: str) -> Turn:
    response = await your_llm_app(input, turns, thread_id)
    return Turn(role="assistant", content=response)

# Create simulator and run
simulator = ConversationSimulator(model_callback=model_callback)
test_cases = simulator.simulate(goldens=dataset.goldens, max_turns=10)
```

시뮬레이터는 각 `ConversationalGolden`의 사용자 역할을 연기하며, 기대한 결과에 도달하거나 최대 턴 수에 이를 때까지 반복합니다. 결과는 평가할 준비가 된 [`ConversationalTestCase`](../docs/evaluation-multiturn-test-cases.md)의 집합이며, 각각 전체 턴 기록과 함께 원래의 시나리오 및 기대한 결과를 담고 있습니다.

#### 풍부한 턴 반환하기

`model_callback`은 `Turn` 객체를 반환하며, 여기에는 `content` 외에도 더 많은 것을 담을 수 있습니다. 애플리케이션이 RAG를 사용하거나 도구를 호출한다면 반환하는 턴에 `retrieval_context`와 `tools_called`를 포함하세요. 여러 지표가 이 필드에 의존합니다.

```python
from deepeval.test_case import Turn, ToolCall

async def model_callback(input: str, turns: list, thread_id: str) -> Turn:
    result = await your_llm_app(input, turns, thread_id)
    return Turn(
        role="assistant",
        content=result["response"],
        retrieval_context=result.get("retrieved_docs"),
        tools_called=[
            ToolCall(name=tc["name"], description=tc["description"])
            for tc in result.get("tool_calls", [])
        ] or None,
    )
```

| `Turn` 필드 | 필요로 하는 지표 |
| --- | --- |
| `content` | 모든 지표 |
| `retrieval_context` | `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric`, `TurnContextualPrecisionMetric`, `TurnContextualRecallMetric` |
| `tools_called` | `ToolUseMetric`, `GoalAccuracyMetric` |

!!! tip "Tip"
    `ConversationCompletenessMetric`이나 `TurnRelevancyMetric` 같은 대화 수준 지표만 필요하다면 `Turn(role="assistant", content=...)`를 반환하는 것으로 충분합니다. 검색이나 도구 사용 품질을 평가하고 싶을 때만 추가 필드를 더하세요.

### 지표 선택하고 실행하기

`deepeval`은 대화 품질의 여러 측면을 대상으로 하는 [다양한 멀티턴 지표](guides-multi-turn-evaluation-metrics.md)를 제공합니다. 다음은 가장 흔히 사용되는 지표입니다.

| 지표 | 측정하는 것 | 사용 시점 |
| --- | --- | --- |
| `ConversationCompletenessMetric` | 대화 전체에서 사용자의 의도가 충족되는지 | 항상. 가장 근본적인 멀티턴 지표입니다 |
| `TurnRelevancyMetric` | 각 어시스턴트 응답이 사용자가 한 말과 관련이 있는지 | 항상. 주제에서 벗어나거나 맥락이 이어지지 않는 응답을 잡아냅니다 |
| `KnowledgeRetentionMetric` | 어시스턴트가 대화 앞부분에서 공유된 사실을 기억하는지 | 애플리케이션이 정보가 많은 대화를 처리할 때 |
| `RoleAdherenceMetric` | 어시스턴트가 캐릭터를 유지하고 할당된 역할을 따르는지 | 애플리케이션에 특정 페르소나나 행동 지침이 있을 때 |
| `ConversationalGEval` | 평범한 영어로 정의한 모든 사용자 지정 기준 | 기본 제공 지표가 여러분의 특정한 품질 요구 사항을 다루지 않을 때 |

!!! info "Info"
    `deepeval`은 위에 나열한 것 외에도 `GoalAccuracyMetric`, `TopicAdherenceMetric`, `ToolUseMetric`과, `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric` 같은 멀티턴 RAG 지표를 포함해 훨씬 더 많은 멀티턴 지표를 제공합니다. 전체 설명은 [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)를 참고하세요.

시뮬레이션된 대화가 준비되었으면 선택한 지표를 실행하세요.

```python
from deepeval import evaluate
from deepeval.metrics import (
    ConversationCompletenessMetric,
    TurnRelevancyMetric,
    KnowledgeRetentionMetric,
    RoleAdherenceMetric,
)

evaluate(
    test_cases=test_cases,
    metrics=[
        ConversationCompletenessMetric(),
        TurnRelevancyMetric(),
        KnowledgeRetentionMetric(),
        RoleAdherenceMetric(),
    ]
)
```

이렇게 하면 특정 시점의 LLM 애플리케이션 대화 성능을 담은 스냅샷인 **테스트 실행** 이 만들어집니다. 각 테스트 케이스는 지정한 모든 지표로 평가되어 점수, 이유, 통과/실패 결과를 냅니다.

[Confident AI의 멀티턴 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 전체 대화를 지표 점수 및 이유와 함께 검토하세요.

각 테스트 실행 뒤에 어떤 시나리오가 지속적으로 실패하고 어떤 지표의 점수가 가장 낮은지 분석하세요. 이 통찰을 활용해 시스템 프롬프트, 컨텍스트 관리 또는 검색 파이프라인을 개선한 다음, 평가를 다시 실행해 영향을 측정하세요.

### 사용자 지정 기준 사용하기

기본 제공 지표는 일반적인 품질 차원을 다루지만, 여러분의 애플리케이션에는 특정한 요구 사항이 있을 것입니다. [`ConversationalGEval`](../docs/metrics-llm-evals.md)을 사용해 평범한 영어로 사용자 지정 평가 기준을 정의하세요.

```python
from deepeval.metrics import ConversationalGEval

empathy = ConversationalGEval(
    name="Empathy",
    criteria="Evaluate whether the assistant demonstrates empathy and emotional awareness when the user expresses frustration, confusion, or dissatisfaction."
)

policy_compliance = ConversationalGEval(
    name="Policy Compliance",
    criteria="Evaluate whether the assistant follows company policies, such as not offering unauthorized discounts, not making promises outside its authority, and always directing sensitive issues to human agents."
)

evaluate(test_cases=test_cases, metrics=[empathy, policy_compliance])
```

!!! tip "Tip"
    `ConversationalGEval`은 [`GEval`](../docs/metrics-llm-evals.md)의 멀티턴 버전입니다. 개별 턴뿐만 아니라 대화 전체를 여러분의 기준에 따라 평가합니다.

## 운영 환경의 멀티턴 평가

운영 환경에서는 목표가 벤치마크에서 **실패하는 대화를 잡아내는 것** 으로 바뀝니다. 실제 사용자는 예측할 수 없으며, 그들의 대화는 개발 시나리오가 전혀 예상하지 못한 엣지 케이스를 드러낼 것입니다.

운영 환경의 평가는 다음을 충족해야 합니다.

- **비동기로 실행**: 애플리케이션의 응답에 절대 지연 시간을 더하지 않습니다
- **자동으로 확장**: 동시에 진행되는 수천 개의 대화를 처리합니다
- **다음 평가에 반영**: 실패하는 모든 대화를 데이터셋에 빠져 있던 시나리오로 바꿉니다

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 운영 스레드를 드러내고, 실패 유형별로 묶고, 알맞은 주석 작성자에게 전달해 다음 시뮬레이션 실행을 위한 골든이 되게 합니다.

### 운영 모니터링 설정하기

```mermaid
flowchart LR
    subgraph Your Infrastructure
        A[User] <-->|Conversation| B[Your LLM Application]
    end
    subgraph Confident AI
        B -->|"Export threads\n(async, no latency)"| C[Thread Logging]
        C --> D[Async Evaluation]
        D --> E[Failing Threads]
    end
```

### 대화를 스레드로 기록하기

Confident AI는 멀티턴 대화를 **스레드** 로 묶습니다. 스레드는 `ConversationalTestCase`의 운영 환경 버전입니다. 각 스레드는 전체 대화 기록을 담습니다.

[Confident AI의 실패하는 스레드](https://www.confident-ai.com/docs/llm-tracing/evaluations#offline-evaluations): 실패하는 운영 스레드를 턴마다 다시 재생해 대화가 어디에서 무너졌는지 확인하세요.

### 실패하는 스레드를 골든으로 바꾸기

실패하는 스레드는 테스트하는 내용을 바꿀 때 비로소 유용합니다. 이를 `ConversationalGolden`으로 변환해 개발 데이터셋에 추가하세요. 그러면 운영 환경에서 무너진 대화마다 벤치마크가 성장합니다.

```mermaid
flowchart LR
    A[Production Conversations] -->|Identify failures| B[Confident AI]
    B -->|Export as goldens| C[Development Dataset]
    C -->|Run benchmarks| D[Improved Application]
    D -->|Deploy| A
```

!!! tip "Tip"
    시작하려면 터미널에서 `deepeval login`을 실행하고 [Confident AI LLM 추적 설정 안내서](https://www.confident-ai.com/docs/llm-tracing/quickstart)를 따르세요.

## 맺음말

이 안내서에서는 멀티턴 평가에 단일 턴 LLM 평가와 근본적으로 다른 접근 방식이 필요하다는 것을 배웠습니다.

- **멀티턴 대화는 비결정적입니다**: 기대 출력을 미리 정의할 수 없으므로 대신 시나리오를 사용합니다
- **품질이 유지되어야 합니다**: 나쁜 턴 하나가 나머지는 좋은 대화를 망칠 수 있습니다
- **[시뮬레이션](guides-multi-turn-simulation.md)은 표준화된 벤치마크를 가능하게 합니다**: `ConversationSimulator`가 재현 가능한 테스트를 위해 사용자 상호 작용을 자동화합니다

멀티턴 실패를 잡아내기 위해 `deepeval`은 대화 수준에 적용할 수 있는 [풍부한 대화형 지표](guides-multi-turn-evaluation-metrics.md)를 제공합니다. `ConversationCompletenessMetric`과 `TurnRelevancyMetric`부터 `KnowledgeRetentionMetric`, `RoleAdherenceMetric` 등 다양합니다. `ConversationalGEval`로 사용자 지정 기준을 정의할 수도 있습니다.

!!! info "개발과 운영 비교"
    - **개발**: 시나리오 기반 골든에서 대화를 시뮬레이션하고, 멀티턴 지표로 벤치마크하고, 반복해서 개선합니다
    - **운영**: 대화 스레드를 Confident AI로 내보내고, 실패하는 것을 잡아내고, 다음 벤치마크를 위한 시나리오로 바꿉니다

적절한 평가를 갖추면 사용자가 알아차리기 전에 품질 회귀를 잡아내고, 애플리케이션이 다양한 대화 시나리오를 매끄럽게 처리하는지 확인하고, 프롬프트와 모델 변경에 관해 데이터를 바탕으로 결정하고, 운영 피드백 루프를 통해 지속적으로 개선할 수 있습니다.

## 자주 묻는 질문

??? question "멀티턴 평가란 무엇인가요?"
    멀티턴 평가는 LLM 애플리케이션이 여러 턴의 대화에 걸쳐 얼마나 잘 컨텍스트를 유지하고, 관련성 있는 응답을 생성하고, 사용자의 의도를 충족하는지 측정합니다. 각 턴을 따로 평가하는 대신 대화 전체에 점수를 매깁니다.

??? question "멀티턴 평가는 단일 턴 평가와 어떻게 다른가요?"
    단일 턴 평가는 입력-출력 쌍 하나에 점수를 매깁니다. 멀티턴 평가는 각 사용자 메시지가 이전 어시스턴트 응답에 의존하는 비결정적 대화를 처리해야 하며, 그래서 DeepEval은 고정된 입력-출력 쌍 대신 시나리오와 ConversationalGolden을 사용합니다.

??? question "DeepEval의 `ConversationalTestCase`란 무엇인가요?"
    `ConversationalTestCase`는 `Turn`(번갈아 나오는 사용자와 어시스턴트 메시지)의 리스트를 감싸며, `ConversationCompletenessMetric`과 `TurnRelevancyMetric` 같은 멀티턴 지표가 평가하는 단위입니다.

??? question "대화를 시뮬레이션해야 하는 이유는 무엇인가요?"
    대화의 각 턴은 이전 턴에 의존하므로, 단일 턴 평가에서처럼 테스트 입력을 미리 정의할 수 없습니다. 시뮬레이션에서는 LLM이 실제 애플리케이션을 상대로 사용자 역할을 연기해, 고정된 시나리오에서 재현 가능한 멀티턴 대화를 만듭니다.

??? question "어떤 멀티턴 지표로 시작해야 하나요?"
    일반적인 챗봇에는 `ConversationCompletenessMetric`, `TurnRelevancyMetric`, `KnowledgeRetentionMetric`으로 시작하세요. 페르소나가 정해진 어시스턴트에는 `RoleAdherenceMetric`과 `TopicAdherenceMetric`을, 시스템이 컨텍스트를 검색한다면 멀티턴 RAG 지표를 추가하세요.

??? question "CI/CD에서 멀티턴 평가를 실행할 수 있나요?"
    네. 고정된 ConversationalGolden 집합을 정의하고, 변경할 때마다 시뮬레이터와 지표를 실행하고, 점수가 임곗값 아래로 떨어지면 파이프라인을 실패시키세요. 같은 시나리오와 같은 애플리케이션 버전은 통계적으로 재현 가능한 대화를 만들므로, 이렇게 하면 대화의 회귀를 일찍 잡아낼 수 있습니다.

??? question "운영 환경에서 멀티턴 품질을 어떻게 모니터링하나요?"
    운영 추적을 `thread_id`로 묶어 각 대화가 [Confident AI](https://www.confident-ai.com/products/llm-observability)의 스레드가 되게 하세요. 실패하는 스레드가 비동기로 드러나고, 턴마다 다시 재생해 대화가 어디에서 벗어났는지 볼 수 있으며, 다음 시뮬레이션 실행을 위한 골든이 됩니다.

## 다음 단계와 추가 자료

이미 운영 중이라면, [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패하는 운영 대화를 잡아내고, 실패 유형별로 묶고, 다음 시뮬레이션 실행을 위한 `ConversationalGolden`으로 바꿔 줍니다. 다음으로 할 일은 다음과 같습니다.

1. **지표 살펴보기**: [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)에서 각 멀티턴 지표가 어떻게 동작하는지 알아보세요
2. **시뮬레이션 설정하기**: [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)를 따라 테스트 벤치를 자동화하세요
3. **운영 스레드 연결하기**: 터미널에서 `deepeval login`을 실행해 스레드를 Confident AI로 보내기 시작하세요
4. **빠른 시작 읽기**: 직접 따라 해 보려면 [챗봇 평가 빠른 시작](../docs/getting-started-chatbots.md)을 확인하세요
5. **레퍼런스 문서**: [ConversationalTestCase](../docs/evaluation-multiturn-test-cases.md) · [ConversationSimulator](../docs/conversation-simulator.md) · [EvaluationDataset](../docs/evaluation-datasets.md)
6. **커뮤니티 참여하기**: 질문이 있으신가요? [DeepEval Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요. 기꺼이 도와드리겠습니다!

**축하합니다 🎉!** 이제 LLM 애플리케이션을 위한 견고한 멀티턴 평가 파이프라인을 구축하는 데 필요한 지식을 갖추었습니다.
