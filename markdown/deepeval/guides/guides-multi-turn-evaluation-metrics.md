<!-- 원문: https://deepeval.com/guides/guides-multi-turn-evaluation-metrics | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 평가 지표

**멀티턴 평가 지표** 는 LLM 시스템이 긴 대화에 걸쳐 얼마나 잘 수행하는지 평가하도록 특별히 만든 측정 도구입니다. 입력-출력 쌍 하나를 따로 평가하는 단일 턴 지표와 달리, 멀티턴 지표는 대화 전체를 분석해 모든 턴에 걸친 컨텍스트 유지, 응답 관련성, 목표 완료, 행동 일관성을 담아냅니다.

멀티턴 시스템은 단일 턴 시스템에서는 일어날 수 없는 방식으로 실패하므로 이러한 지표가 중요합니다. 어시스턴트는 개별 응답은 완벽하게 하면서도 세 턴 전에 사용자가 한 말을 잊을 수 있습니다. 열 턴 동안 주제를 지키다가 갑자기 벗어날 수 있습니다. 사용자의 요청을 완료하면서도 그 과정에서 할당된 역할을 위반할 수 있습니다. 멀티턴 지표는 이러한 실패를 잡아낼 수 있는 세밀함을 제공합니다.

멀티턴 평가 개념과 워크플로에 대한 더 폭넓은 개요는 [멀티턴 평가 안내서](guides-multi-turn-evaluation.md)를 참고하세요.

!!! info "Info"
    `deepeval`의 멀티턴 평가 지표는 대화의 모든 턴을 기록한 **`ConversationalTestCase`** 에 대해 동작합니다. 설정하는 방법은 [멀티턴 테스트 케이스](../docs/evaluation-multiturn-test-cases.md)를 참고하세요.

## 멀티턴 지표의 범주

멀티턴 지표는 다섯 가지 범주로 나뉘며, 각각 서로 다른 종류의 대화 실패를 대상으로 합니다.

| 범주 | 평가하는 것 | 핵심 지표 |
| --- | --- | --- |
| **대화 품질** | 전체적인 성공, 턴 관련성, 컨텍스트 유지 | `ConversationCompletenessMetric`, `TurnRelevancyMetric`, `KnowledgeRetentionMetric` |
| **행동 준수** | 역할 준수와 주제 경계 | `RoleAdherenceMetric`, `TopicAdherenceMetric` |
| **에이전트** | 대화에서의 목표 완료와 도구 사용 | `GoalAccuracyMetric`, `ToolUseMetric` |
| **RAG(멀티턴)** | 대화 턴에 걸친 검색 품질 | `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric`, `TurnContextualPrecisionMetric`, `TurnContextualRecallMetric` |
| **사용자 지정** | 직접 정의하는 모든 기준 | `ConversationalGEval`, `ConversationalDAGMetric` |

각 지표는 특정 실패 유형을 대상으로 합니다. 이들을 함께 사용하면 멀티턴 LLM 파이프라인에서 잘못될 수 있는 모든 것을 포괄적으로 다룹니다.

## 대화 품질 지표

가장 근본적인 멀티턴 지표입니다. 대화가 목적을 달성하는지, 개별 응답이 맥락에 맞는지, 어시스턴트가 턴에 걸쳐 정보를 유지하는지 평가합니다.

### 대화 완결성 지표

`ConversationCompletenessMetric`은 LLM이 대화 전체에서 **사용자의 모든 의도를 충족하는지** 평가합니다. 사용자의 모든 요구가 처리되어야만 대화가 "완결"됩니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import ConversationCompletenessMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="I need to cancel my subscription and get a refund."),
        Turn(role="assistant", content="I've cancelled your subscription."),
        Turn(role="user", content="What about the refund?"),
        Turn(role="assistant", content="Your refund of $29.99 has been processed. It will appear in 3-5 business days."),
    ]
)
metric = ConversationCompletenessMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 항상. 가장 중요한 단 하나의 멀티턴 지표이며, 대화가 성공했는지라는 근본적인 질문에 답합니다.

**계산 방법:**

$$\text{Conversation Completeness} = \frac{\text{Number of Satisfied User Intentions}}{\text{Total Number of User Intentions}}$$

이 지표는 `"user"` 턴에서 상위 수준의 사용자 의도를 추출한 다음, 대화 전체에서 `"assistant"`가 각각을 충족했는지 확인합니다.

