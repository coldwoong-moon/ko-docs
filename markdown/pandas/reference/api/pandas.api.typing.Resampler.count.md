<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.count.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Resampler.count

**final Resampler.count()**
  결측값을 제외하고 그룹의 개수를 계산합니다.

  이 메서드는 리샘플링된 각 기간에서 null이 아닌 값의 개수를 반환합니다.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 값의 개수입니다.

  더 보기

  **[`Series.groupby`](pandas.Series.groupby.md)**
    Series에 groupby 함수를 적용합니다.

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md)**
    DataFrame의 각 행 또는 열에 groupby 함수를 적용합니다.

  예제

  ```python
  >>> ser = pd.Series(
  ...     [1, 2, 3, 4],
  ...     index=pd.DatetimeIndex(
  ...         ["2023-01-01", "2023-01-15", "2023-02-01", "2023-02-15"]
  ...     ),
  ... )
  >>> ser
  2023-01-01    1
  2023-01-15    2
  2023-02-01    3
  2023-02-15    4
  dtype: int64
  >>> ser.resample("MS").count()
  2023-01-01    2
  2023-02-01    2
  Freq: MS, dtype: int64
  ```
