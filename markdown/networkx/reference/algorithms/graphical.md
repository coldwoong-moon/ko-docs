<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/graphical.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프적 차수열

시퀀스가 그래프적인지 검사합니다.

|  |  |
| --- | --- |
| [`is_graphical`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_graphical.html)(sequence[, method]) | 시퀀스가 유효한 차수열이면 True를 반환합니다. |
| [`is_digraphical`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_digraphical.html)(in_sequence, out_sequence) | 어떤 유향 그래프가 진입 차수열과 진출 차수열을 실현할 수 있으면 True를 반환합니다. |
| [`is_multigraphical`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_multigraphical.html)(sequence) | 어떤 다중 그래프가 시퀀스를 실현할 수 있으면 True를 반환합니다. |
| [`is_pseudographical`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_pseudographical.html)(sequence) | 어떤 의사 그래프가 시퀀스를 실현할 수 있으면 True를 반환합니다. |
| [`is_valid_degree_sequence_havel_hakimi`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_valid_degree_sequence_havel_hakimi.html)(...) | deg_sequence를 단순 그래프로 실현할 수 있으면 True를 반환합니다. |
| [`is_valid_degree_sequence_erdos_gallai`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graphical.is_valid_degree_sequence_erdos_gallai.html)(...) | deg_sequence를 단순 그래프로 실현할 수 있으면 True를 반환합니다. |