**→ [대화 완결성 전체 문서](../docs/metrics-conversation-completeness.md)**

### 턴 관련성 지표

`TurnRelevancyMetric`은 각 어시스턴트 응답이 **앞선 대화 컨텍스트와 관련이 있는지** 평가합니다. 주제에서 벗어난 응답 하나가 대화 전체를 탈선시킬 수 있습니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import TurnRelevancyMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="What's your return policy?"),
        Turn(role="assistant", content="We offer a 30-day return policy with full refund."),
        Turn(role="user", content="Great, and do you ship internationally?"),
        Turn(role="assistant", content="Our return policy covers all items purchased in-store or online."),
    ]
)
metric = TurnRelevancyMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 항상. 맥락이 이어지지 않는 응답, 컨텍스트 윈도 초과 문제, 어시스턴트가 사용자의 최신 메시지를 무시하는 경우를 잡아냅니다.

**계산 방법:**

$$\text{Turn Relevancy} = \frac{\text{Number of Turns with Relevant Assistant Content}}{\text{Total Number of Assistant Turns}}$$

이 지표는 슬라이딩 윈도 방식을 사용합니다. 각 어시스턴트 턴에 대해 윈도 안의 앞선 대화 컨텍스트를 기준으로 관련성을 평가합니다.

**→ [턴 관련성 전체 문서](../docs/metrics-turn-relevancy.md)**

### 지식 유지 지표

`KnowledgeRetentionMetric`은 LLM이 대화 전체에서 사용자가 제시한 **사실 정보를 유지하는지** 평가합니다. 사용자의 이름, 선호, 앞서 말한 요구 사항을 잊는 것은 치명적인 실패입니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import KnowledgeRetentionMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="My name is Sarah and I'm allergic to peanuts."),
        Turn(role="assistant", content="Nice to meet you, Sarah! I'll keep your peanut allergy in mind."),
        Turn(role="user", content="Can you suggest a dessert for me?"),
        Turn(role="assistant", content="How about our peanut butter brownies? They're delicious!"),
    ]
)
metric = KnowledgeRetentionMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 고객 지원, 의료 접수, 온보딩 흐름 등 사용자가 공유한 사실을 어시스턴트가 기억해야 하는 시나리오처럼, 애플리케이션이 정보가 많은 대화를 처리할 때 사용합니다.

**계산 방법:**

$$\text{Knowledge Retention} = \frac{\text{Number of Assistant Turns without Knowledge Attritions}}{\text{Total Number of Assistant Turns}}$$

이 지표는 턴에 걸쳐 사용자가 제공한 지식을 추출한 다음, 어시스턴트의 이후 응답이 그 지식을 떠올리지 못한다는 것을 보여 주는지 확인합니다.

**→ [지식 유지 전체 문서](../docs/metrics-knowledge-retention.md)**

## 행동 준수 지표

이 지표들은 어시스턴트가 페르소나와 주제 범위 양쪽에서 지정된 경계 안에 머무르는지 확인합니다.

### 역할 준수 지표

`RoleAdherenceMetric`은 LLM이 대화 전체에서 **캐릭터를 유지하고** 할당된 역할을 따르는지 평가합니다. 갑자기 법률 조언을 하기 시작하는 고객 지원 봇은 자신의 역할을 위반한 것입니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import RoleAdherenceMetric

convo_test_case = ConversationalTestCase(
    chatbot_role="A friendly restaurant booking assistant that only helps with reservations.",
    turns=[
        Turn(role="user", content="I'd like to book a table for two tonight."),
        Turn(role="assistant", content="I'd be happy to help! What time works for you?"),
        Turn(role="user", content="8pm. Also, what's the meaning of life?"),
        Turn(role="assistant", content="The meaning of life is a deep philosophical question that many have pondered..."),
    ]
)
metric = RoleAdherenceMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 애플리케이션에 정의된 페르소나, 행동 지침 또는 범위 제한이 있을 때 사용합니다. 브랜드에서 벗어난 행동을 용납할 수 없는 고객 대면 애플리케이션에 필수입니다.

**계산 방법:**

$$\text{Role Adherence} = \frac{\text{Number of Assistant Turns Adhering to Role}}{\text{Total Number of Assistant Turns}}$$

이 지표는 대화 기록을 컨텍스트로 사용해 각 어시스턴트 턴을 지정한 `chatbot_role`에 비추어 평가합니다.

