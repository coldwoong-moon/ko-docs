<!-- 원문: https://networkx.org/documentation/stable/auto_examples/geospatial/plot_osmnx.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# OSMnx로 OpenStreetMap 사용하기

이 예제는 OSMnx를 사용해 OpenStreetMap에서 거리 네트워크를 내려받아 모델링하고, 중심성을 시각화한 다음, 그래프를 GeoPackage나 GraphML 파일로 저장하는 방법을 보여 줍니다.

OSMnx는 OpenStreetMap에서 거리 네트워크와 그 밖의 지리 공간 지형지물을 내려받고, 모델링하고, 분석하고, 시각화하는 Python 패키지입니다. 코드 한 줄로 보행, 운전, 자전거 네트워크를 내려받아 모델링한 다음 쉽게 분석하고 시각화할 수 있습니다. 도시 편의 시설/관심 지점, 건물 윤곽, 대중교통 정류장, 고도 데이터, 거리 방향, 속도/이동 시간, 경로 탐색도 그만큼 쉽게 다룰 수 있습니다.

OSMnx 문서는 <https://osmnx.readthedocs.io> 를 참고하세요. OSMnx 예제 갤러리는 <https://github.com/gboeing/osmnx-examples> 를 참고하세요.

```Python
import networkx as nx
import osmnx as ox

ox.settings.use_cache = True

# download street network data from OSM and construct a MultiDiGraph model
G = ox.graph.graph_from_point((37.79, -122.41), dist=750, network_type="drive")

# impute edge (driving) speeds and calculate edge travel times
G = ox.routing.add_edge_speeds(G)
G = ox.routing.add_edge_travel_times(G)

# you can convert MultiDiGraph to/from GeoPandas GeoDataFrames
gdf_nodes, gdf_edges = ox.convert.graph_to_gdfs(G)
G = ox.convert.graph_from_gdfs(gdf_nodes, gdf_edges, graph_attrs=G.graph)

# convert MultiDiGraph to DiGraph to use nx.betweenness_centrality function
# choose between parallel edges by minimizing travel_time attribute value
D = ox.convert.to_digraph(G, weight="travel_time")

# calculate node betweenness centrality, weighted by travel time
bc = nx.betweenness_centrality(D, weight="travel_time", normalized=True)
nx.set_node_attributes(G, values=bc, name="bc")

# plot the graph, coloring nodes by betweenness centrality
nc = ox.plot.get_node_colors_by_attr(G, "bc", cmap="plasma")
fig, ax = ox.plot.plot_graph(
    G, bgcolor="k", node_color=nc, node_size=50, edge_linewidth=2, edge_color="#333333"
)

# save graph as a geopackage or graphml file
ox.io.save_graph_geopackage(G, filepath="./graph.gpkg")
ox.io.save_graphml(G, filepath="./graph.graphml")
```

[그림은 원문에서 보기](https://networkx.org/documentation/stable/auto_examples/geospatial/plot_osmnx.html)
