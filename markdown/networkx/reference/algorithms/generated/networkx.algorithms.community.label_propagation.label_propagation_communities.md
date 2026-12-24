<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.label_propagation.label_propagation_communities.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# label_propagation_communities

**label_propagation_communities(*G*)**
  레이블 전파로 결정된 커뮤니티 집합을 생성합니다.

  준동기식 레이블 전파 방법 [[1]](#r1ae1fcea5a29-1)을 사용해 `G`에서 커뮤니티를 찾습니다. 이 방법은 동기식 모델과 비동기식 모델의 장점을 결합합니다. 유향 그래프에 대해서는 구현되지 않았습니다.

  **매개변수:**
    **G : graph**
      무향 NetworkX 그래프입니다.

  **반환값:**
    **communities : iterable**
      각 커뮤니티의 노드 집합을 담은 dict_values 객체입니다.

  **예외:**
    **NetworkXNotImplemented**
      그래프가 유향 그래프인 경우

  참고 문헌

  [[1](#id1)]

  Cordasco, G., & Gargano, L. (2010, December). Community detection
  via semi-synchronous label propagation algorithms. In Business
  Applications of Social Network Analysis (BASNA), 2010 IEEE International
  Workshop on (pp. 1-8). IEEE.
