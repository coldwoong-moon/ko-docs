<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.density.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# density

**density(*G*)**
  그래프의 밀도를 반환합니다.

  무향 그래프의 밀도는 다음과 같습니다.

  \[d = \frac{2m}{n(n-1)},\]

  유향 그래프의 밀도는 다음과 같습니다.

  \[d = \frac{m}{n(n-1)},\]

  여기서 `n`은 `G`의 노드 수이고 `m`은 간선 수입니다.

  참고 사항

  간선이 없는 그래프의 밀도는 0이고 완전 그래프의 밀도는 1입니다. 다중 그래프의 밀도는 1보다 클 수 있습니다.

  자기 루프는 총 간선 수에 포함되므로 자기 루프가 있는 그래프의 밀도는 1보다 클 수 있습니다.
