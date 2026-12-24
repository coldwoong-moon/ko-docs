<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_iterated_dynamical_systems.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 반복 동역학계

정수값 반복 함수에서 얻은 유향 그래프

## 3N에서의 세제곱의 합

숫자 153에는 흥미로운 성질이 있습니다.

3N={3,6,9,12,…}을 3의 양의 배수의 집합이라고 합시다. 반복 과정 f:3N->3N을 다음과 같이 정의합니다. 주어진 n에 대해 n의 각 자릿수(10진법)를 세제곱한 다음 그 세제곱들을 더해 f(n)을 얻습니다.

이 과정을 되풀이하면, 결과 수열 n, f(n), f(f(n)),…은 유한한 횟수의 반복 뒤에 153에서 끝납니다(153 = 1**3 + 5**3 + 3**3이므로 과정이 끝납니다).

이산 동역학계의 언어로 말하면, 153은 집합 3N으로 제한한 반복 사상 f의 전역 끌개입니다.

예를 들어 숫자 108을 봅시다.

f(108) = 1**3 + 0**3 + 8**3 = 513

그리고

f(513) = 5**3 + 1**3 + 3**3 = 153

따라서 108에서 시작하면 두 번의 반복으로 153에 도달하며, 다음과 같이 나타냅니다.

108->513->153

10**5까지의 3N의 모든 궤도를 계산하면 끌개 153에 최대 14번의 반복 안에 도달한다는 것을 알 수 있습니다. 이 코드에서는 10,000보다 작은 (3N에 속하는) 모든 정수에 대해 필요한 최대 횟수가 13 사이클임을 보여 줍니다.

153에 도달하는 데 13번의 반복이 필요한 가장 작은 수는 177입니다. 즉 다음과 같습니다.

177->687->1071->345->216->225->141->66->432->99->1458->702->351->153

이렇게 얻은 큰 유향 그래프는 네트워크 소프트웨어를 테스트하는 데 유용합니다.

## 일반적인 문제

수 n, 거듭제곱 p, 밑 b가 주어졌을 때, F(n; p, b)를 n의 (b진법) 각 자릿수를 p제곱한 것의 합으로 정의합니다. 위의 예는 f(n)=F(n; 3,10)에 해당하며, 아래에서는 F(n; p, b)를 함수 powersum(n,p,b)로 구현합니다. 위의 사상 n:->f(n)으로 정의된 (3N 위의) 반복 동역학계는 하나의 고정점 153으로 수렴합니다. 이 사상을 모든 양의 정수 N에 적용하면 5개의 고정점 1, 153, 370, 371, 407을 가진 이산 동역학 과정이 됩니다. 이 수들을 3으로 나눈 나머지는 1, 0, 1, 2, 2입니다. 위의 함수 f에는 3의 배수를 다른 3의 배수로 보내는 성질도 있습니다. 즉 부분집합 3N에서 불변입니다.

(10진법에서) 자릿수를 제곱하면 여러 사이클과 하나의 고정점 1이 생깁니다. 즉 어느 시점부터 과정이 스스로 되풀이되기 시작합니다.

키워드: “Recurring Digital Invariant”, “Narcissistic Number”, “Happy Number”

## 3n+1 문제

이산 동역학계와 관련된 유희 수학에는 풍부한 역사가 있습니다. 가장 유명한 것은 Collatz의 3n+1 문제입니다. 아래의 collatz_problem_digraph 함수를 참고하세요. 모든 궤도가 유한한 시간 안에 고정점 1로 돌아온다는 Collatz 추측은 아직 증명되지 않았습니다. 위대한 Paul Erdos조차 “수학은 아직 이런 문제를 다룰 준비가 되어 있지 않다”고 말하며 해답에 500달러를 내걸었습니다.

키워드: “3n+1”, “3x+1”, “Collatz problem”, “Thwaite’s conjecture”

```text
Building cubing_153_digraph(10000)
Resulting digraph has 10000 nodes and 10000  edges
Shortest path from 177 to 153 is:
[177, 687, 1071, 345, 216, 225, 141, 66, 432, 99, 1458, 702, 351, 153]
fixed points are []
```

```Python
import networkx as nx

nmax = 10000
p = 3

def digitsrep(n, b=10):
    """Return list of digits comprising n represented in base b.
    n must be a nonnegative integer"""

    if n <= 0:
        return [0]

    dlist = []
    while n > 0:
        # Prepend next least-significant digit
        dlist = [n % b] + dlist
        # Floor-division
        n = n // b
    return dlist

def powersum(n, p, b=10):
    """Return sum of digits of n (in base b) raised to the power p."""
    dlist = digitsrep(n, b)
    sum = 0
    for k in dlist:
        sum += k**p
    return sum

def attractor153_graph(n, p, multiple=3, b=10):
    """Return digraph of iterations of powersum(n,3,10)."""
    G = nx.DiGraph()
    for k in range(1, n + 1):
        if k % multiple == 0 and k not in G:
            k1 = k
            knext = powersum(k1, p, b)
            while k1 != knext:
                G.add_edge(k1, knext)
                k1 = knext
                knext = powersum(k1, p, b)
    return G

def squaring_cycle_graph_old(n, b=10):
    """Return digraph of iterations of powersum(n,2,10)."""
    G = nx.DiGraph()
    for k in range(1, n + 1):
        k1 = k
        G.add_node(k1)  # case k1==knext, at least add node
        knext = powersum(k1, 2, b)
        G.add_edge(k1, knext)
        while k1 != knext:  # stop if fixed point
            k1 = knext
            knext = powersum(k1, 2, b)
            G.add_edge(k1, knext)
            if G.out_degree(knext) >= 1:
                # knext has already been iterated in and out
                break
    return G

def sum_of_digits_graph(nmax, b=10):
    def f(n):
        return powersum(n, 1, b)

    return discrete_dynamics_digraph(nmax, f)

def squaring_cycle_digraph(nmax, b=10):
    def f(n):
        return powersum(n, 2, b)

    return discrete_dynamics_digraph(nmax, f)

def cubing_153_digraph(nmax):
    def f(n):
        return powersum(n, 3, 10)

    return discrete_dynamics_digraph(nmax, f)

def discrete_dynamics_digraph(nmax, f, itermax=50000):
    G = nx.DiGraph()
    for k in range(1, nmax + 1):
        kold = k
        G.add_node(kold)
        knew = f(kold)
        G.add_edge(kold, knew)
        while kold != knew and kold << itermax:
            # iterate until fixed point reached or itermax is exceeded
            kold = knew
            knew = f(kold)
            G.add_edge(kold, knew)
            if G.out_degree(knew) >= 1:
                # knew has already been iterated in and out
                break
    return G

def collatz_problem_digraph(nmax):
    def f(n):
        if n % 2 == 0:
            return n // 2
        else:
            return 3 * n + 1

    return discrete_dynamics_digraph(nmax, f)

def fixed_points(G):
    """Return a list of fixed points for the discrete dynamical
    system represented by the digraph G.
    """
    return [n for n in G if G.out_degree(n) == 0]

nmax = 10000
print(f"Building cubing_153_digraph({nmax})")
G = cubing_153_digraph(nmax)
print("Resulting digraph has", len(G), "nodes and", G.size(), " edges")
print("Shortest path from 177 to 153 is:")
print(nx.shortest_path(G, 177, 153))
print(f"fixed points are {fixed_points(G)}")
```
