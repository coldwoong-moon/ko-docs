<!-- 원문: https://hypothesis.readthedocs.io/en/latest/stateful.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 상태 기반 테스트

참고

[How not to Die Hard with Hypothesis](https://hypothesis.works/articles/how-not-to-die-hard-with-hypothesis/)와 [An Introduction to Rule-Based Stateful Testing](https://hypothesis.works/articles/rule-based-stateful-testing/)도 참고하세요.

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용할 때 테스트는 여전히 대부분 직접 작성하는 것이며, Hypothesis는 데이터를 일부 제공합니다. Hypothesis의 *상태 기반 테스트(stateful testing)*에서는 Hypothesis가 데이터뿐 아니라 테스트 전체를 생성하려고 시도합니다. 서로 결합할 수 있는 기본 동작을 여러 개 지정하면, Hypothesis가 실패로 이어지는 동작의 순서를 찾으려고 시도합니다.

## 상태 기반 테스트가 필요하지 않을 수도 있습니다

상태 기반 테스트의 기본 아이디어는 Hypothesis가 테스트의 값뿐 아니라 동작도 선택하게 하는 것이며, 상태 기계(state machine)는 바로 그것을 선언적으로 할 수 있는 훌륭한 방법입니다.

그러나 더 단순한 경우에는 전혀 필요하지 않을 수도 있습니다. 분기나 루프에서 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용할 수 있으므로 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 사용한 표준 테스트로 충분할 수 있습니다. 사실 상태 기계 탐색기가 내부적으로 동작하는 방식이 바로 그렇습니다. 하지만 더 높은 수준의 API가 진가를 발휘하는 더 복잡한 작업에 관해서는 계속 읽어 보세요!

## 규칙 기반 상태 기계

상태 기계는 전략에서 뽑은 값을 받아 사용자가 정의한 테스트 함수에 전달하고, 그 함수가 단언문을 사용해 시스템의 동작을 확인할 수 있다는 점에서 일반적인 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 기반 테스트와 매우 비슷합니다. 핵심적인 차이는, [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 기반 테스트는 독립적이어야 하는 반면 규칙은 서로 연결할 수 있다는 점입니다. 테스트 실행 한 번에 여러 규칙 호출이 포함될 수 있고, 이들은 다양한 방식으로 상호작용할 수 있습니다.

규칙은 일반 전략을 인수로 받을 수 있지만, 일반 전략은 [`runner()`](reference/strategies.md#hypothesis.strategies.runner "hypothesis.strategies.runner")와 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 제외하면 상태 기계의 현재 상태를 고려할 수 없습니다. 여기에서 번들(bundle)이 등장합니다.

규칙은 일반 전략 대신 [`Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")을 받을 수 있습니다. [`hypothesis.stateful.Bundle`](reference/api.md#hypothesis.stateful.Bundle "hypothesis.stateful.Bundle")은 테스트의 다른 연산에서 재사용할 수 있는, 이름이 붙은 생성 값의 컬렉션입니다. 번들은 규칙의 결과로 채워지고 규칙의 인수로 사용될 수 있습니다. 이를 통해 데이터가 한 규칙에서 다른 규칙으로 흐르고, 규칙이 이전 계산이나 동작의 결과를 대상으로 작업할 수 있습니다.

구체적으로, `target=a_bundle`을 지정한 규칙은 그 반환값이 해당 번들에 추가됩니다. `an_argument=a_bundle`을 전략으로 지정한 규칙은 그 번들에서 값을 뽑습니다. 또한 `an_argument=consumes(a_bundle)`처럼 [`consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes")를 사용하면, 인수가 번들에서 값을 고르고 그 값을 제거하도록 규칙에 지정할 수 있습니다.

번들은 다른 전략과 마찬가지로 필터링하고 매핑할 수 있으며, 어느 순서로든 [`consumes()`](reference/api.md#hypothesis.stateful.consumes "hypothesis.stateful.consumes")와 합성됩니다. `consumes(a_bundle.filter(fn))`과 `consumes(a_bundle).filter(fn)`은 모두 현재 조건에 맞는 값을 뽑고 그 값만 번들에서 제거합니다.

참고

번들로 할 수 있는 일과 인스턴스 변수로 할 수 있는 일에는 일부 겹치는 부분이 있습니다. 둘 다 규칙이 조작할 수 있는 상태를 나타냅니다. 기계의 상태에 의존하는 값을 뽑을 필요가 없으면 그냥 인스턴스 변수를 사용하면 됩니다. 기계의 상태에 의존하는 값을 뽑아야 한다면 번들이 이를 위한 꽤 간단한 방법을 제공합니다. 더 복잡한 방식으로 기계의 상태에 의존하는 값을 뽑는 규칙이 필요하면 번들을 포기해야 합니다. [`runner()`](reference/strategies.md#hypothesis.strategies.runner "hypothesis.strategies.runner")와 [`.flatmap()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.flatmap "hypothesis.strategies.SearchStrategy.flatmap")을 사용하면 규칙에서 인스턴스에 접근할 수 있습니다. `runner().flatmap(lambda self: sampled_from(self.a_list))` 전략은 인스턴스 변수 `a_list`에서 뽑습니다. 이보다 더 복잡한 것이 필요하면 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용해 규칙의 로직에 따라 인스턴스에서 (또는 다른 어디에서든) 데이터를 뽑을 수 있습니다.

다음 규칙 기반 상태 기계 예제는 Hypothesis의 예제 데이터베이스 구현을 위한 테스트를 단순화한 것입니다. 예제 데이터베이스는 키를 값의 집합에 매핑합니다. 이 테스트에서는 그 구현 하나를, 같은 값을 Python `dict`에 저장하기만 하는 단순화된 인메모리 동작 모델과 비교합니다. 테스트는 실제 데이터베이스와 인메모리 표현 양쪽에 연산을 실행하고 둘의 동작에 차이가 있는지 찾습니다.

```python
import shutil
import tempfile
from collections import defaultdict

import hypothesis.strategies as st
from hypothesis.database import DirectoryBasedExampleDatabase
from hypothesis.stateful import Bundle, RuleBasedStateMachine, rule

class DatabaseComparison(RuleBasedStateMachine):
    def __init__(self):
        super().__init__()
        self.tempd = tempfile.mkdtemp()
        self.database = DirectoryBasedExampleDatabase(self.tempd)
        self.model = defaultdict(set)

    keys = Bundle("keys")
    values = Bundle("values")

    @rule(target=keys, k=st.binary())
    def add_key(self, k):
        return k

    @rule(target=values, v=st.binary())
    def add_value(self, v):
        return v

    @rule(k=keys, v=values)
    def save(self, k, v):
        self.model[k].add(v)
        self.database.save(k, v)

    @rule(k=keys, v=values)
    def delete(self, k, v):
        self.model[k].discard(v)
        self.database.delete(k, v)

    @rule(k=keys)
    def values_agree(self, k):
        assert set(self.database.fetch(k)) == self.model[k]

    def teardown(self):
        shutil.rmtree(self.tempd)

TestDBComparison = DatabaseComparison.TestCase
```

여기에서는 키를 위한 번들과 값을 위한 번들, 이렇게 두 개를 선언합니다. 번들을 데이터로 채우기만 하는 단순한 규칙 두 개(`k`와 `v`)와, 단순하지 않은 규칙 세 개가 있습니다. `save`는 키 아래에 값을 저장하고 `delete`는 키에서 값을 제거하며, 두 경우 모두 데이터베이스에 무엇이 *있어야 하는지*를 나타내는 모델도 갱신합니다. 그런 다음 `values_agree`가 특정 키에 대해 데이터베이스의 내용이 모델과 일치하는지 확인합니다.

참고

번들을 사용하지 않고 `save`와 `delete` 규칙에서 키와 값을 직접 생성해 이를 단순화할 수도 있었지만, 번들을 사용하면 Hypothesis가 여러 연산에 같은 키와 값을 선택하도록 유도할 수 있습니다. 번들 연산은 규칙에서 사용하는 키와 값의 “세계”를 확립합니다.

이제 여기에서 unittest TestCase를 얻어 테스트 스위트에 통합할 수 있습니다.

```python
TestTrees = DatabaseComparison.TestCase

# Or just run with pytest's unittest support
if __name__ == "__main__":
    unittest.main()
```

이 테스트는 현재 통과하지만, `self.model[k].discard(v)`를 호출하는 줄을 주석 처리하면 pytest로 실행했을 때 다음과 같은 출력을 보게 됩니다:

```python
AssertionError: assert set() == {b''}

------------ Hypothesis ------------

state = DatabaseComparison()
var1 = state.add_key(k=b'')
var2 = state.add_value(v=var1)
state.save(k=var1, v=var2)
state.delete(k=var1, v=var2)
state.values_agree(k=var1)
state.teardown()
```

문제를 보여 주는 매우 짧은 프로그램을 출력했다는 점에 주목하세요. 규칙 기반 상태 기계의 출력은 일반적으로 Python 코드에 꽤 가깝습니다. 유효한 Python을 반환하지 않는 사용자 정의 `repr` 구현이 있으면 그렇지 않을 수도 있지만, 대부분은 코드를 테스트에 복사해 붙여 넣기만 하면 재현할 수 있습니다.

TestCase의 settings 객체로 세부 동작을 제어할 수 있습니다(이는 TestCase 클래스가 처음 참조될 때의 기본값을 사용하는 일반적인 hypothesis settings 객체입니다). 예를 들어 더 큰 프로그램으로 더 적은 예제를 실행하고 싶다면 settings를 다음과 같이 변경할 수 있습니다.

```python
DatabaseComparison.TestCase.settings = settings(
    max_examples=50, stateful_step_count=100
)
```

이렇게 하면 각 프로그램이 실행하는 단계 수가 두 배가 되고, 실행되는 [테스트 케이스](glossary.md#term-test-case)의 수는 절반이 됩니다.

## 규칙

앞에서 말했듯이 규칙은 RuleBasedStateMachine에서 가장 흔히 사용하는 기능입니다. 규칙은 함수에 [`rule()`](reference/api.md#hypothesis.stateful.rule "hypothesis.stateful.rule") 데코레이터를 적용하여 정의합니다. RuleBasedStateMachine에는 규칙이 하나 이상 정의되어 있어야 하며, 함수 하나로 여러 규칙을 정의할 수는 없다는 점에 유의하세요(여러 규칙이 같은 일을 하는 것을 피하기 위해서입니다). 상태 기반 실행 방식 때문에, 규칙은 일반적으로 픽스처나 `pytest.mark.parametrize` 같은 다른 출처에서 인수를 받을 수 없습니다. 대신 [`sampled_from()`](reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from") 같은 전략을 통해 제공하는 것을 고려하세요.

## 초기화 규칙

초기화 규칙(initialize)은 규칙의 특수한 경우로, 일반 규칙이 호출되기 전에 정확히 한 번 실행되는 것이 보장됩니다. 초기화 규칙을 여러 개 정의하면 모두 호출되지만 순서는 정해져 있지 않으며, 그 순서는 실행마다 달라진다는 점에 유의하세요.

초기화 규칙은 대개 번들을 채우는 데 유용합니다.

```python
import hypothesis.strategies as st
from hypothesis.stateful import Bundle, RuleBasedStateMachine, initialize, rule

name_strategy = st.text(min_size=1).filter(lambda x: "/" not in x)

class NumberModifier(RuleBasedStateMachine):
    folders = Bundle("folders")
    files = Bundle("files")

    @initialize(target=folders)
    def init_folders(self):
        return "/"

    @rule(target=folders, parent=folders, name=name_strategy)
    def create_folder(self, parent, name):
        return f"{parent}/{name}"

    @rule(target=files, parent=folders, name=name_strategy)
    def create_file(self, parent, name):
        return f"{parent}/{name}"
```

초기화 규칙을 사용하면 전략에서 선택한 값에 의존하는 방식으로 테스트 대상 시스템을 초기화할 수도 있습니다. 초기화 규칙 없이 이렇게 하려면, 테스트 대상 시스템이 초기화되었는지를 나타내는 인스턴스 변수를 상태 기계에 두고, 사전 조건(아래)을 사용해 초기화하는 규칙 중 정확히 하나가 초기화에 의존하는 규칙보다 먼저 실행되도록 할 수 있습니다.

## 사전 조건

RuleBasedStateMachine 규칙에서 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")을 사용할 수는 있지만, 몇 개의 규칙에서만 사용해도 가정을 통과하는 규칙이 거의 또는 전혀 없는 상황에 금방 빠질 수 있습니다. 그래서 Hypothesis는 이 문제를 피하기 위해 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition") 데코레이터를 제공합니다. [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition") 데코레이터는 `rule`로 데코레이트된 함수에 사용하며, RuleBasedStateMachine 인스턴스에 따라 True나 False를 반환하는 함수를 전달해야 합니다.

```python
from hypothesis.stateful import RuleBasedStateMachine, precondition, rule

class NumberModifier(RuleBasedStateMachine):
    num = 0

    @rule()
    def add_one(self):
        self.num += 1

    @precondition(lambda self: self.num != 0)
    @rule()
    def divide_with_one(self):
        self.num = 1 / self.num
```

여기에서 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume") 대신 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")을 사용하면 Hypothesis가 적용할 수 없는 규칙을 실행하기 전에 걸러 낼 수 있습니다. 그러면 유용한 단계 순서가 생성될 가능성이 훨씬 커집니다.

현재 사전 조건은 번들에 접근할 수 없다는 점에 유의하세요. 사전 조건을 사용해야 한다면 관련 데이터를 대신 인스턴스에 저장해야 합니다.

## 불변 조건

과정의 모든 단계 뒤에 충족되기를 원하는 불변 조건이 있는 경우가 많습니다. 이를 실행되는 규칙으로 추가할 수도 있지만, 그러면 다른 규칙 사이에 0번이나 여러 번 실행됩니다. Hypothesis는 모든 단계 뒤에 실행할 함수를 표시하는 데코레이터를 제공합니다.

```python
from hypothesis.stateful import RuleBasedStateMachine, invariant, rule

class NumberModifier(RuleBasedStateMachine):
    num = 0

    @rule()
    def add_two(self):
        self.num += 2
        if self.num > 50:
            self.num += 1

    @invariant()
    def is_even(self):
        assert self.num % 2 == 0

NumberTest = NumberModifier.TestCase
```

불변 조건에도 [`precondition()`](reference/api.md#hypothesis.stateful.precondition "hypothesis.stateful.precondition")을 적용할 수 있으며, 이 경우 사전 조건 함수가 참을 반환할 때만 실행됩니다.

현재 불변 조건은 번들에 접근할 수 없다는 점에 유의하세요. 불변 조건을 사용해야 한다면 관련 데이터를 대신 인스턴스에 저장해야 합니다.

## 더 세밀한 제어

TestCase 인프라를 우회하고 싶다면 직접 호출할 수 있습니다. stateful 모듈은 `run_state_machine_as_test` 함수를 제공합니다. 이 함수는 RuleBasedStateMachine을 반환하는 임의의 함수와 선택적 settings 매개변수를 받아, 제공되는 클래스 기반 runTest와 같은 일을 합니다.
