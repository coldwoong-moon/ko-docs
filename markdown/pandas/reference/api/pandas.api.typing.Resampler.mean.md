<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.mean.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Resampler.mean

**final Resampler.mean(*numeric_only=False*)**
  결측값을 제외하고 그룹의 평균을 계산합니다.

  이 메서드는 리샘플링된 각 기간 안의 값의 산술 평균을 계산합니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

      버전 2.0.0에서 변경: 이제 numeric_only의 기본값은 `False`입니다.

  **반환값:**
    **DataFrame or Series**
      각 그룹 안의 값의 평균입니다.

  더 보기

  **`core.resample.Resampler.median`**
    결측값을 제외하고 그룹의 중앙값을 계산합니다.

  **`core.resample.Resampler.sum`**
    결측값을 제외하고 그룹의 합을 계산합니다.

  **`core.resample.Resampler.std`**
    결측값을 제외하고 그룹의 표준 편차를 계산합니다.

  **`core.resample.Resampler.var`**
    결측값을 제외하고 그룹의 분산을 계산합니다.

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
  >>> ser.resample("MS").mean()
  2023-01-01    1.5
  2023-02-01    3.5
  Freq: MS, dtype: float64
  ```
