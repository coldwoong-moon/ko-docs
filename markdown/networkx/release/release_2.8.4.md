<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.4.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.4

릴리스 날짜: 2022년 6월 13일

Python 3.8, 3.9, 3.10을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 병합된 PR

- Bump release version
- Clean up maximal_independent_set tests (#5567)
- MAINT: Cleanup centrality module, remove unused variables (#5308)
- importorskip scipy instead of numpy for total spanning tree (#5693)
- Add initial_graph parameter to scale_free_graph and deprecate create_using (#5697)
- Add docstring example for attr transfer to linegraph. (#5698)
- Update ISMAGS.analyze_symmetry docstring. (#5696)
- Add default value p=2 for minkowski distance metric. (#5700)
- Update inline code to inline math in docstring (#5701)
- Update multigraph docstrings to reflect [`remove_edges_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.remove_edges_from.html) behavior. (#5699)
- Update simple_cycles docstring w/ yields and examples (#5709)
- Chromatic polynomial (#5675)
- Catch ‘:’ explicitly while working with pydot (#5710)
- Revert “Add workaround for pytest failures on 3.11b2” (#5717)
- Default to lightmode for documentation (#5715)
- Dont compute all biconnected components in `is_biconnected()` (#5688)
- Some more changes to make pytest-randomly happy (#5719)
- Add durations flag to coverage run on CI. (#5718)
- Recover order of layers in multipartite_layout when layers are sortable (#5705)
- Update doc requirements (#5711)
- Touchups to MG and MDG edges docstrings. (#5708)
- Add PendingDeprecation for pydot (#5721)
- Add example of topo_order kwarg to dag_longest_path (#5728)
- CI: add pytest-randomly workflow. (#4553)

## 기여자

- Ross Barnowski
- Szabolcs Horvát
- Lucas H. McCabe
- Jarrod Millman
- Mridul Seth
- Matus Valo
