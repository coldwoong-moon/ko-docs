<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/behavior.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 사용자 정의 커버리지 이벤트

HypoFuzz는 모든 입력에서 코드의 분기 커버리지를 수집합니다. 하지만 실행된 분기의 집합만으로는 포착되지 않는 코드의 동작도 많습니다.

그래서 [`hypothesis.event()`](../reference/api.md#hypothesis.event "hypothesis.event") 함수를 “가상” 분기로 취급합니다. 제어 흐름 그래프의 일부는 아니지만, 새로운 이벤트를 만들어 내는 입력을 새로운 분기를 실행하는 입력과 똑같이 취급합니다.

이를 활용해 [`hypothesis.event()`](../reference/api.md#hypothesis.event "hypothesis.event")로 HypoFuzz를 코드의 흥미로운 부분으로 이끌 수 있습니다. 동작의 범주나 경계 조건 등이 여기에 포함될 수 있으며, 특히 코드의 분기로 이미 표현되어 있지 않은 것들이 그렇습니다. HypoFuzz는 이런 영역에 퍼징을 집중합니다. (덤으로 Hypothesis를 실행할 때 이벤트에 관한 [요약 통계](../reference/integrations.md#statistics)도 얻을 수 있습니다!)

예를 들어 URL 파서를 테스트한다면 도메인이 여러 개인 문자열을 특히 흥미로운 경우로 볼 수 있습니다. 이때 [`hypothesis.event()`](../reference/api.md#hypothesis.event "hypothesis.event")로 HypoFuzz에 가상 분기를 줄 수 있습니다.

```python
from hypothesis import event, given, strategies as st

@given(st.urls())
def test_parse_url(url: str):
    if len(url.split(".")) > 2:
        event("multiple_domains")

    parse_url(url)
```

(다만 `parse_url`에 이미 도메인이 여러 개인 경우를 위한 분기가 있다면, 이런 가상 분기를 추가해도 도움이 되지 않을 것입니다.)

마지막으로, [이 블로그 글](https://blog.foretellix.com/2016/12/23/verification-coverage-and-maximization-the-big-picture/)은 이러한 커버리지 주도 검증 작업 흐름을 잘 개괄합니다.
