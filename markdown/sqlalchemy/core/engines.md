<!-- 원문: https://docs.sqlalchemy.org/en/21/core/engines.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 엔진 구성

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 모든 SQLAlchemy 애플리케이션의 시작점입니다. 실제 데이터베이스와 그 [DBAPI](../glossary.md#term-DBAPI)의 “본거지”이며, 연결 풀과, 특정 종류의 데이터베이스/DBAPI 조합과 대화하는 방법을 기술하는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 통해 SQLAlchemy 애플리케이션에 전달됩니다.

일반적인 구조는 다음과 같이 나타낼 수 있습니다.

![../../../../sqlalchemy/_images/sqla_engine_arch.png.webp](../../../sqlalchemy/_images/sqla_engine_arch.png.webp)

위에서 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")와 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 모두 참조하며, 이 둘은 함께 DBAPI의 모듈 함수와 데이터베이스의 동작을 해석합니다.

엔진을 만들려면 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")을 한 번 호출하기만 하면 됩니다:

```python
from sqlalchemy import create_engine

engine = create_engine("postgresql+psycopg2://scott:tiger@localhost:5432/mydatabase")
```

위의 엔진은 PostgreSQL에 맞춘 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체와, 연결 요청을 처음 받을 때 `localhost:5432`에 DBAPI 연결을 만드는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 객체를 만듭니다. [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 그 기반 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 [`Engine.connect()`](connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드나 [`Engine.begin()`](connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 메서드가 호출될 때까지 실제 첫 DBAPI 연결을 만들지 **않는다는** 점에 유의하세요. 이 메서드들은 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체처럼 SQLAlchemy [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 의존하는 다른 객체가 처음 데이터베이스 연결을 필요로 할 때 호출할 수도 있습니다. 이런 점에서 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 *지연 초기화* 동작을 한다고 할 수 있습니다.

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 만들어진 후 데이터베이스와 상호 작용하는 데 직접 사용할 수도 있고, ORM과 함께 동작하도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 전달할 수도 있습니다. 이 섹션에서는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 구성하는 세부 사항을 다룹니다. 다음 섹션 [엔진과 연결 다루기](connections.md#connections-toplevel)에서는 보통 ORM이 아닌 애플리케이션을 위한 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 등의 사용 API를 자세히 설명합니다.

## 지원되는 데이터베이스

SQLAlchemy에는 다양한 백엔드를 위한 많은 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 구현이 포함되어 있습니다. 가장 흔한 데이터베이스의 방언은 SQLAlchemy에 포함되어 있으며, 소수의 다른 데이터베이스는 별도의 방언을 추가로 설치해야 합니다.

사용할 수 있는 다양한 백엔드에 관한 정보는 [방언](../dialects/index.md#dialect-toplevel) 섹션을 참고하세요.

## 데이터베이스 URL

[`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수는 URL을 바탕으로 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 만듭니다. URL의 형식은 일반적으로 [RFC-1738](https://www.ietf.org/rfc/rfc1738.txt)을 따르지만, “scheme” 부분에 대시나 마침표가 아니라 밑줄을 허용하는 것을 포함한 몇 가지 예외가 있습니다. URL에는 보통 사용자 이름, 비밀번호, 호스트 이름, 데이터베이스 이름 필드와, 추가 구성을 위한 선택적 키워드 인수가 포함됩니다. 경우에 따라 파일 경로를 받으며, 다른 경우에는 “데이터 소스 이름”이 “host” 부분과 “database” 부분을 대체합니다. 데이터베이스 URL의 전형적인 형식은 다음과 같습니다.

```text
dialect+driver://username:password@host:port/database
```

방언 이름에는 `sqlite`, `mysql`, `postgresql`, `oracle`, `mssql` 같은 SQLAlchemy 방언의 식별 이름이 포함됩니다. drivername은 데이터베이스에 연결하는 데 사용할 DBAPI의 이름이며 모두 소문자를 사용합니다. 지정하지 않으면 사용할 수 있는 경우 “기본” DBAPI를 임포트합니다. 이 기본값은 보통 그 백엔드에 사용할 수 있는 가장 널리 알려진 드라이버입니다.

### 비밀번호의 @ 기호 같은 특수 문자 이스케이프하기

[`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달할 완전한 형식의 URL 문자열을 구성할 때, **사용자와 비밀번호에 사용될 수 있는 것과 같은 특수 문자는 올바르게 파싱되도록 URL 인코딩해야 합니다.** **여기에는 @ 기호가 포함됩니다**.

아래는 비밀번호 `"kx@jj5/g"`를 포함하는 URL의 예이며, “at” 기호와 슬래시 문자는 각각 `%40`과 `%2F`로 나타냅니다.

```text
postgresql+pg8000://dbuser:kx%40jj5%2Fg@pghost10/appdb
```

위 비밀번호의 인코딩은 [urllib.parse](https://docs.python.org/3/library/urllib.parse.html)를 사용하여 생성할 수 있습니다:

```python
>>> import urllib.parse
>>> urllib.parse.quote_plus("kx@jj5/g")
'kx%40jj5%2Fg'
```

그런 다음 URL을 문자열로 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달할 수 있습니다:

```python
from sqlalchemy import create_engine

engine = create_engine("postgresql+pg8000://dbuser:kx%40jj5%2Fg@pghost10/appdb")
```

완전한 URL 문자열을 만들기 위해 특수 문자를 이스케이프하는 대신, [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체의 인스턴스를 전달할 수 있습니다. 그러면 파싱 단계를 건너뛰며 이스케이프하지 않은 문자열을 직접 수용할 수 있습니다. 예는 다음 섹션을 참고하세요.

버전 1.4에서 변경: 호스트 이름과 데이터베이스 이름의 `@` 기호 지원이 수정되었습니다. 이 수정의 부작용으로 비밀번호의 `@` 기호는 이스케이프해야 합니다.

### 프로그래밍 방식으로 URL 만들기

[`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하는 값은 일반 문자열 대신 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 인스턴스일 수 있습니다. 그러면 문자열 파싱을 사용할 필요가 없으므로 이스케이프된 URL 문자열을 제공할 필요도 없습니다.

[`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 [`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 생성자 메서드에 모든 필드를 개별적으로 전달하여 만듭니다. 비밀번호 안의 문자 같은 특수 문자를 수정하지 않고 전달할 수 있습니다:

```python
from sqlalchemy import URL

url_object = URL.create(
    "postgresql+pg8000",
    username="dbuser",
    password="kx@jj5/g",  # plain (unescaped) text
    host="pghost10",
    database="appdb",
)
```

그런 다음 생성된 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 문자열 인수 대신 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 직접 전달할 수 있습니다:

```python
from sqlalchemy import create_engine

engine = create_engine(url_object)
```

더 보기

[`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")

[`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create")

### 백엔드별 URL

아래에 흔한 연결 스타일의 예가 이어집니다. 포함된 모든 방언에 관한 자세한 정보의 전체 색인과 서드파티 방언에 대한 링크는 [방언](../dialects/index.md#dialect-toplevel)을 참고하세요.

#### PostgreSQL

PostgreSQL 방언은 psycopg(psycopg 3이라고도 합니다)를 기본 DBAPI로 사용합니다. 다른 PostgreSQL DBAPI로는 psycopg2, pg8000, asyncpg가 있습니다:

```python
# default
engine = create_engine("postgresql://scott:tiger@localhost/mydatabase")

# psycopg
engine = create_engine("postgresql+psycopg://scott:tiger@localhost/mydatabase")

# psycopg2
engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/mydatabase")

# pg8000
engine = create_engine("postgresql+pg8000://scott:tiger@localhost/mydatabase")
```

PostgreSQL 연결에 관한 자세한 참고 사항은 [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel)에 있습니다.

#### MySQL

MySQL 방언은 mysqlclient를 기본 DBAPI로 사용합니다. PyMySQL을 포함하여 다른 MySQL DBAPI도 사용할 수 있습니다:

```python
# default
engine = create_engine("mysql://scott:tiger@localhost/foo")

# mysqlclient (a maintained fork of MySQL-Python)
engine = create_engine("mysql+mysqldb://scott:tiger@localhost/foo")

# PyMySQL
engine = create_engine("mysql+pymysql://scott:tiger@localhost/foo")
```

MySQL 연결에 관한 자세한 참고 사항은 [MySQL과 MariaDB](../dialects/mysql.md#mysql-toplevel)에 있습니다.

#### Oracle

Oracle Database 방언은 python-oracledb 드라이버를 기본 DBAPI로 사용합니다:

```python
# default
engine = create_engine("oracle://scott:tiger@127.0.0.1:1521/?service_name=freepdb1")

# python-oracledb
engine = create_engine(
    "oracle+oracledb://scott:tiger@127.0.0.1:1521/?service_name=freepdb1"
)

engine = create_engine("oracle+oracledb://scott:tiger@tnsalias")
```

더 이상 쓰이지 않는 cx_Oracle 드라이버도 여전히 사용할 수 있습니다:

```python
engine = create_engine("oracle+cx_oracle://scott:tiger@tnsalias")
```

Oracle Database 연결에 관한 자세한 참고 사항은 [Oracle](../dialects/oracle.md#oracle-toplevel)에 있습니다.

#### Microsoft SQL Server

SQL Server 방언은 pyodbc를 기본 DBAPI로 사용합니다. pymssql도 사용할 수 있습니다:

```python
# pyodbc
engine = create_engine("mssql+pyodbc://scott:tiger@mydsn")

# pymssql
engine = create_engine("mssql+pymssql://scott:tiger@hostname:port/dbname")
```

SQL Server 연결에 관한 자세한 참고 사항은 [Microsoft SQL Server](../dialects/mssql.md#mssql-toplevel)에 있습니다.

#### SQLite

SQLite는 기본적으로 Python 내장 모듈 `sqlite3`을 사용하여 파일 기반 데이터베이스에 연결합니다.

SQLite는 로컬 파일에 연결하므로 URL 형식이 약간 다릅니다. URL의 “file” 부분은 데이터베이스의 파일 이름입니다. 상대 파일 경로에는 슬래시 세 개가 필요합니다:

```python
# sqlite://<nohostname>/<path>
# where <path> is relative:
engine = create_engine("sqlite:///foo.db")
```

절대 파일 경로의 경우 슬래시 세 개 뒤에 절대 경로가 이어집니다:

```python
# Unix/Mac - 4 initial slashes in total
engine = create_engine("sqlite:////absolute/path/to/foo.db")

# Windows
engine = create_engine("sqlite:///C:\\path\\to\\foo.db")

# Windows alternative using raw string
engine = create_engine(r"sqlite:///C:\path\to\foo.db")
```

SQLite `:memory:` 데이터베이스를 사용하려면 빈 URL을 지정하세요:

```python
engine = create_engine("sqlite://")
```

SQLite 연결에 관한 자세한 참고 사항은 [SQLite](../dialects/sqlite.md#sqlite-toplevel)에 있습니다.

#### 기타

다른 모든 방언 문서의 최상위 페이지인 [방언](../dialects/index.md#dialect-toplevel)을 참고하세요.

## 엔진 생성 API

| 객체 이름 | 설명 |
| --- | --- |
| [create_engine](#sqlalchemy.create_engine)(url, **kwargs) | 새 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스를 만듭니다. |
| [create_mock_engine](#sqlalchemy.create_mock_engine)(url, executor, **kw) | DDL을 출력하는 데 사용하는 “모의” 엔진을 만듭니다. |
| [create_pool_from_url](#sqlalchemy.create_pool_from_url)(url, **kwargs) | 주어진 url에서 풀 인스턴스를 만듭니다. |
| [engine_from_config](#sqlalchemy.engine_from_config)(configuration[, prefix], **kwargs) | 구성 딕셔너리를 사용하여 새 Engine 인스턴스를 만듭니다. |
| [make_url](#sqlalchemy.engine.make_url)(name_or_url, *, [keep_blank_values]) | 문자열이 주어지면 새 URL 인스턴스를 만듭니다. |
| [URL](#sqlalchemy.engine.URL) | 데이터베이스에 연결하는 데 사용하는 URL의 구성 요소를 나타냅니다. |

***function* sqlalchemy.create_engine(*url: str | _url.URL*, *kwargs: Any*) → [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")**
  새 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스를 만듭니다.

  표준 호출 형식은 첫 번째 위치 인수로 [URL](#database-urls)을 보내는 것이며, 이는 보통 데이터베이스 방언과 연결 인수를 나타내는 문자열입니다:

  ```python
  engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
  ```

  참고

  URL 문자열을 구성하는 일반적인 지침은 [데이터베이스 URL](#database-urls)를 살펴보세요. 특히 비밀번호에 흔히 포함되는 것과 같은 특수 문자는 올바르게 파싱되도록 URL 인코딩해야 합니다.

  그 뒤에는 결과 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 그 기반 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 구성 요소 및 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구성 요소에 다양한 옵션을 설정하는 추가 키워드 인수가 올 수 있습니다:

  ```python
  engine = create_engine(
      "mysql+mysqldb://scott:tiger@hostname/dbname",
      pool_recycle=3600,
      echo=True,
  )
  ```

  URL의 문자열 형식은 `dialect[+driver]://user:password@host/dbname[?key=value..]`이며, 여기서 `dialect`는 `mysql`, `oracle`, `postgresql` 등과 같은 데이터베이스 이름이고, `driver`는 `psycopg2`, `pyodbc`, `cx_oracle` 등과 같은 DBAPI의 이름입니다. 또는 URL이 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")의 인스턴스일 수도 있습니다.

  `**kwargs`는 해당하는 구성 요소로 전달되는 매우 다양한 옵션을 받습니다. 인수는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), 기반 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect"), [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 고유한 것일 수 있습니다. 특정 방언은 그 방언에 고유한 키워드 인수도 받습니다. 여기서는 대부분의 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 사용법에 공통인 매개변수를 설명합니다.

  만들어진 새 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 [`Engine.connect()`](connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect")가 호출되거나, `Engine.execute()`처럼 이에 의존하는 메서드가 호출되면 기반 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 연결을 요청합니다. 그러면 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 이 요청을 받을 때 실제 첫 DBAPI 연결을 만듭니다. [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출 자체는 실제 DBAPI 연결을 직접 만들지 **않습니다**.

  더 보기

  [엔진 구성](#)

  [방언](../dialects/index.md)

  [엔진과 연결 다루기](connections.md#connections-toplevel)

  **매개변수:**
    - **connect_args** – DBAPI의 `connect()` 메서드에 추가 키워드 인수로 직접 전달할 옵션의 딕셔너리입니다. 예는 [사용자 정의 DBAPI connect() 인수 / 연결 시 루틴](#custom-dbapi-args)를 참고하세요.
    - **creator** –

      DBAPI 연결을 반환하는 호출 가능 객체입니다. 이 생성 함수는 기반 연결 풀에 전달되어 모든 새 데이터베이스 연결을 만드는 데 사용됩니다. 이 함수를 사용하면 URL 인수에 지정한 연결 매개변수는 무시됩니다.

      이 훅은 더 새로운 [`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 훅만큼 유연하지 않습니다. 새 훅을 사용하면 사전에 전체 URL 인수와 상태가 주어진 상태에서 데이터베이스에 연결하는 방법을 완전히 제어할 수 있습니다.

      더 보기

      [`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") - DBAPI 연결 메커니즘을 완전히 제어할 수 있게 하는 이벤트 훅

      [사용자 정의 DBAPI connect() 인수 / 연결 시 루틴](#custom-dbapi-args)
    - **echo=False** –

      True이면 엔진은 모든 문과 그 매개변수 목록의 `repr()`을 기본 로그 핸들러에 기록하며, 이 핸들러는 기본적으로 `sys.stdout`에 출력합니다. 문자열 `"debug"`로 설정하면 결과 행도 표준 출력에 출력합니다. `Engine`의 `echo` 어트리뷰트를 언제든 수정하여 로깅을 켜고 끌 수 있습니다. 표준 Python `logging` 모듈을 사용하여 로깅을 직접 제어할 수도 있습니다.

      더 보기

      [로깅 구성하기](#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용
    - **echo_pool=False** –

      True이면 연결 풀은 연결이 무효화될 때와 연결이 재활용될 때 같은 정보 출력을 기본 로그 핸들러에 기록하며, 이 핸들러는 기본적으로 `sys.stdout`에 출력합니다. 문자열 `"debug"`로 설정하면 로깅에 풀 체크아웃과 체크인이 포함됩니다. 표준 Python `logging` 모듈을 사용하여 로깅을 직접 제어할 수도 있습니다.

      더 보기

      [로깅 구성하기](#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용
    - **empty_in_strategy** – 더 이상 사용되지 않습니다. 이제 SQLAlchemy는 모든 경우에 IN에 “빈 집합” 동작을 사용합니다.
    - **enable_from_linting** –

      기본값은 True입니다. 주어진 SELECT 문에 카테시안 곱을 일으킬 연결되지 않은 FROM 요소가 있는 것으로 확인되면 경고를 내보냅니다.

      버전 1.4에 추가.

      더 보기

      [Built-in FROM linting will warn for any potential cartesian products in a SELECT statement](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4737)
    - **execution_options** – 모든 연결에 적용할 실행 옵션 딕셔너리입니다. [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")를 참고하세요.
    - **future** –

      2.0 스타일 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") API와 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") API를 사용합니다.

      SQLAlchemy 2.0부터 이 매개변수는 하위 호환성을 위해서만 존재하며, 기본값인 `True`로 유지해야 합니다.

      [`create_engine.future`](#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 매개변수는 이후의 2.x 릴리스에서 사용 중단되고 결국 제거됩니다.

      버전 1.4에 추가.

      버전 2.0에서 변경: 모든 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체는 “future” 스타일 엔진이며, 더 이상 `future=False` 작동 모드는 없습니다.

      더 보기

      [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)
    - **hide_parameters** –

      불리언입니다. True로 설정하면 SQL 문 매개변수가 INFO 로깅에 표시되지 않으며, [`StatementError`](exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError") 객체의 문자열 표현에도 포함되지 않습니다.

      더 보기

      [로깅 구성하기](#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용
    - **implicit_returning=True** – True로만 설정할 수 있는 레거시 매개변수입니다. SQLAlchemy 2.0에서 이 매개변수는 아무 일도 하지 않습니다. ORM이 호출하는 문에서 “암묵적 반환”을 비활성화하려면, [`Table.implicit_returning`](metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table") 매개변수를 사용하여 테이블별로 구성하세요.
    - **insertmanyvalues_page_size** –

      문이 “insertmanyvalues” 모드를 사용할 때 INSERT 문으로 만들 행의 수입니다. 이 모드는 보통 RETURNING과 함께 [executemany](../glossary.md#term-executemany) 실행을 사용할 때 많은 백엔드에서 사용하는, 페이지로 나눈 형식의 대량 삽입입니다. 기본값은 1000이지만, 문별로 이 값을 재정의할 수 있는 방언별 제한 요인의 영향을 받을 수도 있습니다.

      버전 2.0에 추가.

      더 보기

      [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

      [배치 크기 제어하기](connections.md#engine-insertmanyvalues-page-size)

      [`Connection.execution_options.insertmanyvalues_page_size`](connections.md#sqlalchemy.engine.Connection.execution_options.params.insertmanyvalues_page_size "sqlalchemy.engine.Connection.execution_options")
    - **isolation_level** –

      모든 새 연결에 무조건 설정할 격리 수준의 선택적 문자열 이름입니다. 격리 수준은 보통 백엔드에 따라 문자열 이름 `"SERIALIZABLE"`, `"REPEATABLE READ"`, `"READ COMMITTED"`, `"READ UNCOMMITTED"`, `"AUTOCOMMIT"` 중 일부입니다.

      [`create_engine.isolation_level`](#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수는 개별 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 설정할 수 있는 [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 실행 옵션과, 공통 연결 풀과 방언을 공유하면서 격리 수준이 다른 여러 엔진을 만드는 데 사용할 수 있도록 [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")에 전달하는 같은 매개변수와 대조됩니다.

      버전 2.0에서 변경: [`create_engine.isolation_level`](#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수는 격리 수준 개념을 지원하는 모든 방언에서 동작하도록 일반화되었으며, 임시 프로그래밍 방식 옵션에 가까운 실행 옵션과 대조적으로 더 간결한 사전 구성 스위치로 제공됩니다.

      더 보기

      [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](connections.md#dbapi-autocommit)
    - **json_deserializer** – [`JSON`](type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 지원하는 방언에서, JSON 문자열을 Python 객체로 변환하는 Python 호출 가능 객체입니다. 기본적으로 드라이버의 내장 기능을 사용하거나, 사용할 수 있는 것이 없으면 Python `json.loads` 함수를 사용합니다.
    - **json_serializer** – [`JSON`](type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 지원하는 방언에서, 주어진 객체를 JSON으로 렌더링하는 Python 호출 가능 객체입니다. 기본적으로 Python `json.dumps` 함수를 사용합니다.
    - **label_length=None** –

      동적으로 생성되는 열 레이블의 크기를 그 문자 수로 제한하는 선택적 정수 값입니다. 6보다 작으면 레이블은 “_(counter)”로 생성됩니다. `None`이면 [`create_engine.max_identifier_length`](#sqlalchemy.create_engine.params.max_identifier_length "sqlalchemy.create_engine") 매개변수의 영향을 받을 수 있는 `dialect.max_identifier_length` 값을 대신 사용합니다. [`create_engine.label_length`](#sqlalchemy.create_engine.params.label_length "sqlalchemy.create_engine")의 값은 [`create_engine.max_identfier_length`](#sqlalchemy.create_engine.params.max_identfier_length "sqlalchemy.create_engine")의 값보다 클 수 없습니다.

      더 보기

      [`create_engine.max_identifier_length`](#sqlalchemy.create_engine.params.max_identifier_length "sqlalchemy.create_engine")
    - **logging_name** –

      “sqlalchemy.engine” 로거 안에서 생성되는 로깅 레코드의 “name” 필드에 사용할 문자열 식별자입니다. 기본값은 객체 id의 16진수 문자열입니다.

      더 보기

      [로깅 구성하기](#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용

      [`Connection.execution_options.logging_token`](connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options")
    - **max_identifier_length** –

      정수입니다. 방언이 결정한 max_identifier_length를 재정의합니다. `None`이나 0이면 아무 효과가 없습니다. 이는 테이블 이름, 열 이름, 레이블 이름 같은 SQL 식별자에 사용할 수 있는, 데이터베이스에 구성된 최대 문자 수입니다. 모든 방언은 이 값을 자동으로 결정합니다. 그러나 새 데이터베이스 버전에서 이 값이 바뀌었는데 SQLAlchemy의 방언이 아직 조정되지 않은 경우, 여기에 값을 전달할 수 있습니다.

      더 보기

      [`create_engine.label_length`](#sqlalchemy.create_engine.params.label_length "sqlalchemy.create_engine")
    - **max_overflow=10** – 연결 풀 “오버플로”에 허용할 연결의 수입니다. 즉 pool_size 설정을 초과하여 열 수 있는 연결이며, pool_size의 기본값은 5입니다. 이는 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")에만 사용됩니다.
    - **module=None** – Python 모듈 객체(문자열 이름이 아니라 모듈 자체)에 대한 참조입니다. 엔진의 방언이 사용할 대체 DBAPI 모듈을 지정합니다. 각 하위 방언은 첫 연결 전에 임포트할 특정 DBAPI를 참조합니다. 이 매개변수를 사용하면 임포트를 건너뛰고 대신 주어진 모듈을 사용합니다. DBAPI를 테스트하고 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 “모의” DBAPI 구현을 주입하는 데 사용할 수 있습니다.
    - **paramstyle=None** – 바인드 매개변수를 렌더링할 때 사용할 [paramstyle](https://legacy.python.org/dev/peps/pep-0249/#paramstyle)입니다. 이 스타일의 기본값은 DBAPI 자체가 권장하는 것이며, DBAPI의 `.paramstyle` 어트리뷰트에서 가져옵니다. 그러나 대부분의 DBAPI는 둘 이상의 paramstyle을 받으며, 특히 “named” paramstyle을 “positional”로 바꾸거나 그 반대로 바꾸는 것이 바람직할 수 있습니다. 이 어트리뷰트를 전달할 때는 `"qmark"`, `"numeric"`, `"named"`, `"format"`, `"pyformat"` 값 중 하나여야 하며, 사용 중인 DBAPI가 지원하는 것으로 알려진 매개변수 스타일에 대응해야 합니다.
    - **pool=None** – [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 인스턴스 같은, 이미 생성된 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 인스턴스입니다. None이 아니면 URL 인수에 있는 연결 매개변수를 무시하고 이 풀을 엔진의 기반 연결 풀로 직접 사용합니다. 연결 풀을 수동으로 생성하는 방법에 관한 정보는 [연결 풀링](pooling.md#pooling-toplevel)을 참고하세요.
    - **poolclass=None** – URL에 주어진 연결 매개변수를 사용하여 연결 풀 인스턴스를 만드는 데 사용할 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 서브클래스입니다. 이 경우 풀을 실제로 인스턴스화하지 않고 어떤 타입의 풀을 사용할지만 나타낸다는 점에서 `pool`과 다르다는 점에 유의하세요.
    - **pool_logging_name** –

      “sqlalchemy.pool” 로거 안에서 생성되는 로깅 레코드의 “name” 필드에 사용할 문자열 식별자입니다. 기본값은 객체 id의 16진수 문자열입니다.

      더 보기

      [로깅 구성하기](#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용
    - **pool_pre_ping** –

      불리언입니다. True이면 체크아웃할 때마다 연결이 살아 있는지 테스트하는 연결 풀 “사전 핑” 기능을 활성화합니다.

      더 보기

      [연결 끊김 처리 - 비관적](pooling.md#pool-disconnects-pessimistic)
    - **pool_size=5** – 연결 풀 안에 열어 둘 연결의 수입니다. 이는 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")과 [`SingletonThreadPool`](pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")에 사용됩니다. [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")에서 `pool_size` 설정 0은 제한이 없음을 나타냅니다. 풀링을 비활성화하려면 대신 `poolclass`를 [`NullPool`](pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")로 설정하세요.
    - **pool_recycle=-1** –

      이 설정을 사용하면 주어진 초가 지난 후 풀이 연결을 재활용합니다. 기본값은 -1이며 시간 제한이 없습니다. 예를 들어 3600으로 설정하면 한 시간 후에 연결이 재활용됩니다. 특히 MySQL은 연결에서 8시간 동안 활동이 감지되지 않으면 자동으로 연결을 끊는다는 점에 유의하세요(다만 이는 MySQLDB 연결 자체와 서버 구성에서 구성할 수 있습니다).

      더 보기

      [풀 재활용 설정하기](pooling.md#pool-setting-recycle)
    - **pool_reset_on_return='rollback'** –

      기반 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 객체의 [`Pool.reset_on_return`](pooling.md#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 매개변수를 설정합니다. `"rollback"`, `"commit"`, `None` 값으로 설정할 수 있습니다.

      더 보기

      [반환 시 재설정](pooling.md#pool-reset-on-return)

      [자동 커밋에서 ROLLBACK 호출을 완전히 막기](connections.md#dbapi-autocommit-skip-rollback) - 트랜잭션 지시 없이 연결을 사용하는 더 최신 방식
    - **pool_timeout=30** – 풀에서 연결을 얻는 것을 포기하기 전에 기다릴 초입니다. 이는 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")에만 사용됩니다. 부동소수점 수일 수 있지만, 수십 밀리초 단위에서는 신뢰할 수 없을 수 있는 Python 시간 함수의 한계를 받습니다. .. note: don’t use 30.0 above, it seems to break with the :param tag
    - **pool_use_lifo=False** –

      [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")에서 연결을 가져올 때 FIFO(선입선출) 대신 LIFO(후입선출)를 사용합니다. LIFO를 사용하면 서버 측 시간 초과 방식으로 사용량이 많지 않은 기간에 사용되는 연결 수를 줄일 수 있습니다. 서버 측 시간 초과를 계획할 때는 오래된 연결을 매끄럽게 처리하도록 재활용 전략이나 사전 핑 전략을 사용하고 있는지 확인하세요.

      > 더 보기
      >
      > [FIFO와 LIFO 사용하기](pooling.md#pool-use-lifo)
      >
      > [연결 끊김 다루기](pooling.md#pool-disconnects)
    - **plugins** – 로드할 플러그인 이름의 문자열 리스트입니다. 배경 설명은 [`CreateEnginePlugin`](connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")을 참고하세요.
    - **query_cache_size** –

      쿼리의 SQL 문자열 형식을 캐시하는 데 사용하는 캐시의 크기입니다. 캐싱을 비활성화하려면 0으로 설정하세요.

      캐시는 크기가 N * 1.5에 도달하면 가장 오래전에 사용된 항목을 정리합니다. 기본값은 500입니다. 즉 캐시는 채워지면 항상 최소 500개의 SQL 문을 저장하고 최대 750개 항목까지 늘어나며, 그 시점에 가장 오래전에 사용된 250개 항목을 제거하여 다시 500개로 줄입니다.

      캐싱은 문별로 문의 구조를 나타내는 캐시 키를 생성한 다음, 그 키가 캐시에 없을 때만 현재 방언의 문자열 SQL을 생성하는 방식으로 이루어집니다. 모든 문이 캐싱을 지원하지만, 매개변수 집합이 큰 INSERT 같은 일부 기능은 의도적으로 캐시를 우회합니다. SQL 로깅은 각 문이 캐시에서 가져온 것인지에 관한 통계를 나타냅니다.

      참고

      작업 단위 영속화와 관련된 일부 ORM 함수와 일부 어트리뷰트 로딩 전략은 주 캐시와 별개인 개별 매퍼별 캐시를 사용합니다.

      더 보기

      [SQL 컴파일 캐싱](connections.md#sql-caching)

      버전 1.4에 추가.
    - **skip_autocommit_rollback** –

      True이면, DBAPI 연결이 “자동 커밋” 모드인 것으로 확인된 경우 방언은 DBAPI `connection.rollback()` 메서드에 대한 모든 호출을 무조건 건너뜁니다. 이 기능을 사용할 수 있는지는 방언에 따라 다릅니다. 사용할 수 없으면 롤백이 일어날 때 방언이 `NotImplementedError`를 일으킵니다.

      더 보기

      [자동 커밋에서 ROLLBACK 호출을 완전히 막기](connections.md#dbapi-autocommit-skip-rollback)

      버전 2.0.43에 추가.
    - **use_insertmanyvalues** –

      기본값은 True이며, INSERT..RETURNING 문에 기본적으로 “insertmanyvalues” 실행 스타일을 사용합니다.

      버전 2.0에 추가.

      더 보기

      [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

***function* sqlalchemy.engine_from_config(*configuration: Dict[str, Any]*, *prefix: str = 'sqlalchemy.'*, *kwargs: Any*) → [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")**
  구성 딕셔너리를 사용하여 새 Engine 인스턴스를 만듭니다.

  딕셔너리는 보통 구성 파일에서 만듭니다.

  `engine_from_config()`에 관련된 키에는 `sqlalchemy.url`, `sqlalchemy.echo` 등과 같이 접두사가 있어야 합니다. ‘prefix’ 인수는 검색할 접두사를 나타냅니다. 일치하는 각 키는 (접두사를 제거한 후) [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출에 대한 해당 키워드 인수처럼 취급됩니다.

  (기본 접두사를 가정할 때) 유일한 필수 키는 [데이터베이스 URL](#database-urls)을 제공하는 `sqlalchemy.url`입니다.

  선택된 일부 키워드 인수는 문자열 값을 바탕으로 예상되는 타입으로 “강제 변환”됩니다. 이 인수 집합은 `engine_config_types` 접근자를 사용하여 방언별로 확장할 수 있습니다.

  **매개변수:**
    - **configuration** – 딕셔너리입니다(보통 구성 파일에서 만들지만 필수는 아닙니다). 키가 ‘prefix’ 값으로 시작하는 항목은 그 접두사를 제거한 다음 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달됩니다.
    - **prefix** – 일치시킨 다음 ‘configuration’의 키에서 제거할 접두사입니다.
    - **kwargs** – `engine_from_config()` 자체의 각 키워드 인수는 ‘configuration’ 딕셔너리에서 가져온 해당 항목을 재정의합니다. 키워드 인수에는 접두사를 붙이지 *않아야* 합니다.

***function* sqlalchemy.create_mock_engine(*url: str | [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*, *executor: Any*, *kw: Any*) → MockConnection**
  DDL을 출력하는 데 사용하는 “모의” 엔진을 만듭니다.

  이는 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 관련 메서드가 생성하는 DDL 시퀀스의 출력을 디버깅하거나 저장하는 데 사용하는 유틸리티 함수입니다.

  이 함수는 사용할 방언의 종류를 결정하는 데만 쓰이는 URL과, SQL 표현식 객체와 매개변수를 받는 “executor” 호출 가능 함수를 받습니다. 받은 것은 화면에 표시하거나 다른 방법으로 출력할 수 있습니다. executor의 반환 값은 처리되지 않으며 엔진은 일반 문자열 문의 호출도 허용하지 않으므로, 결과를 받지 않고 데이터베이스에 보내는 DDL에만 유용합니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import create_mock_engine

  def dump(sql, *multiparams, **params):
      print(sql.compile(dialect=engine.dialect))

  engine = create_mock_engine("postgresql+psycopg2://", dump)
  metadata.create_all(engine, checkfirst=False)
  ```

  **매개변수:**
    - **url** – 보통 데이터베이스 백엔드 이름만 포함하면 되는 문자열 URL입니다.
    - **executor** – `sql`, `*multiparams`, `**params` 인수를 받는 호출 가능 객체입니다. `sql` 매개변수는 보통 [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")의 인스턴스이며, `ExecutableDDLElement.compile()`을 사용하여 문자열로 컴파일할 수 있습니다.

  버전 1.4에 추가: [`create_mock_engine()`](#sqlalchemy.create_mock_engine "sqlalchemy.create_mock_engine") 함수는 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")과 함께 사용하던 이전의 “mock” 엔진 전략을 대체합니다.

  더 보기

  [CREATE TABLE/ DROP TABLE 출력을 문자열로 얻으려면 어떻게 하나요?](../faq/metadata_schema.md#faq-ddl-as-string)

***function* sqlalchemy.engine.make_url(*name_or_url: str | [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")*, *, *keep_blank_values: bool = False*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
  문자열이 주어지면 새 URL 인스턴스를 만듭니다.

  URL의 형식은 일반적으로 [RFC-1738](https://www.ietf.org/rfc/rfc1738.txt)을 따르지만, “scheme” 부분에 대시나 마침표가 아니라 밑줄을 허용하는 것을 포함한 몇 가지 예외가 있습니다.

  [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 전달하면 그대로 반환합니다.

  **매개변수:**
    - **name_or_url** – 문자열 URL이나 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다.
    - **keep_blank_values** –

      True이면 `key=`처럼 값이 비어 있는 쿼리 문자열 매개변수를 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리에 빈 문자열로 유지합니다. 기본값인 False로 두면 값이 비어 있는 매개변수는 생략됩니다. [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 전달할 때는 효과가 없습니다.

      [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")은 기본 설정을 사용하여 문자열 URL을 파싱하므로, 빈 값을 유지해야 하는 문자열 URL은 먼저 [`make_url()`](#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url")로 파싱하고 결과 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달해야 합니다.

      버전 2.1.6에 추가.

  더 보기

  [데이터베이스 URL](#database-urls)

***function* sqlalchemy.create_pool_from_url(*url: str | [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*, *kwargs: Any*) → [Pool](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")**
  주어진 url에서 풀 인스턴스를 만듭니다.

  `poolclass`를 제공하지 않으면 URL에 지정된 방언을 사용하여 풀 클래스를 선택합니다.

  [`create_pool_from_url()`](#sqlalchemy.create_pool_from_url "sqlalchemy.create_pool_from_url")에 전달하는 인수는 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에 전달하는 풀 인수와 동일합니다.

  버전 2.0.10에 추가.

***class* sqlalchemy.engine.URL**
  *상속 원본*: `builtins.tuple`

  데이터베이스에 연결하는 데 사용하는 URL의 구성 요소를 나타냅니다.

  URL은 보통 완전한 형식의 URL 문자열에서 생성하며, 이때 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수는 내부적으로 [`make_url()`](#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수를 사용하여 URL 문자열을 개별 구성 요소로 파싱한 다음, 이를 사용하여 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 생성합니다. 형식이 지정된 URL 문자열을 파싱할 때 파싱 형식은 일반적으로 [RFC-1738](https://www.ietf.org/rfc/rfc1738.txt)을 따르며 몇 가지 예외가 있습니다.

  완전한 형식의 URL 문자열과 함께 [`make_url()`](#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수를 사용하거나, 개별 필드가 주어졌을 때 프로그래밍 방식으로 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 생성하기 위해 [`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 생성자를 사용하여 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 직접 만들 수도 있습니다. 결과 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 문자열 인수 대신 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에 직접 전달할 수 있으며, 그러면 엔진의 생성 과정 안에서 [`make_url()`](#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url")의 사용을 건너뜁니다.

  버전 1.4에서 변경: [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 불변 객체입니다. URL을 만들려면 [`make_url()`](#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수나 [`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 메서드를 사용하세요. [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 수정하려면 [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set")과 [`URL.update_query_dict()`](#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict") 같은 메서드를 사용하여, 수정 사항이 반영된 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환받으세요. 이 변경에 관한 참고 사항은 [The URL object is now immutable](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-5526)을 참고하세요.

  더 보기

  [데이터베이스 URL](#database-urls)

  [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에는 다음 어트리뷰트가 있습니다.

  - [`URL.drivername`](#sqlalchemy.engine.URL.drivername "sqlalchemy.engine.URL.drivername"): `postgresql+psycopg2` 같은 데이터베이스 백엔드와 드라이버 이름
  - [`URL.username`](#sqlalchemy.engine.URL.username "sqlalchemy.engine.URL.username"): 사용자 이름 문자열
  - [`URL.password`](#sqlalchemy.engine.URL.password "sqlalchemy.engine.URL.password"): 비밀번호 문자열
  - [`URL.host`](#sqlalchemy.engine.URL.host "sqlalchemy.engine.URL.host"): 문자열 호스트 이름
  - [`URL.port`](#sqlalchemy.engine.URL.port "sqlalchemy.engine.URL.port"): 정수 포트 번호
  - [`URL.database`](#sqlalchemy.engine.URL.database "sqlalchemy.engine.URL.database"): 문자열 데이터베이스 이름
  - [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query"): 쿼리 문자열을 나타내는 불변 매핑입니다. 키로는 문자열을, 값으로는 문자열이나 문자열의 튜플을 포함합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [create](#sqlalchemy.engine.URL.create)() | 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 만듭니다. |
  | [database](#sqlalchemy.engine.URL.database) | 데이터베이스 이름 |
  | [difference_update_query](#sqlalchemy.engine.URL.difference_update_query)() | [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리에서 주어진 이름을 제거하고 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 반환합니다. |
  | [drivername](#sqlalchemy.engine.URL.drivername) | `postgresql+psycopg2` 같은 데이터베이스 백엔드와 드라이버 이름 |
  | [get_backend_name](#sqlalchemy.engine.URL.get_backend_name)() | 백엔드 이름을 반환합니다. |
  | [get_dialect](#sqlalchemy.engine.URL.get_dialect)() | 이 URL의 드라이버 이름에 대응하는 SQLAlchemy [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 클래스를 반환합니다. |
  | [get_driver_name](#sqlalchemy.engine.URL.get_driver_name)() | 백엔드 이름을 반환합니다. |
  | [host](#sqlalchemy.engine.URL.host) | 호스트 이름이나 IP 번호입니다. 일부 드라이버에서는 데이터 소스 이름일 수도 있습니다. |
  | [normalized_query](#sqlalchemy.engine.URL.normalized_query) | 값을 시퀀스로 정규화한 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리를 반환합니다. |
  | [password](#sqlalchemy.engine.URL.password) | 비밀번호입니다. 보통 문자열이지만 `__str__()` 메서드가 있는 모든 객체일 수도 있습니다. |
  | [port](#sqlalchemy.engine.URL.port) | 정수 포트 번호 |
  | [query](#sqlalchemy.engine.URL.query) | 쿼리 문자열을 나타내는 불변 매핑입니다. 키로는 문자열을, 값으로는 문자열이나 문자열의 튜플을 포함합니다. 예를 들면 다음과 같습니다: |
  | [render_as_string](#sqlalchemy.engine.URL.render_as_string)() | 이 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 문자열로 렌더링합니다. |
  | [set](#sqlalchemy.engine.URL.set)() | 수정 사항이 반영된 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다. |
  | [translate_connect_args](#sqlalchemy.engine.URL.translate_connect_args)() | url 어트리뷰트를 연결 인수의 딕셔너리로 변환합니다. |
  | [update_query_dict](#sqlalchemy.engine.URL.update_query_dict)() | 주어진 딕셔너리로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다. |
  | [update_query_pairs](#sqlalchemy.engine.URL.update_query_pairs)() | 주어진 키/값 쌍의 시퀀스로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다. |
  | [update_query_string](#sqlalchemy.engine.URL.update_query_string)() | 주어진 쿼리 문자열로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다. |
  | [username](#sqlalchemy.engine.URL.username) | 사용자 이름 문자열 |

  ***classmethod* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)create(*drivername: str*, *username: str | None = None*, *password: str | None = None*, *host: str | None = None*, *port: int | None = None*, *database: str | None = None*, *query: Mapping[str, Sequence[str] | str] = {}*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 만듭니다.

    더 보기

    [데이터베이스 URL](#database-urls)

    **매개변수:**
      - **drivername** – 데이터베이스 백엔드의 이름입니다. 이 이름은 sqlalchemy/databases의 모듈이나 서드파티 플러그인에 대응합니다.
      - **username** – 사용자 이름입니다.
      - **password** –

        데이터베이스 비밀번호입니다. 보통 문자열이지만 `str()`로 문자열화할 수 있는 객체일 수도 있습니다.

        참고

        비밀번호 문자열을 [`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create")의 인수로 전달할 때는 URL 인코딩하지 **않아야** 합니다. 문자열에는 입력하는 그대로의 비밀번호 문자가 정확히 포함되어야 합니다.

        참고

        비밀번호를 만드는 객체는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체마다 **한 번만** 문자열화됩니다. 연결마다 비밀번호를 동적으로 생성하려면 [동적 인증 토큰 생성하기](#engines-dynamic-tokens)를 참고하세요.
      - **host** – 호스트의 이름입니다.
      - **port** – 포트 번호입니다.
      - **database** – 데이터베이스 이름입니다.
      - **query** – 연결할 때 방언 및/또는 DBAPI에 전달할, 문자열 키에서 문자열 값으로의 딕셔너리입니다. Python DBAPI에 문자열이 아닌 매개변수를 직접 지정하려면 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.connect_args`](#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 매개변수를 사용하세요. 일관되게 문자열->문자열의 리스트인 딕셔너리는 [`URL.normalized_query`](#sqlalchemy.engine.URL.normalized_query "sqlalchemy.engine.URL.normalized_query")도 참고하세요.

    **반환:**
      새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다.

    버전 1.4에 추가: [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 **불변 이름 있는 튜플**입니다. 또한 `query` 딕셔너리도 불변입니다. URL을 만들려면 `make_url()` 함수나 [`URL.create()`](#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 메서드를 사용하세요. [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 수정하려면 [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set") 메서드와 `URL.update_query()` 메서드를 사용하세요.

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)database*: str | None***
    데이터베이스 이름

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)difference_update_query(*names: Iterable[str]*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리에서 주어진 이름을 제거하고 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    url = url.difference_update_query(["foo", "bar"])
    ```

    [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set")을 다음과 같이 사용하는 것과 동등합니다:

    ```python
    url = url.set(
        query={
            key: url.query[key]
            for key in set(url.query).difference(["foo", "bar"])
        }
    )
    ```

    버전 1.4에 추가.

    더 보기

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")

    [`URL.update_query_dict()`](#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")

    [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set")

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)drivername*: str***
    `postgresql+psycopg2` 같은 데이터베이스 백엔드와 드라이버 이름

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)get_backend_name() → str**
    백엔드 이름을 반환합니다.

    이는 사용 중인 데이터베이스 백엔드에 대응하는 이름이며, [`URL.drivername`](#sqlalchemy.engine.URL.drivername "sqlalchemy.engine.URL.drivername")에서 더하기 기호의 왼쪽 부분입니다.

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)get_dialect(*_is_async: bool = False*) → Type[[Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")]**
    이 URL의 드라이버 이름에 대응하는 SQLAlchemy [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 클래스를 반환합니다.

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)get_driver_name() → str**
    백엔드 이름을 반환합니다.

    이는 사용 중인 DBAPI 드라이버에 대응하는 이름이며, [`URL.drivername`](#sqlalchemy.engine.URL.drivername "sqlalchemy.engine.URL.drivername")에서 더하기 기호의 오른쪽 부분입니다.

    [`URL.drivername`](#sqlalchemy.engine.URL.drivername "sqlalchemy.engine.URL.drivername")에 더하기 기호가 없으면, 드라이버 이름을 얻기 위해 이 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 기본 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 임포트합니다.

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)host*: str | None***
    호스트 이름이나 IP 번호입니다. 일부 드라이버에서는 데이터 소스 이름일 수도 있습니다.

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)normalized_query**
    값을 시퀀스로 정규화한 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리를 반환합니다.

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리에는 쿼리 문자열에 여러 번 지정된 매개변수를 구별하기 위해 문자열 값이나 문자열 값의 시퀀스가 포함될 수 있습니다. 따라서 여러 매개변수를 일반적으로 처리해야 하는 코드는, 존재하는 모든 매개변수가 시퀀스로 제공되도록 이 어트리뷰트를 사용하는 것이 좋습니다. 이는 Python의 `urllib.parse.parse_qs` 함수에서 영감을 받았습니다. 예를 들면 다음과 같습니다:

    ```python
    >>> from sqlalchemy.engine import make_url
    >>> url = make_url(
    ...     "postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt"
    ... )
    >>> url.query
    immutabledict({'alt_host': ('host1', 'host2'), 'ssl_cipher': '/path/to/crt'})
    >>> url.normalized_query
    immutabledict({'alt_host': ('host1', 'host2'), 'ssl_cipher': ('/path/to/crt',)})
    ```

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)password*: str | None***
    비밀번호입니다. 보통 문자열이지만 `__str__()` 메서드가 있는 모든 객체일 수도 있습니다.

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)port*: int | None***
    정수 포트 번호

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)query*: immutabledict***
    쿼리 문자열을 나타내는 불변 매핑입니다. 키로는 문자열을, 값으로는 문자열이나 문자열의 튜플을 포함합니다. 예를 들면 다음과 같습니다:

    ```python
       >>> from sqlalchemy.engine import make_url
       >>> url = make_url(
       ...     "postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt"
       ... )
       >>> url.query
       immutabledict({'alt_host': ('host1', 'host2'), 'ssl_cipher': '/path/to/crt'})

    To create a mutable copy of this mapping, use the ``dict`` constructor::

       mutable_query_opts = dict(url.query)
    ```

    더 보기

    [`URL.normalized_query`](#sqlalchemy.engine.URL.normalized_query "sqlalchemy.engine.URL.normalized_query") - 일관된 처리를 위해 모든 값을 시퀀스로 정규화합니다.

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")의 내용을 변경하는 메서드:

    [`URL.update_query_dict()`](#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")

    [`URL.update_query_string()`](#sqlalchemy.engine.URL.update_query_string "sqlalchemy.engine.URL.update_query_string")

    [`URL.update_query_pairs()`](#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")

    [`URL.difference_update_query()`](#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query")

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)render_as_string(*hide_password: bool = True*) → str**
    이 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 문자열로 렌더링합니다.

    이 메서드는 `__str__()` 메서드나 `__repr__()` 메서드를 사용할 때 사용됩니다. 메서드에는 추가 옵션이 직접 포함되어 있습니다.

    **매개변수:**
      **hide_password** – 기본값은 True입니다. 이를 False로 설정하지 않으면 비밀번호가 문자열에 표시되지 않습니다.

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)set(*drivername: str | None = None*, *username: str | None = None*, *password: str | None = None*, *host: str | None = None*, *port: int | None = None*, *database: str | None = None*, *query: Mapping[str, Sequence[str] | str] | None = None*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    수정 사항이 반영된 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다.

    값은 None이 아니면 사용됩니다. 값을 명시적으로 `None`으로 설정하려면 `namedtuple`에서 가져온 `URL._replace()` 메서드를 사용하세요.

    **매개변수:**
      - **drivername** – 새 drivername
      - **username** – 새 사용자 이름
      - **password** – 새 비밀번호
      - **host** – 새 호스트 이름
      - **port** – 새 포트
      - **query** – 새 쿼리 매개변수이며, 문자열이나 문자열 값의 시퀀스를 참조하는 문자열 키의 dict로 전달합니다. 이전 인수 목록을 완전히 대체합니다.

    **반환:**
      새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다.

    버전 1.4에 추가.

    더 보기

    [`URL.update_query_dict()`](#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)translate_connect_args(*names: List[str] | None = None*, *kw: Any*) → Dict[str, Any]**
    url 어트리뷰트를 연결 인수의 딕셔너리로 변환합니다.

    이 url의 어트리뷰트(host, database, username, password, port)를 일반 딕셔너리로 반환합니다. 기본적으로 어트리뷰트 이름을 키로 사용합니다. 설정되지 않았거나 거짓인 어트리뷰트는 최종 딕셔너리에서 생략됩니다.

    **매개변수:**
      - ****kw** – 선택 사항이며, url 어트리뷰트의 대체 키 이름입니다.
      - **names** – 사용 중단되었습니다. 키워드 기반 대체 이름과 목적이 같지만, 이름을 위치에 따라 원래 이름과 대응시킵니다.

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)update_query_dict(*query_parameters: Mapping[str, Sequence[str] | str]*, *append: bool = False*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    주어진 딕셔너리로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다.

    딕셔너리는 보통 문자열 키와 문자열 값을 포함합니다. 여러 번 표현되는 쿼리 매개변수를 나타내려면 문자열 값의 시퀀스를 전달하세요.

    예를 들면 다음과 같습니다:

    ```python
    >>> from sqlalchemy.engine import make_url
    >>> url = make_url("postgresql+psycopg2://user:pass@host/dbname")
    >>> url = url.update_query_dict(
    ...     {"alt_host": ["host1", "host2"], "ssl_cipher": "/path/to/crt"}
    ... )
    >>> str(url)
    'postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt'
    ```

    **매개변수:**
      - **query_parameters** – 문자열 키와, 문자열이거나 문자열의 시퀀스인 값이 있는 딕셔너리입니다.
      - **append** – True이면 기존 쿼리 문자열의 매개변수가 제거되지 않으며, 새 매개변수가 기존 매개변수에 더해집니다. 기본값인 False로 두면 주어진 쿼리 매개변수에 있는 키가 기존 쿼리 문자열의 키를 대체합니다.

    버전 1.4에 추가.

    더 보기

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")

    [`URL.update_query_string()`](#sqlalchemy.engine.URL.update_query_string "sqlalchemy.engine.URL.update_query_string")

    [`URL.update_query_pairs()`](#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")

    [`URL.difference_update_query()`](#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query")

    [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set")

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)update_query_pairs(*key_value_pairs: Iterable[Tuple[str, str | Sequence[str]]]*, *append: bool = False*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    주어진 키/값 쌍의 시퀀스로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> from sqlalchemy.engine import make_url
    >>> url = make_url("postgresql+psycopg2://user:pass@host/dbname")
    >>> url = url.update_query_pairs(
    ...     [
    ...         ("alt_host", "host1"),
    ...         ("alt_host", "host2"),
    ...         ("ssl_cipher", "/path/to/crt"),
    ...     ]
    ... )
    >>> str(url)
    'postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt'
    ```

    값은 문자열의 시퀀스로도 줄 수 있으며, 이는 각 문자열마다 같은 키를 한 번씩 전달하는 것과 동등합니다. 위의 예는 다음과 같이 표현할 수도 있습니다:

    ```python
    >>> url = make_url("postgresql+psycopg2://user:pass@host/dbname")
    >>> url = url.update_query_pairs(
    ...     [
    ...         ("alt_host", ["host1", "host2"]),
    ...         ("ssl_cipher", "/path/to/crt"),
    ...     ]
    ... )
    >>> str(url)
    'postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt'
    ```

    **매개변수:**
      - **key_value_pairs** – 각각 문자열 키와, 문자열이거나 문자열의 시퀀스인 값을 포함하는 튜플의 시퀀스입니다. 키는 두 번 이상 나올 수 있으며, 그러면 그 값이 모두 주어진 순서대로 결합됩니다.
      - **append** – True이면 기존 쿼리 문자열의 매개변수가 제거되지 않으며, 새 매개변수가 기존 매개변수에 더해집니다. 기본값인 False로 두면 주어진 쿼리 매개변수에 있는 키가 기존 쿼리 문자열의 키를 대체합니다.

    버전 1.4에 추가.

    버전 2.0.58,에서 변경: 2.1.9 두 번 이상 나오는 키를 포함하여 값을 문자열의 시퀀스로 줄 수 있습니다.

    더 보기

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")

    [`URL.difference_update_query()`](#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query")

    [`URL.set()`](#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set")

  ***method* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)update_query_string(*query_string: str*, *append: bool = False*, *, *keep_blank_values: bool = False*) → [URL](#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL")**
    주어진 쿼리 문자열로 [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 매개변수 딕셔너리를 업데이트한 새 [`URL`](#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    >>> from sqlalchemy.engine import make_url
    >>> url = make_url("postgresql+psycopg2://user:pass@host/dbname")
    >>> url = url.update_query_string(
    ...     "alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt"
    ... )
    >>> str(url)
    'postgresql+psycopg2://user:pass@host/dbname?alt_host=host1&alt_host=host2&ssl_cipher=%2Fpath%2Fto%2Fcrt'
    ```

    **매개변수:**
      - **query_string** – 물음표를 포함하지 않는, URL 이스케이프된 쿼리 문자열입니다.
      - **append** – True이면 기존 쿼리 문자열의 매개변수가 제거되지 않으며, 새 매개변수가 기존 매개변수에 더해집니다. 기본값인 False로 두면 주어진 쿼리 매개변수에 있는 키가 기존 쿼리 문자열의 키를 대체합니다.
      - **keep_blank_values** –

        True이면 `key=`처럼 값이 비어 있는 매개변수를 쿼리 딕셔너리에 빈 문자열로 유지합니다. 기본값인 False로 두면 값이 비어 있는 매개변수는 생략됩니다.

        버전 2.1.6에 추가.

    버전 1.4에 추가.

    더 보기

    [`URL.query`](#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")

    [`URL.update_query_dict()`](#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")

  ***attribute* [`sqlalchemy.engine.URL.`](#sqlalchemy.engine.URL)username*: str | None***
    사용자 이름 문자열

## 풀링

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 `connect()` 메서드나 `execute()` 메서드가 호출되면 연결 풀에 연결을 요청합니다. 기본 연결 풀인 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")은 필요에 따라 데이터베이스에 대한 연결을 엽니다. 동시에 문이 실행됨에 따라 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")은 연결 풀을 기본 크기인 5까지 늘리며, 기본적으로 10의 “오버플로”를 허용합니다. [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 본질적으로 연결 풀의 “본거지”이므로, 연결마다 새 엔진을 만들지 말고 애플리케이션 안에서 연결하는 데이터베이스마다 하나의 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 유지해야 합니다.

참고

SQLite 엔진에는 기본적으로 [`QueuePool`](pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용하지 않습니다. SQLite 연결 풀 사용에 관한 자세한 내용은 [SQLite](../dialects/sqlite.md#sqlite-toplevel)을 참고하세요.

연결 풀링에 관한 자세한 정보는 [연결 풀링](pooling.md#pooling-toplevel)을 참고하세요.

## 사용자 정의 DBAPI connect() 인수 / 연결 시 루틴

특수한 연결 방법이 필요한 대다수의 경우, 이 과정을 사용자 정의하기 위해 [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine") 수준에 있는 여러 훅 중 하나를 사용하는 것이 가장 적절합니다. 이는 다음 하위 섹션에서 설명합니다.

### dbapi.connect()에 전달하는 특수 키워드 인수

모든 Python DBAPI는 연결의 기본 사항 외에 추가 인수를 받습니다. 흔한 매개변수로는 문자 집합 인코딩과 시간 초과 값을 지정하는 것이 있으며, 더 복잡한 데이터로는 특수 DBAPI 상수와 객체, SSL 하위 매개변수가 있습니다. 이러한 인수를 복잡하지 않게 전달하는 두 가지 기초적인 방법이 있습니다.

#### URL 쿼리 문자열에 매개변수 추가하기

단순한 문자열 값과 일부 숫자 값 및 불리언 플래그는 URL의 쿼리 문자열에 직접 지정할 수 있는 경우가 많습니다. 흔한 예는 대부분의 MySQL DBAPI처럼 문자 인코딩에 `encoding` 인수를 받는 DBAPI입니다:

```python
engine = create_engine("mysql+pymysql://user:pass@host/test?charset=utf8mb4")
```

쿼리 문자열을 사용하는 장점은 URL에 지정된 DBAPI에 이식할 수 있는 방식으로 구성 파일에 추가 DBAPI 옵션을 지정할 수 있다는 것입니다. 이 수준에서 전달되는 구체적인 매개변수는 SQLAlchemy 방언에 따라 다릅니다. 일부 방언은 모든 인수를 문자열로 전달하지만, 다른 방언은 특정 데이터 타입을 파싱하고 매개변수를 드라이버 수준 DSN과 연결 문자열 같은 다른 위치로 옮깁니다. 현재 이 영역의 방언별 동작은 서로 다르므로, 이 수준에서 특정 매개변수가 지원되는지 확인하려면 사용 중인 특정 방언의 문서를 참고해야 합니다.

팁

주어진 URL에 대해 DBAPI에 전달되는 정확한 인수를 표시하는 일반적인 기법은, 다음과 같이 [`Dialect.create_connect_args()`](internals.md#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드를 직접 사용하는 것입니다:

```python
>>> from sqlalchemy import create_engine
>>> engine = create_engine(
...     "mysql+pymysql://some_user:some_pass@some_host/test?charset=utf8mb4"
... )
>>> args, kwargs = engine.dialect.create_connect_args(engine.url)
>>> args, kwargs
([], {'host': 'some_host', 'database': 'test', 'user': 'some_user', 'password': 'some_pass', 'charset': 'utf8mb4', 'client_flag': 2})
```

위의 `args, kwargs` 쌍은 보통 DBAPI에 `dbapi.connect(*args, **kwargs)`로 전달됩니다.

#### connect_args 딕셔너리 매개변수 사용하기

항상 모든 매개변수가 전달되는 것이 보장되는, `dbapi.connect()` 함수에 매개변수를 전달하는 더 일반적인 방법은 [`create_engine.connect_args`](#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 딕셔너리 매개변수입니다. 이는 쿼리 문자열에 추가했을 때 방언이 달리 처리하지 않는 매개변수와, 특수한 하위 구조나 객체를 DBAPI에 전달해야 하는 경우에 사용할 수 있습니다. 때로는 특정 플래그를 `True` 기호로 보내야 하는데, SQLAlchemy 방언이 이 키워드 인수를 알지 못하여 URL에 제시된 문자열 형식에서 강제 변환하지 못하는 경우도 있습니다. 아래는 연결의 기반 구현을 대체하는 psycopg2 “연결 팩토리”의 사용을 보여 줍니다:

```python
engine = create_engine(
    "postgresql+psycopg2://user:pass@hostname/dbname",
    connect_args={"connection_factory": MyConnectionFactory},
)
```

또 다른 예는 pyodbc “timeout” 매개변수입니다:

```python
engine = create_engine(
    "mssql+pyodbc://user:pass@sqlsrvr?driver=ODBC+Driver+13+for+SQL+Server",
    connect_args={"timeout": 30},
)
```

위의 예는 URL “쿼리 문자열” 매개변수와 [`create_engine.connect_args`](#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine")를 동시에 사용할 수 있다는 것도 보여 줍니다. pyodbc의 경우 “driver” 키워드는 URL 안에서 특별한 의미가 있습니다.

### DBAPI connect() 함수에 매개변수가 전달되는 방식 제어하기

`connect()`에 전달하는 매개변수를 조작하는 것 외에도, [`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 이벤트 훅을 사용하여 DBAPI `connect()` 함수 자체가 호출되는 방식을 더 사용자 정의할 수 있습니다. 이 훅에는 방언이 `connect()`에 보낼 전체 `*args, **kwargs`가 전달됩니다. 그런 다음 이 컬렉션을 제자리에서 수정하여 사용되는 방식을 바꿀 수 있습니다:

```python
from sqlalchemy import event

engine = create_engine("postgresql+psycopg2://user:pass@hostname/dbname")

@event.listens_for(engine, "do_connect")
def receive_do_connect(dialect, conn_rec, cargs, cparams):
    cparams["connection_factory"] = MyConnectionFactory
```

#### 동적 인증 토큰 생성하기

[`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect")는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 수명 동안 바뀔 수 있는 인증 토큰을 동적으로 삽입하는 데도 이상적인 방법입니다. 예를 들어 토큰이 `get_authentication_token()`으로 생성되고 `token` 매개변수로 DBAPI에 전달된다면, 다음과 같이 구현할 수 있습니다:

```python
from sqlalchemy import event

engine = create_engine("postgresql+psycopg2://user@hostname/dbname")

@event.listens_for(engine, "do_connect")
def provide_token(dialect, conn_rec, cargs, cparams):
    cparams["token"] = get_authentication_token()
```

더 보기

[액세스 토큰으로 데이터베이스에 연결하기](../dialects/mssql.md#mssql-pyodbc-access-tokens) - SQL Server를 사용하는 더 구체적인 예

### 연결 후 DBAPI 연결 수정하기, 또는 연결 후 명령 실행하기

SQLAlchemy가 문제없이 만드는 DBAPI 연결이지만, 특수 플래그를 설정하거나 특정 명령을 실행하는 것처럼 완성된 연결을 실제로 사용하기 전에 수정하고 싶은 경우에는, [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 훅이 가장 적절한 훅입니다. 이 훅은 새 연결이 만들어질 때마다 SQLAlchemy가 사용하기 전에 호출됩니다:

```python
from sqlalchemy import event

engine = create_engine("postgresql+psycopg2://user:pass@hostname/dbname")

@event.listens_for(engine, "connect")
def connect(dbapi_connection, connection_record):
    cursor_obj = dbapi_connection.cursor()
    cursor_obj.execute("SET some session variables")
    cursor_obj.close()
```

### DBAPI `connect()` 함수를 완전히 대체하기

마지막으로 [`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 이벤트 훅은 연결을 만들고 반환함으로써 연결 과정을 전적으로 넘겨받을 수도 있게 합니다:

```python
from sqlalchemy import event

engine = create_engine("postgresql+psycopg2://user:pass@hostname/dbname")

@event.listens_for(engine, "do_connect")
def receive_do_connect(dialect, conn_rec, cargs, cparams):
    # return the new DBAPI connection with whatever we'd like to
    # do
    return psycopg2.connect(*cargs, **cparams)
```

[`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 훅은 여전히 사용할 수 있는 이전의 [`create_engine.creator`](#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine") 훅을 대체합니다. [`DialectEvents.do_connect()`](events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect")에는 URL에서 파싱한 완전한 인수도 사용자 정의 함수에 전달된다는 뚜렷한 장점이 있으며, [`create_engine.creator`](#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine")는 그렇지 않습니다.

## 로깅 구성하기

SQLAlchemy에서 정보 로그 출력과 디버그 로그 출력은 Python의 표준 [logging](https://docs.python.org/library/logging.html) 모듈을 사용하여 구현됩니다. 따라서 SQLAlchemy의 로깅은 다른 애플리케이션 및 라이브러리와 표준 방식으로 통합될 수 있습니다. [`create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")에는 로컬 개발 목적으로 `sys.stdout`에 즉시 로깅할 수 있게 하는 두 매개변수 [`create_engine.echo`](#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine")와 [`create_engine.echo_pool`](#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine")도 있습니다. 이 매개변수들은 궁극적으로 아래에서 설명하는 일반 Python 로거와 상호 작용합니다.

이 섹션은 위에 링크된 logging 모듈에 익숙하다고 가정합니다. SQLAlchemy가 수행하는 모든 로깅은 `logging.getLogger('sqlalchemy')`로 사용하는 `sqlalchemy` 네임스페이스 아래에 있습니다. (`logging.basicConfig()` 등으로) 로깅이 구성되었을 때, 켤 수 있는 SA 로거의 일반적인 네임스페이스는 다음과 같습니다.

- `sqlalchemy.engine` - SQL 출력을 제어합니다. SQL 쿼리 출력을 보려면 `logging.INFO`로, 쿼리 + 결과 집합 출력을 보려면 `logging.DEBUG`로 설정하세요. 이 설정은 각각 [`create_engine.echo`](#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine")의 `echo=True`와 `echo="debug"`에 해당합니다.
- `sqlalchemy.pool` - 연결 풀 로깅을 제어합니다. 연결 무효화 이벤트와 재활용 이벤트를 기록하려면 `logging.INFO`로 설정하세요. 모든 풀 체크인과 체크아웃도 추가로 기록하려면 `logging.DEBUG`로 설정하세요. 이 설정은 각각 [`create_engine.echo_pool`](#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine")의 `echo_pool=True`와 `echo_pool="debug"`에 해당합니다.
- `sqlalchemy.dialects` - 특정 방언 안에서 로깅을 사용하는 범위에서 SQL 방언의 사용자 정의 로깅을 제어하며, 그 범위는 일반적으로 아주 적습니다.
- `sqlalchemy.orm` - ORM 안에서 로깅을 사용하는 범위에서 다양한 ORM 함수의 로깅을 제어하며, 그 범위는 일반적으로 아주 적습니다. 매퍼 구성에 관한 몇 가지 최상위 정보를 기록하려면 `logging.INFO`로 설정하세요.

예를 들어 `echo=True` 플래그 대신 Python 로깅을 사용하여 SQL 쿼리를 기록하려면 다음과 같이 합니다:

```python
import logging

logging.basicConfig()
logging.getLogger("sqlalchemy.engine").setLevel(logging.INFO)
```

기본적으로 로그 수준은 `sqlalchemy` 네임스페이스 전체에서 `logging.WARNING`으로 설정되어 있으므로, 달리 로깅이 활성화된 애플리케이션 안에서도 로그 작업이 일어나지 않습니다.

참고

SQLAlchemy [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 현재 로깅 수준이 `logging.INFO`나 `logging.DEBUG`로 감지될 때만 로그 문을 내보내어 Python 함수 호출 오버헤드를 아낍니다. 이 수준은 연결 풀에서 새 연결을 얻을 때만 확인합니다. 따라서 이미 실행 중인 애플리케이션의 로깅 구성을 바꾸면, 현재 활성 상태인 모든 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이나 더 흔하게는 트랜잭션에서 활성 상태인 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") 객체는, 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 얻을 때까지 새 구성에 따라 SQL을 기록하지 않습니다([`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")의 경우 현재 트랜잭션이 끝나고 새 트랜잭션이 시작된 후입니다).

### echo 플래그에 관한 추가 설명

앞에서 언급했듯이 [`create_engine.echo`](#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine") 매개변수와 [`create_engine.echo_pool`](#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine") 매개변수는 `sys.stdout`에 즉시 로깅하는 단축 방법입니다:

```python
>>> from sqlalchemy import create_engine, text
>>> e = create_engine("sqlite://", echo=True, echo_pool="debug")
>>> with e.connect() as conn:
...     print(conn.scalar(text("select 'hi'")))
2020-10-24 12:54:57,701 DEBUG sqlalchemy.pool.impl.SingletonThreadPool Created new connection <sqlite3.Connection object at 0x7f287819ac60>
2020-10-24 12:54:57,701 DEBUG sqlalchemy.pool.impl.SingletonThreadPool Connection <sqlite3.Connection object at 0x7f287819ac60> checked out from pool
2020-10-24 12:54:57,702 INFO sqlalchemy.engine.Engine select 'hi'
2020-10-24 12:54:57,702 INFO sqlalchemy.engine.Engine ()
hi
2020-10-24 12:54:57,703 DEBUG sqlalchemy.pool.impl.SingletonThreadPool Connection <sqlite3.Connection object at 0x7f287819ac60> being returned to pool
2020-10-24 12:54:57,704 DEBUG sqlalchemy.pool.impl.SingletonThreadPool Connection <sqlite3.Connection object at 0x7f287819ac60> rollback-on-return
```

이 플래그의 사용은 대략 다음과 동등합니다:

```python
import logging

logging.basicConfig()
logging.getLogger("sqlalchemy.engine").setLevel(logging.INFO)
logging.getLogger("sqlalchemy.pool").setLevel(logging.DEBUG)
```

이 두 플래그는 기존 로깅 구성과 **독립적으로** 동작하며 `logging.basicConfig()`를 무조건 사용한다는 점에 유의해야 합니다. 이는 기존 로거 구성에 **추가로** 구성되는 효과가 있습니다. 따라서 로그 줄이 중복되지 않게 하려면, **로깅을 명시적으로 구성할 때는 모든 echo 플래그가 항상 False로 설정되어 있도록 하세요**.

### 로깅 이름 설정하기

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 로거 이름은 모듈로 한정된 객체의 클래스 이름으로 설정됩니다. [`sqlalchemy.create_engine()`](#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.logging_name`](#sqlalchemy.create_engine.params.logging_name "sqlalchemy.create_engine") 매개변수와 [`create_engine.pool_logging_name`](#sqlalchemy.create_engine.params.pool_logging_name "sqlalchemy.create_engine") 매개변수를 사용하여 추가 이름으로 이 이름을 더 한정할 수 있습니다. 이 이름은 클래스로 한정된 기존 로깅 이름 뒤에 추가됩니다. 이 사용법은 여러 전역 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스를 동시에 사용하는 애플리케이션에서 로깅할 때 이들을 구별할 수 있도록 권장합니다:

```python
>>> import logging
>>> from sqlalchemy import create_engine
>>> from sqlalchemy import text
>>> logging.basicConfig()
>>> logging.getLogger("sqlalchemy.engine.Engine.myengine").setLevel(logging.INFO)
>>> e = create_engine("sqlite://", logging_name="myengine")
>>> with e.connect() as conn:
...     conn.execute(text("select 'hi'"))
2020-10-24 12:47:04,291 INFO sqlalchemy.engine.Engine.myengine select 'hi'
2020-10-24 12:47:04,292 INFO sqlalchemy.engine.Engine.myengine ()
```

팁

[`create_engine.logging_name`](#sqlalchemy.create_engine.params.logging_name "sqlalchemy.create_engine") 매개변수와 [`create_engine.pool_logging_name`](#sqlalchemy.create_engine.params.pool_logging_name "sqlalchemy.create_engine") 매개변수는 [`create_engine.echo`](#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine") 및 [`create_engine.echo_pool`](#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine")과 함께 사용할 수도 있습니다. 그러나 echo 플래그가 True로 설정되고 로깅 이름이 **없는** 다른 엔진을 만들면 피할 수 없는 이중 로깅 조건이 발생합니다. `sqlalchemy.engine.Engine`에 대한 핸들러가 자동으로 추가되어, 이름이 없는 엔진과 로깅 이름이 있는 엔진의 메시지를 모두 기록하기 때문입니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy import create_engine, text

e1 = create_engine("sqlite://", echo=True, logging_name="myname")
with e1.begin() as conn:
    conn.execute(text("SELECT 1"))

e2 = create_engine("sqlite://", echo=True)
with e2.begin() as conn:
    conn.execute(text("SELECT 2"))

with e1.begin() as conn:
    conn.execute(text("SELECT 3"))
```

위의 시나리오는 `SELECT 3`을 이중으로 기록합니다. 이를 해결하려면 모든 엔진에 `logging_name`을 설정하거나, [`create_engine.echo`](#sqlalchemy.create_engine.params.echo "sqlalchemy.create_engine")와 [`create_engine.echo_pool`](#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine")을 사용하지 않고 명시적인 로거 / 핸들러 설정을 사용하세요.

### 연결별 / 하위 엔진별 토큰 설정하기

버전 1.4.0b2에 추가.

로깅 이름은 수명이 긴 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 설정하기에 적절하지만, 로그 메시지에서 개별 연결 및/또는 트랜잭션을 추적하는 경우처럼 임의로 긴 이름 목록을 수용할 만큼 유연하지는 않습니다.

이 사용 사례에서는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체와 [`Result`](connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 생성하는 로그 메시지 자체를 트랜잭션 식별자나 요청 식별자 같은 추가 토큰으로 보강할 수 있습니다. [`Connection.execution_options.logging_token`](connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options") 매개변수는 연결별 추적 토큰을 설정하는 데 사용할 수 있는 문자열 인수를 받습니다:

```python
>>> from sqlalchemy import create_engine
>>> e = create_engine("sqlite://", echo="debug")
>>> with e.connect().execution_options(logging_token="track1") as conn:
...     conn.execute(text("select 1")).all()
2021-02-03 11:48:45,754 INFO sqlalchemy.engine.Engine [track1] select 1
2021-02-03 11:48:45,754 INFO sqlalchemy.engine.Engine [track1] [raw sql] ()
2021-02-03 11:48:45,754 DEBUG sqlalchemy.engine.Engine [track1] Col ('1',)
2021-02-03 11:48:45,755 DEBUG sqlalchemy.engine.Engine [track1] Row (1,)
```

[`Connection.execution_options.logging_token`](connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options") 매개변수는 [`create_engine.execution_options`](#sqlalchemy.create_engine.params.execution_options "sqlalchemy.create_engine")나 [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")를 통해 엔진이나 하위 엔진에 설정할 수도 있습니다. 이는 새 엔진을 만들지 않고 애플리케이션의 서로 다른 구성 요소에 다른 로깅 토큰을 적용하는 데 유용할 수 있습니다:

```python
>>> from sqlalchemy import create_engine
>>> e = create_engine("sqlite://", echo="debug")
>>> e1 = e.execution_options(logging_token="track1")
>>> e2 = e.execution_options(logging_token="track2")
>>> with e1.connect() as conn:
...     conn.execute(text("select 1")).all()
2021-02-03 11:51:08,960 INFO sqlalchemy.engine.Engine [track1] select 1
2021-02-03 11:51:08,960 INFO sqlalchemy.engine.Engine [track1] [raw sql] ()
2021-02-03 11:51:08,960 DEBUG sqlalchemy.engine.Engine [track1] Col ('1',)
2021-02-03 11:51:08,961 DEBUG sqlalchemy.engine.Engine [track1] Row (1,)

>>> with e2.connect() as conn:
...     conn.execute(text("select 2")).all()
2021-02-03 11:52:05,518 INFO sqlalchemy.engine.Engine [track2] Select 1
2021-02-03 11:52:05,519 INFO sqlalchemy.engine.Engine [track2] [raw sql] ()
2021-02-03 11:52:05,520 DEBUG sqlalchemy.engine.Engine [track2] Col ('1',)
2021-02-03 11:52:05,520 DEBUG sqlalchemy.engine.Engine [track2] Row (1,)
```

### 매개변수 숨기기

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 내보내는 로깅은 특정 문에 있는 SQL 매개변수의 발췌도 나타냅니다. 개인 정보 보호를 위해 이러한 매개변수가 기록되지 않게 하려면 [`create_engine.hide_parameters`](#sqlalchemy.create_engine.params.hide_parameters "sqlalchemy.create_engine") 플래그를 활성화하세요:

```python
>>> e = create_engine("sqlite://", echo=True, hide_parameters=True)
>>> with e.connect() as conn:
...     conn.execute(text("select :some_private_name"), {"some_private_name": "pii"})
2020-10-24 12:48:32,808 INFO sqlalchemy.engine.Engine select ?
2020-10-24 12:48:32,808 INFO sqlalchemy.engine.Engine [SQL parameters hidden due to hide_parameters=True]
```
