<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.6.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.6

릴리스 날짜: 2022년 8월 22일

Python 3.8, 3.9, 3.10을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 병합된 PR

- Add random_spanning_tree to documentation (#5810)
- DOC: Switch to enumerated list in quotient_graph docstring (#5837)
- Add warning to nx_agraph about layout nondeterminism. (#5832)
- Update docs to include description of the `return_seen` kwarg (#5891)
- Add cache reset for when G._node is changed (#5894)
- Allow classes to relabel nodes – casting (#5903)
- Update lattice.py (#5914)
- Add to about_us.rst (#5919)
- Update precommit hooks (#5923)
- Remove old Appveyor cruft (#5924)
- signature change for `node_link` functions: for issue #5787 (#5899)
- Allow unsortable nodes in approximation.treewidth functions (#5921)
- Fix Louvain_partitions by yielding a copy of the sets in the partition gh-5901 (#5902)
- Adds `` `nx.bfs_layers` `` method (#5879)
- Add function bfs_layers to docs (#5932)
- Propose to make new node_link arguments keyword only. (#5928)
- Bump nodelink args deprecation expiration to v3.2 (#5933)
- Add examples to lowest common ancestors algorithms (#5531)
- Naive lowest common ancestor implementation (#5736)
- Add examples for the condensation function (#5452)
- Minor doc fixups (#5868)
- update all_pairs_lca docstrings (#5876)
- Improve LCA input validation (#5877)
- Replace LCA with naive implementations (#5883)
- Update release notes
- docstring update to lexicographical_topological_sort issue 5681 (#5930)
- Support matplotlib 3.6rc1 failure (#5937)

## 개선

- [[#5883](https://github.com/networkx/networkx/pull/5883)] 여러 버그를 수정하고 성능을 개선하기 위해 `lowest_common_ancestor`와 `all_pairs_lowest_common_ancestor`의 구현을 “단순한” 알고리즘으로 교체합니다.

## 기여자

- Tanmay Aeron
- Ross Barnowski
- Kevin Brown
- Matthias Bussonnier
- Tigran Khachatryan
- Dhaval Kumar
- Jarrod Millman
- Sultan Orazbayev
- Dan Schult
- Matt Schwennesen
- Dilara Tekinoglu
- kpetridis
