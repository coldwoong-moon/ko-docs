<!-- 원문: https://docs.pytest.org/en/stable/getting-started.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 시작하기

## `pytest` 설치하기

`pytest`는 운영 체제에 설치된 Python이 아니라 가상 환경에 설치하세요([가상 환경에 패키지 설치하기](explanation/goodpractices.md#install-package-with-pip) 참고).

1. 가상 환경을 만들고, 원하는 도구를 사용해 그 안에 `pytest`를 설치합니다.

venv + pipuvvirtualenv

[`venv`](../python/library/venv.md#module-venv "(python에서)")와 [pip](https://pip.pypa.io/en/stable/index.html "(pip에서)")은 Python에 포함되어 있습니다. 일부 Linux 배포판은 이를 별도 패키지로 제공합니다(예: Debian과 Ubuntu의 `python3-venv`).

```bash
python3 -m venv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -U pytest
```

[uv](https://docs.astral.sh/uv/)는 프로젝트의 가상 환경을 대신 만들고 관리해 줍니다. `pyproject.toml`이 있는 디렉터리에서 다음을 실행합니다(`uv init`으로 만들 수 있습니다).

```bash
uv add --dev pytest
```

이 페이지의 `pytest` 명령을 프로젝트 환경 안에서 실행하려면 `uv run pytest`처럼 명령 앞에 `uv run`을 붙이세요.

[virtualenv](https://virtualenv.pypa.io/en/stable/index.html "(virtualenv에서)")는 [`venv`](../python/library/venv.md#module-venv "(python에서)")보다 빠르고 더 세밀하게 설정할 수 있는 대안입니다.

```bash
virtualenv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -U pytest
```

2. 올바른 버전을 설치했는지 확인합니다.

```bash
$ pytest --version
pytest 9.2.0
```

테스트하려는 프로젝트를 같은 환경에 설치하는 방법은 [가상 환경에 패키지 설치하기](explanation/goodpractices.md#install-package-with-pip)를 참고하세요.

## 첫 번째 테스트 만들기

함수 하나와 테스트 하나가 들어 있는 `test_sample.py`라는 새 파일을 만듭니다.

```python
# content of test_sample.py
def func(x):
    return x + 1

def test_answer():
    assert func(3) == 5
```

테스트를 실행합니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_sample.py F                                                     [100%]

================================= FAILURES =================================
_______________________________ test_answer ________________________________

    def test_answer():
>       assert func(3) == 5
E       assert 4 == 5
E        +  where 4 = func(3)

test_sample.py:6: AssertionError
========================= short test summary info ==========================
FAILED test_sample.py::test_answer - assert 4 == 5
============================ 1 failed in 0.12s =============================
```

`[100%]`는 모든 테스트 케이스 실행의 전체 진행률을 나타냅니다. 실행이 끝나면 `func(3)`이 `5`를 반환하지 않으므로 pytest가 실패 보고서를 보여 줍니다.

참고

`assert` 문을 사용해 테스트에서 기대하는 바를 확인할 수 있습니다. pytest의 [고급 assertion 검사(introspection)](../python/reference/simple_stmts.md#assert "(python에서)")가 assert 표현식의 중간 값을 알아서 보고하므로 [JUnit 방식의 여러 레거시 메서드 이름](../python/library/unittest.md#testcase-objects "(python에서)")을 외우지 않아도 됩니다.

## 여러 테스트 실행하기

`pytest`는 현재 디렉터리와 그 하위 디렉터리에서 `test_*.py` 또는 `*_test.py` 형식의 모든 파일을 실행합니다. 더 일반적으로는 [표준 테스트 탐색 규칙](explanation/goodpractices.md#test-discovery)을 따릅니다.

## 특정 예외가 발생하는지 검증하기

어떤 코드에서 예외가 발생하는지 검증하려면 [raises](how-to/assert.md#assertraises) 헬퍼를 사용합니다.

```python
# content of test_sysexit.py
import pytest

def f():
    raise SystemExit(1)

def test_mytest():
    with pytest.raises(SystemExit):
        f()
```

“조용한(quiet)” 보고 모드로 테스트 함수를 실행합니다.

```pytest
$ pytest -q test_sysexit.py
.                                                                    [100%]
1 passed in 0.12s
```

참고

`-q/--quiet` 플래그는 이 예제와 이어지는 예제의 출력을 간결하게 유지합니다.

기대하는 예외를 더 자세히 지정하는 방법은 [기대하는 예외 검증](how-to/assert.md#assertraises)을 참고하세요.

## 여러 테스트를 클래스로 묶기

테스트를 여러 개 작성하다 보면 클래스로 묶고 싶을 수 있습니다. pytest를 사용하면 테스트가 둘 이상 들어 있는 클래스를 쉽게 만들 수 있습니다.

```python
# content of test_class.py
class TestClass:
    def test_one(self):
        x = "this"
        assert "h" in x

    def test_two(self):
        x = "hello"
        assert hasattr(x, "check")
```

`pytest`는 [Python 테스트 탐색 규약](explanation/goodpractices.md#test-discovery)에 따라 모든 테스트를 탐색하므로 `test_`로 시작하는 두 함수를 모두 찾습니다. 아무것도 상속할 필요는 없지만, 클래스 이름은 반드시 `Test`로 시작해야 합니다. 그렇지 않으면 클래스를 건너뜁니다. 파일 이름을 전달하기만 하면 모듈을 실행할 수 있습니다.

```pytest
$ pytest -q test_class.py
.F                                                                   [100%]
================================= FAILURES =================================
____________________________ TestClass.test_two ____________________________

self = <test_class.TestClass object at 0xdeadbeef0001>

    def test_two(self):
        x = "hello"
>       assert hasattr(x, "check")
E       AssertionError: assert False
E        +  where False = hasattr('hello', 'check')

test_class.py:8: AssertionError
========================= short test summary info ==========================
FAILED test_class.py::TestClass::test_two - AssertionError: assert False
1 failed, 1 passed in 0.12s
```

첫 번째 테스트는 통과했고 두 번째 테스트는 실패했습니다. assertion의 중간 값을 쉽게 볼 수 있어 실패 원인을 파악하는 데 도움이 됩니다.

테스트를 클래스로 묶으면 다음과 같은 점에서 유익할 수 있습니다.

> - 테스트 구성
> - 특정 클래스 안의 테스트끼리만 픽스처 공유
> - 클래스 수준에서 마크를 적용해 모든 테스트에 암묵적으로 적용

테스트를 클래스로 묶을 때는 각 테스트가 클래스의 고유한 인스턴스를 가진다는 점을 알아 두어야 합니다. 모든 테스트가 같은 클래스 인스턴스를 공유하면 테스트 격리에 매우 해롭고 나쁜 테스트 관행을 부추기게 됩니다. 다음 예가 이를 보여 줍니다.

```python
# content of test_class_demo.py
class TestClassDemoInstance:
    value = 0

    def test_one(self):
        self.value = 1
        assert self.value == 1

    def test_two(self):
        assert self.value == 1
```

```pytest
$ pytest -k TestClassDemoInstance -q
.F                                                                   [100%]
================================= FAILURES =================================
______________________ TestClassDemoInstance.test_two ______________________

self = <test_class_demo.TestClassDemoInstance object at 0xdeadbeef0002>

    def test_two(self):
>       assert self.value == 1
E       assert 0 == 1
E        +  where 0 = <test_class_demo.TestClassDemoInstance object at 0xdeadbeef0002>.value

test_class_demo.py:9: AssertionError
========================= short test summary info ==========================
FAILED test_class_demo.py::TestClassDemoInstance::test_two - assert 0 == 1
1 failed, 1 passed in 0.12s
```

클래스 수준에서 추가한 어트리뷰트는 *클래스 어트리뷰트*이므로 테스트 사이에 공유된다는 점에 유의하세요.

## pytest.approx로 부동소수점 값 비교하기

`pytest`는 테스트를 더 쉽게 작성할 수 있는 여러 유틸리티도 제공합니다. 예를 들어 작은 반올림 오차가 있을 수 있는 부동소수점 값을 비교할 때 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 사용할 수 있습니다.

```python
# content of test_approx.py
import pytest

def test_sum():
    assert (0.1 + 0.2) == pytest.approx(0.3)
```

이렇게 하면 허용 오차를 직접 확인하거나 `math.isclose`를 사용할 필요가 없으며, 스칼라, 리스트, NumPy 배열에서도 동작합니다.

## 기능 테스트용 고유 임시 디렉터리 요청하기

`pytest`는 고유한 임시 디렉터리와 같은 임의의 자원을 요청할 수 있는 [내장 픽스처/함수 인수](https://docs.pytest.org/en/stable/builtin.html)를 제공합니다.

```python
# content of test_tmp_path.py
def test_needsfiles(tmp_path):
    print(tmp_path)
    assert 0
```

테스트 함수 시그니처에 `tmp_path`라는 이름을 적으면 `pytest`가 테스트 함수를 호출하기 전에 픽스처 팩토리를 찾아 호출해 자원을 만듭니다. 테스트가 실행되기 전에 `pytest`는 테스트 호출마다 고유한 임시 디렉터리를 만듭니다.

```pytest
$ pytest -q test_tmp_path.py
F                                                                    [100%]
================================= FAILURES =================================
_____________________________ test_needsfiles ______________________________

tmp_path = PosixPath('PYTEST_TMPDIR/test_needsfiles0')

    def test_needsfiles(tmp_path):
        print(tmp_path)
>       assert 0
E       assert 0

test_tmp_path.py:3: AssertionError
--------------------------- Captured stdout call ---------------------------
PYTEST_TMPDIR/test_needsfiles0
========================= short test summary info ==========================
FAILED test_tmp_path.py::test_needsfiles - assert 0
1 failed in 0.12s
```

임시 디렉터리 처리에 대한 자세한 내용은 [임시 디렉터리와 파일](how-to/tmp_path.md#tmp-path-handling)을 참고하세요.

어떤 내장 [pytest 픽스처](reference/fixtures.md#fixtures)가 있는지 다음 명령으로 확인할 수 있습니다.

```bash
pytest --fixtures   # shows builtin and custom fixtures
```

[`-v`](reference/reference.md#cmdoption-v) 옵션을 추가하지 않으면 이 명령은 `_`로 시작하는 픽스처를 생략한다는 점에 유의하세요.

## 이어서 읽기

고유한 작업 흐름에 맞게 테스트를 사용자 지정하는 데 도움이 되는 다른 pytest 자료를 살펴보세요.

- “[pytest를 호출하는 방법](how-to/usage.md#usage)”: 명령줄 호출 예제
- “[기존 테스트 스위트에서 pytest를 사용하는 방법](how-to/existingtestsuite.md#existingtestsuite)”: 기존 테스트로 작업하기
- “[테스트 함수에 어트리뷰트를 마크하는 방법](how-to/mark.md#mark)”: `pytest.mark` 메커니즘에 대한 정보
- “[픽스처 레퍼런스](reference/fixtures.md#fixtures)”: 테스트에 기능적 기준 환경 제공하기
- “[플러그인 작성하기](how-to/writing_plugins.md#plugins)”: 플러그인 관리와 작성
- “[좋은 통합 관행](explanation/goodpractices.md#goodpractices)”: virtualenv와 테스트 배치 구조
