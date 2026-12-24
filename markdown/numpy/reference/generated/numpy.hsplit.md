<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.hsplit.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.hsplit

**numpy.hsplit(*ary*, *indices_or_sections*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L863-L931)**
  배열을 수평으로(열 방향으로) 여러 하위 배열로 분할합니다.

  [`split`](numpy.split.md#numpy.split "numpy.split") 문서를 참고하십시오. [`hsplit`](#numpy.hsplit "numpy.hsplit")은 `axis=1`을 사용한 [`split`](numpy.split.md#numpy.split "numpy.split")과 동등합니다. 배열은 항상 두 번째 축을 따라 분할되며, 1차원 배열만 예외로 `axis=0`에서 분할됩니다.

  더 보기

  **[`split`](numpy.split.md#numpy.split "numpy.split")**
    배열을 같은 크기의 여러 하위 배열로 나눕니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(16.0).reshape(4, 4)
  >>> x
  array([[ 0.,   1.,   2.,   3.],
         [ 4.,   5.,   6.,   7.],
         [ 8.,   9.,  10.,  11.],
         [12.,  13.,  14.,  15.]])
  >>> np.hsplit(x, 2)
  [array([[  0.,   1.],
         [  4.,   5.],
         [  8.,   9.],
         [12.,  13.]]),
   array([[  2.,   3.],
         [  6.,   7.],
         [10.,  11.],
         [14.,  15.]])]
  >>> np.hsplit(x, np.array([3, 6]))
  [array([[ 0.,   1.,   2.],
         [ 4.,   5.,   6.],
         [ 8.,   9.,  10.],
         [12.,  13.,  14.]]),
   array([[ 3.],
         [ 7.],
         [11.],
         [15.]]),
   array([], shape=(4, 0), dtype=float64)]
  ```

  더 높은 차원의 배열에서도 분할은 여전히 두 번째 축을 따라 이루어집니다.

  ```python
  >>> x = np.arange(8.0).reshape(2, 2, 2)
  >>> x
  array([[[0.,  1.],
          [2.,  3.]],
         [[4.,  5.],
          [6.,  7.]]])
  >>> np.hsplit(x, 2)
  [array([[[0.,  1.]],
         [[4.,  5.]]]),
   array([[[2.,  3.]],
         [[6.,  7.]]])]
  ```

  1차원 배열에서는 축 0을 따라 분할합니다.

  ```python
  >>> x = np.array([0, 1, 2, 3, 4, 5])
  >>> np.hsplit(x, 2)
  [array([0, 1, 2]), array([3, 4, 5])]
  ```
