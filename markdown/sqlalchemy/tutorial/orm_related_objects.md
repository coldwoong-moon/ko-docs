<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/orm_related_objects.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [ORM을 사용한 데이터 조작](orm_data_manipulation.md) | 다음: [더 읽을거리](further_reading.md)

# ORM 관련 객체로 작업하기

이 섹션에서는 ORM의 필수 개념을 하나 더 다룹니다. 바로 다른 객체를 참조하는 매핑된 클래스와 ORM이 상호작용하는 방식입니다. [매핑된 클래스 선언하기](metadata.md#tutorial-declaring-mapped-classes) 섹션의 매핑된 클래스 예제에서는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이라는 구성 요소를 사용했습니다. 이 구성 요소는 서로 다른 두 매핑된 클래스 사이의 연결, 또는 매핑된 클래스에서 자기 자신으로 가는 연결을 정의하며, 후자를 **자기 참조(self-referential)** 관계라고 합니다.

[`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 기본 개념을 설명하기 위해, 먼저 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 매핑과 다른 지시어를 생략한 짧은 형태로 매핑을 다시 살펴보겠습니다.

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import relationship

class User(Base):
    __tablename__ = "user_account"

    # ... mapped_column() mappings

    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

class Address(Base):
    __tablename__ = "address"

    # ... mapped_column() mappings

    user: Mapped["User"] = relationship(back_populates="addresses")
```

위에서 `User` 클래스에는 `User.addresses` 어트리뷰트가, `Address` 클래스에는 `Address.user` 어트리뷰트가 있습니다. [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 타입 동작을 나타내는 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소와 함께, `User` 클래스와 `Address` 클래스에 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 사이의 테이블 관계를 검사하는 데 사용됩니다. `address` 테이블을 나타내는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 `user_account` 테이블을 참조하는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 있으므로, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 `User.addresses` 관계를 따라 `User` 클래스에서 `Address` 클래스로 가는 [일대다](../glossary.md#term-one-to-many) 관계가 있음을 명확히 파악할 수 있습니다. `user_account` 테이블의 특정한 한 행을 `address` 테이블의 여러 행이 참조할 수 있습니다.

모든 일대다 관계는 자연스럽게 반대 방향의 [다대일](../glossary.md#term-many-to-one) 관계에 대응하며, 이 경우에는 `Address.user`로 표시된 관계입니다. 위에서 두 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체에 서로의 이름을 가리키도록 설정된 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수는, 이 두 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 서로 보완하는 것으로 간주해야 함을 나타냅니다. 이것이 어떻게 작용하는지는 다음 섹션에서 볼 수 있습니다.

## 관계의 영속화와 로드

먼저 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 객체의 인스턴스에 어떤 일을 하는지 살펴보겠습니다. 새 `User` 객체를 만들고 `.addresses` 요소에 접근하면 Python 리스트가 있는 것을 볼 수 있습니다:

```pycon+sql
>>> u1 = User(name="pkrabs", fullname="Pearl Krabs")
>>> u1.addresses
[]
```

이 객체는 Python `list`의 SQLAlchemy 전용 버전으로, 변경 사항을 추적하고 그에 반응하는 기능이 있습니다. 객체에 할당한 적이 없는데도 어트리뷰트에 접근했을 때 컬렉션이 자동으로 나타났습니다. 이는 [ORM 작업 단위 패턴으로 행 삽입하기](orm_data_manipulation.md#tutorial-inserting-orm)에서 언급한 동작, 즉 값을 명시적으로 할당하지 않은 열 기반 어트리뷰트가 Python의 일반적인 동작처럼 `AttributeError`를 일으키지 않고 자동으로 `None`으로 표시되는 동작과 비슷합니다.

`u1` 객체는 아직 [일시적(transient)](../glossary.md#term-transient) 상태이고 `u1.addresses`에서 얻은 `list`도 변경(즉 추가나 확장)되지 않았으므로, 아직 실제로 객체와 연관되지는 않았습니다. 그러나 변경하면 `User` 객체 상태의 일부가 됩니다.

이 컬렉션은 `Address` 클래스 전용이며, 이 안에 영속화할 수 있는 유일한 Python 객체 타입입니다. `list.append()` 메서드로 `Address` 객체를 추가할 수 있습니다:

```pycon+sql
>>> a1 = Address(email_address="pearl.krabs@gmail.com")
>>> u1.addresses.append(a1)
```

이 시점에서 `u1.addresses` 컬렉션에는 예상대로 새 `Address` 객체가 들어 있습니다:

```pycon+sql
>>> u1.addresses
[Address(id=None, email_address='pearl.krabs@gmail.com')]
```

`Address` 객체를 `u1` 인스턴스의 `User.addresses` 컬렉션과 연관시키면서 또 다른 동작도 일어났습니다. `User.addresses` 관계가 `Address.user` 관계와 동기화되어, `User` 객체에서 `Address` 객체로 이동할 수 있을 뿐 아니라 `Address` 객체에서 “부모” `User` 객체로 되돌아갈 수도 있게 된 것입니다:

```pycon+sql
>>> a1.user
User(id=None, name='pkrabs', fullname='Pearl Krabs')
```

이 동기화는 두 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체 사이에 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수를 사용한 결과로 일어났습니다. 이 매개변수는 보완적인 어트리뷰트 할당 / 리스트 변경이 일어나야 하는 다른 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 이름을 지정합니다. 반대 방향으로도 똑같이 잘 동작합니다. 즉 또 다른 `Address` 객체를 만들고 그 `Address.user` 어트리뷰트에 할당하면, 그 `Address`는 해당 `User` 객체의 `User.addresses` 컬렉션에 속하게 됩니다:

```pycon+sql
>>> a2 = Address(email_address="pearl@aol.com", user=u1)
>>> u1.addresses
[Address(id=None, email_address='pearl.krabs@gmail.com'), Address(id=None, email_address='pearl@aol.com')]
```

여기서는 `Address` 생성자에서 `user` 매개변수를 키워드 인수로 사용했습니다. 이는 `Address` 클래스에 선언된 다른 매핑된 어트리뷰트와 똑같이 받아들여집니다. 나중에 `Address.user` 어트리뷰트에 할당하는 것과 동등합니다:

```pycon+sql
# equivalent effect as a2 = Address(user=u1)
>>> a2.user = u1
```

### Session으로 객체 캐스케이드하기

이제 메모리에서 양방향 구조로 연관된 하나의 `User` 객체와 두 개의 `Address` 객체가 있습니다. 그러나 앞의 [ORM 작업 단위 패턴으로 행 삽입하기](orm_data_manipulation.md#tutorial-inserting-orm)에서 언급했듯이, 이 객체들은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 연관될 때까지 [일시적(transient)](../glossary.md#term-transient) 상태에 있다고 합니다.

아직 진행 중인 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 활용하여 주도하는 `User` 객체에 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드를 적용하면, 관련 `Address` 객체도 같은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가되는 것을 볼 수 있습니다:

```pycon+sql
>>> session.add(u1)
>>> u1 in session
True
>>> a1 in session
True
>>> a2 in session
True
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 `User` 객체를 받고 `User.addresses` 관계를 따라가 관련 `Address` 객체를 찾는 위의 동작을 **save-update 캐스케이드**라고 하며, ORM 레퍼런스 문서의 [캐스케이드](../orm/cascades.md#unitofwork-cascades)에서 자세히 설명합니다.

세 객체는 이제 [대기(pending)](../glossary.md#term-pending) 상태입니다. 즉 INSERT 작업의 대상이 될 준비가 되었지만 아직 진행되지는 않았습니다. 세 객체 모두 아직 기본 키가 할당되지 않았습니다. 또한 `a1` 객체와 `a2` 객체에는 `user_account.id` 열을 참조하는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 가리키는 `user_id` 어트리뷰트가 있습니다. 객체가 아직 실제 데이터베이스 행과 연관되지 않았으므로 이 어트리뷰트도 `None`입니다:

```pycon+sql
>>> print(u1.id)
None
>>> print(a1.user_id)
None
```

바로 이 단계에서 작업 단위 과정이 제공하는 매우 큰 유용성을 볼 수 있습니다. [INSERT는 보통 “values” 절을 자동으로 생성합니다](data_insert.md#tutorial-core-insert-values-clause) 섹션에서는 `address.user_id` 열을 `user_account` 행의 열과 자동으로 연관시키기 위해 정교한 구문을 사용하여 `user_account` 테이블과 `address` 테이블에 행을 삽입했습니다. 또한 `address`의 행은 `user_id` 열의 값을 위해 `user_account`의 부모 행에 **의존**하므로, `address` 행보다 `user_account` 행의 INSERT를 먼저 내보내야 했습니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하면 이 모든 번거로운 일이 대신 처리되며, 가장 완고한 SQL 순수주의자도 INSERT, UPDATE, DELETE 문의 자동화에서 이점을 얻을 수 있습니다. [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")으로 트랜잭션을 커밋하면 모든 단계가 올바른 순서로 호출되고, 새로 생성된 `user_account` 행의 기본 키가 `address.user_id` 열에 적절히 적용됩니다.

```pycon+sql
>>> session.commit()
INSERT INTO user_account (name, fullname) VALUES (?, ?)
[...] ('pkrabs', 'Pearl Krabs')
INSERT INTO address (email_address, user_id) VALUES (?, ?) RETURNING id
[... (insertmanyvalues) 1/2 (ordered; batch not supported)] ('pearl.krabs@gmail.com', 6)
INSERT INTO address (email_address, user_id) VALUES (?, ?) RETURNING id
[insertmanyvalues 2/2 (ordered; batch not supported)] ('pearl@aol.com', 6)
COMMIT
```

## 관계 로드하기

마지막 단계에서 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출하여 트랜잭션에 COMMIT을 내보냈고, [`Session.commit.expire_on_commit`](../orm/session_api.md#sqlalchemy.orm.Session.commit.params.expire_on_commit "sqlalchemy.orm.Session.commit")에 따라 모든 객체가 만료되어 다음 트랜잭션에서 새로 고쳐집니다.

다음에 이 객체의 어트리뷰트에 접근하면 행의 기본 어트리뷰트에 대한 SELECT가 실행되는 것을 볼 수 있습니다. 예를 들어 `u1` 객체에 새로 생성된 기본 키를 볼 때입니다.

```pycon+sql
>>> u1.id
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (6,)
6
```

이제 `u1` `User` 객체에는 영속적인 컬렉션 `User.addresses`가 있으며 여기에도 접근할 수 있습니다. 이 컬렉션은 `address` 테이블의 추가 행 집합으로 이루어지므로, 이 컬렉션에 접근하면 객체를 가져오기 위해 다시 [지연 로드](../glossary.md#term-lazy-load)가 실행되는 것을 볼 수 있습니다.

```pycon+sql
>>> u1.addresses
SELECT address.id, address.email_address, address.user_id
FROM address
WHERE ? = address.user_id
[...] (6,)
[Address(id=4, email_address='pearl.krabs@gmail.com'), Address(id=5, email_address='pearl@aol.com')]
```

SQLAlchemy ORM의 컬렉션과 관련 어트리뷰트는 메모리에 유지됩니다. 컬렉션이나 어트리뷰트가 채워지면 그것이 [만료될(expired)](../glossary.md#term-expired) 때까지 더 이상 SQL이 실행되지 않습니다. `u1.addresses`에 다시 접근하거나 항목을 추가하고 제거해도 새로운 SQL 호출이 발생하지 않습니다:

```pycon+sql
>>> u1.addresses
[Address(id=4, email_address='pearl.krabs@gmail.com'), Address(id=5, email_address='pearl@aol.com')]
```

지연 로딩이 일으키는 로드는 최적화를 위한 명시적인 조치를 취하지 않으면 금방 비용이 커질 수 있지만, 지연 로딩의 연결망은 적어도 중복 작업을 하지 않도록 꽤 잘 최적화되어 있습니다. `u1.addresses` 컬렉션이 새로 고쳐졌을 때, [아이덴티티 맵](../glossary.md#term-identity-map)에 따라 그 안의 객체는 사실 지금까지 다룬 `a1` 및 `a2` 객체와 같은 `Address` 인스턴스입니다. 따라서 이 객체 그래프의 모든 어트리뷰트 로드가 끝났습니다:

```pycon+sql
>>> a1
Address(id=4, email_address='pearl.krabs@gmail.com')
>>> a2
Address(id=5, email_address='pearl@aol.com')
```

관계가 어떻게 로드되는지, 또는 로드되지 않는지는 그 자체로 하나의 큰 주제입니다. 이러한 개념에 대한 추가 소개는 이 섹션 뒷부분의 [로더 전략](#tutorial-orm-loader-strategies)에 있습니다.

## 쿼리에서 관계 사용하기

앞 섹션에서는 **매핑된 클래스의 인스턴스**, 즉 위의 `User` 클래스와 `Address` 클래스의 인스턴스인 `u1`, `a1`, `a2`로 작업할 때 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 동작을 소개했습니다. 이 섹션에서는 **매핑된 클래스의 클래스 수준 동작**에 적용되는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 동작을 소개합니다. 여기서 이 구성 요소는 여러 방식으로 SQL 쿼리 구성을 자동화하는 데 도움을 줍니다.

### 관계를 사용해 조인하기

[명시적인 FROM 절과 JOIN](data_select.md#tutorial-select-join) 섹션과 [ON 절 설정하기](data_select.md#tutorial-select-join-onclause) 섹션에서는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드로 SQL JOIN 절을 구성하는 방법을 소개했습니다. 테이블을 조인하는 방법을 기술하기 위해, 이 메서드는 두 테이블을 연결하는 모호하지 않은 단일 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 테이블 메타데이터 구조 안에 있는지를 바탕으로 ON 절을 **추론**하거나, 특정 ON 절을 나타내는 명시적인 SQL 표현식 구성 요소를 받을 수 있습니다.

ORM 엔티티를 사용할 때는 조인의 ON 절을 설정하는 데 도움이 되는 메커니즘이 하나 더 있습니다. 바로 [매핑된 클래스 선언하기](metadata.md#tutorial-declaring-mapped-classes)에서 본 것처럼 사용자 매핑에 설정한 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체를 활용하는 것입니다. [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대응하는 클래스 바인딩 어트리뷰트를 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 **단일 인수**로 전달하면 조인의 오른쪽과 ON 절을 한 번에 나타냅니다:

```pycon+sql
>>> print(select(Address.email_address).select_from(User).join(User.addresses))
SELECT address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

매핑에 ORM [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 있더라도, ON 절을 지정하지 않으면 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")이나 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")은 이를 ON 절을 추론하는 데 사용하지 않습니다. 즉 ON 절 없이 `User`에서 `Address`로 조인할 때 동작하는 이유는 `User` 클래스와 `Address` 클래스의 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체 때문이 아니라, 매핑된 두 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 사이의 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 때문입니다:

```pycon+sql
>>> print(select(Address.email_address).join_from(User, Address))
SELECT address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

[`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소와 함께 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 및 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")을 사용하는 더 많은 예는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [조인](../orm/queryguide/select.md#orm-queryguide-joins) 섹션을 참고하세요.

더 보기

[ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [조인](../orm/queryguide/select.md#orm-queryguide-joins)

### 관계 WHERE 연산자

[`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에는 문의 WHERE 절을 구성할 때 보통 유용한 몇 가지 SQL 생성 도우미가 더 있습니다. [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [관계 WHERE 연산자](../orm/queryguide/select.md#orm-queryguide-relationship-operators) 섹션을 참고하세요.

더 보기

[ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [관계 WHERE 연산자](../orm/queryguide/select.md#orm-queryguide-relationship-operators)

## 로더 전략

[관계 로드하기](#tutorial-loading-relationships) 섹션에서는 매핑된 객체의 인스턴스로 작업할 때, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 매핑된 어트리뷰트에 접근하면 기본적으로 컬렉션이 채워져 있지 않은 경우 그 컬렉션에 있어야 할 객체를 로드하기 위해 [지연 로드](../glossary.md#term-lazy-load)가 실행된다는 개념을 소개했습니다.

지연 로딩은 가장 유명한 ORM 패턴 중 하나이면서 가장 논란이 많은 패턴이기도 합니다. 메모리에 있는 수십 개의 ORM 객체가 각각 로드되지 않은 소수의 어트리뷰트를 참조하면, 이 객체를 일상적으로 조작하는 것만으로도 많은 추가 쿼리가 생겨나 누적될 수 있습니다([N 더하기 1 문제](../glossary.md#term-N-plus-one-problem)라고도 합니다). 설상가상으로 이 쿼리는 암시적으로 실행됩니다. 이러한 암시적 쿼리는 눈에 띄지 않을 수 있고, 사용할 수 있는 데이터베이스 트랜잭션이 더 이상 없을 때 시도되면 오류를 일으킬 수 있으며, [asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 같은 다른 동시성 패턴을 사용할 때는 아예 동작하지 않습니다.

동시에 지연 로딩은, 사용 중인 동시성 방식과 호환되고 달리 문제를 일으키지 않는다면 매우 인기 있고 유용한 패턴입니다. 이런 이유로 SQLAlchemy의 ORM은 이 로딩 동작을 제어하고 최적화할 수 있도록 하는 데 큰 비중을 둡니다.

무엇보다도 ORM 지연 로딩을 효과적으로 사용하는 첫 단계는 **애플리케이션을 테스트하고, SQL 에코를 켜고, 실행되는 SQL을 지켜보는 것**입니다. 훨씬 더 효율적으로 하나로 합칠 수 있을 것 같은 중복된 SELECT 문이 많거나, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [분리된(detached)](../glossary.md#term-detached) 객체에 대해 부적절하게 로드가 일어난다면, 그때가 **로더 전략** 사용을 검토할 시점입니다.

로더 전략은 [`Select.options()`](../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 메서드를 사용해 SELECT 문과 연관시킬 수 있는 객체로 나타냅니다. 예를 들면 다음과 같습니다.

```python
for user_obj in session.execute(
    select(User).options(selectinload(User.addresses))
).scalars():
    user_obj.addresses  # access addresses collection already loaded
```

[`relationship.lazy`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 옵션을 사용해 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 기본값으로 구성할 수도 있습니다. 예를 들면 다음과 같습니다.

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import relationship

class User(Base):
    __tablename__ = "user_account"

    addresses: Mapped[List["Address"]] = relationship(
        back_populates="user", lazy="selectin"
    )
```

각 로더 전략 객체는 문에 어떤 정보를 추가하며, 이 정보는 나중에 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 여러 어트리뷰트에 접근할 때 이를 어떻게 로드하고 동작시킬지 결정하는 데 사용됩니다.

아래 섹션에서는 가장 많이 사용되는 로더 전략 몇 가지를 소개합니다.

더 보기

[관계 로딩 기법](../orm/queryguide/relationships.md#loading-toplevel)의 두 섹션:

- [매핑 시점에 로더 전략 구성하기](../orm/queryguide/relationships.md#relationship-lazy-option) - [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 전략을 구성하는 방법에 관한 세부 사항
- [로더 옵션을 사용한 관계 로딩](../orm/queryguide/relationships.md#relationship-loader-options) - 쿼리 시점의 로더 전략을 사용하는 방법에 관한 세부 사항

### Selectin 로드

최신 SQLAlchemy에서 가장 유용한 로더는 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 옵션입니다. 이 옵션은 관련 컬렉션을 참조하는 객체 집합에서 발생하는 가장 흔한 형태의 “N 더하기 1” 문제를 해결합니다. [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")는 일련의 객체 전체에 대한 특정 컬렉션이 단일 쿼리로 미리 로드되도록 합니다. 이를 위해 대부분의 경우 JOIN이나 서브쿼리를 도입하지 않고 관련 테이블에 대해서만 실행할 수 있는 SELECT 형식을 사용하며, 컬렉션이 아직 로드되지 않은 부모 객체에 대해서만 쿼리합니다. 아래에서는 모든 `User` 객체와 관련된 모든 `Address` 객체를 로드하여 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 보여 줍니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소로 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 한 번만 호출하지만, 데이터베이스에 접근할 때는 사실 두 개의 SELECT 문이 실행되며, 두 번째 문은 관련 `Address` 객체를 가져오기 위한 것입니다.

```pycon+sql
>>> from sqlalchemy.orm import selectinload
>>> stmt = select(User).options(selectinload(User.addresses)).order_by(User.id)
>>> for row in session.execute(stmt):
...     print(
...         f"{row.User.name}  ({', '.join(a.email_address for a in row.User.addresses)})"
...     )
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account ORDER BY user_account.id
[...] ()
SELECT address.user_id, address.id, address.email_address
FROM address
WHERE address.user_id IN (?, ?, ?, ?, ?, ?)
[...] (1, 2, 3, 4, 5, 6)
spongebob  (spongebob@sqlalchemy.org)
sandy  (sandy@sqlalchemy.org, sandy@squirrelpower.org)
patrick  ()
squidward  ()
ehkrabs  ()
pkrabs  (pearl.krabs@gmail.com, pearl@aol.com)
```

더 보기

[select IN 로딩](../orm/queryguide/relationships.md#selectin-eager-loading) - [관계 로딩 기법](../orm/queryguide/relationships.md#loading-toplevel)의 섹션

### 조인 로드

[`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 즉시 로드 전략은 SQLAlchemy에서 가장 오래된 즉시 로더입니다. 데이터베이스에 전달되는 SELECT 문에 JOIN(옵션에 따라 외부 조인 또는 내부 조인일 수 있습니다)을 추가하여 관련 객체를 함께 로드합니다.

[`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 전략은 관련된 다대일 객체를 로드하는 데 가장 적합합니다. 어차피 가져올 기본 엔티티 행에 열만 추가하면 되기 때문입니다. 효율을 더 높이기 위해 [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload") 옵션도 받으며, 모든 `Address` 객체에 연관된 `User`가 있음을 아는 아래와 같은 경우 외부 조인 대신 내부 조인을 사용할 수 있습니다.

```pycon+sql
>>> from sqlalchemy.orm import joinedload
>>> stmt = (
...     select(Address)
...     .options(joinedload(Address.user, innerjoin=True))
...     .order_by(Address.id)
... )
>>> for row in session.execute(stmt):
...     print(f"{row.Address.email_address} {row.Address.user.name}")
SELECT address.id, address.email_address, address.user_id, user_account_1.id AS id_1,
user_account_1.name, user_account_1.fullname
FROM address
JOIN user_account AS user_account_1 ON user_account_1.id = address.user_id
ORDER BY address.id
[...] ()
spongebob@sqlalchemy.org spongebob
sandy@sqlalchemy.org sandy
sandy@squirrelpower.org sandy
pearl.krabs@gmail.com pkrabs
pearl@aol.com pkrabs
```

[`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")는 컬렉션, 즉 일대다 관계에서도 동작합니다. 그러나 관련 항목마다 기본 행을 재귀적으로 곱해 늘리는 효과가 있어서, 중첩된 컬렉션이나 큰 컬렉션에서는 결과 집합으로 전송되는 데이터의 양이 자릿수 단위로 증가합니다. 따라서 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 다른 옵션과 비교하여 사용 여부를 사례별로 평가해야 합니다.

바깥쪽 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문의 WHERE 및 ORDER BY 기준은 **joinedload()가 렌더링한 테이블을 대상으로 하지 않는다**는 점이 중요합니다. 위의 SQL에서 `user_account` 테이블에 **익명 별칭**이 적용되어 쿼리에서 직접 지정할 수 없음을 볼 수 있습니다. 이 개념은 [조인된 즉시 로딩의 원리](../orm/queryguide/relationships.md#zen-of-eager-loading) 섹션에서 더 자세히 설명합니다.

팁

일반적인 경우 다대일에서는 “N 더하기 1” 문제가 훨씬 덜 발생하므로 다대일 즉시 로드가 필요하지 않은 경우가 많다는 점도 중요합니다. 많은 `Address` 객체가 각각 같은 `User`를 참조하는 것처럼 많은 객체가 모두 같은 관련 객체를 참조할 때, 일반적인 지연 로딩을 사용하면 그 `User` 객체에 대해 SQL이 한 번만 실행됩니다. 지연 로드 루틴은 가능하면 SQL을 실행하지 않고 현재 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 기본 키로 관련 객체를 찾습니다.

더 보기

[조인된 즉시 로딩](../orm/queryguide/relationships.md#joined-eager-loading) - [관계 로딩 기법](../orm/queryguide/relationships.md#loading-toplevel)의 섹션

### 명시적 조인 + 즉시 로드

[`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 같은 메서드로 JOIN을 렌더링하여 `user_account` 테이블에 조인하면서 `Address` 행을 로드하는 경우, 그 JOIN을 활용하여 반환되는 각 `Address` 객체의 `Address.user` 어트리뷰트 내용을 즉시 로드할 수도 있습니다. 이는 본질적으로 “조인 즉시 로딩”을 사용하되 JOIN을 직접 렌더링하는 것입니다. 이 흔한 사용 사례는 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션으로 구현합니다. 이 옵션은 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 매우 비슷하지만, JOIN을 직접 설정했다고 가정하고 COLUMNS 절의 추가 열을 반환되는 각 객체의 관련 어트리뷰트에 로드해야 함만을 나타냅니다. 예를 들면 다음과 같습니다.

```pycon+sql
>>> from sqlalchemy.orm import contains_eager
>>> stmt = (
...     select(Address)
...     .join(Address.user)
...     .where(User.name == "pkrabs")
...     .options(contains_eager(Address.user))
...     .order_by(Address.id)
... )
>>> for row in session.execute(stmt):
...     print(f"{row.Address.email_address} {row.Address.user.name}")
SELECT user_account.id, user_account.name, user_account.fullname,
address.id AS id_1, address.email_address, address.user_id
FROM address JOIN user_account ON user_account.id = address.user_id
WHERE user_account.name = ? ORDER BY address.id
[...] ('pkrabs',)
pearl.krabs@gmail.com pkrabs
pearl@aol.com pkrabs
```

위에서는 `user_account.name`으로 행을 필터링하는 동시에 `user_account`의 행을 반환되는 행의 `Address.user` 어트리뷰트로 로드했습니다. [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 따로 적용했다면 불필요하게 두 번 조인하는 SQL 쿼리가 나왔을 것입니다:

```pycon+sql
>>> stmt = (
...     select(Address)
...     .join(Address.user)
...     .where(User.name == "pkrabs")
...     .options(joinedload(Address.user))
...     .order_by(Address.id)
... )
>>> print(stmt)  # SELECT has a JOIN and LEFT OUTER JOIN unnecessarily
SELECT address.id, address.email_address, address.user_id,
user_account_1.id AS id_1, user_account_1.name, user_account_1.fullname
FROM address JOIN user_account ON user_account.id = address.user_id
LEFT OUTER JOIN user_account AS user_account_1 ON user_account_1.id = address.user_id
WHERE user_account.name = :name_1 ORDER BY address.id
```

더 보기

[관계 로딩 기법](../orm/queryguide/relationships.md#loading-toplevel)의 두 섹션:

- [조인된 즉시 로딩의 원리](../orm/queryguide/relationships.md#zen-of-eager-loading) - 위의 문제를 자세히 설명합니다.
- [명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](../orm/queryguide/relationships.md#contains-eager) - [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 사용하기

### Raiseload

언급할 만한 로더 전략이 하나 더 있는데, 바로 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")입니다. 이 옵션은 보통 지연 로드가 될 작업이 대신 오류를 일으키게 하여 애플리케이션에서 [N 더하기 1 문제](../glossary.md#term-N-plus-one-problem)가 아예 생기지 않도록 완전히 차단하는 데 사용합니다. [`raiseload.sql_only`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload.params.sql_only "sqlalchemy.orm.raiseload") 옵션으로 제어하는 두 가지 변형이 있어, SQL이 필요한 지연 로드만 차단하거나 현재 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")만 조회하면 되는 작업을 포함한 모든 “로드” 작업을 차단할 수 있습니다.

[`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 사용하는 한 가지 방법은 [`relationship.lazy`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship")를 `"raise_on_sql"` 값으로 설정하여 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 자체에 구성하는 것입니다. 그러면 특정 매핑에서 특정 관계는 절대로 SQL을 실행하려고 하지 않습니다.

```pycon+sql
>>> from sqlalchemy.orm import Mapped
>>> from sqlalchemy.orm import relationship

>>> class User(Base):
...     __tablename__ = "user_account"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     addresses: Mapped[List["Address"]] = relationship(
...         back_populates="user", lazy="raise_on_sql"
...     )

>>> class Address(Base):
...     __tablename__ = "address"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
...     user: Mapped["User"] = relationship(back_populates="addresses", lazy="raise_on_sql")
```

이런 매핑을 사용하면 애플리케이션의 지연 로딩이 차단되며, 특정 쿼리에서 로더 전략을 지정해야 함을 알 수 있습니다:

```pycon+sql
>>> u1 = session.execute(select(User)).scalars().first()
SELECT user_account.id FROM user_account
[...] ()
>>> u1.addresses
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'User.addresses' is not available due to lazy='raise_on_sql'
```

이 예외는 이 컬렉션을 미리 로드해야 함을 나타냅니다:

```pycon+sql
>>> u1 = (
...     session.execute(select(User).options(selectinload(User.addresses)))
...     .scalars()
...     .first()
... )
SELECT user_account.id
FROM user_account
[...] ()
SELECT address.user_id, address.id
FROM address
WHERE address.user_id IN (?, ?, ?, ?, ?, ?)
[...] (1, 2, 3, 4, 5, 6)
```

`lazy="raise_on_sql"` 옵션은 다대일 관계에 대해서도 영리하게 동작하려고 합니다. 위에서 `Address` 객체의 `Address.user` 어트리뷰트가 로드되지 않았더라도 그 `User` 객체가 같은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 로컬로 있다면 “raiseload” 전략은 오류를 일으키지 않습니다.

더 보기

[raiseload로 원하지 않는 지연 로드 방지하기](../orm/queryguide/relationships.md#prevent-lazy-with-raiseload) - [관계 로딩 기법](../orm/queryguide/relationships.md#loading-toplevel)의 섹션

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [더 읽을거리](further_reading.md)
