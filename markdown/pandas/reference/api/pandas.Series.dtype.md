<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dtype.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dtype

**property Series.dtype**
  기반 데이터의 dtype 객체를 반환합니다.

  Series를 뒷받침하는 배열의 dtype(또는 DataFrame 열의 단일 dtype)입니다. 확장 타입의 경우 대응하는 확장 dtype을 반환합니다.

  더 보기

  **[`Series.dtypes`](pandas.Series.dtypes.md#pandas.Series.dtypes "pandas.Series.dtypes")**
    기반 데이터의 dtype 객체를 반환합니다.

  **[`Series.astype`](pandas.Series.astype.md#pandas.Series.astype "pandas.Series.astype")**
    pandas 객체를 지정한 dtype으로 캐스팅합니다.

  **[`Series.convert_dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.convert_dtypes.html)**
    pd.NA를 지원하는 dtype을 사용해 열을 가능한 최적의 dtype으로 변환합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.dtype
  dtype('int64')
  ```
