<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/edgelist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 간선 리스트

NetworkX 그래프를 간선 리스트로 읽고 씁니다.

여러 줄 인접 리스트 형식은 문자열로 의미 있게 표현할 수 있는 노드가 있는 그래프에 유용합니다. 간선 리스트 형식에서는 간단한 간선 데이터를 저장할 수 있지만 노드 데이터나 그래프 데이터는 저장할 수 없습니다. 노드에 자기 루프 간선이 있지 않으면 고립 노드를 표현할 방법이 없습니다.

## 형식

이 함수로 세 가지 형식의 간선 리스트를 읽거나 쓸 수 있습니다.

데이터가 없는 노드 쌍:

```python
1 2
```

데이터로 쓰인 Python 딕셔너리:

```python
1 2 {'weight':7, 'color':'green'}
```

임의의 데이터:

```python
1 2 7 green
```

|  |  |
| --- | --- |
| [`read_edgelist`](generated/networkx.readwrite.edgelist.read_edgelist.md#networkx.readwrite.edgelist.read_edgelist "networkx.readwrite.edgelist.read_edgelist")(path[, comments, delimiter, ...]) | 간선의 리스트에서 그래프를 읽습니다. |
| [`write_edgelist`](generated/networkx.readwrite.edgelist.write_edgelist.md#networkx.readwrite.edgelist.write_edgelist "networkx.readwrite.edgelist.write_edgelist")(G, path[, comments, ...]) | 그래프를 간선의 리스트로 씁니다. |
| [`read_weighted_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.read_weighted_edgelist.html)(path[, comments, ...]) | 수치 가중치가 있는 간선의 리스트로 그래프를 읽습니다. |
| [`write_weighted_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.write_weighted_edgelist.html)(G, path[, comments, ...]) | 그래프 `G`를 수치 가중치가 있는 간선의 리스트로 씁니다. |
| [`generate_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.generate_edgelist.html)(G[, delimiter, data]) | `G`의 간선을 간선 리스트 형식으로 나타내는 줄을 생성합니다. |
| [`parse_edgelist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.edgelist.parse_edgelist.html)(lines[, comments, delimiter, ...]) | 그래프의 간선 리스트 표현의 줄을 파싱합니다. |
