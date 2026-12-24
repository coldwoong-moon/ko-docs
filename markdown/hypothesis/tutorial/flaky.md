<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/flaky.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 불안정한 실패

테스트가 실패해서 다시 실행했더니 마법처럼 통과한 적이 있나요? 그것이 *불안정한 테스트(flaky test)*입니다. 불안정한 테스트는 다시 호출했을 때 다르게 동작할 수 있는 테스트입니다. 결정적이지 않은 테스트라고 생각할 수 있습니다.

어떤 테스트든 불안정할 수 있지만, Hypothesis는 테스트를 여러 번 실행하므로 Hypothesis 테스트는 불안정한 동작을 드러낼 가능성이 특히 큽니다.

Hypothesis는 테스트가 완전히 결정적일 것을 요구하지 않는다는 점에 유의하세요. [`@composite`](../reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")의 `draw` 같은 Hypothesis API 호출의 순서와 테스트의 결과(통과 또는 실패)만 결정적이면 됩니다. 즉 Hypothesis가 볼 수 있는 것에 영향을 주지 않는 한, 테스트에서 난수, 스레드, 비결정성을 사용할 수 있습니다.

## 불안정성은 왜 나쁜가요?

Hypothesis는 불안정성을 감지하면 예외를 발생시킵니다. 단순한 경고에 비하면 지나쳐 보일 수 있습니다. 하지만 불안정성을 치명적인 오류로 간주할 만한 충분한 이유가 있습니다.

- Hypothesis는 데이터베이스가 동작하기 위해 결정적 동작에 의존합니다.
- Hypothesis가 보고한 실패하는 입력이 불안정하게만 재현되면, 불안정성은 실패를 디버깅하기 훨씬 어렵게 만듭니다.
- 불안정성은 Hypothesis가 테스트의 동작 공간을 효과적으로 탐색하는 것을 어렵거나 불가능하게 만듭니다.

## 불안정성의 흔한 원인

다음은 불안정성을 만날 수 있는 몇 가지 이유를 간단히 나열한 것으로, 전부는 아닙니다.

- 전역 상태에 기반한 결정.
- 입력 간의 명시적인 의존성.
- 입력 사이에 초기화되지 않는 파일 시스템이나 데이터베이스 상태에 의존하는 테스트.
- 관리되지 않는 난수의 원천. 여기에는 표준 PRNG([`register_random()`](../reference/strategies.md#hypothesis.register_random "hypothesis.register_random")도 참고)뿐 아니라 스레드 스케줄링, 네트워크 타이밍 등도 포함됩니다.

참고

테스트가 전역 상태에 의존한다면 그 상태를 [`shared()`](../reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared")로 대체하는 것을 고려하세요. 이는 개념적으로 전역인 상태를 Hypothesis가 제어하고 볼 수 있도록 테스트를 리팩터링하는 흔한 방법입니다.

## 불안정성의 종류

Hypothesis는 테스트가 불안정하다고 감지하면 두 가지 [`Flaky`](../reference/api.md#hypothesis.errors.Flaky "hypothesis.errors.Flaky") 예외 중 하나를 발생시킵니다.

### 불안정한 실패

가장 흔한 형태의 불안정성은, Hypothesis가 실패를 찾았지만 그 입력을 재현해도 실패가 재현되지 않는 것입니다. 예를 들어 다음은 처음 호출될 때만 실패하는 인위적인 테스트입니다.

```python
called = False

@given(st.integers())
def test_fails_flakily(n):
    global called
    if not called:
        called = True
        assert False
```

Hypothesis가 처음 입력을 생성하면 이 테스트는 실패합니다. 하지만 Hypothesis가 같은 입력을 생성해 그 실패를 재현하려고 하면 테스트는 성공합니다. 이 테스트는 불안정합니다.

따라서 `test_fails_flakily()`를 실행하면 [`FlakyFailure`](../reference/api.md#hypothesis.errors.FlakyFailure "hypothesis.errors.FlakyFailure")가 발생합니다. [`FlakyFailure`](../reference/api.md#hypothesis.errors.FlakyFailure "hypothesis.errors.FlakyFailure")는 원래의 실패를 하위 예외로 담고 있는 `ExceptionGroup`입니다.

```text
+ Exception Group Traceback (most recent call last):
| hypothesis.errors.FlakyFailure: Hypothesis test_fails_flakily(n=0) produces unreliable results: Failed on the first call but did not on a subsequent one (1 sub-exception)
| Failing test case: test_fails_flakily(
|     n=0,
| )
| Failed to reproduce exception. Expected:
| Traceback (most recent call last):
|   File "/Users/tybug/Desktop/sandbox2.py", line 13, in test_fails_flakily
|     assert False
|            ^^^^^
| AssertionError
+-+---------------- 1 ----------------
  | ...
  | Traceback (most recent call last):
  |   File "/Users/tybug/Desktop/sandbox2.py", line 13, in test_fails_flakily
  |     assert False
  |            ^^^^^
  | AssertionError
  +------------------------------------
```

[`FlakyFailure`](../reference/api.md#hypothesis.errors.FlakyFailure "hypothesis.errors.FlakyFailure")가 발생할 때의 해결책은 테스트가 외부 상태에 의존하지 않도록 리팩터링하는 것입니다. 이 경우 외부 상태는 변수 `called`입니다.

### 불안정한 전략 정의

이전에 본 입력을 재현하면 각 전략은 (역시 Hypothesis가 보기에) ‘같은 일을 해야’ 합니다. 그렇게 하지 못하는 것은 더 미묘하지만 똑같이 심각한 형태의 불안정성으로, 최소 실패 입력으로 축소할 수 없게 하고, 심지어 이후 실행에서 실패를 안정적으로 보고할 수도 없게 합니다.

이런 일이 쉽게 일어나는 한 가지 경우는 전략이 외부 상태에 의존할 때입니다. 예를 들어 다음 전략은 이전의 모든 [테스트 케이스](../glossary.md#term-test-case)에서 본 것을 포함해 이전에 생성된 정수를 걸러 냅니다.

```python
seen = set()

@st.composite
def unique_ints(draw):
    while (n := draw(st.integers())) in seen:
        pass
    seen.add(n)
    return n

@given(unique_ints(), unique_ints())
def test_ints(x, y): ...
```

`seen`을 사용함으로써 이 테스트는 외부 상태에 의존하고 있습니다! [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 `0`을 생성하는 첫 번째 테스트 케이스에서 `unique_ints`는 정수를 하나만 뽑습니다. 하지만 다음 테스트 케이스에서 [`integers()`](../reference/strategies.md#hypothesis.strategies.integers "hypothesis.strategies.integers")가 `0`을 생성하면, `0`이 이미 `seen`에 있으므로 `unique_ints`는 정수를 두 개 뽑아야 합니다. 이는 데이터 생성이 결정적이지 않다는 뜻입니다.

따라서 `test_ints()`를 실행하면 [`FlakyStrategyDefinition`](../reference/api.md#hypothesis.errors.FlakyStrategyDefinition "hypothesis.errors.FlakyStrategyDefinition")이 발생합니다. 해결책은 전략이 외부 상태에 의존하지 않도록 리팩터링하는 것입니다. 이를 위한 한 가지 방법은 [`shared()`](../reference/strategies.md#hypothesis.strategies.shared "hypothesis.strategies.shared")를 사용하는 것입니다.

```python
@st.composite
def unique_ints(draw):
    seen_this_test = draw(st.shared(st.builds(set), key="seen_ints"))
    while (n := draw(st.integers())) in seen_this_test:
        pass
    seen_this_test.add(n)
    return n
```
