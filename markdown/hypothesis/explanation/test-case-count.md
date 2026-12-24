<!-- 원문: https://hypothesis.readthedocs.io/en/latest/explanation/test-case-count.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis는 테스트를 몇 번 실행하나요?

이 질문은 생각보다 까다롭습니다. 짧게 답하면 “정확히 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")번”이며, 다음과 같은 예외가 있습니다.

- Hypothesis가 탐색 공간을 일찍 다 소진하면 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")번보다 적게 실행합니다.
- 다음 가운데 하나의 이유로 Hypothesis가 일부 [테스트 케이스](../glossary.md#term-test-case)를 다시 시도하면 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")번보다 많이 실행합니다.

  - [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")이나 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 조건을 만족하지 못한 경우
  - 너무 커서 생성을 계속할 수 없는 경우
- Hypothesis가 [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)를 찾으면 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")번보다 적게 또는 많이 실행합니다.

자세한 내용은 계속 읽어 보세요.

## 탐색 공간 소진

시도할 테스트 케이스가 더 남아 있지 않음을 감지하면 Hypothesis는 [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")에 도달하기 전에 테스트 케이스 생성을 멈출 수 있습니다. 예를 들면 다음과 같습니다.

```python
from hypothesis import given, strategies as st

calls = 0

@given(st.integers(0, 19))
def test_function(n):
    global calls
    calls += 1

test_function()
assert calls == 20
```

시도할 고유한 정수가 20개뿐이므로, 이 코드는 `test_function`을 100번이 아니라 20번 실행합니다.

Hypothesis의 탐색 공간 추적은 훌륭하지만 완벽하지는 않습니다. 추구해야 할 목표라기보다는 덤으로 여깁니다.

## [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")과 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")

테스트 케이스가 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")이나 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 조건을 만족하지 못하면 Hypothesis는 그 테스트 케이스의 생성을 다시 시도하며, [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 한도에 포함해 세지 않습니다. 예를 들어 다음 코드는

```python
from hypothesis import assume, given, strategies as st

@given(st.integers())
def test_function(n):
    assume(n % 2 == 0)
```

대략 200번 실행됩니다. 테스트 케이스의 절반이 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")에서 버려지기 때문입니다.

[`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")이 실패하면 테스트 케이스 전체를 즉시 다시 시도하지만, [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter") 조건은 Hypothesis가 같은 테스트 케이스 안에서 여러 번 시도하여 만족시키려 합니다. 따라서 같은 조건이라면 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")보다 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")로 표현하는 편이 더 효율적입니다.

또한 코드에서 [`assume()`](../reference/api.md#hypothesis.assume "hypothesis.assume")이나 [`.filter()`](../reference/strategies.md#hypothesis.strategies.SearchStrategy.filter "hypothesis.strategies.SearchStrategy.filter")를 명시적으로 사용하지 않더라도 내장 전략이 이를 사용해 재시도를 일으킬 수 있습니다. 가능하면 기각 표집(rejection sampling)에 의존하지 않고 조건을 직접 만족시키려 하므로, 이런 일은 비교적 드뭅니다.

## 너무 큰 테스트 케이스

성능을 위해 Hypothesis는 하나의 테스트 케이스를 생성하는 데 필요한 선택의 횟수에 내부 한도를 둡니다. 테스트 케이스가 이 한도를 넘으면 생성을 다시 시도하며, [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 한도에 포함해 세지 않습니다. (그리고 이렇게 큰 테스트 케이스가 너무 많이 나오면, [`settings.suppress_health_check`](../reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")로 억제하지 않는 한 [`HealthCheck.data_too_large`](../reference/api.md#hypothesis.HealthCheck.data_too_large "hypothesis.HealthCheck.data_too_large")를 발생시킵니다.)

이 크기 한도의 구체적인 값은 문서화하지 않은 구현 세부 사항입니다. 대다수의 Hypothesis 테스트는 이 한도 근처에도 가지 않습니다.

## 실패하는 테스트 케이스

Hypothesis가 실패하는 테스트 케이스를 찾으면 생성을 일찍 멈추고, [`Phase.shrink`](../reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink") 단계와 [`Phase.explain`](../reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain") 단계에서 테스트 함수를 추가로 호출할 수 있습니다. 때로는 처음 찾은 실패하는 테스트 케이스가 이미 더할 나위 없이 단순하다고 판단하는데, 이때 [`Phase.shrink`](../reference/api.md#hypothesis.Phase.shrink "hypothesis.Phase.shrink")는 테스트를 추가로 실행하지 않습니다(하지만 [`Phase.explain`](../reference/api.md#hypothesis.Phase.explain "hypothesis.Phase.explain")은 실행할 수 있습니다).

축소 단계와 설명 단계에서 테스트를 실행하는지와 관계없이, Hypothesis는 불안정한지 확인하기 위해 최소 실패 테스트 케이스를 언제나 한 번 더 실행합니다. 예를 들어 다음의 단순한 테스트는 [`Phase.generate`](../reference/api.md#hypothesis.Phase.generate "hypothesis.Phase.generate") 단계만 사용하는데도 `n=0`으로 *두 번* 실행됩니다.

```python
from hypothesis import Phase, given, settings, strategies as st

@given(st.integers())
@settings(phases=[Phase.generate])
def test_function(n):
    print(f"called with {n}")
    assert n != 0

test_function()
```

첫 번째 실행에서 `n=0`으로 최초의 실패를 찾고, 두 번째 실행에서 `n=0`을 재생해 그 실패가 불안정하지 않은지 확인합니다.
