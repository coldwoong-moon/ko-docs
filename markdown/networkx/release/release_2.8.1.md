<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.1.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.1

릴리스 날짜: 2022년 5월 18일

Python 3.8, 3.9, 3.10을 지원합니다

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 개선

- [`has_eulerian_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.euler.has_eulerian_path.html)에서 유향 그래프를 처리하는 방식을 변경했습니다. 예전에는 고립 노드, 즉 차수가 0인 노드가 있는 그래프도 오일러 경로를 가질 수 있었습니다. 반면 무향 그래프에서는 [`has_eulerian_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.euler.has_eulerian_path.html)가 고립 노드를 허용하지 않습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> G = nx.DiGraph([(0, 1), (1, 2), (2, 0)])
  >>> G.add_node(3)
  >>> nx.has_eulerian_path(G)
  ```

  예전에는 위 코드 조각이 [`True`](../../python/builtins/constants.md#True "(in Python v3.15)")를 만들고 아래 코드 조각이 [`False`](../../python/builtins/constants.md#False "(in Python v3.15)")를 만들었습니다.

  ```python
  >>> G = nx.Graph([(0, 1), (1, 2), (2, 0)])
  >>> G.add_node(3)
  >>> nx.has_eulerian_path(G)
  ```

  이 변경으로 메서드가 고립 노드를 허용하지 않게 되어 무향 그래프와 유향 그래프 타입에서 일관되게 동작합니다. (이제 두 예제 모두 [`False`](../../python/builtins/constants.md#False "(in Python v3.15)")를 만듭니다.)
- [`is_bipartite_node_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.is_bipartite_node_set.html)은 이제 검사하는 노드가 서로 다르지 않으면 예외를 발생시킵니다(이전에는 결과에 영향을 주지 않았습니다). 이는 노드 집합을 다른 이분 그래프 알고리즘에 사용할 때 예상치 못한 동작을 피하기 위한 것입니다. 예를 들어 [`weighted_projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.weighted_projected_graph.html)에서 잘못된 결과가 나옵니다.

## 병합된 PR

총 52개의 변경 사항이 커밋되었습니다.

- 릴리스 노트를 수정했습니다
- Bump release version
- Change default value of arrowstyle for undirected graphs (#5514)
- added edge labels in weighted graph (#5521)
- Added examples in is_forest() and is_tree() (#5524)
- a hack to force self edges to be ignored on the first node inspected (#5516)
- De-Regression: eagerly evaluate not_implemented_for in decorated generators (#5537)
- Improve documentation of PlanarEmbedding class (#5523)
- PlanarEmbedding in autosummary instead of autoclass. (#5548)
- Added examples in tournament and tree functions (#5536)
- Fixup PlanarEmbedding See Also (#5556)
- Fix min_edge_cover in special cases (#5538) and correct documentation (#5549)
- Add is_planar function. Solves issue #5109 (#5544)
- Improve bridges documentation (#5519)
- fix greedy_modularity when multiple components exist. (#5550)
- Fix issue probably-meant-fstring found at <https://codereview.doctor> (#5574)
- MAINT: Fix sphinx build errors and warnings (#5571)
- replace induced_subgraph example with directly relevant example (#5576)
- Add examples to compose operation (#5583)
- Fix reference in label_propagation_communities docstring (#5588)
- Use sets instead of lists for collecting flowfuncs in tests. (#5589)
- Update .degree() docs: outdated return type (#5529)
- Update numpydoc (#5580)
- Add a space in an error (#5601)
- improve docstring for read_doc, see issue #5604 (#5605)
- Cache [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html) property on Graph (#5600)
- Fixes #5403: Errors on non-distinct bipartite node sets (#5442)
- Added documentation for branching_weight() solving issue #5553 (#5558)
- Distance measures example (#5608)
- Corrected the documentation of find_negative_cycle() solving issue #5610 (#5613)
- Added examples in connected and strongly connected functions (#5559)
- Update GH actions (#5622)
- Remove `_mat_spect_approx` in favor of simpler procedure (#5624)
- Replace np.flip with indexing in layouts. (#5623)
- Cache edges, degree, adj properties of Graph classes (#5614)
- Disallow isolated nodes for Eulerian Path (#5616)
- Fix triadic census (#5575)
- Adjust the usage of nodes_or_number decorator (#5599)
- Use new ubuntu LTS release (#5630)
- Build docs with Py 3.9 (#5632)
- added example on moral graph (#5633)
- Added examples in weakly_connected.py (#5593)
- 2.8.1rc1 릴리스로 지정했습니다
- Bump release version
- Rm unnecessary input validation from moral_graph. (#5638)
- DOC: fix up links, remove references to directed graphs, add proper cites (#5635)
- Added example under unary operators (#5625)
- Added docstring examples to matching functions (#5617)
- doc: fix typos in docstring and comment (#5647)
- DOC: remove note re: nonexistent param (#5648)
- added examples to covering.py (#5646)
- added examples on chain decomposition (#5641)
- Fix typo (#5652)

## 기여자

- William Allen
- Ross Barnowski
- Kelly Boothby
- Brit
- Guillem Francès
- Brian A. Heckman
- Horst JENS
- Lukong123
- Jarrod Millman
- Omkaar
- Dan Schult
- Mridul Seth
- Nikita Sharma
- Tatsuya Shimoda
- Dilara Tekinoglu
- Stefan van der Walt
- Aaron Z
- code-review-doctor
- danielolsen
- sheldonkhall
