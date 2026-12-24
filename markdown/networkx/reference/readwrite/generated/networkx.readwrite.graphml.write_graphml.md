<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graphml.write_graphml.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# write_graphml

**write_graphml(*G*, *path*, *encoding='utf-8'*, *prettyprint=True*, *infer_numeric_types=False*, *named_key_ids=False*, *edge_id_from_attribute=None*)**
  G를 GraphML XML 형식으로 path에 씁니다.

  이 함수는 LXML 프레임워크를 사용하며, xml 라이브러리를 사용하는 버전보다 빠를 것입니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **path : file or string**
      쓸 파일 또는 파일 이름입니다. 이름이 .gz 또는 .bz2로 끝나는 파일은 압축됩니다.

    **encoding : string (optional)**
      텍스트 데이터의 인코딩입니다.

    **prettyprint : bool (optional)**
      True이면 출력 XML에 줄바꿈과 들여쓰기를 사용합니다.

    **infer_numeric_types : boolean**
      숫자 형을 일반화할지 결정합니다. 예를 들어 간선에 int와 float ‘weight’ 속성이 모두 있으면 GraphML에서는 둘 다 float인 것으로 추론합니다.

    **named_key_ids : bool (optional)**
      True이면 key 요소의 id 속성 값으로 attr.name을 사용합니다.

    **edge_id_from_attribute : dict key (optional)**
      제공하면 이 매개변수를 키로 하는 간선 데이터 속성을 조회해 graphml 간선 id를 설정합니다. [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이거나 키가 간선 데이터에 없으면, `G`가 MultiGraph일 때는 간선 키로 간선 id를 설정하고 그 외에는 간선 id를 설정하지 않은 채로 둡니다.

  참고 사항

  이 구현은 혼합 그래프(유향 간선과 무향 간선이 함께 있는 그래프), 하이퍼 간선, 중첩 그래프, 포트를 지원하지 않습니다.

  예제

  ```python
  >>> from pathlib import Path
  >>> import tempfile
  >>> tmp_path = Path(tempfile.gettempdir())
  ```

  그래프 데이터를 graphml 형식으로 디스크에 씁니다.

  ```python
  >>> G = nx.path_graph(4)
  >>> fpath = tmp_path / "fourpath.graphml"
  >>> nx.write_graphml(G, fpath)
  ```

  헤더/메타데이터인 처음 두 줄을 제외하고 graphml 데이터를 봅니다.

  ```python
  >>> with open(fpath) as fh:
  ...     lines_from_file = fh.readlines()
  >>> print("".join(lines_from_file[2:]))
  <node id="1"/>
  <node id="2"/>
  <node id="3"/>
  <edge source="0" target="1"/>
  <edge source="1" target="2"/>
  <edge source="2" target="3"/>
  </graph></graphml>
  ```
