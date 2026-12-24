<!-- 원문: https://networkx.org/documentation/stable/release/release_3.6.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# networkx 3.6

networkx 3.6의 릴리스를 알리게 되어 기쁩니다!

## 새 기능

- ENH: add normalize option for `subgraph_centrality` and its `_exp` version ([#8340](https://github.com/networkx/networkx/pull/8340)).

## API 변경 사항

- Replace `random_lobster` with `random_lobster_graph` ([#8067](https://github.com/networkx/networkx/pull/8067)).
- Replace `maybe_regular_expander` with `maybe_regular_expander_graph` ([#8050](https://github.com/networkx/networkx/pull/8050)).
- Rm networkx.algorithms.threshold.swap_d ([#8213](https://github.com/networkx/networkx/pull/8213)).
- Expire deprecation of compute_v_structures ([#8281](https://github.com/networkx/networkx/pull/8281)).
- Rm unused dissuade_hubs kwarg from forceatlas2 ([#8293](https://github.com/networkx/networkx/pull/8293)).
- Expire deprecation of link kwarg in node_link fns ([#8282](https://github.com/networkx/networkx/pull/8282)).
- DEP: Deprecate metric_closure ([#8304](https://github.com/networkx/networkx/pull/8304)).

## 개선 사항

- Improve error message for removed `random_tree` function ([#8105](https://github.com/networkx/networkx/pull/8105)).
- Update approx current_flow betweenness to use k directly ([#8007](https://github.com/networkx/networkx/pull/8007)).
- Proposal: update semantics for nonisomorphic trees with order 0 or 1 ([#8083](https://github.com/networkx/networkx/pull/8083)).
- SCC benchmarks and use of `G._adj` in Tarjan algorithm ([#8064](https://github.com/networkx/networkx/pull/8064)).
- Performance improvement and tests for `edges_equal` ([#8077](https://github.com/networkx/networkx/pull/8077)).
- optimise `is_reachable()` ([#8112](https://github.com/networkx/networkx/pull/8112)).
- Optimise harmonic centrality ([#8158](https://github.com/networkx/networkx/pull/8158)).
- feat(drawing): add missing connection styles in `draw_networkx_edge_labels` and `display` ([#8108](https://github.com/networkx/networkx/pull/8108)).
- Optimizing Dijkstra’s paths to target (~50x faster for graphs with multiple-hops shortest path) ([#8023](https://github.com/networkx/networkx/pull/8023)).
- Add `all_triangles` generator yielding all unique triangles in a graph ([#8135](https://github.com/networkx/networkx/pull/8135)).
- refactor: simplify `k_factor` ([#8139](https://github.com/networkx/networkx/pull/8139)).
- feat: add directed star graph ([#8151](https://github.com/networkx/networkx/pull/8151)).
- Faster `intersection_array` computation for checking distance-regularity ([#7181](https://github.com/networkx/networkx/pull/7181)).
- enh: short-circuit in `is_regular` for directed graphs ([#8138](https://github.com/networkx/networkx/pull/8138)).
- Avoid re-exploring nodes in Kosaraju’s SCC algorithm ([#8056](https://github.com/networkx/networkx/pull/8056)).
- trust rank implementation and testing ([#8165](https://github.com/networkx/networkx/pull/8165)).
- Add hyper_wiener_index function ([#8184](https://github.com/networkx/networkx/pull/8184)).
- Bidirectional dijkstra optimization: from 1.1x to 25x faster ([#8206](https://github.com/networkx/networkx/pull/8206)).
- Implement the algorithm to find the centroid(s) of a tree ([#8089](https://github.com/networkx/networkx/pull/8089)).
- Set length threshold in FR and use np.clip ([#8145](https://github.com/networkx/networkx/pull/8145)).
- Add panther++ ([#4400](https://github.com/networkx/networkx/pull/4400)).
- maint: use `nx.circulant_graph` to generate Harary graphs ([#8189](https://github.com/networkx/networkx/pull/8189)).
- ENH: add `directed` kwarg to `edges_equal` ([#8192](https://github.com/networkx/networkx/pull/8192)).
- Optimizing Dijkstra’s path construction for all targets case ([#8218](https://github.com/networkx/networkx/pull/8218)).
- ENH: adds ISMAGS support for directed and multigraph with tests and refactor ([#8274](https://github.com/networkx/networkx/pull/8274)).
- Dispatch classes such as `nx.Graph(backend=...)` ([#7760](https://github.com/networkx/networkx/pull/7760)).
- ENH: Add is_perfect_graph using SPGT (follow-up to #8111) ([#8318](https://github.com/networkx/networkx/pull/8318)).
- Add benchmark suite for shortest path algorithms on weighted graphs ([#8059](https://github.com/networkx/networkx/pull/8059)).
- Adding Generalized Petersen Graph ([#8147](https://github.com/networkx/networkx/pull/8147)).
- ENH: add normalize option for `subgraph_centrality` and its `_exp` version ([#8340](https://github.com/networkx/networkx/pull/8340)).
- FEAT: Add a describe method for some basic info about graphs ([#8338](https://github.com/networkx/networkx/pull/8338)).

## 버그 수정

- Add Python 3.14 to testing matrix ([#8096](https://github.com/networkx/networkx/pull/8096)).
- Fix round-trip to and from pygraphviz.AGraph setting spurious graph attributes ([#8121](https://github.com/networkx/networkx/pull/8121)).
- Add input validation to `non_randomness()` and clarify its behavior ([#8057](https://github.com/networkx/networkx/pull/8057)).
- Ensure that backend names are valid Python identifiers ([#8160](https://github.com/networkx/networkx/pull/8160)).
- fix: resolve failure to pickle.loads(pickle.dumps(PlanarEmbedding())) ([#8186](https://github.com/networkx/networkx/pull/8186)).
- Add GEXF 1.3 to the recognized GEXF versions ([#8196](https://github.com/networkx/networkx/pull/8196)).
- BUG: Raise on directed graphs in `nx.find_cliques_recursive` ([#8211](https://github.com/networkx/networkx/pull/8211)).
- fix `optimize_edit_paths` handling of self-loops ([#8207](https://github.com/networkx/networkx/pull/8207)).
- BUG: add check for isolated nodes in `degree_sequence_tree` ([#8235](https://github.com/networkx/networkx/pull/8235)).
- Mehlorn Steiner Tree ([#8052](https://github.com/networkx/networkx/pull/8052)).
- BUG/MAINT: fix edge betweenness centrality scaling when `k<N` and merge all b.c. rescale helper functions ([#8256](https://github.com/networkx/networkx/pull/8256)).
- Fix node attributes on lattice graphs ([#8311](https://github.com/networkx/networkx/pull/8311)).
- BUG: allow graphs with nonstandard node labels in FISTA ([#8332](https://github.com/networkx/networkx/pull/8332)).
- Make dominance functions consistent with definitions ([#8061](https://github.com/networkx/networkx/pull/8061)).
- Pin last value to 1.0 in `cumulative_distribution` to address floating-point errors ([#8342](https://github.com/networkx/networkx/pull/8342)).

## 문서

- Fix `min_weight_matching` ([#8062](https://github.com/networkx/networkx/pull/8062)).
- Update deploy-docs yml to use Python 3.12 when deploying the docs ([#8102](https://github.com/networkx/networkx/pull/8102)).
- DOC: Add missing params to bfs_layout docstring ([#8086](https://github.com/networkx/networkx/pull/8086)).
- Add input validation to `non_randomness()` and clarify its behavior ([#8057](https://github.com/networkx/networkx/pull/8057)).
- doc: improve docstring for hypercube_graph ([#8012](https://github.com/networkx/networkx/pull/8012)).
- Improved documentation for boundary_expansion function ([#7905](https://github.com/networkx/networkx/pull/7905)).
- DOC: Add docstring example count number of unique triangles ([#8144](https://github.com/networkx/networkx/pull/8144)).
- Add function bfs_labeled_edges to docs ([#8149](https://github.com/networkx/networkx/pull/8149)).
- Fix issues with urls in HITS reference docs ([#8156](https://github.com/networkx/networkx/pull/8156)).
- Correct the docs for `display()` keyword `node_pos` ([#8153](https://github.com/networkx/networkx/pull/8153)).
- Adding Notes on Multi-Target Shortest Path Queries ([#8169](https://github.com/networkx/networkx/pull/8169)).
- 3d facebook plot example ([#6893](https://github.com/networkx/networkx/pull/6893)).
- trust rank implementation and testing ([#8165](https://github.com/networkx/networkx/pull/8165)).
- Improve docs for `all_neighbors()` ([#8166](https://github.com/networkx/networkx/pull/8166)).
- Adding shortest-paths documentation ([#8187](https://github.com/networkx/networkx/pull/8187)).
- Add Linux Foundation health score badge to README ([#8219](https://github.com/networkx/networkx/pull/8219)).
- DOC: Add docstring for `number_of_cliques` ([#8216](https://github.com/networkx/networkx/pull/8216)).
- DOC: add docstring for `degree_sequence_tree` ([#8236](https://github.com/networkx/networkx/pull/8236)).
- DOC: Add examples to contracted_nodes ([#7856](https://github.com/networkx/networkx/pull/7856)).
- DOC: fix wrong reference in `leiden` docs ([#8277](https://github.com/networkx/networkx/pull/8277)).
- Fix over-indentation of list in chordless_cycles docstring ([#8288](https://github.com/networkx/networkx/pull/8288)).
- Add iplotx to network drawing documentation ([#8289](https://github.com/networkx/networkx/pull/8289)).
- Fix sphinx build errors ([#8303](https://github.com/networkx/networkx/pull/8303)).
- DOC: Move deprecation procedure from contributing->dev guide ([#8308](https://github.com/networkx/networkx/pull/8308)).
- DOC: add gallery example for metric_closure ([#8306](https://github.com/networkx/networkx/pull/8306)).
- Cross-link Platonic graphs in See Also section ([#8307](https://github.com/networkx/networkx/pull/8307)).
- Add seealso crosslinks between lattice graphs ([#8310](https://github.com/networkx/networkx/pull/8310)).
- CI,DOC: Only run one parallel betweenness example ([#8305](https://github.com/networkx/networkx/pull/8305)).
- DOC: rework betweenness centrality docstrings ([#8264](https://github.com/networkx/networkx/pull/8264)).
- Rm 3D layout and animation from greedy_color example ([#8315](https://github.com/networkx/networkx/pull/8315)).
- DOC: Clarify node and edge removal behavior in tutorial ([#8321](https://github.com/networkx/networkx/pull/8321)).
- Improving connected module docs ([#8267](https://github.com/networkx/networkx/pull/8267)).
- Docs: add nx-neptune backend documentation ([#8258](https://github.com/networkx/networkx/pull/8258)).
- Improving shortest paths docs when there is no path between source and target ([#8327](https://github.com/networkx/networkx/pull/8327)).
- Adding floating point considerations to tutorial ([#8324](https://github.com/networkx/networkx/pull/8324)).
- Adding Dijkstra’s algo specific doc ([#8286](https://github.com/networkx/networkx/pull/8286)).
- Minor documentation build improvements ([#8329](https://github.com/networkx/networkx/pull/8329)).
- Clarify the meaning of the cutoff parameter in some path-finding functions ([#7487](https://github.com/networkx/networkx/pull/7487)).
- Switch to the NumFOCUS Code of Conduct ([#8320](https://github.com/networkx/networkx/pull/8320)).
- Fix formatting for release docs ([#8336](https://github.com/networkx/networkx/pull/8336)).
- DOC: Add warning about special GEXF reserved keywords ([#8343](https://github.com/networkx/networkx/pull/8343)).
- Adding @amcandio as contributor ([#8345](https://github.com/networkx/networkx/pull/8345)).
- Fix sphinx warnings 3.6rc ([#8352](https://github.com/networkx/networkx/pull/8352)).

## 유지 관리

- Rm extraneous print from nx.display ([#8084](https://github.com/networkx/networkx/pull/8084)).
- Remove structuralholes.py from `needs_(num|sci)py` ([#8088](https://github.com/networkx/networkx/pull/8088)).
- Refactor image comparison tests ([#8097](https://github.com/networkx/networkx/pull/8097)).
- Update deploy-docs yml to use Python 3.12 when deploying the docs ([#8102](https://github.com/networkx/networkx/pull/8102)).
- Fix typo in extra name ([#8103](https://github.com/networkx/networkx/pull/8103)).
- MAINT: Support PEP 639 for license metadata ([#8100](https://github.com/networkx/networkx/pull/8100)).
- Use `scipy.sparse` array versions where applicable ([#8080](https://github.com/networkx/networkx/pull/8080)).
- pass numpy seed by value not index ([#8116](https://github.com/networkx/networkx/pull/8116)).
- Maintenance for broadcasting.py ([#8082](https://github.com/networkx/networkx/pull/8082)).
- Bump the actions group across 1 directory with 6 updates ([#8085](https://github.com/networkx/networkx/pull/8085)).
- Revert dict comprehensions -> dict.fromkeys accidentally introduced in #8017 ([#8018](https://github.com/networkx/networkx/pull/8018)).
- refactor: improve `generate_adjlist` ([#8146](https://github.com/networkx/networkx/pull/8146)).
- MAINT: Weekly cron job to run dispatch test with an extensive matrix ([#8154](https://github.com/networkx/networkx/pull/8154)).
- Add benchmarks for multisrc_dijkstra over many small graphs ([#8164](https://github.com/networkx/networkx/pull/8164)).
- test: clean up `k_factor` tests ([#8140](https://github.com/networkx/networkx/pull/8140)).
- Use `pytest.raises` as a context ([#8170](https://github.com/networkx/networkx/pull/8170)).
- Testing sentinel-node trick ([#8171](https://github.com/networkx/networkx/pull/8171)).
- chore: make benchmarking and release requirements extras in `pyproject.toml` ([#8172](https://github.com/networkx/networkx/pull/8172)).
- Add benchmarks for is_regular ([#8173](https://github.com/networkx/networkx/pull/8173)).
- MAINT: use `matrix_power` from `scipy.sparse` in `number_of_walks` ([#8197](https://github.com/networkx/networkx/pull/8197)).
- MAINT: remove `try except` for `tomllib` in `generate_requirements` ([#8198](https://github.com/networkx/networkx/pull/8198)).
- MAINT: Ignore graph hashing warnings in tests ([#8205](https://github.com/networkx/networkx/pull/8205)).
- STY: Variable rename proposal in bidirectional_dijkstra ([#8210](https://github.com/networkx/networkx/pull/8210)).
- MAINT: Rm print from threshold_graph ([#8212](https://github.com/networkx/networkx/pull/8212)).
- feat(api): update non-tree check in `_tree_center` and move to `tree` subpackage ([#8174](https://github.com/networkx/networkx/pull/8174)).
- TST: add seed for `random_cograph` test ([#8228](https://github.com/networkx/networkx/pull/8228)).
- Update links for broken testing badge in README ([#8234](https://github.com/networkx/networkx/pull/8234)).
- Clarifying `@_dispatchable(name=` ([#8168](https://github.com/networkx/networkx/pull/8168)).
- MAINT/TST: increase non-`slow` coverage in `k_components` ([#8239](https://github.com/networkx/networkx/pull/8239)).
- MAINT/TST: clean up tests for `degree_seq` ([#8257](https://github.com/networkx/networkx/pull/8257)).
- Use CircleCI for coverage workflow ([#8178](https://github.com/networkx/networkx/pull/8178)).
- Bump the actions group across 1 directory with 5 updates ([#8261](https://github.com/networkx/networkx/pull/8261)).
- BUG/MAINT: fix edge betweenness centrality scaling when `k<N` and merge all b.c. rescale helper functions ([#8256](https://github.com/networkx/networkx/pull/8256)).
- DOC/MAINT: Use `itertools.pairwise` in `pairwise` and add docstring ([#8201](https://github.com/networkx/networkx/pull/8201)).
- Optimizing is_connected ([#8266](https://github.com/networkx/networkx/pull/8266)).
- Rm outdated codecov badge from README ([#8272](https://github.com/networkx/networkx/pull/8272)).
- CI: Move slow tests from coverage to dedicated run ([#8273](https://github.com/networkx/networkx/pull/8273)).
- Move coverage configuration to pyproject.toml ([#8287](https://github.com/networkx/networkx/pull/8287)).
- Making weakly connected logic consistent with connected logic ([#8285](https://github.com/networkx/networkx/pull/8285)).
- Bump scientific-python/circleci-artifacts-redirector-action from 1.2.0 to 1.3.1 in the actions group ([#8309](https://github.com/networkx/networkx/pull/8309)).
- CI: Add nicer rendering of env contents ([#8301](https://github.com/networkx/networkx/pull/8301)).
- CI: Install ffmpeg in circleci docs pipeline ([#8291](https://github.com/networkx/networkx/pull/8291)).
- Add/bump Python 3.14 to testing matrices ([#8319](https://github.com/networkx/networkx/pull/8319)).
- Rm 3D layout and animation from greedy_color example ([#8315](https://github.com/networkx/networkx/pull/8315)).
- MAINT: Remove unused sphinx extensions from conf.py ([#8314](https://github.com/networkx/networkx/pull/8314)).
- optimize _single_shortest_path function ([#6337](https://github.com/networkx/networkx/pull/6337)).
- Add autoflake and pyupgrade as manual pre-commit hooks ([#7870](https://github.com/networkx/networkx/pull/7870)).
- ignore autoflake and pyupgrade changes ([#8333](https://github.com/networkx/networkx/pull/8333)).
- Revert “ignore autoflake and pyupgrade changes” ([#8334](https://github.com/networkx/networkx/pull/8334)).
- Bump actions/upload-artifact from 4 to 5 in the actions group ([#8335](https://github.com/networkx/networkx/pull/8335)).

## 기타

- TST: improve coverage for `generators/deg_seq.py` ([#8226](https://github.com/networkx/networkx/pull/8226)).
- TST: test `max_iter` in `asyn_fluidc` ([#8224](https://github.com/networkx/networkx/pull/8224)).
- MAINT: clean up tests for `steiner_tree` ([#8259](https://github.com/networkx/networkx/pull/8259)).
- TST: add non-`slow` coverage for random graph generators ([#8252](https://github.com/networkx/networkx/pull/8252)).
- TST: Add a nonslow test for `all_node_cuts` with shortest augmenting path flow function ([#8230](https://github.com/networkx/networkx/pull/8230)).
- TST/MAINT: add non-slow coverage for random generators ([#8233](https://github.com/networkx/networkx/pull/8233)).
- TST: add coverage for `isomorphvf2` ([#8251](https://github.com/networkx/networkx/pull/8251)).
- TST: ensure determinism in `nx_pylab` drawing tests ([#8232](https://github.com/networkx/networkx/pull/8232)).
- TST: add `random_k_out_graph` to tests to hit `try except` path ([#8231](https://github.com/networkx/networkx/pull/8231)).
- TST: add coverage for some branches in `internet_as_graphs.py` ([#8225](https://github.com/networkx/networkx/pull/8225)).
- TST: test `topo_sort` skips visited nodes in `goldberg_radzik` ([#8279](https://github.com/networkx/networkx/pull/8279)).
- CI: Use tag protection rulesets to control releases ([#8337](https://github.com/networkx/networkx/pull/8337)).

## 기여자

이 릴리스에 추가된 저자 40명(알파벳순):

- [@Aka2210](https://github.com/Aka2210)
- [@dean985](https://github.com/dean985)
- [@georako](https://github.com/georako)
- [@georakom](https://github.com/georakom)
- [@ishrathtahaseen-9](https://github.com/ishrathtahaseen-9)
- [@rudyarthur](https://github.com/rudyarthur)
- [@sourabh-sudesh-paradeshi](https://github.com/sourabh-sudesh-paradeshi)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- Adriano Meligrana ([@Tortar](https://github.com/Tortar))
- akshita ([@akshitasure12](https://github.com/akshitasure12))
- Albert Koppelmaa ([@albastardoto](https://github.com/albastardoto))
- Alejandro Candioti ([@amcandio](https://github.com/amcandio))
- Andrew Carbonetto ([@acarbonetto](https://github.com/acarbonetto))
- Anthony Labarre ([@alabarre](https://github.com/alabarre))
- Casper van Elteren ([@cvanelteren](https://github.com/cvanelteren))
- Colman Bouton ([@LorentzFactor](https://github.com/LorentzFactor))
- Dan Schult ([@dschult](https://github.com/dschult))
- dgpb ([@dg-pb](https://github.com/dg-pb))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Fabio Zanini ([@iosonofabio](https://github.com/iosonofabio))
- Fei Pan ([@fei0319](https://github.com/fei0319))
- Florian2Richter ([@Florian2Richter](https://github.com/Florian2Richter))
- Gilles Peiffer ([@Peiffap](https://github.com/Peiffap))
- Gustavo Ataide ([@gustavo-ataide](https://github.com/gustavo-ataide))
- Hadrien Crassous ([@Hadrien-Cr](https://github.com/Hadrien-Cr))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jeff Bradberry ([@jbradberry](https://github.com/jbradberry))
- Jonathan Reimer ([@jonathimer](https://github.com/jonathimer))
- Maninder Dhanauta ([@Maninder-sd](https://github.com/Maninder-sd))
- Marcus Fedarko ([@fedarko](https://github.com/fedarko))
- Mauricio Souza de Alencar ([@mdealencar](https://github.com/mdealencar))
- Michael Recachinas ([@mrecachinas](https://github.com/mrecachinas))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Peter Cock ([@peterjc](https://github.com/peterjc))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Stefano Vallodoro ([@ilvallod](https://github.com/ilvallod))
- Supreeth Mysore Venkatesh ([@supreethmv](https://github.com/supreethmv))
- Till Hoffmann ([@tillahoffmann](https://github.com/tillahoffmann))
- Yasser El Haddar ([@Yasserelhaddar](https://github.com/Yasserelhaddar))
- Yasser El Haddar ([@YasserElHaddar16](https://github.com/YasserElHaddar16))

이 릴리스에 추가된 리뷰어 24명(알파벳순):

- [@Aka2210](https://github.com/Aka2210)
- [@dean985](https://github.com/dean985)
- [@georakom](https://github.com/georakom)
- [@ishrathtahaseen-9](https://github.com/ishrathtahaseen-9)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- akshita ([@akshitasure12](https://github.com/akshitasure12))
- Alejandro Candioti ([@amcandio](https://github.com/amcandio))
- Anthony Labarre ([@alabarre](https://github.com/alabarre))
- Christian Clauss ([@cclauss](https://github.com/cclauss))
- Colman Bouton ([@LorentzFactor](https://github.com/LorentzFactor))
- Dan Schult ([@dschult](https://github.com/dschult))
- dgpb ([@dg-pb](https://github.com/dg-pb))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Fei Pan ([@fei0319](https://github.com/fei0319))
- Gilles Peiffer ([@Peiffap](https://github.com/Peiffap))
- Hiroki Hamaguchi ([@HirokiHamaguchi](https://github.com/HirokiHamaguchi))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jeff Bradberry ([@jbradberry](https://github.com/jbradberry))
- Marcus Fedarko ([@fedarko](https://github.com/fedarko))
- Michael Recachinas ([@mrecachinas](https://github.com/mrecachinas))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Supreeth Mysore Venkatesh ([@supreethmv](https://github.com/supreethmv))
- Yasser El Haddar ([@YasserElHaddar16](https://github.com/YasserElHaddar16))

_이 목록은 자동으로 생성되며, 완전하지 않거나 중복이 있을 수 있습니다._
