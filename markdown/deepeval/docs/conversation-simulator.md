<!-- 원문: https://deepeval.com/docs/conversation-simulator | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대화 시뮬레이터

단일하고 원자적인 LLM 상호작용을 나타내는 일반 골든을 생성하는 [합성기](golden-synthesizer.md)와 달리, `deepeval`의 `ConversationSimulator`를 사용하면 가상의 사용자와 챗봇 사이의 전체 대화를 시뮬레이션할 수 있습니다.

```python title="main.py"
from deepeval.dataset import ConversationalGolden, Persona
from deepeval.simulator import ConversationSimulator
from deepeval.test_case import Turn

# Create ConversationalGolden
conversation_golden = ConversationalGolden(
    scenario="Andy Byron wants to purchase a VIP ticket to a cold play concert.",
    expected_outcome="Successful purchase of a ticket.",
    persona=Persona(characteristics="Andy Byron is the CEO of Astronomer."),
)

# Define chatbot callback
async def chatbot_callback(input):
    return Turn(role="assistant", content=f"Chatbot response to: {input}")

# Run Simulation
simulator = ConversationSimulator(model_callback=chatbot_callback)
conversational_test_cases = simulator.simulate(conversational_goldens=[conversation_golden])
print(conversational_test_cases)
```

`ConversationSimulator`는 `ConversationalGolden`의 시나리오와 [페르소나](conversation-simulator-voice-personas.md)를 사용해 챗봇과 주고받는 대화를 시뮬레이션합니다. 결과로 나온 대화는 `deepeval`의 멀티턴 지표로 평가할 `ConversationalTestCase`를 만드는 데 사용됩니다.

## 동작 방식

`ConversationSimulator`는 시뮬레이션이 끝날 때까지 시뮬레이션된 사용자 턴을 생성하고, 이를 챗봇에 보내고, 어시스턴트 응답을 기록하는 일을 반복합니다.

- 각 `ConversationalGolden`은 대화의 시나리오, 페르소나, 예상 결과를 정의합니다.
- 시뮬레이터 모델은 사용자 역할을 하며 다음 사용자 메시지를 하나씩 생성합니다.
- `model_callback`은 그 메시지를 챗봇에 보내고 어시스턴트 `Turn`을 반환합니다.
- `max_user_simulations`에 도달하거나 `stopping_controller`가 대화를 끝내기로 결정하면 시뮬레이터가 멈춥니다.
- 최종 대화는 멀티턴 평가를 위해 `ConversationalTestCase`로 묶입니다.

```mermaid
sequenceDiagram
    participant Golden as ConversationalGolden
    participant Simulator as ConversationSimulator
    participant UserModel as Simulator Model
    participant App as Your Chatbot
    participant Stop as stopping_controller

    Golden->>Simulator: scenario, persona, expected_outcome
    loop Until max_user_simulations or stopping_controller ends
        Simulator->>Stop: check whether to continue
        Stop-->>Simulator: proceed() or end()
        Simulator->>UserModel: generate next user turn
        UserModel-->>Simulator: user Turn
        Simulator->>App: model_callback(input, turns, thread_id)
        App-->>Simulator: assistant Turn
    end
    Simulator-->>Simulator: build ConversationalTestCase
```

## 첫 번째 시뮬레이터 만들기

`ConversationSimulator`를 만들려면 LLM 챗봇을 감싸는 콜백을 정의해야 합니다. 지원하는 콜백 인수는 [모델 콜백](conversation-simulator-model-callback.md)을 참고하세요.

```python
from deepeval.test_case import Turn
from deepeval.simulator import ConversationSimulator

async def model_callback(input: str) -> Turn:
    return Turn(role="assistant", content=f"I don't know how to answer this: {input}")

simulator = ConversationSimulator(model_callback=model_callback)
```

`ConversationSimulator`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **6개**입니다.

