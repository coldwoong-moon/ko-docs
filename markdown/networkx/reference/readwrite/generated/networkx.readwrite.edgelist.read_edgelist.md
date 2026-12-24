<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.read_edgelist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# read_edgelist

**read_edgelist(*path*, *comments='#'*, *delimiter=None*, *create_using=None*, *nodetype=None*, *data=True*, *edgetype=None*, *encoding='utf-8'*)**
  간선의 리스트에서 그래프를 읽습니다.

  **매개변수:**
    **path : file or string**
      읽을 파일 또는 파일 이름입니다. 파일을 제공하는 경우 ‘rb’ 모드로 열려 있어야 합니다. 이름이 .gz 또는 .bz2로 끝나는 파일은 압축이 해제됩니다.

    **comments : string, optional**
      주석의 시작을 나타내는 데 사용하는 문자입니다. 어떤 문자도 주석으로 취급하지 않도록 지정하려면 `comments=None`을 사용하세요.

    **delimiter : string, optional**
      값을 구분하는 데 사용하는 문자열입니다. 기본값은 공백입니다.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

    **nodetype : int, float, str, Python 형, optional**
      노드 데이터를 문자열에서 지정한 형으로 변환합니다.

    **data : bool or list of (label,type) tuples**
      간선 데이터의 딕셔너리 키 이름과 형을 지정하는 튜플입니다.

    **edgetype : int, float, str, Python 형, optional 더 이상 사용되지 않음**
      간선 데이터를 문자열에서 지정한 형으로 변환하고 ‘weight’로 사용합니다.

    **encoding: string, optional**
      파일을 읽을 때 사용할 인코딩을 지정합니다.

  **반환값:**
    **G : graph**
      networkx Graph 또는 create_using으로 지정한 다른 형입니다.

  더 보기

  **[`parse_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.parse_edgelist.html)**

  **[`write_edgelist`](networkx.readwrite.edgelist.write_edgelist.md#networkx.readwrite.edgelist.write_edgelist "networkx.readwrite.edgelist.write_edgelist")**

  참고 사항

  노드는 해시 가능해야 하므로 nodetype 함수는 해시 가능한 형(예: int, float, str, frozenset 또는 이들의 튜플 등)을 반환해야 합니다.

  예제

  ```python
  >>> from pathlib import Path
  >>> import tempfile
  >>> tmp_path = Path(tempfile.gettempdir())
  ```

  ```python
  >>> fpath = tmp_path / "P4.edgelist"
  >>> nx.write_edgelist(nx.path_graph(4), fpath)
  >>> G = nx.read_edgelist(fpath)
  >>> G.edges
  EdgeView([('0', '1'), ('1', '2'), ('2', '3')])
  ```

  파일에서 읽은 노드는 기본적으로 문자열로 해석됩니다. `nodetype` 매개변수를 사용해 노드를 다른 형으로 변환할 수 있습니다.

  ```python
  >>> G = nx.read_edgelist(fpath, nodetype=int)
  >>> G.edges
  EdgeView([(0, 1), (1, 2), (2, 3)])
  ```

  선택적 매개변수 `create_using`은 생성할 NetworkX 그래프의 유형을 나타냅니다. 기본적으로 무향 그래프인 `nx.Graph`를 반환합니다. 데이터를 유향 그래프로 읽으려면 다음을 사용하세요.

  ```python
  >>> G = nx.read_edgelist(fpath, create_using=nx.DiGraph)
  >>> G.is_directed()
  True
  ```

  기본적으로 간선 데이터는 속성 이름을 키로 하는 직렬화된 딕셔너리 형태로 저장되어 있다고 가정합니다.

  ```python
  >>> fpath = tmp_path / "test.text"
  >>> with open(fpath, "w") as fh:  # Create a file with data in default format
  ...     _ = fh.write("1 2 {'weight': 3}")
  ```

  ```python
  >>> G = nx.read_edgelist(fpath, nodetype=int)
  >>> G.edges(data=True)
  EdgeDataView([(1, 2, {'weight': 3})])
  ```

  또는 `data`로 속성 이름과 데이터 타입을 전달하면 키 없이 평평한 리스트로 저장된 간선 데이터를 파싱할 수 있습니다.

  ```python
  >>> textline = "1 2 red 10"
  >>> fpath = tmp_path / "test.textline"
  >>> with open(fpath, "w") as fh:  # Create a file with flattened edge data
  ...     _ = fh.write(textline)
  ```

  ```python
  >>> G = nx.read_edgelist(
  ...     fpath, nodetype=int, data=[("color", str), ("weight", float)]
  ... )
  >>> G.edges(data=True)
  EdgeDataView([(1, 2, {'color': 'red', 'weight': 10.0})])
  ```

  형식에 대한 더 많은 예제는 [`parse_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.parse_edgelist.html)를 참고하세요.
