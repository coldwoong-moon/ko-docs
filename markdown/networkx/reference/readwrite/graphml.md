<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/graphml.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# GraphML

GraphML 형식의 그래프를 읽고 씁니다.

경고

이 파서는 Python에 있는 표준 xml 라이브러리를 사용하며, 이 라이브러리는 안전하지 않습니다. 추가 정보는 [`xml`](../../../python/library/xml.md#module-xml "(in Python v3.15)")을 참고하세요. 신뢰하는 GraphML 파일만 파싱하세요.

이 구현은 혼합 그래프(유향 간선과 무향 간선이 함께 있는 그래프), 하이퍼간선, 중첩 그래프, 포트를 지원하지 않습니다.

“GraphML은 그래프를 위한 포괄적이고 사용하기 쉬운 파일 형식입니다. 그래프의 구조적 특성을 기술하는 언어 핵심부와, 응용별 데이터를 추가하는 유연한 확장 메커니즘으로 구성됩니다. 주요 기능에는 다음에 대한 지원이 포함됩니다.

> - 유향, 무향, 혼합 그래프,
> - 하이퍼그래프,
> - 계층적 그래프,
> - 그래픽 표현,
> - 외부 데이터에 대한 참조,
> - 응용별 속성 데이터,
> - 가벼운 파서.

그래프를 위한 다른 많은 파일 형식과 달리 GraphML은 자체 문법을 사용하지 않습니다. 대신 XML에 기반하므로, 그래프를 생성하고 보관하고 처리하는 모든 종류의 서비스를 위한 공통분모로 이상적입니다.”

<http://graphml.graphdrawing.org/>

## 형식

GraphML은 XML 형식입니다. 명세는 <http://graphml.graphdrawing.org/specification.html> 을, 예제는 <http://graphml.graphdrawing.org/primer/graphml-primer.html> 을 참고하세요.

|  |  |
| --- | --- |
| [`read_graphml`](generated/networkx.readwrite.graphml.read_graphml.md#networkx.readwrite.graphml.read_graphml "networkx.readwrite.graphml.read_graphml")(path[, node_type, ...]) | path에서 GraphML 형식의 그래프를 읽습니다. |
| [`write_graphml`](generated/networkx.readwrite.graphml.write_graphml.md#networkx.readwrite.graphml.write_graphml "networkx.readwrite.graphml.write_graphml")(G, path[, encoding, ...]) | G를 GraphML XML 형식으로 path에 씁니다. |
| [`generate_graphml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graphml.generate_graphml.html)(G[, encoding, prettyprint, ...]) | G의 GraphML 줄을 생성합니다. |
| [`parse_graphml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graphml.parse_graphml.html)(graphml_string[, node_type, ...]) | 문자열에서 GraphML 형식의 그래프를 읽습니다. |
