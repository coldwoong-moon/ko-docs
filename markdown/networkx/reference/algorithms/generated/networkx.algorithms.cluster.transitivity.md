<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cluster.transitivity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# transitivity

**transitivity(*G*)**
  G에 존재하는 삼각형이 가능한 모든 삼각형에서 차지하는 비율인 그래프 추이성을 계산합니다.

  가능한 삼각형은 “트라이어드(triad)”(정점 하나를 공유하는 두 간선)의 수로 파악합니다.

  전이성은 다음과 같습니다.

  \[T = 3\frac{\#triangles}{\#triads}.\]

  **매개변수:**
    **G : graph**

  **반환값:**
    **out : float**
      전이성입니다

  참고 사항

  자기 루프는 무시합니다.

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> print(nx.transitivity(G))
  1.0
  ```
