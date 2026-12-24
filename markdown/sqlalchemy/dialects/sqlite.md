<!-- 원문: https://docs.sqlalchemy.org/en/21/dialects/sqlite.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLite

SQLite 데이터베이스 지원입니다.

다음 표는 데이터베이스 릴리스 버전에 대한 현재 지원 수준을 요약합니다.

**지원되는 SQLite 버전**

| 지원 유형 | 버전 |
| --- | --- |
| [지원 버전](index.md#term-Supported-version) | 3.12+ |
| [최선의 노력](index.md#term-Best-effort) | 3.7.16+ |

## DBAPI 지원

다음 방언/DBAPI 옵션을 사용할 수 있습니다. 연결 정보는 개별 DBAPI 절을 참고하세요.

- [pysqlite](#module-sqlalchemy.dialects.sqlite.pysqlite)
- [aiosqlite](#module-sqlalchemy.dialects.sqlite.aiosqlite)
- [pysqlcipher](#module-sqlalchemy.dialects.sqlite.pysqlcipher)

## 날짜 및 시간 타입

SQLite에는 내장 DATE, TIME, DATETIME 타입이 없으며, pysqlite는 Python datetime 객체와 SQLite가 지원하는 형식 사이에서 값을 변환하는 기능을 기본으로 제공하지 않습니다. SQLAlchemy 자체의 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 및 관련 타입은 SQLite를 사용할 때 날짜 형식화 및 파싱 기능을 제공합니다. 구현 클래스는 [`DATETIME`](#sqlalchemy.dialects.sqlite.DATETIME "sqlalchemy.dialects.sqlite.DATETIME"), [`DATE`](#sqlalchemy.dialects.sqlite.DATE "sqlalchemy.dialects.sqlite.DATE"), [`TIME`](#sqlalchemy.dialects.sqlite.TIME "sqlalchemy.dialects.sqlite.TIME")입니다. 이러한 타입은 날짜와 시간을 ISO 형식의 문자열로 표현하며, 이는 정렬도 잘 지원합니다. 이러한 함수는 일반적인 “libc” 내부 기능에 의존하지 않으므로 역사적인 날짜도 완전히 지원됩니다.

### 텍스트 친화성 보장하기

이러한 타입에 대해 렌더링되는 DDL은 표준 `DATE`, `TIME`, `DATETIME` 표시자입니다. 그러나 이러한 타입에 사용자 정의 저장 형식을 적용할 수도 있습니다. 저장 형식에 알파벳 문자가 없는 것으로 감지되면, 열이 계속 텍스트 친화성을 갖도록 이러한 타입의 DDL이 `DATE_CHAR`, `TIME_CHAR`, `DATETIME_CHAR`로 렌더링됩니다.

더 보기

[Type Affinity](https://www.sqlite.org/datatype3.html#affinity) - SQLite 문서

## SQLite 자동 증가 동작

SQLite의 자동 증가에 관한 배경 설명은 <https://sqlite.org/autoinc.html> 에 있습니다.

핵심 개념은 다음과 같습니다.

- SQLite에는 타입 + 기본 키로 “INTEGER PRIMARY KEY”를 사용하여 특별히 생성된, 복합이 아닌 모든 기본 키 열에 대해 일어나는 암묵적인 “자동 증가” 기능이 있습니다.
- SQLite에는 명시적인 “AUTOINCREMENT” 키워드도 있으며, 이는 암묵적인 자동 증가 기능과 동등하지 **않습니다**. 이 키워드는 일반적인 용도로 권장되지 않습니다. SQLAlchemy는 특별한 SQLite 전용 지시자를 사용하지 않는 한 이 키워드를 렌더링하지 않습니다(아래 참고). 그러나 이 경우에도 열의 타입 이름은 “INTEGER”여야 합니다.

### AUTOINCREMENT 키워드 사용하기

DDL을 렌더링할 때 기본 키 열에 AUTOINCREMENT 키워드를 특별히 렌더링하려면, Table 구성 요소에 `sqlite_autoincrement=True` 플래그를 추가하세요:

```python
Table(
    "sometable",
    metadata,
    Column("id", Integer, primary_key=True),
    sqlite_autoincrement=True,
)
```

### Integer/INTEGER 이외의 SQLAlchemy 타입에 자동 증가 동작 허용하기

SQLite의 타입 지정 모델은 명명 규칙을 기반으로 합니다. 무엇보다 이는 부분 문자열 `"INT"`를 포함하는 모든 타입 이름이 “정수 친화성”을 갖는 것으로 판정된다는 의미입니다. `"BIGINT"`, `"SPECIAL_INT"`, 심지어 `"XYZINTQPR"`이라는 이름의 타입도 SQLite는 “정수” 친화성을 갖는 것으로 간주합니다. 그러나 **SQLite의 자동 증가 기능은 암묵적으로 활성화되든 명시적으로 활성화되든 열의 타입 이름이 정확히 문자열 “INTEGER”일 것을 요구합니다**. 따라서 애플리케이션이 기본 키에 [`BigInteger`](../core/type_basics.md#sqlalchemy.types.BigInteger "sqlalchemy.types.BigInteger")와 같은 타입을 사용한다면, 자동 증가 동작을 사용할 수 있도록 SQLite에서 최초의 `CREATE TABLE` 문을 내보낼 때 이 타입을 `"INTEGER"`라는 이름으로 렌더링해야 합니다.

이를 달성하는 한 가지 방법은 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 사용하여 SQLite에서만 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")를 사용하는 것입니다:

```python
table = Table(
    "my_table",
    metadata,
    Column(
        "id",
        BigInteger().with_variant(Integer, "sqlite"),
        primary_key=True,
    ),
)
```

또 다른 방법은 SQLite에 대해 컴파일될 때 DDL 이름을 `INTEGER`로 재정의하는 [`BigInteger`](../core/type_basics.md#sqlalchemy.types.BigInteger "sqlalchemy.types.BigInteger")의 서브클래스를 사용하는 것입니다:

```python
from sqlalchemy import BigInteger
from sqlalchemy.ext.compiler import compiles

class SLBigInteger(BigInteger):
    pass

@compiles(SLBigInteger, "sqlite")
def bi_c(element, compiler, **kw):
    return "INTEGER"

@compiles(SLBigInteger)
def bi_c(element, compiler, **kw):
    return compiler.visit_BIGINT(element, **kw)

table = Table(
    "my_table", metadata, Column("id", SLBigInteger(), primary_key=True)
)
```

더 보기

[`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")

[사용자 정의 SQL 구성 요소와 컴파일 확장](../core/compiler.md#sqlalchemy-ext-compiler-toplevel)

[SQLite 버전 3의 데이터 타입](https://sqlite.org/datatype3.html)

## SQLite와 sqlite3 드라이버의 트랜잭션

파일 기반 데이터베이스인 SQLite의 트랜잭션 접근 방식은 여러 면에서 전통적인 데이터베이스와 다릅니다. 또한 Python의 표준 `sqlite3` 드라이버(그리고 그 위에 구축된 비동기 버전 `aiosqlite`)에는 트랜잭션 제어 영역에 여러 특이점, 우회 방법, API 기능이 있으며, SQLite를 사용하는 SQLAlchemy 애플리케이션을 구성할 때는 일반적으로 이 모두를 다루어야 합니다.

### sqlite3 드라이버의 레거시 트랜잭션 모드

sqlite3 드라이버의 트랜잭션 처리에서 가장 중요한 측면은 [**PEP 249**](https://peps.python.org/pep-0249/)를 엄격하게 따르지 않는 레거시 트랜잭션 동작이 기본값이라는 점입니다(이 기본값은 Python 3.15까지 유지되고 Python 3.16에서 제거될 예정입니다). 드라이버가 PEP와 다른 점은 INSERT, UPDATE, DELETE와 같은 DML 문의 경우를 제외하고는 [**PEP 249**](https://peps.python.org/pep-0249/)가 요구하는 대로 트랜잭션을 자동으로 “시작”하지 않는다는 것입니다. 일반적으로 [**PEP 249**](https://peps.python.org/pep-0249/)는 종류에 관계없이 첫 번째 SQL 문에서 BEGIN을 내보내어, `connection.commit()`이 호출될 때까지 이후의 모든 연산이 트랜잭션 안에서 이루어지도록 할 것을 요구합니다. `sqlite3` 드라이버는 동시성이 높은 환경에서 더 쉽게 사용할 수 있도록 DQL(예: SELECT) 문에서 이 단계를 건너뛰며, DDL(예: CREATE TABLE 등) 문에서도 좀 더 레거시적인 이유로 이 단계를 건너뜁니다. SAVEPOINT와 같은 문에서도 건너뜁니다.

Python 3.12부터의 최신 `sqlite3` 드라이버에서는 이 레거시 작동 모드를 [“레거시 트랜잭션 제어”](https://docs.python.org/3/library/sqlite3.html#sqlite3-transaction-control-isolation-level)라고 하며, `Connection.autocommit` 매개변수가 상수 `sqlite3.LEGACY_TRANSACTION_CONTROL`로 설정되어 있으므로 기본적으로 적용됩니다. Python 3.12 이전에는 `Connection.autocommit` 어트리뷰트가 존재하지 않았습니다.

레거시 트랜잭션 모드의 영향은 다음과 같습니다.

- **트랜잭션 DDL에 대한 잘못된 지원** - CREATE TABLE, ALTER TABLE, CREATE INDEX 등의 문은 트랜잭션이 아직 시작되지 않았더라도 자동으로 트랜잭션을 BEGIN하지 않으므로, BEGIN이 먼저 내보내지지 않는 한 각 문의 변경 사항이 즉시 “자동 커밋”됩니다. 매우 오래된(Python 3.6 이전) 버전의 SQLite는 트랜잭션이 존재하더라도 이러한 연산에 대해 COMMIT을 강제했지만, 지금은 더 이상 그렇지 않습니다.
- **완전히 기능하지 않는 SERIALIZABLE 동작** - SQLite의 트랜잭션 격리 동작은 보통 SERIALIZABLE 격리와 일치합니다. SQLite는 쓰기 연산에 대해 데이터베이스 파일 전체를 잠그고, 모든 읽기 트랜잭션(및 관련 파일 잠금)이 완료될 때까지 COMMIT을 막는 파일 기반 시스템이기 때문입니다. 그러나 sqlite3의 레거시 트랜잭션 모드는 SELECT 문에 대해 BEGIN을 내보내지 않으므로, 이러한 SELECT 문은 더 이상 “반복 가능”하지 않게 되어 SERIALIZABLE의 일관성 보장 중 하나를 충족하지 못합니다.
- **SAVEPOINT의 잘못된 동작** - SAVEPOINT 문은 BEGIN을 암시하지 않으므로, BEGIN 전에 내보낸 새 SAVEPOINT는 독립적으로는 동작하지만 둘러싼 트랜잭션에 참여하지 못합니다. 즉 트랜잭션을 ROLLBACK해도 해제된 세이브포인트에 속했던 요소는 롤백되지 않습니다.

레거시 트랜잭션 모드는 처음에 SQLite의 파일 잠금을 우회하기 쉽게 하려고 존재했습니다. SQLite는 파일 전체 잠금에 의존하므로, 특히 “write ahead logging”과 같은 최신 기능이 비활성화되어 있으면 “database is locked” 오류가 발생하기 쉽습니다. 이것이 `sqlite3`의 레거시 트랜잭션 모드가 여전히 기본 작동 모드인 주요 이유입니다. 이를 비활성화하면 데이터베이스 잠금 오류에 더 취약한 동작이 나타납니다. 다만 향후 Python 버전(이 글을 쓰는 시점에는 3.16)에서는 **레거시 트랜잭션 모드가 더 이상 기본값이 아닐 것**이라는 점에 유의하세요.

### sqlite3 또는 aiosqlite 드라이버로 레거시가 아닌 SQLite 트랜잭션 모드 활성화하기

현재 SQLAlchemy 지원에서는 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 매개변수를 사용하는 가장 직접적인 방법으로 `.Connection.autocommit` 어트리뷰트를 설정하거나, 이 어트리뷰트를 사용할 수 없는 이전 버전의 Python을 사용하는 경우 이벤트 훅을 사용하여 BEGIN의 동작을 제어할 수 있습니다.

- **autocommit 연결 매개변수를 통해 최신 sqlite3 트랜잭션 제어 활성화하기** (Python 3.12 이상)

  [autocommit 어트리뷰트를 통한 트랜잭션 제어](https://docs.python.org/3/library/sqlite3.html#transaction-control-via-the-autocommit-attribute)에서 설명하는 모드로 SQLite를 사용하는 가장 간단한 방법은 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine")를 사용하여 연결 수준에서 이 어트리뷰트를 권장 값인 `False`로 설정하는 것입니다:

  ```python
  from sqlalchemy import create_engine

  engine = create_engine(
      "sqlite:///myfile.db", connect_args={"autocommit": False}
  )
  ```

  aiosqlite 드라이버를 사용할 때도 이 매개변수가 그대로 전달됩니다:

  ```python
  from sqlalchemy.ext.asyncio import create_async_engine

  engine = create_async_engine(
      "sqlite+aiosqlite:///myfile.db", connect_args={"autocommit": False}
  )
  ```

  [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 훅을 사용하여 어트리뷰트 수준에서 이 매개변수를 설정할 수도 있습니다. 다만 aiosqlite는 아직 `Connection` 객체에 이 어트리뷰트를 노출하지 않으므로 이는 sqlite3에서만 동작합니다:

  ```python
  from sqlalchemy import create_engine, event

  engine = create_engine("sqlite:///myfile.db")

  @event.listens_for(engine, "connect")
  def do_connect(dbapi_connection, connection_record):
      # enable autocommit=False mode
      dbapi_connection.autocommit = False
  ```
- **SQLite의 트랜잭션 제어 대신 SQLAlchemy를 사용하여 BEGIN 내보내기** (모든 Python 버전, sqlite3 및 aiosqlite)

  이전 버전의 `sqlite3`를 사용하거나 이전 버전과 최신 버전 간의 상호 호환성이 필요한 경우, SQLAlchemy가 트랜잭션 제어 작업을 맡을 수도 있습니다. 이를 위해 [`ConnectionEvents.begin()`](../core/events.md#sqlalchemy.events.ConnectionEvents.begin "sqlalchemy.events.ConnectionEvents.begin") 훅을 사용하여 “BEGIN” 명령을 직접 내보내고, [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 훅으로 `Connection.isolation_level` 어트리뷰트를 `None`으로 설정하여 이 명령에 대한 SQLite의 제어를 비활성화합니다:

  ```python
  from sqlalchemy import create_engine, event

  engine = create_engine("sqlite:///myfile.db")

  @event.listens_for(engine, "connect")
  def do_connect(dbapi_connection, connection_record):
      # disable sqlite3's emitting of the BEGIN statement entirely.
      dbapi_connection.isolation_level = None

  @event.listens_for(engine, "begin")
  def do_begin(conn):
      # emit our own BEGIN.   sqlite3 still emits COMMIT/ROLLBACK correctly
      conn.exec_driver_sql("BEGIN")
  ```

  asyncio 변형인 `aiosqlite`를 사용할 때는 아래 예제와 같이 `engine.sync_engine`을 참조하세요:

  ```python
  from sqlalchemy import create_engine, event
  from sqlalchemy.ext.asyncio import create_async_engine

  engine = create_async_engine("sqlite+aiosqlite:///myfile.db")

  @event.listens_for(engine.sync_engine, "connect")
  def do_connect(dbapi_connection, connection_record):
      # disable aiosqlite's emitting of the BEGIN statement entirely.
      dbapi_connection.isolation_level = None

  @event.listens_for(engine.sync_engine, "begin")
  def do_begin(conn):
      # emit our own BEGIN.  aiosqlite still emits COMMIT/ROLLBACK correctly
      conn.exec_driver_sql("BEGIN")
  ```

### SQLite에서 SQLAlchemy의 드라이버 수준 AUTOCOMMIT 기능 사용하기

SQLAlchemy에는 선택적 자동 커밋을 지원하는 포괄적인 데이터베이스 격리 기능이 있으며, 이는 [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit) 절에서 소개합니다.

`sqlite3` 및 `aiosqlite` 드라이버의 경우 SQLAlchemy에는 “AUTOCOMMIT”에 대한 지원만 내장되어 있습니다. 이 모드는 현재 앞의 [sqlite3 또는 aiosqlite 드라이버로 레거시가 아닌 SQLite 트랜잭션 모드 활성화하기](#sqlite-enabling-transactions) 절에서 설명한 레거시가 아닌 격리 모드 훅과 호환되지 않는다는 점에 유의하세요.

`sqlite3` 드라이버를 SQLAlchemy의 드라이버 수준 자동 커밋과 함께 사용하려면, [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수를 “AUTOCOMMIT”으로 설정하여 엔진을 생성하세요:

```python
eng = create_engine("sqlite:///myfile.db", isolation_level="AUTOCOMMIT")
```

위 모드를 사용할 때는 sqlite3의 `Connection.autocommit` 매개변수를 기본값인 `sqlite3.LEGACY_TRANSACTION_CONTROL`이 아닌 값으로 설정하는 모든 이벤트 훅과 `BEGIN`을 내보내는 훅을 비활성화해야 합니다.

### SQLite / sqlite3 트랜잭션 제어에 관한 추가 자료

SQLite, sqlite3 드라이버에 관한 중요한 정보와, 현재 상태에 이르게 된 과정에 관한 오랜 논의의 링크는 다음과 같습니다.

- [Isolation in SQLite](https://www.sqlite.org/isolation.html) - SQLite 웹사이트
- [Transaction control](https://docs.python.org/3/library/sqlite3.html#transaction-control) - sqlite3 autocommit 어트리뷰트와 레거시 isolation_level 어트리뷰트를 설명합니다.
- [sqlite3 SELECT does not BEGIN a transaction, but should according to spec](https://github.com/python/cpython/issues/54133) - github로 가져온 Python 표준 라이브러리 이슈
- [sqlite3 module breaks transactions and potentially corrupts data](https://github.com/python/cpython/issues/54949) - github로 가져온 Python 표준 라이브러리 이슈

## INSERT/UPDATE/DELETE…RETURNING

SQLite 방언은 SQLite 3.35의 `INSERT|UPDATE|DELETE..RETURNING` 구문을 지원합니다. `INSERT..RETURNING`은 새로 생성된 식별자를 가져오기 위해 `cursor.lastrowid`를 사용하는 전통적인 방식 대신 일부 경우에 자동으로 사용될 수 있습니다. 다만 단순한 단일 문의 경우에는 성능이 더 좋은 `cursor.lastrowid`가 현재도 여전히 선호됩니다.

명시적인 `RETURNING` 절을 지정하려면 문별로 `_UpdateBase.returning()` 메서드를 사용하세요:

```python
# INSERT..RETURNING
result = connection.execute(
    table.insert().values(name="foo").returning(table.c.col1, table.c.col2)
)
print(result.all())

# UPDATE..RETURNING
result = connection.execute(
    table.update()
    .where(table.c.name == "foo")
    .values(name="bar")
    .returning(table.c.col1, table.c.col2)
)
print(result.all())

# DELETE..RETURNING
result = connection.execute(
    table.delete()
    .where(table.c.name == "foo")
    .returning(table.c.col1, table.c.col2)
)
print(result.all())
```

버전 2.0에 추가: SQLite RETURNING 지원을 추가했습니다

## 외래 키 지원

SQLite는 테이블에 대한 CREATE 문을 내보낼 때 FOREIGN KEY 구문을 지원하지만, 기본적으로 이러한 제약 조건은 테이블의 동작에 아무런 영향을 주지 않습니다.

SQLite에서의 제약 조건 검사에는 세 가지 전제 조건이 있습니다.

- 최소 버전 3.6.19의 SQLite를 사용해야 합니다
- SQLite 라이브러리는 SQLITE_OMIT_FOREIGN_KEY 또는 SQLITE_OMIT_TRIGGER 심벌을 활성화하지 *않고* 컴파일되어야 합니다.
- 사용하기 전에 모든 연결에서 `PRAGMA foreign_keys = ON` 문을 내보내야 합니다. 여기에는 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")의 최초 호출도 포함됩니다.

SQLAlchemy에서는 이벤트를 사용하여 새 연결에 대해 `PRAGMA` 문을 자동으로 내보낼 수 있습니다:

```python
from sqlalchemy.engine import Engine
from sqlalchemy import event

@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    # the sqlite3 driver will not set PRAGMA foreign_keys
    # if autocommit=False; set to True temporarily
    ac = dbapi_connection.autocommit
    dbapi_connection.autocommit = True

    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()

    # restore previous autocommit setting
    dbapi_connection.autocommit = ac
```

경고

SQLite 외래 키가 활성화되어 있으면, 상호 의존적인 외래 키 제약 조건을 포함하는 테이블에 대해 CREATE 또는 DROP 문을 내보내는 것이 **불가능합니다**. 이러한 테이블의 DDL을 내보내려면 ALTER TABLE을 사용하여 이러한 제약 조건을 별도로 생성하거나 삭제해야 하는데, SQLite는 이를 지원하지 않습니다.

더 보기

[SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html) - SQLite 웹사이트.

[이벤트](../core/event.md#event-toplevel) - SQLAlchemy 이벤트 API.

**[ALTER를 통한 외래 키 제약 조건 생성/삭제](../core/constraints.md#use-alter) - 다음을 처리하는 SQLAlchemy 기능에 관한 자세한 정보**
  상호 의존적인 외래 키 제약 조건.

## 제약 조건에 대한 ON CONFLICT 지원

더 보기

이 절에서는 CREATE TABLE 문 안에 나타나는, SQLite용 “ON CONFLICT”의 [DDL](../glossary.md#term-DDL) 버전을 설명합니다. INSERT 문에 적용되는 “ON CONFLICT”는 [INSERT…ON CONFLICT(업서트)](#sqlite-on-conflict-insert)를 참고하세요.

SQLite는 기본 키, 고유, 체크, NOT NULL 제약 조건에 적용할 수 있는 ON CONFLICT라는 비표준 DDL 절을 지원합니다. DDL에서 이는 대상 제약 조건의 위치에 따라 “CONSTRAINT” 절 안에 또는 열 정의 자체 안에 렌더링됩니다. DDL 안에 이 절을 렌더링하려면, [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 객체 안에서 확장 매개변수 `sqlite_on_conflict`에 문자열 충돌 해결 알고리즘을 지정할 수 있습니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 안에는 개별 매개변수 `sqlite_on_conflict_not_null`, `sqlite_on_conflict_primary_key`, `sqlite_on_conflict_unique`가 있으며, 각각 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에서 나타낼 수 있는 세 가지 관련 제약 조건 타입에 대응합니다.

더 보기

[ON CONFLICT](https://www.sqlite.org/lang_conflict.html) - SQLite 문서

`sqlite_on_conflict` 매개변수는 선택할 해결 이름인 문자열 인수를 받으며, SQLite에서는 ROLLBACK, ABORT, FAIL, IGNORE, REPLACE 중 하나일 수 있습니다. 예를 들어 IGNORE 알고리즘을 지정하는 UNIQUE 제약 조건을 추가하려면 다음과 같이 합니다:

```python
some_table = Table(
    "some_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", Integer),
    UniqueConstraint("id", "data", sqlite_on_conflict="IGNORE"),
)
```

위 코드는 CREATE TABLE DDL을 다음과 같이 렌더링합니다.

```sql
CREATE TABLE some_table (
    id INTEGER NOT NULL,
    data INTEGER,
    PRIMARY KEY (id),
    UNIQUE (id, data) ON CONFLICT IGNORE
)
```

[`Column.unique`](../core/metadata.md#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 플래그를 사용하여 단일 열에 UNIQUE 제약 조건을 추가할 때는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 `sqlite_on_conflict_unique` 매개변수도 추가할 수 있으며, 이는 DDL의 UNIQUE 제약 조건에 추가됩니다:

```python
some_table = Table(
    "some_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column(
        "data", Integer, unique=True, sqlite_on_conflict_unique="IGNORE"
    ),
)
```

다음과 같이 렌더링됩니다.

```sql
CREATE TABLE some_table (
    id INTEGER NOT NULL,
    data INTEGER,
    PRIMARY KEY (id),
    UNIQUE (data) ON CONFLICT IGNORE
)
```

NOT NULL 제약 조건에 FAIL 알고리즘을 적용하려면 `sqlite_on_conflict_not_null`을 사용합니다:

```python
some_table = Table(
    "some_table",
    metadata,
    Column("id", Integer, primary_key=True),
    Column(
        "data", Integer, nullable=False, sqlite_on_conflict_not_null="FAIL"
    ),
)
```

이는 열의 인라인 ON CONFLICT 구문을 렌더링합니다.

```sql
CREATE TABLE some_table (
    id INTEGER NOT NULL,
    data INTEGER NOT NULL ON CONFLICT FAIL,
    PRIMARY KEY (id)
)
```

마찬가지로 인라인 기본 키에는 `sqlite_on_conflict_primary_key`를 사용하세요:

```python
some_table = Table(
    "some_table",
    metadata,
    Column(
        "id",
        Integer,
        primary_key=True,
        sqlite_on_conflict_primary_key="FAIL",
    ),
)
```

SQLAlchemy는 PRIMARY KEY 제약 조건을 별도로 렌더링하므로, 충돌 해결 알고리즘은 제약 조건 자체에 적용됩니다.

```sql
CREATE TABLE some_table (
    id INTEGER NOT NULL,
    PRIMARY KEY (id) ON CONFLICT FAIL
)
```

## INSERT…ON CONFLICT(업서트)

더 보기

이 절에서는 INSERT 문 안에 나타나는, SQLite용 “ON CONFLICT”의 [DML](../glossary.md#term-DML) 버전을 설명합니다. CREATE TABLE 문에 적용되는 “ON CONFLICT”는 [제약 조건에 대한 ON CONFLICT 지원](#sqlite-on-conflict-ddl)을 참고하세요.

버전 3.24.0부터 SQLite는 `INSERT` 문의 `ON CONFLICT` 절을 통해 테이블에 행을 “upsert”(업데이트 또는 삽입)하는 것을 지원합니다. 후보 행은 고유 또는 기본 키 제약 조건을 위반하지 않는 경우에만 삽입됩니다. 고유 제약 조건을 위반하면 보조 동작이 일어날 수 있습니다. 이는 대상 행의 데이터를 업데이트해야 함을 나타내는 “DO UPDATE”이거나, 이 행을 조용히 건너뛰도록 나타내는 “DO NOTHING”일 수 있습니다.

충돌은 기존 고유 제약 조건 및 인덱스에 속한 열을 사용하여 결정됩니다. 이러한 제약 조건은 인덱스를 구성하는 열과 조건을 명시하여 식별합니다.

SQLAlchemy는 SQLite 전용 [`insert()`](#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert") 함수를 통해 `ON CONFLICT`를 지원하며, 이 함수는 생성적 메서드 [`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")와 [`Insert.on_conflict_do_nothing()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing")을 제공합니다.

```pycon+sql
>>> from sqlalchemy.dialects.sqlite import insert

>>> insert_stmt = insert(my_table).values(
...     id="some_existing_id", data="inserted value"
... )

>>> do_update_stmt = insert_stmt.on_conflict_do_update(
...     index_elements=["id"], set_=dict(data="updated value")
... )

>>> print(do_update_stmt)
INSERT INTO my_table (id, data) VALUES (?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?
>>> do_nothing_stmt = insert_stmt.on_conflict_do_nothing(index_elements=["id"])

>>> print(do_nothing_stmt)
INSERT INTO my_table (id, data) VALUES (?, ?)
ON CONFLICT (id) DO NOTHING
```

버전 1.4에 추가.

더 보기

[Upsert](https://sqlite.org/lang_UPSERT.html) - SQLite 문서.

### 대상 지정하기

두 메서드 모두 열 추론을 사용하여 충돌의 “대상”을 제공합니다.

- [`Insert.on_conflict_do_update.index_elements`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.index_elements "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 인수는 고유 인덱스 또는 고유 제약 조건을 식별하는 문자열 열 이름, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 및/또는 SQL 표현식 요소를 포함하는 시퀀스를 지정합니다.
- [`Insert.on_conflict_do_update.index_elements`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.index_elements "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")를 사용하여 인덱스를 추론할 때, [`Insert.on_conflict_do_update.index_where`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.index_where "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수도 지정하여 부분 인덱스를 추론할 수 있습니다.

  ```pycon+sql
  >>> stmt = insert(my_table).values(user_email="a@b.com", data="inserted data")

  >>> do_update_stmt = stmt.on_conflict_do_update(
  ...     index_elements=[my_table.c.user_email],
  ...     index_where=my_table.c.user_email.like("%@gmail.com"),
  ...     set_=dict(data=stmt.excluded.data),
  ... )

  >>> print(do_update_stmt)
  INSERT INTO my_table (data, user_email) VALUES (?, ?)
  ON CONFLICT (user_email)
  WHERE user_email LIKE '%@gmail.com'
  DO UPDATE SET data = excluded.data
  ```

### SET 절

`ON CONFLICT...DO UPDATE`는 새 값과 삽입하려던 값을 임의로 조합하여 이미 존재하는 행을 업데이트하는 데 사용됩니다. 이러한 값은 [`Insert.on_conflict_do_update.set_`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.set_ "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수를 사용하여 지정합니다. 이 매개변수는 UPDATE에 사용할 직접 값으로 구성된 딕셔너리를 받습니다.

```pycon+sql
>>> stmt = insert(my_table).values(id="some_id", data="inserted value")

>>> do_update_stmt = stmt.on_conflict_do_update(
...     index_elements=["id"], set_=dict(data="updated value")
... )

>>> print(do_update_stmt)
INSERT INTO my_table (id, data) VALUES (?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?
```

경고

[`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 메서드는 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")를 사용하여 지정한 것과 같은 Python 쪽 기본 UPDATE 값이나 생성 함수를 고려하지 **않습니다**. 이러한 값은 [`Insert.on_conflict_do_update.set_`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.set_ "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 딕셔너리에 수동으로 지정하지 않는 한 ON CONFLICT 스타일의 UPDATE에서 실행되지 않습니다.

### 제외된(excluded) INSERT 값을 사용하여 업데이트하기

삽입하려던 행을 참조하기 위해 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 객체의 어트리뷰트로 특별한 별칭 [`Insert.excluded`](#sqlalchemy.dialects.sqlite.Insert.excluded "sqlalchemy.dialects.sqlite.Insert.excluded")를 사용할 수 있습니다. 이 객체는 열에 “excluded.” 접두사를 생성하며, 이는 제약 조건이 실패하지 않았다면 삽입되었을 값으로 행을 업데이트하도록 DO UPDATE에 알려 줍니다.

```pycon+sql
>>> stmt = insert(my_table).values(
...     id="some_id", data="inserted value", author="jlh"
... )

>>> do_update_stmt = stmt.on_conflict_do_update(
...     index_elements=["id"],
...     set_=dict(data="updated value", author=stmt.excluded.author),
... )

>>> print(do_update_stmt)
INSERT INTO my_table (id, data, author) VALUES (?, ?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?, author = excluded.author
```

### 추가 WHERE 기준

[`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 메서드는 [`Insert.on_conflict_do_update.where`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.where "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수를 사용하여 WHERE 절도 받으며, 이는 UPDATE를 받는 행을 제한합니다.

```pycon+sql
>>> stmt = insert(my_table).values(
...     id="some_id", data="inserted value", author="jlh"
... )

>>> on_update_stmt = stmt.on_conflict_do_update(
...     index_elements=["id"],
...     set_=dict(data="updated value", author=stmt.excluded.author),
...     where=(my_table.c.status == 2),
... )
>>> print(on_update_stmt)
INSERT INTO my_table (id, data, author) VALUES (?, ?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?, author = excluded.author
WHERE my_table.status = ?
```

### DO NOTHING으로 행 건너뛰기

고유 제약 조건과 충돌이 발생하면 `ON CONFLICT`를 사용하여 행 삽입을 완전히 건너뛸 수 있습니다. 아래에서는 [`Insert.on_conflict_do_nothing()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") 메서드를 사용하여 이를 보여 줍니다.

```pycon+sql
>>> stmt = insert(my_table).values(id="some_id", data="inserted value")
>>> stmt = stmt.on_conflict_do_nothing(index_elements=["id"])
>>> print(stmt)
INSERT INTO my_table (id, data) VALUES (?, ?) ON CONFLICT (id) DO NOTHING
```

열이나 제약 조건을 지정하지 않고 `DO NOTHING`을 사용하면, 발생하는 모든 고유성 위반에 대해 INSERT를 건너뛰는 효과가 있습니다.

```pycon+sql
>>> stmt = insert(my_table).values(id="some_id", data="inserted value")
>>> stmt = stmt.on_conflict_do_nothing()
>>> print(stmt)
INSERT INTO my_table (id, data) VALUES (?, ?) ON CONFLICT DO NOTHING
```

### 여러 ON CONFLICT 절 지정하기

SQLite는 하나의 INSERT 문 안에 둘 이상의 `ON CONFLICT` 절을 허용합니다. 따라서 [`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 및 [`Insert.on_conflict_do_nothing()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") 메서드는 같은 구성 요소에 대해 반복해서 호출할 수 있고 서로 조합할 수도 있습니다. 각 절은 설정된 순서대로 렌더링됩니다.

```pycon+sql
>>> stmt = insert(my_table).values(id="some_id", data="inserted value")
>>> stmt = stmt.on_conflict_do_update(
...     index_elements=["id"], set_=dict(data="updated value")
... ).on_conflict_do_nothing(index_elements=["data"])
>>> print(stmt)
INSERT INTO my_table (id, data) VALUES (?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?
ON CONFLICT (data) DO NOTHING
```

SQLite는 주어진 순서대로 절을 검사하고 특정 행에는 그중 최대 하나만 적용합니다. 이는 위반된 제약 조건과 일치하는 충돌 대상을 가진 첫 번째 절입니다.

문의 마지막 `ON CONFLICT` 절만 충돌 대상을 생략할 수 있으며, 이 경우 앞의 절에서 아직 처리되지 않은 모든 고유성 위반에 대해 실행됩니다. 따라서 [`Insert.on_conflict_do_nothing.index_elements`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing.params.index_elements "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing")를 생략하는 [`Insert.on_conflict_do_nothing()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") 호출은 마지막으로 설정되는 절이어야 하며, 그렇지 않으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

```pycon+sql
>>> stmt = insert(my_table).values(id="some_id", data="inserted value")
>>> stmt = stmt.on_conflict_do_update(
...     index_elements=["id"], set_=dict(data="updated value")
... ).on_conflict_do_nothing()
>>> print(stmt)
INSERT INTO my_table (id, data) VALUES (?, ?)
ON CONFLICT (id) DO UPDATE SET data = ?
ON CONFLICT DO NOTHING
```

버전 2.1에 추가: 하나의 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에 여러 `ON CONFLICT` 절을 설정할 수 있습니다.

## 타입 리플렉션

SQLite 타입은 타입의 문자열 이름이 보통 “타입”과 일대일로 대응하지 않는다는 점에서 대부분의 다른 데이터베이스 백엔드와 다릅니다. 대신 SQLite는 타입에 대한 문자열 일치 패턴을 기반으로 열별 타입 지정 동작을 다섯 가지 이른바 “타입 친화성” 중 하나에 연결합니다.

SQLAlchemy의 리플렉션 과정은 타입을 검사할 때 간단한 조회 테이블을 사용하여 반환된 키워드를 제공되는 SQLAlchemy 타입에 연결합니다. 이 조회 테이블은 다른 모든 방언과 마찬가지로 SQLite 방언 안에 있습니다. 그러나 SQLite 방언에는 특정 타입 이름을 조회 맵에서 찾지 못했을 때를 위한 다른 “대체” 루틴이 있습니다. 이 경우 <https://www.sqlite.org/datatype3.html> 2.1절에 있는 SQLite의 “타입 친화성” 체계를 구현합니다.

제공되는 타입 맵은 다음 타입에 대해 정확한 문자열 이름 일치로 직접 연결합니다.

[`BIGINT`](../core/type_basics.md#sqlalchemy.types.BIGINT "sqlalchemy.types.BIGINT"), [`BLOB`](../core/type_basics.md#sqlalchemy.types.BLOB "sqlalchemy.types.BLOB"),
[`BOOLEAN`](../core/type_basics.md#sqlalchemy.types.BOOLEAN "sqlalchemy.types.BOOLEAN"), [`BOOLEAN`](../core/type_basics.md#sqlalchemy.types.BOOLEAN "sqlalchemy.types.BOOLEAN"),
[`CHAR`](../core/type_basics.md#sqlalchemy.types.CHAR "sqlalchemy.types.CHAR"), [`DATE`](../core/type_basics.md#sqlalchemy.types.DATE "sqlalchemy.types.DATE"),
[`DATETIME`](../core/type_basics.md#sqlalchemy.types.DATETIME "sqlalchemy.types.DATETIME"), [`FLOAT`](../core/type_basics.md#sqlalchemy.types.FLOAT "sqlalchemy.types.FLOAT"),
[`DECIMAL`](../core/type_basics.md#sqlalchemy.types.DECIMAL "sqlalchemy.types.DECIMAL"), [`FLOAT`](../core/type_basics.md#sqlalchemy.types.FLOAT "sqlalchemy.types.FLOAT"),
[`INTEGER`](../core/type_basics.md#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER"), [`INTEGER`](../core/type_basics.md#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER"),
[`NUMERIC`](../core/type_basics.md#sqlalchemy.types.NUMERIC "sqlalchemy.types.NUMERIC"), [`REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL"),
[`SMALLINT`](../core/type_basics.md#sqlalchemy.types.SMALLINT "sqlalchemy.types.SMALLINT"), [`TEXT`](../core/type_basics.md#sqlalchemy.types.TEXT "sqlalchemy.types.TEXT"),
[`TIME`](../core/type_basics.md#sqlalchemy.types.TIME "sqlalchemy.types.TIME"), [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP"),
[`VARCHAR`](../core/type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR"), [`NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR"),
[`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR")

타입 이름이 위의 타입 중 하나와 일치하지 않으면 대신 “타입 친화성” 조회가 사용됩니다.

- 타입 이름에 문자열 `INT`가 포함되어 있으면 [`INTEGER`](../core/type_basics.md#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER")가 반환됩니다
- 타입 이름에 문자열 `CHAR`, `CLOB` 또는 `TEXT`가 포함되어 있으면 [`TEXT`](../core/type_basics.md#sqlalchemy.types.TEXT "sqlalchemy.types.TEXT")가 반환됩니다
- 타입 이름에 문자열 `BLOB`이 포함되어 있으면 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")이 반환됩니다
- 타입 이름에 문자열 `REAL`, `FLOA` 또는 `DOUB`가 포함되어 있으면 [`REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL")이 반환됩니다.
- 그 밖의 경우에는 [`NUMERIC`](../core/type_basics.md#sqlalchemy.types.NUMERIC "sqlalchemy.types.NUMERIC") 타입이 사용됩니다.

## 부분 인덱스

WHERE 절을 사용하는 인덱스와 같은 부분 인덱스는 DDL 시스템에서 `sqlite_where` 인수를 사용하여 지정할 수 있습니다:

```python
tbl = Table("testtbl", m, Column("data", Integer))
idx = Index(
    "test_idx1",
    tbl.c.data,
    sqlite_where=and_(tbl.c.data > 5, tbl.c.data < 10),
)
```

이 인덱스는 생성 시점에 다음과 같이 렌더링됩니다.

```sql
CREATE INDEX test_idx1 ON testtbl (data)
WHERE data > 5 AND data < 10
```

## 점이 포함된 열 이름

명시적으로 마침표가 포함된 테이블 또는 열 이름을 사용하는 것은 **권장되지 않습니다**. 점은 구문적으로 의미 있는 문자이므로 이는 관계형 데이터베이스 전반에서 일반적으로 좋지 않은 생각이지만, SQLite 버전 **3.10.0**까지의 SQLite 드라이버에는 SQLAlchemy가 결과 집합에서 이러한 점을 걸러 내야 하는 버그가 있습니다.

전적으로 SQLAlchemy 외부에 있는 이 버그는 다음과 같이 보여 줄 수 있습니다:

```python
import sqlite3

assert sqlite3.sqlite_version_info < (
    3,
    10,
    0,
), "bug is fixed in this version"

conn = sqlite3.connect(":memory:")
cursor = conn.cursor()

cursor.execute("create table x (a integer, b integer)")
cursor.execute("insert into x (a, b) values (1, 1)")
cursor.execute("insert into x (a, b) values (2, 2)")

cursor.execute("select x.a, x.b from x")
assert [c[0] for c in cursor.description] == ["a", "b"]

cursor.execute("""
    select x.a, x.b from x where a=1
    union
    select x.a, x.b from x where a=2
    """)
assert [c[0] for c in cursor.description] == ["a", "b"], [
    c[0] for c in cursor.description
]
```

두 번째 어서션이 실패합니다.

```text
Traceback (most recent call last):
  File "test.py", line 19, in <module>
    [c[0] for c in cursor.description]
AssertionError: ['x.a', 'x.b']
```

위에서 드라이버는 테이블 이름을 포함하여 열의 이름을 잘못 보고하는데, 이는 UNION이 없을 때와 전혀 일관되지 않습니다.

SQLAlchemy는 열 이름이 원래 문과 일치하는 방식이 예측 가능하다는 점에 의존하므로, SQLAlchemy 방언은 이를 걸러 낼 수밖에 없습니다:

```python
from sqlalchemy import create_engine

eng = create_engine("sqlite://")
conn = eng.connect()

conn.exec_driver_sql("create table x (a integer, b integer)")
conn.exec_driver_sql("insert into x (a, b) values (1, 1)")
conn.exec_driver_sql("insert into x (a, b) values (2, 2)")

result = conn.exec_driver_sql("select x.a, x.b from x")
assert result.keys() == ["a", "b"]

result = conn.exec_driver_sql("""
    select x.a, x.b from x where a=1
    union
    select x.a, x.b from x where a=2
    """)
assert result.keys() == ["a", "b"]
```

위에서 SQLAlchemy가 점을 걸러 내더라도 *두 이름 모두 여전히 사용할 수 있다*는 점에 유의하세요:

```python
>>> row = result.first()
>>> row["a"]
1
>>> row["x.a"]
1
>>> row["b"]
1
>>> row["x.b"]
1
```

따라서 SQLAlchemy가 적용하는 우회 방법은 공개 API의 [`CursorResult.keys()`](../core/connections.md#sqlalchemy.engine.CursorResult.keys "sqlalchemy.engine.CursorResult.keys")와 `Row.keys()`에만 영향을 줍니다. 애플리케이션이 점을 포함하는 열 이름을 사용할 수밖에 없고, [`CursorResult.keys()`](../core/connections.md#sqlalchemy.engine.CursorResult.keys "sqlalchemy.engine.CursorResult.keys") 및 `Row.keys()` 기능이 이러한 점이 있는 이름을 수정하지 않고 반환해야 하는 매우 특수한 경우에는, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별로 `sqlite_raw_colnames` 실행 옵션을 제공하거나:

```python
result = conn.execution_options(sqlite_raw_colnames=True).exec_driver_sql(
    """
    select x.a, x.b from x where a=1
    union
    select x.a, x.b from x where a=2
    """
)
assert result.keys() == ["x.a", "x.b"]
```

또는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별로 제공할 수 있습니다:

```python
engine = create_engine(
    "sqlite://", execution_options={"sqlite_raw_colnames": True}
)
```

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 실행 옵션을 사용할 때는 **UNION을 사용하는 Core 및 ORM 쿼리가 제대로 동작하지 않을 수 있다**는 점에 유의하세요.

## SQLite 전용 테이블 옵션

CREATE TABLE의 한 가지 옵션은 SQLite 방언이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소와 함께 직접 지원합니다.

- `WITHOUT ROWID`:

  ```python
  Table("some_table", metadata, ..., sqlite_with_rowid=False)
  ```

- `STRICT`:

  ```python
  Table("some_table", metadata, ..., sqlite_strict=True)
  ```

  버전 2.0.37에 추가.

두 옵션 모두 리플렉션됩니다. 따라서 두 키워드 중 하나를 사용하여 생성된 데이터베이스에서 자동 로드된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 테이블을 다시 생성할 때 해당 키워드를 다시 렌더링합니다. 리플렉션된 값은 `Inspector.get_table_options()`에서 직접 확인할 수도 있습니다.

버전 2.0.53에 추가: `WITHOUT ROWID` 및 `STRICT` 테이블 옵션에 대한 리플렉션 지원을 추가했습니다.

더 보기

[SQLite CREATE TABLE 옵션](https://www.sqlite.org/lang_createtable.html)

## 내부 스키마 테이블 리플렉션하기

테이블 리스트를 반환하는 리플렉션 메서드는 이른바 “SQLite 내부 스키마 객체” 이름을 생략합니다. SQLite는 `sqlite_` 접두사가 붙은 모든 객체 이름을 이러한 이름으로 간주합니다. 이러한 객체의 예로는 `AUTOINCREMENT` 열 매개변수를 사용할 때 생성되는 `sqlite_sequence` 테이블이 있습니다. 이러한 객체를 반환하려면 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 또는 [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")와 같은 메서드에 `sqlite_include_internal=True` 매개변수를 전달할 수 있습니다.

버전 2.0에 추가: `sqlite_include_internal=True` 매개변수를 추가했습니다. 이전에는 SQLAlchemy 리플렉션 메서드가 이러한 테이블을 무시하지 않았습니다.

참고

`sqlite_include_internal` 매개변수는 `sqlite_master`와 같은 스키마에 있는 “시스템” 테이블을 가리키지 않습니다.

더 보기

[SQLite Internal Schema Objects](https://www.sqlite.org/fileformat2.html#intschema) - SQLite 문서.

## SQLite 데이터 타입

모든 SQLAlchemy 방언과 마찬가지로, SQLite에서 유효한 것으로 알려진 모든 대문자 타입은 [`sqlalchemy.types`](../core/type_basics.md#module-sqlalchemy.types "sqlalchemy.types")에서 유래하든 로컬 방언에서 유래하든 최상위 방언에서 임포트할 수 있습니다:

```python
from sqlalchemy.dialects.sqlite import (
    BLOB,
    BOOLEAN,
    CHAR,
    DATE,
    DATETIME,
    DECIMAL,
    FLOAT,
    INTEGER,
    NUMERIC,
    JSON,
    SMALLINT,
    TEXT,
    TIME,
    TIMESTAMP,
    VARCHAR,
)
```

| 객체 이름 | 설명 |
| --- | --- |
| [DATE](#sqlalchemy.dialects.sqlite.DATE) | 문자열을 사용하여 SQLite에서 Python date 객체를 표현합니다. |
| [DATETIME](#sqlalchemy.dialects.sqlite.DATETIME) | 문자열을 사용하여 SQLite에서 Python datetime 객체를 표현합니다. |
| [JSON](#sqlalchemy.dialects.sqlite.JSON) | SQLite JSON 타입입니다. |
| [JSONB](#sqlalchemy.dialects.sqlite.JSONB) | SQLite JSONB 타입입니다. |
| [TIME](#sqlalchemy.dialects.sqlite.TIME) | 문자열을 사용하여 SQLite에서 Python time 객체를 표현합니다. |

***class* sqlalchemy.dialects.sqlite.DATETIME**
  *상속 원본*: `sqlalchemy.dialects.sqlite.base._DateTimeMixin`, [`sqlalchemy.types.DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

  문자열을 사용하여 SQLite에서 Python datetime 객체를 표현합니다.

  기본 문자열 저장 형식은 다음과 같습니다:

  ```python
  "%(year)04d-%(month)02d-%(day)02d %(hour)02d:%(minute)02d:%(second)02d.%(microsecond)06d"
  ```

  e.g.:

  ```text
  2021-03-15 12:05:57.105542
  ```

  들어오는 저장 형식은 기본적으로 Python `datetime.fromisoformat()` 함수를 사용하여 파싱됩니다.

  버전 2.0에서 변경: 기본 datetime 문자열 파싱에 `datetime.fromisoformat()`이 사용됩니다.

  `storage_format` 및 `regexp` 매개변수를 사용하여 저장 형식을 어느 정도 사용자 지정할 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  import re
  from sqlalchemy.dialects.sqlite import DATETIME

  dt = DATETIME(
      storage_format=(
          "%(year)04d/%(month)02d/%(day)02d %(hour)02d:%(minute)02d:%(second)02d"
      ),
      regexp=r"(\d+)/(\d+)/(\d+) (\d+):(\d+):(\d+)",
  )
  ```

  **매개변수:**
    - **truncate_microseconds** – `True`이면 datetime에서 마이크로초를 잘라 냅니다. `storage_format` 또는 `regexp`와 함께 지정할 수 없습니다.
    - **storage_format** – year, month, day, hour, minute, second, microsecond 키가 있는 딕셔너리에 적용될 형식 문자열입니다.
    - **regexp** – 들어오는 결과 행에 적용될 정규 표현식으로, 들어오는 문자열을 파싱하는 데 `datetime.fromisoformat()`을 사용하는 것을 대체합니다. 정규 표현식에 명명된 그룹이 있으면 결과 일치 딕셔너리가 Python datetime() 생성자에 키워드 인수로 적용됩니다. 그렇지 않고 위치 그룹을 사용하면 `*map(int, match_obj.groups(0))`을 통해 위치 인수로 datetime() 생성자를 호출합니다.

***class* sqlalchemy.dialects.sqlite.DATE**
  *상속 원본*: `sqlalchemy.dialects.sqlite.base._DateTimeMixin`, [`sqlalchemy.types.Date`](../core/type_basics.md#sqlalchemy.types.Date "sqlalchemy.types.Date")

  문자열을 사용하여 SQLite에서 Python date 객체를 표현합니다.

  기본 문자열 저장 형식은 다음과 같습니다:

  ```python
  "%(year)04d-%(month)02d-%(day)02d"
  ```

  e.g.:

  ```text
  2011-03-15
  ```

  들어오는 저장 형식은 기본적으로 Python `date.fromisoformat()` 함수를 사용하여 파싱됩니다.

  버전 2.0에서 변경: 기본 date 문자열 파싱에 `date.fromisoformat()`이 사용됩니다.

  `storage_format` 및 `regexp` 매개변수를 사용하여 저장 형식을 어느 정도 사용자 지정할 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  import re
  from sqlalchemy.dialects.sqlite import DATE

  d = DATE(
      storage_format="%(month)02d/%(day)02d/%(year)04d",
      regexp=re.compile("(?P<month>\d+)/(?P<day>\d+)/(?P<year>\d+)"),
  )
  ```

  **매개변수:**
    - **storage_format** – year, month, day 키가 있는 딕셔너리에 적용될 형식 문자열입니다.
    - **regexp** – 들어오는 결과 행에 적용될 정규 표현식으로, 들어오는 문자열을 파싱하는 데 `date.fromisoformat()`을 사용하는 것을 대체합니다. 정규 표현식에 명명된 그룹이 있으면 결과 일치 딕셔너리가 Python date() 생성자에 키워드 인수로 적용됩니다. 그렇지 않고 위치 그룹을 사용하면 `*map(int, match_obj.groups(0))`을 통해 위치 인수로 date() 생성자를 호출합니다.

***class* sqlalchemy.dialects.sqlite.JSON**
  *상속 원본*: [`sqlalchemy.types.JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")

  SQLite JSON 타입입니다.

  SQLite는 버전 3.9부터 [JSON1](https://www.sqlite.org/json1.html) 확장을 통해 JSON을 지원합니다. [JSON1](https://www.sqlite.org/json1.html)은 [로드 가능한 확장](https://www.sqlite.org/loadext.html)이므로 사용할 수 없거나 런타임에 로드해야 할 수 있다는 점에 유의하세요.

  기본 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 SQLite 백엔드에서 사용하면 [`JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")이 자동으로 사용됩니다.

  더 보기

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") - 범용 크로스 플랫폼 JSON 데이터 타입의 주 문서.

  [`JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON") 타입은 JSON 값의 영속화와 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 제공하는 핵심 인덱스 연산을 지원합니다. 이를 위해 데이터베이스 수준에서 `JSON_QUOTE` 함수로 래핑된 `JSON_EXTRACT` 함수를 렌더링하도록 연산을 조정합니다. 결과가 항상 JSON 문자열 값이 되도록 추출된 값은 따옴표로 감쌉니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.sqlite.JSON.__init__)() | [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.sqlite.JSON.`](#sqlalchemy.dialects.sqlite.JSON)__init__(*none_as_null: bool = False*)**
    *상속 원본*: [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")의 `sqlalchemy.types.JSON.__init__` 메서드

    [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다.

    **매개변수:**
      **none_as_null=False** –

      True이면 값 `None`을 `null`의 JSON 인코딩이 아니라 SQL NULL 값으로 저장합니다. 이 플래그가 False일 때도 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소를 사용하여 NULL 값을 저장할 수 있다는 점에 유의하세요. 이 구성 요소는 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입이 SQL NULL로 특별히 해석하는 매개변수 값으로 직접 전달할 수 있습니다:

      ```python
      from sqlalchemy import null

      conn.execute(table.insert(), {"data": null()})
      ```

      참고

      [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")은 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 값에는 적용되지 **않습니다**. 이 매개변수에 `None` 값을 전달하는 것은 “기본값이 없음”을 뜻합니다.

      또한 SQL 비교 표현식에서 사용할 때 Python 값 `None`은 계속 JSON NULL이 아니라 SQL null을 가리킵니다. [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그는 명시적으로 INSERT 문이나 UPDATE 문 안에서 값을 **저장**하는 것을 가리킵니다. JSON null과 비교하려는 SQL 표현식에는 [`JSON.NULL`](../core/type_basics.md#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL") 값을 사용해야 합니다.

      더 보기

      [`JSON.NULL`](../core/type_basics.md#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")

***class* sqlalchemy.dialects.sqlite.JSONB**
  *상속 원본*: [`sqlalchemy.dialects.sqlite.json.JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.json.JSON")

  SQLite JSONB 타입입니다.

  SQLite 버전 3.45.0부터 사용할 수 있는 SQLite의 바이너리 JSONB 형식으로 JSON 데이터를 저장합니다. 바이너리 형식은 텍스트 기반 [`JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON") 타입보다 더 간결하고 파싱이 빠릅니다.

  값은 `jsonb()` SQL 함수를 사용하여 투명하게 저장되고 `json()` SQL 함수를 통해 텍스트 JSON으로 조회되므로, Python 쪽은 [`JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")과 동일하게 동작합니다.

  버전 2.1b3에 추가.

  더 보기

  [`JSON`](#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")

  <https://sqlite.org/jsonb.html>

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.sqlite.JSONB.__init__)() | [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.sqlite.JSONB.`](#sqlalchemy.dialects.sqlite.JSONB)__init__(*none_as_null: bool = False*)**
    *상속 원본*: [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")의 `sqlalchemy.types.JSON.__init__` 메서드

    [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다.

    **매개변수:**
      **none_as_null=False** –

      True이면 값 `None`을 `null`의 JSON 인코딩이 아니라 SQL NULL 값으로 저장합니다. 이 플래그가 False일 때도 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소를 사용하여 NULL 값을 저장할 수 있다는 점에 유의하세요. 이 구성 요소는 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입이 SQL NULL로 특별히 해석하는 매개변수 값으로 직접 전달할 수 있습니다:

      ```python
      from sqlalchemy import null

      conn.execute(table.insert(), {"data": null()})
      ```

      참고

      [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")은 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 값에는 적용되지 **않습니다**. 이 매개변수에 `None` 값을 전달하는 것은 “기본값이 없음”을 뜻합니다.

      또한 SQL 비교 표현식에서 사용할 때 Python 값 `None`은 계속 JSON NULL이 아니라 SQL null을 가리킵니다. [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그는 명시적으로 INSERT 문이나 UPDATE 문 안에서 값을 **저장**하는 것을 가리킵니다. JSON null과 비교하려는 SQL 표현식에는 [`JSON.NULL`](../core/type_basics.md#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL") 값을 사용해야 합니다.

      더 보기

      [`JSON.NULL`](../core/type_basics.md#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")

***class* sqlalchemy.dialects.sqlite.TIME**
  *상속 원본*: `sqlalchemy.dialects.sqlite.base._DateTimeMixin`, [`sqlalchemy.types.Time`](../core/type_basics.md#sqlalchemy.types.Time "sqlalchemy.types.Time")

  문자열을 사용하여 SQLite에서 Python time 객체를 표현합니다.

  기본 문자열 저장 형식은 다음과 같습니다:

  ```python
  "%(hour)02d:%(minute)02d:%(second)02d.%(microsecond)06d"
  ```

  e.g.:

  ```text
  12:05:57.10558
  ```

  들어오는 저장 형식은 기본적으로 Python `time.fromisoformat()` 함수를 사용하여 파싱됩니다.

  버전 2.0에서 변경: 기본 time 문자열 파싱에 `time.fromisoformat()`이 사용됩니다.

  `storage_format` 및 `regexp` 매개변수를 사용하여 저장 형식을 어느 정도 사용자 지정할 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  import re
  from sqlalchemy.dialects.sqlite import TIME

  t = TIME(
      storage_format="%(hour)02d-%(minute)02d-%(second)02d-%(microsecond)06d",
      regexp=re.compile("(\d+)-(\d+)-(\d+)-(?:-(\d+))?"),
  )
  ```

  **매개변수:**
    - **truncate_microseconds** – `True`이면 time에서 마이크로초를 잘라 냅니다. `storage_format` 또는 `regexp`와 함께 지정할 수 없습니다.
    - **storage_format** – hour, minute, second, microsecond 키가 있는 딕셔너리에 적용될 형식 문자열입니다.
    - **regexp** – 들어오는 결과 행에 적용될 정규 표현식으로, 들어오는 문자열을 파싱하는 데 `datetime.fromisoformat()`을 사용하는 것을 대체합니다. 정규 표현식에 명명된 그룹이 있으면 결과 일치 딕셔너리가 Python time() 생성자에 키워드 인수로 적용됩니다. 그렇지 않고 위치 그룹을 사용하면 `*map(int, match_obj.groups(0))`을 통해 위치 인수로 time() 생성자를 호출합니다.

## SQLite DML 구성 요소

| 객체 이름 | 설명 |
| --- | --- |
| [insert](#sqlalchemy.dialects.sqlite.insert)(table) | sqlite 전용 변형인 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소를 생성합니다. |
| [Insert](#sqlalchemy.dialects.sqlite.Insert) | INSERT의 SQLite 전용 구현입니다. |

***function* sqlalchemy.dialects.sqlite.insert(*table: _DMLTableArgument*) → [Insert](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")**
  sqlite 전용 변형인 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소를 생성합니다.

  [`sqlalchemy.dialects.sqlite.insert()`](#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert") 함수는 [`sqlalchemy.dialects.sqlite.Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert")를 생성합니다. 이 클래스는 SQLAlchemy Core에서 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 함수를 사용하여 생성할 수 있는, 방언에 구애받지 않는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 기반으로 합니다.

  [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에는 추가 메서드 [`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update"), [`Insert.on_conflict_do_nothing()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing")이 포함됩니다.

***class* sqlalchemy.dialects.sqlite.Insert**
  *상속 원본*: [`sqlalchemy.sql.expression.Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")

  INSERT의 SQLite 전용 구현입니다.

  ON CONFLICT와 같은 SQLite 전용 구문을 위한 메서드를 추가합니다.

  [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 객체는 [`sqlalchemy.dialects.sqlite.insert()`](#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert") 함수를 사용하여 생성합니다.

  버전 1.4에 추가.

  더 보기

  [INSERT…ON CONFLICT(업서트)](#sqlite-on-conflict-insert)

  | Member Name | 설명 |
  | --- | --- |
  | [excluded](#sqlalchemy.dialects.sqlite.Insert.excluded) | ON CONFLICT 문을 위한 `excluded` 네임스페이스를 제공합니다 |
  | [inherit_cache](#sqlalchemy.dialects.sqlite.Insert.inherit_cache) | 이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [on_conflict_do_nothing](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing)() | ON CONFLICT 절에 DO NOTHING 동작을 지정합니다. |
  | [on_conflict_do_update](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update)() | ON CONFLICT 절에 DO UPDATE SET 동작을 지정합니다. |

  ***attribute* [`sqlalchemy.dialects.sqlite.Insert.`](#sqlalchemy.dialects.sqlite.Insert)excluded**
    ON CONFLICT 문을 위한 `excluded` 네임스페이스를 제공합니다

    SQLite의 ON CONFLICT 절에서는 `excluded`라고 하는, 삽입될 예정이었던 행을 참조할 수 있습니다. 이 어트리뷰트는 이 행의 모든 열을 참조할 수 있게 제공합니다.

    팁

    [`Insert.excluded`](#sqlalchemy.dialects.sqlite.Insert.excluded "sqlalchemy.dialects.sqlite.Insert.excluded") 어트리뷰트는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")의 인스턴스이며, [테이블과 열에 접근하기](../core/metadata.md#metadata-tables-and-columns)에서 설명하는 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션과 같은 인터페이스를 제공합니다. 이 컬렉션에서 일반적인 이름은 어트리뷰트처럼 접근할 수 있지만(예: `stmt.excluded.some_column`), 특수한 이름과 딕셔너리 메서드 이름은 `stmt.excluded["column name"]` 또는 `stmt.excluded["values"]`와 같이 인덱스 접근을 사용해야 합니다. 추가 예제는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")의 docstring을 참고하세요.

  ***attribute* [`sqlalchemy.dialects.sqlite.Insert.`](#sqlalchemy.dialects.sqlite.Insert)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](../core/compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.dialects.sqlite.Insert.`](#sqlalchemy.dialects.sqlite.Insert)on_conflict_do_nothing(*index_elements: Iterable[[Column](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any] | str | DDLConstraintColumnRole] | None = None*, *index_where: WhereHavingRole | None = None*) → Self**
    ON CONFLICT 절에 DO NOTHING 동작을 지정합니다.

    이 메서드는 같은 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에 대해 두 번 이상 호출할 수 있고 [`Insert.on_conflict_do_update()`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")와 조합할 수 있으며, 각 `ON CONFLICT` 절은 설정된 순서대로 렌더링됩니다. SQLite는 문의 마지막 `ON CONFLICT` 절에서만 충돌 대상을 생략할 수 있게 하므로, [`Insert.on_conflict_do_nothing.index_elements`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing.params.index_elements "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing")를 생략하는 호출은 마지막으로 설정되는 절이어야 하며, 그렇지 않으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

    버전 2.1에 추가: 하나의 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에 여러 `ON CONFLICT` 절을 설정할 수 있습니다.

    더 보기

    [여러 ON CONFLICT 절 지정하기](#sqlite-on-conflict-multiple)

    **매개변수:**
      - **index_elements** – 대상 인덱스 또는 고유 제약 조건을 추론하는 데 사용될 문자열 열 이름, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 기타 열 표현식 객체로 구성된 시퀀스입니다.
      - **index_where** – 조건부 대상 인덱스를 추론하는 데 사용할 수 있는 추가 WHERE 기준입니다.

  ***method* [`sqlalchemy.dialects.sqlite.Insert.`](#sqlalchemy.dialects.sqlite.Insert)on_conflict_do_update(*index_elements: Iterable[[Column](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any] | str | DDLConstraintColumnRole] | None = None*, *index_where: WhereHavingRole | None = None*, *set_: Mapping[Any, Any] | [ColumnCollection](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.base.ColumnCollection")[Any, Any] | None = None*, *where: WhereHavingRole | None = None*) → Self**
    ON CONFLICT 절에 DO UPDATE SET 동작을 지정합니다.

    이 메서드는 같은 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에 대해 두 번 이상 호출할 수 있으며, 각 `ON CONFLICT` 절은 설정된 순서대로 렌더링됩니다.

    버전 2.1에 추가: 하나의 [`Insert`](#sqlalchemy.dialects.sqlite.Insert "sqlalchemy.dialects.sqlite.Insert") 구성 요소에 여러 `ON CONFLICT` 절을 설정할 수 있습니다.

    더 보기

    [여러 ON CONFLICT 절 지정하기](#sqlite-on-conflict-multiple)

    **매개변수:**
      - **index_elements** – 대상 인덱스 또는 고유 제약 조건을 추론하는 데 사용될 문자열 열 이름, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 기타 열 표현식 객체로 구성된 시퀀스입니다.
      - **index_where** – 조건부 대상 인덱스를 추론하는 데 사용할 수 있는 추가 WHERE 기준입니다.
      - **set_** –

        수행할 `SET` 동작을 지정하는 딕셔너리 또는 기타 매핑 객체입니다. 키는 대상 테이블의 열 이름이거나, 대상 테이블의 열과 일치하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 또는 기타 ORM 매핑된 열이며, 값은 표현식 또는 리터럴입니다.

        버전 1.4에 추가: [`Insert.on_conflict_do_update.set_`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.set_ "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수는 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 키로 지원합니다.

        경고

        이 딕셔너리는 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")를 사용하여 지정한 것과 같은, Python에서 지정한 기본 UPDATE 값이나 생성 함수를 고려하지 **않습니다**. 이러한 값은 [`Insert.on_conflict_do_update.set_`](#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update.params.set_ "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 딕셔너리에 수동으로 지정하지 않는 한 ON CONFLICT 스타일의 UPDATE에서 실행되지 않습니다.
      - **where** – 선택적 인수입니다. `DO UPDATE SET`의 영향을 받는 행을 제한하는 `WHERE` 절을 나타내는 표현식 객체입니다. `WHERE` 조건을 충족하지 않는 행은 업데이트되지 않습니다(이러한 행에 대해서는 사실상 `DO NOTHING`입니다).

## Pysqlite

pysqlite 드라이버를 통한 SQLite 데이터베이스 지원입니다. pysqlite는 Python 배포판에 포함된 sqlite3 모듈과 같은 드라이버입니다.

### DBAPI

pysqlite의 문서와 다운로드 정보(해당하는 경우): <https://docs.python.org/library/sqlite3.html>

### 연결하기

연결 문자열:

```python
sqlite+pysqlite:///file_path
```

### 드라이버

`sqlite3` Python DBAPI는 모든 최신 Python 버전에서 표준이며, cPython 및 Pypy에서는 추가 설치가 필요하지 않습니다.

### 연결 문자열

SQLite 데이터베이스의 파일 지정은 URL의 “데이터베이스” 부분으로 간주됩니다. SQLAlchemy URL의 형식은 다음과 같습니다.

```text
driver://user:pass@host/database
```

이는 실제로 사용할 파일 이름이 세 번째 슬래시의 **오른쪽** 문자부터 시작된다는 의미입니다. 따라서 상대 파일 경로에 연결하는 방법은 다음과 같습니다:

```python
# relative path
e = create_engine("sqlite:///path/to/database.db")
```

슬래시로 시작하는 절대 경로를 사용하려면 슬래시가 **네 개** 필요합니다:

```python
# absolute path
e = create_engine("sqlite:////path/to/database.db")
```

Windows 경로를 사용하려면 일반적인 드라이브 지정과 백슬래시를 사용할 수 있습니다. 아마 이중 백슬래시가 필요할 것입니다:

```python
# absolute path on Windows
e = create_engine("sqlite:///C:\\path\\to\\database.db")
```

sqlite `:memory:` 데이터베이스를 사용하려면 `sqlite:///:memory:`를 사용하여 파일 이름으로 지정하세요. 파일 경로 없이 `sqlite://`만 지정하는 경우의 기본값이기도 합니다:

```python
# in-memory database (note three slashes)
e = create_engine("sqlite:///:memory:")
# also in-memory database
e2 = create_engine("sqlite://")
```

#### URI 연결

최신 버전의 SQLite는 [드라이버 수준 URI](https://www.sqlite.org/uri.html)를 사용하는 다른 연결 시스템을 지원하며, 이는 “읽기 전용”과 같은 옵션을 비롯한 추가 드라이버 수준 인수를 전달할 수 있다는 장점이 있습니다. Python sqlite3 드라이버는 최신 Python 3 버전에서 이 모드를 지원합니다. SQLAlchemy pysqlite 드라이버는 URL 쿼리 문자열에 “uri=true”를 지정하여 이 사용 모드를 지원합니다. SQLite 수준 “URI”는 SQLAlchemy URL의 “데이터베이스” 부분으로 유지됩니다(즉 슬래시 다음에 옵니다):

```python
e = create_engine("sqlite:///file:path/to/database?mode=ro&uri=true")
```

참고

“uri=true” 매개변수는 URL의 **쿼리 문자열**에 나타나야 합니다. [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 매개변수 딕셔너리에만 있으면 현재는 예상대로 동작하지 않습니다.

이 로직은 Python sqlite3 드라이버에 속하는 매개변수와 SQLite URI에 속하는 매개변수를 분리하여, SQLAlchemy의 쿼리 문자열과 SQLite의 쿼리 문자열이 동시에 존재하는 상황을 조정합니다. 이는 드라이버의 Python 쪽에서 받는 것으로 알려진 매개변수의 고정 목록을 사용하여 이루어집니다. 예를 들어 Python sqlite3의 “timeout” 및 “check_same_thread” 매개변수와 SQLite의 “mode” 및 “nolock” 매개변수를 함께 나타내는 URL을 포함하려면, 모두 쿼리 문자열에 함께 전달할 수 있습니다:

```python
e = create_engine(
    "sqlite:///file:path/to/database?"
    "check_same_thread=true&timeout=10&mode=ro&nolock=1&uri=true"
)
```

위에서 pysqlite / sqlite3 DBAPI에는 다음과 같이 인수가 전달됩니다:

```python
sqlite3.connect(
    "file:path/to/database?mode=ro&nolock=1",
    check_same_thread=True,
    timeout=10,
    uri=True,
)
```

앞으로 Python 드라이버나 네이티브 드라이버에 추가될 매개변수에 관해서는, SQLite URI 체계에 추가된 새 매개변수 이름은 이 체계에서 자동으로 수용됩니다. Python 드라이버 쪽에 추가된 새 매개변수 이름은 SQLAlchemy에서 방언 지원이 추가될 때까지 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 딕셔너리에 지정하여 수용할 수 있습니다. 가능성은 더 낮지만 네이티브 SQLite 드라이버가 기존의 알려진 Python 드라이버 매개변수(예: “timeout”)와 겹치는 새 매개변수 이름을 추가하는 경우, URL 체계가 이를 계속 지원하려면 SQLAlchemy 방언을 조정해야 합니다.

모든 SQLAlchemy 방언이 항상 그렇듯이, [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 [`create_engine.creator`](../core/engines.md#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine") 매개변수를 사용하면 전체 “URL” 과정을 우회할 수 있습니다. 이 매개변수에는 Python sqlite3 드라이버 수준 연결을 직접 생성하는 사용자 정의 콜러블을 지정할 수 있습니다.

더 보기

[Uniform Resource Identifiers](https://www.sqlite.org/uri.html) - SQLite 문서

### 정규 표현식 지원

버전 1.4에 추가.

[`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 연산자에 대한 지원은 Python의 [re.search](https://docs.python.org/3/library/re.html#re.search) 함수를 사용하여 제공됩니다. SQLite 자체에는 동작하는 정규 표현식 연산자가 포함되어 있지 않으며, 대신 제공되어야 하는 사용자 정의 함수를 호출하는 구현되지 않은 자리표시자 연산자 `REGEXP`가 포함되어 있습니다.

SQLAlchemy의 구현은 다음과 같이 pysqlite [create_function](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.create_function) 훅을 활용합니다:

```python
def regexp(a, b):
    return re.search(a, b) is not None

sqlite_connection.create_function(
    "regexp",
    2,
    regexp,
)
```

SQLite의 REGEXP 연산자가 지원하지 않으므로 현재 별도 인수로서의 정규 표현식 플래그는 지원되지 않습니다. 다만 정규 표현식 문자열 안에 인라인으로 포함할 수 있습니다. 자세한 내용은 [Python regular expressions](https://docs.python.org/3/library/re.html#re.search)를 참고하세요.

더 보기

[Python regular expressions](https://docs.python.org/3/library/re.html#re.search): Python의 정규 표현식 구문에 관한 문서.

### sqlite3 “네이티브” date 및 datetime 타입과의 호환성

pysqlite 드라이버에는 sqlite3.PARSE_DECLTYPES 및 sqlite3.PARSE_COLNAMES 옵션이 있으며, 이는 명시적으로 “date” 또는 “timestamp”로 캐스트된 모든 열이나 표현식을 Python date 또는 datetime 객체로 변환하는 효과가 있습니다. pysqlite 방언과 함께 제공되는 date 및 datetime 타입은 현재 이러한 옵션과 호환되지 않습니다. 이 타입은 마이크로초를 포함하여 ISO date/datetime을 렌더링하지만 pysqlite 드라이버는 그렇지 않기 때문입니다. 또한 SQLAlchemy는 현재 독립형 함수 “current_timestamp” 및 “current_date”가 네이티브로 datetime/date 타입을 반환하는 데 필요한 “cast” 구문을 자동으로 렌더링하지 않습니다. 안타깝게도 pysqlite는 `cursor.description`에 표준 DBAPI 타입을 제공하지 않으므로, SQLAlchemy는 비용이 많이 드는 행별 타입 검사 없이는 이러한 타입을 즉석에서 감지할 방법이 없습니다.

pysqlite의 파싱 옵션은 SQLAlchemy와 함께 사용하는 것이 권장되지 않으며 필요하지도 않다는 점을 염두에 두고, create_engine()에 “native_datetime=True”를 구성하면 PARSE_DECLTYPES의 사용을 강제할 수 있습니다:

```python
engine = create_engine(
    "sqlite://",
    connect_args={
        "detect_types": sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
    },
    native_datetime=True,
)
```

이 플래그를 활성화하면 DATE 및 TIMESTAMP 타입(단, DATETIME이나 TIME 타입은 아닙니다. 벌써 헷갈리시나요?)은 바인딩 매개변수나 결과 처리를 수행하지 않습니다. “func.current_date()”를 실행하면 문자열이 반환됩니다. “func.current_timestamp()”는 SQLAlchemy에서 DATETIME 타입을 반환하는 것으로 등록되어 있으므로, 이 함수는 여전히 SQLAlchemy 수준의 결과 처리를 받습니다.

### 동시성/스레딩/풀링 동작

`sqlite3` DBAPI는 기본적으로 특정 연결을 생성한 스레드가 아닌 다른 스레드에서 사용하는 것을 금지합니다. SQLite가 성숙해지면서 여러 스레드에서의 동작이 개선되었으며, 메모리 전용 데이터베이스를 여러 스레드에서 사용하기 위한 옵션도 포함하게 되었습니다.

이 스레드 금지는 “같은 스레드 확인”이라고 하며, 이 확인을 비활성화하거나 활성화하는 `sqlite3` 매개변수 `check_same_thread`를 사용하여 제어할 수 있습니다. 여기서 SQLAlchemy의 기본 동작은 기본 풀 클래스 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")과의 호환성을 위해, 파일 기반 데이터베이스를 사용할 때마다 자동으로 `check_same_thread`를 `False`로 설정하는 것입니다.

SQLAlchemy `pysqlite` DBAPI는 요청된 SQLite 데이터베이스의 종류에 따라 연결 풀을 다르게 설정합니다.

- `:memory:` SQLite 데이터베이스를 지정하면 방언은 기본적으로 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")을 사용합니다. 이 풀은 스레드당 하나의 연결을 유지하므로, 현재 스레드 안에서 엔진에 대한 모든 접근은 같은 `:memory:` 데이터베이스를 사용합니다. 다른 스레드는 다른 `:memory:` 데이터베이스에 접근합니다. `check_same_thread` 매개변수의 기본값은 `True`입니다.
- 파일 기반 데이터베이스를 지정하면 방언은 연결의 원천으로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용합니다. 동시에 `check_same_thread` 플래그는 재정의하지 않는 한 기본적으로 False로 설정됩니다.

  버전 2.0에서 변경: 이제 SQLite 파일 데이터베이스 엔진은 기본적으로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용합니다. 이전에는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")이 사용되었습니다. [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수를 통해 지정하면 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 클래스를 사용할 수 있습니다.

이 선택은 데이터베이스 이름만을 기준으로 이루어집니다. 특정 풀 클래스를 원하면 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수를 사용하여 명시적으로 지정해야 하며, 이 경우 어떤 선택도 일어나지 않습니다.

버전 2.1부터 폐지됨: 쿼리 문자열에 `mode=memory`를 전달하는 URL에도 현재는 단일 연결 풀 클래스가 주어집니다. 이 동작은 사용 중단되었으며 향후 릴리스에서 제거될 예정이고, 그 시점부터 이러한 URL은 다른 URL과 마찬가지로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 받게 됩니다. 이는 `sqlite:///file:mydb?mode=memory&cache=shared&uri=true`와 같은 URL에 영향을 줍니다. 공유 캐시 데이터베이스는 여러 동시 연결을 지원하므로 이 경우 실제로는 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 적절한 클래스입니다. [공유 캐시 메모리 데이터베이스 사용하기](#pysqlite-uri-shared-cache)를 참고하세요. 현재 동작에 의존하는 애플리케이션은 풀 클래스를 명시적으로 지정해야 합니다.

#### 파일 데이터베이스의 연결 풀링 비활성화하기

`poolclass()` 매개변수에 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 구현을 지정하여 파일 기반 데이터베이스의 풀링을 비활성화할 수 있습니다:

```python
from sqlalchemy import NullPool

engine = create_engine("sqlite:///myfile.db", poolclass=NullPool)
```

[`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 구현은 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 구현하는 연결 재사용이 없기 때문에 반복적인 체크아웃에서 극히 작은 성능 오버헤드가 발생하는 것으로 관찰되었습니다. 그러나 애플리케이션이 파일 잠금 문제를 겪고 있다면 이 클래스를 사용하는 것이 여전히 유익할 수 있습니다.

#### 프리 스레드 Python과 “database is locked” 오류

프리 스레드 Python 빌드에서는 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용할 때처럼 시간이 지남에 따라 서로 다른 스레드가 연결을 사용하면, 한 번에 하나의 스레드만 연결을 사용하더라도 `sqlite3` 드라이버가 멈춘 뒤 `database is locked`를 발생시킬 수 있습니다. 드라이버의 연결별 문 캐시에서 문이 제거될 때, 그 종료 처리가 문을 생성한 스레드로 지연될 수 있습니다. 그 스레드가 다른 연결에서 SQLite의 쓰기 잠금을 보유하고 있고 문을 제거한 스레드가 같은 잠금을 기다리고 있으면, SQLite 사용 중 타임아웃이 만료될 때까지 어느 스레드도 진행할 수 없습니다.

이는 `sqlite3` 드라이버 자체의 문제이며 <https://github.com/python/cpython/issues/162919> 에서 추적되고 있습니다. 이 문제는 런타임에 GIL이 활성화되어 있는지가 아니라 사용 중인 Python 빌드에 따라 달라지는 것으로 관찰되었으므로, `PYTHON_GIL=1`을 우회 방법으로 의존해서는 안 됩니다.

`sqlite3` 드라이버의 문 캐시를 비활성화하면 이 문제를 피할 수 있으며, 이렇게 하면 연결 풀링을 유지할 수 있습니다:

```python
engine = create_engine(
    "sqlite:///myfile.db", connect_args={"cached_statements": 0}
)
```

또는 연결이 스레드 간에 재사용되지 않도록 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 사용할 수 있습니다:

```python
from sqlalchemy import NullPool

engine = create_engine("sqlite:///myfile.db", poolclass=NullPool)
```

더 보기

[#13825](https://www.sqlalchemy.org/trac/ticket/13825)

#### 여러 스레드 또는 코루틴에서 메모리 데이터베이스 사용하기

`:memory:` SQLite 데이터베이스는 단일 DBAPI 연결의 범위 안에서만 존재합니다. SQLite의 공유 캐시 기능이 활성화되어 있지 않으면 두 개의 별도 `sqlite3` 연결 객체가 같은 `:memory:` 데이터베이스에 접근하는 것은 불가능합니다. 공유 캐시가 없으면 각 연결은 자체적인 독립 인메모리 데이터베이스를 생성합니다.

이는 다음 중 하나에 해당하지 않는 한 `:memory:` 데이터베이스가 여러 동시 스레드 또는 코루틴에서 사용하기에 **적합하지 않다**는 의미입니다.

- 모든 워커가 서로 완전히 직렬화(뮤텍스)되어 한 번에 하나만 데이터베이스를 사용하거나, 또는
- SQLite의 공유 캐시 URI 기능을 사용하여 여러 독립 연결이 같은 인메모리 데이터베이스에 접근할 수 있게 합니다.

`pysqlite` 연결을 비동기 인터페이스로 래핑하는 [aiosqlite](#aiosqlite) 방언을 사용할 때도 같은 고려 사항이 적용됩니다. 공유 캐시가 없으면 각 연결은 여전히 자체적인 독립 인메모리 데이터베이스를 생성합니다.

멀티스레드 또는 비동기 인메모리 사용에 권장되는 방법은 아래에서 설명하는 공유 캐시 URI 기능입니다.

##### 공유 캐시 메모리 데이터베이스 사용하기

SQLite의 [URI 공유 캐시](https://www.sqlite.org/sharedcache.html) 모드를 사용하면 각각 자체 트랜잭션 상태를 가진 여러 독립 DBAPI 연결이 같은 인메모리 데이터베이스에 접근할 수 있습니다. `cache=shared`가 있는 `file:` URI를 사용하고 쿼리 문자열에 `uri=true`를 전달하면 활성화됩니다:

```python
engine = create_engine("sqlite:///file::memory:?cache=shared&uri=true")
```

aiosqlite를 사용한 비동기 사용에는 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")을 사용하세요:

```python
engine = create_async_engine(
    "sqlite+aiosqlite:///file::memory:?cache=shared&uri=true"
)
```

방언은 이 URL 형식을 파일 기반 데이터베이스로 취급하므로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 자동으로 사용되고 `check_same_thread`의 기본값은 `False`가 되어, 추가 풀 구성이나 connect_args 구성이 필요하지 않습니다. 풀에서의 각 체크아웃은 자체 트랜잭션 상태를 가진 별개의 DBAPI 연결입니다.

공유 캐시 데이터베이스의 범위는 URI의 파일 이름 구성 요소로 정해집니다. `file::memory:`(빈 이름)는 프로세스 전역이며, 이 URI를 사용하는 프로세스 내의 모든 엔진이 같은 데이터베이스를 공유합니다. 같은 프로세스 안에서 여러 독립 인메모리 데이터베이스를 유지하려면 각각에 고유한 이름을 지정하세요. 이러한 종류의 이름 있는 데이터베이스에는 `mode=memory`가 필요한데, 현재는 이로 인해 단일 연결 풀이 선택됩니다. 따라서 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 명시적으로 요청해야 합니다:

```python
from sqlalchemy.pool import QueuePool

engine_a = create_engine(
    "sqlite:///file:db_a?mode=memory&cache=shared&uri=true",
    poolclass=QueuePool,
)
engine_b = create_engine(
    "sqlite:///file:db_b?mode=memory&cache=shared&uri=true",
    poolclass=QueuePool,
)
```

[`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")에서는 같은 방식으로 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 사용하세요.

버전 2.1부터 폐지됨: `mode=memory`를 기준으로 한 단일 연결 풀 클래스의 선택은 사용 중단되었습니다. 향후 릴리스에서는 이러한 URL에 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용하며, 그 시점부터는 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine")를 명시적으로 지정할 필요가 없습니다. [동시성/스레딩/풀링 동작](#pysqlite-threading-pooling)을 참고하세요.

##### 공유 캐시 메모리 데이터베이스의 수명

공유 캐시 인메모리 데이터베이스는 최소 하나의 연결이 열려 있는 동안에만 존재합니다. 마지막 연결이 닫히면 데이터베이스와 모든 내용이 폐기됩니다. 이후 같은 URI를 사용하는 연결은 새로운 빈 데이터베이스를 열며, 이는 일반적으로 `no such table` 오류로 나타납니다.

[`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")은 반환된 연결을 유지하므로, 기본 구성에서는 첫 번째 연결이 설정되고 나면 보통 데이터베이스가 유지됩니다. 그러나 이는 보장된 것이 아니라 풀 동작의 결과이며, 다음을 포함한 일반적인 풀 연산에 의해 데이터베이스가 폐기됩니다.

- 현재 풀에 있는 모든 연결을 닫는 [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")
- 교체 연결이 열리기 전에 재활용되는 연결이 닫히는 [`create_engine.pool_recycle`](../core/engines.md#sqlalchemy.create_engine.params.pool_recycle "sqlalchemy.create_engine")
- [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")이 수행하는 것을 포함한 연결 무효화
- 각 연결이 반환될 때 닫는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")의 사용

데이터베이스가 풀 활동과 독립적으로 유지되어야 한다면, 데이터베이스가 필요한 동안 하나의 연결을 열어 두세요:

```python
engine = create_engine("sqlite:///file::memory:?cache=shared&uri=true")

# keep the database alive for the lifetime of the engine
keepalive = engine.connect()
```

[`AsyncEngine.connect()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.connect "sqlalchemy.ext.asyncio.AsyncEngine.connect")를 사용하는 [aiosqlite](#aiosqlite) 방언에도 같은 고려 사항이 적용됩니다.

##### 단일 연결 메모리 데이터베이스에 StaticPool 사용하기

스레드 간에 `:memory:` 데이터베이스를 공유하는 더 오래된 방법은 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")을 사용하여 모든 체크아웃이 같은 DBAPI 연결을 반환하도록 강제하는 것입니다. **이 방법은 어떤 형태의 동시성도 지원하지 않으며**, 단일 스레드 테스트 모음처럼 엔진에 대한 모든 접근이 완전히 직렬화되는 경우에만 유용합니다:

```python
from sqlalchemy.pool import StaticPool

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
```

경고

[`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")은 하나의 DBAPI 연결을 유지하므로, 이 엔진을 사용하는 모든 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 그 하나의 기반 연결과 단일 SQLite 트랜잭션 상태를 공유합니다. 한 세션이 실행한 `ROLLBACK`(예: 오류 처리 중)은 다른 모든 세션의 커밋되지 않은 작업도 롤백하며, 동시에 일어나는 `COMMIT` / `ROLLBACK` 호출은 예측할 수 없게 서로 간섭할 수 있습니다. 이 방법은 단일 스레드 테스트 모음처럼 엔진에 대한 접근이 완전히 직렬화될 때만 적절합니다. 동시 워크로드에는 위에서 설명한 공유 캐시 URI 방법을 사용하세요.

#### SQLite에서 임시 테이블 사용하기

SQLite가 임시 테이블을 다루는 방식 때문에, 파일 기반 SQLite 데이터베이스에서 연결 풀의 여러 체크아웃에 걸쳐 임시 테이블을 사용하려면 하나의 연결을 유지하는 풀을 사용해야 합니다. 예를 들어 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 또는 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이 호출된 후에도 임시 테이블이 계속 남아 있어야 하는 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 경우입니다. 현재 스레드 안에서만 범위가 필요하면 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")을, 여러 스레드 안에서 범위가 필요하면 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")을 사용하세요:

```python
# maintain the same connection per thread
from sqlalchemy.pool import SingletonThreadPool

engine = create_engine("sqlite:///mydb.db", poolclass=SingletonThreadPool)

# maintain the same connection across all threads
from sqlalchemy.pool import StaticPool

engine = create_engine("sqlite:///mydb.db", poolclass=StaticPool)
```

[`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")은 사용할 스레드 수에 맞게 구성해야 한다는 점에 유의하세요. 그 수를 넘으면 연결이 비결정적인 방식으로 닫힙니다.

### 문자열/바이너리가 섞인 열 다루기

SQLite 데이터베이스는 타입이 약하게 지정되므로, Python에서 `b'some string'`으로 표현되는 바이너리 값을 사용할 때 특정 SQLite 데이터베이스의 서로 다른 행에 있는 데이터 값 중 일부는 Pysqlite 드라이버가 `b''` 값으로 반환하고, 나머지는 `''` 값과 같은 Python 문자열로 반환할 수 있습니다. SQLAlchemy [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입을 일관되게 사용하면 이러한 상황은 발생하지 않는 것으로 알려져 있습니다. 그러나 특정 SQLite 데이터베이스에 Pysqlite 드라이버를 직접 사용하여 삽입한 데이터가 있거나, 나중에 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")로 변경된 SQLAlchemy [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 타입을 사용하여 삽입한 데이터가 있으면, 테이블을 일관되게 읽을 수 없습니다. SQLAlchemy의 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입은 문자열을 처리하지 않으므로 문자열 형식인 값을 “인코딩”할 방법이 없기 때문입니다.

같은 열에 문자열/바이너리 데이터가 섞여 있는 SQLite 테이블을 다루려면 각 행을 개별적으로 확인하는 사용자 정의 타입을 사용하세요:

```python
from sqlalchemy import String
from sqlalchemy import TypeDecorator

class MixedBinary(TypeDecorator):
    impl = String
    cache_ok = True

    def process_result_value(self, value, dialect):
        if isinstance(value, str):
            value = bytes(value, "utf-8")
        elif value is not None:
            value = bytes(value)

        return value
```

그런 다음 보통 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")를 사용할 자리에 위의 `MixedBinary` 데이터 타입을 사용하세요.

### 직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL

이 중요한 절의 새로 개정된 버전은 이제 SQLAlchemy SQLite 문서의 최상위 수준에 있는 [SQLite와 sqlite3 드라이버의 트랜잭션](#sqlite-transactions) 절에서 볼 수 있습니다.

### 사용자 정의 함수

pysqlite는 Python에서 직접 사용자 정의 함수(UDF)를 생성하고 SQLite 쿼리에서 바로 사용할 수 있게 하는 [create_function()](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.create_function) 메서드를 지원합니다. 이러한 함수는 특정 DBAPI Connection에 등록됩니다.

SQLAlchemy는 파일 기반 SQLite 데이터베이스에 연결 풀링을 사용하므로, 연결이 생성될 때 UDF가 연결에 부착되도록 해야 합니다. 이는 이벤트 리스너로 수행합니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import event
from sqlalchemy import text

def udf():
    return "udf-ok"

engine = create_engine("sqlite:///./db_file")

@event.listens_for(engine, "connect")
def connect(conn, rec):
    conn.create_function("udf", 0, udf)

for i in range(5):
    with engine.connect() as conn:
        print(conn.scalar(text("SELECT UDF()")))
```

## Aiosqlite

aiosqlite 드라이버를 통한 SQLite 데이터베이스 지원입니다.

### DBAPI

aiosqlite의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/aiosqlite/>

### 연결하기

연결 문자열:

```python
sqlite+aiosqlite:///file_path
```

aiosqlite 방언은 pysqlite 위에서 실행되는 SQLAlchemy asyncio 인터페이스를 지원합니다.

aiosqlite는 각 연결에 백그라운드 스레드를 사용하는 pysqlite의 래퍼입니다. SQLite 데이터베이스는 소켓 기반이 아니므로 실제로 논블로킹 IO를 사용하지는 않습니다. 그러나 테스트와 프로토타이핑 목적으로 유용한, 동작하는 asyncio 인터페이스를 제공합니다.

특별한 asyncio 중재 계층을 사용하여, aiosqlite 방언을 [SQLAlchemy asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 확장 패키지의 백엔드로 사용할 수 있습니다.

이 방언은 보통 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수와 함께만 사용해야 합니다:

```python
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine("sqlite+aiosqlite:///filename")
```

URL은 모든 인수를 `pysqlite` 드라이버에 그대로 전달하므로, 모든 연결 인수는 [Pysqlite](#pysqlite)의 연결 인수와 같습니다.

### 사용자 정의 함수

aiosqlite는 비동기를 지원하도록 pysqlite를 확장하므로, [사용자 정의 함수](#pysqlite-udfs)에서 설명하는 대로 Python에서 직접 사용자 정의 함수(UDF)를 생성하고 SQLite 쿼리에서 바로 사용할 수 있습니다.

### 직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)

이 중요한 절의 새로 개정된 버전은 이제 SQLAlchemy SQLite 문서의 최상위 수준에 있는 [SQLite와 sqlite3 드라이버의 트랜잭션](#sqlite-transactions) 절에서 볼 수 있습니다.

### 풀링 동작

SQLAlchemy `aiosqlite` DBAPI는 요청된 SQLite 데이터베이스의 종류에 따라 연결 풀을 다르게 설정합니다.

- `:memory:` SQLite 데이터베이스를 지정하면 방언은 기본적으로 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")을 사용합니다. 이 풀은 하나의 연결을 유지하므로 엔진에 대한 모든 접근은 같은 `:memory:` 데이터베이스를 사용합니다.
- 파일 기반 데이터베이스를 지정하면 방언은 연결의 원천으로 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 사용합니다.

  버전 2.0.38에서 변경: 이제 SQLite 파일 데이터베이스 엔진은 기본적으로 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 사용합니다. 이전에는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")이 사용되었습니다. [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수를 통해 지정하면 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 클래스를 사용할 수 있습니다.

pysqlite 방언과 마찬가지로 이 선택은 데이터베이스 이름만을 기준으로 이루어지며, 이에 영향을 주는 수단으로서의 `mode=memory` 쿼리 문자열 인수는 사용 중단되었습니다. 배경 설명은 [동시성/스레딩/풀링 동작](#pysqlite-threading-pooling)을 참고하세요.

### 여러 코루틴에서 메모리 데이터베이스 사용하기

`:memory:` 데이터베이스에 사용되는 기본 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")은 모든 코루틴이 하나의 DBAPI 연결을 공유하도록 강제합니다. SQLite는 연결당 하나의 트랜잭션 상태만 유지하므로 동시 코루틴이 서로 간섭할 수 있습니다. 한 코루틴의 `ROLLBACK`은 같은 엔진을 사용하는 다른 모든 코루틴의 커밋되지 않은 작업도 폐기합니다.

여러 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 또는 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체가 동시에 활성화될 수 있는 비동기 워크로드에는 대신 SQLite의 공유 캐시 URI 모드를 사용하세요. 이렇게 하면 하나의 인메모리 데이터베이스를 공유하면서도 각 체크아웃에 독립적인 트랜잭션 상태를 가진 자체 DBAPI 연결을 제공합니다:

```python
engine = create_async_engine(
    "sqlite+aiosqlite:///file::memory:?cache=shared&uri=true"
)
```

방언은 이 URL 형식을 파일 기반 데이터베이스로 취급하므로, [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")이 자동으로 사용되며 추가 구성이 필요하지 않습니다.

공유 캐시 데이터베이스는 마지막 연결이 닫히면 폐기되므로, [`AsyncEngine.dispose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose")와 같은 연산이나 [`create_engine.pool_recycle`](../core/engines.md#sqlalchemy.create_engine.params.pool_recycle "sqlalchemy.create_engine")의 사용은 그 내용을 파괴한다는 점에 유의하세요. 배경 설명과 이러한 데이터베이스를 열어 두는 방법은 [공유 캐시 메모리 데이터베이스의 수명](#pysqlite-shared-cache-lifespan)을 참고하세요.

이름 있는 데이터베이스를 사용하여 같은 프로세스 안에서 여러 독립 인메모리 데이터베이스를 유지하는 방법을 포함하여, 공유 캐시 메모리 데이터베이스에 관한 자세한 내용은 pysqlite 문서의 [공유 캐시 메모리 데이터베이스 사용하기](#pysqlite-uri-shared-cache)를 참고하세요.

## Pysqlcipher

pysqlcipher 드라이버를 통한 SQLite 데이터베이스 지원입니다. SQLCipher 백엔드를 활용하는 DBAPI를 지원하는 방언입니다.

### 연결하기

연결 문자열:

```python
sqlite+pysqlcipher://:passphrase@/file_path[?kdf_iter=<iter>]
```

### 드라이버

현재 방언 선택 로직은 다음과 같습니다.

- [`create_engine.module`](../core/engines.md#sqlalchemy.create_engine.params.module "sqlalchemy.create_engine") 매개변수가 DBAPI 모듈을 제공하면 해당 모듈을 사용합니다.
- 그렇지 않으면 Python 3에서는 <https://pypi.org/project/sqlcipher3/> 을 선택합니다
- 사용할 수 없으면 <https://pypi.org/project/pysqlcipher3/> 으로 대체합니다
- Python 2에서는 <https://pypi.org/project/pysqlcipher/> 을 사용합니다.

경고

`pysqlcipher3` 및 `pysqlcipher` DBAPI 드라이버는 더 이상 유지 관리되지 않으며, 이 글을 쓰는 시점에 `sqlcipher3` 드라이버는 최신 상태인 것으로 보입니다. 향후 호환성을 위해 pysqlcipher와 호환되는 모든 DBAPI를 다음과 같이 사용할 수 있습니다:

```python
import sqlcipher_compatible_driver

from sqlalchemy import create_engine

e = create_engine(
    "sqlite+pysqlcipher://:password@/dbname.db",
    module=sqlcipher_compatible_driver,
)
```

이러한 드라이버는 SQLCipher 엔진을 활용합니다. 이 시스템은 본질적으로 SQLite에 새 PRAGMA 명령을 도입하여 암호문과 기타 암호화 매개변수를 설정할 수 있게 하고, 이를 통해 데이터베이스 파일을 암호화할 수 있게 합니다.

### 연결 문자열

연결 문자열의 형식은 [`pysqlite`](#module-sqlalchemy.dialects.sqlite.pysqlite "sqlalchemy.dialects.sqlite.pysqlite") 드라이버와 모든 면에서 같지만, 이제 암호문을 담아야 하는 “password” 필드를 받는다는 점이 다릅니다:

```python
e = create_engine("sqlite+pysqlcipher://:testing@/foo.db")
```

절대 파일 경로의 경우 데이터베이스 이름 앞에 슬래시 두 개를 사용해야 합니다:

```python
e = create_engine("sqlite+pysqlcipher://:testing@//path/to/foo.db")
```

<https://www.zetetic.net/sqlcipher/sqlcipher-api/> 에 문서화된, SQLCipher가 지원하는 추가 암호화 관련 pragma 중 일부를 쿼리 문자열로 전달할 수 있으며, 그러면 새 연결마다 해당 PRAGMA가 호출됩니다. 현재 `cipher`, `kdf_iter`, `cipher_page_size`, `cipher_use_hmac`이 지원됩니다:

```python
e = create_engine(
    "sqlite+pysqlcipher://:testing@/foo.db?cipher=aes-256-cfb&kdf_iter=64000"
)
```

경고

이전 버전의 sqlalchemy는 url 문자열에 전달된 암호화 관련 pragma를 고려하지 않고 조용히 무시했습니다. 이 때문에 암호화 옵션이 일치하지 않으면 이전 sqlalchemy 버전에서 저장한 파일을 열 때 오류가 발생할 수 있습니다.

### 풀링 동작

이 드라이버는 [동시성/스레딩/풀링 동작](#pysqlite-threading-pooling)에서 설명하는 pysqlite의 기본 풀 동작을 변경합니다. pysqlcipher 드라이버는 아마도 암호화 오버헤드 때문에 pysqlite 드라이버보다 연결이 상당히 느린 것으로 관찰되었습니다. 따라서 여기서 방언은 pysqlite가 사용하는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 풀 대신 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool") 구현을 기본으로 사용합니다. 언제나 그렇듯이 풀 구현은 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수를 사용하여 완전히 구성할 수 있습니다. 단일 스레드 사용에는  `StaticPool`이 더 적합할 수 있으며, 새 연결의 시작 시간이 느려지는 대가로 암호화되지 않은 연결이 오랜 시간 열려 있는 것을 방지하기 위해 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 사용할 수도 있습니다.
