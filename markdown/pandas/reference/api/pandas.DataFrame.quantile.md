<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.quantile.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.quantile

**DataFrame.quantile(*q=0.5*, *axis=0*, *numeric_only=False*, *interpolation='linear'*, *method='single'*)**
  요청한 축에 대해 주어진 분위수의 값을 반환합니다.

  이 메서드는 관측값 중 지정한 비율이 그 아래에 놓이는 값을 계산합니다. 기본적으로 열 방향으로 분위수를 계산하지만 `axis=1`을 통해 행 방향 계산도 지원합니다.

  **매개변수:**
    **q : float or array-like, default 0.5 (50% quantile)**
      0 <= q <= 1 사이의 값으로, 계산할 분위수입니다.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      행 방향이면 0 또는 ‘index’, 열 방향이면 1 또는 ‘columns’입니다.

    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

      버전 2.0.0에서 변경: `numeric_only`의 기본값이 이제 `False`입니다.

    **interpolation : {‘linear’, ‘lower’, ‘higher’, ‘midpoint’, ‘nearest’}**
      이 선택적 매개변수는 원하는 분위수가 두 데이터 점 i와 j 사이에 있을 때 사용할 보간 방법을 지정합니다.

      - linear: i + (j - i) * fraction. 여기서 fraction은 i와 j로 둘러싸인 인덱스의 소수 부분입니다.
      - lower: i.
      - higher: j.
      - nearest: i와 j 중 더 가까운 쪽입니다.
      - midpoint: (i + j) / 2.

    **method : {‘single’, ‘table’}, default ‘single’**
      열별로(‘single’) 분위수를 계산할지, 모든 열에 걸쳐(‘table’) 계산할지 지정합니다. ‘table’일 때 허용되는 보간 방법은 ‘nearest’, ‘lower’, ‘higher’뿐입니다.

  **반환값:**
    **Series 또는 DataFrame**
      **`q`가 배열이면 다음과 같은 DataFrame을 반환합니다.**
        인덱스는 `q`, 열은 self의 열, 값은 분위수입니다.

      **`q`가 float이면 다음과 같은 Series를 반환합니다.**
        인덱스는 self의 열이고 값은 분위수입니다.

  더 보기

  **`core.window.rolling.Rolling.quantile`**
    롤링 분위수입니다.

  **[`numpy.percentile`](https://numpy.org/doc/stable/reference/generated/numpy.percentile.html#numpy.percentile "(numpyref에서)")**
    백분위수를 계산하는 Numpy 함수입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     np.array([[1, 1], [2, 10], [3, 100], [4, 100]]), columns=["a", "b"]
  ... )
  >>> df.quantile(0.1)
  a    1.3
  b    3.7
  Name: 0.1, dtype: float64
  >>> df.quantile([0.1, 0.5])
         a     b
  0.1  1.3   3.7
  0.5  2.5  55.0
  ```

  method=’table’을 지정하면 모든 열에 걸쳐 분위수를 계산합니다.

  ```python
  >>> df.quantile(0.1, method="table", interpolation="nearest")
  a    1
  b    1
  Name: 0.1, dtype: int64
  >>> df.quantile([0.1, 0.5], method="table", interpolation="nearest")
       a    b
  0.1  1    1
  0.5  3  100
  ```

  numeric_only=False를 지정하면 모든 열의 분위수를 계산합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [1, 2],
  ...         "B": [pd.Timestamp("2010"), pd.Timestamp("2011")],
  ...         "C": [pd.Timedelta("1 days"), pd.Timedelta("2 days")],
  ...     }
  ... )
  >>> df.quantile(0.5, numeric_only=False)
  A                    1.5
  B    2010-07-02 12:00:00
  C        1 days 12:00:00
  Name: 0.5, dtype: object
  ```
