<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_image_segmentation_spectral_graph_partition.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스펙트럼 그래프 분할을 통한 이미지 분할

RGB 이미지에서 `k-neighbors`로 얻은 무향 그래프를 스펙트럼 군집화를 사용해 두 개의 부분 그래프로 분할하는 예제입니다. RGB 3D 공간에 원래 레이블이 붙은 데이터 점을 그린 3D 플롯과, 스펙트럼 군집화를 통한 그래프 분할로 수행한 이분할 표시를 비교해 보여 줍니다. 모든 3D 플롯은 3D 스펙트럼 레이아웃을 사용합니다.

이 시각화로 3D 애니메이션을 만드는 방법은 [3D 그리기](../3d_drawing/index.md#sphx-glr-auto-examples-3d-drawing)을 참고하세요.

```Python
import numpy as np
import networkx as nx
import matplotlib.pyplot as plt
from matplotlib import animation
from matplotlib.lines import Line2D
from sklearn.cluster import SpectralClustering

# sphinx_gallery_thumbnail_number = 3
```

## 예제 3D 데이터셋 “The Rings”를 만듭니다.

이 데이터셋은 3D에서 서로 얽힌, 노이즈가 있는 두 개의 고리로 이루어집니다.

```Python
np.random.seed(0)
N_SAMPLES = 128
X = np.random.random((N_SAMPLES, 3)) * 5e-1
m = int(np.round(N_SAMPLES / 2))
theta = np.linspace(0, 2 * np.pi, m)
X[0:m, 0] += 2 * np.cos(theta)
X[0:m, 1] += 3 * np.sin(theta) + 1
X[0:m, 2] += np.sin(theta) + 0.5
X[m:, 0] += 2 * np.sin(theta)
X[m:, 1] += 2 * np.cos(theta) - 1
X[m:, 2] += 3 * np.sin(theta)
Y = np.zeros(N_SAMPLES, dtype=np.int8)
Y[m:] = np.ones(m, dtype=np.int8)

# map X to int8 for 8-bit RGB interpretation for drawing
for i in np.arange(X.shape[1]):
    x = X[:, i]
    min_x = np.min(x)
    max_x = np.max(x)
    X[:, i] = np.round(255 * (x - min_x) / (max_x - min_x))
```

## RGB 데이터셋을 이미지로 플롯합니다.

128개의 3D 데이터 점 각각을 픽셀의 RGB 값으로 다룰 수 있습니다. 픽셀을 8x16 격자에 무작위로 배치하여, 데이터셋을 8x16 픽셀의 이미지로 플롯해 보여 줍니다. 데이터의 세밀한 구조는 이미지에서 눈으로 알아볼 수 없습니다.

```Python
perm = np.random.permutation(X.shape[0])
rgb_array = X[perm, :].reshape(8, 16, 3).astype(int)
fig, ax = plt.subplots()
ax.matshow(rgb_array)
plt.show()
```

![plot image segmentation spectral graph partition](../../../../networkx/_images/sphx_glr_plot_image_segmentation_spectral_graph_partition_001.png)

## 그래프를 생성하고 두 군집을 결정합니다.

“nearest_neighbors”를 사용해 그래프를 구성하고, 스펙트럼 군집화/그래프 분할로 두 군집을 결정합니다.

```Python
NUM_CLUSTERS = 2
sc = SpectralClustering(
    n_clusters=NUM_CLUSTERS,
    affinity="nearest_neighbors",
    random_state=4242,
    n_neighbors=10,
    assign_labels="cluster_qr",
    n_jobs=-1,
)
clusters = sc.fit(X)
cluster_affinity_matrix = clusters.affinity_matrix_.getH()

pred_labels = clusters.labels_.astype(int)
G = nx.from_scipy_sparse_array(cluster_affinity_matrix)
# remove self edges
G.remove_edges_from(nx.selfloop_edges(G))

cluser_member = []
for u in G.nodes:
    cluser_member.append(pred_labels[u])
```

## 데이터의 플롯을 생성합니다.

데이터 점은 원래 레이블(왼쪽 패널)과 군집화 결과(오른쪽 패널)에 따라 표시됩니다.

```Python
def _scatter_plot(ax, X, array_of_markers, axis_plot=True):
    # `marker` parameter does not support list or array format, needs a loop
    for i, marker in enumerate(array_of_markers):
        ax.scatter(
            X[i, 0],
            X[i, 1],
            X[i, 2],
            s=26,
            marker=marker,
            alpha=0.8,
            color=tuple(X[i] / 255),
        )
    if axis_plot:
        ax.set_xlabel("Red")
        ax.set_ylabel("Green")
        ax.set_zlabel("Blue")
    else:
        ax.set_axis_off()
    ax.grid(False)
    ax.view_init(elev=6.0, azim=-22.0)

# select the second half of the list of markers for better visibility
list_of_markers = Line2D.filled_markers[len(Line2D.filled_markers) // 2 :]

fig = plt.figure(figsize=(10, 5))
fig.suptitle("Spectral Clustering as Graph Partitioning Illustrated", fontsize=20)

ax0 = fig.add_subplot(1, 2, 1, projection="3d")
ax0.set_title("Original labeled RGB data")
array_of_markers = np.array(list_of_markers)[Y.astype(int)]
_scatter_plot(ax0, X, array_of_markers)

ax1 = fig.add_subplot(1, 2, 2, projection="3d")
ax1.set_title("Data marked by clustering")
array_of_markers = np.array(list_of_markers)[pred_labels.astype(int)]
_scatter_plot(ax1, X, array_of_markers)

plt.show()
```

![Spectral Clustering as Graph Partitioning Illustrated, Original labeled RGB data, Data marked by clustering](../../../../networkx/_images/sphx_glr_plot_image_segmentation_spectral_graph_partition_002.png.webp)

## 그래프의 플롯을 생성합니다.

그래프의 노드는 군집화 결과에 따라 표시됩니다.

```Python
# get affinity matrix from spectral clustering
weights = [d["weight"] for u, v, d in G.edges(data=True)]

fig = plt.figure(figsize=(10, 5))
ax0 = fig.add_subplot(1, 2, 1)
ax0.set_title("Graph of Affinity Matrix by k-neighbors in spectral layout")
pos = nx.spectral_layout(G)
nx.draw_networkx(
    G,
    pos=pos,
    alpha=0.5,
    node_size=50,
    with_labels=False,
    ax=ax0,
    node_color=X / 255,
    edge_color="Grey",
)
plt.box(False)
ax0.grid(False)
ax0.set_axis_off()

ax1 = fig.add_subplot(1, 2, 2, projection="3d")
ax1.set_title("Partitioned graph by spectral clustering")
pos = nx.spectral_layout(G, dim=3)
nodes = np.array([pos[v] for v in G])
edges = np.array([(pos[u], pos[v]) for u, v in G.edges()])
point_size = int(800 / np.sqrt(len(nodes)))

def _3d_graph_plot(ax):
    for i, marker in enumerate(array_of_markers):
        ax.scatter(
            *nodes[i].T,
            s=point_size,
            color=tuple(X[i] / 255),
            marker=marker,
            alpha=0.5,
        )
    for vizedge, weight in zip(edges, weights):
        ax.plot(*vizedge.T, color="tab:gray", linewidth=weight, alpha=weight)
    ax.view_init(elev=100.0, azim=-100.0)
    ax.grid(False)
    ax.set_axis_off()

_3d_graph_plot(ax1)
plt.tight_layout()
plt.show()
```

![Graph of Affinity Matrix by k-neighbors in spectral layout, Partitioned graph by spectral clustering](../../../../networkx/_images/sphx_glr_plot_image_segmentation_spectral_graph_partition_003.png.webp)
