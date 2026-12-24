<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dtypes.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.dtypes

**property DataFrame.dtypes**
  DataFrame의 dtype들을 반환합니다.

  각 열의 데이터 타입을 담은 Series를 반환합니다. 결과의 인덱스는 원래 DataFrame의 열입니다. 타입이 섞인 열은 `object` dtype으로 저장됩니다. 자세한 내용은 [사용자 가이드](../../user_guide/basics.md#basics-dtypes)를 참고하세요.

  **반환값:**
    **pandas.Series**
      각 열의 데이터 타입입니다.

  더 보기

  **[`Series.dtypes`](pandas.Series.dtypes.md#pandas.Series.dtypes "pandas.Series.dtypes")**
    기반 데이터의 dtype 객체를 반환합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "float": [1.0],
  ...         "int": [1],
  ...         "datetime": [pd.Timestamp("20180310")],
  ...         "string": ["foo"],
  ...     }
  ... )
  >>> df.dtypes
  float              float64
  int                  int64
  datetime    datetime64[us]
  string              str
  dtype: object
  ```
