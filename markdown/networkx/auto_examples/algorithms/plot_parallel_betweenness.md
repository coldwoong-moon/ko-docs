<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_parallel_betweenness.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 병렬 매개 중심성

Python 표준 라이브러리의 multiprocessing 모듈을 사용해 매개 중심성을 병렬로 구현하는 예제입니다.

매개 중심성 함수는 노드 묶음을 받아, 전체 네트워크의 매개 중심성에 대한 그 노드들의 기여를 계산합니다. 여기서는 네트워크를 노드의 청크로 나누고, 전체 네트워크의 매개 중심성에 대한 각 청크의 기여를 계산합니다.

참고: 아래 예제 출력에서는 병렬이 아닌 구현이 더 빠르게 나타날 수 있습니다. 이는 우리 CI/CD 파이프라인의 한계입니다.

환경에 따라 속도 향상을 볼 수 있을 것입니다.

![plot parallel betweenness](../../../../networkx/_images/sphx_glr_plot_parallel_betweenness_001.png.webp)

```text
Computing betweenness centrality for:
Graph with 1000 nodes and 2991 edges
        Parallel version
                Time: 2.3901 seconds
                Betweenness centrality for node 0: 0.11438
        Non-Parallel version
                Time: 2.5379 seconds
                Betweenness centrality for node 0: 0.11438
```

```Python
from multiprocessing import Pool
import time
import itertools

import matplotlib.pyplot as plt
import networkx as nx

def chunks(l, n):
    """Divide a list of nodes `l` in `n` chunks"""
    l_c = iter(l)
    while 1:
        x = tuple(itertools.islice(l_c, n))
        if not x:
            return
        yield x

def betweenness_centrality_parallel(G, processes=None):
    """Parallel betweenness centrality  function"""
    p = Pool(processes=processes)
    node_divisor = len(p._pool) * 4
    node_chunks = list(chunks(G.nodes(), G.order() // node_divisor))
    num_chunks = len(node_chunks)
    bt_sc = p.starmap(
        nx.betweenness_centrality_subset,
        zip(
            [G] * num_chunks,
            node_chunks,
            [list(G)] * num_chunks,
            [True] * num_chunks,
            [None] * num_chunks,
        ),
    )

    # Reduce the partial solutions
    bt_c = bt_sc[0]
    for bt in bt_sc[1:]:
        for n in bt:
            bt_c[n] += bt[n]
    return bt_c

G = nx.barabasi_albert_graph(1000, 3)
print("Computing betweenness centrality for:")
print(G)
print("\tParallel version")
start = time.time()
bt = betweenness_centrality_parallel(G, processes=2)
print(f"\t\tTime: {(time.time() - start):.4F} seconds")
print(f"\t\tBetweenness centrality for node 0: {bt[0]:.5f}")
print("\tNon-Parallel version")
start = time.time()
bt = nx.betweenness_centrality(G)
print(f"\t\tTime: {(time.time() - start):.4F} seconds")
print(f"\t\tBetweenness centrality for node 0: {bt[0]:.5f}")

nx.draw(G, node_size=100)
plt.show()
```
