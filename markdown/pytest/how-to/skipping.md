<!-- 원문: https://docs.pytest.org/en/stable/how-to/skipping.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 성공할 수 없는 테스트를 skip과 xfail로 처리하는 방법

특정 플랫폼에서 실행할 수 없거나 실패할 것으로 예상하는 테스트 함수에 마크를 붙이면, pytest가 이를 알맞게 처리하고 테스트 스위트를 *초록색*으로 유지하면서 테스트 세션의 요약을 제시할 수 있습니다.

**skip**은 어떤 조건이 충족될 때만 테스트가 통과할 것으로 기대하며, 그렇지 않으면 pytest가 테스트 실행을 아예 건너뛰어야 한다는 뜻입니다. 흔한 예로는 Windows가 아닌 플랫폼에서 Windows 전용 테스트를 건너뛰거나, 현재 사용할 수 없는 외부 자원(예: 데이터베이스)에 의존하는 테스트를 건너뛰는 것이 있습니다.

**xfail**은 어떤 이유로 테스트가 실패할 것으로 예상한다는 뜻입니다. 흔한 예로는 아직 구현하지 않은 기능이나 아직 고치지 않은 버그에 대한 테스트가 있습니다. 실패할 것으로 예상했는데도(`pytest.mark.xfail`로 마크됨) 테스트가 통과하면 **xpass**가 되며 테스트 요약에 보고됩니다.

