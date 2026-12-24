<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/node_classification.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 노드 분류

이 모듈은 노드 분류 문제를 위한 함수를 제공합니다.

이 모듈의 함수는 최상위 `networkx` 네임스페이스로 임포트되지 않습니다. [`networkx.algorithms.node_classification`](#module-networkx.algorithms.node_classification "networkx.algorithms.node_classification") 모듈을 임포트한 다음, 함수를 `node_classification`의 어트리뷰트로 접근해 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```python
>>> from networkx.algorithms import node_classification
>>> G = nx.path_graph(4)
>>> G.edges()
EdgeView([(0, 1), (1, 2), (2, 3)])
>>> G.nodes[0]["label"] = "A"
>>> G.nodes[3]["label"] = "B"
>>> node_classification.harmonic_function(G)
['A', 'A', 'B', 'B']
```

## 참고 문헌

Zhu, X., Ghahramani, Z., & Lafferty, J. (2003, August).
Semi-supervised learning using gaussian fields and harmonic functions.
In ICML (Vol. 3, pp. 912-919).

|  |  |
| --- | --- |
| [`harmonic_function`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.node_classification.harmonic_function.html)(G[, max_iter, label_name]) | 조화 함수를 사용한 노드 분류입니다. |
| [`local_and_global_consistency`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.node_classification.local_and_global_consistency.html)(G[, alpha, ...]) | 지역 및 전역 일관성(Local and Global Consistency)을 사용한 노드 분류입니다. |
