<!-- 원문: https://networkx.org/documentation/stable/release/release_2.4.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.4

릴리스 날짜: 2019년 10월 16일

Python 3.5, 3.6, 3.7, 3.8을 지원합니다. Python 3.5를 지원하는 마지막 릴리스입니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](https://networkx.org/documentation/latest/auto_examples/index.html)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 기여자 67명이 6개월 동안 작업한 200개가 넘는 커밋의 결과입니다. 주요 내용은 다음과 같습니다.

- 1.x의 사용 중단된 코드를 제거했습니다
- Python 3.8 지원
- 테스트에 pytest를 사용하도록 전환했습니다
- Python 3.5를 지원하는 마지막 릴리스입니다

새 함수:

- 무게중심(barycenter) 함수
- Bethe Hessian 행렬 함수
- 오일러 경로 메서드
- 그룹 중심성 측도
- 부분 그래프 단사 동형(monomorphism)
- k-truss 알고리즘
- 양파 분해(onion decomposition)
- 저항 거리
- 성상 삼중체
- 비무작위성 측도
- 선형 prufing
- 최소 가중 이분 매칭
- 점진적 근접 중심성
- ISMAGS 부분 그래프 동형 알고리즘
- 그래프의 코달 그래프 만들기

새 생성기

- 이항 트리 생성기
- 유향 결합 차수 생성기
- 무작위 인터넷 AS 그래프 생성기

레이아웃의 새 기능

- 나선형 노드 레이아웃 루틴
- 3d 레이아웃 지원

## 개선

- 평균 최단 경로에서 Floyd-Warshall 방법을 사용할 수 있습니다
- GML, GEXF, GraphML의 읽기/쓰기를 개선했습니다
- jit_graph의 입력으로 문자열이나 json 객체를 허용합니다
- 더 많은 곳에서 리스트 대신 numpy.array 입력을 허용하려고 시도합니다
- 더 빠른 강한 연결 요소
- 더 빠른 Floyd-Warshall 최적화
- 더 빠른 전역 효율성
- 더 빠른 추이 폐쇄
- unionfind, betweenness_subset, lexico-topo-sort, A*, inverse_line_graph, 비동기 레이블 전파, 간선 리스트 읽기, Gomory-Hu 흐름 방법, label_propagation, partial_duplication, 셸에 노드가 1개인 shell_layout, from_pandas_edgelist를 수정했습니다
- 문서 개선 및 수정

## API 변경 사항

유틸리티 함수 is_list_of_ints가 is_bunch_of_ints로 바뀌었으며, 이제 isinstance(_, int) 대신 int(item)==item을 검사합니다. 따라서 예를 들어 값이 정수인 부동소수점 수도 허용합니다.

정숫값의 컨테이너를 정수 리스트로 변환하는 유틸리티 make_list_of_ints를 추가했습니다

## 사용 중단

제거된 함수(NetworkX 2.1에서 사용 중단으로 표시됨):

- attracting_component_subgraphs
- connected_component_subgraphs
- weakly_connected_component_subgraphs
- strongly_connected_component_subgraphs
- biconnected_component_subgraphs
- 부분 그래프를 얻는 방법은 요소(component) 함수의 문서를 참고하세요.

제거된 그래프 객체 메서드(2.1에서 사용 중단으로 표시됨)

- G.add_path
- G.add_cycle
- G.add_star
- G.nodes_with_selfloops
- G.number_of_selfloops
- G.selfloop_edges
- 이들은 이제 NetworkX 함수입니다. 예: nx.add_star(G, 5)
- G.node –> G.nodes를 사용하세요
- G.fresh_copy –> G.__class__를 사용하세요

graphview 함수의 이전 이름을 제거했습니다.

- ReverseView
- SubGraph
- SubMultiGraph
- SubMultiDiGraph
- SubDiGraph
- GraphView
- DiGraphView
- MultiGraphView
- MultiDiGraphView
- MultiReverseView
- reverse_view, subgraph_view, generic_graph_view를 사용하세요.

## 병합된 PR

총 205개의 변경 사항이 커밋되었습니다.

- Bump release version
- algorithms/traversal/edgebfs name fix (#3397)
- Add see also links (#3403)
- Add the reference for the Harary graph generators (#3407)
- typo: swap source and target (#3413)
- Fix spring_layout bug with fixed nodes (#3415)
- Move LFR_benchmark to generators (#3411)
- Add barycenter algorithm (#2939)
- Add bethe hessian matrix (#3401)
- Binomial trees generator (#3409)
- Fix edge_color inconsistency with node_color and description. (#3395)
- Adding module for group centrality measures (#3421)
- Improve edgelist See Also (#3423)
- Typo fix (#3424)
- Add doc warning about self-loops for adamic_adar_index (#3427)
- Fix UnionFind set extraction (#3224)
- add required argument to [`write_graphml`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graphml.write_graphml.html) example (#3429)
- Fix centrality betweenness subset (#3425)
- Add two versions of Simrank similarity (#3222)
- 오타를 수정했습니다
- Merge pull request #3436 from nandahkrishna/fix-typo-betweenness-centrality-subset-test
- Reorder and complete doc (#3438)
- added topo_order parameter to functions that rely on topological_sort (#3447)
- Implemented subgraph monomorphism (#3435)
- Set seed in random_degree_sequence_graph docstring test (#3451)
- Replace cb.iterable with np.iterable (#3458)
- don’t remove ticks of other pyplot axes (#3476)
- Fix typo in “G>raph Modelling Language” (#3468)
- Naive k-truss algorithm implementation. (#3462)
- Adding onion decomposition (#3461)
- New Feature - Resistance Distance (#3385)
- No multigraphs for betweenness (#3454)
- 휠은 python 3 전용입니다
- Fix deprecation warning with Python 3.7 (#3487)
- Fix dfs_preorder_nodes docstring saying “edges” instead of “nodes” (#3484)
- Added group closeness and group degree centralities (#3437)
- Fixed incorrect docs (#3495)
- Fixes Issue #3493 - Bug in lexicographical_topological_sort() (#3494)
- AT-free graph recognition (#3377)
- Update introduction.rst (#3504)
- Full join operation and cograph generator (#3503)
- Optimize the strongly connected components algorithm. (#3516)
- Adding non-randomness measures for graphs (#3515)
- Added safeguards (input graph G) for non-randomness measures (#3526)
- Optimize the strongly connected components algorithm - Take 2 (#3519)
- Small fix for bug found @ issue #3524 (#3529)
- Restore checking PyPy3 (#3514)
- Linear prufer coding (#3535)
- Fix inverse_line_graph. (#3507)
- Fix A* returning wrong solution (#3508)
- Implement minimum weight full matching of bipartite graphs (#3527)
- Get chordal graph for #1054 (#3353)
- Faster transitive closure computation for DAGs (#3445)
- Write mixed-type attributes correctly in write_graphml_lxml (#3536)
- Fixes some edge cases for inverse_line_graph(). (#3538)
- to_numpy_array의 i.j 관례를 명시했습니다
- Incremental Closeness Centrality (undirected, unweighted graphs) (#3444)
- Implement ISMAGS subgraph isomorphism algorithm (#3312)
- Fixes bug in networkx.algorithms.community.label_propagation.asyn_lpa_communities (#3545)
- When exporting to GML, write non 32-bit numbers as strings. (#3540)
- Try to bug Fix #3552 (#3554)
- add Directed Joint Degree Graph generator (#3551)
- typo (#3557)
- Fix a few documentation issues for the bipartite algorithm reference (#3555)
- 관련 함수의 인접 행렬 입출력에서 i,j 관례
- Merge pull request #3542 from malch2/doc/update
- travis에 3.8-dev를 추가했습니다
- Py3.8의 딕셔너리 순회를 수정했습니다
- 지금은 다른 실패를 무시합니다
- Fix a typo in docstring for get_edge_data (#3564)
- Fix wrong title (#3566)
- Fix typo in docstring (#3568)
- Fix and Improve docstrings in graph.py (#3569)
- Improved graph class selection table (#3570)
- Add spiral layout for graph drawing (#3534)
- #3575 return coordinates of 3d layouts (#3576)
- Handle k==n within the Watts-Strogatz graph generator (#3579)
- Floyd-Warshall Optimization (#3400)
- Sphinx 2.2를 사용합니다
- asteroidal 문서에 누락된 링크를 추가했습니다
- Sphinx 경고를 수정했습니다
- Sphinx latexpdf 빌드를 수정했습니다
- Updated Contributor list (#3592)
- Prim from list to set (#3512)
- Fix issue 3491 (#3588)
- Python 3.8이 실패하면 Travis가 실패하게 했습니다
- XML 속성의 기본 직렬화 순서를 처리하도록 test_gexf를 수정했습니다
- Py2에 필요했던 future 임포트를 제거했습니다
- add internet_as_graph generator (#3574)
- remove cyclical references from OutEdgeDataView (#3598)
- Add minimum source and target margin to draw_networkx_edges. (#3390)
- fix to_directed function (#3599)
- Fixes #3573:GEXF output problem (#3606)
- Global efficiency attempt to speed up (#3604)
- Bugfix: Added flexibility in reading values for label and id (#3603)
- Add method floyd-warshall to average_shortest_path_length (#3267)
- Replaced is with == and minor pycodestyle fixes (#3608)
- Fix many documentation based Issues (#3609)
- Resolve many documentation issues (#3611)
- Fixes #3187 transitive_closure now returns self-loops when cycles present (#3613)
- Add support for initializing pagerank_scipy (#3183)
- Add last 7 lines of Gomory-hu algorithm Fixes #3293 (#3614)
- Implemented Euler Path functions (#3399)
- Fix the direction of edges in label_propagation.py (#3619)
- Removed unused import of random module (#3620)
- Fix operation order in partial_duplication_graph (#3626)
- Keep shells with 1 node away from origin in shell_layout (#3629)
- Allow jit_graph to read json string or json object (#3628)
- Fix typo within incode documentation (#3621)
- pycodestyle and update docs for greedy_coloring.py+tests (#3631)
- 버전 배지를 추가했습니다
- README에서 긴 설명을 불러옵니다
- Add missing code block (#3630)
- Change is_list_of_ints to make_list_of_ints (#3617)
- Handle edgeattr in from_pandas_edgelist when no columns match request (#3634)
- v2.4 릴리스 노트의 초안을 작성했습니다
- 노트를 dev에서 v2.4 파일 이름으로 옮겼습니다.
- 최신 pypy를 사용합니다
- macos에서 Py 3.8을 테스트합니다
- add check of attr type before converting inf/nan in GEXF (#3636)
- Fix sphinx errors And add links to single_source_dijkstra in docs for dijkstra_path/length (#3638)
- Document subgraph_view (#3627)
- pytest 수정 1차분
- 클래스 설정/해제에 클래스 메서드를 사용합니다
- CI에서 pytest를 사용하게 했습니다
- 클래스 설정/해제에 클래스 메서드를 사용합니다(계속)
- (제대로 동작할 때까지) 테스트를 줄입니다
- 테스트 파일에서 from networkx import * 관용구를 대체했습니다
- assert 함수의 재정의를 수정했습니다
- link_prediction의 정적 메서드를 수정했습니다
- v2userfunc 테스트를 부분적으로 수정했습니다
- graph/digraph 테스트를 수정했습니다
- multigraph 검사를 수정했습니다
- multidigraph 검사를 수정했습니다
- test_function 검사를 수정했습니다
- distance_measures 테스트를 수정했습니다
- decorators 테스트를 수정했습니다
- test_mst의 일부 raises를 수정했습니다
- clique 테스트를 수정했습니다
- yaml 테스트를 수정했습니다
- reportviews의 테스트를 수정했습니다
- vf2 테스트를 수정했습니다
- mst 테스트를 수정했습니다
- gdal 테스트를 수정했습니다
- nose.tools.assert_* 함수를 assert로 변환했습니다
- 사용하지 않는 임포트를 제거했습니다
- 일부 경고를 수정했습니다
- 테스트 안내를 업데이트했습니다
- 모든 테스트 플랫폼을 다시 활성화했습니다
- 일부 __init__ 경고를 수정했습니다
- test_coloring.py의 nose yield 테스트를 대체했습니다
- 테스트, 커버리지, 개발 환경 정보를 추가했습니다
- pytestimportorskip을 시도합니다
- pytest.importorskip의 또 다른 두 가지 변형
- 오타를 수정하고 다시 시도합니다
- 사용 중단된 weakly_connected_component_subgraphs를 제거했습니다
- algorithms/tests의 assert_almost_equal과 raises를 대체했습니다
- 이전 almost_equal을 사용하는 테스트에 places=0을 설정했습니다
- nx.test()를 업데이트했습니다
- pytest가 doctest를 실행하게 했습니다 / sphinx는 제외
- “Remove deprecated weakly_connected_component_subgraphs”를 되돌렸습니다
- 사용 중단된 함수를 사용할 때의 경고를 제거했습니다
- 사용 중단된 함수와 메서드를 제거하고 릴리스 노트에 추가했습니다.
- subgraph_view 테스트를 수정했습니다
- 사용 중단된 뷰의 테스트를 제거하고 사용 중단된 G.node의 사용을 수정했습니다
- 사용 중단된 함수의 사용처를 추적합니다
- 사용 중단된 add_path/star/cycle의 사용을 수정했습니다
- 사용 중단된 함수의 경고를 줄였습니다
- test_harmonic에서 raises 관련 문제를 우회했습니다
- 사용 중단된 함수를 제거해 경고의 수를 줄였습니다
- doctest를 동작하게 하는 한 가지 방법을 보여 주는 convert_matrix 데모
- 예제에서 사용 중단된 항목을 제거했습니다
- convert_matrix와 np.matrix에 의존하는 다른 항목을 변경했습니다
- doctest의 사용 중단된 코드를 정리했습니다
- 추가 doctest 수정
- 예제를 수정했습니다
- generators에서 nose를 제거했습니다
- utils에서 nose를 제거했습니다
- classes에서 nose를 제거했습니다
- nose.assert_raises를 pytest.raises로 대체했습니다
- nose.raises를 pytest.raises 컨텍스트 관리자로 대체했습니다
- `eq_`, `ok_`를 assert로 대체했습니다
- doctest에 pytest를 사용합니다
- 릴리스 노트에서 pytest로의 전환을 강조했습니다
- `from nose.tools import *`를 제거했습니다
- nose.tools.SkipTest를 제거했습니다
- pytest로의 전환을 마무리했습니다
- Merge pull request #3639 from stefanv/pytest-port
- AppVeyor로 Python 3.8을 테스트합니다
- Merge pull request #3648 from jarrodmillman/windows-py3.8
- 사용 중단된 weakly_connected_component_subgraphs를 제거했습니다
- Update release notes
- README를 업데이트했습니다
- Python 3.8 지원을 알립니다
- 2.4rc1 릴리스로 지정했습니다
- Bump release version
- 남아 있는 SkipTest를 제거했습니다
- fix documentation notes (#3644) (#3645)
- AppVeyor에서 Py 3.8.0을 테스트합니다
- AppVeyor의 속도를 높였습니다
- travis 설정을 정리했습니다
- CI 캐싱을 개선했습니다
- travis의 Py 3.8을 업데이트했습니다
- Merge pull request #3652 from jarrodmillman/speedup-appveyor
- 릴리스 노트를 마무리했습니다

다음 병합 5개가 포함되었습니다.

- Fixed typo in betweenness centrality subset test (#3436)
- explicitly stated i.j convention in to_numpy_array (#3542)
- pytest port (#3639)
- Test Python 3.8 with AppVeyor (#3648)
- Cleanup and speedup CI (#3652)

## 기여자

- Rajendra Adhikari
- Antoine Allard
- Antoine
- Salim BELHADDAD
- Luca Baldesi
- Tamás Bitai
- Tobias Blass
- Malayaja Chutani
- Peter Cock
- Almog Cohen
- Diogo Cruz
- Martin Darmüntzel
- Elan Ernest
- Jacob Jona Fahlenkamp
- Michael Fedell
- Andy Garfield
- Ramiro Gómez
- Haakon
- Alex Henrie
- Steffen Hirschmann
- Martin James McHugh III
- Jacob
- Søren Fuglede Jørgensen
- Omer Katz
- Julien Klaus
- Matej Klemen
- Nanda H Krishna
- Peter C Kroon
- Anthony Labarre
- Anton Lodder
- MCer4294967296
- Eric Ma
- Fil Menczer
- Erwan Le Merrer
- Alexander Metz
- Jarrod Millman
- Subhendu Ranajn Mishra
- Jamie Morton
- James Myatt
- Kevin Newman
- Aaron Opfer
- Aditya Pal
- Pascal-Ortiz
- Peter
- Jose Pinilla
- Alexios Polyzos
- Michael Recachinas
- Efraim Rodrigues
- Adam Rosenthal
- Dan Schult
- William Schwartz
- Weisheng Si
- Kanishk Tantia
- Ivan Tham
- George Valkanas
- Stefan van der Walt
- Hsi-Hsuan Wu
- Haochen Wu
- Xiangyu Xu
- Jean-Gabriel Young
- bkief
- daniel-karl
- michelb7398
- mikedeltalima
- nandahkrishna
- skhiuk
- tbalint
