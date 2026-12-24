<!-- 원문: https://docs.pytest.org/en/stable/example/simple.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기본 패턴과 예제

## 명령줄 옵션의 기본값을 변경하는 방법

`pytest`를 사용할 때마다 똑같은 명령줄 옵션을 입력하는 일은 번거로울 수 있습니다. 예를 들어 건너뛴 테스트와 xfail된 테스트의 자세한 정보를 항상 보고 싶고, 진행 상황은 더 간결한 “점”으로 출력하고 싶다면 설정 파일에 적어 둘 수 있습니다.

```toml
# content of pytest.toml
[pytest]
addopts = ["-ra", "-q"]
```

또는 `PYTEST_ADDOPTS` 환경 변수를 설정해 해당 환경을 사용하는 동안 명령줄 옵션을 추가할 수 있습니다.

```bash
export PYTEST_ADDOPTS="-v"
```

`addopts`나 환경 변수가 있을 때 명령줄이 만들어지는 방식은 다음과 같습니다.

```text
<configuration file addopts> $PYTEST_ADDOPTS <extra command-line arguments>
```

따라서 사용자가 명령줄에서 다음을 실행하면

```bash
pytest -m slow
```

실제로 실행되는 명령줄은 다음과 같습니다.

```bash
pytest -ra -q -v -m slow
```

