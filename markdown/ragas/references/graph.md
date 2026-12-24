<!-- 원문: https://docs.ragas.io/en/stable/references/graph/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 그래프


<a id="ragas.testset.graph"></a>

## `NodeType` {#ragas.testset.graph.NodeType}

기반 클래스: `str`, `Enum`

지식 그래프의 노드 유형 열거형입니다.

현재 지원하는 노드 유형은 UNKNOWN, DOCUMENT, CHUNK입니다

## `Node` {#ragas.testset.graph.Node}

기반 클래스: `BaseModel`

지식 그래프의 노드를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `id` | `uuid.UUID` | 노드의 고유 식별자입니다. |
| `properties` | `dict` | 노드에 연결된 프로퍼티의 딕셔너리입니다. |
| `type` | `NodeType` | 노드의 유형입니다. |

### `add_property` {#ragas.testset.graph.Node.add_property}

```python
add_property(key: str, value: t.Any)
```

노드에 프로퍼티를 추가합니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 프로퍼티가 이미 있는 경우입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L60-L71)의 소스 코드

### `get_property` {#ragas.testset.graph.Node.get_property}

```python
get_property(key: str) -> t.Optional[t.Any]
```

키로 프로퍼티 값을 가져옵니다.

!!! note "참고"
    키는 대소문자를 구분하지 않습니다.

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L73-L81)의 소스 코드

## `Relationship` {#ragas.testset.graph.Relationship}

기반 클래스: `BaseModel`

지식 그래프에서 두 노드 사이의 관계를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `id` | `(uuid.UUID, optional)` | 관계의 고유 식별자입니다. 기본값은 새 UUID입니다. |
| `type` | `str` | 관계의 유형입니다. |
| `source` | `Node` | 관계의 소스 노드입니다. |
| `target` | `Node` | 관계의 대상 노드입니다. |
| `bidirectional` | `(bool, optional)` | 관계가 양방향인지 여부입니다. 기본값은 False입니다. |
| `properties` | `(dict, optional)` | 관계에 연결된 프로퍼티의 딕셔너리입니다. 기본값은 빈 딕셔너리입니다. |

### `get_property` {#ragas.testset.graph.Relationship.get_property}

```python
get_property(key: str) -> t.Optional[t.Any]
```

키로 프로퍼티 값을 가져옵니다. 키는 대소문자를 구분하지 않습니다.

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L120-L124)의 소스 코드

## `KnowledgeGraph` {#ragas.testset.graph.KnowledgeGraph}

`dataclass`

```python
KnowledgeGraph(
    nodes: t.List[Node] = list(),
    relationships: t.List[Relationship] = list(),
)
```

노드와 관계를 담은 지식 그래프를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `nodes` | `List[Node]` | 지식 그래프에 있는 노드의 리스트입니다. |
| `relationships` | `List[Relationship]` | 지식 그래프에 있는 관계의 리스트입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py)의 소스 코드

### `add` {#ragas.testset.graph.KnowledgeGraph.add}

```python
add(item: t.Union[Node, Relationship])
```

지식 그래프에 노드나 관계를 추가합니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 항목의 유형이 Node나 Relationship이 아닌 경우입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L161-L175)의 소스 코드

### `save` {#ragas.testset.graph.KnowledgeGraph.save}

```python
save(path: t.Union[str, Path])
```

지식 그래프를 JSON 파일로 저장합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `path` | `Union[str, Path]` | JSON 파일을 저장할 경로입니다. | *필수* |

!!! note "참고"
    여러 플랫폼에서 유니코드 문자를 올바르게 처리할 수 있도록 파일은 UTF-8 인코딩으로 저장됩니다.

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L183-L204)의 소스 코드

### `load` {#ragas.testset.graph.KnowledgeGraph.load}

`classmethod`

```python
load(path: t.Union[str, Path]) -> KnowledgeGraph
```

경로에서 지식 그래프를 로드합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `path` | `Union[str, Path]` | 지식 그래프가 들어 있는 JSON 파일의 경로입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `KnowledgeGraph` | 로드된 지식 그래프입니다. |

!!! note "참고"
    여러 플랫폼에서 유니코드 문자를 올바르게 처리할 수 있도록 파일은 UTF-8 인코딩으로 읽습니다.

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L206-L249)의 소스 코드

### `get_node_by_id` {#ragas.testset.graph.KnowledgeGraph.get_node_by_id}

```python
get_node_by_id(node_id: t.Union[uuid.UUID, str]) -> t.Optional[Node]
```

ID로 노드를 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `node_id` | `uuid.UUID` | 가져올 노드의 ID입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Node or None` | 지정한 ID의 노드입니다. 찾지 못하면 None입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L257-L274)의 소스 코드

### `find_indirect_clusters` {#ragas.testset.graph.KnowledgeGraph.find_indirect_clusters}

```python
find_indirect_clusters(
    relationship_condition: t.Callable[[Relationship], bool] = lambda _: True,
    depth_limit: int = 3,
) -> t.List[t.Set[Node]]
```

관계 조건을 기반으로 지식 그래프에서 노드의 "간접 클러스터(indirect cluster)"를 찾습니다. 커뮤니티 탐지에 Leiden 알고리즘을 사용하며 각 클러스터 안의 고유한 경로를 식별합니다.

참고: 메서드 이름에 쓰인 "간접 클러스터"는 "직접 연결되어 있지는 않지만 다른 노드를 통해 공통된 관계를 공유하는 노드의 그룹"을 뜻합니다. 반면 Leiden 알고리즘은 노드의 연결을 기반으로 노드의 이웃을 정의하는 "클러스터링" 알고리즘입니다. "클러스터"에 대한 이 두 정의는 동등하지 **않습니다**.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `relationship_condition` | `Callable[[Relationship], bool]` | Relationship을 받아 불리언을 반환하는 함수입니다. 기본값은 lambda _: True입니다 | `lambda _: True` |
| `depth_limit` | `int` | 클러스터링에서 고려할 관계의 최대 깊이(간선의 수)입니다. 기본값은 3입니다. | `3` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[Set[Node]]` | 집합의 리스트입니다. 각 집합에는 클러스터를 이루는 노드가 들어 있습니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L276-L469)의 소스 코드

