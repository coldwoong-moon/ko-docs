<!-- 원문: https://networkx.org/documentation/stable/auto_examples/geospatial/plot_lines.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 선의 집합에서 만드는 그래프

이 예제는 GeoPandas, momepy, 그리고 대안으로 PySAL을 사용해 지리적 선(때로는 “라인스트링(linestring)”이라고 부름)의 집합에서 그래프를 만드는 방법을 보여 줍니다. 몇몇 강과 거리를 그 선분으로 만든 그래프와 함께 플롯합니다.

선 도형에서 그래프 객체를 만드는 방법은 일반적으로 두 가지입니다. 거리 네트워크의 예를 사용해 두 가지를 모두 살펴봅시다.

첫 번째 방법은 이른바 원(primal) 접근 방식으로, 각 교차점이 노드이고 두 교차점을 연결하는 각 라인스트링 선분이 간선입니다.

두 번째 방법은 이른바 쌍대(dual) 접근 방식으로, 각 선이 노드이고 교차점의 위상이 간선이 됩니다. 이것이 거리 네트워크 분석에 쓰이는 한 가지 방법은 각도 분석으로, 교차점에서 거리 구간 사이의 각도를 가중치로 사용해 경로를 탐색합니다.

GeoPandas로 공간 데이터를 읽고 momepy로 먼저 원 그래프를, 그다음 쌍대 그래프를 생성합니다. 또한 PySAL을 사용해 원시 쌍대 그래프를 만드는 다른 방법도 보여 줍니다.

```Python
import geopandas
import matplotlib.pyplot as plt
import momepy
import networkx as nx
from contextily import add_basemap
from libpysal import weights
```

GeoJSON에서 예제 강 도형을 읽습니다. 예제 데이터의 출처: <https://doi.org/10.3390/data5010008> (Nicolas Cadieux)

```Python
rivers = geopandas.read_file("rivers.geojson")
```

원 그래프를 구성합니다. momepy는 GeoDataFrame의 모든 속성을 자동으로 보존하여 간선 속성으로 저장합니다.

```Python
G = momepy.gdf_to_nx(rivers, approach="primal")
```

각 노드는 좌표로 인코딩되므로 플롯할 때 그 좌표를 사용할 수 있습니다.

```Python
positions = {n: [n[0], n[1]] for n in list(G.nodes)}

# Plot
f, ax = plt.subplots(1, 2, figsize=(12, 6), sharex=True, sharey=True)
rivers.plot(color="k", ax=ax[0])
for i, facet in enumerate(ax):
    facet.set_title(("Rivers", "Graph")[i])
    facet.axis("off")
nx.draw(G, positions, ax=ax[1], node_size=5)
```

![Rivers, Graph](../../../../networkx/_images/sphx_glr_plot_lines_001.png.webp)

그래프 기반 분석을 마치면 그래프를 다시 GeoDataFrame으로 변환할 수 있습니다. momepy는 노드를 점 도형으로, 간선을 원래의 선 도형으로 반환하며, W 객체도 반환할 수 있습니다. W 객체는 원래 그래프를 인코딩한 PySAL 공간 가중치 행렬이므로 노드 GeoDataFrame과 함께 사용할 수 있습니다.

```Python
nodes, edges, W = momepy.nx_to_gdf(G, spatial_weights=True)

# Read in example street network from GeoPackage
streets = geopandas.read_file(momepy.datasets.get_path("bubenec"), layer="streets")

# Construct the primal graph
G_primal = momepy.gdf_to_nx(streets, approach="primal")

# Plot
f, ax = plt.subplots(1, 2, figsize=(12, 6), sharex=True, sharey=True)
streets.plot(color="k", ax=ax[0])
for i, facet in enumerate(ax):
    facet.set_title(("Streets", "Graph")[i])
    facet.axis("off")
    try:  # For issues with downloading/parsing in CI
        add_basemap(facet)
    except:
        pass
nx.draw(
    G_primal, {n: [n[0], n[1]] for n in list(G_primal.nodes)}, ax=ax[1], node_size=50
)
```

![Streets, Graph](../../../../networkx/_images/sphx_glr_plot_lines_002.png.webp)

쌍대 그래프를 구성합니다. momepy는 행의 속성을 노드 속성으로 저장하고 선 사이의 각도를 자동으로 측정합니다.

```Python
G_dual = momepy.gdf_to_nx(streets, approach="dual")

# Plot
f, ax = plt.subplots(1, 2, figsize=(12, 6), sharex=True, sharey=True)
streets.plot(color="k", ax=ax[0])
for i, facet in enumerate(ax):
    facet.set_title(("Streets", "Graph")[i])
    facet.axis("off")
    try:  # For issues with downloading/parsing in CI
        add_basemap(facet)
    except:
        pass
nx.draw(G_dual, {n: [n[0], n[1]] for n in list(G_dual.nodes)}, ax=ax[1], node_size=50)
plt.show()

# Convert dual graph back to GeoDataFrame. Returns only original line geometry.
lines = momepy.nx_to_gdf(G_dual)
```

![Streets, Graph](../../../../networkx/_images/sphx_glr_plot_lines_003.png.webp)

PySAL을 사용해 쌍대 그래프를 구성할 수도 있습니다. 이 방법은 도형 사이의 관계만 인코딩하고 속성은 저장하지 않는다는 점에 유의하세요. 하지만 momepy.gdf_to_nx()보다 훨씬 빠릅니다. PySAL 가중치(그래프)를 만듭니다.

```Python
W = weights.Queen.from_dataframe(streets)

# Convert the graph to networkx
G_dual = W.to_networkx()
```

```text
/tmp/b/nxgal/examples/geospatial/plot_lines.py:112: FutureWarning: `use_index` defaults to False but will default to True in future. Set True/False directly to control this behavior and silence this warning
  W = weights.Queen.from_dataframe(streets)
```
