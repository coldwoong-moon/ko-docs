<!-- 원문: https://networkx.org/documentation/stable/release/release_2.0.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.0

릴리스 날짜: 2017년 9월 20일

Python 3.6 지원을 추가하고 Python 3.3 지원을 중단했습니다.

[1.X에서 2.0으로의 마이그레이션 안내](https://networkx.org/documentation/stable/release/migration_guide_from_1.x_to_2.0.html)을 참고하세요.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](https://networkx.org/documentation/latest/auto_examples/index.html)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 기여자 86명이 2년 넘게 작업한 커밋 1212개와 병합 193개의 결과입니다. 주요 내용은 다음과 같습니다.

- Multi/Di/Graph 클래스의 메서드를 크게 변경했습니다. [1.X에서 2.0으로 옮기는 사람을 위한 마이그레이션 가이드](https://networkx.org/documentation/latest/release/migration_guide_from_1.x_to_2.0.html)가 있습니다.
- 문서 시스템을 업데이트했습니다.

## API 변경 사항

- 기본 그래프 클래스 변경: NetworkX 2.0 릴리스부터 뷰/이터레이터로 보고하는 API로 옮겨 가고 있습니다. 예전에는 그래프의 같은 특성에 대해 리스트를 반환하는 메서드와 이터레이터를 반환하는 메서드 두 가지가 있었습니다. 2.0에서는 이를 뷰로 대체했습니다. 뷰는 빠르게 만들 수 있고 자동으로 업데이트되며, 적절한 경우 순회, 멤버십 확인, 집합 연산 같은 기본 접근을 제공하는 읽기 전용 객체입니다. 예를 들어 예전에는 `G.nodes()`가 리스트를, `G.nodes_iter()`가 이터레이터를 반환했습니다. 이제 `G.nodes()`는 뷰를 반환하며 `G.nodes_iter()`는 제거되었습니다. `G.degree()`는 `(node, degree)`를 순회하는 뷰를 반환하므로, `dict(G.degree())`는 노드를 키로, 차수를 값으로 하는 딕셔너리를 반환합니다. 이전 동작은

  ```python
  >>> G = nx.complete_graph(5)
  >>> G.nodes()
  [0, 1, 2, 3, 4]
  >>> G.nodes_iter()
  <dictionary-keyiterator at ...>
  ```

  다음과 같이 변경되었습니다

  ```python
  >>> G = nx.complete_graph(5)
  >>> G.nodes()
  NodeView((0, 1, 2, 3, 4))
  >>> list(G.nodes())
  [0, 1, 2, 3, 4]
  ```

  새 기능에는 뷰에서 노드 및 간선 데이터 조회, 괄호 없는 프로퍼티 접근, 집합 연산이 있습니다.

  ```python
  >>> G.add_node(3, color='blue')
  >>> G.nodes[3]
  {'color': 'blue'}
  >>> G.nodes & {3, 4, 5}
  {3, 4}
  ```

  다음 메서드가 변경되었습니다.

  > - Graph/MultiGraph
  >
  >   - `G.nodes()`
  >   - `G.edges()`
  >   - `G.neighbors()`
  >   - `G.adjacency_list()`와 `G.adjacency_iter()`는 `G.adjacency()`로 바뀌었습니다
  >   - `G.degree()`
  >   - `G.subgraph()`
  >   - `G.copy()`
  >   - `G.__class__()`는 `G.fresh_copy()`로 바꿔야 합니다
  > - DiGraph/MultiDiGraph
  >
  >   - `G.nodes()`
  >   - `G.edges()`
  >   - `G.in_edges()`
  >   - `G.out_edges()`
  >   - `G.degree()`
  >   - `G.in_degree()`
  >   - `G.out_degree()`
  >   - `G.reverse()`

  **다음 사용 중단된 메서드는 향후 릴리스(3.0?)에서 제거됩니다.**
    - `G.node`, `G.edge`(G.nodes, G.edges로 대체)
    - `G.add_path`, `G.add_cycle`, `G.add_star`(이제 `nx.add_path(G,...`)
    - `G.selfloop_edges`, `G.nodes_with_selfloops`, `G.number_of_selfloops`(이제 `nx.selfloop_edges(G)` 등)

  **이에 따라 다음과 같은 많은 서브클래스가 변경되었습니다.**
    - AntiGraph
    - OrderedGraph와 그 관련 클래스
    - ThinGraph처럼 Graph를 상속하는 예제
- [[#2107](https://github.com/networkx/networkx/pull/2107)] Graph 클래스의 메서드 `add_edge`와 `add_edges_from`에서 더 이상 `attr_dict` 매개변수를 사용할 수 없습니다. 대신 키워드 인수를 사용하세요. 따라서 `G.add_edge(1, 2, {'color': 'red'})`는 `G.add_edge(1, 2, color='red')`가 됩니다. 이 방법은 속성 이름이 문자열일 때만 동작한다는 점에 유의하세요. 문자열이 아닌 속성은 간선을 추가한 다음 예를 들어 `G.edges[1, 2].update({0: "zero"})`를 사용해 직접 업데이트해야 합니다
- [[#1577](https://github.com/networkx/networkx/pull/1577)] 최소 신장 트리에 더해 최대 신장 트리를 계산하는 새 함수를 제공합니다. 새 API는 `minimum_spanning_edges`, `maximum_spanning_edges`, `minimum_spanning_tree`, `maximum_spanning_tree` 네 함수로 이루어집니다. 이 함수들은 모두 최소 또는 최대 신장 트리를 찾을 때 사용할 알고리즘을 지정하는 `algorithm` 매개변수를 받습니다. 현재 Kruskal 알고리즘과 Prim 알고리즘이 구현되어 있으며, 각각 ‘kruskal’과 ‘prim’으로 정의됩니다. 아무것도 지정하지 않으면 Kruskal 알고리즘을 사용합니다. 예를 들어 Kruskal 알고리즘을 사용해 그래프의 최대 신장 트리를 계산하려면 `maximum_spanning_tree` 함수를 다음과 같이 호출해야 합니다:

  ```python
  >>> nx.maximum_spanning_tree(G, algorithm='kruskal')
  ```

  `algorithm` 매개변수는 새로 추가된 것이며 기존 `weight` 매개변수보다 앞에 옵니다. 따라서 선택적 `weight` 매개변수의 이름을 명시하지 않은 기존 코드는 업데이트해야 합니다:

  ```python
  >>> nx.minimum_spanning_tree(G, 'mass')  # old
  >>> nx.minimum_spanning_tree(G, weight='mass') # new
  ```

  위 코드에서는 여전히 최상위 네임스페이스로 임포트된 함수에 의존하고 있습니다. 이 방식을 당장 사용 중단할 계획은 없지만, 대신 다음과 같은 방식을 권장합니다:

  ```python
  >>> from networkx.algorithms import tree
  # recommended
  >>> tree.minimum_spanning_tree(G, algorithm='kruskal', weight='mass')
  >>> tree.minimum_spanning_edges(G, algorithm='prim', weight='mass')
  ```
- [[#1445](https://github.com/networkx/networkx/pull/1445)] 이제 대부분의 `shortest_path` 알고리즘은 소스나 타깃이 그래프에 없으면 `NodeNotFound` 예외를 발생시킵니다.
- [[#2326](https://github.com/networkx/networkx/pull/2326)] weight 매개변수의 기본 동작과 관련해 중심성 알고리즘을 일관되게 맞췄습니다. `weight` 키워드 인수의 기본값이 `weight`에서 `None`으로 변경되었습니다. 이는 다음 중심성 함수에 영향을 줍니다.

  - [`approximate_current_flow_betweenness_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.approximate_current_flow_betweenness_centrality.html)
  - [`current_flow_betweenness_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_betweenness_centrality.html)
  - [`current_flow_betweenness_centrality_subset()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_betweenness_centrality_subset.html)
  - [`current_flow_closeness_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_closeness_centrality.html)
  - [`edge_current_flow_betweenness_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_current_flow_betweenness_centrality.html)
  - [`edge_current_flow_betweenness_centrality_subset()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_current_flow_betweenness_centrality_subset.html)
  - [`eigenvector_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality.html)
  - [`eigenvector_centrality_numpy()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality_numpy.html)
  - [`katz_centrality()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.katz_centrality.html)
  - [`katz_centrality_numpy()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.katz_centrality_numpy.html)
- [[#2420](https://github.com/networkx/networkx/pull/2420)] 새 커뮤니티 탐지 알고리즘을 제공합니다. Fluid Communities는 유체가 환경에서 상호작용하며 서로 팽창하고 밀어낸다는 단순한 발상에 기반한 비동기 알고리즘입니다. 이 알고리즘은 [“Fluid Communities: A Competitive and Highly Scalable Community Detection Algorithm”](https://arxiv.org/pdf/1703.09307.pdf)에 완전히 설명되어 있습니다.
- [[#2510](https://github.com/networkx/networkx/pull/2510) 및 [#2508](https://github.com/networkx/networkx/pull/2508)] `target`을 지정했을 때 `single_source_dijkstra`, `multi_source_dijkstra`와 이를 사용하는 함수의 동작이 바뀌었습니다. 거리와 경로의 딕셔너리를 반환하는 대신 `(distance, path)`의 2-튜플을 반환합니다. `target`을 지정하지 않으면 반환값은 여전히 딕셔너리 2개입니다.
- [[#2553](https://github.com/networkx/networkx/pull/2553)] `set_node_attributes()`와 `set_edge_attributes()`가 이제 기존의 유효한 입력인 `{node/edge: value}`와 `value`에 더해 `{node/edge: {name: value}}` 모양의 딕셔너리의 딕셔너리 입력을 받습니다. 매개변수의 순서도 변경되었습니다. 두 번째 매개변수 “values”는 값 인수이고 세 번째 매개변수 “name”은 속성의 이름입니다. “name”의 기본값은 `None`이며, 이 경우 “values”는 이름을 포함하는 새로 허용된 형태여야 합니다. 이전에는 “name”이 기본값 없이 두 번째에, “values”가 세 번째에 왔습니다.
- [[#2604](https://github.com/networkx/networkx/pull/2604)] 자기 루프 메서드를 기본 클래스에서 networkx 함수로 옮겼습니다. `G.number_of_selfloops()`, `G.selfloop_edges()`, `G.nodes_with_selfloops()`는 이제 `nx.number_of_selfloops(G)`, `nx.selfloop_edges(G)`, `nx.nodes_with_selfloops(G)`입니다.

  `G.node`와 `G.edge`가 제거되었습니다. 그 기능은 `G.nodes`와 `G.edges`로 대체되었습니다.
- [[#2558](https://github.com/networkx/networkx/pull/2558)] 이전에는 `from_pandas_dataframe` 함수가 데이터프레임이 간선 리스트와 같은 구조라고 가정했지만 `to_pandas_dataframe`은 인접 행렬을 생성했습니다. 이제 `from_pandas_edgelist`, `to_pandas_edgelist`, `from_pandas_adjacency`, `to_pandas_adjacency` 네 함수를 제공합니다.
- [[#2620](https://github.com/networkx/networkx/pull/2620)] `draw_nx`를 제거했습니다. `draw`나 `draw_networkx`를 사용하세요.
- [[#1662](https://github.com/networkx/networkx/pull/1662)] `topological_sort`를 제너레이터로 다시 작성했습니다. 더 이상 `reverse`나 `nbunch` 인수를 받지 않으며 조금 더 빠릅니다. 키를 받는 `lexicographical_topological_sort`를 추가했습니다.

## 사용 중단

다음 사용 중단된 함수는 2.1에서 제거됩니다.

- `bellman_ford` 함수는 사용 중단되었으며 `bellman_ford_predecessor_and_distance`로 대체되었습니다.
- `to_pandas_dataframe`과 `from_pandas_dataframe` 함수는 사용 중단되었으며 `to_pandas_adjacency`, `from_pandas_adjacency`, `to_pandas_edgelist`, `from_pandas_edgelist`로 대체되었습니다.

## 기여자

- Niels van Adrichem
- Kevin Arvai
- Ali Baharev
- Moritz Emanuel Beber
- Livio Bioglio
- Jake Bogerd
- Moreno Bonaventura
- Raphaël Bournhonesque
- Matthew Brett
- James Clough
- Marco Cognetta
- Jamie Cox
- Jon Crall
- Robert Davidson
- Nikhil Desai
- DonQuixoteDeLaMancha
- Dosenpfand
- Allen Downey
- Enrico
- Jens Erat
- Jeffrey Finkelstein
- Minas Gjoka
- Aravind Gollakota
- Thomas Grainger
- Aric Hagberg
- Harry
- Yawara ISHIDA
- Bilal AL JAMMAL
- Ryan James
- Omer Katz
- Janis Klaise
- Valentin Lorentz
- Alessandro Luongo
- Francois Malassenet
- Arya McCarthy
- Michael-E-Rose
- Peleg Michaeli
- Jarrod Millman
- Chris Morin
- Sanggyu Nam
- Nishant Nikhil
- Rhile Nova
- Ramil Nugmanov
- Juan Nunez-Iglesias
- Pim Otte
- Ferran Parés
- Richard Penney
- Phobia
- Tristan Poupard
- Sebastian Pucilowski
- Alexander Rodriguez
- Michael E. Rose
- Alex Ryan
- Zachary Sailer
- René Saitenmacher
- Felipe Schneider
- Dan Schult
- Scinawa
- Michael Seifert
- Mohammad Hossein Sekhavat
- Mridul Seth
- SkyTodInfi
- Stacey Smolash
- Jordi Torrents
- Martin Törnwall
- Jannis Vamvas
- Luca Verginer
- Prayag Verma
- Peter Wills
- Ianto Lin Xi
- Heqing Ya
- aryamccarthy
- chebee7i
- definitelyuncertain
- jfinkels
- juliensiebert
- leotrs
- leycec
- mcognetta
- numpde
- root
- salotz
- scott-vsi
- thegreathippo
- vpodpecan
- yash14123
- Neil Girdhar

## 병합된 PR

- Gml read fix. (#1962)
- Small changes leftover from #1847 (#1966)
- Fix k_core for directed graphs. Add tests (#1963)
- Communicability fix (#1958)
- Allows weight functions in shortest path functions (#1690)
- minor doc changes on weighted.py (#1969)
- Fix minimum_st_edge_cut documentation. (#1977)
- Fix all_node_cuts corner cases: cycle and complete graphs. (#1976)
- Change add_path/star/cycle from methods to functions (#1970)
- branch ‘edge-subgraph’ from @jfinkels (#1740)
- Corrected eppstein matching (#1955)
- Nose ignore docstrings (#1980)
- Edited Doc Makefile so clean doesn’t delete the examples folder (#1967)
- bug fix in convert_matrix.py (#1983)
- Avoid unnecessary eigenval sort in pagerank_numpy (#1986)
- Fix a typo in install.rst (#1991)
- Adds unorderable nodes test for dag_longest_path. (#1999)
- Improve drawing test scripts (typos, newlines, methods) (#1992)
- Improves test coverage for A* shortest path. (#1988)
- Improves test coverage for avg degree connectivity (#1987)
- Fix Graph() docstring to reflect input flexibility (#2006)
- Fix sphinx autosummary doc generation errors. (#2026)
- Improve gexf.py (#2010)
- Readme.rst should mention Decorator package is required. (#2009)
- fix_duplicate_kwarg: Fix a duplicate kwarg that was causing to_agraph… (#2005)
- Cleans documentation for graph6 and sparse6 I/O. (#2002)
- Remove http server example (#2001)
- Generalize and improve docstrings of node_link.py (#2000)
- fix issue #1948 and PEP8 formatting (#2031)
- Uses weight function for dijkstra_path_length. (#2033)
- Change default role for sphinx to ‘obj’ (#2027)
- fixed typo s/abritrary/arbitrary/ (#2035)
- Fix bug in dtype-valued matrices (#2038)
- Adds example for using Graph.nodes() with default (#2040)
- Clarifies some examples for relabel_nodes(). (#2041)
- Cleans code and documentation for graph power. (#2042)
- Cleans the classes.function module. (#2043)
- UnboundLocalError if called with an empty graph (#2047)
- Standardized Bellman-Ford function calls (#1910)
- Nobody is in IRC (#2059)
- Uses add_weighted_edges_from function in MST test. (#2061)
- Adds multi-source Dijkstra’s algorithm (#2073)
- Adds Voronoi cells algorithm (#2074)
- Fixes several issues with the Girvan-Newman partitioning function. Fixes #1703, #1725, #1799 (#1972)
- Moves is_path from utils to simple_paths. (#1921)
- add max_iter and tol parameter for numpy version (#2013)
- Remove draw_graphviz function. Fixes #1997 (#2077)
- Fixes #1998 edge_load function needs documentation. (#2075)
- Update fixcoverage.py (#2080)
- Support digraphs in approximate min vertex cover (#2039)
- Simplifies code in functions for greedy coloring. (#1680)
- Allows arbitrary metric in geometric generators. (#1679)
- Fix spring_layout for single node graph. (#2081)
- Updates set_{node,edge}_attributes and docs. (#1935)
- Fixes tests for maximal matching. (#1919)
- Adds LFM benchmark graph generator for communities (#1727)
- Adds global and local efficiency functions. (#1521)
- Apply alphas to individual nodes (#1289)
- Code and tests for temporal VF2 (#1653)
- extend convert_bool in gexf.py and graphml.py to all valid boolean (#1063)
- Remove encoded … to plain ascii (#2086)
- Use not_implemented_for() for in_degree_centrality() and out_degree_centrality() (#2084)
- Issue 2072 weighted modularity (#2088)
- Simplifies eigenvector centrality implementation. (#1708)
- Fjmalass nodes as tuples (#2089)
- Generator rename (#2090)
- Ensure links in doc `` `See also` `` sections (#2082)
- Document integer-only numeric mixing (#2085)
- doc sphinx error removal (#2091)
- Correct see also links (#2095)
- Adjust layout.py function signatures, docs, exposure (#2096)
- Adds missing __all__ attributes. (#2098)
- Fixes 2 bugs in dominance frontier code (#2092)
- Created two new files: joint_degree_seq.py and test_joint_degree_seq.… (#2011)
- Adds Borůvka’s minimum spanning tree algorithm. (#1873)
- Adds global/local reaching centrality functions. (#2099)
- Remove conflicts from #1894 (Update Exception Classes) (#2100)
- Add Exceptions for missing source in shortest_path (#2102)
- Docs for compose now warn about MultiGraph edgekeys (#2101)
- Improve Notes section on simplex and friends docs. (#2104)
- Add Dinitz’ algorithm for maximum flow problems. (#1978)
- Removed duplicated method/doc (add_edges_from) (#1)
- Bugfix for generic_multiedge_match (Issue #2114) (#2124)
- Fix for 2015. (#2)
- add_node, add_edge attr_dict change. (#2132)
- Handle graph name attribute in relabel_nodes (#2136)
- Fix fruchterman reingold bug and add more tests to layouts. (#2141)
- Adds exception: failed power iteration convergence (#2143)
- Tweak iteration logic of HITS (#2142)
- Fix PageRank personalize docstring (#2148)
- Set default source=None for dfs_tree (#2149)
- Fix docs for maximal_matching and tensor_product (#2158)
- Isolate edge key generation in multigraphs (#2150)
- Sort centralities together and outsource dispersion (#2083)
- Changed classic generators to use generators instead of lists (#2167)
- Adds beam search traversal algorithm with example (#2129)
- Turan graph (#2172)
- Removes irrelevant Notes section from docstring (#2178)
- Corrects logarithm base in example (#2179)
- Minor correction in documentation (#2180)
- Add Boykov Kolmogorov algorithm for maximum flow problems. (#2122)
- Remove temporary files after tests are run. (#2202)
- Add support for subgraphs with no edges in convert_matrix.to_scipy_sparse_matrix. (#2199)
- Add support for reading adjacency matrix in readwrite.pajek.parse_pajek. (#2200)
- Moves Graph Atlas to data file. (#2064)
- Refactor Dinitz’ algorithm implementation. (#2196)
- Use arrays instead of matrices in scipy.linalg.expm() (#2208)
- Making in_edges equivalent to out_edges (#2206)
- Fix tests failing because of ordering issues. (#2207)
- Fix code escaping. (#2214)
- Add adjlist_outer_dict_factory. (#2222)
- Typo in scale free network generator documentation (#2225)
- Add link to nx.drawing.layout instead of mentioning nx.layout. (#2224)
- Example not working in tutorial (#2230)
- don’t assume nodes are sortable when running dag_longest_path (#2228)
- Correct typo (#2236)
- Use ego graph when computing local efficiency (#2246)
- Make harmonic centrality more memory-efficient (#2247)
- have dag_longest_path_length return path length, not edge count (#2237)
- Added transitive_reduction in dag (#2215)
- alpha kwarg not used in pylab label drawing, added it here. (#2269)
- Make PyDot Support Great Again (#2272)
- Unnecessary array copying in katz_centrality_numpy ? (#2287)
- Switch to faster smallest-last algorithm implementation. (#2268)
- Adds example for getting all simple edge paths. Fixes #718 (#2260)
- Remove obsolete testing tools. (#2303)
- Correct error in minimum_spanning_arborescence (#2285)
- Yield string, not dict, in dfs_labeled_edges. (#2277)
- Removes unnecessary convert_to_(un)directed func (#2259)
- Complete multipartite graph docs (#2221)
- fix LPA bug, see issues/2219 (#2227)
- Generalized degree (#2220)
- Turan docs (#2218)
- Fix broken link to the description of the P2G format. (#2211)
- Test ordering (#2209)
- add example of node weights (#2250)
- added parameter nbunch (#2253)
- Adds unit tests for using dtype with to_numpy_matrix (#2257)
- Adds chain decomposition algorithm. (#2284)
- add the Hoffman-Singleton graph (#2275)
- Allow grid_graph generator to accept tuple dim argument (#2320)
- pseudo -> pseudo (fixing typo) (#2322)
- Corrects navigable small world graph param docs (#2321)
- Fix bug in find_cycle. (#2324)
- flip source target (#2309)
- Simpler version of digitsrep(..) function (#2330)
- change articulation_points so that it only returns every vertex once (#2333)
- Use faster random geometric graph implementation. (#2337)
- Allow community asyn_lpa test to have two answers (#2339)
- Fix broken links and remove pdf files from Makefile (#2344)
- Documents orderable node requirement for isom. (#2302)
- Adds modularity measure for communities. (#1729)
- Simplifies degree sequence graph generators. (#1866)
- Adds tree encoding and decoding functions. (#1874)
- Corrects number_of_edges docs for directed graphs (#2360)
- Adds multigraph keys to Eulerian circuits (#2359)
- Update predecessors/successors in edge subgraph (#2373)
- Fix for #2364 (#2372)
- Raise an Exception for disconnected Graphs in bipartite.sets (#2375)
- fixes typo in NetworkXNotImplemented (#2385)
- Check alternating paths using iterative DFS in to_vertex_cover. (#2386)
- Fix typos in generating NXError in networkx.linalg.graphmatrix.incidence_matrix (#2395)
- [Fixes #2342] remove calls to plt.hold(), deprecated in mpl2.0 (#2397)
- Fix broken links (#2414)
- Fix all tests for 3.6 (#2413)
- Improve bipartite documentation. (#2402)
- correct logic in GEXFWriter (#2399)
- list optional dependencies in setup.py (#2398)
- Gitwash update (#2371)
- Added cytoscape JSON handling (#2351)
- Fix for issues #2328 and #2332 (#2366)
- Workaround for gdal python3.6 at travis and more doctests fixes (#2416)
- Fixed bug on custom attrs usage: unavailable iteritems method for dict. (#2461)
- Fix sphinx errors and class outlines (#2480)
- Note the precondition that graphs are directed and acyclic (#2500)
- Add CONTRIBUTE file (#2501)
- Remove external module (#2521)
- Ensure `make html` doesn’t fail build on exit (#2530)
- Cherry pick missing commits (#2535)
- Document release process (#2539)
- Update copyright (#2551)
- Remove deprecated code (#2536)
- Improve docs (#2555)
- WIP: Add note on how to estimate appropriate values for alpha (#2583)
- Travis refactor (#2596)
- Create separate functions for df as edge-lists and adjacency matrices (#2558)
- Use texext for math_dollar (#2609)
- Add drawing tests (#2617)
- Add threshold tests (#2622)
- Update docs (#2623)
- Prep beta release (#2624)
- Refactor travis tests and deploy docs with travis (#2647)
- matplotlib 2.1 deprecated is_string_like (#2659)
- topological_sort, lexicographical_topological_sort (#1662)
