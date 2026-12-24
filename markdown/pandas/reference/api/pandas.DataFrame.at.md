<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.at

**property DataFrame.at**
  행/열 레이블 쌍에 해당하는 단일 값에 접근합니다.

  둘 다 레이블 기반 조회를 제공한다는 점에서 `loc`와 비슷합니다. DataFrame이나 Series에서 단일 값을 가져오거나 설정하기만 하면 될 때 `at`를 사용하세요.

  **예외:**
    **KeyError**
      값을 가져올 때 ‘label’이 DataFrame이나 Series에 존재하지 않는 경우.

    **ValueError**
      DataFrame에서 행/열 레이블 쌍이 튜플이 아니거나 쌍의 레이블 중 스칼라가 아닌 것이 있는 경우. Series에서 레이블이 리스트와 유사한 객체(NamedTuple은 *제외*)인 경우.

  더 보기

  **[`DataFrame.at`](#pandas.DataFrame.at "pandas.DataFrame.at")**
    레이블로 행/열 쌍의 단일 값에 접근합니다.

  **[`DataFrame.iat`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iat.html)**
    정수 위치로 행/열 쌍에 해당하는 단일 값에 접근합니다.

  **[`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")**
    레이블로 행과 열의 그룹에 접근합니다.

  **[`DataFrame.iloc`](pandas.DataFrame.iloc.md#pandas.DataFrame.iloc "pandas.DataFrame.iloc")**
    정수 위치로 행과 열의 그룹에 접근합니다.

  **[`Series.at`](pandas.Series.at.md#pandas.Series.at "pandas.Series.at")**
    레이블로 단일 값에 접근합니다.

  **[`Series.iat`](https://pandas.pydata.org/docs/reference/api/pandas.Series.iat.html)**
    정수 위치로 단일 값에 접근합니다.

  **[`Series.loc`](pandas.Series.loc.md#pandas.Series.loc "pandas.Series.loc")**
    레이블로 행의 그룹에 접근합니다.

  **[`Series.iloc`](pandas.Series.iloc.md#pandas.Series.iloc "pandas.Series.iloc")**
    정수 위치로 행의 그룹에 접근합니다.

  비고

  자세한 내용은 [빠른 스칼라 값 가져오기와 설정하기](../../user_guide/indexing.md#indexing-basics-get-value)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [[0, 2, 3], [0, 4, 1], [10, 20, 30]],
  ...     index=[4, 5, 6],
  ...     columns=["A", "B", "C"],
  ... )
  >>> df
      A   B   C
  4   0   2   3
  5   0   4   1
  6  10  20  30
  ```

  지정한 행/열 쌍의 값 가져오기

  ```python
  >>> df.at[4, "B"]
  2
  ```

  지정한 행/열 쌍에 값 설정하기

  ```python
  >>> df.at[4, "B"] = 10
  >>> df.at[4, "B"]
  10
  ```

  Series 안의 값 가져오기

  ```python
  >>> df.loc[5].at["B"]
  4
  ```
