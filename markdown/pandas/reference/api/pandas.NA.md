<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.NA.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.NA

**pandas.NA = <NA>**
  NA(“not available”) 결측값 표시자입니다.

  경고

  실험적 기능: NA의 동작은 예고 없이 바뀔 수 있습니다.

  NA 싱글턴은 pandas가 정의한 결측값 표시자입니다. 일부 새로운 확장 dtype(현재는 “string” dtype)에서 사용합니다.

  더 보기

  **[`numpy.nan`](https://numpy.org/doc/stable/reference/constants.html#numpy.nan "(numpyref에서)")**
    숫자 데이터에 쓰는 NaN(Not a Number)의 부동소수점 표현입니다.

  **[`isna`](pandas.isna.md#pandas.isna "pandas.isna")**
    배열형 객체의 결측값을 탐지합니다.

  **[`notna`](pandas.notna.md#pandas.notna "pandas.notna")**
    배열형 객체의 결측이 아닌 값을 탐지합니다.

  **[`DataFrame.fillna`](pandas.DataFrame.fillna.md#pandas.DataFrame.fillna "pandas.DataFrame.fillna")**
    DataFrame의 결측값을 채웁니다.

  **[`Series.fillna`](pandas.Series.fillna.md#pandas.Series.fillna "pandas.Series.fillna")**
    Series의 결측값을 채웁니다.

  예제

  ```python
  >>> pd.NA
  <NA>
  ```

  ```python
  >>> True | pd.NA
  True
  ```

  ```python
  >>> True & pd.NA
  <NA>
  ```

  ```python
  >>> pd.NA != pd.NA
  <NA>
  ```

  ```python
  >>> pd.NA == pd.NA
  <NA>
  ```

  ```python
  >>> True | pd.NA
  True
  ```
