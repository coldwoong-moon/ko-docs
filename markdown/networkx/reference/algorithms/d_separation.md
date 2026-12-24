<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/d_separation.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# D-분리

DAG에서 d-분리를 검사하는 알고리즘입니다.

*d-분리*(d-separation)는 DAG를 사용해 인수분해할 수 있는 확률 분포에서 조건부 독립을 검사하는 방법입니다. 바탕이 되는 그래프를 사용하는 순수하게 그래프적인 검사이며, 실제 분포의 매개변수는 참조하지 않습니다. 형식적인 정의는 [[1]](#re62631f30934-1)을 참고하세요.

이 구현은 [[2]](#re62631f30934-2)에 제시된, 개념적으로 간단한 선형 시간 알고리즘에 기반합니다. 다른 알고리즘 몇 가지는 [[3]](#re62631f30934-3), [[4]](#re62631f30934-4)를 참고하세요.

NetworkX의 함수형 인터페이스는 다음 세 함수로 구성됩니다.

- [`find_minimal_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.find_minimal_d_separator.html)는 최소 d-분리 집합 `z`를 반환합니다. 즉, 거기서 노드를 하나라도 제거하면 더 이상 d-분리자가 아닙니다.
- [`is_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.is_d_separator.html)는 주어진 집합이 d-분리자인지 확인합니다.
- [`is_minimal_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.is_minimal_d_separator.html)는 주어진 집합이 최소 d-분리자인지 확인합니다.

## D-분리자

여기서는 d-분리와, 이를 이해하는 데 필요한 관련 개념을 간략히 소개합니다.

d-분리와 d-연결의 개념은 경로가 열려 있는지 막혀 있는지와 관련됩니다.

- “경로”는 간선으로 차례로 연결된 노드의 시퀀스입니다. 대부분의 그래프 이론 분석과 달리 간선의 방향은 무시합니다. 따라서 이 경로는 그래프의 무향 버전에서의 일반적인 경로로 생각할 수 있습니다.
- “후보 d-분리자” `z`는 미리 정한 두 노드 집합 `x`와 `y` 사이의 모든 경로를 막을 수 있는지 검토하는 노드의 집합입니다. 후보 d-분리자에 있는 각 노드를 “알려진” 노드라고 부릅니다.
- 경로의 “충돌자(collider)” 노드는 경로에서 두 이웃 노드의 후속 노드인 노드입니다. 즉, 경로를 따라 간선의 방향이 `... u -> c <- v ...`와 같으면 `c`는 충돌자입니다.
- 충돌자 노드 또는 그 자손 중 하나라도 “알려진” 노드이면 그 충돌자를 “열린 충돌자”라고 합니다. 그렇지 않으면 “막는 충돌자”입니다.
- 모든 경로는 두 가지 방식으로 “막힐” 수 있습니다. 경로에 충돌자가 아닌 “알려진” 노드가 있으면 경로가 막힙니다. 또한 경로에 “알려진” 노드가 아닌 충돌자가 있으면 경로가 막힙니다.
- 경로가 막혀 있지 않으면 “열려” 있습니다. 즉, 모든 노드가 열린 충돌자이거나 “알려진” 노드가 아니면 열려 있습니다. 다시 말해, 경로의 모든 “알려진” 노드가 충돌자이고 모든 충돌자가 열려 있습니다(자기 자신을 포함한 자손 중에 “알려진” 노드가 있습니다). “열린 경로”의 개념은 미리 정해진 지식(“알려진” 노드)이 주어졌을 때 두 노드 사이의 확률적 조건부 의존성을 보여 주기 위한 것입니다.
- `x`의 노드와 `y`의 노드 사이의 모든 경로가 막혀 있으면, 두 노드 집합 `x`와 `y`는 노드 집합 `z`에 의해 “d-분리”됩니다. 즉, `x`의 어떤 노드에서 `y`의 어떤 노드로 가는 열린 경로도 없는 경우입니다. 이런 집합 `z`는 `x`와 `y`의 “d-분리자”입니다.
- “최소 d-분리자”는 어떤 노드나 노드의 부분 집합을 제거하면 더 이상 d-분리자가 아니게 되는 d-분리자 `z`입니다.

d-분리자는 `x`와 `y` 사이의 일부 경로는 막지만 다른 경로는 엽니다. d-분리자에 있는 노드가 충돌자가 아니면 경로를 막습니다. 하지만 충돌자나 그 자손 노드가 d-분리 집합에 있으면 그 충돌자가 열려, 충돌자를 지나는 경로가 허용됩니다.

## 예제로 보는 D-분리

막히지 않은 `u`에서 `v`로의 경로가 있으면 두 노드 `u`와 `v`의 쌍은 d-연결되어 있습니다. 즉, `u`에서 `v`로 가는 열린 경로가 있습니다.

예를 들어 d-분리 집합이 공집합이면 `u`와 `v` 사이의 다음 경로는 열려 있습니다.

- u <- n -> v
- u -> w -> … -> n -> v

반면에 `n`이 d-분리 집합에 있으면 `n`이 `u`와 `v` 사이의 그 경로를 막습니다.

충돌자와 그 자손이 d-분리 집합에 포함되어 있지 않으면 충돌자는 경로를 막습니다. d-분리 집합이 비어 있을 때 막히는 경로의 예는 다음과 같습니다.

- u -> w -> … -> n <- v

노드 `n`은 이 경로의 충돌자이며 d-분리 집합에 없습니다. 따라서 `n`이 이 경로를 막습니다. 하지만 `n` 또는 `n`의 자손이 d-분리 집합에 포함되면 `n`에 있는 충돌자를 지나는 경로(… -> n <- …)가 “열립니다”.

D-분리는 `x`에서 `y`로 가는 노드 사이의 모든 경로를 막는 것에 관한 것입니다. `x`와 `y` 사이의 d-분리 집합은 모든 경로를 막는 집합입니다.

## D-분리와 확률에서의 응용

D-분리는 확률적 인과 그래프 모델에서 흔히 사용합니다. D-분리는 확률적 “의존성”의 개념을 그래프에서의 분리와 연결합니다. 인과 마르코프 조건 [[5]](#re62631f30934-5)(모든 노드는 부모가 주어졌을 때 자손이 아닌 노드와 조건부 독립)을 가정하면, d-분리는 확률 분포에서의 조건부 독립을 함의합니다. 대칭적으로 d-연결은 의존성을 함의합니다.

직관은 다음과 같습니다. 인과 그래프의 간선은 어떤 노드가 다른 노드의 결과에 직접 영향을 주는지 나타냅니다. u에서 v로 가는 간선은 사건 `u`의 결과가 사건 `v`의 결과에 대한 확률에 영향을 준다는 뜻입니다. `u`를 알면 당연히 `v`에 대한 예측이 바뀝니다. 그런데 `v`를 알아도 `u`에 대한 예측이 바뀝니다. 두 결과는 의존적입니다. 나아가 `v`에서 `w`로 가는 간선은 `w`와 `v`가 의존적이며, 따라서 `u`가 `w`에 간접적으로 영향을 줄 수 있다는 뜻입니다.

시스템에 대한 지식이 전혀 없으면(후보 d-분리 집합이 비어 있으면) 인과 그래프 `u -> v -> w`에서는 세 노드가 모두 의존적일 수 있습니다. 하지만 `v`의 결과를 알면 `u`와 `w`의 결과에 대한 조건부 확률은 서로 독립입니다. 즉, `v`의 결과를 알고 나면 `w`의 확률은 `u`의 결과에 의존하지 않습니다. 이것이 `v`가 “알려진” 노드이면(후보 d-분리 집합에 있으면) 경로를 막는다는 개념입니다.

간선의 방향이 둘 다 왼쪽을 향할 때나 두 화살표가 가운데에서 바깥으로 향할 때에도 같은 논리가 성립합니다. 경로에 “알려진” 노드가 있으면 그 관계가 조건부 확률을 독립으로 만들기 때문에 충돌자가 없는 경로가 막힙니다.

인과 간선의 방향은 바로 충돌자, 예를 들어 `u -> v <- w`의 경우에 의존성에 영향을 줍니다. 이 상황에서 `u`와 `w`는 모두 `v`에 영향을 줍니다. 하지만 서로 직접 영향을 주지는 않습니다. 따라서 어떤 결과도 모르면 `u`와 `w`는 독립입니다. 이것이 충돌자가 경로를 막는다는 개념입니다. 하지만 `v`를 알면 `u`와 `w`의 조건부 확률은 의존적일 수 있습니다. 이것이 Berkson의 역설 [[6]](#re62631f30934-6)의 핵심입니다. 예를 들어 `u`와 `w`가 불리언 사건(일어나거나 일어나지 않음)이고 `v`가 “`u`와 `w` 중 적어도 하나가 일어난다”라는 결과를 나타낸다고 합시다. 그러면 `v`가 참임을 알 때 `u`와 `w`의 조건부 확률은 의존적이 됩니다. 본질적으로, 둘 중 적어도 하나가 참임을 알면 각각의 확률이 올라갑니다. 그런데 `w`가 참(또는 거짓)이라는 것을 추가로 알면 `u`의 조건부 확률은 원래 값 또는 1로 바뀝니다. 따라서 `u`와 `w` 사이에 인과 관계가 없더라도 `u`의 조건부 확률은 `w`의 결과에 의존합니다. 충돌자가 알려지면 그 충돌자를 지나는 경로에서 의존성이 생길 수 있습니다. 이것이 열린 충돌자가 경로를 막지 않는 이유입니다.

나아가 `v`가 “알려진” 노드가 아니더라도 그 자손 중 하나가 “알려진” 노드이면, 그 정보를 사용해 `v`에 대해 더 많이 알 수 있고, 이는 다시 `u`와 `w`를 의존적으로 만들 수 있습니다. `v`가 일어날 때(”`u`와 `w` 중 적어도 하나가 일어난다”) `n`이 일어날 확률이 훨씬 높다고 합시다. 그러면 `n`이 일어났음을 알 때 `v`가 일어났을 가능성이 더 높아지고, 이는 `u`와 `w`의 확률을 의존적으로 만듭니다. 이것이 충돌자의 자손 중 하나라도 “알려진” 노드이면 충돌자가 경로를 막지 않는다는 개념입니다.

두 노드 집합 `x`와 `y`가 집합 `z`에 의해 d-분리된다는 것은, `z`에 있는 노드의 결과가 주어졌을 때 `x`에 있는 노드의 결과에 대한 확률이 `y`에 있는 노드의 결과와 독립이고 그 반대도 마찬가지라는 뜻입니다.

## 예제

관측 상태 5개와 은닉 상태 5개가 있고, 은닉 상태가 하나의 경로를 이루는 인과 관계를 갖는 은닉 마르코프 모델은 다음과 같은 인과 네트워크가 됩니다. 경로의 앞쪽 상태가 가운데 은닉 상태라는 d-분리자에 의해 경로의 뒤쪽 상태와 분리되는지 확인합니다. 따라서 가운데 은닉 상태를 조건으로 하면 앞쪽 상태의 확률은 뒤쪽 상태의 결과와 독립입니다.

```python
>>> G = nx.DiGraph()
>>> G.add_edges_from(
...     [
...         ("H1", "H2"),
...         ("H2", "H3"),
...         ("H3", "H4"),
...         ("H4", "H5"),
...         ("H1", "O1"),
...         ("H2", "O2"),
...         ("H3", "O3"),
...         ("H4", "O4"),
...         ("H5", "O5"),
...     ]
... )
>>> x, y, z = ({"H1", "O1"}, {"H5", "O5"}, {"H3"})
>>> nx.is_d_separator(G, x, y, z)
True
>>> nx.is_minimal_d_separator(G, x, y, z)
True
>>> nx.is_minimal_d_separator(G, x, y, z | {"O3"})
False
>>> z = nx.find_minimal_d_separator(G, x | y, {"O2", "O3", "O4"})
>>> z == {"H2", "H4"}
True
```

minimal_d_separator가 존재하지 않으면 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")을 반환합니다.

```python
>>> other_z = nx.find_minimal_d_separator(G, x | y, {"H2", "H3"})
>>> other_z is None
True
```

## 참고 문헌

[[1](#id1)]

Pearl, J. (2009). Causality. Cambridge: Cambridge University Press.

[[2](#id2)]

Darwiche, A. (2009). Modeling and reasoning with Bayesian networks. Cambridge: Cambridge University Press.

[[3](#id3)]

Shachter, Ross D. “Bayes-ball: The rational pastime (for
determining irrelevance and requisite information in belief networks
and influence diagrams).” In Proceedings of the Fourteenth Conference
on Uncertainty in Artificial Intelligence (UAI), (pp. 480–487). 1998.

[[4](#id4)]

Koller, D., & Friedman, N. (2009).
Probabilistic graphical models: principles and techniques. The MIT Press.

[[5](#id5)]

<https://en.wikipedia.org/wiki/Causal_Markov_condition>

[[6](#id6)]

<https://en.wikipedia.org/wiki/Berkson%27s_paradox>

|  |  |
| --- | --- |
| [`is_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.is_d_separator.html)(G, x, y, z) | 노드 집합 `x`와 `y`가 `z`에 의해 d-분리되는지를 반환합니다. |
| [`is_minimal_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.is_minimal_d_separator.html)(G, x, y, z, *[, ...]) | `z`가 `x`와 `y`의 최소 d-분리자인지 판별합니다. |
| [`find_minimal_d_separator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.d_separation.find_minimal_d_separator.html)(G, x, y, *[, ...]) | 가능하면 `x`와 `y` 사이의 최소 d-분리 집합을 반환합니다. |
