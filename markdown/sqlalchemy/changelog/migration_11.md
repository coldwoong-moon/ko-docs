<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_11.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 1.1의 새로운 점은?

이 문서에 관하여

이 문서는 SQLAlchemy 버전 1.0과 SQLAlchemy 버전 1.1 사이의 변경 사항을 설명합니다.

## 소개

이 가이드는 SQLAlchemy 버전 1.1의 새로운 점을 소개하고, 애플리케이션을 SQLAlchemy 1.0 시리즈에서 1.1로 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 설명합니다.

하위 호환되지 않을 수 있는 동작 변경에 대해서는 동작 변경에 관한 절을 주의 깊게 검토하세요.

## 플랫폼 / 설치 프로그램 변경

### 이제 설치에 Setuptools가 필요

SQLAlchemy의 `setup.py` 파일은 수년간 Setuptools가 설치된 경우와 설치되지 않은 경우를 모두 지원하며, 일반 Distutils를 사용하는 “폴백” 모드를 지원해 왔습니다. 이제 Setuptools가 없는 Python 환경은 들어 보기 어렵고, 특히 py.test와의 통합 및 “extras” 같은 기능을 지원하기 위해 Setuptools의 기능 집합을 더 완전히 지원하고자, `setup.py`는 이제 Setuptools에 완전히 의존합니다.

더 보기

