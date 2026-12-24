<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/basic_relationships.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 기본 관계 패턴

기본적인 관계형 패턴을 빠르게 살펴봅니다. 이 섹션에서는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 타입의 사용을 바탕으로 한 [선언적](declarative_styles.md#orm-explicit-declarative-base) 스타일 매핑으로 설명합니다.

다음 각 섹션의 설정은 다음과 같습니다:

```python
from __future__ import annotations
from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass
```

## 선언적 형식과 명령형 형식

SQLAlchemy가 발전하면서 서로 다른 ORM 구성 스타일이 등장했습니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")와 함께 애너테이션이 있는 [선언적](declarative_styles.md#orm-explicit-declarative-base) 매핑을 사용하는 이 섹션과 다른 섹션의 예제에서, 이에 대응하는 애너테이션 없는 형식은 원하는 클래스나 문자열 클래스 이름을 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 첫 번째 인수로 전달해야 합니다. 아래 예는 이 문서에서 사용하는 형식을 보여 줍니다. [**PEP 484**](https://peps.python.org/pep-0484/) 애너테이션을 사용하는 완전한 선언적 예제이며, [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에서 대상 클래스와 컬렉션 타입도 도출합니다. 이는 SQLAlchemy 선언적 매핑의 가장 현대적인 형식입니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(back_populates="parent")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
    parent: Mapped["Parent"] = relationship(back_populates="children")
```

이와 달리 애너테이션 **없이** 선언적 매핑을 사용하는 것은 더 “고전적인” 형식의 매핑이며, 아래 예와 같이 모든 매개변수를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 직접 전달해야 합니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id = mapped_column(Integer, primary_key=True)
    children = relationship("Child", back_populates="parent")

class Child(Base):
    __tablename__ = "child_table"

    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(ForeignKey("parent_table.id"))
    parent = relationship("Parent", back_populates="children")
```

마지막으로, 선언적 방식이 만들어지기 전 SQLAlchemy의 원래 매핑 형식인(그럼에도 목소리 큰 소수의 사용자가 여전히 선호하는) [명령형 매핑](mapping_styles.md#orm-imperative-mapping)을 사용하면 위의 구성은 다음과 같습니다:

```python
registry.map_imperatively(
    Parent,
    parent_table,
    properties={"children": relationship("Child", back_populates="parent")},
)

registry.map_imperatively(
    Child,
    child_table,
    properties={"parent": relationship("Parent", back_populates="children")},
)
```

또한 애너테이션이 없는 매핑의 기본 컬렉션 스타일은 `list`입니다. 애너테이션 없이 `set`이나 다른 컬렉션을 사용하려면 [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship") 매개변수로 나타내세요:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id = mapped_column(Integer, primary_key=True)
    children = relationship("Child", collection_class=set, ...)
```

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 컬렉션 구성에 관한 자세한 내용은 [컬렉션 접근 사용자 정의하기](collection_api.md#custom-collections)에 있습니다.

애너테이션 스타일과 애너테이션 없는 스타일 / 명령형 스타일의 추가적인 차이점은 필요에 따라 언급합니다.

## 일대다

일대다 관계는 부모를 참조하는 외래 키를 자식 테이블에 둡니다. 그런 다음 자식이 나타내는 항목의 컬렉션을 참조하도록 부모에 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 지정합니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship()

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
```

일대다에서 “반대”쪽이 다대일인 양방향 관계를 설정하려면, 추가 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 지정하고 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수로 둘을 연결합니다. 각 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 어트리뷰트 이름을 다른 쪽의 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 값으로 사용합니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(back_populates="parent")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
    parent: Mapped["Parent"] = relationship(back_populates="children")
```

`Child`는 다대일 의미를 갖는 `parent` 어트리뷰트를 얻습니다.

### 일대다에 집합, 리스트, 그 밖의 컬렉션 타입 사용하기

애너테이션이 있는 선언적 매핑을 사용하면, [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 사용되는 컬렉션 타입은 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 컨테이너 타입에 전달한 컬렉션 타입에서 도출됩니다. 앞 섹션의 예에서 `Parent.children` 컬렉션에 `list` 대신 `set`을 사용하려면 `Mapped[Set["Child"]]`를 사용하여 다음과 같이 작성할 수 있습니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[Set["Child"]] = relationship(back_populates="parent")
```

명령형 매핑을 포함하여 애너테이션이 없는 형식을 사용할 때는, 컬렉션으로 사용할 Python 클래스를 [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship") 매개변수로 전달할 수 있습니다.

더 보기

[컬렉션 접근 사용자 정의하기](collection_api.md#custom-collections) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 딕셔너리에 매핑하는 몇 가지 기법을 포함하여 컬렉션 구성에 관한 더 자세한 내용이 있습니다.

### 일대다의 삭제 동작 구성하기

소유자인 `Parent`가 삭제될 때 모든 `Child` 객체도 삭제되어야 하는 경우가 많습니다. 이 동작을 구성하려면 [delete](cascades.md#cascade-delete)에서 설명하는 `delete` 캐스케이드 옵션을 사용합니다. 추가 옵션으로, `Child` 객체가 부모와의 연관에서 해제될 때 그 자체가 삭제되게 할 수도 있습니다. 이 동작은 [delete-orphan](cascades.md#cascade-delete-orphan)에서 설명합니다.

더 보기

[delete](cascades.md#cascade-delete)

[ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes)

[delete-orphan](cascades.md#cascade-delete-orphan)

## 다대일

다대일은 자식을 참조하는 외래 키를 부모 테이블에 둡니다. 부모에 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 선언하면 스칼라를 담는 새 어트리뷰트가 만들어집니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("child_table.id"))
    child: Mapped["Child"] = relationship()

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
```

위의 예는 null을 허용하지 않는 동작을 가정하는 다대일 관계를 보여 줍니다. null을 허용하는 버전은 다음 섹션 [null을 허용하는 다대일](#relationship-patterns-nullable-m2o)에서 보여 줍니다.

양방향 동작은 두 번째 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 추가하고 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수를 양방향으로 적용하여 구현합니다. 각 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 어트리뷰트 이름을 다른 쪽의 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 값으로 사용합니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("child_table.id"))
    child: Mapped["Child"] = relationship(back_populates="parents")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parents: Mapped[List["Parent"]] = relationship(back_populates="child")
```

### null을 허용하는 다대일

앞의 예에서 `Parent.child` 관계의 타입은 `None`을 허용하지 않습니다. 이는 `Parent.child_id` 열 자체의 타입이 `Mapped[int]`로 지정되어 null을 허용하지 않기 때문입니다. `Parent.child`를 **null을 허용하는** 다대일로 만들려면 `Parent.child_id`와 `Parent.child`를 모두 `Optional[]`(또는 이와 동등한 것)로 설정할 수 있으며, 이 경우 구성은 다음과 같습니다:

```python
from typing import Optional

class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    child_id: Mapped[Optional[int]] = mapped_column(ForeignKey("child_table.id"))
    child: Mapped[Optional["Child"]] = relationship(back_populates="parents")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parents: Mapped[List["Parent"]] = relationship(back_populates="child")
```

위에서 `Parent.child_id` 열은 DDL에서 `NULL` 값을 허용하도록 생성됩니다. 명시적인 타입 선언과 함께 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 때, `child_id: Mapped[Optional[int]]`를 지정하는 것은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 [`Column.nullable`](../core/metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column")을 `True`로 설정하는 것과 동등하고, `child_id: Mapped[int]`는 `False`로 설정하는 것과 동등합니다. 이 동작에 관한 배경 설명은 [mapped_column()은 Mapped 애너테이션에서 데이터 타입과 null 허용 여부를 도출합니다](declarative_tables.md#orm-declarative-mapped-column-nullability)를 참고하세요.

팁

Python 3.10 이상을 사용한다면 `| None`으로 선택적 타입을 나타내는 [**PEP 604**](https://peps.python.org/pep-0604/) 구문이 더 편리합니다. 이를 따옴표로 감싼 문자열 타입이 필요 없도록 [**PEP 563**](https://peps.python.org/pep-0563/) 지연된 애너테이션 평가와 결합하면 다음과 같습니다:

```python
from __future__ import annotations

class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    child_id: Mapped[int | None] = mapped_column(ForeignKey("child_table.id"))
    child: Mapped[Child | None] = relationship(back_populates="parents")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parents: Mapped[List[Parent]] = relationship(back_populates="child")
```

## 일대일

일대일은 외래 키 관점에서 본질적으로 [일대다](#relationship-patterns-o2m) 관계이지만, 특정 부모 행을 참조하는 행이 언제든 하나뿐임을 나타냅니다.

[`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하는 애너테이션 매핑에서는, 관계 양쪽의 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에 컬렉션이 아닌 타입을 적용하여 “일대일” 관례를 구현합니다. 이는 어느 쪽에도 컬렉션을 사용하지 않아야 함을 ORM에 암시합니다. 예를 들면 다음과 같습니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    child: Mapped["Child"] = relationship(back_populates="parent")

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
    parent: Mapped["Parent"] = relationship(back_populates="child")
```

위에서 `Parent` 객체를 로드하면 `Parent.child` 어트리뷰트는 컬렉션이 아니라 단일 `Child` 객체를 참조합니다. `Parent.child`의 값을 새 `Child` 객체로 바꾸면 ORM의 작업 단위 과정은 이전 `Child` 행을 새 행으로 바꿉니다. 특정 [캐스케이드](cascades.md#unitofwork-cascades) 동작을 설정하지 않은 한, 기본적으로 이전 `child.parent_id` 열을 NULL로 설정합니다.

팁

앞에서 언급했듯이 ORM은 “일대일” 패턴을 관례로 간주합니다. 즉 `Parent` 객체의 `Parent.child` 어트리뷰트를 로드할 때 행을 하나만 돌려받을 것이라고 가정합니다. 둘 이상의 행이 반환되면 ORM은 경고를 내보냅니다.

그러나 위 관계의 `Child.parent` 쪽은 여전히 “다대일” 관계입니다. 그 자체로는 둘 이상의 `Child`가 할당되는 것을 감지하지 못하며, 이를 감지하려면 [`relationship.single_parent`](relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 매개변수를 설정해야 합니다. 이 설정은 유용할 수 있습니다:

```python
class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
    parent: Mapped["Parent"] = relationship(back_populates="child", single_parent=True)
```

이 매개변수를 설정하지 않으면, “일대다” 쪽(여기서는 관례에 따라 일대일)도 단일 `Parent`에 둘 이상의 `Child`가 연관되었는지 확실하게 감지하지 못합니다. 예를 들어 여러 `Child` 객체가 대기 중이고 데이터베이스에 영속화되지 않은 경우가 그렇습니다.

[`relationship.single_parent`](relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship")의 사용 여부와 관계없이, `Child.parent_id` 열이 고유해야 함을 나타내는 [고유 제약 조건](../core/constraints.md#schema-unique-constraint)을 데이터베이스 스키마에 포함하는 것이 좋습니다. 그러면 한 번에 하나의 `Child` 행만 특정 `Parent` 행을 참조할 수 있도록 데이터베이스 수준에서 보장됩니다(`__table_args__` 튜플 구문의 배경 설명은 [선언적 테이블 구성](declarative_tables.md#orm-declarative-table-configuration) 참고):

```python
from sqlalchemy import UniqueConstraint

class Child(Base):
    __tablename__ = "child_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent_table.id"))
    parent: Mapped["Parent"] = relationship(back_populates="child")

    __table_args__ = (UniqueConstraint("parent_id"),)
```

버전 2.0에 추가: [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 주어진 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에서 [`relationship.uselist`](relationship_api.md#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship") 매개변수의 실제 값을 도출할 수 있습니다.

### 애너테이션 없는 구성에서 uselist=False 설정하기

[`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션의 도움 없이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용할 때는, 보통 “다”에 해당하는 쪽에서 [`relationship.uselist`](relationship_api.md#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship") 매개변수를 `False`로 설정하여 일대일 패턴을 활성화할 수 있습니다. 아래는 애너테이션 없는 선언적 구성의 예입니다:

```python
class Parent(Base):
    __tablename__ = "parent_table"

    id = mapped_column(Integer, primary_key=True)
    child = relationship("Child", uselist=False, back_populates="parent")

class Child(Base):
    __tablename__ = "child_table"

    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(ForeignKey("parent_table.id"))
    parent = relationship("Parent", back_populates="child")
```

## 다대다

다대다는 두 클래스 사이에 연관 테이블을 추가합니다. 연관 테이블은 거의 항상 Core [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체 같은 다른 Core selectable로 주어지며, [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수로 나타냅니다. 보통 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 선언적 기반 클래스와 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 사용하므로, [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 지시어가 연결할 원격 테이블을 찾을 수 있습니다:

```python
from __future__ import annotations

from sqlalchemy import Column
from sqlalchemy import Table
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

# note for a Core table, we use the sqlalchemy.Column construct,
# not sqlalchemy.orm.mapped_column
association_table = Table(
    "association_table",
    Base.metadata,
    Column("left_id", ForeignKey("left_table.id")),
    Column("right_id", ForeignKey("right_table.id")),
)

class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List[Child]] = relationship(secondary=association_table)

class Child(Base):
    __tablename__ = "right_table"

    id: Mapped[int] = mapped_column(primary_key=True)
```

팁

위의 “연관 테이블”에는 관계 양쪽의 두 엔티티 테이블을 참조하는 외래 키 제약 조건이 설정되어 있습니다. `association.left_id`와 `association.right_id`의 데이터 타입은 보통 참조되는 테이블의 데이터 타입에서 추론되므로 생략할 수 있습니다. 또한 SQLAlchemy가 요구하는 것은 전혀 아니지만, 두 엔티티 테이블을 참조하는 열을 **고유 제약 조건**이나 더 흔하게는 **기본 키 제약 조건** 안에 설정하는 것이 **권장됩니다**. 그러면 애플리케이션 측의 문제와 관계없이 테이블에 중복된 행이 영속화되지 않습니다:

```python
association_table = Table(
    "association_table",
    Base.metadata,
    Column("left_id", ForeignKey("left_table.id"), primary_key=True),
    Column("right_id", ForeignKey("right_table.id"), primary_key=True),
)
```

### 양방향 다대다 설정하기

양방향 관계에서는 관계의 양쪽에 모두 컬렉션이 있습니다. [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용하여 지정하고, 각 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 공통 연관 테이블을 지정하세요:

```python
from __future__ import annotations

from sqlalchemy import Column
from sqlalchemy import Table
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

association_table = Table(
    "association_table",
    Base.metadata,
    Column("left_id", ForeignKey("left_table.id"), primary_key=True),
    Column("right_id", ForeignKey("right_table.id"), primary_key=True),
)

class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List[Child]] = relationship(
        secondary=association_table, back_populates="parents"
    )

class Child(Base):
    __tablename__ = "right_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    parents: Mapped[List[Parent]] = relationship(
        secondary=association_table, back_populates="children"
    )
```

### “secondary” 인수에 늦게 평가되는 형식 사용하기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수는 문자열 테이블 이름과 람다 콜러블이라는 두 가지 “늦게 평가되는” 형식도 받습니다. 배경 설명과 예제는 [다대다의 “secondary” 인수에 늦게 평가되는 형식 사용하기](#orm-declarative-relationship-secondary-eval) 섹션을 참고하세요.

### 다대다에 집합, 리스트, 그 밖의 컬렉션 타입 사용하기

다대다 관계의 컬렉션 구성은 [일대다에 집합, 리스트, 그 밖의 컬렉션 타입 사용하기](#relationship-patterns-o2m-collection)에서 설명한 [일대다](#relationship-patterns-o2m)의 구성과 똑같습니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하는 애너테이션 매핑에서는 `set`처럼 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 제네릭 클래스 안에 사용한 컬렉션 타입으로 컬렉션을 나타낼 수 있습니다:

```python
class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[Set["Child"]] = relationship(secondary=association_table)
```

명령형 매핑을 포함하여 애너테이션이 없는 형식을 사용할 때는, 일대다와 마찬가지로 컬렉션으로 사용할 Python 클래스를 [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship") 매개변수로 전달할 수 있습니다.

더 보기

[컬렉션 접근 사용자 정의하기](collection_api.md#custom-collections) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 딕셔너리에 매핑하는 몇 가지 기법을 포함하여 컬렉션 구성에 관한 더 자세한 내용이 있습니다.

### 다대다 테이블에서 행 삭제하기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수에만 있는 고유한 동작은, 여기에 지정한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 컬렉션에 객체가 추가되거나 제거될 때 자동으로 INSERT 및 DELETE 문의 대상이 된다는 것입니다. **이 테이블에서 직접 삭제할 필요가 없습니다**. 컬렉션에서 레코드를 제거하면 플러시할 때 행이 삭제되는 효과가 있습니다:

```python
# row will be deleted from the "secondary" table
# automatically
myparent.children.remove(somechild)
```

자주 나오는 질문은 자식 객체를 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")에 직접 전달할 때 “secondary” 테이블의 행을 어떻게 삭제할 수 있는가입니다:

```python
session.delete(somechild)
```

여기에는 몇 가지 가능성이 있습니다.

- `Parent`에서 `Child`로 가는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 있지만 특정 `Child`를 각 `Parent`에 연결하는 역방향 관계가 **없으면**, SQLAlchemy는 이 특정 `Child` 객체를 삭제할 때 이를 `Parent`에 연결하는 “secondary” 테이블을 관리해야 한다는 것을 전혀 알지 못합니다. “secondary” 테이블에서는 삭제가 일어나지 않습니다.
- 특정 `Child`를 각 `Parent`에 연결하는 관계(`Child.parents`라고 하겠습니다)가 있으면, SQLAlchemy는 기본적으로 `Child.parents` 컬렉션을 로드하여 모든 `Parent` 객체를 찾고, 이 연결을 설정하는 각 행을 “secondary” 테이블에서 제거합니다. 이 관계가 양방향일 필요는 없습니다. SQLAlchemy는 단지 삭제되는 `Child` 객체와 연관된 모든 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 살펴볼 뿐입니다.
- 여기서 성능이 더 좋은 방법은 데이터베이스가 사용하는 외래 키에 ON DELETE CASCADE 지시어를 사용하는 것입니다. 데이터베이스가 이 기능을 지원한다면, “child”의 참조되는 행이 삭제될 때 데이터베이스 자체가 “secondary” 테이블의 행을 자동으로 삭제하게 할 수 있습니다. 이 경우 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 지시어를 사용하여 SQLAlchemy가 `Child.parents` 컬렉션을 적극적으로 로드하지 않도록 지시할 수 있습니다. 자세한 내용은 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes)를 참고하세요.

다시 말하지만 이러한 동작은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 사용하는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 옵션에*만* 해당합니다. 명시적으로 매핑되어 있고 관련 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 옵션에 *없는* 연관 테이블을 다룬다면, 대신 캐스케이드 규칙을 사용하여 관련 엔티티가 삭제될 때 엔티티를 자동으로 삭제할 수 있습니다. 이 기능에 관한 정보는 [캐스케이드](cascades.md#unitofwork-cascades)를 참고하세요.

더 보기

[다대다 관계에 삭제 캐스케이드 사용하기](cascades.md#cascade-delete-many-to-many)

[다대다 관계에 외래 키 ON DELETE 사용하기](cascades.md#passive-deletes-many-to-many)

## 연관 객체

연관 객체 패턴은 다대다의 변형입니다. 부모 및 자식(또는 왼쪽 및 오른쪽) 테이블에 대한 외래 키 외에 연관 테이블에 추가 열이 있어, 이 열을 자체 ORM 매핑된 클래스에 매핑하는 것이 가장 이상적일 때 사용합니다. 이 매핑된 클래스는 다대다 패턴을 사용할 때라면 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")로 지정했을 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑됩니다.

연관 객체 패턴에서는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 사용하지 않습니다. 대신 클래스를 연관 테이블에 직접 매핑합니다. 그런 다음 두 개의 개별 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소로 먼저 부모 쪽을 매핑된 연관 클래스에 일대다로 연결하고, 매핑된 연관 클래스를 자식 쪽에 다대일로 연결하여, 부모에서 연관으로, 다시 자식으로 가는 단방향 연관 객체 관계를 구성합니다. 양방향 관계에서는 네 개의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하여 매핑된 연관 클래스를 부모와 자식 모두에 양방향으로 연결합니다.

아래 예는 `association`이라는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑되는 새 클래스 `Association`을 보여 줍니다. 이제 이 테이블에는 `Parent`와 `Child` 사이의 각 연관과 함께 저장되는 문자열 값인 `extra_data`라는 추가 열이 있습니다. 테이블을 명시적인 클래스에 매핑하면, `Parent`에서 `Child`로의 기본적인 접근은 `Association`을 명시적으로 사용합니다:

```python
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Association(Base):
    __tablename__ = "association_table"
    left_id: Mapped[int] = mapped_column(ForeignKey("left_table.id"), primary_key=True)
    right_id: Mapped[int] = mapped_column(
        ForeignKey("right_table.id"), primary_key=True
    )
    extra_data: Mapped[Optional[str]]
    child: Mapped["Child"] = relationship()

class Parent(Base):
    __tablename__ = "left_table"
    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Association"]] = relationship()

class Child(Base):
    __tablename__ = "right_table"
    id: Mapped[int] = mapped_column(primary_key=True)
```

양방향 버전을 보여 주기 위해 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 두 개 더 추가하고, [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")로 기존 것과 연결합니다:

```python
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Association(Base):
    __tablename__ = "association_table"
    left_id: Mapped[int] = mapped_column(ForeignKey("left_table.id"), primary_key=True)
    right_id: Mapped[int] = mapped_column(
        ForeignKey("right_table.id"), primary_key=True
    )
    extra_data: Mapped[Optional[str]]
    child: Mapped["Child"] = relationship(back_populates="parents")
    parent: Mapped["Parent"] = relationship(back_populates="children")

class Parent(Base):
    __tablename__ = "left_table"
    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Association"]] = relationship(back_populates="parent")

class Child(Base):
    __tablename__ = "right_table"
    id: Mapped[int] = mapped_column(primary_key=True)
    parents: Mapped[List["Association"]] = relationship(back_populates="child")
```

직접적인 형식으로 연관 패턴을 사용하려면 자식 객체를 부모에 추가하기 전에 연관 인스턴스와 연관시켜야 합니다. 마찬가지로 부모에서 자식으로의 접근은 연관 객체를 거칩니다:

```python
# create parent, append a child via association
p = Parent()
a = Association(extra_data="some data")
a.child = Child()
p.children.append(a)

# iterate through child objects via association, including association
# attributes
for assoc in p.children:
    print(assoc.extra_data)
    print(assoc.child)
```

`Association` 객체에 대한 직접 접근이 선택 사항이 되도록 연관 객체 패턴을 개선하기 위해, SQLAlchemy는 [연관 프록시](extensions/associationproxy.md#associationproxy-toplevel) 확장을 제공합니다. 이 확장을 사용하면 한 번의 접근으로 두 번의 “홉”을 거치는 어트리뷰트를 구성할 수 있습니다. 한 번은 연관된 객체로, 두 번째는 대상 어트리뷰트로 가는 “홉”입니다.

더 보기

[연관 프록시](extensions/associationproxy.md#associationproxy-toplevel) - 세 클래스로 이루어진 연관 객체 매핑에서 부모와 자식 사이에 직접적인 “다대다” 방식의 접근을 가능하게 합니다.

경고

연관 객체 패턴을 [다대다](#relationships-many-to-many) 패턴과 직접 섞어 쓰지 마세요. 특별한 조치 없이는 데이터를 일관되지 않은 방식으로 읽고 쓸 수 있는 상황이 생깁니다. 더 간결한 접근을 제공하는 데는 보통 [연관 프록시](extensions/associationproxy.md#associationproxy-toplevel)를 사용합니다. 이 조합에서 생기는 주의 사항에 관한 더 자세한 배경 설명은 다음 섹션 [연관 객체와 다대다 접근 패턴 결합하기](#association-pattern-w-m2m)을 참고하세요.

### 연관 객체와 다대다 접근 패턴 결합하기

앞 섹션에서 언급했듯이, 연관 객체 패턴은 같은 테이블/열에 대해 동시에 다대다 패턴을 사용하는 것과 자동으로 통합되지 않습니다. 따라서 읽기 작업은 서로 충돌하는 데이터를 반환할 수 있고, 쓰기 작업도 서로 충돌하는 변경을 플러시하려고 하여 무결성 오류나 예상치 못한 삽입 또는 삭제를 일으킬 수 있습니다.

이를 보여 주기 위해, 아래 예에서는 `Parent.children`과 `Child.parents`를 통해 `Parent`와 `Child` 사이에 양방향 다대다 관계를 구성합니다. 동시에 `Parent.child_associations -> Association.child`와 `Child.parent_associations -> Association.parent` 사이의 연관 객체 관계도 구성합니다:

```python
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Association(Base):
    __tablename__ = "association_table"

    left_id: Mapped[int] = mapped_column(ForeignKey("left_table.id"), primary_key=True)
    right_id: Mapped[int] = mapped_column(
        ForeignKey("right_table.id"), primary_key=True
    )
    extra_data: Mapped[Optional[str]]

    # association between Association -> Child
    child: Mapped["Child"] = relationship(back_populates="parent_associations")

    # association between Association -> Parent
    parent: Mapped["Parent"] = relationship(back_populates="child_associations")

class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)

    # many-to-many relationship to Child, bypassing the `Association` class
    children: Mapped[List["Child"]] = relationship(
        secondary="association_table", back_populates="parents"
    )

    # association between Parent -> Association -> Child
    child_associations: Mapped[List["Association"]] = relationship(
        back_populates="parent"
    )

class Child(Base):
    __tablename__ = "right_table"

    id: Mapped[int] = mapped_column(primary_key=True)

    # many-to-many relationship to Parent, bypassing the `Association` class
    parents: Mapped[List["Parent"]] = relationship(
        secondary="association_table", back_populates="children"
    )

    # association between Child -> Association -> Parent
    parent_associations: Mapped[List["Association"]] = relationship(
        back_populates="child"
    )
```

이 ORM 모델을 사용하여 변경할 때, Python에서 `Parent.children`에 가한 변경은 `Parent.child_associations`나 `Child.parent_associations`에 가한 변경과 조율되지 않습니다. 이 관계들은 모두 그 자체로는 계속 정상적으로 동작하지만, 한쪽의 변경은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 만료될 때까지 다른 쪽에 나타나지 않습니다. 만료는 보통 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 후에 자동으로 일어납니다.

또한 새 `Association` 객체를 추가하면서 같은 관련 `Child`를 `Parent.children`에도 추가하는 것처럼 서로 충돌하는 변경을 하면, 아래 예와 같이 작업 단위 플러시 과정이 진행될 때 무결성 오류가 발생합니다:

```python
p1 = Parent()
c1 = Child()
p1.children.append(c1)

# redundant, will cause a duplicate INSERT on Association
p1.child_associations.append(Association(child=c1))
```

`Child`를 `Parent.children`에 직접 추가하면 `association.extra_data` 열의 값을 지정하지 않은 채 `association` 테이블에 행이 생성되며, 이 열은 값으로 `NULL`을 받습니다.

무엇을 하는지 알고 있다면 위와 같은 매핑을 사용해도 괜찮습니다. “연관 객체” 패턴을 드물게 사용하는 경우 다대다 관계를 사용할 충분한 이유가 있을 수 있습니다. 단일 다대다 관계를 따라 관계를 로드하는 것이 더 쉽고, 명시적인 연관 클래스로 가는 두 개의 개별 관계를 사용하는 것에 비해 SQL 문에서 “secondary” 테이블을 사용하는 방식도 약간 더 최적화할 수 있기 때문입니다. 충돌하는 변경이 일어나는 문제를 피하고 추가 연관 열에 `NULL`이 기록되는 것을 막으려면, 아래와 같이 적어도 “secondary” 관계에 [`relationship.viewonly`](relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 매개변수를 적용하는 것이 좋습니다:

```python
class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)

    # many-to-many relationship to Child, bypassing the `Association` class
    children: Mapped[List["Child"]] = relationship(
        secondary="association_table", back_populates="parents", viewonly=True
    )

    # association between Parent -> Association -> Child
    child_associations: Mapped[List["Association"]] = relationship(
        back_populates="parent"
    )

class Child(Base):
    __tablename__ = "right_table"

    id: Mapped[int] = mapped_column(primary_key=True)

    # many-to-many relationship to Parent, bypassing the `Association` class
    parents: Mapped[List["Parent"]] = relationship(
        secondary="association_table", back_populates="children", viewonly=True
    )

    # association between Child -> Association -> Parent
    parent_associations: Mapped[List["Association"]] = relationship(
        back_populates="child"
    )
```

위의 매핑은 `Parent.children`이나 `Child.parents`에 대한 변경을 데이터베이스에 기록하지 않으므로 충돌하는 쓰기를 방지합니다. 그러나 viewonly 컬렉션을 읽는 것과 같은 트랜잭션이나 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 `Parent.child_associations`나 `Child.parent_associations` 컬렉션을 변경하면, `Parent.children`이나 `Child.parents`에서 읽은 값이 이 컬렉션에서 읽은 데이터와 반드시 일치하지는 않습니다. 연관 객체 관계를 드물게 사용하고, 오래된 데이터를 읽지 않도록 다대다 컬렉션에 접근하는 코드와 신중하게 조율한다면(극단적인 경우 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 직접 사용하여 현재 트랜잭션 안에서 컬렉션이 새로 고쳐지게 합니다), 이 패턴을 사용할 수도 있습니다.

위의 패턴에 대한 인기 있는 대안은, 직접적인 다대다 관계인 `Parent.children`과 `Child.parents`를 `Association` 클래스를 투명하게 프록시하는 확장으로 대체하는 것입니다. 이 확장은 ORM의 관점에서 모든 것을 일관되게 유지합니다. 이 확장을 [연관 프록시](extensions/associationproxy.md#associationproxy-toplevel)라고 합니다.

더 보기

[연관 프록시](extensions/associationproxy.md#associationproxy-toplevel) - 세 클래스로 이루어진 연관 객체 매핑에서 부모와 자식 사이에 직접적인 “다대다” 방식의 접근을 가능하게 합니다.

## 관계 인수의 늦은 평가

앞 섹션의 예제 대부분은 여러 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 클래스 자체가 아니라 문자열 이름으로 대상 클래스를 참조하는 매핑을 보여 줍니다. 예를 들어 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용할 때는 런타임에 문자열로만 존재하는 전방 참조가 생성됩니다:

```python
class Parent(Base):
    # ...

    children: Mapped[List["Child"]] = relationship(back_populates="parent")

class Child(Base):
    # ...

    parent: Mapped["Parent"] = relationship(back_populates="children")
```

마찬가지로 애너테이션 없는 선언적 매핑이나 명령형 매핑 같은 애너테이션 없는 형식을 사용할 때도, [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 문자열 이름을 직접 지원합니다:

```python
registry.map_imperatively(
    Parent,
    parent_table,
    properties={"children": relationship("Child", back_populates="parent")},
)

registry.map_imperatively(
    Child,
    child_table,
    properties={"parent": relationship("Parent", back_populates="children")},
)
```

이러한 문자열 이름은 매퍼 해석 단계에서 클래스로 해석됩니다. 이는 보통 모든 매핑이 정의된 후에 일어나는 내부 과정이며, 일반적으로 매핑 자체를 처음 사용할 때 시작됩니다. [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체는 이러한 이름을 저장하고, 이름이 가리키는 매핑된 클래스로 해석하는 컨테이너입니다.

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 주 클래스 인수 외에, 아직 정의되지 않은 클래스에 있는 열에 의존하는 다른 인수도 Python 함수나 더 흔하게는 문자열로 지정할 수 있습니다. 주 인수를 제외한 이러한 인수 대부분에서 문자열 입력은 완전한 SQL 표현식을 받기 위한 것이므로 **Python의 내장 eval() 함수를 사용하여 Python 표현식으로 평가됩니다**.

경고

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매퍼 구성 요소에 전달된, 늦게 평가되는 문자열 인수를 해석하는 데 Python `eval()` 함수를 사용하므로, 이 인수를 신뢰할 수 없는 사용자 입력을 받는 용도로 전용해서는 **안 됩니다**. `eval()`은 신뢰할 수 없는 사용자 입력에 대해 **안전하지 않습니다**.

이 평가에서 사용할 수 있는 전체 네임스페이스에는 이 선언적 기반에 매핑된 모든 클래스와, [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 및 `sqlalchemy.sql.functions.func` 같은 표현식 함수를 포함한 `sqlalchemy` 패키지의 내용이 들어 있습니다:

```python
class Parent(Base):
    # ...

    children: Mapped[List["Child"]] = relationship(
        order_by="desc(Child.email_address)",
        primaryjoin="Parent.id == Child.parent_id",
    )
```

둘 이상의 모듈에 같은 이름의 클래스가 있는 경우, 이러한 문자열 표현식 안에서 모듈로 한정된 경로로 문자열 클래스 이름을 지정할 수도 있습니다:

```python
class Parent(Base):
    # ...

    children: Mapped[List["myapp.mymodel.Child"]] = relationship(
        order_by="desc(myapp.mymodel.Child.email_address)",
        primaryjoin="myapp.mymodel.Parent.id == myapp.mymodel.Child.parent_id",
    )
```

위와 같은 예에서 클래스 위치 문자열을 첫 번째 위치 매개변수([`relationship.argument`](relationship_api.md#sqlalchemy.orm.relationship.params.argument "sqlalchemy.orm.relationship"))에 직접 전달하여, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")에 전달한 문자열과 특정 클래스 인수를 구별할 수도 있습니다. 아래는 `Child`에 대한 타입 지정 전용 임포트와, [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 안에서 올바른 이름을 검색하는 대상 클래스의 런타임 지정자를 결합한 것입니다:

```python
import typing

if typing.TYPE_CHECKING:
    from myapp.mymodel import Child

class Parent(Base):
    # ...

    children: Mapped[List["Child"]] = relationship(
        "myapp.mymodel.Child",
        order_by="desc(myapp.mymodel.Child.email_address)",
        primaryjoin="myapp.mymodel.Parent.id == myapp.mymodel.Child.parent_id",
    )
```

한정된 경로는 이름 사이의 모호성을 없애는 어떤 부분 경로라도 될 수 있습니다. 예를 들어 `myapp.model1.Child`와 `myapp.model2.Child`를 구별하려면 `model1.Child`나 `model2.Child`를 지정할 수 있습니다:

```python
class Parent(Base):
    # ...

    children: Mapped[List["Child"]] = relationship(
        "model1.Child",
        order_by="desc(mymodel1.Child.email_address)",
        primaryjoin="Parent.id == model1.Child.parent_id",
    )
```

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 이러한 인수의 입력으로 Python 함수나 람다도 받습니다. Python 함수를 사용하는 방식은 다음과 같습니다:

```python
import typing

from sqlalchemy import desc

if typing.TYPE_CHECKING:
    from myapplication import Child

def _resolve_child_model():
    from myapplication import Child

    return Child

class Parent(Base):
    # ...

    children: Mapped[List["Child"]] = relationship(
        _resolve_child_model,
        order_by=lambda: desc(_resolve_child_model().email_address),
        primaryjoin=lambda: Parent.id == _resolve_child_model().parent_id,
    )
```

Python 함수/람다나 `eval()`에 전달될 문자열을 받는 매개변수의 전체 목록은 다음과 같습니다.

- [`relationship.order_by`](relationship_api.md#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship")
- [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")
- [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship")
- [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")
- [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")
- [`relationship.foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship")
- [`relationship._user_defined_foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params._user_defined_foreign_keys "sqlalchemy.orm.relationship")

경고

앞에서 말했듯이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 위 매개변수는 **eval()을 사용하여 Python 코드 표현식으로 평가됩니다. 이 인수에 신뢰할 수 없는 입력을 전달하지 마세요.**

### 선언 후 매핑된 클래스에 관계 추가하기

[기존의 선언적으로 매핑된 클래스에 열 추가하기](declarative_tables.md#orm-declarative-table-adding-columns)에서 설명한 것과 비슷한 방식으로, 어떤 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 구성 요소든 언제든지 선언적 기반 매핑에 추가할 수 있다는 점도 알아 두세요(이 문맥에서는 애너테이션 형식이 지원되지 않습니다). `Address` 클래스를 사용할 수 있게 된 후에 이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 구현하고 싶다면 나중에 적용할 수도 있습니다:

```python
# first, module A, where Child has not been created yet,
# we create a Parent class which knows nothing about Child

class Parent(Base): ...

# ... later, in Module B, which is imported after module A:

class Child(Base): ...

from module_a import Parent

# assign the Parent.children relationship as a class variable.  The
# declarative base class will intercept this and map the relationship.
Parent.children = relationship(Child, primaryjoin=Child.parent_id == Parent.id)
```

ORM 매핑된 열과 마찬가지로 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 타입이 이 작업에 참여하는 기능은 없습니다. 따라서 관련 클래스를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소 안에 직접 지정해야 하며, 클래스 자체, 클래스의 문자열 이름, 또는 대상 클래스에 대한 참조를 반환하는 콜러블 함수로 지정합니다.

참고

ORM 매핑된 열과 마찬가지로, 이미 매핑된 클래스에 매핑된 프로퍼티를 할당하는 것은 “선언적 기반” 클래스를 사용하는 경우에만 올바르게 동작합니다. 즉 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")의 사용자 정의 서브클래스나, [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 또는 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")가 반환하는 동적으로 생성된 클래스를 말합니다. 이 “기반” 클래스에는 이러한 작업을 가로채는 특수한 `__setattr__()` 메서드를 구현한 Python 메타클래스가 있습니다.

[`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 같은 데코레이터나 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 같은 명령형 함수로 클래스를 매핑한 경우에는, 런타임에 매핑된 클래스에 클래스 매핑 어트리뷰트를 할당해도 동작하지 **않습니다**.

### 다대다의 “secondary” 인수에 늦게 평가되는 형식 사용하기

다대다 관계는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 사용하며, 이는 보통 매핑되지 않은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 다른 Core selectable 객체에 대한 참조를 나타냅니다. 람다 콜러블을 사용한 늦은 평가가 일반적입니다.

[다대다](#relationships-many-to-many)에 나온 예에서 `association_table` [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 모듈에서 매핑된 클래스 자체보다 나중에 정의된다고 가정하면, 다음과 같이 람다를 사용하여 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 작성할 수 있습니다:

```python
class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(
        "Child", secondary=lambda: association_table
    )
```

**유효한 Python 식별자**이기도 한 테이블 이름의 경우, 단축 방법으로 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 문자열로 전달할 수도 있습니다. 이때 문자열을 Python 표현식으로 평가하여 해석하며, 단순한 식별자 이름은 현재 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 참조하는 같은 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 있는 같은 이름의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 연결됩니다.

아래 예에서 표현식 `"association_table"`은 “association_table”이라는 변수로 평가되며, [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안의 테이블 이름을 기준으로 해석됩니다:

```python
class Parent(Base):
    __tablename__ = "left_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(secondary="association_table")
```

참고

문자열로 전달할 때 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")에 전달하는 이름은 문자로 시작하고 영숫자나 밑줄만 포함하는 **유효한 Python 식별자여야 합니다**. 대시 같은 다른 문자는 Python 연산자로 해석되어 주어진 이름으로 해석되지 않습니다. 더 명확하게 하려면 문자열 대신 람다 표현식 사용을 고려하세요.

경고

문자열로 전달할 때 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수는 보통 테이블의 이름이더라도 Python의 `eval()` 함수를 사용하여 해석됩니다. **이 문자열에 신뢰할 수 없는 입력을 전달하지 마세요**.