다른 명령줄 애플리케이션과 마찬가지로 옵션이 충돌하면 마지막 옵션이 적용됩니다. 따라서 위 예제에서는 [`-v`](../reference/reference.md#cmdoption-v)가 [`-q`](../reference/reference.md#cmdoption-q)를 덮어쓰므로 상세한 출력이 표시됩니다.

## 명령줄 옵션에 따라 테스트 함수에 다른 값 전달하기

명령줄 옵션에 따라 달라지는 테스트를 작성하고 싶다고 해 보겠습니다. 이를 구현하는 기본 패턴은 다음과 같습니다.

```python
# content of test_sample.py
def test_answer(cmdopt):
    if cmdopt == "type1":
        print("first")
    elif cmdopt == "type2":
        print("second")
    assert 0  # to see what was printed
```

이것이 동작하려면 명령줄 옵션을 추가하고 [픽스처 함수](../reference/fixtures.md#fixture)를 통해 `cmdopt`를 제공해야 합니다.

```python
# content of conftest.py
import pytest

def pytest_addoption(parser):
    parser.addoption(
        "--cmdopt", action="store", default="type1", help="my option: type1 or type2"
    )

@pytest.fixture
def cmdopt(request):
    return request.config.getoption("--cmdopt")
```

새 옵션을 제공하지 않고 실행해 보겠습니다.

```pytest
$ pytest -q test_sample.py
F                                                                    [100%]
================================= FAILURES =================================
_______________________________ test_answer ________________________________

cmdopt = 'type1'

    def test_answer(cmdopt):
        if cmdopt == "type1":
            print("first")
        elif cmdopt == "type2":
            print("second")
>       assert 0  # to see what was printed
        ^^^^^^^^
E       assert 0

test_sample.py:6: AssertionError
--------------------------- Captured stdout call ---------------------------
first
========================= short test summary info ==========================
FAILED test_sample.py::test_answer - assert 0
1 failed in 0.12s
```

이제 명령줄 옵션을 제공하면 다음과 같습니다.

```pytest
$ pytest -q --cmdopt=type2
F                                                                    [100%]
================================= FAILURES =================================
_______________________________ test_answer ________________________________

cmdopt = 'type2'

    def test_answer(cmdopt):
        if cmdopt == "type1":
            print("first")
        elif cmdopt == "type2":
            print("second")
>       assert 0  # to see what was printed
        ^^^^^^^^
E       assert 0

test_sample.py:6: AssertionError
--------------------------- Captured stdout call ---------------------------
second
========================= short test summary info ==========================
FAILED test_sample.py::test_answer - assert 0
1 failed in 0.12s
```

명령줄 옵션이 테스트에 전달된 것을 볼 수 있습니다.

선택할 수 있는 값을 나열해 입력에 대한 간단한 유효성 검사를 추가할 수 있습니다.

```python
# content of conftest.py
import pytest

def pytest_addoption(parser):
    parser.addoption(
        "--cmdopt",
        action="store",
        default="type1",
        help="my option: type1 or type2",
        choices=("type1", "type2"),
    )
```

이제 잘못된 인수에 대한 피드백을 받을 수 있습니다.

```pytest
$ pytest -q --cmdopt=type3
ERROR: usage: pytest [options] [file_or_dir] [file_or_dir] [...]
pytest: error: argument --cmdopt: invalid choice: 'type3' (choose from 'type1', 'type2')
  inifile: None
  rootdir: /home/sweet/project
```

더 자세한 오류 메시지를 제공해야 한다면 `type` 매개변수를 사용하고 [`pytest.UsageError`](../reference/reference.md#pytest.UsageError "pytest.UsageError")를 발생시킬 수 있습니다.

```python
# content of conftest.py
import pytest

def type_checker(value):
    msg = "cmdopt must specify a numeric type as typeNNN"
    if not value.startswith("type"):
        raise pytest.UsageError(msg)
    try:
        int(value[4:])
    except ValueError:
        raise pytest.UsageError(msg)

    return value

def pytest_addoption(parser):
    parser.addoption(
        "--cmdopt",
        action="store",
        default="type1",
        help="my option: type1 or type2",
        type=type_checker,
    )
```

이것으로 기본 패턴이 완성되었습니다. 하지만 테스트 밖에서 명령줄 옵션을 처리하고 다른 객체나 더 복잡한 객체를 전달하고 싶은 경우가 더 많습니다.

## 명령줄 옵션을 동적으로 추가하기

[`addopts`](../reference/reference.md#confval-addopts)를 사용하면 프로젝트에 명령줄 옵션을 정적으로 추가할 수 있습니다. 명령줄 인수가 처리되기 전에 동적으로 수정할 수도 있습니다.

```python
# installable external plugin
import sys

def pytest_load_initial_conftests(args):
    if "xdist" in sys.modules:  # pytest-xdist plugin
        import multiprocessing

        num = max(multiprocessing.cpu_count() / 2, 1)
        args[:] = ["-n", str(num)] + args
```

[xdist 플러그인](https://pypi.org/project/pytest-xdist)이 설치되어 있다면 이제 항상 CPU 수에 가까운 수의 하위 프로세스를 사용해 테스트를 실행합니다. 위의 conftest.py가 있는 빈 디렉터리에서 실행하면 다음과 같습니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 0 items

========================== no tests ran in 0.12s ===========================
```

## 명령줄 옵션에 따라 테스트 건너뛰기 제어하기

다음은 `pytest.mark.slow`로 마크된 테스트의 건너뛰기를 제어하는 `--runslow` 명령줄 옵션을 추가하는 `conftest.py` 파일입니다.

```python
# content of conftest.py

import pytest

def pytest_addoption(parser):
    parser.addoption(
        "--runslow", action="store_true", default=False, help="run slow tests"
    )

def pytest_configure(config):
    config.addinivalue_line("markers", "slow: mark test as slow to run")

def pytest_collection_modifyitems(config, items):
    if config.getoption("--runslow"):
        # --runslow given in cli: do not skip slow tests
        return
    skip_slow = pytest.mark.skip(reason="need --runslow option to run")
    for item in items:
        if item.get_closest_marker("slow"):
            item.add_marker(skip_slow)
```

이제 다음과 같은 테스트 모듈을 작성할 수 있습니다.

```python
# content of test_module.py
import pytest

def test_func_fast():
    pass

@pytest.mark.slow
def test_func_slow():
    pass
```

실행하면 “slow” 테스트를 건너뛴 것을 볼 수 있습니다.

```pytest
$ pytest -rs    # "-rs" means report details on the little 's'
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py .s                                                    [100%]

========================= short test summary info ==========================
SKIPPED [1] test_module.py:8: need --runslow option to run
======================= 1 passed, 1 skipped in 0.12s =======================
```

또는 `slow`로 마크된 테스트를 포함해 실행할 수 있습니다.

```pytest
$ pytest --runslow
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py ..                                                    [100%]

============================ 2 passed in 0.12s =============================
```

## 잘 통합된 assertion 헬퍼 작성하기

테스트에서 호출하는 테스트 헬퍼 함수가 있다면 `pytest.fail` 마커를 사용해 특정 메시지와 함께 테스트를 실패시킬 수 있습니다. 헬퍼 함수 어딘가에 `__tracebackhide__` 옵션을 설정하면 테스트 지원 함수가 트레이스백에 나타나지 않습니다. 예:

```python
# content of test_checkconfig.py
import pytest

def checkconfig(x):
    __tracebackhide__ = True
    if not hasattr(x, "config"):
        pytest.fail(f"not configured: {x}")

def test_something():
    checkconfig(42)
```

`__tracebackhide__` 설정은 `pytest`가 트레이스백을 표시하는 방식에 영향을 줍니다. [`--full-trace`](../reference/reference.md#cmdoption-full-trace) 명령줄 옵션을 지정하지 않는 한 `checkconfig` 함수는 표시되지 않습니다. 이 작은 함수를 실행해 보겠습니다.

```pytest
$ pytest -q test_checkconfig.py
F                                                                    [100%]
================================= FAILURES =================================
______________________________ test_something ______________________________

    def test_something():
>       checkconfig(42)
E       Failed: not configured: 42

test_checkconfig.py:11: Failed
========================= short test summary info ==========================
FAILED test_checkconfig.py::test_something - Failed: not configured: 42
1 failed in 0.12s
```

특정 예외만 숨기고 싶다면 `__tracebackhide__`를 `ExceptionInfo` 객체를 받는 콜러블로 설정할 수 있습니다. 예를 들어 예상하지 못한 예외 타입이 숨겨지지 않게 하는 데 사용할 수 있습니다.

```python
import operator

import pytest

class ConfigException(Exception):
    pass

def checkconfig(x):
    __tracebackhide__ = operator.methodcaller("errisinstance", ConfigException)
    if not hasattr(x, "config"):
        raise ConfigException(f"not configured: {x}")

def test_something():
    checkconfig(42)
```

이렇게 하면 관련 없는 예외(즉 assertion 헬퍼의 버그)의 예외 트레이스백이 숨겨지지 않습니다.

## pytest 실행 안에서 실행 중인지 감지하기

대개 테스트에서 호출되었을 때 애플리케이션 코드가 다르게 동작하도록 만드는 것은 좋지 않습니다. 하지만 애플리케이션 코드가 테스트에서 실행되고 있는지 반드시 알아내야 한다면 다음과 같이 할 수 있습니다.

```python
import os

if os.environ.get("PYTEST_VERSION") is not None:
    # Things you want to do if your code is called by pytest.
    ...
else:
    # Things you want to do if your code is not called by pytest.
    ...
```

## 테스트 보고서 헤더에 정보 추가하기

`pytest` 실행에서 추가 정보를 표시하는 것은 쉽습니다.

```python
# content of conftest.py

def pytest_report_header(config):
    return "project deps: mylib-1.1"
```

그러면 테스트 헤더에 문자열이 추가됩니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
project deps: mylib-1.1
rootdir: /home/sweet/project
collected 0 items

========================== no tests ran in 0.12s ===========================
```

여러 줄의 정보로 간주되는 문자열 리스트를 반환할 수도 있습니다. 필요한 경우 더 많은 정보를 표시하기 위해 `config.getoption('verbose')`를 고려할 수 있습니다.

```python
# content of conftest.py

def pytest_report_header(config):
    if config.get_verbosity() > 0:
        return ["info1: did you know that ...", "did you?"]
```

이렇게 하면 “–v”로 실행할 때만 정보가 추가되고

```pytest
$ pytest -v
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
info1: did you know that ...
did you?
rootdir: /home/sweet/project
collecting ... collected 0 items

========================== no tests ran in 0.12s ===========================
```

그냥 실행하면 아무것도 추가되지 않습니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 0 items

========================== no tests ran in 0.12s ===========================
```

## 테스트 실행 시간 프로파일링하기

느리게 실행되는 큰 테스트 스위트가 있다면 어떤 테스트가 가장 느린지 알아내고 싶을 수 있습니다. 인위적인 테스트 스위트를 만들어 보겠습니다.

```python
# content of test_some_are_slow.py
import time

def test_funcfast():
    time.sleep(0.1)

def test_funcslow1():
    time.sleep(0.2)

def test_funcslow2():
    time.sleep(0.3)
```

이제 어떤 테스트 함수가 가장 느리게 실행되는지 프로파일링할 수 있습니다.

```pytest
$ pytest --durations=3
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 3 items

test_some_are_slow.py ...                                            [100%]

=========================== slowest 3 durations ============================
0.30s call     test_some_are_slow.py::test_funcslow2
0.20s call     test_some_are_slow.py::test_funcslow1
0.10s call     test_some_are_slow.py::test_funcfast
============================ 3 passed in 0.12s =============================
```

## 점진적 테스트 - 테스트 단계

때로는 일련의 테스트 단계로 구성된 테스트 상황이 있을 수 있습니다. 한 단계가 실패하면 이후 단계도 모두 실패할 것으로 예상되고 트레이스백에서 얻을 정보도 없으므로 더 실행하는 것은 의미가 없습니다. 다음은 클래스에 사용할 `incremental` 마커를 도입하는 간단한 `conftest.py` 파일입니다.

```python
# content of conftest.py

import pytest

# store history of failures per test class name and per index in parametrize (if parametrize used)
_test_failed_incremental: dict[str, dict[tuple[int, ...], str]] = {}

def pytest_runtest_makereport(item, call):
    if item.get_closest_marker("incremental"):
        # incremental marker is used
        if call.excinfo is not None:
            # the test has failed
            # retrieve the class name of the test
            cls_name = str(item.cls)
            # retrieve the index of the test (if parametrize is used in combination with incremental)
            parametrize_index = (
                tuple(item.callspec.indices.values())
                if hasattr(item, "callspec")
                else ()
            )
            # retrieve the name of the test function
            test_name = item.originalname or item.name
            # store in _test_failed_incremental the original name of the failed test
            _test_failed_incremental.setdefault(cls_name, {}).setdefault(
                parametrize_index, test_name
            )

def pytest_runtest_setup(item):
    if item.get_closest_marker("incremental"):
        # retrieve the class name of the test
        cls_name = str(item.cls)
        # check if a previous test has failed for this class
        if cls_name in _test_failed_incremental:
            # retrieve the index of the test (if parametrize is used in combination with incremental)
            parametrize_index = (
                tuple(item.callspec.indices.values())
                if hasattr(item, "callspec")
                else ()
            )
            # retrieve the name of the first test function to fail for this class name and index
            test_name = _test_failed_incremental[cls_name].get(parametrize_index, None)
            # if name found, test has failed for the combination of class name & test name
            if test_name is not None:
                pytest.xfail(f"previous test failed ({test_name})")
```

이 두 훅 구현은 함께 동작해 클래스에서 incremental로 마크된 테스트를 중단합니다. 다음은 테스트 모듈의 예입니다.

```python
# content of test_step.py

import pytest

@pytest.mark.incremental
class TestUserHandling:
    def test_login(self):
        pass

    def test_modification(self):
        assert 0

    def test_deletion(self):
        pass

def test_normal():
    pass
```

이를 실행하면 다음과 같습니다.

```pytest
$ pytest -rx
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items

test_step.py .Fx.                                                    [100%]

================================= FAILURES =================================
____________________ TestUserHandling.test_modification ____________________

self = <test_step.TestUserHandling object at 0xdeadbeef0001>

    def test_modification(self):
>       assert 0
E       assert 0

test_step.py:11: AssertionError
========================= short test summary info ==========================
XFAIL at setup of test_step.py::TestUserHandling::test_deletion - previous test failed (test_modification)
================== 1 failed, 2 passed, 1 xfailed in 0.12s ==================
```

`test_modification`이 실패했으므로 `test_deletion`이 실행되지 않은 것을 볼 수 있습니다. 이는 “예상된 실패”로 보고됩니다.

## 패키지/디렉터리 수준 픽스처(준비)

테스트 디렉터리가 중첩되어 있다면 해당 디렉터리의 `conftest.py` 파일에 픽스처 함수를 두어 디렉터리별 픽스처 스코프를 만들 수 있습니다. xUnit의 준비/정리 개념에 해당하는 [autouse 픽스처](../how-to/fixtures.md#autouse-fixtures)를 포함해 모든 종류의 픽스처를 사용할 수 있습니다. 하지만 암묵적으로 실행되는 준비/정리 함수에 의존하기보다, 특히 그런 함수가 실제 테스트에서 멀리 떨어져 있다면, 테스트나 테스트 클래스에서 픽스처를 명시적으로 참조하는 것을 권장합니다.

다음은 디렉터리에서 `db` 픽스처를 사용할 수 있게 하는 예입니다.

```python
# content of a/conftest.py
import pytest

class DB:
    pass

@pytest.fixture(scope="package")
def db():
    return DB()
```

그리고 그 디렉터리의 테스트 모듈:

```python
# content of a/test_db.py
def test_a1(db):
    assert 0, db  # to show value
```

다른 테스트 모듈:

```python
# content of a/test_db2.py
def test_a2(db):
    assert 0, db  # to show value
```

그리고 `db` 픽스처를 볼 수 없는 형제 디렉터리의 모듈:

```python
# content of b/test_error.py
def test_root(db):  # no db here, will error out
    pass
```

다음과 같이 실행할 수 있습니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 7 items

a/test_db.py F                                                       [ 14%]
a/test_db2.py F                                                      [ 28%]
b/test_error.py E                                                    [ 42%]
test_step.py .Fx.                                                    [100%]

================================== ERRORS ==================================
_______________________ ERROR at setup of test_root ________________________
file /home/sweet/project/b/test_error.py, line 1
  def test_root(db):  # no db here, will error out
E       fixture 'db' not found
>       available fixtures: cache, capfd, capfdbinary, caplog, capsys, capsysbinary, capteesys, doctest_namespace, monkeypatch, pytestconfig, record_property, record_testsuite_property, record_xml_attribute, recwarn, subtests, tmp_path, tmp_path_factory, tmpdir, tmpdir_factory
>       use 'pytest --fixtures [testpath]' for help on them.

/home/sweet/project/b/test_error.py:1
================================= FAILURES =================================
_________________________________ test_a1 __________________________________

db = <conftest.DB object at 0xdeadbeef0002>

    def test_a1(db):
>       assert 0, db  # to show value
        ^^^^^^^^^^^^
E       AssertionError: <conftest.DB object at 0xdeadbeef0002>
E       assert 0

a/test_db.py:2: AssertionError
_________________________________ test_a2 __________________________________

db = <conftest.DB object at 0xdeadbeef0002>

    def test_a2(db):
>       assert 0, db  # to show value
        ^^^^^^^^^^^^
E       AssertionError: <conftest.DB object at 0xdeadbeef0002>
E       assert 0

a/test_db2.py:2: AssertionError
____________________ TestUserHandling.test_modification ____________________

self = <test_step.TestUserHandling object at 0xdeadbeef0003>

    def test_modification(self):
>       assert 0
E       assert 0

test_step.py:11: AssertionError
========================= short test summary info ==========================
FAILED a/test_db.py::test_a1 - AssertionError: <conftest.DB object at 0x7...
FAILED a/test_db2.py::test_a2 - AssertionError: <conftest.DB object at 0x...
FAILED test_step.py::TestUserHandling::test_modification - assert 0
ERROR b/test_error.py::test_root
============= 3 failed, 2 passed, 1 xfailed, 1 error in 0.12s ==============
```

`a` 디렉터리의 두 테스트 모듈은 같은 `db` 픽스처 인스턴스를 보지만, 형제 디렉터리 `b`의 테스트는 볼 수 없습니다. 물론 그 형제 디렉터리의 `conftest.py` 파일에도 `db` 픽스처를 정의할 수 있습니다. 각 픽스처는 실제로 필요한 테스트가 있을 때만 인스턴스가 만들어진다는 점에 유의하세요(첫 번째 테스트가 실행되기 전에 항상 실행되는 “autouse” 픽스처를 사용하는 경우는 예외입니다).

## 테스트 보고서/실패 후처리하기

테스트 보고서를 후처리하고 싶고 실행 환경에 접근해야 한다면, 테스트 “보고서” 객체가 만들어지기 직전에 호출되는 훅을 구현할 수 있습니다. 여기서는 실패한 모든 테스트 호출을 기록하고, 후처리 중에 조회하거나 살펴보고 싶은 경우를 위해 (테스트가 사용했다면) 픽스처에도 접근합니다. 이 예에서는 `failures` 파일에 정보를 조금 기록하기만 합니다.

```python
# content of conftest.py

import os.path

import pytest

@pytest.hookimpl(wrapper=True, tryfirst=True)
def pytest_runtest_makereport(item, call):
    # execute all other hooks to obtain the report object
    rep = yield

    # we only look at actual failing test calls, not setup/teardown
    if rep.when == "call" and rep.failed:
        mode = "a" if os.path.exists("failures") else "w"
        with open("failures", mode, encoding="utf-8") as f:
            # let's also access a fixture for the fun of it
            if "tmp_path" in item.fixturenames:
                extra = " ({})".format(item.funcargs["tmp_path"])
            else:
                extra = ""

            f.write(rep.nodeid + extra + "\n")

    return rep
```

그런 다음 실패하는 테스트가 있고

```python
# content of test_module.py
def test_fail1(tmp_path):
    assert 0

def test_fail2():
    assert 0
```

실행하면

```pytest
$ pytest test_module.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py FF                                                    [100%]

================================= FAILURES =================================
________________________________ test_fail1 ________________________________

tmp_path = PosixPath('PYTEST_TMPDIR/test_fail10')

    def test_fail1(tmp_path):
>       assert 0
E       assert 0

test_module.py:2: AssertionError
________________________________ test_fail2 ________________________________

    def test_fail2():
>       assert 0
E       assert 0

test_module.py:6: AssertionError
========================= short test summary info ==========================
FAILED test_module.py::test_fail1 - assert 0
FAILED test_module.py::test_fail2 - assert 0
============================ 2 failed in 0.12s =============================
```

실패한 테스트 id가 들어 있는 “failures” 파일이 생깁니다.

```bash
$ cat failures
test_module.py::test_fail1 (PYTEST_TMPDIR/test_fail10)
test_module.py::test_fail2
```

## 픽스처에서 테스트 결과 정보 사용하기

픽스처 파이널라이저에서 테스트 결과 보고서를 사용할 수 있게 하고 싶다면, 로컬 플러그인으로 구현한 다음의 작은 예제를 참고하세요.

```python
# content of conftest.py
import pytest
from pytest import StashKey, CollectReport

phase_report_key = StashKey[dict[str, CollectReport]]()

@pytest.hookimpl(wrapper=True, tryfirst=True)
def pytest_runtest_makereport(item, call):
    # execute all other hooks to obtain the report object
    rep = yield

    # store test results for each phase of a call, which can
    # be "setup", "call", "teardown"
    item.stash.setdefault(phase_report_key, {})[rep.when] = rep

    return rep

@pytest.fixture
def something(request):
    yield
    # request.node is an "item" because we use the default
    # "function" scope
    report = request.node.stash[phase_report_key]
    if report["setup"].failed:
        print("setting up a test failed", request.node.nodeid)
    elif report["setup"].skipped:
        print("setting up a test skipped", request.node.nodeid)
    elif ("call" not in report) or report["call"].failed:
        print("executing test failed or skipped", request.node.nodeid)
```

그런 다음 실패하는 테스트가 있고

```python
# content of test_module.py

import pytest

@pytest.fixture
def other():
    assert 0

def test_setup_fails(something, other):
    pass

def test_call_fails(something):
    assert 0

def test_fail2():
    assert 0
```

실행하면 다음과 같습니다.

```pytest
$ pytest -s test_module.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 3 items

test_module.py Esetting up a test failed test_module.py::test_setup_fails
Fexecuting test failed or skipped test_module.py::test_call_fails
F

================================== ERRORS ==================================
____________________ ERROR at setup of test_setup_fails ____________________

    @pytest.fixture
    def other():
>       assert 0
E       assert 0

test_module.py:7: AssertionError
================================= FAILURES =================================
_____________________________ test_call_fails ______________________________

something = None

    def test_call_fails(something):
>       assert 0
E       assert 0

test_module.py:15: AssertionError
________________________________ test_fail2 ________________________________

    def test_fail2():
>       assert 0
E       assert 0

test_module.py:19: AssertionError
========================= short test summary info ==========================
FAILED test_module.py::test_call_fails - assert 0
FAILED test_module.py::test_fail2 - assert 0
ERROR test_module.py::test_setup_fails - assert 0
======================== 2 failed, 1 error in 0.12s ========================
```

픽스처 파이널라이저가 정확한 보고 정보를 사용할 수 있었다는 것을 볼 수 있습니다.

## `PYTEST_CURRENT_TEST` 환경 변수

때로는 테스트 세션이 멈췄는데 어떤 테스트가 멈췄는지 쉽게 알아낼 방법이 없을 수 있습니다. 예를 들어 pytest를 조용한 모드([`-q`](../reference/reference.md#cmdoption-q))로 실행했거나 콘솔 출력에 접근할 수 없는 경우입니다. 문제가 산발적으로만 발생하는, 이른바 “불안정한(flaky)” 테스트라면 특히 문제가 됩니다.

`pytest`는 테스트를 실행할 때 [`PYTEST_CURRENT_TEST`](../reference/reference.md#envvar-PYTEST_CURRENT_TEST) 환경 변수를 설정합니다. 필요하면 프로세스 모니터링 유틸리티나 [psutil](https://pypi.org/project/psutil) 같은 라이브러리로 이 변수를 살펴보고 어떤 테스트가 멈췄는지 알아낼 수 있습니다.

```python
import psutil

for pid in psutil.pids():
    environ = psutil.Process(pid).environ()
    if "PYTEST_CURRENT_TEST" in environ:
        print(f'pytest process {pid} running: {environ["PYTEST_CURRENT_TEST"]}')
```

테스트 세션 동안 pytest는 `PYTEST_CURRENT_TEST`를 현재 테스트의 [nodeid](../how-to/usage.md#nodeids)와 현재 단계로 설정합니다. 단계는 `setup`, `call`, `teardown` 중 하나입니다.

예를 들어 `foo_module.py`의 `test_foo`라는 테스트 함수 하나를 실행하면 `PYTEST_CURRENT_TEST`는 다음 값으로 설정됩니다.

1. `foo_module.py::test_foo (setup)`
2. `foo_module.py::test_foo (call)`
3. `foo_module.py::test_foo (teardown)`

이 순서대로 설정됩니다.

참고

`PYTEST_CURRENT_TEST`의 내용은 사람이 읽기 위한 것이며 실제 형식은 릴리스 사이에(심지어 버그 수정 릴리스에서도) 바뀔 수 있으므로 스크립트나 자동화에서 의존해서는 안 됩니다.

## pytest 동결하기

최종 사용자에게 배포하기 위해 [PyInstaller](https://pyinstaller.readthedocs.io) 같은 도구로 애플리케이션을 동결(freeze)한다면, 테스트 러너도 함께 패키징하고 동결된 애플리케이션으로 테스트를 실행하는 것이 좋습니다. 이렇게 하면 의존성이 실행 파일에 포함되지 않는 것과 같은 패키징 오류를 일찍 발견할 수 있습니다. 또한 사용자에게 테스트 파일을 보내 사용자의 컴퓨터에서 실행하게 할 수 있으므로, 재현하기 어려운 버그에 대한 정보를 더 얻는 데 유용할 수 있습니다.

다행히 최근 `PyInstaller` 릴리스에는 이미 pytest용 사용자 지정 훅이 있습니다. 하지만 `cx_freeze`나 `py2exe` 같은 다른 도구로 실행 파일을 동결한다면, `pytest.freeze_includes()`를 사용해 내부 pytest 모듈의 전체 목록을 얻을 수 있습니다. 다만 내부 모듈을 찾도록 도구를 설정하는 방법은 도구마다 다릅니다.

pytest 러너를 별도의 실행 파일로 동결하는 대신, 프로그램을 시작할 때 인수를 영리하게 처리해 동결된 프로그램이 pytest 러너로 동작하게 할 수 있습니다. 이렇게 하면 실행 파일을 하나만 둘 수 있어 대개 더 편리합니다. pytest가 사용하는 플러그인 탐색 메커니즘([엔트리 포인트](../how-to/writing_plugins.md#pip-installable-plugins))은 동결된 실행 파일에서는 동작하지 않으므로 pytest가 서드파티 플러그인을 자동으로 찾을 수 없다는 점에 유의하세요. `pytest-timeout` 같은 서드파티 플러그인을 포함하려면 명시적으로 임포트해 pytest.main에 전달해야 합니다.

```python
# contents of app_main.py
import sys

import pytest_timeout  # Third party plugin

if len(sys.argv) > 1 and sys.argv[1] == "--pytest":
    import pytest

    sys.exit(pytest.main(sys.argv[2:], plugins=[pytest_timeout]))
else:
    # normal application execution: at this point argv can be parsed
    # by your argument-parsing library of choice as usual
    ...
```

이렇게 하면 표준 `pytest` 명령줄 옵션으로 동결된 애플리케이션을 사용해 테스트를 실행할 수 있습니다.

```bash
./app_main --pytest --verbose --tb=long --junit=xml=results.xml test-suite/
```
