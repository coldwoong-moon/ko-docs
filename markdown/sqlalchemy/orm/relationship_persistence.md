<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/relationship_persistence.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 특수한 관계 영속화 패턴

## 자기 자신을 가리키는 행 / 서로 의존하는 행

이는 행을 올바르게 채우기 위해 relationship()이 INSERT와 두 번째 UPDATE를 수행해야 하는(반대로 외래 키 제약 조건을 위반하지 않고 삭제하기 위해 UPDATE와 DELETE를 수행해야 하는) 매우 특수한 경우입니다. 사용 사례는 다음 두 가지입니다.

- 테이블에 자기 자신을 가리키는 외래 키가 있고, 한 행이 자신의 기본 키를 가리키는 외래 키 값을 갖는 경우입니다.
- 두 테이블에 각각 상대 테이블을 참조하는 외래 키가 있고, 각 테이블의 행이 서로를 참조하는 경우입니다.

예를 들면 다음과 같습니다.

```text
          user
---------------------------------
user_id    name   related_user_id
   1       'ed'          1
```

또는 다음과 같습니다.

```text
             widget                                                  entry
-------------------------------------------             ---------------------------------
widget_id     name        favorite_entry_id             entry_id      name      widget_id
   1       'somewidget'          5                         5       'someentry'     1
```

첫 번째 경우 행이 자기 자신을 가리킵니다. 기술적으로 PostgreSQL이나 Oracle Database처럼 시퀀스를 사용하는 데이터베이스는 이전에 생성한 값을 사용하여 행을 한 번에 INSERT할 수 있지만, 자동 증가 방식의 기본 키 식별자에 의존하는 데이터베이스는 그럴 수 없습니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 플러시 중에 항상 “부모/자식” 모델로 행을 채운다고 가정하므로, 기본 키/외래 키 열을 직접 채우지 않는 한 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 두 개의 문을 사용해야 합니다.

두 번째 경우 “widget” 행은 이를 참조하는 “entry” 행보다 먼저 삽입되어야 하지만, 그 “widget” 행의 “favorite_entry_id” 열은 “entry” 행이 생성될 때까지 설정할 수 없습니다. 이 경우 보통 두 개의 INSERT 문만으로는 “widget” 행과 “entry” 행을 삽입할 수 없으며, 외래 키 제약 조건을 충족하려면 UPDATE를 수행해야 합니다. 예외는 외래 키가 “커밋까지 지연됨”(일부 데이터베이스가 지원하는 기능)으로 구성되어 있고 식별자를 직접 채운 경우입니다(이 역시 본질적으로 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 우회합니다).

보조 UPDATE 문을 사용하려면 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.post_update`](relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship") 옵션을 사용합니다. 이 옵션은 두 행이 모두 INSERT된 후 UPDATE 문을 사용하여 두 행 사이의 연결을 만들도록 지정합니다. 또한 DELETE를 내보내기 전에 UPDATE로 행 사이의 연관을 해제합니다. 이 플래그는 관계 중 *하나*에만 두어야 하며, 다대일 쪽에 두는 것이 좋습니다. 아래에서는 두 개의 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 구성 요소를 포함한 완전한 예를 보여 줍니다:

```python
from sqlalchemy import Integer, ForeignKey
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Entry(Base):
    __tablename__ = "entry"
    entry_id = mapped_column(Integer, primary_key=True)
    widget_id = mapped_column(Integer, ForeignKey("widget.widget_id"))
    name = mapped_column(String(50))

class Widget(Base):
    __tablename__ = "widget"

    widget_id = mapped_column(Integer, primary_key=True)
    favorite_entry_id = mapped_column(
        Integer, ForeignKey("entry.entry_id", name="fk_favorite_entry")
    )
    name = mapped_column(String(50))

    entries = relationship(Entry, primaryjoin=widget_id == Entry.widget_id)
    favorite_entry = relationship(
        Entry, primaryjoin=favorite_entry_id == Entry.entry_id, post_update=True
    )
