<!-- 원문: https://docs.pytest.org/en/stable/example/parametrize.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트 매개변수화하기

`pytest`를 사용하면 테스트 함수를 쉽게 매개변수화할 수 있습니다. 기본적인 문서는 [픽스처와 테스트 함수를 매개변수화하는 방법](../how-to/parametrize.md#parametrize-basics)을 참고하세요.

아래에서는 내장 메커니즘을 사용하는 몇 가지 예제를 제공합니다.

## 명령줄에 따라 매개변수 조합 생성하기

서로 다른 계산 매개변수로 테스트를 실행하고, 매개변수 범위는 명령줄 인수로 결정하고 싶다고 해 보겠습니다. 먼저 (아무것도 하지 않는) 간단한 계산 테스트를 작성합니다.

```python
# content of test_compute.py

def test_compute(param1):
    assert param1 < 4
```

이제 다음과 같은 테스트 설정을 추가합니다.

```python
# content of conftest.py

def pytest_addoption(parser):
    parser.addoption("--all", action="store_true", help="run all combinations")

def pytest_generate_tests(metafunc):
    if "param1" in metafunc.fixturenames:
        if metafunc.config.getoption("all"):
            end = 5
        else:
            end = 2
        metafunc.parametrize("param1", range(end))
```

이는 `--all`을 전달하지 않으면 테스트 2개만 실행한다는 뜻입니다.

```pytest
$ pytest -q test_compute.py
..                                                                   [100%]
2 passed in 0.12s
```

계산을 두 번만 실행하므로 점이 두 개 보입니다. 이제 전부 실행해 보겠습니다.

```pytest
$ pytest -q --all
....F                                                                [100%]
================================= FAILURES =================================
_____________________________ test_compute[4] ______________________________

param1 = 4

    def test_compute(param1):
>       assert param1 < 4
E       assert 4 < 4

test_compute.py:4: AssertionError
========================= short test summary info ==========================
FAILED test_compute.py::test_compute[4] - assert 4 < 4
1 failed, 4 passed in 0.12s
```

예상대로 `param1` 값의 전체 범위를 실행하면 마지막 값에서 오류가 발생합니다.

## 테스트 ID를 위한 여러 옵션

pytest는 매개변수화된 테스트의 각 값 집합에 대해 테스트 ID가 되는 문자열을 만듭니다. 이 ID는 [`-k`](../reference/reference.md#cmdoption-k)와 함께 사용해 실행할 특정 케이스를 선택할 수 있으며, 실패했을 때 어느 케이스인지 식별해 주기도 합니다. [`--collect-only`](../reference/reference.md#cmdoption-collect-only)와 함께 pytest를 실행하면 생성된 ID를 볼 수 있습니다.

숫자, 문자열, 불리언, None은 일반적인 문자열 표현이 테스트 ID에 사용됩니다. 다른 객체에 대해서는 pytest가 인수 이름을 바탕으로 문자열을 만듭니다.

```python
# content of test_time.py

from datetime import datetime, timedelta

import pytest

testdata = [
    (datetime(2001, 12, 12), datetime(2001, 12, 11), timedelta(1)),
    (datetime(2001, 12, 11), datetime(2001, 12, 12), timedelta(-1)),
]

@pytest.mark.parametrize("a,b,expected", testdata)
def test_timedistance_v0(a, b, expected):
    diff = a - b
    assert diff == expected

@pytest.mark.parametrize("a,b,expected", testdata, ids=["forward", "backward"])
def test_timedistance_v1(a, b, expected):
    diff = a - b
    assert diff == expected

def idfn(val):
    if isinstance(val, (datetime,)):
        # note this wouldn't show any hours/minutes/seconds
        return val.strftime("%Y%m%d")

@pytest.mark.parametrize("a,b,expected", testdata, ids=idfn)
def test_timedistance_v2(a, b, expected):
    diff = a - b
    assert diff == expected

@pytest.mark.parametrize(
    "a,b,expected",
    [
        pytest.param(
            datetime(2001, 12, 12), datetime(2001, 12, 11), timedelta(1), id="forward"
        ),
        pytest.param(
            datetime(2001, 12, 11), datetime(2001, 12, 12), timedelta(-1), id="backward"
        ),
    ],
)
def test_timedistance_v3(a, b, expected):
    diff = a - b
    assert diff == expected
```

`test_timedistance_v0`에서는 pytest가 테스트 ID를 생성하게 합니다.

`test_timedistance_v1`에서는 테스트 ID로 사용할 문자열의 리스트를 `ids`로 지정했습니다. 간결하지만 유지보수하기 번거로울 수 있습니다.

`test_timedistance_v2`에서는 테스트 ID의 일부가 될 문자열 표현을 생성하는 함수를 `ids`로 지정했습니다. 따라서 `datetime` 값에는 `idfn`이 생성한 레이블이 사용되지만, `timedelta` 객체에는 레이블을 생성하지 않았으므로 여전히 기본 pytest 표현이 사용됩니다.

```pytest
$ pytest test_time.py --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 8 items

<Dir parametrize.rst-216>
  <Module test_time.py>
    <Function test_timedistance_v0[a0-b0-expected0]>
    <Function test_timedistance_v0[a1-b1-expected1]>
    <Function test_timedistance_v1[forward]>
    <Function test_timedistance_v1[backward]>
    <Function test_timedistance_v2[20011212-20011211-expected0]>
    <Function test_timedistance_v2[20011211-20011212-expected1]>
    <Function test_timedistance_v3[forward]>
    <Function test_timedistance_v3[backward]>

======================== 8 tests collected in 0.12s ========================
```

`test_timedistance_v3`에서는 테스트 ID를 따로 나열하지 않고 [`pytest.param()`](../reference/reference.md#pytest.param "pytest.param")을 사용해 실제 데이터와 함께 지정했습니다.

## “testscenarios”를 간단히 옮긴 예제

다음은 표준 unittest 프레임워크용으로 Robert Collins가 만든 애드온인 [testscenarios](https://pypi.org/project/testscenarios)로 설정한 테스트를 실행하도록 간단히 옮긴 것입니다. pytest의 [`Metafunc.parametrize`](../reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")에 맞는 올바른 인수를 만들기 위해 조금만 작업하면 됩니다.

```python
# content of test_scenarios.py

def pytest_generate_tests(metafunc):
    idlist = []
    argvalues = []
    for scenario in metafunc.cls.scenarios:
        idlist.append(scenario[0])
        items = scenario[1].items()
        argnames = [x[0] for x in items]
        argvalues.append([x[1] for x in items])
    metafunc.parametrize(argnames, argvalues, ids=idlist, scope="class")

scenario1 = ("basic", {"attribute": "value"})
scenario2 = ("advanced", {"attribute": "value2"})

class TestSampleWithScenarios:
    scenarios = [scenario1, scenario2]

    def test_demo1(self, attribute):
        assert isinstance(attribute, str)

    def test_demo2(self, attribute):
        assert isinstance(attribute, str)
```

이는 완전히 독립적인 예제이며 다음과 같이 실행할 수 있습니다.

```pytest
$ pytest test_scenarios.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items

test_scenarios.py ....                                               [100%]

============================ 4 passed in 0.12s =============================
```

테스트를 수집하기만 해도 테스트 함수의 변형으로 ‘advanced’와 ‘basic’을 볼 수 있습니다.

```pytest
$ pytest --collect-only test_scenarios.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 4 items

<Dir parametrize.rst-216>
  <Module test_scenarios.py>
    <Class TestSampleWithScenarios>
      <Function test_demo1[basic]>
      <Function test_demo2[basic]>
      <Function test_demo1[advanced]>
      <Function test_demo2[advanced]>

======================== 4 tests collected in 0.12s ========================
```

`metafunc.parametrize()`에 시나리오 값을 클래스 스코프로 간주해야 한다고 알려 준 점에 유의하세요. pytest-2.3에서는 이렇게 하면 자원에 기반한 순서로 실행됩니다.

## 매개변수화된 자원의 준비 미루기

테스트 함수의 매개변수화는 수집 시점에 이루어집니다. DB 연결이나 하위 프로세스처럼 비용이 많이 드는 자원은 실제 테스트를 실행할 때만 준비하는 것이 좋습니다. 다음은 이를 구현하는 간단한 예제입니다. 이 테스트에는 `db` 객체 픽스처가 필요합니다.

```python
# content of test_backends.py

import pytest

def test_db_initialized(db):
    # a dummy test
    if db.__class__.__name__ == "DB2":
        pytest.fail("deliberately failing for demo purposes")
```

이제 `test_db_initialized` 함수의 호출을 두 번 생성하고, 실제 테스트 호출에 사용할 데이터베이스 객체를 만드는 팩토리도 구현하는 테스트 설정을 추가할 수 있습니다.

```python
# content of conftest.py
import pytest

def pytest_generate_tests(metafunc):
    if "db" in metafunc.fixturenames:
        metafunc.parametrize("db", ["d1", "d2"], indirect=True)

class DB1:
    "one database object"

class DB2:
    "alternative database object"

@pytest.fixture
def db(request):
    if request.param == "d1":
        return DB1()
    elif request.param == "d2":
        return DB2()
    else:
        raise ValueError("invalid internal test config")
```

먼저 수집 시점에 어떻게 보이는지 살펴보겠습니다.

```pytest
$ pytest test_backends.py --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

<Dir parametrize.rst-216>
  <Module test_backends.py>
    <Function test_db_initialized[d1]>
    <Function test_db_initialized[d2]>

======================== 2 tests collected in 0.12s ========================
```

그런 다음 테스트를 실행하면 다음과 같습니다.

```pytest
$ pytest -q test_backends.py
.F                                                                   [100%]
================================= FAILURES =================================
_________________________ test_db_initialized[d2] __________________________

db = <conftest.DB2 object at 0xdeadbeef0001>

    def test_db_initialized(db):
        # a dummy test
        if db.__class__.__name__ == "DB2":
>           pytest.fail("deliberately failing for demo purposes")
E           Failed: deliberately failing for demo purposes

test_backends.py:8: Failed
========================= short test summary info ==========================
FAILED test_backends.py::test_db_initialized[d2] - Failed: deliberately f...
1 failed, 1 passed in 0.12s
```

`db == "DB1"`인 첫 번째 호출은 통과했지만 `db == "DB2"`인 두 번째 호출은 실패했습니다. `db` 픽스처 함수는 준비 단계에서 각 DB 값의 인스턴스를 만들었고, `pytest_generate_tests`는 수집 단계에서 그에 맞는 `test_db_initialized` 호출 두 개를 생성했습니다.

## 간접 매개변수화

테스트를 매개변수화할 때 `indirect=True` 매개변수를 사용하면, 값을 테스트에 전달하기 전에 픽스처가 먼저 받도록 테스트를 매개변수화할 수 있습니다.

```python
import pytest

@pytest.fixture
def fixt(request):
    return request.param * 3

@pytest.mark.parametrize("fixt", ["a", "b"], indirect=True)
def test_indirect(fixt):
    assert len(fixt) == 3
```

예를 들어 비용이 더 많이 드는 준비 단계를 수집 시점에 실행하는 대신, 픽스처에서 테스트 실행 시점에 수행하는 데 사용할 수 있습니다.

참고

픽스처가 사용하는 `request` 인수는 pytest의 내장 [`FixtureRequest`](../reference/reference.md#pytest.FixtureRequest "pytest.FixtureRequest") 픽스처입니다. 간접 매개변수화에서는 테스트 매개변수에 제공한 값이 픽스처에 전달되며 `request.param`으로 사용할 수 있습니다.

자세한 내용은 [픽스처 매개변수화하기](../how-to/fixtures.md#fixture-parametrize)를 참고하세요.

## 특정 인수에 indirect 적용하기

매개변수화에서 둘 이상의 인수 이름을 사용하는 경우가 매우 많습니다. 특정 인수에만 `indirect` 매개변수를 적용할 수도 있습니다. 인수 이름의 리스트나 튜플을 `indirect`에 전달하면 됩니다. 아래 예제에는 `x`와 `y` 두 픽스처를 사용하는 `test_indirect` 함수가 있습니다. 여기서는 픽스처 `x`의 이름이 들어 있는 리스트를 indirect에 전달합니다. indirect 매개변수는 이 인수에만 적용되며, 값 `a`가 해당 픽스처 함수에 전달됩니다.

```python
# content of test_indirect_list.py

import pytest

@pytest.fixture(scope="function")
def x(request):
    return request.param * 3

@pytest.fixture(scope="function")
def y(request):
    return request.param * 2

@pytest.mark.parametrize("x, y", [("a", "b")], indirect=["x"])
def test_indirect(x, y):
    assert x == "aaa"
    assert y == "b"
```

이 테스트의 결과는 성공입니다.

```pytest
$ pytest -v test_indirect_list.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 1 item

test_indirect_list.py::test_indirect[a-b] PASSED                     [100%]

============================ 1 passed in 0.12s =============================
```

## 클래스별 설정으로 테스트 메서드 매개변수화하기

다음은 Michael Foord의 [unittest parametrizer](https://github.com/testing-cabal/unittest-ext/blob/master/params.py)와 비슷한 매개변수화 방식을 훨씬 적은 코드로 구현한 `pytest_generate_tests` 함수의 예입니다.

```python
# content of ./test_parametrize.py
import pytest

def pytest_generate_tests(metafunc):
    # called once per each test function
    funcarglist = metafunc.cls.params[metafunc.function.__name__]
    argnames = sorted(funcarglist[0])
    metafunc.parametrize(
        argnames, [[funcargs[name] for name in argnames] for funcargs in funcarglist]
    )

class TestClass:
    # a map specifying multiple argument sets for a test method
    params = {
        "test_equals": [dict(a=1, b=2), dict(a=3, b=3)],
        "test_zerodivision": [dict(a=1, b=0)],
    }

    def test_equals(self, a, b):
        assert a == b

    def test_zerodivision(self, a, b):
        with pytest.raises(ZeroDivisionError):
            a / b
```

이 테스트 생성기는 각 테스트 함수에 어떤 인수 집합을 사용할지 지정하는 클래스 수준의 정의를 조회합니다. 실행해 보겠습니다.

```pytest
$ pytest -q
F..                                                                  [100%]
================================= FAILURES =================================
________________________ TestClass.test_equals[1-2] ________________________

self = <test_parametrize.TestClass object at 0xdeadbeef0002>, a = 1, b = 2

    def test_equals(self, a, b):
>       assert a == b
E       assert 1 == 2

test_parametrize.py:21: AssertionError
========================= short test summary info ==========================
FAILED test_parametrize.py::TestClass::test_equals[1-2] - assert 1 == 2
1 failed, 2 passed in 0.12s
```

## 여러 픽스처를 사용한 매개변수화

다음은 서로 다른 Python 인터프리터 사이에서 객체의 직렬화를 테스트하는 데 매개변수화된 테스트를 사용한 실제 사례를 간추린 것입니다. 세 인수에 대해 서로 다른 인수 집합으로 실행할 `test_basic_objects` 함수를 정의합니다.

- `python1`: 첫 번째 Python 인터프리터. 객체를 파일로 pickle-dump하기 위해 실행합니다
- `python2`: 두 번째 인터프리터. 파일에서 객체를 pickle-load하기 위해 실행합니다
- `obj`: 덤프/로드할 객체

```python
"""Module containing a parametrized tests testing cross-python serialization
via the pickle module."""

from __future__ import annotations

import shutil
import subprocess
import textwrap

import pytest

pythonlist = ["python3.11", "python3.12", "python3.13"]

@pytest.fixture(params=pythonlist)
def python1(request, tmp_path):
    picklefile = tmp_path / "data.pickle"
    return Python(request.param, picklefile)

@pytest.fixture(params=pythonlist)
def python2(request, python1):
    return Python(request.param, python1.picklefile)

class Python:
    def __init__(self, version, picklefile):
        self.pythonpath = shutil.which(version)
        if not self.pythonpath:
            pytest.skip(f"{version!r} not found")
        self.picklefile = picklefile

    def dumps(self, obj):
        dumpfile = self.picklefile.with_name("dump.py")
        dumpfile.write_text(
            textwrap.dedent(
                rf"""
                import pickle
                f = open({str(self.picklefile)!r}, 'wb')
                s = pickle.dump({obj!r}, f, protocol=2)
                f.close()
                """
            )
        )
        subprocess.run((self.pythonpath, str(dumpfile)), check=True)

    def load_and_is_true(self, expression):
        loadfile = self.picklefile.with_name("load.py")
        loadfile.write_text(
            textwrap.dedent(
                rf"""
                import pickle
                f = open({str(self.picklefile)!r}, 'rb')
                obj = pickle.load(f)
                f.close()
                res = eval({expression!r})
                if not res:
                    raise SystemExit(1)
                """
            )
        )
        print(loadfile)
        subprocess.run((self.pythonpath, str(loadfile)), check=True)

@pytest.mark.parametrize("obj", [42, {}, {1: 3}])
def test_basic_objects(python1, python2, obj):
    python1.dumps(obj)
    python2.load_and_is_true(f"obj == {obj}")
```

모든 Python 인터프리터가 설치되어 있지 않으면 실행했을 때 일부를 건너뛰고, 그렇지 않으면 모든 조합(인터프리터 3개 x 인터프리터 3개 x 직렬화/역직렬화할 객체 3개)을 실행합니다.

```pytest
. $ pytest -rs -q multipython.py
ssssssssssssssssssssssss...                                          [100%]
========================= short test summary info ==========================
SKIPPED [12] multipython.py:67: 'python3.11' not found
SKIPPED [12] multipython.py:67: 'python3.12' not found
3 passed, 24 skipped in 0.12s
```

## 선택적 구현/임포트의 매개변수화

주어진 API의 여러 구현 결과를 비교하고 싶다면, 이미 임포트된 구현을 받고 구현을 임포트할 수 없거나 사용할 수 없는 경우 건너뛰는 테스트 함수를 작성할 수 있습니다. “기본” 구현이 있고 (최적화되었을 수도 있는) 다른 구현은 비슷한 결과를 제공해야 한다고 해 보겠습니다.

```python
# content of conftest.py

import pytest

@pytest.fixture(scope="session")
def basemod(request):
    return pytest.importorskip("base")

@pytest.fixture(scope="session", params=["opt1", "opt2"])
def optmod(request):
    return pytest.importorskip(request.param)
```

다음은 간단한 함수의 기본 구현입니다.

```python
# content of base.py
def func1():
    return 1
```

그리고 최적화된 버전입니다.

```python
# content of opt1.py
def func1():
    return 1.0001
```

마지막으로 작은 테스트 모듈입니다.

```python
# content of test_module.py

def test_func1(basemod, optmod):
    assert round(basemod.func1(), 3) == round(optmod.func1(), 3)
```

건너뜀 보고를 활성화하고 실행하면 다음과 같습니다.

```pytest
$ pytest -rs test_module.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py .s                                                    [100%]

========================= short test summary info ==========================
SKIPPED [1] test_module.py:3: could not import 'opt2': No module named 'opt2'
======================= 1 passed, 1 skipped in 0.12s =======================
```

`opt2` 모듈이 없으므로 `test_func1`의 두 번째 테스트 실행을 건너뛴 것을 볼 수 있습니다. 몇 가지 참고 사항은 다음과 같습니다.

- `conftest.py` 파일의 픽스처 함수는 “세션 스코프”입니다. 두 번 이상 임포트할 필요가 없기 때문입니다
- 테스트 함수가 여러 개이고 건너뛴 임포트가 있으면 보고서에서 `[1]` 숫자가 증가하는 것을 볼 수 있습니다
- 테스트 함수에 [@pytest.mark.parametrize](../how-to/parametrize.md#pytest-mark-parametrize) 방식의 매개변수화를 적용해 입력/출력 값도 매개변수화할 수 있습니다.

## 개별 매개변수화된 테스트에 마크나 테스트 ID 설정하기

`pytest.param`을 사용하면 개별 매개변수화된 테스트에 마크를 적용하거나 테스트 ID를 설정할 수 있습니다. 예를 들면 다음과 같습니다.

```python
# content of test_pytest_param_example.py
import pytest

@pytest.mark.parametrize(
    "test_input,expected",
    [
        ("3+5", 8),
        pytest.param("1+7", 8, marks=pytest.mark.basic),
        pytest.param("2+4", 6, marks=pytest.mark.basic, id="basic_2+4"),
        pytest.param(
            "6*9", 42, marks=[pytest.mark.basic, pytest.mark.xfail], id="basic_6*9"
        ),
    ],
)
def test_eval(test_input, expected):
    assert eval(test_input) == expected
```

이 예제에는 매개변수화된 테스트가 4개 있습니다. 첫 번째 테스트를 제외한 나머지 세 매개변수화된 테스트는 사용자 지정 마커 `basic`으로 마크하고, 네 번째 테스트에는 내장 마크 `xfail`도 사용해 이 테스트가 실패할 것으로 예상됨을 나타냅니다. 명확히 하기 위해 일부 테스트에는 테스트 id를 설정합니다.

그런 다음 상세 모드에서 `basic` 마커만 지정해 `pytest`를 실행합니다.

```pytest
$ pytest -v -m basic
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project
collecting ... collected 24 items / 21 deselected / 3 selected

test_pytest_param_example.py::test_eval[1+7-8] PASSED                [ 33%]
test_pytest_param_example.py::test_eval[basic_2+4] PASSED            [ 66%]
test_pytest_param_example.py::test_eval[basic_6*9] XFAIL             [100%]

=============== 2 passed, 21 deselected, 1 xfailed in 0.12s ================
```

결과는 다음과 같습니다.

- 테스트 네 개가 수집되었습니다
- 테스트 하나는 `basic` 마크가 없으므로 선택 해제되었습니다.
- `basic` 마크가 있는 테스트 세 개가 선택되었습니다.
- `test_eval[1+7-8]` 테스트는 통과했지만, 이름이 자동으로 생성되어 알아보기 어렵습니다.
- `test_eval[basic_2+4]` 테스트는 통과했습니다.
- `test_eval[basic_6*9]` 테스트는 실패할 것으로 예상되었고 실제로 실패했습니다.

## 조건부로 예외가 발생하는 테스트 매개변수화하기

일부 테스트에서는 예외가 발생하고 다른 테스트에서는 발생하지 않는 매개변수화된 테스트를 작성하려면 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")를 [pytest.mark.parametrize](../reference/reference.md#pytest-mark-parametrize-ref) 데코레이터와 함께 사용하세요.

`contextlib.nullcontext`를 사용하면 예외가 발생하지 않고 어떤 값이 나와야 하는 케이스를 테스트할 수 있습니다. 값은 `enter_result` 매개변수로 지정하며, `with` 문의 대상(아래 예제에서는 `e`)으로 사용할 수 있습니다.

예를 들면 다음과 같습니다.

```python
from contextlib import nullcontext

import pytest

@pytest.mark.parametrize(
    "example_input,expectation",
    [
        (3, nullcontext(2)),
        (2, nullcontext(3)),
        (1, nullcontext(6)),
        (0, pytest.raises(ZeroDivisionError)),
    ],
)
def test_division(example_input, expectation):
    """Test how much I know division."""
    with expectation as e:
        assert (6 / example_input) == e
```

위 예제에서 처음 세 테스트 케이스는 예외 없이 실행되어야 하고, 네 번째 케이스에서는 pytest가 기대하는 `ZeroDivisionError` 예외가 발생해야 합니다.
