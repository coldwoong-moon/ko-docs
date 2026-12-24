<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.vsplit.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.vsplit

**numpy.vsplit(*ary*, *indices_or_sections*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L934-L985)**
  배열을 수직으로(행 방향으로) 여러 하위 배열로 분할합니다.

  `split` 문서를 참고하세요. `vsplit`은 *axis=0*(기본값)을 사용하는 `split`과 동등하며, 배열의 차원에 관계없이 항상 첫 번째 축을 따라 배열을 나눕니다.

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
  >>> np.vsplit(x, 2)
  [array([[0., 1., 2., 3.],
          [4., 5., 6., 7.]]),
   array([[ 8.,  9., 10., 11.],
          [12., 13., 14., 15.]])]
  >>> np.vsplit(x, np.array([3, 6]))
  [array([[ 0.,  1.,  2.,  3.],
          [ 4.,  5.,  6.,  7.],
          [ 8.,  9., 10., 11.]]),
   array([[12., 13., 14., 15.]]),
   array([], shape=(0, 4), dtype=float64)]
  ```

  더 높은 차원의 배열에서도 여전히 첫 번째 축을 따라 나눕니다.

  ```python
  >>> x = np.arange(8.0).reshape(2, 2, 2)
  >>> x
  array([[[0.,  1.],
          [2.,  3.]],
         [[4.,  5.],
          [6.,  7.]]])
  >>> np.vsplit(x, 2)
  [array([[[0., 1.],
           [2., 3.]]]),
   array([[[4., 5.],
           [6., 7.]]])]
  ```
