<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/quickstart.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 빠른 시작

기본적인 ORM 사용이 어떤 모습인지 빠르게 보고 싶은 신규 사용자를 위해, [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에서 사용하는 매핑과 예제를 줄인 형태를 소개합니다. 여기의 코드는 깨끗한 명령줄에서 그대로 실행할 수 있습니다.

이 섹션의 설명은 의도적으로 **매우 짧으므로**, 여기서 보여 주는 각 개념에 대한 훨씬 깊이 있는 설명은 전체 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)을 참고하세요.

버전 2.0에서 변경: ORM 빠른 시작은 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 비롯한 새로운 구성 요소를 사용하는 최신 [**PEP 484**](https://peps.python.org/pep-0484/) 인식 기능에 맞게 업데이트되었습니다. 마이그레이션 정보는 [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing) 섹션을 참고하세요.

## 모델 선언하기

여기서는 데이터베이스에서 쿼리할 구조를 이루는 모듈 수준의 구성 요소를 정의합니다. [선언적 매핑](mapping_styles.md#orm-declarative-mapping)이라고 하는 이 구조는 Python 객체 모델과, 특정 데이터베이스에 존재하거나 존재하게 될 실제 SQL 테이블을 기술하는 [데이터베이스 메타데이터](../glossary.md#term-database-metadata)를 한 번에 정의합니다:

```python
>>> from typing import List
>>> from typing import Optional
>>> from sqlalchemy import ForeignKey
>>> from sqlalchemy import String
>>> from sqlalchemy.orm import DeclarativeBase
>>> from sqlalchemy.orm import Mapped
>>> from sqlalchemy.orm import mapped_column
>>> from sqlalchemy.orm import relationship

>>> class Base(DeclarativeBase):
...     pass

>>> class User(Base):
...     __tablename__ = "user_account"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     name: Mapped[str] = mapped_column(String(30))
...     fullname: Mapped[Optional[str]]
...
...     addresses: Mapped[List["Address"]] = relationship(
...         back_populates="user", cascade="all, delete-orphan"
...     )
...
...     def __repr__(self) -> str:
...         return f"User(id={self.id!r}, name={self.name!r}, fullname={self.fullname!r})"

>>> class Address(Base):
...     __tablename__ = "address"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     email_address: Mapped[str]
...     user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
...
...     user: Mapped["User"] = relationship(back_populates="addresses")
...
...     def __repr__(self) -> str:
...         return f"Address(id={self.id!r}, email_address={self.email_address!r})"
```

매핑은 기반 클래스에서 시작합니다. 위에서는 `Base`라고 하며, [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스의 간단한 서브클래스를 만들어 생성합니다.

그런 다음 `Base`의 서브클래스를 만들어 개별 매핑된 클래스를 생성합니다. 매핑된 클래스는 보통 하나의 특정 데이터베이스 테이블을 가리키며, 그 이름은 클래스 수준 어트리뷰트 `__tablename__`으로 나타냅니다.

다음으로 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")라는 특수한 타입 애너테이션을 포함하는 어트리뷰트를 추가하여 테이블에 속하는 열을 선언합니다. 각 어트리뷰트의 이름은 데이터베이스 테이블에 속할 열에 대응합니다. 각 열의 데이터 타입은 먼저 각 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션과 연관된 Python 데이터 타입에서 가져옵니다. `int`는 `INTEGER`, `str`은 `VARCHAR`가 되는 식입니다. null 허용 여부는 `Optional[]`(또는 이와 동등한) 타입 수정자를 사용했는지에 따라 정해집니다. 더 구체적인 타입 정보는 위의 `User.name` 열에 사용한 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 데이터 타입처럼, 오른쪽의 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어에서 SQLAlchemy 타입 객체를 사용해 나타낼 수 있습니다. Python 타입과 SQL 타입의 연관은 [타입 애너테이션 맵](declarative_tables.md#orm-declarative-mapped-column-type-map)을 사용해 사용자 정의할 수 있습니다.

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어는 더 구체적인 사용자 정의가 필요한 모든 열 기반 어트리뷰트에 사용합니다. 이 지시어는 타입 정보 외에도 서버 기본값과, 기본 키 및 외래 키 소속 여부 같은 제약 조건 정보를 비롯해 데이터베이스 열의 구체적인 세부 사항을 나타내는 다양한 인수를 받습니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어는 SQLAlchemy Core가 데이터베이스 열을 나타내는 데 사용하는 SQLAlchemy [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 클래스가 받는 인수를 모두 포함하는 더 넓은 범위의 인수를 받습니다.

모든 ORM 매핑된 클래스에는 기본 키의 일부로 선언된 열이 적어도 하나 필요합니다. 보통 키에 속해야 하는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체에 [`Column.primary_key`](../core/metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 매개변수를 사용합니다. 위의 예에서는 `User.id` 열과 `Address.id` 열이 기본 키로 표시되어 있습니다.

문자열 테이블 이름과 열 선언 목록의 조합을 통틀어 SQLAlchemy에서는 [테이블 메타데이터](../glossary.md#term-table-metadata)라고 합니다. Core와 ORM 방식으로 테이블 메타데이터를 설정하는 방법은 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [데이터베이스 메타데이터로 작업하기](../tutorial/metadata.md#tutorial-working-with-metadata)에서 소개합니다. 위의 매핑은 [애너테이션이 지정된 선언적 테이블](declarative_tables.md#orm-declarative-mapped-column) 구성이라고 하는 것의 예입니다.

[`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")의 다른 변형도 사용할 수 있으며, 가장 흔한 것은 위에 나온 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소입니다. 열 기반 어트리뷰트와 달리 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 두 ORM 클래스 사이의 연결을 나타냅니다. 위의 예에서 `User.addresses`는 `User`를 `Address`에 연결하고, `Address.user`는 `Address`를 `User`에 연결합니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [ORM 관련 객체로 작업하기](../tutorial/orm_related_objects.md#tutorial-orm-related-objects)에서 소개합니다.

마지막으로 위의 예제 클래스에는 `__repr__()` 메서드가 있습니다. 필수는 아니지만 디버깅에 유용합니다. 데이터클래스를 사용하면 `__repr__()` 같은 메서드가 자동으로 생성되는 매핑된 클래스를 만들 수 있습니다. 데이터클래스 매핑에 관한 자세한 내용은 [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에 있습니다.

## Engine 만들기

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 새 데이터베이스 연결을 만들어 주는 **팩토리**이며, 빠르게 재사용할 수 있도록 [연결 풀](../core/pooling.md#pooling-toplevel) 안에 연결을 보관합니다. 학습 목적으로는 편의상 보통 메모리에만 존재하는 [SQLite](../dialects/sqlite.md#sqlite-toplevel) 데이터베이스를 사용합니다:

```python
>>> from sqlalchemy import create_engine
>>> engine = create_engine("sqlite://", echo=True)
```

팁

`echo=True` 매개변수는 연결이 내보내는 SQL을 표준 출력에 로깅하도록 지정합니다.

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 전체 소개는 [연결 수립하기 - Engine](../tutorial/engine.md#tutorial-engine)에서 시작합니다.

## CREATE TABLE DDL 내보내기

테이블 메타데이터와 엔진을 사용하면 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")이라는 메서드로 대상 SQLite 데이터베이스에 스키마를 한 번에 생성할 수 있습니다.

```pycon+sql
>>> Base.metadata.create_all(engine)
BEGIN (implicit)
PRAGMA main.table_...info("user_account")
...
PRAGMA main.table_...info("address")
...
CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR(30) NOT NULL,
    fullname VARCHAR,
    PRIMARY KEY (id)
)
...
CREATE TABLE address (
    id INTEGER NOT NULL,
    email_address VARCHAR NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(user_id) REFERENCES user_account (id)
)
...
COMMIT
```

방금 작성한 짧은 Python 코드에서 많은 일이 일어났습니다. Table 메타데이터에서 일어나는 일의 전체 개요는 튜토리얼의 [데이터베이스 메타데이터로 작업하기](../tutorial/metadata.md#tutorial-working-with-metadata)로 넘어가서 확인하세요.

## 객체 생성하고 영속화하기

이제 데이터베이스에 데이터를 삽입할 준비가 되었습니다. `User` 클래스와 `Address` 클래스의 인스턴스를 만들어 수행하며, 이 클래스에는 선언적 매핑 과정에서 자동으로 만들어진 `__init__()` 메서드가 이미 있습니다. 그런 다음 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용해 데이터베이스와 상호작용하는 [Session](../tutorial/dbapi_transactions.md#tutorial-executing-orm-session)이라는 객체로 인스턴스를 데이터베이스에 전달합니다. 여기서는 여러 객체를 한 번에 추가하기 위해 [`Session.add_all()`](session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all") 메서드를 사용합니다. [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드는 대기 중인 변경 사항을 데이터베이스에 [플러시](session_basics.md#session-flushing)한 다음 현재 데이터베이스 트랜잭션을 [커밋](session_basics.md#session-committing)하는 데 사용합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 동안에는 항상 트랜잭션이 진행 중입니다.

```pycon+sql
>>> from sqlalchemy.orm import Session

>>> with Session(engine) as session:
...     spongebob = User(
...         name="spongebob",
...         fullname="Spongebob Squarepants",
...         addresses=[Address(email_address="spongebob@sqlalchemy.org")],
...     )
...     sandy = User(
...         name="sandy",
...         fullname="Sandy Cheeks",
...         addresses=[
...             Address(email_address="sandy@sqlalchemy.org"),
...             Address(email_address="sandy@squirrelpower.org"),
...         ],
...     )
...     patrick = User(name="patrick", fullname="Patrick Star")
...
...     session.add_all([spongebob, sandy, patrick])
...
...     session.commit()
BEGIN (implicit)
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[...] ('spongebob', 'Spongebob Squarepants')
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[...] ('sandy', 'Sandy Cheeks')
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[...] ('patrick', 'Patrick Star')
INSERT INTO address (email_address, user_id) VALUES (?, ?) RETURNING id
[...] ('spongebob@sqlalchemy.org', 1)
INSERT INTO address (email_address, user_id) VALUES (?, ?) RETURNING id
[...] ('sandy@sqlalchemy.org', 2)
INSERT INTO address (email_address, user_id) VALUES (?, ?) RETURNING id
[...] ('sandy@squirrelpower.org', 2)
COMMIT
```

팁

위와 같이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 컨텍스트 관리자 방식으로, 즉 Python `with:` 문으로 사용하는 것이 좋습니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 활성 데이터베이스 리소스를 나타내므로 일련의 작업이 끝나면 닫히도록 하는 것이 좋습니다. 다음 섹션에서는 설명을 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 열어 둡니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만드는 기초는 [ORM Session으로 실행하기](../tutorial/dbapi_transactions.md#tutorial-executing-orm-session)에 있으며, 더 자세한 내용은 [Session 사용의 기초](session_basics.md#id1)에 있습니다.

이어서 [ORM 작업 단위 패턴으로 행 삽입하기](../tutorial/orm_data_manipulation.md#tutorial-inserting-orm)에서 여러 가지 기본적인 영속화 작업을 소개합니다.

## 간단한 SELECT

데이터베이스에 행이 있으니, 객체를 로드하기 위해 SELECT 문을 내보내는 가장 단순한 형태를 살펴보겠습니다. SELECT 문을 만들려면 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수로 새 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 만든 다음 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 호출합니다. ORM 객체를 쿼리할 때 자주 유용한 메서드는 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 메서드이며, 선택한 ORM 객체를 순회하는 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체를 반환합니다.

```pycon+sql
>>> from sqlalchemy import select

>>> session = Session(engine)

>>> stmt = select(User).where(User.name.in_(["spongebob", "sandy"]))

>>> for user in session.scalars(stmt):
...     print(user)
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name IN (?, ?)
[...] ('spongebob', 'sandy')
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
```

위의 쿼리는 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드로 WHERE 기준을 추가했고, SQL IN 연산자를 사용하기 위해 모든 SQLAlchemy 열 형태 구성 요소에 있는 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드도 사용했습니다.

객체와 개별 열을 선택하는 방법에 관한 자세한 내용은 [ORM 엔티티와 열 선택하기](../tutorial/data_select.md#tutorial-selecting-orm-entities)에 있습니다.

## JOIN을 사용하는 SELECT

한 번에 여러 테이블을 쿼리하는 일은 매우 흔하며, SQL에서는 주로 JOIN 키워드로 이를 수행합니다. [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드로 조인을 만듭니다.

```pycon+sql
>>> stmt = (
...     select(Address)
...     .join(Address.user)
...     .where(User.name == "sandy")
...     .where(Address.email_address == "sandy@sqlalchemy.org")
... )
>>> sandy_address = session.scalars(stmt).one()
SELECT address.id, address.email_address, address.user_id
FROM address JOIN user_account ON user_account.id = address.user_id
WHERE user_account.name = ? AND address.email_address = ?
[...] ('sandy', 'sandy@sqlalchemy.org')
>>> sandy_address
Address(id=2, email_address='sandy@sqlalchemy.org')
```

위의 쿼리는 AND로 자동으로 연결되는 여러 WHERE 기준과, SQLAlchemy 열 형태 객체를 사용해 “같음” 비교를 만드는 방법을 보여 줍니다. 이 비교는 재정의된 Python 메서드 [`ColumnOperators.__eq__()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__eq__ "sqlalchemy.sql.expression.ColumnOperators.__eq__")를 사용해 SQL 기준 객체를 만듭니다.

위의 개념에 관한 배경 설명은 [WHERE 절](../tutorial/data_select.md#tutorial-select-where-clause)와 [명시적인 FROM 절과 JOIN](../tutorial/data_select.md#tutorial-select-join)에 더 있습니다.

## 변경하기

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 ORM 매핑된 클래스 `User` 및 `Address`와 함께 객체에 일어나는 변경을 자동으로 추적하며, 그 결과 다음에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 플러시할 때 SQL 문이 실행됩니다. 아래에서는 “sandy”와 연관된 이메일 주소 하나를 변경하고, “patrick”의 행을 가져오는 SELECT를 내보낸 후 “patrick”에 새 이메일 주소도 추가합니다.

```pycon+sql
>>> stmt = select(User).where(User.name == "patrick")
>>> patrick = session.scalars(stmt).one()
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('patrick',)
>>> patrick.addresses.append(Address(email_address="patrickstar@sqlalchemy.org"))
SELECT address.id, address.email_address, address.user_id
FROM address
WHERE ? = address.user_id
[...] (3,)
>>> sandy_address.email_address = "sandy_cheeks@sqlalchemy.org"

>>> session.commit()
UPDATE address SET email_address=? WHERE address.id = ?
[...] ('sandy_cheeks@sqlalchemy.org', 2)
INSERT INTO address (email_address, user_id) VALUES (?, ?)
[...] ('patrickstar@sqlalchemy.org', 3)
COMMIT
```

`patrick.addresses`에 접근했을 때 SELECT가 실행된 것에 주목하세요. 이를 [지연 로드](../glossary.md#term-lazy-load)라고 합니다. SQL을 더 많이 또는 더 적게 사용하여 관련 항목에 접근하는 여러 방법의 배경 설명은 [로더 전략](../tutorial/orm_related_objects.md#tutorial-orm-loader-strategies)에서 소개합니다.

ORM 데이터 조작에 관한 자세한 안내는 [ORM을 사용한 데이터 조작](../tutorial/orm_data_manipulation.md#tutorial-orm-data-manipulation)에서 시작합니다.

## 몇 가지 삭제

모든 것에는 끝이 있기 마련이며, 데이터베이스 행 일부도 마찬가지입니다. 여기서는 서로 다른 두 가지 형태의 삭제를 간단히 보여 줍니다. 둘 다 구체적인 사용 사례에 따라 중요합니다.

먼저 “sandy” 사용자에게서 `Address` 객체 하나를 제거합니다. 다음에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 플러시할 때 그 행이 삭제됩니다. 이 동작은 매핑에서 구성한 [삭제 캐스케이드](cascades.md#cascade-delete)라는 것입니다. [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")을 사용해 기본 키로 `sandy` 객체를 얻은 다음 객체를 다룰 수 있습니다.

```pycon+sql
>>> sandy = session.get(User, 2)
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (2,)
>>> sandy.addresses.remove(sandy_address)
SELECT address.id, address.email_address, address.user_id
FROM address
WHERE ? = address.user_id
[...] (2,)
```

위의 마지막 SELECT는 `sandy_address` 멤버를 제거할 수 있도록 `sandy.addresses` 컬렉션을 로드하기 위해 진행된 [지연 로드](../glossary.md#term-lazy-load) 작업입니다. SQL을 이만큼 많이 내보내지 않고 이 일련의 작업을 수행하는 다른 방법도 있습니다.

[`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 메서드를 사용하면 트랜잭션을 커밋하지 않고 지금까지 변경하도록 설정된 내용에 대한 DELETE SQL을 내보낼 수 있습니다.

```pycon+sql
>>> session.flush()
DELETE FROM address WHERE address.id = ?
[...] (2,)
```

다음으로 “patrick” 사용자를 완전히 삭제합니다. 객체 자체를 최상위에서 삭제하려면 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드를 사용합니다. 이 메서드는 실제로 삭제를 수행하지 않고 다음 플러시 때 객체가 삭제되도록 설정합니다. 이 작업은 구성한 캐스케이드 옵션에 따라 관련 객체에도 [캐스케이드](../glossary.md#term-cascade)되며, 이 경우에는 관련 `Address` 객체에 적용됩니다.

```pycon+sql
>>> session.delete(patrick)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (3,)
SELECT address.id, address.email_address, address.user_id
FROM address
WHERE ? = address.user_id
[...] (3,)
```

이 경우 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드는 DELETE를 내보내지 않았는데도 두 개의 SELECT 문을 내보냈습니다. 이는 의외로 보일 수 있습니다. 메서드가 객체를 검사하려고 했을 때 `patrick` 객체가 [만료된(expired)](../glossary.md#term-expired) 상태였기 때문입니다. 마지막으로 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출했을 때 만료되었으며, 실행된 SQL은 새 트랜잭션에서 행을 다시 로드하기 위한 것이었습니다. 이 만료 동작은 선택 사항이며, 일반적인 사용에서는 잘 맞지 않는 상황에서 끄는 경우가 많습니다.

행이 삭제되는 것을 보여 주는 커밋은 다음과 같습니다.

```pycon+sql
>>> session.commit()
DELETE FROM address WHERE address.id = ?
[...] (4,)
DELETE FROM user_account WHERE user_account.id = ?
[...] (3,)
COMMIT
```

튜토리얼에서는 [작업 단위 패턴으로 ORM 객체 삭제하기](../tutorial/orm_data_manipulation.md#tutorial-orm-deleting)에서 ORM 삭제를 설명합니다. 객체 만료에 관한 배경 설명은 [만료 / 새로 고침](session_basics.md#session-expiring)에 있으며, 캐스케이드는 [캐스케이드](cascades.md#unitofwork-cascades)에서 깊이 있게 설명합니다.

## 위의 개념을 깊이 있게 배우기

신규 사용자에게는 위의 섹션이 정신없이 지나간 둘러보기였을 것입니다. 위의 각 단계에는 다루지 않은 중요한 개념이 많이 있습니다. 전체적인 모습을 빠르게 살펴보았으니, 이제 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)을 차근차근 따라 하면서 위에서 실제로 일어나는 일에 대한 탄탄한 실무 지식을 쌓기를 권합니다. 행운을 빕니다!
