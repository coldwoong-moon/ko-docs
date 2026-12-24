<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_08.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.8의 새로운 기능

이 문서에 관하여

이 문서는 2012년 10월 현재 유지 관리 릴리스가 진행 중인 SQLAlchemy 버전 0.7과, 2013년 초에 릴리스될 것으로 예상되는 SQLAlchemy 버전 0.8 사이의 변경 사항을 설명합니다.

문서 날짜: 2012년 10월 25일 업데이트: 2013년 3월 9일

## 소개

이 가이드는 SQLAlchemy 버전 0.8의 새로운 내용을 소개하고, SQLAlchemy 0.7 시리즈에서 0.8로 애플리케이션을 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 설명합니다.

SQLAlchemy 릴리스는 1.0에 가까워지고 있으며, 0.5 이후의 각 새 버전에는 주요 사용법 변경이 점점 줄어들고 있습니다. 최신 0.7 패턴에 정착한 대부분의 애플리케이션은 변경 없이 0.8로 옮길 수 있을 것입니다. 0.6 패턴이나 심지어 0.5 패턴을 사용하는 애플리케이션도 0.8로 직접 마이그레이션할 수 있지만, 규모가 큰 애플리케이션은 각 중간 버전으로 테스트하는 것이 좋을 수 있습니다.

## 플랫폼 지원

### 이제 Python 2.5 이상을 대상으로 함

SQLAlchemy 0.8은 Python 2.5 이상을 대상으로 하며, Python 2.4 호환성은 중단됩니다.

내부에서 Python 삼항 표현식(즉 `x if y else z`)을 사용할 수 있게 되어, 당연히 일부 버그의 원인이 되어 온 `y and x or z` 사용에 비해 개선됩니다. 또한 컨텍스트 관리자(즉 `with:`)와 경우에 따라 코드 가독성에 도움이 되는 `try:/except:/else:` 블록도 사용할 수 있게 됩니다.

SQLAlchemy는 결국 2.5 지원도 중단할 것입니다. 2.6이 기준선이 되면 SQLAlchemy는 2.6/3.3 동시 호환 방식으로 전환하여 `2to3` 도구의 사용을 없애고 Python 2와 3에서 동시에 동작하는 소스 기반을 유지할 것입니다.

## 새로운 ORM 기능

### 재작성된 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 메커니즘

0.8에는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 두 엔터티를 조인하는 방법을 결정하는 방식과 관련하여 훨씬 개선되고 유능해진 시스템이 포함되어 있습니다. 새로운 시스템에는 다음 기능이 포함됩니다.

- 대상에 대한 외래 키 경로가 여러 개인 클래스에 대해 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 구성할 때 `primaryjoin` 인수가 **더 이상 필요하지 않습니다**. 포함해야 할 열을 지정하는 `foreign_keys` 인수만 필요합니다.

  ```python
  class Parent(Base):
      __tablename__ = "parent"
      id = Column(Integer, primary_key=True)
      child_id_one = Column(Integer, ForeignKey("child.id"))
      child_id_two = Column(Integer, ForeignKey("child.id"))

      child_one = relationship("Child", foreign_keys=child_id_one)
      child_two = relationship("Child", foreign_keys=child_id_two)

  class Child(Base):
      __tablename__ = "child"
      id = Column(Integer, primary_key=True)
  ```
- **열이 자기 자신을 가리키는** 자기 참조 복합 외래 키에 대한 관계를 이제 지원합니다. 대표적인 사례는 다음과 같습니다.

  ```python
  class Folder(Base):
      __tablename__ = "folder"
      __table_args__ = (
          ForeignKeyConstraint(
              ["account_id", "parent_id"], ["folder.account_id", "folder.folder_id"]
          ),
      )

      account_id = Column(Integer, primary_key=True)
      folder_id = Column(Integer, primary_key=True)
      parent_id = Column(Integer)
      name = Column(String)

      parent_folder = relationship(
          "Folder", backref="child_folders", remote_side=[account_id, folder_id]
      )
  ```

  위에서 `Folder`는 `account_id`에서 자기 자신으로, `parent_id`에서 `folder_id`로 조인하여 부모 `Folder`를 참조합니다. SQLAlchemy가 자동 조인을 구성할 때, “원격” 쪽의 모든 열에는 별칭이 있고 “로컬” 쪽의 모든 열에는 별칭이 없다고 더 이상 가정할 수 없습니다. `account_id` 열이 **양쪽에 모두** 있기 때문입니다. 그래서 내부 관계 메커니즘은 완전히 다른 시스템을 지원하도록 전면 재작성되었습니다. 이 시스템에서는 `account_id`의 복사본 두 개가 생성되며, 각각 문 안에서의 역할을 결정하는 서로 다른 *어노테이션*을 포함합니다. 기본적인 즉시 로드 안의 조인 조건에 주목하세요.

  ```sql
  SELECT
      folder.account_id AS folder_account_id,
      folder.folder_id AS folder_folder_id,
      folder.parent_id AS folder_parent_id,
      folder.name AS folder_name,
      folder_1.account_id AS folder_1_account_id,
      folder_1.folder_id AS folder_1_folder_id,
      folder_1.parent_id AS folder_1_parent_id,
      folder_1.name AS folder_1_name
  FROM folder
      LEFT OUTER JOIN folder AS folder_1
      ON
          folder_1.account_id = folder.account_id
          AND folder.folder_id = folder_1.parent_id

  WHERE folder.folder_id = ? AND folder.account_id = ?
  ```
