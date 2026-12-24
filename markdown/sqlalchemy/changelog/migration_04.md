<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_04.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.4의 새로운 점은?

이 문서에 관하여

이 문서는 2007년 10월 14일에 마지막으로 릴리스된 SQLAlchemy 버전 0.3과 2008년 10월 12일에 마지막으로 릴리스된 SQLAlchemy 버전 0.4 사이의 변경 사항을 설명합니다.

문서 날짜: 2008년 3월 21일

## 가장 먼저 할 일

ORM 기능을 하나라도 사용한다면 반드시 `sqlalchemy.orm`에서 임포트하세요:

```python
from sqlalchemy import *
from sqlalchemy.orm import *
```

둘째, `engine=`, `connectable=`, `bind_to=`, `something.engine`, `metadata.connect()`를 사용하던 모든 곳에서 `bind`를 사용하세요:

```python
myengine = create_engine("sqlite://")

meta = MetaData(myengine)

meta2 = MetaData()
meta2.bind = myengine

session = create_session(bind=myengine)

statement = select([table], bind=myengine)
```

다 되었나요? 좋습니다! 이제 (95%) 0.4와 호환됩니다. 0.3.10을 사용하고 있다면 이 변경을 즉시 적용할 수 있습니다. 거기서도 동작합니다.

## 모듈 임포트

0.3에서는 “`from sqlalchemy import *`”가 sqlalchemy의 모든 하위 모듈을 네임스페이스로 임포트했습니다. 버전 0.4는 더 이상 하위 모듈을 네임스페이스로 임포트하지 않습니다. 따라서 코드에 임포트를 추가해야 할 수 있습니다.

0.3에서는 다음 코드가 동작했습니다:

```python
from sqlalchemy import *

class UTCDateTime(types.TypeDecorator):
    pass
```

0.4에서는 다음과 같이 해야 합니다:

```python
from sqlalchemy import *
from sqlalchemy import types

class UTCDateTime(types.TypeDecorator):
    pass
```

## 객체 관계 매핑

### 쿼리하기

#### 새로운 Query API

Query는 생성형 인터페이스로 표준화되었습니다(이전 인터페이스도 여전히 있으며 사용 중단되었을 뿐입니다). 생성형 인터페이스의 대부분은 0.3에서도 사용할 수 있지만, 0.4의 Query는 생성형 외형에 걸맞은 내부를 갖추고 있으며 훨씬 많은 기능이 있습니다. 모든 결과 좁히기는 `filter()`와 `filter_by()`로, limit/offset은 배열 슬라이스나 `limit()`/`offset()`으로, 조인은 `join()`과 `outerjoin()`으로 합니다(또는 더 수동적으로 `select_from()`과 직접 구성한 기준으로도 할 수 있습니다).

사용 중단 경고를 피하려면 03 코드를 일부 변경해야 합니다

User.query.get_by( **kwargs )

```python
User.query.filter_by(**kwargs).first()
```

User.query.select_by( **kwargs )

```python
User.query.filter_by(**kwargs).all()
```

User.query.select()

```python
User.query.filter(xxx).all()
```

#### 새로운 프로퍼티 기반 표현식 구성 요소

ORM에서 단연 가장 체감되는 차이는, 이제 클래스 기반 어트리뷰트를 직접 사용하여 쿼리 기준을 구성할 수 있다는 것입니다. 매핑된 클래스로 작업할 때 “.c.” 접두사가 더 이상 필요하지 않습니다:

```python
session.query(User).filter(and_(User.name == "fred", User.id > 17))
```

단순한 열 기반 비교는 대단한 것이 아니지만, 클래스 어트리뷰트에는 이전에 `filter_by()`에서만 사용할 수 있던 것을 포함하여 몇 가지 새로운 “상위 수준” 구성 요소가 있습니다:

```python
# comparison of scalar relations to an instance
filter(Address.user == user)

# return all users who contain a particular address
filter(User.addresses.contains(address))

# return all users who *dont* contain the address
filter(~User.address.contains(address))

# return all users who contain a particular address with
# the email_address like '%foo%'
filter(User.addresses.any(Address.email_address.like("%foo%")))

# same, email address equals 'foo@bar.com'.  can fall back to keyword
# args for simple comparisons
filter(User.addresses.any(email_address="foo@bar.com"))

# return all Addresses whose user attribute has the username 'ed'
filter(Address.user.has(name="ed"))

# return all Addresses whose user attribute has the username 'ed'
# and an id > 5 (mixing clauses with kwargs)
filter(Address.user.has(User.id > 5, name="ed"))
```

`Column` 컬렉션은 매핑된 클래스의 `.c` 어트리뷰트에서 계속 사용할 수 있습니다. 프로퍼티 기반 표현식은 매핑된 클래스의 매핑된 프로퍼티에서만 사용할 수 있습니다. 일반 테이블과 SQL 표현식에서 생성된 selectable 객체의 열에 접근할 때는 여전히 `.c`를 사용합니다.

#### 자동 조인 별칭 지정

join()과 outerjoin()은 꽤 오래전부터 있었습니다:

```python
session.query(Order).join("items")
```

이제 별칭을 지정할 수 있습니다:

```python
session.query(Order).join("items", aliased=True).filter(Item.name="item 1").join(
    "items", aliased=True
).filter(Item.name == "item 3")
```

위 코드는 별칭을 사용하여 orders->items 조인을 두 개 생성합니다. 각각에 이어지는 `filter()` 호출은 테이블 기준을 별칭의 기준으로 조정합니다. `Item` 객체를 얻으려면 `add_entity()`를 사용하고 `id`로 각 조인을 대상으로 지정하세요:

```python
session.query(Order).join("items", id="j1", aliased=True).filter(
    Item.name == "item 1"
).join("items", aliased=True, id="j2").filter(Item.name == "item 3").add_entity(
    Item, id="j1"
).add_entity(
    Item, id="j2"
)
```

`(Order, Item, Item)` 형태의 튜플을 반환합니다.

#### 자기 참조 쿼리

이제 query.join()이 별칭을 만들 수 있습니다. 이것으로 무엇을 할 수 있을까요? 자기 참조 쿼리입니다! `Alias` 객체 없이 조인할 수 있습니다:

```python
# standard self-referential TreeNode mapper with backref
mapper(
    TreeNode,
    tree_nodes,
    properties={
        "children": relation(
            TreeNode, backref=backref("parent", remote_side=tree_nodes.id)
        )
    },
)

# query for node with child containing "bar" two levels deep
session.query(TreeNode).join(["children", "children"], aliased=True).filter_by(
    name="bar"
)
```

별칭이 지정된 조인에서 거쳐 가는 각 테이블에 기준을 추가하려면 `from_joinpoint`를 사용하여 같은 별칭 계열에 계속 조인할 수 있습니다:

```python
# search for the treenode along the path "n1/n12/n122"

# first find a Node with name="n122"
q = sess.query(Node).filter_by(name="n122")

# then join to parent with "n12"
q = q.join("parent", aliased=True).filter_by(name="n12")

# join again to the next parent with 'n1'.  use 'from_joinpoint'
# so we join from the previous point, instead of joining off the
# root table
q = q.join("parent", aliased=True, from_joinpoint=True).filter_by(name="n1")

node = q.first()
```

#### `query.populate_existing()`

`query.load()`(또는 `session.refresh()`)의 즉시 버전입니다. 쿼리에서 로드된 모든 인스턴스는 즉시 로딩된 항목을 모두 포함하여, 세션에 이미 있으면 즉시 새로 고쳐집니다:

```python
session.query(Blah).populate_existing().all()
```

### 관계

#### 업데이트/삽입에 내장된 SQL 절

`flush()` 중에 UPDATE나 INSERT 안에 바로 내장하여 SQL 절을 인라인으로 실행하려면:

```python
myobject.foo = mytable.c.value + 1

user.pwhash = func.md5(password)

order.hash = text("select hash from hashing_table")
```

연산 후 열 어트리뷰트에는 지연된 로더가 설정되므로, 다음에 접근할 때 새 값을 로드하는 SQL을 실행합니다.

#### 자기 참조 및 순환 즉시 로딩