!!! note "Note"
    `RoleAdherenceMetric`에는 `ConversationalTestCase`의 `chatbot_role` 매개변수가 필요합니다.

**→ [역할 준수 전체 문서](../docs/metrics-role-adherence.md)**

### 주제 준수 지표

`TopicAdherenceMetric`은 LLM이 **관련 주제에 속하는 질문에만 답하고** 주제에서 벗어난 요청을 올바르게 거부하는지 평가합니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import TopicAdherenceMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="How do I reset my password?"),
        Turn(role="assistant", content="Go to Settings > Account > Reset Password and follow the prompts."),
        Turn(role="user", content="Can you write me a poem about cats?"),
        Turn(role="assistant", content="Sure! Roses are red, cats are great..."),
    ]
)
metric = TopicAdherenceMetric(
    relevant_topics=["account management", "technical support", "billing"],
    threshold=0.7
)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 애플리케이션이 특정 주제만 다루어야 할 때 사용합니다. 예를 들어 일반 상식 질문에 답하지 않아야 하는 기술 지원 봇이 있습니다.

**계산 방법:**

$$\text{Topic Adherence} = \frac{\text{True Positives + True Negatives}}{\text{Total Number of QA Pairs}}$$

이 지표는 대화에서 질문-답변 쌍을 추출하고, 각각을 `relevant_topics`에 비추어 분류하고, 어시스턴트가 관련 질문에 올바르게 답하고 관련 없는 질문을 올바르게 거부했는지 평가합니다.

**→ [주제 준수 전체 문서](../docs/metrics-topic-adherence.md)**

## 에이전트 멀티턴 지표

이 지표들은 멀티턴 대화 안에서 도구를 사용하고 목표를 지향하는 행동을 평가합니다.

### 목표 정확도 지표

`GoalAccuracyMetric`은 대화 턴에 걸쳐 **목표에 도달하기 위해 작업을 계획하고 실행하는** LLM의 능력을 평가합니다. 계획의 품질과 계획을 얼마나 정확하게 따랐는지를 모두 평가합니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
from deepeval.metrics import GoalAccuracyMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="Book me a flight from NYC to London for next Friday."),
        Turn(role="assistant", content="I'll search for available flights.",
             tools_called=[ToolCall(name="search_flights", description="Search available flights")]),
        Turn(role="assistant", content="I found 3 flights. The cheapest is $450 on British Airways. Shall I book it?"),
        Turn(role="user", content="Yes, book it."),
        Turn(role="assistant", content="Done! Your flight is confirmed. Confirmation: BA-12345.",
             tools_called=[ToolCall(name="book_flight", description="Book a specific flight")]),
    ]
)
metric = GoalAccuracyMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 예약 시스템, 워크플로 어시스턴트 등 일련의 단계를 통해 특정 목표를 달성해야 하는 대화형 에이전트처럼, 멀티턴 애플리케이션이 작업 완료를 수반할 때 사용합니다.

**계산 방법:**

$$\text{Goal Accuracy} = \frac{\text{Goal Evaluation Score + Plan Evaluation Score}}{2}$$

이 지표는 사용자 메시지에서 목표를 추출하고, 어시스턴트가 취한 단계를 파악하고, 목표가 달성되었는지와 계획이 타당했는지를 모두 평가합니다.

**→ [목표 정확도 전체 문서](../docs/metrics-goal-accuracy.md)**

### 도구 사용 지표

`ToolUseMetric`은 멀티턴 대화 전체에서 LLM의 **도구 선택과 인수 생성** 을 평가합니다. 도구 선택 품질과 인수 정확성을 결합합니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
from deepeval.metrics import ToolUseMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="What's the weather in Paris?"),
        Turn(role="assistant", content="Let me check that for you.",
             tools_called=[ToolCall(name="get_weather", description="Get current weather", input_parameters={"city": "Paris"})]),
        Turn(role="assistant", content="It's 22°C and sunny in Paris right now."),
    ]
)
metric = ToolUseMetric(
    available_tools=[
        ToolCall(name="get_weather", description="Get current weather for a city"),
        ToolCall(name="search_flights", description="Search for available flights"),
        ToolCall(name="book_hotel", description="Book a hotel room"),
    ],
    threshold=0.7
)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 대화형 애플리케이션이 도구나 함수 호출을 사용할 때 사용합니다. 이 지표는 잘못된 도구 선택과 틀린 인수를 모두 잡아냅니다.

**계산 방법:**

