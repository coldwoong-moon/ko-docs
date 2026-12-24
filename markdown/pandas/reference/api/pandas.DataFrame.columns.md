<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.columns.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.columns

**DataFrame.columns**
  DataFrame의 열 레이블입니다.

  이 프로퍼티는 열 이름을 pandas `Index` 객체로 담고 있습니다. DataFrame 연산에서 데이터 선택, 이름 변경, 정렬(맞춤)에 사용할 수 있는 열 레이블의 불변 시퀀스를 제공합니다.

  **반환값:**
    **pandas.Index**
      DataFrame의 열 레이블입니다.

  더 보기

  **[`DataFrame.index`](pandas.DataFrame.index.md#pandas.DataFrame.index "pandas.DataFrame.index")**
    DataFrame의 인덱스(행 레이블)입니다.

  **[`DataFrame.axes`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.axes.html)**
    DataFrame의 축을 나타내는 리스트를 반환합니다.

  예제

  ```python
  >>> df = pd.DataFrame({'A': [1, 2], 'B': [3, 4]})
  >>> df
          A  B
  0    1  3
  1    2  4
  >>> df.columns
  Index(['A', 'B'], dtype='str')
  ```
