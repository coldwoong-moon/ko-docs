<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_networkx_edge_labels.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw_networkx_edge_labels

**draw_networkx_edge_labels(*G*, *pos*, *edge_labels=None*, *label_pos=0.5*, *font_size=10*, *font_color='k'*, *font_family='sans-serif'*, *font_weight='normal'*, *alpha=None*, *bbox=None*, *horizontalalignment='center'*, *verticalalignment='center'*, *ax=None*, *rotate=True*, *clip_on=True*, *node_size=300*, *nodelist=None*, *connectionstyle='arc3'*, *hide_ticks=True*)**
  간선 레이블을 그립니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : 딕셔너리**
      노드를 키로, 위치를 값으로 하는 딕셔너리입니다. 위치는 길이가 2인 시퀀스여야 합니다.

    **edge_labels : dictionary (default=None)**
      간선의 2-튜플을 키로 하는 레이블 딕셔너리로 나타낸 간선 레이블입니다. 딕셔너리에 있는 키의 레이블만 그려집니다.

    **label_pos : float (default=0.5)**
      간선을 따라 간선 레이블을 놓을 위치입니다(0=머리, 0.5=가운데, 1=꼬리).

    **font_size : int (default=10)**
      텍스트 레이블의 글꼴 크기입니다.

    **font_color : 색 (default=’k’, 검은색)**
      글꼴 색 문자열입니다. 색은 문자열이거나 0-1 범위 실수로 된 rgb(또는 rgba) 튜플일 수 있습니다.

    **font_weight : string (default=’normal’)**
      글꼴 굵기입니다.

    **font_family : string (default=’sans-serif’)**
      글꼴 패밀리입니다.

    **alpha : float or None (default=None)**
      텍스트의 투명도입니다.

    **bbox : Matplotlib bbox, optional**
      간선 레이블의 텍스트 상자 속성(예: 모양, 색 등)을 지정합니다. 기본값은 {boxstyle=’round’, ec=(1.0, 1.0, 1.0), fc=(1.0, 1.0, 1.0)}입니다.

    **horizontalalignment : string (default=’center’)**
      가로 맞춤입니다. {‘center’, ‘right’, ‘left’}

    **verticalalignment : string (default=’center’)**
      세로 맞춤입니다. {‘center’, ‘top’, ‘bottom’, ‘baseline’, ‘center_baseline’}

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib axes에 그래프를 그립니다.

    **rotate : bool (default=True)**
      간선 레이블을 간선과 평행하게 놓이도록 회전합니다.

    **clip_on : bool (default=True)**
      축 경계에서 간선 레이블을 잘라 내는 기능을 켭니다.

    **node_size : scalar or array (default=300)**
      노드의 크기입니다. 배열이면 길이가 nodelist와 같아야 합니다.

    **nodelist : list, optional (default=G.nodes())**
      `node_size` 배열(배열인 경우)에 대응하는 노드 순서를 제공합니다.

    **connectionstyle : string or iterable of strings (default=”arc3”)**
      둥근 반지름이 rad인 곡선 호를 만들려면 connectionstyle 매개변수를 전달합니다. 예를 들면 connectionstyle=’arc3,rad=0.2’입니다. 자세한 내용은 `matplotlib.patches.ConnectionStyle`과 [`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)를 참고하세요. 이터러블이면 인덱스는 MultiGraph의 i번째 간선 키를 나타냅니다.

    **hide_ticks : bool, optional**
      축의 눈금을 숨깁니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")(기본값)이면 축에서 눈금과 눈금 레이블을 제거합니다. 눈금과 눈금 레이블을 pyplot 기본값으로 설정하려면 `hide_ticks=False`를 사용하세요.

  **반환값:**
    **dict**
      간선을 키로 하는 레이블의 [`dict`](../../../python/builtins/stdtypes.md#dict "(in Python v3.15)")입니다.

  더 보기

  **[`draw`](networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")**

  **[`draw_networkx`](networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")**

  **[`draw_networkx_nodes`](networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")**

  **[`draw_networkx_edges`](networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")**

  **[`draw_networkx_labels`](networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")**

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> edge_labels = nx.draw_networkx_edge_labels(G, pos=nx.spring_layout(G))
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.
