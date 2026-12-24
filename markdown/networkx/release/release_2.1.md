<!-- 원문: https://networkx.org/documentation/stable/release/release_2.1.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.1

릴리스 날짜: 2018년 1월 22일

Python 2.7, 3.4, 3.5, 3.6을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](https://networkx.org/documentation/latest/auto_examples/index.html)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 4개월 동안 37명의 기여자가 75개의 풀 리퀘스트로 작업한 결과입니다. 주요 내용은 다음과 같습니다.

> - DiGraph 간선을 그리는 화살표가 크게 개선되었습니다! 이를 보여 주는 예제도 있습니다.
> - 그래프 생성, 조작, 새 그래프 알고리즘을 위한 12개가 넘는 새 함수
>
>   - Add a large clique size heuristic function (#2830)
>   - Add rooted product function (#2825)
>   - Label Propagation Community Detection (#2821)
>   - Minimum cycle basis (#2823)
>   - Add Mycielski Operator (#2785)
>   - Adds prefix_tree, dag_to_branching, and example. (#2784)
>   - Add inverse_line_graph generator from #2241 (#2782)
>   - Steiner tree and metric closure. (#2252)
>   - Add flow based node and edge disjoint paths. (#2063)
>   - Update geometric networks with new models (#2498)
>   - Graph edit distance (#2729)
>   - Added function for finding a k-edge-augmentation (#2572)
> - 그래프 연산자는 더 이상 G.name을 처리하지 않습니다. `G.graph['name']`에 접근하는 프로퍼티 메커니즘으로는 남아 있지만, 사본, 부분 그래프, 합집합과 그 밖의 그래프 연산에서 이를 갱신하거나 변경하는 것은 사용자의 책임입니다.

## 개선

> - 많은 버그 수정과 문서 변경
> - 특히 부분 그래프의 속도 개선
> - 이름 충돌을 피하기 위해 `**kwds`를 사용하는 함수, 특히 `add_node`의 입력 변수 이름을 변경했습니다.
> - 화살표와 격자 그래프의 스펙트럼 임베딩에 대한 새 예제

## API 변경 사항

- [[#2498](https://github.com/networkx/networkx/pull/2498)] NetworkX 2.1부터 `geographical_threshold_graph`에서 매개변수 `alpha`는 사용 중단되고 사용자 정의할 수 있는 `p_dist` 함수 매개변수로 대체됩니다. `p_dist`를 제공하지 않으면 기본값은 r^-2입니다. 이전 NetworkX 버전의 네트워크를 재현하려면 사용자 정의 함수를 정의해 `p_dist` 매개변수로 전달해야 합니다. 예를 들어 NetworkX 2.0에서 매개변수 `alpha` = 2를 사용했다면, 2.1 이상의 버전에서는 사용자 정의 함수 def custom_dist(r): r**-2를 매개변수 p_dist = custom_dist로 전달하여 동등한 네트워크를 만들 수 있습니다. 이 매개변수 변경에서 부호가 +2에서 -2로 바뀐 점에 유의하세요.
- [[#2554](https://github.com/networkx/networkx/issues/2554)] 유향 그래프와 무향 그래프에서 k-간선 연결 요소와 k-간선 연결 부분 그래프를 찾는 새 알고리즘입니다. k=1과 k=2인 특수한 경우에는 효율적인 구현을 제공합니다. 새 기능은 다음이 제공합니다.

  > [`k_edge_components()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.k_edge_components.html)
  >
  > [`k_edge_subgraphs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.k_edge_subgraphs.html)
- [[#2572](https://github.com/networkx/networkx/issues/2572)] 무향 그래프에서 k-간선 증강을 찾는 새 알고리즘입니다. k=1과 k=2인 특수한 경우에는 효율적인 구현을 제공합니다. 새 기능은 다음이 제공합니다.

  > - [`k_edge_augmentation()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_augmentation.k_edge_augmentation.html)
- [[#2812](https://github.com/networkx/networkx/pull/2812)] `bellman_ford`를 제거했습니다. `bellman_ford_predecessor_and_distance`를 사용하세요.
- [[#2811](https://github.com/networkx/networkx/pull/2811)] `to_pandas_dataframe`과 `from_pandas_dataframe`을 제거했습니다. `to_pandas_adjacency`, `from_pandas_adjacency`, `to_pandas_edgelist`, `from_pandas_edgelist`를 사용하세요.
- [[#2766](https://github.com/networkx/networkx/pull/2766)] random_layout과 spring_layout에 seed 키워드 인수를 추가합니다.
- [[#2776](https://github.com/networkx/networkx/pull/2776)] 스프링 레이아웃에 threshold 옵션을 추가합니다.
- [[#2774](https://github.com/networkx/networkx/pull/2774)] max_weight_matching이 간선의 집합을 반환합니다.
- [[#2753](https://github.com/networkx/networkx/pull/2753)] jit_graph 읽기에 유향 그래프 지원을 추가합니다.
- [[#2788](https://github.com/networkx/networkx/pull/2788)] draw_networkx_nodes에서 노드 테두리 색을 제어합니다.

## 사용 중단

- [[#2819](https://github.com/networkx/networkx/pull/2819)] `connected_component_subgraphs`, `biconnected_component_subgraphs`, `attracting_component_subgraphs`, `strongly_connected_component_subgraphs`, `weakly_connected_component_subgraphs`를 사용 중단합니다. 대신 `[G.subgraph(c) for c in *_components]`를 사용하세요.

## 기여자

- Jack Amadeo
- Boskovits
- Daniel Bradburn
- David Bradway
- Ariel Chinn
- Jon Crall
- Rodrigo Dorantes-Gilardi
- Bradley Ellert
- Adam Erispaha
- Ioannis Filippidis
- ForFer
- Louis Gatin
- Aric Hagberg
- Harry
- Huston Hedinger
- Charles Tapley Hoyt
- James Lamb
- Sanghack Lee
- MD
- Cole MacLean
- Marco
- Jarrod Millman
- Sanggyu Nam
- Viraj Parimi
- Dima Pasechnik
- Richard Penney
- Naresh Peshwe
- Zachary Sailer
- Dan Schult
- Jordi Torrents
- John Wegis
- aparamon
- aweltsch
- gfyoung
- md0000
- mddddd
- talhum

## 병합된 PR

- Update Release Notes for v2.1 (#2839)
- Update release notes (#2838)
- Update copyright (#2837)
- Add a large clique size heuristic function (#2830)
- Remove automatic processing of G.name attribute (#2829)
- Add rooted product function (#2825)
- Label Propagation Community Detection (#2821)
- change variable names to avoid kwargs clobber (#2824)
- Minimum cycle basis (#2823)
- Deprecate component_subgraphs functions (#2819)
- Temporarily disable sphinx doctests (#2818)
- Adjust docs for graph class edge attrib assignment (#2817)
- Add directed graphs support for jit_graph reading (#2753)
- Arrows as a plot example. (#2801)
- Fix bug in len(edges) for self-loops (#2816)
- MRG: Remove `to_pandas_dataframe` and `from_pandas_dataframe` (#2811)
- Fix Pydot tests so works with new version 1.2.4 (#2815)
- MRG: Remove `bellman_ford` (#2812)
- Combine generator modules and tweak docs (#2814)
- Legacy array printing for NumPy 1.14+ (#2810)
- Fix rare structurally forbidden mappings bug. (#2798)
- Digraph Arrows to fix #2757 (#2760)
- use a generic Integral type for parameters check (#2800)
- Control node-border color in draw_networkx_nodes (#2788)
- Add seed keyword argument to random_layout and spring_layout (#2766)
- Add Mycielski Operator (#2785)
- Adds prefix_tree, dag_to_branching, and example. (#2784)
- Add inverse_line_graph generator from #2241 (#2782)
- Add docs for steiner_tree and metric_closure (#2783)
- Steiner tree and metric closure. (#2252)
- Correct docstring for weight parameter (#2781)
- Switch to xcode 7.3 for osx_image in .travis.yml (#2780)
- Change how sparse6 tests filenames (#2779)
- Add flow based node and edge disjoint paths. (#2063)
- Update geometric networks with new models (#2498)
- [WIP] Graph edit distance 2361 (#2729)
- max_weight_matching returns set of edges (#2774)
- Avoid keyword and attribute clash (#2775)
- Add threshold option to spring layout (#2776)
- Fix bug in expected_degree_graph generator (#2773)
- Add support for incomplete partitions in quotient_graph. (#2771)
- Fix SOURCE_DATE_EPOCH ignored bug (#2735) (#2736)
- Makes write_graph6 less memory-intensive. (#2299)
- all_simple_paths should not return cycles. Fix issue #2762 (#2770)
- Fix typo in write_gml and add test (#2769)
- Fix bug and add checks for non-convergent fiedler_vector (#2681)
- Dictionary comprehensions from #1700 merged conflicts (#2768)
- Fix 2763: Typo `furether` in networkx tutorial documentation (#2764)
- Fix #2726: ensure add_path to add the first node (#2759)
- a minor correction in docs (#2751)
- Speedups for subgraph and copy methods (#2744)
- fix typo in tutorial (#2746)
- Expand documentation regarding strong connectivity (#2732)
- Correct when we raise NetworkXNotImplemented (#2731)
- removed list conversion from _triangles_and_degree_iter (#2725)
- nx_shp fixes (#2721)
- removed reference to create_using from union docs (#2722)
- Copy graph in transitive closure algorithm. (#2718)
- Fix dag_longest_path bug (#2703)
- Fix for inter_community_edges (#2713)
- Fix shortest_simple_paths. Issue #2427 (#2712)
- Update migration_guide_from_1.x_to_2.0.rst (#2694)
- mention `doc.txt` in `requirements/README.md` (#2699)
- docs(centrality/dispersion): updating contributor email address (#2698)
- Fixes bug #2503 by removing arrow labels (#2696)
- Add example of spectral embedding of the grid graph (#2690)
- Fix create_using of nx.from_pandas_adjacency() (#2693)
- Added function for finding a k-edge-augmentation (#2572)
- rm arg `strict` from function [`networkx.drawing.nx_pydot.to_pydot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.to_pydot.html) (#2672)
- Fixed problem parsing graphml with nodes in groups (#2644)
- Remove unused imports (#2653)
- Improve subgraph node iteration (#2687)
- Added Kamada-Kawai functions to Sphinx documentation (#2680)
- unpacked dict to provide kwargs when creating nodes from shapefiles (#2678)
- Fix typo in documentation (#2677)
