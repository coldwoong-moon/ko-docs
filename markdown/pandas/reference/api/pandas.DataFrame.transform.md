<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.transform

**DataFrame.transform(*func*, *axis=0*, args*, *kwargs*)**
  자신에게 `func`를 호출하여 자신과 같은 축 형상을 가진 DataFrame을 생성합니다.

  집계와 달리 변환은 입력의 형상을 보존합니다. 제공한 함수는 지정한 축을 따라 입력과 크기가 같은 결과를 반환해야 하며, 그렇지 않으면 `ValueError`가 발생합니다.

  **매개변수:**
    **func : function, str, list-like or dict-like**
      데이터를 변환하는 데 사용할 함수입니다. 함수이면 DataFrame을 전달받거나 DataFrame.apply에 전달될 때 동작해야 합니다. func가 리스트형이면서 딕셔너리형이면 딕셔너리형 동작이 우선합니다.

      허용되는 조합은 다음과 같습니다.

      - function
      - string function name
      - 함수 및/또는 함수 이름의 리스트형 객체. 예: `[np.exp, 'sqrt']`
      - 축 레이블 -> 함수, 함수 이름 또는 이들의 리스트형으로 이루어진 딕셔너리형.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      0 또는 ‘index’이면 각 열에 함수를 적용합니다. 1 또는 ‘columns’이면 각 행에 함수를 적용합니다.

    ***args**
      func에 전달할 위치 인수입니다.

    **kwargs**
      func에 전달할 키워드 인수입니다.

  **반환값:**
    **DataFrame**
      self와 길이가 같아야 하는 DataFrame입니다.

  **예외:**
    **ValueError : 반환된 DataFrame의 길이가 self와 다른 경우.**

  더 보기

  **[`DataFrame.agg`](pandas.DataFrame.agg.md#pandas.DataFrame.agg "pandas.DataFrame.agg")**
    집계 유형의 연산만 수행합니다.

  **[`DataFrame.apply`](pandas.DataFrame.apply.md#pandas.DataFrame.apply "pandas.DataFrame.apply")**
    DataFrame에 함수를 호출합니다.

  비고

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame({"A": range(3), "B": range(1, 4)})
  >>> df
     A  B
  0  0  1
  1  1  2
  2  2  3
  >>> df.transform(lambda x: x + 1)
     A  B
  0  1  2
  1  2  3
  2  3  4
  ```

  결과 DataFrame은 입력 DataFrame과 길이가 같아야 하지만, 여러 입력 함수를 제공할 수 있습니다.

  ```python
  >>> s = pd.Series(range(3))
  >>> s
  0    0
  1    1
  2    2
  dtype: int64
  >>> s.transform([np.sqrt, np.exp])
         sqrt        exp
  0  0.000000   1.000000
  1  1.000000   2.718282
  2  1.414214   7.389056
  ```

  GroupBy 객체에 transform을 호출할 수 있습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Date": [
  ...             "2015-05-08",
  ...             "2015-05-07",
  ...             "2015-05-06",
  ...             "2015-05-05",
  ...             "2015-05-08",
  ...             "2015-05-07",
  ...             "2015-05-06",
  ...             "2015-05-05",
  ...         ],
  ...         "Data": [5, 8, 6, 1, 50, 100, 60, 120],
  ...     }
  ... )
  >>> df
           Date  Data
  0  2015-05-08     5
  1  2015-05-07     8
  2  2015-05-06     6
  3  2015-05-05     1
  4  2015-05-08    50
  5  2015-05-07   100
  6  2015-05-06    60
  7  2015-05-05   120
  >>> df.groupby("Date")["Data"].transform("sum")
  0     55
  1    108
  2     66
  3    121
  4     55
  5    108
  6     66
  7    121
  Name: Data, dtype: int64
  ```

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "c": [1, 1, 1, 2, 2, 2, 2],
  ...         "type": ["m", "n", "o", "m", "m", "n", "n"],
  ...     }
  ... )
  >>> df
     c type
  0  1    m
  1  1    n
  2  1    o
  3  2    m
  4  2    m
  5  2    n
  6  2    n
  >>> df["size"] = df.groupby("c")["type"].transform(len)
  >>> df
     c type size
  0  1    m    3
  1  1    n    3
  2  1    o    3
  3  2    m    4
  4  2    m    4
  5  2    n    4
  6  2    n    4
  ```
