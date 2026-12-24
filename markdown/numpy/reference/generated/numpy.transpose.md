<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.transpose.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.transpose

**numpy.transpose(*a*, *axes=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L604-L677)**
  축을 전치한 배열을 반환합니다.

  1차원 배열의 경우 전치한 벡터는 같은 벡터이므로 원본 배열의 변경되지 않은 뷰를 반환합니다. 1차원 배열을 2차원 열벡터로 변환하려면 차원을 하나 추가해야 합니다. 예를 들어 `np.atleast_2d(a).T`가 이 일을 하며, `a[:, np.newaxis]`도 마찬가지입니다. 2차원 배열의 경우 표준 행렬 전치입니다. n차원 배열의 경우 axes를 지정하면 그 순서가 축을 어떻게 치환할지를 나타냅니다(예제 참고). axes를 제공하지 않으면 `transpose(a).shape == a.shape[::-1]`입니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axes : tuple or list of ints, optional**
      지정하는 경우 [0, 1, …, N-1]의 순열을 담은 튜플 또는 리스트여야 하며, 여기서 N은 *a*의 축 개수입니다. 음수 인덱스로 축을 지정할 수도 있습니다. 반환되는 배열의 i번째 축은 입력에서 번호가 `axes[i]`인 축에 대응합니다. 지정하지 않으면 기본값은 축의 순서를 뒤집는 `range(a.ndim)[::-1]`입니다.

  **반환값:**
    **p : ndarray**
      축을 치환한 *a*입니다. 가능하면 항상 뷰를 반환합니다.

  더 보기

  **[`ndarray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.transpose.html#numpy.ndarray.transpose "(numpyref에서)")**
    동등한 메서드입니다.

  **[`moveaxis`](numpy.moveaxis.md#numpy.moveaxis "numpy.moveaxis")**
    배열의 축을 새 위치로 옮깁니다.

  **[`argsort`](numpy.argsort.md#numpy.argsort "numpy.argsort")**
    배열을 정렬하는 인덱스를 반환합니다.

  참고 사항

  *axes* 키워드 인수를 사용할 때 텐서의 전치를 되돌리려면 `transpose(a, argsort(axes))`를 사용하십시오.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> a
  array([[1, 2],
         [3, 4]])
  >>> np.transpose(a)
  array([[1, 3],
         [2, 4]])
  ```

  ```python
  >>> a = np.array([1, 2, 3, 4])
  >>> a
  array([1, 2, 3, 4])
  >>> np.transpose(a)
  array([1, 2, 3, 4])
  ```

  ```python
  >>> a = np.ones((1, 2, 3))
  >>> np.transpose(a, (1, 0, 2)).shape
  (2, 1, 3)
  ```

  ```python
  >>> a = np.ones((2, 3, 4, 5))
  >>> np.transpose(a).shape
  (5, 4, 3, 2)
  ```

  ```python
  >>> a = np.arange(3*4*5).reshape((3, 4, 5))
  >>> np.transpose(a, (-1, 0, -2)).shape
  (5, 3, 4)
  ```
