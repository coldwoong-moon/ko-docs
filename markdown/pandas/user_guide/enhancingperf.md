<!-- 원문: https://pandas.pydata.org/docs/user_guide/enhancingperf.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 성능 향상하기

이 튜토리얼에서는 Cython, Numba, [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 사용해 pandas [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 대해 동작하는 특정 함수의 속도를 높이는 방법을 살펴봅니다. 일반적으로 Cython과 Numba를 사용하면 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 사용할 때보다 속도가 더 크게 향상되지만 훨씬 많은 코드가 필요합니다.

참고

이 튜토리얼의 단계를 따르는 것 외에도, 성능 향상에 관심이 있다면 pandas의 [권장 의존성](../getting_started/install.md#install-recommended-dependencies)을 설치할 것을 적극 권장합니다. 이 의존성들은 기본적으로 설치되지 않는 경우가 많지만, 있으면 속도가 향상됩니다.

## Cython(pandas용 C 확장 작성하기)

많은 경우 순수 Python과 NumPy로 pandas 코드를 작성하는 것으로 충분합니다. 그러나 계산량이 많은 일부 응용에서는 작업을 [cython](https://cython.org/)으로 넘겨 상당한 속도 향상을 얻을 수 있습니다.

이 튜토리얼에서는 예를 들어 for 반복문을 제거하고 NumPy 벡터화를 활용하는 등 Python에서 가능한 한 많이 리팩터링했다고 가정합니다. 항상 먼저 Python에서 최적화하는 것이 좋습니다.

이 튜토리얼은 느린 계산을 cython화하는 “전형적인” 과정을 따라갑니다. [Cython 문서의 예제](https://docs.cython.org/en/latest/src/quickstart/cythonize.html)를 pandas의 맥락에서 사용합니다. cython화한 최종 해법은 순수 Python 해법보다 약 100배 빠릅니다.

### 순수 Python

행별로 함수를 적용하려는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이 있습니다.

```ipython
In [1]: df = pd.DataFrame(
   ...:     {
   ...:         "a": np.random.randn(1000),
   ...:         "b": np.random.randn(1000),
   ...:         "N": np.random.randint(100, 1000, (1000), dtype="int64"),
   ...:         "x": "x",
   ...:     }
   ...: )
   ...: 

In [2]: df
Out[2]: 
            a         b    N  x
0    0.469112 -0.218470  585  x
1   -0.282863 -0.061645  841  x
2   -1.509059 -0.723780  251  x
3   -1.135632  0.551225  972  x
4    1.212112 -0.497767  181  x
..        ...       ...  ... ..
995 -1.512743  0.874737  374  x
996  0.933753  1.120790  246  x
997 -0.308013  0.198768  157  x
998 -0.079915  1.757555  977  x
999 -1.010589 -1.115680  770  x

[1000 rows x 4 columns]
```

다음은 순수 Python으로 작성한 함수입니다.

```ipython
In [3]: def f(x):
   ...:     return x * (x - 1)
   ...: 

In [4]: def integrate_f(a, b, N):
   ...:     s = 0
   ...:     dx = (b - a) / N
   ...:     for i in range(N):
   ...:         s += f(a + i * dx)
   ...:     return s * dx
   ...:
```

[`DataFrame.apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")(행별)를 사용해 결과를 얻습니다.

```ipython
In [5]: %timeit df.apply(lambda x: integrate_f(x["a"], x["b"], x["N"]), axis=1)
45.3 ms +- 511 us per loop (mean +- std. dev. of 7 runs, 10 loops each)
```

[prun ipython 매직 함수](https://ipython.readthedocs.io/en/stable/interactive/magics.html#magic-prun)를 사용해 이 연산 중에 시간이 어디에서 소비되는지 살펴봅시다.

```ipython
# most time consuming 4 calls
In [6]: %prun -l 4 df.apply(lambda x: integrate_f(x['a'], x['b'], x['N']), axis=1)
         617888 function calls (617863 primitive calls) in 0.186 seconds

   Ordered by: internal time
   List reduced from 173 to 4 due to restriction <4>

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
     1000    0.105    0.000    0.156    0.000 <ipython-input-4-c2a74e076cf0>:1(integrate_f)
   552423    0.051    0.000    0.051    0.000 <ipython-input-3-c138bdd570e3>:1(f)
     3000    0.004    0.000    0.021    0.000 series.py:1088(__getitem__)
    19098    0.003    0.000    0.004    0.000 {built-in method builtins.isinstance}
```

시간의 대부분은 `integrate_f`나 `f` 안에서 소비되므로, 이 두 함수를 cython화하는 데 노력을 집중하겠습니다.

### 단순한 Cython

먼저 IPython에 Cython 매직 함수를 가져와야 합니다.

```ipython
In [7]: %load_ext Cython
```

이제 함수를 그대로 Cython으로 복사해 봅시다.

```ipython
In [8]: %%cython
   ...: def f_plain(x):
   ...:     return x * (x - 1)
   ...: def integrate_f_plain(a, b, N):
   ...:     s = 0
   ...:     dx = (b - a) / N
   ...:     for i in range(N):
   ...:         s += f_plain(a + i * dx)
   ...:     return s * dx
   ...:
```

```ipython
In [9]: %timeit df.apply(lambda x: integrate_f_plain(x["a"], x["b"], x["N"]), axis=1)
40.4 ms +- 937 us per loop (mean +- std. dev. of 7 runs, 10 loops each)
```

이렇게 하면 순수 Python 방식에 비해 성능이 3분의 1만큼 향상됩니다.

### C 타입 선언하기

함수의 변수와 반환 타입에 어노테이션을 달고 `cdef`와 `cpdef`를 사용해 성능을 향상할 수 있습니다.

```ipython
In [10]: %%cython
   ....: cdef double f_typed(double x) except? -2:
   ....:     return x * (x - 1)
   ....: cpdef double integrate_f_typed(double a, double b, int N):
   ....:     cdef int i
   ....:     cdef double s, dx
   ....:     s = 0
   ....:     dx = (b - a) / N
   ....:     for i in range(N):
   ....:         s += f_typed(a + i * dx)
   ....:     return s * dx
   ....:
```

```ipython
In [11]: %timeit df.apply(lambda x: integrate_f_typed(x["a"], x["b"], x["N"]), axis=1)
5.67 ms +- 104 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

함수에 C 타입 어노테이션을 달면 원래 Python 구현에 비해 성능이 10배 넘게 향상됩니다.

### ndarray 사용하기

다시 프로파일링하면 각 행에서 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 만들고, 인덱스와 series 양쪽에서 `__getitem__`을 호출하는 데(각 행마다 세 번) 시간이 소비됩니다. 이 Python 함수 호출은 비용이 크며 `np.ndarray`를 전달해 개선할 수 있습니다.

```ipython
In [12]: %prun -l 4 df.apply(lambda x: integrate_f_typed(x['a'], x['b'], x['N']), axis=1)
         64465 function calls (64440 primitive calls) in 0.026 seconds

   Ordered by: internal time
   List reduced from 171 to 4 due to restriction <4>

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
     3000    0.003    0.000    0.019    0.000 series.py:1088(__getitem__)
    19098    0.002    0.000    0.003    0.000 {built-in method builtins.isinstance}
     3000    0.002    0.000    0.003    0.000 indexing.py:3765(check_dict_or_set_indexers)
     3000    0.002    0.000    0.009    0.000 series.py:1172(_get_value)
```

```ipython
In [13]: %%cython
   ....: cimport numpy as np
   ....: import numpy as np
   ....: np.import_array()
   ....: cdef double f_typed(double x) except? -2:
   ....:     return x * (x - 1)
   ....: cpdef double integrate_f_typed(double a, double b, int N):
   ....:     cdef int i
   ....:     cdef double s, dx
   ....:     s = 0
   ....:     dx = (b - a) / N
   ....:     for i in range(N):
   ....:         s += f_typed(a + i * dx)
   ....:     return s * dx
   ....: cpdef np.ndarray[double] apply_integrate_f(np.ndarray col_a, np.ndarray col_b,
   ....:                                            np.ndarray col_N):
   ....:     assert (col_a.dtype == np.float64
   ....:             and col_b.dtype == np.float64 and col_N.dtype == np.dtype(int))
   ....:     cdef Py_ssize_t i, n = len(col_N)
   ....:     assert (len(col_a) == len(col_b) == n)
   ....:     cdef np.ndarray[double] res = np.empty(n)
   ....:     for i in range(len(col_a)):
   ....:         res[i] = integrate_f_typed(col_a[i], col_b[i], col_N[i])
   ....:     return res
   ....:
```

이 구현은 0으로 채워진 배열을 만들고 각 행에 `integrate_f_typed`를 적용한 결과를 넣습니다. Cython에서 `ndarray`를 순회하는 것은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체를 순회하는 것보다 빠릅니다.

`apply_integrate_f`는 `np.ndarray`를 받도록 타입이 지정되어 있으므로, 이 함수를 활용하려면 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 호출해야 합니다.

```ipython
In [14]: %timeit apply_integrate_f(df['a'].to_numpy(), df['b'].to_numpy(), df['N'].to_numpy())
760 us +- 5.01 us per loop (mean +- std. dev. of 7 runs, 1,000 loops each)
```

이전 구현보다 성능이 거의 10배 향상되었습니다.

### 컴파일러 지시문 비활성화하기

이제 시간의 대부분은 `apply_integrate_f`에서 소비됩니다. Cython의 `boundscheck`와 `wraparound` 검사를 비활성화하면 성능을 더 높일 수 있습니다.

```ipython
In [15]: %prun -l 4 apply_integrate_f(df['a'].to_numpy(), df['b'].to_numpy(), df['N'].to_numpy())
         195 function calls in 0.001 seconds

   Ordered by: internal time
   List reduced from 48 to 4 due to restriction <4>

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.001    0.001    0.001    0.001 <string>:1(<module>)
        1    0.000    0.000    0.001    0.001 {built-in method builtins.exec}
        1    0.000    0.000    0.000    0.000 {method 'disable' of '_lsprof.Profiler' objects}
        6    0.000    0.000    0.000    0.000 base.py:3771(get_loc)
```

```ipython
In [16]: %%cython
   ....: cimport cython
   ....: cimport numpy as np
   ....: import numpy as np
   ....: np.import_array()
   ....: cdef np.float64_t f_typed(np.float64_t x) except? -2:
   ....:     return x * (x - 1)
   ....: cpdef np.float64_t integrate_f_typed(np.float64_t a, np.float64_t b, np.int64_t N):
   ....:     cdef np.int64_t i
   ....:     cdef np.float64_t s = 0.0, dx
   ....:     dx = (b - a) / N
   ....:     for i in range(N):
   ....:         s += f_typed(a + i * dx)
   ....:     return s * dx
   ....: @cython.boundscheck(False)
   ....: @cython.wraparound(False)
   ....: cpdef np.ndarray[np.float64_t] apply_integrate_f_wrap(
   ....:     np.ndarray[np.float64_t] col_a,
   ....:     np.ndarray[np.float64_t] col_b,
   ....:     np.ndarray[np.int64_t] col_N
   ....: ):
   ....:     cdef np.int64_t i, n = len(col_N)
   ....:     assert len(col_a) == len(col_b) == n
   ....:     cdef np.ndarray[np.float64_t] res = np.empty(n, dtype=np.float64)
   ....:     for i in range(n):
   ....:         res[i] = integrate_f_typed(col_a[i], col_b[i], col_N[i])
   ....:     return res
   ....:
```

```ipython
In [17]: %timeit apply_integrate_f_wrap(df['a'].to_numpy(), df['b'].to_numpy(), df['N'].to_numpy())
654 us +- 24.7 us per loop (mean +- std. dev. of 7 runs, 1,000 loops each)
```

그러나 메모리 접근을 검사하지 않으므로, 배열의 유효하지 않은 위치에 접근하는 반복문 인덱서 `i`는 세그멘테이션 오류를 일으킵니다. `boundscheck`와 `wraparound`에 관한 자세한 내용은 [컴파일러 지시문](https://cython.readthedocs.io/en/latest/src/userguide/source_files_and_compilation.html#compiler-directives)에 관한 Cython 문서를 참고하세요.

## Numba(JIT 컴파일)

Cython 코드를 정적으로 컴파일하는 대신 [Numba](https://numba.pydata.org/)의 동적 JIT(just-in-time) 컴파일러를 사용할 수 있습니다.

Numba를 사용하면 순수 Python 함수를 작성하고 `@jit`으로 함수를 데코레이트하여, C, C++, Fortran과 성능이 비슷한 네이티브 기계어 명령으로 JIT 컴파일할 수 있습니다.

Numba는 임포트 시점, 런타임, 또는 정적으로(포함된 pycc 도구 사용) LLVM 컴파일러 인프라를 사용해 최적화된 기계어 코드를 생성합니다. Numba는 CPU나 GPU 하드웨어에서 실행되도록 Python을 컴파일하는 것을 지원하며, Python 과학 소프트웨어 스택과 통합되도록 설계되었습니다.

참고

`@jit` 컴파일은 함수의 런타임에 오버헤드를 더하므로, 특히 작은 데이터 집합을 사용할 때는 성능 이점을 얻지 못할 수 있습니다. 함수를 실행할 때마다 생기는 컴파일 오버헤드를 피하려면 함수를 [캐싱](https://numba.readthedocs.io/en/stable/developer/caching.html)하는 것을 고려하세요.

Numba는 pandas와 함께 2가지 방법으로 사용할 수 있습니다.

1. 일부 pandas 메서드에서 `engine="numba"` 키워드 지정하기
2. `@jit`으로 데코레이트한 자체 Python 함수를 정의하고, ([`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 사용해) [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 기반 NumPy 배열을 함수에 전달하기

### pandas Numba 엔진

Numba가 설치되어 있으면 일부 pandas 메서드에서 `engine="numba"`를 지정해 Numba로 메서드를 실행할 수 있습니다. `engine="numba"`를 지원하는 메서드에는 `engine_kwargs` 키워드도 있으며, 이는 `@jit` 데코레이터에 전달할 `"nogil"`과 `"parallel"` 키를 불리언 값으로 지정할 수 있는 딕셔너리를 받습니다. `engine_kwargs`를 지정하지 않으면 달리 명시되지 않는 한 기본값은 `{"nogil": False, "parallel": False}`입니다.

참고

성능 면에서, Numba는 함수 컴파일 오버헤드가 있으므로 **Numba 엔진을 사용해 함수를 처음 실행할 때는 느립니다**. 그러나 JIT 컴파일된 함수는 캐싱되므로 이후의 호출은 빠릅니다. 일반적으로 Numba 엔진은 데이터 점의 수가 많을 때(예: 100만 개 이상) 성능이 좋습니다.

```ipython
In [1]: data = pd.Series(range(1_000_000))  # noqa: E225

In [2]: roll = data.rolling(10)

In [3]: def f(x):
   ...:     return np.sum(x) + 5
# Run the first time, compilation time will affect performance
In [4]: %timeit -r 1 -n 1 roll.apply(f, engine='numba', raw=True)
1.23 s ± 0 ns per loop (mean ± std. dev. of 1 run, 1 loop each)
# Function is cached and performance will improve
In [5]: %timeit roll.apply(f, engine='numba', raw=True)
188 ms ± 1.93 ms per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [6]: %timeit roll.apply(f, engine='cython', raw=True)
3.92 s ± 59 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)
```

계산 하드웨어에 CPU가 여러 개 있으면 `parallel`을 `True`로 설정해 1개보다 많은 CPU를 활용할 때 가장 큰 성능 향상을 얻을 수 있습니다. 내부적으로 pandas는 numba를 활용해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열에 걸쳐 계산을 병렬화하므로, 이 성능 이점은 열의 수가 많은 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서만 유익합니다.

```ipython
In [1]: import numba

In [2]: numba.set_num_threads(1)

In [3]: df = pd.DataFrame(np.random.randn(10_000, 100))

In [4]: roll = df.rolling(100)

In [5]: %timeit roll.mean(engine="numba", engine_kwargs={"parallel": True})
347 ms ± 26 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [6]: numba.set_num_threads(2)

In [7]: %timeit roll.mean(engine="numba", engine_kwargs={"parallel": True})
201 ms ± 2.97 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)
```

### 사용자 지정 함수 예제

`@jit`으로 데코레이트한 사용자 지정 Python 함수는 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")로 pandas 객체의 NumPy 배열 표현을 전달하여 pandas 객체와 함께 사용할 수 있습니다.

```python
import numba

@numba.jit
def f_plain(x):
    return x * (x - 1)

@numba.jit
def integrate_f_numba(a, b, N):
    s = 0
    dx = (b - a) / N
    for i in range(N):
        s += f_plain(a + i * dx)
    return s * dx

@numba.jit
def apply_integrate_f_numba(col_a, col_b, col_N):
    n = len(col_N)
    result = np.empty(n, dtype="float64")
    assert len(col_a) == len(col_b) == n
    for i in range(n):
        result[i] = integrate_f_numba(col_a[i], col_b[i], col_N[i])
    return result

def compute_numba(df):
    result = apply_integrate_f_numba(
        df["a"].to_numpy(), df["b"].to_numpy(), df["N"].to_numpy()
    )
    return pd.Series(result, index=df.index, name="result")
```

```ipython
In [4]: %timeit compute_numba(df)
1000 loops, best of 3: 798 us per loop
```

이 예제에서는 Numba를 사용하는 것이 Cython보다 빨랐습니다.

Numba는 사용자가 벡터의 관측값을 명시적으로 순회할 필요가 없는 벡터화된 함수를 작성하는 데도 사용할 수 있습니다. 벡터화된 함수는 각 행에 자동으로 적용됩니다. 각 관측값을 두 배로 만드는 다음 예제를 생각해 봅시다.

```python
import numba

def double_every_value_nonumba(x):
    return x * 2

@numba.vectorize
def double_every_value_withnumba(x):  # noqa E501
    return x * 2
```

```ipython
# Custom function without numba
In [5]: %timeit df["col1_doubled"] = df["a"].apply(double_every_value_nonumba)  # noqa E501
1000 loops, best of 3: 797 us per loop

# Standard implementation (faster than a custom function)
In [6]: %timeit df["col1_doubled"] = df["a"] * 2
1000 loops, best of 3: 233 us per loop

# Custom function with numba
In [7]: %timeit df["col1_doubled"] = double_every_value_withnumba(df["a"].to_numpy())
1000 loops, best of 3: 145 us per loop
```

### 주의 사항

Numba는 NumPy 배열에 수치 함수를 적용하는 함수를 가속하는 데 가장 적합합니다. 지원되지 않는 [Python](https://numba.readthedocs.io/en/stable/reference/pysupported.html)이나 [NumPy](https://numba.readthedocs.io/en/stable/reference/numpysupported.html) 코드가 있는 함수를 `@jit`하려고 하면 컴파일이 [object 모드](https://numba.readthedocs.io/en/stable/glossary.html#term-object-mode)로 되돌아가며, 이 경우 함수가 빨라지지 않을 가능성이 큽니다. Numba 모드의 문제 해결에 관한 자세한 내용은 [Numba 문제 해결 페이지](https://numba.readthedocs.io/en/stable/user/troubleshoot.html)를 참고하세요.

스레딩 계층이 안전하지 않은 동작을 일으키면 `parallel=True`(예: `@jit(parallel=True)`)를 사용할 때 `SIGABRT`가 발생할 수 있습니다. `parallel=True`로 JIT 함수를 실행하기 전에 먼저 [안전한 스레딩 계층을 지정](https://numba.readthedocs.io/en/stable/user/threading-layer.html#selecting-a-threading-layer-for-safe-parallel-execution)할 수 있습니다.

일반적으로 Numba를 사용하는 중에 세그멘테이션 오류(`SIGSEGV`)가 발생하면 [Numba 이슈 트래커](https://github.com/numba/numba/issues/new/choose)에 문제를 보고해 주세요.

## [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 통한 표현식 평가

최상위 함수 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 표현식 평가를 구현합니다. 표현식 평가를 사용하면 연산을 문자열로 표현할 수 있으며, 충분히 복잡한 표현식이 있는 큰 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 대해 산술 및 불리언 표현식을 한꺼번에 평가하여 성능을 향상할 수 있습니다.

참고

간단한 표현식이나 작은 DataFrame이 포함된 표현식에는 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 사용하지 않아야 합니다. 실제로 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")은 작은 표현식이나 객체에 대해 일반 Python보다 수십, 수백 배 이상 느립니다. 경험칙으로는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 100,000개보다 많은 행이 있고 **또한** 표현식에 여러 연산이 포함된 경우에만 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 사용하는 것이 좋습니다. 간단한 표현식(예: 단일 비교나 산술 연산)에서 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")은 오버헤드를 더하며 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 크기와 관계없이 더 느립니다.

### 지원되는 구문

다음 연산은 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")에서 지원됩니다.

- 왼쪽 시프트(`<<`)와 오른쪽 시프트(`>>`) 연산자를 제외한 산술 연산. 예: `df + 2 * pi / s ** 4 % 42 - the_golden_ratio`
- 연쇄 비교를 포함한 비교 연산. 예: `2 < df < df2`
- 불리언 연산. 예: `df < df2 and df3 < df4 or not df_bool`
- `list`와 `tuple` 리터럴. 예: `[1, 2]` 또는 `(1, 2)`
- 어트리뷰트 접근. 예: `df.a`
- 첨자 표현식. 예: `df[0]`
- 단순한 변수 평가. 예: `pd.eval("df")`(그다지 유용하지는 않음)
- 수학 함수: `sin`, `cos`, `exp`, `log`, `expm1`, `log1p`, `sqrt`, `sinh`, `cosh`, `tanh`, `arcsin`, `arccos`, `arctan`, `arccosh`, `arcsinh`, `arctanh`, `abs`, `arctan2`, `log10`.

다음 Python 구문은 허용되지 **않습니다**.

- 표현식

  > - 수학 함수가 아닌 함수의 호출.
  > - `is`/`is not` 연산
  > - `if` 표현식
  > - `lambda` 표현식
  > - `list`/`set`/`dict` 컴프리헨션
  > - 리터럴 `dict`와 `set` 표현식
  > - `yield` 표현식
  > - 제너레이터 표현식
  > - 스칼라 값으로만 이루어진 불리언 표현식
- 문

  > - [단순문](https://docs.python.org/3/reference/simple_stmts.html)과 [복합문](https://docs.python.org/3/reference/compound_stmts.html)은 모두 허용되지 않습니다. 여기에는 `for`, `while`, `if`가 포함됩니다.

### 지역 변수

표현식에서 사용하려는 지역 변수는 이름 앞에 `@` 문자를 붙여 *명시적으로 참조*해야 합니다. 이 방식은 [`DataFrame.query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")와 [`DataFrame.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)") 모두에서 같습니다. 예를 들면 다음과 같습니다.

```ipython
In [18]: df = pd.DataFrame(np.random.randn(5, 2), columns=list("ab"))

In [19]: newcol = np.random.randn(len(df))

In [20]: df.eval("b + @newcol")
Out[20]: 
0   -0.206122
1   -1.029587
2    0.519726
3   -2.052589
4    1.453210
Name: b, dtype: float64

In [21]: df.query("b < @newcol")
Out[21]: 
          a         b
1  0.160268 -0.848896
3  0.333758 -1.180355
4  0.572182  0.439895
```

지역 변수 앞에 `@`를 붙이지 않으면 pandas는 변수가 정의되지 않았다고 알리는 예외를 발생시킵니다.

[`DataFrame.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)")과 [`DataFrame.query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")를 사용할 때, 이를 통해 표현식에서 이름이 같은 지역 변수와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 열을 함께 사용할 수 있습니다.

```ipython
In [22]: a = np.random.randn()

In [23]: df.query("@a < a")
Out[23]: 
          a         b
0  0.473349  0.891236
1  0.160268 -0.848896
2  0.803311  1.662031
3  0.333758 -1.180355
4  0.572182  0.439895

In [24]: df.loc[a < df["a"]]  # same as the previous expression
Out[24]: 
          a         b
0  0.473349  0.891236
1  0.160268 -0.848896
2  0.803311  1.662031
3  0.333758 -1.180355
4  0.572182  0.439895
```

경고

해당 맥락에서 정의되지 않아 `@` 접두사를 사용할 수 없으면 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")은 예외를 발생시킵니다.

```ipython
In [25]: a, b = 1, 2

In [26]: pd.eval("@a + b")
Traceback (most recent call last):

  File /tmp/venvs/pandas/lib/python3.13/site-packages/IPython/core/interactiveshell.py:3823 in run_code
    exec(code_obj, self.user_global_ns, self.user_ns)

  Cell In[26], line 1
    pd.eval("@a + b")

  File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/computation/eval.py:405 in eval
    _check_for_locals(expr, level, parser)

  File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/computation/eval.py:197 in _check_for_locals
    raise SyntaxError(msg)

  File <string>
    
SyntaxError: The '@' prefix is not allowed in top-level eval calls.
please refer to your variables by name without the '@' prefix.
```

이 경우에는 표준 Python에서처럼 변수를 참조하면 됩니다.

```ipython
In [27]: pd.eval("a + b")
Out[27]: np.int64(3)
```

### [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)") 파서

두 가지 표현식 구문 파서가 있습니다.

기본값인 `'pandas'` 파서는 쿼리 같은 연산(비교, 논리곱, 논리합)을 표현하는 더 직관적인 구문을 허용합니다. 특히 `&`와 `|` 연산자의 우선순위가 대응하는 불리언 연산 `and`와 `or`의 우선순위와 같아집니다.

예를 들어 위의 논리곱은 괄호 없이 작성할 수 있습니다. 또는 `'python'` 파서를 사용해 엄격한 Python 의미를 강제할 수 있습니다.

```ipython
In [28]: nrows, ncols = 20000, 100

In [29]: df1, df2, df3, df4 = [pd.DataFrame(np.random.randn(nrows, ncols)) for _ in range(4)]

In [30]: expr = "(df1 > 0) & (df2 > 0) & (df3 > 0) & (df4 > 0)"

In [31]: x = pd.eval(expr, parser="python")

In [32]: expr_no_parens = "df1 > 0 & df2 > 0 & df3 > 0 & df4 > 0"

In [33]: y = pd.eval(expr_no_parens, parser="pandas")

In [34]: np.all(x == y)
Out[34]: np.True_
```

같은 표현식을 [`and`](../../python/reference/expressions.md#and "(in Python v3.15)")라는 단어로 묶을 수도 있습니다.

```ipython
In [35]: expr = "(df1 > 0) & (df2 > 0) & (df3 > 0) & (df4 > 0)"

In [36]: x = pd.eval(expr, parser="python")

In [37]: expr_with_ands = "df1 > 0 and df2 > 0 and df3 > 0 and df4 > 0"

In [38]: y = pd.eval(expr_with_ands, parser="pandas")

In [39]: np.all(x == y)
Out[39]: np.True_
```

여기서 [`and`](../../python/reference/expressions.md#and "(in Python v3.15)")와 [`or`](../../python/reference/expressions.md#or "(in Python v3.15)") 연산자의 우선순위는 Python에서와 같습니다.

### [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)") 엔진

두 가지 표현식 엔진이 있습니다.

`'numexpr'` 엔진은 성능이 더 좋은 엔진으로, 큰 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 표준 Python 구문에 비해 성능을 향상할 수 있습니다. 이 엔진을 사용하려면 선택 의존성 `numexpr`이 설치되어 있어야 합니다.

`'python'` 엔진은 다른 평가 엔진을 이와 비교해 테스트하는 경우를 제외하면 일반적으로 유용하지 *않습니다*. `engine='python'`으로 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")을 사용하면 성능 이점이 전혀 **없으며** 성능이 저하될 수 있습니다.

```ipython
In [40]: %timeit df1 + df2 + df3 + df4
4.47 ms +- 131 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

```ipython
In [41]: %timeit pd.eval("df1 + df2 + df3 + df4", engine="python")
5.82 ms +- 243 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

### [`DataFrame.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)") 메서드

최상위 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)") 함수 외에 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 “맥락”에서 표현식을 평가할 수도 있습니다.

```ipython
In [42]: df = pd.DataFrame(np.random.randn(5, 2), columns=["a", "b"])

In [43]: df.eval("a + b")
Out[43]: 
0   -0.161099
1    0.805452
2    0.747447
3    1.189042
4   -2.057490
dtype: float64
```

유효한 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)") 표현식은 모두 유효한 [`DataFrame.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)") 표현식이기도 하며, 평가하려는 열 앞에 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 이름을 붙이지 않아도 된다는 이점이 더해집니다.

또한 표현식 안에서 열 할당을 수행할 수 있습니다. 이를 통해 *수식 평가*가 가능합니다. 할당 대상은 새 열 이름이거나 기존 열 이름일 수 있으며, 유효한 Python 식별자여야 합니다.

```ipython
In [44]: df = pd.DataFrame(dict(a=range(5), b=range(5, 10)))

In [45]: df = df.eval("c = a + b")

In [46]: df = df.eval("d = a + b + c")

In [47]: df = df.eval("a = 1")

In [48]: df
Out[48]: 
   a  b   c   d
0  1  5   5  10
1  1  6   7  14
2  1  7   9  18
3  1  8  11  22
4  1  9  13  26
```

새 열이나 수정된 열이 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 사본이 반환되며 원래 프레임은 바뀌지 않습니다.

```ipython
In [49]: df
Out[49]: 
   a  b   c   d
0  1  5   5  10
1  1  6   7  14
2  1  7   9  18
3  1  8  11  22
4  1  9  13  26

In [50]: df.eval("e = a - c")
Out[50]: 
   a  b   c   d   e
0  1  5   5  10  -4
1  1  6   7  14  -6
2  1  7   9  18  -8
3  1  8  11  22 -10
4  1  9  13  26 -12

In [51]: df
Out[51]: 
   a  b   c   d
0  1  5   5  10
1  1  6   7  14
2  1  7   9  18
3  1  8  11  22
4  1  9  13  26
```

여러 줄 문자열을 사용해 여러 열 할당을 수행할 수 있습니다.

```ipython
In [52]: df.eval(
   ....:     """
   ....: c = a + b
   ....: d = a + b + c
   ....: a = 1""",
   ....: )
   ....: 
Out[52]: 
   a  b   c   d
0  1  5   6  12
1  1  6   7  14
2  1  7   8  16
3  1  8   9  18
4  1  9  10  20
```

표준 Python에서 이에 해당하는 것은 다음과 같습니다

```ipython
In [53]: df = pd.DataFrame(dict(a=range(5), b=range(5, 10)))

In [54]: df["c"] = df["a"] + df["b"]

In [55]: df["d"] = df["a"] + df["b"] + df["c"]

In [56]: df["a"] = 1

In [57]: df
Out[57]: 
   a  b   c   d
0  1  5   5  10
1  1  6   7  14
2  1  7   9  18
3  1  8  11  22
4  1  9  13  26
```

### [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)") 성능 비교

[`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")은 큰 배열이 포함된 표현식에서 잘 동작합니다.

```ipython
In [58]: nrows, ncols = 20000, 100

In [59]: df1, df2, df3, df4 = [pd.DataFrame(np.random.randn(nrows, ncols)) for _ in range(4)]
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 산술:

```ipython
In [60]: %timeit df1 + df2 + df3 + df4
2.65 ms +- 96.9 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

```ipython
In [61]: %timeit pd.eval("df1 + df2 + df3 + df4")
4.06 ms +- 48.4 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 비교:

```ipython
In [62]: %timeit (df1 > 0) & (df2 > 0) & (df3 > 0) & (df4 > 0)
6.12 ms +- 155 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

```ipython
In [63]: %timeit pd.eval("(df1 > 0) & (df2 > 0) & (df3 > 0) & (df4 > 0)")
10.4 ms +- 1.14 ms per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

축이 정렬되지 않은 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 산술.

```ipython
In [64]: s = pd.Series(np.random.randn(50))

In [65]: %timeit df1 + df2 + df3 + df4 + s
4.93 ms +- 579 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

```ipython
In [66]: %timeit pd.eval("df1 + df2 + df3 + df4 + s")
5.14 ms +- 193 us per loop (mean +- std. dev. of 7 runs, 100 loops each)
```

참고

다음과 같은 연산은

```python
1 and 2  # would parse to 1 & 2, but should evaluate to 2
3 or 4  # would parse to 3 | 4, but should evaluate to 3
~1  # this is okay, but slower when using eval
```

Python에서 수행해야 합니다. `bool`이나 `np.bool_` 타입이 아닌 스칼라 피연산자로 불리언/비트 연산을 수행하려고 하면 예외가 발생합니다.

다음은 계산에 사용된 프레임의 크기에 따른 [`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")의 실행 시간을 보여 주는 그래프입니다. 두 선은 서로 다른 두 엔진입니다.

![../../../../pandas/_images/eval-perf.png.webp](../../../pandas/_images/eval-perf.png.webp)

[`pandas.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")과 함께 `numexpr` 엔진을 사용할 때의 성능 이점은 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 대략 100,000개보다 많은 행이 있는 경우에만 나타납니다. 그 경우에도 이점은 표현식의 복잡도에 따라 달라지며, 표현식의 연산이 많을수록 속도가 향상될 가능성이 커집니다. 간단한 표현식(예: `df["a"] + df["b"]`)에서는 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.eval.html#pandas.eval "(pandasref에서)")의 파싱 및 컴파일 오버헤드가 `numexpr`의 이점보다 크므로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 크기와 관계없이 표준 Python/NumPy 연산이 더 빠릅니다.

이 그래프는 `numpy.random.randn()`으로 생성한 부동소수점 값이 각각 들어 있는 3개 열의 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 표현식 `a + b * (c ** 2 + b ** 2 - a) / (a * c) ** 3`을 사용해 만들었습니다.

### `numexpr`의 표현식 평가 한계

결과가 object dtype이 되거나 `NaT` 때문에 datetime 연산이 포함되는 표현식은 Python 공간에서 평가해야 하지만, 표현식의 일부는 여전히 `numexpr`로 평가할 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [67]: df = pd.DataFrame(
   ....:     {"strings": np.repeat(list("cba"), 3), "nums": np.repeat(range(3), 3)}
   ....: )
   ....: 

In [68]: df
Out[68]: 
  strings  nums
0       c     0
1       c     0
2       c     0
3       b     1
4       b     1
5       b     1
6       a     2
7       a     2
8       a     2

In [69]: df.query("strings == 'a' and nums == 1")
Out[69]: 
Empty DataFrame
Columns: [strings, nums]
Index: []
```

비교의 숫자 부분(`nums == 1`)은 `numexpr`이 평가하고, 비교의 객체 부분(`"strings == 'a'`)은 Python이 평가합니다.
