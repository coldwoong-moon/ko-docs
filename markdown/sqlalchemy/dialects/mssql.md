<!-- 원문: https://docs.sqlalchemy.org/en/21/dialects/mssql.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Microsoft SQL Server

Microsoft SQL Server 데이터베이스 지원입니다.

다음 표는 데이터베이스 릴리스 버전에 대한 현재 지원 수준을 요약합니다.

**지원되는 Microsoft SQL Server 버전**

| 지원 유형 | 버전 |
| --- | --- |
| [지원 버전](index.md#term-Supported-version) | 2012+ |
| [최선의 노력](index.md#term-Best-effort) | 2005+ |

## DBAPI 지원

다음 방언/DBAPI 옵션을 사용할 수 있습니다. 연결 정보는 개별 DBAPI 절을 참고하세요.

- [PyODBC](#module-sqlalchemy.dialects.mssql.pyodbc)
- [mssqlpython](#module-sqlalchemy.dialects.mssql.mssqlpython)
- [pymssql](#module-sqlalchemy.dialects.mssql.pymssql)
- [aioodbc](#module-sqlalchemy.dialects.mssql.aioodbc)

## 외부 방언

네이티브 SQLAlchemy 지원이 있는 위 DBAPI 계층 외에도, SQL Server와 호환되는 다른 DBAPI 계층을 위한 서드 파티 방언이 있습니다. [방언](index.md#dialect-toplevel) 페이지의 “외부 방언” 목록을 참고하세요.

## 자동 증가 동작 / IDENTITY 열

SQL Server는 테이블의 단일 정수 열 어디에나 둘 수 있는 `IDENTITY` 구성 요소를 사용하여 이른바 “자동 증가” 동작을 제공합니다. SQLAlchemy는 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")에서 설명하는, 정수 기본 키 열에 대한 기본 “autoincrement” 동작 안에서 `IDENTITY`를 고려합니다. 즉 기본적으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 첫 번째 정수 기본 키 열은 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 연관되어 있지 않은 한 identity 열로 간주되며, 다음과 같이 DDL을 생성합니다:

```python
from sqlalchemy import Table, MetaData, Column, Integer

m = MetaData()
t = Table(
    "t",
    m,
    Column("id", Integer, primary_key=True),
    Column("x", Integer),
)
m.create_all(engine)
```

위 예제는 다음과 같은 DDL을 생성합니다.

```sql
CREATE TABLE t (
    id INTEGER NOT NULL IDENTITY,
    x INTEGER NULL,
    PRIMARY KEY (id)
)
```

`IDENTITY`의 이러한 기본 생성을 원하지 않는 경우, 첫 번째 정수 기본 키 열의 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 플래그에 `False`를 지정하세요:

```python
m = MetaData()
t = Table(
    "t",
    m,
    Column("id", Integer, primary_key=True, autoincrement=False),
    Column("x", Integer),
)
m.create_all(engine)
```

기본 키가 아닌 열에 `IDENTITY` 키워드를 추가하려면, 원하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 플래그에 `True`를 지정하고, 모든 정수 기본 키 열에서 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")가 `False`로 설정되도록 하세요:

```python
m = MetaData()
t = Table(
    "t",
    m,
    Column("id", Integer, primary_key=True, autoincrement=False),
    Column("x", Integer, autoincrement=True),
)
m.create_all(engine)
```

버전 1.4에서 변경: IDENTITY의 시작 및 증가 매개변수를 지정하기 위해 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소를 추가했습니다. 이는 이러한 값을 지정하기 위해 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 사용하던 것을 대체합니다.

버전 1.4부터 폐지됨: [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `mssql_identity_start` 및 `mssql_identity_increment` 매개변수는 사용 중단되었으며 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 객체로 대체해야 합니다. IDENTITY를 구성하는 두 가지 방법을 모두 지정하면 컴파일 오류가 발생합니다. 또한 이러한 옵션은 더 이상 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")에서 `dialect_options` 키의 일부로 반환되지 않습니다. 대신 `identity` 키의 정보를 사용하세요.

버전 1.4에서 변경: [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 사용하여 IDENTITY 특성을 수정하는 기능을 제거했습니다. 이제 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체는 실제 T-SQL SEQUENCE 타입만 조작합니다.

참고

테이블에는 IDENTITY 열이 하나만 있을 수 있습니다. `autoincrement=True`를 사용하여 IDENTITY 키워드를 활성화할 때 SQLAlchemy는 여러 열이 동시에 이 옵션을 지정하는 것을 방지하지 않습니다. 대신 SQL Server 데이터베이스가 `CREATE TABLE` 문을 거부합니다.

참고

IDENTITY로 표시된 열에 값을 제공하려는 INSERT 문은 SQL Server가 거부합니다. 값이 받아들여지려면 세션 수준 옵션 “SET IDENTITY_INSERT”를 활성화해야 합니다. SQLAlchemy SQL Server 방언은 core [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 사용할 때 이 연산을 자동으로 수행합니다. 실행이 IDENTITY 열의 값을 지정하면 해당 문이 호출되는 동안 “IDENTITY_INSERT” 옵션이 활성화됩니다. 그러나 이 시나리오는 성능이 높지 않으며 일반적인 용도로 의존해서는 안 됩니다. 테이블의 정수 기본 키 열에 실제로 IDENTITY 동작이 필요하지 않으면, 테이블을 생성할 때 `autoincrement=False`가 설정되도록 하여 키워드를 비활성화해야 합니다.

### “시작”과 “증가” 제어하기

`IDENTITY` 생성기의 “시작” 및 “증가” 값에 대한 구체적인 제어는 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 객체에 전달되는 [`Identity.start`](../core/defaults.md#sqlalchemy.schema.Identity.params.start "sqlalchemy.schema.Identity") 및 [`Identity.increment`](../core/defaults.md#sqlalchemy.schema.Identity.params.increment "sqlalchemy.schema.Identity") 매개변수를 사용하여 제공됩니다:

```python
from sqlalchemy import Table, Integer, Column, Identity

test = Table(
    "test",
    metadata,
    Column(
        "id", Integer, primary_key=True, Identity(start=100, increment=10)
    ),
    Column("name", String(20)),
)
```

위 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 CREATE TABLE은 다음과 같습니다.

```sql
CREATE TABLE test (
  id INTEGER NOT NULL IDENTITY(100,10) PRIMARY KEY,
  name VARCHAR(20) NULL,
)
```

참고

[`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 객체는 `start`와 `increment` 외에도 다른 많은 매개변수를 지원합니다. 이들은 SQL Server에서 지원되지 않으며 CREATE TABLE ddl을 생성할 때 무시됩니다.

### 정수가 아닌 숫자 타입과 함께 IDENTITY 사용하기

SQL Server는 `NUMERIC` 열과 함께 `IDENTITY`를 사용하는 것도 허용합니다. 이 패턴을 SQLAlchemy에서 매끄럽게 구현하려면 열의 주 데이터 타입은 `Integer`로 유지해야 하지만, SQL Server 데이터베이스에 배포되는 기반 구현 타입은 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 사용하여 `Numeric`으로 지정할 수 있습니다:

```python
from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import Numeric
from sqlalchemy import String
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class TestTable(Base):
    __tablename__ = "test"
    id = Column(
        Integer().with_variant(Numeric(10, 0), "mssql"),
        primary_key=True,
        autoincrement=True,
    )
    name = Column(String)
```

위 예제에서 `Integer().with_variant()`는 코드의 의도를 정확하게 설명하는 명확한 사용 정보를 제공합니다. `autoincrement`가 `Integer`에만 적용된다는 일반적인 제한은 방언별 수준이 아니라 메타데이터 수준에서 설정됩니다.

위 패턴을 사용할 때 행 삽입에서 반환되는 기본 키 식별자는 위의 `TestTable`과 같은 ORM 객체에 할당될 값이기도 하며, SQL Server를 사용할 때 `int`가 아니라 `Decimal()`의 인스턴스입니다. [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입의 숫자 반환 타입은 [`Numeric.asdecimal`](../core/type_basics.md#sqlalchemy.types.Numeric.params.asdecimal "sqlalchemy.types.Numeric")에 False를 전달하여 float를 반환하도록 변경할 수 있습니다. 위 `Numeric(10, 0)`의 반환 타입이 Python int(Python 3에서는 “long” 정수 값도 지원)를 반환하도록 정규화하려면 다음과 같이 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하세요:

```python
from sqlalchemy import TypeDecorator

class NumericAsInteger(TypeDecorator):
    "normalize floating point return values into ints"

    impl = Numeric(10, 0, asdecimal=False)
    cache_ok = True

    def process_result_value(self, value, dialect):
        if value is not None:
            value = int(value)
        return value

class TestTable(Base):
    __tablename__ = "test"
    id = Column(
        Integer().with_variant(NumericAsInteger, "mssql"),
        primary_key=True,
        autoincrement=True,
    )
    name = Column(String)
```

### INSERT 동작

INSERT 시점의 `IDENTITY` 열 처리에는 두 가지 핵심 기법이 관련됩니다. 가장 흔한 것은 주어진 `IDENTITY` 열에 대해 “마지막으로 삽입된 값”을 가져올 수 있는 것이며, 이는 SQLAlchemy가 많은 경우, 가장 중요하게는 ORM 안에서 암묵적으로 수행하는 과정입니다.

이 값을 가져오는 과정에는 여러 변형이 있습니다.

- 대부분의 경우 SQL Server에서는 새로 생성된 기본 키 값을 얻기 위해 INSERT 문과 함께 RETURNING을 사용합니다.

  ```sql
  INSERT INTO t (x) OUTPUT inserted.id VALUES (?)
  ```

  SQLAlchemy 2.0부터 많은 행의 INSERT 문을 최적화하기 위해 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능도 기본적으로 사용됩니다. SQL Server의 경우 이 기능은 RETURNING이 있는 INSERT 문과 없는 INSERT 문 모두에 적용됩니다.

  버전 2.0.10에서 변경: SQL Server의 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능은 행 순서 문제 때문에 SQLAlchemy 버전 2.0.9에서 일시적으로 비활성화되었습니다. 2.0.10부터는 이 기능이 다시 활성화되었으며, RETURNING이 정렬되어야 한다는 작업 단위의 요구 사항에 대한 특수한 경우 처리가 포함됩니다.
- RETURNING을 사용할 수 없거나 `implicit_returning=False`를 통해 비활성화된 경우, `scope_identity()` 함수 또는 `@@identity` 변수가 사용됩니다. 동작은 백엔드에 따라 다릅니다.

  - PyODBC를 사용할 때는 INSERT 문의 끝에 `; select scope_identity()` 구문이 덧붙으며, 값을 받기 위해 두 번째 결과 집합을 가져옵니다. 다음과 같은 테이블이 주어지면:

    ```python
    t = Table(
        "t",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("x", Integer),
        implicit_returning=False,
    )
    ```

    INSERT는 다음과 같습니다.

    ```sql
    INSERT INTO t (x) VALUES (?); select scope_identity()
    ```
  - pymssql과 같은 다른 방언은 INSERT 문 다음에 `SELECT scope_identity() AS lastrowid`를 호출합니다. `use_scope_identity=False` 플래그가 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달되면 대신 `SELECT @@identity AS lastrowid` 문이 사용됩니다.

`IDENTITY` 열을 포함하는 테이블은 identity 열을 명시적으로 참조하는 INSERT 문을 금지합니다. SQLAlchemy 방언은 core [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소를 사용하여 생성된(일반 문자열 SQL이 아닌) INSERT 구성 요소가 identity 열을 참조하는 경우를 감지하며, 이 경우 insert 문이 진행되기 전에 `SET IDENTITY_INSERT ON`을 내보내고 실행 후에 `SET IDENTITY_INSERT OFF`를 내보냅니다. 다음 예제가 주어지면:

```python
m = MetaData()
t = Table(
    "t", m, Column("id", Integer, primary_key=True), Column("x", Integer)
)
m.create_all(engine)

with engine.begin() as conn:
    conn.execute(t.insert(), {"id": 1, "x": 1}, {"id": 2, "x": 2})
```

위 열은 IDENTITY로 생성되지만, 내보내는 INSERT 문은 명시적 값을 지정하고 있습니다. echo 출력에서 SQLAlchemy가 이를 처리하는 방식을 볼 수 있습니다.

```sql
CREATE TABLE t (
    id INTEGER NOT NULL IDENTITY(1,1),
    x INTEGER NULL,
    PRIMARY KEY (id)
)

COMMIT
SET IDENTITY_INSERT t ON
INSERT INTO t (id, x) VALUES (?, ?)
((1, 1), (2, 2))
SET IDENTITY_INSERT t OFF
COMMIT
```

이는 테스트 및 대량 삽입 시나리오에 적합한 보조적인 사용 사례입니다.

## SEQUENCE 지원

[`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체는 “실제” 시퀀스, 즉 `CREATE SEQUENCE`를 생성합니다.

```pycon+sql
>>> from sqlalchemy import Sequence
>>> from sqlalchemy.schema import CreateSequence
>>> from sqlalchemy.dialects import mssql
>>> print(
...     CreateSequence(Sequence("my_seq", start=1)).compile(
...         dialect=mssql.dialect()
...     )
... )
CREATE SEQUENCE my_seq START WITH 1
```

정수 기본 키 생성에는 일반적으로 시퀀스보다 SQL Server의 `IDENTITY` 구성 요소를 우선해야 합니다.

팁

T-SQL의 기본 시작 값은 대부분의 다른 SQL 데이터베이스에서와 같은 1이 아니라 `-2**63`입니다. 1이 예상되는 기본값이면 [`Sequence.start`](../core/defaults.md#sqlalchemy.schema.Sequence.params.start "sqlalchemy.schema.Sequence")를 명시적으로 1로 설정해야 합니다:

```python
seq = Sequence("my_sequence", start=1)
```

버전 1.4에 추가: [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 대한 SQL Server 지원을 추가했습니다

버전 2.0에서 변경: SQL Server 방언은 더 이상 `CREATE SEQUENCE`에 대해 “START WITH 1”을 암묵적으로 렌더링하지 않습니다. 이는 버전 1.4에서 처음 구현된 동작이었습니다.

## VARCHAR / NVARCHAR의 MAX

SQL Server는 “가능한 최대 길이”를 나타내기 위해 [`VARCHAR`](../core/type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR") 및 [`NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR") 데이터 타입 안에서 특수 문자열 “MAX”를 지원합니다. 방언은 현재 이러한 타입의 방언별 버전을 제공하는 대신 이를 기본 타입에서 길이가 “None”인 것으로 처리하므로, `VARCHAR(None)`과 같이 지정된 기본 타입은 방언별 타입을 사용하지 않고도 둘 이상의 백엔드에서 “길이 없는” 동작을 가정할 수 있습니다.

MAX 길이의 SQL Server VARCHAR 또는 NVARCHAR를 만들려면 None을 사용하세요:

```python
my_table = Table(
    "my_table",
    metadata,
    Column("my_data", VARCHAR(None)),
    Column("my_n_data", NVARCHAR(None)),
)
```

## 콜레이션 지원

문자 콜레이션은 기본 문자열 타입에서 지원되며, 문자열 인수 “collation”으로 지정합니다:

```python
from sqlalchemy import VARCHAR

Column("login", VARCHAR(32, collation="Latin1_General_CI_AS"))
```

이러한 열이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되면 이 열에 대한 CREATE TABLE 문은 다음을 산출합니다.

```sql
login VARCHAR(32) COLLATE Latin1_General_CI_AS NULL
```

## LIMIT/OFFSET 지원

MSSQL은 SQL Server 2012부터 “OFFSET n ROWS” 및 “FETCH NEXT n ROWS” 절을 통해 LIMIT / OFFSET에 대한 지원을 추가했습니다. SQL Server 2012 이상이 감지되면 SQLAlchemy는 이러한 구문을 자동으로 지원합니다.

버전 1.4에서 변경: SQL Server의 “OFFSET n ROWS” 및 “FETCH NEXT n ROWS” 구문에 대한 지원이 추가되었습니다.

LIMIT만 지정하고 OFFSET은 지정하지 않는 문의 경우 모든 버전의 SQL Server가 TOP 키워드를 지원합니다. OFFSET 절이 없으면 모든 SQL Server 버전에 이 구문이 사용됩니다. 다음과 같은 문은:

```python
select(some_table).limit(5)
```

다음과 비슷하게 렌더링됩니다.

```sql
SELECT TOP 5 col1, col2.. FROM table
```

SQL Server 2012 이전 버전의 SQL Server에서는 LIMIT과 OFFSET을 사용하거나 OFFSET만 단독으로 사용하는 문이 `ROW_NUMBER()` 윈도 함수를 사용하여 렌더링됩니다. 다음과 같은 문은:

```python
select(some_table).order_by(some_table.c.col3).limit(5).offset(10)
```

다음과 비슷하게 렌더링됩니다.

```sql
SELECT anon_1.col1, anon_1.col2 FROM (SELECT col1, col2,
ROW_NUMBER() OVER (ORDER BY col3) AS
mssql_rn FROM table WHERE t.x = :x_1) AS
anon_1 WHERE mssql_rn > :param_1 AND mssql_rn <= :param_2 + :param_1
```

LIMIT 및/또는 OFFSET을 사용할 때는 이전 SQL Server 구문을 사용하든 새 구문을 사용하든 문에 ORDER BY도 있어야 하며, 그렇지 않으면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생한다는 점에 유의하세요.

## DDL 주석 지원

[`Table.comment`](../core/metadata.md#sqlalchemy.schema.Table.params.comment "sqlalchemy.schema.Table") 및 [`Column.comment`](../core/metadata.md#sqlalchemy.schema.Column.params.comment "sqlalchemy.schema.Column")와 같은 어트리뷰트에 대한 DDL 렌더링과 이러한 주석을 리플렉션하는 기능을 포함하는 주석 지원은, 지원되는 버전의 SQL Server를 사용 중이라고 가정할 때 지원됩니다. 첫 연결 시점에 Azure Synapse와 같이 지원되지 않는 버전이 감지되면(`fn_listextendedproperty` SQL 함수의 존재를 기반으로 함) 렌더링과 테이블 주석 리플렉션을 포함한 주석 지원이 비활성화됩니다. 두 기능 모두 모든 백엔드 타입에서 사용할 수 있는 것은 아닌 SQL Server 저장 프로시저와 함수에 의존하기 때문입니다.

자동 감지를 우회하여 주석 지원을 강제로 켜거나 끄려면 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 안에서 `supports_comments` 매개변수를 설정하세요:

```python
e = create_engine("mssql+pyodbc://u:p@dsn", supports_comments=False)
```

버전 2.0에 추가: DDL 생성과 리플렉션을 포함하여 SQL Server 방언에 테이블 및 열 주석에 대한 지원을 추가했습니다.

## 트랜잭션 격리 수준

모든 SQL Server 방언은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")이 받는 방언별 매개변수 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine")과 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 전달되는 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 인수를 통한 트랜잭션 격리 수준 설정을 모두 지원합니다. 이 기능은 새 연결마다 `SET TRANSACTION ISOLATION LEVEL <level>` 명령을 실행하여 동작합니다.

[`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용하여 격리 수준을 설정하려면 다음과 같이 합니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@ms_2008", isolation_level="REPEATABLE READ"
)
```

연결별 실행 옵션을 사용하여 설정하려면 다음과 같이 합니다:

```python
connection = engine.connect()
connection = connection.execution_options(isolation_level="READ COMMITTED")
```

`isolation_level`의 유효한 값은 다음과 같습니다.

- `AUTOCOMMIT` - pyodbc / pymssql 전용
- `READ COMMITTED`
- `READ UNCOMMITTED`
- `REPEATABLE READ`
- `SERIALIZABLE`
- `SNAPSHOT` - SQL Server에 특정

주 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 연결되어 각각 다른 격리 수준 설정을 적용하는 “하위 엔진” 객체와 같이, 격리 수준 구성에는 더 많은 옵션도 있습니다. 배경 설명은 [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit)의 설명을 참고하세요.

더 보기

[DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit)

## 연결 풀링을 위한 임시 테이블 / 리소스 재설정

SQLAlchemy [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체가 사용하는 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 연결 풀 구현에는 연결이 풀에 반환될 때 DBAPI `.rollback()` 메서드를 호출하는 [반환 시 재설정](../core/pooling.md#pool-reset-on-return) 동작이 포함되어 있습니다. 이 롤백은 이전 트랜잭션이 사용한 즉각적인 상태를 지우지만, 임시 테이블과 준비된 문 핸들 및 문 캐시와 같은 기타 서버 상태를 포함하는 더 넓은 범위의 세션 수준 상태는 다루지 않습니다. `sp_reset_connection`으로 알려진 문서화되지 않은 SQL Server 프로시저가 이 문제의 우회 방법으로 알려져 있으며, 임시 테이블을 포함하여 연결에 쌓이는 대부분의 세션 상태를 재설정합니다.

반환 시 재설정을 수행하는 수단으로 `sp_reset_connection`을 설치하려면 아래 예제에서 보여 주는 것처럼 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 훅을 사용할 수 있습니다. 사용자 정의 방식이 기본 동작을 완전히 대체할 수 있도록 [`create_engine.pool_reset_on_return`](../core/engines.md#sqlalchemy.create_engine.params.pool_reset_on_return "sqlalchemy.create_engine") 매개변수는 `None`으로 설정합니다. 사용자 정의 훅 구현은 어떤 경우에도 `.rollback()`을 호출합니다. 보통 DBAPI 자체의 커밋/롤백 추적이 트랜잭션의 상태와 일관되게 유지되는 것이 중요하기 때문입니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import event

mssql_engine = create_engine(
    "mssql+pyodbc://scott:tiger^5HHH@mssql2017:1433/test?driver=ODBC+Driver+17+for+SQL+Server",
    # disable default reset-on-return scheme
    pool_reset_on_return=None,
)

@event.listens_for(mssql_engine, "reset")
def _reset_mssql(dbapi_connection, connection_record, reset_state):
    if not reset_state.terminate_only:
        dbapi_connection.execute("{call sys.sp_reset_connection}")

    # so that the DBAPI itself knows that the connection has been
    # reset
    dbapi_connection.rollback()
```

버전 2.0.0b3에서 변경: [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트에 추가 상태 인수를 추가했으며, 사용자 정의 “재설정” 핸들러를 두기에 적절한 위치가 되도록 모든 “재설정” 발생에 대해 이벤트가 호출되게 했습니다. [`PoolEvents.checkin()`](../core/events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 핸들러를 사용하는 이전 방식도 계속 사용할 수 있습니다.

더 보기

[반환 시 재설정](../core/pooling.md#pool-reset-on-return) - [연결 풀링](../core/pooling.md#pooling-toplevel) 문서

## 널 허용 여부

MSSQL은 세 가지 수준의 열 널 허용 여부를 지원합니다. 기본 널 허용 여부는 null을 허용하며 CREATE TABLE 구성 요소에 명시됩니다.

```sql
name VARCHAR(20) NULL
```

`nullable=None`이 지정되면 아무 명세도 이루어지지 않습니다. 즉 데이터베이스에 구성된 기본값이 사용됩니다. 이는 다음과 같이 렌더링됩니다.

```sql
name VARCHAR(20)
```

`nullable`이 `True` 또는 `False`이면 열은 각각 `NULL` 또는 `NOT NULL`이 됩니다.

## 날짜 / 시간 처리

DATE와 TIME을 지원합니다. 바인드 매개변수는 대부분의 MSSQL 드라이버가 요구하는 대로 datetime.datetime() 객체로 변환되며, 필요하면 결과는 문자열에서 처리됩니다. DATE 및 TIME 타입은 MSSQL 2005 이하에서 사용할 수 없습니다. 2008보다 낮은 서버 버전이 감지되면 이러한 타입에 대한 DDL은 DATETIME으로 내보내집니다.

## 큰 텍스트/바이너리 타입 사용 중단

[SQL Server 2012/2014 문서](https://technet.microsoft.com/en-us/library/ms187993.aspx)에 따르면 `NTEXT`, `TEXT`, `IMAGE` 데이터 타입은 향후 릴리스의 SQL Server에서 제거될 예정입니다. SQLAlchemy는 일반적으로 이러한 타입을 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText"), [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause"), [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입과 연관시킵니다.

이 변경을 수용하기 위해 방언에 새 플래그 `deprecate_large_types`가 추가되었으며, 사용자가 달리 설정하지 않으면 사용 중인 서버 버전 감지를 기반으로 자동으로 설정됩니다. 이 플래그의 동작은 다음과 같습니다.

- 이 플래그가 `True`이면 DDL을 렌더링하는 데 사용될 때 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText"), [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause"), [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입은 각각 `NVARCHAR(max)`, `VARCHAR(max)`, `VARBINARY(max)` 타입을 렌더링합니다. 이는 이 플래그가 추가된 이후의 새 동작입니다.
- 이 플래그가 `False`이면 DDL을 렌더링하는 데 사용될 때 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText"), [`TextClause`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause"), [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입은 각각 `NTEXT`, `TEXT`, `IMAGE` 타입을 렌더링합니다. 이는 이러한 타입의 오래된 동작입니다.
- 플래그는 데이터베이스 연결이 설정되기 전에는 `None` 값으로 시작합니다. 플래그를 설정하지 않은 채 방언을 사용하여 DDL을 렌더링하면 `False`와 같게 해석됩니다.
- 첫 연결 시 방언은 SQL Server 버전 2012 이상을 사용 중인지 감지합니다. 플래그가 여전히 `None`이면 2012 이상이 감지되었는지에 따라 `True` 또는 `False`로 설정합니다.
- 플래그는 방언이 생성될 때, 일반적으로 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 통해 `True` 또는 `False`로 설정할 수 있습니다:

  ```python
  eng = create_engine(
      "mssql+pymssql://user:pass@host/db", deprecate_large_types=True
  )
  ```
- 대신 대문자 타입 객체를 사용하면 모든 SQLAlchemy 버전에서 “이전” 타입과 “새” 타입 중 어느 것이 렌더링될지 완전히 제어할 수 있습니다. [`NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR"), [`VARCHAR`](../core/type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR"), [`VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY"), [`TEXT`](../core/type_basics.md#sqlalchemy.types.TEXT "sqlalchemy.types.TEXT"), [`NTEXT`](#sqlalchemy.dialects.mssql.NTEXT "sqlalchemy.dialects.mssql.NTEXT"), [`IMAGE`](#sqlalchemy.dialects.mssql.IMAGE "sqlalchemy.dialects.mssql.IMAGE")는 항상 고정된 상태로 유지되며 항상 정확히 해당 타입을 출력합니다.

## 여러 부분으로 된 스키마 이름

SQL Server 스키마는 때때로 “스키마” 한정자에 여러 부분이 필요합니다. 즉 `mydatabase.dbo.some_table`과 같이 데이터베이스 이름과 소유자 이름을 별도의 토큰으로 포함합니다. 이러한 여러 부분으로 된 이름은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수를 사용하여 한 번에 설정할 수 있습니다:

```python
Table(
    "some_table",
    metadata,
    Column("q", String(50)),
    schema="mydatabase.dbo",
)
```

테이블 또는 구성 요소 리플렉션과 같은 연산을 수행할 때, 점을 포함하는 스키마 인수는 SQL Server 정보 스키마 테이블을 올바르게 쿼리하기 위해 별도의 “데이터베이스” 및 “소유자” 구성 요소로 분리됩니다. 이 두 값은 별도로 저장되기 때문입니다. 또한 DDL 또는 SQL에 대해 스키마 이름을 렌더링할 때, 대소문자를 구분하는 이름과 기타 특수 문자에 대해 두 구성 요소에 별도로 따옴표가 붙습니다. 아래와 같은 인수가 주어지면:

```python
Table(
    "some_table",
    metadata,
    Column("q", String(50)),
    schema="MyDataBase.dbo",
)
```

위 스키마는 `[MyDataBase].dbo`로 렌더링되며, 리플렉션에서도 “dbo”를 소유자로, “MyDataBase”를 데이터베이스 이름으로 사용하여 리플렉션됩니다.

스키마 이름이 데이터베이스 / 소유자로 나뉘는 방식을 제어하려면 이름에 대괄호(SQL Server에서 따옴표 문자임)를 지정하세요. 아래에서 “소유자”는 `MyDataBase.dbo`로 간주되고 “데이터베이스”는 None이 됩니다:

```python
Table(
    "some_table",
    metadata,
    Column("q", String(50)),
    schema="[MyDataBase.dbo]",
)
```

특수 문자나 포함된 점이 있는 데이터베이스 이름과 소유자 이름을 모두 개별적으로 지정하려면 두 쌍의 대괄호를 사용하세요:

```python
Table(
    "some_table",
    metadata,
    Column("q", String(50)),
    schema="[MyDataBase.Period].[MyOwner.Dot]",
)
```

## 레거시 스키마 모드

매우 오래된 버전의 MSSQL 방언은 스키마로 한정된 테이블이 SELECT 문에서 사용될 때 자동으로 별칭이 지정되는 동작을 도입했습니다. 다음 테이블이 주어지면:

```python
account_table = Table(
    "account",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("info", String(100)),
    schema="customer_schema",
)
```

이 레거시 렌더링 모드는 아래에 나타난 것처럼 “customer_schema.account”가 SQL 문의 모든 부분에서 받아들여지지는 않을 것이라고 가정합니다.

```pycon+sql
>>> eng = create_engine("mssql+pymssql://mydsn", legacy_schema_aliasing=True)
>>> print(account_table.select().compile(eng))
SELECT account_1.id, account_1.info
FROM customer_schema.account AS account_1
```

이 동작 모드는 아무 목적도 없었던 것으로 보이므로 이제 기본적으로 꺼져 있습니다. 그러나 레거시 애플리케이션이 이에 의존하는 경우 위에 나타난 것처럼 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `legacy_schema_aliasing` 인수를 사용하여 이용할 수 있습니다.

버전 1.4부터 폐지됨: `legacy_schema_aliasing` 플래그는 이제 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

## 클러스터형 인덱스 지원

MSSQL 방언은 `mssql_clustered` 옵션을 통해 클러스터형 인덱스(및 기본 키)를 지원합니다. 이 옵션은 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 사용할 수 있습니다. 인덱스의 경우 이 옵션을 `mssql_columnstore` 옵션과 결합하여 클러스터형 columnstore 인덱스를 생성할 수 있습니다.

클러스터형 인덱스를 생성하려면:

```python
Index("my_index", table.c.x, mssql_clustered=True)
```

이는 인덱스를 `CREATE CLUSTERED INDEX my_index ON table (x)`로 렌더링합니다.

클러스터형 기본 키를 생성하려면 다음을 사용하세요:

```python
Table(
    "my_table",
    metadata,
    Column("x", ...),
    Column("y", ...),
    PrimaryKeyConstraint("x", "y", mssql_clustered=True),
)
```

이는 예를 들어 테이블을 다음과 같이 렌더링합니다.

```sql
CREATE TABLE my_table (
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  PRIMARY KEY CLUSTERED (x, y)
)
```

마찬가지로 다음을 사용하여 클러스터형 고유 제약 조건을 생성할 수 있습니다:

```python
Table(
    "my_table",
    metadata,
    Column("x", ...),
    Column("y", ...),
    PrimaryKeyConstraint("x"),
    UniqueConstraint("y", mssql_clustered=True),
)
```

클러스터형이 아닌 기본 키를 명시적으로 요청하려면(예: 별도의 클러스터형 인덱스를 원하는 경우) 다음을 사용하세요:

```python
Table(
    "my_table",
    metadata,
    Column("x", ...),
    Column("y", ...),
    PrimaryKeyConstraint("x", "y", mssql_clustered=False),
)
```

이는 예를 들어 테이블을 다음과 같이 렌더링합니다.

```sql
CREATE TABLE my_table (
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  PRIMARY KEY NONCLUSTERED (x, y)
)
```

## columnstore 인덱스 지원

MSSQL 방언은 `mssql_columnstore` 옵션을 통해 columnstore 인덱스를 지원합니다. 이 옵션은 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 사용할 수 있습니다. `mssql_clustered` 옵션과 결합하여 클러스터형 columnstore 인덱스를 생성할 수 있습니다.

columnstore 인덱스를 생성하려면:

```python
Index("my_index", table.c.x, mssql_columnstore=True)
```

이는 인덱스를 `CREATE COLUMNSTORE INDEX my_index ON table (x)`로 렌더링합니다.

클러스터형 columnstore 인덱스를 생성하려면 열을 제공하지 마세요:

```python
idx = Index("my_index", mssql_clustered=True, mssql_columnstore=True)
# required to associate the index with the table
table.append_constraint(idx)
```

위 코드는 인덱스를 `CREATE CLUSTERED COLUMNSTORE INDEX my_index ON table`로 렌더링합니다.

버전 2.0.18에 추가.

## MSSQL 전용 인덱스 옵션

클러스터링 외에도 MSSQL 방언은 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대한 다른 특수 옵션을 지원합니다.

### INCLUDE

`mssql_include` 옵션은 주어진 문자열 이름에 대해 INCLUDE(colname)를 렌더링합니다:

```python
Index("my_index", table.c.x, mssql_include=["y"])
```

이는 인덱스를 `CREATE INDEX my_index ON table (x) INCLUDE (y)`로 렌더링합니다

### 필터링된 인덱스

`mssql_where` 옵션은 주어진 문자열 이름에 대해 WHERE(condition)를 렌더링합니다:

```python
Index("my_index", table.c.x, mssql_where=table.c.x > 10)
```

이는 인덱스를 `CREATE INDEX my_index ON table (x) WHERE x > 10`으로 렌더링합니다.

### 인덱스 정렬

인덱스 정렬은 다음과 같이 함수형 표현식을 통해 사용할 수 있습니다:

```python
Index("my_index", table.c.x.desc())
```

이는 인덱스를 `CREATE INDEX my_index ON table (x DESC)`로 렌더링합니다

더 보기

[함수 인덱스](../core/constraints.md#schema-indexes-functional)

## 호환성 수준

MSSQL은 데이터베이스 수준에서 호환성 수준을 설정하는 개념을 지원합니다. 이를 통해 예를 들어 SQL2005 데이터베이스 서버에서 실행하면서 SQL2000과 호환되는 데이터베이스를 실행할 수 있습니다. `server_version_info`는 항상 호환성 수준 정보가 아니라 데이터베이스 서버 버전 정보(이 경우 SQL2005)를 반환합니다. 이 때문에 하위 호환성 모드에서 실행하면 SQLAlchemy가 데이터베이스 서버에서 구문 분석할 수 없는 T-SQL 문을 사용하려고 할 수 있습니다.

## 트리거

SQLAlchemy는 기본적으로 IDENTITY 열 또는 기타 서버 측 기본값을 통해 새로 생성된 기본 키 값을 얻기 위해 OUTPUT INSERTED를 사용합니다. MS-SQL은 트리거가 있는 테이블에서 OUTPUT INSERTED를 사용하는 것을 허용하지 않습니다. 테이블별로 OUTPUT INSERTED 사용을 비활성화하려면 트리거가 있는 각 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 `implicit_returning=False`를 지정하세요:

```python
Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    # ...,
    implicit_returning=False,
)
```

선언형 형식:

```python
class MyClass(Base):
    # ...
    __table_args__ = {"implicit_returning": False}
```

## rowcount 지원 / ORM 버전 관리

SQL Server 드라이버는 UPDATE 또는 DELETE 문에서 업데이트된 행 수를 반환하는 능력이 제한적일 수 있습니다.

이 글을 작성하는 시점에 PyODBC 드라이버는 OUTPUT INSERTED가 사용되면 rowcount를 반환할 수 없습니다. 따라서 이전 버전의 SQLAlchemy에는 버전 번호를 일치하는 행과 맞추기 위해 정확한 rowcount에 의존하는 “ORM 버전 관리” 기능과 같은 기능에 제한이 있었습니다.

이제 SQLAlchemy 2.0은 이러한 특정 사용 사례에 대해 RETURNING으로 되돌아온 행을 세어 “rowcount”를 수동으로 조회합니다. 따라서 드라이버에는 여전히 이 제한이 있지만 ORM 버전 관리 기능은 더 이상 그 영향을 받지 않습니다. SQLAlchemy 2.0.5부터 pyodbc 드라이버에 대해 ORM 버전 관리가 완전히 다시 활성화되었습니다.

버전 2.0.5에서 변경: pyodbc 드라이버에 대한 ORM 버전 관리 지원이 복원되었습니다. 이전에는 ORM 플러시 중에 버전 관리가 지원되지 않는다는 경고가 내보내졌습니다.

## 스냅숏 격리 활성화하기

SQL Server의 기본 트랜잭션 격리 모드는 전체 테이블을 잠그며, 동시성이 약간만 있는 애플리케이션에서도 오래 유지되는 잠금과 잦은 교착 상태를 일으킵니다. 현대적인 수준의 동시성 지원을 위해 데이터베이스 전체에 스냅숏 격리를 활성화하는 것이 좋습니다. 이는 SQL 프롬프트에서 다음 ALTER DATABASE 명령을 실행하여 수행합니다.

```sql
ALTER DATABASE MyDatabase SET ALLOW_SNAPSHOT_ISOLATION ON

ALTER DATABASE MyDatabase SET READ_COMMITTED_SNAPSHOT ON
```

SQL Server 스냅숏 격리에 관한 배경 설명은 <https://msdn.microsoft.com/en-us/library/ms175095.aspx> 에서 볼 수 있습니다.

## SQL Server SQL 구성 요소

| 객체 이름 | 설명 |
| --- | --- |
| [try_cast](#sqlalchemy.dialects.mssql.try_cast)(expression, type_) | 이를 지원하는 백엔드에서 `TRY_CAST` 표현식을 생성합니다. 이는 캐스트할 수 없는 변환에 대해 NULL을 반환하는 `CAST`입니다. |

***function* sqlalchemy.dialects.mssql.try_cast(*expression: _ColumnExpressionOrLiteralArgument[Any]*, *type_: _CovariantTypeEngineArgument[_T]*) → [TryCast](../core/sqlelement.md#sqlalchemy.sql.expression.TryCast "sqlalchemy.sql.expression.TryCast")[_T]**
  이를 지원하는 백엔드에서 `TRY_CAST` 표현식을 생성합니다. 이는 캐스트할 수 없는 변환에 대해 NULL을 반환하는 `CAST`입니다.

  SQLAlchemy에서 이 구성 요소는 SQL Server 방언에서**만** 지원되며, 포함된 다른 백엔드에서 사용하면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. 그러나 서드파티 백엔드도 이 구성 요소를 지원할 수 있습니다.

  팁

  [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 SQL Server 방언에서 유래했으므로 `sqlalchemy.`와 `sqlalchemy.dialects.mssql` 모두에서 임포트할 수 있습니다.

  [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 [`TryCast`](../core/sqlelement.md#sqlalchemy.sql.expression.TryCast "sqlalchemy.sql.expression.TryCast")의 인스턴스를 반환하며 일반적으로 [`Cast`](../core/sqlelement.md#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast") 구성 요소와 비슷하게 동작합니다. SQL 수준에서 `CAST`와 `TRY_CAST`의 차이점은, 문자열 `"hi"`를 정수 값으로 캐스트하려는 것과 같이 캐스트할 수 없는 표현식에 대해 `TRY_CAST`가 NULL을 반환한다는 것입니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import select, try_cast, Numeric

  stmt = select(try_cast(product_table.c.unit_price, Numeric(10, 4)))
  ```

  위 코드는 Microsoft SQL Server에서 다음과 같이 렌더링됩니다.

  ```sql
  SELECT TRY_CAST (product_table.unit_price AS NUMERIC(10, 4))
  FROM product_table
  ```

  버전 2.0.14에 추가: [`try_cast()`](#sqlalchemy.dialects.mssql.try_cast "sqlalchemy.dialects.mssql.try_cast")는 SQL Server 방언에서 추가 방언이 지원할 수 있는 범용 구성 요소로 일반화되었습니다.

## SQL Server 데이터 타입

모든 SQLAlchemy 방언과 마찬가지로, SQL Server에서 유효한 것으로 알려진 모든 대문자 타입은 [`sqlalchemy.types`](../core/type_basics.md#module-sqlalchemy.types "sqlalchemy.types")에서 온 것이든 로컬 방언에서 온 것이든 최상위 방언에서 임포트할 수 있습니다:

```python
from sqlalchemy.dialects.mssql import (
    BIGINT,
    BINARY,
    BIT,
    CHAR,
    DATE,
    DATETIME,
    DATETIME2,
    DATETIMEOFFSET,
    DECIMAL,
    DOUBLE_PRECISION,
    FLOAT,
    IMAGE,
    INTEGER,
    JSON,
    MONEY,
    NCHAR,
    NTEXT,
    NUMERIC,
    NVARCHAR,
    REAL,
    SMALLDATETIME,
    SMALLINT,
    SMALLMONEY,
    SQL_VARIANT,
    TEXT,
    TIME,
    TIMESTAMP,
    TINYINT,
    UNIQUEIDENTIFIER,
    VARBINARY,
    VARCHAR,
)
```

SQL Server에 특정하거나 SQL Server별 생성 인수가 있는 타입은 다음과 같습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [BIT](#sqlalchemy.dialects.mssql.BIT) | MSSQL BIT 타입입니다. |
| [DATETIME2](#sqlalchemy.dialects.mssql.DATETIME2) |  |
| [DATETIMEOFFSET](#sqlalchemy.dialects.mssql.DATETIMEOFFSET) |  |
| [DOUBLE_PRECISION](#sqlalchemy.dialects.mssql.DOUBLE_PRECISION) | SQL Server DOUBLE PRECISION 데이터 타입입니다. |
| [IMAGE](#sqlalchemy.dialects.mssql.IMAGE) |  |
| [JSON](#sqlalchemy.dialects.mssql.JSON) | MSSQL JSON 타입입니다. |
| [MONEY](#sqlalchemy.dialects.mssql.MONEY) |  |
| [NTEXT](#sqlalchemy.dialects.mssql.NTEXT) | 최대 2^30자의 가변 길이 유니코드 텍스트를 위한 MSSQL NTEXT 타입입니다. |
| [REAL](#sqlalchemy.dialects.mssql.REAL) | SQL Server REAL 데이터 타입입니다. |
| [ROWVERSION](#sqlalchemy.dialects.mssql.ROWVERSION) | SQL Server ROWVERSION 타입을 구현합니다. |
| [SMALLDATETIME](#sqlalchemy.dialects.mssql.SMALLDATETIME) |  |
| [SMALLMONEY](#sqlalchemy.dialects.mssql.SMALLMONEY) |  |
| [SQL_VARIANT](#sqlalchemy.dialects.mssql.SQL_VARIANT) |  |
| [TIME](#sqlalchemy.dialects.mssql.TIME) |  |
| [TIMESTAMP](#sqlalchemy.dialects.mssql.TIMESTAMP) | SQL Server TIMESTAMP 타입을 구현합니다. |
| [TINYINT](#sqlalchemy.dialects.mssql.TINYINT) |  |
| [UNIQUEIDENTIFIER](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER) |  |
| [XML](#sqlalchemy.dialects.mssql.XML) | MSSQL XML 타입입니다. |

***class* sqlalchemy.dialects.mssql.BIT**
  *상속 원본*: [`sqlalchemy.types.Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")

  MSSQL BIT 타입입니다.

  pyodbc와 pymssql은 모두 BIT 열의 값을 Python <class ‘bool’>로 반환하므로 단순히 Boolean을 서브클래싱합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.BIT.__init__)() | Boolean을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.BIT.`](#sqlalchemy.dialects.mssql.BIT)__init__(*create_constraint: bool = False*, *name: str | None = None*, *_create_events: bool = True*, *_adapted_from: [SchemaType](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.sql.sqltypes.SchemaType") | None = None*)**
    *상속 원본*: [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")의 `sqlalchemy.types.Boolean.__init__` 메서드

    Boolean을 생성합니다.

    **매개변수:**
      - **create_constraint** –

        기본값은 False입니다. 불리언이 int/smallint로 생성되는 경우, 값이 1 또는 0임을 보장하는 CHECK 제약 조건도 테이블에 생성합니다.

        참고

        스키마 관리 문제를 지원하기 위해 CHECK 제약 조건에 명시적인 이름을 두는 것을 강력히 권장합니다. [`Boolean.name`](../core/type_basics.md#sqlalchemy.types.Boolean.params.name "sqlalchemy.types.Boolean") 매개변수를 설정하거나 적절한 명명 규칙을 설정하여 이름을 정할 수 있습니다. 배경은 [제약 조건 명명 규칙 구성하기](../core/constraints.md#constraint-naming-conventions)를 참고하세요.

        버전 1.4에서 변경: - this flag now defaults to False, meaning
        no CHECK constraint is generated for a non-native enumerated
        type.
      - **name** – CHECK 제약 조건이 생성되는 경우 제약 조건의 이름을 지정합니다.

***class* sqlalchemy.dialects.mssql.CHAR**
  *상속 원본*: [`sqlalchemy.types.String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")

  SQL CHAR 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.CHAR.`](#sqlalchemy.dialects.mssql.CHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.DATETIME2**
  *상속 원본*: `sqlalchemy.dialects.mssql.base._DateTimeBase`, [`sqlalchemy.types.DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

***class* sqlalchemy.dialects.mssql.DATETIMEOFFSET**
  *상속 원본*: `sqlalchemy.dialects.mssql.base._DateTimeBase`, [`sqlalchemy.types.DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

***class* sqlalchemy.dialects.mssql.DOUBLE_PRECISION**
  *상속 원본*: [`sqlalchemy.types.DOUBLE_PRECISION`](../core/type_basics.md#sqlalchemy.types.DOUBLE_PRECISION "sqlalchemy.types.DOUBLE_PRECISION")

  SQL Server DOUBLE PRECISION 데이터 타입입니다.

  버전 2.0.11에 추가.

***class* sqlalchemy.dialects.mssql.IMAGE**
  *상속 원본*: [`sqlalchemy.types.LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.IMAGE.__init__)() | LargeBinary 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.IMAGE.`](#sqlalchemy.dialects.mssql.IMAGE)__init__(*length: int | None = None*)**
    *상속 원본*: [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")의 `sqlalchemy.types.LargeBinary.__init__` 메서드

    LargeBinary 타입을 생성합니다.

    **매개변수:**
      **length** – 선택 사항이며, MySQL BLOB 타입처럼 길이를 받는 바이너리 타입의 DDL 문에서 사용할 열의 길이입니다.

***class* sqlalchemy.dialects.mssql.JSON**
  *상속 원본*: [`sqlalchemy.types.JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")

  MSSQL JSON 타입입니다.

  MSSQL은 SQL Server 2016부터 JSON 형식의 데이터를 지원합니다.

  [`JSON`](#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON") 데이터 타입은 DDL 수준에서 데이터 타입을 `NVARCHAR(max)`로 나타내지만, JSON 수준 비교 함수와 Python 강제 변환 동작을 제공합니다.

  [`JSON`](#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON")은 SQL Server 백엔드에 대해 기본 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 사용될 때마다 자동으로 사용됩니다.

  더 보기

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") - 범용 크로스 플랫폼 JSON 데이터 타입의 주 문서.

  [`JSON`](#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON") 타입은 JSON 값의 영속성을 지원하며, 데이터베이스 수준에서 `JSON_VALUE` 또는 `JSON_QUERY` 함수를 렌더링하도록 연산을 조정하여 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 제공하는 핵심 인덱스 연산도 지원합니다.

  SQL Server [`JSON`](#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON") 타입은 JSON 객체의 요소를 쿼리할 때 반드시 `JSON_QUERY` 및 `JSON_VALUE` 함수를 사용합니다. 이 두 함수에는 반환할 객체의 타입에 따라 **상호 배타적**이라는 주요 제한이 있습니다. `JSON_QUERY` 함수는 JSON 딕셔너리 또는 리스트**만** 반환하며 개별 문자열, 숫자 또는 불리언 요소는 반환하지 않습니다. `JSON_VALUE` 함수는 개별 문자열, 숫자 또는 불리언 요소**만** 반환합니다. **두 함수 모두 올바른 예상 값에 대해 사용되지 않으면 NULL을 반환하거나 오류를 발생시킵니다**.

  이 까다로운 요구 사항을 처리하기 위한 인덱스 접근 규칙은 다음과 같습니다.

  1. JSON에서 그 자체가 JSON 딕셔너리 또는 리스트인 하위 요소를 추출할 때는 [`Comparator.as_json()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_json "sqlalchemy.types.JSON.Comparator.as_json") 접근자를 사용해야 합니다:

     ```python
     stmt = select(data_table.c.data["some key"].as_json()).where(
         data_table.c.data["some key"].as_json() == {"sub": "structure"}
     )
     ```
  2. JSON에서 일반 불리언, 문자열, 정수 또는 float인 하위 요소를 추출할 때는 [`Comparator.as_boolean()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_boolean "sqlalchemy.types.JSON.Comparator.as_boolean"), [`Comparator.as_string()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_string "sqlalchemy.types.JSON.Comparator.as_string"), [`Comparator.as_integer()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_integer "sqlalchemy.types.JSON.Comparator.as_integer"), [`Comparator.as_float()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_float "sqlalchemy.types.JSON.Comparator.as_float") 중 적절한 메서드를 사용하세요:

     ```python
     stmt = select(data_table.c.data["some key"].as_string()).where(
         data_table.c.data["some key"].as_string() == "some string"
     )
     ```

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.JSON.__init__)() | [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.JSON.`](#sqlalchemy.dialects.mssql.JSON)__init__(*none_as_null: bool = False*)**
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

***class* sqlalchemy.dialects.mssql.MONEY**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

***class* sqlalchemy.dialects.mssql.NCHAR**
  *상속 원본*: [`sqlalchemy.types.Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")

  SQL NCHAR 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.NCHAR.`](#sqlalchemy.dialects.mssql.NCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.NTEXT**
  *상속 원본*: [`sqlalchemy.types.UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText")

  최대 2^30자의 가변 길이 유니코드 텍스트를 위한 MSSQL NTEXT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.NTEXT.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.NTEXT.`](#sqlalchemy.dialects.mssql.NTEXT)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.NVARCHAR**
  *상속 원본*: [`sqlalchemy.types.Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")

  SQL NVARCHAR 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.NVARCHAR.`](#sqlalchemy.dialects.mssql.NVARCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.REAL**
  *상속 원본*: [`sqlalchemy.types.REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL")

  SQL Server REAL 데이터 타입입니다.

***class* sqlalchemy.dialects.mssql.ROWVERSION**
  *상속 원본*: [`sqlalchemy.dialects.mssql.base.TIMESTAMP`](#sqlalchemy.dialects.mssql.TIMESTAMP "sqlalchemy.dialects.mssql.base.TIMESTAMP")

  SQL Server ROWVERSION 타입을 구현합니다.

  ROWVERSION 데이터 타입은 TIMESTAMP 데이터 타입에 대한 SQL Server의 동의어이지만, 현재 SQL Server 문서는 앞으로 새 데이터 타입에 ROWVERSION을 사용할 것을 제안합니다.

  ROWVERSION 데이터 타입은 데이터베이스에서 그 자체로 리플렉션(즉 인트로스펙션)되지 **않습니다**. 반환되는 데이터 타입은 [`TIMESTAMP`](#sqlalchemy.dialects.mssql.TIMESTAMP "sqlalchemy.dialects.mssql.TIMESTAMP")입니다.

  이는 값의 INSERT를 지원하지 않는 읽기 전용 데이터 타입입니다.

  더 보기

  [`TIMESTAMP`](#sqlalchemy.dialects.mssql.TIMESTAMP "sqlalchemy.dialects.mssql.TIMESTAMP")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.ROWVERSION.__init__)() | TIMESTAMP 또는 ROWVERSION 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.ROWVERSION.`](#sqlalchemy.dialects.mssql.ROWVERSION)__init__(*convert_int=False*)**
    *상속 원본*: [`TIMESTAMP`](#sqlalchemy.dialects.mssql.TIMESTAMP "sqlalchemy.dialects.mssql.base.TIMESTAMP")의 `sqlalchemy.dialects.mssql.base.TIMESTAMP.__init__` 메서드

    TIMESTAMP 또는 ROWVERSION 타입을 생성합니다.

    **매개변수:**
      **convert_int** – True이면 읽을 때 바이너리 정수 값이 정수로 변환됩니다.

***class* sqlalchemy.dialects.mssql.SMALLDATETIME**
  *상속 원본*: `sqlalchemy.dialects.mssql.base._DateTimeBase`, [`sqlalchemy.types.DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.SMALLDATETIME.__init__)() | 새 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.SMALLDATETIME.`](#sqlalchemy.dialects.mssql.SMALLDATETIME)__init__(*timezone: bool = False*)**
    *상속 원본*: [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")의 `sqlalchemy.types.DateTime.__init__` 메서드

    새 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다.

    **매개변수:**
      **timezone** – 불리언입니다. **기본 날짜/시간 저장 타입에서만** 사용할 수 있는 경우, datetime 타입이 시간대 지원을 활성화해야 함을 나타냅니다. 이 플래그를 사용할 때는 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 직접 사용하는 것이 좋습니다. Oracle Database 같은 일부 데이터베이스에는 시간대를 지원하는 TIMESTAMP 데이터 타입과 구별되는 별도의 범용 날짜/시간 저장 타입이 있기 때문입니다.

***class* sqlalchemy.dialects.mssql.SMALLMONEY**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

***class* sqlalchemy.dialects.mssql.SQL_VARIANT**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

***class* sqlalchemy.dialects.mssql.TEXT**
  *상속 원본*: [`sqlalchemy.types.Text`](../core/type_basics.md#sqlalchemy.types.Text "sqlalchemy.types.Text")

  SQL TEXT 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.TEXT.`](#sqlalchemy.dialects.mssql.TEXT)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.TIME**
  *상속 원본*: [`sqlalchemy.types.TIME`](../core/type_basics.md#sqlalchemy.types.TIME "sqlalchemy.types.TIME")

***class* sqlalchemy.dialects.mssql.TIMESTAMP**
  *상속 원본*: `sqlalchemy.types._Binary`

  SQL Server TIMESTAMP 타입을 구현합니다.

  이는 SQL Server가 지원하지 않는 SQL 표준 TIMESTAMP 타입과 **완전히 다르다**는 점에 유의하세요. 값의 INSERT를 지원하지 않는 읽기 전용 데이터 타입입니다.

  더 보기

  [`ROWVERSION`](#sqlalchemy.dialects.mssql.ROWVERSION "sqlalchemy.dialects.mssql.ROWVERSION")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.TIMESTAMP.__init__)() | TIMESTAMP 또는 ROWVERSION 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.TIMESTAMP.`](#sqlalchemy.dialects.mssql.TIMESTAMP)__init__(*convert_int=False*)**
    TIMESTAMP 또는 ROWVERSION 타입을 생성합니다.

    **매개변수:**
      **convert_int** – True이면 읽을 때 바이너리 정수 값이 정수로 변환됩니다.

***class* sqlalchemy.dialects.mssql.TINYINT**
  *상속 원본*: [`sqlalchemy.types.Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")

***class* sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER**
  *상속 원본*: [`sqlalchemy.types.Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER.__init__)() | [`UNIQUEIDENTIFIER`](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER.`](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER)__init__(*as_uuid: bool = True*)**
    [`UNIQUEIDENTIFIER`](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 타입을 생성합니다.

    **매개변수:**
      **as_uuid=True** –

      True이면 값을 Python uuid 객체로 해석하고, DBAPI를 통해 문자열로 또는 문자열에서 변환합니다.

      버전 2.0에서 변경: [`UNIQUEIDENTIFIER`](#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 데이터 타입에 직접적인 “uuid” 지원을 추가했습니다. uuid 해석의 기본값은 `True`입니다.

***class* sqlalchemy.dialects.mssql.VARBINARY**
  *상속 원본*: [`sqlalchemy.types.VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY"), [`sqlalchemy.types.LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")

  MSSQL VARBINARY 타입입니다.

  이 타입은 `VARBINARY(max)` 또는 IMAGE가 렌더링되는 “deprecate_large_types” 모드와 SQL Server `FILESTREAM` 옵션을 포함하여 core [`VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY") 타입에 추가 기능을 더합니다.

  더 보기

  [큰 텍스트/바이너리 타입 사용 중단](#mssql-large-type-deprecation)

  ***method* [`sqlalchemy.dialects.mssql.VARBINARY.`](#sqlalchemy.dialects.mssql.VARBINARY)__init__(*length=None*, *filestream=False*)**
    VARBINARY 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, MySQL BLOB 타입처럼 길이를 받는 바이너리 타입의 DDL 문에서 사용할 열의 길이입니다.
      - **filestream=False** –

        True이면 테이블 정의에 `FILESTREAM` 키워드를 렌더링합니다. 이 경우 `length`는 `None` 또는 `'max'`여야 합니다.

        버전 1.4.31에 추가.

***class* sqlalchemy.dialects.mssql.VARCHAR**
  *상속 원본*: [`sqlalchemy.types.String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")

  SQL VARCHAR 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.VARCHAR.`](#sqlalchemy.dialects.mssql.VARCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.NVARCHAR**
  *상속 원본*: [`sqlalchemy.types.Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")

  SQL NVARCHAR 타입입니다.

  ***method* [`sqlalchemy.dialects.mssql.NVARCHAR.`](#sqlalchemy.dialects.mssql.NVARCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.dialects.mssql.XML**
  *상속 원본*: [`sqlalchemy.types.Text`](../core/type_basics.md#sqlalchemy.types.Text "sqlalchemy.types.Text")

  MSSQL XML 타입입니다.

  이는 리플렉션 목적의 자리 표시자 타입이며 Python 측 데이터 타입 지원을 전혀 포함하지 않습니다. 또한 현재 “CONTENT”, “DOCUMENT”, “xml_schema_collection”과 같은 추가 인수를 지원하지 않습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mssql.XML.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mssql.XML.`](#sqlalchemy.dialects.mssql.XML)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

## PyODBC

PyODBC 드라이버를 통한 Microsoft SQL Server 데이터베이스 지원입니다.

### DBAPI

PyODBC의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/pyodbc/>

### 연결하기

연결 문자열:

```python
mssql+pyodbc://<username>:<password>@<dsnname>
```

### PyODBC에 연결하기

여기의 URL은 [ConnectionStrings](https://code.google.com/p/pyodbc/wiki/ConnectionStrings)에 자세히 설명된 대로 PyODBC 연결 문자열로 변환됩니다.

#### DSN 연결

ODBC의 DSN 연결은 클라이언트 머신에 기존 ODBC 데이터 소스가 구성되어 있음을 의미합니다. 그러면 애플리케이션은 이 데이터 소스의 이름을 지정하며, 데이터 소스는 사용 중인 특정 ODBC 드라이버와 데이터베이스의 네트워크 주소와 같은 세부 사항을 포괄합니다. 클라이언트에 데이터 소스가 구성되어 있다고 가정하면 기본적인 DSN 기반 연결은 다음과 같습니다:

```python
engine = create_engine("mssql+pyodbc://scott:tiger@some_dsn")
```

위 코드는 다음 연결 문자열을 PyODBC에 전달합니다.

```text
DSN=some_dsn;UID=scott;PWD=tiger
```

사용자 이름과 비밀번호가 생략되면 DSN 형식은 ODBC 문자열에 `Trusted_Connection=yes` 지시자도 추가합니다.

#### 호스트 이름 연결

호스트 이름 기반 연결도 pyodbc에서 지원됩니다. 이는 DSN보다 사용하기 쉬운 경우가 많으며, 연결할 특정 데이터베이스 이름이 데이터 소스 구성의 일부로 고정되지 않고 URL에서 로컬로 지정될 수 있다는 추가적인 장점이 있습니다.

호스트 이름 연결을 사용할 때는 URL의 쿼리 매개변수에 드라이버 이름도 지정해야 합니다. 이러한 이름에는 보통 공백이 있으므로 이름을 URL 인코딩해야 하며, 이는 공백에 더하기 기호를 사용하는 것을 의미합니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@myhost:port/databasename?driver=ODBC+Driver+17+for+SQL+Server"
)
```

`driver` 키워드는 pyodbc 방언에 중요하며 소문자로 지정해야 합니다.

쿼리 문자열에 전달된 `authentication`, `TrustServerCertificate` 등과 같은 다른 이름은 모두 pyodbc 연결 문자열에 그대로 전달됩니다. 여러 키워드 인수는 앰퍼샌드(`&`)로 구분해야 하며, 내부적으로 pyodbc 연결 문자열이 생성될 때 세미콜론으로 변환됩니다:

```python
e = create_engine(
    "mssql+pyodbc://scott:tiger@mssql2017:1433/test?"
    "driver=ODBC+Driver+18+for+SQL+Server&TrustServerCertificate=yes"
    "&authentication=ActiveDirectoryIntegrated"
)
```

[`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 사용하여 동등한 URL을 구성할 수 있습니다:

```python
from sqlalchemy.engine import URL

connection_url = URL.create(
    "mssql+pyodbc",
    username="scott",
    password="tiger",
    host="mssql2017",
    port=1433,
    database="test",
    query={
        "driver": "ODBC Driver 18 for SQL Server",
        "TrustServerCertificate": "yes",
        "authentication": "ActiveDirectoryIntegrated",
    },
)
```

#### 정확한 Pyodbc 문자열 그대로 전달하기

[PyODBC 문서](https://github.com/mkleehammer/pyodbc/wiki/Connecting-to-databases)에 명시된 대로 `odbc_connect` 매개변수를 사용하여 PyODBC 연결 문자열을 pyodbc의 형식으로 직접 보낼 수도 있습니다. [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 사용하면 이를 더 쉽게 할 수 있습니다:

```python
from sqlalchemy.engine import URL

connection_string = "DRIVER={SQL Server Native Client 10.0};SERVER=dagger;DATABASE=test;UID=user;PWD=password"
connection_url = URL.create(
    "mssql+pyodbc", query={"odbc_connect": connection_string}
)

engine = create_engine(connection_url)
```

#### 액세스 토큰으로 데이터베이스에 연결하기

일부 데이터베이스 서버는 로그인에 액세스 토큰만 받도록 설정되어 있습니다. 예를 들어 SQL Server는 Azure Active Directory 토큰을 사용하여 데이터베이스에 연결하는 것을 허용합니다. 이를 위해서는 `azure-identity` 라이브러리를 사용하여 자격 증명 객체를 생성해야 합니다. 인증 단계에 관한 자세한 정보는 [Microsoft 문서](https://docs.microsoft.com/en-us/azure/developer/python/azure-sdk-authenticate?tabs=bash)에서 찾을 수 있습니다.

엔진을 얻은 후에는 연결이 요청될 때마다 자격 증명을 `pyodbc.connect`로 보내야 합니다. 이를 수행하는 한 가지 방법은 방언의 connect 호출에 자격 증명 토큰을 추가하는 이벤트 리스너를 엔진에 설정하는 것입니다. 이는 [동적 인증 토큰 생성하기](../core/engines.md#engines-dynamic-tokens)에서 더 일반적으로 다룹니다. 특히 SQL Server의 경우 이는 [Microsoft가 설명하는](https://docs.microsoft.com/en-us/sql/connect/odbc/using-azure-active-directory#authenticating-with-an-access-token) 데이터 구조를 가진 ODBC 연결 어트리뷰트로 전달됩니다.

다음 코드 조각은 Azure 자격 증명을 사용하여 Azure SQL 데이터베이스에 연결하는 엔진을 생성합니다:

```python
import struct
from sqlalchemy import create_engine, event
from sqlalchemy.engine.url import URL
from azure import identity

# Connection option for access tokens, as defined in msodbcsql.h
SQL_COPT_SS_ACCESS_TOKEN = 1256
TOKEN_URL = "https://database.windows.net/"  # The token URL for any Azure SQL database

connection_string = "mssql+pyodbc://@my-server.database.windows.net/myDb?driver=ODBC+Driver+17+for+SQL+Server"

engine = create_engine(connection_string)

azure_credentials = identity.DefaultAzureCredential()

@event.listens_for(engine, "do_connect")
def provide_token(dialect, conn_rec, cargs, cparams):
    # remove the "Trusted_Connection" parameter that SQLAlchemy adds
    cargs[0] = cargs[0].replace(";Trusted_Connection=Yes", "")

    # create token credential
    raw_token = azure_credentials.get_token(TOKEN_URL).token.encode(
        "utf-16-le"
    )
    token_struct = struct.pack(
        f"<I{len(raw_token)}s", len(raw_token), raw_token
    )

    # apply it to keyword arguments
    cparams["attrs_before"] = {SQL_COPT_SS_ACCESS_TOKEN: token_struct}
```

팁

`Trusted_Connection` 토큰은 현재 사용자 이름이나 비밀번호가 없으면 SQLAlchemy pyodbc 방언이 추가합니다. 액세스 토큰을 사용할 때 연결 문자열에 `UID`, `PWD`, `Authentication` 또는 `Trusted_Connection` 매개변수가 포함되어서는 안 된다고 명시하는 Microsoft의 [Azure 액세스 토큰 문서](https://docs.microsoft.com/en-us/sql/connect/odbc/using-azure-active-directory#authenticating-with-an-access-token)에 따라 이를 제거해야 합니다.

#### Azure Synapse Analytics에서 트랜잭션 관련 예외 피하기

Azure Synapse Analytics는 일반 SQL Server와 비교하여 트랜잭션 처리에 중요한 차이가 있습니다. 일부 경우 Synapse 트랜잭션 안의 오류로 인해 트랜잭션이 서버 측에서 임의로 종료될 수 있으며, 이로 인해 DBAPI `.rollback()` 메서드(및 `.commit()`)가 실패합니다. 드라이버가 이 조건을 예상하지 않으므로, 이 문제는 트랜잭션이 없으면 `.rollback()`이 조용히 통과하도록 허용하는 일반적인 DBAPI 계약을 막습니다. 이 실패의 증상은 연산이 어떤 종류의 실패를 겪은 후 `.rollback()`을 내보내려고 할 때 ‘No corresponding transaction found. (111214)’와 비슷한 메시지가 있는 예외입니다.

이 특정 경우는 다음과 같이 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수를 통해 SQL Server 방언에 `ignore_no_transaction_on_rollback=True`를 전달하여 처리할 수 있습니다:

```python
engine = create_engine(
    connection_url, ignore_no_transaction_on_rollback=True
)
```

위 매개변수를 사용하면 방언은 `connection.rollback()` 중에 발생한 `ProgrammingError` 예외를 가로채고, 오류 메시지에 코드 `111214`가 포함되어 있으면 경고를 내보내지만 예외를 발생시키지는 않습니다.

버전 1.4.40에 추가: `ignore_no_transaction_on_rollback=True` 매개변수를 추가했습니다.

#### Azure SQL Data Warehouse(DW) 연결에 자동 커밋 활성화하기

Azure SQL Data Warehouse는 트랜잭션을 지원하지 않으며, 이로 인해 SQLAlchemy의 “자동 시작”(및 암묵적 커밋/롤백) 동작에 문제가 발생할 수 있습니다. pyodbc 수준과 엔진 수준 모두에서 자동 커밋을 활성화하여 이러한 문제를 피할 수 있습니다:

```python
connection_url = sa.engine.URL.create(
    "mssql+pyodbc",
    username="scott",
    password="tiger",
    host="dw.azure.example.com",
    database="mydb",
    query={
        "driver": "ODBC Driver 17 for SQL Server",
        "autocommit": "True",
    },
)

engine = create_engine(connection_url).execution_options(
    isolation_level="AUTOCOMMIT"
)
```

#### 큰 문자열 매개변수를 TEXT/NTEXT로 보내지 않기

역사적인 이유로 SQL Server용 Microsoft ODBC 드라이버는 기본적으로 긴 문자열 매개변수(4000 SBCS 문자 또는 2000 유니코드 문자 초과)를 TEXT/NTEXT 값으로 보냅니다. TEXT와 NTEXT는 여러 해 동안 사용 중단된 상태이며 최신 버전의 SQL_Server/Azure에서 호환성 문제를 일으키기 시작했습니다. 예를 들어 [이 이슈](https://github.com/mkleehammer/pyodbc/issues/835)를 참고하세요.

SQL Server용 ODBC Driver 18부터는 `LongAsMax=Yes` 연결 문자열 매개변수를 사용하여 레거시 동작을 재정의하고 긴 문자열을 varchar(max)/nvarchar(max)로 전달할 수 있습니다:

```python
connection_url = sa.engine.URL.create(
    "mssql+pyodbc",
    username="scott",
    password="tiger",
    host="mssqlserver.example.com",
    database="mydb",
    query={
        "driver": "ODBC Driver 18 for SQL Server",
        "LongAsMax": "Yes",
    },
)
```

### Pyodbc 풀링 / 연결 닫기 동작

PyODBC는 기본적으로 내부 [풀링](https://github.com/mkleehammer/pyodbc/wiki/The-pyodbc-Module#pooling)을 사용하므로, 연결은 SQLAlchemy 자체 안에서보다 더 오래 유지됩니다. SQLAlchemy에는 자체 풀링 동작이 있으므로 이 동작을 비활성화하는 것이 더 나은 경우가 많습니다. 이 동작은 연결이 이루어지기 **전에** PyODBC 모듈 수준에서 전역으로만 비활성화할 수 있습니다:

```python
import pyodbc

pyodbc.pooling = False

# don't use the engine before pooling is set to False
engine = create_engine("mssql+pyodbc://user:pass@dsn")
```

이 변수를 기본값인 `True`로 두면 SQLAlchemy 엔진 자체가 연결을 완전히 폐기하거나 엔진이 폐기되더라도 **애플리케이션은 활성 데이터베이스 연결을 계속 유지합니다**.

더 보기

[풀링](https://github.com/mkleehammer/pyodbc/wiki/The-pyodbc-Module#pooling) - PyODBC 문서.

### 드라이버 / 유니코드 지원

PyODBC는 특히 Python 2와 Python 3 모두에서의 유니코드 지원 영역에서 Microsoft ODBC 드라이버와 함께 사용할 때 가장 잘 동작합니다.

Linux 또는 OSX에서 PyODBC와 함께 FreeTDS ODBC 드라이버를 사용하는 것은 권장하지 **않습니다**. 역사적으로 이 영역에는 Microsoft가 Linux 및 OSX용 ODBC 드라이버를 제공하기 이전을 포함하여 많은 유니코드 관련 문제가 있었습니다. 이제 Microsoft가 모든 플랫폼용 드라이버를 제공하므로 PyODBC 지원에는 이를 사용하는 것이 좋습니다. FreeTDS는 매우 잘 동작하는 pymssql과 같은 비 ODBC 드라이버에는 여전히 의미가 있습니다.

### rowcount 지원

Pyodbc에서 SQLAlchemy ORM의 “버전이 지정된 행” 기능에 있었던 이전의 제한은 SQLAlchemy 2.0.5부터 해결되었습니다. [rowcount 지원 / ORM 버전 관리](#mssql-rowcount-versioning)의 참고 사항을 확인하세요.

### 빠른 executemany 모드

PyODBC 드라이버에는 Microsoft ODBC 드라이버를 사용할 때 **메모리에 들어가는 제한된 크기의 배치**에 대해 DBAPI `executemany()` 호출의 왕복을 크게 줄이는 “빠른 executemany” 실행 모드에 대한 지원이 포함되어 있습니다. 이 기능은 executemany 호출을 사용하려고 할 때 DBAPI 커서에 `.fast_executemany` 어트리뷰트를 설정하여 활성화합니다. SQLAlchemy PyODBC SQL Server 방언은 **Microsoft ODBC 드라이버를 사용할 때만** [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 `fast_executemany` 매개변수를 전달하여 이 매개변수를 지원합니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@mssql2017:1433/test?driver=ODBC+Driver+17+for+SQL+Server",
    fast_executemany=True,
)
```

버전 2.0.9에서 변경: - the `fast_executemany` parameter now has its
intended effect of this PyODBC feature taking effect for all INSERT
statements that are executed with multiple parameter sets, which don’t
include RETURNING. Previously, SQLAlchemy 2.0’s [insertmanyvalues](../glossary.md#term-insertmanyvalues)
feature would cause `fast_executemany` to not be used in most cases
even if specified.

더 보기

[빠른 executemany](https://github.com/mkleehammer/pyodbc/wiki/Features-beyond-the-DB-API#fast_executemany) - github

### setinputsizes 지원

버전 2.0부터 pyodbc `cursor.setinputsizes()` 메서드는, 지원되지 않는 fast_executemany=True일 때의 `cursor.executemany()` 호출을 제외한 모든 문 실행에 사용됩니다([insertmanyvalues](../core/connections.md#engine-insertmanyvalues)가 활성화된 상태로 유지된다고 가정하면 “fastexecutemany”는 어떤 경우에도 INSERT 문에 적용되지 않습니다).

`cursor.setinputsizes()`의 사용은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 `use_setinputsizes=False`를 전달하여 비활성화할 수 있습니다.

`use_setinputsizes`를 기본값인 `True`로 두면 `cursor.setinputsizes()`에 전달되는 특정한 타입별 심볼을 [`DialectEvents.do_setinputsizes()`](../core/events.md#sqlalchemy.events.DialectEvents.do_setinputsizes "sqlalchemy.events.DialectEvents.do_setinputsizes") 훅을 사용하여 프로그래밍 방식으로 사용자 정의할 수 있습니다. 사용 예제는 해당 메서드를 참고하세요.

버전 2.0에서 변경: 이제 mssql+pyodbc 방언은 fast_executemany=True일 때의 cursor.executemany() 호출을 제외한 모든 문 실행에 기본적으로 `use_setinputsizes=True`를 사용합니다. 이 동작은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 `use_setinputsizes=False`를 전달하여 끌 수 있습니다.

## mssql-python

mssqlpython 드라이버를 통한 Microsoft SQL Server 데이터베이스 지원입니다.

### DBAPI

mssqlpython의 문서와 다운로드 정보(해당하는 경우): <https://github.com/microsoft/mssql-python>

### 연결하기

연결 문자열:

```python
mssql+mssqlpython://<username>:<password>@<host>:<port>/<dbname>
```

mssql-python은 Microsoft가 제작한 Microsoft SQL Server용 드라이버입니다.

버전 2.1.0b2에 추가.

이 드라이버는 같은 ODBC 프레임워크를 기반으로 하므로 대부분의 측면에서 일반적으로 pyodbc와 비슷합니다.

### 연결 문자열

mssql-python 드라이버로 연결하는 예제는 다음과 같습니다:

```python
from sqlalchemy import create_engine

# Basic connection
engine = create_engine(
    "mssql+mssqlpython://user:password@hostname/database"
)

# With Windows Authentication
engine = create_engine(
    "mssql+mssqlpython://hostname/database?authentication=ActiveDirectoryIntegrated"
)
```

## pymssql

pymssql 드라이버를 통한 Microsoft SQL Server 데이터베이스 지원입니다.

### 연결하기

연결 문자열:

```python
mssql+pymssql://<username>:<password>@<freetds_name>/?charset=utf8
```

pymssql은 [FreeTDS](https://www.freetds.org/)를 둘러싼 Python DBAPI 인터페이스를 제공하는 Python 모듈입니다.

버전 2.0.5에서 변경: pymssql이 SQLAlchemy의 지속적 통합 테스트에 복원되었습니다

## aioodbc

aioodbc 드라이버를 통한 Microsoft SQL Server 데이터베이스 지원입니다.

### DBAPI

aioodbc의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/aioodbc/>

### 연결하기

연결 문자열:

```python
mssql+aioodbc://<username>:<password>@<dsnname>
```

그 자체가 pyodbc를 둘러싼 스레드 래퍼인 aioodbc 드라이버를 사용하는, asyncio 스타일의 SQL Server 데이터베이스 지원입니다.

버전 2.0.23에 추가: pyodbc 및 일반 aio* 방언 아키텍처 위에 만들어진 mssql+aioodbc 방언을 추가했습니다.

특수한 asyncio 중개 계층을 사용하여 aioodbc 방언을 [SQLAlchemy asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 확장 패키지의 백엔드로 사용할 수 있습니다.

이 드라이버의 대부분의 동작과 주의 사항은 SQL Server에서 사용되는 pyodbc 방언과 같습니다. 일반적인 배경 설명은 [PyODBC](#mssql-pyodbc)를 참고하세요.

이 방언은 일반적으로 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수와만 함께 사용해야 합니다. 그 외의 연결 스타일은 pyodbc 절에 문서화된 것과 동등합니다:

```python
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine(
    "mssql+aioodbc://scott:tiger@mssql2017:1433/test?"
    "driver=ODBC+Driver+18+for+SQL+Server&TrustServerCertificate=yes"
)
```
