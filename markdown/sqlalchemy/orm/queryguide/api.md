<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [관계 로딩 기법](relationships.md) | 다음: [레거시 Query API](query.md)

# 쿼리를 위한 ORM API 기능

## ORM 로더 옵션

로더 옵션은 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체나 비슷한 SQL 구성 요소의 [`Select.options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 메서드에 전달될 때 열 지향 어트리뷰트와 관계 지향 어트리뷰트 모두의 로딩에 영향을 주는 객체입니다. 로더 옵션의 대부분은 [`Load`](relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 계층에서 파생됩니다. 로더 옵션 사용에 관한 완전한 개요는 아래에 연결된 섹션을 참고하세요.

더 보기

- [열 로딩 옵션](columns.md#loading-columns) - 열 매핑 어트리뷰트와 SQL 표현식 매핑 어트리뷰트가 로드되는 방식에 영향을 주는 매퍼 옵션과 로딩 옵션을 자세히 설명합니다
- [관계 로딩 기법](relationships.md#loading-toplevel) - [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매핑 어트리뷰트가 로드되는 방식에 영향을 주는 관계 옵션과 로딩 옵션을 자세히 설명합니다

## ORM 실행 옵션

ORM 수준 실행 옵션은 문 실행과 연관시킬 수 있는 키워드 옵션입니다. [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 같은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드가 받는 딕셔너리 인수인 [`Session.execute.execution_options`](../session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute") 매개변수를 사용하거나, 임의의 키워드 인수로 받는 [`Executable.execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드를 사용하여 호출할 문 자체와 직접 연관시킬 수 있습니다.

ORM 수준 옵션은 [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 문서화된 Core 수준 실행 옵션과 구별됩니다. 아래에서 설명하는 ORM 옵션은 Core 수준 메서드 [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")나 [`Engine.execution_options()`](../../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")와 호환되지 **않는다**는 점에 유의하는 것이 중요합니다. [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 사용 중인 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되어 있더라도 이 수준에서는 옵션이 무시됩니다.

이 섹션에서는 예제에 [`Executable.execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드 스타일을 사용합니다.

### 기존 객체 채우기(populate_existing)

`populate_existing` 실행 옵션은 로드되는 모든 행에 대해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 대응하는 인스턴스가 완전히 새로 고쳐지도록 보장합니다. 즉 객체 안의 기존 데이터(대기 중인 변경 포함)를 모두 지우고 결과에서 로드된 데이터로 교체합니다.

사용 예는 다음과 같습니다:

```pycon+sql
>>> stmt = select(User).execution_options(populate_existing=True)
>>> result = session.execute(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
...
```

보통 ORM 객체는 한 번만 로드되며, 이후 결과 행의 기본 키와 일치하더라도 그 행은 객체에 적용되지 않습니다. 이는 객체의 대기 중인, 플러시되지 않은 변경을 보존하고, 이미 있는 데이터를 새로 고치는 오버헤드와 복잡성을 피하기 위한 것입니다. [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 고도로 격리된 트랜잭션이라는 기본 작업 모델을 가정하며, 로컬에서 가하는 변경 외에 트랜잭션 안에서 데이터가 변경될 것으로 예상되는 정도까지, 그런 사용 사례는 이 메서드 같은 명시적인 단계를 사용하여 처리합니다.

`populate_existing`을 사용하면 쿼리와 일치하는 모든 객체 집합을 새로 고칠 수 있으며, 관계 로더 옵션도 제어할 수 있습니다. 예를 들어 인스턴스를 새로 고치면서 관련 객체 집합도 새로 고치려면 다음과 같이 합니다.

```python
stmt = (
    select(User)
    .where(User.name.in_(names))
    .execution_options(populate_existing=True)
    .options(selectinload(User.addresses))
)
# will refresh all matching User objects as well as the related
# Address objects
users = session.execute(stmt).scalars().all()
```

`populate_existing`의 또 다른 사용 사례는 쿼리별로 어트리뷰트가 로드되는 방식을 변경할 수 있는 다양한 어트리뷰트 로딩 기능을 지원하는 것입니다. 이것이 적용되는 옵션은 다음과 같습니다.

- [`with_expression()`](columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션
- 로더 전략이 로드하는 것을 수정할 수 있는 [`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 메서드
- [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션
- [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션
- 어떤 어트리뷰트를 새로 고칠지 선택하는 [`load_only()`](columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션

`populate_existing` 실행 옵션은 [1.x 스타일](../../glossary.md#term-1.x-style) ORM 쿼리의 [`Query.populate_existing()`](query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드와 동등합니다.

더 보기

[Session으로 데이터를 다시 로드하고 있는데 다른 곳에서 커밋한 변경 사항이 보이지 않습니다](../../faq/sessions.md#faq-session-identity) - [자주 묻는 질문](../../faq/index.md)에 있음

[새로 고침 / 만료](../session_state_management.md#session-expire) - ORM [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 문서에 있음

### 자동 플러시

이 옵션을 `False`로 전달하면 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “자동 플러시” 단계를 호출하지 않습니다. 자동 플러시를 비활성화하기 위해 [`Session.no_autoflush`](../session_api.md#sqlalchemy.orm.Session.no_autoflush "sqlalchemy.orm.Session.no_autoflush") 컨텍스트 관리자를 사용하는 것과 동등합니다:

```pycon+sql
>>> stmt = select(User).execution_options(autoflush=False)
>>> session.execute(stmt)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
...
```

이 옵션은 ORM을 지원하는 [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 쿼리와 [`Delete`](../../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 쿼리에서도 작동합니다.

`autoflush` 실행 옵션은 [1.x 스타일](../../glossary.md#term-1.x-style) ORM 쿼리의 [`Query.autoflush()`](query.md#sqlalchemy.orm.Query.autoflush "sqlalchemy.orm.Query.autoflush") 메서드와 동등합니다.

더 보기

[플러시](../session_basics.md#session-flushing)

### Yield Per로 큰 결과 집합 가져오기

`yield_per` 실행 옵션은 정수 값이며, [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 클라이언트에 데이터를 제공하기 전에 한 번에 제한된 수의 행이나 ORM 객체(또는 둘 다)만 버퍼링하게 합니다.

보통 ORM은 **모든** 행을 즉시 가져와 각 행에 대해 ORM 객체를 생성하고 그 객체들을 단일 버퍼에 모은 다음, 반환할 행의 원천으로 이 버퍼를 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 전달합니다. 이 동작의 이유는 조인 즉시 로딩, 결과의 고유화, 그리고 결과 집합의 모든 객체를 가져오는 동안 아이덴티티 맵이 일관된 상태를 유지하는 것에 의존하는 결과 처리 로직의 일반적인 경우에서 올바른 동작을 가능하게 하기 위해서입니다.

`yield_per` 옵션의 목적은, 사용자가 위의 패턴이 적용되지 않는다고 판단한 매우 큰 결과 집합(예: 10K행 초과)을 반복하는 데 ORM 결과 집합이 최적화되도록 이 동작을 변경하는 것입니다. `yield_per`를 사용하면 ORM은 대신 ORM 결과를 하위 컬렉션으로 묶고, [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 반복될 때 각 하위 컬렉션에서 행을 개별적으로 산출합니다. 따라서 Python 인터프리터가 매우 큰 메모리 영역을 선언할 필요가 없습니다. 큰 메모리 영역의 선언은 시간이 오래 걸리고 과도한 메모리 사용으로 이어집니다. 이 옵션은 데이터베이스 커서가 사용되는 방식과, ORM이 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")에 전달할 행과 객체를 생성하는 방식 모두에 영향을 줍니다.

팁

위의 내용에서 알 수 있듯이 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")는 반복 가능한 방식으로 소비해야 합니다. 즉 `for row in result` 같은 반복을 사용하거나 [`Result.fetchmany()`](../../core/connections.md#sqlalchemy.engine.Result.fetchmany "sqlalchemy.engine.Result.fetchmany")나 [`Result.partitions()`](../../core/connections.md#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 같은 부분 행 메서드를 사용해야 합니다. [`Result.all()`](../../core/connections.md#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all")을 호출하면 `yield_per`를 사용하는 목적이 무의미해집니다.

`yield_per`를 사용하는 것은, 지원되는 경우 백엔드가 서버 측 커서를 사용하도록 선택하는 [`Connection.execution_options.stream_results`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션과, 반환된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 한 번에 가져올 행의 고정된 크기와 그에 대응하는 한 번에 생성할 ORM 객체 수의 제한을 설정하는 [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드를 모두 사용하는 것과 동등합니다.

팁

`yield_per`는 이제 Core 실행 옵션으로도 사용할 수 있으며, 이는 [서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results)에서 자세히 설명합니다. 이 섹션에서는 ORM [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 함께 `yield_per`를 실행 옵션으로 사용하는 방법을 자세히 설명합니다. 이 옵션은 두 컨텍스트에서 가능한 한 비슷하게 동작합니다.

ORM과 함께 사용할 때 `yield_per`는 주어진 문의 [`Executable.execution_options()`](../../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드를 통해 설정하거나, [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")나 [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 같은 다른 비슷한 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드의 [`Session.execute.execution_options`](../session_api.md#sqlalchemy.orm.Session.execute.params.execution_options "sqlalchemy.orm.Session.execute") 매개변수에 전달하여 설정해야 합니다. ORM 객체를 가져오는 전형적인 사용법은 아래와 같습니다:

```pycon+sql
>>> stmt = select(User).execution_options(yield_per=10)
>>> for user_obj in session.scalars(stmt):
...     print(user_obj)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
...
>>> # ... rows continue ...
```

위 코드는 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드와 함께 [`Connection.execution_options.stream_results`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")와 [`Connection.execution_options.max_row_buffer`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.max_row_buffer "sqlalchemy.engine.Connection.execution_options") Core 수준 실행 옵션을 사용하는 아래 예제와 동등합니다:

```pycon+sql
# equivalent code
>>> stmt = select(User).execution_options(stream_results=True, max_row_buffer=10)
>>> for user_obj in session.scalars(stmt).yield_per(10):
...     print(user_obj)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
...
>>> # ... rows continue ...
```

`yield_per`는 행을 그룹화된 파티션으로 반복하는 [`Result.partitions()`](../../core/connections.md#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") 메서드와 함께 사용하는 경우도 많습니다. 아래 예제와 같이 각 파티션의 크기는 기본적으로 `yield_per`에 전달된 정수 값입니다:

```pycon+sql
>>> stmt = select(User).execution_options(yield_per=10)
>>> for partition in session.scalars(stmt).partitions():
...     for user_obj in partition:
...         print(user_obj)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
[...] ()
User(id=1, name='spongebob', fullname='Spongebob Squarepants')
User(id=2, name='sandy', fullname='Sandy Cheeks')
...
>>> # ... rows continue ...
```

`yield_per` 실행 옵션은 컬렉션을 사용할 때 [“subquery” 즉시 로딩](relationships.md#subquery-eager-loading)이나 [“joined” 즉시 로딩](relationships.md#joined-eager-loading)과 **호환되지 않습니다**. 데이터베이스 드라이버가 여러 독립적인 커서를 지원하면 [“select in” 즉시 로딩](relationships.md#selectin-eager-loading)과는 잠재적으로 호환됩니다.

또한 `yield_per` 실행 옵션은 [`Result.unique()`](../../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드와 호환되지 않습니다. 이 메서드는 모든 행에 대한 완전한 아이덴티티 집합을 저장하는 것에 의존하므로, 임의로 많은 수의 행을 처리하려는 `yield_per` 사용의 목적을 필연적으로 무의미하게 만들기 때문입니다.

버전 1.4.6에서 변경: `yield_per` 실행 옵션을 사용하는 동시에 [`Result.unique()`](../../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 필터를 사용하는 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에서 ORM 행을 가져오면 예외가 발생합니다.

[1.x 스타일](../../glossary.md#term-1.x-style) ORM 사용에서 레거시 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용할 때 [`Query.yield_per()`](query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드는 `yield_per` 실행 옵션과 같은 결과를 냅니다.

더 보기

[서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results)

### 아이덴티티 토큰

Deep Alchemy

이 옵션은 주로 [수평 샤딩](../extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장과 함께 사용하도록 의도된 고급 사용 기능입니다. 서로 다른 “샤드”나 파티션에서 동일한 기본 키를 가진 객체를 로드하는 전형적인 경우에는 먼저 샤드마다 개별 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 사용하는 것을 고려하세요.

“아이덴티티 토큰”은 새로 로드된 객체의 [아이덴티티 키](../../glossary.md#term-identity-key) 안에 연관시킬 수 있는 임의의 값입니다. 이 요소는 무엇보다도 행별 “샤딩”을 수행하는 확장을 지원하기 위해 존재합니다. 이런 샤딩에서는 특정 데이터베이스 테이블의 여러 복제본에서 객체가 로드될 수 있지만 기본 키 값은 겹칠 수 있습니다. “아이덴티티 토큰”의 주요 사용처는 특정 데이터베이스 테이블의 여러 “샤드”에 객체를 저장하기 위한 일반적인 프레임워크를 제공하는 [수평 샤딩](../extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장입니다.

`identity_token` 실행 옵션은 쿼리별로 사용하여 이 토큰에 직접 영향을 줄 수 있습니다. 이를 직접 사용하면, 기본 키와 원본 테이블은 같지만 “아이덴티티”가 다른 객체의 여러 인스턴스로 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 채울 수 있습니다.

그런 예 중 하나는 쿼리 범위 안에서 스키마 선택에 영향을 줄 수 있는 [스키마 이름 변환](../../core/connections.md#schema-translating) 기능을 사용하여, 서로 다른 스키마에 있는 같은 이름의 테이블에서 온 객체로 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 채우는 것입니다. 다음과 같은 매핑이 있다고 합시다.

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class MyTable(Base):
    __tablename__ = "my_table"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
```

위 클래스의 기본 “스키마” 이름은 `None`입니다. 즉 SQL 문에 스키마 한정이 기록되지 않습니다. 그러나 `None`을 다른 스키마에 대응시키는 [`Connection.execution_options.schema_translate_map`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options")을 사용하면 `MyTable`의 인스턴스를 서로 다른 두 스키마에 둘 수 있습니다.

```python
engine = create_engine(
    "postgresql+psycopg://scott:tiger@localhost/test",
)

with Session(
    engine.execution_options(schema_translate_map={None: "test_schema"})
) as sess:
    sess.add(MyTable(name="this is schema one"))
    sess.commit()

with Session(
    engine.execution_options(schema_translate_map={None: "test_schema_2"})
) as sess:
    sess.add(MyTable(name="this is schema two"))
    sess.commit()
```

위의 두 블록은 매번 서로 다른 스키마 변환 맵에 연결된 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만들고, `MyTable`의 인스턴스를 `test_schema.my_table`과 `test_schema_2.my_table` 모두에 저장합니다.

위의 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체들은 독립적입니다. 두 객체를 하나의 트랜잭션에서 저장하려면 [수평 샤딩](../extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장을 사용해야 합니다.

그러나 다음과 같이 하나의 세션에서 이 객체들을 쿼리하는 것을 보일 수 있습니다.

```python
with Session(engine) as sess:
    obj1 = sess.scalar(
        select(MyTable)
        .where(MyTable.id == 1)
        .execution_options(
            schema_translate_map={None: "test_schema"},
            identity_token="test_schema",
        )
    )
    obj2 = sess.scalar(
        select(MyTable)
        .where(MyTable.id == 1)
        .execution_options(
            schema_translate_map={None: "test_schema_2"},
            identity_token="test_schema_2",
        )
    )
```

`obj1`과 `obj2`는 서로 구별됩니다. 둘 다 `MyTable` 클래스의 기본 키 id 1을 참조하지만 서로 별개입니다. 이것이 `identity_token`이 역할을 하는 방식이며, 각 객체를 검사하여 `InstanceState.key`에서 서로 다른 두 아이덴티티 토큰을 볼 수 있습니다:

```pycon+sql
>>> from sqlalchemy import inspect
>>> inspect(obj1).key
(<class '__main__.MyTable'>, (1,), 'test_schema')
>>> inspect(obj2).key
(<class '__main__.MyTable'>, (1,), 'test_schema_2')
```

위의 로직은 [수평 샤딩](../extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장을 사용할 때 자동으로 일어납니다.

버전 2.0.0rc1에 추가: - added the `identity_token` ORM level execution
option.

더 보기

[수평 샤딩](../examples.md#examples-sharding) - [Core 및 ORM 예제](../examples.md#examples-toplevel) 섹션에 있음. 전체 샤딩 API를 사용한 위 사용 사례의 시연은 `separate_schema_translates.py` 스크립트를 참고하세요.

#### ORM을 지원하는 SELECT 문과 DML 문에서 엔티티와 열 검사하기

[`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소와 [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소(후자의 DML 구성 요소는 SQLAlchemy 1.4.33부터)는 모두 이 문들이 어떤 엔티티에 대해 생성되었는지와, 결과 집합에 반환될 열과 데이터 타입을 검사하는 기능을 지원합니다.

[`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 경우 이 정보는 [`Select.column_descriptions`](../../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") 어트리뷰트에서 얻을 수 있습니다. 이 어트리뷰트는 레거시 [`Query.column_descriptions`](query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions") 어트리뷰트와 같은 방식으로 작동합니다. 반환되는 형식은 딕셔너리의 리스트입니다:

```pycon+sql
>>> from pprint import pprint
>>> user_alias = aliased(User, name="user2")
>>> stmt = select(User, User.id, user_alias)
>>> pprint(stmt.column_descriptions)
[{'aliased': False,
  'entity': <class 'User'>,
  'expr': <class 'User'>,
  'name': 'User',
  'type': <class 'User'>},
 {'aliased': False,
  'entity': <class 'User'>,
  'expr': <....InstrumentedAttribute object at ...>,
  'name': 'id',
  'type': Integer()},
 {'aliased': True,
  'entity': <AliasedClass ...; User>,
  'expr': <AliasedClass ...; User>,
  'name': 'user2',
  'type': <class 'User'>}]
```

[`Select.column_descriptions`](../../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions")를 일반 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체 같은 비 ORM 객체와 함께 사용하면, 모든 경우에 항목에 반환되는 개별 열에 관한 기본 정보가 포함됩니다:

```pycon+sql
>>> stmt = select(user_table, address_table.c.id)
>>> pprint(stmt.column_descriptions)
[{'expr': Column('id', Integer(), table=<user_account>, primary_key=True, nullable=False),
  'name': 'id',
  'type': Integer()},
 {'expr': Column('name', String(), table=<user_account>, nullable=False),
  'name': 'name',
  'type': String()},
 {'expr': Column('fullname', String(), table=<user_account>),
  'name': 'fullname',
  'type': String()},
 {'expr': Column('id', Integer(), table=<address>, primary_key=True, nullable=False),
  'name': 'id_1',
  'type': Integer()}]
```

버전 1.4.33에서 변경: [`Select.column_descriptions`](../../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") 어트리뷰트는 이제 ORM을 지원하지 않는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 사용할 때도 값을 반환합니다. 이전에는 `NotImplementedError`가 발생했습니다.

[`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소에는 별개의 두 어트리뷰트가 있습니다. 하나는 DML 구성 요소가 영향을 줄 기본 ORM 엔티티와 데이터베이스 테이블에 관한 정보를 반환하는 [`UpdateBase.entity_description`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description")입니다:

```pycon+sql
>>> from sqlalchemy import update
>>> stmt = update(User).values(name="somename").returning(User.id)
>>> pprint(stmt.entity_description)
{'entity': <class 'User'>,
 'expr': <class 'User'>,
 'name': 'User',
 'table': Table('user_account', ...),
 'type': <class 'User'>}
```

팁

[`UpdateBase.entity_description`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description")에는 `"table"` 항목이 포함되며, 이는 실제로 문이 **삽입, 업데이트 또는 삭제할 테이블**입니다. 이는 클래스가 매핑될 수 있는 SQL “선택 가능 객체”와 항상 같지는 **않습니다**. 예를 들어 조인 테이블 상속 시나리오에서 `"table"`은 주어진 엔티티의 로컬 테이블을 참조합니다.

다른 하나는 [`Select.column_descriptions`](../../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions")와 대략 비슷한 방식으로 RETURNING 컬렉션에 있는 열에 관한 정보를 전달하는 [`UpdateBase.returning_column_descriptions`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions "sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions")입니다:

```pycon+sql
>>> pprint(stmt.returning_column_descriptions)
[{'aliased': False,
  'entity': <class 'User'>,
  'expr': <sqlalchemy.orm.attributes.InstrumentedAttribute ...>,
  'name': 'id',
  'type': Integer()}]
```

버전 1.4.33에 추가: [`UpdateBase.entity_description`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description") 어트리뷰트와 [`UpdateBase.returning_column_descriptions`](../../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions "sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions") 어트리뷰트를 추가했습니다.

#### 추가 ORM API 구성 요소

| 객체 이름 | 설명 |
| --- | --- |
| [aliased](#sqlalchemy.orm.aliased)(element[, alias, name, flat, ...]) | 주어진 요소의 별칭, 보통 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 인스턴스를 만듭니다. |
| [AliasedClass](#sqlalchemy.orm.util.AliasedClass) | Query와 함께 사용하기 위한, 매핑된 클래스의 “별칭이 지정된” 형태를 나타냅니다. |
| [AliasedInsp](#sqlalchemy.orm.util.AliasedInsp) | [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체에 대한 검사 인터페이스를 제공합니다. |
| [Bundle](#sqlalchemy.orm.Bundle) | [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 하나의 네임스페이스 아래에 반환하는 SQL 표현식의 묶음입니다. |
| [DictBundle](#sqlalchemy.orm.DictBundle) | [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")과 같지만 이름 있는 튜플과 유사한 객체 대신 `dict` 인스턴스를 반환합니다: |
| [join](#sqlalchemy.orm.join)(left, right[, onclause, isouter, ...]) | 왼쪽 절과 오른쪽 절 사이의 내부 조인을 만듭니다. |
| [outerjoin](#sqlalchemy.orm.outerjoin)(left, right[, onclause, full]) | 왼쪽 절과 오른쪽 절 사이의 왼쪽 외부 조인을 만듭니다. |
| [with_loader_criteria](#sqlalchemy.orm.with_loader_criteria)(entity_or_base, where_criteria[, loader_only, include_aliases, ...]) | 특정 엔티티의 모든 출현에 대한 로드에 추가 WHERE 조건을 더합니다. |
| [with_parent](#sqlalchemy.orm.with_parent)(instance, prop[, from_entity]) | 설정된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성을 사용하여 이 쿼리의 기본 엔티티를 주어진 관련 인스턴스와 관련짓는 필터링 조건을 만듭니다. |

***function* sqlalchemy.orm.aliased(*element: _EntityType[_O] | [FromClause](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")*, *alias: [FromClause](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") | None = None*, *name: str | None = None*, *flat: bool = False*, *adapt_on_names: bool = False*) → [AliasedClass](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")[_O] | [FromClause](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") | AliasedType[_O]**
  주어진 요소의 별칭, 보통 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 인스턴스를 만듭니다.

  예를 들면 다음과 같습니다:

  ```python
  my_alias = aliased(MyClass)

  stmt = select(MyClass, my_alias).filter(MyClass.id > my_alias.id)
  result = session.execute(stmt)
  ```

  [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수는 매핑된 클래스를 새 선택 가능 객체에 즉석에서 매핑하는 데 사용됩니다. 기본적으로 선택 가능 객체는 [`FromClause.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드를 사용하여 보통 매핑된 선택 가능 객체(전형적으로 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"))에서 생성됩니다. 그러나 [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하여 클래스를 새 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 문에 연결할 수도 있습니다. 또한 [`with_polymorphic()`](inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수는 [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 변형으로, 여러 조인 상속 서브클래스를 한꺼번에 합친 것에 대응하는 이른바 “다형적 선택 가능 객체”를 지정하기 위한 것입니다.

  편의를 위해 [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수는 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소 같은 일반 [`FromClause`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 구성 요소도 받습니다. 이 경우 객체에 대해 [`FromClause.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드가 호출되고 새 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체가 반환됩니다. 이 경우 반환되는 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")는 ORM으로 매핑되지 않습니다.

  더 보기

  [ORM 엔티티 별칭](../../tutorial/data_select.md#tutorial-orm-entity-aliases) - [SQLAlchemy 통합 튜토리얼](../../tutorial/index.md#unified-tutorial)에 있음

  [ORM 별칭 선택하기](select.md#orm-queryguide-orm-aliases) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있음

  **매개변수:**
    - **element** – 별칭을 지정할 요소입니다. 보통 매핑된 클래스이지만 편의를 위해 [`FromClause`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 요소일 수도 있습니다.
    - **alias** – 요소를 매핑할 선택적 선택 가능 단위입니다. 보통 객체를 서브쿼리에 연결하는 데 사용하며, [`Query.subquery()`](query.md#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery") 메서드나 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 [`Select.subquery()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 메서드 또는 [`Select.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드로 만드는 것과 같은 별칭이 지정된 select 구성 요소여야 합니다.
    - **name** – `alias` 매개변수로 지정하지 않은 경우 별칭에 사용할 선택적 문자열 이름입니다. 이 이름은 무엇보다도 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 반환하는 튜플을 통해 접근할 수 있는 어트리뷰트 이름을 이룹니다. [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체의 별칭을 만들 때는 지원되지 않습니다.
    - **flat** –

      불리언이며, [`Join`](../../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체의 별칭이 서브쿼리를 만드는 대신 조인 안의 개별 테이블에 별칭을 지정하도록 [`FromClause.alias()`](../../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 호출에 전달됩니다. 이는 오른쪽으로 중첩된 조인과 관련하여 일반적으로 모든 현대적인 데이터베이스가 지원하며, 일반적으로 더 효율적인 쿼리를 만듭니다.

      [`aliased.flat`](#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased")을 [`aliased.name`](#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased")과 결합하면, 결과 조인은 `<prefix>_<tablename>`과 비슷한 명명 체계를 사용하여 개별 테이블에 별칭을 지정합니다. 이 명명 체계는 가시성/디버깅 목적으로만 사용되며 구체적인 체계는 예고 없이 변경될 수 있습니다.

      버전 2.0.32에 추가: [`aliased.name`](#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased")과 [`aliased.flat`](#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased")의 결합에 대한 지원을 추가했습니다. 이전에는 `NotImplementedError`가 발생했습니다.
    - **adapt_on_names** –

      True이면 ORM 엔티티의 매핑된 열을 주어진 선택 가능 객체의 열에 매핑할 때 더 관대한 “일치”를 사용합니다. 주어진 선택 가능 객체에 엔티티의 열에 대응하는 열이 달리 없으면 이름 기반 일치를 수행합니다. 이것의 사용 사례는 집계 함수를 사용하는 것과 같은 어떤 파생된 선택 가능 객체와 엔티티를 연관시키는 경우입니다:

      ```python
      class UnitPrice(Base):
          __tablename__ = "unit_price"
          ...
          unit_id = Column(Integer)
          price = Column(Numeric)

      aggregated_unit_price = (
          Session.query(func.sum(UnitPrice.price).label("price"))
          .group_by(UnitPrice.unit_id)
          .subquery()
      )

      aggregated_unit_price = aliased(
          UnitPrice, alias=aggregated_unit_price, adapt_on_names=True
      )
      ```

      위에서 `.price`를 참조하는 `aggregated_unit_price`의 함수는 이름 “price”로 일치되므로 `func.sum(UnitPrice.price).label('price')` 열을 반환합니다. 보통이라면 “price” 함수는 원본의 프록시가 아니므로 실제 `UnitPrice.price` 열과 어떤 “열 대응”도 없을 것입니다.

***class* sqlalchemy.orm.util.AliasedClass**
  *상속 원본*: `sqlalchemy.inspection.Inspectable`, `sqlalchemy.orm.ORMColumnsClauseRole`

  Query와 함께 사용하기 위한, 매핑된 클래스의 “별칭이 지정된” 형태를 나타냅니다.

  [`alias()`](../../core/selectable.md#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias") 구성 요소에 상응하는 ORM 객체입니다. `__getattr__` 체계를 사용하여 매핑된 클래스를 흉내 내며, 실제 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체에 대한 참조를 유지합니다.

  [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 주요 목적은 ORM이 생성하는 SQL 문 안에서 대체물 역할을 하여, 기존의 매핑된 엔티티를 여러 컨텍스트에서 사용할 수 있게 하는 것입니다. 간단한 예:

  ```python
  # find all pairs of users with the same name
  user_alias = aliased(User)
  session.query(User, user_alias).join(
      (user_alias, User.id > user_alias.id)
  ).filter(User.name == user_alias.name)
  ```

  [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")는 기존의 매핑된 클래스를 완전히 새로운 선택 가능 객체에 매핑할 수도 있습니다. 단, 이 선택 가능 객체는 기존의 매핑된 선택 가능 객체와 열이 호환되어야 합니다. 또한 매핑에서 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 대상으로 구성할 수도 있습니다. 예제는 아래 링크를 참고하세요.

  [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체는 전형적으로 [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수를 사용하여 생성합니다. [`with_polymorphic()`](inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수를 사용할 때도 추가 구성과 함께 만들어집니다.

  결과 객체는 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스입니다. 이 객체는 원래의 매핑된 클래스와 같은 어트리뷰트와 메서드 인터페이스를 만드는 어트리뷰트 체계를 구현하므로, [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")는 하이브리드 어트리뷰트([하이브리드 어트리뷰트](../extensions/hybrid.md#hybrids-toplevel) 참고)를 포함하여 원래 클래스에서 작동하는 모든 어트리뷰트 기법과 호환됩니다.

  [`inspect()`](../../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 사용하여 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 기반 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper"), 별칭이 지정된 선택 가능 객체 및 다른 정보를 검사할 수 있습니다:

  ```python
  from sqlalchemy import inspect

  my_alias = aliased(MyClass)
  insp = inspect(my_alias)
  ```

  결과 검사 객체는 [`AliasedInsp`](#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")의 인스턴스입니다.

  더 보기

  [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")

  [`with_polymorphic()`](inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")

  [별칭 클래스에 대한 관계](../join_conditions.md#relationship-aliased-class)

  [윈도 함수를 사용하는 행 제한 관계](../join_conditions.md#relationship-to-window-function)

***class* sqlalchemy.orm.util.AliasedInsp**
  *상속 원본*: `sqlalchemy.orm.ORMEntityColumnsClauseRole`, `sqlalchemy.orm.ORMFromClauseRole`, [`sqlalchemy.sql.cache_key.HasCacheKey`](../../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey"), [`sqlalchemy.orm.base.InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr"), `sqlalchemy.util.langhelpers.MemoizedSlots`, `sqlalchemy.inspection.Inspectable`, `typing.Generic`

  [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체에 대한 검사 인터페이스를 제공합니다.

  [`AliasedInsp`](#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp") 객체는 [`inspect()`](../../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수에 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 주면 반환됩니다:

  ```python
  from sqlalchemy import inspect
  from sqlalchemy.orm import aliased

  my_alias = aliased(MyMappedClass)
  insp = inspect(my_alias)
  ```

  [`AliasedInsp`](#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")의 어트리뷰트는 다음과 같습니다.

  - `entity` - 나타내는 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass").
  - `mapper` - 기반 클래스를 매핑하는 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper").
  - `selectable` - 별칭이 지정된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 궁극적으로 나타내는 [`Alias`](../../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 구성 요소.
  - `name` - 별칭의 이름. [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 결과 튜플에 반환될 때 어트리뷰트 이름으로도 사용됩니다.
  - `with_polymorphic_mappers` - [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 select 구성 요소에 표현된 모든 매퍼를 나타내는 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 컬렉션.
  - `polymorphic_on` - 다형적 로드의 “판별자”로 사용될 대안적인 열 또는 SQL 표현식.

  더 보기

  [런타임 검사 API](../../core/inspection.md#inspection-toplevel)

***class* sqlalchemy.orm.Bundle**
  *상속 원본*: `sqlalchemy.orm.ORMColumnsClauseRole`, `sqlalchemy.sql.annotation.SupportsCloneAnnotations`, `sqlalchemy.sql.cache_key.MemoizedHasCacheKey`, `sqlalchemy.inspection.Inspectable`, [`sqlalchemy.orm.base.InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")

  [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 하나의 네임스페이스 아래에 반환하는 SQL 표현식의 묶음입니다.

  [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")은 본질적으로 열 지향 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 반환하는 튜플 기반 결과를 중첩할 수 있게 합니다. 간단한 서브클래스로 확장할 수도 있습니다. 재정의할 주요 기능은 표현식 집합이 반환되는 방식이며, ORM 아이덴티티 매핑 클래스를 사용하지 않고 후처리와 사용자 정의 반환 타입을 가능하게 합니다.

  더 보기

  [번들로 선택한 어트리뷰트 그룹화하기](select.md#bundles)

  [`DictBundle`](#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.Bundle.__init__)() | 새 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")을 생성합니다. |
  | [c](#sqlalchemy.orm.Bundle.c) | [`Bundle.columns`](#sqlalchemy.orm.Bundle.columns "sqlalchemy.orm.Bundle.columns")의 별칭입니다. |
  | [columns](#sqlalchemy.orm.Bundle.columns) | 이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")이 참조하는 SQL 표현식의 네임스페이스입니다. |
  | [create_row_processor](#sqlalchemy.orm.Bundle.create_row_processor)() | 이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 “행 처리” 함수를 만듭니다. |
  | [is_aliased_class](#sqlalchemy.orm.Bundle.is_aliased_class) | 이 객체가 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다. |
  | [is_bundle](#sqlalchemy.orm.Bundle.is_bundle) | 이 객체가 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다. |
  | [is_clause_element](#sqlalchemy.orm.Bundle.is_clause_element) | 이 객체가 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다. |
  | [is_mapper](#sqlalchemy.orm.Bundle.is_mapper) | 이 객체가 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다. |
  | [label](#sqlalchemy.orm.Bundle.label)() | 새 레이블을 전달하여 이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 사본을 제공합니다. |
  | [single_entity](#sqlalchemy.orm.Bundle.single_entity) | True이면 단일 Bundle에 대한 쿼리가 키가 있는 튜플 안의 요소가 아니라 단일 엔티티로 반환됩니다. |

  ***method* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)__init__(*name: str*, exprs: _ColumnExpressionArgument[Any]*, *kw: Any*) → None**
    새 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")을 생성합니다.

    e.g.:

    ```python
    bn = Bundle("mybundle", MyClass.x, MyClass.y)

    for row in session.query(bn).filter(bn.c.x == 5).filter(bn.c.y == 4):
        print(row.mybundle.x, row.mybundle.y)
    ```

    **매개변수:**
      - **name** – 번들의 이름입니다.
      - ***exprs** – 번들을 구성하는 열 또는 SQL 표현식입니다.
      - **single_entity=False** – True이면 이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 행을 매핑된 엔티티와 같은 방식으로, 둘러싸는 튜플 밖에서 “단일 엔티티”로 반환할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)c*: ReadOnlyColumnCollection[str, KeyedColumnElement[Any]]***
    [`Bundle.columns`](#sqlalchemy.orm.Bundle.columns "sqlalchemy.orm.Bundle.columns")의 별칭입니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)columns*: ReadOnlyColumnCollection[str, KeyedColumnElement[Any]]***
    이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")이 참조하는 SQL 표현식의 네임스페이스입니다.

    > e.g.:
    >
    > ```python
    > bn = Bundle("mybundle", MyClass.x, MyClass.y)
    >
    > q = sess.query(bn).filter(bn.c.x == 5)
    > ```
    >
    > 번들의 중첩도 지원됩니다:
    >
    > ```python
    > b1 = Bundle(
    >     "b1",
    >     Bundle("b2", MyClass.a, MyClass.b),
    >     Bundle("b3", MyClass.x, MyClass.y),
    > )
    >
    > q = sess.query(b1).filter(b1.c.b2.c.a == 5).filter(b1.c.b3.c.y == 9)
    > ```

    더 보기

    [`Bundle.c`](#sqlalchemy.orm.Bundle.c "sqlalchemy.orm.Bundle.c")

  ***method* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)create_row_processor(*query: [Select](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Unpack[TupleAny]]*, *procs: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Callable[[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]]], Any]]*, *labels: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]*) → Callable[[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]]], Any]**
    이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 “행 처리” 함수를 만듭니다.

    서브클래스가 재정의하여 결과를 가져올 때의 사용자 정의 동작을 제공할 수 있습니다. 메서드는 쿼리 실행 시점에 문 객체와 “행 처리기” 함수의 집합을 전달받습니다. 이 처리기 함수는 결과 행이 주어지면 개별 어트리뷰트 값을 반환하며, 이 값을 어떤 종류의 반환 데이터 구조로든 맞출 수 있습니다.

    아래 예제는 일반적인 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 반환 구조를 일반 Python 딕셔너리로 교체하는 것을 보여 줍니다:

    ```python
    from sqlalchemy.orm import Bundle

    class DictBundle(Bundle):
        def create_row_processor(self, query, procs, labels):
            "Override create_row_processor to return values as dictionaries"

            def proc(row):
                return dict(zip(labels, (proc(row) for proc in procs)))

            return proc
    ```

    위 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 결과는 딕셔너리 값을 반환합니다:

    ```python
    bn = DictBundle("mybundle", MyClass.data1, MyClass.data2)
    for row in session.execute(select(bn)).where(bn.c.data1 == "d1"):
        print(row.mybundle["data1"], row.mybundle["data2"])
    ```

    위 예제는 [`DictBundle`](#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")을 사용하면 네이티브로 사용할 수 있습니다

    더 보기

    [`DictBundle`](#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)is_aliased_class *= False***
    이 객체가 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)is_bundle *= True***
    이 객체가 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)is_clause_element *= False***
    이 객체가 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)is_mapper *= False***
    이 객체가 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다.

  ***method* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)label(*name*)**
    새 레이블을 전달하여 이 [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 사본을 제공합니다.

  ***attribute* [`sqlalchemy.orm.Bundle.`](#sqlalchemy.orm.Bundle)single_entity *= False***
    True이면 단일 Bundle에 대한 쿼리가 키가 있는 튜플 안의 요소가 아니라 단일 엔티티로 반환됩니다.

***class* sqlalchemy.orm.DictBundle**
  *상속 원본*: [`sqlalchemy.orm.Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")

  [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")과 같지만 이름 있는 튜플과 유사한 객체 대신 `dict` 인스턴스를 반환합니다:

  ```python
  bn = DictBundle("mybundle", MyClass.data1, MyClass.data2)
  for row in session.execute(select(bn)).where(bn.c.data1 == "d1"):
      print(row.mybundle["data1"], row.mybundle["data2"])
  ```

  [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")과 달리 같은 이름의 여러 열은 지원되지 않습니다.

  버전 2.1에 추가.

  더 보기

  [번들로 선택한 어트리뷰트 그룹화하기](select.md#bundles)

  [`Bundle`](#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")

***function* sqlalchemy.orm.with_loader_criteria(*entity_or_base: _EntityType[Any]*, *where_criteria: _ColumnExpressionArgument[bool] | Callable[[Any], _ColumnExpressionArgument[bool]]*, *loader_only: bool = False*, *include_aliases: bool = False*, *propagate_to_loaders: bool = True*, *track_closure_variables: bool = True*) → LoaderCriteriaOption**
  특정 엔티티의 모든 출현에 대한 로드에 추가 WHERE 조건을 더합니다.

  버전 1.4에 추가.

  [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 쿼리에 있는 특정 종류의 엔티티에 제한 조건을 **전역적으로** 추가하기 위한 것입니다. 즉 SELECT 쿼리에 나타나는 엔티티뿐 아니라 모든 서브쿼리, 조인 조건, 그리고 즉시 로더와 지연 로더를 모두 포함한 관계 로드 안의 엔티티에도, 쿼리의 특정 부분에 지정할 필요 없이 적용됩니다. 렌더링 로직은 특정 판별자가 테이블에 적용되도록 보장하기 위해 단일 테이블 상속이 사용하는 것과 같은 시스템을 사용합니다.

  예를 들어 [2.0 스타일](../../glossary.md#term-1) 쿼리를 사용하면 사용하는 로딩의 종류와 관계없이 `User.addresses` 컬렉션이 로드되는 방식을 제한할 수 있습니다:

  ```python
  from sqlalchemy.orm import with_loader_criteria

  stmt = select(User).options(
      selectinload(User.addresses),
      with_loader_criteria(Address, Address.email_address != "foo"),
  )
  ```

  위에서 `User.addresses`에 대한 “selectinload”는 주어진 필터링 조건을 WHERE 절에 적용합니다.

  필터링이 조인의 ON 절에 적용되는 또 다른 예입니다. 이 예에서는 [1.x 스타일](../../glossary.md#term-1.x-style) 쿼리를 사용합니다:

  ```python
  q = (
      session.query(User)
      .outerjoin(User.addresses)
      .options(with_loader_criteria(Address, Address.email_address != "foo"))
  )
  ```

  [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")의 주요 목적은 [`SessionEvents.do_orm_execute()`](../events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 핸들러에서 사용하여, 접근 제어 역할에 따라 필터링하는 것처럼 특정 엔티티의 모든 출현이 특정 방식으로 필터링되도록 보장하는 것입니다. 관계 로드에 조건을 적용하는 데도 사용할 수 있습니다. 아래 예제에서는 특정 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 내보내는 모든 쿼리에 특정 규칙 집합을 적용할 수 있습니다:

  ```python
  session = Session(bind=engine)

  @event.listens_for("do_orm_execute", session)
  def _add_filtering_criteria(execute_state):

      if (
          execute_state.is_select
          and not execute_state.is_column_load
          and not execute_state.is_relationship_load
      ):
          execute_state.statement = execute_state.statement.options(
              with_loader_criteria(
                  SecurityRole,
                  lambda cls: cls.role.in_(["some_role"]),
                  include_aliases=True,
              )
          )
  ```

  위 예제에서 [`SessionEvents.do_orm_execute()`](../events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 내보내는 모든 쿼리를 가로챕니다. SELECT 문이면서 어트리뷰트 로드나 관계 로드가 아닌 쿼리에는 사용자 정의 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션이 추가됩니다. [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 주어진 문에서 사용되며, 이 쿼리에서 파생되는 모든 관계 로드에도 자동으로 전파됩니다.

  주어진 criteria 인수는 `cls` 인수를 받는 `lambda`입니다. 주어진 클래스는 매핑된 모든 서브클래스를 포함하도록 확장되며, 그 자체가 매핑된 클래스일 필요는 없습니다.

  팁

  [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 로더 옵션과 함께 사용할 때, [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")는 WHERE 절과 FROM 절의 관점에서 어떤 SQL이 렌더링되는지 결정하는 쿼리 부분에만 영향을 준다는 점에 유의하는 것이 중요합니다. [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션은 열 절 외에는 SELECT 문의 렌더링에 영향을 주지 않으므로 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션과 아무런 상호 작용도 하지 않습니다. 그러나 실제로 “작동”하는 방식은, [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")가 이미 어떤 방식으로든 추가 엔티티에서 선택하고 있는 쿼리와 함께 사용하도록 의도되었으며, 그곳에 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")가 추가 조건을 적용할 수 있다는 것입니다.

  아래 예제에서 매핑 관계가 `A -> A.bs -> B`라고 가정하면, 주어진 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 JOIN이 렌더링되는 방식에 영향을 줍니다:

  ```python
  stmt = (
      select(A)
      .join(A.bs)
      .options(contains_eager(A.bs), with_loader_criteria(B, B.flag == 1))
  )
  ```

  위에서 주어진 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 `.join(A.bs)`가 지정하는 JOIN의 ON 절에 영향을 주므로 예상대로 적용됩니다. [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션은 `B`의 열을 열 절에 추가하는 효과가 있습니다.

  ```sql
  SELECT
      b.id, b.a_id, b.data, b.flag,
      a.id AS id_1,
      a.data AS data_1
  FROM a JOIN b ON a.id = b.a_id AND b.flag = :flag_1
  ```

  위 문 안에서 [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션을 사용하는 것은 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션의 동작에 아무런 영향도 주지 않습니다. [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션을 생략하더라도 FROM 절과 WHERE 절에 관한 SQL은 같으며, [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")는 계속 JOIN의 ON 절에 조건을 추가합니다. [`contains_eager()`](relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")의 추가는 열 절에만 영향을 줍니다. 즉 `b`에 대한 추가 열이 더해지고, ORM이 이를 소비하여 `B` 인스턴스를 만듭니다.

  경고

  [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 호출 안에서 사용하는 람다는 **고유한 클래스마다 한 번만** 호출됩니다. 이 람다 안에서 사용자 정의 함수를 호출해서는 안 됩니다. 고급 용도로만 쓰는 “람다 SQL” 기능의 개요는 [람다를 사용하여 문 생성 속도를 크게 높이기](../../core/connections.md#engine-lambda-caching)을 참고하세요.

  **매개변수:**
    - **entity_or_base** – 규칙이 적용될 매핑된 클래스, 또는 특정 매핑된 클래스 집합의 상위 클래스입니다.
    - **where_criteria** –

      제한 조건을 적용하는 Core SQL 표현식입니다. 주어진 클래스가 여러 다른 매핑된 서브클래스를 가진 기본 클래스인 경우, 대상 클래스를 인수로 받는 “lambda:”나 Python 함수일 수도 있습니다.

      참고

      피클링을 지원하려면, 보통 피클할 수 없는 lambda나 고정된 SQL 표현식 대신 모듈 수준 Python 함수를 사용하여 SQL 표현식을 만드세요.
    - **include_aliases** – True이면 [`aliased()`](#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에도 규칙을 적용합니다.
    - **propagate_to_loaders** –

      기본값은 True이며, 지연 로더 같은 관계 로더에 적용합니다. 이는 SQL 표현식을 포함한 옵션 객체 자체가 로드된 각 인스턴스와 함께 전달됨을 나타냅니다. 객체가 개별 인스턴스에 할당되지 않게 하려면 `False`로 설정하세요.

      더 보기

      [ORM 쿼리 이벤트](../examples.md#examples-session-orm-events) - [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")를 사용하는 예제를 포함합니다.

      [전역 WHERE / ON 기준 추가하기](../session_events.md#do-orm-execute-global-criteria) - [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")를 [`SessionEvents.do_orm_execute()`](../events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트와 결합하는 방법의 기본 예제.
    - **track_closure_variables** –

      False이면 lambda 표현식 안의 클로저 변수가 캐시 키의 일부로 사용되지 않습니다. 이를 통해 lambda 표현식 안에서 더 복잡한 표현식을 사용할 수 있지만, 특정 클래스가 주어지면 lambda가 매번 동일한 SQL을 반환하도록 보장해야 합니다.

      버전 1.4.0b2에 추가.

***function* sqlalchemy.orm.join(*left: _FromClauseArgument*, *right: _FromClauseArgument*, *onclause: _OnClauseArgument | None = None*, *isouter: bool = False*, *full: bool = False*) → _ORMJoin**
  왼쪽 절과 오른쪽 절 사이의 내부 조인을 만듭니다.

  [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join")은 [`join()`](../../core/selectable.md#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join")이 제공하는 Core 조인 인터페이스의 확장이며, 왼쪽과 오른쪽 선택 가능 객체가 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 같은 Core 선택 가능 객체뿐 아니라 매핑된 클래스나 [`AliasedClass`](#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 인스턴스일 수도 있습니다. “on” 절은 SQL 표현식이거나 구성된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 참조하는 ORM 매핑 어트리뷰트일 수 있습니다.

  [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join")의 기능은 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Query.join()`](query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드의 기능 안에 캡슐화되어 있으므로 현대적인 사용에서는 흔히 필요하지 않습니다. 이 메서드들은 [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join") 자체보다 훨씬 많은 자동화를 제공합니다. ORM을 지원하는 SELECT 문에서 [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join")을 명시적으로 사용하려면 다음과 같이 [`Select.select_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드를 사용합니다:

  ```python
  from sqlalchemy.orm import join

  stmt = (
      select(User)
      .select_from(join(User, Address, User.addresses))
      .filter(Address.email_address == "foo@bar.com")
  )
  ```

  현대적인 SQLAlchemy에서 위의 조인은 다음과 같이 더 간결하게 작성할 수 있습니다:

  ```python
  stmt = (
      select(User)
      .join(User.addresses)
      .filter(Address.email_address == "foo@bar.com")
  )
  ```

  경고

  [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join")을 직접 사용하면 [`with_loader_criteria()`](#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 같은 현대적인 ORM 옵션과 제대로 작동하지 않을 수 있습니다. ORM 조인을 만들 때는 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.join_from()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 같은 메서드가 제공하는 관용적인 조인 패턴을 사용할 것을 강력히 권장합니다.

  더 보기

  [조인](select.md#orm-queryguide-joins) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있는 관용적인 ORM 조인 패턴에 관한 배경 설명

***function* sqlalchemy.orm.outerjoin(*left: _FromClauseArgument*, *right: _FromClauseArgument*, *onclause: _OnClauseArgument | None = None*, *full: bool = False*) → _ORMJoin**
  왼쪽 절과 오른쪽 절 사이의 왼쪽 외부 조인을 만듭니다.

  이는 [`join()`](#sqlalchemy.orm.join "sqlalchemy.orm.join") 함수의 “외부 조인” 버전이며, OUTER JOIN이 생성된다는 점을 제외하면 같은 동작을 합니다. 다른 사용 세부 사항은 그 함수의 문서를 참고하세요.

***function* sqlalchemy.orm.with_parent(*instance: object*, *prop: [attributes.QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *from_entity: _EntityType[Any] | None = None*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
  설정된 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성을 사용하여 이 쿼리의 기본 엔티티를 주어진 관련 인스턴스와 관련짓는 필터링 조건을 만듭니다.

  예를 들면 다음과 같습니다:

  ```python
  stmt = select(Address).where(with_parent(some_user, User.addresses))
  ```

  렌더링되는 SQL은 주어진 부모의 해당 어트리뷰트에서 지연 로더가 발동할 때 렌더링되는 것과 같습니다. 즉 렌더링된 문에 부모 테이블에 대한 조인을 렌더링할 필요 없이 Python의 부모 객체에서 적절한 상태를 가져옵니다.

  주어진 프로퍼티는 조건의 왼쪽을 나타내기 위해 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용할 수도 있습니다:

  ```python
  a1 = aliased(Address)
  a2 = aliased(Address)
  stmt = select(a1, a2).where(with_parent(u1, User.addresses.of_type(a2)))
  ```

  위의 사용법은 `from_entity()` 인수를 사용하는 것과 동등합니다:

  ```python
  a1 = aliased(Address)
  a2 = aliased(Address)
  stmt = select(a1, a2).where(
      with_parent(u1, User.addresses, from_entity=a2)
  )
  ```

  **매개변수:**
    - **instance** – 어떤 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 가진 인스턴스입니다.
    - **property** – 부모/자식 관계를 맞추기 위해 인스턴스의 어떤 관계를 사용해야 하는지 나타내는 클래스 바인딩 어트리뷰트입니다.
    - **from_entity** – 왼쪽으로 간주할 엔티티입니다. 기본값은 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 자체의 “0번째” 엔티티입니다.

ORM 쿼리 안내

다음 쿼리 안내 섹션: [레거시 Query API](query.md)
