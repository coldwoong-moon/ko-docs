<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/adjlist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 인접 리스트

NetworkX 그래프를 인접 리스트로 읽고 씁니다.

인접 리스트 형식은 노드나 간선에 연관된 데이터가 없는 그래프와, 문자열로 의미 있게 표현할 수 있는 노드에 유용합니다.

## 형식

인접 리스트 형식은 노드 레이블이 있는 줄로 구성됩니다. 줄의 첫 번째 레이블은 소스 노드입니다. 줄의 나머지 레이블은 타깃 노드로 간주하며, 소스 노드와 타깃 노드 사이의 간선과 함께 그래프에 추가합니다.

간선이 a-b, a-c, d-e인 그래프는 다음 인접 리스트로 표현할 수 있습니다(줄에서 # 뒤의 모든 내용은 주석입니다):

```python
a b c # source target target
d e
```

|  |  |
| --- | --- |
| [`read_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.adjlist.read_adjlist.html)(path[, comments, delimiter, ...]) | path에서 인접 리스트 형식의 그래프를 읽습니다. |
| [`write_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.adjlist.write_adjlist.html)(G, path[, comments, ...]) | 그래프 G를 한 줄 인접 리스트 형식으로 path에 씁니다. |
| [`parse_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.adjlist.parse_adjlist.html)(lines[, comments, delimiter, ...]) | 그래프의 인접 리스트 표현의 줄을 파싱합니다. |
| [`generate_adjlist`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.adjlist.generate_adjlist.html)(G[, delimiter]) | 그래프를 인접 리스트 형식으로 나타내는 줄을 생성합니다. |
