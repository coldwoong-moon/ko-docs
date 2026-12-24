<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.diff.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.diff

**Series.diff(*periods=1*)**
  Series 요소의 1차 이산 차분입니다.

  Series의 요소를 Series의 다른 요소(기본값은 이전 행의 요소)와 비교한 차이를 계산합니다.

  **매개변수:**
    **periods : int, default 1**
      차이를 계산하기 위해 이동할 기간 수이며, 음수 값도 허용합니다.

  **반환값:**
    **Series**
      Series의 1차 차분입니다.

  더 보기

  **[`Series.pct_change`](pandas.Series.pct_change.md#pandas.Series.pct_change "pandas.Series.pct_change")**
    지정한 기간 수에 대한 백분율 변화입니다.

  **[`Series.shift`](pandas.Series.shift.md#pandas.Series.shift "pandas.Series.shift")**
    선택적인 시간 freq와 함께 원하는 기간 수만큼 인덱스를 이동합니다.

  **[`DataFrame.diff`](pandas.DataFrame.diff.md#pandas.DataFrame.diff "pandas.DataFrame.diff")**
    객체의 1차 이산 차분입니다.

  비고

  `self - self.shift(periods)`와 동등합니다. 다만 불리언 dtype은 `operator.sub()` 대신 `operator.xor()`를 사용합니다. 결과 dtype은 그 연산에 따라 정해집니다.

  특히 앞쪽 `periods`개 위치가 결측값으로 채워지므로, NumPy 정수 dtype은 부동소수점으로, NumPy `bool`은 `object`로 캐스팅됩니다.

  예제

  이전 행과의 차이

  ```python
  >>> s = pd.Series([1, 1, 2, 3, 5, 8])
  >>> s.diff()
  0    NaN
  1    0.0
  2    1.0
  3    1.0
  4    2.0
  5    3.0
  dtype: float64
  ```

  3번째 이전 행과의 차이

  ```python
  >>> s.diff(periods=3)
  0    NaN
  1    NaN
  2    NaN
  3    2.0
  4    4.0
  5    6.0
  dtype: float64
  ```

  다음 행과의 차이

  ```python
  >>> s.diff(periods=-1)
  0    0.0
  1   -1.0
  2   -1.0
  3   -2.0
  4   -3.0
  5    NaN
  dtype: float64
  ```

  입력 dtype의 오버플로

  ```python
  >>> s = pd.Series([1, 0], dtype=np.uint8)
  >>> s.diff()
  0      NaN
  1    255.0
  dtype: float64
  ```
