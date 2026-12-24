<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/pajek.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Pajek

Pajek 형식의 그래프를 읽습니다.

이 구현은 자기 루프와 평행 간선이 있는 그래프를 포함해 유향 그래프와 무향 그래프를 처리합니다.

## 형식

형식에 대한 정보는 <http://vlado.fmf.uni-lj.si/pub/networks/pajek/doc/draweps.htm> 을 참고하세요.

|  |  |
| --- | --- |
| [`read_pajek`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.pajek.read_pajek.html)(path[, encoding]) | path에서 Pajek 형식의 그래프를 읽습니다. |
| [`write_pajek`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.pajek.write_pajek.html)(G, path[, encoding]) | 그래프를 Pajek 형식으로 path에 씁니다. |
| [`parse_pajek`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.pajek.parse_pajek.html)(lines) | 문자열 또는 이터러블에서 Pajek 형식의 그래프를 파싱합니다. |
| [`generate_pajek`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.pajek.generate_pajek.html)(G) | Pajek 그래프 형식의 줄을 생성합니다. |
