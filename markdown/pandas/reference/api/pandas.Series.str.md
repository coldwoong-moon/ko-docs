<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str

**Series.str()**
  Series와 Index를 위한 벡터화된 문자열 함수입니다.

  특정 메서드에서 다르게 처리하지 않는 한 NA는 NA로 유지됩니다. Python의 문자열 메서드를 본떴으며, R의 stringr 패키지에서도 일부 영감을 받았습니다.

  **매개변수:**
    **data : Series or Index**
      Series 또는 Index의 내용입니다.

  더 보기

  **[`Series.str`](#pandas.Series.str "pandas.Series.str")**
    Series를 위한 벡터화된 문자열 함수입니다.

  **[`Index.str`](https://pandas.pydata.org/docs/reference/api/pandas.Index.str.html)**
    Index를 위한 벡터화된 문자열 함수입니다.

  예제

  ```python
  >>> s = pd.Series(["A_Str_Series"])
  >>> s
  0    A_Str_Series
  dtype: str
  ```

  ```python
  >>> s.str.split("_")
  0    [A, Str, Series]
  dtype: object
  ```

  ```python
  >>> s.str.replace("_", "")
  0    AStrSeries
  dtype: str
  ```
