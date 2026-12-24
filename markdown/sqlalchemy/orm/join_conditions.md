<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/join_conditions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 관계의 조인 방식 구성하기

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 보통 두 테이블 사이의 외래 키 관계를 검사하여 어떤 열을 비교해야 하는지 판단하고 두 테이블 사이의 조인을 만듭니다. 이 동작을 사용자 정의해야 하는 상황은 여러 가지가 있습니다.

## 여러 조인 경로 처리하기

처리해야 하는 가장 흔한 상황 중 하나는 두 테이블 사이에 둘 이상의 외래 키 경로가 있는 경우입니다.

`Address` 클래스에 대한 외래 키가 두 개 있는 `Customer` 클래스를 생각해 보세요:

```python
from sqlalchemy import Integer, ForeignKey, String, Column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Customer(Base):
    __tablename__ = "customer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    billing_address_id = mapped_column(Integer, ForeignKey("address.id"))
    shipping_address_id = mapped_column(Integer, ForeignKey("address.id"))

    billing_address = relationship("Address")
    shipping_address = relationship("Address")

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    street = mapped_column(String)
    city = mapped_column(String)
    state = mapped_column(String)
    zip = mapped_column(String)
```

위의 매핑을 사용하려고 하면 다음 오류가 발생합니다.

```text
sqlalchemy.exc.AmbiguousForeignKeysError: Could not determine join
condition between parent/child tables on relationship
Customer.billing_address - there are multiple foreign key
paths linking the tables.  Specify the 'foreign_keys' argument,
providing a list of those columns which should be
counted as containing a foreign key reference to the parent table.
```

위의 메시지는 꽤 깁니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 반환할 수 있는 메시지는 많으며, 흔한 여러 구성 문제를 감지하도록 신중하게 만들어졌습니다. 대부분은 모호성이나 다른 누락된 정보를 해결하는 데 필요한 추가 구성을 제안합니다.

이 경우 메시지는 각각에 어떤 외래 키 열을 고려해야 하는지 지시하여 각 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 한정하라고 요구하며, 올바른 형식은 다음과 같습니다:

```python
class Customer(Base):
    __tablename__ = "customer"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)

    billing_address_id = mapped_column(Integer, ForeignKey("address.id"))
    shipping_address_id = mapped_column(Integer, ForeignKey("address.id"))

    billing_address = relationship("Address", foreign_keys=[billing_address_id])
    shipping_address = relationship("Address", foreign_keys=[shipping_address_id])
```

위에서는 `foreign_keys` 인수를 지정합니다. 이는 “외래”로 간주할 열, 다시 말해 부모 테이블을 참조하는 값을 담은 열을 나타내는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 리스트입니다. `Customer` 객체에서 `Customer.billing_address` 관계를 로드하면 `billing_address_id`에 있는 값을 사용하여 로드할 `Address`의 행을 식별합니다. 마찬가지로 `shipping_address` 관계에는 `shipping_address_id`를 사용합니다. 두 열의 연결은 영속화 중에도 역할을 합니다. 방금 삽입된 `Address` 객체의 새로 생성된 기본 키는 플러시 중에 연관된 `Customer` 객체의 적절한 외래 키 열로 복사됩니다.

선언적 방식에서 `foreign_keys`를 지정할 때는 문자열 이름을 사용할 수도 있습니다. 다만 리스트를 사용한다면 **리스트가 문자열의 일부여야 한다**는 점이 중요합니다:

```python
billing_address = relationship("Address", foreign_keys="[Customer.billing_address_id]")
```

이 특정 예에서는 필요한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 하나뿐이므로 어차피 리스트가 필요하지 않습니다:

```python
billing_address = relationship("Address", foreign_keys="Customer.billing_address_id")
```

경고

Python으로 평가할 수 있는 문자열로 전달하면 [`relationship.foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **이 문자열에 신뢰할 수 없는 입력을 전달하지 마세요**. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언적 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

## 다른 조인 조건 지정하기

조인을 구성할 때 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 기본 동작은 한쪽의 기본 키 열 값을 다른 쪽의 외래 키 참조 열 값과 같다고 비교하는 것입니다. [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 인수를 사용하면 이 기준을 원하는 대로 바꿀 수 있으며, “secondary” 테이블을 사용하는 경우에는 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 인수도 사용할 수 있습니다.

아래 예에서는 `User` 클래스와 도로 주소를 저장하는 `Address` 클래스를 사용하여, 도시가 “Boston”으로 지정된 `Address` 객체만 로드하는 `boston_addresses` 관계를 만듭니다:

```python
from sqlalchemy import Integer, ForeignKey, String, Column
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String)
    boston_addresses = relationship(
        "Address",
        primaryjoin="and_(User.id==Address.user_id, Address.city=='Boston')",
    )

class Address(Base):
    __tablename__ = "address"
    id = mapped_column(Integer, primary_key=True)
    user_id = mapped_column(Integer, ForeignKey("user.id"))

    street = mapped_column(String)
    city = mapped_column(String)
    state = mapped_column(String)
    zip = mapped_column(String)
```

이 문자열 SQL 표현식 안에서는 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 접속 구성 요소를 사용하여 조인 조건에 두 개의 별개 술어를 설정했습니다. `User.id` 열과 `Address.user_id` 열을 서로 조인하고, `Address`의 행을 `city='Boston'`으로 제한합니다. 선언적 방식을 사용할 때 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 같은 기초적인 SQL 함수는 문자열 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수가 평가되는 네임스페이스에서 자동으로 사용할 수 있습니다.

경고

Python으로 평가할 수 있는 문자열로 전달하면 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **이 문자열에 신뢰할 수 없는 입력을 전달하지 마세요**. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언적 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

[`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")에 사용하는 사용자 정의 기준은 일반적으로 SQLAlchemy가 이 관계를 로드하거나 나타내기 위해 SQL을 렌더링할 때만 의미가 있습니다. 즉 어트리뷰트별 지연 로드를 수행하기 위해 내보내는 SQL 문이나, `Select.join()` 또는 “joined”나 “subquery” 방식의 즉시 로딩처럼 쿼리 시점에 조인을 구성할 때 사용됩니다. 메모리 내 객체를 조작할 때는 `.city` 어트리뷰트의 값이 무엇이든 원하는 `Address` 객체를 `boston_addresses` 컬렉션에 넣을 수 있습니다. 객체는 어트리뷰트가 만료되고 기준이 적용되는 데이터베이스에서 다시 로드될 때까지 컬렉션에 남아 있습니다. 플러시가 일어나면 `boston_addresses` 안의 객체는 무조건 플러시되며, 각 행에 대해 기본 키 `user.id` 열의 값이 외래 키를 담는 `address.user_id` 열에 할당됩니다. 플러시 과정은 기본 키 값을 참조하는 외래 키 값으로 동기화하는 데만 관심이 있으므로 여기서 `city` 기준은 아무런 효과가 없습니다.

