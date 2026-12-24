<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/inheritance.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [ORM 매핑된 클래스에 대한 SELECT 문 작성하기](select.md) | 다음: [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md)

# 상속 매핑에 대한 SELECT 문 작성하기

이 문서에 관하여

이 섹션에서는 [클래스 상속 계층 매핑하기](../inheritance.md#inheritance-toplevel)에서 설명한 [ORM 상속](../inheritance.md#inheritance-toplevel) 기능으로 구성한 ORM 매핑을 사용합니다. 가장 복잡한 ORM 쿼리 사례인 [조인된 테이블 상속](../inheritance.md#joined-inheritance)에 중점을 둡니다.

[이 페이지의 ORM 설정 보기](https://docs.sqlalchemy.org/en/21/orm/queryguide/_inheritance_setup.html).

## 기반 클래스에서 SELECT하기와 특정 서브클래스에서 SELECT하기

조인된 상속 계층의 클래스에 대해 구성한 SELECT 문은 클래스가 매핑된 테이블과 존재하는 모든 상위 테이블을 쿼리하며, JOIN을 사용하여 이들을 연결합니다. 그러면 쿼리는 각 행의 [판별자](../../glossary.md#term-discriminator) 값으로 올바른 타입을 결정하여, 요청된 타입의 객체와 요청된 타입의 모든 하위 타입의 객체를 반환합니다. 아래 쿼리는 `Employee`의 서브클래스 `Manager`에 대해 설정되며, `Manager` 타입의 객체만 포함하는 결과를 반환합니다:

```pycon+sql
>>> from sqlalchemy import select
>>> stmt = select(Manager).order_by(Manager.id)
>>> managers = session.scalars(stmt).all()
BEGIN (implicit)
SELECT manager.id, employee.id AS id_1, employee.name, employee.type, employee.company_id, manager.manager_name
FROM employee JOIN manager ON employee.id = manager.id ORDER BY manager.id
[...] ()
>>> print(managers)
[Manager('Mr. Krabs')]
```

SELECT 문이 계층의 기반 클래스에 대한 것이면, 기본 동작은 렌더링된 SQL에 그 클래스의 테이블만 포함하고 JOIN은 사용하지 않는 것입니다. 모든 경우와 마찬가지로 [판별자](../../glossary.md#term-discriminator) 열을 사용하여 요청된 서로 다른 하위 타입을 구별하며, 그 결과 가능한 모든 하위 타입의 객체가 반환됩니다. 반환된 객체는 기반 테이블에 대응하는 어트리뷰트가 채워져 있고, 하위 테이블에 대응하는 어트리뷰트는 로드되지 않은 상태로 시작하여 접근할 때 자동으로 로드됩니다. 하위 어트리뷰트의 로딩은 이 섹션 뒷부분에서 설명하는 여러 방식으로 더 “즉시” 이루어지도록 구성할 수 있습니다.

아래 예는 `Employee` 슈퍼클래스에 대한 쿼리를 만듭니다. 이는 `Manager`, `Engineer`, `Employee`를 포함한 모든 타입의 객체가 결과 집합에 있을 수 있음을 나타냅니다:

```pycon+sql
>>> from sqlalchemy import select
>>> stmt = select(Employee).order_by(Employee.id)
>>> objects = session.scalars(stmt).all()
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type, employee.company_id
FROM employee ORDER BY employee.id
[...] ()
>>> print(objects)
[Manager('Mr. Krabs'), Engineer('SpongeBob'), Engineer('Squidward')]
```

위에서는 `Manager`와 `Engineer`의 추가 테이블이 SELECT에 포함되지 않았습니다. 즉 반환된 객체는 아직 그 테이블이 나타내는 데이터, 이 예에서는 `Manager` 클래스의 `.manager_name` 어트리뷰트와 `Engineer` 클래스의 `.engineer_info` 어트리뷰트를 포함하지 않습니다. 이 어트리뷰트는 [만료된(expired)](../../glossary.md#term-expired) 상태로 시작하며, 처음 접근할 때 [지연 로딩](../../glossary.md#term-lazy-loading)을 사용하여 자동으로 채워집니다:

```pycon+sql
>>> mr_krabs = objects[0]
>>> print(mr_krabs.manager_name)
SELECT manager.manager_name AS manager_manager_name
FROM manager
WHERE ? = manager.id
[...] (1,)
Eugene H. Krabs
```

많은 수의 객체를 로드했고 이를 사용하는 애플리케이션이 서브클래스 고유의 어트리뷰트에 접근해야 하는 경우, 이 지연 로드 동작은 행마다 추가 SQL을 내보내는 [N 더하기 1](../../glossary.md#term-N-plus-one) 문제의 예가 되므로 바람직하지 않습니다. 이 추가 SQL은 성능에 영향을 줄 수 있고, [asyncio](../extensions/asyncio.md#asyncio-toplevel)를 사용하는 것과 같은 방식과 호환되지 않을 수도 있습니다. 또한 `Employee` 객체에 대한 쿼리는 기반 테이블만 대상으로 하므로, `Manager`나 `Engineer`를 기준으로 서브클래스 고유의 어트리뷰트와 관련된 SQL 기준을 추가할 방법이 없었습니다. 다음 두 섹션에서는 이 두 문제에 서로 다른 방식으로 해결책을 제공하는 두 구성 요소, 즉 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션과 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 엔티티 구성 요소를 자세히 설명합니다.

## selectin_polymorphic() 사용하기

서브클래스의 어트리뷰트에 접근할 때의 성능 문제를 해결하기 위해, [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 전략을 사용하여 많은 객체에 걸쳐 이러한 추가 어트리뷰트를 처음에 한꺼번에 [즉시 로드](../../glossary.md#term-eagerly-load)할 수 있습니다. 이 로더 옵션은 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 관계 로더 전략과 비슷한 방식으로 동작하여, 계층에서 로드된 객체에 대해 각 하위 테이블에 추가 SELECT 문을 내보내고 `IN`을 사용하여 기본 키를 기준으로 추가 행을 쿼리합니다.

[`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")은 인수로 쿼리하는 기반 엔티티를 받고, 이어서 들어오는 행에 대해 고유 어트리뷰트를 로드해야 하는 그 엔티티의 서브클래스 시퀀스를 받습니다:

```pycon+sql
>>> from sqlalchemy.orm import selectin_polymorphic
>>> loader_opt = selectin_polymorphic(Employee, [Manager, Engineer])
```

그런 다음 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 구성 요소를 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [`Select.options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 메서드에 전달하여 로더 옵션으로 사용합니다. 이 예는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")을 사용하여 `Manager` 서브클래스와 `Engineer` 서브클래스 모두에 국한된 열을 즉시 로드하는 것을 보여 줍니다:

```pycon+sql
>>> from sqlalchemy.orm import selectin_polymorphic
>>> loader_opt = selectin_polymorphic(Employee, [Manager, Engineer])
>>> stmt = select(Employee).order_by(Employee.id).options(loader_opt)
>>> objects = session.scalars(stmt).all()
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type, employee.company_id
FROM employee ORDER BY employee.id
[...] ()
SELECT manager.id AS manager_id, employee.id AS employee_id,
employee.type AS employee_type, manager.manager_name AS manager_manager_name
FROM employee JOIN manager ON employee.id = manager.id
WHERE employee.id IN (?)
[...] (1,)
SELECT engineer.id AS engineer_id, employee.id AS employee_id,
employee.type AS employee_type, engineer.engineer_info AS engineer_engineer_info
FROM employee JOIN engineer ON employee.id = engineer.id
WHERE employee.id IN (?, ?)
[...] (2, 3)
>>> print(objects)
[Manager('Mr. Krabs'), Engineer('SpongeBob'), Engineer('Squidward')]
```

위의 예는 `Engineer.engineer_info`와 `Manager.manager_name` 같은 추가 어트리뷰트를 즉시 가져오기 위해 두 개의 추가 SELECT 문을 내보내는 것을 보여 줍니다. 이제 추가 SQL 문을 내보내지 않고 로드된 객체의 이러한 하위 어트리뷰트에 접근할 수 있습니다:

```pycon+sql
>>> print(objects[0].manager_name)
Eugene H. Krabs
```

팁

[`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션은 두 번째의 두 “즉시 로드” 쿼리에 기반 `employee` 테이블을 포함할 필요가 없다는 사실을 아직 최적화하지 않습니다. 따라서 위의 예에서는 `employee`의 열이 이미 로드되었는데도 `employee`에서 `manager`와 `engineer`로의 JOIN이 보입니다. 이는 이 점에서 더 정교하여 필요하지 않을 때 JOIN을 제거할 수 있는 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 관계 전략과 대조적입니다.

### 기존 즉시 로드에 selectin_polymorphic() 적용하기

문이 로드하는 최상위 엔티티의 옵션으로 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")을 지정하는 것 외에도, 기존 로드의 대상에 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")을 지정할 수 있습니다. [설정](https://docs.sqlalchemy.org/en/21/orm/queryguide/_inheritance_setup.html) 매핑에는 `Employee` 엔티티를 참조하는 `Company.employees` [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 있는 부모 `Company` 엔티티가 포함되어 있습니다. 따라서 [`Load.selectin_polymorphic()`](relationships.md#sqlalchemy.orm.Load.selectin_polymorphic "sqlalchemy.orm.Load.selectin_polymorphic")을 연결된 로더 옵션으로 적용하여, 모든 `Employee` 객체와 그 하위 타입의 모든 어트리뷰트를 즉시 로드하는 `Company` 엔티티에 대한 SELECT를 다음과 같이 보여 줄 수 있습니다. 이 형식에서 첫 번째 인수는 앞의 로더 옵션(이 경우 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"))에서 암묵적으로 정해지므로, 로드하려는 추가 대상 서브클래스만 나타냅니다:

```pycon+sql
>>> from sqlalchemy.orm import selectinload
>>> stmt = select(Company).options(
...     selectinload(Company.employees).selectin_polymorphic([Manager, Engineer])
... )
>>> for company in session.scalars(stmt):
...     print(f"company: {company.name}")
...     print(f"employees: {company.employees}")
BEGIN (implicit)
SELECT company.id, company.name
FROM company
[...] ()
SELECT employee.company_id, employee.id, employee.name, employee.type
FROM employee
WHERE employee.company_id IN (?)
[...] (1,)
SELECT manager.id AS manager_id, employee.id AS employee_id,
employee.type AS employee_type,
manager.manager_name AS manager_manager_name
FROM employee JOIN manager ON employee.id = manager.id
WHERE employee.id IN (?)
[...] (1,)
SELECT engineer.id AS engineer_id, employee.id AS employee_id,
employee.type AS employee_type,
engineer.engineer_info AS engineer_engineer_info
FROM employee JOIN engineer ON employee.id = engineer.id
WHERE employee.id IN (?, ?)
[...] (2, 3)
company: Krusty Krab
employees: [Manager('Mr. Krabs'), Engineer('SpongeBob'), Engineer('Squidward')]
```

더 보기

[다형성 하위 타입의 즉시 로딩](#eagerloading-polymorphic-subtypes) - 대신 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 사용하여 위와 동등한 예를 보여 줍니다.

### selectin_polymorphic이 로드한 서브클래스에 로더 옵션 적용하기

[`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")이 내보내는 SELECT 문은 그 자체가 ORM 문이므로, 특정 서브클래스를 참조하는 다른 로더 옵션([관계 로딩 기법](relationships.md#orm-queryguide-relationship-loaders)에 문서화된 것 등)도 추가할 수 있습니다. 이러한 옵션은 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션의 **형제**로, 즉 `select.options()` 안에서 쉼표로 구분하여 적용해야 합니다.

예를 들어 `Manager` 매퍼에 `Paperwork`라는 엔티티에 대한 [일대다](../basic_relationships.md#relationship-patterns-o2m) 관계가 있다면, [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")과 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 함께 사용하여 모든 `Manager` 객체에서 이 컬렉션을 즉시 로드하면서 `Manager` 객체의 하위 어트리뷰트 자체도 즉시 로드할 수 있습니다:

```pycon+sql
>>> from sqlalchemy.orm import selectin_polymorphic
>>> stmt = (
...     select(Employee)
...     .order_by(Employee.id)
...     .options(
...         selectin_polymorphic(Employee, [Manager, Engineer]),
...         selectinload(Manager.paperwork),
...     )
... )
>>> objects = session.scalars(stmt).all()
SELECT employee.id, employee.name, employee.type, employee.company_id
FROM employee ORDER BY employee.id
[...] ()
SELECT manager.id AS manager_id, employee.id AS employee_id, employee.type AS employee_type, manager.manager_name AS manager_manager_name
FROM employee JOIN manager ON employee.id = manager.id
WHERE employee.id IN (?)
[...] (1,)
SELECT paperwork.manager_id, paperwork.id, paperwork.document_name
FROM paperwork
WHERE paperwork.manager_id IN (?)
[...] (1,)
SELECT engineer.id AS engineer_id, employee.id AS employee_id, employee.type AS employee_type, engineer.engineer_info AS engineer_engineer_info
FROM employee JOIN engineer ON employee.id = engineer.id
WHERE employee.id IN (?, ?)
[...] (2, 3)
>>> print(objects[0])
Manager('Mr. Krabs')
>>> print(objects[0].paperwork)
[Paperwork('Secret Recipes'), Paperwork('Krabby Patty Orders')]
```

#### selectin_polymorphic 자체가 하위 옵션일 때 로더 옵션 적용하기

버전 2.0.21에 추가.

앞 섹션에서는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")과 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 형제 옵션으로, 둘 다 하나의 `select.options()` 호출 안에서 사용하는 것을 보여 주었습니다. [기존 즉시 로드에 selectin_polymorphic() 적용하기](#polymorphic-selectin-as-loader-option-target)의 예처럼 대상 엔티티가 이미 부모 관계에서 로드되고 있다면, [Load.options()로 하위 옵션 지정하기](relationships.md#orm-queryguide-relationship-sub-options)에서 보여 주는 것처럼 부모에 하위 옵션을 적용하는 [`Load.options()`](relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options") 메서드를 사용하여 이 “형제” 패턴을 적용할 수 있습니다. 아래에서는 두 예를 결합하여 `Company.employees`를 로드하고, `Manager` 클래스와 `Engineer` 클래스의 어트리뷰트도 로드하며, `` `Manager.paperwork` `` 어트리뷰트도 즉시 로드합니다:

```pycon+sql
>>> from sqlalchemy.orm import selectinload
>>> stmt = select(Company).options(
...     selectinload(Company.employees).options(
...         selectin_polymorphic(Employee, [Manager, Engineer]),
...         selectinload(Manager.paperwork),
...     )
... )
>>> for company in session.scalars(stmt):
...     print(f"company: {company.name}")
...     for employee in company.employees:
...         if isinstance(employee, Manager):
...             print(f"manager: {employee.name} paperwork: {employee.paperwork}")
BEGIN (implicit)
SELECT company.id, company.name
FROM company
[...] ()
SELECT employee.company_id, employee.id, employee.name, employee.type
FROM employee
WHERE employee.company_id IN (?)
[...] (1,)
SELECT manager.id AS manager_id, employee.id AS employee_id, employee.type AS employee_type, manager.manager_name AS manager_manager_name
FROM employee JOIN manager ON employee.id = manager.id
WHERE employee.id IN (?)
[...] (1,)
SELECT paperwork.manager_id, paperwork.id, paperwork.document_name
FROM paperwork
WHERE paperwork.manager_id IN (?)
[...] (1,)
SELECT engineer.id AS engineer_id, employee.id AS employee_id, employee.type AS employee_type, engineer.engineer_info AS engineer_engineer_info
FROM employee JOIN engineer ON employee.id = engineer.id
WHERE employee.id IN (?, ?)
[...] (2, 3)
company: Krusty Krab
manager: Mr. Krabs paperwork: [Paperwork('Secret Recipes'), Paperwork('Krabby Patty Orders')]
```

### 매퍼에 selectin_polymorphic() 구성하기

서브클래스별로 `"selectin"` 값을 사용하는 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수로 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")의 동작이 기본적으로 일어나도록 특정 매퍼에 구성할 수 있습니다. 아래 예는 `Engineer` 서브클래스와 `Manager` 서브클래스 안에서 이 매개변수를 사용하는 것을 보여 줍니다.

```python
class Employee(Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    type = mapped_column(String(50))

    __mapper_args__ = {"polymorphic_identity": "employee", "polymorphic_on": type}

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    engineer_info = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_load": "selectin",
        "polymorphic_identity": "engineer",
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    manager_name = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_load": "selectin",
        "polymorphic_identity": "manager",
    }
```

위의 매핑을 사용하면 `Employee` 클래스에 대한 SELECT 문은 문을 내보낼 때 `selectin_polymorphic(Employee, [Engineer, Manager])`를 로더 옵션으로 사용한다고 자동으로 가정합니다.

## with_polymorphic() 사용하기

객체의 로딩에만 영향을 주는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")과 대조적으로, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소는 다형성 구조에 대한 SQL 쿼리가 렌더링되는 방식에 영향을 주며, 가장 흔하게는 포함된 각 하위 테이블에 대한 일련의 LEFT OUTER JOIN으로 렌더링됩니다. 이 조인 구조를 **다형성 selectable**이라고 합니다. 여러 하위 테이블을 한꺼번에 볼 수 있게 함으로써, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")은 개별 하위 테이블을 기준으로 필터링 기준을 추가하면서 여러 상속된 클래스에 걸친 SELECT 문을 한꺼번에 작성하는 수단을 제공합니다.

[`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")은 본질적으로 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소의 특수한 형태입니다. [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")과 비슷한 형식의 인수를 받으며, 쿼리하는 기반 엔티티에 이어 들어오는 행에 대해 고유 어트리뷰트를 로드해야 하는 그 엔티티의 서브클래스 시퀀스를 받습니다:

```pycon+sql
>>> from sqlalchemy.orm import with_polymorphic
>>> employee_poly = with_polymorphic(Employee, [Engineer, Manager])
```

모든 서브클래스가 엔티티에 포함되어야 함을 나타내기 위해, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")은 클래스의 시퀀스 대신 전달하여 모든 클래스를 나타낼 수 있는 문자열 `"*"`도 받습니다([`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")에서는 아직 지원되지 않는다는 점에 유의하세요):

```pycon+sql
>>> employee_poly = with_polymorphic(Employee, "*")
```

아래 예는 앞 섹션에서 보여 준 것과 같은 작업, 즉 `Manager`와 `Engineer`의 모든 열을 한꺼번에 로드하는 작업을 보여 줍니다:

```pycon+sql
>>> stmt = select(employee_poly).order_by(employee_poly.id)
>>> objects = session.scalars(stmt).all()
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type, employee.company_id,
manager.id AS id_1, manager.manager_name, engineer.id AS id_2, engineer.engineer_info
FROM employee
LEFT OUTER JOIN manager ON employee.id = manager.id
LEFT OUTER JOIN engineer ON employee.id = engineer.id ORDER BY employee.id
[...] ()
>>> print(objects)
[Manager('Mr. Krabs'), Engineer('SpongeBob'), Engineer('Squidward')]
```

[`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")의 경우와 마찬가지로 서브클래스의 어트리뷰트가 이미 로드되어 있습니다:

```pycon+sql
>>> print(objects[0].manager_name)
Eugene H. Krabs
```

[`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 만드는 기본 selectable은 LEFT OUTER JOIN을 사용하므로, 데이터베이스의 관점에서 이 쿼리는 테이블별로 내보내는, JOIN만 사용하는 간단한 SELECT 문을 쓰는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")의 방식만큼 잘 최적화되지는 않습니다.

### with_polymorphic()으로 서브클래스 어트리뷰트 필터링하기

[`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소는 서브클래스에 대한 참조를 허용하는 네임스페이스를 포함하여, 포함된 서브클래스 매퍼의 어트리뷰트를 사용할 수 있게 합니다. 앞 섹션에서 만든 `employee_poly` 구성 요소에는 다형성 SELECT를 기준으로 `Engineer`와 `Manager`의 네임스페이스를 제공하는 `.Engineer`와 `.Manager`라는 어트리뷰트가 있습니다. 아래 예에서는 [`or_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구성 요소를 사용하여 두 클래스에 대한 기준을 한꺼번에 만들 수 있습니다:

```pycon+sql
>>> from sqlalchemy import or_
>>> employee_poly = with_polymorphic(Employee, [Engineer, Manager])
>>> stmt = (
...     select(employee_poly)
...     .where(
...         or_(
...             employee_poly.Manager.manager_name == "Eugene H. Krabs",
...             employee_poly.Engineer.engineer_info
...             == "Senior Customer Engagement Engineer",
...         )
...     )
...     .order_by(employee_poly.id)
... )
>>> objects = session.scalars(stmt).all()
SELECT employee.id, employee.name, employee.type, employee.company_id, manager.id AS id_1,
manager.manager_name, engineer.id AS id_2, engineer.engineer_info
FROM employee
LEFT OUTER JOIN manager ON employee.id = manager.id
LEFT OUTER JOIN engineer ON employee.id = engineer.id
WHERE manager.manager_name = ? OR engineer.engineer_info = ?
ORDER BY employee.id
[...] ('Eugene H. Krabs', 'Senior Customer Engagement Engineer')
>>> print(objects)
[Manager('Mr. Krabs'), Engineer('Squidward')]
```

### with_polymorphic에 별칭 사용하기

[`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 특수한 경우인 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소는 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 기본 기능, 즉 다형성 selectable 자체의 “별칭 지정”도 제공합니다. 구체적으로 이는 같은 클래스 계층을 참조하는 둘 이상의 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 엔티티를 하나의 문에서 동시에 사용할 수 있다는 뜻입니다.

조인된 상속 매핑에서 이 기능을 사용하려면 보통 두 매개변수 [`with_polymorphic.aliased`](#sqlalchemy.orm.with_polymorphic.params.aliased "sqlalchemy.orm.with_polymorphic")와 [`with_polymorphic.flat`](#sqlalchemy.orm.with_polymorphic.params.flat "sqlalchemy.orm.with_polymorphic")을 전달하는 것이 좋습니다. [`with_polymorphic.aliased`](#sqlalchemy.orm.with_polymorphic.params.aliased "sqlalchemy.orm.with_polymorphic") 매개변수는 다형성 selectable을 이 구성 요소에 고유한 별칭 이름으로 참조해야 함을 나타냅니다. [`with_polymorphic.flat`](#sqlalchemy.orm.with_polymorphic.params.flat "sqlalchemy.orm.with_polymorphic") 매개변수는 기본 LEFT OUTER JOIN 다형성 selectable에만 해당하며, 문에서 더 최적화된 형태의 별칭 지정을 사용해야 함을 나타냅니다.

이 기능을 보여 주기 위해, 아래 예는 `Engineer`와 조인된 `Employee`, `Manager`와 조인된 `Employee`라는 두 개의 별도 다형성 엔티티에 대한 SELECT를 내보냅니다. 이 두 다형성 엔티티는 모두 다형성 selectable에 기반 `employee` 테이블을 포함하므로, 서로 다른 두 문맥에서 이 테이블을 구별하려면 별칭을 적용해야 합니다. 두 다형성 엔티티는 두 개의 개별 테이블처럼 취급되므로 보통 어떤 식으로든 서로 조인해야 합니다. 아래에서는 `Employee` / `Manager` 엔티티에 대한 몇 가지 추가 제한 기준과 함께 `company_id` 열로 엔티티를 조인합니다:

```pycon+sql
>>> manager_employee = with_polymorphic(Employee, [Manager], aliased=True, flat=True)
>>> engineer_employee = with_polymorphic(Employee, [Engineer], aliased=True, flat=True)
>>> stmt = (
...     select(manager_employee, engineer_employee)
...     .join(
...         engineer_employee,
...         engineer_employee.company_id == manager_employee.company_id,
...     )
...     .where(
...         or_(
...             manager_employee.name == "Mr. Krabs",
...             manager_employee.Manager.manager_name == "Eugene H. Krabs",
...         )
...     )
...     .order_by(engineer_employee.name, manager_employee.name)
... )
>>> for manager, engineer in session.execute(stmt):
...     print(f"{manager} {engineer}")
SELECT
employee_1.id, employee_1.name, employee_1.type, employee_1.company_id,
manager_1.id AS id_1, manager_1.manager_name,
employee_2.id AS id_2, employee_2.name AS name_1, employee_2.type AS type_1,
employee_2.company_id AS company_id_1, engineer_1.id AS id_3, engineer_1.engineer_info
FROM employee AS employee_1
LEFT OUTER JOIN manager AS manager_1 ON employee_1.id = manager_1.id
JOIN
   (employee AS employee_2 LEFT OUTER JOIN engineer AS engineer_1 ON employee_2.id = engineer_1.id)
ON employee_2.company_id = employee_1.company_id
WHERE employee_1.name = ? OR manager_1.manager_name = ?
ORDER BY employee_2.name, employee_1.name
[...] ('Mr. Krabs', 'Eugene H. Krabs')
Manager('Mr. Krabs') Manager('Mr. Krabs')
Manager('Mr. Krabs') Engineer('SpongeBob')
Manager('Mr. Krabs') Engineer('Squidward')
```

위의 예에서 [`with_polymorphic.flat`](#sqlalchemy.orm.with_polymorphic.params.flat "sqlalchemy.orm.with_polymorphic")의 동작은 다형성 selectable이 개별 테이블의 LEFT OUTER JOIN으로 남고, 개별 테이블 자체에 익명 별칭 이름이 부여되는 것입니다. 오른쪽에 중첩된 JOIN도 만들어집니다.

[`with_polymorphic.flat`](#sqlalchemy.orm.with_polymorphic.params.flat "sqlalchemy.orm.with_polymorphic") 매개변수를 생략하면, 일반적인 동작은 각 다형성 selectable을 서브쿼리로 감싸 더 장황한 형식을 만드는 것입니다:

```pycon+sql
>>> manager_employee = with_polymorphic(Employee, [Manager], aliased=True)
>>> engineer_employee = with_polymorphic(Employee, [Engineer], aliased=True)
>>> stmt = (
...     select(manager_employee, engineer_employee)
...     .join(
...         engineer_employee,
...         engineer_employee.company_id == manager_employee.company_id,
...     )
...     .where(
...         or_(
...             manager_employee.name == "Mr. Krabs",
...             manager_employee.Manager.manager_name == "Eugene H. Krabs",
...         )
...     )
...     .order_by(engineer_employee.name, manager_employee.name)
... )
>>> print(stmt)
SELECT anon_1.employee_id, anon_1.employee_name, anon_1.employee_type,
anon_1.employee_company_id, anon_1.manager_id, anon_1.manager_manager_name, anon_2.employee_id AS employee_id_1,
anon_2.employee_name AS employee_name_1, anon_2.employee_type AS employee_type_1,
anon_2.employee_company_id AS employee_company_id_1, anon_2.engineer_id, anon_2.engineer_engineer_info
FROM
(SELECT employee.id AS employee_id, employee.name AS employee_name, employee.type AS employee_type,
employee.company_id AS employee_company_id,
manager.id AS manager_id, manager.manager_name AS manager_manager_name
FROM employee LEFT OUTER JOIN manager ON employee.id = manager.id) AS anon_1
JOIN
(SELECT employee.id AS employee_id, employee.name AS employee_name, employee.type AS employee_type,
employee.company_id AS employee_company_id, engineer.id AS engineer_id, engineer.engineer_info AS engineer_engineer_info
FROM employee LEFT OUTER JOIN engineer ON employee.id = engineer.id) AS anon_2
ON anon_2.employee_company_id = anon_1.employee_company_id
WHERE anon_1.employee_name = :employee_name_2 OR anon_1.manager_manager_name = :manager_manager_name_1
ORDER BY anon_2.employee_name, anon_1.employee_name
```

위의 형식은 역사적으로 오른쪽에 중첩된 JOIN을 반드시 지원하지는 않는 백엔드에 더 이식성이 좋았습니다. 또한 [구체 테이블 상속](../inheritance.md#concrete-inheritance) 매핑 같은 매핑을 사용하거나 일반적으로 대안적인 다형성 selectable을 사용할 때처럼, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 사용하는 “다형성 selectable”이 테이블의 단순한 LEFT OUTER JOIN이 아닐 때 적절할 수 있습니다.

### 매퍼에 with_polymorphic() 구성하기

[`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")의 경우와 마찬가지로 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소도 매퍼에 구성하는 버전을 지원합니다. 이는 두 가지 방법으로 구성할 수 있습니다. `mapper.with_polymorphic` 매개변수를 사용하여 기반 클래스에 구성하거나, 더 최신 형식으로 서브클래스별로 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수를 사용하여 `"inline"` 값을 전달합니다.

경고

조인된 상속 매핑의 경우, 이 섹션에서 설명하는 매퍼 수준의 `mapper.with_polymorphic` 매개변수를 사용하는 대신 쿼리 안에서 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 명시적으로 사용하거나, 암묵적인 서브클래스 즉시 로딩에는 `"selectin"`과 함께 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper")를 사용하는 것이 좋습니다. 이 매개변수는 SELECT 문 안의 FROM 절을 다시 작성하기 위한 복잡한 휴리스틱을 호출하며, 이는 더 복잡한 문, 특히 같은 매핑된 엔티티를 참조하는 중첩된 서브쿼리가 있는 문의 구성을 방해할 수 있습니다.

예를 들어 아래와 같이 `"inline"`으로 설정한 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper")를 사용하여 `Employee` 매핑을 나타낼 수 있습니다.

```python
class Employee(Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    type = mapped_column(String(50))

    __mapper_args__ = {"polymorphic_identity": "employee", "polymorphic_on": type}

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    engineer_info = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_load": "inline",
        "polymorphic_identity": "engineer",
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    manager_name = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_load": "inline",
        "polymorphic_identity": "manager",
    }
```

위의 매핑을 사용하면 `Employee` 클래스에 대한 SELECT 문은 문을 내보낼 때 `with_polymorphic(Employee, [Engineer, Manager])`를 기본 엔티티로 사용한다고 자동으로 가정합니다:

```pycon+sql
print(select(Employee))
SELECT employee.id, employee.name, employee.type, engineer.id AS id_1,
engineer.engineer_info, manager.id AS id_2, manager.manager_name
FROM employee
LEFT OUTER JOIN engineer ON employee.id = engineer.id
LEFT OUTER JOIN manager ON employee.id = manager.id
```

매퍼 수준의 “with polymorphic”을 사용할 때 쿼리는 서브클래스 엔티티를 직접 참조할 수도 있으며, 이때 서브클래스 엔티티는 다형성 쿼리에서 조인된 테이블을 암묵적으로 나타냅니다. 위에서는 기본 `Employee` 엔티티를 기준으로 `Manager`와 `Engineer`를 직접 자유롭게 참조할 수 있습니다:

```pycon+sql
print(
    select(Employee).where(
        or_(Manager.manager_name == "x", Engineer.engineer_info == "y")
    )
)
SELECT employee.id, employee.name, employee.type, engineer.id AS id_1,
engineer.engineer_info, manager.id AS id_2, manager.manager_name
FROM employee
LEFT OUTER JOIN engineer ON employee.id = engineer.id
LEFT OUTER JOIN manager ON employee.id = manager.id
WHERE manager.manager_name = :manager_name_1
OR engineer.engineer_info = :engineer_info_1
```

그러나 별도의 별칭 문맥에서 `Employee` 엔티티나 그 하위 엔티티를 참조해야 한다면, [with_polymorphic에 별칭 사용하기](#with-polymorphic-aliasing)에서 보여 준 것처럼 다시 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 직접 사용하여 이러한 별칭 엔티티를 정의합니다.

다형성 selectable을 더 중앙에서 제어하려면, 기반 클래스에 구성하는 [`Mapper.with_polymorphic`](../mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 매개변수라는 더 오래된 형식의 매퍼 수준 다형성 제어를 사용할 수 있습니다. 이 매개변수는 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소와 비슷한 인수를 받지만, 조인된 상속 매핑에서 흔히 사용하는 것은 모든 하위 테이블을 LEFT OUTER JOIN해야 함을 나타내는 일반 별표이며 다음과 같습니다.

```python
class Employee(Base):
    __tablename__ = "employee"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50))
    type = mapped_column(String(50))

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "with_polymorphic": "*",
        "polymorphic_on": type,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    engineer_info = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = mapped_column(Integer, ForeignKey("employee.id"), primary_key=True)
    manager_name = mapped_column(String(30))

    __mapper_args__ = {
        "polymorphic_identity": "manager",
    }
```

전반적으로 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")과 [`Mapper.with_polymorphic`](../mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 같은 옵션이 사용하는 LEFT OUTER JOIN 형식은 SQL과 데이터베이스 최적화 프로그램의 관점에서 부담스러울 수 있습니다. 조인된 상속 매핑에서 서브클래스 어트리뷰트를 일반적으로 로드할 때는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 방식이나, 매퍼 수준에서 이와 동등하게 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper")를 `"selectin"`으로 설정하는 방식을 우선하고, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")은 필요할 때만 쿼리별로 사용하는 것이 좋습니다.

## 특정 하위 타입이나 with_polymorphic() 엔티티에 조인하기

[`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 엔티티는 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 특수한 경우이므로, 특히 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 ON 절로 사용할 때 다형성 엔티티를 조인의 대상으로 취급하려면, [관계를 사용하여 별칭 대상 사이를 조인하기](select.md#orm-queryguide-joining-relationships-aliased)에서 자세히 설명하는 일반 별칭과 같은 기법을 사용합니다. 가장 간결하게는 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용합니다. 아래 예에서는 [설정](https://docs.sqlalchemy.org/en/21/orm/queryguide/_inheritance_setup.html)에서 `Employee` 객체에 연결되도록 구성된 일대다 관계 `Company.employees`를 따라 부모 `Company` 엔티티에서 조인하는 것을, [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 엔티티를 대상으로 사용하여 보여 줍니다:

```pycon+sql
>>> employee_plus_engineer = with_polymorphic(Employee, [Engineer])
>>> stmt = (
...     select(Company.name, employee_plus_engineer.name)
...     .join(Company.employees.of_type(employee_plus_engineer))
...     .where(
...         or_(
...             employee_plus_engineer.name == "SpongeBob",
...             employee_plus_engineer.Engineer.engineer_info
...             == "Senior Customer Engagement Engineer",
...         )
...     )
... )
>>> for company_name, emp_name in session.execute(stmt):
...     print(f"{company_name} {emp_name}")
SELECT company.name, employee.name AS name_1
FROM company JOIN (employee LEFT OUTER JOIN engineer ON employee.id = engineer.id) ON company.id = employee.company_id
WHERE employee.name = ? OR engineer.engineer_info = ?
[...] ('SpongeBob', 'Senior Customer Engagement Engineer')
Krusty Krab SpongeBob
Krusty Krab Squidward
```

더 직접적으로, [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")은 모든 종류의 상속 매핑에서 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 따르는 조인을 그 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 대상의 특정 하위 타입으로 제한하는 데도 사용합니다. 위의 쿼리는 다음과 같이 엄격하게 `Engineer` 대상만을 기준으로 작성할 수 있습니다:

```pycon+sql
>>> stmt = (
...     select(Company.name, Engineer.name)
...     .join(Company.employees.of_type(Engineer))
...     .where(
...         or_(
...             Engineer.name == "SpongeBob",
...             Engineer.engineer_info == "Senior Customer Engagement Engineer",
...         )
...     )
... )
>>> for company_name, emp_name in session.execute(stmt):
...     print(f"{company_name} {emp_name}")
SELECT company.name, employee.name AS name_1
FROM company JOIN (employee JOIN engineer ON employee.id = engineer.id) ON company.id = employee.company_id
WHERE employee.name = ? OR engineer.engineer_info = ?
[...] ('SpongeBob', 'Senior Customer Engagement Engineer')
Krusty Krab SpongeBob
Krusty Krab Squidward
```

위에서 `with_polymorphic(Employee, [Engineer])`의 “다형성 selectable”이 아니라 `Engineer` 대상에 직접 조인하면, LEFT OUTER JOIN 대신 내부 JOIN을 사용한다는 유용한 특징이 있음을 볼 수 있습니다. 이는 SQL 최적화 프로그램의 관점에서 일반적으로 성능이 더 좋습니다.

### 다형성 하위 타입의 즉시 로딩

앞 섹션에서 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 함께 보여 준 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")의 사용법은 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`joinedload()`](relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 같은 [관계 로더 옵션](relationships.md#orm-queryguide-relationship-loaders)에도 동등하게 적용할 수 있습니다.

기본적인 예로, `Company` 객체를 로드하면서 전체 계층에 대한 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소를 사용하여 `Company.employees`의 모든 요소도 즉시 로드하고 싶다면 다음과 같이 작성할 수 있습니다:

```pycon+sql
>>> all_employees = with_polymorphic(Employee, "*")
>>> stmt = select(Company).options(selectinload(Company.employees.of_type(all_employees)))
>>> for company in session.scalars(stmt):
...     print(f"company: {company.name}")
...     print(f"employees: {company.employees}")
SELECT company.id, company.name
FROM company
[...] ()
SELECT employee.company_id, employee.id, employee.name, employee.type,
manager.id, manager.manager_name, engineer.id, engineer.engineer_info
FROM employee
LEFT OUTER JOIN manager ON employee.id = manager.id
LEFT OUTER JOIN engineer ON employee.id = engineer.id
WHERE employee.company_id IN (?)
[...] (1,)
company: Krusty Krab
employees: [Manager('Mr. Krabs'), Engineer('SpongeBob'), Engineer('Squidward')]
```

위의 쿼리는 앞의 [기존 즉시 로드에 selectin_polymorphic() 적용하기](#polymorphic-selectin-as-loader-option-target) 섹션에서 보여 준 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 버전과 직접 비교할 수 있습니다.

더 보기

[기존 즉시 로드에 selectin_polymorphic() 적용하기](#polymorphic-selectin-as-loader-option-target) - 대신 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")을 사용하여 위와 동등한 예를 보여 줍니다.

## 단일 상속 매핑에 대한 SELECT 문

단일 테이블 상속 설정

이 섹션에서는 하나의 테이블로 계층의 여러 클래스를 나타내는, [단일 테이블 상속](../inheritance.md#single-inheritance)에서 설명한 단일 테이블 상속을 다룹니다.

[이 섹션의 ORM 설정 보기](https://docs.sqlalchemy.org/en/21/orm/queryguide/_single_inheritance.html).

조인된 상속 매핑과 대조적으로, 단일 상속 매핑에 대한 SELECT 문의 구성은 더 간단한 편입니다. 모두 단일 상속인 계층에는 테이블이 하나뿐이기 때문입니다.

상속 계층이 모두 단일 상속이든 조인된 상속과 단일 상속이 섞여 있든, 단일 상속에 대한 SELECT 문은 추가 WHERE 기준으로 SELECT 문을 제한하여 기반 클래스에 대한 쿼리와 서브클래스에 대한 쿼리를 구별합니다.

예를 들어 `Employee`의 단일 상속 예제 매핑에 대한 쿼리는 테이블의 간단한 SELECT를 사용하여 `Manager`, `Engineer`, `Employee` 타입의 객체를 로드합니다:

```pycon+sql
>>> stmt = select(Employee).order_by(Employee.id)
>>> for obj in session.scalars(stmt):
...     print(f"{obj}")
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type
FROM employee ORDER BY employee.id
[...] ()
Manager('Mr. Krabs')
Engineer('SpongeBob')
Engineer('Squidward')
```

특정 서브클래스에 대한 로드를 내보내면 행을 제한하는 추가 기준이 SELECT에 더해집니다. 아래에서는 `Engineer` 엔티티에 대한 SELECT를 수행합니다:

```pycon+sql
>>> stmt = select(Engineer).order_by(Engineer.id)
>>> objects = session.scalars(stmt).all()
SELECT employee.id, employee.name, employee.type, employee.engineer_info
FROM employee
WHERE employee.type IN (?) ORDER BY employee.id
[...] ('engineer',)
>>> for obj in objects:
...     print(f"{obj}")
Engineer('SpongeBob')
Engineer('Squidward')
```

### 단일 상속의 어트리뷰트 로드 최적화하기

서브클래스의 어트리뷰트를 SELECT하는 방식과 관련한 단일 상속 매핑의 기본 동작은 조인된 상속과 비슷합니다. 즉 서브클래스 고유의 어트리뷰트는 기본적으로 여전히 두 번째 SELECT를 내보냅니다. 아래 예에서는 `Manager` 타입의 `Employee` 하나를 로드하지만, 요청된 클래스가 `Employee`이므로 `Manager.manager_name` 어트리뷰트는 기본적으로 존재하지 않으며 접근할 때 추가 SELECT를 내보냅니다:

```pycon+sql
>>> mr_krabs = session.scalars(select(Employee).where(Employee.name == "Mr. Krabs")).one()
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type
FROM employee
WHERE employee.name = ?
[...] ('Mr. Krabs',)
>>> mr_krabs.manager_name
SELECT employee.manager_name
FROM employee
WHERE employee.id = ? AND employee.type IN (?)
[...] (1, 'manager')
'Eugene H. Krabs'
```

이 동작을 바꾸려면, 조인된 상속 로딩에서 이러한 추가 어트리뷰트를 즉시 로드하는 데 사용한 것과 같은 일반 개념을 단일 상속에도 적용하며, 여기에는 [`selectin_polymorphic()`](#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션과 [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 옵션의 사용이 포함됩니다. 후자는 단순히 추가 열을 포함하며 SQL의 관점에서 단일 상속 매퍼에 더 효율적입니다:

```pycon+sql
>>> employees = with_polymorphic(Employee, "*")
>>> stmt = select(employees).order_by(employees.id)
>>> objects = session.scalars(stmt).all()
BEGIN (implicit)
SELECT employee.id, employee.name, employee.type,
employee.manager_name, employee.engineer_info
FROM employee ORDER BY employee.id
[...] ()
>>> for obj in objects:
...     print(f"{obj}")
Manager('Mr. Krabs')
Engineer('SpongeBob')
Engineer('Squidward')
>>> objects[0].manager_name
'Eugene H. Krabs'
```

단일 상속 서브클래스 매핑을 로드하는 오버헤드는 보통 미미하므로, 서브클래스 고유 어트리뷰트의 로딩이 흔할 것으로 예상되는 서브클래스에 대해 단일 상속 매핑이 `"inline"`으로 설정한 [`Mapper.polymorphic_load`](../mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수를 포함할 것을 권장합니다. 이 옵션을 포함하도록 수정한 [설정](https://docs.sqlalchemy.org/en/21/orm/queryguide/_single_inheritance.html)을 보여 주는 예는 다음과 같습니다:

```pycon+sql
>>> class Base(DeclarativeBase):
...     pass
>>> class Employee(Base):
...     __tablename__ = "employee"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     name: Mapped[str]
...     type: Mapped[str]
...
...     def __repr__(self):
...         return f"{self.__class__.__name__}({self.name!r})"
...
...     __mapper_args__ = {
...         "polymorphic_identity": "employee",
...         "polymorphic_on": "type",
...     }
>>> class Manager(Employee):
...     manager_name: Mapped[str] = mapped_column(nullable=True)
...     __mapper_args__ = {
...         "polymorphic_identity": "manager",
...         "polymorphic_load": "inline",
...     }
>>> class Engineer(Employee):
...     engineer_info: Mapped[str] = mapped_column(nullable=True)
...     __mapper_args__ = {
...         "polymorphic_identity": "engineer",
...         "polymorphic_load": "inline",
...     }
```

위의 매핑을 사용하면 `Employee` 엔티티에 대한 SELECT 문에 `Manager` 클래스와 `Engineer` 클래스의 열이 자동으로 포함됩니다:

```pycon+sql
>>> print(select(Employee))
SELECT employee.id, employee.name, employee.type,
employee.manager_name, employee.engineer_info
FROM employee
```

## 상속 로딩 API

| 객체 이름 | 설명 |
| --- | --- |
| [selectin_polymorphic](#sqlalchemy.orm.selectin_polymorphic)(base_cls, classes) | 서브클래스 고유의 모든 어트리뷰트에 대해 즉시 로드가 일어나야 함을 나타냅니다. |
| [with_polymorphic](#sqlalchemy.orm.with_polymorphic)(base, classes[, selectable, flat, ...]) | 주어진 기반의 하위 매퍼에 대한 열을 지정하는 [`AliasedClass`](api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 구성 요소를 만듭니다. |

***function* sqlalchemy.orm.with_polymorphic(*base: Type[_O] | [Mapper](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *classes: Literal['*'] | Iterable[Type[Any]]*, *selectable: Literal[False, None] | [FromClause](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") = False*, *flat: bool = False*, *polymorphic_on: [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any] | None = None*, *aliased: bool = False*, *innerjoin: bool = False*, *adapt_on_names: bool = False*, *name: str | None = None*, *_use_mapper_path: bool = False*) → [AliasedClass](api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")[_O]**
  주어진 기반의 하위 매퍼에 대한 열을 지정하는 [`AliasedClass`](api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 구성 요소를 만듭니다.

  이 메서드를 사용하면 각 하위 매퍼의 테이블이 FROM 절에 포함되고, 이 테이블에 filter() 기준을 사용할 수 있습니다. 결과 인스턴스에는 이러한 열도 이미 로드되어 있으므로 이 열을 “나중에 가져올” 필요가 없습니다.

  더 보기

  [with_polymorphic() 사용하기](#with-polymorphic) - [`with_polymorphic()`](#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")에 관한 전체 설명입니다.

  **매개변수:**
    - **base** – 별칭을 지정할 기반 클래스입니다.
    - **classes** – 기반 클래스를 상속하는 하나의 클래스나 매퍼, 또는 클래스/매퍼의 리스트입니다. 문자열 `'*'`일 수도 있으며, 이 경우 모든 하위 매핑된 클래스가 FROM 절에 추가됩니다.
    - **aliased** – True이면 selectable에 별칭이 지정됩니다. JOIN의 경우 [`with_polymorphic.flat`](#sqlalchemy.orm.with_polymorphic.params.flat "sqlalchemy.orm.with_polymorphic") 플래그를 True로 설정하지 않으면 JOIN이 서브쿼리 안에서 SELECT된다는 뜻이며, 더 간단한 사용 사례에는 이 플래그를 True로 설정할 것을 권장합니다.
    - **flat** – 불리언이며, [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체의 별칭이 서브쿼리를 만드는 대신 조인 안의 개별 테이블에 별칭을 지정하도록 [`FromClause.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 호출에 전달됩니다. 이는 오른쪽에 중첩된 조인과 관련하여 모든 최신 데이터베이스에서 일반적으로 지원되며 대체로 더 효율적인 쿼리를 만듭니다. 결과 SQL이 동작하는 한 이 플래그를 설정할 것을 권장합니다.
    - **selectable** –

      생성된 FROM 절 대신 사용할 테이블이나 서브쿼리입니다. 현재 SQLAlchemy는 테이블 사이의 UNION을 자동으로 생성할 수 없으므로, 원하는 클래스 중 하나라도 구체 테이블 상속을 사용하면 이 인수가 필요합니다. 사용하는 경우 `selectable` 인수는 모든 매핑된 클래스가 매핑한 테이블과 열의 전체 집합을 나타내야 합니다. 그렇지 않으면 고려되지 않은 매핑된 열 때문에 해당 테이블이 FROM 절에 직접 추가되어 보통 잘못된 결과로 이어집니다.

      기본값인 `False`로 두면 기반 매퍼에 할당된 다형성 selectable을 행을 선택하는 데 사용합니다. 그러나 `None`으로 전달할 수도 있으며, 그러면 구성된 다형성 selectable을 건너뛰고 대신 주어진 대상 클래스에 대한 임시 selectable을 구성합니다. 조인된 테이블 상속의 경우 이는 모든 대상 매퍼와 그 서브클래스를 포함하는 조인이 됩니다.
    - **polymorphic_on** – 주어진 selectable의 “판별자” 열로 사용할 열입니다. 주어지지 않으면 기반 클래스 매퍼의 polymorphic_on 어트리뷰트가 있을 경우 이를 사용합니다. 이는 기본적으로 다형성 로딩 동작이 없는 매핑에 유용합니다.
    - **innerjoin** – True이면 INNER JOIN을 사용합니다. 특정 하위 타입 하나만 쿼리하는 경우에만 지정해야 합니다.
    - **adapt_on_names** –

      [`aliased.adapt_on_names`](api.md#sqlalchemy.orm.aliased.params.adapt_on_names "sqlalchemy.orm.aliased") 매개변수를 별칭 객체에 전달합니다. 주어진 selectable이 기존 매핑된 selectable과 직접 관련되지 않은 상황에서 유용할 수 있습니다.

      버전 1.4.33에 추가.
    - **name** –

      생성된 [`AliasedClass`](api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")에 부여하는 이름입니다.

      버전 2.0.31에 추가.

***function* sqlalchemy.orm.selectin_polymorphic(*base_cls: _EntityType[Any]*, *classes: Iterable[Type[Any]]*) → _AbstractLoad**
  서브클래스 고유의 모든 어트리뷰트에 대해 즉시 로드가 일어나야 함을 나타냅니다.

  이는 일치한 모든 기본 키 값에 대해 IN을 사용하는 추가 SELECT를 사용하며, `mapper.polymorphic_load` 매개변수의 `"selectin"` 설정을 쿼리별로 적용하는 것에 해당합니다.

  더 보기

  [selectin_polymorphic() 사용하기](#polymorphic-selectin)

ORM 쿼리 안내

다음 쿼리 안내 섹션: [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md)
