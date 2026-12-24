<!-- 원문: https://networkx.org/documentation/stable/release/release_3.0.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 3.0

릴리스 날짜: 2023년 1월 7일

Python 3.8, 3.9, 3.10, 3.11을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 8개월 동안 41명의 기여자가 180개가 넘는 변경으로 작업한 결과입니다. [NetworkX 2.X에서 NetworkX 3.0으로 옮기는 분들을 위한 안내](https://networkx.org/documentation/latest/release/migration_guide_from_2.x_to_3.0.html)도 있습니다. 주요 내용은 다음과 같습니다.

- 유향 G에서 G._succ와 G._adj의 동기화가 개선되었습니다. 또한 모든 핵심 인접 자료 구조의 속도가 조금 더 좋아졌습니다. G.adj는 이제 cached_property이면서도, G._adj가 새 딕셔너리로 설정되면(자주 일어나는 일은 아님) 캐시가 재설정됩니다. 참고: 우리는 항상 G._succ와 G._adj가 같은 객체를 가리킨다고 가정해 왔습니다. 하지만 이를 제대로 강제하지는 않았습니다. 어떻게든 우리의 시도를 우회해서, 이전 코드의 허점 때문에 이 비공개 어트리뷰트들이 서로 달라도 되는 것에 의존하고 있다면, 새 코드에서 다른 허점을 찾아야 합니다(또는 DiGraph를 서브클래스로 만들어 이를 명시적으로 허용해야 합니다).
- 코드에서 G._succ나 G._adj를 딕셔너리와 비슷한 새 객체로 설정한다면 더 이상 둘을 모두 설정할 필요가 없습니다. 어느 한쪽을 설정하면 다른 쪽도 설정됩니다. 그리고 cached_property인 G.adj와 G.succ도 그에 맞게 재설정됩니다.
- `_adj` 어트리뷰트가 있는지를 객체가 Graph 인스턴스인지 판단하는 기준으로 사용한다면 그 코드를 갱신해야 할 수 있습니다. 이제 그래프 클래스 자체에 `_adj` 어트리뷰트가 있습니다. 따라서 검사하는 대상이 인스턴스가 아니라 클래스일 수도 있습니다. `_adj` 어트리뷰트를 검사해 NetworkX 그래프 객체나 형과 비슷한지 확인한 다음, `type(obj) is type`으로 클래스인지 검사하는 것을 제안합니다.
- 계산에 GraphBLAS, CuGraph와 같은 대체 백엔드를 선택할 수 있게 하는 [실험적 플러그인 기능](https://github.com/networkx/networkx/pull/6000)을 추가했습니다. 이는 직접 선택해야 켜지는 기능이며 이후 릴리스에서 바뀔 수 있습니다.
- 일반적인 [Scientific Python 생태계](https://networkx.org/documentation/latest/release/migration_guide_from_2.x_to_3.0.html#improved-integration-with-scientific-python)와의 통합을 개선했습니다.
- NetworkX 그래프를 TeX/LaTeX의 TikZ 라이브러리로 그리는 새 기능(모듈과 테스트)입니다. 기본 인터페이스는 latex 코드 문자열을 만드는 `nx.to_latex(G, pos, **options)` 또는 그 문자열을 파일에 쓰는 `nx.write_latex(G, filename, as_document=True, **options)`입니다.
- VF2++라는 개선된 부분 그래프 동형 알고리즘을 추가했습니다.

## 개선

- [[#5663](https://github.com/networkx/networkx/pull/5663)] 유향 그래프에 대한 간선 교환을 구현합니다.
- [[#5883](https://github.com/networkx/networkx/pull/5883)] 여러 버그를 수정하고 성능을 개선하기 위해 `lowest_common_ancestor`와 `all_pairs_lowest_common_ancestor`의 구현을 “단순한” 알고리즘으로 교체합니다.
- [[#5912](https://github.com/networkx/networkx/pull/5912)] `relabel_nodes` 함수의 `mapping` 인수는 매핑이거나 매핑을 만드는 함수일 수 있습니다. `relabel_nodes`는 먼저 `mapping`이 호출 가능한지 확인하고, 그렇다면 함수로 사용합니다. 이는 `mapping=str`과 관련된 버그를 수정하며, `__getitem__`과 `__call__`을 모두 구현하는 다른 `mapping` 인수의 동작을 바꿀 수 있습니다.
- [[#5898](https://github.com/networkx/networkx/pull/5898)] 두 노드 사이의 최소 d-분리자를 계산하고 검사하는 기능을 구현합니다. 또한 DAG에 v-구조를 계산하는 기능을 추가합니다.
- [[#5943](https://github.com/networkx/networkx/pull/5943)] 이전에는 `path` 인수에 그래프에 없는 노드가 들어 있으면 `is_path`가 [`KeyError`](../../python/builtins/exceptions.md#KeyError "(in Python v3.15)")를 발생시켰습니다. 이제 이 경우 `is_path`가 예외를 발생시키는 대신 [`False`](../../python/builtins/constants.md#False "(in Python v3.15)")를 반환하도록 동작을 갱신했습니다.
- [[#6003](https://github.com/networkx/networkx/pull/6003)] `avg_shortest_path_length`는 이제 주어진 그래프가 유향이지만 강하게 연결되어 있지 않으면 예외를 발생시킵니다. 이전의 검사(약한 연결)는 잘못되었으며, 그 경우 반환된 값은 의미가 없었습니다.

## API 변경 사항

- [[#5813](https://github.com/networkx/networkx/pull/5813)] 이제 Python 딕셔너리(따라서 networkx 그래프)가 순서를 유지하므로 OrderedGraph와 다른 Ordered 클래스는 Graph로 대체됩니다.
- [[#5899](https://github.com/networkx/networkx/pull/5899)] `attrs` 키워드 인수는 `json_graph/node_link` 함수에서 키워드 전용 인수 `source`, `target`, `name`, `key`, `link`로 대체됩니다.

## 사용 중단

- [[#5723](https://github.com/networkx/networkx/issues/5723)] pydot이 활발히 유지 관리되지 않는다면 `nx.nx_pydot.*`는 앞으로 사용 중단될 것입니다. 대신 pygraphviz를 사용하는 것을 권장합니다.
- [[#5899](https://github.com/networkx/networkx/pull/5899)] `attrs` 키워드 인수는 `json_graph/node_link` 함수에서 키워드 전용 인수 `source`, `target`, `name`, `key`, `link`로 대체됩니다.

## 병합된 PR

- Bump release version
- Add characteristic polynomial example to polynomials docs (#5730)
- Remove deprecated function is_string_like (#5738)
- Remove deprecated function make_str (#5739)
- Remove unused ‘name’ parameter from [`union`](../reference/algorithms/generated/networkx.algorithms.operators.binary.union.md) (#5741)
- Remove deprecated function is_iterator (#5740)
- Remove deprecated `euclidean` from geometric.py (#5744)
- Remove deprecated function utils.consume (#5745)
- Rm `to_numpy_recarray` (#5737)
- Remove deprecated function utils.empty_generator (#5748)
- Rm jit.py (#5751)
- Remove deprecated context managers (#5752)
- Remove deprecated function utils.to_tuple (#5755)
- Remove deprecated display_pygraphviz (#5754)
- Remove to_numpy_matrix & from_numpy_matrix (#5746)
- Remove deprecated decorator preserve_random_state (#5768)
- Remove deprecated function is_list_of_ints (#5743)
- Remove decorator random_state (#5770)
- remove `adj_matrix` from `linalg/graphmatrix.py` (#5753)
- Remove betweenness_centrality_source (#5786)
- Remove deprecated simrank_similarity_numpy (#5783)
- Remove networkx.testing subpackage (#5782)
- Change PyDot PendingDeprecation to Deprecation (#5781)
- Remove deprecated numeric_mixing_matrix (#5777)
- Remove deprecated functions make_small_graph and make_small_undirected_graph (#5761)
- Remove _naive_greedy_modularity_communities (#5760)
- Make chordal_graph_cliques a generator (#5758)
- update cytoscape functions to drop old signature (#5784)
- Remove deprecated functions dict_to_numpy_array2 and dict_to_numpy_array1 (#5756)
- Remove deprecated function utils.default_opener (#5747)
- Remove deprecated function iterable (#5742)
- remove old attr keyword from json_graph/tree (#5785)
- Remove generate_unique_node (#5780)
- Replace node_classification subpackage with a module (#5774)
- Remove gpickle (#5773)
- Remove deprecated function extrema_bounding (#5757)
- Remove coverage and performance from quality (#5775)
- Update return type of google_matrix to numpy.ndarray (#5762)
- Remove deprecated k-nearest-neighbors (#5769)
- Remove gdal dependency (#5766)
- Update return type of attrmatrix (#5764)
- Remove unused deprecated argument from to_pandas_edgelist (#5778)
- Remove deprecated function edge_betweenness (#5765)
- Remove pyyaml dependency (#5763)
- Remove copy methods for Filter* coreviews (#5776)
- Remove deprecated function nx.info (#5759)
- Remove deprecated n_communities argument from greedy_modularity_communities (#5789)
- Remove deprecated functions hub_matrix and authority_matrix (#5767)
- Make HITS numpy and scipy private functions (#5771)
- Add Triad example plot (#5528)
- Add gallery example visualizing DAG with multiple layouts (#5432)
- Make pagerank numpy and scipy private functions (#5772)
- Implement directed edge swap (#5663)
- Update relabel.py to preserve node order (#5258)
- Modify DAG example to show topological layout. (#5835)
- Add docstring example for self-ancestors/descendants (#5802)
- Update precommit linters (#5839)
- remove to/from_scipy_sparse_matrix (#5779)
- Clean up from PR #5779 (#5841)
- Corona Product (#5223)
- Add direct link to github networkx org sponsorship (#5843)
- added examples to efficiency_measures.py (#5643)
- added examples to regular.py (#5642)
- added examples to degree_alg.py (#5644)
- Add docstring examples for triads functions (#5522)
- Fix docbuild warnings: is_string_like is removed and indentation in corona product (#5845)
- Use py_random_state to control randomness of random_triad (#5847)
- Remove OrderedGraphs (#5813)
- Drop NumPy 1.19 (#5856)
- Speed up unionfind a bit by not adding root node in the path (#5844)
- Minor doc fixups (#5868)
- Attempt to reverse slowdown from hasattr needed for cached_property (#5836)
- make lazy_import private and remove its internal use (#5878)
- strategy_saturation_largest_first now accepts partial colorings (#5888)
- Add weight distance metrics (#5305)
- docstring updates for [`union`](../reference/algorithms/generated/networkx.algorithms.operators.binary.union.md), [`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html), and [`compose`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.compose.html) (#5892)
- Update precommit hooks (#5923)
- Remove old Appveyor cruft (#5924)
- signature change for `node_link` functions: for issue #5787 (#5899)
- Replace LCA with naive implementations (#5883)
- Bump nodelink args deprecation expiration to v3.2 (#5933)
- Update mapping logic in [`relabel_nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.relabel.relabel_nodes.html) (#5912)
- Update pygraphviz (#5934)
- Further improvements to strategy_saturation_largest_first (#5935)
- Arf layout (#5910)
- [ENH] Find and verify a minimal D-separating set in DAG (#5898)
- Add Mehlhorn Steiner approximations (#5629)
- Preliminary VF2++ Implementation (#5788)
- Minor docstring touchups and test refactor for [`is_path`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_path.html) (#5967)
- Switch to relative import for vf2pp_helpers. (#5973)
- Add vf2pp_helpers subpackage to wheel (#5975)
- Enhance biconnected components to avoid indexing (#5974)
- Update mentored projects list (#5985)
- Add concurrency hook to cancel jobs on new push. (#5986)
- Make all.py generator friendly (#5984)
- Only run scheduled pytest-randomly job in main repo. (#5993)
- Fix steiner tree test (#5999)
- Update doc requirements (#6008)
- VF2++ for Directed Graphs (#5972)
- Fix defect and update docs for MappedQueue, related to gh-5681 (#5939)
- Update pydata-sphinx-theme (#6012)
- Update numpydoc (#6022)
- Fixed test for average shortest path in the case of directed graphs (#6003)
- Update deprecations after 3.0 dep sprint (#6031)
- Use scipy.sparse array datastructure (#6037)
- Designate 3.0b1 release
- Bump release version
- Use org funding.yml
- Update which flow functions support the cutoff argument (#6085)
- Update GML parsing/writing to allow empty lists/tuples as node attributes (#6093)
- Warn on unused visualization kwargs that only apply to FancyArrowPatch edges (#6098)
- Fix weighted MultiDiGraphs in DAG longest path algorithms + add additional tests (#5988)
- Circular center node layout (#6114)
- Fix doc inconsistencies related to cutoff in connectivity.py and disjoint_paths.py (#6113)
- Remove deprecated maxcardinality parameter from min_weight_matching (#6146)
- Remove deprecated `find_cores` (#6139)
- Remove deprecated project function from bipartite package. (#6147)
- Improve test coverage for voterank algorithm (#6161)
- plugin based backend infrastructure to use multiple computation backends (#6000)
- Undocumented parameters in dispersion (#6183)
- Swap.py coverage to 100 (#6176)
- Improve test coverage for current_flow_betweenness module (#6143)
- Completed Testing in community.py resolves issue #6184 (#6185)
- Added an example to algebraic_connectivity (#6153)
- Add ThinGraph example to Multi*Graph doc_strings (#6160)
- Fix defect in eulerize, replace reciprocal edge weights (#6145)
- For issue #6030 Add test coverage for algorithms in beamsearch.py (#6087)
- Improve test coverage expanders stochastic graph generators (#6073)
- Update developer requirements (#6194)
- Designate 3.0rc1 release
- Bump release version
- Tests added in test_centrality.py (#6200)
- add laplacian_spectrum example (#6169)
- PR for issue #6033 Improve test coverage for algorithms in betweenness_subset.py #6033 (#6083)
- Di graph edges doc fix (#6108)
- Improve coverage for core.py (#6116)
- Add clear edges method as a method to be frozen by nx.freeze (#6190)
- Adds LCA test case for self-ancestors from gh-4458. (#6218)
- Minor Python 2 cleanup (#6219)
- Add example laplacian matrix (#6168)
- Revert 6219 and delete comment. (#6222)
- fix wording in error message (#6228)
- Rm incorrect test case for connected edge swap (#6223)
- add missing `seed` to function called by [`connected_double_edge_swap`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.swap.connected_double_edge_swap.html) (#6231)
- Hide edges with a weight of None in A*. (#5945)
- Add dfs_labeled_edges reporting of reverse edges due to depth_limit. (#6240)
- Warn users about duplicate nodes in generator function input (#6237)
- Re-enable geospatial examples (#6252)
- Draft 3.0 release notes (#6232)
- Add 2.8.x release notes (#6255)
- doc: clarify allowed `alpha` when using nx.draw_networkx_edges (#6254)
- Add a contributor (#6256)
- Allow MultiDiGraphs for LCA (#6234)
- Update simple_paths.py to improve readability of the BFS. (#6273)
- doc: update documentation when providing an iterator over current graph to add/remove_edges_from. (#6268)
- Fix bug vf2pp is isomorphic issue 6257 (#6270)
- Improve test coverage for Eigenvector centrality (#6227)
- Bug fix in swap: directed_edge_swap and double_edge_swap (#6149)
- Adding a test to verify that a NetworkXError is raised when calling n… (#6265)
- Pin to sphinx 5.2.3 (#6277)
- Update pre-commit hooks (#6278)
- Update GH actions (#6280)
- Fix links in release notes (#6281)
- bug fix in smallworld.py: random_reference and lattice_reference (#6151)
- [DOC] Follow numpydoc standard in barbell_graph documentation (#6286)
- Update simple_paths.py: consistent behaviour for [`is_simple_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.simple_paths.is_simple_path.html) when path contains nodes not in the graph. (#6272)
- Correctly point towards 2.8.8 in release notes (#6298)
- Isomorphism improve documentation (#6295)
- Improvements and test coverage for `line.py` (#6215)
- Fix typo in Katz centrality comment (#6310)
- Broken link in isomorphism documentation (#6296)
- Update copyright years to 2023 (#6322)
- fix warnings for make doctest (#6323)
- fix whitespace issue in test_internet_as_graph (#6324)
- Create a Tikz latex drawing feature for networkx (#6238)
- Fix docstrings (#6329)
- Fix documentation deployment (#6330)
- Fix links to migration guide (#6331)
- Fix links to migration guide (#6331)
- Fix typo in readme file (#6312)
- Fix typos in the networkx codebase (#6335)
- Refactor vf2pp modules and test files (#6334)

## 기여자

- 0ddoe_s
- Abangma Jessika
- Adam Li
- Adam Richardson
- Ali Faraji
- Alimi Qudirah
- Anurag Bhat
- Ben Heil
- Brian Hou
- Casper van Elteren
- danieleades
- Dan Schult
- ddelange
- Dilara Tekinoglu
- Dimitrios Papageorgiou
- Douglas K. G. Araujo
- Erik Welch
- George Watkins
- Guy Aglionby
- Isaac Western
- Jarrod Millman
- Jim Kitchen
- Juanita Gomez
- Kevin Brown
- Konstantinos Petridis
- ladykkk
- Lucas H. McCabe
- Ludovic Stephan
- Lukong123
- Matt Schwennesen
- Michael Holtz
- Morrison Turnansky
- Mridul Seth
- nsengaw4c
- Okite chimaobi Samuel
- Paula Pérez Bianchi
- Radoslav Fulek
- reneechebbo
- Ross Barnowski
- Sebastiano Vigna
- stevenstrickler
- Sultan Orazbayev
- Tina Oberoi
