<!-- 원문: https://networkx.org/documentation/stable/reference/exceptions.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 예외

NetworkX의 기본 예외와 오류입니다.

**class NetworkXException**
  NetworkX 예외의 기반 클래스입니다.

**class NetworkXError**
  NetworkX의 심각한 오류를 나타내는 예외입니다.

**class NetworkXPointlessConcept**
  널 그래프를 사용할 수 없는 알고리즘에 널 그래프가 입력으로 제공되면 발생합니다.

  널 그래프는 때때로 무의미한(pointless) 개념으로 여겨지며 [[1]](#r24f86977d036-1), 예외의 이름은 여기에서 왔습니다.

  참고 사항

  널 그래프와 빈 그래프는 흔히 같은 뜻으로 사용되지만 NetworkX에서는 명확히 정의되어 있습니다. `empty_graph`는 노드가 `n`개이고 간선이 0개인 그래프이고, `null_graph`는 노드가 0개이고 간선이 0개인 그래프입니다.

  참고 문헌

  [[1](#id1)]

  Harary, F. and Read, R. “Is the Null Graph a Pointless Concept?” In Graphs and Combinatorics Conference, George Washington University. New York: Springer-Verlag, 1973.

**class NetworkXAlgorithmError**
  알고리즘의 예기치 않은 종료를 나타내는 예외입니다.

**class NetworkXUnfeasible**
  실현 가능한 해가 없는 문제 인스턴스를 풀려는 알고리즘이 발생시키는 예외입니다.

**class NetworkXNoPath**
  경로를 반환해야 하는 알고리즘을 그런 경로가 존재하지 않는 그래프에서 실행할 때의 예외입니다.

**class NetworkXNoCycle**
  사이클을 반환해야 하는 알고리즘을 그런 사이클이 존재하지 않는 그래프에서 실행할 때의 예외입니다.

**class NodeNotFound**
  요청한 노드가 그래프에 없으면 발생하는 예외입니다.

**class HasACycle**
  알고리즘이 사이클이 없을 것으로 기대하는데 그래프에 사이클이 있으면 발생합니다.

**class NetworkXUnbounded**
  한계가 없는 최대화 또는 최소화 문제 인스턴스를 풀려는 알고리즘이 발생시키는 예외입니다.

**class NetworkXNotImplemented**
  특정 그래프 타입에 대해 구현되지 않은 알고리즘이 발생시키는 예외입니다.

**class AmbiguousSolution**
  알고리즘의 중간 단계에 유효한 해가 둘 이상 존재하면 발생합니다.

  모호할 때는 추측하려는 유혹을 뿌리칩니다. 예를 들어 이분 매칭을 계산할 때 연결되지 않은 이분 그래프에서 이분 노드 집합을 판별하려고 하면 발생할 수 있습니다.

**class ExceededMaxIterations**
  루프가 중단되지 않고 너무 많이 반복되면 발생합니다.

  예를 들어 어떤 값에 대해 점점 더 나은 근삿값을 계산하는 알고리즘이 사용자가 지정한 반복 한계를 초과하면 발생할 수 있습니다.

**class PowerIterationFailedConvergence(*num_iterations*, args*, *kw*)**
  거듭제곱 반복법이 지정된 반복 한계 안에 수렴하지 못하면 발생합니다.

  `num_iterations`는 이 예외가 발생했을 때까지 완료된 반복 횟수입니다.
