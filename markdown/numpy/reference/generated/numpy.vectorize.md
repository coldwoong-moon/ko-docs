<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.vectorize.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.vectorize

**class numpy.vectorize(*pyfunc=np._NoValue*, *otypes=None*, *doc=None*, *excluded=None*, *cache=False*, *signature=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py)**
  pyfunc처럼 동작하지만 배열을 입력으로 받는 객체를 반환합니다.

  객체의 중첩 시퀀스나 numpy 배열을 입력으로 받아 단일 numpy 배열 또는 numpy 배열의 튜플을 반환하는 벡터화 함수를 정의합니다. 벡터화 함수는 python map 함수처럼 입력 배열의 연속된 튜플에 대해 *pyfunc*를 평가하지만, numpy의 브로드캐스팅 규칙을 사용한다는 점이 다릅니다.

  *vectorized* 출력의 데이터 타입은 입력의 첫 번째 요소로 함수를 호출하여 결정합니다. *otypes* 인수를 지정하면 이를 피할 수 있습니다.

  **매개변수:**
    **pyfunc : callable, optional**
      python 함수 또는 메서드입니다. 키워드 인수를 가진 데코레이터를 만들려면 생략할 수 있습니다.

    **otypes : str or list of dtypes, optional**
      출력 데이터 타입입니다. 타입 코드 문자로 이루어진 문자열이나 데이터 타입 지정자의 리스트로 지정해야 합니다. 출력마다 데이터 타입 지정자가 하나씩 있어야 합니다.

    **doc : str, optional**
      함수의 docstring입니다. None이면 docstring은 `pyfunc.__doc__`이 됩니다.

    **excluded : set, optional**
      함수를 벡터화하지 않을 위치 인수나 키워드 인수를 나타내는 문자열 또는 정수의 집합입니다. 이 인수들은 수정하지 않고 *pyfunc*에 직접 전달합니다.

    **cache : bool, 선택 사항**
      *otypes*와 *signature*를 모두 제공하지 않았고 *cache*가 `True`이면 출력의 개수를 캐시합니다.

    **signature : 문자열, 선택 사항**
      일반화된 유니버설 함수 시그니처입니다. 예를 들어 벡터화된 행렬-벡터 곱셈의 경우 `(m,n),(n)->(m)`입니다. 제공하면 대응하는 코어 차원의 크기로 주어지는 형상의 배열로 `pyfunc`를 호출하며, 함수도 그런 배열을 반환해야 합니다. 기본적으로 `pyfunc`는 스칼라를 입력과 출력으로 사용한다고 가정합니다.

  **반환값:**
    **out : callable**
      `pyfunc`를 제공했으면 벡터화 함수이고, 그렇지 않으면 데코레이터입니다.

  더 보기

  **[`frompyfunc`](https://numpy.org/doc/2.5/reference/generated/numpy.frompyfunc.html)**
    임의의 Python 함수를 받아 ufunc를 반환합니다

  참고 사항

  [`vectorize`](#numpy.vectorize "numpy.vectorize") 함수는 성능이 아니라 주로 편의를 위해 제공됩니다. 구현은 본질적으로 for 반복문입니다.

  *otypes*와 *signature*를 모두 지정하지 않으면 첫 번째 인수로 함수를 호출하여 출력의 개수를 결정합니다. *cache*가 *True*이면 함수를 두 번 호출하지 않도록 이 호출의 결과를 캐시합니다. 그러나 캐시를 구현하려면 원래 함수를 래핑해야 하므로 이후의 호출이 느려집니다. 따라서 함수의 비용이 클 때만 이렇게 하십시오.

  새로운 키워드 인수 인터페이스와 *excluded* 인수 지원은 성능을 더 떨어뜨립니다.

  참고 문헌

  [1]

  [일반화된 유니버설 함수 API](../c-api/generalized-ufuncs.md)

  예제

  ```python
  >>> import numpy as np
  >>> def myfunc(a, b):
  ...     "Return a-b if a>b, otherwise return a+b"
  ...     if a > b:
  ...         return a - b
  ...     else:
  ...         return a + b
  ```

  ```python
  >>> vfunc = np.vectorize(myfunc)
  >>> vfunc([1, 2, 3, 4], 2)
  array([3, 4, 1, 2])
  ```

  docstring은 지정하지 않으면 [`vectorize`](#numpy.vectorize "numpy.vectorize")의 입력 함수에서 가져옵니다.

  ```python
  >>> vfunc.__doc__
  'Return a-b if a>b, otherwise return a+b'
  >>> vfunc = np.vectorize(myfunc, doc='Vectorized `myfunc`')
  >>> vfunc.__doc__
  'Vectorized `myfunc`'
  ```

  출력 타입은 지정하지 않으면 입력의 첫 번째 요소를 평가하여 결정합니다.

  ```python
  >>> out = vfunc([1, 2, 3, 4], 2)
  >>> type(out[0])
  <class 'numpy.int64'>
  >>> vfunc = np.vectorize(myfunc, otypes=[float])
  >>> out = vfunc([1, 2, 3, 4], 2)
  >>> type(out[0])
  <class 'numpy.float64'>
  ```

  *excluded* 인수를 사용하면 특정 인수에 대한 벡터화를 막을 수 있습니다. 이는 [`polyval`](https://numpy.org/doc/2.5/reference/generated/numpy.polyval.html)에서와 같은 다항식의 계수처럼 길이가 고정된 배열 형태의 인수에 유용할 수 있습니다.

  ```python
  >>> def mypolyval(p, x):
  ...     _p = list(p)
  ...     res = _p.pop(0)
  ...     while _p:
  ...         res = res*x + _p.pop(0)
  ...     return res
  ```

  여기서는 위치로 전달하든 키워드로 전달하든 0번째 인수를 벡터화에서 제외합니다.

  ```python
  >>> vpolyval = np.vectorize(mypolyval, excluded={0, 'p'})
  >>> vpolyval([1, 2, 3], x=[0, 1])
  array([3, 6])
  >>> vpolyval(p=[1, 2, 3], x=[0, 1])
  array([3, 6])
  ```

  *signature* 인수를 사용하면 길이가 고정된 비스칼라 배열에 작용하는 함수를 벡터화할 수 있습니다. 예를 들어 피어슨 상관 계수와 그 p-값을 벡터화하여 계산하는 데 사용할 수 있습니다.

  ```python
  >>> import scipy.stats
  >>> pearsonr = np.vectorize(scipy.stats.pearsonr,
  ...                 signature='(n),(n)->(),()')
  >>> pearsonr([[0, 1, 2, 3]], [[1, 2, 3, 4], [4, 3, 2, 1]])
  (array([ 1., -1.]), array([ 0.,  0.]))
  ```

  또는 벡터화된 합성곱에 사용할 수 있습니다.

  ```python
  >>> convolve = np.vectorize(np.convolve, signature='(n),(m)->(k)')
  >>> convolve(np.eye(4), [1, 2, 1])
  array([[1., 2., 1., 0., 0., 0.],
         [0., 1., 2., 1., 0., 0.],
         [0., 0., 1., 2., 1., 0.],
         [0., 0., 0., 1., 2., 1.]])
  ```

  데코레이터 구문을 지원합니다. 데코레이터를 함수로 호출하여 키워드 인수를 제공할 수 있습니다.

  ```python
  >>> @np.vectorize
  ... def identity(x):
  ...     return x
  ...
  >>> identity([0, 1, 2])
  array([0, 1, 2])
  >>> @np.vectorize(otypes=[float])
  ... def as_float(x):
  ...     return x
  ...
  >>> as_float([0, 1, 2])
  array([0., 1., 2.])
  ```