## 사용자 정의 외래 조건 만들기

기본 조인 조건의 또 다른 요소는 “외래”로 간주되는 열을 결정하는 방식입니다. 보통 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 일부가 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 지정하거나, 조인 조건과 관련된 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 속합니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 이 관계의 데이터를 로드하고 영속화하는 방법을 결정할 때 이 외래 키 상태를 살펴봅니다. 그러나 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 인수를 사용하면 “스키마” 수준의 외래 키가 관련되지 않는 조인 조건을 만들 수 있습니다. 이런 조인을 설정하려면 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")을 [`relationship.foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 및 [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship")와 명시적으로 결합할 수 있습니다.

아래에서 `HostEntry` 클래스는 자기 자신에 조인하며, 문자열 `content` 열을 `INET`이라는 PostgreSQL 타입인 `ip_address` 열과 비교합니다. 조인의 한쪽을 다른 쪽의 타입으로 캐스트하려면 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")를 사용해야 합니다:

```python
from sqlalchemy import cast, String, Column, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import INET

from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

class HostEntry(Base):
    __tablename__ = "host_entry"

    id = mapped_column(Integer, primary_key=True)
    ip_address = mapped_column(INET)
    content = mapped_column(String(50))

    # relationship() using explicit foreign_keys, remote_side
    parent_host = relationship(
        "HostEntry",
        primaryjoin=ip_address == cast(content, INET),
        foreign_keys=content,
        remote_side=ip_address,
    )
```

위의 관계는 다음과 같은 조인을 만듭니다.

```sql
SELECT host_entry.id, host_entry.ip_address, host_entry.content
FROM host_entry JOIN host_entry AS host_entry_1
ON host_entry_1.ip_address = CAST(host_entry.content AS INET)
```

