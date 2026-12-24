<!-- 원문: https://networkx.org/documentation/stable/release/release_3.4.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 3.4

릴리스 날짜: 2024년 10월 10일

Python 3.10, 3.11, 3.12, 3.13을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## API 변경 사항

- Expires the `forest_str` deprecation ([#7414](https://github.com/networkx/networkx/pull/7414)).
- [ENH, BUG]: added `colliders` and `v_structures` and deprecated `compute_v_structures` in `dag.py` ([#7398](https://github.com/networkx/networkx/pull/7398)).
- Expires the `random_tree` deprecation ([#7415](https://github.com/networkx/networkx/pull/7415)).
- Expire deprecation for strongly_connected_components_recursive ([#7420](https://github.com/networkx/networkx/pull/7420)).
- Expire deprecated `sort_neighbors` param in `generic_bfs_edges` ([#7417](https://github.com/networkx/networkx/pull/7417)).
- Rm deprecated normalized param from s_metric ([#7418](https://github.com/networkx/networkx/pull/7418)).
- Expire deprecated nx.join in favor of join_trees ([#7419](https://github.com/networkx/networkx/pull/7419)).
- Remove deprecated Edmonds class for 3.4 ([#7447](https://github.com/networkx/networkx/pull/7447)).
- Remove deprecated MultiDiGraph_EdgeKey for 3.4 ([#7448](https://github.com/networkx/networkx/pull/7448)).
- Add `edges` keyword/deprecate `link` keyword arguments in `JSON` input-output ([#7565](https://github.com/networkx/networkx/pull/7565)).
- Revert breaking change to `node_link_*` link defaults ([#7652](https://github.com/networkx/networkx/pull/7652)).

## 개선 사항

- Add a `nodelist` feature to `from_numpy_array` ([#7412](https://github.com/networkx/networkx/pull/7412)).
- Prioritize edgelist representations in `to_networkx_graph` ([#7424](https://github.com/networkx/networkx/pull/7424)).
- Adds initial debug logging calls to _dispatchable ([#7300](https://github.com/networkx/networkx/pull/7300)).
- add: nodes attribute is modifiable ([#7532](https://github.com/networkx/networkx/pull/7532)).
- Enable config to be used as context manager ([#7363](https://github.com/networkx/networkx/pull/7363)).
- Added code to handle multi-graph in mst ([#7454](https://github.com/networkx/networkx/pull/7454)).
- Enable caching by default ([#7498](https://github.com/networkx/networkx/pull/7498)).
- #7546 More detail error message for pydot ([#7558](https://github.com/networkx/networkx/pull/7558)).
- Fix weakly_connected_components() performance on graph view ([#7586](https://github.com/networkx/networkx/pull/7586)).
- Forceatlas2 ([#7543](https://github.com/networkx/networkx/pull/7543)).
- avoid iteration and use boolean indexing ([#7591](https://github.com/networkx/networkx/pull/7591)).
- Hide edges with a weight of None in simple_paths ([#7583](https://github.com/networkx/networkx/pull/7583)).
- Improved running time for harmonic centrality ([#7595](https://github.com/networkx/networkx/pull/7595)).
- Add remove attribute functions ([#7569](https://github.com/networkx/networkx/pull/7569)).
- Log “can/should run” and caching in dispatch machinery ([#7568](https://github.com/networkx/networkx/pull/7568)).
- Individualize drawing attributes ([#7570](https://github.com/networkx/networkx/pull/7570)).
- added nx-parallel gsoc project ([#7620](https://github.com/networkx/networkx/pull/7620)).
- Harmonic diameter ([#5251](https://github.com/networkx/networkx/pull/5251)).
- Allow dispatch machinery to fall back to networkx ([#7585](https://github.com/networkx/networkx/pull/7585)).
- Add `create_using` parameter for random graphs ([#5672](https://github.com/networkx/networkx/pull/5672)).
- Add config option to disable warning when using cached value ([#7497](https://github.com/networkx/networkx/pull/7497)).

## 버그 수정

- Fix graph name attribute for `complete_bipartite_graph` ([#7399](https://github.com/networkx/networkx/pull/7399)).
- Remove import warnings during to_networkx_graph conversion ([#7426](https://github.com/networkx/networkx/pull/7426)).
- Fix nx.from_pandas_edgelist so edge keys are not added as edge attributes and edge keys ([#7445](https://github.com/networkx/networkx/pull/7445)).
- Fix `from_pandas_edgelist` for MultiGraph given edge_key ([#7466](https://github.com/networkx/networkx/pull/7466)).
- Fix dispatch tests when using numpy 2 ([#7506](https://github.com/networkx/networkx/pull/7506)).
- [ENH, BUG]: added `colliders` and `v_structures` and deprecated `compute_v_structures` in `dag.py` ([#7398](https://github.com/networkx/networkx/pull/7398)).
- Fix reading edgelist when delimiter is whitespace, e.g. tab ([#7465](https://github.com/networkx/networkx/pull/7465)).
- Ensure we always raise for unknown backend in `backend=` ([#7494](https://github.com/networkx/networkx/pull/7494)).
- Prevent `to_agraph` from modifying graph argument ([#7610](https://github.com/networkx/networkx/pull/7610)).
- Implementing iterative removal of non_terminal_leaves in Steiner Tree approximation ([#7422](https://github.com/networkx/networkx/pull/7422)).
- Only allow connected graphs in `eigenvector_centrality_numpy` ([#7549](https://github.com/networkx/networkx/pull/7549)).
- CI: Fix typo in nightly run pip install ([#7625](https://github.com/networkx/networkx/pull/7625)).

## 문서

- Document missing shortest_path functions ([#7394](https://github.com/networkx/networkx/pull/7394)).
- Optimal Edit Paths Return Section Improved ([#7375](https://github.com/networkx/networkx/pull/7375)).
- Minor updates to simple_cycles docstring ([#7421](https://github.com/networkx/networkx/pull/7421)).
- DOC: Clarifying `NetworkXPointlessConcept` exception ([#7434](https://github.com/networkx/networkx/pull/7434)).
- DOC: updated `pairs.py` ([#7416](https://github.com/networkx/networkx/pull/7416)).
- Add docstring example for directed tree ([#7449](https://github.com/networkx/networkx/pull/7449)).
- Change docs of `shortest_path_length` so return is number instead of int ([#7477](https://github.com/networkx/networkx/pull/7477)).
- Use intersphinx_registry to manage intersphinx mapping ([#7481](https://github.com/networkx/networkx/pull/7481)).
- Ma: fix some spelling errors in docs ([#7480](https://github.com/networkx/networkx/pull/7480)).
- Update NetworkX reference links in doc index ([#7500](https://github.com/networkx/networkx/pull/7500)).
- strong product docs update ([#7511](https://github.com/networkx/networkx/pull/7511)).
- Refactoring and enhancing user-facing `Backend and Configs` docs ([#7404](https://github.com/networkx/networkx/pull/7404)).
- Fixed the citation in `dominance.py` [Issue #7522] ([#7524](https://github.com/networkx/networkx/pull/7524)).
- Clarify generation number in `dorogovtsev_goltsev_mendes_graph()` ([#7473](https://github.com/networkx/networkx/pull/7473)).
- Add `Introspection` section to backends docs ([#7556](https://github.com/networkx/networkx/pull/7556)).
- DOC: Added `default_config` in `get_info`’s description ([#7567](https://github.com/networkx/networkx/pull/7567)).
- Prettify `README.rst` ([#7514](https://github.com/networkx/networkx/pull/7514)).
- DOC: Fix typo in the code snippet provided in the docstring of nx_pydot.pydot_layout() ([#7572](https://github.com/networkx/networkx/pull/7572)).
- Fix installation instructions for `default` extras in README ([#7574](https://github.com/networkx/networkx/pull/7574)).
- Add missing metadata to v3.3 release notes ([#7592](https://github.com/networkx/networkx/pull/7592)).
- Correct the members of steering council ([#7604](https://github.com/networkx/networkx/pull/7604)).
- Fix dispatch docs formatting ([#7619](https://github.com/networkx/networkx/pull/7619)).
- Add to Contributor List ([#7621](https://github.com/networkx/networkx/pull/7621)).
- Example fix for issue 7633 ([#7634](https://github.com/networkx/networkx/pull/7634)).
- Fix: Correct community color assignment in Girvan-Newman community detection ([#7644](https://github.com/networkx/networkx/pull/7644)).
- Updated docstring for generators/karate_club_graph() ([#7626](https://github.com/networkx/networkx/pull/7626)).
- Updates documentation to include details about using NetworkX with backends ([#7611](https://github.com/networkx/networkx/pull/7611)).
- Add examples section to `to_scipy_sparse_array` ([#7627](https://github.com/networkx/networkx/pull/7627)).
- Add examples to docstrings of subgraph_(iso/monomorphism) methods ([#7622](https://github.com/networkx/networkx/pull/7622)).

## 유지 관리

- Simplify flow func augmentation logic in `connectivity` module ([#7367](https://github.com/networkx/networkx/pull/7367)).
- A few more doctest skips for mpl/np dependencies ([#7403](https://github.com/networkx/networkx/pull/7403)).
- Remove repetitive words ([#7406](https://github.com/networkx/networkx/pull/7406)).
- FilterAdjacency: __len__ is recalculated unnecessarily #7377 ([#7378](https://github.com/networkx/networkx/pull/7378)).
- Add check for empty graphs in `flow_hierarchy` ([#7393](https://github.com/networkx/networkx/pull/7393)).
- Use nodelist feature of from_numpy_array ([#7425](https://github.com/networkx/networkx/pull/7425)).
- Cleanup remaining usages of deprecated `random_tree` in package ([#7411](https://github.com/networkx/networkx/pull/7411)).
- Add check for empty graphs in `non_randomness` ([#7395](https://github.com/networkx/networkx/pull/7395)).
- Update tests for macOS Sonoma v14 ([#7437](https://github.com/networkx/networkx/pull/7437)).
- Update doc requirements ([#7435](https://github.com/networkx/networkx/pull/7435)).
- Update pygraphviz ([#7441](https://github.com/networkx/networkx/pull/7441)).
- Always cache graph attrs for better cache behavior ([#7455](https://github.com/networkx/networkx/pull/7455)).
- retain adjacency order in nx-loopback copy of networkx graph ([#7432](https://github.com/networkx/networkx/pull/7432)).
- DEV: Add files generated by benchmarking to .gitignore ([#7461](https://github.com/networkx/networkx/pull/7461)).
- Remove redundant graph copy in `algorithms.bridges.bridges()` ([#7471](https://github.com/networkx/networkx/pull/7471)).
- CI: Add GitHub artifact attestations to package distribution ([#7459](https://github.com/networkx/networkx/pull/7459)).
- Add `polynomials.py` to `needs_numpy` ([#7493](https://github.com/networkx/networkx/pull/7493)).
- MAINT: Rename `LoopbackDispatcher` to `LoopbackBackendInterface` and `dispatcher` to `backend_interface` ([#7492](https://github.com/networkx/networkx/pull/7492)).
- CI: update action that got moved org ([#7503](https://github.com/networkx/networkx/pull/7503)).
- Update momepy ([#7507](https://github.com/networkx/networkx/pull/7507)).
- Fix pygraphviz install on Windows ([#7512](https://github.com/networkx/networkx/pull/7512)).
- MAINT: Made `plot_image_segmentation_spectral_graph_partition` example compatible with scipy 1.14.0 ([#7518](https://github.com/networkx/networkx/pull/7518)).
- Fix CI installation of nx-cugraph in docs workflow ([#7538](https://github.com/networkx/networkx/pull/7538)).
- Minor doc/test tweaks for dorogovtsev_goltsev_mendes ([#7535](https://github.com/networkx/networkx/pull/7535)).
- CI: Add timeout limit to coverage job ([#7542](https://github.com/networkx/networkx/pull/7542)).
- Update images used in docs build workflow ([#7537](https://github.com/networkx/networkx/pull/7537)).
- Remove parallelization related TODO comments ([#7226](https://github.com/networkx/networkx/pull/7226)).
- FIX: scipy 1d indexing tripped up numpy? ([#7541](https://github.com/networkx/networkx/pull/7541)).
- Minor touchups to node_link functions ([#7540](https://github.com/networkx/networkx/pull/7540)).
- Minor updates to colliders v_structures tests ([#7539](https://github.com/networkx/networkx/pull/7539)).
- Update sphinx gallery config to enable sphinx build caching ([#7548](https://github.com/networkx/networkx/pull/7548)).
- Update geospatial gallery dependencies ([#7508](https://github.com/networkx/networkx/pull/7508)).
- Update ruff pre-commit and config ([#7547](https://github.com/networkx/networkx/pull/7547)).
- More accurate NodeNotFound error message ([#7545](https://github.com/networkx/networkx/pull/7545)).
- Update ruff config ([#7552](https://github.com/networkx/networkx/pull/7552)).
- Add changelist config ([#7551](https://github.com/networkx/networkx/pull/7551)).
- Fix installing nx-cugraph in deploy docs CI ([#7561](https://github.com/networkx/networkx/pull/7561)).
- Fix `nx_pydot.graphviz_layout` for nodes with quoted/escaped chars ([#7588](https://github.com/networkx/networkx/pull/7588)).
- DOC: Rm redundant module from autosummary ([#7599](https://github.com/networkx/networkx/pull/7599)).
- Update numpydoc (1.8) ([#7573](https://github.com/networkx/networkx/pull/7573)).
- Bump minimum pydot version to 3.0 ([#7596](https://github.com/networkx/networkx/pull/7596)).
- CI: Include Python 3.13 in nightly wheel tests ([#7594](https://github.com/networkx/networkx/pull/7594)).
- pydot - Remove Colon Check on Strings ([#7606](https://github.com/networkx/networkx/pull/7606)).
- MAINT: Do not use requirements files in circle CI ([#7553](https://github.com/networkx/networkx/pull/7553)).
- Do not use requirements file in github workflow ([#7495](https://github.com/networkx/networkx/pull/7495)).
- `weisfeiler_lehman_graph_hash`: add `not_implemented_for("multigraph")` decorator ([#7614](https://github.com/networkx/networkx/pull/7614)).
- Update teams doc by running `tools/team_list.py` ([#7616](https://github.com/networkx/networkx/pull/7616)).
- Add single node with self loop check to local and global reaching centrality ([#7350](https://github.com/networkx/networkx/pull/7350)).
- Full test coverage for maxflow in issue #6029 ([#6355](https://github.com/networkx/networkx/pull/6355)).
- CI: Fix typo in nightly run pip install ([#7625](https://github.com/networkx/networkx/pull/7625)).
- DOC: Bring back plausible for docs ([#7639](https://github.com/networkx/networkx/pull/7639)).
- Update minimum dependencies (SPEC 0) ([#7631](https://github.com/networkx/networkx/pull/7631)).
- Update pygraphviz (1.14) ([#7654](https://github.com/networkx/networkx/pull/7654)).
- modified product.py to raise NodeNotFound when ‘root is not in H’ ([#7635](https://github.com/networkx/networkx/pull/7635)).
- Support Python 3.13 ([#7661](https://github.com/networkx/networkx/pull/7661)).
- Use official Python 3.13 release ([#7667](https://github.com/networkx/networkx/pull/7667)).

## 기타

- chore: fix some typos in comments ([#7427](https://github.com/networkx/networkx/pull/7427)).

## 기여자

이 릴리스에 추가된 저자 53명(알파벳순):

- [@finaltrip](https://github.com/finaltrip)
- [@goodactive](https://github.com/goodactive)
- [@inbalh1](https://github.com/inbalh1)
- [@johnthagen](https://github.com/johnthagen)
- [@jrdnh](https://github.com/jrdnh)
- [@lejansenGitHub](https://github.com/lejansenGitHub)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- Alexander Bakhtin ([@bakhtos](https://github.com/bakhtos))
- Ashwin Nayak ([@ashwin-nayak](https://github.com/ashwin-nayak))
- Brigitta Sipőcz ([@bsipocz](https://github.com/bsipocz))
- Casper van Elteren ([@cvanelteren](https://github.com/cvanelteren))
- Charitha Buddhika Heendeniya ([@buddih09](https://github.com/buddih09))
- chrizzftd ([@chrizzFTD](https://github.com/chrizzFTD))
- Cora Schneck ([@cyschneck](https://github.com/cyschneck))
- Dan Schult ([@dschult](https://github.com/dschult))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Ewout ter Hoeven ([@EwoutH](https://github.com/EwoutH))
- Fabian Spaeh ([@285714](https://github.com/285714))
- Gilles Peiffer ([@Peiffap](https://github.com/Peiffap))
- Gregory Shklover ([@gregory-shklover](https://github.com/gregory-shklover))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jim Hull ([@jmhull](https://github.com/jmhull))
- Joye Mang ([@joyemang33](https://github.com/joyemang33))
- Kelvin Chung ([@KelvinChung2000](https://github.com/KelvinChung2000))
- Koushik_Nekkanti ([@KoushikNekkanti](https://github.com/KoushikNekkanti))
- M Bussonnier ([@Carreau](https://github.com/Carreau))
- Marc-Alexandre Côté ([@MarcCote](https://github.com/MarcCote))
- Matt Schwennesen ([@mjschwenne](https://github.com/mjschwenne))
- Matthew Feickert ([@matthewfeickert](https://github.com/matthewfeickert))
- Maverick18 ([@Aditya-Shandilya1182](https://github.com/Aditya-Shandilya1182))
- Michael Bolger ([@mbbolger](https://github.com/mbbolger))
- Miguel Cárdenas ([@miguelcsx](https://github.com/miguelcsx))
- Mohamed Rezk ([@mohamedrezk122](https://github.com/mohamedrezk122))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Mudassir Chapra ([@muddi900](https://github.com/muddi900))
- Orion Sehn ([@OrionSehn](https://github.com/OrionSehn))
- Orion Sehn ([@OrionSehn-personal](https://github.com/OrionSehn-personal))
- Peter Cock ([@peterjc](https://github.com/peterjc))
- Philipp van Kempen ([@PhilippvK](https://github.com/PhilippvK))
- prathamesh shinde ([@prathamesh901](https://github.com/prathamesh901))
- Raj Pawar ([@Raj3110](https://github.com/Raj3110))
- Rick Ratzel ([@rlratzel](https://github.com/rlratzel))
- Rike-Benjamin Schuppner ([@Debilski](https://github.com/Debilski))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Sanchit Ram Arvind ([@sanchitram1](https://github.com/sanchitram1))
- Sebastiano Vigna ([@vigna](https://github.com/vigna))
- STEVEN ADAMS ([@hugehope](https://github.com/hugehope))
- Thomas J. Fan ([@thomasjpfan](https://github.com/thomasjpfan))
- Till Hoffmann ([@tillahoffmann](https://github.com/tillahoffmann))
- Vanshika Mishra ([@vanshika230](https://github.com/vanshika230))
- Woojin Jung ([@WoojinJung-04](https://github.com/WoojinJung-04))
- Yury Fedotov ([@yury-fedotov](https://github.com/yury-fedotov))
- Łukasz ([@lkk7](https://github.com/lkk7))

이 릴리스에 추가된 리뷰어 28명(알파벳순):

- [@finaltrip](https://github.com/finaltrip)
- [@inbalh1](https://github.com/inbalh1)
- [@jrdnh](https://github.com/jrdnh)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- Bhuvneshwar Chouksey ([@gbhuvneshwar](https://github.com/gbhuvneshwar))
- Casper van Elteren ([@cvanelteren](https://github.com/cvanelteren))
- chrizzftd ([@chrizzFTD](https://github.com/chrizzFTD))
- Dan Schult ([@dschult](https://github.com/dschult))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Fabian Spaeh ([@285714](https://github.com/285714))
- Gilles Peiffer ([@Peiffap](https://github.com/Peiffap))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- M Bussonnier ([@Carreau](https://github.com/Carreau))
- Matt Schwennesen ([@mjschwenne](https://github.com/mjschwenne))
- Maverick18 ([@Aditya-Shandilya1182](https://github.com/Aditya-Shandilya1182))
- Michael Bolger ([@mbbolger](https://github.com/mbbolger))
- Miguel Cárdenas ([@miguelcsx](https://github.com/miguelcsx))
- Mohamed Rezk ([@mohamedrezk122](https://github.com/mohamedrezk122))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Orion Sehn ([@OrionSehn](https://github.com/OrionSehn))
- Orion Sehn ([@OrionSehn-personal](https://github.com/OrionSehn-personal))
- Raj Pawar ([@Raj3110](https://github.com/Raj3110))
- Rick Ratzel ([@rlratzel](https://github.com/rlratzel))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Sanchit Ram Arvind ([@sanchitram1](https://github.com/sanchitram1))
- Sebastiano Vigna ([@vigna](https://github.com/vigna))
- Till Hoffmann ([@tillahoffmann](https://github.com/tillahoffmann))
- Woojin Jung ([@WoojinJung-04](https://github.com/WoojinJung-04))

_이 목록은 자동으로 생성되며, 완전하지 않거나 중복이 있을 수 있습니다._
