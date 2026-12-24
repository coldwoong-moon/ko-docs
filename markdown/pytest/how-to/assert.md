<!-- 원문: https://docs.pytest.org/en/stable/how-to/assert.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트에서 assertion을 작성하고 보고하는 방법

## `assert` 문으로 검증하기

`pytest`를 사용하면 표준 Python `assert`로 Python 테스트의 기대 결과와 값을 검증할 수 있습니다. 예를 들어 다음과 같이 작성해

```python
# content of test_assert1.py
def f():
    return 3

def test_function():
    assert f() == 4
```

함수가 특정 값을 반환하는지 검증할 수 있습니다. 이 assertion이 실패하면 함수 호출의 반환값을 볼 수 있습니다.

```pytest
$ pytest test_assert1.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_assert1.py F                                                    [100%]

================================= FAILURES =================================
______________________________ test_function _______________________________

    def test_function():
>       assert f() == 4
E       assert 3 == 4
E        +  where 3 = f()

test_assert1.py:6: AssertionError
========================= short test summary info ==========================
FAILED test_assert1.py::test_function - assert 3 == 4
============================ 1 failed in 0.12s =============================
```

`pytest`는 호출, 어트리뷰트, 비교, 이항 연산자와 단항 연산자 등 가장 흔한 하위 표현식의 값을 보여 주는 기능을 지원합니다([pytest의 Python 실패 보고 데모](../example/reportingdemo.md#tbreportdemo) 참고). 따라서 검사(introspection) 정보를 잃지 않으면서 상용구 코드 없이 Python다운 관용적 표현을 사용할 수 있습니다.

다음과 같이 assertion에 메시지를 지정하면

```python
assert a % 2 == 0, "value was odd, should be even"
```

트레이스백에서 assertion 검사 정보와 함께 메시지가 출력됩니다.

assertion 검사에 대한 자세한 내용은 [assertion 검사의 세부 사항](#assert-details)을 참고하세요.

## 근사적 동등성 검증

부동소수점 값(또는 부동소수점 배열)을 비교할 때는 작은 반올림 오차가 흔히 생깁니다. `assert abs(a - b) < tol`이나 `numpy.isclose` 대신 [`pytest.approx()`](../reference/reference.md#pytest.approx "pytest.approx")를 사용할 수 있습니다.

```python
import pytest
import numpy as np

def test_floats():
    assert (0.1 + 0.2) == pytest.approx(0.3)

def test_arrays():
    a = np.array([1.0, 2.0, 3.0])
    b = np.array([0.9999, 2.0001, 3.0])
    assert a == pytest.approx(b)
```

`pytest.approx`는 스칼라, 리스트, 딕셔너리, NumPy 배열에서 동작합니다. NaN이 포함된 비교도 지원합니다.

자세한 내용은 [`pytest.approx()`](../reference/reference.md#pytest.approx "pytest.approx")를 참고하세요.

## 기대하는 예외 검증

발생한 예외를 검증하려면 다음과 같이 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")를 컨텍스트 관리자로 사용할 수 있습니다.

```python
import pytest

def test_zero_division():
    with pytest.raises(ZeroDivisionError):
        1 / 0
```

실제 예외 정보에 접근해야 한다면 다음과 같이 사용할 수 있습니다.

```python
def test_recursion_depth():
    with pytest.raises(RuntimeError) as excinfo:

        def f():
            f()

        f()
    assert "maximum recursion" in str(excinfo.value)
```

`excinfo`는 실제로 발생한 예외를 감싼 [`ExceptionInfo`](../reference/reference.md#pytest.ExceptionInfo "pytest.ExceptionInfo") 인스턴스입니다. 주로 사용하는 어트리뷰트는 `.type`, `.value`, `.traceback`입니다.

`pytest.raises`는 표준 `except` 문과 마찬가지로 해당 예외 타입과 그 서브클래스에 모두 일치한다는 점에 유의하세요. 코드 블록에서 정확히 그 예외 타입이 발생하는지 확인하려면 명시적으로 검사해야 합니다.

```python
def test_foo_not_implemented():
    def foo():
        raise NotImplementedError

    with pytest.raises(RuntimeError) as excinfo:
        foo()
    assert excinfo.type is RuntimeError
```

함수에서 [`NotImplementedError`](../../python/builtins/exceptions.md#NotImplementedError "(python에서)")가 발생하는데도 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises") 호출은 성공합니다. [`NotImplementedError`](../../python/builtins/exceptions.md#NotImplementedError "(python에서)")가 [`RuntimeError`](../../python/builtins/exceptions.md#RuntimeError "(python에서)")의 서브클래스이기 때문입니다. 하지만 그다음 `assert` 문이 이 문제를 잡아냅니다.

### 예외 메시지 일치 검사

컨텍스트 관리자에 `match` 키워드 매개변수를 전달하면 정규식이 예외의 문자열 표현과 일치하는지 테스트할 수 있습니다(`unittest`의 `TestCase.assertRaisesRegex` 메서드와 비슷합니다).

```python
import pytest

def myfunc():
    raise ValueError("Exception 123 raised")

def test_match():
    with pytest.raises(ValueError, match=r".* 123 .*"):
        myfunc()
```

참고 사항:

- `match` 매개변수는 [`re.search()`](../../python/library/re.md#re.search "(python에서)") 함수로 비교하므로 위 예제에서 `match='123'`을 사용해도 됩니다.
- `match` 매개변수는 [PEP-678](https://peps.python.org/pep-0678/) `__notes__`와도 비교합니다.

### 기대하는 예외 그룹 검증

[`BaseExceptionGroup`](../../python/builtins/exceptions.md#BaseExceptionGroup "(python에서)")이나 [`ExceptionGroup`](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")을 기대할 때는 [`pytest.RaisesGroup`](../reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")을 사용할 수 있습니다.

```python
def test_exception_in_group():
    with pytest.RaisesGroup(ValueError):
        raise ExceptionGroup("group msg", [ValueError("value msg")])
    with pytest.RaisesGroup(ValueError, TypeError):
        raise ExceptionGroup("msg", [ValueError("foo"), TypeError("bar")])
```

이 클래스는 그룹 메시지를 검사하는 `match` 매개변수와 임의의 콜러블을 받는 `check` 매개변수를 지원합니다. `check`는 콜러블에 그룹을 전달하고, 콜러블이 `True`를 반환할 때만 성공합니다.

```python
def test_raisesgroup_match_and_check():
    with pytest.RaisesGroup(BaseException, match="my group msg"):
        raise BaseExceptionGroup("my group msg", [KeyboardInterrupt()])
    with pytest.RaisesGroup(
        Exception, check=lambda eg: isinstance(eg.__cause__, ValueError)
    ):
        raise ExceptionGroup("", [TypeError()]) from ValueError()
```

이 클래스는 [except*](../../python/reference/compound_stmts.md#except-star "(python에서)")와 달리 구조와 감싸지 않은 예외를 엄격하게 검사하므로 `flatten_subgroups`나 `allow_unwrapped` 매개변수를 설정하는 것이 좋을 수 있습니다.

```python
def test_structure():
    with pytest.RaisesGroup(pytest.RaisesGroup(ValueError)):
        raise ExceptionGroup("", (ExceptionGroup("", (ValueError(),)),))
    with pytest.RaisesGroup(ValueError, flatten_subgroups=True):
        raise ExceptionGroup("1st group", [ExceptionGroup("2nd group", [ValueError()])])
    with pytest.RaisesGroup(ValueError, allow_unwrapped=True):
        raise ValueError
```

그룹에 포함된 예외를 더 자세히 지정하려면 [`pytest.RaisesExc`](../reference/reference.md#pytest.RaisesExc "pytest.RaisesExc")를 사용할 수 있습니다.

```python
def test_raises_exc():
    with pytest.RaisesGroup(pytest.RaisesExc(ValueError, match="foo")):
        raise ExceptionGroup("", (ValueError("foo")))
```

[컨텍스트 관리자](../../python/reference/datamodel.md#context-managers "(python에서)")로 사용하지 않고 일치 여부를 검사하고 싶을 때를 위해 두 클래스 모두 [`pytest.RaisesGroup.matches()`](../reference/reference.md#pytest.RaisesGroup.matches "pytest.RaisesGroup.matches"), [`pytest.RaisesExc.matches()`](../reference/reference.md#pytest.RaisesExc.matches "pytest.RaisesExc.matches") 메서드를 제공합니다. `.__context__`나 `.__cause__`를 검사할 때 유용할 수 있습니다.

```python
def test_matches():
    exc = ValueError()
    exc_group = ExceptionGroup("", [exc])
    if RaisesGroup(ValueError).matches(exc_group):
        ...
    # helpful error is available in `.fail_reason` if it fails to match
    r = RaisesExc(ValueError)
    assert r.matches(e), r.fail_reason
```

자세한 내용과 예제는 [`pytest.RaisesGroup`](../reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")과 [`pytest.RaisesExc`](../reference/reference.md#pytest.RaisesExc "pytest.RaisesExc") 문서를 확인하세요.

### `ExceptionInfo.group_contains()`

경고

이 헬퍼를 사용하면 특정 예외가 있는지 쉽게 확인할 수 있지만, 그룹에 *다른 예외가* *없다*는 것을 확인하는 데는 매우 적합하지 않습니다. 따라서 다음 코드는 통과합니다.

> ```python
> class EXTREMELYBADERROR(BaseException):
>     """This is a very bad error to miss"""
>
>
> def test_for_value_error():
>     with pytest.raises(ExceptionGroup) as excinfo:
>         excs = [ValueError()]
>         if very_unlucky():
>             excs.append(EXTREMELYBADERROR())
>         raise ExceptionGroup("", excs)
>     # This passes regardless of if there's other exceptions.
>     assert excinfo.group_contains(ValueError)
>     # You can't simply list all exceptions you *don't* want to get here.
> ```

[`excinfo.group_contains()`](../reference/reference.md#pytest.ExceptionInfo.group_contains "pytest.ExceptionInfo.group_contains")를 사용해 기대한 예외 외에 *다른* 예외가 없음을 보장할 좋은 방법은 없습니다. 대신 [`pytest.RaisesGroup`](../reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")을 사용해야 합니다. [기대하는 예외 그룹 검증](#assert-matching-exception-groups)을 참고하세요.

[`excinfo.group_contains()`](../reference/reference.md#pytest.ExceptionInfo.group_contains "pytest.ExceptionInfo.group_contains") 메서드를 사용해 [`ExceptionGroup`](../../python/builtins/exceptions.md#ExceptionGroup "(python에서)")의 일부로 반환된 예외를 테스트할 수도 있습니다.

```python
def test_exception_in_group():
    with pytest.raises(ExceptionGroup) as excinfo:
        raise ExceptionGroup(
            "Group message",
            [
                RuntimeError("Exception 123 raised"),
            ],
        )
    assert excinfo.group_contains(RuntimeError, match=r".* 123 .*")
    assert not excinfo.group_contains(TypeError)
```

선택적 `match` 키워드 매개변수는 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")에서와 같은 방식으로 동작합니다.

기본적으로 `group_contains()`는 중첩된 `ExceptionGroup` 인스턴스의 모든 단계에서 일치하는 예외를 재귀적으로 찾습니다. 특정 단계의 예외만 일치시키려면 `depth` 키워드 매개변수를 지정할 수 있습니다. 최상위 `ExceptionGroup`에 직접 포함된 예외는 `depth=1`과 일치합니다.

```python
def test_exception_in_group_at_given_depth():
    with pytest.raises(ExceptionGroup) as excinfo:
        raise ExceptionGroup(
            "Group message",
            [
                RuntimeError(),
                ExceptionGroup(
                    "Nested group",
                    [
                        TypeError(),
                    ],
                ),
            ],
        )
    assert excinfo.group_contains(RuntimeError, depth=1)
    assert excinfo.group_contains(TypeError, depth=2)
    assert not excinfo.group_contains(RuntimeError, depth=2)
    assert not excinfo.group_contains(TypeError, depth=1)
```

### `pytest.raises`의 다른 형식(레거시)

실행할 함수를 `*args`, `**kwargs`와 함께 전달하는 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")의 다른 형식도 있습니다. 이 경우 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")는 해당 인수로 함수를 실행하고 지정한 예외가 발생하는지 검증합니다.

```python
def func(x):
    if x <= 0:
        raise ValueError("x needs to be larger than zero")

pytest.raises(ValueError, func, x=-1)
```

이 형식은 Python 언어에 `with` 문이 추가되기 전에 개발된 원래의 [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises") API입니다. 지금은 `with`를 사용하는 컨텍스트 관리자 형식이 더 읽기 쉽다고 여겨져 이 형식은 거의 사용하지 않습니다.

### xfail 마크와 pytest.raises

[pytest.mark.xfail](../reference/reference.md#pytest-mark-xfail-ref)에 `raises` 인수를 지정할 수도 있습니다. 이렇게 하면 단순히 아무 예외나 발생했는지가 아니라 더 구체적인 방식으로 테스트가 실패하는지 검사합니다.

```python
def f():
    raise IndexError()

@pytest.mark.xfail(raises=IndexError)
def test_f():
    f()
```

이 테스트는 `IndexError`나 그 서브클래스가 발생해 실패할 때만 “xfail”이 됩니다.

- [pytest.mark.xfail](../reference/reference.md#pytest-mark-xfail-ref)을 `raises` 매개변수와 함께 사용하는 방식은 아직 고치지 않은 버그(테스트가 “어떻게 동작해야 하는지”를 설명하는 경우)나 의존성의 버그를 문서화하는 용도에 더 알맞을 것입니다.
- [`pytest.raises()`](../reference/reference.md#pytest.raises "pytest.raises")는 자신의 코드에서 의도적으로 발생시키는 예외를 테스트할 때 더 알맞을 가능성이 높으며, 대부분의 경우가 여기에 해당합니다.

[`pytest.RaisesGroup`](../reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")도 사용할 수 있습니다.

```python
def f():
    raise ExceptionGroup("", [IndexError()])

@pytest.mark.xfail(raises=RaisesGroup(IndexError))
def test_f():
    f()
```

## 기대하는 경고 검증

[pytest.warns](capture-warnings.md#warns)를 사용해 코드에서 특정 경고가 발생하는지 확인할 수 있습니다.

## 맥락에 맞는 비교 활용하기

`pytest`는 비교를 만났을 때 맥락에 맞는 정보를 제공하는 풍부한 기능을 지원합니다. 예를 들면 다음과 같습니다.

```python
# content of test_assert2.py
def test_set_comparison():
    set1 = set("1308")
    set2 = set("8035")
    assert set1 == set2
```

이 모듈을 실행하면 다음과 같습니다.

```pytest
$ pytest test_assert2.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_assert2.py F                                                    [100%]

================================= FAILURES =================================
___________________________ test_set_comparison ____________________________

    def test_set_comparison():
        set1 = set("1308")
        set2 = set("8035")
>       assert set1 == set2
E       AssertionError: assert {'0', '1', '3', '8'} == {'0', '3', '5', '8'}
E
E         Extra items in the left set:
E         '1'
E         Extra items in the right set:
E         '5'
E         Use -v to get more diff

test_assert2.py:4: AssertionError
========================= short test summary info ==========================
FAILED test_assert2.py::test_set_comparison - AssertionError: assert {'0'...
============================ 1 failed in 0.12s =============================
```

여러 경우에 특별한 비교가 이루어집니다.

- 긴 문자열 비교: 문맥 diff를 표시합니다
- 긴 시퀀스 비교: 처음으로 실패한 인덱스를 표시합니다
- 딕셔너리 비교: 서로 다른 항목을 표시합니다

더 많은 예제는 [보고 데모](../example/reportingdemo.md#tbreportdemo)를 참고하세요.

## 실패한 assertion에 대한 설명 직접 정의하기

`pytest_assertrepr_compare` 훅을 구현하면 자세한 설명을 직접 추가할 수 있습니다.

**pytest_assertrepr_compare(*config*, *op*, *left*, *right*)**
  실패한 assert 표현식의 비교에 대한 설명을 반환합니다.

  사용자 지정 설명이 없으면 None을 반환하고, 그렇지 않으면 문자열 리스트를 반환합니다. 문자열은 줄바꿈으로 이어지지만 문자열 *안의* 줄바꿈은 이스케이프됩니다. 첫 줄을 제외한 모든 줄은 약간 들여쓰기되는데, 이는 첫 줄을 요약으로 사용하려는 의도입니다.

  참고

  [`pytest_assertion_pass()`](../reference/reference.md#pytest.hookspec.pytest_assertion_pass "_pytest.hookspec.pytest_assertion_pass") 훅이 구현되어 있으면 통과한 assertion에 대해서도 이 훅이 호출됩니다.

  **매개변수:**
    - **config** – pytest 설정 객체입니다.
    - **op** – 연산자입니다(예: `"=="`, `"!="`, `"not in"`).
    - **left** – 왼쪽 피연산자입니다.
    - **right** – 오른쪽 피연산자입니다.

  ### conftest 플러그인에서 사용하기

  모든 conftest 파일에서 이 훅을 구현할 수 있습니다. 주어진 항목에 대해서는 그 항목의 디렉터리와 상위 디렉터리에 있는 conftest 파일만 참조합니다.

예를 들어 `Foo` 객체에 대한 다른 설명을 제공하는 다음 훅을 [conftest.py](../reference/fixtures.md#conftest-py) 파일에 추가한다고 해 보겠습니다.

```python
# content of conftest.py
from test_foocompare import Foo

def pytest_assertrepr_compare(op, left, right):
    if isinstance(left, Foo) and isinstance(right, Foo) and op == "==":
        return [
            "Comparing Foo instances:",
            f"   vals: {left.val} != {right.val}",
        ]
```

이제 다음과 같은 테스트 모듈이 있을 때

```python
# content of test_foocompare.py
class Foo:
    def __init__(self, val):
        self.val = val

    def __eq__(self, other):
        return self.val == other.val

def test_compare():
    f1 = Foo(1)
    f2 = Foo(2)
    assert f1 == f2
```

테스트 모듈을 실행하면 conftest 파일에 정의한 사용자 지정 출력을 볼 수 있습니다.

```pytest
$ pytest -q test_foocompare.py
F                                                                    [100%]
================================= FAILURES =================================
_______________________________ test_compare _______________________________

    def test_compare():
        f1 = Foo(1)
        f2 = Foo(2)
>       assert f1 == f2
E       assert Comparing Foo instances:
E            vals: 1 != 2

test_foocompare.py:12: AssertionError
========================= short test summary info ==========================
FAILED test_foocompare.py::test_compare - assert Comparing Foo instances:
1 failed in 0.12s
```

## 테스트 함수에서 None이 아닌 값 반환하기

테스트 함수가 `None`이 아닌 값을 반환하면 [`pytest.PytestReturnNotNoneWarning`](../reference/reference.md#pytest.PytestReturnNotNoneWarning "pytest.PytestReturnNotNoneWarning")이 발생합니다.

이 경고는 `bool`(예: `True` 또는 `False`)을 반환하면 테스트의 통과나 실패가 결정된다고 생각하는 초보자의 흔한 실수를 막는 데 도움이 됩니다.

예제:

```python
@pytest.mark.parametrize(
    ["a", "b", "result"],
    [
        [1, 2, 5],
        [2, 3, 8],
        [5, 3, 18],
    ],
)
def test_foo(a, b, result):
    return foo(a, b) == result  # Incorrect usage, do not do this.
```

pytest는 반환값을 무시하므로, 반환한 값에 따라 테스트가 실패하는 일이 결코 없다는 사실이 의외일 수 있습니다.

올바른 해결 방법은 `return` 문을 `assert`로 바꾸는 것입니다.

```python
@pytest.mark.parametrize(
    ["a", "b", "result"],
    [
        [1, 2, 5],
        [2, 3, 8],
        [5, 3, 18],
    ],
)
def test_foo(a, b, result):
    assert foo(a, b) == result
```

## assertion 검사의 세부 사항

실패한 assertion의 세부 정보는 assert 문을 실행하기 전에 재작성하는 방식으로 보고합니다. 재작성된 assert 문은 assertion 실패 메시지에 검사 정보를 넣습니다. `pytest`는 테스트 수집 과정에서 직접 발견한 테스트 모듈만 재작성하므로, **그 자체가 테스트 모듈이 아닌 보조 모듈의 assert는 재작성되지 않습니다**.

임포트하는 모듈에 대해 assertion 재작성을 직접 활성화하려면, 모듈을 임포트하기 전에 [register_assert_rewrite](writing_plugins.md#assertion-rewriting)를 호출하면 됩니다(루트 `conftest.py`에서 하는 것이 좋습니다).

더 자세한 정보는 Benjamin Peterson이 쓴 [Behind the scenes of pytest’s new assertion rewriting](http://pybites.blogspot.com/2011/07/behind-scenes-of-pytests-new-assertion.html)을 참고하세요.

### 디스크에 파일을 캐시하는 assertion 재작성

`pytest`는 캐싱을 위해 재작성한 모듈을 디스크에 저장합니다. `conftest.py` 파일 맨 위에 다음을 추가하면 이 동작을 비활성화할 수 있습니다(예를 들어 파일을 자주 옮기는 프로젝트에서 오래된 `.pyc` 파일이 남지 않게 하려는 경우).

```python
import sys

sys.dont_write_bytecode = True
```

이렇게 해도 assertion 검사의 이점은 그대로 누릴 수 있으며, 달라지는 점은 `.pyc` 파일이 디스크에 캐시되지 않는다는 것뿐입니다.

또한 읽기 전용 파일 시스템이나 zip 파일처럼 새 `.pyc` 파일을 쓸 수 없는 환경에서는 재작성 과정에서 캐싱을 조용히 건너뜁니다.

### assert 재작성 비활성화하기

`pytest`는 임포트 훅으로 새 `pyc` 파일을 써서 임포트 시점에 테스트 모듈을 재작성합니다. 대부분은 이 과정이 드러나지 않게 잘 동작합니다. 하지만 임포트 메커니즘을 직접 다루고 있다면 임포트 훅이 방해가 될 수 있습니다.

이런 경우 두 가지 방법이 있습니다.

- docstring에 `PYTEST_DONT_REWRITE` 문자열을 추가해 특정 모듈의 재작성을 비활성화합니다.
- [`--assert=plain`](../reference/reference.md#cmdoption-assert)을 사용해 모든 모듈의 재작성을 비활성화합니다.
