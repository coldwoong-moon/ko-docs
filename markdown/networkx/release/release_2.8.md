<!-- 원문: https://networkx.org/documentation/stable/release/release_2.8.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.8

릴리스 날짜: 2022년 4월 9일

Python 3.8, 3.9, 3.10을 지원합니다

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 5주가 넘는 기간 동안 18명의 기여자가 48개의 풀 리퀘스트로 작업한 결과입니다. NetworkX 3.0 이전의 마지막 릴리스입니다. 곧 나올 3.0 릴리스를 미리 보려면 2.X에서 3.0으로 옮기는 분들을 위한 [마이그레이션 안내](https://networkx.org/documentation/latest/release/migration_guide_from_2.x_to_3.0.html) 초안을 참고하세요.

## 개선

- [`average_neighbor_degree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.average_neighbor_degree.html)에서 유향 그래프의 처리를 바로잡았습니다. 이전에는 나가는 이웃의 차수만 더한 다음 “in” 또는 “out” 또는 “in+out” 이웃의 수로 나누었습니다. 따라서 평균조차 아니었습니다. 이 수정으로 `source` = “in” 또는 “out” 또는 “in+out”으로 지정한 이웃 집단의 평균 차수가 됩니다. 예를 들면 다음과 같습니다.

  ```python
  >>> G = nx.path_graph(3, create_using=nx.DiGraph)
  >>> print(nx.average_neighbor_degree(G, source="in", target="in"))
  {0: 0.0, 1: 1.0, 2: 1.0}
  ```

  이전에는 이 코드가 `{0: 0.0, 1: 1.0, 2: 0.0}`을 만들었습니다. 참고: 노드 0과 2는 말이 되지 않게 처리되었습니다. 노드 0의 계산된 값은 1/0이었고 0으로 변환되었습니다(분자는 후속 노드를 보는데 분모는 선행 노드를 셈). 노드 2의 계산된 값은 0/1 = 0.0이었습니다(이번에도 위는 후속 노드인데 아래는 선행 노드).

  이제 노드 0의 계산된 값은 0.0/0이며 이를 0.0으로 처리합니다. 노드 2의 계산된 값은 1/1 = 1.0입니다. 둘 다 위와 아래에서 같은 이웃을 다룹니다.

## API 변경 사항

- [[#5394](https://github.com/networkx/networkx/pull/5394)] `min_weight_matching` 함수는 더 이상 `maxcardinality` 매개변수에 따라 동작하지 않습니다. 이를 False로 설정하면 min_weight_matching의 결과에 간선이 전혀 없게 되기 때문입니다. 합리적인 옵션은 True뿐입니다. 이 매개변수는 v3.0에서 완전히 제거됩니다.

## 사용 중단

- [[#5227](https://github.com/networkx/networkx/pull/5227)] `greedy_modularity_communities`의 매개변수 이름 `n_communities`를 사용 중단하고 `cutoff`를 사용하도록 합니다.
- [[#5422](https://github.com/networkx/networkx/pull/5422)] `extrema_bounding`을 사용 중단합니다. 대신 관련 거리 측도를 `usebounds=True`와 함께 사용하세요.
- [[#5427](https://github.com/networkx/networkx/pull/5427)] `dict_to_numpy_array1`과 `dict_to_numpy_array2`를 사용 중단하고, 둘을 모두 처리하는 `dict_to_numpy_array`를 사용하도록 합니다.
- [[#5428](https://github.com/networkx/networkx/pull/5428)] `utils.misc.to_tuple`을 사용 중단합니다.

## 병합된 PR

- 문서를 수정했습니다
- 릴리스 노트를 수정했습니다
- Bump release version
- Fix missing backticks (#5381)
- Add Generator support to create_py_random_state. (#5380)
- modularity_max: introduce enforce_n_communities parameter (#5227)
- First draft. (#5359)
- Updated MultiDiGraph documentation to include more examples of actually (#5387)
- Multigraph docs update (#5389)
- Updates to greedy_modularity_communities docs (#5390)
- Finish up NXEP 4 first draft (#5391)
- Correct typo in docstring (int -> float) (#5398)
- DOC: examples code blacks needs a blank line (#5401)
- Add support for multigraphs to nx.bridges. (#5397)
- Update extrema bounding method for compute=”eccentricities” parameter (#5409)
- Add Tutte polynomial (#5265)
- Update sparse6 urls to use https (#5424)
- Deprecate extrema bounding (#5422)
- Add NXEP4 to developer toctree and fix broken links (#5420)
- Rm _inherit_doc - default behavior as of Python 3.5. (#5416)
- Minor improvements from general code readthrough (#5414)
- Ignore formatting changes with black, pep8 for git blame (#5405)
- Deprecate dict to numpy helpers (#5427)
- Deprecate `to_tuple` (#5430)
- Fix average_neighbor_degree calculations for directed graph (#5404)
- Parametrize tutte polynomial tests (#5431)
- Update black (#5438)
- Ignore black formatting (#5440)
- Update sphinx (#5439)
- Use https links for conference.scipy.org (#5441)
- Don’t use graph6 with directed graphs (#5443) (#5444)
- Fix min_weight_matching to convert edge weights without reciprocal (#5394)
- Make sympy extra dep (#5454)
- Optimize prim for mst (#5455)
- Adding more examples for to_numpy_array method’s usage (#5451)
- MAINT: Prim MST test didn’t pass algorithm name to all unit tests (#5457)
- Fixed wrong dict factory usage on MultiDiGraph (#5456)
- added extra condition for fancy arrow colors (#5407)
- Update dependencies (#5468)
- Update release notes
- Designate 2.8rc1 release
- Bump release version
- DOCS: add some guidelines for references (#5476)
- Fix for issue 5212 (#5471)
- shortest_path() example (#5491)
- Rm incorrect reference from spiral_layout docstring. (#5503)
- Improve docstring for bethe_hessian_matrix (#5458)
- Add notes about NumPy/SciPy integration to NX 2->3 migration guide (#5505)
- Run black on docs (#5513)

## 기여자

- Ross Barnowski
- Riccardo Bucco
- Matthias Bussonnier
- FabianBall
- Martha Frysztacki
- Chris Keefe
- Lukong123
- Peter Mawhorter
- Lucas H. McCabe
- Jarrod Millman
- Sultan Orazbayev
- Dan Schult
- Seon82
- Mridul Seth
- Nikita Sharma
- Dilara Tekinoglu
- blokhinnv
- yusuf-csdev
