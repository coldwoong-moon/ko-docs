<!-- 원문: https://networkx.org/documentation/stable/reference/generators.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프 생성기

## 아틀라스

작은 그래프 아틀라스를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`graph_atlas`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.atlas.graph_atlas.html)(i) | 그래프 아틀라스(Graph Atlas)에서 `i`번 그래프를 반환합니다. |
| [`graph_atlas_g`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.atlas.graph_atlas_g.html)() | 그래프 아틀라스에 이름이 있는, 노드가 최대 7개인 모든 그래프의 리스트를 반환합니다. |

## 고전 그래프

몇 가지 고전 그래프의 생성기입니다.

일반적인 그래프 생성 함수는 다음과 같이 호출합니다.

```python
>>> G = nx.complete_graph(100)
```

이 호출은 0, .., 99로 레이블을 붙인 노드 n개의 완전 그래프를 단순 그래프로 반환합니다. [`empty_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.empty_graph.html)를 제외하고 이 모듈의 모든 함수는 Graph 클래스(즉, 단순 무향 그래프)를 반환합니다.

|  |  |
| --- | --- |
| [`balanced_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.balanced_tree.html)(r, h[, create_using]) | 높이가 `h`인 완전 균형 `r`진 트리를 반환합니다. |
| [`barbell_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.barbell_graph.html)(m1, m2[, create_using]) | 바벨 그래프(Barbell Graph), 즉 경로로 연결된 완전 그래프 두 개를 반환합니다. |
| [`binomial_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.binomial_tree.html)(n[, create_using]) | 차수가 n인 이항 트리를 반환합니다. |
| [`complete_graph`](generated/networkx.generators.classic.complete_graph.md#networkx.generators.classic.complete_graph "networkx.generators.classic.complete_graph")(n[, create_using]) | 노드가 n개인 완전 그래프 `K_n`을 반환합니다. |
| [`complete_multipartite_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.complete_multipartite_graph.html)(*subset_sizes) | 지정한 부분 집합 크기의 완전 다분 그래프를 반환합니다. |
| [`circular_ladder_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.circular_ladder_graph.html)(n[, create_using]) | 길이가 n인 원형 사다리 그래프 \(CL_n\)을 반환합니다. |
| [`circulant_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.circulant_graph.html)(n, offsets[, create_using]) | 노드가 \(n\)개인 순환 그래프(circulant graph) \(Ci_n(x_1, x_2, ..., x_m)\)을 반환합니다. |
| [`cycle_graph`](generated/networkx.generators.classic.cycle_graph.md#networkx.generators.classic.cycle_graph "networkx.generators.classic.cycle_graph")(n[, create_using]) | 노드가 순환적으로 연결된 사이클 그래프 \(C_n\)을 반환합니다. |
| [`dorogovtsev_goltsev_mendes_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.dorogovtsev_goltsev_mendes_graph.html)(n[, ...]) | 계층적으로 구성한 Dorogovtsev--Goltsev--Mendes 그래프를 반환합니다. |
| [`empty_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.empty_graph.html)([n, create_using, default]) | 노드가 n개이고 간선이 0개인 빈 그래프를 반환합니다. |
| [`full_rary_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.full_rary_tree.html)(r, n[, create_using]) | 노드가 `n`개인 꽉 찬 r진 트리를 만듭니다. |
| [`kneser_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.kneser_graph.html)(n, k) | 매개변수가 `n`과 `k`인 Kneser 그래프를 반환합니다. |
| [`ladder_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.ladder_graph.html)(n[, create_using]) | 길이가 n인 사다리 그래프를 반환합니다. |
| [`lollipop_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.lollipop_graph.html)(m, n[, create_using]) | 롤리팝 그래프(Lollipop Graph; `K_m` - `P_n` 연결)를 반환합니다. |
| [`null_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.null_graph.html)([create_using]) | 노드도 간선도 없는 널 그래프를 반환합니다. |
| [`path_graph`](generated/networkx.generators.classic.path_graph.md#networkx.generators.classic.path_graph "networkx.generators.classic.path_graph")(n[, create_using]) | 노드가 선형으로 연결된 경로 그래프 `P_n`을 반환합니다. |
| [`star_graph`](generated/networkx.generators.classic.star_graph.md#networkx.generators.classic.star_graph "networkx.generators.classic.star_graph")(n[, create_using]) | 별 그래프를 반환합니다. |
| [`tadpole_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.tadpole_graph.html)(m, n[, create_using]) | `C_m`이 `P_n`에 연결된 (m,n)-올챙이 그래프(tadpole graph)를 반환합니다. |
| [`trivial_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.trivial_graph.html)([create_using]) | (레이블이 0인) 노드가 하나이고 간선이 없는 자명한 그래프를 반환합니다. |
| [`turan_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.turan_graph.html)(n, r) | Turan 그래프를 반환합니다. |
| [`wheel_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.wheel_graph.html)(n[, create_using]) | 바퀴 그래프를 반환합니다. |

## 확장 그래프

확장 그래프(expander graph)의 명시적 구성을 제공합니다.

|  |  |
| --- | --- |
| [`margulis_gabber_galil_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.margulis_gabber_galil_graph.html)(n[, create_using]) | 노드가 `n^2`개인 Margulis-Gabber-Galil 무향 MultiGraph를 반환합니다. |
| [`chordal_cycle_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.chordal_cycle_graph.html)(p[, create_using]) | 노드가 `p`개인 현 사이클 그래프(chordal cycle graph)를 반환합니다. |
| [`paley_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.paley_graph.html)(p[, create_using]) | 노드가 \(p\)개인 Paley \(\frac{(p-1)}{2}\)-정칙 그래프를 반환합니다. |
| [`maybe_regular_expander`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.maybe_regular_expander.html)(n, d, *[, ...]) |  |
| [`is_regular_expander`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.is_regular_expander.html)(G, *[, epsilon]) | 그래프 G가 정칙 확장 그래프인지 판별합니다. |
| [`random_regular_expander_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.expanders.random_regular_expander_graph.html)(n, d, *[, ...]) | 노드가 \(n\)개이고 차수가 \(d\)인 무작위 정칙 확장 그래프를 반환합니다. |

## 격자

격자 그래프와 격자를 생성하는 함수입니다.

[`grid_2d_graph()`](generated/networkx.generators.lattice.grid_2d_graph.md#networkx.generators.lattice.grid_2d_graph "networkx.generators.lattice.grid_2d_graph"), [`triangular_lattice_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.triangular_lattice_graph.html), [`hexagonal_lattice_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hexagonal_lattice_graph.html) 함수는 세 가지 [평면의 정칙 타일링](https://en.wikipedia.org/wiki/List_of_regular_polytopes_and_compounds#Euclidean_tilings)인 정사각형, 삼각형, 육각형 타일링에 각각 대응합니다. [`grid_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.grid_graph.html)와 [`hypercube_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hypercube_graph.html)는 임의의 차원에 대한 비슷한 함수입니다. 유용한 관련 논의는 [삼각형 타일링](https://en.wikipedia.org/wiki/Triangular_tiling)과 [사각형, 육각형, 삼각형 격자](http://www-cs-students.stanford.edu/~amitp/game-programming/grids/)에서 찾을 수 있습니다.

|  |  |
| --- | --- |
| [`grid_2d_graph`](generated/networkx.generators.lattice.grid_2d_graph.md#networkx.generators.lattice.grid_2d_graph "networkx.generators.lattice.grid_2d_graph")(m, n[, periodic, create_using]) | 2차원 격자 그래프를 반환합니다. |
| [`grid_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.grid_graph.html)(dim[, periodic]) | *n*차원 격자 그래프를 반환합니다. |
| [`hexagonal_lattice_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hexagonal_lattice_graph.html)(m, n[, periodic, ...]) | `m` x `n` 육각 격자 그래프를 반환합니다. |
| [`hypercube_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hypercube_graph.html)(n) | *n*차원 하이퍼큐브 그래프를 반환합니다. |
| [`triangular_lattice_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.triangular_lattice_graph.html)(m, n[, periodic, ...]) | \(m\) x \(n\) 삼각 격자 그래프를 반환합니다. |

## 작은 그래프

여러 가지 작은 그래프와 이름이 있는 그래프, 그리고 몇 가지 간결한 생성기입니다.

|  |  |
| --- | --- |
| [`LCF_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.LCF_graph.html)(n, shift_list, repeats[, create_using]) | LCF 표기로 지정한 3차 그래프를 반환합니다. |
| [`bull_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.bull_graph.html)([create_using]) | 황소 그래프(Bull Graph)를 반환합니다. |
| [`chvatal_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.chvatal_graph.html)([create_using]) | Chvátal 그래프를 반환합니다. |
| [`cubical_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.cubical_graph.html)([create_using]) | 3-정칙 플라톤 정육면체 그래프를 반환합니다. |
| [`desargues_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.desargues_graph.html)([create_using]) | Desargues 그래프를 반환합니다. |
| [`diamond_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.diamond_graph.html)([create_using]) | 다이아몬드 그래프를 반환합니다. |
| [`dodecahedral_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.dodecahedral_graph.html)([create_using]) | 플라톤 정십이면체 그래프를 반환합니다. |
| [`frucht_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.frucht_graph.html)([create_using]) | Frucht 그래프를 반환합니다. |
| [`generalized_petersen_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.generalized_petersen_graph.html)(n, k, *[, ...]) | 일반화 Petersen 그래프 GP(n,k)를 반환합니다. |
| [`heawood_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.heawood_graph.html)([create_using]) | (3,6) 케이지인 Heawood 그래프를 반환합니다. |
| [`hoffman_singleton_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.hoffman_singleton_graph.html)() | Hoffman-Singleton 그래프를 반환합니다. |
| [`house_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.house_graph.html)([create_using]) | 집 그래프(정사각형 위에 삼각형)를 반환합니다. |
| [`house_x_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.house_x_graph.html)([create_using]) | 집의 정사각형 안에 X자가 있는 집 그래프를 반환합니다. |
| [`icosahedral_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.icosahedral_graph.html)([create_using]) | 플라톤 정이십면체 그래프를 반환합니다. |
| [`krackhardt_kite_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.krackhardt_kite_graph.html)([create_using]) | Krackhardt 연 사회 네트워크를 반환합니다. |
| [`moebius_kantor_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.moebius_kantor_graph.html)([create_using]) | Moebius-Kantor 그래프를 반환합니다. |
| [`octahedral_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.octahedral_graph.html)([create_using]) | 플라톤 정팔면체 그래프를 반환합니다. |
| [`pappus_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.pappus_graph.html)() | Pappus 그래프를 반환합니다. |
| [`petersen_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.petersen_graph.html)([create_using]) | Petersen 그래프를 반환합니다. |
| [`sedgewick_maze_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.sedgewick_maze_graph.html)([create_using]) | 사이클이 있는 작은 미로를 반환합니다. |
| [`shrikhande_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.shrikhande_graph.html)([create_using]) | Shrikhane 그래프를 반환합니다. |
| [`tetrahedral_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.tetrahedral_graph.html)([create_using]) | 3-정칙 플라톤 정사면체 그래프를 반환합니다. |
| [`truncated_cube_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.truncated_cube_graph.html)([create_using]) | 깎은 정육면체의 골격을 반환합니다. |
| [`truncated_tetrahedron_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.truncated_tetrahedron_graph.html)([create_using]) | 깎은 플라톤 정사면체의 골격을 반환합니다. |
| [`tutte_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.tutte_graph.html)([create_using]) | Tutte 그래프를 반환합니다. |

## 무작위 그래프

무작위 그래프를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`fast_gnp_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.fast_gnp_random_graph.html)(n, p[, seed, ...]) | Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 \(G_{n,p}\) 무작위 그래프를 반환합니다. |
| [`gnp_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.gnp_random_graph.html)(n, p[, seed, directed, ...]) | Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 \(G_{n,p}\) 무작위 그래프를 반환합니다. |
| [`dense_gnm_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.dense_gnm_random_graph.html)(n, m[, seed, ...]) | \(G_{n,m}\) 무작위 그래프를 반환합니다. |
| [`gnm_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.gnm_random_graph.html)(n, m[, seed, directed, ...]) | \(G_{n,m}\) 무작위 그래프를 반환합니다. |
| [`erdos_renyi_graph`](generated/networkx.generators.random_graphs.erdos_renyi_graph.md#networkx.generators.random_graphs.erdos_renyi_graph "networkx.generators.random_graphs.erdos_renyi_graph")(n, p[, seed, directed, ...]) | Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 \(G_{n,p}\) 무작위 그래프를 반환합니다. |
| [`binomial_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.binomial_graph.html)(n, p[, seed, directed, ...]) | Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 \(G_{n,p}\) 무작위 그래프를 반환합니다. |
| [`newman_watts_strogatz_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.newman_watts_strogatz_graph.html)(n, k, p[, seed, ...]) | Newman–Watts–Strogatz 작은 세상 그래프를 반환합니다. |
| [`watts_strogatz_graph`](generated/networkx.generators.random_graphs.watts_strogatz_graph.md#networkx.generators.random_graphs.watts_strogatz_graph "networkx.generators.random_graphs.watts_strogatz_graph")(n, k, p[, seed, ...]) | Watts–Strogatz 작은 세상 그래프를 반환합니다. |
| [`connected_watts_strogatz_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.connected_watts_strogatz_graph.html)(n, k, p[, ...]) | 연결된 Watts–Strogatz 작은 세상 그래프를 반환합니다. |
| [`random_regular_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_regular_graph.html)(d, n[, seed, create_using]) | 노드가 \(n\)개인 무작위 \(d\)-정칙 그래프를 반환합니다. |
| [`barabasi_albert_graph`](generated/networkx.generators.random_graphs.barabasi_albert_graph.md#networkx.generators.random_graphs.barabasi_albert_graph "networkx.generators.random_graphs.barabasi_albert_graph")(n, m[, seed, ...]) | Barabási–Albert 선호적 연결을 사용한 무작위 그래프를 반환합니다. |
| [`dual_barabasi_albert_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.dual_barabasi_albert_graph.html)(n, m1, m2, p[, ...]) | 이중 Barabási–Albert 선호적 연결을 사용한 무작위 그래프를 반환합니다. |
| [`extended_barabasi_albert_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.extended_barabasi_albert_graph.html)(n, m, p, q[, ...]) | 확장된 Barabási–Albert 모델 그래프를 반환합니다. |
| [`powerlaw_cluster_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.powerlaw_cluster_graph.html)(n, m, p[, seed, ...]) | 차수 분포가 멱법칙을 따르고 근사 평균 군집화를 갖는 그래프를 키우는 Holme와 Kim의 알고리즘입니다. |
| [`random_kernel_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_kernel_graph.html)(n, kernel_integral[, ...]) | 지정한 커널에 기반한 무작위 그래프를 반환합니다. |
| [`random_k_lift`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_k_lift.html)(G, k[, seed]) | 무작위 순열을 사용한 그래프의 `k`-리프트를 반환합니다. |
| [`random_lobster_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_lobster_graph.html)(n, p1, p2[, seed, ...]) | 무작위 로브스터 그래프를 반환합니다. |
| [`random_shell_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_shell_graph.html)(constructor[, seed, ...]) | 주어진 생성자에 대한 무작위 셸 그래프를 반환합니다. |
| [`random_powerlaw_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_powerlaw_tree.html)(n[, gamma, seed, ...]) | 차수 분포가 멱법칙을 따르는 트리를 반환합니다. |
| [`random_powerlaw_tree_sequence`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_powerlaw_tree_sequence.html)(n[, gamma, ...]) | 분포가 멱법칙을 따르는 트리의 차수열을 반환합니다. |

## 복제 발산

“복제(duplication)” 방법에 기반해 그래프를 생성하는 함수입니다.

이 그래프 생성기는 작은 초기 그래프에서 시작해 노드를 복제하고 그 간선을 (부분적으로) 복제합니다. 이 함수는 대체로 생물학적 네트워크에서 영감을 받았습니다.

|  |  |
| --- | --- |
| [`duplication_divergence_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.duplication.duplication_divergence_graph.html)(n, p[, seed, ...]) | 복제-발산 모델을 사용한 무향 그래프를 반환합니다. |
| [`partial_duplication_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.duplication.partial_duplication_graph.html)(N, n, p, q[, ...]) | 부분 복제 모델을 사용한 무작위 그래프를 반환합니다. |

## 차수열

주어진 차수열 또는 기대 차수열을 갖는 그래프를 생성합니다.

|  |  |
| --- | --- |
| [`configuration_model`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.configuration_model.html)(deg_sequence[, ...]) | 주어진 차수열을 갖는 무작위 그래프를 반환합니다. |
| [`directed_configuration_model`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.directed_configuration_model.html)(...[, ...]) | 주어진 차수열을 갖는 유향 무작위 그래프를 반환합니다. |
| [`expected_degree_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.expected_degree_graph.html)(w[, seed, selfloops]) | 주어진 기대 차수를 갖는 무작위 그래프를 반환합니다. |
| [`havel_hakimi_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.havel_hakimi_graph.html)(deg_sequence[, create_using]) | Havel-Hakimi 알고리즘으로 구성한, 주어진 차수열을 갖는 단순 그래프를 반환합니다. |
| [`directed_havel_hakimi_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.directed_havel_hakimi_graph.html)(in_deg_sequence, ...) | 주어진 차수열을 갖는 유향 그래프를 반환합니다. |
| [`degree_sequence_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.degree_sequence_tree.html)(deg_sequence[, ...]) | 주어진 차수열을 갖는 트리를 반환합니다. |
| [`random_degree_sequence_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.degree_seq.random_degree_sequence_graph.html)(sequence[, ...]) | 주어진 차수열을 갖는 단순 무작위 그래프를 반환합니다. |

## 무작위 군집 그래프

주어진 차수열과 삼각형 수열을 갖는 그래프를 생성합니다.

|  |  |
| --- | --- |
| [`random_clustered_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_clustered.random_clustered_graph.html)(joint_degree_sequence) | 주어진 독립 간선 차수와 삼각형 차수의 결합 수열을 갖는 무작위 그래프를 생성합니다. |

## 유향 그래프

성장 네트워크(GN) 그래프와 척도 없는 그래프를 포함한 몇 가지 유향 그래프의 생성기입니다.

|  |  |
| --- | --- |
| [`gn_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.directed.gn_graph.html)(n[, kernel, create_using, seed]) | 노드가 `n`개인 성장 네트워크(GN) 유향 그래프를 반환합니다. |
| [`gnr_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.directed.gnr_graph.html)(n, p[, create_using, seed]) | 노드가 `n`개이고 리디렉션 확률이 `p`인, 리디렉션이 있는 성장 네트워크(GNR) 유향 그래프를 반환합니다. |
| [`gnc_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.directed.gnc_graph.html)(n[, create_using, seed]) | 노드가 `n`개인, 복사가 있는 성장 네트워크(GNC) 유향 그래프를 반환합니다. |
| [`random_k_out_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.directed.random_k_out_graph.html)(n, k, alpha[, ...]) | 선호적 연결을 사용한 무작위 `k`-진출 그래프를 반환합니다. |
| [`scale_free_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.directed.scale_free_graph.html)(n[, alpha, beta, gamma, ...]) | 척도 없는 유향 그래프를 반환합니다. |

## 기하 그래프

기하 그래프를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`geometric_edges`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.geometric_edges.html)(G, radius[, p, pos_name]) | 서로 [`radius`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.radius.html) 이내에 있는 노드 쌍의 간선 리스트를 반환합니다. |
| [`geographical_threshold_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.geographical_threshold_graph.html)(n, theta[, ...]) | 지리적 임계값 그래프를 반환합니다. |
| [`navigable_small_world_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.navigable_small_world_graph.html)(n[, p, q, r, ...]) | 탐색 가능한 작은 세상 그래프를 반환합니다. |
| [`random_geometric_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.random_geometric_graph.html)(n, radius[, dim, ...]) | 차원이 `dim`인 단위 정육면체에서 무작위 기하 그래프를 반환합니다. |
| [`soft_random_geometric_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.soft_random_geometric_graph.html)(n, radius[, ...]) | 단위 정육면체에서 부드러운 무작위 기하 그래프를 반환합니다. |
| [`thresholded_random_geometric_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.thresholded_random_geometric_graph.html)(n, ...[, ...]) | 단위 정육면체에서 임계값을 적용한 무작위 기하 그래프를 반환합니다. |
| [`waxman_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.waxman_graph.html)(n[, beta, alpha, L, domain, ...]) | Waxman 무작위 그래프를 반환합니다. |
| [`geometric_soft_configuration_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.geometric.geometric_soft_configuration_graph.html)(*, beta) | 기하적 소프트 구성 모델의 무작위 그래프를 반환합니다. |

## 선 그래프

선 그래프를 생성하는 함수입니다.

|  |  |
| --- | --- |
| [`line_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.line.line_graph.html)(G[, create_using]) | 그래프 또는 유향 그래프 `G`의 선 그래프를 반환합니다. |
| [`inverse_line_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.line.inverse_line_graph.html)(G) | 그래프 G의 역 선 그래프를 반환합니다. |

## 자아 그래프

자아 그래프(ego graph)입니다.

|  |  |
| --- | --- |
| [`ego_graph`](generated/networkx.generators.ego.ego_graph.md#networkx.generators.ego.ego_graph "networkx.generators.ego.ego_graph")(G, n[, radius, center, ...]) | 노드 n을 중심으로 주어진 반지름 안에 있는 이웃의 유도 부분 그래프를 반환합니다. |

## 확률 그래프

주어진 가중 유향 그래프에서 확률 그래프(stochastic graph)를 생성하는 함수입니다.

|  |  |
| --- | --- |
| [`stochastic_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.stochastic.stochastic_graph.html)(G[, copy, weight]) | 유향 그래프 `G`의 오른쪽 확률(right-stochastic) 표현을 반환합니다. |

## AS 그래프

인터넷 자율 시스템(Autonomous System) 네트워크와 닮은 그래프를 생성합니다.

|  |  |
| --- | --- |
| [`random_internet_as_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.internet_as_graphs.random_internet_as_graph.html)(n[, seed]) | 인터넷 AS 네트워크와 닮은 무작위 무향 그래프를 생성합니다. |

## 교차 그래프

무작위 교차 그래프를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`uniform_random_intersection_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.intersection.uniform_random_intersection_graph.html)(n, m, p[, ...]) | 균일 무작위 교차 그래프를 반환합니다. |
| [`k_random_intersection_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.intersection.k_random_intersection_graph.html)(n, m, k[, seed]) | 노드마다 크기가 같은(k) 속성 집합을 무작위로 선택한 교차 그래프를 반환합니다. |
| [`general_random_intersection_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.intersection.general_random_intersection_graph.html)(n, m, p[, ...]) | 노드와 속성 집합 사이의 연결 확률이 독립적인 무작위 교차 그래프를 반환합니다. |

## 사회 네트워크

유명한 사회 네트워크입니다.

|  |  |
| --- | --- |
| [`karate_club_graph`](generated/networkx.generators.social.karate_club_graph.md#networkx.generators.social.karate_club_graph "networkx.generators.social.karate_club_graph")() | Zachary의 가라테 클럽 그래프를 반환합니다. |
| [`davis_southern_women_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.davis_southern_women_graph.html)() | Davis의 남부 여성 사회 네트워크를 반환합니다. |
| [`florentine_families_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.florentine_families_graph.html)() | 피렌체 가문 그래프를 반환합니다. |
| [`les_miserables_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.les_miserables_graph.html)() | 소설 레 미제라블 등장인물의 동시 등장 네트워크를 반환합니다. |

## 커뮤니티

사회 네트워크 연구에 사용하는 그래프 클래스를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`caveman_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.caveman_graph.html)(l, k) | 크기가 `k`인 클릭 `l`개로 이루어진 동굴인 그래프(caveman graph)를 반환합니다. |
| [`connected_caveman_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.connected_caveman_graph.html)(l, k) | 크기가 `k`인 클릭 `l`개로 이루어진 연결된 동굴인 그래프를 반환합니다. |
| [`gaussian_random_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.gaussian_random_partition_graph.html)(n, s, v, ...) | 가우시안 무작위 분할 그래프를 생성합니다. |
| [`LFR_benchmark_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.LFR_benchmark_graph.html)(n, tau1, tau2, mu[, ...]) | LFR 벤치마크 그래프를 반환합니다. |
| [`planted_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.planted_partition_graph.html)(l, k, p_in, p_out[, ...]) | 심어진 l-분할 그래프(planted l-partition graph)를 반환합니다. |
| [`random_partition_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.random_partition_graph.html)(sizes, p_in, p_out[, ...]) | 지정한 크기의 분할을 갖는 무작위 분할 그래프를 반환합니다. |
| [`relaxed_caveman_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.relaxed_caveman_graph.html)(l, k, p[, seed]) | 완화된 동굴인 그래프를 반환합니다. |
| [`ring_of_cliques`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.ring_of_cliques.html)(num_cliques, clique_size) | "클릭 고리" 그래프를 정의합니다. |
| [`stochastic_block_model`](generated/networkx.generators.community.stochastic_block_model.md#networkx.generators.community.stochastic_block_model "networkx.generators.community.stochastic_block_model")(sizes, p[, nodelist, ...]) | 확률적 블록 모델 그래프를 반환합니다. |
| [`windmill_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.community.windmill_graph.html)(n, k) | 풍차 그래프를 생성합니다. |

## 스펙트럼

주어진 고유벡터 구조를 갖는 그래프를 생성합니다.

|  |  |
| --- | --- |
| [`spectral_graph_forge`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.spectral_graph_forge.spectral_graph_forge.html)(G, alpha[, ...]) | `G`의 스펙트럼과 닮은 스펙트럼을 갖는 무작위 단순 그래프를 반환합니다. |

## 트리

트리를 생성하는 함수입니다.

이 모듈에서 트리를 무작위로 표집하는 함수에는 레이블이 있는(labeled) 변형과 레이블이 없는(unlabeled) 변형 두 가지가 있습니다. 레이블이 있는 변형은 노드 수가 주어진 가능한 모든 트리에서 균일 무작위로 표집합니다. 레이블이 없는 변형은 노드 수가 주어진 트리의 가능한 모든 *동형류*에서 균일 무작위로 표집합니다.

차이를 이해하기 위해 다음 예를 생각해 봅시다. 노드가 네 개인 트리에는 동형류가 두 개 있습니다. 하나는 경로 그래프의 동형류이고 다른 하나는 별 그래프의 동형류입니다. 레이블이 없는 변형은 1/2의 확률로 선 그래프 또는 별 그래프를 반환합니다.

레이블이 있는 변형은 3/4의 확률로 선 그래프를, 1/4의 확률로 별 그래프를 반환합니다. 별 그래프보다 선 그래프에 레이블이 있는 변형이 더 많기 때문입니다. 더 정확히 말하면, 선 그래프의 자기 동형군은 위수가 2이고 별 그래프의 자기 동형군은 위수가 6이므로, 선 그래프에는 레이블이 있는 변형이 별 그래프보다 세 배 많고, 따라서 뽑힐 확률도 세 배입니다.

또한 이 모듈의 일부 함수는 루트 트리와 루트 포레스트를 균일 무작위로 표집할 수 있습니다. 루트 트리는 루트 노드가 지정된 트리입니다. 루트 포레스트는 루트 트리의 서로소 합집합입니다.

|  |  |
| --- | --- |
| [`prefix_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.prefix_tree.html)(paths) | 경로의 리스트에서 유향 접두사 트리를 만듭니다. |
| [`random_labeled_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_labeled_tree.html)(n, *[, seed]) | 노드가 `n`개인 레이블이 있는 트리를 균일 무작위로 선택해 반환합니다. |
| [`random_labeled_rooted_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_labeled_rooted_tree.html)(n, *[, seed]) | 노드가 `n`개인 레이블이 있는 루트 트리를 반환합니다. |
| [`random_labeled_rooted_forest`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_labeled_rooted_forest.html)(n, *[, seed]) | 노드가 `n`개인 레이블이 있는 루트 포레스트를 반환합니다. |
| [`random_unlabeled_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_unlabeled_tree.html)(n, *[, ...]) | 무작위로 선택한 트리 또는 트리의 리스트를 반환합니다. |
| [`random_unlabeled_rooted_tree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_unlabeled_rooted_tree.html)(n, *[, ...]) | 레이블이 없는 루트 트리를 균일 무작위로 여러 개 반환합니다. |
| [`random_unlabeled_rooted_forest`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.trees.random_unlabeled_rooted_forest.html)(n, *[, q, ...]) | 무작위로 선택한 포레스트 또는 포레스트의 리스트를 반환합니다. |

## 비동형 트리

주어진 차수의 서로 동형이 아닌 모든 자유 트리를 열거하는 Wright, Richmond, Odlyzko, McKay(WROM) 알고리즘의 구현입니다. 루트 트리는 수준 수열, 즉 i번째 요소가 정점 i에서 루트까지의 거리를 지정하는 리스트로 표현합니다.

|  |  |
| --- | --- |
| [`nonisomorphic_trees`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.nonisomorphic_trees.nonisomorphic_trees.html)(order) | 지정한 [`order`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.order.html)의 비동형 트리를 생성합니다. |
| [`number_of_nonisomorphic_trees`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.nonisomorphic_trees.number_of_nonisomorphic_trees.html)(order) | 지정한 [`order`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.order.html)의 비동형 트리의 수를 반환합니다. |

## 트라이어드

트라이어드 그래프, 즉 노드 세 개로 만들 수 있는 유향 그래프를 생성하는 함수입니다.

|  |  |
| --- | --- |
| [`triad_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.triads.triad_graph.html)(triad_name) | 주어진 이름의 트라이어드 그래프를 반환합니다. |

## 결합 차수열

주어진 결합 차수와 유향 결합 차수를 갖는 그래프를 생성합니다.

|  |  |
| --- | --- |
| [`is_valid_joint_degree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.joint_degree_seq.is_valid_joint_degree.html)(joint_degrees) | 주어진 결합 차수 딕셔너리를 실현할 수 있는지 확인합니다. |
| [`joint_degree_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.joint_degree_seq.joint_degree_graph.html)(joint_degrees[, seed]) | 주어진 결합 차수 딕셔너리를 갖는 무작위 단순 그래프를 생성합니다. |
| [`is_valid_directed_joint_degree`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.joint_degree_seq.is_valid_directed_joint_degree.html)(in_degrees, ...) | 주어진 유향 결합 차수 입력을 실현할 수 있는지 확인합니다. |
| [`directed_joint_degree_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.joint_degree_seq.directed_joint_degree_graph.html)(in_degrees, ...) | 결합 차수를 갖는 무작위 단순 유향 그래프를 생성합니다. |

## Mycielski

Mycielski 연산과 그래프의 Mycielskian 족과 관련된 함수입니다.

|  |  |
| --- | --- |
| [`mycielskian`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.mycielski.mycielskian.html)(G[, iterations]) | 단순 무향 그래프 G의 Mycielskian을 반환합니다. |
| [`mycielski_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.mycielski.mycielski_graph.html)(n) | n번째 Mycielski 그래프의 생성기입니다. |

## Harary 그래프

Harary 그래프를 위한 생성기입니다.

이 모듈은 저명한 수학자 Frank Harary가 1962년 논문 [[H]](#re9eb9bbc2cf6-h)에서 소개한 Harary 그래프의 생성기 두 개를 제공합니다. 첫 번째 생성기는 주어진 노드 수와 간선 수에서 노드 연결도를 최대화하는 Harary 그래프를 제공합니다. 두 번째 생성기는 주어진 노드 연결도와 노드 수에서 간선 수를 최소화하는 Harary 그래프를 제공합니다.

### 참고 문헌

[[H](#id1)]

Harary, F. “The Maximum Connectivity of a Graph.”
Proc. Nat. Acad. Sci. USA 48, 1142-1146, 1962.

|  |  |
| --- | --- |
| [`hnm_harary_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.harary_graph.hnm_harary_graph.html)(n, m[, create_using]) | 주어진 노드 수와 간선 수를 갖는 Harary 그래프를 반환합니다. |
| [`hkn_harary_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.harary_graph.hkn_harary_graph.html)(k, n[, create_using]) | 주어진 노드 연결도와 노드 수를 갖는 Harary 그래프를 반환합니다. |

## 코그래프

코그래프를 위한 생성기입니다.

코그래프(cograph)는 정점 네 개짜리 경로를 포함하지 않는 그래프입니다. 코그래프, 즉 \(P_4\)-free 그래프는 단일 정점에서 서로소 합집합 연산과 여그래프 연산으로 얻을 수 있습니다.

### 참고 문헌

[0]

D.G. Corneil, H. Lerchs, L.Stewart Burlingham,
“Complement reducible graphs”,
Discrete Applied Mathematics, Volume 3, Issue 3, 1981, Pages 163-174,
ISSN 0166-218X.

|  |  |
| --- | --- |
| [`random_cograph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.cographs.random_cograph.html)(n[, seed]) | 노드가 \(2 ^ n\)개인 무작위 코그래프를 반환합니다. |

## 구간 그래프

구간 그래프를 위한 생성기입니다.

|  |  |
| --- | --- |
| [`interval_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.interval_graph.interval_graph.html)(intervals) | 주어진 구간의 리스트에 대한 구간 그래프를 생성합니다. |

## 스도쿠

스도쿠 그래프를 위한 생성기입니다.

이 모듈은 n-스도쿠 그래프의 생성기를 제공합니다. 스도쿠 퍼즐을 풀거나 생성하는 알고리즘을 개발하는 데 사용할 수 있습니다.

완성된 스도쿠 격자는 1에서 9까지의 정수로 이루어진 9x9 배열이며, 같은 행, 열, 3x3 상자에 같은 수가 두 번 나타나지 않습니다.

|  |  |  |
| --- | --- | --- |
| 8 6 4  3 2 5  9 7 1 | 3 7 1  8 4 9  2 6 5 | 2 5 9  7 6 1  8 4 3 |
| 4 3 6  1 9 8  2 5 7 | 1 9 2  6 5 7  4 8 3 | 5 8 7  4 3 2  9 1 6 |
| 6 8 9  7 1 3  5 4 2 | 7 3 4  5 2 8  9 1 6 | 1 2 5  6 9 4  3 7 8 |

스도쿠 그래프는 스도쿠 격자의 칸에 대응하는 정점 81개가 있는 무향 그래프입니다. 차수가 20인 정칙 그래프입니다. 서로 다른 두 정점은 대응하는 칸이 같은 행, 열, 상자에 속하면, 그리고 그때에만 인접합니다. 완성된 스도쿠 격자는 아홉 가지 색을 사용한 스도쿠 그래프의 정점 채색에 대응합니다.

더 일반적으로, n-스도쿠 그래프는 n^2 x n^2 격자의 칸에 대응하는 정점 n^4개가 있는 그래프입니다. 서로 다른 두 정점은 같은 행, 열, n x n 상자에 속하면, 그리고 그때에만 인접합니다.

### 참고 문헌

[1]

Herzberg, A. M., & Murty, M. R. (2007). Sudoku squares and chromatic
polynomials. Notices of the AMS, 54(6), 708-717.

[2]

Sander, Torsten (2009), “Sudoku graphs are integral”,
Electronic Journal of Combinatorics, 16 (1): Note 25, 7pp, MR 2529816

[3]

Wikipedia contributors. “Glossary of Sudoku.” Wikipedia, The Free
Encyclopedia, 3 Dec. 2019. Web. 22 Dec. 2019.

|  |  |
| --- | --- |
| [`sudoku_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.sudoku.sudoku_graph.html)([n]) | n-스도쿠 그래프를 반환합니다. |

## 시계열

시계열 그래프

|  |  |
| --- | --- |
| [`visibility_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.time_series.visibility_graph.html)(series) | 입력 시계열의 가시성 그래프를 반환합니다. |
