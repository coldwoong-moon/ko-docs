<!-- 원문: https://networkx.org/documentation/stable/release/release_2.7.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.7

릴리스 날짜: 2022년 2월 28일

Python 3.8, 3.9, 3.10을 지원합니다

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 7개월 동안 33명의 기여자가 166개가 넘는 풀 리퀘스트로 작업한 결과입니다. 주요 내용은 다음과 같습니다.

경고

버그 수정으로 인해 [`weisfeiler_lehman_graph_hash`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graph_hashing.weisfeiler_lehman_graph_hash.html)의 출력에서 관찰되는 해시 값이 버전 2.7에서 바뀌었습니다. 자세한 내용은 [gh-4946](https://github.com/networkx/networkx/pull/4946#issuecomment-914623654)를 참고하세요. 따라서 서로 다른 버전의 NetworkX(즉 버전 2.7 이전과 이후)로 계산한 같은 그래프의 해시를 비교하면 동형 검사가 잘못 실패할 수 있습니다(동형인 그래프의 Weisfeiler-Lehman 해시는 항상 일치합니다). 업그레이드할 때 저장해 둔 그래프 해시가 있다면 다시 계산하는 것을 권장합니다.

- Python 3.7 지원을 중단했습니다.
- 비대칭 외판원 문제를 푸는 Asadpour 알고리즘 [`asadpour_atsp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.asadpour_atsp.html)를 추가했습니다.
- Louvain 커뮤니티 탐지 알고리즘 [`louvain_communities`](../reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_communities.md#networkx.algorithms.community.louvain.louvain_communities "networkx.algorithms.community.louvain.louvain_communities")와 [`louvain_partitions`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_partitions.html)를 추가했습니다.
- [`numpy.matrix`](https://numpy.org/doc/stable/reference/generated/numpy.matrix.html) 클래스의 내부 사용을 모두 제거하고, [`numpy.matrix`](https://numpy.org/doc/stable/reference/generated/numpy.matrix.html) 인스턴스를 반환하는 모든 함수에 [`FutureWarning`](../../python/builtins/exceptions.md#FutureWarning "(in Python v3.15)")을 추가했습니다. NetworkX 3.0에서 [`numpy.matrix`](https://numpy.org/doc/stable/reference/generated/numpy.matrix.html) 클래스는 2차원 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html) 인스턴스로 대체됩니다.
- `scipy.sparse` 배열 인터페이스 지원을 추가했습니다. 여기에는 [`to_scipy_sparse_array`](../reference/generated/networkx.convert_matrix.to_scipy_sparse_array.md#networkx.convert_matrix.to_scipy_sparse_array "networkx.convert_matrix.to_scipy_sparse_array")와 [`from_scipy_sparse_array`](../reference/generated/networkx.convert_matrix.from_scipy_sparse_array.md#networkx.convert_matrix.from_scipy_sparse_array "networkx.convert_matrix.from_scipy_sparse_array")가 포함됩니다. NetworkX 3.0에서는 `scipy.sparse`에 대한 기본 인터페이스로 희소 배열이 희소 행렬을 대체합니다. 새 코드에서는 행렬용 함수 대신 `to_scipy_sparse_array`와 `from_scipy_sparse_array`를 사용해야 합니다. 또한 현재 희소 행렬을 반환하는 많은 함수가 이제 NetworkX 3.0에서는 희소 배열을 반환할 것임을 알리는 [`FutureWarning`](../../python/builtins/exceptions.md#FutureWarning "(in Python v3.15)")을 발생시킵니다.
- [`to_numpy_array`](../reference/generated/networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")에 일반적인 dtype 지원을 추가했습니다. 이로써 복소수 가중치가 있는 인접 행렬과 같은 일반적인 속성을 지원합니다. 또한 다중 그래프의 가중치를 처리할 때 `mean`이나 `median`과 같은 일반적인 축소 함수도 지원합니다. 끝으로 구조화된 dtype도 지원하여 여러 속성을 가진 인접 행렬을 만들 수 있으며, 이는 덜 일반적인 `to_numpy_recarray`를 대체합니다.
- 다중 그래프에서 매개 중심성을 계산하는 기능을 추가했습니다.
- `greedy_modularity_communities`에 유향 그래프와 다중 그래프 지원을 추가했습니다.

## GSoC PR

네 개의 Google Summer of Code 프로젝트의 작업을 추가했습니다.

- **[Louvain community detection algorithm](https://github.com/networkx/networkx/pull/4929)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@z3y50n](https://github.com/z3y50n/)
    - 제안서 링크: [GSoC 2021: Community Detection Algorithms](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2021-Community-Detection-Algorithms.pdf)
- **[Asadpour algorithm for directed travelling salesman problem](https://github.com/networkx/networkx/pull/4740)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@mjschwenne](https://github.com/mjschwenne/)
    - 제안서 링크: [GSoC 2021: Asadpour algorithm](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2021-Asadpour-Asymmetric-Traveling%20Salesman-Problem.pdf)
- **교육용 노트북: [Directed acyclic graphs and topological sort](https://github.com/networkx/nx-guides/pull/44)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@vdshk](https://github.com/vdshk)
- **교육용 노트북: [Graph assortativity](https://github.com/networkx/nx-guides/pull/42) 및 [Network flow analysis and Dinitz algorithm](https://github.com/networkx/nx-guides/pull/46)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@harshal-dupare](https://github.com/harshal-dupare/)

## 개선

- [[#4740](https://github.com/networkx/networkx/pull/4740)] 비대칭 외판원 문제를 푸는 Asadpour 알고리즘을 추가합니다.
- [[#4897](https://github.com/networkx/networkx/pull/4897)] `nx.is_matching`, `nx.is_maximal_matching`, `nx.is_perfect_matching`의 유효성 검사와 성능을 개선합니다.
- [[#4924](https://github.com/networkx/networkx/pull/4924)] `nx.common_neighbor_centrality`를 계산할 때 연결되지 않은 그래프의 처리를 수정합니다.
- [[#4929](https://github.com/networkx/networkx/pull/4929)] Louvain 커뮤니티 탐지를 추가합니다.
- [[#4946](https://github.com/networkx/networkx/pull/4946)] Weisfeiler-Lehman 해싱 방식의 부분 그래프 해싱을 추가합니다.
- [[#4950](https://github.com/networkx/networkx/pull/4950)] 원하는 커뮤니티 수를 찾으면 탐색을 끝내는 `n_communities` 매개변수를 `greedy_modularity_communities`에 추가합니다.
- [[#4965](https://github.com/networkx/networkx/pull/4965)]과 [[#4996](https://github.com/networkx/networkx/pull/4996)] `greedy_modularity_communities`에서 레이블을 다시 붙인 노드의 처리를 수정합니다.
- [[#4976](https://github.com/networkx/networkx/pull/4976)] 다중 그래프를 위한 매개 중심성을 추가합니다.
- [[#4999](https://github.com/networkx/networkx/pull/4999)] 유향 그래프에 대한 `degree_assortativity_coefficient`를 수정합니다.
- [[#5007](https://github.com/networkx/networkx/pull/5007)] `greedy_modularity_communities`에 유향 그래프와 다중 그래프 지원을 추가합니다.
- [[#5017](https://github.com/networkx/networkx/pull/5017)] `descendants`와 `ancestors`의 구현과 문서를 개선합니다.
- [[#5019](https://github.com/networkx/networkx/pull/5019)] 유향 비순환 그래프 모듈의 문서와 테스트를 개선합니다.
- [[#5029](https://github.com/networkx/networkx/pull/5029)] `descendants_at_distance`의 문서와 테스트를 개선합니다.
- [[#5032](https://github.com/networkx/networkx/pull/5032)] `complement_edges`의 성능을 개선합니다.
- [[#5045](https://github.com/networkx/networkx/pull/5045)] `geometric_edges`를 `nx` 네임스페이스에 추가합니다.
- [[#5051](https://github.com/networkx/networkx/pull/5051)] `read_edgelist`로 데이터를 읽을 때 주석 문자를 지원합니다.
- [[#5052](https://github.com/networkx/networkx/pull/5052)] `transitive_closure`의 성능을 개선하고 무향 그래프와 다중 그래프 지원을 추가합니다.
- [[#5058](https://github.com/networkx/networkx/pull/5058)] GraphML 형식으로 데이터를 쓸 때의 예외 처리를 개선합니다.
- [[#5065](https://github.com/networkx/networkx/pull/5065)] `greedy_modularity_communities`에서 부동소수점 가중치와 해상도 값 지원을 개선합니다.
- [[#5077](https://github.com/networkx/networkx/pull/5077)] 유향 그래프에 대한 `fast_gnp_random_graph`의 간선 확률을 수정합니다.
- [[#5086](https://github.com/networkx/networkx/pull/5086)] `lowest_common_ancestors`의 결함을 수정합니다.
- [[#5089](https://github.com/networkx/networkx/pull/5089)] 가중 그래프에서 음의 사이클을 찾는 `find_negative_cycle`을 추가합니다.
- [[#5099](https://github.com/networkx/networkx/pull/5099)] 이항 연산자의 문서와 테스트를 개선합니다.
- [[#5104](https://github.com/networkx/networkx/pull/5104)] `vertex_cover`에 자기 루프 간선 지원을 추가하고 성능을 개선합니다.
- [[#5121](https://github.com/networkx/networkx/pull/5121)] `*_all` 이항 연산자의 성능을 개선합니다.
- [[#5131](https://github.com/networkx/networkx/pull/5131)] DiGraph의 간선을 그릴 때 `edge_style`에 스타일의 리스트를 사용할 수 있게 합니다.
- [[#5139](https://github.com/networkx/networkx/pull/5139)] `scipy.sparse` 배열 인터페이스 지원을 추가합니다.
- [[#5144](https://github.com/networkx/networkx/pull/5144)] `node_classification` 함수의 가독성을 개선합니다.
- [[#5145](https://github.com/networkx/networkx/pull/5145)] Python 3.8에 추가된 [`math.hypot`](../../python/library/math.md#math.hypot "(in Python v3.15)")을 도입합니다.
- [[#5153](https://github.com/networkx/networkx/pull/5153)] 숫자가 아닌 노드가 있는 그래프에 대한 `multipartite_layout`을 수정합니다.
- [[#5154](https://github.com/networkx/networkx/pull/5154)] 간선을 그릴 때 `arrowsize`에 화살표 크기의 리스트를 사용할 수 있게 합니다.
- [[#5172](https://github.com/networkx/networkx/pull/5172)] 노드 집합만 포함하는 극대 클리크를 찾을 수 있도록 `find_cliques`에 `nodes` 키워드 인수를 추가합니다.
- [[#5197](https://github.com/networkx/networkx/pull/5197)] 고급 인덱싱으로 `resistance_distance`를 개선합니다.
- [[#5216](https://github.com/networkx/networkx/pull/5216)] `omega()`를 발표된 알고리즘에 더 가깝게 만듭니다. 값이 조금 바뀝니다. `niter` 매개변수의 기본값은 `lattice_reference()`에서 1->5로, `omega`에서 100->5로 바뀝니다.
- [[#5217](https://github.com/networkx/networkx/pull/5217)] `betweenness_centrality`의 성능과 가독성을 개선합니다.
- [[#5232](https://github.com/networkx/networkx/pull/5232)] 양방향 Dijkstra 알고리즘에 [`None`](../../python/builtins/constants.md#None "(in Python v3.15)") 간선 가중치 지원을 추가합니다.
- [[#5247](https://github.com/networkx/networkx/pull/5247)] 커뮤니티 탐지를 위한 비동기 레이블 전파 알고리즘 `asyn_lpa_communities`의 성능을 개선합니다.
- [[#5250](https://github.com/networkx/networkx/pull/5250)] `to_numpy_array`에 일반적인 dtype 지원을 추가합니다.
- [[#5285](https://github.com/networkx/networkx/pull/5285)] 원래 논문의 가중 버전으로 갱신하여 `karate_club_graph`를 개선합니다.
- [[#5287](https://github.com/networkx/networkx/pull/5287)] `json_graph`의 입력 유효성 검사를 개선합니다.
- [[#5288](https://github.com/networkx/networkx/pull/5288)] `strongly_connected_components`의 성능을 개선합니다.
- [[#5324](https://github.com/networkx/networkx/pull/5324)] `to_numpy_array`에 구조화된 dtype 지원을 추가합니다.
- [[#5336](https://github.com/networkx/networkx/pull/5336)] 난수 생성을 위한 [`numpy.random.Generator`](https://numpy.org/doc/stable/reference/random/generator.html#numpy.random.Generator) 인터페이스 지원을 추가합니다.

## API 변경 사항

- [`rescale_layout_dict`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.rescale_layout_dict.html)가 반환하는 딕셔너리의 값은 이제 튜플이 아니라 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html) 객체입니다. 이로써 `rescale_layout_dict`의 반환 유형이 다른 모든 레이아웃 함수와 일관됩니다.
- NetworkX 3.0에서 반환 유형이 `numpy.matrix` 객체에서 `numpy.ndarray`로 바뀔 것임을 알리는 `FutureWarning`을 `google_matrix`에 추가했습니다.
- NetworkX 3.0에서 반환 유형이 `numpy.matrix` 객체에서 `numpy.ndarray` 객체로 바뀔 것임을 알리는 `FutureWarning`을 `attr_matrix`에 추가했습니다.
- `is_*_matching` 함수는 이제 어떤 간선에든 G에 없는 노드가 있으면 예외를 발생시킵니다.

## 사용 중단

- [[#5055](https://github.com/networkx/networkx/pull/5055)] `random_state` 별칭을 사용 중단하고 `np_random_state`를 사용하도록 합니다.
- [[#5114](https://github.com/networkx/networkx/pull/5114)] `union`의 `name` 키워드 인수는 사용되지 않으므로 사용 중단합니다.
- [[#5143](https://github.com/networkx/networkx/pull/5143)] `euclidean`을 사용 중단하고 `math.dist`를 사용하도록 합니다.
- [[#5166](https://github.com/networkx/networkx/pull/5166)] `node_classification`의 `hmn`과 `lgc` 모듈을 사용 중단합니다.
- [[#5262](https://github.com/networkx/networkx/pull/5262)] `to_scipy_sparse_matrix`와 `from_scipy_sparse_matrix`를 사용 중단하고 각각 `to_scipy_sparse_array`와 `from_scipy_sparse_array`를 사용하도록 합니다.
- [[#5283](https://github.com/networkx/networkx/pull/5283)] `networkx.generators.small` 모듈의 `make_small_graph`와 `make_small_undirected_graph`를 사용 중단합니다.
- [[#5330](https://github.com/networkx/networkx/pull/5330)] `to_numpy_recarray`를 사용 중단하고 구조화된 dtype을 사용하는 `to_numpy_array`를 쓰도록 합니다.
- [[#5341](https://github.com/networkx/networkx/pull/5341)] 불필요하게 중복된 `info`를 사용 중단합니다.

## 병합된 PR

모두 166개의 변경이 커밋되었습니다.

- Support `comments=None` in read/parse edgelist (#5051)
- Add see also refs to de/stringizers in gml docstrings. (#5053)
- Add weisfeiler lehman subgraph hashing (#4946)
- Deprecate `random_state` decorator (#5055)
- Bug fix for issue #5023 : corner-case bug in single_source_dijkstra (#5033)
- More informative GraphML exceptions (#5058)
- Minor updates to tutorial.rst and add docstring for data method of nodes/edges (#5039)
- Document [`geometric_edges`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.geometric_edges.html) and add it to main namespace (#5045)
- Fix small typo in [`trophic_levels`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.trophic_levels.html) documentation (#5087)
- Refactor [`transitive_closure`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.transitive_closure.html) (#5052)
- Fix fast_gnp_random_graph for directed graphs (issue #3389) (#5077)
- Get number of edges by calling the proper method (#5095)
- Update mentored projects section in docs (#5056)
- Parametrize shortest path node-checking tests. (#5078)
- Create FUNDING.yml
- Deprecate union name param (#5114)
- Update FUNDING.yml
- vertex_cover: Added support for self-loop nodes (#5104)
- Update core dev team (#5119)
- Faster operators in algorithms/operators/all.py (#5121)
- DOC: Add links to proposals for completed projects (#5122)
- Consistent return type in dictionary output of rescale_layout and rescale_layout_dict (#5091)
- Change exception varname e to err (#5130)
- minor tweaks in assortativity docs and code (#5129)
- Allow edge style to be a list of styles for DiGraphs (#5131)
- Add examples and minor documentation refactor for operators/binary.py (#5099)
- Improve random graphs test suite for gnp generators (issue #5092) (#5115)
- Add note about checking for path existence to all_simple_paths. (#5059)
- Fix message of raised exception in decorators. (#5136)
- Refactor linestyle test for FancyArrowPatches. (#5132)
- Drop Py37 (#5143)
- Use math.hypot (#5145)
- Add pyupgrade to pre-commit (#5146)
- Test on Python 3.10 (#4807)
- Use black 21.9b0 (#5148)
- Use sphinx 4.2 (#5150)
- Update example requirements (#5151)
- Update nx_pylab drawing edge color and width tests (#5134)
- Refactor node_classification to improve conciseness and readability (#5144)
- Add temporary pyparsing pin to fix CI. (#5156)
- Add option for arrowsize to be a list (#5154)
- List policies (#5159)
- Bugfix for issue 5123 (#5153)
- Test scipy and pandas on py3.10 (#5174)
- Deprecate `hmn` and `lgc` modules from the `node_classification` package (#5166)
- Rm passing ax.transOffset to LineCollection. (#5173)
- Add a function to find the negative cycle using bellman_ford (#5089)
- Add a Q&A to the contributor FAQ about algorithm acceptance policy. (#5177)
- DOC: Fix typo in docs for weighted shortest paths (#5181)
- Revert “Add temporary pyparsing pin to fix CI. (#5156)” (#5180)
- Only compute shortest path lengths when used (#5183)
- Add Mypy type checking infrastructure (#5127)
- xfail pydot tests. (#5187)
- Remove unused internal solver from algebraicconnectivity (#5190)
- Remove check/comment for scipy 1.1 behavior. (#5191)
- Test on Python 3.10 (#5185)
- Add regression test for ancestors/descendants w/ undir. G. (#5188)
- Rm internal function, use advanced indexing instead. (#5197)
- Fix missing import + tests in laplacian fns. (#5194)
- Investigate pre-release test failures (#5208)
- Rm assertion method in favor of assert statements. (#5214)
- Remove unused variable in mycielski.py (#5210)
- used queue instead of ordinary list (#5217)
- Add FutureWarning about matrix->array output to [`google_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.google_matrix.html) (#5219)
- A few `np.matrix` cleanups (#5218)
- Rm internal laplacian in favor of laplacian_matrix. (#5196)
- [MRG] Create plot_subgraphs.py example (#5165)
- Add traveling salesman problem to example gallery (#4874)
- Fixed inconsistent documentation for nbunch parameter in DiGraph.edges() (#5037)
- Compatibility updates from testing with numpy/scipy/pytest rc’s (#5226)
- Replace internal `close` fn with [`math.isclose`](../../python/library/math.md#math.isclose "(in Python v3.15)"). (#5224)
- Fix Python 3.10 deprecation warning w/ int div. (#5231)
- Touchups and suggestions for subgraph gallery example (#5225)
- Use new package name (#5234)
- Allowing None edges in weight function of bidirectional Dijkstra (#5232)
- Add an FAQ about assigning issues. (#5182)
- Update dev deps (#5243)
- Update minor doc issues with tex notation (#5244)
- Minor changes to speed up asynchronous label propagation for community detection. (#5247)
- Docstrings for the small.py module (#5240)
- Use scipy.sparse array datastructure (#5139)
- Update sphinx (#5272)
- Update year (#5273)
- Update extra dependencies (#5263)
- Update gexf website link in documentation (#5275)
- Update numpydoc (#5274)
- Initial setup of lazy_import functions. (#4909)
- Deprecate scipy sparse matrix conversion functions (#5262)
- Fix lowest_common_ancestors (issue #4942) (#5086)
- Make small graph generator node test more specific. (#5282)
- Use from_dict_of_lists instead of make_small_graph in generators.small (#5267)
- Refactor [`to_numpy_array`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_numpy_array.html) with advanced indexing (#5250)
- Fix: Update louvain_partitions for threshold (update mod to new_mod in each level) (#5284)
- Add exception for unconnected graph (#5287)
- Fixing Tarjan’s strongly connected components algorithm implementation to have `O(|E|+|V|)` time complexity instead of `O(|V|^3)`. (#5288)
- Add weights to karate club graph (#5285)
- Fix functions appearing in variables `__all__` but not in docs for NX2.7 (#5289)
- Update to stable version of black (#5296)
- Add FutureWarning to [`attr_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.attrmatrix.attr_matrix.html) to notify users of return type change (#5300)
- DOC: change status to accepted for NXEP2, add resolution (#5297)
- Update test requirements (#5304)
- Update scipy (#5276)
- DOC: Update documentation to include callables for weight argument (#5307)
- Update pygraphviz (#5314)
- Document default dtype in to_numpy_recarray docstring. (#5315)
- Rm unused AbstractSet. (#5317)
- Deprecate `make_small_graph` and `make_small_undirected_graph` (#5283)
- Update `draw_` docstrings with usage examples (#5264)
- More numpy.matrix cleanups for NX2.7 (#5319)
- MAINT: Cleanup assortativity module, remove unused variables (#5301)
- Add informative exception for drawing multiedge labels. (#5316)
- Potential resolution to full paths to functions in docs (#5049)
- MAINT: Cleanup link analysis module, remove unused variables (#5306)
- Use pytest-mpl (#4579)
- Keep omega within [-1, 1] bounds (#5216)
- Add support for finding maximal cliques containing a set of nodes (#5172)
- MAINT: Remove unnecessary helper functions, use inbuilt methods for line graph generator (#5327)
- sampling from dict_keys objects is deprecated. (#5337)
- Add support for [`numpy.random.Generator`](https://numpy.org/doc/stable/reference/random/generator.html#numpy.random.Generator) (#5336)
- Update matching functions for error validation and speed (#4897)
- Update release requirements (#5338)
- Add structured dtypes to [`to_numpy_array`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_numpy_array.html) (#5324)
- Deprecate `to_numpy_recarray` (#5330)
- First pass at 2.7 release notes. (#5342)
- Add pickle and yaml migration info (#5345)
- Deprecate info (#5341)
- Fix pandas warning (#5346)
- Test on 3.11-dev (#5339)
- Designate 2.7rc1 release
- Bump release version
- Update release process (#5348)
- Update mentored project info with the expected time commitment (#5349)
- Use np.random.default_rng in example + other updates. (#5356)
- Remove stuff conda doesn’t support (#5361)
- Fix spiral_layout when equidistant=True (#5354)
- Fix docs (#5364)

## 기여자

- Will Badart
- Ross Barnowski
- Mathieu Bastian
- Martin Becker
- Anutosh Bhat
- Alejandro Candioti
- Divyansh
- Andrew Eckart
- Yossi Eliaz
- Casper van Elteren
- Simone Gasperini
- Daniel Haden
- Leo Klarner
- Andrew Knyazev
- Fabrizio Kuruc
- Paarth Madan
- Jarrod Millman
- Achille Nazaret
- NikHoh
- Sultan Orazbayev
- Dimitrios Papageorgiou
- Aishwarya Ramasethu
- Ryuki
- Katalin Schmidt
- Dan Schult
- Mridul Seth
- Cirus Thenter
- James Trimble
- Vadim
- Hnatiuk Vladyslav
- Aaron Z
- eskountis
- kpberry
