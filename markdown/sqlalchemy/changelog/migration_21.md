<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_21.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 2.1의 새로운 기능

이 문서에 관하여

이 문서는 SQLAlchemy 버전 2.0과 버전 2.1 사이의 변경 사항을 설명합니다.

## 소개

이 가이드는 SQLAlchemy 버전 2.1의 새로운 기능을 소개하고, SQLAlchemy 2.0 시리즈에서 2.1로 애플리케이션을 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 문서화합니다.

하위 호환되지 않을 수 있는 동작 변경에 대해서는 동작 변경에 관한 절을 주의 깊게 검토하세요.

## 일반

### Python 버전 호환성은 버전 3.11부터 시작

2.1 시리즈가 현재 릴리스된 Python 버전을 계속 따라가면서도 Python 버전 호환성을 유지할 여유 기간을 최대한 확보할 수 있도록, 2026년 10월의 Python 3.10 EOL에 대비하여 2026년 8월부로 Python 3.10 지원을 중단합니다. 목표는 다른 모든 SQLAlchemy 주요 릴리스 시리즈에서 그랬듯이 2.1 시리즈의 릴리스 기간 내내 어떤 Python 버전도 지원을 중단할 필요가 없게 하는 것입니다. SQLAlchemy의 1.4 및 2.0 시리즈는 각각 수명이 4년이었으므로 매우 긴 Python 릴리스 계열(SQLAlchemy 2.0의 경우 3.7부터 3.15까지)을 지원해야 했습니다. 2.1 시리즈는 EOL에 도달할 때까지 지원해야 할 범위가 조금 더 짧기를 기대합니다.

### asyncio의 “greenlet” 의존성은 더 이상 기본으로 설치되지 않음

