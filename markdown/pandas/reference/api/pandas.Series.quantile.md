<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.quantile.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.quantile

**Series.quantile(*q=0.5*, *interpolation='linear'*)**
  주어진 분위수에 해당하는 값을 반환합니다.

  이 메서드는 데이터의 주어진 비율이 그 아래에 놓이는 값을 계산합니다. 여러 분위수를 요청하면 분위수 값을 인덱스로 하는 Series를 반환합니다.

  **매개변수:**
    **q : float or array-like, default 0.5 (50% quantile)**
      계산할 분위수이며, 0 <= q <= 1 범위에 있을 수 있습니다.

    **interpolation : {‘linear’, ‘lower’, ‘higher’, ‘midpoint’, ‘nearest’}**
      이 선택적 매개변수는 원하는 분위수가 두 데이터 점 i와 j 사이에 있을 때 사용할 보간 방법을 지정합니다.

      > - linear: i + (j - i) * (x-i)/(j-i). 여기서 (x-i)/(j-i)는 i > j로 둘러싸인 인덱스의 소수 부분입니다.
      > - lower: i.
      > - higher: j.
      > - nearest: i와 j 중 더 가까운 쪽입니다.
      > - midpoint: (i + j) / 2.

  **반환값:**
    **float or Series**
      `q`가 배열이면 인덱스가 `q`이고 값이 분위수인 Series를 반환하고, 그렇지 않으면 float를 반환합니다.

  더 보기

  **`core.window.Rolling.quantile`**
    롤링 분위수를 계산합니다.

  **[`numpy.percentile`](https://numpy.org/doc/stable/reference/generated/numpy.percentile.html#numpy.percentile "(numpyref에서)")**
    배열 요소의 q번째 백분위수를 반환합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3, 4])
  >>> s.quantile(0.5)
  2.5
  >>> s.quantile([0.25, 0.5, 0.75])
  0.25    1.75
  0.50    2.50
  0.75    3.25
  dtype: float64
  ```
