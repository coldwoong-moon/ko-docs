<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/broadcasting.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 브로드캐스팅

특정 그래프의 브로드캐스트 시간을 계산하는 루틴입니다.

브로드캐스팅은 발신자라고 하는 그래프의 노드가 그래프의 간선을 따라 일련의 호출을 하여 다른 모든 노드에 메시지를 배포해야 하는 정보 전파 문제입니다. 정보를 받은 다른 노드는 발신자가 메시지를 배포하는 것을 돕습니다.

브로드캐스팅은 다음 제약 조건 아래에서 가능한 한 빨리 완료해야 합니다. - 각 호출에는 시간이 한 단위 필요합니다. - 노드는 시간 단위마다 호출 하나에만 참여할 수 있습니다. - 각 호출에는 인접한 두 노드, 즉 발신자와 수신자만 관여합니다.

|  |  |
| --- | --- |
| [`tree_broadcast_center`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.broadcasting.tree_broadcast_center.html)(G) | 트리의 브로드캐스트 중심을 반환합니다. |
| [`tree_broadcast_time`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.broadcasting.tree_broadcast_time.html)(G[, node]) | 트리(의 노드)의 최소 브로드캐스트 시간을 반환합니다. |