위에 대한 대안 구문은 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 표현식 안에서 [`foreign()`](relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") 및 [`remote()`](relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote") [애너테이션](../glossary.md#term-annotations)을 인라인으로 사용하는 것입니다. 이 구문은 [`relationship.foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 및 [`relationship.remote_side`](relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship") 인수가 주어졌을 때 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 보통 조인 조건에 스스로 적용하는 애너테이션을 나타냅니다. 명시적인 조인 조건이 있을 때 이 함수를 쓰면 더 간결할 수 있으며, 해당 열이 여러 번 나오거나 복잡한 SQL 표현식 안에 있더라도 어느 열이 “외래” 또는 “원격”인지 정확히 표시하는 역할도 합니다:

```python
from sqlalchemy.orm import foreign, remote

class HostEntry(Base):
    __tablename__ = "host_entry"

    id = mapped_column(Integer, primary_key=True)
    ip_address = mapped_column(INET)
    content = mapped_column(String(50))

    # relationship() using explicit foreign() and remote() annotations
    # in lieu of separate arguments
    parent_host = relationship(
        "HostEntry",
        primaryjoin=remote(ip_address) == cast(foreign(content), INET),
    )
```

## 조인 조건에서 사용자 정의 연산자 사용하기

관계의 또 다른 사용 사례는 [`INET`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INET "sqlalchemy.dialects.postgresql.INET") 및 [`CIDR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CIDR "sqlalchemy.dialects.postgresql.CIDR") 같은 타입으로 조인할 때 쓰는 PostgreSQL의 “포함됨” 연산자 `<<`와 같은 사용자 정의 연산자를 사용하는 것입니다. 사용자 정의 불리언 연산자에는 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 함수를 사용합니다:

```python
inet_column.bool_op("<<")(cidr_column)
```

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 구성할 때 위와 같은 비교를 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")에 직접 사용할 수 있습니다:

```python
class IPA(Base):
    __tablename__ = "ip_address"

    id = mapped_column(Integer, primary_key=True)
    v4address = mapped_column(INET)

    network = relationship(
        "Network",
        primaryjoin="IPA.v4address.bool_op('<<')(foreign(Network.v4representation))",
        viewonly=True,
    )

class Network(Base):
    __tablename__ = "network"

    id = mapped_column(Integer, primary_key=True)
    v4representation = mapped_column(CIDR)
```

위에서 다음과 같은 쿼리는:

```python
select(IPA).join(IPA.network)
```

다음과 같이 렌더링됩니다.

```sql
SELECT ip_address.id AS ip_address_id, ip_address.v4address AS ip_address_v4address
FROM ip_address JOIN network ON ip_address.v4address << network.v4representation
```

## SQL 함수 기반의 사용자 정의 연산자

[`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 사용 사례의 변형은 연산자가 아니라 SQL 함수를 사용하는 경우입니다. 이 사용 사례의 대표적인 예는 PostgreSQL PostGIS 함수이지만, 이항 조건으로 해석되는 어떤 데이터베이스의 어떤 SQL 함수에도 적용될 수 있습니다. 이 사용 사례를 위해 [`FunctionElement.as_comparison()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.as_comparison "sqlalchemy.sql.functions.FunctionElement.as_comparison") 메서드는 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스에서 호출한 것과 같은 모든 SQL 함수를 수정하여, 함수가 두 표현식의 비교를 만든다는 것을 ORM에 나타낼 수 있습니다. 아래 예는 [Geoalchemy2](https://geoalchemy-2.readthedocs.io/) 라이브러리로 이를 보여 줍니다:

```python
from geoalchemy2 import Geometry
from sqlalchemy import Column, Integer, func
from sqlalchemy.orm import relationship, foreign

class Polygon(Base):
    __tablename__ = "polygon"
    id = mapped_column(Integer, primary_key=True)
    geom = mapped_column(Geometry("POLYGON", srid=4326))
    points = relationship(
        "Point",
        primaryjoin="func.ST_Contains(foreign(Polygon.geom), Point.geom).as_comparison(1, 2)",
        viewonly=True,
    )

class Point(Base):
    __tablename__ = "point"
    id = mapped_column(Integer, primary_key=True)
    geom = mapped_column(Geometry("POINT", srid=4326))
```

위에서 [`FunctionElement.as_comparison()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.as_comparison "sqlalchemy.sql.functions.FunctionElement.as_comparison")은 `func.ST_Contains()` SQL 함수가 `Polygon.geom` 표현식과 `Point.geom` 표현식을 비교함을 나타냅니다. [`foreign()`](relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") 애너테이션은 이 특정 관계에서 어느 열이 “외래 키” 역할을 맡는지 추가로 나타냅니다.

## 겹치는 외래 키

복합 외래 키를 사용하면, 외래 키 제약 조건을 통해 하나의 열이 둘 이상의 열을 참조하는 드문 상황이 생길 수 있습니다.

(솔직히 복잡한) 다음과 같은 매핑을 생각해 보세요. `Magazine` 객체를 `Writer` 객체와 `Article` 객체가 모두 참조하며, 둘 다 `magazine_id`를 포함하는 복합 기본 키 방식을 사용합니다. 그런 다음 `Article`이 `Writer`도 참조하게 하면 `Article.magazine_id`는 `Article.magazine`과 `Article.writer`라는 두 개의 개별 관계에 관여하게 됩니다:

```python
class Magazine(Base):
    __tablename__ = "magazine"

    id = mapped_column(Integer, primary_key=True)

class Article(Base):
    __tablename__ = "article"

    article_id = mapped_column(Integer)
    magazine_id = mapped_column(ForeignKey("magazine.id"))
    writer_id = mapped_column(Integer)

    magazine = relationship("Magazine")
    writer = relationship("Writer")

    __table_args__ = (
        PrimaryKeyConstraint("article_id", "magazine_id"),
        ForeignKeyConstraint(
            ["writer_id", "magazine_id"], ["writer.id", "writer.magazine_id"]
        ),
    )

class Writer(Base):
    __tablename__ = "writer"

    id = mapped_column(Integer, primary_key=True)
    magazine_id = mapped_column(ForeignKey("magazine.id"), primary_key=True)
    magazine = relationship("Magazine")
```

위의 매핑을 구성하면 다음 경고가 발생하는 것을 볼 수 있습니다.

```text
SAWarning: relationship 'Article.writer' will copy column
writer.magazine_id to column article.magazine_id,
which conflicts with relationship(s): 'Article.magazine'
(copies magazine.id to article.magazine_id). Consider applying
viewonly=True to read-only relationships, or provide a primaryjoin
condition marking writable columns with the foreign() annotation.
```

이 경고는 `Article.magazine_id`가 서로 다른 두 외래 키 제약 조건의 대상이라는 사실에서 비롯됩니다. 이 열은 소스 열로서 `Magazine.id`를 직접 참조하지만, `Writer`에 대한 복합 키의 문맥에서는 소스 열로서 `Writer.magazine_id`도 참조합니다.

[`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")를 사용하여 객체를 ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하면, ORM [플러시](../glossary.md#term-flush) 과정은 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성에 대응하는 객체 참조를 조정하고 INSERT/UPDATE/DELETE 문으로 이 상태를 데이터베이스에 전달하는 일을 맡습니다. 이 특정 예에서 `Article`을 특정 `Magazine`과 연관시킨 다음, 그 `Article`을 *다른* `Magazine`과 연관된 `Writer`와 연관시키면, 플러시 과정은 `Article.magazine_id`를 비결정적으로 덮어쓰게 되어 참조하는 잡지가 소리 없이 바뀝니다. 또한 `Article`에서 `Writer`의 연관을 해제하면 이 열에 NULL을 넣으려고 할 수도 있습니다. 경고는 ORM 플러시 과정에서 이런 상황이 발생할 수 있음을 알려 줍니다.

이를 해결하려면 다음 세 가지 특징을 모두 포함하도록 `Article`의 동작을 나누어야 합니다.

1. `Article`은 무엇보다도 `Article.magazine` 관계에 영속화된 데이터만을 바탕으로, 즉 `Magazine.id`에서 복사한 값으로 `Article.magazine_id`에 기록합니다.
2. `Article`은 `Article.writer` 관계에 영속화된 데이터를 위해 `Article.writer_id`에 기록할 수 있지만, `Writer.id` 열만 해당합니다. `Writer.magazine_id` 열은 최종적으로 `Magazine.id`에서 비롯되므로 `Article.magazine_id`에 기록해서는 안 됩니다.
3. `Article`은 `Article.writer`를 로드할 때 `Article.magazine_id`를 고려하지만, 이 관계를 위해 거기에 기록하지는 *않습니다*.

1번과 2번만 얻으려면 `Article.writer`의 “외래 키”로 `Article.writer_id`만 지정하면 됩니다:

```python
class Article(Base):
    # ...

    writer = relationship("Writer", foreign_keys="Article.writer_id")
```

그러나 이렇게 하면 `Writer`에 대해 쿼리할 때 `Article.writer`가 `Article.magazine_id`를 고려하지 않게 됩니다.

```sql
SELECT article.article_id AS article_article_id,
    article.magazine_id AS article_magazine_id,
    article.writer_id AS article_writer_id
FROM article
JOIN writer ON writer.id = article.writer_id
```

따라서 1번, 2번, 3번을 모두 얻으려면, 완전한 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")을 [`relationship.foreign_keys`](relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 인수와 결합하거나 더 간결하게 [`foreign()`](relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign")으로 애너테이션을 지정하여, 조인 조건과 기록할 열을 함께 표현합니다:

```python
class Article(Base):
    # ...

    writer = relationship(
        "Writer",
        primaryjoin="and_(Writer.id == foreign(Article.writer_id), "
        "Writer.magazine_id == Article.magazine_id)",
    )
```

## 비관계형 비교 / 구체화된 경로

경고

이 섹션에서는 실험적 기능을 자세히 설명합니다.

사용자 정의 표현식을 사용하면 일반적인 기본/외래 키 모델을 따르지 않는 독특한 조인 조건을 만들 수 있습니다. 그런 예 중 하나는 구체화된 경로(materialized path) 패턴이며, 문자열에서 겹치는 경로 토큰을 비교하여 트리 구조를 만듭니다.

[`foreign()`](relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign")과 [`remote()`](relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote")를 신중하게 사용하면 기초적인 구체화된 경로 시스템을 효과적으로 만드는 관계를 구성할 수 있습니다. 본질적으로 [`foreign()`](relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign")과 [`remote()`](relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote")가 비교 표현식의 *같은* 쪽에 있으면 관계는 “일대다”로 간주되고, *서로 다른* 쪽에 있으면 “다대일”로 간주됩니다. 여기서 사용할 비교는 컬렉션을 다루므로 “일대다”로 구성된 상태를 유지합니다:

```python
class Element(Base):
    __tablename__ = "element"

    path = mapped_column(String, primary_key=True)

    descendants = relationship(
        "Element",
        primaryjoin=remote(foreign(path)).like(path.concat("/%")),
        viewonly=True,
        order_by=path,
    )
```

위에서 path 어트리뷰트가 `"/foo/bar2"`인 `Element` 객체가 주어지면, `Element.descendants`의 로드는 다음과 같은 모습이 되어야 합니다.

```sql
SELECT element.path AS element_path
FROM element
WHERE element.path LIKE ('/foo/bar2' || '/%') ORDER BY element.path
```

## 자기 참조 다대다 관계

더 보기

이 섹션에서는 [인접 목록 관계](self_referential.md#self-referential)에 문서화된 “인접 목록” 패턴의 두 테이블 변형을 설명합니다. 하위 섹션 [자기 참조 쿼리 전략](self_referential.md#self-referential-query)와 [자기 참조 즉시 로딩 구성하기](self_referential.md#self-referential-eager-loading)의 자기 참조 쿼리 패턴도 꼭 살펴보세요. 이 패턴은 여기서 설명하는 매핑 패턴에도 똑같이 적용됩니다.

다대다 관계는 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 중 하나 또는 둘 다로 사용자 정의할 수 있습니다. 후자는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수를 사용하여 다대다 참조를 지정하는 관계에서 의미가 있습니다. [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship")을 사용하는 흔한 상황은 아래와 같이 클래스에서 자기 자신으로의 다대다 관계를 설정하는 경우입니다:

```python
from typing import List

from sqlalchemy import Integer, ForeignKey, Column, Table
from sqlalchemy.orm import DeclarativeBase, Mapped
from sqlalchemy.orm import mapped_column, relationship

class Base(DeclarativeBase):
    pass

node_to_node = Table(
    "node_to_node",
    Base.metadata,
    Column("left_node_id", Integer, ForeignKey("node.id"), primary_key=True),
    Column("right_node_id", Integer, ForeignKey("node.id"), primary_key=True),
)

class Node(Base):
    __tablename__ = "node"
    id: Mapped[int] = mapped_column(primary_key=True)
    label: Mapped[str]
    right_nodes: Mapped[List["Node"]] = relationship(
        "Node",
        secondary=node_to_node,
        primaryjoin=id == node_to_node.c.left_node_id,
        secondaryjoin=id == node_to_node.c.right_node_id,
        back_populates="left_nodes",
    )
    left_nodes: Mapped[List["Node"]] = relationship(
        "Node",
        secondary=node_to_node,
        primaryjoin=id == node_to_node.c.right_node_id,
        secondaryjoin=id == node_to_node.c.left_node_id,
        back_populates="right_nodes",
    )
```

위에서 SQLAlchemy는 `right_nodes` 관계와 `left_nodes` 관계에서 어떤 열이 어떤 열과 연결되어야 하는지 자동으로 알 수 없습니다. [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 인수는 연관 테이블에 조인하려는 방식을 설정합니다. 위의 선언적 형식에서는 `Node` 클래스에 해당하는 Python 블록 안에서 이 조건을 선언하므로, `id` 변수를 조인하려는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체로 직접 사용할 수 있습니다.

또는 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 인수를 문자열로 정의할 수 있습니다. 이는 구성에서 `Node.id` 열 객체를 아직 사용할 수 없거나 `node_to_node` 테이블을 아직 사용할 수 없는 경우에 적합합니다. 선언적 문자열에서 일반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 참조할 때는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 있는 테이블의 문자열 이름을 사용합니다:

```python
class Node(Base):
    __tablename__ = "node"
    id = mapped_column(Integer, primary_key=True)
    label = mapped_column(String)
    right_nodes = relationship(
        "Node",
        secondary="node_to_node",
        primaryjoin="Node.id==node_to_node.c.left_node_id",
        secondaryjoin="Node.id==node_to_node.c.right_node_id",
        backref="left_nodes",
    )
```

경고

Python으로 평가할 수 있는 문자열로 전달하면 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 인수는 Python의 `eval()` 함수를 사용하여 해석됩니다. **이 문자열에 신뢰할 수 없는 입력을 전달하지 마세요**. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수의 선언적 평가에 관한 자세한 내용은 [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval)을 참고하세요.

여기서 고전적 매핑의 경우도 비슷하며, `node_to_node`를 `node.c.id`에 조인할 수 있습니다:

```python
from sqlalchemy import Integer, ForeignKey, String, Column, Table, MetaData
from sqlalchemy.orm import relationship, registry

metadata_obj = MetaData()
mapper_registry = registry()

node_to_node = Table(
    "node_to_node",
    metadata_obj,
    Column("left_node_id", Integer, ForeignKey("node.id"), primary_key=True),
    Column("right_node_id", Integer, ForeignKey("node.id"), primary_key=True),
)

node = Table(
    "node",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("label", String),
)

class Node:
    pass

mapper_registry.map_imperatively(
    Node,
    node,
    properties={
        "right_nodes": relationship(
            Node,
            secondary=node_to_node,
            primaryjoin=node.c.id == node_to_node.c.left_node_id,
            secondaryjoin=node.c.id == node_to_node.c.right_node_id,
            backref="left_nodes",
        )
    },
)
```

두 예 모두에서 [`relationship.backref`](relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 키워드가 `left_nodes` backref를 지정한다는 점에 유의하세요. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 반대 방향으로 두 번째 관계를 만들 때 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")과 [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 인수를 뒤집을 만큼 영리합니다.

더 보기

- [인접 목록 관계](self_referential.md#self-referential) - 단일 테이블 버전
- [자기 참조 쿼리 전략](self_referential.md#self-referential-query) - 자기 참조 매핑으로 쿼리하는 요령
- [자기 참조 즉시 로딩 구성하기](self_referential.md#self-referential-eager-loading) - 자기 참조 매핑의 즉시 로딩에 관한 요령

## 복합 “Secondary” 조인

참고

이 섹션에서는 SQLAlchemy가 어느 정도 지원하는 극단적인 사례를 다룹니다. 그러나 이런 문제는 가능하면 합리적인 관계형 구조 및/또는 [Python 내 어트리뷰트](mapped_attributes.md#mapper-hybrids)를 사용하여 더 간단한 방법으로 해결하는 것이 좋습니다.

두 테이블 사이에 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 만들 때, 둘을 조인하기 위해 두세 개보다 많은 테이블이 필요한 경우가 있습니다. 이는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 가능한 것의 한계를 넓히려는 영역이며, 이런 특이한 사용 사례의 최종 해결책은 SQLAlchemy 메일링 리스트에서 다듬어야 하는 경우가 많습니다.

최근 버전의 SQLAlchemy에서는 이런 경우 중 일부에서 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수를 사용하여 여러 테이블로 이루어진 복합 대상을 제공할 수 있습니다. 아래는 이러한 조인 조건의 예입니다(그대로 동작하려면 최소한 버전 0.9.2가 필요합니다):

```python
class A(Base):
    __tablename__ = "a"

    id = mapped_column(Integer, primary_key=True)
    b_id = mapped_column(ForeignKey("b.id"))

    d = relationship(
        "D",
        secondary="join(B, D, B.d_id == D.id).join(C, C.d_id == D.id)",
        primaryjoin="and_(A.b_id == B.id, A.id == C.a_id)",
        secondaryjoin="D.id == B.d_id",
        uselist=False,
        viewonly=True,
    )

class B(Base):
    __tablename__ = "b"

    id = mapped_column(Integer, primary_key=True)
    d_id = mapped_column(ForeignKey("d.id"))

class C(Base):
    __tablename__ = "c"

    id = mapped_column(Integer, primary_key=True)
    a_id = mapped_column(ForeignKey("a.id"))
    d_id = mapped_column(ForeignKey("d.id"))

class D(Base):
    __tablename__ = "d"

    id = mapped_column(Integer, primary_key=True)
```

위의 예에서는 이름이 지정된 테이블 `a`, `b`, `c`, `d`를 직접 참조하는 선언적 스타일로 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship"), [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship"), [`relationship.secondaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 세 가지를 모두 제공합니다. `A`에서 `D`로의 쿼리는 다음과 같습니다.

```python+sql
sess.scalars(select(A).join(A.d)).all()

SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a JOIN (
    b AS b_1 JOIN d AS d_1 ON b_1.d_id = d_1.id
        JOIN c AS c_1 ON c_1.d_id = d_1.id)
    ON a.b_id = b_1.id AND a.id = c_1.a_id JOIN d ON d.id = b_1.d_id
```

위의 예에서는 여러 테이블을 “secondary” 컨테이너에 넣을 수 있다는 점을 활용하여, 많은 테이블에 걸쳐 조인하면서도 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 입장에서는 “왼쪽”과 “오른쪽”에 모두 테이블이 “하나”뿐이도록 “단순”하게 유지합니다. 복잡성은 가운데에만 남습니다.

경고

위와 같은 관계는 보통 [`relationship.viewonly`](relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")를 사용하여 `viewonly=True`로 표시하며, 읽기 전용으로 간주해야 합니다. 때로는 위와 같은 관계를 쓰기 가능하게 만드는 방법도 있지만, 일반적으로 복잡하고 오류가 발생하기 쉽습니다.

더 보기

[viewonly 관계 매개변수 사용에 관한 참고 사항](#relationship-viewonly-notes)

## 별칭 클래스에 대한 관계

앞 섹션에서는 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")를 사용하여 조인 조건 안에 추가 테이블을 넣는 기법을 보여 주었습니다. 그런데 이 기법으로도 충분하지 않은 복잡한 조인 사례가 하나 있습니다. `A`에서 `B`로 조인하면서 그 사이에 `C`, `D` 등을 몇 개든 활용하는데, `A`와 `B` 사이에도 *직접적인* 조인 조건이 있는 경우입니다. 이 경우 중간 테이블에 특별한 처리가 필요할 수 있으므로 복잡한 [`relationship.primaryjoin`](relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건만으로는 `A`에서 `B`로의 조인을 표현하기 어려울 수 있습니다. 또한 `A->secondary->B` 패턴은 `A`와 `B` 사이의 직접 참조를 지원하지 않으므로 [`relationship.secondary`](relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 객체로도 표현할 수 없습니다. 이런 **극도로 고급인** 사례가 생기면 관계의 대상이 되는 두 번째 매핑을 만드는 방법을 쓸 수 있습니다. 바로 이때 [`AliasedClass`](queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 사용하여 이 조인에 필요한 모든 추가 테이블을 포함하는 클래스에 대한 매핑을 만듭니다. 이 매퍼를 클래스의 “대안” 매핑으로 만들기 위해 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수로 새 구성 요소를 만든 다음, 이 객체가 일반적인 매핑된 클래스인 것처럼 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용합니다.

아래는 `A`에서 `B`로의 단순한 조인이 있는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 보여 주지만, primaryjoin 조건은 두 개의 추가 엔티티 `C`와 `D`로 보강되어 있습니다. 이 엔티티에도 `A`와 `B` 양쪽의 행과 동시에 맞아떨어지는 행이 있어야 합니다:

```python
class A(Base):
    __tablename__ = "a"

    id = mapped_column(Integer, primary_key=True)
    b_id = mapped_column(ForeignKey("b.id"))

class B(Base):
    __tablename__ = "b"

    id = mapped_column(Integer, primary_key=True)

class C(Base):
    __tablename__ = "c"

    id = mapped_column(Integer, primary_key=True)
    a_id = mapped_column(ForeignKey("a.id"))

    some_c_value = mapped_column(String)

class D(Base):
    __tablename__ = "d"

    id = mapped_column(Integer, primary_key=True)
    c_id = mapped_column(ForeignKey("c.id"))
    b_id = mapped_column(ForeignKey("b.id"))

    some_d_value = mapped_column(String)

# 1. set up the join() as a variable, so we can refer
# to it in the mapping multiple times.
j = join(B, D, D.b_id == B.id).join(C, C.id == D.c_id)

# 2. Create an AliasedClass to B
B_viacd = aliased(B, j, flat=True)

A.b = relationship(B_viacd, primaryjoin=A.b_id == j.c.b_id)
```

위의 매핑을 사용하면 단순한 조인은 다음과 같습니다.

```python+sql
sess.scalars(select(A).join(A.b)).all()

SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a JOIN (b JOIN d ON d.b_id = b.id JOIN c ON c.id = d.c_id) ON a.b_id = b.id
```

### AliasedClass 매핑을 타입 지정과 통합하고 이른 매퍼 구성 피하기

매핑된 클래스에 대해 [`aliased()`](queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 만들면 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 단계가 강제로 진행되어, 현재의 모든 클래스와 그 관계가 해석됩니다. 현재 매핑에 필요한 관련 없는 매핑된 클래스가 아직 선언되지 않았거나, 관계의 구성 자체가 아직 선언되지 않은 클래스에 접근해야 하는 경우 문제가 될 수 있습니다. 또한 SQLAlchemy의 선언적 패턴은 관계를 미리 선언할 때 Python 타입 지정과 가장 효과적으로 동작합니다.

이러한 문제에 대응하도록 관계의 구성을 정리하려면 [`MapperEvents.before_mapper_configured()`](events.md#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 같은 구성 수준 이벤트 훅을 사용할 수 있습니다. 이 훅은 모든 매핑이 구성될 준비가 되었을 때만 구성 코드를 호출합니다:

```python
from sqlalchemy import event

class A(Base):
    __tablename__ = "a"

    id = mapped_column(Integer, primary_key=True)
    b_id = mapped_column(ForeignKey("b.id"))

@event.listens_for(A, "before_mapper_configured")
def _configure_ab_relationship(mapper, cls):
    # do the above configuration in a configuration hook

    j = join(B, D, D.b_id == B.id).join(C, C.id == D.c_id)
    B_viacd = aliased(B, j, flat=True)
    A.b = relationship(B_viacd, primaryjoin=A.b_id == j.c.b_id)
```

위에서 `_configure_ab_relationship()` 함수는 완전히 구성된 버전의 `A`가 요청될 때만 호출되며, 이 시점에는 `B`, `D`, `C` 클래스를 사용할 수 있습니다.

인라인 타입 지정과 통합되는 방식으로는, 비슷한 기법을 사용하여 별칭 클래스에 대한 “싱글턴” 생성 패턴을 효과적으로 만들 수 있습니다. 별칭 클래스는 전역 변수로 늦게 초기화되며, 관계에서 인라인으로 사용할 수 있습니다:

```python
from typing import Any

B_viacd: Any = None
b_viacd_join: Any = None

class A(Base):
    __tablename__ = "a"

    id: Mapped[int] = mapped_column(primary_key=True)
    b_id: Mapped[int] = mapped_column(ForeignKey("b.id"))

    # 1. the relationship can be declared using lambdas, allowing it to resolve
    #    to targets that are late-configured
    b: Mapped[B] = relationship(
        lambda: B_viacd, primaryjoin=lambda: A.b_id == b_viacd_join.c.b_id
    )

# 2. configure the targets of the relationship using a before_mapper_configured
#    hook.
@event.listens_for(A, "before_mapper_configured")
def _configure_ab_relationship(mapper, cls):
    # 3. set up the join() and AliasedClass as globals from within
    #    the configuration hook.

    global B_viacd, b_viacd_join

    b_viacd_join = join(B, D, D.b_id == B.id).join(C, C.id == D.c_id)
    B_viacd = aliased(B, b_viacd_join, flat=True)
```

### 쿼리에서 AliasedClass 대상 사용하기

앞의 예에서 `A.b` 관계는 `B` 클래스를 직접 가리키는 것이 **아니라** `B_viacd` 엔티티를 대상으로 참조합니다. `A.b` 관계와 관련된 기준을 추가하려면 보통 `B`를 사용하는 대신 `B_viacd`를 직접 참조해야 하며, `A.b`의 대상 엔티티를 별칭이나 서브쿼리로 변환하려는 경우에 특히 그렇습니다. 아래는 조인 대신 서브쿼리를 사용한 같은 관계를 보여 줍니다:

```python
subq = select(B).join(D, D.b_id == B.id).join(C, C.id == D.c_id).subquery()

B_viacd_subquery = aliased(B, subq)

A.b = relationship(B_viacd_subquery, primaryjoin=A.b_id == subq.c.id)
```

위의 `A.b` 관계를 사용하는 쿼리는 서브쿼리를 렌더링합니다.

```python+sql
sess.scalars(select(A).join(A.b)).all()

SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a JOIN (SELECT b.id AS id, b.some_b_column AS some_b_column
FROM b JOIN d ON d.b_id = b.id JOIN c ON c.id = d.c_id) AS anon_1 ON a.b_id = anon_1.id
```

`A.b` 조인을 바탕으로 기준을 추가하려면 `B`를 직접 사용하지 않고 `B_viacd_subquery`를 기준으로 해야 합니다.

```python+sql
sess.scalars(
    select(A)
    .join(A.b)
    .where(B_viacd_subquery.some_b_column == "some b")
    .order_by(B_viacd_subquery.id)
).all()

SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a JOIN (SELECT b.id AS id, b.some_b_column AS some_b_column
FROM b JOIN d ON d.b_id = b.id JOIN c ON c.id = d.c_id) AS anon_1 ON a.b_id = anon_1.id
WHERE anon_1.some_b_column = ? ORDER BY anon_1.id
```

## 윈도 함수를 사용하는 행 제한 관계

[`AliasedClass`](queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체에 대한 관계의 또 다른 흥미로운 사용 사례는 관계가 어떤 형태로든 특수한 SELECT에 조인해야 하는 상황입니다. 한 가지 예는 관계에서 반환할 행의 수를 제한하는 것처럼 윈도 함수를 사용하려는 경우입니다. 아래 예는 각 컬렉션에서 처음 열 개의 항목을 로드하는 비기본 매퍼 관계를 보여 줍니다:

```python
class A(Base):
    __tablename__ = "a"

    id = mapped_column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "b"
    id = mapped_column(Integer, primary_key=True)
    a_id = mapped_column(ForeignKey("a.id"))

partition = select(
    B, func.row_number().over(order_by=B.id, partition_by=B.a_id).label("index")
).alias()

partitioned_b = aliased(B, partition)

A.partitioned_bs = relationship(
    partitioned_b, primaryjoin=and_(partitioned_b.a_id == A.id, partition.c.index < 10)
)
```

위의 `partitioned_bs` 관계는 [`selectinload()`](queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 대부분의 로더 전략과 함께 사용할 수 있습니다:

```python
for a1 in session.scalars(select(A).options(selectinload(A.partitioned_bs))):
    print(a1.partitioned_bs)  # <-- will be no more than ten objects
```

위에서 “selectinload” 쿼리는 다음과 같습니다.

```sql
SELECT
    a_1.id AS a_1_id, anon_1.id AS anon_1_id, anon_1.a_id AS anon_1_a_id,
    anon_1.data AS anon_1_data, anon_1.index AS anon_1_index
FROM a AS a_1
JOIN (
    SELECT b.id AS id, b.a_id AS a_id, b.data AS data,
    row_number() OVER (PARTITION BY b.a_id ORDER BY b.id) AS index
    FROM b) AS anon_1
ON anon_1.a_id = a_1.id AND anon_1.index < %(index_1)s
WHERE a_1.id IN ( ... primary key collection ...)
ORDER BY a_1.id
```

위에서는 “a”의 일치하는 각 기본 키에 대해 “b.id” 순으로 정렬된 처음 열 개의 “bs”를 얻습니다. “a_id”로 분할하므로 각 “행 번호”는 부모 “a_id”에 국한됩니다.

이런 매핑에는 영속화 작업이나 “A”별 전체 “B” 객체 집합이 필요한 경우를 위해, 보통 “A”에서 “B”로 가는 “일반” 관계도 함께 포함합니다.

## 쿼리를 사용하는 프로퍼티 만들기

매우 야심 찬 사용자 정의 조인 조건은 직접 영속화하지 못할 수 있고, 경우에 따라 올바르게 로드되지도 않을 수 있습니다. 영속화 부분을 제외하려면 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 [`relationship.viewonly`](relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그를 사용하여 읽기 전용 어트리뷰트로 설정하세요(컬렉션에 기록한 데이터는 flush()에서 무시됩니다). 그러나 극단적인 경우에는 다음과 같이 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 함께 일반 Python 프로퍼티를 사용하는 것을 고려하세요.

```python
class User(Base):
    __tablename__ = "user"
    id = mapped_column(Integer, primary_key=True)

    @property
    def addresses(self):
        # query using any kind of filter() criteria
        return (
            object_session(self)
            .query(Address)
            .filter(Address.user_id == self.id)
            .filter(...)
            .all()
        )
```

다른 경우에는 기존의 Python 내 데이터를 활용하도록 디스크립터를 만들 수 있습니다. 특수한 Python 어트리뷰트에 관한 더 일반적인 설명은 [디스크립터와 하이브리드 사용하기](mapped_attributes.md#mapper-hybrids) 섹션을 참고하세요.

더 보기

[디스크립터와 하이브리드 사용하기](mapped_attributes.md#mapper-hybrids)

## viewonly 관계 매개변수 사용에 관한 참고 사항

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에 [`relationship.viewonly`](relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 매개변수를 적용하면, 이 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")은 ORM [작업 단위](../glossary.md#term-unit-of-work) 작업에 전혀 참여하지 않으며, 어트리뷰트가 나타내는 컬렉션의 Python 내 변경에 참여하는 것도 예상하지 않음을 나타냅니다. 즉 viewonly 관계가 리스트나 집합 같은 변경 가능한 Python 컬렉션을 참조할 수 있지만, 매핑된 인스턴스에 있는 그 리스트나 집합을 변경해도 ORM 플러시 과정에는 **아무런 효과가 없습니다**.

이 상황을 살펴보기 위해 다음 매핑을 생각해 보세요:

```python
from __future__ import annotations

import datetime

from sqlalchemy import and_
from sqlalchemy import ForeignKey
from sqlalchemy import func
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str | None]

    all_tasks: Mapped[list[Task]] = relationship()

    current_week_tasks: Mapped[list[Task]] = relationship(
        primaryjoin=lambda: and_(
            User.id == Task.user_account_id,
            # this expression works on PostgreSQL but may not be supported
            # by other database engines
            Task.task_date >= func.now() - datetime.timedelta(days=7),
        ),
        viewonly=True,
    )

class Task(Base):
    __tablename__ = "task"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_account_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    description: Mapped[str | None]
    task_date: Mapped[datetime.datetime] = mapped_column(server_default=func.now())

    user: Mapped[User] = relationship(back_populates="current_week_tasks")
```

다음 섹션에서는 이 구성의 여러 측면을 설명합니다.

### backref를 포함한 Python 내 변경은 viewonly=True에 적합하지 않습니다

위의 매핑은 `User.current_week_tasks` viewonly 관계를 `Task.user` 어트리뷰트의 [backref](../glossary.md#term-backref) 대상으로 지정합니다. 현재 SQLAlchemy의 ORM 구성 과정은 이를 지적하지 않지만, 이는 구성 오류입니다. `Task`의 `.user` 어트리뷰트를 변경해도 `.current_week_tasks` 어트리뷰트에는 영향을 주지 않습니다:

```python
>>> u1 = User()
>>> t1 = Task(task_date=datetime.datetime.now())
>>> t1.user = u1
>>> u1.current_week_tasks
[]
```

여기서 [`relationship.sync_backrefs`](relationship_api.md#sqlalchemy.orm.relationship.params.sync_backrefs "sqlalchemy.orm.relationship")라는 다른 매개변수를 켜면 이 경우 `.current_week_tasks`가 변경되도록 할 수 있습니다. 그러나 viewonly 관계에서는 이를 모범 사례로 보지 않으며, viewonly 관계에 Python 내 변경을 의존해서는 안 됩니다.

이 매핑에서 `User.all_tasks`와 `Task.user` 사이에는 backref를 구성할 수 있습니다. 둘 다 viewonly가 아니며 정상적으로 동기화되기 때문입니다.

viewonly 관계에서 backref 변경이 비활성화되는 문제 외에도, Python에서 `User.all_tasks` 컬렉션을 단순히 변경하는 것 역시 변경 사항이 데이터베이스로 플러시될 때까지 `User.current_week_tasks` 컬렉션에 반영되지 않습니다.

전반적으로 사용자 정의 컬렉션이 Python 내 변경에 즉시 반응해야 하는 사용 사례에는 일반적으로 viewonly 관계가 적합하지 않습니다. 더 나은 방법은 SQLAlchemy의 [하이브리드 어트리뷰트](extensions/hybrid.md#hybrids-toplevel) 기능을 사용하거나, 인스턴스에서만 사용하는 경우 Python `@property`를 사용하여 현재 Python 인스턴스를 기준으로 생성되는 사용자 정의 컬렉션을 구현하는 것입니다. 예제를 이런 방식으로 바꾸기 위해, `Task.user`의 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수가 `User.all_tasks`를 참조하도록 고친 다음, 바로 옆의 `User.all_tasks` 컬렉션을 기준으로 결과를 제공하는 간단한 `@property`를 보여 줍니다:

```python
class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str | None]

    all_tasks: Mapped[list[Task]] = relationship(back_populates="user")

    @property
    def current_week_tasks(self) -> list[Task]:
        past_seven_days = datetime.datetime.now() - datetime.timedelta(days=7)
        return [t for t in self.all_tasks if t.task_date >= past_seven_days]

class Task(Base):
    __tablename__ = "task"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_account_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    description: Mapped[str | None]
    task_date: Mapped[datetime.datetime] = mapped_column(server_default=func.now())

    user: Mapped[User] = relationship(back_populates="all_tasks")
```

매번 즉석에서 계산되는 Python 내 컬렉션을 사용하면, 데이터베이스를 전혀 사용하지 않고도 언제나 올바른 답을 얻는 것이 보장됩니다:

```python
>>> u1 = User()
>>> t1 = Task(task_date=datetime.datetime.now())
>>> t1.user = u1
>>> u1.current_week_tasks
[<__main__.Task object at 0x7f3d699523c0>]
```

### viewonly=True 컬렉션 / 어트리뷰트는 만료될 때까지 다시 쿼리되지 않습니다

원래의 viewonly 어트리뷰트로 계속하면, [영속(persistent)](../glossary.md#term-persistent) 객체의 `User.all_tasks` 컬렉션을 실제로 변경한 경우 viewonly 컬렉션은 **두 가지** 일이 일어난 후에야 이 변경의 최종 결과를 보여 줄 수 있습니다. 첫째는 `User.all_tasks`에 대한 변경이 [플러시되어](../glossary.md#term-flushed) 적어도 로컬 트랜잭션의 범위 안에서 데이터베이스에 새 데이터가 존재하는 것입니다. 둘째는 `User.current_week_tasks` 어트리뷰트가 [만료되고](../glossary.md#term-expired) 데이터베이스에 대한 새 SQL 쿼리로 다시 로드되는 것입니다.

이 요구 사항을 지원하는 가장 간단한 흐름은 **처음부터 주로 읽기 전용인 작업에서만 viewonly 관계를 사용하는** 것입니다. 아래와 같이 데이터베이스에서 `User`를 새로 가져오면 컬렉션은 최신 상태입니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     print(u1.current_week_tasks)
[<__main__.Task object at 0x7f8711b906b0>]
```

`u1.all_tasks`를 수정할 때 이 변경이 `u1.current_week_tasks` viewonly 관계에 반영되는 것을 보려면, 변경 사항을 플러시하고 `u1.current_week_tasks` 어트리뷰트를 만료시켜 다음에 접근할 때 [지연 로드](../glossary.md#term-lazy-load)되게 해야 합니다. 가장 간단한 방법은 [`Session.expire_on_commit`](session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 매개변수를 기본값인 `True`로 유지한 채 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 사용하는 것입니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     u1.all_tasks.append(Task(task_date=datetime.datetime.now()))
...     sess.commit()
...     print(u1.current_week_tasks)
[<__main__.Task object at 0x7f8711b90ec0>, <__main__.Task object at 0x7f8711b90a10>]
```

위에서 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출은 `u1.all_tasks`에 대한 변경을 데이터베이스로 플러시한 다음 모든 객체를 만료시켰습니다. 따라서 `u1.current_week_tasks`에 접근했을 때 [지연 로드](../glossary.md#term-lazy-load)가 일어나 데이터베이스에서 이 어트리뷰트의 내용을 새로 가져왔습니다.

실제로 트랜잭션을 커밋하지 않고 작업을 가로채려면 먼저 어트리뷰트를 명시적으로 [만료](../glossary.md#term-expired)시켜야 합니다. 이를 수행하는 단순한 방법은 직접 호출하는 것입니다. 아래 예에서 [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")는 대기 중인 변경 사항을 데이터베이스로 보내고, 이어서 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")로 `u1.current_week_tasks` 컬렉션을 만료시켜 다음에 접근할 때 다시 가져오게 합니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     u1.all_tasks.append(Task(task_date=datetime.datetime.now()))
...     sess.flush()
...     sess.expire(u1, ["current_week_tasks"])
...     print(u1.current_week_tasks)
[<__main__.Task object at 0x7fd95a4c8c50>, <__main__.Task object at 0x7fd95a4c8c80>]
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Session.autoflush`](session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session")를 기본값인 `True`로 유지한다고 가정하면 사실 [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 호출은 생략할 수 있습니다. 만료된 `current_week_tasks` 어트리뷰트는 만료 후 접근할 때 autoflush를 일으키기 때문입니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     u1.all_tasks.append(Task(task_date=datetime.datetime.now()))
...     sess.expire(u1, ["current_week_tasks"])
...     print(u1.current_week_tasks)  # triggers autoflush before querying
[<__main__.Task object at 0x7fd95a4c8c50>, <__main__.Task object at 0x7fd95a4c8c80>]
```

위의 방식을 더 정교하게 확장하면, [이벤트 훅](../core/event.md#event-toplevel)을 사용하여 관련 `User.all_tasks` 컬렉션이 변경될 때 프로그래밍 방식으로 만료를 적용할 수 있습니다. 이는 **고급 기법**이므로, `@property` 같은 더 단순한 구조나 읽기 전용 사용 사례를 고수하는 방법을 먼저 검토해야 합니다. 이 간단한 예에서는 다음과 같이 구성합니다:

```python
from sqlalchemy import event, inspect

@event.listens_for(User.all_tasks, "append")
@event.listens_for(User.all_tasks, "remove")
@event.listens_for(User.all_tasks, "bulk_replace")
def _expire_User_current_week_tasks(target, value, initiator):
    inspect(target).session.expire(target, ["current_week_tasks"])
```

위의 훅을 사용하면 변경 작업이 가로채어져 `User.current_week_tasks` 컬렉션이 자동으로 만료됩니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     u1.all_tasks.append(Task(task_date=datetime.datetime.now()))
...     print(u1.current_week_tasks)
[<__main__.Task object at 0x7f66d093ccb0>, <__main__.Task object at 0x7f66d093cce0>]
```

위에서 사용한 [`AttributeEvents`](events.md#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") 이벤트 훅은 backref 변경으로도 실행되므로, 위의 훅을 사용하면 `Task.user`에 대한 변경도 가로채어집니다:

```python
>>> with Session(e) as sess:
...     u1 = sess.scalar(select(User).where(User.id == 1))
...     t1 = Task(task_date=datetime.datetime.now())
...     t1.user = u1
...     sess.add(t1)
...     print(u1.current_week_tasks)
[<__main__.Task object at 0x7f3b0c070d10>, <__main__.Task object at 0x7f3b0c057d10>]
```