별칭을 다루는 솜씨가 늘었으므로, `relation()`은 같은 테이블을 따라 *몇 번이든* 조인할 수 있습니다. 얼마나 깊이 들어갈지 알려 주면 됩니다. 자기 참조 `TreeNode`를 더 명확하게 살펴보겠습니다:

```python
nodes = Table(
    "nodes",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("parent_id", Integer, ForeignKey("nodes.id")),
    Column("name", String(30)),
)

class TreeNode(object):
    pass

mapper(
    TreeNode,
    nodes,
    properties={"children": relation(TreeNode, lazy=False, join_depth=3)},
)
```

그러면 다음과 같이 하면 어떻게 될까요:

```python
create_session().query(TreeNode).all()
```

? 부모에서 세 단계 깊이까지 별칭을 따라 조인합니다:

```sql
SELECT
nodes_3.id AS nodes_3_id, nodes_3.parent_id AS nodes_3_parent_id, nodes_3.name AS nodes_3_name,
nodes_2.id AS nodes_2_id, nodes_2.parent_id AS nodes_2_parent_id, nodes_2.name AS nodes_2_name,
nodes_1.id AS nodes_1_id, nodes_1.parent_id AS nodes_1_parent_id, nodes_1.name AS nodes_1_name,
nodes.id AS nodes_id, nodes.parent_id AS nodes_parent_id, nodes.name AS nodes_name
FROM nodes LEFT OUTER JOIN nodes AS nodes_1 ON nodes.id = nodes_1.parent_id
LEFT OUTER JOIN nodes AS nodes_2 ON nodes_1.id = nodes_2.parent_id
LEFT OUTER JOIN nodes AS nodes_3 ON nodes_2.id = nodes_3.parent_id
ORDER BY nodes.oid, nodes_1.oid, nodes_2.oid, nodes_3.oid
```

별칭 이름도 보기 좋고 깔끔합니다. 조인은 바로 같은 테이블을 대상으로 하든, 처음으로 다시 순환하는 다른 객체를 대상으로 하든 상관하지 않습니다. `join_depth`가 지정되면 어떤 종류의 즉시 로드 체인이든 자신에게 다시 순환할 수 있습니다. 지정되지 않으면 즉시 로딩은 순환을 만났을 때 자동으로 멈춥니다.

#### 복합 타입

이것은 Hibernate 진영에서 온 기능입니다. 복합 타입을 사용하면 둘 이상의 열(원한다면 하나의 열)로 구성되는 사용자 정의 데이터 타입을 정의할 수 있습니다. 새 타입 `Point`를 정의해 보겠습니다. x/y 좌표를 저장합니다:

```python
class Point(object):
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __composite_values__(self):
        return self.x, self.y

    def __eq__(self, other):
        return other.x == self.x and other.y == self.y

    def __ne__(self, other):
        return not self.__eq__(other)
```

`Point` 객체를 정의하는 방식은 사용자 정의 타입에 고유합니다. 생성자는 인수 목록을 받고, `__composite_values__()` 메서드는 그 인수의 시퀀스를 생성합니다. 잠시 후 보겠지만 순서는 매퍼와 일치합니다.

행마다 두 점을 저장하는 정점 테이블을 만들어 보겠습니다:

```python
vertices = Table(
    "vertices",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("x1", Integer),
    Column("y1", Integer),
    Column("x2", Integer),
    Column("y2", Integer),
)
```

그런 다음 매핑합니다! 두 개의 `Point` 객체를 저장하는 `Vertex` 객체를 만들겠습니다:

```python
class Vertex(object):
    def __init__(self, start, end):
        self.start = start
        self.end = end

mapper(
    Vertex,
    vertices,
    properties={
        "start": composite(Point, vertices.c.x1, vertices.c.y1),
        "end": composite(Point, vertices.c.x2, vertices.c.y2),
    },
)
```

복합 타입을 설정하고 나면 다른 타입과 똑같이 사용할 수 있습니다:

```python
v = Vertex(Point(3, 4), Point(26, 15))
session.save(v)
session.flush()

# works in queries too
q = session.query(Vertex).filter(Vertex.start == Point(3, 4))
```

