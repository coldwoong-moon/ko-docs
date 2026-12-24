<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_networkx_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# to_networkx_graph

**to_networkx_graph(*data*, *create_using=None*, *multigraph_input=False*)**
  알려진 자료 구조에서 NetworkX 그래프를 만듭니다.

  이 함수는 클래스 생성자에서 자동으로 호출되게 하는 방법을 권장합니다.

  ```python
  >>> d = {0: {1: {"weight": 1}}}  # dict-of-dicts single edge (0,1)
  >>> G = nx.Graph(d)
  ```

  다음의 동등한 호출 대신 위 방법을 사용합니다.

  ```python
  >>> G = nx.from_dict_of_dicts(d)
  ```

  **매개변수:**
    **data : 변환할 객체입니다.**
      **현재 알려진 유형은 다음과 같습니다.**
        모든 NetworkX 그래프 딕셔너리의 딕셔너리 리스트의 딕셔너리 간선의 컨테이너(예: 집합, 리스트, 튜플) 간선을 생성하는 이터레이터(예: itertools.chain) 간선의 제너레이터 Pandas DataFrame(간선마다 한 행) 2D numpy 배열 scipy 희소 배열 pygraphviz agraph

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

    **multigraph_input : bool (default False)**
      True이고 data가 dict_of_dicts이면 dict_of_dict_of_lists라고 가정하고 다중 그래프를 만들려고 시도합니다. data와 create_using이 모두 다중 그래프이면 다중 그래프에서 다중 그래프를 만듭니다.
