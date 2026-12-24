<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_10.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 1.0의 새로운 기능

이 문서에 관하여

이 문서는 2014년 5월 기준으로 유지 보수 릴리스가 진행 중인 SQLAlchemy 버전 0.9와, 2015년 4월에 릴리스된 SQLAlchemy 버전 1.0 사이의 변경 사항을 설명합니다.

문서 최종 업데이트: 2015년 6월 9일

## 소개

이 가이드는 SQLAlchemy 버전 1.0의 새로운 기능을 소개하고, 애플리케이션을 SQLAlchemy 0.9 시리즈에서 1.0으로 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 문서화합니다.

하위 호환되지 않을 수 있는 동작 변경에 대해서는 동작 변경에 관한 절을 주의 깊게 검토하세요.

## 새 기능 및 개선 - ORM

### 새로운 세션 대량 INSERT/UPDATE API

INSERT 및 UPDATE 문을 내보내는 작업 단위의 기능에 직접 연결되는 훅을 제공하는 일련의 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드가 만들어졌습니다. 이 전문가용 시스템을 올바르게 사용하면 ORM 매핑을 사용하여 executemany 그룹으로 묶인 대량 insert 및 update 문을 생성할 수 있으며, Core를 직접 사용하는 것에 필적하는 속도로 문을 처리할 수 있습니다.

더 보기

