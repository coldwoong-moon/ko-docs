<!-- 원문: https://docs.pytest.org/en/stable/example/pythoncollection.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 표준 (Python) 테스트 탐색 변경하기

## 테스트 수집 중 경로 무시하기

cli에서 [`--ignore=path`](../reference/reference.md#cmdoption-ignore) 옵션을 전달하면 수집 중에 특정 테스트 디렉터리와 모듈을 쉽게 무시할 수 있습니다. `pytest`에서는 `--ignore` 옵션을 여러 번 사용할 수 있습니다. 예:

```text
tests/
|-- example
|   |-- test_example_01.py
|   |-- test_example_02.py
|   '-- test_example_03.py
|-- foobar
|   |-- test_foobar_01.py
|   |-- test_foobar_02.py
|   '-- test_foobar_03.py
'-- hello
    '-- world
        |-- test_world_01.py
        |-- test_world_02.py
        '-- test_world_03.py
```

이제 `--ignore=tests/foobar/test_foobar_03.py --ignore=tests/hello/`와 함께 `pytest`를 호출하면 `pytest`가 지정한 패턴과 일치하지 않는 테스트 모듈만 수집하는 것을 볼 수 있습니다.

```pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-5.x.y, py-1.x.y, pluggy-0.x.y
rootdir: $REGENDOC_TMPDIR, inifile:
collected 5 items

tests/example/test_example_01.py .                                   [ 20%]
tests/example/test_example_02.py .                                   [ 40%]
tests/example/test_example_03.py .                                   [ 60%]
tests/foobar/test_foobar_01.py .                                     [ 80%]
tests/foobar/test_foobar_02.py .                                     [100%]

========================= 5 passed in 0.02 seconds =========================
```

[`--ignore-glob`](../reference/reference.md#cmdoption-ignore-glob) 옵션을 사용하면 Unix 셸 스타일 와일드카드로 테스트 파일 경로를 무시할 수 있습니다. `_01.py`로 끝나는 테스트 모듈을 제외하려면 [`--ignore-glob='*_01.py'`](../reference/reference.md#cmdoption-ignore-glob)와 함께 `pytest`를 실행하세요.

## 테스트 수집 중 테스트 선택 해제하기

[`--deselect=item`](../reference/reference.md#cmdoption-deselect) 옵션을 전달하면 수집 중에 테스트를 개별적으로 선택 해제할 수 있습니다. 예를 들어 `tests/foobar/test_foobar_01.py`에 `test_a`와 `test_b`가 있다고 해 보겠습니다. `--deselect=tests/foobar/test_foobar_01.py::test_a`와 함께 `pytest`를 호출하면 `tests/foobar/test_foobar_01.py::test_a`를 *제외한* `tests/` 안의 모든 테스트를 실행할 수 있습니다. `pytest`에서는 `--deselect` 옵션을 여러 번 사용할 수 있습니다.

## 명령줄에 지정한 중복 경로 유지하기

`pytest`의 기본 동작은 명령줄에 지정한 중복 경로를 무시하는 것입니다. 예:

```pytest
pytest path_a path_a

...
collected 1 item
...
```

테스트를 한 번만 수집합니다.

중복된 테스트를 수집하려면 cli에서 [`--keep-duplicates`](../reference/reference.md#cmdoption-keep-duplicates) 옵션을 사용하세요. 예:

```pytest
pytest --keep-duplicates path_a path_a

...
collected 2 items
...
```

## 디렉터리 재귀 탐색 변경하기

설정 파일에서 [`norecursedirs`](../reference/reference.md#confval-norecursedirs) 옵션을 설정할 수 있습니다.

```toml
# content of pytest.toml
[pytest]
norecursedirs = [".svn", "_build", "tmp*"]
```

이렇게 하면 `pytest`가 전형적인 subversion이나 sphinx-build 디렉터리, `tmp`로 시작하는 디렉터리 안으로 재귀적으로 들어가지 않습니다.

## 이름 규칙 변경하기

[설정 파일](../reference/customize.md#config-file-formats)에서 [`python_files`](../reference/reference.md#confval-python_files), [`python_classes`](../reference/reference.md#confval-python_classes), [`python_functions`](../reference/reference.md#confval-python_functions)를 설정해 다른 이름 규칙을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```toml
# content of pytest.toml
# Example 1: have pytest look for "check" instead of "test"
[pytest]
python_files = ["check_*.py"]
python_classes = ["Check"]
python_functions = ["*_check"]
```

이렇게 하면 `pytest`는 `check_* .py` glob 패턴과 일치하는 파일, `Check`로 시작하는 클래스, `*_check`와 일치하는 함수와 메서드에서 테스트를 찾습니다. 예를 들어 다음과 같은 파일이 있다면

```python
# content of check_myapp.py
class CheckMyApp:
    def simple_check(self):
        pass

    def complex_check(self):
        pass
```

테스트 수집 결과는 다음과 같습니다.

```pytest
$ pytest --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
configfile: pytest.toml
collected 2 items

<Dir pythoncollection.rst-217>
  <Module check_myapp.py>
    <Class CheckMyApp>
      <Function simple_check>
      <Function complex_check>

======================== 2 tests collected in 0.12s ========================
```

패턴 사이에 공백을 넣어 여러 glob 패턴을 검사할 수 있습니다.

```toml
# content of pytest.toml
# Example 2: have pytest look for files with "test" and "example"
[pytest]
python_files = ["test_*.py", "example_*.py"]
```

참고

`python_functions`와 `python_classes` 옵션은 `unittest.TestCase` 테스트 탐색에는 영향을 주지 않습니다. pytest가 테스트 케이스 메서드의 탐색을 unittest 코드에 위임하기 때문입니다.

## 명령줄 인수를 Python 패키지로 해석하기

[`--pyargs`](../reference/reference.md#cmdoption-pyargs) 옵션을 사용하면 `pytest`가 인수를 Python 패키지 이름으로 해석해 파일 시스템 경로를 알아낸 다음 테스트를 실행하게 할 수 있습니다. 예를 들어 unittest2가 설치되어 있다면 다음과 같이 입력할 수 있습니다.

```bash
pytest --pyargs unittest2.test.test_skipping -q
```

그러면 해당하는 테스트 모듈이 실행됩니다. 다른 옵션과 마찬가지로 설정 파일과 [`addopts`](../reference/reference.md#confval-addopts) 옵션을 사용하면 이 변경 사항을 더 영구적으로 적용할 수 있습니다.

```toml
# content of pytest.toml
[pytest]
addopts = ["--pyargs"]
```

이제 `pytest NAME`을 간단히 호출하면 NAME이 임포트할 수 있는 패키지/모듈로 존재하는지 확인하고, 그렇지 않으면 파일 시스템 경로로 취급합니다.

## 무엇이 수집되는지 알아보기

다음과 같이 테스트를 실행하지 않고도 언제든지 수집 트리를 들여다볼 수 있습니다.

```pytest
. $ pytest --collect-only pythoncollection.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
configfile: pytest.toml
collected 3 items

<Dir pythoncollection.rst-217>
  <Dir CWD>
    <Module pythoncollection.py>
      <Function test_function>
      <Class TestClass>
        <Function test_method>
        <Function test_anothermethod>

======================== 3 tests collected in 0.12s ========================
```

## 테스트 수집 사용자 지정하기

`pytest`가 모든 Python 파일에서 테스트를 탐색하게 하는 것은 쉽습니다.

```toml
# content of pytest.toml
[pytest]
python_files = ["*.py"]
```

하지만 많은 프로젝트에는 임포트되지 않았으면 하는 `setup.py`가 있습니다. 게다가 특정 Python 버전에서만 임포트할 수 있는 파일이 있을 수도 있습니다. 이런 경우 `conftest.py` 파일에 무시할 파일을 나열해 동적으로 정의할 수 있습니다.

```python
# content of conftest.py
import sys

collect_ignore = ["setup.py"]
if sys.version_info[0] > 2:
    collect_ignore.append("pkg/module_py2.py")
```

다음과 같은 모듈 파일이 있고

```python
# content of pkg/module_py2.py
def test_only_on_python2():
    try:
        assert 0
    except Exception, e:
        pass
```

다음과 같은 가짜 `setup.py` 파일이 있다면

```python
# content of setup.py
0 / 0  # will raise exception if imported
```

Python 2 인터프리터로 실행할 때는 테스트 하나를 찾고 `setup.py` 파일은 제외합니다.

```pytest
#$ pytest --collect-only
====== test session starts ======
platform linux2 -- Python 2.7.10, pytest-2.9.1, py-1.4.31, pluggy-0.3.1
rootdir: $REGENDOC_TMPDIR, inifile: pytest.ini
collected 1 items
<Module 'pkg/module_py2.py'>
  <Function 'test_only_on_python2'>

====== 1 tests found in 0.04 seconds ======
```

Python 3 인터프리터로 실행하면 그 테스트 하나와 `setup.py` 파일이 모두 제외됩니다.

```pytest
$ pytest --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
configfile: pytest.toml
collected 0 items

======================= no tests collected in 0.12s ========================
```

[`collect_ignore_glob`](../reference/reference.md#globalvar-collect_ignore_glob)에 패턴을 추가해 Unix 셸 스타일 와일드카드로 파일을 무시할 수도 있습니다.

다음 예제의 `conftest.py`는 `setup.py` 파일을 무시하며, Python 3 인터프리터로 실행하면 `*_py2.py`로 끝나는 모든 파일도 무시합니다.

```python
# content of conftest.py
import sys

collect_ignore = ["setup.py"]
if sys.version_info[0] > 2:
    collect_ignore_glob = ["*_py2.py"]
```

Pytest 2.6부터는 불리언 `__test__` 어트리뷰트를 `False`로 설정해 `Test`로 시작하는 클래스를 pytest가 탐색하지 않게 할 수 있습니다.

```python
# Will not be discovered as a test
class TestClass:
    __test__ = False
```

참고

추상 테스트 클래스를 다루면서 서브클래스마다 `__test__` 어트리뷰트를 직접 설정하는 것을 피하고 싶다면, 믹스인 클래스를 사용해 자동으로 처리할 수 있습니다. 예를 들면 다음과 같습니다.

```python
# Mixin to handle abstract test classes
class NotATest:
    def __init_subclass__(cls):
        cls.__test__ = NotATest not in cls.__bases__

# Abstract test class
class AbstractTest(NotATest):
    pass

# Subclass that will be collected as a test
class RealTest(AbstractTest):
    def test_example(self):
        assert 1 + 1 == 2
```

이 방법을 사용하면 `__test__` 어트리뷰트를 명시적으로 설정하지 않아도 추상 테스트 클래스의 서브클래스가 자동으로 수집됩니다.
