<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/mapping_styles.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 매핑된 클래스 개요

ORM 클래스 매핑 구성의 개요입니다.

SQLAlchemy ORM이 처음이거나 Python 자체가 처음인 독자는 [ORM 빠른 시작](quickstart.md#orm-quickstart)를 훑어보고, 가능하면 ORM 구성이 [ORM 선언적 형식으로 테이블 메타데이터 정의하기](../tutorial/metadata.md#tutorial-orm-table-metadata)에서 처음 소개되는 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)을 차근차근 따라 하기를 권합니다.

## ORM 매핑 스타일

SQLAlchemy에는 뚜렷이 구별되는 두 가지 매퍼 구성 스타일이 있으며, 각각 설정 방법에 관한 하위 옵션이 더 있습니다. 매퍼 스타일이 이처럼 다양한 것은 개발자의 여러 선호를 충족하기 위해서입니다. 예를 들어 사용자 정의 클래스를 관계형 스키마의 테이블과 열에 매핑하는 방식으로부터 얼마나 추상화할 것인지, 사용자 정의 메타클래스 방식의 유무를 포함해 어떤 종류의 클래스 계층을 사용하는지, 마지막으로 Python [dataclasses](https://docs.python.org/3/library/dataclasses.html)를 동시에 사용하는 것처럼 다른 클래스 계측 방식이 있는지 등이 있습니다.

최신 SQLAlchemy에서 이러한 스타일의 차이는 대부분 표면적입니다. 특정 SQLAlchemy 구성 스타일로 클래스를 매핑하려는 의도를 표현하면, 클래스를 매핑하는 내부 과정은 어느 스타일에서나 거의 같은 방식으로 진행됩니다. 최종 결과는 항상 선택 가능한 단위(보통 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로 나타냅니다)에 대해 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 구성된 사용자 정의 클래스이며, 클래스 자체는 클래스 수준과 그 클래스의 인스턴스 모두에서 관계형 작업과 연결된 동작을 포함하도록 [계측됩니다(instrumented)](../glossary.md#term-instrumented). 과정이 모든 경우에 기본적으로 같으므로, 서로 다른 스타일로 매핑된 클래스는 항상 완전히 상호 운용할 수 있습니다. mypy 같은 타입 검사기를 사용할 때는 [`MappedClassProtocol`](mapping_api.md#sqlalchemy.orm.MappedClassProtocol "sqlalchemy.orm.MappedClassProtocol") 프로토콜로 매핑된 클래스를 나타낼 수 있습니다.

원래의 매핑 API는 흔히 “고전적(classical)” 스타일이라고 하며, 더 자동화된 매핑 스타일은 “선언적(declarative)” 스타일이라고 합니다. SQLAlchemy는 이제 이 두 매핑 스타일을 **명령형 매핑(imperative mapping)**과 **선언적 매핑(declarative mapping)**이라고 부릅니다.

어떤 매핑 스타일을 사용하든 SQLAlchemy 1.4부터 모든 ORM 매핑은 매핑된 클래스의 레지스트리인 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")라는 단일 객체에서 시작합니다. 이 레지스트리를 사용하면 매퍼 구성의 집합을 하나의 그룹으로 마무리할 수 있으며, 특정 레지스트리 안의 클래스는 구성 과정에서 이름으로 서로를 참조할 수 있습니다.

버전 1.4에서 변경: 선언적 매핑과 고전적 매핑은 이제 “선언적” 매핑과 “명령형” 매핑이라고 하며, 내부적으로 통합되어 모두 관련 매핑의 컬렉션을 나타내는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 구성 요소에서 시작합니다.

### 선언적 매핑

**선언적 매핑**은 최신 SQLAlchemy에서 매핑을 구성하는 일반적인 방법입니다. 가장 흔한 패턴은 먼저 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스로 기반 클래스를 구성하는 것입니다. 이렇게 만든 기반 클래스의 서브클래스를 만들면, 기본적으로 새 기반 클래스에 국한된 특정 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 기준으로 그로부터 파생되는 모든 서브클래스에 선언적 매핑 과정이 적용됩니다. 아래 예는 선언적 기반을 만들고 이를 선언적 테이블 매핑에서 사용하는 것을 보여 줍니다:

```python
from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

# declarative base class
class Base(DeclarativeBase):
    pass

# an example mapping using the base
class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    fullname: Mapped[str] = mapped_column(String(30))
    nickname: Mapped[Optional[str]]
```

위에서 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스는 새 기반 클래스를 생성하는 데 사용됩니다(SQLAlchemy 문서에서는 보통 `Base`라고 하지만 원하는 어떤 이름이든 사용할 수 있습니다). 매핑할 새 클래스는 이 기반 클래스를 상속할 수 있으며, 위에서는 새로운 매핑된 클래스 `User`가 구성됩니다.

버전 2.0에서 변경: [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스는 [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수와 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드의 사용을 대체합니다. 슈퍼클래스 방식은 플러그인을 사용하지 않고 [**PEP 484**](https://peps.python.org/pep-0484/) 도구와 통합됩니다. 마이그레이션 안내는 [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing)을 참고하세요.

기반 클래스는 관련된 매핑된 클래스의 컬렉션을 유지하는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체와, 클래스가 매핑되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 컬렉션을 보관하는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 참조합니다.

주요 선언적 매핑 스타일은 다음 섹션에서 더 자세히 설명합니다.

- [선언적 기반 클래스 사용하기](declarative_styles.md#orm-declarative-generated-base-class) - 기반 클래스를 사용하는 선언적 매핑입니다.
- [데코레이터를 사용한 선언적 매핑(선언적 기반 없음)](declarative_styles.md#orm-declarative-decorator) - 기반 클래스 대신 데코레이터를 사용하는 선언적 매핑입니다.

선언적으로 매핑된 클래스의 범위 안에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 선언하는 방법도 두 가지가 있습니다. 다음과 같습니다.

- [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table) - [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어를 사용하여(또는 레거시 형식으로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 사용하여) 매핑된 클래스 안에 테이블 열을 인라인으로 선언합니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어는 선택적으로 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 클래스를 사용하는 타입 애너테이션과 결합할 수 있으며, 이 애너테이션은 매핑된 열에 관한 일부 세부 사항을 직접 제공할 수 있습니다. 열 지시어를 `__tablename__` 및 선택적인 `__table_args__` 클래스 수준 지시어와 함께 사용하면 선언적 매핑 과정이 매핑할 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 구성할 수 있습니다.
- [명령형 테이블을 사용하는 선언적 방식(하이브리드 선언적 방식)](declarative_tables.md#orm-imperative-table-configuration) - 테이블 이름과 어트리뷰트를 따로 지정하는 대신, 명시적으로 구성한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 그 밖에는 선언적으로 매핑되는 클래스와 연관시킵니다. 이 매핑 스타일은 “선언적” 매핑과 “명령형” 매핑의 혼합이며, 클래스를 [리플렉션된](../glossary.md#term-reflected) [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 매핑하거나 조인과 서브쿼리 같은 기존 Core 구성 요소에 매핑하는 기법에 적용됩니다.

선언적 매핑에 관한 문서는 [선언적 방식으로 클래스 매핑하기](declarative_mapping.md#declarative-config-toplevel)에서 이어집니다.

### 명령형 매핑

**명령형** 매핑 또는 **고전적** 매핑은 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드를 사용한 매핑된 클래스의 구성을 말하며, 대상 클래스에는 선언적 클래스 어트리뷰트가 포함되지 않습니다.

팁

명령형 매핑 형식은 2006년 SQLAlchemy의 첫 릴리스에서 유래한, 덜 쓰이는 매핑 형식입니다. 본질적으로 선언적 시스템을 우회하여 더 “최소한의” 매핑 시스템을 제공하는 수단이며, [**PEP 484**](https://peps.python.org/pep-0484/) 지원 같은 최신 기능을 제공하지 않습니다. 따라서 대부분의 문서 예제는 선언적 형식을 사용하며, 신규 사용자는 [선언적 테이블](declarative_tables.md#orm-declarative-table-config-toplevel) 구성으로 시작하는 것이 좋습니다.

버전 2.0에서 변경: 이제 고전적 매핑을 만들 때는 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드를 사용합니다. 독립 함수 `sqlalchemy.orm.mapper()`는 사실상 제거되었습니다.

“고전적” 형식에서는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소로 테이블 메타데이터를 따로 만든 다음, [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 인스턴스를 만들고 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드로 `User` 클래스와 연관시킵니다. 일반적으로 서로 관련된 모든 매핑된 클래스가 하나의 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 인스턴스를 공유합니다:

```python
from sqlalchemy import Table, Column, Integer, String, ForeignKey
from sqlalchemy.orm import registry

mapper_registry = registry()

user_table = Table(
    "user",
    mapper_registry.metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("fullname", String(50)),
    Column("nickname", String(12)),
)

class User:
    pass

mapper_registry.map_imperatively(User, user_table)
```

다른 클래스와의 관계 같은 매핑된 어트리뷰트에 관한 정보는 `properties` 딕셔너리로 제공합니다. 아래 예는 `Address`라는 클래스에 매핑된 두 번째 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 보여 주며, 이를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 `User`에 연결합니다:

```python
address = Table(
    "address",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("user.id")),
    Column("email_address", String(50)),
)

mapper_registry.map_imperatively(
    User,
    user,
    properties={
        "addresses": relationship(Address, backref="user", order_by=address.c.id)
    },
)

mapper_registry.map_imperatively(Address, address)
```

명령형 방식으로 매핑된 클래스는 선언적 방식으로 매핑된 클래스와 **완전히 상호 교환 가능**합니다. 두 시스템은 결국 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 사용자 정의 클래스가 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체로 연결된 같은 구성을 만듭니다. “[`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 동작”에 관해 이야기할 때는 선언적 시스템을 사용하는 경우도 포함합니다. 이 경우에도 매퍼는 내부적으로 여전히 사용됩니다.

## 매핑된 클래스의 필수 구성 요소

모든 매핑 형식에서 클래스의 매핑은 구성 인수를 전달하여 여러 방식으로 구성할 수 있으며, 이 인수는 생성자를 통해 최종적으로 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 일부가 됩니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 전달되는 매개변수는 주어진 매핑 형식에서 나옵니다. 명령형 매핑에서는 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")에 전달한 매개변수가, 선언적 시스템을 사용할 때는 매핑되는 테이블 열, SQL 표현식, 관계와 [__mapper_args__](declarative_config.md#orm-declarative-mapper-options) 같은 어트리뷰트의 조합이 이에 해당합니다.

[`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스가 찾는 구성 정보는 크게 네 가지로 나뉩니다.

### 매핑할 클래스

애플리케이션에서 구성하는 클래스입니다. 이 클래스의 구조에는 일반적으로 제한이 없습니다. [[1]](#id4) Python 클래스가 매핑되면 그 클래스에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 **하나만** 있을 수 있습니다. [[2]](#id5)

[선언적](#orm-declarative-mapping) 매핑 스타일로 매핑할 때, 매핑할 클래스는 선언적 기반 클래스의 서브클래스이거나 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 같은 데코레이터 또는 함수로 처리됩니다.

[명령형](#orm-imperative-mapping) 스타일로 매핑할 때는 클래스를 [`map_imperatively.class_`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively.params.class_ "sqlalchemy.orm.registry.map_imperatively") 인수로 직접 전달합니다.

### 테이블 또는 다른 FROM 절 객체

대다수의 일반적인 경우 이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인스턴스입니다. 더 고급 사용 사례에서는 어떤 종류의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체도 될 수 있으며, 가장 흔한 대안 객체는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체와 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체입니다.

[선언적](#orm-declarative-mapping) 매핑 스타일로 매핑할 때, 대상 테이블은 `__tablename__` 어트리뷰트와 제시된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 바탕으로 선언적 시스템이 생성하거나 `__table__` 어트리뷰트로 설정합니다. 이 두 구성 스타일은 [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)과 [명령형 테이블을 사용하는 선언적 방식(하이브리드 선언적 방식)](declarative_tables.md#orm-imperative-table-configuration)에서 설명합니다.

[명령형](#orm-imperative-mapping) 스타일로 매핑할 때는 대상 테이블을 [`map_imperatively.local_table`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively.params.local_table "sqlalchemy.orm.registry.map_imperatively") 인수로 위치에 따라 전달합니다.

매핑된 클래스의 “클래스당 하나의 매퍼” 요구 사항과 달리, 매핑의 대상인 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체는 매핑 몇 개와도 연관될 수 있습니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 사용자 정의 클래스에 직접 수정을 가하지만, 주어진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")는 어떤 식으로도 수정하지 않습니다.

### properties 딕셔너리

매핑된 클래스와 연관될 모든 어트리뷰트의 딕셔너리입니다. 기본적으로 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 주어진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 이 딕셔너리의 항목을 도출하여 생성하며, 각 항목은 매핑된 테이블의 개별 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조하는 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 객체입니다. properties 딕셔너리에는 구성할 다른 모든 종류의 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체도 들어가며, 가장 흔한 것은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 생성한 인스턴스입니다.

[선언적](#orm-declarative-mapping) 매핑 스타일로 매핑할 때, properties 딕셔너리는 선언적 시스템이 매핑할 클래스에서 적절한 어트리뷰트를 찾아 생성합니다. 이 과정에 관한 참고 사항은 [선언적 방식으로 매핑된 프로퍼티 정의하기](declarative_config.md#orm-declarative-properties) 섹션을 참고하세요.

[명령형](#orm-imperative-mapping) 스타일로 매핑할 때는 properties 딕셔너리를 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")에 `properties` 매개변수로 직접 전달하며, 이는 다시 [`Mapper.properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 매개변수로 전달됩니다.

### 그 밖의 매퍼 구성 매개변수

[선언적](#orm-declarative-mapping) 매핑 스타일로 매핑할 때, 추가 매퍼 구성 인수는 `__mapper_args__` 클래스 어트리뷰트로 구성합니다. 사용 예는 [선언적 방식의 매퍼 구성 옵션](declarative_config.md#orm-declarative-mapper-options)에 있습니다.

[명령형](#orm-imperative-mapping) 스타일로 매핑할 때는 키워드 인수를 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드에 전달하며, 이 메서드는 이를 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스로 넘깁니다.

받을 수 있는 매개변수의 전체 범위는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 문서화되어 있습니다.

## 매핑된 클래스의 동작

[`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체를 사용하는 모든 매핑 스타일에서 다음 동작은 공통입니다.

### 기본 생성자

[`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")는 자체 `__init__` 메서드가 명시적으로 없는 모든 매핑된 클래스에 기본 생성자, 즉 `__init__` 메서드를 적용합니다. 이 메서드는 이름이 지정된 모든 어트리뷰트를 선택적 키워드 인수로 받는 편리한 키워드 생성자를 제공합니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    fullname: Mapped[str]
```

위의 `User` 타입 객체는 다음과 같이 `User` 객체를 만들 수 있는 생성자를 갖습니다:

```python
u1 = User(name="some name", fullname="some fullname")
```

팁

[선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses) 기능은 Python 데이터클래스를 사용하여 기본 `__init__()` 메서드를 생성하는 다른 방법을 제공하며, 매우 유연하게 구성할 수 있는 생성자 형식을 지원합니다.

경고

클래스의 `__init__()` 메서드는 Python 코드에서 객체를 생성할 때만 호출되며, **데이터베이스에서 객체를 로드하거나 새로 고칠 때는 호출되지 않습니다**. 객체가 로드될 때 특수한 로직을 호출하는 방법에 대한 입문은 다음 섹션 [로드 간에 매핑되지 않은 상태 유지하기](#mapped-class-load-events)를 참고하세요.

명시적인 `__init__()` 메서드가 있는 클래스는 그 메서드를 유지하며 기본 생성자가 적용되지 않습니다.

사용하는 기본 생성자를 바꾸려면 [`registry.constructor`](mapping_api.md#sqlalchemy.orm.registry.params.constructor "sqlalchemy.orm.registry") 매개변수에 사용자 정의 Python 콜러블을 제공할 수 있으며, 이 콜러블이 기본 생성자로 사용됩니다.

생성자는 명령형 매핑에도 적용됩니다:

```python
from sqlalchemy.orm import registry

mapper_registry = registry()

user_table = Table(
    "user",
    mapper_registry.metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
)

class User:
    pass

mapper_registry.map_imperatively(User, user_table)
```

[명령형 매핑](#orm-imperative-mapping)에서 설명한 대로 명령형으로 매핑된 위의 클래스에도 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")와 연관된 기본 생성자가 제공됩니다.

버전 1.4에 추가: 이제 고전적 매핑은 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드로 매핑할 때 표준 구성 수준 생성자를 지원합니다.

### 로드 간에 매핑되지 않은 상태 유지하기

매핑된 클래스의 `__init__()` 메서드는 Python 코드에서 객체를 직접 생성할 때 호출됩니다:

```python
u1 = User(name="some name", fullname="some fullname")
```

그러나 ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 객체를 로드할 때는 `__init__()` 메서드가 호출되지 **않습니다**:

```python
u1 = session.scalars(select(User).where(User.name == "some name")).first()
```

그 이유는 데이터베이스에서 로드할 때 객체(위의 예에서는 `User`)를 구성하는 작업이 처음 생성하는 것보다는 언피클링 같은 **역직렬화**에 더 가깝기 때문입니다. 객체의 중요한 상태 대부분은 처음으로 조립되는 것이 아니라 데이터베이스 행에서 다시 로드되는 것입니다.

따라서 데이터베이스에 저장되는 데이터에 속하지 않는 상태를 객체 안에 유지하여, 객체를 생성할 때뿐 아니라 로드할 때도 이 상태가 존재하게 하려면, 아래에서 설명하는 두 가지 일반적인 방법이 있습니다.

1. 상태 대신 `@property` 같은 Python 디스크립터를 사용하여 필요할 때 어트리뷰트를 동적으로 계산합니다.

   단순한 어트리뷰트에는 이것이 가장 간단하고 오류가 가장 적은 방법입니다. 예를 들어 `Point.x`와 `Point.y`가 있는 `Point` 객체에 이 어트리뷰트의 합을 나타내는 어트리뷰트를 두고 싶다면 다음과 같이 합니다:

   ```python
   class Point(Base):
       __tablename__ = "point"
       id: Mapped[int] = mapped_column(primary_key=True)
       x: Mapped[int]
       y: Mapped[int]

       @property
       def x_plus_y(self):
           return self.x + self.y
   ```

   동적 디스크립터를 사용할 때의 장점은 매번 값이 계산된다는 것입니다. 즉 기반이 되는 어트리뷰트(이 경우 `x`와 `y`)가 바뀌어도 올바른 값을 유지합니다.

   위의 패턴의 다른 형태로는 Python 표준 라이브러리의 [cached_property](https://docs.python.org/3/library/functools.html#functools.cached_property) 데코레이터(매번 다시 계산하지 않고 캐시됩니다)와, SQL 쿼리에서도 동작하는 어트리뷰트를 만들 수 있는 SQLAlchemy의 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 데코레이터가 있습니다.
2. [`InstanceEvents.load()`](events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")와 선택적으로 보조 메서드 [`InstanceEvents.refresh()`](events.md#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh") 및 [`InstanceEvents.refresh_flush()`](events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush")를 사용하여 로드할 때 상태를 설정합니다.

   이는 객체가 데이터베이스에서 로드되거나 만료된 후 새로 고쳐질 때마다 호출되는 이벤트 훅입니다. 매핑되지 않은 로컬 객체 상태는 만료 작업의 영향을 받지 않으므로 보통은 [`InstanceEvents.load()`](events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")만 필요합니다. 위의 `Point` 예제를 고치면 다음과 같습니다:

   ```python
   from sqlalchemy import event

   class Point(Base):
       __tablename__ = "point"
       id: Mapped[int] = mapped_column(primary_key=True)
       x: Mapped[int]
       y: Mapped[int]

       def __init__(self, x, y, **kw):
           super().__init__(x=x, y=y, **kw)
           self.x_plus_y = x + y

   @event.listens_for(Point, "load")
   def receive_load(target, context):
       target.x_plus_y = target.x + target.y
   ```

   새로 고침 이벤트도 사용한다면, 필요에 따라 다음과 같이 하나의 콜러블 위에 이벤트 훅을 쌓을 수 있습니다:

   ```python
   @event.listens_for(Point, "load")
   @event.listens_for(Point, "refresh")
   @event.listens_for(Point, "refresh_flush")
   def receive_load(target, context, attrs=None):
       target.x_plus_y = target.x + target.y
   ```

   위에서 `attrs` 어트리뷰트는 `refresh` 및 `refresh_flush` 이벤트에서 제공되며, 새로 고쳐지는 어트리뷰트 이름의 리스트를 나타냅니다.

### 매핑된 클래스, 인스턴스, 매퍼의 런타임 인트로스펙션

[`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 사용하여 매핑된 클래스에는 모든 매핑에 공통적인 몇 가지 어트리뷰트도 있습니다.

- `__mapper__` 어트리뷰트는 클래스와 연관된 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 참조합니다:

  ```python
  mapper = User.__mapper__
  ```

  이 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 매핑된 클래스에 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용할 때 반환되는 것이기도 합니다:

  ```python
  from sqlalchemy import inspect

  mapper = inspect(User)
  ```
- `__table__` 어트리뷰트는 클래스가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), 더 일반적으로는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 참조합니다:

  ```python
  table = User.__table__
  ```

  이 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 [`Mapper.local_table`](mapping_api.md#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table") 어트리뷰트를 사용할 때 반환되는 것이기도 합니다:

  ```python
  table = inspect(User).local_table
  ```

  클래스가 자체 테이블이 없는 서브클래스인 단일 테이블 상속 매핑의 경우, [`Mapper.local_table`](mapping_api.md#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table") 어트리뷰트와 `.__table__` 어트리뷰트는 `None`입니다. 이 클래스에 대한 쿼리에서 실제로 선택되는 “selectable”을 가져오려면 [`Mapper.selectable`](mapping_api.md#sqlalchemy.orm.Mapper.selectable "sqlalchemy.orm.Mapper.selectable") 어트리뷰트를 사용합니다:

  ```python
  table = inspect(User).selectable
  ```

#### Mapper 객체 인스펙션

앞 섹션에서 보았듯이, [런타임 검사 API](../core/inspection.md#core-inspection-toplevel) 시스템을 사용하면 매핑 방법에 관계없이 모든 매핑된 클래스에서 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 얻을 수 있습니다. [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하여 매핑된 클래스에서 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 얻습니다:

```python
>>> from sqlalchemy import inspect
>>> insp = inspect(User)
```

[`Mapper.columns`](mapping_api.md#sqlalchemy.orm.Mapper.columns "sqlalchemy.orm.Mapper.columns")를 비롯한 상세한 정보를 사용할 수 있습니다:

```python
>>> insp.columns
<sqlalchemy.util._collections.OrderedProperties object at 0x102f407f8>
```

이는 리스트 형식으로 보거나 개별 이름으로 볼 수 있는 네임스페이스입니다:

```python
>>> list(insp.columns)
[Column('id', Integer(), table=<user>, primary_key=True, nullable=False), Column('name', String(length=50), table=<user>), Column('fullname', String(length=50), table=<user>), Column('nickname', String(length=50), table=<user>)]
>>> insp.columns.name
Column('name', String(length=50), table=<user>)
```

다른 네임스페이스로는 모든 매핑된 어트리뷰트와 하이브리드, 연관 프록시를 포함하는 [`Mapper.all_orm_descriptors`](mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")가 있습니다:

```python
>>> insp.all_orm_descriptors
<sqlalchemy.util._collections.ImmutableProperties object at 0x1040e2c68>
>>> insp.all_orm_descriptors.keys()
['fullname', 'nickname', 'name', 'id']
```

[`Mapper.column_attrs`](mapping_api.md#sqlalchemy.orm.Mapper.column_attrs "sqlalchemy.orm.Mapper.column_attrs")도 있습니다:

```python
>>> list(insp.column_attrs)
[<ColumnProperty at 0x10403fde0; id>, <ColumnProperty at 0x10403fce8; name>, <ColumnProperty at 0x1040e9050; fullname>, <ColumnProperty at 0x1040e9148; nickname>]
>>> insp.column_attrs.name
<ColumnProperty at 0x10403fce8; name>
>>> insp.column_attrs.name.expression
Column('name', String(length=50), table=<user>)
```

더 보기

[`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")

#### 매핑된 인스턴스 인스펙션

[`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수는 매핑된 클래스의 인스턴스에 관한 정보도 제공합니다. 클래스 자체가 아니라 매핑된 클래스의 인스턴스에 적용하면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")라는 객체가 반환됩니다. 이 객체는 클래스가 사용하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 대한 링크뿐 아니라, 현재 값과 그 값이 데이터베이스에서 로드된 값과 어떻게 관련되는지를 포함하여 인스턴스 안의 개별 어트리뷰트 상태에 관한 정보를 제공하는 상세한 인터페이스를 제공합니다.

데이터베이스에서 로드된 `User` 클래스의 인스턴스가 있다고 가정합니다:

```python
>>> u1 = session.scalars(select(User)).first()
```

[`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수는 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체를 반환합니다:

```python
>>> insp = inspect(u1)
>>> insp
<sqlalchemy.orm.state.InstanceState object at 0x7f07e5fec2e0>
```

이 객체로 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 같은 요소를 볼 수 있습니다:

```python
>>> insp.mapper
<Mapper at 0x7f07e614ef50; User>
```

객체가 [연결된](../glossary.md#term-attached) [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있으면 그것도 볼 수 있습니다:

```python
>>> insp.session
<sqlalchemy.orm.session.Session object at 0x7f07e614f160>
```

객체의 현재 [영속화 상태](session_state_management.md#session-object-states)에 관한 정보는 다음과 같습니다:

```python
>>> insp.persistent
True
>>> insp.pending
False
```

로드되지 않았거나 [지연 로드된](../glossary.md#term-lazy-loaded) 어트리뷰트와 같은 어트리뷰트 상태 정보는 다음과 같습니다(`addresses`가 매핑된 클래스에서 관련 클래스로 가는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 참조한다고 가정합니다):

```python
>>> insp.unloaded
{'addresses'}
```

마지막 플러시 이후 수정되지 않은 어트리뷰트와 같이, 어트리뷰트의 현재 Python 내 상태에 관한 정보는 다음과 같습니다:

```python
>>> insp.unmodified
{'nickname', 'name', 'fullname', 'id'}
```

마지막 플러시 이후 어트리뷰트가 수정된 구체적인 이력도 볼 수 있습니다:

```python
>>> insp.attrs.nickname.value
'nickname'
>>> u1.nickname = "new nickname"
>>> insp.attrs.nickname.history
History(added=['new nickname'], unchanged=(), deleted=['nickname'])
```

더 보기

[`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")

[`InstanceState.attrs`](internals.md#sqlalchemy.orm.InstanceState.attrs "sqlalchemy.orm.InstanceState.attrs")

[`AttributeState`](internals.md#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState")

[[1](#id2)]

Python 2에서 실행할 때는 Python 2의 “구식(old style)” 클래스만이 호환되지 않는 유일한 종류의 클래스입니다. Python 2에서 코드를 실행할 때는 모든 클래스가 Python `object` 클래스를 확장해야 합니다. Python 3에서는 항상 그렇습니다.

[[2](#id3)]

“비기본 매퍼(non primary mapper)”라는 레거시 기능이 있습니다. 이 기능을 사용하면 이미 매핑된 클래스에 추가 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 연관시킬 수 있지만, 이 매퍼는 클래스에 계측을 적용하지 않습니다. 이 기능은 SQLAlchemy 1.3부터 사용 중단되었습니다.