`pytest`는 *skip* 테스트와 *xfail* 테스트를 따로 세고 나열합니다. 출력이 어수선해지지 않도록 skip/xfail된 테스트의 자세한 정보는 기본적으로 표시하지 않습니다. [`-r`](../reference/reference.md#cmdoption-r) 옵션을 사용하면 테스트 진행 상황에 표시되는 “짧은” 문자에 해당하는 세부 정보를 볼 수 있습니다.

```bash
pytest -rxXs  # show extra info on xfailed, xpassed, and skipped tests
```

[`-r`](../reference/reference.md#cmdoption-r) 옵션에 대한 자세한 내용은 `pytest -h`를 실행해 확인할 수 있습니다.

([내장 설정 파일 옵션](../reference/customize.md#how-to-change-command-line-options-defaults) 참고)

## 테스트 함수 건너뛰기

테스트 함수를 건너뛰는 가장 간단한 방법은 `skip` 데코레이터로 마크하는 것입니다. 선택적으로 `reason`을 전달할 수 있습니다.

```python
@pytest.mark.skip(reason="no way of currently testing this")
def test_the_unknown(): ...
```

또는 `pytest.skip(reason)` 함수를 호출해 테스트 실행이나 준비 과정에서 명령형으로 건너뛸 수도 있습니다.

```python
def test_function():
    if not valid_config():
        pytest.skip("unsupported configuration")
```

명령형 방식은 임포트 시점에 건너뛸 조건을 평가할 수 없을 때 유용합니다.

모듈 수준에서 `pytest.skip(reason, allow_module_level=True)`를 사용해 모듈 전체를 건너뛸 수도 있습니다.

```python
import sys

import pytest

if not sys.platform.startswith("win"):
    pytest.skip("skipping windows-only tests", allow_module_level=True)
```

**레퍼런스**: [pytest.mark.skip](../reference/reference.md#pytest-mark-skip-ref)

### `skipif`

조건에 따라 건너뛰려면 대신 `skipif`를 사용할 수 있습니다. 다음은 Python3.13보다 이전 인터프리터에서 실행할 때 건너뛰도록 테스트 함수를 마크하는 예입니다.

```python
import sys

@pytest.mark.skipif(sys.version_info < (3, 13), reason="requires python3.13 or higher")
def test_function(): ...
```

수집 중에 조건이 `True`로 평가되면 테스트 함수를 건너뛰며, `-rs`를 사용하면 지정한 이유가 요약에 표시됩니다.

`skipif` 마커를 모듈 사이에서 공유할 수 있습니다. 다음 테스트 모듈을 살펴보세요.

```python
# content of test_mymodule.py
import mymodule

minversion = pytest.mark.skipif(
    mymodule.__versioninfo__ < (1, 1), reason="at least mymodule-1.1 required"
)

@minversion
def test_function(): ...
```

마커를 임포트해 다른 테스트 모듈에서 재사용할 수 있습니다.

```python
# test_myothermodule.py
from test_mymodule import minversion

@minversion
def test_anotherfunction(): ...
```

더 큰 테스트 스위트에서는 마커를 정의하는 파일을 하나 두고 테스트 스위트 전체에 일관되게 적용하는 것이 대개 좋은 생각입니다.

또는 불리언 대신 [조건 문자열](https://docs.pytest.org/en/stable/historical-notes.html#string-conditions)을 사용할 수도 있지만, 모듈 사이에서 쉽게 공유할 수 없으므로 주로 하위 호환성을 위해 지원합니다.

**레퍼런스**: [pytest.mark.skipif](../reference/reference.md#pytest-mark-skipif-ref)

### 클래스나 모듈의 모든 테스트 함수 건너뛰기

(다른 마커와 마찬가지로) `skipif` 마커를 클래스에 사용할 수 있습니다.

```python
@pytest.mark.skipif(sys.platform == "win32", reason="does not run on windows")
class TestPosixCalls:
    def test_function(self):
        "will not be setup or run under 'win32' platform"
```

조건이 `True`이면 이 마커는 그 클래스의 각 테스트 메서드에 대해 건너뜀 결과를 냅니다.

모듈의 모든 테스트 함수를 건너뛰려면 [`pytestmark`](../reference/reference.md#globalvar-pytestmark) 전역 변수를 사용할 수 있습니다.

```python
# test_module.py
pytestmark = pytest.mark.skipif(...)
```

테스트 함수에 여러 `skipif` 데코레이터를 적용하면 건너뛸 조건 중 하나라도 참이면 건너뜁니다.

### 파일이나 디렉터리 건너뛰기

때로는 파일이나 디렉터리 전체를 건너뛰어야 할 수 있습니다. 예를 들어 테스트가 특정 Python 버전의 기능에 의존하거나 pytest가 실행하지 않았으면 하는 코드가 들어 있는 경우입니다. 이때는 파일과 디렉터리를 수집에서 제외해야 합니다. 자세한 내용은 [테스트 수집 사용자 지정하기](../example/pythoncollection.md#customizing-test-collection)를 참고하세요.

### 임포트할 의존성이 없을 때 건너뛰기

모듈 수준, 테스트 안, 또는 테스트 준비 함수에서 [pytest.importorskip](../reference/reference.md#pytest-importorskip-ref)를 사용하면 임포트할 수 없을 때 테스트를 건너뛸 수 있습니다.

```python
docutils = pytest.importorskip("docutils")
```

여기서 `docutils`를 임포트할 수 없으면 테스트는 건너뜀 결과가 됩니다. 라이브러리의 버전 번호에 따라 건너뛸 수도 있습니다.

```python
docutils = pytest.importorskip("docutils", minversion="0.3")
```

버전은 지정한 모듈의 `__version__` 어트리뷰트에서 읽습니다.

### 요약

다음은 여러 상황에서 모듈의 테스트를 건너뛰는 방법을 정리한 간단한 안내입니다.

1. 모듈의 모든 테스트를 무조건 건너뛰기:

> ```python
> pytestmark = pytest.mark.skip("all tests still WIP")
> ```

2. 어떤 조건에 따라 모듈의 모든 테스트 건너뛰기:

> ```python
> pytestmark = pytest.mark.skipif(sys.platform == "win32", reason="tests for linux only")
> ```

3. 임포트할 수 없는 것이 있을 때 모듈의 모든 테스트 건너뛰기:

> ```python
> pexpect = pytest.importorskip("pexpect")
> ```

## XFail: 테스트 함수를 실패할 것으로 예상된다고 마크하기

`xfail` 마커를 사용하면 테스트가 실패할 것으로 예상한다고 표시할 수 있습니다.

```python
@pytest.mark.xfail
def test_function(): ...
```

이 테스트는 실행되지만 실패해도 트레이스백이 보고되지 않습니다. 대신 터미널 보고서의 “실패가 예상됨”(`XFAIL`) 절이나 “예상과 달리 통과함”(`XPASS`) 절에 나열됩니다.

또는 테스트나 그 준비 함수 안에서 명령형으로 테스트를 `XFAIL`로 마크할 수도 있습니다.

```python
def test_function():
    if not valid_config():
        pytest.xfail("failing configuration (but should work)")
```

```python
def test_function2():
    import slow_module

    if slow_module.slow_function():
        pytest.xfail("slow_module taking too long")
```

이 두 예제는 모듈 수준에서 조건을 검사하고 싶지 않은 상황을 보여 줍니다. 그렇게 하지 않으면 마크의 조건은 모듈 수준에서 평가됩니다.

이렇게 하면 `test_function`은 `XFAIL`이 됩니다. 마커와 달리 [`pytest.xfail()`](../reference/reference.md#pytest.xfail "pytest.xfail") 호출 뒤의 다른 코드는 실행되지 않는다는 점에 유의하세요. 내부적으로 알려진 예외를 발생시키는 방식으로 구현되어 있기 때문입니다.

**레퍼런스**: [pytest.mark.xfail](../reference/reference.md#pytest-mark-xfail-ref)

### `condition` 매개변수

테스트가 특정 조건에서만 실패할 것으로 예상된다면 그 조건을 첫 번째 매개변수로 전달할 수 있습니다.

```python
@pytest.mark.xfail(sys.platform == "win32", reason="bug in a 3rd party library")
def test_function(): ...
```

이유도 함께 전달해야 한다는 점에 유의하세요([pytest.mark.xfail](../reference/reference.md#pytest-mark-xfail-ref)의 매개변수 설명 참고).

### `reason` 매개변수

`reason` 매개변수로 예상된 실패의 이유를 지정할 수 있습니다.

```python
@pytest.mark.xfail(reason="known parser issue")
def test_function(): ...
```

### `raises` 매개변수

테스트가 실패하는 이유를 더 구체적으로 지정하려면 `raises` 인수에 예외 하나 또는 예외의 튜플을 지정할 수 있습니다.

```python
@pytest.mark.xfail(raises=RuntimeError)
def test_function(): ...
```

그러면 `raises`에 언급되지 않은 예외로 실패한 테스트는 일반적인 실패로 보고됩니다.

### `run` 매개변수

테스트를 xfail로 마크하고 그렇게 보고하되 실행조차 하지 않아야 한다면 `run` 매개변수를 `False`로 사용하세요.

```python
@pytest.mark.xfail(run=False)
def test_function(): ...
```

인터프리터를 중단시키므로 나중에 조사해야 하는 테스트를 xfail로 처리할 때 특히 유용합니다.

### `strict` 매개변수

기본적으로 `XFAIL`과 `XPASS`는 모두 테스트 스위트를 실패로 만들지 않습니다. 키워드 전용 매개변수 `strict`를 `True`로 설정하면 이를 바꿀 수 있습니다.

```python
@pytest.mark.xfail(strict=True)
def test_function(): ...
```

이렇게 하면 이 테스트의 `XPASS`(“예상과 달리 통과함”) 결과가 테스트 스위트를 실패로 만듭니다.

`strict_xfail` ini 옵션을 사용해 `strict` 매개변수의 기본값을 변경할 수 있습니다.

tomlini

```toml
[pytest]
xfail_strict = true
```

```ini
[pytest]
strict_xfail = true
```

### xfail 무시하기

명령줄에서 다음과 같이 지정하면

```bash
pytest --runxfail
```

`xfail`로 마크된 테스트를 마크되지 않은 것처럼 강제로 실행하고 보고하게 할 수 있습니다. 이렇게 하면 [`pytest.xfail()`](../reference/reference.md#pytest.xfail "pytest.xfail")도 아무 효과가 없게 됩니다.

### 예제

다음은 여러 사용법을 담은 간단한 테스트 파일입니다.

```python
from __future__ import annotations

import pytest

xfail = pytest.mark.xfail

@xfail
def test_hello():
    assert 0

@xfail(run=False)
def test_hello2():
    assert 0

@xfail("hasattr(os, 'sep')")
def test_hello3():
    assert 0

@xfail(reason="bug 110")
def test_hello4():
    assert 0

@xfail('pytest.__version__[0] != "17"')
def test_hello5():
    assert 0

def test_hello6():
    pytest.xfail("reason")

@xfail(raises=IndexError)
def test_hello7():
    x = []
    x[1] = 1
```

xfail을 보고하는 옵션으로 실행하면 다음과 같은 출력이 나옵니다.

```pytest
! pytest -rx xfail_demo.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-6.x.y, py-1.x.y, pluggy-1.x.y
cachedir: $PYTHON_PREFIX/.pytest_cache
rootdir: $REGENDOC_TMPDIR/example
collected 7 items

xfail_demo.py xxxxxxx                                                [100%]

========================= short test summary info ==========================
XFAIL xfail_demo.py::test_hello
XFAIL xfail_demo.py::test_hello2
  reason: [NOTRUN]
XFAIL xfail_demo.py::test_hello3
  condition: hasattr(os, 'sep')
XFAIL xfail_demo.py::test_hello4
  bug 110
XFAIL xfail_demo.py::test_hello5
  condition: pytest.__version__[0] != "17"
XFAIL xfail_demo.py::test_hello6
  reason: reason
XFAIL xfail_demo.py::test_hello7
============================ 7 xfailed in 0.12s ============================
```

## parametrize와 함께 skip/xfail 사용하기

parametrize를 사용할 때 skip과 xfail 같은 마커를 개별 테스트 인스턴스에 적용할 수 있습니다.

```python
import sys

import pytest

@pytest.mark.parametrize(
    ("n", "expected"),
    [
        (1, 2),
        pytest.param(1, 0, marks=pytest.mark.xfail),
        pytest.param(1, 3, marks=pytest.mark.xfail(reason="some bug")),
        (2, 3),
        (3, 4),
        (4, 5),
        pytest.param(
            10, 11, marks=pytest.mark.skipif(sys.version_info >= (3, 0), reason="py2k")
        ),
    ],
)
def test_increment(n, expected):
    assert n + 1 == expected
```
