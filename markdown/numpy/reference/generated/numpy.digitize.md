<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.digitize.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.digitize

**numpy.digitize(*x*, *bins*, *right=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L5667-L5776)**
  입력 배열의 각 값이 속하는 구간(bin)의 인덱스를 반환합니다.

  | *right* | 빈의 순서 | 반환되는 인덱스 *i*가 만족하는 조건 |
  | --- | --- | --- |
  | `False` | 증가 | `bins[i-1] <= x < bins[i]` |
  | `True` | 증가 | `bins[i-1] < x <= bins[i]` |
  | `False` | 감소 | `bins[i-1] > x >= bins[i]` |
  | `True` | 감소 | `bins[i-1] >= x > bins[i]` |

  *x*의 값이 *bins*의 범위를 벗어나면 상황에 따라 0 또는 `len(bins)`를 반환합니다.

  **매개변수:**
    **x : array_like**
      빈으로 나눌 입력 배열입니다. NumPy 1.10.0 이전에는 이 배열이 1차원이어야 했지만 이제는 어떤 형상이든 될 수 있습니다.

    **bins : array_like**
      빈의 배열입니다. 1차원이고 단조로워야 합니다.

    **right : bool, 선택 사항**
      구간이 빈의 오른쪽 경계를 포함하는지 왼쪽 경계를 포함하는지 나타냅니다. 기본 동작은 (right==False)이며, 구간이 오른쪽 경계를 포함하지 않음을 나타냅니다. 이 경우 빈의 왼쪽 끝은 열려 있습니다. 즉, 단조 증가하는 빈의 기본 동작은 bins[i-1] <= x < bins[i]입니다.

  **반환값:**
    **indices : ndarray of ints**
      *x*와 형상이 같은 인덱스의 출력 배열입니다.

  **발생하는 예외:**
    **ValueError**
      *bins*가 단조롭지 않은 경우.

    **TypeError**
      입력의 형이 복소수인 경우.

  더 보기

  **[`bincount`](numpy.bincount.md#numpy.bincount "numpy.bincount"), [`histogram`](numpy.histogram.md#numpy.histogram "numpy.histogram"), [`unique`](numpy.unique.md#numpy.unique "numpy.unique"), [`searchsorted`](numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted")**

  참고 사항

  *x*의 값이 빈의 범위를 벗어나면, [`digitize`](#numpy.digitize "numpy.digitize")가 반환하는 인덱스로 *bins*를 인덱싱하려고 할 때 IndexError가 발생합니다.

  버전 1.10.0에 추가.

  [`numpy.digitize`](#numpy.digitize "numpy.digitize")는 [`numpy.searchsorted`](numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted")를 사용하여 구현되어 있습니다. 즉, 값을 빈으로 나눌 때 이진 탐색을 사용하며, 빈의 수가 많을 때 이전의 선형 탐색보다 훨씬 잘 확장됩니다. 또한 입력 배열이 1차원이어야 한다는 요구 사항도 없어집니다.

  단조 *증가*하는 *bins*에 대해 다음은 서로 동등합니다.

  ```python
  np.digitize(x, bins, right=True)
  np.searchsorted(bins, x, side='left')
  ```

  인수의 순서가 반대이므로 side도 반대여야 한다는 점에 유의하세요. [`searchsorted`](numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted") 호출은 단조성 검사를 하지 않으므로 약간 더 빠릅니다. 아마도 더 중요한 점은 모든 dtype을 지원한다는 것입니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([0.2, 6.4, 3.0, 1.6])
  >>> bins = np.array([0.0, 1.0, 2.5, 4.0, 10.0])
  >>> inds = np.digitize(x, bins)
  >>> inds
  array([1, 4, 3, 2])
  >>> for n in range(x.size):
  ...   print(bins[inds[n]-1], "<=", x[n], "<", bins[inds[n]])
  ...
  0.0 <= 0.2 < 1.0
  4.0 <= 6.4 < 10.0
  2.5 <= 3.0 < 4.0
  1.0 <= 1.6 < 2.5
  ```

  ```python
  >>> x = np.array([1.2, 10.0, 12.4, 15.5, 20.])
  >>> bins = np.array([0, 5, 10, 15, 20])
  >>> np.digitize(x,bins,right=True)
  array([1, 2, 3, 4, 4])
  >>> np.digitize(x,bins,right=False)
  array([1, 3, 3, 4, 5])
  ```
