<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.simrank_similarity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# simrank_similarity

**simrank_similarity(*G*, *source=None*, *target=None*, *importance_factor=0.9*, *max_iterations=1000*, *tolerance=0.0001*)**
  그래프 `G`에 있는 노드의 SimRank 유사도를 반환합니다.

  SimRank는 “비슷한 객체들이 참조하는 두 객체는 서로 비슷한 것으로 간주한다”는 유사도 메트릭입니다 [[1]](#reae6a314cb3b-1).

  논문에 나온 의사 코드 정의는 다음과 같습니다:

  ```python
  def simrank(G, u, v):
      in_neighbors_u = G.predecessors(u)
      in_neighbors_v = G.predecessors(v)
      scale = C / (len(in_neighbors_u) * len(in_neighbors_v))
      return scale * sum(
          simrank(G, w, x) for w, x in product(in_neighbors_u, in_neighbors_v)
      )
  ```

  여기서 `G`는 그래프, `u`는 소스, `v`는 타깃이고, `C`는 0과 1 사이의 부동소수점 감쇠 계수 또는 중요도 계수입니다.

  노드 유사도를 구하는 SimRank 알고리즘은 [[2]](#reae6a314cb3b-2) 에 정의되어 있습니다.

  **매개변수:**
    **G : NetworkX graph**
      NetworkX 그래프

    **source : 노드**
      이 값을 지정하면 반환되는 딕셔너리는 그래프의 각 노드 `v`를 `source`와 `v` 사이의 유사도에 매핑합니다.

    **target : 노드**
      `source`와 `target`을 모두 지정하면 `source`와 `target` 사이의 유사도 값을 반환합니다. `target`은 지정했지만 `source`는 지정하지 않으면 이 인수는 무시됩니다.

    **importance_factor : float**
      직접 이웃에 대한 간접 이웃의 상대적 중요도입니다.

    **max_iterations : integer**
      최대 반복 횟수입니다.

    **tolerance : float**
      수렴 여부를 확인하는 데 사용하는 오차 허용 범위입니다. 알고리즘의 한 반복에서 이 값보다 크게 변한 유사도 값이 없으면 알고리즘이 멈춥니다.

  **반환값:**
    **similarity : dictionary or float**
      `source`와 `target`이 모두 `None`이면 딕셔너리의 딕셔너리를 반환합니다. 여기서 키는 노드 쌍이고 값은 그 노드 쌍의 유사도입니다.

      `source`는 `None`이 아니지만 `target`이 None이면 노드를 `source`와 그 노드의 유사도에 매핑하는 딕셔너리를 반환합니다.

      `source`와 `target`이 모두 `None`이 아니면 주어진 노드 쌍의 유사도 값을 반환합니다.

  **예외:**
    **ExceededMaxIterations**
      알고리즘이 `max_iterations` 안에 수렴하지 않는 경우.

    **NodeNotFound**
      `source`나 `target`이 `G`에 없는 경우.

  참고 문헌

  [[1](#id1)]

  <https://en.wikipedia.org/wiki/SimRank>

  [[2](#id2)]

  G. Jeh and J. Widom.
  “SimRank: a measure of structural-context similarity”,
  In KDD’02: Proceedings of the Eighth ACM SIGKDD
  International Conference on Knowledge Discovery and Data Mining,
  pp. 538–543. ACM Press, 2002.

  예제

  ```python
  >>> G = nx.cycle_graph(2)
  >>> nx.simrank_similarity(G)
  {0: {0: 1.0, 1: 0.0}, 1: {0: 0.0, 1: 1.0}}
  >>> nx.simrank_similarity(G, source=0)
  {0: 1.0, 1: 0.0}
  >>> nx.simrank_similarity(G, source=0, target=0)
  1.0
  ```

  그래프의 노드 순서를 사용해 각 노드를 나타내는 행과 열을 정하면 이 함수의 결과를 SimRank 행렬을 나타내는 numpy 배열로 변환할 수 있습니다. 노드를 다른 순서로 배치할 수도 있습니다.

  ```python
  >>> import numpy as np
  >>> sim = nx.simrank_similarity(G)
  >>> np.array([[sim[u][v] for v in G] for u in G])
  array([[1., 0.],
         [0., 1.]])
  >>> sim_1d = nx.simrank_similarity(G, source=0)
  >>> np.array([sim[0][v] for v in G])
  array([1., 0.])
  ```