SQLAlchemy 1.4와 2.0은 [asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 확장에 필요한 `greenlet` 의존성을 소스에서 빌드하지 않고 미리 빌드된 휠로 PyPI에서 설치할 수 있는지 판단하기 위해 복잡한 표현식을 사용했습니다. 일부 플랫폼에서는 `greenlet`의 소스 빌드가 항상 간단하지는 않기 때문입니다.

이 접근 방식의 단점으로는 PyPI에 휠로 게시된 `greenlet` 버전이 정확히 무엇인지 SQLAlchemy가 추적해야 했다는 점, setup 표현식이 `poetry`와 같은 일부 패키지 관리 도구에서 문제를 일으켰다는 점, asyncio 확장을 사용하지 않는다면 전혀 문제가 없는데도 `greenlet` **없이** SQLAlchemy를 설치할 수 없었다는 점이 있었습니다.

이러한 문제는 `greenlet`을 전적으로 `[asyncio]` 대상 안에만 둠으로써 모두 해결됩니다. 유일한 단점은 asyncio 확장 사용자가 이 추가 설치 의존성을 알고 있어야 한다는 것입니다.

[#10197](https://www.sqlalchemy.org/trac/ticket/10197)

## ORM - 새 기능

### 세션 수준 실행 옵션 추가

이제 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker"), [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session"), [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession"), [`async_sessionmaker`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker") 생성자가 [`Session.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session") 매개변수를 받습니다. 이 매개변수는 해당 세션 인스턴스 안의 모든 작업에 적용되는 실행 옵션 딕셔너리를 설정합니다. 이 옵션은 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 및 [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")와 같은 명시적 쿼리 실행뿐 아니라, 트랜잭션을 위해 처음 확보되는 시점의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에도 전파됩니다. 따라서 `schema_translate_map`과 같은 실행 옵션과 사용자 정의 옵션이 다음을 포함해 세션 안의 **모든** 작업에 적용됩니다.

- 플러시 작업(작업 단위가 내보내는 INSERT/UPDATE/DELETE)
- [`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 같은 이벤트 훅
- 즉시 로더 쿼리

예를 들어 `schema_translate_map`을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 적용하여 쿼리와 플러시 모두에 효력이 있게 할 수 있습니다:

```python
session = Session(
    engine,
    execution_options={"schema_translate_map": {None: "my_schema"}},
)

# schema_translate_map takes effect for both queries and flushes
session.add(MyObject(data="some data"))
session.commit()

results = session.scalars(select(MyObject)).all()
```

[`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 같은 이벤트 훅에서 사용하는 사용자 정의 실행 옵션도 플러시 작업 중에 사용할 수 있습니다:

```python
session = Session(engine, execution_options={"my_audit_flag": True})

@event.listens_for(engine, "before_cursor_execute")
def receive_before_cursor_execute(
    conn, cursor, statement, parameters, context, executemany
):
    if context.execution_options.get("my_audit_flag"):
        log.info("Executing: %s", statement)

session.add(SomeObject())
session.flush()  # before_cursor_execute sees my_audit_flag=True
```

[#12659](https://www.sqlalchemy.org/trac/ticket/12659)

[#13346](https://www.sqlalchemy.org/trac/ticket/13346)

### 새로운 하이브리드 DML 훅 기능

기존 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 데코레이터를 보완하기 위해 새 데코레이터 [`hybrid_property.bulk_dml()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml")이 추가되었습니다. 이 데코레이터는 ORM이 활성화된 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 또는 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")를 다룰 때 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달되는 매개변수 딕셔너리에 대해서만 동작합니다:

```python
from typing import MutableMapping
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

class Location(Base):
    __tablename__ = "location"

    id: Mapped[int] = mapped_column(primary_key=True)
    x: Mapped[int]
    y: Mapped[int]

    @hybrid_property
    def coordinates(self) -> Point:
        return Point(self.x, self.y)

    @coordinates.inplace.bulk_dml
    @classmethod
    def _coordinates_bulk_dml(
        cls, mapping: MutableMapping[str, Any], value: Point
    ) -> None:
        mapping["x"] = value.x
        mapping["y"] = value.y
```

또한 새 헬퍼 [`from_dml_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column")이 추가되었습니다. 이 헬퍼는 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 훅과 함께 사용하여 UPDATE 문의 SET 절에 있는 다른 곳의 열 표현식을 재사용함을 나타낼 수 있습니다:

```python
from sqlalchemy import from_dml_column

class Product(Base):
    __tablename__ = "product"

    id: Mapped[int] = mapped_column(primary_key=True)
    price: Mapped[float]
    tax_rate: Mapped[float]

    @hybrid_property
    def total_price(self) -> float:
        return self.price * (1 + self.tax_rate)

    @total_price.inplace.update_expression
    @classmethod
    def _total_price_update_expression(cls, value: Any) -> List[Tuple[Any, Any]]:
        return [(cls.price, value / (1 + from_dml_column(cls.tax_rate)))]
```

위 예제에서 UPDATE의 SET 절에 `tax_rate` 열도 지정되어 있으면, `tax_rate` 열의 이전 값을 사용하는 대신 그 표현식이 `total_price` 표현식에 사용됩니다.

```pycon+sql
>>> from sqlalchemy import update
>>> print(update(Product).values({Product.tax_rate: 0.08, Product.total_price: 125.00}))
UPDATE product SET tax_rate=:tax_rate, price=(:param_1 / (:tax_rate + :param_2))
```

대상 열이 생략되면 [`from_dml_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column")은 원래의 열 표현식을 사용하는 방식으로 대체됩니다.

```pycon+sql
>>> from sqlalchemy import update
>>> print(update(Product).values({Product.total_price: 125.00}))
UPDATE product SET price=(:param_1 / (tax_rate + :param_2))
```

더 보기

[ORM 대량 INSERT 및 UPDATE 지원하기](../orm/extensions/hybrid.md#hybrid-bulk-update)

[#12496](https://www.sqlalchemy.org/trac/ticket/12496)

### ORM 매핑 사용자 정의를 위한 새로운 RegistryEvents 시스템

SQLAlchemy 2.1은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 한정된 이벤트 훅을 제공하는 [`RegistryEvents`](../orm/events.md#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents")를 도입합니다. 이러한 이벤트에는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 설정할 수 있는 같은 이름의 이벤트를 보완하는 [`RegistryEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")와 [`RegistryEvents.after_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured"), 그리고 ORM Annotated Declarative 타입 해석 과정에 프로그래밍 방식으로 접근할 수 있게 하는 [`RegistryEvents.resolve_type_annotation()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation")이 포함됩니다. [**PEP 695**](https://peps.python.org/pep-0695/) 타입 별칭을 포함하여 모든 종류의 타입 계층에 대한 해석 체계를 자동화된 방식으로 정의하는 방법을 보여 주는 예제가 제공됩니다.

예를 들면 다음과 같습니다:

```python
from typing import Any

from sqlalchemy import event
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import registry as RegistryType
from sqlalchemy.orm import TypeResolve
from sqlalchemy.types import TypeEngine

class Base(DeclarativeBase):
    pass

@event.listens_for(Base, "resolve_type_annotation")
def resolve_custom_type(resolve_type: TypeResolve) -> TypeEngine[Any] | None:
    if resolve_type.resolved_type is MyCustomType:
        return MyCustomSQLType()
    else:
        return None

@event.listens_for(Base, "after_configured")
def after_base_configured(registry: RegistryType) -> None:
    print(f"Registry {registry} fully configured")
```

더 보기

[이벤트를 사용해 프로그래밍 방식으로 타입 해석하기](../orm/declarative_tables.md#orm-declarative-resolve-type-event) - [`RegistryEvents.resolve_type_annotation()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 이벤트 사용에 관한 전체 문서

[`RegistryEvents`](../orm/events.md#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents") - 모든 레지스트리 이벤트에 대한 전체 API 레퍼런스

[#9832](https://www.sqlalchemy.org/trac/ticket/9832)

#### Declarative의 `__declare_first__()`와 `__declare_last__()`가 레지스트리 이벤트를 사용함

이제 declarative의 `__declare_first__()`와 `__declare_last__()` 훅은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 생성될 때 설정되는 [`RegistryEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured") 및 [`RegistryEvents.after_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured") 리스너에 의해 호출됩니다. 이전에는 이러한 훅을 사용하는 모든 매핑된 클래스가 각자 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 전체에 걸친 리스너를 설정했고, 이 리스너가 해당 클래스에 대한 영구 참조를 유지했기 때문에 클래스와 그 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 결코 가비지 컬렉션될 수 없었습니다.

리스너가 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 국한되므로, 이제 이 훅은 프로세스 안의 아무 레지스트리나 구성될 때마다 호출되는 것이 아니라 해당 레지스트리가 구성될 때만 호출되며, 폐기된 레지스트리에 대해서는 전혀 호출되지 않습니다. 단일 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 사용하는 애플리케이션에서는 동작 변화가 없습니다.

이제 이 훅은 클래스의 declarative 스캔 과정이 아니라 클래스가 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 추가될 때 탐색됩니다. 따라서 이전에는 조용히 무시되던, [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")를 사용해 매핑된 클래스에도 효력이 있습니다.

더 보기

[__declare_first__() 훅과 __declare_last__() 훅의 순서](../orm/declarative_config.md#declarative-declare-ordering)

[#9147](https://www.sqlalchemy.org/trac/ticket/9147)

### ORM Relationship의 back_populates에 콜러블 허용

IDE 수준의 린트와 타입 검사에 더 적합한 코드를 작성할 수 있도록, 이제 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수는 클래스에 바인딩된 어트리뷰트에 대한 직접 참조와, 같은 역할을 하는 람다를 모두 받습니다:

```python
class A(Base):
    __tablename__ = "a"

    id: Mapped[int] = mapped_column(primary_key=True)

    # use a lambda: to link to B.a directly when it exists
    bs: Mapped[list[B]] = relationship(back_populates=lambda: B.a)

class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))

    # A.bs already exists, so can link directly
    a: Mapped[A] = relationship(back_populates=A.bs)
```

[#10050](https://www.sqlalchemy.org/trac/ticket/10050)

### Session.binds와 AsyncSession.binds가 공개 컬렉션이 됨

[`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 매개변수와 [`Session.bind_mapper()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper") 및 [`Session.bind_table()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 메서드로 설정한 매퍼별/테이블별 바인드를 이제 [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")로 공개적으로 사용할 수 있습니다. 이전에는 이 컬렉션이 공개 접근자 없이 이름이 맹글링된 비공개 어트리뷰트에 저장되었습니다:

```python
session = Session(binds={User: engine})

session.binds  # {User: engine, users_table: engine}
```

키는 원래 전달된 것에서 정규화됩니다. 매퍼나 매핑된 클래스는 매핑된 클래스와 그 클래스의 각 selectable 양쪽 아래에 모두 등록되며, 그래서 위에서 `users` 테이블이 `User` 클래스와 함께 나타납니다.

이 컬렉션은 불변 딕셔너리이며, 새 바인드가 추가될 때마다 변경되는 것이 아니라 교체되므로, 이전에 보관해 둔 참조에는 이후의 변경 사항이 나타나지 않습니다:

```python
before = session.binds

session.bind_mapper(Address, engine)

assert session.binds is not before
```

#### AsyncSession 바인드

이전에는 [`AsyncSession.bind`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind "sqlalchemy.ext.asyncio.AsyncSession.bind")와 [`AsyncSession.binds`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.binds "sqlalchemy.ext.asyncio.AsyncSession.binds")가 생성자에 전달된 것만 기록했고, 해당 매개변수가 생략되면 아예 설정되지 않은 상태로 남았기 때문에, 기본값으로 생성된 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에서 어느 쪽 어트리뷰트에 접근해도 `AttributeError`가 발생했습니다. 이제 둘 다 항상 존재합니다:

```python
async_session = AsyncSession()

async_session.bind  # None
async_session.binds  # {}
```

이제 둘 다 하위의 [`AsyncSession.sync_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 있는 해당 컬렉션에서 파생되며, 각 바인드는 처음 설정할 때 쓰인 [`AsyncEngine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 또는 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")으로 다시 변환됩니다. 따라서 생성 이후에 설정된 바인드도 반영됩니다:

```python
async_session = AsyncSession()

async_session.bind = async_engine

assert async_session.bind is async_engine

# the synchronous Engine is what's actually established on sync_session
assert async_session.sync_session.bind is async_engine.sync_engine
```

[`AsyncSession.binds`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.binds "sqlalchemy.ext.asyncio.AsyncSession.binds")의 키는 동기 측 컬렉션의 키이므로, [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")와 같은 방식으로 정규화됩니다. 이 컬렉션은 파생된 것이므로 읽기 전용이며, 바인드는 생성자에 [`AsyncSession.binds`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.params.binds "sqlalchemy.ext.asyncio.AsyncSession") 매개변수를 전달하여 설정합니다.

같은 맥락에서 새로운 [`AsyncSession.get_async_bind()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind") 메서드는 [`AsyncSession.get_bind()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에 대응하는 asyncio용 메서드로, 같은 방식으로 바인드를 결정하지만 [`AsyncSession.sync_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")이 사용하는 동기 객체가 아니라 asyncio 객체를 반환합니다:

```python
async_session = AsyncSession(binds={User: async_engine})

async_session.get_async_bind(User)  # the AsyncEngine
async_session.get_bind(User)  # its .sync_engine
```

`bind` 인수도 asyncio 객체로 지정하며 들어올 때 변환되므로, 명시적으로 전달한 바인드는 그대로 다시 나옵니다:

```python
async_session.get_async_bind(User, bind=some_async_engine)
# some_async_engine
```

생성 이후에 추가되는 바인드는 새로운 [`AsyncSession.bind_mapper()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind_mapper "sqlalchemy.ext.asyncio.AsyncSession.bind_mapper") 및 [`AsyncSession.bind_table()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind_table "sqlalchemy.ext.asyncio.AsyncSession.bind_table") 메서드를 거칩니다. 이 메서드들은 asyncio 바인드를 받으며 [`Session.bind_mapper()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper") 및 [`Session.bind_table()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")에 대응합니다:

```python
async_session.bind_mapper(User, async_engine)
async_session.bind_table(users_table, other_async_engine)
```

[`AsyncSession.sync_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 직접 설정된 바인드처럼, 이 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 대응하는 asyncio 객체를 알지 못하는 바인드는 변환할 수 없으므로 [`AsyncBindNotFound`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.exc.AsyncBindNotFound "sqlalchemy.ext.asyncio.exc.AsyncBindNotFound") 예외를 발생시킵니다. 각 바인드가 어떤 asyncio 객체에서 파생되었는지 알 수 있도록, 바인드는 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 자체에 설정해야 합니다.

위의 모든 항목은 각각 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session")과 [`async_scoped_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")에서 프록시됩니다.

[#13563](https://www.sqlalchemy.org/trac/ticket/13563)

## ORM - 동작 변경 및 개선

### ORM 매핑 데이터클래스가 더 이상 암시적 `default`와 컬렉션 기반 `default_factory`를 `__dict__`에 채우지 않음

이 동작 변경은 2.0에서 도입된 SQLAlchemy의 [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능과 관련해 널리 보고된 문제를 해결합니다. SQLAlchemy ORM에는 언제나 ORM 매핑 클래스의 특정 어트리뷰트가 능동적으로 설정된 값(그 값이 `None`인 경우 포함)을 가지고 있는지, 아니면 어트리뷰트가 아예 설정되지 않았는지에 따라 다르게 동작하는 특성이 있었습니다. Declarative Dataclass Mapping이 도입되었을 때, [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수는 생성되는 `__init__` 메서드에 데이터클래스 수준 기본값이 존재하도록 설정하는 새로운 기능을 도입했습니다. 여기에는 널리 쓰이는 여러 작업 방식을 깨뜨리는 안타까운 부작용이 있었으며, 그중 가장 두드러진 것은 다대일 참조 대신 외래 키 값으로 ORM 객체를 생성하는 것입니다:

```python
class Base(MappedAsDataclass, DeclarativeBase):
    pass

class Parent(Base):
    __tablename__ = "parent"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)

    related_id: Mapped[int | None] = mapped_column(ForeignKey("child.id"), default=None)
    related: Mapped[Child | None] = relationship(default=None)

class Child(Base):
    __tablename__ = "child"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
```

위 매핑에서 `Parent`에 대해 생성되는 `__init__` 메서드는 Python 코드로 다음과 같습니다:

```python
def __init__(self, related_id=None, related=None): ...
```

이는 `related_id`만으로 새 `Parent`를 생성하면 `__dict__`에 `related_id`와 `related`가 모두 채워진다는 뜻입니다:

```python
# 2.0 behavior; will INSERT NULL for related_id due to the presence
# of related=None
>>> p1 = Parent(related_id=5)
>>> p1.__dict__
{'related_id': 5, 'related': None, '_sa_instance_state': ...}
```

`'related'`의 값이 `None`이면 SQLAlchemy는 존재하는 `'related_id'` 값보다 관련 `Child`가 없다는 쪽을 우선하므로, 그 값은 버려지고 `'related_id'`에는 대신 `NULL`이 삽입됩니다.

새로운 동작에서는 `__init__` 메서드가 아래 예제와 같은 모습이 되며, `'related'`의 존재하지 않는 값을 무시해야 함을 나타내는 특수 상수 `DONT_SET`을 사용합니다. 이로써 클래스가 SQLAlchemy ORM 매핑 클래스의 전통적인 동작 방식에 더 가깝게 동작할 수 있습니다:

```python
def __init__(self, related_id=DONT_SET, related=DONT_SET): ...
```

그러면 `__dict__`에서 `related`가 생략되고 이후 `related_id=5`로 INSERT를 실행하는, 기대한 동작을 따르는 `__dict__` 구성을 얻게 됩니다:

```python
# 2.1 behavior; will INSERT 5 for related_id
>>> p1 = Parent(related_id=5)
>>> p1.__dict__
{'related_id': 5, '_sa_instance_state': ...}
```

#### 데이터클래스 기본값이 __dict__ 대신 디스크립터를 통해 전달됨

위 동작은 한 걸음 더 나아갑니다. `None`이 아닌 기본값을 존중하기 위해, 데이터클래스 수준 기본값(즉 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column"), [`column_property.default`](../orm/mapping_api.md#sqlalchemy.orm.column_property.params.default "sqlalchemy.orm.column_property"), [`deferred.default`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred.params.default "sqlalchemy.orm.deferred") 매개변수 중 하나로 설정한 값)이 Python [descriptor](../glossary.md#term-descriptor) 수준에서 전달되도록 합니다. 여기에는 채워지지 않은 열에 대해 보통 `None`을 반환하는 SQLAlchemy 어트리뷰트 시스템의 메커니즘이 사용되므로, 기본값이 `__dict__`에 채워지지 않더라도 어트리뷰트에 접근하면 여전히 전달됩니다. 이 동작은 `init=False`도 포함하는 필드에 기본값이 지정되었을 때 Python의 dataclasses 모듈 자체가 하는 방식에 기반합니다.

아래 예제에서는 불변 기본값 `"default_status"`가 `status`라는 열에 적용됩니다:

```python
class Base(MappedAsDataclass, DeclarativeBase):
    pass

class SomeObject(Base):
    __tablename__ = "parent"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)

    status: Mapped[str] = mapped_column(default="default_status")
```

위 매핑에서 매개변수 없이 `SomeObject`를 생성하면 `__dict__` 안에는 어떤 값도 들어가지 않지만, 디스크립터를 통해 기본값이 전달됩니다:

```python
# object is constructed with no value for ``status``
>>> s1 = SomeObject()

# the default value is not placed in ``__dict__``
>>> s1.__dict__
{'_sa_instance_state': ...}

# but the default value is delivered at the object level via descriptor
>>> s1.status
'default_status'

# the value still remains unpopulated in ``__dict__``
>>> s1.__dict__
{'_sa_instance_state': ...}
```

[`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")로 전달된 값은 이전과 마찬가지로 하위 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에도 할당되며, 거기서 INSERT 문의 Python 수준 기본값으로 작용합니다. 따라서 객체의 `__dict__`에는 기본값이 결코 채워지지 않지만, INSERT에는 여전히 매개변수 집합에 그 값이 포함됩니다. 이는 본질적으로 Declarative Dataclass Mapping 시스템이 전통적인 ORM 매핑 클래스에 더 가깝게 동작하도록 수정하는 것이며, 여기서 “기본값”은 말 그대로 열 수준의 기본값을 의미합니다.

#### init 없이도 객체에서 데이터클래스 기본값에 접근 가능

새 동작은 `init=False`일 때 Python 데이터클래스 자체가 하는 것과 비슷한 방식으로 디스크립터를 사용하므로, 새 기능은 이 동작도 구현합니다. 이는 필드가 `__init__()` 메서드에 전혀 포함되지 않더라도 ORM 매핑 클래스가 해당 필드의 기본값을 전달할 수 있는 완전히 새로운 동작입니다. 아래 매핑에서 `status` 필드는 `init=False`로 구성되어 있으므로 생성자에 전혀 포함되지 않습니다:

```python
class Base(MappedAsDataclass, DeclarativeBase):
    pass

class SomeObject(Base):
    __tablename__ = "parent"
    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    status: Mapped[str] = mapped_column(default="default_status", init=False)
```

인수 없이 `SomeObject()`를 생성하면, 디스크립터를 통해 전달되는 기본값에 인스턴스에서 접근할 수 있습니다:

```python
>>> so = SomeObject()
>>> so.status
'default_status'
```

#### 컬렉션 기반 관계의 default_factory가 내부적으로 DONT_SET을 사용함

이 동작 변경에 뒤늦게 추가된 내용으로, 컬렉션 기반 관계에서 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship") 매개변수를 사용할 때도 동등한 동작이 적용됩니다. 이 매개변수는 어노테이션의 왼쪽에 명시된 바로 그 컬렉션 클래스(또는 사용자 정의 [`relationship.collection_class`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")의 경우 그 기반이 되는 일반 `list`, `set`, `dict` 타입)로 제한된다고 [문서화되어](../orm/dataclasses.md#orm-declarative-dc-relationships) 있으며, 이제 이 제한이 매퍼 구성 시점에 강제됩니다:

```python
class Parent(Base):
    __tablename__ = "parents"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    name: Mapped[str]

    children: Mapped[list["Child"]] = relationship(default_factory=list)
```

위 매핑에서 실제 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship") 매개변수는 내부적으로 교체되어, 다대일 관계의 [`relationship.default`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship")에 적용되는 것과 같은 `DONT_SET` 상수를 대신 사용합니다. SQLAlchemy의 기존 어트리뷰트 접근 시 컬렉션 동작은 접근할 때 언제나처럼 일어납니다:

```python
>>> p1 = Parent(name="p1")
>>> p1.children
[]
```

[`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")에 대한 이 변경은, 실제로는 병합된 컬렉션이 들어오기를 원하는 새 객체에 빈 컬렉션이 강제로 들어가는, 비슷한 병합 관련 상황을 해결합니다.

#### 관련 변경 사항

이 변경에는 다음과 같은 API 변경이 포함됩니다.

- [`relationship.default`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship") 매개변수가 있는 경우 `None` 값만 받으며, 관계가 최종적으로 다대일 관계이거나 [`relationship.uselist`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")를 `False`로 설정하는 관계일 때만 받아들여집니다.
- [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")와 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") 매개변수는 상호 배타적이며, 한 번에 하나만 전달할 수 있습니다. 두 매개변수의 동작은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 수준에서는 동등하지만, Declarative Dataclass Mapping 수준에서는 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")만 디스크립터 접근을 통해 데이터클래스 수준 기본값을 실제로 설정합니다. [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")를 사용하면 전통적인 ORM 매핑 클래스에서와 마찬가지로 INSERT가 일어날 때까지 인스턴스의 객체 어트리뷰트가 `None`을 기본값으로 갖습니다.

[#12168](https://www.sqlalchemy.org/trac/ticket/12168)

### `exclude_properties`로 선언된 어트리뷰트를 제외하는 방식은 사용 중단됨. `unmapped_column()` 사용

[ORM 매핑 데이터클래스가 더 이상 암시적 default와 컬렉션 기반 default_factory를 __dict__에 채우지 않음](#change-12168)에서 설명한 변경의 결과로, [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")를 포함하는 ORM 매핑 데이터클래스 어트리뷰트는 [`Mapper.exclude_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper")에 이름이 지정되거나 [`Mapper.include_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper")에서 생략되더라도 매핑된 상태로 유지됩니다. 아래 매핑의 의도는 `legacy_status`가 `some_table` 테이블의 열이지만 `SomeObject` 클래스의 일부는 아니도록 하는 것입니다:

```python
class Base(MappedAsDataclass, DeclarativeBase):
    pass

class SomeObject(Base):
    __tablename__ = "some_table"
    __mapper_args__ = {"exclude_properties": ["legacy_status"]}

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    data: Mapped[str]
    legacy_status: Mapped[str] = mapped_column(default="default_status")
```

SQLAlchemy 2.0에서는 위 매핑이 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서 `legacy_status`를 생략했습니다. 2.1에서는 데이터클래스 수준 기본값을 전달하는 디스크립터가 해당 어트리뷰트에 미리 설정되므로, `exclude_properties` 설정과 관계없이 어트리뷰트가 매핑되며, 이 열은 다른 매핑된 열과 마찬가지로 SELECT, INSERT, UPDATE 문에 포함됩니다.

[`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 대신 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")를 사용하고 [`mapped_column.init`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.init "sqlalchemy.orm.mapped_column")을 `False`로 설정하면 상황이 조금 나아집니다. 데이터클래스 수준 기본값이 없으므로 어트리뷰트가 `__init__()` 메서드뿐 아니라 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서도 생략되기 때문입니다. 하지만 어트리뷰트가 데이터클래스에서 완전히 생략되는 것은 아닙니다. 인스턴스에 대응하는 어트리뷰트가 없는 데이터클래스 필드로 남아 있으므로, `__repr__()` 및 `__eq__()`와 같이 데이터클래스가 생성한 메서드와 `dataclasses.asdict()`와 같은 함수가 `AttributeError`를 발생시킵니다.

클래스 자체에 선언된 어트리뷰트를 제외하기 위해 [`Mapper.exclude_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper")와 [`Mapper.include_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper")를 사용하는 것은 지원되는 패턴이었던 적이 없습니다. 이 매개변수들은 `__table__`, `__table_args__` 또는 테이블 리플렉션을 사용할 때처럼 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에만 존재하는 열을 위한 것입니다. 2.1.5부터 이러한 사용은 사용 중단되었으며, 해당 어트리뷰트가 최종적으로 제외되는지와 관계없이 사용 중단 경고를 내보냅니다.

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 매핑되지 않는 열을 선언하려면, 마찬가지로 2.1.5에서 새로 추가된 [`Unmapped`](../orm/mapping_api.md#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 어노테이션과 [`unmapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column") 구문을 대신 사용합니다:

```python
class SomeObject(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    data: Mapped[str]
    legacy_status: Unmapped[str] = unmapped_column(default="default_status")
```

위에서 `legacy_status`는 `some_table` 테이블에 존재하며, [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")와 데이터클래스, 그리고 그 `__init__()` 메서드에서는 생략됩니다. [`unmapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")만 구성하므로, [`unmapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_column.params.default "sqlalchemy.orm.unmapped_column") 매개변수는 엄격하게 Core 수준의 열 기본값이며 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")로 전달됩니다. 이 값은 ORM이 해당 클래스에 대해 INSERT를 내보낼 때 계속 효력을 가집니다.

더 보기

[테이블에 속하지만 매핑되지 않는 열](../orm/declarative_tables.md#orm-declarative-unmapped-column)

[#13650](https://www.sqlalchemy.org/trac/ticket/13650)

### 세션 자동 플러시 동작이 무조건 수행되도록 단순화됨

세션 자동 플러시 동작이 단순화되어, ORM 문이 실행되는지 Core 문이 실행되는지와 관계없이 실행이 일어날 때마다 무조건 세션을 플러시합니다. 이 변경은 ORM 관련 문이 감지되었을 때만 플러시하던 이전의 조건부 로직을 제거합니다.

이전에는 세션이 ORM 쿼리를 실행할 때만 자동 플러시했습니다:

```python
# 2.0 behavior - autoflush only occurred for ORM statements
session.add(User(name="new user"))

# This would trigger autoflush
users = session.execute(select(User)).scalars().all()

# This would NOT trigger autoflush
result = session.execute(text("SELECT * FROM users"))
```

2.1에서는 모든 문 실행에 대해 자동 플러시가 일어납니다:

```python
# 2.1 behavior - autoflush occurs for all executions
session.add(User(name="new user"))

# Both of these now trigger autoflush
users = session.execute(select(User)).scalars().all()
result = session.execute(text("SELECT * FROM users"))
```

이 변경은 모든 종류의 SQL 실행에 걸쳐 더 일관되고 예측 가능한 세션 동작을 제공합니다.

[#9809](https://www.sqlalchemy.org/trac/ticket/9809)

### ORM Composite의 None 반환에 대한 새 규칙

이제 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")로 구성한 ORM 복합 어트리뷰트는 새 매개변수 [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite")을 사용하여 `None`을 반환해야 하는지 여부를 지정할 수 있습니다. 기본적으로 복합 어트리뷰트는 이제 모든 경우에 None이 아닌 객체를 반환합니다. 이전 2.0에서는 모든 복합 열의 값이 `None`인 보류(pending) 객체에 대해 `None` 값이 반환되었습니다.

다음과 같은 복합 매핑이 있다고 하겠습니다:

```python
import dataclasses

@dataclasses.dataclass
class Point:
    x: int | None
    y: int | None

class Base(DeclarativeBase):
    pass

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    start: Mapped[Point] = composite(mapped_column("x1"), mapped_column("y1"))
    end: Mapped[Point] = composite(mapped_column("x2"), mapped_column("y2"))
```

보류 중인 `Vertex` 객체를 생성할 때 `x1`, `y1`, `x2`, `y2` 열의 초깃값은 `None`입니다. 버전 2.0에서는 이 단계에서 복합 어트리뷰트에 접근하면 자동으로 `None`이 반환되었습니다:

```python
>>> v1 = Vertex()
>>> v1.start
None
```

2.1에서 기본 동작은 어트리뷰트가 `None`으로 설정된 복합 클래스를 반환하는 것입니다:

```python
>>> v1 = Vertex()
>>> v1.start
Point(x=None, y=None)
```

이 동작은 이제 영속 객체에서 어트리뷰트에 접근하거나 어트리뷰트를 직접 쿼리하는 것과 같은 다른 접근 형태와 일관됩니다. 매핑된 어노테이션 `Mapped[Point]`와도 일관됩니다.

이 동작은 [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") 매개변수를 적용하여 더 세밀하게 제어할 수 있습니다. 이 매개변수는 보통 복합 클래스에 전달될 인수를 받아, 복합 어트리뷰트를 None으로 반환해야 하면 True를 반환하는 콜러블을 받습니다. 여기서 전형적인 콜러블은 모든 열이 `None`인 경우에 True를 반환합니다(즉, 값이 `None`이어야 함):

```python
class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    start: Mapped[Point] = composite(
        mapped_column("x1"),
        mapped_column("y1"),
        return_none_on=lambda x, y: x is None and y is None,
    )
    end: Mapped[Point] = composite(
        mapped_column("x2"),
        mapped_column("y2"),
        return_none_on=lambda x, y: x is None and y is None,
    )
```

위 클래스의 경우, 보류 상태든 영속 상태든 모든 `Vertex` 인스턴스는 해당 어트리뷰트의 두 복합 열이 모두 `None`이면 `start`와 `end`에 대해 `None`을 반환합니다:

```python
>>> v1 = Vertex()
>>> v1.start
None
```

[ORM 애너테이션 선언적 방식 - 전체 안내](../orm/declarative_tables.md#orm-declarative-mapped-column)을 사용할 때 [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") 매개변수를 달리 명시적으로 설정하지 않으면 이 매개변수도 자동으로 설정됩니다. 왼쪽을 `Optional` 또는 `| None`으로 설정하면 위의 `None` 처리 콜러블이 할당됩니다:

```python
class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    # will apply return_none_on=lambda *args: all(arg is None for arg in args)
    start: Mapped[Point | None] = composite(mapped_column("x1"), mapped_column("y1"))
    end: Mapped[Point | None] = composite(mapped_column("x2"), mapped_column("y2"))
```

위 클래스는 열도 `None`이면 `start`와 `end`에 대해 자동으로 `None`을 반환합니다:

```python
>>> session.scalars(
...     select(Vertex.start).where(Vertex.x1 == None, Vertex.y1 == None)
... ).first()
None
```

[`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite")을 명시적으로 설정하면, 그 값이 ORM Annotated Declarative가 내린 선택보다 우선합니다. 여기에는 매개변수를 명시적으로 `None`으로 설정하여 ORM Annotated Declarative가 적용했을 설정을 비활성화할 수 있다는 점도 포함됩니다.

[#12570](https://www.sqlalchemy.org/trac/ticket/12570)

### 더 깊은 경로의 로더 옵션이 최상위에서 로드된 객체에 더 이상 적용되지 않음

같은 객체가 단일 쿼리 안에서 두 번 이상 로드될 수 있습니다. `B`를 참조하는 `A.b`, 다시 `A`를 참조하는 `B.a`, `C`를 참조하는 `A.c`가 있을 때, 아래 쿼리는 `A`를 두 번 로드합니다. 한 번은 선택되는 엔터티로서, 또 한 번은 `A.b -> B.a` 아래에서 로드합니다:

```python
stmt = select(A).options(
    joinedload(A.b).joinedload(B.a).raiseload("*"),
    joinedload(A.c),
)

a = session.scalars(stmt).unique().one()
```

SQLAlchemy는 객체가 이 두 경로 중 어느 쪽으로 로드되었는지 기억하며, 나중에 그 객체에 대해 SQL을 더 내보낼 때마다 해당 경로의 로더 옵션을 적용합니다:

```python
session.expire(a)

a.value  # refresh, emitting SELECT for the "a" row

a.c  # 2.0: raises InvalidRequestError; 2.1: loads normally
```

2.0에서는 사용 중인 로더 전략에 따라 달라졌기 때문에 어느 경로가 기억될지 예측하기 어려웠고, 그래서 `A.b -> B.a`에 대해 작성한 `raiseload("*")`가 `a` 자체에 적용되는 일이 생길 수 있었습니다. 2.1에서는 가장 얕은 경로가 우선되며, 이는 쿼리 안의 어떤 로더 전략이 우연히 객체를 먼저 보았는지에 기반하지 않는 결정적 규칙입니다.

이는 만료된 어트리뷰트의 만료를 해제하거나, 지연된 열을 로드하거나, 로드되지 않은 관계를 로드하는 경우 등 모든 형태의 [lazy loading](../glossary.md#term-lazy-loading)에 적용됩니다:

```python
stmt = select(A).options(
    joinedload(A.b).joinedload(B.a).lazyload(A.c).joinedload(C.d),
)

a = session.scalars(stmt).unique().one()

a.c  # 2.0: SELECT from "c" with a JOIN to "d"; 2.1: SELECT from "c"
```

이제 여러 종류의 로더 옵션에 걸쳐 동작이 일관되므로, 겹치는 경로의 복잡한 상호 작용에 의존하는 코드는 조정이 필요할 수 있습니다.

[#13507](https://www.sqlalchemy.org/trac/ticket/13507)

## Core - 새 기능

### Python 3.14 이상의 템플릿 문자열(t-string) 지원

SQLAlchemy 2.1은 [**PEP 750**](https://peps.python.org/pep-0750/)에 정의된 Python 3.14 이상의 템플릿 문자열(t-string) 지원을 새로운 [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 구문을 통해 추가합니다. 이 기능은 템플릿 문자열 안에서 Python 값과 SQLAlchemy 표현식을 자동으로 보간하여 SQL 문을 더 편리하게 구성하는 방법을 제공합니다.

[`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 함수는 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 비슷하게 동작하지만, 서로 다른 종류의 보간된 값을 자동으로 처리합니다.

- 템플릿의 **문자열 리터럴**은 SQL로 직접 렌더링됩니다. [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 달리 `:name` 형식의 바인드 매개변수를 찾기 위해 스캔되지 않습니다.

  버전 2.1.2에서 변경: 2.1.0과 2.1.1에서와 달리, [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 안의 문자열 리터럴에서 더 이상 `:name` 바인드 매개변수나 `\:` 이스케이프를 스캔하지 않습니다.
- **SQLAlchemy 표현식**(열, 함수, 서브쿼리 등)은 절 요소로 포함됩니다.
- **일반 Python 값**은 자동으로 [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")로 감싸집니다.

사용 예제:

```python
from sqlalchemy import tstring, select, literal, JSON

# Python values become bound values
user_id = 42
stmt = tstring(t"SELECT * FROM users WHERE id = {user_id}")
# renders: SELECT * FROM users WHERE id = :param_1

# SQLAlchemy expressions are embedded
from sqlalchemy import table, column

stmt = tstring(t"SELECT {column('q')} FROM {table('t')}")
# renders: SELECT q FROM t

# Apply explicit SQL types to bound values using literal()
some_json = {"foo": "bar"}
stmt = tstring(t"SELECT {literal(some_json, JSON)}")
```

[`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 마찬가지로, [`TString`](../core/sqlelement.md#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString") 구문은 반환 열과 그 타입을 지정하는 [`TString.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TString.columns "sqlalchemy.sql.expression.TString.columns") 메서드를 지원합니다:

```python
from sqlalchemy import column, Integer, String

stmt = tstring(t"SELECT id, name FROM users").columns(
    column("id", Integer), column("name", String)
)

for id, name in connection.execute(stmt):
    print(id, name)
```

[`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 구문은 SQLAlchemy의 문 캐싱 시스템과 완전히 호환됩니다. 구조는 같지만 리터럴 값이 다른 문은 같은 캐시 키를 공유하여 최적의 성능을 제공합니다.

더 보기

[`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring")

[`TString`](../core/sqlelement.md#sqlalchemy.sql.expression.TString "sqlalchemy.sql.expression.TString")

[PEP 750](https://peps.python.org/pep-0750/) - 템플릿 문자열

[#12548](https://www.sqlalchemy.org/trac/ticket/12548)

### CREATE VIEW와 CREATE TABLE AS SELECT 지원

SQLAlchemy 2.1은 SQL `CREATE VIEW`와 `CREATE TABLE ... AS SELECT` 구문, 그리고 일부 백엔드를 위한 `SELECT ... INTO` 변형에 대한 지원을 추가합니다. 두 DDL 문 모두 SELECT 문이 나타내는 구조와 행을 기반으로 테이블 또는 테이블과 유사한 구조를 생성합니다. 이 구문은 [`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")와 [`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") DDL 클래스, 그리고 편의 메서드 [`SelectBase.into()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into")를 통해 사용할 수 있습니다.

두 구문은 주어진 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 자동으로 생성된다는 점을 포함하여 정확히 같은 방식으로 동작합니다. 그런 다음 구문을 직접 실행하거나, [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 또는 [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 과정이 올바른 DDL을 내보내도록 하여 DDL을 내보낼 수 있습니다.

예를 들어 [`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")를 사용하면 다음과 같습니다:

```python
>>> from sqlalchemy import Table, Column, Integer, String, MetaData
>>> from sqlalchemy import CreateView, select
>>>
>>> metadata_obj = MetaData()
>>> user_table = Table(
...     "user_account",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("name", String(30)),
...     Column("fullname", String),
... )
>>> view = CreateView(
...     select(user_table).where(user_table.c.name.like("%spongebob%")),
...     "spongebob_view",
...     metadata=metadata_obj,
... )
```

위의 `CreateView` 구문은 직접 실행하거나 DDL 생성 작업이 실행될 때 CREATE VIEW를 내보냅니다. [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용하면 뷰는 의존하는 모든 테이블이 생성된 뒤에 생성됩니다.

```pycon+sql
>>> from sqlalchemy import create_engine
>>> e = create_engine("sqlite://", echo=True)
>>> metadata_obj.create_all(e)
BEGIN (implicit)

CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR(30),
    fullname VARCHAR,
    PRIMARY KEY (id)
)

CREATE VIEW spongebob_view AS
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name LIKE '%spongebob%'

COMMIT
```

뷰는 [`CreateView.table`](../core/metadata.md#sqlalchemy.schema.CreateView.table "sqlalchemy.schema.CreateView.table") 어트리뷰트를 통해 SQL 표현식에서 사용할 수 있습니다.

```pycon+sql
>>> with e.connect() as conn:
...     conn.execute(select(view.table))
BEGIN (implicit)
SELECT spongebob_view.id, spongebob_view.name, spongebob_view.fullname
FROM spongebob_view
<sqlalchemy.engine.cursor.CursorResult object at 0x7f573e4a4ad0>
ROLLBACK
```

[`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")는 같은 방식으로 동작하며 `CREATE TABLE AS`를 내보냅니다:

```python
>>> from sqlalchemy import CreateTableAs
>>> select_stmt = select(user_table.c.id, user_table.c.name).where(
...     user_table.c.name == "squidward"
... )
>>> create_table_as = CreateTableAs(select_stmt, "squidward_users")
```

이 경우 [`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")에 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션이 주어지지 않았습니다. 이때 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션이 자동으로 생성되지만, 객체를 직접 실행하여 실제 `CREATE TABLE AS` 문을 생성할 수도 있습니다.

```pycon+sql
>>> with e.begin() as conn:
...     conn.execute(create_table_as)
BEGIN (implicit)
CREATE TABLE squidward_users AS SELECT user_account.id, user_account.name
FROM user_account
WHERE user_account.name = 'squidward'
COMMIT
```

앞에서와 같이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 [`CreateTableAs.table`](../core/metadata.md#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table")에서 접근할 수 있습니다.

```pycon+sql
>>> with e.connect() as conn:
...     conn.execute(select(create_table_as.table))
BEGIN (implicit)
SELECT squidward_users.id, squidward_users.name
FROM squidward_users
<sqlalchemy.engine.cursor.CursorResult object at 0x7f573e4a4f30>
ROLLBACK
```

더 보기

[CreateView 사용하기](../core/metadata.md#metadata-create-view) - [MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-toplevel)에 있음

[CreateTableAs나 Select.into() 사용하기](../core/metadata.md#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-toplevel)에 있음

[`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") - CREATE VIEW를 위한 DDL 구문

[`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") - CREATE TABLE AS를 위한 DDL 구문

[`SelectBase.into()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into") - SELECT 및 UNION 문의 편의 메서드

[#4950](https://www.sqlalchemy.org/trac/ticket/4950)

### DELETE에 대한 명시적 USING 지원(MySQL, PostgreSQL)

[`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using") 메서드가 추가되어 DELETE 문에 명시적인 `USING` 표현식을 지정할 수 있습니다. 이는 MySQL/MariaDB와 PostgreSQL의 조인된 DELETE처럼 보조 FROM 절을 명시적으로 기술해야 하는 백엔드별 다중 테이블 DELETE 형식에 유용합니다.

이전에는 WHERE 절에서 추가 FROM 항목을 추론하는 방식으로 다중 테이블 DELETE를 지원했으며, 이는 간단한 경우에 동작합니다. 새로운 [`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using") 메서드를 사용하면 명시적 조인과 같은 더 복잡한 표현식을 기술할 수 있습니다:

```python
from sqlalchemy import delete, table, column

user_table = table("users", column("id"), column("name"))
address_table = table("addresses", column("id"), column("user_id"), column("email"))

stmt = (
    delete(user_table)
    .using(
        user_table.outerjoin(
            address_table,
            user_table.c.id == address_table.c.user_id,
        )
    )
    .where(address_table.c.email == "patrick@aol.com")
)
```

MySQL/MariaDB에서 위 코드는 다음과 같이 렌더링됩니다.

```sql
DELETE FROM users USING users LEFT OUTER JOIN addresses
ON users.id = addresses.user_id
WHERE addresses.email = %s
```

PostgreSQL에서는 PostgreSQL 고유의 `DELETE .. USING` 문법을 사용하여 비슷한 형식이 렌더링됩니다.

더 보기

[여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes) - 다중 테이블 삭제에 관해 업데이트된 튜토리얼 섹션

[#8130](https://www.sqlalchemy.org/trac/ticket/8130)

### Core를 위한 새로운 문법 확장 기능

[`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")의 생성 또는 컴파일 코드를 직접 수정할 필요 없이, SELECT, INSERT, UPDATE, DELETE 문 안에 새로운 절을 정의할 수 있는 사용자 정의 SQL 구문을 만드는 기능이 추가되었습니다.

사용자 정의 확장은 [`sqlalchemy.sql.SyntaxExtension`](../core/compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension") 클래스를 서브클래싱하여 만들 수 있습니다. 예를 들어 MariaDB와 MySQL이 지원하는 select의 `INTO OUTFILE` 절에 대한 지원은 문법 확장을 사용하여 다음과 같이 구현할 수 있습니다:

```python
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.sql import ClauseElement, Select, SyntaxExtension, visitors

def into_outfile(name: str) -> "IntoOutFile":
    """Return an INTO OUTFILE construct"""
    return IntoOutFile(name)

class IntoOutFile(SyntaxExtension, ClauseElement):
    """Define the INTO OUTFILE class."""

    _traverse_internals = [("name", visitors.InternalTraversal.dp_string)]
    """Structure that defines how SQLAlchemy can cache this element.
    Specify ``inherit_cache=False`` to turn off caching.
    """
    name: str

    def __init__(self, name: str):
        self.name = name

    def apply_to_select(self, select_stmt: Select) -> None:
        """Called when the :meth:`.Select.ext` method is called."""
        select_stmt.apply_syntax_extension_point(
            self.append_replacing_same_type, "post_body"
        )

@compiles(IntoOutFile)
def _compile_into_outfile(element: IntoOutFile, compiler, **kw):
    """a compiles extension that compiles to SQL IntoOutFile"""
    name = element.name.replace("'", "''")
    return f"INTO OUTFILE '{name}'"
```

그런 다음 [`Select.ext()`](../core/selectable.md#sqlalchemy.sql.expression.Select.ext "sqlalchemy.sql.expression.Select.ext") 메서드를 사용하여 select에서 이를 사용할 수 있습니다.

```pycon+sql
>>> import sqlalchemy as sa

>>> stmt = (
...     sa.select(sa.column("a"))
...     .select_from(sa.table("tbl"))
...     .ext(into_outfile("myfile.txt"))
... )
>>> print(stmt)
SELECT a
FROM tbl INTO OUTFILE 'myfile.txt'
```

이전 구현을 대체하는 PostgreSQL [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on") 및 MySQL [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") 함수를 포함하여, 단일 백엔드에 특화된 여러 SQLAlchemy 기능이 이 새로운 시스템을 사용해 다시 구현되었습니다.

더 보기

[SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions) - 이 새 기능을 사용해 구현한 `QUALIFY` 절의 전체 문서화된 예제입니다.

[#12195](https://www.sqlalchemy.org/trac/ticket/12195)
[#12342](https://www.sqlalchemy.org/trac/ticket/12342)

### Table과 같은 Core FROM 절을 위한 새로운 타입 검사기 통합 구조

SQLAlchemy 2.1은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 비롯한 대부분의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스를 열 컬렉션에 대해 제네릭하게 변경하여, 더 나은 정적 타입 검사 지원을 선택할 수 있게 합니다. [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스를 사용하여 열을 선언하고 이를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 인스턴스에 제공하면, [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 어트리뷰트를 통해 열에 접근할 때 IDE와 타입 검사기가 열의 정확한 타입을 추론할 수 있어 더 나은 자동 완성과 타입 검증이 가능합니다.

사용 예제:

```python
from sqlalchemy import Table, TypedColumns, Column, Integer
from sqlalchemy import MetaData, Named, SmallInteger, select

class user_cols(TypedColumns):
    # the name will be set to ``id``, type is inferred as Column[int]
    # from the Integer SQL type.
    id = Column(Integer, primary_key=True)

    # not null String column is generated
    name: Named[str]

    # nullable Integer column, the SQL type is manually set to SmallInteger
    age: Named[int | None] = Column(SmallInteger)

    # optional, used to infer the select types when selecting the table
    __row_pos__: tuple[int, str, int | None]

metadata = MetaData()
user = Table("user", metadata, user_cols)

# Type checkers now understand the column types when selecting single columns
stmt = select(user.c.id, user.c.name)  # Inferred as Select[int, str]

# and also when selecting the whole table, when __row_pos__ is present
stmt = select(user)  # Inferred as Select[int, str, int | None]
```

선택 사항인 [`HasRowPos.__row_pos__`](../core/metadata.md#sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__ "sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__") 어노테이션은 테이블을 직접 선택할 때 select의 타입을 추론하는 데 사용됩니다.

[`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에서 열은 세 가지 방식으로 선언할 수 있습니다. `id`처럼 직접 인스턴스화하거나, `name`처럼 타입 어노테이션만 사용하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 SQL 타입과 null 허용 여부를 추론하게 하거나, `age`처럼 둘을 섞어 null 허용 여부 및/또는 SQL 타입은 추론하면서 명시적 열 옵션을 제공할 수 있습니다.

[`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join"), [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 등과 같은 다른 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스는 [`FromClause.with_cols()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") 메서드를 사용하여 제네릭하게 만들 수 있습니다:

```python
# using with_cols the ``c`` collection of the cte has typed columns
cte = user.select().cte().with_cols(user_cols)
```

#### ORM 통합

이 기능은 ORM 모델에서 [`MappedColumn`](../orm/internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")으로 어노테이션된 어트리뷰트를 사용하고, [`as_typed_table()`](../orm/mapping_api.md#sqlalchemy.orm.as_typed_table "sqlalchemy.orm.as_typed_table")로 어노테이션된 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 얻는 방식으로 ORM과의 통합도 일부 제공합니다:

```python
from sqlalchemy import TypedColumns
from sqlalchemy.orm import DeclarativeBase, mapped_column
from sqlalchemy.orm import MappedColumn, as_typed_table

class Base(DeclarativeBase):
    pass

class A(Base):
    __tablename__ = "a"
    __typed_cols__: "a_cols"

    id: MappedColumn[int] = mapped_column(primary_key=True)
    data: MappedColumn[str]

class a_cols(A, TypedColumns):
    pass

# table_a is annotated as FromClause[a_cols], and is just A.__table__
table_a = as_typed_table(A)
```

적절한 타입 지정 통합을 위해서는 개별 열에 [`MappedColumn`](../orm/internals.md#sqlalchemy.orm.MappedColumn "sqlalchemy.orm.MappedColumn")으로 어노테이션을 지정해야 합니다. 이는 ORM 어트리뷰트에 사용하는 일반적인 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")보다 더 구체적인 어노테이션이기 때문입니다.

[#13085](https://www.sqlalchemy.org/trac/ticket/13085)

### 정수가 아닌 RANGE 윈도우 프레임 절 지원

이제 [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over") 절은 새로운 [`FrameClause`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 구문을 통해 [`over.range_`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over") 매개변수에서 정수가 아닌 값을 지원합니다. 이전에는 RANGE 절에 정수 값만 허용되어 정수 기반 정렬 열에만 사용할 수 있었습니다.

이 변경으로 애플리케이션은 이제 부동 소수점 수, 날짜, 간격과 같은 다른 데이터 타입에도 RANGE를 사용할 수 있습니다. 새로운 [`FrameClause`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 구문은 [`FrameClauseType`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.expression.FrameClauseType") enum을 사용하여 프레임 경계를 명시적으로 제어할 수 있게 합니다:

```python
from datetime import timedelta
from sqlalchemy import FrameClause, FrameClauseType

# Example: date-based RANGE with a 7-day window
func.sum(my_table.c.amount).over(
    order_by=my_table.c.date,
    range_=FrameClause(
        start=timedelta(days=7),
        end=None,
        start_frame_type=FrameClauseType.PRECEDING,
        end_frame_type=FrameClauseType.CURRENT,
    ),
)
```

하위 호환성을 위해 기존의 튜플 기반 문법은 정수 값에 대해 계속 동작합니다:

```python
# This continues to work unchanged
func.row_number().over(order_by=table.c.col, range_=(None, 10))
```

하지만 튜플 문법에서 정수가 아닌 값을 사용하려고 하면 이제 오류가 발생하며, 대신 [`FrameClause`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause")를 사용하도록 안내합니다.

[#12596](https://www.sqlalchemy.org/trac/ticket/12596)

## Core - 동작 변경 및 개선

### 실행 가능한 문에 대한 `params()` 구현 개선

[`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 및 [`ClauseElement.unique_params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드는 사용 중단되었으며, 향상된 성능과 ORM 활성화 문과의 더 나은 통합을 제공하는 실행 가능한 문의 새로운 구현으로 대체되었습니다.

이제 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect"), [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause")와 같은 실행 가능한 문 객체는 문 트리 전체를 복제하며 순회하지 않는 개선된 [`ExecutableStatement.params()`](../core/selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드를 제공합니다. 대신 매개변수는 문 객체에 직접 저장되고, 컴파일 및/또는 캐시 키 순회 중에 효율적으로 병합됩니다.

새 구현은 다음과 같은 여러 이점을 제공합니다.

- **더 나은 성능** - 복제를 동반한 문 트리 전체 순회가 필요 없이 매개변수가 단순한 딕셔너리에 저장됩니다
- **적절한 캐싱 통합** - 매개변수가 `_generate_cache_key()`를 통해 SQLAlchemy의 캐시 키 시스템에 올바르게 통합됩니다
- **ORM 문 호환성** - [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 함께 사용되는 ORM 엔터티, 서브쿼리, CTE 등을 포함하여 ORM 활성화 문에서 올바르게 동작합니다

주어진 객체가 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 같은 문 객체라면 [`ExecutableStatement.params()`](../core/selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params")의 사용법은 바뀌지 않습니다:

```python
stmt = select(table).where(table.c.data == bindparam("x"))

# Execute with parameter value
result = connection.execute(stmt.params(x=5))

# Can be chained and used in subqueries
stmt2 = stmt.params(x=6).subquery().select()
result = connection.execute(stmt2.params(x=7))  # Uses x=7
```

[`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 및 일반 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 인스턴스와 같은 실행 불가능한 요소에 대한 사용 중단된 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 및 [`ClauseElement.unique_params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드는 사용 중단 기간 동안 계속 동작하지만 사용 중단 경고를 내보냅니다.

[#7066](https://www.sqlalchemy.org/trac/ticket/7066)

### `Row`가 이제 `Tuple` 없이 개별 열 타입을 직접 나타냄

SQLAlchemy 2.0은 모든 구성 요소에 걸쳐 폭넓은 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑을 구현했습니다. 여기에는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 같이 행을 반환하는 문이 개별 열 타입을 추적하는 새로운 기능이 포함되었으며, 이 타입은 실행 단계를 거쳐 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체로, 그다음 개별 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체로 전달되었습니다. [SQL 표현식/문/결과 집합 타이핑](whatsnew_20.md#change-result-typing-20)에서 설명한 이 접근 방식은 문/행 타이핑의 여러 문제를 해결했지만, 일부는 해결할 수 없는 상태로 남았습니다. 2.1에서는 그 문제 중 하나인, 개별 열 타입을 `typing.Tuple`로 묶어야 했던 문제가 새로운 [**PEP 646**](https://peps.python.org/pep-0646/) 통합을 사용하여 해결되었습니다. 이 통합은 실제로 `Tuple`로 타입이 지정되지 않은 튜플과 유사한 타입을 허용합니다.

SQLAlchemy 2.0에서 다음과 같은 문은:

```python
stmt = select(column("x", Integer), column("y", String))
```

다음과 같이 타입이 지정되었습니다:

```python
Select[Tuple[int, str]]
```

2.1에서는 이제 다음과 같이 타입이 지정됩니다:

```python
Select[int, str]
```

`stmt`를 실행하면 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")와 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 각각 `Result[int, str]`과 `Row[int, str]`로 타입이 지정됩니다. 실제 `Tuple`로 타입을 지정하기 위해 [`Row._t`](../core/connections.md#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t")를 사용하던 이전의 우회 방법은 더 이상 필요하지 않으며, 프로젝트는 이 패턴에서 벗어날 수 있습니다.

pep-646 통합을 사용하려면 Mypy 사용자는 **Mypy 1.7 이상**을 사용해야 합니다.

#### 제한 사항

pep-646이나 다른 어떤 pep로도 아직 해결되지 않은 것은, 타이핑 어노테이션 안에 각 인수 위치를 명시적으로 기술하지 않고 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 등에 있는 임의 개수의 표현식을 행 객체에 매핑하는 기능입니다. 이 문제를 우회하기 위해 SQLAlchemy는 자동화된 “스텁 생성” 도구를 활용하여, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 같은 구문에 전달되는 서로 다른 개수의 위치 인수가 개별 `Unpack[]` 표현식으로 해석되도록 하드코딩된 매핑을 생성합니다(SQLAlchemy 2.0에서는 이 생성 과정이 대신 `Tuple[]` 어노테이션을 만들었습니다). 즉, 나머지 표현식을 `Any`로 처리하지 않고 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 안에서 타입이 지정되는 구체적인 열 표현식의 개수에는 임의의 제한이 있습니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 경우 현재 표현식 열 개이고, [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 사용하는 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")와 같은 DML 표현식의 경우 여덟 개입니다. pep-646에 `Map` 연산자를 제공하는 새로운 pep가 제안된다면 이 제한을 없앨 수 있습니다. [[1]](#id2) 원래는 이 제한 때문에 pep-646을 전혀 사용할 수 없다고 잘못 추정했지만, 실제로는 `Unpack` 구문이 2.0에서 `Tuple`을 사용해 수행하던 모든 것을 대체합니다.

제안된 해결책이 없는 또 다른 제한은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 이름 기반 어트리뷰트에 자동으로 타입을 지정할 방법이 없다는 것입니다. 따라서 이 어트리뷰트(예: 위 예제의 `row.x`와 `row.y`)는 계속 `Any`로 타입이 지정됩니다. 현재 언어 기능으로는 명시적 필드를 가진 명시적 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 미리 구성할 수 있게 하는 명시적 클래스 기반 구문이 있어야만 이를 해결할 수 있는데, 이는 장황하고 자동적이지도 않습니다.

[[1](#id1)]

<https://github.com/python/typing/discussions/1001#discussioncomment-1897813>

[#10635](https://www.sqlalchemy.org/trac/ticket/10635)

### `filter_by()`가 이제 모든 FROM 절 엔터티를 검색함

Core [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 ORM 활성화 select 문 모두에서 사용할 수 있는 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by") 메서드가 개선되어, 마지막으로 조인된 엔터티나 첫 번째 FROM 엔터티만 보는 대신 문의 **FROM 절에 존재하는 모든 엔터티**에서 어트리뷰트 이름을 검색합니다.

이는 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")의 동작이 작업 순서에 민감했던 오래된 문제를 해결합니다. 예를 들어 조인을 설정한 뒤 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")를 호출하면 검색 대상 엔터티가 재설정되어, 조인된 엔터티가 여전히 FROM 절의 일부인데도 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")가 실패했습니다.

예제 - 이전에 실패하던 경우가 이제 동작합니다:

```python
from sqlalchemy import select, MetaData, Table, Column, Integer, String, ForeignKey

metadata = MetaData()

users = Table(
    "users",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
)

addresses = Table(
    "addresses",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("user_id", ForeignKey("users.id")),
    Column("email", String(100)),
)

# This now works in 2.1 - previously raised an error
stmt = (
    select(users)
    .join(addresses)
    .with_only_columns(users.c.id)  # changes selected columns
    .filter_by(email="foo@bar.com")  # searches addresses table successfully
)
```

#### 모호한 어트리뷰트 이름

FROM 절에 있는 둘 이상의 엔터티에 같은 어트리뷰트 이름이 존재하면, 이제 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")는 [`AmbiguousColumnError`](../core/exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")를 발생시켜 명시적 열 참조와 함께 [`Select.filter()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter")를 대신 사용해야 함을 알립니다:

```python
# Both users and addresses have 'id' column
stmt = select(users).join(addresses)

# Raises AmbiguousColumnError in 2.1
stmt = stmt.filter_by(id=5)

# Use filter() with explicit qualification instead
stmt = stmt.filter(addresses.c.id == 5)
```

ORM 엔터티에도 같은 동작이 적용됩니다:

```python
from sqlalchemy.orm import Session

stmt = select(User).join(Address)

# If both User and Address have an 'id' attribute, this raises
# AmbiguousColumnError
stmt = stmt.filter_by(id=5)

# Use filter() with explicit entity qualification
stmt = stmt.filter(Address.id == 5)
```

#### 레거시 Query 사용은 변경되지 않음

[`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")에 대한 변경은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 메서드에는 적용되지 **않았습니다**. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 레거시 API이므로 동작이 바뀌지 않았습니다.

#### 마이그레이션 경로

이전에 동작하던 코드는 대부분의 경우 수정 없이 계속 동작할 것입니다. 호환성을 깨는 변경은 다음뿐입니다.

1. **이전에 허용되던 모호한 이름**: 코드의 조인에서 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")가 우연히 모호한 열 이름을 사용했지만 한 엔터티만 검색했기 때문에 동작했다면, 이제 [`AmbiguousColumnError`](../core/exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")가 발생합니다. 해결 방법은 명시적으로 열을 한정하여 [`Select.filter()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter")를 사용하는 것입니다.
2. **다른 엔터티 선택**: “마지막으로 조인된” 엔터티나 “첫 번째 FROM” 엔터티를 선택하던 이전 동작에 의존하던 드문 경우, 이제 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")가 다른 엔터티에서 어트리뷰트를 찾을 수 있습니다. 복잡한 다중 엔터티 쿼리의 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by") 호출을 검토하십시오.

대부분의 경우 이 변경으로 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")를 더 직관적으로 사용할 수 있을 것으로 예상합니다.

[#8601](https://www.sqlalchemy.org/trac/ticket/8601)

### 외래 키 제약 조건이 같은 로컬 열을 두 번 이상 지정할 수 있음

이제 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")는 `FOREIGN KEY (a, a) REFERENCES r (b, c)`처럼 같은 로컬 열을 둘 이상의 위치에 지정하는 제약 조건을 받아들입니다. 이전에는 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생했습니다.

“병합” 포인터가 항상 정규 행만 가리킬 수 있도록 제약하는 자기 참조 예제입니다:

```python
profile_merges = Table(
    "profile_merges",
    metadata,
    Column("profile_id", String(50), primary_key=True),
    Column("canonical_profile_id", String(50), nullable=False),
    UniqueConstraint("profile_id", "canonical_profile_id"),
    ForeignKeyConstraint(
        ["canonical_profile_id", "canonical_profile_id"],
        ["profile_merges.profile_id", "profile_merges.canonical_profile_id"],
    ),
)
```

이러한 제약 조건은 이제 다른 복합 외래 키와 마찬가지로 DDL로 내보내지고 리플렉션됩니다.

마찬가지로 `FOREIGN KEY (a, b) REFERENCES r (c, c)`처럼 참조되는 쪽에서 한 열을 두 번 이상 지정할 수도 있으며, 이는 로컬 행의 `a`와 `b` 값이 같도록 제약합니다. 이 형식은 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 언제나 받아들여 왔으며 마찬가지로 DDL로 내보내지고 리플렉션됩니다. 이에 대한 지원은 바뀌지 않았고, 두 형식을 결합할 수 있습니다. 외래 키에는 참조되는 열에 대한 고유 제약 조건이 필요하므로, 이러한 형식을 받아들이는지는 백엔드마다 다릅니다.

또한 제약되는 열의 수와 참조되는 열의 수가 일치하는지에 대한 검사가 수정되었습니다. 다음과 같은 실제 불일치는:

```python
ForeignKeyConstraint(["x", "x"], ["r.b"])  # two local, one remote
```

이전에는 받아들여져 `FOREIGN KEY(x) REFERENCES r (b)`로 렌더링되고 열 하나가 조용히 누락되었습니다. 이제 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다.

[#13526](https://www.sqlalchemy.org/trac/ticket/13526)

### before_cursor_execute/after_cursor_execute 이벤트 훅의 DBAPI 커서 작업까지 오류 처리 확장

[`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 또는 [`ConnectionEvents.after_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute") 이벤트 훅을 사용하는 애플리케이션에는 두 가지 동작 변경이 나타납니다. 두 변경 모두 훅 코드가 원시 DBAPI 커서나 DBAPI 연결 객체에 직접 작업하는 경우, 예를 들어 훅 안에서 `cursor.execute()`를 호출하거나 다른 원시 DBAPI 작업을 수행하는 경우에만 적용됩니다. 대신 SQLAlchemy [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하는 경우에는 이미 그 자체의 오류 처리가 적용되므로 이 변경의 영향을 받지 않습니다.

이러한 훅 중 하나에서 예외가 빠져나오면(즉, [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 같은 호출 코드를 향해 바깥으로 전파될 때), 이제 SQLAlchemy의 오류 처리 장치가 이를 가로챕니다. 그 결과 두 가지 효과가 생깁니다.

- **이제 연결 무효화가 올바르게 일어납니다.** 이전에는 `asyncio.CancelledError`, `KeyboardInterrupt`, `SystemExit`와 같은 `BaseException` 서브클래스를 포함하여 이러한 훅에서 빠져나온 모든 예외가 SQLAlchemy의 오류 처리 경로를 완전히 우회했습니다. 연결이 무효화되지 않고 풀에도 통지되지 않아, 손상된 연결이 풀로 다시 반환된 채 남을 수 있었습니다.
- **이제 원시 DBAPI 오류가 SQLAlchemy 예외로 감싸집니다.** 훅 안의 원시 DBAPI 작업에서 발생한 DBAPI 예외는 이전에는 그대로의 DBAPI 예외로 전파되었지만, 이제 일반적인 문 실행 중 발생하는 오류와 일관되게 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError") 서브클래스로 감싸집니다.

이벤트 훅에 전달된 DBAPI 커서에 대한 직접 작업에**만** 적용되는 이 새로운 수준의 예외 처리는 이벤트 훅 본문 자체의 **바깥에서** 적용된다는 점에 유의해야 합니다. 이 처리는 예외가 훅에서 바깥으로 나와 SQLAlchemy의 실행 장치를 거쳐 전파될 때 효력이 생깁니다. 이는 훅 본문 안에서 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하는 경우와 대비되며, 그 경우에는 예외가 훅을 벗어나기 전에 해당 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 호출 지점에서 예외 처리가 로컬로 일어납니다.

[#13381](https://www.sqlalchemy.org/trac/ticket/13381)

### URL 문자열화와 파싱이 이제 “database” 부분의 URL 이스케이프를 지원함

database 부분에 URL 이스케이프된 문자가 포함된 URL은 이제 이스케이프된 문자를 변환하여 파싱됩니다:

```python
>>> from sqlalchemy import make_url
>>> u = make_url("driver://user:pass@host/database%3Fname")
>>> u.database
'database?name'
```

이전에는 이러한 문자의 이스케이프가 해제되지 않았습니다:

```python
>>> # pre-2.1 behavior
>>> from sqlalchemy import make_url
>>> u = make_url("driver://user:pass@host/database%3Fname")
>>> u.database
'database%3Fname'
```

이 변경은 문자열화 쪽에도 적용됩니다. 더하기 기호와 슬래시 같은 몇 가지를 제외하고, 데이터베이스 이름의 특수 문자 대부분이 URL 이스케이프됩니다:

```python
>>> from sqlalchemy import URL
>>> u = URL.create("driver", database="a?b=c")
>>> str(u)
'driver:///a%3Fb%3Dc'
```

위 URL은 자기 자신으로 올바르게 왕복 변환됩니다:

```python
>>> make_url(str(u))
driver:///a%3Fb%3Dc
>>> make_url(str(u)).database == u.database
True
```

반면 이전에는 프로그래밍 방식으로 적용한 특수 문자가 결과에서 이스케이프되지 않아, 원래의 database 부분을 나타내지 않는 URL이 만들어졌습니다. 아래에서 `b=c`는 database 부분이 아니라 쿼리 문자열의 일부입니다:

```python
>>> # pre-2.1 behavior
>>> from sqlalchemy import URL
>>> u = URL.create("driver", database="a?b=c")
>>> str(u)
'driver:///a?b=c'
```

[#11234](https://www.sqlalchemy.org/trac/ticket/11234)

### 데이터 타입에 대한 연산자 사용을 검증하는 연산자 클래스 추가

SQLAlchemy 2.1은 SQL 연산자가 특정 데이터 타입과 함께 사용될 때 검증을 제공하는 새로운 “연산자 클래스” 시스템을 도입합니다. 이 기능은 표현식 객체를 처음 구성하는 동안 주어진 데이터 타입에 적절하지 않은 연산자 사용을 찾아내는 데 도움이 됩니다. 간단한 예로 정수 또는 숫자 열을 “문자열 매칭” 연산자와 함께 사용하는 경우가 있습니다. 호환되지 않는 연산을 사용하면 사용 중단 경고가 표시되며, 향후 주요 릴리스에서는 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생할 것입니다.

이 새로운 시스템의 첫 동기는 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 열과 함께 사용할 때의 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드 사용을 바로잡는 것입니다. [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입의 경우 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드는 문자열 데이터를 가정하고 LIKE를 사용해 부분 문자열을 매칭하는 문자열 지향 버전을 사용합니다. 이는 PostgreSQL의 네이티브 JSONB 포함 연산자를 사용하는, PostgreSQL [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 타입에 정의된 같은 이름의 메서드와 호환되지 않습니다. [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터는 보통 일반 문자열로 저장되므로 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")가 “동작”하며, 사소한 경우에는 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")의 메서드와 비슷하게 동작하기까지 합니다. 하지만 두 연산은 실제로는 전혀 호환되지 않으므로, 이러한 오용은 예기치 않은 불일치로 쉽게 이어질 수 있습니다.

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 열과 함께 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")를 사용하는 코드는 이제 사용 중단 경고를 내보냅니다:

```python
from sqlalchemy import JSON, select, Column
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class MyTable(Base):
    __tablename__ = "my_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    json_column: Mapped[dict] = mapped_column(JSON)

# This will now emit a deprecation warning
select(MyTable).filter(MyTable.json_column.contains("some_value"))
```

위에서 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 열과 함께 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")를 사용하는 것은 부적절한 것으로 간주됩니다. [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")는 JSON 구조를 전혀 인식하지 못하는 단순한 문자열 검색으로 동작하기 때문입니다. JSON 데이터를 LIKE를 사용해 문자열로 검색해야 함을 명시적으로 나타내려면, 먼저 열을 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")으로 캐스트해야 합니다(완전한 CAST에는 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")를, Python 측 캐스트에는 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용):

```python
from sqlalchemy import type_coerce, String

# Explicit string-based matching
select(MyTable).filter(type_coerce(MyTable.json_column, String).contains("some_value"))
```

이 변경으로 코드는 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 열에 문자열 기반 “contains”를 사용하는 것과 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 열에 PostgreSQL의 JSONB 포함 연산자를 사용하는 것을 별개의 명시적 연산으로 구분해야 합니다.

연산자 클래스 시스템은 [`sqlalchemy.sql.operators`](../core/operators.md#module-sqlalchemy.sql.operators "sqlalchemy.sql.operators")에 나열된 SQLAlchemy 연산자를 [`OperatorClass`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass") 열거형에서 온 연산자 클래스 조합에 매핑하며, 이는 표현식 구성 시점에 [`TypeEngine.operator_classes`](../core/type_api.md#sqlalchemy.types.TypeEngine.operator_classes "sqlalchemy.types.TypeEngine.operator_classes") 어트리뷰트를 사용하여 데이터 타입과 대조됩니다. 사용자 정의 타입은 의미 있는 연산자의 종류를 나타내기 위해 이 어트리뷰트를 설정할 수 있습니다:

```python
from sqlalchemy.types import OperatorClass
from sqlalchemy.types import UserDefinedType

class ComplexNumber(UserDefinedType):
    operator_classes = OperatorClass.MATH
```

그러면 위의 `ComplexNumber` 데이터 타입은 사용된 연산자가 “math” 연산자 클래스에 포함되는지 검증합니다. 기본적으로 [`UserDefinedType`](../core/custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")으로 만든 사용자 정의 타입은 모든 연산자를 받아들이도록 열려 있으며, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")로 정의한 클래스는 “impl” 타입이 선언한 연산자 클래스를 사용합니다.

더 보기

[`Operators.op.operator_class`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.operator_class "sqlalchemy.sql.expression.Operators.op") - 사용자 정의 연산자를 만들 때 연산자 클래스를 정의합니다

[`OperatorClass`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

[#12736](https://www.sqlalchemy.org/trac/ticket/12736)

### Python float 리터럴이 이제 CAST 표현식에서 DOUBLE로 렌더링됨

Python `float` 값이 SQL 표현식에서 리터럴 바인드 매개변수로 사용되고 바인드 매개변수 표현식에 명시적 타입이 전달되지 않은 경우, 이제 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 대신 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double") 타입을 사용합니다. 이 변경은 이러한 값이 CAST 표현식에 나타날 때 렌더링되는 SQL 키워드에 영향을 줍니다.

[`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")과 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입은 구현과 런타임 동작이 동일합니다. 유일한 차이는 DDL과 CAST 렌더링에 있습니다. [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")은 `DOUBLE` 또는 `DOUBLE PRECISION`으로 렌더링되고, [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")은 `FLOAT`으로 렌더링됩니다. `DOUBLE` 키워드는 8바이트 배정밀도 저장소를 사용하는 Python의 `float` 데이터 타입에 더 잘 맞습니다.

이 변경은 올바른 부동 소수점 나눗셈을 보장하기 위해 float 제수가 자동으로 캐스트되는 나눗셈 연산에서 가장 눈에 띕니다:

```python
from sqlalchemy import table, column, Integer, select

t = table("t", column("x", Integer))

stmt = select(t.c.x / 5.0)
```

위 문은 이제 대부분의 백엔드에서 DOUBLE CAST로 렌더링됩니다.

```sql
SELECT t.x / CAST(:x_1 AS DOUBLE) AS anon_1 FROM t
```

이전에는 `CAST(:x_1 AS FLOAT)`으로 렌더링되었습니다.

#### 서드파티 방언을 위한 참고 사항

`DOUBLE` 키워드를 지원하지 않는 서드파티 방언 구현은 대상 데이터베이스에 적절한 대체 키워드를 렌더링하도록 타입 컴파일러에 `visit_double()` 메서드가 있는지 확인해야 합니다.

예를 들어 `DOUBLE`을 지원하지 않는 데이터베이스의 방언은 이를 `FLOAT`에 매핑할 수 있습니다:

```python
class MyDialectTypeCompiler(GenericTypeCompiler):
    def visit_double(self, type_, **kw):
        # Map double to FLOAT for databases that don't support DOUBLE
        return "FLOAT"
```

내장 SQLAlchemy 방언(PostgreSQL, MySQL, Oracle, SQL Server, SQLite)은 모두 `DOUBLE` 또는 `DOUBLE PRECISION`을 렌더링하는 방식으로 `visit_double()`을 처리합니다.

[#10300](https://www.sqlalchemy.org/trac/ticket/10300)

## PostgreSQL

### 기본 PostgreSQL 드라이버가 psycopg(psycopg 3)로 변경됨

PostgreSQL 방언의 기본 DBAPI 드라이버가 `psycopg2`에서 `psycopg`(psycopg 버전 3)로 변경되었습니다. `postgresql://user:pass@host/dbname` 형식의 연결 URL을 사용하면 이제 SQLAlchemy는 기본적으로 `psycopg` 드라이버를 사용하려고 시도합니다.

`psycopg`(버전 3) 드라이버는 `psycopg2`를 현대화한 후속 드라이버로, C 확장으로 빌드했을 때의 향상된 성능, 최신 PostgreSQL 기능에 대한 더 나은 지원, `psycopg_async` 방언을 통한 네이티브 비동기 지원을 특징으로 합니다. C 확장을 사용하는 `psycopg`의 성능 특성은 `psycopg2`와 비슷합니다.

`psycopg2` 드라이버는 계속 완전히 지원되며, 연결 URL에 명시적으로 지정하여 사용할 수 있습니다.

이 변경을 요약하는 예제는 다음과 같습니다:

```python
# omit the driver portion, will use the psycopg dialect
engine = create_engine("postgresql://user:pass@host/dbname")

# indicate the psycopg driver/dialect explicitly (preferred)
engine = create_engine("postgresql+psycopg://user:pass@host/dbname")

# use the legacy psycopg2 driver/dialect
engine = create_engine("postgresql+psycopg2://user:pass@host/dbname")
```

`psycopg` DBAPI 드라이버 자체는 직접 설치하거나 `sqlalchemy[postgresql]` extra를 통해 설치할 수 있습니다.

```text
# install psycopg directly
pip install "psycopg[binary]"

# or use SQLAlchemy's postgresql extra (now installs psycopg)
pip install sqlalchemy[postgresql]
```

더 보기

[psycopg](../dialects/postgresql.md#postgresql-psycopg) - psycopg 3 방언 문서

[#13010](https://www.sqlalchemy.org/trac/ticket/13010)

### PostgreSQL의 이름 있는 타입 처리 변경

[`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM"), [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN"), 그리고 방언에 구애받지 않는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 같은 이름 있는 타입은, 여러 테이블이 공유할 수 있는 별개의 타입 객체가 실제로 동작하는 방식에 더 잘 맞도록 SQLAlchemy 2.1에서 동작이 변경되었습니다.

#### 이름 있는 타입이 이제 MetaData와 연결됨

이제 이름 있는 타입은 테이블 계층의 최상위에 있는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 더 강하게 연결되며, 그 타입이 속할 수 있는 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과는 연결이 해제됩니다. 이는 PostgreSQL의 이름 있는 타입이 특정 테이블과 독립적으로 존재하고 여러 테이블에서 동시에 사용될 수 있다는 점을 더 잘 나타냅니다.

이제 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")은 테이블과 연결되는 즉시 [`SchemaType.metadata`](../core/type_basics.md#sqlalchemy.types.SchemaType.metadata "sqlalchemy.types.SchemaType.metadata") 어트리뷰트가 설정되며, 자신이 들어 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 테이블들을 더 이상 참조하지 않습니다(물론 테이블은 자신이 사용하는 이름 있는 타입을 여전히 참조합니다).

#### MetaData로부터의 스키마 상속

이제 이름 있는 타입은 기본적으로 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 스키마를 “상속”합니다. 예를 들어 `MetaData(schema="myschema")`는 모든 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")이 “myschema” 스키마를 사용하게 합니다:

```python
metadata = MetaData(schema="myschema")

table = Table(
    "mytable",
    metadata,
    Column("status", Enum("active", "inactive", name="status_enum")),
)

# The enum will be created as "myschema.status_enum"
```

이름 있는 타입이 연결된 직접적인 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 스키마 이름을 사용하게 하려면, 타입의 [`SchemaType.schema`](../core/type_basics.md#sqlalchemy.types.SchemaType.params.schema "sqlalchemy.types.SchemaType") 매개변수를 같은 스키마 이름으로 설정합니다:

```python
table = Table(
    "mytable",
    metadata,
    Column(
        "status", Enum("active", "inactive", name="status_enum", schema="tableschema")
    ),
    schema="tableschema",
)
```

[`SchemaType.inherit_schema`](../core/type_basics.md#sqlalchemy.types.SchemaType.params.inherit_schema "sqlalchemy.types.SchemaType") 매개변수는 이 릴리스에서 계속 사용할 수 있지만 최종적인 제거를 위해 사용 중단되었으며, 사용하면 사용 중단 경고를 내보냅니다.

#### 수정된 생성 및 삭제 동작

이름 있는 타입이 생성되고 삭제되는 규칙도 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 중심으로 진행되도록 수정되었습니다.

1. [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")는 필요한 이름 있는 타입을 생성합니다
2. [`Table.drop()`](../core/metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")은 이름 있는 타입을 삭제하지 않습니다
3. [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")은 모든 테이블이 삭제된 뒤에 이름 있는 타입을 삭제합니다

#### 세분화된 CheckFirst 동작

새롭게 세분화된 “checkfirst” 동작도 있습니다. 새 열거형 [`CheckFirst`](../core/ddl.md#sqlalchemy.schema.CheckFirst "sqlalchemy.schema.CheckFirst")가 도입되어 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all"), [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all"), [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create"), [`Table.drop()`](../core/metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")에서 어떤 “확인” 쿼리를 내보낼지 세밀하게 제어할 수 있으며, 타입, 시퀀스 등에 대한 검사를 포함할지 여부를 정할 수 있습니다:

```python
from sqlalchemy import CheckFirst

# Only check for table existence, skip type checks
metadata.create_all(engine, checkfirst=CheckFirst.TABLES)

# Check for both tables and types
metadata.create_all(engine, checkfirst=CheckFirst.TABLES | CheckFirst.TYPES)
```

#### inherit_schema 사용 중단

이름 있는 타입은 이제 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 스키마를 자동으로 상속하고 어떤 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 자신을 참조하는지에 구애받지 않으므로, [`Enum.inherit_schema`](../core/type_basics.md#sqlalchemy.types.Enum.params.inherit_schema "sqlalchemy.types.Enum") 매개변수는 사용 중단되었습니다. 2.1에서는 타입을 부모 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연결하는 이전 방식으로 여전히 동작합니다. 하지만 타입을 여러 테이블에 사용할 수 있는데도 단일 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 묶게 되므로, [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 사용하는 스키마가 원하는 것이 아니라면 [`Enum.schema`](../core/type_basics.md#sqlalchemy.types.Enum.params.schema "sqlalchemy.types.Enum")를 원하는 값으로 직접 설정하는 것이 좋습니다.

[#10594](https://www.sqlalchemy.org/trac/ticket/10594)

### `VIRTUAL` 계산된 열 지원

SQLAlchemy 2.1에서 [`Computed.persisted`](../core/defaults.md#sqlalchemy.schema.Computed.params.persisted "sqlalchemy.schema.Computed")의 동작이 변경되어, PostgreSQL에서 더 이상 기본적으로 `STORED` 계산된 열을 나타내지 않습니다.

이 변경은 `VIRTUAL` 계산된 열에 대한 지원을 도입하고 한정자가 지정되지 않으면 이를 기본 유형으로 삼는 PostgreSQL 18 이상에 SQLAlchemy를 맞춥니다.

#### 마이그레이션 경로

`STORED` 계산된 열이라는 이전 동작을 유지하려면 [`Computed.persisted`](../core/defaults.md#sqlalchemy.schema.Computed.params.persisted "sqlalchemy.schema.Computed")를 명시적으로 `True`로 설정해야 합니다:

```python
from sqlalchemy import Table, Column, MetaData, Computed, Integer

metadata = MetaData()

t = Table(
    "t",
    metadata,
    Column("x", Integer),
    Column("x^2", Integer, Computed("x * x", persisted=True)),
)
```

[#12866](https://www.sqlalchemy.org/trac/ticket/12866)

### postgresql `BIT` 열을 처리하는 `BitString` 서브클래스 추가

PostgreSQL 방언에서 [`BIT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BIT "sqlalchemy.dialects.postgresql.BIT") 열의 값은 새로운 `str` 서브클래스인 [`BitString`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BitString "sqlalchemy.dialects.postgresql.BitString")의 인스턴스로 반환됩니다. 이전에는 [`BIT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BIT "sqlalchemy.dialects.postgresql.BIT") 열의 값이 드라이버에 따라 달랐으며, `asyncpg.BitString`을 사용하는 `asyncpg`를 제외한 대부분의 드라이버가 `str` 인스턴스를 반환했습니다.

이 변경으로 `psycopg`, `psycopg2`, `pg8000` 드라이버의 경우 새로운 [`BitString`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BitString "sqlalchemy.dialects.postgresql.BitString") 타입은 대체로 `str`과 호환되면서, 비트 조작용 메서드를 추가하고 비트 연산자를 지원합니다.

[`BitString`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BitString "sqlalchemy.dialects.postgresql.BitString")은 문자열 서브클래스이므로 해시 가능성과 일반 문자열에 대한 동등성 검사가 계속 동작합니다. 순서 비교 연산자도 그대로 유지됩니다.

`asyncpg` 드라이버를 사용하는 구현의 경우, 새 타입은 기존 `asyncpg.BitString` 타입과 호환되지 않습니다.

[#10556](https://www.sqlalchemy.org/trac/ticket/10556)

### HSTORE 첨자 접근이 이제 PostgreSQL 14 이상의 네이티브 문법을 사용함

PostgreSQL 14 이상에 연결된 경우, 이제 HSTORE 열의 첨자 연산은 전통적인 화살표 연산자 `hstore_col -> 'key'` 대신 PostgreSQL의 네이티브 첨자 표기 `hstore_col['key']`를 자동으로 사용합니다. 이 변경은 읽기와 쓰기 작업 모두에 적용되며, 버전 14에서 도입된 PostgreSQL의 네이티브 HSTORE 첨자 기능과 더 나은 호환성을 제공합니다.

이 변경은 SQLAlchemy 2.0.42에서 JSONB 열에 이루어진 동등한 변경과 비슷합니다. HSTORE에 대한 변경은 첨자 함수를 참조할 수 있는 인덱스 문제에 더 긴 마이그레이션 여유 기간을 제공하기 위해 2.1에 유지되었습니다. 이 문제는 JSONB 변경 당시에는 예상하지 못한 것이었습니다.

14 이전의 PostgreSQL 버전에서는 SQLAlchemy가 화살표 연산자 문법을 자동으로 계속 사용하여 하위 호환성을 보장합니다.

PostgreSQL 14 이상에 연결되었을 때의 새 문법 예제입니다:

```python
from sqlalchemy import table, column, select, update
from sqlalchemy.dialects.postgresql import HSTORE

data = table("data", column("h", HSTORE))

stmt1 = select(data.c.h["key"])

stmt2 = update(data).values({data.c.h["status"]: "active"})
```

PostgreSQL 14 이상에서 위의 문은 다음과 같이 렌더링됩니다.

```sql
-- new subscript operator on PostgreSQL 14+
SELECT data.h['key'] FROM data

UPDATE data SET h['status'] = 'active'
```

PostgreSQL 13 이하에서는 화살표 연산자를 사용하여 렌더링됩니다.

```sql
-- Same code on PostgreSQL 13 renders as:
SELECT data.h -> 'key' FROM data

UPDATE data SET h -> 'status' = 'active'
```

#### 기존 인덱스에 미치는 영향

기존 PostgreSQL 14 이상 데이터베이스에 HSTORE 첨자 연산에 대한 표현식 인덱스가 있으면, 새 SQL 문법과 일치하도록 해당 인덱스를 다시 생성해야 합니다. 화살표 연산자 문법(`h -> 'key'`)을 사용한 인덱스 정의는 새 첨자 문법(`h['key']`)과 일치하지 않으므로, 인덱스 스캔이 사용되지 않을 수 있습니다.

기존 인덱스를 업데이트하려면 다음과 같이 합니다.

```sql
-- Drop the old index
DROP INDEX IF EXISTS idx_hstore_key;

-- Create new index with subscript syntax
CREATE INDEX idx_hstore_key ON my_table ((h['key']));
```

[#12948](https://www.sqlalchemy.org/trac/ticket/12948)

### 배치 INSERT 작업에서 uuidv7()과 같은 서버 측 단조 함수 지원

SQLAlchemy 2.1은 PostgreSQL 18의 `uuidv7()` 함수와 같은 서버 측 단조 함수를 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능의 센티널로 사용하는 지원을 추가합니다. 이를 통해 이러한 함수는 결정적 행 순서를 유지하면서 배치 INSERT 작업과 함께 효율적으로 동작할 수 있습니다.

단조 함수를 기본값으로 사용할 때는 단조 증가하는 값을 생성함을 나타내기 위해 함수에 `monotonic=True` 매개변수를 전달해야 합니다. 그러면 SQLAlchemy가 함수의 값을 사용하여 RETURNING 결과를 입력 매개변수 집합과 연관시킬 수 있습니다:

```python
from sqlalchemy import Table, Column, MetaData, UUID, Integer, func

metadata = MetaData()

t = Table(
    "t",
    metadata,
    Column("id", UUID, server_default=func.uuidv7(monotonic=True), primary_key=True),
    Column("x", Integer),
)
```

위 구성에서 PostgreSQL에 RETURNING을 포함한 배치 INSERT를 수행하면, SQLAlchemy는 서버가 UUID 값을 생성하게 하면서 행의 순서를 올바르게 지정하는 SQL을 생성합니다.

```sql
INSERT INTO t (x) SELECT p0::INTEGER FROM
(VALUES (%(x__0)s, 0), (%(x__1)s, 1), (%(x__2)s, 2), ...)
AS imp_sen(p0, sen_counter) ORDER BY sen_counter
RETURNING t.id, t.id AS id__1
```

그런 다음 반환된 행은 입력 매개변수의 순서와 일치하도록 단조 증가하는 UUID 값으로 정렬되어, ORM 객체와 반환된 값이 올바르게 연관되도록 보장합니다.

이 기능은 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")(DDL 수준 기본값용)와 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")(임시 서버 측 함수 호출용) 모두에서 동작합니다.

더 보기

[UUIDV7 같은 단조 함수 구성하기](../core/connections.md#engine-insertmanyvalues-monotonic-functions) - 단조 함수 사용에 관한 전체 문서

[PostgreSQL 18 이상에서 서버 기본값으로 uuidv7을 사용하는 UUID](../dialects/postgresql.md#postgresql-monotonic-functions) - PostgreSQL 전용 예제

[#13014](https://www.sqlalchemy.org/trac/ticket/13014)

### 스키마로 한정된 콜레이션 이름

PostgreSQL 콜레이션은 스키마로 한정되는 카탈로그 객체입니다(예: `CREATE COLLATION my_schema.my_collation (...)`). 이전에는 [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String") 매개변수를 사용하여 스키마로 한정된 콜레이션을 올바르게 나타낼 방법이 없었습니다. `collation="my_schema.my_collation"`과 같은 값은 잘못 인용된 단일 식별자로 렌더링되었습니다.

콜레이션이 정의된 스키마를 나타내기 위해 [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")과 함께 사용하는 새 매개변수 [`String.collation_schema`](../core/type_basics.md#sqlalchemy.types.String.params.collation_schema "sqlalchemy.types.String")가 추가되었습니다. 같은 매개변수가 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")에도 [`DOMAIN.collation_schema`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation_schema "sqlalchemy.dialects.postgresql.DOMAIN")로 추가되었으며, [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")와 [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate")에도 `collation_schema`로 추가되었습니다:

```python
Column(
    "data",
    String(collation="my_collation", collation_schema="my_schema"),
)
```

위 코드는 다음과 비슷한 DDL을 렌더링합니다.

```sql
data VARCHAR COLLATE "my_schema"."my_collation"
```

이 변경의 일부로, DDL과 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 구문 전반의 모든 콜레이션 이름 렌더링은 이제 이전에 존재하던 여러 개의 일관성 없는 수동 인용 코드 경로 대신, 인용에 방언의 식별자 준비기(identifier preparer)를 일관되게 사용합니다. 부수 효과로 `"utf8"`과 같은 단순한 소문자 콜레이션 이름은 생성된 DDL에서 더 이상 무조건 인용되지 않습니다. 이러한 이름에는 인용이 필요했던 적이 없기 때문입니다.

또한 이제 열과 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 객체의 리플렉션은 하위 콜레이션이 스키마로 한정된 경우 [`String.collation_schema`](../core/type_basics.md#sqlalchemy.types.String.params.collation_schema "sqlalchemy.types.String") / [`DOMAIN.collation_schema`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation_schema "sqlalchemy.dialects.postgresql.DOMAIN")를 채우므로, 리플렉션된 DDL이 정확히 왕복 변환됩니다. 현재 `search_path`에서 한정 없이 콜레이션이 보이는 경우에는 리플렉션된 값에서 스키마가 생략됩니다.

더 보기

[스키마로 한정된 콜레이션](../dialects/postgresql.md#postgresql-collation)

[#9693](https://www.sqlalchemy.org/trac/ticket/9693)

[#6511](https://www.sqlalchemy.org/trac/ticket/6511)

## Microsoft SQL Server

### mssql-python 드라이버 지원

SQLAlchemy 2.1은 SQL Server용 Microsoft의 공식 Python 드라이버인 `mssql-python` 드라이버에 대한 지원을 추가합니다. 이 드라이버는 널리 사용되는 `pyodbc` 드라이버의 현대적인 대안이며, 여러 SQL Server 전용 기능을 네이티브로 지원합니다.

`mssql-python` 드라이버는 연결 URL에 `mssql+mssqlpython`을 지정하여 사용할 수 있습니다:

```python
from sqlalchemy import create_engine

# Basic connection
engine = create_engine("mssql+mssqlpython://user:password@hostname/database")

# With Windows Authentication
engine = create_engine(
    "mssql+mssqlpython://hostname/database?authentication=ActiveDirectoryIntegrated"
)
```

`mssql-python` 드라이버는 PyPI에서 사용할 수 있습니다.

```text
pip install mssql-python
```

더 보기

[mssql-python](../dialects/mssql.md#mssql-python) - mssql-python 방언에 대한 문서

[#12869](https://www.sqlalchemy.org/trac/ticket/12869)

### mssql+pyodbc의 odbc_connect= 처리에 대한 잠재적인 호환성 파괴 변경

mssql+pyodbc 커넥터는 `odbc_connect` 값을 추출한 뒤 그 값에 `unquote_plus()`를 잘못 적용하고 있었습니다. [`URL.create()`](../core/engines.md#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create")를 사용할 때 이 값은 URL 인코딩이 없는 일반 Python 문자열이므로 `unquote_plus()`는 애초에 적절하지 않았으며, `PWD=pass+word`를 `PWD=pass word`로 다시 써서 리터럴 `+` 문자를 조용히 손상시켰습니다. 원시 URL 문자열을 사용할 때는 URL 파서가 이미 쿼리 문자열의 디코딩을 처리하므로 추가적인 `unquote_plus()` 호출은 마찬가지로 잘못된 것입니다. 이 수정은 `unquote_plus()` 호출을 완전히 제거합니다.

이 **호환성을 깨는 변경**은 [`URL.create()`](../core/engines.md#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create")를 통해 `odbc_connect`를 전달할 때 `%2B`를 우회 방법으로 사용한 코드에 영향을 줍니다. 이전에는 두 번째 `unquote_plus()` 처리에서 `%2B`가 리터럴 `+`로 디코딩되었습니다. 이제는 pyodbc에 그대로 전달됩니다. 우회 방법을 제거하고 `+`를 직접 작성하십시오:

```python
# before (workaround — %2B relied on the now-removed unquote_plus pass)
engine = create_engine(
    URL.create(
        "mssql+pyodbc",
        query={"odbc_connect": "DSN=mydsn;PWD=pass%2Bword"},
    )
)

# after
engine = create_engine(
    URL.create(
        "mssql+pyodbc",
        query={"odbc_connect": "DSN=mydsn;PWD=pass+word"},
    )
)
```

`odbc_connect` 패턴을 요약하면 다음과 같습니다:

```python
# raw URL string, password contains a space ("pass word")
# use %20 within the URL-encoded odbc_connect value
engine = create_engine("mssql+pyodbc:///?odbc_connect=DSN%3Dmydsn%3BPWD%3Dpass%20word")

# raw URL string, password contains a plus sign ("pass+word")
# use %2B within the URL-encoded odbc_connect value
engine = create_engine("mssql+pyodbc:///?odbc_connect=DSN%3Dmydsn%3BPWD%3Dpass%2Bword")

# URL.create(), password contains a space ("pass word")
# pass the odbc_connect value as a plain ODBC connection string
engine = create_engine(
    URL.create(
        "mssql+pyodbc",
        query={"odbc_connect": "DSN=mydsn;PWD=pass word"},
    )
)

# URL.create(), password contains a plus sign ("pass+word")
# pass the odbc_connect value as a plain ODBC connection string
engine = create_engine(
    URL.create(
        "mssql+pyodbc",
        query={"odbc_connect": "DSN=mydsn;PWD=pass+word"},
    )
)
```

[#11250](https://www.sqlalchemy.org/trac/ticket/11250)

### 네이티브 다중 테이블 쿼리를 통한 리플렉션 성능 개선

이제 SQL Server 방언은 [`Inspector.get_multi_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_columns "sqlalchemy.engine.reflection.Inspector.get_multi_columns"), [`Inspector.get_multi_pk_constraint()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint"), [`Inspector.get_multi_foreign_keys()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_multi_foreign_keys"), [`Inspector.get_multi_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_indexes "sqlalchemy.engine.reflection.Inspector.get_multi_indexes"), [`Inspector.get_multi_table_comment()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_table_comment "sqlalchemy.engine.reflection.Inspector.get_multi_table_comment")를 포함한 네이티브 일괄 리플렉션 메서드를 구현합니다. 이전에는 SQL Server 방언이 테이블별 단일 리플렉션 메서드를 반복 호출하는 기본 구현으로 대체되어, 객체 타입마다 테이블당 한 번의 왕복이 발생했습니다. 새 구현은 `sys.*` 카탈로그 뷰에 대해 객체 타입당 하나의 일괄 쿼리를 실행하여, 큰 스키마를 리플렉션할 때 데이터베이스 왕복 횟수를 극적으로 줄입니다. 단일 테이블 리플렉션 메서드는 이제 다중 테이블 구현을 감싼 얇은 래퍼이며, 이는 PostgreSQL과 Oracle 방언이 사용하는 패턴과 일관됩니다.

[#8430](https://www.sqlalchemy.org/trac/ticket/8430)

## Oracle 데이터베이스

### 기본 Oracle 드라이버가 python-oracledb로 변경됨

Oracle 방언의 기본 DBAPI 드라이버가 `cx_oracle`에서 `oracledb`(python-oracledb)로 변경되었습니다. `oracle://user:pass@host/dbname` 형식의 연결 URL을 사용하면 이제 SQLAlchemy는 기본적으로 `oracledb` 드라이버를 사용하려고 시도합니다.

`oracledb` 드라이버는 `cx_oracle`을 현대화한 후속 드라이버로, 성능 특성이 향상되었고 기능 개발이 계속되고 있으며 Oracle이 적극적으로 유지 관리합니다. <https://cx-oracle.readthedocs.io/> 의 `cx_oracle` 문서는 대부분 `oracledb`에 대한 참조로 대체되었습니다.

`cx_oracle` 드라이버는 계속 완전히 지원되며, 연결 URL에 명시적으로 지정하여 사용할 수 있습니다.

이 변경을 요약하는 예제는 다음과 같습니다:

```python
# omit the driver portion, will use the oracledb dialect
engine = create_engine("oracle://user:pass@host/dbname")

# indicate the oracledb driver/dialect explicitly (preferred)
engine = create_engine("oracle+oracledb://user:pass@host/dbname")

# use the legacy cx_oracle driver/dialect
engine = create_engine("oracle+cx_oracle://user:pass@host/dbname")
```

`oracledb` DBAPI 드라이버 자체는 직접 설치하거나 `sqlalchemy[oracle]` extra를 통해 설치할 수 있습니다.

```text
# install oracledb directly
pip install oracledb

# or use SQLAlchemy's oracle extra (now installs oracledb)
pip install sqlalchemy[oracle]
```

더 보기

[python-oracledb](../dialects/oracle.md#oracledb) - python-oracledb 방언 문서

[#13010](https://www.sqlalchemy.org/trac/ticket/13010)

### Oracle 23c 이상에 대한 네이티브 [`BOOLEAN`](../core/type_basics.md#sqlalchemy.types.BOOLEAN "sqlalchemy.types.BOOLEAN") 지원

이제 Oracle Database 23c 이상을 사용하면 에뮬레이션된 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입이 DDL `BOOLEAN`을 생성합니다. 정확한 [`BOOLEAN`](../core/type_basics.md#sqlalchemy.types.BOOLEAN "sqlalchemy.types.BOOLEAN") 데이터 타입도 Oracle Database에서 사용할 수 있습니다. 이전 버전에서는 에뮬레이션된 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입이 여전히 DDL에서 `SMALLINT`를 생성하고 불리언과 정수 사이를 변환합니다. 에뮬레이션 형식으로 생성된 기존 `SMALLINT` 열은 버전 23c 이상으로 업그레이드한 후에도 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입과 함께 계속 올바르게 동작합니다.

더 보기

[불리언 지원](../dialects/oracle.md#oracle-boolean-support)

[#11633](https://www.sqlalchemy.org/trac/ticket/11633)

## SQLite

### SQLite용 [`JSONB`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSONB "sqlalchemy.dialects.sqlite.JSONB") JSON 형식 추가

SQLite 버전 3.45는 `JSONB`라는 바이너리 형식을 사용한 JSON 직렬화 지원을 추가했으며, 이 형식은 향상된 성능과 저장 공간 절약을 제공합니다. 새로운 [`JSONB`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSONB "sqlalchemy.dialects.sqlite.JSONB") 타입은 이 형식을 지원하여, 삽입할 때 데이터가 올바르게 직렬화되고 쿼리할 때 역직렬화되도록 보장합니다.

더 보기

[`JSONB`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSONB "sqlalchemy.dialects.sqlite.JSONB")

[#13260](https://www.sqlalchemy.org/trac/ticket/13260)