[설치 안내](../intro.md#installation)

[#3489](https://www.sqlalchemy.org/trac/ticket/3489)

### C 확장 빌드 활성화 / 비활성화는 환경 변수로만 가능

C 확장은 가능하기만 하면 설치 중에 기본적으로 빌드됩니다. C 확장 빌드를 비활성화하기 위해 SQLAlchemy 0.8.6 / 0.9.4부터 `DISABLE_SQLALCHEMY_CEXT` 환경 변수를 사용할 수 있게 되었습니다. `--without-cextensions` 인수를 사용하던 이전 방식은 setuptools의 사용 중단된 기능에 의존하므로 제거되었습니다.

더 보기

[Cython 확장 빌드하기](../intro.md#c-extensions)

[#3500](https://www.sqlalchemy.org/trac/ticket/3500)

## 새 기능 및 개선 - ORM

### 새로운 Session 수명 주기 이벤트

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 오래전부터 [`SessionEvents.before_attach()`](../orm/events.md#sqlalchemy.orm.SessionEvents.before_attach "sqlalchemy.orm.SessionEvents.before_attach"), [`SessionEvents.after_attach()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_attach "sqlalchemy.orm.SessionEvents.after_attach"), [`SessionEvents.before_flush()`](../orm/events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")를 포함해 객체의 상태 변경을 어느 정도 추적할 수 있는 이벤트를 지원해 왔습니다. Session 문서도 [객체 상태에 대한 간단한 소개](../orm/session_state_management.md#session-object-states)에서 주요 객체 상태를 설명합니다. 그러나 객체가 이러한 전환을 거치는 과정을 구체적으로 추적하는 체계는 없었습니다. 또한 객체가 “persistent”와 “detached” 상태 사이 어딘가에서 동작하므로 “deleted” 객체의 상태는 역사적으로 모호했습니다.

이 영역을 정리하고 세션 상태 전환을 완전히 투명하게 하기 위해, 객체가 상태 간에 전환할 수 있는 모든 방법을 다루려는 새로운 이벤트 시리즈가 추가되었습니다. 또한 “deleted” 상태에는 세션 객체 상태의 영역에서 공식적인 자체 상태 이름이 부여되었습니다.

#### 새로운 상태 전환 이벤트

[persistent](../glossary.md#term-persistent), [pending](../glossary.md#term-pending) 등 객체의 모든 상태 간 전환을 이제 특정 전환을 다루기 위한 세션 수준 이벤트로 가로챌 수 있습니다. 객체가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안으로 들어올 때, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 밖으로 나갈 때의 전환은 물론, 트랜잭션이 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 사용해 롤백될 때 일어나는 모든 전환도 [`SessionEvents`](../orm/events.md#sqlalchemy.orm.SessionEvents "sqlalchemy.orm.SessionEvents") 인터페이스에 명시적으로 존재합니다.

총 **열 개의 새 이벤트**가 있습니다. 이러한 이벤트의 요약은 새로 작성된 문서 절 [객체 수명 주기 이벤트](../orm/session_events.md#session-lifecycle-events)에 있습니다.

#### 새 객체 상태 “deleted” 추가, 삭제된 객체는 더 이상 “persistent”가 아님

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있는 객체의 [persistent](../glossary.md#term-persistent) 상태는 항상 유효한 데이터베이스 식별자를 가진 객체로 문서화되어 왔습니다. 그러나 플러시 안에서 삭제된 객체의 경우, 롤백 안에서 여전히 복원될 수 있으므로 아직 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 실제로 “detached”된 것이 아니지만, 데이터베이스 식별자가 삭제되었고 식별 맵에도 없으므로 실제로 “persistent”도 아닌 회색 지대에 항상 있었습니다.

새 이벤트와 함께 이 회색 지대를 해결하기 위해 새 객체 상태 [deleted](../glossary.md#term-deleted)가 도입되었습니다. 이 상태는 “persistent”와 “detached” 상태 사이에 존재합니다. [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")로 삭제 표시된 객체는 플러시가 진행될 때까지 “persistent” 상태로 유지됩니다. 플러시 시점에 객체는 식별 맵에서 제거되고 “deleted” 상태로 이동하며 [`SessionEvents.persistent_to_deleted()`](../orm/events.md#sqlalchemy.orm.SessionEvents.persistent_to_deleted "sqlalchemy.orm.SessionEvents.persistent_to_deleted") 훅이 호출됩니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션이 롤백되면 객체는 persistent로 복원되고 [`SessionEvents.deleted_to_persistent()`](../orm/events.md#sqlalchemy.orm.SessionEvents.deleted_to_persistent "sqlalchemy.orm.SessionEvents.deleted_to_persistent") 전환이 호출됩니다. 그렇지 않고 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션이 커밋되면 [`SessionEvents.deleted_to_detached()`](../orm/events.md#sqlalchemy.orm.SessionEvents.deleted_to_detached "sqlalchemy.orm.SessionEvents.deleted_to_detached") 전환이 호출됩니다.

또한 [`InstanceState.persistent`](../orm/internals.md#sqlalchemy.orm.InstanceState.persistent "sqlalchemy.orm.InstanceState.persistent") 접근자는 새 “deleted” 상태에 있는 객체에 대해 **더 이상 True를 반환하지 않습니다**. 대신 [`InstanceState.deleted`](../orm/internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 접근자가 이 새 상태를 안정적으로 보고하도록 개선되었습니다. 객체가 분리되면 [`InstanceState.deleted`](../orm/internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted")는 False를 반환하고 대신 [`InstanceState.detached`](../orm/internals.md#sqlalchemy.orm.InstanceState.detached "sqlalchemy.orm.InstanceState.detached") 접근자가 True가 됩니다. 객체가 현재 트랜잭션이나 이전 트랜잭션에서 삭제되었는지 판단하려면 [`InstanceState.was_deleted`](../orm/internals.md#sqlalchemy.orm.InstanceState.was_deleted "sqlalchemy.orm.InstanceState.was_deleted") 접근자를 사용하세요.

#### 강한 식별 맵이 사용 중단됨

새로운 전환 이벤트 시리즈의 동기 중 하나는 객체가 식별 맵에 들어오고 나가는 것을 누수 없이 추적할 수 있게 하여, 객체가 이 맵에 드나드는 것을 그대로 반영하는 “강한 참조”를 유지할 수 있게 하는 것이었습니다. 이 새로운 기능 덕분에 [`Session.weak_identity_map`](../orm/session_api.md#sqlalchemy.orm.Session.params.weak_identity_map "sqlalchemy.orm.Session") 매개변수와 해당 `StrongIdentityMap` 객체가 더 이상 필요하지 않습니다. 과거에는 “강한 참조” 동작이 유일하게 사용할 수 있는 동작이었고 많은 애플리케이션이 이 동작을 가정해 작성되었으므로, 이 옵션은 수년간 SQLAlchemy에 남아 있었습니다. 객체의 강한 참조 추적은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 고유 작업이 아니라 애플리케이션이 필요에 따라 구축하는 애플리케이션 수준 구문이어야 한다고 오래전부터 권장해 왔으며, 새 이벤트 모델로는 강한 식별 맵의 정확한 동작까지도 재현할 수 있습니다. 강한 식별 맵을 대체하는 방법을 보여 주는 새 레시피는 [Session의 참조 동작](../orm/session_state_management.md#session-referencing-behavior)를 참고하세요.

[#2677](https://www.sqlalchemy.org/trac/ticket/2677)

### 새로운 init_scalar() 이벤트가 ORM 수준에서 기본값을 가로챔

persistent가 아닌 객체에서 설정되지 않은 어트리뷰트에 처음 접근하면 ORM은 `None` 값을 만들어 냅니다:

```python
>>> obj = MyObj()
>>> obj.some_value
None
```

객체가 영속화되기 전에도 이 Python 내 값이 Core가 생성한 기본값에 해당하게 하려는 사용 사례가 있습니다. 이 사용 사례에 맞추기 위해 새 이벤트 [`AttributeEvents.init_scalar()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.init_scalar "sqlalchemy.orm.AttributeEvents.init_scalar")가 추가되었습니다. [어트리뷰트 계측](../orm/examples.md#examples-instrumentation)의 새 예제 `active_column_defaults.py`가 사용 예를 보여 주며, 그 효과는 다음과 같을 수 있습니다:

```python
>>> obj = MyObj()
>>> obj.some_value
"my default"
```

[#1311](https://www.sqlalchemy.org/trac/ticket/1311)

### “해시 불가능한” 타입에 관한 변경, ORM 행 중복 제거에 영향

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에는 개별 열 값과는 달리 ORM으로 매핑된 엔티티(예: 매핑된 전체 객체)를 하나 이상 포함하는 반환 행을 “중복 제거”하는 잘 알려진 동작이 있습니다. 이 동작의 주된 목적은, 조인 즉시 로딩에서 일반적으로 표현되는 중복 엔티티와 추가 열로 필터링할 목적으로 조인을 사용하는 경우를 수용하는 것을 포함해, 엔티티 처리가 식별 맵과 함께 원활하게 이루어지도록 하는 것입니다.

이 중복 제거는 행 안의 요소가 해시 가능한지에 의존합니다. [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY"), [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE"), [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 같은 PostgreSQL의 특수 타입이 도입되면서, 행 안의 타입이 해시 불가능해서 여기서 문제가 발생하는 경우가 이전보다 흔해졌습니다.

실제로 SQLAlchemy는 버전 0.8부터 “해시 불가능”으로 표시된 데이터 타입에 플래그를 포함해 왔지만, 이 플래그는 내장 타입에 일관되게 사용되지 않았습니다. [ARRAY와 JSON 타입이 이제 “해시 불가능”을 올바르게 지정](#change-3499-postgresql)에서 설명하는 것처럼 이 플래그는 이제 PostgreSQL의 모든 “구조적” 타입에 일관되게 설정됩니다.

[`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")은 타입을 알 수 없는 표현식을 가리키는 데 사용되므로, “해시 불가능” 플래그는 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType") 타입에도 설정됩니다.

`func`는 대부분의 경우 주어진 함수 이름에 대해 실제로 아무것도 알지 못하고, [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")은 `func`의 대부분의 사용에 적용되므로, **명시적 타입 지정을 적용하지 않는 한 func()을 사용하면 행 중복 제거가 비활성화되는 경우가 많습니다**. 다음 예제는 문자열 표현식에 적용한 `func.substr()`과 datetime 표현식에 적용한 `func.date()`를 보여 줍니다. 두 예제 모두 명시적 타입 지정을 적용하지 않으면 조인 즉시 로딩 때문에 중복 행을 반환합니다:

```python
result = (
    session.query(func.substr(A.some_thing, 0, 4), A).options(joinedload(A.bs)).all()
)

users = (
    session.query(
        func.date(User.date_created, "start of month").label("month"),
        User,
    )
    .options(joinedload(User.orders))
    .all()
)
```

위 예제에서 중복 제거를 유지하려면 다음과 같이 지정해야 합니다:

```python
result = (
    session.query(func.substr(A.some_thing, 0, 4, type_=String), A)
    .options(joinedload(A.bs))
    .all()
)

users = (
    session.query(
        func.date(User.date_created, "start of month", type_=DateTime).label("month"),
        User,
    )
    .options(joinedload(User.orders))
    .all()
)
```

또한 이른바 “해시 불가능한” 타입의 처리가 이전 릴리스와 약간 다릅니다. 내부적으로는 일반적인 매핑된 객체와 마찬가지로 `id()` 함수를 사용해 이러한 구조에서 “해시 값”을 얻습니다. 이는 객체에 카운터를 적용하던 이전 방식을 대체합니다.

[#3499](https://www.sqlalchemy.org/trac/ticket/3499)

### SQL 리터럴로 매핑된 클래스, 인스턴스를 전달하는 것에 대한 특정 검사 추가

타입 시스템에는 이제 리터럴 값으로 처리될 수 있는 컨텍스트에서 SQLAlchemy의 “검사 가능한” 객체를 전달하는 것에 대한 특정 검사가 있습니다. SQL 값으로 전달해도 되는 모든 SQLAlchemy 내장 객체(이미 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 인스턴스가 아닌 것)는 해당 객체에 대한 유효한 SQL 표현식을 제공하는 `__clause_element__()` 메서드를 포함합니다. 매핑된 클래스, 매퍼, 매핑된 인스턴스처럼 이를 제공하지 않는 SQLAlchemy 객체의 경우, DBAPI가 객체를 받아 나중에 실패하게 두지 않고 더 유익한 오류 메시지를 내보냅니다. 아래 예제에서는 문자열 기반 어트리뷰트 `User.name`을 문자열 값이 아니라 `User()`의 전체 인스턴스와 비교합니다:

```python
>>> some_user = User()
>>> q = s.query(User).filter(User.name == some_user)
sqlalchemy.exc.ArgumentError: Object <__main__.User object at 0x103167e90> is not legal as a SQL literal value
```

이제 `User.name == some_user` 비교가 이루어지는 즉시 예외가 발생합니다. 이전에는 위와 같은 비교가 DBAPI 실행 호출로 처리될 때에야 실패하는 SQL 표현식을 생성했습니다. 매핑된 `User` 객체가 결국 DBAPI에 거부되는 바인드 매개변수가 되었던 것입니다.

위 예제에서 표현식이 실패하는 이유는 `User.name`이 문자열 기반(예: 열 지향) 어트리뷰트이기 때문입니다. 이 변경은 별도로 처리되는, 다대일 관계 어트리뷰트를 객체와 비교하는 일반적인 경우에는 영향을 주지 *않습니다*:

```python
>>> # Address.user refers to the User mapper, so
>>> # this is of course still OK!
>>> q = s.query(Address).filter(Address.user == some_user)
```

[#3321](https://www.sqlalchemy.org/trac/ticket/3321)

### 새로운 Indexable ORM 확장

[Indexable](../orm/extensions/indexable.md#indexable-toplevel) 확장은 배열이나 JSON 필드처럼 “인덱싱 가능한” 데이터 타입의 특정 요소를 참조하는 어트리뷰트를 구성할 수 있게 하는 하이브리드 어트리뷰트 기능의 확장입니다:

```python
class Person(Base):
    __tablename__ = "person"

    id = Column(Integer, primary_key=True)
    data = Column(JSON)

    name = index_property("data", "name")
```

위에서 `name` 어트리뷰트는 JSON 열 `data`를 빈 딕셔너리로 초기화한 뒤 그 열에서 `"name"` 필드를 읽고 씁니다:

```python
>>> person = Person(name="foobar")
>>> person.name
foobar
```

이 확장은 어트리뷰트가 수정될 때 변경 이벤트도 트리거하므로, 이 변경을 추적하기 위해 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")를 사용할 필요가 없습니다.

더 보기

[Indexable](../orm/extensions/indexable.md#indexable-toplevel)

### 기본값보다 NULL의 명시적 영속화를 허용하는 새 옵션

[JSON “null”이 ORM 작업에서 예상대로 삽입되고, 존재하지 않을 때는 생략됨](#change-3514)의 일부로 PostgreSQL에 추가된 새로운 JSON-NULL 지원과 관련하여, 기본 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스가 이제 [`TypeEngine.evaluates_none()`](../core/type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none") 메서드를 지원합니다. 이 메서드는 어트리뷰트에 `None` 값을 명시적으로 설정한 경우, 열 수준 기본값을 사용하는 효과가 있는 INSERT 문에서의 열 생략 대신 NULL로 영속화할 수 있게 합니다. 이로써 어트리뷰트에 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")을 할당하는 기존의 객체 수준 기법을 매퍼 수준에서 구성할 수 있습니다.

더 보기

[기본값이 있는 열에 NULL 강제하기](../orm/persistence_techniques.md#session-forcing-null)

[#3250](https://www.sqlalchemy.org/trac/ticket/3250)

### 단일 테이블 상속 쿼리에 대한 추가 수정

1.0의 [from_self(), count()를 사용할 때 단일 테이블 상속 조건의 변경](migration_10.md#migration-3177)에 이어, 쿼리가 exists 같은 서브쿼리 표현식에 대한 것일 때 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 더 이상 “단일 상속” 조건을 부적절하게 추가하지 않습니다:

```python
class Widget(Base):
    __tablename__ = "widget"
    id = Column(Integer, primary_key=True)
    type = Column(String)
    data = Column(String)
    __mapper_args__ = {"polymorphic_on": type}

class FooWidget(Widget):
    __mapper_args__ = {"polymorphic_identity": "foo"}

q = session.query(FooWidget).filter(FooWidget.data == "bar").exists()

session.query(q).all()
```

다음을 생성합니다.

```sql
SELECT EXISTS (SELECT 1
FROM widget
WHERE widget.data = :data_1 AND widget.type IN (:type_1)) AS anon_1
```

안쪽의 IN 절은 FooWidget 객체로 제한하기 위해 적절합니다. 그러나 이전에는 IN 절이 서브쿼리 바깥에도 두 번째로 생성되었습니다.

[#3582](https://www.sqlalchemy.org/trac/ticket/3582)

### SAVEPOINT가 데이터베이스에 의해 취소될 때의 Session 상태 개선

MySQL에서 흔한 경우는 트랜잭션 안에서 교착 상태가 발생하면 SAVEPOINT가 취소되는 것입니다. 바깥쪽의, 세이브포인트가 아닌 트랜잭션이 계속 사용 가능한 상태로 남도록, 이 실패 모드를 조금 더 우아하게 처리하도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 수정되었습니다:

```python
s = Session()
s.begin_nested()

s.add(SomeObject())

try:
    # assume the flush fails, flush goes to rollback to the
    # savepoint and that also fails
    s.flush()
except Exception as err:
    print("Something broke, and our SAVEPOINT vanished too")

# this is the SAVEPOINT transaction, marked as
# DEACTIVE so the rollback() call succeeds
s.rollback()

# this is the outermost transaction, remains ACTIVE
# so rollback() or commit() can succeed
s.rollback()
```

이 문제는 [#2696](https://www.sqlalchemy.org/trac/ticket/2696)에서 이어지는 것으로, SAVEPOINT 예외가 우선하더라도 Python 2에서 실행할 때 원래 오류를 볼 수 있도록 경고를 내보냅니다. Python 3에서는 예외가 연쇄되므로 두 실패가 개별적으로 보고됩니다.

[#3680](https://www.sqlalchemy.org/trac/ticket/3680)

### “new instance X conflicts with persistent instance Y”라는 잘못된 플러시 오류 수정

[`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드는 이제 롤백된 트랜잭션 안에서 데이터베이스에 INSERT된 객체, 예를 들어 pending에서 persistent로 이동한 객체를 제거하는 역할을 합니다. 이러한 상태 변경을 하는 객체는 약한 참조 컬렉션에서 추적되며, 객체가 그 컬렉션에서 가비지 컬렉션되면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 그 객체를 신경 쓰지 않습니다(그렇지 않으면 한 트랜잭션에서 새 객체를 많이 삽입하는 작업에 맞게 확장되지 않을 것입니다). 그러나 롤백이 일어나기 전에 애플리케이션이 트랜잭션 안에서 가비지 컬렉션된 동일한 행을 다시 로드하면 문제가 발생합니다. 이 객체에 대한 강한 참조가 다음 트랜잭션까지 남아 있으면, 이 객체가 삽입되지 않았으므로 제거되어야 한다는 사실이 사라지고 플러시가 잘못된 오류를 발생시킵니다:

```python
from sqlalchemy import Column, create_engine
from sqlalchemy.orm import Session
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

e = create_engine("sqlite://", echo=True)
Base.metadata.create_all(e)

s = Session(e)

# persist an object
s.add(A(id=1))
s.flush()

# rollback buffer loses reference to A

# load it again, rollback buffer knows nothing
# about it
a1 = s.query(A).first()

# roll back the transaction; all state is expired but the
# "a1" reference remains
s.rollback()

# previous "a1" conflicts with the new one because we aren't
# checking that it never got committed
s.add(A(id=1))
s.commit()
```

위 프로그램은 다음 오류를 발생시킵니다.

```text
FlushError: New instance <User at 0x7f0287eca4d0> with identity key
(<class 'test.orm.test_transaction.User'>, ('u1',)) conflicts
with persistent instance <User at 0x7f02889c70d0>
```

버그는 위 예외가 발생할 때 작업 단위가 원래 객체를 살아 있는 행으로 가정하고 작업한다는 것입니다. 실제로는 객체가 만료되었고, 테스트해 보면 사라진 것이 드러납니다. 수정된 버전은 이제 이 조건을 테스트하므로 SQL 로그에서 다음을 볼 수 있습니다.

```sql
BEGIN (implicit)

INSERT INTO a (id) VALUES (?)
(1,)

SELECT a.id AS a_id FROM a LIMIT ? OFFSET ?
(1, 0)

ROLLBACK

BEGIN (implicit)

SELECT a.id AS a_id FROM a WHERE a.id = ?
(1,)

INSERT INTO a (id) VALUES (?)
(1,)

COMMIT
```

위에서 작업 단위는 이제 충돌로 보고하려던 행에 대해 SELECT를 수행하고, 그 행이 존재하지 않음을 확인한 뒤 정상적으로 진행합니다. 이 SELECT의 비용은 어차피 예외를 잘못 발생시켰을 경우에만 발생합니다.

[#3677](https://www.sqlalchemy.org/trac/ticket/3677)

### 조인 상속 매핑을 위한 passive_deletes 기능

이제 조인 테이블 상속 매핑에서 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")의 결과로 DELETE를 진행할 때, 서브클래스 테이블이 아니라 기본 테이블에 대해서만 DELETE를 내보내고, 구성된 외래 키에 대해 구성된 ON DELETE CASCADE가 일어나도록 할 수 있습니다. 이는 `mapper.passive_deletes` 옵션을 사용해 구성합니다:

```python
from sqlalchemy import Column, Integer, String, ForeignKey, create_engine
from sqlalchemy.orm import Session
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column("id", Integer, primary_key=True)
    type = Column(String)

    __mapper_args__ = {
        "polymorphic_on": type,
        "polymorphic_identity": "a",
        "passive_deletes": True,
    }

class B(A):
    __tablename__ = "b"
    b_table_id = Column("b_table_id", Integer, primary_key=True)
    bid = Column("bid", Integer, ForeignKey("a.id", ondelete="CASCADE"))
    data = Column("data", String)

    __mapper_args__ = {"polymorphic_identity": "b"}
```

위 매핑에서 `mapper.passive_deletes` 옵션은 기본 매퍼에 구성되어 있으며, 이 옵션이 설정된 매퍼의 자손인 모든 비기본 매퍼에 적용됩니다. `B` 타입 객체의 DELETE는 더 이상 로드되지 않은 경우 `b_table_id`의 기본 키 값을 가져올 필요가 없으며, 테이블 자체에 대한 DELETE 문을 내보낼 필요도 없습니다:

```python
session.delete(some_b)
session.commit()
```

다음과 같은 SQL을 내보냅니다.

```sql
DELETE FROM a WHERE a.id = %(id)s
-- {'id': 1}
COMMIT
```

언제나 그렇듯, 대상 데이터베이스는 ON DELETE CASCADE가 활성화된 외래 키 지원을 갖추고 있어야 합니다.

[#2349](https://www.sqlalchemy.org/trac/ticket/2349)

### 구체 상속 서브클래스에 적용할 때 같은 이름의 backref가 오류를 발생시키지 않음

다음 매핑은 항상 문제없이 가능했습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    b = relationship("B", foreign_keys="B.a_id", backref="a")

class A1(A):
    __tablename__ = "a1"
    id = Column(Integer, primary_key=True)
    b = relationship("B", foreign_keys="B.a1_id", backref="a1")
    __mapper_args__ = {"concrete": True}

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)

    a_id = Column(ForeignKey("a.id"))
    a1_id = Column(ForeignKey("a1.id"))
```

위에서 클래스 `A`와 클래스 `A1`에 `b`라는 이름의 관계가 있지만, 클래스 `A1`이 “concrete”로 표시되어 있으므로 충돌 경고나 오류가 발생하지 않습니다.

그러나 관계를 반대로 구성하면 오류가 발생했습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

class A1(A):
    __tablename__ = "a1"
    id = Column(Integer, primary_key=True)
    __mapper_args__ = {"concrete": True}

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)

    a_id = Column(ForeignKey("a.id"))
    a1_id = Column(ForeignKey("a1.id"))

    a = relationship("A", backref="b")
    a1 = relationship("A1", backref="b")
```

이 수정은 오류가 발생하지 않도록 backref 기능을 개선하고, 교체되는 어트리뷰트에 대한 경고를 우회하도록 매퍼 로직 안에 추가 검사를 넣습니다.

[#3630](https://www.sqlalchemy.org/trac/ticket/3630)

### 상속 매퍼에서 같은 이름의 관계가 더 이상 경고하지 않음

상속 시나리오에서 두 매퍼를 만들 때 둘 다에 같은 이름의 관계를 배치하면 “relationship ‘<name>’ on mapper <name> supersedes the same relationship on inherited mapper ‘<name>’; this can cause dependency issues during flush”라는 경고가 발생했습니다. 예는 다음과 같습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    bs = relationship("B")

class ASub(A):
    __tablename__ = "a_sub"
    id = Column(Integer, ForeignKey("a.id"), primary_key=True)
    bs = relationship("B")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
```

이 경고는 2007년의 0.4 시리즈로 거슬러 올라가며, 이후 완전히 다시 작성된 작업 단위 코드 버전에 근거합니다. 현재 기본 클래스와 자손 클래스에 같은 이름의 관계를 배치하는 것에 대해 알려진 문제가 없으므로 경고를 해제했습니다. 다만 이 경고 때문에 이 사용 사례는 실제 사용에서 널리 쓰이지 않을 가능성이 큽니다. 이 사용 사례에 대한 기본적인 테스트 지원이 추가되었지만, 이 패턴과 관련된 새로운 문제가 발견될 가능성이 있습니다.

버전 1.1.0b3에 추가.

[#3749](https://www.sqlalchemy.org/trac/ticket/3749)

### 하이브리드 프로퍼티와 메서드가 이제 docstring과 .info를 전파

하이브리드 메서드나 프로퍼티는 이제 원래 docstring에 있는 `__doc__` 값을 반영합니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

    name = Column(String)

    @hybrid_property
    def some_name(self):
        """The name field"""
        return self.name
```

위의 `A.some_name.__doc__` 값이 이제 반영됩니다:

```python
>>> A.some_name.__doc__
The name field
```

그러나 이를 실현하기 위해 하이브리드 프로퍼티의 동작 방식은 반드시 더 복잡해집니다. 이전에는 하이브리드의 클래스 수준 접근자가 단순한 통과 역할이었으므로 다음 테스트가 성공했습니다:

```python
>>> assert A.name is A.some_name
```

이 변경으로 `A.some_name`이 반환하는 표현식은 자체 `QueryableAttribute` 래퍼 안에 감싸입니다:

```python
>>> A.some_name
<sqlalchemy.orm.attributes.hybrid_propertyProxy object at 0x7fde03888230>
```

[사용자 정의 값 객체](https://techspot.zzzeek.org/2011/10/21/hybrids-and-value-agnostic-types/) 레시피 같은 정교한 체계를 포함해 이 래퍼가 올바르게 동작하는지 확인하기 위해 많은 테스트를 했지만, 사용자에게 다른 회귀가 발생하지 않는지 계속 지켜볼 것입니다.

이 변경의 일부로 `hybrid_property.info` 컬렉션도 이제 하위 표현식이 아니라 하이브리드 디스크립터 자체에서 전파됩니다. 즉, `A.some_name.info`에 접근하면 이제 `inspect(A).all_orm_descriptors['some_name'].info`에서 얻는 것과 같은 딕셔너리를 반환합니다:

```python
>>> A.some_name.info["foo"] = "bar"
>>> from sqlalchemy import inspect
>>> inspect(A).all_orm_descriptors["some_name"].info
{'foo': 'bar'}
```

이 `.info` 딕셔너리는 하이브리드 디스크립터가 직접 프록시할 수 있는 매핑된 어트리뷰트의 딕셔너리와 **별개**입니다. 이는 1.0에서 바뀐 동작입니다. 래퍼는 여전히 `QueryableAttribute.property`와 `QueryableAttribute.class_` 같은, 반영된 어트리뷰트의 다른 유용한 어트리뷰트를 프록시합니다.

[#3653](https://www.sqlalchemy.org/trac/ticket/3653)

### Session.merge가 pending 충돌을 persistent와 동일하게 해결

[`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 메서드는 이제 INSERT를 내보내기 전에 기본 키의 고유성을 유지하기 위해 그래프 안에 주어진 객체의 식별자를 추적합니다. 동일한 식별자의 중복 객체를 만나면 객체를 만나는 대로 기본 키가 아닌 어트리뷰트가 **덮어써지며**, 이는 본질적으로 비결정적입니다. 이 동작은 persistent 객체, 즉 이미 기본 키로 데이터베이스에 존재하는 객체가 이미 처리되는 방식과 일치하므로 내부적으로 더 일관됩니다.

다음과 같을 때:

```python
u1 = User(id=7, name="x")
u1.orders = [
    Order(description="o1", address=Address(id=1, email_address="a")),
    Order(description="o2", address=Address(id=1, email_address="b")),
    Order(description="o3", address=Address(id=1, email_address="c")),
]

sess = Session()
sess.merge(u1)
```

위에서 `User` 객체를 세 개의 새 `Order` 객체와 병합하며, 각 객체는 서로 다른 `Address` 객체를 참조하지만 각각에 같은 기본 키가 지정됩니다. [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 현재 동작은 식별 맵에서 이 `Address` 객체를 찾아 그것을 대상으로 사용하는 것입니다. 객체가 존재하면, 즉 데이터베이스에 기본 키 “1”인 `Address` 행이 이미 있으면, `Address`의 `email_address` 필드가 세 번, 이 경우 a, b, 마지막으로 c 값으로 덮어써지는 것을 볼 수 있습니다.

그러나 기본 키 “1”에 대한 `Address` 행이 존재하지 않으면 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 대신 세 개의 별도 `Address` 인스턴스를 생성하고, INSERT 시 기본 키 충돌이 발생했습니다. 새 동작에서는 이러한 `Address` 객체에 제안된 기본 키를 별도의 딕셔너리에서 추적하여, 제안된 세 `Address` 객체의 상태를 삽입될 하나의 `Address` 객체에 병합합니다.

원래 사례에서 단일 병합 트리에 충돌하는 데이터가 있다는 어떤 경고를 내보내는 것이 더 나았을 수도 있지만, 값의 비결정적 병합은 persistent 사례에서 수년간의 동작이었으며, 이제 pending 사례도 이에 맞춥니다. 충돌하는 값에 대해 경고하는 기능은 두 경우 모두에서 여전히 실현 가능할 수 있지만, 병합 중에 각 열 값을 비교해야 하므로 상당한 성능 오버헤드가 추가됩니다.

[#3601](https://www.sqlalchemy.org/trac/ticket/3601)

### 사용자가 시작한 외래 키 조작이 있는 다대일 객체 이동과 관련된 수정

한 객체에 대한 다대일 참조를 다른 객체로 교체하는 동작 방식과 관련된 버그가 수정되었습니다. 어트리뷰트 작업 중에 이전에 참조하던 객체를 찾을 때, 이제 현재 외래 키 값이 아니라 데이터베이스에 커밋된 외래 키 값을 사용합니다. 이 수정의 주된 효과는 외래 키 어트리뷰트를 미리 수동으로 새 값으로 옮겨 놓았더라도, 다대일 변경이 이루어질 때 컬렉션을 향한 backref 이벤트가 더 정확하게 발생한다는 것입니다. `Parent`와 `SomeClass` 클래스의 매핑이 있고, `SomeClass.parent`는 `Parent`를 참조하고 `Parent.items`는 `SomeClass` 객체의 컬렉션을 참조한다고 가정합시다:

```python
some_object = SomeClass()
session.add(some_object)
some_object.parent_id = some_parent.id
some_object.parent = some_parent
```

위에서 pending 객체 `some_object`를 만들고, 그것을 참조하도록 외래 키를 `Parent` 쪽으로 조작한 *다음* 실제로 관계를 설정했습니다. 버그 수정 전에는 backref가 발생하지 않았습니다:

```python
# before the fix
assert some_object not in some_parent.items
```

이제 수정된 동작에서는 `some_object.parent`의 이전 값을 찾을 때 수동으로 설정된 부모 ID를 무시하고 데이터베이스에 커밋된 값을 찾습니다. 이 경우 객체가 pending이므로 값은 None이며, 이벤트 시스템은 `some_object.parent`를 실질적인 변경으로 기록합니다:

```python
# after the fix, backref fired off for some_object.parent = some_parent
assert some_object in some_parent.items
```

관계가 관리하는 외래 키 어트리뷰트를 조작하는 것은 권장되지 않지만, 이 사용 사례에 대한 제한적인 지원이 있습니다. 로드가 진행될 수 있도록 외래 키를 조작하는 애플리케이션은 흔히 [`Session.enable_relationship_loading()`](../orm/session_api.md#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")과 `RelationshipProperty.load_on_pending` 기능을 사용하며, 이는 영속화되지 않은 메모리 내 외래 키 값을 기반으로 관계가 지연 로딩을 내보내게 합니다. 이 기능들을 사용하든 사용하지 않든 이제 이 동작 개선이 드러납니다.

[#3708](https://www.sqlalchemy.org/trac/ticket/3708)

### 다형성 엔티티에 대한 Query.correlate 메서드 개선

최근 SQLAlchemy 버전에서는 많은 형태의 “다형성” 쿼리가 생성하는 SQL이 예전보다 더 “평탄한” 형태를 띠며, 여러 테이블의 JOIN이 더 이상 무조건 서브쿼리로 묶이지 않습니다. 이를 수용하기 위해 [`Query.correlate()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.correlate "sqlalchemy.orm.Query.correlate") 메서드는 이제 그러한 다형성 selectable에서 개별 테이블을 추출하고 이들이 모두 서브쿼리의 “상관 대상”에 포함되도록 합니다. 매핑 문서의 `Person/Manager/Engineer->Company` 설정에서 with_polymorphic을 사용한다고 가정하면:

```python
sess.query(Person.name).filter(
    sess.query(Company.name)
    .filter(Company.company_id == Person.company_id)
    .correlate(Person)
    .as_scalar()
    == "Elbonia, Inc."
)
```

위 쿼리는 이제 다음을 생성합니다.

```sql
SELECT people.name AS people_name
FROM people
LEFT OUTER JOIN engineers ON people.person_id = engineers.person_id
LEFT OUTER JOIN managers ON people.person_id = managers.person_id
WHERE (SELECT companies.name
FROM companies
WHERE companies.company_id = people.company_id) = ?
```

수정 전에는 `correlate(Person)` 호출이 의도치 않게 `Person`, `Engineer`, `Manager`의 조인을 하나의 단위로 상관시키려 하여 `Person`이 상관되지 않았습니다.

```sql
-- old, incorrect query
SELECT people.name AS people_name
FROM people
LEFT OUTER JOIN engineers ON people.person_id = engineers.person_id
LEFT OUTER JOIN managers ON people.person_id = managers.person_id
WHERE (SELECT companies.name
FROM companies, people
WHERE companies.company_id = people.company_id) = ?
```

다형성 매핑에 대해 상관 서브쿼리를 사용하는 것에는 여전히 다듬어지지 않은 부분이 있습니다. 예를 들어 `Person`이 이른바 “구체 다형성 union” 쿼리에 다형적으로 연결되어 있으면, 위 서브쿼리가 이 서브쿼리를 올바르게 참조하지 못할 수 있습니다. 모든 경우에 “다형성” 엔티티를 완전히 참조하는 방법은 먼저 그 엔티티에서 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 만드는 것입니다:

```python
# works with all SQLAlchemy versions and all types of polymorphic
# aliasing.

paliased = aliased(Person)
sess.query(paliased.name).filter(
    sess.query(Company.name)
    .filter(Company.company_id == paliased.company_id)
    .correlate(paliased)
    .as_scalar()
    == "Elbonia, Inc."
)
```

[`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문은 “다형성 selectable”이 서브쿼리로 감싸이는 것을 보장합니다. 상관 서브쿼리에서 이를 명시적으로 참조하면 다형성 형태가 올바르게 사용됩니다.

[#3662](https://www.sqlalchemy.org/trac/ticket/3662)

### Query의 문자열화가 올바른 방언을 위해 Session을 참조

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 `str()`을 호출하면, 데이터베이스로 전달될 SQL을 렌더링하기 위해 사용할 올바른 “바인드”를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 찾습니다. 특히 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 적절한 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연결되어 있다면, 방언별 SQL 구문을 참조하는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 렌더링할 수 있습니다. 이전에는 이 동작이 매핑이 연결된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 자체가 대상 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 바인딩된 경우에만 적용되었습니다.

기반 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 모두 바인딩된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연결되어 있지 않으면 “기본” 방언으로 폴백하여 SQL 문자열을 생성합니다.

더 보기

[방언 없이 Core SQL 구문을 “친화적”으로 문자열화](#change-3631)

[#3081](https://www.sqlalchemy.org/trac/ticket/3081)

### 같은 엔티티가 한 행에 여러 번 존재하는 경우의 조인 즉시 로딩

엔티티가 해당 어트리뷰트를 포함하지 않는 다른 “경로”의 행에서 이미 로드되었더라도, 조인 즉시 로딩을 통해 어트리뷰트가 로드되도록 하는 수정이 이루어졌습니다. 이는 재현하기 어려운 깊은 사용 사례이지만, 일반적인 아이디어는 다음과 같습니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    b_id = Column(ForeignKey("b.id"))
    c_id = Column(ForeignKey("c.id"))

    b = relationship("B")
    c = relationship("C")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    c_id = Column(ForeignKey("c.id"))

    c = relationship("C")

class C(Base):
    __tablename__ = "c"
    id = Column(Integer, primary_key=True)
    d_id = Column(ForeignKey("d.id"))
    d = relationship("D")

class D(Base):
    __tablename__ = "d"
    id = Column(Integer, primary_key=True)

c_alias_1 = aliased(C)
c_alias_2 = aliased(C)

q = s.query(A)
q = q.join(A.b).join(c_alias_1, B.c).join(c_alias_1.d)
q = q.options(
    contains_eager(A.b).contains_eager(B.c, alias=c_alias_1).contains_eager(C.d)
)
q = q.join(c_alias_2, A.c)
q = q.options(contains_eager(A.c, alias=c_alias_2))
```

위 쿼리는 다음과 같은 SQL을 내보냅니다.

```sql
SELECT
    d.id AS d_id,
    c_1.id AS c_1_id, c_1.d_id AS c_1_d_id,
    b.id AS b_id, b.c_id AS b_c_id,
    c_2.id AS c_2_id, c_2.d_id AS c_2_d_id,
    a.id AS a_id, a.b_id AS a_b_id, a.c_id AS a_c_id
FROM
    a
    JOIN b ON b.id = a.b_id
    JOIN c AS c_1 ON c_1.id = b.c_id
    JOIN d ON d.id = c_1.d_id
    JOIN c AS c_2 ON c_2.id = a.c_id
```

`c` 테이블이 두 번 선택되는 것을 볼 수 있습니다. 한 번은 `A.b.c -> c_alias_1`의 컨텍스트에서, 다른 한 번은 `A.c -> c_alias_2`의 컨텍스트에서입니다. 또한 단일 행의 `C` 식별자가 `c_alias_1`과 `c_alias_2` 모두에서 **같을** 가능성이 충분히 있으며, 이는 한 행의 두 열 집합이 식별 맵에 새 객체를 하나만 추가하게 된다는 의미입니다.

위 쿼리 옵션은 `c_alias_1`의 컨텍스트에서만 `C.d` 어트리뷰트를 로드하도록 요구하고 `c_alias_2`에서는 요구하지 않습니다. 따라서 식별 맵에서 최종적으로 얻는 `C` 객체에 `C.d` 어트리뷰트가 로드되어 있는지는 매핑이 순회되는 방식에 달려 있으며, 이는 완전히 무작위는 아니지만 본질적으로 비결정적입니다. 수정 내용은, 둘 다 같은 식별자를 참조하는 단일 행에서 `c_alias_1`의 로더가 `c_alias_2`의 로더보다 나중에 처리되더라도 `C.d` 요소가 여전히 로드된다는 것입니다. 이전에는 로더가 다른 경로를 통해 이미 로드된 엔티티의 로드를 수정하려 하지 않았습니다. 엔티티에 먼저 도달하는 로더는 항상 비결정적이었으므로, 이 수정은 일부 상황에서는 동작 변경으로 감지될 수 있고 다른 상황에서는 그렇지 않을 수 있습니다.

이 수정에는 “한 엔티티에 대한 여러 경로” 사례의 두 가지 변형에 대한 테스트가 포함되며, 이런 성격의 다른 모든 시나리오도 다룰 수 있기를 바랍니다.

[#3431](https://www.sqlalchemy.org/trac/ticket/3431)

### 변경 추적 확장에 새로운 MutableList와 MutableSet 도우미 추가

기존 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 도우미를 보완하기 위해 [변경 추적](../orm/extensions/mutable.md#mutable-toplevel) 확장에 새 도우미 클래스 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")와 [`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")이 추가되었습니다.

[#3297](https://www.sqlalchemy.org/trac/ticket/3297)

### 새로운 “raise” / “raise_on_sql” 로더 전략

일련의 객체를 로드한 뒤 원하지 않는 지연 로딩이 일어나지 않도록 하는 사용 사례를 돕기 위해, 새 “lazy=’raise‘“와 “lazy=’raise_on_sql’” 전략 및 해당 로더 옵션 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 관계 어트리뷰트에 적용할 수 있습니다. 그러면 즉시 로드되지 않은 어트리뷰트를 읽기 위해 접근할 때 `InvalidRequestError`가 발생합니다. 두 변형은 None만 반환하거나 식별 맵에서 가져오는 것까지 포함해 모든 종류의 지연 로딩을 검사하거나:

```python
>>> from sqlalchemy.orm import raiseload
>>> a1 = s.query(A).options(raiseload(A.some_b)).first()
>>> a1.some_b
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'A.some_b' is not available due to lazy='raise'
```

SQL을 내보내게 될 지연 로딩만 검사합니다:

```python
>>> from sqlalchemy.orm import raiseload
>>> a1 = s.query(A).options(raiseload(A.some_b, sql_only=True)).first()
>>> a1.some_b
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'A.bs' is not available due to lazy='raise_on_sql'
```

[#3512](https://www.sqlalchemy.org/trac/ticket/3512)

### Mapper.order_by 사용 중단

SQLAlchemy의 맨 처음 버전부터 있던 이 오래된 매개변수는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 공개 쿼리 구조로 내세웠던 ORM 원래 설계의 일부였습니다. 이 역할은 오래전에 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체로 대체되었으며, 여기서는 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 사용해 SELECT 문, 엔티티, SQL 표현식의 모든 조합에서 일관되게 동작하는 방식으로 결과의 순서를 나타냅니다. 쿼리가 union으로 결합되는 경우처럼 [`Mapper.order_by`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.order_by "sqlalchemy.orm.Mapper")가 예상대로 동작하지 않거나 무엇을 예상해야 하는지 분명하지 않은 영역이 많으며, 이런 경우는 지원되지 않습니다.

[#3394](https://www.sqlalchemy.org/trac/ticket/3394)

## 새 기능 및 개선 - Core

### 엔진이 이제 BaseException에 대해 연결을 무효화하고 오류 핸들러를 실행

버전 1.1에 추가: 이 변경은 1.1 최종 버전 직전에 1.1 시리즈에 뒤늦게 추가된 것으로, 1.1 베타 릴리스에는 없습니다.

Python `BaseException` 클래스는 `Exception`보다 아래에 있지만 `KeyboardInterrupt`, `SystemExit`, 특히 eventlet과 gevent가 사용하는 `GreenletExit` 예외 같은 시스템 수준 예외의 식별 가능한 기반입니다. 이제 이 예외 클래스는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 예외 처리 루틴에서 가로채며, `ConnectionEvents.handle_error()` 이벤트에 의한 처리도 포함됩니다. `Exception`의 서브클래스가 아닌 시스템 수준 예외의 경우 작업이 중단되었고 연결이 사용할 수 없는 상태일 수 있다고 가정하므로, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 이제 기본적으로 **무효화**됩니다. 이 변경의 주된 대상은 MySQL 드라이버이지만 모든 DBAPI에 적용됩니다.

무효화되면 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 사용하는 즉각적인 DBAPI 연결은 폐기되며, 예외 발생 이후에도 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 계속 사용되고 있으면 다음 사용 시 이후 작업에 새 DBAPI 연결을 사용합니다. 그러나 진행 중이던 트랜잭션의 상태는 손실되므로, 해당하는 경우 이 재사용을 진행하기 전에 적절한 `.rollback()` 메서드를 호출해야 합니다.

이 변경의 필요성은, 연결이 작업을 수행하는 도중에 이러한 예외가 발생할 때 pymysql이나 mysqlclient / MySQL-Python 연결이 손상된 상태로 바뀌는 것을 간단히 재현함으로써 확인할 수 있었습니다. 그 연결은 이후 연결 풀로 반환되어 다음 사용 시 실패하거나, 풀에 반환되기 전이라도 예외를 잡을 때 `.rollback()`을 호출하는 컨텍스트 관리자에서 이차적인 실패를 일으켰습니다. 이 동작은 greenlet이 종료되는 greenlet 환경에서 실행하거나 프로그램을 완전히 종료하지 않고 `KeyboardInterrupt` 예외를 처리하는 경우에, MySQL 오류 “commands out of sync”와, MySQL 드라이버가 `cursor.description`을 올바르게 보고하지 못할 때 발생할 수 있는 `ResourceClosedError`의 발생을 줄일 것으로 기대됩니다.

이 동작은 백엔드 데이터베이스 자체가 종료되거나 재시작되었다고 가정하지 않는다는 점에서 일반적인 자동 무효화 기능과 구별됩니다. 일반적인 DBAPI 연결 끊김 예외의 경우와 달리 전체 연결 풀을 재활용하지 않습니다.

이 변경은 **현재 ``KeyboardInterrupt``나 ``GreenletExit``를 가로채고 같은 트랜잭션 안에서 계속 작업하려는 애플리케이션**을 제외한 모든 사용자에게 순이익이 되어야 합니다. 그러한 작업은 psycopg2처럼 `KeyboardInterrupt`의 영향을 받지 않는 것으로 보이는 다른 DBAPI에서는 이론적으로 가능합니다. 이러한 DBAPI의 경우 다음 우회 방법으로 특정 예외에 대해 연결이 재활용되지 않게 할 수 있습니다:

```python
engine = create_engine("postgresql+psycopg2://")

@event.listens_for(engine, "handle_error")
def cancel_disconnect(ctx):
    if isinstance(ctx.original_exception, KeyboardInterrupt):
        ctx.is_disconnect = False
```

[#3803](https://www.sqlalchemy.org/trac/ticket/3803)

### INSERT, UPDATE, DELETE에 대한 CTE 지원

가장 널리 요청된 기능 중 하나인 INSERT, UPDATE, DELETE와 함께 동작하는 공통 테이블 표현식(CTE) 지원이 이제 구현되었습니다. INSERT/UPDATE/DELETE는 SQL 맨 위에 명시된 WITH 절에서 데이터를 가져올 수 있고, 더 큰 문의 컨텍스트에서 그 자체가 CTE로 사용될 수도 있습니다.

이 변경의 일부로, CTE를 포함하는 INSERT from SELECT는 이제 1.0에서처럼 SELECT 문 안에 CTE를 중첩하지 않고 전체 문의 맨 위에 렌더링합니다.

다음은 UPDATE, INSERT, SELECT를 모두 하나의 문으로 렌더링하는 예입니다.

```pycon+sql
>>> from sqlalchemy import table, column, select, literal, exists
>>> orders = table(
...     "orders",
...     column("region"),
...     column("amount"),
...     column("product"),
...     column("quantity"),
... )
>>>
>>> upsert = (
...     orders.update()
...     .where(orders.c.region == "Region1")
...     .values(amount=1.0, product="Product1", quantity=1)
...     .returning(*(orders.c._all_columns))
...     .cte("upsert")
... )
>>>
>>> insert = orders.insert().from_select(
...     orders.c.keys(),
...     select([literal("Region1"), literal(1.0), literal("Product1"), literal(1)]).where(
...         ~exists(upsert.select())
...     ),
... )
>>>
>>> print(insert)  # Note: formatting added for clarity
WITH upsert AS
(UPDATE orders SET amount=:amount, product=:product, quantity=:quantity
 WHERE orders.region = :region_1
 RETURNING orders.region, orders.amount, orders.product, orders.quantity
)
INSERT INTO orders (region, amount, product, quantity)
SELECT
    :param_1 AS anon_1, :param_2 AS anon_2,
    :param_3 AS anon_3, :param_4 AS anon_4
WHERE NOT (
    EXISTS (
        SELECT upsert.region, upsert.amount,
               upsert.product, upsert.quantity
        FROM upsert))
```

[#2551](https://www.sqlalchemy.org/trac/ticket/2551)

### 윈도 함수 안의 RANGE와 ROWS 지정 지원

새 [`over.range_`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over")와 [`over.rows`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over") 매개변수로 윈도 함수에 RANGE와 ROWS 표현식을 사용할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import func

>>> print(func.row_number().over(order_by="x", range_=(-5, 10)))
row_number() OVER (ORDER BY x RANGE BETWEEN :param_1 PRECEDING AND :param_2 FOLLOWING)
>>> print(func.row_number().over(order_by="x", rows=(None, 0)))
row_number() OVER (ORDER BY x ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
>>> print(func.row_number().over(order_by="x", range_=(-2, None)))
row_number() OVER (ORDER BY x RANGE BETWEEN :param_1 PRECEDING AND UNBOUNDED FOLLOWING)
```

[`over.range_`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over")와 [`over.rows`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over")는 2-튜플로 지정하며, 음수와 양수 값은 특정 범위를, 0은 “CURRENT ROW”를, None은 UNBOUNDED를 나타냅니다.

더 보기

[윈도 함수 사용하기](../tutorial/data_select.md#tutorial-window-functions)

[#3049](https://www.sqlalchemy.org/trac/ticket/3049)

### SQL LATERAL 키워드 지원

LATERAL 키워드는 현재 PostgreSQL 9.3 이상에서만 지원되는 것으로 알려져 있지만, SQL 표준의 일부이므로 이 키워드에 대한 지원이 Core에 추가되었습니다. [`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral")의 구현은 LATERAL 키워드를 렌더링하는 것 이상의 특수 로직을 사용하여, selectable과 같은 FROM 절에서 파생된 테이블의 상관, 즉 lateral 상관을 허용합니다.

```pycon+sql
>>> from sqlalchemy import table, column, select, true
>>> people = table("people", column("people_id"), column("age"), column("name"))
>>> books = table("books", column("book_id"), column("owner_id"))
>>> subq = (
...     select([books.c.book_id])
...     .where(books.c.owner_id == people.c.people_id)
...     .lateral("book_subq")
... )
>>> print(select([people]).select_from(people.join(subq, true())))
SELECT people.people_id, people.age, people.name
FROM people JOIN LATERAL (SELECT books.book_id AS book_id
FROM books WHERE books.owner_id = people.people_id)
AS book_subq ON true
```

더 보기

[LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation)

[`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral")

[`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral")

[#2857](https://www.sqlalchemy.org/trac/ticket/2857)

### TABLESAMPLE 지원

SQL 표준 TABLESAMPLE은 별칭과 비슷한 [`TableSample`](../core/selectable.md#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 구문을 반환하는 [`FromClause.tablesample()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드를 사용해 렌더링할 수 있습니다:

```python
from sqlalchemy import func

selectable = people.tablesample(func.bernoulli(1), name="alias", seed=func.random())
stmt = select([selectable.c.people_id])
```

`people`에 `people_id` 열이 있다고 가정하면 위 문은 다음과 같이 렌더링됩니다.

```sql
SELECT alias.people_id FROM
people AS alias TABLESAMPLE bernoulli(:bernoulli_1)
REPEATABLE (random())
```

[#3718](https://www.sqlalchemy.org/trac/ticket/3718)

### 복합 기본 키 열에 대해 `.autoincrement` 지시문이 더 이상 암시적으로 활성화되지 않음

SQLAlchemy에는 항상 단일 열 정수 기본 키에 대해 백엔드 데이터베이스의 “자동 증가” 기능을 활성화하는 편의 기능이 있었습니다. 여기서 “자동 증가”란, 데이터베이스 열이 PostgreSQL의 SERIAL 키워드나 MySQL의 AUTO_INCREMENT처럼 자동 증가하는 정수 식별자를 나타내기 위해 데이터베이스가 제공하는 DDL 지시문을 포함하고, 추가로 방언이 해당 백엔드에 적합한 기법을 사용해 [`Table.insert()`](../core/metadata.md#sqlalchemy.schema.Table.insert "sqlalchemy.schema.Table.insert") 구문의 실행에서 생성된 이 값들을 받는다는 의미입니다.

달라진 점은 이 기능이 *복합* 기본 키에 대해 더 이상 자동으로 켜지지 않는다는 것입니다. 이전에는 다음과 같은 테이블 정의가:

```python
Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True),
)
```

단지 기본 키 열 목록의 첫 번째라는 이유로 `'x'` 열에 “자동 증가” 의미가 적용되었습니다. 이를 비활성화하려면 모든 열에서 `autoincrement`를 꺼야 했습니다:

```python
# old way
Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True, autoincrement=False),
    Column("y", Integer, primary_key=True, autoincrement=False),
)
```

새 동작에서는 열에 `autoincrement=True`로 명시적으로 표시하지 않는 한 복합 기본 키에 자동 증가 의미가 없습니다:

```python
# column 'y' will be SERIAL/AUTO_INCREMENT/ auto-generating
Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True, autoincrement=True),
)
```

하위 호환되지 않을 수 있는 일부 시나리오를 예상해, [`Table.insert()`](../core/metadata.md#sqlalchemy.schema.Table.insert "sqlalchemy.schema.Table.insert") 구문은 자동 증가가 설정되지 않은 복합 기본 키 열에서 누락된 기본 키 값을 더 철저하게 검사합니다. 다음과 같은 테이블이 있을 때:

```python
Table(
    "b",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True),
)
```

이 테이블에 대해 값 없이 INSERT를 내보내면 다음 경고가 발생합니다.

```text
SAWarning: Column 'b.x' is marked as a member of the primary
key for table 'b', but has no Python-side or server-side default
generator indicated, nor does it indicate 'autoincrement=True',
and no explicit value is passed.  Primary key columns may not
store NULL. Note that as of SQLAlchemy 1.1, 'autoincrement=True'
must be indicated explicitly for composite (e.g. multicolumn)
primary keys if AUTO_INCREMENT/SERIAL/IDENTITY behavior is
expected for one of the columns in the primary key. CREATE TABLE
statements are impacted by this change as well on most backends.
```

서버 측 기본값이나 트리거처럼 덜 흔한 것에서 기본 키 값을 받는 열의 경우, [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용해 값 생성기의 존재를 나타낼 수 있습니다:

```python
Table(
    "b",
    metadata,
    Column("x", Integer, primary_key=True, server_default=FetchedValue()),
    Column("y", Integer, primary_key=True, server_default=FetchedValue()),
)
```

복합 기본 키의 하나 이상의 열에 실제로 NULL을 저장하려는 매우 드문 경우(SQLite와 MySQL에서만 지원됨)에는 열을 `nullable=True`로 지정하세요:

```python
Table(
    "b",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True, nullable=True),
)
```

관련 변경으로, 클라이언트 측 또는 서버 측 기본값이 있는 열에서 `autoincrement` 플래그를 True로 설정할 수 있습니다. 이는 일반적으로 INSERT 중 열의 동작에 큰 영향을 주지 않습니다.

더 보기

[AUTO_INCREMENT가 있는 복합 기본 키에 대해 더 이상 암시적 KEY를 생성하지 않음](#change-mysql-3216)

[#3216](https://www.sqlalchemy.org/trac/ticket/3216)

### IS DISTINCT FROM과 IS NOT DISTINCT FROM 지원

새 연산자 [`ColumnOperators.is_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from")과 [`ColumnOperators.isnot_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from")으로 IS DISTINCT FROM과 IS NOT DISTINCT FROM sql 연산을 사용할 수 있습니다.

```pycon+sql
>>> print(column("x").is_distinct_from(None))
x IS DISTINCT FROM NULL
```

NULL, True, False에 대한 처리가 제공됩니다.

```pycon+sql
>>> print(column("x").isnot_distinct_from(False))
x IS NOT DISTINCT FROM false
```

이 연산자가 없는 SQLite에서는 “IS” / “IS NOT”이 렌더링되며, 다른 백엔드와 달리 SQLite에서는 NULL에 대해서도 동작합니다.

```pycon+sql
>>> from sqlalchemy.dialects import sqlite
>>> print(column("x").is_distinct_from(None).compile(dialect=sqlite.dialect()))
x IS NOT NULL
```

### Core와 ORM의 FULL OUTER JOIN 지원

Core와 ORM 수준에서 사용할 수 있는 새 플래그 [`FromClause.outerjoin.full`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.outerjoin.params.full "sqlalchemy.sql.expression.FromClause.outerjoin")은 일반적으로 `LEFT OUTER JOIN`을 렌더링할 곳에서 `FULL OUTER JOIN`을 렌더링하도록 컴파일러에 지시합니다:

```python
stmt = select([t1]).select_from(t1.outerjoin(t2, full=True))
```

이 플래그는 ORM 수준에서도 동작합니다:

```python
q = session.query(MyClass).outerjoin(MyOtherClass, full=True)
```

[#1957](https://www.sqlalchemy.org/trac/ticket/1957)

### ResultSet 열 일치 개선, 텍스트 SQL에 대한 위치 기반 열 설정

1.0 시리즈에서 [#918](https://www.sqlalchemy.org/trac/ticket/918)의 일부로 `ResultProxy` 시스템에 일련의 개선이 이루어졌습니다. 이는 반환될 결과 행에 대한 전체 정보를 포함하는 컴파일된 SQL 구문에 대해, 커서에 묶인 결과 열을 이름이 아니라 위치를 기준으로 테이블/ORM 메타데이터와 일치시키도록 내부를 재구성한 것입니다. 이로써 Python 오버헤드가 크게 줄고 ORM과 Core SQL 표현식을 결과 행에 연결하는 정확도도 훨씬 높아집니다. 1.1에서는 이 재구성이 내부적으로 더 진행되었으며, 최근 추가된 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드를 통해 순수 텍스트 SQL 구문에서도 사용할 수 있게 되었습니다.

#### TextAsFrom.columns()가 이제 위치 기준으로 동작

0.9에서 추가된 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드는 열 기반 인수를 위치 인수로 받습니다. 1.1에서는 모든 열이 위치 인수로 전달되면 이 열들과 최종 결과 집합 사이의 대응도 위치 기준으로 이루어집니다. 여기서 핵심 장점은 모호하거나 중복된 열 이름을 다루거나 레이블 지정 체계를 ORM 수준 레이블 지정 체계와 맞출 필요 없이 텍스트 SQL을 ORM 수준 결과 집합에 연결할 수 있다는 것입니다. 이제 필요한 것은 텍스트 SQL 안의 열 순서와 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns")에 전달된 열 인수의 순서가 같은 것뿐입니다:

```python
from sqlalchemy import text

stmt = text(
    "SELECT users.id, addresses.id, users.id, "
    "users.name, addresses.email_address AS email "
    "FROM users JOIN addresses ON users.id=addresses.user_id "
    "WHERE users.id = 1"
).columns(User.id, Address.id, Address.user_id, User.name, Address.email_address)

query = session.query(User).from_statement(stmt).options(contains_eager(User.addresses))
result = query.all()
```

위에서 텍스트 SQL에는 “id” 열이 세 번 포함되어 있으며, 이는 일반적으로 모호합니다. 새 기능을 사용하면 `User`와 `Address` 클래스의 매핑된 열을 직접 적용할 수 있고, 재미 삼아 `Address.user_id` 열을 텍스트 SQL의 `users.id` 열에 연결할 수도 있으며, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 즉시 로딩을 포함해 필요에 따라 올바르게 대상으로 삼을 수 있는 행을 받습니다.

이 변경은 텍스트 문에 있는 순서와 다른 순서로 메서드에 열을 전달하는 코드와 **하위 호환되지 않습니다**. 내부에서 이를 검사하지는 않았지만, 이 메서드는 직관적으로 보이는 대로 항상 텍스트 SQL 문의 순서와 같은 순서로 열을 전달하도록 문서화되어 왔으므로 그 영향이 작기를 바랍니다. 어차피 이 메서드 자체가 0.9에서야 추가되어 아직 널리 사용되지 않았을 수 있습니다. 이를 사용하는 애플리케이션에서 이 동작 변경을 정확히 어떻게 처리할지에 대한 참고 사항은 [위치 인수로 전달하면 TextClause.columns()가 열을 이름이 아니라 위치 기준으로 일치시킴](#behavior-change-3501)에 있습니다.

더 보기

[텍스트 열 표현식으로 선택하기](../tutorial/data_select.md#tutorial-select-arbitrary-text)

> [위치 인수로 전달하면 TextClause.columns()가 열을 이름이 아니라 위치 기준으로 일치시킴](#behavior-change-3501) - 하위 호환성 관련 설명

#### Core/ORM SQL 구문에서 이름 기반 일치보다 위치 기반 일치를 신뢰

이 변경의 또 다른 측면은, 컴파일된 SQL 구문에서도 “위치” 기반 일치에 더 완전히 의존하도록 열을 일치시키는 규칙이 수정되었다는 것입니다. 다음과 같은 문이 있을 때:

```python
ua = users.alias("ua")
stmt = select([users.c.user_id, ua.c.user_id])
```

위 문은 다음과 같이 컴파일됩니다.

```sql
SELECT users.user_id, ua.user_id FROM users, users AS ua
```

1.0에서 위 문을 실행하면 위치 기반 일치를 사용해 원래의 컴파일된 구문에 일치시켰지만, 문에 `'user_id'` 레이블이 중복되어 있으므로 “모호한 열” 규칙이 여전히 개입하여 행에서 열을 가져오지 못하게 했습니다. 1.1부터 “모호한 열” 규칙은 ORM이 열을 가져오는 데 사용하는, 열 구문에서 SQL 열로의 정확한 일치에는 영향을 주지 않습니다:

```python
result = conn.execute(stmt)
row = result.first()

# these both match positionally, so no error
user_id = row[users.c.user_id]
ua_id = row[ua.c.user_id]

# this still raises, however
user_id = row["user_id"]
```

#### “모호한 열” 오류 메시지를 볼 가능성이 훨씬 줄어듦

이 변경의 일부로 `Ambiguous column name '<name>' in result set! try 'use_labels' option on select statement.` 오류 메시지의 문구를 완화했습니다. ORM이나 Core 컴파일된 SQL 구문을 사용할 때 이 메시지는 이제 매우 드물어야 하므로, 단순히 `Ambiguous column name '<name>' in result set column descriptions`라고 표시하며, 위 예의 `row['user_id']`처럼 실제로 모호한 문자열 이름을 사용해 결과 열을 가져올 때만 나타납니다. 또한 이제 가져오기에 사용되는 구문에 로컬인 키나 이름을 나타내지 않고, 렌더링된 SQL 문 자체의 실제 모호한 이름을 가리킵니다.

[#3501](https://www.sqlalchemy.org/trac/ticket/3501)

### Python의 네이티브 `enum` 타입과 호환 형식 지원

이제 PEP-435를 준수하는 모든 열거 타입을 사용해 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입을 구성할 수 있습니다. 이 모드를 사용하면 입력 값과 반환 값은 문자열/정수 등의 값이 아니라 실제 열거 객체입니다:

```python
import enum
from sqlalchemy import Table, MetaData, Column, Enum, create_engine

class MyEnum(enum.Enum):
    one = 1
    two = 2
    three = 3

t = Table("data", MetaData(), Column("value", Enum(MyEnum)))

e = create_engine("sqlite://")
t.create(e)

e.execute(t.insert(), {"value": MyEnum.two})
assert e.scalar(t.select()) is MyEnum.two
```

#### `Enum.enums` 컬렉션이 이제 튜플이 아니라 리스트

[`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 변경의 일부로 요소의 `Enum.enums` 컬렉션이 이제 튜플이 아니라 리스트입니다. 요소의 위치가 의미상 중요하지 않은, 동질적인 항목의 가변 길이 시퀀스에는 리스트가 적합하기 때문입니다.

[#3292](https://www.sqlalchemy.org/trac/ticket/3292)

### Core 결과 행이 음수 정수 인덱스를 수용

`RowProxy` 객체는 이제 순수 Python 버전과 C 확장 버전 모두에서 일반 Python 시퀀스처럼 단일 음수 정수 인덱스를 수용합니다. 이전에는 음수 값이 슬라이스에서만 동작했습니다:

```python
>>> from sqlalchemy import create_engine
>>> e = create_engine("sqlite://")
>>> row = e.execute("select 1, 2, 3").first()
>>> row[-1], row[-2], row[1], row[-2:2]
3 2 2 (2,)
```

### `Enum` 타입이 이제 Python 내에서 값의 유효성 검사를 수행

Python 네이티브 열거 객체와, 네이티브가 아닌 ENUM 타입이 ARRAY 안에서 사용되어 CHECK 제약 조건이 불가능한 경우 같은 경계 사례를 수용하기 위해, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입은 이제 [`Enum.validate_strings`](../core/type_basics.md#sqlalchemy.types.Enum.params.validate_strings "sqlalchemy.types.Enum") 플래그가 사용될 때 입력 값에 대한 Python 내 유효성 검사를 추가합니다(1.1.0b2):

```python
>>> from sqlalchemy import Table, MetaData, Column, Enum, create_engine
>>> t = Table(
...     "data",
...     MetaData(),
...     Column("value", Enum("one", "two", "three", validate_strings=True)),
... )
>>> e = create_engine("sqlite://")
>>> t.create(e)
>>> e.execute(t.insert(), {"value": "four"})
Traceback (most recent call last):
  ...
sqlalchemy.exc.StatementError: (exceptions.LookupError)
"four" is not among the defined enum values
[SQL: u'INSERT INTO data (value) VALUES (?)']
[parameters: [{'value': 'four'}]]
```

문자열 비교처럼 사용자가 이러한 유효성 검사를 원하지 않는 사용 사례가 이미 확인되었으므로 이 유효성 검사는 기본적으로 꺼져 있습니다. 문자열이 아닌 타입의 경우 반드시 모든 경우에 수행됩니다. 데이터베이스에서 오는 값을 반환할 때는 결과 처리 측에서도 무조건 검사가 이루어집니다.

이 유효성 검사는 네이티브가 아닌 열거 타입을 사용할 때 CHECK 제약 조건을 생성하는 기존 동작에 추가됩니다. 이제 이 CHECK 제약 조건의 생성을 새 [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 플래그를 사용해 비활성화할 수 있습니다.

[#3095](https://www.sqlalchemy.org/trac/ticket/3095)

### 네이티브가 아닌 불리언 정수 값을 모든 경우에 0/1/None으로 강제 변환

[`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입은 SQLite와 MySQL처럼 네이티브 불리언 타입이 없는 백엔드에서 Python 불리언을 정수 값으로 강제 변환합니다. 이러한 백엔드에서는 일반적으로 데이터베이스의 값이 실제로 이 두 값 중 하나임을 보장하는 CHECK 제약 조건이 설정됩니다. 그러나 MySQL은 CHECK 제약 조건을 무시하고, 이 제약 조건은 선택 사항이며, 기존 데이터베이스에 이 제약 조건이 없을 수도 있습니다. [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입은 이미 정수 값인 들어오는 Python 측 값을 그대로 전달하지 않고 0이나 1로 강제 변환하도록 바로잡았습니다. 또한 결과에 대한 C 확장 버전의 정수-불리언 변환 처리기는 이제 정확히 1이나 0인지 단언하지 않고 값에 대해 같은 Python 불리언 해석을 사용합니다. 이는 이제 순수 Python 정수-불리언 변환 처리기와 일관되며, 데이터베이스 안에 이미 있는 기존 데이터에 더 관대합니다. None/NULL 값은 이전과 같이 None/NULL로 유지됩니다.

참고

이 변경에는 문자열처럼 정수가 아닌 값의 해석도 달라지는 의도하지 않은 부작용이 있어, 문자열 값 `"0"`이 “참”으로 해석되었습니다. 다만 이는 네이티브 불리언 데이터 타입이 없는 백엔드에서만 그렇습니다. PostgreSQL 같은 “네이티브 불리언” 백엔드에서는 문자열 값 `"0"`이 드라이버에 직접 전달되어 “거짓”으로 해석됩니다. 이는 이전 구현에서는 발생하지 않던 불일치입니다. `None`, `True`, `False`, `1`, `0` 이외의 문자열이나 다른 값을 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입에 전달하는 것은 **지원되지 않으며**, 버전 1.2에서는 이 시나리오에 대해 오류를 발생시킨다는 점(또는 단지 경고만 내보낼 수도 있음, 미정)에 유의해야 합니다. [#4102](https://www.sqlalchemy.org/trac/ticket/4102)도 참고하세요.

[#3730](https://www.sqlalchemy.org/trac/ticket/3730)

### 로깅과 예외 표시에서 큰 매개변수 값과 행 값을 이제 잘라냄

SQL 문의 바인드 매개변수로 존재하는 큰 값과 결과 행에 존재하는 큰 값은 이제 로깅, 예외 보고, 행 자체의 `repr()` 안에서 표시될 때 잘립니다:

```python
>>> from sqlalchemy import create_engine
>>> import random
>>> e = create_engine("sqlite://", echo="debug")
>>> some_value = "".join(chr(random.randint(52, 85)) for i in range(5000))
>>> row = e.execute("select ?", [some_value]).first()
... # (lines are wrapped for clarity) ...
2016-02-17 13:23:03,027 INFO sqlalchemy.engine.base.Engine select ?
2016-02-17 13:23:03,027 INFO sqlalchemy.engine.base.Engine
('E6@?>9HPOJB<<BHR:@=TS:5ILU=;JLM<4?B9<S48PTNG9>:=TSTLA;9K;9FPM4M8M@;NM6GU
LUAEBT9QGHNHTHR5EP75@OER4?SKC;D:TFUMD:M>;C6U:JLM6R67GEK<A6@S@C@J7>4=4:P
GJ7HQ6 ... (4702 characters truncated) ... J6IK546AJMB4N6S9L;;9AKI;=RJP
HDSSOTNBUEEC9@Q:RCL:I@5?FO<9K>KJAGAO@E6@A7JI8O:J7B69T6<8;F:S;4BEIJS9HM
K:;5OLPM@JR;R:J6<SOTTT=>Q>7T@I::OTDC:CC<=NGP6C>BC8N',)
2016-02-17 13:23:03,027 DEBUG sqlalchemy.engine.base.Engine Col ('?',)
2016-02-17 13:23:03,027 DEBUG sqlalchemy.engine.base.Engine
Row (u'E6@?>9HPOJB<<BHR:@=TS:5ILU=;JLM<4?B9<S48PTNG9>:=TSTLA;9K;9FPM4M8M@;
NM6GULUAEBT9QGHNHTHR5EP75@OER4?SKC;D:TFUMD:M>;C6U:JLM6R67GEK<A6@S@C@J7
>4=4:PGJ7HQ ... (4703 characters truncated) ... J6IK546AJMB4N6S9L;;9AKI;=
RJPHDSSOTNBUEEC9@Q:RCL:I@5?FO<9K>KJAGAO@E6@A7JI8O:J7B69T6<8;F:S;4BEIJS9HM
K:;5OLPM@JR;R:J6<SOTTT=>Q>7T@I::OTDC:CC<=NGP6C>BC8N',)
>>> print(row)
(u'E6@?>9HPOJB<<BHR:@=TS:5ILU=;JLM<4?B9<S48PTNG9>:=TSTLA;9K;9FPM4M8M@;NM6
GULUAEBT9QGHNHTHR5EP75@OER4?SKC;D:TFUMD:M>;C6U:JLM6R67GEK<A6@S@C@J7>4
=4:PGJ7HQ ... (4703 characters truncated) ... J6IK546AJMB4N6S9L;;9AKI;
=RJPHDSSOTNBUEEC9@Q:RCL:I@5?FO<9K>KJAGAO@E6@A7JI8O:J7B69T6<8;F:S;4BEIJS9H
MK:;5OLPM@JR;R:J6<SOTTT=>Q>7T@I::OTDC:CC<=NGP6C>BC8N',)
```

[#2837](https://www.sqlalchemy.org/trac/ticket/2837)

### Core에 JSON 지원 추가

MySQL에 이제 PostgreSQL JSON 데이터 타입 외에 JSON 데이터 타입이 있으므로, core에 이 둘의 기반이 되는 [`sqlalchemy.types.JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 생겼습니다. 이 타입을 사용하면 PostgreSQL과 MySQL에 독립적인 방식으로 “getitem” 연산자와 “getpath” 연산자를 사용할 수 있습니다.

새 데이터 타입에는 NULL 값 처리와 표현식 처리에 대한 일련의 개선도 있습니다.

더 보기

[MySQL JSON 지원](#change-3547)

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")

[`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")

[`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")

[#3619](https://www.sqlalchemy.org/trac/ticket/3619)

#### JSON “null”이 ORM 작업에서 예상대로 삽입되고, 존재하지 않을 때는 생략됨

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입과 그 자손 타입인 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 및 [`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")에는 [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그가 있으며, True로 설정하면 Python 값 `None`을 JSON NULL 값이 아니라 SQL NULL로 변환해야 함을 나타냅니다. 이 플래그의 기본값은 False이며, 이는 Python 값 `None`이 JSON NULL 값이 되어야 한다는 의미입니다.

이 로직은 다음 상황에서 실패했으며 이제 수정되었습니다.

1. 열에 default나 server_default 값도 포함되어 있으면, 매핑된 어트리뷰트에 JSON “null”을 영속화하기를 기대하는 명시적인 `None` 값이 있어도 열 수준 기본값이 트리거되어 `None` 값을 대체했습니다:

```python
class MyObject(Base):
    # ...

    json_value = Column(JSON(none_as_null=False), default="some default")

# would insert "some default" instead of "'null'",
# now will insert "'null'"
obj = MyObject(json_value=None)
session.add(obj)
session.commit()
```

2. 열에 default나 server_default 값이 포함되어 있지 *않으면*, none_as_null=False로 구성된 JSON 열에서 값이 누락되었을 때 값을 삽입하지 않는 쪽으로 처리되지 않고 여전히 JSON NULL을 렌더링하여, 다른 모든 데이터 타입과 일관되지 않게 동작했습니다:

```python
class MyObject(Base):
    # ...

    some_other_value = Column(String(50))
    json_value = Column(JSON(none_as_null=False))

# would result in NULL for some_other_value,
# but json "'null'" for json_value.  Now results in NULL for both
# (the json_value is omitted from the INSERT)
obj = MyObject()
session.add(obj)
session.commit()
```

이는 누락된 값을 JSON null로 기본 처리하는 데 의존하던 애플리케이션에 하위 호환되지 않는 동작 변경입니다. 이는 본질적으로 **누락된 값과 존재하는 None 값이 구별됨**을 확립합니다. 자세한 내용은 [값이 제공되지 않고 기본값도 설정되지 않은 경우 JSON 열이 JSON NULL을 삽입하지 않음](#behavior-change-3514)를 참고하세요.

3. [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings") 메서드를 사용하면 모든 경우에 `None`이 무시되었습니다:

```python
# would insert SQL NULL and/or trigger defaults,
# now inserts "'null'"
session.bulk_insert_mappings(MyObject, [{"json_value": None}])
```

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입은 이제 여기서 `None`을 무시해서는 안 된다는 것을 나타내는 [`TypeEngine.should_evaluate_none`](../core/type_api.md#sqlalchemy.types.TypeEngine.should_evaluate_none "sqlalchemy.types.TypeEngine.should_evaluate_none") 플래그를 구현하며, 이는 [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")의 값에 따라 자동으로 구성됩니다. [#3061](https://www.sqlalchemy.org/trac/ticket/3061) 덕분에 사용자가 `None` 값을 능동적으로 설정한 경우와 아예 설정하지 않은 경우를 구별할 수 있습니다.

이 기능은 새 기본 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입과 그 자손 타입에도 적용됩니다.

[#3514](https://www.sqlalchemy.org/trac/ticket/3514)

#### 새 JSON.NULL 상수 추가

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON"), [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON"), [`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON"), [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 열이 SQL NULL을 받을지 JSON `"null"` 값을 받을지를 애플리케이션이 값 수준에서 항상 완전히 제어할 수 있도록 상수 [`JSON.NULL`](../core/type_basics.md#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")이 추가되었습니다. 이를 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")과 함께 사용하면 [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")의 설정과 관계없이 SQL NULL과 JSON `"null"` 사이를 완전히 결정할 수 있습니다:

```python
from sqlalchemy import null
from sqlalchemy.dialects.postgresql import JSON

obj1 = MyObject(json_value=null())  # will *always* insert SQL NULL
obj2 = MyObject(json_value=JSON.NULL)  # will *always* insert JSON string "null"

session.add_all([obj1, obj2])
session.commit()
```

이 기능은 새 기본 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입과 그 자손 타입에도 적용됩니다.

[#3514](https://www.sqlalchemy.org/trac/ticket/3514)

### Core에 배열 지원 추가, 새로운 ANY와 ALL 연산자

[ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](#change-3503)에서 설명한 PostgreSQL [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입의 개선과 함께, [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 자체의 기본 클래스가 새 클래스 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")로 Core에 옮겨졌습니다.

배열은 SQL 표준의 일부이며, `array_agg()`와 `unnest()` 같은 여러 배열 지향 함수도 마찬가지입니다. PostgreSQL뿐 아니라 앞으로 DB2처럼 배열을 지원하는 다른 백엔드에 대해서도 이러한 구문을 지원하기 위해, SQL 표현식의 배열 로직 대부분이 이제 Core에 있습니다. [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 여전히 **PostgreSQL에서만 동작**하지만, 직접 사용할 수 있으며 인덱스 접근 같은 특수 배열 사용 사례와 ANY 및 ALL을 지원합니다:

```python
mytable = Table("mytable", metadata, Column("data", ARRAY(Integer, dimensions=2)))

expr = mytable.c.data[5][6]

expr = mytable.c.data[5].any(12)
```

ANY와 ALL을 지원하기 위해 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 PostgreSQL 타입과 동일한 [`Comparator.any()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")와 [`Comparator.all()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드를 유지하면서, 이 연산들을 새로운 독립 연산자 함수 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")와 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")로도 내보냅니다. 이 두 함수는 더 전통적인 SQL 방식으로 동작하여 다음과 같은 오른쪽 표현식 형태를 허용합니다:

```python
from sqlalchemy import any_, all_

select([mytable]).where(12 == any_(mytable.c.data[5]))
```

PostgreSQL 전용 연산자인 “contains”, “contained_by”, “overlaps”의 경우에는 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입의 모든 기능도 제공하는 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입을 계속 직접 사용해야 합니다.

[`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")와 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 연산자는 Core 수준에서는 개방적이지만, 백엔드 데이터베이스의 해석은 제한됩니다. PostgreSQL 백엔드에서 이 두 연산자는 **배열 값만 받습니다**. 반면 MySQL 백엔드에서는 **서브쿼리 값만 받습니다**. MySQL에서는 다음과 같은 표현식을 사용할 수 있습니다:

```python
from sqlalchemy import any_, all_

subq = select([mytable.c.value])
select([mytable]).where(12 > any_(subq))
```

[#3516](https://www.sqlalchemy.org/trac/ticket/3516)

### 새로운 함수 기능, “WITHIN GROUP”, array_agg와 집합 집계 함수

새 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입으로 배열을 반환하는 `array_agg()` SQL 함수에 대해 타입이 미리 지정된 함수도 구현할 수 있으며, 이제 [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg")를 사용해 쓸 수 있습니다:

```python
from sqlalchemy import func

stmt = select([func.array_agg(table.c.value)])
```

집계 ORDER BY를 위한 PostgreSQL 요소도 [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by")를 통해 추가되었습니다:

```python
from sqlalchemy.dialects.postgresql import aggregate_order_by

expr = func.array_agg(aggregate_order_by(table.c.a, table.c.b.desc()))
stmt = select([expr])
```

다음을 생성합니다.

```sql
SELECT array_agg(table1.a ORDER BY table1.b DESC) AS array_agg_1 FROM table1
```

PG 방언 자체도 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입을 보장하는 [`array_agg()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array_agg "sqlalchemy.dialects.postgresql.array_agg") 래퍼를 제공합니다:

```python
from sqlalchemy.dialects.postgresql import array_agg

stmt = select([array_agg(table.c.value).contains("foo")])
```

또한 `WITHIN GROUP (ORDER BY <expr>)`를 통한 정렬이 필요한 `percentile_cont()`, `percentile_disc()`, `rank()`, `dense_rank()` 등의 함수는 이제 [`FunctionElement.within_group()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 수정자를 통해 사용할 수 있습니다:

```python
from sqlalchemy import func

stmt = select(
    [
        department.c.id,
        func.percentile_cont(0.5).within_group(department.c.salary.desc()),
    ]
)
```

위 문은 다음과 비슷한 SQL을 생성합니다.

```sql
SELECT department.id, percentile_cont(0.5)
WITHIN GROUP (ORDER BY department.salary DESC)
```

이제 이 함수들에 대해 올바른 반환 타입이 있는 자리표시자가 제공되며, 여기에는 [`percentile_cont`](../core/functions.md#sqlalchemy.sql.functions.percentile_cont "sqlalchemy.sql.functions.percentile_cont"), [`percentile_disc`](../core/functions.md#sqlalchemy.sql.functions.percentile_disc "sqlalchemy.sql.functions.percentile_disc"), [`rank`](../core/functions.md#sqlalchemy.sql.functions.rank "sqlalchemy.sql.functions.rank"), [`dense_rank`](../core/functions.md#sqlalchemy.sql.functions.dense_rank "sqlalchemy.sql.functions.dense_rank"), [`mode`](../core/functions.md#sqlalchemy.sql.functions.mode "sqlalchemy.sql.functions.mode"), [`percent_rank`](../core/functions.md#sqlalchemy.sql.functions.percent_rank "sqlalchemy.sql.functions.percent_rank"), [`cume_dist`](../core/functions.md#sqlalchemy.sql.functions.cume_dist "sqlalchemy.sql.functions.cume_dist")가 포함됩니다.

[#3132](https://www.sqlalchemy.org/trac/ticket/3132) [#1370](https://www.sqlalchemy.org/trac/ticket/1370)

### TypeDecorator가 이제 Enum, Boolean, “스키마” 타입과 자동으로 동작

[`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 타입에는 데이터베이스 타입에 해당할 뿐 아니라 CHECK 제약 조건이나 PostgreSQL ENUM의 경우 새 CREATE TYPE 문도 생성하는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 같은 타입이 포함되며, 이제 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 레시피와 자동으로 동작합니다. 이전에는 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")에 대한 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 다음과 같아야 했습니다:

```python
# old way
class MyEnum(TypeDecorator, SchemaType):
    impl = postgresql.ENUM("one", "two", "three", name="myenum")

    def _set_table(self, table):
        self.impl._set_table(table)
```

이제 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 이러한 추가 이벤트를 전파하므로 다른 타입과 마찬가지로 처리할 수 있습니다:

```python
# new way
class MyEnum(TypeDecorator):
    impl = postgresql.ENUM("one", "two", "three", name="myenum")
```

[#2919](https://www.sqlalchemy.org/trac/ticket/2919)

### Table 객체에 대한 다중 테넌시 스키마 변환

사용자별 스키마처럼 여러 스키마에서 같은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 집합을 사용하는 애플리케이션의 사용 사례를 지원하기 위해, 새 실행 옵션 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options")이 추가되었습니다. 이 매핑을 사용하면 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 집합이 할당된 [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 대신 임의의 스키마 집합을 참조하도록 연결별로 만들 수 있습니다. 이 변환은 DDL과 SQL 생성뿐 아니라 ORM에서도 동작합니다.

예를 들어 `User` 클래스에 스키마 “per_user”가 할당되어 있다면:

```python
class User(Base):
    __tablename__ = "user"
    id = Column(Integer, primary_key=True)

    __table_args__ = {"schema": "per_user"}
```

각 요청에서 매번 다른 스키마를 참조하도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 설정할 수 있습니다:

```python
session = Session()
session.connection(
    execution_options={"schema_translate_map": {"per_user": "account_one"}}
)

# will query from the ``account_one.user`` table
session.query(User).get(5)
```

더 보기

[스키마 이름 변환](../core/connections.md#schema-translating)

[#2685](https://www.sqlalchemy.org/trac/ticket/2685)

### 방언 없이 Core SQL 구문을 “친화적”으로 문자열화

이제 Core SQL 구문에 `str()`을 호출하면 이전보다 더 많은 경우에 문자열을 생성하며, RETURNING, 배열 인덱스, 비표준 데이터 타입처럼 기본 SQL에 일반적으로 없는 여러 SQL 구문을 지원합니다.

```pycon+sql
>>> from sqlalchemy import table, column
t>>> t = table('x', column('a'), column('b'))
>>> print(t.insert().returning(t.c.a, t.c.b))
INSERT INTO x (a, b) VALUES (:a, :b) RETURNING x.a, x.b
```

이제 `str()` 함수는 특정 방언을 설정하지 않은 일반 문자열 출력만을 위한 완전히 별도의 방언/컴파일러를 호출합니다. 따라서 “그냥 문자열을 보여 줘!” 하는 경우가 더 생기면, 실제 방언의 동작에 영향을 주지 않고 이 방언/컴파일러에 추가할 수 있습니다.

더 보기

[Query의 문자열화가 올바른 방언을 위해 Session을 참조](#change-3081)

[#3631](https://www.sqlalchemy.org/trac/ticket/3631)

### type_coerce 함수가 이제 영속적인 SQL 요소

[`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수는 이전에는 입력에 따라 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 또는 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 타입의 객체를 반환했습니다. 그 결과, ORM 수준 지연 로딩에 중요한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")로의 요소 변환처럼 표현식 변환이 사용되는 경우, 타입 강제 변환 정보가 이미 손실되어 사용되지 않았습니다.

이 동작을 개선하기 위해 이 함수는 이제 주어진 표현식 주위의 영속적인 [`TypeCoerce`](../core/sqlelement.md#sqlalchemy.sql.expression.TypeCoerce "sqlalchemy.sql.expression.TypeCoerce") 컨테이너를 반환하며, 표현식 자체는 영향을 받지 않습니다. 이 구문은 SQL 컴파일러가 명시적으로 평가합니다. 이로써 문이 어떻게 수정되든, ORM의 지연 로딩 기능에서 흔히 그러하듯 포함된 요소가 다른 요소로 교체되더라도 안쪽 표현식의 강제 변환이 유지됩니다.

이 효과를 보여 주는 테스트 사례는 사용자 정의 타입 및 지연 로딩과 함께 이질적인 primaryjoin 조건을 사용합니다. CAST를 “바인드 표현식”으로 적용하는 사용자 정의 타입이 있을 때:

```python
class StringAsInt(TypeDecorator):
    impl = String

    def column_expression(self, col):
        return cast(col, Integer)

    def bind_expression(self, value):
        return cast(value, String)
```

다음으로, 한 테이블의 문자열 “id” 열을 다른 테이블의 정수 “id” 열과 같다고 비교하는 매핑이 있습니다:

```python
class Person(Base):
    __tablename__ = "person"
    id = Column(StringAsInt, primary_key=True)

    pets = relationship(
        "Pets",
        primaryjoin=(
            "foreign(Pets.person_id)==cast(type_coerce(Person.id, Integer), Integer)"
        ),
    )

class Pets(Base):
    __tablename__ = "pets"
    id = Column("id", Integer, primary_key=True)
    person_id = Column("person_id", Integer)
```

위의 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 표현식에서는 지연 로딩으로 전달된 바인드 매개변수를 정수로 처리하기 위해 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용합니다. 이 값들이 Python에서 값을 정수로 유지하는 `StringAsInt` 타입에서 온다는 것을 이미 알고 있기 때문입니다. 그런 다음 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이나 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")에서처럼 변환되지 않은 일반 조인에서, SQL 표현식으로서 VARCHAR “id” 열이 정수로 CAST되도록 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")를 사용합니다. 즉, `.pets`의 joinedload는 다음과 같습니다.

```sql
SELECT person.id AS person_id, pets_1.id AS pets_1_id,
       pets_1.person_id AS pets_1_person_id
FROM person
LEFT OUTER JOIN pets AS pets_1
ON pets_1.person_id = CAST(person.id AS INTEGER)
```

조인의 ON 절에 CAST가 없으면 PostgreSQL처럼 타입이 엄격한 데이터베이스는 정수를 암시적으로 비교하기를 거부하고 실패합니다.

`.pets`의 지연 로딩 사례는 로드 시점에 `Person.id` 열을 Python에서 로드된 값을 받는 바인드 매개변수로 교체하는 데 의존합니다. [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수의 의도가 손실되던 곳이 바로 이 교체입니다. 변경 전에는 이 지연 로딩이 다음과 같이 나왔습니다.

```sql
SELECT pets.id AS pets_id, pets.person_id AS pets_person_id
FROM pets
WHERE pets.person_id = CAST(CAST(%(param_1)s AS VARCHAR) AS INTEGER)
-- {'param_1': 5}
```

위에서 Python 내 값 `5`가 SQL에서 먼저 VARCHAR로 CAST된 다음 다시 INTEGER로 CAST되는 것을 볼 수 있습니다. 동작하기는 하지만 요청한 것은 아닌 이중 CAST입니다.

이 변경으로 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수는 열이 바인드 매개변수로 교체된 후에도 래퍼를 유지하며, 쿼리는 이제 다음과 같습니다.

```sql
SELECT pets.id AS pets_id, pets.person_id AS pets_person_id
FROM pets
WHERE pets.person_id = CAST(%(param_1)s AS INTEGER)
-- {'param_1': 5}
```

primaryjoin에 있는 바깥쪽 CAST는 여전히 적용되지만, `StringAsInt` 사용자 정의 타입의 일부에 있는 불필요한 CAST는 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수가 의도한 대로 제거됩니다.

[#3531](https://www.sqlalchemy.org/trac/ticket/3531)

## 주요 동작 변경 - ORM

### 값이 제공되지 않고 기본값도 설정되지 않은 경우 JSON 열이 JSON NULL을 삽입하지 않음

[JSON “null”이 ORM 작업에서 예상대로 삽입되고, 존재하지 않을 때는 생략됨](#change-3514)에서 자세히 설명한 대로, 값이 완전히 누락되면 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")은 JSON “null” 값을 렌더링하지 않습니다. SQL NULL을 방지하려면 기본값을 설정해야 합니다. 다음 매핑이 있을 때:

```python
class MyObject(Base):
    # ...

    json_value = Column(JSON(none_as_null=False), nullable=False)
```

다음 플러시 작업은 무결성 오류로 실패합니다:

```python
obj = MyObject()  # note no json_value
session.add(obj)
session.commit()  # will fail with integrity error
```

열의 기본값이 JSON NULL이어야 한다면 Column에 이를 설정하세요:

```python
class MyObject(Base):
    # ...

    json_value = Column(JSON(none_as_null=False), nullable=False, default=JSON.NULL)
```

또는 객체에 값이 존재하도록 하세요:

```python
obj = MyObject(json_value=None)
session.add(obj)
session.commit()  # will insert JSON NULL
```

기본값에 `None`을 설정하는 것은 완전히 생략하는 것과 같습니다. [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그는 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")나 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 `None` 값에 영향을 주지 않습니다:

```python
# default=None is the same as omitting it entirely, does not apply JSON NULL
json_value = Column(JSON(none_as_null=False), nullable=False, default=None)
```

더 보기

[JSON “null”이 ORM 작업에서 예상대로 삽입되고, 존재하지 않을 때는 생략됨](#change-3514)

### DISTINCT + ORDER BY에서 열을 더 이상 중복해서 추가하지 않음

다음과 같은 쿼리는 이제 SELECT 목록에서 누락된 열만 중복 없이 보충합니다:

```python
q = (
    session.query(User.id, User.name.label("name"))
    .distinct()
    .order_by(User.id, User.name, User.fullname)
)
```

다음을 생성합니다.

```sql
SELECT DISTINCT user.id AS a_id, user.name AS name,
 user.fullname AS a_fullname
FROM a ORDER BY user.id, user.name, user.fullname
```

이전에는 다음을 생성했습니다.

```sql
SELECT DISTINCT user.id AS a_id, user.name AS name, user.name AS a_name,
  user.fullname AS a_fullname
FROM a ORDER BY user.id, user.name, user.fullname
```

위에서 `user.name` 열이 불필요하게 추가되어 있습니다. 어차피 추가 열은 결과에 포함되지 않으므로 결과에 영향은 없지만, 이 열들은 불필요합니다.

또한 [`Query.distinct()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.distinct "sqlalchemy.orm.Query.distinct")에 표현식을 전달해 PostgreSQL DISTINCT ON 형식을 사용하면, 위의 “열 추가” 로직은 완전히 비활성화됩니다.

조인 즉시 로딩을 위해 쿼리를 서브쿼리로 묶을 때는, ORDER BY를 여전히 충족할 수 있도록 “열 목록 보충” 규칙이 반드시 더 적극적이어야 하므로 이 경우는 변경되지 않습니다.

[#3641](https://www.sqlalchemy.org/trac/ticket/3641)

### 같은 이름의 @validates 데코레이터가 이제 예외를 발생시킴

[`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터는 특정 어트리뷰트 이름에 대해 클래스마다 한 번만 생성하도록 의도된 것입니다. 이전에는 마지막으로 정의된 유효성 검사기만 조용히 선택했지만, 이제 둘 이상 생성하면 오류가 발생합니다:

```python
class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

    data = Column(String)

    @validates("data")
    def _validate_data_one(self):
        assert "x" in data

    @validates("data")
    def _validate_data_two(self):
        assert "y" in data

configure_mappers()
```

다음 오류가 발생합니다.

```text
sqlalchemy.exc.InvalidRequestError: A validation function for mapped attribute 'data'
on mapper Mapper|A|a already exists.
```

[#3776](https://www.sqlalchemy.org/trac/ticket/3776)

## 주요 동작 변경 - Core

### 위치 인수로 전달하면 TextClause.columns()가 열을 이름이 아니라 위치 기준으로 일치시킴

0.9 시리즈에서 최근 추가된 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드의 새 동작은, 추가 키워드 인수 없이 열을 위치 인수로 전달하면 이름이 아니라 위치 기준으로 최종 결과 집합 열에 연결된다는 것입니다. 내부에서 이를 검사하지는 않았지만, 이 메서드는 직관적으로 보이는 대로 항상 텍스트 SQL 문의 순서와 같은 순서로 열을 전달하도록 문서화되어 왔으므로 이 변경의 영향이 작기를 바랍니다.

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 위치 인수로 전달해 이 메서드를 사용하는 애플리케이션은, 그 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 위치가 텍스트 SQL에 해당 열이 명시된 위치와 일치하도록 해야 합니다.

예를 들어 다음과 같은 코드는:

```python
stmt = text("SELECT id, name, description FROM table")

# no longer matches by name
stmt = stmt.columns(my_table.c.name, my_table.c.description, my_table.c.id)
```

더 이상 예상대로 동작하지 않습니다. 이제 주어진 열의 순서가 의미를 갖기 때문입니다:

```python
# correct version
stmt = stmt.columns(my_table.c.id, my_table.c.name, my_table.c.description)
```

아마 더 흔할 경우로, 다음과 같이 동작하던 문은:

```python
stmt = text("SELECT * FROM table")
stmt = stmt.columns(my_table.c.id, my_table.c.name, my_table.c.description)
```

이제 약간 위험합니다. “*” 지정은 일반적으로 테이블 자체에 있는 순서대로 열을 전달하기 때문입니다. 스키마 변경으로 테이블 구조가 바뀌면 이 순서가 더 이상 같지 않을 수 있습니다. 따라서 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns")를 사용할 때는 텍스트 SQL에 원하는 열을 명시적으로 나열하는 것이 좋습니다. 다만 텍스트 SQL의 이름 자체는 더 이상 걱정할 필요가 없습니다.

더 보기

[ResultSet 열 일치 개선, 텍스트 SQL에 대한 위치 기반 열 설정](#change-3501)

### 문자열 server_default가 이제 리터럴로 따옴표 처리됨

따옴표가 포함된 일반 Python 문자열로 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 서버 기본값은 이제 리터럴 따옴표 처리 시스템을 거칩니다.

```pycon+sql
>>> from sqlalchemy.schema import MetaData, Table, Column, CreateTable
>>> from sqlalchemy.types import String
>>> t = Table("t", MetaData(), Column("x", String(), server_default="hi ' there"))
>>> print(CreateTable(t))
CREATE TABLE t (
    x VARCHAR DEFAULT 'hi '' there'
)
```

이전에는 따옴표가 그대로 렌더링되었습니다. 이 변경은 이런 사용 사례에서 문제를 우회하던 애플리케이션에는 하위 호환되지 않을 수 있습니다.

[#3809](https://www.sqlalchemy.org/trac/ticket/3809)

### LIMIT/OFFSET/ORDER BY가 있는 SELECT의 UNION 등에서 이제 내장된 select를 괄호로 묶음

다른 문제들처럼 오랫동안 SQLite의 기능 부족에 좌우되던 문제가 이제 이를 지원하는 모든 백엔드에서 동작하도록 개선되었습니다. 여기서 말하는 것은, LIMIT, OFFSET 및/또는 ORDER BY를 포함한 행 제한 또는 정렬 기능을 자체적으로 포함하는 SELECT 문들의 UNION인 쿼리입니다.

```sql
(SELECT x FROM table1 ORDER BY y LIMIT 1) UNION
(SELECT x FROM table2 ORDER BY y LIMIT 2)
```

위 쿼리는 하위 결과를 올바르게 그룹화하기 위해 각 하위 select 안에 괄호가 필요합니다. SQLAlchemy Core에서 위 문을 생성하는 방법은 다음과 같습니다:

```python
stmt1 = select([table1.c.x]).order_by(table1.c.y).limit(1)
stmt2 = select([table1.c.x]).order_by(table2.c.y).limit(2)

stmt = union(stmt1, stmt2)
```

이전에는 위 구문이 안쪽 SELECT 문에 괄호를 생성하지 않아, 모든 백엔드에서 실패하는 쿼리를 만들어 냈습니다.

위 형식은 **SQLite에서 계속 실패합니다**. 또한 ORDER BY를 포함하지만 LIMIT/SELECT가 없는 형식은 **Oracle에서 계속 실패합니다**. 괄호가 없어도 쿼리가 실패하므로 이는 하위 호환되지 않는 변경이 아닙니다. 이 수정으로 쿼리는 적어도 다른 모든 데이터베이스에서 동작합니다.

모든 경우에, SQLite에서도 동작하고 Oracle의 모든 경우에도 동작하는, 제한이 있는 SELECT 문의 UNION을 생성하려면 서브쿼리가 ALIAS의 SELECT여야 합니다:

```python
stmt1 = select([table1.c.x]).order_by(table1.c.y).limit(1).alias().select()
stmt2 = select([table2.c.x]).order_by(table2.c.y).limit(2).alias().select()

stmt = union(stmt1, stmt2)
```

이 우회 방법은 모든 SQLAlchemy 버전에서 동작합니다. ORM에서는 다음과 같습니다:

```python
stmt1 = session.query(Model1).order_by(Model1.y).limit(1).subquery().select()
stmt2 = session.query(Model2).order_by(Model2.y).limit(1).subquery().select()

stmt = session.query(Model1).from_statement(stmt1.union(stmt2))
```

여기의 동작은 SQLAlchemy 0.9의 [많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음](migration_09.md#feature-joins-09)에서 도입된 “조인 재작성” 동작과 많은 점에서 비슷합니다. 그러나 이 경우에는 SQLite를 위해 이 사례를 수용하는 새로운 재작성 동작을 추가하지 않기로 했습니다. 기존 재작성 동작은 이미 매우 복잡하며, 괄호로 묶인 SELECT 문의 UNION은 그 기능의 “오른쪽 중첩 조인” 사용 사례보다 훨씬 드뭅니다.

[#2528](https://www.sqlalchemy.org/trac/ticket/2528)

## 방언 개선 및 변경 - PostgreSQL

### INSERT..ON CONFLICT (DO UPDATE | DO NOTHING) 지원

버전 9.5부터 PostgreSQL에 추가된 `INSERT`의 `ON CONFLICT` 절은 이제 `sqlalchemy.dialects.postgresql.dml.insert()`를 통해 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 객체의 PostgreSQL 전용 버전을 사용해 지원됩니다. 이 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 서브클래스는 이 영역에서 PostgreSQL 9.5가 지원하는 전체 구문을 구현하는 두 개의 새 메서드 `Insert.on_conflict_do_update()`와 `Insert.on_conflict_do_nothing()`을 추가합니다:

```python
from sqlalchemy.dialects.postgresql import insert

insert_stmt = insert(my_table).values(id="some_id", data="some data to insert")

do_update_stmt = insert_stmt.on_conflict_do_update(
    index_elements=[my_table.c.id], set_=dict(data="some data to update")
)

conn.execute(do_update_stmt)
```

위 코드는 다음과 같이 렌더링됩니다.

```sql
INSERT INTO my_table (id, data)
VALUES (:id, :data)
ON CONFLICT id DO UPDATE SET data=:data_2
```

더 보기

[INSERT…ON CONFLICT(업서트)](../dialects/postgresql.md#postgresql-insert-on-conflict)

[#3529](https://www.sqlalchemy.org/trac/ticket/3529)

### ARRAY와 JSON 타입이 이제 “해시 불가능”을 올바르게 지정

[“해시 불가능한” 타입에 관한 변경, ORM 행 중복 제거에 영향](#change-3499)에서 설명한 것처럼, 쿼리에서 선택한 엔티티에 전체 ORM 엔티티와 열 표현식이 섞여 있을 때 ORM은 열 값에 대한 해시 함수를 생성할 수 있는 것에 의존합니다. 이제 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")와 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")을 포함해 PG의 모든 “데이터 구조” 타입에 `hashable=False` 플래그가 올바르게 설정됩니다. [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")와 [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입에는 이미 이 플래그가 포함되어 있었습니다. [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")의 경우 이는 [`ARRAY.as_tuple`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY.params.as_tuple "sqlalchemy.dialects.postgresql.ARRAY") 플래그에 따라 조건부이지만, 구성된 ORM 행에 배열 값이 존재하도록 하기 위해 이 플래그를 설정할 필요는 더 이상 없습니다.

더 보기

[“해시 불가능한” 타입에 관한 변경, ORM 행 중복 제거에 영향](#change-3499)

[ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](#change-3503)

[#3499](https://www.sqlalchemy.org/trac/ticket/3499)

### ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨

[`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY"), [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON"), [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 세 가지 모두에서, `col[someindex]` 같은 인덱스 접근이 반환하는 표현식에 할당되는 SQL 타입이 모든 경우에 올바릅니다.

여기에는 다음이 포함됩니다.

- [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")의 인덱스 접근에 할당되는 SQL 타입은 구성된 차원 수를 고려합니다. 3차원 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")는 차원이 하나 적은 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입의 SQL 표현식을 반환합니다. `ARRAY(Integer, dimensions=3)` 타입의 열이 있으면 이제 다음 표현식을 수행할 수 있습니다:

  ```python
  int_expr = col[5][6][7]  # returns an Integer expression object
  ```

  이전에는 `col[5]`에 대한 인덱스 접근이 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 타입의 표현식을 반환했으므로, [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")나 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하지 않는 한 나머지 차원에 대해 더 이상 인덱스 접근을 수행할 수 없었습니다.
- 이제 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 및 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 타입은 인덱스 접근에 대해 PostgreSQL 자체가 하는 동작을 그대로 반영합니다. 즉, [`Comparator.astext`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.Comparator.astext "sqlalchemy.dialects.postgresql.JSON.Comparator.astext") 수정자를 사용하지 않는 한 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 또는 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 타입에 대한 모든 인덱스 접근은 그 자체가 *항상* [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 또는 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")인 표현식을 반환합니다. JSON 구조의 인덱스 접근이 최종적으로 문자열, 리스트, 숫자, 다른 JSON 구조 중 무엇을 가리키든, 명시적으로 다르게 캐스트하지 않는 한 PostgreSQL은 항상 그것을 JSON 자체로 간주한다는 뜻입니다. [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입과 마찬가지로, 이제 여러 단계의 인덱스 접근이 있는 JSON 표현식을 간단히 만들 수 있습니다:

  ```python
  json_expr = json_col["key1"]["attr1"][5]
  ```
- [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")의 인덱스 접근이 반환하는 “텍스트” 타입과, [`Comparator.astext`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.Comparator.astext "sqlalchemy.dialects.postgresql.JSON.Comparator.astext") 수정자와 함께 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 및 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")에 인덱스로 접근할 때 반환되는 “텍스트” 타입을 이제 설정할 수 있습니다. 두 경우 모두 기본값은 [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause")이지만, [`JSON.astext_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.params.astext_type "sqlalchemy.dialects.postgresql.JSON") 또는 [`HSTORE.text_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE.params.text_type "sqlalchemy.dialects.postgresql.HSTORE") 매개변수를 사용하여 사용자 정의 타입으로 설정할 수 있습니다.

더 보기

[이제 JSON cast() 연산에는 .astext를 명시적으로 호출해야 합니다](#change-3503-cast)

[#3499](https://www.sqlalchemy.org/trac/ticket/3499)
[#3487](https://www.sqlalchemy.org/trac/ticket/3487)

### 이제 JSON cast() 연산에는 `.astext`를 명시적으로 호출해야 합니다

[ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](#change-3503)의 변경 사항 중 하나로, [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 및 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")에 대한 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast") 연산자는 더 이상 [`Comparator.astext`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.Comparator.astext "sqlalchemy.dialects.postgresql.JSON.Comparator.astext") 수정자를 암시적으로 호출하지 않습니다. PostgreSQL의 JSON/JSONB 타입은 “astext” 없이도 서로 간의 CAST 연산을 지원합니다.

이는 대부분의 경우 다음과 같이 하던 애플리케이션을:

```python
expr = json_col["somekey"].cast(Integer)
```

이제 다음과 같이 변경해야 한다는 뜻입니다:

```python
expr = json_col["somekey"].astext.cast(Integer)
```

### 이제 ENUM을 사용하는 ARRAY가 해당 ENUM에 대한 CREATE TYPE을 내보냅니다

이제 다음과 같은 테이블 정의가 예상대로 CREATE TYPE을 내보냅니다:

```python
enum = Enum(
    "manager",
    "place_admin",
    "carwash_admin",
    "parking_admin",
    "service_admin",
    "tire_admin",
    "mechanic",
    "carwasher",
    "tire_mechanic",
    name="work_place_roles",
)

class WorkPlacement(Base):
    __tablename__ = "work_placement"
    id = Column(Integer, primary_key=True)
    roles = Column(ARRAY(enum))

e = create_engine("postgresql://scott:tiger@localhost/test", echo=True)
Base.metadata.create_all(e)
```

내보내는 내용은 다음과 같습니다:

```sql
CREATE TYPE work_place_roles AS ENUM (
    'manager', 'place_admin', 'carwash_admin', 'parking_admin',
    'service_admin', 'tire_admin', 'mechanic', 'carwasher',
    'tire_mechanic')

CREATE TABLE work_placement (
    id SERIAL NOT NULL,
    roles work_place_roles[],
    PRIMARY KEY (id)
)
```

[#2729](https://www.sqlalchemy.org/trac/ticket/2729)

### 이제 체크 제약 조건이 리플렉션됩니다

이제 PostgreSQL 방언은 [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints") 메서드와, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 리플렉션 시의 [`Table.constraints`](../core/metadata.md#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints") 컬렉션 모두에서 CHECK 제약 조건의 리플렉션을 지원합니다.

### “일반” 뷰와 “구체화된” 뷰를 따로 검사할 수 있습니다

새 인수 `PGInspector.get_view_names.include`를 사용하면 어떤 하위 유형의 뷰를 반환할지 지정할 수 있습니다:

```python
from sqlalchemy import inspect

insp = inspect(engine)

plain_views = insp.get_view_names(include="plain")
all_views = insp.get_view_names(include=("plain", "materialized"))
```

[#3588](https://www.sqlalchemy.org/trac/ticket/3588)

### Index에 테이블스페이스 옵션 추가

이제 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체는 TABLESPACE를 지정하기 위해 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 받는 것과 같은 방식으로 `postgresql_tablespace` 인수를 받습니다.

더 보기

[인덱스 저장 매개변수](../dialects/postgresql.md#postgresql-index-storage)

[#3720](https://www.sqlalchemy.org/trac/ticket/3720)

### PyGreSQL 지원

이제 [PyGreSQL](https://pypi.org/project/PyGreSQL) DBAPI가 지원됩니다.

### “postgres” 모듈이 제거되었습니다

오랫동안 사용 중단 상태였던 `sqlalchemy.dialects.postgres` 모듈이 제거되었습니다. 이 모듈은 수년간 경고를 내보냈으며 프로젝트는 `sqlalchemy.dialects.postgresql`을 호출해야 합니다. 그러나 `postgres://` 형식의 엔진 URL은 계속 동작합니다.

### FOR UPDATE SKIP LOCKED / FOR NO KEY UPDATE / FOR KEY SHARE 지원

Core와 ORM 모두에서 새 매개변수 [`GenerativeSelect.with_for_update.skip_locked`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update.params.skip_locked "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") 및 [`GenerativeSelect.with_for_update.key_share`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update.params.key_share "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")는 PostgreSQL 백엔드에서 “SELECT…FOR UPDATE” 또는 “SELECT…FOR SHARE” 쿼리를 수정합니다:

- SELECT FOR NO KEY UPDATE의 예는 다음과 같습니다:

  ```python
  stmt = select([table]).with_for_update(key_share=True)
  ```
- SELECT FOR UPDATE SKIP LOCKED의 예는 다음과 같습니다:

  ```python
  stmt = select([table]).with_for_update(skip_locked=True)
  ```
- SELECT FOR KEY SHARE의 예는 다음과 같습니다:

  ```python
  stmt = select([table]).with_for_update(read=True, key_share=True)
  ```

## 방언 개선 및 변경 - MySQL

### MySQL JSON 지원

MySQL 5.7에 새로 추가된 JSON 타입을 지원하는 새 타입 [`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")이 MySQL 방언에 추가되었습니다. 이 타입은 JSON의 영속화와 함께, 내부적으로 `JSON_EXTRACT` 함수를 사용하는 기초적인 인덱스 접근을 제공합니다. MySQL과 PostgreSQL 모두에 공통인 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 사용하면 MySQL과 PostgreSQL에서 모두 동작하는, 인덱스 접근이 가능한 JSON 열을 만들 수 있습니다.

더 보기

[Core에 JSON 지원 추가](#change-3619)

[#3547](https://www.sqlalchemy.org/trac/ticket/3547)

### AUTOCOMMIT “격리 수준” 지원 추가

이제 MySQL 방언은 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 및 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수에 “AUTOCOMMIT” 값을 받습니다:

```python
connection = engine.connect()
connection = connection.execution_options(isolation_level="AUTOCOMMIT")
```

이 격리 수준은 대부분의 MySQL DBAPI가 제공하는 다양한 “autocommit” 어트리뷰트를 사용합니다.

[#3332](https://www.sqlalchemy.org/trac/ticket/3332)

### AUTO_INCREMENT가 있는 복합 기본 키에 대해 더 이상 암시적 KEY를 생성하지 않음

MySQL 방언에는, InnoDB 테이블의 복합 기본 키에서 첫 번째 열이 아닌 열에 AUTO_INCREMENT가 있는 경우, 예를 들어 다음과 같은 경우:

```python
t = Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True, autoincrement=False),
    Column("y", Integer, primary_key=True, autoincrement=True),
    mysql_engine="InnoDB",
)
```

다음과 같은 DDL을 생성하는 동작이 있었습니다:

```sql
CREATE TABLE some_table (
    x INTEGER NOT NULL,
    y INTEGER NOT NULL AUTO_INCREMENT,
    PRIMARY KEY (x, y),
    KEY idx_autoinc_y (y)
)ENGINE=InnoDB
```

위에서 자동 생성된 이름을 가진 “KEY”에 주목하세요. 이것은 InnoDB에서 이 추가 KEY가 없으면 AUTO_INCREMENT가 실패하는 문제에 대응하여 여러 해 전에 방언에 들어간 변경입니다.

이 임시 해결책은 제거되었고, 기본 키 안에서 AUTO_INCREMENT 열을 *첫 번째로* 명시하는 훨씬 나은 방식으로 대체되었습니다:

```sql
CREATE TABLE some_table (
    x INTEGER NOT NULL,
    y INTEGER NOT NULL AUTO_INCREMENT,
    PRIMARY KEY (y, x)
)ENGINE=InnoDB
```

기본 키 열의 순서를 명시적으로 제어하려면 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 구성 요소를 명시적으로 사용하세요(1.1.0b2)(MySQL의 요구에 따라 자동 증가 열에 대한 KEY도 함께 지정합니다). 예를 들면 다음과 같습니다:

```python
t = Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True, autoincrement=True),
    PrimaryKeyConstraint("x", "y"),
    UniqueConstraint("y"),
    mysql_engine="InnoDB",
)
```

[복합 기본 키 열에 대해 .autoincrement 지시문이 더 이상 암시적으로 활성화되지 않음](#change-3216) 변경과 함께, 이제 자동 증가가 있거나 없는 복합 기본 키를 더 쉽게 지정할 수 있습니다. 이제 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")의 기본값은 `"auto"`이며 `autoincrement=False` 지시는 더 이상 필요하지 않습니다:

```python
t = Table(
    "some_table",
    metadata,
    Column("x", Integer, primary_key=True),
    Column("y", Integer, primary_key=True, autoincrement=True),
    mysql_engine="InnoDB",
)
```

## 방언 개선 및 변경 - SQLite

### SQLite 버전 3.7.16에서 오른쪽 중첩 조인 임시 해결책이 해제됨

버전 0.9에서 [많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음](migration_09.md#feature-joins-09)로 도입된 기능은 “오른쪽 중첩 조인” 효과를 얻기 위해 SQLite에서 항상 서브쿼리를 사용하도록 조인을 다시 작성하는 것을 지원하느라 많은 노력을 들였습니다. SQLite가 여러 해 동안 이 구문을 지원하지 않았기 때문입니다. 아이러니하게도 해당 마이그레이션 노트에 언급된 SQLite 버전 3.7.15.2는 실제로 이 제한이 있던 *마지막* SQLite 버전이었습니다! 다음 릴리스는 3.7.16이었고, 오른쪽 중첩 조인에 대한 지원이 조용히 추가되었습니다. 1.1에서는 이 변경이 이루어진 특정 SQLite 버전과 소스 커밋을 찾아내는 작업을 했으며(SQLite의 변경 이력은 이슈 번호, 변경 번호, 추가 설명에 대한 링크 없이 “Enhance the query optimizer to exploit transitive join constraints”라는 암호 같은 문구로만 이를 언급합니다), 이제 DBAPI가 버전 3.7.16 이상이 사용 중이라고 보고하면 SQLite에 대해 이 변경에 있던 임시 해결책이 해제됩니다.

[#3634](https://www.sqlalchemy.org/trac/ticket/3634)

### SQLite 버전 3.10.0에서 점이 포함된 열 이름 임시 해결책이 해제됨

SQLite 방언에는 데이터베이스 드라이버가 일부 SQL 결과 집합에 대해, 특히 UNION이 사용될 때 올바른 열 이름을 보고하지 않는 문제에 대한 임시 해결책이 오랫동안 있었습니다. 이 임시 해결책은 [점이 포함된 열 이름](../dialects/sqlite.md#sqlite-dotted-column-names)에 자세히 설명되어 있으며, SQLAlchemy가 점이 포함된 모든 열 이름을 실제로는 이 버그 동작을 통해 전달된 `tablename.columnname` 조합이라고 가정해야 합니다. `sqlite_raw_colnames` 실행 옵션으로 이를 끌 수 있습니다.

SQLite 버전 3.10.0부터 UNION 및 기타 쿼리의 버그가 수정되었습니다. [SQLite 버전 3.7.16에서 오른쪽 중첩 조인 임시 해결책이 해제됨](#change-3634)에 설명된 변경과 마찬가지로, SQLite의 변경 이력은 이를 “Added the colUsed field to sqlite3_index_info for use by the sqlite3_module.xBestIndex method”라고 암호처럼 표시할 뿐입니다. 하지만 이 버전에서는 이러한 점이 포함된 열 이름에 대한 SQLAlchemy의 변환이 더 이상 필요하지 않으므로, 버전 3.10.0 이상이 감지되면 꺼집니다.

전반적으로 1.0 시리즈부터 SQLAlchemy `ResultProxy`는 Core 및 ORM SQL 구성 요소의 결과를 전달할 때 결과 집합의 열 이름에 훨씬 덜 의존하므로, 어차피 이 문제의 중요성은 이미 줄어든 상태였습니다.

[#3633](https://www.sqlalchemy.org/trac/ticket/3633)

### 원격 스키마 지원 개선

이제 SQLite 방언은 [`Inspector.get_schema_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_schema_names "sqlalchemy.engine.reflection.Inspector.get_schema_names")를 구현하며, 원격 스키마에서 생성되고 리플렉션되는 테이블과 인덱스에 대한 지원도 개선되었습니다. SQLite에서 원격 스키마란 `ATTACH` 문을 통해 이름이 할당된 데이터베이스입니다. 이전에는 스키마에 바인딩된 테이블에 대해 `CREATE INDEX` DDL이 올바르게 동작하지 않았습니다. 또한 이제 [`Inspector.get_foreign_keys()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_foreign_keys") 메서드는 결과에 주어진 스키마를 표시합니다. 스키마 간 외래 키는 지원되지 않습니다.

### PRIMARY KEY 제약 조건 이름의 리플렉션

이제 SQLite 백엔드는 최근 SQLAlchemy 버전에서 외래 키 제약 조건에 대해 하는 것과 같은 방식으로, SQLite의 “sqlite_master” 뷰를 활용하여 원래 DDL에서 테이블의 기본 키 제약 조건 이름을 추출합니다.

[#3629](https://www.sqlalchemy.org/trac/ticket/3629)

### 이제 체크 제약 조건이 리플렉션됩니다

이제 SQLite 방언은 [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints") 메서드와, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 리플렉션 시의 [`Table.constraints`](../core/metadata.md#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints") 컬렉션 모두에서 CHECK 제약 조건의 리플렉션을 지원합니다.

### 이제 ON DELETE 및 ON UPDATE 외래 키 구문이 리플렉션됩니다

이제 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")는 SQLite 방언에서 외래 키 제약 조건의 ON DELETE 및 ON UPDATE 구문을 포함하며, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부로 리플렉션된 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체도 이 구문을 표시합니다.

## 방언 개선 및 변경 - SQL Server

### SQL Server에 대한 트랜잭션 격리 수준 지원 추가

모든 SQL Server 방언은 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 및 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수를 통한 트랜잭션 격리 수준 설정을 지원합니다. 네 가지 표준 수준과 `SNAPSHOT`이 지원됩니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@ms_2008", isolation_level="REPEATABLE READ"
)
```

더 보기

[트랜잭션 격리 수준](../dialects/mssql.md#mssql-isolation-level)

[#3534](https://www.sqlalchemy.org/trac/ticket/3534)

### 리플렉션 시 String / 가변 길이 타입이 더 이상 “max”를 명시적으로 나타내지 않음

[`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String"), [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 등 길이를 포함하는 타입을 리플렉션할 때, SQL Server에서 “길이가 없는” 타입은 “length” 매개변수를 `"max"` 값으로 복사했습니다:

```python
>>> from sqlalchemy import create_engine, inspect
>>> engine = create_engine("mssql+pyodbc://scott:tiger@ms_2008", echo=True)
>>> engine.execute("create table s (x varchar(max), y varbinary(max))")
>>> insp = inspect(engine)
>>> for col in insp.get_columns("s"):
...     print(col["type"].__class__, col["type"].length)
<class 'sqlalchemy.sql.sqltypes.VARCHAR'> max
<class 'sqlalchemy.dialects.mssql.base.VARBINARY'> max
```

기본 타입의 “length” 매개변수는 정수 값 또는 None만 될 것으로 기대됩니다. None은 길이에 제한이 없음을 나타내며, SQL Server 방언은 이를 “max”로 해석합니다. 따라서 수정 내용은 이러한 길이가 None으로 나오도록 하여, 타입 객체가 SQL Server가 아닌 컨텍스트에서도 동작하게 하는 것입니다:

```python
>>> for col in insp.get_columns("s"):
...     print(col["type"].__class__, col["type"].length)
<class 'sqlalchemy.sql.sqltypes.VARCHAR'> None
<class 'sqlalchemy.dialects.mssql.base.VARBINARY'> None
```

“length” 값을 문자열 “max”와 직접 비교하는 것에 의존해 온 애플리케이션은 `None` 값을 같은 의미로 간주해야 합니다.

[#3504](https://www.sqlalchemy.org/trac/ticket/3504)

### 다른 곳에 클러스터형을 허용하기 위해 기본 키에 “비클러스터형” 지원

이제 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에서 사용할 수 있는 `mssql_clustered` 플래그의 기본값은 `None`이며, False로 설정할 수 있습니다. False로 설정하면 특히 기본 키에 대해 NONCLUSTERED 키워드가 렌더링되어, 다른 인덱스를 “클러스터형”으로 사용할 수 있습니다.

더 보기

[클러스터형 인덱스 지원](../dialects/mssql.md#mssql-indexes)

### 이제 legacy_schema_aliasing 플래그가 False로 설정됩니다

SQLAlchemy 1.0.5는 MSSQL 방언에 `legacy_schema_aliasing` 플래그를 도입하여 이른바 “레거시 모드” 별칭 지정을 끌 수 있게 했습니다. 이 별칭 지정은 스키마로 한정된 테이블을 별칭으로 바꾸려고 시도합니다. 다음과 같은 테이블이 있을 때:

```python
account_table = Table(
    "account",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("info", String(100)),
    schema="customer_schema",
)
```

레거시 동작 모드는 스키마로 한정된 테이블 이름을 별칭으로 바꾸려고 시도합니다:

```pycon+sql
>>> eng = create_engine("mssql+pymssql://mydsn", legacy_schema_aliasing=True)
>>> print(account_table.select().compile(eng))
SELECT account_1.id, account_1.info
FROM customer_schema.account AS account_1
```

그러나 이 별칭 지정은 불필요한 것으로 드러났으며, 많은 경우 잘못된 SQL을 생성합니다.

SQLAlchemy 1.1에서는 이제 `legacy_schema_aliasing` 플래그의 기본값이 False이므로, 이 동작 모드가 비활성화되고 MSSQL 방언이 스키마로 한정된 테이블에서 정상적으로 동작합니다. 이 동작에 의존할 수 있는 애플리케이션은 플래그를 다시 True로 설정하세요.

[#3434](https://www.sqlalchemy.org/trac/ticket/3434)

## 방언 개선 및 변경 - Oracle

### SKIP LOCKED 지원

Core와 ORM 모두에서 새 매개변수 [`GenerativeSelect.with_for_update.skip_locked`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update.params.skip_locked "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")는 “SELECT…FOR UPDATE” 또는 “SELECT.. FOR SHARE” 쿼리에 “SKIP LOCKED” 접미사를 생성합니다.
