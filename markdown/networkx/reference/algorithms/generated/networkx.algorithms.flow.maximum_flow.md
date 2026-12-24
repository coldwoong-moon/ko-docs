<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.maximum_flow.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# maximum_flow

**maximum_flow(*flowG*, *_s*, *_t*, *capacity='capacity'*, *flow_func=None*, *kwargs*)**
  단일 상품 최대 흐름을 찾습니다.

  **매개변수:**
    **flowG : NetworkX graph**
      그래프의 간선에는 ‘capacity’라는 속성이 있어야 합니다. 이 속성이 없으면 간선의 용량이 무한한 것으로 간주합니다.

    **_s : 노드**
      흐름의 소스 노드입니다.

    **_t : 노드**
      흐름의 싱크 노드입니다.

    **capacity : string or function (default= ‘capacity’)**
      문자열이면 이 키의 간선 속성을 통해 간선 용량에 접근합니다(즉, `u`와 `v`를 잇는 간선의 용량은 `G.edges[u, v][capacity]`입니다). 그러한 간선 속성이 없으면 간선의 용량이 무한하다고 가정합니다.

      함수이면 간선의 용량은 그 함수가 반환하는 값입니다. 함수는 정확히 세 개의 위치 인수, 즉 간선의 두 끝점과 그 간선의 속성 딕셔너리를 받아야 합니다. 함수는 숫자를 반환하거나, 숨겨진 간선임을 나타내는 None을 반환해야 합니다.

    **flow_func : function**
      용량이 있는 그래프에서 노드 쌍 사이의 최대 흐름을 계산하는 함수입니다. 이 함수는 최소한 세 개의 매개변수, 즉 Graph 또는 Digraph, 소스 노드, 타깃 노드를 받아야 합니다. 그리고 NetworkX 규약을 따르는 잔여 네트워크를 반환해야 합니다(Notes 참고). flow_func가 None이면 기본 최대 흐름 함수([`preflow_push()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.preflow_push.html))를 사용합니다. 다른 알고리즘은 아래를 참고하세요. 기본 함수는 버전에 따라 바뀔 수 있으므로 이에 의존해서는 안 됩니다. 기본값: None.

    **kwargs : 그 밖의 모든 키워드 매개변수는 다음 함수에 전달됩니다.**
      최대 흐름을 계산하는 함수입니다.

  **반환값:**
    **flow_value : integer, float**
      최대 흐름의 값, 즉 소스에서 나가는 순 유출량입니다.

    **flow_dict : dict**
      각 간선을 통과한 흐름의 값을 담은 딕셔너리입니다.

  **예외:**
    **NetworkXError**
      이 알고리즘은 MultiGraph와 MultiDiGraph를 지원하지 않습니다. 입력 그래프가 이 두 클래스 중 하나의 인스턴스이면 NetworkXError가 발생합니다. `flow_func`가 콜러블이 아니거나, `flow_func`를 명시적으로 설정하지 않고 `kwargs`를 통해 키워드 매개변수를 전달한 경우에도 발생합니다.

    **NetworkXUnbounded**
      그래프에 용량이 무한한 경로가 있으면 그래프의 실행 가능한 흐름의 값에 상한이 없으며, 함수는 NetworkXUnbounded를 발생시킵니다.

  더 보기

  **[`maximum_flow_value()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.maximum_flow_value.html)**

  **[`minimum_cut()`](networkx.algorithms.flow.minimum_cut.md#networkx.algorithms.flow.minimum_cut "networkx.algorithms.flow.minimum_cut")**

  **[`minimum_cut_value()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.minimum_cut_value.html)**

  **[`edmonds_karp()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.edmonds_karp.html)**

  **[`preflow_push()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.preflow_push.html)**

  **[`shortest_augmenting_path()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.shortest_augmenting_path.html)**

  참고 사항

  flow_func 매개변수에 사용하는 함수는 다음과 같은 NetworkX 규약을 따르는 잔여 네트워크를 반환해야 합니다.

  입력 그래프 `G`의 잔여 네트워크 `R`은 `G`와 같은 노드를 가집니다. `R`은 DiGraph이며, `(u, v)`가 자기 루프가 아니고 `(u, v)`와 `(v, u)` 중 적어도 하나가 `G`에 존재할 때, 그리고 그때에만 간선 쌍 `(u, v)`와 `(v, u)`를 포함합니다.

  `R`의 각 간선 `(u, v)`에 대해 `R[u][v]['capacity']`는 `G`에 그 간선이 존재하면 `G`에서 `(u, v)`의 용량과 같고, 그렇지 않으면 0입니다. 용량이 무한하면 `R[u][v]['capacity']`는 문제의 해에 영향을 주지 않는 임의의 큰 유한값을 가집니다. 이 값은 `R.graph['inf']`에 저장됩니다. `R`의 각 간선 `(u, v)`에 대해 `R[u][v]['flow']`는 `(u, v)`의 흐름 함수를 나타내며 `R[u][v]['flow'] == -R[v][u]['flow']`를 만족합니다.

  흐름 값은 싱크 `t`로 들어가는 총 흐름으로 정의되며 `R.graph['flow_value']`에 저장됩니다. `R[u][v]['flow'] < R[u][v]['capacity']`인 간선 `(u, v)`만 사용하여 `t`에 도달할 수 있는지에 따라 최소 `s`-`t` 컷이 유도됩니다.

  알고리즘에 따라 `R`에 추가 데이터를 저장할 수 있습니다.

  함수는 선택적 불리언 매개변수 value_only를 지원해야 합니다. True이면 최대 흐름 값과 최소 컷을 결정할 수 있게 되는 즉시 알고리즘을 종료할 수 있습니다.

  결과로 얻은 최대 흐름에는 흐름 사이클, 소스로 되돌아가는 흐름, 또는 싱크에서 나가는 일부 흐름이 포함될 수 있습니다. 네트워크에 사이클이 있으면 이런 일이 생길 수 있습니다.

  예제

  ```python
  >>> G = nx.DiGraph()
  >>> G.add_edge("x", "a", capacity=3.0)
  >>> G.add_edge("x", "b", capacity=1.0)
  >>> G.add_edge("a", "c", capacity=3.0)
  >>> G.add_edge("b", "c", capacity=5.0)
  >>> G.add_edge("b", "d", capacity=4.0)
  >>> G.add_edge("d", "e", capacity=2.0)
  >>> G.add_edge("c", "y", capacity=2.0)
  >>> G.add_edge("e", "y", capacity=3.0)
  ```

  maximum_flow는 최대 흐름의 값과 모든 흐름을 담은 딕셔너리를 함께 반환합니다.

  ```python
  >>> flow_value, flow_dict = nx.maximum_flow(G, "x", "y")
  >>> flow_value
  3.0
  >>> print(flow_dict["x"]["b"])
  1.0
  ```

  flow_func 매개변수를 사용하여 최대 흐름을 계산하는 다른 알고리즘을 사용할 수도 있습니다.

  ```python
  >>> sap = nx.flow.shortest_augmenting_path
  >>> flow_value == nx.maximum_flow(G, "x", "y", flow_func=sap)[0]
  True
  ```

  부동소수점 값은 반올림 오차를 일으켜 결과를 바꿀 수 있습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> G = nx.DiGraph()
  >>> nx.add_path(G, (0, "a", 1))
  >>> nx.add_path(G, (0, "b", 1))
  >>> nx.add_path(G, (0, "c", 1))
  >>> nx.set_edge_attributes(G, {e: 0.3 for e in G.edges}, "capacity")
  ```

  모든 가중치가 0.3인데, 이 값은 이진 부동소수점으로 정확히 표현할 수 없습니다. 그래서 총 흐름이 조금 어긋납니다. 더 복잡한 네트워크에서는 작은 차이가 커져서 잘못된 흐름 패턴이나 컷 분할로 이어질 수 있습니다.

  ```python
  >>> flow_value, flow_dict = nx.maximum_flow(G, 0, 1)
  >>> flow_value
  0.8999999999999999
  >>> flow_value == 0.9
  False
  ```

  가중치 값과 필요한 정밀도에 대해 알고 있는 바를 바탕으로, 가능하면 부동소수점을 정수로 변환할 것을 권장합니다. 6자리의 경우 다음과 같습니다.

  ```python
  >>> precision = 1e6
  >>> flow_value, _ = nx.maximum_flow(
  ...     G, 0, 1, capacity=lambda u, v, d: int(precision * d["capacity"])
  ... )
  >>> flow_value / precision == 0.9
  True
  ```