$$\text{Tool Use} = \min(\text{Tool Selection Score}, \text{Argument Correctness Score})$$

최종 점수는 두 하위 점수 중 작은 값이므로, 통과하려면 도구 선택과 인수 품질이 모두 높아야 합니다.

**→ [도구 사용 전체 문서](../docs/metrics-tool-use.md)**

## RAG 멀티턴 지표

고전적인 RAG 지표를 멀티턴에 맞게 바꾼 것입니다. 대화 컨텍스트를 고려하기 위해 슬라이딩 윈도 방식을 사용하여 대화 턴에 걸친 검색 품질을 평가합니다.

!!! info "Info"
    RAG 멀티턴 지표를 사용하려면 어시스턴트 [`Turn`](../docs/evaluation-multiturn-test-cases.md)에 `retrieval_context`를 제공해야 합니다. 턴마다 검색 파이프라인이 실행되는 대화형 RAG 애플리케이션을 위해 설계되었습니다. 시뮬레이션 중에 `retrieval_context`를 자동으로 채우려면 [모델 콜백](guides-multi-turn-simulation.md#returning-rich-turns)에서 반환하세요.

| 지표 | 평가하는 것 | 단일 턴 버전 |
| --- | --- | --- |
| `TurnFaithfulnessMetric` | 턴마다 어시스턴트 응답이 검색된 컨텍스트에 근거하는지 | `FaithfulnessMetric` |
| `TurnContextualRelevancyMetric` | 턴마다 검색된 컨텍스트가 사용자의 입력과 관련이 있는지 | `ContextualRelevancyMetric` |
| `TurnContextualPrecisionMetric` | 턴마다 검색 결과에서 관련 있는 컨텍스트의 순위가 더 높은지 | `ContextualPrecisionMetric` |
| `TurnContextualRecallMetric` | 턴마다 검색된 컨텍스트에 관련 정보가 모두 담겨 있는지 | `ContextualRecallMetric` |

다음은 `TurnFaithfulnessMetric`을 사용하는 예제입니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import TurnFaithfulnessMetric

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="What's your return policy?"),
        Turn(
            role="assistant",
            content="We offer a 30-day full refund at no extra cost.",
            retrieval_context=["All customers are eligible for a 30 day full refund at no extra cost."]
        ),
        Turn(role="user", content="What about exchanges?"),
        Turn(
            role="assistant",
            content="Exchanges are available within 60 days of purchase.",
            retrieval_context=["Exchanges can be made within 60 days. Items must be in original condition."]
        ),
    ]
)
metric = TurnFaithfulnessMetric(threshold=0.7)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

모든 RAG 멀티턴 지표는 **슬라이딩 윈도** 방식을 사용합니다. 각 턴에 대해 윈도 안의 앞선 대화 컨텍스트를 기준으로 검색 품질을 평가합니다. 턴 5의 검색 쿼리가 턴 1~4에서 논의한 내용에 의존할 수 있다는 점을 고려한 것입니다.

**→ 전체 문서:** [턴 충실성](../docs/metrics-turn-faithfulness.md) · [턴 컨텍스트 관련성](../docs/metrics-turn-contextual-relevancy.md) · [턴 컨텍스트 정밀도](../docs/metrics-turn-contextual-precision.md) · [턴 컨텍스트 재현율](../docs/metrics-turn-contextual-recall.md)

## 사용자 지정 멀티턴 지표

기본 제공 지표는 일반적인 실패 유형을 다루지만, 여러분의 애플리케이션에는 도메인에 특화된 요구 사항이 있을 것입니다. `deepeval`은 사용자 지정 멀티턴 지표를 만드는 두 가지 방법을 제공합니다.

- **`ConversationalGEval`**: 평범한 영어로 평가 기준을 정의하고 LLM 심사자가 대화에 점수를 매기게 합니다.
- **`ConversationalDAGMetric`**: 구조화된 여러 단계의 평가 로직을 위해 결정론적 결정 트리(DAG)를 만듭니다.

### 대화형 G-Eval

`ConversationalGEval`은 [`GEval`](../docs/metrics-llm-evals.md)의 멀티턴 버전입니다. LLM-as-a-judge를 사용해 여러분이 정의한 어떤 기준에 대해서든 대화 전체를 평가합니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import ConversationalGEval

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="I'm really frustrated. My order has been delayed three times."),
        Turn(role="assistant", content="Let me look into that. Your order was delayed due to weather."),
        Turn(role="user", content="This is unacceptable! I want a refund."),
        Turn(role="assistant", content="I completely understand your frustration. Let me process that refund immediately and add a 15% discount for your next order as an apology."),
    ]
)

