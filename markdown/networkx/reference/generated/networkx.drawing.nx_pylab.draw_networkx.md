<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_networkx.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw_networkx

**draw_networkx(*G*, *pos=None*, *arrows=None*, *with_labels=True*, *kwds*)**
  Matplotlib를 사용해 그래프 G를 그립니다.

  노드 위치, 레이블, 제목 등 여러 그리기 기능을 옵션으로 제공하며 Matplotlib으로 그래프를 그립니다. 레이블이나 축이 없는 단순한 그리기는 draw()를 참고하세요.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : dictionary, optional**
      노드를 키로 하고 위치를 값으로 하는 딕셔너리입니다. 지정하지 않으면 스프링 레이아웃 위치를 계산합니다. 노드 위치를 계산하는 함수는 [`networkx.drawing.layout`](../drawing.md#module-networkx.drawing.layout "networkx.drawing.layout")을 참고하세요.

    **arrows : bool or None, optional (default=None)**
      [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 유향 그래프는 [`FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)로 화살촉을 그리고, 무향 그래프는 속도를 위해 `LineCollection`으로 간선을 그립니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")이면 FancyArrowPatch로 화살촉을 그립니다(구부릴 수 있고 모양이 다양함). [`False`](../../../python/builtins/constants.md#False "(in Python v3.15)")이면 LineCollection으로 간선을 그립니다(직선이고 빠름). 유향 그래프에서 True이면 화살촉을 그립니다. 참고: 화살표의 색은 간선과 같습니다.

    **arrowstyle : str (default=’-|>’, 유향 그래프의 경우) : str (default=’-|>’ for directed graphs)**
      유향 그래프의 경우 화살촉의 스타일을 선택합니다. 무향 그래프의 경우 기본값은 ‘-‘입니다.

      더 많은 옵션은 `matplotlib.patches.ArrowStyle`을 참고하세요.

    **arrowsize : int or list (default=10)**
      유향 그래프의 경우 화살촉의 길이와 너비 크기를 선택합니다. 값의 리스트를 전달하면 화살촉의 길이와 너비에 서로 다른 크기를 지정할 수 있습니다. 자세한 내용은 [`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)의 `mutation_scale` 속성을 참고하세요.

    **with_labels : bool (default=True)**
      노드에 레이블을 그리려면 True로 설정합니다.

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib axes에 그래프를 그립니다.

    **nodelist : list (default=list(G))**
      지정한 노드만 그립니다.

    **edgelist : list (default=list(G.edges()))**
      지정한 간선만 그립니다.

    **node_size : scalar or array (default=300)**
      노드의 크기입니다. 배열을 지정하면 길이가 nodelist와 같아야 합니다.

    **node_color : 색 또는 색의 배열 (default=’#1f78b4’)**
      노드의 색입니다. 하나의 색이거나 nodelist와 길이가 같은 색의 시퀀스일 수 있습니다. 색은 문자열이거나 0에서 1 사이의 float로 된 rgb(또는 rgba) 튜플일 수 있습니다. 숫자 값을 지정하면 cmap 및 vmin,vmax 매개변수를 사용해 색으로 매핑됩니다. 자세한 내용은 matplotlib.scatter를 참고하세요.

    **node_shape : string (default=’o’)**
      노드의 모양입니다. matplotlib.scatter 마커와 같은 방식으로 ‘so^>v<dph8’ 중 하나를 지정합니다.

    **alpha : float or None (default=None)**
      노드와 간선의 투명도입니다.

    **cmap : Matplotlib 컬러맵, optional**
      노드의 강도를 매핑할 컬러맵입니다.

    **vmin,vmax : float, optional**
      노드 컬러맵 스케일링의 최솟값과 최댓값입니다.

    **linewidths : scalar or sequence (default=1.0)**
      기호 테두리의 선 너비입니다.

    **width : float or array of floats (default=1.0)**
      간선의 선 너비입니다.

    **edge_color : 색 또는 색의 배열 (default=’k’)**
      간선의 색입니다. 하나의 색이거나 edgelist와 길이가 같은 색의 시퀀스일 수 있습니다. 색은 문자열이거나 0에서 1 사이의 float로 된 rgb(또는 rgba) 튜플일 수 있습니다. 숫자 값을 지정하면 edge_cmap 및 edge_vmin,edge_vmax 매개변수를 사용해 색으로 매핑됩니다.

    **edge_cmap : Matplotlib 컬러맵, optional**
      간선의 강도를 매핑할 컬러맵입니다.

    **edge_vmin,edge_vmax : floats, optional**
      간선 컬러맵 스케일링의 최솟값과 최댓값입니다.

    **style : string (default=solid line)**
      간선의 선 스타일입니다. 예: ‘-’, ‘–’, ‘-.’, ‘:’ 또는 ‘solid’나 ‘dashed’ 같은 단어. ([`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)의 `linestyle`을 참고하세요)

    **labels : dictionary (default=None)**
      노드를 키로 하는 텍스트 레이블 딕셔너리로 나타낸 노드 레이블입니다.

    **font_size : int (default=12 for nodes, 10 for edges)**
      텍스트 레이블의 글꼴 크기입니다.

    **font_color : 색 (default=’k’, 검은색)**
      글꼴 색 문자열입니다. 색은 문자열이거나 0-1 범위 실수로 된 rgb(또는 rgba) 튜플일 수 있습니다.

    **font_weight : string (default=’normal’)**
      글꼴 굵기입니다.

    **font_family : string (default=’sans-serif’)**
      글꼴 패밀리입니다.

    **label : string, optional**
      그래프 범례에 사용할 레이블입니다.

    **hide_ticks : bool, optional**
      축의 눈금을 숨깁니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")(기본값)이면 축에서 눈금과 눈금 레이블을 제거합니다. 눈금과 눈금 레이블을 pyplot 기본값으로 설정하려면 `hide_ticks=False`를 사용하세요.

    **kwds : 선택적 키워드**
      선택적 키워드에 대한 설명은 networkx.draw_networkx_nodes(), networkx.draw_networkx_edges(), networkx.draw_networkx_labels()를 참고하세요.

  더 보기

  **[`draw`](networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")**

  **[`draw_networkx_nodes`](networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")**

  **[`draw_networkx_edges`](networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")**

  **[`draw_networkx_labels`](networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")**

  **[`draw_networkx_edge_labels`](networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")**

  참고 사항

  유향 그래프의 경우 화살표는 머리 쪽 끝에 그려집니다. 키워드 arrows=False로 화살표를 끌 수 있습니다.

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> nx.draw(G)
  >>> nx.draw(G, pos=nx.spring_layout(G))  # use spring layout
  ```

  ```python
  >>> import matplotlib.pyplot as plt
  >>> limits = plt.axis("off")  # turn off axis
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.
