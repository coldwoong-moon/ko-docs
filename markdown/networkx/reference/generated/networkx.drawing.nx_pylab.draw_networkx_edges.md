<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_networkx_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw_networkx_edges

**draw_networkx_edges(*G*, *pos*, *edgelist=None*, *width=1.0*, *edge_color='k'*, *style='solid'*, *alpha=None*, *arrowstyle=None*, *arrowsize=10*, *edge_cmap=None*, *edge_vmin=None*, *edge_vmax=None*, *ax=None*, *arrows=None*, *label=None*, *node_size=300*, *nodelist=None*, *node_shape='o'*, *connectionstyle='arc3'*, *min_source_margin=0*, *min_target_margin=0*, *hide_ticks=True*)**
  그래프 G의 간선을 그립니다.

  그래프 G의 간선만 그립니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : 딕셔너리**
      노드를 키로, 위치를 값으로 하는 딕셔너리입니다. 위치는 길이가 2인 시퀀스여야 합니다.

    **edgelist : 간선 튜플의 컬렉션 (default=G.edges())**
      지정한 간선만 그립니다.

    **width : float or array of floats (default=1.0)**
      간선의 선 너비입니다.

    **edge_color : 색 또는 색의 배열 (default=’k’)**
      간선의 색입니다. 하나의 색이거나 edgelist와 길이가 같은 색의 시퀀스일 수 있습니다. 색은 문자열이거나 0에서 1 사이의 float로 된 rgb(또는 rgba) 튜플일 수 있습니다. 숫자 값을 지정하면 edge_cmap 및 edge_vmin,edge_vmax 매개변수를 사용해 색으로 매핑됩니다.

    **style : string or array of strings (default=’solid’)**
      간선의 선 스타일입니다. 예: ‘-’, ‘–’, ‘-.’, ‘:’ 또는 ‘solid’나 ‘dashed’ 같은 단어. 하나의 스타일이거나 간선 목록과 길이가 같은 스타일의 시퀀스일 수 있습니다. 주어진 스타일이 간선보다 적으면 스타일을 순환해서 사용합니다. 주어진 스타일이 간선보다 많으면 스타일을 차례대로 사용하며 다 쓰지는 않습니다. 문자열 대신 `(offset, onoffseq)` 튜플을 스타일로 사용할 수도 있습니다. ([`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)의 `linestyle`을 참고하세요)

    **alpha : float or array of floats (default=None)**
      간선의 투명도입니다. 하나의 알파 값일 수 있으며, 이 경우 지정한 모든 간선에 적용됩니다. 배열이면 alpha의 요소가 색에 순서대로 적용됩니다(필요하면 alpha를 여러 번 순환합니다).

    **edge_cmap : Matplotlib 컬러맵, optional**
      간선의 강도를 매핑할 컬러맵입니다.

    **edge_vmin,edge_vmax : floats, optional**
      간선 컬러맵 스케일링의 최솟값과 최댓값입니다.

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib axes에 그래프를 그립니다.

    **arrows : bool or None, optional (default=None)**
      [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 유향 그래프는 [`FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)로 화살촉을 그리고, 무향 그래프는 속도를 위해 `LineCollection`으로 간선을 그립니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")이면 FancyArrowPatch로 화살촉을 그립니다(구부릴 수 있고 모양이 다양함). [`False`](../../../python/builtins/constants.md#False "(in Python v3.15)")이면 LineCollection으로 간선을 그립니다(직선이고 빠름).

      참고: 화살촉의 색은 간선과 같습니다.

    **arrowstyle : str 또는 str의 리스트 (default=’-|>’, 유향 그래프의 경우) : str or list of strs (default=’-|>’ for directed graphs)**
      유향 그래프이고 `arrows==True`이면 기본값은 ‘-|>’입니다. 무향 그래프의 경우 기본값은 ‘-‘입니다.

      더 많은 옵션은 `matplotlib.patches.ArrowStyle`을 참고하세요.

    **arrowsize : int or list of ints(default=10)**
      유향 그래프의 경우 화살촉의 길이와 너비 크기를 선택합니다. 자세한 내용은 [`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)의 `mutation_scale` 속성을 참고하세요.

    **connectionstyle : string or iterable of strings (default=”arc3”)**
      둥근 반지름이 rad인 곡선 호를 만들려면 connectionstyle 매개변수를 전달합니다. 예를 들면 connectionstyle=’arc3,rad=0.2’입니다. 자세한 내용은 `matplotlib.patches.ConnectionStyle`과 [`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)를 참고하세요. 이터러블이면 인덱스는 MultiGraph의 i번째 간선 키를 나타냅니다. 간선이 LineCollection으로 표현되면 아무 효과가 없습니다. 자세한 내용은 `arrows` 매개변수를 참고하세요.

    **node_size : scalar or array (default=300)**
      노드의 크기입니다. 이 함수가 노드를 그리지는 않지만, 노드 크기는 간선의 위치를 정하는 데 사용됩니다.

    **nodelist : list, optional (default=G.nodes())**
      `node_size` 배열(배열인 경우)에 대응하는 노드 순서를 제공합니다.

    **node_shape : string (default=’o’)**
      노드에 사용하는 마커로, 간선의 위치를 정하는 데 사용됩니다. `matplotlib.markers` 마커와 같은 방식으로 지정합니다. 예: ‘so^>v<dph8’ 중 하나.

    **label : None or string**
      범례에 사용할 레이블입니다.

    **min_source_margin : int or list of ints (default=0)**
      출발 노드에서 간선이 시작되는 곳의 최소 여백(간격)입니다.

    **min_target_margin : int or list of ints (default=0)**
      도착 노드에서 간선이 끝나는 곳의 최소 여백(간격)입니다.

    **hide_ticks : bool, optional**
      축의 눈금을 숨깁니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")(기본값)이면 축에서 눈금과 눈금 레이블을 제거합니다. 눈금과 눈금 레이블을 pyplot 기본값으로 설정하려면 `hide_ticks=False`를 사용하세요.

  **반환값:**
    **matplotlib.collections.LineCollection 또는 matplotlib.patches.FancyArrowPatch의 리스트**
      `arrows=True`이면 FancyArrowPatch의 리스트를 반환합니다. `arrows=False`이면 LineCollection을 반환합니다. `arrows=None`(기본값)이면 `G`가 무향일 때는 LineCollection을, 그 외에는 FancyArrowPatch의 리스트를 반환합니다.

  더 보기

  **[`draw`](networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")**

  **[`draw_networkx`](networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")**

  **[`draw_networkx_nodes`](networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")**

  **[`draw_networkx_labels`](networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")**

  **[`draw_networkx_edge_labels`](networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")**

  참고 사항

  유향 그래프의 경우 화살표는 머리 쪽 끝에 그려집니다. 키워드 arrows=False를 사용하거나 끝에 화살표가 없는 arrowstyle을 전달하면 화살표를 끌 수 있습니다.

  `node_size`를 키워드 인수로 꼭 포함하세요. 화살표는 노드의 크기를 고려해 그려집니다.

  자기 루프는 `arrows`의 값이나 `G`의 방향 여부와 관계없이 항상 [`FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)로 그려집니다. `arrows=False`이거나, `arrows=None`이고 `G`가 무향이면 자기 루프에 해당하는 FancyArrowPatch는 명시적으로 반환되지 않습니다. 대신 `Axes.patches` 속성으로 접근해야 합니다(예제 참고).

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> edges = nx.draw_networkx_edges(G, pos=nx.spring_layout(G))
  ```

  ```python
  >>> G = nx.DiGraph()
  >>> G.add_edges_from([(1, 2), (1, 3), (2, 3)])
  >>> arcs = nx.draw_networkx_edges(G, pos=nx.spring_layout(G))
  >>> alphas = [0.3, 0.4, 0.5]
  >>> for i, arc in enumerate(arcs):  # change alpha values of arcs
  ...     arc.set_alpha(alphas[i])
  ```

  자기 루프에 해당하는 FancyArrowPatch가 항상 반환되는 것은 아니지만, `matplotlib.Axes` 객체의 `patches` 속성으로 언제든 접근할 수 있습니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> fig, ax = plt.subplots()
  >>> G = nx.Graph([(0, 1), (0, 0)])  # Self-loop at node 0
  >>> edge_collection = nx.draw_networkx_edges(G, pos=nx.circular_layout(G), ax=ax)
  >>> self_loop_fap = ax.patches[0]
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.
