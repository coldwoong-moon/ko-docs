<!-- 원문: https://deepeval.com/docs/conversation-simulator-simulation-graph | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시뮬레이션 그래프

기본적으로 `ConversationSimulator`는 고정된 프롬프트 템플릿에 대한 LLM 호출 한 번으로 시뮬레이션된 사용자 턴을 하나씩 생성합니다. 이 방식은 느슨한 탐색에는 잘 맞지만, 시뮬레이션된 사용자가 특정 경로를 따라야 할 때는 한계가 드러납니다. 예를 들면 "먼저 가격을 묻고, 어시스턴트가 정책을 근거로 들면 반박하고, 세 번 반박한 뒤에는 상급자를 요청하고, 어떤 타협안이든 받아들인다" 같은 경로입니다.

```python title="main.py"
from deepeval.simulator import ConversationSimulator, SimulationNode

def ask_for_refund(turns, golden):
    return "Hi, I'd like a refund for order #1234. It arrived broken."

def push_back(turns, golden):
    return "That's not acceptable. I paid full price for a broken product."

def accept_compromise(turns, golden):
    return "Okay, that works. Thank you."

def escalate(turns, golden):
    return "I want to speak to a manager."

root = SimulationNode(action=ask_for_refund, name="ask_for_refund")
push = SimulationNode(action=push_back, name="push_back", max_visits=3)
ok   = SimulationNode(action=accept_compromise, name="accept", terminal=True)
esc  = SimulationNode(action=escalate, name="escalate", terminal=True)

root.add_node(ok,   when="The assistant approved the refund")
root.add_node(push, when="The assistant refused or cited a return policy")

push.add_node(ok,   when="The assistant offered a partial refund, credit, or voucher")
push.add_node(push, when="The assistant still refused")  # self-loop allowed

simulator = ConversationSimulator(
    model_callback=model_callback,
    simulator_model="gpt-4o-mini",
    simulation_graph=root,
)
```

`simulation_graph`(`SimulationNode`)를 전달하면 그 경로를 상태 기계로 표현할 수 있습니다. 각 노드는 시뮬레이션된 사용자의 한 상태입니다. 노드의 `action(...)`은 사용자의 다음 메시지를 반환하고, 나가는 엣지는 언제 다른 상태로 넘어갈지를 자연어로 설명합니다. LLM 라우터는 어시스턴트의 응답을 엣지 설명과 대조해 분류하고 다음에 실행할 자식 노드를 결정합니다.

## 라우팅의 작동 방식

각 대화는 `simulation_graph` 루트에서 시작합니다. 반복할 때마다 실행기는 다음을 수행합니다.

1. 현재 노드의 `action(...)`을 호출해 다음 사용자 `Turn`을 만듭니다(`max_visits`를 모두 소진했다면 건너뛰고 끝냅니다. 아래를 참고하세요).
2. `model_callback`을 호출해 어시스턴트의 응답을 얻습니다.
3. `simulator_model`에게 어시스턴트의 응답을 현재 노드의 나가는 엣지와 대조해 분류하도록 요청합니다(엣지 수와 관계없이 LLM 호출 한 번). "None of the above" 옵션이 자동으로 추가됩니다.
4. 일치하는 자식 노드로 넘어가거나, 일치하는 엣지가 없으면 현재 노드에 머무릅니다.

```mermaid
sequenceDiagram
    autonumber
    participant Sim as Simulation Loop
    participant Graph as Simulation Graph
    participant Node as Current Node
    participant Class as Edge Classifier (LLM)
    participant Model as model_callback

    Sim->>Graph: run()
    Graph->>Node: action(turns, golden, ...)
    Node-->>Graph: user turn (str or Turn)
    Graph-->>Sim: user turn
    Sim->>Model: send user turn
    Model-->>Sim: assistant reply
    Sim->>Graph: advance(reply)
    Graph->>Class: classify reply against edges
    Class-->>Graph: matching edge (or "none of the above")
    Graph-->>Sim: next node selected
```

다음은 명확성을 위해 선형 다이어그램에서 생략한 몇 가지 부수 경로입니다.

- **진입 시 `max_visits` 소진**: `Graph`는 `action(...)` 호출을 건너뛰고 `end=True`를 반환합니다. 새로운 사용자 턴과 어시스턴트 응답 없이 시뮬레이션이 멈춥니다.
- **`terminal=True`**: `Graph`는 여전히 `action(...)`을 호출하고 사용자 턴과 어시스턴트 응답이 정상적으로 기록됩니다. 그런 다음 새 반복을 시작하지 않고 루프를 빠져나갑니다.
- **나가는 엣지 없음**: `Graph`는 분류기를 건너뛰고 현재 노드에 머무릅니다. (`default_simulation_node`는 이 방식으로 무한히 반복합니다.)

**나가는 엣지가 없는** 노드는 자기 자신에 무한히 머무르며, LLM 라우터는 호출조차 되지 않습니다. (`simulation_graph`를 전달하지 않을 때 사용하는) `default_simulation_node`는 이 방식으로 `stopping_controller`가 대화를 끝낼 때까지 반복합니다.