```

위의 구성에 대한 구조가 플러시되면, “favorite_entry_id” 값을 제외한 “widget” 행이 INSERT되고, 이어서 부모 “widget” 행을 참조하는 모든 “entry” 행이 INSERT된 다음, UPDATE 문이 “widget” 테이블의 “favorite_entry_id” 열을 채웁니다(현재는 한 번에 한 행씩 처리합니다).

```pycon+sql
>>> w1 = Widget(name="somewidget")
>>> e1 = Entry(name="someentry")
>>> w1.favorite_entry = e1
>>> w1.entries = [e1]
>>> session.add_all([w1, e1])
>>> session.commit()
BEGIN (implicit)
INSERT INTO widget (favorite_entry_id, name) VALUES (?, ?)
(None, 'somewidget')
INSERT INTO entry (widget_id, name) VALUES (?, ?)
(1, 'someentry')
UPDATE widget SET favorite_entry_id=? WHERE widget.widget_id = ?
(1, 1)
COMMIT
```

추가로 할 수 있는 구성은 `favorite_entry_id`가 이 `Widget`을 참조하는 `Entry`를 참조하도록 보장하는 더 포괄적인 외래 키 제약 조건을 `Widget`에 제공하는 것입니다. 아래와 같이 복합 외래 키를 사용할 수 있습니다:

```python
from sqlalchemy import (
    Integer,
    ForeignKey,
    String,
    UniqueConstraint,
    ForeignKeyConstraint,
)
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Entry(Base):
    __tablename__ = "entry"
    entry_id = mapped_column(Integer, primary_key=True)
    widget_id = mapped_column(Integer, ForeignKey("widget.widget_id"))
    name = mapped_column(String(50))
    __table_args__ = (UniqueConstraint("entry_id", "widget_id"),)

class Widget(Base):
    __tablename__ = "widget"

    widget_id = mapped_column(Integer, autoincrement="ignore_fk", primary_key=True)
    favorite_entry_id = mapped_column(Integer)

    name = mapped_column(String(50))

    __table_args__ = (
        ForeignKeyConstraint(
            ["widget_id", "favorite_entry_id"],
            ["entry.widget_id", "entry.entry_id"],
            name="fk_favorite_entry",
        ),
    )

    entries = relationship(
        Entry, primaryjoin=widget_id == Entry.widget_id, foreign_keys=Entry.widget_id
    )
    favorite_entry = relationship(
        Entry,
        primaryjoin=favorite_entry_id == Entry.entry_id,
        foreign_keys=favorite_entry_id,
        post_update=True,
    )
```

위의 매핑에는 `widget_id` 열과 `favorite_entry_id` 열을 잇는 복합 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 있습니다. `Widget.widget_id`가 “자동 증가” 열로 유지되도록 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")를 `"ignore_fk"` 값으로 지정합니다. 또한 각 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 조인과 교차 채우기를 위해 외래 키의 일부로 간주되는 열을 제한해야 합니다.

## 변경 가능한 기본 키 / 업데이트 캐스케이드

엔티티의 기본 키가 변경되면 그 기본 키를 참조하는 관련 항목도 업데이트해야 합니다. 참조 무결성을 강제하는 데이터베이스에서 가장 좋은 전략은 데이터베이스의 ON UPDATE CASCADE 기능을 사용하여 기본 키 변경을 참조하는 외래 키로 전파하는 것입니다. 제약 조건이 “지연 가능(deferrable)”, 즉 트랜잭션이 완료될 때까지 강제되지 않는 것으로 표시되지 않는 한 값은 한순간도 어긋날 수 없습니다.

변경 가능한 값을 갖는 자연 기본 키를 사용하려는 애플리케이션은 데이터베이스의 `ON UPDATE CASCADE` 기능을 사용할 것을 **강력히 권장합니다**. 이를 보여 주는 매핑의 예는 다음과 같습니다:

```python
class User(Base):
    __tablename__ = "user"
    __table_args__ = {"mysql_engine": "InnoDB"}

    username = mapped_column(String(50), primary_key=True)
    fullname = mapped_column(String(100))

    addresses = relationship("Address")

class Address(Base):
    __tablename__ = "address"
    __table_args__ = {"mysql_engine": "InnoDB"}

    email = mapped_column(String(50), primary_key=True)
    username = mapped_column(
        String(50), ForeignKey("user.username", onupdate="cascade")
    )
