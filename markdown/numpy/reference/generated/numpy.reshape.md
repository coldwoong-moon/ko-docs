<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.reshape.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.reshape

**numpy.reshape(*a*, */*, *shape*, *order='C'*, *, *copy=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L207-L299)**
  데이터를 변경하지 않고 형상을 바꾼 ndarray를 반환합니다.

  **매개변수:**
    **a : array_like**
      형상을 바꿀 배열입니다.

    **shape : int or tuple of ints**
      새 형상은 원래 형상과 호환되어야 합니다. 정수이면 결과는 그 길이의 1차원 배열입니다. 형상 차원 중 하나는 -1일 수 있습니다. 이 경우 값은 배열의 길이와 나머지 차원에서 추론됩니다.

    **order : {‘C’, ‘F’, ‘A’}, optional**
      이 인덱스 순서로 `a`의 요소를 읽고, 이 인덱스 순서로 형상이 바뀐 배열에 요소를 배치합니다. ‘C’는 마지막 축 인덱스가 가장 빠르게 변하고 첫 번째 축 인덱스가 가장 느리게 변하는 C와 같은 인덱스 순서로 요소를 읽고 쓴다는 뜻입니다. ‘F’는 첫 번째 인덱스가 가장 빠르게 변하고 마지막 인덱스가 가장 느리게 변하는 Fortran과 같은 인덱스 순서로 요소를 읽고 쓴다는 뜻입니다. ‘C’와 ‘F’ 옵션은 기반 배열의 메모리 레이아웃을 고려하지 않으며 인덱싱의 순서만 가리킵니다. ‘A’는 `a`가 메모리에서 Fortran *연속* 이면 Fortran과 같은 인덱스 순서로, 그렇지 않으면 C와 같은 순서로 요소를 읽고 쓴다는 뜻입니다.

    **copy : bool, 선택 사항**
      `True`이면 배열 데이터를 복사합니다. `None`이면 `order`에 필요한 경우에만 사본을 만듭니다. `False`이면 사본을 피할 수 없는 경우 `ValueError`가 발생합니다. 기본값: `None`.

  **반환값:**
    **reshaped_array : ndarray**
      가능하면 새 뷰 객체이고, 그렇지 않으면 사본입니다. 반환되는 배열의 *메모리 레이아웃* (C 연속 또는 Fortran 연속)은 보장되지 않습니다.

  더 보기

  **[`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html#numpy.ndarray.reshape "(numpyref에서)")**
    동등한 메서드입니다.

  참고 사항

  데이터를 복사하지 않고 배열의 형상을 바꾸는 것이 항상 가능한 것은 아닙니다.

  `order` 키워드는 `a`에서 값을 *가져올* 때와 출력 배열에 값을 *배치할* 때의 인덱스 순서를 모두 지정합니다. 예를 들어 다음과 같은 배열이 있다고 가정합니다.

  ```python
  >>> a = np.arange(6).reshape((3, 2))
  >>> a
  array([[0, 1],
         [2, 3],
         [4, 5]])
  ```

  형상 변경은 먼저 (주어진 인덱스 순서로) 배열을 평탄화(ravel)한 다음, 평탄화할 때 사용한 것과 같은 종류의 인덱스 순서로 평탄화된 배열의 요소를 새 배열에 넣는 것이라고 생각할 수 있습니다.

  ```python
  >>> np.reshape(a, (2, 3)) # C-like index ordering
  array([[0, 1, 2],
         [3, 4, 5]])
  >>> np.reshape(np.ravel(a), (2, 3)) # equivalent to C ravel then C reshape
  array([[0, 1, 2],
         [3, 4, 5]])
  >>> np.reshape(a, (2, 3), order='F') # Fortran-like index ordering
  array([[0, 4, 3],
         [2, 1, 5]])
  >>> np.reshape(np.ravel(a, order='F'), (2, 3), order='F')
  array([[0, 4, 3],
         [2, 1, 5]])
  ```

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1,2,3], [4,5,6]])
  >>> np.reshape(a, 6)
  array([1, 2, 3, 4, 5, 6])
  >>> np.reshape(a, 6, order='F')
  array([1, 4, 2, 5, 3, 6])
  ```

  ```python
  >>> np.reshape(a, (3,-1))       # the unspecified value is inferred to be 2
  array([[1, 2],
         [3, 4],
         [5, 6]])
  ```
