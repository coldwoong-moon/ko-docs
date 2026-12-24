<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_spectral_grid.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스펙트럼 임베딩

스펙트럼 레이아웃은 그래프 라플라시안 \(L = D - A\)의 고유벡터에 기반해 그래프의 노드를 배치합니다. 여기서 \(A\)는 그래프의 인접 행렬이고 \(D\)는 그래프의 차수 행렬입니다. 기본적으로 스펙트럼 레이아웃은 그래프를 2차원에 임베딩합니다([`draw_spectral()`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_spectral.html)이나 [`spectral_layout()`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.spectral_layout.html)의 `dim` 인수를 사용해 다른 차원에 그래프를 임베딩할 수 있습니다).

그래프의 간선이 양 끝 노드 사이의 유사도를 나타낼 때, 스펙트럼 임베딩은 매우 비슷한 노드를 덜 비슷한 노드보다 서로 더 가까이 배치합니다.

이는 격자 그래프를 스펙트럼 임베딩할 때 특히 두드러집니다. 전체 격자 그래프에서는 그래프 중앙의 노드가 주변부의 노드보다 더 멀리 떨어집니다. 내부 노드를 제거할수록 이 효과가 커집니다.

![plot spectral grid](../../../../networkx/_images/sphx_glr_plot_spectral_grid_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

options = {"node_color": "C0", "node_size": 100}

G = nx.grid_2d_graph(6, 6)
plt.subplot(332)
nx.draw_spectral(G, **options)

G.remove_edge((2, 2), (2, 3))
plt.subplot(334)
nx.draw_spectral(G, **options)

G.remove_edge((3, 2), (3, 3))
plt.subplot(335)
nx.draw_spectral(G, **options)

G.remove_edge((2, 2), (3, 2))
plt.subplot(336)
nx.draw_spectral(G, **options)

G.remove_edge((2, 3), (3, 3))
plt.subplot(337)
nx.draw_spectral(G, **options)

G.remove_edge((1, 2), (1, 3))
plt.subplot(338)
nx.draw_spectral(G, **options)

G.remove_edge((4, 2), (4, 3))
plt.subplot(339)
nx.draw_spectral(G, **options)

plt.show()
```
