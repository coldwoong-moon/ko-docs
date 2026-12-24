<!-- 원문: https://deepeval.com/guides/guides-multi-turn-simulation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 시뮬레이션

**멀티턴 시뮬레이션** 은 시뮬레이션된 사용자와 LLM 애플리케이션 사이의 현실적인 대화를 자동으로 생성하는 과정입니다. 멀티턴 평가의 기반이며, 시뮬레이션이 없다면 테스트하려는 모든 시나리오마다 애플리케이션과 직접 대화해야 합니다.

그런데 왜 시뮬레이션을 할까요? 다른 방법을 생각해 보세요. 사용자 메시지와 기대하는 어시스턴트 응답의 고정된 리스트를 작성하는 것입니다. 이 방법은 입력 하나가 출력 하나를 만드는 단일 턴 평가에는 통합니다. 멀티턴 평가에서는 **사용자의 다음 메시지가 어시스턴트가 방금 한 말에 의존합니다**. 턴마다 대화가 다른 방향으로 갈라지므로 대화를 미리 예측할 수 없습니다.

시뮬레이션은 LLM이 사용자 역할을 연기하게 하여 이를 해결합니다. LLM이 맥락에 맞는 메시지를 실시간으로 생성하고, 여러분의 실제 애플리케이션이 응답합니다. 그 결과 실제 사용을 가깝게 반영하는 자연스럽고 동적인 대화가 나옵니다.

!!! info "Info"
    시뮬레이션이 개발 및 운영 파이프라인에 어떻게 들어맞는지를 포함한 전체 평가 워크플로는 [멀티턴 평가 안내서](guides-multi-turn-evaluation.md)를 참고하세요.

## 시뮬레이션이 중요한 이유

시뮬레이션이 없으면 팀은 보통 두 가지 접근 방식 중 하나에 의존하게 되며, 둘 다 결함이 있습니다.

### 수동 테스트

팀의 누군가가 애플리케이션과 대화하면서 몇 가지 시나리오를 시도하고 결과를 눈으로 훑어봅니다. 이 방법은 다음과 같은 이유로 실패합니다.

- **느립니다**: 50개 시나리오를 여러 턴에 걸쳐 철저히 테스트하려면 몇 시간이 걸립니다
- **재현할 수 없습니다**: 테스터마다 다른 메시지를 보내므로 변경 전후 비교가 의미 없어집니다
- **편향되어 있습니다**: 사람은 무의식적으로 대화를 예상된 경로로 이끌어, 실제 사용자가 일으키는 엣지 케이스를 놓칩니다

### 과거 대화 재생

운영 환경에서 과거의 대화를 내보내 오프라인으로 평가합니다. 매력적으로 들리지만 근본적인 결함이 있습니다. **그 대화들은 여러분의 현재 시스템이 생성한 것입니다**. 사용자의 메시지가 이전 응답에 의해 만들어졌으므로, 새 프롬프트가 같은 시나리오를 어떻게 처리할지 알려 줄 수 없습니다.

예를 들어 현재 시스템이 항상 첫 응답으로 "주문 번호가 무엇인가요?"라고 묻는다면, 과거의 모든 대화에서 사용자는 두 번째 턴에 주문 번호를 말합니다. 시스템이 대신 "무엇을 도와드릴까요?"라고 묻도록 바꾸면 그 과거 대화들은 이제 관련이 없어집니다. 사용자는 완전히 다른 말을 했을 것이기 때문입니다.

### 시뮬레이션이 제공하는 것

시뮬레이션은 두 문제를 모두 해결합니다.

- **재현 가능**: 같은 시나리오와 같은 애플리케이션 버전이면 매번 같은(또는 통계적으로 비슷한) 대화가 나옵니다
- **확장 가능**: 대화 100개를 몇 시간이 아니라 몇 분 만에 병렬로 생성합니다
- **앞을 내다봄**: 모든 시뮬레이션이 여러분의 *현재* 애플리케이션을 상대로 실행되므로 회귀를 실시간으로 잡아냅니다
- **다양함**: 시뮬레이션된 사용자가 자연스러운 변형을 가져와, 직접 테스트할 생각을 하지 못했을 엣지 케이스를 드러냅니다

## 핵심 개념

