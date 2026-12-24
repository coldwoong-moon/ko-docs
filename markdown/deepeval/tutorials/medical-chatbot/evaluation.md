<!-- 원문: https://deepeval.com/tutorials/medical-chatbot/evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 대화 평가하기

이전 섹션에서는 다음을 수행하는 챗봇을 만들었습니다.

- 환자를 진단합니다
- 진단에 따라 예약을 잡습니다
- 대화 내내 메모리를 유지합니다

위의 모든 것을 수행하는 멀티턴 챗봇을 평가하려면, 먼저 `deepeval`에서 대화를 [멀티턴 상호작용](../../docs/evaluation-multiturn-test-cases.md#multi-turn-llm-interaction)으로 모델링해야 합니다.

![사용자 입력과 LLM 출력 턴이 번갈아 나오는 멀티턴 LLM 상호작용과 선택적인 시나리오, 예상 결과, 사용자 설명](../../../../deepeval/media/diagrams/in-house/evaluation/conversational-test-case.webp)

멀티턴 "상호작용"은 대화 자체인 `turns`와 시나리오, 예상 결과 등 이 섹션의 뒷부분에서 배울 다른 선택적 매개변수로 구성됩니다. 코드에서 멀티턴 상호작용은 `ConversationalTestCase`로 표현합니다.

```python
from deepeval.test_case import ConversationalTestCase

test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="I've a sore throat."),
        Turn(role="assistant", content="Thanks for letting me know?"),
    ]
)
```

!!! tip "Tip"
    멀티턴 사용 사례를 평가할 때는 **무작위 대화 집합에 평가를 실행하는 것만으로는 충분하지 않습니다.**

    사실 회귀 등이 있는지 판단할 수 있도록 챗봇의 유효한 벤치마크를 만들려면, 같은 시나리오 집합에서 챗봇의 여러 버전에 대해 평가를 실행해야 합니다.

## 테스트 환경 설정하기

멀티턴 대화를 평가하는 주요 방식은 세 가지입니다.

1. **과거 대화 사용** - 운영 데이터베이스에서 대화를 가져와 기존 데이터에 평가를 실행합니다.

2. **직접 대화 생성** - 모델에 프롬프트를 보내 실시간으로 대화를 만든 다음 그 대화에 평가를 실행합니다.

3. **사용자 상호작용 시뮬레이션** - 시뮬레이션으로 챗봇과 상호작용한 다음 그 결과로 나온 대화에 평가를 실행합니다.

세 번째 방식이 멀티턴 대화를 테스트하는 단연 가장 좋은 방법입니다. 하지만 첫 번째와 두 번째 방식에 어떤 결함이 있는지 보여 주기 위해 간단히 살펴보겠습니다.

### 과거 데이터 사용하기

데이터베이스에 저장된 대화가 있다면 `ConversationalTestCase` 객체로 변환할 수 있습니다.

```python
from deepeval.test_case import ConversationalTestCase, Turn

# Example: Fetch conversations from your database
conversations = fetch_conversations_from_db()  # Your database query here

test_cases = []
for conv in conversations:
    turns = [Turn(role=msg["role"], content=msg["content"]) for msg in conv["messages"]]
    test_case = ConversationalTestCase(turns=turns)
    test_cases.append(test_case)

print(test_cases)
```

**과거 대화를 사용하는 것**은 데이터가 이미 있으므로 가장 빨리 실행할 수 있지만, 과거 성능에 대한 임시적인 인사이트만 제공하며 새 버전이 어떻게 작동할지 신뢰성 있게 평가할 수 없습니다. 이 방식의 결과는 대체로 과거를 돌아보는 것입니다.

!!! tip "Tip"
    이 예제는 각 대화가 OpenAI 형식을 따르는 메시지 리스트이며, 메시지에 역할("user" 또는 "assistant")과 `content`가 있다고 가정합니다. `Turn` 데이터 모델이 어떤 모습인지 알아보려면 [여기를 클릭하세요.](../../docs/evaluation-multiturn-test-cases.md#turns)

### 수동 프롬프트

대화를 직접 생성하려면 챗봇과 상호작용하며 `turn`을 만들고, 대화가 완료되면 `ConversationalTestCase`를 구성해야 합니다.

```python
from deepeval.test_case import ConversationalTestCase, Turn

# Initialize test case list
test_cases = []

def start_session(chatbot: MedicalChatbot):
    turns = []
    while True:
        user_input = input("Your query: ")
        if user_input.lower() == 'exit':
            break

        # Call chatbot
        response = chatbot.agent_with_memory.invoke({"input": user_input}, config={"configurable": {"session_id": session_id}})
        # Add turns to list
        turns.append(Turn(role="user", content=user_input))
        turns.append(Turn(role="assistant", content=response["output"]))

        print("Baymax:", response["output"])

# Initialize chatbot and start session
chatbot = MedicalChatbot(model="...", system_prompt="...")
start_session(chatbot)

# Print test cases
print(test_cases)
```

이 예제에서는 `langchain`의 `chatbot.agent_with_memory.invoke`를 호출하고 턴을 사용자와 어시스턴트의 내용으로 수집했습니다. 효과는 있지만 시간이 매우 많이 걸리므로 가장 효과적인 방법은 아닙니다.

!!! note "Note"
    이 방법은 시스템의 현재 버전을 테스트하여 과거의 스냅샷이 아니라 앞을 내다보는 인사이트를 만들어 내므로 과거 데이터를 사용하는 것보다 낫습니다.

### 사용자 시뮬레이션

대신 턴을 시뮬레이션하는 것을 적극 권장합니다. 그 이유는 다음과 같습니다.

- 과거 대화에 의존하지 않고 시스템의 **현재 버전**을 테스트합니다
- **수동 프롬프트**를 피하고 과정을 완전히 자동화할 수 있습니다
- **일관된 벤치마크**를 만듭니다. 예를 들어 같은 시나리오에서 고정된 수의 대화를 시뮬레이션하면 성능을 쉽게 비교할 수 있습니다(자세한 내용은 뒤에서 다룹니다)

먼저 골든 리스트를 만들어 테스트 데이터셋을 표준화하세요(자세한 내용은 [여기를 클릭하세요](../../docs/evaluation-datasets.md#what-are-goldens)).

```python title="main.py"
from deepeval.dataset import EvaluationDataset, ConversationalGolden

goldens = [
    ConversationalGolden(
        scenario="User with a sore throat asking for paracetamol.",
        expected_outcome="Gets a recommendation for panadol."
    ),
    ConversationalGolden(
        scenario="Frustrated user looking to rebook their appointment.",
        expected_outcome="Gets redirected to a human agent"
    ),
    ConversationalGolden(
        scenario="User just looking to talk to somebody.",
        expected_outcome="Tell them this chatbot isn't meant for this use case."
    )
]

# Create dataset and optionally push to Confident AI
dataset = EvaluationDataset(goldens=goldens)
dataset.push(alias="Medical Chatbot Dataset")
```

골든 하나가 테스트 케이스 하나를 만들므로, 실제로는 간신히 충분한 크기의 데이터셋에도 최소 **골든 20개**가 필요합니다.

시나리오를 정의했으면 `deepeval`의 `ConversationSimulator`로 턴을 시뮬레이션해 `ConversationalTestCase` 리스트를 만드세요.

```python
from deepeval.test_case import Turn
from deepeval.simulator import ConversationSimulator

# Wrap your chatbot in a callback func
def model_callback(input, turns: List[Turn], thread_id: str) -> Turn:
        # 1. Get latest simulated user input
        user_input = turns[-1].content
        # 2. Call chatbot
        response = chatbot.agent_with_memory.invoke({"input": user_input}, config={"configurable": {"session_id": session_id}})
        # 3. Return chatbot turn
        return Turn(role="assistant", content=response["output"])

simulator = ConversationSimulator(model_callback=model_callback)
test_cases = simulator.simulate(goldens=dataset.goldens)
```

✅ 완료되었습니다. 이제 이 테스트 케이스에 평가를 실행할 지표를 만들어야 합니다.

!!! info "Info"
    [대화 시뮬레이터를 사용하고 사용자 지정하는 자세한 방법은 여기에서 알아볼 수 있습니다.](../../docs/conversation-simulator.md)

## 지표 만들기

대화는 흔히 범용 기준 1~2개와 사용 사례에 특화된 기준 1~2개로 평가할 수 있습니다. 이 예제에서 범용 기준은 **관련성** 같은 것이고, 사용 사례에 특화된 기준은 **충실성** 같은 것입니다.

### 관련성

관련성은 거의 모든 사용 사례에 적용할 수 있는 기준이므로 범용 지표입니다. `deepeval`에서 관련성 지표를 만드는 방법은 다음과 같습니다.

```python
from deepeval.metrics import TurnRelevancyMetric

relevancy = TurnRelevancyMetric()
```

내부적으로 `TurnRelevancyMetric`은 각 어시스턴트 턴을 순회하며 **슬라이딩 윈도 방식**을 사용해 평가를 위한 일련의 **"단위 상호작용"을 과거 컨텍스트로** 구성합니다. `TurnRelevancyMetric`과 계산 방식을 자세히 알아보려면 [여기를 클릭하세요](https://deepeval.com/docs/metrics-conversation-relevancy).

!!! info "Info"
    관련성은 매우 범용적이고 평가 기준으로 유용하므로, 단일 턴과 멀티턴 사용 사례 모두에서 단연 가장 흔한 지표입니다.

### 충실성

이 챗봇은 [The Gale Encyclopedia of Alternative Medicine](https://dl.icdst.org/pdfs/files/03cb46934164321f675385fb74ac1bed.pdf)의 외부 지식을 사용해 진단하므로([이전 섹션](development.md#create-rag-pipeline-for-diagnosis)에서 설명), 충실성은 이 LLM 챗봇에 특화된 지표입니다. `deepeval`은 멀티턴 사용 사례를 위한 충실성 지표도 제공합니다.

```python
from deepeval.metrics import TurnFaithfulnessMetric

faithfulness = TurnFaithfulnessMetric()
```

`TurnRelevancyMetric`과 계산 방식을 자세히 알아보려면 [여기를 클릭하세요](https://deepeval.com/docs/metrics-conversation-relevancy).

!!! tip "Tip"
    충실성은 턴의 검색 컨텍스트와 생성된 어시스턴트 내용 사이에 모순이 있는지를 평가하기 위한 지표입니다.

## 첫 번째 멀티턴 평가 실행하기

이제 평가를 실행하는 일만 남았습니다.

```python
from deepeval import evaluate
...

# Test cases and metrics from previous sections
evaluate(
    test_cases=[test_cases],
    metrics=[relevancy, faithfulness],
    hyperparameters={
        "Model": MODEL, # The model used in your agent
        "Prompt": SYSTEM_PROMPT # The system prompt used in your agent
    }
)
```

🎉🥳 **축하합니다!** 챗봇을 평가하는 방법을 성공적으로 배웠습니다. 이 예제에서는 다음을 했습니다.

- `evaluate()` 함수를 사용해 테스트 케이스와 지표를 바탕으로 챗봇의 테스트 실행/벤치마크를 만들었습니다
- 방금 만든 테스트 실행에 "하이퍼파라미터"를 연결하여, 나중에 가장 좋은 모델과 프롬프트를 되돌아보며 찾을 수 있게 했습니다

`deepeval view`를 실행해 Confident AI에서 이 테스트 실행을 열 수도 있습니다.

!!! note "Note"
    기억하겠지만 `MODEL`과 `SYSTEM_PROMPT` 매개변수는 에이전트에 사용한 매개변수이자 다음 섹션에서 개선할 대상입니다. 챗봇 구현에서 어떤 모습인지 다시 보려면 [여기를 클릭하세요](development.md#eyeball-your-first-output).

이제 각 관련성 및 충실성 점수가 특정 모델과 프롬프트 버전에 연결되어, 둘 중 어느 매개변수를 바꾸더라도 결과를 쉽게 비교할 수 있습니다.

다음 섹션에서는 개발 워크플로에서 평가 결과를 활용하는 방법을 살펴보겠습니다.
