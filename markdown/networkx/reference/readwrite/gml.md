<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/gml.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# GML

GML 형식의 그래프를 읽습니다.

“GML(Graph Modelling Language)은 그래프를 위한 이식 가능한 파일 형식으로 우리가 제안하는 것입니다. GML의 핵심 특징은 이식성, 간단한 문법, 확장성, 유연성입니다. GML 파일은 계층적인 키-값 리스트로 구성됩니다. 그래프에는 임의의 자료 구조로 주석을 달 수 있습니다. 공통 파일 형식에 대한 아이디어는 GD’95에서 탄생했으며, 이 제안은 많은 논의의 결과입니다. GML은 Graphlet 그래프 편집기 시스템의 표준 파일 형식입니다. 그래프를 그리는 다른 여러 시스템에서도 받아들여 맞게 고쳐 사용하고 있습니다.”

GML 파일은 7비트 ASCII 인코딩으로 저장되며, 확장 ASCII 문자(iso8859-1)는 HTML 문자 엔티티로 나타납니다. 내보낸 데이터가 다른 언어, 심지어 다른 Python 버전과 어떻게 상호 작용해야 하는지 생각해 보아야 합니다. gml에서 다시 가져오는 것도 고려해야 합니다.

`stringizer`/`destringizer`를 지정하지 않아도 이 코드는 GML 명세가 요구하는 대로 [`int`](../../../python/builtins/functions.md#int "(in Python v3.15)")/[`float`](../../../python/builtins/functions.md#float "(in Python v3.15)")/[`str`](../../../python/builtins/stdtypes.md#str "(in Python v3.15)")/[`dict`](../../../python/builtins/stdtypes.md#dict "(in Python v3.15)")/[`list`](../../../python/builtins/stdtypes.md#list "(in Python v3.15)") 데이터를 쓸 수 있습니다. 다른 데이터 타입을 쓰거나 [`str`](../../../python/builtins/stdtypes.md#str "(in Python v3.15)") 이외의 데이터를 읽으려면 `stringizer`/`destringizer`를 명시적으로 제공해야 합니다.

GML 파일 형식에 대한 추가 문서는 [GML 웹사이트](https://web.archive.org/web/20190207140002/http://www.fim.uni-passau.de/index.php?id=17297&L=1)를 참고하세요.

GML 형식의 예제 그래프 몇 가지는 Mark Newman의 [네트워크 데이터 페이지](http://www-personal.umich.edu/~mejn/netdata/)에서 찾을 수 있습니다.

|  |  |
| --- | --- |
| [`read_gml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.read_gml.html)(path[, label, destringizer]) | `path`에서 GML 형식의 그래프를 읽습니다. |
| [`write_gml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.write_gml.html)(G, path[, stringizer]) | 그래프 `G`를 GML 형식으로 파일 또는 파일 핸들 `path`에 씁니다. |
| [`parse_gml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.parse_gml.html)(lines[, label, destringizer]) | 문자열 또는 이터러블에서 GML 그래프를 파싱합니다. |
| [`generate_gml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.generate_gml.html)(G[, stringizer]) | 그래프 `G`의 단일 항목을 GML 형식으로 생성합니다. |
| [`literal_destringizer`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.literal_destringizer.html)(rep) | Python 리터럴을 그것이 나타내는 값으로 변환합니다. |
| [`literal_stringizer`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.literal_stringizer.html)(value) | `value`를 GML 표현의 Python 리터럴로 변환합니다. |
