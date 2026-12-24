<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/declarative_config.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 선언적 방식의 매퍼 구성

[매핑된 클래스의 필수 구성 요소](mapping_styles.md#orm-mapper-configuration-overview) 섹션에서는 특정 사용자 정의 클래스가 데이터베이스 테이블이나 다른 SQL 구성 요소에 어떻게 매핑되는지를 정의하는 구조인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성 요소의 일반적인 구성 요소를 설명합니다. 다음 섹션에서는 선언적 시스템이 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 구성하는 방식에 관한 구체적인 세부 사항을 설명합니다.

## 선언적 방식으로 매핑된 프로퍼티 정의하기

[선언적 방식의 테이블 구성](declarative_tables.md#orm-declarative-table-config-toplevel)의 예제는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용하여 테이블에 바인딩된 열에 대한 매핑을 보여 줍니다. 테이블에 바인딩된 열 외에도 구성할 수 있는 ORM 매핑 구성 요소는 여러 가지가 있으며, 가장 흔한 것은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소입니다. 다른 종류의 프로퍼티로는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 구성 요소로 정의하는 SQL 표현식과 [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소를 사용하는 여러 열 매핑이 있습니다.

[명령형 매핑](mapping_styles.md#orm-imperative-mapping)은 [properties](mapping_styles.md#orm-mapping-properties) 딕셔너리를 사용해 매핑된 클래스의 모든 어트리뷰트를 설정하지만, 선언적 매핑에서는 이 프로퍼티를 모두 클래스 정의 안에 인라인으로 지정합니다. 선언적 테이블 매핑의 경우 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 생성하는 데 사용될 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 함께 인라인으로 지정합니다.

`User`와 `Address` 예제 매핑을 사용하여, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체뿐 아니라 관계와 SQL 표현식도 포함하는 선언적 테이블 매핑을 보여 줄 수 있습니다:

```python
from typing import List
from typing import Optional

from sqlalchemy import Column
from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy.orm import column_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    firstname: Mapped[str] = mapped_column(String(50))
    lastname: Mapped[str] = mapped_column(String(50))
    fullname: Mapped[str] = column_property(firstname + " " + lastname)

    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    email_address: Mapped[str]
    address_statistics: Mapped[Optional[str]] = mapped_column(Text, deferred=True)

    user: Mapped["User"] = relationship(back_populates="addresses")
```

위의 선언적 테이블 매핑에는 각각 상대를 참조하는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 있는 두 테이블과, [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")로 매핑된 간단한 SQL 표현식, 그리고 [`mapped_column.deferred`](mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column") 키워드로 정의한 대로 로딩을 “지연” 방식으로 수행해야 함을 나타내는 추가 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 있습니다. 이러한 개념에 관한 자세한 문서는 [기본 관계 패턴](basic_relationships.md#relationship-patterns), [column_property 사용하기](mapped_sql_expr.md#mapper-column-property-sql-expressions), [열 지연으로 로드할 열 제한하기](queryguide/columns.md#orm-queryguide-column-deferral)에 있습니다.

위와 같은 선언적 매핑의 프로퍼티는 “하이브리드 테이블” 방식으로도 지정할 수 있습니다. 테이블에 직접 속하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 정의로 옮겨 가지만, 조합된 SQL 표현식을 포함한 그 밖의 모든 것은 여전히 클래스 정의 안에 인라인으로 둡니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 직접 참조해야 하는 구성 요소는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 기준으로 참조합니다. 위의 매핑을 하이브리드 테이블 방식으로 나타내면 다음과 같습니다:

```python
# mapping attributes using declarative with imperative table
# i.e. __table__

from sqlalchemy import Column, ForeignKey, Integer, String, Table, Text
from sqlalchemy.orm import column_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import deferred
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __table__ = Table(
        "user",
        Base.metadata,
        Column("id", Integer, primary_key=True),
        Column("name", String),
        Column("firstname", String(50)),
        Column("lastname", String(50)),
    )

    fullname = column_property(__table__.c.firstname + " " + __table__.c.lastname)

    addresses = relationship("Address", back_populates="user")

class Address(Base):
    __table__ = Table(
        "address",
        Base.metadata,
        Column("id", Integer, primary_key=True),
        Column("user_id", ForeignKey("user.id")),
        Column("email_address", String),
        Column("address_statistics", Text),
    )

    address_statistics = deferred(__table__.c.address_statistics)

    user = relationship("User", back_populates="addresses")
```

위에서 주목할 점은 다음과 같습니다.

- address [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 `address_statistics`라는 열이 있지만, [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 구성 요소가 제어하도록 같은 어트리뷰트 이름으로 이 열을 다시 매핑합니다.
- 선언적 테이블과 하이브리드 테이블 매핑 모두에서 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 구성 요소를 정의할 때는 매핑된 클래스 이름이 아니라 항상 **테이블 이름**으로 대상 테이블을 지정합니다.
- [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 두 매핑된 클래스 사이의 연결을 만들며, 한 클래스는 필연적으로 다른 클래스보다 먼저 정의되므로, 이 구성 요소를 정의할 때 원격 클래스를 문자열 이름으로 참조할 수 있습니다. 이 기능은 “primary join”과 “order by” 인수처럼 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 지정하는 다른 인수에도 적용됩니다. 자세한 내용은 [관계 인수의 늦은 평가](basic_relationships.md#orm-declarative-relationship-eval) 섹션을 참고하세요.

## 선언적 방식의 매퍼 구성 옵션

모든 매핑 형식에서 클래스의 매핑은 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 일부가 되는 매개변수로 구성합니다. 이 인수를 최종적으로 받는 함수는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 함수이며, 인수는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에 정의된 사용자용 매핑 함수 중 하나에서 전달됩니다.

선언적 형식의 매핑에서 매퍼 인수는 `__mapper_args__` 선언적 클래스 변수로 지정합니다. 이는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 함수에 키워드 인수로 전달되는 딕셔너리입니다. 몇 가지 예를 들면 다음과 같습니다.

**특정 기본 키 열 매핑**

아래 예는 [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수에 대한 선언적 수준의 설정을 보여 줍니다. 이 매개변수는 스키마 수준의 기본 키 제약 조건과 독립적으로, ORM이 클래스의 기본 키로 간주해야 할 특정 열을 설정합니다:

```python
class GroupUsers(Base):
    __tablename__ = "group_users"

    user_id = mapped_column(String(40))
    group_id = mapped_column(String(40))

    __mapper_args__ = {"primary_key": [user_id, group_id]}
```

더 보기

[명시적인 기본 키 열 집합에 매핑하기](declarative_tables.md#mapper-primary-key) - 명시적인 열을 기본 키 열로 사용하는 ORM 매핑에 관한 추가 배경 설명

**버전 ID 열**

아래 예는 [`Mapper.version_id_col`](mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_col "sqlalchemy.orm.Mapper") 및 [`Mapper.version_id_generator`](mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_generator "sqlalchemy.orm.Mapper") 매개변수에 대한 선언적 수준의 설정을 보여 줍니다. 이 매개변수는 [작업 단위](../glossary.md#term-unit-of-work) 플러시 과정 안에서 업데이트되고 검사되는, ORM이 유지하는 버전 카운터를 구성합니다:

```python
from datetime import datetime

class Widget(Base):
    __tablename__ = "widgets"

    id = mapped_column(Integer, primary_key=True)
    timestamp = mapped_column(DateTime, nullable=False)

    __mapper_args__ = {
        "version_id_col": timestamp,
        "version_id_generator": lambda v: datetime.now(),
    }
```

더 보기

[버전 카운터 구성하기](versioning.md#mapper-version-counter) - ORM 버전 카운터 기능에 관한 배경 설명

**단일 테이블 상속**

아래 예는 단일 테이블 상속 매핑을 구성할 때 사용하는 [`Mapper.polymorphic_on`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 및 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수에 대한 선언적 수준의 설정을 보여 줍니다:

```python
class Person(Base):
    __tablename__ = "person"

    person_id = mapped_column(Integer, primary_key=True)
    type = mapped_column(String, nullable=False)

    __mapper_args__ = dict(
        polymorphic_on=type,
        polymorphic_identity="person",
    )

class Employee(Person):
    __mapper_args__ = dict(
        polymorphic_identity="employee",
    )
```

더 보기

[단일 테이블 상속](inheritance.md#single-inheritance) - ORM 단일 테이블 상속 매핑 기능에 관한 배경 설명입니다.

### 매퍼 인수를 동적으로 구성하기

`__mapper_args__` 딕셔너리는 [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 구성 요소를 활용하여 고정된 딕셔너리 대신 클래스에 바인딩된 디스크립터 메서드에서 생성할 수 있습니다. 이는 테이블 구성이나 매핑된 클래스의 다른 측면에서 프로그래밍 방식으로 도출되는 매퍼 인수를 만들 때 유용합니다. 동적인 `__mapper_args__` 어트리뷰트는 보통 선언적 믹스인이나 추상 기반 클래스를 사용할 때 유용합니다.

예를 들어 특별한 [`Column.info`](../core/metadata.md#sqlalchemy.schema.Column.info "sqlalchemy.schema.Column.info") 값이 있는 열을 매핑에서 제외하려면, 믹스인에서 `cls.__table__` 어트리뷰트로부터 이러한 열을 찾아 [`Mapper.exclude_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper") 컬렉션에 전달하는 `__mapper_args__` 메서드를 사용할 수 있습니다:

```python
from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import select
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr

class ExcludeColsWFlag:
    @declared_attr
    def __mapper_args__(cls):
        return {
            "exclude_properties": [
                column.key
                for column in cls.__table__.c
                if column.info.get("exclude", False)
            ]
        }

class Base(DeclarativeBase):
    pass

class SomeClass(ExcludeColsWFlag, Base):
    __tablename__ = "some_table"

    id = mapped_column(Integer, primary_key=True)
    data = mapped_column(String)
    not_needed = mapped_column(String, info={"exclude": True})
```

위에서 `ExcludeColsWFlag` 믹스인은 클래스별 `__mapper_args__` 훅을 제공합니다. 이 훅은 [`Column.info`](../core/metadata.md#sqlalchemy.schema.Column.params.info "sqlalchemy.schema.Column") 매개변수에 전달된 키/값 `'exclude': True`를 포함하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 찾은 다음, 그 문자열 “키” 이름을 [`Mapper.exclude_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper") 컬렉션에 추가합니다. 그러면 결과 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 어떤 SQL 작업에서도 이 열을 고려하지 않습니다.

더 보기

[믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel)

## 그 밖의 선언적 매핑 지시어

### `__declare_last__()`

`__declare_last__()` 훅을 사용하면 [`RegistryEvents.after_configured()`](events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured") 이벤트가 자동으로 호출하는 클래스 수준 함수를 정의할 수 있습니다. 이 이벤트는 매핑이 완료된 것으로 간주되고 ‘configure’ 단계가 끝난 후에 발생합니다:

```python
class MyClass(Base):
    @classmethod
    def __declare_last__(cls):
        """ """
        # do something with mappings
```

### `__declare_first__()`

`__declare_last__()`와 비슷하지만 [`RegistryEvents.before_configured()`](events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured") 이벤트를 통해 매퍼 구성이 시작될 때 호출됩니다:

```python
class MyClass(Base):
    @classmethod
    def __declare_first__(cls):
        """ """
        # do something before mappings are configured
```

### `__declare_first__()` 훅과 `__declare_last__()` 훅의 순서

두 훅은 모두 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 자체가 생성되는 시점에 설정된 리스너가 호출합니다. 따라서 애플리케이션이 같은 이벤트에 추가한 리스너는 해당 훅 다음에 실행됩니다. [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")에 `insert=True`를 전달하면 리스너가 훅보다 앞에 놓입니다:

```python
from sqlalchemy import event

@event.listens_for(Base.registry, "before_configured", insert=True)
def before_declare_first(registry):
    """runs before any ``__declare_first__()`` hook"""
```

리스너는 특정 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 국한되므로, 훅은 그 레지스트리가 구성될 때만 호출되며 폐기된 레지스트리에 대해서는 전혀 호출되지 않습니다. 훅은 클래스가 레지스트리에 추가될 때 찾아지므로 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")를 사용해 매핑한 클래스에도 적용됩니다.

버전 2.1에서 변경: `__declare_first__()` 훅과 `__declare_last__()` 훅은 매핑된 클래스마다 한 번씩 설정되는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 전역 리스너가 아니라 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 로컬 [`RegistryEvents`](events.md#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents") 리스너가 호출합니다. [Declarative __declare_first__() and __declare_last__() use registry events](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-9147)을 참고하세요.

### `metadata`

일반적으로 새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 할당하는 데 사용하는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션은 사용 중인 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체와 연관된 `registry.metadata` 어트리뷰트입니다. [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스나 레거시 함수인 [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 및 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")로 만든 선언적 기반 클래스를 사용할 때, 이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")는 보통 기반 클래스에 직접 있는 `.metadata`라는 어트리뷰트로도 존재하며, 따라서 상속을 통해 매핑된 클래스에도 존재합니다. 선언적 방식은 이 어트리뷰트가 있으면 이를 사용해 대상 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 결정하고, 없으면 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 직접 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 사용합니다.

이 어트리뷰트에 할당하여 단일 기반 클래스 및/또는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 매핑된 계층별로 사용할 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 바꿀 수도 있습니다. 이는 선언적 기반 클래스를 사용할 때든 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 직접 사용할 때든 적용되므로, 다음 섹션 [__abstract__](#declarative-abstract)에 나오는 추상 기반별 메타데이터 예제와 같은 패턴이 가능합니다. 비슷한 패턴을 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped")로 나타내면 다음과 같습니다:

```python
reg = registry()

class BaseOne:
    metadata = MetaData()

class BaseTwo:
    metadata = MetaData()

@reg.mapped
class ClassOne:
    __tablename__ = "t1"  # will use reg.metadata

    id = mapped_column(Integer, primary_key=True)

@reg.mapped
class ClassTwo(BaseOne):
    __tablename__ = "t1"  # will use BaseOne.metadata

    id = mapped_column(Integer, primary_key=True)

@reg.mapped
class ClassThree(BaseTwo):
    __tablename__ = "t1"  # will use BaseTwo.metadata

    id = mapped_column(Integer, primary_key=True)
```

더 보기

[__abstract__](#declarative-abstract)

### `__abstract__`

`__abstract__`를 지정하면 선언적 방식이 그 클래스에 대한 테이블이나 매퍼의 생성을 완전히 건너뜁니다. 믹스인([믹스인과 사용자 정의 기반 클래스](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/mixins.html#declarative-mixins) 참고)과 같은 방식으로 계층 안에 클래스를 추가하여, 서브클래스가 그 특수 클래스만 확장하게 할 수 있습니다:

```python
class SomeAbstractBase(Base):
    __abstract__ = True

    def some_helpful_method(self):
        """ """

    @declared_attr
    def __mapper_args__(cls):
        return {"helpful mapper arguments": True}

class MyMappedClass(SomeAbstractBase):
    pass
```

`__abstract__`의 한 가지 사용 예는 서로 다른 기반 클래스에 별개의 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 사용하는 것입니다:

```python
class Base(DeclarativeBase):
    pass

class DefaultBase(Base):
    __abstract__ = True
    metadata = MetaData()

class OtherBase(Base):
    __abstract__ = True
    metadata = MetaData()
```

위에서 `DefaultBase`를 상속하는 클래스는 하나의 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 테이블의 레지스트리로 사용하고, `OtherBase`를 상속하는 클래스는 다른 것을 사용합니다. 그러면 테이블 자체를 예를 들어 별개의 데이터베이스 안에 생성할 수 있습니다:

```python
DefaultBase.metadata.create_all(some_engine)
OtherBase.metadata.create_all(some_other_engine)
```

더 보기

[polymorphic_abstract로 더 깊은 계층 만들기](inheritance.md#orm-inheritance-abstract-poly) - 상속 계층에 적합한, “추상” 매핑된 클래스의 다른 형태입니다.

### `__table_cls__`

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 생성하는 데 사용하는 콜러블 / 클래스를 사용자 정의할 수 있게 합니다. 여기서 생성하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 특별한 사용자 정의를 적용할 수 있는 매우 자유로운 훅입니다:

```python
class MyMixin:
    @classmethod
    def __table_cls__(cls, name, metadata_obj, *arg, **kw):
        return Table(f"my_{name}", metadata_obj, *arg, **kw)
```

위의 믹스인을 사용하면 생성되는 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 이름이 접두사 `"my_"`로 시작하고, 그 뒤에 보통 `__tablename__` 어트리뷰트로 지정하는 이름이 옵니다.

`__table_cls__`는 `None`을 반환하는 경우도 지원하며, 이 경우 클래스는 서브클래스에 대해 단일 테이블 상속으로 간주됩니다. 이는 기본 키가 없으면 단일 상속으로 정의하는 것처럼, 테이블 자체의 인수를 바탕으로 단일 테이블 상속을 적용할지 결정하는 일부 사용자 정의 방식에서 유용할 수 있습니다:

```python
class AutoTable:
    @declared_attr
    def __tablename__(cls):
        return cls.__name__

    @classmethod
    def __table_cls__(cls, *arg, **kw):
        for obj in arg[1:]:
            if (isinstance(obj, Column) and obj.primary_key) or isinstance(
                obj, PrimaryKeyConstraint
            ):
                return Table(*arg, **kw)

        return None

class Person(AutoTable, Base):
    id = mapped_column(Integer, primary_key=True)

class Employee(Person):
    employee_name = mapped_column(String)
```

위의 `Employee` 클래스는 `Person`에 대한 단일 테이블 상속으로 매핑됩니다. `employee_name` 열은 `Person` 테이블의 멤버로 추가됩니다.
