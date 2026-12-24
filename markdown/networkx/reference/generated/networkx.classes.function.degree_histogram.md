<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.degree_histogram.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# degree_histogram

**degree_histogram(*G*)**
  각 차수 값의 빈도를 리스트로 반환합니다.

  **매개변수:**
    **G : NetworkX 그래프**
      그래프

  **반환값:**
    **hist : list**
      차수의 빈도 리스트입니다. 차수 값은 리스트의 인덱스입니다.

  참고 사항

  참고: 구간의 너비가 1이므로 len(list)가 클 수 있습니다(Order(number_of_edges)).

  예제

  ```python
  >>> G = nx.star_graph(5)
  ```

  [`degree_histogram`](#networkx.classes.function.degree_histogram "networkx.classes.function.degree_histogram")은 그래프에 나타나지 않는 모든 차수 값에 대한 0을 포함하여 “밀집” 빈도 분포를 반환합니다.

  ```python
  >>> nx.degree_histogram(G)
  [0, 5, 0, 0, 0, 1]
  ```

  [`enumerate`](../../../python/builtins/functions.md#enumerate "(in Python v3.15)")를 사용하면 차수 값을 명시적으로 나타낼 수 있습니다.

  ```python
  >>> # A mapping of {degree: number of nodes in `G` of that degree}
  >>> dict(enumerate(nx.degree_histogram(G)))
  {0: 0, 1: 5, 2: 0, 3: 0, 4: 0, 5: 1}
  ```

  차수 값을 출현 횟수에 직접 매핑하는(0은 생략) 차수 빈도 분포의 “희소” 표현이 필요하면 대신 [`collections.Counter`](../../../python/library/collections.md#collections.Counter "(in Python v3.15)")를 사용하세요.

  ```python
  >>> from collections import Counter
  >>> Counter(d for _, d in G.degree)
  Counter({1: 5, 5: 1})
  ```
