<!-- 원문: https://scikit-learn.org/stable/developers/cython.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Cython 모범 사례, 규칙, 지식

이 문서에는 scikit-learn에서 Cython 코드를 개발하기 위한 팁이 담겨 있습니다.

## scikit-learn에서 Cython으로 개발하기 위한 팁

### 개발을 쉽게 하는 팁

- [Cython 문서](https://cython.readthedocs.io/en/latest/)를 읽는 데 쓴 시간은 낭비가 아닙니다.
- OpenMP를 사용하려는 경우: MacOS의 시스템 배포판 `clang`은 OpenMP를 구현하지 않습니다. `conda-forge`에서 제공하는 `compilers` 패키지를 설치하면 OpenMP 구현이 함께 제공됩니다.
- [검사](https://github.com/scikit-learn/scikit-learn/blob/62a017efa047e9581ae7df8bbaa62cf4c0544ee4/sklearn/_build_utils/__init__.py#L68-L87)를 활성화하면 도움이 될 수 있습니다. 예를 들어 boundscheck를 활성화하려면 다음을 사용합니다.

  ```bash
  export SKLEARN_ENABLE_DEBUG_CYTHON_DIRECTIVES=1
  ```
- Cython 사용법을 이해하고 작업에 대한 피드백을 빨리 얻으려면 [노트북에서 처음부터 시작](https://cython.readthedocs.io/en/latest/src/quickstart/build.html#using-the-jupyter-notebook)하세요. Jupyter Notebook에서 구현에 OpenMP를 사용할 계획이라면 Cython 매직에 컴파일러와 링커 인수를 추가하세요.

  ```python
  # For GCC and for clang
  %%cython --compile-args=-fopenmp --link-args=-fopenmp
  # For Microsoft's compilers
  %%cython --compile-args=/openmp --link-args=/openmp
  ```
- C 코드(예: 세그먼테이션 오류)를 디버깅하려면 다음과 같이 `gdb`를 사용하세요.

  ```bash
  gdb --ex r --args python ./entrypoint_to_bug_reproducer.py
  ```
- `cdef (nogil)` 컨텍스트에서 디버깅을 위해 그 자리에서 어떤 값에 접근하려면 다음을 사용하세요.

  ```cython
  with gil:
      print(state_to_print)
  ```
- Cython은 다음과 같은 `{var=}` 표현식이 있는 f-문자열을 구문 분석할 수 없습니다. 예:

  ```bash
  print(f"{test_val=}")
  ```
- scikit-learn 코드베이스에는 통합되지 않은 (퓨즈드) 타입의 (재)정의가 많이 있습니다. 현재 [코드베이스 전체에서 이를 단순화하고 통합하는 작업이 진행 중](https://github.com/scikit-learn/scikit-learn/issues/25572)입니다. 지금은 최종적으로 어떤 구체적인 타입이 사용되는지 확실히 이해해야 합니다.
- 개별 Cython 확장을 컴파일하는 다음 별칭이 편리할 수 있습니다.

  ```python
  # You might want to add this alias to your shell script config.
  alias cythonX="cython -X language_level=3 -X boundscheck=False -X wraparound=False -X initializedcheck=False -X nonecheck=False -X cdivision=True"

  # This generates `source.c` as if you had recompiled scikit-learn entirely.
  cythonX --annotate source.pyx
  ```
- 이 플래그와 함께 `--annotate` 옵션을 사용하면 코드 주석이 담긴 HTML 보고서를 생성할 수 있습니다. 이 보고서는 CPython 인터프리터와의 상호 작용을 줄 단위로 표시합니다. 알고리즘에서 계산량이 많은 부분에서는 CPython 인터프리터와의 상호 작용을 최대한 피해야 합니다. 자세한 내용은 [Cython 튜토리얼의 이 절](https://cython.readthedocs.io/en/latest/src/tutorial/cython_tutorial.html#primes)을 참고하세요.

  ```python
  # This generates an HTML report (`source.html`) for `source.c`.
  cythonX --annotate source.pyx
  ```

### 성능 팁

- CPython 맥락에서 GIL을 이해하세요(어떤 문제를 해결하고 어떤 한계가 있는지). 그리고 Cython이 언제 CPython과의 상호 작용이 없는 C 코드로 변환되는지, 언제 그렇지 않은지, 언제 그럴 수 없는지(예: 함수를 포함한 Python 객체와의 상호 작용이 있는 경우)를 잘 이해하세요. 이와 관련해 [PEP073](https://peps.python.org/pep-0703/)은 좋은 개요와 맥락, 그리고 GIL을 제거하는 방안을 제공합니다.
- [검사](https://github.com/scikit-learn/scikit-learn/blob/62a017efa047e9581ae7df8bbaa62cf4c0544ee4/sklearn/_build_utils/__init__.py#L68-L87)를 비활성화했는지 확인하세요.
- 가능하면 항상 `cnp.ndarray` 대신 메모리뷰를 사용하세요. 메모리뷰는 가볍습니다.
- 메모리뷰 슬라이싱을 피하세요. 메모리뷰 슬라이싱은 경우에 따라 비용이 크거나 오해를 일으킬 수 있으므로, 어떤 맥락에서 더 적은 차원을 다루는 편이 바람직하더라도 사용하지 않는 것이 좋습니다.
- 최종(final) 클래스나 메서드에는 `@final` 데코레이터를 적용하세요(필요할 때 가상 테이블을 제거할 수 있습니다).
- 합리적인 경우 메서드와 함수를 인라인으로 만드세요.
- 확신이 서지 않으면 가능한 한 생성된 C 또는 C++ 코드를 읽어 보세요. “Cython 코드 한 줄에 대한 C 명령과 간접 참조가 적을수록 좋다”는 것이 좋은 경험칙입니다.
- `nogil` 선언은 힌트일 뿐입니다. `cdef` 함수를 nogil로 선언하면 GIL을 보유하지 않고도 호출할 수 있다는 뜻이지, 함수에 들어갈 때 GIL을 해제한다는 뜻이 아닙니다. `cython.parallel.prange`에 `nogil=True`를 명시적으로 전달하거나, 명시적인 컨텍스트 관리자를 사용해 직접 해제해야 합니다.

  ```cython
  cdef inline void my_func(self) nogil:

      # Some logic interacting with CPython, e.g. allocating arrays via NumPy.

      with nogil:
          # The code here is run as if it were written in C.

      return 0
  ```

  이 항목은 [Stéfan’s Benhel의 이 댓글](https://github.com/cython/cython/issues/2798#issuecomment-459971828)을 바탕으로 합니다.
- `sklearn.utils._cython_blas`에 정의된 인터페이스를 통해 BLAS 루틴을 직접 호출할 수 있습니다.

### OpenMP 사용하기

scikit-learn은 OpenMP 없이 빌드할 수 있으므로 OpenMP를 직접 호출하는 모든 부분을 보호해야 합니다.

[sklearn/utils/_openmp_helpers.pyx](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/utils/_openmp_helpers.pyx)에 있는 `_openmp_helpers` 모듈은 OpenMP 루틴의 보호된 버전을 제공합니다. OpenMP 루틴을 사용하려면 OpenMP 라이브러리에서 직접 가져오지 말고 이 모듈에서 `cimported`해야 합니다.

```cython
from sklearn.utils._openmp_helpers cimport omp_get_max_threads
max_threads = omp_get_max_threads()
```

병렬 루프인 `prange`는 이미 cython이 보호하므로 `cython.parallel`에서 직접 사용할 수 있습니다.

#### 타입

Cython 코드에서는 명시적인 타입을 사용해야 합니다. 이것이 성능이 향상되는 이유 중 하나입니다. 코드 중복을 피하기 위해 가장 많이 사용하는 타입을 [sklearn/utils/_typedefs.pxd](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/utils/_typedefs.pxd) 한곳에 모아 두었습니다. 먼저 이 파일을 살펴보고 필요한 타입을 `cimport`하는 것이 이상적입니다. 예를 들면 다음과 같습니다.

```cython
from sklearn.utils._typedefs cimport float32, float64
```
