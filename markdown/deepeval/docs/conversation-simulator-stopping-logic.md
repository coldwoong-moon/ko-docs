<!-- 원문: https://deepeval.com/docs/conversation-simulator-stopping-logic | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 중지 로직

기본적으로 `ConversationSimulator`는 `ConversationalGolden`의 `expected_outcome`이 충족되면 시뮬레이션을 끝냅니다. 이 동작은 `proceed()`나 `end()`를 반환하는 사용자 지정 `stopping_controller`로 대체할 수 있습니다.

```python title="main.py"
from deepeval.simulator import ConversationSimulator
from deepeval.simulator.controller import end, proceed

async def stopping_controller(last_assistant_turn, simulated_user_turns):
    if last_assistant_turn and "confirmation number" in last_assistant_turn.content.lower():
        return end(reason="User received a confirmation number")

    return proceed()

simulator = ConversationSimulator(
    model_callback=model_callback,
    stopping_controller=stopping_controller,
)
```

!!! note "Note"
    이 키워드 인수의 이전 이름은 `controller`였습니다. 사용 중단된 별칭으로 여전히 받아들이며 `DeprecationWarning`을 내보냅니다. 기존 호출부는 가능한 한 빨리 `stopping_controller`로 바꾸세요.

코드의 함수 이름은 무엇이든 될 수 있습니다. 예제에서는 이름을 맞추려고 `stopping_controller`를 사용하지만 `def my_stop(...)`도 똑같이 잘 작동합니다.

## 중지 순서

`ConversationSimulator` 실행은 **네 가지** 이유로 끝날 수 있습니다. 시뮬레이션 루프를 반복할 때마다 정해진 순서로 확인합니다.

1. **`max_user_simulations`**: 엄격한 바깥쪽 상한입니다. 가장 먼저 확인합니다.
2. **`stopping_controller`**: 사용자 지정(또는 기본 `expected_outcome`) 관문입니다. 다음 사용자 턴을 생성하기 *전에* 실행됩니다.
3. **`SimulationNode.max_visits` 소진**: 노드가 `(N+1)`번째 턴을 내보내려 할 때 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md) 실행기 안에서 작동합니다. 실행기는 내보내기를 건너뛰고 끝냅니다.
4. **`SimulationNode(terminal=True)`**: 종료 노드의 사용자 턴과 그에 대응하는 어시스턴트 응답이 모두 기록된 *후에* 작동합니다.

아래 시퀀스 다이어그램은 반복 한 번을 따라가며 각 종료 조건이 작동할 수 있는 지점을 강조합니다.

아래 시퀀스 다이어그램은 정상 경로의 반복 한 번을 따라가며 각 종료 조건이 작동할 수 있는 지점을 표시합니다.

```mermaid
sequenceDiagram
    autonumber
    participant Sim as Simulation Loop
    participant Stop as stopping_controller
    participant Graph as Simulation Graph
    participant Model as model_callback

    Note over Sim: 1. max_user_simulations cap (hard stop)
    Sim->>Stop: should we stop?
    Note over Stop: 2. stopping_controller (end() = stop)
    Stop-->>Sim: proceed()
    Sim->>Graph: get next user turn
    Note over Graph: 3. max_visits exhausted = stop
    Graph-->>Sim: user turn
    Sim->>Model: send user turn
    Model-->>Sim: assistant reply
    Sim->>Graph: advance(reply)
    Note over Graph: 4. terminal=True node = stop
    Graph-->>Sim: next node
```

네 가지 종료 조건은 중복되는 것이 아니라 서로 보완합니다. 언제 무엇을 사용할지는 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md#stopping-controller-vs-terminal) 문서의 비교를 참고하세요.

