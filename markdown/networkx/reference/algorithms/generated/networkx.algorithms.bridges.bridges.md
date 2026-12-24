<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bridges.bridges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bridges

**bridges(*G*, *root=None*)**
  그래프의 모든 다리(bridge)를 생성합니다.

  그래프의 *브리지(bridge)*는 제거하면 그래프의 연결 요소 수가 늘어나는 간선입니다. 동등하게, 브리지는 어떤 순환에도 속하지 않는 간선입니다. 브리지는 절단 간선(cut-edge), isthmus, 절단 호(cut arc)라고도 합니다.

  **매개변수:**
    **G : 무향 그래프**

    **root : node (optional)**
      그래프 `G`의 노드입니다. 지정하면 이 노드를 포함하는 연결 요소에 있는 브리지만 반환합니다.

  **산출값:**
    **e : 간선**
      제거하면 그래프의 연결이 끊어지는(또는 연결 요소의 수가 늘어나는) 그래프의 간선입니다.

  **예외:**
    **NodeNotFound**
      `root`가 그래프 `G`에 없는 경우.

    **NetworkXNotImplemented**
      `G`가 유향 그래프인 경우.

  참고 사항

  이 함수는 [[1]](#r515b1e85e7b0-1)에 설명된 알고리즘의 구현입니다. 간선이 어떤 체인에도 포함되지 않을 때, 그리고 그때만 그 간선은 브리지입니다. 체인은 [`networkx.chain_decomposition()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chains.chain_decomposition.html) 함수를 사용해 찾습니다.

  [[1]](#r515b1e85e7b0-1)에 설명된 알고리즘에는 단순 그래프가 필요합니다. 주어진 그래프가 다중 그래프이면 단순 그래프로 변환한 다음, 체인 분해 알고리즘이 찾은 브리지가 다중 간선이 아닌지 확인합니다.

  다중로그(polylogarithmic) 인자를 무시하면 최악의 경우 시간 복잡도는 [`networkx.chain_decomposition()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chains.chain_decomposition.html) 함수와 같은 \(O(m + n)\)입니다. 여기서 \(n\)은 그래프의 노드 수이고 \(m\)은 간선 수입니다.

  참고 문헌

  [1]
  ([1](#id1),[2](#id2))

  <https://en.wikipedia.org/wiki/Bridge_%28graph_theory%29#Bridge-Finding_with_Chain_Decompositions>

  예제

  매개변수가 0인 바벨 그래프에는 브리지가 하나 있습니다.

  ```python
  >>> G = nx.barbell_graph(10, 0)
  >>> list(nx.bridges(G))
  [(9, 10)]
  ```
