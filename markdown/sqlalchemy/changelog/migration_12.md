<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_12.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 1.2의 새로운 점은?

이 문서에 관하여

이 문서는 SQLAlchemy 버전 1.1과 SQLAlchemy 버전 1.2 사이의 변경 사항을 설명합니다.

## 소개

이 가이드는 SQLAlchemy 버전 1.2의 새로운 점을 소개하고, 애플리케이션을 SQLAlchemy 1.1 시리즈에서 1.2로 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 설명합니다.

하위 호환되지 않을 수 있는 동작 변경에 대해서는 동작 변경에 관한 절을 주의 깊게 검토하세요.

## 플랫폼 지원

### Python 2.7 이상을 대상으로 함

SQLAlchemy 1.2는 이제 최소 Python 버전을 2.7로 올리며 2.6을 더 이상 지원하지 않습니다. Python 2.6에서 지원되지 않던 새로운 언어 기능이 1.2 시리즈에 병합될 것으로 예상됩니다. Python 3 지원의 경우 SQLAlchemy는 현재 버전 3.5와 3.6에서 테스트됩니다.

## 새 기능 및 개선 - ORM

### “베이크된” 로딩이 이제 지연 로딩의 기본값

1.0 시리즈에서 처음 도입된 [`sqlalchemy.ext.baked`](../orm/extensions/baked.md#module-sqlalchemy.ext.baked "sqlalchemy.ext.baked") 확장은 이른바 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 객체를 구성할 수 있게 합니다. 이 객체는 쿼리의 구조를 나타내는 캐시 키와 함께 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 생성합니다. 이 캐시 키는 결과로 나온 문자열 SQL 문에 연결되므로, 이후 같은 구조의 다른 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 사용하면 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 만들고 그 안에서 핵심 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체를 만드는 오버헤드와 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 문자열로 컴파일하는 오버헤드를 모두 건너뜁니다. 그 결과 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 구성하고 내보내는 데 일반적으로 따르는 함수 호출 오버헤드의 대부분이 제거됩니다.

이제 ORM은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구문의 지연 로딩을 위한 “지연” 쿼리를 생성할 때, 예를 들어 기본 `lazy="select"` 관계 로더 전략의 경우, 기본적으로 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 사용합니다. 이로써 컬렉션과 관련 객체를 로드하기 위해 지연 로딩 쿼리를 사용하는 애플리케이션에서 함수 호출이 크게 줄어듭니다. 이전에는 1.0과 1.1에서 전역 API 메서드를 사용하거나 `baked_select` 전략을 사용해 이 기능을 쓸 수 있었으나, 이제는 이것이 이 동작의 유일한 구현입니다. 또한 지연 로딩 이후에 효력을 갖는 추가 로더 옵션이 있는 객체에 대해서도 캐싱이 이루어질 수 있도록 기능을 개선했습니다.

캐싱 동작은 [`relationship.bake_queries`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.bake_queries "sqlalchemy.orm.relationship") 플래그를 사용해 관계별로 비활성화할 수 있습니다. 이 플래그는 캐싱과 호환되지 않는 사용자 정의 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구현을 사용하는 관계처럼 매우 특수한 경우를 위해 제공됩니다.

[#3954](https://www.sqlalchemy.org/trac/ticket/3954)

### IN을 사용해 모든 컬렉션을 한 번에 로드하는 새로운 “selectin” 즉시 로딩

“selectin” 로딩이라는 새로운 즉시 로더가 추가되었습니다. 여러 면에서 “subquery” 로딩과 비슷하지만, 캐시할 수 있고 더 효율적인 더 단순한 SQL 문을 생성합니다.

다음과 같은 쿼리가 있다고 합시다:

```python
q = (
    session.query(User)
    .filter(User.name.like("%ed%"))
    .options(subqueryload(User.addresses))
)
```

생성되는 SQL은 `User`에 대한 쿼리와 그 뒤를 잇는 `User.addresses`의 subqueryload입니다(매개변수도 함께 나열되어 있습니다).

```sql
SELECT users.id AS users_id, users.name AS users_name
FROM users
WHERE users.name LIKE ?
('%ed%',)

SELECT addresses.id AS addresses_id,
       addresses.user_id AS addresses_user_id,
       addresses.email_address AS addresses_email_address,
       anon_1.users_id AS anon_1_users_id
FROM (SELECT users.id AS users_id
FROM users
WHERE users.name LIKE ?) AS anon_1
JOIN addresses ON anon_1.users_id = addresses.user_id
ORDER BY anon_1.users_id
('%ed%',)
```

“selectin” 로딩을 사용하면, 대신 부모 쿼리에서 로드된 실제 기본 키 값을 참조하는 SELECT를 얻습니다:

```python
q = (
    session.query(User)
    .filter(User.name.like("%ed%"))
    .options(selectinload(User.addresses))
)
```

다음을 생성합니다.

```sql
SELECT users.id AS users_id, users.name AS users_name
FROM users
WHERE users.name LIKE ?
('%ed%',)

SELECT users_1.id AS users_1_id,
       addresses.id AS addresses_id,
       addresses.user_id AS addresses_user_id,
       addresses.email_address AS addresses_email_address
FROM users AS users_1
JOIN addresses ON users_1.id = addresses.user_id
WHERE users_1.id IN (?, ?)
ORDER BY users_1.id
(1, 3)
```

위 SELECT 문에는 다음과 같은 장점이 있습니다.

- 서브쿼리를 사용하지 않고 INNER JOIN만 사용하므로, 서브쿼리를 좋아하지 않는 MySQL 같은 데이터베이스에서 훨씬 더 잘 동작합니다.
- 구조가 원래 쿼리와 독립적입니다. 새로운 [확장 IN 매개변수 시스템](#change-3953)과 함께 대부분의 경우 “베이크된” 쿼리를 사용해 문자열 SQL을 캐시할 수 있어 쿼리당 오버헤드가 크게 줄어듭니다.
- 쿼리가 주어진 기본 키 식별자 목록에 대해서만 가져오므로, 데이터베이스 드라이버가 여러 개의 동시 커서를 허용한다면(SQLite, PostgreSQL. MySQL 드라이버나 SQL Server ODBC 드라이버는 **해당하지 않음**) “selectin” 로딩은 SELECT 결과를 한 번에 한 묶음씩 처리하는 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")와 잠재적으로 호환됩니다. 조인 즉시 로딩과 서브쿼리 즉시 로딩은 모두 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")와 호환되지 않습니다.

selectin 즉시 로딩의 단점은 IN 매개변수 목록이 커서 SQL 쿼리가 커질 수 있다는 점입니다. IN 매개변수 목록 자체는 500개 단위로 묶이므로, 선두 객체가 500개를 넘는 결과 집합에서는 추가 “SELECT IN” 쿼리가 더 뒤따릅니다. 또한 복합 기본 키 지원은 `(table.column_one, table_column_two) IN ((?, ?), (?, ?) (?, ?))`처럼 IN에 튜플을 사용할 수 있는 데이터베이스의 능력에 달려 있습니다. 현재 PostgreSQL과 MySQL은 이 구문과 호환되는 것으로 알려져 있으며 SQLite는 호환되지 않습니다.

더 보기

[select IN 로딩](../orm/queryguide/relationships.md#selectin-eager-loading)

[#3944](https://www.sqlalchemy.org/trac/ticket/3944)

### 별도의 IN 쿼리로 서브클래스를 로드하는 “selectin” 다형성 로딩

방금 [IN을 사용해 모든 컬렉션을 한 번에 로드하는 새로운 “selectin” 즉시 로딩](#change-3944)에서 설명한 “selectin” 관계 로딩 기능과 비슷한 방식으로 “selectin” 다형성 로딩이 있습니다. 이는 주로 조인 즉시 로딩에 맞춘 다형성 로딩 기능으로, 기본 엔티티는 단순한 SELECT 문으로 로드하고 추가 서브클래스의 어트리뷰트는 추가 SELECT 문으로 로드할 수 있게 합니다.

```pycon+sql
>>> from sqlalchemy.orm import selectin_polymorphic

>>> query = session.query(Employee).options(
...     selectin_polymorphic(Employee, [Manager, Engineer])
... )

>>> query.all()
SELECT
    employee.id AS employee_id,
    employee.name AS employee_name,
    employee.type AS employee_type
FROM employee
()

SELECT
    engineer.id AS engineer_id,
    employee.id AS employee_id,
    employee.type AS employee_type,
    engineer.engineer_name AS engineer_engineer_name
FROM employee JOIN engineer ON employee.id = engineer.id
WHERE employee.id IN (?, ?)
(1, 2)

SELECT
    manager.id AS manager_id,
    employee.id AS employee_id,
    employee.type AS employee_type,
    manager.manager_name AS manager_manager_name
FROM employee JOIN manager ON employee.id = manager.id
WHERE employee.id IN (?)
(3,)
```

더 보기

[selectin_polymorphic() 사용하기](../orm/queryguide/inheritance.md#polymorphic-selectin)

[#3948](https://www.sqlalchemy.org/trac/ticket/3948)

### 임시 SQL 표현식을 받을 수 있는 ORM 어트리뷰트

새로운 ORM 어트리뷰트 타입 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")이 추가되었습니다. [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")와 비슷하지만 SQL 표현식이 쿼리 시점에 새 옵션 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 사용해 결정된다는 점이 다릅니다. 지정하지 않으면 어트리뷰트는 기본적으로 `None`이 됩니다:

```python
from sqlalchemy.orm import query_expression
from sqlalchemy.orm import with_expression

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    x = Column(Integer)
    y = Column(Integer)

    # will be None normally...
    expr = query_expression()

# but let's give it x + y
a1 = session.query(A).options(with_expression(A.expr, A.x + A.y)).first()
print(a1.expr)
```

더 보기

[매핑된 어트리뷰트로서의 쿼리 시점 SQL 표현식](../orm/mapped_sql_expr.md#mapper-querytime-expression)

[#3058](https://www.sqlalchemy.org/trac/ticket/3058)

### ORM의 다중 테이블 삭제 지원

ORM [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드는 [DELETE에 대한 다중 테이블 조건 지원](#change-959)에서 도입된 대로 DELETE에 대한 다중 테이블 조건을 지원합니다. 이 기능은 0.8에서 처음 도입되고 [Query.update()가 UPDATE..FROM을 지원](migration_08.md#change-orm-2365)에서 설명한 UPDATE의 다중 테이블 조건과 같은 방식으로 동작합니다.

아래에서는 `SomeOtherEntity`에 대한 FROM 절(또는 백엔드에 따라 그에 상응하는 것)을 추가해 `SomeEntity`에 대한 DELETE를 내보냅니다:

```python
query(SomeEntity).filter(SomeEntity.id == SomeOtherEntity.id).filter(
    SomeOtherEntity.foo == "bar"
).delete()
```

더 보기

[DELETE에 대한 다중 테이블 조건 지원](#change-959)

[#959](https://www.sqlalchemy.org/trac/ticket/959)

### 하이브리드, 복합 값의 대량 업데이트 지원

하이브리드 어트리뷰트(예: [`sqlalchemy.ext.hybrid`](../orm/extensions/hybrid.md#module-sqlalchemy.ext.hybrid "sqlalchemy.ext.hybrid"))와 복합 어트리뷰트([복합 열 타입](../orm/composites.md#mapper-composite))는 이제 모두 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")를 사용할 때 UPDATE 문의 SET 절에서 사용할 수 있습니다.

하이브리드의 경우 단순한 표현식을 직접 사용하거나, 새 데코레이터 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression")을 사용해 값을 여러 열/표현식으로 나눌 수 있습니다:

```python
class Person(Base):
    # ...

    first_name = Column(String(10))
    last_name = Column(String(10))

    @hybrid.hybrid_property
    def name(self):
        return self.first_name + " " + self.last_name

    @name.expression
    def name(cls):
        return func.concat(cls.first_name, " ", cls.last_name)

    @name.update_expression
    def name(cls, value):
        f, l = value.split(" ", 1)
        return [(cls.first_name, f), (cls.last_name, l)]
```

위에서 UPDATE는 다음과 같이 렌더링할 수 있습니다:

```python
session.query(Person).filter(Person.id == 5).update({Person.name: "Dr. No"})
```

복합 값에도 비슷한 기능을 사용할 수 있으며, 대량 UPDATE를 위해 복합 값이 개별 열로 나뉩니다:

```python
session.query(Vertex).update({Edge.start: Point(3, 4)})
```

더 보기

[ORM 대량 INSERT 및 UPDATE 지원하기](../orm/extensions/hybrid.md#hybrid-bulk-update)

### 하이브리드 어트리뷰트가 서브클래스 간 재사용, @getter 재정의를 지원

[`sqlalchemy.ext.hybrid.hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 클래스는 이제 `@setter`, `@expression` 등의 변경자를 여러 서브클래스에 걸쳐 여러 번 호출하는 것을 지원하며, 특정 하이브리드를 여러 서브클래스나 다른 클래스에서 용도에 맞게 다시 쓸 수 있도록 `@getter` 변경자를 제공합니다. 이는 이제 표준 Python의 `@property` 동작과 비슷합니다:

```python
class FirstNameOnly(Base):
    # ...

    first_name = Column(String)

    @hybrid_property
    def name(self):
        return self.first_name

    @name.setter
    def name(self, value):
        self.first_name = value

class FirstNameLastName(FirstNameOnly):
    # ...

    last_name = Column(String)

    @FirstNameOnly.name.getter
    def name(self):
        return self.first_name + " " + self.last_name

    @name.setter
    def name(self, value):
        self.first_name, self.last_name = value.split(" ", maxsplit=1)

    @name.expression
    def name(cls):
        return func.concat(cls.first_name, " ", cls.last_name)
```

위에서 `FirstNameLastName` 서브클래스는 `FirstNameOnly.name` 하이브리드를 새 서브클래스에 맞게 다시 쓰기 위해 이를 참조합니다. 이는 `@getter`, `@setter` 호출은 물론 `@expression` 같은 다른 모든 변경자 메서드의 호출마다 하이브리드 객체를 새 객체로 복사해 이전 하이브리드의 정의를 그대로 두는 방식으로 이루어집니다. 이전에는 `@setter` 같은 메서드가 기존 하이브리드를 제자리에서 수정해 슈퍼클래스의 정의를 방해했습니다.

참고

경우에 따라 [`QueryableAttribute`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")와의 이름 충돌을 피하기 위해 특수 한정자 [`hybrid_property.overrides`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.overrides "sqlalchemy.ext.hybrid.hybrid_property.overrides")가 필요할 수 있으므로, [`hybrid_property.expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")과 [`hybrid_property.comparator()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator")를 재정의하는 방법에 관한 중요한 참고 사항은 [서브클래스에서 하이브리드 프로퍼티 재사용하기](../orm/extensions/hybrid.md#hybrid-reuse-subclass)의 문서를 반드시 읽으세요.

참고

`@hybrid_property`의 이 변경은 `@hybrid_property`에 setter와 다른 상태를 추가할 때 **메서드가 원래 하이브리드의 이름을 유지해야 함**을 의미합니다. 그렇지 않으면 추가 상태가 있는 새 하이브리드가 일치하지 않는 이름으로 클래스에 존재하게 됩니다. 이는 표준 Python의 일부인 `@property` 구문과 같은 동작입니다:

```python
class FirstNameOnly(Base):
    @hybrid_property
    def name(self):
        return self.first_name

    # WRONG - will raise AttributeError: can't set attribute when
    # assigning to .name
    @name.setter
    def _set_name(self, value):
        self.first_name = value

class FirstNameOnly(Base):
    @hybrid_property
    def name(self):
        return self.first_name

    # CORRECT - note regular Python @property works the same way
    @name.setter
    def name(self, value):
        self.first_name = value
```

[#3911](https://www.sqlalchemy.org/trac/ticket/3911)

[#3912](https://www.sqlalchemy.org/trac/ticket/3912)

### 새로운 bulk_replace 이벤트

[@validates 메서드가 대량 컬렉션 설정 시 비교 전에 모든 값을 받음](#change-3896-validates)에서 설명한 유효성 검사 사용 사례에 맞추기 위해 새 [`AttributeEvents.bulk_replace()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace") 메서드가 추가되었으며, 이는 [`AttributeEvents.append()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append") 및 [`AttributeEvents.remove()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.remove "sqlalchemy.orm.AttributeEvents.remove") 이벤트와 함께 호출됩니다. “bulk_replace”는 “append”와 “remove”보다 먼저 호출되므로, 기존 컬렉션과 비교하기 전에 컬렉션을 수정할 수 있습니다. 그런 다음 개별 항목이 새 대상 컬렉션에 추가되며, 이전 동작과 마찬가지로 컬렉션에 새로 들어온 항목에 대해 “append” 이벤트가 발생합니다. 아래는 “bulk_replace”와 “append”를 동시에 보여 주며, 컬렉션 할당을 사용하면 “append”가 이미 “bulk_replace”에서 처리된 객체를 받는다는 점도 보여 줍니다. 새 심볼 `attributes.OP_BULK_REPLACE`를 사용해 이 “append” 이벤트가 대량 교체의 두 번째 부분인지 판단할 수 있습니다:

```python
from sqlalchemy.orm.attributes import OP_BULK_REPLACE

@event.listens_for(SomeObject.collection, "bulk_replace")
def process_collection(target, values, initiator):
    values[:] = [_make_value(value) for value in values]

@event.listens_for(SomeObject.collection, "append", retval=True)
def process_collection(target, value, initiator):
    # make sure bulk_replace didn't already do it
    if initiator is None or initiator.op is not OP_BULK_REPLACE:
        return _make_value(value)
    else:
        return value
```

[#3896](https://www.sqlalchemy.org/trac/ticket/3896)

### sqlalchemy.ext.mutable을 위한 새로운 “modified” 이벤트 핸들러

새 이벤트 핸들러 [`AttributeEvents.modified()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.modified "sqlalchemy.orm.AttributeEvents.modified")가 추가되었습니다. 이는 보통 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장에서 호출되는 [`flag_modified()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified") 메서드 호출에 대응해 트리거됩니다:

```python
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.ext.mutable import MutableDict
from sqlalchemy import event

Base = declarative_base()

class MyDataClass(Base):
    __tablename__ = "my_data"
    id = Column(Integer, primary_key=True)
    data = Column(MutableDict.as_mutable(JSONEncodedDict))

@event.listens_for(MyDataClass.data, "modified")
def modified_json(instance):
    print("json value modified:", instance.data)
```

위에서 이벤트 핸들러는 `.data` 딕셔너리에 제자리 변경이 일어날 때 트리거됩니다.

[#3303](https://www.sqlalchemy.org/trac/ticket/3303)

### Session.refresh에 “for update” 인수 추가

[`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드에 새 인수 [`Session.refresh.with_for_update`](../orm/session_api.md#sqlalchemy.orm.Session.refresh.params.with_for_update "sqlalchemy.orm.Session.refresh")를 추가했습니다. `Query.with_lockmode()` 메서드가 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")로 대체되어 사용 중단되었을 때, [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 새 옵션을 반영하도록 업데이트되지 않았습니다:

```python
session.refresh(some_object, with_for_update=True)
```

[`Session.refresh.with_for_update`](../orm/session_api.md#sqlalchemy.orm.Session.refresh.params.with_for_update "sqlalchemy.orm.Session.refresh") 인수는 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")에 전달되는 것과 같은 인수로 전달될 옵션의 딕셔너리를 받습니다:

```python
session.refresh(some_objects, with_for_update={"read": True})
```

새 매개변수는 [`Session.refresh.lockmode`](../orm/session_api.md#sqlalchemy.orm.Session.refresh.params.lockmode "sqlalchemy.orm.Session.refresh") 매개변수를 대체합니다.

[#3991](https://www.sqlalchemy.org/trac/ticket/3991)

### MutableSet, MutableList에서 제자리 변경 연산자가 동작

[`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")에 제자리 변경 연산자 `__ior__`, `__iand__`, `__ixor__`, `__isub__`를, [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")에 `__iadd__`를 구현했습니다. 이전에도 이 메서드들은 컬렉션을 성공적으로 업데이트했지만 변경 이벤트를 올바르게 발생시키지 않았습니다. 이 연산자들은 전과 같이 컬렉션을 변경하면서, 추가로 변경 사항이 다음 플러시 과정의 일부가 되도록 올바른 변경 이벤트를 발생시킵니다:

```python
model = session.query(MyModel).first()
model.json_set &= {1, 3}
```

[#3853](https://www.sqlalchemy.org/trac/ticket/3853)

### AssociationProxy any(), has(), contains()가 연쇄된 연관 프록시와 함께 동작

`AssociationProxy.any()`, `AssociationProxy.has()`, `AssociationProxy.contains()` 비교 메서드는 이제 그 자체도 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")인 어트리뷰트로의 연결을 재귀적으로 지원합니다. 아래에서 `A.b_values`는 `AtoB.bvalue`에 연결되는 연관 프록시이며, 후자는 그 자체가 `B`에 대한 연관 프록시입니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

    b_values = association_proxy("atob", "b_value")
    c_values = association_proxy("atob", "c_value")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    value = Column(String)

    c = relationship("C")

class C(Base):
    __tablename__ = "c"
    id = Column(Integer, primary_key=True)
    b_id = Column(ForeignKey("b.id"))
    value = Column(String)

class AtoB(Base):
    __tablename__ = "atob"

    a_id = Column(ForeignKey("a.id"), primary_key=True)
    b_id = Column(ForeignKey("b.id"), primary_key=True)

    a = relationship("A", backref="atob")
    b = relationship("B", backref="atob")

    b_value = association_proxy("b", "value")
    c_value = association_proxy("b", "c")
```

`AssociationProxy.contains()`를 사용해 `A.b_values`에 대해 쿼리하면 두 프록시 `A.b_values`, `AtoB.b_value`를 가로질러 쿼리할 수 있습니다.

```pycon+sql
>>> s.query(A).filter(A.b_values.contains("hi")).all()
SELECT a.id AS a_id
FROM a
WHERE EXISTS (SELECT 1
FROM atob
WHERE a.id = atob.a_id AND (EXISTS (SELECT 1
FROM b
WHERE b.id = atob.b_id AND b.value = :value_1)))
```

마찬가지로 `AssociationProxy.any()`를 사용해 `A.c_values`에 대해 쿼리하면 두 프록시 `A.c_values`, `AtoB.c_value`를 가로질러 쿼리할 수 있습니다.

```pycon+sql
>>> s.query(A).filter(A.c_values.any(value="x")).all()
SELECT a.id AS a_id
FROM a
WHERE EXISTS (SELECT 1
FROM atob
WHERE a.id = atob.a_id AND (EXISTS (SELECT 1
FROM b
WHERE b.id = atob.b_id AND (EXISTS (SELECT 1
FROM c
WHERE b.id = c.b_id AND c.value = :value_1)))))
```

[#3769](https://www.sqlalchemy.org/trac/ticket/3769)

### 샤딩을 지원하기 위한 식별 키 개선

ORM이 사용하는 식별 키 구조에 이제 추가 멤버가 포함되어, 서로 다른 컨텍스트에서 비롯된 동일한 두 기본 키가 같은 식별 맵 안에 공존할 수 있습니다.

[수평 샤딩](../orm/examples.md#examples-sharding)의 예제가 이 동작을 보여 주도록 업데이트되었습니다. 이 예제는 종속 `WeatherReport` 객체를 참조하는 샤딩된 클래스 `WeatherLocation`을 보여 주며, `WeatherReport` 클래스는 단순한 정수 기본 키를 저장하는 테이블에 매핑됩니다. 서로 다른 데이터베이스의 두 `WeatherReport` 객체가 같은 기본 키 값을 가질 수 있습니다. 이 예제는 이제 새로운 `identity_token` 필드가 이 차이를 추적하므로 두 객체가 같은 식별 맵에 공존할 수 있음을 보여 줍니다:

```python
tokyo = WeatherLocation("Asia", "Tokyo")
newyork = WeatherLocation("North America", "New York")

tokyo.reports.append(Report(80.0))
newyork.reports.append(Report(75))

sess = create_session()

sess.add_all([tokyo, newyork, quito])

sess.commit()

# the Report class uses a simple integer primary key.  So across two
# databases, a primary key will be repeated.  The "identity_token" tracks
# in memory that these two identical primary keys are local to different
# databases.

newyork_report = newyork.reports[0]
tokyo_report = tokyo.reports[0]

assert inspect(newyork_report).identity_key == (Report, (1,), "north_america")
assert inspect(tokyo_report).identity_key == (Report, (1,), "asia")

# the token representing the originating shard is also available directly

assert inspect(newyork_report).identity_token == "north_america"
assert inspect(tokyo_report).identity_token == "asia"
```

[#4137](https://www.sqlalchemy.org/trac/ticket/4137)

## 새 기능 및 개선 - Core

### Boolean 데이터 타입이 이제 True/False/None 값을 엄격하게 강제

버전 1.1에서 [네이티브가 아닌 불리언 정수 값을 모든 경우에 0/1/None으로 강제 변환](migration_11.md#change-3730)에 설명된 변경은 문자열처럼 정수가 아닌 값이 주어졌을 때 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이 동작하는 방식을 바꾸는 의도하지 않은 부작용을 낳았습니다. 특히 이전에는 `False` 값이 생성되던 문자열 값 `"0"`이 이제 `True`를 만들어 냈습니다. 설상가상으로 이 동작 변경은 일부 백엔드에만 적용되고 다른 백엔드에는 적용되지 않아, [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")에 문자열 `"0"` 값을 보내는 코드가 백엔드마다 일관성 없이 깨졌습니다.

이 문제의 궁극적인 해결책은 **Boolean에서 문자열 값을 지원하지 않는 것**이므로, 1.2에서는 정수가 아니거나 True/False/None이 아닌 값을 전달하면 확실하게 `TypeError`가 발생합니다. 또한 정수 값은 0과 1만 허용됩니다.

불리언 값을 더 자유롭게 해석하려는 애플리케이션에서는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용해야 합니다. 아래는 1.1 이전 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입의 “자유로운” 동작을 허용하는 레시피입니다:

```python
from sqlalchemy import Boolean
from sqlalchemy import TypeDecorator

class LiberalBoolean(TypeDecorator):
    impl = Boolean

    def process_bind_param(self, value, dialect):
        if value is not None:
            value = bool(int(value))
        return value
```

[#4102](https://www.sqlalchemy.org/trac/ticket/4102)

### 연결 풀에 비관적 연결 끊김 감지 추가

연결 풀 문서에는 오랫동안 [`ConnectionEvents.engine_connect()`](../core/events.md#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") 엔진 이벤트를 사용해, 체크아웃된 연결에서 단순한 문을 내보내 연결이 살아 있는지 테스트하는 레시피가 실려 있었습니다. 이제 이 레시피의 기능은 적절한 방언과 함께 사용할 때 연결 풀 자체에 추가되었습니다. 새 매개변수 [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 사용하면 체크아웃되는 각 연결이 반환되기 전에 유효한지 테스트됩니다:

```python
engine = create_engine("mysql+pymysql://", pool_pre_ping=True)
```

“pre-ping” 방식은 연결 풀 체크아웃에 약간의 지연을 더하지만, 트랜잭션 지향적인 일반적인 애플리케이션(대부분의 ORM 애플리케이션 포함)에서는 이 오버헤드가 미미하며, 오류를 발생시켜 애플리케이션이 작업을 포기하거나 재시도하게 만드는 오래된 연결을 얻는 문제를 없애 줍니다.

이 기능은 진행 중인 트랜잭션이나 SQL 작업 안에서 끊어진 연결은 처리하지 **않습니다**. 애플리케이션이 이런 경우에서도 복구해야 한다면, 이러한 오류를 예상해 자체 작업 재시도 로직을 사용해야 합니다.

더 보기

[연결 끊김 처리 - 비관적](../core/pooling.md#pool-disconnects-pessimistic)

[#3919](https://www.sqlalchemy.org/trac/ticket/3919)

### IN / NOT IN 연산자의 빈 컬렉션 동작을 이제 구성할 수 있음, 기본 표현식 단순화

거짓으로 간주되는 `column.in_([])` 같은 표현식은 이제 기본적으로 `column != column` 대신 `1 != 1` 표현식을 생성합니다. 이는 NULL로 평가되는 SQL 표현식이나 열을 빈 집합과 비교하는 쿼리의 **결과를 바꾸어**, NULL이 아니라 불리언 값 거짓 또는 (NOT IN의 경우) 참을 만들어 냅니다. 이 조건에서 발생하던 경고도 제거되었습니다. 이전 동작은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 대한 [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine") 매개변수를 사용해 쓸 수 있습니다.

SQL에서 IN과 NOT IN 연산자는 명시적으로 비어 있는 값 컬렉션과의 비교를 지원하지 않습니다. 즉, 다음 구문은 허용되지 않습니다.

```sql
mycolumn IN ()
```

이를 우회하기 위해 SQLAlchemy와 다른 데이터베이스 라이브러리는 이 조건을 감지하고, “빈 집합”에는 아무것도 없으므로 “col IN ()”은 항상 거짓이라는 이론에 근거해 거짓으로(NOT IN의 경우 참으로) 평가되는 대체 표현식을 렌더링합니다. 일반적으로 여러 데이터베이스에 이식할 수 있고 WHERE 절의 컨텍스트에서 동작하는 거짓/참 상수를 만들기 위해, 거짓으로 평가되는 `1 != 1`과 참으로 평가되는 `1 = 1` 같은 단순한 항진식을 사용합니다(단순한 상수 “0”이나 “1”은 WHERE 절의 대상으로 동작하지 않는 경우가 많습니다).

SQLAlchemy도 초기에는 이 방식으로 시작했지만, 곧 “column”이 NULL이면 SQL 표현식 `column IN ()`이 거짓으로 평가되지 않을 것이라는 이론이 제기되었습니다. “NULL”은 “알 수 없음”을 의미하고 SQL에서 NULL과의 비교는 보통 NULL을 생성하므로, 이 표현식도 NULL을 생성하리라는 것입니다.

이 결과를 시뮬레이션하기 위해 SQLAlchemy는 `1 != 1` 대신, 빈 “IN”에는 `expr != expr` 표현식을, 빈 “NOT IN”에는 `expr = expr`를 사용하도록 바뀌었습니다. 즉, 고정된 값 대신 표현식의 실제 왼쪽 항을 사용합니다. 전달된 표현식의 왼쪽 항이 NULL로 평가되면 비교 전체도 거짓이나 참 대신 NULL 결과를 얻습니다.

안타깝게도 결국 사용자들은 이 표현식이 일부 쿼리 플래너에 매우 심각한 성능 영향을 준다고 불만을 제기했습니다. 그 시점에 빈 IN 표현식을 만나면 경고를 내보내도록 했습니다. SQLAlchemy가 계속 “올바르게” 동작하는 쪽을 택하고, 빈 IN 조건은 보통 안전하게 생략할 수 있으므로 이를 생성하는 코드를 전반적으로 피하도록 사용자에게 권고한 것입니다. 그러나 들어오는 값 집합이 비어 있을 수 있는, 입력 변수로부터 동적으로 만들어지는 쿼리의 경우에는 당연히 부담스러운 일입니다.

최근 몇 달 사이에 이 결정의 원래 가정에 의문이 제기되었습니다. “NULL IN ()” 표현식이 NULL을 반환해야 한다는 생각은 이론일 뿐이었으며, 데이터베이스가 그 구문을 지원하지 않으므로 테스트할 수 없었습니다. 그러나 알고 보니, 다음과 같이 빈 집합을 시뮬레이션해 관계형 데이터베이스가 “NULL IN ()”에 대해 어떤 값을 반환할지 실제로 물어볼 수 있습니다.

```sql
SELECT NULL IN (SELECT 1 WHERE 1 != 1)
```

위 테스트를 통해 데이터베이스들조차 답에 합의하지 못한다는 것을 알 수 있습니다. 대부분의 사람들이 가장 “올바른” 데이터베이스로 여기는 PostgreSQL은 False를 반환합니다. “NULL”이 “알 수 없음”을 나타내더라도 “빈 집합”은 알 수 없는 모든 값을 포함해 아무것도 존재하지 않음을 의미하기 때문입니다. 반면 MySQL과 MariaDB는 위 표현식에 대해 NULL을 반환하며, “NULL과의 모든 비교는 NULL을 반환한다”는 더 일반적인 동작을 기본으로 합니다.

SQLAlchemy의 SQL 아키텍처는 이 설계 결정이 처음 내려졌을 때보다 더 정교해졌으므로, 이제 SQL 문자열 컴파일 시점에 어느 동작이든 호출할 수 있습니다. 이전에는 비교 표현식으로의 변환이 생성 시점, 즉 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")이나 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 연산자가 호출되는 순간에 이루어졌습니다. 컴파일 시점 동작에서는 방언 자체에 어느 방식이든, 즉 “정적” `1 != 1` 비교 또는 “동적” `expr != expr` 비교를 호출하도록 지시할 수 있습니다. 기본값은 “정적” 비교로 **변경**되었습니다. 이것이 어차피 PostgreSQL이 보일 동작과 일치하고 대다수 사용자가 선호하는 것이기도 하기 때문입니다. 이는 null 표현식을 빈 집합과 비교하는 쿼리, 특히 부정 `where(~null_expr.in_([]))`을 쿼리하는 경우의 **결과를 바꿉니다**. 이제 NULL이 아니라 참으로 평가되기 때문입니다.

이제 이 동작은 [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine") 플래그로 제어할 수 있습니다. 기본값은 `"static"` 설정이며 `"dynamic"` 또는 `"dynamic_warn"`으로도 설정할 수 있습니다. `"dynamic_warn"` 설정은 `expr != expr`와 함께 성능 경고를 내보내던 이전 동작과 같습니다. 그러나 대부분의 사용자는 “static” 기본값을 반길 것으로 예상됩니다.

[#3907](https://www.sqlalchemy.org/trac/ticket/3907)

### 늦게 확장되는 IN 매개변수 집합으로 캐시된 문에서 IN 표현식 허용

“확장(expanding)”이라는 새로운 종류의 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 추가했습니다. 이는 요소 목록이 문 컴파일 시점이 아니라 문 실행 시점에 개별 바인드 매개변수로 렌더링되는 `IN` 표현식에서 사용하기 위한 것입니다. 이로써 단일 바인드 매개변수 이름을 여러 요소의 IN 표현식에 연결할 수 있고, IN 표현식에 쿼리 캐싱도 사용할 수 있습니다. 이 새 기능 덕분에 관련 기능인 “select in” 로딩과 “polymorphic in” 로딩이 베이크된 쿼리 확장을 활용해 호출 오버헤드를 줄일 수 있습니다:

```python
stmt = select([table]).where(table.c.col.in_(bindparam("foo", expanding=True)))
conn.execute(stmt, {"foo": [1, 2, 3]})
```

이 기능은 1.2 시리즈 내에서 **실험적**인 것으로 간주해야 합니다.

[#3953](https://www.sqlalchemy.org/trac/ticket/3953)

### 비교 연산자의 연산자 우선순위 평탄화

IN, LIKE, 등호, IS, MATCH와 그 밖의 비교 연산자 같은 연산자의 연산자 우선순위가 한 수준으로 평탄화되었습니다. 이는 다음과 같이 비교 연산자를 함께 결합할 때 괄호가 더 많이 생성되는 효과가 있습니다:

```python
(column("q") == null()) != (column("y") == null())
```

이제 `q IS NULL != y IS NULL`이 아니라 `(q IS NULL) != (y IS NULL)`을 생성합니다.

[#3999](https://www.sqlalchemy.org/trac/ticket/3999)

### Table, Column에 대한 SQL 주석 지원, DDL과 리플렉션 포함

Core가 테이블과 열에 연결된 문자열 주석을 지원합니다. 이는 [`Table.comment`](../core/metadata.md#sqlalchemy.schema.Table.params.comment "sqlalchemy.schema.Table")와 [`Column.comment`](../core/metadata.md#sqlalchemy.schema.Column.params.comment "sqlalchemy.schema.Column") 인수로 지정합니다:

```python
Table(
    "my_table",
    metadata,
    Column("q", Integer, comment="the Q value"),
    comment="my Q table",
)
```

위에서는 테이블 생성 시 위의 주석을 스키마 내의 테이블/열에 연결하도록 DDL이 적절히 렌더링됩니다. 위 테이블을 자동 로드하거나 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")로 검사하면 주석이 포함됩니다. 테이블 주석은 [`Inspector.get_table_comment()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_comment "sqlalchemy.engine.reflection.Inspector.get_table_comment") 메서드를 사용해 독립적으로도 얻을 수 있습니다.

현재 지원되는 백엔드에는 MySQL, PostgreSQL, Oracle이 포함됩니다.

[#1546](https://www.sqlalchemy.org/trac/ticket/1546)

### DELETE에 대한 다중 테이블 조건 지원

[`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구문은 이제 다중 테이블 조건을 지원합니다. 이를 지원하는 백엔드에 대해 구현되었으며, 현재 PostgreSQL, MySQL, Microsoft SQL Server가 해당합니다(현재 동작하지 않는 Sybase 방언에도 지원이 추가되었습니다). 이 기능은 0.7과 0.8 시리즈에서 처음 도입된 UPDATE의 다중 테이블 조건과 같은 방식으로 동작합니다.

다음과 같은 문이 있다고 합시다:

```python
stmt = (
    users.delete()
    .where(users.c.id == addresses.c.id)
    .where(addresses.c.email_address.startswith("ed%"))
)
conn.execute(stmt)
```

위 문이 PostgreSQL 백엔드에서 만들어 내는 SQL은 다음과 같이 렌더링됩니다.

```sql
DELETE FROM users USING addresses
WHERE users.id = addresses.id
AND (addresses.email_address LIKE %(email_address_1)s || '%%')
```

더 보기

[여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes)

[#959](https://www.sqlalchemy.org/trac/ticket/959)

### startswith(), endswith()를 위한 새로운 “autoescape” 옵션

[`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith"), [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith"), [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")에 “autoescape” 매개변수가 추가되었습니다. 이 매개변수를 `True`로 설정하면 `%`, `_`가 나타나는 모든 곳을 이스케이프 문자로 자동 이스케이프하며, 이스케이프 문자의 기본값은 슬래시 `/`입니다. 이스케이프 문자 자체가 나타나는 곳도 이스케이프됩니다. 슬래시를 사용하는 이유는 PostgreSQL 9.1부터 기본값이 바뀐 PostgreSQL의 `standard_confirming_strings` 및 MySQL의 `NO_BACKSLASH_ESCAPES` 설정 같은 설정과의 충돌을 피하기 위해서입니다. 원하면 이제 기존 “escape” 매개변수를 사용해 autoescape 문자를 변경할 수 있습니다.

참고

이 기능은 1.2.0b2의 초기 구현에서 1.2.0부터 변경되어, 이제 autoescape는 이스케이프 문자로 사용할 특정 문자가 아니라 불리언 값으로 전달됩니다.

다음과 같은 표현식은:

```python
>>> column("x").startswith("total%score", autoescape=True)
```

다음과 같이 렌더링됩니다.

```sql
x LIKE :x_1 || '%' ESCAPE '/'
```

여기서 매개변수 “x_1”의 값은 `'total/%score'`입니다.

마찬가지로 백슬래시가 있는 표현식:

```python
>>> column("x").startswith("total/score", autoescape=True)
```

은 같은 방식으로 렌더링되며, 매개변수 “x_1”의 값은 `'total//score'`입니다.

[#2694](https://www.sqlalchemy.org/trac/ticket/2694)

### “float” 데이터 타입에 더 강력한 타입 지정 추가

일련의 변경으로 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입이 더 일반적인 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 대신 Python 부동 소수점 값에 더 강하게 연결됩니다. 이 변경은 주로 애플리케이션이 일반 float로 작업하는 경우, Python 부동 소수점 값이 잘못 `Decimal()`로 강제 변환되지 않고, 결과 쪽에서 필요하면 `float`로 강제 변환되도록 하는 것과 관련됩니다.

- SQL 표현식에 전달된 일반 Python “float” 값은 이제 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입의 리터럴 매개변수로 들어갑니다. 이전에는 타입이 기본 “asdecimal=True” 플래그가 있는 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")이었으므로 결과 타입이 `Decimal()`로 강제 변환되었습니다. 특히 SQLite에서는 혼란스러운 경고가 발생했습니다:

  ```python
  float_value = connection.scalar(
      select([literal(4.56)])  # the "BindParameter" will now be
      # Float, not Numeric(asdecimal=True)
  )
  ```
- [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric"), [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float"), [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 사이의 수학 연산은 이제 결과 표현식의 타입에서 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 또는 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입을 보존하며, 여기에는 `asdecimal` 플래그와 타입이 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")여야 하는지 여부도 포함됩니다:

  ```python
  # asdecimal flag is maintained
  expr = column("a", Integer) * column("b", Numeric(asdecimal=False))
  assert expr.type.asdecimal == False

  # Float subclass of Numeric is maintained
  expr = column("a", Integer) * column("b", Float())
  assert isinstance(expr.type, Float)
  ```
- DBAPI가 네이티브 `Decimal()` 모드를 지원하는 것으로 알려진 경우 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입은 결과 값에 `float()` 처리기를 무조건 적용합니다. MySQL 같은 일부 백엔드는 부동 소수점 수가 정밀 숫자가 아닌 일반 float로 반환된다는 것을 항상 보장하지는 않습니다.

[#4017](https://www.sqlalchemy.org/trac/ticket/4017)

[#4018](https://www.sqlalchemy.org/trac/ticket/4018)

[#4020](https://www.sqlalchemy.org/trac/ticket/4020)

### GROUPING SETS, CUBE, ROLLUP 지원

GROUPING SETS, CUBE, ROLLUP 세 가지 모두 `func` 네임스페이스를 통해 사용할 수 있습니다. CUBE와 ROLLUP의 경우 이 함수들은 이전 버전에서도 이미 동작하지만, GROUPING SETS의 경우 공백을 허용하기 위해 컴파일러에 자리표시자가 추가되었습니다. 이제 문서에서 세 함수를 모두 다룹니다.

```pycon+sql
>>> from sqlalchemy import select, table, column, func, tuple_
>>> t = table("t", column("value"), column("x"), column("y"), column("z"), column("q"))
>>> stmt = select([func.sum(t.c.value)]).group_by(
...     func.grouping_sets(
...         tuple_(t.c.x, t.c.y),
...         tuple_(t.c.z, t.c.q),
...     )
... )
>>> print(stmt)
SELECT sum(t.value) AS sum_1
FROM t GROUP BY GROUPING SETS((t.x, t.y), (t.z, t.q))
```

[#3429](https://www.sqlalchemy.org/trac/ticket/3429)

### 컨텍스트 기본값 생성기가 있는 다중 값 INSERT를 위한 매개변수 도우미

[컨텍스트에 따라 달라지는 기본값 함수](../core/defaults.md#context-default-functions)에서 설명한 것과 같은 기본값 생성 함수는 [`DefaultExecutionContext.current_parameters`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters") 어트리뷰트를 통해 문과 관련된 현재 매개변수를 살펴볼 수 있습니다. 그러나 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드로 여러 VALUES 절을 지정하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구문의 경우, 사용자 정의 함수가 매개변수 집합마다 한 번씩 여러 번 호출되는데도 [`DefaultExecutionContext.current_parameters`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters")의 키 중 어떤 부분 집합이 해당 열에 적용되는지 알 방법이 없었습니다. 새 함수 [`DefaultExecutionContext.get_current_parameters()`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters")가 추가되었습니다. 이 함수에는 기본값이 `True`인 키워드 인수 [`DefaultExecutionContext.get_current_parameters.isolate_multiinsert_groups`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters.params.isolate_multiinsert_groups "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters")가 있으며, 이 인수는 처리 중인 현재 VALUES 절에 맞게 이름이 지역화된 [`DefaultExecutionContext.current_parameters`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters")의 하위 딕셔너리를 전달하는 추가 작업을 수행합니다:

```python
def mydefault(context):
    return context.get_current_parameters()["counter"] + 12

mytable = Table(
    "mytable",
    metadata_obj,
    Column("counter", Integer),
    Column("counter_plus_twelve", Integer, default=mydefault, onupdate=mydefault),
)

stmt = mytable.insert().values([{"counter": 5}, {"counter": 18}, {"counter": 20}])

conn.execute(stmt)
```

[#4075](https://www.sqlalchemy.org/trac/ticket/4075)

## 주요 동작 변경 - ORM

### after_rollback() 세션 이벤트가 이제 객체 만료 전에 발생

[`SessionEvents.after_rollback()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_rollback "sqlalchemy.orm.SessionEvents.after_rollback") 이벤트는 이제 객체의 상태가 만료되기 전(예: “스냅샷 제거” 전)에 객체의 어트리뷰트 상태에 접근할 수 있습니다. 이로써 이 이벤트는 “스냅샷”이 제거되기 전에 발생하는 [`SessionEvents.after_commit()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit") 이벤트의 동작과 일관됩니다:

```python
sess = Session()

user = sess.query(User).filter_by(name="x").first()

@event.listens_for(sess, "after_rollback")
def after_rollback(session):
    # 'user.name' is now present, assuming it was already
    # loaded.  previously this would raise upon trying
    # to emit a lazy load.
    print("user name: %s" % user.name)

@event.listens_for(sess, "after_commit")
def after_commit(session):
    # 'user.name' is present, assuming it was already
    # loaded.  this is the existing behavior.
    print("user name: %s" % user.name)

if should_rollback:
    sess.rollback()
else:
    sess.commit()
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 여전히 이 이벤트 안에서 SQL을 내보내는 것을 허용하지 않습니다. 즉, 로드되지 않은 어트리뷰트는 여전히 이벤트 범위 안에서 로드할 수 없습니다.

[#3934](https://www.sqlalchemy.org/trac/ticket/3934)

### `select_from()`을 사용하는 단일 테이블 상속 관련 문제 수정

[`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드는 이제 SQL을 생성할 때 단일 테이블 상속의 식별자 열(discriminator)을 반영합니다. 이전에는 쿼리의 열 목록에 있는 표현식만 고려되었습니다.

`Manager`가 `Employee`의 서브클래스라고 가정합시다. 다음과 같은 쿼리는:

```python
sess.query(Manager.id)
```

다음과 같은 SQL을 생성합니다.

```sql
SELECT employee.id FROM employee WHERE employee.type IN ('manager')
```

그러나 `Manager`가 열 목록에는 없고 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")으로만 지정되면 식별자가 추가되지 않았습니다:

```python
sess.query(func.count(1)).select_from(Manager)
```

다음을 생성합니다.

```sql
SELECT count(1) FROM employee
```

수정 후에는 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")이 올바르게 동작해 다음 결과를 얻습니다.

```sql
SELECT count(1) FROM employee WHERE employee.type IN ('manager')
```

WHERE 절을 직접 제공해 이 문제를 우회하던 애플리케이션은 조정이 필요할 수 있습니다.

[#3891](https://www.sqlalchemy.org/trac/ticket/3891)

### 교체 시 이전 컬렉션이 더 이상 변경되지 않음

ORM은 매핑된 컬렉션의 멤버가 변경될 때마다 이벤트를 발생시킵니다. 이전 컬렉션을 교체하게 될 어트리뷰트에 컬렉션을 할당하는 경우, 교체되는 컬렉션도 함께 변경되는 부작용이 있었는데, 이는 오해를 부르고 불필요합니다:

```python
>>> a1, a2, a3 = Address("a1"), Address("a2"), Address("a3")
>>> user.addresses = [a1, a2]

>>> previous_collection = user.addresses

# replace the collection with a new one
>>> user.addresses = [a2, a3]

>>> previous_collection
[Address('a1'), Address('a2')]
```

위에서 변경 전에는 `previous_collection`에서 새 컬렉션에 더 이상 없는 멤버에 해당하는 “a1” 멤버가 제거되었을 것입니다.

[#3913](https://www.sqlalchemy.org/trac/ticket/3913)

### @validates 메서드가 대량 컬렉션 설정 시 비교 전에 모든 값을 받음

`@validates`를 사용하는 메서드는 이제 “대량 설정” 작업 중에, 기존 컬렉션과의 비교가 적용되기 전에 컬렉션의 모든 멤버를 받습니다.

다음과 같은 매핑이 있다고 합시다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    bs = relationship("B")

    @validates("bs")
    def convert_dict_to_b(self, key, value):
        return B(data=value["data"])

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    data = Column(String)
```

위에서 다음과 같이 유효성 검사기를 사용해, 컬렉션에 추가할 때 들어오는 딕셔너리를 `B` 인스턴스로 변환할 수 있습니다:

```python
a1 = A()
a1.bs.append({"data": "b1"})
```

그러나 컬렉션 할당은 실패했습니다. ORM은 유효성 검사기를 실제로 호출하는 컬렉션 추가를 수행하기 전에 들어오는 객체를 컬렉션의 기존 멤버와 비교하려 하면서, 그 객체가 이미 `B` 인스턴스라고 가정했기 때문입니다. 이 때문에 대량 설정 작업에서는 사전 수정이 필요한 딕셔너리 같은 ORM이 아닌 객체를 수용할 수 없었습니다:

```python
a1 = A()
a1.bs = [{"data": "b1"}]
```

새 로직은 새 [`AttributeEvents.bulk_replace()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace") 이벤트를 사용해 모든 값이 먼저 `@validates` 함수로 보내지도록 합니다.

이 변경의 일부로, 이제 유효성 검사기는 대량 설정 시 새 멤버만이 아니라 컬렉션의 **모든** 멤버를 받습니다. 다음과 같은 간단한 유효성 검사기가 있다고 합시다:

```python
class A(Base):
    # ...

    @validates("bs")
    def validate_b(self, key, value):
        assert value.data is not None
        return value
```

위에서 다음과 같은 컬렉션으로 시작하고:

```python
a1 = A()

b1, b2 = B(data="one"), B(data="two")
a1.bs = [b1, b2]
```

그런 다음 컬렉션을 첫 번째와 겹치는 컬렉션으로 교체했다면:

```python
b3 = B(data="three")
a1.bs = [b2, b3]
```

이전에는 두 번째 할당이 `b3` 객체에 대해 `A.validate_b` 메서드를 한 번만 트리거했습니다. `b2` 객체는 컬렉션에 이미 있는 것으로 간주되어 검사되지 않았습니다. 새 동작에서는 `b2`와 `b3` 모두 컬렉션으로 전달되기 전에 `A.validate_b`에 전달됩니다. 따라서 이런 경우에 맞게 유효성 검사 메서드가 멱등적으로 동작하는 것이 중요합니다.

더 보기

[새로운 bulk_replace 이벤트](#change-3896-event)

[#3896](https://www.sqlalchemy.org/trac/ticket/3896)

### flag_dirty()를 사용해 어트리뷰트 변경 없이 객체를 “dirty”로 표시

[`flag_modified()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified") 함수를 사용해 실제로 로드되지 않은 어트리뷰트를 수정된 것으로 표시하면 이제 예외가 발생합니다:

```python
a1 = A(data="adf")
s.add(a1)

s.flush()

# expire, similarly as though we said s.commit()
s.expire(a1, "data")

# will raise InvalidRequestError
attributes.flag_modified(a1, "data")
```

플러시가 일어날 때까지 어트리뷰트가 계속 존재하지 않으면 플러시 과정이 어차피 실패할 가능성이 크기 때문입니다. 특정 어트리뷰트를 구체적으로 지칭하지 않고 객체를 “수정됨”으로 표시해 [`SessionEvents.before_flush()`](../orm/events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 같은 사용자 정의 이벤트 핸들러를 위한 플러시 과정에서 고려되게 하려면 새 [`flag_dirty()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_dirty "sqlalchemy.orm.attributes.flag_dirty") 함수를 사용하세요:

```python
from sqlalchemy.orm import attributes

attributes.flag_dirty(a1)
```

[#3753](https://www.sqlalchemy.org/trac/ticket/3753)

### scoped_session에서 “scope” 키워드 제거

매우 오래되고 문서화되지 않은 키워드 인수 `scope`가 제거되었습니다:

```python
from sqlalchemy.orm import scoped_session

Session = scoped_session(sessionmaker())

session = Session(scope=None)
```

이 키워드의 목적은 가변 “범위”를 허용하려는 시도였으며, `None`은 “범위 없음”을 나타내어 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환했습니다. 이 키워드는 문서화된 적이 없으며, 이제 사용하면 `TypeError`가 발생합니다. 이 키워드가 사용되고 있을 것으로 예상되지는 않지만, 베타 테스트 중에 사용자가 관련 문제를 보고하면 사용 중단 표시와 함께 복원할 수 있습니다.

[#3796](https://www.sqlalchemy.org/trac/ticket/3796)

### onupdate와 함께 사용하는 post_update 개선

[`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship") 기능을 사용하는 관계는 이제 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 값이 설정된 열과 더 잘 상호작용합니다. 열에 명시적 값을 지정해 객체를 삽입하면 “onupdate” 규칙이 이를 덮어쓰지 않도록 UPDATE 중에 그 값이 다시 명시됩니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    favorite_b_id = Column(ForeignKey("b.id", name="favorite_b_fk"))
    bs = relationship("B", primaryjoin="A.id == B.a_id")
    favorite_b = relationship(
        "B", primaryjoin="A.favorite_b_id == B.id", post_update=True
    )
    updated = Column(Integer, onupdate=my_onupdate_function)

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id", name="a_fk"))

a1 = A()
b1 = B()

a1.bs.append(b1)
a1.favorite_b = b1
a1.updated = 5
s.add(a1)
s.flush()
```

위에서 이전 동작은 INSERT 후에 UPDATE가 발생해 “onupdate”가 트리거되고 값 “5”를 덮어쓰는 것이었습니다. 이제 SQL은 다음과 같습니다.

```sql
INSERT INTO a (favorite_b_id, updated) VALUES (?, ?)
(None, 5)
INSERT INTO b (a_id) VALUES (?)
(1,)
UPDATE a SET favorite_b_id=?, updated=? WHERE a.id = ?
(1, 5, 1)
```

또한 “updated”의 값을 설정하지 *않으면* `a1.updated`에서 새로 생성된 값을 올바르게 돌려받습니다. 이전에는 생성된 값이 존재할 수 있도록 어트리뷰트를 새로 고치거나 만료시키는 로직이 post-update에 대해 실행되지 않았습니다. 이 경우 플러시 안에서 새로 고침이 일어나면 [`InstanceEvents.refresh_flush()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush") 이벤트도 발생합니다.

[#3471](https://www.sqlalchemy.org/trac/ticket/3471)

[#3472](https://www.sqlalchemy.org/trac/ticket/3472)

### post_update가 ORM 버전 관리와 통합됨

[자기 자신을 가리키는 행 / 서로 의존하는 행](../orm/relationship_persistence.md#post-update)에 문서화된 post_update 기능은 대상 행에 대해 일반적으로 내보내는 INSERT/UPDATE/DELETE 외에, 관계에 묶인 특정 외래 키의 변경에 대응해 UPDATE 문을 내보냅니다. 이 UPDATE 문은 이제 [버전 카운터 구성하기](../orm/versioning.md#mapper-version-counter)에 문서화된 버전 관리 기능에 참여합니다.

다음과 같은 매핑이 있습니다:

```python
class Node(Base):
    __tablename__ = "node"
    id = Column(Integer, primary_key=True)
    version_id = Column(Integer, default=0)
    parent_id = Column(ForeignKey("node.id"))
    favorite_node_id = Column(ForeignKey("node.id"))

    nodes = relationship("Node", primaryjoin=remote(parent_id) == id)
    favorite_node = relationship(
        "Node", primaryjoin=favorite_node_id == remote(id), post_update=True
    )

    __mapper_args__ = {"version_id_col": version_id}
```

다른 노드를 “favorite”로 연결하는 노드의 UPDATE는 이제 버전 카운터를 증가시키고 현재 버전과도 대조합니다:

```python
node = Node()
session.add(node)
session.commit()  # node is now version #1

node = session.query(Node).get(node.id)
node.favorite_node = Node()
session.commit()  # node is now version #2
```

이는 다른 어트리뷰트의 변경에 대응한 UPDATE와 post_update 관계 변경에 따른 두 번째 UPDATE를 받는 객체가 이제 **한 번의 플러시에 버전 카운터 업데이트를 두 번** 받게 됨을 의미합니다. 그러나 객체가 현재 플러시 안에서 INSERT 대상이라면, 서버 측 버전 관리 체계가 있는 경우가 아닌 한 버전 카운터는 추가로 증가하지 **않습니다**.

post_update가 UPDATE에 대해서도 UPDATE를 내보내는 이유는 이제 [post_update가 첫 번째 UPDATE 외에 추가로 UPDATE를 내보내는 이유는 무엇인가요?](../faq/sessions.md#faq-post-update-update)에서 설명합니다.

더 보기

[자기 자신을 가리키는 행 / 서로 의존하는 행](../orm/relationship_persistence.md#post-update)

[post_update가 첫 번째 UPDATE 외에 추가로 UPDATE를 내보내는 이유는 무엇인가요?](../faq/sessions.md#faq-post-update-update)

[#3496](https://www.sqlalchemy.org/trac/ticket/3496)

## 주요 동작 변경 - Core

### 사용자 정의 연산자의 타입 지정 동작을 일관되게 변경

사용자 정의 연산자는 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 함수를 사용해 즉석에서 만들 수 있습니다. 이전에는 그러한 연산자에 대한 표현식의 타입 지정 동작이 일관되지 않았고 제어할 수도 없었습니다.

1.1에서는 다음과 같은 표현식이 반환 타입 없는 결과를 생성한 반면(`-%>`가 데이터베이스가 지원하는 어떤 특수 연산자라고 가정합니다):

```python
>>> column("x", types.DateTime).op("-%>")(None).type
NullType()
```

다른 타입은 왼쪽 항의 타입을 반환 타입으로 사용하는 기본 동작을 사용했습니다:

```python
>>> column("x", types.String(50)).op("-%>")(None).type
String(length=50)
```

이러한 동작은 대부분 우연이었으므로 두 번째 형태와 일관되도록 변경했습니다. 즉, 기본 반환 타입은 왼쪽 표현식과 같습니다:

```python
>>> column("x", types.DateTime).op("-%>")(None).type
DateTime()
```

대부분의 사용자 정의 연산자는 “비교” 연산자인 경우가 많고, 흔히 PostgreSQL이 정의한 많은 특수 연산자 중 하나이므로, [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")와 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")을 포함해 모든 경우에 반환 타입이 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이 되도록 하는 문서화된 동작을 따르도록 [`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 바로잡았습니다:

```python
>>> column("x", types.String(50)).op("-%>", is_comparison=True)(None).type
Boolean()
>>> column("x", types.ARRAY(types.Integer)).op("-%>", is_comparison=True)(None).type
Boolean()
>>> column("x", types.JSON()).op("-%>", is_comparison=True)(None).type
Boolean()
```

불리언 비교 연산자를 돕기 위해 새 단축 메서드 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")이 추가되었습니다. 즉석에서 만드는 불리언 연산자에는 이 메서드를 우선 사용해야 합니다.

```pycon+sql
>>> print(column("x", types.Integer).bool_op("-%>")(5))
x -%> :x_1
```

### literal_column()의 퍼센트 기호를 이제 조건부로 이스케이프

[`literal_column`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구문은 이제 사용 중인 DBAPI가 퍼센트 기호에 민감한 paramstyle(예: ‘format’ 또는 ‘pyformat’)을 사용하는지에 따라 퍼센트 기호 문자를 조건부로 이스케이프합니다.

이전에는 퍼센트 기호 하나를 명시하는 [`literal_column`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구문을 생성할 수 없었습니다.

```pycon+sql
>>> from sqlalchemy import literal_column
>>> print(literal_column("some%symbol"))
some%%symbol
```

이제 ‘format’ 또는 ‘pyformat’ paramstyle을 사용하도록 설정되지 않은 방언에서는 퍼센트 기호가 영향을 받지 않습니다. 이 paramstyle 중 하나를 명시하는 대부분의 MySQL 방언 같은 방언은 적절하게 계속 이스케이프합니다.

```pycon+sql
>>> from sqlalchemy import literal_column
>>> print(literal_column("some%symbol"))
some%symbol
>>> from sqlalchemy.dialects import mysql
>>> print(literal_column("some%symbol").compile(dialect=mysql.dialect()))
some%%symbol
```

이 변경의 일부로, [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains"), [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith"), [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 같은 연산자를 사용할 때 있던 이중화도 적절한 경우에만 일어나도록 다듬었습니다.

[#3740](https://www.sqlalchemy.org/trac/ticket/3740)

### 열 수준 COLLATE 키워드가 이제 콜레이션 이름을 따옴표로 묶음

문 수준에서 임시 열 콜레이션을 제공하는 데 사용하는 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")와 [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 함수에서 대소문자를 구분하는 이름이 따옴표로 묶이지 않던 버그가 수정되었습니다:

```python
stmt = select([mytable.c.x, mytable.c.y]).order_by(
    mytable.c.somecolumn.collate("fr_FR")
)
```

이제 다음과 같이 렌더링됩니다.

```sql
SELECT mytable.x, mytable.y,
FROM mytable ORDER BY mytable.somecolumn COLLATE "fr_FR"
```

이전에는 대소문자를 구분하는 이름 “fr_FR”이 따옴표로 묶이지 않았습니다. 현재 “fr_FR” 이름을 수동으로 따옴표로 묶은 것은 감지되지 **않으므로**, 식별자를 수동으로 따옴표로 묶고 있는 애플리케이션은 조정해야 합니다. 이 변경은 이미 따옴표 처리가 적용되는 타입 수준의 콜레이션 사용(예: 테이블 수준에서 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 같은 데이터 타입에 지정한 것)에는 영향을 주지 않습니다.

[#3785](https://www.sqlalchemy.org/trac/ticket/3785)

## 방언 개선 및 변경 - PostgreSQL

### 배치 모드 / 빠른 실행 도우미 지원

psycopg2 `cursor.executemany()` 메서드는 특히 INSERT 문에서 성능이 좋지 않은 것으로 확인되었습니다. 이를 완화하기 위해 psycopg2는 여러 DML 문을 배치로 보내 문을 더 적은 서버 왕복으로 재구성하는 [빠른 실행 도우미](https://www.psycopg.org/docs/extras.html#fast-execution-helpers)를 추가했습니다. SQLAlchemy 1.2는 이제 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 여러 매개변수 집합에 대해 문을 호출하기 위해 `cursor.executemany()`를 사용할 때마다 이 도우미를 투명하게 사용하는 지원을 포함합니다. 이 기능은 기본적으로 꺼져 있으며 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `use_batch_mode` 인수를 사용해 활성화할 수 있습니다:

```python
engine = create_engine(
    "postgresql+psycopg2://scott:tiger@host/dbname", use_batch_mode=True
)
```

이 기능은 당분간 실험적인 것으로 간주되지만 향후 릴리스에서 기본적으로 켜질 수 있습니다.

더 보기

[Psycopg2 빠른 실행 도우미](../dialects/postgresql.md#psycopg2-batch-mode)

[#4109](https://www.sqlalchemy.org/trac/ticket/4109)

### INTERVAL의 필드 지정 지원, 완전한 리플렉션 포함

PostgreSQL INTERVAL 데이터 타입의 “fields” 지정자는 “YEAR”, “MONTH”, “YEAR TO MONTH” 등의 값을 포함해 간격의 어느 필드를 저장할지 지정할 수 있게 합니다. [`INTERVAL`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL "sqlalchemy.dialects.postgresql.INTERVAL") 데이터 타입은 이제 이러한 값을 지정할 수 있게 합니다:

```python
from sqlalchemy.dialects.postgresql import INTERVAL

Table("my_table", metadata, Column("some_interval", INTERVAL(fields="DAY TO SECOND")))
```

또한 이제 “fields” 지정자의 존재 여부와 관계없이 모든 INTERVAL 데이터 타입을 리플렉션할 수 있습니다. 데이터 타입 자체의 “fields” 매개변수도 존재합니다:

```python
>>> inspect(engine).get_columns("my_table")
[{'comment': None,
  'name': u'some_interval', 'nullable': True,
  'default': None, 'autoincrement': False,
  'type': INTERVAL(fields=u'day to second')}]
```

[#3959](https://www.sqlalchemy.org/trac/ticket/3959)

## 방언 개선 및 변경 - MySQL

### INSERT..ON DUPLICATE KEY UPDATE 지원

MySQL이 지원하는 `INSERT`의 `ON DUPLICATE KEY UPDATE` 절은 이제 `sqlalchemy.dialects.mysql.dml.insert()`를 통해 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체의 MySQL 전용 버전을 사용해 지원됩니다. 이 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 서브클래스는 MySQL의 구문을 구현하는 새 메서드 `Insert.on_duplicate_key_update()`를 추가합니다:

```python
from sqlalchemy.dialects.mysql import insert

insert_stmt = insert(my_table).values(id="some_id", data="some data to insert")

on_conflict_stmt = insert_stmt.on_duplicate_key_update(
    data=insert_stmt.inserted.data, status="U"
)

conn.execute(on_conflict_stmt)
```

위 코드는 다음과 같이 렌더링됩니다.

```sql
INSERT INTO my_table (id, data)
VALUES (:id, :data)
ON DUPLICATE KEY UPDATE data=VALUES(data), status=:status_1
```

더 보기

[INSERT…ON DUPLICATE KEY UPDATE(업서트)](../dialects/mysql.md#mysql-insert-on-duplicate-key-update)

[#4009](https://www.sqlalchemy.org/trac/ticket/4009)

## 방언 개선 및 변경 - Oracle

### cx_Oracle 방언, 타입 시스템 대규모 리팩터링

cx_Oracle DBAPI 6.x 시리즈의 도입과 함께, cx_Oracle의 최근 개선을 활용하고 cx_Oracle 5.x 시리즈 이전에 더 관련 있던 패턴의 지원을 중단하기 위해 SQLAlchemy의 cx_Oracle 방언을 재작업하고 단순화했습니다.

- 지원되는 최소 cx_Oracle 버전은 이제 5.1.3입니다. 5.3 또는 가장 최근의 6.x 시리즈를 권장합니다.
- 데이터 타입 처리가 리팩터링되었습니다. cx_Oracle 개발자의 조언에 따라 `cursor.setinputsizes()` 메서드는 LOB 타입을 제외한 어떤 데이터 타입에도 더 이상 사용되지 않습니다. 그 결과 `auto_setinputsizes`와 `exclude_setinputsizes` 매개변수는 사용 중단되었으며 더 이상 효과가 없습니다.
- 정밀도와 소수 자릿수가 있는 숫자 타입을 `Decimal`로 강제 변환하지 않도록 False로 설정하는 `coerce_to_decimal` 플래그는 타입이 지정되지 않은(예: [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체가 없는 단순 문자열) 문에만 영향을 줍니다. [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입이나 하위 타입을 포함하는 Core 표현식은 이제 그 타입의 decimal 강제 변환 규칙을 따릅니다.
- cx_Oracle 6.x 시리즈에 대해 이미 지원이 중단된 방언의 “2단계” 트랜잭션 지원은 제대로 동작한 적이 없고 프로덕션에서 사용되었을 가능성도 낮으므로 이제 완전히 제거되었습니다. 그 결과 `allow_twophase` 방언 플래그는 사용 중단되었으며 역시 효과가 없습니다.
- RETURNING과 함께 있는 열 키와 관련된 버그를 수정했습니다. 다음과 같은 문이 있다고 합시다:

  ```python
  result = conn.execute(table.insert().values(x=5).returning(table.c.a, table.c.b))
  ```

  이전에는 결과의 각 행에 있는 키가 cx_Oracle RETURNING 구현의 내부 식별자인 `ret_0`과 `ret_1`이었습니다. 이제 키는 다른 방언에서 예상되는 것처럼 `a`와 `b`입니다.
- cx_Oracle의 LOB 데이터 타입은 반환 값을 `cx_Oracle.LOB` 객체로 표현합니다. 이는 커서에 연결된 프록시로, `.read()` 메서드를 통해 최종 데이터 값을 반환합니다. 역사적으로 이 LOB 객체가 소비되기 전에 더 많은 행을 읽으면(구체적으로는 cursor.arraysize 값보다 많은 행을 읽어 새로운 행 배치를 읽게 되면), 이 LOB 객체는 “LOB variable no longer valid after subsequent fetch” 오류를 발생시켰습니다. SQLAlchemy는 타입 시스템 내에서 이 LOB에 대해 자동으로 `.read()`를 호출하는 동시에, `cursor.fetchmany()`나 `cursor.fetchall()` 같은 호출이 사용되는 경우 이 데이터가 버퍼링되도록 하는 특수 `BufferedColumnResultSet`을 사용해 이를 우회했습니다.

  이제 방언은 cx_Oracle outputtypehandler를 사용해 이러한 `.read()` 호출을 처리합니다. 따라서 몇 개의 행을 가져오든 항상 미리 호출되므로 이 오류가 더 이상 발생할 수 없습니다. 그 결과 `BufferedColumnResultSet`의 사용과 이 사용 사례에 특화된 Core `ResultSet`의 일부 내부 요소가 제거되었습니다. 타입 객체도 더 이상 이진 열 결과를 처리할 필요가 없으므로 단순해졌습니다.

  또한 cx_Oracle 6.x에서는 이 오류가 발생하는 조건이 제거되었으므로 어떤 경우에도 이 오류가 더 이상 발생하지 않습니다. 드물게(사용된다면) 쓰이는 `auto_convert_lobs=False` 옵션을 cx_Oracle의 이전 5.x 시리즈와 함께 사용하고 LOB 객체를 소비하기 전에 더 많은 행을 읽는 경우에는 SQLAlchemy에서 오류가 발생할 수 있습니다. cx_Oracle 6.x로 업그레이드하면 이 문제가 해결됩니다.

### Oracle 고유, 검사 제약 조건이 이제 리플렉션됨

UNIQUE와 CHECK 제약 조건이 이제 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")와 [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")를 통해 리플렉션됩니다. 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에는 이제 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 객체도 포함됩니다. 대부분의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 여전히 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 객체가 포함되지 않는다는 점을 포함한 동작상의 특이점은 [제약 조건 리플렉션](../dialects/oracle.md#oracle-constraint-reflection)의 참고 사항을 보세요. 고유 제약 조건은 보통 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")로 표현되기 때문입니다.

더 보기

[제약 조건 리플렉션](../dialects/oracle.md#oracle-constraint-reflection)

[#4003](https://www.sqlalchemy.org/trac/ticket/4003)

### Oracle 외래 키 제약 조건 이름이 이제 “이름 정규화”됨

테이블 리플렉션 중에 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체로 전달되는 외래 키 제약 조건 이름과 [`Inspector.get_foreign_keys()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_foreign_keys") 메서드 안의 외래 키 제약 조건 이름은 이제 “이름 정규화”됩니다. 즉, 대소문자를 구분하지 않는 이름은 Oracle이 사용하는 원시 대문자 형식 대신 소문자로 표현됩니다:

```python
>>> insp.get_indexes("addresses")
[{'unique': False, 'column_names': [u'user_id'],
  'name': u'address_idx', 'dialect_options': {}}]

>>> insp.get_pk_constraint("addresses")
{'name': u'pk_cons', 'constrained_columns': [u'id']}

>>> insp.get_foreign_keys("addresses")
[{'referred_table': u'users', 'referred_columns': [u'id'],
  'referred_schema': None, 'name': u'user_id_fk',
  'constrained_columns': [u'user_id']}]
```

이전에는 외래 키 결과가 다음과 같았습니다:

```python
[
    {
        "referred_table": "users",
        "referred_columns": ["id"],
        "referred_schema": None,
        "name": "USER_ID_FK",
        "constrained_columns": ["user_id"],
    }
]
```

위의 결과는 특히 Alembic 자동 생성에서 문제를 일으킬 수 있었습니다.

[#3276](https://www.sqlalchemy.org/trac/ticket/3276)

## 방언 개선 및 변경 - SQL Server

### 점이 포함된 SQL Server 스키마 이름 지원

SQL Server 방언은 안에 점이 있는 스키마 이름을 “database”.”owner” 식별자 쌍으로 간주하는 동작이 있습니다. 이 이름은 테이블과 구성 요소의 리플렉션 작업 중에, 그리고 두 심볼을 따로 따옴표로 묶도록 스키마 이름의 따옴표를 렌더링할 때 반드시 이 별도 구성 요소로 분할됩니다. 이제 schema 인수를 대괄호로 전달해 이 분할이 일어나는 위치를 수동으로 지정할 수 있으며, 이로써 그 자체에 하나 이상의 점이 포함된 데이터베이스 및/또는 소유자 이름을 사용할 수 있습니다:

```python
Table("some_table", metadata, Column("q", String(50)), schema="[MyDataBase.dbo]")
```

위 테이블은 “소유자”를 `MyDataBase.dbo`로 간주하고(렌더링 시 따옴표로도 묶임) “데이터베이스”는 None으로 간주합니다. 데이터베이스 이름과 소유자를 개별적으로 참조하려면 대괄호 두 쌍을 사용하세요:

```python
Table(
    "some_table",
    metadata,
    Column("q", String(50)),
    schema="[MyDataBase.SomeDB].[MyDB.owner]",
)
```

또한 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구문을 SQL Server 방언의 “schema”에 전달하면 이제 반영됩니다. quote 플래그가 True이면 주어진 심볼은 점을 기준으로 분할되지 않고 “소유자”로 해석됩니다.

더 보기

[여러 부분으로 된 스키마 이름](../dialects/mssql.md#multipart-schema-names)

[#2626](https://www.sqlalchemy.org/trac/ticket/2626)

### AUTOCOMMIT 격리 수준 지원

이제 PyODBC와 pymssql 방언 모두 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")로 설정하는 “AUTOCOMMIT” 격리 수준을 지원하며, 이는 DBAPI 연결 객체에 올바른 플래그를 설정합니다.
