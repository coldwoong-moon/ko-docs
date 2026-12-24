<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/select.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html) | 다음: [상속 매핑에 대한 SELECT 문 작성하기](inheritance.md)

# ORM 매핑된 클래스에 대한 SELECT 문 작성하기

이 문서에 관하여

이 섹션에서는 [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에서 처음 보여 준, [매핑된 클래스 선언하기](../../tutorial/metadata.md#tutorial-declaring-mapped-classes) 섹션의 ORM 매핑을 사용합니다.

[이 페이지의 ORM 설정 보기](https://docs.sqlalchemy.org/en/21/orm/queryguide/_plain_setup.html).

SELECT 문은 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 반환하는 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수로 만듭니다. 반환할 엔티티 및/또는 SQL 표현식(즉 “열” 절)은 함수에 위치 인수로 전달합니다. 그다음에는 아래에서 보여 주는 [`Select.where()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드 같은 추가 메서드를 사용하여 완전한 문을 생성합니다:

```pycon+sql
>>> from sqlalchemy import select
>>> stmt = select(User).where(User.name == "spongebob")
```

완성된 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체가 있을 때, ORM 안에서 이를 실행하여 행을 받으려면 객체를 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달합니다. 그러면 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 반환됩니다:

```pycon+sql
>>> result = session.execute(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('spongebob',)
>>> for user_obj in result.scalars():
...     print(f"{user_obj.name} {user_obj.fullname}")
spongebob Spongebob Squarepants
```

## ORM 엔티티와 어트리뷰트 선택하기

[`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 매핑된 클래스와, 매핑된 열을 나타내는 클래스 수준 어트리뷰트를 포함한 ORM 엔티티를 받습니다. 이들은 생성 시점에 [ORM 애너테이션이 지정된](../../glossary.md#term-ORM-annotated) [`FromClause`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소와 [`ColumnElement`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 요소로 변환됩니다.

ORM 애너테이션이 지정된 엔티티를 포함하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체는 보통 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 아니라 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 사용하여 실행합니다. 그래야 ORM 매핑된 객체의 인스턴스를 반환하는 것을 포함한 ORM 관련 기능이 적용될 수 있습니다. [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 직접 사용하면 결과 행에는 열 수준 데이터만 포함됩니다.

### ORM 엔티티 선택하기

아래에서는 `User` 엔티티에서 선택하여, `User`가 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 선택하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 만듭니다:

```pycon+sql
>>> result = session.execute(select(User).order_by(User.id))
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account ORDER BY user_account.id
[...] ()
```

ORM 엔티티에서 선택하면 엔티티 자체가 일련의 개별 열이 아니라 요소가 하나인 행으로 결과에 반환됩니다. 예를 들어 위에서 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")는 행마다 요소가 하나뿐인 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 반환하며, 그 요소는 `User` 객체를 담고 있습니다:

```pycon+sql
>>> result.all()
[(User(id=1, name='spongebob', fullname='Spongebob Squarepants'),),
 (User(id=2, name='sandy', fullname='Sandy Cheeks'),),
 (User(id=3, name='patrick', fullname='Patrick Star'),),
 (User(id=4, name='squidward', fullname='Squidward Tentacles'),),
 (User(id=5, name='ehkrabs', fullname='Eugene H. Krabs'),)]
```

ORM 엔티티를 포함하는 단일 요소 행의 목록을 선택할 때는 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 생성을 건너뛰고 ORM 엔티티를 직접 받는 것이 일반적입니다. 이는 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드 대신 [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 메서드로 실행하여 가장 쉽게 할 수 있으며, 그러면 행이 아니라 단일 요소를 제공하는 [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체가 반환됩니다:

```pycon+sql
>>> session.scalars(select(User).order_by(User.id)).all()
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account ORDER BY user_account.id
[...] ()
[User(id=1, name='spongebob', fullname='Spongebob Squarepants'),
 User(id=2, name='sandy', fullname='Sandy Cheeks'),
 User(id=3, name='patrick', fullname='Patrick Star'),
 User(id=4, name='squidward', fullname='Squidward Tentacles'),
 User(id=5, name='ehkrabs', fullname='Eugene H. Krabs')]
```

[`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 메서드를 호출하는 것은 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 호출하여 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 받은 다음, [`Result.scalars()`](../../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 호출하여 [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체를 받는 것과 동등합니다.

### 여러 ORM 엔티티를 동시에 선택하기

[`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수는 한 번에 ORM 클래스 및/또는 열 표현식을 몇 개든 받을 수 있으며, 여러 ORM 클래스를 요청할 수도 있습니다. 여러 ORM 클래스에서 SELECT하면 각 결과 행에서 클래스 이름에 따라 이름이 지정됩니다. 아래 예에서 `User`와 `Address`에 대한 SELECT의 결과 행은 이들을 `User`와 `Address`라는 이름으로 참조합니다:

```pycon+sql
>>> stmt = select(User, Address).join(User.addresses).order_by(User.id, Address.id)
>>> for row in session.execute(stmt):
...     print(f"{row.User.name} {row.Address.email_address}")
SELECT user_account.id, user_account.name, user_account.fullname,
address.id AS id_1, address.user_id, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
ORDER BY user_account.id, address.id
[...] ()
spongebob spongebob@sqlalchemy.org
sandy sandy@sqlalchemy.org
sandy squirrel@squirrelpower.org
patrick pat999@aol.com
squidward stentcl@sqlalchemy.org
```

행에서 이 엔티티에 다른 이름을 할당하고 싶다면, [`aliased.name`](api.md#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased") 매개변수를 사용하는 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소로 명시적인 이름의 별칭을 지정합니다:

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> user_cls = aliased(User, name="user_cls")
>>> email_cls = aliased(Address, name="email")
>>> stmt = (
...     select(user_cls, email_cls)
...     .join(user_cls.addresses.of_type(email_cls))
...     .order_by(user_cls.id, email_cls.id)
... )
>>> row = session.execute(stmt).first()
SELECT user_cls.id, user_cls.name, user_cls.fullname,
email.id AS id_1, email.user_id, email.email_address
FROM user_account AS user_cls JOIN address AS email
ON user_cls.id = email.user_id ORDER BY user_cls.id, email.id
[...] ()
>>> print(f"{row.user_cls.name} {row.email.email_address}")
spongebob spongebob@sqlalchemy.org
```

위의 별칭 형식은 [관계를 사용하여 별칭 대상 사이를 조인하기](#orm-queryguide-joining-relationships-aliased)에서 더 설명합니다.

[`Select.add_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.add_columns "sqlalchemy.sql.expression.Select.add_columns") 메서드를 사용하여 기존 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 열 절에 ORM 클래스 및/또는 열 표현식을 추가할 수도 있습니다. 이 형식으로도 위와 같은 문을 만들 수 있습니다:

```pycon+sql
>>> stmt = (
...     select(User).join(User.addresses).add_columns(Address).order_by(User.id, Address.id)
... )
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname,
address.id AS id_1, address.user_id, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
ORDER BY user_account.id, address.id
```

### 개별 어트리뷰트 선택하기

`User.name`과 `Address.email_address` 같은 매핑된 클래스의 어트리뷰트는 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 전달할 때 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이나 다른 SQL 표현식 객체처럼 사용할 수 있습니다. 특정 열에 대한 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 만들면 `User`나 `Address` 객체 같은 엔티티가 **아니라** [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 반환됩니다. 각 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에는 각 열이 개별적으로 나타납니다:

```pycon+sql
>>> result = session.execute(
...     select(User.name, Address.email_address)
...     .join(User.addresses)
...     .order_by(User.id, Address.id)
... )
SELECT user_account.name, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
ORDER BY user_account.id, address.id
[...] ()
```

위의 문은 아래의 런타임 시연에서 보여 주는 것처럼 `name` 열과 `email_address` 열이 있는 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 반환합니다:

```pycon+sql
>>> for row in result:
...     print(f"{row.name}  {row.email_address}")
spongebob  spongebob@sqlalchemy.org
sandy  sandy@sqlalchemy.org
sandy  squirrel@squirrelpower.org
patrick  pat999@aol.com
squidward  stentcl@sqlalchemy.org
```

### 번들로 선택한 어트리뷰트 그룹화하기

[`Bundle`](api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 구성 요소는 결과 행에서 열 표현식의 집합을 그룹화할 수 있게 하는, 확장 가능한 ORM 전용 구성 요소입니다:

```pycon+sql
>>> from sqlalchemy.orm import Bundle
>>> stmt = select(
...     Bundle("user", User.name, User.fullname),
...     Bundle("email", Address.email_address),
... ).join_from(User, Address)
>>> for row in session.execute(stmt):
...     print(f"{row.user.name} {row.user.fullname} {row.email.email_address}")
SELECT user_account.name, user_account.fullname, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
[...] ()
spongebob Spongebob Squarepants spongebob@sqlalchemy.org
sandy Sandy Cheeks sandy@sqlalchemy.org
sandy Sandy Cheeks squirrel@squirrelpower.org
patrick Patrick Star pat999@aol.com
squidward Squidward Tentacles stentcl@sqlalchemy.org
```

[`Bundle`](api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")은 가벼운 뷰와 사용자 정의 열 그룹을 만드는 데 유용할 수 있습니다. 다른 데이터 구조를 반환하기 위해 [`Bundle`](api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 서브클래스를 만들 수도 있습니다. 예는 [`Bundle.create_row_processor()`](api.md#sqlalchemy.orm.Bundle.create_row_processor "sqlalchemy.orm.Bundle.create_row_processor")를 참고하세요. 편의를 위해 dict를 반환하는 서브클래스 [`DictBundle`](api.md#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")이 제공됩니다.

더 보기

[`Bundle`](api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")

[`DictBundle`](api.md#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")

[`Bundle.create_row_processor()`](api.md#sqlalchemy.orm.Bundle.create_row_processor "sqlalchemy.orm.Bundle.create_row_processor")

### ORM 별칭 선택하기

튜토리얼의 [별칭 사용하기](../../tutorial/data_select.md#tutorial-using-aliases)에서 설명했듯이, ORM 엔티티의 SQL 별칭은 매핑된 클래스에 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 사용하여 만듭니다:

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> u1 = aliased(User)
>>> print(select(u1).order_by(u1.id))
SELECT user_account_1.id, user_account_1.name, user_account_1.fullname
FROM user_account AS user_account_1 ORDER BY user_account_1.id
```

[`Table.alias()`](../../core/metadata.md#sqlalchemy.schema.Table.alias "sqlalchemy.schema.Table.alias")를 사용할 때와 마찬가지로 SQL 별칭에는 익명 이름이 지정됩니다. 행에서 명시적인 이름으로 엔티티를 선택하는 경우에는 [`aliased.name`](api.md#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased") 매개변수도 전달할 수 있습니다:

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> u1 = aliased(User, name="u1")
>>> stmt = select(u1).order_by(u1.id)
>>> row = session.execute(stmt).first()
SELECT u1.id, u1.name, u1.fullname
FROM user_account AS u1 ORDER BY u1.id
[...] ()
>>> print(f"{row.u1.name}")
spongebob
```

더 보기

[`aliased`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소는 다음을 포함한 여러 사용 사례의 중심입니다.

- ORM에서 서브쿼리 사용하기. [서브쿼리에서 엔티티 선택하기](#orm-queryguide-subqueries) 섹션과 [서브쿼리에 조인하기](#orm-queryguide-join-subqueries) 섹션에서 이를 더 설명합니다.
- 결과 집합에서 엔티티의 이름 제어하기. 예는 [여러 ORM 엔티티를 동시에 선택하기](#orm-queryguide-select-multiple-entities)를 참고하세요.
- 같은 ORM 엔티티에 여러 번 조인하기. 예는 [관계를 사용하여 별칭 대상 사이를 조인하기](#orm-queryguide-joining-relationships-aliased)를 참고하세요.

### 텍스트 문에서 ORM 결과 얻기

ORM은 다른 출처의 SELECT 문에서 엔티티를 로드하는 것을 지원합니다. 일반적인 사용 사례는 텍스트 SELECT 문이며, SQLAlchemy에서는 [`text()`](../../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소로 나타냅니다. [`text()`](../../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 문이 로드할 ORM 매핑된 열에 관한 정보로 보강할 수 있습니다. 그런 다음 이를 ORM 엔티티 자체와 연관시켜 이 문을 바탕으로 ORM 객체를 로드할 수 있습니다.

로드하는 데 사용하려는 텍스트 SQL 문이 있다고 합시다:

```pycon+sql
>>> from sqlalchemy import text
>>> textual_sql = text("SELECT id, name, fullname FROM user_account ORDER BY id")
```

[`TextClause.columns()`](../../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드를 사용하여 문에 열 정보를 추가할 수 있습니다. 이 메서드를 호출하면 [`TextClause`](../../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause") 객체는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 비슷한 역할을 하는 [`TextualSelect`](../../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체로 변환됩니다. [`TextClause.columns()`](../../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드에는 보통 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체나 이에 상응하는 것을 전달하며, 이 경우 `User` 클래스의 ORM 매핑된 어트리뷰트를 직접 사용할 수 있습니다:

```pycon+sql
>>> textual_sql = textual_sql.columns(User.id, User.name, User.fullname)
```

이제 주어진 그대로 “id”, “name”, “fullname” 열을 별도로 로드할 수 있는 ORM으로 구성된 SQL 구성 요소가 있습니다. 대신 이 SELECT 문을 완전한 `User` 엔티티의 원천으로 사용하려면, [`Select.from_statement()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 메서드를 사용하여 이 열을 ORM을 사용하는 일반 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에 연결할 수 있습니다:

```pycon+sql
>>> orm_sql = select(User).from_statement(textual_sql)
>>> for user_obj in session.execute(orm_sql).scalars():
...     print(user_obj)
SELECT id, name, fullname FROM user_account ORDER BY id
[...] ()
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
User(id=3, name='patrick', fullname='Patrick Star')
User(id=4, name='squidward', fullname='Squidward Tentacles')
User(id=5, name='ehkrabs', fullname='Eugene H. Krabs')
```

같은 [`TextualSelect`](../../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체를 [`TextualSelect.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.TextualSelect.subquery "sqlalchemy.sql.expression.TextualSelect.subquery") 메서드로 서브쿼리로 변환하고, 아래 [서브쿼리에서 엔티티 선택하기](#orm-queryguide-subqueries)에서 설명하는 것과 비슷한 방식으로 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 사용하여 `User` 엔티티에 연결할 수도 있습니다:

```pycon+sql
>>> orm_subquery = aliased(User, textual_sql.subquery())
>>> stmt = select(orm_subquery)
>>> for user_obj in session.execute(stmt).scalars():
...     print(user_obj)
SELECT anon_1.id, anon_1.name, anon_1.fullname
FROM (SELECT id, name, fullname FROM user_account ORDER BY id) AS anon_1
[...] ()
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
User(id=3, name='patrick', fullname='Patrick Star')
User(id=4, name='squidward', fullname='Squidward Tentacles')
User(id=5, name='ehkrabs', fullname='Eugene H. Krabs')
```

[`TextualSelect`](../../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")를 [`Select.from_statement()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")와 직접 사용하는 것과 `aliased()`를 사용하는 것의 차이는, 전자의 경우 결과 SQL에 서브쿼리가 만들어지지 않는다는 것입니다. 이는 일부 시나리오에서 성능이나 복잡성의 관점에서 유리할 수 있습니다.

### 서브쿼리에서 엔티티 선택하기

앞 섹션에서 설명한 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소는 [`Select.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 같은 메서드에서 얻은 모든 [`Subquery`](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 구성 요소와 함께 사용하여, ORM 엔티티를 그 서브쿼리가 반환하는 열에 연결할 수 있습니다. 기본적으로 서브쿼리가 전달하는 열과 엔티티가 매핑된 열 사이에는 **열 대응** 관계가 있어야 합니다. 즉 아래 예와 같이 서브쿼리가 최종적으로 그 엔티티에서 파생되어야 합니다:

```pycon+sql
>>> inner_stmt = select(User).where(User.id < 7).order_by(User.id)
>>> subq = inner_stmt.subquery()
>>> aliased_user = aliased(User, subq)
>>> stmt = select(aliased_user)
>>> for user_obj in session.execute(stmt).scalars():
...     print(user_obj)
 SELECT anon_1.id, anon_1.name, anon_1.fullname
FROM (SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
FROM user_account
WHERE user_account.id < ? ORDER BY user_account.id) AS anon_1
[generated in ...] (7,)
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
User(id=3, name='patrick', fullname='Patrick Star')
User(id=4, name='squidward', fullname='Squidward Tentacles')
User(id=5, name='ehkrabs', fullname='Eugene H. Krabs')
```

또는 [`aliased.adapt_on_names`](api.md#sqlalchemy.orm.aliased.params.adapt_on_names "sqlalchemy.orm.aliased") 매개변수를 적용하여 별칭 서브쿼리를 이름에 따라 엔티티와 일치시킬 수 있습니다:

```pycon+sql
>>> from sqlalchemy import literal
>>> inner_stmt = select(
...     literal(14).label("id"),
...     literal("made up name").label("name"),
...     literal("made up fullname").label("fullname"),
... )
>>> subq = inner_stmt.subquery()
>>> aliased_user = aliased(User, subq, adapt_on_names=True)
>>> stmt = select(aliased_user)
>>> for user_obj in session.execute(stmt).scalars():
...     print(user_obj)
SELECT anon_1.id, anon_1.name, anon_1.fullname
FROM (SELECT ? AS id, ? AS name, ? AS fullname) AS anon_1
[generated in ...] (14, 'made up name', 'made up fullname')
User(id=14, name='made up name', fullname='made up fullname')
```

더 보기

[ORM 엔티티 서브쿼리/CTE](../../tutorial/data_select.md#tutorial-subqueries-orm-aliased) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있습니다.

[서브쿼리에 조인하기](#orm-queryguide-join-subqueries)

### UNION과 다른 집합 연산에서 엔티티 선택하기

[`union()`](../../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 함수와 [`union_all()`](../../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all") 함수는 가장 흔한 집합 연산이며, [`except_()`](../../core/selectable.md#sqlalchemy.sql.expression.except_ "sqlalchemy.sql.expression.except_"), [`intersect()`](../../core/selectable.md#sqlalchemy.sql.expression.intersect "sqlalchemy.sql.expression.intersect") 등 다른 집합 연산과 함께 [`CompoundSelect`](../../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect")라는 객체를 제공합니다. 이 객체는 집합 연산 키워드로 조인된 여러 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소로 이루어집니다. 앞의 [텍스트 문에서 ORM 결과 얻기](#orm-queryguide-selecting-text)에서 보여 준 [`Select.from_statement()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 메서드를 사용하여 간단한 복합 select에서 ORM 엔티티를 선택할 수 있습니다. 이 방법에서는 UNION 문이 렌더링될 완전한 문이며, [`Select.from_statement()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용한 후에는 추가 기준을 더할 수 없습니다:

```pycon+sql
>>> from sqlalchemy import union_all
>>> u = union_all(
...     select(User).where(User.id < 2), select(User).where(User.id == 3)
... ).order_by(User.id)
>>> stmt = select(User).from_statement(u)
>>> for user_obj in session.execute(stmt).scalars():
...     print(user_obj)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id < ? UNION ALL SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ? ORDER BY id
[generated in ...] (2, 3)
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=3, name='patrick', fullname='Patrick Star')
```

[`CompoundSelect`](../../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 구성 요소는 앞의 [서브쿼리에서 엔티티 선택하기](#orm-queryguide-subqueries)에서 보여 준 것처럼 서브쿼리로 구성하고 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하여 ORM 엔티티에 연결함으로써, 더 수정할 수 있는 쿼리 안에서 더 유연하게 사용할 수 있습니다. 아래 예에서는 먼저 [`CompoundSelect.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect.subquery "sqlalchemy.sql.expression.CompoundSelect.subquery")를 사용하여 UNION ALL 문의 서브쿼리를 만든 다음 이를 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소로 묶습니다. 그러면 내보낸 열을 바탕으로 필터링 기준과 정렬 기준을 추가하는 것을 포함하여, [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에서 다른 매핑된 엔티티처럼 사용할 수 있습니다:

```pycon+sql
>>> subq = union_all(
...     select(User).where(User.id < 2), select(User).where(User.id == 3)
... ).subquery()
>>> user_alias = aliased(User, subq)
>>> stmt = select(user_alias).order_by(user_alias.id)
>>> for user_obj in session.execute(stmt).scalars():
...     print(user_obj)
SELECT anon_1.id, anon_1.name, anon_1.fullname
FROM (SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
FROM user_account
WHERE user_account.id < ? UNION ALL SELECT user_account.id AS id, user_account.name AS name, user_account.fullname AS fullname
FROM user_account
WHERE user_account.id = ?) AS anon_1 ORDER BY anon_1.id
[generated in ...] (2, 3)
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=3, name='patrick', fullname='Patrick Star')
```

더 보기

[UNION에서 ORM 엔티티 선택하기](../../tutorial/data_select.md#tutorial-orm-union) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있습니다.

## 조인

[`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드는 SELECT 문에 대한 SQL JOIN을 구성하는 데 사용합니다.

이 섹션에서는 이 메서드의 ORM 사용 사례를 자세히 설명합니다. Core 관점에서 본 사용법의 일반적인 개요는 [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)의 [명시적인 FROM 절과 JOIN](../../tutorial/data_select.md#tutorial-select-join)을 참고하세요.

[2.0 스타일](../../glossary.md#term-2.0-style) 쿼리의 ORM 문맥에서 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 사용법은 레거시 사용 사례를 제외하면 [1.x 스타일](../../glossary.md#term-1.x-style) 쿼리에서 [`Query.join()`](query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드의 사용법과 대부분 동등합니다.

### 간단한 관계 조인

두 클래스 `User`와 `Address` 사이의 매핑을 생각해 보세요. `User.addresses` 관계는 각 `User`와 연관된 `Address` 객체의 컬렉션을 나타냅니다. [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 가장 흔한 사용법은 `User.addresses` 어트리뷰트를 조인 방식의 표시자로 사용하여 이 관계를 따라 JOIN을 만드는 것입니다:

```pycon+sql
>>> stmt = select(User).join(User.addresses)
```

위에서 `User.addresses`를 따라 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 호출하면 대략 다음과 동등한 SQL이 됩니다:

```pycon+sql
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account JOIN address ON user_account.id = address.user_id
```

위의 예에서 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")에 전달하는 `User.addresses`를 “on 절”이라고 부릅니다. 즉 JOIN의 “ON” 부분을 어떻게 구성해야 하는지 나타냅니다.

팁

[`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용하여 한 엔티티에서 다른 엔티티로 JOIN하면 SELECT 문의 FROM 절에는 영향을 주지만 열 절에는 영향을 주지 않는다는 점에 유의하세요. 이 예의 SELECT 문은 계속 `User` 엔티티의 행만 반환합니다. `User`와 `Address` 모두에서 열 / 엔티티를 동시에 SELECT하려면 `Address` 엔티티도 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수에 지정하거나, 나중에 [`Select.add_columns()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.add_columns "sqlalchemy.sql.expression.Select.add_columns") 메서드를 사용하여 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에 추가해야 합니다. 두 형식의 예는 [여러 ORM 엔티티를 동시에 선택하기](#orm-queryguide-select-multiple-entities) 섹션을 참고하세요.

### 여러 조인 연결하기

조인의 연쇄를 구성하려면 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 여러 번 호출할 수 있습니다. 관계에 바인딩된 어트리뷰트는 조인의 왼쪽과 오른쪽을 한꺼번에 내포합니다. 추가 엔티티 `Order`와 `Item`을 생각해 보세요. `User.orders` 관계는 `Order` 엔티티를 참조하고, `Order.items` 관계는 연관 테이블 `order_items`를 통해 `Item` 엔티티를 참조합니다. [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 두 번 호출하면 먼저 `User`에서 `Order`로, 두 번째로 `Order`에서 `Item`으로 JOIN하게 됩니다. 그러나 `Order.items`는 [다대다](../basic_relationships.md#relationships-many-to-many) 관계이므로 두 개의 별도 JOIN 요소가 되어, 결과 SQL에는 총 세 개의 JOIN 요소가 있습니다:

```pycon+sql
>>> stmt = select(User).join(User.orders).join(Order.items)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN user_order ON user_account.id = user_order.user_id
JOIN order_items AS order_items_1 ON user_order.id = order_items_1.order_id
JOIN item ON item.id = order_items_1.item_id
```

[`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드를 호출하는 순서는, 새 대상을 나타내기 전에 조인을 시작하려는 “왼쪽”이 FROM 목록에 있어야 한다는 정도로만 중요합니다. 예를 들어 `select(User).join(Order.items).join(User.orders)`라고 지정하면 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")은 올바르게 조인하는 방법을 알지 못하고 오류를 일으킵니다. 올바른 사용법에서는 SQL의 JOIN 절이 렌더링되기를 원하는 방식에 맞추어 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드를 호출하며, 각 호출은 앞선 것과의 명확한 연결을 나타내야 합니다.

FROM 절에서 대상으로 삼은 모든 요소는 계속 조인을 시작(FROM)할 수 있는 잠재적 지점으로 남습니다. 위의 `User` 엔티티에서 시작하여 조인할 다른 요소를 계속 추가할 수 있습니다. 예를 들어 조인의 연쇄에 `User.addresses` 관계를 추가합니다:

```pycon+sql
>>> stmt = select(User).join(User.orders).join(Order.items).join(User.addresses)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN user_order ON user_account.id = user_order.user_id
JOIN order_items AS order_items_1 ON user_order.id = order_items_1.order_id
JOIN item ON item.id = order_items_1.item_id
JOIN address ON user_account.id = address.user_id
```

### 대상 엔티티에 조인하기

[`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 두 번째 형식에서는 임의의 매핑된 엔티티나 Core selectable 구성 요소를 대상으로 사용할 수 있습니다. 이 사용법에서 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")은 두 엔티티 사이의 자연스러운 외래 키 관계를 사용하여 JOIN의 ON 절을 **추론**하려고 합니다:

```pycon+sql
>>> stmt = select(User).join(Address)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account JOIN address ON user_account.id = address.user_id
```

위의 호출 형식에서는 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")이 “on 절”을 자동으로 추론하도록 호출됩니다. 매핑된 두 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소 사이에 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 설정되어 있지 않거나, 둘 사이에 여러 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 연결이 있어 어떤 제약 조건을 사용해야 하는지 모호하면 이 호출 형식은 결국 오류를 일으킵니다.

참고

ON 절을 나타내지 않고 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")이나 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")을 사용하면, ORM으로 구성된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 **고려되지 않습니다**. JOIN의 ON 절을 추론하려고 할 때는 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 수준에서 엔티티 사이에 구성된 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 관계만 참조합니다.

### ON 절이 있는 대상에 조인하기

세 번째 호출 형식에서는 대상 엔티티와 ON 절을 모두 명시적으로 전달할 수 있습니다. SQL 표현식을 ON 절로 포함하는 예는 다음과 같습니다:

```pycon+sql
>>> stmt = select(User).join(Address, User.id == Address.user_id)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account JOIN address ON user_account.id = address.user_id
```

표현식 기반 ON 절은 [간단한 관계 조인](#orm-queryguide-simple-relationship-join)에서 사용한 것과 같은 방식으로 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트일 수도 있습니다:

```pycon+sql
>>> stmt = select(User).join(Address, User.addresses)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account JOIN address ON user_account.id = address.user_id
```

위의 예는 `Address` 대상을 서로 다른 두 가지 방법으로 나타낸다는 점에서 중복되어 보입니다. 그러나 별칭 엔티티에 조인할 때 이 형식의 유용성이 분명해집니다. 예는 [관계를 사용하여 별칭 대상 사이를 조인하기](#orm-queryguide-joining-relationships-aliased) 섹션을 참고하세요.

### 관계를 사용자 정의 ON 기준과 결합하기

[`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 생성하는 ON 절을 추가 기준으로 보강할 수 있습니다. 이는 관계 경로를 따르는 특정 조인의 범위를 빠르게 제한하는 경우와, [`joinedload()`](relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 로더 전략을 구성하는 경우 모두에 유용합니다. [`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 메서드는 AND를 통해 JOIN의 ON 절에 결합될 일련의 SQL 표현식을 위치 인수로 받습니다. 예를 들어 `User`에서 `Address`로 JOIN하면서 ON 기준을 특정 이메일 주소로만 제한하고 싶다면 다음과 같이 합니다.

```pycon+sql
>>> stmt = select(User.fullname).join(
...     User.addresses.and_(Address.email_address == "squirrel@squirrelpower.org")
... )
>>> session.execute(stmt).all()
SELECT user_account.fullname
FROM user_account
JOIN address ON user_account.id = address.user_id AND address.email_address = ?
[...] ('squirrel@squirrelpower.org',)
[('Sandy Cheeks',)]
```

더 보기

[`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 메서드는 [`joinedload()`](relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 로더 전략과도 함께 동작합니다. [로더 옵션에 기준 추가하기](relationships.md#loader-option-criteria) 섹션을 참고하세요.

### 관계를 사용하여 별칭 대상 사이를 조인하기

[`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트로 ON 절을 나타내어 조인을 구성할 때, [ON 절이 있는 대상에 조인하기](#queryguide-join-onclause)에서 보여 준 두 인수 구문을 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소와 함께 동작하도록 확장할 수 있습니다. 그러면 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트로 ON 절을 나타내면서 SQL 별칭을 조인의 대상으로 나타낼 수 있습니다. 아래 예에서는 `User` 엔티티를 `Address` 엔티티에 대한 서로 다른 두 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에 두 번 조인합니다:

```pycon+sql
>>> address_alias_1 = aliased(Address)
>>> address_alias_2 = aliased(Address)
>>> stmt = (
...     select(User)
...     .join(address_alias_1, User.addresses)
...     .where(address_alias_1.email_address == "patrick@aol.com")
...     .join(address_alias_2, User.addresses)
...     .where(address_alias_2.email_address == "patrick@gmail.com")
... )
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN address AS address_1 ON user_account.id = address_1.user_id
JOIN address AS address_2 ON user_account.id = address_2.user_id
WHERE address_1.email_address = :email_address_1
AND address_2.email_address = :email_address_2
```

같은 패턴을 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 수정자를 사용하여 더 간결하게 표현할 수 있습니다. 이 수정자는 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트에 적용할 수 있으며, 대상 엔티티를 전달하여 한 번에 대상을 나타냅니다. 아래 예는 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하여 방금 보여 준 것과 같은 SQL 문을 만듭니다:

```pycon+sql
>>> print(
...     select(User)
...     .join(User.addresses.of_type(address_alias_1))
...     .where(address_alias_1.email_address == "patrick@aol.com")
...     .join(User.addresses.of_type(address_alias_2))
...     .where(address_alias_2.email_address == "patrick@gmail.com")
... )
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN address AS address_1 ON user_account.id = address_1.user_id
JOIN address AS address_2 ON user_account.id = address_2.user_id
WHERE address_1.email_address = :email_address_1
AND address_2.email_address = :email_address_2
```

[`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하여 별칭 엔티티**에서** 시작하는 조인을 구성하려면, [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에서 어트리뷰트를 직접 사용할 수 있습니다:

```pycon+sql
>>> user_alias_1 = aliased(User)
>>> print(select(user_alias_1.name).join(user_alias_1.addresses))
SELECT user_account_1.name
FROM user_account AS user_account_1
JOIN address ON user_account_1.id = address.user_id
```

### 서브쿼리에 조인하기

조인의 대상은 서브쿼리를 포함한 모든 “selectable” 엔티티일 수 있습니다. ORM을 사용할 때는 이러한 대상을 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소로 나타내는 것이 일반적이지만, 특히 조인된 엔티티가 결과에 반환되지 않는다면 엄격하게 필요한 것은 아닙니다. 예를 들어 `User` 엔티티에서, 행이 제한된 서브쿼리로 `Address` 엔티티를 나타낸 상태에서 `Address` 엔티티로 조인하려면, 먼저 [`Select.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery")를 사용하여 [`Subquery`](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 생성하고 이를 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드의 대상으로 사용할 수 있습니다:

```pycon+sql
>>> subq = select(Address).where(Address.email_address == "pat999@aol.com").subquery()
>>> stmt = select(User).join(subq, User.id == subq.c.user_id)
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
JOIN (SELECT address.id AS id,
address.user_id AS user_id, address.email_address AS email_address
FROM address
WHERE address.email_address = :email_address_1) AS anon_1
ON user_account.id = anon_1.user_id
```

위의 SELECT 문을 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 호출하면 `User` 엔티티를 포함하지만 `Address` 엔티티는 포함하지 않는 행이 반환됩니다. 결과 집합에 반환될 엔티티의 집합에 `Address` 엔티티를 포함하려면, `Address` 엔티티와 [`Subquery`](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체에 대한 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 생성합니다. 결과 행에서 이름으로 참조할 수 있도록 아래에서 사용하는 `"address"`처럼 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에 이름을 적용할 수도 있습니다:

```pycon+sql
>>> address_subq = aliased(Address, subq, name="address")
>>> stmt = select(User, address_subq).join(address_subq)
>>> for row in session.execute(stmt):
...     print(f"{row.User} {row.address}")
SELECT user_account.id, user_account.name, user_account.fullname,
anon_1.id AS id_1, anon_1.user_id, anon_1.email_address
FROM user_account
JOIN (SELECT address.id AS id,
address.user_id AS user_id, address.email_address AS email_address
FROM address
WHERE address.email_address = ?) AS anon_1 ON user_account.id = anon_1.user_id
[...] ('pat999@aol.com',)
User(id=3, name='patrick', fullname='Patrick Star') Address(id=4, email_address='pat999@aol.com')
```

### 관계 경로를 따라 서브쿼리에 조인하기

앞 섹션에서 보여 준 서브쿼리 형식은 [관계를 사용하여 별칭 대상 사이를 조인하기](#orm-queryguide-joining-relationships-aliased)에 나타낸 형식 중 하나를 사용하여, [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트로 더 구체적으로 표현할 수 있습니다. 예를 들어 조인이 특정 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 따르도록 하면서 같은 조인을 만들려면, 조인의 대상인 [`Subquery`](../../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 객체를 포함하는 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 전달하여 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 메서드를 사용할 수 있습니다:

```pycon+sql
>>> address_subq = aliased(Address, subq, name="address")
>>> stmt = select(User, address_subq).join(User.addresses.of_type(address_subq))
>>> for row in session.execute(stmt):
...     print(f"{row.User} {row.address}")
SELECT user_account.id, user_account.name, user_account.fullname,
anon_1.id AS id_1, anon_1.user_id, anon_1.email_address
FROM user_account
JOIN (SELECT address.id AS id,
address.user_id AS user_id, address.email_address AS email_address
FROM address
WHERE address.email_address = ?) AS anon_1 ON user_account.id = anon_1.user_id
[...] ('pat999@aol.com',)
User(id=3, name='patrick', fullname='Patrick Star') Address(id=4, email_address='pat999@aol.com')
```

### 여러 엔티티를 참조하는 서브쿼리

둘 이상의 ORM 엔티티에 걸친 열을 포함하는 서브쿼리는 한 번에 둘 이상의 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에 적용하고, 각 엔티티를 기준으로 같은 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에서 별도로 사용할 수 있습니다. 렌더링된 SQL은 이러한 모든 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 계속 같은 서브쿼리로 취급하지만, ORM / Python의 관점에서는 적절한 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 사용하여 서로 다른 반환 값과 객체 어트리뷰트를 참조할 수 있습니다.

예를 들어 `User`와 `Address`를 모두 참조하는 서브쿼리가 있다고 합시다:

```pycon+sql
>>> user_address_subq = (
...     select(User.id, User.name, User.fullname, Address.id, Address.email_address)
...     .join_from(User, Address)
...     .where(Address.email_address.in_(["pat999@aol.com", "squirrel@squirrelpower.org"]))
...     .subquery()
... )
```

각각 같은 객체를 참조하는 `User`와 `Address`에 대한 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 만들 수 있습니다:

```pycon+sql
>>> user_alias = aliased(User, user_address_subq, name="user")
>>> address_alias = aliased(Address, user_address_subq, name="address")
```

두 엔티티에서 선택하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소는 서브쿼리를 한 번만 렌더링하지만, 결과 행 문맥에서는 `User` 클래스와 `Address` 클래스의 객체를 동시에 반환할 수 있습니다:

```pycon+sql
>>> stmt = select(user_alias, address_alias).where(user_alias.name == "sandy")
>>> for row in session.execute(stmt):
...     print(f"{row.user} {row.address}")
SELECT anon_1.id, anon_1.name, anon_1.fullname, anon_1.id_1, anon_1.email_address
FROM (SELECT user_account.id AS id, user_account.name AS name,
user_account.fullname AS fullname, address.id AS id_1,
address.email_address AS email_address
FROM user_account JOIN address ON user_account.id = address.user_id
WHERE address.email_address IN (?, ?)) AS anon_1
WHERE anon_1.name = ?
[...] ('pat999@aol.com', 'squirrel@squirrelpower.org', 'sandy')
User(id=2, name='sandy', fullname='Sandy Cheeks') Address(id=3, email_address='squirrel@squirrelpower.org')
```

### 조인에서 가장 왼쪽 FROM 절 설정하기

[`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 현재 상태의 왼쪽이 조인을 시작하려는 것과 맞지 않는 경우 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드를 사용할 수 있습니다:

```pycon+sql
>>> stmt = select(Address).join_from(User, User.addresses).where(User.name == "sandy")
>>> print(stmt)
SELECT address.id, address.user_id, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
WHERE user_account.name = :name_1
```

[`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드는 `(<join from>, <onclause>)` 형식이나 `(<join from>, <join to>, [<onclause>])` 형식으로 두 개 또는 세 개의 인수를 받습니다:

```pycon+sql
>>> stmt = select(Address).join_from(User, Address).where(User.name == "sandy")
>>> print(stmt)
SELECT address.id, address.user_id, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
WHERE user_account.name = :name_1
```

이후에 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용할 수 있도록 SELECT의 초기 FROM 절을 설정하려면 [`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드를 사용할 수도 있습니다:

```pycon+sql
>>> stmt = select(Address).select_from(User).join(Address).where(User.name == "sandy")
>>> print(stmt)
SELECT address.id, address.user_id, address.email_address
FROM user_account JOIN address ON user_account.id = address.user_id
WHERE user_account.name = :name_1
```

팁

[`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드는 실제로 FROM 절의 테이블 순서를 최종적으로 결정하지 않습니다. 문이 기존 테이블을 다른 순서로 참조하는 [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구성 요소도 참조하면 [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구성 요소가 우선합니다. [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 같은 메서드를 사용하면 이 메서드는 궁극적으로 이런 [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 만듭니다. 따라서 다음과 같은 경우 [`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")의 내용이 재정의되는 것을 볼 수 있습니다:

```pycon+sql
>>> stmt = select(Address).select_from(User).join(Address.user).where(User.name == "sandy")
>>> print(stmt)
SELECT address.id, address.user_id, address.email_address
FROM address JOIN user_account ON user_account.id = address.user_id
WHERE user_account.name = :name_1
```

위에서는 `select_from(User)`를 먼저 나타냈는데도 FROM 절이 `address JOIN user_account`인 것을 볼 수 있습니다. `.join(Address.user)` 메서드 호출 때문에 문은 궁극적으로 다음과 동등합니다:

```pycon+sql
>>> from sqlalchemy.sql import join
>>>
>>> user_table = User.__table__
>>> address_table = Address.__table__
>>>
>>> j = address_table.join(user_table, user_table.c.id == address_table.c.user_id)
>>> stmt = (
...     select(address_table)
...     .select_from(user_table)
...     .select_from(j)
...     .where(user_table.c.name == "sandy")
... )
>>> print(stmt)
SELECT address.id, address.user_id, address.email_address
FROM address JOIN user_account ON user_account.id = address.user_id
WHERE user_account.name = :name_1
```

위의 [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구성 요소는 이전 항목을 대체하는 또 다른 항목으로 [`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 목록에 추가됩니다.

## 관계 WHERE 연산자

[`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드 안에서 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하는 것 외에도, [`Select.where()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드를 사용하는 WHERE 절에서 보통 사용하는 SQL 표현식을 구성하는 데도 도움이 됩니다.

### EXISTS 형식: has() / any()

[`Exists`](../../core/selectable.md#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 구성 요소는 [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)의 [EXISTS 서브쿼리](../../tutorial/data_select.md#tutorial-exists) 섹션에서 처음 소개했습니다. 이 객체는 스칼라 서브쿼리와 함께 SQL EXISTS 키워드를 렌더링하는 데 사용합니다. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 관계를 기준으로 몇 가지 흔한 EXISTS 스타일의 쿼리를 생성하는 데 사용할 수 있는 도우미 메서드를 제공합니다.

`User.addresses` 같은 일대다 관계의 경우, [`PropComparator.any()`](../internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any")를 사용하여 `user_account` 테이블로 다시 상관되는 `address` 테이블에 대한 EXISTS를 만들 수 있습니다. 이 메서드는 서브쿼리가 일치시키는 행을 제한하는 선택적 WHERE 기준을 받습니다.

```pycon+sql
>>> stmt = select(User.fullname).where(
...     User.addresses.any(Address.email_address == "squirrel@squirrelpower.org")
... )
>>> session.execute(stmt).all()
SELECT user_account.fullname
FROM user_account
WHERE EXISTS (SELECT 1
FROM address
WHERE user_account.id = address.user_id AND address.email_address = ?)
[...] ('squirrel@squirrelpower.org',)
[('Sandy Cheeks',)]
```

EXISTS는 부정 조회에 더 효율적인 편이므로, 관련 엔티티가 없는 엔티티를 찾는 것이 흔한 쿼리입니다. 관련 `Address` 행이 없는 `User` 엔티티를 선택하기 위해 `~User.addresses.any()` 같은 구문을 사용하면 간결합니다.

```pycon+sql
>>> stmt = select(User.fullname).where(~User.addresses.any())
>>> session.execute(stmt).all()
SELECT user_account.fullname
FROM user_account
WHERE NOT (EXISTS (SELECT 1
FROM address
WHERE user_account.id = address.user_id))
[...] ()
[('Eugene H. Krabs',)]
```

[`PropComparator.has()`](../internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has") 메서드는 다대일 관계에 사용한다는 점을 제외하면 [`PropComparator.any()`](../internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any")와 대부분 같은 방식으로 동작합니다. 예를 들어 “sandy”에 속하는 모든 `Address` 객체를 찾고 싶다면 다음과 같이 합니다.

```pycon+sql
>>> stmt = select(Address.email_address).where(Address.user.has(User.name == "sandy"))
>>> session.execute(stmt).all()
SELECT address.email_address
FROM address
WHERE EXISTS (SELECT 1
FROM user_account
WHERE user_account.id = address.user_id AND user_account.name = ?)
[...] ('sandy',)
[('sandy@sqlalchemy.org',), ('squirrel@squirrelpower.org',)]
```

### 관계 인스턴스 비교 연산자

[`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트는 관련 객체의 특정 인스턴스를 기준으로 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩된 어트리뷰트를 필터링하는 데 맞춘 몇 가지 SQL 구성 구현도 제공합니다. 이는 주어진 [영속(persistent)](../../glossary.md#term-persistent)(또는 덜 흔하게는 [분리된(detached)](../../glossary.md#term-detached)) 객체 인스턴스에서 적절한 어트리뷰트 값을 꺼내어, 대상 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 기준으로 WHERE 기준을 구성할 수 있습니다.

- **다대일 같음 비교** - 특정 객체 인스턴스를 다대일 관계와 비교하여, 대상 엔티티의 외래 키가 주어진 객체의 기본 키 값과 일치하는 행을 선택할 수 있습니다:

  ```pycon+sql
  >>> user_obj = session.get(User, 1)
  SELECT ...
  >>> print(select(Address).where(Address.user == user_obj))
  SELECT address.id, address.user_id, address.email_address
  FROM address
  WHERE :param_1 = address.user_id
  ```
- **다대일 같지 않음 비교** - 같지 않음 연산자도 사용할 수 있습니다:

  ```pycon+sql
  >>> print(select(Address).where(Address.user != user_obj))
  SELECT address.id, address.user_id, address.email_address
  FROM address
  WHERE address.user_id != :user_id_1 OR address.user_id IS NULL
  ```
- **객체가 일대다 컬렉션에 포함됨** - 본질적으로 “같음” 비교의 일대다 버전이며, 기본 키가 관련 객체의 외래 키 값과 같은 행을 선택합니다:

  ```pycon+sql
  >>> address_obj = session.get(Address, 1)
  SELECT ...
  >>> print(select(User).where(User.addresses.contains(address_obj)))
  SELECT user_account.id, user_account.name, user_account.fullname
  FROM user_account
  WHERE user_account.id = :param_1
  ```
- **일대다 관점에서 객체에 특정 부모가 있음** - [`with_parent()`](api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent") 함수는 주어진 부모가 참조하는 행을 반환하는 비교를 만듭니다. 이는 본질적으로 다대일 쪽에 `==` 연산자를 사용하는 것과 같습니다:

  ```pycon+sql
  >>> from sqlalchemy.orm import with_parent
  >>> print(select(Address).where(with_parent(user_obj, User.addresses)))
  SELECT address.id, address.user_id, address.email_address
  FROM address
  WHERE :param_1 = address.user_id
  ```

ORM 쿼리 안내

다음 쿼리 안내 섹션: [상속 매핑에 대한 SELECT 문 작성하기](inheritance.md)
