<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.stochastic_block_model.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# stochastic_block_model

**stochastic_block_model(*sizes*, *p*, *nodelist=None*, *seed=None*, *directed=False*, *selfloops=False*, *sparse=True*)**
  확률적 블록 모델 그래프를 반환합니다.

  이 모델은 노드를 임의 크기의 블록으로 분할하고, 블록에 따라 달라지는 확률로 노드 쌍 사이에 서로 독립적으로 간선을 놓습니다.

  **매개변수:**
    **sizes : list of ints**
      블록의 크기입니다.

    **p : list of list of floats**
      (r,s) 요소는 그룹 r의 노드에서 그룹 s의 노드로 가는 간선의 밀도를 나타냅니다. p는 그룹 수와 일치해야 하며(len(sizes) == len(p)), 그래프가 무향이면 대칭이어야 합니다.

    **nodelist : list, optional**
      블록 태그는 nodelist의 노드 식별자에 따라 할당됩니다. nodelist가 None이면 순서는 범위 [0,sum(sizes)-1]입니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../randomness.md#randomness)을 참고하세요.

    **directed : boolean optional, default=False**
      유향 그래프를 만들지 여부입니다.

    **selfloops : boolean optional, default=False**
      자기 루프를 포함할지 여부입니다.

    **sparse: boolean optional, default=True**
      희소 휴리스틱을 사용해 생성기의 속도를 높입니다.

  **반환값:**
    **g : NetworkX Graph or DiGraph**
      크기가 sum(sizes)인 확률적 블록 모델 그래프입니다.

  **예외:**
    **NetworkXError**
      확률이 [0,1] 안에 있지 않은 경우. 확률 행렬이 정사각 행렬이 아닌 경우(유향 그래프의 경우). 확률 행렬이 대칭이 아닌 경우(무향 그래프의 경우). sizes 리스트가 nodelist나 확률 행렬과 맞지 않는 경우. nodelist에 중복이 있는 경우.

  더 보기

  **[`random_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.random_partition_graph.html)**

  **[`planted_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.planted_partition_graph.html)**

  **[`gaussian_random_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.gaussian_random_partition_graph.html)**

  **[`gnp_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.gnp_random_graph.html)**

  참고 문헌

  [1]

  Holland, P. W., Laskey, K. B., & Leinhardt, S.,
  “Stochastic blockmodels: First steps”,
  Social networks, 5(2), 109-137, 1983.

  예제

  ```python
  >>> sizes = [75, 75, 300]
  >>> probs = [[0.25, 0.05, 0.02], [0.05, 0.35, 0.07], [0.02, 0.07, 0.40]]
  >>> g = nx.stochastic_block_model(sizes, probs, seed=0)
  >>> len(g)
  450
  >>> H = nx.quotient_graph(g, g.graph["partition"], relabel=True)
  >>> for v in H.nodes(data=True):
  ...     print(round(v[1]["density"], 3))
  0.244
  0.354
  0.398
  >>> for v in H.edges(data=True):
  ...     print(round(1.0 * v[2]["weight"] / (sizes[v[0]] * sizes[v[1]]), 3))
  0.047
  0.02
  0.071
  ```
