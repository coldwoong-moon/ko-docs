<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/cascades.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 캐스케이드

매퍼는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에서 구성 가능한 [캐스케이드](../glossary.md#term-cascade) 동작이라는 개념을 지원합니다. 이는 특정 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 기준으로 “부모” 객체에 수행한 작업을 그 관계가 참조하는 항목(예: “자식” 객체)에 어떻게 전파할지를 가리키며, [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 옵션의 영향을 받습니다.

캐스케이드의 기본 동작은 이른바 [save-update](#cascade-save-update) 설정과 [merge](#cascade-merge) 설정의 캐스케이드로 제한됩니다. 캐스케이드의 일반적인 “대안” 설정은 [delete](#cascade-delete) 옵션과 [delete-orphan](#cascade-delete-orphan) 옵션을 추가하는 것입니다. 이 설정은 부모에 연결되어 있는 동안에만 존재하고 그렇지 않으면 삭제되는 관련 객체에 적합합니다.

캐스케이드 동작은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 옵션으로 구성합니다:

```python
class Order(Base):
    __tablename__ = "order"

    items = relationship("Item", cascade="all, delete-orphan")
    customer = relationship("User", cascade="save-update")
```

backref에 캐스케이드를 설정하려면 [`backref()`](relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수에 같은 플래그를 사용할 수 있습니다. 이 함수는 궁극적으로 자신의 인수를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 다시 전달합니다:

```python
class Item(Base):
    __tablename__ = "item"

    order = relationship(
        "Order", backref=backref("items", cascade="all, delete-orphan")
    )
```

캐스케이드의 유래

관계의 캐스케이드 동작이라는 SQLAlchemy의 개념과 이를 구성하는 옵션은 주로 Hibernate ORM의 비슷한 기능에서 유래했습니다. Hibernate는 [Example: Parent/Child](https://docs.jboss.org/hibernate/orm/3.3/reference/en-US/html/example-parentchild.html) 등 몇 곳에서 “cascade”를 언급합니다. 캐스케이드가 혼란스럽다면 그들의 결론을 인용하겠습니다. “방금 다룬 섹션은 조금 혼란스러울 수 있습니다. 그러나 실제로는 모든 것이 잘 맞아떨어집니다.”

[`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship")의 기본값은 `save-update, merge`입니다. 이 매개변수의 일반적인 대안 설정은 `all`이거나 더 흔하게는 `all, delete-orphan`입니다. `all` 기호는 `save-update, merge, refresh-expire, expunge, delete`의 동의어이며, 이를 `delete-orphan`과 함께 사용하면 자식 객체가 모든 경우에 부모를 따라가야 하고 더 이상 그 부모와 연관되지 않으면 삭제되어야 함을 나타냅니다.

경고

`all` 캐스케이드 옵션은 [refresh-expire](#cascade-refresh-expire) 캐스케이드 설정을 내포합니다. 이는 명시적 IO 문맥에서 일반적으로 적절한 것보다 더 공격적으로 관련 객체를 만료시키므로, [비동기 I/O(asyncio)](extensions/asyncio.md#asyncio-toplevel) 확장을 사용할 때는 바람직하지 않을 수 있습니다. 추가 배경 설명은 [AsyncSession을 사용할 때 암묵적 IO 방지하기](extensions/asyncio.md#asyncio-orm-avoid-lazyloads)의 참고 사항을 참고하세요.

[`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 매개변수에 지정할 수 있는 값의 목록은 다음 하위 섹션에서 설명합니다.

## save-update

`save-update` 캐스케이드는 객체가 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")를 통해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 들어갈 때, 이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 통해 연관된 모든 객체도 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가되어야 함을 나타냅니다. 두 개의 관련 객체 `address1`, `address2`가 있는 `user1` 객체가 있다고 가정합니다:

```python
>>> user1 = User()
>>> address1, address2 = Address(), Address()
>>> user1.addresses = [address1, address2]
```

`user1`을 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하면 `address1`, `address2`도 암묵적으로 추가됩니다:

```python
>>> sess = Session()
>>> sess.add(user1)
>>> address1 in sess
True
```

`save-update` 캐스케이드는 이미 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있는 객체의 어트리뷰트 작업에도 영향을 줍니다. `user1.addresses` 컬렉션에 세 번째 객체 `address3`을 추가하면 그 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태에 포함됩니다:

```python
>>> address3 = Address()
>>> user1.addresses.append(address3)
>>> address3 in sess
True
```

`save-update` 캐스케이드는 컬렉션에서 항목을 제거하거나 스칼라 어트리뷰트에서 객체의 연관을 해제할 때 뜻밖의 동작을 보일 수 있습니다. 경우에 따라 고아가 된 객체가 여전히 이전 부모의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 끌려 들어갈 수 있습니다. 이는 플러시 과정이 관련 객체를 적절하게 처리할 수 있게 하기 위한 것입니다. 이런 경우는 보통 객체를 한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거하고 다른 세션에 추가할 때만 생깁니다:

```python
>>> user1 = sess1.scalars(select(User).filter_by(id=1)).first()
>>> address1 = user1.addresses[0]
>>> sess1.close()  # user1, address1 no longer associated with sess1
>>> user1.addresses.remove(address1)  # address1 no longer associated with user1
>>> sess2 = Session()
>>> sess2.add(user1)  # ... but it still gets added to the new session,
>>> address1 in sess2  # because it's still "pending" for flush
True
```

`save-update` 캐스케이드는 기본적으로 켜져 있으며 보통 당연하게 여겨집니다. [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")를 한 번만 호출하여 객체의 전체 구조를 그 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 한꺼번에 등록할 수 있게 하므로 코드가 단순해집니다. 비활성화할 수도 있지만 보통 그럴 필요는 없습니다.

### 양방향 관계에서 save-update 캐스케이드의 동작

`save-update` 캐스케이드는 양방향 관계의 문맥, 즉 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")나 [`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 매개변수를 사용하여 서로를 참조하는 두 개의 별도 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체를 만드는 경우에 **단방향으로** 일어납니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 않은 객체를, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 부모 객체의 어트리뷰트나 컬렉션에 할당하면 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 자동으로 추가됩니다. 그러나 반대 방향의 같은 작업에는 이런 효과가 없습니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 않은 객체에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 자식 객체를 할당해도, 그 부모 객체가 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 자동으로 추가되지는 않습니다. 이 동작 전반을 “캐스케이드 backref”라고 하며, 이는 SQLAlchemy 2.0부터 표준화된 동작 변경을 나타냅니다.

이를 보여 주기 위해, `Order.items`와 `Item.order` 관계를 통해 일련의 `Item` 객체와 양방향으로 연관되는 `Order` 객체의 매핑이 있다고 합시다:

```python
mapper_registry.map_imperatively(
    Order,
    order_table,
    properties={"items": relationship(Item, back_populates="order")},
)

mapper_registry.map_imperatively(
    Item,
    item_table,
    properties={"order": relationship(Order, back_populates="items")},
)
```

`Order`가 이미 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되어 있을 때 `Item` 객체를 만들어 그 `Order`의 `Order.items` 컬렉션에 추가하면, `Item`은 자동으로 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 연쇄 추가됩니다:

```python
>>> o1 = Order()
>>> session.add(o1)
>>> o1 in session
True

>>> i1 = Item()
>>> o1.items.append(i1)
>>> o1 is i1.order
True
>>> i1 in session
True
```

위에서 `Order.items`와 `Item.order`가 양방향이라는 것은 `Order.items`에 추가하면 `Item.order`에도 할당된다는 뜻입니다. 동시에 `save-update` 캐스케이드 덕분에 `Item` 객체가 부모 `Order`가 이미 연관되어 있던 것과 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가되었습니다.

그러나 위의 작업을 `Order.item`에 직접 추가하지 않고 `Item.order`에 할당하는 **반대** 방향으로 수행하면, 객체 할당 `Order.items`와 `Item.order`가 앞의 예와 같은 상태가 되더라도 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로의 캐스케이드 작업은 자동으로 일어나지 **않습니다**:

```python
>>> o1 = Order()
>>> session.add(o1)
>>> o1 in session
True

>>> i1 = Item()
>>> i1.order = o1
>>> i1 in order.items
True
>>> i1 in session
False
```

위의 경우 `Item` 객체를 만들고 원하는 상태를 모두 설정한 후 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 명시적으로 추가해야 합니다:

```python
>>> session.add(i1)
```

이전 버전의 SQLAlchemy에서는 save-update 캐스케이드가 모든 경우에 양방향으로 일어났습니다. 그 후 `cascade_backrefs`라는 옵션을 사용하여 선택할 수 있게 되었습니다. 마지막으로 SQLAlchemy 1.4에서 이전 동작이 사용 중단되었고, SQLAlchemy 2.0에서 `cascade_backrefs` 옵션이 제거되었습니다. 근거는 위에서 `i1.order = o1`의 할당으로 보여 준 것처럼 객체의 어트리뷰트에 할당하는 것이 그 객체 `i1`의 영속화 상태를 바꾸어 이제 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 대기 중이 되게 한다는 점을 사용자가 일반적으로 직관적으로 느끼지 않으며, 주어진 객체가 아직 생성 중이어서 플러시할 준비가 되지 않은 경우 autoflush가 객체를 너무 일찍 플러시하여 오류를 일으키는 후속 문제가 자주 있었다는 것입니다. 단방향 동작과 양방향 동작 중에서 선택하는 옵션도 제거되었습니다. 이 옵션이 약간 다른 두 가지 작업 방식을 만들어 ORM의 전반적인 학습 곡선은 물론 문서화와 사용자 지원 부담도 늘렸기 때문입니다.

더 보기

[cascade_backrefs behavior deprecated for removal in 2.0](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-5150) - “캐스케이드 backref”의 동작 변경에 관한 배경 설명

## delete

`delete` 캐스케이드는 “부모” 객체가 삭제 대상으로 표시되면 관련 “자식” 객체도 삭제 대상으로 표시되어야 함을 나타냅니다. 예를 들어 `delete` 캐스케이드가 구성된 `User.addresses` 관계가 있다고 합시다:

```python
class User(Base):
    # ...

    addresses = relationship("Address", cascade="all, delete")
```

위의 매핑을 사용하여 `User` 객체 하나와 관련 `Address` 객체 두 개가 있다고 합시다:

```python
>>> user1 = sess1.scalars(select(User).filter_by(id=1)).first()
>>> address1, address2 = user1.addresses
```

`user1`을 삭제 대상으로 표시하면, 플러시 작업이 진행된 후 `address1`과 `address2`도 삭제됩니다.

```pycon+sql
>>> sess.delete(user1)
>>> sess.commit()
DELETE FROM address WHERE address.id = ?
((1,), (2,))
DELETE FROM user WHERE user.id = ?
(1,)
COMMIT
```

반면 `User.addresses` 관계에 `delete` 캐스케이드가 *없으면*, SQLAlchemy의 기본 동작은 외래 키 참조를 `NULL`로 설정하여 `user1`에서 `address1`과 `address2`의 연관을 해제하는 것입니다. 다음과 같은 매핑을 사용합니다:

```python
class User(Base):
    # ...

    addresses = relationship("Address")
```

부모 `User` 객체를 삭제하면 `address`의 행은 삭제되지 않고 연관이 해제됩니다.

```pycon+sql
>>> sess.delete(user1)
>>> sess.commit()
UPDATE address SET user_id=? WHERE address.id = ?
(None, 1)
UPDATE address SET user_id=? WHERE address.id = ?
(None, 2)
DELETE FROM user WHERE user.id = ?
(1,)
COMMIT
```

일대다 관계의 [delete](#cascade-delete) 캐스케이드는, “자식” 객체와 부모의 연관이 해제되면 관련 행에 DELETE를 내보내는 [delete-orphan](#cascade-delete-orphan) 캐스케이드와 결합하는 경우가 많습니다. `delete` 캐스케이드와 `delete-orphan` 캐스케이드를 결합하면 SQLAlchemy가 외래 키 열을 NULL로 설정할지 행을 완전히 삭제할지 결정해야 하는 두 상황을 모두 다룰 수 있습니다.

이 기능은 기본적으로, 자체적으로 `CASCADE` 동작을 구성할 수 있는 데이터베이스의 `FOREIGN KEY` 제약 조건과 완전히 독립적으로 동작합니다. 이 구성과 더 효율적으로 통합하려면 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](#passive-deletes)에서 설명하는 추가 지시어를 사용해야 합니다.

경고

ORM의 “delete” 및 “delete-orphan” 동작은 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드를 사용하여 [작업 단위](../glossary.md#term-unit-of-work) 과정 안에서 개별 ORM 인스턴스를 삭제 대상으로 표시하는 경우에**만** 적용된다는 점에 유의하세요. [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](queryguide/dml.md#orm-queryguide-update-delete-where)에서 보여 주는 것처럼 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소로 내보내는 “대량” 삭제에는 적용되지 **않습니다**. 추가 배경 설명은 [ORM을 사용하는 업데이트와 삭제의 중요한 참고 사항과 주의 사항](queryguide/dml.md#orm-queryguide-update-delete-caveats)를 참고하세요.

더 보기

[ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](#passive-deletes)

[다대다 관계에 삭제 캐스케이드 사용하기](#cascade-delete-many-to-many)

[delete-orphan](#cascade-delete-orphan)

### 다대다 관계에 삭제 캐스케이드 사용하기

`cascade="all, delete"` 옵션은 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")로 연관 테이블을 나타내는 다대다 관계에서도 똑같이 잘 동작합니다. 부모 객체가 삭제되어 관련 객체와의 연관이 해제되면, 작업 단위 과정은 보통 연관 테이블에서 행을 삭제하지만 관련 객체는 그대로 둡니다. `cascade="all, delete"`와 결합하면 자식 행 자체에 대한 추가 `DELETE` 문이 실행됩니다.

다음 예는 [다대다](basic_relationships.md#relationships-many-to-many)의 예를 바꾸어 연관의 **한**쪽에 `cascade="all, delete"`를 설정하는 것을 보여 줍니다:

```python
association_table = Table(
    "association",
    Base.metadata,
    Column("left_id", Integer, ForeignKey("left.id")),
    Column("right_id", Integer, ForeignKey("right.id")),
)

class Parent(Base):
    __tablename__ = "left"
    id = mapped_column(Integer, primary_key=True)
    children = relationship(
        "Child",
        secondary=association_table,
        back_populates="parents",
        cascade="all, delete",
    )

class Child(Base):
    __tablename__ = "right"
    id = mapped_column(Integer, primary_key=True)
    parents = relationship(
        "Parent",
        secondary=association_table,
        back_populates="children",
    )
```

위에서 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 사용하여 `Parent` 객체를 삭제 대상으로 표시하면, 플러시 과정은 평소처럼 `association` 테이블에서 연관된 행을 삭제하지만 캐스케이드 규칙에 따라 관련된 모든 `Child` 행도 삭제합니다.

경고

위의 `cascade="all, delete"` 설정이 **양쪽** 관계에 모두 구성되어 있다면, 캐스케이드 동작은 모든 `Parent`와 `Child` 객체로 계속 연쇄되어, 만나는 각 `children` 및 `parents` 컬렉션을 로드하고 연결된 모든 것을 삭제합니다. “delete” 캐스케이드를 양방향으로 구성하는 것은 일반적으로 바람직하지 않습니다.

더 보기

[다대다 테이블에서 행 삭제하기](basic_relationships.md#relationships-many-to-many-deletion)

[다대다 관계에 외래 키 ON DELETE 사용하기](#passive-deletes-many-to-many)

### ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기

SQLAlchemy의 “delete” 캐스케이드 동작은 데이터베이스 `FOREIGN KEY` 제약 조건의 `ON DELETE` 기능과 겹칩니다. SQLAlchemy에서는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 구성 요소를 사용하여 이러한 스키마 수준 [DDL](../glossary.md#term-DDL) 동작을 구성할 수 있습니다. 이 객체를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터와 함께 사용하는 방법은 [ON UPDATE와 ON DELETE](../core/constraints.md#on-update-on-delete)에서 설명합니다.

`ON DELETE` 외래 키 캐스케이드를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 사용하려면, 무엇보다도 [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 설정을 원하는 “delete” 또는 “set null” 동작에 맞게 여전히 구성해야 한다는 점이 중요합니다(`delete` 캐스케이드를 사용하거나 생략합니다). 그래야 데이터베이스의 데이터를 실제로 수정하는 작업을 ORM이 처리하든 데이터베이스 수준 제약 조건이 처리하든, ORM이 영향을 받을 수 있는 로컬 객체의 상태를 적절히 추적할 수 있습니다.

그런 다음 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에는 ORM이 관련 행에 대한 DELETE/UPDATE 작업을 직접 실행하려고 시도할 정도와, 데이터베이스 측 FOREIGN KEY 제약 조건 캐스케이드가 작업을 처리하리라 기대하고 의존할 정도를 나타내는 추가 옵션이 있습니다. 이것이 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 매개변수이며, `False`(기본값), `True`, `"all"` 옵션을 받습니다.

가장 전형적인 예는 부모 행이 삭제될 때 자식 행도 삭제되어야 하고, 관련 `FOREIGN KEY` 제약 조건에도 `ON DELETE CASCADE`가 구성된 경우입니다:

```python
class Parent(Base):
    __tablename__ = "parent"
    id = mapped_column(Integer, primary_key=True)
    children = relationship(
        "Child",
        back_populates="parent",
        cascade="all, delete",
        passive_deletes=True,
    )

class Child(Base):
    __tablename__ = "child"
    id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(Integer, ForeignKey("parent.id", ondelete="CASCADE"))
    parent = relationship("Parent", back_populates="children")
```

부모 행이 삭제될 때 위 구성의 동작은 다음과 같습니다.

1. 애플리케이션이 `session.delete(my_parent)`를 호출합니다. 여기서 `my_parent`는 `Parent`의 인스턴스입니다.
2. 다음에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 변경 사항을 데이터베이스로 플러시할 때, `my_parent.children` 컬렉션 안의 **현재 로드된** 모든 항목을 ORM이 삭제합니다. 즉 각 레코드에 `DELETE` 문을 내보냅니다.
3. `my_parent.children` 컬렉션이 **로드되지 않았으면** `DELETE` 문을 내보내지 않습니다. 이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 플래그가 설정되어 있지 **않았다면** 로드되지 않은 `Child` 객체에 대한 `SELECT` 문이 실행되었을 것입니다.
4. 그런 다음 `my_parent` 행 자체에 `DELETE` 문을 내보냅니다.
5. 데이터베이스 수준의 `ON DELETE CASCADE` 설정은 `parent`에서 영향을 받는 행을 참조하는 `child`의 모든 행도 삭제되게 합니다.
6. `my_parent`가 참조하는 `Parent` 인스턴스와, 이 객체와 관련되고 **로드된**(즉 위의 2단계가 일어난) 모든 `Child` 인스턴스는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과의 연관이 해제됩니다.

참고

“ON DELETE CASCADE”를 사용하려면 기반 데이터베이스 엔진이 `FOREIGN KEY` 제약 조건을 지원하고 실제로 적용해야 합니다.

- MySQL을 사용할 때는 적절한 스토리지 엔진을 선택해야 합니다. 자세한 내용은 [스토리지 엔진을 포함한 CREATE TABLE 인수](../dialects/mysql.md#mysql-storage-engines)를 참고하세요.
- SQLite를 사용할 때는 외래 키 지원을 명시적으로 활성화해야 합니다. 자세한 내용은 [외래 키 지원](../dialects/sqlite.md#sqlite-foreign-keys)를 참고하세요.

passive_deletes에 관한 참고 사항

ORM의 “캐스케이드” 개념과 관계형 데이터베이스의 “캐스케이드” 개념의 차이, 그리고 둘이 통합되는 방식에 유의해야 합니다.

- 데이터베이스 수준의 `ON DELETE` 캐스케이드는 실질적으로 관계의 **다대일** 쪽에 구성합니다. 즉 관계의 “다” 쪽인 `FOREIGN KEY` 제약 조건을 기준으로 구성합니다. ORM 수준에서는 **이 방향이 반대입니다**. SQLAlchemy는 “부모”에 대한 “자식” 객체의 삭제를 “부모” 쪽에서 처리하므로, `delete` 및 `delete-orphan` 캐스케이드는 **일대다** 쪽에 구성합니다.
- `ON DELETE` 설정이 없는 데이터베이스 수준 외래 키는 흔히 부모 행이 제거되는 것을 **막는** 데 사용됩니다. 부모 행이 제거되면 처리되지 않은 관련 행이 필연적으로 남기 때문입니다. 일대다 관계에서 이 동작을 원한다면, 외래 키를 `NULL`로 설정하는 SQLAlchemy의 기본 동작을 다음 두 가지 방법 중 하나로 잡아낼 수 있습니다.

  > - 가장 쉽고 흔한 방법은 데이터베이스 스키마 수준에서 외래 키를 담는 열을 `NOT NULL`로 설정하는 것입니다. SQLAlchemy가 열을 NULL로 설정하려고 하면 단순한 NOT NULL 제약 조건 예외로 실패합니다.
  > - 더 특수한 경우를 위한 다른 방법은 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 플래그를 문자열 `"all"`로 설정하는 것입니다. 그러면 외래 키 열을 NULL로 설정하는 SQLAlchemy의 동작이 완전히 비활성화되며, 자식 행이 메모리에 있더라도 자식 행에 아무 영향을 주지 않고 부모 행에 DELETE를 내보냅니다. 특수한 `ON DELETE` 설정이든 다른 것이든, 부모 행이 삭제될 때 모든 경우에 데이터베이스 수준 외래 키 트리거를 활성화해야 하는 경우에 바람직할 수 있습니다.
- 데이터베이스 수준의 `ON DELETE` 캐스케이드는 일반적으로 SQLAlchemy의 “캐스케이드” 삭제 기능에 의존하는 것보다 훨씬 효율적입니다. 데이터베이스는 여러 관계에 걸친 일련의 캐스케이드 작업을 한꺼번에 연결할 수 있습니다. 예를 들어 행 A가 삭제되면 테이블 B의 관련 행이 모두 삭제되고, 그 각 B 행과 관련된 모든 C 행이 삭제되는 식으로, 모두 하나의 DELETE 문 범위 안에서 이루어질 수 있습니다. 반면 SQLAlchemy는 연쇄 삭제 작업을 완전히 지원하기 위해, 추가 관련 컬렉션이 있을 수 있는 모든 행을 대상으로 삼을 수 있도록 각 관련 컬렉션을 개별적으로 로드해야 합니다. 즉 SQLAlchemy는 이 문맥에서 모든 관련 행에 대한 DELETE를 한꺼번에 내보낼 만큼 정교하지 않습니다.
- SQLAlchemy가 그렇게 정교할 **필요는** 없습니다. 대신 올바르게 구성된 외래 키 제약 조건과 함께 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 옵션을 사용하여 데이터베이스 자체의 `ON DELETE` 기능과 매끄럽게 통합하기 때문입니다. 이 동작에서 SQLAlchemy는 이미 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 로컬로 있는 행에만 DELETE를 내보냅니다. 로드되지 않은 컬렉션에 대해서는 SELECT를 내보내지 않고 데이터베이스가 처리하도록 맡깁니다. [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](#passive-deletes) 섹션에 이 사용법의 예가 있습니다.
- 데이터베이스 수준의 `ON DELETE` 기능은 관계의 “다” 쪽에서만 동작하지만, SQLAlchemy의 “delete” 캐스케이드는 **제한적으로** *반대* 방향으로도 동작할 수 있습니다. 즉 “다” 쪽에 구성하여 “다” 쪽의 참조가 삭제될 때 “일” 쪽의 객체를 삭제할 수 있습니다. 그러나 “다” 쪽에서 이 “일” 쪽을 참조하는 다른 객체가 있으면 쉽게 제약 조건 위반이 발생할 수 있으므로, 보통 관계가 실제로 “일대일”인 경우에만 유용합니다. 이 경우에는 [`relationship.single_parent`](relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 플래그를 사용하여 Python 내 단언을 설정해야 합니다.

### 다대다 관계에 외래 키 ON DELETE 사용하기

[다대다 관계에 삭제 캐스케이드 사용하기](#cascade-delete-many-to-many)에서 설명한 것처럼 “delete” 캐스케이드는 다대다 관계에서도 동작합니다. 다대다에서 `ON DELETE CASCADE` 외래 키를 활용하려면 연관 테이블에 `FOREIGN KEY` 지시어를 구성합니다. 이 지시어는 연관 테이블에서 자동으로 삭제하는 작업을 처리할 수 있지만, 관련 객체 자체의 자동 삭제는 처리할 수 없습니다.

이 경우 [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 지시어는 삭제 작업 중 추가 `SELECT` 문을 일부 줄여 줄 수 있지만, 영향을 받는 자식 객체를 찾아 올바르게 처리하기 위해 ORM이 계속 로드하는 컬렉션이 여전히 있습니다.

참고

이에 대한 가상의 최적화로는 연관 테이블에서 부모와 연관된 모든 행에 하나의 `DELETE` 문을 한꺼번에 실행한 다음 `RETURNING`을 사용하여 영향을 받는 관련 자식 행을 찾는 것이 있을 수 있지만, 현재 ORM 작업 단위 구현에는 포함되어 있지 않습니다.

이 구성에서는 연관 테이블의 두 외래 키 제약 조건 모두에 `ON DELETE CASCADE`를 구성합니다. 관계의 부모->자식 쪽에 `cascade="all, delete"`를 구성하고, 아래와 같이 양방향 관계의 **다른** 쪽에 `passive_deletes=True`를 구성할 수 있습니다:

```python
association_table = Table(
    "association",
    Base.metadata,
    Column("left_id", Integer, ForeignKey("left.id", ondelete="CASCADE")),
    Column("right_id", Integer, ForeignKey("right.id", ondelete="CASCADE")),
)

class Parent(Base):
    __tablename__ = "left"
    id = mapped_column(Integer, primary_key=True)
    children = relationship(
        "Child",
        secondary=association_table,
        back_populates="parents",
        cascade="all, delete",
    )

class Child(Base):
    __tablename__ = "right"
    id = mapped_column(Integer, primary_key=True)
    parents = relationship(
        "Parent",
        secondary=association_table,
        back_populates="children",
        passive_deletes=True,
    )
```

위의 구성을 사용하면 `Parent` 객체의 삭제는 다음과 같이 진행됩니다.

1. [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 사용하여 `Parent` 객체를 삭제 대상으로 표시합니다.
2. 플러시가 일어날 때 `Parent.children` 컬렉션이 로드되지 않았으면, ORM은 먼저 `Parent.children`에 대응하는 `Child` 객체를 로드하기 위해 SELECT 문을 내보냅니다.
3. 그런 다음 그 부모 행에 대응하는 `association`의 행에 `DELETE` 문을 내보냅니다.
4. 이 즉각적인 삭제의 영향을 받는 각 `Child` 객체에 대해, `passive_deletes=True`가 구성되어 있으므로 작업 단위는 각 `Child.parents` 컬렉션에 SELECT 문을 내보낼 필요가 없습니다. `association`의 해당 행이 삭제될 것이라고 가정하기 때문입니다.
5. 그런 다음 `Parent.children`에서 로드한 각 `Child` 객체에 `DELETE` 문을 내보냅니다.

## delete-orphan

`delete-orphan` 캐스케이드는 `delete` 캐스케이드에 동작을 추가하여, 부모가 삭제 대상으로 표시될 때뿐 아니라 자식 객체와 부모의 연관이 해제될 때도 자식 객체를 삭제 대상으로 표시합니다. 이는 NOT NULL 외래 키로 부모가 “소유”하는 관련 객체를 다룰 때 흔히 사용하는 기능이며, 부모 컬렉션에서 항목을 제거하면 그 항목이 삭제됩니다.

`delete-orphan` 캐스케이드는 각 자식 객체가 한 번에 하나의 부모만 가질 수 있음을 내포하며, **대부분의 경우 일대다 관계에만 구성합니다.** 훨씬 드물지만 다대일이나 다대다 관계에 설정하는 경우, [`relationship.single_parent`](relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 인수를 구성하여 “다” 쪽이 한 번에 하나의 객체만 허용하도록 강제할 수 있습니다. 이 인수는 객체가 한 번에 하나의 부모와만 연관되도록 하는 Python 측 검증을 설정합니다. 그러나 이는 “다” 관계의 기능을 크게 제한하며 보통 원하는 바가 아닙니다.

더 보기

[For relationship <relationship>, delete-orphan cascade is normally configured only on the “one” side of a one-to-many relationship, and not on the “many” side of a many-to-one or many-to-many relationship.](../errors.md#error-bbf0) - delete-orphan 캐스케이드와 관련된 흔한 오류 시나리오의 배경 설명

## merge

`merge` 캐스케이드는 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 작업을 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 호출의 대상인 부모에서 참조되는 객체로 전파해야 함을 나타냅니다. 이 캐스케이드도 기본적으로 켜져 있습니다.

## refresh-expire

`refresh-expire`는 드물게 사용하는 옵션이며, [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 작업을 부모에서 참조되는 객체로 전파해야 함을 나타냅니다. [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")를 사용할 때 참조되는 객체는 만료되기만 할 뿐 실제로 새로 고쳐지지는 않습니다.

## expunge

`expunge` 캐스케이드는 [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")를 사용하여 부모 객체를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거할 때 그 작업을 참조되는 객체로 전파해야 함을 나타냅니다.

## 삭제에 관한 참고 사항 - 컬렉션과 스칼라 관계에서 참조되는 객체 삭제하기

ORM은 일반적으로 플러시 과정에서 컬렉션이나 스칼라 관계의 내용을 절대 수정하지 않습니다. 즉 클래스에 객체의 컬렉션을 참조하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이나 다대일처럼 하나의 객체에 대한 참조가 있으면, 플러시 과정이 일어날 때 이 어트리뷰트의 내용은 수정되지 않습니다. 대신 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")의 커밋 시 만료 동작을 통해서든 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")의 명시적 사용을 통해서든 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 결국 만료될 것으로 기대합니다. 그 시점에 그 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되어 참조된 객체나 컬렉션은 비워지고 다음에 접근할 때 다시 로드됩니다.

이 동작과 관련하여 흔히 생기는 혼란은 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드의 사용과 관련이 있습니다. 객체에 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출하고 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 플러시하면 데이터베이스에서 행이 삭제됩니다. 외래 키로 대상 행을 참조하는 행도, 두 매핑된 객체 타입 사이의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 추적된다고 가정하면 외래 키 어트리뷰트가 null로 UPDATE되거나, 삭제 캐스케이드가 설정되어 있으면 관련 행도 삭제됩니다. 그러나 삭제된 객체와 관련된 행 자체가 수정될 수 있더라도, 플러시 자체의 범위 안에서는 작업에 관련된 **객체의 관계에 바인딩된 컬렉션이나 객체 참조에 아무 변경도 일어나지 않습니다**. 즉 객체가 관련 컬렉션의 구성원이었다면 그 컬렉션이 만료될 때까지 Python 쪽에 여전히 존재합니다. 마찬가지로 객체가 다른 객체에서 다대일이나 일대일로 참조되었다면, 그 객체도 만료될 때까지 참조가 그 객체에 남아 있습니다.

아래에서는 `Address` 객체를 삭제 대상으로 표시한 후 플러시를 한 뒤에도 부모 `User`와 연관된 컬렉션에 여전히 존재함을 보여 줍니다:

```python
>>> address = user.addresses[1]
>>> session.delete(address)
>>> session.flush()
>>> address in user.addresses
True
```

위의 세션이 커밋되면 모든 어트리뷰트가 만료됩니다. 다음에 `user.addresses`에 접근하면 컬렉션을 다시 로드하여 원하는 상태를 보여 줍니다:

```python
>>> session.commit()
>>> address in user.addresses
False
```

[`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 가로채어 이 만료를 자동으로 호출하는 레시피가 있습니다. [ExpireRelationshipOnFKChange](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/ExpireRelationshipOnFKChange)를 참고하세요. 그러나 컬렉션 안의 항목을 삭제할 때 일반적으로 쓰는 방법은 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 직접 사용하지 않고, 캐스케이드 동작을 사용하여 부모 컬렉션에서 객체를 제거한 결과로 삭제가 자동으로 호출되게 하는 것입니다. 아래 예와 같이 `delete-orphan` 캐스케이드가 이를 수행합니다:

```python
class User(Base):
    __tablename__ = "user"

    # ...

    addresses = relationship("Address", cascade="all, delete-orphan")

# ...

del user.addresses[1]
session.flush()
```

위에서 `User.addresses` 컬렉션에서 `Address` 객체를 제거하면, `delete-orphan` 캐스케이드는 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")에 전달하는 것과 같은 방식으로 `Address` 객체를 삭제 대상으로 표시하는 효과를 냅니다.

`delete-orphan` 캐스케이드는 다대일 관계나 일대일 관계에도 적용할 수 있습니다. 그러면 객체와 부모의 연관이 해제될 때 자동으로 삭제 대상으로도 표시됩니다. 다대일이나 일대일에 `delete-orphan` 캐스케이드를 사용하려면, 이 관련 객체를 다른 부모와 동시에 공유하지 않는다는 단언을 호출하는 추가 플래그 [`relationship.single_parent`](relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship")가 필요합니다:

```python
class User(Base):
    # ...

    preference = relationship(
        "Preference", cascade="all, delete-orphan", single_parent=True
    )
```

위에서 가상의 `Preference` 객체를 `User`에서 제거하면 플러시할 때 삭제됩니다:

```python
some_user.preference = None
session.flush()  # will delete the Preference object
```

더 보기

캐스케이드에 관한 자세한 내용은 [캐스케이드](#unitofwork-cascades)를 참고하세요.
