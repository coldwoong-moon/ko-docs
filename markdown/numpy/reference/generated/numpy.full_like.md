<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.full_like.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.full_like

**numpy.full_like(*a*, *fill_value*, *dtype=None*, *order='K'*, *subok=True*, *shape=None*, *, *device=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L400-L476)**
  주어진 배열과 형상 및 타입이 같고 값이 채워진 배열을 반환합니다.

  **매개변수:**
    **a : array_like**
      *a*의 형상과 데이터 타입이 반환되는 배열의 같은 어트리뷰트를 결정합니다.

    **fill_value : array_like**
      채울 값입니다.

    **dtype : data-type, optional**
      결과의 데이터 타입을 재정의합니다.

    **order : {‘C’, ‘F’, ‘A’, or ‘K’}, optional**
      결과의 메모리 레이아웃을 재정의합니다. ‘C’는 C 순서, ‘F’는 F 순서를 뜻합니다. ‘A’는 *a*가 Fortran 연속이면 ‘F’, 아니면 ‘C’를 뜻합니다. ‘K’는 *a*의 레이아웃에 최대한 맞춘다는 뜻입니다.

    **subok : bool, optional.**
      True이면 새로 만드는 배열이 *a*의 서브클래스 형을 사용하고, 그렇지 않으면 기본 클래스 배열이 됩니다. 기본값은 True입니다.

    **shape : int or sequence of ints, optional.**
      결과의 형상을 재정의합니다. order=’K’이고 차원 수가 바뀌지 않으면 순서를 유지하려고 하며, 그렇지 않으면 order=’C’로 간주합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **out : ndarray**
      *a*와 같은 형상과 타입을 가지며 *fill_value*로 채워진 배열입니다.

  더 보기

  **[`empty_like`](numpy.empty_like.md#numpy.empty_like "numpy.empty_like")**
    입력과 형상, 형이 같은 빈 배열을 반환합니다.

  **[`ones_like`](numpy.ones_like.md#numpy.ones_like "numpy.ones_like")**
    입력과 형상, 형이 같고 1로 채운 배열을 반환합니다.

  **[`zeros_like`](numpy.zeros_like.md#numpy.zeros_like "numpy.zeros_like")**
    입력과 형상, 형이 같고 0으로 채운 배열을 반환합니다.

  **[`full`](numpy.full.md#numpy.full "numpy.full")**
    주어진 형상에 지정한 값으로 채운 새 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(6, dtype=np.int_)
  >>> np.full_like(x, 1)
  array([1, 1, 1, 1, 1, 1])
  >>> np.full_like(x, 0.1)
  array([0, 0, 0, 0, 0, 0])
  >>> np.full_like(x, 0.1, dtype=np.float64)
  array([0.1, 0.1, 0.1, 0.1, 0.1, 0.1])
  >>> np.full_like(x, np.nan, dtype=np.float64)
  array([nan, nan, nan, nan, nan, nan])
  ```

  ```python
  >>> y = np.arange(6, dtype=np.float64)
  >>> np.full_like(y, 0.1)
  array([0.1, 0.1, 0.1, 0.1, 0.1, 0.1])
  ```

  ```python
  >>> y = np.zeros([2, 2, 3], dtype=np.int_)
  >>> np.full_like(y, [0, 0, 255])
  array([[[  0,   0, 255],
          [  0,   0, 255]],
         [[  0,   0, 255],
          [  0,   0, 255]]])
  ```
