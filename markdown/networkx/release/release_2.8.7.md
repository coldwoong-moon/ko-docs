<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.7.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8.7

릴리스 날짜: 2022년 10월 1일

Python 3.8, 3.9, 3.10을 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

사소한 문서 수정과 버그 수정

## 병합된 PR

- Bump release version
- Fixed unused root argument in has_bridges (#5846)
- docstring updates for [`union`](../reference/algorithms/generated/networkx.algorithms.operators.binary.union.md), [`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html), and [`compose`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.compose.html) (#5892)
- Updated networkx/classes/function.py . Solves Issue #5463 (#5474)
- Improved documentation for all_simple_paths (#5944)
- Change is_path to return False when node not in G instead of raising exception (#5943)
- Minor docstring touchups and test refactor for [`is_path`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_path.html) (#5967)
- Update documentation header links for latest pydata-sphinx-theme (#5966)
- Fix failing example due to mpl 3.6 colorbar. (#5994)
- Add Tidelift security vulnerability link (#6001)
- Update linters (#6006)

## 개선

- [[#5943](https://github.com/networkx/networkx/pull/5943)] 이전에는 `path` 인수에 그래프에 없는 노드가 들어 있으면 `is_path`가 [`KeyError`](../../python/builtins/exceptions.md#KeyError "(in Python v3.15)")를 발생시켰습니다. 이제 이 경우 `is_path`가 예외를 발생시키는 대신 [`False`](../../python/builtins/constants.md#False "(in Python v3.15)")를 반환하도록 동작을 갱신했습니다.

## 기여자

- Juanita Gomez
- Kevin Brown
- 0ddoes
- pmlpm1986
- Dan Schult
- Jarrod Millman
