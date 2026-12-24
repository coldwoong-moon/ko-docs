<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.empty.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.empty

**numpy.empty(*shape*, *dtype=None*, *order='C'*, *, *device=None*, *like=None*)**
  주어진 형상과 타입의 새 배열을 항목을 초기화하지 않고 반환합니다.

  **매개변수:**
    **shape : int or tuple of int**
      빈 배열의 형상입니다. 예: `(2, 3)` 또는 `2`.

    **dtype : data-type, optional**
      배열에 사용할 출력 데이터 타입입니다. 예: [`numpy.int8`](../arrays.scalars.md#numpy.int8 "numpy.int8"). 기본값은 [`numpy.float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")입니다.

    **order : {‘C’, ‘F’}, optional, default: ‘C’**
      다차원 데이터를 메모리에 행 우선(C 스타일) 순서로 저장할지 열 우선(Fortran 스타일) 순서로 저장할지 지정합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 `None`입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      주어진 형상, dtype, 순서를 가지며 초기화되지 않은(임의의) 데이터로 이루어진 배열입니다. 객체 배열은 None으로 초기화됩니다.

  더 보기

  **[`empty_like`](numpy.empty_like.md#numpy.empty_like "numpy.empty_like")**
    입력과 형상, 형이 같은 빈 배열을 반환합니다.

  **[`ones`](numpy.ones.md#numpy.ones "numpy.ones")**
    값을 1로 설정한 새 배열을 반환합니다.

  **[`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros")**
    값을 0으로 설정한 새 배열을 반환합니다.

  **[`full`](numpy.full.md#numpy.full "numpy.full")**
    주어진 형상에 지정한 값으로 채운 새 배열을 반환합니다.

  참고 사항

  다른 배열 생성 함수(예: [`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros"), [`ones`](numpy.ones.md#numpy.ones "numpy.ones"), [`full`](numpy.full.md#numpy.full "numpy.full"))와 달리 [`empty`](#numpy.empty "numpy.empty")는 배열의 값을 초기화하지 않으므로 약간 더 빠를 수 있습니다. 그러나 새로 할당된 배열에 저장된 값은 임의의 값입니다. 재현 가능한 동작을 위해서는 배열을 읽기 전에 반드시 각 요소를 설정하십시오.

  예제

  ```python
  >>> import numpy as np
  >>> np.empty([2, 2])
  array([[ -9.74499359e+001,   6.69583040e-309],
         [  2.13182611e-314,   3.06959433e-309]])         #uninitialized
  ```

  ```python
  >>> np.empty([2, 2], dtype=np.int_)
  array([[-1073741821, -1067949133],
         [  496041986,    19249760]])                     #uninitialized
  ```
