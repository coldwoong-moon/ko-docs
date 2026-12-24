<!-- 원문: https://scikit-learn.org/stable/developers/performance.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 속도를 최적화하는 방법

다음은 scikit-learn 프로젝트를 위해 효율적인 코드를 작성하는 데 도움이 되는 실용적인 지침입니다.

참고

**성능에 관한 가정을 확인** 하기 위해 코드를 프로파일링하는 것은 언제나 유용하지만, 비용이 많이 드는 구현 최적화에 투자하기 전에 **문헌을 검토** 해 구현된 알고리즘이 해당 작업에서 최신 기술인지 확인하는 것도 강력히 권장합니다.

복잡한 구현 세부 사항을 최적화하는 데 들인 수많은 시간의 노력이, 이후에 발견된 단순한 **알고리즘 기법** 이나 문제에 더 적합한 전혀 다른 알고리즘 때문에 무의미해지는 일이 거듭 있었습니다.

[간단한 알고리즘 기법: 웜 리스타트](#warm-restarts) 절에서 그런 기법의 예를 볼 수 있습니다.

## Python, Cython, C/C++ 중 무엇을 쓸까요?

일반적으로 scikit-learn 프로젝트는 소스 코드의 **가독성** 을 강조합니다. 프로젝트 사용자가 소스 코드를 깊이 살펴보며 자신의 데이터에서 알고리즘이 어떻게 동작하는지 쉽게 이해할 수 있게 하고, (개발자가) 유지 관리하기도 쉽게 하기 위해서입니다.

따라서 새 알고리즘을 구현할 때는 Numpy와 Scipy의 벡터화된 관용구를 사용해 루프 코드를 피하도록 주의하면서 **Numpy와 Scipy를 사용해 Python으로 구현하기 시작** 하는 것을 권장합니다. 실제로는 **중첩된 for 루프를 동등한 Numpy 배열 메서드 호출로 대체** 하려고 하는 것을 뜻합니다. 목표는 CPU가 통계 모델을 학습하기 위해 숫자를 계산하는 대신 Python 인터프리터에서 시간을 낭비하지 않게 하는 것입니다. NumPy와 SciPy 성능 팁을 살펴보는 것이 대체로 좋습니다: <https://scipy.github.io/old-wiki/pages/PerformanceTips>

하지만 알고리즘을 단순한 벡터화된 Numpy 코드로 효율적으로 표현할 수 없는 경우도 있습니다. 이 경우 권장하는 전략은 다음과 같습니다.

1. Python 구현을 **프로파일링** 해 주된 병목을 찾고, 이를 **전용 모듈 수준 함수** 로 분리합니다. 이 함수를 컴파일된 확장 모듈로 다시 구현하게 됩니다.
2. 같은 알고리즘의 잘 유지 관리되는 BSD 또는 MIT 라이선스 **C/C++** 구현이 있고 너무 크지 않다면, 이에 대한 **Cython 래퍼** 를 작성하고 라이브러리 소스 코드의 사본을 scikit-learn 소스 트리에 포함할 수 있습니다. 이 전략은 [`svm.LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)"), [`svm.SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`linear_model.LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)") 클래스(liblinear와 libsvm의 래퍼)에 사용됩니다.
3. 그렇지 않으면 **Cython** 을 직접 사용해 Python 함수의 최적화된 버전을 작성합니다. 이 전략은 예를 들어 [`linear_model.ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")과 [`linear_model.SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스에 사용됩니다.
4. **함수의 Python 버전을 테스트로 옮기고**, 이를 사용해 컴파일된 확장의 결과가 디버깅하기 쉬운 기준 Python 버전과 일치하는지 확인합니다.
5. 코드를 최적화하고 나면(프로파일링으로 찾을 수 있는 단순한 병목이 없으면), `joblib.Parallel` 클래스를 사용한 **다중 프로세싱** 에 적합한 **굵은 단위의 병렬 처리** 가 가능한지 확인합니다.

## Python 코드 프로파일링

Python 코드를 프로파일링하려면 데이터를 불러오고 준비하는 스크립트를 작성한 다음, IPython에 통합된 프로파일러를 사용해 코드의 관련 부분을 대화식으로 탐색하는 것을 권장합니다.

scikit-learn의 비음수 행렬 분해 모듈을 프로파일링한다고 해 봅시다. 새 IPython 세션을 설정하고 [Recognizing hand-written digits](https://scikit-learn.org/stable/auto_examples/classification/plot_digits_classification.html#sphx-glr-auto-examples-classification-plot-digits-classification-py "(sklref에서)") 예제처럼 digits 데이터셋을 불러옵니다:

```python
In [1]: from sklearn.decomposition import NMF

In [2]: from sklearn.datasets import load_digits

In [3]: X, _ = load_digits(return_X_y=True)
```

프로파일링 세션을 시작하고 최적화를 시도하는 반복에 들어가기 전에, 프로파일러의 오버헤드가 전혀 없는 상태에서 최적화하려는 함수의 총 실행 시간을 측정하고 나중에 참고할 수 있도록 어딘가에 저장해 두는 것이 중요합니다:

```python
In [4]: %timeit NMF(n_components=16, tol=1e-2).fit(X)
1 loops, best of 3: 1.7 s per loop
```

`%prun` 매직 명령으로 전체 성능 프로파일을 살펴보려면 다음과 같이 합니다:

```python
In [5]: %prun -l nmf.py NMF(n_components=16, tol=1e-2).fit(X)
         14496 function calls in 1.682 CPU seconds

   Ordered by: internal time
   List reduced from 90 to 9 due to restriction <'nmf.py'>

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
       36    0.609    0.017    1.499    0.042 nmf.py:151(_nls_subproblem)
     1263    0.157    0.000    0.157    0.000 nmf.py:18(_pos)
        1    0.053    0.053    1.681    1.681 nmf.py:352(fit_transform)
      673    0.008    0.000    0.057    0.000 nmf.py:28(norm)
        1    0.006    0.006    0.047    0.047 nmf.py:42(_initialize_nmf)
       36    0.001    0.000    0.010    0.000 nmf.py:36(_sparseness)
       30    0.001    0.000    0.001    0.000 nmf.py:23(_neg)
        1    0.000    0.000    0.000    0.000 nmf.py:337(__init__)
        1    0.000    0.000    1.681    1.681 nmf.py:461(fit)
```

가장 흥미로운 것은 `tottime` 열입니다. 하위 함수를 실행하는 데 걸린 시간을 무시하고, 주어진 함수의 코드를 실행하는 데 걸린 총 시간을 보여 줍니다. 실제 총 시간(로컬 코드 + 하위 함수 호출)은 `cumtime` 열에 나와 있습니다.

“nmf.py” 문자열이 포함된 줄로 출력을 제한하는 `-l nmf.py`를 사용했다는 점에 주목하세요. 다른 모든 것을 무시하고 nmf Python 모듈 자체의 핫스폿만 빠르게 살펴보는 데 유용합니다.

다음은 `-l nmf.py` 필터 없이 같은 명령을 실행한 출력의 시작 부분입니다:

```python
In [5] %prun NMF(n_components=16, tol=1e-2).fit(X)
         16159 function calls in 1.840 CPU seconds

   Ordered by: internal time

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
     2833    0.653    0.000    0.653    0.000 {numpy.core._dotblas.dot}
       46    0.651    0.014    1.636    0.036 nmf.py:151(_nls_subproblem)
     1397    0.171    0.000    0.171    0.000 nmf.py:18(_pos)
     2780    0.167    0.000    0.167    0.000 {method 'sum' of 'numpy.ndarray' objects}
        1    0.064    0.064    1.840    1.840 nmf.py:352(fit_transform)
     1542    0.043    0.000    0.043    0.000 {method 'flatten' of 'numpy.ndarray' objects}
      337    0.019    0.000    0.019    0.000 {method 'all' of 'numpy.ndarray' objects}
     2734    0.011    0.000    0.181    0.000 fromnumeric.py:1185(sum)
        2    0.010    0.005    0.010    0.005 {numpy.linalg.lapack_lite.dgesdd}
      748    0.009    0.000    0.065    0.000 nmf.py:28(norm)
...
```

위 결과는 실행 시간의 대부분을 (blas에 위임된) 내적 연산이 차지한다는 것을 보여 줍니다. 따라서 이 코드를 Cython이나 C/C++로 다시 작성해도 큰 이득을 기대하기는 어려울 것입니다. 이 경우 총 실행 시간 1.7초 중 거의 0.7초가 최적이라고 볼 수 있는 컴파일된 코드에서 소비됩니다. 나머지 Python 코드를 다시 작성해 이 부분에서 1000%의 향상을 얻는다고 가정하더라도(Python 루프가 얕다는 점을 고려하면 가능성이 매우 낮습니다) 전체적으로는 2.4배가 넘는 속도 향상을 얻을 수 없습니다.

따라서 이 예제에서는 **알고리즘 개선** 으로만 큰 향상을 이룰 수 있습니다(예: 비용이 크면서 쓸모없는 연산의 구현을 최적화하려고 하는 대신, 그런 연산을 찾아 계산 자체를 피하기).

그래도 Python 코드만 고려할 때 핫스폿인 `_nls_subproblem` 함수 안에서 무슨 일이 일어나는지 확인하는 것은 여전히 흥미롭습니다. 이 함수는 모듈 누적 시간의 약 100%를 차지합니다. 이 함수의 프로파일을 더 잘 이해하기 위해 `line_profiler`를 설치하고 IPython에 연결해 봅시다.

```console
$ pip install line_profiler
```

이제 IPython을 다시 시작하고 이 새 도구를 사용해 봅시다:

```python
In [1]: %load_ext line_profiler

In [2]: from sklearn.datasets import load_digits

In [3]: from sklearn.decomposition import NMF
  ... : from sklearn.decomposition._nmf import _nls_subproblem

In [4]: X, _ = load_digits(return_X_y=True)

In [5]: %lprun -f _nls_subproblem NMF(n_components=16, tol=1e-2).fit(X)
Timer unit: 1e-06 s

File: sklearn/decomposition/nmf.py
Function: _nls_subproblem at line 137
Total time: 1.73153 s

Line #      Hits         Time  Per Hit   % Time  Line Contents
==============================================================
   137                                           def _nls_subproblem(V, W, H_init, tol, max_iter):
   138                                               """Non-negative least square solver
   ...
   170                                               """
   171        48         5863    122.1      0.3      if (H_init < 0).any():
   172                                                   raise ValueError("Negative values in H_init passed to NLS solver.")
   173
   174        48          139      2.9      0.0      H = H_init
   175        48       112141   2336.3      5.8      WtV = np.dot(W.T, V)
   176        48        16144    336.3      0.8      WtW = np.dot(W.T, W)
   177
   178                                               # values justified in the paper
   179        48          144      3.0      0.0      alpha = 1
   180        48          113      2.4      0.0      beta = 0.1
   181       638         1880      2.9      0.1      for n_iter in range(1, max_iter + 1):
   182       638       195133    305.9     10.2          grad = np.dot(WtW, H) - WtV
   183       638       495761    777.1     25.9          proj_gradient = norm(grad[np.logical_or(grad < 0, H > 0)])
   184       638         2449      3.8      0.1          if proj_gradient < tol:
   185        48          130      2.7      0.0              break
   186
   187      1474         4474      3.0      0.2          for inner_iter in range(1, 20):
   188      1474        83833     56.9      4.4              Hn = H - alpha * grad
   189                                                       # Hn = np.where(Hn > 0, Hn, 0)
   190      1474       194239    131.8     10.1              Hn = _pos(Hn)
   191      1474        48858     33.1      2.5              d = Hn - H
   192      1474       150407    102.0      7.8              gradd = np.sum(grad * d)
   193      1474       515390    349.7     26.9              dQd = np.sum(np.dot(WtW, d) * d)
   ...
```

`% Time` 열에서 가장 큰 값들을 보면, 추가로 신경 쓸 만한 가장 비용이 큰 표현식을 아주 쉽게 짚어 낼 수 있습니다.

## 메모리 사용량 프로파일링

### 최대 메모리

최대 메모리(peak memory), 즉 프로그램의 메모리 사용량이 가장 높은 수준은 많은 양의 데이터를 처리할 때 병목이 될 수 있습니다. [memray](https://bloomberg.github.io/memray/)를 사용하면 최대 메모리를 측정하고 원인이 되는 코드를 찾을 수 있습니다. 특히 최대 메모리에 이르게 한 여러 할당이 어떤 Python 호출 스택에서 비롯되었는지 알려 줍니다.

먼저 최신 버전을 설치합니다.

```console
$ pip install -U memray
```

그런 다음 관련 코드를 사용하는 스크립트를 `memray`로 실행합니다.

```console
$ memray run example.py
```

결과 데이터를 어디에 기록했는지 알려 줍니다:

```python
Writing profile results into memray-example.py.123.bin
```

그런 다음 이 데이터를 HTML 보고서로 변환할 수 있습니다.

```console
$ memray flamegraph memray-example.py.123.bin
```

이 경우 “memray-flamegraph-example.py.123.html”이라는 파일이 생성되며, 브라우저에서 열 수 있습니다. 플레임 그래프에 익숙하지 않다면 [Memray 문서](https://bloomberg.github.io/memray/flamegraph.html)의 소개를 참고하세요.

### 메모리 누수

[memory_profiler](https://pypi.org/project/memory_profiler/)를 사용하면 모든 Python 코드의 메모리 사용량 변화를 분석할 수 있습니다. 이 도구는 코드 한 줄의 시작과 끝 사이에 메모리 사용량이 얼마나 변했는지 측정하는 방식으로 동작합니다. 따라서 최대 메모리 사용량을 찾는 데는 덜 유용합니다. 코드 줄이 실행되는 동안 할당되었다가 곧바로 해제된 메모리는 양이 많더라도 감지할 수 없기 때문입니다.

먼저 최신 버전을 설치합니다.

```console
$ pip install -U memory_profiler
```

그런 다음 `line_profiler`와 비슷한 방식으로 매직을 설정합니다:

```python
In [1] %load_ext memory_profiler
```

이렇게 하면 IPython 터미널 애플리케이션과 qtconsole, notebook 같은 다른 프런트엔드에 `%memit`과 `%mprun` 매직 명령이 등록됩니다.

`%mprun`은 프로그램의 핵심 함수의 메모리 사용량을 줄 단위로 살펴보는 데 유용합니다. 앞 절에서 다룬 `%lprun`과 매우 비슷합니다. 다음은 `memory_profiler`의 `examples` 디렉터리에 있는 예제입니다:

```python
In [2] from example import my_func

In [3] %mprun -f my_func my_func()
Filename: example.py

Line #    Mem usage  Increment   Line Contents
==============================================
     3                           @profile
     4      5.97 MB    0.00 MB   def my_func():
     5     13.61 MB    7.64 MB       a = [1] * (10 ** 6)
     6    166.20 MB  152.59 MB       b = [2] * (2 * 10 ** 7)
     7     13.61 MB -152.59 MB       del b
     8     13.61 MB    0.00 MB       return a
```

`memory_profiler`가 정의하는 또 다른 유용한 매직은 `%timeit`과 비슷한 `%memit`입니다. 다음과 같이 사용할 수 있습니다:

```python
In [1] %load_ext memory_profiler

In [2]: import numpy as np

In [3]: %memit np.zeros(1e7)
maximum of 3: 76.402344 MB per loop
```

자세한 내용은 `%memit?`과 `%mprun?`을 사용해 매직의 독스트링을 참고하세요.

## Cython 사용하기

Python 코드를 프로파일링한 결과 Python 인터프리터의 오버헤드가 실제 수치 계산 비용보다 한 자릿수 이상 크다면(예: 벡터 성분에 대한 `for` 루프, 중첩된 조건 표현식의 평가, 스칼라 산술 등), 코드의 핫스폿 부분을 `.pyx` 파일의 독립된 함수로 추출하고 정적 타입 선언을 추가한 다음, Cython을 사용해 Python 확장 모듈로 컴파일하기에 적합한 C 프로그램을 생성하는 것이 적절할 것입니다.

[Cython 문서](https://docs.cython.org/)에는 이런 모듈을 개발하기 위한 튜토리얼과 레퍼런스 안내서가 있습니다. scikit-learn을 위한 Cython 개발에 관한 자세한 내용은 [Cython 모범 사례, 규칙, 지식](cython.md#cython)을 참고하세요.

## 컴파일된 확장 프로파일링

컴파일된 확장(래퍼가 있는 C/C++로 작성되었거나 직접 Cython 확장으로 작성된 것)을 다룰 때 기본 Python 프로파일러는 쓸모가 없습니다. 컴파일된 확장 내부에서 무슨 일이 일어나는지 들여다볼 전용 도구가 필요합니다.

### yep와 gperftools 사용하기

특별한 컴파일 옵션 없이 쉽게 프로파일링하려면 yep를 사용하세요.

- <https://pypi.org/project/yep/>
- <https://fa.bianp.net/blog/2011/a-profiler-for-python-extensions>

### 디버거 gdb 사용하기

- 디버깅에는 `gdb`를 사용하는 것이 도움이 됩니다. 그러려면 디버그 지원(디버그 기호와 적절한 최적화)이 포함되어 빌드된 Python 인터프리터를 사용해야 합니다. 소스에서 빌드한 CPython 인터프리터로 새 conda 환경을 만들려면 다음과 같이 합니다(빌드/설치 후 환경을 비활성화했다가 다시 활성화해야 할 수 있습니다).

  ```bash
  git clone https://github.com/python/cpython.git
  conda create -n debug-scikit-dev
  conda activate debug-scikit-dev
  cd cpython
  mkdir debug
  cd debug
  ../configure --prefix=$CONDA_PREFIX --with-pydebug
  make EXTRA_CFLAGS='-DPy_DEBUG' -j<num_cores>
  make install
  ```

### gprof 사용하기

컴파일된 Python 확장을 프로파일링하려면 `gcc -pg`로 프로젝트를 다시 컴파일하고 debian / ubuntu에서 인터프리터의 `python-dbg` 변형을 사용한 뒤 `gprof`를 사용할 수 있습니다. 하지만 이 방법은 `numpy`와 `scipy`도 `-pg`로 다시 컴파일해야 하므로 동작하게 만들기가 꽤 복잡합니다.

다행히 모든 것을 다시 컴파일할 필요가 없는 대안 프로파일러가 두 가지 있습니다.

### valgrind / callgrind / kcachegrind 사용하기

#### kcachegrind

`yep`를 사용해 프로파일링 보고서를 만들 수 있습니다. `kcachegrind`는 이 보고서를 시각화하는 그래픽 환경을 제공합니다.

```console
$ # Run yep to profile some python script
$ python -m yep -c my_file.py
```

```console
$ # open my_file.py.callgrin with kcachegrind
$ kcachegrind my_file.py.prof
```

참고

`yep`를 `--lines` 또는 `-l` 인수와 함께 실행하면 ‘줄 단위’ 프로파일링 보고서를 만들 수 있습니다.

## `joblib.Parallel`을 사용한 다중 코어 병렬 처리

[joblib 문서](https://joblib.readthedocs.io)를 참고하세요.

## 간단한 알고리즘 기법: 웜 리스타트

용어집의 [warm_start](../glossary.md#term-warm_start) 항목을 참고하세요.