!!! tip "Tip"
    **`stopping_controller`는 맨 첫 번째를 포함해 모든 사용자 턴 *전에* 실행됩니다.** 따라서 그래프보다 먼저 시뮬레이션을 끝낼 수 있습니다. API는 [중지 로직](conversation-simulator-stopping-logic.md)을, 네 가지 종료 조건이 어떻게 맞물리는지는 [중지 순서](conversation-simulator-stopping-logic.md#stopping-order) 다이어그램을 참고하세요.

## 노드 동작

노드의 `action(...)`은 `str`(`Turn(role="user", content=str)`로 감싸짐)이나 `role="user"`인 `Turn`을 반환합니다. 인수 이름은 `inspect.signature`로 걸러지므로 필요한 것만 선언하세요. 지원하는 키워드 인수는 다음과 같습니다.

| 키워드 인수 | 설명 |
| --- | --- |
| `turns` | 지금까지 시뮬레이션에 쌓인 `Turn`의 전체 기록입니다. |
| `golden` | 시뮬레이션 중인 `ConversationalGolden`입니다. |
| `last_assistant_turn` | 최신 어시스턴트 `Turn`입니다(있는 경우). |
| `last_user_turn` | 최신 사용자 `Turn`입니다(있는 경우). |
| `thread_id` | 시뮬레이션된 대화의 고유 스레드 ID입니다. |
| `language` | 시뮬레이터에 설정된 언어입니다. |
| `simulator` | 활성 `ConversationSimulator` 인스턴스입니다(노드 안에서 `simulator.a_generate_first_user_input(golden)` 등을 호출할 때 사용하세요). |

동작은 동기 또는 비동기일 수 있으며, `deepeval`이 어느 쪽인지 감지합니다.

## 종료 노드와 `max_visits`

그래프 안에서 시뮬레이션을 끝내는 방법은 두 가지입니다.

- `terminal=True`: 사용자 턴 하나를 내보내고, 어시스턴트 응답을 받은 다음 즉시 끝냅니다.
- `max_visits=N`: 노드를 최대 `N`번 내보냅니다. **(N+1)번째 진입 시도**에서 실행기는 아무것도 내보내지 않고 시뮬레이션을 끝냅니다.

`max_visits`를 자기 루프와 함께 사용하면 "최대 N번 불평한 다음 포기한다"를 표현할 수 있습니다.

```python
push = SimulationNode(action=push_back, max_visits=3)
push.add_node(push, when="The assistant still refused")  # self-loop
# Emits push 3 times. The 4th attempt skips and ends.
```

### 중지 컨트롤러와 종료 노드 비교

`terminal=True`와 [`stopping_controller`](conversation-simulator-stopping-logic.md)는 모두 종료 조건이지만, 서로 다른 질문에 답하고 루프의 서로 다른 지점에서 작동합니다.

| | `stopping_controller` | `SimulationNode(terminal=True)` |
| --- | --- | --- |
| **범위** | `ConversationSimulator`의 전역 콜백 하나 | `simulation_graph` 안의 노드별 플래그 |
| **판단 기준** | 전체 대화 상태(`turns`, `last_assistant_turn`, `golden`, ...) | 특정 그래프 상태에 도달했는지 |
| **작동 시점** | 다음 사용자 턴을 생성하기 *전* | 이 노드의 사용자 턴과 그에 대응하는 어시스턴트 응답이 모두 기록된 *후* |
| **마지막으로 기록되는 턴** | 새 사용자 턴 *없이* 끝남 | 마지막 사용자/어시스턴트 쌍과 *함께* 끝남 |
| **용도** | 전반에 걸친 조건("어시스턴트가 `issue_refund`를 호출함", "expected_outcome 충족", "반복된 실패") | 경로에 설계한 성공/실패 말단("accepted_refund", "escalated_to_manager") |

둘은 서로 보완합니다. 같은 실행에서 둘 다 활성화할 수 있으며, 먼저 작동하는 쪽이 적용됩니다. `max_user_simulations`는 둘보다 우선하는 엄격한 안전 상한입니다.

!!! info "Info"
    `max_user_simulations`, `stopping_controller`, `max_visits`, `terminal`이라는 **네 가지 종료 조건 전체의 순서**는 [중지 로직 → 중지 순서](conversation-simulator-stopping-logic.md#stopping-order)의 시퀀스 다이어그램을 참고하세요.

## `default_simulation_node`

`default_simulation_node()`는 동작을 `ConversationSimulator`에 내장된 `simulator_model` + `SimulationTemplate` 경로에 위임하는 `SimulationNode`를 반환합니다. 즉, 현재의 LLM 주도 탐색 동작입니다. 다음과 같이 사용합니다.

- 암시적으로: `simulation_graph`를 전달하지 않으면 `deepeval`이 `default_simulation_node()`를 대신 생성합니다.
- 명시적으로: 사용자 지정 그래프의 분기에 넣어 그 분기를 다시 LLM에 위임합니다. 사용자 지정 프롬프트 템플릿을 함께 사용할 수도 있습니다.

```python
from deepeval.simulator import default_simulation_node

default_simulation_node(
    template=None,        # Optional[Type[SimulationTemplate]]
    terminal=False,       # bool
    max_visits=None,      # Optional[int]
    name="default",       # str
)
```

모든 인수는 선택 사항이며 키워드 전용입니다.

| 인수 | 설명 |
| --- | --- |
| `template` | 사용자 턴 프롬프트를 렌더링하는 데 사용하는 `SimulationTemplate`의 서브클래스입니다. 생략하면 내장 템플릿을 사용합니다. 재정의할 수 있는 항목은 [사용자 지정 템플릿](conversation-simulator-custom-templates.md)을 참고하세요. 즉시 검증되므로 잘못된 서브클래스나 시그니처는 생성 시점에 `TypeError`를 발생시킵니다. |
| `terminal` | `True`이면 이 노드가 사용자 턴을 내보내고 어시스턴트가 응답한 직후 시뮬레이션이 끝납니다. `SimulationNode(terminal=True)`와 의미가 같습니다. |
| `max_visits` | 선택적인 내보내기 상한입니다. 노드를 최대 `max_visits`번 내보내며, 다음 진입 시도에서 실행기는 내보내기를 건너뛰고 시뮬레이션을 끝냅니다. `SimulationNode(max_visits=N)`과 의미가 같습니다. |
| `name` | 그래프 추적에 표시되는 디버그 이름입니다. |

```python
from deepeval.simulator import SimulationNode, default_simulation_node

scripted_root = SimulationNode(
    action=lambda: "I have a quick question.",
    name="opener",
)
scripted_root.add_node(
    default_simulation_node(),
    when="The assistant asked a clarifying question",
)
```

## 그래프와 사용자 지정 템플릿 중 무엇을 사용할까

시뮬레이션된 사용자가 특정한 *말투*로 계속 말하되 전체 경로는 LLM이 주도하며 자연스럽게 만들어지기를 원한다면 [**사용자 지정 템플릿**](conversation-simulator-custom-templates.md)(`default_simulation_node(template=...)`)을 사용하세요.

*경로*가 중요하다면 **시뮬레이션 그래프**를 사용하세요. 예를 들면 결정적인 순서, 재시도 예산, 어시스턴트 동작에 따른 분기, 최종 성공/실패 상태가 필요한 경우입니다. 노드의 `action` 안에서도 어떤 LLM이든(`simulator.simulator_model`에 있는 것을 포함해) 호출해 사용자의 메시지를 표현할 수 있으므로, 둘은 서로 배타적이지 않습니다.

## 자주 묻는 질문

??? question "언제 기본 LLM 주도 사용자 대신 `simulation_graph`를 전달해야 하나요?"
    *경로*가 중요할 때입니다. 결정적인 순서, 재시도 예산, 어시스턴트 동작에 따른 분기, 최종 성공/실패 상태가 여기에 해당합니다. 단일 프롬프트를 사용하는 기본 사용자는 느슨한 탐색에는 괜찮지만, `simulation_graph`를 사용하면 "묻고, 반박하고, 세 번 반박한 뒤 상급자를 요청하고, 어떤 타협안이든 받아들인다" 같은 특정 경로를 표현할 수 있습니다.

??? question "그래프 안에서 시뮬레이션을 멈추려면 어떻게 하나요?"
    `SimulationNode(terminal=True)`를 사용해 마지막 사용자 턴 하나를 내보내고, 어시스턴트 응답을 기록한 다음 끝내세요. 또는 `max_visits=N`을 설정해 노드가 작동하는 횟수를 제한하세요((N+1)번째 진입에서 새 턴 없이 실행이 끝납니다). "최대 N번 불평한 다음 포기한다"를 표현하려면 `max_visits`를 자기 루프와 함께 사용하세요.

??? question "그래프는 다음에 실행할 노드를 어떻게 결정하나요?"
    어시스턴트가 응답할 때마다 `simulator_model`이 그 응답을 현재 노드의 나가는 `when=` 엣지 설명과 대조해 분류하고("None of the above" 옵션이 추가된 LLM 호출 한 번), 일치하는 자식으로 넘어가며, 일치하는 것이 없으면 그대로 머무릅니다. 엣지가 없는 노드는 자기 자신을 반복합니다.

??? question "`stopping_controller`가 그래프로 구동되는 시뮬레이션을 일찍 끝낼 수 있나요?"
    네. [stopping_controller](conversation-simulator-stopping-logic.md)는 (첫 번째를 포함한) 모든 사용자 턴 *전에* 실행되므로 `terminal` 노드에 도달하기 전에 실행을 끝낼 수 있습니다. 같은 실행에서 두 종료 조건을 모두 활성화할 수 있으며, 먼저 작동하는 쪽이 적용됩니다.