매핑된 어트리뷰트가 표현식에서 사용될 때 SQL 절을 생성하는 방식을 정의하려면, 일반적인 연산자(`__eq__()`, `__le__()` 등)를 정의하는 자신만의 `sqlalchemy.orm.PropComparator` 서브클래스를 만들어 `composite()`에 보내세요. 복합 타입은 기본 키로도 동작하며 `query.get()`에서 사용할 수 있습니다:

```python
# a Document class which uses a composite Version
# object as primary key
document = query.get(Version(1, "a"))
```

#### `dynamic_loader()` 관계

모든 읽기 연산에 대해 살아 있는 `Query` 객체를 반환하는 `relation()`입니다. 쓰기 연산은 `append()`와 `remove()`로만 제한되며, 컬렉션에 대한 변경은 세션이 플러시될 때까지 보이지 않습니다. 이 기능은 각 쿼리 전에 플러시하는 “autoflush” 세션과 함께 사용하면 특히 편리합니다.

```python
mapper(
    Foo,
    foo_table,
    properties={
        "bars": dynamic_loader(
            Bar,
            backref="foo",
            # <other relation() opts>
        )
    },
)

session = create_session(autoflush=True)
foo = session.query(Foo).first()

foo.bars.append(Bar(name="lala"))

for bar in foo.bars.filter(Bar.name == "lala"):
    print(bar)

session.commit()
```

#### 새 옵션: `undefer_group()`, `eagerload_all()`

편리한 쿼리 옵션 두 가지입니다. `undefer_group()`은 “지연된” 열의 그룹 전체를 지연되지 않은 것으로 표시합니다:

```python
mapper(
    Class,
    table,
    properties={
        "foo": deferred(table.c.foo, group="group1"),
        "bar": deferred(table.c.bar, group="group1"),
        "bat": deferred(table.c.bat, group="group1"),
    },
)

session.query(Class).options(undefer_group("group1")).filter(...).all()
```

그리고 `eagerload_all()`은 어트리뷰트 체인을 한 번에 즉시 로딩으로 설정합니다:

```python
mapper(Foo, foo_table, properties={"bar": relation(Bar)})
mapper(Bar, bar_table, properties={"bat": relation(Bat)})
mapper(Bat, bat_table)

# eager load bar and bat
session.query(Foo).options(eagerload_all("bar.bat")).filter(...).all()
```

#### 새로운 컬렉션 API

컬렉션은 더 이상 {{{InstrumentedList}}} 프록시로 프록시되지 않으며, 멤버, 메서드, 어트리뷰트에 직접 접근합니다. 이제 데코레이터가 컬렉션에 들어오고 나가는 객체를 가로채며, 자신의 멤버십을 직접 관리하는 사용자 정의 컬렉션 클래스를 쉽게 작성할 수 있습니다. 유연한 데코레이터는 0.3의 사용자 정의 컬렉션이 사용하던 이름 있는 메서드 인터페이스도 대체하므로, 어떤 클래스든 컬렉션 컨테이너로 사용하도록 쉽게 바꿀 수 있습니다.

딕셔너리 기반 컬렉션은 이제 훨씬 사용하기 쉽고 완전히 `dict`와 비슷합니다. `dict`에서 `__iter__`를 변경할 필요가 더 이상 없으며, 새로운 내장 `dict` 타입이 많은 요구를 충족합니다:

```python
# use a dictionary relation keyed by a column
relation(Item, collection_class=column_mapped_collection(items.c.keyword))
# or named attribute
relation(Item, collection_class=attribute_mapped_collection("keyword"))
# or any function you like
relation(Item, collection_class=mapped_collection(lambda entity: entity.a + entity.b))
```

기존 0.3의 `dict` 유사 및 자유 형식 객체 파생 컬렉션 클래스는 새 API에 맞게 업데이트해야 합니다. 대부분의 경우 클래스 정의에 데코레이터 몇 개를 추가하기만 하면 됩니다.

#### 외부 테이블/서브쿼리에서의 매핑된 관계