!!! info "Info"
    **`terminal`과 `max_visits`는 여기가 아니라 `SimulationNode`에 있습니다.** 이 페이지에서는 `stopping_controller`만 다룹니다. 노드 수준의 종료, 즉 `terminal=True` 말단과 `max_visits` 상한은 [시뮬레이션 그래프](conversation-simulator-simulation-graph.md#terminal-nodes-and-max_visits) 문서를 참고하세요.

## 지원하는 인수

콜백에 필요한 인수만 정의하세요. `deepeval`은 지원하는 인수를 이름으로 전달합니다.

- [선택 사항] `turns`: 시뮬레이션의 현재 `Turn` 리스트입니다.
- [선택 사항] `golden`: 시뮬레이션 중인 `ConversationalGolden`입니다.
- [선택 사항] `index`: 시뮬레이션 중인 턴의 인덱스입니다.
- [선택 사항] `thread_id`: 시뮬레이션된 대화의 고유 스레드 ID입니다.
- [선택 사항] `simulated_user_turns`: 지금까지 새로 생성된 시뮬레이션된 사용자 턴의 수입니다.
- [선택 사항] `max_user_simulations`: 허용되는 사용자-어시스턴트 메시지 주기의 최대 수입니다.
- [선택 사항] `last_user_turn`: 최신 사용자 `Turn`입니다(있는 경우).
- [선택 사항] `last_assistant_turn`: 최신 어시스턴트 `Turn`입니다(있는 경우).

## 반환값

콜백이 `proceed()`나 `end()`가 아닌 것을 반환하면 `deepeval`은 `proceed()`와 똑같이 취급합니다. 종료 상태만 명시적으로 처리하고 싶을 때 유용합니다.

```python
import random
from deepeval.simulator.controller import end, proceed

def stopping_controller():
    if random.random() > 0.5:
        return end(reason="Random early stop")

    return proceed()
```

콜백은 다음을 반환할 수 있습니다.

- `proceed()`: 시뮬레이션을 계속합니다.
- `end(reason=...)`: 시뮬레이션을 끝내고 선택적으로 이유를 기록합니다.
- `None`을 포함한 그 밖의 모든 것: 시뮬레이션을 계속합니다.

## 일반적인 사용 사례

### 확인 상태

많은 작업 흐름은 사용자가 작업을 완료했다고 챗봇이 확인하는 즉시 멈춰야 합니다.

```python
from deepeval.simulator.controller import end, proceed

def stopping_controller(last_assistant_turn):
    if last_assistant_turn and "confirmation number" in last_assistant_turn.content.lower():
        return end(reason="User received confirmation")

    return proceed()
```

### 도구 완료

챗봇이 도구 호출 메타데이터를 반환한다면, 특정 도구 호출의 성공이 가장 분명한 완료 신호가 될 수 있습니다.

```python
from deepeval.simulator.controller import end, proceed

def stopping_controller(last_assistant_turn):
    if last_assistant_turn and any(
        tool.name == "issue_refund"
        for tool in last_assistant_turn.tools_called or []
    ):
        return end(reason="Refund tool was called")

    return proceed()
```

### 반복된 실패

어시스턴트가 반복해서 실패하는 도움이 되지 않는 시뮬레이션은 최대 턴 상한까지 실행하지 말고 일찍 끝내세요.

```python
from deepeval.simulator.controller import end, proceed

def stopping_controller(turns):
    assistant_turns = [turn for turn in turns if turn.role == "assistant"]
    recent = assistant_turns[-2:]

    if len(recent) == 2 and all("I don't know" in turn.content for turn in recent):
        return end(reason="Assistant failed twice in a row")

    return proceed()
```

!!! note "Note"
    `max_user_simulations`는 항상 콜백이 실행되기 전에 확인합니다. 따라서 콜백이 계속 `proceed()`를 반환하더라도 최대 턴 제한은 엄격한 안전 상한으로 유지됩니다.

## 자주 묻는 질문

??? question "`stopping_controller`를 작성하지 않으면 무엇이 시뮬레이션을 멈추나요?"
    기본 `stopping_controller`는 `ConversationalGolden`의 `expected_outcome`이 충족되면 실행을 끝냅니다. 특정 도구 호출이나 확인 메시지처럼 다른 신호가 필요할 때만 사용자 지정 컨트롤러를 작성하세요.

??? question "챗봇이 확인하거나 특정 도구를 호출하는 즉시 멈추려면 어떻게 하나요?"
    신호가 보이면 컨트롤러에서 `end(reason=...)`을 반환하고, 그렇지 않으면 `proceed()`를 반환하세요. 신호의 예로는 `last_assistant_turn.content`의 "confirmation number"나 `last_assistant_turn.tools_called`에서 일치하는 `tool.name`이 있습니다.

??? question "`proceed()`와 `end()`의 차이는 무엇인가요?"
    `proceed()`는 시뮬레이션을 계속하고, `end(reason=...)`는 시뮬레이션을 멈추고 선택적으로 이유를 기록합니다. 콜백이 반환하는 그 밖의 모든 것(`None` 포함)은 `proceed()`로 취급하므로 종료 사례만 처리하면 됩니다.

??? question "컨트롤러가 `end()`를 전혀 반환하지 않으면 영원히 실행될 수 있나요?"
    아니요. `max_user_simulations`는 반복마다 컨트롤러보다 *먼저* 확인하므로, 계속 `proceed()`를 반환하더라도 엄격한 안전 상한으로 유지됩니다.
