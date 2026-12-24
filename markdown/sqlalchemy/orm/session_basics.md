<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/session_basics.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Session 기초

## Session은 무엇을 하나요?

가장 일반적인 의미에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 데이터베이스와의 모든 대화를 설정하며, 수명 동안 로드했거나 연관시킨 모든 객체의 “보관 구역”을 나타냅니다. ORM 매핑된 객체를 반환하고 수정하는 SELECT와 다른 쿼리를 수행하는 인터페이스를 제공합니다. ORM 객체 자체는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 내부의 [아이덴티티 맵](../glossary.md#term-identity-map)이라는 구조에서 관리됩니다. 이는 각 객체의 고유한 복사본을 관리하는 데이터 구조이며, 여기서 “고유하다”는 것은 “특정 기본 키를 가진 객체가 하나뿐”이라는 뜻입니다.

가장 흔한 사용 패턴에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 대체로 상태가 없는 형태로 시작합니다. 쿼리를 실행하거나 다른 객체를 영속화하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 연결 리소스를 요청한 다음, 그 연결에서 트랜잭션을 설정합니다. 이 트랜잭션은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 트랜잭션을 커밋하거나 롤백하라고 지시할 때까지 유효합니다. 트랜잭션이 끝나면 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관된 연결 리소스는 엔진이 관리하는 연결 풀로 [해제됩니다](../glossary.md#term-released). 그런 다음 새 연결을 체크아웃하면서 새 트랜잭션이 시작됩니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 관리하는 ORM 객체는 [계측되어](../glossary.md#term-instrumented) 있어서, Python 프로그램에서 어트리뷰트나 컬렉션이 수정될 때마다 변경 이벤트가 생성되고 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이를 기록합니다. 데이터베이스에 쿼리하려고 하거나 트랜잭션을 커밋하려고 할 때마다, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 먼저 메모리에 저장된 모든 대기 중인 변경 사항을 데이터베이스로 **플러시합니다**. 이를 [작업 단위](../glossary.md#term-unit-of-work) 패턴이라고 합니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때는 그것이 관리하는 ORM 매핑된 객체를, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 보유한 트랜잭션에 국한된 데이터베이스 행의 **프록시 객체**로 생각하면 유용합니다. 객체의 상태를 실제 데이터베이스의 내용과 일치하게 유지하기 위해, 다양한 이벤트가 객체로 하여금 데이터베이스에 다시 접근하여 동기화를 유지하게 합니다. 객체를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 “분리”하고 계속 사용할 수도 있지만 이 방식에는 주의할 점이 있습니다. 보통은 분리된 객체로 다시 작업하고 싶을 때 다른 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 다시 연관시켜, 데이터베이스 상태를 나타내는 본래의 일을 재개하게 하는 것이 의도된 방식입니다.

## Session 사용의 기초

여기서는 가장 기본적인 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 사용 패턴을 소개합니다.

### Session 열고 닫기

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 단독으로 생성하거나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 클래스를 사용하여 생성할 수 있습니다. 보통 처음에 연결의 원천으로 하나의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 전달합니다. 일반적인 사용법은 다음과 같습니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

# an Engine, which the Session will use for connection
# resources
engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/")

# create session and add objects
with Session(engine) as session:
    session.add(some_object)
    session.add(some_other_object)
    session.commit()
```

위에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 특정 데이터베이스 URL과 연관된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")으로 인스턴스화됩니다. 그런 다음 Python 컨텍스트 관리자(즉 `with:` 문)에서 사용하여 블록이 끝날 때 자동으로 닫히게 합니다. 이는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 호출하는 것과 동등합니다.

[`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출은 선택 사항이며, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 한 작업에 데이터베이스에 영속화할 새 데이터가 포함된 경우에만 필요합니다. SELECT 호출만 수행하고 변경 사항을 기록할 필요가 없었다면 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출은 불필요합니다.

참고

명시적으로든 컨텍스트 관리자를 사용해서든 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이 호출된 후에는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 모든 객체가 [만료됩니다](../glossary.md#term-expired). 즉 다음 트랜잭션 안에서 다시 로드되도록 내용이 지워집니다. 대신 이 객체들이 [분리되면](../glossary.md#term-detached), 이 동작을 비활성화하는 [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 매개변수를 사용하지 않는 한 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 다시 연관될 때까지 기능하지 않습니다. 자세한 내용은 [커밋](#session-committing) 섹션을 참고하세요.

### 시작 / 커밋 / 롤백 블록의 틀 잡기

데이터베이스에 데이터를 커밋하는 경우에는 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출과 트랜잭션의 전체 “틀”을 컨텍스트 관리자로 감쌀 수도 있습니다. 여기서 “틀”이란 모든 작업이 성공하면 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드를 호출하고, 예외가 발생하면 예외를 바깥으로 전파하기 전에 트랜잭션이 즉시 롤백되도록 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출한다는 뜻입니다. Python에서 이는 가장 기본적으로 다음과 같은 `try: / except: / else:` 블록으로 표현합니다:

```python
# verbose version of what a context manager will do
with Session(engine) as session:
    session.begin()
    try:
        session.add(some_object)
        session.add(some_other_object)
    except:
        session.rollback()
        raise
    else:
        session.commit()
```

위에서 보여 준 긴 형식의 작업 순서는, 같은 작업 순서에 대한 컨텍스트 관리자 인터페이스를 제공하는 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드가 반환하는 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 사용하여 더 간결하게 구현할 수 있습니다:

```python
# create session and add objects
with Session(engine) as session:
    with session.begin():
        session.add(some_object)
        session.add(some_other_object)
    # inner context calls session.commit(), if there were no exceptions
# outer context calls session.close()
```

더 간결하게 두 컨텍스트를 결합할 수 있습니다:

```python
# create session and add objects
with Session(engine) as session, session.begin():
    session.add(some_object)
    session.add(some_other_object)
# inner context calls session.commit(), if there were no exceptions
# outer context calls session.close()
```

### sessionmaker 사용하기

[`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")의 목적은 고정된 구성을 가진 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 팩토리를 제공하는 것입니다. 애플리케이션은 보통 모듈 범위에 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 두므로, [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")는 이 엔진을 대상으로 생성되는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 팩토리를 제공할 수 있습니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# an Engine, which the Session will use for connection
# resources, typically in module scope
engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/")

# a sessionmaker(), also in the same scope as the engine
Session = sessionmaker(engine)

# we can now construct a Session() without needing to pass the
# engine each time
with Session() as session:
    session.add(some_object)
    session.add(some_other_object)
    session.commit()
# closes the session
```

[`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")는 함수 수준 세션 / 연결의 모듈 수준 팩토리라는 점에서 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 유사합니다. 따라서 [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin")과 유사한 자체 [`sessionmaker.begin()`](session_api.md#sqlalchemy.orm.sessionmaker.begin "sqlalchemy.orm.sessionmaker.begin") 메서드도 있으며, 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 반환하고 시작/커밋/롤백 블록도 관리합니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# an Engine, which the Session will use for connection
# resources
engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/")

# a sessionmaker(), also in the same scope as the engine
Session = sessionmaker(engine)

# we can now construct a Session() and include begin()/commit()/rollback()
# at once
with Session.begin() as session:
    session.add(some_object)
    session.add(some_other_object)
# commits the transaction, closes the session
```

위에서 `with:` 블록이 끝나면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 트랜잭션이 커밋될 뿐 아니라 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")도 닫힙니다.

애플리케이션을 작성할 때 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 팩토리의 범위는 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")으로 만든 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체와 같아야 하며, 보통 모듈 수준이나 전역 범위입니다. 이 객체들은 모두 팩토리이므로 몇 개의 함수와 스레드에서든 동시에 사용할 수 있습니다.

더 보기

[`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")

### 쿼리하기

쿼리하는 주된 방법은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하여 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 만든 다음, [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 같은 메서드로 실행하여 결과를 반환받는 것입니다. 결과는 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 같은 하위 변형을 포함한 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체로 반환됩니다.

SQLAlchemy ORM 쿼리에 관한 완전한 안내는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다. 몇 가지 간단한 예는 다음과 같습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import Session

with Session(engine) as session:
    # query for ``User`` objects
    statement = select(User).filter_by(name="ed")

    # list of ``User`` objects
    user_obj = session.scalars(statement).all()

    # query for individual columns
    statement = select(User.name, User.fullname)

    # list of Row objects
    rows = session.execute(statement).all()
```

버전 2.0에서 변경: 이제 “2.0” 스타일 쿼리가 표준입니다. 1.x 계열에서의 마이그레이션 참고 사항은 [2.0 Migration - ORM Usage](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-query-usage)를 참고하세요.

더 보기

[ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)

### 새 항목 또는 기존 항목 추가하기

[`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")는 인스턴스를 세션에 넣는 데 사용합니다. [일시적(transient)](../glossary.md#term-transient)(즉 완전히 새로운) 인스턴스의 경우 다음 플러시 때 해당 인스턴스에 대한 INSERT가 일어나는 효과가 있습니다. [영속(persistent)](../glossary.md#term-persistent)(즉 이 세션이 로드한) 인스턴스는 이미 존재하므로 추가할 필요가 없습니다. [분리된(detached)](../glossary.md#term-detached)(즉 세션에서 제거된) 인스턴스는 이 메서드를 사용하여 세션에 다시 연관시킬 수 있습니다:

```python
user1 = User(name="user1")
user2 = User(name="user2")
session.add(user1)
session.add(user2)

session.commit()  # write changes to the database
```

항목의 리스트를 한 번에 세션에 추가하려면 [`Session.add_all()`](session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")을 사용합니다:

```python
session.add_all([item1, item2, item3])
```

[`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 작업은 `save-update` 캐스케이드를 따라 **연쇄 적용됩니다**. 자세한 내용은 [캐스케이드](cascades.md#unitofwork-cascades) 섹션을 참고하세요.

### 삭제하기

[`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드는 인스턴스를 삭제 대상으로 표시할 Session의 객체 목록에 넣습니다:

```python
# mark two objects to be deleted
session.delete(obj1)
session.delete(obj2)

# commit (or flush)
session.commit()
```

[`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")는 객체를 삭제 대상으로 표시하며, 그 결과 영향을 받는 각 기본 키에 대해 DELETE 문이 실행됩니다. 대기 중인 삭제가 플러시되기 전에는 “삭제”로 표시된 객체가 [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션에 있습니다. DELETE 후에는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거되며, 트랜잭션이 커밋된 후 이는 영구적이 됩니다.

[`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 작업과 관련하여, 특히 다른 객체 및 컬렉션에 대한 관계를 처리하는 방식에 여러 중요한 동작이 있습니다. 동작 방식에 관한 자세한 정보는 [캐스케이드](cascades.md#unitofwork-cascades) 섹션에 있지만, 일반적인 규칙은 다음과 같습니다.

- [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지시어를 통해 삭제된 객체와 관련된 매핑된 객체에 대응하는 행은 **기본적으로 삭제되지 않습니다**. 해당 객체에 삭제되는 행을 다시 참조하는 외래 키 제약 조건이 있으면 그 열은 NULL로 설정됩니다. 열이 null을 허용하지 않으면 제약 조건 위반이 발생합니다.
- “SET NULL”을 관련 객체 행의 DELETE로 바꾸려면 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 [delete](cascades.md#cascade-delete) 캐스케이드를 사용하세요.
- [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 통해 “다대다” 테이블로 연결된 테이블의 행은, 참조하는 객체가 삭제되면 모든 경우에 **삭제됩니다**.
- 관련 객체에 삭제되는 객체를 다시 참조하는 외래 키 제약 조건이 있고, 그 객체가 속한 관련 컬렉션이 현재 메모리에 로드되어 있지 않으면, 작업 단위는 모든 관련 행을 가져오는 SELECT를 내보내 그 기본 키 값으로 해당 관련 행에 UPDATE 또는 DELETE 문을 실행할 수 있게 합니다. 이런 방식으로 ORM은 추가 지시가 없어도, Core [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체에 ON DELETE CASCADE가 구성되어 있더라도 그 기능을 직접 수행합니다.
- [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 매개변수를 사용하면 이 동작을 조정하여 “ON DELETE CASCADE”에 더 자연스럽게 의존할 수 있습니다. True로 설정하면 이 SELECT 작업은 더 이상 일어나지 않지만, 로컬에 있는 행은 여전히 명시적인 SET NULL이나 DELETE의 대상이 됩니다. [`relationship.passive_deletes`](relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship")를 문자열 `"all"`로 설정하면 **모든** 관련 객체의 업데이트/삭제가 비활성화됩니다.
- 삭제 대상으로 표시된 객체에 대해 DELETE가 일어나더라도, 그 객체를 참조하는 컬렉션이나 객체 참조에서 객체가 자동으로 제거되지는 않습니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 만료되면 이러한 컬렉션을 다시 로드하여 객체가 더 이상 존재하지 않게 할 수 있습니다. 그러나 이러한 객체에 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 사용하는 대신, 객체를 컬렉션에서 제거하고 [delete-orphan](cascades.md#cascade-delete-orphan)을 사용하여 컬렉션 제거의 부수 효과로 삭제되게 하는 것이 좋습니다. 이에 대한 예는 [삭제에 관한 참고 사항 - 컬렉션과 스칼라 관계에서 참조되는 객체 삭제하기](cascades.md#session-deleting-from-collections) 섹션을 참고하세요.

더 보기

[delete](cascades.md#cascade-delete) - 주도 객체가 삭제될 때 관련 객체를 삭제 대상으로 표시하는 “삭제 캐스케이드”를 설명합니다.

[delete-orphan](cascades.md#cascade-delete-orphan) - 관련 객체가 주도 객체와의 연관에서 해제될 때 삭제 대상으로 표시하는 “고아 삭제 캐스케이드”를 설명합니다.

[삭제에 관한 참고 사항 - 컬렉션과 스칼라 관계에서 참조되는 객체 삭제하기](cascades.md#session-deleting-from-collections) - 메모리에서 관계를 새로 고치는 것과 관련한 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")의 중요한 배경 설명입니다.

### 플러시

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")을 기본 구성으로 사용하면 플러시 단계는 거의 항상 투명하게 수행됩니다. 구체적으로 플러시는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")나 [2.0 스타일](../glossary.md#term-1) [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 호출의 결과로 개별 SQL 문이 실행되기 전에, 그리고 트랜잭션이 커밋되기 전 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 안에서 일어납니다. [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 사용할 때 SAVEPOINT가 실행되기 전에도 일어납니다.

[`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 메서드를 호출하면 언제든지 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 플러시를 강제할 수 있습니다:

```python
session.flush()
```

특정 메서드의 범위 안에서 자동으로 일어나는 플러시를 **autoflush**라고 합니다. autoflush는 다음을 포함한 메서드의 시작 부분에서 일어나는, 구성 가능한 자동 플러시 호출로 정의됩니다.

- ORM 엔티티 및/또는 ORM 매핑된 어트리뷰트를 참조하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체처럼 ORM을 사용하는 SQL 구성 요소에 대해 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 다른 SQL 실행 메서드를 사용할 때
- 데이터베이스에 SQL을 보내기 위해 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 호출할 때
- 데이터베이스에 쿼리하기 전 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 메서드 안에서
- 객체를 [새로 고칠](#session-expiring) 때
- 로드되지 않은 객체 어트리뷰트에 대해 ORM [지연 로드](../glossary.md#term-lazy-load) 작업이 일어날 때

플러시가 **무조건** 일어나는 지점도 있습니다. 이 지점은 다음을 포함한 주요 트랜잭션 경계 안에 있습니다.

- [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드의 과정 안에서
- [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")가 호출될 때
- [`Session.prepare()`](session_api.md#sqlalchemy.orm.Session.prepare "sqlalchemy.orm.Session.prepare") 2PC 메서드를 사용할 때

앞의 항목 목록에 적용되는 **autoflush** 동작은 [`Session.autoflush`](session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session") 매개변수를 `False`로 전달하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 생성하면 비활성화할 수 있습니다:

```python
Session = sessionmaker(autoflush=False)
```

또한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 흐름 안에서 [`Session.no_autoflush`](session_api.md#sqlalchemy.orm.Session.no_autoflush "sqlalchemy.orm.Session.no_autoflush") 컨텍스트 관리자를 사용하여 autoflush를 일시적으로 비활성화할 수 있습니다:

```python
with mysession.no_autoflush:
    mysession.add(some_object)
    mysession.flush()
```

**다시 강조하면,** [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 처리할 대기 중인 변경 사항이 남아 있을 때 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")과 [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 같은 트랜잭션 메서드를 호출하면 “autoflush” 설정과 관계없이 플러시 과정이 **항상 일어납니다**.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [DBAPI](../glossary.md#term-DBAPI) 트랜잭션의 문맥 안에서만 데이터베이스에 SQL을 호출하므로, DBAPI가 [드라이버 수준 자동 커밋](../core/connections.md#dbapi-autocommit) 모드가 아니라면 모든 “플러시” 작업 자체도 데이터베이스 트랜잭션 안에서만 일어납니다(데이터베이스 트랜잭션의 [격리 수준](session_transaction.md#session-transaction-isolation)에 따릅니다). 즉 데이터베이스 연결이 트랜잭션 설정 안에서 [원자성](../glossary.md#term-atomicity)을 제공한다고 가정하면, 플러시 안의 개별 DML 문 중 하나라도 실패할 경우 전체 작업이 롤백됩니다.

플러시 안에서 실패가 발생했을 때 같은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 계속 사용하려면, 기반 트랜잭션이 이미 롤백되었더라도(데이터베이스 드라이버가 기술적으로 드라이버 수준 자동 커밋 모드인 경우에도) 플러시 실패 후 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 명시적으로 호출해야 합니다. 이는 이른바 “서브트랜잭션”의 전체 중첩 패턴을 일관되게 유지하기 위한 것입니다. FAQ 섹션 [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback)에 이 동작에 관한 더 자세한 설명이 있습니다.

더 보기

[“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback) - 플러시가 실패했을 때 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 호출해야 하는 이유에 관한 추가 배경 설명입니다.

### 기본 키로 가져오기

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 기본 키로 현재 메모리 내 객체를 참조하는 [아이덴티티 맵](../glossary.md#term-identity-map)을 활용하므로, 기본 키로 객체를 찾는 수단으로 [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드를 제공합니다. 이 메서드는 먼저 현재 아이덴티티 맵을 살펴본 다음 없는 값을 데이터베이스에 쿼리합니다. 예를 들어 기본 키 식별자가 `(5, )`인 `User` 엔티티를 찾으려면 다음과 같이 합니다:

```python
my_user = session.get(User, 5)
```

[`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")에는 튜플이나 딕셔너리로 전달할 수 있는 복합 기본 키 값을 위한 호출 형식과, 특정 로더 및 실행 옵션을 허용하는 추가 매개변수도 있습니다. 전체 매개변수 목록은 [`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")을 참고하세요.

더 보기

[`Session.get()`](session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")

### 만료 / 새로 고침

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때 자주 등장하는 중요한 고려 사항은, 데이터베이스에서 로드한 객체에 있는 상태를 트랜잭션의 현재 상태와 동기화된 상태로 유지하는 문제를 다루는 것입니다. SQLAlchemy ORM은 [아이덴티티 맵](../glossary.md#term-identity-map)이라는 개념을 바탕으로 하므로, SQL 쿼리에서 객체가 “로드”되면 특정 데이터베이스 식별자에 대응하는 고유한 Python 객체 인스턴스가 유지됩니다. 즉 같은 행에 대해 두 개의 개별 쿼리를 내보내 매핑된 객체를 받으면, 두 쿼리는 같은 Python 객체를 반환합니다:

```python
>>> u1 = session.scalars(select(User).where(User.id == 5)).one()
>>> u2 = session.scalars(select(User).where(User.id == 5)).one()
>>> u1 is u2
True
```

이에 따라 ORM이 쿼리에서 행을 받을 때 이미 로드된 객체에 대해서는 **어트리뷰트 채우기를 건너뜁니다**. 여기서 설계상의 가정은 완벽하게 격리된 트랜잭션을 가정하고, 트랜잭션이 격리되지 않은 정도만큼 애플리케이션이 필요에 따라 데이터베이스 트랜잭션에서 객체를 새로 고치는 조치를 취할 수 있다는 것입니다. FAQ 항목 [Session으로 데이터를 다시 로드하고 있는데 다른 곳에서 커밋한 변경 사항이 보이지 않습니다](../faq/sessions.md#faq-session-identity)에서 이 개념을 더 자세히 설명합니다.

ORM 매핑된 객체가 메모리에 로드되어 있을 때, 현재 트랜잭션의 새 데이터로 내용을 새로 고치는 일반적인 방법은 세 가지입니다.

- **expire() 메서드** - [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 메서드는 객체의 선택한 어트리뷰트 또는 모든 어트리뷰트의 내용을 지워, 다음에 접근할 때 예를 들어 [지연 로딩](../glossary.md#term-lazy-loading) 패턴을 사용하여 데이터베이스에서 로드되게 합니다:

  ```python
  session.expire(u1)
  u1.some_attribute  # <-- lazy loads from the transaction
  ```
- **refresh() 메서드** - 밀접하게 관련된 것이 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드입니다. 이 메서드는 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 메서드가 하는 모든 일을 하면서, 하나 이상의 SQL 쿼리도 즉시 내보내 객체의 내용을 실제로 새로 고칩니다:

  ```python
  session.refresh(u1)  # <-- emits a SQL query
  u1.some_attribute  # <-- is refreshed from the transaction
  ```
- **populate_existing() 메서드 또는 실행 옵션** - 이제 이것은 [기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing)에 문서화된 실행 옵션입니다. 레거시 형식으로는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드로 존재합니다. 어느 형식이든 이 작업은 쿼리에서 반환되는 객체를 데이터베이스의 내용으로 무조건 다시 채워야 함을 나타냅니다:

  ```python
  u2 = session.scalars(
      select(User).where(User.id == 5).execution_options(populate_existing=True)
  ).one()
  ```

새로 고침 / 만료 개념에 관한 추가 설명은 [새로 고침 / 만료](session_state_management.md#session-expire)에 있습니다.

더 보기

[새로 고침 / 만료](session_state_management.md#session-expire)

[Session으로 데이터를 다시 로드하고 있는데 다른 곳에서 커밋한 변경 사항이 보이지 않습니다](../faq/sessions.md#faq-session-identity)

### 임의의 WHERE 절을 사용하는 UPDATE와 DELETE

SQLAlchemy 2.0에는 ORM을 사용하는 여러 종류의 INSERT, UPDATE, DELETE 문을 실행하는 향상된 기능이 포함되어 있습니다. 문서는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)을 참고하세요.

더 보기

[ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

[사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](queryguide/dml.md#orm-queryguide-update-delete-where)

### 자동 시작

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에는 **autobegin**이라는 동작이 있습니다. 이는 객체 상태 변경과 관련한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 내부 상태의 수정이든 데이터베이스 연결이 필요한 작업이든, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 어떤 작업이라도 수행하는 즉시 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 내부적으로 자신을 “트랜잭션” 상태에 있다고 간주함을 나타냅니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 생성될 때는 트랜잭션 상태가 없습니다. [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")나 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 같은 메서드가 호출되거나, 마찬가지로 결과를 반환하기 위해 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 실행되거나(궁극적으로 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용합니다), [영속(persistent)](../glossary.md#term-persistent) 객체의 어트리뷰트가 수정되면 트랜잭션 상태가 자동으로 시작됩니다.

트랜잭션 상태는 [`Session.in_transaction()`](session_api.md#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction") 메서드에 접근하여 확인할 수 있으며, 이 메서드는 “autobegin” 단계가 진행되었는지를 나타내는 `True` 또는 `False`를 반환합니다. 보통은 필요하지 않지만 [`Session.get_transaction()`](session_api.md#sqlalchemy.orm.Session.get_transaction "sqlalchemy.orm.Session.get_transaction") 메서드는 이 트랜잭션 상태를 나타내는 실제 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 반환합니다.

[`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 호출하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 트랜잭션 상태를 명시적으로 시작할 수도 있습니다. 이 메서드를 호출하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 무조건 “트랜잭션” 상태가 됩니다. [시작 / 커밋 / 롤백 블록의 틀 잡기](#session-begin-commit-rollback-block)에서 설명한 대로 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 컨텍스트 관리자로 사용할 수 있습니다.

#### 암묵적 트랜잭션을 막기 위해 autobegin 비활성화하기

“autobegin” 동작은 [`Session.autobegin`](session_api.md#sqlalchemy.orm.Session.params.autobegin "sqlalchemy.orm.Session") 매개변수를 `False`로 설정하여 비활성화할 수 있습니다. 이 매개변수를 사용하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 명시적으로 호출하도록 요구합니다. 생성 시점은 물론 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback"), [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit"), [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드 중 어느 것이 호출된 후에도 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 새 트랜잭션을 암묵적으로 시작하지 않으며, 먼저 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 호출하지 않고 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하려고 하면 오류를 일으킵니다:

```python
with Session(engine, autobegin=False) as session:
    session.begin()  # <-- required, else InvalidRequestError raised on next call

    session.add(User(name="u1"))
    session.commit()

    session.begin()  # <-- required, else InvalidRequestError raised on next call

    u1 = session.scalar(select(User).filter_by(name="u1"))
```

버전 2.0에 추가: “autobegin” 동작을 비활성화할 수 있도록 [`Session.autobegin`](session_api.md#sqlalchemy.orm.Session.params.autobegin "sqlalchemy.orm.Session")을 추가했습니다.

### 커밋

[`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")은 현재 트랜잭션을 커밋하는 데 사용합니다. 핵심적으로 이는 진행 중인 트랜잭션이 있는 현재의 모든 데이터베이스 연결에 `COMMIT`을 내보냄을 나타냅니다. [DBAPI](../glossary.md#term-DBAPI)의 관점에서는 각 DBAPI 연결에서 `connection.commit()` DBAPI 메서드가 호출된다는 뜻입니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 트랜잭션이 없는 경우, 즉 이전 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 이후 이 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아무 작업도 호출되지 않은 경우, 이 메서드는 내부 전용의 “논리적” 트랜잭션을 시작하고 커밋합니다. 이 트랜잭션은 플러시할 대기 중인 변경 사항이 감지되지 않는 한 보통 데이터베이스에 영향을 주지 않지만, 이벤트 핸들러와 객체 만료 규칙은 여전히 호출합니다.

[`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 작업은 해당 데이터베이스 연결에 COMMIT을 내보내기 전에 무조건 [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")를 실행합니다. 대기 중인 변경 사항이 감지되지 않으면 데이터베이스에 SQL을 내보내지 않습니다. 이 동작은 구성할 수 없으며 [`Session.autoflush`](session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session") 매개변수의 영향을 받지 않습니다.

그 후 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 바인딩되어 있다고 가정하면, [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")은 시작된 실제 데이터베이스 트랜잭션이 있을 경우 이를 COMMIT합니다. 커밋 후 그 트랜잭션과 연관된 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 닫히고, 그 기반 DBAPI 연결은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관된 연결 풀로 [해제됩니다](../glossary.md#term-released).

여러 엔진에 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우(예를 들어 [분할 전략](persistence_techniques.md#session-partitioning)에서 설명한 것처럼), 커밋되는 “논리적” 트랜잭션 안에서 사용 중인 각 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") / [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대해 같은 COMMIT 단계가 진행됩니다. [2단계 기능](session_transaction.md#session-twophase)을 활성화하지 않는 한 이러한 데이터베이스 트랜잭션은 서로 조율되지 않습니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 직접 바인딩하여 다른 연결 상호 작용 패턴을 사용할 수도 있습니다. 이 경우 외부에서 관리되는 트랜잭션이 있다고 가정하며 실제 COMMIT은 자동으로 실행되지 않습니다. 이 패턴에 관한 배경 설명은 [외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)](session_transaction.md#session-external-transaction) 섹션을 참고하세요.

마지막으로 트랜잭션이 종료되면서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 모든 객체가 [만료됩니다](../glossary.md#term-expired). 이는 어트리뷰트 접근을 통해서든 SELECT 결과에 있어서든, 다음에 인스턴스에 접근할 때 최신 상태를 받게 하기 위한 것입니다. 이 동작은 [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 플래그로 제어할 수 있으며, 이 동작이 바람직하지 않을 때는 `False`로 설정할 수 있습니다.

더 보기

[자동 시작](#session-autobegin)

### 롤백

[`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")은 현재 트랜잭션이 있으면 롤백합니다. 트랜잭션이 없으면 이 메서드는 조용히 통과합니다.

기본 구성의 세션에서, [autobegin](#session-autobegin)이나 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드의 명시적 호출로 트랜잭션이 시작된 후 롤백된 세션의 상태는 다음과 같습니다.

> - 데이터베이스 트랜잭션이 롤백됩니다. 하나의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우, 이는 현재 사용 중인 최대 하나의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 ROLLBACK을 내보낸다는 뜻입니다. 여러 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 경우, 체크아웃된 모든 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 ROLLBACK을 내보냅니다.
> - 데이터베이스 연결이 [해제됩니다](../glossary.md#term-released). 이는 [커밋](#session-committing)에서 언급한 것과 같은 연결 관련 동작을 따릅니다. 즉 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에서 얻은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 닫히고, DBAPI 연결은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 안의 연결 풀로 [해제됩니다](../glossary.md#term-released). 새 트랜잭션이 시작되는 경우 그때 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 새 연결을 체크아웃합니다.
> - [외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)](session_transaction.md#session-external-transaction)에서 설명한 것처럼 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 직접 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우, 이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 롤백 동작은 [`Session.join_transaction_mode`](session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session") 매개변수가 지정하는 동작을 따르며, 세이브포인트 롤백이나 실제 ROLLBACK 실행이 포함될 수 있습니다.
> - 트랜잭션의 수명 동안 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")에 추가될 때 처음에 [대기(pending)](../glossary.md#term-pending) 상태였던 객체는 INSERT 문이 롤백되는 것에 맞추어 제거됩니다. 어트리뷰트의 상태는 바뀌지 않습니다.
> - 트랜잭션의 수명 동안 [삭제된(deleted)](../glossary.md#term-deleted) 것으로 표시된 객체는 DELETE 문이 롤백되는 것에 맞추어 [영속(persistent)](../glossary.md#term-persistent) 상태로 되돌아갑니다. 그 객체가 트랜잭션 안에서 먼저 [대기(pending)](../glossary.md#term-pending) 상태였다면 그 작업이 대신 우선한다는 점에 유의하세요.
> - 제거되지 않은 모든 객체는 완전히 만료됩니다. 이는 [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 설정과 관계없습니다.

이러한 상태를 이해하면 롤백이 일어난 후에도 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 안전하게 계속 사용할 수 있습니다.

버전 1.4에서 변경: 이제 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 [autobegin](#session-autobegin)에서 설명한 지연된 “시작” 동작을 제공합니다. 트랜잭션이 시작되지 않았으면 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")과 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 같은 메서드는 아무 효과가 없습니다. 1.4 이전에는 비자동 커밋 모드에서 트랜잭션이 항상 암묵적으로 존재했으므로 이 동작이 관찰되지 않았습니다.

[`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")가 보통 기본 키, 외래 키, “null 허용 안 함” 제약 조건 위반 같은 이유로 실패하면 ROLLBACK이 자동으로 실행됩니다(현재 부분 실패 후 플러시를 계속하는 것은 불가능합니다). 그러나 이 시점에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 “비활성”이라는 상태가 되며, 호출하는 애플리케이션은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 다시 사용 가능한 상태로 돌아갈 수 있도록 항상 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 명시적으로 호출해야 합니다(단순히 닫고 버릴 수도 있습니다). 추가 설명은 FAQ 항목 [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback)을 참고하세요.

더 보기

[자동 시작](#session-autobegin)

### 닫기

[`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 세션에서 모든 ORM 매핑된 객체를 제거하는 [`Session.expunge_all()`](session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all")을 실행하고, 바인딩된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 트랜잭션/연결 리소스를 [해제합니다](../glossary.md#term-releases). 연결이 연결 풀로 반환되면 트랜잭션 상태도 롤백됩니다.

기본적으로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 닫히면 본질적으로 처음 생성되었을 때의 원래 상태가 되며 **다시 사용할 수 있습니다**. 이런 의미에서 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 “데이터베이스 닫기” 메서드라기보다 깨끗한 상태로 되돌리는 “재설정”에 가깝습니다. 이 동작 모드에서 [`Session.reset()`](session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") 메서드는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")의 별칭이며 같은 방식으로 동작합니다.

[`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")의 기본 동작은 [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session") 매개변수를 `False`로 설정하여 바꿀 수 있습니다. 이는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 호출된 후 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 재사용할 수 없음을 나타냅니다. 이 동작 모드에서 [`Session.reset()`](session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") 메서드는 세션을 여러 번 “재설정”할 수 있게 하며, [`Session.close_resets_only`](session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `True`로 설정된 경우의 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")처럼 동작합니다.

버전 2.0.22에 추가.

특히 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이나 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 사용하지 않는 경우, 끝에서 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위를 제한할 것을 권장합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 컨텍스트 관리자로 사용하면 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")가 호출되도록 보장할 수 있습니다:

```python
with Session(engine) as session:
    result = session.execute(select(User))

# closes session automatically
```

버전 1.4에서 변경: [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 [autobegin](#session-autobegin)에서 설명한 지연된 “시작” 동작을 제공합니다. [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 호출된 후 더 이상 즉시 새 트랜잭션을 시작하지 않습니다.

## Session 자주 묻는 질문

이 시점이면 많은 사용자가 이미 세션에 관한 질문을 가지고 있을 것입니다. 이 섹션은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때 마주치는 가장 기본적인 문제에 관한 작은 FAQ를 제공합니다([진짜 FAQ](../faq/index.md)도 있습니다).

### [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")는 언제 만드나요?

애플리케이션의 전역 범위 어딘가에서 단 한 번 만듭니다. 애플리케이션 구성의 일부로 보아야 합니다. 예를 들어 애플리케이션의 패키지에 .py 파일이 세 개 있다면 `__init__.py` 파일에 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 줄을 넣을 수 있습니다. 그때부터 다른 모듈에서는 “from mypackage import Session”이라고 하면 됩니다. 그러면 다른 모든 곳에서는 [`Session()`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")만 사용하고, 그 세션의 구성은 중앙의 그 지점에서 제어됩니다.

애플리케이션이 시작되어 임포트를 수행하지만 어떤 데이터베이스에 연결할지 모르는 경우, 나중에 [`sessionmaker.configure()`](session_api.md#sqlalchemy.orm.sessionmaker.configure "sqlalchemy.orm.sessionmaker.configure")를 사용하여 “클래스” 수준에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 엔진에 바인딩할 수 있습니다.

이 섹션의 예제에서는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 실제로 호출하는 줄 바로 위에서 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 만드는 모습을 자주 보여 줍니다. 하지만 이는 어디까지나 예를 들기 위한 것입니다! 실제로 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")는 모듈 수준 어딘가에 있을 것입니다. 그리고 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 인스턴스화하는 호출은 애플리케이션에서 데이터베이스 대화가 시작되는 지점에 놓일 것입니다.

### [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 언제 생성하고, 언제 커밋하고, 언제 닫나요?

요약

1. 일반적인 규칙으로, 세션의 수명 주기를 데이터베이스 데이터에 접근하거나 이를 조작하는 함수 및 객체와 **분리하여 외부에** 두세요. 이는 예측 가능하고 일관된 트랜잭션 범위를 달성하는 데 큰 도움이 됩니다.
2. 트랜잭션이 어디서 시작되고 끝나는지 명확히 파악하고, 트랜잭션을 **짧게** 유지하세요. 즉 무기한 열어 두지 말고 일련의 작업이 끝날 때 끝나게 해야 합니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 보통 데이터베이스 접근이 예상될 수 있는 논리적 작업의 시작 부분에서 생성합니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 데이터베이스와 통신하는 데 사용될 때마다 통신을 시작하는 즉시 데이터베이스 트랜잭션을 시작합니다. 이 트랜잭션은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 롤백되거나, 커밋되거나, 닫힐 때까지 진행 중인 상태로 남습니다. 이전 트랜잭션이 끝난 후 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다시 사용하면 새 트랜잭션을 시작합니다. 따라서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 수명은 많은 트랜잭션에 걸칠 수 있지만 한 번에 하나의 트랜잭션만 가질 수 있습니다. 이 두 개념을 각각 **트랜잭션 범위**와 **세션 범위**라고 부릅니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위를 시작하고 끝낼 최적의 지점을 결정하는 일은 보통 그리 어렵지 않지만, 애플리케이션 아키텍처가 매우 다양하므로 까다로운 상황이 생길 수 있습니다.

몇 가지 예시 시나리오는 다음과 같습니다.

- 웹 애플리케이션. 이 경우 사용 중인 웹 프레임워크가 제공하는 SQLAlchemy 통합을 활용하는 것이 가장 좋습니다. 그렇지 않은 경우 기본 패턴은 웹 요청이 시작될 때 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들고, POST, PUT, DELETE를 수행하는 웹 요청이 끝날 때 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드를 호출한 다음, 웹 요청이 끝날 때 세션을 닫는 것입니다. [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session")을 False로 설정하는 것도 보통 좋은 생각입니다. 그러면 트랜잭션이 이미 커밋된 경우 뷰 계층 안에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 온 객체에 이후 접근할 때 객체를 새로 고치기 위해 새 SQL 쿼리를 내보낼 필요가 없습니다.
- 자식 프로세스를 포크하는 백그라운드 데몬은 각 자식 프로세스에 국한된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들고, 포크가 처리하는 “작업”의 수명 동안 그 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 작업한 다음, 작업이 완료되면 정리하는 것이 좋습니다.
- 명령줄 스크립트의 경우 애플리케이션은 프로그램이 작업을 시작할 때 설정되는 하나의 전역 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들고, 프로그램이 작업을 완료하는 시점에 커밋합니다.
- GUI 인터페이스 기반 애플리케이션의 경우 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위는 버튼 누르기처럼 사용자가 생성한 이벤트의 범위 안에 두는 것이 가장 좋을 수 있습니다. 또는 사용자가 일련의 레코드를 “열고” 나서 “저장”하는 것처럼 명시적인 사용자 상호 작용에 범위를 대응시킬 수도 있습니다.

일반적인 규칙으로, 애플리케이션은 특정 데이터를 다루는 함수의 *외부에서* 세션의 수명 주기를 관리해야 합니다. 이는 데이터 관련 작업이 그 데이터에 접근하고 조작하는 문맥을 알 필요가 없게 하는 근본적인 관심사 분리입니다.

예를 들어 **이렇게 하지 마세요**:

```python
### this is the **wrong way to do it** ###

class ThingOne:
    def go(self):
        session = Session()
        try:
            session.execute(update(FooBar).values(x=5))
            session.commit()
        except:
            session.rollback()
            raise

class ThingTwo:
    def go(self):
        session = Session()
        try:
            session.execute(update(Widget).values(q=18))
            session.commit()
        except:
            session.rollback()
            raise

def run_my_program():
    ThingOne().go()
    ThingTwo().go()
```

세션(그리고 보통 트랜잭션)의 수명 주기를 **분리하여 외부에** 두세요. 아래 예는 그 모습을 보여 주며, 추가로 Python 컨텍스트 관리자(즉 `with:` 키워드)를 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 그 트랜잭션의 범위를 자동으로 관리합니다:

```python
### this is a **better** (but not the only) way to do it ###

class ThingOne:
    def go(self, session):
        session.execute(update(FooBar).values(x=5))

class ThingTwo:
    def go(self, session):
        session.execute(update(Widget).values(q=18))

def run_my_program():
    with Session() as session:
        with session.begin():
            ThingOne().go(session)
            ThingTwo().go(session)
```

버전 1.4에서 변경: 외부 도우미 함수를 사용하지 않고도 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 컨텍스트 관리자로 사용할 수 있습니다.

### Session은 캐시인가요?

음… 아닙니다. [아이덴티티 맵](../glossary.md#term-identity-map) 패턴을 구현하고 기본 키를 키로 하여 객체를 저장한다는 점에서 어느 정도 캐시처럼 쓰입니다. 그러나 어떤 종류의 쿼리 캐싱도 하지 않습니다. 즉 `session.scalars(select(Foo).filter_by(name='bar'))`라고 하면, `Foo(name='bar')`가 바로 거기 아이덴티티 맵에 있더라도 세션은 이를 알지 못합니다. 데이터베이스에 SQL을 실행하고 행을 받아야 하며, 행의 기본 키를 확인하고 *나서야* 로컬 아이덴티티 맵을 살펴보고 객체가 이미 거기 있음을 알 수 있습니다. `query.get({some primary key})`라고 할 때만 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")이 쿼리를 실행할 필요가 없습니다.

또한 Session은 기본적으로 약한 참조를 사용하여 객체 인스턴스를 저장합니다. 이 역시 Session을 캐시로 사용하려는 목적에 맞지 않습니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 모두가 객체의 “레지스트리”로 참조하는 전역 객체가 되도록 설계되지 않았습니다. 그것은 **2차 캐시**의 역할에 더 가깝습니다. SQLAlchemy는 [Dogpile 캐싱](examples.md#examples-caching) 예제를 통해 [dogpile.cache](https://dogpilecache.readthedocs.io/)를 사용하여 2차 캐싱을 구현하는 패턴을 제공합니다.

### 특정 객체의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")은 어떻게 얻나요?

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")에서 사용할 수 있는 [`Session.object_session()`](session_api.md#sqlalchemy.orm.Session.object_session "sqlalchemy.orm.Session.object_session") 클래스 메서드를 사용하세요:

```python
session = Session.object_session(someobject)
```

더 새로운 [런타임 검사 API](../core/inspection.md#core-inspection-toplevel) 시스템도 사용할 수 있습니다:

```python
from sqlalchemy import inspect

session = inspect(someobject).session
```

### Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 **하나의 데이터베이스 트랜잭션**을 나타내는 **변경 가능하고 상태가 있는** 객체입니다. 따라서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 인스턴스는 **신중한 동기화 없이는 동시 스레드나 asyncio 작업 사이에 공유할 수 없습니다**. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 **비동시적인** 방식으로 사용하도록 만들어졌습니다. 즉 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 특정 인스턴스는 한 번에 하나의 스레드나 작업에서만 사용해야 합니다.

SQLAlchemy의 [asyncio](extensions/asyncio.md#asyncio-toplevel) 확장에 있는 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 사용할 때, 이 객체는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 위의 얇은 프록시일 뿐이며 같은 규칙이 적용됩니다. 이는 **동기화되지 않고 변경 가능하며 상태가 있는 객체**이므로, 하나의 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 인스턴스를 여러 asyncio 작업에서 동시에 사용하는 것은 안전하지 **않습니다**.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 인스턴스는 하나의 논리적 데이터베이스 트랜잭션을 나타내며, 객체가 바인딩된 특정 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`AsyncEngine`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")에 대해 한 번에 하나의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")만 참조합니다(이 객체들은 모두 동시에 여러 엔진에 바인딩될 수 있지만, 이 경우에도 한 트랜잭션의 범위 안에서는 엔진마다 하나의 연결만 사용됩니다).

트랜잭션 안의 데이터베이스 연결도 비동시적이고 순차적인 방식으로 조작하도록 만들어진 상태가 있는 객체입니다. 명령은 연결에 순서대로 실행되며, 데이터베이스 서버는 실행된 순서 그대로 처리합니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이 연결에 명령을 내보내고 결과를 받는 동안, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체도 이 연결에 있는 명령과 데이터의 상태에 맞추어 내부 상태 변화를 거칩니다. 이 상태에는 트랜잭션이 시작, 커밋, 롤백되었는지, 어떤 SAVEPOINT가 사용 중인지, 그리고 개별 데이터베이스 행의 상태와 로컬 ORM 매핑된 객체의 세밀한 동기화가 포함됩니다.

동시성을 위한 데이터베이스 애플리케이션을 설계할 때 적절한 모델은 각 동시 작업 / 스레드가 자체 데이터베이스 트랜잭션으로 작업하는 것입니다. 데이터베이스 동시성 문제를 논의할 때 사용하는 표준 용어가 **여러 동시 트랜잭션**인 이유가 바로 이것입니다. 전통적인 RDMS에는 여러 명령을 동시에 받아 처리하는 하나의 데이터베이스 트랜잭션에 해당하는 것이 없습니다.

따라서 SQLAlchemy의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 동시성 모델은 **스레드마다 Session 하나, 작업마다 AsyncSession 하나**입니다. 여러 스레드를 사용하거나 `asyncio.gather()` 같은 API를 사용할 때처럼 asyncio에서 여러 작업을 사용하는 애플리케이션은, 각 스레드에 자체 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 있고 각 asyncio 작업에 자체 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있도록 해야 합니다.

이렇게 사용하도록 보장하는 가장 좋은 방법은 스레드나 작업 안에 있는 최상위 Python 함수에서 [표준 컨텍스트 관리자 패턴](#session-getting)을 로컬로 사용하는 것입니다. 그러면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`AsyncSession`](extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 수명이 로컬 범위 안에서 유지됩니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 필요로 하는 특정 함수와 메서드에 전달할 수 없어 “전역” [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 두는 것이 유리한 애플리케이션의 경우, [`scoped_session`](contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 방식이 “스레드 로컬” [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 제공할 수 있습니다. 배경 설명은 [컨텍스트/스레드 로컬 세션](contextual.md#unitofwork-contextual) 섹션을 참고하세요. asyncio 문맥에서는 [`async_scoped_session`](extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session") 객체가 [`scoped_session`](contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에 대응하지만, 사용자 정의 “context” 함수가 필요하므로 구성하기가 더 까다롭습니다.