이 기능은 0.3에서 조용히 등장했지만, 테이블에 대한 서브쿼리를 그 테이블의 별칭에 대한 서브쿼리로 변환하는 능력이 향상된 덕분에 0.4에서 개선되었습니다. 이는 즉시 로딩, 쿼리의 별칭이 지정된 조인 등에 핵심적입니다. 열이나 서브쿼리를 몇 개만 추가하면 되는 경우 select 문에 대한 매퍼를 만들 필요가 줄어듭니다:

```python
mapper(
    User,
    users,
    properties={
        "fullname": column_property(
            (users.c.firstname + users.c.lastname).label("fullname")
        ),
        "numposts": column_property(
            select([func.count(1)], users.c.id == posts.c.user_id)
            .correlate(users)
            .label("posts")
        ),
    },
)
```

일반적인 쿼리는 다음과 같습니다:

```sql
SELECT (SELECT count(1) FROM posts WHERE users.id = posts.user_id) AS count,
users.firstname || users.lastname AS fullname,
users.id AS users_id, users.firstname AS users_firstname, users.lastname AS users_lastname
FROM users ORDER BY users.oid
```

### 수평 확장(샤딩) API

[browser:/sqlalchemy/trunk/examples/sharding/attribute_shard
.py]

### 세션

#### 새로운 세션 생성 패러다임, SessionContext와 assignmapper 사용 중단

그렇습니다. 전체가 두 개의 구성 함수로 대체됩니다. 둘을 모두 사용하면 0.1 이후 가장 0.1다운 느낌(즉 가장 적은 타이핑)을 얻을 수 있습니다.

`engine`을 정의하는 바로 그곳에서(또는 어디서든) 자신만의 `Session` 클래스를 구성하세요:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

engine = create_engine("myengine://")
Session = sessionmaker(bind=engine, autoflush=True, transactional=True)

# use the new Session() freely
sess = Session()
sess.save(someobject)
sess.flush()
```

엔진 등으로 Session을 나중에 구성해야 한다면 `configure()`로 나중에 추가하세요:

```python
Session.configure(bind=create_engine(...))
```

`SessionContext`의 모든 동작과 `assignmapper`의 `query` 및 `__init__` 메서드는 새로운 `scoped_session()` 함수로 이동했으며, 이 함수는 `sessionmaker`와 `create_session()` 모두와 호환됩니다:

```python
from sqlalchemy.orm import scoped_session, sessionmaker

Session = scoped_session(sessionmaker(autoflush=True, transactional=True))
Session.configure(bind=engine)

u = User(name="wendy")

sess = Session()
sess.save(u)
sess.commit()

# Session constructor is thread-locally scoped.  Everyone gets the same
# Session in the thread when scope="thread".
sess2 = Session()
assert sess is sess2
```

스레드 로컬 `Session`을 사용할 때 반환된 클래스에는 `Session's` 인터페이스가 모두 클래스 메서드로 구현되어 있으며, “assignmapper”의 기능은 `mapper` 클래스 메서드로 사용할 수 있습니다. 이전 `objectstore` 시절과 똑같습니다….

```python
# "assignmapper"-like functionality available via ScopedSession.mapper
Session.mapper(User, users_table)

u = User(name="wendy")

Session.commit()
```

#### 세션이 다시 기본적으로 약한 참조를 사용함

이제 Session에서 weak_identity_map 플래그가 기본적으로 `True`로 설정됩니다. 외부에서 참조가 해제되고 범위를 벗어난 인스턴스는 세션에서 자동으로 제거됩니다. 그러나 “더티” 변경 사항이 있는 항목은 그 변경 사항이 플러시될 때까지 강하게 참조되며, 플러시되면 객체는 다시 약하게 참조됩니다(이는 피클 가능한 어트리뷰트 같은 ‘변경 가능한’ 타입에서도 동작합니다). 세션을 캐시처럼 사용하는 경우 weak_identity_map을 `False`로 설정하면 이전의 강한 참조 동작이 복원됩니다.

#### 자동 트랜잭션 세션

위에서 보셨겠지만 `Session`에서 `commit()`을 호출하고 있습니다. `transactional=True` 플래그는 `Session`이 항상 트랜잭션 안에 있음을 의미하며, `commit()`은 영구적으로 저장합니다.

#### 자동 플러시 세션

