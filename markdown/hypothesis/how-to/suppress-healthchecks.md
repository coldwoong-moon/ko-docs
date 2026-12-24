<!-- 원문: https://hypothesis.readthedocs.io/en/latest/how-to/suppress-healthchecks.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 모든 곳에서 헬스 체크 억제하기

Hypothesis는 테스트가 기대보다 덜 효과적이거나, 기대보다 느리거나, 효과적인 [테스트 케이스](../glossary.md#term-test-case)를 생성하기 어렵거나, 그 밖에 성능이 조용히 떨어졌음을 알리기 위해 때때로 [`HealthCheck`](../reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")를 발생시킵니다.

[`HealthCheck`](../reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")는 문제를 미리 찾는 데 유용하지만, 특정 종류의 문제에는 신경 쓰지 않을 수도 있습니다. 어떤 [`HealthCheck`](../reference/api.md#hypothesis.HealthCheck "hypothesis.HealthCheck")를 모든 곳에서 비활성화하려면 [`register_profile()`](../reference/api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile")과 [`load_profile()`](../reference/api.md#hypothesis.settings.load_profile "hypothesis.settings.load_profile")로 설정 프로필을 등록하고 로드하면 됩니다. 테스트를 실행하기 전에 로드되는 아무 파일에나(pytest를 사용한다면 `conftest.py`에) 다음 코드를 넣으세요.

```python
from hypothesis import HealthCheck, settings

settings.register_profile(
    "my_profile", suppress_health_check=[HealthCheck.filter_too_much]
)
settings.load_profile("my_profile")
```

이 프로필은 모든 테스트에서 [`HealthCheck.filter_too_much`](../reference/api.md#hypothesis.HealthCheck.filter_too_much "hypothesis.HealthCheck.filter_too_much") 헬스 체크를 억제합니다. 예외는 테스트에 `suppress_health_check`를 다른 값으로 명시적으로 설정하는 [`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings")가 있는 경우입니다. 이때는 로컬 설정 값이 프로필 값을 재정의합니다.

## 모든 헬스 체크를 억제하고 싶습니다!

경고

한꺼번에 억제하기보다는 헬스 체크를 마주칠 때마다 억제할 것을 강력히 권장합니다. [`HealthCheck.function_scoped_fixture`](../reference/api.md#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")나 [`HealthCheck.differing_executors`](../reference/api.md#hypothesis.HealthCheck.differing_executors "hypothesis.HealthCheck.differing_executors")처럼 몇 시간의 디버깅을 아껴 줄 수 있는 미묘한 상호작용을 확인하는 헬스 체크도 있습니다.

예를 들어 대화형 프로토타이핑을 빠르게 하려는 등의 이유로 정말로 *모든* 헬스 체크를 억제하고 싶다면 다음과 같이 할 수 있습니다.

```python
from hypothesis import HealthCheck, settings

settings.register_profile("my_profile", suppress_health_check=list(HealthCheck))
settings.load_profile("my_profile")
```
