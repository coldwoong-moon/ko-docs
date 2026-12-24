<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/ormconfiguration.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 구성

- [기본 키가 없는 테이블을 매핑하려면 어떻게 하나요?](#how-do-i-map-a-table-that-has-no-primary-key)
- [Python 예약어 등에 해당하는 Column을 구성하려면 어떻게 하나요?](#how-do-i-configure-a-column-that-is-a-python-reserved-word-or-similar)
- [매핑된 클래스가 주어졌을 때 모든 열, 관계, 매핑된 어트리뷰트 등의 목록을 얻으려면 어떻게 하나요?](#how-do-i-get-a-list-of-all-columns-relationships-mapped-attributes-etc-given-a-mapped-class)
- [“Implicitly combining column X under attribute Y”에 관한 경고나 오류가 발생합니다](#i-m-getting-a-warning-or-error-about-implicitly-combining-column-x-under-attribute-y)
- [선언적 방식을 사용하면서 `and_()`나 `or_()`로 primaryjoin/secondaryjoin을 설정했는데, 외래 키에 관한 오류 메시지가 나옵니다.](#i-m-using-declarative-and-setting-primaryjoin-secondaryjoin-using-an-and-or-or-and-i-am-getting-an-error-message-about-foreign-keys)
- [`ORDER BY`를 `LIMIT`과 함께(특히 `subqueryload()`와 함께) 사용할 것을 권장하는 이유는 무엇인가요?](#why-is-order-by-recommended-with-limit-especially-with-subqueryload)
- [`default`, `default_factory`, `insert_default`는 무엇이며 어떤 것을 사용해야 하나요?](#what-are-default-default-factory-and-insert-default-and-what-should-i-use)

  - [1부 - 데이터클래스를 사용하지 않는 고전적 SQLAlchemy](#part-one-classic-sqlalchemy-that-is-not-using-dataclasses)
  - [2부 - MappedAsDataclass로 데이터클래스 지원 사용하기](#part-two-using-dataclasses-support-with-mappedasdataclass)

## 기본 키가 없는 테이블을 매핑하려면 어떻게 하나요?

SQLAlchemy ORM이 특정 테이블에 매핑하려면 기본 키 열로 표시된 열이 적어도 하나 필요합니다. 여러 열로 된, 즉 복합 기본 키도 물론 전적으로 가능합니다. 이 열이 실제로 데이터베이스에 기본 키 열로 알려져 있을 필요는 **없지만**, 그렇게 하는 것이 좋습니다. 열이 기본 키처럼 *동작*하기만 하면, 예를 들어 행에 대한 고유하고 NULL을 허용하지 않는 식별자로 동작하기만 하면 됩니다.

대부분의 ORM은 객체에 어떤 종류든 기본 키가 정의되어 있을 것을 요구합니다. 메모리의 객체가 데이터베이스 테이블에서 고유하게 식별할 수 있는 행에 대응해야 하기 때문입니다. 최소한 이렇게 해야 그 객체의 행에만 영향을 주고 다른 행에는 영향을 주지 않는 UPDATE 문과 DELETE 문의 대상으로 객체를 삼을 수 있습니다. 그러나 기본 키의 중요성은 그보다 훨씬 더 큽니다. SQLAlchemy에서 ORM 매핑된 모든 객체는 [아이덴티티 맵](../glossary.md#term-identity-map)이라는 패턴을 사용하여 언제나 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 특정 데이터베이스 행에 고유하게 연결되어 있습니다. 이 패턴은 SQLAlchemy가 사용하는 작업 단위 시스템의 중심이며, 가장 흔한(그리고 그다지 흔하지 않은) ORM 사용 패턴의 핵심이기도 합니다.

참고

여기서는 SQLAlchemy ORM에 관해서만 이야기하고 있다는 점에 유의해야 합니다. Core를 바탕으로 만들어져 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소 등만 다루는 애플리케이션에는, 어떤 식으로든 테이블에 기본 키가 있거나 연관되어 있을 필요가 **없습니다**(다만 다시 말하지만 SQL에서 모든 테이블에는 실제로 어떤 종류든 기본 키가 있어야 합니다. 특정 행을 실제로 업데이트하거나 삭제해야 할 경우가 있기 때문입니다).

거의 모든 경우 테이블에는 행을 고유하게 식별하는 하나의 열이나 일련의 열인 이른바 [후보 키](../glossary.md#term-candidate-key)가 있습니다. 테이블에 정말로 이것이 없고 실제로 완전히 중복된 행이 있다면, 테이블은 [제1정규형](https://en.wikipedia.org/wiki/First_normal_form)에 맞지 않으며 매핑할 수 없습니다. 그렇지 않다면 가장 좋은 후보 키를 이루는 열을 매퍼에 직접 적용할 수 있습니다:

```python
class SomeClass(Base):
    __table__ = some_table_with_no_pk
    __mapper_args__ = {
        "primary_key": [some_table_with_no_pk.c.uid, some_table_with_no_pk.c.bar]
    }
```

완전히 선언된 테이블 메타데이터를 사용할 때는 해당 열에 `primary_key=True` 플래그를 사용하는 것이 더 좋습니다:

```python
class SomeClass(Base):
    __tablename__ = "some_table_with_no_pk"

    uid = Column(Integer, primary_key=True)
    bar = Column(String, primary_key=True)
```

관계형 데이터베이스의 모든 테이블에는 기본 키가 있어야 합니다. 다대다 연관 테이블도 마찬가지이며, 기본 키는 두 연관 열의 복합 키가 됩니다.

```sql
CREATE TABLE my_association (
  user_id INTEGER REFERENCES user(id),
  account_id INTEGER REFERENCES account(id),
  PRIMARY KEY (user_id, account_id)
)
```

## Python 예약어 등에 해당하는 Column을 구성하려면 어떻게 하나요?

열 기반 어트리뷰트에는 매핑에서 원하는 어떤 이름이든 부여할 수 있습니다. [선언적으로 매핑된 열의 이름을 명시적으로 지정하기](../orm/declarative_tables.md#mapper-column-distinct-names)를 참고하세요.

## 매핑된 클래스가 주어졌을 때 모든 열, 관계, 매핑된 어트리뷰트 등의 목록을 얻으려면 어떻게 하나요?

이 정보는 모두 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체에서 얻을 수 있습니다.

특정 매핑된 클래스의 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 얻으려면 클래스에 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 호출합니다:

```python
from sqlalchemy import inspect

mapper = inspect(MyClass)
```

그런 다음 클래스에 관한 모든 정보에 다음과 같은 프로퍼티로 접근할 수 있습니다.

- [`Mapper.attrs`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") - 모든 매핑된 어트리뷰트의 네임스페이스입니다. 어트리뷰트 자체는 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 인스턴스이며, 해당하는 경우 매핑된 SQL 표현식이나 열로 이어질 수 있는 추가 어트리뷰트를 포함합니다.
- [`Mapper.column_attrs`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.column_attrs "sqlalchemy.orm.Mapper.column_attrs") - 열 어트리뷰트와 SQL 표현식 어트리뷰트로 제한된 매핑된 어트리뷰트 네임스페이스입니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 얻으려면 [`Mapper.columns`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.columns "sqlalchemy.orm.Mapper.columns")를 사용하는 것이 좋을 수 있습니다.
- [`Mapper.relationships`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.relationships "sqlalchemy.orm.Mapper.relationships") - 모든 [`RelationshipProperty`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty") 어트리뷰트의 네임스페이스입니다.
- [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") - 모든 매핑된 어트리뷰트와, [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property"), [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 등의 시스템을 사용하여 정의한 사용자 정의 어트리뷰트의 네임스페이스입니다.
- [`Mapper.columns`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.columns "sqlalchemy.orm.Mapper.columns") - 매핑과 연관된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 다른 이름 있는 SQL 표현식의 네임스페이스입니다.
- [`Mapper.persist_selectable`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable") - 이 매퍼가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 selectable입니다.
- [`Mapper.local_table`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.local_table "sqlalchemy.orm.Mapper.local_table") - 이 매퍼에 “국한된” [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")입니다. 상속을 사용하여 구성된 selectable에 매핑된 매퍼의 경우 [`Mapper.persist_selectable`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.persist_selectable "sqlalchemy.orm.Mapper.persist_selectable")과 다릅니다.

## “Implicitly combining column X under attribute Y”에 관한 경고나 오류가 발생합니다

이 조건은 매핑에 이름 때문에 같은 어트리뷰트 이름 아래로 매핑되는 두 열이 있지만, 이것이 의도적이라는 표시가 없는 경우를 가리킵니다. 매핑된 클래스에는 독립적인 값을 저장할 모든 어트리뷰트에 대해 명시적인 이름이 필요합니다. 두 열의 이름이 같고 구별되지 않으면 같은 어트리뷰트에 속하게 되며, 그 결과 어느 열이 어트리뷰트에 먼저 할당되었는지에 따라 한 열의 값이 다른 열로 **복사**됩니다.

이 동작은 바람직한 경우가 많으며, 상속 매핑 안에서 두 열이 외래 키 관계로 연결되어 있는 경우에는 경고 없이 허용됩니다. 경고나 예외가 발생하면 열을 이름이 다른 어트리뷰트에 할당하거나, 함께 결합하는 것을 원한다면 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하여 이를 명시적으로 나타내어 문제를 해결할 수 있습니다.

다음과 같은 예가 있다고 합시다:

```python
from sqlalchemy import Integer, Column, ForeignKey
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

class B(A):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("a.id"))
```

SQLAlchemy 버전 0.9.5부터 위의 조건이 감지되며, `A`와 `B`의 `id` 열이 같은 이름의 어트리뷰트 `id` 아래로 결합되고 있다고 경고합니다. 위에서 이는 `B` 객체의 기본 키가 항상 그 `A`의 기본 키를 그대로 비추게 된다는 뜻이므로 심각한 문제입니다.

이를 해결하는 매핑은 다음과 같습니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

class B(A):
    __tablename__ = "b"

    b_id = Column("id", Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("a.id"))
```

`A.id`와 관련된 것은 `B.a_id`인데도 `A.id`와 `B.id`가 서로를 비추기를 원한다고 합시다. [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")를 사용하여 이들을 결합할 수 있습니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

class B(A):
    __tablename__ = "b"

    # probably not what you want, but this is a demonstration
    id = column_property(Column(Integer, primary_key=True), A.id)
    a_id = Column(Integer, ForeignKey("a.id"))
```

## 선언적 방식을 사용하면서 `and_()`나 `or_()`로 primaryjoin/secondaryjoin을 설정했는데, 외래 키에 관한 오류 메시지가 나옵니다.

다음과 같이 하고 있나요?:

```python
class MyClass(Base):
    # ....

    foo = relationship(
        "Dest", primaryjoin=and_("MyClass.id==Dest.foo_id", "MyClass.foo==Dest.bar")
    )
```

이는 두 문자열 표현식의 `and_()`이며, SQLAlchemy는 여기에 어떤 매핑도 적용할 수 없습니다. 선언적 방식에서는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 인수를 문자열로 지정할 수 있으며, 이 문자열은 `eval()`을 사용하여 표현식 객체로 변환됩니다. 그러나 이는 `and_()` 표현식 안에서는 일어나지 않습니다. 이는 선언적 방식이 primaryjoin이나 다른 인수에 문자열로 전달된 것의 *전체*에만 적용하는 특수한 작업입니다:

```python
class MyClass(Base):
    # ....

    foo = relationship(
        "Dest", primaryjoin="and_(MyClass.id==Dest.foo_id, MyClass.foo==Dest.bar)"
    )
```

또는 필요한 객체를 이미 사용할 수 있다면 문자열을 건너뛰세요:

```python
class MyClass(Base):
    # ....

    foo = relationship(
        Dest, primaryjoin=and_(MyClass.id == Dest.foo_id, MyClass.foo == Dest.bar)
    )
```

같은 개념이 `foreign_keys` 같은 다른 모든 인수에도 적용됩니다:

```python
# wrong !
foo = relationship(Dest, foreign_keys=["Dest.foo_id", "Dest.bar_id"])

# correct !
foo = relationship(Dest, foreign_keys="[Dest.foo_id, Dest.bar_id]")

# also correct !
foo = relationship(Dest, foreign_keys=[Dest.foo_id, Dest.bar_id])

# if you're using columns from the class that you're inside of, just use the column objects !
class MyClass(Base):
    foo_id = Column(...)
    bar_id = Column(...)
    # ...

    foo = relationship(Dest, foreign_keys=[foo_id, bar_id])
```

## `ORDER BY`를 `LIMIT`과 함께(특히 `subqueryload()`와 함께) 사용할 것을 권장하는 이유는 무엇인가요?

행을 반환하는 SELECT 문에 ORDER BY를 사용하지 않으면, 관계형 데이터베이스는 일치한 행을 임의의 순서로 자유롭게 반환할 수 있습니다. 이 순서는 테이블 안에 있는 행의 자연스러운 순서에 대응하는 경우가 매우 많지만, 모든 데이터베이스와 모든 쿼리에서 그런 것은 아닙니다. 그 결과 `LIMIT`이나 `OFFSET`을 사용하여 행을 제한하거나, 단순히 결과의 첫 번째 행을 선택하고 나머지를 버리는 모든 쿼리는, 쿼리의 기준과 일치하는 행이 둘 이상이라고 가정할 때 어떤 결과 행이 반환되는지가 결정적이지 않습니다.

보통 자연스러운 순서로 행을 반환하는 데이터베이스에서 간단한 쿼리를 사용할 때는 이를 알아차리지 못할 수 있지만, [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")도 사용하여 관련 컬렉션을 로드하면 더 큰 문제가 되며, 의도한 대로 컬렉션을 로드하지 못할 수 있습니다.

SQLAlchemy는 별도의 쿼리를 실행하고 그 결과를 첫 번째 쿼리의 결과와 맞추는 방식으로 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")를 구현합니다. 다음과 같이 두 쿼리가 내보내지는 것을 볼 수 있습니다.

```pycon+sql
>>> session.scalars(select(User).options(subqueryload(User.addresses))).all()
-- the "main" query
SELECT users.id AS users_id
FROM users
-- the "load" query issued by subqueryload
SELECT addresses.id AS addresses_id,
       addresses.user_id AS addresses_user_id,
       anon_1.users_id AS anon_1_users_id
FROM (SELECT users.id AS users_id FROM users) AS anon_1
JOIN addresses ON anon_1.users_id = addresses.user_id
ORDER BY anon_1.users_id
```

두 번째 쿼리는 행의 원천으로 첫 번째 쿼리를 포함합니다. 내부 쿼리가 정렬 없이 `OFFSET`및/또는 `LIMIT`을 사용하면 두 쿼리가 같은 결과를 보지 못할 수 있습니다.

```pycon+sql
>>> user = session.scalars(
...     select(User).options(subqueryload(User.addresses)).limit(1)
... ).first()
-- the "main" query
SELECT users.id AS users_id
FROM users
 LIMIT 1
-- the "load" query issued by subqueryload
SELECT addresses.id AS addresses_id,
       addresses.user_id AS addresses_user_id,
       anon_1.users_id AS anon_1_users_id
FROM (SELECT users.id AS users_id FROM users LIMIT 1) AS anon_1
JOIN addresses ON anon_1.users_id = addresses.user_id
ORDER BY anon_1.users_id
```

데이터베이스의 세부 사항에 따라 두 쿼리에 대해 다음과 같은 결과를 얻을 가능성이 있습니다.

```text
-- query #1
+--------+
|users_id|
+--------+
|       1|
+--------+

-- query #2
+------------+-----------------+---------------+
|addresses_id|addresses_user_id|anon_1_users_id|
+------------+-----------------+---------------+
|           3|                2|              2|
+------------+-----------------+---------------+
|           4|                2|              2|
+------------+-----------------+---------------+
```

위에서 `user.id`가 2인 `addresses` 행은 두 개를 받고 1인 행은 하나도 받지 못합니다. 두 행을 낭비했고 컬렉션을 실제로 로드하지 못했습니다. SQL과 결과를 살펴보지 않으면 ORM은 문제가 있다는 것을 보여 주지 않으므로 이는 은밀한 오류입니다. 가지고 있는 `User`의 `addresses`에 접근하면 컬렉션에 대한 지연 로드를 내보내며, 실제로 무언가 잘못되었다는 것을 보지 못합니다.

이 문제의 해결책은 항상 결정적인 정렬 순서를 지정하여 주 쿼리가 항상 같은 행 집합을 반환하게 하는 것입니다. 이는 일반적으로 테이블의 고유 열에 대해 [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")를 사용해야 한다는 뜻입니다. 기본 키가 좋은 선택입니다:

```python
session.scalars(
    select(User).options(subqueryload(User.addresses)).order_by(User.id).limit(1)
).first()
```

[`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 즉시 로더 전략에는 같은 문제가 없다는 점에 유의하세요. 쿼리를 하나만 실행하므로 로드 쿼리가 주 쿼리와 다를 수 없기 때문입니다. 마찬가지로 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 즉시 로더 전략도 방금 로드한 기본 키 값에 컬렉션 로드를 직접 연결하므로 이 문제가 없습니다.

더 보기

[서브쿼리 즉시 로딩](../orm/queryguide/relationships.md#subquery-eager-loading)

## `default`, `default_factory`, `insert_default`는 무엇이며 어떤 것을 사용해야 하나요?

명명 규칙에 엄격한 PEP-681 데이터클래스 변환이 추가되면서 SQLAlchemy의 API에 약간의 충돌이 생겼습니다. PEP-681은 [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)에서 보여 주는 것처럼 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 경우에 관련됩니다. MappedAsDataclass를 사용하지 않는다면 해당하지 않습니다.

### 1부 - 데이터클래스를 사용하지 않는 고전적 SQLAlchemy

SQLAlchemy에서 여러 해 동안 그래 왔듯이 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하지 **않을** 때, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")(그리고 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")) 구성 요소는 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수를 지원합니다. 이는 `INSERT` 문을 내보낼 때 적용되는 Python 측 기본값을 나타냅니다(데이터베이스 스키마 정의의 일부가 되는 서버 측 기본값과 대조됩니다). 이 기본값은 문자열 같은 정적 Python 값, **또는** Python 호출 가능 함수, **또는** SQLAlchemy SQL 구성 요소 중 **무엇이든** 될 수 있습니다. [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")의 전체 문서는 [클라이언트가 호출하는 SQL 표현식](../core/defaults.md#defaults-client-invoked-sql)에 있습니다.

[`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하지 **않는** ORM 매핑에서 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")를 사용하면, 이 기본값/호출 가능 객체는 **객체를 처음 생성할 때 객체에 나타나지 않습니다**. SQLAlchemy가 객체에 대한 `INSERT` 문을 만들 때에만 적용됩니다.

매우 중요하게 유의할 점은, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")(그리고 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"))을 사용할 때 고전적인 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수를 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")라는 새 이름으로도 사용할 수 있다는 것입니다. [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 만들면서 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하지 **않는다면**, [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수와 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") 매개변수는 **같은 뜻입니다**.

### 2부 - MappedAsDataclass로 데이터클래스 지원 사용하기

버전 2.1에서 변경: 데이터클래스를 사용할 때 열 수준 기본값의 동작이 바뀌어, 올바른 INSERT 동작을 제공하는 Core 수준 열 기본값과 함께, 클래스 동작을 제공하는 클래스 수준 디스크립터를 사용하는 방식을 사용합니다. 배경 설명은 [ORM Mapped Dataclasses no longer populate implicit default, collection-based default_factory in __dict__](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-12168)을 참고하세요.

[`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를, 즉 [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)에서 사용하는 특정 형식의 매핑을 **사용할** 때는 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 키워드의 의미가 바뀝니다. 이 이름의 동작이 바뀌는 것이 이상적이지 않다는 점은 인식하고 있지만, PEP-681에서 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")가 이 의미를 가질 것을 요구하므로 대안이 없었습니다.

데이터클래스를 사용할 때 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수는 [Python Dataclasses](https://docs.python.org/3/library/dataclasses.html)에서 설명하는 방식으로 사용해야 합니다. 이는 문자열이나 숫자 같은 상수 값을 가리키며, **생성되자마자 객체에서 사용할 수 있습니다**. SQLAlchemy 2.1부터 이 값은 달리 설정되지 않았으면 디스크립터를 사용하여 전달되며, 생성자에 명시적으로 전달되지 않는 한 값이 실제로 `__dict__`에 놓이지 않습니다.

[`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")에 사용한 값은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 매개변수에도 적용됩니다. 이는 값이 명시적으로 전달되지 않은 매핑된 객체에 대한 ORM INSERT 문에도 데이터클래스 기본값으로 사용한 값이 적용되게 하기 위한 것입니다. 이 매개변수의 사용은 [`Column.insert_default`](../core/metadata.md#sqlalchemy.schema.Column.params.insert_default "sqlalchemy.schema.Column") 매개변수와 **상호 배타적**이며, 둘을 동시에 사용할 수 없다는 뜻입니다.

[`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수와 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") 매개변수는 `init=False`를 나타내는 SQLAlchemy 매핑된 데이터클래스 필드나 데이터클래스 전체에도 (둘 다가 아니라 둘 중 하나를) 사용할 수 있습니다. 이 사용법에서 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")를 사용하면 기본값은 생성된 객체에서 즉시 사용할 수 있고 INSERT 문 안에서도 사용됩니다. [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")를 사용하면 생성된 객체는 어트리뷰트 값으로 `None`을 반환하지만, 기본값은 여전히 INSERT 문에 사용됩니다.

호출 가능 객체를 사용하여 기본값을 생성하는 특정한 경우에는 상황이 조금 달라집니다. [`mapped_column.default_factory`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column") 매개변수는 클래스의 인스턴스에 대한 새 기본값을 생성하는 데 사용할 수 있는 **데이터클래스 전용** 매개변수이지만, **객체가 생성될 때에만 적용됩니다**. 즉 객체를 실제로 생성하지 않는 일반 `insert()` 문에는 **적용되지 않으므로** 호출 가능 객체를 사용하는 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")와 동등하지 **않습니다**. 이는 [작업 단위](../glossary.md#term-unit-of-work) 패턴을 사용하여, 즉 [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") / [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")과 함께 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")를 사용하여 삽입되는 객체에만 유용합니다. 호출 방식과 관계없이 INSERT 문에 적용되어야 하는 기본값에는 대신 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column")를 사용하세요.

요약 표

| 구성 요소 | 데이터클래스와 함께 동작하나요? | 데이터클래스 없이 동작하나요? | 스칼라를 받나요? | 호출 가능 객체를 받나요? | 객체에서 즉시 사용할 수 있나요? | INSERT 문에 사용되나요? |
| --- | --- | --- | --- | --- | --- | --- |
| [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") | ✔ | ✔ | ✔ | 데이터클래스가 아닐 때만 | 데이터클래스일 때만 | ✔ |
| [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") | ✔ (`default`가 없을 때만) | ✔ | ✔ | ✔ | ✖ | ✔ |
| [`mapped_column.default_factory`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column") | ✔ | ✖ | ✖ | ✔ | 데이터클래스일 때만 | ✖ (작업 단위에서만) |
