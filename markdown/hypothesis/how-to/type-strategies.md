<!-- 원문: https://hypothesis.readthedocs.io/en/latest/how-to/type-strategies.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 전략의 타입 힌트 작성하기

Hypothesis는 모든 전략과 전략을 반환하는 함수에 타입 힌트를 제공합니다.

```python
from hypothesis import strategies as st

reveal_type(st.integers())
# SearchStrategy[int]

reveal_type(st.lists(st.integers()))
# SearchStrategy[list[int]]
```

[`SearchStrategy`](../reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")는 전략의 타입입니다. 전략이 생성하는 값의 타입에 대한 [제네릭](https://typing.python.org/en/latest/reference/generics.html#generics)입니다. 전략을 반환하는 함수의 타입 힌트를 작성할 때 사용할 수 있습니다.

```python
from hypothesis import strategies as st
from hypothesis.strategies import SearchStrategy

# returns a strategy for "normal" numbers
def numbers() -> SearchStrategy[int | float]:
    return st.integers() | st.floats(allow_nan=False, allow_infinity=False)
```

전략과, 전략을 반환하는 함수의 차이는 짚어 둘 만합니다. [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")는 전략을 반환하는 함수이고, 그 전략의 타입은 `SearchStrategy[int]`입니다. 따라서 함수 `st.integers`의 타입은 `Callable[..., SearchStrategy[int]]`이고, 값 `s = st.integers()`의 타입은 `SearchStrategy[int]`입니다.

## [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")의 타입 힌트

[`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")로 정의한 전략의 타입 힌트를 작성할 때는 (`SearchStrategy`가 아니라) 반환하는 값의 타입을 사용하세요.

```python
@st.composite
def ordered_pairs(draw) -> tuple[int, int]:
    n1 = draw(st.integers())
    n2 = draw(st.integers(min_value=n1))
    return (n1, n2)
```

## [`SearchStrategy`](../reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")의 타입 변성

[`SearchStrategy`](../reference/strategies.md#hypothesis.strategies.SearchStrategy "hypothesis.strategies.SearchStrategy")는 공변(covariant)입니다. 즉 `B < A`이면 `SearchStrategy[B] < SearchStrategy[A]`입니다. 다시 말해 전략 `st.from_type(Dog)`는 전략 `st.from_type(Animal)`의 서브타입입니다.
