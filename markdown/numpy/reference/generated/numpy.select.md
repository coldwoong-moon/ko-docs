<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.select.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.select

**numpy.select(*condlist*, *choicelist*, *default=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L824-L929)**
  조건에 따라 choicelist의 요소에서 뽑은 배열을 반환합니다.

  **매개변수:**
    **condlist : 불리언 ndarray의 리스트**
      출력 요소를 *choicelist*의 어느 배열에서 가져올지 결정하는 조건의 리스트입니다. 여러 조건이 충족되면 *condlist*에서 가장 먼저 나오는 조건을 사용합니다.

    **choicelist : ndarray의 리스트**
      출력 요소를 가져올 배열의 리스트입니다. *condlist*와 길이가 같아야 합니다.

    **default : array_like, optional**
      모든 조건이 False로 평가될 때 *output*에 삽입되는 요소입니다.

  **반환값:**
    **output : ndarray**
      출력의 위치 m에 있는 값은 *condlist*에서 대응하는 배열의 m번째 요소가 True인 *choicelist* 배열의 m번째 요소입니다.

  더 보기

  **[`where`](numpy.where.md#numpy.where "numpy.where")**
    조건에 따라 두 배열 중 하나에서 요소를 반환합니다.

  **[`take`](numpy.take.md#numpy.take "numpy.take"), [`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)"), [`compress`](https://numpy.org/doc/2.5/reference/generated/numpy.compress.html#numpy.compress "(numpyref에서)"), [`diag`](numpy.diag.md#numpy.diag "numpy.diag"), [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  ```

  0부터 5까지(5 포함)의 정수 배열에서 시작하여, `3`보다 작은 요소는 부호를 바꾸고, `3`보다 큰 요소는 제곱하며, 두 조건을 모두 충족하지 않는 요소(정확히 `3`)는 *default* 값 `42`로 바꿉니다.

  ```python
  >>> x = np.arange(6)
  >>> condlist = [x<3, x>3]
  >>> choicelist = [-x, x**2]
  >>> np.select(condlist, choicelist, 42)
  array([ 0,  -1,  -2, 42, 16, 25])
  ```

  여러 조건이 충족되면 *condlist*에서 가장 먼저 나오는 조건을 사용합니다.

  ```python
  >>> condlist = [x<=4, x>3]
  >>> choicelist = [x, x**2]
  >>> np.select(condlist, choicelist, 55)
  array([ 0,  1,  2,  3,  4, 25])
  ```