[대량 작업](../orm/persistence_techniques.md#bulk-operations) - 소개 및 전체 문서

[#3100](https://www.sqlalchemy.org/trac/ticket/3100)

### 새로운 성능 예제 모음

[대량 작업](../orm/persistence_techniques.md#bulk-operations) 기능과 FAQ의 [SQLAlchemy를 사용하는 애플리케이션을 프로파일링하려면 어떻게 하나요?](../faq/performance.md#faq-how-to-profile) 절을 위해 수행한 벤치마크에서 영감을 받아, 다양한 Core 및 ORM 기법의 상대적 성능 프로파일을 보여 주도록 설계된 여러 스크립트가 있는 새 예제 절이 추가되었습니다. 스크립트는 사용 사례별로 구성되어 있으며, 단일 콘솔 인터페이스로 패키징되어 어떤 조합의 데모든 실행할 수 있고, 시간 측정값, Python 프로파일 결과 및/또는 RunSnake 프로파일 화면을 출력합니다.

더 보기

[성능](../orm/examples.md#examples-performance)

### “베이크드” 쿼리

“베이크드” 쿼리 기능은 캐싱을 사용하여 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 간단하게 구성하고 호출할 수 있게 하는 독특한 새 접근 방식으로, 이어지는 호출에서 Python 함수 호출 오버헤드가 크게(75% 이상) 줄어듭니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 한 번만 호출되는 일련의 람다로 지정하면, 쿼리를 미리 컴파일된 단위로 다루는 것이 가능해지기 시작합니다:

```python
from sqlalchemy.ext import baked
from sqlalchemy import bindparam

bakery = baked.bakery()

def search_for_user(session, username, email=None):
    baked_query = bakery(lambda session: session.query(User))
    baked_query += lambda q: q.filter(User.name == bindparam("username"))

    baked_query += lambda q: q.order_by(User.id)

    if email:
        baked_query += lambda q: q.filter(User.email == bindparam("email"))

    result = baked_query(session).params(username=username, email=email).all()

    return result
```

더 보기

[베이크드 쿼리(Baked Query)](../orm/extensions/baked.md#baked-toplevel)

[#3054](https://www.sqlalchemy.org/trac/ticket/3054)

### 선언적 믹스인, `@declared_attr` 및 관련 기능 개선

[`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")과 함께 사용하는 선언적 시스템이 새로운 기능을 지원하도록 전면 개편되었습니다.

이제 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 데코레이트된 함수는 믹스인 기반 열 복사본이 모두 생성된 **뒤에만** 호출됩니다. 즉, 함수가 믹스인으로 설정된 열을 호출할 수 있으며 올바른 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대한 참조를 받습니다:

```python
class HasFooBar(object):
    foobar = Column(Integer)

    @declared_attr
    def foobar_prop(cls):
        return column_property("foobar: " + cls.foobar)

class SomeClass(HasFooBar, Base):
    __tablename__ = "some_table"
    id = Column(Integer, primary_key=True)
```

위에서 `SomeClass.foobar_prop`은 `SomeClass`에 대해 호출되며, `SomeClass.foobar`는 열이 아직 매핑되지 않았더라도 `HasFooBar`에 직접 있는 복사되지 않은 객체가 아니라 `SomeClass`에 매핑될 최종 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 됩니다.

이제 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수는 반환된 값을 클래스별로 **메모이제이션**하므로, 같은 어트리뷰트를 반복해서 호출하면 같은 값이 반환됩니다. 이를 보여 주기 위해 예제를 다음과 같이 바꿀 수 있습니다:

```python
class HasFooBar(object):
    @declared_attr
    def foobar(cls):
        return Column(Integer)

    @declared_attr
    def foobar_prop(cls):
        return column_property("foobar: " + cls.foobar)

class SomeClass(HasFooBar, Base):
    __tablename__ = "some_table"
    id = Column(Integer, primary_key=True)
```

이전에는 `SomeClass`가 `foobar` 열의 특정 복사본 하나로 매핑되지만, `foobar_prop`이 `foobar`를 두 번째로 호출하면 다른 열이 생성되었습니다. 이제 `SomeClass.foobar`의 값은 선언적 설정 시점에 메모이제이션되므로, 매퍼가 어트리뷰트를 매핑하기 전에도 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")이 몇 번 호출되든 중간 열 값이 일관되게 유지됩니다.

위의 두 동작은 다른 어트리뷰트에서 파생되는 많은 종류의 매퍼 프로퍼티를 선언적으로 정의하는 데 상당한 도움이 될 것입니다. 이 경우 클래스가 실제로 매핑되기 전에, 로컬에 있는 다른 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수에서 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수를 호출합니다.

서브클래스마다 별개의 열을 설정하는 선언적 믹스인을 만들고자 하는 매우 드문 예외적인 경우를 위해 새 수정자 [`declared_attr.cascading`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading")이 추가되었습니다. 이 수정자를 사용하면 데코레이트된 함수가 매핑된 상속 계층 구조의 각 클래스에 대해 개별적으로 호출됩니다. `__table_args__`와 `__mapper_args__` 같은 특수 어트리뷰트에서는 이미 이렇게 동작하지만, 열과 다른 프로퍼티의 경우 기본 동작은 어트리뷰트가 기본 클래스에만 붙고 서브클래스에서는 상속될 뿐이라고 가정합니다. [`declared_attr.cascading`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading")을 사용하면 개별 동작을 적용할 수 있습니다:

```python
class HasIdMixin(object):
    @declared_attr.cascading
    def id(cls):
        if has_inherited_table(cls):
            return Column(ForeignKey("myclass.id"), primary_key=True)
        else:
            return Column(Integer, primary_key=True)

class MyClass(HasIdMixin, Base):
    __tablename__ = "myclass"
    # ...

class MySubClass(MyClass):
    """ """

    # ...
```

더 보기

[_orm.declared_attr()로 테이블별 상속 열 생성하기](../orm/declarative_mixins.md#mixin-inheritance-columns)

마지막으로 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase") 클래스를 다시 작업하여, 관계나 다른 매퍼 프로퍼티를 추상 기본 클래스에 인라인으로 설정할 수 있게 했습니다:

```python
from sqlalchemy import Column, Integer, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import (
    declarative_base,
    declared_attr,
    AbstractConcreteBase,
)

Base = declarative_base()

class Something(Base):
    __tablename__ = "something"
    id = Column(Integer, primary_key=True)

class Abstract(AbstractConcreteBase, Base):
    id = Column(Integer, primary_key=True)

    @declared_attr
    def something_id(cls):
        return Column(ForeignKey(Something.id))

    @declared_attr
    def something(cls):
        return relationship(Something)

class Concrete(Abstract):
    __tablename__ = "cca"
    __mapper_args__ = {"polymorphic_identity": "cca", "concrete": True}
```

위의 매핑은 `id` 열과 `something_id` 열이 모두 있는 `cca` 테이블을 설정하며, `Concrete`에도 `something` 관계가 있게 됩니다. 새로운 기능은 `Abstract`에도, 기본 클래스의 다형성 union을 대상으로 하는 독립적으로 구성된 `something` 관계가 있다는 것입니다.

[#3150](https://www.sqlalchemy.org/trac/ticket/3150) [#2670](https://www.sqlalchemy.org/trac/ticket/2670) [#3149](https://www.sqlalchemy.org/trac/ticket/3149) [#2952](https://www.sqlalchemy.org/trac/ticket/2952) [#3050](https://www.sqlalchemy.org/trac/ticket/3050)

### ORM 전체 객체 가져오기 25% 고속화

`loading.py` 모듈과 식별자 맵의 메커니즘에 여러 차례에 걸친 인라인화, 리팩터링, 정리를 적용하여, 이제 행을 그대로 로드할 때 ORM 기반 객체가 약 25% 더 빠르게 채워집니다. 행이 100만 개인 테이블을 가정할 때, 다음과 같은 스크립트는 가장 크게 개선된 로드 유형을 보여 줍니다:

```python
import time
from sqlalchemy import Integer, Column, create_engine, Table
from sqlalchemy.orm import Session
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Foo(Base):
    __table__ = Table(
        "foo",
        Base.metadata,
        Column("id", Integer, primary_key=True),
        Column("a", Integer(), nullable=False),
        Column("b", Integer(), nullable=False),
        Column("c", Integer(), nullable=False),
    )

engine = create_engine("mysql+mysqldb://scott:tiger@localhost/test", echo=True)

sess = Session(engine)

now = time.time()

# avoid using all() so that we don't have the overhead of building
# a large list of full objects in memory
for obj in sess.query(Foo).yield_per(100).limit(1000000):
    pass

print("Total time: %d" % (time.time() - now))
```

로컬 MacBookPro 벤치마크 결과는 0.9의 19초에서 1.0의 14초로 줄었습니다. 엄청난 수의 행을 배치로 처리할 때 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 호출은 언제나 좋은 생각입니다. Python 인터프리터가 모든 객체와 그 계측을 위해 한꺼번에 막대한 메모리를 할당해야 하는 것을 막아 주기 때문입니다. [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")가 없으면 MacBookPro에서 위 스크립트는 0.9에서 31초, 1.0에서 26초가 걸리며, 추가 시간은 매우 큰 메모리 버퍼를 설정하는 데 쓰입니다.

### 새로운 KeyedTuple 구현이 극적으로 빨라짐

다음과 같은 쿼리를 개선하고자 `KeyedTuple` 구현을 살펴보았습니다:

```python
rows = sess.query(Foo.a, Foo.b, Foo.c).all()
```

Python의 `collections.namedtuple()`이 아니라 `KeyedTuple` 클래스를 사용하는 이유는, 전자의 타입 생성 루틴이 매우 복잡하여 벤치마크에서 `KeyedTuple`보다 훨씬 느리기 때문입니다. 그러나 수십만 개의 행을 가져올 때는 `collections.namedtuple()`이 빠르게 `KeyedTuple`을 앞지르며, 인스턴스 호출이 늘어날수록 후자는 극적으로 느려집니다. 어떻게 해야 할까요? 두 접근 방식을 절충하는 새 타입입니다. “size”(반환된 행의 수)와 “num”(서로 다른 쿼리의 수)에 대해 세 타입을 모두 벤치마크하면, 새로운 “경량 키 튜플”은 시나리오에 따라 둘 모두를 능가하거나 더 빠른 객체보다 아주 조금 뒤처집니다. 상당한 수의 새 타입을 생성하면서 상당한 수의 행도 가져오는 “최적 구간”에서는 경량 객체가 namedtuple과 KeyedTuple 모두를 완전히 압도합니다:

```text
-----------------
size=10 num=10000                 # few rows, lots of queries
namedtuple: 3.60302400589         # namedtuple falls over
keyedtuple: 0.255059957504        # KeyedTuple very fast
lw keyed tuple: 0.582715034485    # lw keyed trails right on KeyedTuple
-----------------
size=100 num=1000                 # <--- sweet spot
namedtuple: 0.365247011185
keyedtuple: 0.24896979332
lw keyed tuple: 0.0889317989349   # lw keyed blows both away!
-----------------
size=10000 num=100
namedtuple: 0.572599887848
keyedtuple: 2.54251694679
lw keyed tuple: 0.613876104355
-----------------
size=1000000 num=10               # few queries, lots of rows
namedtuple: 5.79669594765         # namedtuple very fast
keyedtuple: 28.856498003          # KeyedTuple falls over
lw keyed tuple: 6.74346804619     # lw keyed trails right on namedtuple
```

[#3176](https://www.sqlalchemy.org/trac/ticket/3176)

### 구조적 메모리 사용량의 상당한 개선

많은 내부 객체에 `__slots__`를 훨씬 더 광범위하게 사용하여 구조적 메모리 사용량을 개선했습니다. 이 최적화는 특히 테이블과 열이 많은 대규모 애플리케이션의 기본 메모리 크기를 대상으로 하며, 이벤트 수신 내부 구조, 비교기 객체, ORM 어트리뷰트 및 로더 전략 시스템의 일부를 포함하여 대량으로 생성되는 다양한 객체의 메모리 크기를 줄입니다.

heapy를 사용하여 Nova의 시작 크기를 측정한 벤치마크는 “nova.db.sqlalchemy.models”의 기본적인 임포트에서 SQLAlchemy의 객체, 연관된 딕셔너리, 약한 참조가 차지하는 메모리가 약 3.7메가바이트, 즉 46% 줄어든 차이를 보여 줍니다:

```text
# reported by heapy, summation of SQLAlchemy objects +
# associated dicts + weakref-related objects with core of Nova imported:

    Before: total count 26477 total bytes 7975712
    After: total count 18181 total bytes 4236456

# reported for the Python module space overall with the
# core of Nova imported:

    Before: Partition of a set of 355558 objects. Total size = 61661760 bytes.
    After: Partition of a set of 346034 objects. Total size = 57808016 bytes.
```

### 이제 플러시에서 UPDATE 문이 executemany()로 배치 처리됩니다

이제 INSERT 문을 배치로 묶을 수 있는 것과 비슷하게, ORM 플러시 안에서 UPDATE 문을 더 성능이 좋은 executemany() 호출로 배치 처리할 수 있습니다. 이는 플러시 안에서 다음 기준에 따라 실행됩니다:

- 연속된 둘 이상의 UPDATE 문이 수정할 동일한 열 집합을 포함합니다.
- 문의 SET 절에 SQL 표현식이 포함되어 있지 않습니다.
- 매핑이 `mapper.version_id_col`을 사용하지 않거나, 백엔드 방언이 executemany() 작업에 대해 “정상적인” 행 수를 지원합니다. 이제 대부분의 DBAPI가 이를 올바르게 지원합니다.

### Session.get_bind()가 더 다양한 상속 시나리오를 처리합니다

[`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드는 쿼리나 작업 단위 플러시 과정에서 특정 클래스에 해당하는 데이터베이스 엔진을 찾으려고 할 때마다 호출됩니다. 이 메서드는 다음을 포함한 다양한 상속 관련 시나리오를 처리하도록 개선되었습니다:

- 믹스인 또는 추상 클래스에 바인딩하기:

  ```python
  class MyClass(SomeMixin, Base):
      __tablename__ = "my_table"
      # ...

  session = Session(binds={SomeMixin: some_engine})
  ```
- 테이블을 기준으로 상속된 구체 서브클래스에 개별적으로 바인딩하기:

  ```python
  class BaseClass(Base):
      __tablename__ = "base"

      # ...

  class ConcreteSubClass(BaseClass):
      __tablename__ = "concrete"

      # ...

      __mapper_args__ = {"concrete": True}

  session = Session(binds={base_table: some_engine, concrete_table: some_other_engine})
  ```

[#3035](https://www.sqlalchemy.org/trac/ticket/3035)

### Session.get_bind()가 관련된 모든 Query 사례에서 Mapper를 받습니다

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 기본(primary) [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 바로 사용할 수 있는데도 [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 이를 받지 못하던 일련의 문제를 고쳤습니다(기본 매퍼는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체와 연결된 단일 매퍼, 또는 첫 번째 매퍼입니다).

[`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")에 전달되는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체는 보통 [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 매개변수를 사용하여 매퍼를 일련의 엔진과 연결하는 세션에서 사용됩니다(다만 이 사용 사례에서는 매핑된 테이블 객체를 통해 바인드를 찾으므로 어차피 대부분의 경우 “동작”했습니다). 더 구체적으로는 수평 샤딩이나 쿼리를 서로 다른 백엔드로 라우팅하는 이른바 “라우팅” 세션처럼, 매퍼를 기준으로 엔진을 선택하는 패턴을 제공하는 사용자 정의 [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 구현하는 세션에서 사용됩니다.

이러한 시나리오는 다음과 같습니다:

- [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count"):

  ```python
  session.query(User).count()
  ```
- [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete"). UPDATE/DELETE 문과 “fetch” 전략이 사용하는 SELECT 모두에 해당합니다:

  ```python
  session.query(User).filter(User.id == 15).update(
      {"name": "foob"}, synchronize_session="fetch"
  )

  session.query(User).filter(User.id == 15).delete(synchronize_session="fetch")
  ```
- 개별 열에 대한 쿼리:

  ```python
  session.query(User.id, User.name).all()
  ```
- [`column_property`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 같은 간접 매핑에 대한 SQL 함수 및 기타 표현식:

  ```python
  class User(Base):
      ...

      score = column_property(func.coalesce(self.tables.users.c.name, None))

  session.query(func.max(User.score)).scalar()
  ```

[#3227](https://www.sqlalchemy.org/trac/ticket/3227) [#3242](https://www.sqlalchemy.org/trac/ticket/3242) [#1326](https://www.sqlalchemy.org/trac/ticket/1326)

### .info 딕셔너리 개선

이제 [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 컬렉션에서 가져올 수 있는 모든 종류의 객체에서 `InspectionAttr.info` 컬렉션을 사용할 수 있습니다. 여기에는 [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")와 [`association_proxy()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy")가 포함됩니다. 그러나 이 객체들은 클래스에 바인딩된 디스크립터이므로, 이 어트리뷰트를 얻으려면 연결된 클래스와 **별도로** 접근해야 합니다. 아래에서는 [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 네임스페이스를 사용하여 이를 보여 줍니다:

```python
class SomeObject(Base):
    # ...

    @hybrid_property
    def some_prop(self):
        return self.value + 5

inspect(SomeObject).all_orm_descriptors.some_prop.info["foo"] = "bar"
```

모든 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체(예: [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 등)와 [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 같은 나머지 ORM 구성 요소에서도 생성자 인수로 사용할 수 있습니다.

[#2971](https://www.sqlalchemy.org/trac/ticket/2971)

[#2963](https://www.sqlalchemy.org/trac/ticket/2963)

### ColumnProperty 구성 요소가 별칭, order_by와 훨씬 더 잘 동작합니다

[`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 관한 다양한 문제가 수정되었습니다. 특히 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소와 0.9에서 도입된 “레이블로 order by” 로직([Label 구성 요소가 이제 ORDER BY에서 이름만으로 렌더링될 수 있음](migration_09.md#migration-1068) 참조)에 관한 것입니다.

다음과 같은 매핑이 있을 때:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

A.b = column_property(select([func.max(B.id)]).where(B.a_id == A.id).correlate(A))
```

“A.b”를 두 번 포함하는 간단한 시나리오가 올바르게 렌더링되지 않았습니다:

```python
print(sess.query(A, a1).order_by(a1.b))
```

다음과 같이 잘못된 열로 정렬되었습니다:

```sql
SELECT a.id AS a_id, (SELECT max(b.id) AS max_1 FROM b
WHERE b.a_id = a.id) AS anon_1, a_1.id AS a_1_id,
(SELECT max(b.id) AS max_2
FROM b WHERE b.a_id = a_1.id) AS anon_2
FROM a, a AS a_1 ORDER BY anon_1
```

새 출력은 다음과 같습니다:

```sql
SELECT a.id AS a_id, (SELECT max(b.id) AS max_1
FROM b WHERE b.a_id = a.id) AS anon_1, a_1.id AS a_1_id,
(SELECT max(b.id) AS max_2
FROM b WHERE b.a_id = a_1.id) AS anon_2
FROM a, a AS a_1 ORDER BY anon_2
```

“order by” 로직이 레이블로 정렬하지 못하는 시나리오도 많았습니다. 예를 들어 매핑이 “다형성”인 경우입니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    type = Column(String)

    __mapper_args__ = {"polymorphic_on": type, "with_polymorphic": "*"}
```

다형성 로딩으로 인해 레이블이 익명화되므로 order_by가 레이블을 사용하지 못했습니다:

```sql
SELECT a.id AS a_id, a.type AS a_type, (SELECT max(b.id) AS max_1
FROM b WHERE b.a_id = a.id) AS anon_1
FROM a ORDER BY (SELECT max(b.id) AS max_2
FROM b WHERE b.a_id = a.id)
```

이제 레이블로 order by가 익명화된 레이블을 추적하므로 다음과 같이 동작합니다:

```sql
SELECT a.id AS a_id, a.type AS a_type, (SELECT max(b.id) AS max_1
FROM b WHERE b.a_id = a.id) AS anon_1
FROM a ORDER BY anon_1
```

이 수정에는 `aliased()` 구성 요소의 상태를 손상시켜 레이블 지정 로직이 다시 실패하게 할 수 있던 다양한 하이젠버그(heisenbug)도 포함되며, 이들도 수정되었습니다.

[#3148](https://www.sqlalchemy.org/trac/ticket/3148) [#3188](https://www.sqlalchemy.org/trac/ticket/3188)

## 새 기능 및 개선 - Core

### Select/Query의 LIMIT / OFFSET을 임의의 SQL 표현식으로 지정할 수 있습니다

이제 [`Select.limit()`](../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit")와 [`Select.offset()`](../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset") 메서드는 정수 값 외에도 모든 SQL 표현식을 인수로 받습니다. ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체도 모든 표현식을 기반 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에 그대로 전달합니다. 보통 이는 나중에 값으로 대체할 수 있는 바인드 매개변수를 전달할 수 있게 하는 데 사용됩니다:

```python
sel = select([table]).limit(bindparam("mylimit")).offset(bindparam("myoffset"))
```

정수가 아닌 LIMIT 또는 OFFSET 표현식을 지원하지 않는 방언은 계속 이 동작을 지원하지 않을 수 있습니다. 서드파티 방언도 새 동작을 활용하려면 수정이 필요할 수 있습니다. 현재 `._limit` 또는 `._offset` 어트리뷰트를 사용하는 방언은 limit/offset이 단순한 정수 값으로 지정된 경우 계속 동작합니다. 그러나 SQL 표현식이 지정되면 이 두 어트리뷰트는 접근 시 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시킵니다. 새 기능을 지원하려는 서드파티 방언은 이제 정수 값 대신 전체 SQL 표현식을 받기 위해 `._limit_clause`와 `._offset_clause` 어트리뷰트를 사용해야 합니다.

### `ForeignKeyConstraint`의 `use_alter` 플래그가 (보통) 더 이상 필요하지 않습니다

이제 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드는 [`ForeignKeyConstraint.use_alter`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")를 지정할 필요 없이, 테이블 간의 상호 종속 순환에 관련된 외래 키 제약 조건에 대해 ALTER 문을 자동으로 렌더링하는 시스템을 사용합니다. 또한 외래 키 제약 조건을 ALTER로 생성하기 위해 더 이상 이름이 있을 필요가 없으며, DROP 작업에만 이름이 필요합니다. DROP의 경우 이 기능은 명시적 이름이 있는 제약 조건만 실제로 ALTER 문에 포함되도록 합니다. DROP에서 해결할 수 없는 순환이 있는 경우, 이제 DROP을 진행할 수 없으면 간결하고 명확한 오류 메시지를 내보냅니다.

[`ForeignKeyConstraint.use_alter`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")와 [`ForeignKey.use_alter`](../core/constraints.md#sqlalchemy.schema.ForeignKey.params.use_alter "sqlalchemy.schema.ForeignKey") 플래그는 그대로 있으며, CREATE/DROP 시나리오에서 ALTER가 필요한 제약 조건을 설정하는 같은 효과를 계속 냅니다.

버전 1.0.1부터, ALTER를 지원하지 않는 SQLite의 경우 DROP 중에 주어진 테이블에 해결할 수 없는 순환이 있으면 특별한 로직이 적용됩니다. 이 경우 경고가 발생하고 테이블은 순서 **없이** 삭제되며, 제약 조건이 활성화되어 있지 않은 한 SQLite에서는 보통 괜찮습니다. 경고를 해결하고 SQLite 데이터베이스, 특히 제약 조건이 활성화된 데이터베이스에서 적어도 부분적인 순서로 진행하려면, 정렬에서 명시적으로 제외해야 하는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체에 “use_alter” 플래그를 다시 적용하세요.

더 보기

[ALTER를 통한 외래 키 제약 조건 생성/삭제](../core/constraints.md#use-alter) - 새 동작에 대한 전체 설명입니다.

[#3282](https://www.sqlalchemy.org/trac/ticket/3282)

### 이제 ResultProxy의 “자동 닫기”는 “소프트” 닫기입니다

여러 릴리스 동안 `ResultProxy` 객체는 모든 결과 행을 가져온 시점에 항상 자동으로 닫혔습니다. 이는 `ResultProxy.close()`를 명시적으로 호출하지 않고도 객체를 사용할 수 있게 하기 위한 것이었습니다. 모든 DBAPI 리소스가 해제되었으므로 객체를 안전하게 버릴 수 있었습니다. 그러나 객체는 엄격한 “닫힘” 동작을 유지했으므로, 이후 `ResultProxy.fetchone()`, `ResultProxy.fetchmany()` 또는 `ResultProxy.fetchall()`을 호출하면 [`ResourceClosedError`](../core/exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")가 발생했습니다:

```python
>>> result = connection.execute(stmt)
>>> result.fetchone()
(1, 'x')
>>> result.fetchone()
None  # indicates no more rows
>>> result.fetchone()
exception: ResourceClosedError
```

이 동작은 결과가 소진된 뒤에도 fetch 메서드를 반복해서 호출할 수 있다는 pep-249의 내용과 일관되지 않습니다. 또한 cx_oracle 방언이 특정 데이터 타입에 사용하는 `BufferedColumnResultProxy` 같은 일부 결과 프록시 구현의 동작도 방해합니다.

이를 해결하기 위해 `ResultProxy`의 “닫힘” 상태를 두 가지로 나누었습니다. “소프트 닫기”는 DBAPI 커서를 해제하고 “결과와 함께 닫기” 객체의 경우 연결도 해제한다는 점에서 “닫기”가 하는 일의 대부분을 수행합니다. “닫힘” 상태는 “소프트 닫기”에 포함된 모든 것에 더해 fetch 메서드를 “닫힌” 것으로 만듭니다. 이제 `ResultProxy.close()` 메서드는 암시적으로 호출되지 않으며, 비공개인 `ResultProxy._soft_close()` 메서드만 암시적으로 호출됩니다:

```python
>>> result = connection.execute(stmt)
>>> result.fetchone()
(1, 'x')
>>> result.fetchone()
None  # indicates no more rows
>>> result.fetchone()
None  # still None
>>> result.fetchall()
[]
>>> result.close()
>>> result.fetchone()
exception: ResourceClosedError  # *now* it raises
```

[#3330](https://www.sqlalchemy.org/trac/ticket/3330)
[#3329](https://www.sqlalchemy.org/trac/ticket/3329)

### 이제 CHECK 제약 조건이 명명 규칙에서 `%(column_0_name)s` 토큰을 지원합니다

`%(column_0_name)s`는 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")의 표현식에서 찾은 첫 번째 열에서 파생됩니다:

```python
metadata = MetaData(naming_convention={"ck": "ck_%(table_name)s_%(column_0_name)s"})

foo = Table("foo", metadata, Column("value", Integer))

CheckConstraint(foo.c.value > 5)
```

다음과 같이 렌더링됩니다:

```sql
CREATE TABLE foo (
    value INTEGER,
    CONSTRAINT ck_foo_value CHECK (value > 5)
)
```

명명 규칙과 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 또는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")이 생성한 제약 조건의 조합도 이제 모든 CHECK 제약 조건 규칙을 사용합니다.

더 보기

[CHECK 제약 조건 이름 지정하기](../core/constraints.md#naming-check-constraints)

[Boolean, Enum 및 다른 스키마 타입의 이름 구성하기](../core/constraints.md#naming-schematypes)

[#3299](https://www.sqlalchemy.org/trac/ticket/3299)

### 연결되지 않은 Column을 참조하는 제약 조건이, 참조된 열이 연결될 때 Table에 자동으로 연결될 수 있습니다

적어도 버전 0.8부터 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")는 테이블에 연결된 열을 전달받으면 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 스스로 “자동 연결”될 수 있었습니다:

```python
from sqlalchemy import Table, Column, MetaData, Integer, UniqueConstraint

m = MetaData()

t = Table("t", m, Column("a", Integer), Column("b", Integer))

uq = UniqueConstraint(t.c.a, t.c.b)  # will auto-attach to Table

assert uq in t.constraints
```

선언적 방식에서 자주 나타나는 일부 경우를 돕기 위해, 이제 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 아직 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연결되지 않은 경우에도 이 자동 연결 로직이 동작할 수 있습니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 연결될 때 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")도 추가되도록 추가 이벤트가 설정됩니다:

```python
from sqlalchemy import Table, Column, MetaData, Integer, UniqueConstraint

m = MetaData()

a = Column("a", Integer)
b = Column("b", Integer)

uq = UniqueConstraint(a, b)

t = Table("t", m, a, b)

assert uq in t.constraints  # constraint auto-attached
```

위 기능은 버전 1.0.0b3에서 뒤늦게 추가되었습니다. [#3411](https://www.sqlalchemy.org/trac/ticket/3411)에 대한 버전 1.0.4의 수정은 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 문자열 열 이름을 섞어 참조하면 이 로직이 실행되지 않도록 합니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 이름이 추가되는 것을 아직 추적하지 않기 때문입니다:

```python
from sqlalchemy import Table, Column, MetaData, Integer, UniqueConstraint

m = MetaData()

a = Column("a", Integer)
b = Column("b", Integer)

uq = UniqueConstraint(a, "b")

t = Table("t", m, a, b)

# constraint *not* auto-attached, as we do not have tracking
# to locate when a name 'b' becomes available on the table
assert uq not in t.constraints
```

위에서 테이블 “t”에 대한 열 “a”의 연결 이벤트는 열 “b”가 연결되기 전에 발생하며([`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에서 “a”가 “b”보다 먼저 명시되므로), 이때 제약 조건이 연결을 시도하면 “b”를 찾지 못합니다. 일관성을 위해, 제약 조건이 문자열 이름을 하나라도 참조하면 열 연결 시 자동 연결하는 로직을 건너뜁니다.

[`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")가 생성되는 시점에 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 모든 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 이미 있는 경우의 원래 자동 연결 로직은 물론 그대로 유지됩니다:

```python
from sqlalchemy import Table, Column, MetaData, Integer, UniqueConstraint

m = MetaData()

a = Column("a", Integer)
b = Column("b", Integer)

t = Table("t", m, a, b)

uq = UniqueConstraint(a, "b")

# constraint auto-attached normally as in older versions
assert uq in t.constraints
```

[#3341](https://www.sqlalchemy.org/trac/ticket/3341)
[#3411](https://www.sqlalchemy.org/trac/ticket/3411)

### 이제 INSERT FROM SELECT가 Python 및 SQL 표현식 기본값을 포함합니다

이제 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")는 달리 지정하지 않으면 Python 및 SQL 표현식 기본값을 포함합니다. 서버 측이 아닌 열 기본값이 INSERT FROM SELECT에 포함되지 않던 제한이 해제되었으며, 이 표현식들은 SELECT 문에 상수로 렌더링됩니다:

```python
from sqlalchemy import Table, Column, MetaData, Integer, select, func

m = MetaData()

t = Table(
    "t", m, Column("x", Integer), Column("y", Integer, default=func.somefunction())
)

stmt = select([t.c.x])
print(t.insert().from_select(["x"], stmt))
```

다음과 같이 렌더링됩니다:

```sql
INSERT INTO t (x, y) SELECT t.x, somefunction() AS somefunction_1
FROM t
```

이 기능은 [`Insert.from_select.include_defaults`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select.params.include_defaults "sqlalchemy.sql.expression.Insert.from_select")를 사용하여 비활성화할 수 있습니다.

### 이제 열 서버 기본값이 리터럴 값을 렌더링합니다

[`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")로 설정한 [`DefaultClause`](../core/defaults.md#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause")가 컴파일할 SQL 표현식으로 존재하면 “literal binds” 컴파일러 플래그가 켜집니다. 이로써 다음과 같이 SQL에 포함된 리터럴이 올바르게 렌더링됩니다:

```python
from sqlalchemy import Table, Column, MetaData, Text
from sqlalchemy.schema import CreateTable
from sqlalchemy.dialects.postgresql import ARRAY, array
from sqlalchemy.dialects import postgresql

metadata = MetaData()

tbl = Table(
    "derp",
    metadata,
    Column("arr", ARRAY(Text), server_default=array(["foo", "bar", "baz"])),
)

print(CreateTable(tbl).compile(dialect=postgresql.dialect()))
```

이제 다음과 같이 렌더링됩니다:

```sql
CREATE TABLE derp (
    arr TEXT[] DEFAULT ARRAY['foo', 'bar', 'baz']
)
```

이전에는 리터럴 값 `"foo", "bar", "baz"`가 바인드 매개변수로 렌더링되었으며, 이는 DDL에서 쓸모가 없습니다.

[#3087](https://www.sqlalchemy.org/trac/ticket/3087)

### 이제 UniqueConstraint가 Table 리플렉션 과정의 일부입니다

이제 `autoload=True`를 사용하여 채워진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소와 더불어 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소도 포함합니다. 이 로직에는 PostgreSQL과 MySQL에 대한 몇 가지 주의 사항이 있습니다:

#### PostgreSQL

PostgreSQL은 UNIQUE 제약 조건이 생성되면 그 제약 조건에 해당하는 UNIQUE INDEX도 암시적으로 생성합니다. [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")와 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드는 계속해서 **둘 다** 이 항목들을 별개로 반환하며, 이제 [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")에는 해당 제약 조건이 감지되면 이를 나타내는 `duplicates_constraint` 토큰이 인덱스 항목에 있습니다. 그러나 `Table(..., autoload=True)`를 사용하여 전체 테이블 리플렉션을 수행할 때는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소가 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")에 연결된 것으로 감지되어 [`Table.indexes`](../core/metadata.md#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes") 컬렉션에 **나타나지 않으며**, [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")만 [`Table.constraints`](../core/metadata.md#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints") 컬렉션에 있습니다. 이 중복 제거 로직은 `pg_index`를 쿼리할 때 `pg_constraint` 테이블에 조인하여 두 구성 요소가 연결되어 있는지 확인하는 방식으로 동작합니다.

#### MySQL

MySQL에는 UNIQUE INDEX와 UNIQUE 제약 조건에 대한 별도의 개념이 없습니다. 테이블과 인덱스를 생성할 때 두 구문을 모두 지원하지만, 저장 방식은 전혀 다르지 않습니다. [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")와 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드는 MySQL의 UNIQUE 인덱스에 대해 계속해서 **둘 다** 항목을 반환하며, [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")에는 이것이 그 인덱스에 해당하는 중복 항목임을 나타내는 새 토큰 `duplicates_index`가 제약 조건 항목에 있습니다. 그러나 `Table(..., autoload=True)`를 사용하여 전체 테이블 리플렉션을 수행할 때 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소는 어떤 상황에서도 완전히 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소의 일부가 **아닙니다**. 이 구성 요소는 항상 [`Table.indexes`](../core/metadata.md#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes") 컬렉션에 있는, `unique=True` 설정을 가진 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")로 표현됩니다.

더 보기

[PostgreSQL 인덱스 리플렉션](../dialects/postgresql.md#postgresql-index-reflection)

[MySQL / MariaDB 고유 제약 조건과 리플렉션](../dialects/mysql.md#mysql-unique-constraints)

[#3184](https://www.sqlalchemy.org/trac/ticket/3184)

### 매개변수화된 경고를 안전하게 내보내는 새로운 시스템

오랫동안, 특정 함수가 무한한 수의 고유한 경고를 내보낼 수 있으므로 경고 메시지가 데이터 요소를 참조할 수 없다는 제한이 있었습니다. 이것이 발생하는 핵심 지점은 `Unicode type received non-unicode bind param value` 경고입니다. 이 메시지에 데이터 값을 넣으면 해당 모듈의 Python `__warningregistry__`, 또는 일부 경우 Python 전역 `warnings.onceregistry`가 무한정 커지게 됩니다. 대부분의 경고 시나리오에서 이 두 컬렉션 중 하나가 모든 고유한 경고 메시지로 채워지기 때문입니다.

여기의 변경은 문자열이 해싱되는 방식을 의도적으로 바꾸는 특수한 `string` 타입을 사용하여, 많은 수의 매개변수화된 메시지가 적은 수의 가능한 해시 값으로만 해싱되도록 제어하는 것입니다. 따라서 `Unicode type received non-unicode bind param value` 같은 경고가 특정 횟수만 발생하도록 조정할 수 있으며, 그 이후에는 Python 경고 레지스트리가 이를 중복으로 기록하기 시작합니다.

이를 보여 주기 위해, 다음 테스트 스크립트는 총 1000개의 매개변수 집합 중 10개에 대해 10개의 경고만 발생하는 것을 보여 줍니다:

```python
from sqlalchemy import create_engine, Unicode, select, cast
import random
import warnings

e = create_engine("sqlite://")

# Use the "once" filter (which is also the default for Python
# warnings).  Exactly ten of these warnings will
# be emitted; beyond that, the Python warnings registry will accumulate
# new values as dupes of one of the ten existing.
warnings.filterwarnings("once")

for i in range(1000):
    e.execute(
        select([cast(("foo_%d" % random.randint(0, 1000000)).encode("ascii"), Unicode)])
    )
```

여기서 경고의 형식은 다음과 같습니다:

```text
/path/lib/sqlalchemy/sql/sqltypes.py:186: SAWarning: Unicode type received
  non-unicode bind param value 'foo_4852'. (this warning may be
  suppressed after 10 occurrences)
```

[#3178](https://www.sqlalchemy.org/trac/ticket/3178)

## 주요 동작 변경 - ORM

### 이제 query.update()가 문자열 이름을 매핑된 어트리뷰트 이름으로 해석합니다

[`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")의 문서에는 주어진 `values` 딕셔너리가 “어트리뷰트 이름을 키로 하는 딕셔너리”라고 되어 있어, 매핑된 어트리뷰트 이름임을 암시합니다. 아쉽게도 이 함수는 문자열보다는 어트리뷰트와 SQL 표현식을 받는 것을 염두에 두고 설계되었습니다. 문자열이 전달되면, 이 이름들이 매핑된 클래스에서 어떻게 표현되는지에 대한 해석 없이 Core update 문으로 그대로 전달되었습니다. 즉, 이름은 그 이름의 어트리뷰트가 클래스에 어떻게 매핑되었는지가 아니라 테이블 열의 이름과 정확히 일치해야 했습니다.

이제 문자열 이름은 제대로 어트리뷰트 이름으로 해석됩니다:

```python
class User(Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True)
    name = Column("user_name", String(50))
```

위에서 `user_name` 열은 `name`으로 매핑됩니다. 이전에는 문자열을 전달하여 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")를 호출하려면 다음과 같이 해야 했습니다:

```python
session.query(User).update({"user_name": "moonbeam"})
```

이제 주어진 문자열은 엔티티에 대해 해석됩니다:

```python
session.query(User).update({"name": "moonbeam"})
```

모호함을 피하려면 보통 어트리뷰트를 직접 사용하는 것이 좋습니다:

```python
session.query(User).update({User.name: "moonbeam"})
```

이 변경은 동의어와 하이브리드 어트리뷰트도 문자열 이름으로 참조할 수 있음을 뜻합니다:

```python
class User(Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True)
    name = Column("user_name", String(50))

    @hybrid_property
    def fullname(self):
        return self.name

session.query(User).update({"fullname": "moonbeam"})
```

[#3228](https://www.sqlalchemy.org/trac/ticket/3228)

### None 값을 가진 객체를 관계와 비교할 때 발생하는 경고

이 변경은 1.0.1에서 새로 도입되었습니다. 일부 사용자는 본질적으로 다음과 같은 형태의 쿼리를 수행합니다:

```python
session.query(Address).filter(Address.user == User(id=None))
```

이 패턴은 현재 SQLAlchemy에서 지원되지 않습니다. 모든 버전에서 다음과 비슷한 SQL을 내보냅니다:

```sql
SELECT address.id AS address_id, address.user_id AS address_user_id,
address.email_address AS address_email_address
FROM address WHERE ? = address.user_id
(None,)
```

위에서 `WHERE ? = address.user_id` 비교가 있고, 바인드 값 `?`가 `None`, 즉 SQL의 `NULL`을 받는다는 점에 유의하세요. **이는 SQL에서 항상 False를 반환합니다**. 여기의 비교는 이론적으로 다음과 같은 SQL을 생성해야 합니다:

```sql
SELECT address.id AS address_id, address.user_id AS address_user_id,
address.email_address AS address_email_address
FROM address WHERE address.user_id IS NULL
```

하지만 지금은 **그렇지 않습니다**. “NULL = NULL”이 모든 경우에 False가 된다는 사실에 의존하는 애플리케이션은, 언젠가 SQLAlchemy가 “IS NULL”을 생성하도록 이 문제를 수정하여 쿼리가 다른 결과를 낼 위험이 있습니다. 따라서 이런 종류의 작업에서는 다음 경고가 표시됩니다:

```text
SAWarning: Got None for value of column user.id; this is unsupported
for a relationship comparison and will not currently produce an
IS comparison (but may in a future release)
```

이 패턴은 모든 베타를 포함한 릴리스 1.0.0에서 대부분의 경우 제대로 동작하지 않았으며, `SYMBOL('NEVER_SET')` 같은 값이 생성되었다는 점에 유의하세요. 이 문제는 수정되었지만, 이 패턴을 확인한 결과로, 향후 릴리스에서 이 잘못된 동작(이제 [#3373](https://www.sqlalchemy.org/trac/ticket/3373)에 기록됨)을 더 안전하게 고칠 수 있도록 이제 경고가 있습니다.

[#3371](https://www.sqlalchemy.org/trac/ticket/3371)

### “부정된 contains 또는 equals” 관계 비교가 데이터베이스 값이 아니라 어트리뷰트의 현재 값을 사용합니다

이 변경은 1.0.1에서 새로 도입되었습니다. 1.0.0에 포함되었으면 좋았겠지만, [#3371](https://www.sqlalchemy.org/trac/ticket/3371)의 결과로 비로소 드러났습니다.

다음과 같은 매핑이 있습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    a = relationship("A")
```

기본 키가 7이지만 플러시하지 않고 10으로 변경한 `A`가 있습니다:

```python
s = Session(autoflush=False)
a1 = A(id=7)
s.add(a1)
s.commit()

a1.id = 10
```

이 객체를 대상으로 하는 다대일 관계에 대한 쿼리는 바인드 매개변수에 값 10을 사용합니다:

```python
s.query(B).filter(B.a == a1)
```

다음을 생성합니다.

```sql
SELECT b.id AS b_id, b.a_id AS b_a_id
FROM b
WHERE ? = b.a_id
(10,)
```

그러나 이 변경 이전에는 이 조건의 부정이 10을 사용하지 **않고**, 객체를 먼저 플러시하지 않는 한 7을 사용했습니다:

```python
s.query(B).filter(B.a != a1)
```

다음이 생성됩니다(0.9 및 1.0.1 이전의 모든 버전에서):

```sql
SELECT b.id AS b_id, b.a_id AS b_a_id
FROM b
WHERE b.a_id != ? OR b.a_id IS NULL
(7,)
```

비영속 객체의 경우 잘못된 쿼리가 생성되었습니다:

```sql
SELECT b.id, b.a_id
FROM b
WHERE b.a_id != :a_id_1 OR b.a_id IS NULL
-- {u'a_id_1': symbol('NEVER_SET')}
```

이 불일치를 고쳤으며, 이제 모든 쿼리에서 현재 어트리뷰트 값, 이 예제에서는 `10`이 사용됩니다.

[#3374](https://www.sqlalchemy.org/trac/ticket/3374)

### 기존 값이 없는 어트리뷰트에 관한 어트리뷰트 이벤트 및 기타 작업의 변경

이 변경에서는 객체에 접근할 때의 기본 반환값 `None`이, 처음 접근할 때 특수한 “set” 작업으로 어트리뷰트의 상태를 암시적으로 설정하는 대신, 이제 접근할 때마다 동적으로 반환됩니다. 이 변경의 눈에 보이는 결과는 get 시 `obj.__dict__`가 암시적으로 수정되지 않는다는 것이며, [`get_history()`](../orm/session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history") 및 관련 함수에도 약간의 동작 변경이 있습니다.

상태가 없는 객체가 있습니다:

```python
>>> obj = Foo()
```

한 번도 설정되지 않은 스칼라 또는 다대일 어트리뷰트에 접근하면 `None`으로 반환되는 것이 SQLAlchemy의 변함없는 동작이었습니다:

```python
>>> obj.someattr
None
```

이 `None` 값은 사실 이제 `obj` 상태의 일부가 되며, 예를 들어 `obj.someattr = None`처럼 어트리뷰트를 명시적으로 설정한 것과 다르지 않습니다. 그러나 여기의 “get 시 설정”은 이력과 이벤트에 관해서는 다르게 동작했습니다. 어떤 어트리뷰트 이벤트도 내보내지 않으며, 또한 이력을 보면 다음과 같습니다:

```python
>>> inspect(obj).attrs.someattr.history
History(added=(), unchanged=[None], deleted=())   # 0.9 and below
```

즉, 어트리뷰트가 항상 `None`이었고 변경된 적이 없는 것과 같습니다. 이는 어트리뷰트를 먼저 설정했을 때와 명백히 다릅니다:

```python
>>> obj = Foo()
>>> obj.someattr = None
>>> inspect(obj).attrs.someattr.history
History(added=[None], unchanged=(), deleted=())  # all versions
```

위의 내용은 이전에 “get”을 통해 값에 접근했다는 사실로 인해 “set” 작업의 동작이 손상될 수 있음을 뜻합니다. 1.0에서는 기본 “getter”가 사용될 때 실제로 아무것도 설정하지 않음으로써 이 불일치가 해결되었습니다.

```python
>>> obj = Foo()
>>> obj.someattr
None
>>> inspect(obj).attrs.someattr.history
History(added=(), unchanged=(), deleted=())  # 1.0
>>> obj.someattr = None
>>> inspect(obj).attrs.someattr.history
History(added=[None], unchanged=(), deleted=())
```

위 동작이 큰 영향을 주지 않은 이유는 관계형 데이터베이스의 INSERT 문이 대부분의 경우 누락된 값을 NULL과 같은 것으로 간주하기 때문입니다. None으로 설정된 특정 어트리뷰트에 대해 SQLAlchemy가 이력 이벤트를 받았는지는 보통 중요하지 않습니다. None/NULL을 보내느냐 마느냐의 차이가 영향을 주지 않기 때문입니다. 그러나 [#3060](https://www.sqlalchemy.org/trac/ticket/3060)(여기에서는 [관계에 바인딩된 어트리뷰트와 FK에 바인딩된 어트리뷰트의 변경 우선순위가 바뀐 것처럼 보일 수 있습니다](#migration-3060)에 설명됨)이 보여 주듯이, 실제로 `None`이 확실히 설정되기를 원하는 드문 예외적인 경우가 있습니다. 또한 여기에서 어트리뷰트 이벤트를 허용하면, 이제 ORM으로 매핑된 어트리뷰트에 대한 “기본값” 함수를 만들 수 있습니다.

이 변경의 일부로, 이전에 암시적 “None”이 생성되던 다른 상황에서도 이제 그 생성이 비활성화됩니다. 여기에는 다대일에 대한 어트리뷰트 set 작업을 받는 경우가 포함됩니다. 이전에는 달리 설정된 적이 없으면 “이전” 값이 “None”이었지만, 이제는 어트리뷰트 리스너에 전달될 수 있는 값인 `NEVER_SET`을 보냅니다. 이 심볼은 [`Mapper.primary_key_from_instance()`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.primary_key_from_instance "sqlalchemy.orm.Mapper.primary_key_from_instance") 같은 매퍼 유틸리티 함수를 호출할 때도 받을 수 있습니다. 기본 키 어트리뷰트에 전혀 설정이 없으면, 이전에는 값이 `None`이었지만 이제는 `NEVER_SET` 심볼이 되며, 객체의 상태는 변경되지 않습니다.

[#3061](https://www.sqlalchemy.org/trac/ticket/3061)

### 관계에 바인딩된 어트리뷰트와 FK에 바인딩된 어트리뷰트의 변경 우선순위가 바뀐 것처럼 보일 수 있습니다

[#3060](https://www.sqlalchemy.org/trac/ticket/3060)의 부작용으로, 관계에 바인딩된 어트리뷰트를 `None`으로 설정하는 것이 이제 그 어트리뷰트에 `None`을 영속화하려는 의도를 나타내는 추적되는 이력 이벤트가 되었습니다. 관계에 바인딩된 어트리뷰트를 설정하면 외래 키 어트리뷰트에 대한 직접 할당보다 우선하는 것은 항상 그래 왔으므로, 여기에서 None을 할당할 때 동작 변경을 볼 수 있습니다. 다음과 같은 매핑이 있습니다:

```python
class A(Base):
    __tablename__ = "table_a"

    id = Column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "table_b"

    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("table_a.id"))
    a = relationship(A)
```

1.0에서는 할당하는 값이 `A` 객체에 대한 참조이든 `None`이든, 모든 경우에 관계에 바인딩된 어트리뷰트가 FK에 바인딩된 어트리뷰트보다 우선합니다. 0.9에서는 동작이 일관되지 않아 값이 할당된 경우에만 적용되며 None은 고려되지 않습니다:

```python
a1 = A(id=1)
a2 = A(id=2)
session.add_all([a1, a2])
session.flush()

b1 = B()
b1.a = a1  # we expect a_id to be '1'; takes precedence in 0.9 and 1.0

b2 = B()
b2.a = None  # we expect a_id to be None; takes precedence only in 1.0

b1.a_id = 2
b2.a_id = 2

session.add_all([b1, b2])
session.commit()

assert b1.a is a1  # passes in both 0.9 and 1.0
assert b2.a is None  # passes in 1.0, in 0.9 it's a2
```

[#3060](https://www.sqlalchemy.org/trac/ticket/3060)

### session.expunge()가 삭제된 객체를 완전히 분리합니다

[`Session.expunge()`](../orm/session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")의 동작에는 삭제된 객체에 관해 일관되지 않은 동작을 일으키는 버그가 있었습니다. [`object_session()`](../orm/session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session") 함수와 [`InstanceState.session`](../orm/internals.md#sqlalchemy.orm.InstanceState.session "sqlalchemy.orm.InstanceState.session") 어트리뷰트는 expunge 이후에도 여전히 객체가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 속한다고 보고했습니다:

```python
u1 = sess.query(User).first()
sess.delete(u1)

sess.flush()

assert u1 not in sess
assert inspect(u1).session is sess  # this is normal before commit

sess.expunge(u1)

assert u1 not in sess
assert inspect(u1).session is None  # would fail
```

삭제 작업 뒤 트랜잭션이 진행 중이고 [`Session.expunge()`](../orm/session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")가 호출되지 않은 동안에는, `u1 not in sess`가 True이면서도 `inspect(u1).session`이 여전히 세션을 참조하는 것이 정상이라는 점에 유의하세요. 완전한 분리는 보통 트랜잭션이 커밋되면 완료됩니다. 이 문제는 [`make_transient()`](../orm/session_api.md#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient")처럼 [`Session.expunge()`](../orm/session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")에 의존하는 함수에도 영향을 주었습니다.

[#3139](https://www.sqlalchemy.org/trac/ticket/3139)

### yield_per와 함께 사용하는 조인/서브쿼리 즉시 로딩이 명시적으로 금지됩니다

[`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드를 더 쉽게 사용할 수 있도록, yield_per가 사용될 때 서브쿼리 즉시 로더나 컬렉션을 사용하는 조인 즉시 로더가 적용되려고 하면 예외가 발생합니다. 이들은 현재 yield-per와 호환되지 않기 때문입니다(다만 서브쿼리 로딩은 이론적으로 가능할 수 있습니다). 이 오류가 발생하면 별표와 함께 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션을 전달할 수 있습니다:

```python
q = sess.query(Object).options(lazyload("*")).yield_per(100)
```

또는 [`Query.enable_eagerloads()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.enable_eagerloads "sqlalchemy.orm.Query.enable_eagerloads")를 사용합니다:

```python
q = sess.query(Object).enable_eagerloads(False).yield_per(100)
```

[`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션에는 추가적인 다대일 조인 로더 옵션을 여전히 사용할 수 있다는 장점이 있습니다:

```python
q = (
    sess.query(Object)
    .options(lazyload("*"), joinedload("some_manytoone"))
    .yield_per(100)
)
```

### 중복된 조인 대상 처리의 변경 및 수정

여기의 변경 사항은, 관계 기반 ON 절을 사용하지 않고 한 엔티티에 두 번 조인하거나 같은 테이블에 대한 여러 단일 테이블 엔티티에 조인할 때, 그리고 같은 대상 관계에 여러 번 조인할 때 일부 시나리오에서 예상치 못한 일관되지 않은 동작이 발생하던 버그를 다룹니다.

다음과 같은 매핑에서 시작합니다:

```python
from sqlalchemy import Integer, Column, String, ForeignKey
from sqlalchemy.orm import Session, relationship
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    bs = relationship("B")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
```

`A.bs`에 두 번 조인하는 쿼리입니다:

```python
print(s.query(A).join(A.bs).join(A.bs))
```

다음과 같이 렌더링됩니다:

```sql
SELECT a.id AS a_id
FROM a JOIN b ON a.id = b.a_id
```

이 쿼리는 다음과 같은 경우를 지원하려고 하기 때문에 중복된 `A.bs`를 제거합니다:

```python
s.query(A).join(A.bs).filter(B.foo == "bar").reset_joinpoint().join(A.bs, B.cs).filter(
    C.bar == "bat"
)
```

즉, `A.bs`가 “경로”의 일부입니다. [#3367](https://www.sqlalchemy.org/trac/ticket/3367)의 일부로, 더 큰 경로의 일부가 아닌 상태에서 같은 끝점에 두 번 도달하면 이제 경고가 발생합니다:

```text
SAWarning: Pathed join target A.bs has already been joined to; skipping
```

더 큰 변경은 관계에 바인딩된 경로를 사용하지 않고 엔티티에 조인할 때와 관련이 있습니다. `B`에 두 번 조인하면:

```python
print(s.query(A).join(B, B.a_id == A.id).join(B, B.a_id == A.id))
```

0.9에서는 다음과 같이 렌더링되었습니다:

```sql
SELECT a.id AS a_id
FROM a JOIN b ON b.a_id = a.id JOIN b AS b_1 ON b_1.a_id = a.id
```

별칭 지정이 암시적이며 ON 절이 서로 다른 경우 예측할 수 없는 결과로 이어질 수 있으므로, 이는 문제가 됩니다.

1.0에서는 자동 별칭 지정이 적용되지 않으며 다음과 같은 결과를 얻습니다:

```sql
SELECT a.id AS a_id
FROM a JOIN b ON b.a_id = a.id JOIN b ON b.a_id = a.id
```

이는 데이터베이스에서 오류를 발생시킵니다. 중복된 관계에서 조인하든 관계 기반이 아닌 중복된 대상에서 조인하든 “중복된 조인 대상”이 똑같이 동작하면 좋겠지만, 지금은 이전에 암시적 별칭 지정이 발생했을 더 심각한 경우의 동작만 변경하고, 관계의 경우에는 경고만 내보냅니다. 궁극적으로는 구분을 위한 별칭 지정 없이 같은 것에 두 번 조인하면 모든 경우에 오류가 발생해야 합니다.

이 변경은 단일 테이블 상속 대상에도 영향을 줍니다. 다음과 같은 매핑을 사용하면:

```python
from sqlalchemy import Integer, Column, String, ForeignKey
from sqlalchemy.orm import Session, relationship
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    type = Column(String)

    __mapper_args__ = {"polymorphic_on": type, "polymorphic_identity": "a"}

class ASub1(A):
    __mapper_args__ = {"polymorphic_identity": "asub1"}

class ASub2(A):
    __mapper_args__ = {"polymorphic_identity": "asub2"}

class B(Base):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)

    a_id = Column(Integer, ForeignKey("a.id"))

    a = relationship("A", primaryjoin="B.a_id == A.id", backref="b")

s = Session()

print(s.query(ASub1).join(B, ASub1.b).join(ASub2, B.a))

print(s.query(ASub1).join(B, ASub1.b).join(ASub2, ASub2.id == B.a_id))
```

맨 아래의 두 쿼리는 동등하며, 둘 다 동일한 SQL을 렌더링해야 합니다:

```sql
SELECT a.id AS a_id, a.type AS a_type
FROM a JOIN b ON b.a_id = a.id JOIN a ON b.a_id = a.id AND a.type IN (:type_1)
WHERE a.type IN (:type_2)
```

위 SQL은 FROM 목록 안에 “a”를 두 번 렌더링하므로 유효하지 않습니다. 그러나 암시적 별칭 지정 버그는 두 번째 쿼리에서만 발생하여 대신 다음과 같이 렌더링했습니다:

```sql
SELECT a.id AS a_id, a.type AS a_type
FROM a JOIN b ON b.a_id = a.id JOIN a AS a_1
ON a_1.id = b.a_id AND a_1.type IN (:type_1)
WHERE a_1.type IN (:type_2)
```

위에서는 “a”에 대한 두 번째 조인에 별칭이 지정됩니다. 편리해 보이지만, 이는 단일 상속 쿼리가 일반적으로 동작하는 방식이 아니며 오해를 불러일으키고 일관되지 않습니다.

결과적으로 이 버그에 의존하던 애플리케이션은 이제 데이터베이스에서 오류가 발생하게 됩니다. 해결책은 예상되는 형태를 사용하는 것입니다. 쿼리에서 단일 상속 엔티티의 여러 서브클래스를 참조할 때는, 모든 서브클래스가 보통 같은 테이블을 참조하므로 테이블을 구분하기 위해 수동으로 별칭을 사용해야 합니다:

```python
asub2_alias = aliased(ASub2)

print(s.query(ASub1).join(B, ASub1.b).join(asub2_alias, B.a.of_type(asub2_alias)))
```

[#3233](https://www.sqlalchemy.org/trac/ticket/3233)
[#3367](https://www.sqlalchemy.org/trac/ticket/3367)

### 지연된 열이 더 이상 암시적으로 undefer되지 않음

명시적인 undefer 없이 지연된 것으로 표시된 매핑된 어트리뷰트는, 이제 해당 열이 어떤 식으로든 결과 집합에 있더라도 “지연된” 상태로 유지됩니다. ORM 로드가 결과 집합을 얻을 때 지연된 각 열을 찾는 데 더 이상 시간을 쓰지 않으므로 성능이 개선됩니다. 그러나 이에 의존해 온 애플리케이션은, 어트리뷰트에 접근할 때 SELECT가 내보내지는 것을 막으려면 이제 명시적인 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 또는 비슷한 옵션을 사용해야 합니다.

### 사용 중단된 ORM 이벤트 훅 제거

다음 ORM 이벤트 훅이 제거되었으며, 일부는 0.5부터 사용 중단된 상태였습니다: `translate_row`, `populate_instance`, `append_result`, `create_instance`. 이 훅들의 사용 사례는 SQLAlchemy의 아주 초기인 0.1 / 0.2 시리즈에서 비롯되었으며 오래전부터 불필요했습니다. 특히 이 이벤트들의 동작 규약은 인스턴스가 어떻게 생성되고 초기화되어야 하는지, ORM이 생성한 행 안에서 열을 어떻게 찾는지 같은 주변 내부 구조와 강하게 연결되어 있어 훅을 거의 사용할 수 없었습니다. 이 훅들을 제거함으로써 ORM 객체 로딩의 메커니즘이 크게 단순해집니다.

### 사용자 정의 행 로더를 사용할 때 새 Bundle 기능의 API 변경

0.9의 새 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체는 사용자 정의 클래스에서 `create_row_processor()` 메서드를 재정의할 때의 API가 약간 변경되었습니다. 이전에는 예제 코드가 다음과 같았습니다:

```python
from sqlalchemy.orm import Bundle

class DictBundle(Bundle):
    def create_row_processor(self, query, procs, labels):
        """Override create_row_processor to return values as dictionaries"""

        def proc(row, result):
            return dict(zip(labels, (proc(row, result) for proc in procs)))

        return proc
```

이제 사용되지 않는 `result` 멤버가 제거되었습니다:

```python
from sqlalchemy.orm import Bundle

class DictBundle(Bundle):
    def create_row_processor(self, query, procs, labels):
        """Override create_row_processor to return values as dictionaries"""

        def proc(row):
            return dict(zip(labels, (proc(row) for proc in procs)))

        return proc
```

더 보기

[번들로 선택한 어트리뷰트 그룹화하기](../orm/queryguide/select.md#bundles)

### 이제 innerjoin=True를 사용하는 joinedload의 기본값은 오른쪽 내부 조인 중첩입니다

이제 [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload")과 [`relationship.innerjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.innerjoin "sqlalchemy.orm.relationship")의 동작은, 내부 조인 조인 즉시 로드가 외부 조인 즉시 로드에 연쇄될 때 “중첩된”, 즉 오른쪽으로 중첩된 내부 조인을 기본 동작으로 사용하는 것입니다. 외부 조인이 있을 때 모든 조인 즉시 로드를 외부 조인으로 연쇄하는 이전 동작을 얻으려면 `innerjoin="unnested"`를 사용하세요.

버전 0.9의 [조인 즉시 로딩에서 오른쪽 중첩 내부 조인 사용 가능](migration_09.md#feature-2976)에서 소개한 것처럼, `innerjoin="nested"`의 동작은 외부 조인 즉시 로드에 연쇄된 내부 조인 즉시 로드가 오른쪽 중첩 조인을 사용하는 것입니다. 이제 `innerjoin=True`를 사용하면 `"nested"`가 암시됩니다:

```python
query(User).options(
    joinedload("orders", innerjoin=False).joinedload("items", innerjoin=True)
)
```

새 기본값에서는 FROM 절이 다음 형태로 렌더링됩니다:

```text
FROM users LEFT OUTER JOIN (orders JOIN items ON <onclause>) ON <onclause>
```

즉, `users`의 전체 결과가 반환될 수 있도록 INNER 조인에 오른쪽 중첩 조인을 사용합니다. INNER 조인을 사용하는 것은 OUTER 조인을 사용하는 것보다 더 효율적이며, [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload") 최적화 매개변수가 모든 경우에 적용될 수 있게 합니다.

이전 동작을 얻으려면 `innerjoin="unnested"`를 사용하세요:

```python
query(User).options(
    joinedload("orders", innerjoin=False).joinedload("items", innerjoin="unnested")
)
```

이렇게 하면 innerjoin 지시에도 불구하고 오른쪽 중첩 조인을 피하고 모두 OUTER 조인을 사용하여 조인을 연쇄합니다:

```text
FROM users LEFT OUTER JOIN orders ON <onclause> LEFT OUTER JOIN items ON <onclause>
```

0.9 노트에서 언급했듯이, 오른쪽 중첩 조인을 처리하기 어려운 데이터베이스 백엔드는 SQLite뿐입니다. SQLAlchemy는 0.9부터 SQLite에서 오른쪽 중첩 조인을 조인 대상인 서브쿼리로 변환합니다.

더 보기

[조인 즉시 로딩에서 오른쪽 중첩 내부 조인 사용 가능](migration_09.md#feature-2976) - 0.9.4에서 도입된 기능에 대한 설명입니다.

[#3008](https://www.sqlalchemy.org/trac/ticket/3008)

### uselist=False인 조인 즉시 로드에 더 이상 서브쿼리가 적용되지 않습니다

다음과 같은 조인 즉시 로드가 있습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    b = relationship("B", uselist=False)

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

s = Session()
print(s.query(A).options(joinedload(A.b)).limit(5))
```

SQLAlchemy는 `A.b` 관계를 “단일 값으로 로드되는 일대다”, 즉 본질적으로 “일대일” 관계로 간주합니다. 그러나 조인 즉시 로딩은 항상 위의 경우를, 메인 쿼리에 LIMIT가 적용된 B 객체 컬렉션에서 보통 필요한 것처럼 메인 쿼리가 서브쿼리 안에 있어야 하는 상황으로 취급해 왔습니다:

```sql
SELECT anon_1.a_id AS anon_1_a_id, b_1.id AS b_1_id, b_1.a_id AS b_1_a_id
FROM (SELECT a.id AS a_id
FROM a LIMIT :param_1) AS anon_1
LEFT OUTER JOIN b AS b_1 ON anon_1.a_id = b_1.a_id
```

그러나 `uselist=False`의 경우 내부 쿼리와 외부 쿼리의 관계는 (다대일과 마찬가지로) 최대 한 행만 공유하는 것이므로, 이제 이 경우 LIMIT + 조인 즉시 로딩에 사용되던 “서브쿼리”가 제거됩니다:

```sql
SELECT a.id AS a_id, b_1.id AS b_1_id, b_1.a_id AS b_1_a_id
FROM a LEFT OUTER JOIN b AS b_1 ON a.id = b_1.a_id
LIMIT :param_1
```

LEFT OUTER JOIN이 두 개 이상의 행을 반환하는 경우, ORM은 항상 여기에서 경고를 내보내고 `uselist=False`에 대한 추가 결과를 무시해 왔으므로, 그러한 오류 상황의 결과는 바뀌지 않을 것입니다.

[#3249](https://www.sqlalchemy.org/trac/ticket/3249)

### query.update() / query.delete()가 join(), select_from(), from_self()와 함께 사용되면 예외를 발생시킵니다

SQLAlchemy 0.9.10(2015년 6월 9일 현재 아직 릴리스되지 않음)에서는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join"), [`Query.outerjoin()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin"), [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 또는 `Query.from_self()`도 호출한 쿼리에 대해 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 또는 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드를 호출하면 경고가 발생합니다. 이는 지원되지 않는 사용 사례로, 경고를 내보내는 0.9.10 이전까지 0.9 시리즈에서는 조용히 실패합니다. 1.0에서는 이러한 경우 예외가 발생합니다.

[#3349](https://www.sqlalchemy.org/trac/ticket/3349)

### `synchronize_session='evaluate'`를 사용하는 query.update()가 다중 테이블 업데이트에서 예외를 발생시킵니다

[`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")의 “evaluator”는 다중 테이블 업데이트에서 동작하지 않으며, 여러 테이블이 있을 때는 `synchronize_session=False` 또는 `synchronize_session='fetch'`로 설정해야 합니다. 새 동작에서는 synchronize 설정을 변경하라는 메시지와 함께 명시적인 예외가 발생합니다. 이는 0.9.7부터 발생하던 경고를 격상한 것입니다.

[#3117](https://www.sqlalchemy.org/trac/ticket/3117)

### Resurrect 이벤트가 제거되었습니다

“resurrect” ORM 이벤트가 완전히 제거되었습니다. 이 이벤트는 버전 0.8에서 작업 단위로부터 이전의 “변경 가능한” 시스템을 제거한 이후로 아무 기능도 하지 않았습니다.

### from_self(), count()를 사용할 때 단일 테이블 상속 조건의 변경

다음과 같은 단일 테이블 상속 매핑이 있습니다:

```python
class Widget(Base):
    __table__ = "widget_table"

class FooWidget(Widget):
    pass
```

서브클래스에 대해 `Query.from_self()` 또는 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count")를 사용하면 서브쿼리를 생성한 다음, 하위 타입에 대한 “WHERE” 조건을 바깥쪽에 추가했습니다:

```python
sess.query(FooWidget).from_self().all()
```

다음과 같이 렌더링됩니다.

```sql
SELECT
    anon_1.widgets_id AS anon_1_widgets_id,
    anon_1.widgets_type AS anon_1_widgets_type
FROM (SELECT widgets.id AS widgets_id, widgets.type AS widgets_type,
FROM widgets) AS anon_1
WHERE anon_1.widgets_type IN (?)
```

이 방식의 문제는 내부 쿼리가 모든 열을 지정하지 않으면 바깥쪽에 WHERE 절을 추가할 수 없다는 것입니다(실제로 시도하고 잘못된 쿼리를 생성합니다). 이 결정은 “may need to make more adjustments to this”라는 메모와 함께 0.6.5까지 거슬러 올라가는 것으로 보입니다. 이제 그 조정이 이루어졌습니다! 이제 위 쿼리는 다음과 같이 렌더링됩니다:

```sql
SELECT
    anon_1.widgets_id AS anon_1_widgets_id,
    anon_1.widgets_type AS anon_1_widgets_type
FROM (SELECT widgets.id AS widgets_id, widgets.type AS widgets_type,
FROM widgets
WHERE widgets.type IN (?)) AS anon_1
```

따라서 “type”을 포함하지 않는 쿼리도 여전히 동작합니다!:

```python
sess.query(FooWidget.id).count()
```

다음과 같이 렌더링됩니다:

```sql
SELECT count(*) AS count_1
FROM (SELECT widgets.id AS widgets_id
FROM widgets
WHERE widgets.type IN (?)) AS anon_1
```

[#3177](https://www.sqlalchemy.org/trac/ticket/3177)

### 단일 테이블 상속 조건이 모든 ON 절에 무조건 추가됩니다

단일 테이블 상속 서브클래스 대상에 조인할 때, ORM은 관계로 조인하면 항상 “단일 테이블 조건”을 추가합니다. 다음과 같은 매핑이 있습니다:

```python
class Widget(Base):
    __tablename__ = "widget"
    id = Column(Integer, primary_key=True)
    type = Column(String)
    related_id = Column(ForeignKey("related.id"))
    related = relationship("Related", backref="widget")
    __mapper_args__ = {"polymorphic_on": type}

class FooWidget(Widget):
    __mapper_args__ = {"polymorphic_identity": "foo"}

class Related(Base):
    __tablename__ = "related"
    id = Column(Integer, primary_key=True)
```

관계에 대한 JOIN이 타입에 대한 “단일 상속” 절을 렌더링하는 것은 꽤 오래전부터의 동작입니다:

```python
s.query(Related).join(FooWidget, Related.widget).all()
```

SQL 출력은 다음과 같습니다:

```sql
SELECT related.id AS related_id
FROM related JOIN widget ON related.id = widget.related_id AND widget.type IN (:type_1)
```

위에서는 서브클래스 `FooWidget`에 조인했으므로, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 ON 절에 `AND widget.type IN ('foo')` 조건을 추가해야 한다는 것을 알았습니다.

여기의 변경은 이제 `AND widget.type IN()` 조건이 관계에서 생성된 것뿐 아니라, 명시적으로 지정한 것을 포함한 *모든* ON 절에 추가된다는 것입니다:

```python
# ON clause will now render as
# related.id = widget.related_id AND widget.type IN (:type_1)
s.query(Related).join(FooWidget, FooWidget.related_id == Related.id).all()
```

어떤 종류의 ON 절도 지정하지 않은 “암시적” 조인도 마찬가지입니다:

```python
# ON clause will now render as
# related.id = widget.related_id AND widget.type IN (:type_1)
s.query(Related).join(FooWidget).all()
```

이전에는 이들의 ON 절에 단일 상속 조건이 포함되지 않았습니다. 이를 우회하기 위해 이미 이 조건을 추가하고 있는 애플리케이션은 명시적 사용을 제거하는 것이 좋습니다. 다만 그동안 조건이 두 번 렌더링되더라도 계속 문제없이 동작할 것입니다.

더 보기

[중복된 조인 대상 처리의 변경 및 수정](#bug-3233)

[#3222](https://www.sqlalchemy.org/trac/ticket/3222)

## 주요 동작 변경 - Core

### 전체 SQL 조각을 text()로 강제 변환할 때 발생하는 경고

SQLAlchemy가 시작된 이래로 일반 텍스트 사용을 방해하지 않는 것이 항상 강조되어 왔습니다. Core와 ORM 표현식 시스템은 사용자가 일반 텍스트 SQL 표현식을 그냥 사용할 수 있는 지점을 얼마든지 허용하도록 의도되었습니다. 전체 SQL 문자열을 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 보낼 수 있다는 의미뿐 아니라, [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where"), [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter"), [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by") 같은 많은 함수에 SQL 표현식이 담긴 문자열을 보낼 수 있다는 의미에서도 그렇습니다.

여기서 “SQL 표현식”이란 다음과 같은 **SQL 문자열의 전체 조각**을 뜻합니다:

```python
# the argument sent to where() is a full SQL expression
stmt = select([sometable]).where("somecolumn = 'value'")
```

그리고 **문자열 인수를 말하는 것이 아닙니다**. 즉, 매개변수화되는 문자열 값을 전달하는 다음과 같은 일반적인 동작을 말하는 것이 아닙니다:

```python
# This is a normal Core expression with a string argument -
# we aren't talking about this!!
stmt = select([sometable]).where(sometable.c.somecolumn == "value")
```

Core 튜토리얼에는 거의 모든 구성 요소를 단순한 문자열로 지정한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하는 이 기법의 예제가 오랫동안 있었습니다. 그러나 이렇게 오래된 동작과 예제가 있는데도 사용자들은 이 동작이 존재한다는 것에 놀라는 것 같으며, 커뮤니티에 물어보았을 때 [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter") 같은 메서드에 전체 문자열을 보낼 수 있다는 사실에 놀라지 *않은* 사용자를 한 명도 찾을 수 없었습니다.

따라서 여기의 변경은 부분적으로 또는 전체적으로 텍스트 조각으로 구성된 SQL을 작성할 때 사용자가 텍스트 문자열을 한정하도록 권장하는 것입니다. 아래와 같이 select를 작성하면:

```python
stmt = select(["a", "b"]).where("a = b").select_from("sometable")
```

문은 이전과 같은 모든 강제 변환과 함께 정상적으로 만들어집니다. 그러나 다음과 같은 경고가 발생합니다:

```text
SAWarning: Textual column expression 'a' should be explicitly declared
with text('a'), or use column('a') for more specificity
(this warning may be suppressed after 10 occurrences)

SAWarning: Textual column expression 'b' should be explicitly declared
with text('b'), or use column('b') for more specificity
(this warning may be suppressed after 10 occurrences)

SAWarning: Textual SQL expression 'a = b' should be explicitly declared
as text('a = b') (this warning may be suppressed after 10 occurrences)

SAWarning: Textual SQL FROM expression 'sometable' should be explicitly
declared as text('sometable'), or use table('sometable') for more
specificity (this warning may be suppressed after 10 occurrences)
```

이 경고들은 매개변수와 문자열을 받은 위치를 표시하여 문제가 정확히 어디에 있는지 보여 주려고 합니다. 경고는 [Session.get_bind()가 더 다양한 상속 시나리오를 처리합니다](#feature-3178)를 사용하므로 메모리를 소진하지 않고 매개변수화된 경고를 안전하게 내보낼 수 있습니다. 또한 언제나처럼 경고를 예외로 만들고 싶다면 [Python 경고 필터](https://docs.python.org/2/library/warnings.html)를 사용해야 합니다:

```python
import warnings

warnings.simplefilter("error")  # all warnings raise an exception
```

위의 경고가 있어도 문은 잘 동작하지만, 경고를 없애려면 다음과 같이 문을 다시 작성합니다:

```python
from sqlalchemy import select, text

stmt = (
    select([text("a"), text("b")]).where(text("a = b")).select_from(text("sometable"))
)
```

그리고 경고가 제안하는 대로, [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")과 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table")을 사용하면 텍스트에 대해 문을 더 구체적으로 만들 수 있습니다:

```python
from sqlalchemy import select, text, column, table

stmt = (
    select([column("a"), column("b")])
    .where(text("a = b"))
    .select_from(table("sometable"))
)
```

이제 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table")과 [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")을 “sql” 부분 없이 “sqlalchemy”에서 임포트할 수 있다는 점도 유의하세요.

여기의 동작은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")뿐 아니라 [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter"), [`Query.from_statement()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.from_statement "sqlalchemy.orm.Query.from_statement"), [`Query.having()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.having "sqlalchemy.orm.Query.having")을 포함한 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 주요 메서드에도 적용됩니다.

#### ORDER BY와 GROUP BY는 특수한 경우입니다

문자열 사용이 특별한 의미를 갖는 경우가 하나 있으며, 이 변경의 일부로 그 기능을 향상했습니다. 어떤 열 이름이나 이름 있는 레이블을 참조하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 있을 때, 알려진 열이나 레이블로 GROUP BY 및/또는 ORDER BY를 하고 싶을 수 있습니다:

```python
stmt = (
    select([user.c.name, func.count(user.c.id).label("id_count")])
    .group_by("name")
    .order_by("id_count")
)
```

위 문에서는 함수를 다시 기술하는 것이 아니라 “ORDER BY id_count”가 나올 것으로 기대합니다. 주어진 문자열 인수는 컴파일 중에 열 절의 항목과 적극적으로 대조되므로, 위 문은 경고 없이 기대한 대로 생성됩니다(다만 `"name"` 표현식이 `users.name`으로 해석되었다는 점에 유의하세요!):

```sql
SELECT users.name, count(users.id) AS id_count
FROM users GROUP BY users.name ORDER BY id_count
```

그러나 찾을 수 없는 이름을 참조하면 아래와 같이 다시 경고가 발생합니다:

```python
stmt = select([user.c.name, func.count(user.c.id).label("id_count")]).order_by(
    "some_label"
)
```

출력은 지정한 대로 나오지만, 이번에도 경고가 발생합니다:

```text
SAWarning: Can't resolve label reference 'some_label'; converting to
text() (this warning may be suppressed after 10 occurrences)
```

```sql
SELECT users.name, count(users.id) AS id_count
FROM users ORDER BY some_label
```

위 동작은 이른바 “레이블 참조”를 하고자 할 수 있는 모든 곳에 적용됩니다. ORDER BY와 GROUP BY뿐 아니라, OVER 절과 열을 참조하는 DISTINCT ON 절(예: PostgreSQL 구문) 안에서도 적용됩니다.

[`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 사용하면 여전히 ORDER BY 등에 임의의 표현식을 지정할 수 있습니다:

```python
stmt = select([users]).order_by(text("some special expression"))
```

전체 변경의 요지는, 이제 SQLAlchemy는 문자열을 보낼 때 그 문자열이 명시적으로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소인지, 열이나 테이블 등인지 알려 주기를 원한다는 것입니다. order by, group by 또는 다른 표현식에서 문자열을 레이블 이름으로 사용하면 SQLAlchemy는 그 문자열이 알려진 것으로 해석되기를 기대하며, 그렇지 않으면 역시 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 등으로 한정해야 합니다.

[#2992](https://www.sqlalchemy.org/trac/ticket/2992)

### 다중 값 insert를 사용할 때 Python 측 기본값이 각 행마다 개별적으로 호출됩니다

다중 값 버전의 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 사용할 때 Python 측 열 기본값에 대한 지원은 사실상 구현되어 있지 않았으며, 사용 중인 방언이 위치 방식이 아닌(예: 이름 방식) 바인드 매개변수를 사용하고 각 행마다 Python 측 콜러블을 호출할 필요가 없는 특정 상황에서만 “우연히” 동작했습니다.

이 기능은 “executemany” 방식의 호출과 더 비슷하게 동작하도록 전면 개편되었습니다:

```python
import itertools

counter = itertools.count(1)
t = Table(
    "my_table",
    metadata,
    Column("id", Integer, default=lambda: next(counter)),
    Column("data", String),
)

conn.execute(
    t.insert().values(
        [
            {"data": "d1"},
            {"data": "d2"},
            {"data": "d3"},
        ]
    )
)
```

위 예제는 기대한 대로 각 행마다 개별적으로 `next(counter)`를 호출합니다:

```sql
INSERT INTO my_table (id, data) VALUES (?, ?), (?, ?), (?, ?)
(1, 'd1', 2, 'd2', 3, 'd3')
```

이전에는 추가 위치에 대한 바인드가 생성되지 않아 위치 방식 방언이 실패했습니다:

```text
Incorrect number of bindings supplied. The current statement uses 6,
and there are 4 supplied.
[SQL: u'INSERT INTO my_table (id, data) VALUES (?, ?), (?, ?), (?, ?)']
[parameters: (1, 'd1', 'd2', 'd3')]
```

그리고 “이름 방식” 방언에서는 “id”에 대한 같은 값이 각 행에서 재사용되었습니다(따라서 이 변경은 이에 의존하던 시스템과 하위 호환되지 않습니다):

```sql
INSERT INTO my_table (id, data) VALUES (:id, :data_0), (:id, :data_1), (:id, :data_2)
-- {u'data_2': 'd3', u'data_1': 'd2', u'data_0': 'd1', 'id': 1}
```

시스템은 “서버 측” 기본값을 인라인으로 렌더링된 SQL로 호출하는 것도 거부합니다. 서버 측 기본값이 이와 호환된다고 보장할 수 없기 때문입니다. VALUES 절이 특정 열에 대해 렌더링되면 Python 측 값이 필요하며, 생략된 값이 서버 측 기본값만 참조하면 예외가 발생합니다:

```python
t = Table(
    "my_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", String, server_default="some default"),
)

conn.execute(
    t.insert().values(
        [
            {"data": "d1"},
            {"data": "d2"},
            {},
        ]
    )
)
```

다음과 같은 예외가 발생합니다:

```text
sqlalchemy.exc.CompileError: INSERT value for column my_table.data is
explicitly rendered as a boundparameter in the VALUES clause; a
Python-side value or SQL expression is required
```

이전에는 값 “d1”이 세 번째 행의 값으로 복사되었습니다(하지만 이 역시 이름 방식에서만입니다!):

```sql
INSERT INTO my_table (data) VALUES (:data_0), (:data_1), (:data_0)
-- {u'data_1': 'd2', u'data_0': 'd1'}
```

[#3288](https://www.sqlalchemy.org/trac/ticket/3288)

### 이벤트의 실행기 안에서 이벤트 리스너를 추가하거나 제거할 수 없습니다

같은 이벤트 자체의 내부에서 이벤트 리스너를 제거하면 순회 중에 리스트의 요소가 수정되어, 아직 연결된 이벤트 리스너가 조용히 실행되지 않게 됩니다. 성능을 유지하면서 이를 방지하기 위해 리스트를 `collections.deque()`로 교체했습니다. 이는 순회 중에 추가나 제거를 허용하지 않고 대신 `RuntimeError`를 발생시킵니다.

[#3163](https://www.sqlalchemy.org/trac/ticket/3163)

### 이제 INSERT…FROM SELECT 구성 요소가 `inline=True`를 암시합니다

이제 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")를 사용하면 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")에 `inline=True`가 암시됩니다. 이는 지원하는 백엔드에서 INSERT…FROM SELECT 구성 요소가 의도치 않게 “암시적 returning”으로 컴파일되던 버그를 수정하는 데 도움이 됩니다. 이 버그로 인해 행을 하나도 삽입하지 않는 INSERT의 경우 오류가 발생하고(암시적 returning은 행 하나를 기대하므로), 여러 행을 삽입하는 INSERT의 경우 임의의 반환 데이터(예: 여러 행 중 첫 번째 행만)가 나왔습니다. 매개변수 집합이 여러 개인 INSERT..VALUES에도 비슷한 변경이 적용되어, 이 문에서도 더 이상 암시적 RETURNING을 내보내지 않습니다. 이 두 구성 요소는 가변적인 수의 행을 다루므로 `ResultProxy.inserted_primary_key` 접근자가 적용되지 않습니다. 이전에는 일부 데이터베이스가 returning을 지원하지 않아 “암시적” returning을 할 수 없으므로 INSERT..FROM SELECT에 `inline=True`를 사용하는 편이 좋을 수 있다는 문서 참고 사항이 있었지만, 어떤 경우에도 INSERT…FROM SELECT에 암시적 returning이 필요할 이유는 없습니다. 삽입된 데이터가 필요하다면, 가변적인 수의 결과 행을 반환하는 데 일반적인 명시적 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 사용해야 합니다.

[#3169](https://www.sqlalchemy.org/trac/ticket/3169)

### 이제 `autoload_with`가 `autoload=True`를 암시합니다

[`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")만 전달하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 리플렉션하도록 설정할 수 있습니다:

```python
my_table = Table("my_table", metadata, autoload_with=some_engine)
```

[#3027](https://www.sqlalchemy.org/trac/ticket/3027)

### DBAPI 예외 래핑 및 handle_error() 이벤트 개선

[`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 무효화된 뒤 재연결을 시도하다 오류를 만난 경우 SQLAlchemy의 DBAPI 예외 래핑이 이루어지지 않고 있었습니다. 이 문제는 해결되었습니다.

또한 최근에 추가된 `ConnectionEvents.handle_error()` 이벤트는 이제 최초 연결 시, 재연결 시, 그리고 [`create_engine.creator`](../core/engines.md#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine")를 통해 사용자 정의 연결 함수를 지정하여 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용할 때 발생하는 오류에 대해 호출됩니다.

[`ExceptionContext`](../core/connections.md#sqlalchemy.engine.ExceptionContext "sqlalchemy.engine.ExceptionContext") 객체에는, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 사용할 수 없는 경우(예: 최초 연결 시)에 사용 중인 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 항상 참조하는 새 데이터 멤버 [`ExceptionContext.engine`](../core/connections.md#sqlalchemy.engine.ExceptionContext.engine "sqlalchemy.engine.ExceptionContext.engine")이 있습니다.

[#3266](https://www.sqlalchemy.org/trac/ticket/3266)

### 이제 ForeignKeyConstraint.columns는 ColumnCollection입니다

[`ForeignKeyConstraint.columns`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.columns "sqlalchemy.schema.ForeignKeyConstraint.columns")는 이전에 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 어떻게 생성되었는지와 테이블과 연결되었는지에 따라 문자열 또는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 담은 일반 리스트였습니다. 이제 이 컬렉션은 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")이며, [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연결된 뒤에만 초기화됩니다. 객체의 생성 방식이나 현재 상태와 관계없이 로컬 열 집합에 대한 문자열 키를 무조건 반환하는 새 접근자 [`ForeignKeyConstraint.column_keys`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.column_keys "sqlalchemy.schema.ForeignKeyConstraint.column_keys")가 추가되었습니다.

### MetaData.sorted_tables 접근자가 “결정적”입니다

[`MetaData.sorted_tables`](../core/metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 접근자가 반환하는 테이블의 정렬은 “결정적”입니다. 순서는 Python 해싱과 관계없이 모든 경우에 같아야 합니다. 이는 테이블을 위상 알고리즘에 전달하기 전에 먼저 이름순으로 정렬하고, 알고리즘이 순회하면서 그 순서를 유지하는 방식으로 이루어집니다.

이 변경은 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 또는 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")을 내보낼 때 적용되는 순서에는 아직 적용되지 **않는다는** 점에 유의하세요.

[#3084](https://www.sqlalchemy.org/trac/ticket/3084)

### null(), false(), true() 상수가 더 이상 싱글턴이 아닙니다

이 세 상수는 0.9에서 “싱글턴” 값을 반환하도록 변경되었습니다. 아쉽게도 이로 인해 다음과 같은 쿼리가 기대한 대로 렌더링되지 않았습니다:

```python
select([null(), null()])
```

이 쿼리는 `SELECT NULL AS anon_1`만 렌더링합니다. 두 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소가 같은 `NULL` 객체로 나오고, SQLAlchemy의 Core 모델은 어휘적 의미를 결정하기 위해 객체 식별성에 기반하기 때문입니다. 0.9의 변경은 객체 오버헤드를 줄이려는 바람 외에는 중요성이 없었습니다. 일반적으로 이름 없는 구성 요소는 고유하게 레이블이 지정되도록 어휘적으로 고유하게 유지되어야 합니다.

[#3170](https://www.sqlalchemy.org/trac/ticket/3170)

### SQLite/Oracle에 임시 테이블/뷰 이름 보고를 위한 별도의 메서드가 있습니다

SQLite/Oracle의 경우 [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")와 [`Inspector.get_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names") 메서드는 임시 테이블과 뷰의 이름도 반환했는데, 다른 방언은 이를 제공하지 않습니다(적어도 MySQL의 경우에는 아예 불가능합니다). 이 로직은 두 개의 새 메서드 [`Inspector.get_temp_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_temp_table_names "sqlalchemy.engine.reflection.Inspector.get_temp_table_names")와 [`Inspector.get_temp_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_temp_view_names "sqlalchemy.engine.reflection.Inspector.get_temp_view_names")로 옮겨졌습니다.

`Table('name', autoload=True)`를 통해서든 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns") 같은 메서드를 통해서든, 이름을 지정한 특정 임시 테이블이나 임시 뷰의 리플렉션은 모든 방언은 아니더라도 대부분의 방언에서 계속 동작한다는 점에 유의하세요. 특히 SQLite의 경우 임시 테이블의 UNIQUE 제약 조건 리플렉션에 대한 버그 수정도 있으며, 이는 [#3203](https://www.sqlalchemy.org/trac/ticket/3203)입니다.

[#3204](https://www.sqlalchemy.org/trac/ticket/3204)

## 방언 개선 및 변경 - PostgreSQL

### ENUM 타입 생성/삭제 규칙의 전면 개편

TYPE의 생성과 삭제에 관한 PostgreSQL [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")의 규칙이 더 엄격해졌습니다.

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 명시적으로 연결되지 **않고** 생성된 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")은 [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")와 [`Table.drop()`](../core/metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")에 맞추어 생성 *및* 삭제됩니다:

```python
table = Table(
    "sometable", metadata, Column("some_enum", ENUM("a", "b", "c", name="myenum"))
)

table.create(engine)  # will emit CREATE TYPE and CREATE TABLE
table.drop(engine)  # will emit DROP TABLE and DROP TYPE - new for 1.0
```

이는 두 번째 테이블에도 ‘myenum’이라는 이름의 enum이 있으면 위 DROP 작업이 이제 실패한다는 뜻입니다. 공통으로 공유되는 열거 타입의 사용 사례를 처리하기 위해, 메타데이터와 연결된 열거의 동작이 향상되었습니다.

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 명시적으로 **연결되어** 생성된 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")은 [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")와 [`Table.drop()`](../core/metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")에 맞추어 생성 *또는* 삭제되지 *않습니다*. 단, `checkfirst=True` 플래그와 함께 호출된 [`Table.create()`](../core/metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")는 예외입니다:

```python
my_enum = ENUM("a", "b", "c", name="myenum", metadata=metadata)

table = Table("sometable", metadata, Column("some_enum", my_enum))

# will fail: ENUM 'my_enum' does not exist
table.create(engine)

# will check for enum and emit CREATE TYPE
table.create(engine, checkfirst=True)

table.drop(engine)  # will emit DROP TABLE, *not* DROP TYPE

metadata.drop_all(engine)  # will emit DROP TYPE

metadata.create_all(engine)  # will emit CREATE TYPE
```

[#3319](https://www.sqlalchemy.org/trac/ticket/3319)

### 새로운 PostgreSQL 테이블 옵션

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소를 통해 DDL을 렌더링할 때 PG 테이블 옵션 TABLESPACE, ON COMMIT, WITH(OUT) OIDS, INHERITS에 대한 지원을 추가했습니다.

더 보기

[PostgreSQL 테이블 옵션](../dialects/postgresql.md#postgresql-table-options)

[#2051](https://www.sqlalchemy.org/trac/ticket/2051)

### PostgreSQL 방언의 새 get_enums() 메서드

PostgreSQL의 경우 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 메서드는 [`PGInspector`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector "sqlalchemy.dialects.postgresql.base.PGInspector") 객체를 반환하며, 여기에는 사용 가능한 모든 `ENUM` 타입에 대한 정보를 반환하는 새 [`PGInspector.get_enums()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector.get_enums "sqlalchemy.dialects.postgresql.base.PGInspector.get_enums") 메서드가 있습니다:

```python
from sqlalchemy import inspect, create_engine

engine = create_engine("postgresql+psycopg2://host/dbname")
insp = inspect(engine)
print(insp.get_enums())
```

더 보기

[`PGInspector.get_enums()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector.get_enums "sqlalchemy.dialects.postgresql.base.PGInspector.get_enums")

### PostgreSQL 방언이 구체화된 뷰와 외부 테이블을 리플렉션합니다

변경 사항은 다음과 같습니다:

- 이제 `autoload=True`를 사용하는 `Table` 구성 요소가 데이터베이스에 구체화된 뷰나 외부 테이블로 존재하는 이름과도 일치합니다.
- [`Inspector.get_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names")는 일반 뷰와 구체화된 뷰의 이름을 반환합니다.
- [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")는 PostgreSQL에서 변경되지 **않으며**, 계속 일반 테이블의 이름만 반환합니다.
- PostgreSQL 스키마 테이블에서 특별히 “외부(foreign)”로 표시된 테이블의 이름을 반환하는 새 메서드 [`PGInspector.get_foreign_table_names()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector.get_foreign_table_names "sqlalchemy.dialects.postgresql.base.PGInspector.get_foreign_table_names")가 추가되었습니다.

리플렉션의 변경은 `pg_class.relkind`를 쿼리할 때 사용하는 한정자 목록에 `'m'`과 `'f'`를 추가하는 것입니다. 하지만 프로덕션에서 0.9를 실행하는 사용자가 하위 호환되지 않는 뜻밖의 변화를 겪지 않도록, 이 변경은 1.0.0에서 새로 도입되었습니다.

[#2891](https://www.sqlalchemy.org/trac/ticket/2891)

### 이제 PostgreSQL `has_table()`이 임시 테이블에서 동작합니다

이는 임시 테이블에 대한 “has table”이 동작하도록 하는 간단한 수정으로, 다음과 같은 코드가 진행될 수 있습니다:

```python
from sqlalchemy import *

metadata = MetaData()
user_tmp = Table(
    "user_tmp",
    metadata,
    Column("id", INT, primary_key=True),
    Column("name", VARCHAR(50)),
    prefixes=["TEMPORARY"],
)

e = create_engine("postgresql://scott:tiger@localhost/test", echo="debug")
with e.begin() as conn:
    user_tmp.create(conn, checkfirst=True)

    # checkfirst will succeed
    user_tmp.create(conn, checkfirst=True)
```

이 동작으로 인해 실패하지 않던 애플리케이션이 다르게 동작하게 되는 매우 드문 경우는, PostgreSQL에서 임시가 아닌 테이블이 임시 테이블을 조용히 덮어쓸 수 있기 때문에 생깁니다. 따라서 다음과 같은 코드는 이제 완전히 다르게 동작하여, 임시 테이블 다음에 실제 테이블을 더 이상 생성하지 않습니다:

```python
from sqlalchemy import *

metadata = MetaData()
user_tmp = Table(
    "user_tmp",
    metadata,
    Column("id", INT, primary_key=True),
    Column("name", VARCHAR(50)),
    prefixes=["TEMPORARY"],
)

e = create_engine("postgresql://scott:tiger@localhost/test", echo="debug")
with e.begin() as conn:
    user_tmp.create(conn, checkfirst=True)

    m2 = MetaData()
    user = Table(
        "user_tmp",
        m2,
        Column("id", INT, primary_key=True),
        Column("name", VARCHAR(50)),
    )

    # in 0.9, *will create* the new table, overwriting the old one.
    # in 1.0, *will not create* the new table
    user.create(conn, checkfirst=True)
```

[#3264](https://www.sqlalchemy.org/trac/ticket/3264)

### PostgreSQL FILTER 키워드

집계 함수에 대한 SQL 표준 FILTER 키워드가 이제 PostgreSQL 9.4부터 지원됩니다. SQLAlchemy는 [`FunctionElement.filter()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")를 사용하여 이를 허용합니다:

```python
func.count(1).filter(True)
```

더 보기

[`FunctionElement.filter()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")

[`FunctionFilter`](../core/sqlelement.md#sqlalchemy.sql.expression.FunctionFilter "sqlalchemy.sql.expression.FunctionFilter")

### PG8000 방언이 클라이언트 측 인코딩을 지원합니다

이제 pg8000 방언은 선택한 인코딩에 맞는 `SET CLIENT_ENCODING`을 내보내는 연결 시 핸들러를 사용하여 [`create_engine.encoding`](../core/engines.md#sqlalchemy.create_engine.params.encoding "sqlalchemy.create_engine") 매개변수를 적용합니다.

### PG8000 네이티브 JSONB 지원

JSONB를 네이티브로 지원하는 1.10.1보다 높은 PG8000 버전에 대한 지원이 추가되었습니다.

### PyPy에서 psycopg2cffi 방언 지원

pypy psycopg2cffi 방언에 대한 지원이 추가되었습니다.

더 보기

[`sqlalchemy.dialects.postgresql.psycopg2cffi`](../dialects/postgresql.md#module-sqlalchemy.dialects.postgresql.psycopg2cffi "sqlalchemy.dialects.postgresql.psycopg2cffi")

## 방언 개선 및 변경 - MySQL

### 이제 MySQL TIMESTAMP 타입이 모든 경우에 NULL / NOT NULL을 렌더링합니다

MySQL 방언은 열이 `nullable=True`로 설정된 경우 TIMESTAMP 타입에 NULL을 내보내는 방식으로, TIMESTAMP 열과 관련된 MySQL의 암시적 NOT NULL 기본값을 항상 우회해 왔습니다. 그러나 MySQL 5.6.6 이상에는 MySQL의 비표준 동작을 고쳐 다른 타입과 똑같이 동작하게 하는 새 플래그 [explicit_defaults_for_timestamp](https://dev.mysql.com/doc/refman/5.6/en/server-system-variables.html#sysvar_explicit_defaults_for_timestamp)가 있습니다. 이를 수용하기 위해 이제 SQLAlchemy는 모든 TIMESTAMP 열에 무조건 NULL/NOT NULL을 내보냅니다.

더 보기

[TIMESTAMP 열과 NULL](../dialects/mysql.md#mysql-timestamp-null)

[#3155](https://www.sqlalchemy.org/trac/ticket/3155)

### 빈 집합, 유니코드, 빈 값 처리를 지원하도록 MySQL SET 타입을 전면 개편

[`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 타입에는 역사적으로 빈 집합과 빈 값을 별도로 처리하는 시스템이 없었습니다. 드라이버마다 빈 문자열과 빈 문자열 집합 표현을 처리하는 동작이 달랐으므로, SET 타입은 이러한 동작 사이에서 절충하려고만 했으며, MySQL-Connector-Python DBAPI의 현재 동작이 여전히 그렇듯이 빈 집합을 `set([''])`로 취급하는 쪽을 택했습니다. 그 이유 중 하나는, 드라이버가 `set([''])`와 `set()`을 구분할 방법이 없는 문자열을 돌려주므로 그렇게 하지 않으면 MySQL SET 안에 실제로 빈 문자열을 저장하는 것이 불가능했기 때문입니다. `set([''])`가 실제로 “빈 집합”을 뜻하는지 아닌지는 사용자가 판단해야 했습니다.

새 동작은 MySQL 문서에도 나와 있지 않은 드문 경우인 빈 문자열의 사용 사례를 특수한 경우로 옮기며, 이제 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET")의 기본 동작은 다음과 같습니다:

- MySQL-python이 반환하는 빈 문자열 `''`을 빈 집합 `set()`으로 취급합니다.
- MySQL-Connector-Python이 반환하는, 빈 값 하나만 있는 집합 `set([''])`를 빈 집합 `set()`으로 변환합니다.
- 가능한 값 목록에 빈 값 `''`을 실제로 포함하려는 집합 타입의 경우를 처리하기 위해, 집합 값을 비트 단위 정수 값으로 영속화하고 로드하는 새 기능(이 사용 사례에서 필수)이 구현되었습니다. 이를 활성화하기 위해 [`SET.retrieve_as_bitwise`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET.params.retrieve_as_bitwise "sqlalchemy.dialects.mysql.SET") 플래그가 추가되었습니다.

[`SET.retrieve_as_bitwise`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET.params.retrieve_as_bitwise "sqlalchemy.dialects.mysql.SET") 플래그를 사용하면 값의 모호함 없이 집합을 영속화하고 가져올 수 있습니다. 이론적으로는 타입에 주어진 값 목록이 데이터베이스에 선언된 순서와 정확히 일치하는 한 모든 경우에 이 플래그를 켤 수 있습니다. SQL 에코 출력이 조금 더 특이해질 뿐입니다.

그 외에 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET")의 기본 동작은 그대로이며, 문자열을 사용하여 값을 주고받습니다. 이제 문자열 기반 동작은 use_unicode=0인 MySQL-python을 포함하여 유니코드를 완전히 지원합니다.

[#3283](https://www.sqlalchemy.org/trac/ticket/3283)

### MySQL 내부의 “no such table” 예외가 이벤트 핸들러에 전달되지 않음

이제 MySQL 방언은 테이블이 존재하는지 감지하기 위해 내부적으로 사용하는 문에 대해 `ConnectionEvents.handle_error()` 이벤트가 발생하지 않도록 비활성화합니다. 이는 해당 실행 범위에서 오류 처리 이벤트를 비활성화하는 실행 옵션 `skip_user_error_events`를 사용하여 이루어집니다. 이렇게 하면 예외를 다시 작성하는 사용자 코드는 MySQL 방언이나, 때때로 SQLAlchemy 전용 예외를 잡아야 하는 다른 방언을 신경 쓸 필요가 없습니다.

### MySQL-Connector의 `raise_on_warnings` 기본값 변경

MySQL-Connector에 대해 “raise_on_warnings”의 기본값을 False로 변경했습니다. 어떤 이유에서인지 True로 설정되어 있었습니다. 아쉽게도 “buffered” 플래그는 True로 유지되어야 합니다. MySQLconnector는 모든 결과를 완전히 가져오지 않으면 커서를 닫을 수 없게 하기 때문입니다.

[#2515](https://www.sqlalchemy.org/trac/ticket/2515)

### MySQL 불리언 심볼 “true”, “false”가 다시 동작합니다

[#2682](https://www.sqlalchemy.org/trac/ticket/2682)에서 이루어진 0.9의 IS/IS NOT 연산자 및 불리언 타입 전면 개편은 MySQL 방언이 “IS” / “IS NOT” 컨텍스트에서 “true”와 “false” 심볼을 사용하지 못하게 했습니다. MySQL에는 “불리언” 타입이 없지만, 특수 심볼 “true”와 “false”를 사용하면 IS / IS NOT을 지원하는 것으로 보입니다. 이 심볼들은 그 외에는 “1” 및 “0”과 동의어인데도 그렇습니다(그리고 IS/IS NOT은 숫자와는 동작하지 않습니다).

따라서 여기의 변경은, MySQL 방언은 여전히 “네이티브 불리언이 아닌” 상태이지만 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")와 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 심볼이 다시 “true”와 “false” 키워드를 생성하여, `column.is_(true())` 같은 표현식이 MySQL에서 다시 동작한다는 것입니다.

[#3186](https://www.sqlalchemy.org/trac/ticket/3186)

### 이제 match() 연산자가 MySQL의 부동 소수점 반환값과 호환되는, 특정 타입에 얽매이지 않는 MatchType을 반환합니다

이제 [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 표현식의 반환 타입은 [`MatchType`](../core/type_basics.md#sqlalchemy.types.MatchType "sqlalchemy.types.MatchType")이라는 새 타입입니다. 이는 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")의 서브클래스이며, 방언이 이를 가로채 SQL 실행 시점에 다른 결과 타입을 생성할 수 있습니다.

이제 다음과 같은 코드가 올바르게 동작하며 MySQL에서 부동 소수점을 반환합니다:

```python
>>> connection.execute(
...     select(
...         [
...             matchtable.c.title.match("Agile Ruby Programming").label("ruby"),
...             matchtable.c.title.match("Dive Python").label("python"),
...             matchtable.c.title,
...         ]
...     ).order_by(matchtable.c.id)
... )
[
    (2.0, 0.0, 'Agile Web Development with Ruby On Rails'),
    (0.0, 2.0, 'Dive Into Python'),
    (2.0, 0.0, "Programming Matz's Ruby"),
    (0.0, 0.0, 'The Definitive Guide to Django'),
    (0.0, 1.0, 'Python in a Nutshell')
]
```

[#3263](https://www.sqlalchemy.org/trac/ticket/3263)

### 이제 Drizzle 방언은 외부 방언입니다

[Drizzle](https://en.wikipedia.org/wiki/Drizzle_(database_server))용 방언은 이제 외부 방언이며 <https://bitbucket.org/zzzeek/sqlalchemy-drizzle> 에서 사용할 수 있습니다. 이 방언은 SQLAlchemy가 서드파티 방언을 잘 수용할 수 있게 되기 직전에 SQLAlchemy에 추가되었습니다. 앞으로 “어디서나 쓰이는” 범주에 속하지 않는 모든 데이터베이스는 서드파티 방언이 됩니다. 방언의 구현은 변경되지 않았으며 여전히 SQLAlchemy 안의 MySQL + MySQLdb 방언을 기반으로 합니다. 이 방언은 아직 릴리스되지 않았고 “다락방(attic)” 상태입니다. 그러나 대부분의 테스트를 통과하며, 누군가 다듬는 작업을 이어받고자 한다면 전반적으로 괜찮은 동작 상태입니다.

## 방언 개선 및 변경 - SQLite

### SQLite의 이름 있는 및 이름 없는 UNIQUE와 FOREIGN KEY 제약 조건이 검사 및 리플렉션됩니다

이제 SQLite에서 UNIQUE 및 FOREIGN KEY 제약 조건이 이름이 있든 없든 완전히 리플렉션됩니다. 이전에는 외래 키 이름이 무시되고 이름 없는 고유 제약 조건은 건너뛰었습니다. 이는 특히 Alembic의 새로운 SQLite 마이그레이션 기능에 도움이 될 것입니다.

이를 위해 외래 키와 고유 제약 조건 모두에 대해, PRAGMA foreign_keys, index_list, index_info의 결과를 CREATE TABLE 문 전체에 대한 정규 표현식 파싱과 결합하여, 제약 조건 이름의 전체 모습을 구성하고 UNIQUE로 생성된 UNIQUE 제약 조건과 이름 없는 INDEX를 구분합니다.

[#3244](https://www.sqlalchemy.org/trac/ticket/3244)

[#3261](https://www.sqlalchemy.org/trac/ticket/3261)

## 방언 개선 및 변경 - SQL Server

### 호스트 이름 기반 SQL Server 연결에는 PyODBC 드라이버 이름이 필요합니다

DSN 없는 연결, 예를 들어 명시적 호스트 이름을 사용하여 PyODBC로 SQL Server에 연결하려면 이제 드라이버 이름이 필요합니다. SQLAlchemy는 더 이상 기본값을 추측하려고 하지 않습니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@myhost:port/databasename?driver=SQL+Server+Native+Client+10.0"
)
```

이전에 SQLAlchemy에 하드코딩되어 있던 기본값 “SQL Server”는 Windows에서 더 이상 쓰이지 않으며, SQLAlchemy가 운영 체제/드라이버 감지를 바탕으로 최적의 드라이버를 추측하는 일을 맡을 수는 없습니다. ODBC를 사용할 때는 이 문제를 완전히 피하기 위해 항상 DSN을 사용하는 것이 좋습니다.

[#3182](https://www.sqlalchemy.org/trac/ticket/3182)

### SQL Server 2012의 대용량 텍스트 / 바이너리 타입이 VARCHAR, NVARCHAR, VARBINARY로 렌더링됩니다

Microsoft의 사용 중단 지침에 따라, SQL Server 2012 이상에서 [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause"), [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText"), [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 타입의 렌더링이 변경되었으며, 이 동작을 완전히 제어하는 옵션이 있습니다. 자세한 내용은 [큰 텍스트/바이너리 타입 사용 중단](../dialects/mssql.md#mssql-large-type-deprecation)을 참조하세요.

## 방언 개선 및 변경 - Oracle

### Oracle의 CTE 지원 개선

Oracle에 대한 CTE 지원이 수정되었으며, Oracle의 특수 지시를 사용하는 데 도움이 되는 새 기능 `CTE.with_suffixes()`도 있습니다:

```python
included_parts = (
    select([part.c.sub_part, part.c.part, part.c.quantity])
    .where(part.c.part == "p1")
    .cte(name="included_parts", recursive=True)
    .suffix_with(
        "search depth first by part set ord1",
        "cycle part set y_cycle to 1 default 0",
        dialect="oracle",
    )
)
```

[#3220](https://www.sqlalchemy.org/trac/ticket/3220)

### DDL을 위한 새 Oracle 키워드

COMPRESS, ON COMMIT, BITMAP 같은 키워드:

[Oracle Database 테이블 옵션](../dialects/oracle.md#oracle-table-options)

[Oracle Database 전용 인덱스 옵션](../dialects/oracle.md#oracle-index-options)
