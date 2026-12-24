<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/collection.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 테스트 수집

HypoFuzz는 테스트를 워커에 할당해 퍼징을 시작하기 전에 어떤 테스트가 있는지 알아야 합니다. 이를 위해 테스트 수집 단계를 실행합니다.

## HypoFuzz가 테스트를 수집하는 방법

HypoFuzz는 [pytest](https://pypi.org/project/pytest/)로 테스트 함수를 수집합니다. `hypothesis fuzz -- ...` 뒤에 전달한 모든 인수는 수집할 때 pytest로 전달됩니다. 예를 들어 표준 pytest `-k` 선택자를 사용해 `hypothesis fuzz -- -k ...`처럼 실행할 테스트를 정할 수 있습니다. 자세한 내용은 pytest 문서의 [pytest:select-tests](https://docs.pytest.org/en/stable/how-to/usage.html#select-tests)와 [pytest:test discovery](https://docs.pytest.org/en/stable/explanation/goodpractices.html#test-discovery)를 참고하세요.

구체적으로, 소스 배치가 다음과 같고

```python
src/
    ...
tests/
    test_a.py
    test_b.py
```

평소에 `pytest`로 테스트를 실행한다면 다음과 같습니다.

- `hypothesis fuzz`는 모든 테스트를 퍼징합니다.
- `hypothesis fuzz -- tests/test_a.py`는 `test_a.py`의 테스트를 퍼징합니다.
- `hypothesis fuzz -- -k selector_string`은 `selector_string`과 일치하는 테스트를 퍼징합니다([pytest:select-tests](https://docs.pytest.org/en/stable/how-to/usage.html#select-tests) 참고).

참고

요약하면, `pytest ...`로 테스트를 실행하고 있다면 `hypothesis fuzz -- ...`로 그 테스트를 퍼징할 수 있습니다.

### 수집 중의 pytest 플러그인

`hypothesis fuzz`는 수집 중에 pytest 플러그인을 실행하지 않습니다. 평소의 pytest 명령에 ([pytest-xdist](https://pypi.org/project/pytest-xdist/) 등의) `pytest -n auto` 같은 플러그인 매개변수가 들어 있다면, 이를 `hypothesis fuzz`에 전달하지 마세요.

## HypoFuzz에서 테스트 건너뛰기

어떤 테스트를 일반 테스트 스위트에는 그대로 두면서 HypoFuzz에서만 건너뛰려면 [pytest:pytest.mark.skipif ref](https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-skipif-ref)와 [`in_hypofuzz_run()`](../reference/api.md#hypothesis.extra.hypofuzz.in_hypofuzz_run "hypothesis.extra.hypofuzz.in_hypofuzz_run")을 함께 사용하면 됩니다.

```python
import pytest

from hypothesis import given, strategies as st
from hypothesis.extra.hypofuzz import in_hypofuzz_run

@pytest.mark.skipif(in_hypofuzz_run())
@given(st.integers())
def test_will_not_be_fuzzed(n):
    pass
```

위의 조건을 반대로 하면 [`in_hypofuzz_run()`](../reference/api.md#hypothesis.extra.hypofuzz.in_hypofuzz_run "hypothesis.extra.hypofuzz.in_hypofuzz_run")으로 HypoFuzz에서*만* 실행할 테스트를 표시할 수도 있습니다.
