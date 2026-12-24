<!-- 원문: https://deepeval.com/docs/conversation-simulator-custom-templates | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 템플릿

[`default_simulation_node`](conversation-simulator-simulation-graph.md#default_simulation_node)에 `template=`을 전달하고 반환된 노드를 `simulation_graph`에 넣어, 사용자 턴을 시뮬레이션하는 데 쓰는 프롬프트를 사용자 지정합니다.

## API

```python
from deepeval.simulator import default_simulation_node

default_simulation_node(template=MyTemplate)
```

| 인수 | 설명 |
|---|---|
| `template` | `simulate_first_user_turn()` 및/또는 `simulate_user_turn()`을 재정의하는 `SimulationTemplate`의 서브클래스입니다. 즉시 검증되므로 잘못된 템플릿은 생성 시점에 `TypeError`를 발생시킵니다. 생략하면 내장 `SimulationTemplate`을 사용합니다. |
| `terminal`, `max_visits`, `name` | `SimulationNode`와 같습니다. 전체 레퍼런스는 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md#default_simulation_node)를 참고하세요. |

사용자 지정 템플릿은 다음을 충족해야 합니다.

- `SimulationTemplate`을 상속합니다.
- **첫 번째** 사용자 메시지의 생성 방식을 바꾸려면 `simulate_first_user_turn(golden, language)`를 재정의합니다.
- **후속** 사용자 메시지의 생성 방식을 바꾸려면 `simulate_user_turn(golden, turns, language)`를 재정의합니다.

두 메서드 모두 `simulated_input`이라는 키 하나가 있는 JSON 응답을 이끌어 내는 프롬프트 문자열을 반환해야 합니다.

!!! note "Note"
    `ConversationSimulator`는 예전에 최상위 `simulation_template=` 키워드 인수를 받았습니다. 이 키워드 인수는 제거되었으며 `default_simulation_node(template=...)`로 대체되었습니다. 이렇게 하면 템플릿이 실제로 템플릿을 사용하는 노드에 연결된 상태로 유지됩니다.

## 예제

```python
from deepeval.simulator import (
    ConversationSimulator,
    SimulationTemplate,
    default_simulation_node,
)

class FormalUserTemplate(SimulationTemplate):
    @staticmethod
    def simulate_first_user_turn(golden, language):
        return f"""
        Pretend you are a formal enterprise buyer.
        Start a conversation in {language} for this scenario:
        {golden.scenario}

        Return JSON with one key: simulated_input.
        """

    @staticmethod
    def simulate_user_turn(golden, turns, language):
        return f"""
        Continue the conversation as a formal enterprise buyer.
        Keep the tone concise, professional, and procurement-oriented.

        Scenario: {golden.scenario}
        Conversation so far: {turns}

        Return JSON with one key: simulated_input.
        """

simulator = ConversationSimulator(
    model_callback=model_callback,
    simulation_graph=default_simulation_node(template=FormalUserTemplate),
)
```

## 일반적인 사용 사례

### 사용자 스타일

시뮬레이션된 사용자가 격식 있는 구매자, 불만스러운 고객, 임상의, 학생, 비기술 사용자처럼 특정한 말투로 말해야 할 때 사용자 지정 템플릿을 사용합니다.

### 도메인 설정

생성된 사용자 턴에 기본 시뮬레이터 프롬프트가 강조하지 않는 도메인별 행동, 어휘, 제약 조건을 반영해야 할 때 사용자 지정 템플릿을 사용합니다.

### 대화의 압박

시뮬레이션된 사용자가 기본 역할극 동작보다 더 적대적이거나, 더 혼란스러워하거나, 더 간결하거나, 더 끈질기기를 원할 때 사용자 지정 템플릿을 사용합니다.

### 시뮬레이션 그래프와 함께 사용하기

`default_simulation_node(template=...)`를 더 큰 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md) 안의 노드 하나로 넣을 수도 있습니다. 일부 분기에서는 자유로운 탐색을 위한 사용자 지정 템플릿을, 다른 분기에서는 대본이 있는 결정적 노드를 사용하고 싶을 때 유용합니다.

```python
from deepeval.simulator import SimulationNode, default_simulation_node

scripted_opener = SimulationNode(
    action=lambda: "Hi, I need help with a refund.",
    name="opener",
)
scripted_opener.add_node(
    default_simulation_node(template=FormalUserTemplate),
    when="The assistant asked a clarifying question",
)
```

## 자주 묻는 질문

??? question "언제 기본 시뮬레이터 대신 사용자 지정 템플릿이 필요한가요?"
    시뮬레이션된 사용자가 특정한 말투, 도메인 설정, 압박 수준으로 말해야 할 때 사용하세요. 격식 있는 구매자, 불만스러운 고객, 임상의, 더 적대적이거나 더 간결한 사용자가 그 예입니다. 기본 역할극이 이미 적절하게 들린다면 템플릿은 필요하지 않습니다.

??? question "사용자 지정 템플릿은 실제로 어떻게 연결하나요?"
    `default_simulation_node(template=MyTemplate)`에 전달하고 반환된 노드를 `simulation_graph`에 넣으세요. 예전의 최상위 `simulation_template=` 키워드 인수는 제거되고 이 방식으로 대체되었으며, 이렇게 하면 템플릿이 이를 사용하는 노드에 연결된 상태로 유지됩니다.

??? question "템플릿에서 어떤 메서드를 재정의해야 하나요?"
    `SimulationTemplate`의 서브클래스를 만들고 `simulate_first_user_turn(golden, language)` 및/또는 `simulate_user_turn(golden, turns, language)`를 재정의하세요. 각 메서드는 `simulated_input`이라는 키 하나가 있는 JSON을 이끌어 내는 프롬프트 문자열을 반환해야 합니다. 템플릿은 즉시 검증되므로 잘못된 서브클래스는 생성 시점에 `TypeError`를 발생시킵니다.

??? question "일부 분기에서는 사용자 지정 말투를 유지하면서 다른 분기에는 대본을 쓸 수 있나요?"
    네. `default_simulation_node(template=...)`를 더 큰 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md) 안의 노드 하나로 넣어, 일부 분기에서는 자유로운 탐색을 위해 템플릿을 사용하고 다른 분기에서는 대본이 있는 결정적 노드를 사용하세요.
