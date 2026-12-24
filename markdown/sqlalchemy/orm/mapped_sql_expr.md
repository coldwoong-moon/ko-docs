<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/mapped_sql_expr.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 매핑된 어트리뷰트로서의 SQL 표현식

매핑된 클래스의 어트리뷰트를 SQL 표현식에 연결하여 쿼리에서 사용할 수 있습니다.

## 하이브리드 사용하기

비교적 단순한 SQL 표현식을 클래스에 연결하는 가장 쉽고 유연한 방법은 [하이브리드 어트리뷰트](extensions/hybrid.md#hybrids-toplevel) 섹션에서 설명하는 이른바 “하이브리드 어트리뷰트”를 사용하는 것입니다. 하이브리드는 Python 수준과 SQL 표현식 수준 모두에서 동작하는 표현식을 제공합니다. 예를 들어 아래에서는 `firstname` 어트리뷰트와 `lastname` 어트리뷰트가 있는 `User` 클래스를 매핑하고, 둘을 문자열로 연결한 `fullname`을 제공하는 하이브리드를 포함합니다:

```python
from sqlalchemy.ext.hybrid import hybrid_property

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    firstname = mapped_column(String(50))
    lastname = mapped_column(String(50))

    @hybrid_property
    def fullname(self):
        return self.firstname + " " + self.lastname
```

위에서 `fullname` 어트리뷰트는 인스턴스 수준과 클래스 수준 모두에서 해석되므로 인스턴스에서 사용할 수 있고:

```python
some_user = session.scalars(select(User).limit(1)).first()
print(some_user.fullname)
```

쿼리 안에서도 사용할 수 있습니다:

```python
some_user = session.scalars(
    select(User).where(User.fullname == "John Smith").limit(1)
).first()
```

문자열 연결 예제는 Python 표현식을 인스턴스 수준과 클래스 수준에서 겸용할 수 있는 단순한 예입니다. SQL 표현식을 Python 표현식과 구별해야 하는 경우도 많으며, 이는 [`hybrid_property.expression()`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")을 사용하여 구현할 수 있습니다. 아래에서는 하이브리드 안에 조건문이 필요한 경우를 보여 주며, Python에서는 `if` 문을, SQL 표현식에는 [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구성 요소를 사용합니다:

```python
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.sql import case

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    firstname = mapped_column(String(50))
    lastname = mapped_column(String(50))

    @hybrid_property
    def fullname(self):
        if self.firstname is not None:
            return self.firstname + " " + self.lastname
        else:
            return self.lastname

    @fullname.expression
    def fullname(cls):
        return case(
            (cls.firstname != None, cls.firstname + " " + cls.lastname),
            else_=cls.lastname,
        )
```

## column_property 사용하기

[`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 함수를 사용하면 일반적으로 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 비슷한 방식으로 SQL 표현식을 매핑할 수 있습니다. 이 기법에서는 로드 시점에 다른 모든 열 매핑 어트리뷰트와 함께 어트리뷰트가 로드됩니다. 객체의 부모 행과 동시에 값을 미리 로드할 수 있으므로 경우에 따라 하이브리드를 사용하는 것보다 유리합니다. 특히 이미 로드된 객체에서는 보통 사용할 수 없는 데이터에 접근하기 위해 (보통 상관 서브쿼리로) 다른 테이블에 연결하는 표현식인 경우 그렇습니다.

SQL 표현식에 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용할 때의 단점은 표현식이 클래스 전체에 대해 내보내는 SELECT 문과 호환되어야 한다는 것이며, 선언적 믹스인에서 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용할 때 생길 수 있는 몇 가지 구성상의 특이점도 있습니다.

“fullname” 예제는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하여 다음과 같이 표현할 수 있습니다:

```python
from sqlalchemy.orm import column_property

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    firstname = mapped_column(String(50))
    lastname = mapped_column(String(50))
    fullname = column_property(firstname + " " + lastname)
```

상관 서브쿼리도 사용할 수 있습니다. 아래에서는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용하여 열 지향 SELECT 문을 나타내는 [`ScalarSelect`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 만들며, 이는 특정 `User`에 대해 사용할 수 있는 `Address` 객체의 개수를 연결합니다:

```python
from sqlalchemy.orm import column_property
from sqlalchemy import select, func
from sqlalchemy import Column, Integer, String, ForeignKey

from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    user_id = mapped_column(Integer, ForeignKey("user.id"))

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    address_count = column_property(
        select(func.count(Address.id))
        .where(Address.user_id == id)
        .correlate_except(Address)
        .scalar_subquery()
    )
```

위의 예에서는 다음과 같은 [`ScalarSelect()`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect") 구성 요소를 정의합니다:

```python
stmt = (
    select(func.count(Address.id))
    .where(Address.user_id == id)
    .correlate_except(Address)
    .scalar_subquery()
)
```

위에서는 먼저 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")로 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 만든 다음, [`Select.scalar_subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.scalar_subquery "sqlalchemy.sql.expression.Select.scalar_subquery") 메서드를 사용하여 [스칼라 서브쿼리](../glossary.md#term-scalar-subquery)로 변환합니다. 이는 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문을 열 표현식 문맥에서 사용하려는 의도를 나타냅니다.

[`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 자체 안에서는 `Address.user_id` 열이 `id`와 같은 `Address.id` 행의 개수를 선택합니다. `User` 클래스의 문맥에서 `id`는 `id`라는 이름의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")입니다(`id`는 Python 내장 함수의 이름이기도 하지만 여기서 사용하려는 것은 그것이 아닙니다. `User` 클래스 정의 밖이라면 `User.id`를 사용할 것입니다).

[`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드는 이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 있는 각 요소를, `Address`에 해당하는 것을 제외하고 FROM 목록에서 생략할 수 있음(즉 `User`에 대한 바깥쪽 SELECT 문과 상관시킬 수 있음)을 나타냅니다. 이는 반드시 필요한 것은 아니지만, `User` 테이블과 `Address` 테이블 사이에 조인이 길게 이어지고 `Address`에 대한 SELECT 문이 중첩된 경우, `Address`가 의도치 않게 FROM 목록에서 생략되는 것을 방지합니다.

다대다 관계에서 연결된 열을 참조하는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")의 경우, [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")를 사용하여 관계에서 연관 테이블의 필드를 양쪽 테이블에 조인하세요:

```python
from sqlalchemy import and_

class Author(Base):
    # ...

    book_count = column_property(
        select(func.count(books.c.id))
        .where(
            and_(
                book_authors.c.author_id == authors.c.id,
                book_authors.c.book_id == books.c.id,
            )
        )
        .scalar_subquery()
    )
```

### 기존의 선언적으로 매핑된 클래스에 column_property() 추가하기

임포트 문제로 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 클래스와 함께 인라인으로 정의할 수 없다면, 둘 다 구성된 후에 클래스에 할당할 수 있습니다. 선언적 기반 클래스(즉 [`DeclarativeBase`](mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 슈퍼클래스나 [`declarative_base()`](mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 같은 레거시 함수로 만든 클래스)를 활용하는 매핑을 사용할 때, 이 어트리뷰트 할당은 [`Mapper.add_property()`](mapping_api.md#sqlalchemy.orm.Mapper.add_property "sqlalchemy.orm.Mapper.add_property")를 호출하여 나중에 프로퍼티를 추가하는 효과가 있습니다:

```python
# only works if a declarative base class is in use
User.address_count = column_property(
    select(func.count(Address.id)).where(Address.user_id == User.id).scalar_subquery()
)
```

[`registry.mapped()`](mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터처럼 선언적 기반 클래스를 사용하지 않는 매핑 스타일을 사용할 때는, [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")로 얻을 수 있는 기반 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체에서 [`Mapper.add_property()`](mapping_api.md#sqlalchemy.orm.Mapper.add_property "sqlalchemy.orm.Mapper.add_property") 메서드를 명시적으로 호출할 수 있습니다:

```python
from sqlalchemy.orm import registry

reg = registry()

@reg.mapped
class User:
    __tablename__ = "user"

    # ... additional mapping directives

# later ...

# works for any kind of mapping
from sqlalchemy import inspect

inspect(User).add_property(
    column_property(
        select(func.count(Address.id))
        .where(Address.user_id == User.id)
        .scalar_subquery()
    )
)
```

더 보기

[기존의 선언적으로 매핑된 클래스에 열 추가하기](declarative_tables.md#orm-declarative-table-adding-columns)

### 매핑 시점에 열 프로퍼티로 구성하기

여러 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 객체를 함께 결합하는 매핑을 만들 수 있습니다. [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")를 Core 표현식 문맥에서 사용하면, 기존 표현식 객체가 이를 대상으로 하는 한 SQL 표현식으로 해석됩니다. 이는 Core가 객체에 SQL 표현식을 반환하는 `__clause_element__()` 메서드가 있음을 감지하여 동작합니다. 그러나 이를 대상으로 하는 다른 Core SQL 표현식 객체가 없는 표현식에서 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")를 맨 앞의 객체로 사용하는 경우, [`ColumnProperty.expression`](internals.md#sqlalchemy.orm.ColumnProperty.expression "sqlalchemy.orm.ColumnProperty.expression") 어트리뷰트가 기반 SQL 표현식을 반환하므로 SQL 표현식을 일관되게 만드는 데 사용할 수 있습니다. 아래에서 `File` 클래스에는 그 자체가 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")인 `File.filename` 어트리뷰트에 문자열 토큰을 연결하는 `File.path` 어트리뷰트가 있습니다:

```python
class File(Base):
    __tablename__ = "file"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(64))
    extension = mapped_column(String(8))
    filename = column_property(name + "." + extension)
    path = column_property("C:/" + filename.expression)
```

`File` 클래스를 표현식에서 일반적으로 사용할 때는 `filename`과 `path`에 할당된 어트리뷰트를 직접 사용할 수 있습니다. [`ColumnProperty.expression`](internals.md#sqlalchemy.orm.ColumnProperty.expression "sqlalchemy.orm.ColumnProperty.expression") 어트리뷰트는 매핑 정의 안에서 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")를 직접 사용할 때만 필요합니다:

```python
stmt = select(File.path).where(File.filename == "foo.txt")
```

### `column_property()`에 열 지연 사용하기

[ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [열 지연으로 로드할 열 제한하기](queryguide/columns.md#orm-queryguide-column-deferral)에서 소개한 열 지연 기능은, [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 대신 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 함수를 사용하여 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")로 매핑된 SQL 표현식에 매핑 시점에 적용할 수 있습니다:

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

[명령형 매퍼와 매핑된 SQL 표현식에 deferred() 사용하기](queryguide/columns.md#orm-queryguide-deferred-imperative)

## 일반 디스크립터 사용하기

[`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")나 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")가 제공할 수 있는 것보다 정교한 SQL 쿼리를 내보내야 하는 경우, 표현식을 이미 로드된 인스턴스에서만 사용할 수 있으면 된다고 가정하면, 어트리뷰트로 접근하는 일반 Python 함수를 사용할 수 있습니다. 이 함수에는 읽기 전용 어트리뷰트로 표시하기 위해 Python 자체의 `@property` 데코레이터를 적용합니다. 함수 안에서는 [`object_session()`](session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")을 사용하여 현재 객체에 대응하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 찾고, 이를 사용하여 쿼리를 내보냅니다:

```python
from sqlalchemy.orm import object_session
from sqlalchemy import select, func

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    firstname = mapped_column(String(50))
    lastname = mapped_column(String(50))

    @property
    def address_count(self):
        return object_session(self).scalar(
            select(func.count(Address.id)).where(Address.user_id == self.id)
        )
```

일반 디스크립터 방식은 최후의 수단으로 유용하지만, 접근할 때마다 SQL 쿼리를 내보내야 하므로 보통은 하이브리드 방식과 열 프로퍼티 방식보다 성능이 떨어집니다.

## 매핑된 어트리뷰트로서의 쿼리 시점 SQL 표현식

매핑된 클래스에 고정된 SQL 표현식을 구성할 수 있는 것 외에도, SQLAlchemy ORM에는 쿼리 시점에 설정한 임의의 SQL 표현식의 결과를 상태의 일부로 하여 객체를 로드하는 기능이 있습니다. 이 동작은 [`query_expression()`](queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")을 사용하여 ORM 매핑된 어트리뷰트를 구성한 다음 쿼리 시점에 [`with_expression()`](queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 로더 옵션을 사용하여 이용할 수 있습니다. 매핑과 사용 예는 [임의의 SQL 표현식을 객체에 로드하기](queryguide/columns.md#orm-queryguide-with-expression) 섹션을 참고하세요.
