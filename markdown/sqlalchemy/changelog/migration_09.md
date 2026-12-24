<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_09.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.9의 새로운 기능

이 문서에 관하여

이 문서는 2013년 5월 현재 유지 보수 릴리스가 진행 중인 SQLAlchemy 0.8 버전과, 2013년 12월 30일에 첫 프로덕션 릴리스가 나온 SQLAlchemy 0.9 버전 사이의 변경 사항을 설명합니다.

문서 최종 업데이트: 2015년 6월 10일

## 소개

이 가이드는 SQLAlchemy 0.9 버전의 새로운 기능을 소개하고, SQLAlchemy 0.8 시리즈에서 0.9로 애플리케이션을 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 문서화합니다.

하위 호환되지 않을 수 있는 변경 사항은 [동작 변경 - ORM](#behavioral-changes-orm-09) 및 [동작 변경 - 코어](#behavioral-changes-core-09)를 주의 깊게 검토하세요.

## 플랫폼 지원

### 이제 Python 2.6 이상을 대상으로 하며, 2to3 없이 Python 3 지원

0.9 릴리스의 첫 번째 성과는 Python 3 호환성을 위한 2to3 도구 의존성을 제거한 것입니다. 이를 더 간단하게 하기 위해, 이제 대상으로 하는 가장 낮은 Python 릴리스는 Python 3과의 폭넓은 상호 호환성을 갖춘 2.6입니다. 이제 모든 SQLAlchemy 모듈과 단위 테스트는 3.1 및 3.2 인터프리터를 포함하여 2.6 이상의 모든 Python 인터프리터에서 똑같이 잘 해석됩니다.

[#2671](https://www.sqlalchemy.org/trac/ticket/2671)

### Python 3에서 C 확장 지원

C 확장이 Python 3을 지원하도록 이식되었으며, 이제 Python 2와 Python 3 환경 모두에서 빌드됩니다.

[#2161](https://www.sqlalchemy.org/trac/ticket/2161)

## 동작 변경 - ORM

### 이제 어트리뷰트별로 조회할 때 복합 어트리뷰트가 객체 형태로 반환됨

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 복합 어트리뷰트와 함께 사용하면, 이제 개별 열로 분해되지 않고 해당 composite가 관리하는 객체 타입이 반환됩니다. [복합 열 타입](../orm/composites.md#mapper-composite)의 매핑 설정을 사용하면 다음과 같습니다:

```python
>>> session.query(Vertex.start, Vertex.end).filter(Vertex.start == Point(3, 4)).all()
[(Point(x=3, y=4), Point(x=5, y=6))]
```

이 변경은 개별 어트리뷰트가 개별 열로 펼쳐질 것을 기대하는 코드와 하위 호환되지 않습니다. 그 동작을 얻으려면 `.clauses` 접근자를 사용하세요:

```python
>>> session.query(Vertex.start.clauses, Vertex.end.clauses).filter(
...     Vertex.start == Point(3, 4)
... ).all()
[(3, 4, 5, 6)]
```

더 보기

[ORM 쿼리를 위한 열 번들](#change-2824)

[#2824](https://www.sqlalchemy.org/trac/ticket/2824)

### [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")이 더 이상 해당하는 엔티티에 절을 적용하지 않음

[`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드는 최근 버전에서 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 “선택하는(select from)” 첫 번째 대상을 제어하는 수단으로 널리 쓰이게 되었으며, 일반적으로 JOIN이 렌더링되는 방식을 제어하는 것이 목적입니다.

일반적인 `User` 매핑에 대한 다음 예제를 살펴보세요:

```python
select_stmt = select([User]).where(User.id == 7).alias()

q = (
    session.query(User)
    .join(select_stmt, User.id == select_stmt.c.id)
    .filter(User.name == "ed")
)
```

위 문은 예상대로 다음과 같은 SQL을 렌더링합니다:

```sql
SELECT "user".id AS user_id, "user".name AS user_name
FROM "user" JOIN (SELECT "user".id AS id, "user".name AS name
FROM "user"
WHERE "user".id = :id_1) AS anon_1 ON "user".id = anon_1.id
WHERE "user".name = :name_1
```

JOIN의 왼쪽과 오른쪽 요소의 순서를 뒤집고 싶다면, 문서에 따르면 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")을 사용하여 그렇게 할 수 있을 것으로 생각하게 됩니다:

```python
q = (
    session.query(User)
    .select_from(select_stmt)
    .join(User, User.id == select_stmt.c.id)
    .filter(User.name == "ed")
)
```

그러나 0.8 버전 및 이전 버전에서는 위와 같이 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")을 사용하면, `select_stmt`가 `User`와 호환되는 `user` 테이블에서 선택하므로 `User` 엔티티를 **대체하도록** 적용되었습니다:

```sql
-- SQLAlchemy 0.8 and earlier...
SELECT anon_1.id AS anon_1_id, anon_1.name AS anon_1_name
FROM (SELECT "user".id AS id, "user".name AS name
FROM "user"
WHERE "user".id = :id_1) AS anon_1 JOIN "user" ON anon_1.id = anon_1.id
WHERE anon_1.name = :name_1
```

위 문은 엉망입니다. ON 절은 `anon_1.id = anon_1.id`를 참조하고, WHERE 절도 `anon_1`로 대체되었습니다.

이 동작은 충분히 의도된 것이지만, [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")에서 널리 쓰이게 된 것과는 다른 사용 사례를 위한 것입니다. 위 동작은 이제 `Query.select_entity_from()`이라는 새 메서드로 사용할 수 있습니다. 이는 덜 사용되는 동작으로, 최신 SQLAlchemy에서는 사용자 정의된 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에서 선택하는 것과 대략 동등합니다:

```python
select_stmt = select([User]).where(User.id == 7)
user_from_stmt = aliased(User, select_stmt.alias())

q = session.query(user_from_stmt).filter(user_from_stmt.name == "ed")
```

따라서 SQLAlchemy 0.9에서는 `select_stmt`에서 선택하는 쿼리가 우리가 기대하는 SQL을 생성합니다:

```sql
-- SQLAlchemy 0.9
SELECT "user".id AS user_id, "user".name AS user_name
FROM (SELECT "user".id AS id, "user".name AS name
FROM "user"
WHERE "user".id = :id_1) AS anon_1 JOIN "user" ON "user".id = id
WHERE "user".name = :name_1
```

`Query.select_entity_from()` 메서드는 SQLAlchemy **0.8.2**에서 제공될 예정이므로, 이전 동작에 의존하는 애플리케이션은 먼저 이 메서드로 전환하고 모든 테스트가 계속 동작하는지 확인한 다음 문제없이 0.9로 업그레이드할 수 있습니다.

[#2736](https://www.sqlalchemy.org/trac/ticket/2736)

### `relationship()`의 `viewonly=True`가 이력이 적용되는 것을 막음

[`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `viewonly` 플래그는 대상 어트리뷰트에 대한 변경이 플러시 과정 안에서 어떤 효과도 갖지 못하게 하기 위해 적용됩니다. 이는 플러시 중에 해당 어트리뷰트를 고려 대상에서 제외함으로써 이루어집니다. 그러나 지금까지는 어트리뷰트에 대한 변경이 여전히 부모 객체를 “더티(dirty)”로 등록하고 잠재적인 플러시를 트리거했습니다. 변경된 점은 이제 `viewonly` 플래그가 대상 어트리뷰트에 이력이 설정되는 것도 막는다는 것입니다. backref 및 사용자 정의 이벤트 같은 어트리뷰트 이벤트는 여전히 정상적으로 동작합니다.

이 변경을 예로 들면 다음과 같습니다:

```python
from sqlalchemy import Column, Integer, ForeignKey, create_engine
from sqlalchemy.orm import backref, relationship, Session
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import inspect

Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("a.id"))
    a = relationship("A", backref=backref("bs", viewonly=True))

e = create_engine("sqlite://")
Base.metadata.create_all(e)

a = A()
b = B()

sess = Session(e)
sess.add_all([a, b])
sess.commit()

b.a = a

assert b in sess.dirty

# before 0.9.0
# assert a in sess.dirty
# assert inspect(a).attrs.bs.history.has_changes()

# after 0.9.0
assert a not in sess.dirty
assert not inspect(a).attrs.bs.history.has_changes()
```

[#2833](https://www.sqlalchemy.org/trac/ticket/2833)

### Association Proxy SQL 표현식 개선 및 수정

스칼라 관계의 스칼라 값을 참조하는 association proxy가 구현하는 `==` 및 `!=` 연산자는 이제 더 완전한 SQL 표현식을 생성합니다. 이는 `None`과 비교할 때 “연관” 행이 존재하는지 여부를 고려하기 위한 것입니다.

다음 매핑을 살펴보세요:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

    b_id = Column(Integer, ForeignKey("b.id"), primary_key=True)
    b = relationship("B")
    b_value = association_proxy("b", "value")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    value = Column(String)
```

0.8까지는 다음과 같은 쿼리가:

```python
s.query(A).filter(A.b_value == None).all()
```

다음을 만듭니다.

```sql
SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a
WHERE EXISTS (SELECT 1
FROM b
WHERE b.id = a.b_id AND b.value IS NULL)
```

0.9에서는 이제 다음을 생성합니다:

```sql
SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a
WHERE (EXISTS (SELECT 1
FROM b
WHERE b.id = a.b_id AND b.value IS NULL)) OR a.b_id IS NULL
```

차이점은 `b.value`를 검사할 뿐만 아니라 `a`가 어떤 `b` 행도 전혀 참조하지 않는지도 검사한다는 것입니다. 일부 부모 행에 연관 행이 없는 상황에서 이런 유형의 비교를 사용하는 시스템에서는 이전 버전과 다른 결과가 반환됩니다.

더 중요한 점은 `A.b_value != None`에 대해 올바른 표현식이 출력된다는 것입니다. 0.8에서는 `b`가 없는 `A` 행에 대해 이것이 `True`를 반환했습니다:

```sql
SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a
WHERE NOT (EXISTS (SELECT 1
FROM b
WHERE b.id = a.b_id AND b.value IS NULL))
```

이제 0.9에서는 검사가 재작업되어, `B.value`가 NULL이 아닌 것에 더해 A.b_id 행이 존재하는지도 보장합니다:

```sql
SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a
WHERE EXISTS (SELECT 1
FROM b
WHERE b.id = a.b_id AND b.value IS NOT NULL)
```

추가로, `has()` 연산자가 강화되어 기준 없이 스칼라 열 값에 대해서만 호출할 수 있으며, 연관 행이 존재하는지 여부를 검사하는 기준을 생성합니다:

```python
s.query(A).filter(A.b_value.has()).all()
```

출력:

```sql
SELECT a.id AS a_id, a.b_id AS a_b_id
FROM a
WHERE EXISTS (SELECT 1
FROM b
WHERE b.id = a.b_id)
```

이는 `A.b.has()`와 동등하지만, `b_value`에 대해 직접 쿼리할 수 있게 합니다.

[#2751](https://www.sqlalchemy.org/trac/ticket/2751)

### Association Proxy에서 스칼라가 없으면 None 반환

스칼라 어트리뷰트에서 스칼라로 향하는 association proxy는 이제 프록시된 객체가 존재하지 않으면 `None`을 반환합니다. 이는 SQLAlchemy에서 다대일이 없으면 None을 반환한다는 사실과 일관되므로, 프록시된 값도 그래야 합니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy import *
from sqlalchemy.orm import *
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.ext.associationproxy import association_proxy

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    b = relationship("B", uselist=False)

    bname = association_proxy("b", "name")

class B(Base):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("a.id"))
    name = Column(String)

a1 = A()

# this is how m2o's always have worked
assert a1.b is None

# but prior to 0.9, this would raise AttributeError,
# now returns None just like the proxied value.
assert a1.bname is None
```

[#2810](https://www.sqlalchemy.org/trac/ticket/2810)

### 값이 없으면 attributes.get_history()가 기본적으로 DB에서 조회함

[`get_history()`](../orm/session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history")에 관한 버그 수정으로, `passive` 플래그가 기본값인 `PASSIVE_OFF`로 남아 있는 경우 열 기반 어트리뷰트가 로드되지 않은 값을 데이터베이스에 조회할 수 있게 되었습니다. 이전에는 이 플래그가 존중되지 않았습니다. 추가로, [`AttributeState.history`](../orm/internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history") 어트리뷰트를 보완하는 새 메서드 [`AttributeState.load_history()`](../orm/internals.md#sqlalchemy.orm.AttributeState.load_history "sqlalchemy.orm.AttributeState.load_history")가 추가되었으며, 이 메서드는 로드되지 않은 어트리뷰트에 대해 로더 콜러블을 실행합니다.

이는 다음과 같이 보여 줄 수 있는 작은 변경입니다:

```python
from sqlalchemy import Column, Integer, String, create_engine, inspect
from sqlalchemy.orm import Session, attributes
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    data = Column(String)

e = create_engine("sqlite://", echo=True)
Base.metadata.create_all(e)

sess = Session(e)

a1 = A(data="a1")
sess.add(a1)
sess.commit()  # a1 is now expired

# history doesn't emit loader callables
assert inspect(a1).attrs.data.history == (None, None, None)

# in 0.8, this would fail to load the unloaded state.
assert attributes.get_history(a1, "data") == (
    (),
    [
        "a1",
    ],
    (),
)

# load_history() is now equivalent to get_history() with
# passive=PASSIVE_OFF ^ INIT_OK
assert inspect(a1).attrs.data.load_history() == (
    (),
    [
        "a1",
    ],
    (),
)
```

[#2787](https://www.sqlalchemy.org/trac/ticket/2787)

## 동작 변경 - 코어

### 타입 객체가 더 이상 무시되는 키워드 인수를 받아들이지 않음

0.8 시리즈까지는 대부분의 타입 객체가 임의의 키워드 인수를 받아들이고 조용히 무시했습니다:

```python
from sqlalchemy import Date, Integer

# storage_format argument here has no effect on any backend;
# it needs to be on the SQLite-specific type
d = Date(storage_format="%(day)02d.%(month)02d.%(year)04d")

# display_width argument here has no effect on any backend;
# it needs to be on the MySQL-specific type
i = Integer(display_width=5)
```

이는 0.8 시리즈에서 사용 중단 경고가 추가된 매우 오래된 버그였지만, 아무도 Python을 “-W” 플래그와 함께 실행하지 않기 때문에 거의 눈에 띄지 않았습니다:

```text
$ python -W always::DeprecationWarning ~/dev/sqlalchemy/test.py
/Users/classic/dev/sqlalchemy/test.py:5: SADeprecationWarning: Passing arguments to
type object constructor <class 'sqlalchemy.types.Date'> is deprecated
  d = Date(storage_format="%(day)02d.%(month)02d.%(year)04d")
/Users/classic/dev/sqlalchemy/test.py:9: SADeprecationWarning: Passing arguments to
type object constructor <class 'sqlalchemy.types.Integer'> is deprecated
  i = Integer(display_width=5)
```

0.9 시리즈부터 “모두 받는” 생성자가 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")에서 제거되었으며, 이러한 의미 없는 인수는 더 이상 받아들여지지 않습니다.

`storage_format`과 `display_width` 같은 방언별 인수를 사용하는 올바른 방법은 적절한 방언별 타입을 사용하는 것입니다:

```python
from sqlalchemy.dialects.sqlite import DATE
from sqlalchemy.dialects.mysql import INTEGER

d = DATE(storage_format="%(day)02d.%(month)02d.%(year)04d")

i = INTEGER(display_width=5)
```

방언에 구애받지 않는 타입도 필요한 경우는 어떨까요? [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드를 사용합니다:

```python
from sqlalchemy import Date, Integer
from sqlalchemy.dialects.sqlite import DATE
from sqlalchemy.dialects.mysql import INTEGER

d = Date().with_variant(
    DATE(storage_format="%(day)02d.%(month)02d.%(year)04d"), "sqlite"
)

i = Integer().with_variant(INTEGER(display_width=5), "mysql")
```

[`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")는 새로운 것이 아니며 SQLAlchemy 0.7.2에서 추가되었습니다. 따라서 0.8 시리즈에서 실행 중인 코드를 이 방식을 사용하도록 수정하고, 0.9로 업그레이드하기 전에 테스트할 수 있습니다.

### `None`을 더 이상 “부분 AND” 생성자로 사용할 수 없음

`None`은 더 이상 AND 조건을 조금씩 만들어 가기 위한 “받침대”로 사용할 수 없습니다. 이 패턴은 일부 SQLAlchemy 내부에서 사용되기는 했지만 문서화된 패턴은 아니었습니다:

```python
condition = None

for cond in conditions:
    condition = condition & cond

if condition is not None:
    stmt = stmt.where(condition)
```

위 코드는 `conditions`가 비어 있지 않을 때 0.9에서 `SELECT .. WHERE <condition> AND NULL`을 생성합니다. `None`은 더 이상 암시적으로 무시되지 않으며, 이제 결합 연산이 아닌 다른 컨텍스트에서 `None`이 해석되는 방식과 일관됩니다.

0.8과 0.9 모두에서 올바른 코드는 다음과 같습니다:

```python
from sqlalchemy.sql import and_

if conditions:
    stmt = stmt.where(and_(*conditions))
```

0.9에서는 모든 백엔드에서 동작하지만 0.8에서는 불리언 상수를 지원하는 백엔드에서만 동작하는 또 다른 변형은 다음과 같습니다:

```python
from sqlalchemy.sql import true

condition = true()

for cond in conditions:
    condition = cond & condition

stmt = stmt.where(condition)
```

0.8에서 이 코드는 WHERE 절에 항상 `AND true`가 있는 SELECT 문을 생성하며, 이는 불리언 상수를 지원하지 않는 백엔드(MySQL, MSSQL)에서 받아들여지지 않습니다. 0.9에서는 `true` 상수가 `and_()` 결합 연산 안에서 제거됩니다.

더 보기

[불리언 상수, NULL 상수, 결합 연산의 렌더링 개선](#migration-2804)

### `create_engine()`의 “password” 부분이 더 이상 `+` 기호를 인코딩된 공백으로 간주하지 않음

어떤 이유에서인지 URL의 “password” 필드에 Python 함수 `unquote_plus()`가 적용되고 있었습니다. 이는 공백을 더하기 기호로 이스케이프한다는 점에서 [RFC 1738](https://www.ietf.org/rfc/rfc1738.txt) 에 설명된 인코딩 규칙을 잘못 적용한 것입니다. URL을 문자열로 변환할 때 이제 “:”, “@”, “/”만 인코딩하고 그 밖의 것은 인코딩하지 않으며, 이는 이제 `username`과 `password` 필드 모두에 적용됩니다(이전에는 비밀번호에만 적용되었습니다). 파싱할 때 인코딩된 문자는 변환되지만, 더하기 기호와 공백은 그대로 전달됩니다:

```text
# password: "pass word + other:words"
dbtype://user:pass word + other%3Awords@host/dbname

# password: "apples/oranges"
dbtype://username:apples%2Foranges@hostspec/database

# password: "apples@oranges@@"
dbtype://username:apples%40oranges%40%40@hostspec/database

# password: '', username is "username@"
dbtype://username%40:@hostspec/database
```

[#2873](https://www.sqlalchemy.org/trac/ticket/2873)

### COLLATE의 우선순위 규칙이 변경됨

이전에는 다음과 같은 표현식이:

```python
print((column("x") == "somevalue").collate("en_EN"))
```

다음과 같은 표현식을 생성했습니다:

```sql
-- 0.8 behavior
(x = :x_1) COLLATE en_EN
```

위 표현식은 MSSQL에서 잘못 해석되며, 일반적으로 어떤 데이터베이스에서도 권장되는 구문이 아닙니다. 이제 이 표현식은 대부분의 데이터베이스 문서에서 보여 주는 것과 같은 구문을 생성합니다:

```sql
-- 0.9 behavior
x = :x_1 COLLATE en_EN
```

[`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 연산자가 다음과 같이 오른쪽 열에 적용되는 경우 하위 호환되지 않을 수 있는 변경이 발생합니다:

```python
print(column("x") == literal("somevalue").collate("en_EN"))
```

0.8에서는 다음을 생성합니다:

```sql
x = :param_1 COLLATE en_EN
```

그러나 0.9에서는 이제 더 정확하지만 아마도 원하는 바는 아닐 다음 형식을 생성합니다:

```sql
x = (:param_1 COLLATE en_EN)
```

`ASC`와 `DESC` 연산자에 특정 우선순위가 부여되어 역시 괄호가 생성되지 않도록 보장하므로, [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 연산자는 이제 `ORDER BY` 표현식 안에서도 더 적절하게 동작합니다:

```pycon+sql
>>> # 0.8
>>> print(column("x").collate("en_EN").desc())
(x COLLATE en_EN) DESC
>>> # 0.9
>>> print(column("x").collate("en_EN").desc())
x COLLATE en_EN DESC
```

[#2879](https://www.sqlalchemy.org/trac/ticket/2879)

### 이제 PostgreSQL CREATE TYPE <x> AS ENUM이 값에 따옴표 처리를 적용함

[`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 타입은 이제 열거된 값 안의 작은따옴표에 이스케이프를 적용합니다:

```pycon+sql
>>> from sqlalchemy.dialects import postgresql
>>> type = postgresql.ENUM("one", "two", "three's", name="myenum")
>>> from sqlalchemy.dialects.postgresql import base
>>> print(base.CreateEnumType(type).compile(dialect=postgresql.dialect()))
CREATE TYPE myenum AS ENUM ('one','two','three''s')
```

이미 작은따옴표를 이스케이프하는 기존 우회 방법은 수정해야 합니다. 그렇지 않으면 이제 이중으로 이스케이프됩니다.

[#2878](https://www.sqlalchemy.org/trac/ticket/2878)

## 새로운 기능

### 이벤트 제거 API

[`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 또는 [`listens_for()`](../core/event.md#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")를 사용해 설정한 이벤트는 이제 새 [`remove()`](../core/event.md#sqlalchemy.event.remove "sqlalchemy.event.remove") 함수를 사용하여 제거할 수 있습니다. [`remove()`](../core/event.md#sqlalchemy.event.remove "sqlalchemy.event.remove")에 전달하는 `target`, `identifier`, `fn` 인수는 수신을 위해 전달한 것과 정확히 일치해야 하며, 이벤트는 설정되었던 모든 위치에서 제거됩니다:

```python
@event.listens_for(MyClass, "before_insert", propagate=True)
def my_before_insert(mapper, connection, target):
    """listen for before_insert"""
    # ...

event.remove(MyClass, "before_insert", my_before_insert)
```

위 예제에서는 `propagate=True` 플래그가 설정되어 있습니다. 이는 `my_before_insert()`가 `MyClass`뿐 아니라 `MyClass`의 모든 서브클래스에 대한 리스너로 설정됨을 의미합니다. 시스템은 이 호출의 결과로 `my_before_insert()` 리스너 함수가 배치된 모든 위치를 추적하고, [`remove()`](../core/event.md#sqlalchemy.event.remove "sqlalchemy.event.remove")를 호출하면 그 결과로 이를 제거합니다.

제거 시스템은 레지스트리를 사용하여 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")에 전달된 인수를 이벤트 리스너 컬렉션과 연관시키며, 이 리스너는 많은 경우 사용자가 제공한 원래 함수를 래핑한 버전입니다. 이 레지스트리는 리스너 대상 등 포함된 모든 내용이 범위를 벗어날 때 가비지 컬렉션될 수 있도록 약한 참조를 많이 사용합니다.

[#2268](https://www.sqlalchemy.org/trac/ticket/2268)

### 새 쿼리 옵션 API; `load_only()` 옵션

[`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload"), [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload"), [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 등의 로더 옵션 시스템은 모두 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load")라는 새 시스템을 기반으로 합니다. [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load")는 로더 옵션에 대해 “메서드 연쇄”([generative](../glossary.md#term-generative)라고도 함) 방식을 제공하므로, 점이나 여러 어트리뷰트 이름을 사용해 긴 경로를 이어 붙이는 대신 각 경로에 명시적인 로더 스타일을 지정합니다.

새로운 방식은 약간 더 장황하지만, 어떤 옵션이 어떤 경로에 적용되는지에 모호함이 없다는 점에서 이해하기가 더 간단합니다. 옵션의 메서드 시그니처를 단순화하며 특히 열 기반 옵션에 더 큰 유연성을 제공합니다. 이전 시스템도 무기한 계속 동작하며 모든 스타일을 섞어 쓸 수 있습니다.

**이전 방식**

여러 요소로 된 경로의 모든 연결에 특정 로딩 스타일을 설정하려면 `_all()` 옵션을 사용해야 합니다:

```python
query(User).options(joinedload_all("orders.items.keywords"))
```

**새로운 방식**

로더 옵션은 이제 연쇄할 수 있으므로, [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 `joinedload_all()`을 구별하여 기억할 필요 없이 같은 `joinedload(x)` 메서드가 각 연결에 똑같이 적용됩니다:

```python
query(User).options(joinedload("orders").joinedload("items").joinedload("keywords"))
```

**이전 방식**

서브클래스를 기반으로 하는 경로에 옵션을 설정하려면 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 메서드를 호출해야 하므로, 경로의 모든 연결을 클래스에 바인딩된 어트리뷰트로 명시해야 합니다:

```python
session.query(Company).options(
    subqueryload_all(Company.employees.of_type(Engineer), Engineer.machines)
)
```

**새로운 방식**

경로에서 실제로 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")이 필요한 요소만 클래스에 바인딩된 어트리뷰트로 설정하면 되고, 그 뒤에는 문자열 기반 이름을 다시 사용할 수 있습니다:

```python
session.query(Company).options(
    subqueryload(Company.employees.of_type(Engineer)).subqueryload("machines")
)
```

**이전 방식**

긴 경로의 마지막 연결에 로더 옵션을 설정할 때 사용하는 구문이 경로의 모든 연결에 옵션을 설정하는 것처럼 보여 혼란을 일으킵니다:

```python
query(User).options(subqueryload("orders.items.keywords"))
```

**새로운 방식**

이제 기존 로더 스타일을 변경하지 않아야 하는 경로의 항목에 [`defaultload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")를 사용하여 경로를 명시할 수 있습니다. 더 장황하지만 의도가 더 명확합니다:

```python
query(User).options(defaultload("orders").defaultload("items").subqueryload("keywords"))
```

특히 여러 경로 요소를 건너뛰는 경우에는 점 표기 스타일을 여전히 활용할 수 있습니다:

```python
query(User).options(defaultload("orders.items").subqueryload("keywords"))
```

**이전 방식**

경로에 대한 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션은 각 열마다 전체 경로를 명시해야 했습니다:

```python
query(User).options(defer("orders.description"), defer("orders.isopen"))
```

**새로운 방식**

대상 경로에 도달한 단일 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체에 대해 [`Load.defer()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.defer "sqlalchemy.orm.Load.defer")를 반복해서 호출할 수 있습니다:

```python
query(User).options(defaultload("orders").defer("description").defer("isopen"))
```

#### Load 클래스

특히 여러 부모 엔티티가 있을 때, [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 클래스를 직접 사용하여 “바인딩된” 대상을 제공할 수 있습니다:

```python
from sqlalchemy.orm import Load

query(User, Address).options(Load(Address).joinedload("entries"))
```

#### Load Only

새 옵션 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")는 주어진 열만 로드하고 나머지는 지연시키는 “다음을 제외한 모두를 지연” 방식의 로드를 구현합니다:

```python
from sqlalchemy.orm import load_only

query(User).options(load_only("name", "fullname"))

# specify explicit parent entity
query(User, Address).options(Load(User).load_only("name", "fullname"))

# specify path
query(User).options(joinedload(User.addresses).load_only("email_address"))
```

#### 클래스별 와일드카드

[`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load")를 사용하면, 와일드카드로 다른 것에 영향을 주지 않고 주어진 엔티티의 모든 관계(또는 열)에 대한 로딩을 설정할 수 있습니다:

```python
# lazyload all User relationships
query(User).options(Load(User).lazyload("*"))

# undefer all User columns
query(User).options(Load(User).undefer("*"))

# lazyload all Address relationships
query(User).options(defaultload(User.addresses).lazyload("*"))

# undefer all Address columns
query(User).options(defaultload(User.addresses).undefer("*"))
```

[#1418](https://www.sqlalchemy.org/trac/ticket/1418)

### 새로운 `text()` 기능

[`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소에 새 메서드가 추가되었습니다:

- [`TextClause.bindparams()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams")를 사용하면 바인드 매개변수 타입과 값을 유연하게 설정할 수 있습니다:

  ```python
  # setup values
  stmt = text(
      "SELECT id, name FROM user WHERE name=:name AND timestamp=:timestamp"
  ).bindparams(name="ed", timestamp=datetime(2012, 11, 10, 15, 12, 35))

  # setup types and/or values
  stmt = (
      text("SELECT id, name FROM user WHERE name=:name AND timestamp=:timestamp")
      .bindparams(bindparam("name", value="ed"), bindparam("timestamp", type_=DateTime()))
      .bindparam(timestamp=datetime(2012, 11, 10, 15, 12, 35))
  )
  ```
- [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns")는 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")의 `typemap` 옵션을 대체하며, 새 구성 요소 `TextAsFrom`을 반환합니다:

  ```python
  # turn a text() into an alias(), with a .c. collection:
  stmt = text("SELECT id, name FROM user").columns(id=Integer, name=String)
  stmt = stmt.alias()

  stmt = select([addresses]).select_from(
      addresses.join(stmt), addresses.c.user_id == stmt.c.id
  )

  # or into a cte():
  stmt = text("SELECT id, name FROM user").columns(id=Integer, name=String)
  stmt = stmt.cte("x")

  stmt = select([addresses]).select_from(
      addresses.join(stmt), addresses.c.user_id == stmt.c.id
  )
  ```

[#2877](https://www.sqlalchemy.org/trac/ticket/2877)

### SELECT로부터의 INSERT

말 그대로 여러 해에 걸친 의미 없는 미루기 끝에 이 비교적 사소한 구문 기능이 추가되었으며, 0.8.3에도 백포트되었으므로 엄밀히 말해 0.9에서 “새로운” 것은 아닙니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소나 다른 호환되는 구성 요소를 새 메서드 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")에 전달하면 `INSERT .. SELECT` 구성 요소를 렌더링하는 데 사용됩니다:

```pycon+sql
>>> from sqlalchemy.sql import table, column
>>> t1 = table("t1", column("a"), column("b"))
>>> t2 = table("t2", column("x"), column("y"))
>>> print(t1.insert().from_select(["a", "b"], t2.select().where(t2.c.y == 5)))
INSERT INTO t1 (a, b) SELECT t2.x, t2.y
FROM t2
WHERE t2.y = :y_1
```

이 구성 요소는 클래스와 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 같은 ORM 객체도 수용할 만큼 똑똑합니다:

```python
s = Session()
q = s.query(User.id, User.name).filter_by(name="ed")
ins = insert(Address).from_select((Address.id, Address.email_address), q)
```

다음과 같이 렌더링됩니다.

```sql
INSERT INTO addresses (id, email_address)
SELECT users.id AS users_id, users.name AS users_name
FROM users WHERE users.name = :name_1
```

[#722](https://www.sqlalchemy.org/trac/ticket/722)

### `select()`, `Query()`의 새로운 FOR UPDATE 지원

코어와 ORM에서 만들어지는 `SELECT` 문의 `FOR UPDATE` 절 지정을 단순화하려 했으며, PostgreSQL과 Oracle이 지원하는 `FOR UPDATE OF` SQL 지원을 추가했습니다.

코어의 [`GenerativeSelect.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")를 사용하면, 임의의 문자열 코드에 연결하는 대신 `FOR SHARE`와 `NOWAIT` 같은 옵션을 개별적으로 지정할 수 있습니다:

```python
stmt = select([table]).with_for_update(read=True, nowait=True, of=table)
```

Posgtresql에서 위 문은 다음과 같이 렌더링될 수 있습니다:

```sql
SELECT table.a, table.b FROM table FOR SHARE OF table NOWAIT
```

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에는 같은 방식으로 동작하는 비슷한 메서드 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")가 추가되었습니다. 이 메서드는 다른 시스템을 사용하여 `FOR UPDATE` 절을 변환하던 기존 `Query.with_lockmode()` 메서드를 대체합니다. 현재로서는 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드가 “lockmode” 문자열 인수를 여전히 받아들입니다.

### 네이티브 부동 소수점 타입의 부동 소수점 문자열 변환 정밀도 설정 가능

DBAPI가 Python `Decimal()`로 변환되어야 할 Python 부동 소수점 타입을 반환할 때마다 SQLAlchemy가 수행하는 변환에는, 부동 소수점 값을 문자열로 변환하는 중간 단계가 반드시 포함됩니다. 이 문자열 변환에 사용되는 스케일은 이전에 10으로 하드코딩되어 있었지만 이제 설정할 수 있습니다. 이 설정은 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입은 물론 모든 SQL 및 방언별 하위 타입에서 `decimal_return_scale` 매개변수를 사용하여 지정할 수 있습니다. [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")이나 `DOUBLE` 같은 일부 float 타입처럼 타입이 `.scale` 매개변수를 지원하는 경우, 달리 지정하지 않으면 `.scale`의 값이 `.decimal_return_scale`의 기본값으로 사용됩니다. `.scale`과 `.decimal_return_scale`이 모두 없으면 기본값 10이 적용됩니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy.dialects.mysql import DOUBLE
import decimal

data = Table(
    "data",
    metadata,
    Column("double_value", mysql.DOUBLE(decimal_return_scale=12, asdecimal=True)),
)

conn.execute(
    data.insert(),
    double_value=45.768392065789,
)
result = conn.scalar(select([data.c.double_value]))

# previously, this would typically be Decimal("45.7683920658"),
# e.g. trimmed to 10 decimal places

# now we get 12, as requested, as MySQL can support this
# much precision for DOUBLE
assert result == decimal.Decimal("45.768392065789")
```

[#2867](https://www.sqlalchemy.org/trac/ticket/2867)

### ORM 쿼리를 위한 열 번들

[`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")을 사용하면 열 집합을 쿼리할 수 있으며, 이 열들은 쿼리가 반환하는 튜플 아래에서 하나의 이름으로 묶입니다. [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 초기 목적은 1. “복합” ORM 열을 개별 열로 펼치지 않고 열 기반 결과 집합에서 단일 값으로 반환할 수 있게 하는 것과 2. 더 무거운 매핑된 클래스의 메커니즘을 개입시키지 않고, 임시 열과 반환 타입을 사용하여 ORM 안에서 사용자 정의 결과 집합 구성 요소를 만들 수 있게 하는 것입니다.

더 보기

[이제 어트리뷰트별로 조회할 때 복합 어트리뷰트가 객체 형태로 반환됨](#migration-2824)

[번들로 선택한 어트리뷰트 그룹화하기](../orm/queryguide/select.md#bundles)

[#2824](https://www.sqlalchemy.org/trac/ticket/2824)

### 서버 측 버전 카운팅

ORM의 버전 관리 기능(이제 [버전 카운터 구성하기](../orm/versioning.md#mapper-version-counter)에도 문서화됨)은 이제 트리거나 데이터베이스 시스템 열이 생성하는 것과 같은 서버 측 버전 카운팅 체계는 물론, version_id_counter 함수 자체를 벗어난 조건부 프로그램 방식 체계도 활용할 수 있습니다. `version_id_generator` 매개변수에 `False` 값을 제공하면, ORM은 이미 설정된 버전 식별자를 사용하거나 INSERT 또는 UPDATE가 실행되는 것과 동시에 각 행에서 버전 식별자를 가져옵니다. 서버 생성 버전 식별자를 사용할 때는 RETURNING을 강력하게 지원하는 백엔드(PostgreSQL, SQL Server. Oracle도 RETURNING을 지원하지만 cx_oracle 드라이버의 지원은 제한적임)에서만 이 기능을 사용할 것을 강력히 권장합니다. 그렇지 않으면 추가 SELECT 문이 상당한 성능 오버헤드를 더하게 됩니다. [서버 측 버전 카운터](../orm/versioning.md#server-side-version-counter)에 제공된 예제는 PostgreSQL `xmin` 시스템 열을 ORM의 버전 관리 기능과 통합하기 위한 사용법을 보여 줍니다.

더 보기

[서버 측 버전 카운터](../orm/versioning.md#server-side-version-counter)

[#2793](https://www.sqlalchemy.org/trac/ticket/2793)

### `@validates`의 `include_backrefs=False` 옵션

[`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 함수는 이제 이벤트가 backref에서 시작된 경우 유효성 검사기 실행을 건너뛰는 `include_backrefs=True` 옵션을 받아들입니다:

```python
from sqlalchemy import Column, Integer, ForeignKey
from sqlalchemy.orm import relationship, validates
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    bs = relationship("B", backref="a")

    @validates("bs")
    def validate_bs(self, key, item):
        print("A.bs validator")
        return item

class B(Base):
    __tablename__ = "b"

    id = Column(Integer, primary_key=True)
    a_id = Column(Integer, ForeignKey("a.id"))

    @validates("a", include_backrefs=False)
    def validate_a(self, key, item):
        print("B.a validator")
        return item

a1 = A()
a1.bs.append(B())  # prints only "A.bs validator"
```

[#1535](https://www.sqlalchemy.org/trac/ticket/1535)

### PostgreSQL JSON 타입

PostgreSQL 방언은 이제 [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입을 보완하는 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 타입을 갖추고 있습니다.

더 보기

[`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")

[#2581](https://www.sqlalchemy.org/trac/ticket/2581)

### Automap 확장

**0.9.1**에서 [`sqlalchemy.ext.automap`](../orm/extensions/automap.md#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")이라는 새 확장이 추가되었습니다. 이는 Declarative와 [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스의 기능을 확장하는 **실험적** 확장입니다. 본질적으로 이 확장은 주어진 테이블 메타데이터를 기반으로 매핑된 클래스와 그 사이의 관계를 자동으로 생성하는 기반 클래스 [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")를 제공합니다.

사용되는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")는 보통 리플렉션을 통해 만들어질 수 있지만, 반드시 리플렉션을 사용해야 하는 것은 아닙니다. 가장 기본적인 사용법은 [`sqlalchemy.ext.automap`](../orm/extensions/automap.md#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")이 리플렉션된 스키마를 기반으로 관계를 포함한 매핑된 클래스를 어떻게 제공할 수 있는지 보여 줍니다:

```python
from sqlalchemy.ext.automap import automap_base
from sqlalchemy.orm import Session
from sqlalchemy import create_engine

Base = automap_base()

# engine, suppose it has two tables 'user' and 'address' set up
engine = create_engine("sqlite:///mydatabase.db")

# reflect the tables
Base.prepare(engine, reflect=True)

# mapped classes are now created with names matching that of the table
# name.
User = Base.classes.user
Address = Base.classes.address

session = Session(engine)

# rudimentary relationships are produced
session.add(Address(email_address="foo@bar.com", user=User(name="foo")))
session.commit()

# collection-based relationships are by default named "<classname>_collection"
print(u1.address_collection)
```

그 밖에도 [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스는 declarative base이며 declarative의 모든 기능을 지원합니다. “automapping” 기능은 명시적으로 선언된 기존 스키마와 함께 사용하여 관계와 누락된 클래스만 생성할 수 있습니다. 명명 체계와 관계 생성 루틴은 콜러블 함수를 사용하여 끼워 넣을 수 있습니다.

[`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 시스템은 매우 유명한 [SQLSoup](https://pypi.org/project/sqlsoup/)도 해결하려고 하는 문제, 즉 기존 데이터베이스로부터 빠르고 기초적인 객체 모델을 즉석에서 생성하는 문제에 대해 빠르고 현대화된 해결책을 제공하기를 기대합니다. 이 문제를 엄격하게 매퍼 구성 수준에서 다루고 기존 Declarative 클래스 기법과 완전히 통합함으로써, [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")는 임시 매핑을 신속하게 자동 생성하는 문제에 대해 잘 통합된 접근 방식을 제공하고자 합니다.

더 보기

[Automap](../orm/extensions/automap.md#automap-toplevel)

## 동작 개선

극히 드물고 이례적인 가상의 경우를 제외하면 호환성 문제를 일으키지 않을 개선 사항이지만, 예상치 못한 문제가 있을 경우를 대비해 알아 두면 좋습니다.

### 많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음

여러 해 동안 SQLAlchemy ORM은 기존 JOIN(일반적으로 LEFT OUTER JOIN. INNER JOIN은 항상 평탄화할 수 있으므로)의 오른쪽 안에 JOIN을 중첩할 수 없도록 제약받아 왔습니다:

```sql
SELECT a.*, b.*, c.* FROM a LEFT OUTER JOIN (b JOIN c ON b.id = c.id) ON a.id
```

이는 **3.7.16** 버전 이전의 SQLite가 위 형식의 문을 파싱할 수 없었기 때문입니다:

```text
SQLite version 3.7.15.2 2013-01-09 11:53:05
Enter ".help" for instructions
Enter SQL statements terminated with a ";"
sqlite> create table a(id integer);
sqlite> create table b(id integer);
sqlite> create table c(id integer);
sqlite> select a.id, b.id, c.id from a left outer join (b join c on b.id=c.id) on b.id=a.id;
Error: no such column: b.id
```

물론 오른쪽 외부 조인은 오른쪽 괄호 묶기를 우회하는 또 다른 방법입니다. 이를 구현하면 상당히 복잡하고 보기에도 좋지 않겠지만, 다행히 SQLite는 RIGHT OUTER JOIN도 지원하지 않습니다 :):

```sql
sqlite> select a.id, b.id, c.id from b join c on b.id=c.id
   ...> right outer join a on b.id=a.id;
Error: RIGHT and FULL OUTER JOINs are not currently supported
```

2005년 당시에는 다른 데이터베이스가 이 형식에 문제가 있는지 분명하지 않았지만, 오늘날에는 SQLite를 제외하고 테스트한 모든 데이터베이스가 이제 이를 지원하는 것이 분명해 보입니다(매우 오래된 데이터베이스인 Oracle 8은 JOIN 키워드를 전혀 지원하지 않지만, SQLAlchemy는 항상 Oracle의 구문을 위한 단순한 재작성 방식을 갖추고 있었습니다). 설상가상으로, SELECT를 적용하는 SQLAlchemy의 일반적인 우회 방법은 PostgreSQL과 MySQL 같은 플랫폼에서 성능을 저하시키는 경우가 많습니다:

```sql
SELECT a.*, anon_1.* FROM a LEFT OUTER JOIN (
                SELECT b.id AS b_id, c.id AS c_id
                FROM b JOIN c ON b.id = c.id
            ) AS anon_1 ON a.id=anon_1.b_id
```

위 형식과 같은 JOIN은 조인 테이블 상속 구조를 다룰 때 흔합니다. [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하여 어떤 부모에서 조인 테이블 서브클래스로 조인하거나 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 비슷하게 사용할 때마다, SQLAlchemy의 ORM은 쿼리가 SQLite에서 실행되지 못하는 일이 없도록 중첩 JOIN이 절대 렌더링되지 않게 항상 보장했습니다. 코어는 항상 더 간결한 형식의 JOIN을 지원했지만, ORM은 이를 피해야 했습니다.

ON 절에 특별한 기준이 있는 다대다 관계를 가로질러 조인을 만들 때 추가 문제가 발생했습니다. 다음과 같은 즉시 로딩 조인을 살펴보세요:

```python
session.query(Order).outerjoin(Order.items)
```

실제로는 `Subitem` 같은 서브클래스를 참조하는 `Order`에서 `Item`으로의 다대다를 가정하면, 위 코드의 SQL은 다음과 같습니다:

```sql
SELECT order.id, order.name
FROM order LEFT OUTER JOIN order_item ON order.id = order_item.order_id
LEFT OUTER JOIN item ON order_item.item_id = item.id AND item.type = 'subitem'
```

위 쿼리에는 어떤 문제가 있을까요? 기본적으로 `item.type == 'subitem'` 기준이 참이 아닌 `order` / `order_item` 행을 많이 로드한다는 것입니다.

SQLAlchemy 0.9부터는 완전히 새로운 접근 방식을 취했습니다. ORM은 더 이상 바깥 JOIN의 오른쪽에 JOIN을 중첩하는 것을 걱정하지 않으며, 여전히 올바른 결과를 반환하면서 이제 가능한 한 자주 이렇게 렌더링합니다. SQL 문이 컴파일되도록 전달될 때, 대상 백엔드가 오른쪽 중첩 JOIN을 지원하지 않는 것으로 알려진 경우(현재는 SQLite뿐입니다. 다른 백엔드에 이 문제가 있으면 알려 주세요!) **방언 컴파일러**가 해당 백엔드에 맞게 **조인을 재작성**합니다.

따라서 일반적인 `query(Parent).join(Subclass)`는 이제 보통 더 단순한 표현식을 생성합니다:

```sql
SELECT parent.id AS parent_id
FROM parent JOIN (
        base_table JOIN subclass_table
        ON base_table.id = subclass_table.id) ON parent.id = base_table.parent_id
```

`query(Parent).options(joinedload(Parent.subclasses))` 같은 조인 즉시 로딩은 `ANON_1`로 감싸는 대신 개별 테이블에 별칭을 지정합니다:

```sql
SELECT parent.*, base_table_1.*, subclass_table_1.* FROM parent
    LEFT OUTER JOIN (
        base_table AS base_table_1 JOIN subclass_table AS subclass_table_1
        ON base_table_1.id = subclass_table_1.id)
        ON parent.id = base_table_1.parent_id
```

다대다 조인과 즉시 로딩은 “secondary”와 “오른쪽” 테이블을 오른쪽 중첩합니다:

```sql
SELECT order.id, order.name
FROM order LEFT OUTER JOIN
(order_item JOIN item ON order_item.item_id = item.id AND item.type = 'subitem')
ON order_item.order_id = order.id
```

이 모든 조인은 `use_labels=True`를 구체적으로 지정한 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문과 함께 렌더링될 때(ORM이 실행하는 모든 쿼리가 이에 해당합니다) “조인 재작성”의 후보가 됩니다. 조인 재작성은 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 사용하는 동일한 레이블 지정을 유지하면서 그러한 모든 오른쪽 중첩 조인을 중첩된 SELECT 문으로 다시 쓰는 과정입니다. 따라서 2013년에도 이 매우 흔한 SQL 구문을 지원하지 않는 유일한 데이터베이스인 SQLite가 추가적인 복잡성을 스스로 떠안으며, 위 쿼리는 다음과 같이 재작성됩니다:

```sql
-- sqlite only!
SELECT parent.id AS parent_id
    FROM parent JOIN (
        SELECT base_table.id AS base_table_id,
                base_table.parent_id AS base_table_parent_id,
                subclass_table.id AS subclass_table_id
        FROM base_table JOIN subclass_table ON base_table.id = subclass_table.id
    ) AS anon_1 ON parent.id = anon_1.base_table_parent_id

-- sqlite only!
SELECT parent.id AS parent_id, anon_1.subclass_table_1_id AS subclass_table_1_id,
        anon_1.base_table_1_id AS base_table_1_id,
        anon_1.base_table_1_parent_id AS base_table_1_parent_id
FROM parent LEFT OUTER JOIN (
    SELECT base_table_1.id AS base_table_1_id,
        base_table_1.parent_id AS base_table_1_parent_id,
        subclass_table_1.id AS subclass_table_1_id
    FROM base_table AS base_table_1
    JOIN subclass_table AS subclass_table_1 ON base_table_1.id = subclass_table_1.id
) AS anon_1 ON parent.id = anon_1.base_table_1_parent_id

-- sqlite only!
SELECT "order".id AS order_id
FROM "order" LEFT OUTER JOIN (
        SELECT order_item_1.order_id AS order_item_1_order_id,
            order_item_1.item_id AS order_item_1_item_id,
            item.id AS item_id, item.type AS item_type
FROM order_item AS order_item_1
    JOIN item ON item.id = order_item_1.item_id AND item.type IN (?)
) AS anon_1 ON "order".id = anon_1.order_item_1_order_id
```

참고

SQLAlchemy 1.1부터, SQLite가 오른쪽 중첩 조인 지원을 바로잡았으므로 SQLite **3.7.16** 이상 버전이 감지되면 이 기능에 있는 SQLite용 우회 방법이 자동으로 비활성화됩니다.

이제 `Join.alias()`, [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased"), [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수는 SELECT에 포함시키지 않고 조인 테이블 엔티티의 별칭을 구성하는 데 사용되는 새 인수 `flat=True`를 지원합니다. 이 플래그는 하위 호환성을 돕기 위해 기본적으로 켜져 있지 않지만, 이제 서브쿼리를 전혀 생성하지 않고 “다형성” selectable을 대상으로 조인할 수 있습니다:

```python
employee_alias = with_polymorphic(Person, [Engineer, Manager], flat=True)

session.query(Company).join(Company.employees.of_type(employee_alias)).filter(
    or_(Engineer.primary_language == "python", Manager.manager_name == "dilbert")
)
```

다음을 생성합니다(SQLite를 제외한 모든 곳에서):

```sql
SELECT companies.company_id AS companies_company_id, companies.name AS companies_name
FROM companies JOIN (
    people AS people_1
    LEFT OUTER JOIN engineers AS engineers_1 ON people_1.person_id = engineers_1.person_id
    LEFT OUTER JOIN managers AS managers_1 ON people_1.person_id = managers_1.person_id
) ON companies.company_id = people_1.company_id
WHERE engineers.primary_language = %(primary_language_1)s
    OR managers.manager_name = %(manager_name_1)s
```

[#2369](https://www.sqlalchemy.org/trac/ticket/2369) [#2587](https://www.sqlalchemy.org/trac/ticket/2587)

### 조인 즉시 로딩에서 오른쪽 중첩 내부 조인 사용 가능

0.9.4 버전부터, 조인 즉시 로딩에서 “외부” 조인이 오른쪽의 “내부” 조인에 연결된 경우 위에서 언급한 오른쪽 중첩 조인을 활성화할 수 있습니다.

일반적으로 다음과 같은 조인 즉시 로딩 체인은:

```python
query(User).options(
    joinedload("orders", innerjoin=False).joinedload("items", innerjoin=True)
)
```

내부 조인을 생성하지 않습니다. user->order의 LEFT OUTER JOIN 때문에, 조인 즉시 로딩은 반환되는 user 행을 바꾸지 않고는 order->items에 INNER join을 사용할 수 없으며, 대신 “연쇄된” `innerjoin=True` 지시자를 무시합니다. 0.9.0이 이를 제공했어야 할 방식은, 다음 대신:

```sql
FROM users LEFT OUTER JOIN orders ON <onclause> LEFT OUTER JOIN items ON <onclause>
```

새로운 “오른쪽 중첩 조인도 괜찮다”는 로직이 작동하여 다음을 얻는 것입니다:

```sql
FROM users LEFT OUTER JOIN (orders JOIN items ON <onclause>) ON <onclause>
```

그 기회를 놓쳤으므로, 추가 회귀를 피하기 위해 [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload")에 문자열 `"nested"`를 지정하는 방식으로 위 기능을 추가했습니다:

```python
query(User).options(
    joinedload("orders", innerjoin=False).joinedload("items", innerjoin="nested")
)
```

이 기능은 0.9.4에서 새로 추가되었습니다.

[#2976](https://www.sqlalchemy.org/trac/ticket/2976)

### ORM이 RETURNING을 사용하여 방금 생성된 INSERT/UPDATE 기본값을 효율적으로 가져올 수 있음

[`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 오래전부터 `eager_defaults=True`라는 문서화되지 않은 플래그를 지원해 왔습니다. 이 플래그의 효과는, INSERT 또는 UPDATE가 진행되고 행에 서버가 생성한 기본값이 있는 것으로 알려진 경우 그 새 값을 “즉시” 로드하기 위해 SELECT가 바로 뒤따르는 것입니다. 일반적으로 서버가 생성한 열은 객체에서 “만료됨”으로 표시되므로, 애플리케이션이 플러시 직후에 실제로 이 열에 접근하지 않는 한 오버헤드가 발생하지 않습니다. 따라서 `eager_defaults` 플래그는 성능을 떨어뜨리기만 할 뿐 별로 쓸모가 없었으며, 사용자가 플러시 과정 안에서 기본값을 즉시 사용할 수 있어야 하는 특이한 이벤트 방식을 지원하기 위해서만 존재했습니다.

0.9에서는 버전 id 강화의 결과로 `eager_defaults`가 이제 이 값들에 대해 RETURNING 절을 출력할 수 있습니다. 따라서 RETURNING을 강력하게 지원하는 백엔드, 특히 PostgreSQL에서 ORM은 새로 생성된 기본값과 SQL 표현식 값을 INSERT 또는 UPDATE와 함께 인라인으로 가져올 수 있습니다. `eager_defaults`를 활성화하면, 대상 백엔드와 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 “암시적 반환”을 지원할 때 자동으로 RETURNING을 사용합니다.

### 서브쿼리 즉시 로딩이 일부 쿼리에서 가장 안쪽 SELECT에 DISTINCT를 적용함

다대일 관계가 관련될 때 서브쿼리 즉시 로딩이 생성할 수 있는 중복 행의 수를 줄이기 위해, 다대일을 따라 로드할 때처럼 조인이 기본 키를 구성하지 않는 열을 대상으로 하는 경우 가장 안쪽 SELECT에 DISTINCT 키워드가 적용됩니다.

즉, A->B의 다대일에 대해 서브쿼리 로딩을 할 때:

```sql
SELECT b.id AS b_id, b.name AS b_name, anon_1.b_id AS a_b_id
FROM (SELECT DISTINCT a_b_id FROM a) AS anon_1
JOIN b ON b.id = anon_1.a_b_id
```

`a.b_id`는 고유하지 않은 외래 키이므로, 중복된 `a.b_id`가 제거되도록 DISTINCT가 적용됩니다. 이 동작은 `distinct_target_key` 플래그를 사용하여 특정 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대해 무조건 켜거나 끌 수 있습니다. 값을 `True`로 설정하면 무조건 켜지고, `False`로 설정하면 무조건 꺼지며, `None`으로 설정하면 대상 SELECT가 전체 기본 키를 구성하지 않는 열에 대한 것일 때 기능이 적용됩니다. 0.9에서는 `None`이 기본값입니다.

이 옵션은 0.8에도 백포트되었으며, 0.8에서 `distinct_target_key` 옵션의 기본값은 `False`입니다.

이 기능은 중복 행을 제거하여 성능을 돕도록 설계되었지만, SQL의 `DISTINCT` 키워드 자체가 성능에 부정적인 영향을 줄 수 있습니다. SELECT의 열에 인덱스가 없으면 `DISTINCT`는 행 집합에 `ORDER BY`를 수행할 가능성이 높으며, 이는 비용이 클 수 있습니다. 어차피 인덱스가 있을 것으로 기대되는 외래 키로만 기능을 제한함으로써, 새 기본값이 합리적일 것으로 예상합니다.

이 기능이 가능한 모든 중복 행 시나리오를 제거하지는 않습니다. 조인 체인의 다른 곳에 다대일이 있으면 중복 행이 여전히 존재할 수 있습니다.

[#2836](https://www.sqlalchemy.org/trac/ticket/2836)

### Backref 핸들러가 이제 한 단계보다 더 깊이 전파할 수 있음

어트리뷰트 이벤트가 이벤트의 시작과 연관된 객체인 “initiator”를 전달하는 메커니즘이 변경되었습니다. `AttributeImpl`이 전달되는 대신 새 객체 `Event`가 전달됩니다. 이 객체는 `AttributeImpl`과 함께, 작업이 append, remove, replace 중 무엇인지를 나타내는 “작업 토큰”을 참조합니다.

어트리뷰트 이벤트 시스템은 재귀적인 일련의 어트리뷰트 이벤트를 중단하기 위해 더 이상 이 “initiator” 객체를 살펴보지 않습니다. 대신, 상호 의존적인 backref 핸들러로 인한 무한 재귀를 방지하는 시스템이 ORM backref 이벤트 핸들러로 한정하여 옮겨졌습니다. 이 핸들러는 이제 상호 의존적인 이벤트 체인(예: 컬렉션 A.bs에 추가하고 이에 대한 반응으로 다대일 어트리뷰트 B.a를 설정)이 무한 재귀로 빠지지 않도록 보장하는 역할을 맡습니다. 그 근거는, 이벤트 전파에 대해 더 많은 세부 정보와 제어권이 주어진 backref 시스템이 마침내 한 단계보다 더 깊은 작업이 이루어지도록 허용할 수 있다는 것입니다. 일반적인 시나리오는 컬렉션 추가가 다대일 교체 작업으로 이어지고, 이것이 다시 항목을 이전 컬렉션에서 제거되게 해야 하는 경우입니다:

```python
class Parent(Base):
    __tablename__ = "parent"

    id = Column(Integer, primary_key=True)
    children = relationship("Child", backref="parent")

class Child(Base):
    __tablename__ = "child"

    id = Column(Integer, primary_key=True)
    parent_id = Column(ForeignKey("parent.id"))

p1 = Parent()
p2 = Parent()
c1 = Child()

p1.children.append(c1)

assert c1.parent is p1  # backref event establishes c1.parent as p1

p2.children.append(c1)

assert c1.parent is p2  # backref event establishes c1.parent as p2
assert c1 not in p1.children  # second backref event removes c1 from p1.children
```

위에서, 이 변경 전에는 `c1` 객체가 동시에 `p2.children`에 있는데도 여전히 `p1.children`에도 있었을 것입니다. backref 핸들러는 `c1.parent`를 `p1` 대신 `p2`로 교체하는 데서 멈췄을 것입니다. 0.9에서는 더 상세한 `Event` 객체를 사용하고 backref 핸들러가 이 객체들에 대해 더 세밀한 결정을 내리게 함으로써, 전파가 무한 재귀 루프로 빠지지 않도록 하는 검사를 유지하면서 `p1.children`에서 `c1`을 제거하는 데까지 전파가 계속될 수 있습니다.

a. [`AttributeEvents.set()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set"), [`AttributeEvents.append()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append"), [`AttributeEvents.remove()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.remove "sqlalchemy.orm.AttributeEvents.remove") 이벤트를 사용하고, b. 이 이벤트의 결과로 추가적인 어트리뷰트 수정 작업을 시작하는 최종 사용자 코드는 재귀 루프를 방지하도록 수정해야 할 수 있습니다. backref 이벤트 핸들러가 없는 경우 어트리뷰트 시스템이 더 이상 이벤트 체인의 무한 전파를 중단하지 않기 때문입니다. 추가로, `initiator`의 값에 의존하는 코드는 새 API에 맞게 조정해야 합니다. 또한 이제 backref 핸들러가 일부 작업에서 새 `initiator` 값으로 바꿔 넣을 수 있으므로, backref가 시작한 일련의 이벤트 안에서 `initiator`의 값이 원래 값에서 바뀌는 것에도 대비해야 합니다.

[#2789](https://www.sqlalchemy.org/trac/ticket/2789)

### 타입 시스템이 이제 “리터럴 바인드” 값의 렌더링을 처리함

[`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")에 새 메서드 [`TypeEngine.literal_processor()`](../core/type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")가, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 [`TypeDecorator.process_literal_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")이 추가되어 이른바 “인라인 리터럴 매개변수”를 렌더링하는 작업을 맡습니다. 이는 보통 “바인드” 값으로 렌더링되지만 컴파일러 구성 때문에 SQL 문에 인라인으로 렌더링되는 매개변수입니다. 이 기능은 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 같은 구성 요소의 DDL을 생성할 때와, Alembic에서 `op.inline_literal()` 같은 구성 요소를 사용할 때 쓰입니다. 이전에는 단순한 “isinstance” 검사로 몇 가지 기본 타입을 확인하고 “바인드 프로세서”를 무조건 사용했기 때문에, 문자열이 너무 일찍 utf-8로 인코딩되는 등의 문제가 발생했습니다.

[`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")로 작성된 사용자 정의 타입은 “인라인 리터럴” 시나리오에서도 계속 동작할 것입니다. [`TypeDecorator.process_literal_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")은 기본적으로 [`TypeDecorator.process_bind_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")으로 대체되는데, 이 메서드들은 보통 데이터가 데이터베이스에 표시되는 방식보다는 데이터 조작을 처리하기 때문입니다. [`TypeDecorator.process_literal_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")을 지정하면 값이 인라인 DDL 문에 렌더링되어야 하는 방식을 나타내는 문자열을 구체적으로 생성할 수 있습니다.

[#2838](https://www.sqlalchemy.org/trac/ticket/2838)

### 스키마 식별자가 이제 자체 따옴표 정보를 함께 가지고 다님

이 변경은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 전달되는 `quote` 플래그 같은 이른바 “quote” 플래그를 코어가 사용하는 방식을 단순화합니다. 이 플래그는 이제 문자열 이름 자체 안에 내재화되며, 이름은 문자열 서브클래스인 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")의 인스턴스로 표현됩니다. [`IdentifierPreparer`](../core/internals.md#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")는 이제 대부분의 경우 명시적인 `quote` 플래그를 확인하는 대신 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체가 보고하는 따옴표 기본 설정에만 의존합니다. 여기에서 해결된 문제에는, `Engine.has_table()`을 비롯한 대소문자를 구분하는 여러 메서드와 방언 안의 비슷한 메서드가 이제 명시적으로 따옴표 처리된 이름에서 동작한다는 점이 포함됩니다. 이를 위해 (상당수가 서드 파티인) 해당 API를 따옴표 플래그의 세부 사항으로 복잡하게 만들거나 하위 호환되지 않는 변경을 도입할 필요가 없습니다. 특히 Oracle, Firebird, DB2 같은 이른바 “대문자” 백엔드(대소문자를 구분하지 않는 이름에 대해 테이블 및 열 이름을 모두 대문자로 저장하고 보고하는 백엔드)에서 이제 더 다양한 식별자가 올바르게 동작합니다.

[`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체는 필요에 따라 내부적으로 사용됩니다. 다만 다른 키워드에 고정된 따옴표 기본 설정이 필요한 경우 이 클래스를 공개적으로 사용할 수 있습니다.

[#2812](https://www.sqlalchemy.org/trac/ticket/2812)

### 불리언 상수, NULL 상수, 결합 연산의 렌더링 개선

[`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 및 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 상수에 새로운 기능이 추가되었습니다. 특히 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 및 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 함수와 함께 사용할 때의 기능과, 이러한 타입, 전반적인 불리언 타입, [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 상수와 함께 사용할 때의 WHERE/HAVING 절의 동작에 관한 것입니다.

다음과 같은 테이블로 시작합니다:

```python
from sqlalchemy import Table, Boolean, Integer, Column, MetaData

t1 = Table("t", MetaData(), Column("x", Boolean()), Column("y", Integer))
```

select 구성 요소는 이제 `true`/`false` 상수 동작이 없는 백엔드에서 불리언 열을 이항 표현식으로 렌더링합니다:

```pycon+sql
>>> from sqlalchemy import select, and_, false, true
>>> from sqlalchemy.dialects import mysql, postgresql

>>> print(select([t1]).where(t1.c.x).compile(dialect=mysql.dialect()))
SELECT t.x, t.y  FROM t WHERE t.x = 1
```

[`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 및 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구성 요소는 이제 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 또는 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 상수가 있을 때 준 “단락 평가” 동작, 즉 렌더링되는 표현식을 잘라 내는 동작을 보입니다:

```pycon+sql
>>> print(
...     select([t1]).where(and_(t1.c.y > 5, false())).compile(dialect=postgresql.dialect())
... )
SELECT t.x, t.y FROM t WHERE false
```

[`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")는 표현식을 쌓아 올리는 기반으로 사용할 수 있습니다:

```pycon+sql
>>> expr = true()
>>> expr = expr & (t1.c.y > 5)
>>> print(select([t1]).where(expr))
SELECT t.x, t.y FROM t WHERE t.y > :y_1
```

불리언 상수 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")와 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 자체는 불리언 상수가 없는 백엔드에서 `0 = 1`과 `1 = 1`로 렌더링됩니다:

```pycon+sql
>>> print(select([t1]).where(and_(t1.c.y > 5, false())).compile(dialect=mysql.dialect()))
SELECT t.x, t.y FROM t WHERE 0 = 1
```

`None`의 해석은 딱히 유효한 SQL은 아니지만, 적어도 이제 일관됩니다:

```pycon+sql
>>> print(select([t1.c.x]).where(None))
SELECT t.x FROM t WHERE NULL
>>> print(select([t1.c.x]).where(None).where(None))
SELECT t.x FROM t WHERE NULL AND NULL
>>> print(select([t1.c.x]).where(and_(None, None)))
SELECT t.x FROM t WHERE NULL AND NULL
```

[#2804](https://www.sqlalchemy.org/trac/ticket/2804)

### Label 구성 요소가 이제 ORDER BY에서 이름만으로 렌더링될 수 있음

[`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")이 SELECT의 열 절과 ORDER BY 절 모두에서 사용되는 경우, 기반 방언이 이 기능의 지원을 보고한다고 가정하면 레이블은 ORDER BY 절에서 이름만으로 렌더링됩니다.

예를 들어 다음과 같은 예제는:

```python
from sqlalchemy.sql import table, column, select, func

t = table("t", column("c1"), column("c2"))
expr = (func.foo(t.c.c1) + t.c.c2).label("expr")

stmt = select([expr]).order_by(expr)

print(stmt)
```

0.9 이전에는 다음과 같이 렌더링되었습니다:

```sql
SELECT foo(t.c1) + t.c2 AS expr
FROM t ORDER BY foo(t.c1) + t.c2
```

그리고 이제는 다음과 같이 렌더링됩니다:

```sql
SELECT foo(t.c1) + t.c2 AS expr
FROM t ORDER BY expr
```

ORDER BY는 레이블이 단순한 `ASC`나 `DESC` 이외에 ORDER BY 안의 표현식에 더 포함되지 않은 경우에만 레이블을 렌더링합니다.

위 형식은 테스트한 모든 데이터베이스에서 동작하지만, 더 오래된 데이터베이스 버전(MySQL 4? Oracle 8? 등)과는 호환성 문제가 있을 수 있습니다. 사용자 보고를 바탕으로, 데이터베이스 버전 감지에 따라 이 기능을 비활성화하는 규칙을 추가할 수 있습니다.

[#1068](https://www.sqlalchemy.org/trac/ticket/1068)

### `RowProxy`에 이제 튜플 정렬 동작이 있음

`RowProxy` 객체는 튜플과 매우 비슷하게 동작하지만, 지금까지는 이 객체의 리스트를 `sorted()`로 정렬할 때 튜플처럼 정렬되지 않았습니다. 이제 `__eq__()` 메서드가 양쪽을 모두 튜플로 비교하며, `__lt__()` 메서드도 추가되었습니다:

```python
users.insert().execute(
    dict(user_id=1, user_name="foo"),
    dict(user_id=2, user_name="bar"),
    dict(user_id=3, user_name="def"),
)

rows = users.select().order_by(users.c.user_name).execute().fetchall()

eq_(rows, [(2, "bar"), (3, "def"), (1, "foo")])

eq_(sorted(rows), [(1, "foo"), (2, "bar"), (3, "def")])
```

[#2848](https://www.sqlalchemy.org/trac/ticket/2848)

### 타입이 없는 bindparam() 구성 요소가 타입을 사용할 수 있을 때 복사를 통해 업그레이드됨

바깥 표현식의 타입을 갖도록 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소를 “업그레이드”하는 로직이 두 가지 면에서 개선되었습니다. 첫째, 새 타입이 할당되기 전에 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 객체가 **복사**되므로 주어진 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 자체는 변경되지 않습니다. 둘째, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소가 컴파일될 때, [`ValuesBase.values()`](../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드를 통해 문에 설정된 “values”에 대해서도 같은 작업이 이루어집니다.

타입이 없는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")이 다음과 같이 주어지고:

```python
bp = bindparam("some_col")
```

이 매개변수를 다음과 같이 사용하면:

```python
expr = mytable.c.col == bp
```

`bp`의 타입은 `NullType`으로 남아 있지만, `mytable.c.col`이 `String` 타입이면 이항 표현식의 오른쪽인 `expr.right`는 `String` 타입을 갖게 됩니다. 이전에는 `bp` 자체가 `String`을 타입으로 갖도록 그 자리에서 변경되었습니다.

마찬가지로 이 작업은 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")에서도 이루어집니다:

```python
stmt = mytable.update().values(col=bp)
```

위에서 `bp`는 변경되지 않은 채로 남지만 문이 실행될 때는 `String` 타입이 사용되며, 이는 `binds` 딕셔너리를 살펴보면 확인할 수 있습니다:

```python
>>> compiled = stmt.compile()
>>> compiled.binds["some_col"].type
String
```

이 기능을 사용하면 모든 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 표현식 안에 타입을 명시적으로 지정할 필요 없이, 사용자 정의 타입이 INSERT/UPDATE 문 안에서 기대한 효과를 발휘할 수 있습니다.

하위 호환성에 잠재적으로 관련되는 변경은 발생 가능성이 낮은 두 가지 시나리오를 포함합니다. 바인드 매개변수가 **복제**되므로, 사용자는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소를 생성한 뒤 그 자리에서 변경하는 것에 의존해서는 안 됩니다. 추가로, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 문 안에서 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하면서 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")이 할당 대상 열에 따라 타입이 지정되지 않는다는 사실에 의존하는 코드는 더 이상 그런 방식으로 동작하지 않습니다.

[#2850](https://www.sqlalchemy.org/trac/ticket/2850)

### 열이 ForeignKey를 통해 참조하는 열에서 타입을 안정적으로 가져올 수 있음

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 해당 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에서 참조되는 한 타입 없이 선언할 수 있으며, 참조된 열의 타입이 이 열로 복사된다는 오래된 동작이 있습니다. 문제는 이 기능이 제대로 동작한 적이 없고 유지 관리되지도 않았다는 것입니다. 핵심 문제는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 요청받기 전까지는 자신이 참조하는 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 알지 못한다는 점이었으며, 일반적으로 외래 키가 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 구성하는 데 처음 사용될 때 요청받습니다. 따라서 그 시점까지 부모 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 타입이 없거나, 더 구체적으로는 기본 타입인 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")을 갖게 됩니다.

오랜 시간이 걸렸지만, 이 기능이 마침내 받아들일 만한 수준으로 동작할 수 있도록 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체의 초기화를 재구성하는 작업이 완료되었습니다. 변경의 핵심은 [`ForeignKey.column`](../core/constraints.md#sqlalchemy.schema.ForeignKey.column "sqlalchemy.schema.ForeignKey.column") 어트리뷰트가 더 이상 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 위치를 지연 초기화하지 않는다는 것입니다. 이 시스템의 문제는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 우연히 사용될 때까지 이를 소유한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입이 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")에 머물러 있다는 것이었습니다.

새 버전에서 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")는 내부 연결(attachment) 이벤트를 사용하여 최종적으로 참조할 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 조율합니다. 따라서 참조하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관되는 순간, 이를 참조하는 모든 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에 부모 열을 초기화해야 한다는 메시지가 전송됩니다. 이 시스템은 더 복잡하지만 더 견고하게 동작합니다. 덤으로, 이제 매우 다양한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") / [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 구성 시나리오에 대한 테스트가 마련되었으며, 오류 메시지도 무려 일곱 가지의 서로 다른 오류 조건에 대해 매우 구체적으로 표시되도록 개선되었습니다.

이제 올바르게 동작하는 시나리오는 다음과 같습니다:

1. 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 같은 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관되는 즉시 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입이 존재합니다. 어느 쪽을 먼저 구성하든 관계없이 동작합니다:

   ```python
   >>> from sqlalchemy import Table, MetaData, Column, Integer, ForeignKey
   >>> metadata = MetaData()
   >>> t2 = Table("t2", metadata, Column("t1id", ForeignKey("t1.id")))
   >>> t2.c.t1id.type
   NullType()
   >>> t1 = Table("t1", metadata, Column("id", Integer, primary_key=True))
   >>> t2.c.t1id.type
   Integer()
   ```
2. 이 시스템은 이제 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에서도 동작합니다:

   ```python
   >>> from sqlalchemy import Table, MetaData, Column, Integer, ForeignKeyConstraint
   >>> metadata = MetaData()
   >>> t2 = Table(
   ...     "t2",
   ...     metadata,
   ...     Column("t1a"),
   ...     Column("t1b"),
   ...     ForeignKeyConstraint(["t1a", "t1b"], ["t1.a", "t1.b"]),
   ... )
   >>> t2.c.t1a.type
   NullType()
   >>> t2.c.t1b.type
   NullType()
   >>> t1 = Table(
   ...     "t1",
   ...     metadata,
   ...     Column("a", Integer, primary_key=True),
   ...     Column("b", Integer, primary_key=True),
   ... )
   >>> t2.c.t1a.type
   Integer()
   >>> t2.c.t1b.type
   Integer()
   ```
3. “여러 단계”에서도 동작합니다. 즉, 또 다른 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조하는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")입니다:

   ```python
   >>> from sqlalchemy import Table, MetaData, Column, Integer, ForeignKey
   >>> metadata = MetaData()
   >>> t2 = Table("t2", metadata, Column("t1id", ForeignKey("t1.id")))
   >>> t3 = Table("t3", metadata, Column("t2t1id", ForeignKey("t2.t1id")))
   >>> t2.c.t1id.type
   NullType()
   >>> t3.c.t2t1id.type
   NullType()
   >>> t1 = Table("t1", metadata, Column("id", Integer, primary_key=True))
   >>> t2.c.t1id.type
   Integer()
   >>> t3.c.t2t1id.type
   Integer()
   ```

[#1765](https://www.sqlalchemy.org/trac/ticket/1765)

## 방언 변경

### 이제 Firebird `fdb`가 기본 Firebird 방언입니다.

방언 지정자 없이(즉 `firebird://`로) 엔진을 생성하면 이제 `fdb` 방언이 사용됩니다. `fdb`는 `kinterbasdb`와 호환되는 DBAPI로, Firebird 프로젝트에 따르면 이제 공식 Python 드라이버입니다.

[#2504](https://www.sqlalchemy.org/trac/ticket/2504)

### Firebird `fdb`와 `kinterbasdb`가 기본적으로 `retaining=False`를 설정함

`fdb`와 `kinterbasdb` DBAPI는 모두 연결의 `commit()` 및 `rollback()` 메서드에 전달할 수 있는 `retaining=True` 플래그를 지원합니다. 문서화된 이 플래그의 근거는, 성능을 개선할 목적으로 DBAPI가 이후 트랜잭션에 내부 트랜잭션 상태를 재사용할 수 있게 한다는 것입니다. 그러나 더 새로운 문서는 Firebird의 “가비지 컬렉션”에 대한 분석을 언급하는데, 이에 따르면 이 플래그는 데이터베이스의 정리 작업 처리 능력에 부정적인 영향을 줄 수 있으며 그 결과 성능을 *떨어뜨리는* 것으로 보고되었습니다.

이 정보를 고려할 때 이 플래그를 실제로 어떻게 사용할 수 있는지 분명하지 않으며, 성능 향상 기능일 뿐인 것으로 보이므로 이제 기본값은 `False`입니다. [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출에 `retaining=True` 플래그를 전달하여 값을 제어할 수 있습니다. 이는 0.8.2부터 추가된 새 플래그이므로, 0.8.2를 사용하는 애플리케이션은 원하는 대로 이를 `True` 또는 `False`로 설정하기 시작할 수 있습니다.

더 보기

`sqlalchemy.dialects.firebird.fdb`

`sqlalchemy.dialects.firebird.kinterbasdb`

<https://pythonhosted.org/fdb/usage-guide.html#retaining-transactions> - “retaining” 플래그에 대한 정보.

[#2763](https://www.sqlalchemy.org/trac/ticket/2763)
