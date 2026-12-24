<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.sum.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Resampler.sum

**final Resampler.sum(*numeric_only=False*, *min_count=0*)**
  그룹 값의 합을 계산합니다.

  이 메서드는 리샘플링된 각 그룹 안의 값의 합을 계산하는 간단한 방법을 제공합니다. 시간 기반 데이터를 일별, 월별, 연도별 합계로 집계할 때 특히 유용합니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

      버전 2.0.0에서 변경: numeric_only는 더 이상 `None`을 받지 않습니다.

    **min_count : int, default 0**
      연산을 수행하는 데 필요한 유효한 값의 개수입니다. NA가 아닌 값이 `min_count`개보다 적으면 결과는 NA입니다.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 값에 대해 계산한 합입니다.

  더 보기

  **`core.resample.Resampler.mean`**
    결측값을 제외하고 그룹의 평균을 계산합니다.

  **`core.resample.Resampler.count`**
    결측값을 제외하고 그룹의 개수를 계산합니다.

  **[`DataFrame.resample`](pandas.DataFrame.resample.md)**
    시계열 데이터를 리샘플링합니다.

  **[`Series.sum`](pandas.Series.sum.md)**
    요청한 축을 따라 값의 합을 반환합니다.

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
  >>> ser.resample("MS").sum()
  2023-01-01    3
  2023-02-01    7
  Freq: MS, dtype: int64
  ```
