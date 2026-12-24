<!-- 원문: https://hypothesis.readthedocs.io/en/latest/quickstart.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 빠른 시작

Hypothesis의 가장 중요한 기능을 아주 빠르게 소개합니다. 테스트를 작성하기 시작하기에 충분한 내용입니다. [튜토리얼](tutorial/index.md)에서는 이 기능(과 그 밖의 기능)을 더 자세히 소개합니다.

## Hypothesis 설치하기

```shell
pip install hypothesis
```

## 첫 번째 테스트 작성하기

`example.py`라는 새 파일을 만들고 다음의 간단한 테스트를 넣으세요.

```python
# contents of example.py
from hypothesis import given, strategies as st

@given(st.integers())
def test_integers(n):
    print(f"called with {n}")
    assert isinstance(n, int)

test_integers()
```

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")은 Hypothesis의 표준 진입점입니다. 데코레이트된 함수가 받을 입력의 종류를 기술하는 *전략*을 받습니다. `test_integers`를 호출하면 Hypothesis가 ([`integers()`](reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 전략을 사용했으므로) 무작위 정수를 생성해 `n`으로 전달합니다. `python example.py`를 실행하여 어떻게 동작하는지 확인해 보겠습니다.

```text
called with 0
called with -18588
called with -672780074
called with 32616
...
```

Hypothesis가 `n`의 무작위 값을 생성해 주므로, `n` 값을 전달하지 않고 그냥 `test_integers()`를 호출했습니다.

참고

기본적으로 Hypothesis는 무작위 입력을 100개 생성합니다. [`max_examples`](reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 설정으로 이를 제어할 수 있습니다.

## 테스트 스위트에서 실행하기

Hypothesis 테스트도 일반적인 Python 함수이므로, pytest나 unittest가 이를 찾아 평소와 같은 방식으로 실행합니다.

```python
# contents of example.py
from hypothesis import given, strategies as st

@given(st.integers(0, 200))
def test_integers(n):
    assert n < 50
```

이 테스트는 분명히 실패하며, `pytest example.py`를 실행해 확인할 수 있습니다.

```text
$ pytest example.py

    ...

    @given(st.integers())
    def test_integers(n):
>       assert n < 50
E       assert 50 < 50
E       Failing test case: test_integers(
E           n=50,
E       )
```

## [`@given`](reference/api.md#hypothesis.given "hypothesis.given")의 인수

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")에 여러 인수를 전달할 수 있습니다.

```python
@given(st.integers(), st.text())
def test_integers(n, s):
    assert isinstance(n, int)
    assert isinstance(s, str)
```

키워드 인수를 사용할 수도 있습니다.

```python
@given(n=st.integers(), s=st.text())
def test_integers(n, s):
    assert isinstance(n, int)
    assert isinstance(s, str)
```

참고

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 여러 종류의 인수를 처리하는 방법에 관한 자세한 내용은 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")을 참고하세요.

## 테스트 안에서 필터링하기

때로는 테스트에서 유효하지 않은 경우를 제거해야 합니다. 가장 좋은 방법은 [`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")를 사용하는 것입니다.

```python
@given(st.integers().filter(lambda n: n % 2 == 0))
def test_integers(n):
    assert n % 2 == 0
```

조건이 더 복잡하면 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")을 사용할 수 있습니다. 이 함수는 인수가 거짓으로 평가되는 [테스트 케이스](glossary.md#term-test-case)를 모두 버리라고 Hypothesis에 알립니다.

```python
@given(st.integers(), st.integers())
def test_integers(n1, n2):
    assume(n1 != n2)
    # n1 and n2 are guaranteed to be different here
```

참고

[`.filter()`](reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")와 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")에 관한 자세한 내용은 튜토리얼의 [전략 조정하기](tutorial/adapting-strategies.md) 페이지에서 볼 수 있습니다.

## 의존적 생성

어떤 입력이 다른 입력의 값에 의존하게 하고 싶을 수 있습니다. 예를 들어 `n1 <= n2`인 두 정수 `n1`과 `n2`를 생성하고 싶을 수 있습니다.

[`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite") 전략으로 이렇게 할 수 있습니다. [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")를 사용하면 자동으로 전달되는 `draw` 함수로 다른 전략의 값을 뽑아 만드는 새로운 전략을 정의할 수 있습니다.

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

더 복잡한 경우에는 생성 코드와 테스트 코드를 섞어야 할 수도 있습니다. 이때는 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")를 사용하세요.

```python
@given(st.data(), st.text(min_size=1))
def test_string_characters_are_substrings(data, string):
    assert isinstance(string, str)
    index = data.draw(st.integers(0, len(string) - 1))
    assert string[index] in string
```

## Hypothesis와 pytest 함께 사용하기

Hypothesis는 [pytest.mark.parametrize](https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-parametrize-ref) 같은 pytest 기능과 함께 동작합니다.

```python
import pytest

from hypothesis import given, strategies as st

@pytest.mark.parametrize("operation", [reversed, sorted])
@given(st.lists(st.integers()))
def test_list_operation_preserves_length(operation, lst):
    assert len(lst) == len(list(operation(lst)))
```

Hypothesis는 pytest 픽스처와도 함께 동작합니다.

```python
import pytest

@pytest.fixture(scope="session")
def shared_mapping():
    return {n: 0 for n in range(101)}

@given(st.integers(0, 100))
def test_shared_mapping_keys(shared_mapping, n):
    assert n in shared_mapping
```
