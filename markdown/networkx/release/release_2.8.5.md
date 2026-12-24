<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.5.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.5

릴리스 날짜: 2022년 7월 18일

Python 3.8, 3.9, 3.10을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 병합된 PR

- Bump release version
- Check that nodes have “pos” attribute in geometric_edges (#5707)
- Correct louvain formula, solve infinite loops (#5713)
- Add more comprehensive tests for pydot (#5792)
- Compute [`is_strongly_connected`](../reference/algorithms/generated/networkx.algorithms.components.is_strongly_connected.md) lazily (#5793)
- Compute [`is_weakly_connected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_weakly_connected.html) lazily (#5795)
- Updated astar docstring (#5797)
- Fix typo in bipartite closeness_centrality and thought-o in tests (#5800)
- Fix pydot colon check node-to-str conversion (#5809)
- Temporary fix for failing tests w/ scipy1.9. (#5816)
- Update distance parameter description. (#5819)
- Fix #5817 (#5822)
- Attempt to reverse slowdown from hasattr needed for cached_property (#5836)
- Update tests in base class and simple rename in convert.py (#5848)
- Move factory attributes to the class instead of instance. (#5850)
- Point to the latest URL for the description. (#5852)
- Gallery example: Morse code alphabet as a prefix tree (#5867)
- make lazy_import private and remove its internal use (#5878)
- Run CI against v2.8 branch
- CI: add explicit path while installing pygraphviz wheels on macOS in GHA (#5805)
- Deploy docs on v2.8 branch

## 기여자

- Ross Barnowski
- Shaked Brody
- Lior
- Jarrod Millman
- Tomoya Nishide
- Dimitrios Papageorgiou
- Dan Schult
- Matt Schwennesen
- Mridul Seth
- Matus Valo
