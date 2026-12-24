<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.insert.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.insert

**DataFrame.insert(*loc*, *column*, *value*, *allow_duplicates=False*)**
  DataFrame의 지정한 위치에 열을 삽입합니다.

  allow_duplicates를 True로 설정하지 않은 상태에서 column이 이미 DataFrame에 포함되어 있으면 ValueError가 발생합니다.

  **매개변수:**
    **loc : int**
      삽입할 인덱스입니다. 0 <= loc <= len(columns)를 만족해야 합니다.

    **column : str, number, or hashable object**
      삽입할 열의 레이블입니다.

    **value : Scalar, Series, or array-like**
      삽입할 열의 내용입니다.

    **allow_duplicates : bool, default False**
      중복된 열 레이블을 만들 수 있도록 허용합니다.

  더 보기

  **[`Index.insert`](https://pandas.pydata.org/docs/reference/api/pandas.Index.insert.html)**
    인덱스로 새 항목을 삽입합니다.

  예제

  ```python
  >>> df = pd.DataFrame({"col1": [1, 2], "col2": [3, 4]})
  >>> df
     col1  col2
  0     1     3
  1     2     4
  >>> df.insert(1, "newcol", [99, 99])
  >>> df
     col1  newcol  col2
  0     1      99     3
  1     2      99     4
  >>> df.insert(0, "col1", [100, 100], allow_duplicates=True)
  >>> df
     col1  col1  newcol  col2
  0   100     1      99     3
  1   100     2      99     4
  ```

  value의 타입이 Series이면 pandas가 인덱스 정렬(맞춤)을 사용한다는 점에 유의하세요.

  ```python
  >>> df.insert(0, "col0", pd.Series([5, 6], index=[1, 2]))
  >>> df
     col0  col1  col1  newcol  col2
  0   NaN   100     1      99     3
  1   5.0   100     2      99     4
  ```
