<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/settings.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 테스트 설정 구성하기

이 페이지에서는 단일 Hypothesis 테스트나 전체 테스트 스위트의 동작을 구성하는 방법을 설명합니다.

## 단일 테스트 구성하기

Hypothesis에서는 [`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings") 데코레이터를 사용해 테스트의 기본 동작을 구성할 수 있습니다. 설정을 사용하면 Hypothesis가 생성하는 [테스트 케이스](../glossary.md#term-test-case)의 수, Hypothesis가 [실패하는 테스트 케이스](../glossary.md#term-failing-test-case)를 재현하는 방법, 테스트의 상세 출력 수준 등을 구성할 수 있습니다.

단일 테스트에 [`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings")를 사용하는 방법은 다음과 같습니다.

```python
from hypothesis import given, settings, strategies as st

@given(st.integers())
@settings(max_examples=200)
def runs_200_times_instead_of_100(n):
    pass
```

[`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings")는 [`@given`](../reference/api.md#hypothesis.given "hypothesis.given") 앞이나 뒤 어디에든 둘 수 있습니다. 둘은 동등합니다.

### 테스트 케이스 수 변경하기

실행 비용이 매우 크거나 매우 작은 테스트가 있다면, [`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples") 설정으로 Hypothesis가 생성하는 테스트 케이스(입력)의 수를 변경할 수 있습니다.

```python
from hypothesis import given, settings, strategies as st

@given(st.integers())
@settings(max_examples=5)
def test(n):
    print("prints five times")
```

기본적으로 Hypothesis는 테스트 케이스 100개를 생성한 뒤 멈춥니다.

참고

[`max_examples`](../reference/api.md#hypothesis.settings.max_examples "hypothesis.settings.max_examples")가 Hypothesis의 다른 부분과 어떻게 상호작용하는지에 관한 자세한 내용은 [Hypothesis는 테스트를 몇 번 실행하나요?](../explanation/test-case-count.md)를 참고하세요.

### 그 밖의 설정 옵션

다음은 비교적 흔히 사용되는 설정 값입니다.

- [`settings.phases`](../reference/api.md#hypothesis.settings.phases "hypothesis.settings.phases")는 데이터베이스에서 재현하기나 새로운 입력 생성하기처럼 Hypothesis의 어떤 단계를 실행할지 제어합니다.
- [`settings.database`](../reference/api.md#hypothesis.settings.database "hypothesis.settings.database")는 Hypothesis가 실패하는 테스트 케이스를 재현할지와 그 방법을 제어합니다.
- [`settings.verbosity`](../reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity")는 디버깅 정보를 출력할 수 있습니다.
- [`settings.derandomize`](../reference/api.md#hypothesis.settings.derandomize "hypothesis.settings.derandomize")는 Hypothesis를 결정적으로 만듭니다. ([Two kinds of testing](https://blog.nelhage.com/post/two-kinds-of-testing/)에서 언제, 왜 그렇게 하고 싶을 수 있는지 설명합니다.)

참고

가능한 설정의 전체 목록은 [`settings`](../reference/api.md#hypothesis.settings "hypothesis.settings") 레퍼런스를 참고하세요.

## 테스트 스위트 전체의 설정 변경하기

[`@settings`](../reference/api.md#hypothesis.settings "hypothesis.settings")로 개별 테스트 함수를 구성하는 것 외에, 설정 프로필을 사용해 테스트 스위트 전체의 테스트 동작을 구성할 수 있습니다. 이는 더 적은 테스트 케이스를 실행하는 개발용 설정 프로필이나, 별도의 데이터베이스에 연결하는 CI용 설정 프로필을 만드는 데 유용할 수 있습니다.

설정 프로필을 만들려면 [`register_profile()`](../reference/api.md#hypothesis.settings.register_profile "hypothesis.settings.register_profile")을 사용하세요.

```python
from hypothesis import HealthCheck, settings

settings.register_profile("fast", max_examples=10)
```

이 코드는 테스트가 실행되기 전에 로드되는 어떤 파일에든 넣을 수 있습니다. 여기에는 테스트 디렉터리의 `__init__.py` 파일이나 테스트 파일 자체도 포함됩니다. pytest를 사용한다면 이 코드를 넣는 표준 위치는 `confest.py` 파일입니다(`__init__.py`나 테스트 파일도 동작합니다).

새 프로필을 등록해도 [`load_profile()`](../reference/api.md#hypothesis.settings.load_profile "hypothesis.settings.load_profile")로 로드하기 전에는 테스트에 영향을 주지 않는다는 점에 유의하세요.

```python
from hypothesis import HealthCheck, settings

settings.register_profile("fast", max_examples=10)

# any tests executed before loading this profile will still use the
# default active profile of 100 test cases.

settings.load_profile("fast")

# any tests executed after this point will use the active fast
# profile of 10 test cases.
```

만들 수 있는 설정 프로필의 수에는 제한이 없습니다. Hypothesis는 `"default"`라는 프로필을 만들며, 이 프로필이 기본적으로 활성화됩니다. 예를 들어 이전에 로드한 사용자 정의 프로필을 되돌리고 싶다면, 언제든지 `settings.load_profile("default")`를 사용해 명시적으로 활성화할 수도 있습니다.

### 환경 변수에서 프로필 로드하기

환경 변수를 사용해 설정 프로필을 로드하는 것은 환경에 따라 설정 프로필을 선택하는 유용한 방법입니다.

```pycon
>>> import os
>>> from hypothesis import settings, Verbosity
>>> settings.register_profile("long", max_examples=1000)
>>> settings.register_profile("fast", max_examples=10)
>>> settings.register_profile("debug", max_examples=10, verbosity=Verbosity.verbose)
>>> settings.load_profile(os.getenv("HYPOTHESIS_PROFILE", "default"))
```

pytest를 사용한다면 `--hypothesis-profile`로 활성 프로필을 쉽게 선택할 수도 있습니다.

```bash
$ pytest --hypothesis-profile fast
```

[Hypothesis pytest 플러그인](../reference/integrations.md#pytest-plugin)을 참고하세요.
