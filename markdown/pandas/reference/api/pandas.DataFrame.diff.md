<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.diff.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.diff

**DataFrame.diff(*periods=1*, *axis=0*)**
  요소의 1차 이산 차분입니다.

  DataFrame의 요소와 DataFrame의 다른 요소(기본값은 이전 행의 요소)의 차이를 계산합니다.

  **매개변수:**
    **periods : int, default 1**
      차이를 계산하기 위해 이동할 기간 수이며, 음수 값도 허용합니다.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      행(0) 또는 열(1)에 대해 차이를 구합니다.

  **반환값:**
    **DataFrame**
      Series의 1차 차분입니다.

  더 보기

  **[`DataFrame.pct_change`](pandas.DataFrame.pct_change.md#pandas.DataFrame.pct_change "pandas.DataFrame.pct_change")**
    지정한 기간 수에 대한 백분율 변화입니다.

  **[`DataFrame.shift`](pandas.DataFrame.shift.md#pandas.DataFrame.shift "pandas.DataFrame.shift")**
    선택적인 시간 freq와 함께 원하는 기간 수만큼 인덱스를 이동합니다.

  **[`Series.diff`](pandas.Series.diff.md#pandas.Series.diff "pandas.Series.diff")**
    객체의 1차 이산 차분입니다.

  비고

  `self - self.shift(periods)`와 동등합니다. 다만 불리언 dtype은 `operator.sub()` 대신 `operator.xor()`를 사용합니다. 결과 dtype은 그 연산에 따라 정해집니다.

  특히 앞쪽 `periods`개 위치가 결측값으로 채워지므로, NumPy 정수 dtype은 부동소수점으로, NumPy `bool`은 `object`로 캐스팅됩니다.

  예제

  이전 행과의 차이

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "a": [1, 2, 3, 4, 5, 6],
  ...         "b": [1, 1, 2, 3, 5, 8],
  ...         "c": [1, 4, 9, 16, 25, 36],
  ...     }
  ... )
  >>> df
     a  b   c
  0  1  1   1
  1  2  1   4
  2  3  2   9
  3  4  3  16
  4  5  5  25
  5  6  8  36
  >>> df.diff()
       a    b     c
  0  NaN  NaN   NaN
  1  1.0  0.0   3.0
  2  1.0  1.0   5.0
  3  1.0  1.0   7.0
  4  1.0  2.0   9.0
  5  1.0  3.0  11.0
  ```

  이전 열과의 차이

  ```python
  >>> df.diff(axis=1)
      a  b   c
  0 NaN  0   0
  1 NaN -1   3
  2 NaN -1   7
  3 NaN -1  13
  4 NaN  0  20
  5 NaN  2  28
  ```

  3번째 이전 행과의 차이

  ```python
  >>> df.diff(periods=3)
       a    b     c
  0  NaN  NaN   NaN
  1  NaN  NaN   NaN
  2  NaN  NaN   NaN
  3  3.0  2.0  15.0
  4  3.0  4.0  21.0
  5  3.0  6.0  27.0
  ```

  다음 행과의 차이

  ```python
  >>> df.diff(periods=-1)
       a    b     c
  0 -1.0  0.0  -3.0
  1 -1.0 -1.0  -5.0
  2 -1.0 -1.0  -7.0
  3 -1.0 -2.0  -9.0
  4 -1.0 -3.0 -11.0
  5  NaN  NaN   NaN
  ```

  입력 dtype의 오버플로

  ```python
  >>> df = pd.DataFrame({"a": [1, 0]}, dtype=np.uint8)
  >>> df.diff()
         a
  0    NaN
  1  255.0
  ```
