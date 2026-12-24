<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.corr

**DataFrame.corr(*method='pearson'*, *min_periods=1*, *numeric_only=False*)**
  NA/null 값을 제외하고 열의 쌍별 상관관계를 계산합니다.

  결과는 각 요소가 두 열 사이의 상관계수를 나타내는 대칭 DataFrame입니다. 기본적으로 피어슨 상관을 계산하지만 켄달 및 스피어만 방법과 임의의 콜러블도 지원합니다.

  **매개변수:**
    **method : {‘pearson’, ‘kendall’, ‘spearman’} or callable**
      상관 계산 방법입니다.

      - pearson : 표준 상관계수
      - kendall : 켄달 타우 상관 계수
      - spearman : 스피어만 순위 상관
      - **callable: 두 개의 1차원 ndarray를 입력으로 받아**
          float을 반환하는 콜러블. corr이 반환하는 행렬은 콜러블의 동작과 관계없이 대각선 값이 1이고 대칭이라는 점에 유의하세요.

    **min_periods : int, optional**
      유효한 결과를 얻기 위해 열 쌍마다 필요한 최소 관측값 수입니다.

    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

      버전 2.0.0에서 변경: `numeric_only`의 기본값이 이제 `False`입니다.

  **반환값:**
    **DataFrame**
      상관 행렬입니다.

  더 보기

  **[`DataFrame.corrwith`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corrwith.html)**
    다른 DataFrame이나 Series와의 쌍별 상관관계를 계산합니다.

  **[`Series.corr`](pandas.Series.corr.md#pandas.Series.corr "pandas.Series.corr")**
    두 Series 사이의 상관을 계산합니다.

  비고

  피어슨, 켄달, 스피어만 상관은 현재 쌍별로 완전한 관측값을 사용해 계산합니다.

  - [피어슨 상관 계수](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient)
  - [켄달 순위 상관 계수](https://en.wikipedia.org/wiki/Kendall_rank_correlation_coefficient)
  - [스피어만 순위 상관 계수](https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient)

  예제

  ```python
  >>> def histogram_intersection(a, b):
  ...     v = np.minimum(a, b).sum().round(decimals=1)
  ...     return v
  >>> df = pd.DataFrame(
  ...     [(0.2, 0.3), (0.0, 0.6), (0.6, 0.0), (0.2, 0.1)],
  ...     columns=["dogs", "cats"],
  ... )
  >>> df.corr(method=histogram_intersection)
        dogs  cats
  dogs   1.0   0.3
  cats   0.3   1.0
  ```

  ```python
  >>> df = pd.DataFrame(
  ...     [(1, 1), (2, np.nan), (np.nan, 3), (4, 4)], columns=["dogs", "cats"]
  ... )
  >>> df.corr(min_periods=3)
        dogs  cats
  dogs   1.0   NaN
  cats   NaN   1.0
  ```
