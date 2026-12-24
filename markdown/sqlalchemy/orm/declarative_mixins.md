<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/declarative_mixins.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 믹스인으로 매핑된 계층 구성하기

[선언적](mapping_styles.md#orm-declarative-mapping) 스타일로 클래스를 매핑할 때 흔히 필요한 것은 특정 열, 테이블 또는 매퍼 옵션, 이름 지정 방식, 다른 매핑된 프로퍼티 같은 공통 기능을 여러 클래스가 공유하게 하는 것입니다. 선언적 매핑을 사용할 때 이 관용구는 [믹스인 클래스](../glossary.md#term-mixin-classes)를 사용하거나 선언적 기반 클래스 자체를 보강하여 지원됩니다.

팁

믹스인 클래스 외에도 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 타입을 사용하여 공통 열 옵션을 여러 클래스가 공유할 수 있습니다. 이러한 SQLAlchemy 2.0 기능의 배경 설명은 [pep-593 Annotated로 여러 타입 구성을 Python 타입에 매핑하기](declarative_tables.md#orm-declarative-mapped-column-type-map-pep593)과 [pep-593 Annotated로 전체 열 선언을 Python 타입에 매핑하기](declarative_tables.md#orm-declarative-mapped-column-pep593)을 참고하세요.

흔히 믹스인하는 관용구의 예는 아래와 같습니다:

```python
from sqlalchemy import ForeignKey
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class CommonMixin:
    """define a series of common elements that may be applied to mapped
    classes using this class as a mixin class."""

    @declared_attr.directive
    def __tablename__(cls) -> str:
        return cls.__name__.lower()

    __table_args__ = {"mysql_engine": "InnoDB"}
    __mapper_args__ = {"eager_defaults": True}

    id: Mapped[int] = mapped_column(primary_key=True)

class HasLogRecord:
    """mark classes that have a many-to-one relationship to the
    ``LogRecord`` class."""

    log_record_id: Mapped[int] = mapped_column(ForeignKey("logrecord.id"))

    @declared_attr
    def log_record(cls) -> Mapped["LogRecord"]:
        return relationship("LogRecord")

class LogRecord(CommonMixin, Base):
    log_info: Mapped[str]

class MyModel(CommonMixin, HasLogRecord, Base):
    name: Mapped[str]
```

위의 예는 기반 클래스에 두 믹스인 `CommonMixin`과 `HasLogRecord`를 포함하는 `MyModel` 클래스와, 역시 `CommonMixin`을 포함하는 보조 클래스 `LogRecord`를 보여 줍니다. 이를 통해 믹스인과 기반 클래스에서 지원되는 다음과 같은 여러 구성 요소를 보여 줍니다.

- [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용하여 선언한 열은 믹스인이나 기반 클래스에서 매핑할 대상 클래스로 복사됩니다. 위에서는 열 어트리뷰트 `CommonMixin.id`와 `HasLogRecord.log_record_id`로 이를 보여 줍니다.
- `__table_args__`와 `__mapper_args__` 같은 선언적 지시어는 믹스인이나 기반 클래스에 할당할 수 있으며, 그 믹스인이나 기반 클래스를 상속하는 모든 클래스에 자동으로 적용됩니다. 위의 예는 `__table_args__` 어트리뷰트와 `__mapper_args__` 어트리뷰트로 이를 보여 줍니다.
- `__tablename__`, `__table__`, `__table_args__`, `__mapper_args__`를 비롯한 모든 선언적 지시어는 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 데코레이터(구체적으로는 하위 멤버인 [`declared_attr.directive`](mapping_api.md#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive")이며, 이에 대해서는 잠시 후 더 설명합니다)를 적용한 사용자 정의 클래스 메서드로 구현할 수 있습니다. 위에서는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 이름을 동적으로 생성하는 `def __tablename__(cls)` 클래스 메서드로 이를 보여 줍니다. `MyModel` 클래스에 적용하면 테이블 이름이 `"mymodel"`로 생성되고, `LogRecord` 클래스에 적용하면 `"logrecord"`로 생성됩니다.
- [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 같은 다른 ORM 프로퍼티도 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 데코레이터를 적용한 사용자 정의 클래스 메서드를 사용하여 매핑할 대상 클래스에 생성할 수 있습니다. 위에서는 `LogRecord`라는 매핑된 객체에 대한 다대일 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 생성하여 이를 보여 줍니다.

위의 기능은 모두 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 예제로 확인할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(MyModel).join(MyModel.log_record))
SELECT mymodel.name, mymodel.id, mymodel.log_record_id
FROM mymodel JOIN logrecord ON logrecord.id = mymodel.log_record_id
```

팁

[`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")의 예제에서는 각 메서드 예제에 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 애너테이션을 보여 주려고 합니다. [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수에서 애너테이션을 사용하는 것은 **전적으로 선택 사항**이며 선언적 방식이 사용하지도 않습니다. 그러나 Mypy `--strict` 타입 검사를 통과하려면 이 애너테이션이 필요합니다.

또한 위에서 보여 준 [`declared_attr.directive`](mapping_api.md#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive") 하위 멤버도 선택 사항이며, [**PEP 484**](https://peps.python.org/pep-0484/) 타입 도구에서만 의미가 있습니다. `__tablename__`, `__mapper_args__`, `__table_args__` 같은 선언적 지시어를 재정의하는 메서드를 만들 때 예상되는 반환 타입을 조정하기 때문입니다.

버전 2.0에 추가: SQLAlchemy ORM에 대한 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정 지원의 일환으로, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어트리뷰트와 선언적 구성 어트리뷰트를 구별하기 위해 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")에 [`declared_attr.directive`](mapping_api.md#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive")가 추가되었습니다.

믹스인과 기반 클래스의 순서에는 고정된 관례가 없습니다. 일반적인 Python 메서드 결정 규칙이 적용되며, 위의 예는 다음과 같이 해도 똑같이 잘 동작합니다:

```python
class MyModel(Base, HasLogRecord, CommonMixin):
    name: Mapped[str] = mapped_column()
```

여기서 `Base`가 `CommonMixin`이나 `HasLogRecord`가 정의하는 변수, 즉 `__tablename__`, `__table_args__`, `id` 등을 정의하지 않기 때문에 이것이 동작합니다. `Base`가 같은 이름의 어트리뷰트를 정의했다면, 상속 목록에서 먼저 놓인 클래스가 새로 정의된 클래스에서 어떤 어트리뷰트를 사용할지 결정합니다.

팁

위의 예는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 클래스 기반의 [애너테이션이 지정된 선언적 테이블](declarative_tables.md#orm-declarative-mapped-column) 형식을 사용하지만, 믹스인 클래스는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 대신 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 직접 사용하는 것과 같은 애너테이션 없는 형식 및 레거시 선언적 형식에서도 완벽하게 동작합니다.

버전 2.0에서 변경: `mypy plugin`을 사용했을 수 있는 SQLAlchemy 1.4 계열 사용자의 경우, mypy 플러그인을 더 이상 사용하지 않는다면 선언적 믹스인을 표시하기 위한 `declarative_mixin()` 클래스 데코레이터는 더 이상 필요하지 않습니다.

## 기반 클래스 보강하기

순수한 믹스인을 사용하는 것 외에도, 이 섹션의 기법 대부분은 특정 기반 클래스에서 파생되는 모든 클래스에 적용해야 하는 패턴을 위해 기반 클래스에 직접 적용할 수도 있습니다. 아래 예는 앞 섹션의 예 일부를 `Base` 클래스를 기준으로 보여 줍니다:

```python
from sqlalchemy import ForeignKey
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    """define a series of common elements that may be applied to mapped
    classes using this class as a base class."""

    @declared_attr.directive
    def __tablename__(cls) -> str:
        return cls.__name__.lower()

    __table_args__ = {"mysql_engine": "InnoDB"}
    __mapper_args__ = {"eager_defaults": True}

    id: Mapped[int] = mapped_column(primary_key=True)

class HasLogRecord:
    """mark classes that have a many-to-one relationship to the
    ``LogRecord`` class."""

    log_record_id: Mapped[int] = mapped_column(ForeignKey("logrecord.id"))

    @declared_attr
    def log_record(cls) -> Mapped["LogRecord"]:
        return relationship("LogRecord")

class LogRecord(Base):
    log_info: Mapped[str]

class MyModel(HasLogRecord, Base):
    name: Mapped[str]
```

위에서 `MyModel`과 `LogRecord`는 `Base`에서 파생되므로, 둘 다 클래스 이름에서 도출된 테이블 이름, `id`라는 기본 키 열, 그리고 `Base.__table_args__`와 `Base.__mapper_args__`가 정의한 위의 테이블 및 매퍼 인수를 갖습니다.

레거시 [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")나 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base")를 사용할 때는, 아래의 애너테이션 없는 예와 같이 [`declarative_base.cls`](mapping_api.md#sqlalchemy.orm.declarative_base.params.cls "sqlalchemy.orm.declarative_base") 매개변수를 사용하여 동등한 효과를 낼 수 있습니다:

```python
# legacy declarative_base() use

from sqlalchemy import Integer, String
from sqlalchemy import ForeignKey
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base:
    """define a series of common elements that may be applied to mapped
    classes using this class as a base class."""

    @declared_attr.directive
    def __tablename__(cls):
        return cls.__name__.lower()

    __table_args__ = {"mysql_engine": "InnoDB"}
    __mapper_args__ = {"eager_defaults": True}

    id = mapped_column(Integer, primary_key=True)

Base = declarative_base(cls=Base)

class HasLogRecord:
    """mark classes that have a many-to-one relationship to the
    ``LogRecord`` class."""

    log_record_id = mapped_column(ForeignKey("logrecord.id"))

    @declared_attr
    def log_record(cls):
        return relationship("LogRecord")

class LogRecord(Base):
    log_info = mapped_column(String)

class MyModel(HasLogRecord, Base):
    name = mapped_column(String)
```

## 열 믹스인하기

[선언적 테이블](declarative_tables.md#orm-declarative-table) 구성 스타일을 사용한다면([명령형 테이블](declarative_tables.md#orm-imperative-table-configuration) 구성과 달리) 믹스인에 열을 나타낼 수 있습니다. 믹스인에 선언된 열은 선언적 과정이 생성하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 속하도록 복사됩니다. [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소 세 가지를 모두 선언적 믹스인에 인라인으로 선언할 수 있습니다:

```python
class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(default=func.now())
    updated_at: Mapped[datetime]

class MyModel(TimestampMixin, Base):
    __tablename__ = "test"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
```

위에서 클래스 기반에 `TimestampMixin`을 포함하는 모든 선언적 클래스는 모든 행 삽입에 타임스탬프를 적용하는 `created_at` 열과, 예제의 목적상 기본값을 포함하지 않는 `updated_at` 열을 자동으로 포함합니다(기본값을 두려면 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 받는 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 매개변수를 사용합니다). 이러한 열 구성 요소는 항상 **원래의 믹스인이나 기반 클래스에서 복사되므로**, 같은 믹스인/기반 클래스를 몇 개의 대상 클래스에든 적용할 수 있으며 각 클래스는 자체 열 구성 요소를 갖습니다.

믹스인은 다음을 포함한 모든 선언적 열 형식을 지원합니다.

- **애너테이션이 지정된 어트리뷰트** - [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 있거나 없는 형식:

  ```python
  class TimestampMixin:
      created_at: Mapped[datetime] = mapped_column(default=func.now())
      updated_at: Mapped[datetime]
  ```
- **mapped_column** - [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")가 있거나 없는 형식:

  ```python
  class TimestampMixin:
      created_at = mapped_column(default=func.now())
      updated_at: Mapped[datetime] = mapped_column()
  ```
- **Column** - 레거시 선언적 형식:

  ```python
  class TimestampMixin:
      created_at = Column(DateTime, default=func.now())
      updated_at = Column(DateTime)
  ```

위의 각 형식에서 선언적 방식은 구성 요소의 **복사본**을 만들어 믹스인 클래스의 열 기반 어트리뷰트를 처리하며, 이 복사본을 대상 클래스에 적용합니다.

버전 2.0에서 변경: 이제 선언적 API는 믹스인을 사용할 때 [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하지 않아도 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 모든 형식의 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 받아들일 수 있습니다. [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 요소가 있는 열을 믹스인에서 직접 사용하지 못하게 했던 이전의 제한은 제거되었습니다.

## 관계 믹스인하기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 만든 관계는 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 방식으로만 선언적 믹스인 클래스에 제공됩니다. 이렇게 하면 관계와 열에 바인딩될 수 있는 그 내용을 복사할 때 생길 수 있는 모호성이 사라집니다. 아래는 외래 키 열과 관계를 결합하여, 두 클래스 `Foo`와 `Bar`가 모두 다대일을 통해 공통 대상 클래스를 참조하도록 구성하는 예입니다:

```python
from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class RefTargetMixin:
    target_id: Mapped[int] = mapped_column(ForeignKey("target.id"))

    @declared_attr
    def target(cls) -> Mapped["Target"]:
        return relationship("Target")

class Foo(RefTargetMixin, Base):
    __tablename__ = "foo"
    id: Mapped[int] = mapped_column(primary_key=True)

class Bar(RefTargetMixin, Base):
    __tablename__ = "bar"
    id: Mapped[int] = mapped_column(primary_key=True)

class Target(Base):
    __tablename__ = "target"
    id: Mapped[int] = mapped_column(primary_key=True)
```

위의 매핑을 사용하면 `Foo`와 `Bar`는 각각 `.target` 어트리뷰트로 접근하는 `Target`에 대한 관계를 포함합니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(Foo).join(Foo.target))
SELECT foo.id, foo.target_id
FROM foo JOIN target ON target.id = foo.target_id
>>> print(select(Bar).join(Bar.target))
SELECT bar.id, bar.target_id
FROM bar JOIN target ON target.id = bar.target_id
```

[`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 같은 특수 인수도 믹스인된 클래스 메서드 안에서 사용할 수 있으며, 이러한 인수는 매핑되는 클래스를 참조해야 하는 경우가 많습니다. 로컬로 매핑된 열을 참조해야 하는 방식의 경우, 보통 선언적 방식이 이러한 열을 데코레이터가 적용된 클래스 메서드에 `cls` 인수로 전달되는 매핑된 클래스의 어트리뷰트로 사용할 수 있게 합니다. 이 기능을 사용하면 예를 들어 `Target`과 `cls` 양쪽의 대기 중인 매핑된 열을 참조하는 명시적인 primaryjoin을 사용하여 `RefTargetMixin.target` 메서드를 다시 작성할 수 있습니다:

```python
class Target(Base):
    __tablename__ = "target"
    id: Mapped[int] = mapped_column(primary_key=True)

class RefTargetMixin:
    target_id: Mapped[int] = mapped_column(ForeignKey("target.id"))

    @declared_attr
    def target(cls) -> Mapped["Target"]:
        # illustrates explicit 'primaryjoin' argument
        return relationship("Target", primaryjoin=Target.id == cls.target_id)
```

## [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 그 밖의 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 클래스 믹스인하기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 마찬가지로 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 같은 다른 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 서브클래스도 믹스인에서 사용할 때 클래스 로컬 복사본을 생성해야 하므로, [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")이 적용된 함수 안에 선언합니다. 함수 안에서는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 선언한 다른 일반 매핑된 열을 `cls` 인수에서 사용할 수 있으므로, 두 열을 더하는 아래 예와 같이 새 어트리뷰트를 구성하는 데 사용할 수 있습니다:

```python
from sqlalchemy.orm import column_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class SomethingMixin:
    x: Mapped[int]
    y: Mapped[int]

    @declared_attr
    def x_plus_y(cls) -> Mapped[int]:
        return column_property(cls.x + cls.y)

class Something(SomethingMixin, Base):
    __tablename__ = "something"

    id: Mapped[int] = mapped_column(primary_key=True)
```

위에서는 문에서 `Something.x_plus_y`를 사용할 수 있으며, 이는 전체 표현식을 만듭니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(Something.x_plus_y))
SELECT something.x + something.y AS anon_1
FROM something
```

팁

[`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 데코레이터를 사용하면 데코레이터가 적용된 콜러블이 클래스 메서드와 똑같이 동작합니다. 그러나 [Pylance](https://github.com/microsoft/pylance-release) 같은 타입 도구가 이를 인식하지 못해 함수 본문 안에서 `cls` 변수에 접근하는 것에 대해 불평할 때가 있습니다. 이 문제가 발생하면 다음과 같이 `@classmethod` 데코레이터를 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")과 직접 결합하여 해결할 수 있습니다:

```python
class SomethingMixin:
    x: Mapped[int]
    y: Mapped[int]

    @declared_attr
    @classmethod
    def x_plus_y(cls) -> Mapped[int]:
        return column_property(cls.x + cls.y)
```

버전 2.0에 추가: - [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") can accommodate a
function decorated with `@classmethod` to help with [**PEP 484**](https://peps.python.org/pep-0484/)
integration where needed.

## 매핑된 상속 패턴에서 믹스인과 기반 클래스 사용하기

[클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)에 문서화된 매퍼 상속 패턴을 다룰 때, 믹스인 클래스와 함께 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하거나 클래스 계층에서 매핑된 슈퍼클래스와 매핑되지 않은 슈퍼클래스를 보강할 때 몇 가지 추가 기능이 있습니다.

매핑된 상속 계층의 서브클래스가 해석하도록 믹스인이나 기반 클래스에 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")이 적용된 함수를 정의할 때, `__tablename__`, `__mapper_args__`처럼 선언적 방식이 사용하는 특수 이름을 생성하는 함수와 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")처럼 일반적인 매핑된 어트리뷰트를 생성하는 함수 사이에는 중요한 차이가 있습니다. **선언적 지시어**를 정의하는 함수는 **계층의 각 서브클래스마다 호출**되지만, **매핑된 어트리뷰트**를 생성하는 함수는 **계층에서 첫 번째로 매핑된 슈퍼클래스에 대해서만 호출**됩니다.

이러한 동작 차이의 근거는, 매핑된 프로퍼티는 이미 클래스가 상속할 수 있는 반면(예를 들어 슈퍼클래스의 매핑된 테이블에 있는 특정 열은 서브클래스의 테이블에 중복되어서는 안 됩니다), 로컬로 매핑된 테이블의 이름처럼 특정 클래스나 그 매핑된 테이블에 고유한 요소는 상속할 수 없다는 사실에 있습니다.

이 두 사용 사례의 동작 차이는 다음 두 섹션에서 보여 줍니다.

### 상속하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인수에 [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 사용하기

믹스인에서 흔히 사용하는 방법은 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 이름을 동적으로 생성하는 `def __tablename__(cls)` 함수를 만드는 것입니다.

이 방법은 상속하는 매퍼 계층의 테이블 이름을 생성하는 데 사용할 수 있습니다. 아래 예는 모든 클래스에 클래스 이름을 바탕으로 한 간단한 테이블 이름을 부여하는 믹스인을 만듭니다. 여기서 테이블 이름은 매핑된 클래스 `Person`과 `Person`의 서브클래스 `Engineer`에 대해서는 생성되지만, `Person`의 서브클래스 `Manager`에 대해서는 생성되지 않습니다:

```python
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class Tablename:
    @declared_attr.directive
    def __tablename__(cls) -> Optional[str]:
        return cls.__name__.lower()

class Person(Tablename, Base):
    id: Mapped[int] = mapped_column(primary_key=True)
    discriminator: Mapped[str]
    __mapper_args__ = {"polymorphic_on": "discriminator"}

class Engineer(Person):
    id: Mapped[int] = mapped_column(ForeignKey("person.id"), primary_key=True)

    primary_language: Mapped[str]

    __mapper_args__ = {"polymorphic_identity": "engineer"}

class Manager(Person):
    @declared_attr.directive
    def __tablename__(cls) -> Optional[str]:
        """override __tablename__ so that Manager is single-inheritance to Person"""

        return None

    __mapper_args__ = {"polymorphic_identity": "manager"}
```

위의 예에서 `Person` 기반 클래스와 `Engineer` 클래스는 모두 새 테이블 이름을 생성하는 `Tablename` 믹스인 클래스의 서브클래스이므로 생성된 `__tablename__` 어트리뷰트를 갖습니다. 이는 선언적 방식에 각 클래스가 매핑될 자체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 생성해야 함을 나타냅니다. `Engineer` 서브클래스에 적용되는 상속 스타일은 [조인된 테이블 상속](inheritance.md#joined-inheritance)입니다. 기반 `person` 테이블에 조인하는 `engineer` 테이블에 매핑되기 때문입니다. `Person`을 상속하는 다른 서브클래스에도 기본적으로 이 상속 스타일이 적용됩니다(이 특정 예에서는 각각 기본 키 열을 지정해야 하며, 이에 대해서는 다음 섹션에서 더 설명합니다).

반면 `Person`의 서브클래스 `Manager`는 `None`을 반환하도록 `__tablename__` 클래스 메서드를 **재정의합니다**. 이는 선언적 방식에 이 클래스는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 생성하지 **않고**, 대신 `Person`이 매핑된 기반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")만 사용해야 함을 나타냅니다. `Manager` 서브클래스에 적용되는 상속 스타일은 [단일 테이블 상속](inheritance.md#single-inheritance)입니다.

위의 예는 각 매핑된 클래스가 어떤 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑될지, 또는 상속하는 슈퍼클래스의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑될지를 명시해야 하므로, `__tablename__` 같은 선언적 지시어가 필연적으로 **각 서브클래스에** 개별적으로 **적용된다**는 것을 보여 줍니다.

위에서 보여 준 기본 테이블 방식을 **뒤집어**, 단일 테이블 상속을 기본으로 하고 재정의를 위한 `__tablename__` 지시어를 제공할 때만 조인된 테이블 상속을 정의하고 싶다면, 최상위 `__tablename__()` 메서드 안에서 선언적 도우미를 활용할 수 있습니다. 이 경우에는 [`has_inherited_table()`](mapping_api.md#sqlalchemy.orm.has_inherited_table "sqlalchemy.orm.has_inherited_table")이라는 도우미입니다. 이 함수는 슈퍼클래스가 이미 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 매핑되어 있으면 `True`를 반환합니다. 가장 기반이 되는 `__tablename__()` 클래스 메서드 안에서 이 도우미를 사용하면, 테이블이 이미 있을 때 테이블 이름으로 `None`을 **조건부로** 반환하여 상속하는 서브클래스가 기본적으로 단일 테이블 상속을 사용함을 나타낼 수 있습니다:

```python
from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import has_inherited_table
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class Tablename:
    @declared_attr.directive
    def __tablename__(cls):
        if has_inherited_table(cls):
            return None
        return cls.__name__.lower()

class Person(Tablename, Base):
    id: Mapped[int] = mapped_column(primary_key=True)
    discriminator: Mapped[str]
    __mapper_args__ = {"polymorphic_on": "discriminator"}

class Engineer(Person):
    @declared_attr.directive
    def __tablename__(cls):
        """override __tablename__ so that Engineer is joined-inheritance to Person"""

        return cls.__name__.lower()

    id: Mapped[int] = mapped_column(ForeignKey("person.id"), primary_key=True)

    primary_language: Mapped[str]

    __mapper_args__ = {"polymorphic_identity": "engineer"}

class Manager(Person):
    __mapper_args__ = {"polymorphic_identity": "manager"}
```

### [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 테이블별 상속 열 생성하기

[`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")과 함께 사용할 때 `__tablename__`과 다른 특수 이름이 처리되는 방식과 달리, 열과 프로퍼티(예: 관계, 열 프로퍼티 등)를 믹스인할 때는 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 지시어를 [`declared_attr.cascading`](mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 하위 지시어와 함께 사용하지 않는 한 함수가 계층의 **기반 클래스에 대해서만** 호출됩니다. 아래에서는 `Person` 클래스만 `id`라는 열을 받으며, 기본 키가 주어지지 않은 `Engineer`에서는 매핑이 실패합니다:

```python
class HasId:
    id: Mapped[int] = mapped_column(primary_key=True)

class Person(HasId, Base):
    __tablename__ = "person"

    discriminator: Mapped[str]
    __mapper_args__ = {"polymorphic_on": "discriminator"}

# this mapping will fail, as there's no primary key
class Engineer(Person):
    __tablename__ = "engineer"

    primary_language: Mapped[str]
    __mapper_args__ = {"polymorphic_identity": "engineer"}
```

조인된 테이블 상속에서는 보통 각 서브클래스에 서로 다른 이름의 열을 두고 싶어 합니다. 그러나 이 경우에는 모든 테이블에 `id` 열을 두고 외래 키로 서로를 참조하게 하고 싶을 수 있습니다. [`declared_attr.cascading`](mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 수정자를 사용하면 이를 믹스인으로 구현할 수 있습니다. 이 수정자는 `__tablename__`과 *거의*(아래 경고 참고) 같은 방식으로 함수를 **계층의 각 클래스마다** 호출해야 함을 나타냅니다:

```python
class HasIdMixin:
    @declared_attr.cascading
    def id(cls) -> Mapped[int]:
        if has_inherited_table(cls):
            return mapped_column(ForeignKey("person.id"), primary_key=True)
        else:
            return mapped_column(Integer, primary_key=True)

class Person(HasIdMixin, Base):
    __tablename__ = "person"

    discriminator: Mapped[str]
    __mapper_args__ = {"polymorphic_on": "discriminator"}

class Engineer(Person):
    __tablename__ = "engineer"

    primary_language: Mapped[str]
    __mapper_args__ = {"polymorphic_identity": "engineer"}
```

경고

[`declared_attr.cascading`](mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 기능은 현재 서브클래스가 다른 함수나 값으로 어트리뷰트를 재정의하는 것을 허용하지 **않습니다**. 이는 `@declared_attr`이 해석되는 메커니즘의 현재 제한이며, 이 조건이 감지되면 경고가 발생합니다. 이 제한은 ORM 매핑된 열, 관계, 그 밖의 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 스타일 어트리뷰트에만 적용됩니다. [`declared_attr.cascading`](mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading")과 내부적으로 다른 방식으로 해석되는 `__tablename__`, `__mapper_args__` 같은 선언적 지시어에는 적용되지 **않습니다**.

## 여러 믹스인의 테이블/매퍼 인수 결합하기

선언적 믹스인으로 `__table_args__`나 `__mapper_args__`를 지정하는 경우, 여러 믹스인의 일부 매개변수를 클래스 자체에 정의하려는 매개변수와 결합하고 싶을 수 있습니다. 여기서 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 데코레이터를 사용하면 여러 컬렉션에서 가져오는 사용자 정의 취합 루틴을 만들 수 있습니다:

```python
from sqlalchemy.orm import declared_attr

class MySQLSettings:
    __table_args__ = {"mysql_engine": "InnoDB"}

class MyOtherMixin:
    __table_args__ = {"info": "foo"}

class MyModel(MySQLSettings, MyOtherMixin, Base):
    __tablename__ = "my_model"

    @declared_attr.directive
    def __table_args__(cls):
        args = dict()
        args.update(MySQLSettings.__table_args__)
        args.update(MyOtherMixin.__table_args__)
        return args

    id = mapped_column(Integer, primary_key=True)
```

## 믹스인에서 이름 지정 규칙으로 인덱스와 제약 조건 만들기

[`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 같은 이름이 지정된 제약 조건을 사용할 때, 각 객체가 믹스인에서 파생된 특정 테이블마다 고유해야 한다면, 실제로 매핑된 클래스마다 각 객체의 개별 인스턴스를 만들어야 합니다.

간단한 예로, 믹스인에서 파생된 모든 테이블에 적용되는, 여러 열로 이루어질 수 있는 이름이 지정된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")를 정의하려면, [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")의 “인라인” 형식을 사용하여 `__table_args__`의 일부로 설정합니다. 이때 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하여 `__table_args__()`를 각 서브클래스마다 호출되는 클래스 메서드로 설정합니다:

```python
class MyMixin:
    a = mapped_column(Integer)
    b = mapped_column(Integer)

    @declared_attr.directive
    def __table_args__(cls):
        return (Index(f"test_idx_{cls.__tablename__}", "a", "b"),)

class MyModelA(MyMixin, Base):
    __tablename__ = "table_a"
    id = mapped_column(Integer, primary_key=True)

class MyModelB(MyMixin, Base):
    __tablename__ = "table_b"
    id = mapped_column(Integer, primary_key=True)
```

위의 예는 인덱스 `"test_idx_table_a"`와 `"test_idx_table_b"`가 있는 두 테이블 `"table_a"`와 `"table_b"`를 생성합니다.

최신 SQLAlchemy에서는 보통 [제약 조건 명명 규칙 구성하기](../core/constraints.md#constraint-naming-conventions)에 문서화된 이름 지정 규칙을 사용합니다. 이름 지정 규칙은 새 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체가 만들어질 때 [`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")을 사용하여 자동으로 적용됩니다. 이 규칙은 특정 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")의 부모 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 바탕으로 객체 생성 시점에 적용되므로, 자체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 있는 상속하는 서브클래스마다 별개의 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체를 만들어야 합니다. 이때도 `__table_args__()`와 함께 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하며, 아래에서는 추상 매핑 기반으로 이를 보여 줍니다:

```python
from uuid import UUID

from sqlalchemy import CheckConstraint
from sqlalchemy import create_engine
from sqlalchemy import MetaData
from sqlalchemy import UniqueConstraint
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

constraint_naming_conventions = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=constraint_naming_conventions)

class MyAbstractBase(Base):
    __abstract__ = True

    @declared_attr.directive
    def __table_args__(cls):
        return (
            UniqueConstraint("uuid"),
            CheckConstraint("x > 0 OR y < 100", name="xy_chk"),
        )

    id: Mapped[int] = mapped_column(primary_key=True)
    uuid: Mapped[UUID]
    x: Mapped[int]
    y: Mapped[int]

class ModelAlpha(MyAbstractBase):
    __tablename__ = "alpha"

class ModelBeta(MyAbstractBase):
    __tablename__ = "beta"
```

위의 매핑은 기본 키, CHECK 제약 조건, 고유 제약 조건을 포함한 모든 제약 조건에 테이블별 이름이 들어간 DDL을 생성합니다.

```sql
CREATE TABLE alpha (
    id INTEGER NOT NULL,
    uuid CHAR(32) NOT NULL,
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    CONSTRAINT pk_alpha PRIMARY KEY (id),
    CONSTRAINT uq_alpha_uuid UNIQUE (uuid),
    CONSTRAINT ck_alpha_xy_chk CHECK (x > 0 OR y < 100)
)

CREATE TABLE beta (
    id INTEGER NOT NULL,
    uuid CHAR(32) NOT NULL,
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    CONSTRAINT pk_beta PRIMARY KEY (id),
    CONSTRAINT uq_beta_uuid UNIQUE (uuid),
    CONSTRAINT ck_beta_xy_chk CHECK (x > 0 OR y < 100)
)
```
