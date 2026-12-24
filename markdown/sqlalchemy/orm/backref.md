<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/backref.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 레거시 ‘backref’ 관계 매개변수 사용하기

참고

[`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 키워드는 레거시로 간주해야 하며, 명시적인 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소와 함께 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용하는 것이 좋습니다. 개별 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하면, ORM 매핑된 두 클래스가 지연된 단계가 아니라 클래스를 구성할 때 처음부터 어트리뷰트를 포함한다는 점과, 모든 인수가 명시적이므로 구성이 더 간단하다는 점 등의 이점이 있습니다. SQLAlchemy 2.0의 새로운 [**PEP 484**](https://peps.python.org/pep-0484/) 기능도 동적 어트리뷰트 생성을 사용하는 대신 소스 코드에 어트리뷰트가 명시적으로 존재하는 것을 활용합니다.

더 보기

양방향 관계에 관한 일반적인 정보는 다음 섹션을 참고하세요.

[ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에서 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용한 양방향 관계 구성과 동작의 개요를 설명합니다.

[양방향 관계에서 save-update 캐스케이드의 동작](cascades.md#back-populates-cascade) - [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 캐스케이드 동작과 관련된 양방향 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 동작에 관한 참고 사항입니다.

[`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 [`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 키워드 인수를 사용하면 새 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 자동으로 생성되어 관련 클래스의 ORM 매핑에 자동으로 추가됩니다. 그런 다음 현재 구성 중인 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대한 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 구성에 배치되어, 두 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 서로를 참조하게 됩니다.

다음 예로 시작하겠습니다:

```python
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase, relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    addresses = relationship("Address", backref="user")

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    email = mapped_column(String)
    user_id = mapped_column(Integer, ForeignKey("user.id"))
```

위의 구성은 `User`에 `User.addresses`라는 `Address` 객체의 컬렉션을 설정합니다. 또한 `Address`에 부모 `User` 객체를 참조하는 `.user` 어트리뷰트를 설정합니다. [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용하면 다음과 동등합니다:

```python
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase, relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    addresses = relationship("Address", back_populates="user")

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    email = mapped_column(String)
    user_id = mapped_column(Integer, ForeignKey("user.id"))

    user = relationship("User", back_populates="addresses")
```

`User.addresses` 관계와 `Address.user` 관계는 이제 **양방향**으로 동작합니다. 즉 관계의 한쪽에서 일어난 변경이 다른 쪽에 영향을 줍니다. 이 동작의 예와 설명은 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects)에 있습니다.

## Backref 기본 인수

[`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship")는 완전히 새로운 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 생성하므로, 생성 과정은 기본적으로 원래 인수에 대응하는 인수를 새 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 포함하려고 합니다. 예를 들어 아래는 [사용자 정의 조인 조건](join_conditions.md#relationship-configure-joins)을 포함하면서 [`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 키워드도 포함하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")입니다:

```python
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase, relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    addresses = relationship(
        "Address",
        primaryjoin=(
            "and_(User.id==Address.user_id, Address.email.startswith('tony'))"
        ),
        backref="user",
    )

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    email = mapped_column(String)
    user_id = mapped_column(Integer, ForeignKey("user.id"))
```

“backref”가 생성될 때 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건도 새 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 복사됩니다:

```python
>>> print(User.addresses.property.primaryjoin)
"user".id = address.user_id AND address.email LIKE :email_1 || '%%'
>>>
>>> print(Address.user.property.primaryjoin)
"user".id = address.user_id AND address.email LIKE :email_1 || '%%'
>>>
```

옮겨질 수 있는 다른 인수로는 다대다 연관 테이블을 참조하는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수와 “조인” 인수인 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 및 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship")이 있습니다. “backref”는 반대쪽을 생성할 때 이 두 인수도 “뒤집어야” 한다는 것을 알 만큼 영리합니다.

## Backref 인수 지정하기

“backref”의 다른 많은 인수는 암시적이지 않으며, [`relationship.lazy`](relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship"), [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship"), [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship"), [`relationship.cascade_backrefs`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 같은 인수가 이에 해당합니다. 이 경우 문자열 대신 [`backref()`](relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수를 사용합니다. 이 함수는 새 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 생성될 때 전달될 특정 인수 집합을 저장합니다:

```python
# <other imports>
from sqlalchemy.orm import backref

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    addresses = relationship(
        "Address",
        backref=backref("user", lazy="joined"),
    )
```

위에서는 `Address.user` 쪽에만 `lazy="joined"` 지시어를 두었습니다. 이는 `Address`에 대한 쿼리를 수행할 때 `User` 엔티티로의 조인이 자동으로 이루어져, 반환되는 각 `Address`의 `.user` 어트리뷰트를 채워야 함을 나타냅니다. [`backref()`](relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수는 주어진 인수를, 이를 받는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 새로 만드는 관계에 적용할 추가 인수로 해석하는 형식으로 구성합니다.
