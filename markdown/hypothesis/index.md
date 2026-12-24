<!-- 원문: https://hypothesis.readthedocs.io/en/latest/index.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis에 오신 것을 환영합니다!

Hypothesis는 Python용 속성 기반 테스트 라이브러리입니다. Hypothesis를 사용하면 기술한 범위의 모든 입력에 대해 통과해야 하는 테스트를 작성하고, 그 가운데 어떤 입력을 확인할지는 Hypothesis가 무작위로 선택하게 합니다. 여기에는 미처 생각하지 못한 경계 사례도 포함됩니다. 예를 들면 다음과 같습니다.

```python
from hypothesis import given, strategies as st

@given(st.lists(st.integers() | st.floats()))
def test_sort_correctness_using_properties(lst):
    result = my_sort(lst)
    assert set(lst) == set(result)
    assert all(a <= b for a, b in zip(result, result[1:]))
```

[튜토리얼](tutorial/index.md)부터 시작하거나, 더 압축된 [빠른 시작](quickstart.md)을 읽어 보세요.

## [튜토리얼](tutorial/index.md)

Hypothesis를 소개합니다.

새로운 사용자는 여기에서 시작하거나, 더 압축된 [빠른 시작](quickstart.md)부터 읽으세요.

## [사용법 안내](how-to/index.md)

특정 상황에서 Hypothesis를 적용하기 위한 실용적인 안내입니다.

## [설명](explanation/index.md)

Hypothesis를 더 깊이 이해하는 데 초점을 맞춘 해설입니다.

## [API 레퍼런스](reference/index.md)

기술적인 API 레퍼런스입니다.
