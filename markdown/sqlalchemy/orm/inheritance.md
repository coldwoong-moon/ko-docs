<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/inheritance.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 클래스 상속 계층 매핑하기

SQLAlchemy는 세 가지 형태의 상속을 지원합니다.

- **단일 테이블 상속** – 여러 타입의 클래스를 하나의 테이블로 나타냅니다.
- **구체 테이블 상속** – 각 타입의 클래스를 독립된 테이블로 나타냅니다.
- **조인된 테이블 상속** – 클래스 계층을 종속 테이블로 나눕니다. 각 클래스는 그 클래스에 국한된 어트리뷰트만 포함하는 자체 테이블로 나타냅니다.

가장 흔한 상속 형태는 단일 테이블과 조인된 테이블이며, 구체 상속은 구성하기가 더 까다롭습니다.

매퍼를 상속 관계로 구성하면 SQLAlchemy는 요소를 [다형적으로](../glossary.md#term-polymorphically) 로드할 수 있습니다. 즉 하나의 쿼리가 여러 타입의 객체를 반환할 수 있습니다.

더 보기

[상속 매핑에 대한 SELECT 문 작성하기](queryguide/inheritance.md#loading-joined-inheritance) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

[상속 매핑 레시피](examples.md#examples-inheritance) - 조인된 상속, 단일 상속, 구체 상속의 완전한 예제입니다.

## 조인된 테이블 상속

조인된 테이블 상속에서는 클래스 계층의 각 클래스를 별개의 테이블로 나타냅니다. 계층의 특정 서브클래스를 쿼리하면 상속 경로에 있는 모든 테이블을 따라 SQL JOIN으로 렌더링됩니다. 쿼리한 클래스가 기반 클래스이면 대신 기반 테이블을 쿼리하며, 다른 테이블을 동시에 포함하거나 하위 테이블 고유의 어트리뷰트를 나중에 로드하게 하는 옵션이 있습니다.

모든 경우에 주어진 행에 대해 최종적으로 인스턴스화할 클래스는 기반 클래스에 정의된 [판별자](../glossary.md#term-discriminator) 열이나 SQL 표현식이 결정하며, 이는 특정 서브클래스와 연관된 스칼라 값을 제공합니다.

조인된 상속 계층의 기반 클래스는 다형성 판별자 열과, 선택적으로 기반 클래스 자체의 다형성 식별자를 나타내는 추가 인수로 구성합니다:

```python
from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

    def __repr__(self):
        return f"{self.__class__.__name__}({self.name!r})"
```

위의 예에서 판별자는 [`Mapper.polymorphic_on`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수로 구성한 `type` 열입니다. 이 매개변수는 사용할 매핑된 어트리뷰트의 문자열 이름이나, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소 같은 열 표현식 객체로 지정하는 열 지향 표현식을 받습니다.

판별자 열은 행 안에 나타난 객체의 타입을 나타내는 값을 저장합니다. 열은 어떤 데이터 타입이든 될 수 있지만 문자열과 정수가 가장 흔합니다. 데이터베이스의 특정 행에 대해 이 열에 적용할 실제 데이터 값은 아래에서 설명하는 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수로 지정합니다.

다형성 판별자 표현식이 엄격하게 필요한 것은 아니지만, 다형성 로딩을 원한다면 필요합니다. 기반 테이블에 열을 설정하는 것이 이를 구현하는 가장 쉬운 방법이지만, 매우 정교한 상속 매핑에서는 CASE 표현식 같은 SQL 표현식을 다형성 판별자로 사용할 수 있습니다.

참고

현재 **전체 상속 계층에 판별자 열이나 SQL 표현식을 하나만 구성할 수 있으며**, 보통 계층에서 가장 기반이 되는 클래스에 구성합니다. “연쇄적인” 다형성 판별자 표현식은 아직 지원되지 않습니다.

다음으로 `Employee`의 서브클래스 `Engineer`와 `Manager`를 정의합니다. 각각은 자신이 나타내는 서브클래스 고유의 어트리뷰트를 나타내는 열을 포함합니다. 각 테이블에는 부모 테이블에 대한 외래 키 참조는 물론 기본 키 열(하나 이상)도 있어야 합니다:

```python
class Engineer(Employee):
    __tablename__ = "engineer"
    id: Mapped[int] = mapped_column(ForeignKey("employee.id"), primary_key=True)
    engineer_name: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }

class Manager(Employee):
    __tablename__ = "manager"
    id: Mapped[int] = mapped_column(ForeignKey("employee.id"), primary_key=True)
    manager_name: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }
```

위의 예에서 각 매핑은 매퍼 인수 안에 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수를 지정합니다. 이 값은 기반 매퍼에 설정한 [`Mapper.polymorphic_on`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수가 지정한 열을 채웁니다. [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수는 전체 계층의 각 매핑된 클래스마다 고유해야 하고, 매핑된 클래스마다 “식별자”는 하나만 있어야 합니다. 위에서 언급했듯이 일부 서브클래스가 두 번째 식별자를 도입하는 “연쇄적인” 식별자는 지원되지 않습니다.

ORM은 행을 다형적으로 로드할 때 행이 어떤 클래스에 속하는지 결정하기 위해 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper")로 설정한 값을 사용합니다. 위의 예에서 `Employee`를 나타내는 모든 행은 `type` 열에 `'employee'` 값을 가지며, 마찬가지로 모든 `Engineer`는 `'engineer'` 값을, 각 `Manager`는 `'manager'` 값을 받습니다. 상속 매핑이 조인된 테이블 상속처럼 서브클래스에 별개의 조인된 테이블을 사용하든, 단일 테이블 상속처럼 하나의 테이블을 사용하든, 이 값은 영속화되어 쿼리할 때 ORM이 사용할 수 있어야 합니다. [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 매개변수는 구체 테이블 상속에도 적용되지만 실제로 영속화되지는 않습니다. 자세한 내용은 뒤의 [구체 테이블 상속](#concrete-inheritance) 섹션을 참고하세요.

다형성 설정에서는 외래 키 제약 조건을 기본 키 자체와 같은 열에 설정하는 것이 가장 흔하지만 반드시 그래야 하는 것은 아닙니다. 기본 키와 구별되는 열이 외래 키를 통해 부모를 참조하게 할 수도 있습니다. 기반 테이블에서 서브클래스로의 JOIN을 구성하는 방식도 직접 사용자 정의할 수 있지만 그럴 필요는 거의 없습니다.

조인된 상속의 기본 키

조인된 테이블 상속 구성의 자연스러운 효과 중 하나는 매핑된 객체의 식별자를 기반 테이블의 행만으로 완전히 결정할 수 있다는 것입니다. 이는 분명한 이점이 있으므로, SQLAlchemy는 항상 조인된 상속 클래스의 기본 키 열을 기반 테이블의 것만으로 간주합니다. 다시 말해 `engineer` 테이블과 `manager` 테이블의 `id` 열은 `Engineer`나 `Manager` 객체를 찾는 데 사용하지 않으며 `employee.id`의 값만 고려합니다. 물론 `engineer.id`와 `manager.id`는 패턴 전체가 올바르게 동작하는 데 여전히 필수적입니다. 문 안에서 부모 행이 결정된 후 조인된 행을 찾는 데 사용되기 때문입니다.

조인된 상속 매핑이 완료되면 `Employee`에 대한 쿼리는 `Employee`, `Engineer`, `Manager` 객체의 조합을 반환합니다. 새로 저장된 `Engineer`, `Manager`, `Employee` 객체는 `employee.type` 열을 올바른 “판별자” 값, 이 경우 적절하게 `"engineer"`, `"manager"`, `"employee"`로 자동으로 채웁니다.

### 조인된 상속의 관계

관계는 조인된 테이블 상속에서 완전히 지원됩니다. 조인된 상속 클래스와 관련된 관계는 계층에서 외래 키 제약 조건에도 대응하는 클래스를 대상으로 해야 합니다. 아래에서는 `employee` 테이블에 `company` 테이블을 다시 참조하는 외래 키 제약 조건이 있으므로 `Company`와 `Employee` 사이에 관계를 설정합니다:

```python
from __future__ import annotations

from sqlalchemy.orm import relationship

class Company(Base):
    __tablename__ = "company"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    employees: Mapped[List[Employee]] = relationship(back_populates="company")

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]
    company_id: Mapped[int] = mapped_column(ForeignKey("company.id"))
    company: Mapped[Company] = relationship(back_populates="employees")

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

class Manager(Employee): ...

class Engineer(Employee): ...
```

외래 키 제약 조건이 서브클래스에 대응하는 테이블에 있으면 관계는 대신 그 서브클래스를 대상으로 해야 합니다. 아래 예에서는 `manager`에서 `company`로의 외래 키 제약 조건이 있으므로 `Manager` 클래스와 `Company` 클래스 사이에 관계를 설정합니다:

```python
class Company(Base):
    __tablename__ = "company"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    managers: Mapped[List[Manager]] = relationship(back_populates="company")

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

class Manager(Employee):
    __tablename__ = "manager"
    id: Mapped[int] = mapped_column(ForeignKey("employee.id"), primary_key=True)
    manager_name: Mapped[str]

    company_id: Mapped[int] = mapped_column(ForeignKey("company.id"))
    company: Mapped[Company] = relationship(back_populates="managers")

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }

class Engineer(Employee): ...
```

위에서 `Manager` 클래스에는 `Manager.company` 어트리뷰트가 있고, `Company`에는 항상 `employee` 테이블과 `manager` 테이블을 함께 조인한 것을 대상으로 로드하는 `Company.managers` 어트리뷰트가 있습니다.

### 조인된 상속 매핑 로드하기

매퍼 구성 시점과 쿼리 시점 모두에서 쿼리할 테이블을 구성하는 방법을 포함한 상속 로딩 기법의 배경 설명은 [상속 매핑에 대한 SELECT 문 작성하기](queryguide/inheritance.md#inheritance-loading-toplevel) 섹션을 참고하세요.

## 단일 테이블 상속

단일 테이블 상속은 모든 서브클래스의 모든 어트리뷰트를 하나의 테이블 안에 나타냅니다. 고유한 어트리뷰트가 있는 특정 서브클래스는 이를 테이블의 열에 영속화하며, 행이 다른 종류의 객체를 참조하면 그 열은 NULL이 됩니다.

계층의 특정 서브클래스를 쿼리하면 기반 테이블에 대한 SELECT로 렌더링되며, 판별자 열이나 표현식에 특정 값이 있는 행으로 제한하는 WHERE 절이 포함됩니다.

단일 테이블 상속은 조인된 테이블 상속에 비해 단순하다는 장점이 있습니다. 나타낸 모든 클래스의 객체를 로드하는 데 테이블이 하나만 관련되면 되므로 쿼리가 훨씬 효율적입니다.

단일 테이블 상속 구성은 조인된 테이블 상속과 매우 비슷해 보이지만 기반 클래스만 `__tablename__`을 지정합니다. 클래스를 서로 구별할 수 있도록 기반 테이블에 판별자 열도 필요합니다.

서브클래스가 모든 어트리뷰트에 대해 기반 테이블을 공유하더라도, 선언적 방식을 사용할 때 서브클래스에 [`mapped_column`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체를 지정하여 열이 그 서브클래스에만 매핑됨을 나타낼 수 있습니다. [`mapped_column`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 같은 기반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 적용됩니다:

```python
class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_on": "type",
        "polymorphic_identity": "employee",
    }

class Manager(Employee):
    manager_data: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }

class Engineer(Employee):
    engineer_info: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }
```

파생 클래스 Manager와 Engineer의 매퍼는 `__tablename__`을 생략하여 자체 매핑된 테이블이 없음을 나타낸다는 점에 유의하세요. 또한 `nullable=True`가 있는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 지시어가 포함되어 있습니다. 이 클래스들에 선언된 Python 타입은 `Optional[]`을 포함하지 않으므로 열은 보통 `NOT NULL`로 매핑되는데, 이 열은 그 특정 서브클래스에 대응하는 행에 대해서만 채워질 것으로 예상되므로 적절하지 않기 때문입니다.

### `use_existing_column`으로 열 충돌 해결하기

앞 섹션에서 `manager_name` 열과 `engineer_info` 열은 자체 테이블이 없는 서브클래스에 선언된 결과 “위로 이동하여” `Employee.__table__`에 적용된다는 점에 유의하세요. 아래와 같이 두 서브클래스가 *같은* 열을 지정하려고 할 때 까다로운 경우가 생깁니다:

```python
from datetime import datetime

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_on": "type",
        "polymorphic_identity": "employee",
    }

class Engineer(Employee):
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }
    start_date: Mapped[datetime] = mapped_column(nullable=True)

class Manager(Employee):
    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }
    start_date: Mapped[datetime] = mapped_column(nullable=True)
```

위에서 `Engineer`와 `Manager` 모두에 선언된 `start_date` 열은 오류를 일으킵니다.

```text
sqlalchemy.exc.ArgumentError: Column 'start_date' on class Manager conflicts
with existing column 'employee.start_date'.  If using Declarative,
consider using the use_existing_column parameter of mapped_column() to
resolve conflicts.
```

위의 시나리오는 선언적 매핑 시스템에 모호성을 가져오며, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 [`mapped_column.use_existing_column`](mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column") 매개변수를 사용하여 해결할 수 있습니다. 이 매개변수는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 상속하는 슈퍼클래스를 살펴보고 열이 이미 있으면 이미 매핑된 열을 사용하며, 없으면 새 열을 매핑하도록 지시합니다:

```python
from sqlalchemy import DateTime

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_on": "type",
        "polymorphic_identity": "employee",
    }

class Engineer(Employee):
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }

    start_date: Mapped[datetime] = mapped_column(
        nullable=True, use_existing_column=True
    )

class Manager(Employee):
    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }

    start_date: Mapped[datetime] = mapped_column(
        nullable=True, use_existing_column=True
    )
```

위에서 `Manager`를 매핑할 때 `start_date` 열은 이미 `Engineer` 매핑이 제공하여 `Employee` 클래스에 있습니다. [`mapped_column.use_existing_column`](mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column") 매개변수는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 먼저 `Employee`의 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 요청된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 찾고, 있으면 그 기존 매핑을 유지해야 함을 나타냅니다. 없으면 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 열을 평소처럼 매핑하여 `Employee` 슈퍼클래스가 참조하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 열 중 하나로 추가합니다.

참고

[`mapped_column.use_existing_column`](mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column")이 적용되고 열이 이미 있으면, [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 주어진 추가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 수준 인수는 조용히 무시됩니다(이는 데이터클래스 인수에는 적용되지 않습니다. 다음 팁을 참고하세요). 따라서 [`mapped_column.insert_default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")와 [`mapped_column.nullable`](mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column") 같은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 수준 인수를 각 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에서 일치하게 유지하는 것이 보통 좋으며, 아래에서 더 보여 주는 믹스인은 이를 자동으로 달성합니다.

팁

[선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)를 사용할 때 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용하더라도 [`mapped_column.default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")로 설정한 데이터클래스 기본값은 여전히 INSERT에 적용됩니다. 각 서브클래스는 자체 데이터클래스 기본값을 독립적으로 유지합니다. 따라서 위에서 `Engineer`와 `Manager`가 각각 `start_date`에 서로 다른 [`mapped_column.default`](mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")를 설정했다면, 둘이 하나의 `start_date` 열을 공유하더라도 `Engineer` 객체는 `Engineer`의 기본값을 INSERT하고 `Manager` 객체는 `Manager`의 기본값을 INSERT합니다.

버전 2.1.7에서 변경: [`mapped_column.use_existing_column`](mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column")이 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 매핑할 때 데이터클래스 기본값을 INSERT 문에 전달하는 시스템이 강화되었습니다. 이로써 서브클래스의 데이터클래스 기본값이 영속화되지 않던 이전 2.1 릴리스의 회귀와, 명시적으로 `None`으로 설정한 어트리뷰트가 서브클래스의 데이터클래스 기본값 대신 슈퍼클래스 열의 기본값을 받던 2.0 계열의 오랜 문제가 수정되었습니다.

버전 2.0.0b4에 추가: - Added [`mapped_column.use_existing_column`](mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column"),
which provides a 2.0-compatible means of mapping a column on an inheriting
subclass conditionally. The previous approach which combines
[`declared_attr`](mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") with a lookup on the parent `.__table__`
continues to function as well, but lacks [**PEP 484**](https://peps.python.org/pep-0484/) typing support.

믹스인 클래스([믹스인으로 매핑된 계층 구성하기](declarative_mixins.md#orm-mixins-toplevel) 참고)에도 비슷한 개념을 사용하여, 재사용 가능한 믹스인 클래스에서 특정한 일련의 열 및/또는 다른 매핑된 어트리뷰트를 정의할 수 있습니다:

```python
class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_on": type,
        "polymorphic_identity": "employee",
    }

class HasStartDate:
    start_date: Mapped[datetime] = mapped_column(
        nullable=True, use_existing_column=True
    )

class Engineer(HasStartDate, Employee):
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }

class Manager(HasStartDate, Employee):
    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }
```

### 단일 테이블 상속의 관계

관계는 단일 테이블 상속에서 완전히 지원됩니다. 구성은 조인된 상속과 같은 방식으로 합니다. 외래 키 어트리뷰트는 관계의 “외래” 쪽과 같은 클래스에 있어야 합니다:

```python
class Company(Base):
    __tablename__ = "company"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    employees: Mapped[List[Employee]] = relationship(back_populates="company")

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]
    company_id: Mapped[int] = mapped_column(ForeignKey("company.id"))
    company: Mapped[Company] = relationship(back_populates="employees")

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

class Manager(Employee):
    manager_data: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }

class Engineer(Employee):
    engineer_info: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }
```

또한 조인된 상속의 경우와 마찬가지로 특정 서브클래스와 관련된 관계를 만들 수 있습니다. 쿼리하면 SELECT 문에 클래스 선택을 해당 서브클래스로 제한하는 WHERE 절이 포함됩니다:

```python
class Company(Base):
    __tablename__ = "company"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    managers: Mapped[List[Manager]] = relationship(back_populates="company")

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

class Manager(Employee):
    manager_name: Mapped[str] = mapped_column(nullable=True)

    company_id: Mapped[int] = mapped_column(ForeignKey("company.id"))
    company: Mapped[Company] = relationship(back_populates="managers")

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }

class Engineer(Employee):
    engineer_info: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }
```

위에서 `Manager` 클래스에는 `Manager.company` 어트리뷰트가 있고, `Company`에는 `type = 'manager'`인 행으로 제한하는 추가 WHERE 절과 함께 항상 `employee`를 대상으로 로드하는 `Company.managers` 어트리뷰트가 있습니다.

### `polymorphic_abstract`로 더 깊은 계층 만들기

버전 2.0에 추가.

어떤 종류의 상속 계층을 만들든, 매핑된 클래스에 `True`로 설정한 [`Mapper.polymorphic_abstract`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_abstract "sqlalchemy.orm.Mapper") 매개변수를 포함할 수 있습니다. 이는 클래스를 평소처럼 매핑해야 하지만 직접 인스턴스화할 것으로 예상하지 않으며 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper")를 포함하지 않음을 나타냅니다. 그런 다음 이 매핑된 클래스의 서브클래스를 선언할 수 있으며, 이 서브클래스는 자체적으로 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper")를 포함할 수 있으므로 평소처럼 사용할 수 있습니다. 이렇게 하면 쿼리와 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 선언 모두에서, 계층 안에서 “추상”으로 간주되는 공통 기반 클래스로 일련의 서브클래스를 한꺼번에 참조할 수 있습니다. 이 사용법은 선언적 방식의 [__abstract__](declarative_config.md#declarative-abstract) 어트리뷰트를 사용하는 것과 다릅니다. 후자는 대상 클래스를 완전히 매핑하지 않은 상태로 두므로 그 자체를 매핑된 클래스로 사용할 수 없습니다. [`Mapper.polymorphic_abstract`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_abstract "sqlalchemy.orm.Mapper")는 동시에 여러 수준을 포함하여 계층의 어느 수준에 있는 어떤 클래스에든 적용할 수 있습니다.

예를 들어 `Manager`와 `Principal`을 모두 슈퍼클래스 `Executive`로 분류하고, `Engineer`와 `Sysadmin`을 슈퍼클래스 `Technologist`로 분류한다고 가정합니다. `Executive`와 `Technologist`는 절대 인스턴스화되지 않으므로 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper")가 없습니다. 이 클래스들은 다음과 같이 [`Mapper.polymorphic_abstract`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_abstract "sqlalchemy.orm.Mapper")를 사용하여 구성할 수 있습니다:

```python
class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": "type",
    }

class Executive(Employee):
    """An executive of the company"""

    executive_background: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {"polymorphic_abstract": True}

class Technologist(Employee):
    """An employee who works with technology"""

    competencies: Mapped[str] = mapped_column(nullable=True)

    __mapper_args__ = {"polymorphic_abstract": True}

class Manager(Executive):
    """a manager"""

    __mapper_args__ = {"polymorphic_identity": "manager"}

class Principal(Executive):
    """a principal of the company"""

    __mapper_args__ = {"polymorphic_identity": "principal"}

class Engineer(Technologist):
    """an engineer"""

    __mapper_args__ = {"polymorphic_identity": "engineer"}

class SysAdmin(Technologist):
    """a systems administrator"""

    __mapper_args__ = {"polymorphic_identity": "sysadmin"}
```

위의 예에서 새 클래스 `Technologist`와 `Executive`는 일반적인 매핑된 클래스이며, 슈퍼클래스에 추가할 새 열 `executive_background`와 `competencies`도 나타냅니다. 그러나 둘 다 [`Mapper.polymorphic_identity`](mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_identity "sqlalchemy.orm.Mapper") 설정이 없습니다. `Technologist`나 `Executive`가 직접 인스턴스화될 것으로 예상하지 않기 때문입니다. 항상 `Manager`, `Principal`, `Engineer`, `SysAdmin` 중 하나일 것입니다. 하지만 `Principal` 역할과 `Technologist` 역할을 쿼리할 수 있고, 이들을 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 대상으로 삼을 수도 있습니다. 아래 예는 `Technologist` 객체에 대한 SELECT 문을 보여 줍니다.

```python+sql
session.scalars(select(Technologist)).all()
SELECT employee.id, employee.name, employee.type, employee.competencies
FROM employee
WHERE employee.type IN (?, ?)
[...] ('engineer', 'sysadmin')
```

`Technologist`와 `Executive` 추상 매핑된 클래스는 다른 매핑된 클래스처럼 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매핑의 대상으로도 삼을 수 있습니다. 위의 예를 확장하여 별도의 컬렉션 `Company.technologists`와 `Company.principals`가 있는 `Company`를 포함할 수 있습니다:

```python
class Company(Base):
    __tablename__ = "company"
    id = Column(Integer, primary_key=True)

    executives: Mapped[List[Executive]] = relationship()
    technologists: Mapped[List[Technologist]] = relationship()

class Employee(Base):
    __tablename__ = "employee"
    id: Mapped[int] = mapped_column(primary_key=True)

    # foreign key to "company.id" is added
    company_id: Mapped[int] = mapped_column(ForeignKey("company.id"))

    # rest of mapping is the same
    name: Mapped[str]
    type: Mapped[str]

    __mapper_args__ = {
        "polymorphic_on": "type",
    }

# Executive, Technologist, Manager, Principal, Engineer, SysAdmin
# classes from previous example would follow here unchanged
```

위의 매핑을 사용하면 `Company.technologists`와 `Company.executives` 각각에 조인과 관계 로딩 기법을 사용할 수 있습니다.

```python+sql
session.scalars(
    select(Company)
    .join(Company.technologists)
    .where(Technologist.competency.ilike("%java%"))
    .options(selectinload(Company.executives))
).all()
SELECT company.id
FROM company JOIN employee ON company.id = employee.company_id AND employee.type IN (?, ?)
WHERE lower(employee.competencies) LIKE lower(?)
[...] ('engineer', 'sysadmin', '%java%')

SELECT employee.company_id AS employee_company_id, employee.id AS employee_id,
employee.name AS employee_name, employee.type AS employee_type,
employee.executive_background AS employee_executive_background
FROM employee
WHERE employee.company_id IN (?) AND employee.type IN (?, ?)
[...] (1, 'manager', 'principal')
```

더 보기

[__abstract__](declarative_config.md#declarative-abstract) - 매핑된 슈퍼클래스를 확장하면서도 선언적 클래스를 계층 안에서 완전히 매핑하지 않을 수 있게 하는 선언적 매개변수입니다.

### 단일 상속 매핑 로드하기

단일 테이블 상속의 로딩 기법은 조인된 테이블 상속에 사용하는 것과 대부분 같으며, 이 두 매핑 유형 사이에 높은 수준의 추상화가 제공되므로 둘 사이를 쉽게 전환하거나 하나의 계층에서 섞어 쓸 수 있습니다(단일 상속할 서브클래스에서 `__tablename__`을 생략하기만 하면 됩니다). 매퍼 구성 시점과 쿼리 시점 모두에서 쿼리할 클래스를 구성하는 방법을 포함한 상속 로딩 기법의 문서는 [상속 매핑에 대한 SELECT 문 작성하기](queryguide/inheritance.md#inheritance-loading-toplevel) 섹션과 [단일 상속 매핑에 대한 SELECT 문](queryguide/inheritance.md#loading-single-inheritance) 섹션을 참고하세요.

## 구체 테이블 상속

구체 상속은 각 서브클래스를 별개의 자체 테이블에 매핑하며, 각 테이블은 그 클래스의 인스턴스를 만드는 데 필요한 모든 열을 포함합니다. 구체 상속 구성은 기본적으로 비다형적으로 쿼리합니다. 특정 클래스에 대한 쿼리는 그 클래스의 테이블만 쿼리하고 그 클래스의 인스턴스만 반환합니다. 구체 클래스의 다형성 로딩은 보통 모든 테이블의 UNION으로 만들어지는 특수한 SELECT를 매퍼 안에 구성하여 활성화합니다.

경고

구체 테이블 상속은 조인된 테이블 상속이나 단일 테이블 상속보다 **훨씬 복잡하며**, 특히 관계, 즉시 로딩, 다형성 로딩과 함께 사용하는 것과 관련하여 **기능이 훨씬 제한됩니다**. 다형적으로 사용하면 단순한 조인만큼 성능이 좋지 않은, UNION이 있는 **매우 큰 쿼리**를 만듭니다. 관계 로딩과 다형성 로딩의 유연성이 필요하다면 가능한 한 조인된 테이블 상속이나 단일 테이블 상속을 사용할 것을 강력히 권장합니다. 다형성 로딩이 필요하지 않다면, 각 클래스가 자체 테이블을 완전히 참조하는 경우 상속하지 않는 일반 매핑을 사용할 수 있습니다.

조인된 테이블 상속과 단일 테이블 상속은 “다형성” 로딩에 능숙하지만 구체 상속에서는 더 어색합니다. 이런 이유로 구체 상속은 **다형성 로딩이 필요하지 않을 때** 더 적합합니다. 구체 상속 클래스와 관련된 관계를 설정하는 것도 더 어색합니다.

클래스가 구체 상속을 사용하도록 설정하려면 `__mapper_args__` 안에 [`Mapper.concrete`](mapping_api.md#sqlalchemy.orm.Mapper.params.concrete "sqlalchemy.orm.Mapper") 매개변수를 추가합니다. 이는 선언적 방식과 매핑 모두에 슈퍼클래스 테이블을 매핑의 일부로 간주해서는 안 됨을 나타냅니다:

```python
class Employee(Base):
    __tablename__ = "employee"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))

class Manager(Employee):
    __tablename__ = "manager"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(50))

    __mapper_args__ = {
        "concrete": True,
    }

class Engineer(Employee):
    __tablename__ = "engineer"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(50))

    __mapper_args__ = {
        "concrete": True,
    }
```

두 가지 중요한 점에 유의해야 합니다.

- 이름이 같은 열이라도 각 서브클래스에 **모든 열을 명시적으로 정의해야 합니다**. 여기서 `Employee.name` 같은 열은 `Manager`나 `Engineer`가 매핑한 테이블로 복사되지 **않습니다**.
- `Engineer` 클래스와 `Manager` 클래스는 `Employee`와 상속 관계로 매핑되지만 여전히 **다형성 로딩을 포함하지 않습니다**. 즉 `Employee` 객체를 쿼리하면 `manager` 테이블과 `engineer` 테이블은 전혀 쿼리되지 않습니다.

### 구체 다형성 로딩 구성

구체 상속에서 다형성 로딩을 사용하려면 다형성 로딩을 해야 하는 각 기반 클래스에 특수한 SELECT를 구성해야 합니다. 이 SELECT는 매핑된 모든 테이블에 개별적으로 접근할 수 있어야 하며, 보통 SQLAlchemy 도우미 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")으로 생성하는 UNION 문입니다.

[상속 매핑에 대한 SELECT 문 작성하기](queryguide/inheritance.md#inheritance-loading-toplevel)에서 설명한 것처럼, 모든 유형의 매퍼 상속 구성은 [`Mapper.with_polymorphic`](mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 인수를 사용하여 기본적으로 특수한 selectable에서 로드하도록 구성할 수 있습니다. 현재 공개 API에서는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 처음 생성될 때 이 인수를 설정해야 합니다.

그러나 선언적 방식에서는 매퍼와 매핑되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 모두 매핑된 클래스가 정의되는 순간에 한꺼번에 만들어집니다. 즉 서브클래스에 대응하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 아직 정의되지 않았으므로 [`Mapper.with_polymorphic`](mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 인수를 아직 제공할 수 없습니다.

이 순환을 해결하는 몇 가지 전략이 있지만, 선언적 방식은 배후에서 이 문제를 처리하는 도우미 클래스 [`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")와 [`AbstractConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 제공합니다.

[`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")를 사용하면 다른 형태의 상속 매핑과 거의 같은 방식으로 구체 매핑을 설정할 수 있습니다:

```python
from sqlalchemy.ext.declarative import ConcreteBase
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class Employee(ConcreteBase, Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "concrete": True,
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(40))

    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(40))

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }
```

위에서 선언적 방식은 매퍼 “초기화” 시점에 `Employee` 클래스의 다형성 selectable을 설정합니다. 이는 다른 종속 매퍼를 해석하는 매퍼의 후기 구성 단계입니다. [`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase") 도우미는 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union") 함수를 사용하여 다른 모든 클래스가 설정된 후 구체 매핑된 모든 테이블의 UNION을 만든 다음, 이미 존재하는 기반 클래스 매퍼로 이 문을 구성합니다.

