<!-- 원문: https://hypothesis.readthedocs.io/en/latest/compatibility.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 호환성

Hypothesis는 호환되어야 할 만한 모든 것과 호환되도록 최선을 다합니다. 이 문서는 호환성 상태와 보장 사항을 설명합니다.

## Hypothesis 버전

수정 사항을 백포트하는 것보다 하위 호환성을 지키는 편이 낫습니다. 그래서 [유의적 버전 관리](development.md#release-policy)를 사용하며 Hypothesis의 최신 버전만 지원합니다.

문서화된 API는 메이저 버전이 올라갈 때를 제외하면 깨지지 않습니다. Hypothesis 문서에 언급된 모든 API는 잠정적(provisional)이라고 명시되지 않는 한 공개 API이며, 잠정적인 API는 마이너 릴리스에서 바뀔 수 있습니다. 문서화되지 않은 어트리뷰트, 모듈, 동작은 패치 릴리스에서도 호환되지 않게 바뀔 수 있습니다.

## 사용 중단

사용 중단된 기능은 최소 6개월 동안 [`HypothesisDeprecationWarning`](reference/api.md#hypothesis.errors.HypothesisDeprecationWarning "hypothesis.errors.HypothesisDeprecationWarning")을 내보낸 뒤 그다음 메이저 릴리스에서 제거됩니다.

다만 모든 경고에 이 유예 기간이 적용되는 것은 아닙니다. 때로는 경고를 추가해 유효성 검사를 강화하며, 이런 경고는 메이저 릴리스에서 곧바로 오류가 될 수 있습니다.

고유한 예외 타입과 경고 타입을 사용하므로, 오류가 정확히 어디에서 왔는지 확인하거나 Hypothesis의 경고만 오류로 바꿀 수 있습니다.

## Python 버전

Hypothesis는 CPython과 PyPy 3.11 이상, 즉 [아직 지원되는](https://devguide.python.org/versions/) 모든 Python 버전에서 지원되고 테스트됩니다. 32비트 CPython 빌드에서도 동작하지만 Windows에서만 테스트합니다.

Hypothesis는 지원하는 각 Python 버전의 최신 패치 릴리스만 공식적으로 지원합니다. 이전 패치 릴리스의 버그도 보고되면 고치지만, CI에서 테스트하지 않으며 아무것도 보장하지 않습니다.

## 운영 체제

이론적으로 Hypothesis는 Python이 동작하는 곳이면 어디서든 동작해야 합니다. 실제로는 macOS, Windows, Linux, [Emscripten](https://peps.python.org/pep-0776/)에서 동작이 확인되었으며 정기적으로 테스트합니다.

다른 운영 체제에서 Hypothesis를 실행하다가 문제가 생기면 버그 보고를 기꺼이 받겠습니다. 다만 문제를 명확히 짚어 주거나, 그 운영 체제를 실행할 수 없는 Hypothesis 메인테이너를 위한 재현 방법을 포함해 주어야 합니다. 재현할 수 없는 문제는 고치기 어렵습니다!

## 테스트 프레임워크

일반적으로 Hypothesis는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 반환하는 함수가 보통의 테스트 함수와 최대한 비슷하게 동작하도록 상당한 노력을 기울입니다. 따라서 대부분의 기능은 대부분의 테스트 프레임워크에서 무리 없이 동작합니다.

테스트 프레임워크의 메인테이너라면 [사용자 정의 함수 실행](reference/api.md#custom-function-execution) 지원에 관심이 있을 수 있습니다. 이를 이용하면 일부 Hypothesis 상호작용을 지원할 수 있습니다.

### pytest

Hypothesis와 [pytest](https://pypi.org/project/pytest/) 사이에서 주로 알아 두어야 할 상호작용은 픽스처입니다.

pytest 픽스처는 평소처럼 [`@given`](reference/api.md#hypothesis.given "hypothesis.given") 테스트에 자동으로 전달됩니다. [`@given`](reference/api.md#hypothesis.given "hypothesis.given")은 매개변수를 오른쪽부터 채우므로, 픽스처를 사용하는 테스트는 픽스처를 맨 앞에 두거나 키워드 인수를 써서 작성해야 합니다.

```python
@given(st.integers())
def test_use_fixture(myfixture, n):
    pass

@given(n=st.integers())
def test_use_fixture(n, myfixture):
    pass
```

그러나 함수 범위(function-scoped) 픽스처는 입력마다가 아니라 전체 테스트에 대해 한 번만 실행됩니다. 입력마다 상태를 설정하리라 기대하는 픽스처라면 이 동작이 의외일 수 있습니다. 이를 미리 경고하기 위해 ([`settings.suppress_health_check`](reference/api.md#hypothesis.settings.suppress_health_check "hypothesis.settings.suppress_health_check")로 억제하지 않는 한) [`HealthCheck.function_scoped_fixture`](reference/api.md#hypothesis.HealthCheck.function_scoped_fixture "hypothesis.HealthCheck.function_scoped_fixture")를 발생시킵니다.

[`@given`](reference/api.md#hypothesis.given "hypothesis.given")과 [pytest.mark.parametrize](https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-parametrize-ref)를 함께 쓰는 것은 완전히 지원됩니다. 이때도 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 매개변수를 오른쪽부터 채운다는 점을 기억하세요.

```python
@pytest.mark.parametrize("s", ["a", "b", "c"])
@given(st.integers())
def test_use_parametrize(s, n):
    assert isinstance(s, str)
    assert isinstance(n, int)
```

### unittest

[unittest](https://pypi.org/project/unittest/)는 Hypothesis와 별다른 설정 없이 함께 동작합니다.

[`unittest.mock.patch()`](../python/library/unittest.mock.md#unittest.mock.patch "(in Python v3.15)") 데코레이터는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")과 함께 동작하지만, 대신 테스트 안에서 컨텍스트 관리자로 사용할 것을 권장합니다. 그래야 목(mock)이 입력마다 만들어지고, Pytest 픽스처와 좋지 않게 상호작용하는 일을 피할 수 있습니다.

[`unittest.TestCase.subTest()`](../python/library/unittest.md#unittest.TestCase.subTest "(in Python v3.15)")는 Hypothesis에서 아무 일도 하지 않습니다. Hypothesis가 한 번에 수백 개의 입력을 생성하는 방식과 잘 어울리지 않기 때문입니다.

[`setUp()`](../python/library/unittest.md#unittest.TestCase.setUp "(in Python v3.15)")과 [`tearDown()`](../python/library/unittest.md#unittest.TestCase.tearDown "(in Python v3.15)")은 입력마다 한 번이 아니라 전체 테스트에 대해 한 번 실행됩니다. 따라서 여기서 만든 상태는 [`@given`](reference/api.md#hypothesis.given "hypothesis.given")이 생성한 모든 입력이 공유합니다. 입력마다 새로운 상태가 필요하면 테스트 본문 안에서 만들거나 `execute_example`을 사용하세요([사용자 정의 함수 실행](reference/api.md#custom-function-execution) 참고).

### Django

Django의 테스트 기능과 통합하려면 [Django](reference/api.md#hypothesis-django) 추가 기능을 사용해야 합니다. Django 테스트가 데이터베이스를 입력마다가 아니라 테스트마다 한 번 초기화하기 때문입니다.

[pytest-django](https://pypi.org/project/pytest-django/)는 아직 Hypothesis 호환성을 구현하지 않았습니다. 진행 상황은 이슈 [pytest-django#912](https://github.com/pytest-dev/pytest-django/issues/912)에서 확인할 수 있습니다.

### coverage.py

[coverage](https://pypi.org/project/coverage/)는 Hypothesis와 별다른 설정 없이 함께 동작합니다. Hypothesis 자체 테스트 스위트의 분기 커버리지는 100%입니다.

### HypoFuzz

[HypoFuzz](hypofuzz/index.md)는 Hypothesis의 일부이며, Hypothesis와 함께 릴리스되고 같은 버전을 사용합니다. `hypofuzz` [대체 백엔드](extensions.md#alternative-backends)도 참고하세요.

HypoFuzz는 [pytest](https://pypi.org/project/pytest/)로 테스트를 수집하고 실행하며, pytest와 [`unittest`](../python/library/unittest.md#module-unittest "(in Python v3.15)")의 거의 모든 기능과 호환됩니다. 다음은 예외로, 사용되는 일이 너무 적어 아직 구현하지 않은 것들입니다.

- Pytest의 [xunit 방식의 설정 및 해제 메서드](https://docs.pytest.org/en/stable/how-to/xunit_setup.html#xunitsetup): `setup_module`, `setup_class`, `setup_method`, `setup_function`과 이에 대응하는 `teardown_*` 함수들입니다. pytest와 마찬가지로 대신 픽스처를 사용할 것을 권장합니다.
- pytest가 지원하지 않는 모든 unittest 기능. 현재는 `subTest`와 `load_tests` 프로토콜뿐입니다.

이 가운데 중요한 것이 있다면 [이슈를 열어 주세요](https://github.com/HypothesisWorks/hypothesis/issues)!

[hypothesis fuzz](reference/integrations.md#hypothesis-cli-fuzz) 명령줄 인터페이스는 최소 3개월 전에 알리지 않고 호환되지 않는 변경을 하지 않습니다. 이 기간에 사용 중단된 옵션을 전달하면 경고가 나옵니다.

## 선택 패키지

`hypothesis.extra`에 있는 전략이 지원하는 선택 패키지의 버전은 해당 추가 기능의 문서에 나와 있습니다. 전반적인 목표는 업스트림에서 지원하는 모든 버전을 지원하는 것입니다.

## 스레드 안전성 정책

[version 6.136.9](https://hypothesis.readthedocs.io/en/latest/compatibility/changelog.html.html#v6-136-9)부터 Hypothesis는 스레드 안전합니다. 다음은 모두 완전히 지원되며 CI에서 정기적으로 테스트합니다.

- 여러 프로세스에서 테스트 실행하기
- 여러 스레드에서 서로 다른 테스트 실행하기
- 여러 스레드에서 같은 테스트 실행하기

여기서 버그를 발견하면 보고해 주세요. 내부적으로 주된 위험 요소는 전역 상태, 공유 캐시, 캐시된 전략입니다.

### 테스트 안에서 스레드 사용하기

Hypothesis는 내부에서 스레드를 만드는 테스트를 지원합니다.

하지만 다른 모든 Hypothesis 테스트와 마찬가지로 이런 테스트의 결과와 데이터 생성은 결정적이어야 합니다. 예를 들어 스레드의 타이밍 변화로 [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")나 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")에서 동적으로 뽑는 순서가 바뀌면 Hypothesis가 테스트를 불안정(flaky)하다고 보고할 수 있습니다. 이때의 해결책은 데이터 생성이 테스트 타이밍에 의존하지 않도록 리팩터링하는 것입니다.

### 스레드를 넘나드는 API 호출

이론적으로 Hypothesis는 스레드를 넘나드는 API 호출을 지원합니다. 예를 들어 테스트 안에서 스레드를 만들고 그 스레드에서 [`@composite`](reference/strategies.md#hypothesis.strategies.composite "hypothesis.strategies.composite")나 [`data()`](reference/strategies.md#hypothesis.strategies.data "hypothesis.strategies.data")의 값을 뽑거나 [`event()`](reference/api.md#hypothesis.event "hypothesis.event"), [`target()`](reference/api.md#hypothesis.target "hypothesis.target"), [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")을 호출할 수 있습니다.

하지만 이 동작을 명시적으로 점검한 적은 없으며 CI에서 정기적으로 테스트하지도 않습니다. 여기서 버그를 발견하면 보고해 주세요. 조사한 결과 해당 기능에서 스레드를 넘나드는 호출을 지원할 수 없다고 판단되면 이 페이지를 그에 맞게 갱신하겠습니다.

## 타입 힌트

Hypothesis 자체에 타입 힌트가 포함되어 있습니다. 호환성이 깨지는 일을 줄이려고 늘 노력하지만, 마이너 릴리스 사이에 타입 힌트를 호환되지 않게 바꿀 수 있으며, 타입 힌트의 인터페이스를 완전히 안정적으로 유지하겠다고 약속하지는 않습니다.

여러 인터페이스의 타입을 더 정확하게 기술하는 방법을 찾거나, 다른 면에서는 하위 호환되는 방식으로 타입과 런타임 동작을 함께 바꿀 수도 있습니다.

[`deferred()`](reference/strategies.md#hypothesis.strategies.deferred "hypothesis.strategies.deferred"), [`recursive()`](reference/strategies.md#hypothesis.strategies.recursive "hypothesis.strategies.recursive"), [`one_of()`](reference/strategies.md#hypothesis.strategies.one_of "hypothesis.strategies.one_of"), [`dictionaries()`](reference/strategies.md#hypothesis.strategies.dictionaries "hypothesis.strategies.dictionaries"), [`fixed_dictionaries()`](reference/strategies.md#hypothesis.strategies.fixed_dictionaries "hypothesis.strategies.fixed_dictionaries")가 생성하는 값의 타입을 추론하는 데에는 알려진 문제가 있습니다. Python 타이핑 표준에 제안된 변경 사항을 지켜보고 있지만, 안타깝게도 오래전부터 있던 이 전략들의 인터페이스는 (아직) 정적으로 타입을 검사할 수 없습니다.
