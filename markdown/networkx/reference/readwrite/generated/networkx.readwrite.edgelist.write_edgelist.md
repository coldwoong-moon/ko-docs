<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.write_edgelist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# write_edgelist

**write_edgelist(*G*, *path*, *comments='#'*, *delimiter=' '*, *data=True*, *encoding='utf-8'*)**
  그래프를 간선의 리스트로 씁니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **path : file or string**
      쓸 파일 또는 파일 이름입니다. 파일을 제공하는 경우 ‘wb’ 모드로 열려 있어야 합니다. 이름이 .gz 또는 .bz2로 끝나는 파일은 압축됩니다.

    **comments : string, optional**
      주석의 시작을 나타내는 데 사용하는 문자입니다.

    **delimiter : string, optional**
      값을 구분하는 데 사용하는 문자열입니다. 기본값은 공백입니다.

    **data : bool or list, optional**
      False이면 간선 데이터를 쓰지 않습니다. True이면 간선 데이터 딕셔너리의 문자열 표현을 씁니다. 리스트(또는 다른 이터러블)를 제공하면 그 리스트에 지정된 키를 씁니다.

    **encoding: string, optional**
      파일을 쓸 때 사용할 인코딩을 지정합니다.

  더 보기

  **[`read_edgelist`](networkx.readwrite.edgelist.read_edgelist.md#networkx.readwrite.edgelist.read_edgelist "networkx.readwrite.edgelist.read_edgelist")**

  **[`write_weighted_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.write_weighted_edgelist.html)**

  예제

  ```python
  >>> from pathlib import Path
  >>> import tempfile, gzip
  >>> tmp_path = Path(tempfile.gettempdir())
  ```

  ```python
  >>> G = nx.path_graph(4)
  ```

  간선 목록을 파일에 씁니다.

  ```python
  >>> fpath = tmp_path / "test.edgelist"
  >>> nx.write_edgelist(G, fpath)
  >>> with open(fpath) as fh:
  ...     print(fh.read())
  0 1 {}
  1 2 {}
  2 3 {}
  ```

  이름이 “.gz” 또는 “.bz2”로 끝나는 파일은 자동으로 압축됩니다.

  ```python
  >>> fpath = tmp_path / "test_edgelist.gz"
  >>> nx.write_edgelist(G, fpath)
  >>> with gzip.open(fpath) as fh:
  ...     print(fh.read().decode())
  0 1 {}
  1 2 {}
  2 3 {}
  ```

  `data` 매개변수는 간선 속성 데이터를 포함할지 여부를 전환하는 데 사용합니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_edge(1, 2, weight=7, color="red")
  ```

  ```python
  >>> fpath = tmp_path / "test.edgelist"
  >>> nx.write_edgelist(G, fpath, data=False)
  >>> with open(fpath) as fh:
  ...     print(fh.read())
  1 2
  ```

  또는 포함할 간선 속성 데이터를 지정할 수 있습니다.

  ```python
  >>> nx.write_edgelist(G, fpath, data=["color"])
  >>> with open(fpath) as fh:
  ...     print(fh.read())
  1 2 red
  ```

  ```python
  >>> nx.write_edgelist(G, fpath, data=["color", "weight"])
  >>> with open(fpath) as fh:
  ...     print(fh.read())
  1 2 red 7
  ```
