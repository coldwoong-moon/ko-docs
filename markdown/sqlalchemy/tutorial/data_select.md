<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/data_select.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [INSERT 문 사용하기](data_insert.md) | 다음: [UPDATE 문과 DELETE 문 사용하기](data_update.md)

# SELECT 문 사용하기

Core와 ORM 모두에서 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수는 모든 SELECT 쿼리에 사용하는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 생성합니다. 이를 Core의 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")나 ORM의 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 같은 메서드에 전달하면 현재 트랜잭션에서 SELECT 문이 실행되고, 반환된 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 통해 결과 행을 사용할 수 있습니다.

**ORM 독자** - 여기의 내용은 Core와 ORM 사용에 똑같이 적용되며, 기본적인 ORM 변형 사용 사례도 여기서 언급합니다. 그러나 ORM 전용 기능이 훨씬 더 많이 있으며, 이는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 문서화되어 있습니다.

## select() SQL 표현식 구성 요소

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")와 같은 방식으로 문을 만들어 가며, 각 메서드가 객체에 상태를 더해 가는 [생성적(generative)](../glossary.md#term-generative) 접근 방식을 사용합니다. 다른 SQL 구성 요소와 마찬가지로 그 자리에서 문자열로 변환할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import select
>>> stmt = select(user_table).where(user_table.c.name == "spongebob")
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = :name_1
```

또한 다른 모든 문 수준의 SQL 구성 요소와 마찬가지로, 문을 실제로 실행하려면 실행 메서드에 전달합니다. SELECT 문은 행을 반환하므로 언제든지 결과 객체를 순회하여 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 얻을 수 있습니다.

```pycon+sql
>>> with engine.connect() as conn:
...     for row in conn.execute(stmt):
...         print(row)
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('spongebob',)
(1, 'spongebob', 'Spongebob Squarepants')
ROLLBACK
```

ORM을 사용할 때, 특히 ORM 엔티티를 기준으로 구성한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용할 때는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드로 실행하는 것이 좋습니다. 이 방식을 사용해도 결과에서 여전히 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 얻지만, 이제 이 행은 `User` 클래스의 인스턴스와 같은 완전한 엔티티를 각 행의 개별 요소로 포함할 수 있습니다.

```pycon+sql
>>> stmt = select(User).where(User.name == "spongebob")
>>> with Session(engine) as session:
...     for row in session.execute(stmt):
...         print(row)
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('spongebob',)
(User(id=1, name='spongebob', fullname='Spongebob Squarepants'),)
ROLLBACK
```

Table에 대한 select()와 ORM 클래스에 대한 select()

이 예제들에서 생성된 SQL은 `select(user_table)`을 호출하든 `select(User)`를 호출하든 똑같아 보이지만, 더 일반적인 경우에는 반드시 같은 결과를 렌더링하지는 않습니다. ORM 매핑된 클래스는 테이블 외에 다른 종류의 “selectable”에도 매핑될 수 있기 때문입니다. ORM 엔티티에 대한 `select()`는 결과로 ORM 매핑된 인스턴스를 반환해야 함도 나타내지만, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에서 SELECT할 때는 그렇지 않습니다.

다음 섹션에서는 SELECT 구성 요소를 더 자세히 설명합니다.

## COLUMNS 절과 FROM 절 설정하기

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수는 임의 개수의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 및/또는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 표현식과 다양한 호환 객체를 나타내는 위치 요소를 받습니다. 이 요소는 SELECT할 SQL 표현식의 리스트로 해석되어 결과 집합의 열로 반환됩니다. 더 단순한 경우에는 이 요소가 FROM 절을 만드는 역할도 하며, FROM 절은 전달한 열과 테이블 형태의 표현식에서 추론됩니다:

```pycon+sql
>>> print(select(user_table))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
```

Core 방식으로 개별 열에서 SELECT하려면 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 접근자로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 접근해 직접 전달합니다. FROM 절은 그 열이 나타내는 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 그 밖의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 집합으로 추론됩니다:

```pycon+sql
>>> print(select(user_table.c.name, user_table.c.fullname))
SELECT user_account.name, user_account.fullname
FROM user_account
```

또는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 임의의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션을 사용할 때, 문자열 이름의 튜플을 사용하여 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 여러 열을 지정할 수 있습니다:

```pycon+sql
>>> print(select(user_table.c["name", "fullname"]))
SELECT user_account.name, user_account.fullname
FROM user_account
```

버전 2.0에 추가: [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에 튜플 접근자 기능이 추가되었습니다.

### ORM 엔티티와 열 선택하기

`User` 클래스와 같은 ORM 엔티티와 `User.name`처럼 열에 매핑된 어트리뷰트도 테이블과 열을 나타내는 SQL 표현식 언어 체계에 참여합니다. 아래는 `User` 엔티티에서 SELECT하는 예이며, 결국 `user_table`을 직접 사용한 것과 같은 방식으로 렌더링됩니다:

```pycon+sql
>>> print(select(User))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
```

위와 같은 문을 ORM [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드로 실행할 때, `user_table`이 아니라 `User` 같은 전체 엔티티를 선택하면 중요한 차이가 있습니다. 바로 **엔티티 자체가 각 행 안의 단일 요소로 반환된다**는 점입니다. 즉 위의 문에서 행을 가져오면, 가져올 항목의 목록에 `User` 엔티티만 있으므로 요소가 하나뿐인 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 받으며, 그 요소는 `User` 클래스의 인스턴스입니다:

```pycon+sql
>>> row = session.execute(select(User)).first()
BEGIN...
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
>>> row
(User(id=1, name='spongebob', fullname='Spongebob Squarepants'),)
```

위의 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에는 `User` 엔티티를 나타내는 요소가 하나만 있습니다:

```pycon+sql
>>> row[0]
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
```

위와 같은 결과를 얻는 데 매우 권장되는 편의 메서드는 [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 메서드로 문을 직접 실행하는 것입니다. 이 메서드는 각 행의 첫 번째 “열”을 바로 전달하는 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체를 반환하며, 이 경우에는 `User` 클래스의 인스턴스를 전달합니다:

```pycon+sql
>>> user = session.scalars(select(User)).first()
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
>>> user
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
```

또는 클래스에 바인딩된 어트리뷰트를 사용하여 ORM 엔티티의 개별 열을 결과 행의 별도 요소로 선택할 수 있습니다. 이 어트리뷰트를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 구성 요소에 전달하면 각 어트리뷰트가 나타내는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이나 다른 SQL 표현식으로 해석됩니다:

```pycon+sql
>>> print(select(User.name, User.fullname))
SELECT user_account.name, user_account.fullname
FROM user_account
```

[`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 *이* 문을 호출하면 이제 값마다 개별 요소를 가진 행을 받으며, 각 요소는 별개의 열이나 다른 SQL 표현식에 대응합니다:

```pycon+sql
>>> row = session.execute(select(User.name, User.fullname)).first()
SELECT user_account.name, user_account.fullname
FROM user_account
[...] ()
>>> row
('spongebob', 'Spongebob Squarepants')
```

두 방식을 섞을 수도 있습니다. 아래에서는 `User` 엔티티의 `name` 어트리뷰트를 행의 첫 번째 요소로 SELECT하고, 두 번째 요소에 전체 `Address` 엔티티를 결합합니다:

```pycon+sql
>>> session.execute(
...     select(User.name, Address).where(User.id == Address.user_id).order_by(Address.id)
... ).all()
SELECT user_account.name, address.id, address.email_address, address.user_id
FROM user_account, address
WHERE user_account.id = address.user_id ORDER BY address.id
[...] ()
[('spongebob', Address(id=1, email_address='spongebob@sqlalchemy.org')),
('sandy', Address(id=2, email_address='sandy@sqlalchemy.org')),
('sandy', Address(id=3, email_address='sandy@squirrelpower.org'))]
```

