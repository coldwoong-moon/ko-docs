<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dtypes.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dtypes

**property Series.dtypes**
  기반 데이터의 dtype 객체를 반환합니다.

  각 열의 dtype으로 이루어진 Series를 반환하는 `DataFrame.dtypes`와 달리, `Series.dtypes`는 Series에 있는 모든 요소의 타입을 나타내는 단일 dtype 객체를 반환합니다.

  더 보기

  **[`DataFrame.dtypes`](pandas.DataFrame.dtypes.md#pandas.DataFrame.dtypes "pandas.DataFrame.dtypes")**
    DataFrame의 dtype들을 반환합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.dtypes
  dtype('int64')
  ```
