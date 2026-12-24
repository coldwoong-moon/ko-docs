<!-- 원문: https://docs.pytest.org/en/stable/how-to/doctest.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# doctest를 실행하는 방법

기본적으로 `test*.txt` 패턴과 일치하는 모든 파일은 Python 표준 [`doctest`](../../python/library/doctest.md#module-doctest "(python에서)") 모듈로 실행됩니다. 명령줄에서 다음과 같이 입력하면

```bash
pytest --doctest-glob="*.rst"
```

패턴을 바꿀 수 있습니다. [`--doctest-glob`](../reference/reference.md#cmdoption-doctest-glob)은 명령줄에 여러 번 지정할 수 있습니다.

다음과 같은 텍스트 파일이 있다면

```text
# content of test_example.txt

hello this is a doctest
>>> x = 3
>>> x
3
```

`pytest`를 직접 호출하기만 하면 됩니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_example.txt .                                                   [100%]

============================ 1 passed in 0.12s =============================
```

기본적으로 pytest는 `test*.txt` 파일을 수집해 doctest 지시문을 찾지만, [`--doctest-glob`](../reference/reference.md#cmdoption-doctest-glob) 옵션(여러 번 지정 가능)으로 추가 glob을 전달할 수 있습니다.

텍스트 파일 외에 테스트 모듈을 포함한 클래스와 함수의 docstring에서도 [`--doctest-modules`](../reference/reference.md#cmdoption-doctest-modules) 옵션으로 doctest를 직접 실행할 수 있습니다.

```python
# content of mymodule.py
def something():
    """a doctest in a docstring
    >>> something()
    42
    """
    return 42
```

```bash
$ pytest --doctest-modules
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

mymodule.py .                                                        [ 50%]
test_example.txt .                                                   [100%]

============================ 2 passed in 0.12s =============================
```

다음과 같이 설정 파일에 넣으면 이 변경 사항을 프로젝트에 영구적으로 적용할 수 있습니다.

```toml
# content of pytest.toml
[pytest]
addopts = ["--doctest-modules"]
```

## 인코딩

기본 인코딩은 **UTF-8**이지만, [`doctest_encoding`](../reference/reference.md#confval-doctest_encoding) 설정 옵션으로 doctest 파일에 사용할 인코딩을 지정할 수 있습니다.

tomlini

```toml
[pytest]
doctest_encoding = "latin1"
```

```ini
[pytest]
doctest_encoding = latin1
```

## ‘doctest’ 옵션 사용하기

Python 표준 [`doctest`](../../python/library/doctest.md#module-doctest "(python에서)") 모듈은 doctest 테스트의 엄격함을 설정하는 몇 가지 [옵션](../../python/library/doctest.md#option-flags-and-directives "(python에서)")을 제공합니다. pytest에서는 설정 파일로 이 플래그를 활성화할 수 있습니다.

예를 들어 pytest가 줄 끝의 공백과 긴 예외 스택 트레이스를 무시하게 하려면 다음과 같이 작성하면 됩니다.

tomlini

```toml
[pytest]
doctest_optionflags = ["NORMALIZE_WHITESPACE", "IGNORE_EXCEPTION_DETAIL"]
```

```ini
[pytest]
doctest_optionflags = NORMALIZE_WHITESPACE IGNORE_EXCEPTION_DETAIL
```

또는 doctest 자체에 인라인 주석을 넣어 옵션을 활성화할 수 있습니다.

```rst
>>> something_that_raises()  # doctest: +IGNORE_EXCEPTION_DETAIL
Traceback (most recent call last):
ValueError: ...
```

pytest는 다음과 같은 새 옵션도 도입했습니다.

- `ALLOW_UNICODE`: 활성화하면 기대하는 doctest 출력의 유니코드 문자열에서 `u` 접두사를 제거합니다. 따라서 doctest를 Python 2와 Python 3에서 수정 없이 실행할 수 있습니다.
- `ALLOW_BYTES`: 마찬가지로 기대하는 doctest 출력의 바이트 문자열에서 `b` 접두사를 제거합니다.
- `NUMBER`: 활성화하면 부동소수점 숫자는 기대하는 doctest 출력에 적은 정밀도까지만 일치하면 됩니다. 숫자는 상대 허용 오차가 그 정밀도와 같은 [`pytest.approx()`](../reference/reference.md#pytest.approx "pytest.approx")로 비교합니다. 예를 들어 다음 출력은 `3.14`를 `pytest.approx(math.pi, rel=10**-2)`와 비교하므로 소수점 이하 2자리까지만 일치하면 됩니다:

  ```python
  >>> math.pi
  3.14
  ```

  `3.1416`이라고 적었다면 실제 출력은 대략 소수점 이하 4자리까지 일치해야 하며, 다른 경우도 마찬가지입니다.

  이렇게 하면 다음과 같이 부동소수점 정밀도의 한계 때문에 생기는 거짓 양성을 피할 수 있습니다:

  ```python
  Expected:
      0.233
  Got:
      0.23300000000000001
  ```

  `NUMBER`는 부동소수점 숫자의 리스트도 지원합니다. 사실 출력의 어디에 나타나든, 심지어 문자열 안에 있더라도 부동소수점 숫자를 비교합니다! 따라서 설정 파일의 `doctest_optionflags`에서 전역으로 활성화하는 것은 적절하지 않을 수 있습니다.

  버전 5.1에 추가.

## 실패해도 계속하기

기본적으로 pytest는 주어진 doctest에서 첫 번째 실패만 보고합니다. 실패가 있어도 테스트를 계속하려면 다음과 같이 합니다.

```bash
pytest --doctest-modules --doctest-continue-on-failure
```

## 출력 형식

표준 doctest 모듈의 형식 옵션([`doctest.REPORT_UDIFF`](../../python/library/doctest.md#doctest.REPORT_UDIFF "(python에서)"), [`doctest.REPORT_CDIFF`](../../python/library/doctest.md#doctest.REPORT_CDIFF "(python에서)"), [`doctest.REPORT_NDIFF`](../../python/library/doctest.md#doctest.REPORT_NDIFF "(python에서)"), [`doctest.REPORT_ONLY_FIRST_FAILURE`](../../python/library/doctest.md#doctest.REPORT_ONLY_FIRST_FAILURE "(python에서)") 참고) 중 하나를 사용해 doctest가 실패했을 때의 diff 출력 형식을 바꿀 수 있습니다.

```bash
pytest --doctest-modules --doctest-report none
pytest --doctest-modules --doctest-report udiff
pytest --doctest-modules --doctest-report cdiff
pytest --doctest-modules --doctest-report ndiff
pytest --doctest-modules --doctest-report only_first_failure
```

## pytest 전용 기능

doctest를 더 쉽게 작성하거나 기존 테스트 스위트와 더 잘 통합할 수 있도록 몇 가지 기능을 제공합니다. 하지만 이런 기능을 사용하면 doctest가 표준 `doctests` 모듈과 호환되지 않게 된다는 점을 염두에 두세요.

### 픽스처 사용하기

`getfixture` 헬퍼를 사용하면 픽스처를 사용할 수 있습니다.

```text
# content of example.rst
>>> tmp = getfixture('tmp_path')
>>> ...
>>>
```

픽스처는 `conftest.py` 파일이나 플러그인처럼 pytest가 볼 수 있는 곳에 정의해야 합니다. docstring이 들어 있는 일반 Python 파일은 [`python_files`](../reference/reference.md#confval-python_files)로 명시적으로 설정하지 않는 한 보통 픽스처를 찾는 대상이 아닙니다.

또한 텍스트 doctest 파일을 실행할 때 [usefixtures](fixtures.md#usefixtures) 마크와 [autouse](fixtures.md#autouse)로 표시한 픽스처도 지원합니다.

Python doctest 모듈은 Python 테스트 파일과 별개로 수집됩니다. 둘 사이에 픽스처 스코프는 공유되지 않습니다.

doctest 수집은 일반 테스트 함수와 같은 테스트 생성을 수행하지 않으므로, doctest는 매개변수화에 의존하는 픽스처를 지원하지 않습니다. 매개변수화된 autouse 픽스처도 여기에 포함됩니다. 여러 백엔드나 설정에 대해 doctest를 실행해야 한다면 그런 검사를 일반 테스트 함수나 전용 doctest 플러그인으로 옮기는 것을 고려하세요.

### ‘doctest_namespace’ 픽스처

`doctest_namespace` 픽스처를 사용하면 doctest가 실행되는 네임스페이스에 항목을 주입할 수 있습니다. 직접 만든 픽스처 안에서 사용해, 그 픽스처를 사용하는 테스트에 컨텍스트를 제공하도록 만들어졌습니다.

`doctest_namespace`는 표준 `dict` 객체이며, doctest 네임스페이스에 나타나게 할 객체를 여기에 넣습니다.

```python
# content of conftest.py
import pytest
import numpy

@pytest.fixture(autouse=True)
def add_np(doctest_namespace):
    doctest_namespace["np"] = numpy
```

그러면 doctest에서 바로 사용할 수 있습니다.

```python
# content of numpy.py
def arange():
    """
    >>> a = np.arange(10)
    >>> len(a)
    10
    """
```

일반적인 `conftest.py`와 마찬가지로 픽스처는 conftest가 있는 디렉터리 트리에서 탐색됩니다. 즉 doctest를 소스 코드와 함께 둔다면 관련 conftest.py도 같은 디렉터리 트리에 있어야 합니다. 형제 디렉터리 트리에서는 픽스처가 탐색되지 않습니다!

### 테스트 건너뛰기

일반 테스트를 건너뛰고 싶은 것과 같은 이유로 doctest 안의 테스트도 건너뛸 수 있습니다.

doctest 안의 검사 하나를 건너뛰려면 표준 [`doctest.SKIP`](../../python/library/doctest.md#doctest.SKIP "(python에서)") 지시문을 사용합니다.

```python
def test_random(y):
    """
    >>> random.random()  # doctest: +SKIP
    0.156231223

    >>> 1 + 1
    2
    """
```

이렇게 하면 첫 번째 검사는 건너뛰지만 두 번째 검사는 건너뛰지 않습니다.

pytest에서는 표준 pytest 함수 [`pytest.skip()`](../reference/reference.md#pytest.skip "pytest.skip")과 [`pytest.xfail()`](../reference/reference.md#pytest.xfail "pytest.xfail")도 doctest 안에서 사용할 수 있습니다. 외부 조건에 따라 테스트를 skip/xfail할 수 있어 유용할 수 있습니다.

```text
>>> import sys, pytest
>>> if sys.platform.startswith('win'):
...     pytest.skip('this doctest does not work on Windows')
...
>>> import fcntl
>>> ...
```

하지만 이 함수들을 사용하면 docstring의 가독성이 떨어지므로 권장하지 않습니다.

참고

[`pytest.skip()`](../reference/reference.md#pytest.skip "pytest.skip")과 [`pytest.xfail()`](../reference/reference.md#pytest.xfail "pytest.xfail")은 doctest가 Python 파일(docstring)에 있는지, 텍스트와 doctest가 섞인 텍스트 파일에 있는지에 따라 다르게 동작합니다.

- Python 모듈(docstring): 함수는 해당 docstring에만 작용하며, 같은 모듈의 다른 docstring은 정상적으로 실행됩니다.
- 텍스트 파일: 함수는 파일 전체의 나머지 검사를 skip/xfail합니다.

## 대안

내장된 pytest 지원만으로도 doctest를 사용하는 데 필요한 기능이 충분히 제공되지만, doctest를 광범위하게 사용한다면 더 많은 기능을 추가하고 pytest 통합을 포함하는 다음 외부 패키지에 관심이 있을 수 있습니다.

- [pytest-doctestplus](https://github.com/scientific-python/pytest-doctestplus): 고급 doctest 지원을 제공하며 reStructuredText(“.rst”) 파일을 테스트할 수 있게 합니다.
- [Sybil](https://sybil.readthedocs.io): 문서 소스에서 예제를 파싱하고, 파싱한 예제를 일반 테스트 실행의 일부로 평가해 문서의 예제를 테스트하는 방법을 제공합니다.