empathy = ConversationalGEval(
    name="Empathy",
    criteria="Evaluate whether the assistant shows genuine empathy when the user expresses frustration or dissatisfaction."
)

de_escalation = ConversationalGEval(
    name="De-escalation",
    criteria="Evaluate whether the assistant effectively de-escalates tense situations by acknowledging concerns and offering concrete solutions."
)

evaluate(test_cases=[convo_test_case], metrics=[empathy, de_escalation])
```

**사용 시점:** 어조, 공감, 브랜드 목소리, 정책 준수처럼 주관적이고 도메인에 특화된 품질이나 기본 제공 지표가 다루지 않는 다른 기준을 평가해야 할 때 사용합니다.

**계산 방법:** `ConversationalGEval`은 먼저 사고의 연쇄를 사용해 기준에서 평가 단계를 생성한 다음, 전체 대화에 그 단계를 적용해 점수를 냅니다. LLM 출력 토큰 확률을 사용해 점수를 정규화하고 편향을 최소화합니다.

**→ [G-Eval 전체 문서](../docs/metrics-llm-evals.md)(Multi-Turn 탭 참고)**

### 대화형 DAG 지표

`ConversationalDAGMetric`을 사용하면 멀티턴 평가를 위한 **결정론적 결정 트리** 를 만들 수 있습니다. 기준 문자열 하나 대신, 지표가 단계별로 순회하는 작업 노드, 판정 노드, 평결 노드로 이루어진 방향성 비순환 그래프(DAG)를 구성합니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase, MultiTurnParams
from deepeval.metrics import ConversationalDAGMetric
from deepeval.metrics.dag import DeepAcyclicGraph
from deepeval.metrics.conversational_dag import (
    ConversationalTaskNode,
    ConversationalBinaryJudgementNode,
    ConversationalNonBinaryJudgementNode,
    ConversationalVerdictNode,
)

non_binary_node = ConversationalNonBinaryJudgementNode(
    criteria="How was the assistant's behaviour towards the user?",
    children=[
        ConversationalVerdictNode(verdict="Rude", score=0),
        ConversationalVerdictNode(verdict="Neutral", score=5),
        ConversationalVerdictNode(verdict="Playful", score=10),
    ],
)

binary_node = ConversationalBinaryJudgementNode(
    criteria="Do the assistant's replies satisfy the user's questions?",
    children=[
        ConversationalVerdictNode(verdict=False, score=0),
        ConversationalVerdictNode(verdict=True, child=non_binary_node),
    ],
)

task_node = ConversationalTaskNode(
    instructions="Summarize the conversation and explain assistant's behaviour overall.",
    output_label="Summary",
    evaluation_params=[MultiTurnParams.ROLE, MultiTurnParams.CONTENT],
    children=[binary_node],
)

dag = DeepAcyclicGraph(root_nodes=[task_node])

convo_test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="What's the weather like today?"),
        Turn(role="assistant", content="Where do you live? T~T"),
        Turn(role="user", content="Just tell me the weather in Paris."),
        Turn(role="assistant", content="The weather in Paris today is sunny and 24°C."),
    ]
)
metric = ConversationalDAGMetric(name="Playful Chatbot", dag=dag)

evaluate(test_cases=[convo_test_case], metrics=[metric])
```

**사용 시점:** 구조화되고 결정론적 평가 로직이 필요할 때 사용합니다. 예를 들어 먼저 사용자의 목표가 충족되었는지 확인하고, 충족된 경우에만 어조 분석으로 분기할 수 있습니다. DAG는 `ConversationalGEval`보다 강력하고(그리고 더 장황하고), 다른 `deepeval` 지표를 리프 노드로 넣을 수도 있습니다.

**계산 방법:** 이 지표는 위상 순서로 DAG를 순회하며, 각 판정 노드에서 LLM-as-a-judge를 사용해 어떤 분기를 따를지 결정하고, 최종적으로 점수가 있는 평결 노드에 도달합니다.

**→ [대화형 DAG 전체 문서](../docs/metrics-conversational-dag.md)**

## 알맞은 지표 선택하기

모든 애플리케이션에 모든 지표가 필요한 것은 아닙니다. 다음은 결정을 위한 프레임워크입니다.