선택할 때 다형성 union은 다음과 같은 쿼리를 만듭니다.

```python+sql
session.scalars(select(Employee)).all()
SELECT
    pjoin.id,
    pjoin.name,
    pjoin.type,
    pjoin.manager_data,
    pjoin.engineer_info
FROM (
    SELECT
        employee.id AS id,
        employee.name AS name,
        CAST(NULL AS VARCHAR(40)) AS manager_data,
        CAST(NULL AS VARCHAR(40)) AS engineer_info,
        'employee' AS type
    FROM employee
    UNION ALL
    SELECT
        manager.id AS id,
        manager.name AS name,
        manager.manager_data AS manager_data,
        CAST(NULL AS VARCHAR(40)) AS engineer_info,
        'manager' AS type
    FROM manager
    UNION ALL
    SELECT
        engineer.id AS id,
        engineer.name AS name,
        CAST(NULL AS VARCHAR(40)) AS manager_data,
        engineer.engineer_info AS engineer_info,
        'engineer' AS type
    FROM engineer
) AS pjoin
```

위의 UNION 쿼리는 특정 서브클래스의 구성원이 아닌 열을 수용하기 위해 각 하위 테이블에 “NULL” 열을 만들어 넣어야 합니다.

더 보기

[`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")

### 추상 구체 클래스

지금까지 보여 준 구체 매핑은 서브클래스와 기반 클래스가 모두 개별 테이블에 매핑된 것을 보여 줍니다. 구체 상속의 사용 사례에서는 기반 클래스가 데이터베이스에 나타나지 않고 서브클래스만 나타나는 것이 흔합니다. 다시 말해 기반 클래스는 “추상”입니다.

보통 서로 다른 두 서브클래스를 개별 테이블에 매핑하고 기반 클래스는 매핑하지 않은 채로 두고 싶다면 매우 쉽게 할 수 있습니다. 선언적 방식을 사용할 때는 `__abstract__` 표시자로 기반 클래스를 선언하기만 하면 됩니다:

```python
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class Employee(Base):
    __abstract__ = True

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(40))

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(40))
```

위에서는 실제로 SQLAlchemy의 상속 매핑 기능을 사용하지 않습니다. `Manager`와 `Engineer`의 인스턴스를 평소처럼 로드하고 영속화할 수 있습니다. 그러나 **다형적으로 쿼리**해야 할 때, 즉 `select(Employee)`를 내보내고 `Manager` 인스턴스와 `Engineer` 인스턴스의 컬렉션을 받고 싶을 때는 상황이 달라집니다. 이는 다시 구체 상속의 영역으로 이어지며, 이를 위해서는 `Employee`에 대한 특수한 매퍼를 만들어야 합니다.

다형성 로딩이 가능한 “추상” 기반을 보여 주도록 구체 상속 예제를 수정하면, `engineer` 테이블과 `manager` 테이블만 있고 `employee` 테이블은 없습니다. 하지만 `Employee` 매퍼는 [`Mapper.with_polymorphic`](mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 매개변수에 로컬로 지정하는 대신 “다형성 union”에 직접 매핑됩니다.

이를 돕기 위해 선언적 방식은 이를 자동으로 수행하는 [`AbstractConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")라는 [`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase") 클래스의 변형을 제공합니다:

