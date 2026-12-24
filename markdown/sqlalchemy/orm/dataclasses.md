<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/dataclasses.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# dataclasses 및 attrs와의 통합

SQLAlchemy 버전 2.0부터는 “네이티브 데이터클래스” 통합 기능을 제공합니다. 매핑된 클래스에 믹스인이나 데코레이터 하나만 추가하면 [애너테이션이 지정된 선언적 테이블](declarative_tables.md#orm-declarative-mapped-column) 매핑을 Python [dataclass](https://docs.python.org/3/library/dataclasses.html)로 바꿀 수 있습니다.

버전 2.0에 추가: ORM 선언적 클래스와 통합된 데이터클래스 생성

기존 데이터클래스를 매핑하는 패턴과, 서드파티 통합 라이브러리인 [attrs](https://pypi.org/project/attrs/)로 계측된 클래스를 매핑하는 패턴도 있습니다.

## 선언적 데이터클래스 매핑

SQLAlchemy의 [애너테이션이 지정된 선언적 테이블](declarative_tables.md#orm-declarative-mapped-column) 매핑은 추가 믹스인 클래스나 데코레이터 지시어로 보강할 수 있습니다. 그러면 매핑이 완료된 후 선언적 과정에 단계가 하나 추가되어, 매핑된 클래스를 **제자리에서** Python [dataclass](https://docs.python.org/3/library/dataclasses.html)로 변환한 다음 ORM 고유의 [계측](../glossary.md#term-instrumentation)을 클래스에 적용하는 매핑 과정을 완료합니다. 이로써 추가되는 가장 두드러진 동작은 기본값이 있거나 없는 위치 인수와 키워드 인수를 세밀하게 제어할 수 있는 `__init__()` 메서드의 생성과, `__repr__()` 및 `__eq__()` 같은 메서드의 생성입니다.

[**PEP 484**](https://peps.python.org/pep-0484/) 타입 지정의 관점에서 클래스는 데이터클래스 고유의 동작을 갖는 것으로 인식됩니다. 특히 [**PEP 681**](https://peps.python.org/pep-0681/) “Dataclass Transforms”를 활용하므로, 타입 도구는 클래스에 `@dataclasses.dataclass` 데코레이터가 명시적으로 적용된 것처럼 간주할 수 있습니다.

참고

**2023년 4월 4일** 현재 타입 도구의 [**PEP 681**](https://peps.python.org/pep-0681/) 지원은 제한적이며, [Pyright](https://github.com/microsoft/pyright)와 **버전 1.2**부터의 [Mypy](https://mypy.readthedocs.io/en/stable/)가 지원하는 것으로 알려져 있습니다. Mypy 1.1.1에서 [**PEP 681**](https://peps.python.org/pep-0681/) 지원이 도입되었지만 Python 디스크립터를 올바르게 수용하지 못해 SQLAlchemy의 ORM 매핑 방식을 사용할 때 오류가 발생한다는 점에 유의하세요.

더 보기

<https://peps.python.org/pep-0681/#the-dataclass-transform-decorator> - SQLAlchemy 같은 라이브러리가 [**PEP 681**](https://peps.python.org/pep-0681/) 지원을 활성화하는 방법에 관한 배경 설명

데이터클래스 변환은 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스 계층에 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인을 추가하거나, 데코레이터 매핑의 경우 [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 클래스 데코레이터 또는 그 함수형 변형인 [`mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")를 사용하여 어떤 선언적 클래스에든 추가할 수 있습니다.

[`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인은 아래 예와 같이 선언적 `Base` 클래스나 임의의 슈퍼클래스에 적용할 수 있습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass

class Base(MappedAsDataclass, DeclarativeBase):
    """subclasses will be converted to dataclasses"""

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

또는 선언적 기반을 확장하는 클래스에 직접 적용할 수도 있습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass

class Base(DeclarativeBase):
    pass

class User(MappedAsDataclass, Base):
    """User class will be converted to a dataclass"""

    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

데코레이터 형식을 사용할 때는 [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 데코레이터가 지원됩니다:

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@reg.mapped_as_dataclass
class User:
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

같은 메서드를 독립형 함수 형식으로도 사용할 수 있으며, 일부 버전의 mypy 타입 검사기와는 이 형식이 더 잘 호환될 수 있습니다:

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

버전 2.0.44에 추가: 같은 기능의 메서드 형식에서 mypy 호환성 문제가 관찰되어 [`mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")를 추가했습니다.

### 클래스 수준 기능 구성

데이터클래스 기능의 지원은 부분적입니다. 현재 `init`, `repr`, `eq`, `order`, `unsafe_hash` 기능이 **지원되며**, `match_args`와 `kw_only`는 Python 3.10 이상에서 지원됩니다. `frozen`과 `slots` 기능은 현재 **지원되지 않습니다**.

[`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 믹스인 클래스 형식에서는 클래스 구성 인수를 클래스 수준 매개변수로 전달합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass

class Base(DeclarativeBase):
    pass

class User(MappedAsDataclass, Base, repr=False, unsafe_hash=True):
    """User class will be converted to a dataclass"""

    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

[`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")나 [`mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")를 사용하는 데코레이터 형식에서는 클래스 구성 인수를 데코레이터에 직접 전달합니다:

```python
from sqlalchemy.orm import registry
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

reg = registry()

@reg.mapped_as_dataclass(unsafe_hash=True)
class User:
    """User class will be converted to a dataclass"""

    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
```

데이터클래스의 클래스 옵션에 관한 배경 설명은 [dataclasses](https://docs.python.org/3/library/dataclasses.html) 문서의 [@dataclasses.dataclass](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass)를 참고하세요.

### 어트리뷰트 구성

SQLAlchemy 네이티브 데이터클래스가 일반 데이터클래스와 다른 점은, 매핑할 어트리뷰트를 모든 경우에 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 제네릭 애너테이션 컨테이너로 기술한다는 것입니다. 매핑은 [mapped_column()을 사용하는 선언적 테이블](declarative_tables.md#orm-declarative-table)에 문서화된 것과 같은 형식을 따르며, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")과 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")의 모든 기능이 지원됩니다.

또한 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")를 포함한 ORM 어트리뷰트 구성 요소는 `init`, `default`, `default_factory`, `repr`를 비롯한 **어트리뷰트별 필드 옵션**을 지원합니다. 이 인수들의 이름은 [**PEP 681**](https://peps.python.org/pep-0681/)에 지정된 대로 고정되어 있습니다. 기능은 데이터클래스와 동등합니다.

- [`mapped_column.init`](mapping_api.md#sqlalchemy.orm.mapped_column.params.init "sqlalchemy.orm.mapped_column"), [`relationship.init`](relationship_api.md#sqlalchemy.orm.relationship.params.init "sqlalchemy.orm.relationship")과 같은 `init`은 False이면 필드가 `__init__()` 메서드에 포함되지 않아야 함을 나타냅니다.
- [`mapped_column.default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column"), [`relationship.default`](relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship")와 같은 `default`는 `__init__()` 메서드에서 키워드 인수로 주어지는 필드의 기본값을 나타냅니다.
- [`mapped_column.default_factory`](mapping_api.md#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column"), [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")와 같은 `default_factory`는 매개변수가 `__init__()` 메서드에 명시적으로 전달되지 않은 경우 새 기본값을 생성하기 위해 호출할 콜러블 함수를 나타냅니다.
- `repr`는 기본적으로 True이며, 필드가 생성된 `__repr__()` 메서드에 포함되어야 함을 나타냅니다.

데이터클래스와의 또 다른 핵심 차이는 어트리뷰트의 기본값을 **반드시** `mapped_column(default=None)`처럼 ORM 구성 요소의 `default` 매개변수로 구성해야 한다는 것입니다. `@dataclases.field()` 없이 간단한 Python 값을 기본값으로 받는, 데이터클래스 구문과 비슷한 구문은 지원되지 않습니다.

[`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용하는 예로, 아래 매핑은 `name`과 `fullname` 필드만 받는 `__init__()` 메서드를 만듭니다. `name`은 필수이고 위치 인수로 전달할 수 있으며, `fullname`은 선택 사항입니다. 데이터베이스가 생성할 것으로 예상하는 `id` 필드는 생성자에 전혀 포함되지 않습니다:

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]
    fullname: Mapped[str] = mapped_column(default=None)

# 'fullname' is optional keyword argument
u1 = User("name")
```

#### 열 기본값

`default` 인수의 이름이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소의 기존 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수와 겹치는 문제를 수용하기 위해, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 새 매개변수 [`mapped_column.insert_default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")를 추가하여 두 이름을 구별합니다. 이 매개변수는 항상 데이터클래스 구성에 사용되는 [`mapped_column.default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")에 무엇이 설정되었는지와 관계없이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에 직접 채워집니다. 예를 들어 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")가 `func.utc_timestamp()` SQL 함수로 설정되어 있지만 생성자에서는 매개변수가 선택 사항인 datetime 열을 구성하려면 다음과 같이 합니다:

```python
from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        insert_default=func.utc_timestamp(), default=None
    )
```

위의 매핑을 사용하면, `created_at` 매개변수를 전달하지 않은 새 `User` 객체에 대한 `INSERT`는 다음과 같이 진행됩니다.

```pycon+sql
>>> with Session(e) as session:
...     session.add(User())
...     session.commit()
BEGIN (implicit)
INSERT INTO user_account (created_at) VALUES (utc_timestamp())
[generated in 0.00010s] ()
COMMIT
```

#### Annotated와의 통합

[pep-593 Annotated로 전체 열 선언을 Python 타입에 매핑하기](declarative_tables.md#orm-declarative-mapped-column-pep593)에서 소개한 방식은 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 객체를 사용하여 전체 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 재사용할 수 있게 묶는 방법을 보여 줍니다. `Annotated` 객체를 데이터클래스 사용과 결합할 수 있지만, **안타깝게도 데이터클래스 고유의 키워드 인수는 Annotated 구성 요소 안에서 사용할 수 없습니다**. 여기에는 [**PEP 681**](https://peps.python.org/pep-0681/) 고유의 인수인 `init`, `default`, `repr`, `default_factory`가 포함되며, 이들은 **반드시** 클래스 어트리뷰트와 인라인으로 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이나 비슷한 구성 요소에 있어야 합니다.

버전 2.0.14/2.0.22에서 변경: [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 같은 ORM 구성 요소와 함께 사용하는 `Annotated` 구성 요소는 `init`, `repr` 같은 데이터클래스 필드 매개변수를 수용할 수 없습니다. 이런 사용은 Python 데이터클래스의 설계에 어긋나고 [**PEP 681**](https://peps.python.org/pep-0681/)이 지원하지 않으므로 SQLAlchemy ORM도 런타임에 거부합니다. 이제 사용 중단 경고가 발생하며 해당 어트리뷰트는 무시됩니다.

예를 들어 아래의 `init=False` 매개변수는 무시되며 추가로 사용 중단 경고를 냅니다:

```python
from typing import Annotated

from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

# typing tools as well as SQLAlchemy will ignore init=False here
intpk = Annotated[int, mapped_column(init=False, primary_key=True)]

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"
    id: Mapped[intpk]

# typing error as well as runtime error: Argument missing for parameter "id"
u1 = User()
```

대신 [`mapped_column.init`](mapping_api.md#sqlalchemy.orm.mapped_column.params.init "sqlalchemy.orm.mapped_column")을 명시적으로 설정한 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 오른쪽에도 있어야 합니다. 다른 인수는 `Annotated` 구성 요소 안에 남겨 둘 수 있습니다:

```python
from typing import Annotated

from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

intpk = Annotated[int, mapped_column(primary_key=True)]

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"

    # init=False and other pep-681 arguments must be inline
    id: Mapped[intpk] = mapped_column(init=False)

u1 = User()
```

### 믹스인과 추상 슈퍼클래스 사용하기

선언적 데이터클래스 매핑에서는 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 계층에 속하는 클래스를 정의하여 믹스인과 추상 슈퍼클래스를 지원합니다. 이때 선언적 기반을 포함하지 않거나 `__abstract__ = True`를 설정합니다. 아래 예는 그 자체로는 매핑되지 않지만 매핑된 클래스의 기반 일부로 쓰이는 `Mixin` 클래스를 보여 줍니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import MappedAsDataclass

class Mixin(MappedAsDataclass):
    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None)

class Base(DeclarativeBase, MappedAsDataclass):
    pass

class User(Base, Mixin):
    __tablename__ = "sys_user"

    uid: Mapped[str] = mapped_column(
        String(50), init=False, default_factory=uuid4, primary_key=True
    )
    username: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
```

팁

계층에 선언적 기반 없이 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하더라도 대상 클래스는 실제 Python 데이터클래스로 바뀌므로, 매핑된 데이터클래스의 기반으로 제대로 쓰일 수 있습니다. 타입 검사기가 클래스를 SQLAlchemy를 사용하는 데이터클래스로 올바르게 인식하려면 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")(또는 이 섹션 뒷부분에서 설명하는 [`unmapped_dataclass()`](mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass") 데코레이터)를 사용해야 합니다. 선언적 방식 자체는 그 자체가 선언적 데이터클래스가 아닌 믹스인 / 추상 클래스를 거부합니다(예를 들어 일반 클래스일 수 없고 일반 `@dataclass` 클래스일 수도 없습니다).

더 보기

[When transforming <cls> to a dataclass, attribute(s) originate from superclass <cls> which is not a dataclass.](../errors.md#error-dcmx) - 추가 배경 설명

추상 기반이 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")와 `__abstract__ = True`를 결합하는 또 다른 예입니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import MappedAsDataclass

class Base(DeclarativeBase, MappedAsDataclass):
    pass

class AbstractUser(Base):
    __abstract__ = True

    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None)

class User(AbstractUser):
    __tablename__ = "sys_user"

    uid: Mapped[str] = mapped_column(
        String(50), init=False, default_factory=uuid4, primary_key=True
    )
    username: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
```

마지막으로 [`mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") 데코레이터 사용을 바탕으로 한 계층에서는 [`unmapped_dataclass()`](mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass") 데코레이터를 사용하여 믹스인을 정의할 수 있습니다:

```python
from sqlalchemy.orm import registry
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import unmapped_dataclass

@unmapped_dataclass()
class Mixin:
    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None, init=False)

reg = registry()

@mapped_as_dataclass(reg)
class User(Mixin):
    __tablename__ = "sys_user"

    uid: Mapped[str] = mapped_column(
        String(50), init=False, default_factory=uuid4, primary_key=True
    )
    username: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
```

버전 2.1에 추가: [`unmapped_dataclass()`](mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass")를 추가했습니다.

### 관계 구성

[`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션을 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 결합하는 방법은 [기본 관계 패턴](basic_relationships.md#relationship-patterns)에서 설명한 것과 같습니다. 컬렉션 기반 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 선택적 키워드 인수로 지정할 때는 [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship") 매개변수를 전달해야 하며, 이 매개변수는 사용할 컬렉션 클래스 또는 사용자 정의 컬렉션 클래스의 기반이 되는 일반 `list`, `set`, `dict` 타입을 참조해야 합니다(아래 [사용자 정의 컬렉션 클래스 사용하기](#orm-declarative-dc-custom-collections) 참고). 다대일 및 스칼라 객체 참조는 기본값이 `None`이어야 하는 경우 [`relationship.default`](relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship")를 사용할 수 있습니다:

```python
from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry
from sqlalchemy.orm import relationship

reg = registry()

@mapped_as_dataclass(reg)
class Parent:
    __tablename__ = "parent"
    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(
        default_factory=list, back_populates="parent"
    )

@mapped_as_dataclass(reg)
class Child:
    __tablename__ = "child"
    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent.id"))
    parent: Mapped["Parent"] = relationship(default=None)
```

위의 매핑은 `children`을 전달하지 않고 새 `Parent()` 객체를 생성하면 `Parent.children`에 빈 리스트를 생성하고, 마찬가지로 `parent`를 전달하지 않고 새 `Child()` 객체를 생성하면 `Child.parent`에 `None` 값을 생성합니다.

[`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")를 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 자체의 주어진 컬렉션 클래스에서 자동으로 도출할 수도 있겠지만, 그렇게 하면 데이터클래스와의 호환성이 깨집니다. [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")나 [`relationship.default`](relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship")의 존재 여부가 `__init__()` 메서드로 렌더링될 때 매개변수가 필수인지 선택인지를 결정하기 때문입니다.

#### 사용자 정의 컬렉션 클래스 사용하기

[`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")를 사용하여 [`attribute_keyed_dict()`](collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")가 만드는 딕셔너리 컬렉션 같은 사용자 정의 컬렉션 클래스를 설정하는 경우, [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship") 매개변수에는 컬렉션 클래스의 기반이 되는 일반 `list`, `set`, `dict` 타입을 전달할 수 있습니다. 새 객체에 있는 컬렉션은 여전히 사용자 정의 컬렉션 클래스의 인스턴스입니다:

```python
from typing import Dict

from sqlalchemy import ForeignKey
from sqlalchemy.orm import attribute_keyed_dict
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry
from sqlalchemy.orm import relationship

reg = registry()

@mapped_as_dataclass(reg)
class Parent:
    __tablename__ = "parent"
    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    children: Mapped[Dict[str, "Child"]] = relationship(
        collection_class=attribute_keyed_dict("name"),
        default_factory=dict,
    )

@mapped_as_dataclass(reg)
class Child:
    __tablename__ = "child"
    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent.id"), init=False)
    name: Mapped[str]
```

위에서 `Parent().children`은 `Child.name`을 키로 하는 빈 딕셔너리 컬렉션을 만듭니다.

버전 2.1.7에서 변경: [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")가 사용자 정의 컬렉션 클래스를 참조할 때 [`relationship.default_factory`](relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")에 일반 `list`, `set`, `dict` 타입을 사용할 수 있습니다.

더 보기

[ORM 데이터클래스에서 쓰기 전용 관계 사용하기](large_collections.md#write-only-dataclasses) - [`WriteOnlyMapped`](large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 및 [`DynamicMapped`](large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 애너테이션을 사용하는 관계의 데이터클래스 구성

### 매핑되지 않은 데이터클래스 필드 사용하기

선언적 데이터클래스를 사용할 때 매핑되지 않은 필드도 클래스에 사용할 수 있습니다. 이러한 필드는 데이터클래스 생성 과정에는 포함되지만 매핑되지는 않습니다. [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않는 필드는 매핑 과정에서 무시됩니다. 아래 예에서 `ctrl_one` 필드와 `ctrl_two` 필드는 객체의 인스턴스 수준 상태에 포함되지만 ORM이 영속화하지는 않습니다:

```python
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@mapped_as_dataclass(reg)
class Data:
    __tablename__ = "data"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    status: Mapped[str]

    ctrl_one: Optional[str] = None
    ctrl_two: Optional[str] = None
```

위의 `Data` 인스턴스는 다음과 같이 만들 수 있습니다:

```python
d1 = Data(status="s1", ctrl_one="ctrl1", ctrl_two="ctrl2")
```

더 현실적인 예로는 데이터클래스의 `InitVar` 기능을 `__post_init__()` 기능과 함께 사용하여, 영속화할 데이터를 구성하는 데 쓰는 초기화 전용 필드를 받는 것이 있습니다. 아래 예에서 `User` 클래스는 `id`, `name`, `password_hash`를 매핑된 기능으로 선언하지만, 초기화 전용인 `password` 필드와 `repeat_password` 필드를 사용하여 사용자 생성 과정을 나타냅니다(참고: 이 예제를 실행하려면 `your_hash_function_here()` 함수를 [bcrypt](https://pypi.org/project/bcrypt/)나 [argon2-cffi](https://pypi.org/project/argon2-cffi/) 같은 서드파티 해시 함수로 바꾸세요):

```python
from dataclasses import InitVar
from typing import Optional

from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry

reg = registry()

@mapped_as_dataclass(reg)
class User:
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    name: Mapped[str]

    password: InitVar[str]
    repeat_password: InitVar[str]

    password_hash: Mapped[str] = mapped_column(init=False, nullable=False)

    def __post_init__(self, password: str, repeat_password: str):
        if password != repeat_password:
            raise ValueError("passwords do not match")

        self.password_hash = your_hash_function_here(password)
```

위의 객체는 `password`와 `repeat_password` 매개변수로 만들며, 이 매개변수는 `password_hash` 변수를 생성할 수 있도록 먼저 소비됩니다:

```python
>>> u1 = User(name="some_user", password="xyz", repeat_password="xyz")
>>> u1.password_hash
'$6$9ppc... (example hashed string....)'
```

버전 2.0.0rc1에서 변경: [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")나 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용할 때 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션을 포함하지 않는 필드를 둘 수 있습니다. 이런 필드는 `__allow_unmapped__` 클래스 어트리뷰트를 따로 지정하지 않아도 결과 데이터클래스의 일부로 취급되지만 매핑되지는 않습니다. 이전 2.0 베타 릴리스에서는 이 어트리뷰트의 목적이 레거시 ORM 타입 매핑이 계속 동작하도록 허용하는 것뿐이었는데도 이 어트리뷰트를 명시적으로 두어야 했습니다.

### Pydantic 같은 대체 데이터클래스 제공자와 통합하기

경고

Pydantic의 데이터클래스 계층은 추가적인 내부 변경 없이는 SQLAlchemy의 클래스 계측과 **완전히 호환되지 않으며**, 관련 컬렉션 같은 많은 기능이 올바르게 동작하지 않을 수 있습니다.

Pydantic 호환성이 필요하면 SQLAlchemy ORM 위에 Pydantic으로 만든 [SQLModel](https://sqlmodel.tiangolo.com) ORM을 고려하세요. 여기에는 이러한 비호환성을 **명시적으로 해결하는** 특별한 구현 세부 사항이 포함되어 있습니다.

SQLAlchemy의 [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 클래스, [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 메서드, [`mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") 함수는 선언적 매핑 과정이 클래스에 적용된 후 Python 표준 라이브러리의 `dataclasses.dataclass` 클래스 데코레이터를 직접 호출합니다. [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")가 클래스 키워드 인수로 받고 [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")도 받는 `dataclass_callable` 매개변수를 사용하면, 이 함수 호출을 Pydantic 같은 대체 데이터클래스 제공자의 것으로 바꿀 수 있습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass
from sqlalchemy.orm import registry

class Base(
    MappedAsDataclass,
    DeclarativeBase,
    dataclass_callable=pydantic.dataclasses.dataclass,
):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
```

위의 `User` 클래스는 Pydantic의 `pydantic.dataclasses.dataclasses` 콜러블을 사용하여 데이터클래스로 적용됩니다. 이 과정은 매핑된 클래스는 물론, [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 확장하거나 [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")가 직접 적용된 믹스인에서도 사용할 수 있습니다.

버전 2.0.4에 추가: [`MappedAsDataclass`](mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")와 [`registry.mapped_as_dataclass()`](mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")에 `dataclass_callable` 클래스 및 메서드 매개변수를 추가하고, Pydantic의 것처럼 더 엄격한 데이터클래스 함수를 수용하도록 일부 데이터클래스 내부 구조를 조정했습니다.

## 기존 데이터클래스에 ORM 매핑 적용하기 (레거시 데이터클래스 사용법)

Legacy Feature

여기서 설명하는 방식은 SQLAlchemy 2.0 계열의 새 기능인 [선언적 데이터클래스 매핑](#orm-declarative-native-dataclasses)로 대체되었습니다. 새 버전의 이 기능은 이 섹션에서 설명하는, 버전 1.4에서 처음 추가된 데이터클래스 지원을 바탕으로 합니다.

기존 데이터클래스를 매핑할 때는 SQLAlchemy의 “인라인” 선언적 지시어를 직접 사용할 수 없습니다. ORM 지시어는 다음 세 가지 기법 중 하나를 사용하여 할당합니다.

- “명령형 테이블을 사용하는 선언적 방식”에서는 클래스의 `__table__` 어트리뷰트에 할당한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 사용하여 매핑할 테이블 / 열을 정의합니다. 관계는 `__mapper_args__` 딕셔너리 안에 정의합니다. 클래스는 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 사용하여 매핑합니다. 예제는 아래 [명령형 테이블을 사용하는 선언적 방식으로 기존 데이터클래스 매핑하기](#orm-declarative-dataclasses-imperative-table)에 있습니다.
- 완전한 “선언적 방식”에서는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")처럼 선언적 방식으로 해석되는 지시어를 `dataclasses.field()` 구성 요소의 `.metadata` 딕셔너리에 추가하며, 선언적 과정이 거기서 이를 소비합니다. 클래스는 역시 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 사용하여 매핑합니다. 아래 [선언적 스타일 필드로 기존 데이터클래스 매핑하기](#orm-declarative-dataclasses-declarative-table)의 예제를 참고하세요.
- [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드를 사용하여 기존 데이터클래스에 “명령형” 매핑을 적용할 수 있으며, [명령형 매핑](mapping_styles.md#orm-imperative-mapping)에서 설명한 것과 정확히 같은 방식으로 매핑을 만듭니다. 이는 아래 [명령형 매핑으로 기존 데이터클래스 매핑하기](#orm-imperative-dataclasses)에서 보여 줍니다.

SQLAlchemy가 데이터클래스에 매핑을 적용하는 일반적인 과정은 보통 클래스의 경우와 같지만, 데이터클래스 선언 과정에 속했던 클래스 수준 어트리뷰트를 감지하여 런타임에 일반적인 SQLAlchemy ORM 매핑된 어트리뷰트로 바꾸는 작업도 포함합니다. 데이터클래스가 생성했을 `__init__` 메서드는 그대로 유지되며, `__eq__()`, `__repr__()` 등 데이터클래스가 생성하는 다른 모든 메서드도 마찬가지입니다.

### 명령형 테이블을 사용하는 선언적 방식으로 기존 데이터클래스 매핑하기

아래는 `@dataclass`와 [명령형 테이블을 사용하는 선언적 방식(하이브리드 선언적 방식)](declarative_tables.md#orm-imperative-table-configuration)을 사용하는 매핑의 예입니다. 완전한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 명시적으로 생성하여 `__table__` 어트리뷰트에 할당합니다. 인스턴스 필드는 일반적인 데이터클래스 구문으로 정의합니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 같은 추가 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 정의는 [`Mapper.properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 매개변수에 대응하는 `properties` 키 아래, [__mapper_args__](declarative_config.md#orm-declarative-mapper-options) 클래스 수준 딕셔너리에 넣습니다:

```python
from __future__ import annotations

from dataclasses import dataclass, field
from typing import List, Optional

from sqlalchemy import Column, ForeignKey, Integer, String, Table
from sqlalchemy.orm import registry, relationship

mapper_registry = registry()

@mapper_registry.mapped
@dataclass
class User:
    __table__ = Table(
        "user",
        mapper_registry.metadata,
        Column("id", Integer, primary_key=True),
        Column("name", String(50)),
        Column("fullname", String(50)),
        Column("nickname", String(12)),
    )
    id: int = field(init=False)
    name: Optional[str] = None
    fullname: Optional[str] = None
    nickname: Optional[str] = None
    addresses: List[Address] = field(default_factory=list)

    __mapper_args__ = {  # type: ignore
        "properties": {
            "addresses": relationship("Address"),
        }
    }

@mapper_registry.mapped
@dataclass
class Address:
    __table__ = Table(
        "address",
        mapper_registry.metadata,
        Column("id", Integer, primary_key=True),
        Column("user_id", Integer, ForeignKey("user.id")),
        Column("email_address", String(50)),
    )
    id: int = field(init=False)
    user_id: int = field(init=False)
    email_address: Optional[str] = None
```

위의 예에서 `User.id`, `Address.id`, `Address.user_id` 어트리뷰트는 `field(init=False)`로 정의되어 있습니다. 즉 이들에 대한 매개변수는 `__init__()` 메서드에 추가되지 않지만, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 플러시 중에 자동 증가나 다른 기본값 생성기에서 값을 얻은 후 이들을 설정할 수 있습니다. 생성자에서 명시적으로 지정할 수 있게 하려면 대신 기본값으로 `None`을 부여합니다.

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 별도로 선언하려면, `__mapper_args__` 딕셔너리 안에 지정하는 [`Mapper.properties`](mapping_api.md#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 딕셔너리 안에 직접 지정하여 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 생성자에 전달되게 해야 합니다. 이 방식의 대안은 다음 예에 있습니다.

경고

데이터클래스 `field()`를 선언하면서 `default`를 `init=False`와 함께 설정하면, 순수한 데이터클래스에서 예상하는 대로 동작하지 않습니다. SQLAlchemy 클래스 계측이 데이터클래스 생성 과정에서 클래스에 설정한 기본값을 대체하기 때문입니다. 대신 `default_factory`를 사용하세요. [선언적 데이터클래스 매핑](#orm-declarative-native-dataclasses)를 사용하면 이 조정이 자동으로 이루어집니다.

### 선언적 스타일 필드로 기존 데이터클래스 매핑하기

Legacy Feature

데이터클래스를 사용하는 선언적 매핑의 이 방식은 레거시로 간주해야 합니다. 계속 지원되지만, [선언적 데이터클래스 매핑](#orm-declarative-native-dataclasses)에서 자세히 설명하는 새 방식에 비해 이점을 제공할 가능성은 거의 없습니다.

**이 사용법에서는 mapped_column()이 지원되지 않는다**는 점에 유의하세요. `dataclasses.field()`의 `metadata` 필드 안에서 테이블 메타데이터를 선언할 때는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성 요소를 계속 사용해야 합니다.

완전한 선언적 방식에서는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 클래스 어트리뷰트로 선언해야 하는데, 데이터클래스를 사용하면 데이터클래스 수준의 어트리뷰트와 충돌하게 됩니다. 이 둘을 결합하는 방법은 `dataclass.field` 객체의 `metadata` 어트리뷰트를 활용하여 SQLAlchemy 고유의 매핑 정보를 제공하는 것입니다. 클래스가 `__sa_dataclass_metadata_key__` 어트리뷰트를 지정하면 선언적 방식은 이러한 매개변수의 추출을 지원합니다. 이는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 연관을 더 간결하게 나타내는 방법이기도 합니다:

```python
from __future__ import annotations

from dataclasses import dataclass, field
from typing import List

from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import registry, relationship

mapper_registry = registry()

@mapper_registry.mapped
@dataclass
class User:
    __tablename__ = "user"

    __sa_dataclass_metadata_key__ = "sa"
    id: int = field(init=False, metadata={"sa": Column(Integer, primary_key=True)})
    name: str = field(default=None, metadata={"sa": Column(String(50))})
    fullname: str = field(default=None, metadata={"sa": Column(String(50))})
    nickname: str = field(default=None, metadata={"sa": Column(String(12))})
    addresses: List[Address] = field(
        default_factory=list, metadata={"sa": relationship("Address")}
    )

@mapper_registry.mapped
@dataclass
class Address:
    __tablename__ = "address"
    __sa_dataclass_metadata_key__ = "sa"
    id: int = field(init=False, metadata={"sa": Column(Integer, primary_key=True)})
    user_id: int = field(init=False, metadata={"sa": Column(ForeignKey("user.id"))})
    email_address: str = field(default=None, metadata={"sa": Column(String(50))})
```

#### 기존 데이터클래스에 선언적 믹스인 사용하기

[믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel) 섹션에서는 선언적 믹스인 클래스를 소개합니다. 선언적 믹스인의 요구 사항 중 하나는 쉽게 복제할 수 없는 특정 구성 요소를 [`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 데코레이터를 사용하여 콜러블로 제공해야 한다는 것이며, [관계 믹스인하기](declarative_mixins.md#orm-declarative-mixins-relationships)의 예제가 그렇습니다:

```python
class RefTargetMixin:
    @declared_attr
    def target_id(cls) -> Mapped[int]:
        return mapped_column("target_id", ForeignKey("target.id"))

    @declared_attr
    def target(cls):
        return relationship("Target")
```

이 형식은 데이터클래스 `field()` 객체 안에서 람다를 사용하여 `field()` 안의 SQLAlchemy 구성 요소를 나타내는 방식으로 지원됩니다. 람다를 [`declared_attr()`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 감싸는 것은 선택 사항입니다. ORM 필드가 그 자체로 데이터클래스인 믹스인에서 오도록 위의 `User` 클래스를 만들고 싶다면 다음과 같은 형식이 됩니다:

```python
@dataclass
class UserMixin:
    __tablename__ = "user"

    __sa_dataclass_metadata_key__ = "sa"

    id: int = field(init=False, metadata={"sa": Column(Integer, primary_key=True)})

    addresses: List[Address] = field(
        default_factory=list, metadata={"sa": lambda: relationship("Address")}
    )

@dataclass
class AddressMixin:
    __tablename__ = "address"
    __sa_dataclass_metadata_key__ = "sa"
    id: int = field(init=False, metadata={"sa": Column(Integer, primary_key=True)})
    user_id: int = field(
        init=False, metadata={"sa": lambda: Column(ForeignKey("user.id"))}
    )
    email_address: str = field(default=None, metadata={"sa": Column(String(50))})

@mapper_registry.mapped
class User(UserMixin):
    pass

@mapper_registry.mapped
class Address(AddressMixin):
    pass
```

버전 1.4.2에 추가: “선언적 테이블을 사용하는 데이터클래스” 스타일 매핑 안에서 사용할 수 있도록, “declared attr” 스타일의 믹스인 어트리뷰트, 즉 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소와 외래 키 선언이 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대한 지원을 추가했습니다.

### 명령형 매핑으로 기존 데이터클래스 매핑하기

앞에서 설명했듯이 `@dataclass` 데코레이터로 데이터클래스가 된 클래스에 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 추가로 적용하여 선언적 스타일 매핑을 적용할 수 있습니다. [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 사용하는 대신 클래스를 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드에 전달할 수도 있습니다. 그러면 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구성을 클래스 자체에 클래스 변수로 정의하지 않고 함수에 명령형으로 전달할 수 있습니다:

```python
from __future__ import annotations

from dataclasses import dataclass
from dataclasses import field
from typing import List

from sqlalchemy import Column
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import MetaData
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy.orm import registry
from sqlalchemy.orm import relationship

mapper_registry = registry()

@dataclass
class User:
    id: int = field(init=False)
    name: str = None
    fullname: str = None
    nickname: str = None
    addresses: List[Address] = field(default_factory=list)

@dataclass
class Address:
    id: int = field(init=False)
    user_id: int = field(init=False)
    email_address: str = None

metadata_obj = MetaData()

user = Table(
    "user",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("fullname", String(50)),
    Column("nickname", String(12)),
)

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
        "addresses": relationship(Address, backref="user", order_by=address.c.id),
    },
)

mapper_registry.map_imperatively(Address, address)
```

이 매핑 스타일을 사용할 때도 [명령형 테이블을 사용하는 선언적 방식으로 기존 데이터클래스 매핑하기](#orm-declarative-dataclasses-imperative-table)에서 언급한 것과 같은 경고가 적용됩니다.

## 기존 attrs 클래스에 ORM 매핑 적용하기

경고

`attrs` 라이브러리는 SQLAlchemy의 지속적 통합 테스트에 포함되지 않으며, 어느 한쪽에서 비호환성이 도입되어 이 라이브러리와의 호환성이 예고 없이 바뀔 수 있습니다.

[attrs](https://pypi.org/project/attrs/) 라이브러리는 데이터클래스와 비슷한 기능을 제공하는 인기 있는 서드파티 라이브러리이며, 일반 데이터클래스에는 없는 많은 추가 기능을 제공합니다.

[attrs](https://pypi.org/project/attrs/)로 보강한 클래스는 `@define` 데코레이터를 사용합니다. 이 데코레이터는 클래스의 동작을 정의하는 어트리뷰트를 찾기 위해 클래스를 검색하는 과정을 시작하며, 찾은 어트리뷰트는 메서드, 문서, 애너테이션을 생성하는 데 사용됩니다.

SQLAlchemy ORM은 **명령형** 매핑을 사용하여 [attrs](https://pypi.org/project/attrs/) 클래스를 매핑하는 것을 지원합니다. 이 스타일의 일반적인 형식은 데이터클래스에 사용하는 [명령형 매핑으로 기존 데이터클래스 매핑하기](#orm-imperative-dataclasses) 매핑 형식과 동등합니다. 클래스 생성에는 `attrs`만 사용하고, ORM 매핑은 클래스 어트리뷰트를 검색하지 않고 나중에 적용합니다.

[attrs](https://pypi.org/project/attrs/)의 `@define` 데코레이터는 기본적으로 애너테이션이 지정된 클래스를 __slots__ 기반의 새 클래스로 바꾸며, 이는 지원되지 않습니다. 옛 스타일의 애너테이션 `@attr.s`나 `define(slots=False)`를 사용하면 클래스가 바뀌지 않습니다. 게다가 `attrs`는 데코레이터가 실행된 후 클래스에 바인딩된 자체 어트리뷰트를 제거하므로, SQLAlchemy의 매핑 과정이 아무 문제 없이 이 어트리뷰트를 넘겨받습니다. `@attr.s`와 `@define(slots=False)` 두 데코레이터 모두 SQLAlchemy와 함께 동작합니다.

버전 2.0에서 변경: SQLAlchemy와 `attrs`의 통합은 명령형 매핑 스타일, 즉 선언적 방식을 사용하지 않는 경우에만 동작합니다. ORM 애너테이션이 지정된 선언적 스타일의 도입은 `attrs`와 상호 호환되지 않습니다.

`attrs` 클래스를 먼저 만듭니다. SQLAlchemy ORM 매핑은 나중에 [`registry.map_imperatively()`](mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")를 사용하여 적용할 수 있습니다:

```python
from __future__ import annotations

from typing import List

from attrs import define
from sqlalchemy import Column
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import MetaData
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy.orm import registry
from sqlalchemy.orm import relationship

mapper_registry = registry()

@define(slots=False)
class User:
    id: int
    name: str
    fullname: str
    nickname: str
    addresses: List[Address]

@define(slots=False)
class Address:
    id: int
    user_id: int
    email_address: Optional[str]

metadata_obj = MetaData()

user = Table(
    "user",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("fullname", String(50)),
    Column("nickname", String(12)),
)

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
        "addresses": relationship(Address, backref="user", order_by=address.c.id),
    },
)

mapper_registry.map_imperatively(Address, address)
```