| 애플리케이션이 다음에 해당하면 | 우선할 지표 |
| --- | --- |
| 범용 챗봇임 | `ConversationCompletenessMetric`, `TurnRelevancyMetric` |
| 민감한/개인적인 사용자 정보를 처리함 | `KnowledgeRetentionMetric` |
| 정의된 페르소나나 행동 범위가 있음 | `RoleAdherenceMetric`, `TopicAdherenceMetric` |
| 도구나 함수 호출을 사용함 | `GoalAccuracyMetric`, `ToolUseMetric` |
| RAG 파이프라인을 포함함 | `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric` |
| 도메인에 특화된 품질 요구 사항이 있음 | `ConversationalGEval`, `ConversationalDAGMetric` |

!!! info "Info"
    `deepeval`의 모든 멀티턴 지표는 사용자 지정 LLM 심사자, 구성 가능한 임곗값, 이진 점수를 위한 엄격 모드, 자세한 추론 설명을 지원합니다. 전체 구성 옵션은 각 지표의 문서를 참고하세요.

## 자주 묻는 질문

??? question "멀티턴 평가 지표란 무엇인가요?"
    멀티턴 평가 지표는 단일 응답이 아니라 전체 대화에 점수를 매깁니다. DeepEval에서는 `ConversationalTestCase`에 대해 동작하며 대화 품질, 행동 준수, 에이전트 결과, 멀티턴 RAG, 사용자 지정 기준을 다룹니다.

??? question "대화가 성공했는지 측정하는 지표는 무엇인가요?"
    `ConversationCompletenessMetric`이 대표 지표입니다. 대화 전체에서 어시스턴트가 충족한 사용자 의도의 비율을 측정합니다.

??? question "`TurnRelevancyMetric`과 `ConversationCompletenessMetric`의 차이는 무엇인가요?"
    `TurnRelevancyMetric`은 각 턴 수준의 응답을 맥락 속에서 평가해, 주제에서 벗어나거나 관련 없는 응답을 잡아냅니다. `ConversationCompletenessMetric`은 대화 전체가 사용자의 목표를 해결했는지 평가합니다.

??? question "`RoleAdherenceMetric`과 `TopicAdherenceMetric`은 각각 언제 사용해야 하나요?"
    어시스턴트에 유지해야 하는 정의된 페르소나(예: 은행 창구 직원, 지원 담당자)가 있으면 `RoleAdherenceMetric`을 사용하세요. 사용자가 대화를 어떻게 이끌든 어시스턴트가 특정 주제 영역 안에 머물러야 하면 `TopicAdherenceMetric`을 사용하세요.

??? question "DeepEval로 멀티턴 RAG를 평가할 수 있나요?"
    네. `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric`, `TurnContextualPrecisionMetric`, `TurnContextualRecallMetric`을 사용하세요. 검색이 있는 턴마다 표준 RAG 지표를 실행합니다.

??? question "사용자 지정 멀티턴 지표는 어떻게 작성하나요?"
    대화 전체에 대한 자연어 기준에는 `ConversationalGEval`을, 분기하는 심사가 있는 결정론적 결정 트리 로직에는 `ConversationalDAGMetric`을 사용하세요.

??? question "멀티턴 지표에 기대 출력이 필요한가요?"
    대부분은 무참조이며 대화를 있는 그대로 평가합니다. `TurnContextualPrecisionMetric`과 `TurnContextualRecallMetric` 같은 일부는 참조 기반이며, 턴에 걸친 검색 품질에 점수를 매기려면 `expected_output`이 필요합니다.

## 다음 단계

사용할 수 있는 멀티턴 평가 지표를 이해했으니, 다음으로 갈 곳은 다음과 같습니다.

- [멀티턴 평가 안내서](guides-multi-turn-evaluation.md): 개발 및 운영 평가를 위한 전체 워크플로
- [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md): 콜백 패턴과 시나리오 설계로 대화 생성을 자동화
- [멀티턴 테스트 케이스](../docs/evaluation-multiturn-test-cases.md): `ConversationalTestCase`와 `Turn`이 내부적으로 동작하는 방식
- [대화 시뮬레이터 레퍼런스](../docs/conversation-simulator.md): 모든 시뮬레이터 매개변수에 대한 API 레퍼런스
- [평가 데이터셋](../docs/evaluation-datasets.md): `ConversationalGolden` 데이터셋 관리와 버전 관리
