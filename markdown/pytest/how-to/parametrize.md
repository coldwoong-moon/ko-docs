<!-- 원문: https://docs.pytest.org/en/stable/how-to/parametrize.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 픽스처와 테스트 함수를 매개변수화하는 방법

pytest는 여러 수준에서 테스트 매개변수화를 지원합니다.

- [`pytest.fixture()`](../reference/reference.md#pytest.fixture "pytest.fixture")를 사용하면 [픽스처 함수를 매개변수화](fixtures.md#fixture-parametrize)할 수 있습니다.

- [@pytest.mark.parametrize](#pytest-mark-parametrize)를 사용하면 테스트 함수나 클래스에 여러 인수와 픽스처 집합을 정의할 수 있습니다.
- [pytest_generate_tests](#pytest-generate-tests)를 사용하면 사용자 지정 매개변수화 방식이나 확장을 정의할 수 있습니다.

참고

매개변수화의 대안은 [서브테스트를 사용하는 방법](subtests.md#subtests)을 참고하세요.

## `@pytest.mark.parametrize`: 테스트 함수 매개변수화하기

내장 [pytest.mark.parametrize](../reference/reference.md#pytest-mark-parametrize-ref) 데코레이터는 테스트 함수의 인수를 매개변수화할 수 있게 합니다. 다음은 특정 입력이 기대한 출력으로 이어지는지 확인하는 테스트 함수의 전형적인 예입니다.

```python
# content of test_expectation.py
import pytest

@pytest.mark.parametrize("test_input,expected", [("3+5", 8), ("2+4", 6), ("6*9", 42)])
def test_eval(test_input, expected):
    assert eval(test_input) == expected
```

여기서 `@parametrize` 데코레이터는 서로 다른 세 개의 `(test_input,expected)` 튜플을 정의하므로, `test_eval` 함수는 이 튜플을 차례로 사용해 세 번 실행됩니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 3 items

test_expectation.py ..F                                              [100%]

================================= FAILURES =================================
____________________________ test_eval[6*9-42] _____________________________

test_input = '6*9', expected = 42

    @pytest.mark.parametrize("test_input,expected", [("3+5", 8), ("2+4", 6), ("6*9", 42)])
    def test_eval(test_input, expected):
>       assert eval(test_input) == expected
E       AssertionError: assert 54 == 42
E        +  where 54 = eval('6*9')

test_expectation.py:6: AssertionError
========================= short test summary info ==========================
FAILED test_expectation.py::test_eval[6*9-42] - AssertionError: assert 54...
======================= 1 failed, 2 passed in 0.12s ========================
```

참고

매개변수 값은 있는 그대로 테스트에 전달됩니다(어떤 복사도 하지 않습니다).

예를 들어 매개변수 값으로 리스트나 딕셔너리를 전달하고 테스트 케이스 코드가 이를 변경하면, 그 변경 사항이 이어지는 테스트 케이스 호출에도 반영됩니다.

참고

pytest는 매개변수화에 사용된 유니코드 문자열의 ASCII가 아닌 문자를 기본적으로 이스케이프합니다. 이스케이프하지 않으면 몇 가지 단점이 있기 때문입니다. 하지만 매개변수화에 유니코드 문자열을 사용하고 터미널에서 (이스케이프하지 않은) 그대로 보고 싶다면 설정 파일에서 다음 옵션을 사용하세요.

tomlini

```toml
[pytest]
disable_test_id_escaping_and_forfeit_all_rights_to_community_support = true
```

```ini
[pytest]
disable_test_id_escaping_and_forfeit_all_rights_to_community_support = true
```

하지만 사용하는 OS와 현재 설치된 플러그인에 따라 원하지 않는 부작용이나 버그가 생길 수도 있으므로, 위험을 감수하고 사용해야 한다는 점을 염두에 두세요.

이 예제에서 의도한 대로 입력/출력 값 쌍 중 하나만 이 간단한 테스트 함수에서 실패합니다. 그리고 테스트 함수 인수에서 늘 그렇듯이 트레이스백에서 `input`과 `output` 값을 볼 수 있습니다.

클래스나 모듈에 parametrize 마커를 사용할 수도 있으며([테스트 함수에 어트리뷰트를 마크하는 방법](mark.md#mark) 참고), 이 경우 인수 집합으로 여러 함수를 호출합니다. 예를 들면 다음과 같습니다.

```python
import pytest

@pytest.mark.parametrize("n,expected", [(1, 2), (3, 4)])
class TestClass:
    def test_simple_case(self, n, expected):
        assert n + 1 == expected

    def test_weird_simple_case(self, n, expected):
        assert (n * 1) + 1 == expected
```

모듈의 모든 테스트를 매개변수화하려면 [`pytestmark`](../reference/reference.md#globalvar-pytestmark) 전역 변수에 할당하면 됩니다.

```python
import pytest

pytestmark = pytest.mark.parametrize("n,expected", [(1, 2), (3, 4)])

class TestClass:
    def test_simple_case(self, n, expected):
        assert n + 1 == expected

    def test_weird_simple_case(self, n, expected):
        assert (n * 1) + 1 == expected
```

parametrize 안에서 개별 테스트 인스턴스를 마크할 수도 있습니다. 예를 들어 내장 `mark.xfail`을 사용하면 다음과 같습니다.

```python
# content of test_expectation.py
import pytest

@pytest.mark.parametrize(
    "test_input,expected",
    [("3+5", 8), ("2+4", 6), pytest.param("6*9", 42, marks=pytest.mark.xfail)],
)
def test_eval(test_input, expected):
    assert eval(test_input) == expected
```

실행해 보겠습니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 3 items

test_expectation.py ..x                                              [100%]

======================= 2 passed, 1 xfailed in 0.12s =======================
```

앞에서 실패를 일으켰던 매개변수 집합 하나가 이제 “xfailed”(실패할 것으로 예상된) 테스트로 표시됩니다.

`parametrize`에 제공한 값이 빈 리스트가 되는 경우(예: 값을 어떤 함수가 동적으로 생성하는 경우) pytest의 동작은 [`empty_parameter_set_mark`](../reference/reference.md#confval-empty_parameter_set_mark) 옵션으로 정해집니다.

매개변수화된 여러 인수의 모든 조합을 얻으려면 `parametrize` 데코레이터를 쌓으면 됩니다.

```python
import pytest

@pytest.mark.parametrize("x", [0, 1])
@pytest.mark.parametrize("y", [2, 3])
def test_foo(x, y):
    pass
```

이렇게 하면 데코레이터 순서대로 매개변수를 소진하면서 인수를 `x=0/y=2`, `x=1/y=2`, `x=0/y=3`, `x=1/y=3`으로 설정해 테스트를 실행합니다.

## 기본적인 `pytest_generate_tests` 예제

때로는 매개변수화 방식을 직접 구현하거나, 픽스처의 매개변수나 스코프를 동적으로 결정하고 싶을 수 있습니다. 이럴 때는 테스트 함수를 수집할 때 호출되는 `pytest_generate_tests` 훅을 사용할 수 있습니다. 전달되는 `metafunc` 객체로 요청한 테스트 컨텍스트를 살펴볼 수 있으며, 가장 중요한 점으로 `metafunc.parametrize()`를 호출해 매개변수화할 수 있습니다.

예를 들어 새로운 `pytest` 명령줄 옵션으로 설정하는 문자열 입력을 받는 테스트를 실행하고 싶다고 해 보겠습니다. 먼저 `stringinput` 픽스처 함수 인수를 받는 간단한 테스트를 작성합니다.

```python
# content of test_strings.py

def test_valid_string(stringinput):
    assert stringinput.isalpha()
```

이제 명령줄 옵션을 추가하고 테스트 함수를 매개변수화하는 내용이 담긴 `conftest.py` 파일을 추가합니다.

```python
# content of conftest.py

def pytest_addoption(parser):
    parser.addoption(
        "--stringinput",
        action="append",
        default=[],
        help="list of stringinputs to pass to test functions",
    )

def pytest_generate_tests(metafunc):
    if "stringinput" in metafunc.fixturenames:
        metafunc.parametrize("stringinput", metafunc.config.getoption("stringinput"))
```

참고

[`pytest_generate_tests`](../reference/reference.md#std-hook-pytest_generate_tests) 훅은 테스트 모듈이나 테스트 클래스 안에 직접 구현할 수도 있습니다. 다른 훅과 달리 pytest는 거기서도 이 훅을 찾아냅니다. 다른 훅은 [conftest.py](writing_plugins.md#localplugin)나 플러그인에 있어야 합니다. [훅 함수 작성하기](writing_hook_functions.md#writinghooks)를 참고하세요.

이제 stringinput 값 두 개를 전달하면 테스트가 두 번 실행됩니다.

```pytest
$ pytest -q --stringinput="hello" --stringinput="world" test_strings.py
..                                                                   [100%]
2 passed in 0.12s
```

테스트가 실패하게 하는 stringinput으로도 실행해 보겠습니다.

```pytest
$ pytest -q --stringinput="!" test_strings.py
F                                                                    [100%]
================================= FAILURES =================================
___________________________ test_valid_string[!] ___________________________

stringinput = '!'

    def test_valid_string(stringinput):
>       assert stringinput.isalpha()
E       AssertionError: assert False
E        +  where False = <built-in method isalpha of str object at 0xdeadbeef0001>()
E        +    where <built-in method isalpha of str object at 0xdeadbeef0001> = '!'.isalpha

test_strings.py:4: AssertionError
========================= short test summary info ==========================
FAILED test_strings.py::test_valid_string[!] - AssertionError: assert False
1 failed in 0.12s
```

예상대로 테스트 함수가 실패합니다.

stringinput을 지정하지 않으면 `metafunc.parametrize()`가 빈 매개변수 리스트로 호출되므로 테스트를 건너뜁니다.

```pytest
$ pytest -q -rs test_strings.py
s                                                                    [100%]
========================= short test summary info ==========================
SKIPPED [1] test_strings.py: got empty parameter set for (stringinput)
1 skipped in 0.12s
```

서로 다른 매개변수 집합으로 `metafunc.parametrize`를 여러 번 호출할 때는 모든 집합에서 매개변수 이름이 중복될 수 없으며, 중복되면 오류가 발생한다는 점에 유의하세요.

## 더 많은 예제

더 많은 예제는 [추가 매개변수화 예제](../example/parametrize.md#paramexamples)를 살펴보세요.
