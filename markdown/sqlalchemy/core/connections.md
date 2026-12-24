<!-- 원문: https://docs.sqlalchemy.org/en/21/core/connections.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 엔진과 연결 다루기

이 섹션에서는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 관련 객체의 직접 사용을 자세히 설명합니다. SQLAlchemy ORM을 사용할 때는 일반적으로 이러한 객체에 접근하지 않으며, 대신 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 데이터베이스에 대한 인터페이스로 사용한다는 점에 유의하는 것이 중요합니다. 그러나 ORM의 상위 수준 관리 서비스가 관여하지 않고 텍스트 SQL 문 및/또는 SQL 표현식 구성 요소를 직접 사용하여 만든 애플리케이션에서는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 왕(그리고 여왕?)입니다. 계속 읽어 보세요.

## 기본 사용법

[엔진 구성](engines.md)에서 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출로 만든다는 것을 떠올려 보세요:

```python
engine = create_engine("mysql+mysqldb://scott:tiger@localhost/test")
```

[`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 일반적인 사용법은 특정 데이터베이스 URL마다 한 번씩 호출하고, 하나의 애플리케이션 프로세스의 수명 동안 전역으로 유지하는 것입니다. 하나의 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 프로세스를 대신하여 많은 개별 [DBAPI](../glossary.md#term-DBAPI) 연결을 관리하며, 동시에 호출되도록 의도된 것입니다. [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 하나의 연결 리소스만 나타내는 DBAPI `connect()` 함수와 같은 뜻이 **아닙니다**. [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 객체별이나 함수 호출별이 아니라 애플리케이션의 모듈 수준에서 한 번만 만들 때 가장 효율적입니다.

팁

`os.fork`나 Python `multiprocessing`을 사용할 때처럼 여러 Python 프로세스와 함께 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용할 때는, 엔진을 프로세스별로 초기화하는 것이 중요합니다. 자세한 내용은 [멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](pooling.md#pooling-multiprocessing)을 참고하세요.

[`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 가장 기본적인 기능은 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대한 접근을 제공하는 것이며, 이를 통해 SQL 문을 호출할 수 있습니다. 데이터베이스에 텍스트 문을 내보내는 것은 다음과 같습니다:

```python
from sqlalchemy import text

with engine.connect() as connection:
    result = connection.execute(text("select username from users"))
    for row in result:
        print("username:", row.username)
```

위에서 [`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환하며, 이를 Python 컨텍스트 관리자(예: `with:` 문)에서 사용하면 블록 끝에서 [`Connection.close()`](#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 메서드가 자동으로 호출됩니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 실제 DBAPI 연결의 **프록시** 객체입니다. DBAPI 연결은 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 만들어지는 시점에 연결 풀에서 가져옵니다.

반환되는 객체는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")라고 하며, DBAPI 커서를 참조하고 DBAPI 커서와 비슷하게 행을 가져오는 메서드를 제공합니다. DBAPI 커서는 모든 결과 행(있는 경우)이 소진되면 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 닫습니다. (반환된 행이 없는) UPDATE 문의 결과처럼 행을 반환하지 않는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")는 생성 즉시 커서 리소스를 해제합니다.

`with:` 블록 끝에서 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 닫히면, 참조된 DBAPI 연결은 연결 풀로 [해제됩니다](../glossary.md#term-released). 데이터베이스 자체의 관점에서 보면, 풀에 다음 사용을 위해 이 연결을 저장할 공간이 있다고 가정할 때 연결 풀은 실제로 연결을 “닫지” 않습니다. 재사용을 위해 연결이 풀로 반환되면, 풀링 메커니즘은 모든 트랜잭션 상태나 잠금이 제거되도록 DBAPI 연결에 `rollback()` 호출을 실행하며(이를 [반환 시 재설정](pooling.md#pool-reset-on-return)이라고 합니다), 연결은 다음에 사용할 준비가 됩니다.

위의 예는 텍스트 SQL 문자열의 실행을 보여 주었습니다. 텍스트 SQL을 사용하고 싶다는 것을 나타내려면 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하여 호출해야 합니다. 물론 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드는 그보다 많은 것을 수용할 수 있습니다. 튜토리얼은 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [데이터로 작업하기](../tutorial/data.md#tutorial-working-with-data)를 참고하세요.

## 트랜잭션 사용하기

참고

이 섹션에서는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체와 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 직접 다룰 때 트랜잭션을 사용하는 방법을 설명합니다. SQLAlchemy ORM을 사용할 때 트랜잭션 제어를 위한 공개 API는 내부적으로 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction") 객체를 사용하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 통합니다. 자세한 정보는 [트랜잭션 관리하기](../orm/session_transaction.md#unitofwork-transaction)을 참고하세요.

### 진행하면서 커밋하기

[`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 항상 트랜잭션 블록의 문맥 안에서 SQL 문을 내보냅니다. SQL 문을 실행하기 위해 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 처음 호출하면, **자동 시작**이라는 동작을 사용하여 이 트랜잭션이 자동으로 시작됩니다. 트랜잭션은 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드나 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드가 호출될 때까지 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 범위 동안 유지됩니다. 트랜잭션이 끝난 후 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드가 다시 호출되기를 기다리며, 그 시점에 다시 자동으로 시작합니다.

이 호출 스타일을 **진행하면서 커밋하기(commit as you go)**라고 하며, 아래 예에서 보여 줍니다:

```python
with engine.connect() as connection:
    connection.execute(some_table.insert(), {"x": 7, "y": "this is some data"})
    connection.execute(
        some_other_table.insert(), {"q": 8, "p": "this is some more data"}
    )

    connection.commit()  # commit the transaction
```

자동 시작이 실제로 일어나는 곳은 Python DBAPI입니다

“진행하면서 커밋하기”의 설계는 SQLAlchemy가 상호 작용하는 기반 데이터베이스 인터페이스인 [DBAPI](../glossary.md#term-DBAPI)의 설계를 보완하도록 의도된 것입니다. DBAPI에서 `connection` 객체는 데이터베이스의 변경 사항이 자동으로 커밋된다고 가정하지 않으며, 대신 기본적인 경우 데이터베이스에 변경 사항을 커밋하려면 `connection.commit()` 메서드를 호출해야 합니다. DBAPI 자체에는 **begin() 메서드가 전혀 없다**는 점에 유의해야 합니다. 모든 Python DBAPI는 트랜잭션을 관리하는 주된 수단으로 “자동 시작”을 구현하며, SQL 문을 처음 내보낼 때 연결에 BEGIN 같은 문을 내보내는 일을 처리합니다. SQLAlchemy의 API는 기본적으로 이 동작을 상위 수준 Python 객체로 다시 표현한 것입니다.

“진행하면서 커밋하기” 스타일에서는 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 사용하여 내보내는 다른 문의 진행 중인 순서 안에서 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드와 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드를 자유롭게 호출할 수 있습니다. 트랜잭션이 끝나고 새 문을 내보낼 때마다 새 트랜잭션이 암묵적으로 시작됩니다:

```python
with engine.connect() as connection:
    connection.execute(text("<some statement>"))
    connection.commit()  # commits "some statement"

    # new transaction starts
    connection.execute(text("<some other statement>"))
    connection.rollback()  # rolls back "some other statement"

    # new transaction starts
    connection.execute(text("<a third statement>"))
    connection.commit()  # commits "a third statement"
```

버전 2.0에 추가: “진행하면서 커밋하기” 스타일은 SQLAlchemy 2.0의 새 기능입니다. SQLAlchemy 1.4의 “전환” 모드에서도 “future” 스타일 엔진을 사용할 때 사용할 수 있습니다.

### 한 번 시작(Begin Once)

[`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 **한 번 시작하기(begin once)**라는 더 명시적인 트랜잭션 관리 스타일을 제공합니다. “진행하면서 커밋하기”와 대조적으로 “한 번 시작하기”는 트랜잭션의 시작 지점을 명시적으로 나타낼 수 있게 하고, 트랜잭션 자체를 컨텍스트 관리자 블록으로 구성하여 트랜잭션의 끝을 암묵적으로 만들 수 있게 합니다. “한 번 시작하기”를 사용하려면 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드를 사용합니다. 이 메서드는 DBAPI 트랜잭션을 나타내는 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction") 객체를 반환합니다. 이 객체는 자체 [`Transaction.commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드와 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드를 통한 명시적 관리도 지원하지만, 선호하는 방식으로 컨텍스트 관리자 인터페이스도 지원합니다. 이 경우 블록이 정상적으로 끝나면 스스로 커밋하고, 예외가 발생하면 예외를 바깥으로 전파하기 전에 롤백을 내보냅니다. 아래는 “한 번 시작하기” 블록의 형식을 보여 줍니다:

```python
with engine.connect() as connection:
    with connection.begin():
        connection.execute(some_table.insert(), {"x": 7, "y": "this is some data"})
        connection.execute(
            some_other_table.insert(), {"q": 8, "p": "this is some more data"}
        )

    # transaction is committed
```

### 엔진에서 연결하고 한 번 시작하기

위의 “한 번 시작하기” 블록의 편리한 단축 형식은 [`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect")와 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")의 두 단계를 따로 수행하는 대신, 원본 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체 수준에서 [`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 메서드를 사용하는 것입니다. [`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 메서드는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 컨텍스트 관리자와, 보통 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 반환하는 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 컨텍스트 관리자를 모두 내부적으로 유지하는 특수 컨텍스트 관리자를 반환합니다:

```python
with engine.begin() as connection:
    connection.execute(some_table.insert(), {"x": 7, "y": "this is some data"})
    connection.execute(
        some_other_table.insert(), {"q": 8, "p": "this is some more data"}
    )

# transaction is committed, and Connection is released to the connection
# pool
```

팁

[`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 블록 안에서 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드나 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드를 호출할 수 있으며, 그러면 보통 블록이 구분하는 트랜잭션이 미리 끝납니다. 그러나 이렇게 하면 블록이 끝날 때까지 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 더 이상 SQL 작업을 내보낼 수 없습니다:

```python
>>> from sqlalchemy import create_engine
>>> e = create_engine("sqlite://", echo=True)
>>> with e.begin() as conn:
...     conn.commit()
...     conn.begin()
2021-11-08 09:49:07,517 INFO sqlalchemy.engine.Engine BEGIN (implicit)
2021-11-08 09:49:07,517 INFO sqlalchemy.engine.Engine COMMIT
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: Can't operate on closed transaction inside
context manager.  Please complete the context manager before emitting
further commands.
```

### 스타일 섞어 사용하기

[`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 호출이 “자동 시작” 동작과 충돌하지 않는다면, 하나의 [`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 블록 안에서 “진행하면서 커밋하기” 스타일과 “한 번 시작하기” 스타일을 자유롭게 섞을 수 있습니다. 이를 위해 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")은 SQL 문을 내보내기 전이나, 이전에 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")이나 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback")을 호출한 직후에만 호출해야 합니다:

```python
with engine.connect() as connection:
    with connection.begin():
        # run statements in a "begin once" block
        connection.execute(some_table.insert(), {"x": 7, "y": "this is some data"})

    # transaction is committed

    # run a new statement outside of a block. The connection
    # autobegins
    connection.execute(
        some_other_table.insert(), {"q": 8, "p": "this is some more data"}
    )

    # commit explicitly
    connection.commit()

    # can use a "begin once" block here
    with connection.begin():
        # run more statements
        connection.execute(...)
```

“한 번 시작하기”를 사용하는 코드를 개발할 때, 트랜잭션이 이미 “자동으로 시작”되었다면 라이브러리는 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 일으킵니다.

## DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기

대부분의 DBAPI는 구성 가능한 트랜잭션 [격리](../glossary.md#term-isolation) 수준이라는 개념을 지원합니다. 전통적으로 “READ UNCOMMITTED”, “READ COMMITTED”, “REPEATABLE READ”, “SERIALIZABLE”의 네 가지 수준입니다. 이는 보통 DBAPI 연결이 새 트랜잭션을 시작하기 전에 적용하며, 대부분의 DBAPI는 SQL 문을 처음 내보낼 때 이 트랜잭션을 암묵적으로 시작한다는 점에 유의하세요.

격리 수준을 지원하는 DBAPI는 보통 진정한 “자동 커밋” 개념도 지원합니다. 이는 DBAPI 연결 자체가 트랜잭션이 아닌 자동 커밋 모드에 놓인다는 뜻입니다. 이는 보통 데이터베이스에 “BEGIN”을 자동으로 내보내는 일반적인 DBAPI 동작이 더 이상 일어나지 않는다는 뜻이지만, 다른 지시가 포함될 수도 있습니다. SQLAlchemy는 “자동 커밋” 개념을 다른 격리 수준과 같이 취급합니다. 즉 “read committed”를 잃을 뿐 아니라 원자성도 잃는 격리 수준입니다.

팁

아래 [DBAPI 수준 자동 커밋 격리 수준 이해하기](#dbapi-autocommit-understanding) 섹션에서 더 논의하겠지만, “자동 커밋” 격리 수준은 다른 격리 수준과 마찬가지로 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 “트랜잭션” 동작에 영향을 주지 **않는다는** 점에 유의하는 것이 중요합니다. 이 객체는 계속 DBAPI `.commit()` 메서드와 `.rollback()` 메서드를 호출하며(자동 커밋에서는 실질적인 효과가 없을 뿐입니다), `.begin()` 메서드는 DBAPI가 트랜잭션을 암묵적으로 시작한다고 가정합니다(즉 SQLAlchemy의 “begin”은 **자동 커밋 모드를 바꾸지 않습니다**).

SQLAlchemy 방언은 이러한 격리 수준과 자동 커밋을 가능한 한 많이 지원해야 합니다.

### 연결에 격리 수준이나 DBAPI 자동 커밋 설정하기

[`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect")에서 얻은 개별 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 경우, [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드를 사용하여 그 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 기간 동안 격리 수준을 설정할 수 있습니다. 매개변수는 [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options")이라고 하며, 값은 보통 다음 이름의 일부인 문자열입니다:

```python
# possible values for Connection.execution_options(isolation_level="<value>")

"AUTOCOMMIT"
"READ COMMITTED"
"READ UNCOMMITTED"
"REPEATABLE READ"
"SERIALIZABLE"
```

모든 DBAPI가 모든 값을 지원하지는 않습니다. 특정 백엔드에 지원되지 않는 값을 사용하면 오류가 발생합니다. .. format: on

예를 들어 특정 연결에 REPEATABLE READ를 강제한 다음 트랜잭션을 시작하려면 다음과 같이 합니다:

```python
with engine.connect().execution_options(
    isolation_level="REPEATABLE READ"
) as connection:
    with connection.begin():
        connection.execute(text("<statement>"))
```

팁

[`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드의 반환 값은 메서드를 호출한 것과 같은 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다. 즉 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 상태를 제자리에서 수정합니다. 이는 SQLAlchemy 2.0부터의 새로운 동작입니다. 이 동작은 [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드에는 적용되지 않습니다. 그 메서드는 여전히 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 복사본을 반환하며, 아래에서 설명하는 것처럼 실행 옵션이 다르지만 같은 방언과 연결 풀을 공유하는 여러 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 생성하는 데 사용할 수 있습니다.

참고

[`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수는 필연적으로 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")의 옵션 같은 문 수준 옵션에는 적용되지 않으며, 이 수준에서 설정하면 거부됩니다. 이 옵션은 트랜잭션별로 DBAPI 연결에 설정해야 하기 때문입니다.

### 엔진에 격리 수준이나 DBAPI 자동 커밋 설정하기

[`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 옵션은 엔진 전체에 설정할 수도 있으며, 그것이 더 바람직한 경우가 많습니다. `create_engine()`에 [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수를 전달하면 됩니다:

```python
from sqlalchemy import create_engine

eng = create_engine(
    "postgresql://scott:tiger@localhost/test", isolation_level="REPEATABLE READ"
)
```

위의 설정을 사용하면 각각의 새 DBAPI 연결은 만들어지는 순간 이후의 모든 작업에 `"REPEATABLE READ"` 격리 수준 설정을 사용하도록 설정됩니다.

팁

최대 성능을 위해서는 엔진별이나 연결별 실행 옵션을 사용하는 것보다, 자주 사용하는 격리 수준을 위에서 보여 준 것처럼 엔진 전체에 설정하는 것이 좋습니다.

### 하나의 엔진에 여러 격리 수준 유지하기

격리 수준은 엔진별로 설정할 수도 있습니다. 잠재적으로 더 유연하지만 연결마다 약간의 성능 오버헤드가 있으며, [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.execution_options`](engines.md#sqlalchemy.create_engine.params.execution_options "sqlalchemy.create_engine") 매개변수나 [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드를 사용합니다. 후자는 원본 엔진의 방언과 연결 풀을 공유하지만 연결별 격리 수준 설정은 따로 갖는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 복사본을 만듭니다:

```python
from sqlalchemy import create_engine

eng = create_engine(
    "postgresql+psycopg2://scott:tiger@localhost/test",
    execution_options={"isolation_level": "REPEATABLE READ"},
)
```

위의 설정을 사용하면 시작하는 새 트랜잭션마다 DBAPI 연결이 `"REPEATABLE READ"` 격리 수준 설정을 사용하도록 설정됩니다. 그러나 풀링된 연결은 연결이 처음 일어났을 때 있던 원래 격리 수준으로 재설정됩니다. [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 수준에서 최종 효과는 [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수를 사용하는 것과 다르지 않습니다.

그러나 서로 다른 격리 수준 안에서 작업을 실행하는 일이 잦은 애플리케이션은, 각각 다른 격리 수준으로 구성되는, 주 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 여러 “하위 엔진”을 만들고 싶을 수 있습니다. 그런 사용 사례 중 하나는 작업이 “트랜잭션” 작업과 “읽기 전용” 작업으로 나뉘는 애플리케이션입니다. `"AUTOCOMMIT"`을 사용하는 별도의 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 주 엔진에서 분리할 수 있습니다:

```python
from sqlalchemy import create_engine

eng = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")

autocommit_engine = eng.execution_options(isolation_level="AUTOCOMMIT")
```

위에서 [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드는 원본 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 얕은 복사본을 만듭니다. `eng`와 `autocommit_engine`은 모두 같은 방언과 연결 풀을 공유합니다. 그러나 `autocommit_engine`에서 연결을 얻을 때는 그 연결에 “AUTOCOMMIT” 모드가 설정됩니다.

격리 수준 설정은 어떤 것이든 관계없이 연결이 연결 풀로 반환될 때 무조건 되돌려집니다.

참고

실행 옵션 방식은 엔진 전체에 사용하든 연결별로 사용하든, 연결을 얻을 때와 해제할 때 격리 수준 지시를 보내므로 약간의 성능 손실이 있습니다. 연결이 풀링되는 동안 대상 격리 수준으로 영구적으로 구성되도록 [엔진에 격리 수준이나 DBAPI 자동 커밋 설정하기](#dbapi-autocommit-engine)의 엔진 전체 격리 설정을 고려하세요.

더 보기

[SQLite 트랜잭션 격리](../dialects/sqlite.md#sqlite-isolation-level)

[PostgreSQL 트랜잭션 격리](../dialects/postgresql.md#postgresql-isolation-level)

[MySQL 트랜잭션 격리](../dialects/mysql.md#mysql-isolation-level)

[SQL Server 트랜잭션 격리](../dialects/mssql.md#mssql-isolation-level)

[Oracle Database 트랜잭션 격리](../dialects/oracle.md#oracle-isolation-level)

[트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](../orm/session_transaction.md#session-transaction-isolation) - ORM용

[DBAPI 자동 커밋을 사용하면 읽기 전용 버전의 투명한 재연결이 가능합니다](../faq/connections.md#faq-execute-retry-autocommit) - DBAPI 자동 커밋을 사용하여 읽기 전용 작업에서 데이터베이스에 투명하게 다시 연결하는 레시피

### DBAPI 수준 자동 커밋 격리 수준 이해하기

상위 섹션에서는 [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수의 개념과, SQLAlchemy가 또 하나의 트랜잭션 격리 수준으로 취급하는 DBAPI 수준 “자동 커밋”을 포함하여 데이터베이스 격리 수준을 설정하는 데 이를 사용하는 방법을 소개했습니다. 이 섹션에서는 이 방식의 의미를 명확히 하려고 합니다.

[`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 체크아웃하여 “자동 커밋” 모드로 사용하려면 다음과 같이 진행합니다:

```python
with engine.connect() as connection:
    connection.execution_options(isolation_level="AUTOCOMMIT")
    connection.execute(text("<statement>"))
    connection.execute(text("<statement>"))
```

위는 “DBAPI 자동 커밋” 모드의 일반적인 사용법을 보여 줍니다. 모든 문이 데이터베이스에 즉시 커밋되므로 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")이나 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 같은 메서드를 사용할 필요가 없습니다. 블록이 끝나면 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 “자동 커밋” 격리 수준을 되돌리고, DBAPI 연결은 연결 풀로 해제되며 거기서 보통 DBAPI `connection.rollback()` 메서드가 호출됩니다. 그러나 위의 문은 이미 커밋되었으므로 이 롤백은 데이터베이스의 상태를 바꾸지 않습니다.

“자동 커밋” 모드는 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출될 때도 지속된다는 점에 유의하는 것이 중요합니다. DBAPI는 데이터베이스에 BEGIN을 내보내지 않습니다. [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")을 호출하면 DBAPI가 여전히 “COMMIT” 지시를 내보낼 수 있지만, 이는 데이터베이스 수준에서 아무 일도 하지 않습니다. 이 사용법은 오류 상황도 아닙니다. 트랜잭션 문맥을 가정하고 작성된 코드에 “자동 커밋” 격리 수준을 적용할 수 있을 것으로 예상하기 때문입니다. “격리 수준”은 결국 다른 격리 수준과 마찬가지로 트랜잭션 자체의 구성 세부 사항입니다.

아래 예에서 문은 SQLAlchemy 수준 트랜잭션 블록과 관계없이 계속 **자동 커밋됩니다**:

```python
with engine.connect() as connection:
    connection = connection.execution_options(isolation_level="AUTOCOMMIT")

    # this begin() does not affect the DBAPI connection, isolation stays at AUTOCOMMIT
    with connection.begin() as trans:
        connection.execute(text("<statement>"))
        connection.execute(text("<statement>"))
```

로깅을 켜고 위와 같은 블록을 실행하면, 로깅은 DBAPI 수준 `.commit()`이 호출되지만 자동 커밋 모드로 인해 아마 효과가 없을 것임을 나타내려고 합니다.

```text
INFO sqlalchemy.engine.Engine BEGIN (implicit)
...
INFO sqlalchemy.engine.Engine COMMIT using DBAPI connection.commit(), has no effect due to autocommit mode
```

동시에 “DBAPI 자동 커밋”을 사용하고 있더라도 SQLAlchemy의 트랜잭션 의미론, 즉 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")의 Python 안 동작과 “자동 시작”의 동작은 **DBAPI 연결 자체에는 영향을 주지 않더라도 그대로 유지됩니다**. 이를 보여 주기 위해, 아래 코드는 자동 시작이 이미 일어난 후에 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")을 호출하므로 오류를 일으킵니다:

```python
with engine.connect() as connection:
    connection = connection.execution_options(isolation_level="AUTOCOMMIT")

    # "transaction" is autobegin (but has no effect due to autocommit)
    connection.execute(text("<statement>"))

    # this will raise; "transaction" is already begun
    with connection.begin() as trans:
        connection.execute(text("<statement>"))
```

위의 예는 “자동 커밋” 격리 수준이 기반 데이터베이스 트랜잭션의 구성 세부 사항이며 SQLAlchemy Connection 객체의 begin/commit 동작과 독립적이라는 같은 주제도 보여 줍니다. “자동 커밋” 모드는 어떤 방식으로도 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")과 상호 작용하지 않으며, [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 트랜잭션과 관련하여 자신의 상태를 변경할 때 이 상태를 참고하지 않습니다(이 블록이 실제로 커밋하지 않는다는 것을 엔진 로깅에서 시사하는 경우는 예외입니다). 이 설계의 근거는 다른 곳의 코드를 바꾸지 않고 DBAPI 자동 커밋 모드를 독립적으로 변경할 수 있도록, [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 사용 패턴을 완전히 일관되게 유지하는 것입니다.

#### 자동 커밋에서 ROLLBACK 호출을 완전히 막기

버전 2.0.43에 추가.

흔한 사용 사례는 성능을 개선하기 위해 AUTOCOMMIT 격리 모드를 사용하는 것이며, 이는 MySQL / MariaDB 데이터베이스에서 특히 흔한 방식입니다. 이 패턴을 원할 때는 풀링된 연결이 영구적으로 자동 커밋 모드로 설정되도록 [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine")을 사용하여 엔진 전체에 AUTOCOMMIT을 설정하는 것이 좋습니다. SQLAlchemy 연결 풀과 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 여전히 연결을 [해제](../glossary.md#term-release)할 때 DBAPI `.rollback()` 메서드를 호출하려고 합니다. 이들의 동작은 연결에 구성된 격리 수준과 무관하기 때문입니다. 이 롤백은 전부는 아니더라도 대부분의 DBAPI 드라이버에서 여전히 네트워크 왕복을 일으키므로, [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수를 사용하여 이 추가 네트워크 왕복을 비활성화할 수 있습니다. 이 매개변수는 방언에서 DBAPI `.rollback()`을 호출하는 가장 기본적인 부분에, 그 자체로는 네트워크 오버헤드를 일으키지 않는 감지 방법을 사용하여 연결이 자동 커밋으로 구성되어 있는지 먼저 확인하는 규칙을 적용합니다:

```python
autocommit_engine = create_engine(
    "mysql+mysqldb://scott:tiger@mysql80/test",
    skip_autocommit_rollback=True,
    isolation_level="AUTOCOMMIT",
)
```

[`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 DBAPI 연결을 풀로 반환할 때, [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 “트랜잭션”을 재설정하려고 하든 풀이 재설정하려고 하든, “자동 커밋” 테스트가 참이면 기반 DBAPI `.rollback()` 메서드가 차단됩니다.

사용 중인 방언이 네트워크를 사용하지 않고 자동 커밋을 감지하는 수단을 지원하지 않으면, 연결 해제를 시도할 때 방언이 `NotImplementedError`를 일으킵니다.

#### 격리 수준 사이에서 변경하기

요약

하나의 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 격리를 전환하는 것보다, 각각 하나의 격리 수준만 있는 개별 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 사용하는 것이 좋습니다. 코드가 더 읽기 쉽고 오류가 덜 발생합니다.

자동 커밋 모드를 포함한 격리 수준 설정은 연결이 연결 풀로 해제될 때 자동으로 재설정됩니다. 따라서 하나의 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에서 격리 수준을 전환하려는 시도는 코드가 지나치게 장황해지므로 피하는 것이 바람직합니다.

하나의 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 체크아웃 범위 안에서 “자동 커밋”을 임시로 사용하는 방법을 보여 주려면, [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수를 이전 격리 수준으로 다시 적용해야 합니다. 이전 섹션에서는 자동 커밋이 진행되는 동안 트랜잭션을 시작하기 위해 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")을 호출하려는 시도를 보여 주었습니다. [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")을 호출하기 전에 먼저 격리 수준을 되돌려, 실제로 그렇게 하도록 그 예를 다시 작성할 수 있습니다:

```python
# if we wanted to flip autocommit on and off on a single connection/
# which... we usually don't.

with engine.connect() as connection:
    connection.execution_options(isolation_level="AUTOCOMMIT")

    # run statement(s) in autocommit mode
    connection.execute(text("<statement>"))

    # "commit" the autobegun "transaction"
    connection.commit()

    # switch to default isolation level
    connection.execution_options(isolation_level=connection.default_isolation_level)

    # use a begin block
    with connection.begin() as trans:
        connection.execute(text("<statement>"))
```

위에서는 격리 수준을 수동으로 되돌리기 위해 [`Connection.default_isolation_level`](#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level")을 사용하여 기본 격리 수준을 복원했습니다(여기서 원하는 것이 그것이라고 가정합니다). 그러나 체크인할 때 격리 수준 재설정을 이미 자동으로 처리하는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 구조에 맞추어 작업하는 것이 아마 더 나을 것입니다. 위의 코드를 작성하는 **선호하는** 방법은 두 블록을 사용하는 것입니다

```python
# use an autocommit block
with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as connection:
    # run statement in autocommit mode
    connection.execute(text("<statement>"))

# use a regular block
with engine.begin() as connection:
    connection.execute(text("<statement>"))
```

요약하면 다음과 같습니다.

1. “DBAPI 수준 자동 커밋” 격리 수준은 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 “begin” 및 “commit” 개념과 완전히 독립적입니다.
2. 격리 수준마다 개별 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 체크아웃을 사용하세요. 하나의 연결 체크아웃에서 “자동 커밋”을 오가며 바꾸려고 하지 마세요. 기본 격리 수준을 복원하는 일은 엔진에 맡기세요.

## 서버 측 커서 사용하기(스트림 결과라고도 함)

일부 백엔드에는 “서버 측 커서”와 “클라이언트 측 커서”의 개념에 대한 명시적 지원이 있습니다. 여기서 클라이언트 측 커서란 문 실행에서 반환되기 전에 데이터베이스 드라이버가 결과 집합의 모든 행을 메모리로 완전히 가져온다는 뜻입니다. PostgreSQL과 MySQL/MariaDB의 드라이버 등은 일반적으로 기본적으로 클라이언트 측 커서를 사용합니다. 이와 대조적으로 서버 측 커서는 클라이언트가 결과 행을 소비하는 동안 결과 행이 데이터베이스 서버의 상태 안에 대기 중인 채로 남아 있음을 나타냅니다. 예를 들어 Oracle Database의 드라이버는 일반적으로 “서버 측” 모델을 사용하며, SQLite 방언은 실제 “클라이언트 / 서버” 구조를 사용하지 않지만 여전히 결과 행이 소비되기 전에는 프로세스 메모리 밖에 남겨 두는, 버퍼링하지 않는 결과 가져오기 방식을 사용합니다.

실제로 의미하는 것은 “버퍼링된” 결과와 “버퍼링되지 않은” 결과입니다

서버 측 커서는 커서를 앞뒤로 “스크롤”하는 기능 같은, 관계형 데이터베이스의 더 넓은 기능 집합도 의미합니다. SQLAlchemy는 이러한 동작에 대한 명시적 지원을 포함하지 않습니다. SQLAlchemy 자체에서 일반 용어 “서버 측 커서”는 “버퍼링되지 않은 결과”를, “클라이언트 측 커서”는 “첫 행이 반환되기 전에 결과 행이 메모리에 버퍼링되는 것”을 뜻하는 것으로 간주해야 합니다. 특정 DBAPI 드라이버에 고유한 더 풍부한 “서버 측 커서” 기능 집합을 다루려면 [DBAPI 커서 직접 다루기](#dbapi-connections-cursor) 섹션을 참고하세요.

이 기본 구조에서, “서버 측 커서”는 매우 큰 결과 집합을 가져올 때 메모리 효율이 더 좋지만, 동시에 클라이언트/서버 통신 과정을 더 복잡하게 만들 수 있고 작은 결과 집합(보통 10000행 미만)에서는 효율이 떨어질 수 있다는 결론이 나옵니다.

버퍼링된 결과나 버퍼링되지 않은 결과를 조건부로 지원하는 방언에서, “버퍼링되지 않은” 모드 즉 서버 측 커서 모드의 사용에는 보통 주의할 점이 있습니다. 예를 들어 psycopg2 방언을 사용할 때 어떤 종류든 DML 문이나 DDL 문에 서버 측 커서를 사용하면 오류가 발생합니다. 서버 측 커서와 함께 MySQL 드라이버를 사용하면 DBAPI 연결이 더 취약한 상태에 있게 되어 오류 조건에서 매끄럽게 복구되지 않으며, 커서가 완전히 닫힐 때까지 롤백이 진행되지 않습니다.

이러한 이유로 SQLAlchemy의 방언은 항상 오류가 덜 발생하는 버전의 커서를 기본으로 사용합니다. 즉 PostgreSQL 방언과 MySQL 방언은 커서에서 가져오기 메서드가 호출되기 전에 결과 전체 집합을 메모리로 가져오는 버퍼링된 “클라이언트 측” 커서를 기본으로 사용합니다. 이 작동 모드는 **대다수의** 경우에 적절합니다. 버퍼링되지 않은 커서는, 애플리케이션이 매우 많은 수의 행을 묶음으로 가져오면서 더 많은 행을 가져오기 전에 그 행의 처리를 완료할 수 있는 흔하지 않은 경우를 제외하면 일반적으로 유용하지 않습니다.

클라이언트 측 커서 옵션과 서버 측 커서 옵션을 제공하는 데이터베이스 드라이버에서는, [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별이나 문별로 “서버 측 커서”에 대한 접근을 제공합니다. ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때도 비슷한 옵션이 있습니다.

### yield_per를 통한 고정 버퍼 스트리밍

완전히 버퍼링되지 않은 서버 측 커서로 행을 개별적으로 가져오는 작업은 보통 행을 한 번에 배치로 가져오는 것보다 비용이 많이 듭니다. 그래서 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션은 사용할 수 있는 대로 서버 측 커서를 사용하도록 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이나 문을 구성하는 동시에, 행이 소비됨에 따라 서버에서 배치로 행을 가져오는 고정 크기 행 버퍼를 구성합니다. 이 매개변수는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드를 사용하거나 문에서 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드를 사용하여 양의 정수 값으로 설정할 수 있습니다.

버전 1.4.40에 추가: Core 전용 옵션으로서의 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")는 SQLAlchemy 1.4.40의 새 기능입니다. 이전 1.4 버전에서는 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")와 함께 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")를 직접 사용하세요.

이 옵션을 사용하는 것은 다음 섹션에서 설명하는 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 수동으로 설정한 다음, [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 주어진 정수 값으로 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 호출하는 것과 동등합니다. 두 경우 모두 이 조합의 효과는 다음을 포함합니다.

- 사용할 수 있고 해당 백엔드의 기본 동작이 아직 아니면, 주어진 백엔드에 서버 측 커서 모드를 선택합니다.
- 결과 행을 가져올 때 배치로 버퍼링합니다. 마지막 배치 이전까지 각 배치의 크기는 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 옵션이나 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드에 전달한 정수 인수와 같습니다. 마지막 배치의 크기는 이 크기보다 적은 나머지 행에 맞춰집니다.
- [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드를 사용하는 경우, 이 메서드가 사용하는 기본 파티션 크기도 이 정수 크기와 같아집니다.

이 세 가지 동작은 아래 예에서 보여 줍니다:

```python
with engine.connect() as conn:
    with conn.execution_options(yield_per=100).execute(
        text("select * from table")
    ) as result:
        for partition in result.partitions():
            # partition is an iterable that will be at most 100 items
            for row in partition:
                print(f"{row}")
```

위의 예는 `yield_per=100`과 함께, 서버에서 가져온 크기와 일치하는 배치로 행을 처리하기 위해 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드를 사용하는 조합을 보여 줍니다. [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")의 사용은 선택 사항이며, [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 직접 반복하면 100행을 가져올 때마다 새 행 배치가 버퍼링됩니다. [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 같은 메서드는 나머지 행을 한 번에 모두 가져와 `yield_per`를 사용하는 목적을 무산시키므로 호출하지 **않아야** 합니다.

팁

위에서 보여 준 것처럼 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 컨텍스트 관리자로 사용할 수 있습니다. 서버 측 커서로 반복할 때, 반복 과정에서 예외가 발생하더라도 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 닫히게 하는 가장 좋은 방법입니다.

[`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 옵션은 ORM에도 이식할 수 있으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 ORM 객체를 가져오는 데 사용합니다. 이때 한 번에 생성되는 ORM 객체의 양도 제한합니다. ORM과 함께 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")를 사용하는 자세한 배경 설명은 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) 섹션을 참고하세요.

버전 1.4.40에 추가: ORM의 비슷한 사용 사례로 옮길 수 있는 방식으로 스트리밍 결과, 버퍼 크기, 파티션 크기를 한 번에 편리하게 설정하도록, Core 수준 실행 옵션으로 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")를 추가했습니다.

### stream_results를 사용하여 동적으로 늘어나는 버퍼로 스트리밍하기

특정 파티션 크기 없이 서버 측 커서를 활성화하려면 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 사용할 수 있습니다. 이 옵션은 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")처럼 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체나 문 객체에 호출할 수 있습니다.

[`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 사용하여 전달된 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 직접 반복하면, 기본 버퍼링 방식을 사용하여 내부적으로 행을 가져옵니다. 이 방식은 먼저 작은 행 집합을 버퍼링한 다음, 가져올 때마다 미리 구성된 제한인 1000행까지 점점 더 큰 버퍼를 사용합니다. 이 버퍼의 최대 크기는 [`Connection.execution_options.max_row_buffer`](#sqlalchemy.engine.Connection.execution_options.params.max_row_buffer "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하여 조정할 수 있습니다:

```python
with engine.connect() as conn:
    with conn.execution_options(stream_results=True, max_row_buffer=100).execute(
        text("select * from table")
    ) as result:
        for row in result:
            print(f"{row}")
```

[`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션은 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드와 함께 사용할 수 있지만, 전체 결과를 가져오지 않도록 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")에 특정 파티션 크기를 전달해야 합니다. [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드를 사용하도록 설정할 때는 보통 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 옵션을 사용하는 것이 더 간단합니다.

더 보기

[Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

[`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")

[`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")

## 스키마 이름 변환

공통 테이블 집합을 여러 스키마에 분산하는 멀티테넌시 애플리케이션을 지원하기 위해, [`Connection.execution_options.schema_translate_map`](#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 집합을 아무 변경 없이 다른 스키마 이름으로 렌더링하도록 용도를 바꿀 수 있습니다.

다음과 같은 테이블이 있다고 합시다:

```python
user_table = Table(
    "user",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("name", String(50)),
)
```

[`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 어트리뷰트로 정의되는 이 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 “스키마”는 `None`입니다. [`Connection.execution_options.schema_translate_map`](#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options")은 스키마가 `None`인 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 대신 스키마를 `user_schema_one`으로 렌더링하도록 지정할 수 있습니다:

```python
connection = engine.connect().execution_options(
    schema_translate_map={None: "user_schema_one"}
)

result = connection.execute(user_table.select())
```

위의 코드는 데이터베이스에서 다음 형식의 SQL을 호출합니다.

```sql
SELECT user_schema_one.user.id, user_schema_one.user.name FROM
user_schema_one.user
```

즉 스키마 이름이 변환된 이름으로 대체됩니다. 맵은 대상->목적지 스키마를 몇 개든 지정할 수 있습니다:

```python
connection = engine.connect().execution_options(
    schema_translate_map={
        None: "user_schema_one",  # no schema name -> "user_schema_one"
        "special": "special_schema",  # schema="special" becomes "special_schema"
        "public": None,  # Table objects with schema="public" will render with no schema
    }
)
```

[`Connection.execution_options.schema_translate_map`](#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 매개변수는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체에서 파생된, SQL 표현식 언어에서 생성되는 모든 DDL 구성 요소와 SQL 구성 요소에 영향을 줍니다. [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 통해 사용하거나 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 일반 문자열로 전달하는 리터럴 문자열 SQL에는 영향을 주지 **않습니다**.

이 기능은 스키마의 이름이 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 이름에서 직접 파생되는 경우에**만** 효력이 있습니다. 문자열 스키마 이름을 직접 전달하는 메서드에는 영향을 주지 않습니다. 이 패턴에 따라 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")이나 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 같은 메서드를 호출할 때 수행되는 “만들 수 있음” / “삭제할 수 있음” 검사 안에서 효력이 있으며, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 주어진 테이블 리플렉션을 사용할 때도 효력이 있습니다. 그러나 [`Inspector`](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체에 있는 작업에는 영향을 주지 **않습니다**. 이러한 메서드에는 스키마 이름을 명시적으로 전달하기 때문입니다.

팁

ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 스키마 변환 기능을 사용하려면 [`Session.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session") 매개변수의 일부로 `schema_translate_map`을 전달하세요. 맵은 트랜잭션에 처음 조달될 때 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 적용되므로, 쿼리, 플러시(INSERT/UPDATE/DELETE), 이벤트 훅을 포함한 모든 작업에 효력이 있습니다:

```python
session = Session(
    engine,
    execution_options={"schema_translate_map": {None: "my_schema"}},
)

# schema_translate_map is applied to both queries and flush operations
session.add(MyObject(data="some data"))
session.commit()
```

또는 맵을 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준에서 설정하여 그 엔진을 사용하는 모든 연결과 세션에 적용할 수도 있습니다:

```python
schema_engine = engine.execution_options(schema_translate_map={...})

session = Session(schema_engine)
```

버전 2.1.0b3에서 변경: `schema_translate_map`을 포함한 세션 수준 실행 옵션은 이제 조달 시점에 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 적용되므로 플러시 작업에 효력이 있습니다. 이전에는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 `schema_translate_map`을 설정하려면 대신 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준에서 설정해야 했습니다.

경고

확장 없이 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때, 스키마 변환 기능은 **Session마다 하나의 스키마 변환 맵**으로만 지원됩니다. ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 개별 객체에 대해 현재 스키마 변환 값을 고려하지 않으므로, 문별로 서로 다른 스키마 변환 맵을 제공하면 **동작하지 않습니다**.

하나의 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 여러 `schema_translate_map` 구성과 함께 사용하려면 [수평 샤딩](../orm/extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장을 사용할 수 있습니다. [수평 샤딩](../orm/examples.md#examples-sharding)의 예를 참고하세요.

## SQL 컴파일 캐싱

버전 1.4에 추가: 이제 SQLAlchemy에는 Core와 ORM 모두에서 SQL 문 구성 요소를 SQL 문자열로 변환하는 데 드는 Python 계산 오버헤드를 상당히 줄이는 투명한 쿼리 캐싱 시스템이 있습니다. 소개는 [Transparent SQL Compilation Caching added to All DQL, DML Statements in Core, ORM](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4639)를 참고하세요.

SQLAlchemy에는 SQL 컴파일러와 그 ORM 변형을 위한 포괄적인 캐싱 시스템이 포함되어 있습니다. 이 캐싱 시스템은 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 안에서 투명하게 동작합니다. 주어진 Core나 ORM SQL 문의 SQL 컴파일 과정과, 그 문의 결과 가져오기 메커니즘을 조립하는 관련 계산은, 특정 구조가 엔진의 “컴파일된 캐시” 안에 남아 있는 동안 그 문 객체와 동일한 구조를 가진 다른 모든 객체에 대해 한 번만 일어납니다. “동일한 구조를 가진 문 객체”란 일반적으로 함수 안에서 생성되며 그 함수가 실행될 때마다 만들어지는 SQL 문에 해당합니다:

```python
def run_my_statement(connection, parameter):
    stmt = select(table)
    stmt = stmt.where(table.c.col == parameter)
    stmt = stmt.order_by(table.c.id)
    return connection.execute(stmt)
```

위의 문은 `SELECT id, col FROM table WHERE col = :col ORDER BY id`와 비슷한 SQL을 생성합니다. `parameter`의 값은 문자열이나 정수 같은 일반 Python 객체이지만, 문의 문자열 SQL 형식은 바인드 매개변수를 사용하므로 이 값을 포함하지 않는다는 점에 유의하세요. 위의 `run_my_statement()` 함수를 이후에 호출하면 성능 향상을 위해 `connection.execute()` 호출 범위 안에서 캐시된 컴파일 구성 요소를 사용합니다.

참고

SQL 컴파일 캐시는 **데이터베이스에 전달되는 SQL 문자열만** 캐시하며, 쿼리가 반환하는 **데이터는 캐시하지 않는다**는 점에 유의하는 것이 중요합니다. 이는 어떤 식으로도 데이터 캐시가 아니며, 특정 SQL 문에 대해 반환되는 결과에 영향을 주지 않고 결과 행 가져오기와 관련된 메모리 사용을 의미하지도 않습니다.

SQLAlchemy에는 초기 1.x 계열부터 기초적인 문 캐시가 있었고, 추가로 ORM을 위한 “Baked Query” 확장도 제공했지만, 두 시스템 모두 캐시가 효과를 내려면 특수 API를 많이 사용해야 했습니다. 1.4부터의 새 캐시는 이와 달리 완전히 자동이며, 효과를 내기 위해 프로그래밍 스타일을 바꿀 필요가 없습니다.

캐시는 구성을 변경하지 않아도 자동으로 사용되며, 활성화하는 데 특별한 단계가 필요하지 않습니다. 다음 섹션에서는 캐시의 구성과 고급 사용 패턴을 자세히 설명합니다.

### 구성

캐시 자체는 `LRUCache`라는 딕셔너리와 비슷한 객체입니다. 이는 특정 키의 사용을 추적하는 내부 SQLAlchemy 딕셔너리 서브클래스이며, 캐시의 크기가 특정 임계값에 도달하면 가장 오래전에 사용된 항목을 제거하는 주기적인 “정리” 단계가 있습니다. 이 캐시의 크기는 기본적으로 500이며 [`create_engine.query_cache_size`](engines.md#sqlalchemy.create_engine.params.query_cache_size "sqlalchemy.create_engine") 매개변수를 사용하여 구성할 수 있습니다:

```python
engine = create_engine(
    "postgresql+psycopg2://scott:tiger@localhost/test", query_cache_size=1200
)
```

캐시의 크기는 대상 크기로 다시 정리되기 전에 주어진 크기의 150%까지 늘어날 수 있습니다. 따라서 위의 크기가 1200인 캐시는 1800개 요소까지 늘어날 수 있으며, 그 시점에 1200개로 정리됩니다.

캐시의 크기는 엔진별로 렌더링되는 고유한 SQL 문마다 항목이 하나라는 것을 기준으로 합니다. Core와 ORM 모두에서 생성된 SQL 문은 동등하게 취급됩니다. DDL 문은 보통 캐시되지 않습니다. 캐시가 무엇을 하고 있는지 판단할 수 있도록, 엔진 로깅에는 다음 섹션에서 설명하는 캐시의 동작에 관한 세부 정보가 포함됩니다.

### 로깅을 사용하여 캐시 성능 추정하기

위의 캐시 크기 1200은 사실 꽤 큽니다. 작은 애플리케이션에는 100 정도의 크기로 충분할 가능성이 높습니다. 대상 호스트에 충분한 메모리가 있다고 가정할 때 캐시의 최적 크기를 추정하려면, 사용 중인 대상 엔진에서 렌더링될 수 있는 고유한 SQL 문자열의 수를 기준으로 캐시의 크기를 정해야 합니다. 이를 확인하는 가장 빠른 방법은 SQL 에코를 사용하는 것이며, [`create_engine.echo`](engines.md#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine") 플래그를 사용하거나 Python 로깅을 사용하여 가장 직접적으로 활성화할 수 있습니다. 로깅 구성에 관한 배경 설명은 [로깅 구성하기](engines.md#dbengine-logging) 섹션을 참고하세요.

예로 다음 프로그램이 생성하는 로깅을 살펴보겠습니다:

```python
from sqlalchemy import Column
from sqlalchemy import create_engine
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import select
from sqlalchemy import String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.orm import Session

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    data = Column(String)
    bs = relationship("B")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    data = Column(String)

e = create_engine("sqlite://", echo=True)
Base.metadata.create_all(e)

s = Session(e)

s.add_all([A(bs=[B(), B(), B()]), A(bs=[B(), B(), B()]), A(bs=[B(), B(), B()])])
s.commit()

for a_rec in s.scalars(select(A)):
    print(a_rec.bs)
```

실행하면 기록되는 각 SQL 문의 전달된 매개변수 왼쪽에 대괄호로 묶인 캐시 통계 배지가 포함됩니다. 볼 수 있는 메시지의 네 가지 유형을 요약하면 다음과 같습니다.

- `[raw sql]` - 드라이버나 최종 사용자가 [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하여 원시 SQL을 내보냈으며, 캐싱이 적용되지 않습니다.
- `[no key]` - 문 객체가 캐시되지 않는 DDL 문이거나, 사용자 정의 구성 요소나 임의로 큰 VALUES 절 같은 캐시할 수 없는 요소를 포함합니다.
- `[generated in Xs]` - 문이 **캐시 미스**였으며, 컴파일한 다음 캐시에 저장해야 했습니다. 컴파일된 구성 요소를 만드는 데 X초가 걸렸습니다. 숫자 X는 작은 소수점 이하의 초입니다.
- `[cached since Xs ago]` - 문이 **캐시 적중**이었으며 다시 컴파일할 필요가 없었습니다. 문은 X초 전부터 캐시에 저장되어 있었습니다. 숫자 X는 애플리케이션이 실행된 시간과 문이 캐시된 시간에 비례하므로, 예를 들어 24시간의 경우 86400이 됩니다.

각 배지는 아래에서 더 자세히 설명합니다.

위 프로그램에서 처음 보이는 문은 SQLite 방언이 “a” 테이블과 “b” 테이블의 존재를 확인하는 것입니다.

```text
INFO sqlalchemy.engine.Engine PRAGMA temp.table_info("a")
INFO sqlalchemy.engine.Engine [raw sql] ()
INFO sqlalchemy.engine.Engine PRAGMA main.table_info("b")
INFO sqlalchemy.engine.Engine [raw sql] ()
```

위의 두 SQLite PRAGMA 문에서 배지는 `[raw sql]`이며, 이는 드라이버가 [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하여 Python 문자열을 데이터베이스에 직접 보내고 있음을 나타냅니다. 이러한 문은 이미 문자열 형식으로 존재하므로 캐싱이 적용되지 않으며, SQLAlchemy는 SQL 문자열을 미리 파싱하지 않으므로 어떤 종류의 결과 행이 반환될지 전혀 알 수 없습니다.

다음으로 보이는 문은 CREATE TABLE 문입니다.

```sql
INFO sqlalchemy.engine.Engine
CREATE TABLE a (
  id INTEGER NOT NULL,
  data VARCHAR,
  PRIMARY KEY (id)
)

INFO sqlalchemy.engine.Engine [no key 0.00007s] ()
INFO sqlalchemy.engine.Engine
CREATE TABLE b (
  id INTEGER NOT NULL,
  a_id INTEGER,
  data VARCHAR,
  PRIMARY KEY (id),
  FOREIGN KEY(a_id) REFERENCES a (id)
)

INFO sqlalchemy.engine.Engine [no key 0.00006s] ()
```

이러한 각 문에서 배지는 `[no key 0.00006s]`입니다. 이는 DDL 지향 [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소가 캐시 키를 만들지 않았으므로 이 두 특정 문에서 캐싱이 일어나지 않았음을 나타냅니다. DDL 구성 요소는 보통 두 번 반복되지 않고, DDL은 성능이 그다지 중요하지 않은 데이터베이스 구성 단계이기도 하므로, 일반적으로 캐싱에 참여하지 않습니다.

`[no key]` 배지는 또 다른 이유로도 중요합니다. 현재 캐시할 수 없는 특정 하위 구성 요소를 제외하면 캐시할 수 있는 SQL 문에서도 나타날 수 있기 때문입니다. 그 예로는 캐싱 매개변수를 정의하지 않는 사용자 정의 SQL 요소와, 임의로 길고 재현할 수 없는 SQL 문자열을 생성하는 일부 구성 요소가 있습니다. 주된 예는 [`Values`](selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소와, [`Insert.values()`](dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드로 “다중 값 삽입”을 사용하는 경우입니다.

지금까지 캐시는 여전히 비어 있습니다. 그러나 다음 문은 캐시되며, 일부는 다음과 같습니다.

```sql
INFO sqlalchemy.engine.Engine INSERT INTO a (data) VALUES (?)
INFO sqlalchemy.engine.Engine [generated in 0.00011s] (None,)
INFO sqlalchemy.engine.Engine INSERT INTO a (data) VALUES (?)
INFO sqlalchemy.engine.Engine [cached since 0.0003533s ago] (None,)
INFO sqlalchemy.engine.Engine INSERT INTO a (data) VALUES (?)
INFO sqlalchemy.engine.Engine [cached since 0.0005326s ago] (None,)
INFO sqlalchemy.engine.Engine INSERT INTO b (a_id, data) VALUES (?, ?)
INFO sqlalchemy.engine.Engine [generated in 0.00010s] (1, None)
INFO sqlalchemy.engine.Engine INSERT INTO b (a_id, data) VALUES (?, ?)
INFO sqlalchemy.engine.Engine [cached since 0.0003232s ago] (1, None)
INFO sqlalchemy.engine.Engine INSERT INTO b (a_id, data) VALUES (?, ?)
INFO sqlalchemy.engine.Engine [cached since 0.0004887s ago] (1, None)
```

위에서는 본질적으로 두 개의 고유한 SQL 문자열 `"INSERT INTO a (data) VALUES (?)"`와 `"INSERT INTO b (a_id, data) VALUES (?, ?)"`가 보입니다. SQLAlchemy는 모든 리터럴 값에 바인드 매개변수를 사용하므로, 이 문이 서로 다른 객체에 대해 여러 번 반복되더라도 매개변수가 분리되어 있어 실제 SQL 문자열은 그대로 유지됩니다.

참고

위의 두 문은 ORM 작업 단위 과정이 생성하며, 실제로는 각 매퍼에 국한된 별도의 캐시에 캐시됩니다. 그러나 메커니즘과 용어는 같습니다. 아래 [일부(또는 모든) 문의 캐시를 비활성화하거나 대체 딕셔너리 사용하기](#engine-compiled-cache) 섹션에서는 사용자 코드도 문별로 대체 캐싱 컨테이너를 사용하는 방법을 설명합니다.

이 두 문이 각각 처음 나타날 때 보이는 캐싱 배지는 `[generated in 0.00011s]`입니다. 이는 문이 **캐시에 없었고, .00011초 만에 문자열로 컴파일된 다음 캐시되었음**을 나타냅니다. `[generated]` 배지가 보이면 **캐시 미스**가 있었다는 뜻입니다. 이는 특정 문이 처음 나타날 때 예상되는 것입니다. 그러나 일반적으로 같은 일련의 SQL 문을 반복해서 사용하는 오래 실행되는 애플리케이션에서 새 `[generated]` 배지가 많이 관찰되면, [`create_engine.query_cache_size`](engines.md#sqlalchemy.create_engine.params.query_cache_size "sqlalchemy.create_engine") 매개변수가 너무 작다는 신호일 수 있습니다. LRU 캐시가 덜 사용되는 항목을 정리하여 캐시되었던 문이 캐시에서 제거되면, 다음에 사용될 때 `[generated]` 배지가 표시됩니다.

이 두 문이 각각 이후에 나타날 때 보이는 캐싱 배지는 `[cached since 0.0003533s ago]`와 같습니다. 이는 문이 **캐시에서 발견되었으며, 원래 .0003533초 전에 캐시에 들어갔음**을 나타냅니다. `[generated]` 배지와 `[cached since]` 배지는 모두 초를 가리키지만 서로 다른 것을 의미한다는 점에 유의하는 것이 중요합니다. `[generated]`의 경우 숫자는 문을 컴파일하는 데 걸린 대략적인 시간이며, 극히 짧은 시간입니다. `[cached since]`의 경우 이는 문이 캐시에 있었던 총 시간입니다. 여섯 시간 동안 실행된 애플리케이션에서 이 숫자는 `[cached since 21600 seconds ago]`일 수 있으며, 이는 좋은 것입니다. “cached since”의 숫자가 크다는 것은 이러한 문에서 오랫동안 캐시 미스가 발생하지 않았다는 뜻입니다. 애플리케이션이 오래 실행되었는데도 “cached since” 숫자가 자주 작게 나타나는 문은, 캐시 미스가 너무 자주 발생하며 [`create_engine.query_cache_size`](engines.md#sqlalchemy.create_engine.params.query_cache_size "sqlalchemy.create_engine")를 늘려야 할 수 있음을 나타낼 수 있습니다.

예제 프로그램은 그다음 몇 가지 SELECT를 수행하며, “a” 테이블의 SELECT와 이후 “b” 테이블의 지연 로드에서 “generated” 다음 “cached”가 나오는 같은 패턴을 볼 수 있습니다.

```text
INFO sqlalchemy.engine.Engine SELECT a.id AS a_id, a.data AS a_data
FROM a
INFO sqlalchemy.engine.Engine [generated in 0.00009s] ()
INFO sqlalchemy.engine.Engine SELECT b.id AS b_id, b.a_id AS b_a_id, b.data AS b_data
FROM b
WHERE ? = b.a_id
INFO sqlalchemy.engine.Engine [generated in 0.00010s] (1,)
INFO sqlalchemy.engine.Engine SELECT b.id AS b_id, b.a_id AS b_a_id, b.data AS b_data
FROM b
WHERE ? = b.a_id
INFO sqlalchemy.engine.Engine [cached since 0.0005922s ago] (2,)
INFO sqlalchemy.engine.Engine SELECT b.id AS b_id, b.a_id AS b_a_id, b.data AS b_data
FROM b
WHERE ? = b.a_id
```

위의 프로그램에서 전체 실행은 총 네 개의 서로 다른 SQL 문자열이 캐시되는 것을 보여 줍니다. 이는 캐시 크기가 **4**이면 충분하다는 것을 나타냅니다. 이는 분명히 극도로 작은 크기이며, 기본 크기 500은 기본값으로 두어도 괜찮습니다.

### 캐시는 메모리를 얼마나 사용하나요?

이전 섹션에서는 [`create_engine.query_cache_size`](engines.md#sqlalchemy.create_engine.params.query_cache_size "sqlalchemy.create_engine")를 늘려야 하는지 확인하는 몇 가지 기법을 자세히 설명했습니다. 캐시가 너무 크지 않은지는 어떻게 알 수 있을까요? [`create_engine.query_cache_size`](engines.md#sqlalchemy.create_engine.params.query_cache_size "sqlalchemy.create_engine")를 특정 숫자보다 크지 않게 설정하고 싶은 이유는, 검색 UX에서 쿼리를 즉석으로 만드는 애플리케이션처럼 매우 많은 수의 서로 다른 문을 사용할 수 있는 애플리케이션이 있고, 예를 들어 지난 24시간 동안 십만 개의 서로 다른 쿼리가 실행되어 모두 캐시되었을 때 호스트의 메모리가 부족해지는 것을 원하지 않기 때문일 것입니다.

Python 데이터 구조가 메모리를 얼마나 차지하는지 측정하는 것은 극히 어렵습니다. 그러나 새로운 문 250개씩의 연속된 묶음이 캐시에 추가되는 동안 `top`을 통해 메모리 증가를 측정하는 과정을 사용하면, 보통 크기의 Core 문은 약 12K를 차지하고 작은 ORM 문은 약 20K를 차지하는 것으로 보입니다. 여기에는 ORM의 경우 훨씬 더 큰 결과 가져오기 구조가 포함됩니다.

### 일부(또는 모든) 문의 캐시를 비활성화하거나 대체 딕셔너리 사용하기

사용되는 내부 캐시는 `LRUCache`라고 하지만, 이는 대체로 딕셔너리일 뿐입니다. [`Connection.execution_options.compiled_cache`](#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") 옵션을 실행 옵션으로 사용하면 어떤 딕셔너리든 일련의 문을 위한 캐시로 사용할 수 있습니다. 실행 옵션은 문이나 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 설정할 수 있으며, SQLAlchemy 2.0 스타일 호출에서 ORM [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드를 사용할 때도 설정할 수 있습니다. 예를 들어 일련의 SQL 문을 실행하고 특정 딕셔너리에 캐시하려면 다음과 같이 합니다:

```python
my_cache = {}
with engine.connect().execution_options(compiled_cache=my_cache) as conn:
    conn.execute(table.select())
```

SQLAlchemy ORM은 위의 기법을 사용하여, [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 구성된 기본 캐시와 별개인 매퍼별 캐시를 작업 단위 “플러시” 과정 안에서 유지하며, 일부 관계 로더 쿼리에서도 이 기법을 사용합니다.

이 인수에 `None` 값을 보내어 캐시를 비활성화할 수도 있습니다:

```python
# disable caching for this connection
with engine.connect().execution_options(compiled_cache=None) as conn:
    conn.execute(table.select())
```

### 서드파티 방언의 캐싱

캐싱 기능을 사용하려면, 방언의 컴파일러가 그 SQL 문자열에 대응하는 특정 캐시 키가 주어졌을 때 많은 문 호출에서 안전하게 재사용할 수 있는 SQL 문자열을 만들어야 합니다. 즉 SELECT의 LIMIT/OFFSET 값 같은 문의 리터럴 값을 방언의 컴파일 방식에 하드코딩할 수 없습니다. 그러면 컴파일된 문자열을 재사용할 수 없기 때문입니다. SQLAlchemy는 [`BindParameter.render_literal_execute()`](sqlelement.md#sqlalchemy.sql.expression.BindParameter.render_literal_execute "sqlalchemy.sql.expression.BindParameter.render_literal_execute") 메서드를 사용하여 렌더링되는 바인드 매개변수를 지원합니다. 사용자 정의 컴파일러는 기존 `Select._limit_clause` 어트리뷰트와 `Select._offset_clause` 어트리뷰트에 이 메서드를 적용할 수 있으며, 이는 이 섹션 뒷부분에서 보여 줍니다.

서드파티 방언이 많이 있고, 그중 다수가 더 새로운 “리터럴 실행” 기능의 이점 없이 SQL 문에서 리터럴 값을 생성하고 있을 수 있으므로, SQLAlchemy는 1.4.5 버전부터 방언에 [`Dialect.supports_statement_cache`](internals.md#sqlalchemy.engine.Dialect.supports_statement_cache "sqlalchemy.engine.Dialect.supports_statement_cache")라는 어트리뷰트를 추가했습니다. 이 어트리뷰트는 슈퍼클래스에 이미 있더라도 특정 방언의 클래스에 직접 있는지 런타임에 확인합니다. 따라서 `sqlalchemy.dialects.postgresql.PGDialect`처럼 캐시할 수 있는 기존 SQLAlchemy 방언을 서브클래스로 만드는 서드파티 방언도, 캐싱을 활성화하려면 여전히 이 어트리뷰트를 명시적으로 포함해야 합니다. 이 어트리뷰트는 방언을 필요에 따라 변경하고, 서로 다른 매개변수로 컴파일된 SQL 문을 재사용할 수 있는지 테스트한 후에**만** 활성화해야 합니다.

이 어트리뷰트를 지원하지 않는 모든 서드파티 방언의 경우, 그런 방언의 로깅은 `dialect does not support caching`을 나타냅니다.

방언을 캐싱에 대해 테스트했고, 특히 SQL 문자열 안에 리터럴 LIMIT / OFFSET을 직접 렌더링하지 않도록 SQL 컴파일러를 업데이트했다면, 방언 작성자는 다음과 같이 어트리뷰트를 적용할 수 있습니다:

```python
from sqlalchemy.engine.default import DefaultDialect

class MyDialect(DefaultDialect):
    supports_statement_cache = True
```

이 플래그는 방언의 모든 서브클래스에도 적용해야 합니다:

```python
class MyDBAPIForMyDialect(MyDialect):
    supports_statement_cache = True
```

버전 1.4.5에 추가: [`Dialect.supports_statement_cache`](internals.md#sqlalchemy.engine.Dialect.supports_statement_cache "sqlalchemy.engine.Dialect.supports_statement_cache") 어트리뷰트를 추가했습니다.

방언을 수정하는 일반적인 경우는 다음과 같습니다.

#### 예: 컴파일 후 매개변수로 LIMIT / OFFSET 렌더링하기

예를 들어 방언이 SQL 문의 “LIMIT / OFFSET” 절을 만드는 `SQLCompiler.limit_clause()` 메서드를 다음과 같이 재정의한다고 합시다:

```python
# pre 1.4 style code
def limit_clause(self, select, **kw):
    text = ""
    if select._limit is not None:
        text += " \n LIMIT %d" % (select._limit,)
    if select._offset is not None:
        text += " \n OFFSET %d" % (select._offset,)
    return text
```

위의 루틴은 `Select._limit` 정수 값과 `Select._offset` 정수 값을 SQL 문에 포함된 리터럴 정수로 렌더링합니다. 이는 SELECT 문의 LIMIT/OFFSET 절 안에서 바인드 매개변수를 사용하는 것을 지원하지 않는 데이터베이스의 흔한 요구 사항입니다. 그러나 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 limit 정수 값과 offset 정수 값은 캐시 키의 일부가 아니므로, 초기 컴파일 단계 안에서 정수 값을 렌더링하는 것은 캐싱과 직접적으로 **호환되지 않습니다**. 따라서 limit/offset 값이 서로 다른 많은 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문이 올바른 값으로 렌더링되지 않습니다.

위 코드를 고치려면 리터럴 정수를 SQLAlchemy의 [컴파일 후](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4808) 기능으로 옮깁니다. 이 기능은 리터럴 정수를 초기 컴파일 단계 밖에서, 즉 문을 DBAPI에 보내기 전 실행 시점에 렌더링합니다. 컴파일 단계 안에서는 다음과 같이, LIMIT/OFFSET을 완전한 SQL 표현식으로 나타내는 `Select._limit_clause` 어트리뷰트 및 `Select._offset_clause` 어트리뷰트와 함께 [`BindParameter.render_literal_execute()`](sqlelement.md#sqlalchemy.sql.expression.BindParameter.render_literal_execute "sqlalchemy.sql.expression.BindParameter.render_literal_execute") 메서드를 사용하여 접근합니다:

```python
# 1.4 cache-compatible code
def limit_clause(self, select, **kw):
    text = ""

    limit_clause = select._limit_clause
    offset_clause = select._offset_clause

    if select._simple_int_clause(limit_clause):
        text += " \n LIMIT %s" % (
            self.process(limit_clause.render_literal_execute(), **kw)
        )
    elif limit_clause is not None:
        # assuming the DB doesn't support SQL expressions for LIMIT.
        # Otherwise render here normally
        raise exc.CompileError(
            "dialect 'mydialect' can only render simple integers for LIMIT"
        )
    if select._simple_int_clause(offset_clause):
        text += " \n OFFSET %s" % (
            self.process(offset_clause.render_literal_execute(), **kw)
        )
    elif offset_clause is not None:
        # assuming the DB doesn't support SQL expressions for OFFSET.
        # Otherwise render here normally
        raise exc.CompileError(
            "dialect 'mydialect' can only render simple integers for OFFSET"
        )

    return text
```

위의 방식은 다음과 같은 컴파일된 SELECT 문을 생성합니다.

```sql
SELECT x FROM y
LIMIT __[POSTCOMPILE_param_1]
OFFSET __[POSTCOMPILE_param_2]
```

위에서 `__[POSTCOMPILE_param_1]` 표시자와 `__[POSTCOMPILE_param_2]` 표시자는, SQL 문자열을 캐시에서 가져온 후 문 실행 시점에 해당하는 정수 값으로 채워집니다.

위와 같은 변경을 적절히 적용한 후에는 [`Dialect.supports_statement_cache`](internals.md#sqlalchemy.engine.Dialect.supports_statement_cache "sqlalchemy.engine.Dialect.supports_statement_cache") 플래그를 `True`로 설정해야 합니다. 서드파티 방언은 LIMIT/OFFSET이 있는 SELECT 같은 작업이 올바르게 렌더링되고 캐시되는지 단언하는 [방언 서드파티 테스트 스위트](https://github.com/sqlalchemy/sqlalchemy/blob/main/README.dialects.rst)를 사용할 것을 강력히 권장합니다.

더 보기

[1.4 및/또는 2.x로 업그레이드한 후 애플리케이션이 느려진 이유는 무엇인가요?](../faq/performance.md#faq-new-caching) - [자주 묻는 질문](../faq/index.md#faq-toplevel) 섹션에 있습니다.

### 람다를 사용하여 문 생성 속도를 크게 높이기

Deep Alchemy

이 기법은 성능이 매우 중요한 시나리오를 제외하면 일반적으로 필수가 아니며, 숙련된 Python 프로그래머를 위한 것입니다. 꽤 간단하지만 초보 Python 개발자에게는 적절하지 않은 메타프로그래밍 개념이 관련됩니다. 람다 방식은 나중에 최소한의 노력으로 기존 코드에 적용할 수 있습니다.

보통 람다로 표현하는 Python 함수를 사용하여, 람다 함수 자체의 Python 코드 위치와 람다 안의 클로저 변수를 바탕으로 캐시할 수 있는 SQL 표현식을 생성할 수 있습니다. 근거는 람다 시스템을 사용하지 않을 때 SQLAlchemy의 일반적인 동작인 SQL 표현식 구성 요소의 SQL 문자열로 컴파일된 형식의 캐싱뿐만 아니라, 역시 어느 정도의 Python 오버헤드가 있는 SQL 표현식 구성 요소 자체의 Python 안 조합도 캐시할 수 있게 하는 것입니다.

람다 SQL 표현식 기능은 성능 향상 기능으로 사용할 수 있으며, 일반적인 SQL 조각을 제공하기 위해 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") ORM 옵션에서 선택적으로 사용되기도 합니다.

#### 개요

람다 문은 [`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt") 함수를 사용하여 생성하며, 이 함수는 그 자체가 실행 가능한 문 구성 요소인 [`StatementLambdaElement`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")의 인스턴스를 반환합니다. 추가 수정자와 조건은 Python 덧셈 연산자 `+`나, 더 많은 옵션을 허용하는 [`StatementLambdaElement.add_criteria()`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement.add_criteria "sqlalchemy.sql.expression.StatementLambdaElement.add_criteria") 메서드를 사용하여 객체에 추가합니다.

[`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt") 구성 요소는 애플리케이션 안에서 여러 번 사용될 것으로 예상되는 바깥쪽 함수나 메서드 안에서 호출된다고 가정합니다. 그래야 첫 번째 이후의 실행이 캐시된 컴파일된 SQL을 활용할 수 있습니다. Python의 바깥쪽 함수 안에서 람다를 생성하면 람다도 클로저 변수를 갖게 되며, 이는 전체 방식에서 중요합니다:

```python
from sqlalchemy import lambda_stmt

def run_my_statement(connection, parameter):
    stmt = lambda_stmt(lambda: select(table))
    stmt += lambda s: s.where(table.c.col == parameter)
    stmt += lambda s: s.order_by(table.c.id)

    return connection.execute(stmt)

with engine.connect() as conn:
    result = run_my_statement(some_connection, "some parameter")
```

위에서 SELECT 문의 구조를 정의하는 데 사용한 세 개의 `lambda` 호출 가능 객체는 정확히 한 번 호출되며, 결과 SQL 문자열은 엔진의 컴파일 캐시에 캐시됩니다. 그 시점부터 `run_my_statement()` 함수는 몇 번이든 호출할 수 있으며, 그 안의 `lambda` 호출 가능 객체는 호출되지 않고 이미 컴파일된 SQL을 가져오기 위한 캐시 키로만 사용됩니다.

참고

람다 시스템을 사용하지 않을 때도 이미 SQL 캐싱이 있다는 점에 유의하는 것이 중요합니다. 람다 시스템은 SQL 구성 요소 자체를 만드는 과정을 캐시하고 더 단순한 캐시 키를 사용함으로써, 호출되는 SQL 문마다 작업을 줄이는 계층을 하나 더 추가할 뿐입니다.

#### 람다에 관한 간단한 지침

무엇보다 람다 SQL 시스템의 중점은 람다에 대해 생성된 캐시 키와 람다가 만들 SQL 문자열이 절대 불일치하지 않게 하는 것입니다. [`LambdaElement`](foundation.md#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")와 관련 객체는 실행할 때마다 캐시해야 하는 방식을 계산하기 위해 주어진 람다를 실행하고 분석하며, 잠재적인 문제를 감지하려고 합니다. 기본 지침은 다음과 같습니다.

- **모든 종류의 문이 지원됩니다** - [`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt")의 주된 사용 사례는 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소일 것으로 예상하지만, [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")와 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 같은 DML 문도 똑같이 사용할 수 있습니다:

  ```python
  def upd(id_, newname):
      stmt = lambda_stmt(lambda: users.update())
      stmt += lambda s: s.values(name=newname)
      stmt += lambda s: s.where(users.c.id == id_)
      return stmt

  with engine.begin() as conn:
      conn.execute(upd(7, "foo"))
  ```
- **ORM 사용 사례도 직접 지원됩니다** - [`lambda_stmt()`](sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt")는 ORM 기능을 완전히 수용할 수 있으며 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 직접 함께 사용할 수 있습니다:

  ```python
  def select_user(session, name):
      stmt = lambda_stmt(lambda: select(User))
      stmt += lambda s: s.where(User.name == name)

      row = session.execute(stmt).first()
      return row
  ```
- **바인드 매개변수는 자동으로 수용됩니다** - SQLAlchemy의 이전 “baked query” 시스템과 대조적으로, 람다 SQL 시스템은 SQL 바인드 매개변수가 되는 Python 리터럴 값을 자동으로 수용합니다. 즉 주어진 람다가 한 번만 실행되더라도, 바인드 매개변수가 되는 값은 실행할 때마다 람다의 **클로저**에서 추출됩니다.

  ```pycon+sql
  >>> def my_stmt(x, y):
  ...     stmt = lambda_stmt(lambda: select(func.max(x, y)))
  ...     return stmt
  >>> engine = create_engine("sqlite://", echo=True)
  >>> with engine.connect() as conn:
  ...     print(conn.scalar(my_stmt(5, 10)))
  ...     print(conn.scalar(my_stmt(12, 8)))
  SELECT max(?, ?) AS max_1
  [generated in 0.00057s] (5, 10)
  10
  SELECT max(?, ?) AS max_1
  [cached since 0.002059s ago] (12, 8)
  12
  ```

  위에서 [`StatementLambdaElement`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")는 `my_stmt()`가 호출될 때마다 생성되는 람다의 **클로저**에서 `x`와 `y`의 값을 추출했습니다. 이 값은 매개변수의 값으로 캐시된 SQL 구성 요소에 대입되었습니다.
- **람다는 이상적으로 모든 경우에 동일한 SQL 구조를 만들어야 합니다** - 입력에 따라 다른 SQL을 만들게 할 수 있는 조건문이나 사용자 정의 호출 가능 객체를 람다 안에서 사용하지 마세요. 함수가 조건에 따라 두 개의 서로 다른 SQL 조각을 사용할 수 있다면 두 개의 별도 람다를 사용하세요:

  ```python
  # **Don't** do this:

  def my_stmt(parameter, thing=False):
      stmt = lambda_stmt(lambda: select(table))
      stmt += lambda s: (
          s.where(table.c.x > parameter) if thing else s.where(table.c.y == parameter)
      )
      return stmt

  # **Do** do this:

  def my_stmt(parameter, thing=False):
      stmt = lambda_stmt(lambda: select(table))
      if thing:
          stmt += lambda s: s.where(table.c.x > parameter)
      else:
          stmt += lambda s: s.where(table.c.y == parameter)
      return stmt
  ```

  람다가 일관된 SQL 구성 요소를 만들지 않으면 다양한 실패가 발생할 수 있으며, 일부는 현재 쉽게 감지할 수 없습니다.
- **바인드 값을 만들기 위해 람다 안에서 함수를 사용하지 마세요** - 바인드 값 추적 방식을 사용하려면 SQL 문에 사용할 실제 값이 람다의 클로저에 로컬로 있어야 합니다. 값이 다른 함수에서 생성되면 이는 불가능하며, 이를 시도하면 [`LambdaElement`](foundation.md#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")가 보통 오류를 일으킵니다:

  ```python
  >>> def my_stmt(x, y):
  ...     def get_x():
  ...         return x
  ...
  ...     def get_y():
  ...         return y
  ...
  ...     stmt = lambda_stmt(lambda: select(func.max(get_x(), get_y())))
  ...     return stmt
  >>> with engine.connect() as conn:
  ...     print(conn.scalar(my_stmt(5, 10)))
  Traceback (most recent call last):
    # ...
  sqlalchemy.exc.InvalidRequestError: Can't invoke Python callable get_x()
  inside of lambda expression argument at
  <code object <lambda> at 0x7fed15f350e0, file "<stdin>", line 6>;
  lambda SQL constructs should not invoke functions from closure variables
  to produce literal values since the lambda SQL system normally extracts
  bound values without actually invoking the lambda or any functions within it.
  ```

  위에서 `get_x()`와 `get_y()`의 사용이 필요하다면, 람다 **밖에서** 사용하고 로컬 클로저 변수에 할당해야 합니다:

  ```python
  >>> def my_stmt(x, y):
  ...     def get_x():
  ...         return x
  ...
  ...     def get_y():
  ...         return y
  ...
  ...     x_param, y_param = get_x(), get_y()
  ...     stmt = lambda_stmt(lambda: select(func.max(x_param, y_param)))
  ...     return stmt
  ```
- **SQL이 아닌 구성 요소는 기본적으로 캐시할 수 없으므로 람다 안에서 참조하지 마세요** - 이 문제는 [`LambdaElement`](foundation.md#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")가 문 안의 다른 클로저 변수에서 캐시 키를 만드는 방식을 가리킵니다. 정확한 캐시 키를 가장 잘 보장하기 위해, 람다의 클로저에 있는 모든 객체는 중요한 것으로 간주되며, 기본적으로 어떤 것도 캐시 키에 적절하다고 가정하지 않습니다. 따라서 다음 예도 꽤 상세한 오류 메시지를 일으킵니다:

  ```python
  >>> class Foo:
  ...     def __init__(self, x, y):
  ...         self.x = x
  ...         self.y = y
  >>> def my_stmt(foo):
  ...     stmt = lambda_stmt(lambda: select(func.max(foo.x, foo.y)))
  ...     return stmt
  >>> with engine.connect() as conn:
  ...     print(conn.scalar(my_stmt(Foo(5, 10))))
  Traceback (most recent call last):
    # ...
  sqlalchemy.exc.InvalidRequestError: Closure variable named 'foo' inside of
  lambda callable <code object <lambda> at 0x7fed15f35450, file
  "<stdin>", line 2> does not refer to a cacheable SQL element, and also
  does not appear to be serving as a SQL literal bound value based on the
  default SQL expression returned by the function.  This variable needs to
  remain outside the scope of a SQL-generating lambda so that a proper cache
  key may be generated from the lambda's state.  Evaluate this variable
  outside of the lambda, set track_on=[<elements>] to explicitly select
  closure elements to track, or set track_closure_variables=False to exclude
  closure variables from being part of the cache key.
  ```

  위의 오류는 [`LambdaElement`](foundation.md#sqlalchemy.sql.expression.LambdaElement "sqlalchemy.sql.expression.LambdaElement")가 전달된 `Foo` 객체가 모든 경우에 계속 같은 방식으로 동작할 것이라고 가정하지 않음을 나타냅니다. 또한 기본적으로 `Foo`를 캐시 키의 일부로 사용할 수 있다고 가정하지도 않습니다. `Foo` 객체를 캐시 키의 일부로 사용하면, 서로 다른 `Foo` 객체가 많이 있을 때 캐시가 중복된 정보로 채워지고 이 모든 객체에 대한 오래 지속되는 참조도 유지하게 됩니다.

  위의 상황을 해결하는 가장 좋은 방법은 람다 안에서 `foo`를 참조하지 않고 대신 **밖에서** 참조하는 것입니다:

  ```python
  >>> def my_stmt(foo):
  ...     x_param, y_param = foo.x, foo.y
  ...     stmt = lambda_stmt(lambda: select(func.max(x_param, y_param)))
  ...     return stmt
  ```

  람다의 SQL 구조가 입력에 따라 절대 바뀌지 않는 것이 보장되는 일부 상황에서는, `track_closure_variables=False`를 전달하여 바인드 매개변수에 사용하는 것 외의 모든 클로저 변수 추적을 비활성화할 수 있습니다:

  ```python
  >>> def my_stmt(foo):
  ...     stmt = lambda_stmt(
  ...         lambda: select(func.max(foo.x, foo.y)), track_closure_variables=False
  ...     )
  ...     return stmt
  ```

  `track_on` 매개변수를 사용하여, 캐시 키의 일부를 명시적으로 이루도록 요소에 객체를 추가하는 옵션도 있습니다. 이 매개변수를 사용하면 특정 값이 캐시 키 역할을 할 수 있으며 다른 클로저 변수가 고려되지 않게 됩니다. 이는 생성되는 SQL의 일부가 여러 다른 값을 가질 수 있는 어떤 문맥 객체에서 비롯되는 경우에 유용합니다. 아래 예에서 SELECT 문의 첫 번째 부분은 `foo` 변수의 추적을 비활성화하고, 두 번째 부분은 `self`를 캐시 키의 일부로 명시적으로 추적합니다:

  ```python
  >>> def my_stmt(self, foo):
  ...     stmt = lambda_stmt(
  ...         lambda: select(*self.column_expressions), track_closure_variables=False
  ...     )
  ...     stmt = stmt.add_criteria(lambda: self.where_criteria, track_on=[self])
  ...     return stmt
  ```

  `track_on`을 사용하면 주어진 객체가 람다의 내부 캐시에 장기간 저장되며, 캐시가 그 객체를 지우지 않는 한 강한 참조를 갖게 됩니다(기본적으로 항목 1000개의 LRU 방식을 사용합니다).

#### 캐시 키 생성

람다 SQL 구성 요소에서 일어나는 일부 옵션과 동작을 이해하려면 캐싱 시스템을 이해하는 것이 도움이 됩니다.

SQLAlchemy의 캐싱 시스템은 보통 구성 요소 안의 모든 상태를 나타내는 구조를 만들어, 주어진 SQL 표현식 구성 요소에서 캐시 키를 생성합니다:

```python
>>> from sqlalchemy import select, column
>>> stmt = select(column("q"))
>>> cache_key = stmt._generate_cache_key()
>>> print(cache_key)  # somewhat paraphrased
CacheKey(key=(
  '0',
  <class 'sqlalchemy.sql.selectable.Select'>,
  '_raw_columns',
  (
    (
      '1',
      <class 'sqlalchemy.sql.elements.ColumnClause'>,
      'name',
      'q',
      'type',
      (
        <class 'sqlalchemy.sql.sqltypes.NullType'>,
      ),
    ),
  ),
  # a few more elements are here, and many more for a more
  # complicated SELECT statement
),)
```

위의 키는 본질적으로 딕셔너리인 캐시에 저장되며, 값은 무엇보다 SQL 문의 문자열 형식, 이 경우 “SELECT q”라는 구문을 저장하는 구성 요소입니다. 극히 짧은 쿼리에서도 캐시 키가 꽤 장황한 것을 볼 수 있습니다. 렌더링되고 잠재적으로 실행되는 것에 관해 달라질 수 있는 모든 것을 나타내야 하기 때문입니다.

이와 대조적으로 람다 생성 시스템은 다른 종류의 캐시 키를 만듭니다:

```python
>>> from sqlalchemy import lambda_stmt
>>> stmt = lambda_stmt(lambda: select(column("q")))
>>> cache_key = stmt._generate_cache_key()
>>> print(cache_key)
CacheKey(key=(
  <code object <lambda> at 0x7fed1617c710, file "<stdin>", line 1>,
  <class 'sqlalchemy.sql.lambdas.StatementLambdaElement'>,
),)
```

위에서는 람다가 아닌 문의 캐시 키보다 훨씬 짧은 캐시 키를 볼 수 있으며, 게다가 `select(column("q"))` 구성 요소 자체를 만들 필요조차 없었습니다. Python 람다 자체에는 애플리케이션의 런타임 안에서 불변이고 영구적인 Python 코드 객체를 참조하는 `__code__`라는 어트리뷰트가 포함되어 있습니다.

람다가 클로저 변수도 포함하는 경우, 이 변수가 열 객체 같은 SQL 구성 요소를 참조하는 일반적인 경우에는 캐시 키의 일부가 되며, 바인드 매개변수가 될 리터럴 값을 참조하는 경우에는 캐시 키의 별도 요소에 놓입니다:

```python
>>> def my_stmt(parameter):
...     col = column("q")
...     stmt = lambda_stmt(lambda: select(col))
...     stmt += lambda s: s.where(col == parameter)
...     return stmt
```

위의 [`StatementLambdaElement`](foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")는 두 개의 람다를 포함하며, 둘 다 `col` 클로저 변수를 참조합니다. 따라서 캐시 키는 이 두 부분과 `column()` 객체를 모두 나타냅니다:

```python
>>> stmt = my_stmt(5)
>>> key = stmt._generate_cache_key()
>>> print(key)
CacheKey(key=(
  <code object <lambda> at 0x7f07323c50e0, file "<stdin>", line 3>,
  (
    '0',
    <class 'sqlalchemy.sql.elements.ColumnClause'>,
    'name',
    'q',
    'type',
    (
      <class 'sqlalchemy.sql.sqltypes.NullType'>,
    ),
  ),
  <code object <lambda> at 0x7f07323c5190, file "<stdin>", line 4>,
  <class 'sqlalchemy.sql.lambdas.LinkedLambdaElement'>,
  (
    '0',
    <class 'sqlalchemy.sql.elements.ColumnClause'>,
    'name',
    'q',
    'type',
    (
      <class 'sqlalchemy.sql.sqltypes.NullType'>,
    ),
  ),
  (
    '0',
    <class 'sqlalchemy.sql.elements.ColumnClause'>,
    'name',
    'q',
    'type',
    (
      <class 'sqlalchemy.sql.sqltypes.NullType'>,
    ),
  ),
),)
```

캐시 키의 두 번째 부분은 문이 호출될 때 사용할 바인드 매개변수를 가져왔습니다:

```python
>>> key.bindparams
[BindParameter('%(139668884281280 parameter)s', 5, type_=Integer())]
```

성능 비교가 있는 “람다” 캐싱의 일련의 예는 [성능](../orm/examples.md#examples-performance) 성능 예제 안의 “short_selects” 테스트 스위트를 참고하세요.

## INSERT 문의 “Insert Many Values” 동작

버전 2.0에 추가: 샘플 성능 테스트를 포함한 변경에 관한 배경 설명은 [Optimized ORM bulk insert now implemented for all backends other than MySQL](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#change-6047)을 참고하세요.

팁

[insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능은 **투명하게 사용할 수 있는** 성능 기능이며, 보통 필요에 따라 일어나는 데 최종 사용자의 개입이 필요하지 않습니다. 이 섹션에서는 이 기능의 구조와 함께, 특히 ORM이 사용하는 대량 INSERT 문의 속도를 최적화하기 위해 성능을 측정하고 동작을 조정하는 방법을 설명합니다.

더 많은 데이터베이스가 INSERT..RETURNING 지원을 추가함에 따라, SQLAlchemy는 서버 생성 값을 얻어야 하는 INSERT 문을 다루는 방식을 크게 바꾸었습니다. 가장 중요한 것은 이후 작업에서 새 행을 참조할 수 있게 하는 서버 생성 기본 키 값입니다. 특히 이 시나리오는 [아이덴티티 맵](../glossary.md#term-identity-map)을 올바르게 채우기 위해 서버 생성 기본 키 값을 가져올 수 있어야 하는 ORM에서 오랫동안 중요한 성능 문제였습니다.

최근 SQLite와 MariaDB에 RETURNING 지원이 추가되어, SQLAlchemy는 대부분의 백엔드에서 [DBAPI](../glossary.md#term-DBAPI)가 제공하는 단일 행 전용 [cursor.lastrowid](https://peps.python.org/pep-0249/#lastrowid) 어트리뷰트에 더 이상 의존할 필요가 없습니다. 이제 MySQL을 제외한 모든 [SQLAlchemy에 포함된](../dialects/index.md#included-dialects) 백엔드에서 RETURNING을 사용할 수 있습니다. 나머지 성능 제한은 [cursor.executemany()](https://peps.python.org/pep-0249/#executemany) DBAPI 메서드가 행을 가져오는 것을 허용하지 않는다는 것입니다. 대부분의 백엔드에서는 `executemany()`의 사용을 포기하고, 대신 `cursor.execute()`를 사용하여 호출하는 하나의 문에 많은 수의 행을 수용하도록 개별 INSERT 문을 재구성하여 이를 해결합니다. 이 방식은 `psycopg2` DBAPI의 [psycopg2 빠른 실행 도우미](https://www.psycopg.org/docs/extras.html#fast-execution-helpers) 기능에서 비롯되었으며, SQLAlchemy는 최근 릴리스 계열에서 이에 대한 지원을 점점 더 추가해 왔습니다.

### 현재 지원

이 기능은 SQLAlchemy에 포함된, RETURNING을 지원하는 모든 백엔드에서 활성화되어 있습니다. 단 Oracle Database는 예외이며, python-oracledb 드라이버와 cx_Oracle 드라이버가 모두 자체적인 동등한 기능을 제공합니다. 이 기능은 보통 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소의 [`Insert.returning()`](dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드를 [executemany](../glossary.md#term-executemany) 실행과 함께 사용할 때 일어납니다. executemany 실행은 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드나 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드(와 [asyncio](../orm/extensions/asyncio.md#asyncio-toplevel)의 동등한 메서드 및 [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 같은 단축 메서드)의 [`Connection.execute.parameters`](#sqlalchemy.engine.Connection.execute.params.parameters "sqlalchemy.engine.Connection.execute") 매개변수에 딕셔너리 리스트를 전달할 때 일어납니다. [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")와 [`Session.add_all()`](../orm/session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all") 같은 메서드를 사용하여 행을 추가할 때 ORM [작업 단위](../glossary.md#term-unit-of-work) 과정 안에서도 일어납니다.

SQLAlchemy에 포함된 방언의 지원이나 동등한 지원은 현재 다음과 같습니다.

- SQLite - SQLite 버전 3.35 이상에서 지원됩니다.
- PostgreSQL - 지원되는 모든 Postgresql 버전(9 이상)
- SQL Server - 지원되는 모든 SQL Server 버전 [[1]](#id2)
- MariaDB - MariaDB 버전 10.5 이상에서 지원됩니다.
- MySQL - 지원되지 않으며, RETURNING 기능이 없습니다.
- Oracle Database - 지원되는 모든 Oracle Database 버전 9 이상에서, 다중 행 OUT 매개변수를 사용하는 네이티브 python-oracledb / cx_Oracle API로 executemany와 함께 RETURNING을 지원합니다. 이는 “executemanyvalues”와 같은 구현이 아니지만, 사용 패턴이 같고 동등한 성능 이점이 있습니다.

버전 2.0.10에서 변경:

[[1](#id1)]

2.0.9 버전에서 일시적으로 비활성화된 후, Microsoft SQL Server의 “insertmanyvalues” 지원이 복원되었습니다.

### 기능 비활성화하기

[`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 전체에서 주어진 백엔드의 “insertmanyvalues” 기능을 비활성화하려면, [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 [`create_engine.use_insertmanyvalues`](engines.md#sqlalchemy.create_engine.params.use_insertmanyvalues "sqlalchemy.create_engine") 매개변수를 `False`로 전달하세요:

```python
engine = create_engine(
    "mariadb+mariadbconnector://scott:tiger@host/db", use_insertmanyvalues=False
)
```

[`Table.implicit_returning`](metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table") 매개변수를 `False`로 전달하여, 특정 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에서 이 기능이 암묵적으로 사용되지 않도록 비활성화할 수도 있습니다:

```python
t = Table(
    "t",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("x", Integer),
    implicit_returning=False,
)
```

특정 테이블에서 RETURNING을 비활성화하고 싶은 이유는 백엔드별 제한을 우회하기 위해서입니다.

### 배치 모드 작동

이 기능에는 두 가지 작동 모드가 있으며, 방언별, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")별로 투명하게 선택됩니다. 하나는 **배치 모드**이며, 다음 형식의 INSERT 문을

```sql
INSERT INTO a (data, x, y) VALUES (%(data)s, %(x)s, %(y)s) RETURNING a.id
```

다음과 같은 “배치” 형식으로 다시 작성하여 데이터베이스 왕복 횟수를 줄입니다.

```sql
INSERT INTO a (data, x, y) VALUES
    (%(data_0)s, %(x_0)s, %(y_0)s),
    (%(data_1)s, %(x_1)s, %(y_1)s),
    (%(data_2)s, %(x_2)s, %(y_2)s),
    ...
    (%(data_78)s, %(x_78)s, %(y_78)s)
RETURNING a.id
```

위에서 문은 입력 데이터의 하위 집합(“배치”)을 대상으로 구성되며, 그 크기는 문 크기 / 매개변수 수에 관한 알려진 제한에 맞추도록 데이터베이스 백엔드와 각 배치의 매개변수 수에 따라 결정됩니다. 그런 다음 이 기능은 모든 레코드가 소비될 때까지 입력 데이터의 배치마다 INSERT 문을 한 번씩 실행하며, 각 배치의 RETURNING 결과를 하나의 큰 행 집합으로 이어 붙여 하나의 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 사용할 수 있게 합니다.

이 “배치” 형식은 훨씬 적은 데이터베이스 왕복으로 많은 행을 INSERT할 수 있게 하며, 이를 지원하는 대부분의 백엔드에서 극적인 성능 개선을 가능하게 하는 것으로 나타났습니다.

### RETURNING 행을 매개변수 집합과 대응시키기

버전 2.0.10에 추가.

이전 섹션에서 보여 준 “배치” 모드 쿼리는 반환되는 레코드의 순서가 입력 데이터의 순서와 대응하는 것을 보장하지 않습니다. SQLAlchemy ORM [작업 단위](../glossary.md#term-unit-of-work) 과정에서 사용할 때와, 반환된 서버 생성 값을 입력 데이터와 대응시키는 애플리케이션을 위해, [`Insert.returning()`](dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드와 [`UpdateBase.return_defaults()`](dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드에는 “insertmanyvalues” 모드가 이 대응을 보장해야 함을 나타내는 [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 옵션이 포함되어 있습니다. 이는 데이터베이스 백엔드가 실제로 레코드를 INSERT하는 순서와 **관련이 없으며**, 그 순서는 어떤 상황에서도 가정하지 **않습니다**. 반환된 레코드를 받았을 때 원래 입력 데이터가 전달된 순서에 대응하도록 정리해야 한다는 뜻일 뿐입니다.

[`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수가 있을 때, `IDENTITY`, PostgreSQL `SERIAL`, MariaDB `AUTO_INCREMENT`, SQLite의 `ROWID` 방식처럼 서버에서 생성되는 정수 기본 키 값을 사용하는 테이블에서는, “배치” 모드가 대신 더 복잡한 INSERT..RETURNING 형식을 반환된 값을 바탕으로 한 실행 후 행 정렬과 함께 사용하도록 선택할 수 있습니다. 또는 그런 형식을 사용할 수 없으면 “insertmanyvalues” 기능이 매개변수 집합마다 개별 INSERT 문을 실행하는 “비배치” 모드로 매끄럽게 전환될 수 있습니다.

예를 들어 SQL Server에서 자동 증가 `IDENTITY` 열을 기본 키로 사용할 때는 다음 SQL 형식을 사용합니다 [[2]](#id6):

```sql
INSERT INTO a (data, x, y)
OUTPUT inserted.id, inserted.id AS id__1
SELECT p0, p1, p2 FROM (VALUES
    (?, ?, ?, 0), (?, ?, ?, 1), (?, ?, ?, 2),
    ...
    (?, ?, ?, 77)
) AS imp_sen(p0, p1, p2, sen_counter) ORDER BY sen_counter
```

기본 키 열이 SERIAL이나 IDENTITY를 사용할 때 PostgreSQL에서도 비슷한 형식을 사용합니다. 위의 형식은 행이 삽입되는 순서를 보장하지 **않습니다**. 그러나 IDENTITY 값이나 SERIAL 값이 각 매개변수 집합의 순서대로 만들어지는 것은 보장합니다 [[3]](#id7). 그런 다음 “insertmanyvalues” 기능은 위 INSERT 문에서 반환된 행을 증가하는 정수 식별자로 정렬합니다.

SQLite 데이터베이스의 경우 새 ROWID 값의 생성을 매개변수 집합이 전달된 순서와 대응시킬 수 있는 적절한 INSERT 형식이 없습니다. 따라서 서버 생성 기본 키 값을 사용할 때 순서가 있는 RETURNING을 요청하면 SQLite 백엔드는 “비배치” 모드로 전환됩니다. MariaDB의 경우 이 데이터베이스 백엔드는 InnoDB를 사용할 때 AUTO_INCREMENT의 순서를 입력 데이터의 순서와 맞추므로, insertmanyvalues가 사용하는 기본 INSERT 형식으로 충분합니다 [[4]](#id8).

[`Uuid`](type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 열의 새 값을 생성하기 위해 Python `uuid.uuid4()` 함수를 사용할 때처럼 클라이언트 측에서 생성된 기본 키의 경우, “insertmanyvalues” 기능은 RETURNING 레코드에 이 열을 투명하게 포함하고 그 값을 주어진 입력 레코드의 값과 대응시켜, 입력 레코드와 결과 행 사이의 대응을 유지합니다. 따라서 클라이언트 측에서 생성된 기본 키 값을 사용할 때는 모든 백엔드에서 매개변수와 대응하는 배치 RETURNING 순서를 사용할 수 있습니다.

“insertmanyvalues” “배치” 모드가 입력 매개변수와 RETURNING 행 사이의 대응 지점으로 사용할 하나 이상의 열을 결정하는 방법에 관한 주제를 [삽입 센티널](../glossary.md#term-insert-sentinel)이라고 하며, 이는 그런 값을 추적하는 데 사용하는 특정한 하나 이상의 열입니다. “삽입 센티널”은 보통 자동으로 선택되지만, 극히 특수한 경우에는 사용자가 구성할 수도 있습니다. [센티널 열 구성하기](#engine-insertmanyvalues-sentinel-columns) 섹션에서 이를 설명합니다.

서버 생성 값을 입력 값과 결정적으로 맞추어 전달할 수 있는 적절한 INSERT 형식을 제공하지 않는 백엔드나, 다른 종류의 서버 생성 기본 키 값이 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성의 경우, 보장된 RETURNING 순서를 요청하면 “insertmanyvalues” 모드는 **비배치** 모드를 사용합니다.

더 보기

[[2](#id3)]

- Microsoft SQL Server의 근거

  “INSERT queries that use SELECT with ORDER BY to populate rows guarantees how identity values are computed but not the order in which the rows are inserted.”(ORDER BY가 있는 SELECT를 사용하여 행을 채우는 INSERT 쿼리는 식별자 값이 계산되는 방식을 보장하지만 행이 삽입되는 순서는 보장하지 않습니다.) <https://learn.microsoft.com/en-us/sql/t-sql/statements/insert-transact-sql?view=sql-server-ver16#limitations-and-restrictions>

[[3](#id4)]

- PostgreSQL 배치 INSERT 논의

  2018년의 원래 설명 <https://www.postgresql.org/message-id/29386.1528813619@sss.pgh.pa.us>

  2023년의 후속 논의 - <https://www.postgresql.org/message-id/be108555-da2a-4abc-a46b-acbe8b55bd25%40app.fastmail.com>

[[4](#id5)]

- MariaDB AUTO_INCREMENT 동작(MySQL과 같은 InnoDB 엔진 사용)

  <https://dev.mysql.com/doc/refman/8.0/en/innodb-auto-increment-handling.html>

  <https://dba.stackexchange.com/a/72099>

### 비배치 모드 작동

클라이언트 측 기본 키 값이 없으며, 해당 데이터베이스가 여러 매개변수 집합에 대해 결정적이거나 정렬 가능한 방식으로 호출할 수 없는 서버 생성 기본 키 값을 제공하는(또는 기본 키가 없는) [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성의 경우, [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문의 [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 요구 사항을 충족해야 할 때 “insertmanyvalues” 기능은 대신 **비배치 모드**를 사용하도록 선택할 수 있습니다.

이 모드에서는 INSERT의 원래 SQL 형식이 유지되며, “insertmanyvalues” 기능은 대신 매개변수 집합마다 주어진 문을 개별적으로 실행하고 반환된 행을 전체 결과 집합으로 정리합니다. 이전 SQLAlchemy 버전과 달리 Python 오버헤드를 최소화하는 촘촘한 루프에서 이를 수행합니다. SQLite 같은 일부 경우 “비배치” 모드는 “배치” 모드와 정확히 같은 성능을 냅니다.

### 문 실행 모델

“배치” 모드와 “비배치” 모드 모두에서 이 기능은 Core 수준 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 대한 **단일** 호출의 범위 안에서, DBAPI `cursor.execute()` 메서드를 사용하여 필연적으로 **여러 INSERT 문**을 호출합니다. 각 문은 고정된 제한까지의 매개변수 집합을 포함합니다. 이 제한은 아래 [배치 크기 제어하기](#engine-insertmanyvalues-page-size)에서 설명하는 것처럼 구성할 수 있습니다. `cursor.execute()`에 대한 개별 호출은 각각 따로 기록되며, [`ConnectionEvents.before_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 같은 이벤트 리스너에도 각각 따로 전달됩니다(아래 [로깅과 이벤트](#engine-insertmanyvalues-events) 참고).

### 센티널 열 구성하기

일반적인 경우, “insertmanyvalues” 기능은 결정적인 행 순서로 INSERT..RETURNING을 제공하기 위해 주어진 테이블의 기본 키에서 센티널 열을 자동으로 결정하며, 이를 식별할 수 없으면 “한 번에 한 행” 모드로 매끄럽게 전환됩니다. 완전히 **선택적인** 기능으로, 서버 생성 기본 키의 기본값 생성 함수가 “센티널” 사용 사례와 호환되지 않는 테이블에서 “insertmanyvalues”의 대량 처리 성능을 온전히 얻으려면, 특정 요구 사항을 충족한다는 전제에서 기본 키가 아닌 다른 열을 “센티널” 열로 표시할 수 있습니다. 전형적인 예는 Python `uuid.uuid4()` 함수 같은 클라이언트 측 기본값이 있는, 기본 키가 아닌 [`Uuid`](type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 열입니다. “insertmanyvalues” 사용 사례를 위한 클라이언트 측 정수 카운터가 있는 단순한 정수 열을 만드는 구성 요소도 있습니다.

센티널 열은 자격을 갖춘 열에 [`Column.insert_sentinel`](metadata.md#sqlalchemy.schema.Column.params.insert_sentinel "sqlalchemy.schema.Column")을 추가하여 나타낼 수 있습니다. 가장 기본적인 “자격을 갖춘” 열은 다음 UUID 열처럼 클라이언트 측 기본값이 있고 null을 허용하지 않는 고유한 열입니다:

```python
import uuid

from sqlalchemy import Column
from sqlalchemy import FetchedValue
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy import Uuid

my_table = Table(
    "some_table",
    metadata,
    # assume some arbitrary server-side function generates
    # primary key values, so cannot be tracked by a bulk insert
    Column("id", String(50), server_default=FetchedValue(), primary_key=True),
    Column("data", String(50)),
    Column(
        "uniqueid",
        Uuid(),
        default=uuid.uuid4,
        nullable=False,
        unique=True,
        insert_sentinel=True,
    ),
)
```

ORM 선언적 모델을 사용할 때는 [`mapped_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용하여 같은 형식을 사용할 수 있습니다:

```python
import uuid

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class MyClass(Base):
    __tablename__ = "my_table"

    id: Mapped[str] = mapped_column(primary_key=True, server_default=FetchedValue())
    data: Mapped[str] = mapped_column(String(50))
    uniqueid: Mapped[uuid.UUID] = mapped_column(
        default=uuid.uuid4, unique=True, insert_sentinel=True
    )
```

기본값 생성기가 생성하는 값은 **반드시** 고유해야 하지만, `unique=True` 매개변수로 나타내는 위 “센티널” 열의 실제 UNIQUE 제약 조건 자체는 선택 사항이며 원하지 않으면 생략할 수 있습니다.

“insertmanyvalues” 작업 중에만 사용되는 특수한 기본 정수 카운터를 사용하는, null을 허용하는 전용 정수 열인 특수한 형식의 “삽입 센티널”도 있습니다. 추가 동작으로 이 열은 SQL 문과 결과 집합에서 자신을 생략하며 대체로 투명하게 동작합니다. 그러나 실제 데이터베이스 테이블 안에 물리적으로 있어야 합니다. 이 스타일의 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 [`insert_sentinel()`](ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel") 함수를 사용하여 생성할 수 있습니다:

```python
from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy import Uuid
from sqlalchemy import insert_sentinel

Table(
    "some_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", String(50)),
    insert_sentinel("sentinel"),
)
```

ORM 선언적 방식을 사용할 때는 선언적 방식에 맞춘 버전의 [`insert_sentinel()`](ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel")인 [`orm_insert_sentinel()`](../orm/mapping_api.md#sqlalchemy.orm.orm_insert_sentinel "sqlalchemy.orm.orm_insert_sentinel")을 사용할 수 있으며, 이는 Base 클래스나 믹스인에서 사용할 수 있습니다. [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하여 감싸면, 조인 상속 계층 안을 포함하여 테이블에 바인딩된 모든 서브클래스에 열이 적용됩니다:

```python
from sqlalchemy.orm import declared_attr
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import orm_insert_sentinel

class Base(DeclarativeBase):
    @declared_attr
    def _sentinel(cls) -> Mapped[int]:
        return orm_insert_sentinel()

class MyClass(Base):
    __tablename__ = "my_table"

    id: Mapped[str] = mapped_column(primary_key=True, server_default=FetchedValue())
    data: Mapped[str] = mapped_column(String(50))

class MySubClass(MyClass):
    __tablename__ = "sub_table"

    id: Mapped[str] = mapped_column(ForeignKey("my_table.id"), primary_key=True)

class MySingleInhClass(MyClass):
    pass
```

위의 예에서 “my_table”과 “sub_table”에는 모두 “_sentinel”이라는 추가 정수 열이 있으며, “insertmanyvalues” 기능이 이를 사용하여 ORM이 사용하는 대량 삽입의 최적화를 도울 수 있습니다.

### UUIDV7 같은 단조 함수 구성하기

“insertmanyvalues” 기능에서 uuidv7 같은 단조 함수를 사용하는 가장 쉬운 방법은 함수를 클라이언트 측 호출 가능 객체로 설정하는 것입니다. 예를 들어 Python에 내장된 `uuid.uuid7()` 호출을 사용하고 이 호출 가능 객체를 `Connection.default` 매개변수에 제공합니다:

```python
import uuid

from sqlalchemy import UUID, Integer

t = Table(
    "t",
    metadata,
    Column("id", UUID, default=uuid.uuid7, primary_key=True),
    Column("x", Integer),
)
```

위의 예에서 SQLAlchemy는 새 기본 키 식별자를 만들기 위해 Python의 `uuid.uuid7()` 함수를 호출하며, 이는 “insertmanyvalues” 기능에서 배치로 처리할 수 있습니다.

그러나 PostgreSQL 같은 일부 데이터베이스는 `uuidv7()`이라는 uuid7용 서버 측 함수를 제공합니다. SQLAlchemy에서는 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스에서 `func.uuidv7()`로 사용할 수 있으며, 필요에 따라 호출할 수 있게 하는 `Connection.default`나 테이블 DDL의 일부로 설정하는 `Connection.server_default`를 사용하여 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 구성할 수 있습니다. 그러나 (ORM이 INSERT 문을 가장 효과적으로 배치 처리할 수 있게 하는) 정렬된 RETURNING 지원을 포함한 완전한 배치 “insertmanyvalues” 동작을 사용하려면, 함수가 단조 증가하는 값을 만든다는 것을 나타내는 추가 지시인 `monotonic=True` 지시를 포함해야 합니다. 아래에서는 `Connection.server_default`를 사용하는 DDL 서버 기본값으로 이를 보여 줍니다:

```python
from sqlalchemy import func, Integer

t = Table(
    "t",
    metadata,
    Column("id", UUID, server_default=func.uuidv7(monotonic=True), primary_key=True),
    Column("x", Integer),
)
```

위의 형식을 사용하면, [`UpdateBase.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.UpdateBase.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.UpdateBase.returning")를 True로 설정한 PostgreSQL의 배치 INSERT…RETURNING은 다음과 같습니다.

```sql
INSERT INTO t (x) SELECT p0::INTEGER FROM
(VALUES (%(x__0)s, 0), (%(x__1)s, 1), (%(x__2)s, 2),   ...)
AS imp_sen(p0, sen_counter) ORDER BY sen_counter
RETURNING t.id, t.id AS id__1
```

마찬가지로 함수를 `Connection.default`를 사용하여 임시 서버 측 함수로 구성하면 다음과 같습니다:

```python
t = Table(
    "t",
    metadata,
    Column("id", UUID, default=func.uuidv7(monotonic=True), primary_key=True),
    Column("x", Integer),
)
```

그러면 함수가 SQL 문에 명시적으로 렌더링됩니다.

```sql
INSERT INTO t (id, x) SELECT uuidv7(), p1::INTEGER FROM
(VALUES (%(x__0)s, 0), (%(x__1)s, 1), (%(x__2)s, 2), ...)
AS imp_sen(p1, sen_counter) ORDER BY sen_counter
RETURNING t.id, t.id AS id__1
```

버전 2.1에 추가: 모든 [`Function`](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")에 `monotonic=True`를 사용하는 명시적 단조 서버 측 함수 지원을 추가했습니다.

더 보기

[PostgreSQL 18 이상에서 서버 기본값으로 uuidv7을 사용하는 UUID](../dialects/postgresql.md#postgresql-monotonic-functions)

### 배치 크기 제어하기

“insertmanyvalues”의 핵심 특성은 INSERT 문의 크기가 고정된 최대 “values” 절 수와, 한 번에 하나의 INSERT 문에 나타낼 수 있는 방언별 고정 바인드 매개변수 총수로 제한된다는 것입니다. 주어진 매개변수 딕셔너리의 수가 고정된 제한을 넘거나, 하나의 INSERT 문에 렌더링될 바인드 매개변수의 총수가 고정된 제한을 넘으면(두 고정 제한은 별개입니다), 하나의 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 호출 범위 안에서 여러 INSERT 문이 호출됩니다. 각 문은 “배치”라고 하는 매개변수 딕셔너리의 일부를 수용합니다. 각 “배치” 안에 나타나는 매개변수 딕셔너리의 수를 “배치 크기”라고 합니다. 예를 들어 배치 크기 500은 내보내는 각 INSERT 문이 최대 500행을 INSERT한다는 뜻입니다.

배치 크기를 조정할 수 있는 것은 잠재적으로 중요합니다. 값 집합 자체가 비교적 작은 INSERT에서는 큰 배치 크기가 더 성능이 좋을 수 있고, 매우 큰 값 집합을 사용하는 INSERT에서는 작은 배치 크기가 더 적절할 수 있습니다. 후자의 경우 백엔드 동작과 메모리 제약에 따라, 렌더링된 SQL의 크기와 하나의 문에 전달되는 총 데이터 크기를 모두 특정 크기로 제한하는 것이 유리할 수 있습니다. 이러한 이유로 배치 크기는 문별로는 물론 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별로도 구성할 수 있습니다. 반면 매개변수 제한은 사용 중인 데이터베이스의 알려진 특성에 따라 고정되어 있습니다.

배치 크기는 대부분의 백엔드에서 기본적으로 1000이며, 문별로 배치 크기를 더 줄일 수 있는 추가적인 방언별 “최대 매개변수 수” 제한 요인이 있습니다. 최대 매개변수 수는 방언과 서버 버전에 따라 다르며, 가장 큰 크기는 32700입니다(문의 추가 매개변수와 DBAPI의 특이한 동작을 위한 여유를 남기면서, PostgreSQL의 제한 32767과 SQLite의 최신 제한 32766에서 충분히 떨어진 값으로 선택했습니다). 이전 버전의 SQLite(3.32.0 이전)는 이 값을 999로 설정합니다. MariaDB에는 정해진 제한이 없지만 SQL 메시지 크기의 제한 요인으로 32700을 유지합니다.

“배치 크기”의 값은 [`create_engine.insertmanyvalues_page_size`](engines.md#sqlalchemy.create_engine.params.insertmanyvalues_page_size "sqlalchemy.create_engine") 매개변수를 통해 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 전체에서 조정할 수 있습니다. 예를 들어 INSERT 문이 각 문에 매개변수 집합을 최대 100개까지 포함하도록 하려면 다음과 같이 합니다:

```python
e = create_engine("sqlite://", insertmanyvalues_page_size=100)
```

[`Connection.execution_options.insertmanyvalues_page_size`](#sqlalchemy.engine.Connection.execution_options.params.insertmanyvalues_page_size "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하여 문별로 배치 크기를 조정할 수도 있습니다. 예를 들어 실행별로는 다음과 같습니다:

```python
with e.begin() as conn:
    result = conn.execute(
        table.insert().returning(table.c.id),
        parameterlist,
        execution_options={"insertmanyvalues_page_size": 100},
    )
```

또는 문 자체에 구성할 수 있습니다:

```python
stmt = (
    table.insert()
    .returning(table.c.id)
    .execution_options(insertmanyvalues_page_size=100)
)
with e.begin() as conn:
    result = conn.execute(stmt, parameterlist)
```

### 로깅과 이벤트

“insertmanyvalues” 기능은 SQLAlchemy의 [문 로깅](engines.md#dbengine-logging)은 물론 [`ConnectionEvents.before_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 같은 커서 이벤트와도 완전히 통합됩니다. 매개변수 리스트가 별도의 배치로 나뉘면 **각 INSERT 문은 개별적으로 기록되고 이벤트 핸들러에 전달됩니다**. 이는 여러 INSERT 문의 생성이 로깅과 이벤트에서 숨겨졌던, 이전 1.x 계열 SQLAlchemy의 psycopg2 전용 기능이 동작하던 방식과 비교하여 큰 변경입니다. 로깅 표시는 읽기 쉽도록 긴 매개변수 리스트를 자르며, 각 문의 특정 배치도 나타냅니다. 아래 예는 이 로깅의 발췌를 보여 줍니다.

```text
INSERT INTO a (data, x, y) VALUES (?, ?, ?), ... 795 characters truncated ...  (?, ?, ?), (?, ?, ?) RETURNING id
[generated in 0.00177s (insertmanyvalues) 1/10 (unordered)] ('d0', 0, 0, 'd1',  ...
INSERT INTO a (data, x, y) VALUES (?, ?, ?), ... 795 characters truncated ...  (?, ?, ?), (?, ?, ?) RETURNING id
[insertmanyvalues 2/10 (unordered)] ('d100', 100, 1000, 'd101', ...

...

INSERT INTO a (data, x, y) VALUES (?, ?, ?), ... 795 characters truncated ...  (?, ?, ?), (?, ?, ?) RETURNING id
[insertmanyvalues 10/10 (unordered)] ('d900', 900, 9000, 'd901', ...
```

[비배치 모드](#engine-insertmanyvalues-non-batch)가 일어나면 로깅은 insertmanyvalues 메시지와 함께 이를 나타냅니다.

```text
...

INSERT INTO a (data, x, y) VALUES (?, ?, ?) RETURNING id
[insertmanyvalues 67/78 (ordered; batch not supported)] ('d66', 66, 66)
INSERT INTO a (data, x, y) VALUES (?, ?, ?) RETURNING id
[insertmanyvalues 68/78 (ordered; batch not supported)] ('d67', 67, 67)
INSERT INTO a (data, x, y) VALUES (?, ?, ?) RETURNING id
[insertmanyvalues 69/78 (ordered; batch not supported)] ('d68', 68, 68)
INSERT INTO a (data, x, y) VALUES (?, ?, ?) RETURNING id
[insertmanyvalues 70/78 (ordered; batch not supported)] ('d69', 69, 69)

...
```

더 보기

[로깅 구성하기](engines.md#dbengine-logging)

### 업서트 지원

PostgreSQL 방언, SQLite 방언, MariaDB 방언은 백엔드별 “업서트” 구성 요소인 [`insert()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.insert "sqlalchemy.dialects.postgresql.insert"), [`insert()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert"), [`insert()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.insert "sqlalchemy.dialects.mysql.insert")를 제공합니다. 이들은 각각 ``` on_conflict_do_update()` or ``on_duplicate_key() ``` 같은 추가 메서드가 있는 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소입니다. 이러한 구성 요소도 RETURNING과 함께 사용할 때 “insertmanyvalues” 동작을 지원하므로, RETURNING이 있는 업서트를 효율적으로 수행할 수 있습니다.

## 엔진 폐기

[`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 연결 풀을 참조합니다. 즉 일반적인 상황에서 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체가 메모리에 상주하는 동안에는 열린 데이터베이스 연결이 존재합니다. [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 가비지 컬렉션되면 그 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 더 이상 연결 풀을 참조하지 않으며, 아직 체크아웃된 연결이 없다고 가정하면 풀과 그 연결도 가비지 컬렉션되어 실제 데이터베이스 연결도 닫히는 효과가 있습니다. 그러나 그 외의 경우, 일반적인 기본 풀 구현인 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용한다고 가정하면 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 열린 데이터베이스 연결을 유지합니다.

[`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 보통 미리 설정하여 애플리케이션의 수명 내내 유지하는 영구적인 고정물로 의도된 것입니다. 연결별로 만들고 폐기하도록 의도된 것이 **아닙니다**. 대신 연결 풀은 물론, 사용 중인 데이터베이스와 DBAPI에 관한 구성 정보와 어느 정도의 데이터베이스별 리소스 내부 캐싱을 유지하는 레지스트리입니다.

그러나 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 참조하는 모든 연결 리소스를 완전히 닫는 것이 바람직한 경우가 많이 있습니다. 이런 경우에 Python 가비지 컬렉션에 의존하는 것은 일반적으로 좋은 생각이 아닙니다. 대신 [`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드를 사용하여 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 명시적으로 폐기할 수 있습니다. 이 메서드는 엔진의 기반 연결 풀을 폐기하고 비어 있는 새 풀로 교체합니다. 이 시점에 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 버리고 더 이상 사용하지 않으면, 이 엔진이 참조하는 모든 **체크인된** 연결도 완전히 닫힙니다.

[`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출하는 유효한 사용 사례는 다음과 같습니다.

- 프로그램이 연결 풀이 유지하는 나머지 체크인된 연결을 해제하고 싶고, 이후의 어떤 작업에서도 더 이상 그 데이터베이스에 전혀 연결하지 않을 것으로 예상하는 경우입니다.
- 프로그램이 멀티프로세싱이나 `fork()`를 사용하고 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체가 자식 프로세스에 복사되는 경우, 엔진이 그 포크에 국한된 완전히 새로운 데이터베이스 연결을 만들도록 [`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출해야 합니다. 데이터베이스 연결은 일반적으로 프로세스 경계를 넘어 이동하지 **않습니다**. 이 경우 [`Engine.dispose.close`](#sqlalchemy.engine.Engine.dispose.params.close "sqlalchemy.engine.Engine.dispose") 매개변수를 False로 설정하여 사용하세요. 이 사용 사례에 관한 자세한 배경 설명은 [멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](pooling.md#pooling-multiprocessing) 섹션을 참고하세요.
- 수명이 짧은 임시 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 많이 만들고 폐기할 수 있는 테스트 스위트나 멀티테넌시 시나리오입니다.

**체크아웃된** 연결은 애플리케이션의 다른 곳에서 여전히 강하게 참조하므로, 엔진이 폐기되거나 가비지 컬렉션될 때 버려지지 **않습니다**. 그러나 [`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")가 호출된 후에는 이러한 연결이 더 이상 그 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관되지 않습니다. 이들이 닫히면 이제 고아가 된 연결 풀로 반환되며, 이 풀은 이를 참조하는 모든 연결이 더 이상 어디에서도 참조되지 않으면 결국 가비지 컬렉션됩니다. 이 과정은 제어하기 쉽지 않으므로, 모든 체크아웃된 연결이 체크인되거나 달리 풀과의 연관이 해제된 후에만 [`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출할 것을 강력히 권장합니다.

[`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 연결 풀링 사용으로 부정적인 영향을 받는 애플리케이션을 위한 대안은 풀링을 완전히 비활성화하는 것입니다. 이는 보통 새 연결을 사용할 때 약간의 성능 영향만 일으키며, 연결이 체크인되면 완전히 닫히고 메모리에 유지되지 않는다는 뜻입니다. 풀링을 비활성화하는 방법에 관한 지침은 [풀 구현 전환하기](pooling.md#pool-switching)을 참고하세요.

더 보기

[연결 풀링](pooling.md#pooling-toplevel)

[멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](pooling.md#pooling-multiprocessing)

## 드라이버 SQL과 원시 DBAPI 연결 다루기

[`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 사용에 관한 소개에서는 텍스트 SQL 문을 호출하는 방법을 보여 주기 위해 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용했습니다. SQLAlchemy로 작업할 때 텍스트 SQL은 사실 표준이라기보다 예외에 가깝습니다. Core 표현식 언어와 ORM이 모두 SQL의 텍스트 표현을 추상화하기 때문입니다. 그러나 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소 자체도 바인드 매개변수가 전달되는 방식을 정규화하고, 매개변수와 결과 집합 행의 데이터 타입 지정 동작을 지원한다는 점에서 텍스트 SQL을 어느 정도 추상화합니다.

### 드라이버에 직접 SQL 문자열 호출하기

[`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소의 개입 없이 ([DBAPI](../glossary.md#term-DBAPI)라고 하는) 기반 드라이버에 직접 전달되는 텍스트 SQL을 호출하고 싶은 사용 사례에서는, [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql") 메서드를 사용할 수 있습니다:

```python
with engine.connect() as conn:
    conn.exec_driver_sql("SET param='bar'")
```

버전 1.4에 추가: [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql") 메서드를 추가했습니다.

### DBAPI 커서 직접 다루기

저장 프로시저를 호출하거나 여러 결과 집합을 다루는 것처럼, SQLAlchemy가 일부 [DBAPI](../glossary.md#term-DBAPI) 함수에 접근하는 일반화된 방법을 제공하지 않는 경우가 있습니다. 이런 경우에는 원시 DBAPI 연결을 직접 다루는 것이 그만큼 편리합니다.

원시 DBAPI 연결에 접근하는 가장 흔한 방법은 이미 있는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에서 직접 가져오는 것입니다. [`Connection.connection`](#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 어트리뷰트를 사용하여 접근할 수 있습니다:

```python
connection = engine.connect()
dbapi_conn = connection.connection
```

여기서 DBAPI 연결은 실제로 원본 연결 풀의 관점에서 “프록시된” 것이지만, 이는 대부분의 경우 무시할 수 있는 구현 세부 사항입니다. 이 DBAPI 연결은 여전히 소유하는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 범위 안에 있으므로, 트랜잭션 제어와 [`Connection.close()`](#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 메서드 호출 같은 대부분의 기능에는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 사용하는 것이 가장 좋습니다. 이러한 작업을 DBAPI 연결에서 직접 수행하면 소유하는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 이러한 상태 변경을 알지 못합니다.

소유하는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 유지하는 DBAPI 연결의 제한을 극복하기 위해, [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 [`Engine.raw_connection()`](#sqlalchemy.engine.Engine.raw_connection "sqlalchemy.engine.Engine.raw_connection") 메서드를 사용하여 먼저 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 조달하지 않고도 DBAPI 연결을 얻을 수 있습니다:

```python
dbapi_conn = engine.raw_connection()
```

이 DBAPI 연결도 앞에서와 마찬가지로 “프록시된” 형식입니다. 이제 이 프록시의 목적이 분명해집니다. 이 연결의 `.close()` 메서드를 호출하면 DBAPI 연결은 보통 실제로 닫히지 않고, 대신 엔진의 연결 풀로 다시 [해제되기](../glossary.md#term-released) 때문입니다:

```python
dbapi_conn.close()
```

SQLAlchemy는 앞으로 더 많은 DBAPI 사용 사례를 위한 내장 패턴을 추가할 수 있지만, 이런 경우는 드물게 필요한 경향이 있고 사용 중인 DBAPI의 종류에 따라 크게 달라지므로 그 효과는 점점 줄어듭니다. 따라서 어떤 경우든 직접적인 DBAPI 호출 패턴은 필요한 경우를 위해 항상 존재합니다.

더 보기

[엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection) - DBAPI 연결에 접근하는 방법과, asyncio 드라이버를 사용할 때의 “드라이버” 연결에 관한 추가 세부 정보를 포함합니다.

DBAPI 연결 사용을 위한 몇 가지 레시피가 이어집니다.

### 저장 프로시저와 사용자 정의 함수 호출하기

SQLAlchemy는 저장 프로시저와 사용자 정의 함수를 호출하는 여러 방법을 지원합니다. 모든 DBAPI의 방식이 다르므로, 특정 사용법과 관련된 세부 사항은 기반 DBAPI의 문서를 참고해야 한다는 점에 유의하세요. 다음 예는 가상의 것이며 사용 중인 기반 DBAPI에서 동작하지 않을 수 있습니다.

특별한 구문이나 매개변수 문제가 있는 저장 프로시저나 함수의 경우, 사용 중인 DBAPI에서 DBAPI 수준 [callproc](https://legacy.python.org/dev/peps/pep-0249/#callproc)을 사용할 수도 있습니다. 이 패턴의 예는 다음과 같습니다:

```python
connection = engine.raw_connection()
try:
    cursor_obj = connection.cursor()
    cursor_obj.callproc("my_procedure", ["x", "y", "z"])
    results = list(cursor_obj.fetchall())
    cursor_obj.close()
    connection.commit()
finally:
    connection.close()
```

참고

모든 DBAPI가 callproc을 사용하지는 않으며 전체적인 사용 세부 사항은 다릅니다. 위의 예는 특정 DBAPI 함수를 사용하는 모습이 어떨지 보여 주는 것일 뿐입니다.

사용 중인 DBAPI에 `callproc` 요구 사항이 없거나, *또는* 저장 프로시저나 사용자 정의 함수를 일반적인 SQLAlchemy 연결 사용법 같은 다른 패턴으로 호출해야 할 수도 있습니다. 이 사용 패턴의 한 예는, *이 문서를 작성하는 시점에*, psycopg2 DBAPI로 PostgreSQL 데이터베이스의 저장 프로시저를 실행하는 것이며, 일반적인 연결 사용법으로 호출해야 합니다:

```python
connection.execute("CALL my_procedure();")
```

위의 예는 가상의 것입니다. 이런 상황에서 기반 데이터베이스가 “CALL”이나 “SELECT”를 지원한다는 보장은 없으며, 키워드는 함수가 저장 프로시저인지 사용자 정의 함수인지에 따라 다를 수 있습니다. 이런 상황에서는 기반 DBAPI와 데이터베이스 문서를 참고하여 사용할 올바른 구문과 패턴을 결정해야 합니다.

### 여러 결과 집합

[nextset](https://legacy.python.org/dev/peps/pep-0249/#nextset) 메서드를 사용하여 원시 DBAPI 커서에서 여러 결과 집합을 지원받을 수 있습니다:

```python
connection = engine.raw_connection()
try:
    cursor_obj = connection.cursor()
    cursor_obj.execute("select * from table1; select * from table2")
    results_one = cursor_obj.fetchall()
    cursor_obj.nextset()
    results_two = cursor_obj.fetchall()
    cursor_obj.close()
finally:
    connection.close()
```

## 새 방언 등록하기

[`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수 호출은 setuptools 진입점을 사용하여 주어진 방언을 찾습니다. 서드파티 방언의 이러한 진입점은 setup.py 스크립트 안에서 설정할 수 있습니다. 예를 들어 새 방언 “foodialect://”를 만드는 단계는 다음과 같습니다.

1. `foodialect`라는 패키지를 만듭니다.
2. 패키지에는 방언 클래스를 포함하는 모듈이 있어야 하며, 이 클래스는 보통 [`sqlalchemy.engine.default.DefaultDialect`](internals.md#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")의 서브클래스입니다. 이 예에서는 클래스 이름이 `FooDialect`이고 그 모듈은 `foodialect.dialect`를 통해 접근한다고 합시다.
3. 진입점은 다음과 같이 `setup.cfg`에서 설정할 수 있습니다.

   ```ini
   [options.entry_points]
   sqlalchemy.dialects =
       foodialect = foodialect.dialect:FooDialect
   ```

방언이 SQLAlchemy가 지원하는 기존 데이터베이스 위에서 특정 DBAPI를 지원하는 경우, 데이터베이스 한정자를 포함하여 이름을 지정할 수 있습니다. 예를 들어 `FooDialect`가 실제로 MySQL 방언이라면 진입점을 다음과 같이 설정할 수 있습니다.

```ini
[options.entry_points]
sqlalchemy.dialects
    mysql.foodialect = foodialect.dialect:FooDialect
```

그러면 위의 진입점은 `create_engine("mysql+foodialect://")`로 접근합니다.

### 프로세스 안에서 방언 등록하기

SQLAlchemy는 별도로 설치하지 않고 현재 프로세스 안에서 방언을 등록할 수도 있게 합니다. 다음과 같이 `register()` 함수를 사용하세요:

```python
from sqlalchemy.dialects import registry

registry.register("mysql.foodialect", "myapp.dialect", "MyMySQLDialect")
```

위의 코드는 `create_engine("mysql+foodialect://")`에 응답하여 `myapp.dialect` 모듈에서 `MyMySQLDialect` 클래스를 로드합니다.

## Connection / Engine API

| 객체 이름 | 설명 |
| --- | --- |
| [Connection](#sqlalchemy.engine.Connection) | 래핑된 DB-API 연결을 위한 고수준 기능을 제공합니다. |
| [CreateEnginePlugin](#sqlalchemy.engine.CreateEnginePlugin) | URL의 엔트리포인트 이름을 바탕으로 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 생성 과정을 보강하기 위한 훅의 집합입니다. |
| [Engine](#sqlalchemy.engine.Engine) | [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")과 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")를 함께 연결하여 데이터베이스 연결과 동작의 원천을 제공합니다. |
| [ExceptionContext](#sqlalchemy.engine.ExceptionContext) | 진행 중인 오류 상황에 관한 정보를 캡슐화합니다. |
| [NestedTransaction](#sqlalchemy.engine.NestedTransaction) | ‘중첩된’, 즉 SAVEPOINT 트랜잭션을 나타냅니다. |
| [RootTransaction](#sqlalchemy.engine.RootTransaction) | [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 “루트” 트랜잭션을 나타냅니다. |
| [Transaction](#sqlalchemy.engine.Transaction) | 진행 중인 데이터베이스 트랜잭션을 나타냅니다. |
| [TwoPhaseTransaction](#sqlalchemy.engine.TwoPhaseTransaction) | 2단계 트랜잭션을 나타냅니다. |

***class* sqlalchemy.engine.Connection**
  *상속 원본*: `sqlalchemy.engine.interfaces.ConnectionEventsTarget`, `sqlalchemy.inspection.Inspectable`

  래핑된 DB-API 연결을 위한 고수준 기능을 제공합니다.

  [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 [`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드를 호출하여 얻으며, SQL 문 실행과 트랜잭션 제어를 위한 서비스를 제공합니다.

  Connection 객체는 스레드 안전하지 **않습니다**. 적절히 동기화된 접근을 사용하면 Connection을 스레드 간에 공유할 수 있지만, 기반 DBAPI 연결이 스레드 간 공유 접근을 지원하지 않을 수도 있습니다. 자세한 내용은 DBAPI 문서를 확인하세요.

  Connection 객체는 연결 풀에서 체크아웃된 단일 DBAPI 연결을 나타냅니다. 이 상태에서 연결 풀은 만료나 타임아웃 상태를 포함하여 연결에 아무런 영향을 주지 않습니다. 연결 풀이 연결을 올바르게 관리하려면, 연결을 사용하지 않을 때마다 연결을 연결 풀에 반환해야 합니다(즉 `connection.close()`).

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.engine.Connection.__init__)() | 새 Connection을 생성합니다. |
  | [begin](#sqlalchemy.engine.Connection.begin)() | autobegin이 일어나기 전에 트랜잭션을 시작합니다. |
  | [begin_nested](#sqlalchemy.engine.Connection.begin_nested)() | 중첩 트랜잭션(즉 SAVEPOINT)을 시작하고 SAVEPOINT의 범위를 제어하는 트랜잭션 핸들을 반환합니다. |
  | [begin_twophase](#sqlalchemy.engine.Connection.begin_twophase)() | 2단계 또는 XA 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다. |
  | [close](#sqlalchemy.engine.Connection.close)() | 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 닫습니다. |
  | [closed](#sqlalchemy.engine.Connection.closed) | 이 연결이 닫혀 있으면 True를 반환합니다. |
  | [commit](#sqlalchemy.engine.Connection.commit)() | 현재 진행 중인 트랜잭션을 커밋합니다. |
  | [connection](#sqlalchemy.engine.Connection.connection) | 이 Connection이 관리하는 기반 DB-API 연결입니다. |
  | [default_isolation_level](#sqlalchemy.engine.Connection.default_isolation_level) | 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")와 관련된, 최초 연결 시점의 격리 수준입니다. |
  | [detach](#sqlalchemy.engine.Connection.detach)() | 기반 DB-API 연결을 연결 풀에서 분리합니다. |
  | [exec_driver_sql](#sqlalchemy.engine.Connection.exec_driver_sql)() | SQL 컴파일 단계 없이 문자열 SQL 문을 DBAPI 커서에서 직접 실행합니다. |
  | [execute](#sqlalchemy.engine.Connection.execute)() | SQL 문 구성 요소를 실행하고 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다. |
  | [execution_options](#sqlalchemy.engine.Connection.execution_options)() | 실행 중에 효력을 갖는 연결의 비 SQL 옵션을 설정합니다. |
  | [get_execution_options](#sqlalchemy.engine.Connection.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [get_isolation_level](#sqlalchemy.engine.Connection.get_isolation_level)() | 이 연결의 범위 안에서 데이터베이스에 존재하는 현재의 **실제** 격리 수준을 반환합니다. |
  | [get_nested_transaction](#sqlalchemy.engine.Connection.get_nested_transaction)() | 현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다. |
  | [get_transaction](#sqlalchemy.engine.Connection.get_transaction)() | 현재 진행 중인 루트 트랜잭션이 있으면 반환합니다. |
  | [in_nested_transaction](#sqlalchemy.engine.Connection.in_nested_transaction)() | 트랜잭션이 진행 중이면 True를 반환합니다. |
  | [in_transaction](#sqlalchemy.engine.Connection.in_transaction)() | 트랜잭션이 진행 중이면 True를 반환합니다. |
  | [info](#sqlalchemy.engine.Connection.info) | 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리로, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다. |
  | [invalidate](#sqlalchemy.engine.Connection.invalidate)() | 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관된 기반 DBAPI 연결을 무효화합니다. |
  | [invalidated](#sqlalchemy.engine.Connection.invalidated) | 이 연결이 무효화되었으면 True를 반환합니다. |
  | [rollback](#sqlalchemy.engine.Connection.rollback)() | 현재 진행 중인 트랜잭션을 롤백합니다. |
  | [scalar](#sqlalchemy.engine.Connection.scalar)() | SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다. |
  | [scalars](#sqlalchemy.engine.Connection.scalars)() | 실행한 다음, 각 행의 첫 번째 열에서 스칼라 값을 산출하는 스칼라 결과 집합을 반환합니다. |
  | [schema_for_object](#sqlalchemy.engine.Connection.schema_for_object)() | 현재의 스키마 변환 맵을 고려하여 주어진 스키마 항목의 스키마 이름을 반환합니다. |

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)__init__(*engine: [Engine](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*, *connection: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") | None = None*, *_has_events: bool | None = None*, *_allow_revalidate: bool = True*, *_allow_autobegin: bool = True*)**
    새 Connection을 생성합니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)begin() → [RootTransaction](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.base.RootTransaction")**
    autobegin이 일어나기 전에 트랜잭션을 시작합니다.

    예를 들면 다음과 같습니다:

    ```python
    with engine.connect() as conn:
        with conn.begin() as trans:
            conn.execute(table.insert(), {"username": "sandy"})
    ```

    반환되는 객체는 [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")의 인스턴스입니다. 이 객체는 트랜잭션의 “범위”를 나타내며, 이 범위는 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드나 [`Transaction.commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드가 호출되면 완료됩니다. 이 객체는 위에서 보인 것처럼 컨텍스트 관리자로도 동작합니다.

    [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드는 연결이 문을 실행하는 데 처음 사용될 때 보통 어차피 시작될 트랜잭션을 시작합니다. 이 메서드를 사용하는 이유로는 [`ConnectionEvents.begin()`](events.md#sqlalchemy.events.ConnectionEvents.begin "sqlalchemy.events.ConnectionEvents.begin") 이벤트를 특정 시점에 호출하기 위해서, 또는 연결 체크아웃 범위 안의 코드를 다음과 같이 컨텍스트로 관리되는 블록 단위로 구성하기 위해서를 들 수 있습니다:

    ```python
    with engine.connect() as conn:
        with conn.begin():
            conn.execute(...)
            conn.execute(...)

        with conn.begin():
            conn.execute(...)
            conn.execute(...)
    ```

    위 코드의 동작은 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")을 사용하지 않는 다음 코드와 근본적으로 다르지 않습니다. 아래 스타일은 “진행하면서 커밋(commit as you go)” 스타일이라고 합니다:

    ```python
    with engine.connect() as conn:
        conn.execute(...)
        conn.execute(...)
        conn.commit()

        conn.execute(...)
        conn.execute(...)
        conn.commit()
    ```

    데이터베이스 관점에서 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드는 어떤 SQL도 내보내지 않으며 기반 DBAPI 연결의 상태도 전혀 바꾸지 않습니다. Python DBAPI에는 명시적인 트랜잭션 시작이라는 개념이 없습니다.

    더 보기

    [트랜잭션과 DBAPI로 작업하기](../tutorial/dbapi_transactions.md#tutorial-working-with-transactions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") - SAVEPOINT 사용

    [`Connection.begin_twophase()`](#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase") - 2단계 /XID 트랜잭션 사용

    [`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") - [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 사용할 수 있는 컨텍스트 관리자

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)begin_nested() → [NestedTransaction](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.base.NestedTransaction")**
    중첩 트랜잭션(즉 SAVEPOINT)을 시작하고 SAVEPOINT의 범위를 제어하는 트랜잭션 핸들을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    with engine.begin() as connection:
        with connection.begin_nested():
            connection.execute(table.insert(), {"username": "sandy"})
    ```

    반환되는 객체는 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 인스턴스이며, 트랜잭션 메서드 [`NestedTransaction.commit()`](#sqlalchemy.engine.NestedTransaction.commit "sqlalchemy.engine.NestedTransaction.commit")과 [`NestedTransaction.rollback()`](#sqlalchemy.engine.NestedTransaction.rollback "sqlalchemy.engine.NestedTransaction.rollback")을 포함합니다. 중첩 트랜잭션의 경우 이 메서드들은 “RELEASE SAVEPOINT <name>” 작업과 “ROLLBACK TO SAVEPOINT <name>” 작업에 해당합니다. savepoint의 이름은 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction") 객체에 국한되며 자동으로 생성됩니다. 다른 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")과 마찬가지로 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")도 위에서 보인 것처럼 컨텍스트 관리자로 사용할 수 있으며, 블록 안의 작업이 성공했는지 예외를 발생시켰는지에 따라 “release” 또는 “rollback”을 수행합니다.

    중첩 트랜잭션을 사용하려면 기반 데이터베이스가 SAVEPOINT를 지원해야 하며, 그렇지 않으면 동작이 정의되지 않습니다. SAVEPOINT는 바깥쪽 트랜잭션을 계속하면서, 실패할 수 있는 작업을 트랜잭션 안에서 실행하는 데 흔히 사용합니다. 예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import exc

    with engine.begin() as connection:
        trans = connection.begin_nested()
        try:
            connection.execute(table.insert(), {"username": "sandy"})
            trans.commit()
        except exc.IntegrityError:  # catch for duplicate username
            trans.rollback()  # rollback to savepoint

        # outer transaction continues
        connection.execute(...)
    ```

    [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")이나 [`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin")을 먼저 호출하지 않고 [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")를 호출하면, [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 바깥쪽 트랜잭션을 먼저 “autobegin”합니다. 이 바깥쪽 트랜잭션은 “진행하면서 커밋” 스타일을 사용하여 커밋할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    with engine.connect() as connection:  # begin() wasn't called

        with connection.begin_nested():  # will auto-"begin()" first
            connection.execute(...)
        # savepoint is released

        connection.execute(...)

        # explicitly commit outer transaction
        connection.commit()

        # can continue working with connection here
    ```

    버전 2.0에서 변경: [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")는 이제 2.0 / 1.4의 “future” 스타일 연결에서 새로 도입된 연결의 “autobegin” 동작에 참여합니다.

    더 보기

    [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")

    [SAVEPOINT 사용하기](../orm/session_transaction.md#session-begin-nested) - SAVEPOINT에 대한 ORM 지원

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)begin_twophase(*xid: Any | None = None*) → [TwoPhaseTransaction](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.base.TwoPhaseTransaction")**
    2단계 또는 XA 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다.

    반환되는 객체는 [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 인스턴스이며, [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 제공하는 메서드에 더해 [`TwoPhaseTransaction.prepare()`](#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare") 메서드도 제공합니다.

    **매개변수:**
      **xid** – 2단계 트랜잭션 id입니다. 제공하지 않으면 임의의 id가 생성됩니다. 허용되는 타입과 값은 사용 중인 드라이버에 따라 다릅니다.

    더 보기

    [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")

    [`Connection.begin_twophase()`](#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase")

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)close() → None**
    이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 닫습니다.

    이렇게 하면 기반 데이터베이스 리소스, 즉 내부적으로 참조하는 DBAPI 연결이 해제됩니다. DBAPI 연결은 보통 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 만든 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 참조하는, 연결을 보관하는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")로 되돌아갑니다. DBAPI 연결에 존재하는 모든 트랜잭션 상태도 DBAPI 연결의 `rollback()` 메서드를 통해 무조건 해제되며, 이는 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 관련하여 아직 끝나지 않은 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction") 객체가 있는지와 관계없습니다.

    진행 중인 트랜잭션이 있으면 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback")도 호출하는 효과가 있습니다.

    [`Connection.close()`](#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close")가 호출된 뒤에는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 영구적으로 닫힌 상태가 되며, 더 이상의 작업을 허용하지 않습니다.

  ***attribute* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)closed**
    이 연결이 닫혀 있으면 True를 반환합니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)commit() → None**
    현재 진행 중인 트랜잭션을 커밋합니다.

    이 메서드는 트랜잭션이 시작되어 있으면 현재 트랜잭션을 커밋합니다. 시작된 트랜잭션이 없으면, 연결이 무효화되지 않은 상태라고 가정할 때 이 메서드는 아무런 효과가 없습니다.

    트랜잭션은 문이 처음 실행될 때마다, 또는 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출될 때 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 자동으로 시작됩니다.

    참고

    [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 연결된 기본 데이터베이스 트랜잭션에만 작용합니다. [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드에서 호출된 SAVEPOINT에는 작용하지 않습니다. SAVEPOINT를 제어하려면 [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드 자체가 반환한 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")에서 [`NestedTransaction.commit()`](#sqlalchemy.engine.NestedTransaction.commit "sqlalchemy.engine.NestedTransaction.commit")을 호출하세요.

  ***attribute* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)connection**
    이 Connection이 관리하는 기반 DB-API 연결입니다.

    이것은 SQLAlchemy 연결 풀이 프록시한 연결이며, 실제 드라이버 연결을 참조하는 어트리뷰트 `_ConnectionFairy.dbapi_connection`을 가집니다.

    더 보기

    [드라이버 SQL과 원시 DBAPI 연결 다루기](#dbapi-connections)

  ***attribute* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)default_isolation_level**
    사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")와 관련된, 최초 연결 시점의 격리 수준입니다.

    이 값은 [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 [`Engine.execution_options.isolation_level`](#sqlalchemy.engine.Engine.execution_options.params.isolation_level "sqlalchemy.engine.Engine.execution_options") 실행 옵션과는 독립적이며, 첫 번째 연결이 생성될 때 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 다른 명령을 내보내기 전에 데이터베이스에 현재 격리 수준을 묻는 SQL 쿼리를 수행하여 결정합니다.

    이 접근자를 호출해도 새로운 SQL 쿼리는 호출되지 않습니다.

    더 보기

    [`Connection.get_isolation_level()`](#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재의 실제 격리 수준 확인

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

    [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)detach() → None**
    기반 DB-API 연결을 연결 풀에서 분리합니다.

    예를 들면 다음과 같습니다:

    ```python
    with engine.connect() as conn:
        conn.detach()
        conn.execute(text("SET search_path TO schema1, schema2"))

        # work with connection

    # connection is fully closed (since we used "with:", can
    # also call .close())
    ```

    이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스는 계속 사용할 수 있습니다. 닫히면(또는 위와 같이 컨텍스트 관리자의 컨텍스트를 벗어나면) DB-API 연결은 원래 풀로 반환되지 않고 문자 그대로 닫힙니다.

    이 메서드는 연결의 수정된 상태(트랜잭션 격리 수준 등)로부터 애플리케이션의 나머지 부분을 격리하는 데 사용할 수 있습니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)exec_driver_sql(*statement: str*, *parameters: _DBAPIAnyExecuteParams | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*) → [CursorResult](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")[Unpack[TupleAny]]**
    SQL 컴파일 단계 없이 문자열 SQL 문을 DBAPI 커서에서 직접 실행합니다.

    사용 중인 DBAPI의 `cursor.execute()` 메서드에 임의의 문자열을 직접 전달하는 데 사용할 수 있습니다.

    **매개변수:**
      - **statement** – 실행할 문 str입니다. 바인딩 매개변수는 “qmark”, “pyformat”, “format” 등 기반 DBAPI의 paramstyle을 사용해야 합니다.
      - **parameters** – 실행에 사용할 바인딩 매개변수 값을 나타냅니다. 형식은 이름 있는 매개변수의 딕셔너리, 위치 매개변수의 튜플, 또는 다중 실행을 지원하기 위한 딕셔너리나 튜플의 리스트 중 하나입니다.

    **반환:**
      a [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult").

      예: 여러 딕셔너리:

      ```python
      conn.exec_driver_sql(
          "INSERT INTO table (id, value) VALUES (%(id)s, %(value)s)",
          [{"id": 1, "value": "v1"}, {"id": 2, "value": "v2"}],
      )
      ```

      단일 딕셔너리:

      ```python
      conn.exec_driver_sql(
          "INSERT INTO table (id, value) VALUES (%(id)s, %(value)s)",
          dict(id=1, value="v1"),
      )
      ```

      단일 튜플:

      ```python
      conn.exec_driver_sql(
          "INSERT INTO table (id, value) VALUES (?, ?)", (1, "v1")
      )
      ```

      참고

      [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql") 메서드는 [`ConnectionEvents.before_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 이벤트와 [`ConnectionEvents.after_execute()`](events.md#sqlalchemy.events.ConnectionEvents.after_execute "sqlalchemy.events.ConnectionEvents.after_execute") 이벤트에 참여하지 않습니다. [`Connection.exec_driver_sql()`](#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql") 호출을 가로채려면 [`ConnectionEvents.before_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 [`ConnectionEvents.after_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute")를 사용하세요.

      더 보기

      [**PEP 249**](https://peps.python.org/pep-0249/)

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)execute(*statement: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → [CursorResult](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")[Unpack[TupleAny]]**
    SQL 문 구성 요소를 실행하고 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다.

    **매개변수:**
      - **statement** –

        실행할 문입니다. 이는 항상 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 계층과 [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 계층 모두에 속하는 객체이며, 다음을 포함합니다.

        - [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")
        - [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"),
          [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")
        - [`TextClause`](sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause")와 [`TextualSelect`](selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")
        - [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")과 [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")를 상속하는 객체
      - **parameters** – 문에 바인딩될 매개변수입니다. 매개변수 이름을 값에 대응시키는 딕셔너리이거나, 딕셔너리의 가변 시퀀스(예: 리스트)일 수 있습니다. 딕셔너리의 리스트를 전달하면 기반 문 실행은 DBAPI `cursor.executemany()` 메서드를 사용합니다. 단일 딕셔너리를 전달하면 DBAPI `cursor.execute()` 메서드를 사용합니다.
      - **execution_options** – 문 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있습니다.

    **반환:**
      [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)execution_options(*opt: Any*) → [Connection](#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")**
    실행 중에 효력을 갖는 연결의 비 SQL 옵션을 설정합니다.

    이 메서드는 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 **제자리에서** 수정합니다. 반환 값은 메서드를 호출한 바로 그 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다. 이는 [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")와 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 같은 다른 객체의 `execution_options` 메서드 동작과 대조적입니다. 그 근거는 이런 실행 옵션 다수가 어차피 기반 DBAPI 연결의 상태를 수정해야 하므로, 그러한 옵션의 효과를 “하위” 연결에 국한시킬 실현 가능한 수단이 없다는 것입니다.

    버전 2.0에서 변경: [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 이 메서드를 가진 다른 객체와 달리, 사본을 만들지 않고 연결을 제자리에서 수정합니다.

    다른 곳에서 설명한 것처럼 [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드는 사용자 정의 이름을 포함한 임의의 매개변수를 받습니다. 주어진 모든 매개변수는 [`Connection.get_execution_options()`](#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options") 메서드를 사용하는 것을 포함하여 여러 방법으로 소비할 수 있습니다. [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")와 [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")의 예제를 참고하세요.

    현재 SQLAlchemy 자체가 인식하는 키워드에는 [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")에 나열된 모든 것과, [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에만 해당하는 다른 것들이 포함됩니다.

    **매개변수:**
      - **compiled_cache** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine").

        [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 절 표현식을 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체로 컴파일할 때 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 캐시할 딕셔너리입니다. 이 딕셔너리는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 자체에 구성되어 있을 수 있는 문 캐시를 대신합니다. None으로 설정하면 엔진에 캐시 크기가 구성되어 있더라도 캐싱이 비활성화됩니다.

        ORM은 플러시 작업을 포함한 일부 작업에 자체 “컴파일” 캐시를 사용한다는 점에 유의하세요. ORM이 내부적으로 사용하는 캐싱은 여기서 지정한 캐시 딕셔너리보다 우선합니다.
      - **logging_token** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable").

        지정한 문자열 토큰을 대괄호로 둘러싸서 연결이 기록하는 로그 메시지에 추가합니다. 즉 [`create_engine.echo`](engines.md#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine") 플래그나 `logging.getLogger("sqlalchemy.engine")` 로거를 통해 활성화된 로깅에 추가합니다. 이를 통해 연결별 또는 하위 엔진별 토큰을 사용할 수 있으며, 동시 연결 상황을 디버깅하는 데 유용합니다.

        버전 1.4.0b2에 추가.

        더 보기

        [연결별 / 하위 엔진별 토큰 설정하기](engines.md#dbengine-logging-tokens) - 사용 예

        [`create_engine.logging_name`](engines.md#sqlalchemy.create_engine.params.logging_name "sqlalchemy.create_engine") - Python 로거 객체 자체가 사용하는 이름에 이름을 추가합니다.
      - **isolation_level** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine").

        이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 수명 동안 적용할 트랜잭션 격리 수준을 설정합니다. 유효한 값에는 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하는 [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수가 받는 문자열 값이 포함됩니다. 이 수준들은 어느 정도 데이터베이스에 따라 다릅니다. 유효한 수준은 개별 방언 문서를 참고하세요.

        격리 수준 옵션은 DBAPI 연결에 문을 내보내어 격리 수준을 적용하며, **필연적으로 원래의 Connection 객체 전체에 영향을 줍니다**. 격리 수준은 명시적으로 변경될 때까지, 또는 DBAPI 연결 자체가 연결 풀로 [해제될](../glossary.md#term-released) 때까지, 즉 [`Connection.close()`](#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 메서드가 호출될 때까지 주어진 설정으로 유지됩니다. 그 시점에 이벤트 핸들러가 격리 수준 변경을 되돌리기 위해 DBAPI 연결에 추가 문을 내보냅니다.

        참고

        `isolation_level` 실행 옵션은 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출되기 전이면서 “autobegin”을 일으킬 SQL 문이 내보내지기 전에만, 또는 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")이나 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback")을 호출한 직후에만 설정할 수 있습니다. 데이터베이스는 진행 중인 트랜잭션의 격리 수준을 변경할 수 없습니다.

        참고

        `isolation_level` 실행 옵션은 [`Connection.invalidate()`](#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드 등을 통해 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 무효화되거나 연결 끊김 오류가 발생하면 암묵적으로 재설정됩니다. 무효화 이후 만들어지는 새 연결에는 선택한 격리 수준이 자동으로 다시 적용되지 **않습니다**.

        더 보기

        [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](#dbapi-autocommit)

        [`Connection.get_isolation_level()`](#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재의 실제 수준 확인
      - **no_parameters** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable").

        `True`이면, 최종 매개변수 리스트나 딕셔너리가 완전히 비어 있을 때 매개변수 컬렉션을 전혀 전달하지 않고 `cursor.execute(statement)` 형태로 커서에서 문을 호출합니다. psycopg2와 mysql-python 같은 일부 DBAPI는 매개변수가 있을 때만 퍼센트 기호를 의미 있는 것으로 간주합니다. 이 옵션을 사용하면 퍼센트 기호(그리고 다른 문자일 수도 있음)를 포함하는 SQL을, 그것이 DBAPI에서 실행되는지 아니면 나중에 명령줄 도구가 호출하는 스크립트로 보내지는지와 관계없이 중립적으로 생성할 수 있습니다.
      - **stream_results** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable").

        가능하면 결과를 미리 버퍼링하지 않고 “스트리밍”해야 함을 방언에 알립니다. PostgreSQL, MySQL, MariaDB 같은 백엔드에서 이는 클라이언트 측 커서가 아니라 “서버 측 커서”를 사용함을 나타냅니다. Oracle Database 같은 다른 백엔드는 이미 기본적으로 서버 측 커서를 사용할 수도 있습니다.

        [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")는 보통 일괄로 가져올 행의 수를 고정된 값으로 설정하는 것과 함께 사용합니다. 그러면 모든 결과 행을 한꺼번에 메모리에 불러오지 않으면서도 데이터베이스 행을 효율적으로 반복할 수 있습니다. 이는 실행이 새 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환한 뒤 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 사용하여 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 구성할 수 있습니다. [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")를 사용하지 않으면 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 작동 모드는 대신 크기가 동적으로 정해지는 버퍼를 사용합니다. 이 버퍼는 한 번에 행의 집합을 버퍼링하며, [`Connection.execution_options.max_row_buffer`](#sqlalchemy.engine.Connection.execution_options.params.max_row_buffer "sqlalchemy.engine.Connection.execution_options") 매개변수로 구성할 수 있는 한도까지 고정된 증가 크기에 따라 배치마다 커집니다.

        ORM을 사용하여 결과에서 ORM 매핑 객체를 가져올 때는 ORM이 모든 행을 한꺼번에 새 ORM 객체로 가져오지 않도록 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")와 함께 항상 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")를 사용해야 합니다.

        일반적인 사용에서는 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")와 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")를 한꺼번에 설정하는 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 우선해야 합니다. 이 옵션은 Core 수준에서는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이, 그리고 ORM에서는 `Session`이 지원합니다. 후자는 [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per)에서 설명합니다.

        더 보기

        [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")에 대한 배경 설명

        [`Connection.execution_options.max_row_buffer`](#sqlalchemy.engine.Connection.execution_options.params.max_row_buffer "sqlalchemy.engine.Connection.execution_options")

        [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")

        [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - ORM 버전의 `yield_per`를 설명하며, [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음
      - **max_row_buffer** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"). 서버 측 커서를 지원하는 백엔드에서 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용할 때 적용할 최대 버퍼 크기를 설정합니다. 지정하지 않으면 기본값은 1000입니다.

        더 보기

        [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")

        [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results)
      - **yield_per** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"). 적용할 정수 값으로, [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 설정하고 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")를 한꺼번에 자동으로 호출합니다. ORM에서 이 매개변수를 사용할 때와 동등한 기능을 제공합니다.

        버전 1.4.40에 추가.

        더 보기

        [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - Core에서 서버 측 커서를 사용하는 것에 대한 배경 설명과 예제.

        [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - ORM 버전의 `yield_per`를 설명하며, [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음
      - **insertmanyvalues_page_size** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"). 문이 “insertmanyvalues” 모드를 사용할 때 하나의 INSERT 문으로 형식화할 행의 수입니다. 이 모드는 대량 삽입의 페이지 단위 형식으로, 많은 백엔드에서 보통 RETURNING과 함께 [executemany](../glossary.md#term-executemany) 실행을 사용할 때 쓰입니다. 기본값은 1000입니다. [`create_engine.insertmanyvalues_page_size`](engines.md#sqlalchemy.create_engine.params.insertmanyvalues_page_size "sqlalchemy.create_engine") 매개변수를 사용하여 엔진별로 수정할 수도 있습니다.

        버전 2.0에 추가.

        더 보기

        [INSERT 문의 “Insert Many Values” 동작](#engine-insertmanyvalues)
      - **schema_translate_map** –

        사용 가능한 곳: [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable").

        스키마 이름을 스키마 이름에 대응시키는 딕셔너리로, SQL 또는 DDL 표현식 요소가 문자열로 컴파일될 때 만나는 각 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 요소에 적용됩니다. 결과 스키마 이름은 원래 이름이 맵에 있는지에 따라 변환됩니다.

        더 보기

        [스키마 이름 변환](#schema-translating)
      - **preserve_rowcount** –

        불리언입니다. True이면 `cursor.rowcount` 어트리뷰트가 결과 안에 무조건 메모이제이션되어 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount") 어트리뷰트를 통해 제공됩니다. 보통 이 어트리뷰트는 UPDATE 문과 DELETE 문에 대해서만 보존됩니다. 이 옵션을 사용하면 DBAPI가 지원하는 범위에서 INSERT와 SELECT 같은 다른 종류의 문에 대해서도 DBAPI의 rowcount 값에 접근할 수 있습니다. 이 어트리뷰트의 동작에 관한 참고 사항은 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 참고하세요.

        버전 2.0.28에 추가.

    더 보기

    [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")

    [`Executable.execution_options()`](selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

    [`Connection.get_execution_options()`](#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options")

    [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options) - 모든 ORM 전용 실행 옵션에 관한 문서

    **매개변수:**
      **driver_column_names** –

      True이면, 반환되는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")는 결과 집합의 키를 설정할 때 `cursor.description`에 적힌 그대로의 열 이름을 사용합니다. 여기에는 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 열 이름과 [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping")을 사용할 때의 딕셔너리 키가 포함됩니다. 소문자 이름이 모두 대문자로 변환되는 것을 바로잡기 위해 “이름 정규화”를 사용하는 Oracle Database 같은 백엔드에서는 이 동작이 꺼지고 cursor.description의 가공되지 않은 UPPERCASE 이름이 나타납니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)get_execution_options() → _ExecuteOptions**
    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)get_isolation_level() → Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']**
    이 연결의 범위 안에서 데이터베이스에 존재하는 현재의 **실제** 격리 수준을 반환합니다.

    이 어트리뷰트는 현재 격리 수준을 얻기 위해 데이터베이스에 실제 SQL 작업을 수행하므로, 반환되는 값은 이 상태가 어떻게 설정되었는지와 관계없이 기반 DBAPI 연결의 실제 수준입니다. 이는 네 가지 실제 격리 모드 `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE` 중 하나입니다. `AUTOCOMMIT` 격리 수준 설정은 포함하지 **않습니다**. 서드파티 방언에는 추가적인 격리 수준 설정이 있을 수도 있습니다.

    참고

    이 메서드는 **실제** 격리 수준과 독립적인 별도의 [dbapi](../glossary.md#term-DBAPI) 설정인 `AUTOCOMMIT` 격리 수준을 **보고하지 않습니다**. `AUTOCOMMIT`을 사용 중일 때에도 데이터베이스 연결에는 여전히 “전통적인” 격리 모드가 적용되며, 이는 보통 네 값 `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE` 중 하나입니다.

    최초 연결 시점에 데이터베이스에 존재하는 격리 수준을 반환하는 [`Connection.default_isolation_level`](#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") 접근자와 비교해 보세요.

    더 보기

    [`Connection.default_isolation_level`](#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

    [`Connection.execution_options.isolation_level`](#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)get_nested_transaction() → [NestedTransaction](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.base.NestedTransaction") | None**
    현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)get_transaction() → [RootTransaction](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.base.RootTransaction") | None**
    현재 진행 중인 루트 트랜잭션이 있으면 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)in_nested_transaction() → bool**
    트랜잭션이 진행 중이면 True를 반환합니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)in_transaction() → bool**
    트랜잭션이 진행 중이면 True를 반환합니다.

  ***attribute* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)info**
    이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리로, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다.

    여기에 있는 데이터는 DBAPI 연결이 연결 풀로 반환된 뒤 이후의 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에서 다시 사용되는 경우를 포함하여 DBAPI 연결을 따라다닙니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)invalidate(*exception: BaseException | None = None*) → None**
    이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관된 기반 DBAPI 연결을 무효화합니다.

    기반 DBAPI 연결을 즉시 닫으려고 시도합니다. 다만 이 작업이 실패하면 오류를 기록하되 발생시키지는 않습니다. 그런 다음 close()의 성공 여부와 관계없이 연결을 폐기합니다.

    다음번 사용 시(여기서 “사용”은 보통 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드 등을 사용하는 것을 뜻합니다), 이 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 서비스를 연결의 원천으로 사용하여 새 DBAPI 연결을 얻으려고 시도합니다(예: “재연결”).

    [`Connection.invalidate()`](#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드가 호출될 때 트랜잭션이 진행 중이었다면(예: [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출된 경우), DBAPI 연결이 닫히므로 DBAPI 수준에서 이 트랜잭션과 연관된 모든 상태가 사라집니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드를 호출하여 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction") 객체가 끝날 때까지 재연결이 진행되는 것을 허용하지 않습니다. 그 시점까지는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 계속 사용하려는 모든 시도에서 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이는 무효화로 인해 트랜잭션이 사라졌는데도 애플리케이션이 진행 중이던 트랜잭션 작업을 실수로 계속하는 것을 막기 위함입니다.

    [`Connection.invalidate()`](#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드는 자동 무효화와 마찬가지로 연결 풀 수준에서 [`PoolEvents.invalidate()`](events.md#sqlalchemy.events.PoolEvents.invalidate "sqlalchemy.events.PoolEvents.invalidate") 이벤트를 호출합니다.

    **매개변수:**
      **exception** – 무효화의 이유가 되는 선택적 `Exception` 인스턴스입니다. 이벤트 핸들러와 로깅 함수에 전달됩니다.

    더 보기

    [무효화에 관한 추가 설명](pooling.md#pool-connection-invalidation)

  ***attribute* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)invalidated**
    이 연결이 무효화되었으면 True를 반환합니다.

    다만 이것이 풀 수준에서 연결이 무효화되었는지를 나타내지는 않습니다

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)rollback() → None**
    현재 진행 중인 트랜잭션을 롤백합니다.

    이 메서드는 트랜잭션이 시작되어 있으면 현재 트랜잭션을 롤백합니다. 시작된 트랜잭션이 없으면 이 메서드는 아무런 효과가 없습니다. 트랜잭션이 시작되었고 연결이 무효화된 상태이면, 이 메서드를 사용하여 트랜잭션을 정리합니다.

    트랜잭션은 문이 처음 실행될 때마다, 또는 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출될 때 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 자동으로 시작됩니다.

    참고

    [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 연결된 기본 데이터베이스 트랜잭션에만 작용합니다. [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드에서 호출된 SAVEPOINT에는 작용하지 않습니다. SAVEPOINT를 제어하려면 [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드 자체가 반환한 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")에서 [`NestedTransaction.rollback()`](#sqlalchemy.engine.NestedTransaction.rollback "sqlalchemy.engine.NestedTransaction.rollback")을 호출하세요.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)scalar(*statement: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreSingleExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → Any**
    SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다.

    이 메서드는 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 호출한 뒤 [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") 메서드를 호출하는 것의 줄임 표현입니다. 매개변수는 동등합니다.

    **반환:**
      반환된 첫 번째 행의 첫 번째 열을 나타내는 스칼라 Python 값입니다.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)scalars(*statement: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → [ScalarResult](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    실행한 다음, 각 행의 첫 번째 열에서 스칼라 값을 산출하는 스칼라 결과 집합을 반환합니다.

    이 메서드는 [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 호출하여 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 받은 다음 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드를 호출하여 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 인스턴스를 만드는 것과 동등합니다.

    **반환:**
      a [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")

    버전 1.4.24에 추가.

  ***method* [`sqlalchemy.engine.Connection.`](#sqlalchemy.engine.Connection)schema_for_object(*obj: HasSchemaAttr*) → str | None**
    현재의 스키마 변환 맵을 고려하여 주어진 스키마 항목의 스키마 이름을 반환합니다.

***class* sqlalchemy.engine.CreateEnginePlugin**
  URL의 엔트리포인트 이름을 바탕으로 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 생성 과정을 보강하기 위한 훅의 집합입니다.

  [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 목적은 대상 애플리케이션을 수정하지 않고도 서드파티 시스템이 엔진, 풀, 방언 수준의 이벤트 리스너를 적용할 수 있게 하는 것입니다. 대신 데이터베이스 URL에 플러그인 이름을 추가할 수 있습니다. [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 대상 애플리케이션에는 다음이 포함됩니다.

  - 연결 및 SQL 성능 도구. 예를 들어 이벤트를 사용하여 체크아웃 횟수나 문에 소요된 시간을 추적하는 도구
  - 프록시 같은 연결 플러그인

  [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 로거를 붙이는 기초적인 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")은 다음과 같은 모습일 수 있습니다:

  ```python
  import logging

  from sqlalchemy.engine import CreateEnginePlugin
  from sqlalchemy import event

  class LogCursorEventsPlugin(CreateEnginePlugin):
      def __init__(self, url, kwargs):
          # consume the parameter "log_cursor_logging_name" from the
          # URL query
          logging_name = url.query.get(
              "log_cursor_logging_name", "log_cursor"
          )

          self.log = logging.getLogger(logging_name)

      def update_url(self, url):
          "update the URL to one that no longer includes our parameters"
          return url.difference_update_query(["log_cursor_logging_name"])

      def engine_created(self, engine):
          "attach an event listener after the new Engine is constructed"
          event.listen(engine, "before_cursor_execute", self._log_event)

      def _log_event(
          self,
          conn,
          cursor,
          statement,
          parameters,
          context,
          executemany,
      ):

          self.log.info("Plugin logged cursor event: %s", statement)
  ```

  플러그인은 방언과 비슷한 방식으로 엔트리 포인트를 사용하여 등록합니다:

  ```python
  entry_points = {
      "sqlalchemy.plugins": [
          "log_cursor_plugin = myapp.plugins:LogCursorEventsPlugin"
      ]
  }
  ```

  위의 이름을 사용하는 플러그인은 다음과 같이 데이터베이스 URL에서 호출합니다:

  ```python
  from sqlalchemy import create_engine

  engine = create_engine(
      "mysql+pymysql://scott:tiger@localhost/test?"
      "plugin=log_cursor_plugin&log_cursor_logging_name=mylogger"
  )
  ```

  `plugin` URL 매개변수는 여러 인스턴스를 지원하므로 하나의 URL에 여러 플러그인을 지정할 수 있습니다. 플러그인은 URL에 적힌 순서대로 로드됩니다:

  ```python
  engine = create_engine(
      "mysql+pymysql://scott:tiger@localhost/test?"
      "plugin=plugin_one&plugin=plugin_twp&plugin=plugin_three"
  )
  ```

  [`create_engine.plugins`](engines.md#sqlalchemy.create_engine.params.plugins "sqlalchemy.create_engine") 인수를 사용하여 플러그인 이름을 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 직접 전달할 수도 있습니다:

  ```python
  engine = create_engine(
      "mysql+pymysql://scott:tiger@localhost/test", plugins=["myplugin"]
  )
  ```

  플러그인은 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체뿐 아니라 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출에 전달된 인수의 딕셔너리인 `kwargs` 딕셔너리에서도 플러그인별 인수를 소비할 수 있습니다. 이 인수들을 “소비”한다는 것에는 플러그인이 초기화될 때 인수를 제거해야 한다는 의미가 포함됩니다. 그래야 인수가 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 생성자로 전달되지 않습니다. 그곳으로 전달되면 방언이 알지 못하는 인수이므로 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다.

  SQLAlchemy 버전 1.4부터 인수는 계속해서 `dict.pop` 같은 메서드로 값을 제거하여 `kwargs` 딕셔너리에서 직접 소비해야 합니다. [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체의 인수는 [`CreateEnginePlugin.update_url()`](#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드를 구현하여, 플러그인별 매개변수가 제거된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 새 사본을 반환하는 방식으로 소비해야 합니다:

  ```python
  class MyPlugin(CreateEnginePlugin):
      def __init__(self, url, kwargs):
          self.my_argument_one = url.query["my_argument_one"]
          self.my_argument_two = url.query["my_argument_two"]
          self.my_argument_three = kwargs.pop("my_argument_three", None)

      def update_url(self, url):
          return url.difference_update_query(
              ["my_argument_one", "my_argument_two"]
          )
  ```

  위에서 보인 것과 같은 인수는 다음과 같은 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출에서 소비됩니다:

  ```python
  from sqlalchemy import create_engine

  engine = create_engine(
      "mysql+pymysql://scott:tiger@localhost/test?"
      "plugin=myplugin&my_argument_one=foo&my_argument_two=bar",
      my_argument_three="bat",
  )
  ```

  버전 1.4에서 변경: [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 불변입니다. [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 변경해야 하는 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")은 플러그인이 생성된 뒤에 호출되는, 새로 추가된 [`CreateEnginePlugin.update_url()`](#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드를 구현해야 합니다.

  마이그레이션을 위해서는 다음과 같이 [`CreateEnginePlugin.update_url()`](#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드의 존재 여부를 확인하여 어떤 버전이 실행 중인지 감지하는 방식으로 플러그인을 생성하세요:

  ```python
  class MyPlugin(CreateEnginePlugin):
      def __init__(self, url, kwargs):
          if hasattr(CreateEnginePlugin, "update_url"):
              # detect the 1.4 API
              self.my_argument_one = url.query["my_argument_one"]
              self.my_argument_two = url.query["my_argument_two"]
          else:
              # detect the 1.3 and earlier API - mutate the
              # URL directly
              self.my_argument_one = url.query.pop("my_argument_one")
              self.my_argument_two = url.query.pop("my_argument_two")

          self.my_argument_three = kwargs.pop("my_argument_three", None)

      def update_url(self, url):
          # this method is only called in the 1.4 version
          return url.difference_update_query(
              ["my_argument_one", "my_argument_two"]
          )
  ```

  더 보기

  [The URL object is now immutable](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-5526) - [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")에 관한 참고 사항도 포함하는 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 변경 개요.

  엔진 생성 과정이 완료되어 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 만들면, 이 객체는 [`CreateEnginePlugin.engine_created()`](#sqlalchemy.engine.CreateEnginePlugin.engine_created "sqlalchemy.engine.CreateEnginePlugin.engine_created") 훅을 통해 다시 플러그인에 전달됩니다. 이 훅에서 엔진을 추가로 변경할 수 있으며, 가장 일반적으로는 이벤트 설정(예: [Core 이벤트](events.md#core-event-toplevel)에 정의된 이벤트)이 포함됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.engine.CreateEnginePlugin.__init__)() | 새 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")을 생성합니다. |
  | [engine_created](#sqlalchemy.engine.CreateEnginePlugin.engine_created)() | 완전히 생성된 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 받습니다. |
  | [handle_dialect_kwargs](#sqlalchemy.engine.CreateEnginePlugin.handle_dialect_kwargs)() | 방언 kwargs를 파싱하고 수정합니다 |
  | [handle_pool_kwargs](#sqlalchemy.engine.CreateEnginePlugin.handle_pool_kwargs)() | 풀 kwargs를 파싱하고 수정합니다 |
  | [update_url](#sqlalchemy.engine.CreateEnginePlugin.update_url)() | [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 업데이트합니다. |

  ***method* [`sqlalchemy.engine.CreateEnginePlugin.`](#sqlalchemy.engine.CreateEnginePlugin)__init__(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*, *kwargs: Dict[str, Any]*)**
    새 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")을 생성합니다.

    플러그인 객체는 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 호출할 때마다 개별적으로 인스턴스화됩니다. 이 URL에 해당하는 단일  `Engine`이 [`CreateEnginePlugin.engine_created()`](#sqlalchemy.engine.CreateEnginePlugin.engine_created "sqlalchemy.engine.CreateEnginePlugin.engine_created") 메서드에 전달됩니다.

    **매개변수:**
      - **url** –

        [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다. 플러그인은 인수를 찾기 위해 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 검사할 수 있습니다. 플러그인이 사용하는 인수는 [`CreateEnginePlugin.update_url()`](#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드에서 업데이트된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 반환하여 제거해야 합니다.

        버전 1.4에서 변경: [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 불변이므로, [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 변경해야 하는 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")은 [`CreateEnginePlugin.update_url()`](#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드를 구현해야 합니다.
      - **kwargs** – [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달된 키워드 인수입니다.

  ***method* [`sqlalchemy.engine.CreateEnginePlugin.`](#sqlalchemy.engine.CreateEnginePlugin)engine_created(*engine: [Engine](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*) → None**
    완전히 생성된 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 받습니다.

    플러그인은 엔진 이벤트나 연결 풀 이벤트를 등록하는 등 엔진을 추가로 변경할 수 있습니다.

  ***method* [`sqlalchemy.engine.CreateEnginePlugin.`](#sqlalchemy.engine.CreateEnginePlugin)handle_dialect_kwargs(*dialect_cls: Type[[Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")]*, *dialect_args: Dict[str, Any]*) → None**
    방언 kwargs를 파싱하고 수정합니다

  ***method* [`sqlalchemy.engine.CreateEnginePlugin.`](#sqlalchemy.engine.CreateEnginePlugin)handle_pool_kwargs(*pool_cls: Type[[Pool](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")]*, *pool_args: Dict[str, Any]*) → None**
    풀 kwargs를 파싱하고 수정합니다

  ***method* [`sqlalchemy.engine.CreateEnginePlugin.`](#sqlalchemy.engine.CreateEnginePlugin)update_url(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")**
    [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 업데이트합니다.

    새 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 반환해야 합니다. 이 메서드는 보통 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에서 구성 인수를 소비하는 데 사용합니다. 이 인수는 방언이 인식하지 못하므로 제거해야 합니다. 이 인수를 제거하는 데 [`URL.difference_update_query()`](engines.md#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query") 메서드를 사용할 수 있습니다. 예제는 [`CreateEnginePlugin`](#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 docstring을 참고하세요.

    버전 1.4에 추가.

***class* sqlalchemy.engine.Engine**
  *상속 원본*: `sqlalchemy.engine.interfaces.ConnectionEventsTarget`, [`sqlalchemy.log.Identified`](internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified"), `sqlalchemy.inspection.Inspectable`

  [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")과 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")를 함께 연결하여 데이터베이스 연결과 동작의 원천을 제공합니다.

  [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체는 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수를 사용하여 공개적으로 인스턴스화합니다.

  더 보기

  [엔진 구성](engines.md)

  [엔진과 연결 다루기](#connections-toplevel)

  | Member Name | 설명 |
  | --- | --- |
  | [begin](#sqlalchemy.engine.Engine.begin)() | [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 설정된 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 제공하는 컨텍스트 관리자를 반환합니다. |
  | [clear_compiled_cache](#sqlalchemy.engine.Engine.clear_compiled_cache)() | 방언과 연관된 컴파일 캐시를 비웁니다. |
  | [connect](#sqlalchemy.engine.Engine.connect)() | 새 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다. |
  | [dispose](#sqlalchemy.engine.Engine.dispose)() | 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용하는 연결 풀을 폐기합니다. |
  | [driver](#sqlalchemy.engine.Engine.driver) | 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 드라이버 이름입니다. |
  | [engine](#sqlalchemy.engine.Engine.engine) | 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다. |
  | [execution_options](#sqlalchemy.engine.Engine.execution_options)() | 주어진 실행 옵션을 가진 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 제공할 새 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다. |
  | [get_execution_options](#sqlalchemy.engine.Engine.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [name](#sqlalchemy.engine.Engine.name) | 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 문자열 이름입니다. |
  | [raw_connection](#sqlalchemy.engine.Engine.raw_connection)() | 연결 풀에서 “가공되지 않은” DBAPI 연결을 반환합니다. |
  | [update_execution_options](#sqlalchemy.engine.Engine.update_execution_options)() | 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 기본 execution_options 딕셔너리를 업데이트합니다. |

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)begin() → Iterator[[Connection](#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")]**
    [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 설정된 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 제공하는 컨텍스트 관리자를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    with engine.begin() as conn:
        conn.execute(text("insert into table (x, y, z) values (1, 2, 3)"))
        conn.execute(text("my_special_procedure(5)"))
    ```

    작업이 성공하면 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다. 오류가 발생하면 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다.

    더 보기

    [`Engine.connect()`](#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") - [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 얻습니다.

    [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") - 특정 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대해 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 시작합니다.

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)clear_compiled_cache() → None**
    방언과 연관된 컴파일 캐시를 비웁니다.

    이는 `create_engine.query_cache_size` 매개변수를 통해 설정된 내장 캐시에만 적용됩니다. [`Connection.execution_options.compiled_cache`](#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") 매개변수를 통해 전달된 딕셔너리 캐시에는 영향을 주지 않습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)connect() → [Connection](#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")**
    새 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다.

    [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 Python 컨텍스트 관리자로 동작하므로, 이 메서드의 일반적인 사용은 다음과 같습니다:

    ```python
    with engine.connect() as connection:
        connection.execute(text("insert into table values ('foo')"))
        connection.commit()
    ```

    위에서 블록이 완료되면 연결이 “닫히고” 그 기반 DBAPI 리소스가 연결 풀로 반환됩니다. 또한 명시적으로 시작되었거나 autobegin을 통해 시작된 트랜잭션을 롤백하는 효과도 있으며, 트랜잭션이 시작되어 아직 진행 중이면 [`ConnectionEvents.rollback()`](events.md#sqlalchemy.events.ConnectionEvents.rollback "sqlalchemy.events.ConnectionEvents.rollback") 이벤트를 내보냅니다.

    더 보기

    [`Engine.begin()`](#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin")

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)dispose(*close: bool = True*) → None**
    이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용하는 연결 풀을 폐기합니다.

    이전 연결 풀이 폐기된 직후 새 연결 풀이 생성됩니다. 이전 연결 풀은 그 풀에 현재 체크인되어 있는 모든 연결을 닫아 능동적으로 폐기하거나, 풀에 대한 참조를 잃게 하되 그 외에는 어떤 연결도 닫지 않아 수동적으로 폐기합니다. 후자의 전략은 포크된 Python 프로세스의 초기화 함수에 더 적합합니다.

    [`PoolEvents`](events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")를 통해 이전 풀과 연관된 이벤트 리스너는 **새 풀로 옮겨집니다**. 이는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 직접 참조할 필요 없이 소유하는 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 기준으로 [`PoolEvents`](events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")를 설정하는 패턴을 지원하기 위함입니다.

    **매개변수:**
      **close** –

      기본값 `True`로 두면 **현재 체크인된** 모든 데이터베이스 연결을 완전히 닫는 효과가 있습니다. 아직 체크아웃된 연결은 닫히지 **않지만**, 더 이상 이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관되지 않습니다. 따라서 그 연결들이 개별적으로 닫히면 연관된 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 결국 가비지 컬렉션되며, 연결이 체크인 시점에 이미 닫히지 않았다면 완전히 닫힙니다.

      `False`로 설정하면 이전 연결 풀의 참조를 해제하고, 그 외에는 어떤 방식으로도 건드리지 않습니다.

    버전 1.4.33에 추가: 부모 프로세스가 사용하는 연결을 방해하지 않고 자식 프로세스에서 연결 풀을 교체할 수 있도록 [`Engine.dispose.close`](#sqlalchemy.engine.Engine.dispose.params.close "sqlalchemy.engine.Engine.dispose") 매개변수를 추가했습니다.

    더 보기

    [엔진 폐기](#engine-disposal)

    [멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](pooling.md#pooling-multiprocessing)

    [`ConnectionEvents.engine_disposed()`](events.md#sqlalchemy.events.ConnectionEvents.engine_disposed "sqlalchemy.events.ConnectionEvents.engine_disposed")

  ***attribute* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)driver**
    이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 드라이버 이름입니다.

  ***attribute* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)engine**
    이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다.

    같은 변수에 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") / [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 받는 레거시 체계에 사용합니다.

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)execution_options(*opt: Any*) → OptionEngine**
    주어진 실행 옵션을 가진 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 제공할 새 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다.

    반환된 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 같은 연결 풀과 다른 상태를 공유한다는 점에서 원래 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 계속 관련되어 있습니다.

    - 새 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용하는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 같은 인스턴스입니다. [`Engine.dispose()`](#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드는 이 엔진뿐 아니라 부모 엔진의 연결 풀 인스턴스도 교체합니다.
    - 이벤트 리스너는 “연쇄”됩니다. 즉 새 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 부모의 이벤트를 상속하며, 새 이벤트를 새 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 개별적으로 연관시킬 수 있습니다.
    - 로깅 구성과 logging_name은 부모 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 복사됩니다.

    [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드의 의도는 여러 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체가 같은 연결 풀을 참조하지만, 엔진별로 일부 실행 수준 동작에 영향을 주는 옵션으로 구분되는 체계를 구현하는 것입니다. 그러한 예 하나는 “reader”와 “writer” [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스로 나누는 것으로, 한 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에는 더 낮은 [격리 수준](../glossary.md#term-isolation-level) 설정이 구성되거나 심지어 “autocommit”을 사용하여 트랜잭션이 비활성화되어 있습니다. 이 구성의 예는 [하나의 엔진에 여러 격리 수준 유지하기](#dbapi-autocommit-multiple)에 있습니다.

    또 다른 예는 이벤트가 소비하여 데이터베이스 연결의 현재 스키마를 변경하는 사용자 정의 옵션 `shard_id`를 사용하는 것입니다:

    ```python
    from sqlalchemy import event
    from sqlalchemy.engine import Engine

    primary_engine = create_engine("mysql+mysqldb://")
    shard1 = primary_engine.execution_options(shard_id="shard1")
    shard2 = primary_engine.execution_options(shard_id="shard2")

    shards = {"default": "base", "shard_1": "db1", "shard_2": "db2"}

    @event.listens_for(Engine, "before_cursor_execute")
    def _switch_shard(conn, cursor, stmt, params, context, executemany):
        shard_id = conn.get_execution_options().get("shard_id", "default")
        current_shard = conn.info.get("current_shard", None)

        if current_shard != shard_id:
            cursor.execute("use %s" % shards[shard_id])
            conn.info["current_shard"] = shard_id
    ```

    위 레시피는 각각 “shard_id” 실행 옵션이 미리 설정된 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 팩토리 역할을 하는 두 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 보여 줍니다. 그런 다음 [`ConnectionEvents.before_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트 핸들러가 이 실행 옵션을 해석하여, 문을 실행하기 전에 데이터베이스를 전환하는 MySQL `use` 문을 내보내는 동시에 [`Connection.info`](#sqlalchemy.engine.Connection.info "sqlalchemy.engine.Connection.info") 딕셔너리를 사용하여 어떤 데이터베이스를 설정했는지 추적합니다.

    더 보기

    [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") - [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 실행 옵션을 업데이트합니다.

    [`Engine.update_execution_options()`](#sqlalchemy.engine.Engine.update_execution_options "sqlalchemy.engine.Engine.update_execution_options") - 주어진 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 실행 옵션을 제자리에서 업데이트합니다.

    [`Engine.get_execution_options()`](#sqlalchemy.engine.Engine.get_execution_options "sqlalchemy.engine.Engine.get_execution_options")

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)get_execution_options() → _ExecuteOptions**
    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    더 보기

    [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")

  ***attribute* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)name**
    이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 문자열 이름입니다.

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)raw_connection() → [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")**
    연결 풀에서 “가공되지 않은” DBAPI 연결을 반환합니다.

    반환되는 객체는 사용 중인 기반 드라이버가 사용하는 DBAPI 연결 객체의 프록시 버전입니다. 이 객체의 동작은 실제 DBAPI 연결과 모두 같지만, `close()` 메서드를 호출하면 연결이 실제로 닫히는 대신 풀로 반환된다는 점이 다릅니다.

    이 메서드는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 제공하는 API가 필요하지 않은 특수한 상황을 위해 DBAPI 연결에 대한 직접 접근을 제공합니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 이미 있으면 [`Connection.connection`](#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 접근자를 사용하여 DBAPI 연결을 얻을 수 있습니다.

    더 보기

    [드라이버 SQL과 원시 DBAPI 연결 다루기](#dbapi-connections)

  ***method* [`sqlalchemy.engine.Engine.`](#sqlalchemy.engine.Engine)update_execution_options(*opt: Any*) → None**
    이 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 기본 execution_options 딕셔너리를 업데이트합니다.

    **opt로 주어진 키/값은 모든 연결에 사용될 기본 실행 옵션에 추가됩니다. 이 딕셔너리의 초기 내용은 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `execution_options` 매개변수를 통해 보낼 수 있습니다.

    더 보기

    [`Connection.execution_options()`](#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Engine.execution_options()`](#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")

***class* sqlalchemy.engine.ExceptionContext**
  진행 중인 오류 상황에 관한 정보를 캡슐화합니다.

  이 객체는 오로지 [`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트에 전달되기 위해 존재하며, 하위 호환성을 깨뜨리지 않고 확장할 수 있는 인터페이스를 지원합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [chained_exception](#sqlalchemy.engine.ExceptionContext.chained_exception) | 예외 체인에서 이전 핸들러가 반환한 예외가 있으면 그 예외입니다. |
  | [connection](#sqlalchemy.engine.ExceptionContext.connection) | 예외가 발생하는 동안 사용 중인 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. |
  | [cursor](#sqlalchemy.engine.ExceptionContext.cursor) | DBAPI 커서 객체입니다. |
  | [dialect](#sqlalchemy.engine.ExceptionContext.dialect) | 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다. |
  | [engine](#sqlalchemy.engine.ExceptionContext.engine) | 예외가 발생하는 동안 사용 중인 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. |
  | [execution_context](#sqlalchemy.engine.ExceptionContext.execution_context) | 진행 중인 실행 작업에 해당하는 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")입니다. |
  | [invalidate_pool_on_disconnect](#sqlalchemy.engine.ExceptionContext.invalidate_pool_on_disconnect) | “연결 끊김” 상황이 유효할 때 풀의 모든 연결을 무효화해야 하는지를 나타냅니다. |
  | [is_disconnect](#sqlalchemy.engine.ExceptionContext.is_disconnect) | 발생한 예외가 “연결 끊김” 상황을 나타내는지를 나타냅니다. |
  | [is_pre_ping](#sqlalchemy.engine.ExceptionContext.is_pre_ping) | 이 오류가 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 `True`로 설정했을 때 수행되는 “pre-ping” 단계 안에서 발생하고 있는지를 나타냅니다. 이 모드에서 [`ExceptionContext.engine`](#sqlalchemy.engine.ExceptionContext.engine "sqlalchemy.engine.ExceptionContext.engine") 어트리뷰트는 `None`입니다. 사용 중인 방언은 [`ExceptionContext.dialect`](#sqlalchemy.engine.ExceptionContext.dialect "sqlalchemy.engine.ExceptionContext.dialect") 어트리뷰트를 통해 접근할 수 있습니다. |
  | [original_exception](#sqlalchemy.engine.ExceptionContext.original_exception) | 잡힌 예외 객체입니다. |
  | [parameters](#sqlalchemy.engine.ExceptionContext.parameters) | DBAPI에 직접 내보낸 매개변수 컬렉션입니다. |
  | [sqlalchemy_exception](#sqlalchemy.engine.ExceptionContext.sqlalchemy_exception) | 원본을 래핑하는 [`sqlalchemy.exc.StatementError`](exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")로, 이벤트가 예외 처리를 우회하지 않으면 발생합니다. |
  | [statement](#sqlalchemy.engine.ExceptionContext.statement) | DBAPI에 직접 내보낸 문자열 SQL 문입니다. |

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)chained_exception*: BaseException | None***
    예외 체인에서 이전 핸들러가 반환한 예외가 있으면 그 예외입니다.

    존재하는 경우, 이후의 핸들러가 교체하지 않는 한 이 예외가 SQLAlchemy가 최종적으로 발생시키는 예외가 됩니다.

    None일 수 있습니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)connection*: [Connection](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") | None***
    예외가 발생하는 동안 사용 중인 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다.

    이 멤버는 처음 연결할 때 실패한 경우를 제외하면 항상 존재합니다.

    더 보기

    [`ExceptionContext.engine`](#sqlalchemy.engine.ExceptionContext.engine "sqlalchemy.engine.ExceptionContext.engine")

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)cursor*: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor") | None***
    DBAPI 커서 객체입니다.

    None일 수 있습니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)dialect*: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")***
    사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.

    이 멤버는 이벤트 훅의 모든 호출에 존재합니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)engine*: [Engine](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | None***
    예외가 발생하는 동안 사용 중인 [`Engine`](#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다.

    이 멤버는 연결 풀의 “pre-ping” 과정에서 오류를 처리하는 경우를 제외한 모든 경우에 존재합니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)execution_context*: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") | None***
    진행 중인 실행 작업에 해당하는 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")입니다.

    이는 문 실행 작업에는 존재하지만 트랜잭션 시작/종료 같은 작업에는 존재하지 않습니다. 또한 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")가 생성되기 전에 예외가 발생한 경우에도 존재하지 않습니다.

    [`ExceptionContext.statement`](#sqlalchemy.engine.ExceptionContext.statement "sqlalchemy.engine.ExceptionContext.statement") 멤버와 [`ExceptionContext.parameters`](#sqlalchemy.engine.ExceptionContext.parameters "sqlalchemy.engine.ExceptionContext.parameters") 멤버는 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 값과 다른 값을 나타낼 수 있다는 점에 유의하세요. [`ConnectionEvents.before_cursor_execute()`](events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트 등이 보낼 문/매개변수를 수정한 경우가 그럴 수 있습니다.

    None일 수 있습니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)invalidate_pool_on_disconnect*: bool***
    “연결 끊김” 상황이 유효할 때 풀의 모든 연결을 무효화해야 하는지를 나타냅니다.

    [`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트의 범위 안에서 이 플래그를 False로 설정하면, 연결 끊김 중에 풀의 연결 컬렉션 전체가 무효화되지 않는 효과가 있습니다. 오류의 대상인 현재 연결만 실제로 무효화됩니다.

    이 플래그의 목적은 풀에 있는 다른 연결의 무효화를 다른 조건에 따라, 또는 심지어 연결별로 수행하려는 사용자 정의 연결 끊김 처리 체계를 위한 것입니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)is_disconnect*: bool***
    발생한 예외가 “연결 끊김” 상황을 나타내는지를 나타냅니다.

    이 플래그는 [`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 핸들러의 범위 안에서 항상 True 또는 False입니다.

    SQLAlchemy는 이후에 연결을 무효화해야 하는지 결정할 때 이 플래그를 따릅니다. 즉 이 플래그에 값을 대입함으로써, 연결과 풀의 무효화로 이어지는 “연결 끊김” 이벤트를 호출하거나 막을 수 있습니다.

    참고

    [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 매개변수로 활성화한 풀의 “pre_ping” 핸들러는 처리되지 않은 오류를 받은 것이 아니라 “ping”이 false를 반환했는지를 결정하기 전에 이 이벤트를 참조하지 **않습니다**. 이 사용 사례에는 [engine_connect()에 기반한 레거시 레시피를 사용할 수 있습니다](pooling.md#pool-disconnects-pessimistic-custom). 향후 API는 모든 기능에 걸쳐 “연결 끊김” 감지 메커니즘을 더 포괄적으로 사용자 정의할 수 있게 할 것입니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)is_pre_ping*: bool***
    이 오류가 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 `True`로 설정했을 때 수행되는 “pre-ping” 단계 안에서 발생하고 있는지를 나타냅니다. 이 모드에서 [`ExceptionContext.engine`](#sqlalchemy.engine.ExceptionContext.engine "sqlalchemy.engine.ExceptionContext.engine") 어트리뷰트는 `None`입니다. 사용 중인 방언은 [`ExceptionContext.dialect`](#sqlalchemy.engine.ExceptionContext.dialect "sqlalchemy.engine.ExceptionContext.dialect") 어트리뷰트를 통해 접근할 수 있습니다.

    버전 2.0.5에 추가.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)original_exception*: BaseException***
    잡힌 예외 객체입니다.

    이 멤버는 항상 존재합니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)parameters*: _DBAPIAnyExecuteParams | None***
    DBAPI에 직접 내보낸 매개변수 컬렉션입니다.

    None일 수 있습니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)sqlalchemy_exception*: [StatementError](exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError") | None***
    원본을 래핑하는 [`sqlalchemy.exc.StatementError`](exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")로, 이벤트가 예외 처리를 우회하지 않으면 발생합니다.

    SQLAlchemy가 모든 예외 타입을 래핑하지는 않으므로 None일 수 있습니다. dbapi의 Error 클래스를 서브클래싱하는 DBAPI 수준 예외의 경우 이 필드는 항상 존재합니다.

  ***attribute* [`sqlalchemy.engine.ExceptionContext.`](#sqlalchemy.engine.ExceptionContext)statement*: str | None***
    DBAPI에 직접 내보낸 문자열 SQL 문입니다.

    None일 수 있습니다.

***class* sqlalchemy.engine.NestedTransaction**
  *상속 원본*: [`sqlalchemy.engine.Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")

  ‘중첩된’, 즉 SAVEPOINT 트랜잭션을 나타냅니다.

  [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction") 객체는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드를 호출하여 생성합니다.

  [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")을 사용할 때 “begin” / “commit” / “rollback”의 의미 체계는 다음과 같습니다.

  - “begin” 작업은 “BEGIN SAVEPOINT” 명령에 해당하며, savepoint에는 이 객체의 상태에 속하는 명시적 이름이 부여됩니다.
  - [`NestedTransaction.commit()`](#sqlalchemy.engine.NestedTransaction.commit "sqlalchemy.engine.NestedTransaction.commit") 메서드는 이 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")과 연관된 savepoint 식별자를 사용하는 “RELEASE SAVEPOINT” 작업에 해당합니다.
  - [`NestedTransaction.rollback()`](#sqlalchemy.engine.NestedTransaction.rollback "sqlalchemy.engine.NestedTransaction.rollback") 메서드는 이 [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")과 연관된 savepoint 식별자를 사용하는 “ROLLBACK TO SAVEPOINT” 작업에 해당합니다.

  savepoint를 기준으로 바깥쪽 트랜잭션의 의미 체계를 흉내 내는 근거는, 코드가 “savepoint” 트랜잭션과 “바깥쪽” 트랜잭션을 구별 없이 다룰 수 있게 하기 위함입니다.

  더 보기

  [SAVEPOINT 사용하기](../orm/session_transaction.md#session-begin-nested) - SAVEPOINT API의 ORM 버전.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.NestedTransaction.close)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다. |
  | [commit](#sqlalchemy.engine.NestedTransaction.commit)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다. |
  | [rollback](#sqlalchemy.engine.NestedTransaction.rollback)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다. |

  ***method* [`sqlalchemy.engine.NestedTransaction.`](#sqlalchemy.engine.NestedTransaction)close() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.close()`](#sqlalchemy.engine.Transaction.close "sqlalchemy.engine.Transaction.close") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다.

    이 트랜잭션이 begin/commit 중첩에서 기반 트랜잭션이면 트랜잭션은 rollback()됩니다. 그렇지 않으면 메서드가 반환됩니다.

    이는 둘러싸는 트랜잭션의 범위에 영향을 주지 않고 Transaction을 취소하는 데 사용합니다.

  ***method* [`sqlalchemy.engine.NestedTransaction.`](#sqlalchemy.engine.NestedTransaction)commit() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 COMMIT에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “RELEASE SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

  ***method* [`sqlalchemy.engine.NestedTransaction.`](#sqlalchemy.engine.NestedTransaction)rollback() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 ROLLBACK에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “ROLLBACK TO SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

***class* sqlalchemy.engine.RootTransaction**
  *상속 원본*: [`sqlalchemy.engine.Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")

  [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 “루트” 트랜잭션을 나타냅니다.

  이는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 일어나고 있는 현재의 “BEGIN/COMMIT/ROLLBACK”에 해당합니다. [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")은 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드를 호출하여 생성되며, 활성 기간 내내 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관된 상태로 유지됩니다. 현재 사용 중인 [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")은 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.get_transaction`](#sqlalchemy.engine.Connection.get_transaction "sqlalchemy.engine.Connection.get_transaction") 메서드를 통해 접근할 수 있습니다.

  [2.0 스타일](../glossary.md#term-2.0-style) 사용에서 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 “autobegin” 동작도 사용합니다. 이 동작은 트랜잭션 상태가 아닌 연결이 DBAPI 연결에 명령을 내보내는 데 사용될 때마다 새 [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")을 생성합니다. 2.0 스타일 사용에서 [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")의 범위는 [`Connection.commit()`](#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드와 [`Connection.rollback()`](#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드를 사용하여 제어할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.RootTransaction.close)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다. |
  | [commit](#sqlalchemy.engine.RootTransaction.commit)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다. |
  | [rollback](#sqlalchemy.engine.RootTransaction.rollback)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다. |

  ***method* [`sqlalchemy.engine.RootTransaction.`](#sqlalchemy.engine.RootTransaction)close() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.close()`](#sqlalchemy.engine.Transaction.close "sqlalchemy.engine.Transaction.close") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다.

    이 트랜잭션이 begin/commit 중첩에서 기반 트랜잭션이면 트랜잭션은 rollback()됩니다. 그렇지 않으면 메서드가 반환됩니다.

    이는 둘러싸는 트랜잭션의 범위에 영향을 주지 않고 Transaction을 취소하는 데 사용합니다.

  ***method* [`sqlalchemy.engine.RootTransaction.`](#sqlalchemy.engine.RootTransaction)commit() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 COMMIT에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “RELEASE SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

  ***method* [`sqlalchemy.engine.RootTransaction.`](#sqlalchemy.engine.RootTransaction)rollback() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 ROLLBACK에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “ROLLBACK TO SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

***class* sqlalchemy.engine.Transaction**
  *상속 원본*: `sqlalchemy.engine.util.TransactionalContext`

  진행 중인 데이터베이스 트랜잭션을 나타냅니다.

  [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction") 객체는 [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드를 호출하여 얻습니다:

  ```python
  from sqlalchemy import create_engine

  engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
  connection = engine.connect()
  trans = connection.begin()
  connection.execute(text("insert into x (a, b) values (1, 2)"))
  trans.commit()
  ```

  이 객체는 트랜잭션 경계를 제어하기 위한 [`rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드와 [`commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드를 제공합니다. 또한 컨텍스트 관리자 인터페이스를 구현하므로 Python `with` 문을 [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드와 함께 사용할 수 있습니다:

  ```python
  with connection.begin():
      connection.execute(text("insert into x (a, b) values (1, 2)"))
  ```

  Transaction 객체는 스레드 안전하지 **않습니다**.

  더 보기

  [`Connection.begin()`](#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")

  [`Connection.begin_twophase()`](#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase")

  [`Connection.begin_nested()`](#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.Transaction.close)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다. |
  | [commit](#sqlalchemy.engine.Transaction.commit)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다. |
  | [rollback](#sqlalchemy.engine.Transaction.rollback)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다. |

  ***method* [`sqlalchemy.engine.Transaction.`](#sqlalchemy.engine.Transaction)close() → None**
    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다.

    이 트랜잭션이 begin/commit 중첩에서 기반 트랜잭션이면 트랜잭션은 rollback()됩니다. 그렇지 않으면 메서드가 반환됩니다.

    이는 둘러싸는 트랜잭션의 범위에 영향을 주지 않고 Transaction을 취소하는 데 사용합니다.

  ***method* [`sqlalchemy.engine.Transaction.`](#sqlalchemy.engine.Transaction)commit() → None**
    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 COMMIT에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “RELEASE SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

  ***method* [`sqlalchemy.engine.Transaction.`](#sqlalchemy.engine.Transaction)rollback() → None**
    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 ROLLBACK에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “ROLLBACK TO SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

***class* sqlalchemy.engine.TwoPhaseTransaction**
  *상속 원본*: [`sqlalchemy.engine.RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")

  2단계 트랜잭션을 나타냅니다.

  새 [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction") 객체는 [`Connection.begin_twophase()`](#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase") 메서드를 사용하여 얻을 수 있습니다.

  인터페이스는 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")과 같으며 [`prepare()`](#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare") 메서드가 추가되어 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.TwoPhaseTransaction.close)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다. |
  | [commit](#sqlalchemy.engine.TwoPhaseTransaction.commit)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다. |
  | [prepare](#sqlalchemy.engine.TwoPhaseTransaction.prepare)() | 이 [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")을 준비(prepare)합니다. |
  | [rollback](#sqlalchemy.engine.TwoPhaseTransaction.rollback)() | 이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다. |

  ***method* [`sqlalchemy.engine.TwoPhaseTransaction.`](#sqlalchemy.engine.TwoPhaseTransaction)close() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.close()`](#sqlalchemy.engine.Transaction.close "sqlalchemy.engine.Transaction.close") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 닫습니다.

    이 트랜잭션이 begin/commit 중첩에서 기반 트랜잭션이면 트랜잭션은 rollback()됩니다. 그렇지 않으면 메서드가 반환됩니다.

    이는 둘러싸는 트랜잭션의 범위에 영향을 주지 않고 Transaction을 취소하는 데 사용합니다.

  ***method* [`sqlalchemy.engine.TwoPhaseTransaction.`](#sqlalchemy.engine.TwoPhaseTransaction)commit() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.commit()`](#sqlalchemy.engine.Transaction.commit "sqlalchemy.engine.Transaction.commit") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 커밋합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 COMMIT에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “RELEASE SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

  ***method* [`sqlalchemy.engine.TwoPhaseTransaction.`](#sqlalchemy.engine.TwoPhaseTransaction)prepare() → None**
    이 [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")을 준비(prepare)합니다.

    PREPARE 이후에는 트랜잭션을 커밋할 수 있습니다.

  ***method* [`sqlalchemy.engine.TwoPhaseTransaction.`](#sqlalchemy.engine.TwoPhaseTransaction)rollback() → None**
    *상속 원본*: [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 [`Transaction.rollback()`](#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback") 메서드

    이 [`Transaction`](#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 롤백합니다.

    이 구현은 사용 중인 트랜잭션의 타입에 따라 다를 수 있습니다.

    - 단순한 데이터베이스 트랜잭션(예: [`RootTransaction`](#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction"))의 경우 ROLLBACK에 해당합니다.
    - [`NestedTransaction`](#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction")의 경우 “ROLLBACK TO SAVEPOINT” 작업에 해당합니다.
    - [`TwoPhaseTransaction`](#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")의 경우 2단계 트랜잭션을 위한 DBAPI별 메서드를 사용할 수 있습니다.

## 결과 집합 API

| 객체 이름 | 설명 |
| --- | --- |
| [ChunkedIteratorResult](#sqlalchemy.engine.ChunkedIteratorResult) | 이터레이터를 만드는 콜러블에서 작동하는 [`IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")입니다. |
| [CursorResult](#sqlalchemy.engine.CursorResult) | DBAPI 커서의 상태를 나타내는 Result입니다. |
| [FilterResult](#sqlalchemy.engine.FilterResult) | 딕셔너리나 스칼라 객체처럼 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아닌 객체를 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다. |
| [FrozenResult](#sqlalchemy.engine.FrozenResult) | 캐싱에 적합한 “동결된” 상태의 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 나타냅니다. |
| [IteratorResult](#sqlalchemy.engine.IteratorResult) | [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체나 이와 비슷한 행 형태의 데이터를 산출하는 Python 이터레이터에서 데이터를 가져오는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다. |
| [MappingResult](#sqlalchemy.engine.MappingResult) | [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 딕셔너리 값을 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다. |
| [MergedResult](#sqlalchemy.engine.MergedResult) | 임의 개수의 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 병합한 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다. |
| [Result](#sqlalchemy.engine.Result) | 데이터베이스 결과의 집합을 나타냅니다. |
| [Row](#sqlalchemy.engine.Row) | 단일 결과 행을 나타냅니다. |
| [RowMapping](#sqlalchemy.engine.RowMapping) | 열 이름과 객체를 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값에 대응시키는 `Mapping`입니다. |
| [ScalarResult](#sqlalchemy.engine.ScalarResult) | [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 스칼라 값을 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다. |
| [TupleResult](#sqlalchemy.engine.TupleResult) | 행 대신 일반 Python 튜플을 반환하는 것으로 타입이 지정된 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다. |

***class* sqlalchemy.engine.ChunkedIteratorResult**
  *상속 원본*: [`sqlalchemy.engine.IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")

  이터레이터를 만드는 콜러블에서 작동하는 [`IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")입니다.

  주어진 `chunks` 인수는 각 청크에서 반환할 행의 수를 받거나, 모든 행을 뜻하는 `None`을 받는 함수입니다. 그러면 함수는 요청된 크기의 리스트들로 이루어진, 아직 소비되지 않은 이터레이터를 반환해야 합니다.

  이 함수는 언제든지 다시 호출될 수 있으며, 그 경우 같은 결과 집합에서 계속하되 주어진 대로 청크 크기를 조정해야 합니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [yield_per](#sqlalchemy.engine.ChunkedIteratorResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.ChunkedIteratorResult.`](#sqlalchemy.engine.ChunkedIteratorResult)yield_per(*num: int*) → Self**
    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    이는 결과 객체를 반복하거나 한 번에 한 행을 반환하는 [`Result.fetchone()`](#sqlalchemy.engine.Result.fetchone "sqlalchemy.engine.Result.fetchone") 같은 메서드를 사용할 때 결과의 기반 동작에 영향을 줍니다. 기반 커서나 다른 데이터 소스의 데이터는 이만큼의 행까지 메모리에 버퍼링되며, 버퍼링된 컬렉션은 한 번에 한 행씩, 또는 요청된 수만큼의 행으로 산출됩니다. 버퍼가 비워질 때마다 이만큼의 행으로, 또는 남은 행이 더 적으면 남은 만큼의 행으로 다시 채워집니다.

    [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드는 일반적으로 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 함께 사용합니다. 이 옵션은 DBAPI가 기본 작동 모드와 별도로 특정 “서버 측 커서” 모드를 지원하는 경우, 사용 중인 데이터베이스 방언이 서버 측 커서를 사용할 수 있게 합니다.

    팁

    서버 측 커서의 사용을 보장하도록 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")를 설정하는 동시에, 고정된 행 버퍼 크기를 한꺼번에 설정하도록 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 자동으로 호출하는 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션의 사용을 고려하세요.

    [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션은 ORM 작업에 사용할 수 있으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 중심의 사용은 [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per)에서 설명합니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 함께 작동하는 Core 전용 버전은 SQLAlchemy 1.4.40에서 새로 도입되었습니다.

    버전 1.4에 추가.

    **매개변수:**
      **num** – 버퍼가 다시 채워질 때마다 가져올 행의 수입니다. 1보다 작은 값으로 설정하면 다음 버퍼에 모든 행을 가져옵니다.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.CursorResult**
  *상속 원본*: [`sqlalchemy.engine.Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")

  DBAPI 커서의 상태를 나타내는 Result입니다.

  버전 1.4에서 변경: `` CursorResult` `` 클래스는 이전의 `ResultProxy` 인터페이스를 대체합니다. 이 클래스들은 SQLAlchemy Core와 SQLAlchemy ORM을 위한 업데이트된 사용 모델과 호출 파사드를 제공하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 호출 API에 기반합니다.

  DBAPI가 반환한 가공되지 않은 데이터 위에 추가 API 기능과 동작을 제공하는 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스를 통해 데이터베이스 행을 반환합니다. [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드 같은 필터를 사용하면 다른 종류의 객체도 반환할 수 있습니다.

  더 보기

  [SELECT 문 사용하기](../tutorial/data_select.md#tutorial-selecting-data) - [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체와 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체에 접근하는 방법에 관한 입문 자료.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.engine.CursorResult.all)() | 모든 행을 시퀀스로 반환합니다. |
  | [close](#sqlalchemy.engine.CursorResult.close)() | 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 닫습니다. |
  | [columns](#sqlalchemy.engine.CursorResult.columns)() | 각 행에서 반환해야 할 열을 설정합니다. |
  | [fetchall](#sqlalchemy.engine.CursorResult.fetchall)() | [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.engine.CursorResult.fetchmany)() | 여러 행을 가져옵니다. |
  | [fetchone](#sqlalchemy.engine.CursorResult.fetchone)() | 한 행을 가져옵니다. |
  | [first](#sqlalchemy.engine.CursorResult.first)() | 첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다. |
  | [freeze](#sqlalchemy.engine.CursorResult.freeze)() | 호출할 때 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 사본을 만드는 콜러블 객체를 반환합니다. |
  | [inserted_primary_key](#sqlalchemy.engine.CursorResult.inserted_primary_key) | 방금 삽입한 행의 기본 키를 반환합니다. |
  | [inserted_primary_key_rows](#sqlalchemy.engine.CursorResult.inserted_primary_key_rows) | [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")의 값을 리스트에 담긴 행으로 반환합니다. 일부 방언은 여러 행 형식도 지원할 수 있습니다. |
  | [is_insert](#sqlalchemy.engine.CursorResult.is_insert) | 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 표현식 언어로 컴파일된 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소를 실행한 결과이면 True입니다. |
  | [keys](#sqlalchemy.engine.CursorResult.keys)() | 각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다. |
  | [last_inserted_params](#sqlalchemy.engine.CursorResult.last_inserted_params)() | 이 실행에서 삽입된 매개변수의 컬렉션을 반환합니다. |
  | [last_updated_params](#sqlalchemy.engine.CursorResult.last_updated_params)() | 이 실행에서 업데이트된 매개변수의 컬렉션을 반환합니다. |
  | [lastrow_has_defaults](#sqlalchemy.engine.CursorResult.lastrow_has_defaults)() | 기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `lastrow_has_defaults()`를 반환합니다. |
  | [lastrowid](#sqlalchemy.engine.CursorResult.lastrowid) | DBAPI 커서의 ‘lastrowid’ 접근자를 반환합니다. |
  | [mappings](#sqlalchemy.engine.CursorResult.mappings)() | 반환되는 행에 매핑 필터를 적용하여 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")의 인스턴스를 반환합니다. |
  | [merge](#sqlalchemy.engine.CursorResult.merge)() | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 다른 호환되는 결과 객체와 병합합니다. |
  | [one](#sqlalchemy.engine.CursorResult.one)() | 정확히 한 행을 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.engine.CursorResult.one_or_none)() | 최대 하나의 결과를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.engine.CursorResult.partitions)() | 주어진 크기의 행 하위 리스트를 반복합니다. |
  | [postfetch_cols](#sqlalchemy.engine.CursorResult.postfetch_cols)() | 기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `postfetch_cols()`를 반환합니다. |
  | [prefetch_cols](#sqlalchemy.engine.CursorResult.prefetch_cols)() | 기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `prefetch_cols()`를 반환합니다. |
  | [returned_defaults](#sqlalchemy.engine.CursorResult.returned_defaults) | `ValuesBase.return_defaults()` 기능을 사용하여 가져온 기본 열의 값을 반환합니다. |
  | [returned_defaults_rows](#sqlalchemy.engine.CursorResult.returned_defaults_rows) | `ValuesBase.return_defaults()` 기능을 사용하여 가져온 기본 열의 값을 각각 담은 행의 리스트를 반환합니다. |
  | [returns_rows](#sqlalchemy.engine.CursorResult.returns_rows) | 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 0개 이상의 행을 반환하면 True입니다. |
  | [rowcount](#sqlalchemy.engine.CursorResult.rowcount) | 이 결과의 ‘rowcount’를 반환합니다. |
  | [scalar](#sqlalchemy.engine.CursorResult.scalar)() | 첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다. |
  | [scalar_one](#sqlalchemy.engine.CursorResult.scalar_one)() | 정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다. |
  | [scalar_one_or_none](#sqlalchemy.engine.CursorResult.scalar_one_or_none)() | 정확히 하나의 스칼라 결과 또는 `None`을 반환합니다. |
  | [scalars](#sqlalchemy.engine.CursorResult.scalars)() | [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체를 반환합니다. |
  | [splice_horizontally](#sqlalchemy.engine.CursorResult.splice_horizontally)() | 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행을 다른 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행과 “수평으로 이어 붙인” 새 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다. |
  | [splice_vertically](#sqlalchemy.engine.CursorResult.splice_vertically)() | 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행을 다른 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행으로 “수직으로 이어 붙인”, 즉 “확장한” 새 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다. |
  | [supports_sane_multi_rowcount](#sqlalchemy.engine.CursorResult.supports_sane_multi_rowcount)() | 방언의 `supports_sane_multi_rowcount`를 반환합니다. |
  | [supports_sane_rowcount](#sqlalchemy.engine.CursorResult.supports_sane_rowcount)() | 방언의 `supports_sane_rowcount`를 반환합니다. |
  | [t](#sqlalchemy.engine.CursorResult.t) | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [tuples](#sqlalchemy.engine.CursorResult.tuples)() | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [unique](#sqlalchemy.engine.CursorResult.unique)() | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.engine.CursorResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)all() → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드

    모든 행을 시퀀스로 반환합니다.

    호출 후 결과 집합을 닫습니다. 이후의 호출은 빈 시퀀스를 반환합니다.

    버전 1.4에 추가.

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 시퀀스입니다.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - 큰 결과 집합을 Python에 완전히 불러오지 않고 스트리밍하는 방법.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)close() → None**
    이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 닫습니다.

    문 실행에 해당하는 기반 DBAPI 커서가 아직 존재하면 그 커서를 닫습니다. [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 사용 가능한 모든 행을 소진하면 DBAPI 커서가 자동으로 해제된다는 점에 유의하세요. [`CursorResult.close()`](#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close")는 아직 가져오기를 기다리는 행이 더 남아 있는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 버리는 경우를 제외하면 일반적으로 선택적인 메서드입니다.

    이 메서드가 호출된 뒤에는 더 이상 가져오기 메서드를 호출하는 것이 유효하지 않으며, 이후 사용하면 [`ResourceClosedError`](exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")가 발생합니다.

    더 보기

    [엔진과 연결 다루기](#connections-toplevel)

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)columns(col_expressions: _KeyIndexType*) → Self**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드

    각 행에서 반환해야 할 열을 설정합니다.

    이 메서드는 반환되는 열을 제한하거나 순서를 바꾸는 데 사용할 수 있습니다. 주어지는 표현식 리스트는 보통 일련의 정수나 문자열 키 이름입니다. 주어진 문 구성 요소에 해당하는 적절한 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체일 수도 있습니다.

    버전 2.0에서 변경: 1.4의 버그로 인해 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드에는 인덱스 하나만으로 메서드를 호출하면 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 산출하는 잘못된 동작이 있었습니다. 버전 2.0에서는 이 동작이 수정되어, 단일 인덱스로 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")를 호출하면 단일 열만 포함하는 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 계속 산출하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 만들어집니다.

    예를 들면 다음과 같습니다:

    ```python
    statement = select(table.c.x, table.c.y, table.c.z)
    result = connection.execute(statement)

    for z, y in result.columns("z", "y"):
        ...
    ```

    문 자체의 열 객체를 사용하는 예:

    ```python
    for z, y in result.columns(
        statement.selected_columns.c.z, statement.selected_columns.c.y
    ):
        ...
    ```

    버전 1.4에 추가.

    **매개변수:**
      ***col_expressions** – 반환할 열을 나타냅니다. 요소는 정수 행 인덱스, 문자열 열 이름, 또는 select 구성 요소에 해당하는 적절한 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체일 수 있습니다.

    **반환:**
      주어진 수정이 적용된 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)fetchall() → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.fetchall()`](#sqlalchemy.engine.Result.fetchall "sqlalchemy.engine.Result.fetchall") 메서드

    [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)fetchmany(*size: int | None = None*) → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany") 메서드

    여러 행을 가져옵니다.

    모든 행이 소진되면 빈 시퀀스를 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    행을 그룹으로 가져오려면 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드를 사용하세요.

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 시퀀스입니다.

    더 보기

    [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)fetchone() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.fetchone()`](#sqlalchemy.engine.Result.fetchone "sqlalchemy.engine.Result.fetchone") 메서드

    한 행을 가져옵니다.

    모든 행이 소진되면 None을 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    결과의 첫 번째 행만 가져오려면 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first") 메서드를 사용하세요. 모든 행을 반복하려면 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 직접 반복하세요.

    **반환:**
      필터가 적용되지 않았으면 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)first() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first") 메서드

    첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다.

    결과 집합을 닫고 남은 행을 버립니다.

    참고

    이 메서드는 기본적으로 한 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") 메서드를 사용하거나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")와 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")를 조합하세요.

    또한 레거시 ORM [`Query.first()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first") 메서드의 동작과 달리, 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 만들기 위해 호출된 SQL 쿼리에는 **제한(limit)이 적용되지 않습니다**. 행을 산출하기 전에 결과를 메모리에 버퍼링하는 DBAPI 드라이버의 경우, 모든 행이 Python 프로세스로 전송되고 첫 번째 행을 제외한 모든 행이 버려집니다.

    더 보기

    [ORM Query Unified with Core Select](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-unify-select)

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 또는 남은 행이 없으면 None입니다.

    더 보기

    [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar")

    [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)freeze() → [FrozenResult](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.result.FrozenResult")[Unpack[_Ts]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.freeze()`](#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드

    호출할 때 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 사본을 만드는 콜러블 객체를 반환합니다.

    반환되는 콜러블 객체는 [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")의 인스턴스입니다.

    이는 결과 집합 캐싱에 사용합니다. 이 메서드는 아직 소비되지 않은 결과에서 호출해야 하며, 메서드를 호출하면 결과가 완전히 소비됩니다. 캐시에서 [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 가져오면 몇 번이든 호출할 수 있으며, 호출할 때마다 저장된 행 집합에 대해 새 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 만듭니다.

    더 보기

    [문 다시 실행하기](../orm/session_events.md#do-orm-execute-re-executing) - ORM 안에서 결과 집합 캐시를 구현하는 사용 예.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)inserted_primary_key**
    방금 삽입한 행의 기본 키를 반환합니다.

    반환 값은 원본 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 기본 키 열이 구성된 순서대로 기본 키 값의 이름 있는 튜플을 나타내는 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체입니다.

    버전 1.4.8에서 변경: - the
    [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")
    value is now a named tuple via the [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") class,
    rather than a plain tuple.

    이 접근자는 [`Insert.returning()`](dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 명시적으로 지정하지 않은 단일 행 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소에만 적용됩니다. 여러 행 삽입에 대한 지원은 아직 대부분의 백엔드에서 사용할 수 없지만, [`CursorResult.inserted_primary_key_rows`](#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows") 접근자를 사용하여 접근합니다.

    server_default 절을 지정하거나 그 외 이유로 “autoincrement” 열로 인정되지 않는([`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 참고 사항 참고) 기본 키 열이면서 데이터베이스 측 기본값으로 생성된 열은, 백엔드가 “returning”을 지원하고 “암묵적 returning”이 활성화된 상태로 insert 문이 실행되지 않은 한 이 리스트에 `None`으로 나타난다는 점에 유의하세요.

    실행된 문이 컴파일된 표현식 구성 요소가 아니거나 insert() 구성 요소가 아니면 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)inserted_primary_key_rows**
    [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")의 값을 리스트에 담긴 행으로 반환합니다. 일부 방언은 여러 행 형식도 지원할 수 있습니다.

    참고

    아래에 나타낸 것처럼, 현재 SQLAlchemy 버전에서 이 접근자는 [psycopg2](../dialects/postgresql.md#postgresql-psycopg2) 방언을 사용할 때만 [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")가 이미 제공하는 것 이상으로 유용합니다. 향후 버전에서는 이 기능을 더 많은 방언으로 일반화하기를 희망합니다.

    이 접근자는 현재 [Psycopg2 빠른 실행 도우미](../dialects/postgresql.md#psycopg2-executemany-mode) 기능으로 구현된 기능을 제공하는 방언, 현재로서는 **psycopg2 방언만**을 지원하기 위해 추가되었습니다. 이 기능은 서버가 생성한 기본 키 값을 반환할 수 있는 동작을 유지하면서 여러 행을 한 번에 INSERT할 수 있게 합니다.

    - **psycopg2 방언이나 향후 릴리스에서 “fast executemany” 스타일 삽입을 지원할 수 있는 다른 방언을 사용할 때**: [`Connection.execute()`](#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 두 번째 인수로 행 리스트를 전달하면서 INSERT 문을 호출하면, 이 접근자는 행의 리스트를 제공하며 각 행은 INSERT된 각 행의 기본 키 값을 담습니다.
    - **아직 이 기능을 지원하지 않는 다른 모든 방언 / 백엔드를 사용할 때**: 이 접근자는 **단일 행 INSERT 문**에만 유용하며, 요소가 하나인 리스트 안에 [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")와 같은 정보를 반환합니다. INSERT할 행 리스트와 함께 INSERT 문을 실행하면 리스트는 문에서 삽입된 행마다 하나의 행을 담지만, 서버가 생성한 값에 대해서는 `None`을 담습니다.

    SQLAlchemy의 향후 릴리스에서는 psycopg2의 “빠른 실행 헬퍼” 기능을 다른 방언에도 맞도록 더 일반화하여, 이 접근자를 더 일반적으로 사용할 수 있게 할 것입니다.

    버전 1.4에 추가.

    더 보기

    [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)is_insert**
    이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 표현식 언어로 컴파일된 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소를 실행한 결과이면 True입니다.

    True이면, 문에 사용자가 정의한 “returning” 구성 요소가 포함되지 않았다고 가정할 때 [`inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트에 접근할 수 있음을 뜻합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)keys() → RMKeyView**
    *상속 원본*: `sqlalchemy.engine._WithKeys`의 `sqlalchemy.engine._WithKeys.keys` 메서드

    각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 뷰는 Python `in` 연산자를 사용하여 키 포함 여부를 검사할 수도 있으며, 뷰에 나타난 문자열 키뿐 아니라 열 객체 같은 대체 키도 검사합니다.

    버전 1.4에서 변경: 일반 리스트가 아니라 키 뷰 객체가 반환됩니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)last_inserted_params() → List[_MutableCoreSingleExecuteParams] | _MutableCoreSingleExecuteParams**
    이 실행에서 삽입된 매개변수의 컬렉션을 반환합니다.

    실행된 문이 컴파일된 표현식 구성 요소가 아니거나 insert() 구성 요소가 아니면 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)last_updated_params() → List[_MutableCoreSingleExecuteParams] | _MutableCoreSingleExecuteParams**
    이 실행에서 업데이트된 매개변수의 컬렉션을 반환합니다.

    실행된 문이 컴파일된 표현식 구성 요소가 아니거나 update() 구성 요소가 아니면 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)lastrow_has_defaults() → bool**
    기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `lastrow_has_defaults()`를 반환합니다.

    자세한 내용은 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")를 참고하세요.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)lastrowid**
    DBAPI 커서의 ‘lastrowid’ 접근자를 반환합니다.

    이는 DBAPI별 메서드이며, 이를 지원하는 백엔드에서 적절한 문에 대해서만 작동합니다. 동작은 백엔드 간에 일관되지 않습니다.

    insert() 표현식 구성 요소를 사용할 때는 보통 이 메서드를 사용할 필요가 없습니다. [`CursorResult.inserted_primary_key`](#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트가 데이터베이스 백엔드와 관계없이 새로 삽입된 행의 기본 키 값 튜플을 제공합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)mappings() → [MappingResult](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.result.MappingResult")**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.mappings()`](#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") 메서드

    반환되는 행에 매핑 필터를 적용하여 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")의 인스턴스를 반환합니다.

    이 필터를 적용하면 행을 가져올 때 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 대신 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체를 반환합니다.

    버전 1.4에 추가.

    **반환:**
      이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 참조하는 새 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 필터링 객체입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)merge(others: [Result](#sqlalchemy.engine.Result "sqlalchemy.engine.result.Result")[Unpack[Tuple[Any, ...]]]*) → [MergedResult](#sqlalchemy.engine.MergedResult "sqlalchemy.engine.result.MergedResult")[Unpack[Tuple[Any, ...]]]**
    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 다른 호환되는 결과 객체와 병합합니다.

    반환되는 객체는 [`MergedResult`](#sqlalchemy.engine.MergedResult "sqlalchemy.engine.MergedResult")의 인스턴스이며, 주어진 결과 객체들의 이터레이터로 구성됩니다.

    새 결과는 이 결과 객체의 메타데이터를 사용합니다. 이후의 결과 객체들은 동일한 결과 / 커서 메타데이터 집합에 대한 것이어야 하며, 그렇지 않으면 동작이 정의되지 않습니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)one() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one") 메서드

    정확히 한 행을 반환하거나 예외를 발생시킵니다.

    결과가 행을 반환하지 않으면 [`NoResultFound`](exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생하고, 여러 행이 반환될 상황이면 [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")가 발생합니다.

    참고

    이 메서드는 기본적으로 한 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`Result.scalar_one()`](#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") 메서드를 사용하거나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")와 [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")을 조합하세요.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")입니다.

    **예외 발생:**
      [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound"), [`NoResultFound`](exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")

    더 보기

    [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")

    [`Result.one_or_none()`](#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none")

    [`Result.scalar_one()`](#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)one_or_none() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.one_or_none()`](#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none") 메서드

    최대 하나의 결과를 반환하거나 예외를 발생시킵니다.

    결과에 행이 없으면 `None`을 반환합니다. 여러 행이 반환되면 [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")가 발생합니다.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row"), 또는 사용 가능한 행이 없으면 `None`입니다.

    **예외 발생:**
      [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")

    더 보기

    [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")

    [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)partitions(*size: int | None = None*) → Iterator[Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드

    주어진 크기의 행 하위 리스트를 반복합니다.

    각 리스트는 주어진 크기이며, 마지막으로 산출되는 리스트는 예외로 행의 수가 더 적을 수 있습니다. 빈 리스트는 산출되지 않습니다.

    이터레이터가 완전히 소비되면 결과 객체가 자동으로 닫힙니다.

    가능하면 드라이버가 결과를 미리 버퍼링하지 않아야 함을 나타내는 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하지 않는 한, 백엔드 드라이버는 보통 전체 결과를 미리 버퍼링한다는 점에 유의하세요. 모든 드라이버가 이 옵션을 지원하지는 않으며, 지원하지 않는 드라이버에서는 옵션이 조용히 무시됩니다.

    ORM을 사용할 때 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드는 보통 [yield_per 실행 옵션](../orm/queryguide/api.md#orm-queryguide-yield-per)과 함께 사용하면 메모리 관점에서 더 효과적입니다. 이 옵션은 가능하면 서버 측 커서를 사용하도록 DBAPI 드라이버에 지시하는 동시에, ORM 로딩 내부가 산출하기 전에 결과에서 한 번에 일정한 양의 ORM 객체만 만들도록 지시합니다.

    버전 1.4에 추가.

    **매개변수:**
      **size** – 산출되는 각 리스트에 존재할 최대 행 수를 나타냅니다. None이면 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드가 호출된 경우 그 메서드가 설정한 값을, 또는 이 점에서 동등한 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션이 설정한 값을 사용합니다. yield_per가 설정되지 않았으면 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")의 기본값을 사용하며, 이는 백엔드별로 다르고 잘 정의되지 않았을 수 있습니다.

    **반환:**
      리스트의 이터레이터

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results)

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)postfetch_cols() → [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None**
    기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `postfetch_cols()`를 반환합니다.

    자세한 내용은 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")를 참고하세요.

    실행된 문이 컴파일된 표현식 구성 요소가 아니거나 insert() 또는 update() 구성 요소가 아니면 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)prefetch_cols() → [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None**
    기반 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 `prefetch_cols()`를 반환합니다.

    자세한 내용은 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")를 참고하세요.

    실행된 문이 컴파일된 표현식 구성 요소가 아니거나 insert() 또는 update() 구성 요소가 아니면 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)returned_defaults**
    `ValuesBase.return_defaults()` 기능을 사용하여 가져온 기본 열의 값을 반환합니다.

    값은 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 인스턴스이며, `ValuesBase.return_defaults()`를 사용하지 않았거나 백엔드가 RETURNING을 지원하지 않으면 `None`입니다.

    더 보기

    `ValuesBase.return_defaults()`

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)returned_defaults_rows**
    `ValuesBase.return_defaults()` 기능을 사용하여 가져온 기본 열의 값을 각각 담은 행의 리스트를 반환합니다.

    반환 값은 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 리스트입니다.

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)returns_rows**
    이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 0개 이상의 행을 반환하면 True입니다.

    즉 [`CursorResult.fetchone()`](#sqlalchemy.engine.CursorResult.fetchone "sqlalchemy.engine.CursorResult.fetchone"), [`CursorResult.fetchmany()`](#sqlalchemy.engine.CursorResult.fetchmany "sqlalchemy.engine.CursorResult.fetchmany"), [`CursorResult.fetchall()`](#sqlalchemy.engine.CursorResult.fetchall "sqlalchemy.engine.CursorResult.fetchall") 메서드를 호출하는 것이 적법한지를 나타냅니다.

    전반적으로 [`CursorResult.returns_rows`](#sqlalchemy.engine.CursorResult.returns_rows "sqlalchemy.engine.CursorResult.returns_rows")의 값은 항상 DBAPI 커서에 결과 열의 존재를 나타내는 `.description` 어트리뷰트가 있었는지와 같은 의미여야 합니다. 행을 반환하는 문이 내보내졌다면 0개의 행을 반환하는 커서에도 여전히 `.description`이 있다는 점에 유의하세요.

    이 어트리뷰트는 SELECT 문에 대한 모든 결과와 RETURNING을 사용하는 DML 문 INSERT/UPDATE/DELETE에 대해 True여야 합니다. RETURNING을 사용하지 않은 INSERT/UPDATE/DELETE 문의 경우 값은 보통 False이지만, 방언별 예외가 있습니다. 예를 들어 MSSQL / pyodbc 방언을 사용할 때는 삽입된 기본 키 값을 가져오기 위해 SELECT가 인라인으로 내보내집니다.

    더 보기

    [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close")

    [`Result.closed`](#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed")

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)rowcount**
    이 결과의 ‘rowcount’를 반환합니다.

    ‘rowcount’의 주된 목적은 한 번(즉 단일 매개변수 집합에 대해) 실행된 UPDATE 문이나 DELETE 문의 WHERE 조건과 일치한 행의 수를 보고하는 것입니다. 그런 다음 데이터 무결성을 확인하는 수단으로 이를 업데이트하거나 삭제할 것으로 예상되는 행의 수와 비교할 수 있습니다.

    커서가 닫힌 뒤에는 이 값을 제공하지 않는 DBAPI를 지원하기 위해, 이 어트리뷰트는 커서가 닫히기 전에 DBAPI의 `cursor.rowcount` 어트리뷰트에서 옮겨집니다. 일부 DBAPI는 INSERT 문과 SELECT 문 같은 다른 종류의 문에 대해서도 의미 있는 값을 제공할 수 있습니다. 이런 문의 `cursor.rowcount`를 가져오려면 [`Connection.execution_options.preserve_rowcount`](#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 True로 설정하세요. 그러면 문의 종류와 관계없이, 결과가 반환되거나 커서가 닫히기 전에 `cursor.rowcount` 값이 무조건 메모이제이션됩니다.

    DBAPI가 특정 종류의 문이나 실행에 대해 rowcount를 지원하지 않는 경우, 반환되는 값은 `-1`이며, 이는 DBAPI에서 직접 전달되고 [**PEP 249**](https://peps.python.org/pep-0249/)의 일부입니다. 다만 모든 DBAPI는 단일 매개변수 집합의 UPDATE 문과 DELETE 문에 대해 rowcount를 지원해야 합니다.

    참고

    [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")에 관한 참고 사항:

    - 이 어트리뷰트는 *일치한* 행의 수를 반환하며, 이는 실제로 *수정된* 행의 수와 반드시 같지는 않습니다. 예를 들어 주어진 SET 값이 행에 이미 있는 값과 같으면 UPDATE 문은 그 행에 실질적인 변화를 주지 않을 수 있습니다. 그러한 행은 일치하지만 수정되지는 않습니다. MySQL처럼 두 스타일을 모두 제공하는 백엔드에서는 모든 경우에 일치 횟수를 반환하도록 rowcount가 구성됩니다.
    - 기본적인 경우 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")는 UPDATE 문이나 DELETE 문과 함께, 그리고 단일 매개변수 집합을 사용할 때*만* 유용합니다. 다른 종류의 문에 대해서는 [`Connection.execution_options.preserve_rowcount`](#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하지 않는 한 SQLAlchemy가 값을 미리 메모이제이션하려고 시도하지 않습니다. [**PEP 249**](https://peps.python.org/pep-0249/)와 달리 많은 DBAPI는 UPDATE나 DELETE가 아닌 문, 특히 완전히 미리 버퍼링되지 않은 행이 반환되는 경우에 rowcount 값을 지원하지 않는다는 점에 유의하세요. 특정 종류의 문에 대해 rowcount를 지원하지 않는 DBAPI는 그런 문에 대해 값 `-1`을 반환해야 합니다.
    - 여러 매개변수 집합으로 단일 문을 실행할 때(즉 [executemany](../glossary.md#term-executemany)) [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")는 의미가 없을 수 있습니다. 대부분의 DBAPI는 여러 매개변수 집합에 걸쳐 “rowcount” 값을 합산하지 않으며, 접근하면 `-1`을 반환합니다.
    - SQLAlchemy의 [INSERT 문의 “Insert Many Values” 동작](#engine-insertmanyvalues) 기능은 [`Connection.execution_options.preserve_rowcount`](#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 True로 설정하면 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 올바르게 채우는 것을 지원합니다.
    - RETURNING을 사용하는 문은 rowcount를 지원하지 않고 대신 `-1` 값을 반환할 수 있습니다.

    더 보기

    [UPDATE, DELETE에서 영향을 받은 행 수 얻기](../tutorial/data_update.md#tutorial-update-delete-rowcount) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

    [`Connection.execution_options.preserve_rowcount`](#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)scalar() → _T | None**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") 메서드

    첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다.

    가져올 행이 없으면 `None`을 반환합니다.

    추가 행이 남아 있는지 검사하는 검증은 수행하지 않습니다.

    이 메서드를 호출한 뒤 객체는 완전히 닫힙니다. 예를 들어 [`CursorResult.close()`](#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close") 메서드가 호출된 상태가 됩니다.

    **반환:**
      Python 스칼라 값, 또는 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)scalar_one() → _T**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.scalar_one()`](#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") 메서드

    정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다.

    이는 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 호출한 다음 [`ScalarResult.one()`](#sqlalchemy.engine.ScalarResult.one "sqlalchemy.engine.ScalarResult.one")을 호출하는 것과 동등합니다.

    더 보기

    [`ScalarResult.one()`](#sqlalchemy.engine.ScalarResult.one "sqlalchemy.engine.ScalarResult.one")

    [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)scalar_one_or_none() → _T | None**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.scalar_one_or_none()`](#sqlalchemy.engine.Result.scalar_one_or_none "sqlalchemy.engine.Result.scalar_one_or_none") 메서드

    정확히 하나의 스칼라 결과 또는 `None`을 반환합니다.

    이는 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 호출한 다음 [`ScalarResult.one_or_none()`](#sqlalchemy.engine.ScalarResult.one_or_none "sqlalchemy.engine.ScalarResult.one_or_none")을 호출하는 것과 동등합니다.

    더 보기

    [`ScalarResult.one_or_none()`](#sqlalchemy.engine.ScalarResult.one_or_none "sqlalchemy.engine.ScalarResult.one_or_none")

    [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)scalars(*index: _KeyIndexType = 0*) → [ScalarResult](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> result = conn.execute(text("select int_id from table"))
    >>> result.scalars().all()
    [1, 2, 3]
    ```

    [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체에서 결과를 가져오면, [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환했을 단일 열 행이 그 열의 값으로 대신 반환됩니다.

    버전 1.4에 추가.

    **매개변수:**
      **index** – 각 행에서 가져올 열을 나타내는 정수나 행 키이며, 기본값은 첫 번째 열을 나타내는 `0`입니다.

    **반환:**
      이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 참조하는 새 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체입니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)splice_horizontally(*other: [CursorResult](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.cursor.CursorResult")[Any]*) → Self**
    이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행을 다른 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행과 “수평으로 이어 붙인” 새 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다.

    팁

    이 메서드는 SQLAlchemy ORM을 위한 것이며 일반적인 사용을 의도하지 않습니다.

    “수평으로 이어 붙인다”는 것은 첫 번째 결과 집합과 두 번째 결과 집합의 각 행에 대해 두 행을 연결한 새 행을 만들고, 이것이 새로운 행이 된다는 뜻입니다. 들어오는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")는 행의 수가 동일해야 합니다. 결과 행은 결과에서의 위치를 기준으로 이어 붙이므로, 보통 두 결과 집합이 같은 정렬 순서에서 나올 것도 기대합니다.

    여기서 예상하는 사용 사례는 서로 다른 테이블에 대한 여러 INSERT..RETURNING 문(반드시 정렬되어야 함)이 그 두 테이블의 JOIN처럼 보이는 단일 결과를 만들 수 있게 하는 것입니다.

    예를 들면 다음과 같습니다:

    ```python
    r1 = connection.execute(
        users.insert().returning(
            users.c.user_name, users.c.user_id, sort_by_parameter_order=True
        ),
        user_values,
    )

    r2 = connection.execute(
        addresses.insert().returning(
            addresses.c.address_id,
            addresses.c.address,
            addresses.c.user_id,
            sort_by_parameter_order=True,
        ),
        address_values,
    )

    rows = r1.splice_horizontally(r2).all()
    assert rows == [
        ("john", 1, 1, "foo@bar.com", 1),
        ("jack", 2, 2, "bar@bat.com", 2),
    ]
    ```

    버전 2.0에 추가.

    더 보기

    [`CursorResult.splice_vertically()`](#sqlalchemy.engine.CursorResult.splice_vertically "sqlalchemy.engine.CursorResult.splice_vertically")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)splice_vertically(*other: [CursorResult](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.cursor.CursorResult")[Any]*) → Self**
    이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행을 다른 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행으로 “수직으로 이어 붙인”, 즉 “확장한” 새 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환합니다.

    팁

    이 메서드는 SQLAlchemy ORM을 위한 것이며 일반적인 사용을 의도하지 않습니다.

    “수직으로 이어 붙인다”는 것은 주어진 결과의 행을 이 커서 결과의 행 뒤에 추가한다는 뜻입니다. 들어오는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 행은 이 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에 있는 것과 동일한 열 목록을 동일한 순서로 나타내야 합니다.

    버전 2.0에 추가.

    더 보기

    [`CursorResult.splice_horizontally()`](#sqlalchemy.engine.CursorResult.splice_horizontally "sqlalchemy.engine.CursorResult.splice_horizontally")

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)supports_sane_multi_rowcount() → bool**
    방언의 `supports_sane_multi_rowcount`를 반환합니다.

    배경 설명은 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 참고하세요.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)supports_sane_rowcount() → bool**
    방언의 `supports_sane_rowcount`를 반환합니다.

    배경 설명은 [`CursorResult.rowcount`](#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 참고하세요.

  ***attribute* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)t**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") 어트리뷰트

    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") 메서드는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") 어트리뷰트는 [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드 호출의 동의어입니다.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)tuples() → [TupleResult](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.result.TupleResult")[Tuple[Unpack[_Ts]]]**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드

    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    이 메서드는 런타임에 같은 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환하지만, [`TupleResult`](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.TupleResult") 객체를 반환하는 것으로 어노테이션되어 있어 행이 아니라 타입이 지정된 일반 `Tuple` 인스턴스가 반환됨을 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 도구에 알립니다. 이를 통해 호출된 문 자체에 타이핑 정보가 포함된 경우 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 튜플 언패킹과 `__getitem__` 접근에 타입을 지정할 수 있습니다.

    버전 2.0에 추가.

    **반환:**
      타이핑 시점의 [`TupleResult`](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.TupleResult") 타입입니다.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") - 더 짧은 동의어

    [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t") - [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 버전

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)unique(*strategy: Callable[[Any], Any] | None = None*) → Self**
    *상속 원본*: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드

    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환하는 객체에 고유 필터링을 적용합니다.

    이 필터를 인수 없이 적용하면 반환되는 행이나 객체는 각 행이 고유하게 반환되도록 필터링됩니다. 이 고유성을 결정하는 데 사용하는 알고리즘은 기본적으로 전체 튜플의 Python 해싱 식별성입니다. 경우에 따라 특화된 엔티티별 해싱 체계를 사용할 수 있습니다. 예를 들어 ORM을 사용할 때는 반환되는 객체의 기본 키 식별성을 기준으로 작동하는 체계가 적용됩니다.

    고유 필터는 **다른 모든 필터 이후에** 적용됩니다. 즉 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 같은 메서드를 사용하여 반환되는 열을 좁혔다면, 고유화는 **반환되는 열에만** 적용됩니다. 이는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 이 메서드들을 호출한 순서와 관계없이 일어납니다.

    고유 필터는 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")와 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 같은 메서드에 사용되는 계산 방식도 변경합니다. [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 사용할 때 이 메서드들은 고유화가 적용된 뒤에 요청된 수의 행이나 객체를 계속 산출합니다. 그러나 이는 필연적으로 기반 커서나 데이터 소스의 버퍼링 동작에 영향을 주므로, 요청된 크기의 고유한 컬렉션을 제공하는 데 충분한 객체를 모으려면 기반에서 `cursor.fetchmany()`를 여러 번 호출해야 할 수 있습니다.

    **매개변수:**
      **strategy** – 반복되는 행이나 객체에 적용될 콜러블로, 행의 고유한 값을 나타내는 객체를 반환해야 합니다. 이 식별성을 저장하는 데 Python `set()`을 사용합니다. 전달하지 않으면 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 원천이 구성했을 수 있는 기본 고유성 전략을 사용합니다.

  ***method* [`sqlalchemy.engine.CursorResult.`](#sqlalchemy.engine.CursorResult)yield_per(*num: int*) → Self**
    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    이는 결과 객체를 반복하거나 한 번에 한 행을 반환하는 [`Result.fetchone()`](#sqlalchemy.engine.Result.fetchone "sqlalchemy.engine.Result.fetchone") 같은 메서드를 사용할 때 결과의 기반 동작에 영향을 줍니다. 기반 커서나 다른 데이터 소스의 데이터는 이만큼의 행까지 메모리에 버퍼링되며, 버퍼링된 컬렉션은 한 번에 한 행씩, 또는 요청된 수만큼의 행으로 산출됩니다. 버퍼가 비워질 때마다 이만큼의 행으로, 또는 남은 행이 더 적으면 남은 만큼의 행으로 다시 채워집니다.

    [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드는 일반적으로 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 함께 사용합니다. 이 옵션은 DBAPI가 기본 작동 모드와 별도로 특정 “서버 측 커서” 모드를 지원하는 경우, 사용 중인 데이터베이스 방언이 서버 측 커서를 사용할 수 있게 합니다.

    팁

    서버 측 커서의 사용을 보장하도록 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")를 설정하는 동시에, 고정된 행 버퍼 크기를 한꺼번에 설정하도록 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 자동으로 호출하는 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션의 사용을 고려하세요.

    [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션은 ORM 작업에 사용할 수 있으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 중심의 사용은 [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per)에서 설명합니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 함께 작동하는 Core 전용 버전은 SQLAlchemy 1.4.40에서 새로 도입되었습니다.

    버전 1.4에 추가.

    **매개변수:**
      **num** – 버퍼가 다시 채워질 때마다 가져올 행의 수입니다. 1보다 작은 값으로 설정하면 다음 버퍼에 모든 행을 가져옵니다.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.FilterResult**
  *상속 원본*: `sqlalchemy.engine.ResultInternal`

  딕셔너리나 스칼라 객체처럼 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아닌 객체를 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다.

  [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")는 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult"), [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult"), `AsyncResult`를 포함한 추가 결과 API의 공통 기반입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.FilterResult.close)() | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다. |
  | [closed](#sqlalchemy.engine.FilterResult.closed) | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다. |
  | [yield_per](#sqlalchemy.engine.FilterResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.FilterResult.`](#sqlalchemy.engine.FilterResult)close() → None**
    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다.

    버전 1.4.43에 추가.

  ***attribute* [`sqlalchemy.engine.FilterResult.`](#sqlalchemy.engine.FilterResult)closed**
    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다.

    이는 [`Result.closed`](#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed") 어트리뷰트의 직접적인 프록시입니다. 자세한 내용은 그 어트리뷰트를 참고하세요.

  ***method* [`sqlalchemy.engine.FilterResult.`](#sqlalchemy.engine.FilterResult)yield_per(*num: int*) → Self**
    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.FrozenResult**
  *상속 원본*: `typing.Generic`

  캐싱에 적합한 “동결된” 상태의 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 나타냅니다.

  [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult") 객체는 모든 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 [`Result.freeze()`](#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드에서 반환됩니다.

  [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 콜러블로 호출할 때마다 고정된 데이터 집합에서 새로운 이터러블 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 생성됩니다:

  ```python
  result = connection.execute(query)

  frozen = result.freeze()

  unfrozen_result_one = frozen()

  for row in unfrozen_result_one:
      print(row)

  unfrozen_result_two = frozen()
  rows = unfrozen_result_two.all()

  # ... etc
  ```

  버전 1.4에 추가.

  더 보기

  [문 다시 실행하기](../orm/session_events.md#do-orm-execute-re-executing) - ORM 안에서 결과 집합 캐시를 구현하는 사용 예.

  `merge_frozen_result()` - 동결된 결과를 다시 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 병합하는 ORM 함수.

***class* sqlalchemy.engine.IteratorResult**
  *상속 원본*: [`sqlalchemy.engine.Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체나 이와 비슷한 행 형태의 데이터를 산출하는 Python 이터레이터에서 데이터를 가져오는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [closed](#sqlalchemy.engine.IteratorResult.closed) | 이 [`IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다. |

  ***attribute* [`sqlalchemy.engine.IteratorResult.`](#sqlalchemy.engine.IteratorResult)closed**
    이 [`IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다.

    [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 **약하게 닫히기만** 했다면 이 어트리뷰트는 True가 **아닙니다**. “약한 닫기”는 예를 들어 RETURNING 없는 DML 전용 문에 대해 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환되거나 모든 결과 행을 가져왔을 때 일어나는 닫기 방식입니다.

    더 보기

    [`CursorResult.returns_rows`](#sqlalchemy.engine.CursorResult.returns_rows "sqlalchemy.engine.CursorResult.returns_rows") - 결과가 0개 이상의 행을 반환할 수 있는 결과인지를 나타내는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 전용 어트리뷰트

***class* sqlalchemy.engine.MergedResult**
  *상속 원본*: [`sqlalchemy.engine.IteratorResult`](#sqlalchemy.engine.IteratorResult "sqlalchemy.engine.IteratorResult")

  임의 개수의 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 병합한 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다.

  [`Result.merge()`](#sqlalchemy.engine.Result.merge "sqlalchemy.engine.Result.merge") 메서드가 반환합니다.

  버전 1.4에 추가.

***class* sqlalchemy.engine.Result**
  *상속 원본*: `sqlalchemy.engine._WithKeys`, `sqlalchemy.engine.ResultInternal`

  데이터베이스 결과의 집합을 나타냅니다.

  버전 1.4에 추가: [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 SQLAlchemy Core와 SQLAlchemy ORM을 위한 완전히 새로워진 사용 모델과 호출 파사드를 제공합니다. Core에서는 이전의 `ResultProxy` 인터페이스를 대체하는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체의 기반이 됩니다. ORM을 사용할 때는 보통 [`ChunkedIteratorResult`](#sqlalchemy.engine.ChunkedIteratorResult "sqlalchemy.engine.ChunkedIteratorResult")라는 더 높은 수준의 객체를 사용합니다.

  참고

  SQLAlchemy 1.4 이상에서 이 객체는 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")가 반환하는 ORM 결과에 사용되며, ORM 매핑 객체의 인스턴스를 개별적으로 또는 튜플과 비슷한 행 안에서 산출할 수 있습니다. 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체와 달리 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 인스턴스나 행의 중복을 자동으로 제거하지 않는다는 점에 유의하세요. Python 안에서 인스턴스나 행의 중복을 제거하려면 [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 수정자 메서드를 사용하세요.

  더 보기

  [행 가져오기](../tutorial/dbapi_transactions.md#tutorial-fetching-rows) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md)에 있음

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.engine.Result.all)() | 모든 행을 시퀀스로 반환합니다. |
  | [close](#sqlalchemy.engine.Result.close)() | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 강하게 닫습니다. |
  | [closed](#sqlalchemy.engine.Result.closed) | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다. |
  | [columns](#sqlalchemy.engine.Result.columns)() | 각 행에서 반환해야 할 열을 설정합니다. |
  | [fetchall](#sqlalchemy.engine.Result.fetchall)() | [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.engine.Result.fetchmany)() | 여러 행을 가져옵니다. |
  | [fetchone](#sqlalchemy.engine.Result.fetchone)() | 한 행을 가져옵니다. |
  | [first](#sqlalchemy.engine.Result.first)() | 첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다. |
  | [freeze](#sqlalchemy.engine.Result.freeze)() | 호출할 때 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 사본을 만드는 콜러블 객체를 반환합니다. |
  | [keys](#sqlalchemy.engine.Result.keys)() | 각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다. |
  | [mappings](#sqlalchemy.engine.Result.mappings)() | 반환되는 행에 매핑 필터를 적용하여 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")의 인스턴스를 반환합니다. |
  | [merge](#sqlalchemy.engine.Result.merge)() | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 다른 호환되는 결과 객체와 병합합니다. |
  | [one](#sqlalchemy.engine.Result.one)() | 정확히 한 행을 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.engine.Result.one_or_none)() | 최대 하나의 결과를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.engine.Result.partitions)() | 주어진 크기의 행 하위 리스트를 반복합니다. |
  | [scalar](#sqlalchemy.engine.Result.scalar)() | 첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다. |
  | [scalar_one](#sqlalchemy.engine.Result.scalar_one)() | 정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다. |
  | [scalar_one_or_none](#sqlalchemy.engine.Result.scalar_one_or_none)() | 정확히 하나의 스칼라 결과 또는 `None`을 반환합니다. |
  | [scalars](#sqlalchemy.engine.Result.scalars)() | [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체를 반환합니다. |
  | [t](#sqlalchemy.engine.Result.t) | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [tuples](#sqlalchemy.engine.Result.tuples)() | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [unique](#sqlalchemy.engine.Result.unique)() | 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.engine.Result.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)all() → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    모든 행을 시퀀스로 반환합니다.

    호출 후 결과 집합을 닫습니다. 이후의 호출은 빈 시퀀스를 반환합니다.

    버전 1.4에 추가.

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 시퀀스입니다.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - 큰 결과 집합을 Python에 완전히 불러오지 않고 스트리밍하는 방법.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)close() → None**
    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 강하게 닫습니다.

    이 메서드의 동작은 구현에 따라 다르며 기본적으로 구현되어 있지 않습니다. 이 메서드는 일반적으로 결과 객체가 사용하는 리소스를 종료해야 하며, 이후의 모든 반복이나 행 가져오기에서 [`ResourceClosedError`](exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")가 발생하게 해야 합니다.

    버전 1.4.27에 추가: - `.close()` was previously not generally
    available for all [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") classes, instead only
    being available on the [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") returned for
    Core statement executions. As most other result objects, namely the
    ones used by the ORM, are proxying a [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")
    in any case, this allows the underlying cursor result to be closed
    from the outside facade for the case when the ORM query is using
    the `yield_per` execution option where it does not immediately
    exhaust and autoclose the database cursor.

  ***attribute* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)closed**
    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다.

    [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 **약하게 닫히기만** 했다면 이 어트리뷰트는 True가 **아닙니다**. “약한 닫기”는 예를 들어 RETURNING 없는 DML 전용 문에 대해 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환되거나 모든 결과 행을 가져왔을 때 일어나는 닫기 방식입니다.

    더 보기

    [`CursorResult.returns_rows`](#sqlalchemy.engine.CursorResult.returns_rows "sqlalchemy.engine.CursorResult.returns_rows") - 결과가 0개 이상의 행을 반환할 수 있는 결과인지를 나타내는 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 전용 어트리뷰트

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)columns(col_expressions: _KeyIndexType*) → Self**
    각 행에서 반환해야 할 열을 설정합니다.

    이 메서드는 반환되는 열을 제한하거나 순서를 바꾸는 데 사용할 수 있습니다. 주어지는 표현식 리스트는 보통 일련의 정수나 문자열 키 이름입니다. 주어진 문 구성 요소에 해당하는 적절한 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체일 수도 있습니다.

    버전 2.0에서 변경: 1.4의 버그로 인해 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드에는 인덱스 하나만으로 메서드를 호출하면 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 산출하는 잘못된 동작이 있었습니다. 버전 2.0에서는 이 동작이 수정되어, 단일 인덱스로 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")를 호출하면 단일 열만 포함하는 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 계속 산출하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 만들어집니다.

    예를 들면 다음과 같습니다:

    ```python
    statement = select(table.c.x, table.c.y, table.c.z)
    result = connection.execute(statement)

    for z, y in result.columns("z", "y"):
        ...
    ```

    문 자체의 열 객체를 사용하는 예:

    ```python
    for z, y in result.columns(
        statement.selected_columns.c.z, statement.selected_columns.c.y
    ):
        ...
    ```

    버전 1.4에 추가.

    **매개변수:**
      ***col_expressions** – 반환할 열을 나타냅니다. 요소는 정수 행 인덱스, 문자열 열 이름, 또는 select 구성 요소에 해당하는 적절한 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체일 수 있습니다.

    **반환:**
      주어진 수정이 적용된 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)fetchall() → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)fetchmany(*size: int | None = None*) → Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    여러 행을 가져옵니다.

    모든 행이 소진되면 빈 시퀀스를 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    행을 그룹으로 가져오려면 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드를 사용하세요.

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 시퀀스입니다.

    더 보기

    [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)fetchone() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    한 행을 가져옵니다.

    모든 행이 소진되면 None을 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    결과의 첫 번째 행만 가져오려면 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first") 메서드를 사용하세요. 모든 행을 반복하려면 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 직접 반복하세요.

    **반환:**
      필터가 적용되지 않았으면 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)first() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다.

    결과 집합을 닫고 남은 행을 버립니다.

    참고

    이 메서드는 기본적으로 한 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") 메서드를 사용하거나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")와 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")를 조합하세요.

    또한 레거시 ORM [`Query.first()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first") 메서드의 동작과 달리, 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 만들기 위해 호출된 SQL 쿼리에는 **제한(limit)이 적용되지 않습니다**. 행을 산출하기 전에 결과를 메모리에 버퍼링하는 DBAPI 드라이버의 경우, 모든 행이 Python 프로세스로 전송되고 첫 번째 행을 제외한 모든 행이 버려집니다.

    더 보기

    [ORM Query Unified with Core Select](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-unify-select)

    **반환:**
      [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 또는 남은 행이 없으면 None입니다.

    더 보기

    [`Result.scalar()`](#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar")

    [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)freeze() → [FrozenResult](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.result.FrozenResult")[Unpack[_Ts]]**
    호출할 때 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 사본을 만드는 콜러블 객체를 반환합니다.

    반환되는 콜러블 객체는 [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")의 인스턴스입니다.

    이는 결과 집합 캐싱에 사용합니다. 이 메서드는 아직 소비되지 않은 결과에서 호출해야 하며, 메서드를 호출하면 결과가 완전히 소비됩니다. 캐시에서 [`FrozenResult`](#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 가져오면 몇 번이든 호출할 수 있으며, 호출할 때마다 저장된 행 집합에 대해 새 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 만듭니다.

    더 보기

    [문 다시 실행하기](../orm/session_events.md#do-orm-execute-re-executing) - ORM 안에서 결과 집합 캐시를 구현하는 사용 예.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)keys() → RMKeyView**
    *상속 원본*: `sqlalchemy.engine._WithKeys`의 `sqlalchemy.engine._WithKeys.keys` 메서드

    각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 뷰는 Python `in` 연산자를 사용하여 키 포함 여부를 검사할 수도 있으며, 뷰에 나타난 문자열 키뿐 아니라 열 객체 같은 대체 키도 검사합니다.

    버전 1.4에서 변경: 일반 리스트가 아니라 키 뷰 객체가 반환됩니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)mappings() → [MappingResult](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.result.MappingResult")**
    반환되는 행에 매핑 필터를 적용하여 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")의 인스턴스를 반환합니다.

    이 필터를 적용하면 행을 가져올 때 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 대신 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체를 반환합니다.

    버전 1.4에 추가.

    **반환:**
      이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 참조하는 새 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 필터링 객체입니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)merge(others: [Result](#sqlalchemy.engine.Result "sqlalchemy.engine.result.Result")[Unpack[Tuple[Any, ...]]]*) → [MergedResult](#sqlalchemy.engine.MergedResult "sqlalchemy.engine.result.MergedResult")[Unpack[Tuple[Any, ...]]]**
    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 다른 호환되는 결과 객체와 병합합니다.

    반환되는 객체는 [`MergedResult`](#sqlalchemy.engine.MergedResult "sqlalchemy.engine.MergedResult")의 인스턴스이며, 주어진 결과 객체들의 이터레이터로 구성됩니다.

    새 결과는 이 결과 객체의 메타데이터를 사용합니다. 이후의 결과 객체들은 동일한 결과 / 커서 메타데이터 집합에 대한 것이어야 하며, 그렇지 않으면 동작이 정의되지 않습니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)one() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]**
    정확히 한 행을 반환하거나 예외를 발생시킵니다.

    결과가 행을 반환하지 않으면 [`NoResultFound`](exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생하고, 여러 행이 반환될 상황이면 [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")가 발생합니다.

    참고

    이 메서드는 기본적으로 한 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`Result.scalar_one()`](#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") 메서드를 사용하거나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")와 [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")을 조합하세요.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")입니다.

    **예외 발생:**
      [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound"), [`NoResultFound`](exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")

    더 보기

    [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")

    [`Result.one_or_none()`](#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none")

    [`Result.scalar_one()`](#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)one_or_none() → [Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    최대 하나의 결과를 반환하거나 예외를 발생시킵니다.

    결과에 행이 없으면 `None`을 반환합니다. 여러 행이 반환되면 [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")가 발생합니다.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row"), 또는 사용 가능한 행이 없으면 `None`입니다.

    **예외 발생:**
      [`MultipleResultsFound`](exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")

    더 보기

    [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")

    [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)partitions(*size: int | None = None*) → Iterator[Sequence[[Row](#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]]**
    주어진 크기의 행 하위 리스트를 반복합니다.

    각 리스트는 주어진 크기이며, 마지막으로 산출되는 리스트는 예외로 행의 수가 더 적을 수 있습니다. 빈 리스트는 산출되지 않습니다.

    이터레이터가 완전히 소비되면 결과 객체가 자동으로 닫힙니다.

    가능하면 드라이버가 결과를 미리 버퍼링하지 않아야 함을 나타내는 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용하지 않는 한, 백엔드 드라이버는 보통 전체 결과를 미리 버퍼링한다는 점에 유의하세요. 모든 드라이버가 이 옵션을 지원하지는 않으며, 지원하지 않는 드라이버에서는 옵션이 조용히 무시됩니다.

    ORM을 사용할 때 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드는 보통 [yield_per 실행 옵션](../orm/queryguide/api.md#orm-queryguide-yield-per)과 함께 사용하면 메모리 관점에서 더 효과적입니다. 이 옵션은 가능하면 서버 측 커서를 사용하도록 DBAPI 드라이버에 지시하는 동시에, ORM 로딩 내부가 산출하기 전에 결과에서 한 번에 일정한 양의 ORM 객체만 만들도록 지시합니다.

    버전 1.4에 추가.

    **매개변수:**
      **size** – 산출되는 각 리스트에 존재할 최대 행 수를 나타냅니다. None이면 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드가 호출된 경우 그 메서드가 설정한 값을, 또는 이 점에서 동등한 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션이 설정한 값을 사용합니다. yield_per가 설정되지 않았으면 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")의 기본값을 사용하며, 이는 백엔드별로 다르고 잘 정의되지 않았을 수 있습니다.

    **반환:**
      리스트의 이터레이터

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results)

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)scalar() → _T | None**
    첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다.

    가져올 행이 없으면 `None`을 반환합니다.

    추가 행이 남아 있는지 검사하는 검증은 수행하지 않습니다.

    이 메서드를 호출한 뒤 객체는 완전히 닫힙니다. 예를 들어 [`CursorResult.close()`](#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close") 메서드가 호출된 상태가 됩니다.

    **반환:**
      Python 스칼라 값, 또는 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)scalar_one() → _T**
    정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다.

    이는 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 호출한 다음 [`ScalarResult.one()`](#sqlalchemy.engine.ScalarResult.one "sqlalchemy.engine.ScalarResult.one")을 호출하는 것과 동등합니다.

    더 보기

    [`ScalarResult.one()`](#sqlalchemy.engine.ScalarResult.one "sqlalchemy.engine.ScalarResult.one")

    [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)scalar_one_or_none() → _T | None**
    정확히 하나의 스칼라 결과 또는 `None`을 반환합니다.

    이는 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 호출한 다음 [`ScalarResult.one_or_none()`](#sqlalchemy.engine.ScalarResult.one_or_none "sqlalchemy.engine.ScalarResult.one_or_none")을 호출하는 것과 동등합니다.

    더 보기

    [`ScalarResult.one_or_none()`](#sqlalchemy.engine.ScalarResult.one_or_none "sqlalchemy.engine.ScalarResult.one_or_none")

    [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)scalars(*index: _KeyIndexType = 0*) → [ScalarResult](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> result = conn.execute(text("select int_id from table"))
    >>> result.scalars().all()
    [1, 2, 3]
    ```

    [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체에서 결과를 가져오면, [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환했을 단일 열 행이 그 열의 값으로 대신 반환됩니다.

    버전 1.4에 추가.

    **매개변수:**
      **index** – 각 행에서 가져올 열을 나타내는 정수나 행 키이며, 기본값은 첫 번째 열을 나타내는 `0`입니다.

    **반환:**
      이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 참조하는 새 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체입니다.

  ***attribute* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)t**
    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") 메서드는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") 어트리뷰트는 [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드 호출의 동의어입니다.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)tuples() → [TupleResult](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.result.TupleResult")[Tuple[Unpack[_Ts]]]**
    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples") 메서드는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    이 메서드는 런타임에 같은 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환하지만, [`TupleResult`](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.TupleResult") 객체를 반환하는 것으로 어노테이션되어 있어 행이 아니라 타입이 지정된 일반 `Tuple` 인스턴스가 반환됨을 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 도구에 알립니다. 이를 통해 호출된 문 자체에 타이핑 정보가 포함된 경우 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 튜플 언패킹과 `__getitem__` 접근에 타입을 지정할 수 있습니다.

    버전 2.0에 추가.

    **반환:**
      타이핑 시점의 [`TupleResult`](#sqlalchemy.engine.TupleResult "sqlalchemy.engine.TupleResult") 타입입니다.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t") - 더 짧은 동의어

    [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t") - [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 버전

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)unique(*strategy: Callable[[Any], Any] | None = None*) → Self**
    이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환하는 객체에 고유 필터링을 적용합니다.

    이 필터를 인수 없이 적용하면 반환되는 행이나 객체는 각 행이 고유하게 반환되도록 필터링됩니다. 이 고유성을 결정하는 데 사용하는 알고리즘은 기본적으로 전체 튜플의 Python 해싱 식별성입니다. 경우에 따라 특화된 엔티티별 해싱 체계를 사용할 수 있습니다. 예를 들어 ORM을 사용할 때는 반환되는 객체의 기본 키 식별성을 기준으로 작동하는 체계가 적용됩니다.

    고유 필터는 **다른 모든 필터 이후에** 적용됩니다. 즉 [`Result.columns()`](#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")나 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 같은 메서드를 사용하여 반환되는 열을 좁혔다면, 고유화는 **반환되는 열에만** 적용됩니다. 이는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 이 메서드들을 호출한 순서와 관계없이 일어납니다.

    고유 필터는 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")와 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 같은 메서드에 사용되는 계산 방식도 변경합니다. [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 사용할 때 이 메서드들은 고유화가 적용된 뒤에 요청된 수의 행이나 객체를 계속 산출합니다. 그러나 이는 필연적으로 기반 커서나 데이터 소스의 버퍼링 동작에 영향을 주므로, 요청된 크기의 고유한 컬렉션을 제공하는 데 충분한 객체를 모으려면 기반에서 `cursor.fetchmany()`를 여러 번 호출해야 할 수 있습니다.

    **매개변수:**
      **strategy** – 반복되는 행이나 객체에 적용될 콜러블로, 행의 고유한 값을 나타내는 객체를 반환해야 합니다. 이 식별성을 저장하는 데 Python `set()`을 사용합니다. 전달하지 않으면 이 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 원천이 구성했을 수 있는 기본 고유성 전략을 사용합니다.

  ***method* [`sqlalchemy.engine.Result.`](#sqlalchemy.engine.Result)yield_per(*num: int*) → Self**
    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    이는 결과 객체를 반복하거나 한 번에 한 행을 반환하는 [`Result.fetchone()`](#sqlalchemy.engine.Result.fetchone "sqlalchemy.engine.Result.fetchone") 같은 메서드를 사용할 때 결과의 기반 동작에 영향을 줍니다. 기반 커서나 다른 데이터 소스의 데이터는 이만큼의 행까지 메모리에 버퍼링되며, 버퍼링된 컬렉션은 한 번에 한 행씩, 또는 요청된 수만큼의 행으로 산출됩니다. 버퍼가 비워질 때마다 이만큼의 행으로, 또는 남은 행이 더 적으면 남은 만큼의 행으로 다시 채워집니다.

    [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드는 일반적으로 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 함께 사용합니다. 이 옵션은 DBAPI가 기본 작동 모드와 별도로 특정 “서버 측 커서” 모드를 지원하는 경우, 사용 중인 데이터베이스 방언이 서버 측 커서를 사용할 수 있게 합니다.

    팁

    서버 측 커서의 사용을 보장하도록 [`Connection.execution_options.stream_results`](#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")를 설정하는 동시에, 고정된 행 버퍼 크기를 한꺼번에 설정하도록 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 자동으로 호출하는 [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션의 사용을 고려하세요.

    [`Connection.execution_options.yield_per`](#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션은 ORM 작업에 사용할 수 있으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 중심의 사용은 [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per)에서 설명합니다. [`Connection`](#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 함께 작동하는 Core 전용 버전은 SQLAlchemy 1.4.40에서 새로 도입되었습니다.

    버전 1.4에 추가.

    **매개변수:**
      **num** – 버퍼가 다시 채워질 때마다 가져올 행의 수입니다. 1보다 작은 값으로 설정하면 다음 버퍼에 모든 행을 가져옵니다.

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.ScalarResult**
  *상속 원본*: [`sqlalchemy.engine.FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 스칼라 값을 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다.

  [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체는 [`Result.scalars()`](#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드를 호출하여 얻습니다.

  [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")의 특별한 제한은 `fetchone()` 메서드가 없다는 것입니다. `fetchone()`의 의미 체계에서는 `None` 값이 더 이상 결과가 없음을 나타내므로, 행 값으로서의 `None`과 표시로서의 `None`을 구별할 방법이 없는 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")와는 호환되지 않습니다. 값을 개별적으로 받으려면 `next(result)`를 사용하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.engine.ScalarResult.all)() | 모든 스칼라 값을 시퀀스로 반환합니다. |
  | [close](#sqlalchemy.engine.ScalarResult.close)() | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다. |
  | [closed](#sqlalchemy.engine.ScalarResult.closed) | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다. |
  | [fetchall](#sqlalchemy.engine.ScalarResult.fetchall)() | [`ScalarResult.all()`](#sqlalchemy.engine.ScalarResult.all "sqlalchemy.engine.ScalarResult.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.engine.ScalarResult.fetchmany)() | 여러 객체를 가져옵니다. |
  | [first](#sqlalchemy.engine.ScalarResult.first)() | 첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다. |
  | [one](#sqlalchemy.engine.ScalarResult.one)() | 정확히 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.engine.ScalarResult.one_or_none)() | 최대 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.engine.ScalarResult.partitions)() | 주어진 크기의 요소 하위 리스트를 반복합니다. |
  | [unique](#sqlalchemy.engine.ScalarResult.unique)() | 이 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.engine.ScalarResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)all() → Sequence[_R]**
    모든 스칼라 값을 시퀀스로 반환합니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)close() → None**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.close()`](#sqlalchemy.engine.FilterResult.close "sqlalchemy.engine.FilterResult.close") 메서드

    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다.

    버전 1.4.43에 추가.

  ***attribute* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)closed**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.closed`](#sqlalchemy.engine.FilterResult.closed "sqlalchemy.engine.FilterResult.closed") 어트리뷰트

    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다.

    이는 [`Result.closed`](#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed") 어트리뷰트의 직접적인 프록시입니다. 자세한 내용은 그 어트리뷰트를 참고하세요.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)fetchall() → Sequence[_R]**
    [`ScalarResult.all()`](#sqlalchemy.engine.ScalarResult.all "sqlalchemy.engine.ScalarResult.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)fetchmany(*size: int | None = None*) → Sequence[_R]**
    여러 객체를 가져옵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)first() → _R | None**
    첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)one() → _R**
    정확히 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)one_or_none() → _R | None**
    최대 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.one_or_none()`](#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)partitions(*size: int | None = None*) → Iterator[Sequence[_R]]**
    주어진 크기의 요소 하위 리스트를 반복합니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")과 동등합니다.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)unique(*strategy: Callable[[Any], Any] | None = None*) → Self**
    이 [`ScalarResult`](#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")가 반환하는 객체에 고유 필터링을 적용합니다.

    사용법에 관한 자세한 내용은 [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 참고하세요.

  ***method* [`sqlalchemy.engine.ScalarResult.`](#sqlalchemy.engine.ScalarResult)yield_per(*num: int*) → Self**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드

    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.MappingResult**
  *상속 원본*: `sqlalchemy.engine._WithKeys`, [`sqlalchemy.engine.FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 딕셔너리 값을 반환하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 래퍼입니다.

  [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 객체는 [`Result.mappings()`](#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") 메서드를 호출하여 얻습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.engine.MappingResult.all)() | 모든 스칼라 값을 시퀀스로 반환합니다. |
  | [close](#sqlalchemy.engine.MappingResult.close)() | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다. |
  | [closed](#sqlalchemy.engine.MappingResult.closed) | 이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다. |
  | [columns](#sqlalchemy.engine.MappingResult.columns)() | 각 행에서 반환해야 할 열을 설정합니다. |
  | [fetchall](#sqlalchemy.engine.MappingResult.fetchall)() | [`MappingResult.all()`](#sqlalchemy.engine.MappingResult.all "sqlalchemy.engine.MappingResult.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.engine.MappingResult.fetchmany)() | 여러 객체를 가져옵니다. |
  | [fetchone](#sqlalchemy.engine.MappingResult.fetchone)() | 객체 하나를 가져옵니다. |
  | [first](#sqlalchemy.engine.MappingResult.first)() | 첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다. |
  | [keys](#sqlalchemy.engine.MappingResult.keys)() | 각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다. |
  | [one](#sqlalchemy.engine.MappingResult.one)() | 정확히 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.engine.MappingResult.one_or_none)() | 최대 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.engine.MappingResult.partitions)() | 주어진 크기의 요소 하위 리스트를 반복합니다. |
  | [unique](#sqlalchemy.engine.MappingResult.unique)() | 이 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.engine.MappingResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)all() → Sequence[[RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    모든 스칼라 값을 시퀀스로 반환합니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.all()`](#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)close() → None**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.close()`](#sqlalchemy.engine.FilterResult.close "sqlalchemy.engine.FilterResult.close") 메서드

    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")를 닫습니다.

    버전 1.4.43에 추가.

  ***attribute* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)closed**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.closed`](#sqlalchemy.engine.FilterResult.closed "sqlalchemy.engine.FilterResult.closed") 어트리뷰트

    이 [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")가 프록시하는 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Result.close()`](#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드의 명시적 호출로 **강하게 닫혔으면** `True`를 반환합니다.

    이는 [`Result.closed`](#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed") 어트리뷰트의 직접적인 프록시입니다. 자세한 내용은 그 어트리뷰트를 참고하세요.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)columns(col_expressions: _KeyIndexType*) → Self**
    각 행에서 반환해야 할 열을 설정합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)fetchall() → Sequence[[RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    [`MappingResult.all()`](#sqlalchemy.engine.MappingResult.all "sqlalchemy.engine.MappingResult.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)fetchmany(*size: int | None = None*) → Sequence[[RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    여러 객체를 가져옵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.fetchmany()`](#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)fetchone() → [RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    객체 하나를 가져옵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.fetchone()`](#sqlalchemy.engine.Result.fetchone "sqlalchemy.engine.Result.fetchone")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)first() → [RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.first()`](#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)keys() → RMKeyView**
    *상속 원본*: `sqlalchemy.engine._WithKeys`의 `sqlalchemy.engine._WithKeys.keys` 메서드

    각 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 뷰는 Python `in` 연산자를 사용하여 키 포함 여부를 검사할 수도 있으며, 뷰에 나타난 문자열 키뿐 아니라 열 객체 같은 대체 키도 검사합니다.

    버전 1.4에서 변경: 일반 리스트가 아니라 키 뷰 객체가 반환됩니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)one() → [RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")**
    정확히 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.one()`](#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)one_or_none() → [RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    최대 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.one_or_none()`](#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)partitions(*size: int | None = None*) → Iterator[Sequence[[RowMapping](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]]**
    주어진 크기의 요소 하위 리스트를 반복합니다.

    [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`Result.partitions()`](#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")과 동등합니다.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)unique(*strategy: Callable[[Any], Any] | None = None*) → Self**
    이 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")가 반환하는 객체에 고유 필터링을 적용합니다.

    사용법에 관한 자세한 내용은 [`Result.unique()`](#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 참고하세요.

  ***method* [`sqlalchemy.engine.MappingResult.`](#sqlalchemy.engine.MappingResult)yield_per(*num: int*) → Self**
    *상속 원본*: [`FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드

    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](#engine-stream-results) - [`Result.yield_per()`](#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../orm/queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.engine.Row**
  *상속 원본*: `sqlalchemy.engine._row_cy.BaseRow`, `collections.abc.Sequence`, `typing.Generic`

  단일 결과 행을 나타냅니다.

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 데이터베이스 결과의 한 행을 나타냅니다. SQLAlchemy 1.x 시리즈에서는 보통 [`CursorResult`](#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체와 연관되지만, SQLAlchemy 1.4부터는 ORM에서도 튜플과 비슷한 결과에 사용합니다.

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 가능한 한 Python의 이름 있는 튜플처럼 동작하려고 합니다. 키 포함 여부 검사 같은 행의 매핑(즉 딕셔너리) 동작은 [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트를 참고하세요.

  더 보기

  [SELECT 문 사용하기](../tutorial/data_select.md#tutorial-selecting-data) - SELECT 문에서 행을 선택하는 예제를 포함합니다.

  버전 1.4에서 변경: `RowProxy`의 이름을 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")로 바꾸었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 데이터의 최종 형태를 그 안에 담고 있다는 점에서 더 이상 “프록시” 객체가 아니며, 이제 대체로 이름 있는 튜플처럼 동작합니다. 매핑과 비슷한 기능은 [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트로 옮겨졌습니다. 이 변경의 배경은 [RowProxy is no longer a “proxy”; is now called Row and behaves like an enhanced named tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4710-core)를 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [_asdict](#sqlalchemy.engine.Row._asdict)() | 필드 이름을 해당 값에 대응시키는 새 dict를 반환합니다. |
  | [_fields](#sqlalchemy.engine.Row._fields) | 이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타내는 문자열 키의 튜플을 반환합니다. |
  | [_mapping](#sqlalchemy.engine.Row._mapping) | 이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 대한 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")을 반환합니다. |
  | [_t](#sqlalchemy.engine.Row._t) | [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")의 동의어입니다. |
  | [_tuple](#sqlalchemy.engine.Row._tuple)() | 이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 ‘튜플’ 형태를 반환합니다. |
  | [count](#sqlalchemy.engine.Row.count) |  |
  | [index](#sqlalchemy.engine.Row.index) |  |
  | [t](#sqlalchemy.engine.Row.t) | [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")의 동의어입니다. |
  | [tuple](#sqlalchemy.engine.Row.tuple)() | 이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 ‘튜플’ 형태를 반환합니다. |

  ***method* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)_asdict() → Dict[str, Any]**
    필드 이름을 해당 값에 대응시키는 새 dict를 반환합니다.

    이 메서드는 Python 이름 있는 튜플의 `._asdict()` 메서드와 유사하며, `dict()` 생성자를 [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트에 적용하여 작동합니다.

    버전 1.4에 추가.

    더 보기

    [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping")

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)_fields**
    이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타내는 문자열 키의 튜플을 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 어트리뷰트는 Python 이름 있는 튜플의 `._fields` 어트리뷰트와 유사합니다.

    버전 1.4에 추가.

    더 보기

    [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping")

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)_mapping**
    이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 대한 [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")을 반환합니다.

    이 객체는 행에 담긴 데이터에 대해 일관된 Python 매핑(즉 딕셔너리) 인터페이스를 제공합니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 자체는 이름 있는 튜플처럼 동작합니다.

    더 보기

    [`Row._fields`](#sqlalchemy.engine.Row._fields "sqlalchemy.engine.Row._fields")

    버전 1.4에 추가.

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)_t**
    [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")의 동의어입니다.

    버전 2.1.0부터 폐지됨: [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t") 어트리뷰트는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    버전 2.0.19에 추가: - The [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t") attribute supersedes
    the previous [`Row.t`](#sqlalchemy.engine.Row.t "sqlalchemy.engine.Row.t") attribute, which is now underscored
    to avoid name conflicts with column names in the same way as other
    named-tuple methods on [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row").

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`Result.t`](#sqlalchemy.engine.Result.t "sqlalchemy.engine.Result.t")

  ***method* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)_tuple() → Tuple[Unpack[_Ts]]**
    이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 ‘튜플’ 형태를 반환합니다.

    버전 2.1.0부터 폐지됨: [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple") 메서드는 사용 중단되었습니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    런타임에 이 메서드는 “self”를 반환합니다. [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 이미 이름 있는 튜플입니다. 그러나 타이핑 수준에서 이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 타입이 지정되어 있으면 “tuple” 반환 타입은 개별 요소에 대한 타이핑 정보를 담은 [**PEP 484**](https://peps.python.org/pep-0484/) `Tuple` 데이터 타입이 되어, 타입이 지정된 언패킹과 어트리뷰트 접근을 지원합니다.

    버전 2.0.19에 추가: - The [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple") method supersedes
    the previous [`Row.tuple()`](#sqlalchemy.engine.Row.tuple "sqlalchemy.engine.Row.tuple") method, which is now underscored
    to avoid name conflicts with column names in the same way as other
    named-tuple methods on [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row").

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t") - 줄임 어트리뷰트 표기

    [`Result.tuples()`](#sqlalchemy.engine.Result.tuples "sqlalchemy.engine.Result.tuples")

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)count**

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)index**

  ***attribute* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)t**
    [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")의 동의어입니다.

    버전 2.0.19부터 폐지됨: [`Row.t`](#sqlalchemy.engine.Row.t "sqlalchemy.engine.Row.t") 어트리뷰트는 사용 중단되었으며 [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t")로 대체되었습니다. 모든 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 메서드와 라이브러리 수준 어트리뷰트는 이름 충돌을 피하기 위해 밑줄이 붙도록 의도되었습니다. [`Row._t`](#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t")를 사용하세요.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

  ***method* [`sqlalchemy.engine.Row.`](#sqlalchemy.engine.Row)tuple() → Tuple[Unpack[_Ts]]**
    이 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 ‘튜플’ 형태를 반환합니다.

    버전 2.0.19부터 폐지됨: [`Row.tuple()`](#sqlalchemy.engine.Row.tuple "sqlalchemy.engine.Row.tuple") 메서드는 사용 중단되었으며 [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")로 대체되었습니다. 모든 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 메서드와 라이브러리 수준 어트리뷰트는 이름 충돌을 피하기 위해 밑줄이 붙도록 의도되었습니다. [`Row._tuple()`](#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")을 사용하세요.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

***class* sqlalchemy.engine.RowMapping**
  *상속 원본*: `sqlalchemy.engine._row_cy.BaseRow`, `collections.abc.Mapping`, `typing.Generic`

  열 이름과 객체를 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값에 대응시키는 `Mapping`입니다.

  [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")은 [`Row._mapping`](#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트를 통해 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에서, 그리고 [`Result.mappings()`](#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") 메서드가 반환하는 [`MappingResult`](#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 객체가 제공하는 이터러블 인터페이스에서 사용할 수 있습니다.

  [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")은 행의 내용에 대한 Python 매핑(즉 딕셔너리) 접근을 제공합니다. 여기에는 특정 키(문자열 열 이름이나 객체)의 포함 여부 검사와 키, 값, 항목의 반복에 대한 지원이 포함됩니다:

  ```python
  for row in result:
      if "a" in row._mapping:
          print("Column 'a': %s" % row._mapping["a"])

      print("Column b: %s" % row._mapping[table.c.b])
  ```

  버전 1.4에 추가: [`RowMapping`](#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체는 이전에 데이터베이스 결과 행이 제공하던 매핑과 비슷한 접근을 대체합니다. 결과 행은 이제 대체로 이름 있는 튜플처럼 동작하려고 합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [items](#sqlalchemy.engine.RowMapping.items)() | 기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 있는 요소에 대한 키/값 튜플의 뷰를 반환합니다. |
  | [keys](#sqlalchemy.engine.RowMapping.keys)() | 기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타내는 문자열 열 이름에 대한 ‘키’의 뷰를 반환합니다. |
  | [values](#sqlalchemy.engine.RowMapping.values)() | 기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 나타난 값에 대한 값의 뷰를 반환합니다. |

  ***method* [`sqlalchemy.engine.RowMapping.`](#sqlalchemy.engine.RowMapping)items() → ROMappingItemsView**
    기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 있는 요소에 대한 키/값 튜플의 뷰를 반환합니다.

  ***method* [`sqlalchemy.engine.RowMapping.`](#sqlalchemy.engine.RowMapping)keys() → RMKeyView**
    기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타내는 문자열 열 이름에 대한 ‘키’의 뷰를 반환합니다.

  ***method* [`sqlalchemy.engine.RowMapping.`](#sqlalchemy.engine.RowMapping)values() → ROMappingKeysValuesView**
    기반 [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 나타난 값에 대한 값의 뷰를 반환합니다.

***class* sqlalchemy.engine.TupleResult**
  *상속 원본*: [`sqlalchemy.engine.FilterResult`](#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult"), `sqlalchemy.util.langhelpers.TypingOnly`

  행 대신 일반 Python 튜플을 반환하는 것으로 타입이 지정된 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")입니다.

  [`Row`](#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이미 모든 면에서 튜플처럼 동작하므로 이 클래스는 타이핑 전용 클래스이며, 런타임에는 여전히 일반 [`Result`](#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 사용합니다.
