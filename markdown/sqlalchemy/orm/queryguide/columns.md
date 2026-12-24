<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/columns.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [ORM을 사용하는 INSERT, UPDATE, DELETE 문](dml.md) | 다음: [관계 로딩 기법](relationships.md)

# 열 로딩 옵션

이 문서에 관하여

이 섹션에서는 열의 로딩에 관한 추가 옵션을 제시합니다. 사용하는 매핑에는 로드되는 시점을 제한하고 싶을 수 있는 큰 문자열 값을 저장하는 열이 포함되어 있습니다.

[이 페이지의 ORM 설정 보기](https://docs.sqlalchemy.org/en/21/orm/queryguide/_deferred_setup.html). 아래 예제 중 일부는 열 정의 일부를 수정하기 위해 `Book` 매퍼를 다시 정의합니다.

## 열 지연으로 로드할 열 제한하기

**열 지연**은 해당 타입의 객체를 쿼리할 때 SELECT 문에서 생략되는 ORM 매핑된 열을 가리킵니다. 일반적인 근거는 성능입니다. 테이블에 데이터 값이 클 수 있고 드물게 사용하는 열이 있는 경우, 모든 쿼리에서 이러한 열을 완전히 로드하면 시간 및/또는 메모리가 많이 들 수 있기 때문입니다. SQLAlchemy ORM은 엔티티가 로드될 때 열의 로딩을 제어하는 다양한 방법을 제공합니다.

이 섹션의 대부분의 예제는 **ORM 로더 옵션**을 보여 줍니다. 이는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 [`Select.options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 메서드에 전달하는 작은 구성 요소이며, 객체가 SQL 문자열로 컴파일될 때 ORM이 이를 소비합니다.

### `load_only()`로 로드되는 열 줄이기

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 로더 옵션은 소수의 열에만 접근할 것으로 알려진 객체를 로드할 때 사용하기에 가장 편리한 옵션입니다. 이 옵션은 로드해야 하는 열 매핑된 어트리뷰트를 나타내는, 클래스에 바인딩된 어트리뷰트 객체를 가변 개수로 받습니다. 기본 키를 제외한 다른 모든 열 매핑된 어트리뷰트는 가져오는 열에 포함되지 않습니다. 아래 예에서 `Book` 클래스에는 `.title`, `.summary`, `.cover_photo` 열이 있습니다. [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 사용하면 처음에 `.title` 열과 `.summary` 열만 로드하도록 ORM에 지시할 수 있습니다:

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import load_only
>>> stmt = select(Book).options(load_only(Book.title, Book.summary))
>>> books = session.scalars(stmt).all()
SELECT book.id, book.title, book.summary
FROM book
[...] ()
>>> for book in books:
...     print(f"{book.title}  {book.summary}")
100 Years of Krabby Patties  some long summary
Sea Catch 22  another long summary
The Sea Grapes of Wrath  yet another summary
A Nut Like No Other  some long summary
Geodesic Domes: A Retrospective  another long summary
Rocketry for Squirrels  yet another summary
```

위에서 SELECT 문은 `.cover_photo` 열을 생략하고, `.title`과 `.summary`는 물론 기본 키 열 `.id`만 포함했습니다. 기본 키 열은 행의 식별자를 확립하는 데 필요하므로 ORM은 보통 항상 이를 가져옵니다.

로드된 객체에는 보통 로드되지 않은 나머지 어트리뷰트에 [지연 로딩](../../glossary.md#term-lazy-loading) 동작이 적용됩니다. 즉 그중 하나에 처음 접근하면 값을 로드하기 위해 현재 트랜잭션 안에서 SQL 문을 내보냅니다. 아래에서 `.cover_photo`에 접근하면 값을 로드하는 SELECT 문이 내보내집니다:

```pycon+sql
>>> img_data = books[0].cover_photo
SELECT book.cover_photo
FROM book
WHERE book.id = ?
[...] (1,)
```

지연 로드는 항상 객체가 [영속(persistent)](../../glossary.md#term-persistent) 상태로 있는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 내보냅니다. 객체가 모든 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [분리되어](../../glossary.md#term-detached) 있으면 작업은 실패하고 예외가 발생합니다.

접근할 때 지연 로딩하는 것의 대안으로, 지연된 열을 연결 상태와 관계없이 접근할 때 정보를 담은 예외를 일으키도록 구성할 수도 있습니다. [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 구성 요소를 사용할 때는 [`load_only.raiseload`](#sqlalchemy.orm.load_only.params.raiseload "sqlalchemy.orm.load_only") 매개변수로 이를 나타낼 수 있습니다. 배경 설명과 예제는 [raiseload로 지연된 열 로드 방지하기](#orm-queryguide-deferred-raiseload) 섹션을 참고하세요.

팁

다른 곳에서 언급했듯이 [비동기 I/O(asyncio)](../extensions/asyncio.md#asyncio-toplevel)를 사용할 때는 지연 로딩을 사용할 수 없습니다.

#### 여러 엔티티에 `load_only()` 사용하기

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")는 어트리뷰트 목록에서 참조하는 하나의 엔티티로 제한됩니다(둘 이상의 엔티티에 걸친 어트리뷰트 목록을 전달하는 것은 현재 허용되지 않습니다). 아래 예에서 주어진 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션은 `Book` 엔티티에만 적용됩니다. 함께 선택된 `User` 엔티티는 영향을 받지 않습니다. 결과 SELECT 문 안에는 `user_account`의 모든 열이 있지만, `book` 테이블에 대해서는 `book.id`와 `book.title`만 있습니다:

```pycon+sql
>>> stmt = select(User, Book).join_from(User, Book).options(load_only(Book.title))
>>> print(stmt)
SELECT user_account.id, user_account.name, user_account.fullname,
book.id AS id_1, book.title
FROM user_account JOIN book ON user_account.id = book.owner_id
```

`User`와 `Book` 모두에 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션을 적용하려면 두 개의 별도 옵션을 사용합니다:

```pycon+sql
>>> stmt = (
...     select(User, Book)
...     .join_from(User, Book)
...     .options(load_only(User.name), load_only(Book.title))
... )
>>> print(stmt)
SELECT user_account.id, user_account.name, book.id AS id_1, book.title
FROM user_account JOIN book ON user_account.id = book.owner_id
```

#### 관련 객체와 컬렉션에 `load_only()` 사용하기

[관계 로더](relationships.md#loading-toplevel)를 사용하여 관련 객체의 로딩을 제어할 때, 모든 관계 로더의 [`Load.load_only()`](relationships.md#sqlalchemy.orm.Load.load_only "sqlalchemy.orm.Load.load_only") 메서드를 사용하여 하위 엔티티의 열에 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 규칙을 적용할 수 있습니다. 아래 예에서는 [`selectinload()`](relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 사용하여 각 `User` 객체의 관련 `books` 컬렉션을 로드합니다. 결과 옵션 객체에 [`Load.load_only()`](relationships.md#sqlalchemy.orm.Load.load_only "sqlalchemy.orm.Load.load_only")를 적용하면, 관계에 대한 객체가 로드될 때 내보내는 SELECT는 기본 키 열 외에 `title` 열만 참조합니다:

```pycon+sql
>>> from sqlalchemy.orm import selectinload
>>> stmt = select(User).options(selectinload(User.books).load_only(Book.title))
>>> for user in session.scalars(stmt):
...     print(f"{user.fullname}   {[b.title for b in user.books]}")
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
SELECT book.owner_id, book.id, book.title
FROM book
WHERE book.owner_id IN (?, ?)
[...] (1, 2)
Spongebob Squarepants   ['100 Years of Krabby Patties', 'Sea Catch 22', 'The Sea Grapes of Wrath']
Sandy Cheeks   ['A Nut Like No Other', 'Geodesic Domes: A Retrospective', 'Rocketry for Squirrels']
```

관계 자체에 사용할 로딩 스타일을 나타낼 필요 없이 하위 엔티티에 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 적용할 수도 있습니다. `User.books`의 기본 로딩 스타일은 바꾸지 않으면서 `Book`에 load only 규칙을 적용하려면, [`defaultload()`](relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload") 옵션을 사용하여 연결합니다. 이 경우 `"lazy"`라는 기본 관계 로딩 스타일이 유지되며, 각 `User.books` 컬렉션에 대해 내보내는 SELECT 문에 사용자 정의 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 규칙이 적용됩니다:

```pycon+sql
>>> from sqlalchemy.orm import defaultload
>>> stmt = select(User).options(defaultload(User.books).load_only(Book.title))
>>> for user in session.scalars(stmt):
...     print(f"{user.fullname}   {[b.title for b in user.books]}")
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
SELECT book.id, book.title
FROM book
WHERE ? = book.owner_id
[...] (1,)
Spongebob Squarepants   ['100 Years of Krabby Patties', 'Sea Catch 22', 'The Sea Grapes of Wrath']
SELECT book.id, book.title
FROM book
WHERE ? = book.owner_id
[...] (2,)
Sandy Cheeks   ['A Nut Like No Other', 'Geodesic Domes: A Retrospective', 'Rocketry for Squirrels']
```

### `defer()`로 특정 열 생략하기

[`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 로더 옵션은 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")보다 더 세분화된 대안으로, 하나의 특정 열을 “로드하지 않음”으로 표시할 수 있게 합니다. 아래 예에서는 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer")를 `.cover_photo` 열에 직접 적용하고 다른 모든 열의 동작은 그대로 둡니다:

```pycon+sql
>>> from sqlalchemy.orm import defer
>>> stmt = select(Book).where(Book.owner_id == 2).options(defer(Book.cover_photo))
>>> books = session.scalars(stmt).all()
SELECT book.id, book.owner_id, book.title, book.summary
FROM book
WHERE book.owner_id = ?
[...] (2,)
>>> for book in books:
...     print(f"{book.title}: {book.summary}")
A Nut Like No Other: some long summary
Geodesic Domes: A Retrospective: another long summary
Rocketry for Squirrels: yet another summary
```

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")의 경우와 마찬가지로, 로드되지 않은 열은 기본적으로 접근할 때 [지연 로딩](../../glossary.md#term-lazy-loading)을 사용하여 스스로 로드됩니다:

```pycon+sql
>>> img_data = books[0].cover_photo
SELECT book.cover_photo
FROM book
WHERE book.id = ?
[...] (4,)
```

하나의 문에서 여러 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션을 사용하여 여러 열을 지연된 것으로 표시할 수 있습니다.

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")의 경우와 마찬가지로, [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션에도 지연된 어트리뷰트가 접근할 때 지연 로딩하는 대신 예외를 일으키게 하는 기능이 포함되어 있습니다. 이는 [raiseload로 지연된 열 로드 방지하기](#orm-queryguide-deferred-raiseload) 섹션에서 보여 줍니다.

### raiseload로 지연된 열 로드 방지하기

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 로더 옵션이나 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 로더 옵션을 사용할 때, 객체에서 지연된 것으로 표시된 어트리뷰트의 기본 동작은 처음 접근하면 값을 로드하기 위해 현재 트랜잭션 안에서 SELECT 문을 내보내는 것입니다. 이 로드가 일어나지 않게 하고, 대신 어트리뷰트에 접근할 때 예외를 일으켜 이 열을 데이터베이스에 쿼리해야 할 필요가 예상되지 않았음을 나타내야 하는 경우가 많습니다. 전형적인 시나리오는 작업을 진행하는 데 필요한 것으로 알려진 모든 열과 함께 객체를 로드한 다음 뷰 계층에 전달하는 작업입니다. 뷰 계층 안에서 내보내는 추가 SQL 작업을 잡아내어, 추가 지연 로딩을 일으키는 대신 처음 로딩 작업을 조정하여 그 추가 데이터를 미리 수용할 수 있게 해야 합니다.

이 사용 사례를 위해 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션과 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션에는 불리언 매개변수 [`defer.raiseload`](#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer")가 있습니다. 이를 `True`로 설정하면 영향을 받는 어트리뷰트가 접근할 때 예외를 일으킵니다. 아래 예에서 지연된 열 `.cover_photo`는 어트리뷰트 접근을 허용하지 않습니다:

```pycon+sql
>>> book = session.scalar(
...     select(Book).options(defer(Book.cover_photo, raiseload=True)).where(Book.id == 4)
... )
SELECT book.id, book.owner_id, book.title, book.summary
FROM book
WHERE book.id = ?
[...] (4,)
>>> book.cover_photo
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'Book.cover_photo' is not available due to raiseload=True
```

[`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 사용하여 지연되지 않은 특정 열 집합을 지정할 때는, [`load_only.raiseload`](#sqlalchemy.orm.load_only.params.raiseload "sqlalchemy.orm.load_only") 매개변수를 사용하여 나머지 열에 `raiseload` 동작을 적용할 수 있습니다. 이는 지연된 모든 어트리뷰트에 적용됩니다:

```pycon+sql
>>> session.expunge_all()
>>> book = session.scalar(
...     select(Book).options(load_only(Book.title, raiseload=True)).where(Book.id == 5)
... )
SELECT book.id, book.title
FROM book
WHERE book.id = ?
[...] (5,)
>>> book.summary
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'Book.summary' is not available due to raiseload=True
```

참고

특정 어트리뷰트의 `raiseload` 동작을 바꾸기 위해 하나의 문에서 같은 엔티티를 참조하는 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션과 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션을 섞는 것은 아직 가능하지 않습니다. 현재 그렇게 하면 어트리뷰트의 로딩 동작이 정의되지 않습니다.

더 보기

[`defer.raiseload`](#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") 기능은 관계에 사용할 수 있는 같은 “raiseload” 기능의 열 수준 버전입니다. 관계에서의 “raiseload”는 이 안내의 [관계 로딩 기법](relationships.md#loading-toplevel) 섹션에 있는 [raiseload로 원하지 않는 지연 로드 방지하기](relationships.md#prevent-lazy-with-raiseload)를 참고하세요.

## 매핑에 열 지연 구성하기

[`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer")의 기능은 매핑된 열의 기본 동작으로 사용할 수 있으며, 모든 쿼리에서 무조건 로드해서는 안 되는 열에 적절할 수 있습니다. 구성하려면 [`mapped_column()`](../mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 [`mapped_column.deferred`](../mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column") 매개변수를 사용하세요. 아래 예는 `summary` 열과 `cover_photo` 열에 기본 열 지연을 적용하는 `Book`의 매핑을 보여 줍니다:

```pycon+sql
>>> class Book(Base):
...     __tablename__ = "book"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     owner_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
...     title: Mapped[str]
...     summary: Mapped[str] = mapped_column(Text, deferred=True)
...     cover_photo: Mapped[bytes] = mapped_column(LargeBinary, deferred=True)
...
...     def __repr__(self) -> str:
...         return f"Book(id={self.id!r}, title={self.title!r})"
```

위의 매핑을 사용하면 `Book`에 대한 쿼리에 `summary` 열과 `cover_photo` 열이 자동으로 포함되지 않습니다:

```pycon+sql
>>> book = session.scalar(select(Book).where(Book.id == 2))
SELECT book.id, book.owner_id, book.title
FROM book
WHERE book.id = ?
[...] (2,)
```

모든 지연과 마찬가지로, 로드된 객체의 지연된 어트리뷰트에 처음 접근할 때의 기본 동작은 값을 [지연 로드](../../glossary.md#term-lazy-load)하는 것입니다:

```pycon+sql
>>> img_data = book.cover_photo
SELECT book.cover_photo
FROM book
WHERE book.id = ?
[...] (2,)
```

[`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 로더 옵션 및 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 로더 옵션과 마찬가지로, 매퍼 수준 지연에도 문에 다른 옵션이 없을 때 지연 로딩 대신 `raiseload` 동작이 일어나게 하는 옵션이 포함되어 있습니다. 이를 사용하면 특정 열이 기본적으로 로드되지 않고, 문에서 명시적인 지시를 사용하지 않는 한 절대 지연 로드되지도 않는 매핑을 만들 수 있습니다. 이 동작을 구성하고 사용하는 방법에 관한 배경 설명은 [매퍼 수준 “raiseload” 동작 구성하기](#orm-queryguide-mapper-deferred-raiseload) 섹션을 참고하세요.

### 명령형 매퍼와 매핑된 SQL 표현식에 `deferred()` 사용하기

[`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 함수는 SQLAlchemy에 [`mapped_column()`](../mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소가 도입되기 전부터 있던, 더 일반적인 용도의 이전 “지연된 열” 매핑 지시입니다.

[`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")는 ORM 매퍼를 구성할 때 사용하며, 임의의 SQL 표현식이나 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 받습니다. 따라서 선언적이지 않은 [명령형 매핑](../mapping_styles.md#orm-imperative-mapping)에서 [`map_imperatively.properties`](../mapping_api.md#sqlalchemy.orm.registry.map_imperatively.params.properties "sqlalchemy.orm.registry.map_imperatively") 딕셔너리에 전달하여 사용하기에 적합합니다.

```python
from sqlalchemy import Column
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import LargeBinary
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy import Text
from sqlalchemy.orm import registry

mapper_registry = registry()

book_table = Table(
    "book",
    mapper_registry.metadata,
    Column("id", Integer, primary_key=True),
    Column("title", String(50)),
    Column("summary", Text),
    Column("cover_image", LargeBinary),
)

class Book:
    pass

mapper_registry.map_imperatively(
    Book,
    book_table,
    properties={
        "summary": deferred(book_table.c.summary),
        "cover_image": deferred(book_table.c.cover_image),
    },
)
```

매핑된 SQL 표현식을 지연하여 로드해야 할 때 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 대신 [`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")를 사용할 수도 있습니다.

```python
from sqlalchemy.orm import deferred

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    firstname: Mapped[str] = mapped_column()
    lastname: Mapped[str] = mapped_column()
    fullname: Mapped[str] = deferred(firstname + " " + lastname)
```

더 보기

[column_property 사용하기](../mapped_sql_expr.md#mapper-column-property-sql-expressions) - [매핑된 어트리뷰트로서의 SQL 표현식](../mapped_sql_expr.md#mapper-sql-expressions) 섹션에 있습니다.

[명령형 테이블 열에 로드, 영속화, 매핑 옵션 적용하기](../declarative_tables.md#orm-imperative-table-column-options) - [선언적 방식의 테이블 구성](../declarative_tables.md#orm-declarative-table-config-toplevel) 섹션에 있습니다.

### `undefer()`로 지연된 열을 “즉시” 로드하기

매핑에서 열이 기본적으로 지연되도록 구성된 경우, [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 옵션을 사용하면 보통 지연되는 열의 지연이 해제됩니다. 즉 매핑의 다른 모든 열과 함께 처음에 로드됩니다. 예를 들어 앞의 매핑에서 지연된 것으로 표시한 `Book.summary` 열에 [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")를 적용할 수 있습니다:

```pycon+sql
>>> from sqlalchemy.orm import undefer
>>> book = session.scalar(select(Book).where(Book.id == 2).options(undefer(Book.summary)))
SELECT book.id, book.owner_id, book.title, book.summary
FROM book
WHERE book.id = ?
[...] (2,)
```

이제 `Book.summary` 열은 즉시 로드되었으며, 추가 SQL을 내보내지 않고 접근할 수 있습니다:

```pycon+sql
>>> print(book.summary)
another long summary
```

### 지연된 열을 그룹으로 로드하기

보통 `mapped_column(deferred=True)`로 매핑한 열은, 객체에서 지연된 어트리뷰트에 접근할 때 매핑에 지연된 것으로 표시된 다른 열이 있더라도 그 특정 열만 로드하는 SQL을 내보냅니다. 지연된 어트리뷰트가 모두 한꺼번에 로드되어야 하는 어트리뷰트 그룹의 일부인 흔한 경우에는, 각 어트리뷰트에 대해 SQL을 개별적으로 내보내는 대신 [`mapped_column.deferred_group`](../mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred_group "sqlalchemy.orm.mapped_column") 매개변수를 사용할 수 있습니다. 이 매개변수는 지연을 해제할 공통 열 그룹을 정의하는 임의의 문자열을 받습니다:

```pycon+sql
>>> class Book(Base):
...     __tablename__ = "book"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     owner_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
...     title: Mapped[str]
...     summary: Mapped[str] = mapped_column(
...         Text, deferred=True, deferred_group="book_attrs"
...     )
...     cover_photo: Mapped[bytes] = mapped_column(
...         LargeBinary, deferred=True, deferred_group="book_attrs"
...     )
...
...     def __repr__(self) -> str:
...         return f"Book(id={self.id!r}, title={self.title!r})"
```

위의 매핑을 사용하면 `summary`나 `cover_photo` 중 하나에 접근할 때 SELECT 문 하나만으로 두 열이 모두 한꺼번에 로드됩니다:

```pycon+sql
>>> book = session.scalar(select(Book).where(Book.id == 2))
SELECT book.id, book.owner_id, book.title
FROM book
WHERE book.id = ?
[...] (2,)
>>> img_data, summary = book.cover_photo, book.summary
SELECT book.summary, book.cover_photo
FROM book
WHERE book.id = ?
[...] (2,)
```

### `undefer_group()`으로 그룹별 지연 해제하기

앞 섹션에서 소개한 [`mapped_column.deferred_group`](../mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred_group "sqlalchemy.orm.mapped_column")으로 지연된 열을 구성했다면, 즉시 로드할 그룹의 문자열 이름을 전달하여 [`undefer_group()`](#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션으로 그룹 전체를 즉시 로드하도록 나타낼 수 있습니다:

```pycon+sql
>>> from sqlalchemy.orm import undefer_group
>>> book = session.scalar(
...     select(Book).where(Book.id == 2).options(undefer_group("book_attrs"))
... )
SELECT book.id, book.owner_id, book.title, book.summary, book.cover_photo
FROM book
WHERE book.id = ?
[...] (2,)
```

추가 로드 없이 `summary`와 `cover_photo`를 모두 사용할 수 있습니다:

```pycon+sql
>>> img_data, summary = book.cover_photo, book.summary
```

### 와일드카드로 지연 해제하기

대부분의 ORM 로더 옵션은 `"*"`로 나타내는 와일드카드 표현식을 받으며, 이는 옵션을 관련된 모든 어트리뷰트에 적용해야 함을 나타냅니다. 매핑에 일련의 지연된 열이 있으면, 와일드카드를 나타내어 그룹 이름을 사용하지 않고 이러한 모든 열의 지연을 한꺼번에 해제할 수 있습니다:

```pycon+sql
>>> book = session.scalar(select(Book).where(Book.id == 3).options(undefer("*")))
SELECT book.id, book.owner_id, book.title, book.summary, book.cover_photo
FROM book
WHERE book.id = ?
[...] (3,)
```

### 매퍼 수준 “raiseload” 동작 구성하기

[raiseload로 지연된 열 로드 방지하기](#orm-queryguide-deferred-raiseload)에서 처음 소개한 “raiseload” 동작은, [`mapped_column()`](../mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 [`mapped_column.deferred_raiseload`](../mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred_raiseload "sqlalchemy.orm.mapped_column") 매개변수를 사용하여 기본 매퍼 수준 동작으로도 적용할 수 있습니다. 이 매개변수를 사용하면, 쿼리 시점에 [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")나 [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 사용하여 명시적으로 “지연 해제”하지 않는 한 영향을 받는 열은 모든 경우에 접근할 때 예외를 일으킵니다:

```pycon+sql
>>> class Book(Base):
...     __tablename__ = "book"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     owner_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
...     title: Mapped[str]
...     summary: Mapped[str] = mapped_column(Text, deferred=True, deferred_raiseload=True)
...     cover_photo: Mapped[bytes] = mapped_column(
...         LargeBinary, deferred=True, deferred_raiseload=True
...     )
...
...     def __repr__(self) -> str:
...         return f"Book(id={self.id!r}, title={self.title!r})"
```

위의 매핑을 사용하면 `.summary` 열과 `.cover_photo` 열은 기본적으로 로드할 수 없습니다:

```pycon+sql
>>> book = session.scalar(select(Book).where(Book.id == 2))
SELECT book.id, book.owner_id, book.title
FROM book
WHERE book.id = ?
[...] (2,)
>>> book.summary
Traceback (most recent call last):
...
sqlalchemy.exc.InvalidRequestError: 'Book.summary' is not available due to raiseload=True
```

보통 [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")나 [`undefer_group()`](#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group")을, 덜 흔하게는 [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer")를 사용하여 쿼리 시점에 동작을 재정의해야만 어트리뷰트를 로드할 수 있습니다. 아래 예에서는 `undefer('*')`를 적용하여 모든 어트리뷰트의 지연을 해제하며, [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing)도 사용하여 이미 로드된 객체의 로더 옵션을 새로 고칩니다:

```pycon+sql
>>> book = session.scalar(
...     select(Book)
...     .where(Book.id == 2)
...     .options(undefer("*"))
...     .execution_options(populate_existing=True)
... )
SELECT book.id, book.owner_id, book.title, book.summary, book.cover_photo
FROM book
WHERE book.id = ?
[...] (2,)
>>> book.summary
'another long summary'
```

## 임의의 SQL 표현식을 객체에 로드하기

[ORM 엔티티와 어트리뷰트 선택하기](select.md#orm-queryguide-select-columns)와 다른 곳에서 설명했듯이, [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하여 결과 집합에 임의의 SQL 표현식을 로드할 수 있습니다. 예를 들어 `User` 객체를 로드하면서 각 `User`가 소유한 책의 수도 포함하는 쿼리를 실행하려면, `func.count(Book.id)`를 사용하여 `Book`에 대한 JOIN과 소유자 id별 GROUP BY를 포함하는 쿼리에 “count” 열을 추가할 수 있습니다. 그러면 `User`에 대한 항목과 `func.count(Book.id)`에 대한 항목 두 개를 각각 포함하는 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 산출됩니다:

```pycon+sql
>>> from sqlalchemy import func
>>> stmt = select(User, func.count(Book.id)).join_from(User, Book).group_by(Book.owner_id)
>>> for user, book_count in session.execute(stmt):
...     print(f"Username: {user.name}  Number of books: {book_count}")
SELECT user_account.id, user_account.name, user_account.fullname,
count(book.id) AS count_1
FROM user_account JOIN book ON user_account.id = book.owner_id
GROUP BY book.owner_id
[...] ()
Username: spongebob  Number of books: 3
Username: sandy  Number of books: 3
```

위의 예에서는 `User` 엔티티와 “책의 수” SQL 표현식이 별도로 반환됩니다. 그러나 널리 쓰이는 사용 사례는 `User` 객체만 산출하는 쿼리를 만드는 것입니다. 이는 예를 들어 [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")를 사용하여 순회할 수 있으며, `func.count(Book.id)` SQL 표현식의 결과는 각 `User` 엔티티에 *동적으로* 적용됩니다. 최종 결과는 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하여 임의의 SQL 표현식을 클래스에 매핑한 경우와 비슷하지만, 쿼리 시점에 SQL 표현식을 수정할 수 있다는 점이 다릅니다. 이 사용 사례를 위해 SQLAlchemy는 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 로더 옵션을 제공하며, 이를 매퍼 수준의 [`query_expression()`](#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 지시와 결합하면 이 결과를 만들 수 있습니다.

쿼리에 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 적용하려면, 매핑된 클래스에 [`query_expression()`](#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 지시를 사용하는 ORM 매핑된 어트리뷰트가 미리 구성되어 있어야 합니다. 이 지시는 쿼리 시점 SQL 표현식을 받기에 적합한 어트리뷰트를 매핑된 클래스에 만듭니다. 아래에서는 `User`에 새 어트리뷰트 `User.book_count`를 추가합니다. 이 ORM 매핑된 어트리뷰트는 읽기 전용이며 기본값이 없습니다. 로드된 인스턴스에서 접근하면 보통 `None`이 나옵니다:

```pycon+sql
>>> from sqlalchemy.orm import query_expression
>>> class User(Base):
...     __tablename__ = "user_account"
...     id: Mapped[int] = mapped_column(primary_key=True)
...     name: Mapped[str]
...     fullname: Mapped[Optional[str]]
...     book_count: Mapped[int] = query_expression()
...
...     def __repr__(self) -> str:
...         return f"User(id={self.id!r}, name={self.name!r}, fullname={self.fullname!r})"
```

매핑에 `User.book_count` 어트리뷰트를 구성했으면, [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 로더 옵션을 사용하여 각 `User` 객체가 로드될 때 사용자 정의 SQL 표현식을 적용함으로써 SQL 표현식의 데이터로 이를 채울 수 있습니다:

```pycon+sql
>>> from sqlalchemy.orm import with_expression
>>> stmt = (
...     select(User)
...     .join_from(User, Book)
...     .group_by(Book.owner_id)
...     .options(with_expression(User.book_count, func.count(Book.id)))
... )
>>> for user in session.scalars(stmt):
...     print(f"Username: {user.name}  Number of books: {user.book_count}")
SELECT count(book.id) AS count_1, user_account.id, user_account.name,
user_account.fullname
FROM user_account JOIN book ON user_account.id = book.owner_id
GROUP BY book.owner_id
[...] ()
Username: spongebob  Number of books: 3
Username: sandy  Number of books: 3
```

위에서는 `func.count(Book.id)` 표현식을 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 열 인수에서 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 로더 옵션으로 옮겼습니다. 그러면 ORM은 이를 문에 동적으로 적용되는 특수한 열 로드 옵션으로 간주합니다.

[`query_expression()`](#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 매핑에는 다음 주의 사항이 있습니다.

- [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 사용하여 어트리뷰트를 채우지 않은 객체에서는, 매핑에서 [`query_expression.default_expr`](#sqlalchemy.orm.query_expression.params.default_expr "sqlalchemy.orm.query_expression") 매개변수를 기본 SQL 표현식으로 설정하지 않은 한 객체 인스턴스의 어트리뷰트 값이 `None`입니다.
- [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 값은 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing)을 사용하지 않는 한 **이미 로드된 객체에는 채워지지 않습니다**. 아래 예는 `A` 객체가 이미 로드되었으므로 **동작하지 않습니다**.

  ```python
  # load the first A
  obj = session.scalars(select(A).order_by(A.id)).first()

  # load the same A with an option; expression will **not** be applied
  # to the already-loaded object
  obj = session.scalars(select(A).options(with_expression(A.expr, some_expr))).first()
  ```

  기존 객체에서 어트리뷰트가 다시 로드되게 하려면, [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 실행 옵션을 사용하여 모든 열이 다시 채워지게 하세요.

  ```python
  obj = session.scalars(
      select(A)
      .options(with_expression(A.expr, some_expr))
      .execution_options(populate_existing=True)
  ).first()
  ```
- **객체가 만료되면** [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") SQL 표현식을 **잃습니다**. [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 통해서든 [`Session.commit()`](../session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")의 expire_on_commit 동작을 통해서든 객체가 만료되면, SQL 표현식과 그 값은 더 이상 어트리뷰트와 연관되지 않으며 이후 접근할 때 `None`을 반환합니다.
- 객체 로딩 옵션인 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")은 **쿼리의 가장 바깥쪽 부분**에서, 그리고 전체 엔티티에 대한 쿼리에만 효과가 있으며, 임의의 열 선택, 서브쿼리 안, UNION 같은 복합 문의 요소에는 효과가 없습니다. 예는 다음 섹션 [UNION 및 다른 서브쿼리에 with_expression() 사용하기](#orm-queryguide-with-expression-unions)를 참고하세요.
- 매핑된 어트리뷰트를 WHERE 절이나 ORDER BY 절 같은 쿼리의 다른 부분에 적용하여 임시 표현식을 사용하게 할 수는 **없습니다**. 즉 다음은 동작하지 않습니다.

  ```python
  # can't refer to A.expr elsewhere in the query
  stmt = (
      select(A)
      .options(with_expression(A.expr, A.x + A.y))
      .filter(A.expr > 5)
      .order_by(A.expr)
  )
  ```

  위의 WHERE 절과 ORDER BY 절에서 `A.expr` 표현식은 NULL로 해석됩니다. 쿼리 전체에서 표현식을 사용하려면 변수에 할당하고 그것을 사용하세요.

  ```python
  # assign desired expression up front, then refer to that in
  # the query
  a_expr = A.x + A.y
  stmt = (
      select(A)
      .options(with_expression(A.expr, a_expr))
      .filter(a_expr > 5)
      .order_by(a_expr)
  )
  ```

더 보기

[`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션은 쿼리 시점에 매핑된 클래스에 SQL 표현식을 동적으로 적용하는 데 사용하는 특수 옵션입니다. 매퍼에 구성하는 일반적인 고정 SQL 표현식은 [매핑된 어트리뷰트로서의 SQL 표현식](../mapped_sql_expr.md#mapper-sql-expressions) 섹션을 참고하세요.

### UNION 및 다른 서브쿼리에 `with_expression()` 사용하기

[`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 구성 요소는 ORM 로더 옵션이므로, 특정 ORM 엔티티를 로드할 SELECT 문의 가장 바깥쪽 수준에만 적용할 수 있습니다. 이후 서브쿼리로 사용하거나 UNION 같은 복합 문 안의 요소로 사용할 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 안에서 사용하면 아무 효과가 없습니다.

서브쿼리에서 임의의 SQL 표현식을 사용하려면, 표현식을 추가하는 일반적인 Core 스타일의 방법을 사용해야 합니다. 서브쿼리에서 파생된 표현식을 ORM 엔티티의 [`query_expression()`](#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 어트리뷰트에 조합하려면, ORM 객체 로딩의 최상위 계층에서 서브쿼리 안의 SQL 표현식을 참조하여 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 사용합니다.

아래 예에서는 `expr`로 레이블을 지정한 추가 SQL 표현식과 함께 ORM 엔티티 `A`에 대해 두 개의 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하고, [`union_all()`](../../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all")을 사용하여 결합합니다. 그런 다음 최상위 계층에서 [UNION과 다른 집합 연산에서 엔티티 선택하기](select.md#orm-queryguide-unions)에서 설명한 쿼리 기법을 사용하여 이 UNION에서 `A` 엔티티를 SELECT하고, 새로 로드된 `A`의 인스턴스에 이 SQL 표현식을 추출하도록 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션을 추가합니다:

```pycon+sql
>>> from sqlalchemy import union_all
>>> s1 = (
...     select(User, func.count(Book.id).label("book_count"))
...     .join_from(User, Book)
...     .where(User.name == "spongebob")
... )
>>> s2 = (
...     select(User, func.count(Book.id).label("book_count"))
...     .join_from(User, Book)
...     .where(User.name == "sandy")
... )
>>> union_stmt = union_all(s1, s2)
>>> orm_stmt = (
...     select(User)
...     .from_statement(union_stmt)
...     .options(with_expression(User.book_count, union_stmt.selected_columns.book_count))
... )
>>> for user in session.scalars(orm_stmt):
...     print(f"Username: {user.name}  Number of books: {user.book_count}")
SELECT user_account.id, user_account.name, user_account.fullname, count(book.id) AS book_count
FROM user_account JOIN book ON user_account.id = book.owner_id
WHERE user_account.name = ?
UNION ALL
SELECT user_account.id, user_account.name, user_account.fullname, count(book.id) AS book_count
FROM user_account JOIN book ON user_account.id = book.owner_id
WHERE user_account.name = ?
[...] ('spongebob', 'sandy')
Username: spongebob  Number of books: 3
Username: sandy  Number of books: 3
```

## 열 로딩 API

| 객체 이름 | 설명 |
| --- | --- |
| [defer](#sqlalchemy.orm.defer)(key, *, [raiseload]) | 주어진 열 중심 어트리뷰트를 지연해야 함을, 즉 접근할 때까지 로드하지 않아야 함을 나타냅니다. |
| [deferred](#sqlalchemy.orm.deferred)(column, *additional_columns, [group, raiseload, comparator_factory, init, repr, default, default_factory, compare, kw_only, hash, active_history, expire_on_flush, info, doc, dataclass_metadata]) | 기본적으로 접근하지 않는 한 로드되지 않는 열 기반 매핑된 어트리뷰트를 나타냅니다. |
| [load_only](#sqlalchemy.orm.load_only)(*attrs, [raiseload]) | 특정 엔티티에 대해 주어진 열 기반 어트리뷰트 이름 목록만 로드해야 함을 나타냅니다. 다른 모든 어트리뷰트는 지연됩니다. |
| [query_expression](#sqlalchemy.orm.query_expression)([default_expr], *, [repr, compare, expire_on_flush, info, doc]) | 쿼리 시점 SQL 표현식에서 채워지는 어트리뷰트를 나타냅니다. |
| [undefer](#sqlalchemy.orm.undefer)(key) | 주어진 열 중심 어트리뷰트의 지연을 해제해야 함을, 즉 엔티티 전체의 SELECT 문 안에 지정해야 함을 나타냅니다. |
| [undefer_group](#sqlalchemy.orm.undefer_group)(name) | 주어진 지연 그룹 이름 안의 열의 지연을 해제해야 함을 나타냅니다. |
| [with_expression](#sqlalchemy.orm.with_expression)(key, expression) | “지연된 표현식” 어트리뷰트에 임시 SQL 표현식을 적용합니다. |

***function* sqlalchemy.orm.defer(*key: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *, *raiseload: bool = False*) → _AbstractLoad**
  주어진 열 중심 어트리뷰트를 지연해야 함을, 즉 접근할 때까지 로드하지 않아야 함을 나타냅니다.

  이 함수는 [`Load`](relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  e.g.:

  ```pycon+sql
  from sqlalchemy.orm import defer

  session.query(MyClass).options(
      defer(MyClass.attribute_one), defer(MyClass.attribute_two)
  )
  ```

  관련 클래스에 있는 어트리뷰트의 지연된 로드를 지정하려면, 연쇄를 따라 각 연결의 로딩 스타일을 지정하면서 경로를 한 번에 한 토큰씩 지정할 수 있습니다. 연결의 로딩 스타일을 바꾸지 않고 그대로 두려면 [`defaultload()`](relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")를 사용하세요:

  ```pycon+sql
  session.query(MyClass).options(
      defaultload(MyClass.someattr).defer(RelatedClass.some_column)
  )
  ```

  [`Load.options()`](relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 사용하면 관계와 관련된 여러 지연 옵션을 한꺼번에 묶을 수 있습니다:

  ```pycon+sql
  select(MyClass).options(
      defaultload(MyClass.someattr).options(
          defer(RelatedClass.some_column),
          defer(RelatedClass.some_other_column),
          defer(RelatedClass.another_column),
      )
  )
  ```

  **매개변수:**
    - **key** – 지연할 어트리뷰트입니다.
    - **raiseload** – 지연된 어트리뷰트에 접근할 때 값을 지연 로딩하는 대신 [`InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 일으킵니다. 원하지 않는 SQL이 내보내지는 것을 방지하는 데 사용합니다.

  버전 1.4에 추가.

  더 보기

  [열 지연으로 로드할 열 제한하기](#orm-queryguide-column-deferral) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  [`load_only()`](#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")

  [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")

***function* sqlalchemy.orm.deferred(*column: _ORMColumnExprArgument[_T]*, additional_columns: _ORMColumnExprArgument[Any]*, *group: str | None = None*, *raiseload: bool = False*, *comparator_factory: Type[[PropComparator](../internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T]] | None = None*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: Any | None = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *active_history: bool = False*, *expire_on_flush: bool = True*, *info: _InfoType | None = None*, *doc: str | None = None*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*) → [MappedSQLExpression](../internals.md#sqlalchemy.orm.MappedSQLExpression "sqlalchemy.orm.MappedSQLExpression")[_T]**
  기본적으로 접근하지 않는 한 로드되지 않는 열 기반 매핑된 어트리뷰트를 나타냅니다.

  [`mapped_column()`](../mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 때는 [`mapped_column.deferred`](../mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column") 매개변수를 사용하여 [`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 구성 요소와 같은 기능을 제공할 수 있습니다.

  **매개변수:**
    - ***columns** – 매핑할 열입니다. 이는 보통 하나의 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이지만, 같은 어트리뷰트 아래에 여러 열을 매핑하는 것을 지원하기 위해 컬렉션도 지원됩니다.
    - **raiseload** –

      불리언이며, True이면 로드 작업이 일어나려고 할 때 예외가 발생해야 함을 나타냅니다.

      버전 1.4에 추가.

  추가 인수는 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")의 인수와 같습니다.

  더 보기

  [명령형 매퍼와 매핑된 SQL 표현식에 deferred() 사용하기](#orm-queryguide-deferred-imperative)

***function* sqlalchemy.orm.query_expression(*default_expr: _ORMColumnExprArgument[_T] = <sqlalchemy.sql.elements.Null object>*, *, *repr: Union[_NoArg*, *bool] = _NoArg.NO_ARG*, *compare: Union[_NoArg*, *bool] = _NoArg.NO_ARG*, *expire_on_flush: bool = True*, *info: Optional[_InfoType] = None*, *doc: Optional[str] = None*) → [MappedSQLExpression](../internals.md#sqlalchemy.orm.MappedSQLExpression "sqlalchemy.orm.MappedSQLExpression")[_T]**
  쿼리 시점 SQL 표현식에서 채워지는 어트리뷰트를 나타냅니다.

  **매개변수:**
    **default_expr** – 나중에 [`with_expression()`](#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")으로 할당하지 않으면 모든 경우에 사용할 선택적 SQL 표현식 객체입니다.

  더 보기

  [임의의 SQL 표현식을 객체에 로드하기](#orm-queryguide-with-expression) - 배경 설명과 사용 예제

***function* sqlalchemy.orm.load_only(attrs: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *raiseload: bool = False*) → _AbstractLoad**
  특정 엔티티에 대해 주어진 열 기반 어트리뷰트 이름 목록만 로드해야 함을 나타냅니다. 다른 모든 어트리뷰트는 지연됩니다.

  이 함수는 [`Load`](relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  예 - `User` 클래스가 있을 때 `name` 어트리뷰트와 `fullname` 어트리뷰트만 로드합니다:

  ```pycon+sql
  session.query(User).options(load_only(User.name, User.fullname))
  ```

  예 - `User.addresses -> Address` 관계가 있을 때, `User.addresses` 컬렉션에 서브쿼리 로딩을 지정하되 각 `Address` 객체에서는 `email_address` 어트리뷰트만 로드합니다:

  ```pycon+sql
  session.query(User).options(
      subqueryload(User.addresses).load_only(Address.email_address)
  )
  ```

  여러 엔티티가 있는 문에서는 [`Load`](relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 생성자를 사용하여 주 엔티티를 구체적으로 참조할 수 있습니다:

  ```pycon+sql
  stmt = (
      select(User, Address)
      .join(User.addresses)
      .options(
          Load(User).load_only(User.name, User.fullname),
          Load(Address).load_only(Address.email_address),
      )
  )
  ```

  [populate_existing](api.md#orm-queryguide-populate-existing) 실행 옵션과 함께 사용하면 나열된 어트리뷰트만 새로 고쳐집니다.

  **매개변수:**
    - ***attrs** – 로드할 어트리뷰트이며, 다른 모든 어트리뷰트는 지연됩니다.
    - **raiseload** –

      지연된 어트리뷰트에 접근할 때 값을 지연 로딩하는 대신 [`InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 일으킵니다. 원하지 않는 SQL이 내보내지는 것을 방지하는 데 사용합니다.

      버전 2.0에 추가.

  더 보기

  [열 지연으로 로드할 열 제한하기](#orm-queryguide-column-deferral) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  **매개변수:**
    - ***attrs** – 로드할 어트리뷰트이며, 다른 모든 어트리뷰트는 지연됩니다.
    - **raiseload** –

      지연된 어트리뷰트에 접근할 때 값을 지연 로딩하는 대신 [`InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 일으킵니다. 원하지 않는 SQL이 내보내지는 것을 방지하는 데 사용합니다.

      버전 2.0에 추가.

***function* sqlalchemy.orm.undefer(*key: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → _AbstractLoad**
  주어진 열 중심 어트리뷰트의 지연을 해제해야 함을, 즉 엔티티 전체의 SELECT 문 안에 지정해야 함을 나타냅니다.

  지연을 해제하는 열은 보통 매핑에 [`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 어트리뷰트로 설정되어 있습니다.

  이 함수는 [`Load`](relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  예:

  ```pycon+sql
  # undefer two columns
  session.query(MyClass).options(
      undefer(MyClass.col1), undefer(MyClass.col2)
  )

  # undefer all columns specific to a single class using Load + *
  session.query(MyClass, MyOtherClass).options(Load(MyClass).undefer("*"))

  # undefer a column on a related object
  select(MyClass).options(defaultload(MyClass.items).undefer(MyClass.text))
  ```

  **매개변수:**
    **key** – 지연을 해제할 어트리뷰트입니다.

  더 보기

  [열 지연으로 로드할 열 제한하기](#orm-queryguide-column-deferral) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer")

  [`undefer_group()`](#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group")

***function* sqlalchemy.orm.undefer_group(*name: str*) → _AbstractLoad**
  주어진 지연 그룹 이름 안의 열의 지연을 해제해야 함을 나타냅니다.

  지연을 해제하는 열은 매핑에 [`deferred()`](#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 어트리뷰트로 설정되어 있으며 “그룹” 이름을 포함합니다.

  E.g:

  ```pycon+sql
  session.query(MyClass).options(undefer_group("large_attrs"))
  ```

  관련 엔티티에 있는 어트리뷰트 그룹의 지연을 해제하려면, [`defaultload()`](relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload") 같은 관계 로더 옵션을 사용하여 경로를 나타낼 수 있습니다:

  ```pycon+sql
  select(MyClass).options(
      defaultload("someattr").undefer_group("large_attrs")
  )
  ```

  더 보기

  [열 지연으로 로드할 열 제한하기](#orm-queryguide-column-deferral) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

  [`defer()`](#sqlalchemy.orm.defer "sqlalchemy.orm.defer")

  [`undefer()`](#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")

***function* sqlalchemy.orm.with_expression(*key: _AttrType*, *expression: _ColumnExpressionArgument[Any]*) → _AbstractLoad**
  “지연된 표현식” 어트리뷰트에 임시 SQL 표현식을 적용합니다.

  이 옵션은 임시 SQL 표현식의 대상이 되어야 하는 어트리뷰트를 나타내는 [`query_expression()`](#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 매퍼 수준 구성 요소와 함께 사용합니다.

  예를 들면 다음과 같습니다:

  ```pycon+sql
  stmt = select(SomeClass).options(
      with_expression(SomeClass.x_y_expr, SomeClass.x + SomeClass.y)
  )
  ```

  **매개변수:**
    - **key** – 채울 어트리뷰트입니다.
    - **expr** – 어트리뷰트에 적용할 SQL 표현식입니다.

  더 보기

  [임의의 SQL 표현식을 객체에 로드하기](#orm-queryguide-with-expression) - 배경 설명과 사용 예제

ORM 쿼리 안내

다음 쿼리 안내 섹션: [관계 로딩 기법](relationships.md)
