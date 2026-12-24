<!-- 원문: https://numpy.org/doc/stable/reference/testing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 테스트 지침

## 소개

1.15 릴리스 전까지 NumPy는 [nose](https://nose.readthedocs.io/en/latest/) 테스트 프레임워크를 사용했으며, 지금은 [pytest](https://pytest.readthedocs.io) 프레임워크를 사용합니다. 이전 numpy 프레임워크를 사용하는 다운스트림 프로젝트를 지원하기 위해 이전 프레임워크도 여전히 유지 관리되지만, NumPy의 모든 테스트는 pytest를 사용해야 합니다.

목표는 NumPy의 모든 모듈과 패키지가 철저한 단위 테스트 모음을 갖추는 것입니다. 이 테스트는 주어진 루틴의 전체 기능뿐 아니라 잘못되거나 예상치 못한 입력 인수에 대한 견고성도 시험해야 합니다. 커버리지가 좋은 잘 설계된 테스트는 리팩터링의 용이성에 엄청난 차이를 만듭니다. 루틴에서 새 버그가 발견될 때마다 그 특정 사례에 대한 새 테스트를 작성해 테스트 스위트에 추가함으로써, 그 버그가 알아차리지 못한 사이에 다시 들어오는 것을 막아야 합니다.

참고

SciPy는 [`numpy.testing`](routines.testing.md#module-numpy.testing "numpy.testing")의 테스트 프레임워크를 사용하므로, 아래에 나오는 NumPy 예제는 모두 SciPy에도 적용됩니다

## NumPy 테스트하기

NumPy는 여러 가지 방법으로 테스트할 수 있으므로 편한 방법을 선택하세요.

### Python 내부에서 테스트 실행하기

설치된 NumPy는 [`numpy.test`](#numpy.test "numpy.test")로 테스트할 수 있습니다. 예를 들어 NumPy의 전체 테스트 스위트를 실행하려면 다음을 사용합니다:

```python
>>> import numpy
>>> numpy.test(label='slow')
```

test 메서드는 두 개 이상의 인수를 받을 수 있습니다. 첫 번째 `label`은 무엇을 테스트할지 지정하는 문자열이고, 두 번째 `verbose`는 출력의 상세 수준을 나타내는 정수입니다. 자세한 내용은 [`numpy.test`](#numpy.test "numpy.test")의 docstring을 참고하세요. `label`의 기본값은 ‘fast’이며 표준 테스트를 실행합니다. 문자열 ‘full’은 실행이 느리다고 표시된 테스트를 포함한 전체 테스트를 실행합니다. `verbose`가 1 이하이면 테스트는 실행되는 테스트에 대한 정보 메시지만 표시하지만, 1보다 크면 누락된 테스트에 대한 경고도 제공합니다. 따라서 모든 테스트를 실행하고 어떤 모듈에 테스트가 없는지에 대한 메시지를 받으려면 다음과 같이 합니다:

```python
>>> numpy.test(label='full', verbose=2)  # or numpy.test('full', 2)
```

마지막으로, NumPy의 일부(예: `_core` 모듈)만 테스트하고 싶다면 다음을 사용합니다:

```python
>>> numpy._core.test()
```

### 명령줄에서 테스트 실행하기

NumPy 자체를 개발하기 위해 NumPy를 빌드하려면 [spin 유틸리티](../dev/spin.md#spin-tool)를 사용하세요.

NumPy의 전체 테스트 스위트를 실행하려면 다음과 같이 합니다:

```python
$ spin test -m full
```

NumPy의 일부를 테스트하려면 다음과 같이 합니다:

```python
$ spin test -t numpy/_core/tests
```

테스트에 대한 자세한 정보는 [빌드 테스트하기](../dev/development_environment.md#testing-builds)를 참고하세요

### 여러 스레드에서 테스트 실행하기

NumPy의 스레드 안전성에 대한 스트레스 테스트를 돕기 위해, 테스트 스위트를 [pytest-run-parallel](https://github.com/Quansight-Labs/pytest-run-parallel)로 실행할 수 있습니다. `pytest-run-parallel`을 설치하려면 다음과 같이 합니다:

```python
$ pip install pytest-run-parallel
```

테스트 스위트를 여러 스레드에서 실행하려면 다음과 같이 합니다:

```python
$ spin test -p auto # have pytest-run-parallel detect the number of available cores
$ spin test -p 4 # run each test under 4 threads
$ spin test -p auto -- --skip-thread-unsafe=true # run ONLY tests that are thread-safe
```

CI 작업이 `pytest-run-parallel`을 사용하므로, 새 테스트를 작성할 때는 이 환경에서 실패하지 않는지 테스트해 볼 가치가 있습니다. 스레드 안전한 테스트를 작성하는 방법에 대한 팁은 [여기](#writing-thread-safe-tests)에서 확인할 수 있습니다.

참고

이상적으로는 3.14 이상의 [자유 스레드 빌드 Python](https://docs.python.org/3/howto/free-threading-python.html)으로 `pytest-run-parallel`을 실행해야 합니다. 자유 스레드가 아닌 Python 버전을 사용하기로 했다면 환경 변수 `PYTHON_CONTEXT_AWARE_WARNINGS`와 `PYTHON_THREAD_INHERIT_CONTEXT`를 1로 설정해야 합니다.

### doctest 실행하기

NumPy 문서에는 코드 예제인 “doctest”가 들어 있습니다. 예제가 올바른지 확인하려면 `scipy-doctest` 패키지를 설치하고:

```python
$ pip install scipy-doctest
```

다음 중 하나를 실행합니다:

```python
$ spin check-docs -v
$ spin check-docs numpy/linalg
$ spin check-docs -- -k 'det and not slogdet'
```

`spin test`를 사용할 때는 doctest가 실행되지 않는다는 점에 유의하세요.

### 테스트를 실행하는 다른 방법

[vscode](https://code.visualstudio.com/docs/python/testing#_enable-a-test-framework)나 [pycharm](https://www.jetbrains.com/help/pycharm/testing-your-first-python-application.html) 같은 선호하는 IDE를 사용해 테스트를 실행합니다

## 자체 테스트 작성하기

NumPy의 일부가 되었으면 하는 코드를 작성한다면, 코드를 개발하면서 테스트도 함께 작성해 주세요. NumPy 패키지 디렉터리의 모든 Python 모듈, 확장 모듈, 서브패키지에는 해당하는 `test_<name>.py` 파일이 있어야 합니다. Pytest는 이 파일에서 테스트 메서드(이름이 `test*`인 것)와 테스트 클래스(이름이 `Test*`인 것)를 검사합니다.

함수 `zzz()`를 포함하는 NumPy 모듈 `numpy/xxx/yyy.py`가 있다고 가정해 봅시다. 이 함수를 테스트하려면 `test_yyy.py`라는 테스트 모듈을 만듭니다. `zzz`의 한 가지 측면만 테스트하면 된다면 간단히 테스트 함수를 추가하면 됩니다:

```python
def test_zzz():
    assert zzz() == 'Hello from zzz'
```

더 흔하게는 여러 테스트를 함께 묶어야 하므로 테스트 클래스를 만듭니다:

```python
# import xxx symbols
from numpy.xxx.yyy import zzz
import pytest

class TestZzz:
    def test_simple(self):
        assert zzz() == 'Hello from zzz'

    def test_invalid_parameter(self):
        with pytest.raises(ValueError, match='.*some matching regex.*'):
            ...
```

이 테스트 메서드 안에서는 `assert` 문이나 특화된 단언 함수를 사용해 특정 가정이 유효한지 테스트합니다. 단언이 실패하면 테스트가 실패합니다. 일반적인 단언 함수는 다음과 같습니다.

- [`numpy.testing.assert_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_equal.html#numpy.testing.assert_equal "(numpyref에서)"): 결과 배열과 기준 배열의 요소가 정확히 같은지 테스트합니다.
- [`numpy.testing.assert_allclose`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_allclose.html#numpy.testing.assert_allclose "(numpyref에서)"): 결과 배열과 기준 배열의 요소가 거의 같은지(즉 지정한 상대 허용 오차와 절대 허용 오차 이내인지) 테스트합니다.
- [`numpy.testing.assert_array_less`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_array_less.html#numpy.testing.assert_array_less "(numpyref에서)"): 결과 배열과 기준 배열 사이의 (엄격한) 요소별 대소 순서를 테스트합니다.

기본적으로 이 단언 함수들은 배열의 숫자 값만 비교합니다. 배열의 dtype과 형상도 확인하려면 `strict=True` 옵션을 사용하는 것을 고려하세요.

사용자 정의 단언이 필요하면 Python `assert` 문을 사용하세요. `pytest`는 실패할 때 유용한 정보를 출력하도록 내부적으로 `assert` 문을 다시 작성하므로, 레거시 변형인 `numpy.testing.assert_`보다 이를 우선해 사용해야 합니다. 일반 `assert` 문은 `-O`를 사용해 Python을 최적화 모드로 실행하면 무시되지만, pytest로 테스트를 실행할 때는 문제가 되지 않습니다.

마찬가지로, 더 폭넓게 사용되는 pytest 함수 `pytest.raises`와 `pytest.warns`를 레거시 함수 [`numpy.testing.assert_raises`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_raises.html#numpy.testing.assert_raises "(numpyref에서)")와 [`numpy.testing.assert_warns`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.assert_warns.html#numpy.testing.assert_warns "(numpyref에서)")보다 우선해 사용해야 합니다. 이 버전은 `match` 매개변수도 받으며, 의도한 경고나 오류를 정확히 겨냥하기 위해 항상 이 매개변수를 사용해야 합니다.

`test_` 함수나 메서드에는 docstring이 없어야 한다는 점에 유의하세요. docstring이 있으면 `verbose=2`(또는 비슷한 상세 수준 설정)로 테스트 스위트를 실행한 출력에서 테스트를 식별하기 어려워지기 때문입니다. 일반 주석(`#`)을 사용해 테스트의 의도를 설명하고, 익숙하지 않은 독자가 코드를 해석하는 데 도움을 주세요.

또한 NumPy의 많은 부분은 원래 단위 테스트 없이 작성된 레거시 코드이므로, 아직 테스트가 없는 모듈이 여러 개 있습니다. 이러한 모듈 중 하나를 골라 테스트를 개발하는 것을 환영합니다.

### 테스트에서 C 코드 사용하기

NumPy는 풍부한 [C-API](c-api/index.md#c-api)를 제공합니다. 이 API는 NumPy의 내부를 전혀 모르는 “것처럼” 공식 C-API 인터페이스만 사용해 작성한 c-확장 모듈로 테스트합니다. 이러한 모듈의 예로는 `_rational_tests`에 있는 사용자 정의 `rational` dtype 테스트나, 바이너리 배포판의 일부인 `_umath_tests`에 있는 ufunc 메커니즘 테스트가 있습니다. 버전 1.21부터는 테스트 안에 C 코드 조각을 작성할 수도 있으며, 이 코드는 로컬에서 c-확장 모듈로 컴파일되어 python에 로드됩니다.

**numpy.testing.extbuild.build_and_import_extension(*modname*, *functions*, *, *prologue=''*, *build_dir=None*, *include_dirs=None*, *more_init=''*)**
  함수 조각의 목록 *functions*로 c-확장 모듈 *modname*을 빌드하고 임포트합니다.

  **매개변수:**
    **functions : 조각의 리스트**
      각 조각은 func_name, 호출 규약, 코드 조각의 시퀀스입니다.

    **prologue : string**
      나머지보다 앞에 올 코드로, 보통 추가 `#include`나 `#define` 매크로입니다.

    **build_dir : pathlib.Path**
      모듈을 빌드할 위치로, 보통 임시 디렉터리입니다

    **include_dirs : list**
      컴파일할 때 include 파일을 찾을 추가 디렉터리입니다

    **more_init : string**
      모듈의 PyMODINIT_FUNC에 나타날 코드입니다

  **반환값:**
    **out: module**
      모듈이 로드되어 사용할 준비가 된 상태입니다

  예제

  ```python
  >>> functions = [("test_bytes", "METH_O", """
      if ( !PyBytesCheck(args)) {
          Py_RETURN_FALSE;
      }
      Py_RETURN_TRUE;
  """)]
  >>> mod = build_and_import_extension("testme", functions)
  >>> assert not mod.test_bytes('abc')
  >>> assert mod.test_bytes(b'abc')
  ```

### 테스트에 레이블 지정하기

위와 같이 레이블이 없는 테스트는 기본 `numpy.test()` 실행에서 실행됩니다. 테스트를 느린 것으로 표시해 전체 실행인 `numpy.test(label='full')`에서만 실행되게 하려면 `pytest.mark.slow`로 레이블을 지정할 수 있습니다:

```python
import pytest

@pytest.mark.slow
def test_big(self):
    print('Big, slow test')
```

메서드도 마찬가지입니다:

```python
class test_zzz:
    @pytest.mark.slow
    def test_simple(self):
        assert_(zzz() == 'Hello from zzz')
```

### setup과 teardown 메서드

NumPy는 원래 *pytest*의 기능인 xunit setup과 teardown을 사용했습니다. 이제는 필요한 테스트가 명시적으로 호출하는 setup 메서드와 teardown 메서드의 사용을 권장합니다:

```python
class TestMe:
    def setup(self):
        print('doing setup')
        return 1

    def teardown(self):
        print('doing teardown')

    def test_xyz(self):
        x = self.setup()
        assert x == 1
        self.teardown()
```

이 방식은 스레드 안전하므로 테스트를 `pytest-run-parallel`로 실행할 수 있습니다. pytest setup 픽스처(예: xunit setup 메서드)를 사용하는 것은 일반적으로 스레드 안전하지 않으며 스레드 안전성 테스트 실패를 일으킬 가능성이 높습니다.

`pytest`는 특수 인수를 통해 자동으로 사용할 수 있는, 다양한 스코프의 더 일반적인 픽스처를 지원합니다. 예를 들어 특수 인수 이름 `tmp_path`는 테스트에서 임시 디렉터리를 만드는 데 사용됩니다. 그러나 픽스처는 꼭 필요한 곳에만 사용해야 합니다.

### 매개변수화된 테스트

`pytest`의 매우 좋은 기능 중 하나는 `pytest.mark.parametrize` 데코레이터를 사용해 여러 매개변수 값에 걸쳐 쉽게 테스트할 수 있다는 것입니다. 예를 들어 세 가지 배열 크기와 두 가지 데이터 타입의 모든 조합에 대해 `linalg.solve`를 테스트하고 싶다고 가정해 봅시다:

```python
@pytest.mark.parametrize('dimensionality', [3, 10, 25])
@pytest.mark.parametrize('dtype', [np.float32, np.float64])
def test_solve(dimensionality, dtype):
    np.random.seed(842523)
    A = np.random.random(size=(dimensionality, dimensionality)).astype(dtype)
    b = np.random.random(size=dimensionality).astype(dtype)
    x = np.linalg.solve(A, b)
    eps = np.finfo(dtype).eps
    assert_allclose(A @ x, b, rtol=eps*1e2, atol=0)
    assert x.dtype == np.dtype(dtype)
```

### doctest

doctest는 함수의 동작을 문서화하는 동시에 그 동작을 테스트할 수 있게 하는 편리한 방법입니다. 함수의 docstring에 대화형 Python 세션의 출력을 포함할 수 있으며, 테스트 프레임워크는 예제를 실행해 실제 출력을 예상 출력과 비교할 수 있습니다.

`test()` 호출에 `doctests` 인수를 추가하면 doctest를 실행할 수 있습니다. 예를 들어 numpy.lib의 모든 테스트(doctest 포함)를 실행하려면 다음과 같이 합니다:

```python
>>> import numpy as np
>>> np.lib.test(doctests=True)
```

doctest는 `import numpy as np`를 실행한 새 Python 인스턴스에 있는 것처럼 실행됩니다. NumPy 서브패키지의 일부인 테스트에서는 그 서브패키지가 이미 임포트되어 있습니다. 예를 들어 `numpy/linalg/tests/`의 테스트에서는 `from numpy import linalg`가 이미 실행된 상태로 네임스페이스가 만들어집니다.

### `tests/`

코드와 테스트를 같은 디렉터리에 두는 대신, 주어진 서브패키지의 모든 테스트를 `tests/` 하위 디렉터리에 둡니다. 이 예에서는 `numpy/xxx/`에 `tests/` 디렉터리가 아직 없다면 만들어야 합니다. 따라서 `test_yyy.py`의 경로는 `numpy/xxx/tests/test_yyy.py`입니다.

`numpy/xxx/tests/test_yyy.py`를 작성한 뒤에는 `tests/` 디렉터리로 이동해 다음을 입력하면 테스트를 실행할 수 있습니다:

```python
python test_yyy.py
```

또는 `numpy/xxx/tests/`를 Python 경로에 추가했다면 다음과 같이 인터프리터에서 대화식으로 테스트를 실행할 수 있습니다:

```python
>>> import test_yyy
>>> test_yyy.test()
```

### `__init__.py`와 `setup.py`

그러나 보통은 `tests/` 디렉터리를 python 경로에 추가하는 것이 바람직하지 않습니다. 대신 모듈 `xxx`에서 직접 테스트를 호출하는 것이 더 좋습니다. 이를 위해 패키지의 `__init__.py` 파일 끝에 다음 줄을 넣기만 하면 됩니다:

```python
...
def test(level=1, verbosity=1):
    from numpy.testing import Tester
    return Tester().test(level, verbosity)
```

setup.py의 구성 부분에도 tests 디렉터리를 추가해야 합니다:

```python
...
def configuration(parent_package='', top_path=None):
    ...
    config.add_subpackage('tests')
    return config
...
```

이제 다음과 같이 모듈을 테스트할 수 있습니다:

```python
>>> import numpy
>>> numpy.xxx.test()
```

또한 전체 NumPy 테스트 스위트를 호출할 때 작성한 테스트가 발견되어 실행됩니다:

```python
>>> import numpy
>>> numpy.test()
# your tests are included and run automatically!
```

## 팁과 요령

### 알려진 실패와 테스트 건너뛰기

때로는 테스트를 건너뛰거나 알려진 실패로 표시하고 싶을 수 있습니다. 예를 들어 테스트할 코드보다 테스트 스위트를 먼저 작성하는 경우나, 테스트가 특정 아키텍처에서만 실패하는 경우가 그렇습니다.

테스트를 건너뛰려면 간단히 `skipif`를 사용합니다:

```python
import pytest

@pytest.mark.skipif(SkipMyTest, reason="Skipping this test because...")
def test_something(foo):
    ...
```

`SkipMyTest`가 0이 아닌 값으로 평가되면 테스트는 건너뛴 것으로 표시되며, 상세 테스트 출력의 메시지는 `skipif`에 주어진 두 번째 인수입니다. 마찬가지로 `xfail`을 사용해 테스트를 알려진 실패로 표시할 수 있습니다:

```python
import pytest

@pytest.mark.xfail(MyTestFails, reason="This test is known to fail because...")
def test_something_else(foo):
    ...
```

물론 인수 없이 `skip`이나 `xfail`을 사용해 각각 테스트를 조건 없이 건너뛰거나 알려진 실패로 표시할 수 있습니다.

테스트 실행이 끝나면 건너뛴 테스트와 알려진 실패 테스트의 총수가 표시됩니다. 건너뛴 테스트는 테스트 결과에 `'S'`(`verbose > 1`이면 `'SKIPPED'`)로 표시되고, 알려진 실패 테스트는 `'x'`(`verbose > 1`이면 `'XFAIL'`)로 표시됩니다.

### 무작위 데이터에 대한 테스트

무작위 데이터에 대한 테스트는 좋지만, 테스트 실패는 새 버그나 회귀를 드러내기 위한 것이므로 대부분 통과하다가 코드 변경 없이 가끔 실패하는 테스트는 도움이 되지 않습니다. 무작위 데이터를 생성하기 전에 난수 시드를 설정해 데이터를 결정적으로 만드세요. `rng = numpy.random.RandomState(some_number)`를 사용해 [`numpy.random.RandomState`](random/legacy.md#numpy.random.RandomState "numpy.random.RandomState")의 로컬 인스턴스에 시드를 설정합니다.

또는 [Hypothesis](https://hypothesis.readthedocs.io/en/latest/)를 사용해 임의의 데이터를 생성할 수 있습니다. Hypothesis는 Python과 Numpy의 난수 시드를 모두 관리해 주며, 데이터를 설명하는 매우 간결하고 강력한 방법을 제공합니다(예를 들어 서로 브로드캐스트 가능한 형상 집합을 위한 `hypothesis.extra.numpy` 포함).

무작위 생성에 비한 장점으로는, 고정된 시드 없이도 실패를 재현하고 공유하는 도구, 각 실패에 대한 *최소* 예제 보고, 단순한 무작위보다 나은 버그 유발 기법이 있습니다.

### 스레드 안전한 테스트 작성하기

스레드 안전한 테스트를 작성하려면 시행착오가 필요할 수 있습니다. 일반적으로 지금까지 설명한 지침을 따라야 하며, 특히 [setup 메서드](#setup-and-teardown-methods)와 [무작위 데이터의 시드 설정](#tests-on-random-data)에 관한 지침이 그렇습니다. 명시적인 setup과 로컬 RNG의 사용은 스레드 안전한 방식입니다. 다음은 그 밖에 만날 수 있는 흔한 문제에 대한 팁입니다.

`pytest.mark.parametrize`를 사용하면 때때로 스레드 안전성 문제가 발생할 수 있습니다. 이를 해결하려면 `copy()`를 사용할 수 있습니다:

```python
@pytest.mark.parametrize('dimensionality', [3, 10, 25])
@pytest.mark.parametrize('dtype', [np.float32, np.float64])
def test_solve(dimensionality, dtype):
    dimen = dimensionality.copy()
    d = dtype.copy()
    # use these copied variables instead
    ...
```

본질적으로 스레드 안전하지 않은 것을 테스트한다면, 테스트가 단일 스레드에서 실행되어 테스트 실패를 일으키지 않도록 `pytest.mark.thread_unsafe`로 레이블을 지정할 수 있습니다:

```python
@pytest.mark.thread_unsafe(reason="reason this test is thread-unsafe")
def test_thread_unsafe():
  ...
```

스레드 안전하지 않다고 레이블을 지정해야 하는 것의 예는 다음과 같습니다.

- `sys.stdout`과 `sys.stderr`의 사용
- docstring, 모듈, 가비지 컬렉터 등 전역 데이터의 변경
- 많은 메모리가 필요한 테스트. 비정상 종료를 일으킬 수 있기 때문입니다.

또한 `monkeypatch`와 `capsys` 같은 일부 `pytest` 픽스처는 스레드 안전하지 않습니다. 하지만 이러한 픽스처를 사용하면 `pytest-run-parallel`이 자동으로 스레드 안전하지 않은 것으로 표시합니다. `tmp_path`처럼 스레드 안전하도록 패치된 픽스처도 있습니다.

### `numpy.test` 문서

**numpy.test(*label='fast'*, *verbose=1*, *extra_argv=None*, *doctests=False*, *coverage=False*, *durations=-1*, *tests=None*)**
  Pytest 테스트 실행기입니다.

  테스트 함수는 일반적으로 다음과 같이 패키지의 __init__.py에 추가합니다:

  ```python
  from numpy._pytesttester import PytestTester
  test = PytestTester(__name__).test
  del PytestTester
  ```

  이 테스트 함수를 호출하면 모듈과 모든 서브모듈에 연결된 모든 테스트를 찾아 실행합니다.

  **매개변수:**
    **module_name : 모듈 이름**
      테스트할 모듈의 이름입니다.

  **어트리뷰트:**
    **module_name : str**
      테스트할 패키지의 전체 경로입니다.

  참고 사항

  이전의 `nose` 기반 구현과 달리, 이 클래스는 `numpy` 고유의 경고 억제를 수행하므로 공개적으로 노출되지 않습니다.
