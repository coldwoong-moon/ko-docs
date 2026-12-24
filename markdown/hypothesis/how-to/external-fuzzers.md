<!-- 원문: https://hypothesis.readthedocs.io/en/latest/how-to/external-fuzzers.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 외부 퍼저와 함께 Hypothesis 사용하기

이미 있는 Hypothesis 테스트를 퍼징하고 싶거나 순수 Python 코드를 대상으로 한다면 외부 퍼저는 전혀 필요하지 않습니다. [HypoFuzz](../hypofuzz/index.md)는 Hypothesis의 일부이며, 하네스를 작성하지 않아도 전체 테스트 스위트에 커버리지 기반 퍼징을 실행합니다.

```shell
pip install "hypothesis[fuzz]"
hypothesis fuzz
```

시작하려면 [HypoFuzz 빠른 시작](../hypofuzz/quickstart.md)을 참고하세요.

이 안내의 나머지 부분은 그 밖의 경우, 즉 [python-afl](https://github.com/jwilk/python-afl)이나 Google의 [atheris](https://pypi.org/project/atheris/) 같은 전통적인 퍼저를 코드에 적용하려는 경우를 다룹니다. 보통 네이티브 C 확장을 커버리지 기반으로 탐색하기 위해서입니다. 다만 관련 도구는 속성 기반 테스트 라이브러리보다 훨씬 덜 성숙한 경우가 많으므로, Hypothesis 전략으로 입력 데이터를 기술하고 세계 최고 수준의 축소 기능과 [관측 가능성](../reference/integrations.md#observability) 도구로 결과를 다루는 것이 좋을 수 있습니다.

## 퍼즈 하네스 작성하기

이런 작업 흐름을 지원하기 위해 Hypothesis는 [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input") 메서드를 제공합니다. [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 바이트열을 받아 [테스트 케이스](../glossary.md#term-test-case)로 파싱하고 해당 테스트를 한 번 실행합니다. 따라서 퍼저가 [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")을 가리키게 하면 각 Hypothesis 테스트를 전통적인 퍼징 대상으로 다룰 수 있습니다.

예를 들면 다음과 같습니다.

```python
from hypothesis import given, strategies as st

@given(st.integers())
def test_ints(n):
    pass

# this parses the bytestring into a test case using st.integers(),
# and then executes `test_ints` once.
test_ints.hypothesis.fuzz_one_input(b"\x00" * 50)
```

[`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 표준 테스트 수명 주기를 우회합니다. 표준 테스트 실행에서는 각 [`Phase`](../reference/api.md#hypothesis.Phase "hypothesis.Phase") 사이를 이동하는 등 테스트의 수명 주기를 Hypothesis가 관리합니다. 반면 [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")은 이 수명 주기와 무관하게 테스트 케이스 하나를 실행합니다.

[`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings") 같은 Hypothesis의 다른 기능과 어떻게 상호작용하는지는 [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input") 문서를 참고하세요.

## 실전 예제: Atheris 사용하기

다음은 ([libFuzzer](https://llvm.org/docs/LibFuzzer.html) 위에 만들어진) 커버리지 기반 퍼저 [Atheris](https://github.com/google/atheris)와 함께 [`fuzz_one_input()`](../reference/api.md#hypothesis.core.HypothesisHandle.fuzz_one_input "hypothesis.core.HypothesisHandle.fuzz_one_input")을 사용하는 예제입니다.

```python
import json
import sys

import atheris

from hypothesis import given, strategies as st

@given(
    st.recursive(
        st.none() | st.booleans() | st.integers() | st.floats() | st.text(),
        lambda j: st.lists(j) | st.dictionaries(st.text(), j),
    )
)
def test_json_dumps_valid_json(value):
    json.dumps(value)

atheris.Setup(sys.argv, test_json_dumps_valid_json.hypothesis.fuzz_one_input)
atheris.Fuzz()
```

Atheris의 `FuzzDataProvider` 인터페이스만으로 유효한 JSON 객체를 생성하기는 훨씬 더 어려울 것입니다.

Atheris에 커버리지 계측을 추가하려면 `atheris.instrument_all`이나 `atheris.instrument_imports`도 사용할 수 있습니다. 자세한 내용은 [Atheris](https://github.com/google/atheris) 문서를 참고하세요.
