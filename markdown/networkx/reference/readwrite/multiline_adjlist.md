<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/multiline_adjlist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 여러 줄 인접 리스트

NetworkX 그래프를 여러 줄 인접 리스트로 읽고 씁니다.

여러 줄 인접 리스트 형식은 문자열로 의미 있게 표현할 수 있는 노드가 있는 그래프에 유용합니다. 이 형식에서는 간단한 간선 데이터를 저장할 수 있지만 노드 데이터나 그래프 데이터는 저장할 수 없습니다.

## 형식

줄의 첫 번째 레이블은 소스 노드 레이블이며 그 뒤에 노드 차수 d가 옵니다. 다음 d개 줄은 타깃 노드 레이블과 선택적 간선 데이터입니다. 이 패턴이 그래프의 모든 노드에 대해 반복됩니다.

간선이 a-b, a-c, d-e인 그래프는 다음 인접 리스트로 표현할 수 있습니다(줄에서 # 뒤의 모든 내용은 주석입니다):

```python
# example.multiline-adjlist
a 2
b
c
d 1
e
```

|  |  |
| --- | --- |
| [`read_multiline_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.multiline_adjlist.read_multiline_adjlist.html)(path[, comments, ...]) | path에서 여러 줄 인접 리스트 형식의 그래프를 읽습니다. |
| [`write_multiline_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.multiline_adjlist.write_multiline_adjlist.html)(G, path[, ...]) | 그래프 G를 여러 줄 인접 리스트 형식으로 path에 씁니다. |
| [`parse_multiline_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.multiline_adjlist.parse_multiline_adjlist.html)(lines[, comments, ...]) | 그래프의 여러 줄 인접 리스트 표현의 줄을 파싱합니다. |
| [`generate_multiline_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.multiline_adjlist.generate_multiline_adjlist.html)(G[, delimiter]) | 그래프 `G`를 여러 줄 인접 리스트 형식으로 나타내는 줄을 생성합니다. |
