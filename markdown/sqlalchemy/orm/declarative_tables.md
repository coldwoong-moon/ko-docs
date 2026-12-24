<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/declarative_tables.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 선언적 방식의 테이블 구성

[선언적 매핑](mapping_styles.md#orm-declarative-mapping)에서 소개했듯이, 선언적 스타일에는 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 동시에 생성하는 기능과 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체를 직접 받아들이는 기능이 있습니다.

다음 예제는 선언적 기반 클래스가 다음과 같다고 가정합니다:

```python
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass
```

이어지는 모든 예제는 위의 `Base`를 상속하는 클래스를 보여 줍니다. [데코레이터를 사용한 선언적 매핑(선언적 기반 없음)](declarative_styles.md#orm-declarative-decorator)에서 소개한 데코레이터 스타일도 다음의 모든 예제에서 완전히 지원되며, [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")가 생성한 기반 클래스를 포함한 레거시 형식의 선언적 기반도 마찬가지입니다.

## `mapped_column()`을 사용하는 선언적 테이블

선언적 방식을 사용할 때, 매핑할 클래스의 본문에는 대부분의 경우 매핑과 함께 생성해야 하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 문자열 이름을 나타내는 `__tablename__` 어트리뷰트가 있습니다. 그런 다음 클래스 본문 안에서 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용하여 테이블의 열을 나타냅니다. 이 구성 요소는 일반 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 클래스에는 없는 ORM 전용 구성 기능을 추가로 제공합니다. 아래 예는 선언적 매핑 안에서 이 구성 요소를 사용하는 가장 기본적인 방법을 보여 줍니다:

```python
from sqlalchemy import Integer, String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50), nullable=False)
    fullname = mapped_column(String)
    nickname = mapped_column(String(30))
```

위에서 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 클래스 정의 안에 클래스 수준 어트리뷰트로 인라인으로 배치되어 있습니다. 클래스가 선언되는 시점에 선언적 매핑 과정은 선언적 `Base`와 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 대해 새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 생성합니다. 이 과정에서 각 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 인스턴스는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 생성하는 데 사용되며, 이 객체는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 [`Table.columns`](../core/metadata.md#sqlalchemy.schema.Table.columns "sqlalchemy.schema.Table.columns") 컬렉션에 속하게 됩니다.

위의 예에서 선언적 방식은 다음과 동등한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소를 만듭니다:

```python
# equivalent Table object produced
user_table = Table(
    "user",
    Base.metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("fullname", String()),
    Column("nickname", String(30)),
)
```

위의 `User` 클래스가 매핑되면 `__table__` 어트리뷰트로 이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 직접 접근할 수 있습니다. 이에 대해서는 [Table과 메타데이터에 접근하기](#orm-declarative-metadata)에서 더 설명합니다.

`mapped_column()`은 `Column()` 사용을 대체합니다

SQLAlchemy 1.x 사용자는 SQLAlchemy 2.0 계열에서 새로 추가된 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소가 사용된 것을 알아차릴 것입니다. 이 ORM 전용 구성 요소는 무엇보다도 선언적 매핑 안에서만 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 사용을 그대로 대체하기 위한 것입니다. 구성 요소 안에서 [`mapped_column.deferred`](mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column")를 설정하는 것과 같은 새로운 ORM 전용 편의 기능을 추가하며, 가장 중요하게는 어트리뷰트가 런타임에 클래스 수준과 인스턴스 수준 모두에서 어떻게 동작할지를 [Mypy](https://mypy.readthedocs.io/en/stable/) 및 [Pylance](https://github.com/microsoft/pylance-release)와 같은 타입 도구에 정확히 나타냅니다. 다음 섹션에서 보겠지만, 이 구성 요소는 SQLAlchemy 2.0에서 도입된 새로운 애너테이션 기반 구성 스타일의 중심에도 있습니다.

레거시 코드 사용자는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 형식이 선언적 방식에서 지금까지와 똑같이 항상 동작한다는 점을 알아 두세요. 서로 다른 형식의 어트리뷰트 매핑을 단일 매핑 안에서 어트리뷰트별로 섞어 쓸 수도 있으므로, 새 형식으로의 마이그레이션은 어떤 속도로든 진행할 수 있습니다. 선언적 모델을 새 형식으로 마이그레이션하는 단계별 안내는 [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing) 섹션을 참고하세요.

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소가 받는 모든 인수와 추가 ORM 전용 인수를 받습니다. 데이터베이스 열의 이름을 나타내는 위치 매개변수 [`mapped_column.__name`](mapping_api.md#sqlalchemy.orm.mapped_column.params.__name "sqlalchemy.orm.mapped_column")은 보통 생략합니다. 선언적 과정이 구성 요소에 주어진 어트리뷰트 이름을 활용해 열의 이름으로 할당하기 때문입니다(위의 예에서는 `id`, `name`, `fullname`, `nickname`이라는 이름을 말합니다). 다른 [`mapped_column.__name`](mapping_api.md#sqlalchemy.orm.mapped_column.params.__name "sqlalchemy.orm.mapped_column")을 할당하는 것도 유효합니다. 이 경우 결과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 SQL 및 DDL 문에서 주어진 이름을 사용하고, 매핑된 클래스 `User`에서는 열 자체에 부여된 이름과 관계없이 주어진 어트리뷰트 이름으로 계속 어트리뷰트에 접근할 수 있습니다(자세한 내용은 [선언적으로 매핑된 열의 이름을 명시적으로 지정하기](#mapper-column-distinct-names) 참고).

팁

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 **선언적 클래스 매핑 안에서만 유효합니다**. Core를 사용하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 구성하거나 [명령형 테이블](#orm-imperative-table-configuration) 구성을 사용할 때는 데이터베이스 열의 존재를 나타내기 위해 여전히 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소가 필요합니다.

더 보기

[테이블 열 매핑하기](mapping_columns.md#mapping-columns-toplevel) - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 들어오는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 해석하는 방식을 바꾸는 방법에 관한 추가 참고 사항이 있습니다.

### ORM 애너테이션 선언적 방식 - 타입 애너테이션을 사용한 자동 매핑

최신 Python에서 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 보통 [**PEP 484**](https://peps.python.org/pep-0484/) Python 타입 애너테이션으로 보강됩니다. 이 구성 요소는 선언적으로 매핑된 클래스에 선언된 어트리뷰트와 연관된 타입 애너테이션에서 열 구성 정보를 도출할 수 있습니다. 이러한 타입 애너테이션을 사용한다면 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")라는 특수한 SQLAlchemy 타입 안에 있어야 합니다. 이는 그 안에 특정 Python 타입을 나타내는 제네릭 타입입니다.

이 기법을 사용하면 앞 섹션의 예를 아래와 같이 더 간결하게 작성할 수 있습니다:

```python
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    fullname: Mapped[str | None]
    nickname: Mapped[str | None] = mapped_column(String(30))
```

위의 예는 클래스 어트리뷰트에 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 힌트가 있지만 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 명시적으로 할당되지 않은 경우 SQLAlchemy가 자동으로 하나를 만든다는 것을 보여 줍니다. 또한 열의 데이터 타입과 null이 될 수 있는지 여부(null 허용 여부) 같은 세부 사항은 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에서 추론됩니다. 그러나 언제든지 이 인수를 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 명시적으로 제공하여 자동으로 도출된 설정을 재정의할 수 있습니다.

ORM 애너테이션 선언적 시스템 사용에 관한 전체 세부 사항은 이 장 뒷부분의 [ORM 애너테이션 선언적 방식 - 전체 안내](#orm-declarative-mapped-column)을 참고하세요.

더 보기

[ORM 애너테이션 선언적 방식 - 전체 안내](#orm-declarative-mapped-column) - ORM 애너테이션 선언적 방식의 전체 레퍼런스

### `mapped_column()`의 데이터클래스 기능

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에서 설명하는 SQLAlchemy의 “네이티브 데이터클래스” 기능과 통합됩니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 지원하는 추가 지시어에 관한 현재의 배경 설명은 해당 섹션을 참고하세요.

### Table과 메타데이터에 접근하기

선언적으로 매핑된 클래스에는 항상 `__table__`이라는 어트리뷰트가 있습니다. `__tablename__`을 사용하는 위의 구성이 완료되면 선언적 과정은 `__table__` 어트리뷰트로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 사용할 수 있게 합니다:

```python
# access the Table
user_table = User.__table__
```

위의 테이블은 결국 [`Mapper.local_table`](mapping_api.md#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table") 어트리뷰트에 대응하는 것과 같은 테이블이며, 이는 [런타임 인스펙션 시스템](../core/inspection.md#inspection-toplevel)으로 확인할 수 있습니다:

```python
from sqlalchemy import inspect

user_table = inspect(User).local_table
```

선언적 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 및 기반 클래스와 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션은 CREATE 같은 DDL 작업을 실행하거나 Alembic 같은 마이그레이션 도구와 함께 사용할 때 자주 필요합니다. 이 객체는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")와 선언적 기반 클래스의 `.metadata` 어트리뷰트로 사용할 수 있습니다. 아래는 작은 스크립트에서 SQLite 데이터베이스에 모든 테이블의 CREATE를 내보내려는 경우입니다:

```python
engine = create_engine("sqlite://")

Base.metadata.create_all(engine)
```

### 선언적 테이블 구성

`__tablename__` 선언적 클래스 어트리뷰트를 사용하는 선언적 테이블 구성에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 추가 인수를 제공하려면 `__table_args__` 선언적 클래스 어트리뷰트를 사용해야 합니다.

이 어트리뷰트는 보통 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 보내는 위치 인수와 키워드 인수를 모두 받아들입니다. 이 어트리뷰트는 두 가지 형식 중 하나로 지정할 수 있습니다. 하나는 딕셔너리입니다:

```python
class MyClass(Base):
    __tablename__ = "sometable"
    __table_args__ = {"mysql_engine": "InnoDB"}
```

다른 하나는 각 인수가 위치 인수(보통 제약 조건)인 튜플입니다:

```python
class MyClass(Base):
    __tablename__ = "sometable"
    __table_args__ = (
        ForeignKeyConstraint(["id"], ["remote_table.id"]),
        UniqueConstraint("foo"),
    )
```

위의 형식에서 마지막 인수를 딕셔너리로 지정하여 키워드 인수를 지정할 수 있습니다:

```python
class MyClass(Base):
    __tablename__ = "sometable"
    __table_args__ = (
        ForeignKeyConstraint(["id"], ["remote_table.id"]),
        UniqueConstraint("foo"),
        {"autoload": True},
    )
```

클래스는 [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 메서드 데코레이터를 사용하여 `__table_args__` 선언적 어트리뷰트와 `__tablename__` 어트리뷰트를 동적인 방식으로 지정할 수도 있습니다. 배경 설명은 [믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel)을 참고하세요.

### 선언적 테이블에 명시적인 스키마 이름 지정하기

[스키마 이름 지정하기](../core/metadata.md#schema-table-schema-name)에 문서화된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 스키마 이름은 [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수를 사용해 개별 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용합니다. 선언적 테이블을 사용할 때 이 옵션은 다른 옵션처럼 `__table_args__` 딕셔너리에 전달합니다:

```python
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class MyClass(Base):
    __tablename__ = "sometable"
    __table_args__ = {"schema": "some_schema"}
```

[MetaData로 기본 스키마 이름 지정하기](../core/metadata.md#schema-metadata-schema-name)에 문서화된 [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 사용하여 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 스키마 이름을 전역으로 적용할 수도 있습니다. [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 따로 구성한 다음 `metadata` 어트리뷰트에 직접 할당하여 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 서브클래스와 연관시킬 수 있습니다:

```python
from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

metadata_obj = MetaData(schema="some_schema")

class Base(DeclarativeBase):
    metadata = metadata_obj

class MyClass(Base):
    # will use "some_schema" by default
    __tablename__ = "sometable"
```

더 보기

[스키마 이름 지정하기](../core/metadata.md#schema-table-schema-name) - [MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-toplevel) 문서

### 선언적으로 매핑된 열에 로드 및 영속화 옵션 설정하기

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 생성된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 매핑 방식에 영향을 주는 추가 ORM 전용 인수를 받으며, 이는 로드 및 영속화 시점의 동작에 영향을 줍니다. 흔히 사용하는 옵션은 다음과 같습니다.

- **지연 열 로딩** - [`mapped_column.deferred`](mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column") 불리언은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 기본적으로 [지연 열 로딩](queryguide/columns.md#orm-queryguide-column-deferral)을 사용하도록 설정합니다. 아래 예에서 `User.bio` 열은 기본적으로 로드되지 않고 접근할 때만 로드됩니다:

  ```python
  class User(Base):
      __tablename__ = "user"

      id: Mapped[int] = mapped_column(primary_key=True)
      name: Mapped[str]
      bio: Mapped[str] = mapped_column(Text, deferred=True)
  ```

  더 보기

  [열 지연으로 로드할 열 제한하기](queryguide/columns.md#orm-queryguide-column-deferral) - 지연 열 로딩에 관한 전체 설명
- **활성 이력(active history)** - [`mapped_column.active_history`](mapping_api.md#sqlalchemy.orm.mapped_column.params.active_history "sqlalchemy.orm.mapped_column")는 어트리뷰트의 값이 변경될 때 이전 값이 로드되어, 어트리뷰트의 이력을 검사할 때 [`AttributeState.history`](internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history") 컬렉션에 포함되도록 합니다. 이로 인해 SQL 문이 추가로 실행될 수 있습니다:

  ```python
  class User(Base):
      __tablename__ = "user"

      id: Mapped[int] = mapped_column(primary_key=True)
      important_identifier: Mapped[str] = mapped_column(active_history=True)
  ```

지원되는 매개변수의 목록은 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 docstring을 참고하세요.

더 보기

[명령형 테이블 열에 로드, 영속화, 매핑 옵션 적용하기](#orm-imperative-table-column-options) - 명령형 테이블 구성에서 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")를 사용하는 방법을 설명합니다.

### 선언적으로 매핑된 열의 이름을 명시적으로 지정하기

지금까지의 모든 예제에서는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소가 ORM 매핑된 어트리뷰트에 연결되어 있고, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 주어진 Python 어트리뷰트 이름이 CREATE TABLE 문과 쿼리에서 볼 수 있는 열의 이름이기도 합니다. SQL에 표현되는 열의 이름은 문자열 위치 인수 [`mapped_column.__name`](mapping_api.md#sqlalchemy.orm.mapped_column.params.__name "sqlalchemy.orm.mapped_column")을 첫 번째 위치 인수로 전달하여 나타낼 수 있습니다. 아래 예에서 `User` 클래스는 열 자체에 다른 이름을 부여하여 매핑됩니다:

```python
class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column("user_id", primary_key=True)
    name: Mapped[str] = mapped_column("user_name")
```

위에서 `User.id`는 `user_id`라는 열로, `User.name`은 `user_name`이라는 열로 해석됩니다. Python 어트리뷰트 이름을 사용하여 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 문을 작성하면 생성된 SQL 이름을 볼 수 있습니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(User.id, User.name).where(User.name == "x"))
SELECT "user".user_id, "user".user_name
FROM "user"
WHERE "user".user_name = :user_name_1
```

더 보기

[테이블 열 매핑에 다른 어트리뷰트 이름 사용하기](#orm-imperative-table-column-naming) - 명령형 테이블에 적용됩니다.

### 기존의 선언적으로 매핑된 클래스에 열 추가하기

선언적 테이블 구성에서는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터가 이미 생성된 후에도 기존 매핑에 새 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 추가할 수 있습니다.

선언적 기반 클래스를 사용하여 선언한 선언적 클래스의 경우, 기반이 되는 메타클래스 `DeclarativeMeta`에는 추가되는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이나 Core [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 가로채는 `__setattr__()` 메서드가 있습니다. 이 메서드는 [`Table.append_column()`](../core/metadata.md#sqlalchemy.schema.Table.append_column "sqlalchemy.schema.Table.append_column")을 사용하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에, [`Mapper.add_property()`](mapping_api.md#sqlalchemy.orm.Mapper.add_property "sqlalchemy.orm.Mapper.add_property")를 사용하여 기존 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 이를 추가합니다:

```python
MyClass.some_new_column = mapped_column(String)
```

Core [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용하면 다음과 같습니다:

```python
MyClass.some_new_column = Column(String)
```

`MyClass.some_new_column = mapped_column("some_name", String)`처럼 다른 이름을 지정하는 것을 포함하여 모든 인수가 지원됩니다. 그러나 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 타입을 전달하는 위의 예처럼 SQL 타입을 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이나 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 명시적으로 전달해야 합니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 타입이 이 작업에 참여하는 기능은 없습니다.

단일 테이블 상속을 사용하면서 자체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 없는 매핑된 서브클래스에 추가 열이 있는 특정 상황에서도 매핑에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 추가할 수 있습니다. 이는 [단일 테이블 상속](inheritance.md#single-inheritance) 섹션에서 보여 줍니다.

더 보기

[선언 후 매핑된 클래스에 관계 추가하기](basic_relationships.md#orm-declarative-table-adding-relationship) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대한 비슷한 예제

참고

이미 매핑된 클래스에 매핑된 프로퍼티를 할당하는 것은 “선언적 기반” 클래스를 사용하는 경우에만 올바르게 동작합니다. 즉 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")의 사용자 정의 서브클래스나, [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 또는 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")가 반환하는 동적으로 생성된 클래스를 말합니다. 이 “기반” 클래스에는 이러한 작업을 가로채는 특수한 `__setattr__()` 메서드를 구현한 Python 메타클래스가 있습니다.

[`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 같은 데코레이터나 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 같은 명령형 함수로 클래스를 매핑한 경우에는, 런타임에 매핑된 클래스에 클래스 매핑 어트리뷰트를 할당해도 동작하지 **않습니다**.

### 테이블에 속하지만 매핑되지 않는 열

버전 2.1.5에 추가.

선언적 테이블 매핑에는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 속하므로 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")이 내보내는 DDL과 [Alembic](https://alembic.sqlalchemy.org) 같은 도구가 수행하는 스키마 비교에는 포함되지만, Python 모델에는 전혀 속하지 않는 열이 있을 수 있습니다. 이런 열은 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column") 구성 요소와 함께 [`Unmapped`](mapping_api.md#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 애너테이션을 사용하여 선언합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import Unmapped
from sqlalchemy.orm import unmapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]

    legacy_name: Unmapped[str | None] = unmapped_column()
```

`legacy_name` 열은 `user` 테이블에 존재합니다. 데이터 타입과 null 허용 여부는 [타입 맵](#orm-declarative-mapped-column-type-map)과 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 타입의 사용을 포함하여 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")에서와 같은 방식으로 [`Unmapped`](mapping_api.md#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 애너테이션에서 도출됩니다. 그러나 이 열은 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서 제외되므로 ORM이 내보내는 SELECT, INSERT, UPDATE 문에서 참조되지 않으며, `User` 클래스에는 `legacy_name` 어트리뷰트가 없습니다. [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때는 이 어트리뷰트가 데이터클래스에도 속하지 않으므로 `__init__()` 메서드가 받지 않습니다.

매핑되지 않은 모든 열과 마찬가지로 Core 수준의 열 기본값은 계속 적용됩니다. 배경 설명은 [테이블 열의 부분집합 매핑하기](#include-exclude-cols)를 참고하세요.

[`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")은 열 이름, 데이터 타입, [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체, `server_default`, `index`, `comment`처럼 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체와 관련된 인수와, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 그대로 전달되는 방언별 인수를 받습니다. `deferred`나 `default_factory`처럼 ORM 및 데이터클래스 지향의 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 인수는 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")에 없습니다.

매핑되지 않은 열은 테이블의 기본 키에 속할 수도 있습니다. 예를 들어 데이터베이스가 생성하는 대리 정수 기본 키가 있지만, 애플리케이션은 다른 고유 열을 사용하여 행을 식별하는 경우입니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 클래스의 식별자에 사용하는 열이 매핑되어 있어야 하므로, [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수로 이 열을 나타냅니다:

```python
class Product(Base):
    __tablename__ = "product"
    __mapper_args__ = {"primary_key": ["sku"]}

    id: Unmapped[int] = unmapped_column(primary_key=True)
    sku: Mapped[str] = mapped_column(String(20), unique=True)
    name: Mapped[str]
```

위에서 `product` 테이블에는 보통 자동 증가하는, 즉 INSERT마다 데이터베이스가 생성하는 `id` 기본 키 열이 있지만, `Product` 클래스는 `sku`를 기본 키로 사용하여 매핑됩니다.

`Unmapped[]` 애너테이션만 단독으로 쓰는 것은 인수 없이 `unmapped_column()`을 사용하는 것과 동등합니다. [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때는 두 경우 모두 데이터클래스와 그 `__init__()` 메서드에서 어트리뷰트가 생략됩니다. 그러나 사양에서 애너테이션만으로 이를 나타내는 수단을 제공하지 않으므로, [**PEP 681**](https://peps.python.org/pep-0681/) 타입 도구는 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")이 있을 때만 이를 파악할 수 있습니다. 따라서 이런 도구는 단독 `Unmapped[]` 애너테이션을 필수 `__init__()` 인수로 간주하므로, 데이터클래스에는 항상 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")이 있어야 합니다.

이 패턴은 데이터베이스가 애플리케이션 배포와 별도로 마이그레이션되는 애플리케이션에서 열을 제거할 때 흔히 사용합니다. 첫 번째 배포에서는 어트리뷰트를 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") / [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에서 [`Unmapped`](mapping_api.md#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") / [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")으로 변경하여 애플리케이션이 더 이상 열을 참조하지 않게 합니다. 한편 열은 여전히 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 속하므로 Alembic 같은 마이그레이션 도구가 아직 이 열에 대한 DROP을 생성하지 않습니다. 실행 중인 애플리케이션의 모든 인스턴스가 더 이상 열을 사용하지 않게 되면 클래스에서 어트리뷰트를 완전히 제거하고, 열을 삭제하는 마이그레이션을 생성하여 적용할 수 있습니다.

버전 2.1.5부터 폐지됨: [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")으로 선언한 것처럼 클래스에 선언된 어트리뷰트를 제외하기 위해 [`Mapper.exclude_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper") 또는 [`Mapper.include_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper") 매개변수를 사용하는 것은 사용 중단되었으며, 매핑에서 그 어트리뷰트를 확실하게 제거하지도 않습니다. 대신 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")을 사용해야 합니다. 이 매개변수는 [테이블 열의 부분집합 매핑하기](#include-exclude-cols)에 설명된 대로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에만 있는 열을 제외하는 용도로는 계속 완전히 지원됩니다.

더 보기

[Excluding declared attributes with exclude_properties is deprecated; use unmapped_column()](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-13650) - [What’s New in SQLAlchemy 2.1?](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#migration-21-toplevel)의 섹션

## ORM 애너테이션 선언적 방식 - 전체 안내

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 선언적으로 매핑된 클래스에 선언된 어트리뷰트와 연관된 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 애너테이션에서 열 구성 정보를 도출할 수 있습니다. 이러한 타입 애너테이션을 사용한다면 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")라는 특수한 SQLAlchemy 타입 안에 있어야 합니다. 이는 그 안에 특정 Python 타입을 나타내는 [generic](https://peps.python.org/pep-0484/#generics) 타입입니다.

이 기법을 사용하면 앞 섹션의 `User` 예제를 아래와 같이 작성할 수 있습니다:

```python
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    fullname: Mapped[str | None]
    nickname: Mapped[str | None] = mapped_column(String(30))
```

위에서 선언적 방식이 각 클래스 어트리뷰트를 처리할 때, 각 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 왼쪽에 해당하는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 애너테이션이 있으면 거기에서 추가 인수를 도출합니다. 또한 어트리뷰트에 값이 할당되지 않은 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 애너테이션을 만날 때마다 선언적 방식은 빈 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어를 암시적으로 생성합니다(이 형식은 Python [dataclasses](https://docs.python.org/3/library/dataclasses.html)에서 사용하는 비슷한 스타일에서 영감을 받았습니다). 이 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 이어서 존재하는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에서 구성을 도출합니다.

### `mapped_column()`은 `Mapped` 애너테이션에서 데이터 타입과 null 허용 여부를 도출합니다

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션에서 도출하는 두 가지 특성은 다음과 같습니다.

- **데이터 타입** - [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안에 주어진 Python 타입은 (`typing.Optional` 구성 요소가 있으면 그 안에 포함된 타입을 기준으로) [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 서브클래스와 연관됩니다. 흔한 타입 몇 가지를 들면 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String"), [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime"), [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid")가 있습니다.

  데이터 타입은 Python 타입에서 SQLAlchemy 데이터 타입으로 가는 딕셔너리를 바탕으로 결정됩니다. 이 딕셔너리는 다음 섹션 [타입 맵 사용자 정의하기](#orm-declarative-mapped-column-type-map)에서 자세히 설명하듯이 완전히 사용자 정의할 수 있습니다. 기본 타입 맵은 아래 코드 예제와 같이 구현되어 있습니다:

  ```python
  from typing import Any
  from typing import Dict
  from typing import Type

  import datetime
  import decimal
  import uuid

  from sqlalchemy import types

  # default type mapping, deriving the type for mapped_column()
  # from a Mapped[] annotation
  type_map: Dict[Type[Any], TypeEngine[Any]] = {
      bool: types.Boolean(),
      bytes: types.LargeBinary(),
      datetime.date: types.Date(),
      datetime.datetime: types.DateTime(),
      datetime.time: types.Time(),
      datetime.timedelta: types.Interval(),
      decimal.Decimal: types.Numeric(),
      float: types.Float(),
      int: types.Integer(),
      str: types.String(),
      uuid.UUID: types.Uuid(),
  }
  ```

  [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소에 [`mapped_column.__type`](mapping_api.md#sqlalchemy.orm.mapped_column.params.__type "sqlalchemy.orm.mapped_column") 인수로 명시적인 타입을 전달하면 주어진 Python 타입은 무시됩니다.
- **null 허용 여부** - [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 무엇보다 먼저 `True` 또는 `False`로 전달된 [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column") 매개변수의 존재에 따라 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 `NULL` 또는 `NOT NULL`로 나타냅니다. 또한 [`mapped_column.primary_key`](mapping_api.md#sqlalchemy.orm.mapped_column.params.primary_key "sqlalchemy.orm.mapped_column") 매개변수가 있고 `True`로 설정되어 있으면 열이 `NOT NULL`이어야 함을 의미하기도 합니다.

  이 매개변수가 **둘 다** 없으면, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 애너테이션 안에 `typing.Optional[]`(또는 이와 동등한 것)이 있는지를 사용해 null 허용 여부를 결정합니다. `typing.Optional[]`이 있으면 `NULL`, 없으면 `NOT NULL`을 의미합니다. `Mapped[]` 애너테이션이 전혀 없고 [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column")이나 [`mapped_column.primary_key`](mapping_api.md#sqlalchemy.orm.mapped_column.params.primary_key "sqlalchemy.orm.mapped_column") 매개변수도 없으면, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대한 SQLAlchemy의 일반적인 기본값인 `NULL`을 사용합니다.

  아래 예에서 `id` 열과 `data` 열은 `NOT NULL`이 되고 `additional_info` 열은 `NULL`이 됩니다:

  ```python
  from typing import Optional

  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.orm import Mapped
  from sqlalchemy.orm import mapped_column

  class Base(DeclarativeBase):
      pass

  class SomeClass(Base):
      __tablename__ = "some_table"

      # primary_key=True, therefore will be NOT NULL
      id: Mapped[int] = mapped_column(primary_key=True)

      # not Optional[], therefore will be NOT NULL
      data: Mapped[str]

      # Optional[], therefore will be NULL
      additional_info: Mapped[Optional[str]]
  ```

  애너테이션이 암시하는 것과 null 허용 여부가 **다른** [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하는 것도 완전히 유효합니다. 예를 들어 객체를 처음 만들고 채우는 동안 그 객체를 다루는 Python 코드에서는 `None`을 허용하도록 ORM 매핑된 어트리뷰트에 애너테이션을 지정하지만, 값은 최종적으로 `NOT NULL`인 데이터베이스 열에 기록될 수 있습니다. [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column") 매개변수가 있으면 항상 우선합니다:

  ```python
  class SomeClass(Base):
      # ...

      # will be String() NOT NULL, but can be None in Python
      data: Mapped[Optional[str]] = mapped_column(nullable=False)
  ```

  마찬가지로 None이 아닌 어트리뷰트를 어떤 이유로든 스키마 수준에서 NULL이어야 하는 데이터베이스 열에 기록하는 경우, [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column")을 `True`로 설정할 수 있습니다:

  ```python
  class SomeClass(Base):
      # ...

      # will be String() NULL, but type checker will not expect
      # the attribute to be None
      data: Mapped[str] = mapped_column(nullable=True)
  ```

### 타입 맵 사용자 정의하기

앞 섹션에서 설명한 Python 타입과 SQLAlchemy [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입의 매핑은 기본적으로 `sqlalchemy.sql.sqltypes` 모듈에 있는 하드코딩된 딕셔너리를 사용합니다. 그러나 선언적 매핑 과정을 조율하는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체는 먼저 로컬의 사용자 정의 타입 딕셔너리를 참조합니다. 이 딕셔너리는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 구성할 때 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 매개변수로 전달할 수 있으며, 이 레지스트리는 처음 사용할 때 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스와 연관시킬 수 있습니다.

예를 들어 `int`에는 [`BIGINT`](../core/type_basics.md#sqlalchemy.types.BIGINT "sqlalchemy.types.BIGINT") 데이터 타입을, `datetime.datetime`에는 `timezone=True`인 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 사용하고, `str` 타입에는 Microsoft SQL Server를 사용할 때 [`NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR")를, MySQL을 사용할 때 `VARCHAR(255)`를 사용하려면 레지스트리와 선언적 기반을 다음과 같이 구성할 수 있습니다:

```python
import datetime

from sqlalchemy import BIGINT, NVARCHAR, String, TIMESTAMP
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    type_annotation_map = {
        int: BIGINT,
        datetime.datetime: TIMESTAMP(timezone=True),
        # set up variants for str/String()
        str: String()
        # use NVARCHAR for MSSQL
        .with_variant(NVARCHAR, "mssql")
        # add a default VARCHAR length for MySQL
        .with_variant(VARCHAR(255), "mysql"),
    }

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[datetime.datetime]
    status: Mapped[str]
```

아래는 위의 매핑에 대해 생성된 CREATE TABLE 문입니다. 먼저 Microsoft SQL Server 백엔드에서 `NVARCHAR` 데이터 타입을 보여 줍니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> from sqlalchemy.dialects import mssql, mysql, postgresql
>>> print(CreateTable(SomeClass.__table__).compile(dialect=mssql.dialect()))
CREATE TABLE some_table (
  id BIGINT NOT NULL IDENTITY,
  date TIMESTAMP NOT NULL,
  status NVARCHAR(max) NOT NULL,
  PRIMARY KEY (id)
)
```

MySQL에서는 (MySQL이 요구하는) 명시적인 길이가 있는 VARCHAR 열이 만들어집니다.

```pycon+sql
>>> print(CreateTable(SomeClass.__table__).compile(dialect=mysql.dialect()))
CREATE TABLE some_table (
    id BIGINT NOT NULL AUTO_INCREMENT,
    date TIMESTAMP NOT NULL,
    status VARCHAR(255) NOT NULL,
    PRIMARY KEY (id)
)
```

다음은 PostgreSQL 백엔드이며, `TIMESTAMP WITH TIME ZONE`을 보여 줍니다.

```pycon+sql
>>> print(CreateTable(SomeClass.__table__).compile(dialect=postgresql.dialect()))
CREATE TABLE some_table (
  id BIGSERIAL NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR NOT NULL,
  PRIMARY KEY (id)
)
```

[`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 같은 메서드를 활용하면 간결한 애너테이션 전용 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성을 계속 사용하면서도 여러 백엔드에 필요한 대로 사용자 정의한 타입 맵을 만들 수 있습니다. 이 외에도 Python 타입을 구성하는 방법이 두 단계 더 있으며, 다음 두 섹션에서 설명합니다.

### 타입 맵 안의 유니언 타입

버전 2.0.37에서 변경: 이 섹션에서 설명하는 기능은 일관되게 동작하도록 수정되고 개선되었습니다. 이 변경 이전에도 `type_annotation_map`에서 유니언 타입이 지원되었지만, 유니언 구문 사이에, 그리고 `None`을 처리하는 방식에서 일관되지 않은 동작을 보였습니다. 이 섹션에서 설명하는 기능을 사용하기 전에 SQLAlchemy가 최신 상태인지 확인하세요.

SQLAlchemy는 `type_annotation_map` 안에 유니언 타입을 매핑하는 것을 지원하며, 이를 통해 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")이나 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")처럼 여러 Python 타입을 지원할 수 있는 데이터베이스 타입을 매핑할 수 있습니다:

```python
from typing import Union, Optional
from sqlalchemy import JSON
from sqlalchemy.dialects import postgresql
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.schema import CreateTable

# new style Union using a pipe operator
json_list = list[int] | list[str]

# old style Union using Union explicitly
json_scalar = Union[float, str, bool]

class Base(DeclarativeBase):
    type_annotation_map = {
        json_list: postgresql.JSONB,
        json_scalar: JSON,
    }

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    list_col: Mapped[list[str] | list[int]]

    # uses JSON
    scalar_col: Mapped[json_scalar]

    # uses JSON and is also nullable=True
    scalar_col_nullable: Mapped[json_scalar | None]

    # these forms all use JSON as well due to the json_scalar entry
    scalar_col_newstyle: Mapped[float | str | bool]
    scalar_col_oldstyle: Mapped[Union[float, str, bool]]
    scalar_col_mixedstyle: Mapped[Optional[float | str | bool]]
```

위의 예는 `list[int]`와 `list[str]`의 유니언을 Postgresql [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 데이터 타입에 매핑하고, `float, str, bool`의 유니언을 지정하면 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입과 일치합니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소에 명시된 동등한 유니언은 타입 맵의 해당 항목과 일치합니다.

유니언 타입의 일치 여부는 개별 타입의 이름이 어떻게 지정되었는지와 관계없이 유니언의 내용을 바탕으로 하며, `None` 타입의 사용은 제외합니다. 즉 `json_scalar`는 `str | bool | float | None`과도 일치합니다. 이 유니언의 부분집합이나 상위집합인 유니언과는 일치하지 **않습니다**. 즉 `str | bool`이나 `str | bool | float | int`는 일치하지 않습니다. `None`을 제외한 유니언의 개별 내용이 정확히 일치해야 합니다.

`None` 값은 `type_annotation_map`에서 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")로의 일치 여부에는 영향을 주지 않지만, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 null 허용 여부를 나타내는 표시로서는 의미가 있습니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소에 놓인 유니언에 `None`이 있으면, 더 구체적인 표시가 없는 한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 null을 허용함을 나타냅니다. 이 로직은 [mapped_column()은 Mapped 애너테이션에서 데이터 타입과 null 허용 여부를 도출합니다](#orm-declarative-mapped-column-nullability)에서 설명한 `Optional` 타입을 지정하는 것과 같은 방식으로 동작합니다.

위의 매핑에 대한 CREATE TABLE 문은 아래와 같습니다.

```pycon+sql
>>> print(CreateTable(SomeClass.__table__).compile(dialect=postgresql.dialect()))
CREATE TABLE some_table (
    id SERIAL NOT NULL,
    list_col JSONB NOT NULL,
    scalar_col JSON,
    scalar_col_not_null JSON NOT NULL,
    PRIMARY KEY (id)
)
```

유니언 타입은 동등한 하위 타입 집합이면 일치하는 “느슨한” 일치 방식을 사용하지만, Python 타입 시스템에는 같은 구성을 포함하는 다른 타입과 동등하지 않은 별개의 타입으로 취급되는 “타입 별칭”을 만드는 방법도 있습니다. 이러한 타입과 `type_annotation_map`의 통합은 다음 섹션 [타입 별칭 타입(PEP 695에서 정의)과 NewType 지원](#orm-declarative-type-map-pep695-types)에서 설명합니다.

### 타입 별칭 타입(PEP 695에서 정의)과 NewType 지원

[타입 맵 안의 유니언 타입](#orm-declarative-type-map-union-types)에서 설명한 타입 조회와 달리, Python 타입 시스템에는 `typing.NewType`과 [**PEP 695**](https://peps.python.org/pep-0695/)에서 도입된 `type` 키워드를 사용하여 더 정식으로 조합된 타입을 만드는 두 가지 방법도 있습니다. 이러한 타입은 일반적인 타입 별칭(즉 변수 이름에 타입을 할당하는 것)과 다르게 동작하며, SQLAlchemy는 타입 맵에서 이 타입을 해석할 때 이 차이를 존중합니다.

버전 2.0.44에서 변경: [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 해당 항목이 없는 pep-695 타입의 해석에 대한 지원이 확대되어, 2.0.37에서 도입된 제한의 일부가 되돌려졌습니다. 이 섹션에서 설명하는 기능을 사용하기 전에 SQLAlchemy가 최신 상태인지 확인하세요.

버전 2.0.37에서 변경: 이 섹션에서 `typing.NewType`과 [**PEP 695**](https://peps.python.org/pep-0695/) `type`에 대해 설명하는 동작은, [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 항목이 없으면 이 타입을 암시적으로 해석할 수 없도록 공식화되었으며, 이러한 패턴이 감지되면 사용 중단 경고가 발생했습니다. 2.0.44부터 pep-695 타입은 그것이 해석되는 타입이 타입 맵에 있는 한 암시적으로 해석할 수 있습니다.

typing 모듈에서는 `typing.NewType`을 사용하여 “새 타입”을 만들 수 있습니다:

```python
from typing import NewType

nstr30 = NewType("nstr30", str)
nstr50 = NewType("nstr50", str)
```

`NewType` 구성 요소는 참조하는 타입의 서브클래스를 만드는 것과 비슷한 타입을 만듭니다.

또한 Python 3.12에서 도입된 [**PEP 695**](https://peps.python.org/pep-0695/)는 타입 별칭을 만들기 위한 새로운 `type` 키워드를 제공합니다. 이는 일반 별칭보다 관심사를 더 잘 분리하고, `TypeVar`나 `Generic` 요소를 명시적으로 사용하지 않고도 제네릭을 간결하게 지원합니다. `type` 키워드로 만든 타입은 런타임에 `typing.TypeAliasType`으로 나타납니다:

```python
type SmallInt = int
type BigInt = int
type JsonScalar = str | float | bool | None
```

`NewType`과 pep-695 `type` 구성 요소는 모두 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 안에서 인수로 사용할 수 있으며, 다음 규칙에 따라 Python 타입으로 해석됩니다.

- `TypeAliasType`이나 `NewType` 객체가 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 있으면 직접 해석됩니다:

  ```python
  from typing import NewType
  from sqlalchemy import String, BigInteger

  nstr30 = NewType("nstr30", str)
  type BigInt = int

  class Base(DeclarativeBase):
      type_annotation_map = {nstr30: String(30), BigInt: BigInteger}

  class SomeClass(Base):
      __tablename__ = "some_table"

      # BigInt is in the type_annotation_map.  So this
      # will resolve to sqlalchemy.BigInteger
      id: Mapped[BigInt] = mapped_column(primary_key=True)

      # nstr30 is in the type_annotation_map.  So this
      # will resolve to sqlalchemy.String(30)
      data: Mapped[nstr30]
  ```
- 타입 맵에 있는 다른 타입을 **직접** 참조하는 `TypeAliasType`은 그 타입으로 해석됩니다:

  ```python
  type PlainInt = int

  class Base(DeclarativeBase):
      pass

  class SomeClass(Base):
      __tablename__ = "some_table"

      # PlainInt refers to int, which is one of the default types
      # already in the type_annotation_map.   So this
      # will resolve to sqlalchemy.Integer via the int type
      id: Mapped[PlainInt] = mapped_column(primary_key=True)
  ```
- 타입 맵에 없는 다른 pep-695 `TypeAliasType`을 참조하는 `TypeAliasType`은 재귀적 조회가 필요하므로 해석되지 않습니다(2.0에서는 사용 중단 경고가 발생합니다):

  ```python
  type PlainInt = int
  type AlsoAnInt = PlainInt

  class Base(DeclarativeBase):
      pass

  class SomeClass(Base):
      __tablename__ = "some_table"

      # AlsoAnInt refers to PlainInt, which is not in the type_annotation_map.
      # This will emit a deprecation warning in 2.0, will fail in 2.1
      id: Mapped[AlsoAnInt] = mapped_column(primary_key=True)
  ```
- 타입 맵에 없는 `NewType`은 해석되지 않습니다(2.0에서는 사용 중단 경고가 발생합니다). `NewType`은 확장하는 타입과 다른 의미를 가진 완전히 새로운 타입을 만드는 것과 비슷하므로, 타입 맵에서 명시적으로 일치시켜야 합니다:

  ```python
  from typing import NewType

  nstr30 = NewType("nstr30", str)

  class Base(DeclarativeBase):
      pass

  class SomeClass(Base):
      __tablename__ = "some_table"

      # a NewType is a new kind of type, so this will emit a deprecation
      # warning in 2.0 and fail in 2.1, as nstr30 is not present
      # in the type_annotation_map.
      id: Mapped[nstr30] = mapped_column(primary_key=True)
  ```

위의 모든 예에서 `Optional[]`이나 `| None`과 결합된 타입은, null 허용 여부에 대한 다른 지시어가 없으면 열이 null을 허용함을 나타내는 것으로 간주됩니다.

더 보기

[전체 열 선언을 제네릭 Python 타입에 매핑하기](#orm-declarative-mapped-column-generic-pep593)

### pep-593 `Annotated`로 여러 타입 구성을 Python 타입에 매핑하기

[`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 매개변수를 사용하면 개별 Python 타입을 어떤 종류의 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 구성과도 연관시킬 수 있습니다. 여기에 더하여, 추가 타입 한정자를 바탕으로 단일 Python 타입을 SQL 타입의 여러 변형과 연관시키는 기능도 있습니다. 대표적인 예는 Python `str` 데이터 타입을 길이가 서로 다른 `VARCHAR` SQL 타입에 매핑하는 것입니다. 또 다른 예는 여러 종류의 `decimal.Decimal`을 크기가 서로 다른 `NUMERIC` 열에 매핑하는 것입니다.

Python의 타입 시스템은 Python 타입에 메타데이터를 추가하는 훌륭한 방법을 제공합니다. 바로 Python 타입과 함께 추가 정보를 묶을 수 있는 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 제네릭 타입을 사용하는 것입니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에서 `Annotated` 객체를 해석할 때 동일성을 기준으로 올바르게 해석합니다. 아래 예에서는 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")과 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 두 가지 변형을 선언합니다:

```python
from decimal import Decimal

from typing_extensions import Annotated

from sqlalchemy import Numeric
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

str_30 = Annotated[str, 30]
str_50 = Annotated[str, 50]
num_12_4 = Annotated[Decimal, 12]
num_6_2 = Annotated[Decimal, 6]

class Base(DeclarativeBase):
    registry = registry(
        type_annotation_map={
            str_30: String(30),
            str_50: String(50),
            num_12_4: Numeric(12, 4),
            num_6_2: Numeric(6, 2),
        }
    )
```

`Annotated` 컨테이너에 전달하는 Python 타입, 즉 위의 예에서 `str` 타입과 `Decimal` 타입은 타입 도구를 위해서만 중요합니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소의 관점에서는, 적어도 이 특정 문맥에서는 `Annotated` 객체의 내부를 실제로 들여다보지 않고 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 딕셔너리에서 각 타입 객체를 조회하기만 하면 됩니다. 마찬가지로 기반이 되는 Python 타입 외에 `Annotated`에 전달하는 인수도 중요하지 않으며, `Annotated` 구성 요소가 유효하려면 인수가 적어도 하나 있어야 할 뿐입니다. 그러면 이렇게 보강된 타입을 매핑에서 직접 사용할 수 있으며, 다음 예와 같이 더 구체적인 타입 구성과 일치하게 됩니다:

```python
class SomeClass(Base):
    __tablename__ = "some_table"

    short_name: Mapped[str_30] = mapped_column(primary_key=True)
    long_name: Mapped[str_50]
    num_value: Mapped[num_12_4]
    short_num_value: Mapped[num_6_2]
```

위의 매핑에 대한 CREATE TABLE은 구성한 `VARCHAR`와 `NUMERIC`의 여러 변형을 보여 주며 다음과 같습니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> print(CreateTable(SomeClass.__table__))
CREATE TABLE some_table (
  short_name VARCHAR(30) NOT NULL,
  long_name VARCHAR(50) NOT NULL,
  num_value NUMERIC(12, 4) NOT NULL,
  short_num_value NUMERIC(6, 2) NOT NULL,
  PRIMARY KEY (short_name)
)
```

`Annotated` 타입을 여러 SQL 타입에 다양하게 연결하면 폭넓은 유연성을 얻을 수 있지만, 다음 섹션에서는 선언적 방식과 함께 `Annotated`를 사용하는, 더욱 자유로운 두 번째 방법을 보여 줍니다.

참고

**위에서 정의한 `JsonScalar`의 경우처럼**
  `typing.TypeAliasType`을 유니언에 할당할 수 있지만, 이는 `type ...` 구문 없이 정의한 일반 유니언과 다르게 동작합니다. 다음 매핑에는 `JsonScalar`와 호환되는 유니언이 포함되어 있지만 인식되지 않습니다:

  ```python
  class SomeClass(TABase):
      __tablename__ = "some_table"

      id: Mapped[int] = mapped_column(primary_key=True)
      col_a: Mapped[str | float | bool | None]
      col_b: Mapped[str | float | bool]
  ```

`col_a`나 `col_b`가 사용하는 유니언 타입을 `TABase` 타입 맵에서 찾을 수 없으므로 오류가 발생하며, `JsonScalar`를 직접 참조해야 합니다.

### pep-593 `Annotated`로 전체 열 선언을 Python 타입에 매핑하기

앞 섹션에서는 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 타입 인스턴스를 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 딕셔너리 안의 키로 사용하는 방법을 보여 주었습니다. 이 형식에서 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 `Annotated` 객체 자체의 내부를 실제로 들여다보지 않고 딕셔너리 키로만 사용합니다. 그러나 선언적 방식에는 미리 만들어 둔 전체 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 `Annotated` 객체에서 직접 추출하는 기능도 있습니다. 이 형식을 사용하면 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 딕셔너리를 사용하지 않고도 Python 타입에 연결된 여러 종류의 SQL 데이터 타입을 정의할 수 있을 뿐 아니라, null 허용 여부, 열 기본값, 제약 조건 같은 인수를 몇 개든 재사용할 수 있는 방식으로 설정할 수 있습니다.

ORM 모델 집합에는 보통 모든 매핑된 클래스에 공통적인 어떤 종류의 기본 키 스타일이 있습니다. 기본값이 있는 타임스탬프나 크기와 구성이 미리 정해진 다른 필드 같은 공통 열 구성도 있을 수 있습니다. 이러한 구성을 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 인스턴스로 만들고 `Annotated` 인스턴스에 직접 묶어 두면, 클래스 선언 몇 개에서든 재사용할 수 있습니다. 이런 방식으로 `Annotated` 객체를 제공하면 선언적 방식은 SQLAlchemy에 적용되지 않는 다른 지시어를 건너뛰고 SQLAlchemy ORM 구성 요소만 찾아 객체를 풀어냅니다.

아래 예는 이런 방식으로 사용하는, 미리 구성된 여러 필드 타입을 보여 줍니다. [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 기본 키 열을 나타내는 `intpk`, DDL 수준의 열 기본값으로 `CURRENT_TIMESTAMP`를 사용하는 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 타입을 나타내는 `timestamp`, 길이가 30이고 `NOT NULL`인 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")인 `required_name`을 정의합니다:

```python
import datetime

from typing_extensions import Annotated

from sqlalchemy import func
from sqlalchemy import String
from sqlalchemy.orm import mapped_column

intpk = Annotated[int, mapped_column(primary_key=True)]
timestamp = Annotated[
    datetime.datetime,
    mapped_column(nullable=False, server_default=func.CURRENT_TIMESTAMP()),
]
required_name = Annotated[str, mapped_column(String(30), nullable=False)]
```

그러면 위의 `Annotated` 객체를 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안에서 직접 사용할 수 있으며, 미리 구성된 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소가 추출되어 각 어트리뷰트 전용의 새 인스턴스로 복사됩니다:

```python
class Base(DeclarativeBase):
    pass

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[intpk]
    name: Mapped[required_name]
    created_at: Mapped[timestamp]
```

위의 매핑에 대한 `CREATE TABLE`은 다음과 같습니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> print(CreateTable(SomeClass.__table__))
CREATE TABLE some_table (
  id INTEGER NOT NULL,
  name VARCHAR(30) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
  PRIMARY KEY (id)
)
```

이런 방식으로 `Annotated` 타입을 사용할 때 어트리뷰트별로 타입의 구성을 바꿀 수도 있습니다. 위의 예에서 [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column")을 명시적으로 사용하는 타입의 경우, 어떤 타입에든 `Optional[]` 제네릭 수정자를 적용하여 데이터베이스에서 이루어지는 `NULL` / `NOT NULL` 설정과 독립적으로 Python 수준에서 필드가 선택적인지 여부를 정할 수 있습니다:

```python
from typing_extensions import Annotated

import datetime
from typing import Optional

from sqlalchemy.orm import DeclarativeBase

timestamp = Annotated[
    datetime.datetime,
    mapped_column(nullable=False),
]

class Base(DeclarativeBase):
    pass

class SomeClass(Base):
    # ...

    # pep-484 type will be Optional, but column will be
    # NOT NULL
    created_at: Mapped[Optional[timestamp]]
```

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 명시적으로 전달한 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소와도 조정되며, 명시적으로 전달한 쪽의 인수가 `Annotated` 구성 요소의 인수보다 우선합니다. 아래에서는 정수 기본 키에 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 제약 조건을 추가하고, `created_at` 열에 다른 서버 기본값도 사용합니다:

```python
import datetime

from typing_extensions import Annotated

from sqlalchemy import ForeignKey
from sqlalchemy import func
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.schema import CreateTable

intpk = Annotated[int, mapped_column(primary_key=True)]
timestamp = Annotated[
    datetime.datetime,
    mapped_column(nullable=False, server_default=func.CURRENT_TIMESTAMP()),
]

class Base(DeclarativeBase):
    pass

class Parent(Base):
    __tablename__ = "parent"

    id: Mapped[intpk]

class SomeClass(Base):
    __tablename__ = "some_table"

    # add ForeignKey to mapped_column(Integer, primary_key=True)
    id: Mapped[intpk] = mapped_column(ForeignKey("parent.id"))

    # change server default from CURRENT_TIMESTAMP to UTC_TIMESTAMP
    created_at: Mapped[timestamp] = mapped_column(server_default=func.UTC_TIMESTAMP())
```

CREATE TABLE 문은 `FOREIGN KEY` 제약 조건을 추가하고 `CURRENT_TIMESTAMP` 대신 `UTC_TIMESTAMP`를 사용하는 이러한 어트리뷰트별 설정을 보여 줍니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> print(CreateTable(SomeClass.__table__))
CREATE TABLE some_table (
  id INTEGER NOT NULL,
  created_at DATETIME DEFAULT UTC_TIMESTAMP() NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY(id) REFERENCES parent (id)
)
```

참고

방금 설명한 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 기능, 즉 어트리뷰트로 복사할 “템플릿” [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체를 담은 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 객체로 완전히 구성된 열 인수 집합을 나타내는 기능은 현재 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 같은 다른 ORM 구성 요소에는 구현되어 있지 않습니다. 이 기능은 이론적으로 가능하지만, 현재는 `Annotated`를 사용하여 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등에 대한 추가 인수를 나타내려고 하면 런타임에 `NotImplementedError` 예외가 발생합니다. 향후 릴리스에서 구현될 수도 있습니다.

#### 전체 열 선언을 제네릭 Python 타입에 매핑하기

앞 섹션의 `Annotated` 방식을 사용하여, 특정 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 요소를 여러 Python/SQL 타입에 한 단계로 적용하는 제네릭 버전을 만들 수도 있습니다. 아래는 적용되는 모든 열에 `primary_key=True` 옵션을 적용하는, `Annotated`의 제네릭 형식에 대한 일반 별칭을 보여 줍니다:

```python
from typing import Annotated
from typing import TypeVar

T = TypeVar("T", bound=Any)

PrimaryKey = Annotated[T, mapped_column(primary_key=True)]
```

이제 위의 타입으로 어떤 Python 타입에든 `primary_key=True`를 적용할 수 있습니다:

```python
import uuid

class Base(DeclarativeBase):
    pass

class A(Base):
    __tablename__ = "a"

    # will create an Integer primary key
    id: Mapped[PrimaryKey[int]]

class B(Base):
    __tablename__ = "b"

    # will create a UUID primary key
    id: Mapped[PrimaryKey[uuid.UUID]]
```

더 짧은 방법으로, `TypeVar` 변수를 정의하지 않아도 되는 [**PEP 695**](https://peps.python.org/pep-0695/) `type` 키워드(Python 3.12 이상)를 사용할 수도 있습니다:

```python
type PrimaryKey[T] = Annotated[T, mapped_column(primary_key=True)]
```

버전 2.0.44에 추가: 제네릭 [**PEP 695**](https://peps.python.org/pep-0695/) 타입은 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 요소와 함께 사용하여 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 인수를 자동으로 전달하는 제네릭 타입을 만들 수 있습니다.

### 타입 맵에서 Python `Enum` 또는 pep-586 `Literal` 타입 사용하기

버전 2.0.0b4에 추가: - Added `Enum` support

버전 2.0.1에 추가: - Added `Literal` support

Python 내장 `enum.Enum`에서 파생된 사용자 정의 Python 타입과 `typing.Literal` 클래스는 ORM 선언적 매핑에서 사용할 때 자동으로 SQLAlchemy [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입에 연결됩니다. 아래 예에서는 `Mapped[]` 생성자 안에서 사용자 정의 `enum.Enum`을 사용합니다:

```python
import enum

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class Status(enum.Enum):
    PENDING = "pending"
    RECEIVED = "received"
    COMPLETED = "completed"

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    status: Mapped[Status]
```

위의 예에서 매핑된 어트리뷰트 `SomeClass.status`는 데이터 타입이 `Enum(Status)`인 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 연결됩니다. 예를 들어 PostgreSQL 데이터베이스의 CREATE TABLE 출력에서 이를 볼 수 있습니다.

```sql
CREATE TYPE status AS ENUM ('PENDING', 'RECEIVED', 'COMPLETED')

CREATE TABLE some_table (
  id SERIAL NOT NULL,
  status status NOT NULL,
  PRIMARY KEY (id)
)
```

비슷한 방식으로, 모두 문자열로 이루어진 `typing.Literal`을 대신 사용할 수 있습니다:

```python
from typing import Literal

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

Status = Literal["pending", "received", "completed"]

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    status: Mapped[Status]
```

[`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에서 사용하는 항목은 기반 `enum.Enum` Python 타입과 `typing.Literal` 타입을 SQLAlchemy [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") SQL 타입에 연결하며, 이때 임의의 열거 타입에 맞게 스스로를 자동으로 구성해야 함을 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입에 나타내는 특수한 형식을 사용합니다. 기본적으로 암시적인 이 구성을 명시적으로 나타내면 다음과 같습니다:

```python
import enum
import typing

import sqlalchemy
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    type_annotation_map = {
        enum.Enum: sqlalchemy.Enum(enum.Enum),
        typing.Literal: sqlalchemy.Enum(enum.Enum),
    }
```

선언적 방식 안의 해석 로직은 `enum.Enum`의 서브클래스와 `typing.Literal`의 인스턴스를 해석하여 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 딕셔너리의 `enum.Enum` 또는 `typing.Literal` 항목과 일치시킬 수 있습니다. 그러면 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") SQL 타입은 기본 문자열 길이를 포함한 적절한 설정으로 구성된 자신의 버전을 만드는 방법을 압니다. 문자열 값만으로 이루어지지 않은 `typing.Literal`을 전달하면 설명이 담긴 오류가 발생합니다.

`typing.TypeAliasType`을 문자열로 이루어진 `typing.Literal`에 할당하여 열거형을 만드는 데도 사용할 수 있습니다:

```python
from typing import Literal

type Status = Literal["on", "off", "unknown"]
```

이는 `typing.TypeAliasType`이므로 고유한 타입 객체를 나타냅니다. 따라서 성공적으로 조회되려면 다음과 같이 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입과 짝지어 `type_annotation_map`에 넣어야 합니다:

```python
import enum
import sqlalchemy

class Base(DeclarativeBase):
    type_annotation_map = {Status: sqlalchemy.Enum(enum.Enum)}
```

SQLAlchemy는 구조적으로 동등한 서로 다른 `typing.TypeAliasType` 객체를 개별적으로 매핑하는 것을 지원하므로, 모호성을 피하려면 이러한 객체가 `type_annotation_map`에 있어야 합니다.

#### 네이티브 열거형과 이름 지정

[`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.sql.sqltypes.Enum") 매개변수는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum") 데이터 타입이 이른바 “네이티브” 열거형을 만들지, “비네이티브” 열거형을 만들지를 가리킵니다. 네이티브 열거형은 MySQL/MariaDB에서는 `ENUM` 데이터 타입이고 PostgreSQL에서는 `CREATE TYPE`으로 만든 새 `TYPE` 객체입니다. 비네이티브 열거형은 데이터 타입을 만드는 데 `VARCHAR`를 사용한다는 뜻입니다. MySQL/MariaDB나 PostgreSQL 이외의 백엔드에서는 모든 경우에 `VARCHAR`를 사용합니다(서드파티 방언은 자체 동작을 가질 수 있습니다).

PostgreSQL의 `CREATE TYPE`은 만들 타입의 명시적인 이름을 요구하므로, 매핑 안에서 명시적인 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum") 데이터 타입을 지정하지 않고 암시적으로 생성된 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")을 다룰 때는 특수한 대체 로직이 있습니다.

1. [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")이 `enum.Enum` 객체에 연결되어 있으면 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.sql.sqltypes.Enum") 매개변수의 기본값은 `True`이고, 열거형의 이름은 `enum.Enum` 데이터 타입의 이름에서 가져옵니다. PostgreSQL 백엔드는 이 이름으로 `CREATE TYPE`을 사용한다고 가정합니다.
2. [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")이 `typing.Literal` 객체에 연결되어 있으면 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.sql.sqltypes.Enum") 매개변수의 기본값은 `False`입니다. 이름은 생성되지 않으며 `VARCHAR`를 사용한다고 가정합니다.

PostgreSQL `CREATE TYPE` 타입과 함께 `typing.Literal`을 사용하려면 명시적인 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")을 사용해야 합니다. 타입 맵 안에서 사용할 수도 있고:

```python
import enum
import typing

import sqlalchemy
from sqlalchemy.orm import DeclarativeBase

Status = Literal["pending", "received", "completed"]

class Base(DeclarativeBase):
    type_annotation_map = {
        Status: sqlalchemy.Enum("pending", "received", "completed", name="status_enum"),
    }
```

또는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 안에서 사용할 수도 있습니다:

```python
import enum
import typing

import sqlalchemy
from sqlalchemy.orm import DeclarativeBase

Status = Literal["pending", "received", "completed"]

class Base(DeclarativeBase):
    pass

class SomeClass(Base):
    __tablename__ = "some_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    status: Mapped[Status] = mapped_column(
        sqlalchemy.Enum("pending", "received", "completed", name="status_enum")
    )
```

#### 기본 Enum의 구성 변경하기

암시적으로 생성되는 `Enum` 데이터 타입의 고정된 구성을 수정하려면, 추가 인수를 나타내는 새 항목을 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 지정합니다. 예를 들어 무조건 “비네이티브 열거형”을 사용하려면 모든 타입에 대해 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum") 매개변수를 False로 설정할 수 있습니다:

```python
import enum
import typing
import sqlalchemy
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    type_annotation_map = {
        enum.Enum: sqlalchemy.Enum(enum.Enum, native_enum=False),
        typing.Literal: sqlalchemy.Enum(enum.Enum, native_enum=False),
    }
```

버전 2.0.1에서 변경: [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")을 설정할 때 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입 안에서 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum") 같은 매개변수를 재정의하는 기능을 구현했습니다. 이전에는 이 기능이 동작하지 않았습니다.

예제 `Status` 데이터 타입을 사용할 때 문자열 길이를 50으로 설정하는 것처럼, 특정 `enum.Enum` 하위 타입에 특정 구성을 사용하려면 다음과 같이 합니다:

```python
import enum
import sqlalchemy
from sqlalchemy.orm import DeclarativeBase

class Status(enum.Enum):
    PENDING = "pending"
    RECEIVED = "received"
    COMPLETED = "completed"

class Base(DeclarativeBase):
    type_annotation_map = {
        Status: sqlalchemy.Enum(Status, length=50, native_enum=False)
    }
```

기본적으로 자동으로 생성된 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")은 `Base`가 사용하는 `MetaData` 인스턴스와 연관되지 않습니다. 따라서 메타데이터가 스키마를 정의하더라도 열거형에 자동으로 연관되지 않습니다. 열거형을 그것이 속한 메타데이터나 테이블의 스키마와 자동으로 연관시키려면 [`Enum.inherit_schema`](../core/type_basics.md#sqlalchemy.types.Enum.params.inherit_schema "sqlalchemy.types.Enum")를 설정할 수 있습니다:

```python
from enum import Enum
import sqlalchemy as sa
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    metadata = sa.MetaData(schema="my_schema")
    type_annotation_map = {Enum: sa.Enum(Enum, inherit_schema=True)}
```

#### 특정 `enum.Enum` 또는 `typing.Literal`을 다른 데이터 타입에 연결하기

위의 예제는 `enum.Enum` 또는 `typing.Literal` 타입 객체에 있는 인수 / 어트리뷰트에 맞게 자동으로 스스로를 구성하는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")을 사용합니다. 특정 종류의 `enum.Enum`이나 `typing.Literal`을 다른 타입에 연결해야 하는 경우, 이러한 특정 타입도 타입 맵에 넣을 수 있습니다. 아래 예에서는 문자열이 아닌 타입을 포함하는 `Literal[]` 항목을 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입에 연결합니다:

```python
from typing import Literal

from sqlalchemy import JSON
from sqlalchemy.orm import DeclarativeBase

my_literal = Literal[0, 1, True, False, "true", "false"]

class Base(DeclarativeBase):
    type_annotation_map = {my_literal: JSON}
```

위의 구성에서 `my_literal` 데이터 타입은 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 인스턴스로 해석됩니다. 다른 `Literal` 변형은 계속 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입으로 해석됩니다.

### 이벤트를 사용해 프로그래밍 방식으로 타입 해석하기

버전 2.1에 추가.

[`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")은 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 타입을 Python 타입에 할당하는 방식을 사용자 정의하는 일반적인 방법입니다. 그러나 전체 타입 부류의 자동화나 다른 사용자 정의 규칙을 위해, [`RegistryEvents.resolve_type_annotation()`](events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 훅을 사용하여 타입 맵 해석을 보강하거나 대체할 수 있습니다.

이 이벤트 훅을 사용하면 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")으로 가능한 정적 매핑을 넘어서는 동적 타입 해석이 가능합니다. 제네릭 타입이나 복잡한 타입 계층을 다루거나, Python 타입 애너테이션을 바탕으로 SQL 타입을 결정하는 사용자 정의 로직을 구현해야 할 때 특히 유용합니다.

#### [`RegistryEvents.resolve_type_annotation()`](events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation")을 사용한 기본 타입 해석

기본 타입 해석은 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")나 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스에 이벤트를 등록하여 설정할 수 있습니다. 이 이벤트는 타입 애너테이션을 검사할 수 있게 하고 사용자 정의 해석 로직을 위한 훅을 제공하는 단일 매개변수를 받습니다.

다음 예는 훅을 사용하여 사용자 정의 타입 별칭을 적절한 SQL 타입으로 해석하는 방법을 보여 줍니다:

```python
from __future__ import annotations

from typing import Annotated
from typing import Any
from typing import get_args

from sqlalchemy import create_engine
from sqlalchemy import event
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import TypeResolve
from sqlalchemy.types import TypeEngine

# Define some custom type aliases
type UserId = int
type Username = str
LongText = Annotated[str, "long"]

class Base(DeclarativeBase):
    pass

@event.listens_for(Base.registry, "resolve_type_annotation")
def resolve_custom_types(resolve_type: TypeResolve) -> TypeEngine[Any] | None:
    # Handle our custom type aliases
    if resolve_type.raw_pep_695_type is UserId:
        return Integer()
    elif resolve_type.raw_pep_695_type is Username:
        return String(50)
    elif resolve_type.raw_pep_593_type:
        inner_type, *metadata = get_args(resolve_type.raw_pep_593_type)
        if inner_type is str and "long" in metadata:
            return String(1000)

    # Fall back to default resolution
    return None

class User(Base):
    __tablename__ = "user"

    id: Mapped[UserId] = mapped_column(primary_key=True)
    name: Mapped[Username]
    description: Mapped[LongText]

e = create_engine("sqlite://", echo=True)
Base.metadata.create_all(e)
```

이 예에서 이벤트 핸들러는 특정 타입 별칭을 확인하고 적절한 SQL 타입을 반환합니다. 핸들러가 `None`을 반환하면 기본 타입 해석 로직이 사용됩니다.

#### pep-695 타입과 NewType 타입의 프로그래밍 방식 해석

[타입 별칭 타입(PEP 695에서 정의)과 NewType 지원](#orm-declarative-type-map-pep695-types)에서 자세히 설명했듯이, SQLAlchemy는 이제 간단한 [**PEP 695**](https://peps.python.org/pep-0695/) `type` 별칭을 자동으로 해석하지만, `typing.NewType`으로 만든 타입은 [`registry.type_annotation_map`](mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 명시적으로 있지 않으면 자동으로 해석하지 않습니다.

[`RegistryEvents.resolve_type_annotation()`](events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 이벤트는 이러한 타입을 프로그래밍 방식으로 처리하는 방법을 제공합니다. 타입 애너테이션 맵에 일일이 나열하기 번거로운 `NewType` 인스턴스가 많을 때 특히 유용합니다:

```python
from __future__ import annotations

from typing import Annotated
from typing import Any
from typing import NewType

from sqlalchemy import event
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import TypeResolve
from sqlalchemy.types import TypeEngine

# Multiple NewType instances
IntPK = NewType("IntPK", int)
UserId = NewType("UserId", int)
ProductId = NewType("ProductId", int)
CategoryName = NewType("CategoryName", str)

# PEP 695 type alias that recursively refers to a NewType
type OrderId = Annotated[IntPK, mapped_column(primary_key=True)]

class Base(DeclarativeBase):
    pass

@event.listens_for(Base.registry, "resolve_type_annotation")
def resolve_newtype_and_pep695(resolve_type: TypeResolve) -> TypeEngine[Any] | None:

    # Handle NewType instances by checking their supertype
    if hasattr(resolve_type.resolved_type, "__supertype__"):
        supertype = resolve_type.resolved_type.__supertype__
        if supertype is int:
            # return default resolution for int
            return resolve_type.resolve(int)
        elif supertype is str:
            return String(100)

    # detect nested pep-695 IntPK type
    if (
        resolve_type.resolved_type is IntPK
        or resolve_type.pep_593_resolved_argument is IntPK
    ):
        return resolve_type.resolve(int)

    return None

class Order(Base):
    __tablename__ = "order"

    id: Mapped[OrderId]
    user_id: Mapped[UserId]
    product_id: Mapped[ProductId]
    category_name: Mapped[CategoryName]
```

이 방식을 사용하면 타입 애너테이션 맵에 각 타입을 열거하지 않고도 전체 타입 범주를 프로그래밍 방식으로 처리할 수 있습니다.

더 보기

[`RegistryEvents.resolve_type_annotation()`](events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation")

## 명령형 테이블을 사용하는 선언적 방식(하이브리드 선언적 방식)

선언적 매핑에는 이미 존재하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나, 따로 구성한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 다른 임의의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 구성 요소(예: [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")이나 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery"))를 제공할 수도 있습니다.

이를 “하이브리드 선언적” 매핑이라고 합니다. 매퍼 구성과 관련된 모든 것에 대해서는 선언적 스타일로 클래스를 매핑하지만, 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 따로 만들어 선언적 과정에 직접 전달하기 때문입니다:

```python
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

# construct a Table directly.  The Base.metadata collection is
# usually a good choice for MetaData but any MetaData
# collection may be used.

user_table = Table(
    "user",
    Base.metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String),
    Column("fullname", String),
    Column("nickname", String),
)

# construct the User class using this table.
class User(Base):
    __table__ = user_table
```

위에서는 [MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-describing)에서 설명한 방법으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 구성합니다. 그런 다음 선언적으로 매핑되는 클래스에 직접 적용할 수 있습니다. 이 형식에서는 `__tablename__` 및 `__table_args__` 선언적 클래스 어트리뷰트를 사용하지 않습니다. 위의 구성은 인라인 정의로 작성하면 더 읽기 쉬운 경우가 많습니다:

```python
class User(Base):
    __table__ = Table(
        "user",
        Base.metadata,
        Column("id", Integer, primary_key=True),
        Column("name", String),
        Column("fullname", String),
        Column("nickname", String),
    )
```

위의 스타일에서 자연스럽게 따라오는 효과는 `__table__` 어트리뷰트 자체가 클래스 정의 블록 안에서 정의된다는 것입니다. 따라서 이후의 어트리뷰트에서 바로 참조할 수 있습니다. 아래 예는 다형성 매퍼 구성에서 `type` 열을 참조하는 것을 보여 줍니다:

```python
class Person(Base):
    __table__ = Table(
        "person",
        Base.metadata,
        Column("id", Integer, primary_key=True),
        Column("name", String(50)),
        Column("type", String(50)),
    )

    __mapper_args__ = {
        "polymorphic_on": __table__.c.type,
        "polymorphic_identity": "person",
    }
```

“명령형 테이블” 형식은 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")이나 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체처럼 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 아닌 구성 요소를 매핑할 때도 사용합니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy import func, select

subq = (
    select(
        func.count(orders.c.id).label("order_count"),
        func.max(orders.c.price).label("highest_order"),
        orders.c.customer_id,
    )
    .group_by(orders.c.customer_id)
    .subquery()
)

customer_select = (
    select(customers, subq)
    .join_from(customers, subq, customers.c.id == subq.c.customer_id)
    .subquery()
)

class Customer(Base):
    __table__ = customer_select
```

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 아닌 구성 요소에 매핑하는 것에 관한 배경 설명은 [여러 테이블에 클래스 매핑하기](nonstandard_mappings.md#orm-mapping-joins) 섹션과 [임의의 서브쿼리에 클래스 매핑하기](nonstandard_mappings.md#orm-mapping-arbitrary-subqueries) 섹션을 참고하세요.

“명령형 테이블” 형식은 클래스 자체가 Python 데이터클래스 같은 다른 형식의 어트리뷰트 선언을 사용할 때 특히 유용합니다. 자세한 내용은 [기존 데이터클래스에 ORM 매핑 적용하기 (레거시 데이터클래스 사용법)](dataclasses.md#orm-declarative-dataclasses) 섹션을 참고하세요.

더 보기

[MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-describing)

[기존 데이터클래스에 ORM 매핑 적용하기 (레거시 데이터클래스 사용법)](dataclasses.md#orm-declarative-dataclasses)

### 테이블 열 매핑에 다른 어트리뷰트 이름 사용하기

[선언적으로 매핑된 열의 이름을 명시적으로 지정하기](#orm-declarative-table-column-naming) 섹션에서는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하여, 매핑되는 어트리뷰트 이름과 별도로 생성된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 특정 이름을 제공하는 방법을 보여 주었습니다.

명령형 테이블 구성을 사용할 때는 이미 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 있습니다. 이를 다른 이름으로 매핑하려면 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 원하는 어트리뷰트에 직접 할당하면 됩니다:

```python
user_table = Table(
    "user",
    Base.metadata,
    Column("user_id", Integer, primary_key=True),
    Column("user_name", String),
)

class User(Base):
    __table__ = user_table

    id = user_table.c.user_id
    name = user_table.c.user_name
```

위의 `User` 매핑은 [선언적으로 매핑된 열의 이름을 명시적으로 지정하기](#orm-declarative-table-column-naming)에서 보여 준 것과 같은 방식으로 `User.id` 및 `User.name` 어트리뷰트를 통해 `"user_id"` 열과 `"user_name"` 열을 참조합니다.

위의 매핑에서 주의할 점은 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 도구를 사용할 때 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로의 직접 인라인 연결은 타입이 올바르게 지정되지 않는다는 것입니다. 이를 해결하는 방법은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 함수 안에 적용하는 것입니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 이미 내부 용도로 이 프로퍼티 객체를 자동으로 생성하지만, 클래스 선언에서 이를 지정하면 타입 도구가 어트리뷰트를 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션과 일치시킬 수 있습니다:

```python
from sqlalchemy.orm import column_property
from sqlalchemy.orm import Mapped

class User(Base):
    __table__ = user_table

    id: Mapped[int] = column_property(user_table.c.user_id)
    name: Mapped[str] = column_property(user_table.c.user_name)
```

더 보기

[선언적으로 매핑된 열의 이름을 명시적으로 지정하기](#orm-declarative-table-column-naming) - 선언적 테이블에 적용됩니다.

### 명령형 테이블 열에 로드, 영속화, 매핑 옵션 적용하기

[선언적으로 매핑된 열에 로드 및 영속화 옵션 설정하기](#orm-declarative-column-options) 섹션에서는 선언적 테이블 구성에서 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용할 때 로드 및 영속화 옵션을 설정하는 방법을 살펴보았습니다. 명령형 테이블 구성을 사용할 때는 매핑되는 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 이미 있습니다. 이러한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 ORM 매핑에 특화된 추가 매개변수와 함께 매핑하려면, [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 구성 요소를 사용하여 추가 매개변수를 열과 연관시킬 수 있습니다. 옵션은 다음과 같습니다.

- **지연 열 로딩** - [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 함수는 [`column_property.deferred`](mapping_api.md#sqlalchemy.orm.column_property.params.deferred "sqlalchemy.orm.column_property") 매개변수를 `True`로 설정하여 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 호출하는 단축형입니다. 이 구성 요소는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 기본적으로 [지연 열 로딩](queryguide/columns.md#orm-queryguide-column-deferral)을 사용하도록 설정합니다. 아래 예에서 `User.bio` 열은 기본적으로 로드되지 않고 접근할 때만 로드됩니다:

  ```python
  from sqlalchemy.orm import deferred

  user_table = Table(
      "user",
      Base.metadata,
      Column("id", Integer, primary_key=True),
      Column("name", String),
      Column("bio", Text),
  )

  class User(Base):
      __table__ = user_table

      bio = deferred(user_table.c.bio)
  ```

> 더 보기
>
> [열 지연으로 로드할 열 제한하기](queryguide/columns.md#orm-queryguide-column-deferral) - 지연 열 로딩에 관한 전체 설명

- **활성 이력(active history)** - [`column_property.active_history`](mapping_api.md#sqlalchemy.orm.column_property.params.active_history "sqlalchemy.orm.column_property")는 어트리뷰트의 값이 변경될 때 이전 값이 로드되어, 어트리뷰트의 이력을 검사할 때 [`AttributeState.history`](internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history") 컬렉션에 포함되도록 합니다. 이로 인해 SQL 문이 추가로 실행될 수 있습니다:

  ```python
  from sqlalchemy.orm import column_property

  user_table = Table(
      "user",
      Base.metadata,
      Column("id", Integer, primary_key=True),
      Column("important_identifier", String),
  )

  class User(Base):
      __table__ = user_table

      important_identifier = column_property(
          user_table.c.important_identifier, active_history=True
      )
  ```

더 보기

[`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 구성 요소는 조인이나 select 같은 대체 FROM 절에 클래스를 매핑하는 경우에도 중요합니다. 이러한 경우에 관한 배경 설명은 다음에 더 있습니다.

- [여러 테이블에 클래스 매핑하기](nonstandard_mappings.md#maptojoin)
- [매핑된 어트리뷰트로서의 SQL 표현식](mapped_sql_expr.md#mapper-sql-expressions)

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하는 선언적 테이블 구성에서는 대부분의 옵션을 직접 사용할 수 있습니다. 예제는 [선언적으로 매핑된 열에 로드 및 영속화 옵션 설정하기](#orm-declarative-column-options) 섹션을 참고하세요.

## 리플렉션된 테이블을 사용해 선언적으로 매핑하기

[데이터베이스 객체 리플렉션](../core/reflection.md#metadata-reflection)에서 설명한 리플렉션 과정을 사용하여, 데이터베이스에서 조사한 일련의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해 매핑된 클래스를 만드는 몇 가지 패턴이 있습니다.

데이터베이스에서 리플렉션한 테이블에 클래스를 매핑하는 간단한 방법은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 [`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table") 매개변수를 전달하면서 선언적 하이브리드 매핑을 사용하는 것입니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import Table
from sqlalchemy.orm import DeclarativeBase

engine = create_engine("postgresql+psycopg2://user:pass@hostname/my_existing_database")

class Base(DeclarativeBase):
    pass

class MyClass(Base):
    __table__ = Table(
        "mytable",
        Base.metadata,
        autoload_with=engine,
    )
```

많은 테이블로 확장할 수 있는 위 패턴의 변형은 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드로 전체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 집합을 한 번에 리플렉션한 다음 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 참조하는 것입니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import Table
from sqlalchemy.orm import DeclarativeBase

engine = create_engine("postgresql+psycopg2://user:pass@hostname/my_existing_database")

class Base(DeclarativeBase):
    pass

Base.metadata.reflect(engine)

class MyClass(Base):
    __table__ = Base.metadata.tables["mytable"]
```

`__table__`을 사용하는 방식에서 주의할 점은 테이블이 리플렉션될 때까지 매핑된 클래스를 선언할 수 없다는 것입니다. 따라서 애플리케이션 클래스가 선언되는 동안 데이터베이스 연결 소스가 있어야 합니다. 클래스는 보통 애플리케이션의 모듈이 임포트될 때 선언되지만, 데이터베이스 연결은 애플리케이션이 코드를 실행하기 시작하여 구성 정보를 읽고 엔진을 만들 수 있을 때까지 사용할 수 없습니다. 현재 이를 우회하는 두 가지 방법이 있으며, 다음 두 섹션에서 설명합니다.

### DeferredReflection 사용하기

매핑된 클래스를 먼저 선언하고 테이블 메타데이터의 리플렉션은 나중에 수행하는 사용 사례를 위해, [`DeferredReflection`](extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 믹스인이라는 간단한 확장을 사용할 수 있습니다. 이 확장은 특수한 클래스 수준 메서드 [`DeferredReflection.prepare()`](extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection.prepare "sqlalchemy.ext.declarative.DeferredReflection.prepare")가 호출될 때까지 선언적 매핑 과정을 지연시킵니다. 이 메서드는 대상 데이터베이스에 대해 리플렉션 과정을 수행하고, 그 결과를 선언적 테이블 매핑 과정, 즉 `__tablename__` 어트리뷰트를 사용하는 클래스와 통합합니다:

```python
from sqlalchemy.ext.declarative import DeferredReflection
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class Reflected(DeferredReflection):
    __abstract__ = True

class Foo(Reflected, Base):
    __tablename__ = "foo"
    bars = relationship("Bar")

class Bar(Reflected, Base):
    __tablename__ = "bar"

    foo_id = mapped_column(Integer, ForeignKey("foo.id"))
```

위에서는 `Reflected.prepare` 메서드가 호출될 때 매핑되어야 하는 선언적 계층의 클래스를 위한 기반 역할을 할 믹스인 클래스 `Reflected`를 만듭니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 전달하여 이를 호출할 때까지 위의 매핑은 완료되지 않습니다:

```python
engine = create_engine("postgresql+psycopg2://user:pass@hostname/my_existing_database")
Reflected.prepare(engine)
```

`Reflected` 클래스의 목적은 클래스를 리플렉션으로 매핑할 범위를 정의하는 것입니다. 이 플러그인은 `.prepare()`가 호출된 대상의 서브클래스 트리를 검색하고, 선언된 클래스가 이름을 지정한 모든 테이블을 리플렉션합니다. 매핑에 속하지 않고 외래 키 제약 조건으로 대상 테이블과 관련되지도 않은 대상 데이터베이스의 테이블은 리플렉션되지 않습니다.

### Automap 사용하기

테이블 리플렉션을 사용하여 기존 데이터베이스에 매핑하는 더 자동화된 해결책은 [Automap](extensions/automap.md#automap-toplevel) 확장을 사용하는 것입니다. 이 확장은 관찰된 외래 키 제약 조건을 바탕으로 한 클래스 간의 관계를 포함하여, 데이터베이스 스키마에서 매핑된 클래스 전체를 생성합니다. automap에는 클래스 이름 지정 및 관계 이름 지정 방식을 사용자 정의하는 훅과 같은 훅이 있지만, 이 확장은 설정이 필요 없는 신속한 작업 방식을 지향합니다. 애플리케이션이 테이블 리플렉션을 활용하면서 완전히 명시적인 모델을 원한다면, 덜 자동화된 방식의 [DeferredReflection](#orm-declarative-reflected-deferred-reflection) 클래스가 더 나을 수 있습니다.

더 보기

[Automap](extensions/automap.md#automap-toplevel)

### 리플렉션된 테이블의 열 이름 지정 방식 자동화하기

앞의 리플렉션 기법 중 어떤 것을 사용하든, 열이 매핑되는 이름 지정 방식을 변경할 수 있습니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에는 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.params.key "sqlalchemy.schema.Column") 매개변수가 있습니다. 이는 열의 SQL 이름과 관계없이 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션에 이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 어떤 이름으로 존재할지를 결정하는 문자열 이름입니다. 이 키는 [테이블 열 매핑에 다른 어트리뷰트 이름 사용하기](#orm-imperative-table-column-naming)에서 보여 준 것과 같은 다른 수단으로 제공되지 않으면, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 매핑할 어트리뷰트 이름으로도 사용합니다.

테이블 리플렉션으로 작업할 때, [`DDLEvents.column_reflect()`](../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트를 사용하면 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 사용될 매개변수를 받는 시점에 가로채어 필요한 변경을 적용할 수 있습니다. `.key` 어트리뷰트뿐 아니라 데이터 타입 같은 것도 변경할 수 있습니다.

이 이벤트 훅은 아래와 같이 사용 중인 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 연관시키는 것이 가장 쉽습니다:

```python
from sqlalchemy import event
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

@event.listens_for(Base.metadata, "column_reflect")
def column_reflect(inspector, table, column_info):
    # set column.key = "attr_<lower_case_name>"
    column_info["key"] = "attr_%s" % column_info["name"].lower()
```

위의 이벤트를 사용하면 아래와 같은 매핑에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 리플렉션이 새 “.key” 요소를 추가하는 이벤트에 가로채입니다:

```python
class MyClass(Base):
    __table__ = Table("some_table", Base.metadata, autoload_with=some_engine)
```

이 방식은 [`DeferredReflection`](extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 기반 클래스와 [Automap](extensions/automap.md#automap-toplevel) 확장에서도 모두 동작합니다. automap에 관한 구체적인 배경 설명은 [열 정의 가로채기](extensions/automap.md#automap-intercepting-columns) 섹션을 참고하세요.

더 보기

[리플렉션된 테이블을 사용해 선언적으로 매핑하기](#orm-declarative-reflected)

[`DDLEvents.column_reflect()`](../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect")

[열 정의 가로채기](extensions/automap.md#automap-intercepting-columns) - [Automap](extensions/automap.md#automap-toplevel) 문서

### 명시적인 기본 키 열 집합에 매핑하기

[`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성 요소가 테이블을 성공적으로 매핑하려면 항상 해당 selectable의 “기본 키”로 식별되는 열이 적어도 하나 필요합니다. ORM 객체가 로드되거나 영속화될 때 적절한 [아이덴티티 키](../glossary.md#term-identity-key)로 [아이덴티티 맵](../glossary.md#term-identity-map)에 넣을 수 있어야 하기 때문입니다.

매핑할 리플렉션된 테이블에 기본 키 제약 조건이 없는 경우나, 기본 키 열이 없을 수 있는 [임의의 selectable에 매핑](nonstandard_mappings.md#orm-mapping-arbitrary-subqueries)하는 일반적인 경우를 위해, ORM 매핑의 관점에서 어떤 열 집합이든 테이블의 “기본 키”로 구성할 수 있도록 [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수가 제공됩니다.

선언된 기본 키가 없는(리플렉션 상황에서 생길 수 있습니다) 기존 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 명령형 테이블 매핑의 예가 있을 때, 다음 예와 같이 이러한 테이블을 매핑할 수 있습니다:

```python
from sqlalchemy import Column
from sqlalchemy import MetaData
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy import UniqueConstraint
from sqlalchemy.orm import DeclarativeBase

metadata = MetaData()
group_users = Table(
    "group_users",
    metadata,
    Column("user_id", String(40), nullable=False),
    Column("group_id", String(40), nullable=False),
    UniqueConstraint("user_id", "group_id"),
)

class Base(DeclarativeBase):
    pass

class GroupUsers(Base):
    __table__ = group_users
    __mapper_args__ = {"primary_key": [group_users.c.user_id, group_users.c.group_id]}
```

위에서 `group_users` 테이블은 문자열 열 `user_id`와 `group_id`가 있는 일종의 연관 테이블이지만 기본 키가 설정되어 있지 않습니다. 대신 두 열이 고유 키를 나타냄을 설정하는 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")만 있습니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 기본 키를 찾기 위해 고유 제약 조건을 자동으로 검사하지 않습니다. 대신 [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수에 `[group_users.c.user_id, group_users.c.group_id]` 컬렉션을 전달하여, `GroupUsers` 클래스의 인스턴스에 대한 아이덴티티 키를 구성하는 데 이 두 열을 사용해야 함을 나타냅니다.

### 테이블 열의 부분집합 매핑하기

테이블 리플렉션은 때때로 필요하지 않아 무시해도 되는 열이 많은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 제공할 수 있습니다. 애플리케이션에서 참조할 필요가 없는 열이 많은 이런 테이블의 경우, [`Mapper.include_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper") 또는 [`Mapper.exclude_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper") 매개변수로 매핑할 열의 부분집합을 나타낼 수 있으며, ORM은 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 다른 열을 전혀 고려하지 않습니다. 예:

```python
class User(Base):
    __table__ = user_table
    __mapper_args__ = {"include_properties": ["user_id", "user_name"]}
```

위의 예에서 `User` 클래스는 `user_table` 테이블에 매핑되며 `user_id` 열과 `user_name` 열만 포함합니다. 나머지는 참조되지 않습니다.

마찬가지로 다음은:

```python
class Address(Base):
    __table__ = address_table
    __mapper_args__ = {"exclude_properties": ["street", "city", "state", "zip"]}
```

`Address` 클래스를 `address_table` 테이블에 매핑하며, `street`, `city`, `state`, `zip`을 제외한 모든 열을 포함합니다.

두 예에서 보듯이 열은 문자열 이름으로 참조하거나 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 가리켜 참조할 수 있습니다. 객체를 직접 참조하면 명시적으로 표현할 수 있을 뿐 아니라, 이름이 중복될 수 있는 여러 테이블 구성 요소에 매핑할 때 모호성을 해소하는 데도 유용합니다:

```python
class User(Base):
    __table__ = user_table
    __mapper_args__ = {
        "include_properties": [user_table.c.user_id, user_table.c.user_name]
    }
```

열이 매핑에 포함되지 않으면, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")나 레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 실행할 때 내보내는 SELECT 문에서 이 열이 참조되지 않으며, 매핑된 클래스에 이 열을 나타내는 매핑된 어트리뷰트도 없습니다. 그 이름의 어트리뷰트에 할당해도 일반적인 Python 어트리뷰트 할당 이상의 효과는 없습니다.

그러나 ORM 매핑에서 제외되더라도, **스키마 수준의 열 기본값**이 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에서는 그 기본값이 **계속 적용된다**는 점이 중요합니다.

“스키마 수준의 열 기본값”은 [열 INSERT/UPDATE 기본값](../core/defaults.md#metadata-defaults)에 설명된 기본값을 말하며, [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column"), [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column"), [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column"), [`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column") 매개변수로 구성한 것을 포함합니다. 이러한 구성 요소는 계속 정상적인 효과를 냅니다. [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")의 경우 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 기반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 여전히 있으므로 ORM이 INSERT나 UPDATE를 내보낼 때 기본값 함수가 실행될 수 있습니다. [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")와 [`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column")의 경우 관계형 데이터베이스 자체가 서버 측 동작으로 이러한 기본값을 적용합니다.

팁

[`Mapper.include_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper") 및 [`Mapper.exclude_properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper") 매개변수는 `__table__`, `__table_args__`, 리플렉션 등으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에만 있는 열을 위한 것입니다. 테이블에 속하지만 매핑되지 않는 열을 선언적 클래스에 선언하려면 [테이블에 속하지만 매핑되지 않는 열](#orm-declarative-unmapped-column)에서 설명하는 [`unmapped_column()`](mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column")을 사용하세요.
