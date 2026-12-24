<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/custom-strategies.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 사용자 정의 전략

이 페이지에서는 내장 전략이 필요에 딱 맞지 않을 때 사용자 정의 전략을 작성하는 방법을 설명합니다.

## 도우미 함수 작성하기

프로젝트의 흔한 패턴을 더 간결하게 표현하기 위해 도우미 함수를 작성하면 유용할 때가 있습니다. 예를 들어 전체 구현을 인라인으로 넣는 것보다 `response=json()`이라고 쓰는 것이 (그리고 읽는 것이!) 훨씬 쉽습니다.

```python
def json(*, finite_only=True):
    """Helper function to describe JSON objects, with optional inf and nan."""
    numbers = st.floats(allow_infinity=not finite_only, allow_nan=not finite_only)
    return st.recursive(
        st.none() | st.booleans() | st.integers() | numbers | st.text(),
        extend=lambda xs: st.lists(xs) | st.dictionaries(st.text(), xs),
    )
```

## 직접 전략 작성하기

Hypothesis의 전략이 필요한 것과 맞지 않으면 직접 전략을 작성할 수 있습니다.

예를 들어 합이 `1`인 부동소수점 수 리스트를 생성하고 싶다고 해 봅시다. `lists(floats(0, 1))`로 0과 1 사이의 정수 리스트를 생성하는 것부터 구현을 시작할 수 있습니다. 하지만 이제 조금 막혀서 표준 전략으로는 더 나아갈 수 없습니다.

새로운 전략을 정의하는 한 가지 방법은 [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 데코레이터를 사용하는 것입니다. [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용하면 임의의 Python 코드를 사용하는 새로운 전략을 정의할 수 있습니다. 예를 들어 위의 전략은 다음과 같이 구현합니다.

```python
from hypothesis import strategies as st

@st.composite
def sums_to_one(draw):
    l = draw(st.lists(st.floats(0, 1)))
    return [f / sum(l) for f in l]
```

[`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")는 데코레이트된 함수의 첫 번째 인수로 `draw` 함수를 전달합니다. `draw`는 다른 전략에서 무작위 값을 뽑는 데 사용합니다. `sums_to_one`에서는 생성하고 싶었던 형태의 값, 이 경우 합이 1인 리스트를 반환합니다.

이 새로운 전략이 동작하는 모습을 살펴봅시다.

```python
import pytest

from hypothesis import given, strategies as st

@st.composite
def sums_to_one(draw):
    lst = draw(st.lists(st.floats(0.001, 1), min_size=1))
    return [f / sum(lst) for f in lst]

@given(sums_to_one())
def test(lst):
    # ignore floating point errors
    assert sum(lst) == pytest.approx(1)
```

참고

다른 모든 전략과 마찬가지로, `sums_to_one`을 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 전달하기 전에 호출했습니다. [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")는 데코레이트된 함수를, 호출하면 전략을 반환하는 함수로 바꾸는 것으로 생각해야 합니다. 이는 사실 Hypothesis의 기존 전략과 같습니다. [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")는 실제로 함수이며, 호출하면 정수를 위한 전략을 반환합니다.

### [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")와 매개변수 결합하기

[`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")로 데코레이트된 함수에는 키워드 전용 인수를 포함한 매개변수를 추가할 수 있습니다. 매개변수는 평소 예상하는 대로 동작합니다.

예를 들어 `sums_to_one` 함수를 `sums_to_n`으로 일반화하고 싶다고 해 봅시다. 매개변수 `n`을 추가할 수 있습니다.

```python
import pytest

from hypothesis import assume, given, strategies as st

@st.composite
def sums_to_n(draw, n=1):  #  <-- changed
    lst = draw(st.lists(st.floats(0, 1), min_size=1))
    assume(sum(lst) > 0)
    return [f / sum(lst) * n for f in lst]  #  <-- changed

@given(sums_to_n(10))
def test(lst):
    assert sum(lst) == pytest.approx(10)
```

마찬가지로 쉽게 `n`을 키워드 전용 인수로 만들 수도 있었습니다.

```python
import pytest

from hypothesis import assume, given, strategies as st

@st.composite
def sums_to_n(draw, *, n=1):  #  <-- changed
    lst = draw(st.lists(st.floats(0, 1), min_size=1))
    assume(sum(lst) > 0)
    return [f / sum(lst) * n for f in lst]

@given(sums_to_n(n=10))  #  <-- changed
def test(lst):
    assert sum(lst) == pytest.approx(10)
```

### [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용한 의존적 생성

[`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")가 유용한 또 다른 상황은 다른 전략의 값에 의존하는 값을 생성할 때입니다. 예를 들어 `n1 <= n2`인 두 정수 `n1`과 `n2`를 생성하고 싶다고 해 봅시다. [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용하면 이렇게 할 수 있습니다.

```python
@st.composite
def ordered_pairs(draw):
    n1 = draw(st.integers())
    n2 = draw(st.integers(min_value=n1))
    return (n1, n2)

@given(ordered_pairs())
def test_pairs_are_ordered(pair):
    n1, n2 = pair
    assert n1 <= n2
```

참고

이 특정 전략은 `st.tuples(st.integers(), st.integers()).map(sorted)`로 작성할 수도 있었습니다([전략 조정하기](adapting-strategies.md) 참고). 이 인라인 방식을 선호하는 사람도 있고, [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")로 이름을 잘 붙인 도우미 함수를 정의하는 것을 선호하는 사람도 있습니다. 어느 것을 사용할지 고를 때는 그저 이해하기 쉬운 쪽을 우선하기를 권합니다.

## 데이터 생성과 테스트 코드 섞기

[`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용할 때는 테스트를 실행하기 전에 전체 입력의 생성을 끝내야 합니다. 하지만 처음의 몇몇 테스트 단언문이 통과했다고 확신할 때까지는 입력을 모두 생성하고 싶지 않을 수 있습니다. 또는 복잡한 제어 흐름 때문에 테스트 중간에 무언가를 생성해야 할 수도 있습니다.

[`data()`](../reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하면 이렇게 할 수 있습니다. [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")와 비슷하지만, 테스트 코드와 생성 코드를 섞을 수 있습니다.

참고

이 강력함의 단점은 [`data()`](../reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")가 [`@example`](../reference/api.md#hypothesis.example "hypothesis.example")과 호환되지 않으며, 뽑기가 흩어져 있으므로 Hypothesis가 [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)를 보고할 때 [`data()`](../reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")에서 생성한 값을 보기 좋게 출력할 수 없다는 것입니다. 가능하면 [`data()`](../reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")보다 [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 선호하세요.

예를 들어 앞의 [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 예제를 [`data()`](../reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")로 작성하면 다음과 같습니다.

```python
import pytest

from hypothesis import given, strategies as st

@given(st.data())
def test(data):
    lst = data.draw(st.lists(st.floats(0.001, 1), min_size=1))
    lst = [f / sum(lst) for f in lst]
    # ignore floating point errors
    assert sum(lst) == pytest.approx(1)
```
