<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.array_split.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.array_split

**numpy.array_split(*ary*, *indices_or_sections*, *axis=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L719-L773)**
  배열을 여러 하위 배열로 분할합니다.

  `split` 문서를 참고하세요. 두 함수의 유일한 차이는 `array_split`에서는 *indices_or_sections*가 축을 균등하게 나누지 *않는* 정수여도 된다는 점입니다. 길이가 l인 배열을 n개의 구획으로 나누면, 크기가 l//n + 1인 부분 배열 l % n개와 크기가 l//n인 나머지 부분 배열을 반환합니다.

  더 보기

  **[`split`](numpy.split.md#numpy.split "numpy.split")**
    배열을 크기가 같은 여러 부분 배열로 분할합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(8.0)
  >>> np.array_split(x, 3)
  [array([0.,  1.,  2.]), array([3.,  4.,  5.]), array([6.,  7.])]
  ```

  ```python
  >>> x = np.arange(9)
  >>> np.array_split(x, 4)
  [array([0, 1, 2]), array([3, 4]), array([5, 6]), array([7, 8])]
  ```
