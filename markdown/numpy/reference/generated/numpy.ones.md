<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ones.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ones

**numpy.ones(*shape*, *dtype=None*, *order='C'*, *, *device=None*, *like=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L170-L234)**
  주어진 형상과 타입의 새 배열을 1로 채워 반환합니다.

  **매개변수:**
    **shape : int or sequence of ints**
      새 배열의 형상입니다. 예: `(2, 3)` 또는 `2`.

    **dtype : data-type, optional**
      원하는 배열의 데이터 타입입니다. 예를 들면 [`numpy.int8`](../arrays.scalars.md#numpy.int8 "numpy.int8")입니다. 기본값은 [`numpy.float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")입니다.

    **order : {‘C’, ‘F’}, optional, default: C**
      다차원 데이터를 메모리에 행 우선(C 스타일) 순서로 저장할지 열 우선(Fortran 스타일) 순서로 저장할지 지정합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      주어진 형상, dtype, 순서를 가진 1로 채워진 배열입니다.

  더 보기

  **[`ones_like`](numpy.ones_like.md#numpy.ones_like "numpy.ones_like")**
    입력과 형상, 형이 같고 1로 채운 배열을 반환합니다.

  **[`empty`](numpy.empty.md#numpy.empty "numpy.empty")**
    초기화되지 않은 새 배열을 반환합니다.

  **[`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros")**
    값을 0으로 설정한 새 배열을 반환합니다.

  **[`full`](numpy.full.md#numpy.full "numpy.full")**
    주어진 형상에 지정한 값으로 채운 새 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.ones(5)
  array([1., 1., 1., 1., 1.])
  ```

  ```python
  >>> np.ones((5,), dtype=np.int_)
  array([1, 1, 1, 1, 1])
  ```

  ```python
  >>> np.ones((2, 1))
  array([[1.],
         [1.]])
  ```

  ```python
  >>> s = (2,2)
  >>> np.ones(s)
  array([[1.,  1.],
         [1.,  1.]])
  ```
