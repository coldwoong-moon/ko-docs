<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/introduction.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis 소개

이 페이지에서는 Hypothesis의 기본적인 두 부분([`@given`](../reference/api.md#hypothesis.given "hypothesis.given")과 전략)을 소개하고, Hypothesis를 사용해 선택 정렬 구현을 테스트하는 방법을 보여 줍니다.

## Hypothesis 설치하기

먼저 Hypothesis를 설치합시다.

```shell
pip install hypothesis
```

## 간단한 테스트 정의하기

Hypothesis 테스트는 두 가지, 즉 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")과 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 전달되는 *전략*으로 정의합니다. 다음은 간단한 예입니다.

```python
from hypothesis import given, strategies as st

@given(st.integers())
def test_is_integer(n):
    assert isinstance(n, int)
```

[`@given`](../reference/api.md#hypothesis.given "hypothesis.given") 데코레이터를 추가하면 이 함수가 Hypothesis 테스트가 됩니다. [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")를 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 전달하는 것은 테스트할 때 Hypothesis가 인수 `n`에 무작위 정수를 생성해야 한다는 뜻입니다.

이 테스트는 호출하여 실행할 수 있습니다.

```python
from hypothesis import given, strategies as st

@given(st.integers())
def test_is_integer(n):
    print(f"called with {n}")
    assert isinstance(n, int)

test_is_integer()
```

`n`에 아무것도 전달하지 않는다는 점에 유의하세요. 그 값을 생성하는 일은 Hypothesis가 처리합니다. 결과 출력은 다음과 같습니다.

```text
called with 0
called with -18588
called with -672780074
called with 32616
...
```

## 정렬 알고리즘 테스트하기

간단한 선택 정렬을 구현했다고 해 봅시다.

```python
# contents of example.py
from hypothesis import given, strategies as st

def selection_sort(lst):
    result = []
    while lst:
        smallest = min(lst)
        result.append(smallest)
        lst.remove(smallest)
    return result
```

그리고 이것이 올바른지 확인하고 싶다고 해 봅시다. [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers") 전략과 [`lists()`](../reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists") 전략을 결합해 다음 테스트를 작성할 수 있습니다.

```python
...

@given(st.lists(st.integers()))
def test_sort_correct(lst):
    print(f"called with {lst}")
    assert selection_sort(lst.copy()) == sorted(lst)

test_sort_correct()
```

`test_sort_correct`를 실행하면 Hypothesis는 `lists(integers())` 전략을 사용해 무작위 정수 리스트를 생성합니다. Hypothesis가 어떤 종류의 리스트를 생성하는지 알아보려면 (그리고 이 테스트가 통과한다는 것을 직접 확인하려면) `python example.py`를 자유롭게 실행해 보세요.

### 테스트에 부동소수점 수 추가하기

이 테스트는 좋은 출발점입니다. 하지만 `selection_sort`는 부동소수점 수가 있는 리스트도 정렬할 수 있어야 합니다. 정수나 부동소수점 수의 리스트를 생성하고 싶다면 전략을 바꿀 수 있습니다.

```python
# changes to example.py
@given(st.lists(st.integers() | st.floats()))
def test_sort_correct(lst):
    pass
```

파이프 연산자 `|`는 두 전략을 받아, 둘 중 어느 전략에서든 값을 생성하는 새로운 전략을 반환합니다. 따라서 `integers() | floats()` 전략은 정수나 부동소수점 수를 생성할 수 있습니다.

참고

`strategy1 | strategy2`는 [`st.one_of(strategy1, strategy2)`](../reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")와 동등합니다.

### [`floats()`](../reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")가 `nan`을 생성하지 않게 하기

정수 리스트를 사용했을 때는 `test_sort_correct`가 통과했지만, 부동소수점 수를 추가한 지금은 실제로 실패합니다! `python example.py`를 실행하면 Hypothesis가 `test_sort_correct`의 반례를 보고하는 것을 아마 보게 될 것입니다(결국 무작위 테스트이므로 항상 그렇지는 않습니다). 제 경우 그 반례는 `[1.0, nan, 0]`입니다. 여러분의 결과는 다를 수 있습니다.

문제는 `nan`이 있을 때의 정렬이 잘 정의되지 않는다는 것입니다. 따라서 테스트할 때 이를 생성하지 않기로 결정할 수 있습니다. `floats(allow_nan=False)`를 전달하면 Hypothesis에 `nan`을 생성하지 말라고 알려 줄 수 있습니다.

```python
# changes to example.py
@given(st.lists(st.integers() | st.floats(allow_nan=False)))
def test_sort_correct(lst):
    pass
```

이제 이 테스트는 문제없이 통과합니다.

참고

[`.example()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example") 메서드를 사용하면 전략이 어떤 종류의 것을 생성하는지 알아볼 수 있습니다.

```pycon
>>> st.lists(st.integers() | st.floats(allow_nan=False)).example()
[-5.969063e-08, 15283673678, 18717, -inf]
```

[`.example()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.example "hypothesis.strategies.SearchStrategy.example")은 대화형으로만(즉 [REPL](../../python/glossary.md#term-REPL "(in Python v3.15)")에서) 사용하기 위한 것이라는 점에 유의하세요. 테스트 안에서 사용하기 위한 것이 아닙니다.

## 인수가 여러 개인 테스트

테스트에 여러 인수를 전달하고 싶다면 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 여러 전략을 전달하면 됩니다.

```python
from hypothesis import given, strategies as st

@given(st.integers(), st.lists(st.floats()))
def test_multiple_arguments(n, lst):
    assert isinstance(n, int)
    assert isinstance(lst, list)
    for f in lst:
        assert isinstance(f, float)
```

### 키워드 인수

키워드 인수를 사용해 전략을 전달할 수도 있습니다.

```python
@given(lst=st.lists(st.floats()), n=st.integers())  #  <-- changed
def test_multiple_arguments(n, lst):
    pass
```

[`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 나오는 매개변수의 순서를 바꾸었지만, 키워드 인수를 사용해 어느 매개변수에 전달할지 명시적으로 알려 주었으므로 테스트의 의미는 바뀌지 않았다는 점에 유의하세요.

일반적으로 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")에 전달한 위치 인수와 키워드 인수는 테스트 인수로 전달된다고 생각할 수 있습니다.

참고

한 가지 예외는 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")이 위치 인수와 키워드 인수를 섞는 것을 지원하지 않는다는 점입니다. 인수를 처리하는 방법에 관한 자세한 내용은 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given") 문서를 참고하세요.

## Hypothesis 테스트 실행하기

Hypothesis 테스트를 실행하는 방법은 몇 가지가 있습니다.

- 앞에서 보았듯이 `test_is_integer()`처럼 명시적으로 호출합니다. Hypothesis 테스트는 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given")이 함수 인수의 값을 생성하고 전달하는 일을 처리한다는 점을 제외하면 일반 함수일 뿐입니다.
- [pytest](https://pypi.org/project/pytest/) 같은 테스트 러너가 찾아 실행하게 합니다(함수 이름이 `test_`로 시작해야 합니다).

구체적으로, Hypothesis 테스트를 실행하면 Hypothesis는 다음을 수행합니다.

- 무작위 입력 100개를 생성하고,
- 각 입력에 대해 함수의 본문을 실행하고,
- 발생한 예외를 보고합니다.

참고

예제의 수는 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 설정으로 제어할 수 있습니다. 기본값은 100입니다.

## Hypothesis와 속성 기반 테스트를 사용할 때

속성 기반 테스트는 단위 테스트에 대한 강력한 *추가 수단*입니다. 항상 대체재가 되는 것은 아닙니다.

코드에서 테스트할 속성을 떠올리기 어렵다면 다음을 시도해 보기를 권합니다.

- 왕복(round-trip) 속성을 찾습니다. 인코딩/디코딩, 직렬화/역직렬화 등이 있습니다. 이런 속성 기반 테스트는 강력하면서도 작성하기 쉬운 경향이 있습니다.
- 기존 테스트에서 `@pytest.mark.parametrize`를 찾습니다. 이는 때때로 매개변수화를 전략으로 대체할 수 있다는 좋은 힌트입니다. 예를 들어 `@pytest.mark.parametrize("n", range(0, 100))`은 `@given(st.integers(0, 100 - 1))`로 대체할 수 있습니다.
- Hypothesis의 (올바른 형태의) 무작위 입력으로 그냥 코드를 호출해 보세요! 이것만으로 비정상 종료를 얼마나 자주 찾는지 놀랄 수도 있습니다. 많은 내부 코드에 대한 진입점 인터페이스가 하나뿐인 프로젝트에서 특히 가치가 있습니다.

속성의 다른 예로는 다음이 있습니다.

- 최적화된 구현은 더 느리지만 명백히 올바른 구현과 동등합니다.
- 금융 시스템의 일련의 거래는 항상 “균형이 맞습니다”. 돈은 절대 사라지지 않습니다.
- `n`차 다항식의 도함수는 `n - 1`차입니다.
- 타입 검사기, 린터, 포매터, 컴파일러는 문법적으로 유효한 코드에 대해 호출했을 때 비정상 종료하지 않습니다.
- [그 밖의 예](https://fsharpforfunandprofit.com/posts/property-based-testing-2/).
