<!-- 원문: https://networkx.org/documentation/stable/auto_examples/geospatial/plot_polygons.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 다각형에서 만드는 그래프

이 예제는 PySAL과 geopandas를 사용해 다각형의 집합에서 그래프를 만드는 방법을 보여 줍니다. 여기서는 퀸(Queen) 인접 그래프에 초점을 맞추지만, 룩(Rook) 인접 그래프와 다각형 중심점에서 만드는 다른 종류의 그래프를 위한 생성자도 제공됩니다.

![plot polygons](../../../../networkx/_images/sphx_glr_plot_polygons_001.png.webp)

```text
/tmp/b/nxgal/examples/geospatial/plot_polygons.py:27: UserWarning: Geometry is in a geographic CRS. Results from 'centroid' are likely incorrect. Use 'GeoSeries.to_crs()' to re-project geometries to a projected CRS before this operation.

  centroids = np.column_stack((european_regions.centroid.x, european_regions.centroid.y))
/tmp/b/nxgal/examples/geospatial/plot_polygons.py:33: FutureWarning: `use_index` defaults to False but will default to True in future. Set True/False directly to control this behavior and silence this warning
  queen = weights.Queen.from_dataframe(european_regions)
/tmp/venvs/networkx/lib/python3.13/site-packages/libpysal/weights/contiguity.py:354: UserWarning: The weights matrix is not fully connected:
 There are 14 disconnected components.
 There are 10 islands with ids: 6, 26, 39, 44, 46, 57, 66, 69, 74, 75.
  W.__init__(self, neighbors, ids=ids, **kw)
```

```Python
from libpysal import weights
import matplotlib.pyplot as plt
import networkx as nx
import geopandas
import numpy as np

# read in example data from geojson. GeoJSON is a file format
# for encoding geographic data based on JSON. It is useful for
# presenting geographic data on the web, and is increasingly
# used as a file format for geographic data.
filepath = "nuts1.geojson"
european_regions = geopandas.read_file(filepath)

# extract the centroids for connecting the regions, which is
# the average of the coordinates that define the polygon's boundary
centroids = np.column_stack((european_regions.centroid.x, european_regions.centroid.y))

# construct the "Queen" adjacency graph. In geographical applications,
# the "Queen" adjacency graph considers two polygons as connected if
# they share a single point on their boundary. This is an analogue to
# the "Moore" neighborhood nine surrounding cells in a regular grid.
queen = weights.Queen.from_dataframe(european_regions)

# Then, we can convert the graph to networkx object using the
# .to_networkx() method.
graph = queen.to_networkx()

# To plot with networkx, we need to merge the nodes back to
# their positions in order to plot in networkx
positions = dict(zip(graph.nodes, centroids))

# plot with a nice basemap
ax = european_regions.plot(linewidth=1, edgecolor="grey", facecolor="lightblue")
ax.axis([-12, 45, 33, 66])
ax.axis("off")
nx.draw(graph, positions, ax=ax, node_size=5, node_color="r")
plt.show()

# An alternative method to construct graphs from polygons may use
# pygeos. This package is a high-performance interface to the GEOS C
# library, used in computing geographical relationships. These let us
# describe the relationships between "point sets," like polygons whether
# or not a line "crosses" a polygon, or whether two polygons "touch."
# These relationships, called "predicates", are extensive, and are documented
# by the pygeos package.
```
