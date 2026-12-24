<!-- 원문: https://docs.pytest.org/en/stable/how-to/capture-warnings.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 경고를 캡처하는 방법

버전 `3.1`부터 pytest는 테스트를 실행하는 동안 발생한 경고를 자동으로 포착해 세션 끝에 표시합니다.

```python
# content of test_show_warnings.py
import warnings

def api_v1():
    warnings.warn(UserWarning("api v1, should use functions from v2"))
    return 1

def test_one():
    assert api_v1() == 1
```

이제 pytest를 실행하면 다음과 같은 출력이 나옵니다.

```pytest
$ pytest test_show_warnings.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_show_warnings.py .                                              [100%]

============================= warnings summary =============================
test_show_warnings.py::test_one
  /home/sweet/project/test_show_warnings.py:5: UserWarning: api v1, should use functions from v2
    warnings.warn(UserWarning("api v1, should use functions from v2"))

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
======================= 1 passed, 1 warning in 0.12s =======================
```

## 경고 제어하기

Python의 [warning filter](https://docs.python.org/3/library/warnings.html#warning-filter) 및 [`-W 옵션`](../../python/using/cmdline.md#cmdoption-W "(python에서)") 플래그와 비슷하게, pytest는 어떤 경고를 무시하거나 표시하거나 오류로 바꿀지 제어하는 자체 `-W` 플래그를 제공합니다. 더 고급 사용 사례는 [warning filter](https://docs.python.org/3/library/warnings.html#warning-filter) 문서를 참고하세요.

다음 코드 예제는 `UserWarning` 범주 클래스의 모든 경고를 오류로 취급하는 방법을 보여 줍니다.

```pytest
$ pytest -q test_show_warnings.py -W error::UserWarning
F                                                                    [100%]
================================= FAILURES =================================
_________________________________ test_one _________________________________

    def test_one():
>       assert api_v1() == 1
               ^^^^^^^^

test_show_warnings.py:10:
_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _

    def api_v1():
>       warnings.warn(UserWarning("api v1, should use functions from v2"))
E       UserWarning: api v1, should use functions from v2

test_show_warnings.py:5: UserWarning
========================= short test summary info ==========================
FAILED test_show_warnings.py::test_one - UserWarning: api v1, should use ...
1 failed in 0.12s
```

[`filterwarnings`](../reference/reference.md#confval-filterwarnings) 설정 옵션을 사용하면 같은 옵션을 설정 파일에 설정할 수 있습니다. 예를 들어 아래 설정은 모든 사용자 경고와 정규식에 일치하는 특정 사용 중단 경고를 무시하고, 그 밖의 모든 경고는 오류로 바꿉니다.

tomlini

```toml
[pytest]
filterwarnings = [
    'error',
    'ignore::UserWarning',
    # Note the use of single quote below to denote "raw" strings in TOML.
    'ignore:function ham\(\) is deprecated:DeprecationWarning',
]
```

```ini
[pytest]
filterwarnings =
    error
    ignore::UserWarning
    ignore:function ham\(\) is deprecated:DeprecationWarning
```

경고가 목록에 있는 둘 이상의 옵션과 일치하면 마지막으로 일치한 옵션의 동작이 수행됩니다.

참고

`-W` 플래그와 [`filterwarnings`](../reference/reference.md#confval-filterwarnings) 설정 옵션은 구조가 비슷한 경고 필터를 사용하지만 필터를 해석하는 방식은 서로 다릅니다. 예를 들어 `filterwarnings`의 *message*는 경고 메시지의 시작 부분이 대소문자 구분 없이 일치해야 하는 정규식 문자열인 반면, `-W`의 *message*는 경고 메시지의 시작 부분에 (대소문자 구분 없이) 들어 있어야 하는 리터럴 문자열이며 메시지의 시작이나 끝에 있는 공백은 무시합니다. 자세한 내용은 [warning filter](https://docs.python.org/3/library/warnings.html#warning-filter) 문서를 참고하세요.

## `@pytest.mark.filterwarnings`

[@pytest.mark.filterwarnings](../reference/reference.md#pytest-mark-filterwarnings-ref) 마크를 사용하면 특정 테스트 항목에 경고 필터를 추가할 수 있어, 테스트, 클래스, 심지어 모듈 수준에서 어떤 경고를 캡처할지 더 세밀하게 제어할 수 있습니다.

```python
import warnings

def api_v1():
    warnings.warn(UserWarning("api v1, should use functions from v2"))
    return 1

@pytest.mark.filterwarnings("ignore:api v1")
def test_one():
    assert api_v1() == 1
```

별도의 데코레이터로 여러 필터를 지정할 수 있습니다.

```python
# Ignore "api v1" warnings, but fail on all other warnings
@pytest.mark.filterwarnings("ignore:api v1")
@pytest.mark.filterwarnings("error")
def test_one():
    assert api_v1() == 1
```

여러 인수를 제공해 하나의 마크에 여러 필터를 전달할 수도 있습니다.

```python
# Later arguments take precedence, matching warnings.filterwarnings behavior.
@pytest.mark.filterwarnings("error", "ignore:api v1")
def test_one():
    assert api_v1() == 1
```

중요

데코레이터 순서와 필터 우선순위에 대해 기억할 점은 데코레이터가 역순으로 평가된다는 것입니다. 따라서 전통적인 [`warnings.filterwarnings()`](../../python/library/warnings.md#warnings.filterwarnings "(python에서)")와 [`-W 옵션`](../../python/using/cmdline.md#cmdoption-W "(python에서)")을 사용할 때와 반대 순서로 경고 필터를 나열해야 합니다. 실제로 이는 위 예제에서 보듯이 앞에 있는 [@pytest.mark.filterwarnings](../reference/reference.md#pytest-mark-filterwarnings-ref) 데코레이터의 필터가 뒤에 있는 데코레이터의 필터보다 우선한다는 뜻입니다.

마크로 적용한 필터는 명령줄로 전달하거나 [`filterwarnings`](../reference/reference.md#confval-filterwarnings) 설정 옵션으로 설정한 필터보다 우선합니다.

[filterwarnings](../reference/reference.md#pytest-mark-filterwarnings-ref) 마크를 클래스 데코레이터로 사용하면 클래스의 모든 테스트에, [`pytestmark`](../reference/reference.md#globalvar-pytestmark) 변수를 설정하면 모듈의 모든 테스트에 필터를 적용할 수 있습니다.

```python
# turns all warnings into errors for this module
pytestmark = pytest.mark.filterwarnings("error")
```

참고

([filterwarnings](../reference/reference.md#pytest-mark-filterwarnings-ref) 마크의 리스트를 [`pytestmark`](../reference/reference.md#globalvar-pytestmark)에 할당해) 여러 필터를 적용하려면 전통적인 [`warnings.filterwarnings()`](../../python/library/warnings.md#warnings.filterwarnings "(python에서)") 순서 방식(나중 필터가 우선)을 사용해야 하며, 이는 위에서 언급한 데코레이터 방식과 반대입니다.

*참조 구현을 제공한 Florian Schulze에게 감사드립니다:* [pytest-warnings](https://github.com/fschulze/pytest-warnings) *플러그인.*

## 최대 경고 수 설정하기

버전 9.1에 추가.

[`--max-warnings`](../reference/reference.md#cmdoption-max-warnings) 명령줄 옵션을 사용하면 전체 경고 수가 지정한 임곗값을 넘을 때 테스트 실행을 실패로 처리할 수 있습니다.

```bash
pytest --max-warnings=10
```

모든 테스트가 통과했지만 경고 수가 임곗값을 넘으면 pytest는 코드 `6`([`ExitCode`](../reference/reference.md#pytest.ExitCode "pytest.ExitCode") `MAX_WARNINGS_ERROR`)으로 종료합니다. 이는 코드베이스의 경고를 점진적으로 줄여 나가는 데 유용합니다.

[`필터링된 경고`](../reference/reference.md#confval-filterwarnings)는 이 최대 합계에 포함되지 않습니다.

[`max_warnings`](../reference/reference.md#confval-max_warnings)를 사용해 설정 파일에서 임곗값을 설정할 수도 있습니다.

tomlini

```toml
[pytest]
max_warnings = 10
```

```ini
[pytest]
max_warnings = 10
```

참고

테스트가 실패하면 경고 수와 관계없이 종료 코드는 `1`([`ExitCode`](../reference/reference.md#pytest.ExitCode "pytest.ExitCode") `TESTS_FAILED`)입니다. `MAX_WARNINGS_ERROR`는 모든 테스트가 통과했지만 경고 임곗값을 넘었을 때만 보고됩니다.

## 경고 요약 비활성화하기

권장하지는 않지만, [`--disable-warnings`](../reference/reference.md#cmdoption-disable-pytest-warnings) 명령줄 옵션을 사용하면 테스트 실행 출력에서 경고 요약을 완전히 숨길 수 있습니다.

## 경고 캡처를 완전히 비활성화하기

이 플러그인은 기본적으로 활성화되어 있지만, 설정 파일에서 다음과 같이 완전히 비활성화할 수 있습니다.

tomlini

```toml
[pytest]
addopts = ["-p", "no:warnings"]
```

```ini
[pytest]
addopts = -p no:warnings
```

또는 명령줄에 `-p no:warnings`를 전달해도 됩니다. 테스트 스위트가 외부 시스템으로 경고를 처리하는 경우에 유용할 수 있습니다.

## DeprecationWarning과 PendingDeprecationWarning

기본적으로 pytest는 [**PEP 565**](https://peps.python.org/pep-0565/)에서 권장하는 대로 사용자 코드와 서드파티 라이브러리에서 발생한 `DeprecationWarning`과 `PendingDeprecationWarning` 경고를 표시합니다. 이는 사용자가 코드를 최신 상태로 유지하고, 사용 중단된 기능이 실제로 제거될 때 문제가 생기지 않게 하는 데 도움이 됩니다.

하지만 사용자가 테스트에서 [`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns")나 [`pytest.deprecated_call()`](../reference/reference.md#pytest.deprecated_call "pytest.deprecated_call"), 또는 [`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처로 어떤 종류든 경고를 캡처하는 특정한 경우에는 경고가 전혀 표시되지 않습니다.

때로는 (서드파티 라이브러리처럼) 직접 제어할 수 없는 코드에서 발생하는 특정 사용 중단 경고를 숨기는 것이 유용합니다. 이런 경우 경고 필터 옵션(설정 또는 마크)을 사용해 해당 경고를 무시할 수 있습니다.

예를 들면 다음과 같습니다.

tomlini

```toml
[pytest]
filterwarnings = [
    'ignore:.*U.*mode is deprecated:DeprecationWarning',
]
```

```ini
[pytest]
filterwarnings =
    ignore:.*U.*mode is deprecated:DeprecationWarning
```

이렇게 하면 메시지의 시작 부분이 정규식 `".*U.*mode is deprecated"`와 일치하는 `DeprecationWarning` 타입의 경고를 모두 무시합니다.

더 많은 예제는 [@pytest.mark.filterwarnings](#filterwarnings)와 [경고 제어하기](#controlling-warnings)를 참고하세요.

참고

[`PYTHONWARNINGS`](../../python/using/cmdline.md#envvar-PYTHONWARNINGS "(python에서)") 환경 변수나 `-W` 명령줄 옵션을 사용해 인터프리터 수준에서 경고를 설정하면, pytest는 기본적으로 어떤 필터도 설정하지 않습니다.

또한 pytest는 모든 경고 필터를 재설정하라는 [**PEP 565**](https://peps.python.org/pep-0565/)의 제안을 따르지 않습니다. [`warnings.simplefilter()`](../../python/library/warnings.md#warnings.simplefilter "(python에서)")를 호출해 경고 필터를 직접 설정하는 테스트 스위트가 망가질 수 있기 때문입니다(그 예는 [#2430](https://github.com/pytest-dev/pytest/issues/2430) 참고).

## 코드가 사용 중단 경고를 일으키는지 확인하기

[`pytest.deprecated_call()`](../reference/reference.md#pytest.deprecated_call "pytest.deprecated_call")을 사용해 특정 함수 호출이 `DeprecationWarning`, `PendingDeprecationWarning`, `FutureWarning`을 일으키는지 확인할 수도 있습니다.

```python
import pytest

def test_myfunction_deprecated():
    with pytest.deprecated_call():
        myfunction(17)
```

이 테스트는 `17` 인수로 호출한 `myfunction`이 사용 중단 경고를 내지 않으면 실패합니다.

## warns 함수로 경고 검증하기

[`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns")를 사용하면 코드가 특정 경고를 일으키는지 확인할 수 있습니다. [raises](assert.md#assertraises)와 비슷한 방식으로 동작합니다(다만 [raises](assert.md#assertraises)는 모든 예외를 포착하지 않고 `expected_exception`만 포착합니다).

```python
import warnings

import pytest

def test_warning():
    with pytest.warns(UserWarning):
        warnings.warn("my warning", UserWarning)
```

해당 경고가 발생하지 않으면 테스트가 실패합니다. 경고가 텍스트나 정규식과 일치하는지 검증하려면 `match` 키워드 인수를 사용하세요. `(`나 `.` 같은 정규식 메타문자가 들어 있을 수 있는 리터럴 문자열과 비교하려면 먼저 `re.escape`로 패턴을 이스케이프하면 됩니다.

몇 가지 예:

```pycon
>>> with warns(UserWarning, match="must be 0 or None"):
...     warnings.warn("value must be 0 or None", UserWarning)
...

>>> with warns(UserWarning, match=r"must be \d+$"):
...     warnings.warn("value must be 42", UserWarning)
...

>>> with warns(UserWarning, match=r"must be \d+$"):
...     warnings.warn("this is not here", UserWarning)
...
Traceback (most recent call last):
  ...
Failed: Regex pattern did not match any of the 1 warnings emitted.
 Regex: ...
 Emitted warnings: ...UserWarning...

>>> with warns(UserWarning, match=re.escape("issue with foo() func")):
...     warnings.warn("issue with foo() func")
...
```

이 함수는 발생한 모든 경고의 리스트도 (`warnings.WarningMessage` 객체로) 반환하며, 이를 조회해 추가 정보를 얻을 수 있습니다.

```python
with pytest.warns(RuntimeWarning) as record:
    warnings.warn("another warning", RuntimeWarning)

# check that only one warning was raised
assert len(record) == 1
# check that the message matches
assert record[0].message.args[0] == "another warning"
```

또는 [`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처를 사용해 발생한 경고를 자세히 살펴볼 수 있습니다([아래](#recwarn) 참고).

[`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처는 테스트가 끝날 때 경고 필터를 자동으로 재설정하므로 전역 상태가 새어 나가지 않습니다.

## 경고 기록하기

발생한 경고는 [`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns") 컨텍스트 관리자나 [`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처로 기록할 수 있습니다.

경고에 대해 아무것도 검증하지 않고 [`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns")로 기록만 하려면, 기대하는 경고 타입에 인수를 전달하지 마세요. 그러면 일반적인 Warning이 기본값으로 사용됩니다.

```python
with pytest.warns() as record:
    warnings.warn("user", UserWarning)
    warnings.warn("runtime", RuntimeWarning)

assert len(record) == 2
assert str(record[0].message) == "user"
assert str(record[1].message) == "runtime"
```

[`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처는 함수 전체의 경고를 기록합니다.

```python
import warnings

def test_hello(recwarn):
    warnings.warn("hello", UserWarning)
    assert len(recwarn) == 1
    w = recwarn.pop(UserWarning)
    assert issubclass(w.category, UserWarning)
    assert str(w.message) == "hello"
    assert w.filename
    assert w.lineno
```

[`recwarn`](../reference/reference.md#std-fixture-recwarn) 픽스처와 [`pytest.warns()`](../reference/reference.md#pytest.warns "pytest.warns") 컨텍스트 관리자는 모두 기록된 경고에 대해 같은 인터페이스, 즉 [`WarningsRecorder`](../reference/reference.md#pytest.WarningsRecorder "_pytest.recwarn.WarningsRecorder") 인스턴스를 반환합니다. 기록된 경고를 보려면 이 인스턴스를 순회하거나, `len`을 호출해 기록된 경고 수를 얻거나, 인덱스로 특정 경고를 가져올 수 있습니다.

## 테스트에서 경고를 사용하는 그 밖의 사례

다음은 테스트에서 자주 만나는 경고 관련 사용 사례와 처리 방법에 대한 제안입니다.

- 지정한 경고 중 **적어도 하나**가 발생하는지 확인하려면 다음을 사용합니다.

```python
def test_warning():
    with pytest.warns((RuntimeWarning, UserWarning)):
        ...
```

- 특정 경고**만** 발생하는지 확인하려면 다음을 사용합니다.

```python
def test_warning(recwarn):
    ...
    assert len(recwarn) == 1
    user_warning = recwarn.pop(UserWarning)
    assert issubclass(user_warning.category, UserWarning)
```

- 경고가 **전혀** 발생하지 않는지 확인하려면 다음을 사용합니다.

```python
def test_warning():
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        ...
```

- 경고를 억제하려면 다음을 사용합니다.

```python
with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    ...
```

## 사용자 지정 실패 메시지

경고를 기록하면 경고가 발생하지 않았거나 다른 조건이 충족되었을 때 사용자 지정 테스트 실패 메시지를 만들 수 있습니다.

```python
def test():
    with pytest.warns(Warning) as record:
        f()
        if not record:
            pytest.fail("Expected a warning!")
```

`f`를 호출할 때 경고가 발생하지 않으면 `not record`는 `True`로 평가됩니다. 그러면 사용자 지정 오류 메시지로 [`pytest.fail()`](../reference/reference.md#pytest.fail "pytest.fail")을 호출할 수 있습니다.

## pytest 내부 경고

pytest는 잘못된 사용이나 사용 중단된 기능 등 일부 상황에서 자체 경고를 생성할 수 있습니다.

예를 들어 [`python_classes`](../reference/reference.md#confval-python_classes)와 일치하지만 `__init__` 생성자도 정의한 클래스를 만나면, 클래스의 인스턴스를 만들 수 없으므로 pytest가 경고를 냅니다.

```python
# content of test_pytest_warnings.py
class Test:
    def __init__(self):
        pass

    def test_foo(self):
        assert 1 == 1
```

```pytest
$ pytest test_pytest_warnings.py -q

============================= warnings summary =============================
test_pytest_warnings.py:1
  /home/sweet/project/test_pytest_warnings.py:1: PytestCollectionWarning: cannot collect test class 'Test' because it has a __init__ constructor (from: test_pytest_warnings.py)
    class Test:

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
1 warning in 0.12s
```

이런 경고는 다른 종류의 경고를 필터링하는 것과 같은 내장 메커니즘으로 필터링할 수 있습니다.

기능을 사용 중단하고 최종적으로 제거하는 과정은 [하위 호환성 정책](../backwards-compatibility.md#backwards-compatibility)을 읽어 보세요.

경고의 전체 목록은 [레퍼런스 문서](../reference/reference.md#warnings-ref)에 있습니다.

## 자원 경고

[`tracemalloc`](../../python/library/tracemalloc.md#module-tracemalloc "(python에서)") 모듈이 활성화되어 있으면 pytest가 [`ResourceWarning`](../../python/builtins/exceptions.md#ResourceWarning "(python에서)")을 캡처했을 때 그 출처에 대한 추가 정보를 얻을 수 있습니다.

테스트를 실행할 때 [`tracemalloc`](../../python/library/tracemalloc.md#module-tracemalloc "(python에서)")을 활성화하는 편리한 방법 하나는 [`PYTHONTRACEMALLOC`](../../python/using/cmdline.md#envvar-PYTHONTRACEMALLOC "(python에서)")을 충분히 큰 프레임 수로 설정하는 것입니다(예를 들어 `20`이지만 이 숫자는 애플리케이션에 따라 다릅니다).

자세한 내용은 Python 문서의 [Python 개발 모드](https://docs.python.org/3/library/devmode.html) 절을 참고하세요.
