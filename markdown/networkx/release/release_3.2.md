<!-- 원문: https://networkx.org/documentation/stable/release/release_3.2.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 3.2

릴리스 날짜: 2023년 10월 18일

Python 3.9, 3.10, 3.11, 3.12를 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

- Add `@nx._dispatch` decorator to most algorithms ([#6688](https://github.com/networkx/networkx/pull/6688)).

## API 변경 사항

- Remove `topo_order` kwarg from `is_semiconnected` without deprecation ([#6651](https://github.com/networkx/networkx/pull/6651)).
- deprecate Edmonds class ([#6785](https://github.com/networkx/networkx/pull/6785)).
- Make weight part of the API for functions which had default assumptions ([#6814](https://github.com/networkx/networkx/pull/6814)).
- ENH: let users set a default value in get_attr methods ([#6887](https://github.com/networkx/networkx/pull/6887)).
- Rename function `join` as `join_trees` ([#6908](https://github.com/networkx/networkx/pull/6908)).
- API: Add a decorator to deprecate positional args ([#6905](https://github.com/networkx/networkx/pull/6905)).
- Expire deprecation for `attrs` kwarg in node_link module ([#6939](https://github.com/networkx/networkx/pull/6939)).
- Minor touchup to the sort_neighbors deprecation ([#6942](https://github.com/networkx/networkx/pull/6942)).
- Rm deprecated `create_using` kwarg from scale_free_graph ([#6940](https://github.com/networkx/networkx/pull/6940)).
- Make position part of the API for geometric_edges ([#6816](https://github.com/networkx/networkx/pull/6816)).
- Undeprecate literal_(de)stringizer ([#6943](https://github.com/networkx/networkx/pull/6943)).
- Make new dtype param for incidence_matrix kwarg-only ([#6954](https://github.com/networkx/networkx/pull/6954)).
- Make weight and seed for `fast_label_propagation_communities` kwarg only ([#6955](https://github.com/networkx/networkx/pull/6955)).
- API: Rm default value from time_delta for cd_index ([#6953](https://github.com/networkx/networkx/pull/6953)).
- Deprecate strongly_connected_components_recursive ([#6957](https://github.com/networkx/networkx/pull/6957)).
- Rm deprecated clique helper functions ([#6941](https://github.com/networkx/networkx/pull/6941)).

## 개선 사항

- Update calculation of triangles ([#6258](https://github.com/networkx/networkx/pull/6258)).
- Add single_source_all_shortest_paths and all_pairs_all_shortest_paths ([#5959](https://github.com/networkx/networkx/pull/5959)).
- Add `@nx._dispatch` decorator to most algorithms ([#6688](https://github.com/networkx/networkx/pull/6688)).
- Move benchmarks inside main repo ([#6835](https://github.com/networkx/networkx/pull/6835)).
- ENH – Replaced for-loops in :function:`rescale_layout` with numpy vectorized methods ([#6879](https://github.com/networkx/networkx/pull/6879)).
- Fast label propagation algorithm for community detection ([#6843](https://github.com/networkx/networkx/pull/6843)).
- Add time series Visibility Graph generator ([#6880](https://github.com/networkx/networkx/pull/6880)).
- Random trees & forests ([#6758](https://github.com/networkx/networkx/pull/6758)).
- Add support for tuple-nodes to default gml parser ([#6950](https://github.com/networkx/networkx/pull/6950)).
- Add Kemeny’s constant ([#6929](https://github.com/networkx/networkx/pull/6929)).
- Speedup resistance_distance ([#6925](https://github.com/networkx/networkx/pull/6925)).
- Allow graph generators and conversion functions to be dispatched ([#6876](https://github.com/networkx/networkx/pull/6876)).
- adding extendability problem (2nd try) ([#4890](https://github.com/networkx/networkx/pull/4890)).

## 버그 수정

- Fixing DOT format for to_agraph() ([#6474](https://github.com/networkx/networkx/pull/6474)).
- Remove `topo_order` kwarg from `is_semiconnected` without deprecation ([#6651](https://github.com/networkx/networkx/pull/6651)).
- Stabilize test of approximation.connected_components ([#6715](https://github.com/networkx/networkx/pull/6715)).
- Fix minimum_cycle_basis and change to return cycle instead of set ([#6788](https://github.com/networkx/networkx/pull/6788)).
- Refix minimum_cycle_basis and scipy.sparse conversions and add tests ([#6789](https://github.com/networkx/networkx/pull/6789)).
- number_of_walks might use a weighted edge attribute ([#6815](https://github.com/networkx/networkx/pull/6815)).
- GML: added support for reading multi-line values ([#6837](https://github.com/networkx/networkx/pull/6837)).
- Avoid directed_laplacian_matrix causing nans in some cases ([#6866](https://github.com/networkx/networkx/pull/6866)).
- Add test about zero weight cycles and fix goldberg-radzik ([#6892](https://github.com/networkx/networkx/pull/6892)).
- Modify `s_metric` `normalized` default so function doesn’t raise ([#6841](https://github.com/networkx/networkx/pull/6841)).
- Error handling for invalid prufer sequence `from_prufer_sequence`: issue #6420 ([#6457](https://github.com/networkx/networkx/pull/6457)).
- FIX: Better default behaviour for percolation centrality with no node attrs ([#6894](https://github.com/networkx/networkx/pull/6894)).
- FIX: MultiDiGraphs keys got lost in weighted shortest paths ([#6963](https://github.com/networkx/networkx/pull/6963)).
- Handle edge cases in Laplacian centrality ([#6938](https://github.com/networkx/networkx/pull/6938)).
- adding a formula that ignores self-loops at the each level of directed louvain algorithm ([#6630](https://github.com/networkx/networkx/pull/6630)).
- Fix ````` ````is_k_edge_connected```` ````` for case of k=2 ([#7024](https://github.com/networkx/networkx/pull/7024)).

## 문서

- Fix links in laplacian_centrality and laplacian_matrix ([#6623](https://github.com/networkx/networkx/pull/6623)).
- Add Greedy Coloring Example to Gallery ([#6647](https://github.com/networkx/networkx/pull/6647)).
- Add linting to contributor guide ([#6692](https://github.com/networkx/networkx/pull/6692)).
- Minor fixups to equitable_coloring docstring ([#6673](https://github.com/networkx/networkx/pull/6673)).
- Remove survey banner ([#6818](https://github.com/networkx/networkx/pull/6818)).
- fix: make messages readable ([#6860](https://github.com/networkx/networkx/pull/6860)).
- add docs for source input of dfs_predecessor and dfs_successor ([#6867](https://github.com/networkx/networkx/pull/6867)).
- Clarify that basis generates simple cycles only ([#6882](https://github.com/networkx/networkx/pull/6882)).
- Revert “Clarify that basis generates simple cycles only” ([#6885](https://github.com/networkx/networkx/pull/6885)).
- updating TSP example docs ([#6794](https://github.com/networkx/networkx/pull/6794)).
- MAINT: Point the PR template to pre-commit ([#6902](https://github.com/networkx/networkx/pull/6902)).
- fix doc build errors/warnings ([#6907](https://github.com/networkx/networkx/pull/6907)).
- DOC: stray backtick and double instead of simple backtick ([#6917](https://github.com/networkx/networkx/pull/6917)).
- DOC: Add example for self loop multidigraph in contraction ([#6901](https://github.com/networkx/networkx/pull/6901)).
- Fix sphinx docs rendering of dispatched functions ([#6895](https://github.com/networkx/networkx/pull/6895)).
- added more examples on graphical degree sequence ([#5634](https://github.com/networkx/networkx/pull/5634)).
- Minor touchup to the sort_neighbors deprecation ([#6942](https://github.com/networkx/networkx/pull/6942)).
- Warning comment for float weights in betweenness.py ([#5171](https://github.com/networkx/networkx/pull/5171)).
- DOC: Misc typos ([#6959](https://github.com/networkx/networkx/pull/6959)).
- Fixing typo in effective_size documentation ([#6967](https://github.com/networkx/networkx/pull/6967)).
- fix examples in tournament.py ([#6964](https://github.com/networkx/networkx/pull/6964)).
- Fix a reference ([#6977](https://github.com/networkx/networkx/pull/6977)).
- Add missing parameter to snap_aggregation docstring ([#6978](https://github.com/networkx/networkx/pull/6978)).
- Update developer deprecation todo list ([#6985](https://github.com/networkx/networkx/pull/6985)).
- Add “networkx.plugin_info” entry point and update docstring ([#6911](https://github.com/networkx/networkx/pull/6911)).
- document graph type; add links; rm unused import ([#6992](https://github.com/networkx/networkx/pull/6992)).
- Add GraphBLAS backend to online docs ([#6998](https://github.com/networkx/networkx/pull/6998)).
- Add 3.2rc0 release notes ([#6997](https://github.com/networkx/networkx/pull/6997)).
- Update release process for changelist ([#7005](https://github.com/networkx/networkx/pull/7005)).
- Update contributing guide for changelist workflow ([#7004](https://github.com/networkx/networkx/pull/7004)).
- Fix definition of \(m\) parameter in docstring of `modularity` function ([#6990](https://github.com/networkx/networkx/pull/6990)).
- updated docs of SA_tsp and TA_tsp ([#7013](https://github.com/networkx/networkx/pull/7013)).
- Update katz_centrality missing default alpha value ([#7015](https://github.com/networkx/networkx/pull/7015)).

## 유지 관리

- Replacing codecov Python CLI with gh action ([#6635](https://github.com/networkx/networkx/pull/6635)).
- Bump pyupgrade minimum Python version to 3.9 ([#6634](https://github.com/networkx/networkx/pull/6634)).
- MAINT: minor coverage cleanup ([#6674](https://github.com/networkx/networkx/pull/6674)).
- Rm unreachable code for validating input ([#6675](https://github.com/networkx/networkx/pull/6675)).
- Pin sphinx<7 as temporary fix for doc CI failures ([#6680](https://github.com/networkx/networkx/pull/6680)).
- Example of improving test granularity related to #5092 ([#5094](https://github.com/networkx/networkx/pull/5094)).
- MAINT: Bump scipy version and take advantage of lazy loading ([#6704](https://github.com/networkx/networkx/pull/6704)).
- Drop support for Python 3.8 per SPEC0 ([#6733](https://github.com/networkx/networkx/pull/6733)).
- Update pygraphviz ([#6724](https://github.com/networkx/networkx/pull/6724)).
- Update core dependencies per SPEC0 ([#6734](https://github.com/networkx/networkx/pull/6734)).
- Test on Python 3.12-beta2 ([#6737](https://github.com/networkx/networkx/pull/6737)).
- update the OSMnx example ([#6775](https://github.com/networkx/networkx/pull/6775)).
- Minor fixups to clear up numpy deprecation warnings ([#6776](https://github.com/networkx/networkx/pull/6776)).
- Add label-check workflow ([#6797](https://github.com/networkx/networkx/pull/6797)).
- Use dependabot ([#6799](https://github.com/networkx/networkx/pull/6799)).
- Bump webfactory/ssh-agent from 0.7.0 to 0.8.0 ([#6800](https://github.com/networkx/networkx/pull/6800)).
- Attach milestone to merged PRs ([#6802](https://github.com/networkx/networkx/pull/6802)).
- Add preserve_all_attrs to convert_from_nx to make it concise ([#6812](https://github.com/networkx/networkx/pull/6812)).
- Bump scientific-python/attach-next-milestone-action from f94a5235518d4d34911c41e19d780b8e79d42238 to bc07be829f693829263e57d5e8489f4e57d3d420 ([#6830](https://github.com/networkx/networkx/pull/6830)).
- Relax threshold in test of `betweenness_centrality` ([#6827](https://github.com/networkx/networkx/pull/6827)).
- Add @nx._dispatch to {single_source,all_pairs}_all_shortest_paths, cd_index ([#6832](https://github.com/networkx/networkx/pull/6832)).
- ci: Add distribution verification checks to nightly wheel upload ([#6831](https://github.com/networkx/networkx/pull/6831)).
- MAINT: fix link to nightly releases wheels ([#6845](https://github.com/networkx/networkx/pull/6845)).
- Don’t test numpy2 nightlies ([#6852](https://github.com/networkx/networkx/pull/6852)).
- MAINT: replace numpy aliases in scipy namespace ([#6857](https://github.com/networkx/networkx/pull/6857)).
- Unpin scipy upperbound for tests ([#6727](https://github.com/networkx/networkx/pull/6727)).
- Temporary work-around for NEP 51 numpy scalar reprs + NX doctests ([#6856](https://github.com/networkx/networkx/pull/6856)).
- Unpin numpy nightly wheels ([#6854](https://github.com/networkx/networkx/pull/6854)).
- fix: make messages readable ([#6860](https://github.com/networkx/networkx/pull/6860)).
- Revert “Pin sphinx<7 as temporary fix for doc CI failures (#6680)” ([#6859](https://github.com/networkx/networkx/pull/6859)).
- Change `_dispatch` to a class instead of a closure ([#6840](https://github.com/networkx/networkx/pull/6840)).
- Move random_state decorators before `@nx._dispatch` ([#6878](https://github.com/networkx/networkx/pull/6878)).
- MAINT: Make GEXF and graphml writer work with numpy 2.0 ([#6900](https://github.com/networkx/networkx/pull/6900)).
- Rename function `join` as `join_trees` ([#6908](https://github.com/networkx/networkx/pull/6908)).
- add missing `join` deprecation stuff to release_dev and conftest ([#6933](https://github.com/networkx/networkx/pull/6933)).
- MAINT: move dispatch test workflow as an independent CI job ([#6934](https://github.com/networkx/networkx/pull/6934)).
- MAINT: Use importlib.resources instead of file dunder to access files ([#6936](https://github.com/networkx/networkx/pull/6936)).
- DOC, MAINT: Deduplicate docs instructions ([#6937](https://github.com/networkx/networkx/pull/6937)).
- MAINT: Raise clean error with random_triad for graph with <3 nodes ([#6962](https://github.com/networkx/networkx/pull/6962)).
- Update numpydoc ([#6773](https://github.com/networkx/networkx/pull/6773)).
- MAINT: update pre-commit tools deps ([#6965](https://github.com/networkx/networkx/pull/6965)).
- MAINT: Clean up commented out code in triads ([#6961](https://github.com/networkx/networkx/pull/6961)).
- MAINT: Scipy nightly failing with np alias ([#6969](https://github.com/networkx/networkx/pull/6969)).
- Bump actions/checkout from 3 to 4 ([#6970](https://github.com/networkx/networkx/pull/6970)).
- Add for testing new pydata-sphinx-theme PR ([#6982](https://github.com/networkx/networkx/pull/6982)).
- MAINT: Disable building delaunay geospatial example temporarily ([#6981](https://github.com/networkx/networkx/pull/6981)).
- Revert “MAINT: Disable building delaunay geospatial example temporarily” ([#6984](https://github.com/networkx/networkx/pull/6984)).
- Enhancements change default join trees 6947 ([#6948](https://github.com/networkx/networkx/pull/6948)).
- Update sphinx theme ([#6930](https://github.com/networkx/networkx/pull/6930)).
- Generate requirements files from pyproject.toml ([#6987](https://github.com/networkx/networkx/pull/6987)).
- Use trusted publisher ([#6988](https://github.com/networkx/networkx/pull/6988)).
- Prefer “backend” instead of “plugin” ([#6989](https://github.com/networkx/networkx/pull/6989)).
- CI: Pin scientific-python/upload-nightly-action to 0.2.0 ([#6993](https://github.com/networkx/networkx/pull/6993)).
- Support Python 3.12 ([#7009](https://github.com/networkx/networkx/pull/7009)).
- pip install nx-cugraph from git, not nightly wheels, for docs ([#7011](https://github.com/networkx/networkx/pull/7011)).
- Fix typos ([#7012](https://github.com/networkx/networkx/pull/7012)).

## 기타

- Update release process ([#6622](https://github.com/networkx/networkx/pull/6622)).
- Add Lowest Common Ancestor example to Gallery ([#6542](https://github.com/networkx/networkx/pull/6542)).
- Add examples to bipartite centrality.py ([#6613](https://github.com/networkx/networkx/pull/6613)).
- Remove Python 3.8 from CI ([#6636](https://github.com/networkx/networkx/pull/6636)).
- Fix links in eigenvector.py and katz_centrality.py ([#6640](https://github.com/networkx/networkx/pull/6640)).
- Use the correct namespace for girvan_newman examples ([#6643](https://github.com/networkx/networkx/pull/6643)).
- Preserve node order in bipartite_layout ([#6644](https://github.com/networkx/networkx/pull/6644)).
- Make cycle_basis() deterministic ([#6654](https://github.com/networkx/networkx/pull/6654)).
- Added docstrings examples for clique.py ([#6576](https://github.com/networkx/networkx/pull/6576)).
- Fix output of is_chordal for empty graphs ([#6563](https://github.com/networkx/networkx/pull/6563)).
- Allow multiple graphs for `@nx._dispatch` ([#6628](https://github.com/networkx/networkx/pull/6628)).
- Adding GitHub Links next to Dheeraj’s name in the contributors list ([#6670](https://github.com/networkx/networkx/pull/6670)).
- Adding is_tounament to main namespace ([#6498](https://github.com/networkx/networkx/pull/6498)).
- Use unpacking operator on dicts to prevent constructing intermediate objects ([#6040](https://github.com/networkx/networkx/pull/6040)).
- Added tests to test_correlation.py ([#6590](https://github.com/networkx/networkx/pull/6590)).
- Improve test coverage for neighbor_degree.py ([#6589](https://github.com/networkx/networkx/pull/6589)).
- Added docstring examples for nx_pylab.py ([#6616](https://github.com/networkx/networkx/pull/6616)).
- Improve Test Coverage for current_flow_closeness.py ([#6677](https://github.com/networkx/networkx/pull/6677)).
- try adding circleci artifact secret ([#6679](https://github.com/networkx/networkx/pull/6679)).
- Improve test coverage for reaching.py ([#6678](https://github.com/networkx/networkx/pull/6678)).
- added tests to euler.py ([#6608](https://github.com/networkx/networkx/pull/6608)).
- codespell: pre-commit, config, typos fixed ([#6662](https://github.com/networkx/networkx/pull/6662)).
- Improve test coverage for mst.py ([#6540](https://github.com/networkx/networkx/pull/6540)).
- Handle weights as `distance=` in testing dispatch ([#6671](https://github.com/networkx/networkx/pull/6671)).
- remove survey banner ([#6687](https://github.com/networkx/networkx/pull/6687)).
- CircleCI: add token for image redirector ([#6695](https://github.com/networkx/networkx/pull/6695)).
- MAINT: Add subgraph_view and reverse_view to nx namespace directly through graphviews ([#6689](https://github.com/networkx/networkx/pull/6689)).
- Added docstring example for dense.py ([#6669](https://github.com/networkx/networkx/pull/6669)).
- MAINT: Add a github action cron job to upload nightly wheels ([#6701](https://github.com/networkx/networkx/pull/6701)).
- MAINT: fix file path in nightly build workflow ([#6702](https://github.com/networkx/networkx/pull/6702)).
- Add example script for shortest path ([#6534](https://github.com/networkx/networkx/pull/6534)).
- Added doctrings for generic_graph_view ([#6697](https://github.com/networkx/networkx/pull/6697)).
- Doc: wrong underline length ([#6708](https://github.com/networkx/networkx/pull/6708)).
- MAINT: cron job to test against nightly deps every week ([#6705](https://github.com/networkx/networkx/pull/6705)).
- simplify stack in dfs ([#6366](https://github.com/networkx/networkx/pull/6366)).
- optimize generic_bfs_edges function ([#6359](https://github.com/networkx/networkx/pull/6359)).
- Optimize _plain_bfs functions ([#6340](https://github.com/networkx/networkx/pull/6340)).
- Added girth computation function ([#6633](https://github.com/networkx/networkx/pull/6633)).
- MAINT: Stop CI from uploading nightly on forks ([#6717](https://github.com/networkx/networkx/pull/6717)).
- Performance improvement for astar_path ([#6723](https://github.com/networkx/networkx/pull/6723)).
- Skip scipy-1.11.0rc1 due to known issue ([#6726](https://github.com/networkx/networkx/pull/6726)).
- Add an optional argument to the incidence_matrix function to provide … ([#6725](https://github.com/networkx/networkx/pull/6725)).
- Graph walks implementation by jfinkels & dtekinoglu ([#5908](https://github.com/networkx/networkx/pull/5908)).
- DOCS: Add walks to algorithms.index ([#6736](https://github.com/networkx/networkx/pull/6736)).
- Add note about using latex formatting in docstring in the contributor guide ([#6535](https://github.com/networkx/networkx/pull/6535)).
- Fix intersection_all method ([#6744](https://github.com/networkx/networkx/pull/6744)).
- Fix Johnson method for unweighted graphs ([#6760](https://github.com/networkx/networkx/pull/6760)).
- MAINT: Ignore SciPy v1.11 in requirements ([#6769](https://github.com/networkx/networkx/pull/6769)).
- Replace deprecated numpy.alltrue method ([#6768](https://github.com/networkx/networkx/pull/6768)).
- keep out scipy 1.11.1 ([#6772](https://github.com/networkx/networkx/pull/6772)).
- Document additional imports required for building the documentation ([#6766](https://github.com/networkx/networkx/pull/6766)).
- modified max_weight_matching to be non-recursive ([#6684](https://github.com/networkx/networkx/pull/6684)).
- Rewrite NXEP 3 ([#6648](https://github.com/networkx/networkx/pull/6648)).
- Refactor edmonds algorithm ([#6743](https://github.com/networkx/networkx/pull/6743)).
- Docstring improvement for nx_pylab.py ([#6602](https://github.com/networkx/networkx/pull/6602)).
- Use pyproject.toml ([#6774](https://github.com/networkx/networkx/pull/6774)).
- Include missing package_data ([#6780](https://github.com/networkx/networkx/pull/6780)).
- [BUG] Patch doc and functionality for `is_minimal_d_separator` ([#6427](https://github.com/networkx/networkx/pull/6427)).
- Update to the documentation of eigenvector centrality ([#6009](https://github.com/networkx/networkx/pull/6009)).
- Fix typo in contributing page ([#6784](https://github.com/networkx/networkx/pull/6784)).
- Fix empty graph zero division error for louvain ([#6791](https://github.com/networkx/networkx/pull/6791)).
- Vertical chains for network text ([#6759](https://github.com/networkx/networkx/pull/6759)).
- Time dependent module ([#6682](https://github.com/networkx/networkx/pull/6682)).
- Allow user to opt out of edge attributes in from_numpy_array ([#6259](https://github.com/networkx/networkx/pull/6259)).
- modifies ````` ````bfs_edges```` ````` and adds warning to ````` ````generic_bfs_edges```` ````` ([#5925](https://github.com/networkx/networkx/pull/5925)).
- Spelling ([#6752](https://github.com/networkx/networkx/pull/6752)).
- Added test cases for join operation and fixed join operation to handle label_attributes ([#6503](https://github.com/networkx/networkx/pull/6503)).
- Remove serialisation artifacts on adjacency_graph ([#6041](https://github.com/networkx/networkx/pull/6041)).
- Patch view signature ([#6267](https://github.com/networkx/networkx/pull/6267)).
- Doc add nongraphical examples 6944 ([#6946](https://github.com/networkx/networkx/pull/6946)).
- feat: docstring examples for algorithms/operators/all.py ([#6974](https://github.com/networkx/networkx/pull/6974)).

## 기여자

이 릴리스에 추가된 저자 70명(알파벳순):

- =510 ([@diohabara](https://github.com/diohabara))
- [@achluma](https://github.com/achluma)
- [@anthonimes](https://github.com/anthonimes)
- [@axtavt](https://github.com/axtavt)
- [@cnfionawu](https://github.com/cnfionawu)
- [@dependabot[bot]](https://github.com/apps/dependabot)
- [@DiamondJoseph](https://github.com/DiamondJoseph)
- [@gsemer](https://github.com/gsemer)
- [@IbrH](https://github.com/IbrH)
- [@peijenburg](https://github.com/peijenburg)
- [@Tortar](https://github.com/Tortar)
- Adam Li ([@adam2392](https://github.com/adam2392))
- Adam Richardson ([@AdamWRichardson](https://github.com/AdamWRichardson))
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- AKSHAYA MADHURI ([@akshayamadhuri](https://github.com/akshayamadhuri))
- Alex Markham ([@Alex-Markham](https://github.com/Alex-Markham))
- Alimi Qudirah ([@Qudirah](https://github.com/Qudirah))
- Andreas Wilm ([@andreas-wilm](https://github.com/andreas-wilm))
- Anthony Labarre ([@alabarre](https://github.com/alabarre))
- Arturo ([@ArturoSbr](https://github.com/ArturoSbr))
- Dan Schult ([@dschult](https://github.com/dschult))
- Davide Bonin ([@davidbonin92](https://github.com/davidbonin92))
- Davide D’Ascenzo ([@Kidara](https://github.com/Kidara))
- Dhaval Kumar ([@still-n0thing](https://github.com/still-n0thing))
- Dheeraj Ravindranath ([@dheerajrav](https://github.com/dheerajrav))
- Dilara Tekinoglu ([@dtekinoglu](https://github.com/dtekinoglu))
- Efrem Braun ([@EfremBraun](https://github.com/EfremBraun))
- Eirini Kafourou ([@eirinikafourou](https://github.com/eirinikafourou))
- Eran Rivlis ([@erivlis](https://github.com/erivlis))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Evgenia Pampidi ([@evgepab](https://github.com/evgepab))
- Florine W. Dekker ([@FWDekker](https://github.com/FWDekker))
- Geoff Boeing ([@gboeing](https://github.com/gboeing))
- Haoyang Li ([@thirtiseven](https://github.com/thirtiseven))
- Ian Thompson ([@it176131](https://github.com/it176131))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jeremy Foote ([@jdfoote](https://github.com/jdfoote))
- Jim Kitchen ([@jim22k](https://github.com/jim22k))
- Jon Crall ([@Erotemic](https://github.com/Erotemic))
- Jordan Matelsky ([@j6k4m8](https://github.com/j6k4m8))
- Josh Soref ([@jsoref](https://github.com/jsoref))
- Juanita Gomez ([@juanis2112](https://github.com/juanis2112))
- Kelly Boothby ([@boothby](https://github.com/boothby))
- Kian-Meng Ang ([@kianmeng](https://github.com/kianmeng))
- Koen van Walstijn ([@kbvw](https://github.com/kbvw))
- Lovro Šubelj ([@lovre](https://github.com/lovre))
- Lukong Anne ([@Lukong123](https://github.com/Lukong123))
- Matt Schwennesen ([@mjschwenne](https://github.com/mjschwenne))
- Matthew Feickert ([@matthewfeickert](https://github.com/matthewfeickert))
- Matthias Bussonnier ([@Carreau](https://github.com/Carreau))
- Mohamed Rezk ([@mohamedrezk122](https://github.com/mohamedrezk122))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Navya Agarwal ([@navyagarwal](https://github.com/navyagarwal))
- Nishant Bhansali ([@nishantb06](https://github.com/nishantb06))
- Omkar Yadav ([@yadomkar](https://github.com/yadomkar))
- Paul Brodersen ([@paulbrodersen](https://github.com/paulbrodersen))
- Paula Pérez Bianchi ([@paulitapb](https://github.com/paulitapb))
- Pieter Eendebak ([@eendebakpt](https://github.com/eendebakpt))
- Pieter Kuppens ([@pkuppens](https://github.com/pkuppens))
- Purvi Chaurasia ([@PurviChaurasia](https://github.com/PurviChaurasia))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Salim BELHADDAD ([@salym](https://github.com/salym))
- Sebastiano Vigna ([@vigna](https://github.com/vigna))
- Siri ([@sirichandana-v](https://github.com/sirichandana-v))
- Stefan van der Walt ([@stefanv](https://github.com/stefanv))
- Sultan Orazbayev ([@SultanOrazbayev](https://github.com/SultanOrazbayev))
- Vanshika Mishra ([@vanshika230](https://github.com/vanshika230))
- William Zijie Zhang ([@Transurgeon](https://github.com/Transurgeon))
- Yaroslav Halchenko ([@yarikoptic](https://github.com/yarikoptic))
- Zhaoyuan Deng ([@dzy49](https://github.com/dzy49))

이 릴리스에 추가된 리뷰어 41명(알파벳순):

- [@gsemer](https://github.com/gsemer)
- [@IbrH](https://github.com/IbrH)
- [@peijenburg](https://github.com/peijenburg)
- [@Tortar](https://github.com/Tortar)
- Aaron Z. ([@aaronzo](https://github.com/aaronzo))
- Adam Li ([@adam2392](https://github.com/adam2392))
- Adam Richardson ([@AdamWRichardson](https://github.com/AdamWRichardson))
- Alimi Qudirah ([@Qudirah](https://github.com/Qudirah))
- Andreas Wilm ([@andreas-wilm](https://github.com/andreas-wilm))
- Anthony Labarre ([@alabarre](https://github.com/alabarre))
- Dan Schult ([@dschult](https://github.com/dschult))
- Davide Bonin ([@davidbonin92](https://github.com/davidbonin92))
- Dilara Tekinoglu ([@dtekinoglu](https://github.com/dtekinoglu))
- Efrem Braun ([@EfremBraun](https://github.com/EfremBraun))
- Eirini Kafourou ([@eirinikafourou](https://github.com/eirinikafourou))
- Eran Rivlis ([@erivlis](https://github.com/erivlis))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Evgenia Pampidi ([@evgepab](https://github.com/evgepab))
- Ian Thompson ([@it176131](https://github.com/it176131))
- James Trimble’s ONS work ([@jtrim-ons](https://github.com/jtrim-ons))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jim Kitchen ([@jim22k](https://github.com/jim22k))
- Jordan Matelsky ([@j6k4m8](https://github.com/j6k4m8))
- Josh Soref ([@jsoref](https://github.com/jsoref))
- Kelly Boothby ([@boothby](https://github.com/boothby))
- Lukong Anne ([@Lukong123](https://github.com/Lukong123))
- Matt Schwennesen ([@mjschwenne](https://github.com/mjschwenne))
- Matthew Feickert ([@matthewfeickert](https://github.com/matthewfeickert))
- Matthias Bussonnier ([@Carreau](https://github.com/Carreau))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Navya Agarwal ([@navyagarwal](https://github.com/navyagarwal))
- Nishant Bhansali ([@nishantb06](https://github.com/nishantb06))
- Orion Sehn ([@OrionSehn-personal](https://github.com/OrionSehn-personal))
- Purvi Chaurasia ([@PurviChaurasia](https://github.com/PurviChaurasia))
- Robert ([@ImHereForTheCookies](https://github.com/ImHereForTheCookies))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Salim BELHADDAD ([@salym](https://github.com/salym))
- Sebastiano Vigna ([@vigna](https://github.com/vigna))
- Sultan Orazbayev ([@SultanOrazbayev](https://github.com/SultanOrazbayev))
- Vanshika Mishra ([@vanshika230](https://github.com/vanshika230))
- Yaroslav Halchenko ([@yarikoptic](https://github.com/yarikoptic))

_이 목록은 자동으로 생성되며, 완전하지 않거나 중복이 있을 수 있습니다._
