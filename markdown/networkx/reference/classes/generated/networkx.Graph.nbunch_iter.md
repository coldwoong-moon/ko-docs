<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.nbunch_iter.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.nbunch_iter

**Graph.nbunch_iter(*nbunch=None*)**
  nbunch에 있는 노드 중 그래프에도 있는 노드에 대한 이터레이터를 반환합니다.

  이터러블 nbunch의 노드가 그래프에 속하는지 확인하며, 속하지 않는 노드는 조용히 무시합니다.

  **매개변수:**
    **nbunch : 단일 노드, 컨테이너 또는 모든 노드(default= 모든 노드)**
      뷰는 이 노드에 접속한 간선만 보고합니다.

  **반환값:**
    **niter : iterator**
      nbunch의 노드 중 그래프에도 있는 노드에 대한 이터레이터입니다. nbunch가 None이면 그래프의 모든 노드를 반복합니다.

  **예외:**
    **NetworkXError**
      nbunch가 노드 또는 노드의 시퀀스가 아닌 경우. nbunch의 노드가 해시 가능하지 않은 경우.

  더 보기

  **[`Graph.__iter__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.__iter__.html)**

  참고 사항

  nbunch가 이터레이터이면 반환된 이터레이터는 nbunch에서 직접 값을 생성하며, nbunch가 소진되면 함께 소진됩니다.

  nbunch가 단일 노드인지 검사하려면 이 루틴으로 처리한 뒤에도 “if nbunch in self:”를 사용할 수 있습니다.

  nbunch가 노드도, (비어 있을 수 있는) 시퀀스/이터레이터도, None도 아니면 [`NetworkXError`](../../exceptions.md#networkx.NetworkXError "networkx.NetworkXError")가 발생합니다. 또한 nbunch에 해시 가능하지 않은 객체가 있으면 [`NetworkXError`](../../exceptions.md#networkx.NetworkXError "networkx.NetworkXError")가 발생합니다.
