<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/builtin-strategies.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 내장 전략

이 페이지에서는 Hypothesis가 제공하는 전략 몇 가지를 보여 줍니다.

## Hypothesis가 제공하는 전략

다음은 Hypothesis가 제공하는 전략 가운데 알아 두면 유용한 것을 골라 놓은 목록입니다.

**[`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")**
  정수를 생성합니다.

**[`floats()`](../reference/strategies.md#hypothesis.strategies.floats "hypothesis.strategies.floats")**
  부동소수점 수를 생성합니다.

**[`booleans()`](../reference/strategies.md#hypothesis.strategies.booleans "hypothesis.strategies.booleans")**
  불리언을 생성합니다.

**[`text()`](../reference/strategies.md#hypothesis.strategies.text "hypothesis.strategies.text")**
  유니코드 문자열(즉 [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")의 인스턴스)을 생성합니다. `st.text(st.characters(codec="ascii"))`를 사용해 ASCII로 제한할 수 있습니다.

**[`lists()`](../reference/strategies.md#hypothesis.strategies.lists "hypothesis.strategies.lists")**
  전달받은 전략의 요소로 이루어진 리스트를 생성합니다. `st.lists(st.integers())`는 정수 리스트를 생성합니다.

**[`tuples()`](../reference/strategies.md#hypothesis.strategies.tuples "hypothesis.strategies.tuples")**
  고정된 길이의 튜플을 생성합니다. `st.tuples(st.integers(), st.floats())`는 첫 번째 요소가 정수이고 두 번째 요소가 부동소수점 수인, 요소가 두 개인 튜플을 생성합니다.

**[`one_of()`](../reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")**
  전달받은 전략 중 어느 것에서든 생성합니다. `st.one_of(st.integers(), st.floats())`는 정수나 부동소수점 수를 생성합니다. `st.integers() | st.floats()`처럼 `|`를 사용해 [`one_of()`](../reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of")를 만들 수도 있습니다.

**[`builds()`](../reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")**
  `st.builds(Person, name=st.text(), age=st.integers())`처럼 각 인수에 전략을 지정하여 클래스(또는 다른 콜러블)의 인스턴스를 생성합니다.

**[`just()`](../reference/strategies.md#hypothesis.strategies.just "hypothesis.strategies.just")**
  전달받은 값을 그대로 생성합니다. `st.just("a")`는 정확히 문자열 `"a"`를 생성합니다. 전략을 전달받기를 기대하는 곳에서 유용합니다. 예를 들어 `st.lists(st.integers() | st.just("a"))`는 요소가 정수이거나 문자열 `"a"`인 리스트를 생성합니다.

**[`sampled_from()`](../reference/strategies.md#hypothesis.strategies.sampled_from "hypothesis.strategies.sampled_from")**
  리스트에서 무작위 값을 생성합니다. `st.sampled_from(["a", 1])`은 `st.just("a") | st.just(1)`과 대략 동등합니다.

**[`none()`](../reference/strategies.md#hypothesis.strategies.none "hypothesis.strategies.none")**
  `None`을 생성합니다. `st.integers() | st.none()`처럼 선택적일 수 있는 매개변수에 유용합니다.

더 보기

Hypothesis가 제공하는 전략의 전체 목록은 [전략 API 레퍼런스](../reference/strategies.md)를 참고하세요.