```

위에서는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에 `onupdate="cascade"`를 보여 주고, MySQL 백엔드에서 참조 무결성을 지원하는 `InnoDB` 엔진을 사용하게 하는 `mysql_engine='InnoDB'` 설정도 보여 줍니다. SQLite를 사용할 때는 [외래 키 지원](../dialects/sqlite.md#sqlite-foreign-keys)에서 설명하는 구성으로 참조 무결성을 활성화해야 합니다.

더 보기

[ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](cascades.md#passive-deletes) - 관계에서 ON DELETE CASCADE 지원하기

`mapper.passive_updates` - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 비슷한 기능

### 외래 키 지원 없이 제한적인 ON UPDATE CASCADE 흉내 내기

참조 무결성을 지원하지 않는 데이터베이스를 사용하면서 변경 가능한 값을 갖는 자연 기본 키를 쓰는 경우, SQLAlchemy는 값이 변경된 기본 키 열을 직접 참조하는 외래 키 열에 UPDATE 문을 내보내어, 이미 참조된 외래 키로 기본 키 값을 **제한된** 범위에서 전파하는 기능을 제공합니다. 참조 무결성 기능이 없는 주요 플랫폼은 `MyISAM` 스토리지 엔진을 사용하는 MySQL과 `PRAGMA foreign_keys=ON` 프라그마를 사용하지 않는 SQLite입니다. Oracle Database도 `ON UPDATE CASCADE`를 지원하지 않지만 참조 무결성은 강제하므로, SQLAlchemy가 UPDATE 문을 내보낼 수 있도록 제약 조건을 지연 가능으로 표시해야 합니다.

이 기능은 [`relationship.passive_updates`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_updates "sqlalchemy.orm.relationship") 플래그를 `False`로 설정하여 활성화하며, 일대다 또는 다대다 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 설정하는 것이 가장 좋습니다. “업데이트”가 더 이상 “수동적(passive)”이지 않으면, 기본 키 값이 변경되는 부모 객체가 참조하는 컬렉션에 있는 객체마다 SQLAlchemy가 개별적으로 UPDATE 문을 내보낸다는 뜻입니다. 이는 또한 컬렉션이 로컬에 아직 없으면 메모리에 완전히 로드됨을 의미합니다.

`passive_updates=False`를 사용한 앞의 매핑은 다음과 같습니다:

```python
class User(Base):
    __tablename__ = "user"

    username = mapped_column(String(50), primary_key=True)
    fullname = mapped_column(String(100))

    # passive_updates=False *only* needed if the database
    # does not implement ON UPDATE CASCADE
    addresses = relationship("Address", passive_updates=False)

class Address(Base):
    __tablename__ = "address"

    email = mapped_column(String(50), primary_key=True)
    username = mapped_column(String(50), ForeignKey("user.username"))
```

`passive_updates=False`의 주요 제한 사항은 다음과 같습니다.

- 데이터베이스의 직접적인 ON UPDATE CASCADE보다 성능이 훨씬 떨어집니다. SELECT를 사용하여 영향을 받는 컬렉션을 미리 완전히 로드해야 하고, 그 값에 대해 UPDATE 문도 내보내야 하기 때문입니다. UPDATE는 “배치”로 실행하려고 하지만 DBAPI 수준에서는 여전히 행별로 실행됩니다.
- 이 기능은 한 단계를 넘어 “캐스케이드”할 수 없습니다. 즉 매핑 X에 매핑 Y의 기본 키를 참조하는 외래 키가 있고, 매핑 Y의 기본 키 자체가 매핑 Z에 대한 외래 키인 경우, `passive_updates=False`는 `Z`에서 `X`로 기본 키 값의 변경을 캐스케이드할 수 없습니다.
- 관계의 다대일 쪽에만 `passive_updates=False`를 구성하면 완전한 효과를 내지 못합니다. 작업 단위는 변경되는 기본 키를 가진 객체를 참조할 수 있는 객체를 데이터베이스 전체가 아니라 현재 아이덴티티 맵에서만 검색하기 때문입니다.

이제 Oracle Database를 제외한 거의 모든 데이터베이스가 `ON UPDATE CASCADE`를 지원하므로, 변경 가능한 자연 기본 키 값을 사용하는 경우에는 전통적인 `ON UPDATE CASCADE` 지원을 사용할 것을 강력히 권장합니다.
