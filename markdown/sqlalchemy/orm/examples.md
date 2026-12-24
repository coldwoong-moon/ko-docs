<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/examples.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Core 및 ORM 예제

SQLAlchemy 배포판에는 엄선된 패턴 집합을 보여 주는 다양한 코드 예제가 포함되어 있으며, 일부는 전형적이고 일부는 그다지 전형적이지 않습니다. 모두 실행할 수 있으며 배포판의 `/examples` 디렉터리에 있습니다. 모든 예제의 설명과 소스 코드를 여기에서 볼 수 있습니다.

사용자가 기여한 것을 포함한 추가 SQLAlchemy 예제는 위키 <https://www.sqlalchemy.org/trac/wiki/UsageRecipes>에서 볼 수 있습니다.

## 매핑 레시피

### 인접 목록

인접 목록 모델을 사용하여 매핑한 딕셔너리의 딕셔너리 구조의 예입니다.

예를 들면 다음과 같습니다:

```python
node = TreeNode("rootnode")
node.append("node1")
node.append("node3")
session.add(node)
session.commit()

dump_tree(node)
```

파일 목록:adjacency_list.py

### 연관

다대다 패턴으로 연관된 두 클래스 간의 관계를 중간 클래스가 중재하는 “연관 객체” 패턴의 사용을 보여 주는 예제입니다.

파일 목록:

