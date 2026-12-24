<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_dict.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_dict

**DataFrame.to_dict(*orient='dict'*, *, *into=<class 'dict'>*, *index=True*)**
  DataFrame을 딕셔너리로 변환합니다.

  키-값 쌍의 타입은 매개변수로 사용자 지정할 수 있습니다(아래 참고).

  **매개변수:**
    **orient : str {‘dict’, ‘list’, ‘series’, ‘split’, ‘tight’, ‘records’, ‘index’}**
      딕셔너리 값의 타입을 결정합니다.

      - ‘dict’ (기본값) : {열 -> {인덱스 -> 값}} 꼴의 딕셔너리
      - ‘list’ : {열 -> [값]} 꼴의 딕셔너리
      - ‘series’ : {열 -> Series(값)} 꼴의 딕셔너리
      - ‘split’ : {‘index’ -> [index], ‘columns’ -> [columns], ‘data’ -> [values]} 형태의 dict
      - ‘tight’ : {‘index’ -> [인덱스], ‘columns’ -> [열], ‘data’ -> [값], ‘index_names’ -> [index.names], ‘column_names’ -> [column.names]} 꼴의 딕셔너리
      - ‘records’ : [{column -> value}, … , {column -> value}] 형태의 리스트
      - ‘index’ : {index -> {column -> value}} 형태의 dict

    **into : 클래스, default dict**
      반환 값의 모든 Mapping에 사용할 collections.abc.MutableMapping 서브클래스입니다. 실제 클래스나 원하는 매핑 타입의 빈 인스턴스를 지정할 수 있습니다. collections.defaultdict를 원하면 초기화해서 전달해야 합니다.

    **index : bool, default True**
      반환되는 딕셔너리에 index 항목(orient가 ‘tight’이면 index_names 항목도)을 포함할지 여부입니다. orient가 ‘split’ 또는 ‘tight’일 때만 `False`로 지정할 수 있습니다. orient가 ‘records’이면 이 매개변수는 효과가 없다는 점에 유의하세요(index 항목은 항상 포함되지 않습니다).

      버전 2.0.0에 추가.

  **반환값:**
    **dict, list or collections.abc.MutableMapping**
      DataFrame을 나타내는 collections.abc.MutableMapping 객체를 반환합니다. 결과 변환은 orient 매개변수에 따라 달라집니다.

  더 보기

  **[`DataFrame.from_dict`](pandas.DataFrame.from_dict.md#pandas.DataFrame.from_dict "pandas.DataFrame.from_dict")**
    딕셔너리에서 DataFrame을 만듭니다.

  **[`DataFrame.to_json`](pandas.DataFrame.to_json.md#pandas.DataFrame.to_json "pandas.DataFrame.to_json")**
    DataFrame을 JSON 형식으로 변환합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"col1": [1, 2], "col2": [0.5, 0.75]}, index=["row1", "row2"]
  ... )
  >>> df
        col1  col2
  row1     1  0.50
  row2     2  0.75
  >>> df.to_dict()
  {'col1': {'row1': 1, 'row2': 2}, 'col2': {'row1': 0.5, 'row2': 0.75}}
  ```

  반환 방향(orientation)을 지정할 수 있습니다.

  ```python
  >>> df.to_dict("series")
  {'col1': row1    1
           row2    2
  Name: col1, dtype: int64,
  'col2': row1    0.50
          row2    0.75
  Name: col2, dtype: float64}
  ```

  ```python
  >>> df.to_dict("split")
  {'index': ['row1', 'row2'], 'columns': ['col1', 'col2'],
   'data': [[1, 0.5], [2, 0.75]]}
  ```

  ```python
  >>> df.to_dict("records")
  [{'col1': 1, 'col2': 0.5}, {'col1': 2, 'col2': 0.75}]
  ```

  ```python
  >>> df.to_dict("index")
  {'row1': {'col1': 1, 'col2': 0.5}, 'row2': {'col1': 2, 'col2': 0.75}}
  ```

  ```python
  >>> df.to_dict("tight")
  {'index': ['row1', 'row2'], 'columns': ['col1', 'col2'],
   'data': [[1, 0.5], [2, 0.75]], 'index_names': [None], 'column_names': [None]}
  ```

  매핑 타입도 지정할 수 있습니다.

  ```python
  >>> from collections import OrderedDict, defaultdict
  >>> df.to_dict(into=OrderedDict)
  OrderedDict({'col1': OrderedDict({'row1': 1, 'row2': 2}),
               'col2': OrderedDict({'row1': 0.5, 'row2': 0.75})})
  ```

  defaultdict를 원하면 초기화해야 합니다.

  ```python
  >>> dd = defaultdict(list)
  >>> df.to_dict("records", into=dd)
  [defaultdict(<class 'list'>, {'col1': 1, 'col2': 0.5}),
   defaultdict(<class 'list'>, {'col1': 2, 'col2': 0.75})]
  ```