ORM 엔티티와 열을 선택하는 방법과 행을 변환하는 일반적인 메서드는 [ORM 엔티티와 어트리뷰트 선택하기](../orm/queryguide/select.md#orm-queryguide-select-columns)에서 더 자세히 설명합니다.

더 보기

[ORM 엔티티와 어트리뷰트 선택하기](../orm/queryguide/select.md#orm-queryguide-select-columns) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 섹션

### 레이블이 지정된 SQL 표현식에서 선택하기

[`ColumnElement.label()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드와 ORM 어트리뷰트에서 사용할 수 있는 같은 이름의 메서드는 열이나 표현식에 SQL 레이블을 부여하여 결과 집합에서 특정 이름을 갖게 합니다. 이는 결과 행에서 임의의 SQL 표현식을 이름으로 참조할 때 유용합니다.

```pycon+sql
>>> from sqlalchemy import func, cast
>>> stmt = select(
...     ("Username: " + user_table.c.name).label("username"),
... ).order_by(user_table.c.name)
>>> with engine.connect() as conn:
...     for row in conn.execute(stmt):
...         print(f"{row.username}")
BEGIN (implicit)
SELECT ? || user_account.name AS username
FROM user_account ORDER BY user_account.name
[...] ('Username: ',)
Username: patrick
Username: sandy
Username: spongebob
ROLLBACK
```

더 보기

[레이블로 정렬하거나 그룹화하기](#tutorial-order-by-label) - 만든 레이블 이름은 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 ORDER BY 절이나 GROUP BY 절에서도 참조할 수 있습니다.

### 텍스트 열 표현식으로 선택하기

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수를 사용해 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 구성할 때는 보통 [테이블 메타데이터](metadata.md#tutorial-working-with-metadata)로 정의한 일련의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 전달하거나, ORM을 사용할 때는 테이블 열을 나타내는 ORM 매핑된 어트리뷰트를 전달합니다. 그러나 때로는 상수 문자열 표현식이나 문자 그대로 쓰는 편이 더 빠른 임의의 SQL처럼, 문 안에 임의의 SQL 블록을 만들어 넣어야 할 때도 있습니다.

[트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md#tutorial-working-with-transactions)에서 소개한 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 사실 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에 직접 포함할 수 있습니다. 아래에서는 하드코딩한 문자열 리터럴 `'some phrase'`를 만들어 SELECT 문 안에 포함합니다:

```pycon+sql
>>> from sqlalchemy import text
>>> stmt = select(text("'some phrase'"), user_table.c.name).order_by(user_table.c.name)
>>> with engine.connect() as conn:
...     print(conn.execute(stmt).all())
BEGIN (implicit)
SELECT 'some phrase', user_account.name
FROM user_account ORDER BY user_account.name
[generated in ...] ()
[('some phrase', 'patrick'), ('some phrase', 'sandy'), ('some phrase', 'spongebob')]
ROLLBACK
```

[`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 대부분의 위치에서 리터럴 SQL 구문을 삽입하는 데 사용할 수 있지만, 실제로는 각각 개별 열 표현식을 나타내는 텍스트 단위를 다루는 경우가 더 많습니다. 이런 일반적인 경우에는 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소를 대신 사용하면 텍스트 조각에서 더 많은 기능을 얻을 수 있습니다. 이 객체는 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 비슷하지만, 임의 형태의 SQL을 나타내는 대신 단일 “열”을 명시적으로 나타내므로 레이블을 붙이고 서브쿼리나 다른 표현식에서 참조할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import literal_column
>>> stmt = select(literal_column("'some phrase'").label("p"), user_table.c.name).order_by(
...     user_table.c.name
... )
>>> with engine.connect() as conn:
...     for row in conn.execute(stmt):
...         print(f"{row.p}, {row.name}")
BEGIN (implicit)
SELECT 'some phrase' AS p, user_account.name
FROM user_account ORDER BY user_account.name
[generated in ...] ()
some phrase, patrick
some phrase, sandy
some phrase, spongebob
ROLLBACK
```

[`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 사용하든 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")을 사용하든, 두 경우 모두 리터럴 값이 아니라 구문으로서의 SQL 표현식을 작성한다는 점에 유의하세요. 따라서 렌더링하려는 SQL에 필요한 따옴표나 구문을 직접 포함해야 합니다.

## WHERE 절

SQLAlchemy에서는 표준 Python 연산자를 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 및 비슷한 객체와 함께 사용하여 `name = 'squidward'`나 `user_id > 10` 같은 SQL 표현식을 구성할 수 있습니다. 불리언 표현식의 경우 `==`, `!=`, `<`, `>=` 등 대부분의 Python 연산자는 단순한 불리언 `True`/`False` 값이 아니라 새로운 SQL 표현식 객체를 생성합니다:

```pycon+sql
>>> print(user_table.c.name == "squidward")
user_account.name = :name_1

>>> print(address_table.c.user_id > 10)
address.user_id > :user_id_1
```

이런 표현식의 결과 객체를 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드에 전달하여 WHERE 절을 생성할 수 있습니다:

```pycon+sql
>>> print(select(user_table).where(user_table.c.name == "squidward"))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = :name_1
```

AND로 연결된 여러 표현식을 만들려면 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드를 몇 번이든 호출할 수 있습니다:

```pycon+sql
>>> print(
...     select(address_table.c.email_address)
...     .where(user_table.c.name == "squidward")
...     .where(address_table.c.user_id == user_table.c.id)
... )
SELECT address.email_address
FROM address, user_account
WHERE user_account.name = :name_1 AND address.user_id = user_account.id
```

[`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where")를 한 번 호출할 때 여러 표현식을 전달해도 같은 효과가 있습니다:

```pycon+sql
>>> print(
...     select(address_table.c.email_address).where(
...         user_table.c.name == "squidward",
...         address_table.c.user_id == user_table.c.id,
...     )
... )
SELECT address.email_address
FROM address, user_account
WHERE user_account.name = :name_1 AND address.user_id = user_account.id
```

“AND”와 “OR” 접속은 모두 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수와 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 함수로 직접 사용할 수 있습니다. 아래는 ORM 엔티티를 기준으로 한 예입니다:

```pycon+sql
>>> from sqlalchemy import and_, or_
>>> print(
...     select(Address.email_address).where(
...         and_(
...             or_(User.name == "squidward", User.name == "sandy"),
...             Address.user_id == User.id,
...         )
...     )
... )
SELECT address.email_address
FROM address, user_account
WHERE (user_account.name = :name_1 OR user_account.name = :name_2)
AND address.user_id = user_account.id
```

팁

괄호의 렌더링은 연산자 우선순위 규칙을 바탕으로 합니다(런타임에 Python 표현식에서 괄호를 감지할 방법은 없습니다). 따라서 AND의 자연스러운 우선순위에 맞게 AND와 OR을 결합하면, 렌더링된 표현식의 괄호가 Python 코드의 괄호와 비슷하게 보이지 않을 수 있습니다:

```pycon+sql
>>> print(
...     select(Address.email_address).where(
...         or_(
...             User.name == "squidward",
...             and_(Address.user_id == User.id, User.name == "sandy"),
...         )
...     )
... )
SELECT address.email_address
FROM address, user_account
WHERE user_account.name = :name_1 OR address.user_id = user_account.id AND user_account.name = :name_2
```

괄호 처리에 관한 자세한 배경 설명은 연산자 레퍼런스의 [괄호와 그룹화](../core/operators.md#operators-parentheses)에 있습니다.

단일 엔티티에 대한 단순한 “같음” 비교에는 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")라는 널리 쓰이는 메서드도 있습니다. 이 메서드는 열 키나 ORM 어트리뷰트 이름과 일치하는 키워드 인수를 받으며, FROM 절에 있는 모든 엔티티에서 주어진 어트리뷰트 이름을 검색합니다:

```pycon+sql
>>> print(select(User).filter_by(name="spongebob", fullname="Spongebob Squarepants"))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = :name_1 AND user_account.fullname = :fullname_1
```

더 보기

[연산자 레퍼런스](../core/operators.md) - SQLAlchemy의 대부분의 SQL 연산자 함수에 대한 설명

## 명시적인 FROM 절과 JOIN

앞에서 언급했듯이 FROM 절은 보통 열 절에 설정하는 표현식과 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 다른 요소를 바탕으로 **추론됩니다**.

COLUMNS 절에 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 열 하나를 설정하면 그 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 FROM 절에도 들어갑니다:

```pycon+sql
>>> print(select(user_table.c.name))
SELECT user_account.name
FROM user_account
```

두 테이블의 열을 넣으면 쉼표로 구분된 FROM 절이 만들어집니다:

```pycon+sql
>>> print(select(user_table.c.name, address_table.c.email_address))
SELECT user_account.name, address.email_address
FROM user_account, address
```

이 두 테이블을 JOIN하려면 보통 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 두 메서드 중 하나를 사용합니다. 첫 번째는 JOIN의 왼쪽과 오른쪽을 명시적으로 나타낼 수 있는 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드입니다:

```pycon+sql
>>> print(
...     select(user_table.c.name, address_table.c.email_address).join_from(
...         user_table, address_table
...     )
... )
SELECT user_account.name, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

다른 하나는 JOIN의 오른쪽만 나타내고 왼쪽은 추론되는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드입니다:

```pycon+sql
>>> print(select(user_table.c.name, address_table.c.email_address).join(address_table))
SELECT user_account.name, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

ON 절은 추론됩니다

[`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")이나 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용할 때, 단순한 외래 키의 경우에는 조인의 ON 절도 자동으로 추론되는 것을 볼 수 있습니다. 이에 대해서는 다음 섹션에서 더 설명합니다.

열 절에서 원하는 대로 추론되지 않는다면 FROM 절에 요소를 명시적으로 추가할 수도 있습니다. 이를 위해 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드를 사용합니다. 아래에서는 `user_table`을 FROM 절의 첫 번째 요소로 설정하고, [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")으로 `address_table`을 두 번째 요소로 설정합니다:

```pycon+sql
>>> print(select(address_table.c.email_address).select_from(user_table).join(address_table))
SELECT address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

열 절에 FROM 절을 만들 만큼 충분한 정보가 없는 경우에도 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")을 사용할 수 있습니다. 예를 들어 흔히 쓰는 SQL 표현식 `count(*)`에서 SELECT하려면, SQL `count()` 함수를 생성하기 위해 [`sqlalchemy.sql.expression.func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")라는 SQLAlchemy 요소를 사용합니다:

```pycon+sql
>>> from sqlalchemy import func
>>> print(select(func.count("*")).select_from(user_table))
SELECT count(:count_2) AS count_1
FROM user_account
```

더 보기

[조인에서 가장 왼쪽 FROM 절 설정하기](../orm/queryguide/select.md#orm-queryguide-select-from) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel) - [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")과 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 상호작용에 관한 추가 예제와 참고 사항이 있습니다.

### ON 절 설정하기

앞의 JOIN 예제는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소가 두 테이블을 조인하고 ON 절을 자동으로 생성할 수 있음을 보여 주었습니다. 이 예제에서 그것이 가능한 이유는 `user_table`과 `address_table` `Table` 객체에 이 ON 절을 구성하는 데 사용되는 단일 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 정의가 있기 때문입니다.

조인의 왼쪽과 오른쪽 대상에 그런 제약 조건이 없거나 여러 제약 조건이 있으면 ON 절을 직접 지정해야 합니다. [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")은 모두 ON 절을 위한 추가 인수를 받으며, 이 인수는 [WHERE 절](#tutorial-select-where-clause)에서 본 것과 같은 SQL 표현식 방식으로 작성합니다:

```pycon+sql
>>> print(
...     select(address_table.c.email_address)
...     .select_from(user_table)
...     .join(address_table, user_table.c.id == address_table.c.user_id)
... )
SELECT address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
```

**ORM 팁** - 앞 섹션 [매핑된 클래스 선언하기](metadata.md#tutorial-declaring-mapped-classes)에서 설정한 매핑처럼 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 활용하는 ORM 엔티티를 사용할 때는 ON 절을 생성하는 다른 방법이 있습니다. 이는 그 자체로 하나의 큰 주제이며 [관계를 사용해 조인하기](orm_related_objects.md#tutorial-joining-relationships)에서 자세히 소개합니다.

### OUTER 조인과 FULL 조인

[`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드는 모두 키워드 인수 [`Select.join.isouter`](../core/selectable.md#sqlalchemy.sql.expression.Select.join.params.isouter "sqlalchemy.sql.expression.Select.join")와 [`Select.join.full`](../core/selectable.md#sqlalchemy.sql.expression.Select.join.params.full "sqlalchemy.sql.expression.Select.join")을 받으며, 각각 LEFT OUTER JOIN과 FULL OUTER JOIN을 렌더링합니다:

```pycon+sql
>>> print(select(user_table).join(address_table, isouter=True))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account LEFT OUTER JOIN address ON user_account.id = address.user_id
>>> print(select(user_table).join(address_table, full=True))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account FULL OUTER JOIN address ON user_account.id = address.user_id
```

`.join(..., isouter=True)`를 사용하는 것과 동등한 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin") 메서드도 있습니다.

팁

SQL에는 “RIGHT OUTER JOIN”도 있습니다. SQLAlchemy는 이를 직접 렌더링하지 않습니다. 대신 테이블의 순서를 뒤집고 “LEFT OUTER JOIN”을 사용하세요.

## ORDER BY, GROUP BY, HAVING

SELECT SQL 문에는 선택한 행을 주어진 순서로 반환하는 데 사용하는 ORDER BY라는 절이 있습니다.

GROUP BY 절은 ORDER BY 절과 비슷하게 구성하며, 선택한 행을 집계 함수를 호출할 수 있는 특정 그룹으로 나누는 것이 목적입니다. HAVING 절은 보통 GROUP BY와 함께 사용하며 WHERE 절과 비슷한 형태이지만, 그룹 안에서 사용된 집계 함수에 적용된다는 점이 다릅니다.

### ORDER BY

ORDER BY 절은 보통 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이나 비슷한 객체를 바탕으로 한 SQL 표현식 구성 요소로 구성합니다. [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by") 메서드는 이러한 표현식을 위치 인수로 하나 이상 받습니다:

```pycon+sql
>>> print(select(user_table).order_by(user_table.c.name))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account ORDER BY user_account.name
```

오름차순 / 내림차순은 [`ColumnElement.asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.asc "sqlalchemy.sql.expression.ColumnElement.asc")와 [`ColumnElement.desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.desc "sqlalchemy.sql.expression.ColumnElement.desc") 수정자로 지정할 수 있으며, 이 수정자는 ORM에 바인딩된 어트리뷰트에도 있습니다:

```pycon+sql
>>> print(select(User).order_by(User.fullname.desc()))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account ORDER BY user_account.fullname DESC
```

위의 문은 `user_account.fullname` 열을 기준으로 내림차순으로 정렬된 행을 산출합니다.

### GROUP BY / HAVING을 사용하는 집계 함수

SQL에서 집계 함수를 사용하면 여러 행에 걸친 열 표현식을 함께 집계하여 단일 결과를 만들 수 있습니다. 개수 세기, 평균 계산, 값 집합에서 최댓값이나 최솟값 찾기 등이 그 예입니다.

SQLAlchemy는 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")라는 네임스페이스를 사용해 열린 방식으로 SQL 함수를 제공합니다. 이는 특정 SQL 함수의 이름을 받으면 [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")의 새 인스턴스를 만드는 특수한 생성자 객체입니다. 함수 이름은 무엇이든 될 수 있으며, 함수에 전달할 0개 이상의 인수도 받습니다. 이 인수는 다른 모든 경우와 마찬가지로 SQL 표현식 구성 요소입니다. 예를 들어 `user_account.id` 열에 대한 SQL COUNT() 함수를 렌더링하려면 `count()`라는 이름을 호출합니다:

```pycon+sql
>>> from sqlalchemy import func
>>> count_fn = func.count(user_table.c.id)
>>> print(count_fn)
count(user_account.id)
```

SQL 함수는 이 튜토리얼의 뒷부분인 [SQL 함수로 작업하기](#tutorial-functions)에서 더 자세히 설명합니다.

SQL에서 집계 함수를 사용할 때 GROUP BY 절은 필수적입니다. 행을 그룹으로 나누어 각 그룹에 개별적으로 집계 함수를 적용할 수 있게 하기 때문입니다. SELECT 문의 COLUMNS 절에서 집계되지 않은 열을 요청할 때, SQL은 이 열이 모두 직접 또는 기본 키 연관을 통해 간접적으로 GROUP BY 절의 대상이 되도록 요구합니다. HAVING 절은 WHERE 절과 비슷한 방식으로 사용하지만, 행의 직접적인 내용이 아니라 집계된 값을 기준으로 행을 걸러 냅니다.

SQLAlchemy는 [`Select.group_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by") 메서드와 [`Select.having()`](../core/selectable.md#sqlalchemy.sql.expression.Select.having "sqlalchemy.sql.expression.Select.having") 메서드로 이 두 절을 제공합니다. 아래에서는 주소가 둘 이상인 사용자에 대해 사용자 이름 필드와 주소의 개수를 선택하는 방법을 보여 줍니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(
...         select(User.name, func.count(Address.id).label("count"))
...         .join(Address)
...         .group_by(User.name)
...         .having(func.count(Address.id) > 1)
...     )
...     print(result.all())
BEGIN (implicit)
SELECT user_account.name, count(address.id) AS count
FROM user_account JOIN address ON user_account.id = address.user_id GROUP BY user_account.name
HAVING count(address.id) > ?
[...] (1,)
[('sandy', 2)]
ROLLBACK
```

### 레이블로 정렬하거나 그룹화하기

특히 일부 데이터베이스 백엔드에서 중요한 기법은, 열 절에 이미 명시된 표현식을 ORDER BY나 GROUP BY 절에서 다시 쓰지 않고 COLUMNS 절의 열 이름이나 레이블 이름을 사용해 그 표현식으로 ORDER BY나 GROUP BY를 하는 것입니다. 이 형식은 이름의 문자열 텍스트를 [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")나 [`Select.group_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.group_by "sqlalchemy.sql.expression.Select.group_by") 메서드에 전달하여 사용할 수 있습니다. 전달한 텍스트는 **직접 렌더링되지 않습니다**. 대신 열 절의 표현식에 부여된 이름으로 해석되어 문맥에 맞게 그 표현식 이름으로 렌더링되며, 일치하는 것이 없으면 오류가 발생합니다. 이 형식에서는 단항 수정자 [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc")와 [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc")도 사용할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import func, desc
>>> stmt = (
...     select(Address.user_id, func.count(Address.id).label("num_addresses"))
...     .group_by("user_id")
...     .order_by("user_id", desc("num_addresses"))
... )
>>> print(stmt)
SELECT address.user_id, count(address.id) AS num_addresses
FROM address GROUP BY address.user_id ORDER BY address.user_id, num_addresses DESC
```

## 별칭 사용하기

이제 여러 테이블에서 선택하고 조인을 사용하므로, 문의 FROM 절에서 같은 테이블을 여러 번 참조해야 하는 경우를 금방 만나게 됩니다. 이는 SQL **별칭(alias)**으로 해결합니다. 별칭은 테이블이나 서브쿼리에 다른 이름을 부여하여 문에서 그 이름으로 참조할 수 있게 하는 구문입니다.

SQLAlchemy 표현식 언어에서는 이러한 “이름”을 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소라고 하는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체로 나타내며, Core에서는 [`FromClause.alias()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드로 구성합니다. [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소는 `Alias.c` 컬렉션 안에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 네임스페이스가 있다는 점에서 `Table` 구성 요소와 똑같습니다. 예를 들어 아래의 SELECT 문은 사용자 이름의 모든 고유한 쌍을 반환합니다:

```pycon+sql
>>> user_alias_1 = user_table.alias()
>>> user_alias_2 = user_table.alias()
>>> print(
...     select(user_alias_1.c.name, user_alias_2.c.name).join_from(
...         user_alias_1, user_alias_2, user_alias_1.c.id > user_alias_2.c.id
...     )
... )
SELECT user_account_1.name, user_account_2.name AS name_1
FROM user_account AS user_account_1
JOIN user_account AS user_account_2 ON user_account_1.id > user_account_2.id
```

### ORM 엔티티 별칭

[`FromClause.alias()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드에 대응하는 ORM 기능은 ORM [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수이며, `User`와 `Address` 같은 엔티티에 적용할 수 있습니다. 이 함수는 ORM 기능을 유지하면서 내부적으로 원래 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체를 만듭니다. 아래의 SELECT는 `User` 엔티티에서 특정한 두 이메일 주소를 포함하는 모든 객체를 선택합니다:

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> address_alias_1 = aliased(Address)
>>> address_alias_2 = aliased(Address)
>>> print(
...     select(User)
...     .join_from(User, address_alias_1)
...     .where(address_alias_1.email_address == "patrick@aol.com")
...     .join_from(User, address_alias_2)
...     .where(address_alias_2.email_address == "patrick@gmail.com")
... )
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN address AS address_1 ON user_account.id = address_1.user_id
JOIN address AS address_2 ON user_account.id = address_2.user_id
WHERE address_1.email_address = :email_address_1
AND address_2.email_address = :email_address_2
```

팁

[ON 절 설정하기](#tutorial-select-join-onclause)에서 언급했듯이 ORM은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하는 또 다른 조인 방법을 제공합니다. 별칭을 사용하는 위의 예를 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 작성한 것은 [관계를 사용하여 별칭 대상 사이를 조인하기](../orm/queryguide/select.md#tutorial-joining-relationships-aliased)에서 볼 수 있습니다.

## 서브쿼리와 CTE

SQL의 서브쿼리는 괄호 안에 렌더링되어 바깥쪽 문의 문맥 안에 놓이는 SELECT 문입니다. 바깥쪽 문은 보통 SELECT 문이지만 반드시 그런 것은 아닙니다.

이 섹션에서는 보통 바깥쪽 SELECT의 FROM 절에 놓이는, 이른바 “비스칼라” 서브쿼리를 다룹니다. 또한 서브쿼리와 비슷한 방식으로 사용하지만 추가 기능이 있는 공통 테이블 표현식(Common Table Expression), 즉 CTE도 다룹니다.

SQLAlchemy는 서브쿼리를 나타내는 데 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를, CTE를 나타내는 데 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 사용하며, 보통 각각 [`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 메서드와 [`Select.cte()`](../core/selectable.md#sqlalchemy.sql.expression.Select.cte "sqlalchemy.sql.expression.Select.cte") 메서드에서 얻습니다. 두 객체 모두 더 큰 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소 안에서 FROM 요소로 사용할 수 있습니다.

`address` 테이블에서 행의 집계 개수를 선택하는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")를 구성할 수 있습니다(집계 함수와 GROUP BY는 앞의 [GROUP BY / HAVING을 사용하는 집계 함수](#tutorial-group-by-w-aggregates)에서 소개했습니다).

```python
>>> subq = (
...     select(func.count(address_table.c.id).label("count"), address_table.c.user_id)
...     .group_by(address_table.c.user_id)
...     .subquery()
... )
```

서브쿼리를 다른 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 다른 문 안에 포함하지 않고 그 자체로 문자열로 변환하면, 바깥 괄호가 없는 일반 SELECT 문이 나옵니다:

```pycon+sql
>>> print(subq)
SELECT count(address.id) AS count, address.user_id
FROM address GROUP BY address.user_id
```

[`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 같은 다른 FROM 객체와 똑같이 동작하며, 특히 선택하는 열의 네임스페이스인 `Subquery.c`를 포함합니다. 이 네임스페이스를 사용해 `user_id` 열과 직접 레이블을 붙인 `count` 표현식을 모두 참조할 수 있습니다:

```pycon+sql
>>> print(select(subq.c.user_id, subq.c.count))
SELECT anon_1.user_id, anon_1.count
FROM (SELECT count(address.id) AS count, address.user_id AS user_id
FROM address GROUP BY address.user_id) AS anon_1
```

`subq` 객체 안에 선택된 행이 있으므로, 이 객체를 더 큰 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 적용하여 데이터를 `user_account` 테이블에 조인할 수 있습니다:

```pycon+sql
>>> stmt = select(user_table.c.name, user_table.c.fullname, subq.c.count).join_from(
...     user_table, subq
... )

>>> print(stmt)
SELECT user_account.name, user_account.fullname, anon_1.count
FROM user_account JOIN (SELECT count(address.id) AS count, address.user_id AS user_id
FROM address GROUP BY address.user_id) AS anon_1 ON user_account.id = anon_1.user_id
```

`user_account`에서 `address`로 조인하기 위해 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드를 사용했습니다. 앞에서 본 것처럼 이 조인의 ON 절은 이번에도 외래 키 제약 조건을 바탕으로 **추론되었습니다**. SQL 서브쿼리 자체에는 제약 조건이 없지만, SQLAlchemy는 `subq.c.user_id` 열이 `address_table.c.user_id` 열에서 **파생되었음**을 파악하여 열에 표현된 제약 조건을 활용할 수 있습니다. `address_table.c.user_id` 열은 `user_table.c.id` 열로 향하는 외래 키 관계를 나타내며, 이 관계가 ON 절을 생성하는 데 사용됩니다.

### 공통 테이블 표현식(CTE)

SQLAlchemy에서 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 사용하는 방법은 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 구성 요소를 사용하는 방법과 사실상 같습니다. [`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 메서드 호출을 [`Select.cte()`](../core/selectable.md#sqlalchemy.sql.expression.Select.cte "sqlalchemy.sql.expression.Select.cte")로 바꾸면 결과 객체를 같은 방식으로 FROM 요소로 사용할 수 있지만, 렌더링되는 SQL은 매우 다른 공통 테이블 표현식 구문입니다:

```pycon+sql
>>> subq = (
...     select(func.count(address_table.c.id).label("count"), address_table.c.user_id)
...     .group_by(address_table.c.user_id)
...     .cte()
... )

>>> stmt = select(user_table.c.name, user_table.c.fullname, subq.c.count).join_from(
...     user_table, subq
... )

>>> print(stmt)
WITH anon_1 AS
(SELECT count(address.id) AS count, address.user_id AS user_id
FROM address GROUP BY address.user_id)
 SELECT user_account.name, user_account.fullname, anon_1.count
FROM user_account JOIN anon_1 ON user_account.id = anon_1.user_id
```

[`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소는 “재귀” 방식으로도 사용할 수 있으며, 더 정교한 경우에는 INSERT, UPDATE, DELETE 문의 RETURNING 절로 구성할 수도 있습니다. 이러한 추가 패턴의 세부 사항은 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")의 docstring에 있습니다.

두 경우 모두 서브쿼리와 CTE에는 SQL 수준에서 “익명” 이름이 붙었습니다. Python 코드에서는 이런 이름을 제공할 필요가 전혀 없습니다. [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")나 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 인스턴스의 객체 동일성이 렌더링될 때 객체의 구문상 정체성 역할을 합니다. SQL에 렌더링될 이름은 [`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 메서드나 [`Select.cte()`](../core/selectable.md#sqlalchemy.sql.expression.Select.cte "sqlalchemy.sql.expression.Select.cte") 메서드의 첫 번째 인수로 전달하여 제공할 수 있습니다.

더 보기

[`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") - 서브쿼리에 관한 자세한 내용

[`Select.cte()`](../core/selectable.md#sqlalchemy.sql.expression.Select.cte "sqlalchemy.sql.expression.Select.cte") - RECURSIVE 사용법과 DML 지향 CTE를 포함한 CTE 예제

### ORM 엔티티 서브쿼리/CTE

ORM에서 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 사용하면 `User`나 `Address` 클래스 같은 ORM 엔티티를, 행의 원천을 나타내는 임의의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 개념과 연관시킬 수 있습니다. 앞의 [ORM 엔티티 별칭](#tutorial-orm-entity-aliases) 섹션에서는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용해 매핑된 클래스를 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")와 연관시키는 방법을 보여 주었습니다. 여기서는 결국 같은 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 파생되는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소로 생성한 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")와 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")에 대해 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")가 같은 일을 하는 것을 보여 줍니다.

아래는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 구성 요소에 적용하여 그 행에서 ORM 엔티티를 추출할 수 있게 하는 예입니다. 결과에는 일련의 `User`와 `Address` 객체가 나타나며, 각 `Address` 객체의 데이터는 `address` 테이블에서 직접 온 것이 아니라 그 테이블에 대한 서브쿼리에서 온 것입니다.

```pycon+sql
>>> subq = select(Address).where(~Address.email_address.like("%@aol.com")).subquery()
>>> address_subq = aliased(Address, subq)
>>> stmt = (
...     select(User, address_subq)
...     .join_from(User, address_subq)
...     .order_by(User.id, address_subq.id)
... )
>>> with Session(engine) as session:
...     for user, address in session.execute(stmt):
...         print(f"{user} {address}")
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname,
anon_1.id AS id_1, anon_1.email_address, anon_1.user_id
FROM user_account JOIN
(SELECT address.id AS id, address.email_address AS email_address, address.user_id AS user_id
FROM address
WHERE address.email_address NOT LIKE ?) AS anon_1 ON user_account.id = anon_1.user_id
ORDER BY user_account.id, anon_1.id
[...] ('%@aol.com',)
User(id=1, name='spongebob', fullname='Spongebob Squarepants') Address(id=1, email_address='spongebob@sqlalchemy.org')
User(id=2, name='sandy', fullname='Sandy Cheeks') Address(id=2, email_address='sandy@sqlalchemy.org')
User(id=2, name='sandy', fullname='Sandy Cheeks') Address(id=3, email_address='sandy@squirrelpower.org')
ROLLBACK
```

다음은 또 다른 예이며, [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 대신 사용한다는 점만 빼면 완전히 같습니다.

```pycon+sql
>>> cte_obj = select(Address).where(~Address.email_address.like("%@aol.com")).cte()
>>> address_cte = aliased(Address, cte_obj)
>>> stmt = (
...     select(User, address_cte)
...     .join_from(User, address_cte)
...     .order_by(User.id, address_cte.id)
... )
>>> with Session(engine) as session:
...     for user, address in session.execute(stmt):
...         print(f"{user} {address}")
BEGIN (implicit)
WITH anon_1 AS
(SELECT address.id AS id, address.email_address AS email_address, address.user_id AS user_id
FROM address
WHERE address.email_address NOT LIKE ?)
SELECT user_account.id, user_account.name, user_account.fullname,
anon_1.id AS id_1, anon_1.email_address, anon_1.user_id
FROM user_account
JOIN anon_1 ON user_account.id = anon_1.user_id
ORDER BY user_account.id, anon_1.id
[...] ('%@aol.com',)
User(id=1, name='spongebob', fullname='Spongebob Squarepants') Address(id=1, email_address='spongebob@sqlalchemy.org')
User(id=2, name='sandy', fullname='Sandy Cheeks') Address(id=2, email_address='sandy@sqlalchemy.org')
User(id=2, name='sandy', fullname='Sandy Cheeks') Address(id=3, email_address='sandy@squirrelpower.org')
ROLLBACK
```

더 보기

[서브쿼리에서 엔티티 선택하기](../orm/queryguide/select.md#orm-queryguide-subqueries) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 섹션

## 스칼라 서브쿼리와 상관 서브쿼리

스칼라 서브쿼리는 정확히 0개 또는 1개의 행과 정확히 1개의 열을 반환하는 서브쿼리입니다. 이 서브쿼리는 바깥쪽 SELECT 문의 COLUMNS 절이나 WHERE 절에서 사용하며, FROM 절에서 사용하지 않는다는 점에서 일반 서브쿼리와 다릅니다. [상관 서브쿼리](../glossary.md#term-correlated-subquery)는 바깥쪽 SELECT 문의 테이블을 참조하는 스칼라 서브쿼리입니다.

SQLAlchemy는 스칼라 서브쿼리를 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식 계층에 속하는 [`ScalarSelect`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect") 구성 요소로 나타냅니다. 반면 일반 서브쿼리는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 계층에 속하는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 구성 요소로 나타냅니다.

스칼라 서브쿼리는 앞의 [GROUP BY / HAVING을 사용하는 집계 함수](#tutorial-group-by-w-aggregates)에서 소개한 집계 함수와 함께 사용하는 경우가 많지만 반드시 그런 것은 아닙니다. 스칼라 서브쿼리는 아래와 같이 [`Select.scalar_subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.scalar_subquery "sqlalchemy.sql.expression.Select.scalar_subquery") 메서드를 사용해 명시적으로 나타냅니다. 그 자체로 문자열로 변환할 때의 기본 문자열 형태는 두 테이블에서 선택하는 일반적인 SELECT 문으로 렌더링됩니다:

```pycon+sql
>>> subq = (
...     select(func.count(address_table.c.id))
...     .where(user_table.c.id == address_table.c.user_id)
...     .scalar_subquery()
... )
>>> print(subq)
(SELECT count(address.id) AS count_1
FROM address, user_account
WHERE user_account.id = address.user_id)
```

위의 `subq` 객체는 이제 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") SQL 표현식 계층에 속하므로 다른 열 표현식처럼 사용할 수 있습니다:

```pycon+sql
>>> print(subq == 5)
(SELECT count(address.id) AS count_1
FROM address, user_account
WHERE user_account.id = address.user_id) = :param_1
```

스칼라 서브쿼리를 그 자체로 문자열로 변환하면 FROM 절에 `user_account`와 `address`가 모두 렌더링되지만, `user_account` 테이블을 다루는 바깥쪽 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 포함하면 `user_account` 테이블이 자동으로 **상관(correlated)** 처리되어 서브쿼리의 FROM 절에 렌더링되지 않습니다:

```pycon+sql
>>> stmt = select(user_table.c.name, subq.label("address_count"))
>>> print(stmt)
SELECT user_account.name, (SELECT count(address.id) AS count_1
FROM address
WHERE user_account.id = address.user_id) AS address_count
FROM user_account
```

단순한 상관 서브쿼리는 보통 원하는 대로 올바르게 동작합니다. 그러나 상관관계가 모호한 경우에는 SQLAlchemy가 더 명확한 지정이 필요하다고 알려 줍니다:

```pycon+sql
>>> stmt = (
...     select(
...         user_table.c.name,
...         address_table.c.email_address,
...         subq.label("address_count"),
...     )
...     .join_from(user_table, address_table)
...     .order_by(user_table.c.id, address_table.c.id)
... )
>>> print(stmt)
Traceback (most recent call last):
...
InvalidRequestError: Select statement '<... Select object at ...>' returned
no FROM clauses due to auto-correlation; specify correlate(<tables>) to
control correlation manually.
```

상관시키려는 테이블이 `user_table`임을 지정하려면 [`ScalarSelect.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect.correlate "sqlalchemy.sql.expression.ScalarSelect.correlate") 메서드나 [`ScalarSelect.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect.correlate_except "sqlalchemy.sql.expression.ScalarSelect.correlate_except") 메서드를 사용합니다:

```pycon+sql
>>> subq = (
...     select(func.count(address_table.c.id))
...     .where(user_table.c.id == address_table.c.user_id)
...     .scalar_subquery()
...     .correlate(user_table)
... )
```

그러면 이 문은 다른 열과 마찬가지로 이 열의 데이터를 반환할 수 있습니다.

```pycon+sql
>>> with engine.connect() as conn:
...     result = conn.execute(
...         select(
...             user_table.c.name,
...             address_table.c.email_address,
...             subq.label("address_count"),
...         )
...         .join_from(user_table, address_table)
...         .order_by(user_table.c.id, address_table.c.id)
...     )
...     print(result.all())
BEGIN (implicit)
SELECT user_account.name, address.email_address, (SELECT count(address.id) AS count_1
FROM address
WHERE user_account.id = address.user_id) AS address_count
FROM user_account JOIN address ON user_account.id = address.user_id ORDER BY user_account.id, address.id
[...] ()
[('spongebob', 'spongebob@sqlalchemy.org', 1), ('sandy', 'sandy@sqlalchemy.org', 2),
 ('sandy', 'sandy@squirrelpower.org', 2)]
ROLLBACK
```

### LATERAL 상관

LATERAL 상관은 SQL 상관의 특수한 하위 범주로, 단일 FROM 절 안에서 선택 가능한 단위가 다른 선택 가능한 단위를 참조할 수 있게 합니다. 이는 매우 특수한 사용 사례이며, SQL 표준의 일부이지만 최근 버전의 PostgreSQL에서만 지원되는 것으로 알려져 있습니다.

일반적으로 SELECT 문이 FROM 절에서 `table1 JOIN (SELECT ...) AS subquery`를 참조하면, 오른쪽의 서브쿼리는 왼쪽의 “table1” 표현식을 참조할 수 없습니다. 상관은 이 SELECT를 완전히 감싸는 다른 SELECT에 속한 테이블만 참조할 수 있습니다. LATERAL 키워드를 사용하면 이 동작을 뒤집어 오른쪽 JOIN에서 상관을 허용할 수 있습니다.

SQLAlchemy는 [`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral") 메서드로 이 기능을 지원하며, 이 메서드는 [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral")이라는 객체를 만듭니다. [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral")은 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 및 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")와 같은 계열이지만, 구성 요소가 바깥쪽 SELECT의 FROM 절에 추가될 때의 상관 동작도 포함합니다. 다음 예는 LATERAL을 활용하는 SQL 쿼리를 보여 주며, 앞 섹션에서 설명한 “사용자 계정 / 이메일 주소 개수” 데이터를 선택합니다:

```pycon+sql
>>> subq = (
...     select(
...         func.count(address_table.c.id).label("address_count"),
...         address_table.c.email_address,
...         address_table.c.user_id,
...     )
...     .where(user_table.c.id == address_table.c.user_id)
...     .lateral()
... )
>>> stmt = (
...     select(user_table.c.name, subq.c.address_count, subq.c.email_address)
...     .join_from(user_table, subq)
...     .order_by(user_table.c.id, subq.c.email_address)
... )
>>> print(stmt)
SELECT user_account.name, anon_1.address_count, anon_1.email_address
FROM user_account
JOIN LATERAL (SELECT count(address.id) AS address_count,
address.email_address AS email_address, address.user_id AS user_id
FROM address
WHERE user_account.id = address.user_id) AS anon_1
ON user_account.id = anon_1.user_id
ORDER BY user_account.id, anon_1.email_address
```

위에서 JOIN의 오른쪽은 조인의 왼쪽에 있는 `user_account` 테이블과 상관된 서브쿼리입니다.

[`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral")을 사용할 때 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate") 메서드와 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드의 동작은 [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소에도 적용됩니다.

더 보기

[`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral")

[`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral")

## UNION, UNION ALL과 그 밖의 집합 연산

SQL에서는 UNION 또는 UNION ALL SQL 연산을 사용해 SELECT 문을 병합할 수 있으며, 이는 하나 이상의 문이 함께 산출하는 모든 행의 집합을 만듭니다. INTERSECT [ALL]과 EXCEPT [ALL] 같은 다른 집합 연산도 가능합니다.

SQLAlchemy의 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소는 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union"), [`intersect()`](../core/selectable.md#sqlalchemy.sql.expression.intersect "sqlalchemy.sql.expression.intersect"), [`except_()`](../core/selectable.md#sqlalchemy.sql.expression.except_ "sqlalchemy.sql.expression.except_") 같은 함수와 이에 대응하는 “all” 함수인 [`union_all()`](../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all"), [`intersect_all()`](../core/selectable.md#sqlalchemy.sql.expression.intersect_all "sqlalchemy.sql.expression.intersect_all"), [`except_all()`](../core/selectable.md#sqlalchemy.sql.expression.except_all "sqlalchemy.sql.expression.except_all")을 사용해 이러한 조합을 지원합니다. 이 함수들은 모두 임의 개수의 하위 selectable을 받으며, 이는 보통 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소이지만 기존 조합일 수도 있습니다.

이러한 함수가 만드는 구성 요소는 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")이며, 메서드가 더 적다는 점을 제외하면 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 같은 방식으로 사용합니다. 예를 들어 [`union_all()`](../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all")이 만든 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")는 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")로 직접 호출할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import union_all
>>> stmt1 = select(user_table).where(user_table.c.name == "sandy")
>>> stmt2 = select(user_table).where(user_table.c.name == "spongebob")
>>> u = union_all(stmt1, stmt2)
>>> with engine.connect() as conn:
...     result = conn.execute(u)
...     print(result.all())
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
UNION ALL SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[generated in ...] ('sandy', 'spongebob')
[(2, 'sandy', 'Sandy Cheeks'), (1, 'spongebob', 'Spongebob Squarepants')]
ROLLBACK
```

[`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")를 서브쿼리로 사용할 수 있도록, [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 마찬가지로 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 제공합니다. 이 메서드는 바깥쪽 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에서 참조할 수 있는 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션이 있는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 만듭니다:

```pycon+sql
>>> u_subq = u.subquery()
>>> stmt = (
...     select(u_subq.c.name, address_table.c.email_address)
...     .join_from(address_table, u_subq)
...     .order_by(u_subq.c.name, address_table.c.email_address)
... )
>>> with engine.connect() as conn:
...     result = conn.execute(stmt)
...     print(result.all())
BEGIN (implicit)
SELECT anon_1.name, address.email_address
FROM address JOIN
  (SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
  FROM user_account
  WHERE user_account.name = ?
UNION ALL
  SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
  FROM user_account
  WHERE user_account.name = ?)
AS anon_1 ON anon_1.id = address.user_id
ORDER BY anon_1.name, address.email_address
[generated in ...] ('sandy', 'spongebob')
[('sandy', 'sandy@sqlalchemy.org'), ('sandy', 'sandy@squirrelpower.org'), ('spongebob', 'spongebob@sqlalchemy.org')]
ROLLBACK
```

### UNION에서 ORM 엔티티 선택하기

앞의 예제는 두 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로 UNION을 구성하여 데이터베이스 행을 반환하는 방법을 보여 주었습니다. UNION이나 다른 집합 연산으로 행을 선택하고 이를 ORM 객체로 받으려면 두 가지 방법을 사용할 수 있습니다. 두 경우 모두 먼저 실행하려는 SELECT / UNION 등의 문을 나타내는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체를 구성합니다. 이 문은 대상 ORM 엔티티나 그 바탕이 되는 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 기준으로 구성해야 합니다:

```pycon+sql
>>> stmt1 = select(User).where(User.name == "sandy")
>>> stmt2 = select(User).where(User.name == "spongebob")
>>> u = union_all(stmt1, stmt2)
```

아직 서브쿼리 안에 중첩되지 않은 UNION을 사용하는 단순한 SELECT의 경우, 보통 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 메서드를 사용해 ORM 객체를 가져오는 문맥에서 사용할 수 있습니다. 이 방식에서는 UNION 문이 전체 쿼리를 나타내며, [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용한 후에는 기준을 추가할 수 없습니다:

```pycon+sql
>>> orm_stmt = select(User).from_statement(u)
>>> with Session(engine) as session:
...     for obj in session.execute(orm_stmt).scalars():
...         print(obj)
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ? UNION ALL SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[generated in ...] ('sandy', 'spongebob')
User(id=2, name='sandy', fullname='Sandy Cheeks')
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
ROLLBACK
```

UNION이나 다른 집합 관련 구성 요소를 엔티티 관련 구성 요소로 더 유연하게 사용하려면, [`CompoundSelect.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect.subquery "sqlalchemy.sql.expression.CompoundSelect.subquery")를 사용해 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 구성 요소를 서브쿼리로 만든 다음 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수로 ORM 객체에 연결할 수 있습니다. 이는 [ORM 엔티티 서브쿼리/CTE](#tutorial-subqueries-orm-aliased)에서 소개한 것과 같은 방식으로 동작합니다. 먼저 원하는 엔티티를 서브쿼리에 임시로 “매핑”한 다음, 다른 매핑된 클래스처럼 그 새 엔티티에서 선택합니다. 아래 예에서는 서브쿼리가 내보내는 열로 필터링하거나 정렬할 수 있으므로 UNION 바깥에 ORDER BY 같은 추가 기준을 더할 수 있습니다:

```pycon+sql
>>> user_alias = aliased(User, u.subquery())
>>> orm_stmt = select(user_alias).order_by(user_alias.id)
>>> with Session(engine) as session:
...     for obj in session.execute(orm_stmt).scalars():
...         print(obj)
BEGIN (implicit)
SELECT anon_1.id, anon_1.name, anon_1.fullname
FROM (SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
FROM user_account
WHERE user_account.name = ? UNION ALL SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
FROM user_account
WHERE user_account.name = ?) AS anon_1 ORDER BY anon_1.id
[generated in ...] ('sandy', 'spongebob')
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
ROLLBACK
```

더 보기

[UNION과 다른 집합 연산에서 엔티티 선택하기](../orm/queryguide/select.md#orm-queryguide-unions) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 섹션

## EXISTS 서브쿼리

SQL EXISTS 키워드는 [스칼라 서브쿼리](#tutorial-scalar-subquery)와 함께 사용하는 연산자로, SELECT 문이 행을 반환하는지에 따라 불리언 true 또는 false를 반환합니다. SQLAlchemy에는 EXISTS 서브쿼리를 생성하는 [`Exists`](../core/selectable.md#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists")라는 [`ScalarSelect`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect") 객체의 변형이 있으며, [`SelectBase.exists()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.exists "sqlalchemy.sql.expression.SelectBase.exists") 메서드로 가장 편리하게 생성할 수 있습니다. 아래에서는 `address`에 관련 행이 둘 이상 있는 `user_account` 행을 반환하도록 EXISTS를 만듭니다.

```pycon+sql
>>> subq = (
...     select(func.count(address_table.c.id))
...     .where(user_table.c.id == address_table.c.user_id)
...     .group_by(address_table.c.user_id)
...     .having(func.count(address_table.c.id) > 1)
... ).exists()
>>> with engine.connect() as conn:
...     result = conn.execute(select(user_table.c.name).where(subq))
...     print(result.all())
BEGIN (implicit)
SELECT user_account.name
FROM user_account
WHERE EXISTS (SELECT count(address.id) AS count_1
FROM address
WHERE user_account.id = address.user_id GROUP BY address.user_id
HAVING count(address.id) > ?)
[...] (1,)
[('sandy',)]
ROLLBACK
```

EXISTS 구성 요소는 NOT EXISTS와 같이 부정형으로 사용하는 경우가 더 많습니다. 관련 테이블에 행이 없는 행을 찾는 SQL 효율적인 형태를 제공하기 때문입니다. 아래에서는 이메일 주소가 없는 사용자 이름을 선택합니다. 두 번째 WHERE 절 안에 사용된 이진 부정 연산자(`~`)에 주목하세요.

```pycon+sql
>>> subq = (
...     select(address_table.c.id).where(user_table.c.id == address_table.c.user_id)
... ).exists()
>>> with engine.connect() as conn:
...     result = conn.execute(select(user_table.c.name).where(~subq))
...     print(result.all())
BEGIN (implicit)
SELECT user_account.name
FROM user_account
WHERE NOT (EXISTS (SELECT address.id
FROM address
WHERE user_account.id = address.user_id))
[...] ()
[('patrick',)]
ROLLBACK
```

## SQL 함수로 작업하기

이 섹션의 앞부분인 [GROUP BY / HAVING을 사용하는 집계 함수](#tutorial-group-by-w-aggregates)에서 처음 소개한 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 객체는 새 [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 객체를 만드는 팩토리 역할을 합니다. 이 객체를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 구성 요소에서 사용하면 SQL 함수 표시가 만들어지며, 보통 이름, 괄호(항상 그런 것은 아닙니다), 그리고 경우에 따라 인수로 이루어집니다. 일반적인 SQL 함수의 예는 다음과 같습니다.

- `count()` 함수는 반환되는 행의 수를 세는 집계 함수입니다.

  ```pycon+sql
  >>> print(select(func.count()).select_from(user_table))
  SELECT count(*) AS count_1
  FROM user_account
  ```
- `lower()` 함수는 문자열을 소문자로 변환하는 문자열 함수입니다.

  ```pycon+sql
  >>> print(select(func.lower("A String With Much UPPERCASE")))
  SELECT lower(:lower_2) AS lower_1
  ```
- `now()` 함수는 현재 날짜와 시간을 제공합니다. 흔히 쓰는 함수이므로 SQLAlchemy는 백엔드마다 이를 다르게 렌더링하는 방법을 알고 있으며, SQLite의 경우 CURRENT_TIMESTAMP 함수를 사용합니다.

  ```pycon+sql
  >>> stmt = select(func.now())
  >>> with engine.connect() as conn:
  ...     result = conn.execute(stmt)
  ...     print(result.all())
  BEGIN (implicit)
  SELECT CURRENT_TIMESTAMP AS now_1
  [...] ()
  [(datetime.datetime(...),)]
  ROLLBACK
  ```

대부분의 데이터베이스 백엔드에는 수백 개까지는 아니더라도 수십 개의 서로 다른 SQL 함수가 있으므로, [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")는 받아들이는 것에 최대한 관대합니다. 이 네임스페이스에서 접근하는 모든 이름은 자동으로 일반적인 방식으로 렌더링되는 SQL 함수로 간주됩니다:

```pycon+sql
>>> print(select(func.some_crazy_function(user_table.c.name, 17)))
SELECT some_crazy_function(user_account.name, :some_crazy_function_2) AS some_crazy_function_1
FROM user_account
```

한편 [`count`](../core/functions.md#sqlalchemy.sql.functions.count "sqlalchemy.sql.functions.count"), [`now`](../core/functions.md#sqlalchemy.sql.functions.now "sqlalchemy.sql.functions.now"), [`max`](../core/functions.md#sqlalchemy.sql.functions.max "sqlalchemy.sql.functions.max"), [`concat`](../core/functions.md#sqlalchemy.sql.functions.concat "sqlalchemy.sql.functions.concat")처럼 매우 흔한 비교적 소수의 SQL 함수에는 미리 준비된 버전이 있어, 올바른 타입 정보를 제공하고 경우에 따라 백엔드별 SQL 생성도 제공합니다. 아래 예는 [`now`](../core/functions.md#sqlalchemy.sql.functions.now "sqlalchemy.sql.functions.now") 함수에 대해 PostgreSQL 방언과 Oracle Database 방언에서 생성되는 SQL을 비교합니다:

```pycon+sql
>>> from sqlalchemy.dialects import postgresql
>>> print(select(func.now()).compile(dialect=postgresql.dialect()))
SELECT now() AS now_1
>>> from sqlalchemy.dialects import oracle
>>> print(select(func.now()).compile(dialect=oracle.dialect()))
SELECT CURRENT_TIMESTAMP AS now_1 FROM DUAL
```

### 함수에는 반환 타입이 있습니다

함수는 열 표현식이므로, 생성된 SQL 표현식의 데이터 타입을 기술하는 SQL [데이터 타입](../core/types.md#types-toplevel)도 가집니다. 여기서는 이 타입을 “SQL 반환 타입”이라고 부릅니다. Python 함수의 “반환 타입”과 구별하여, 데이터베이스 측 SQL 표현식의 문맥에서 함수가 반환하는 SQL 값의 타입을 가리킵니다.

SQL 함수의 SQL 반환 타입에는 보통 디버깅 목적으로 `Function.type` 어트리뷰트를 참조하여 접근할 수 있습니다. 매우 흔한 SQL 함수 중 **일부 소수**에는 이 타입이 미리 설정되어 있지만, 대부분의 SQL 함수에서는 따로 지정하지 않으면 “null” 데이터 타입입니다:

```pycon+sql
>>> # pre-configured SQL function (only a few dozen of these)
>>> func.now().type
DateTime()

>>> # arbitrary SQL function (all other SQL functions)
>>> func.run_some_calculation().type
NullType()
```

이러한 SQL 반환 타입은 함수 표현식을 더 큰 표현식의 문맥에서 사용할 때 중요합니다. 즉 수학 연산자는 표현식의 데이터 타입이 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")나 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 같은 것일 때 더 잘 동작하며, JSON 접근자가 동작하려면 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 같은 타입을 사용해야 합니다. 특정 부류의 함수는 열 값 대신 전체 행을 반환하므로 특정 열을 참조해야 합니다. 이런 함수를 [테이블 값 함수](#tutorial-functions-table-valued)라고 합니다.

함수의 SQL 반환 타입은 문을 실행하고 행을 돌려받을 때 SQLAlchemy가 결과 집합 처리를 적용해야 하는 경우에도 중요할 수 있습니다. 대표적인 예는 SQLite의 날짜 관련 함수이며, SQLAlchemy의 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")과 관련 데이터 타입이 결과 행을 받을 때 문자열 값을 Python `datetime()` 객체로 변환하는 역할을 맡습니다.

만들려는 함수에 특정 타입을 적용하려면 [`Function.type_`](../core/functions.md#sqlalchemy.sql.functions.Function.params.type_ "sqlalchemy.sql.functions.Function") 매개변수로 전달합니다. 타입 인수는 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스이거나 인스턴스일 수 있습니다. 아래 예에서는 PostgreSQL `json_object()` 함수를 생성하기 위해 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 클래스를 전달하며, SQL 반환 타입은 JSON 타입이 됩니다:

```pycon+sql
>>> from sqlalchemy import JSON
>>> function_expr = func.json_object('{a, 1, b, "def", c, 3.5}', type_=JSON)
```

[`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입으로 JSON 함수를 만들면 SQL 표현식 객체는 요소 접근과 같은 JSON 관련 기능을 갖게 됩니다:

```pycon+sql
>>> stmt = select(function_expr["def"])
>>> print(stmt)
SELECT json_object(:json_object_1)[:json_object_2] AS anon_1
```

### 내장 함수에는 미리 설정된 반환 타입이 있습니다

[`count`](../core/functions.md#sqlalchemy.sql.functions.count "sqlalchemy.sql.functions.count"), [`max`](../core/functions.md#sqlalchemy.sql.functions.max "sqlalchemy.sql.functions.max"), [`min`](../core/functions.md#sqlalchemy.sql.functions.min "sqlalchemy.sql.functions.min") 같은 일반적인 집계 함수와 [`now`](../core/functions.md#sqlalchemy.sql.functions.now "sqlalchemy.sql.functions.now") 같은 극소수의 날짜 함수, [`concat`](../core/functions.md#sqlalchemy.sql.functions.concat "sqlalchemy.sql.functions.concat") 같은 문자열 함수의 경우 SQL 반환 타입이 적절히 설정되며, 때로는 사용 방식에 따라 정해집니다. [`max`](../core/functions.md#sqlalchemy.sql.functions.max "sqlalchemy.sql.functions.max") 함수와 비슷한 집계 필터링 함수는 주어진 인수를 바탕으로 SQL 반환 타입을 설정합니다:

```pycon+sql
>>> m1 = func.max(Column("some_int", Integer))
>>> m1.type
Integer()

>>> m2 = func.max(Column("some_str", String))
>>> m2.type
String()
```

날짜 및 시간 함수는 보통 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime"), [`Date`](../core/type_basics.md#sqlalchemy.types.Date "sqlalchemy.types.Date"), [`Time`](../core/type_basics.md#sqlalchemy.types.Time "sqlalchemy.types.Time")으로 기술되는 SQL 표현식에 해당합니다:

```pycon+sql
>>> func.now().type
DateTime()
>>> func.current_date().type
Date()
```

[`concat`](../core/functions.md#sqlalchemy.sql.functions.concat "sqlalchemy.sql.functions.concat") 같은 알려진 문자열 함수는 SQL 표현식의 타입이 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")임을 압니다:

```pycon+sql
>>> func.concat("x", "y").type
String()
```

그러나 대다수의 SQL 함수는 SQLAlchemy의 매우 작은 알려진 함수 목록에 명시적으로 들어 있지 않습니다. 예를 들어 문자열의 대소문자를 변환하기 위해 SQL 함수 `func.lower()`와 `func.upper()`를 사용하는 데는 보통 문제가 없지만, SQLAlchemy는 실제로 이 함수를 알지 못하므로 SQL 반환 타입이 “null”입니다:

```pycon+sql
>>> func.upper("lowercase").type
NullType()
```

`upper`와 `lower` 같은 단순한 함수에서는 보통 이 문제가 중요하지 않습니다. 문자열 값은 SQLAlchemy 측의 특별한 타입 처리 없이도 데이터베이스에서 받을 수 있고, SQLAlchemy의 타입 강제 변환 규칙이 의도를 올바르게 추측하는 경우도 많기 때문입니다. 예를 들어 Python `+` 연산자는 표현식의 양쪽을 살펴보아 문자열 연결 연산자로 올바르게 해석됩니다:

```pycon+sql
>>> print(select(func.upper("lowercase") + " suffix"))
SELECT upper(:upper_1) || :upper_2 AS anon_1
```

전반적으로 [`Function.type_`](../core/functions.md#sqlalchemy.sql.functions.Function.params.type_ "sqlalchemy.sql.functions.Function") 매개변수가 필요할 가능성이 높은 상황은 다음과 같습니다.

1. 함수가 SQLAlchemy 내장 함수가 아닌 경우입니다. 이는 함수를 만들고 `Function.type` 어트리뷰트를 살펴보면 확인할 수 있습니다. 즉 다음과 같습니다:

   ```pycon+sql
   >>> func.count().type
   Integer()
   ```

   이와 비교하면:

   ```pycon+sql
   >>> func.json_object('{"a", "b"}').type
   NullType()
   ```
2. 함수를 인식하는 표현식 지원이 필요한 경우입니다. 대개 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")이나 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 같은 데이터 타입과 관련된 특수 연산자를 말합니다.
3. 결과 값 처리가 필요한 경우입니다. `DateTime`, [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean"), [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 타입이나, 역시 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON"), [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 같은 특수 데이터 타입이 해당할 수 있습니다.

### 고급 SQL 함수 기법

다음 하위 섹션에서는 SQL 함수로 할 수 있는 더 많은 것을 보여 줍니다. 이 기법은 기본적인 SQL 함수 사용보다 덜 흔하고 더 고급이지만 그럼에도 매우 인기가 있습니다. 이는 주로 PostgreSQL이 JSON 데이터에 널리 쓰이는 테이블 값 및 열 값 형식을 포함한 더 복잡한 함수 형식을 강조하기 때문입니다.

#### 윈도 함수 사용하기

윈도 함수는 SQL 집계 함수의 특수한 사용법으로, 개별 결과 행이 처리되는 동안 그룹으로 반환되는 행에 대한 집계 값을 계산합니다. `MAX()` 같은 함수는 행 집합 안에서 열의 가장 큰 값을 주지만, 같은 함수를 “윈도 함수”로 사용하면 각 행에 대해 *그 행까지의* 가장 큰 값을 줍니다.

SQL에서 윈도 함수를 사용하면 함수를 적용할 행, 서로 다른 행 부분집합에 대해 윈도를 고려하는 “partition” 값, 그리고 행을 집계 함수에 적용할 순서를 나타내는 중요한 “order by” 표현식을 지정할 수 있습니다.

SQLAlchemy에서 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스가 생성하는 모든 SQL 함수에는 윈도 함수, 즉 “OVER” 구문을 부여하는 [`FunctionElement.over()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over") 메서드가 있습니다. 이 메서드가 만드는 구성 요소는 [`Over`](../core/sqlelement.md#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 구성 요소입니다.

윈도 함수와 함께 흔히 사용하는 함수는 단순히 행을 세는 `row_number()` 함수입니다. 이 행 개수를 사용자 이름으로 분할하여 개별 사용자의 이메일 주소에 번호를 매길 수 있습니다.

```pycon+sql
>>> stmt = (
...     select(
...         func.row_number().over(partition_by=user_table.c.name),
...         user_table.c.name,
...         address_table.c.email_address,
...     )
...     .select_from(user_table)
...     .join(address_table)
... )
>>> with engine.connect() as conn:  
...     result = conn.execute(stmt)
...     print(result.all())
BEGIN (implicit)
SELECT row_number() OVER (PARTITION BY user_account.name) AS anon_1,
user_account.name, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
[...] ()
[(1, 'sandy', 'sandy@sqlalchemy.org'), (2, 'sandy', 'sandy@squirrelpower.org'), (1, 'spongebob', 'spongebob@sqlalchemy.org')]
ROLLBACK
```

위에서는 [`FunctionElement.over.partition_by`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.over.params.partition_by "sqlalchemy.sql.functions.FunctionElement.over") 매개변수를 사용하여 OVER 절 안에 `PARTITION BY` 절이 렌더링되게 합니다. [`FunctionElement.over.order_by`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.over.params.order_by "sqlalchemy.sql.functions.FunctionElement.over")를 사용하면 `ORDER BY` 절도 활용할 수 있습니다.

```pycon+sql
>>> stmt = (
...     select(
...         func.count().over(order_by=user_table.c.name),
...         user_table.c.name,
...         address_table.c.email_address,
...     )
...     .select_from(user_table)
...     .join(address_table)
... )
>>> with engine.connect() as conn:  
...     result = conn.execute(stmt)
...     print(result.all())
BEGIN (implicit)
SELECT count(*) OVER (ORDER BY user_account.name) AS anon_1,
user_account.name, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
[...] ()
[(2, 'sandy', 'sandy@sqlalchemy.org'), (2, 'sandy', 'sandy@squirrelpower.org'), (3, 'spongebob', 'spongebob@sqlalchemy.org')]
ROLLBACK
```

윈도 함수의 추가 옵션으로 범위 사용이 있습니다. 더 많은 예는 [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")를 참고하세요.

팁

[`FunctionElement.over()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over") 메서드는 실제로 집계 함수인 SQL 함수에만 적용된다는 점이 중요합니다. [`Over`](../core/sqlelement.md#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 구성 요소는 주어진 어떤 SQL 함수에 대해서도 기꺼이 렌더링되지만, 함수 자체가 SQL 집계 함수가 아니면 데이터베이스가 표현식을 거부합니다.

#### 특수 수정자 ORDER BY, WITHIN GROUP, FILTER

일부 형식의 SQL 집계 함수는 함수의 범위 안에서 집계되는 요소의 정렬을 지원합니다. 이는 보통 컬렉션의 내용을 계속 열거하는 값을 만드는 집계 함수에 적용됩니다. 예를 들어 요소의 배열을 생성하는 `array_agg()` 함수, 구분자로 나눈 문자열을 생성하는 PostgreSQL `string_agg()` 함수(MySQL과 SQLite 같은 다른 백엔드는 비슷한 방식으로 `group_concat()` 함수를 사용합니다), JSON 배열을 만드는 MySQL `json_arrayagg()` 함수가 있습니다. 이러한 함수에 전달되는 요소의 정렬은 함수의 적절한 부분에 ORDER BY를 렌더링하는 [`FunctionElement.aggregate_order_by()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by") 메서드로 지원됩니다:

```pycon+sql
>>> stmt = select(
...     func.group_concat(user_table.c.name).aggregate_order_by(user_table.c.name.desc())
... )
>>> print(stmt)
SELECT group_concat(user_account.name ORDER BY user_account.name DESC) AS group_concat_1
FROM user_account
```

팁

위의 예는 SQLite에서 사용할 수 있는, 문자열을 연결하는 `group_concat()` 함수의 사용을 보여 줍니다. SQLite에서 ORDER BY 기능을 사용하려면 SQLite 3.44.0 이상이 필요합니다. 문자열 집계 함수의 사용 가능 여부, 이름, 구체적인 구문은 백엔드마다 크게 다르므로, SQLAlchemy는 문자열 연결 전용으로 백엔드에 의존하지 않는 버전인 [`aggregate_strings()`](../core/functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings")도 제공합니다.

집계 함수에 대한 더 구체적인 형태의 ORDER BY는 “WITHIN GROUP” SQL 구문입니다. 모든 집계 정렬에 이 구문을 요구하는 Oracle Database나 Microsoft SQL Server 같은 백엔드에서 컴파일할 때는 [`FunctionElement.aggregate_order_by()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by")가 이 구문을 직접 렌더링하는 경우도 있습니다. 그 밖에도 PostgreSQL, Oracle Database, Microsoft SQL Server가 지원하는 “정렬 집합(ordered set)” 또는 “가상 집합(hypothetical set)” 집계 함수와 함께 사용할 때는 “WITHIN GROUP” SQL 구문을 명시적으로 호출해야 할 때가 있습니다. 흔한 “정렬 집합” 함수로는 `percentile_cont()`와 `rank()`가 있습니다. SQLAlchemy에는 [`FunctionElement.within_group()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 메서드를 포함하는 내장 구현 [`rank`](../core/functions.md#sqlalchemy.sql.functions.rank "sqlalchemy.sql.functions.rank"), [`dense_rank`](../core/functions.md#sqlalchemy.sql.functions.dense_rank "sqlalchemy.sql.functions.dense_rank"), [`mode`](../core/functions.md#sqlalchemy.sql.functions.mode "sqlalchemy.sql.functions.mode"), [`percentile_cont`](../core/functions.md#sqlalchemy.sql.functions.percentile_cont "sqlalchemy.sql.functions.percentile_cont"), [`percentile_disc`](../core/functions.md#sqlalchemy.sql.functions.percentile_disc "sqlalchemy.sql.functions.percentile_disc")가 있습니다:

```pycon+sql
>>> print(
...     func.unnest(
...         func.percentile_disc([0.25, 0.5, 0.75, 1]).within_group(user_table.c.name)
...     )
... )
unnest(percentile_disc(:percentile_disc_1) WITHIN GROUP (ORDER BY user_account.name))
```

“FILTER”는 일부 백엔드에서 지원하며, 집계 함수의 범위를 반환되는 전체 행 범위에 비해 특정 행 부분집합으로 제한합니다. [`FunctionElement.filter()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter") 메서드로 사용할 수 있습니다:

```pycon+sql
>>> stmt = (
...     select(
...         func.count(address_table.c.email_address).filter(user_table.c.name == "sandy"),
...         func.count(address_table.c.email_address).filter(
...             user_table.c.name == "spongebob"
...         ),
...     )
...     .select_from(user_table)
...     .join(address_table)
... )
>>> with engine.connect() as conn:  
...     result = conn.execute(stmt)
...     print(result.all())
BEGIN (implicit)
SELECT count(address.email_address) FILTER (WHERE user_account.name = ?) AS anon_1,
count(address.email_address) FILTER (WHERE user_account.name = ?) AS anon_2
FROM user_account JOIN address ON user_account.id = address.user_id
[...] ('sandy', 'spongebob')
[(2, 1)]
ROLLBACK
```

#### 테이블 값 함수

테이블 값 SQL 함수는 이름이 지정된 하위 요소를 포함하는 스칼라 표현을 지원합니다. JSON 및 ARRAY 지향 함수와 `generate_series()` 같은 함수에 자주 사용하는 테이블 값 함수는 FROM 절에 지정한 다음 테이블처럼, 때로는 열처럼 참조합니다. 이런 형식의 함수는 PostgreSQL 데이터베이스에서 두드러지지만, 일부 형식의 테이블 값 함수는 SQLite, Oracle Database, SQL Server에서도 지원됩니다.

더 보기

[테이블 값, 테이블 및 열 값 함수, Row 및 Tuple 객체](../dialects/postgresql.md#postgresql-table-valued-overview) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서

많은 데이터베이스가 테이블 값 형식과 그 밖의 특수 형식을 지원하지만, 이러한 기능에 대한 수요는 PostgreSQL에서 가장 많은 편입니다. PostgreSQL 구문의 추가 예제와 추가 기능은 이 섹션을 참고하세요.

SQLAlchemy는 기본적인 “테이블 값 함수” 구성 요소로 [`FunctionElement.table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 메서드를 제공합니다. 이 메서드는 위치 인수로 전달한 문자열 이름을 바탕으로 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 객체를 이름이 지정된 일련의 열을 포함하는 FROM 절로 변환합니다. 반환되는 [`TableValuedAlias`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 객체는 함수를 지원하는 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소이며, [별칭 사용하기](#tutorial-using-aliases)에서 소개한 다른 FROM 절처럼 사용할 수 있습니다. 아래에서는 `json_each()` 함수를 보여 줍니다. 이 함수는 PostgreSQL에서 흔히 쓰이지만 최신 버전의 SQLite에서도 지원됩니다:

```pycon+sql
>>> onetwothree = func.json_each('["one", "two", "three"]').table_valued("value")
>>> stmt = select(onetwothree).where(onetwothree.c.value.in_(["two", "three"]))
>>> with engine.connect() as conn:
...     result = conn.execute(stmt)
...     result.all()
BEGIN (implicit)
SELECT anon_1.value
FROM json_each(?) AS anon_1
WHERE anon_1.value IN (?, ?)
[...] ('["one", "two", "three"]', 'two', 'three')
[('two',), ('three',)]
ROLLBACK
```

위에서는 SQLite와 PostgreSQL이 지원하는 `json_each()` JSON 함수를 사용하여 `value`라고 참조하는 단일 열이 있는 테이블 값 표현식을 생성한 다음, 세 행 중 두 행을 선택했습니다.

더 보기

[테이블 값 함수](../dialects/postgresql.md#postgresql-table-valued) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서 - 이 섹션에서는 PostgreSQL에서 동작하는 것으로 알려진 특수한 열 파생과 “WITH ORDINALITY” 같은 추가 구문을 자세히 설명합니다.

#### 열 값 함수 - 스칼라 열로서의 테이블 값 함수

PostgreSQL과 Oracle Database가 지원하는 특수 구문 중에는 FROM 절에서 함수를 참조하고, 그 함수가 SELECT 문의 열 절이나 다른 열 표현식 문맥에서 단일 열로 전달되는 것이 있습니다. PostgreSQL은 `json_array_elements()`, `json_object_keys()`, `json_each_text()`, `json_each()` 등의 함수에 이 구문을 많이 활용합니다.

SQLAlchemy는 이를 “열 값(column valued)” 함수라고 부르며, [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 구성 요소에 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 수정자를 적용하여 사용할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import select, func
>>> stmt = select(func.json_array_elements('["one", "two"]').column_valued("x"))
>>> print(stmt)
SELECT x
FROM json_array_elements(:json_array_elements_1) AS x
```

“열 값” 형식은 Oracle Database 방언에서도 지원되며, 사용자 정의 SQL 함수에 사용할 수 있습니다:

```pycon+sql
>>> from sqlalchemy.dialects import oracle
>>> stmt = select(func.scalar_strings(5).column_valued("s"))
>>> print(stmt.compile(dialect=oracle.dialect()))
SELECT s.COLUMN_VALUE
FROM TABLE (scalar_strings(:scalar_strings_1)) s
```

더 보기

[열 값 함수](../dialects/postgresql.md#postgresql-column-valued) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서

## 데이터 캐스트와 타입 강제 변환

SQL에서는 표현식의 데이터 타입을 명시적으로 나타내야 할 때가 많습니다. 그러지 않으면 모호한 표현식에서 어떤 타입이 예상되는지 데이터베이스에 알리기 위해서이거나, 경우에 따라 SQL 표현식의 암시된 데이터 타입을 다른 것으로 변환하기 위해서입니다. 이 작업에는 SQL CAST 키워드를 사용하며, SQLAlchemy에서는 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수가 이를 제공합니다. 이 함수는 열 표현식과 데이터 타입 객체를 인수로 받습니다. 아래에서는 `user_table.c.id` 열 객체에서 SQL 표현식 `CAST(user_account.id AS VARCHAR)`를 만듭니다:

```pycon+sql
>>> from sqlalchemy import cast
>>> stmt = select(cast(user_table.c.id, String))
>>> with engine.connect() as conn:
...     result = conn.execute(stmt)
...     result.all()
BEGIN (implicit)
SELECT CAST(user_account.id AS VARCHAR) AS id
FROM user_account
[...] ()
[('1',), ('2',), ('3',)]
ROLLBACK
```

[`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수는 SQL CAST 구문을 렌더링할 뿐 아니라, Python 측에서도 주어진 데이터 타입으로 동작하는 SQLAlchemy 열 표현식을 만듭니다. 예를 들어 문자열 표현식을 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")로 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")으로 변환하면 JSON 첨자 및 비교 연산자를 사용할 수 있게 됩니다:

```pycon+sql
>>> from sqlalchemy import JSON
>>> print(cast("{'a': 'b'}", JSON)["a"])
CAST(:param_1 AS JSON)[:param_2]
```

### type_coerce() - Python 전용 “캐스트”

위에서 언급한 모든 이유로 SQLAlchemy가 표현식의 데이터 타입을 알아야 하지만, CAST 표현식 없이도 이미 동작하는 SQL 작업을 방해할 수 있어 SQL 측에는 CAST 표현식 자체를 렌더링하지 않아야 할 때가 있습니다. 꽤 흔한 이 사용 사례를 위해 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")와 밀접하게 관련된 또 다른 함수 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")가 있습니다. 이 함수는 Python 표현식이 특정 SQL 데이터베이스 타입을 갖도록 설정하지만 데이터베이스 측에 `CAST` 키워드나 데이터 타입을 렌더링하지 않습니다. [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")는 특히 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 다룰 때 중요합니다. 이 타입은 보통 플랫폼마다 문자열 지향 데이터 타입과 복잡한 관계를 가지며, SQLite와 MariaDB에서처럼 명시적인 데이터 타입이 아닐 수도 있습니다. 아래에서는 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용해 Python 구조를 JSON 문자열로 MySQL의 JSON 함수 중 하나에 전달합니다.

```pycon+sql
>>> import json
>>> from sqlalchemy import JSON
>>> from sqlalchemy import type_coerce
>>> from sqlalchemy.dialects import mysql
>>> s = select(type_coerce({"some_key": {"foo": "bar"}}, JSON)["some_key"])
>>> print(s.compile(dialect=mysql.dialect()))
SELECT JSON_EXTRACT(%s, %s) AS anon_1
```

위에서는 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용해 Python 딕셔너리를 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")으로 처리해야 함을 나타냈기 때문에 MySQL의 `JSON_EXTRACT` SQL 함수가 호출되었습니다. 그 결과 Python `__getitem__` 연산자(이 경우 `['some_key']`)를 사용할 수 있게 되어 `JSON_EXTRACT` 경로 표현식(표시되지 않았지만 이 경우 최종적으로 `'$."some_key"'`)이 렌더링될 수 있었습니다.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [UPDATE 문과 DELETE 문 사용하기](data_update.md)
