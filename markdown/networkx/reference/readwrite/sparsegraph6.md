<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/sparsegraph6.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# SparseGraph6

*graph6* 또는 *sparse6* 파일 형식의 그래프를 읽고 쓰는 함수입니다.

이 형식의 저자에 따르면 다음과 같습니다.

> *graph6*과 *sparse6*은 출력 가능한 ASCII 문자만 사용해 무향 그래프를 간결하게 저장하는 형식입니다. 이 형식의 파일은 텍스트 유형이며 그래프마다 한 줄이 있습니다.
>
> *graph6*은 작은 그래프나 큰 밀집 그래프에 적합합니다. *sparse6*은 큰 희소 그래프에서 공간 효율이 더 높습니다.
>
> —[graph6 and sparse6 homepage](http://users.cecs.anu.edu.au/~bdm/data/formats.html)

## Graph6

*graph6* 형식의 그래프를 읽고 쓰는 함수입니다.

*graph6* 파일 형식은 작은 그래프나 큰 밀집 그래프에 적합합니다. 큰 희소 그래프에는 *sparse6* 형식을 사용하세요.

자세한 정보는 [graph6](http://users.cecs.anu.edu.au/~bdm/data/formats.html) 홈페이지를 참고하세요.

|  |  |
| --- | --- |
| [`from_graph6_bytes`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graph6.from_graph6_bytes.html)(bytes_in) | 바이트에서 graph6 형식의 단순 무향 그래프를 읽습니다. |
| [`read_graph6`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graph6.read_graph6.html)(path) | path에서 graph6 형식의 단순 무향 그래프를 읽습니다. |
| [`to_graph6_bytes`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graph6.to_graph6_bytes.html)(G[, nodes, header]) | 단순 무향 그래프를 graph6 형식의 바이트로 변환합니다. |
| [`write_graph6`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graph6.write_graph6.html)(G, path[, nodes, header]) | 단순 무향 그래프를 graph6 형식으로 path에 씁니다. |

## Sparse6

*sparse6* 형식의 그래프를 읽고 쓰는 함수입니다.

*sparse6* 파일 형식은 큰 희소 그래프를 위한 공간 효율적인 형식입니다. 작은 그래프나 큰 밀집 그래프에는 *graph6* 파일 형식을 사용하세요.

자세한 정보는 [sparse6](https://users.cecs.anu.edu.au/~bdm/data/formats.html) 홈페이지를 참고하세요.

|  |  |
| --- | --- |
| [`from_sparse6_bytes`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.sparse6.from_sparse6_bytes.html)(string) | 문자열에서 sparse6 형식의 무향 그래프를 읽습니다. |
| [`read_sparse6`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.sparse6.read_sparse6.html)(path) | path에서 sparse6 형식의 무향 그래프를 읽습니다. |
| [`to_sparse6_bytes`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.sparse6.to_sparse6_bytes.html)(G[, nodes, header]) | 무향 그래프를 sparse6 형식의 바이트로 변환합니다. |
| [`write_sparse6`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.sparse6.write_sparse6.html)(G, path[, nodes, header]) | 그래프 G를 sparse6 형식으로 주어진 path에 씁니다. |
