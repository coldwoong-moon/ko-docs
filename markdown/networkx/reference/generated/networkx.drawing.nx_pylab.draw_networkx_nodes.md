<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_networkx_nodes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw_networkx_nodes

**draw_networkx_nodes(*G*, *pos*, *nodelist=None*, *node_size=300*, *node_color='#1f78b4'*, *node_shape='o'*, *alpha=None*, *cmap=None*, *vmin=None*, *vmax=None*, *ax=None*, *linewidths=None*, *edgecolors=None*, *label=None*, *margins=None*, *hide_ticks=True*)**
  그래프 G의 노드를 그립니다.

  그래프 G의 노드만 그립니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : 딕셔너리**
      노드를 키로, 위치를 값으로 하는 딕셔너리입니다. 위치는 길이가 2인 시퀀스여야 합니다.

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib axes에 그래프를 그립니다.

    **nodelist : list (default list(G))**
      지정한 노드만 그립니다.

    **node_size : scalar or array (default=300)**
      노드의 크기입니다. 배열이면 길이가 nodelist와 같아야 합니다.

    **node_color : 색 또는 색의 배열 (default=’#1f78b4’)**
      노드의 색입니다. 하나의 색이거나 nodelist와 길이가 같은 색의 시퀀스일 수 있습니다. 색은 문자열이거나 0에서 1 사이의 float로 된 rgb(또는 rgba) 튜플일 수 있습니다. 숫자 값을 지정하면 cmap 및 vmin,vmax 매개변수를 사용해 색으로 매핑됩니다. 자세한 내용은 matplotlib.scatter를 참고하세요.

    **node_shape : string (default=’o’)**
      노드의 모양입니다. matplotlib.scatter 마커와 같은 방식으로 ‘so^>v<dph8’ 중 하나를 지정합니다.

    **alpha : float or array of floats (default=None)**
      노드의 투명도입니다. 하나의 알파 값일 수 있으며, 이 경우 해당 색의 모든 노드에 적용됩니다. 배열이면 alpha의 요소가 색에 순서대로 적용됩니다(필요하면 alpha를 여러 번 순환합니다).

    **cmap : Matplotlib 컬러맵 (default=None)**
      노드의 강도를 매핑할 컬러맵입니다.

    **vmin,vmax : floats or None (default=None)**
      노드 컬러맵 스케일링의 최솟값과 최댓값입니다.

    **linewidths : [None | scalar | sequence] (default=1.0)**
      기호 테두리의 선 너비입니다.

    **edgecolors : [None | scalar | sequence] (default = node_color)**
      노드 테두리의 색입니다. 하나의 색이거나 nodelist와 길이가 같은 색의 시퀀스일 수 있습니다. 색은 문자열이거나 0에서 1 사이의 float로 된 rgb(또는 rgba) 튜플일 수 있습니다. 숫자 값을 지정하면 cmap 및 vmin,vmax 매개변수를 사용해 색으로 매핑됩니다. 자세한 내용은 [`scatter`](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.scatter.html)를 참고하세요.

    **label : [None | string]**
      범례에 사용할 레이블입니다.

    **margins : float 또는 2-튜플, optional**
      축 자동 스케일링의 여백을 설정합니다. 이미지 가장자리 근처에 있는 노드가 잘리지 않게 하려면 여백을 늘리세요. 값은 `[0, 1]` 범위에 있어야 합니다. 자세한 내용은 `matplotlib.axes.Axes.margins()`를 참고하세요. 기본값은 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이며, 이 경우 Matplotlib 기본값을 사용합니다.

    **hide_ticks : bool, optional**
      축의 눈금을 숨깁니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")(기본값)이면 축에서 눈금과 눈금 레이블을 제거합니다. 눈금과 눈금 레이블을 pyplot 기본값으로 설정하려면 `hide_ticks=False`를 사용하세요.

  **반환값:**
    **matplotlib.collections.PathCollection**
      노드의 `PathCollection`입니다.

  더 보기

  **[`draw`](networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")**

  **[`draw_networkx`](networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")**

  **[`draw_networkx_edges`](networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")**

  **[`draw_networkx_labels`](networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")**

  **[`draw_networkx_edge_labels`](networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")**

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> nodes = nx.draw_networkx_nodes(G, pos=nx.spring_layout(G))
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.
