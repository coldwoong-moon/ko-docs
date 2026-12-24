<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.full.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.full

**numpy.full(*shape*, *fill_value*, *dtype=None*, *order='C'*, *, *device=None*, *like=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L323-L387)**
  주어진 형상과 타입의 새 배열을 *fill_value*로 채워 반환합니다.

  **매개변수:**
    **shape : int or sequence of ints**
      새 배열의 형상입니다. 예: `(2, 3)` 또는 `2`.

    **fill_value : scalar or array_like**
      채울 값입니다.

    **dtype : data-type, optional**
      **배열에 사용할 데이터 타입입니다. 기본값인 None의 의미는 다음과 같습니다**
        `np.array(fill_value).dtype`.

    **order : {‘C’, ‘F’}, optional**
      다차원 데이터를 메모리에 C 연속(행 방향) 순서로 저장할지 Fortran 연속(열 방향) 순서로 저장할지를 지정합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      주어진 형상, dtype, 순서를 가지며 *fill_value*로 채워진 배열입니다.

  더 보기

  **[`full_like`](numpy.full_like.md#numpy.full_like "numpy.full_like")**
    입력과 형상이 같고 지정한 값으로 채운 새 배열을 반환합니다.

  **[`empty`](numpy.empty.md#numpy.empty "numpy.empty")**
    초기화되지 않은 새 배열을 반환합니다.

  **[`ones`](numpy.ones.md#numpy.ones "numpy.ones")**
    값을 1로 설정한 새 배열을 반환합니다.

  **[`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros")**
    값을 0으로 설정한 새 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.full((2, 2), np.inf)
  array([[inf, inf],
         [inf, inf]])
  >>> np.full((2, 2), 10)
  array([[10, 10],
         [10, 10]])
  ```

  ```python
  >>> np.full((2, 2), [1, 2])
  array([[1, 2],
         [1, 2]])
  ```