- `model_callback`: 대화형 에이전트를 감싸는 콜백입니다. `voice_config`로 음성 에이전트를 시뮬레이션하는 경우가 아니면 필수입니다.
- [선택 사항] `voice_config`: 시뮬레이터를 [음성 모드](conversation-simulator-voice-mode.md)로 전환하는 `VoiceConfig`입니다. 시뮬레이션된 사용자 턴을 실시간 연결로 음성 에이전트에게 말하고 응답을 다시 전사하며, 모든 턴에서 오디오와 지연 시간을 포착합니다. `model_callback`과 함께 사용할 수 없으므로 정확히 하나만 제공하세요.
- [선택 사항] `simulator_model`: 생성에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 **대화의 동시 시뮬레이션**을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `max_concurrent`: 어느 시점에서든 병렬로 생성할 수 있는 대화의 최대 수를 결정하는 정수입니다. 속도 제한 오류가 발생하면 이 값을 줄일 수 있습니다. 기본값은 `5`입니다.
- [선택 사항] `simulation_graph`: 시뮬레이션된 사용자를 위한 시뮬레이션 그래프의 루트 `SimulationNode`입니다. 생략하면 `deepeval`은 LLM이 주도하는 기본 노드로 대체합니다. [사용자 지정 프롬프트 템플릿](conversation-simulator-custom-templates.md)을 사용하려면 여기에 `default_simulation_node(template=MyTemplate)`를 전달하세요. [시뮬레이션 그래프](conversation-simulator-simulation-graph.md)를 참고하세요.
- [선택 사항] `stopping_controller`: 시뮬레이션을 계속할지 끝낼지 제어하는 콜백입니다. 기본적으로 `deepeval`은 `ConversationalGolden`의 `expected_outcome`을 사용해 대화가 완료되었는지 판단합니다. (이전 이름은 `controller`이며, 사용 중단된 별칭으로 여전히 받아들입니다.)

## 대화 시뮬레이션하기

첫 번째 대화를 시뮬레이션하려면 `simulate` 메서드에 `ConversationalGolden`의 리스트를 전달하기만 하면 됩니다.

```python
from deepeval.dataset import ConversationalGolden, Persona
...

conversation_golden = ConversationalGolden(
    scenario="Andy Byron wants to purchase a VIP ticket to a cold play concert.",
    expected_outcome="Successful purchase of a ticket.",
    persona=Persona(characteristics="Andy Byron is the CEO of Astronomer."),
)
conversational_test_cases = simulator.simulate(conversational_goldens=[conversation_golden])
```

`persona`는 누가 말하는지를, `scenario`는 그 사람이 무엇을 원하는지를 설명합니다. 페르소나를 작성하는 방법과, 페르소나가 함께 담는 음성 전용 설정(목소리, 배경 소음, 끼어들기)은 [페르소나](conversation-simulator-voice-personas.md)를 참고하세요.

`simulate` 메서드를 호출할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **2개**입니다.

- `conversational_goldens`: 시나리오와 페르소나를 지정하는 `ConversationalGolden`의 리스트입니다.
- [선택 사항] `max_user_simulations`: 대화마다 시뮬레이션할 사용자-어시스턴트 메시지 주기의 최대 수를 지정하는 정수입니다. 기본값은 `10`입니다.
- [선택 사항] `stream`: `True`로 설정하면 각 대화를 시뮬레이션하는 동안 Confident AI에 실시간으로 표시하는 불리언입니다. 대화를 평가하면 같은 테스트 실행에서 이어집니다. Confident AI에 아무것도 보내지 않고 시뮬레이션만 하려면 `False`로 설정하세요. Confident AI에 로그인한 경우에만 적용됩니다. 기본값은 `True`입니다.

시뮬레이션은 `max_user_simulations`에 도달하거나, `stopping_controller`가 대화를 끝내기로 결정하거나, `simulation_graph`가 `terminal=True` 노드에 도달하면 끝납니다. 기본적으로 시뮬레이터는 대화가 `ConversationalGolden`에 명시한 예상 결과를 달성했는지 확인합니다.

자체 중지 로직을 정의하려면 [중지 로직](conversation-simulator-stopping-logic.md)을 참고하세요.

!!! tip "Tip"
    기존 턴에서 대화를 생성할 수도 있습니다. `ConversationalGolden`을 초기 `Turn`의 리스트로 채우기만 하면 시뮬레이터가 대화를 이어 갑니다.

## 기존 턴 포함하기

멀티턴 챗봇에 미리 정의된 턴이 하나 이상 있다면(예: 대화 시작 부분에 하드코딩된 어시스턴트 메시지), `ConversationalGolden`에 기존 `turns`의 리스트를 제공해 시뮬레이션에 포함하면 됩니다.

```python
from deepeval.test_case import ConversationalTestCase, Turn

golden = ConversationalGolden(turns=[Turn(role="assistant", content="Hi! How can I help you today?")])
```

비어 있지 않은 `turns` 리스트를 포함하면 `deepeval`은 제공한 추가 맥락을 바탕으로 시뮬레이션을 실행합니다.

## 시뮬레이션된 턴 평가하기

`simulate` 함수는 `deepeval`의 대화형 지표로 LLM 챗봇을 평가하는 데 사용할 수 있는 `ConversationalTestCase`의 리스트를 반환합니다. 시뮬레이션된 대화로 [종단 간](evaluation-end-to-end-llm-evals.md) 평가를 실행하세요.

