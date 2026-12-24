<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/data_update.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [SELECT 문 사용하기](data_select.md) | 다음: [ORM을 사용한 데이터 조작](orm_data_manipulation.md)

# UPDATE 문과 DELETE 문 사용하기

지금까지 데이터베이스에 데이터를 넣기 위한 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 다루었고, 이어서 데이터베이스에서 데이터를 가져오는 데 쓰이는 폭넓은 사용 패턴을 처리하는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 오랫동안 살펴보았습니다. 이 섹션에서는 기존 행을 수정하고 삭제하는 데 사용하는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소를 다룹니다. 이 섹션은 이 구성 요소를 Core 중심의 관점에서 설명합니다.

**ORM 독자** - [INSERT 문 사용하기](data_insert.md#tutorial-core-insert)에서 언급한 것과 마찬가지로, [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 작업을 ORM과 함께 사용할 때는 보통 [작업 단위](../glossary.md#term-unit-of-work) 과정의 일부로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 내부적으로 호출합니다.

그러나 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")와 달리 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소는 “ORM 지원 업데이트 및 삭제”라는 패턴을 사용해 ORM에서 직접 사용할 수도 있습니다. 따라서 이 구성 요소에 익숙해지면 ORM을 사용할 때도 유용합니다. 두 사용 방식은 모두 [작업 단위 패턴으로 ORM 객체 업데이트하기](orm_data_manipulation.md#tutorial-orm-updating) 섹션과 [작업 단위 패턴으로 ORM 객체 삭제하기](orm_data_manipulation.md#tutorial-orm-deleting) 섹션에서 설명합니다.

## update() SQL 표현식 구성 요소

[`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 함수는 테이블의 기존 데이터를 업데이트하는 SQL의 UPDATE 문을 나타내는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 새 인스턴스를 생성합니다.

[`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소와 마찬가지로 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")에는 한 번에 단일 테이블에 대해 UPDATE를 내보내고 행을 반환하지 않는 “전통적인” 형식이 있습니다. 그러나 일부 백엔드는 한 번에 여러 테이블을 수정할 수 있는 UPDATE 문을 지원하며, UPDATE 문은 RETURNING도 지원하므로 일치하는 행에 포함된 열을 결과 집합으로 반환할 수 있습니다.

기본적인 UPDATE는 다음과 같습니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = (
...     update(user_table)
...     .where(user_table.c.name == "patrick")
...     .values(fullname="Patrick the Star")
... )
>>> print(stmt)
UPDATE user_account SET fullname=:fullname WHERE user_account.name = :name_1
```

[`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드는 UPDATE 문의 SET 요소 내용을 제어합니다. 이는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소와 공유하는 같은 메서드입니다. 매개변수는 보통 열 이름을 키워드 인수로 사용하여 전달할 수 있습니다.

UPDATE는 표현식에 대한 업데이트를 포함하여 SQL의 모든 주요 UPDATE 형식을 지원하며, 여기에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 표현식을 활용할 수 있습니다:

```pycon+sql
>>> stmt = update(user_table).values(fullname="Username: " + user_table.c.name)
>>> print(stmt)
UPDATE user_account SET fullname=(:name_1 || user_account.name)
```

같은 문에 대해 여러 매개변수 집합을 호출하는 “executemany” 문맥에서 UPDATE를 지원하려면, [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소를 사용해 바인딩된 매개변수를 설정할 수 있습니다. 이는 보통 리터럴 값이 들어갈 자리를 대신합니다.

```pycon+sql
>>> from sqlalchemy import bindparam
>>> stmt = (
...     update(user_table)
...     .where(user_table.c.name == bindparam("oldname"))
...     .values(name=bindparam("newname"))
... )
>>> with engine.begin() as conn:
...     conn.execute(
...         stmt,
...         [
...             {"oldname": "jack", "newname": "ed"},
...             {"oldname": "wendy", "newname": "mary"},
...             {"oldname": "jim", "newname": "jake"},
...         ],
...     )
BEGIN (implicit)
UPDATE user_account SET name=? WHERE user_account.name = ?
[...] [('ed', 'jack'), ('mary', 'wendy'), ('jake', 'jim')]
<sqlalchemy.engine.cursor.CursorResult object at 0x...>
COMMIT
```

UPDATE에 적용할 수 있는 다른 기법은 다음과 같습니다.

### 상관 업데이트

UPDATE 문은 [상관 서브쿼리](data_select.md#tutorial-scalar-subquery)를 사용해 다른 테이블의 행을 활용할 수 있습니다. 서브쿼리는 열 표현식을 둘 수 있는 곳이면 어디든 사용할 수 있습니다:

```pycon+sql
>>> scalar_subq = (
...     select(address_table.c.email_address)
...     .where(address_table.c.user_id == user_table.c.id)
...     .order_by(address_table.c.id)
...     .limit(1)
...     .scalar_subquery()
... )
>>> update_stmt = update(user_table).values(fullname=scalar_subq)
>>> print(update_stmt)
UPDATE user_account SET fullname=(SELECT address.email_address
FROM address
WHERE address.user_id = user_account.id ORDER BY address.id
LIMIT :param_1)
```

### UPDATE..FROM

PostgreSQL, MSSQL, MySQL 같은 일부 데이터베이스는 특수한 FROM 절에 추가 테이블을 직접 명시할 수 있는 `UPDATE...FROM` 구문을 지원합니다. 이 구문은 문의 WHERE 절에 추가 테이블이 있으면 암시적으로 생성됩니다:

```pycon+sql
>>> update_stmt = (
...     update(user_table)
...     .where(user_table.c.id == address_table.c.user_id)
...     .where(address_table.c.email_address == "patrick@aol.com")
...     .values(fullname="Pat")
... )
>>> print(update_stmt)
UPDATE user_account SET fullname=:fullname FROM address
WHERE user_account.id = address.user_id AND address.email_address = :email_address_1
```

여러 테이블을 UPDATE할 수 있는 MySQL 전용 구문도 있습니다. 이 경우 추가 테이블을 참조하려면 VALUES 절에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 참조해야 합니다:

```pycon+sql
>>> update_stmt = (
...     update(user_table)
...     .where(user_table.c.id == address_table.c.user_id)
...     .where(address_table.c.email_address == "patrick@aol.com")
...     .values(
...         {
...             user_table.c.fullname: "Pat",
...             address_table.c.email_address: "pat@aol.com",
...         }
...     )
... )
>>> from sqlalchemy.dialects import mysql
>>> print(update_stmt.compile(dialect=mysql.dialect()))
UPDATE user_account, address
SET address.email_address=%s, user_account.fullname=%s
WHERE user_account.id = address.user_id AND address.email_address = %s
```

PostgreSQL 같은 백엔드에서는 `UPDATE...FROM`을 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소와 결합하여, 이름이 지정된 형식의 VALUES를 기준으로 한 번에 여러 행을 업데이트하는 단일 UPDATE 문을 만들 수도 있습니다:

```pycon+sql
>>> from sqlalchemy import Values
>>> values = Values(
...     user_table.c.id,
...     user_table.c.name,
...     name="my_values",
... ).data([(1, "new_name"), (2, "another_name"), ("3", "name_name")])
>>> update_stmt = (
...     user_table.update().values(name=values.c.name).where(user_table.c.id == values.c.id)
... )
>>> from sqlalchemy.dialects import postgresql
>>> print(update_stmt.compile(dialect=postgresql.dialect()))
UPDATE user_account
SET name=my_values.name
FROM (VALUES
(%(param_1)s::INTEGER, %(param_2)s::VARCHAR),
(%(param_3)s::INTEGER, %(param_4)s::VARCHAR),
(%(param_5)s::INTEGER, %(param_6)s::VARCHAR)) AS my_values (id, name)
WHERE user_account.id = my_values.id
```

### 매개변수 순서를 지정하는 업데이트

또 다른 MySQL 전용 동작은 UPDATE의 SET 절에 있는 매개변수의 순서가 각 표현식의 평가에 실제로 영향을 준다는 것입니다. 이런 사용 사례를 위해 [`Update.ordered_values()`](../core/dml.md#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드는 튜플의 시퀀스를 받아 이 순서를 제어할 수 있게 합니다 [[2]](#id2):

```pycon+sql
>>> update_stmt = update(some_table).ordered_values(
...     (some_table.c.y, 20), (some_table.c.x, some_table.c.y + 10)
... )
>>> print(update_stmt)
UPDATE some_table SET y=:y, x=(some_table.y + :y_1)
```

[[2](#id1)]

Python 3.7부터 Python 딕셔너리는 [삽입 순서가 보장되지만](https://mail.python.org/pipermail/python-dev/2017-December/151283.html), MySQL UPDATE 문의 SET 절이 특정한 방식으로 진행되는 것이 필수적일 때는 [`Update.ordered_values()`](../core/dml.md#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values") 메서드가 의도를 더욱 명확하게 해 줍니다.

## delete() SQL 표현식 구성 요소

[`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 함수는 테이블에서 행을 삭제하는 SQL의 DELETE 문을 나타내는 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")의 새 인스턴스를 생성합니다.

API 관점에서 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 문은 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소와 매우 비슷합니다. 전통적으로 행을 반환하지 않지만, 일부 데이터베이스 백엔드에서는 RETURNING 변형을 사용할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import delete
>>> stmt = delete(user_table).where(user_table.c.name == "patrick")
>>> print(stmt)
DELETE FROM user_account WHERE user_account.name = :name_1
```

### 여러 테이블 삭제

[`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 마찬가지로 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")는 WHERE 절의 상관 서브쿼리와 MySQL의 `DELETE FROM..USING` 같은 백엔드별 여러 테이블 구문을 지원합니다:

```pycon+sql
>>> delete_stmt = (
...     delete(user_table)
...     .where(user_table.c.id == address_table.c.user_id)
...     .where(address_table.c.email_address == "patrick@aol.com")
... )
>>> from sqlalchemy.dialects import mysql
>>> print(delete_stmt.compile(dialect=mysql.dialect()))
DELETE FROM user_account USING user_account, address
WHERE user_account.id = address.user_id AND address.email_address = %s
```

`USING` 절에서 전체 FROM 표현식을 지원하는 백엔드에서는 MySQL의 조인된 DELETE처럼 [`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using") 메서드로 그 표현식을 명시적으로 나타낼 수 있습니다:

```pycon+sql
>>> delete_stmt = (
...     delete(user_table)
...     .using(
...         user_table.outerjoin(
...             address_table,
...             user_table.c.id == address_table.c.user_id,
...         )
...     )
...     .where(address_table.c.email_address == "patrick@aol.com")
... )
>>> print(delete_stmt.compile(dialect=mysql.dialect()))
DELETE FROM user_account USING user_account LEFT OUTER JOIN address
ON user_account.id = address.user_id
WHERE address.email_address = %s
```

버전 2.1에 추가: 지원되는 백엔드에서 DELETE 문에 명시적인 USING을 사용할 수 있도록 [`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using")이 추가되었습니다.

## UPDATE, DELETE에서 영향을 받은 행 수 얻기

[`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")는 모두 Core의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 즉 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")로 호출한 문에 대해 문이 진행된 후 일치한 행의 수를 반환하는 기능을 지원합니다. 아래에 언급한 주의 사항을 전제로, 이 값은 [`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount") 어트리뷰트에서 사용할 수 있습니다.

```pycon+sql
>>> with engine.begin() as conn:
...     result = conn.execute(
...         update(user_table)
...         .values(fullname="Patrick McStar")
...         .where(user_table.c.name == "patrick")
...     )
...     print(result.rowcount)
BEGIN (implicit)
UPDATE user_account SET fullname=? WHERE user_account.name = ?
[...] ('Patrick McStar', 'patrick')
1
COMMIT
```

팁

[`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 클래스는 DBAPI `cursor` 객체에 특화된 추가 어트리뷰트를 포함하는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 서브클래스입니다. [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드로 문을 호출하면 이 서브클래스의 인스턴스가 반환됩니다. ORM을 사용할 때 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드는 주어진 쿼리가 Core [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체만 직접 사용하는 경우가 아니면 일반적으로 이 타입의 객체를 반환하지 **않습니다**.

[`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")에 관한 사실은 다음과 같습니다.

- 반환되는 값은 문의 WHERE 절에 **일치한** 행의 수입니다. 행이 실제로 수정되었는지는 관계없습니다.
- RETURNING을 사용하는 UPDATE 또는 DELETE 문이나 [executemany](dbapi_transactions.md#tutorial-multiple-parameters) 실행을 사용하는 문에서는 [`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 반드시 사용할 수 있는 것은 아닙니다. 사용 가능 여부는 사용 중인 DBAPI 모듈에 따라 다릅니다.
- DBAPI가 어떤 유형의 문에 대해 행 수를 파악하지 못하는 모든 경우에 반환되는 값은 `-1`입니다.
- 일부 DBAPI는 커서가 닫힌 뒤에 이 어트리뷰트에 접근하는 것을 지원하지 않으므로, SQLAlchemy는 커서를 닫기 전에 DBAPI의 `cursor.rowcount` 값을 미리 기억해 둡니다. INSERT나 SELECT처럼 UPDATE나 DELETE가 아닌 문에 대해 `cursor.rowcount`를 미리 기억하려면 [`Connection.execution_options.preserve_rowcount`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용할 수 있습니다.
- 일부 드라이버, 특히 비관계형 데이터베이스용 서드파티 방언은 [`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 전혀 지원하지 않을 수 있습니다. 이는 커서 어트리뷰트 [`CursorResult.supports_sane_rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.supports_sane_rowcount "sqlalchemy.engine.CursorResult.supports_sane_rowcount")가 나타냅니다.
- “rowcount”는 ORM [작업 단위](../glossary.md#term-unit-of-work) 과정에서 UPDATE 또는 DELETE 문이 예상한 수의 행과 일치했는지 검증하는 데 사용되며, [버전 카운터 구성하기](../orm/versioning.md#mapper-version-counter)에 설명된 ORM 버전 관리 기능에도 필수적입니다.

## UPDATE, DELETE에서 RETURNING 사용하기

[`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소와 마찬가지로 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")도 RETURNING 절을 지원하며, [`Update.returning()`](../core/dml.md#sqlalchemy.sql.expression.Update.returning "sqlalchemy.sql.expression.Update.returning") 메서드와 [`Delete.returning()`](../core/dml.md#sqlalchemy.sql.expression.Delete.returning "sqlalchemy.sql.expression.Delete.returning") 메서드로 추가합니다. RETURNING을 지원하는 백엔드에서 이 메서드를 사용하면, 문의 WHERE 기준에 일치하는 모든 행에서 선택한 열이 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 순회할 수 있는 행으로 반환됩니다:

```pycon+sql
>>> update_stmt = (
...     update(user_table)
...     .where(user_table.c.name == "patrick")
...     .values(fullname="Patrick the Star")
...     .returning(user_table.c.id, user_table.c.name)
... )
>>> print(update_stmt)
UPDATE user_account SET fullname=:fullname
WHERE user_account.name = :name_1
RETURNING user_account.id, user_account.name
>>> delete_stmt = (
...     delete(user_table)
...     .where(user_table.c.name == "patrick")
...     .returning(user_table.c.id, user_table.c.name)
... )
>>> print(delete_stmt)
DELETE FROM user_account
WHERE user_account.name = :name_1
RETURNING user_account.id, user_account.name
```

## UPDATE, DELETE 더 읽을거리

더 보기

UPDATE / DELETE의 API 문서:

- [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")
- [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")

ORM 지원 UPDATE 및 DELETE:

[ORM을 사용하는 INSERT, UPDATE, DELETE 문](../orm/queryguide/dml.md#orm-expression-update-delete) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 섹션

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [ORM을 사용한 데이터 조작](orm_data_manipulation.md)