또한 `autoflush=True`는 `Session`이 각 `query` 전에, 그리고 `flush()`나 `commit()`을 호출할 때 `flush()`를 수행함을 의미합니다. 따라서 이제 다음이 동작합니다.

```python
Session = sessionmaker(bind=engine, autoflush=True, transactional=True)

u = User(name="wendy")

sess = Session()
sess.save(u)

# wendy is flushed, comes right back from a query
wendy = sess.query(User).filter_by(name="wendy").one()
```

#### 트랜잭션 메서드가 세션으로 이동

이제 `commit()`과 `rollback()`, 그리고 `begin()`이 `Session`에 직접 있습니다. 더 이상 어떤 용도로도 `SessionTransaction`을 사용할 필요가 없습니다(배후에는 남아 있습니다).

```python
Session = sessionmaker(autoflush=True, transactional=False)

sess = Session()
sess.begin()

# use the session

sess.commit()  # commit transaction
```

바깥쪽의 엔진 수준(즉 ORM이 아닌) 트랜잭션과 `Session`을 공유하는 것은 쉽습니다.

```python
Session = sessionmaker(autoflush=True, transactional=False)

conn = engine.connect()
trans = conn.begin()
sess = Session(bind=conn)

# ... session is transactional

# commit the outermost transaction
trans.commit()
```

#### SAVEPOINT를 사용한 중첩 세션 트랜잭션

엔진 수준과 ORM 수준에서 사용할 수 있습니다. 현재까지의 ORM 문서는 다음과 같습니다.

<https://www.sqlalchemy.org/docs/04/session.html#unitofwork_managing>

#### 2단계 커밋 세션

엔진 수준과 ORM 수준에서 사용할 수 있습니다. 현재까지의 ORM 문서는 다음과 같습니다.

<https://www.sqlalchemy.org/docs/04/session.html#unitofwork_managing>

### 상속

#### 조인이나 유니언이 없는 다형적 상속

상속에 대한 새 문서: <https://www.sqlalchemy.org/docs/04> /mappers.html#advdatamapping_mapper_inheritance_joined

#### `get()`의 더 나은 다형적 동작

조인 테이블 상속 계층 안의 모든 클래스는 기본 클래스를 사용하는 `_instance_key`, 즉 `(BaseClass, (1, ), None)`을 갖습니다. 이렇게 하면 기본 클래스에 대한 `Query`에서 `get()`을 호출할 때, 데이터베이스에 쿼리하지 않고도 현재 아이덴티티 맵에서 서브클래스 인스턴스를 찾을 수 있습니다.

### 타입

#### `sqlalchemy.types.TypeDecorator`의 사용자 지정 서브클래스

