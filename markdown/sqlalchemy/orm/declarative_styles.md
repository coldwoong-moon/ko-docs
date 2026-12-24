<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/declarative_styles.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 선언적 매핑 스타일

[선언적 매핑](mapping_styles.md#orm-declarative-mapping)에서 소개했듯이 **선언적 매핑**은 최신 SQLAlchemy에서 매핑을 구성하는 일반적인 방법입니다. 이 섹션에서는 선언적 매퍼 구성에 사용할 수 있는 형식의 개요를 제공합니다.

## 선언적 기반 클래스 사용하기

가장 일반적인 방법은 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스의 서브클래스를 만들어 “선언적 기반(Declarative Base)” 클래스를 생성하는 것입니다:

```python
from sqlalchemy.orm import DeclarativeBase

# declarative base class
class Base(DeclarativeBase):
    pass
```

기존 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 `registry`라는 클래스 변수로 할당하여 선언적 기반 클래스를 만들 수도 있습니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import registry

reg = registry()

# declarative base class
class Base(DeclarativeBase):
    registry = reg
```

버전 2.0에서 변경: [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스는 [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수와 [`registry.generate_base()`](mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드의 사용을 대체합니다. 슈퍼클래스 방식은 플러그인을 사용하지 않고 [**PEP 484**](https://peps.python.org/pep-0484/) 도구와 통합됩니다. 마이그레이션 안내는 [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing)을 참고하세요.

선언적 기반 클래스가 있으면 새로운 매핑된 클래스를 기반 클래스의 서브클래스로 선언합니다:

```python
from datetime import datetime
from typing import List
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import func
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    name: Mapped[str]
    fullname: Mapped[Optional[str]]
    nickname: Mapped[Optional[str]] = mapped_column(String(64))
    create_date: Mapped[datetime] = mapped_column(insert_default=func.now())

    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

class Address(Base):
    __tablename__ = "address"

    id = mapped_column(Integer, primary_key=True)
    user_id = mapped_column(ForeignKey("user.id"))
    email_address: Mapped[str]

    user: Mapped["User"] = relationship(back_populates="addresses")
```

위에서 `Base` 클래스는 매핑할 새 클래스의 기반 역할을 하며, 새로운 매핑된 클래스 `User`와 `Address`가 구성됩니다.

생성되는 각 서브클래스의 본문은 선언적 매핑 방식을 따르며, 이는 내부적으로 전체 매핑을 이루는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 모두 정의합니다.

더 보기

[선언적 방식의 테이블 구성](declarative_tables.md#orm-declarative-table-config-toplevel) - 생성할 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 구성 요소를 지정하는 방법을 설명하며, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소의 사용에 관한 참고 사항과 옵션, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 타입과의 상호작용 방식을 포함합니다.

[선언적 방식의 매퍼 구성](declarative_config.md#orm-declarative-mapper-config-toplevel) - [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성, SQL 표현식, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 매개변수를 비롯하여 선언적 방식 안에서 ORM 매퍼 구성의 다른 모든 측면을 설명합니다.

## 데코레이터를 사용한 선언적 매핑(선언적 기반 없음)

“선언적 기반” 클래스를 사용하는 대신, “고전적” 매핑과 비슷한 명령형 기법을 사용하거나 더 간결하게 데코레이터를 사용하여 클래스에 선언적 매핑을 명시적으로 적용할 수 있습니다. [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 함수는 계층이 없는 어떤 Python 클래스에도 적용할 수 있는 클래스 데코레이터입니다. 그 밖에는 Python 클래스를 일반적인 선언적 스타일로 구성합니다.

아래 예는 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스 대신 [`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터를 사용하여 앞 섹션과 똑같은 매핑을 설정합니다:

```python
from datetime import datetime
from typing import List
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import func
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry
from sqlalchemy.orm import relationship

mapper_registry = registry()

@mapper_registry.mapped
class User:
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    name: Mapped[str]
    fullname: Mapped[Optional[str]]
    nickname: Mapped[Optional[str]] = mapped_column(String(64))
    create_date: Mapped[datetime] = mapped_column(insert_default=func.now())

    addresses: Mapped[List["Address"]] = relationship(back_populates="user")

@mapper_registry.mapped
class Address:
    __tablename__ = "address"

    id = mapped_column(Integer, primary_key=True)
    user_id = mapped_column(ForeignKey("user.id"))
    email_address: Mapped[str]

    user: Mapped["User"] = relationship(back_populates="addresses")
```

위의 스타일을 사용하면 특정 클래스에 데코레이터를 직접 적용한 경우에**만** 그 클래스의 매핑이 진행됩니다. 상속 매핑([클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)에서 자세히 설명합니다)에서는 매핑할 각 서브클래스에 데코레이터를 적용해야 합니다:

```python
from sqlalchemy.orm import registry

mapper_registry = registry()

@mapper_registry.mapped
class Person:
    __tablename__ = "person"

    person_id = mapped_column(Integer, primary_key=True)
    type = mapped_column(String, nullable=False)

    __mapper_args__ = {
        "polymorphic_on": type,
        "polymorphic_identity": "person",
    }

@mapper_registry.mapped
class Employee(Person):
    __tablename__ = "employee"

    person_id = mapped_column(ForeignKey("person.person_id"), primary_key=True)

    __mapper_args__ = {
        "polymorphic_identity": "employee",
    }
```

[선언적 테이블](declarative_tables.md#orm-declarative-table)과 [명령형 테이블](declarative_tables.md#orm-imperative-table-configuration) 구성 스타일은 모두 선언적 매핑의 선언적 기반 스타일이나 데코레이터 스타일과 함께 사용할 수 있습니다.

데코레이터 형식의 매핑은 SQLAlchemy 선언적 매핑을 [dataclasses](https://docs.python.org/3/library/dataclasses.html) 및 [attrs](https://pypi.org/project/attrs/)와 같은 다른 클래스 계측 시스템과 결합할 때 유용합니다. 다만 SQLAlchemy 2.0에서는 선언적 기반 클래스에서도 데이터클래스 통합을 제공한다는 점에 유의하세요.
