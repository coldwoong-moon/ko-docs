<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.cross.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.cross

**numpy.cross(*a*, *b*, *axisa=-1*, *axisb=-1*, *axisc=-1*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L1563-L1720)**
  두 벡터(의 배열)의 벡터곱(cross product)을 반환합니다.

  \(R^3\)에서 *a*와 *b*의 벡터곱(cross product)은 *a*와 *b* 모두에 수직인 벡터입니다. *a*와 *b*가 벡터의 배열이면 기본적으로 *a*와 *b*의 마지막 축이 벡터를 정의하며, 이 축의 차원은 3이어야 합니다.

  **매개변수:**
    **a : array_like**
      첫 번째 벡터의 성분입니다.

    **b : array_like**
      두 번째 벡터의 성분입니다.

    **axisa : int, optional**
      벡터를 정의하는 *a*의 축입니다. 기본값은 마지막 축입니다.

    **axisb : int, optional**
      벡터를 정의하는 *b*의 축입니다. 기본값은 마지막 축입니다.

    **axisc : int, optional**
      벡터곱 벡터를 담는 *c*의 축입니다. 기본값은 마지막 축입니다.

    **axis : int, optional**
      지정하면 벡터와 벡터곱을 정의하는 *a*, *b*, *c*의 축입니다. *axisa*, *axisb*, *axisc*를 재정의합니다.

  **반환값:**
    **c : ndarray**
      벡터곱(cross product)입니다.

  **발생하는 예외:**
    **ValueError**
      *a* 또는 *b*에 있는 벡터의 차원이 3이 아닌 경우.

  더 보기

  **[`inner`](numpy.inner.md#numpy.inner "numpy.inner")**
    내적입니다.

  **[`outer`](numpy.outer.md#numpy.outer "numpy.outer")**
    외적(outer product)입니다.

  **[`linalg.cross`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cross.html#numpy.linalg.cross "(numpyref에서)")**
    `np.cross`의 Array API 호환 변형입니다.

  **[`ix_`](numpy.ix_.md#numpy.ix_ "numpy.ix_")**
    인덱스 배열을 구성합니다.

  참고 사항

  입력의 완전한 브로드캐스팅을 지원합니다.

  예제

  벡터곱(cross product):

  ```python
  >>> import numpy as np
  >>> x = [1, 2, 3]
  >>> y = [4, 5, 6]
  >>> np.cross(x, y)
  array([-3,  6, -3])
  ```

  차원이 2인 벡터가 하나 있는 경우입니다.

  ```python
  >>> x = [1, 2, 0]
  >>> y = [4, 5, 6]
  >>> np.cross(x, y)
  array([12, -6, -3])
  ```

  두 벡터의 차원이 모두 2인 경우입니다.

  ```python
  >>> x = [1, 2, 0]
  >>> y = [4, 5, 0]
  >>> np.cross(x, y)
  array([0, 0, -3])
  ```

  여러 벡터의 벡터곱입니다. 벡터곱 벡터의 방향은 *오른손 법칙*으로 정의된다는 점에 유의하세요.

  ```python
  >>> x = np.array([[1,2,3], [4,5,6]])
  >>> y = np.array([[4,5,6], [1,2,3]])
  >>> np.cross(x, y)
  array([[-3,  6, -3],
         [ 3, -6,  3]])
  ```

  *axisc* 키워드를 사용하여 *c*의 방향을 바꿀 수 있습니다.

  ```python
  >>> np.cross(x, y, axisc=0)
  array([[-3,  3],
         [ 6, -6],
         [-3,  3]])
  ```

  *axisa*와 *axisb*를 사용하여 *x*와 *y*의 벡터 정의를 바꿉니다.

  ```python
  >>> x = np.array([[1,2,3], [4,5,6], [7, 8, 9]])
  >>> y = np.array([[7, 8, 9], [4,5,6], [1,2,3]])
  >>> np.cross(x, y)
  array([[ -6,  12,  -6],
         [  0,   0,   0],
         [  6, -12,   6]])
  >>> np.cross(x, y, axisa=0, axisb=0)
  array([[-24,  48, -24],
         [-30,  60, -30],
         [-36,  72, -36]])
  ```
