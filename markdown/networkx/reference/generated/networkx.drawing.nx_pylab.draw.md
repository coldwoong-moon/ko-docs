<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw

**draw(*G*, *pos=None*, *ax=None*, *kwds*)**
  Matplotlib로 그래프 G를 그립니다.

  그래프를 노드 레이블이나 간선 레이블이 없는 단순한 표현으로 그리며, 기본적으로 Matplotlib 그림 영역 전체를 사용하고 축 레이블은 표시하지 않습니다. 제목, 축 레이블 등을 사용할 수 있는 더 기능이 풍부한 그리기는 draw_networkx()를 참고하세요.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : dictionary, optional**
      노드를 키로 하고 위치를 값으로 하는 딕셔너리입니다. 지정하지 않으면 스프링 레이아웃 위치를 계산합니다. 노드 위치를 계산하는 함수는 [`networkx.drawing.layout`](../drawing.md#module-networkx.drawing.layout "networkx.drawing.layout")을 참고하세요.

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib 축에 그래프를 그립니다.

    **kwds : 선택적 키워드**
      선택적 키워드에 대한 설명은 networkx.draw_networkx()를 참고하세요.

  더 보기

  **[`draw_networkx`](networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")**

  **[`draw_networkx_nodes`](networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")**

  **[`draw_networkx_edges`](networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")**

  **[`draw_networkx_labels`](networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")**

  **[`draw_networkx_edge_labels`](networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")**

  참고 사항

  이 함수는 pylab.draw 및 pyplot.draw와 이름이 같으므로 `from networkx import *`를 사용할 때 주의하세요.

  pylab.draw 함수를 덮어쓸 수 있기 때문입니다.

  pyplot에서는 다음과 같이 사용합니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> G = nx.dodecahedral_graph()
  >>> nx.draw(G)  # networkx draw()
  >>> plt.draw()  # pyplot draw()
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> nx.draw(G)
  >>> nx.draw(G, pos=nx.spring_layout(G))  # use spring layout
  ```
