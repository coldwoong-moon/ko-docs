<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/adapting-strategies.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 전략 조정하기

이 페이지에서는 [`.map()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map")으로 인라인에서 변환하거나 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")와 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")으로 원하지 않는 입력을 걸러 내어, 필요에 맞게 전략을 조정하는 방법을 설명합니다.

## 전략 입력 매핑하기

때로는 전략에 간단한 변환을 적용하고 싶을 수 있습니다. 예를 들어 `lists(integers())`로 정수 리스트를 생성할 수 있다는 것은 알고 있습니다. 하지만 정렬된 리스트를 생성하고 싶을 수도 있습니다. 인라인 [`.map()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.map "hypothesis.strategies.SearchStrategy.map")을 사용하면 이를 달성할 수 있습니다.

```pycon
>>> lists(integers()).map(sorted).example()
[-25527, -24245, -93, -70, -7, 0, 39, 65, 112, 6189, 19469, 32526, 1566924430]
```

일반적으로 `strategy.map(f)`는 `strategy`가 생성한 모든 값에 `f`를 호출해 변환하는 새로운 전략을 반환합니다.

## 전략 입력 필터링하기

Hypothesis의 많은 전략은 생성되는 값의 종류를 어느 정도 제어할 수 있게 해 줍니다. 예를 들어 `integers(min_value=0)`은 양의 정수를 생성하고, `integers(100, 200)`은 `100`과 `200` 사이의 정수를 생성합니다.

때로는 이보다 더 많은 제어가 필요합니다. 전략의 입력이 필요한 것과 정확히 일치하지 않아 몇 가지 나쁜 경우만 걸러 내면 될 수도 있습니다.

예를 들어 나머지 연산자 `%`를 사용하는 간단한 테스트를 작성했다고 해 봅시다.

```python
from hypothesis import given, strategies as st

@given(st.integers(), st.integers())
def test_remainder_magnitude(a, b):
    # the remainder after division is always less than
    # the divisor
    assert abs(a % b) < abs(b)
```

Hypothesis는 이 테스트의 실패를 금방 보고합니다. `ZeroDivisionError: integer modulo by zero`. 나눗셈과 마찬가지로 나머지 연산은 0에 대해 정의되지 않습니다. `b == 0`인 경우는 이 테스트에서 흥미롭지 않으므로 없애고 싶습니다.

이를 위한 가장 좋은 방법은 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 메서드를 사용하는 것입니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers().filter(lambda n: n != 0))
def test_remainder_magnitude(a, b):
    # b is guaranteed to be nonzero here, thanks to the filter
    assert abs(a % b) < abs(b)
```

이제 이 테스트는 문제없이 통과합니다.

전략에 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")를 호출하면 생성 시점에 그 필터가 적용되는 새로운 전략이 만들어집니다. 예를 들어 `integers().filter(lambda n: n != 0)`은 0이 아닌 정수를 생성하는 전략입니다.

## 가정으로 테스트 케이스 제외하기

[`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")를 사용하면 단일 전략의 테스트 입력을 걸러 낼 수 있습니다. 임의의 조건에 따라 [테스트 케이스](../glossary.md#term-test-case) 전체를 걸러 내야 할 때를 위해 Hypothesis는 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume") 함수도 제공합니다.

[`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume") 함수는 어떤 조건이 `False`로 평가되는 테스트 케이스를 건너뜁니다. 테스트의 어디에서나 사용할 수 있습니다. 위의 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 예제는 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용해 표현할 수도 있었습니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers())
def test_remainder_magnitude(a, b):
    assume(b != 0)
    # b will be nonzero here
    assert abs(a % b) < abs(b)
```

### [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")과 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 비교

가능하면 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")를 사용해야 합니다. Hypothesis는 많은 경우 단순한 필터를 기각 표집(rejection sampling)보다 더 효율적인 표집 방법으로 다시 쓸 수 있으며, ([`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")처럼) 테스트 케이스 전체를 중단하는 대신 필터를 여러 번 재시도합니다.

[`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")로 표현할 수 없는 더 복잡한 관계에는 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용하세요.

다음은 서로 다른 두 종류의 입력을 걸러 내고 싶은 테스트의 예입니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers())
def test_floor_division_lossless_when_b_divides_a(a, b):
    # we want to assume that:
    # * b is nonzero, and
    # * b divides a
    assert (a // b) * b == a
```

처음에는 둘 다 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용할 수 있습니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers())
def test_floor_division_lossless_when_b_divides_a(a, b):
    assume(b != 0)
    assume(a % b == 0)
    assert (a // b) * b == a
```

그런 다음 `b != 0` 조건은 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 호출로 전략 정의 안에 옮길 수 있다는 것을 알 수 있습니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers().filter(lambda n: n != 0))
def test_floor_division_lossless_when_b_divides_a(a, b):
    assume(a % b == 0)
    assert (a // b) * b == a
```

그러나 `a % b == 0` 조건은 `a`와 `b` 사이의 더 복잡한 관계를 표현하므로 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")으로 남아 있어야 합니다.

### [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")과 조기 반환 비교

테스트 함수 안에서 0으로 나누기 오류를 피할 수 있었던 또 다른 방법은 `b == 0`일 때 조기에 반환하는 것입니다.

```python
from hypothesis import assume, given, strategies as st

@given(st.integers(), st.integers())
def test_remainder_magnitude(a, b):
    if b == 0:
        # bad plan - test "passes" without checking anything!
        return
    assert abs(a % b) < abs(b)
```

이렇게 해도 0으로 나누는 것은 피할 수 있지만, 조기 반환은 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용하는 것과 같지 않습니다. [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용하면 Hypothesis는 테스트 케이스가 걸러졌다는 것을 알고 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 한도에 포함하지 않습니다. 반면 조기 반환은 단언문이 실행되지 않았는데도 통과한 테스트로 계산됩니다! 더 복잡한 경우에는 많은 테스트 케이스가 Hypothesis가 모르는 사이에 버려지므로, 코드가 예상보다 덜 테스트될 수 있습니다.

또한 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")을 사용하면 테스트의 어느 지점에서든, 심지어 임의로 깊이 중첩된 함수 안에서도 테스트 케이스를 건너뛸 수 있습니다.