```python
from sqlalchemy.ext.declarative import AbstractConcreteBase
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class Employee(AbstractConcreteBase, Base):
    strict_attrs = True

    name = mapped_column(String(50))

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(40))

    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(40))

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }

Base.registry.configure()
```

위에서는 [`registry.configure()`](mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 호출하며, 이는 `Employee` 클래스가 실제로 매핑되게 합니다. 구성 단계 전에는 클래스가 쿼리할 하위 테이블이 아직 정의되지 않았으므로 클래스에 매핑이 없습니다. 모든 서브클래스가 선언될 때까지 기반 클래스의 전체 매핑을 지연해야 한다는 점에서 이 과정은 [`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")보다 복잡합니다. 위와 같은 매핑에서는 `Manager`와 `Engineer`의 인스턴스만 영속화할 수 있습니다. `Employee` 클래스에 대한 쿼리는 항상 `Manager` 객체와 `Engineer` 객체를 만듭니다.

위의 매핑을 사용하면 `Employee` 클래스와 `Employee.name`처럼 그 클래스에 로컬로 선언된 어트리뷰트를 기준으로 쿼리를 만들 수 있습니다.

```pycon+sql
>>> stmt = select(Employee).where(Employee.name == "n1")
>>> print(stmt)
SELECT pjoin.id, pjoin.name, pjoin.type, pjoin.manager_data, pjoin.engineer_info
FROM (
  SELECT engineer.id AS id, engineer.name AS name, engineer.engineer_info AS engineer_info,
  CAST(NULL AS VARCHAR(40)) AS manager_data, 'engineer' AS type
  FROM engineer
  UNION ALL
  SELECT manager.id AS id, manager.name AS name, CAST(NULL AS VARCHAR(40)) AS engineer_info,
  manager.manager_data AS manager_data, 'manager' AS type
  FROM manager
) AS pjoin
WHERE pjoin.name = :name_1
```

[`AbstractConcreteBase.strict_attrs`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase.params.strict_attrs "sqlalchemy.ext.declarative.AbstractConcreteBase") 매개변수는 `Employee` 클래스가 `Employee` 클래스에 국한된 어트리뷰트, 이 경우 `Employee.name` 어트리뷰트만 직접 매핑해야 함을 나타냅니다. `Manager.manager_data`와 `Engineer.engineer_info` 같은 다른 어트리뷰트는 해당 서브클래스에만 있습니다. [`AbstractConcreteBase.strict_attrs`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase.params.strict_attrs "sqlalchemy.ext.declarative.AbstractConcreteBase")를 설정하지 않으면 `Manager.manager_data`와 `Engineer.engineer_info` 같은 모든 서브클래스 어트리뷰트가 기반 `Employee` 클래스에 매핑됩니다. 이는 쿼리하기에 더 편리할 수 있는 레거시 사용 모드이지만, 모든 서브클래스가 전체 계층의 어트리뷰트 전부를 공유하는 효과가 있습니다. 위의 예에서 [`AbstractConcreteBase.strict_attrs`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase.params.strict_attrs "sqlalchemy.ext.declarative.AbstractConcreteBase")를 사용하지 않으면 쓸모없는 `Engineer.manager_name`과 `Manager.engineer_info` 어트리뷰트가 생성되는 효과가 있습니다.

버전 2.0에 추가: 더 깔끔한 매핑을 만드는 [`AbstractConcreteBase.strict_attrs`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase.params.strict_attrs "sqlalchemy.ext.declarative.AbstractConcreteBase") 매개변수를 [`AbstractConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")에 추가했습니다. 레거시 매핑이 1.x 버전에서와 같이 계속 동작할 수 있도록 기본값은 False입니다.

더 보기

[`AbstractConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")

### 고전적 및 준고전적 구체 다형성 구성

[`ConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")와 [`AbstractConcreteBase`](extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")로 보여 준 선언적 구성은 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")을 명시적으로 사용하는 다른 두 가지 구성 형식과 동등합니다. 이 구성 형식은 “다형성 union”을 먼저 만든 다음 매핑에 적용할 수 있도록 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 명시적으로 사용합니다. 여기서는 매핑과 관련한 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union") 함수의 역할을 명확히 하기 위해 이를 보여 줍니다.

예를 들어 **준고전적 매핑**은 선언적 방식을 사용하지만 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 별도로 설정합니다:

```python
metadata_obj = Base.metadata

employees_table = Table(
    "employee",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
)

managers_table = Table(
    "manager",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("manager_data", String(50)),
)

engineers_table = Table(
    "engineer",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
    Column("engineer_info", String(50)),
)
```

다음으로 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")을 사용하여 UNION을 만듭니다:

```python
from sqlalchemy.orm import polymorphic_union

pjoin = polymorphic_union(
    {
        "employee": employees_table,
        "manager": managers_table,
        "engineer": engineers_table,
    },
    "type",
    "pjoin",
)
```

위의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 사용하여, `__table__` 인수와 함께 선언적 방식을 사용하는 “준고전적” 스타일로 매핑을 만들 수 있습니다. 위의 다형성 union은 `__mapper_args__`를 통해 [`Mapper.with_polymorphic`](mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 매개변수로 전달됩니다:

```python
class Employee(Base):
    __table__ = employee_table
    __mapper_args__ = {
        "polymorphic_on": pjoin.c.type,
        "with_polymorphic": ("*", pjoin),
        "polymorphic_identity": "employee",
    }

class Engineer(Employee):
    __table__ = engineer_table
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }

class Manager(Employee):
    __table__ = manager_table
    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }
```

또는 같은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 선언적 방식을 전혀 사용하지 않는 완전한 “고전적” 스타일로 사용할 수도 있습니다. 선언적 방식이 제공하는 것과 비슷한 생성자를 보여 줍니다:

```python
class Employee:
    def __init__(self, **kw):
        for k in kw:
            setattr(self, k, kw[k])

class Manager(Employee):
    pass

class Engineer(Employee):
    pass

employee_mapper = mapper_registry.map_imperatively(
    Employee,
    pjoin,
    with_polymorphic=("*", pjoin),
    polymorphic_on=pjoin.c.type,
)
manager_mapper = mapper_registry.map_imperatively(
    Manager,
    managers_table,
    inherits=employee_mapper,
    concrete=True,
    polymorphic_identity="manager",
)
engineer_mapper = mapper_registry.map_imperatively(
    Engineer,
    engineers_table,
    inherits=employee_mapper,
    concrete=True,
    polymorphic_identity="engineer",
)
```

“추상” 예제도 “준고전적” 또는 “고전적” 스타일로 매핑할 수 있습니다. 차이점은 “다형성 union”을 [`Mapper.with_polymorphic`](mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 매개변수에 적용하는 대신 가장 기반이 되는 매퍼의 매핑된 selectable로 직접 적용한다는 것입니다. 준고전적 매핑은 아래와 같습니다:

```python
from sqlalchemy.orm import polymorphic_union

pjoin = polymorphic_union(
    {
        "manager": managers_table,
        "engineer": engineers_table,
    },
    "type",
    "pjoin",
)

class Employee(Base):
    __table__ = pjoin
    __mapper_args__ = {
        "polymorphic_on": pjoin.c.type,
        "with_polymorphic": "*",
        "polymorphic_identity": "employee",
    }

class Engineer(Employee):
    __table__ = engineer_table
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }

class Manager(Employee):
    __table__ = manager_table
    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }
```

위에서는 앞과 같은 방식으로 [`polymorphic_union()`](mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union")을 사용하지만 `employee` 테이블을 생략합니다.

더 보기

[명령형 매핑](mapping_styles.md#orm-imperative-mapping) - 명령형, 즉 “고전적” 매핑에 관한 배경 정보

### 구체 상속의 관계

구체 상속 시나리오에서는 별개의 클래스들이 테이블을 공유하지 않으므로 관계를 매핑하기가 까다롭습니다. 앞의 예에서 `Company`와 `Manager` 사이의 관계처럼 관계가 특정 클래스와만 관련된다면, 단지 두 개의 관련 테이블일 뿐이므로 특별한 단계가 필요하지 않습니다.

그러나 `Company`가 `Employee`와 일대다 관계를 가져 컬렉션에 `Engineer` 객체와 `Manager` 객체가 모두 포함될 수 있음을 나타내려면, `Employee`에 다형성 로딩 기능이 있어야 하고 관련될 각 테이블에 `company` 테이블을 다시 참조하는 외래 키가 있어야 합니다. 이런 구성의 예는 다음과 같습니다:

```python
from sqlalchemy.ext.declarative import ConcreteBase

class Company(Base):
    __tablename__ = "company"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    employees = relationship("Employee")

class Employee(ConcreteBase, Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    company_id = mapped_column(ForeignKey("company.id"))

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "concrete": True,
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(40))
    company_id = mapped_column(ForeignKey("company.id"))

    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(40))
    company_id = mapped_column(ForeignKey("company.id"))

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }
```

구체 상속과 관계의 다음 복잡성은 `Employee`, `Manager`, `Engineer` 중 하나 또는 전부가 자체적으로 `Company`를 다시 참조하게 하고 싶을 때 생깁니다. 이 경우 SQLAlchemy에는 특수한 동작이 있어서, `Company`에 연결되는, `Employee`에 놓인 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 인스턴스 수준에서 사용할 때 `Manager` 클래스와 `Engineer` 클래스에 대해 **동작하지 않습니다**. 대신 각 클래스에 별개의 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 적용해야 합니다. `Company.employees`의 반대 역할을 하는 세 개의 개별 관계로 양방향 동작을 구현하기 위해 각 관계 사이에 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수를 사용합니다:

```python
from sqlalchemy.ext.declarative import ConcreteBase

class Company(Base):
    __tablename__ = "company"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    employees = relationship("Employee", back_populates="company")

class Employee(ConcreteBase, Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    company_id = mapped_column(ForeignKey("company.id"))
    company = relationship("Company", back_populates="employees")

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "concrete": True,
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    manager_data = mapped_column(String(40))
    company_id = mapped_column(ForeignKey("company.id"))
    company = relationship("Company", back_populates="employees")

    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "concrete": True,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    engineer_info = mapped_column(String(40))
    company_id = mapped_column(ForeignKey("company.id"))
    company = relationship("Company", back_populates="employees")

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "concrete": True,
    }
```

위의 제한은 구체 상속하는 클래스가 슈퍼클래스의 어떤 어트리뷰트도 공유하지 않아 별개의 관계를 설정해야 한다는 점을 포함하여, 현재 구현과 관련이 있습니다.

### 구체 상속 매핑 로드하기

구체 상속의 로딩 옵션은 제한적입니다. 일반적으로 선언적 구체 믹스인 중 하나를 사용하여 매퍼에 다형성 로딩을 구성했다면, 현재 SQLAlchemy 버전에서는 쿼리 시점에 이를 수정할 수 없습니다. 보통은 [`with_polymorphic()`](queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수로 구체 상속이 사용하는 로딩 스타일을 재정의할 수 있겠지만, 현재의 제한으로 인해 아직 지원되지 않습니다.
