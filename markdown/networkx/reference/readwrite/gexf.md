<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/gexf.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# GEXF

GEXF 형식의 그래프를 읽고 씁니다.

경고

이 파서는 Python에 있는 표준 xml 라이브러리를 사용하며, 이 라이브러리는 안전하지 않습니다. 추가 정보는 [`xml`](../../../python/library/xml.md#module-xml "(in Python v3.15)")을 참고하세요. 신뢰하는 GEFX 파일만 파싱하세요.

GEXF(Graph Exchange XML Format)는 복잡한 네트워크 구조와 그에 연관된 데이터 및 동역학을 기술하는 언어입니다.

이 구현은 혼합 그래프(유향 간선과 무향 간선이 함께 있는 그래프)를 지원하지 않습니다.

## 형식

GEXF는 XML 형식입니다. 명세는 <http://gexf.net/schema.html> 을, 예제는 <http://gexf.net/basic.html> 을 참고하세요.

|  |  |
| --- | --- |
| [`read_gexf`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gexf.read_gexf.html)(path[, node_type, relabel, version]) | path에서 GEXF 형식의 그래프를 읽습니다. |
| [`write_gexf`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gexf.write_gexf.html)(G, path[, encoding, prettyprint, ...]) | G를 GEXF 형식으로 path에 씁니다. |
| [`generate_gexf`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gexf.generate_gexf.html)(G[, encoding, prettyprint, ...]) | G를 GEXF 형식으로 표현한 줄을 생성합니다. |
| [`relabel_gexf_graph`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gexf.relabel_gexf_graph.html)(G) | 노드 레이블에 "label" 노드 키워드를 사용해 그래프의 레이블을 다시 붙입니다. |
