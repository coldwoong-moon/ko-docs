<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.cumprod.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.cumprod

**numpy.cumprod(*a*, *axis=None*, *dtype=None*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3450-L3513)**
  주어진 축을 따라 요소의 누적 곱을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axis : int, optional**
      누적 곱을 계산할 축입니다. 기본적으로 입력을 평탄화합니다.

    **dtype : dtype, 선택 사항**
      반환되는 배열과 요소를 곱하는 누산기의 형입니다. *dtype*을 지정하지 않으면 기본값은 *a*의 dtype입니다. 다만 *a*가 기본 플랫폼 정수보다 정밀도가 낮은 정수 dtype이면 기본 플랫폼 정수를 대신 사용합니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, 결과 값의 형은 필요하면 캐스팅됩니다.

  **반환값:**
    **cumprod : ndarray**
      결과를 담은 새 배열을 반환합니다. 다만 *out*을 지정하면 out에 대한 참조를 반환합니다.

  더 보기

  **[`cumulative_prod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_prod.html#numpy.cumulative_prod "(numpyref에서)")**
    `cumprod`의 Array API 호환 대안입니다.

  **[출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)**

  참고 사항

  정수형을 사용할 때 산술 연산은 모듈러 방식이며, 오버플로가 일어나도 오류가 발생하지 않습니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([1,2,3])
  >>> np.cumprod(a) # intermediate results 1, 1*2
  ...               # total product 1*2*3 = 6
  array([1, 2, 6])
  >>> a = np.array([[1, 2, 3], [4, 5, 6]])
  >>> np.cumprod(a, dtype=np.float64)  # specify type of output
  array([   1.,    2.,    6.,   24.,  120.,  720.])
  ```

  *a*의 각 열에 대한(즉, 행을 따라가는) 누적 곱:

  ```python
  >>> np.cumprod(a, axis=0)
  array([[ 1,  2,  3],
         [ 4, 10, 18]])
  ```

  *a*의 각 행에 대한(즉, 열을 따라가는) 누적 곱:

  ```python
  >>> np.cumprod(a,axis=1)
  array([[  1,   2,   6],
         [  4,  20, 120]])
  ```
