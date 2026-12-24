<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/session_transaction.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 트랜잭션과 연결 관리

## 트랜잭션 관리하기

버전 1.4에서 변경: 세션 트랜잭션 관리가 더 명확하고 사용하기 쉽게 개정되었습니다. 특히 이제 “autobegin” 동작을 제공하므로, 레거시 “autocommit” 모드를 사용하지 않고도 트랜잭션이 시작되는 시점을 제어할 수 있습니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이라는 객체를 사용하여 한 번에 하나의 “가상” 트랜잭션의 상태를 추적합니다. 이 객체는 필요에 따라 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 바인딩된 기반 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")(하나 이상)을 활용하여 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로 실제 연결 수준 트랜잭션을 시작합니다.

이 “가상” 트랜잭션은 필요할 때 자동으로 만들어지며, [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드로 시작할 수도 있습니다. 가능한 한 최대로, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만드는 수준과 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 범위를 관리하는 수준 모두에서 Python 컨텍스트 관리자 사용이 지원됩니다.

아래에서는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 시작한다고 가정합니다:

```python
from sqlalchemy.orm import Session

session = Session(engine)
```

이제 컨텍스트 관리자를 사용하여 경계가 정해진 트랜잭션 안에서 작업을 실행할 수 있습니다:

```python
with session.begin():
    session.add(some_object())
    session.add(some_other_object())
# commits transaction at the end, or rolls back if there
# was an exception raised
```

위의 컨텍스트가 끝날 때 예외가 발생하지 않았다고 가정하면, 대기 중인 모든 객체가 데이터베이스로 플러시되고 데이터베이스 트랜잭션이 커밋됩니다. 위의 블록 안에서 예외가 발생했다면 트랜잭션이 롤백됩니다. 두 경우 모두 블록을 벗어난 후 위의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이후의 트랜잭션에서 사용할 준비가 되어 있습니다.

[`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드는 선택 사항이며, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 필요에 따라 트랜잭션을 자동으로 시작하는 진행하면서 커밋(commit-as-you-go) 방식으로도 사용할 수 있습니다. 이때는 커밋하거나 롤백하기만 하면 됩니다:

```python
session = Session(engine)

session.add(some_object())
session.add(some_other_object())

session.commit()  # commits

# will automatically begin again
result = session.execute(text("< some select statement >"))
session.add_all([more_objects, ...])
session.commit()  # commits

session.add(still_another_object)
session.flush()  # flush still_another_object
session.rollback()  # rolls back still_another_object
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체에는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 있습니다. 아직 커밋되거나 롤백되지 않은 트랜잭션 안에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 시작되었다면, 이 메서드는 그 트랜잭션을 취소(즉 롤백)하고 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 상태에 포함된 모든 객체도 제거합니다. [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이나 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")의 호출이 보장되지 않는 방식(예: 컨텍스트 관리자 등의 안이 아닌 경우)으로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용한다면, [`close`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 사용하여 모든 리소스가 해제되도록 할 수 있습니다:

```python
# expunges all objects, releases all transactions unconditionally
# (with rollback), releases all database connections back to their
# engines
session.close()
```

마지막으로 세션 생성 / 닫기 과정 자체를 컨텍스트 관리자로 실행할 수 있습니다. 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 사용 범위를 고정된 블록 안으로 한정하는 가장 좋은 방법입니다. 먼저 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성자로 보여 줍니다:

```python
with Session(engine) as session:
    session.add(some_object())
    session.add(some_other_object())

    session.commit()  # commits

    session.add(still_another_object)
    session.flush()  # flush still_another_object

    session.commit()  # commits

    result = session.execute(text("<some SELECT statement>"))

# remaining transactional state from the .execute() call is
# discarded
```

마찬가지로 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")도 같은 방식으로 사용할 수 있습니다:

```python
Session = sessionmaker(engine)

with Session() as session:
    with session.begin():
        session.add(some_object)
    # commits

# closes the Session
```

[`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 자체에는 두 작업을 한꺼번에 수행할 수 있게 하는 [`sessionmaker.begin()`](session_api.md#sqlalchemy.orm.sessionmaker.begin "sqlalchemy.orm.sessionmaker.begin") 메서드가 있습니다:

```python
with Session.begin() as session:
    session.add(some_object)
```

### SAVEPOINT 사용하기

기반 엔진이 지원하면 [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 메서드를 사용하여 SAVEPOINT 트랜잭션의 경계를 정할 수 있습니다:

```python
Session = sessionmaker()

with Session.begin() as session:
    session.add(u1)
    session.add(u2)

    nested = session.begin_nested()  # establish a savepoint
    session.add(u3)
    nested.rollback()  # rolls back u3, keeps u1 and u2

# commits u1 and u2
```

[`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 호출할 때마다 현재 데이터베이스 트랜잭션의 범위 안에서 새 “BEGIN SAVEPOINT” 명령을 데이터베이스에 내보내고(진행 중인 트랜잭션이 없으면 시작합니다), 이 SAVEPOINT에 대한 핸들을 나타내는 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 타입의 객체를 반환합니다. 이 객체의 `.commit()` 메서드를 호출하면 데이터베이스에 “RELEASE SAVEPOINT”를 내보내고, 대신 `.rollback()` 메서드를 호출하면 “ROLLBACK TO SAVEPOINT”를 내보냅니다. 이를 감싸는 데이터베이스 트랜잭션은 계속 진행 중인 상태로 남습니다.

[`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")는 보통 컨텍스트 관리자로 사용합니다. 아래 예와 같이 전체 트랜잭션을 롤백하지 않고, 트랜잭션 상태의 해당 부분에 대한 롤백과 함께 인스턴스별 특정 오류를 잡을 수 있습니다:

```python
for record in records:
    try:
        with session.begin_nested():
            session.merge(record)
    except:
        print("Skipped record %s" % record)
session.commit()
```

[`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")가 제공하는 컨텍스트 관리자가 완료되면 세이브포인트를 “커밋”하며, 여기에는 대기 중인 모든 상태를 플러시하는 일반적인 동작이 포함됩니다. 오류가 발생하면 세이브포인트가 롤백되고, 변경된 객체에 국한된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태가 만료됩니다.

이 패턴은 PostgreSQL을 사용하면서 중복 행을 감지하기 위해 [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")를 잡는 것과 같은 상황에 이상적입니다. PostgreSQL은 이런 오류가 발생하면 보통 전체 트랜잭션을 중단하지만, SAVEPOINT를 사용하면 바깥쪽 트랜잭션이 유지됩니다. 아래 예에서는 데이터 목록을 데이터베이스에 영속화하면서, 전체 작업을 롤백하지 않고 가끔 나오는 “중복된 기본 키” 레코드를 건너뜁니다:

```python
from sqlalchemy import exc

with session.begin():
    for record in records:
        try:
            with session.begin_nested():
                obj = SomeRecord(id=record["identifier"], name=record["name"])
                session.add(obj)
        except exc.IntegrityError:
            print(f"Skipped record {record} - row already exists")
```

[`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 호출하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 먼저 현재 대기 중인 모든 상태를 데이터베이스로 플러시합니다. 이는 보통 자동 플러시를 비활성화하는 데 사용하는 [`Session.autoflush`](session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session") 매개변수의 값과 관계없이 무조건 일어납니다. 이 동작의 근거는 이 중첩 트랜잭션에서 롤백이 일어날 때 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 SAVEPOINT의 범위 안에서 만들어진 메모리 내 상태를 만료시키면서도, 만료된 객체가 새로 고쳐질 때 SAVEPOINT가 시작되기 전 객체 그래프의 상태를 데이터베이스에서 다시 로드할 수 있게 하기 위한 것입니다.

최신 버전의 SQLAlchemy에서는 [`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")가 시작한 SAVEPOINT가 롤백되면, SAVEPOINT가 만들어진 후 수정된 메모리 내 객체 상태는 만료되지만 SAVEPOINT가 시작된 후 변경되지 않은 다른 객체 상태는 유지됩니다. 이는 영향을 받지 않은 데이터를 데이터베이스에서 새로 고칠 필요 없이 이후 작업에서 계속 사용할 수 있게 하기 위한 것입니다.

더 보기

[`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") - Core 세이브포인트 API

### 세션 수준 트랜잭션 제어와 엔진 수준 트랜잭션 제어

Core의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 ORM의 `_session.Session`은 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 수준에서도, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 수준에서도 동등한 트랜잭션 의미 체계를 제공합니다. 다음 섹션에서는 아래 체계에 따라 이러한 시나리오를 자세히 설명합니다.

```text
ORM                                           Core
-----------------------------------------     -----------------------------------
sessionmaker                                  Engine
Session                                       Connection
sessionmaker.begin()                          Engine.begin()
some_session.commit()                         some_connection.commit()
with some_sessionmaker() as session:          with some_engine.connect() as conn:
with some_sessionmaker.begin() as session:    with some_engine.begin() as conn:
with some_session.begin_nested() as sp:       with some_connection.begin_nested() as sp:
```

#### 진행하면서 커밋(Commit as you go)

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 모두 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드와 [`Connection.rollback()`](../core/connections.md#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드를 제공합니다. SQLAlchemy 2.0 스타일 동작을 사용하면 이 메서드는 모든 경우에 **가장 바깥쪽** 트랜잭션에 영향을 줍니다. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우 [`Session.autobegin`](session_api.md#sqlalchemy.orm.Session.params.autobegin "sqlalchemy.orm.Session")을 기본값인 `True`로 둔다고 가정합니다.

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"):

```python
engine = create_engine("postgresql+psycopg2://user:pass@host/dbname")

with engine.connect() as conn:
    conn.execute(
        some_table.insert(),
        [
            {"data": "some data one"},
            {"data": "some data two"},
            {"data": "some data three"},
        ],
    )
    conn.commit()
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"):

```python
Session = sessionmaker(engine)

with Session() as session:
    session.add_all(
        [
            SomeClass(data="some data one"),
            SomeClass(data="some data two"),
            SomeClass(data="some data three"),
        ]
    )
    session.commit()
```

#### 한 번 시작(Begin Once)

[`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 모두 [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 메서드를 제공합니다. 이 메서드는 SQL 문을 실행할 새 객체(각각 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"))를 마련한 다음, 그 객체의 시작/커밋/롤백 컨텍스트를 관리하는 컨텍스트 관리자를 반환합니다.

Engine:

```python
engine = create_engine("postgresql+psycopg2://user:pass@host/dbname")

with engine.begin() as conn:
    conn.execute(
        some_table.insert(),
        [
            {"data": "some data one"},
            {"data": "some data two"},
            {"data": "some data three"},
        ],
    )
# commits and closes automatically
```

Session:

```python
Session = sessionmaker(engine)

with Session.begin() as session:
    session.add_all(
        [
            SomeClass(data="some data one"),
            SomeClass(data="some data two"),
            SomeClass(data="some data three"),
        ]
    )
# commits and closes automatically
```

#### 중첩 트랜잭션

[`Session.begin_nested()`](session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 메서드나 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드로 SAVEPOINT를 사용할 때, SAVEPOINT를 커밋하거나 롤백하려면 반환된 트랜잭션 객체를 사용해야 합니다. [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드나 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드를 호출하면 항상 **가장 바깥쪽** 트랜잭션이 커밋됩니다. 이는 1.x 계열과 반대인 SQLAlchemy 2.0 고유의 동작입니다.

Engine:

```python
engine = create_engine("postgresql+psycopg2://user:pass@host/dbname")

with engine.begin() as conn:
    savepoint = conn.begin_nested()
    conn.execute(
        some_table.insert(),
        [
            {"data": "some data one"},
            {"data": "some data two"},
            {"data": "some data three"},
        ],
    )
    savepoint.commit()  # or rollback

# commits automatically
```

Session:

```python
Session = sessionmaker(engine)

with Session.begin() as session:
    savepoint = session.begin_nested()
    session.add_all(
        [
            SomeClass(data="some data one"),
            SomeClass(data="some data two"),
            SomeClass(data="some data three"),
        ]
    )
    savepoint.commit()  # or rollback
# commits automatically
```

### 명시적 시작

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 “autobegin” 동작을 제공합니다. 즉 작업이 일어나기 시작하는 즉시 진행 중인 작업을 추적할 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 있도록 합니다. 이 트랜잭션은 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이 호출되면 완료됩니다.

특히 프레임워크 통합에서는 “시작” 작업이 일어나는 시점을 제어하는 것이 바람직한 경우가 많습니다. 이를 위해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 “autobegin” 전략을 사용하며, 아직 트랜잭션이 시작되지 않은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 [`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 직접 호출할 수 있습니다:

```python
Session = sessionmaker(bind=engine)
session = Session()
session.begin()
try:
    item1 = session.get(Item, 1)
    item2 = session.get(Item, 2)
    item1.foo = "bar"
    item2.bar = "foo"
    session.commit()
except:
    session.rollback()
    raise
```

위의 패턴은 컨텍스트 관리자를 사용하여 더 관용적으로 호출할 수 있습니다:

```python
Session = sessionmaker(bind=engine)
session = Session()
with session.begin():
    item1 = session.get(Item, 1)
    item2 = session.get(Item, 2)
    item1.foo = "bar"
    item2.bar = "foo"
```

[`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드와 세션의 “autobegin” 과정은 같은 순서의 단계를 사용하여 트랜잭션을 시작합니다. 여기에는 트랜잭션이 시작될 때 [`SessionEvents.after_transaction_create()`](events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트가 호출되는 것도 포함됩니다. 프레임워크는 이 훅을 사용하여 자체 트랜잭션 과정을 ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 트랜잭션 과정과 통합합니다.

### 2단계 커밋 활성화하기

2단계 작업을 지원하는 백엔드(현재 MySQL과 PostgreSQL)의 경우, 세션이 2단계 커밋 의미 체계를 사용하도록 지시할 수 있습니다. 이는 모든 데이터베이스에서 트랜잭션이 커밋되거나 롤백되도록 데이터베이스 전반의 트랜잭션 커밋을 조율합니다. SQLAlchemy가 관리하지 않는 트랜잭션과 상호 작용하기 위해 세션을 [`Session.prepare()`](session_api.md#sqlalchemy.orm.Session.prepare "sqlalchemy.orm.Session.prepare")할 수도 있습니다. 2단계 트랜잭션을 사용하려면 세션에 `twophase=True` 플래그를 설정합니다:

```python
engine1 = create_engine("postgresql+psycopg2://db1")
engine2 = create_engine("postgresql+psycopg2://db2")

Session = sessionmaker(twophase=True)

# bind User operations to engine 1, Account operations to engine 2
Session.configure(binds={User: engine1, Account: engine2})

session = Session()

# .... work with accounts and users

# commit.  session will issue a flush to all DBs, and a prepare step to all DBs,
# before committing both transactions
session.commit()
```

### 트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기

대부분의 DBAPI는 구성 가능한 트랜잭션 [격리](../glossary.md#term-isolation) 수준이라는 개념을 지원합니다. 전통적으로 “READ UNCOMMITTED”, “READ COMMITTED”, “REPEATABLE READ”, “SERIALIZABLE”의 네 가지 수준입니다. 이는 보통 DBAPI 연결이 새 트랜잭션을 시작하기 전에 적용하며, 대부분의 DBAPI는 SQL 문을 처음 내보낼 때 이 트랜잭션을 암묵적으로 시작한다는 점에 유의하세요.

격리 수준을 지원하는 DBAPI는 보통 진정한 “자동 커밋” 개념도 지원합니다. 이는 DBAPI 연결 자체가 트랜잭션을 사용하지 않는 자동 커밋 모드가 된다는 뜻입니다. 보통은 데이터베이스에 “BEGIN”을 자동으로 내보내는 일반적인 DBAPI 동작이 더 이상 일어나지 않는다는 뜻이지만 다른 지시어도 포함될 수 있습니다. 이 모드를 사용할 때 **DBAPI는 어떤 상황에서도 트랜잭션을 사용하지 않습니다**. `.begin()`, `.commit()`, `.rollback()` 같은 SQLAlchemy 메서드는 조용히 통과합니다.

SQLAlchemy의 방언은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 수준과 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 수준의 플래그를 사용하여, [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별로 설정할 수 있는 격리 모드를 지원합니다.

ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때 이는 엔진과 연결의 *퍼사드* 역할을 하지만 트랜잭션 격리를 직접 노출하지는 않습니다. 따라서 트랜잭션 격리 수준에 영향을 주려면 상황에 맞게 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 작업해야 합니다.

더 보기

[DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit) - SQLAlchemy [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 수준에서 격리 수준이 동작하는 방식도 꼭 살펴보세요.

#### sessionmaker / 엔진 전체에 격리 설정하기

특정 격리 수준으로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 전역으로 설정하는 첫 번째 기법은, 모든 경우에 특정 격리 수준을 사용하는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 생성하고 이를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 및/또는 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")의 연결 원천으로 사용하는 것입니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

eng = create_engine(
    "postgresql+psycopg2://scott:tiger@localhost/test",
    isolation_level="REPEATABLE READ",
)

Session = sessionmaker(eng)
```

격리 수준이 서로 다른 두 엔진을 동시에 두어야 하는 경우 유용한 또 다른 옵션은 [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드를 사용하는 것입니다. 이 메서드는 부모 엔진과 같은 연결 풀을 공유하는, 원래 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 얕은 복사본을 만듭니다. 작업을 “트랜잭션” 작업과 “자동 커밋” 작업으로 나눌 때 이 방법이 더 나은 경우가 많습니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

eng = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")

autocommit_engine = eng.execution_options(isolation_level="AUTOCOMMIT")

transactional_session = sessionmaker(eng)
autocommit_session = sessionmaker(autocommit_engine)
```

위에서 “`eng`”와 `"autocommit_engine"`은 같은 방언과 연결 풀을 공유합니다. 그러나 `autocommit_engine`에서 연결을 얻을 때는 연결에 “AUTOCOMMIT” 모드가 설정됩니다. 그러면 두 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 객체 “`transactional_session`”과 “`autocommit_session"`은 데이터베이스 연결을 다룰 때 이러한 특성을 물려받습니다.

“`autocommit_session`”은 **계속 트랜잭션 의미 체계를 갖습니다**. [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")과 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")은 여전히 자신이 객체를 “커밋”하고 “롤백”한다고 간주하지만, 트랜잭션은 조용히 존재하지 않게 됩니다. 이런 이유로 **엄격하게 요구되지는 않지만, AUTOCOMMIT 격리를 사용하는 Session은 읽기 전용 방식으로 사용하는 것이 일반적입니다**. 즉 다음과 같습니다:

```python
with autocommit_session() as session:
    some_objects = session.execute(text("<statement>"))
    some_other_objects = session.execute(text("<statement>"))

# closes connection
```

#### 개별 Session에 격리 설정하기

생성자를 직접 사용하든 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")가 만든 콜러블을 호출하든 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들 때, `bind` 인수를 직접 전달하여 기존 바인드를 재정의할 수 있습니다. 예를 들어 기본 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들면서 자동 커밋으로 설정된 엔진을 전달할 수 있습니다:

```python
plain_engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")

autocommit_engine = plain_engine.execution_options(isolation_level="AUTOCOMMIT")

# will normally use plain_engine
Session = sessionmaker(plain_engine)

# make a specific Session that will use the "autocommit" engine
with Session(bind=autocommit_engine) as session:
    # work with session
    ...
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")가 여러 “바인드”로 구성된 경우, `binds` 인수를 완전히 다시 지정하거나, 특정 바인드만 바꾸고 싶다면 [`Session.bind_mapper()`](session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper") 메서드나 [`Session.bind_table()`](session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 메서드를 사용할 수 있습니다:

```python
with Session() as session:
    session.bind_mapper(User, autocommit_engine)
```

#### 개별 트랜잭션에 격리 설정하기

격리 수준과 관련한 핵심 주의 사항은 트랜잭션이 이미 시작된 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서는 설정을 안전하게 수정할 수 없다는 것입니다. 데이터베이스는 진행 중인 트랜잭션의 격리 수준을 바꿀 수 없으며, 일부 DBAPI와 SQLAlchemy 방언은 이 영역에서 일관되지 않은 동작을 보입니다.

따라서 처음부터 원하는 격리 수준의 엔진에 바인딩된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 것이 좋습니다. 그러나 트랜잭션이 시작될 때 [`Session.connection()`](session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 메서드를 사용하여 연결별로 격리 수준에 영향을 줄 수 있습니다:

```python
from sqlalchemy.orm import Session

# assume session just constructed
sess = Session(bind=engine)

# call connection() with options before any other operations proceed.
# this will procure a new connection from the bound engine and begin a real
# database transaction.
sess.connection(execution_options={"isolation_level": "SERIALIZABLE"})

# ... work with session in SERIALIZABLE isolation level...

# commit transaction.  the connection is released
# and reverted to its previous isolation level.
sess.commit()

# subsequent to commit() above, a new transaction may be begun if desired,
# which will proceed with the previous default isolation level unless
# it is set again.
```

위에서는 먼저 생성자나 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만듭니다. 그런 다음 [`Session.connection()`](session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")을 호출하여 데이터베이스 수준 트랜잭션의 시작을 명시적으로 설정합니다. 이 메서드에는 데이터베이스 수준 트랜잭션이 시작되기 전에 연결에 전달될 실행 옵션을 제공할 수 있습니다. 트랜잭션은 이렇게 선택한 격리 수준으로 진행됩니다. 트랜잭션이 완료되면 연결이 연결 풀로 반환되기 전에 연결의 격리 수준이 기본값으로 재설정됩니다.

[`Session.begin()`](session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 수준 트랜잭션을 시작할 수도 있습니다. 그 호출 후에 [`Session.connection()`](session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")을 호출하여 연결 트랜잭션별 격리 수준을 설정할 수 있습니다:

```python
sess = Session(bind=engine)

with sess.begin():
    # call connection() with options before any other operations proceed.
    # this will procure a new connection from the bound engine and begin a
    # real database transaction.
    sess.connection(execution_options={"isolation_level": "SERIALIZABLE"})

    # ... work with session in SERIALIZABLE isolation level...

# outside the block, the transaction has been committed.  the connection is
# released and reverted to its previous isolation level.
```

### 이벤트로 트랜잭션 상태 추적하기

세션 트랜잭션 상태 변경에 사용할 수 있는 이벤트 훅의 개요는 [트랜잭션 이벤트](session_events.md#session-transaction-events) 섹션을 참고하세요.

## 외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)

이미 트랜잭션 상태인(즉 [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 설정된) [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하는 경우, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 그 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 바인딩하기만 하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 그 트랜잭션에 참여시킬 수 있습니다. 보통 이렇게 하는 이유는 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출하는 것을 포함하여 ORM 코드가 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 자유롭게 작업하고, 그 후 전체 데이터베이스 상호 작용을 롤백할 수 있게 하는 테스트 모음 때문입니다.

버전 2.0에서 변경: “외부 트랜잭션에 참여” 레시피는 2.0에서 다시 새롭게 개선되었습니다. 중첩 트랜잭션을 “재설정”하는 이벤트 핸들러가 더 이상 필요하지 않습니다.

이 레시피는 트랜잭션과 선택적으로 SAVEPOINT 안에서 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 설정한 다음 이를 “바인드”로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 전달하는 방식으로 동작합니다. [`Session.join_transaction_mode`](session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session") 매개변수에는 `"create_savepoint"` 설정을 전달합니다. 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 BEGIN/COMMIT/ROLLBACK을 구현하기 위해 새 SAVEPOINT를 만들어야 하며, 외부 트랜잭션은 전달된 것과 같은 상태로 남겨 둠을 나타냅니다.

테스트가 정리될 때 외부 트랜잭션이 롤백되어 테스트 전반의 모든 데이터 변경이 되돌려집니다:

```python
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
from unittest import TestCase

# global application scope.  create Session class, engine
Session = sessionmaker()

engine = create_engine("postgresql+psycopg2://...")

class SomeTest(TestCase):
    def setUp(self):
        # connect to the database
        self.connection = engine.connect()

        # begin a non-ORM transaction
        self.trans = self.connection.begin()

        # bind an individual Session to the connection, selecting
        # "create_savepoint" join_transaction_mode
        self.session = Session(
            bind=self.connection, join_transaction_mode="create_savepoint"
        )

    def test_something(self):
        # use the session in tests.

        self.session.add(Foo())
        self.session.commit()

    def test_something_with_rollbacks(self):
        self.session.add(Bar())
        self.session.flush()
        self.session.rollback()

        self.session.add(Foo())
        self.session.commit()

    def tearDown(self):
        self.session.close()

        # rollback - everything that happened with the
        # Session above (including calls to commit())
        # is rolled back.
        self.trans.rollback()

        # return connection to the Engine
        self.connection.close()
```

위의 레시피는 예상대로 계속 동작하도록 SQLAlchemy 자체 CI에 포함되어 있습니다.
