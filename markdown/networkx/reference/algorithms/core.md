<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/core.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 코어

그래프의 k-코어를 찾습니다.

k-코어는 차수가 k보다 작은 노드를 재귀적으로 가지치기하여 찾습니다.

자세한 내용은 다음 참고 문헌을 보세요.

An O(m) Algorithm for Cores Decomposition of Networks
Vladimir Batagelj and Matjaz Zaversnik, 2003.
<https://arxiv.org/abs/cs.DS/0310049>

Generalized Cores
Vladimir Batagelj and Matjaz Zaversnik, 2002.
<https://arxiv.org/pdf/cs/0202039>

유향 그래프에서 더 일반적인 개념은 (진입, 진출) 차수에 대한 (k, l) 제한을 살펴보는 D-코어입니다. (k, k) D-코어가 k-코어입니다.

D-cores: Measuring Collaboration of Directed Graphs Based on Degeneracy
Christos Giatsidis, Dimitrios M. Thilikos, Michalis Vazirgiannis, ICDM 2011.
<http://www.graphdegeneracy.org/dcores_ICDM_2011.pdf>

Multi-scale structure and topological anomaly detection via a new network statistic: The onion decomposition
L. Hébert-Dufresne, J. A. Grochow, and A. Allard
Scientific Reports 6, 31708 (2016)
<http://doi.org/10.1038/srep31708>

|  |  |
| --- | --- |
| [`core_number`](generated/networkx.algorithms.core.core_number.md#networkx.algorithms.core.core_number "networkx.algorithms.core.core_number")(G) | 각 노드의 코어 번호를 반환합니다. |
| [`k_core`](generated/networkx.algorithms.core.k_core.md#networkx.algorithms.core.k_core "networkx.algorithms.core.k_core")(G[, k, core_number]) | G의 k-코어를 반환합니다. |
| [`k_shell`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.k_shell.html)(G[, k, core_number]) | G의 k-셸을 반환합니다. |
| [`k_crust`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.k_crust.html)(G[, k, core_number]) | G의 k-크러스트를 반환합니다. |
| [`k_corona`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.k_corona.html)(G, k[, core_number]) | G의 k-코로나를 반환합니다. |
| [`k_truss`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.k_truss.html)(G, k) | `G`의 k-트러스를 반환합니다. |
| [`onion_layers`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.onion_layers.html)(G) | 그래프의 양파 분해에서 각 정점의 층을 반환합니다. |
