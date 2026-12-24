<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/dbapi_transactions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [연결 수립하기 - Engine](engine.md) | 다음: [데이터베이스 메타데이터로 작업하기](metadata.md)

# 트랜잭션과 DBAPI로 작업하기

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체가 준비되었으니 이제 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 기본 동작과 주요 엔드포인트인 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 살펴보겠습니다. 이러한 객체에 대한 ORM의 [facade](../glossary.md#term-facade)인 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")도 소개합니다.

**ORM 독자를 위한 참고 사항**

ORM을 사용할 때 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 관리합니다. 최신 SQLAlchemy의 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 아래에서 설명하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 거의 똑같은 트랜잭션 및 SQL 실행 패턴을 강조합니다. 따라서 이 하위 섹션은 Core 중심이지만 여기 나오는 모든 개념은 ORM 사용과도 관련이 있으며, ORM을 배우는 모든 사람에게 권장됩니다. 이 섹션의 끝에서 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 사용하는 실행 패턴을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 비교합니다.

SQLAlchemy의 주요 기능인 SQLAlchemy 표현식 언어를 아직 소개하지 않았으므로, 이 패키지에 있는 간단한 구성 요소인 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용해 SQL 문을 **텍스트 SQL**로 작성하겠습니다. 일상적인 SQLAlchemy 사용에서 텍스트 SQL은 일반적인 방식이 아니라 예외이니 안심하세요. 하지만 언제든지 사용할 수 있습니다.

## 연결 얻기

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 목적은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 제공하여 데이터베이스에 연결하는 것입니다. Core를 직접 사용할 때 데이터베이스와의 모든 상호작용은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 통해 이루어집니다. [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 데이터베이스에 대해 열린 리소스를 만들기 때문에 이 객체의 사용을 특정 컨텍스트로 제한하는 것이 좋습니다. 가장 좋은 방법은 [with 문](https://docs.python.org/3/reference/compound_stmts.html#with)이라고도 하는 Python 컨텍스트 관리자를 사용하는 것입니다. 아래에서는 텍스트 SQL 문을 사용해 “Hello World”를 표시합니다. 텍스트 SQL은 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")라는 구성 요소로 만들며, 이에 대해서는 나중에 더 자세히 설명합니다.

```pycon+sql
>>> from sqlalchemy import text

>>> with engine.connect() as conn:
...     result = conn.execute(text("select 'hello world'"))
...     print(result.all())
BEGIN (implicit)
select 'hello world'
[...] ()
[('hello world',)]
ROLLBACK
```

위의 예에서 컨텍스트 관리자는 데이터베이스 연결을 만들고 트랜잭션 안에서 작업을 실행합니다. Python DBAPI의 기본 동작은 트랜잭션이 항상 진행 중인 것입니다. 연결이 [released](../glossary.md#term-released) 상태가 되면 트랜잭션을 끝내기 위해 ROLLBACK이 실행됩니다. 트랜잭션은 **자동으로 커밋되지 않습니다**. 데이터를 커밋하려면 다음 섹션에서 볼 것처럼 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")을 호출해야 합니다.

팁

특수한 경우를 위해 “autocommit” 모드를 사용할 수 있습니다. 이에 대해서는 [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit) 섹션에서 설명합니다.

SELECT의 결과는 나중에 설명할 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")라는 객체로 반환되었습니다. 지금은 이 객체를 “connect” 블록 안에서 사용하고, 연결의 범위 밖에서는 사용하지 않는 것이 가장 좋다는 점만 덧붙이겠습니다.

## 변경 사항 커밋하기

방금 DBAPI 연결이 자동으로 커밋하지 않는다는 것을 배웠습니다. 데이터를 커밋하고 싶다면 어떻게 해야 할까요? 위의 예를 바꾸어 테이블을 만들고 데이터를 삽입한 다음, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 있는 블록 **안에서** [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드로 트랜잭션을 커밋할 수 있습니다.

```pycon+sql
# "commit as you go"
>>> with engine.connect() as conn:
...     conn.execute(text("CREATE TABLE some_table (x int, y int)"))
...     conn.execute(
...         text("INSERT INTO some_table (x, y) VALUES (:x, :y)"),
...         [{"x": 1, "y": 1}, {"x": 2, "y": 4}],
...     )
...     conn.commit()
BEGIN (implicit)
CREATE TABLE some_table (x int, y int)
[...] ()
<sqlalchemy.engine.cursor.CursorResult object at 0x...>
INSERT INTO some_table (x, y) VALUES (?, ?)
[...] [(1, 1), (2, 4)]
<sqlalchemy.engine.cursor.CursorResult object at 0x...>
COMMIT
```

위에서는 “CREATE TABLE” 문 [[1]](#id2)과 매개변수화된 “INSERT” 문이라는 두 개의 SQL 문을 실행합니다(매개변수화 구문은 나중에 [여러 매개변수 보내기](#tutorial-multiple-parameters)에서 설명합니다). 블록에서 수행한 작업을 커밋하기 위해, 트랜잭션을 커밋하는 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드를 호출합니다. 그 후에도 SQL 문을 계속 더 실행하고, 그 문에 대해 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")을 다시 호출할 수 있습니다. SQLAlchemy는 이 방식을 **진행하면서 커밋하기(commit as you go)**라고 부릅니다.

데이터를 커밋하는 또 다른 방식도 있습니다. “connect” 블록을 처음부터 트랜잭션 블록으로 선언할 수 있습니다. 이렇게 하려면 연결을 얻을 때 [`Engine.connect()`](../core/connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드 대신 [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 메서드를 사용합니다. 이 메서드는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 범위를 관리할 뿐 아니라 모든 것을 트랜잭션으로 감싸서, 블록이 성공하면 끝에서 COMMIT을, 예외가 발생하면 ROLLBACK을 수행합니다. 이 방식을 **한 번 시작하기(begin once)**라고 합니다.

```pycon+sql
# "begin once"
>>> with engine.begin() as conn:
...     conn.execute(
...         text("INSERT INTO some_table (x, y) VALUES (:x, :y)"),
...         [{"x": 6, "y": 8}, {"x": 9, "y": 10}],
...     )
BEGIN (implicit)
INSERT INTO some_table (x, y) VALUES (?, ?)
[...] [(6, 8), (9, 10)]
<sqlalchemy.engine.cursor.CursorResult object at 0x...>
COMMIT
```

“begin once” 방식은 더 짧고 블록 전체의 의도를 처음부터 보여 주므로 대체로 이 방식을 우선하는 것이 좋습니다. 그러나 이 튜토리얼에서는 시연 목적에 더 유연한 “commit as you go” 방식을 사용합니다.

“BEGIN (implicit)”이란 무엇인가요?

트랜잭션 블록의 시작 부분에 “BEGIN (implicit)”이라는 로그 줄이 있는 것을 보았을 것입니다. 여기서 “implicit”은 SQLAlchemy가 데이터베이스에 **실제로 어떤 명령도 보내지 않았다**는 뜻입니다. 단지 이 지점을 DBAPI의 암시적 트랜잭션이 시작되는 곳으로 간주할 뿐입니다. 예를 들어 [이벤트 훅](../core/events.md#core-sql-events)을 등록하여 이 이벤트를 가로챌 수 있습니다.

[[1](#id1)]

[DDL](../glossary.md#term-DDL)은 테이블과 같은 스키마 수준의 구성 요소를 만들거나 수정하거나 제거하도록 데이터베이스에 지시하는 SQL의 하위 집합을 가리킵니다. 많은 데이터베이스가 트랜잭션 DDL을 사용하여 트랜잭션이 커밋될 때까지 스키마 변경이 적용되지 않으므로, “CREATE TABLE”과 같은 DDL은 COMMIT으로 끝나는 트랜잭션 블록 안에 있어야 합니다. 그러나 나중에 보겠지만, 보통은 더 높은 수준의 작업의 일부로 SQLAlchemy가 DDL 시퀀스를 대신 실행하게 하므로 일반적으로 COMMIT을 신경 쓸 필요가 없습니다.

## 문 실행의 기초

지금까지 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")라는 메서드를 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")라는 객체와 함께 사용해 데이터베이스에 대해 SQL 문을 실행하고 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")라는 객체를 반환받는 몇 가지 예를 보았습니다. 이 섹션에서는 이러한 구성 요소의 동작 방식과 상호작용을 더 자세히 살펴봅니다.

이 섹션의 내용은 대부분 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드를 사용하는 최신 ORM 사용에도 똑같이 적용됩니다. 이 메서드는 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 매우 비슷하게 동작하며, ORM 결과 행도 Core가 사용하는 것과 같은 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 인터페이스로 전달됩니다.

### 행 가져오기

먼저 앞에서 삽입한 행을 활용해, 만든 테이블에 텍스트 SELECT 문을 실행하면서 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 더 자세히 살펴보겠습니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(text("SELECT x, y FROM some_table"))
...     for row in result:
...         print(f"x: {row.x}  y: {row.y}")
BEGIN (implicit)
SELECT x, y FROM some_table
[...] ()
x: 1  y: 1
x: 2  y: 4
x: 6  y: 8
x: 9  y: 10
ROLLBACK
```

위에서 실행한 “SELECT” 문자열은 테이블의 모든 행을 선택했습니다. 반환된 객체는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")라고 하며, 결과 행으로 이루어진 이터러블 객체를 나타냅니다.

[`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")에는 행을 가져오고 변환하는 메서드가 많이 있습니다. 예를 들어 앞에서 본 [`Result.all()`](../core/connections.md#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") 메서드는 모든 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 리스트를 반환합니다. 또한 Python 이터레이터 인터페이스를 구현하므로 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 컬렉션을 직접 순회할 수 있습니다.

[`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 자체는 Python의 [네임드 튜플](https://docs.python.org/3/library/collections.html#collections.namedtuple)처럼 동작하도록 만들어졌습니다. 아래에서는 행에 접근하는 여러 방법을 보여 줍니다.

- **튜플 할당** - 가장 Python다운 방식으로, 각 행을 받을 때 위치에 따라 변수에 할당합니다.

  ```python
  result = conn.execute(text("select x, y from some_table"))

  for x, y in result:
      ...
  ```
- **정수 인덱스** - 튜플은 Python 시퀀스이므로 일반적인 정수 접근도 가능합니다.

  ```python
  result = conn.execute(text("select x, y from some_table"))

  for row in result:
      x = row[0]
  ```
- **어트리뷰트 이름** - 이 객체는 Python 네임드 튜플이므로 각 열의 이름과 일치하는 동적 어트리뷰트 이름을 갖습니다. 이 이름은 보통 SQL 문이 각 행의 열에 부여하는 이름입니다. 대체로 충분히 예측할 수 있고 레이블로 제어할 수도 있지만, 덜 명확하게 정의된 경우에는 데이터베이스별 동작의 영향을 받을 수 있습니다:

  ```python
  result = conn.execute(text("select x, y from some_table"))

  for row in result:
      y = row.y

      # illustrate use with Python f-strings
      print(f"Row: {row.x} {y}")
  ```
- **매핑 접근** - 행을 Python **매핑** 객체, 즉 본질적으로 일반적인 `dict` 객체에 대한 Python 인터페이스의 읽기 전용 버전으로 받으려면, [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") 수정자를 사용해 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 객체로 **변환**할 수 있습니다. 이는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 대신 딕셔너리와 비슷한 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체를 산출하는 결과 객체입니다:

  ```python
  result = conn.execute(text("select x, y from some_table"))

  for dict_row in result.mappings():
      x = dict_row["x"]
      y = dict_row["y"]
  ```

### 매개변수 보내기

앞의 INSERT 예에서 보았듯이 SQL 문에는 보통 문 자체와 함께 전달할 데이터가 따라옵니다. 따라서 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드는 [bound parameters](../glossary.md#term-bound-parameters)라고 하는 매개변수도 받습니다. 기초적인 예로, “y” 값이 함수에 전달된 특정 값보다 큰 행처럼 특정 기준을 충족하는 행만으로 SELECT 문을 제한하고 싶은 경우를 들 수 있습니다.

SQL 문을 고정된 상태로 유지하고 드라이버가 값을 올바르게 처리할 수 있도록, “y”라는 새 매개변수를 지정하는 WHERE 기준을 문에 추가합니다. [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 콜론 형식인 “`:y`”로 이를 받습니다. 그런 다음 “`:y`”의 실제 값을 딕셔너리 형태로 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 두 번째 인수에 전달합니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(text("SELECT x, y FROM some_table WHERE y > :y"), {"y": 2})
...     for row in result:
...         print(f"x: {row.x}  y: {row.y}")
BEGIN (implicit)
SELECT x, y FROM some_table WHERE y > ?
[...] (2,)
x: 2  y: 4
x: 6  y: 8
x: 9  y: 10
ROLLBACK
```

로그로 남은 SQL 출력에서 바인딩된 매개변수 `:y`가 SQLite 데이터베이스로 전송될 때 물음표로 변환된 것을 볼 수 있습니다. SQLite 데이터베이스 드라이버가 DBAPI 사양이 허용하는 여섯 가지 형식 중 하나인 “qmark 매개변수 스타일”이라는 형식을 사용하기 때문입니다. SQLAlchemy는 이러한 형식을 하나로 추상화하며, 그것이 콜론을 사용하는 “named” 형식입니다.

항상 바인딩된 매개변수를 사용하세요

이 섹션의 첫머리에서 말했듯이 텍스트 SQL은 SQLAlchemy로 작업하는 일반적인 방식이 아닙니다. 그러나 텍스트 SQL을 사용할 때 Python 리터럴 값은 정수나 날짜처럼 문자열이 아닌 값이라도 **절대로 SQL 문자열에 직접 문자열로 넣어서는 안 되며**, **항상** 매개변수를 사용해야 합니다. 이는 신뢰할 수 없는 데이터를 다룰 때 SQL 삽입 공격을 피하는 방법으로 가장 잘 알려져 있습니다. 하지만 SQLAlchemy 방언이나 DBAPI가 들어오는 입력을 백엔드에 맞게 올바르게 처리할 수 있게 해 주기도 합니다. 순수한 텍스트 SQL을 사용하는 경우가 아니라면, SQLAlchemy의 Core 표현식 API는 적절한 곳에서 Python 리터럴 값이 바인딩된 매개변수로 전달되도록 보장합니다.

### 여러 매개변수 보내기

[변경 사항 커밋하기](#tutorial-committing-data)의 예에서 INSERT 문을 실행했을 때, 한 번에 여러 행을 데이터베이스에 INSERT할 수 있었던 것처럼 보였습니다. “INSERT”, “UPDATE”, “DELETE”와 같은 [DML](../glossary.md#term-DML) 문에서는 딕셔너리 하나 대신 딕셔너리의 리스트를 전달하여 **여러 매개변수 집합**을 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 보낼 수 있습니다. 이는 하나의 SQL 문을 매개변수 집합마다 한 번씩 여러 번 호출해야 함을 나타냅니다. 이 실행 방식을 [executemany](../glossary.md#term-executemany)라고 합니다.

```pycon+sql
>>> with engine.connect() as conn:
...     conn.execute(
...         text("INSERT INTO some_table (x, y) VALUES (:x, :y)"),
...         [{"x": 11, "y": 12}, {"x": 13, "y": 14}],
...     )
...     conn.commit()
BEGIN (implicit)
INSERT INTO some_table (x, y) VALUES (?, ?)
[...] [(11, 12), (13, 14)]
<sqlalchemy.engine.cursor.CursorResult object at 0x...>
COMMIT
```

위의 작업은 매개변수 집합마다 주어진 INSERT 문을 한 번씩 실행하는 것과 같습니다. 다만 많은 행에서 더 나은 성능을 내도록 최적화됩니다.

“execute”와 “executemany”의 핵심적인 동작 차이는, 후자는 문에 RETURNING 절이 포함되어 있어도 결과 행의 반환을 지원하지 않는다는 점입니다. 유일한 예외는 이 튜토리얼의 뒷부분인 [INSERT 문 사용하기](data_insert.md#tutorial-core-insert)에서 소개하는 Core의 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소를 사용하면서 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드로 RETURNING도 지정하는 경우입니다. 이 경우 SQLAlchemy는 특별한 로직으로 INSERT 문을 재구성하여, RETURNING을 지원하면서도 많은 행에 대해 호출할 수 있게 합니다.

더 보기

[executemany](../glossary.md#term-executemany) - [용어집](../glossary.md)에서 대부분의 “executemany” 실행에 사용되는 DBAPI 수준의 [cursor.executemany()](https://peps.python.org/pep-0249/#executemany) 메서드를 설명합니다.

[INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) - [엔진과 연결 다루기](../core/connections.md#connections-toplevel)에서 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")이 “executemany” 실행으로 결과 집합을 전달하기 위해 사용하는 특수한 로직을 설명합니다.

## ORM Session으로 실행하기

앞에서 말했듯이 위의 패턴과 예제는 대부분 ORM에도 적용됩니다. 따라서 튜토리얼이 진행되면서 각 패턴을 Core와 ORM 사용의 관점에서 함께 보여 줄 수 있도록 여기서 그 사용법을 소개합니다.

ORM을 사용할 때 트랜잭션 및 데이터베이스와 상호작용하는 기본 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이라고 합니다. 최신 SQLAlchemy에서 이 객체는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 매우 비슷한 방식으로 사용됩니다. 실제로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하면 내부적으로 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 참조하고 이를 사용해 SQL을 실행합니다.

ORM이 아닌 구성 요소와 함께 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하면 주어진 SQL 문을 그대로 전달하며, 일반적으로 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 직접 사용할 때와 크게 다르게 동작하지 않습니다. 따라서 여기서는 이미 배운 간단한 텍스트 SQL 작업을 기준으로 설명할 수 있습니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만드는 패턴은 몇 가지가 있지만, 여기서는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하는 방식과 정확히 대응하는 가장 기본적인 패턴을 보여 줍니다. 바로 컨텍스트 관리자 안에서 생성하는 것입니다.

```pycon+sql
>>> from sqlalchemy.orm import Session

>>> stmt = text("SELECT x, y FROM some_table WHERE y > :y ORDER BY x, y")
>>> with Session(engine) as session:
...     result = session.execute(stmt, {"y": 6})
...     for row in result:
...         print(f"x: {row.x}  y: {row.y}")
BEGIN (implicit)
SELECT x, y FROM some_table WHERE y > ? ORDER BY x, y
[...] (6,)
x: 6  y: 8
x: 9  y: 10
x: 11  y: 12
x: 13  y: 14
ROLLBACK
```

위의 예는 앞 섹션인 [매개변수 보내기](#tutorial-sending-parameters)의 예와 비교할 수 있습니다. `with engine.connect() as conn` 호출을 `with Session(engine) as session`으로 바로 바꾼 다음, [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 사용할 때와 똑같이 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드를 사용합니다.

또한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 마찬가지로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드를 사용하는 “commit as you go” 동작을 제공합니다. 아래에서는 텍스트 UPDATE 문으로 데이터 일부를 변경하는 예를 보여 줍니다.

```pycon+sql
>>> with Session(engine) as session:
...     result = session.execute(
...         text("UPDATE some_table SET y=:y WHERE x=:x"),
...         [{"x": 9, "y": 11}, {"x": 13, "y": 15}],
...     )
...     session.commit()
BEGIN (implicit)
UPDATE some_table SET y=? WHERE x=?
[...] [(11, 9), (15, 13)]
COMMIT
```

위에서는 [여러 매개변수 보내기](#tutorial-multiple-parameters)에서 소개한 바인딩된 매개변수의 “executemany” 실행 방식으로 UPDATE 문을 호출하고, “commit as you go” 커밋으로 블록을 끝냈습니다.

팁

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 트랜잭션을 끝낸 뒤 실제로 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 계속 보유하지 않습니다. 다음에 데이터베이스에 SQL을 실행해야 할 때 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 새 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 얻습니다.

물론 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 이보다 훨씬 많은 기능이 있습니다. 그러나 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 같은 방식으로 사용하는 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드가 있다는 것만 이해해도 이후에 나오는 예제를 시작하기에 충분합니다.

더 보기

[Session 사용의 기초](../orm/session_basics.md#id1) - [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본적인 생성 및 사용 패턴을 설명합니다.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [데이터베이스 메타데이터로 작업하기](metadata.md)
