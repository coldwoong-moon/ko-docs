<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.3.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.3

릴리스 날짜: 2022년 6월 4일

Python 3.8, 3.9, 3.10을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 병합된 PR

- Bump release version
- 릴리스 절차를 업데이트했습니다
- added example to closeness.py (#5645)
- Extract valid kwds from the function signature for draw_networkx_* (#5660)
- Error out when pydot fails to correctly parse node names (#5667)
- Remove redundant py2 numeric conversions (#5661)
- Correcting a typo in the references (#5677)
- Add workaround for pytest failures on 3.11-beta2 (#5680)
- Moved random_spanning_tree to public API (#5656)
- More tests for clustering (upstreaming from graphblas-algorithms) (#5673)
- Remove unused logic in nonisomorphic_trees (#5682)
- equitable_coloring: Get lazily first item instead of creating whole list (#5668)
- Update subgraph views tests to pass with out of order execution (#5683)
- Use isort with pre-commit to enforce import guidelines (#5659)
- ignore isort commit from git blame (#5684)
- Another catch by pytest-randomly (#5685)
- Remove unused file from utils.test (#5687)
- Update release requirements (#5690)
- Update developer requirements (#5689)
- 이전 릴리스 노트를 수정했습니다

## 기여자

- Ross Barnowski
- Jon Crall
- Lukong123
- Jarrod Millman
- RATCOinc
- Matt Schwennesen
- Mridul Seth
- Matus Valo
- Erik Welch
