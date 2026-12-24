<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/sqlexpressions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQL 표현식

- [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](#how-do-i-render-sql-expressions-as-strings-possibly-with-bound-parameters-inlined)

  - [특정 데이터베이스를 위한 문자열화](#stringifying-for-specific-databases)
  - [바인드 매개변수를 인라인으로 렌더링하기](#rendering-bound-parameters-inline)
  - [“POSTCOMPILE” 매개변수를 바인드 매개변수로 렌더링하기](#rendering-postcompile-parameters-as-bound-parameters)
- [SQL 문을 문자열화할 때 퍼센트 기호가 두 번 나오는 이유는 무엇인가요?](#why-are-percent-signs-being-doubled-up-when-stringifying-sql-statements)
- [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](#i-m-using-op-to-generate-a-custom-operator-and-my-parenthesis-are-not-coming-out-correctly)

  - [괄호 규칙은 왜 이런가요?](#why-are-the-parentheses-rules-like-this)

## SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?

SQLAlchemy Core 문 객체나 표현식 조각, 그리고 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 “문자열화”는 대다수의 간단한 경우 `str()` 내장 함수를 사용하는 것만큼 간단합니다. 아래는 `print` 함수와 함께 사용하는 경우입니다(명시적으로 사용하지 않으면 Python `print` 함수도 `str()`을 자동으로 호출한다는 점에 유의하세요).

```pycon+sql
>>> from sqlalchemy import table, column, select
>>> t = table("my_table", column("x"))
>>> statement = select(t)
>>> print(str(statement))
SELECT my_table.x
FROM my_table
```

`str()` 내장 함수나 그에 상응하는 것은 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 물론 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 등의 모든 문과, 다음과 같은 모든 표현식 조각에도 호출할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import column
>>> print(column("x") == "some value")
x = :x_1
```

### 특정 데이터베이스를 위한 문자열화

문자열화하는 문이나 조각에 데이터베이스별 문자열 형식이 있는 요소가 포함되어 있거나, 특정 종류의 데이터베이스 안에서만 사용할 수 있는 요소가 포함되어 있으면 복잡한 문제가 생깁니다. 이런 경우 대상으로 하는 데이터베이스에 대해 올바른 구문이 아닌 문자열화된 문을 얻거나, 작업이 [`UnsupportedCompilationError`](../core/exceptions.md#sqlalchemy.exc.UnsupportedCompilationError "sqlalchemy.exc.UnsupportedCompilationError") 예외를 일으킬 수 있습니다. 이런 경우에는 대상 데이터베이스를 나타내는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체나 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체를 전달하면서 [`ClauseElement.compile()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 사용하여 문을 문자열화해야 합니다. 예를 들어 아래와 같이 MySQL 데이터베이스 엔진이 있으면 MySQL 방언을 기준으로 문을 문자열화할 수 있습니다:

```python
from sqlalchemy import create_engine

engine = create_engine("mysql+pymysql://scott:tiger@localhost/test")
print(statement.compile(engine))
```

더 직접적으로는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 만들지 않고 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체를 직접 인스턴스화할 수 있습니다. 아래에서는 PostgreSQL 방언을 사용합니다:

```python
from sqlalchemy.dialects import postgresql

print(statement.compile(dialect=postgresql.dialect()))
```

더미 URL로 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 자체를 사용한 다음 `Engine.dialect` 어트리뷰트에 접근하여 어떤 방언이든 조합할 수 있다는 점에 유의하세요. 예를 들어 psycopg2의 방언 객체를 원한다면 다음과 같이 합니다:

```python
e = create_engine("postgresql+psycopg2://")
psycopg2_dialect = e.dialect
```

ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체가 주어졌을 때 [`ClauseElement.compile()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 얻으려면 먼저 `Query.statement` 접근자에 접근하기만 하면 됩니다:

```python
statement = query.statement
print(statement.compile(someengine))
```

### 바인드 매개변수를 인라인으로 렌더링하기

경고

웹 폼이나 다른 사용자 입력 애플리케이션 같은 신뢰할 수 없는 입력에서 받은 문자열 내용에는 이러한 기법을 **절대** 사용하지 마세요. Python 값을 직접적인 SQL 문자열 값으로 강제 변환하는 SQLAlchemy의 기능은 **신뢰할 수 없는 입력에 대해 안전하지 않으며 전달되는 데이터의 타입을 검증하지 않습니다**. 관계형 데이터베이스에 대해 DDL이 아닌 SQL 문을 프로그래밍 방식으로 호출할 때는 항상 바인드 매개변수를 사용하세요.

위의 형식은 Python [DBAPI](../glossary.md#term-DBAPI)에 전달되는 그대로 SQL 문을 렌더링하며, 여기서 바인드 매개변수는 인라인으로 렌더링되지 않습니다. SQLAlchemy는 보통 바인드 매개변수를 문자열화하지 않습니다. 이는 Python DBAPI가 적절히 처리하며, 바인드 매개변수를 우회하는 것이 아마도 현대 웹 애플리케이션에서 가장 널리 악용되는 보안 허점이라는 점은 말할 것도 없습니다. SQLAlchemy는 DDL을 내보내는 경우 같은 특정 상황에서 이 문자열화를 할 수 있는 제한된 기능이 있습니다. 이 기능에 접근하려면 `compile_kwargs`에 전달하는 `literal_binds` 플래그를 사용할 수 있습니다:

```python
from sqlalchemy.sql import table, column, select

t = table("t", column("x"))

s = select(t).where(t.c.x == 5)

# **do not use** with untrusted input!!!
print(s.compile(compile_kwargs={"literal_binds": True}))

# to render for a specific dialect
print(s.compile(dialect=dialect, compile_kwargs={"literal_binds": True}))

# or if you have an Engine, pass as first argument
print(s.compile(some_engine, compile_kwargs={"literal_binds": True}))
```

이 기능은 쿼리의 원시 sql 문자열이 있으면 유용할 수 있는 로깅이나 디버깅 목적으로 주로 제공됩니다.

위의 방식에는 정수와 문자열 같은 기본 타입에만 지원된다는 주의 사항이 있으며, 게다가 미리 설정된 값이 없는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 직접 사용하면 그것도 문자열화할 수 없습니다. 모든 매개변수를 무조건 문자열화하는 방법은 아래에서 자세히 설명합니다.

팁

SQLAlchemy가 모든 데이터 타입의 완전한 문자열화를 지원하지 않는 이유는 세 가지입니다.

1. 이는 DBAPI를 정상적으로 사용할 때 사용 중인 DBAPI가 이미 지원하는 기능입니다. SQLAlchemy 프로젝트가 모든 백엔드의 모든 데이터 타입에 대해 이 기능을 중복해서 구현하는 일을 맡을 수는 없습니다. 이는 상당한 테스트와 지속적인 지원 부담도 발생시키는 불필요한 작업이기 때문입니다.
2. 특정 데이터베이스에 대해 바인드 매개변수를 인라인하여 문자열화한다는 것은, 완전히 문자열화된 이러한 문을 실제로 실행하기 위해 데이터베이스에 전달하는 사용법을 암시합니다. 이는 불필요하고 안전하지 않으며, SQLAlchemy는 어떤 식으로든 이런 사용을 권장하고 싶지 않습니다.
3. 리터럴 값을 렌더링하는 영역은 보안 문제가 보고될 가능성이 가장 큰 영역입니다. SQLAlchemy는 각 DBAPI의 세부 사항을 적절하고 안전하게 처리할 수 있는 DBAPI 드라이버에 안전한 매개변수 문자열화 영역을 가능한 한 맡기려고 합니다.

SQLAlchemy는 의도적으로 리터럴 값의 완전한 문자열화를 지원하지 않으므로, 특정 디버깅 시나리오 안에서 이를 수행하는 기법은 다음과 같습니다. 예로 PostgreSQL `UUID` 데이터 타입을 사용하겠습니다:

```python
import uuid

from sqlalchemy import Column
from sqlalchemy import create_engine
from sqlalchemy import Integer
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    data = Column(UUID)

stmt = select(A).where(A.data == uuid.uuid4())
```

열을 하나의 UUID 값과 비교하는 위의 모델과 문이 있을 때, 인라인 값으로 이 문을 문자열화하는 방법은 다음과 같습니다.

- psycopg2 같은 일부 DBAPI는 리터럴 렌더링 기능에 대한 접근을 제공하는 [mogrify()](https://www.psycopg.org/docs/cursor.html#cursor.mogrify) 같은 도우미 함수를 지원합니다. 이런 기능을 사용하려면 `literal_binds`를 사용하지 않고 SQL 문자열을 렌더링하고, [`SQLCompiler.params`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.params "sqlalchemy.sql.compiler.SQLCompiler.params") 접근자로 매개변수를 별도로 전달하세요:

  ```python
  e = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")

  with e.connect() as conn:
      cursor = conn.connection.cursor()
      compiled = stmt.compile(e)

      print(cursor.mogrify(str(compiled), compiled.params))
  ```

  위의 코드는 psycopg2의 원시 바이트 문자열을 만듭니다.

  ```sql
  b"SELECT a.id, a.data \nFROM a \nWHERE a.data = 'a511b0fc-76da-4c47-a4b4-716a8189b7ac'::uuid"
  ```
- 대상 DBAPI의 적절한 [paramstyle](https://www.python.org/dev/peps/pep-0249/#paramstyle)을 사용하여 [`SQLCompiler.params`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.params "sqlalchemy.sql.compiler.SQLCompiler.params")를 문에 직접 렌더링하세요. 예를 들어 psycopg2 DBAPI는 이름 있는 `pyformat` 스타일을 사용합니다. `render_postcompile`의 의미는 다음 섹션에서 설명합니다. **경고: 이는 안전하지 않습니다. 신뢰할 수 없는 입력을 사용하지 마세요**:

  ```python
  e = create_engine("postgresql+psycopg2://")

  # will use pyformat style, i.e. %(paramname)s for param
  compiled = stmt.compile(e, compile_kwargs={"render_postcompile": True})

  print(str(compiled) % compiled.params)
  ```

  이는 동작하지 않지만 디버깅에는 적합한 문자열을 만듭니다.

  ```sql
  SELECT a.id, a.data
  FROM a
  WHERE a.data = 9eec1209-50b4-4253-b74b-f82461ed80c1
  ```

  `qmark` 같은 위치 paramstyle을 사용하는 또 다른 예입니다. 컴파일된 문에 대해 위치 순서대로 매개변수를 가져오기 위해 [`SQLCompiler.positiontup`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.positiontup "sqlalchemy.sql.compiler.SQLCompiler.positiontup") 컬렉션을 [`SQLCompiler.params`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.params "sqlalchemy.sql.compiler.SQLCompiler.params")와 함께 사용하여, 위의 문을 SQLite 기준으로 렌더링할 수 있습니다:

  ```python
  import re

  e = create_engine("sqlite+pysqlite://")

  # will use qmark style, i.e. ? for param
  compiled = stmt.compile(e, compile_kwargs={"render_postcompile": True})

  # params in positional order
  params = (repr(compiled.params[name]) for name in compiled.positiontup)

  print(re.sub(r"\?", lambda m: next(params), str(compiled)))
  ```

  위의 코드 조각은 다음을 출력합니다.

  ```sql
  SELECT a.id, a.data
  FROM a
  WHERE a.data = UUID('1bd70375-db17-4d8c-94f1-fc2ef3aada26')
  ```
- 사용자 정의 플래그가 있을 때 [사용자 정의 SQL 구성 요소와 컴파일 확장](../core/compiler.md#sqlalchemy-ext-compiler-toplevel) 확장을 사용하여 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 사용자 정의 방식으로 렌더링하세요. 이 플래그는 다른 플래그와 마찬가지로 `compile_kwargs` 딕셔너리를 통해 보냅니다:

  ```python
  from sqlalchemy.ext.compiler import compiles
  from sqlalchemy.sql.expression import BindParameter

  @compiles(BindParameter)
  def _render_literal_bindparam(element, compiler, use_my_literal_recipe=False, **kw):
      if not use_my_literal_recipe:
          # use normal bindparam processing
          return compiler.visit_bindparam(element, **kw)

      # if use_my_literal_recipe was passed to compiler_kwargs,
      # render the value directly
      return repr(element.value)

  e = create_engine("postgresql+psycopg2://")
  print(stmt.compile(e, compile_kwargs={"use_my_literal_recipe": True}))
  ```

  위의 레시피는 다음을 출력합니다.

  ```sql
  SELECT a.id, a.data
  FROM a
  WHERE a.data = UUID('47b154cd-36b2-42ae-9718-888629ab9857')
  ```
- 모델이나 문에 내장된 타입별 문자열화의 경우, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 사용하여 [`TypeDecorator.process_literal_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param") 메서드로 모든 데이터 타입에 대한 사용자 정의 문자열화를 제공할 수 있습니다:

  ```python
  from sqlalchemy import TypeDecorator

  class UUIDStringify(TypeDecorator):
      impl = UUID

      def process_literal_param(self, value, dialect):
          return repr(value)
  ```

  위의 데이터 타입은 모델 안에서 명시적으로 사용하거나, 다음과 같이 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하여 문 안에서 국소적으로 사용해야 합니다

  ```python
  from sqlalchemy import type_coerce

  stmt = select(A).where(type_coerce(A.data, UUIDStringify) == uuid.uuid4())

  print(stmt.compile(e, compile_kwargs={"literal_binds": True}))
  ```

  역시 같은 형식을 출력합니다.

  ```sql
  SELECT a.id, a.data
  FROM a
  WHERE a.data = UUID('47b154cd-36b2-42ae-9718-888629ab9857')
  ```

### “POSTCOMPILE” 매개변수를 바인드 매개변수로 렌더링하기

SQLAlchemy에는 [`BindParameter.expanding`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter.params.expanding "sqlalchemy.sql.expression.BindParameter")이라는 바인드 매개변수의 변형이 있습니다. 이는 “나중에 평가되는” 매개변수로, SQL 구성 요소가 컴파일될 때 중간 상태로 렌더링된 다음, 실제 알려진 값이 전달되는 문 실행 시점에 추가로 처리됩니다. “확장” 매개변수는 기본적으로 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 표현식에 사용됩니다. 그래서 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")의 특정 호출에 전달되는 실제 값 목록과 독립적으로 SQL 문자열을 안전하게 캐시할 수 있습니다:

```python
>>> stmt = select(A).where(A.id.in_([1, 2, 3]))
```

실제 바인드 매개변수 기호로 IN 절을 렌더링하려면 [`ClauseElement.compile()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile")에 `render_postcompile=True` 플래그를 사용하세요.

```pycon+sql
>>> e = create_engine("postgresql+psycopg2://")
>>> print(stmt.compile(e, compile_kwargs={"render_postcompile": True}))
SELECT a.id, a.data
FROM a
WHERE a.id IN (%(id_1_1)s, %(id_1_2)s, %(id_1_3)s)
```

바인드 매개변수의 렌더링에 관한 앞 섹션에서 설명한 `literal_binds` 플래그는 `render_postcompile`을 자동으로 True로 설정합니다. 따라서 단순한 정수/문자열이 있는 문은 직접 문자열화할 수 있습니다.

```pycon+sql
# render_postcompile is implied by literal_binds
>>> print(stmt.compile(e, compile_kwargs={"literal_binds": True}))
SELECT a.id, a.data
FROM a
WHERE a.id IN (1, 2, 3)
```

[`SQLCompiler.params`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.params "sqlalchemy.sql.compiler.SQLCompiler.params")와 [`SQLCompiler.positiontup`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.positiontup "sqlalchemy.sql.compiler.SQLCompiler.positiontup")도 `render_postcompile`과 호환되므로, 인라인 바인드 매개변수를 렌더링하는 앞의 레시피는 SQLite의 위치 형식처럼 여기서도 같은 방식으로 동작합니다.

```pycon+sql
>>> u1, u2, u3 = uuid.uuid4(), uuid.uuid4(), uuid.uuid4()
>>> stmt = select(A).where(A.data.in_([u1, u2, u3]))

>>> import re
>>> e = create_engine("sqlite+pysqlite://")
>>> compiled = stmt.compile(e, compile_kwargs={"render_postcompile": True})
>>> params = (repr(compiled.params[name]) for name in compiled.positiontup)
>>> print(re.sub(r"\?", lambda m: next(params), str(compiled)))
SELECT a.id, a.data
FROM a
WHERE a.data IN (UUID('aa1944d6-9a5a-45d5-b8da-0ba1ef0a4f38'), UUID('a81920e6-15e2-4392-8a3c-d775ffa9ccd2'), UUID('b5574cdb-ff9b-49a3-be52-dbc89f087bfa'))
```

경고

기억하세요. 데이터베이스에 문을 보낼 때 바인드 매개변수의 사용을 우회하여 리터럴 값을 문자열화하는 위의 **모든** 코드 레시피는 **다음의 경우에만 사용해야 합니다**.

1. **디버깅 목적으로만** 사용하고
2. 문자열을 **실제 운영 데이터베이스에 전달하지 않으며**
3. **로컬의 신뢰할 수 있는 입력**에만 사용할 때

리터럴 값의 문자열화에 관한 위의 레시피는 **어떤 식으로도 안전하지 않으며 운영 데이터베이스에 절대 사용해서는 안 됩니다**.

## SQL 문을 문자열화할 때 퍼센트 기호가 두 번 나오는 이유는 무엇인가요?

많은 [DBAPI](../glossary.md#term-DBAPI) 구현은 `pyformat`이나 `format` [paramstyle](https://www.python.org/dev/peps/pep-0249/#paramstyle)을 사용하며, 이들의 구문에는 필연적으로 퍼센트 기호가 들어갑니다. 이렇게 하는 대부분의 DBAPI는 다른 이유로 사용하는 퍼센트 기호가 사용하는 문의 문자열 형식에서 두 번 나올 것(즉 이스케이프될 것)으로 예상합니다. 예를 들면 다음과 같습니다.

```sql
SELECT a, b FROM some_table WHERE a = %s AND c = %s AND num %% modulus = 0
```

SQLAlchemy가 기반 DBAPI에 SQL 문을 전달할 때 바인드 매개변수의 치환은 Python 문자열 보간 연산자 `%`와 같은 방식으로 동작하며, 많은 경우 DBAPI가 실제로 이 연산자를 직접 사용합니다. 위에서 바인드 매개변수의 치환은 다음과 같습니다.

```sql
SELECT a, b FROM some_table WHERE a = 5 AND c = 10 AND num % modulus = 0
```

PostgreSQL(기본 DBAPI는 psycopg)과 MySQL(기본 DBAPI는 mysqlclient) 같은 데이터베이스의 기본 컴파일러에는 다음과 같은 퍼센트 기호 이스케이프 동작이 있습니다.

```pycon+sql
>>> from sqlalchemy import table, column
>>> from sqlalchemy.dialects import postgresql
>>> t = table("my_table", column("value % one"), column("value % two"))
>>> print(t.select().compile(dialect=postgresql.dialect()))
SELECT my_table."value %% one", my_table."value %% two"
FROM my_table
```

이런 방언을 사용할 때 바인드 매개변수 기호를 포함하지 않는 비DBAPI 문을 원한다면, 퍼센트 기호를 제거하는 한 가지 빠른 방법은 Python의 `%` 연산자를 직접 사용하여 빈 매개변수 집합을 치환하는 것입니다.

```pycon+sql
>>> strstmt = str(t.select().compile(dialect=postgresql.dialect()))
>>> print(strstmt % ())
SELECT my_table."value % one", my_table."value % two"
FROM my_table
```

다른 방법은 사용하는 방언에 다른 매개변수 스타일을 설정하는 것입니다. 모든 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 구현은 그 방언의 컴파일러가 주어진 매개변수 스타일을 사용하게 하는 `paramstyle` 매개변수를 받습니다. 아래에서는 컴파일에 사용하는 방언 안에 매우 흔한 `named` 매개변수 스타일을 설정하여, SQL의 컴파일된 형식에서 퍼센트 기호가 더 이상 의미를 갖지 않고 이스케이프되지 않게 합니다.

```pycon+sql
>>> print(t.select().compile(dialect=postgresql.dialect(paramstyle="named")))
SELECT my_table."value % one", my_table."value % two"
FROM my_table
```

## op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다

[`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드를 사용하면 SQLAlchemy가 알지 못하는 사용자 정의 데이터베이스 연산자를 만들 수 있습니다.

```pycon+sql
>>> print(column("q").op("->")(column("p")))
q -> p
```

그러나 복합 표현식의 오른쪽에 사용하면 예상대로 괄호를 생성하지 않습니다.

```pycon+sql
>>> print((column("q1") + column("q2")).op("->")(column("p")))
q1 + q2 -> p
```

위에서는 아마도 `(q1 + q2) -> p`를 원할 것입니다.

이 경우의 해결책은 [`Operators.op.precedence`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.precedence "sqlalchemy.sql.expression.Operators.op") 매개변수를 사용하여 연산자의 우선순위를 높은 숫자로 설정하는 것입니다. 100이 최댓값이며, 현재 SQLAlchemy 연산자가 사용하는 가장 높은 숫자는 15입니다.

```pycon+sql
>>> print((column("q1") + column("q2")).op("->", precedence=100)(column("p")))
(q1 + q2) -> p
```

[`ColumnElement.self_group()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.self_group "sqlalchemy.sql.expression.ColumnElement.self_group") 메서드를 사용하여 이항 표현식(예: 왼쪽/오른쪽 피연산자와 연산자가 있는 표현식)을 괄호로 묶도록 강제할 수도 있습니다.

```pycon+sql
>>> print((column("q1") + column("q2")).self_group().op("->")(column("p")))
(q1 + q2) -> p
```

### 괄호 규칙은 왜 이런가요?

많은 데이터베이스는 괄호가 지나치게 많거나 예상하지 못한 특이한 위치에 괄호가 있으면 오류를 냅니다. 따라서 SQLAlchemy는 그룹화를 바탕으로 괄호를 생성하지 않고, 연산자 우선순위를 사용하며 연산자가 결합적인 것으로 알려져 있으면 그것도 사용하여 괄호를 최소한으로 생성합니다. 그렇지 않으면 다음과 같은 표현식은:

```python
column("a") & column("b") & column("c") & column("d")
```

다음을 만듭니다.

```sql
(((a AND b) AND c) AND d)
```

이것은 괜찮지만 아마도 사람들을 성가시게 할 것입니다(그리고 버그로 보고될 것입니다). 다른 경우에는 데이터베이스를 혼란스럽게 할 가능성이 더 크거나 최소한 가독성을 해치는 결과로 이어집니다. 예를 들면 다음과 같습니다:

```python
column("q", ARRAY(Integer, dimensions=2))[5][6]
```

다음을 만듭니다.

```sql
((q[5])[6])
```

`"(x) = 7"` 같은 것이 나오는 극단적인 경우도 있으며, 데이터베이스는 그것도 정말 좋아하지 않습니다. 따라서 괄호 처리는 단순하게 괄호를 붙이지 않고, 연산자 우선순위와 결합성을 사용하여 그룹화를 결정합니다.

[`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")의 경우 우선순위 값의 기본값은 0입니다.

[`Operators.op.precedence`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.precedence "sqlalchemy.sql.expression.Operators.op")의 기본값을 100, 즉 가장 높은 값으로 하면 어떻게 될까요? 그러면 다음 표현식은 괄호를 더 만들지만 그 밖에는 괜찮습니다. 즉 다음 두 가지는 동등합니다.

```pycon+sql
>>> print((column("q") - column("y")).op("+", precedence=100)(column("z")))
(q - y) + z
>>> print((column("q") - column("y")).op("+")(column("z")))
q - y + z
```

그러나 다음 두 가지는 동등하지 않습니다.

```pycon+sql
>>> print(column("q") - column("y").op("+", precedence=100)(column("z")))
q - y + z
>>> print(column("q") - column("y").op("+")(column("z")))
q - (y + z)
```

현재로서는 연산자 우선순위와 결합성을 바탕으로 괄호 처리를 하는 한, 우선순위가 주어지지 않은 일반 연산자에 대해 모든 경우에 동작하는 자동 괄호 처리 방법이 정말로 있는지 분명하지 않습니다. 사용자 정의 op의 우선순위가 다른 연산자보다 낮기를 원할 때도 있고 높기를 원할 때도 있기 때문입니다.

왼쪽의 복합 표현식은 항상 해를 끼치지 않고 괄호로 묶을 수 있다고 가정하여, `op()`가 호출될 때 위의 “이항” 표현식이 `self_group()` 메서드의 사용을 강제하게 하는 것이 가능할지도 모릅니다. 아마도 언젠가는 이 변경을 할 수 있겠지만, 당분간은 괄호 규칙을 내부적으로 더 일관되게 유지하는 것이 더 안전한 방식으로 보입니다.

더 보기

[괄호와 그룹화](../core/operators.md#operators-parentheses) - 연산자 레퍼런스에 있습니다.
