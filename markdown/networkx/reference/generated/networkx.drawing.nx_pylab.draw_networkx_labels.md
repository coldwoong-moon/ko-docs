<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_networkx_labels.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# draw_networkx_labels

**draw_networkx_labels(*G*, *pos*, *labels=None*, *font_size=12*, *font_color='k'*, *font_family='sans-serif'*, *font_weight='normal'*, *alpha=None*, *bbox=None*, *horizontalalignment='center'*, *verticalalignment='center'*, *ax=None*, *clip_on=True*, *hide_ticks=True*)**
  그래프 G에 노드 레이블을 그립니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **pos : 딕셔너리**
      노드를 키로, 위치를 값으로 하는 딕셔너리입니다. 위치는 길이가 2인 시퀀스여야 합니다.

    **labels : dictionary (default={n: n for n in G})**
      노드를 키로 하는 텍스트 레이블 딕셔너리로 나타낸 노드 레이블입니다. labels의 노드 키는 `pos`에도 키로 있어야 합니다. 필요하면 `{n:lab for n,lab in labels.items() if n in pos}`를 사용하세요.

    **font_size : int 또는 노드를 int에 매핑하는 딕셔너리 (default=12)**
      텍스트 레이블의 글꼴 크기입니다.

    **font_color : 색 또는 노드를 색에 매핑하는 딕셔너리 (default=’k’, 검은색)**
      글꼴 색 문자열입니다. 색은 문자열이거나 0-1 범위 실수로 된 rgb(또는 rgba) 튜플일 수 있습니다.

    **font_weight : 문자열 또는 노드를 문자열에 매핑하는 딕셔너리 (default=’normal’)**
      글꼴 굵기입니다.

    **font_family : 문자열 또는 노드를 문자열에 매핑하는 딕셔너리 (default=’sans-serif’)**
      글꼴 패밀리입니다.

    **alpha : float 또는 None 또는 노드를 float에 매핑하는 딕셔너리 (default=None)**
      텍스트의 투명도입니다.

    **bbox : Matplotlib bbox, (기본값은 Matplotlib의 ax.text 기본값)**
      노드 레이블의 텍스트 상자 속성(예: 모양, 색 등)을 지정합니다.

    **horizontalalignment : string or array of strings (default=’center’)**
      가로 맞춤입니다. {‘center’, ‘right’, ‘left’}. 배열을 지정하면 길이가 `nodelist`와 같아야 합니다.

    **verticalalignment : string (default=’center’)**
      세로 맞춤입니다. {‘center’, ‘top’, ‘bottom’, ‘baseline’, ‘center_baseline’}. 배열을 지정하면 길이가 `nodelist`와 같아야 합니다.

    **ax : Matplotlib Axes 객체, optional**
      지정한 Matplotlib axes에 그래프를 그립니다.

    **clip_on : bool (default=True)**
      축 경계에서 노드 레이블을 잘라 내는 기능을 켭니다.

    **hide_ticks : bool, optional**
      축의 눈금을 숨깁니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")(기본값)이면 축에서 눈금과 눈금 레이블을 제거합니다. 눈금과 눈금 레이블을 pyplot 기본값으로 설정하려면 `hide_ticks=False`를 사용하세요.

  **반환값:**
    **dict**
      노드를 키로 하는 레이블의 [`dict`](../../../python/builtins/stdtypes.md#dict "(in Python v3.15)")입니다.

  더 보기

  **[`draw`](networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")**

  **[`draw_networkx`](networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")**

  **[`draw_networkx_nodes`](networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")**

  **[`draw_networkx_edges`](networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")**

  **[`draw_networkx_edge_labels`](networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")**

  예제

  ```python
  >>> G = nx.dodecahedral_graph()
  >>> labels = nx.draw_networkx_labels(G, pos=nx.spring_layout(G))
  ```

  <https://networkx.org/documentation/latest/auto_examples/index.html> 의 NetworkX 그리기 예제도 참고하세요.