### `find_n_indirect_clusters` {#ragas.testset.graph.KnowledgeGraph.find_n_indirect_clusters}

```python
find_n_indirect_clusters(
    n: int,
    relationship_condition: t.Callable[[Relationship], bool] = lambda _: True,
    depth_limit: int = 3,
) -> t.List[t.Set[Node]]
```

관계 조건을 기반으로 지식 그래프에서 노드의 간접 클러스터 n개를 반환합니다. 조회에 인접 인덱스를 사용하고 경로 탐색을 n에 비례하도록 제한해 대규모 데이터셋에 최적화되어 있습니다.

클러스터는 그래프를 지나는 경로를 나타냅니다. 예를 들어 그래프에 A -> B -> C -> D가 있으면 {A, B, C, D}가 클러스터를 이룹니다. A -> B -> C -> E 경로도 있으면 별도의 클러스터를 이룹니다.

이 메서드는 최대 n개의 집합으로 이루어진 리스트를 반환합니다. 각 집합에는 시작 노드에서 리프 노드까지의 완전한 경로 또는 최대 depth_limit개 노드 길이의 경로 구간을 이루는 노드가 들어 있습니다. 그래프가 매우 희소하거나 서로 다른 클러스터 n개를 이룰 만큼 노드가 충분하지 않으면 결과에 포함된 클러스터가 n개보다 적을 수 있습니다.

결과의 다양성을 최대화하기 위해 다음과 같이 합니다.

1. 시작 노드를 무작위로 선택합니다
2. 각 시작 노드에서 나온 경로를 그룹으로 묶습니다
3. 고유한 클러스터 n개를 찾을 때까지 각 그룹에서 라운드 로빈 방식으로 클러스터를 선택합니다
4. 중복 클러스터를 제거합니다
5. 상위 집합 클러스터(예: {A,B,C,D})를 찾으면 중복을 피하기 위해 기존의 부분 집합 클러스터(예: {A,B,C})를 제거합니다

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `n` | `int` | 반환할 클러스터의 목표 개수입니다. 1 이상이어야 합니다. 그래프가 극도로 희소하지 않은 한 클러스터 n개를 반환합니다. | *필수* |
| `relationship_condition` | `Callable[[Relationship], bool]` | Relationship을 받아 불리언을 반환하는 함수입니다. 기본값은 lambda _: True입니다 | `lambda _: True` |
| `depth_limit` | `int` | 경로 탐색의 최대 깊이입니다. 기본값은 3입니다. 정의상 클러스터를 이루려면 2 이상이어야 합니다. | `3` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[Set[Node]]` | 집합의 리스트입니다. 각 집합에는 클러스터를 이루는 노드가 들어 있습니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | depth_limit < 2이거나 n < 1이거나 제공된 조건에 맞는 관계가 없는 경우입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L471-L645)의 소스 코드

### `remove_node` {#ragas.testset.graph.KnowledgeGraph.remove_node}

```python
remove_node(node: Node, inplace: bool = True) -> t.Optional[KnowledgeGraph]
```

지식 그래프에서 노드와 그 노드에 연결된 관계를 제거합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `node` | `Node` | 지식 그래프에서 제거할 노드입니다. | *필수* |
| `inplace` | `bool` | True이면 지식 그래프를 제자리에서 수정합니다. False이면 노드를 제거한 수정된 사본을 반환합니다. | `True` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `KnowledgeGraph or None` | `inplace`가 False이면 지식 그래프의 수정된 사본을 반환합니다. `inplace`가 True이면 None을 반환합니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 노드가 지식 그래프에 없는 경우입니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L647-L692)의 소스 코드

### `find_two_nodes_single_rel` {#ragas.testset.graph.KnowledgeGraph.find_two_nodes_single_rel}

```python
find_two_nodes_single_rel(
    relationship_condition: t.Callable[[Relationship], bool] = lambda _: True,
) -> t.List[t.Tuple[Node, Relationship, Node]]
```

관계 조건을 기반으로 지식 그래프에서 노드를 찾습니다. (NodeA, NodeB, Rel) 트리플을 다중 홉 노드로 간주합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `relationship_condition` | `Callable[[Relationship], bool]` | Relationship을 받아 불리언을 반환하는 함수입니다. 기본값은 lambda _: True입니다 | `lambda _: True` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[Set[Node, Relationship, Node]]` | 집합의 리스트입니다. 각 집합에는 다중 홉 노드를 이루는 노드 두 개와 관계 하나가 들어 있습니다. |

[`ragas/testset/graph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/graph.py#L694-L738)의 소스 코드

