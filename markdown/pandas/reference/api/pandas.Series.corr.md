<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.corr.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.corr

**Series.corr(*other*, *method='pearson'*, *min_periods=None*)**
  결측값을 제외하고 other Series와의 상관관계를 계산합니다.

  두 Series 객체의 길이가 같을 필요는 없으며, 상관 함수를 적용하기 전에 내부적으로 정렬(맞춤)됩니다.

  **매개변수:**
    **other : Series**
      상관관계를 계산할 상대 Series입니다.

    **method : {‘pearson’, ‘kendall’, ‘spearman’} or callable**
      상관관계를 계산하는 데 사용하는 방법입니다.

      - pearson : 표준 상관 계수
      - kendall : 켄달 타우 상관 계수
      - spearman : 스피어만 순위 상관
      - callable: 두 개의 1차원 ndarray를 입력으로 받아 float를 반환하는 콜러블입니다.

      경고

      corr에서 반환되는 행렬은 콜러블의 동작과 관계없이 대각선이 1이고 대칭입니다.

    **min_periods : int, optional**
      유효한 결과를 얻는 데 필요한 최소 관측값 수입니다.

  **반환값:**
    **float**
      other와의 상관관계입니다.

  더 보기

  **[`DataFrame.corr`](pandas.DataFrame.corr.md#pandas.DataFrame.corr "pandas.DataFrame.corr")**
    열 사이의 쌍별 상관관계를 계산합니다.

  **[`DataFrame.corrwith`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corrwith.html)**
    다른 DataFrame이나 Series와의 쌍별 상관관계를 계산합니다.

  비고

  피어슨, 켄달, 스피어만 상관은 현재 쌍별로 완전한 관측값을 사용해 계산합니다.

  - [피어슨 상관 계수](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient)
  - [켄달 순위 상관 계수](https://en.wikipedia.org/wiki/Kendall_rank_correlation_coefficient)
  - [스피어만 순위 상관 계수](https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient)

  자동 데이터 정렬(맞춤): 모든 pandas 연산과 마찬가지로 이 메서드에서도 자동 데이터 정렬이 수행됩니다. `corr()`은 인덱스가 일치하는 값을 자동으로 고려합니다.

  예제

  ```python
  >>> def histogram_intersection(a, b):
  ...     v = np.minimum(a, b).sum().round(decimals=1)
  ...     return v
  >>> s1 = pd.Series([0.2, 0.0, 0.6, 0.2])
  >>> s2 = pd.Series([0.3, 0.6, 0.0, 0.1])
  >>> s1.corr(s2, method=histogram_intersection)
  0.3
  ```

  pandas는 인덱스가 일치하는 값을 자동으로 정렬(맞춤)합니다

  ```python
  >>> s1 = pd.Series([1, 2, 3], index=[0, 1, 2])
  >>> s2 = pd.Series([1, 2, 3], index=[2, 1, 0])
  >>> s1.corr(s2)
  -1.0
  ```

  입력이 상수 배열이면 이 경우 상관관계가 정의되지 않으며 `np.nan`을 반환합니다.

  ```python
  >>> s1 = pd.Series([0.45, 0.45])
  >>> s1.corr(s1)
  nan
  ```