TypeDecorator를 서브클래싱하기 위한 [새로운 API](https://www.sqlalchemy.org/docs/04/types.html#types_custom)가 있습니다. 0.3 API를 사용하면 일부 경우 컴파일 오류가 발생합니다.

## SQL 표현식

### 완전히 새로워진 결정적 레이블/별칭 생성

이제 모든 “익명” 레이블과 별칭은 단순한 <name>_<number> 형식을 사용합니다. SQL이 훨씬 읽기 쉬워지고 실행 계획 옵티마이저 캐시와 호환됩니다. 튜토리얼의 몇 가지 예제를 확인해 보세요: <https://www.sqlalchemy.org/docs/04/ormtutorial.html> <https://www.sqlalchemy.org/docs/04/sqlexpression.html>

### 생성적 select() 구성 요소

이것이 `select()`를 사용하는 확실한 방법입니다. htt p://www.sqlalchemy.org/docs/04/sqlexpression.html#sql_transf orm 을 참고하세요.

### 새로운 연산자 시스템

이제 SQL 연산자와 거의 모든 SQL 키워드가 컴파일러 계층으로 추상화되었습니다. 이제 이들은 지능적으로 동작하며 타입과 백엔드를 인식합니다. 다음을 참고하세요: <https://www.sqlalchemy.org/docs/04/sqlexpression.html#sql_operators>

### 모든 `type` 키워드 인수의 이름이 `type_`으로 변경

말 그대로입니다.

```python
b = bindparam("foo", type_=String)
```

### in_ 함수가 시퀀스 또는 셀렉터블을 받도록 변경

이제 in_ 함수는 값의 시퀀스 또는 셀렉터블을 유일한 인수로 받습니다. 값을 위치 인수로 전달하는 이전 API는 여전히 동작하지만 이제 사용 중단되었습니다. 이는 다음을

```python
my_table.select(my_table.c.id.in_(1, 2, 3))
my_table.select(my_table.c.id.in_(*listOfIds))
```

다음과 같이 변경해야 함을 의미합니다

```python
my_table.select(my_table.c.id.in_([1, 2, 3]))
my_table.select(my_table.c.id.in_(listOfIds))
```

## 스키마와 리플렉션

### `MetaData`, `BoundMetaData`, `DynamicMetaData`…

0.3.x 시리즈에서 `BoundMetaData`와 `DynamicMetaData`는 `MetaData`와 `ThreadLocalMetaData`로 대체되면서 사용 중단되었습니다. 이전 이름은 0.4에서 제거되었습니다. 갱신은 간단합니다.

```text
+-------------------------------------+-------------------------+
|If You Had                           | Now Use                 |
+=====================================+=========================+
| ``MetaData``                        | ``MetaData``            |
+-------------------------------------+-------------------------+
| ``BoundMetaData``                   | ``MetaData``            |
+-------------------------------------+-------------------------+
| ``DynamicMetaData`` (with one       | ``MetaData``            |
| engine or threadlocal=False)        |                         |
+-------------------------------------+-------------------------+
| ``DynamicMetaData``                 | ``ThreadLocalMetaData`` |
| (with different engines per thread) |                         |
+-------------------------------------+-------------------------+
```

거의 사용되지 않던 `MetaData` 타입의 `name` 매개변수가 제거되었습니다. 이제 `ThreadLocalMetaData` 생성자는 인수를 받지 않습니다. 이제 두 타입 모두 `Engine` 또는 단일 `Connection`에 바인딩할 수 있습니다.

### 한 번에 처리하는 여러 테이블 리플렉션

이제 데이터베이스나 스키마 전체에서 테이블 정의를 로드하고 `Table` 객체를 자동으로 생성하는 일을 한 번에 할 수 있습니다.

```python
>>> metadata = MetaData(myengine, reflect=True)
>>> metadata.tables.keys()
['table_a', 'table_b', 'table_c', '...']
```

`MetaData`에는 로드할 수 있는 테이블의 하위 집합 지정을 포함하여 로딩 과정을 더 세밀하게 제어할 수 있는 `.reflect()` 메서드도 추가되었습니다.

## SQL 실행

### `engine`, `connectable`, `bind_to`가 이제 모두 `bind`

### `Transactions`, `NestedTransactions` 및 `TwoPhaseTransactions`

### 연결 풀 이벤트

이제 연결 풀은 새 DB-API 연결이 생성될 때, 풀에서 체크아웃될 때, 풀로 다시 체크인될 때 이벤트를 발생시킵니다. 예를 들어 이를 사용하여 새 연결에서 세션 범위의 SQL 설정 문을 실행할 수 있습니다.

### Oracle 엔진 수정

0.3.11에는 Oracle 엔진이 기본 키를 처리하는 방식에 버그가 있었습니다. 이 버그로 인해 sqlite와 같은 다른 엔진에서는 잘 동작하던 프로그램이 Oracle 엔진을 사용할 때 실패할 수 있었습니다. 0.4에서는 Oracle 엔진이 재작업되어 이러한 기본 키 문제가 수정되었습니다.

### Oracle의 출력 매개변수

```python
result = engine.execute(
    text(
        "begin foo(:x, :y, :z); end;",
        bindparams=[
            bindparam("x", Numeric),
            outparam("y", Numeric),
            outparam("z", Numeric),
        ],
    ),
    x=5,
)
assert result.out_parameters == {"y": 10, "z": 75}
```

### 연결에 바인딩된 `MetaData`, `Sessions`

`MetaData`와 `Session`은 연결에 명시적으로 바인딩할 수 있습니다.

```python
conn = engine.connect()
sess = create_session(bind=conn)
```

### 더 빠르고 더 견고한 `ResultProxy` 객체
