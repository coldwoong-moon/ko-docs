<!-- 원문: https://hypothesis.readthedocs.io/en/latest/how-to/detect-hypothesis-tests.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis 테스트 감지하기

테스트 함수가 Hypothesis로 정의되었는지 동적으로 판단하는 방법입니다.

## `is_hypothesis_test` 사용하기

가장 간단한 방법은 [`is_hypothesis_test()`](../reference/api.md#hypothesis.is_hypothesis_test "hypothesis.is_hypothesis_test")를 사용하는 것입니다.

```python
from hypothesis import is_hypothesis_test

@given(st.integers())
def f(n): ...

assert is_hypothesis_test(f)
```

상태 기반 테스트에서도 동작합니다.

```python
from hypothesis import is_hypothesis_test
from hypothesis.stateful import RuleBasedStateMachine

class MyStateMachine(RuleBasedStateMachine): ...

assert is_hypothesis_test(MyStateMachine.TestCase().runTest)
```

## pytest 사용하기

[pytest](https://pypi.org/project/pytest/)를 사용한다면 [Hypothesis pytest 플러그인](../reference/integrations.md#pytest-plugin)이 모든 Hypothesis 테스트에 `@pytest.mark.hypothesis` 마크를 자동으로 추가합니다. `node.get_closest_marker("hypothesis")`나 비슷한 메서드로 이 마크가 있는지 감지할 수 있습니다.