- 함수나 타입의 CAST를 포함하는 경우처럼 이전에는 어려웠던 사용자 정의 조인 조건이 이제 대부분의 경우 기대한 대로 동작합니다:

  ```python
  class HostEntry(Base):
      __tablename__ = "host_entry"

      id = Column(Integer, primary_key=True)
      ip_address = Column(INET)
      content = Column(String(50))

      # relationship() using explicit foreign_keys, remote_side
      parent_host = relationship(
          "HostEntry",
          primaryjoin=ip_address == cast(content, INET),
          foreign_keys=content,
          remote_side=ip_address,
      )
  ```

  새로운 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 메커니즘은 [annotations](../glossary.md#term-annotations)라고 하는 SQLAlchemy 개념을 활용합니다. 이러한 어노테이션은 애플리케이션 코드에서도 [`foreign()`](../orm/relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign")과 [`remote()`](../orm/relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote") 함수를 통해 명시적으로 사용할 수 있습니다. 고급 구성의 가독성을 높이는 수단으로, 또는 일반적인 조인 검사 휴리스틱을 우회하여 정확한 구성을 직접 주입하는 용도로 사용할 수 있습니다:

  ```python
  from sqlalchemy.orm import foreign, remote

  class HostEntry(Base):
      __tablename__ = "host_entry"

      id = Column(Integer, primary_key=True)
      ip_address = Column(INET)
      content = Column(String(50))

      # relationship() using explicit foreign() and remote() annotations
      # in lieu of separate arguments
      parent_host = relationship(
          "HostEntry",
          primaryjoin=remote(ip_address) == cast(foreign(content), INET),
      )
  ```

더 보기

[관계의 조인 방식 구성하기](../orm/join_conditions.md#relationship-configure-joins) - 관련 어트리뷰트와 컬렉션 접근을 사용자 지정하는 최신 기법을 자세히 설명하는, 새로 개정된 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 섹션입니다.

[#1401](https://www.sqlalchemy.org/trac/ticket/1401) [#610](https://www.sqlalchemy.org/trac/ticket/610)

### 새로운 클래스/객체 검사 시스템

많은 SQLAlchemy 사용자가 매핑된 클래스의 어트리뷰트를 검사하는 기능이 필요한 시스템을 작성하고 있습니다. 여기에는 기본 키 열, 객체 관계, 일반 어트리뷰트 등을 얻는 것이 포함되며, 보통 JSON/XML 변환 체계와 수많은 폼 라이브러리 같은 데이터 마샬링 시스템을 구축하기 위한 것입니다.

원래는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 모델이 최초의 검사 지점이었으며, 여기에는 잘 문서화된 시스템이 있습니다. SQLAlchemy ORM 모델 역시 완전히 내부를 검사할 수 있지만, 이는 완전히 안정적으로 지원되는 기능이었던 적이 없으며 사용자는 이 정보를 얻는 방법을 명확히 알지 못하는 경향이 있었습니다.

0.8은 이제 이 목적을 위해 일관되고 안정적이며 완전히 문서화된 API를 제공합니다. 여기에는 매핑된 클래스, 인스턴스, 어트리뷰트 및 그 밖의 Core와 ORM 구성 요소에서 동작하는 검사 시스템이 포함됩니다. 이 시스템의 진입점은 코어 수준의 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수입니다. 대부분의 경우 검사되는 객체는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper"), [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState"), [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")처럼 이미 SQLAlchemy 시스템의 일부인 객체입니다. 일부 경우에는 [`AliasedInsp`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")와 [`AttributeState`](../orm/internals.md#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState")처럼 특정 컨텍스트에서 검사 API를 제공하는 역할의 새로운 객체가 추가되었습니다.

몇 가지 핵심 기능을 살펴보면 다음과 같습니다.

```pycon+sql
>>> class User(Base):
...     __tablename__ = "user"
...     id = Column(Integer, primary_key=True)
...     name = Column(String)
...     name_syn = synonym(name)
...     addresses = relationship("Address")

>>> # universal entry point is inspect()
>>> b = inspect(User)

>>> # b in this case is the Mapper
>>> b
<Mapper at 0x101521950; User>

>>> # Column namespace
>>> b.columns.id
Column('id', Integer(), table=<user>, primary_key=True, nullable=False)

>>> # mapper's perspective of the primary key
>>> b.primary_key
(Column('id', Integer(), table=<user>, primary_key=True, nullable=False),)

>>> # MapperProperties available from .attrs
>>> b.attrs.keys()
['name_syn', 'addresses', 'id', 'name']

>>> # .column_attrs, .relationships, etc. filter this collection
>>> b.column_attrs.keys()
['id', 'name']

>>> list(b.relationships)
[<sqlalchemy.orm.properties.RelationshipProperty object at 0x1015212d0>]

>>> # they are also namespaces
>>> b.column_attrs.id
<sqlalchemy.orm.properties.ColumnProperty object at 0x101525090>

>>> b.relationships.addresses
<sqlalchemy.orm.properties.RelationshipProperty object at 0x1015212d0>

>>> # point inspect() at a mapped, class level attribute,
>>> # returns the attribute itself
>>> b = inspect(User.addresses)
>>> b
<sqlalchemy.orm.attributes.InstrumentedAttribute object at 0x101521fd0>

>>> # From here we can get the mapper:
>>> b.mapper
<Mapper at 0x101525810; Address>

>>> # the parent inspector, in this case a mapper
>>> b.parent
<Mapper at 0x101521950; User>

>>> # an expression
>>> print(b.expression)
"user".id = address.user_id
>>> # inspect works on instances
>>> u1 = User(id=3, name="x")
>>> b = inspect(u1)

>>> # it returns the InstanceState
>>> b
<sqlalchemy.orm.state.InstanceState object at 0x10152bed0>

>>> # similar attrs accessor refers to the
>>> b.attrs.keys()
['id', 'name_syn', 'addresses', 'name']

>>> # attribute interface - from attrs, you get a state object
>>> b.attrs.id
<sqlalchemy.orm.state.AttributeState object at 0x10152bf90>

>>> # this object can give you, current value...
>>> b.attrs.id.value
3

>>> # ... current history
>>> b.attrs.id.history
History(added=[3], unchanged=(), deleted=())

>>> # InstanceState can also provide session state information
>>> # lets assume the object is persistent
>>> s = Session()
>>> s.add(u1)
>>> s.commit()

>>> # now we can get primary key identity, always
>>> # works in query.get()
>>> b.identity
(3,)

>>> # the mapper level key
>>> b.identity_key
(<class '__main__.User'>, (3,))

>>> # state within the session
>>> b.persistent, b.transient, b.deleted, b.detached
(True, False, False, False)

>>> # owning session
>>> b.session
<sqlalchemy.orm.session.Session object at 0x101701150>
```

더 보기

[런타임 검사 API](../core/inspection.md#core-inspection-toplevel)

[#2208](https://www.sqlalchemy.org/trac/ticket/2208)

### 어디서나 사용할 수 있는 새로운 with_polymorphic() 기능

`Query.with_polymorphic()` 메서드를 사용하면 조인 테이블 엔터티에 대해 쿼리할 때 어떤 테이블이 있어야 하는지 지정할 수 있습니다. 안타깝게도 이 메서드는 어색하고 목록의 첫 번째 엔터티에만 적용되며, 그 밖에 사용법과 내부 모두에서 어색한 동작이 있습니다. [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 개선한 새로운 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 추가되었으며, 이를 사용하면 어떤 엔터티든 자신의 “다형성” 버전으로 “별칭”을 지정하여 어디서나 자유롭게 사용할 수 있습니다.

```python
from sqlalchemy.orm import with_polymorphic

palias = with_polymorphic(Person, [Engineer, Manager])
session.query(Company).join(palias, Company.employees).filter(
    or_(Engineer.language == "java", Manager.hair == "pointy")
)
```

더 보기

[with_polymorphic() 사용하기](../orm/queryguide/inheritance.md#with-polymorphic) - 다형성 로딩 제어에 관해 새로 업데이트된 문서입니다.

[#2333](https://www.sqlalchemy.org/trac/ticket/2333)

### of_type()이 alias(), with_polymorphic(), any(), has(), joinedload(), subqueryload(), contains_eager()와 함께 동작

[`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 메서드는 [polymorphic](../glossary.md#term-polymorphic) 매핑을 대상으로 하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 따라 SQL 표현식을 구성할 때 사용할 특정 하위 타입을 지정하는 데 사용합니다. 이 메서드를 이제 새로운 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수와 결합하여 *임의 개수*의 대상 하위 타입을 지정하는 데 사용할 수 있습니다:

```python
# use eager loading in conjunction with with_polymorphic targets
Job_P = with_polymorphic(Job, [SubJob, ExtraJob], aliased=True)
q = (
    s.query(DataContainer)
    .join(DataContainer.jobs.of_type(Job_P))
    .options(contains_eager(DataContainer.jobs.of_type(Job_P)))
)
```

이 메서드는 이제 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload"), [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 같은 로더 함수와 [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any"), [`PropComparator.has()`](../orm/internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has") 같은 비교 메서드를 포함하여, 일반 관계 어트리뷰트를 받는 대부분의 곳에서 똑같이 잘 동작합니다:

```python
# use eager loading in conjunction with with_polymorphic targets
Job_P = with_polymorphic(Job, [SubJob, ExtraJob], aliased=True)
q = (
    s.query(DataContainer)
    .join(DataContainer.jobs.of_type(Job_P))
    .options(contains_eager(DataContainer.jobs.of_type(Job_P)))
)

# pass subclasses to eager loads (implicitly applies with_polymorphic)
q = s.query(ParentThing).options(
    joinedload_all(ParentThing.container, DataContainer.jobs.of_type(SubJob))
)

# control self-referential aliasing with any()/has()
Job_A = aliased(Job)
q = (
    s.query(Job)
    .join(DataContainer.jobs)
    .filter(
        DataContainer.jobs.of_type(Job_A).any(
            and_(Job_A.id < Job.id, Job_A.type == "fred")
        )
    )
)
```

더 보기

[특정 하위 타입이나 with_polymorphic() 엔티티에 조인하기](../orm/queryguide/inheritance.md#inheritance-of-type)

[#2438](https://www.sqlalchemy.org/trac/ticket/2438) [#1106](https://www.sqlalchemy.org/trac/ticket/1106)

### 매핑되지 않은 슈퍼클래스에 이벤트를 적용할 수 있음

매퍼 이벤트와 인스턴스 이벤트를 이제 매핑되지 않은 슈퍼클래스에 연결할 수 있으며, 이러한 이벤트는 서브클래스가 매핑될 때 해당 서브클래스로 전파됩니다. `propagate=True` 플래그를 사용해야 합니다. 이 기능을 사용하면 이벤트를 선언적 기반 클래스에 연결할 수 있습니다:

```python
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

@event.listens_for("load", Base, propagate=True)
def on_load(target, context):
    print("New instance loaded:", target)

# on_load() will be applied to SomeClass
class SomeClass(Base):
    __tablename__ = "sometable"

    # ...
```

[#2585](https://www.sqlalchemy.org/trac/ticket/2585)

### Declarative가 모듈/패키지를 구분

Declarative의 핵심 기능은 문자열 이름을 사용하여 다른 매핑된 클래스를 참조하는 기능입니다. 클래스 이름 레지스트리가 이제 주어진 클래스가 속한 모듈과 패키지를 구분합니다. 표현식에서 점으로 구분된 이름을 통해 클래스를 참조할 수 있습니다:

```python
class Snack(Base):
    # ...

    peanuts = relationship(
        "nuts.Peanut", primaryjoin="nuts.Peanut.snack_id == Snack.id"
    )
```

이 해석 과정에서는 모호성을 없애 주는 전체 또는 부분 패키지 이름을 무엇이든 사용할 수 있습니다. 특정 클래스에 대한 경로가 여전히 모호하면 오류가 발생합니다.

[#2338](https://www.sqlalchemy.org/trac/ticket/2338)

### Declarative의 새로운 DeferredReflection 기능

“지연 리플렉션” 예제가 Declarative 안의 지원 기능으로 옮겨졌습니다. 이 기능을 사용하면 자리 표시자 `Table` 메타데이터만으로 선언적으로 매핑된 클래스를 구성할 수 있으며, 이후 `Engine`을 지정하여 `prepare()` 단계를 호출하면 모든 테이블이 완전히 리플렉션되고 실제 매핑이 설정됩니다. 이 시스템은 열 재정의, 단일 상속과 조인 상속, 엔진별로 구분된 기반 클래스를 지원합니다. 이제 엔진 생성 시점에 한 단계로 조립되는 완전한 선언적 구성을 기존 테이블에 대해 만들 수 있습니다.

```python
class ReflectedOne(DeferredReflection, Base):
    __abstract__ = True

class ReflectedTwo(DeferredReflection, Base):
    __abstract__ = True

class MyClass(ReflectedOne):
    __tablename__ = "mytable"

class MyOtherClass(ReflectedOne):
    __tablename__ = "myothertable"

class YetAnotherClass(ReflectedTwo):
    __tablename__ = "yetanothertable"

ReflectedOne.prepare(engine_one)
ReflectedTwo.prepare(engine_two)
```

더 보기

[`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection")

[#2485](https://www.sqlalchemy.org/trac/ticket/2485)

### 이제 Core 구성 요소가 ORM 클래스를 받음

`User.id == 5`처럼 [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")와 함께 사용하는 SQL 표현식은 항상 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 코어 구성 요소와 호환되었지만, 매핑된 클래스 자체는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from"), [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")에 전달해도 인식되지 않았습니다. 새로운 SQL 등록 시스템을 통해 코어 안에서 매핑된 클래스를 FROM 절로 받을 수 있습니다:

```python
from sqlalchemy import select

stmt = select([User]).where(User.id == 5)
```

위에서 매핑된 `User` 클래스는 `User`가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")로 확장됩니다.

[#2245](https://www.sqlalchemy.org/trac/ticket/2245)

### Query.update()가 UPDATE..FROM을 지원

새로운 UPDATE..FROM 메커니즘은 query.update()에서 동작합니다. 아래에서는 `SomeEntity`에 대한 UPDATE를 내보내면서 `SomeOtherEntity`에 대한 FROM 절(또는 백엔드에 따라 그에 상응하는 것)을 추가합니다:

```python
query(SomeEntity).filter(SomeEntity.id == SomeOtherEntity.id).filter(
    SomeOtherEntity.foo == "bar"
).update({"data": "x"})
```

특히 UPDATE의 대상이 필터링되는 테이블에 로컬인 경우, 또는 부모 테이블과 자식 테이블이 섞여 있으면 쿼리에서 명시적으로 조인된 경우에 조인 상속 엔터티의 업데이트가 지원됩니다. 아래에서 `Engineer`는 `Person`의 조인 서브클래스입니다.

```python
query(Engineer).filter(Person.id == Engineer.id).filter(
    Person.name == "dilbert"
).update({"engineer_data": "java"})
```

다음을 만듭니다.

```sql
UPDATE engineer SET engineer_data='java' FROM person
WHERE person.id=engineer.id AND person.name='dilbert'
```

[#2365](https://www.sqlalchemy.org/trac/ticket/2365)

### rollback()은 begin_nested()의 “dirty” 객체만 롤백

`Session.begin_nested()`를 통해 SAVEPOINT를 사용하는 사용자의 효율성을 높일 동작 변경입니다. `rollback()` 시 마지막 플러시 이후 dirty 상태가 된 객체만 만료되고 `Session`의 나머지는 그대로 유지됩니다. SAVEPOINT로의 ROLLBACK은 이를 포함하는 트랜잭션의 격리를 종료하지 않으므로, 현재 트랜잭션에서 플러시되지 않은 변경을 제외하고는 만료가 필요하지 않기 때문입니다.

[#2452](https://www.sqlalchemy.org/trac/ticket/2452)

### 캐싱 예제가 이제 dogpile.cache를 사용

캐싱 예제가 이제 [dogpile.cache](https://dogpilecache.readthedocs.io/)를 사용합니다. Dogpile.cache는 Beaker의 캐싱 부분을 재작성한 것으로, 훨씬 더 단순하고 빠르게 동작하며 분산 잠금을 지원합니다.

Dogpile 예제와 이전 Beaker 예제가 사용하는 SQLAlchemy API가 약간 변경되었다는 점에 유의하세요. 특히 Beaker 예제에 나온 것처럼 다음 변경이 필요합니다.

```diff
--- examples/beaker_caching/caching_query.py
+++ examples/beaker_caching/caching_query.py
@@ -222,7 +222,8 @@

         """
         if query._current_path:
-            mapper, key = query._current_path[-2:]
+            mapper, prop = query._current_path[-2:]
+            key = prop.key

             for cls in mapper.class_.__mro__:
                 if (cls, key) in self._relationship_options:
```

더 보기

[Dogpile 캐싱](../orm/examples.md#examples-caching)

[#2589](https://www.sqlalchemy.org/trac/ticket/2589)

## 새로운 Core 기능

### Core에서 완전히 확장 가능한 타입 수준 연산자 지원

지금까지 Core에는 Column 및 그 밖의 표현식 구성 요소에 새로운 SQL 연산자 지원을 추가하는 시스템이 없었습니다. 무언가를 동작하게 하는 데 “딱 필요한 만큼”인 [`ColumnOperators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.op "sqlalchemy.sql.expression.ColumnOperators.op") 메서드가 전부였습니다. 또한 기존 연산자의 동작을 재정의할 수 있게 하는 시스템도 Core에 없었습니다. 지금까지 연산자를 유연하게 재정의할 수 있는 유일한 방법은 ORM 계층에서 `comparator_factory` 인수를 지정한 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하는 것이었습니다. 따라서 GeoAlchemy 같은 서드 파티 라이브러리는 ORM 중심이 될 수밖에 없었고, 새로운 연산을 적용하고 올바르게 전파되게 하려면 여러 편법에 의존해야 했습니다.

Core의 새로운 연산자 시스템은 지금까지 빠져 있던 단 하나의 훅, 즉 새 연산자와 재정의된 연산자를 *타입*에 연결하는 훅을 추가합니다. 결국 어떤 종류의 연산이 있는지를 실제로 결정하는 것은 열이나 CAST 연산자, SQL 함수가 아니라 표현식의 *타입*이기 때문입니다. 구현 세부 사항은 최소한입니다. 코어 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 타입에 몇 가지 메서드만 추가되어, 선택적 연산자 집합을 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체에 문의합니다. 새 연산이나 개정된 연산은 기존 타입을 서브클래싱하거나, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하거나, 새로운 [`Comparator`](../core/type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 객체를 기존 타입 클래스에 연결하여 “전역적으로 일괄” 적용하는 방식으로 어떤 타입에든 연결할 수 있습니다.

예를 들어 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입에 로그 지원을 추가하려면 다음과 같이 합니다.

```python
from sqlalchemy.types import Numeric
from sqlalchemy.sql import func

class CustomNumeric(Numeric):
    class comparator_factory(Numeric.Comparator):
        def log(self, other):
            return func.log(self.expr, other)
```

새 타입은 다른 타입과 마찬가지로 사용할 수 있습니다.

```python
data = Table(
    "data",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("x", CustomNumeric(10, 5)),
    Column("y", CustomNumeric(10, 5)),
)

stmt = select([data.c.x.log(data.c.y)]).where(data.c.x.log(2) < value)
print(conn.execute(stmt).fetchall())
```

이로부터 바로 나온 새로운 기능에는 PostgreSQL HSTORE 타입 지원과 PostgreSQL ARRAY 타입과 관련된 새로운 연산이 포함됩니다. 또한 기존 타입이 더 많은 문자열, 정수, 날짜 연산자 등 해당 타입에 특화된 연산자를 훨씬 더 많이 갖출 수 있는 길을 엽니다.

더 보기

[연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators)

[`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")

[#2547](https://www.sqlalchemy.org/trac/ticket/2547)

### Insert의 다중 VALUES 지원

[`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드가 이제 딕셔너리의 리스트를 지원하며, `VALUES (<row1>), (<row2>), ...` 같은 다중 VALUES 문을 렌더링합니다. 이는 PostgreSQL, SQLite, MySQL을 포함하여 이 구문을 지원하는 백엔드에만 해당합니다. 변경 없이 유지되는 일반적인 `executemany()` 방식의 INSERT와는 다릅니다:

```python
users.insert().values(
    [
        {"name": "some name"},
        {"name": "some other name"},
        {"name": "yet another name"},
    ]
)
```

더 보기

[`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")

[#2623](https://www.sqlalchemy.org/trac/ticket/2623)

### 타입 표현식

이제 SQL 표현식을 타입에 연결할 수 있습니다. 전통적으로 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")은 바인드 매개변수와 결과 행 값을 모두 받아, 데이터베이스로 보내거나 데이터베이스에서 돌아오는 과정에서 Python 측 변환 함수를 거치게 하는 Python 측 함수를 항상 허용해 왔습니다. 새로운 기능은 비슷한 기능을 데이터베이스 측에서 제공합니다:

```python
from sqlalchemy.types import String
from sqlalchemy import func, Table, Column, MetaData

class LowerString(String):
    def bind_expression(self, bindvalue):
        return func.lower(bindvalue)

    def column_expression(self, col):
        return func.lower(col)

metadata = MetaData()
test_table = Table("test_table", metadata, Column("data", LowerString))
```

위에서 `LowerString` 타입은 `test_table.c.data` 열이 SELECT 문의 columns 절에 렌더링될 때마다 내보내질 SQL 표현식을 정의합니다.

```pycon+sql
>>> print(select([test_table]).where(test_table.c.data == "HI"))
SELECT lower(test_table.data) AS data
FROM test_table
WHERE test_table.data = lower(:data_1)
```

이 기능은 GeoAlchemy의 새 릴리스에서도 타입 규칙에 따라 PostGIS 표현식을 SQL에 인라인으로 삽입하는 데 많이 사용됩니다.

더 보기

[SQL 수준 바인딩/결과 처리 적용하기](../core/custom_types.md#types-sql-value-processing)

[#1534](https://www.sqlalchemy.org/trac/ticket/1534)

### Core 검사 시스템

[새로운 클래스/객체 검사 시스템](#feature-orminspection-08)에서 소개한 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수는 코어에도 적용됩니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 적용하면 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체를 생성합니다:

```python
from sqlalchemy import inspect
from sqlalchemy import create_engine

engine = create_engine("postgresql://scott:tiger@localhost/test")
insp = inspect(engine)
print(insp.get_table_names())
```

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 등 모든 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에도 적용할 수 있으며, 이 경우 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 자체를 반환합니다. 이로써 Core와 ORM 구성 요소 사이에서 매끄럽게 동작할 수 있습니다.

### 새로운 메서드 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 이제 “지정된 것을 제외한 모든 FROM 절에 상관”을 지정하는 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드가 있습니다. 관련 서브쿼리가 특정 대상 selectable을 제외하고 정상적으로 상관되어야 하는 매핑 시나리오에 사용할 수 있습니다:

```python
class SnortEvent(Base):
    __tablename__ = "event"

    id = Column(Integer, primary_key=True)
    signature = Column(Integer, ForeignKey("signature.id"))

    signatures = relationship("Signature", lazy=False)

class Signature(Base):
    __tablename__ = "signature"

    id = Column(Integer, primary_key=True)

    sig_count = column_property(
        select([func.count("*")])
        .where(SnortEvent.signature == id)
        .correlate_except(SnortEvent)
    )
```

더 보기

[`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")

### PostgreSQL HSTORE 타입

PostgreSQL의 `HSTORE` 타입 지원을 이제 [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")로 사용할 수 있습니다. 이 타입은 새로운 연산자 시스템을 크게 활용하여 HSTORE 타입에 대한 전체 범위의 연산자를 제공합니다. 여기에는 인덱스 접근, 연결, 그리고 `comparator_factory.has_key()`, `comparator_factory.has_any()`, `comparator_factory.matrix()` 같은 포함 여부 메서드가 포함됩니다:

```python
from sqlalchemy.dialects.postgresql import HSTORE

data = Table(
    "data_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("hstore_data", HSTORE),
)

engine.execute(select([data.c.hstore_data["some_key"]])).scalar()

engine.execute(select([data.c.hstore_data.matrix()])).scalar()
```

더 보기

[`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")

[`hstore`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.hstore "sqlalchemy.dialects.postgresql.hstore")

[#2606](https://www.sqlalchemy.org/trac/ticket/2606)

### 개선된 PostgreSQL ARRAY 타입

[`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입이 선택적 “dimension” 인수를 받아 차원 수를 고정하며, 결과를 가져올 때의 효율성을 크게 높입니다.

```python
# old way, still works since PG supports N-dimensions per row:
Column("my_array", postgresql.ARRAY(Integer))

# new way, will render ARRAY with correct number of [] in DDL,
# will process binds and results more efficiently as we don't need
# to guess how many levels deep to go
Column("my_array", postgresql.ARRAY(Integer, dimensions=2))
```

이 타입은 새로운 타입별 연산자 프레임워크를 사용하는 새 연산자도 도입합니다. 새로운 연산에는 인덱스 접근이 포함됩니다:

```python
result = conn.execute(select([mytable.c.arraycol[2]]))
```

SELECT에서의 슬라이스 접근:

```python
result = conn.execute(select([mytable.c.arraycol[2:4]]))
```

UPDATE에서의 슬라이스 업데이트:

```python
conn.execute(mytable.update().values({mytable.c.arraycol[2:3]: [7, 8]}))
```

독립된 배열 리터럴:

```python
>>> from sqlalchemy.dialects import postgresql
>>> conn.scalar(select([postgresql.array([1, 2]) + postgresql.array([3, 4, 5])]))
[1, 2, 3, 4, 5]
```

배열 연결. 아래에서 오른쪽의 `[4, 5, 6]`은 배열 리터럴로 강제 변환됩니다:

```python
select([mytable.c.arraycol + [4, 5, 6]])
```

더 보기

[`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")

[`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array")

[#2441](https://www.sqlalchemy.org/trac/ticket/2441)

### SQLite를 위한 새로운 구성 가능한 DATE, TIME 타입

SQLite에는 내장 DATE, TIME, DATETIME 타입이 없으며, 대신 날짜와 시간 값을 문자열이나 정수로 저장하는 기능을 일부 지원합니다. SQLite의 날짜 및 시간 타입은 0.8에서 개선되어 구체적인 형식을 훨씬 더 자유롭게 구성할 수 있습니다. “microseconds” 부분이 선택 사항인 것은 물론 그 밖의 거의 모든 것도 구성할 수 있습니다.

```python
Column("sometimestamp", sqlite.DATETIME(truncate_microseconds=True))
Column(
    "sometimestamp",
    sqlite.DATETIME(
        storage_format=(
            "%(year)04d%(month)02d%(day)02d"
            "%(hour)02d%(minute)02d%(second)02d%(microsecond)06d"
        ),
        regexp="(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{6})",
    ),
)
Column(
    "somedate",
    sqlite.DATE(
        storage_format="%(month)02d/%(day)02d/%(year)04d",
        regexp="(?P<month>\d+)/(?P<day>\d+)/(?P<year>\d+)",
    ),
)
```

Pycon 2012에서 이 작업의 스프린트를 해 준 Nate Dub님께 큰 감사를 드립니다.

더 보기

[`DATETIME`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.DATETIME "sqlalchemy.dialects.sqlite.DATETIME")

[`DATE`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.DATE "sqlalchemy.dialects.sqlite.DATE")

[`TIME`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.TIME "sqlalchemy.dialects.sqlite.TIME")

[#2363](https://www.sqlalchemy.org/trac/ticket/2363)

### 모든 방언, 특히 MySQL, PostgreSQL, SQLite에서 “COLLATE” 지원

MySQL 방언에서 오랫동안 받아 온 “collate” 키워드가 이제 모든 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 타입에 설정되며, [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 같은 기능을 사용할 때를 포함하여 모든 백엔드에서 렌더링됩니다.

```pycon+sql
>>> stmt = select([cast(sometable.c.somechar, String(20, collation="utf8"))])
>>> print(stmt)
SELECT CAST(sometable.somechar AS VARCHAR(20) COLLATE "utf8") AS anon_1
FROM sometable
```

더 보기

[`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")

[#2276](https://www.sqlalchemy.org/trac/ticket/2276)

### 이제 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")에서 “접두사” 지원

MySQL에 맞춘 것으로, 이러한 구성 요소 안에 “접두사”를 렌더링할 수 있습니다. 예:

```python
stmt = table.delete().prefix_with("LOW_PRIORITY", dialect="mysql")

stmt = table.update().prefix_with("LOW_PRIORITY", dialect="mysql")
```

이 메서드는 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 이미 존재하던 것에 더해 새로 추가된 것입니다.

더 보기

`Update.prefix_with()`

`Delete.prefix_with()`

`Insert.prefix_with()`

[`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with")

[`Query.prefix_with()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.prefix_with "sqlalchemy.orm.Query.prefix_with")

[#2431](https://www.sqlalchemy.org/trac/ticket/2431)

## 동작 변경

### “pending” 객체를 “고아(orphan)”로 간주하는 방식이 더 적극적으로 변경됨

이는 0.8 시리즈에 늦게 추가된 것이지만, 새로운 동작이 더 다양한 상황에서 전반적으로 더 일관되고 직관적이기를 기대합니다. ORM에는 적어도 버전 0.4 이후로 다음과 같은 동작이 포함되어 있습니다. 즉 “pending” 상태인 객체, 다시 말해 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되어 있지만 아직 데이터베이스에 삽입되지 않은 객체는 “고아”가 되면 자동으로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거됩니다. 고아가 된다는 것은 구성된 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `delete-orphan` 캐스케이드로 이 객체를 참조하는 부모 객체와의 연관이 해제되었다는 뜻입니다. 이 동작은 영속(즉 이미 삽입된) 객체의 동작을 대략적으로 반영하기 위한 것입니다. 영속 객체의 경우 ORM은 분리 이벤트를 가로채어 고아가 된 객체에 대해 DELETE를 내보냅니다.

이 동작 변경은 각각 `delete-orphan`을 지정하는 여러 종류의 부모가 참조하는 객체에서 작용합니다. 전형적인 예는 다대다 패턴에서 다른 두 종류의 객체를 연결하는 [연관 객체](../orm/basic_relationships.md#association-pattern)입니다. 이전에는 pending 객체가 *모든* 부모와의 연관이 해제되었을 때만 제거되었습니다. 이 동작 변경으로 pending 객체는 이전에 연관되어 있던 부모 중 *어느 하나*와의 연관이라도 해제되는 즉시 제거됩니다. 이 동작은 어떤 부모와든 연관이 해제되는 즉시 삭제되는 영속 객체의 동작과 더 가깝게 일치시키기 위한 것입니다.

이전 동작의 근거는 적어도 버전 0.4까지 거슬러 올라가며, 기본적으로 객체가 아직 INSERT를 위해 구성되는 중일 때의 혼란을 줄이려는 방어적인 결정이었습니다. 하지만 실제로는 어떤 경우든 객체가 새로운 부모에 연결되는 즉시 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 다시 연관됩니다.

필요한 모든 부모와 연관되어 있지 않은 객체를 플러시하는 것은 여전히 가능합니다. 객체가 애초에 그 부모들과 연관되지 않았거나, 제거되었다가 이후의 연결 이벤트를 통해 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 다시 연관되었지만 여전히 완전히 연관되지는 않은 경우입니다. 이 상황에서는 채워지지 않은 NOT NULL 외래 키 열이 있을 가능성이 높으므로 데이터베이스가 무결성 오류를 발생시킬 것으로 예상됩니다. ORM은 이러한 INSERT 시도가 일어나도록 두는 결정을 내립니다. 필요한 부모와 부분적으로만 연관되어 있지만 그중 일부와는 능동적으로 연관된 객체는, 조용히 건너뛰어야 할 의도적인 누락이라기보다 사용자 오류인 경우가 더 많다는 판단에 따른 것입니다. 여기서 INSERT를 조용히 건너뛰면 이런 성격의 사용자 오류를 디버깅하기가 매우 어려워집니다.

이전 동작에 의존했을 수 있는 애플리케이션의 경우, 매퍼 옵션으로 `legacy_is_orphan` 플래그를 지정하여 어떤 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서든 이전 동작을 다시 활성화할 수 있습니다.

새로운 동작에서는 다음 테스트 사례가 동작합니다:

```python
from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship, backref
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = "user"
    id = Column(Integer, primary_key=True)
    name = Column(String(64))

class UserKeyword(Base):
    __tablename__ = "user_keyword"
    user_id = Column(Integer, ForeignKey("user.id"), primary_key=True)
    keyword_id = Column(Integer, ForeignKey("keyword.id"), primary_key=True)

    user = relationship(
        User, backref=backref("user_keywords", cascade="all, delete-orphan")
    )

    keyword = relationship(
        "Keyword", backref=backref("user_keywords", cascade="all, delete-orphan")
    )

    # uncomment this to enable the old behavior
    # __mapper_args__ = {"legacy_is_orphan": True}

class Keyword(Base):
    __tablename__ = "keyword"
    id = Column(Integer, primary_key=True)
    keyword = Column("keyword", String(64))

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

# note we're using PostgreSQL to ensure that referential integrity
# is enforced, for demonstration purposes.
e = create_engine("postgresql://scott:tiger@localhost/test", echo=True)

Base.metadata.drop_all(e)
Base.metadata.create_all(e)

session = Session(e)

u1 = User(name="u1")
k1 = Keyword(keyword="k1")

session.add_all([u1, k1])

uk1 = UserKeyword(keyword=k1, user=u1)

# previously, if session.flush() were called here,
# this operation would succeed, but if session.flush()
# were not called here, the operation fails with an
# integrity error.
# session.flush()
del u1.user_keywords[0]

session.commit()
```

[#2655](https://www.sqlalchemy.org/trac/ticket/2655)

### after_attach 이벤트가 항목이 Session과 연관되기 전이 아니라 연관된 후에 발생하며 before_attach가 추가됨

after_attach를 사용하는 이벤트 핸들러는 이제 주어진 인스턴스가 주어진 세션과 연관되어 있다고 가정할 수 있습니다.

```python
@event.listens_for(Session, "after_attach")
def after_attach(session, instance):
    assert instance in session
```

일부 사용 사례에서는 이런 방식으로 동작해야 합니다. 하지만 다른 사용 사례에서는 항목이 아직 세션의 일부가 *아니어야* 합니다. 예를 들어 인스턴스에 필요한 일부 상태를 로드하기 위한 쿼리가 먼저 autoflush를 내보내어 대상 객체를 너무 일찍 플러시하게 되는 경우입니다. 이러한 사용 사례에서는 새로운 “before_attach” 이벤트를 사용해야 합니다.

```python
@event.listens_for(Session, "before_attach")
def before_attach(session, instance):
    instance.some_necessary_attribute = (
        session.query(Widget).filter_by(instance.widget_name).first()
    )
```

[#2464](https://www.sqlalchemy.org/trac/ticket/2464)

### Query가 이제 select()처럼 자동으로 상관됨

이전에는 열 서브쿼리나 WHERE 서브쿼리를 부모와 상관시키려면 [`Query.correlate()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.correlate "sqlalchemy.orm.Query.correlate")를 호출해야 했습니다.

```python
subq = (
    session.query(Entity.value)
    .filter(Entity.id == Parent.entity_id)
    .correlate(Parent)
    .as_scalar()
)
session.query(Parent).filter(subq == "some value")
```

이는 기본적으로 자동 상관을 가정하는 일반 `select()` 구성 요소와 반대되는 동작이었습니다. 위의 문은 0.8에서 자동으로 상관됩니다.

```python
subq = session.query(Entity.value).filter(Entity.id == Parent.entity_id).as_scalar()
session.query(Parent).filter(subq == "some value")
```

`select()`와 마찬가지로 `query.correlate(None)`을 호출하여 상관을 비활성화하거나, 엔터티를 전달하는 `query.correlate(someentity)`로 수동 설정할 수 있습니다.

[#2179](https://www.sqlalchemy.org/trac/ticket/2179)

### 상관은 이제 항상 컨텍스트에 따라 결정됨

더 다양한 상관 시나리오를 허용하기 위해 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")와 [`Query.correlate()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.correlate "sqlalchemy.orm.Query.correlate")의 동작이 약간 변경되었습니다. SELECT 문은 해당 문이 실제로 그러한 컨텍스트에서 사용되는 경우에만 FROM 절에서 “상관된” 대상을 생략합니다. 또한 바깥쪽 SELECT 문의 FROM에 배치된 SELECT 문이 FROM 절을 “상관”시키는(즉 생략하는) 것은 더 이상 불가능합니다.

이 변경은 SQL 렌더링 측면에서 개선만 가져옵니다. 선택되는 대상에 비해 FROM 객체가 부족한 잘못된 SQL을 더 이상 렌더링할 수 없기 때문입니다:

```python
from sqlalchemy.sql import table, column, select

t1 = table("t1", column("x"))
t2 = table("t2", column("y"))
s = select([t1, t2]).correlate(t1)

print(s)
```

이 변경 이전에는 위의 코드가 다음을 반환했습니다.

```sql
SELECT t1.x, t2.y FROM t2
```

“t1”이 어떤 FROM 절에서도 참조되지 않으므로 이는 유효하지 않은 SQL입니다.

이제 바깥쪽 SELECT가 없으면 다음을 반환합니다.

```sql
SELECT t1.x, t2.y FROM t1, t2
```

SELECT 안에서는 상관이 기대한 대로 적용됩니다.

```python
s2 = select([t1, t2]).where(t1.c.x == t2.c.y).where(t1.c.x == s)
print(s2)
```

```sql
SELECT t1.x, t2.y FROM t1, t2
WHERE t1.x = t2.y AND t1.x =
    (SELECT t1.x, t2.y FROM t2)
```

올바르게 구성된 표현식의 상관 동작은 동일하게 유지되므로 이 변경은 기존 애플리케이션에 영향을 주지 않을 것으로 예상됩니다. 상관되지 않는 컨텍스트에서 사용된 상관 SELECT의 유효하지 않은 문자열 출력에 의존하는 애플리케이션만, 그것도 아마 테스트 시나리오 안에서만 변경을 보게 될 것입니다.

[#2668](https://www.sqlalchemy.org/trac/ticket/2668)

### create_all()과 drop_all()이 이제 빈 리스트를 그대로 따름

[`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드가 이제 비어 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 리스트를 받으며, 이 경우 CREATE나 DROP 문을 내보내지 않습니다. 이전에는 빈 리스트가 컬렉션에 `None`을 전달한 것과 동일하게 해석되어 모든 항목에 대해 무조건 CREATE/DROP이 내보내졌습니다.

이는 버그 수정이지만 일부 애플리케이션은 이전 동작에 의존했을 수 있습니다.

[#2664](https://www.sqlalchemy.org/trac/ticket/2664)

### [`InstrumentationEvents`](../orm/events.md#sqlalchemy.orm.InstrumentationEvents "sqlalchemy.orm.InstrumentationEvents")의 이벤트 대상 지정 수정

[`InstrumentationEvents`](../orm/events.md#sqlalchemy.orm.InstrumentationEvents "sqlalchemy.orm.InstrumentationEvents") 계열의 이벤트 대상은 대상으로 전달된 실제 클래스에 따라서만 이벤트가 발생한다고 문서화되어 있었습니다. 0.7까지는 그렇지 않았으며, [`InstrumentationEvents`](../orm/events.md#sqlalchemy.orm.InstrumentationEvents "sqlalchemy.orm.InstrumentationEvents")에 적용된 모든 이벤트 리스너가 매핑된 모든 클래스에 대해 호출되었습니다. 0.8에서는 전달된 클래스에 대해서만 이벤트가 호출되도록 추가 로직이 들어갔습니다. 클래스 계측 이벤트는 보통 아직 생성되지 않은 클래스를 가로채는 데 사용되므로, 여기서 `propagate` 플래그는 기본적으로 `True`로 설정됩니다.

[#2590](https://www.sqlalchemy.org/trac/ticket/2590)

### MS-SQL에서 서브쿼리와 비교할 때 “=”를 IN으로 마법처럼 강제 변환하지 않음

MSSQL 방언에서, 다음과 같은 일을 할 때 사용자를 스스로에게서 구해 주려 하는 아주 오래된 동작을 발견했습니다.

```python
scalar_subq = select([someothertable.c.id]).where(someothertable.c.data == "foo")
select([sometable]).where(sometable.c.id == scalar_subq)
```

SQL Server는 스칼라 SELECT와의 동등 비교, 즉 “x = (SELECT something)”을 허용하지 않습니다. MSSQL 방언은 이를 IN으로 변환하곤 했습니다. 하지만 “(SELECT something) = x” 같은 비교에서도 같은 일이 일어났고, 전반적으로 이 정도의 추측은 SQLAlchemy의 일반적인 범위를 벗어나므로 이 동작을 제거했습니다.

[#2277](https://www.sqlalchemy.org/trac/ticket/2277)

### [`Session.is_modified()`](../orm/session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified")의 동작 수정

[`Session.is_modified()`](../orm/session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified") 메서드는 기본적으로 필요하지 않아야 할 `passive` 인수를 받습니다. 이 인수는 모든 경우에 값이 `True`여야 합니다. 기본값인 `False`로 두면 데이터베이스에 접근하게 되고, 종종 autoflush를 유발하여 그 자체로 결과가 바뀔 수 있었습니다. 0.8에서 `passive` 인수는 아무 효과가 없으며, 로드되지 않은 어트리뷰트에는 정의상 대기 중인 상태 변경이 있을 수 없으므로 이력을 절대 확인하지 않습니다.

더 보기

[`Session.is_modified()`](../orm/session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified")

[#2320](https://www.sqlalchemy.org/trac/ticket/2320)

### `Select.apply_labels()`를 사용한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 `Select.c` 어트리뷰트에서 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")를 따름

표현식 시스템의 사용자는 `Select.apply_labels()`가 각 열 이름 앞에 테이블 이름을 붙여 `Select.c`에서 사용할 수 있는 이름에 영향을 준다는 것을 알고 있습니다.

```python
s = select([table1]).apply_labels()
s.c.table1_col1
s.c.table1_col2
```

0.8 이전에는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 다른 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")가 있으면 이 키가 무시되었으며, 이는 `Select.apply_labels()`를 사용하지 않은 경우와 일관되지 않았습니다.

```python
# before 0.8
table1 = Table("t1", metadata, Column("col1", Integer, key="column_one"))
s = select([table1])
s.c.column_one  # would be accessible like this
s.c.col1  # would raise AttributeError

s = select([table1]).apply_labels()
s.c.table1_column_one  # would raise AttributeError
s.c.table1_col1  # would be accessible like this
```

0.8에서는 두 경우 모두 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")를 따릅니다.

```python
# with 0.8
table1 = Table("t1", metadata, Column("col1", Integer, key="column_one"))
s = select([table1])
s.c.column_one  # works
s.c.col1  # AttributeError

s = select([table1]).apply_labels()
s.c.table1_column_one  # works
s.c.table1_col1  # AttributeError
```

“name”과 “key”에 관한 그 밖의 모든 동작은 동일하며, 렌더링된 SQL이 여전히 `<tablename>_<colname>` 형식을 사용하는 것도 마찬가지입니다. 여기서 중점을 둔 것은 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key") 내용이 `SELECT` 문에 렌더링되지 않게 하여, [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")에 사용된 특수 문자나 비 ASCII 문자로 인한 문제가 없게 하는 것이었습니다.

[#2397](https://www.sqlalchemy.org/trac/ticket/2397)

### single_parent 경고가 이제 오류

다대일 또는 다대다이면서 “cascade=’all, delete-orphan‘“을 지정하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 어색하지만 그래도 (제한과 함께) 지원되는 사용 사례이며, 관계에 `single_parent=True` 옵션을 지정하지 않으면 이제 오류가 발생합니다. 이전에는 경고만 발생했지만, 어떤 경우든 거의 곧바로 어트리뷰트 시스템 안에서 실패가 뒤따랐습니다.

[#2405](https://www.sqlalchemy.org/trac/ticket/2405)

### `column_reflect` 이벤트에 `inspector` 인수 추가

0.7에서는 각 열이 리플렉션될 때 열의 리플렉션을 보강할 수 있도록 `column_reflect`라는 새로운 이벤트를 추가했습니다. 데이터베이스의 추가 정보가 필요한 경우 리플렉션에 사용 중인 현재 `Inspector`와 `Connection`을 얻을 방법을 이벤트가 제공하지 않았다는 점에서, 이 이벤트는 약간 잘못되어 있었습니다. 아직 널리 사용되지 않는 새로운 이벤트이므로 여기에 `inspector` 인수를 직접 추가합니다:

```python
@event.listens_for(Table, "column_reflect")
def listen_for_col(inspector, table, column_info): ...
```

[#2418](https://www.sqlalchemy.org/trac/ticket/2418)

### MySQL의 collation, 대소문자 자동 감지 비활성화

MySQL 방언은 `Engine`이 처음 연결될 때 데이터베이스에서 가능한 모든 collation과 대소문자 처리 정보를 로드하기 위해 두 번의 호출을 하며, 그중 하나는 비용이 매우 큽니다. 두 컬렉션 모두 SQLAlchemy의 어떤 기능에도 사용되지 않으므로, 이러한 호출은 더 이상 자동으로 내보내지 않도록 변경됩니다. `engine.dialect`에 이러한 컬렉션이 있는 것에 의존했을 수 있는 애플리케이션은 `_detect_collations()`와 `_detect_casing()`을 직접 호출해야 합니다.

[#2404](https://www.sqlalchemy.org/trac/ticket/2404)

### “Unconsumed column names” 경고가 예외로 변경

`insert()` 또는 `update()` 구성 요소에서 존재하지 않는 열을 참조하면 경고 대신 오류가 발생합니다.

```python
t1 = table("t1", column("x"))
t1.insert().values(x=5, z=5)  # raises "Unconsumed column names: z"
```

[#2415](https://www.sqlalchemy.org/trac/ticket/2415)

### Inspector.get_primary_keys()는 사용 중단되었으며, Inspector.get_pk_constraint 사용

`Inspector`의 이 두 메서드는 중복되었습니다. `get_primary_keys()`는 `get_pk_constraint()`와 동일한 정보에서 제약 조건의 이름만 뺀 것을 반환했습니다.

```python
>>> insp.get_primary_keys()
["a", "b"]

>>> insp.get_pk_constraint()
{"name":"pk_constraint", "constrained_columns":["a", "b"]}
```

[#2422](https://www.sqlalchemy.org/trac/ticket/2422)

### 대소문자를 구분하지 않는 결과 행 이름이 대부분의 경우 비활성화됨

아주 오래된 동작으로, `RowProxy`의 열 이름은 항상 대소문자를 구분하지 않고 비교되었습니다.

```python
>>> row = result.fetchone()
>>> row["foo"] == row["FOO"] == row["Foo"]
True
```

이는 초기에 이것이 필요했던 Oracle과 Firebird 같은 몇몇 방언을 위한 것이었지만, 현대적인 사용에서는 이 두 플랫폼의 대소문자를 구분하지 않는 동작을 다루는 더 정확한 방법이 있습니다.

앞으로 이 동작은 `` `create_engine()` ``에 `` `case_sensitive=False` `` 플래그를 전달하여 선택적으로만 사용할 수 있으며, 그 외에는 행에서 요청하는 열 이름의 대소문자가 일치해야 합니다.

[#2423](https://www.sqlalchemy.org/trac/ticket/2423)

### `InstrumentationManager`와 대체 클래스 계측이 이제 확장으로 제공됨

`sqlalchemy.orm.interfaces.InstrumentationManager` 클래스가 `sqlalchemy.ext.instrumentation.InstrumentationManager`로 옮겨졌습니다. “대체 계측” 시스템은 기존의 또는 특이한 클래스 계측 시스템과 함께 동작해야 하는 극소수의 설치 환경을 위해 만들어졌으며, 일반적으로 거의 사용되지 않습니다. 이 시스템의 복잡성은 `ext.` 모듈로 내보내졌습니다. 이 시스템은 임포트될 때까지 사용되지 않은 상태로 남아 있으며, 보통 서드 파티 라이브러리가 `InstrumentationManager`를 임포트하면 그 시점에 기본 `InstrumentationFactory`를 `ExtendedInstrumentationRegistry`로 교체하여 `sqlalchemy.orm`에 다시 주입됩니다.

## 제거됨

### SQLSoup

SQLSoup은 SQLAlchemy ORM 위에 대체 인터페이스를 제공하는 편리한 패키지입니다. SQLSoup은 이제 자체 프로젝트로 옮겨져 별도로 문서화되고 릴리스됩니다. <https://github.com/zzzeek/sqlsoup> 을 참조하세요.

SQLSoup은 매우 단순한 도구이며, 이런 사용 방식에 관심이 있는 기여자가 있다면 도움이 될 것입니다.

[#2262](https://www.sqlalchemy.org/trac/ticket/2262)

### MutableType

SQLAlchemy ORM의 오래된 “mutable” 시스템이 제거되었습니다. 이는 `PickleType` 같은 타입에, 그리고 조건부로 `TypeDecorator`에 적용되던 `MutableType` 인터페이스를 가리키며, SQLAlchemy의 아주 초기 버전부터 ORM이 JSON 구조와 피클된 객체 같은 이른바 “변경 가능한” 데이터 구조의 변경을 감지하는 방법을 제공했습니다. 하지만 구현이 합리적이었던 적이 없으며, 작업 단위에 매우 비효율적인 사용 방식을 강제하여 플러시 중에 모든 객체를 스캔하는 비용이 큰 작업을 일으켰습니다. 0.7에서는 변경이 발생할 때 사용자 정의 데이터 타입이 작업 단위에 적절히 이벤트를 보낼 수 있도록 [sqlalchemy.ext.mutable](https://docs.sqlalchemy.org/en/latest/orm/extensions/mutable.html) 확장이 도입되었습니다.

비효율성에 관한 경고가 이미 몇 년 동안 있었으므로, 오늘날 `MutableType`의 사용은 적을 것으로 예상됩니다.

[#2442](https://www.sqlalchemy.org/trac/ticket/2442)

### sqlalchemy.exceptions(몇 년 전부터 sqlalchemy.exc)

`sqlalchemy.exc`를 사용하도록 아직 업그레이드되지 않은 아주 오래된 일부 라이브러리를 조금 더 편하게 해 주려고 `sqlalchemy.exceptions` 별칭을 남겨 두었습니다. 하지만 일부 사용자가 여전히 이로 인해 혼란을 겪고 있어, 그러한 혼란을 없애기 위해 0.8에서는 완전히 제거합니다.

[#2433](https://www.sqlalchemy.org/trac/ticket/2433)
