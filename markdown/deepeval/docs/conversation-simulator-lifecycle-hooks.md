<!-- 원문: https://deepeval.com/docs/conversation-simulator-lifecycle-hooks | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 수명 주기 훅

`ConversationSimulator`는 개별 테스트 케이스의 시뮬레이션이 완료될 때마다 사용자 지정 로직을 실행할 수 있는 `on_simulation_complete` 훅을 제공합니다. 이를 통해 모든 시뮬레이션이 끝나기를 기다리지 않고 각 `ConversationalTestCase`가 생성되는 즉시 처리할 수 있습니다.

## 지원하는 인수

훅 함수는 매개변수 두 개를 받습니다.

- `test_case`: 모든 턴과 메타데이터가 들어 있는 완료된 `ConversationalTestCase` 객체입니다.
- `index`: 시뮬레이션한 해당 골든의 인덱스입니다(시뮬레이션 중에 **순서가 보존됩니다**).

## 예제

```python
from deepeval.simulator import ConversationSimulator
from deepeval.test_case import ConversationalTestCase

def handle_simulation_complete(test_case: ConversationalTestCase, index: int):
    print(f"Conversation {index} completed with {len(test_case.turns)} turns")

conversational_test_cases = simulator.simulate(
    conversational_goldens=[golden1, golden2, golden3],
    on_simulation_complete=handle_simulation_complete
)
```

## 일반적인 사용 사례

### 결과 저장

각 대화가 완료되는 즉시 저장하면 대규모 시뮬레이션 배치를 다루기가 더 쉽습니다.

```python
def save_completed_simulation(test_case, index):
    database.save(
        id=f"simulation-{index}",
        turns=[turn.model_dump() for turn in test_case.turns],
        scenario=test_case.scenario,
    )

simulator.simulate(
    conversational_goldens=goldens,
    on_simulation_complete=save_completed_simulation,
)
```

### 진행 상황 로깅

진행 상황 로그는 시뮬레이션 배치가 실행되는 동안 가벼운 관측 가능성을 제공합니다.

```python
def print_summary(test_case, index):
    print(f"Completed simulation {index}: {len(test_case.turns)} turns")

simulator.simulate(
    conversational_goldens=goldens,
    on_simulation_complete=print_summary,
)
```

!!! tip "Tip"
    `async_mode=True`를 사용하면 동시 실행 때문에 대화가 임의의 순서로 완료될 수 있습니다. 각 테스트 케이스가 어떤 골든에 해당하는지 추적하려면 `index` 매개변수를 사용하세요.

## 자주 묻는 질문

??? question "전체 배치를 기다리지 않고 각 대화가 끝나는 대로 처리하려면 어떻게 하나요?"
    `simulate`에 `on_simulation_complete` 훅을 전달하세요. 각 `ConversationalTestCase`가 생성되는 순간 실행되므로, 전체 배치를 기다리지 않고 결과를 저장하거나, 검사하거나, 후처리할 수 있습니다.

??? question "훅은 어떤 인수를 받나요?"
    두 가지입니다. 완료된 `test_case`(모든 턴과 메타데이터가 있는 `ConversationalTestCase`)와 시뮬레이션의 바탕이 된 골든의 `index`입니다.

??? question "`async_mode`를 켜면 결과가 어떤 골든에 속하는지 어떻게 알 수 있나요?"
    `index` 인수를 사용하세요. `async_mode=True`에서는 대화가 임의의 순서로 완료될 수 있으므로, `index`를 통해 각 테스트 케이스를 원본 골든에 대응시킵니다.
