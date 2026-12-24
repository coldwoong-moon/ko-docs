<!-- 원문: https://docs.pytest.org/en/stable/example/markers.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 마커 다루기

다음은 [테스트 함수에 어트리뷰트를 마크하는 방법](../how-to/mark.md#mark) 메커니즘을 사용하는 몇 가지 예제입니다.

## 테스트 함수를 마크하고 실행할 테스트 선택하기

다음과 같이 사용자 지정 메타데이터로 테스트 함수를 “마크”할 수 있습니다.

```python
# content of test_server.py

import pytest

@pytest.mark.webtest
def test_send_http():
    pass  # perform some webtest test for your app

@pytest.mark.device(serial="123")
def test_something_quick():
    pass

@pytest.mark.device(serial="abc")
def test_another():
    pass

class TestClass:
    def test_method(self):
        pass
```

그런 다음 `webtest`로 마크된 테스트만 실행하도록 제한할 수 있습니다.

```pytest
$ pytest -v -m webtest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 3 deselected / 1 selected

test_server.py::test_send_http PASSED                                [100%]

===================== 1 passed, 3 deselected in 0.12s ======================
```

반대로 webtest를 제외한 모든 테스트를 실행할 수도 있습니다.

```pytest
$ pytest -v -m "not webtest"
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 1 deselected / 3 selected

test_server.py::test_something_quick PASSED                          [ 33%]
test_server.py::test_another PASSED                                  [ 66%]
test_server.py::TestClass::test_method PASSED                        [100%]

===================== 3 passed, 1 deselected in 0.12s ======================
```

또한 하나 이상의 마커 키워드 인수와 일치하는 테스트만 실행하도록 제한할 수도 있습니다. 예를 들어 `device`로 마크되고 `serial="123"`인 테스트만 실행하려면 다음과 같이 합니다.

```pytest
$ pytest -v -m "device(serial='123')"
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 3 deselected / 1 selected

test_server.py::test_something_quick PASSED                          [100%]

===================== 1 passed, 3 deselected in 0.12s ======================
```

참고

마커 표현식에서는 키워드 인수 일치만 지원합니다.

참고

마커 표현식에서는 [`int`](../../python/builtins/functions.md#int "(python에서)"), (이스케이프하지 않은) [`str`](../../python/builtins/stdtypes.md#str "(python에서)"), [`bool`](../../python/builtins/functions.md#bool "(python에서)"), [`None`](../../python/builtins/constants.md#None "(python에서)") 값만 지원합니다.

## 노드 ID로 테스트 선택하기

하나 이상의 [노드 ID](#node-id)를 위치 인수로 제공해 지정한 테스트만 선택할 수 있습니다. 이렇게 하면 모듈, 클래스, 메서드, 함수 이름으로 테스트를 쉽게 선택할 수 있습니다.

```pytest
$ pytest -v test_server.py::TestClass::test_method
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 1 item

test_server.py::TestClass::test_method PASSED                        [100%]

============================ 1 passed in 0.12s =============================
```

클래스로 선택할 수도 있습니다.

```pytest
$ pytest -v test_server.py::TestClass
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 1 item

test_server.py::TestClass::test_method PASSED                        [100%]

============================ 1 passed in 0.12s =============================
```

또는 여러 노드를 선택할 수 있습니다.

```pytest
$ pytest -v test_server.py::TestClass test_server.py::test_send_http
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 2 items

test_server.py::TestClass::test_method PASSED                        [ 50%]
test_server.py::test_send_http PASSED                                [100%]

============================ 2 passed in 0.12s =============================
```

참고

노드 ID는 `module.py::class::method` 또는 `module.py::function` 형식입니다. 노드 ID는 어떤 테스트를 수집할지 제어하므로 `module.py::class`는 클래스의 모든 테스트 메서드를 선택합니다. 매개변수화된 픽스처나 테스트의 각 매개변수에 대해서도 노드가 만들어지므로, 매개변수화된 테스트를 선택할 때는 `module.py::function[param]`처럼 매개변수 값을 포함해야 합니다.

`-rf` 옵션으로 pytest를 실행하면 실패한 테스트의 노드 ID가 테스트 요약 정보에 표시됩니다. `pytest --collect-only`의 출력으로 노드 ID를 만들 수도 있습니다.

## `-k expr`로 키워드에 따라 테스트 선택하기

버전 2.0/2.3.4에 추가.

[`-k`](../reference/reference.md#cmdoption-k) 명령줄 옵션을 사용하면, [`-m`](../reference/reference.md#cmdoption-m)이 제공하는 마커의 정확한 일치 대신 테스트의 *키워드*에 대한 부분 문자열 일치를 구현하는 표현식을 지정할 수 있습니다.

버전 5.4에서 변경.

이제 표현식 일치는 대소문자를 구분하지 않습니다.

```pytest
$ pytest -v -k http  # running with the above defined example module
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 3 deselected / 1 selected

test_server.py::test_send_http PASSED                                [100%]

===================== 1 passed, 3 deselected in 0.12s ======================
```

키워드와 일치하는 테스트를 제외한 모든 테스트를 실행할 수도 있습니다.

```pytest
$ pytest -k "not send_http" -v
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 1 deselected / 3 selected

test_server.py::test_something_quick PASSED                          [ 33%]
test_server.py::test_another PASSED                                  [ 66%]
test_server.py::TestClass::test_method PASSED                        [100%]

===================== 3 passed, 1 deselected in 0.12s ======================
```

또는 “http” 테스트와 “quick” 테스트를 선택하려면 다음과 같이 합니다.

```pytest
$ pytest -k "http or quick" -v
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 2 deselected / 2 selected

test_server.py::test_send_http PASSED                                [ 50%]
test_server.py::test_something_quick PASSED                          [100%]

===================== 2 passed, 2 deselected in 0.12s ======================
```

`and`, `or`, `not`, 괄호를 사용할 수 있습니다.

테스트 자신의 이름은 여러 키워드 중 하나일 뿐입니다. 다른 키워드는 다음과 같습니다.

- 테스트의 부모 이름. 대개 테스트가 속한 파일과 클래스입니다(`test_server.py`, `TestClass`).
- 테스트나 그 부모에 적용된 마커의 이름(`webtest`, `device`).
- 레거시 방식인 `test_func.slow = True`처럼 테스트 함수에 설정한 어트리뷰트.
- 테스트나 그 부모에 명시적으로 추가한 [`추가 키워드`](../reference/reference.md#pytest.nodes.Node.extra_keyword_matches "_pytest.nodes.Node.extra_keyword_matches").

마커 이름도 키워드이므로, 이름에 `webtest`가 전혀 없는 `test_send_http`를 `-k webtest`로 선택할 수 있습니다.

```pytest
$ pytest -v -k webtest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 4 items / 3 deselected / 1 selected

test_server.py::test_send_http PASSED                                [100%]

===================== 1 passed, 3 deselected in 0.12s ======================
```

하지만 마커의 인수는 키워드가 아니며, 일치는 부분 문자열 방식입니다. `-k device`는 두 `device` 테스트를 모두 선택하지만, [위의 -m 표현식](#marker-keyword-expression-example)은 하나만 선택합니다. 마커만 대상으로 하고 싶다면 [`-m`](../reference/reference.md#cmdoption-m)을 사용하세요.

## 마커 등록하기

테스트 스위트의 마커를 등록하는 일은 간단합니다.

```toml
# content of pytest.toml
[pytest]
markers = ["webtest: mark a test as a webtest.", "slow: mark test as slow."]
```

위 예제처럼 마커를 한 줄에 하나씩 정의해 여러 사용자 지정 마커를 등록할 수 있습니다.

테스트 스위트에 어떤 마커가 있는지 확인할 수 있습니다. 목록에는 방금 정의한 `webtest`와 `slow` 마커가 포함됩니다.

```pytest
$ pytest --markers
@pytest.mark.webtest: mark a test as a webtest.

@pytest.mark.slow: mark test as slow.

@pytest.mark.filterwarnings(warning): add a warning filter to the given test. see https://docs.pytest.org/en/stable/how-to/capture-warnings.html#pytest-mark-filterwarnings

@pytest.mark.skip(reason=None): skip the given test function with an optional reason. Example: skip(reason="no way of currently testing this") skips the test.

@pytest.mark.skipif(condition, ..., *, reason=...): skip the given test function if any of the conditions evaluate to True. Example: skipif(sys.platform == 'win32') skips the test if we are on the win32 platform. See https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-skipif

@pytest.mark.xfail(condition, ..., *, reason=..., run=True, raises=None, strict=strict_xfail): mark the test function as an expected failure if any of the conditions evaluate to True. Optionally specify a reason for better reporting and run=False if you don't even want to execute the test function. If only specific exception(s) are expected, you can list them in raises, and if the test fails in other ways, it will be reported as a true failure. See https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-xfail

@pytest.mark.parametrize(argnames, argvalues): call a test function multiple times passing in different arguments in turn. argvalues generally needs to be a list of values if argnames specifies only one name or a list of tuples of values if argnames specifies multiple names. Example: @parametrize('arg1', [1,2]) would lead to two calls of the decorated test function, one with arg1=1 and another with arg1=2.see https://docs.pytest.org/en/stable/how-to/parametrize.html for more info and examples.

@pytest.mark.usefixtures(fixturename1, fixturename2, ...): mark tests as needing all of the specified fixtures. see https://docs.pytest.org/en/stable/explanation/fixtures.html#usefixtures

@pytest.mark.tryfirst: mark a hook implementation function such that the plugin machinery will try to call it first/as early as possible. DEPRECATED, use @pytest.hookimpl(tryfirst=True) instead.

@pytest.mark.trylast: mark a hook implementation function such that the plugin machinery will try to call it last/as late as possible. DEPRECATED, use @pytest.hookimpl(trylast=True) instead.
```

플러그인에서 마커를 추가하고 다루는 예제는 [테스트 실행을 제어하는 사용자 지정 마커와 명령줄 옵션](#adding-a-custom-marker-from-a-plugin)을 참고하세요.

참고

다음과 같은 이유로 마커를 명시적으로 등록하는 것을 권장합니다.

- 테스트 스위트에서 마커를 정의하는 곳이 한 군데로 모입니다
- `pytest --markers`로 기존 마커를 확인할 때 유용한 출력을 얻습니다
- [`strict_markers`](../reference/reference.md#confval-strict_markers) 설정 옵션을 사용하면 함수 마커의 오타가 오류로 처리됩니다.

## 클래스나 모듈 전체 마크하기

클래스에 `pytest.mark` 데코레이터를 사용해 모든 테스트 메서드에 마커를 적용할 수 있습니다.

```python
# content of test_mark_classlevel.py
import pytest

@pytest.mark.webtest
class TestClass:
    def test_startup(self):
        pass

    def test_startup_and_more(self):
        pass
```

이는 두 테스트 함수에 데코레이터를 직접 적용하는 것과 같습니다.

모듈 수준에서 마크를 적용하려면 [`pytestmark`](../reference/reference.md#globalvar-pytestmark) 전역 변수를 사용합니다:

```python
import pytest
pytestmark = pytest.mark.webtest
```

또는 여러 마커를 적용합니다:

```python
pytestmark = [pytest.mark.webtest, pytest.mark.slowtest]
```

클래스 데코레이터가 도입되기 전부터 내려온 역사적인 이유로, 다음과 같이 테스트 클래스에 [`pytestmark`](../reference/reference.md#globalvar-pytestmark) 어트리뷰트를 설정할 수 있습니다.

```python
import pytest

class TestClass:
    pytestmark = pytest.mark.webtest
```

## parametrize를 사용할 때 개별 테스트 마크하기

parametrize를 사용할 때 마크를 적용하면 각각의 테스트에 모두 적용됩니다. 하지만 개별 테스트 인스턴스에 마커를 적용할 수도 있습니다.

```python
import pytest

@pytest.mark.foo
@pytest.mark.parametrize(
    ("n", "expected"), [(1, 2), pytest.param(1, 3, marks=pytest.mark.bar), (2, 3)]
)
def test_increment(n, expected):
    assert n + 1 == expected
```

이 예제에서 “foo” 마크는 세 테스트 모두에 적용되고, “bar” 마크는 두 번째 테스트에만 적용됩니다. skip과 xfail 마크도 이런 방식으로 적용할 수 있습니다. [parametrize와 함께 skip/xfail 사용하기](../how-to/skipping.md#skip-xfail-with-parametrize)를 참고하세요.

## 테스트 실행을 제어하는 사용자 지정 마커와 명령줄 옵션

플러그인은 사용자 지정 마커를 제공하고 이를 바탕으로 특정 동작을 구현할 수 있습니다. 다음은 명령줄 옵션과 매개변수가 있는 테스트 함수 마커를 추가해, 이름으로 지정한 환경의 테스트를 실행하는 독립적인 예제입니다.

```python
# content of conftest.py

import pytest

def pytest_addoption(parser):
    parser.addoption(
        "-E",
        action="store",
        metavar="NAME",
        help="only run tests matching the environment NAME.",
    )

def pytest_configure(config):
    # register an additional marker
    config.addinivalue_line(
        "markers", "env(name): mark test to run only on named environment"
    )

def pytest_runtest_setup(item):
    envnames = [mark.args[0] for mark in item.iter_markers(name="env")]
    if envnames:
        if item.config.getoption("-E") not in envnames:
            pytest.skip(f"test requires env in {envnames!r}")
```

이 로컬 플러그인을 사용하는 테스트 파일:

```python
# content of test_someenv.py

import pytest

@pytest.mark.env("stage1")
def test_basic_db_operation():
    pass
```

다음은 테스트에 필요한 환경과 다른 환경을 지정해 호출하는 예입니다.

```pytest
$ pytest -E stage2
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_someenv.py s                                                    [100%]

============================ 1 skipped in 0.12s ============================
```

다음은 필요한 환경을 정확히 지정하는 예입니다.

```pytest
$ pytest -E stage1
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_someenv.py .                                                    [100%]

============================ 1 passed in 0.12s =============================
```

[`--markers`](../reference/reference.md#cmdoption-markers) 옵션은 항상 사용할 수 있는 마커의 목록을 보여 줍니다.

```pytest
$ pytest --markers
@pytest.mark.env(name): mark test to run only on named environment

@pytest.mark.filterwarnings(warning): add a warning filter to the given test. see https://docs.pytest.org/en/stable/how-to/capture-warnings.html#pytest-mark-filterwarnings

@pytest.mark.skip(reason=None): skip the given test function with an optional reason. Example: skip(reason="no way of currently testing this") skips the test.

@pytest.mark.skipif(condition, ..., *, reason=...): skip the given test function if any of the conditions evaluate to True. Example: skipif(sys.platform == 'win32') skips the test if we are on the win32 platform. See https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-skipif

@pytest.mark.xfail(condition, ..., *, reason=..., run=True, raises=None, strict=strict_xfail): mark the test function as an expected failure if any of the conditions evaluate to True. Optionally specify a reason for better reporting and run=False if you don't even want to execute the test function. If only specific exception(s) are expected, you can list them in raises, and if the test fails in other ways, it will be reported as a true failure. See https://docs.pytest.org/en/stable/reference/reference.html#pytest-mark-xfail

@pytest.mark.parametrize(argnames, argvalues): call a test function multiple times passing in different arguments in turn. argvalues generally needs to be a list of values if argnames specifies only one name or a list of tuples of values if argnames specifies multiple names. Example: @parametrize('arg1', [1,2]) would lead to two calls of the decorated test function, one with arg1=1 and another with arg1=2.see https://docs.pytest.org/en/stable/how-to/parametrize.html for more info and examples.

@pytest.mark.usefixtures(fixturename1, fixturename2, ...): mark tests as needing all of the specified fixtures. see https://docs.pytest.org/en/stable/explanation/fixtures.html#usefixtures

@pytest.mark.tryfirst: mark a hook implementation function such that the plugin machinery will try to call it first/as early as possible. DEPRECATED, use @pytest.hookimpl(tryfirst=True) instead.

@pytest.mark.trylast: mark a hook implementation function such that the plugin machinery will try to call it last/as late as possible. DEPRECATED, use @pytest.hookimpl(trylast=True) instead.
```

## 사용자 지정 마커에 콜러블 전달하기

다음은 이어지는 예제에서 사용할 설정 파일입니다.

```python
# content of conftest.py
import sys

def pytest_runtest_setup(item):
    for marker in item.iter_markers(name="my_marker"):
        print(marker)
        sys.stdout.flush()
```

사용자 지정 마커의 인수 집합, 즉 `args`와 `kwargs` 프로퍼티는 마커를 콜러블로 호출하거나 `pytest.mark.MARKER_NAME.with_args`를 사용해 정의할 수 있습니다. 대부분의 경우 두 방법의 효과는 같습니다.

하지만 키워드 인수 없이 콜러블 하나만 위치 인수로 전달하는 경우, `pytest.mark.MARKER_NAME(c)`를 사용하면 `c`를 위치 인수로 전달하지 않고 사용자 지정 마커로 `c`를 데코레이트합니다([MarkDecorator](../how-to/mark.md#mark) 참고). 다행히 `pytest.mark.MARKER_NAME.with_args`가 이 문제를 해결해 줍니다.

```python
# content of test_custom_marker.py
import pytest

def hello_world(*args, **kwargs):
    return "Hello World"

@pytest.mark.my_marker.with_args(hello_world)
def test_with_args():
    pass
```

출력은 다음과 같습니다.

```pytest
$ pytest -q -s
Mark(name='my_marker', args=(<function hello_world at 0xdeadbeef0001>,), kwargs={})
.
1 passed in 0.12s
```

사용자 지정 마커의 인수 집합에 `hello_world` 함수가 추가된 것을 볼 수 있습니다. 이것이 내부적으로 `__call__`을 호출하는 콜러블 방식으로 사용자 지정 마커를 만드는 것과 `with_args`를 사용하는 것의 핵심적인 차이입니다.

## 여러 곳에서 설정한 마커 읽기

테스트 스위트에서 마커를 많이 사용하다 보면 한 테스트 함수에 마커가 여러 번 적용되는 경우를 만날 수 있습니다. 플러그인 코드에서는 이런 설정을 모두 읽을 수 있습니다. 예:

```python
# content of test_mark_three_times.py
import pytest

pytestmark = pytest.mark.glob("module", x=1)

@pytest.mark.glob("class", x=2)
class TestClass:
    @pytest.mark.glob("function", x=3)
    def test_something(self):
        pass
```

여기서는 “glob” 마커가 같은 테스트 함수에 세 번 적용되었습니다. conftest 파일에서 다음과 같이 읽을 수 있습니다.

```python
# content of conftest.py
import sys

def pytest_runtest_setup(item):
    for mark in item.iter_markers(name="glob"):
        print(f"glob args={mark.args} kwargs={mark.kwargs}")
        sys.stdout.flush()
```

출력을 캡처하지 않고 실행해 결과를 살펴보겠습니다.

```pytest
$ pytest -q -s
glob args=('function',) kwargs={'x': 3}
glob args=('class',) kwargs={'x': 2}
glob args=('module',) kwargs={'x': 1}
.
1 passed in 0.12s
```

## pytest로 플랫폼별 테스트 마크하기

`pytest.mark.darwin`, `pytest.mark.win32` 등으로 특정 플랫폼용 테스트를 마크하는 테스트 스위트가 있고, 특정 마커 없이 모든 플랫폼에서 실행되는 테스트도 있다고 해 보겠습니다. 이제 특정 플랫폼의 테스트만 실행하고 싶다면 다음 플러그인을 사용할 수 있습니다.

```python
# content of conftest.py
#
import sys

import pytest

ALL = set("darwin linux win32".split())

def pytest_runtest_setup(item):
    supported_platforms = ALL.intersection(mark.name for mark in item.iter_markers())
    plat = sys.platform
    if supported_platforms and plat not in supported_platforms:
        pytest.skip(f"cannot run on platform {plat}")
```

그러면 다른 플랫폼용으로 지정된 테스트는 건너뜁니다. 작은 테스트 파일을 만들어 어떻게 되는지 살펴보겠습니다.

```python
# content of test_plat.py

import pytest

@pytest.mark.darwin
def test_if_apple_is_evil():
    pass

@pytest.mark.linux
def test_if_linux_works():
    pass

@pytest.mark.win32
def test_if_win32_crashes():
    pass

def test_runs_everywhere():
    pass
```

예상대로 테스트 두 개는 건너뛰고 두 개는 실행되는 것을 볼 수 있습니다.

```pytest
$ pytest -rs # this option reports skip reasons
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items

test_plat.py s.s.                                                    [100%]

========================= short test summary info ==========================
SKIPPED [2] conftest.py:13: cannot run on platform linux
======================= 2 passed, 2 skipped in 0.12s =======================
```

다음과 같이 마커 명령줄 옵션으로 플랫폼을 지정하면

```pytest
$ pytest -m linux
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items / 3 deselected / 1 selected

test_plat.py .                                                       [100%]

===================== 1 passed, 3 deselected in 0.12s ======================
```

마크되지 않은 테스트는 실행되지 않는다는 점에 유의하세요. 따라서 이는 실행을 특정 테스트로 제한하는 방법입니다.

## 테스트 이름에 따라 마커 자동으로 추가하기

테스트 함수 이름이 특정 종류의 테스트를 나타내는 테스트 스위트가 있다면, [`-m`](../reference/reference.md#cmdoption-m) 옵션을 함께 사용할 수 있도록 마커를 자동으로 정의하는 훅을 구현할 수 있습니다. 다음 테스트 모듈을 살펴보겠습니다.

```python
# content of test_module.py

def test_interface_simple():
    assert 0

def test_interface_complex():
    assert 0

def test_event_simple():
    assert 0

def test_something_else():
    assert 0
```

마커 두 개를 동적으로 정의하려고 하며, `conftest.py` 플러그인에서 할 수 있습니다.

```python
# content of conftest.py

import pytest

def pytest_collection_modifyitems(items):
    for item in items:
        if "interface" in item.nodeid:
            item.add_marker(pytest.mark.interface)
        elif "event" in item.nodeid:
            item.add_marker(pytest.mark.event)
```

이제 `-m option`을 사용해 한 집합을 선택할 수 있습니다.

```pytest
$ pytest -m interface --tb=short
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items / 2 deselected / 2 selected

test_module.py FF                                                    [100%]

================================= FAILURES =================================
__________________________ test_interface_simple ___________________________
test_module.py:4: in test_interface_simple
    assert 0
E   assert 0
__________________________ test_interface_complex __________________________
test_module.py:8: in test_interface_complex
    assert 0
E   assert 0
========================= short test summary info ==========================
FAILED test_module.py::test_interface_simple - assert 0
FAILED test_module.py::test_interface_complex - assert 0
===================== 2 failed, 2 deselected in 0.12s ======================
```

또는 “event” 테스트와 “interface” 테스트를 모두 선택할 수 있습니다.

```pytest
$ pytest -m "interface or event" --tb=short
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items / 1 deselected / 3 selected

test_module.py FFF                                                   [100%]

================================= FAILURES =================================
__________________________ test_interface_simple ___________________________
test_module.py:4: in test_interface_simple
    assert 0
E   assert 0
__________________________ test_interface_complex __________________________
test_module.py:8: in test_interface_complex
    assert 0
E   assert 0
____________________________ test_event_simple _____________________________
test_module.py:12: in test_event_simple
    assert 0
E   assert 0
========================= short test summary info ==========================
FAILED test_module.py::test_interface_simple - assert 0
FAILED test_module.py::test_interface_complex - assert 0
FAILED test_module.py::test_event_simple - assert 0
===================== 3 failed, 1 deselected in 0.12s ======================
```
