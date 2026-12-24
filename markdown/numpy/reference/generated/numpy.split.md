<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.split.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.split

**numpy.split(*ary*, *indices_or_sections*, *axis=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L780-L856)**
  배열을 *ary*에 대한 뷰인 여러 하위 배열로 분할합니다.

  **매개변수:**
    **ary : ndarray**
      하위 배열로 나눌 배열입니다.

    **indices_or_sections : int or 1-D array**
      *indices_or_sections*가 정수 N이면 배열을 *axis*를 따라 N개의 같은 크기 배열로 나눕니다. 그렇게 나눌 수 없으면 오류가 발생합니다.

      *indices_or_sections*가 정렬된 정수의 1차원 배열이면 각 항목은 *axis*를 따라 배열을 나눌 위치를 나타냅니다. 예를 들어 `[2, 3]`은 `axis=0`일 때 다음과 같은 결과를 냅니다.

      - ary[:2]
      - ary[2:3]
      - ary[3:]

      인덱스가 *axis* 방향의 배열 크기를 넘으면 그에 대응하는 빈 하위 배열이 반환됩니다.

    **axis : int, optional**
      배열을 나눌 축입니다. 기본값은 0입니다.

  **반환값:**
    **sub-arrays : ndarray의 리스트**
      *ary*에 대한 뷰인 하위 배열의 리스트입니다.

  **발생하는 예외:**
    **ValueError**
      *indices_or_sections*를 정수로 지정했지만 같은 크기로 나눌 수 없는 경우.

  더 보기

  **[`array_split`](numpy.array_split.md#numpy.array_split "numpy.array_split")**
    배열을 같거나 거의 같은 크기의 여러 하위 배열로 나눕니다. 같은 크기로 나눌 수 없어도 예외를 발생시키지 않습니다.

  **[`hsplit`](numpy.hsplit.md#numpy.hsplit "numpy.hsplit")**
    배열을 수평으로(열 단위로) 여러 하위 배열로 나눕니다.

  **[`vsplit`](numpy.vsplit.md#numpy.vsplit "numpy.vsplit")**
    배열을 수직으로(행 단위로) 여러 하위 배열로 나눕니다.

  **[`dsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.dsplit.html#numpy.dsplit "(numpyref에서)")**
    배열을 세 번째 축(깊이)을 따라 여러 하위 배열로 분할합니다.

  **[`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate")**
    배열의 시퀀스를 기존 축을 따라 결합합니다.

  **[`stack`](numpy.stack.md#numpy.stack "numpy.stack")**
    배열의 시퀀스를 새 축을 따라 결합합니다.

  **[`hstack`](numpy.hstack.md#numpy.hstack "numpy.hstack")**
    배열을 순서대로 수평으로(열 방향으로) 쌓습니다.

  **[`vstack`](numpy.vstack.md#numpy.vstack "numpy.vstack")**
    배열을 순서대로 수직으로(행 방향으로) 쌓습니다.

  **[`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)")**
    배열을 깊이 방향으로(세 번째 차원을 따라) 차례로 쌓습니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(9.0)
  >>> np.split(x, 3)
  [array([0.,  1.,  2.]), array([3.,  4.,  5.]), array([6.,  7.,  8.])]
  ```

  ```python
  >>> x = np.arange(8.0)
  >>> np.split(x, [3, 5, 6, 10])
  [array([0.,  1.,  2.]),
   array([3.,  4.]),
   array([5.]),
   array([6.,  7.]),
   array([], dtype=float64)]
  ```
