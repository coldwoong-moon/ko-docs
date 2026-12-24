<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_dict.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.from_dict

**classmethod DataFrame.from_dict(*data*, *orient='columns'*, *dtype=None*, *columns=None*)**
  배열형 또는 딕셔너리의 딕셔너리로 DataFrame을 생성합니다.

  dtype을 지정할 수 있으며, 딕셔너리에서 열 또는 인덱스를 기준으로 DataFrame 객체를 만듭니다.

  **매개변수:**
    **data : dict**
      {field : array-like} 또는 {field : dict} 형태입니다.

      버전 3.1.0부터 폐지됨: `from_dict`에 딕셔너리가 아닌 값을 전달하는 것은 사용 중단되었습니다. 대신 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame") 생성자를 사용하세요.

    **orient : {‘columns’, ‘index’, ‘tight’}, default ‘columns’**
      데이터의 “방향”입니다. 전달한 딕셔너리의 키가 결과 DataFrame의 열이 되어야 하면 ‘columns’(기본값)를 전달합니다. 키가 행이 되어야 하면 ‘index’를 전달합니다. ‘tight’이면 [‘index’, ‘columns’, ‘data’, ‘index_names’, ‘column_names’] 키를 가진 딕셔너리로 가정합니다.

    **dtype : dtype, default None**
      DataFrame 생성 후 강제할 데이터 타입이며, 지정하지 않으면 추론합니다.

    **columns : list, default None**
      `orient='index'`일 때 사용할 열 레이블입니다. `orient='columns'` 또는 `orient='tight'`와 함께 사용하면 ValueError가 발생합니다.

  **반환값:**
    **DataFrame**

  더 보기

  **[`DataFrame.from_records`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_records.html)**
    구조화된 ndarray, 튜플이나 딕셔너리의 시퀀스, 또는 DataFrame에서 DataFrame을 만듭니다.

  **[`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")**
    생성자를 사용해 DataFrame 객체를 만듭니다.

  **[`DataFrame.to_dict`](pandas.DataFrame.to_dict.md#pandas.DataFrame.to_dict "pandas.DataFrame.to_dict")**
    DataFrame을 딕셔너리로 변환합니다.

  예제

  기본적으로 딕셔너리의 키가 DataFrame의 열이 됩니다.

  ```python
  >>> data = {"col_1": [3, 2, 1, 0], "col_2": ["a", "b", "c", "d"]}
  >>> pd.DataFrame.from_dict(data)
     col_1 col_2
  0      3     a
  1      2     b
  2      1     c
  3      0     d
  ```

  딕셔너리 키를 행으로 사용해 DataFrame을 만들려면 `orient='index'`를 지정합니다.

  ```python
  >>> data = {"row_1": [3, 2, 1, 0], "row_2": ["a", "b", "c", "d"]}
  >>> pd.DataFrame.from_dict(data, orient="index")
         0  1  2  3
  row_1  3  2  1  0
  row_2  a  b  c  d
  ```

  ‘index’ 방향을 사용할 때는 열 이름을 직접 지정할 수 있습니다.

  ```python
  >>> pd.DataFrame.from_dict(data, orient="index", columns=["A", "B", "C", "D"])
         A  B  C  D
  row_1  3  2  1  0
  row_2  a  b  c  d
  ```

  ‘tight’ 형식을 사용해 DataFrame을 만들려면 `orient='tight'`를 지정합니다.

  ```python
  >>> data = {
  ...     "index": [("a", "b"), ("a", "c")],
  ...     "columns": [("x", 1), ("y", 2)],
  ...     "data": [[1, 3], [2, 4]],
  ...     "index_names": ["n1", "n2"],
  ...     "column_names": ["z1", "z2"],
  ... }
  >>> pd.DataFrame.from_dict(data, orient="tight")
  z1     x  y
  z2     1  2
  n1 n2
  a  b   1  3
     c   2  4
  ```
