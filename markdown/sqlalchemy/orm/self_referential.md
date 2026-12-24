<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/self_referential.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 인접 목록 관계

**인접 목록(adjacency list)** 패턴은 테이블이 자기 자신에 대한 외래 키 참조를 포함하는, 다시 말해 **자기 참조 관계**인 흔한 관계형 패턴입니다. 이는 평면 테이블에서 계층적 데이터를 나타내는 가장 일반적인 방법입니다. 다른 방법으로는 “수정된 전위 순회(modified preorder)”라고도 하는 **중첩 집합(nested sets)**과 **구체화된 경로(materialized path)**가 있습니다. SQL 쿼리 안에서의 유창함으로 평가할 때 수정된 전위 순회가 매력적이기는 하지만, 동시성, 낮은 복잡도, 그리고 하위 트리를 애플리케이션 공간에 완전히 로드할 수 있는 애플리케이션에 비해 수정된 전위 순회의 이점이 거의 없다는 이유로, 대다수의 계층적 저장 요구에는 인접 목록 모델이 아마 가장 적합한 패턴일 것입니다.

더 보기

이 섹션에서는 단일 테이블 버전의 자기 참조 관계를 자세히 설명합니다. 두 번째 테이블을 연관 테이블로 사용하는 자기 참조 관계는 [자기 참조 다대다 관계](join_conditions.md#self-referential-many-to-many) 섹션을 참고하세요.

이 예에서는 트리 구조를 나타내는 `Node`라는 단일 매핑된 클래스를 사용합니다:

```python
class Node(Base):
    __tablename__ = "node"
    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer, ForeignKey("node.id"))
    data = mapped_column(String(50))
    children = relationship("Node")
```

이 구조를 사용하면 다음과 같은 그래프는:

```text
root --+---> child1
       +---> child2 --+--> subchild1
       |              +--> subchild2
       +---> child3
```

다음과 같은 데이터로 나타낼 수 있습니다.

```text
id       parent_id     data
---      -------       ----
1        NULL          root
2        1             child1
3        1             child2
4        3             subchild1
5        3             subchild2
6        1             child3
```

여기서 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성은 “일반적인” 일대다 관계와 같은 방식으로 동작합니다. 다만 “방향”, 즉 관계가 일대다인지 다대일인지는 기본적으로 일대다로 가정됩니다. 관계를 다대일로 설정하려면 [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")라는 추가 지시어를 더합니다. 이는 “원격”으로 간주해야 하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 컬렉션입니다:

```python
class Node(Base):
    __tablename__ = "node"
    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer, ForeignKey("node.id"))
    data = mapped_column(String(50))
    parent = relationship("Node", remote_side=[id])
```

위에서 `id` 열은 `parent` [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")로 적용됩니다. 따라서 `parent_id`가 “로컬” 쪽으로 설정되고 관계는 다대일로 동작합니다.

언제나처럼 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")로 연결된 두 개의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하여 두 방향을 양방향 관계로 결합할 수 있습니다:

```python
class Node(Base):
    __tablename__ = "node"
    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer, ForeignKey("node.id"))
    data = mapped_column(String(50))
    children = relationship("Node", back_populates="parent")
    parent = relationship("Node", back_populates="children", remote_side=[id])
```

더 보기

[인접 목록](examples.md#examples-adjacencylist) - SQLAlchemy 2.0에 맞게 업데이트된 동작하는 예제

## 복합 인접 목록

인접 목록 관계의 하위 범주로, 특정 열이 조인 조건의 “로컬” 쪽과 “원격” 쪽 모두에 있는 드문 경우가 있습니다. 아래의 `Folder` 클래스가 그 예입니다. 복합 기본 키를 사용하며, `account_id` 열은 부모와 같은 계정 안에 있는 하위 폴더를 나타내기 위해 자기 자신을 참조하고, `folder_id`는 그 계정 안의 특정 폴더를 참조합니다:

```python
class Folder(Base):
    __tablename__ = "folder"
    __table_args__ = (
        ForeignKeyConstraint(
            ["account_id", "parent_id"], ["folder.account_id", "folder.folder_id"]
        ),
    )

    account_id = mapped_column(Integer, primary_key=True)
    folder_id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer)
    name = mapped_column(String)

    parent_folder = relationship(
        "Folder", back_populates="child_folders", remote_side=[account_id, folder_id]
    )

    child_folders = relationship("Folder", back_populates="parent_folder")
```

위에서는 `account_id`를 [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship") 리스트에 전달합니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 여기서 `account_id` 열이 양쪽에 있음을 인식하고, “원격” 쪽에만 있는 것으로 인식하는 `folder_id` 열과 함께 “원격” 열을 맞춥니다.

## 자기 참조 쿼리 전략

자기 참조 구조의 쿼리는 다른 쿼리와 똑같이 동작합니다:

```python
# get all nodes named 'child2'
session.scalars(select(Node).where(Node.data == "child2"))
```

그러나 트리의 한 수준에서 다음 수준으로 외래 키를 따라 조인하려고 할 때는 각별한 주의가 필요합니다. SQL에서 테이블을 자기 자신에 조인하려면 모호하지 않게 참조할 수 있도록 표현식의 적어도 한쪽에 “별칭”을 지정해야 합니다.

ORM 튜토리얼의 [ORM 별칭 선택하기](queryguide/select.md#orm-queryguide-orm-aliases)에서 보았듯이, ORM 엔티티의 “별칭”을 제공하는 데는 보통 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 사용합니다. 이 기법으로 `Node`를 자기 자신에 조인하면 다음과 같습니다.

```python+sql
from sqlalchemy.orm import aliased

nodealias = aliased(Node)
session.scalars(
    select(Node)
    .where(Node.data == "subchild1")
    .join(Node.parent.of_type(nodealias))
    .where(nodealias.data == "child2")
).all()
SELECT node.id AS node_id,
        node.parent_id AS node_parent_id,
        node.data AS node_data
FROM node JOIN node AS node_1
    ON node.parent_id = node_1.id
WHERE node.data = ?
    AND node_1.data = ?
['subchild1', 'child2']
```

## 자기 참조 즉시 로딩 구성하기

관계의 즉시 로딩은 일반적인 쿼리 작업 중에 부모 테이블에서 자식 테이블로의 조인이나 외부 조인을 사용하여 이루어지며, 부모와 직속 자식 컬렉션 또는 참조를 단일 SQL 문으로 채우거나, 모든 직속 자식 컬렉션을 두 번째 문으로 채울 수 있습니다. SQLAlchemy의 조인 즉시 로딩과 서브쿼리 즉시 로딩은 관련 항목에 조인할 때 모든 경우에 별칭이 지정된 테이블을 사용하므로 자기 참조 조인과 호환됩니다. 그러나 자기 참조 관계에 즉시 로딩을 사용하려면 몇 단계 깊이까지 조인 및/또는 쿼리해야 하는지 SQLAlchemy에 알려야 합니다. 그러지 않으면 즉시 로드가 전혀 일어나지 않습니다. 이 깊이 설정은 `relationships.join_depth`로 구성합니다.

```python+sql
class Node(Base):
    __tablename__ = "node"
    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer, ForeignKey("node.id"))
    data = mapped_column(String(50))
    children = relationship("Node", lazy="joined", join_depth=2)

session.scalars(select(Node)).all()
SELECT node_1.id AS node_1_id,
        node_1.parent_id AS node_1_parent_id,
        node_1.data AS node_1_data,
        node_2.id AS node_2_id,
        node_2.parent_id AS node_2_parent_id,
        node_2.data AS node_2_data,
        node.id AS node_id,
        node.parent_id AS node_parent_id,
        node.data AS node_data
FROM node
    LEFT OUTER JOIN node AS node_2
        ON node.id = node_2.parent_id
    LEFT OUTER JOIN node AS node_1
        ON node_2.id = node_1.parent_id
[]
```
