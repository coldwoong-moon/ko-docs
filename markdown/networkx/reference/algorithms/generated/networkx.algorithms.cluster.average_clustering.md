<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cluster.average_clustering.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# average_clustering

**average_clustering(*G*, *nodes=None*, *weight=None*, *count_zeros=True*)**
  그래프 G의 평균 군집 계수를 계산합니다.

  그래프의 군집 계수는 다음과 같은 평균입니다.

  \[C = \frac{1}{n}\sum_{v \in G} c_v,\]

  여기서 \(n\)은 `G`의 노드 수입니다.

  **매개변수:**
    **G : graph**

    **nodes : 노드의 컨테이너, optional (default=G의 모든 노드)**
      이 컨테이너에 있는 노드의 평균 군집 계수를 계산합니다.

    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성입니다. None이면 각 간선의 가중치는 1입니다.

    **count_zeros : bool**
      False이면 군집 계수가 0이 아닌 노드만 평균에 포함합니다.

  **반환값:**
    **avg : float**
      평균 군집 계수입니다

  참고 사항

  이 함수는 공간을 절약하는 루틴입니다. clustering 함수로 리스트를 얻은 다음 평균을 구하는 것이 더 빠를 수 있습니다.

  자기 루프는 무시합니다.

  참고 문헌

  [1]

  Generalizations of the clustering coefficient to weighted
  complex networks by J. Saramäki, M. Kivelä, J.-P. Onnela,
  K. Kaski, and J. Kertész, Physical Review E, 75 027105 (2007).
  <http://jponnela.com/web_documents/a9.pdf>

  [2]

  Marcus Kaiser, Mean clustering coefficients: the role of isolated nodes and leafs on clustering measures for small-world networks. <https://arxiv.org/abs/0802.2512>

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> print(nx.average_clustering(G))
  1.0
  ```
