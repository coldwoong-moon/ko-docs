<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.histogram.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.histogram

**numpy.histogram(*a*, *bins=10*, *range=None*, *density=None*, *weights=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_histograms_impl.py#L685-L899)**
  데이터세트의 히스토그램을 계산합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다. 히스토그램은 1차원으로 펼친 배열에 대해 계산합니다.

    **bins : int or sequence of scalars or str, optional**
      *bins*가 int이면 주어진 범위에서 너비가 같은 구간의 수를 정의합니다(기본값은 10). *bins*가 시퀀스이면 가장 오른쪽 경계를 포함하여 단조 증가하는 구간 경계의 배열을 정의하며, 균일하지 않은 구간 너비를 사용할 수 있습니다.

      *bins*가 문자열이면 [`histogram_bin_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram_bin_edges.html#numpy.histogram_bin_edges "(numpyref에서)")에 정의된 대로 최적의 구간 너비를 계산하는 데 사용할 방법을 정의합니다.

    **range : (float, float), optional**
      구간의 하한과 상한 범위입니다. 제공하지 않으면 범위는 단순히 `(a.min(), a.max())`입니다. 범위 밖의 값은 무시됩니다. 범위의 첫 번째 요소는 두 번째 요소보다 작거나 같아야 합니다. *range*는 자동 구간 계산에도 영향을 줍니다. 구간 너비는 *range* 안의 실제 데이터를 바탕으로 최적이 되도록 계산되지만, 구간의 수는 데이터가 없는 부분을 포함하여 전체 범위를 채웁니다.

    **weights : array_like, optional**
      *a*와 같은 형상을 가진 가중치 배열입니다. *a*의 각 값은 구간 개수에 (1 대신) 연결된 가중치만큼만 기여합니다. *density*가 True이면 범위에 걸친 밀도의 적분이 1로 유지되도록 가중치를 정규화합니다. *weights*의 `dtype`은 반환되는 누산기(*hist*)의 `dtype`도 되므로, 누적된 값도 담을 수 있을 만큼 커야 한다는 점에 유의하십시오.

    **density : bool, 선택 사항**
      `False`이면 결과는 각 구간의 표본 수를 담습니다. `True`이면 결과는 구간에서의 확률 *밀도* 함수의 값이며, 범위에 걸친 *적분*이 1이 되도록 정규화됩니다. 너비가 1인 구간을 선택하지 않는 한 히스토그램 값의 합은 1과 같지 않다는 점에 유의하십시오. 이것은 확률 *질량* 함수가 아닙니다.

  **반환값:**
    **hist : 배열**
      히스토그램의 값입니다. 가능한 의미에 대한 설명은 *density*와 *weights*를 참고하세요. *weights*가 주어지면 `hist.dtype`은 *weights*에서 가져옵니다.

    **bin_edges : array of dtype float**
      구간 경계 `(length(hist)+1)`을 반환합니다.

  더 보기

  **[`histogramdd`](https://numpy.org/doc/2.5/reference/generated/numpy.histogramdd.html#numpy.histogramdd "(numpyref에서)"), [`bincount`](numpy.bincount.md#numpy.bincount "numpy.bincount"), [`searchsorted`](numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted"), [`digitize`](numpy.digitize.md#numpy.digitize "numpy.digitize"), [`histogram_bin_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.histogram_bin_edges.html#numpy.histogram_bin_edges "(numpyref에서)")**

  참고 사항

  마지막(가장 오른쪽) 구간을 제외한 모든 구간은 반열린 구간입니다. 다시 말해 *bins*가 다음과 같으면:

  ```python
  [1, 2, 3, 4]
  ```

  첫 번째 구간은 `[1, 2)`(1은 포함하고 2는 제외)이고 두 번째 구간은 `[2, 3)`입니다. 그러나 마지막 구간은 `[3, 4]`로, 4를 *포함합니다*.

  예제

  ```python
  >>> import numpy as np
  >>> np.histogram([1, 2, 1], bins=[0, 1, 2, 3])
  (array([0, 2, 1]), array([0, 1, 2, 3]))
  >>> np.histogram(np.arange(4), bins=np.arange(5), density=True)
  (array([0.25, 0.25, 0.25, 0.25]), array([0, 1, 2, 3, 4]))
  >>> np.histogram([[1, 2, 1], [1, 0, 1]], bins=[0,1,2,3])
  (array([1, 4, 1]), array([0, 1, 2, 3]))
  ```

  ```python
  >>> a = np.arange(5)
  >>> hist, bin_edges = np.histogram(a, density=True)
  >>> hist
  array([0.5, 0. , 0.5, 0. , 0. , 0.5, 0. , 0.5, 0. , 0.5])
  >>> hist.sum()
  2.4999999999999996
  >>> np.sum(hist * np.diff(bin_edges))
  1.0
  ```

  2000개의 점으로 이루어지고 봉우리가 2개인 무작위 데이터를 사용한 자동 구간 선택 방법 예제입니다.

  ```python
  import matplotlib.pyplot as plt
  import numpy as np

  rng = np.random.RandomState(10)  # deterministic random data
  a = np.hstack((rng.normal(size=1000),
                 rng.normal(loc=5, scale=2, size=1000)))
  plt.hist(a, bins='auto')  # arguments are passed to np.histogram
  plt.title("Histogram with 'auto' bins")
  plt.show()
  ```

  ![../../../../../numpy/_images/numpy-histogram-1.png](../../../../numpy/_images/numpy-histogram-1.png)
