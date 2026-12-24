<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/data_insert.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [데이터로 작업하기](data.md) | 다음: [SELECT 문 사용하기](data_select.md)

# INSERT 문 사용하기

Core를 사용할 때뿐 아니라 ORM으로 대량 작업을 할 때도 SQL INSERT 문은 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 함수를 사용해 직접 생성합니다. 이 함수는 테이블에 새 데이터를 추가하는 SQL의 INSERT 문을 나타내는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 새 인스턴스를 생성합니다.

**ORM 독자** -

이 섹션에서는 테이블에 새 행을 추가하기 위해 개별 SQL INSERT 문을 생성하는 Core의 방법을 자세히 설명합니다. ORM을 사용할 때는 보통 그 위에서 동작하는 [unit of work](../glossary.md#term-unit-of-work)라는 다른 도구를 사용하며, 이 도구는 많은 INSERT 문을 한꺼번에 생성하는 작업을 자동화합니다. 그러나 ORM이 대신 실행해 주더라도 Core가 데이터 생성과 조작을 처리하는 방식을 이해하면 매우 유용합니다. 또한 ORM은 [대량 / 여러 행 INSERT, upsert, UPDATE, DELETE](orm_data_manipulation.md#tutorial-orm-bulk)라는 기능을 통해 INSERT를 직접 사용하는 것도 지원합니다.

일반적인 작업 단위 패턴을 사용해 ORM으로 행을 INSERT하는 방법으로 바로 건너뛰려면 [ORM 작업 단위 패턴으로 행 삽입하기](orm_data_manipulation.md#tutorial-inserting-orm)을 참고하세요.

## insert() SQL 표현식 구성 요소

다음은 대상 테이블과 VALUES 절을 한 번에 보여 주는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 간단한 예입니다:

```pycon+sql
>>> from sqlalchemy import insert
>>> stmt = insert(user_table).values(name="spongebob", fullname="Spongebob Squarepants")
```

위의 `stmt` 변수는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 인스턴스입니다. 대부분의 SQL 표현식은 그 자리에서 문자열로 변환하여 생성되는 내용의 일반적인 형태를 볼 수 있습니다:

```pycon+sql
>>> print(stmt)
INSERT INTO user_account (name, fullname) VALUES (:name, :fullname)
```

문자열 형태는 객체의 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 형태를 생성하여 만들어지며, 여기에는 문의 데이터베이스별 SQL 문자열 표현이 포함됩니다. [`ClauseElement.compile()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 사용하면 이 객체를 직접 얻을 수 있습니다:

```pycon+sql
>>> compiled = stmt.compile()
```

이 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 앞의 [매개변수 보내기](dbapi_transactions.md#tutorial-sending-parameters)에서 살펴본 “매개변수화된” 구성 요소의 한 예입니다. `name`과 `fullname` [bound parameters](../glossary.md#term-bound-parameters)를 보려면 역시 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 구성 요소에서 확인할 수 있습니다:

```pycon+sql
>>> compiled.params
{'name': 'spongebob', 'fullname': 'Spongebob Squarepants'}
```

## 문 실행하기

이 문을 호출하면 `user_table`에 행을 INSERT할 수 있습니다. INSERT SQL과 함께 묶인 매개변수는 SQL 로깅에서 볼 수 있습니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(stmt)
...     conn.commit()
BEGIN (implicit)
INSERT INTO user_account (name, fullname) VALUES (?, ?)
[...] ('spongebob', 'Spongebob Squarepants')
COMMIT
```

위와 같은 단순한 형태에서 INSERT 문은 행을 반환하지 않습니다. 단일 행만 삽입하는 경우에는 보통 그 행을 INSERT하는 동안 생성된 열 수준 기본값에 관한 정보를 반환하는 기능이 포함되며, 가장 흔한 것은 정수 기본 키 값입니다. 위의 경우 SQLite 데이터베이스의 첫 번째 행은 보통 첫 정수 기본 키 값으로 `1`을 반환하며, 이 값은 [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 접근자로 얻을 수 있습니다.

```pycon+sql
>>> result.inserted_primary_key
(1,)
```

팁

기본 키는 여러 열을 포함할 수 있으므로 [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")는 튜플을 반환합니다. 이러한 키를 [복합 기본 키](../glossary.md#term-composite-primary-key)라고 합니다. [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")는 “cursor.lastrowid” 같은 값만이 아니라 방금 삽입한 레코드의 완전한 기본 키를 항상 담도록 만들어졌습니다. 또한 “autoincrement”의 사용 여부와 관계없이 채워지도록 만들어졌으므로, 완전한 기본 키를 표현하기 위해 튜플을 사용합니다.

버전 1.4.8에서 변경: [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")가 반환하는 튜플은 이제 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체로 반환되는 네임드 튜플입니다.

## INSERT는 보통 “values” 절을 자동으로 생성합니다

위의 예에서는 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드를 사용해 SQL INSERT 문의 VALUES 절을 명시적으로 만들었습니다. [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 실제로 사용하지 않고 “빈” 문을 그대로 출력하면 테이블의 모든 열에 대한 INSERT가 나옵니다:

```pycon+sql
>>> print(insert(user_table))
INSERT INTO user_account (id, name, fullname) VALUES (:id, :name, :fullname)
```

[`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 호출하지 않은 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 출력하는 대신 실행하면, 문은 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 전달한 매개변수를 바탕으로 문자열로 컴파일되며, 전달한 매개변수와 관련된 열만 포함합니다. 사실 이것이 VALUES 절을 명시적으로 입력하지 않고 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")로 행을 삽입하는 일반적인 방법입니다. 아래 예는 두 열에 대한 INSERT 문을 매개변수 리스트와 함께 한 번에 실행하는 것을 보여 줍니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(
...         insert(user_table),
...         [
...             {"name": "sandy", "fullname": "Sandy Cheeks"},
...             {"name": "patrick", "fullname": "Patrick Star"},
...         ],
...     )
...     conn.commit()
BEGIN (implicit)
INSERT INTO user_account (name, fullname) VALUES (?, ?)
[...] [('sandy', 'Sandy Cheeks'), ('patrick', 'Patrick Star')]
COMMIT
```

위의 실행은 [여러 매개변수 보내기](dbapi_transactions.md#tutorial-multiple-parameters)에서 처음 살펴본 “executemany” 형식을 사용합니다. 그러나 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용할 때와 달리 SQL을 직접 쓸 필요가 없었습니다. [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소와 함께 딕셔너리나 딕셔너리의 리스트를 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 전달하면, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 전달된 열 이름이 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소의 VALUES 절에 자동으로 표현되도록 합니다.

팁

Core의 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")와 함께 딕셔너리의 리스트를 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달하면, **리스트의 첫 번째 딕셔너리만이 VALUES 절에 어떤 열이 들어갈지 결정합니다**. 나머지 딕셔너리는 검사하지 않습니다. 기존의 `executemany()`에서는 INSERT 문이 모든 매개변수에 대해 하나의 VALUES 절만 가질 수 있기 때문이며, 또한 SQLAlchemy가 각 매개변수 딕셔너리에 첫 번째 딕셔너리와 같은 키가 들어 있는지 일일이 검사하는 부담을 추가하지 않으려 하기 때문입니다.

이 동작은 이 튜토리얼의 뒷부분에서 소개하는 [ORM 지원 INSERT](orm_data_manipulation.md#tutorial-orm-bulk)의 동작과 뚜렷이 다릅니다. ORM 지원 INSERT는 ORM 엔티티를 기준으로 매개변수 집합 전체를 검사합니다.

Deep Alchemy

안녕하세요, **심층 연금술(Deep Alchemy)** 제1편에 오신 것을 환영합니다. 왼쪽에 있는 인물은 **연금술사(The Alchemist)**라고 하며, 뾰족한 모자가 위로 솟아 있지 않으므로 마법사가 **아니라는** 점을 알 수 있습니다. 연금술사는 일반적으로 **더 고급이거나 까다롭고**, 게다가 **보통은 필요하지 않지만**, 어떤 이유에서든 여러분이 알아 두면 좋겠다고 생각하는 SQLAlchemy의 기능을 설명하러 찾아옵니다.

이번 편에서는 `address_table`에도 흥미로운 데이터를 넣기 위해, [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드를 명시적으로 사용하면서 동시에 매개변수에서 생성되는 추가 VALUES를 포함하는 방법을 보여 주는 더 고급 예제를 소개합니다. 다음 섹션에서 소개하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 활용해 [scalar subquery](../glossary.md#term-scalar-subquery)를 구성하고, 서브쿼리에서 사용하는 매개변수는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소로 설정한 명시적인 바인딩 매개변수 이름을 사용해 준비합니다.

이는 `user_table` 작업에서 얻은 기본 키 식별자를 애플리케이션으로 가져오지 않고도 관련 행을 추가하기 위한 조금 **더 깊은** 연금술입니다. 대부분의 연금술사는 이런 일을 대신 처리해 주는 ORM을 그냥 사용할 것입니다.

```pycon+sql
>>> from sqlalchemy import select, bindparam
>>> scalar_subq = (
...     select(user_table.c.id)
...     .where(user_table.c.name == bindparam("username"))
...     .scalar_subquery()
... )

>>> with engine.connect() as conn:
...     result = conn.execute(
...         insert(address_table).values(user_id=scalar_subq),
...         [
...             {
...                 "username": "spongebob",
...                 "email_address": "spongebob@sqlalchemy.org",
...             },
...             {"username": "sandy", "email_address": "sandy@sqlalchemy.org"},
...             {"username": "sandy", "email_address": "sandy@squirrelpower.org"},
...         ],
...     )
...     conn.commit()
BEGIN (implicit)
INSERT INTO address (user_id, email_address) VALUES ((SELECT user_account.id
FROM user_account
WHERE user_account.name = ?), ?)
[...] [('spongebob', 'spongebob@sqlalchemy.org'), ('sandy', 'sandy@sqlalchemy.org'),
('sandy', 'sandy@squirrelpower.org')]
COMMIT
```

이로써 앞으로 나올 섹션에서 활용할 더 흥미로운 데이터가 테이블에 준비되었습니다.

팁

인수 없이 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 지정하면, 명시적인 값을 전혀 포함하지 않고 테이블의 “기본값”만 삽입하는 진정한 “빈” INSERT가 생성됩니다. 모든 데이터베이스 백엔드가 이를 지원하지는 않지만, SQLite는 다음과 같은 결과를 냅니다:

```pycon+sql
>>> print(insert(user_table).values().compile(engine))
INSERT INTO user_account DEFAULT VALUES
```

## INSERT…RETURNING

RETURNING 절을 지원하는 백엔드에서는 마지막으로 삽입된 기본 키 값과 서버 기본값의 값을 가져오기 위해 RETURNING 절이 자동으로 사용됩니다. 그러나 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드를 사용해 RETURNING 절을 명시적으로 지정할 수도 있습니다. 이 경우 문을 실행할 때 반환되는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에는 가져올 수 있는 행이 있습니다:

```pycon+sql
>>> insert_stmt = insert(address_table).returning(
...     address_table.c.id, address_table.c.email_address
... )
>>> print(insert_stmt)
INSERT INTO address (id, user_id, email_address)
VALUES (:id, :user_id, :email_address)
RETURNING address.id, address.email_address
```

[`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")와 함께 사용할 수도 있습니다. 다음은 [INSERT…FROM SELECT](#tutorial-insert-from-select)에 나온 예를 바탕으로 한 예입니다:

```pycon+sql
>>> select_stmt = select(user_table.c.id, user_table.c.name + "@aol.com")
>>> insert_stmt = insert(address_table).from_select(
...     ["user_id", "email_address"], select_stmt
... )
>>> print(insert_stmt.returning(address_table.c.id, address_table.c.email_address))
INSERT INTO address (user_id, email_address)
SELECT user_account.id, user_account.name || :name_1 AS anon_1
FROM user_account RETURNING address.id, address.email_address
```

팁

RETURNING 기능은 이 튜토리얼의 뒷부분에서 소개할 UPDATE 문과 DELETE 문에서도 지원됩니다.

INSERT 문에서 RETURNING 기능은 단일 행 문뿐 아니라 여러 행을 한 번에 INSERT하는 문에도 사용할 수 있습니다. RETURNING을 사용하는 여러 행 INSERT의 지원 여부는 방언에 따라 다르지만, SQLAlchemy에 포함된 방언 중 RETURNING을 지원하는 모든 방언에서 지원됩니다. 이 기능의 배경 설명은 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 섹션을 참고하세요.

더 보기

RETURNING을 사용하거나 사용하지 않는 대량 INSERT는 ORM에서도 지원합니다. 레퍼런스 문서는 [ORM 대량 INSERT 문](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)를 참고하세요.

## INSERT…FROM SELECT

[`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에서 덜 쓰이는 기능이지만 빠짐없이 다루기 위해 설명하면, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 메서드를 사용해 SELECT에서 직접 행을 가져오는 INSERT를 구성할 수 있습니다. 이 메서드는 다음 섹션에서 설명하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소와, 실제 INSERT에서 대상으로 할 열 이름의 리스트를 받습니다. 아래 예에서는 `user_account` 테이블의 행에서 파생한 행을 `address` 테이블에 추가하여 각 사용자에게 `aol.com`의 무료 이메일 주소를 부여합니다:

```pycon+sql
>>> select_stmt = select(user_table.c.id, user_table.c.name + "@aol.com")
>>> insert_stmt = insert(address_table).from_select(
...     ["user_id", "email_address"], select_stmt
... )
>>> print(insert_stmt)
INSERT INTO address (user_id, email_address)
SELECT user_account.id, user_account.name || :name_1 AS anon_1
FROM user_account
```

이 구성 요소는 데이터를 실제로 가져와 클라이언트에서 다시 보내지 않고, 데이터베이스의 다른 부분에 있는 데이터를 새로운 행 집합으로 직접 복사하고 싶을 때 사용합니다.

더 보기

[`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") - SQL 표현식 API 문서

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [SELECT 문 사용하기](data_select.md)
