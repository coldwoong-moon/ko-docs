<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_pandas_edgelist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# to_pandas_edgelist

**to_pandas_edgelist(*G*, *source='source'*, *target='target'*, *nodelist=None*, *dtype=None*, *edge_key=None*)**
  그래프의 간선 리스트를 Pandas DataFrame으로 반환합니다.

  **매개변수:**
    **G : graph**
      Pandas DataFrame을 만드는 데 사용할 NetworkX 그래프입니다.

    **source : str or int, optional**
      출발 노드(유향 그래프의 경우)를 담은 유효한 열 이름(문자열 또는 정수)입니다.

    **target : str or int, optional**
      도착 노드(유향 그래프의 경우)를 담은 유효한 열 이름(문자열 또는 정수)입니다.

    **nodelist : list, optional**
      nodelist에 지정된 노드만 사용합니다.

    **dtype : dtype, default None**
      DataFrame을 만드는 데 사용합니다. 강제로 적용할 데이터 타입입니다. 하나의 dtype만 허용됩니다. None이면 추론합니다.

    **edge_key : str or int or None, optional (default=None)**
      (다중 그래프의 경우) 간선 키에 사용할 유효한 열 이름(문자열 또는 정수)입니다. None이면 간선 키를 DataFrame에 저장하지 않습니다.

  **반환값:**
    **df : Pandas DataFrame**
      Graph edge list

  예제

  ```python
  >>> G = nx.Graph(
  ...     [
  ...         ("A", "B", {"cost": 1, "weight": 7}),
  ...         ("C", "E", {"cost": 9, "weight": 10}),
  ...     ]
  ... )
  >>> df = nx.to_pandas_edgelist(G, nodelist=["A", "C"])
  >>> df[["source", "target", "cost", "weight"]]
    source target  cost  weight
  0      A      B     1       7
  1      C      E     9      10
  ```

  ```python
  >>> G = nx.MultiGraph([("A", "B", {"cost": 1}), ("A", "B", {"cost": 9})])
  >>> df = nx.to_pandas_edgelist(G, nodelist=["A", "C"], edge_key="ekey")
  >>> df[["source", "target", "cost", "ekey"]]
    source target  cost  ekey
  0      A      B     1     0
  1      A      B     9     1
  ```