```python
from deepeval import evaluate
from deepeval.metrics import TurnRelevancyMetric
...

evaluate(test_cases=conversational_test_cases, metrics=[TurnRelevancyMetric()])
```

## 고급 사용법

애플리케이션의 대화 상태, 중지 기준, 후처리 요구에 맞게 시뮬레이터를 사용자 지정합니다.

- [모델 콜백](conversation-simulator-model-callback.md): 대화 기록이나 `thread_id`를 챗봇에 전달해, 시뮬레이션이 운영 환경과 같은 상태 유지 경로를 시험하게 합니다.
- [음성 모드](conversation-simulator-voice-mode.md): 음성 에이전트를 상대로 말로 하는 대화를 시뮬레이션합니다. 사용자 턴은 음성으로 합성되어 실시간 연결로 전송되고, 응답은 전사되며, 모든 턴에서 오디오와 지연 시간을 포착합니다. [음성 커넥터](conversation-simulator-voice-connectors.md)와 [끼어들기](conversation-simulator-voice-interruptions.md)도 다룹니다.
- [시뮬레이션 그래프](conversation-simulator-simulation-graph.md): 평면적인 LLM 프롬프트 대신 프로그래밍 방식의 상태 기계로 시뮬레이션된 사용자를 움직입니다. 경로, 재시도 예산, 최종 성공/실패 상태를 표현할 수 있습니다.
- [중지 로직](conversation-simulator-stopping-logic.md): 예상 결과에 따른 중지를 도구 호출, 확인 메시지, 실패 상태 같은 비즈니스별 로직으로 대체합니다.
- [사용자 지정 템플릿](conversation-simulator-custom-templates.md): 사용자 턴 프롬프트를 재정의해 시뮬레이션된 사용자의 스타일, 도메인 설정, 압박 수준을 바꿉니다.
- [수명 주기 훅](conversation-simulator-lifecycle-hooks.md): 전체 시뮬레이션 배치가 끝나기를 기다리지 않고 완료된 대화를 즉시 처리합니다.

## 자주 묻는 질문

??? question "언제 `Synthesizer` 대신 `ConversationSimulator`를 사용해야 하나요?"
    가상의 사용자와 챗봇 사이의 전체 멀티턴 대화가 필요할 때 `ConversationSimulator`를 사용하세요. [합성기](golden-synthesizer.md)는 주고받는 대화가 아니라 단일하고 원자적인 LLM 상호작용을 나타내는 일반 골든을 생성합니다.

??? question "`ConversationalGolden`은 시뮬레이션에서 실제로 무엇을 결정하나요?"
    `scenario`, `persona`, `expected_outcome`은 시뮬레이터 모델에게 누구의 역할을 할지, 무엇을 시도할지, 그리고 (기본적으로) 대화가 언제 완료되는지를 알려 줍니다. 시뮬레이터는 이 필드로 각 사용자 턴을 생성해 [model_callback](conversation-simulator-model-callback.md)에 보냅니다.

??? question "`simulate()`는 무엇을 반환하며, 기존 대화를 시드로 사용하려면 어떻게 하나요?"
    멀티턴 지표와 함께 `evaluate`에 바로 전달할 수 있는 `ConversationalTestCase`의 리스트를 반환합니다. 대화에 시드를 제공하려면 `ConversationalGolden`을 초기 `turns`(예: 하드코딩된 어시스턴트의 첫 메시지)로 채우세요. 그러면 시뮬레이터가 거기에서 이어 갑니다.

??? question "시뮬레이션은 언제 멈추나요?"
    `max_user_simulations`에 도달하거나, [stopping_controller](conversation-simulator-stopping-logic.md)가 `end()`를 반환하거나(기본적으로 `expected_outcome`이 충족되면), `simulation_graph`가 `terminal=True` 노드에 도달할 때 멈춥니다. 이 중 먼저 발생하는 것이 적용됩니다.

??? question "시뮬레이션된 사용자를 구동하는 데 어떤 모델이든 사용할 수 있나요?"
    네. `simulator_model`은 OpenAI의 모든 GPT 모델을 이름으로 받거나, `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM](metrics-introduction.md#configure-llm-judges)을 받습니다. 이 모델은 역할극을 하는 사용자만 구동한다는 점에 유의하세요. 실제 챗봇은 여전히 [model_callback](conversation-simulator-model-callback.md)을 통해 실행됩니다.

??? question "챗봇을 출시한 뒤에는 새 시나리오를 어디에서 가져와야 하나요?"
    시뮬레이션은 출시 전에 생각해 낼 수 있는 시나리오를 다룹니다. 출시한 뒤에는 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 누군가 평가를 작성하기도 전에 실패한 운영 추적을 드러내며, 이 추적이 다음 시뮬레이션에 쓸 골든이 됩니다.