- [basic_association.py](https://docs.sqlalchemy.org/en/21/_modules/examples/association/basic_association.html) - “Order”와 “Item” 객체 컬렉션 사이의 다대다 관계를 보여 주며, “OrderItem”이라는 연관 객체를 통해 각각에 구매 가격을 연관시킵니다
- [dict_of_sets_with_default.py](https://docs.sqlalchemy.org/en/21/_modules/examples/association/dict_of_sets_with_default.html) - 연관 프록시의 중첩을 보여 주는 고급 연관 프록시 예제입니다. 여러 수준의 Python 컬렉션, 이 경우 문자열 키와 정수 집합 값을 가진 딕셔너리를 생성하며, 기반이 되는 매핑된 클래스를 숨깁니다.
- [proxied_association.py](https://docs.sqlalchemy.org/en/21/_modules/examples/association/proxied_association.html) - basic_association과 같은 예제에 [`sqlalchemy.ext.associationproxy`](extensions/associationproxy.md#module-sqlalchemy.ext.associationproxy "sqlalchemy.ext.associationproxy")의 사용을 추가하여 `OrderItem`에 대한 명시적 참조를 선택 사항으로 만듭니다.

### Asyncio 통합

SQLAlchemy의 asyncio 엔진 기능을 보여 주는 예제입니다.

파일 목록:

- [async_orm.py](https://docs.sqlalchemy.org/en/21/_modules/examples/asyncio/async_orm.html) - 비동기 ORM 사용을 위한 `sqlalchemy.ext.asyncio.AsyncSession` 객체의 사용을 보여 줍니다.
- [async_orm_writeonly.py](https://docs.sqlalchemy.org/en/21/_modules/examples/asyncio/async_orm_writeonly.html) - asyncio에서 ORM 컬렉션을 더 간단하게 처리하기 위해 **쓰기 전용 관계**를 사용하는 것을 보여 줍니다.
- [basic.py](https://docs.sqlalchemy.org/en/21/_modules/examples/asyncio/basic.html) - asyncio 엔진 / 연결 인터페이스를 보여 줍니다.
- [gather_orm_statements.py](https://docs.sqlalchemy.org/en/21/_modules/examples/asyncio/gather_orm_statements.html) - 여러 asyncio 데이터베이스 연결에서 `asyncio.gather()`를 사용하여 많은 문을 동시에 실행하고, ORM 결과를 단일 `AsyncSession`으로 병합하는 방법을 보여 줍니다.
- [greenlet_orm.py](https://docs.sqlalchemy.org/en/21/_modules/examples/asyncio/greenlet_orm.html) - 선택적 run_sync() 메서드를 포함하여, 비동기 ORM 사용을 위한 sqlalchemy.ext.asyncio.AsyncSession 객체의 사용을 보여 줍니다.

### 방향 그래프

방향 그래프 구조의 영속화 예입니다. 그래프는 간선의 컬렉션으로 저장되며, 각 간선은 노드 테이블의 “하위” 노드와 “상위” 노드를 모두 참조합니다. 기본적인 영속화와 하위 이웃 및 상위 이웃에 대한 쿼리를 보여 줍니다:

```python
n2 = Node(2)
n5 = Node(5)
n2.add_neighbor(n5)
print(n2.higher_neighbors())
```

파일 목록:directed_graph.py

### 딕셔너리로 사용하는 동적 관계

“동적” 관계 위에 딕셔너리와 유사한 파사드를 두어, 전체 컬렉션을 한꺼번에 로드하지 않고 큰 컬렉션에 대해 딕셔너리 연산(단순한 문자열 키를 가정)을 할 수 있게 하는 방법을 보여 줍니다.

파일 목록:dynamic_dict.py

### 범용 연관

여러 타입의 부모를 특정 자식 객체와 연관시키는 다양한 방법을 보여 줍니다.

예제는 모두 declarative 확장을 declarative 믹스인과 함께 사용합니다. 각 예제는 마지막에 동일한 사용 사례를 제시합니다. 두 클래스 `Customer`와 `Supplier`는 모두 `HasAddresses` 믹스인의 서브클래스이며, 이 믹스인은 부모 클래스에 `Address` 객체를 담는 `addresses` 컬렉션이 제공되도록 합니다.

[discriminator_on_association.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/discriminator_on_association.html) 스크립트와 [generic_fk.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/generic_fk.html) 스크립트는 2007년 블로그 글 [Polymorphic Associations with SQLAlchemy](https://techspot.zzzeek.org/2007/05/29/polymorphic-associations-with-sqlalchemy/)에서 제시한 레시피의 현대화된 버전입니다.

파일 목록:

- [discriminator_on_association.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/discriminator_on_association.html) - 모든 부모 테이블이 참조하는 단일 대상 테이블과 단일 연관 테이블을 사용하여 제네릭 연관을 제공하는 믹스인을 보여 줍니다. 연관 테이블에는 연관 테이블의 각 특정 행에 어떤 타입의 부모 객체가 연관되는지 결정하는 “판별자” 열이 포함되어 있습니다.
- [generic_fk.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/generic_fk.html) - Django, ROR 등과 같은 인기 있는 프레임워크와 비슷한 방식의 이른바 “제네릭 외래 키”를 보여 줍니다. 이 접근 방식은 “외래 키” 열이 실제로 특정 테이블을 참조하도록 제약되지 않는다는 점에서 표준 참조 무결성 관행을 우회합니다. 대신 애플리케이션 내 로직을 사용하여 어떤 테이블이 참조되는지 결정합니다.
- [table_per_association.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/table_per_association.html) - 각 부모 클래스에 대해 개별적으로 생성된 연관 테이블을 통해 제네릭 연관을 제공하는 믹스인을 보여 줍니다. 연관된 객체 자체는 모든 부모가 공유하는 단일 테이블에 영속화됩니다.
- [table_per_related.py](https://docs.sqlalchemy.org/en/21/_modules/examples/generic_associations/table_per_related.html) - 개별 테이블 안에 연관 객체를 영속화하는 제네릭 연관을 보여 줍니다. 각 테이블은 특정 부모 클래스를 대신하여 해당 객체를 영속화하기 위해 생성됩니다.

### 구체화된 경로

SQLAlchemy ORM을 사용하여 계층 데이터를 위한 “구체화된 경로” 패턴을 보여 줍니다.

파일 목록:

- [materialized_paths.py](https://docs.sqlalchemy.org/en/21/_modules/examples/materialized_paths/materialized_paths.html) - “구체화된 경로” 패턴을 보여 줍니다.

### 중첩 집합

SQLAlchemy ORM을 사용하여 계층 데이터를 위한 “중첩 집합” 패턴을 구현하는 기초적인 방법을 보여 줍니다.

파일 목록:

- [nested_sets.py](https://docs.sqlalchemy.org/en/21/_modules/examples/nested_sets/nested_sets.html) - Celko의 “중첩 집합” 트리 구조입니다.

### 성능

다양한 SQLAlchemy 사용 사례를 위한 성능 프로파일링 스위트입니다.

각 스위트는 특정한 성능 프로파일과 관련 의미를 가진 특정 사용 사례에 초점을 맞춥니다.

- 대량 삽입
- 트랜잭션이 있거나 없는 개별 삽입
- 많은 수의 행 가져오기
- 짧은 쿼리 많이 실행하기

모든 스위트에는 Core 사용과 ORM 사용을 모두 보여 주는 다양한 사용 패턴이 포함되어 있으며, 일반적으로 성능이 가장 나쁜 것부터 가장 좋은 것 순서로 정렬되어 있습니다. 이는 SQLAlchemy가 제공하는 기능의 양과 반대로, 즉 가장 많은 것부터 가장 적은 것 순서입니다(이 두 가지는 일반적으로 완벽하게 대응합니다).

개별 스위트를 실행할 수 있게 하는 명령줄 도구가 패키지 수준에서 제공됩니다:

```python
$ python -m examples.performance --help
usage: python -m examples.performance [-h] [--test TEST] [--dburl DBURL]
                                      [--num NUM] [--profile] [--dump]
                                      [--echo]

                                      {bulk_inserts,large_resultsets,single_inserts}

positional arguments:
  {bulk_inserts,large_resultsets,single_inserts}
                        suite to run

optional arguments:
  -h, --help            show this help message and exit
  --test TEST           run specific test name
  --dburl DBURL         database URL, default sqlite:///profile.db
  --num NUM             Number of iterations/items/etc for tests;
                        default is module-specific
  --profile             run profiling and dump call counts
  --dump                dump full call profile (implies --profile)
  --echo                Echo SQL output
```

실행 예는 다음과 같습니다:

```python
$ python -m examples.performance bulk_inserts
```

또는 옵션을 사용하면 다음과 같습니다:

```python
$ python -m examples.performance bulk_inserts \
    --dburl mysql+mysqldb://scott:tiger@localhost/test \
    --profile --num 1000
```

더 보기

[SQLAlchemy를 사용하는 애플리케이션을 프로파일링하려면 어떻게 하나요?](../faq/performance.md#faq-how-to-profile)

#### 파일 목록

파일 목록:

- [__main__.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/__main__.html) - examples/performance 패키지를 스크립트로 실행할 수 있게 합니다.
- [bulk_inserts.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/bulk_inserts.html) - 이 일련의 테스트는 많은 수의 행을 대량으로 INSERT하는 여러 방법을 보여 줍니다.
- [bulk_updates.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/bulk_updates.html) - 이 일련의 테스트는 많은 수의 행을 대량으로 UPDATE하는 여러 방법을 보여 줍니다(작성 중입니다! 현재는 테스트가 하나뿐입니다)
- [large_resultsets.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/large_resultsets.html) - 이 일련의 테스트에서는 매우 작고 단순한 행을 많이 로드하는 시간을 살펴봅니다.
- [short_selects.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/short_selects.html) - 이 일련의 테스트는 기본 키로 단일 레코드를 SELECT하는 여러 방법을 보여 줍니다
- [single_inserts.py](https://docs.sqlalchemy.org/en/21/_modules/examples/performance/single_inserts.html) - 이 일련의 테스트에서는 별개의 트랜잭션 안에서 행을 삽입한 다음 본질적으로 “닫힌” 상태로 돌아가는 메서드를 살펴봅니다. 이는 데이터베이스 연결을 시작하고, 행을 삽입하고, 커밋하고, 닫는 API 호출과 비슷합니다.

#### 시간을 측정하며 모든 테스트 실행하기

이것이 실행의 기본 형식입니다:

```python
$ python -m examples.performance single_inserts
Tests to run: test_orm_commit, test_bulk_save,
              test_bulk_insert_dictionaries, test_core,
              test_core_query_caching, test_dbapi_raw_w_connect,
              test_dbapi_raw_w_pool

test_orm_commit : Individual INSERT/COMMIT pairs via the
    ORM (10000 iterations); total time 13.690218 sec
test_bulk_save : Individual INSERT/COMMIT pairs using
    the "bulk" API  (10000 iterations); total time 11.290371 sec
test_bulk_insert_dictionaries : Individual INSERT/COMMIT pairs using
    the "bulk" API with dictionaries (10000 iterations);
    total time 10.814626 sec
test_core : Individual INSERT/COMMIT pairs using Core.
    (10000 iterations); total time 9.665620 sec
test_core_query_caching : Individual INSERT/COMMIT pairs using Core
    with query caching (10000 iterations); total time 9.209010 sec
test_dbapi_raw_w_connect : Individual INSERT/COMMIT pairs w/ DBAPI +
    connection each time (10000 iterations); total time 9.551103 sec
test_dbapi_raw_w_pool : Individual INSERT/COMMIT pairs w/ DBAPI +
    connection pool (10000 iterations); total time 8.001813 sec
```

#### 개별 테스트의 프로파일 덤프하기

모든 테스트에 대해, 또는 더 흔하게는 개별 테스트에 대해 Python 프로파일 출력을 덤프할 수 있습니다:

```python
$ python -m examples.performance single_inserts --test test_core --num 1000 --dump
Tests to run: test_core
test_core : Individual INSERT/COMMIT pairs using Core. (1000 iterations); total fn calls 186109
         186109 function calls (186102 primitive calls) in 1.089 seconds

   Ordered by: internal time, call count

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
     1000    0.634    0.001    0.634    0.001 {method 'commit' of 'sqlite3.Connection' objects}
     1000    0.154    0.000    0.154    0.000 {method 'execute' of 'sqlite3.Cursor' objects}
     1000    0.021    0.000    0.074    0.000 /Users/classic/dev/sqlalchemy/lib/sqlalchemy/sql/compiler.py:1950(_get_colparams)
     1000    0.015    0.000    0.034    0.000 /Users/classic/dev/sqlalchemy/lib/sqlalchemy/engine/default.py:503(_init_compiled)
        1    0.012    0.012    1.091    1.091 examples/performance/single_inserts.py:79(test_core)

    ...
```

#### 직접 스위트 작성하기

프로파일러 스위트 시스템은 확장할 수 있으며 직접 만든 테스트 집합에 적용할 수 있습니다. 이는 성능이 중요한 루틴 집합에 적합한 방식을 결정하는 데 사용할 수 있는 유용한 기법입니다. 예를 들어 여러 종류의 로딩 간의 차이를 프로파일링하려면 다음 내용으로 `test_loads.py` 파일을 만들 수 있습니다:

```python
from examples.performance import Profiler
from sqlalchemy import Integer, Column, create_engine, ForeignKey
from sqlalchemy.orm import relationship, joinedload, subqueryload, Session
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()
engine = None
session = None

class Parent(Base):
    __tablename__ = "parent"
    id = Column(Integer, primary_key=True)
    children = relationship("Child")

class Child(Base):
    __tablename__ = "child"
    id = Column(Integer, primary_key=True)
    parent_id = Column(Integer, ForeignKey("parent.id"))

# Init with name of file, default number of items
Profiler.init("test_loads", 1000)

@Profiler.setup_once
def setup_once(dburl, echo, num):
    "setup once.  create an engine, insert fixture data"
    global engine
    engine = create_engine(dburl, echo=echo)
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    sess = Session(engine)
    sess.add_all(
        [
            Parent(children=[Child() for j in range(100)])
            for i in range(num)
        ]
    )
    sess.commit()

@Profiler.setup
def setup(dburl, echo, num):
    "setup per test.  create a new Session."
    global session
    session = Session(engine)
    # pre-connect so this part isn't profiled (if we choose)
    session.connection()

@Profiler.profile
def test_lazyload(n):
    "load everything, no eager loading."

    for parent in session.query(Parent):
        parent.children

@Profiler.profile
def test_joinedload(n):
    "load everything, joined eager loading."

    for parent in session.query(Parent).options(joinedload("children")):
        parent.children

@Profiler.profile
def test_subqueryload(n):
    "load everything, subquery eager loading."

    for parent in session.query(Parent).options(subqueryload("children")):
        parent.children

if __name__ == "__main__":
    Profiler.main()
```

새 스크립트를 직접 실행할 수 있습니다:

```python
$ python test_loads.py  --dburl postgresql+psycopg2://scott:tiger@localhost/test
Running setup once...
Tests to run: test_lazyload, test_joinedload, test_subqueryload
test_lazyload : load everything, no eager loading. (1000 iterations); total time 11.971159 sec
test_joinedload : load everything, joined eager loading. (1000 iterations); total time 2.754592 sec
test_subqueryload : load everything, subquery eager loading. (1000 iterations); total time 2.977696 sec
```

### Space Invaders

SQLite를 상태 기계로 사용하는 Space Invaders 게임입니다.

원래 2012년에 개발되었습니다. Python 3에서 작동하도록 조정되었습니다.

ASCII 아트를 사용하여 텍스트 콘솔에서 실행됩니다.

![../../../../sqlalchemy/_images/space_invaders.jpg.webp](../../../sqlalchemy/_images/space_invaders.jpg.webp)

실행하려면 다음과 같이 합니다:

```python
$ python -m examples.space_invaders.space_invaders
```

실행되는 동안 로그에서 SQL 출력을 지켜보세요:

```python
$ tail -f space_invaders.log
```

즐겨 보세요!

파일 목록:space_invaders.py

### 객체 버전 관리

#### 이력 테이블을 사용한 버전 관리

엔티티의 버전 테이블을 생성하고 각 변경의 레코드를 저장하는 확장을 보여 줍니다. 주어진 확장은 대상 객체의 과거 버전을 나타내는 익명 “이력” 클래스를 생성합니다.

별도의 이력 테이블을 사용하지 않고 업데이트를 같은 테이블의 새 행으로 기록하는 [시간별 행을 사용한 버전 관리](#examples-versioned-rows) 예제와 비교하세요.

사용법은 SQLAlchemy의 내부 pytest 플러그인을 사용하여 실행하는 단위 테스트 모듈 `test_versioning.py`를 통해 보여 줍니다:

```python
$ pytest test/base/test_examples.py
```

declarative를 사용한 사용 예의 일부입니다:

```python
from history_meta import Versioned, versioned_session

class Base(DeclarativeBase):
    pass

class SomeClass(Versioned, Base):
    __tablename__ = "sometable"

    id = Column(Integer, primary_key=True)
    name = Column(String(50))

    def __eq__(self, other):
        assert type(other) is SomeClass and other.id == self.id

Session = sessionmaker(bind=engine)
versioned_session(Session)

sess = Session()
sc = SomeClass(name="sc1")
sess.add(sc)
sess.commit()

sc.name = "sc1modified"
sess.commit()

assert sc.version == 2

SomeClassHistory = SomeClass.__history_mapper__.class_

assert sess.query(SomeClassHistory).filter(
    SomeClassHistory.version == 1
).all() == [SomeClassHistory(version=1, name="sc1")]
```

`Versioned` 믹스인은 declarative와 함께 작동하도록 설계되었습니다. 확장을 고전적 매퍼와 함께 사용하려면 `_history_mapper` 함수를 적용할 수 있습니다:

```python
from history_meta import _history_mapper

m = mapper(SomeClass, sometable)
_history_mapper(m)

SomeHistoryClass = SomeClass.__history_mapper__.class_
```

버전 관리 예제는 [버전 카운터 구성하기](versioning.md#mapper-version-counter)에 문서화된 ORM 낙관적 동시성 기능과도 통합됩니다. 이 기능을 활성화하려면 `Versioned.use_mapper_versioning` 플래그를 True로 설정하세요:

```python
class SomeClass(Versioned, Base):
    __tablename__ = "sometable"

    use_mapper_versioning = True

    id = Column(Integer, primary_key=True)
    name = Column(String(50))

    def __eq__(self, other):
        assert type(other) is SomeClass and other.id == self.id
```

위에서 같은 버전 식별자를 가진 `SomeClass`의 두 인스턴스가 업데이트되어 동시에 UPDATE를 위해 데이터베이스로 전송되면, 데이터베이스 격리 수준이 두 UPDATE 문의 진행을 허용하더라도 하나는 더 이상 마지막으로 알려진 버전 식별자에 대한 것이 아니므로 실패합니다.

파일 목록:

- [history_meta.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_history/history_meta.html) - 버전이 지정된 믹스인 클래스와 기타 유틸리티입니다.
- [test_versioning.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_history/test_versioning.html) - `history_meta.py` 모듈 함수의 사용을 보여 주는 단위 테스트입니다.

#### 시간별 행을 사용한 버전 관리

처음에는 행에 대한 UPDATE로 해석될 변경을 가로채어 새 행의 INSERT로 바꾸고, 이전 행을 과거 버전으로 그대로 남겨 두는 기법을 보여 주는 여러 예제입니다.

별도의 이력 테이블에 이력 행을 기록하는 [이력 테이블을 사용한 버전 관리](#examples-versioned-history) 예제와 비교하세요.

파일 목록:

- [versioned_map.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_rows/versioned_map.html) - [수직 어트리뷰트 매핑](#examples-vertical-tables) 예제에 나타난 것과 같은 “수직 테이블” 구조의 개념을 중심으로 만들어진 versioned_rows 예제의 변형입니다.
- [versioned_rows.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_rows/versioned_rows.html) - 객체의 변경을 가로채어 단일 행에 대한 UPDATE 문을 INSERT 문으로 바꾸는 방법을 보여 줍니다. 이를 통해 이전 행은 그대로 유지하면서 새 데이터가 있는 새 행이 삽입됩니다.
- [versioned_rows_w_versionid.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_rows/versioned_rows_w_versionid.html) - 객체의 변경을 가로채어 단일 행에 대한 UPDATE 문을 INSERT 문으로 바꾸는 방법을 보여 줍니다. 이를 통해 이전 행은 그대로 유지하면서 새 데이터가 있는 새 행이 삽입됩니다.
- [versioned_update_old_row.py](https://docs.sqlalchemy.org/en/21/_modules/examples/versioned_rows/versioned_update_old_row.html) - `versioned_rows.py`와 같은 UPDATE를 INSERT로 바꾸는 기법을 보여 주지만, 타임스탬프를 변경하기 위해 **이전** 행에 대한 UPDATE도 내보냅니다. 쿼리를 가장 최신 버전으로만 제한하는 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅도 포함합니다.

### 수직 어트리뷰트 매핑

“수직 테이블” 매핑을 보여 줍니다.

“수직 테이블”은 객체의 개별 어트리뷰트를 테이블의 별개 행으로 저장하는 기법을 가리킵니다. “수직 테이블” 기법은 단순한 쿼리 제어와 간결함을 희생하면서 다양한 어트리뷰트 집합을 가질 수 있는 객체를 저장하는 데 사용됩니다. 사용자가 만든 구조를 유연하게 표현하기 위해 콘텐츠/문서 관리 시스템에서 흔히 볼 수 있습니다.

이 방식의 두 가지 변형을 제시합니다. 두 번째 변형에서 각 행은 정수, 문자열, 날짜처럼 어트리뷰트에 저장된 정보의 타입에 관한 정보를 담은 “데이터 타입”을 참조합니다.

예:

```python
shrew = Animal("shrew")
shrew["cuteness"] = 5
shrew["weasel-like"] = False
shrew["poisonous"] = True

session.add(shrew)
session.flush()

q = session.query(Animal).filter(
    Animal.facts.any(
        and_(AnimalFact.key == "weasel-like", AnimalFact.value == True)
    )
)
print("weasel-like animals", q.all())
```

파일 목록:

- [dictlike-polymorphic.py](https://docs.sqlalchemy.org/en/21/_modules/examples/vertical/dictlike-polymorphic.html) - 다형적 값을 가진 수직 테이블을 딕셔너리로 매핑합니다.
- [dictlike.py](https://docs.sqlalchemy.org/en/21/_modules/examples/vertical/dictlike.html) - 수직 테이블을 딕셔너리로 매핑합니다.

## 상속 매핑 레시피

### 기본 상속 매핑

[클래스 상속 계층 매핑하기](inheritance.md#inheritance-toplevel)에서 설명하는 단일 테이블 상속, 조인 테이블 상속, 구체 테이블 상속의 작동하는 예제입니다.

파일 목록:

- [concrete.py](https://docs.sqlalchemy.org/en/21/_modules/examples/inheritance/concrete.html) - 구체 테이블(클래스별 테이블) 상속 예제입니다.
- [joined.py](https://docs.sqlalchemy.org/en/21/_modules/examples/inheritance/joined.html) - 조인된 테이블(서브클래스별 테이블) 상속 예제입니다.
- [single.py](https://docs.sqlalchemy.org/en/21/_modules/examples/inheritance/single.html) - 단일 테이블(계층 구조별 테이블) 상속 예제입니다.

## 특수 API

### 어트리뷰트 계측

SQLAlchemy의 어트리뷰트 관리 시스템에 대한 수정을 보여 주는 예제입니다.

파일 목록:

- [active_column_defaults.py](https://docs.sqlalchemy.org/en/21/_modules/examples/custom_attributes/active_column_defaults.html) - Core 열 기본값과 함께 [`AttributeEvents.init_scalar()`](events.md#sqlalchemy.orm.AttributeEvents.init_scalar "sqlalchemy.orm.AttributeEvents.init_scalar") 이벤트를 사용하여, 설정되지 않은 어트리뷰트에 접근할 때 기본값을 자동으로 생성하는 ORM 객체를 제공하는 것을 보여 줍니다.
- [custom_management.py](https://docs.sqlalchemy.org/en/21/_modules/examples/custom_attributes/custom_management.html) - [`sqlalchemy.ext.instrumentation`](extensions/instrumentation.md#module-sqlalchemy.ext.instrumentation "sqlalchemy.ext.instrumentation") 확장 패키지를 사용한 사용자 정의 클래스 계측을 보여 줍니다.
- [listen_for_events.py](https://docs.sqlalchemy.org/en/21/_modules/examples/custom_attributes/listen_for_events.html) - 계측된 모든 어트리뷰트에 이벤트를 연결하고 변경 이벤트를 수신하는 방법을 보여 줍니다.

### 수평 샤딩

SQLAlchemy 샤딩 API를 사용하는 기본 예제입니다. 샤딩은 여러 데이터베이스에 걸쳐 데이터를 수평으로 확장하는 것을 가리킵니다.

“샤딩된” 매핑의 기본 구성 요소는 다음과 같습니다.

- 각각 “샤드 id”가 할당된 여러 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스. 이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스들은 서로 다른 데이터베이스를 참조하거나, 같은 데이터베이스 안의 서로 다른 스키마/계정을 참조할 수 있으며, 사용할 때 서로 다른 스키마나 테이블에 접근하게 하는 옵션만으로 구별될 수도 있습니다.
- 저장할 인스턴스가 주어지면 단일 샤드 id를 반환할 수 있는 함수. 이를 “shard_chooser”라고 합니다
- 특정 인스턴스 식별자에 적용되는 샤드 id의 리스트를 반환할 수 있는 함수. 이를 “id_chooser”라고 합니다. 모든 샤드 id를 반환하면 모든 샤드를 검색합니다.
- 특정 Query가 주어지면 시도할 샤드 id의 리스트를 반환할 수 있는 함수(“query_chooser”). 모든 샤드 id를 반환하면 모든 샤드를 쿼리하고 결과를 합칩니다.

이 예제에서는 대륙별로 날씨 데이터를 수용하는 같은 기본 예제에 서로 다른 종류의 샤드를 사용합니다. 예제 shard_chooser 함수, id_chooser 함수, query_chooser 함수를 제공합니다. query_chooser는 요청되는 단일 샤드를 결정하려고 시도하기 위해 SQL 표현식 요소를 검사하는 것을 보여 줍니다.

범용 샤딩 루틴의 구성은 여러 데이터베이스에 인스턴스를 구성하는 문제에 대한 야심 찬 접근 방식입니다. 더 평이한 대안으로, “distinct entity” 방식은 명시적으로 객체를 서로 다른 테이블(그리고 잠재적으로 데이터베이스 노드)에 할당하는 간단한 방법이며, 위키의 [EntityName](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/EntityName)에 설명되어 있습니다.

파일 목록:

- [asyncio.py](https://docs.sqlalchemy.org/en/21/_modules/examples/sharding/asyncio.html) - asyncio와 함께 사용되는 샤딩 API를 보여 줍니다.
- [separate_databases.py](https://docs.sqlalchemy.org/en/21/_modules/examples/sharding/separate_databases.html) - 별개의 SQLite 데이터베이스를 사용하는 샤딩을 보여 줍니다.
- [separate_schema_translates.py](https://docs.sqlalchemy.org/en/21/_modules/examples/sharding/separate_schema_translates.html) - 여러 스키마가 있는 단일 데이터베이스를 사용하는 샤딩을 보여 주며, 각 샤드에 서로 다른 “schema_translates_map”을 사용할 수 있습니다.
- [separate_tables.py](https://docs.sqlalchemy.org/en/21/_modules/examples/sharding/separate_tables.html) - 단일 SQLite 데이터베이스를 사용하지만 명명 규칙을 사용하는 여러 테이블이 있는 샤딩을 보여 줍니다.

## Core 확장하기

### SELECT, INSERT 등의 문 확장하기

SQL 표준이 아닌 새 절 `QUALIFY`를 포함하도록 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 확장하는 자세한 예제입니다.

이 예제는 [사용자 정의 SQL 구성 요소와 컴파일 확장](../core/compiler.md#sqlalchemy-ext-compiler-toplevel)과 [`SyntaxExtension`](../core/compiler.md#sqlalchemy.sql.SyntaxExtension "sqlalchemy.sql.SyntaxExtension")이라는 확장을 모두 보여 줍니다.

파일 목록:qualify.py test_qualify.py

## ORM 확장하기

### ORM 쿼리 이벤트

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 [2.0 스타일](../glossary.md#term-2.0-style) 사용과 함께 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")가 사용하는 ORM SELECT 동작과, [1.x 스타일](../glossary.md#term-1.x-style) [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 사용하는 ORM SELECT 동작의 보강을 보여 주는 레시피입니다.

예제에는 [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션과 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅의 시연이 포함됩니다.

SQLAlchemy 1.4부터 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 통합되었으므로 이 두 객체는 거의 같습니다.

파일 목록:

- [filter_public.py](https://docs.sqlalchemy.org/en/21/_modules/examples/extending_query/filter_public.html) - 특정 타입의 엔티티에 적용되는 전역 기준을 보여 줍니다.
- [temporal_range.py](https://docs.sqlalchemy.org/en/21/_modules/examples/extending_query/temporal_range.html) - 선택된 엔티티에 적용될 사용자 정의 쿼리별 기준을 보여 줍니다.

### Dogpile 캐싱

[dogpile.cache](https://dogpilecache.sqlalchemy.org/) 기능을 ORM 쿼리에 내장하여, 완전한 캐시 제어와 함께 장기 캐시에서 “지연 로드된” 어트리뷰트를 가져올 수 있게 하는 방법을 보여 줍니다.

이 데모에서는 다음 기법을 보여 줍니다.

- [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅 사용
- 데이터베이스 대신 사용자 정의 캐시 원본에서 가져오도록 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 우회하는 기본 기법.
- 고정된 구성 집합을 전역적으로 제어할 수 있게 하는 “region”을 사용하는 dogpile.cache의 기초적인 캐싱.
- 사용자 정의 `UserDefinedOption` 객체를 사용하여 문 객체의 옵션 구성.

더 보기

[문 다시 실행하기](session_events.md#do-orm-execute-re-executing) - 여기서 제시한 기법의 일반적인 예제를 포함합니다.

예를 들면 다음과 같습니다:

```python
# query for Person objects, specifying cache
stmt = select(Person).options(FromCache("default"))

# specify that each Person's "addresses" collection comes from
# cache too
stmt = stmt.options(RelationshipCache(Person.addresses, "default"))

# execute and results
result = session.execute(stmt)

print(result.scalars().all())
```

실행하려면 SQLAlchemy와 dogpile.cache가 모두 설치되어 있거나 현재 PYTHONPATH에 있어야 합니다. 데모는 데이터 파일을 위한 로컬 디렉터리를 만들고, 초기 데이터를 삽입하고, 실행됩니다. 데모를 두 번째로 실행하면 이미 있는 캐시 파일을 활용하며, 두 테이블에 대한 SQL 문이 정확히 하나만 내보내집니다. 그러나 표시되는 결과는 모두 캐시에서 가져오는 수십 개의 지연 로드를 사용합니다.

데모 스크립트 자체는 상대 임포트가 작동하도록 복잡도 순서대로 Python 모듈로 실행합니다:

```python
$ python -m examples.dogpile_caching.helloworld

$ python -m examples.dogpile_caching.relationship_caching

$ python -m examples.dogpile_caching.advanced

$ python -m examples.dogpile_caching.local_session_caching
```

파일 목록:

- [environment.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/environment.html) - 데이터 / 캐시 파일 경로와 구성을 설정하고, 필요하면 픽스처 데이터를 준비합니다.
- [caching_query.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/caching_query.html) - SQLAlchemy에서 Dogpile 캐싱을 사용할 수 있게 하는 함수와 클래스를 나타냅니다. FromCache라는 쿼리 옵션을 도입합니다.
- [model.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/model.html) - 여러 Address 객체를 가진 Person을 나타내는 데이터 모델이며, 각 Address에는 PostalCode, City, Country가 있습니다.
- [fixture_data.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/fixture_data.html) - 일부 샘플 데이터를 설치합니다. 여기에는 몇몇 미국/캐나다 도시의 소수의 우편 번호가 있습니다. 그런 다음 각각 무작위로 선택된 우편 번호를 가진 Person 레코드 100개가 설치됩니다.
- [helloworld.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/helloworld.html) - 일부 데이터를 로드하고 결과를 캐시하는 방법을 보여 줍니다.
- [relationship_caching.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/relationship_caching.html) - 지연 로드가 캐시에서 로드되도록 관계 엔드포인트에 캐시 옵션을 추가하는 방법을 보여 줍니다.
- [advanced.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/advanced.html) - 프런트엔드 로딩, 캐시 무효화, 컬렉션 캐싱을 포함하여 FromCache 옵션과 결합된 Query의 사용을 보여 줍니다.
- [local_session_caching.py](https://docs.sqlalchemy.org/en/21/_modules/examples/dogpile_caching/local_session_caching.html) - 이 예제는 현재 세션에 로컬인 딕셔너리에 데이터를 영속화하는 새 dogpile.cache 백엔드를 생성합니다. 세션을 remove()하면 캐시가 사라집니다.
