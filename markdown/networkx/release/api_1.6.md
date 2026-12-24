<!-- 원문: https://networkx.org/documentation/stable/release/api_1.6.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.6

릴리스 날짜: 2011년 11월 20일

## 주요 내용

단절점 찾기, 무작위 이분 그래프 생성, 인접 행렬 표현 구성, 그래프 곱 형성, 동류성 계수 계산, 부분 그래프 중심성과 커뮤니커빌리티(communicability) 측정, k-클릭 커뮤니티 찾기, JSON 형식 출력 작성을 위한 새 함수.

D3 JavaScript 라이브러리로 그리기와 Cuthill-McKee 알고리즘으로 행렬 순서 정하기에 대한 새 예제.

메모리 효율이 더 좋은 전류 흐름 매개 중심성 구현과 전류 흐름 매개 중심성 및 최단 경로 매개 중심성을 위한 새 근사 알고리즘.

가중치/비용/값을 사용하는 알고리즘에서 “weight” 속성의 처리를 단순화했습니다.

많은 알고리즘에서 더 빠른 성능을 내는 PyPy Python 구현 <http://pypy.org> 에서 동작하도록 모든 코드를 업데이트했습니다.

### 그래프 클래스

그래프 클래스(Graph, DiGraph, MultiGraph, MultiDiGraph)의 degree* 메서드는 이제 임의의 (숫자) 간선 속성으로 가중 차수를 계산할 수 있게 하는 선택적 weight= 키워드를 받습니다. weight=None으로 설정하는 것은 이전의 weighted=False와 같습니다.

### 가중 그래프 알고리즘

많은 ‘가중’ 그래프 알고리즘이 이제 어떤 간선 속성을 가중치로 사용할지 지정하는 선택적 매개변수(기본값=’weight’)를 받습니다(티켓 <https://networkx.lanl.gov/trac/ticket/573> ).

일부 경우에는 매개변수 이름이 weighted에서 weight로 바뀌었습니다. 알고리즘에서 사용할 간선 속성을 지정하는 방법은 다음과 같습니다.

- 모든 가중치를 같게 간주하려면(가중치가 없는 경우) weight=None을 사용하세요.
- ‘weight’ 간선 속성을 사용하려면 weight=’weight’를 사용하세요.
- ‘other’ 간선 속성을 사용하려면 weight=’other’를 사용하세요.

영향을 받는 알고리즘은 다음과 같습니다.

to_scipy_sparse_matrix,
clustering,
average_clustering,
bipartite.degree,
spectral_layout,
neighbor_degree,
is_isomorphic,
betweenness_centrality,
betweenness_centrality_subset,
vitality,
load_centrality,
mincost,
shortest_path,
shortest_path_length,
average_shortest_path_length

### 동형

이제 ‘node_match’와 ‘edge_match’ 매개변수를 통해 노드와 간선 속성을 동형 검사에 더 쉽게 반영할 수 있습니다. 이 변경의 일부로 다음 클래스를 제거했습니다:

```python
WeightedGraphMatcher
WeightedDiGraphMatcher
WeightedMultiGraphMatcher
WeightedMultiDiGraphMatcher
```

‘is_isomorphic’의 함수 시그니처는 이제 간단히 다음과 같습니다:

```python
is_isomorphic(g1, g2, node_match=None, edge_match=None)
```

자세한 내용은 docstring을 참고하세요. ‘node_match’와 ‘edge_match’ 함수를 만드는 데 도움이 되도록 다음을 사용하는 것을 권장합니다:

```python
categorical_node_match
categorical_edge_match
categorical_multiedge_match
numerical_node_match
numerical_edge_match
numerical_multiedge_match
generic_node_match
generic_edge_match
generic_multiedge_match
```

이 함수들은 ‘is_isomorphic’에 전달할 수 있는 함수를 만듭니다. 끝으로, 위 함수들은 최상위 네임스페이스에 임포트되지 않으므로 ‘networkx.algorithms.isomorphism’에서 접근해야 한다는 점에 유의하세요. 문서 전체에서 되풀이될 유용한 임포트 문은 다음과 같습니다:

```python
import networkx.algorithms.isomorphism as iso
```

### 기타

- attracting_components

  튜플의 리스트 대신 리스트의 리스트를 반환합니다.
- condensation

  응축 알고리즘은 이제 두 번째 인수(scc)를 받으며, 노드 튜플 대신 정수로 레이블을 붙인 노드가 있는 그래프를 반환합니다.
- 차수 연결성

  average_in_degree_connectivity와 average_out_degree_connectivity는 다음으로 대체되었습니다.

  average_degree_connectivity(G, source=’in’, target=’in’)

  그리고

  average_degree_connectivity(G, source=’out’, target=’out’)
- 이웃 차수

  average_neighbor_in_degree와 average_neighbor_out_degreey는 다음으로 대체되었습니다.

  average_neighbor_degree(G, source=’in’, target=’in’)

  그리고

  average_neighbor_degree(G, source=’out’, target=’out’)
