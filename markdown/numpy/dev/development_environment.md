<!-- 원문: https://numpy.org/doc/stable/dev/development_environment.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발 환경 설정과 사용

## 권장하는 개발 설정

NumPy에는 사용하기 전에 컴파일해야 하는 C와 Cython으로 작성된 부분이 있으므로, 필요한 컴파일러와 Python 개발 헤더가 설치되어 있는지 확인하세요. [소스에서 빌드](../building/index.md#building-from-source)를 참고하세요. 버전 `2.0`부터 NumPy를 빌드하려면 C11 및 C++17을 준수하는 컴파일러가 필요합니다.

컴파일된 코드가 있다는 것은 개발 소스에서 NumPy를 임포트할 때 몇 가지 추가 단계가 필요하다는 뜻이기도 하며, 이는 아래에서 설명합니다. 이 장의 나머지 부분에서는 using-git에 설명된 대로 git 저장소를 설정했다고 가정합니다.

참고

소스에서 NumPy를 빌드하거나 로컬 개발 환경을 설정하는 데 문제가 있다면 GitHub Codespaces로 NumPy를 빌드해 볼 수 있습니다. 브라우저에서 바로 올바른 개발 환경을 만들 수 있으므로 로컬 개발 환경을 설치하고 호환되지 않는 의존성을 다룰 필요가 줄어듭니다.

인터넷 연결이 좋고 임시 설정을 원한다면 Codespaces 환경에서 NumPy 작업을 하는 것이 더 빠른 경우가 많습니다. Codespaces를 시작하는 방법에 대한 문서는 [Codespaces 문서](https://docs.github.com/en/codespaces)를 참고하세요. `numpy/numpy` 저장소의 코드스페이스를 만들 때 기본 2코어 머신 타입으로도 동작하며, 4코어는 조금 더 빠르게 빌드되고 동작합니다(물론 무료 사용 시간이 절반으로 줄어드는 대가가 있습니다). 코드스페이스가 시작되면 `conda activate numpy-dev`를 실행하면 개발 환경이 완전히 설정됩니다. 그런 다음 NumPy 문서의 관련 부분을 따라 NumPy를 빌드, 테스트, 개발하고 문서를 작성하며 기여할 수 있습니다.

## 가상 환경 사용하기

자주 묻는 질문은 “업무나 연구에 사용하는 릴리스 버전과 나란히 NumPy 개발 버전을 설정하려면 어떻게 해야 하나요?”입니다.

이를 달성하는 간단한 방법 하나는 예를 들어 pip나 conda를 사용해 릴리스 버전을 site-packages에 설치하고, 개발 버전은 가상 환경에 설정하는 것입니다.

conda를 사용한다면 저장소 루트의 `environment.yml` 파일을 사용해 numpy 개발용 가상 환경을 따로 만드는 것을 권장합니다(이렇게 하면 환경을 만들고 모든 개발 의존성을 한 번에 설치합니다):

```python
$ conda env create -f environment.yml  # `mamba` works too for this command
$ conda activate numpy-dev
```

conda가 아닌 다른 방법으로 Python을 설치했다면 먼저 [virtualenv](https://virtualenv.pypa.io/)를 설치하고(선택적으로 [virtualenvwrapper](https://doughellmann.com/projects/virtualenvwrapper/) 사용), virtualenv(여기서는 `numpy-dev`라는 이름)를 만들고 활성화한 뒤 다음과 같이 모든 프로젝트 의존성을 설치하세요:

```python
$ virtualenv numpy-dev
$ source numpy-dev/bin/activate # activate virtual environment
$ python -m pip install -r requirements/all_requirements.txt
```

이제 가상 환경으로 전환하고 싶을 때마다 `source numpy-dev/bin/activate` 명령을 사용하고, 가상 환경에서 나와 이전 셸로 돌아가려면 `deactivate`를 사용하면 됩니다.

## 소스에서 빌드

[소스에서 빌드](../building/index.md#building-from-source)를 참고하세요.

## 빌드 테스트하기

테스트를 실행하기 전에 먼저 테스트 의존성을 설치하세요:

```python
$ python -m pip install -r requirements/test_requirements.txt
$ python -m pip install asv # only for running benchmarks
```

NumPy 개발 버전을 빌드하고 테스트를 실행하거나, Python 임포트 경로가 제대로 설정된 대화형 셸을 띄우는 등의 작업에는 [spin](https://github.com/scientific-python/spin) 유틸리티를 사용하세요. 테스트를 실행하려면 다음 중 하나를 수행합니다:

```python
$ spin test -v
$ spin test numpy/random  # to run the tests in a specific module
$ spin test -v -t numpy/_core/tests/test_nditer.py::test_iter_c_order
$ spin test -p auto # to run tests in parallel threads using pytest-run-parallel
```

이 명령은 먼저 NumPy를 빌드하므로 처음에는 몇 분이 걸릴 수 있습니다.

벤치마킹에는 `spin bench`도 사용할 수 있습니다. 더 많은 명령줄 옵션은 `spin --help`를 참고하세요.

참고

위의 명령이 `RuntimeError: Cannot parse version 0+untagged.xxxxx`로 끝나면 `git pull upstream main --tags`를 실행하세요.

단독 `--` 뒤에 추가 인수를 전달하면 `pytest`에 추가 인수를 넘길 수 있습니다. 예를 들어 `--pdb` 플래그를 대상에 전달해 테스트 메서드를 실행하려면 다음을 실행하세요:

```python
$ spin test -t numpy/tests/test_scripts.py::test_f2py -- --pdb
```

pytest에 `-k` 인수를 전달하면 [match test names using python operators](https://docs.pytest.org/en/latest/usage.html#specifying-tests-selecting-tests)도 가능합니다:

```python
$ spin test -v -t numpy/_core/tests/test_multiarray.py -- -k "MatMul and not vector"
```

“doctest”를 실행하려면, 즉 문서의 코드 예제가 올바른지 확인하려면 *check-docs* spin 명령을 사용하세요. 이 명령은 표준 라이브러리 `doctest` 패키지에 여러 추가 기능을 더한 *scipy-docs* 패키지에 의존합니다. `scipy-doctest`를 설치하고 다음 중 하나를 실행하세요:

```python
$ spin check-docs -v
$ spin check-docs numpy/linalg
$ spin check-docs -v -- -k 'det and not slogdet'
```

참고

변경을 커밋하기 전에 NumPy의 모든 테스트가 통과해야 한다는 점을 기억하세요.

참고

테스트 스위트의 일부 테스트는 많은 양의 메모리가 필요하며, 시스템의 메모리가 충분하지 않으면 건너뜁니다.

## 기타 빌드 옵션

컴파일러 선택, 사용자 정의 컴파일러 플래그 설정, 병렬성 제어를 포함한 더 많은 옵션은 (SciPy 문서의) [scipy:building/compilers_and_options](https://numpy.org/doc/2.5/dev/scipy:building/compilers_and_options.html)를 참고하세요.

## 테스트 실행하기

`spin`을 사용하는 것 외에도 테스트를 실행하는 다양한 방법이 있습니다. 인터프리터 안에서는 다음과 같이 테스트를 실행할 수 있습니다:

```python
>>> np.test()
>>> np.test('full')   # Also run tests marked as slow
>>> np.test('full', verbose=2)   # Additionally print test name/file

An example of a successful test :
``4686 passed, 362 skipped, 9 xfailed, 5 warnings in 213.99 seconds``
```

또는 명령줄에서 비슷한 방법으로 실행할 수 있습니다:

```python
$ python -c "import numpy as np; np.test()"
```

`pytest numpy`로도 테스트를 실행할 수 있지만, 이 경우 NumPy 전용 플러그인을 찾지 못해 이상한 부작용이 생깁니다.

개별 테스트 파일을 실행하는 것이 유용할 수 있습니다. 전체 테스트 스위트나 모듈 전체의 테스트 스위트를 실행하는 것(예: `np.random.test()`)보다 훨씬 빠릅니다. 다음과 같이 할 수 있습니다:

```python
$ python path_to_testfile/test_file.py
```

여기에는 `--pdb`와 같은 추가 인수도 사용할 수 있으며, 이 인수는 테스트가 실패하거나 예외가 발생할 때 Python 디버거로 들어가게 합니다.

[tox](https://tox.readthedocs.io/)로 테스트를 실행하는 것도 지원됩니다. 예를 들어 Python 3.9로 NumPy를 빌드하고 테스트 스위트를 실행하려면 다음을 사용하세요:

```python
$ tox -e py39
```

더 자세한 정보는 [테스트 지침](../reference/testing.md#testing-guidelines)를 참고하세요.

참고: `spin` 없이 numpy git 저장소의 루트 디렉터리에서 테스트를 실행하지 마세요. 이상한 테스트 오류가 발생합니다.

## 타입 검사 실행하기

정적 타입 선언과 관련된 변경도 `spin`을 사용해 실행합니다. 호출은 다음과 같습니다.

> $ spin mypy

이 명령은 `typing/tests` 디렉터리에서 타입 비호환성을 테스트할 연산 집합을 찾습니다.

## 린트 실행하기

새로 추가된 Python 코드 줄에 대해 린트 검사를 수행할 수 있습니다.

pip로 모든 의존 패키지를 설치하세요:

```python
$ python -m pip install -r requirements/linter_requirements.txt
```

새 코드를 커밋하기 전에 린트 검사를 실행하려면 다음을 실행하세요:

```python
$ spin lint
```

오류가 없으면 출력은 다음과 같습니다:

```python
$ spin lint
Running Ruff Check...
All checks passed!

Running C API borrow-reference linter...
Scanning 548 C/C++ source files...

All checks passed! C API borrow-ref linter found no issues.

Running cython-lint...
```

오류가 있으면 오류 메시지에서 자세한 내용을 확인하세요:

```python
$ spin lint
Running Ruff Check...
I001 [*] Import block is un-sorted or un-formatted
--> numpy/matlib.py:12:1
   |
10 |                 PendingDeprecationWarning, stacklevel=2)
11 |
12 | / import numpy as np
13 | |
14 | | # Matlib.py contains all functions in the numpy namespace with a few
15 | | # replacements. See doc/source/reference/routines.matlib.rst for details.
16 | | # Need * as we're copying the numpy namespace.
17 | | from numpy import *  # noqa: F403
18 | | from numpy.matrixlib.defmatrix import matrix, asmatrix
   | |______________________________________________________^
19 |
20 |   __version__ = np.__version__
   |
   help: Organize imports
15 | # replacements. See doc/source/reference/routines.matlib.rst for details.
16 | # Need * as we're copying the numpy namespace.
17 | from numpy import *  # noqa: F403
   - from numpy.matrixlib.defmatrix import matrix, asmatrix
18 + from numpy.matrixlib.defmatrix import asmatrix, matrix
19 |
20 | __version__ = np.__version__
21 |

E501 Line too long (127 > 88)
--> numpy/matlib.py:214:89
    |
212 |     -------
213 |     I : matrix
214 |         A `n` x `M` matrix where all elements are equal to zero, except for the `k`-th diagonal, whose values are equal to one.
    |                                                                                         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
215 |
216 |     See Also
    |

Found 2 errors.
[*] 1 fixable with the `--fix` option.
```

자동으로 고칠 수 있는 문제를 고치려면 다음을 실행하세요:

```python
$ spin lint --fix
Running Ruff Check...
E501 Line too long (127 > 88)
--> numpy/matlib.py:214:89
    |
212 |     -------
213 |     I : matrix
214 |         A `n` x `M` matrix where all elements are equal to zero, except for the `k`-th diagonal, whose values are equal to one.
    |                                                                                         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
215 |
216 |     See Also
    |

Found 2 errors (1 fixed, 1 remaining).
```

린터는 CI 파이프라인의 일부로 실행되므로 커밋을 원격 브랜치에 푸시하기 전에 린트 검사를 실행하는 것이 좋습니다.

스타일 지침에 대한 자세한 내용은 다음을 참고하세요.

- [Python Style Guide](https://www.python.org/dev/peps/pep-0008/)
- NEP45

## 작업 공간 다시 빌드하고 정리하기

컴파일된 코드를 변경한 뒤 NumPy를 다시 빌드하는 것은 이전에 사용한 것과 같은 빌드 명령으로 할 수 있으며, 변경된 파일만 다시 빌드됩니다. 때때로 필요한 전체 빌드를 하려면 먼저 작업 공간을 정리해야 합니다. 이를 수행하는 표준 방법은 다음과 같습니다(*참고: 커밋하지 않은 모든 파일을 삭제합니다!*):

```python
$ git clean -xdf
```

모든 변경을 버리고 저장소의 마지막 커밋으로 돌아가려면 다음 중 하나를 사용하세요:

```python
$ git checkout .
$ git reset --hard
```

## 디버깅

자주 묻는 또 다른 질문은 “NumPy 안의 C 코드를 어떻게 디버깅하나요?”입니다. 먼저 Python 확장이 포함된 gdb가 시스템에 설치되어 있는지 확인하세요(Linux에서는 기본인 경우가 많습니다). 설정을 확인하기 위해 gdb 안에서 어떤 버전의 Python이 실행 중인지 볼 수 있습니다:

```python
(gdb) python
>import sys
>print(sys.version_info)
>end
sys.version_info(major=3, minor=7, micro=0, releaselevel='final', serial=0)
```

대부분의 python 빌드는 디버그 심볼을 포함하지 않으며 컴파일러 최적화가 활성화된 상태로 빌드됩니다. 가장 좋은 디버깅 경험을 얻으려면 Python 디버그 빌드를 사용하는 것이 좋습니다. [고급 디버깅 도구](development_advanced_debugging.md#advanced-debugging)을 참고하세요.

디버깅하려면 NumPy도 디버그 모드로 빌드해야 합니다. `debug` 빌드 타입을 사용하고 최적화를 비활성화해 객체를 빌드할 때 `-O0` 플래그가 사용되도록 해야 합니다. `spin build` 명령으로 빌드하기 전에 NumPy가 환경에 설치되어 있으면 안 된다는 점에 유의하세요.

빌드 과정에서 소스 수준의 디버그 정보를 생성하려면 다음을 실행하세요:

```python
$ spin build --clean -- -Dbuildtype=debug -Ddisable-optimization=true
```

참고

conda 환경을 사용한다면 conda가 `CFLAGS`와 `CXXFLAGS`를 자동으로 설정하며 기본적으로 `-O2` 플래그를 포함한다는 점에 유의하세요. 이를 피하려면 `unset CFLAGS && unset CXXFLAGS`를 안전하게 사용하거나 `spin` 명령의 시작 부분에 `CFLAGS="-O0 -g" CXXFLAGS="-O0 -g"`처럼 제공할 수 있습니다. 또는 이러한 변수를 더 영구적으로 제어하기 위해 `<path-to-conda-envs>/numpy-dev/etc/conda/activate.d` 디렉터리에 `env_vars.sh` 파일을 만들 수 있습니다. 이 파일에서 `CFLAGS`와 `CXXFLAGS` 변수를 내보낼(export) 수 있습니다. 전체 안내는 <https://conda.io/projects/conda/en/latest/user-guide/tasks/manage-environments.html#saving-environment-variables> 를 참고하세요.

다음으로 디버깅하려는 C 코드를 호출하는 Python 스크립트를 작성해야 합니다. 예를 들어 `mytest.py`는 다음과 같습니다:

```python
import numpy as np
x = np.arange(5)
np.empty_like(x)
```

테스트 파일은 NumPy 클론의 바깥에 있어야 한다는 점에 유의하세요. 이제 다음을 실행할 수 있습니다:

```python
$ spin gdb /path/to/mytest.py
```

clang 툴체인을 사용하는 경우는 다음과 같습니다:

```python
$ spin lldb /path/to/mytest.py
```

그런 다음 디버거에서 다음을 실행합니다:

```python
(gdb) break array_empty_like
(gdb) run
```

이에 해당하는 lldb 명령은 다음과 같습니다:

```python
(lldb) breakpoint set --name array_empty_like
(lldb) run
```

이제 해당 C 함수에서 실행이 멈추며 평소처럼 단계별로 실행할 수 있습니다. 여러 유용한 Python 전용 명령을 사용할 수 있습니다. 예를 들어 Python 코드의 어디에 있는지 보려면 `py-list`를, python 트레이스백을 보려면 `py-bt`를 사용하세요. 자세한 내용은 [DebuggingWithGdb](https://wiki.python.org/moin/DebuggingWithGdb)를 참고하세요. 자주 사용하는 명령은 다음과 같습니다.

- `list`: 지정한 함수나 줄을 나열합니다.
- `next`: 서브루틴 호출을 통과하며 프로그램을 한 단계 실행합니다.
- `step`: 시그널이나 중단점 이후에 디버깅 중인 프로그램을 계속 실행합니다.
- `print`: 표현식 EXP의 값을 출력합니다.

Python 디버깅을 풍부하게 지원하려면 Python과 함께 배포되는 `python-gdb.py` 스크립트가 gdb가 찾을 수 있는 경로에 설치되어 있어야 합니다. 시스템 패키지 관리자에서 Python 빌드를 설치했다면 아마 직접 할 일이 없을 것입니다. 그러나 소스에서 Python을 빌드했다면 홈 디렉터리에 gdb가 Python 설치 위치를 가리키게 하는 `.gdbinit` 파일을 만들어야 할 가능성이 큽니다. 예를 들어 [pyenv](https://github.com/pyenv/pyenv)로 설치한 python 버전에는 다음 내용의 `.gdbinit` 파일이 필요합니다.

```text
add-auto-load-safe-path ~/.pyenv
```

디버그 지원으로 빌드한 Python(Linux 배포판에서는 보통 `python-dbg`로 패키징됨)으로 NumPy를 빌드하는 것을 강력히 권장합니다.

## 코드 이해하기와 시작하기

코드베이스를 더 잘 이해하는 가장 좋은 전략은 변경하고 싶은 것을 고르고 코드를 읽기 시작해 어떻게 동작하는지 알아내는 것입니다. 확신이 없을 때는 메일링 리스트에서 질문할 수 있습니다. 풀 리퀘스트가 완벽하지 않아도 전혀 괜찮으며, 커뮤니티는 언제나 기꺼이 도와줍니다. 자원봉사 프로젝트이다 보니 때때로 일이 누락되기도 하며, 약 2~4주 동안 응답이 없는 것이 있다면 우리에게 알려도 전혀 괜찮습니다.

그러니 NumPy에서 거슬리거나 헷갈리는 것을 골라 코드로 실험하고, 토론에 참여하거나 참고 문서를 살펴보며 고쳐 보세요. 점차 제자리를 찾게 되고, 곧 프로젝트 전체를 꽤 잘 이해하게 될 것입니다. 행운을 빕니다!