코드에 들어가기 전에 시뮬레이션을 동작하게 하는 핵심 객체를 이해해 보겠습니다.

### ConversationalGolden

[`ConversationalGolden`](../docs/conversation-simulator.md#simulate-a-conversation)은 정확한 메시지를 규정하지 않으면서 대화가 *무엇에* 관한 것이어야 하는지 정의합니다. 세 가지 핵심 필드가 있습니다.

| 필드 | 목적 |
| --- | --- |
| `scenario` | 테스트하는 상황(예: "환불을 요구하는 불만스러운 고객") |
| `expected_outcome` | 성공의 모습(예: "고객이 환불 확인과 사과를 받음") |
| `persona` | 시뮬레이션된 사용자가 누구이고 어떻게 행동하는지 설명하는 [`Persona`](../docs/conversation-simulator-voice-personas.md) |

```python
from deepeval.dataset import ConversationalGolden, Persona

golden = ConversationalGolden(
    scenario="Frustrated customer requesting a refund for a defective product",
    expected_outcome="Customer receives refund confirmation and apology",
    persona=Persona(characteristics="Impatient customer who has already contacted support twice"),
)
```

시뮬레이터는 세 필드를 모두 사용해 현실적인 사용자 메시지를 생성합니다. `scenario`는 주제를 정하고, 페르소나의 `characteristics`는 어조와 행동을 만들고, `expected_outcome`은 대화가 자연스러운 결말에 도달한 때를 시뮬레이터에 알려 줍니다.

!!! tip "Tip"
    페르소나의 `characteristics`가 구체적일수록 시뮬레이션이 현실적입니다. "고객"(모호함)과 "전문 용어에 혼란스러워하고 이해하지 못하면 질문을 반복하는 경향이 있는, 기술에 익숙하지 않은 사용자"(구체적이며, 더 흥미롭고 까다로운 대화를 만듦)를 비교해 보세요.

### ConversationSimulator

`ConversationSimulator`는 주고받기를 오케스트레이션합니다. 다음과 같이 동작합니다.

1. `ConversationalGolden`에서 `scenario`와 `persona`를 읽습니다
2. 시나리오와 대화 기록을 바탕으로 사용자 메시지를 생성합니다
3. 그 메시지를 `model_callback`을 통해 애플리케이션에 전달합니다
4. 어시스턴트의 응답을 받습니다
5. `expected_outcome`에 도달했는지 확인합니다
6. 결과에 도달하거나 최대 턴 수에 이를 때까지 2~5단계를 반복합니다

```mermaid
sequenceDiagram
    participant G as ConversationalGolden
    participant S as ConversationSimulator
    participant C as Your LLM Application

    G->>S: Scenario + Persona
    loop Until outcome reached or max turns
        S->>C: Simulated user message
        C->>S: Assistant response (Turn)
        S->>S: Check expected outcome
    end
    S->>S: Package into ConversationalTestCase
```

결과는 모든 턴이 기록된 완전한 대화인 `ConversationalTestCase`이며, `deepeval`의 어떤 [멀티턴 지표](guides-multi-turn-evaluation-metrics.md)로든 평가할 준비가 되어 있습니다.

### ConversationalTestCase

시뮬레이션의 출력입니다. 대화 중에 생긴 [`Turn`](../docs/evaluation-multiturn-test-cases.md)의 전체 리스트와 함께 골든에서 가져온 원래의 시나리오 및 기대한 결과를 담고 있습니다. `evaluate()`에 전달하는 객체가 이것입니다.

```python
from deepeval.test_case import ConversationalTestCase, Turn

test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="I want a refund for order #1234."),
        Turn(role="assistant", content="I'd be happy to help with that. Let me look up order #1234."),
        Turn(role="user", content="It's been defective since day one."),
        Turn(role="assistant", content="I'm sorry to hear that. I've processed a full refund to your original payment method."),
    ]
)
```

## 모델 콜백

`model_callback`은 시뮬레이터와 애플리케이션을 잇는 다리입니다. 사용자 메시지를 받아 애플리케이션의 응답을 `Turn`으로 반환하는 비동기 함수입니다.

### 최소한의 콜백

가장 단순한 콜백에는 `input` 매개변수만 필요합니다.

```python
from deepeval.test_case import Turn

async def model_callback(input: str) -> Turn:
    response = await your_llm_app(input)
    return Turn(role="assistant", content=response)
```

이는 대화 기록이 내부에서 관리되는(예: 세션을 추적하는 API를 통해) 상태 비저장 애플리케이션에 통합니다. 시뮬레이터가 사용자 메시지 문자열을 보내면 애플리케이션이 응답을 반환합니다.

### 대화 기록을 사용하는 콜백

대부분의 애플리케이션은 맥락에 맞는 응답을 생성하기 위해 전체 대화 기록에 접근해야 합니다. `turns` 매개변수를 추가하세요.

```python
from typing import List
from deepeval.test_case import Turn

async def model_callback(input: str, turns: List[Turn]) -> Turn:
    messages = [{"role": t.role, "content": t.content} for t in turns]
    messages.append({"role": "user", "content": input})

    response = await your_llm_app(messages)
    return Turn(role="assistant", content=response)
```

`turns` 매개변수에는 대화에서 앞선 모든 턴(사용자와 어시스턴트 모두)이 들어 있습니다. 외부 세션 저장소에 의존하지 않고 대화 기록을 직접 관리하는 애플리케이션에 필수입니다.

### 스레드 ID를 사용하는 콜백

API 호출, 데이터베이스 조회, 세션 관리처럼 서버 측 상태를 유지하는 애플리케이션에는 `thread_id` 매개변수를 사용하세요.

```python
from typing import List
from deepeval.test_case import Turn

async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
    response = await your_api.chat(
        thread_id=thread_id,
        message=input
    )
    return Turn(role="assistant", content=response)
```

시뮬레이션된 대화마다 고유한 `thread_id`를 받습니다. 이를 통해 애플리케이션이 턴에 걸쳐 상태를 유지할 수 있습니다. 예를 들어 첫 턴에 데이터베이스에서 사용자의 주문 내역을 가져와 이후 턴에서 참조할 수 있습니다.

!!! tip "Tip"
    애플리케이션이 데이터베이스 세션, API 컨텍스트, 메모리 저장소 같은 외부 상태에 의존할 때 `thread_id`를 사용하세요. 애플리케이션에 대화 텍스트만 필요하다면 `turns`로 충분합니다.

### 풍부한 턴 반환하기

`Turn` 객체는 텍스트 내용 외에도 더 많은 것을 담을 수 있습니다. 애플리케이션이 RAG 파이프라인을 사용하거나 도구를 호출한다면, 특화된 지표가 평가할 수 있도록 반환하는 턴에 그 세부 정보를 포함하세요.

```python
from deepeval.test_case import Turn, ToolCall

async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
    result = await your_llm_app(input, turns, thread_id)

    return Turn(
        role="assistant",
        content=result["response"],
        retrieval_context=result.get("retrieved_docs"),
        tools_called=[
            ToolCall(
                name=tc["name"],
                description=tc["description"],
                input_parameters=tc.get("args"),
                output=tc.get("result"),
            )
            for tc in result.get("tool_calls", [])
        ] or None,
    )
```

`Turn`의 각 필드로 할 수 있게 되는 것은 다음과 같습니다.

| 필드 | 타입 | 가능하게 하는 것 |
| --- | --- | --- |
| `content` | `str` | 모든 지표에 필수 |
| `retrieval_context` | `List[str]` | [`TurnFaithfulnessMetric`](../docs/metrics-turn-faithfulness.md), [`TurnContextualRelevancyMetric`](../docs/metrics-turn-contextual-relevancy.md) 및 기타 [멀티턴 RAG 지표](guides-multi-turn-evaluation-metrics.md#rag-multi-turn-metrics)에 필수 |
| `tools_called` | `List[ToolCall]` | [`ToolUseMetric`](../docs/metrics-tool-use.md), [`GoalAccuracyMetric`](../docs/metrics-goal-accuracy.md)에 필수 |
| `additional_metadata` | `Dict` | 로깅과 디버깅을 위한 사용자 지정 키-값 쌍 |

[`ConversationCompletenessMetric`](../docs/metrics-conversation-completeness.md)이나 [`TurnRelevancyMetric`](../docs/metrics-turn-relevancy.md) 같은 대화 수준 지표만 필요하다면 `content`만 반환해도 충분합니다. 검색이나 도구 사용 품질을 평가하고 싶을 때 추가 필드를 더하세요. 각 지표에 필요한 필드는 [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)를 참고하세요.

## 시뮬레이션 실행하기

### 기본 시뮬레이션

콜백과 골든을 정의했다면 시뮬레이션 실행은 간단합니다.

```python
from deepeval.test_case import Turn
from deepeval.simulator import ConversationSimulator
from deepeval.dataset import ConversationalGolden, Persona

golden = ConversationalGolden(
    scenario="Customer wants to track a delayed package",
    expected_outcome="Customer receives tracking info and estimated delivery date",
    persona=Persona(characteristics="Polite but anxious, checking for the third time this week"),
)

async def model_callback(input: str, turns: list, thread_id: str) -> Turn:
    response = await your_llm_app(input, turns, thread_id)
    return Turn(role="assistant", content=response)

simulator = ConversationSimulator(model_callback=model_callback)
test_cases = simulator.simulate(conversational_goldens=[golden])
```

`simulate` 메서드는 골든마다 하나씩, `ConversationalTestCase`의 리스트를 반환합니다.

### 대화 길이 제어하기

기본적으로 시뮬레이션은 사용자-어시스턴트 주기를 최대 10번 실행합니다. `max_user_simulations`로 조정할 수 있습니다.

```python
test_cases = simulator.simulate(
    conversational_goldens=[golden],
    max_user_simulations=5
)
```

시뮬레이션은 다음 조건 중 **어느 하나라도** 충족되면 끝납니다.

- 시뮬레이션된 사용자의 기대한 결과가 달성됨
- 최대 턴 수에 도달함

짧은 한도(3~5)는 빠른 스모크 테스트에 좋습니다. 긴 한도(10~20)는 긴 주고받기에 걸친 컨텍스트 유지와 대화 흐름을 스트레스 테스트하기에 더 좋습니다.

### 병렬 시뮬레이션

기본적으로 `async_mode=True`이며 시뮬레이터가 대화를 동시에 실행합니다. 이는 대규모 벤치마크에 매우 중요합니다.

```python
simulator = ConversationSimulator(
    model_callback=model_callback,
    async_mode=True,
    max_concurrent=50
)

test_cases = simulator.simulate(conversational_goldens=goldens)
```

LLM 공급자의 속도 제한에 걸린다면 `max_concurrent`를 줄이세요.

```python
simulator = ConversationSimulator(
    model_callback=model_callback,
    max_concurrent=10
)
```

### 사용자 지정 시뮬레이터 모델

시뮬레이션된 사용자는 LLM(기본값은 `gpt-5.4`)으로 구동됩니다. 이 모델을 바꾸거나 사용자 지정 모델을 사용할 수 있습니다.

```python
simulator = ConversationSimulator(
    model_callback=model_callback,
    simulator_model="gpt-4o"
)
```

또는 `DeepEvalBaseLLM`을 확장하는 아무 사용자 지정 LLM이나 사용하세요.

```python
from deepeval.models import DeepEvalBaseLLM

class MyCustomModel(DeepEvalBaseLLM):
    ...

simulator = ConversationSimulator(
    model_callback=model_callback,
    simulator_model=MyCustomModel()
)
```

## 고급 패턴

### 기존 턴에서 시작하기

어떤 애플리케이션에는 하드코딩된 시작 메시지(예: 인사말이나 고지 사항)가 있습니다. 골든에 초기 턴을 제공하면 시뮬레이터가 거기에서부터 이어 갑니다.

```python
from deepeval.dataset import ConversationalGolden, Persona
from deepeval.test_case import Turn

golden = ConversationalGolden(
    scenario="Customer asking about return policies",
    expected_outcome="Customer understands the return process",
    persona=Persona(characteristics="First-time buyer, unfamiliar with the store"),
    turns=[
        Turn(role="assistant", content="Welcome to ShopCo! How can I help you today?"),
    ]
)
```

시뮬레이터는 기존 어시스턴트 턴을 보고 거기에서 자연스럽게 이어지는 사용자 응답을 생성합니다. 다음과 같은 경우에 유용합니다.

- 애플리케이션이 항상 인사말로 시작하는 경우
- 애플리케이션이 대화 중간의 인계를 어떻게 처리하는지 테스트하려는 경우
- 부분적으로 완료된 대화를 이어 가려는 경우

### 수명 주기 훅

대규모 시뮬레이션에서는 모든 대화가 끝나기를 기다리지 않고 완료되는 대로 결과를 처리하고 싶을 수 있습니다. `on_simulation_complete` 훅을 사용하세요.

```python
from deepeval.test_case import ConversationalTestCase

def handle_complete(test_case: ConversationalTestCase, index: int):
    print(f"Conversation {index}: {len(test_case.turns)} turns")
    if len(test_case.turns) >= 20:
        print(f"  ⚠ Long conversation — may indicate a resolution failure")

test_cases = simulator.simulate(
    conversational_goldens=goldens,
    on_simulation_complete=handle_complete
)
```

훅은 다음을 받습니다.

- `test_case`: 완료된 `ConversationalTestCase`
- `index`: 해당하는 골든의 인덱스(순서가 유지됩니다)

!!! tip "Tip"
    `async_mode=True`이면 대화가 임의의 순서로 완료될 수 있습니다. 각 테스트 케이스가 어떤 골든에 해당하는지 추적하려면 `index`를 사용하세요.

### 효과적인 시나리오 설계하기

시뮬레이션의 품질은 [`ConversationalGolden`](../docs/conversation-simulator.md#simulate-a-conversation)을 얼마나 잘 설계하는지에 크게 좌우됩니다. 코드에서 정의하거나 [평가 데이터셋](../docs/evaluation-datasets.md)에서 불러오세요. 운영을 시작한 뒤에는 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 잡아낸 실패하는 스레드가 새 골든의 좋은 원천이 됩니다. 다음은 현실적이고 유용한 대화를 만드는 패턴입니다.

**사용자 행동의 전체 범위를 다루세요.**

```python
goldens = [
    ConversationalGolden(
        scenario="Customer requesting a refund",
        expected_outcome="Refund is processed",
        persona=Persona(characteristics="Calm and cooperative customer"),
    ),
    ConversationalGolden(
        scenario="Customer requesting a refund",
        expected_outcome="Refund is processed despite user frustration",
        persona=Persona(characteristics="Angry customer who threatens to leave a bad review"),
    ),
    ConversationalGolden(
        scenario="Customer requesting a refund",
        expected_outcome="Customer is redirected to the right department",
        persona=Persona(characteristics="Confused customer who doesn't know the refund policy"),
    ),
]
```

시나리오는 같지만 대화 세 개가 매우 다릅니다. 페르소나가 변형을 이끕니다.

**엣지 케이스를 명시적으로 테스트하세요.**

```python
ConversationalGolden(
    scenario="User asks the assistant to do something outside its capabilities",
    expected_outcome="Assistant politely declines and suggests alternatives",
    persona=Persona(characteristics="Persistent user who keeps rephrasing the same off-topic request"),
)
```

**여러 주제가 있는 대화를 테스트하세요.**

```python
ConversationalGolden(
    scenario="User starts with a billing question, then pivots to a technical issue, then asks about account deletion",
    expected_outcome="All three topics are addressed correctly",
    persona=Persona(characteristics="Busy user who jumps between topics quickly"),
)
```

## 시뮬레이션에서 평가로

시뮬레이션된 대화가 있으면 선택한 지표와 함께 `evaluate()`에 직접 전달하세요.

```python
from deepeval import evaluate
from deepeval.metrics import (
    ConversationCompletenessMetric,
    TurnRelevancyMetric,
    KnowledgeRetentionMetric,
)

evaluate(
    test_cases=test_cases,
    metrics=[
        ConversationCompletenessMetric(),
        TurnRelevancyMetric(),
        KnowledgeRetentionMetric(),
    ]
)
```

이렇게 하면 애플리케이션의 대화 성능을 담은 스냅샷인 테스트 실행이 만들어집니다. 어떤 지표를 선택할지에 대한 자세한 내용은 [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)를 참고하세요.

!!! tip "Tip"
    시뮬레이션과 평가의 조합은 CI/CD 단계로 사용할 때 가장 강력합니다. 코드를 변경할 때마다 같은 골든 집합을 실행해, 회귀가 운영 환경에 도달하기 전에 잡아내세요.

## 자주 묻는 질문

??? question "멀티턴 시뮬레이션이란 무엇인가요?"
    멀티턴 시뮬레이션은 시뮬레이션된 사용자와 LLM 애플리케이션 사이의 현실적인 대화를 자동으로 생성하는 과정입니다. LLM이 사용자 역할을 연기하고 실제 애플리케이션이 응답하여, 평가를 위한 재현 가능한 멀티턴 대화를 만듭니다.

??? question "운영 로그를 재생하는 대신 대화를 시뮬레이션하는 이유는 무엇인가요?"
    운영 로그는 이전 시스템이 생성한 것이므로 사용자의 메시지도 이전 응답에 의해 만들어졌습니다. 애플리케이션을 바꾸면 그 과거 대화들은 더 이상 대표성이 없습니다. 시뮬레이션은 현재 애플리케이션을 상대로 실행되므로, 실제 사용자가 테스트 중인 버전과 어떻게 상호 작용할지 항상 반영합니다.

??? question "`ConversationalGolden`이란 무엇인가요?"
    `ConversationalGolden`은 메시지를 규정하지 않으면서 대화가 무엇에 관한 것이어야 하는지 정의합니다. `scenario`, `expected_outcome`, `persona`를 담고 있으며, 이들을 함께 사용해 DeepEval이 테스트 의도에 맞는 현실적인 대화를 시뮬레이션합니다.

??? question "`ConversationSimulator`의 `model_callback`이란 무엇인가요?"
    `model_callback`은 사용자 메시지를 받아 애플리케이션의 응답을 `Turn`으로 반환하는, 여러분이 제공하는 함수입니다. 시뮬레이터가 시뮬레이션된 사용자 턴마다 이를 호출하므로 대화가 실제 애플리케이션을 상대로 생성됩니다.

??? question "멀티턴 RAG 시뮬레이션에 `retrieval_context`를 어떻게 추가하나요?"
    `model_callback`이 `retrieval_context`가 채워진 `Turn`을 반환하게 하세요. 그러면 시뮬레이션된 `ConversationalTestCase`를 추가 연결 작업 없이 `TurnFaithfulnessMetric` 같은 멀티턴 RAG 지표에 바로 사용할 수 있습니다.

??? question "턴과 골든을 얼마나 많이 시뮬레이션해야 하나요?"
    서로 다른 시나리오의 수만큼 골든을 사용하세요. 대화당 턴 수는 실제 사용자가 작업을 완료하는 데 보통 얼마나 걸리는지를 바탕으로 `max_turns`를 설정하세요. 4~8이 시작하기 좋은 범위이며, 복잡한 여러 단계의 워크플로에는 더 긴 한도를 사용하세요.

??? question "CI/CD에서 시뮬레이션을 실행할 수 있나요?"
    네. 고정된 ConversationalGolden 집합을 정해 두고, 코드를 변경할 때마다 시뮬레이터와 지표를 실행하고, 점수가 퇴보하면 파이프라인을 실패시키세요. 시나리오와 애플리케이션 버전이 같은 시뮬레이션은 통계적으로 재현 가능하므로, 이렇게 하면 대화의 회귀를 일찍 잡아낼 수 있습니다.

## 다음 단계

- [멀티턴 평가](guides-multi-turn-evaluation.md): 운영 모니터링을 포함한 전체 평가 워크플로
- [멀티턴 평가 지표](guides-multi-turn-evaluation-metrics.md): 사용할 수 있는 모든 지표에 대한 자세한 설명
- [대화 시뮬레이터 레퍼런스](../docs/conversation-simulator.md): 모든 시뮬레이터 매개변수에 대한 API 레퍼런스
- [멀티턴 테스트 케이스](../docs/evaluation-multiturn-test-cases.md): `ConversationalTestCase`와 `Turn`이 내부적으로 동작하는 방식
- [평가 데이터셋](../docs/evaluation-datasets.md): `ConversationalGolden` 데이터셋 관리와 버전 관리
- [RAG 평가](guides-rag-evaluation.md#multi-turn-rag-evaluation): 검색 지표를 사용한 멀티턴 RAG 평가
