<!-- 원문: https://docs.sqlalchemy.org/en/21/dialects/mysql.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# MySQL과 MariaDB

MySQL / MariaDB 데이터베이스 지원입니다.

다음 표는 데이터베이스 릴리스 버전에 대한 현재 지원 수준을 요약합니다.

**지원되는 MySQL / MariaDB 버전**

| 지원 유형 | 버전 |
| --- | --- |
| [지원 버전](index.md#term-Supported-version) | 5.6+ / 10+ |
| [최선의 노력](index.md#term-Best-effort) | 5.0.2+ / 5.0.2+ |

## DBAPI 지원

다음 방언/DBAPI 옵션을 사용할 수 있습니다. 연결 정보는 개별 DBAPI 절을 참고하세요.

- [mysqlclient(유지 관리되는 MySQL-Python 포크)](#module-sqlalchemy.dialects.mysql.mysqldb)
- [PyMySQL](#module-sqlalchemy.dialects.mysql.pymysql)
- [MariaDB Connector/Python](#module-sqlalchemy.dialects.mysql.mariadbconnector)
- [MySQL Connector/Python](#module-sqlalchemy.dialects.mysql.mysqlconnector)
- [asyncmy](#module-sqlalchemy.dialects.mysql.asyncmy)
- [aiomysql](#module-sqlalchemy.dialects.mysql.aiomysql)
- [CyMySQL](#module-sqlalchemy.dialects.mysql.cymysql)
- [PyODBC](#module-sqlalchemy.dialects.mysql.pyodbc)

## 지원 버전과 기능

SQLAlchemy는 버전 5.0.2부터 최신 릴리스까지의 MySQL과 모든 최신 버전의 MariaDB를 지원합니다. 특정 서버 릴리스에서 지원되는 기능에 관한 자세한 정보는 공식 MySQL 문서를 참고하세요.

버전 1.4에서 변경: 이제 지원되는 최소 MySQL 버전은 5.0.2입니다.

### MariaDB 지원

MySQL의 MariaDB 변형은 MySQL 프로토콜과의 기본적인 호환성을 유지하지만, 두 제품의 개발은 계속 갈라지고 있습니다. SQLAlchemy의 영역에서 두 데이터베이스에는 SQLAlchemy가 자동으로 수용하는 소수의 구문 및 동작 차이가 있습니다. MariaDB 데이터베이스에 연결하기 위해 데이터베이스 URL을 변경할 필요는 없습니다:

```python
engine = create_engine(
    "mysql+pymysql://user:pass@some_mariadb/dbname?charset=utf8mb4"
)
```

첫 연결 시 SQLAlchemy 방언은 기반 데이터베이스가 MariaDB로 보고하는지 판단하는 서버 버전 감지 방식을 사용합니다. 이 플래그를 기반으로 방언은 동작이 달라야 하는 영역에서 다른 선택을 할 수 있습니다.

### MariaDB 전용 모드

방언은 **선택적인** “MariaDB 전용” 연결 모드도 지원합니다. 이는 애플리케이션이 MariaDB별 기능을 사용하고 MySQL 데이터베이스와 호환되지 않는 경우에 유용할 수 있습니다. 이 동작 모드를 사용하려면 위 URL의 “mysql” 토큰을 “mariadb”로 바꾸세요:

```python
engine = create_engine(
    "mariadb+pymysql://user:pass@some_mariadb/dbname?charset=utf8mb4"
)
```

위 엔진은 첫 연결 시 서버 버전 감지가 기반 데이터베이스가 MariaDB가 아님을 감지하면 오류를 발생시킵니다.

`"mariadb"`를 방언 이름으로 하는 엔진을 사용할 때는 **이름에 “mysql”이 포함된 모든 mysql별 옵션의 이름이 이제 “mariadb”로 지정됩니다**. 즉 `mysql_engine`과 같은 옵션은 `mariadb_engine` 등으로 이름을 지정해야 합니다. “mysql” 방언과 “mariadb” 방언을 모두 가진 URL을 사용하는 애플리케이션에서는 “mysql” 옵션과 “mariadb” 옵션을 모두 동시에 사용할 수 있습니다:

```python
my_table = Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("textdata", String(50)),
    mariadb_engine="InnoDB",
    mysql_engine="InnoDB",
)

Index(
    "textdata_ix",
    my_table.c.textdata,
    mysql_prefix="FULLTEXT",
    mariadb_prefix="FULLTEXT",
)
```

위 구조가 리플렉션될 때도 비슷한 동작이 발생합니다. 즉 데이터베이스 URL이 “mariadb” 이름을 기반으로 하면 옵션 이름에 “mariadb” 접두사가 있습니다.

버전 1.4에 추가: MySQL 방언의 “MariaDB 전용 모드”를 지원하는 “mariadb” 방언 이름을 추가했습니다.

## 연결 타임아웃과 연결 끊김

MySQL / MariaDB에는 고정된 기간 동안 유휴 상태였던 연결을 자동으로 닫는 동작이 있으며, 기본값은 8시간입니다. 이 문제를 피하려면 [`create_engine.pool_recycle`](../core/engines.md#sqlalchemy.create_engine.params.pool_recycle "sqlalchemy.create_engine") 옵션을 사용하세요. 이 옵션은 연결이 고정된 초 수 동안 풀에 있었으면 폐기되고 새 연결로 교체되도록 보장합니다:

```python
engine = create_engine("mysql+mysqldb://...", pool_recycle=3600)
```

서버 재시작과 네트워크 문제에 대한 대응을 포함하여 풀링된 연결의 더 포괄적인 연결 끊김 감지를 위해 사전 ping 접근 방식을 사용할 수 있습니다. 현재의 접근 방식은 [연결 끊김 다루기](../core/pooling.md#pool-disconnects)를 참고하세요.

더 보기

[연결 끊김 다루기](../core/pooling.md#pool-disconnects) - 데이터베이스 재시작과 타임아웃된 연결을 다루는 여러 기법에 관한 배경 설명입니다.

## 스토리지 엔진을 포함한 CREATE TABLE 인수

MySQL과 MariaDB의 CREATE TABLE 구문에는 모두 `ENGINE`, `CHARSET`, `MAX_ROWS`, `ROW_FORMAT`, `INSERT_METHOD` 등을 포함한 매우 다양한 특수 옵션이 있습니다. 이러한 인수의 렌더링을 수용하려면 `mysql_argument_name="value"` 형식을 지정하세요. 예를 들어 `ENGINE`이 `InnoDB`이고, `CHARSET`이 `utf8mb4`이며, `KEY_BLOCK_SIZE`가 `1024`인 테이블을 지정하려면 다음과 같습니다:

```python
Table(
    "mytable",
    metadata,
    Column("data", String(32)),
    mysql_engine="InnoDB",
    mysql_charset="utf8mb4",
    mysql_key_block_size="1024",
)
```

[MariaDB 전용 모드](#mysql-mariadb-only-mode) 모드를 지원할 때는 “mariadb” 접두사에 대한 비슷한 키도 포함해야 합니다. 물론 값은 독립적으로 달라질 수 있으므로 MySQL과 MariaDB에서 서로 다른 설정을 유지할 수 있습니다:

```python
# support both "mysql" and "mariadb-only" engine URLs

Table(
    "mytable",
    metadata,
    Column("data", String(32)),
    mysql_engine="InnoDB",
    mariadb_engine="InnoDB",
    mysql_charset="utf8mb4",
    mariadb_charset="utf8",
    mysql_key_block_size="1024",
    mariadb_key_block_size="1024",
)
```

MySQL / MariaDB 방언은 일반적으로 `mysql_keyword_name`으로 지정된 모든 키워드를 `CREATE TABLE` 문에서 `KEYWORD_NAME`으로 렌더링되도록 옮깁니다. 이러한 이름 중 소수는 밑줄 대신 공백으로 렌더링됩니다. 이를 지원하기 위해 MySQL 방언은 `DATA DIRECTORY`(예: `mysql_data_directory`), `CHARACTER SET`(예: `mysql_character_set`), `INDEX DIRECTORY`(예: `mysql_index_directory`)를 포함한 이러한 특정 이름을 인식합니다.

가장 흔한 인수는 테이블의 스토리지 엔진을 가리키는 `mysql_engine`입니다. 역사적으로 MySQL 서버 설치는 이 값에 `MyISAM`을 기본값으로 사용했지만, 최신 버전은 `InnoDB`를 기본값으로 사용할 수 있습니다. 일반적으로 트랜잭션과 외래 키를 지원하는 `InnoDB` 엔진이 선호됩니다.

`MyISAM` 스토리지 엔진으로 MySQL / MariaDB 데이터베이스에 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 본질적으로 트랜잭션을 지원하지 않습니다. 즉 이 테이블을 참조하는 모든 INSERT/UPDATE/DELETE 문은 자동 커밋으로 호출됩니다. 외래 키 제약 조건도 지원하지 않습니다. `CREATE TABLE` 문은 외래 키 옵션을 받지만, `MyISAM` 스토리지 엔진을 사용하면 이러한 인수는 버려집니다. 이러한 테이블을 리플렉션해도 외래 키 제약 조건 정보가 생성되지 않습니다.

완전히 원자적인 트랜잭션과 외래 키 제약 조건 지원을 위해서는 참여하는 모든 `CREATE TABLE` 문이 트랜잭션 엔진을 지정해야 하며, 대부분의 경우 이는 `InnoDB`입니다.

파티셔닝도 비슷한 옵션을 사용하여 마찬가지로 지정할 수 있습니다. 아래 예제에서 테이블 생성은 `PARTITION_BY`, `PARTITIONS`, `SUBPARTITIONS`, `SUBPARTITION_BY`를 지정합니다:

```python
# can also use mariadb_* prefix
Table(
    "testtable",
    MetaData(),
    Column("id", Integer(), primary_key=True, autoincrement=True),
    Column("other_id", Integer(), primary_key=True, autoincrement=False),
    mysql_partitions="2",
    mysql_partition_by="KEY(other_id)",
    mysql_subpartition_by="HASH(some_expr)",
    mysql_subpartitions="2",
)
```

이는 다음과 같이 렌더링됩니다.

```sql
CREATE TABLE testtable (
        id INTEGER NOT NULL AUTO_INCREMENT,
        other_id INTEGER NOT NULL,
        PRIMARY KEY (id, other_id)
)PARTITION BY KEY(other_id) PARTITIONS 2 SUBPARTITION BY HASH(some_expr) SUBPARTITIONS 2
```

## 대소문자 구분과 테이블 리플렉션

MySQL과 MariaDB는 모두 대소문자를 구분하는 식별자 이름을 일관성 없이 지원하며, 그 지원은 기반 운영 체제의 구체적인 세부 사항에 따라 달라집니다. 그러나 어떤 대소문자 구분 동작이 있든 외래 키 선언에 있는 테이블 이름은 *항상* 모두 소문자로 데이터베이스에서 받게 되는 것이 관찰되었으며, 이로 인해 서로 관련된 테이블이 대소문자가 섞인 식별자 이름을 사용하는 스키마를 정확하게 리플렉션하는 것이 불가능합니다.

따라서 특히 데이터베이스 리플렉션 기능을 사용할 예정이라면 SQLAlchemy 안에서와 MySQL / MariaDB 데이터베이스 자체에서 모두 테이블 이름을 전부 소문자로 선언할 것을 강력히 권장합니다.

## 트랜잭션 격리 수준

모든 MySQL / MariaDB 방언은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")이 받는 방언별 매개변수 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine")과 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 전달되는 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 인수를 통한 트랜잭션 격리 수준 설정을 모두 지원합니다. 이 기능은 새 연결마다 `SET SESSION TRANSACTION ISOLATION LEVEL <level>` 명령을 실행하여 동작합니다. 특수한 AUTOCOMMIT 격리 수준에는 DBAPI별 기법이 사용됩니다.

[`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용하여 격리 수준을 설정하려면 다음과 같이 합니다:

```python
engine = create_engine(
    "mysql+mysqldb://scott:tiger@localhost/test",
    isolation_level="READ UNCOMMITTED",
)
```

연결별 실행 옵션을 사용하여 설정하려면 다음과 같이 합니다:

```python
connection = engine.connect()
connection = connection.execution_options(isolation_level="READ COMMITTED")
```

`isolation_level`의 유효한 값은 다음과 같습니다.

- `READ COMMITTED`
- `READ UNCOMMITTED`
- `REPEATABLE READ`
- `SERIALIZABLE`
- `AUTOCOMMIT`

특수한 `AUTOCOMMIT` 값은 특정 DBAPI가 제공하는 다양한 “autocommit” 어트리뷰트를 활용하며, 현재 MySQLdb, MySQL-Client, MySQL-Connector Python, PyMySQL에서 지원됩니다. 이를 사용하면 데이터베이스 연결은 `SELECT @@autocommit;`의 값에 대해 참을 반환합니다.

주 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 연결되어 각각 다른 격리 수준 설정을 적용하는 “하위 엔진” 객체와 같이, 격리 수준 구성에는 더 많은 옵션도 있습니다. 배경 설명은 [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit)의 설명을 참고하세요.

더 보기

[DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit)

## AUTO_INCREMENT 동작

테이블을 생성할 때 SQLAlchemy는 외래 키로 표시되지 않은 첫 번째 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 기본 키 열에 `AUTO_INCREMENT`를 자동으로 설정합니다:

```python
>>> t = Table(
...     "mytable", metadata, Column("mytable_id", Integer, primary_key=True)
... )
>>> t.create()
CREATE TABLE mytable (
        id INTEGER NOT NULL AUTO_INCREMENT,
        PRIMARY KEY (id)
)
```

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 인수에 `False`를 전달하여 이 동작을 비활성화할 수 있습니다. 이 플래그는 일부 스토리지 엔진에서 여러 열로 된 키의 보조 열에 자동 증가를 활성화하는 데도 사용할 수 있습니다:

```python
Table(
    "mytable",
    metadata,
    Column("gid", Integer, primary_key=True, autoincrement=False),
    Column("id", Integer, primary_key=True),
)
```

## 서버 측 커서

서버 측 커서 지원은 mysqlclient, PyMySQL, mariadbconnector 방언에서 사용할 수 있으며 다른 방언에서도 사용할 수 있을 수 있습니다. 이는 사용할 수 있으면 “buffered=True/False” 플래그를 활용하거나, 내부적으로 `MySQLdb.cursors.SSCursor` 또는 `pymysql.cursors.SSCursor`와 같은 클래스를 사용합니다.

서버 측 커서는 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 연결 실행 옵션을 사용하여 문별로 활성화합니다:

```python
with engine.connect() as conn:
    result = conn.execution_options(stream_results=True).execute(
        text("select * from table")
    )
```

일부 종류의 SQL 문은 서버 측 커서에서 지원되지 않을 수 있다는 점에 유의하세요. 일반적으로 행을 반환하는 SQL 문만 이 옵션과 함께 사용해야 합니다.

버전 1.4부터 폐지됨: 방언 수준의 server_side_cursors 플래그는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 버퍼링되지 않는 커서 지원에는 [`Connection.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.params.stream_results "sqlalchemy.engine.Connection") 실행 옵션을 사용하세요.

더 보기

[서버 측 커서 사용하기(스트림 결과라고도 함)](../core/connections.md#engine-stream-results)

## 유니코드

### 문자 집합 선택

대부분의 MySQL / MariaDB DBAPI는 연결의 클라이언트 문자 집합을 설정하는 옵션을 제공합니다. 이는 일반적으로 다음과 같이 URL의 `charset` 매개변수를 사용하여 전달됩니다:

```python
e = create_engine(
    "mysql+pymysql://scott:tiger@localhost/test?charset=utf8mb4"
)
```

이 문자 집합은 연결의 **클라이언트 문자 집합**입니다. 일부 MySQL DBAPI는 이를 `latin1`과 같은 값으로 기본 설정하며, 일부는 `my.cnf` 파일의 `default-character-set` 설정도 활용합니다. 구체적인 동작은 사용 중인 DBAPI의 문서를 참고해야 합니다.

유니코드에 사용되는 인코딩은 전통적으로 `'utf8'`이었습니다. 그러나 MySQL 버전 5.5.3과 MariaDB 5.5 이상부터 새로운 MySQL별 인코딩 `'utf8mb4'`가 도입되었으며, MySQL 8.0부터는 서버 측 지시자 안에 일반 `utf8`이 지정되면 서버가 경고를 내보내고 `utf8mb3`으로 대체합니다. 이 새 인코딩의 근거는 MySQL의 레거시 utf-8 인코딩이 4바이트가 아니라 최대 3바이트의 코드 포인트만 지원한다는 사실에 있습니다. 따라서 크기가 3바이트를 넘는 코드 포인트를 포함하는 MySQL 또는 MariaDB 데이터베이스와 통신할 때, 데이터베이스와 클라이언트 DBAPI가 모두 지원한다면 다음과 같이 이 새 문자 집합을 사용하는 것이 좋습니다:

```python
e = create_engine(
    "mysql+pymysql://scott:tiger@localhost/test?charset=utf8mb4"
)
```

모든 최신 DBAPI는 `utf8mb4` 문자 집합을 지원해야 합니다.

레거시 `utf8`로 생성된 스키마에 `utf8mb4` 인코딩을 사용하려면 MySQL/MariaDB 스키마 및/또는 서버 구성을 변경해야 할 수 있습니다.

더 보기

[utf8mb4 문자 집합](https://dev.mysql.com/doc/refman/5.5/en/charset-unicode-utf8mb4.html) - MySQL 문서

### 바이너리 데이터 경고와 유니코드 다루기

MySQL 버전 5.6, 5.7 이상(이 글을 작성하는 시점에 MariaDB는 해당하지 않음)은 이제 문자 집합 인코딩도 적용되어 있는 상태에서 데이터베이스에 바이너리 데이터를 전달하려고 할 때, 바이너리 데이터 자체가 해당 인코딩에 유효하지 않으면 경고를 내보냅니다.

```text
default.py:509: Warning: (1300, "Invalid utf8mb4 character string:
'F9876A'")
  cursor.execute(statement, parameters)
```

이 경고는 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")와 같은 데이터 타입을 사용 중이더라도 MySQL 클라이언트 라이브러리가 바이너리 문자열을 유니코드 객체로 해석하려고 하기 때문에 발생합니다. 이를 해결하려면 SQL 문에서 NULL이 아닌 모든 값 앞에 다음과 같이 렌더링되는 바이너리 “문자 집합 도입자(character set introducer)”가 있어야 합니다.

```sql
INSERT INTO table (data) VALUES (_binary %s)
```

이러한 문자 집합 도입자는 mysqlclient 또는 PyMySQL(둘 다 권장됨)을 사용한다고 가정할 때 DBAPI 드라이버가 제공합니다. 이 경고를 해결하려면 URL에 쿼리 문자열 매개변수 `binary_prefix=true`를 추가하세요:

```python
# mysqlclient
engine = create_engine(
    "mysql+mysqldb://scott:tiger@localhost/test?charset=utf8mb4&binary_prefix=true"
)

# PyMySQL
engine = create_engine(
    "mysql+pymysql://scott:tiger@localhost/test?charset=utf8mb4&binary_prefix=true"
)
```

`binary_prefix` 플래그는 다른 MySQL 드라이버에서 지원될 수도 있고 지원되지 않을 수도 있습니다.

SQLAlchemy 자체는 이 `_binary` 접두사를 안정적으로 렌더링할 수 없습니다. 바인딩된 매개변수로 보내는 것이 유효한 NULL 값과 함께 동작하지 않기 때문입니다. MySQL 드라이버는 매개변수를 SQL 문자열에 직접 렌더링하므로 이 추가 키워드를 전달하기에 가장 효율적인 곳입니다.

더 보기

[문자 집합 도입자](https://dev.mysql.com/doc/refman/5.7/en/charset-introducer.html) - MySQL 웹사이트

## ANSI 따옴표 스타일

MySQL / MariaDB에는 두 종류의 식별자 “따옴표 스타일”이 있습니다. 하나는 백틱을 사용하고 다른 하나는 따옴표를 사용합니다. 예를 들면 `` `some_identifier` ``와 `"some_identifier"`입니다. 모든 MySQL 방언은 특정 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")으로 연결이 처음 설정될 때 [sql_mode](#mysql-sql-mode)의 값을 확인하여 어떤 버전이 사용 중인지 감지합니다. 이 따옴표 스타일은 테이블 및 열 이름을 렌더링할 때와 기존 데이터베이스 구조를 리플렉션할 때 작용합니다. 감지는 완전히 자동이며 어느 따옴표 스타일을 사용하든 특별한 구성이 필요하지 않습니다.

## sql_mode 변경하기

MySQL은 서버와 클라이언트 모두에 대해 여러 [서버 SQL 모드](https://dev.mysql.com/doc/refman/8.0/en/sql-mode.html)에서 동작하는 것을 지원합니다. 주어진 애플리케이션의 `sql_mode`를 변경하려면 SQLAlchemy의 이벤트 시스템을 활용할 수 있습니다.

다음 예제에서는 이벤트 시스템을 사용하여 `first_connect` 및 `connect` 이벤트에서 `sql_mode`를 설정합니다:

```python
from sqlalchemy import create_engine, event

eng = create_engine(
    "mysql+mysqldb://scott:tiger@localhost/test", echo="debug"
)

# `insert=True` will ensure this is the very first listener to run
@event.listens_for(eng, "connect", insert=True)
def connect(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("SET sql_mode = 'STRICT_ALL_TABLES'")

conn = eng.connect()
```

위에 나타난 예제에서 “connect” 이벤트는 주어진 Pool에 대해 특정 DBAPI 연결이 처음 생성되는 순간, 연결이 연결 풀에서 사용할 수 있게 되기 전에 연결에서 “SET” 문을 호출합니다. 또한 함수가 `insert=True`로 등록되었으므로 등록된 함수의 내부 리스트 맨 앞에 추가됩니다.

## MySQL / MariaDB SQL 확장

많은 MySQL / MariaDB SQL 확장은 SQLAlchemy의 제네릭 함수 및 연산자 지원을 통해 처리됩니다:

```python
table.select(table.c.password == func.md5("plaintext"))
table.select(table.c.username.op("regexp")("^[a-d]"))
```

물론 유효한 모든 SQL 문을 문자열로 실행할 수도 있습니다.

현재 SQL에 대한 MySQL / MariaDB 확장의 일부 제한된 직접 지원을 사용할 수 있습니다.

- INSERT..ON DUPLICATE KEY UPDATE: [INSERT…ON DUPLICATE KEY UPDATE(업서트)](#mysql-insert-on-duplicate-key-update)를 참고하세요
- SELECT 프래그마는 [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 및 [`Query.prefix_with()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.prefix_with "sqlalchemy.orm.Query.prefix_with")를 사용하세요:

  ```python
  select(...).prefix_with(["HIGH_PRIORITY", "SQL_SMALL_RESULT"])
  ```
- LIMIT이 있는 UPDATE:

  ```python
  from sqlalchemy.dialects.mysql import limit

  update(...).ext(limit(10))
  ```

  버전 2.1에서 변경: [`limit()`](#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") 확장은 이전의 `mysql_limit` 사용을 대체합니다
- LIMIT이 있는 DELETE:

  ```python
  from sqlalchemy.dialects.mysql import limit

  delete(...).ext(limit(10))
  ```

  버전 2.1에서 변경: [`limit()`](#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit") 확장은 이전의 `mysql_limit` 사용을 대체합니다
- JOIN과 같은 명시적 `USING` 표현식이 있는 DELETE는 [`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using")을 사용하세요. [여러 테이블 삭제](../tutorial/data_update.md#tutorial-multi-table-deletes)를 참고하세요.

  버전 2.1에 추가.
- 옵티마이저 힌트는 [`Select.prefix_with()`](../core/selectable.md#sqlalchemy.sql.expression.Select.prefix_with "sqlalchemy.sql.expression.Select.prefix_with") 및 [`Query.prefix_with()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.prefix_with "sqlalchemy.orm.Query.prefix_with")를 사용하세요:

  ```python
  select(...).prefix_with("/*+ NO_RANGE_OPTIMIZATION(t4 PRIMARY) */")
  ```
- 인덱스 힌트는 [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 및 [`Query.with_hint()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_hint "sqlalchemy.orm.Query.with_hint")를 사용하세요:

  ```python
  select(...).with_hint(some_table, "USE INDEX xyz")
  ```
- MATCH 연산자 지원:

  ```python
  from sqlalchemy.dialects.mysql import match

  select(...).where(match(col1, col2, against="some expr").in_boolean_mode())
  ```

  더 보기

  [`match`](#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match")

## INSERT/DELETE…RETURNING

MariaDB 방언은 10.5+의 `INSERT..RETURNING` 및 `DELETE..RETURNING`(10.0+) 구문을 지원합니다. `INSERT..RETURNING`은 `cursor.lastrowid`를 사용하는 전통적인 접근 방식 대신 새로 생성된 식별자를 가져오기 위해 일부 경우 자동으로 사용될 수 있습니다. 그러나 단순한 단일 문의 경우에는 성능이 더 좋은 `cursor.lastrowid`가 현재 여전히 우선 사용됩니다.

명시적인 `RETURNING` 절을 지정하려면 문별로 `_UpdateBase.returning()` 메서드를 사용하세요:

```python
# INSERT..RETURNING
result = connection.execute(
    table.insert().values(name="foo").returning(table.c.col1, table.c.col2)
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

버전 2.0에 추가: MariaDB RETURNING에 대한 지원을 추가했습니다

## INSERT…ON DUPLICATE KEY UPDATE(업서트)

MySQL / MariaDB는 `INSERT` 문의 `ON DUPLICATE KEY UPDATE` 절을 통해 테이블에 행을 “업서트”(업데이트 또는 삽입)하는 것을 허용합니다. 후보 행은 해당 행이 테이블의 기존 기본 키 또는 고유 키와 일치하지 않는 경우에만 삽입되며, 그렇지 않으면 UPDATE가 수행됩니다. 이 문은 INSERT할 값과 UPDATE할 값을 별도로 지정할 수 있게 합니다.

SQLAlchemy는 생성적 메서드 [`Insert.on_duplicate_key_update()`](#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")를 제공하는 MySQL별 [`insert()`](#sqlalchemy.dialects.mysql.insert "sqlalchemy.dialects.mysql.insert") 함수를 통해 `ON DUPLICATE KEY UPDATE` 지원을 제공합니다.

```pycon+sql
>>> from sqlalchemy.dialects.mysql import insert

>>> insert_stmt = insert(my_table).values(
...     id="some_existing_id", data="inserted value"
... )

>>> on_duplicate_key_stmt = insert_stmt.on_duplicate_key_update(
...     data=insert_stmt.inserted.data, status="U"
... )
>>> print(on_duplicate_key_stmt)
INSERT INTO my_table (id, data) VALUES (%s, %s)
ON DUPLICATE KEY UPDATE data = VALUES(data), status = %s
```

PostgreSQL의 “ON CONFLICT” 구문과 달리 “ON DUPLICATE KEY UPDATE” 구문은 항상 모든 기본 키 또는 고유 키에 대해 일치 여부를 확인하고, 일치하는 것이 있으면 항상 UPDATE를 수행합니다. 오류를 발생시키거나 UPDATE 수행을 건너뛰는 옵션은 없습니다.

`ON DUPLICATE KEY UPDATE`는 새 값과 제안된 삽입의 값을 임의로 조합하여 이미 존재하는 행을 업데이트하는 데 사용됩니다. 이러한 값은 일반적으로 열 키 값([`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.params.key "sqlalchemy.schema.Column")를 지정하지 않는 한 보통 열의 이름)을 키로, 리터럴 또는 SQL 표현식을 값으로 하여 [`Insert.on_duplicate_key_update()`](#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")에 전달되는 키워드 인수로 지정합니다.

```pycon+sql
>>> insert_stmt = insert(my_table).values(
...     id="some_existing_id", data="inserted value"
... )

>>> on_duplicate_key_stmt = insert_stmt.on_duplicate_key_update(
...     data="some data",
...     updated_at=func.current_timestamp(),
... )

>>> print(on_duplicate_key_stmt)
INSERT INTO my_table (id, data) VALUES (%s, %s)
ON DUPLICATE KEY UPDATE data = %s, updated_at = CURRENT_TIMESTAMP
```

`UpdateBase.values()`와 비슷한 방식으로, 단일 딕셔너리를 포함한 다른 매개변수 형식도 받습니다.

```pycon+sql
>>> on_duplicate_key_stmt = insert_stmt.on_duplicate_key_update(
...     {"data": "some data", "updated_at": func.current_timestamp()},
... )
```

2-튜플의 리스트도 받으며, 이는 [매개변수 순서를 지정하는 업데이트](../tutorial/data_update.md#tutorial-parameter-ordered-updates)에서 설명하는 것과 비슷한 방식으로 매개변수 순서가 지정된 UPDATE 문을 자동으로 제공합니다. [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 객체와 달리 이 맥락에서는 인수 형식이 모호하지 않으므로 의도를 지정하는 데 특별한 플래그가 필요하지 않습니다.

```pycon+sql
>>> on_duplicate_key_stmt = insert_stmt.on_duplicate_key_update(
...     [
...         ("data", "some data"),
...         ("updated_at", func.current_timestamp()),
...     ]
... )

>>> print(on_duplicate_key_stmt)
INSERT INTO my_table (id, data) VALUES (%s, %s)
ON DUPLICATE KEY UPDATE data = %s, updated_at = CURRENT_TIMESTAMP
```

경고

[`Insert.on_duplicate_key_update()`](#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update") 메서드는 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")를 사용하여 지정된 것과 같은 Python 측 기본 UPDATE 값 또는 생성 함수를 고려하지 **않습니다**. 이러한 값은 매개변수에 수동으로 명시적으로 지정하지 않는 한 ON DUPLICATE KEY 스타일의 UPDATE에 실행되지 않습니다.

제안된 삽입 행을 참조하기 위해 [`Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 객체의 어트리뷰트로 특수 별칭 [`Insert.inserted`](#sqlalchemy.dialects.mysql.Insert.inserted "sqlalchemy.dialects.mysql.Insert.inserted")를 사용할 수 있습니다. 이 객체는 대상 테이블의 모든 열을 포함하는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

```pycon+sql
>>> stmt = insert(my_table).values(
...     id="some_id", data="inserted value", author="jlh"
... )

>>> do_update_stmt = stmt.on_duplicate_key_update(
...     data="updated value", author=stmt.inserted.author
... )

>>> print(do_update_stmt)
INSERT INTO my_table (id, data, author) VALUES (%s, %s, %s)
ON DUPLICATE KEY UPDATE data = %s, author = VALUES(author)
```

렌더링되면 “inserted” 네임스페이스는 `VALUES(<columnname>)` 표현식을 생성합니다.

## rowcount 지원

SQLAlchemy는 DBAPI `cursor.rowcount` 어트리뷰트를 “UPDATE 또는 DELETE 문과 일치한 행 수”라는 일반적인 정의로 표준화합니다. 이는 대부분의 MySQL DBAPI 드라이버의 기본 설정인 “실제로 수정/삭제된 행 수”와 상충합니다. 이러한 이유로 SQLAlchemy MySQL 방언은 연결 시 항상 `constants.CLIENT.FOUND_ROWS` 플래그 또는 대상 방언에서 이와 동등한 것을 추가합니다. 이 설정은 현재 하드코딩되어 있습니다.

더 보기

[`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")

## MySQL / MariaDB 전용 인덱스 옵션

[`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에 대한 MySQL 및 MariaDB별 확장을 사용할 수 있습니다.

### 인덱스 길이

MySQL과 MariaDB는 모두 특정 길이의 인덱스 항목을 생성하는 옵션을 제공합니다. 여기서 “길이”는 각 값에서 인덱스의 일부가 될 문자 또는 바이트 수를 가리킵니다. SQLAlchemy는 `mysql_length` 및/또는 `mariadb_length` 매개변수를 통해 이 기능을 제공합니다:

```python
Index("my_index", my_table.c.data, mysql_length=10, mariadb_length=10)

Index("a_b_idx", my_table.c.a, my_table.c.b, mysql_length={"a": 4, "b": 9})

Index(
    "a_b_idx", my_table.c.a, my_table.c.b, mariadb_length={"a": 4, "b": 9}
)
```

접두사 길이는 바이너리가 아닌 문자열 타입에는 문자 단위로, 바이너리 문자열 타입에는 바이트 단위로 지정합니다. 키워드 인수에 전달되는 값은 *반드시* 정수(따라서 인덱스의 모든 열에 같은 접두사 길이 값을 지정)이거나, 키가 열 이름이고 값이 대응하는 열의 접두사 길이 값인 딕셔너리여야 합니다. MySQL과 MariaDB는 CHAR, VARCHAR, TEXT, BINARY, VARBINARY, BLOB인 경우에만 인덱스 열의 길이를 허용합니다.

### 인덱스 접두사

MySQL 스토리지 엔진에서는 인덱스를 생성할 때 인덱스 접두사를 지정할 수 있습니다. SQLAlchemy는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")의 `mysql_prefix` 매개변수를 통해 이 기능을 제공합니다:

```python
Index("my_index", my_table.c.data, mysql_prefix="FULLTEXT")
```

키워드 인수에 전달된 값은 단순히 기반 CREATE INDEX에 그대로 전달되므로 *반드시* 해당 MySQL 스토리지 엔진에 유효한 인덱스 접두사여야 합니다.

더 보기

[CREATE INDEX](https://dev.mysql.com/doc/refman/5.0/en/create-index.html) - MySQL 문서

### 인덱스 타입

일부 MySQL 스토리지 엔진에서는 인덱스 또는 기본 키 제약 조건을 생성할 때 인덱스 타입을 지정할 수 있습니다. SQLAlchemy는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")의 `mysql_using` 매개변수를 통해 이 기능을 제공합니다:

```python
Index(
    "my_index", my_table.c.data, mysql_using="hash", mariadb_using="hash"
)
```

[`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")의 `mysql_using` 매개변수도 마찬가지입니다:

```python
PrimaryKeyConstraint("data", mysql_using="hash", mariadb_using="hash")
```

키워드 인수에 전달된 값은 단순히 기반 CREATE INDEX 또는 PRIMARY KEY 절에 그대로 전달되므로 *반드시* 해당 MySQL 스토리지 엔진에 유효한 인덱스 타입이어야 합니다.

자세한 정보는 다음에서 찾을 수 있습니다.

<https://dev.mysql.com/doc/refman/5.0/en/create-index.html>

<https://dev.mysql.com/doc/refman/5.0/en/create-table.html>

### 인덱스 파서

MySQL의 CREATE FULLTEXT INDEX는 “WITH PARSER” 옵션도 지원합니다. 이는 키워드 인수 `mysql_with_parser`를 통해 사용할 수 있습니다:

```python
Index(
    "my_index",
    my_table.c.data,
    mysql_prefix="FULLTEXT",
    mysql_with_parser="ngram",
    mariadb_prefix="FULLTEXT",
    mariadb_with_parser="ngram",
)
```

## MySQL / MariaDB 외래 키

외래 키에 관한 MySQL과 MariaDB의 동작에는 몇 가지 중요한 주의 사항이 있습니다.

### 피해야 할 외래 키 인수

MySQL과 MariaDB는 모두 외래 키 인수 “DEFERRABLE”, “INITIALLY” 또는 “MATCH”를 지원하지 않습니다. [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 또는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 함께 `deferrable` 또는 `initially` 키워드 인수를 사용하면 이러한 키워드가 DDL 표현식에 렌더링되며, MySQL 또는 MariaDB에서 오류가 발생합니다. 외래 키에 이러한 키워드를 사용하면서 MySQL / MariaDB 백엔드에서는 무시되게 하려면 사용자 정의 컴파일 규칙을 사용하세요:

```python
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.schema import ForeignKeyConstraint

@compiles(ForeignKeyConstraint, "mysql", "mariadb")
def process(element, compiler, **kw):
    element.deferrable = element.initially = None
    return compiler.visit_foreign_key_constraint(element, **kw)
```

“MATCH” 키워드는 사실 더 교묘한 문제를 일으키며, SQLAlchemy는 MySQL 또는 MariaDB 백엔드와 함께 이를 사용하는 것을 명시적으로 허용하지 않습니다. 이 인수는 MySQL / MariaDB에서 조용히 무시되지만, 추가로 ON UPDATE 및 ON DELETE 옵션도 백엔드에서 무시되게 하는 효과가 있습니다. 따라서 MATCH는 MySQL / MariaDB 백엔드와 함께 절대 사용해서는 안 됩니다. DEFERRABLE 및 INITIALLY의 경우와 마찬가지로 사용자 정의 컴파일 규칙을 사용하여 DDL 정의 시점에 ForeignKeyConstraint를 바로잡을 수 있습니다.

### 외래 키 제약 조건의 리플렉션

모든 MySQL / MariaDB 스토리지 엔진이 외래 키를 지원하는 것은 아닙니다. 매우 흔한 `MyISAM` MySQL 스토리지 엔진을 사용할 때 테이블 리플렉션으로 로드된 정보에는 외래 키가 포함되지 않습니다. 이러한 테이블의 경우 리플렉션 시점에 `ForeignKeyConstraint`를 제공할 수 있습니다:

```python
Table(
    "mytable",
    metadata,
    ForeignKeyConstraint(["other_id"], ["othertable.other_id"]),
    autoload_with=engine,
)
```

더 보기

[스토리지 엔진을 포함한 CREATE TABLE 인수](#mysql-storage-engines)

## MySQL / MariaDB 고유 제약 조건과 리플렉션

SQLAlchemy는 UNIQUE 인덱스를 나타내는 `unique=True` 플래그가 있는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소와 UNIQUE 제약 조건을 나타내는 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소를 모두 지원합니다. 이러한 제약 조건을 생성하는 DDL을 내보낼 때 두 객체/구문 모두 MySQL / MariaDB에서 지원됩니다. 그러나 MySQL / MariaDB에는 고유 인덱스와 별개인 고유 제약 조건 구성 요소가 없습니다. 즉 MySQL / MariaDB의 “UNIQUE” 제약 조건은 “UNIQUE INDEX”를 생성하는 것과 동등합니다.

이러한 구성 요소를 리플렉션할 때 [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes") 및 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드는 MySQL / MariaDB의 UNIQUE 인덱스에 대해 **둘 다** 항목을 반환합니다. 그러나 `Table(..., autoload_with=engine)`을 사용하여 전체 테이블 리플렉션을 수행할 때 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소는 어떤 상황에서도 완전히 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소의 일부가 **아닙니다**. 이 구성 요소는 항상 [`Table.indexes`](../core/metadata.md#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes") 컬렉션에 있는, `unique=True` 설정이 있는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")로 표현됩니다.

## TIMESTAMP / DATETIME 문제

### MySQL / MariaDB의 explicit_defaults_for_timestamp를 위한 ON UPDATE CURRENT TIMESTAMP 렌더링

MySQL / MariaDB는 역사적으로 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입의 DDL을 “TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP” 구문으로 확장해 왔습니다. 여기에는 UPDATE가 발생할 때 열을 현재 타임스탬프로 자동으로 업데이트하는 비표준 SQL이 포함되어 있어, 서버 측 업데이트 변경을 원하는 경우 일반적으로 필요한 트리거를 사용할 필요가 없어집니다.

MySQL 5.6은 위 동작을 비활성화하는 새 플래그 [explicit_defaults_for_timestamp](https://dev.mysql.com/doc/refman/5.6/en/server-system-variables.html#sysvar_explicit_defaults_for_timestamp)를 도입했으며, MySQL 8에서 이 플래그의 기본값은 참입니다. 즉 이 플래그를 변경하지 않고 MySQL “on update timestamp”를 얻으려면 위 DDL을 명시적으로 렌더링해야 합니다. 또한 같은 DDL은 `DATETIME` 데이터 타입에 사용할 때도 유효합니다.

SQLAlchemy의 MySQL 방언에는 아직 MySQL의 “ON UPDATE CURRENT_TIMESTAMP” 절을 생성하는 옵션이 없습니다. 표준 SQL에는 그러한 구문이 없으므로 이는 범용 “ON UPDATE”가 아니라는 점에 유의하세요. SQLAlchemy의 [`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column") 매개변수는 현재 이 특수한 MySQL 동작과 관련이 없습니다.

이 DDL을 생성하려면 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수를 활용하고 ON UPDATE 절도 포함하는 텍스트 절을 전달하세요:

```python
from sqlalchemy import Table, MetaData, Column, Integer, String, TIMESTAMP
from sqlalchemy import text

metadata = MetaData()

mytable = Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", String(50)),
    Column(
        "last_updated",
        TIMESTAMP,
        server_default=text(
            "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
    ),
)
```

같은 지침이 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 및 [`DATETIME`](../core/type_basics.md#sqlalchemy.types.DATETIME "sqlalchemy.types.DATETIME") 데이터 타입의 사용에도 적용됩니다:

```python
from sqlalchemy import DateTime

mytable = Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", String(50)),
    Column(
        "last_updated",
        DateTime,
        server_default=text(
            "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
    ),
)
```

[`Column.server_onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column") 기능이 이 DDL을 생성하지는 않지만, 이 업데이트된 값을 가져와야 한다고 ORM에 알리는 것이 여전히 바람직할 수 있습니다. 이 구문은 다음과 같습니다:

```python
from sqlalchemy.schema import FetchedValue

class MyClass(Base):
    __tablename__ = "mytable"

    id = Column(Integer, primary_key=True)
    data = Column(String(50))
    last_updated = Column(
        TIMESTAMP,
        server_default=text(
            "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
        server_onupdate=FetchedValue(),
    )
```

### TIMESTAMP 열과 NULL

MySQL은 역사적으로 TIMESTAMP 데이터 타입을 지정하는 열에 명시되어 있지 않더라도 CURRENT_TIMESTAMP 기본값이 암묵적으로 포함되도록 강제하며, 추가로 다른 모든 데이터 타입의 동작과 반대로 열을 NOT NULL로 설정합니다.

```text
mysql> CREATE TABLE ts_test (
    -> a INTEGER,
    -> b INTEGER NOT NULL,
    -> c TIMESTAMP,
    -> d TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -> e TIMESTAMP NULL);
Query OK, 0 rows affected (0.03 sec)

mysql> SHOW CREATE TABLE ts_test;
+---------+-----------------------------------------------------
| Table   | Create Table
+---------+-----------------------------------------------------
| ts_test | CREATE TABLE `ts_test` (
  `a` int(11) DEFAULT NULL,
  `b` int(11) NOT NULL,
  `c` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `d` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `e` timestamp NULL DEFAULT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1
```

위에서 INTEGER 열은 NOT NULL로 지정되지 않는 한 기본적으로 NULL임을 알 수 있습니다. 그러나 열이 TIMESTAMP 타입이면 CURRENT_TIMESTAMP의 암묵적 기본값이 생성되며, 그렇게 지정하지 않았더라도 열이 NOT NULL로 강제 변환됩니다.

MySQL의 이 동작은 MySQL 5.6에 도입된 [explicit_defaults_for_timestamp](https://dev.mysql.com/doc/refman/5.6/en/server-system-variables.html#sysvar_explicit_defaults_for_timestamp) 구성 플래그를 사용하여 MySQL 측에서 변경할 수 있습니다. 이 서버 설정을 활성화하면 TIMESTAMP 열은 기본값과 널 허용 여부에 관해 MySQL 측에서 다른 모든 데이터 타입처럼 동작합니다.

그러나 이 새 플래그를 지정하지 않는 대다수의 MySQL 데이터베이스를 수용하기 위해, SQLAlchemy는 `nullable=False`를 지정하지 않는 모든 TIMESTAMP 열에 “NULL” 지정자를 명시적으로 내보냅니다. `explicit_defaults_for_timestamp`를 지정하는 최신 데이터베이스를 수용하기 위해, SQLAlchemy는 `nullable=False`를 지정하는 TIMESTAMP 열에 대해 NOT NULL도 내보냅니다. 다음 예제는 이를 보여 줍니다:

```python
from sqlalchemy import MetaData, Integer, Table, Column, text
from sqlalchemy.dialects.mysql import TIMESTAMP

m = MetaData()
t = Table(
    "ts_test",
    m,
    Column("a", Integer),
    Column("b", Integer, nullable=False),
    Column("c", TIMESTAMP),
    Column("d", TIMESTAMP, nullable=False),
)

from sqlalchemy import create_engine

e = create_engine("mysql+mysqldb://scott:tiger@localhost/test", echo=True)
m.create_all(e)
```

출력:

```sql
CREATE TABLE ts_test (
    a INTEGER,
    b INTEGER NOT NULL,
    c TIMESTAMP NULL,
    d TIMESTAMP NOT NULL
)
```

## MySQL SQL 구성 요소

| 객체 이름 | 설명 |
| --- | --- |
| [match](#sqlalchemy.dialects.mysql.match) | `MATCH (X, Y) AGAINST ('TEXT')` 절을 생성합니다. |

***class* sqlalchemy.dialects.mysql.match**
  *상속 원본*: `sqlalchemy.sql.expression.Generative`, [`sqlalchemy.sql.expression.BinaryExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")

  `MATCH (X, Y) AGAINST ('TEXT')` 절을 생성합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import desc
  from sqlalchemy.dialects.mysql import match

  match_expr = match(
      users_table.c.firstname,
      users_table.c.lastname,
      against="Firstname Lastname",
  )

  stmt = (
      select(users_table)
      .where(match_expr.in_boolean_mode())
      .order_by(desc(match_expr))
  )
  ```

  다음과 비슷한 SQL을 생성합니다.

  ```sql
  SELECT id, firstname, lastname
  FROM user
  WHERE MATCH(firstname, lastname) AGAINST (:param_1 IN BOOLEAN MODE)
  ORDER BY MATCH(firstname, lastname) AGAINST (:param_2) DESC
  ```

  [`match()`](#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") 함수는 [`ColumnElement.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.match "sqlalchemy.sql.expression.ColumnElement.match")가 사용될 때와 같이 모든 SQL 표현식에서 사용할 수 있는 [`ColumnElement.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.match "sqlalchemy.sql.expression.ColumnElement.match") 메서드의 독립 버전이지만, 여러 열을 전달할 수 있습니다

  **매개변수:**
    - **cols** – 일치 여부를 확인할 열 표현식
    - **against** – 비교 대상 표현식
    - **in_boolean_mode** – 불리언, “불리언 모드”를 참으로 설정합니다
    - **in_natural_language_mode** – 불리언, “자연어”를 참으로 설정합니다
    - **with_query_expansion** – 불리언, “쿼리 확장”을 참으로 설정합니다

  버전 1.4.19에 추가.

  더 보기

  [`ColumnElement.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.match "sqlalchemy.sql.expression.ColumnElement.match")

  | Member Name | 설명 |
  | --- | --- |
  | [in_boolean_mode](#sqlalchemy.dialects.mysql.match.in_boolean_mode)() | MATCH 표현식에 “IN BOOLEAN MODE” 수정자를 적용합니다. |
  | [in_natural_language_mode](#sqlalchemy.dialects.mysql.match.in_natural_language_mode)() | MATCH 표현식에 “IN NATURAL LANGUAGE MODE” 수정자를 적용합니다. |
  | [inherit_cache](#sqlalchemy.dialects.mysql.match.inherit_cache) | 이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [with_query_expansion](#sqlalchemy.dialects.mysql.match.with_query_expansion)() | MATCH 표현식에 “WITH QUERY EXPANSION” 수정자를 적용합니다. |

  ***method* [`sqlalchemy.dialects.mysql.match.`](#sqlalchemy.dialects.mysql.match)in_boolean_mode() → Self**
    MATCH 표현식에 “IN BOOLEAN MODE” 수정자를 적용합니다.

    **반환:**
      수정이 적용된 새 [`match`](#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") 인스턴스입니다.

  ***method* [`sqlalchemy.dialects.mysql.match.`](#sqlalchemy.dialects.mysql.match)in_natural_language_mode() → Self**
    MATCH 표현식에 “IN NATURAL LANGUAGE MODE” 수정자를 적용합니다.

    **반환:**
      수정이 적용된 새 [`match`](#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") 인스턴스입니다.

  ***attribute* [`sqlalchemy.dialects.mysql.match.`](#sqlalchemy.dialects.mysql.match)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](../core/compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.dialects.mysql.match.`](#sqlalchemy.dialects.mysql.match)with_query_expansion() → Self**
    MATCH 표현식에 “WITH QUERY EXPANSION” 수정자를 적용합니다.

    **반환:**
      수정이 적용된 새 [`match`](#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") 인스턴스입니다.

## MySQL 데이터 타입

모든 SQLAlchemy 방언과 마찬가지로, MySQL에서 유효한 것으로 알려진 모든 대문자 타입은 최상위 방언에서 임포트할 수 있습니다:

```python
from sqlalchemy.dialects.mysql import (
    BIGINT,
    BINARY,
    BIT,
    BLOB,
    BOOLEAN,
    CHAR,
    DATE,
    DATETIME,
    DECIMAL,
    DECIMAL,
    DOUBLE,
    ENUM,
    FLOAT,
    INTEGER,
    LONGBLOB,
    LONGTEXT,
    MEDIUMBLOB,
    MEDIUMINT,
    MEDIUMTEXT,
    NCHAR,
    NUMERIC,
    NVARCHAR,
    REAL,
    SET,
    SMALLINT,
    TEXT,
    TIME,
    TIMESTAMP,
    TINYBLOB,
    TINYINT,
    TINYTEXT,
    VARBINARY,
    VARCHAR,
    YEAR,
)
```

위 타입 외에도 MariaDB는 다음을 지원합니다:

```python
from sqlalchemy.dialects.mysql import (
    INET4,
    INET6,
)
```

MySQL 또는 MariaDB에 특정하거나 특정 생성 인수가 있는 타입은 다음과 같습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [BIGINT](#sqlalchemy.dialects.mysql.BIGINT) | MySQL BIGINTEGER 타입입니다. |
| [BIT](#sqlalchemy.dialects.mysql.BIT) | MySQL BIT 타입입니다. |
| [CHAR](#sqlalchemy.dialects.mysql.CHAR) | 고정 길이 문자 데이터를 위한 MySQL CHAR 타입입니다. |
| [DATETIME](#sqlalchemy.dialects.mysql.DATETIME) | MySQL DATETIME 타입입니다. |
| [DECIMAL](#sqlalchemy.dialects.mysql.DECIMAL) | MySQL DECIMAL 타입입니다. |
| [ENUM](#sqlalchemy.dialects.mysql.ENUM) | MySQL ENUM 타입입니다. |
| [FLOAT](#sqlalchemy.dialects.mysql.FLOAT) | MySQL FLOAT 타입입니다. |
| [INET4](#sqlalchemy.dialects.mysql.INET4) | MariaDB용 INET4 열 타입 |
| [INET6](#sqlalchemy.dialects.mysql.INET6) | MariaDB용 INET6 열 타입 |
| [INTEGER](#sqlalchemy.dialects.mysql.INTEGER) | MySQL INTEGER 타입입니다. |
| [JSON](#sqlalchemy.dialects.mysql.JSON) | MySQL JSON 타입입니다. |
| [LONGBLOB](#sqlalchemy.dialects.mysql.LONGBLOB) | 최대 2^32바이트의 바이너리 데이터를 위한 MySQL LONGBLOB 타입입니다. |
| [LONGTEXT](#sqlalchemy.dialects.mysql.LONGTEXT) | 최대 2^32바이트로 인코딩된 문자 저장을 위한 MySQL LONGTEXT 타입입니다. |
| [MEDIUMBLOB](#sqlalchemy.dialects.mysql.MEDIUMBLOB) | 최대 2^24바이트의 바이너리 데이터를 위한 MySQL MEDIUMBLOB 타입입니다. |
| [MEDIUMINT](#sqlalchemy.dialects.mysql.MEDIUMINT) | MySQL MEDIUMINTEGER 타입입니다. |
| [MEDIUMTEXT](#sqlalchemy.dialects.mysql.MEDIUMTEXT) | 최대 2^24바이트로 인코딩된 문자 저장을 위한 MySQL MEDIUMTEXT 타입입니다. |
| [NCHAR](#sqlalchemy.dialects.mysql.NCHAR) | MySQL NCHAR 타입입니다. |
| [NUMERIC](#sqlalchemy.dialects.mysql.NUMERIC) | MySQL NUMERIC 타입입니다. |
| [NVARCHAR](#sqlalchemy.dialects.mysql.NVARCHAR) | MySQL NVARCHAR 타입입니다. |
| [REAL](#sqlalchemy.dialects.mysql.REAL) | MySQL REAL 타입입니다. |
| [SET](#sqlalchemy.dialects.mysql.SET) | MySQL SET 타입입니다. |
| [SMALLINT](#sqlalchemy.dialects.mysql.SMALLINT) | MySQL SMALLINTEGER 타입입니다. |
| [TIME](#sqlalchemy.dialects.mysql.TIME) | MySQL TIME 타입입니다. |
| [TIMESTAMP](#sqlalchemy.dialects.mysql.TIMESTAMP) | MySQL TIMESTAMP 타입입니다. |
| [TINYBLOB](#sqlalchemy.dialects.mysql.TINYBLOB) | 최대 2^8바이트의 바이너리 데이터를 위한 MySQL TINYBLOB 타입입니다. |
| [TINYINT](#sqlalchemy.dialects.mysql.TINYINT) | MySQL TINYINT 타입입니다. |
| [TINYTEXT](#sqlalchemy.dialects.mysql.TINYTEXT) | 최대 2^8바이트로 인코딩된 문자 저장을 위한 MySQL TINYTEXT 타입입니다. |
| [VARCHAR](#sqlalchemy.dialects.mysql.VARCHAR) | 가변 길이 문자 데이터를 위한 MySQL VARCHAR 타입입니다. |
| [YEAR](#sqlalchemy.dialects.mysql.YEAR) | 1901-2155년을 1바이트로 저장하기 위한 MySQL YEAR 타입입니다. |

***class* sqlalchemy.dialects.mysql.BIGINT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._IntegerType`, [`sqlalchemy.types.BIGINT`](../core/type_basics.md#sqlalchemy.types.BIGINT "sqlalchemy.types.BIGINT")

  MySQL BIGINTEGER 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.BIGINT.__init__)() | BIGINTEGER를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.BIGINT.`](#sqlalchemy.dialects.mysql.BIGINT)__init__(*display_width: int | None = None*, *kw: Any*)**
    BIGINTEGER를 생성합니다.

    **매개변수:**
      - **display_width** – 선택 사항이며, 이 숫자의 최대 표시 너비입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.BINARY**
  *상속 원본*: `sqlalchemy.types._Binary`

  SQL BINARY 타입입니다.

***class* sqlalchemy.dialects.mysql.BIT**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  MySQL BIT 타입입니다.

  이 타입은 MyISAM의 경우 MySQL 5.0.3 이상, MyISAM, MEMORY, InnoDB, BDB의 경우 5.0.5 이상을 위한 것입니다. 이전 버전에는 MSTinyInteger() 타입을 사용하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.BIT.__init__)() | BIT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.BIT.`](#sqlalchemy.dialects.mysql.BIT)__init__(*length: int | None = None*)**
    BIT를 생성합니다.

    **매개변수:**
      **length** – 선택 사항이며, 비트 수입니다.

***class* sqlalchemy.dialects.mysql.BLOB**
  *상속 원본*: [`sqlalchemy.types.LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")

  SQL BLOB 타입입니다.

  ***method* [`sqlalchemy.dialects.mysql.BLOB.`](#sqlalchemy.dialects.mysql.BLOB)__init__(*length: int | None = None*)**
    *상속 원본*: [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")의 `sqlalchemy.types.LargeBinary.__init__` 메서드

    LargeBinary 타입을 생성합니다.

    **매개변수:**
      **length** – 선택 사항이며, MySQL BLOB 타입처럼 길이를 받는 바이너리 타입의 DDL 문에서 사용할 열의 길이입니다.

***class* sqlalchemy.dialects.mysql.BOOLEAN**
  *상속 원본*: [`sqlalchemy.types.Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")

  SQL BOOLEAN 타입입니다.

  ***method* [`sqlalchemy.dialects.mysql.BOOLEAN.`](#sqlalchemy.dialects.mysql.BOOLEAN)__init__(*create_constraint: bool = False*, *name: str | None = None*, *_create_events: bool = True*, *_adapted_from: [SchemaType](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.sql.sqltypes.SchemaType") | None = None*)**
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

***class* sqlalchemy.dialects.mysql.CHAR**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`, [`sqlalchemy.types.CHAR`](../core/type_basics.md#sqlalchemy.types.CHAR "sqlalchemy.types.CHAR")

  고정 길이 문자 데이터를 위한 MySQL CHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.CHAR.__init__)() | CHAR를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.CHAR.`](#sqlalchemy.dialects.mysql.CHAR)__init__(*length: int | None = None*, *kwargs: Any*)**
    CHAR를 생성합니다.

    **매개변수:**
      - **length** – 문자 단위의 최대 데이터 길이입니다.
      - **binary** – 선택 사항이며, 국가 문자 집합의 기본 바이너리 콜레이션을 사용합니다. 이는 저장되는 데이터의 타입에 영향을 주지 않습니다. 바이너리 데이터에는 BINARY 타입을 사용하세요.
      - **collation** – 선택 사항이며, 특정 콜레이션을 요청합니다. 국가 문자 집합과 호환되어야 합니다.

***class* sqlalchemy.dialects.mysql.DATE**
  *상속 원본*: [`sqlalchemy.types.Date`](../core/type_basics.md#sqlalchemy.types.Date "sqlalchemy.types.Date")

  SQL DATE 타입입니다.

***class* sqlalchemy.dialects.mysql.DATETIME**
  *상속 원본*: [`sqlalchemy.types.DATETIME`](../core/type_basics.md#sqlalchemy.types.DATETIME "sqlalchemy.types.DATETIME")

  MySQL DATETIME 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.DATETIME.__init__)() | MySQL DATETIME 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.DATETIME.`](#sqlalchemy.dialects.mysql.DATETIME)__init__(*timezone: bool = False*, *fsp: int | None = None*)**
    MySQL DATETIME 타입을 생성합니다.

    **매개변수:**
      - **timezone** – MySQL 방언에서는 사용되지 않습니다.
      - **fsp** –

        소수 초 정밀도 값입니다. MySQL 5.6.4는 소수 초의 저장을 지원합니다. 이 매개변수는 DATETIME 타입의 DDL을 내보낼 때 사용됩니다.

        참고

        소수 초에 대한 DBAPI 드라이버 지원은 제한적일 수 있습니다. 현재 지원에는 MySQL Connector/Python이 포함됩니다.

***class* sqlalchemy.dialects.mysql.DECIMAL**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._NumericType`, [`sqlalchemy.types.DECIMAL`](../core/type_basics.md#sqlalchemy.types.DECIMAL "sqlalchemy.types.DECIMAL")

  MySQL DECIMAL 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.DECIMAL.__init__)() | DECIMAL을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.DECIMAL.`](#sqlalchemy.dialects.mysql.DECIMAL)__init__(*precision: int | None = None*, *scale: int | None = None*, *asdecimal: bool = True*, *kw: Any*)**
    DECIMAL을 생성합니다.

    **매개변수:**
      - **precision** – 이 숫자의 총 자릿수입니다. scale과 precision이 모두 None이면 값은 서버가 허용하는 한도까지 저장됩니다.
      - **scale** – 소수점 이하 자릿수입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.DOUBLE**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._FloatType`, [`sqlalchemy.types.DOUBLE`](../core/type_basics.md#sqlalchemy.types.DOUBLE "sqlalchemy.types.DOUBLE")

  MySQL DOUBLE 타입입니다.

  ***method* [`sqlalchemy.dialects.mysql.DOUBLE.`](#sqlalchemy.dialects.mysql.DOUBLE)__init__(*precision: int | None = None*, *scale: int | None = None*, *asdecimal: bool = True*, *kw: Any*)**
    DOUBLE을 생성합니다.

    참고

    [`DOUBLE`](../core/type_basics.md#sqlalchemy.types.DOUBLE "sqlalchemy.types.DOUBLE") 타입은 기본적으로 10자리를 기본값으로 하는 절삭을 사용하여 float에서 Decimal로 변환합니다. 이 스케일을 변경하려면 `scale=n` 또는 `decimal_return_scale=n`을 지정하고, 값을 Python 부동 소수점으로 직접 반환하려면 `asdecimal=False`를 지정하세요.

    **매개변수:**
      - **precision** – 이 숫자의 총 자릿수입니다. scale과 precision이 모두 None이면 값은 서버가 허용하는 한도까지 저장됩니다.
      - **scale** – 소수점 이하 자릿수입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.ENUM**
  *상속 원본*: `sqlalchemy.types.NativeForEmulated`, [`sqlalchemy.types.Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), `sqlalchemy.dialects.mysql.types._StringType`

  MySQL ENUM 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.ENUM.__init__)() | ENUM을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.ENUM.`](#sqlalchemy.dialects.mysql.ENUM)__init__(enums: str | Type[Enum]*, *kw: Any*) → None**
    ENUM을 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    Column("myenum", ENUM("foo", "bar", "baz"))
    ```

    **매개변수:**
      - **enums** – 이 ENUM에 유효한 값의 범위입니다. enum의 값에는 따옴표가 붙어 있지 않으며, 스키마를 생성할 때 이스케이프되고 작은따옴표로 둘러싸입니다. 이 객체는 PEP-435를 준수하는 열거형 타입일 수도 있습니다.
      - **strict** –

        이 플래그는 효과가 없습니다.

        버전 The에서 변경: 이제 MySQL ENUM 타입과 기본 Enum 타입은 모든 Python 데이터 값의 유효성을 검사합니다.
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.FLOAT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._FloatType`, [`sqlalchemy.types.FLOAT`](../core/type_basics.md#sqlalchemy.types.FLOAT "sqlalchemy.types.FLOAT")

  MySQL FLOAT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.FLOAT.__init__)() | FLOAT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.FLOAT.`](#sqlalchemy.dialects.mysql.FLOAT)__init__(*precision: int | None = None*, *scale: int | None = None*, *asdecimal: bool = False*, *kw: Any*)**
    FLOAT를 생성합니다.

    **매개변수:**
      - **precision** – 이 숫자의 총 자릿수입니다. scale과 precision이 모두 None이면 값은 서버가 허용하는 한도까지 저장됩니다.
      - **scale** – 소수점 이하 자릿수입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.INET4**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  MariaDB용 INET4 열 타입

  버전 2.0.37에 추가.

***class* sqlalchemy.dialects.mysql.INET6**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  MariaDB용 INET6 열 타입

  버전 2.0.37에 추가.

***class* sqlalchemy.dialects.mysql.INTEGER**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._IntegerType`, [`sqlalchemy.types.INTEGER`](../core/type_basics.md#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER")

  MySQL INTEGER 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.INTEGER.__init__)() | INTEGER를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.INTEGER.`](#sqlalchemy.dialects.mysql.INTEGER)__init__(*display_width: int | None = None*, *kw: Any*)**
    INTEGER를 생성합니다.

    **매개변수:**
      - **display_width** – 선택 사항이며, 이 숫자의 최대 표시 너비입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.JSON**
  *상속 원본*: [`sqlalchemy.types.JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")

  MySQL JSON 타입입니다.

  MySQL은 버전 5.7부터 JSON을 지원합니다. MariaDB는 버전 10.2부터 JSON을 (LONGTEXT의 별칭으로) 지원합니다.

  [`JSON`](#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")은 MySQL 또는 MariaDB 백엔드에 대해 기본 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 사용될 때마다 자동으로 사용됩니다.

  더 보기

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") - 범용 크로스 플랫폼 JSON 데이터 타입의 주 문서.

  [`JSON`](#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON") 타입은 JSON 값의 영속성을 지원하며, 데이터베이스 수준에서 `JSON_EXTRACT` 함수를 렌더링하도록 연산을 조정하여 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입이 제공하는 핵심 인덱스 연산도 지원합니다.

***class* sqlalchemy.dialects.mysql.LONGBLOB**
  *상속 원본*: `sqlalchemy.types._Binary`

  최대 2^32바이트의 바이너리 데이터를 위한 MySQL LONGBLOB 타입입니다.

***class* sqlalchemy.dialects.mysql.LONGTEXT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`

  최대 2^32바이트로 인코딩된 문자 저장을 위한 MySQL LONGTEXT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.LONGTEXT.__init__)() | LONGTEXT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.LONGTEXT.`](#sqlalchemy.dialects.mysql.LONGTEXT)__init__(*kwargs: Any*)**
    LONGTEXT를 생성합니다.

    **매개변수:**
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **national** – 선택 사항입니다. 참이면 서버에 구성된 국가 문자 집합을 사용합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.MEDIUMBLOB**
  *상속 원본*: `sqlalchemy.types._Binary`

  최대 2^24바이트의 바이너리 데이터를 위한 MySQL MEDIUMBLOB 타입입니다.

***class* sqlalchemy.dialects.mysql.MEDIUMINT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._IntegerType`

  MySQL MEDIUMINTEGER 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.MEDIUMINT.__init__)() | MEDIUMINTEGER를 생성합니다 |

  ***method* [`sqlalchemy.dialects.mysql.MEDIUMINT.`](#sqlalchemy.dialects.mysql.MEDIUMINT)__init__(*display_width: int | None = None*, *kw: Any*)**
    MEDIUMINTEGER를 생성합니다

    **매개변수:**
      - **display_width** – 선택 사항이며, 이 숫자의 최대 표시 너비입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.MEDIUMTEXT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`

  최대 2^24바이트로 인코딩된 문자 저장을 위한 MySQL MEDIUMTEXT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.MEDIUMTEXT.__init__)() | MEDIUMTEXT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.MEDIUMTEXT.`](#sqlalchemy.dialects.mysql.MEDIUMTEXT)__init__(*kwargs: Any*)**
    MEDIUMTEXT를 생성합니다.

    **매개변수:**
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **national** – 선택 사항입니다. 참이면 서버에 구성된 국가 문자 집합을 사용합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.NCHAR**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`, [`sqlalchemy.types.NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR")

  MySQL NCHAR 타입입니다.

  서버에 구성된 국가 문자 집합의 고정 길이 문자 데이터를 위한 것입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.NCHAR.__init__)() | NCHAR를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.NCHAR.`](#sqlalchemy.dialects.mysql.NCHAR)__init__(*length: int | None = None*, *kwargs: Any*)**
    NCHAR를 생성합니다.

    **매개변수:**
      - **length** – 문자 단위의 최대 데이터 길이입니다.
      - **binary** – 선택 사항이며, 국가 문자 집합의 기본 바이너리 콜레이션을 사용합니다. 이는 저장되는 데이터의 타입에 영향을 주지 않습니다. 바이너리 데이터에는 BINARY 타입을 사용하세요.
      - **collation** – 선택 사항이며, 특정 콜레이션을 요청합니다. 국가 문자 집합과 호환되어야 합니다.

***class* sqlalchemy.dialects.mysql.NUMERIC**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._NumericType`, [`sqlalchemy.types.NUMERIC`](../core/type_basics.md#sqlalchemy.types.NUMERIC "sqlalchemy.types.NUMERIC")

  MySQL NUMERIC 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.NUMERIC.__init__)() | NUMERIC을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.NUMERIC.`](#sqlalchemy.dialects.mysql.NUMERIC)__init__(*precision: int | None = None*, *scale: int | None = None*, *asdecimal: bool = True*, *kw: Any*)**
    NUMERIC을 생성합니다.

    **매개변수:**
      - **precision** – 이 숫자의 총 자릿수입니다. scale과 precision이 모두 None이면 값은 서버가 허용하는 한도까지 저장됩니다.
      - **scale** – 소수점 이하 자릿수입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.NVARCHAR**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`, [`sqlalchemy.types.NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR")

  MySQL NVARCHAR 타입입니다.

  서버에 구성된 국가 문자 집합의 가변 길이 문자 데이터를 위한 것입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.NVARCHAR.__init__)() | NVARCHAR를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.NVARCHAR.`](#sqlalchemy.dialects.mysql.NVARCHAR)__init__(*length: int | None = None*, *kwargs: Any*)**
    NVARCHAR를 생성합니다.

    **매개변수:**
      - **length** – 문자 단위의 최대 데이터 길이입니다.
      - **binary** – 선택 사항이며, 국가 문자 집합의 기본 바이너리 콜레이션을 사용합니다. 이는 저장되는 데이터의 타입에 영향을 주지 않습니다. 바이너리 데이터에는 BINARY 타입을 사용하세요.
      - **collation** – 선택 사항이며, 특정 콜레이션을 요청합니다. 국가 문자 집합과 호환되어야 합니다.

***class* sqlalchemy.dialects.mysql.REAL**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._FloatType`, [`sqlalchemy.types.REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL")

  MySQL REAL 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.REAL.__init__)() | REAL을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.REAL.`](#sqlalchemy.dialects.mysql.REAL)__init__(*precision: int | None = None*, *scale: int | None = None*, *asdecimal: bool = True*, *kw: Any*)**
    REAL을 생성합니다.

    참고

    [`REAL`](#sqlalchemy.dialects.mysql.REAL "sqlalchemy.dialects.mysql.REAL") 타입은 기본적으로 10자리를 기본값으로 하는 절삭을 사용하여 float에서 Decimal로 변환합니다. 이 스케일을 변경하려면 `scale=n` 또는 `decimal_return_scale=n`을 지정하고, 값을 Python 부동 소수점으로 직접 반환하려면 `asdecimal=False`를 지정하세요.

    **매개변수:**
      - **precision** – 이 숫자의 총 자릿수입니다. scale과 precision이 모두 None이면 값은 서버가 허용하는 한도까지 저장됩니다.
      - **scale** – 소수점 이하 자릿수입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.SET**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`

  MySQL SET 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.SET.__init__)() | SET을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.SET.`](#sqlalchemy.dialects.mysql.SET)__init__(values: str*, *kw: Any*)**
    SET을 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    Column("myset", SET("foo", "bar", "baz"))
    ```

    이 집합이 테이블의 DDL을 생성하는 데 사용되거나 [`SET.retrieve_as_bitwise`](#sqlalchemy.dialects.mysql.SET.params.retrieve_as_bitwise "sqlalchemy.dialects.mysql.SET") 플래그가 True로 설정된 경우 가능한 값의 리스트가 필요합니다.

    **매개변수:**
      - **values** – 이 SET에 유효한 값의 범위입니다. 값에는 따옴표가 붙어 있지 않으며, 스키마를 생성할 때 이스케이프되고 작은따옴표로 둘러싸입니다.
      - **convert_unicode** – [`String.convert_unicode`](../core/type_basics.md#sqlalchemy.types.String.params.convert_unicode "sqlalchemy.types.String")의 플래그와 같습니다.
      - **collation** – [`String.collation`](../core/type_basics.md#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")과 같습니다
      - **charset** – [`VARCHAR.charset`](#sqlalchemy.dialects.mysql.VARCHAR.params.charset "sqlalchemy.dialects.mysql.VARCHAR")과 같습니다.
      - **ascii** – [`VARCHAR.ascii`](#sqlalchemy.dialects.mysql.VARCHAR.params.ascii "sqlalchemy.dialects.mysql.VARCHAR")와 같습니다.
      - **unicode** – [`VARCHAR.unicode`](#sqlalchemy.dialects.mysql.VARCHAR.params.unicode "sqlalchemy.dialects.mysql.VARCHAR")와 같습니다.
      - **binary** – [`VARCHAR.binary`](#sqlalchemy.dialects.mysql.VARCHAR.params.binary "sqlalchemy.dialects.mysql.VARCHAR")와 같습니다.
      - **retrieve_as_bitwise** –

        True이면 set 타입의 데이터는 정수 값을 사용하여 영속화되고 선택되며, 영속화를 위해 집합이 비트 마스크로 강제 변환됩니다. MySQL은 이 모드를 허용하며, 이 모드에는 빈 문자열 `''`과 같은 값을 모호하지 않게 저장할 수 있다는 장점이 있습니다. 데이터 타입은 SELECT 문에서 `col + 0` 표현식으로 나타나므로 값은 결과 집합에서 정수 값으로 강제 변환됩니다. 빈 문자열 `''`을 값으로 저장할 수 있는 집합을 영속화하려면 이 플래그가 필요합니다.

        경고

        [`SET.retrieve_as_bitwise`](#sqlalchemy.dialects.mysql.SET.params.retrieve_as_bitwise "sqlalchemy.dialects.mysql.SET")를 사용할 때는 set 값의 리스트를 MySQL 데이터베이스에 존재하는 것과 **정확히 같은 순서**로 표현하는 것이 필수적입니다.

***class* sqlalchemy.dialects.mysql.SMALLINT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._IntegerType`, [`sqlalchemy.types.SMALLINT`](../core/type_basics.md#sqlalchemy.types.SMALLINT "sqlalchemy.types.SMALLINT")

  MySQL SMALLINTEGER 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.SMALLINT.__init__)() | SMALLINTEGER를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.SMALLINT.`](#sqlalchemy.dialects.mysql.SMALLINT)__init__(*display_width: int | None = None*, *kw: Any*)**
    SMALLINTEGER를 생성합니다.

    **매개변수:**
      - **display_width** – 선택 사항이며, 이 숫자의 최대 표시 너비입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.TEXT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`, [`sqlalchemy.types.TEXT`](../core/type_basics.md#sqlalchemy.types.TEXT "sqlalchemy.types.TEXT")

  최대 2^16바이트로 인코딩된 문자 저장을 위한 MySQL TEXT 타입입니다.

  ***method* [`sqlalchemy.dialects.mysql.TEXT.`](#sqlalchemy.dialects.mysql.TEXT)__init__(*length: int | None = None*, *kw: Any*)**
    TEXT를 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, 제공되면 서버는 `length`바이트의 문자를 저장하기에 충분한 가장 작은 TEXT 타입으로 대체하여 저장을 최적화할 수 있습니다.
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **national** – 선택 사항입니다. 참이면 서버에 구성된 국가 문자 집합을 사용합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.TIME**
  *상속 원본*: [`sqlalchemy.types.TIME`](../core/type_basics.md#sqlalchemy.types.TIME "sqlalchemy.types.TIME")

  MySQL TIME 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.TIME.__init__)() | MySQL TIME 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.TIME.`](#sqlalchemy.dialects.mysql.TIME)__init__(*timezone: bool = False*, *fsp: int | None = None*)**
    MySQL TIME 타입을 생성합니다.

    **매개변수:**
      - **timezone** – MySQL 방언에서는 사용되지 않습니다.
      - **fsp** –

        소수 초 정밀도 값입니다. MySQL 5.6은 소수 초의 저장을 지원합니다. 이 매개변수는 TIME 타입의 DDL을 내보낼 때 사용됩니다.

        참고

        소수 초에 대한 DBAPI 드라이버 지원은 제한적일 수 있습니다. 현재 지원에는 MySQL Connector/Python이 포함됩니다.

***class* sqlalchemy.dialects.mysql.TIMESTAMP**
  *상속 원본*: [`sqlalchemy.types.TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")

  MySQL TIMESTAMP 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.TIMESTAMP.__init__)() | MySQL TIMESTAMP 타입을 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.TIMESTAMP.`](#sqlalchemy.dialects.mysql.TIMESTAMP)__init__(*timezone: bool = False*, *fsp: int | None = None*)**
    MySQL TIMESTAMP 타입을 생성합니다.

    **매개변수:**
      - **timezone** – MySQL 방언에서는 사용되지 않습니다.
      - **fsp** –

        소수 초 정밀도 값입니다. MySQL 5.6.4는 소수 초의 저장을 지원합니다. 이 매개변수는 TIMESTAMP 타입의 DDL을 내보낼 때 사용됩니다.

        참고

        소수 초에 대한 DBAPI 드라이버 지원은 제한적일 수 있습니다. 현재 지원에는 MySQL Connector/Python이 포함됩니다.

***class* sqlalchemy.dialects.mysql.TINYBLOB**
  *상속 원본*: `sqlalchemy.types._Binary`

  최대 2^8바이트의 바이너리 데이터를 위한 MySQL TINYBLOB 타입입니다.

***class* sqlalchemy.dialects.mysql.TINYINT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._IntegerType`

  MySQL TINYINT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.TINYINT.__init__)() | TINYINT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.TINYINT.`](#sqlalchemy.dialects.mysql.TINYINT)__init__(*display_width: int | None = None*, *kw: Any*)**
    TINYINT를 생성합니다.

    **매개변수:**
      - **display_width** – 선택 사항이며, 이 숫자의 최대 표시 너비입니다.
      - **unsigned** – 불리언, 선택 사항입니다.
      - **zerofill** – 선택 사항입니다. 참이면 값은 왼쪽이 0으로 채워진 문자열로 저장됩니다. 이는 기반 데이터베이스 API가 반환하는 값에는 영향을 주지 않으며, 그 값은 계속 숫자라는 점에 유의하세요.

***class* sqlalchemy.dialects.mysql.TINYTEXT**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`

  최대 2^8바이트로 인코딩된 문자 저장을 위한 MySQL TINYTEXT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.TINYTEXT.__init__)() | TINYTEXT를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.TINYTEXT.`](#sqlalchemy.dialects.mysql.TINYTEXT)__init__(*kwargs: Any*)**
    TINYTEXT를 생성합니다.

    **매개변수:**
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **national** – 선택 사항입니다. 참이면 서버에 구성된 국가 문자 집합을 사용합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.VARBINARY**
  *상속 원본*: `sqlalchemy.types._Binary`

  SQL VARBINARY 타입입니다.

***class* sqlalchemy.dialects.mysql.VARCHAR**
  *상속 원본*: `sqlalchemy.dialects.mysql.types._StringType`, [`sqlalchemy.types.VARCHAR`](../core/type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR")

  가변 길이 문자 데이터를 위한 MySQL VARCHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.dialects.mysql.VARCHAR.__init__)() | VARCHAR를 생성합니다. |

  ***method* [`sqlalchemy.dialects.mysql.VARCHAR.`](#sqlalchemy.dialects.mysql.VARCHAR)__init__(*length: int | None = None*, *kwargs: Any*) → None**
    VARCHAR를 생성합니다.

    **매개변수:**
      - **charset** – 선택 사항이며, 이 문자열 값의 열 수준 문자 집합입니다. ‘ascii’ 또는 ‘unicode’ 축약형보다 우선합니다.
      - **collation** – 선택 사항이며, 이 문자열 값의 열 수준 콜레이션입니다. ‘binary’ 축약형보다 우선합니다.
      - **ascii** – 기본값은 False입니다. `latin1` 문자 집합의 축약형이며 스키마에 ASCII를 생성합니다.
      - **unicode** – 기본값은 False입니다. `ucs2` 문자 집합의 축약형이며 스키마에 UNICODE를 생성합니다.
      - **national** – 선택 사항입니다. 참이면 서버에 구성된 국가 문자 집합을 사용합니다.
      - **binary** – 기본값은 False입니다. 열의 문자 집합과 일치하는 바이너리 콜레이션 타입을 선택하는 축약형입니다. 스키마에 BINARY를 생성합니다. 이는 저장되는 데이터의 타입에는 영향을 주지 않으며 문자 데이터의 콜레이션에만 영향을 줍니다.

***class* sqlalchemy.dialects.mysql.YEAR**
  *상속 원본*: [`sqlalchemy.types.TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  1901-2155년을 1바이트로 저장하기 위한 MySQL YEAR 타입입니다.

## MySQL DML 구성 요소

| 객체 이름 | 설명 |
| --- | --- |
| [insert](#sqlalchemy.dialects.mysql.insert)(table) | MySQL/MariaDB별 변형 [`Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 구성 요소를 생성합니다. |
| [Insert](#sqlalchemy.dialects.mysql.Insert) | INSERT의 MySQL별 구현입니다. |
| [limit](#sqlalchemy.dialects.mysql.limit)(limit) | UPDATE 또는 DELETE 문에 LIMIT을 적용합니다 |

***function* sqlalchemy.dialects.mysql.insert(*table: _DMLTableArgument*) → [Insert](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")**
  MySQL/MariaDB별 변형 [`Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 구성 요소를 생성합니다.

  [`sqlalchemy.dialects.mysql.insert()`](#sqlalchemy.dialects.mysql.insert "sqlalchemy.dialects.mysql.insert") 함수는 [`sqlalchemy.dialects.mysql.Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert")를 생성합니다. 이 클래스는 SQLAlchemy Core의 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 함수를 사용하여 생성할 수 있는, 방언에 구애받지 않는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 기반으로 합니다.

  [`Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 구성 요소에는 추가 메서드 [`Insert.on_duplicate_key_update()`](#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")가 포함되어 있습니다.

***class* sqlalchemy.dialects.mysql.Insert**
  *상속 원본*: [`sqlalchemy.sql.expression.Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")

  INSERT의 MySQL별 구현입니다.

  ON DUPLICATE KEY UPDATE와 같은 MySQL별 구문을 위한 메서드를 추가합니다.

  [`Insert`](#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.Insert") 객체는 [`sqlalchemy.dialects.mysql.insert()`](#sqlalchemy.dialects.mysql.insert "sqlalchemy.dialects.mysql.insert") 함수를 사용하여 생성합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.dialects.mysql.Insert.inherit_cache) | 이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [inserted](#sqlalchemy.dialects.mysql.Insert.inserted) | ON DUPLICATE KEY UPDATE 문을 위한 “inserted” 네임스페이스를 제공합니다 |
  | [on_duplicate_key_update](#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update)() | ON DUPLICATE KEY UPDATE 절을 지정합니다. |

  ***attribute* [`sqlalchemy.dialects.mysql.Insert.`](#sqlalchemy.dialects.mysql.Insert)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](../core/compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***attribute* [`sqlalchemy.dialects.mysql.Insert.`](#sqlalchemy.dialects.mysql.Insert)inserted**
    ON DUPLICATE KEY UPDATE 문을 위한 “inserted” 네임스페이스를 제공합니다

    MySQL의 ON DUPLICATE KEY UPDATE 절은 `VALUES()`라는 특수 함수를 통해 삽입될 행을 참조할 수 있게 합니다. 이 어트리뷰트는 이 행의 모든 열을 참조할 수 있게 제공하며, 열은 ON DUPLICATE KEY UPDATE 절 안에서 `VALUES()` 함수 안에 렌더링됩니다. 어트리뷰트의 이름은 기존 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드와 충돌하지 않도록 `.inserted`로 지정되었습니다.

    팁

    [`Insert.inserted`](#sqlalchemy.dialects.mysql.Insert.inserted "sqlalchemy.dialects.mysql.Insert.inserted") 어트리뷰트는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")의 인스턴스이며, [테이블과 열에 접근하기](../core/metadata.md#metadata-tables-and-columns)에서 설명하는 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션과 같은 인터페이스를 제공합니다. 이 컬렉션에서 일반 이름은 어트리뷰트처럼 접근할 수 있지만(예: `stmt.inserted.some_column`), 특수한 이름과 딕셔너리 메서드 이름은 `stmt.inserted["column name"]` 또는 `stmt.inserted["values"]`와 같이 인덱스 접근을 사용하여 접근해야 합니다. 추가 예제는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")의 docstring을 참고하세요.

    더 보기

    [INSERT…ON DUPLICATE KEY UPDATE(업서트)](#mysql-insert-on-duplicate-key-update) - `Insert.inserted`를 사용하는 방법의 예제

  ***method* [`sqlalchemy.dialects.mysql.Insert.`](#sqlalchemy.dialects.mysql.Insert)on_duplicate_key_update(args: Mapping[Any, Any] | List[Tuple[str, Any]] | [ColumnCollection](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.base.ColumnCollection")[Any, Any]*, *kw: Any*) → Self**
    ON DUPLICATE KEY UPDATE 절을 지정합니다.

    **매개변수:**
      ****kw** – UPDATE 값에 연결된 열 키입니다. 값은 모든 SQL 표현식 또는 지원되는 리터럴 Python 값일 수 있습니다.

    경고

    이 딕셔너리는 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")를 사용하여 지정된 것과 같은 Python에서 지정한 기본 UPDATE 값 또는 생성 함수를 고려하지 **않습니다**. 이러한 값은 여기에 수동으로 지정하지 않는 한 ON DUPLICATE KEY UPDATE 스타일의 UPDATE에 실행되지 않습니다.

    **매개변수:**
      ***args** –

      키/값 매개변수를 전달하는 대신 딕셔너리 또는 2-튜플의 리스트를 단일 위치 인수로 전달할 수 있습니다.

      단일 딕셔너리를 전달하는 것은 키워드 인수 형식과 동등합니다:

      ```python
      insert().on_duplicate_key_update({"name": "some name"})
      ```

      2-튜플의 리스트를 전달하면, [매개변수 순서를 지정하는 업데이트](../tutorial/data_update.md#tutorial-parameter-ordered-updates)에서 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소 전반에 대해 설명하는 것과 비슷한 방식으로 UPDATE 절의 매개변수 할당을 보낸 순서대로 정렬해야 함을 나타냅니다:

      ```python
      insert().on_duplicate_key_update(
          [
              ("name", "some name"),
              ("value", "some value"),
          ]
      )
      ```

    더 보기

    [INSERT…ON DUPLICATE KEY UPDATE(업서트)](#mysql-insert-on-duplicate-key-update)

***function* sqlalchemy.dialects.mysql.limit(*limit: _LimitOffsetType*) → DMLLimitClause**
  UPDATE 또는 DELETE 문에 LIMIT을 적용합니다

  e.g.:

  ```python
  stmt = t.update().values(q="hi").ext(limit(5))
  ```

  이는 update/delete 문에 `mysql_limit`을 사용하던 이전 접근 방식을 대체합니다.

  버전 2.1에 추가.

## mysqlclient(MySQL-Python의 포크)

mysqlclient (maintained fork of MySQL-Python) 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

mysqlclient (maintained fork of MySQL-Python)의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/mysqlclient/>

### 연결하기

연결 문자열:

```python
mysql+mysqldb://<user>:<password>@<host>[:<port>]/<dbname>
```

### 드라이버 상태

mysqlclient DBAPI는 더 이상 유지 관리되지 않는 [MySQL-Python](https://sourceforge.net/projects/mysql-python) DBAPI의 유지 관리되는 포크입니다. [mysqlclient](https://github.com/PyMySQL/mysqlclient-python)는 Python 2와 Python 3을 지원하며 매우 안정적입니다.

### 유니코드

유니코드 처리에 관한 현재 권장 사항은 [유니코드](#mysql-unicode)를 참고하세요.

### SSL 연결

mysqlclient 및 PyMySQL DBAPI는 “ssl” 키 아래에 추가 딕셔너리를 받으며, 이는 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 딕셔너리를 사용하여 지정할 수 있습니다:

```python
engine = create_engine(
    "mysql+mysqldb://scott:tiger@192.168.0.134/test",
    connect_args={
        "ssl": {
            "ca": "/home/gord/client-ssl/ca.pem",
            "cert": "/home/gord/client-ssl/client-cert.pem",
            "key": "/home/gord/client-ssl/client-key.pem",
        }
    },
)
```

편의를 위해 다음 키는 URL 안에 인라인으로 지정할 수도 있으며, 이 경우 자동으로 “ssl” 딕셔너리로 해석됩니다. “ssl_ca”, “ssl_cert”, “ssl_key”, “ssl_capath”, “ssl_cipher”, “ssl_check_hostname”입니다. 예제는 다음과 같습니다:

```python
connection_uri = (
    "mysql+mysqldb://scott:tiger@192.168.0.134/test"
    "?ssl_ca=/home/gord/client-ssl/ca.pem"
    "&ssl_cert=/home/gord/client-ssl/client-cert.pem"
    "&ssl_key=/home/gord/client-ssl/client-key.pem"
)
```

더 보기

PyMySQL 방언의 [SSL 연결](#pymysql-ssl)

### Google Cloud SQL과 함께 MySQLdb 사용하기

Google Cloud SQL은 이제 MySQLdb 방언을 사용할 것을 권장합니다. 다음과 같은 URL을 사용하여 연결하세요.

```text
mysql+mysqldb://root@/<dbname>?unix_socket=/cloudsql/<projectid>:<instancename>
```

### 서버 측 커서

mysqldb 방언은 서버 측 커서를 지원합니다. [서버 측 커서](#mysql-ss-cursors)를 참고하세요.

## PyMySQL

PyMySQL 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

PyMySQL의 문서와 다운로드 정보(해당하는 경우): <https://pymysql.readthedocs.io/>

### 연결하기

연결 문자열:

```python
mysql+pymysql://<username>:<password>@<host>/<dbname>[?<options>]
```

### 유니코드

유니코드 처리에 관한 현재 권장 사항은 [유니코드](#mysql-unicode)를 참고하세요.

### SSL 연결

PyMySQL DBAPI는 [SSL 연결](#mysqldb-ssl)에서 설명하는 MySQLdb와 같은 SSL 인수를 받습니다. 추가 예제는 해당 절을 참고하세요.

서버가 자체 서명되었거나 (클라이언트에서 본) 호스트 이름과 일치하지 않는 자동 생성 인증서를 사용하면 PyMySQL에서 `ssl_check_hostname=false`를 지정해야 할 수도 있습니다:

```python
connection_uri = (
    "mysql+pymysql://scott:tiger@192.168.0.134/test"
    "?ssl_ca=/home/gord/client-ssl/ca.pem"
    "&ssl_cert=/home/gord/client-ssl/client-cert.pem"
    "&ssl_key=/home/gord/client-ssl/client-key.pem"
    "&ssl_check_hostname=false"
)
```

### MySQL-Python 호환성

pymysql DBAPI는 MySQL-python(MySQLdb) 드라이버를 순수 Python으로 이식한 것이며 100% 호환성을 목표로 합니다. MySQL-python에 대한 대부분의 동작 참고 사항은 pymysql 드라이버에도 적용됩니다.

## MariaDB-Connector

MariaDB Connector/Python 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

MariaDB Connector/Python의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/mariadb/>

### 연결하기

연결 문자열:

```python
mariadb+mariadbconnector://<user>:<password>@<host>[:<port>]/<dbname>
```

### 드라이버 상태

MariaDB Connector/Python은 Python 프로그램이 Python DB API 2.0(PEP-249)을 준수하는 API를 사용하여 MariaDB 및 MySQL 데이터베이스에 접근할 수 있게 합니다. C로 작성되었으며 클라이언트 서버 통신에 MariaDB Connector/C 클라이언트 라이브러리를 사용합니다.

`mariadb://` 연결 URI의 기본 드라이버는 계속 `mysqldb`라는 점에 유의하세요. 이 드라이버를 사용하려면 `mariadb+mariadbconnector://`가 필요합니다.

## MySQL-Connector

MySQL Connector/Python 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

MySQL Connector/Python의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/mysql-connector-python/>

### 연결하기

연결 문자열:

```python
mysql+mysqlconnector://<user>:<password>@<host>[:<port>]/<dbname>
```

### 드라이버 상태

MySQL Connector/Python은 SQLAlchemy 2.0.39부터 드라이버가 동작하는 범위에서 지원됩니다. 서버 측 커서와 같은 기능에는 여전히 진행 중인 문제가 있으며, 이러한 기능은 업스트림 문제가 수정될 때까지 비활성화된 상태로 유지됩니다.

경고

Oracle이 게시하는 MySQL Connector/Python 드라이버는 단순한 바이너리 문자열을 올바르게 영속화하는 능력과 같은 필수 기능의 주요 회귀가 자주 발생하며, 이는 드라이버가 잘 테스트되지 않았음을 나타냅니다. 드라이버의 회귀로 인해 지속적 통합에 포함할 수 없으므로 SQLAlchemy 프로젝트는 이 방언을 완전히 유지 관리할 수 없습니다.

버전 2.0.39에서 변경: MySQL Connector/Python 방언이 이 DBAPI의 최신 버전을 지원하도록 업데이트되었습니다. 이전에는 MySQL Connector/Python이 완전히 지원되지 않았습니다. 그러나 이 드라이버에 계속 도입되는 회귀로 인해 지원은 여전히 제한적입니다.

### MySQL Connector/Python으로 MariaDB에 연결하기

MySQL Connector/Python은 MariaDB에 연결할 때 호환되지 않는 콜레이션을 데이터베이스에 전달하려고 할 수 있습니다. 실험에 따르면 `?charset=utf8mb4&collation=utfmb4_general_ci` 또는 이와 비슷한 MariaDB 호환 문자 집합/콜레이션을 사용하면 연결할 수 있습니다.

## asyncmy

asyncmy 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

asyncmy의 문서와 다운로드 정보(해당하는 경우): <https://github.com/long2ice/asyncmy>

### 연결하기

연결 문자열:

```python
mysql+asyncmy://user:password@host:port/dbname[?key=value&key=value...]
```

특수한 asyncio 중개 계층을 사용하여 asyncmy 방언을 [SQLAlchemy asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 확장 패키지의 백엔드로 사용할 수 있습니다.

이 방언은 보통 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수와 함께만 사용해야 합니다:

```python
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine(
    "mysql+asyncmy://user:pass@hostname/dbname?charset=utf8mb4"
)
```

## aiomysql

aiomysql 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

aiomysql의 문서와 다운로드 정보(해당하는 경우): <https://github.com/aio-libs/aiomysql>

### 연결하기

연결 문자열:

```python
mysql+aiomysql://user:password@host:port/dbname[?key=value&key=value...]
```

aiomysql 방언은 SQLAlchemy의 두 번째 Python asyncio 방언입니다.

특수한 asyncio 중개 계층을 사용하여 aiomysql 방언을 [SQLAlchemy asyncio](../orm/extensions/asyncio.md#asyncio-toplevel) 확장 패키지의 백엔드로 사용할 수 있습니다.

이 방언은 보통 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수와 함께만 사용해야 합니다:

```python
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine(
    "mysql+aiomysql://user:pass@hostname/dbname?charset=utf8mb4"
)
```

## cymysql

CyMySQL 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

CyMySQL의 문서와 다운로드 정보(해당하는 경우): <https://github.com/nakagami/CyMySQL>

### 연결하기

연결 문자열:

```python
mysql+cymysql://<username>:<password>@<host>/<dbname>[?<options>]
```

참고

CyMySQL 방언은 **SQLAlchemy의 지속적 통합의 일부로 테스트되지 않으며** 해결되지 않은 문제가 있을 수 있습니다. 권장되는 MySQL 방언은 mysqlclient와 PyMySQL입니다.

## pyodbc

PyODBC 드라이버를 통한 MySQL / MariaDB 데이터베이스 지원입니다.

### DBAPI

PyODBC의 문서와 다운로드 정보(해당하는 경우): <https://pypi.org/project/pyodbc/>

### 연결하기

연결 문자열:

```python
mysql+pyodbc://<username>:<password>@<dsnname>
```

참고

MySQL용 PyODBC 방언은 **SQLAlchemy의 지속적 통합의 일부로 테스트되지 않습니다**. 권장되는 MySQL 방언은 mysqlclient와 PyMySQL입니다. 그러나 mysql+pyodbc 방언을 사용하고 싶고 `utf8mb4` 문자(이모지와 같은 보충 문자 포함)에 대한 완전한 지원이 필요하면, 최신 릴리스의 MySQL Connector/ODBC를 사용하고 DSN 또는 연결 문자열에 드라이버의 “ANSI”(“Unicode”가 **아님**) 버전을 지정하도록 하세요.

정확한 pyodbc 연결 문자열을 그대로 전달하세요:

```python
import urllib

connection_string = (
    "DRIVER=MySQL ODBC 8.0 ANSI Driver;"
    "SERVER=localhost;"
    "PORT=3307;"
    "DATABASE=mydb;"
    "UID=root;"
    "PWD=(whatever);"
    "charset=utf8mb4;"
)
params = urllib.parse.quote_plus(connection_string)
connection_uri = "mysql+pyodbc:///?odbc_connect=%s" % params
```
