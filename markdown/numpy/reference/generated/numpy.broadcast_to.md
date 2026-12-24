<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.broadcast_to.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.broadcast_to

**numpy.broadcast_to(*array*, *shape*, *subok=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_stride_tricks_impl.py#L474-L517)**
  배열을 새 형상으로 브로드캐스팅합니다.

  **매개변수:**
    **array : array_like**
      브로드캐스트할 배열입니다.

    **shape : tuple or int**
      원하는 배열의 형상입니다. 단일 정수 `i`는 `(i,)`로 해석합니다.

    **subok : bool, 선택 사항**
      True이면 서브클래스가 그대로 전달되고, 그렇지 않으면 반환되는 배열은 강제로 기본 클래스 배열이 됩니다(기본값).

  **반환값:**
    **broadcast : 배열**
      주어진 형상을 가진 원본 배열의 읽기 전용 뷰입니다. 보통 연속적이지 않습니다. 또한 브로드캐스트된 배열의 둘 이상의 요소가 하나의 메모리 위치를 참조할 수 있습니다.

  **발생하는 예외:**
    **ValueError**
      NumPy의 브로드캐스팅 규칙에 따라 배열이 새 형상과 호환되지 않는 경우.

  더 보기

  **[`broadcast`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast.html#numpy.broadcast "(numpyref에서)")**

  **[`broadcast_arrays`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast_arrays.html#numpy.broadcast_arrays "(numpyref에서)")**

  **[`broadcast_shapes`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast_shapes.html#numpy.broadcast_shapes "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2, 3])
  >>> np.broadcast_to(x, (3, 3))
  array([[1, 2, 3],
         [1, 2, 3],
         [1, 2, 3]])
  ```
