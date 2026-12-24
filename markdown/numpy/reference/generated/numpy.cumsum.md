<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.cumsum.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.cumsum

**numpy.cumsum(*a*, *axis=None*, *dtype=None*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2876-L2952)**
  주어진 축을 따라 요소의 누적 합을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axis : int, optional**
      누적 합을 계산할 축입니다. 기본값(None)은 평탄화된 배열에 대해 누적 합을 계산합니다.

    **dtype : dtype, 선택 사항**
      반환되는 배열과 요소를 더하는 누산기의 형입니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")을 지정하지 않으면 기본값은 *a*의 dtype입니다. 다만 *a*가 기본 플랫폼 정수보다 정밀도가 낮은 정수 dtype이면 기본 플랫폼 정수를 사용합니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, 형은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

  **반환값:**
    **cumsum_along_axis : ndarray.**
      결과를 담은 새 배열을 반환합니다. 다만 *out*을 지정하면 *out*에 대한 참조를 반환합니다. 결과의 크기는 *a*와 같으며, *axis*가 None이 아니거나 *a*가 1차원 배열이면 형상도 *a*와 같습니다.

  더 보기

  **[`cumulative_sum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_sum.html#numpy.cumulative_sum "(numpyref에서)")**
    `cumsum`의 Array API 호환 대안입니다.

  **[`sum`](numpy.sum.md#numpy.sum "numpy.sum")**
    배열 요소의 합을 구합니다.

  **[`trapezoid`](numpy.trapezoid.md#numpy.trapezoid "numpy.trapezoid")**
    합성 사다리꼴 공식을 사용한 배열 값의 적분입니다.

  **[`diff`](numpy.diff.md#numpy.diff "numpy.diff")**
    주어진 축을 따라 n차 이산 차분을 계산합니다.

  참고 사항

  정수형을 사용할 때 산술 연산은 모듈러 방식이며, 오버플로가 일어나도 오류가 발생하지 않습니다.

  부동소수점 값의 경우 `cumsum(a)[-1]`은 `sum(a)`와 같지 않을 수 있습니다. `sum`은 반올림 오차를 줄이는 쌍별 합산 루틴을 사용할 수 있기 때문입니다. 자세한 내용은 [`sum`](numpy.sum.md#numpy.sum "numpy.sum")을 참고하세요.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1,2,3], [4,5,6]])
  >>> a
  array([[1, 2, 3],
         [4, 5, 6]])
  >>> np.cumsum(a)
  array([ 1,  3,  6, 10, 15, 21])
  >>> np.cumsum(a, dtype=np.float64)  # specifies type of output value(s)
  array([  1.,   3.,   6.,  10.,  15.,  21.])
  ```

  ```python
  >>> np.cumsum(a,axis=0)      # sum over rows for each of the 3 columns
  array([[1, 2, 3],
         [5, 7, 9]])
  >>> np.cumsum(a,axis=1)      # sum over columns for each of the 2 rows
  array([[ 1,  3,  6],
         [ 4,  9, 15]])
  ```

  `cumsum(b)[-1]`은 `sum(b)`와 같지 않을 수 있습니다.

  ```python
  >>> b = np.array([1, 2e-9, 3e-9] * 1000000)
  >>> b.cumsum()[-1]
  1000000.0050045159
  >>> b.sum()
  1000000.0050000029
  ```
