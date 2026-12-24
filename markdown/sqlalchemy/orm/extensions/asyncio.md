<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/asyncio.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 비동기 I/O(asyncio)

Python asyncio 지원입니다. asyncio와 호환되는 방언을 사용하는 Core 사용과 ORM 사용에 대한 지원이 포함됩니다.

버전 1.4에 추가.

경고

**모든** 플랫폼에 관한 중요한 플랫폼 설치 참고 사항은 [Asyncio 플랫폼 설치 참고 사항](#asyncio-install)을 읽어 보세요.

더 보기

[Asynchronous IO Support for Core and ORM](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-3414) - 최초 기능 발표

[Asyncio 통합](../examples.md#examples-asyncio) - asyncio 확장 안에서 Core와 ORM을 사용하는 작동하는 예제를 보여 주는 예제 스크립트.

## Asyncio 플랫폼 설치 참고 사항

asyncio 확장은 [greenlet](https://pypi.org/project/greenlet/) 라이브러리에 의존합니다. 이 의존성은 **기본적으로 설치되지 않습니다**.

`greenlet` 의존성이 있도록 보장하면서 SQLAlchemy를 설치하려면 `[asyncio]` [setuptools extra](https://packaging.python.org/en/latest/tutorials/installing-packages/#installing-setuptools-extras)를 다음과 같이 설치할 수 있으며, 이는 `pip`에 `greenlet`을 설치하도록 지시하는 것도 포함합니다.

```text
pip install sqlalchemy[asyncio]
```

미리 빌드된 wheel 파일이 없는 플랫폼에 `greenlet`을 설치하면 `greenlet`이 소스에서 빌드되며, 이를 위해서는 Python의 개발 라이브러리도 있어야 한다는 점에 유의하세요.

버전 2.1에서 변경: `greenlet`은 더 이상 기본적으로 설치되지 않습니다. asyncio 확장을 사용하려면 `sqlalchemy[asyncio]` 대상을 사용해야 합니다.

## 개요 - Core

Core 사용의 경우 [`create_async_engine()`](#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 함수가 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")의 인스턴스를 만들며, 이는 전통적인 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") API의 비동기 버전을 제공합니다. [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")은 모두 비동기 컨텍스트 관리자를 제공하는 [`AsyncEngine.connect()`](#sqlalchemy.ext.asyncio.AsyncEngine.connect "sqlalchemy.ext.asyncio.AsyncEngine.connect") 메서드와 [`AsyncEngine.begin()`](#sqlalchemy.ext.asyncio.AsyncEngine.begin "sqlalchemy.ext.asyncio.AsyncEngine.begin") 메서드를 통해 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 제공합니다. 그런 다음 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")은 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 제공하는 [`AsyncConnection.execute()`](#sqlalchemy.ext.asyncio.AsyncConnection.execute "sqlalchemy.ext.asyncio.AsyncConnection.execute") 메서드나 스트리밍 서버 측 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")를 제공하는 [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 메서드를 사용하여 문을 호출할 수 있습니다.

```pycon+sql
>>> import asyncio

>>> from sqlalchemy import Column
>>> from sqlalchemy import MetaData
>>> from sqlalchemy import select
>>> from sqlalchemy import String
>>> from sqlalchemy import Table
>>> from sqlalchemy.ext.asyncio import create_async_engine

>>> meta = MetaData()
>>> t1 = Table("t1", meta, Column("name", String(50), primary_key=True))

>>> async def async_main() -> None:
...     engine = create_async_engine("sqlite+aiosqlite://", echo=True)
...
...     async with engine.begin() as conn:
...         await conn.run_sync(meta.drop_all)
...         await conn.run_sync(meta.create_all)
...
...         await conn.execute(
...             t1.insert(), [{"name": "some name 1"}, {"name": "some name 2"}]
...         )
...
...     async with engine.connect() as conn:
...         # select a Result, which will be delivered with buffered
...         # results
...         result = await conn.execute(select(t1).where(t1.c.name == "some name 1"))
...
...         print(result.fetchall())
...
...     # for AsyncEngine created in function scope, close and
...     # clean-up pooled connections
...     await engine.dispose()

>>> asyncio.run(async_main())
BEGIN (implicit)
...
CREATE TABLE t1 (
    name VARCHAR(50) NOT NULL,
    PRIMARY KEY (name)
)
...
INSERT INTO t1 (name) VALUES (?)
[...] [('some name 1',), ('some name 2',)]
COMMIT
BEGIN (implicit)
SELECT t1.name
FROM t1
WHERE t1.name = ?
[...] ('some name 1',)
[('some name 1',)]
ROLLBACK
```

위에서 [`AsyncConnection.run_sync()`](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync") 메서드는 어웨이터블 훅을 포함하지 않는 [`MetaData.create_all()`](../../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 같은 특별한 DDL 함수를 호출하는 데 사용할 수 있습니다.

팁

위 예제의 `async_main` 함수에서 보인 것처럼, 컨텍스트를 벗어나 가비지 컬렉션될 범위에서 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 객체를 사용할 때는 `await`을 사용하여 [`AsyncEngine.dispose()`](#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose") 메서드를 호출하는 것이 좋습니다. 이렇게 하면 연결 풀이 열어 둔 모든 연결이 어웨이터블 컨텍스트 안에서 제대로 폐기됩니다. 블로킹 IO를 사용할 때와 달리, SQLAlchemy는 `__del__`이나 약한 참조 파이널라이저 같은 메서드 안에서 `await`을 호출할 기회가 없으므로 이 연결들을 제대로 폐기할 수 없습니다. 엔진이 범위를 벗어날 때 명시적으로 폐기하지 않으면 가비지 컬렉션 안에서 `RuntimeError: Event loop is closed` 형태의 경고가 표준 출력에 내보내질 수 있습니다.

[`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")은 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환하는 [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 메서드를 통해 “스트리밍” API도 제공합니다. 이 결과 객체는 서버 측 커서를 사용하며 비동기 이터레이터 같은 async/await API를 제공합니다:

```python
async with engine.connect() as conn:
    async_result = await conn.stream(select(t1))

    async for row in async_result:
        print("row: %s" % (row,))
```

## 개요 - ORM

[2.0 스타일](../../glossary.md#term-2.0-style) 쿼리를 사용하면 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스가 완전한 ORM 기능을 제공합니다.

기본 사용 모드에서는 ORM 관계와 열 어트리뷰트가 관여하는 [지연 로딩](../../glossary.md#term-lazy-loading)이나 다른 만료된 어트리뷰트 접근을 피하도록 특별히 주의해야 합니다. 다음 섹션 [AsyncSession을 사용할 때 암묵적 IO 방지하기](#asyncio-orm-avoid-lazyloads)에서 이를 자세히 설명합니다.

경고

[`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 단일 인스턴스는 **여러 동시 태스크에서 사용하기에 안전하지 않습니다**. 배경은 [동시 태스크에서 AsyncSession 사용하기](#asyncio-concurrency) 섹션과 [Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?](../session_basics.md#session-faq-threadsafe) 섹션을 참고하세요.

아래 예제는 매퍼 구성과 세션 구성을 포함한 완전한 예제를 보여 줍니다.

```pycon+sql
>>> from __future__ import annotations

>>> import asyncio
>>> import datetime
>>> from typing import List

>>> from sqlalchemy import ForeignKey
>>> from sqlalchemy import func
>>> from sqlalchemy import select
>>> from sqlalchemy.ext.asyncio import AsyncAttrs
>>> from sqlalchemy.ext.asyncio import async_sessionmaker
>>> from sqlalchemy.ext.asyncio import AsyncSession
>>> from sqlalchemy.ext.asyncio import create_async_engine
>>> from sqlalchemy.orm import DeclarativeBase
>>> from sqlalchemy.orm import Mapped
>>> from sqlalchemy.orm import mapped_column
>>> from sqlalchemy.orm import relationship
>>> from sqlalchemy.orm import selectinload

>>> class Base(AsyncAttrs, DeclarativeBase):
...     pass

>>> class B(Base):
...     __tablename__ = "b"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
...     data: Mapped[str]

>>> class A(Base):
...     __tablename__ = "a"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     data: Mapped[str]
...     create_date: Mapped[datetime.datetime] = mapped_column(server_default=func.now())
...     bs: Mapped[List[B]] = relationship()

>>> async def insert_objects(async_session: async_sessionmaker[AsyncSession]) -> None:
...     async with async_session() as session:
...         async with session.begin():
...             session.add_all(
...                 [
...                     A(bs=[B(data="b1"), B(data="b2")], data="a1"),
...                     A(bs=[], data="a2"),
...                     A(bs=[B(data="b3"), B(data="b4")], data="a3"),
...                 ]
...             )

>>> async def select_and_update_objects(
...     async_session: async_sessionmaker[AsyncSession],
... ) -> None:
...     async with async_session() as session:
...         stmt = select(A).order_by(A.id).options(selectinload(A.bs))
...
...         result = await session.execute(stmt)
...
...         for a in result.scalars():
...             print(a, a.data)
...             print(f"created at: {a.create_date}")
...             for b in a.bs:
...                 print(b, b.data)
...
...         result = await session.execute(select(A).order_by(A.id).limit(1))
...
...         a1 = result.scalars().one()
...
...         a1.data = "new data"
...
...         await session.commit()
...
...         # access attribute subsequent to commit; this is what
...         # expire_on_commit=False allows
...         print(a1.data)
...
...         # alternatively, AsyncAttrs may be used to access any attribute
...         # as an awaitable (new in 2.0.13)
...         for b1 in await a1.awaitable_attrs.bs:
...             print(b1, b1.data)

>>> async def async_main() -> None:
...     engine = create_async_engine("sqlite+aiosqlite://", echo=True)
...
...     # async_sessionmaker: a factory for new AsyncSession objects.
...     # expire_on_commit - don't expire objects after transaction commit
...     async_session = async_sessionmaker(engine, expire_on_commit=False)
...
...     async with engine.begin() as conn:
...         await conn.run_sync(Base.metadata.create_all)
...
...     await insert_objects(async_session)
...     await select_and_update_objects(async_session)
...
...     # for AsyncEngine created in function scope, close and
...     # clean-up pooled connections
...     await engine.dispose()

>>> asyncio.run(async_main())
BEGIN (implicit)
...
CREATE TABLE a (
    id INTEGER NOT NULL,
    data VARCHAR NOT NULL,
    create_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    PRIMARY KEY (id)
)
...
CREATE TABLE b (
    id INTEGER NOT NULL,
    a_id INTEGER NOT NULL,
    data VARCHAR NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(a_id) REFERENCES a (id)
)
...
COMMIT
BEGIN (implicit)
INSERT INTO a (data) VALUES (?) RETURNING id, create_date
[...] ('a1',)
...
INSERT INTO b (a_id, data) VALUES (?, ?) RETURNING id
[...] (1, 'b2')
...
COMMIT
BEGIN (implicit)
SELECT a.id, a.data, a.create_date
FROM a ORDER BY a.id
[...] ()
SELECT b.a_id, b.id, b.data
FROM b
WHERE b.a_id IN (?, ?, ?)
[...] (1, 2, 3)
<A object at ...> a1
created at: ...
<B object at ...> b1
<B object at ...> b2
<A object at ...> a2
created at: ...
<A object at ...> a3
created at: ...
<B object at ...> b3
<B object at ...> b4
SELECT a.id, a.data, a.create_date
FROM a ORDER BY a.id
LIMIT ? OFFSET ?
[...] (1, 0)
UPDATE a SET data=? WHERE a.id = ?
[...] ('new data', 1)
COMMIT
new data
<B object at ...> b1
<B object at ...> b2
```

위 예제에서 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")은 선택적 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker") 헬퍼를 사용하여 인스턴스화됩니다. 이 헬퍼는 고정된 매개변수 집합을 가진 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체의 팩토리를 제공하며, 여기서는 특정 데이터베이스 URL에 대한 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")과 연관시키는 것이 포함됩니다. 그런 다음 다른 메서드에 전달되어 Python 비동기 컨텍스트 관리자(즉 `async with:` 문)에서 사용할 수 있으므로 블록의 끝에서 자동으로 닫힙니다. 이는 [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close") 메서드를 호출하는 것과 동등합니다.

### 동시 태스크에서 AsyncSession 사용하기

[`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체는 **진행 중인 단일 상태 유지 데이터베이스 트랜잭션**을 나타내는 **가변적이고 상태를 유지하는 객체**입니다. 예를 들어 `asyncio.gather()` 같은 API로 asyncio의 동시 태스크를 사용할 때는 **개별 태스크마다 별도의** [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")**을 사용해야** 합니다.

동시 작업 부하에서 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 어떻게 사용해야 하는지에 관한 일반적인 설명은 [Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?](../session_basics.md#session-faq-threadsafe) 섹션을 참고하세요.

### AsyncSession을 사용할 때 암묵적 IO 방지하기

전통적인 asyncio를 사용할 때 애플리케이션은 어트리뷰트 접근 시 IO가 일어날 수 있는 모든 지점을 피해야 합니다. 이를 돕는 데 사용할 수 있는 기법은 아래와 같으며, 그중 상당수는 앞의 예제에 나와 있습니다.

- 지연 로딩 관계, 지연된 열이나 표현식, 또는 만료 시나리오에서 접근되는 어트리뷰트는 [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs") 믹스인을 활용할 수 있습니다. 이 믹스인을 특정 클래스나 더 일반적으로 Declarative `Base` 상위 클래스에 추가하면, 모든 어트리뷰트를 어웨이터블로 제공하는 접근자 [`AsyncAttrs.awaitable_attrs`](#sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs "sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs")를 제공합니다:

  ```python
  from __future__ import annotations

  from typing import List

  from sqlalchemy.ext.asyncio import AsyncAttrs
  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.orm import Mapped
  from sqlalchemy.orm import relationship

  class Base(AsyncAttrs, DeclarativeBase):
      pass

  class A(Base):
      __tablename__ = "a"

      # ... rest of mapping ...

      bs: Mapped[List[B]] = relationship()

  class B(Base):
      __tablename__ = "b"

      # ... rest of mapping ...
  ```

  즉시 로딩을 사용하지 않을 때 새로 로드된 `A` 인스턴스의 `A.bs` 컬렉션에 접근하면 보통 [지연 로딩](../../glossary.md#term-lazy-loading)을 사용하며, 이는 성공하기 위해 보통 데이터베이스에 IO를 내보냅니다. asyncio에서는 암묵적 IO가 허용되지 않으므로 실패합니다. 사전 로딩 작업 없이 asyncio에서 이 어트리뷰트에 직접 접근하려면, [`AsyncAttrs.awaitable_attrs`](#sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs "sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs") 접두사를 지정하여 어트리뷰트를 어웨이터블로 접근할 수 있습니다:

  ```python
  a1 = (await session.scalars(select(A))).one()
  for b1 in await a1.awaitable_attrs.bs:
      print(b1)
  ```

  [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs") 믹스인은 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync") 메서드도 사용하는 내부 방식 위에 간결한 파사드를 제공합니다.

  버전 2.0.13에 추가.

  더 보기

  [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs")
- SQLAlchemy 2.0의 [쓰기 전용 관계](../large_collections.md#write-only-relationship) 기능을 사용하면 컬렉션을, 암묵적으로 IO를 내보내지 않는 **쓰기 전용 컬렉션**으로 교체할 수 있습니다. 이 기능을 사용하면 컬렉션은 절대 읽히지 않고 명시적 SQL 호출을 사용하여 쿼리되기만 합니다. asyncio와 함께 사용하는 쓰기 전용 컬렉션의 예는 [Asyncio 통합](../examples.md#examples-asyncio) 섹션의 `async_orm_writeonly.py` 예제를 참고하세요.

  쓰기 전용 컬렉션을 사용하면 컬렉션에 관한 프로그램의 동작이 단순하고 예측하기 쉽습니다. 그러나 단점은 이런 컬렉션 여러 개를 한꺼번에 로드하는 내장 시스템이 없으므로 수동으로 수행해야 한다는 것입니다. 따라서 아래의 많은 항목은 더 많은 주의가 필요한, 전통적인 지연 로드 관계를 asyncio와 함께 사용할 때의 특정 기법을 다룹니다.
- [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs")를 사용하지 않는 경우, 기본적으로 SQL을 내보내려고 시도하지 않도록 관계를 `lazy="raise"`로 선언할 수 있습니다. 컬렉션을 로드하려면 대신 [즉시 로딩](../../glossary.md#term-eager-loading)을 사용합니다.
- 가장 유용한 즉시 로딩 전략은 [`selectinload()`](../queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 즉시 로더이며, 앞의 예제에서 `await session.execute()` 호출 범위 안에서 `A.bs` 컬렉션을 즉시 로드하는 데 사용됩니다:

  ```python
  stmt = select(A).options(selectinload(A.bs))
  ```
- 새 객체를 생성할 때 **컬렉션에는 항상 기본값인 빈 컬렉션이 할당됩니다**. 위 예제에서는 리스트입니다:

  ```python
  A(bs=[], data="a2")
  ```

  이를 통해 위의 `A` 객체가 플러시될 때 `.bs` 컬렉션이 존재하고 읽을 수 있습니다. 그렇지 않으면 `A`가 플러시될 때 `.bs`가 로드되지 않은 상태가 되어 접근 시 오류가 발생합니다.
- [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")은 [`Session.expire_on_commit`](../session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session")을 False로 설정하여 구성되므로, 끝부분에서 어트리뷰트에 접근하는 줄처럼 [`AsyncSession.commit()`](#sqlalchemy.ext.asyncio.AsyncSession.commit "sqlalchemy.ext.asyncio.AsyncSession.commit")을 호출한 이후에도 객체의 어트리뷰트에 접근할 수 있습니다:

  ```python
  # create AsyncSession with expire_on_commit=False
  async_session = AsyncSession(engine, expire_on_commit=False)

  # sessionmaker version
  async_session = async_sessionmaker(engine, expire_on_commit=False)

  async with async_session() as session:
      result = await session.execute(select(A).order_by(A.id))

      a1 = result.scalars().first()

      # commit would normally expire all attributes
      await session.commit()

      # access attribute subsequent to commit; this is what
      # expire_on_commit=False allows
      print(a1.data)
  ```

다른 지침은 다음과 같습니다.

- 만료가 절대적으로 필요**하더라도** [`AsyncSession.expire()`](#sqlalchemy.ext.asyncio.AsyncSession.expire "sqlalchemy.ext.asyncio.AsyncSession.expire") 같은 메서드는 피하고 [`AsyncSession.refresh()`](#sqlalchemy.ext.asyncio.AsyncSession.refresh "sqlalchemy.ext.asyncio.AsyncSession.refresh")를 사용해야 합니다. asyncio를 사용할 때는 보통 [`Session.expire_on_commit`](../session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session")을 `False`로 설정해야 하므로 만료는 일반적으로 필요하지 **않습니다**.
- 원하는 어트리뷰트 이름을 [`Session.refresh.attribute_names`](../session_api.md#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh")에 명시적으로 전달**하면** [`AsyncSession.refresh()`](#sqlalchemy.ext.asyncio.AsyncSession.refresh "sqlalchemy.ext.asyncio.AsyncSession.refresh")를 사용하여 지연 로드 관계를 **asyncio에서 명시적으로 로드할 수 있습니다**. 예:

  ```python
  # assume a_obj is an A that has lazy loaded A.bs collection
  a_obj = await async_session.get(A, [1])

  # force the collection to load by naming it in attribute_names
  await async_session.refresh(a_obj, ["bs"])

  # collection is present
  print(f"bs collection: {a_obj.bs}")
  ```

  물론 지연 로드할 필요 없이 컬렉션이 이미 설정되어 있도록 미리 즉시 로딩을 사용하는 것이 더 좋습니다.

  버전 2.0.4에 추가: [`Session.refresh.attribute_names`](../session_api.md#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh") 매개변수에 명시적으로 이름을 지정한 경우, [`AsyncSession.refresh()`](#sqlalchemy.ext.asyncio.AsyncSession.refresh "sqlalchemy.ext.asyncio.AsyncSession.refresh")와 기반 [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드가 지연 로드 관계를 강제로 로드하는 지원을 추가했습니다. 이전 버전에서는 매개변수에 이름을 지정하더라도 관계를 조용히 건너뛰었습니다.
- [캐스케이드](../cascades.md#unitofwork-cascades)에 문서화된 `all` 캐스케이드 옵션의 사용을 피하고 원하는 캐스케이드 기능을 명시적으로 나열하세요. `all` 캐스케이드 옵션은 무엇보다도 [refresh-expire](../cascades.md#cascade-refresh-expire) 설정을 포함합니다. 이는 [`AsyncSession.refresh()`](#sqlalchemy.ext.asyncio.AsyncSession.refresh "sqlalchemy.ext.asyncio.AsyncSession.refresh") 메서드가 관련 객체의 어트리뷰트를 만료시키지만, [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 안에 즉시 로딩이 구성되어 있지 않다면 그 관련 객체를 반드시 새로 고치지는 않아 만료된 상태로 남겨 둔다는 뜻입니다.
- [`deferred()`](../queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 열을 사용하는 경우, 위에서 언급한 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에 더하여 이 열에도 적절한 로더 옵션을 사용해야 합니다. 지연된 열 로딩에 관한 배경은 [열 지연으로 로드할 열 제한하기](../queryguide/columns.md#orm-queryguide-column-deferral)을 참고하세요.

- [동적 관계 로더](../large_collections.md#dynamic-relationship)에서 설명하는 “dynamic” 관계 로더 전략은 기본적으로 asyncio 방식과 호환되지 않습니다. [asyncio에서 동기 메서드와 함수 실행하기](#session-run-sync)에서 설명하는 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync") 메서드 안에서 호출하거나, `.statement` 어트리뷰트를 사용하여 일반 select를 얻는 경우에만 직접 사용할 수 있습니다:

  ```python
  user = await session.get(User, 42)
  addresses = (await session.scalars(user.addresses.statement)).all()
  stmt = user.addresses.statement.where(Address.email_address.startswith("patrick"))
  addresses_filter = (await session.scalars(stmt)).all()
  ```

  SQLAlchemy 버전 2.0에서 도입된 [쓰기 전용](../large_collections.md#write-only-relationship) 기법은 asyncio와 완전히 호환되며 우선적으로 사용해야 합니다.

  더 보기

  [“Dynamic” relationship loaders superseded by “Write Only”](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-dynamic-loaders) - 2.0 스타일로의 마이그레이션에 관한 참고 사항
- MySQL 8처럼 RETURNING을 지원하지 않는 데이터베이스에서 asyncio를 사용하는 경우, [`Mapper.eager_defaults`](../mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 옵션을 사용하지 않으면 새로 플러시된 객체에서 생성된 타임스탬프 같은 서버 기본값을 사용할 수 없습니다. SQLAlchemy 2.0에서 이 동작은 행이 INSERT될 때 RETURNING을 사용하여 새 값을 가져오는 PostgreSQL, SQLite, MariaDB 같은 백엔드에 자동으로 적용됩니다.

### asyncio에서 동기 메서드와 함수 실행하기

Deep Alchemy

이 방식은 본질적으로 SQLAlchemy가 애초에 asyncio 인터페이스를 제공할 수 있게 하는 메커니즘을 공개적으로 노출하는 것입니다. 이렇게 하는 데 기술적인 문제는 없지만, 전반적으로 이 방식은 asyncio 프로그래밍 모델의 핵심 철학 일부에 반하므로 아마도 “논란의 여지가 있는” 것으로 볼 수 있습니다. 그 철학은 본질적으로 IO를 호출할 가능성이 있는 모든 프로그래밍 문에는 **반드시** `await` 호출이 있어야 하며, 그렇지 않으면 IO가 일어날 수 있는 모든 줄을 프로그램이 명시적으로 분명하게 하지 않는다는 것입니다. 이 방식은 그 일반적인 개념을 바꾸지 않습니다. 다만 일련의 동기 IO 명령이 함수 호출 범위 안에서 이 규칙의 예외가 되도록 허용하며, 본질적으로 하나의 어웨이터블로 묶습니다.

asyncio 이벤트 루프 안에서 전통적인 SQLAlchemy “지연 로딩”을 통합하는 대안적 수단으로, [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync")라는 **선택적** 메서드가 제공됩니다. 이 메서드는 임의의 Python 함수를 greenlet 안에서 실행하며, 전통적인 동기 프로그래밍 개념은 데이터베이스 드라이버에 도달할 때 `await`을 사용하도록 변환됩니다. 여기서 가정해 볼 수 있는 방식은 asyncio 지향 애플리케이션이 데이터베이스 관련 메서드를 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync")로 호출하는 함수로 묶는 것입니다.

위 예제를 변경하여 `A.bs` 컬렉션에 [`selectinload()`](../queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 사용하지 않으면, 이 어트리뷰트 접근을 별도의 함수 안에서 처리할 수 있습니다:

```python
import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

def fetch_and_update_objects(session):
    """run traditional sync-style ORM code in a function that will be
    invoked within an awaitable.

    """

    # the session object here is a traditional ORM Session.
    # all features are available here including legacy Query use.

    stmt = select(A)

    result = session.execute(stmt)
    for a1 in result.scalars():
        print(a1)

        # lazy loads
        for b1 in a1.bs:
            print(b1)

    # legacy Query use
    a1 = session.query(A).order_by(A.id).first()

    a1.data = "new data"

async def async_main():
    engine = create_async_engine(
        "postgresql+asyncpg://scott:tiger@localhost/test",
        echo=True,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSession(engine) as session:
        async with session.begin():
            session.add_all(
                [
                    A(bs=[B(), B()], data="a1"),
                    A(bs=[B()], data="a2"),
                    A(bs=[B(), B()], data="a3"),
                ]
            )

        await session.run_sync(fetch_and_update_objects)

        await session.commit()

    # for AsyncEngine created in function scope, close and
    # clean-up pooled connections
    await engine.dispose()

asyncio.run(async_main())
```

특정 함수를 “동기” 실행기 안에서 실행하는 위의 방식은 `gevent` 같은 이벤트 기반 프로그래밍 라이브러리 위에서 SQLAlchemy 애플리케이션을 실행하는 애플리케이션과 몇 가지 유사점이 있습니다. 차이점은 다음과 같습니다.

1. `gevent`를 사용할 때와 달리, `gevent` 이벤트 루프에 통합할 필요 없이 표준 Python asyncio 이벤트 루프나 임의의 사용자 정의 이벤트 루프를 계속 사용할 수 있습니다.
2. “몽키 패칭”이 전혀 없습니다. 위 예제는 실제 asyncio 드라이버를 사용하며, 기반 SQLAlchemy 연결 풀도 연결을 풀링하는 데 Python 내장 `asyncio.Queue`를 사용합니다.
3. 프로그램은 사실상 성능 저하 없이 async/await 코드와 동기 코드를 사용하는 포함된 함수 사이를 자유롭게 전환할 수 있습니다. “스레드 실행기”나 추가 대기자 또는 동기화를 사용하지 않습니다.
4. 기반 네트워크 드라이버도 순수 Python asyncio 개념을 사용하며, `gevent`와 `eventlet`이 제공하는 것과 같은 서드파티 네트워킹 라이브러리는 사용하지 않습니다.

## asyncio 확장에서 이벤트 사용하기

SQLAlchemy [이벤트 시스템](../../core/event.md#event-toplevel)은 asyncio 확장이 직접 노출하지 않습니다. 즉 SQLAlchemy 이벤트 핸들러의 “비동기” 버전은 아직 없습니다.

그러나 asyncio 확장은 일반적인 동기 SQLAlchemy API를 둘러싸므로, asyncio를 사용하지 않을 때와 마찬가지로 일반 “동기” 스타일 이벤트 핸들러를 자유롭게 사용할 수 있습니다.

아래에서 자세히 설명하듯이, asyncio를 향한 API에 이벤트를 등록하는 두 가지 전략이 현재 있습니다.

- 이벤트를 프록시된 객체를 참조하는 `sync` 어트리뷰트와 연관시켜 인스턴스 수준(예: 특정 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 인스턴스)에서 이벤트를 등록할 수 있습니다. 예를 들어 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 인스턴스에 [`PoolEvents.connect()`](../../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트를 등록하려면 [`AsyncEngine.sync_engine`](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine "sqlalchemy.ext.asyncio.AsyncEngine.sync_engine") 어트리뷰트를 대상으로 사용하세요. 대상은 다음과 같습니다.

  > [`AsyncEngine.sync_engine`](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine "sqlalchemy.ext.asyncio.AsyncEngine.sync_engine")
  >
  > [`AsyncConnection.sync_connection`](#sqlalchemy.ext.asyncio.AsyncConnection.sync_connection "sqlalchemy.ext.asyncio.AsyncConnection.sync_connection")
  >
  > [`AsyncConnection.sync_engine`](#sqlalchemy.ext.asyncio.AsyncConnection.sync_engine "sqlalchemy.ext.asyncio.AsyncConnection.sync_engine")
  >
  > [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")
- 같은 타입의 모든 인스턴스(예: 모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 인스턴스)를 대상으로 하여 클래스 수준에서 이벤트를 등록하려면 대응하는 동기 스타일 클래스를 사용하세요. 예를 들어 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에 [`SessionEvents.before_commit()`](../events.md#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit") 이벤트를 등록하려면 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스를 대상으로 사용하세요.
- [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 수준에서 등록하려면 [`async_sessionmaker.sync_session_class`](#sqlalchemy.ext.asyncio.async_sessionmaker.params.sync_session_class "sqlalchemy.ext.asyncio.async_sessionmaker")를 사용하여 명시적 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")와 결합하고, 이벤트를 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 연관시키세요.

asyncio 컨텍스트 안에 있는 이벤트 핸들러에서 작업할 때, [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 같은 객체는 `await`이나 `async`를 사용할 필요 없이 계속 일반적인 “동기” 방식으로 작동합니다. 메시지가 궁극적으로 asyncio 데이터베이스 어댑터에 수신되면 호출 스타일이 다시 asyncio 호출 스타일로 투명하게 조정됩니다. [`PoolEvents.connect()`](../../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect")처럼 DBAPI 수준 연결이 전달되는 이벤트의 경우, 이 객체는 동기 스타일 호출을 asyncio 드라이버에 맞추는 [pep-249](../../glossary.md#term-pep-249) 호환 “연결” 객체입니다.

### Async Engine / Session / Sessionmaker의 이벤트 리스너 예제

비동기를 향한 API 구성 요소와 연관된 동기 스타일 이벤트 핸들러의 몇 가지 예는 아래와 같습니다.

- **AsyncEngine의 Core 이벤트**

  이 예제에서는 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")의 [`AsyncEngine.sync_engine`](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine "sqlalchemy.ext.asyncio.AsyncEngine.sync_engine") 어트리뷰트를 [`ConnectionEvents`](../../core/events.md#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")와 [`PoolEvents`](../../core/events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")의 대상으로 접근합니다:

  ```python
  import asyncio

  from sqlalchemy import event
  from sqlalchemy import text
  from sqlalchemy.engine import Engine
  from sqlalchemy.ext.asyncio import create_async_engine

  engine = create_async_engine("postgresql+asyncpg://scott:tiger@localhost:5432/test")

  # connect event on instance of Engine
  @event.listens_for(engine.sync_engine, "connect")
  def my_on_connect(dbapi_con, connection_record):
      print("New DBAPI connection:", dbapi_con)
      cursor = dbapi_con.cursor()

      # sync style API use for adapted DBAPI connection / cursor
      cursor.execute("select 'execute from event'")
      print(cursor.fetchone()[0])

  # before_execute event on all Engine instances
  @event.listens_for(Engine, "before_execute")
  def my_before_execute(
      conn,
      clauseelement,
      multiparams,
      params,
      execution_options,
  ):
      print("before execute!")

  async def go():
      async with engine.connect() as conn:
          await conn.execute(text("select 1"))
      await engine.dispose()

  asyncio.run(go())
  ```

  출력:

  ```text
  New DBAPI connection: <AdaptedConnection <asyncpg.connection.Connection object at 0x7f33f9b16960>>
  execute from event
  before execute!
  ```
- **AsyncSession의 ORM 이벤트**

  이 예제에서는 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")을 [`SessionEvents`](../events.md#sqlalchemy.orm.SessionEvents "sqlalchemy.orm.SessionEvents")의 대상으로 접근합니다:

  ```python
  import asyncio

  from sqlalchemy import event
  from sqlalchemy import text
  from sqlalchemy.ext.asyncio import AsyncSession
  from sqlalchemy.ext.asyncio import create_async_engine
  from sqlalchemy.orm import Session

  engine = create_async_engine("postgresql+asyncpg://scott:tiger@localhost:5432/test")

  session = AsyncSession(engine)

  # before_commit event on instance of Session
  @event.listens_for(session.sync_session, "before_commit")
  def my_before_commit(session):
      print("before commit!")

      # sync style API use on Session
      connection = session.connection()

      # sync style API use on Connection
      result = connection.execute(text("select 'execute from event'"))
      print(result.first())

  # after_commit event on all Session instances
  @event.listens_for(Session, "after_commit")
  def my_after_commit(session):
      print("after commit!")

  async def go():
      await session.execute(text("select 1"))
      await session.commit()

      await session.close()
      await engine.dispose()

  asyncio.run(go())
  ```

  출력:

  ```text
  before commit!
  execute from event
  after commit!
  ```
- **async_sessionmaker의 ORM 이벤트**

  이 사용 사례에서는 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 이벤트 대상으로 만든 다음, [`async_sessionmaker.sync_session_class`](#sqlalchemy.ext.asyncio.async_sessionmaker.params.sync_session_class "sqlalchemy.ext.asyncio.async_sessionmaker") 매개변수를 사용하여 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")에 할당합니다:

  ```python
  import asyncio

  from sqlalchemy import event
  from sqlalchemy.ext.asyncio import async_sessionmaker
  from sqlalchemy.orm import sessionmaker

  sync_maker = sessionmaker()
  maker = async_sessionmaker(sync_session_class=sync_maker)

  @event.listens_for(sync_maker, "before_commit")
  def before_commit(session):
      print("before commit")

  async def main():
      async_session = maker()

      await async_session.commit()

  asyncio.run(main())
  ```

  출력:

  ```text
  before commit
  ```

asyncio와 이벤트, 정반대의 두 가지

SQLAlchemy 이벤트는 본질적으로 특정 SQLAlchemy 과정의 **내부**에서 일어납니다. 즉 이벤트는 항상 최종 사용자 코드가 어떤 특정 SQLAlchemy API를 호출한 *이후*, 그리고 그 API의 다른 내부 측면이 일어나기 *이전*에 발생합니다.

이를 최종 사용자 API에서 DBAPI 함수로 이어지는 SQLAlchemy의 일반적인 흐름의 **외부**에서 일어나는 asyncio 확장의 아키텍처와 대조해 보세요.

메시지의 흐름은 다음과 같이 시각화할 수 있습니다.

```text
 SQLAlchemy    SQLAlchemy        SQLAlchemy          SQLAlchemy   plain
  asyncio      asyncio           ORM/Core            asyncio      asyncio
  (public      (internal)                            (internal)
  facing)
-------------|------------|------------------------|-----------|------------
asyncio API  |            |                        |           |
call  ->     |            |                        |           |
             |  ->  ->    |                        |  ->  ->   |
             |~~~~~~~~~~~~| sync API call ->       |~~~~~~~~~~~|
             | asyncio    |  event hooks ->        | sync      |
             | to         |   invoke action ->     | to        |
             | sync       |    event hooks ->      | asyncio   |
             | (greenlet) |     dialect ->         | (leave    |
             |~~~~~~~~~~~~|      event hooks ->    | greenlet) |
             |  ->  ->    |       sync adapted     |~~~~~~~~~~~|
             |            |               DBAPI -> |  ->  ->   | asyncio
             |            |                        |           | driver -> database
```

위에서 API 호출은 항상 asyncio로 시작하여 동기 API를 거쳐 asyncio로 끝나며, 그런 다음 결과가 같은 체인을 통해 반대 방향으로 전파됩니다. 그 사이에서 메시지는 먼저 동기 스타일 API 사용으로 조정된 다음 다시 비동기 스타일로 조정됩니다. 이벤트 훅은 본질적으로 “동기 스타일 API 사용”의 중간에서 일어납니다. 따라서 이벤트 훅 안에 제시되는 API는 asyncio API 요청이 동기로 조정된 과정의 내부에서 일어나며, 데이터베이스 API로 나가는 메시지는 투명하게 asyncio로 변환됩니다.

### 연결 풀 이벤트와 다른 이벤트에서 어웨이터블 전용 드라이버 메서드 사용하기

위 섹션에서 설명한 대로 [`PoolEvents`](../../core/events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents") 이벤트 핸들러를 중심으로 하는 것과 같은 이벤트 핸들러는 동기 스타일 “DBAPI” 연결을 받습니다. 이는 기반 asyncio “드라이버” 연결을 SQLAlchemy 내부에서 사용할 수 있는 연결로 조정하기 위해 SQLAlchemy asyncio 방언이 제공하는 래퍼 객체입니다. 이런 이벤트 핸들러의 사용자 정의 구현이 궁극적인 “드라이버” 연결을 직접 사용하면서 그 드라이버 연결의 어웨이터블 전용 메서드를 사용해야 하는 특수한 사용 사례가 있습니다. asyncpg 드라이버가 제공하는 `.set_type_codec()` 메서드가 그 예입니다.

이 사용 사례를 수용하기 위해 SQLAlchemy의 [`AdaptedConnection`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection "sqlalchemy.engine.AdaptedConnection") 클래스는 이벤트 핸들러나 다른 SQLAlchemy 내부의 “동기” 컨텍스트 안에서 어웨이터블 함수를 호출할 수 있게 하는 [`AdaptedConnection.run_async()`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection.run_async "sqlalchemy.engine.AdaptedConnection.run_async") 메서드를 제공합니다. 이 메서드는 동기 스타일 메서드가 비동기에서 실행될 수 있게 하는 [`AsyncConnection.run_sync()`](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync") 메서드와 직접적으로 유사합니다.

[`AdaptedConnection.run_async()`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection.run_async "sqlalchemy.engine.AdaptedConnection.run_async")에는 가장 안쪽의 “드라이버” 연결을 단일 인수로 받아, [`AdaptedConnection.run_async()`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection.run_async "sqlalchemy.engine.AdaptedConnection.run_async") 메서드가 호출할 어웨이터블을 반환하는 함수를 전달해야 합니다. 주어진 함수 자체를 `async`로 선언할 필요는 없습니다. 반환된 어웨이터블 값은 반환된 뒤 호출되므로 Python `lambda:`여도 전혀 문제가 없습니다:

```python
from sqlalchemy import event
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine(...)

@event.listens_for(engine.sync_engine, "connect")
def register_custom_types(dbapi_connection, *args):
    dbapi_connection.run_async(
        lambda connection: connection.set_type_codec(
            "MyCustomType",
            encoder,
            decoder,  # ...
        )
    )
```

위에서 `register_custom_types` 이벤트 핸들러에 전달되는 객체는 기반이 되는 비동기 전용 드라이버 수준 연결 객체에 DBAPI와 유사한 인터페이스를 제공하는 [`AdaptedConnection`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection "sqlalchemy.engine.AdaptedConnection")의 인스턴스입니다. 그러면 [`AdaptedConnection.run_async()`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection.run_async "sqlalchemy.engine.AdaptedConnection.run_async") 메서드가 기반 드라이버 수준 연결에 작업할 수 있는 어웨이터블 환경에 대한 접근을 제공합니다.

버전 1.4.30에 추가.

## 여러 asyncio 이벤트 루프 사용하기

예를 들어 asyncio를 멀티스레딩과 결합하는 흔하지 않은 경우처럼 여러 이벤트 루프를 사용하는 애플리케이션은, 기본 풀 구현을 사용할 때 서로 다른 이벤트 루프와 같은 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 공유하지 않아야 합니다.

[`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 한 이벤트 루프에서 다른 이벤트 루프로 전달하는 경우, 새 이벤트 루프에서 다시 사용하기 전에 [`AsyncEngine.dispose()`](#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose") 메서드를 호출해야 합니다. 그렇게 하지 않으면 `Task <Task pending ...> got Future attached to a different loop`와 같은 `RuntimeError`가 발생할 수 있습니다

서로 다른 루프 간에 같은 엔진을 공유해야 하는 경우, [`NullPool`](../../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 사용하여 풀링을 비활성화하도록 구성하여 Engine이 어떤 연결도 두 번 이상 사용하지 않게 해야 합니다:

```python
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

engine = create_async_engine(
    "postgresql+asyncpg://user:pass@host/dbname",
    poolclass=NullPool,
)
```

## asyncio 범위 지정 세션 사용하기

스레드 방식 SQLAlchemy에서 [`scoped_session`](../contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 객체와 함께 사용하는 “범위 지정 세션” 패턴은 [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")이라는 조정된 버전을 사용하여 asyncio에서도 사용할 수 있습니다.

팁

SQLAlchemy는 일반적으로 새로운 개발에 “범위 지정” 패턴을 권장하지 않습니다. 스레드나 태스크 안의 작업이 완료되면 명시적으로 해체해야 하는 가변 전역 상태에 의존하기 때문입니다. 특히 asyncio를 사용할 때는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 필요로 하는 어웨이터블 함수에 직접 전달하는 것이 더 나을 것입니다.

[`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 사용할 때, asyncio 컨텍스트에는 “스레드 로컬” 개념이 없으므로 생성자에 “scopefunc” 매개변수를 제공해야 합니다. 아래 예제는 이 목적으로 `asyncio.current_task()` 함수를 사용하는 것을 보여 줍니다:

```python
from asyncio import current_task

from sqlalchemy.ext.asyncio import (
    async_scoped_session,
    async_sessionmaker,
)

async_session_factory = async_sessionmaker(
    some_async_engine,
    expire_on_commit=False,
)
AsyncScopedSession = async_scoped_session(
    async_session_factory,
    scopefunc=current_task,
)
some_async_session = AsyncScopedSession()
```

경고

[`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")이 사용하는 “scopefunc”는 태스크 안에서 기반 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 접근할 때마다 한 번씩, **임의의 횟수만큼** 호출됩니다. 따라서 이 함수는 **멱등적**이고 가벼워야 하며, 콜백을 설정하는 것처럼 상태를 생성하거나 변경하려고 시도하지 않아야 합니다.

경고

범위의 “키”로 `current_task()`를 사용하려면, 태스크가 완료될 때 키가 레지스트리에서 제거되도록 가장 바깥쪽 어웨이터블 안에서 [`async_scoped_session.remove()`](#sqlalchemy.ext.asyncio.async_scoped_session.remove "sqlalchemy.ext.asyncio.async_scoped_session.remove") 메서드를 호출해야 합니다. 그렇지 않으면 태스크 핸들과 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 메모리에 남아 본질적으로 메모리 누수가 생깁니다. [`async_scoped_session.remove()`](#sqlalchemy.ext.asyncio.async_scoped_session.remove "sqlalchemy.ext.asyncio.async_scoped_session.remove")의 올바른 사용법을 보여 주는 다음 예제를 참고하세요.

[`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")에는 [`scoped_session`](../contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")과 비슷한 **프록시 동작**이 포함되어 있습니다. 즉 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")으로 직접 취급할 수 있으며, [`async_scoped_session.remove()`](#sqlalchemy.ext.asyncio.async_scoped_session.remove "sqlalchemy.ext.asyncio.async_scoped_session.remove") 메서드를 포함하여 일반적인 `await` 키워드가 필요하다는 점을 염두에 두어야 합니다:

```python
async def some_function(some_async_session, some_object):
    # use the AsyncSession directly
    some_async_session.add(some_object)

    # use the AsyncSession via the context-local proxy
    await AsyncScopedSession.commit()

    # "remove" the current proxied AsyncSession for the local context
    await AsyncScopedSession.remove()
```

버전 1.4.19에 추가.

## Inspector로 스키마 객체 검사하기

SQLAlchemy는 아직 [`Inspector`](../../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")([Inspector를 사용한 세밀한 리플렉션](../../core/reflection.md#metadata-reflection-inspector)에서 소개)의 asyncio 버전을 제공하지 않습니다. 그러나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")의 [`AsyncConnection.run_sync()`](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync") 메서드를 활용하여 asyncio 컨텍스트에서 기존 인터페이스를 사용할 수 있습니다:

```python
import asyncio

from sqlalchemy import inspect
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine("postgresql+asyncpg://scott:tiger@localhost/test")

def use_inspector(conn):
    inspector = inspect(conn)
    # use the inspector
    print(inspector.get_view_names())
    # return any value to the caller
    return inspector.get_table_names()

async def async_main():
    async with engine.connect() as conn:
        tables = await conn.run_sync(use_inspector)

asyncio.run(async_main())
```

더 보기

[데이터베이스 객체 리플렉션](../../core/reflection.md#metadata-reflection)

[런타임 검사 API](../../core/inspection.md#inspection-toplevel)

## Engine API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [async_engine_from_config](#sqlalchemy.ext.asyncio.async_engine_from_config)(configuration[, prefix], **kwargs) | 구성 딕셔너리를 사용하여 새 AsyncEngine 인스턴스를 생성합니다. |
| [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection) | [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 asyncio 프록시입니다. |
| [AsyncEngine](#sqlalchemy.ext.asyncio.AsyncEngine) | [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 asyncio 프록시입니다. |
| [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction) | [`Transaction`](../../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 asyncio 프록시입니다. |
| [create_async_engine](#sqlalchemy.ext.asyncio.create_async_engine)(url, **kw) | 새 비동기 엔진 인스턴스를 생성합니다. |
| [create_async_pool_from_url](#sqlalchemy.ext.asyncio.create_async_pool_from_url)(url, **kwargs) | 새 비동기 엔진 인스턴스를 생성합니다. |

***function* sqlalchemy.ext.asyncio.create_async_engine(*url: str | [URL](../../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*, *kw: Any*) → [AsyncEngine](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")**
  새 비동기 엔진 인스턴스를 생성합니다.

  [`create_async_engine()`](#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")에 전달하는 인수는 [`create_engine()`](../../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에 전달하는 인수와 대부분 동일합니다. 지정된 방언은 [asyncpg](../../dialects/postgresql.md#dialect-postgresql-asyncpg)처럼 asyncio와 호환되는 방언이어야 합니다.

  버전 1.4에 추가.

  **매개변수:**
    **async_creator** –

    드라이버 수준 asyncio 연결을 반환하는 비동기 콜러블입니다. 주어진 경우 함수는 인수를 받지 않고 기반 asyncio 데이터베이스 드라이버의 새 asyncio 연결을 반환해야 합니다. 연결은 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")과 함께 사용하기 위한 적절한 구조로 감싸집니다. URL에 지정된 매개변수는 여기에 적용되지 않으며, creator 함수는 자체 연결 매개변수를 사용해야 한다는 점에 유의하세요.

    이 매개변수는 [`create_engine()`](../../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수의 [`create_engine.creator`](../../core/engines.md#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine") 매개변수에 상응하는 asyncio 버전입니다.

    버전 2.0.16에 추가.

***function* sqlalchemy.ext.asyncio.async_engine_from_config(*configuration: Dict[str, Any]*, *prefix: str = 'sqlalchemy.'*, *kwargs: Any*) → [AsyncEngine](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.engine.AsyncEngine")**
  구성 딕셔너리를 사용하여 새 AsyncEngine 인스턴스를 생성합니다.

  이 함수는 요청된 방언이 [asyncpg](../../dialects/postgresql.md#dialect-postgresql-asyncpg)처럼 asyncio와 호환되는 방언이어야 한다는 점을 제외하면 SQLAlchemy Core의 [`engine_from_config()`](../../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config") 함수와 유사합니다. 함수의 인수 시그니처는 [`engine_from_config()`](../../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config")의 시그니처와 동일합니다.

  버전 1.4.29에 추가.

***function* sqlalchemy.ext.asyncio.create_async_pool_from_url(*url: str | [URL](../../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*, *kwargs: Any*) → [Pool](../../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")**
  새 비동기 엔진 인스턴스를 생성합니다.

  [`create_async_pool_from_url()`](#sqlalchemy.ext.asyncio.create_async_pool_from_url "sqlalchemy.ext.asyncio.create_async_pool_from_url")에 전달하는 인수는 [`create_pool_from_url()`](../../core/engines.md#sqlalchemy.create_pool_from_url "sqlalchemy.create_pool_from_url") 함수에 전달하는 인수와 대부분 동일합니다. 지정된 방언은 [asyncpg](../../dialects/postgresql.md#dialect-postgresql-asyncpg)처럼 asyncio와 호환되는 방언이어야 합니다.

  버전 2.0.10에 추가.

***class* sqlalchemy.ext.asyncio.AsyncEngine**
  *상속 원본*: `sqlalchemy.ext.asyncio.base.ProxyComparable`, `sqlalchemy.ext.asyncio.AsyncConnectable`

  [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 asyncio 프록시입니다.

  [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")은 [`create_async_engine()`](#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 함수를 사용하여 얻습니다:

  ```python
  from sqlalchemy.ext.asyncio import create_async_engine

  engine = create_async_engine("postgresql+asyncpg://user:pass@host/dbname")
  ```

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [begin](#sqlalchemy.ext.asyncio.AsyncEngine.begin)() | 진입하면 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")이 설정된 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 제공하는 컨텍스트 관리자를 반환합니다. |
  | [clear_compiled_cache](#sqlalchemy.ext.asyncio.AsyncEngine.clear_compiled_cache)() | 방언과 연관된 컴파일 캐시를 비웁니다. |
  | [connect](#sqlalchemy.ext.asyncio.AsyncEngine.connect)() | [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다. |
  | [dialect](#sqlalchemy.ext.asyncio.AsyncEngine.dialect) | [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.dialect` 어트리뷰트의 프록시입니다. |
  | [dispose](#sqlalchemy.ext.asyncio.AsyncEngine.dispose)() | 이 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이 사용하는 연결 풀을 폐기합니다. |
  | [driver](#sqlalchemy.ext.asyncio.AsyncEngine.driver) | 이 `Engine`이 사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 드라이버 이름입니다. |
  | [echo](#sqlalchemy.ext.asyncio.AsyncEngine.echo) | `True`이면 이 요소의 로그 출력을 활성화합니다. |
  | [engine](#sqlalchemy.ext.asyncio.AsyncEngine.engine) | 이 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다. |
  | [execution_options](#sqlalchemy.ext.asyncio.AsyncEngine.execution_options)() | 주어진 실행 옵션을 가진 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 제공하는 새 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 반환합니다. |
  | [get_execution_options](#sqlalchemy.ext.asyncio.AsyncEngine.get_execution_options)() | 실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다. |
  | [name](#sqlalchemy.ext.asyncio.AsyncEngine.name) | 이 `Engine`이 사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 문자열 이름입니다. |
  | [pool](#sqlalchemy.ext.asyncio.AsyncEngine.pool) | [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.pool` 어트리뷰트의 프록시입니다. |
  | [raw_connection](#sqlalchemy.ext.asyncio.AsyncEngine.raw_connection)() | 연결 풀에서 “가공되지 않은” DBAPI 연결을 반환합니다. |
  | [sync_engine](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine) | 이 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이 요청을 프록시하는 동기 스타일 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 참조입니다. |
  | [update_execution_options](#sqlalchemy.ext.asyncio.AsyncEngine.update_execution_options)() | 이 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 기본 execution_options 딕셔너리를 업데이트합니다. |
  | [url](#sqlalchemy.ext.asyncio.AsyncEngine.url) | [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.url` 어트리뷰트의 프록시입니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)begin() → AsyncIterator[[AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.engine.AsyncConnection")]**
    진입하면 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")이 설정된 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 제공하는 컨텍스트 관리자를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    async with async_engine.begin() as conn:
        await conn.execute(
            text("insert into table (x, y, z) values (1, 2, 3)")
        )
        await conn.execute(text("my_special_procedure(5)"))
    ```

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)clear_compiled_cache() → None**
    방언과 연관된 컴파일 캐시를 비웁니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

    이는 `create_engine.query_cache_size` 매개변수를 통해 설정된 내장 캐시에만 적용됩니다. [`Connection.execution_options.compiled_cache`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") 매개변수를 통해 전달된 딕셔너리 캐시에는 영향을 주지 않습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)connect() → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.engine.AsyncConnection")**
    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다.

    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")은 비동기 컨텍스트 관리자로 진입할 때 기반 연결 풀에서 데이터베이스 연결을 얻습니다:

    ```python
    async with async_engine.connect() as conn:
        result = await conn.execute(select(user_table))
    ```

    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")은 [`AsyncConnection.start()`](#sqlalchemy.ext.asyncio.AsyncConnection.start "sqlalchemy.ext.asyncio.AsyncConnection.start") 메서드를 호출하여 컨텍스트 관리자 밖에서 시작할 수도 있습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)dialect**
    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.dialect` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)*async* dispose(*close: bool = True*) → None**
    이 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이 사용하는 연결 풀을 폐기합니다.

    **매개변수:**
      **close** –

      기본값 `True`로 두면 **현재 체크인된** 모든 데이터베이스 연결을 완전히 닫는 효과가 있습니다. 아직 체크아웃된 연결은 닫히지 **않지만**, 더 이상 이 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관되지 않습니다. 따라서 그 연결들이 개별적으로 닫히면 연관된 [`Pool`](../../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 결국 가비지 컬렉션되며, 연결이 체크인 시점에 이미 닫히지 않았다면 완전히 닫힙니다.

      `False`로 설정하면 이전 연결 풀의 참조를 해제하고, 그 외에는 어떤 방식으로도 건드리지 않습니다.

    더 보기

    [`Engine.dispose()`](../../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)driver**
    이 `Engine`이 사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 드라이버 이름입니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)echo**
    `True`이면 이 요소의 로그 출력을 활성화합니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

    이는 이 요소의 클래스와 객체 참조의 네임스페이스에 대한 Python 로깅 수준을 설정하는 효과가 있습니다. 불리언 값 `True`는 로거에 로그 수준 `logging.INFO`를 설정함을 나타내며, 문자열 값 `debug`는 로그 수준을 `logging.DEBUG`로 설정합니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)engine**
    이 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환합니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

    같은 변수에 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") / [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 받는 레거시 체계에 사용합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)execution_options(*opt: Any*) → [AsyncEngine](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.engine.AsyncEngine")**
    주어진 실행 옵션을 가진 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 제공하는 새 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 반환합니다.

    [`Engine.execution_options()`](../../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")에서 프록시됩니다. 자세한 내용은 그 메서드를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)get_execution_options() → _ExecuteOptions**
    실행 중에 효력을 갖는 비 SQL 옵션을 가져옵니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

    더 보기

    [`Engine.execution_options()`](../../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)name**
    이 `Engine`이 사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 문자열 이름입니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)pool**
    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.pool` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)*async* raw_connection() → [PoolProxiedConnection](../../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")**
    연결 풀에서 “가공되지 않은” DBAPI 연결을 반환합니다.

    더 보기

    [드라이버 SQL과 원시 DBAPI 연결 다루기](../../core/connections.md#dbapi-connections)

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)sync_engine*: [Engine](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")***
    이 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이 요청을 프록시하는 동기 스타일 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 참조입니다.

    이 인스턴스는 이벤트 대상으로 사용할 수 있습니다.

    더 보기

    [asyncio 확장에서 이벤트 사용하기](#asyncio-events)

  ***method* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)update_execution_options(*opt: Any*) → None**
    이 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 기본 execution_options 딕셔너리를 업데이트합니다.

    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하여 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스에서 프록시되었습니다.

    **opt로 주어진 키/값은 모든 연결에 사용될 기본 실행 옵션에 추가됩니다. 이 딕셔너리의 초기 내용은 [`create_engine()`](../../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `execution_options` 매개변수를 통해 보낼 수 있습니다.

    더 보기

    [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")

    [`Engine.execution_options()`](../../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncEngine.`](#sqlalchemy.ext.asyncio.AsyncEngine)url**
    [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 클래스를 대신하는 `Engine.url` 어트리뷰트의 프록시입니다.

***class* sqlalchemy.ext.asyncio.AsyncConnection**
  *상속 원본*: `sqlalchemy.ext.asyncio.base.ProxyComparable`, `sqlalchemy.ext.asyncio.base.StartableContext`, `sqlalchemy.ext.asyncio.AsyncConnectable`

  [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 asyncio 프록시입니다.

  [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")은 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")의 [`AsyncEngine.connect()`](#sqlalchemy.ext.asyncio.AsyncEngine.connect "sqlalchemy.ext.asyncio.AsyncEngine.connect") 메서드를 사용하여 얻습니다:

  ```python
  from sqlalchemy.ext.asyncio import create_async_engine

  engine = create_async_engine("postgresql+asyncpg://user:pass@host/dbname")

  async with engine.connect() as conn:
      result = await conn.execute(select(table))
  ```

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [aclose](#sqlalchemy.ext.asyncio.AsyncConnection.aclose)() | [`AsyncConnection.close()`](#sqlalchemy.ext.asyncio.AsyncConnection.close "sqlalchemy.ext.asyncio.AsyncConnection.close")의 동의어입니다. |
  | [begin](#sqlalchemy.ext.asyncio.AsyncConnection.begin)() | autobegin이 일어나기 전에 트랜잭션을 시작합니다. |
  | [begin_nested](#sqlalchemy.ext.asyncio.AsyncConnection.begin_nested)() | 중첩 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다. |
  | [begin_twophase](#sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase)() | 2단계 또는 XA 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다. |
  | [close](#sqlalchemy.ext.asyncio.AsyncConnection.close)() | 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 닫습니다. |
  | [closed](#sqlalchemy.ext.asyncio.AsyncConnection.closed) | 이 연결이 닫혀 있으면 True를 반환합니다. |
  | [commit](#sqlalchemy.ext.asyncio.AsyncConnection.commit)() | 현재 진행 중인 트랜잭션을 커밋합니다. |
  | [commit_prepared](#sqlalchemy.ext.asyncio.AsyncConnection.commit_prepared)() | 준비된 2단계 트랜잭션을 커밋합니다. |
  | [connection](#sqlalchemy.ext.asyncio.AsyncConnection.connection) | 비동기에는 구현되어 있지 않습니다. [`AsyncConnection.get_raw_connection()`](#sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection "sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection")을 호출하세요. |
  | [default_isolation_level](#sqlalchemy.ext.asyncio.AsyncConnection.default_isolation_level) | 사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")와 관련된, 최초 연결 시점의 격리 수준입니다. |
  | [dialect](#sqlalchemy.ext.asyncio.AsyncConnection.dialect) | [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 클래스를 대신하는 `Connection.dialect` 어트리뷰트의 프록시입니다. |
  | [exec_driver_sql](#sqlalchemy.ext.asyncio.AsyncConnection.exec_driver_sql)() | 드라이버 수준 SQL 문자열을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다. |
  | [execute](#sqlalchemy.ext.asyncio.AsyncConnection.execute)() | SQL 문 구성 요소를 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다. |
  | [execution_options](#sqlalchemy.ext.asyncio.AsyncConnection.execution_options)() | 실행 중에 효력을 갖는 연결의 비 SQL 옵션을 설정합니다. |
  | [get_nested_transaction](#sqlalchemy.ext.asyncio.AsyncConnection.get_nested_transaction)() | 현재 중첩(세이브포인트) 트랜잭션이 있으면 이를 나타내는 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환합니다. |
  | [get_raw_connection](#sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection)() | 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 사용 중인 풀링된 DBAPI 수준 연결을 반환합니다. |
  | [get_transaction](#sqlalchemy.ext.asyncio.AsyncConnection.get_transaction)() | 현재 트랜잭션이 있으면 이를 나타내는 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환합니다. |
  | [in_nested_transaction](#sqlalchemy.ext.asyncio.AsyncConnection.in_nested_transaction)() | 트랜잭션이 진행 중이면 True를 반환합니다. |
  | [in_transaction](#sqlalchemy.ext.asyncio.AsyncConnection.in_transaction)() | 트랜잭션이 진행 중이면 True를 반환합니다. |
  | [info](#sqlalchemy.ext.asyncio.AsyncConnection.info) | 기반 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.info`](../../core/connections.md#sqlalchemy.engine.Connection.info "sqlalchemy.engine.Connection.info") 딕셔너리를 반환합니다. |
  | [invalidate](#sqlalchemy.ext.asyncio.AsyncConnection.invalidate)() | 이 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관된 기반 DBAPI 연결을 무효화합니다. |
  | [invalidated](#sqlalchemy.ext.asyncio.AsyncConnection.invalidated) | 이 연결이 무효화되었으면 True를 반환합니다. |
  | [recover_twophase](#sqlalchemy.ext.asyncio.AsyncConnection.recover_twophase)() | 준비된 2단계 트랜잭션 식별자의 리스트를 반환합니다. |
  | [rollback](#sqlalchemy.ext.asyncio.AsyncConnection.rollback)() | 현재 진행 중인 트랜잭션을 롤백합니다. |
  | [rollback_prepared](#sqlalchemy.ext.asyncio.AsyncConnection.rollback_prepared)() | 준비된 2단계 트랜잭션을 롤백합니다. |
  | [run_sync](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync)() | 동기 스타일 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 첫 번째 인수로 전달하여 주어진 동기(즉 비동기가 아닌) 콜러블을 호출합니다. |
  | [scalar](#sqlalchemy.ext.asyncio.AsyncConnection.scalar)() | SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다. |
  | [scalars](#sqlalchemy.ext.asyncio.AsyncConnection.scalars)() | SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다. |
  | [start](#sqlalchemy.ext.asyncio.AsyncConnection.start)() | Python `with:` 블록을 사용하지 않고 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체의 컨텍스트를 시작합니다. |
  | [stream](#sqlalchemy.ext.asyncio.AsyncConnection.stream)() | 문을 실행하고 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 산출하는 어웨이터블을 반환합니다. |
  | [stream_scalars](#sqlalchemy.ext.asyncio.AsyncConnection.stream_scalars)() | 문을 실행하고 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체를 산출하는 어웨이터블을 반환합니다. |
  | [sync_connection](#sqlalchemy.ext.asyncio.AsyncConnection.sync_connection) | 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 요청을 프록시하는 동기 스타일 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대한 참조입니다. |
  | [sync_engine](#sqlalchemy.ext.asyncio.AsyncConnection.sync_engine) | 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 기반 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 통해 연관된 동기 스타일 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 참조입니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* aclose() → None**
    [`AsyncConnection.close()`](#sqlalchemy.ext.asyncio.AsyncConnection.close "sqlalchemy.ext.asyncio.AsyncConnection.close")의 동의어입니다.

    [`AsyncConnection.aclose()`](#sqlalchemy.ext.asyncio.AsyncConnection.aclose "sqlalchemy.ext.asyncio.AsyncConnection.aclose")라는 이름은 특히 Python 표준 라이브러리의 `@contextlib.aclosing` 컨텍스트 관리자 함수를 지원하기 위한 것입니다.

    버전 2.0.20에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)begin() → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction")**
    autobegin이 일어나기 전에 트랜잭션을 시작합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)begin_nested() → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction")**
    중첩 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)begin_twophase(*xid: Any | None = None*) → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction")**
    2단계 또는 XA 트랜잭션을 시작하고 트랜잭션 핸들을 반환합니다.

    반환되는 객체는 일반적인 트랜잭션 메서드에 더하여 [`AsyncTransaction.prepare()`](#sqlalchemy.ext.asyncio.AsyncTransaction.prepare "sqlalchemy.ext.asyncio.AsyncTransaction.prepare") 메서드를 제공하는 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")의 인스턴스입니다.

    **매개변수:**
      **xid** – 2단계 트랜잭션 id입니다. 제공하지 않으면 임의의 id가 생성됩니다. 허용되는 타입과 값은 사용 중인 드라이버에 따라 다릅니다.

    더 보기

    [`Connection.begin_twophase()`](../../core/connections.md#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase")

    버전 2.1.10에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* close() → None**
    이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 닫습니다.

    이는 진행 중인 트랜잭션이 있으면 롤백하는 효과도 있습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)closed**
    이 연결이 닫혀 있으면 True를 반환합니다.

    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 클래스를 대신하여 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 클래스에서 프록시되었습니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* commit() → None**
    현재 진행 중인 트랜잭션을 커밋합니다.

    이 메서드는 트랜잭션이 시작되어 있으면 현재 트랜잭션을 커밋합니다. 시작된 트랜잭션이 없으면, 연결이 무효화되지 않은 상태라고 가정할 때 이 메서드는 아무런 효과가 없습니다.

    트랜잭션은 문이 처음 실행될 때마다, 또는 [`Connection.begin()`](../../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출될 때 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 자동으로 시작됩니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* commit_prepared(*xid: Any*, *recover: bool = False*) → None**
    준비된 2단계 트랜잭션을 커밋합니다.

    더 보기

    `Connection.commit_prepared()`

    버전 2.1.10에 추가.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)connection**
    비동기에는 구현되어 있지 않습니다. [`AsyncConnection.get_raw_connection()`](#sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection "sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection")을 호출하세요.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)default_isolation_level**
    사용 중인 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")와 관련된, 최초 연결 시점의 격리 수준입니다.

    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 클래스를 대신하여 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 클래스에서 프록시되었습니다.

    이 값은 [`Connection.execution_options.isolation_level`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 실행 옵션과 [`Engine.execution_options.isolation_level`](../../core/connections.md#sqlalchemy.engine.Engine.execution_options.params.isolation_level "sqlalchemy.engine.Engine.execution_options") 실행 옵션과는 독립적이며, 첫 번째 연결이 생성될 때 [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 다른 명령을 내보내기 전에 데이터베이스에 현재 격리 수준을 묻는 SQL 쿼리를 수행하여 결정합니다.

    이 접근자를 호출해도 새로운 SQL 쿼리는 호출되지 않습니다.

    더 보기

    [`Connection.get_isolation_level()`](../../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재의 실제 격리 수준 확인

    [`create_engine.isolation_level`](../../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

    [`Connection.execution_options.isolation_level`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)dialect**
    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 클래스를 대신하는 `Connection.dialect` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* exec_driver_sql(*statement: str*, *parameters: _DBAPIAnyExecuteParams | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*) → [CursorResult](../../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")[Any]**
    드라이버 수준 SQL 문자열을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* execute(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → [CursorResult](../../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")[Unpack[TupleAny]]**
    SQL 문 구성 요소를 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다.

    **매개변수:**
      - **object** –

        실행할 문입니다. 이는 항상 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 계층과 [`Executable`](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 계층 모두에 속하는 객체이며, 다음을 포함합니다.

        - [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")
        - [`Insert`](../../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"),
          [`Delete`](../../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")
        - [`TextClause`](../../core/sqlelement.md#sqlalchemy.sql.expression.TextClause "sqlalchemy.sql.expression.TextClause")와 [`TextualSelect`](../../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")
        - [`DDL`](../../core/ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")과 [`ExecutableDDLElement`](../../core/ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")를 상속하는 객체
      - **parameters** – 문에 바인딩될 매개변수입니다. 매개변수 이름을 값에 대응시키는 딕셔너리이거나, 딕셔너리의 가변 시퀀스(예: 리스트)일 수 있습니다. 딕셔너리의 리스트를 전달하면 기반 문 실행은 DBAPI `cursor.executemany()` 메서드를 사용합니다. 단일 딕셔너리를 전달하면 DBAPI `cursor.execute()` 메서드를 사용합니다.
      - **execution_options** – 문 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있습니다.

    **반환:**
      [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* execution_options(*opt: Any*) → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.engine.AsyncConnection")**
    실행 중에 효력을 갖는 연결의 비 SQL 옵션을 설정합니다.

    이는 새 옵션이 추가된 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다.

    이 메서드에 관한 전체 세부 사항은 [`Connection.execution_options()`](../../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)get_nested_transaction() → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction") | None**
    현재 중첩(세이브포인트) 트랜잭션이 있으면 이를 나타내는 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환합니다.

    이는 기반이 되는 동기 연결의 [`Connection.get_nested_transaction()`](../../core/connections.md#sqlalchemy.engine.Connection.get_nested_transaction "sqlalchemy.engine.Connection.get_nested_transaction") 메서드를 사용하여 현재 [`Transaction`](../../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 얻은 다음, 새 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 객체에서 프록시합니다.

    버전 1.4.0b2에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* get_raw_connection() → [PoolProxiedConnection](../../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")**
    이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 사용 중인 풀링된 DBAPI 수준 연결을 반환합니다.

    이는 SQLAlchemy 연결 풀이 프록시하는 연결이며, 실제 드라이버 연결을 참조하는 `_ConnectionFairy.driver_connection` 어트리뷰트를 가집니다. 대신 `_ConnectionFairy.dbapi_connection`은 드라이버 연결을 DBAPI 프로토콜에 맞추는 [`AdaptedConnection`](../../core/internals.md#sqlalchemy.engine.AdaptedConnection "sqlalchemy.engine.AdaptedConnection") 인스턴스를 참조합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)get_transaction() → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction") | None**
    현재 트랜잭션이 있으면 이를 나타내는 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환합니다.

    이는 기반이 되는 동기 연결의 [`Connection.get_transaction()`](../../core/connections.md#sqlalchemy.engine.Connection.get_transaction "sqlalchemy.engine.Connection.get_transaction") 메서드를 사용하여 현재 [`Transaction`](../../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 얻은 다음, 새 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 객체에서 프록시합니다.

    버전 1.4.0b2에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)in_nested_transaction() → bool**
    트랜잭션이 진행 중이면 True를 반환합니다.

    버전 1.4.0b2에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)in_transaction() → bool**
    트랜잭션이 진행 중이면 True를 반환합니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)info**
    기반 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.info`](../../core/connections.md#sqlalchemy.engine.Connection.info "sqlalchemy.engine.Connection.info") 딕셔너리를 반환합니다.

    이 딕셔너리는 데이터베이스 연결과 연관시킬 사용자 정의 상태를 위해 자유롭게 쓸 수 있습니다.

    이 어트리뷰트는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 현재 연결되어 있는 경우에만 사용할 수 있습니다. [`AsyncConnection.closed`](#sqlalchemy.ext.asyncio.AsyncConnection.closed "sqlalchemy.ext.asyncio.AsyncConnection.closed") 어트리뷰트가 `True`이면 이 어트리뷰트에 접근할 때 [`ResourceClosedError`](../../core/exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")가 발생합니다.

    버전 1.4.0b2에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* invalidate(*exception: BaseException | None = None*) → None**
    이 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관된 기반 DBAPI 연결을 무효화합니다.

    이 메서드에 관한 전체 세부 사항은 [`Connection.invalidate()`](../../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드를 참고하세요.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)invalidated**
    이 연결이 무효화되었으면 True를 반환합니다.

    [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 클래스를 대신하여 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 클래스에서 프록시되었습니다.

    다만 이것이 풀 수준에서 연결이 무효화되었는지를 나타내지는 않습니다

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* recover_twophase() → List[Any]**
    준비된 2단계 트랜잭션 식별자의 리스트를 반환합니다.

    더 보기

    `Connection.recover_twophase()`

    버전 2.1.10에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* rollback() → None**
    현재 진행 중인 트랜잭션을 롤백합니다.

    이 메서드는 트랜잭션이 시작되어 있으면 현재 트랜잭션을 롤백합니다. 시작된 트랜잭션이 없으면 이 메서드는 아무런 효과가 없습니다. 트랜잭션이 시작되었고 연결이 무효화된 상태이면, 이 메서드를 사용하여 트랜잭션을 정리합니다.

    트랜잭션은 문이 처음 실행될 때마다, 또는 [`Connection.begin()`](../../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드가 호출될 때 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 자동으로 시작됩니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* rollback_prepared(*xid: Any*, *recover: bool = False*) → None**
    준비된 2단계 트랜잭션을 롤백합니다.

    더 보기

    `Connection.rollback_prepared()`

    버전 2.1.10에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* run_sync(*fn: ~typing.Callable[[~typing.Concatenate[~sqlalchemy.engine.base.Connection, ~_P]], ~sqlalchemy.ext.asyncio.engine._T], *arg: ~typing.~_P, kw: ~typing.~_P*) → _T**
    동기 스타일 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 첫 번째 인수로 전달하여 주어진 동기(즉 비동기가 아닌) 콜러블을 호출합니다.

    이 메서드는 전통적인 동기 SQLAlchemy 함수를 asyncio 애플리케이션의 컨텍스트 안에서 실행할 수 있게 합니다.

    예를 들면 다음과 같습니다:

    ```python
    def do_something_with_core(conn: Connection, arg1: int, arg2: str) -> str:
        """A synchronous function that does not require awaiting

        :param conn: a Core SQLAlchemy Connection, used synchronously

        :return: an optional return value is supported

        """
        conn.execute(some_table.insert().values(int_col=arg1, str_col=arg2))
        return "success"

    async def do_something_async(async_engine: AsyncEngine) -> None:
        """an async function that uses awaiting"""

        async with async_engine.begin() as async_conn:
            # run do_something_with_core() with a sync-style
            # Connection, proxied into an awaitable
            return_code = await async_conn.run_sync(
                do_something_with_core, 5, "strval"
            )
            print(return_code)
    ```

    이 메서드는 특별히 계측된 greenlet에서 주어진 콜러블을 실행하여 데이터베이스 연결까지 asyncio 이벤트 루프를 유지합니다.

    [`AsyncConnection.run_sync()`](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync")의 가장 기초적인 사용은, [`MetaData.create_all()`](../../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")에 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로 제공해야 하는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 있을 때 [`MetaData.create_all()`](../../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 같은 메서드를 호출하는 것입니다:

    ```python
    # run metadata.create_all(conn) with a sync-style Connection,
    # proxied into an awaitable
    with async_engine.begin() as conn:
        await conn.run_sync(metadata.create_all)
    ```

    참고

    제공된 콜러블은 asyncio 이벤트 루프 안에서 인라인으로 호출되며, 전통적인 IO 호출에서 블로킹됩니다. 이 콜러블 안의 IO는 greenlet 컨텍스트에 제대로 맞춰지는 SQLAlchemy의 asyncio 데이터베이스 API만 호출해야 합니다.

    더 보기

    [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync")

    [asyncio에서 동기 메서드와 함수 실행하기](#session-run-sync)

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* scalar(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreSingleExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → Any**
    SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다.

    이 메서드는 [`Connection.execute()`](../../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 호출한 뒤 [`Result.scalar()`](../../core/connections.md#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar") 메서드를 호출하는 것의 줄임 표현입니다. 매개변수는 동등합니다.

    **반환:**
      반환된 첫 번째 행의 첫 번째 열을 나타내는 스칼라 Python 값입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → [ScalarResult](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    SQL 문 구성 요소를 실행하고 스칼라 객체를 반환합니다.

    이 메서드는 [`Connection.execute()`](../../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 호출한 뒤 [`Result.scalars()`](../../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드를 호출하는 것의 줄임 표현입니다. 매개변수는 동등합니다.

    **반환:**
      [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체입니다.

    버전 1.4.24에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)*async* start(*is_ctxmanager: bool = False*) → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.engine.AsyncConnection")**
    Python `with:` 블록을 사용하지 않고 이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체의 컨텍스트를 시작합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)stream(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → AsyncIterator[[AsyncResult](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")[Unpack[TupleAny]]]**
    문을 실행하고 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 산출하는 어웨이터블을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    result = await conn.stream(stmt)
    async for row in result:
        print(f"{row}")
    ```

    [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 메서드는 다음과 같이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체에 대한 선택적 컨텍스트 관리자 사용을 지원합니다:

    ```python
    async with conn.stream(stmt) as result:
        async for row in result:
            print(f"{row}")
    ```

    위 패턴에서는 예외가 발생하여 이터레이터가 중단되더라도 [`AsyncResult.close()`](#sqlalchemy.ext.asyncio.AsyncResult.close "sqlalchemy.ext.asyncio.AsyncResult.close") 메서드가 무조건 호출됩니다. 그러나 컨텍스트 관리자 사용은 선택 사항이며, 함수는 `async with fn():` 스타일이나 `await fn()` 스타일로 호출할 수 있습니다.

    버전 2.0.0b3에 추가: 컨텍스트 관리자 지원을 추가했습니다

    **반환:**
      [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 산출하는 어웨이터블 객체입니다.

    더 보기

    [`AsyncConnection.stream_scalars()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream_scalars "sqlalchemy.ext.asyncio.AsyncConnection.stream_scalars")

  ***method* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)stream_scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreSingleExecuteParams | None = None*, *, *execution_options: CoreExecuteOptionsParameter | None = None*) → AsyncIterator[[AsyncScalarResult](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")[Any]]**
    문을 실행하고 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체를 산출하는 어웨이터블을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    result = await conn.stream_scalars(stmt)
    async for scalar in result:
        print(f"{scalar}")
    ```

    이 메서드는 `Connection.stream()` 메서드를 호출한 뒤 `AsyncResult.scalars()` 메서드를 호출하는 것의 줄임 표현입니다. 매개변수는 동등합니다.

    [`AsyncConnection.stream_scalars()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream_scalars "sqlalchemy.ext.asyncio.AsyncConnection.stream_scalars") 메서드는 다음과 같이 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체에 대한 선택적 컨텍스트 관리자 사용을 지원합니다:

    ```python
    async with conn.stream_scalars(stmt) as result:
        async for scalar in result:
            print(f"{scalar}")
    ```

    위 패턴에서는 예외가 발생하여 이터레이터가 중단되더라도 [`AsyncScalarResult.close()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.close "sqlalchemy.ext.asyncio.AsyncScalarResult.close") 메서드가 무조건 호출됩니다. 그러나 컨텍스트 관리자 사용은 선택 사항이며, 함수는 `async with fn():` 스타일이나 `await fn()` 스타일로 호출할 수 있습니다.

    버전 2.0.0b3에 추가: 컨텍스트 관리자 지원을 추가했습니다

    **반환:**
      [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체를 산출하는 어웨이터블 객체입니다.

    버전 1.4.24에 추가.

    더 보기

    [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)sync_connection*: [Connection](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") | None***
    이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 요청을 프록시하는 동기 스타일 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대한 참조입니다.

    이 인스턴스는 이벤트 대상으로 사용할 수 있습니다.

    더 보기

    [asyncio 확장에서 이벤트 사용하기](#asyncio-events)

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncConnection.`](#sqlalchemy.ext.asyncio.AsyncConnection)sync_engine*: [Engine](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")***
    이 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 기반 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 통해 연관된 동기 스타일 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 참조입니다.

    이 인스턴스는 이벤트 대상으로 사용할 수 있습니다.

    더 보기

    [asyncio 확장에서 이벤트 사용하기](#asyncio-events)

***class* sqlalchemy.ext.asyncio.AsyncTransaction**
  *상속 원본*: `sqlalchemy.ext.asyncio.base.ProxyComparable`, `sqlalchemy.ext.asyncio.base.StartableContext`

  [`Transaction`](../../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")의 asyncio 프록시입니다.

  트랜잭션이 [`AsyncConnection.begin_twophase()`](#sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase "sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase")로 생성된 2단계 트랜잭션을 참조하면 [`AsyncTransaction.is_two_phase`](#sqlalchemy.ext.asyncio.AsyncTransaction.is_two_phase "sqlalchemy.ext.asyncio.AsyncTransaction.is_two_phase")는 `True`이고, [`AsyncTransaction.xid`](#sqlalchemy.ext.asyncio.AsyncTransaction.xid "sqlalchemy.ext.asyncio.AsyncTransaction.xid")는 트랜잭션 id를 참조하며, [`AsyncTransaction.prepare()`](#sqlalchemy.ext.asyncio.AsyncTransaction.prepare "sqlalchemy.ext.asyncio.AsyncTransaction.prepare") 메서드도 사용할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.ext.asyncio.AsyncTransaction.close)() | 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 닫습니다. |
  | [commit](#sqlalchemy.ext.asyncio.AsyncTransaction.commit)() | 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 커밋합니다. |
  | [is_two_phase](#sqlalchemy.ext.asyncio.AsyncTransaction.is_two_phase) | 이 트랜잭션이 2단계 트랜잭션이면 True입니다. |
  | [prepare](#sqlalchemy.ext.asyncio.AsyncTransaction.prepare)() | 이 2단계 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 준비합니다. |
  | [rollback](#sqlalchemy.ext.asyncio.AsyncTransaction.rollback)() | 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 롤백합니다. |
  | [start](#sqlalchemy.ext.asyncio.AsyncTransaction.start)() | Python `with:` 블록을 사용하지 않고 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 객체의 컨텍스트를 시작합니다. |
  | [xid](#sqlalchemy.ext.asyncio.AsyncTransaction.xid) | 2단계 트랜잭션의 트랜잭션 id이며, 2단계가 아닌 트랜잭션의 경우 `None`입니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)*async* close() → None**
    이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 닫습니다.

    이 트랜잭션이 begin/commit 중첩에서 기반 트랜잭션이면 트랜잭션은 rollback()됩니다. 그렇지 않으면 메서드가 반환됩니다.

    이는 둘러싸는 트랜잭션의 범위에 영향을 주지 않고 Transaction을 취소하는 데 사용합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)*async* commit() → None**
    이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 커밋합니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)is_two_phase**
    이 트랜잭션이 2단계 트랜잭션이면 True입니다.

    버전 2.1.10에 추가.

    더 보기

    [`AsyncConnection.begin_twophase()`](#sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase "sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase")

  ***method* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)*async* prepare() → None**
    이 2단계 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 준비합니다.

    PREPARE 이후에는 트랜잭션을 커밋할 수 있습니다.

    버전 2.1.10에 추가.

    더 보기

    [`TwoPhaseTransaction.prepare()`](../../core/connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")

  ***method* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)*async* rollback() → None**
    이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 롤백합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)*async* start(*is_ctxmanager: bool = False*) → [AsyncTransaction](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.engine.AsyncTransaction")**
    Python `with:` 블록을 사용하지 않고 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 객체의 컨텍스트를 시작합니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncTransaction.`](#sqlalchemy.ext.asyncio.AsyncTransaction)xid**
    2단계 트랜잭션의 트랜잭션 id이며, 2단계가 아닌 트랜잭션의 경우 `None`입니다.

    이는 기반 [`TwoPhaseTransaction`](../../core/connections.md#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")이 보유하는 id이며, [`AsyncConnection.begin_twophase()`](#sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase "sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase")에 id를 전달하지 않았을 때 생성된 id도 포함됩니다.

    버전 2.1.10에 추가.

## 결과 집합 API 문서

[`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체는 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 비동기에 맞춘 버전입니다. 활성 데이터베이스 커서 위에 있는 결과 객체를 반환하는 [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 메서드나 [`AsyncSession.stream()`](#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream") 메서드를 사용할 때만 반환됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [AsyncMappingResult](#sqlalchemy.ext.asyncio.AsyncMappingResult) | [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 딕셔너리 값을 반환하는 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 래퍼입니다. |
| [AsyncResult](#sqlalchemy.ext.asyncio.AsyncResult) | [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 asyncio 래퍼입니다. |
| [AsyncScalarResult](#sqlalchemy.ext.asyncio.AsyncScalarResult) | [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 스칼라 값을 반환하는 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 래퍼입니다. |
| [AsyncTupleResult](#sqlalchemy.ext.asyncio.AsyncTupleResult) | 행 대신 일반 Python 튜플을 반환하는 것으로 타입이 지정된 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")입니다. |

***class* sqlalchemy.ext.asyncio.AsyncResult**
  *상속 원본*: `sqlalchemy.engine._WithKeys`, `sqlalchemy.ext.asyncio.AsyncCommon`

  [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 asyncio 래퍼입니다.

  [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")는 서버 측 커서를 사용하는 문 실행에만 적용됩니다. [`AsyncConnection.stream()`](#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 메서드와 [`AsyncSession.stream()`](#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream") 메서드에서만 반환됩니다.

  참고

  [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")와 마찬가지로 이 객체는 [`AsyncSession.execute()`](#sqlalchemy.ext.asyncio.AsyncSession.execute "sqlalchemy.ext.asyncio.AsyncSession.execute")가 반환하는 ORM 결과에 사용되며, ORM 매핑 객체의 인스턴스를 개별적으로 또는 튜플과 유사한 행 안에 산출할 수 있습니다. 레거시 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 경우와 달리 이 결과 객체는 인스턴스나 행의 중복을 자동으로 제거하지 않는다는 점에 유의하세요. 인스턴스나 행의 Python 내 중복 제거에는 [`AsyncResult.unique()`](#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique") 수정자 메서드를 사용하세요.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.ext.asyncio.AsyncResult.all)() | 모든 행을 리스트로 반환합니다. |
  | [close](#sqlalchemy.ext.asyncio.AsyncResult.close)() | 이 결과를 닫습니다. |
  | [closed](#sqlalchemy.ext.asyncio.AsyncResult.closed) | 기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다. |
  | [columns](#sqlalchemy.ext.asyncio.AsyncResult.columns)() | 각 행에서 반환해야 할 열을 설정합니다. |
  | [fetchall](#sqlalchemy.ext.asyncio.AsyncResult.fetchall)() | [`AsyncResult.all()`](#sqlalchemy.ext.asyncio.AsyncResult.all "sqlalchemy.ext.asyncio.AsyncResult.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.ext.asyncio.AsyncResult.fetchmany)() | 여러 행을 가져옵니다. |
  | [fetchone](#sqlalchemy.ext.asyncio.AsyncResult.fetchone)() | 한 행을 가져옵니다. |
  | [first](#sqlalchemy.ext.asyncio.AsyncResult.first)() | 첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다. |
  | [freeze](#sqlalchemy.ext.asyncio.AsyncResult.freeze)() | 호출하면 이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 사본을 만드는 콜러블 객체를 반환합니다. |
  | [keys](#sqlalchemy.ext.asyncio.AsyncResult.keys)() | 각 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다. |
  | [mappings](#sqlalchemy.ext.asyncio.AsyncResult.mappings)() | 반환되는 행에 매핑 필터를 적용하여 [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")의 인스턴스를 반환합니다. |
  | [one](#sqlalchemy.ext.asyncio.AsyncResult.one)() | 정확히 한 행을 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.ext.asyncio.AsyncResult.one_or_none)() | 최대 하나의 결과를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.ext.asyncio.AsyncResult.partitions)() | 주어진 크기의 행 하위 리스트를 반복합니다. |
  | [scalar](#sqlalchemy.ext.asyncio.AsyncResult.scalar)() | 첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다. |
  | [scalar_one](#sqlalchemy.ext.asyncio.AsyncResult.scalar_one)() | 정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다. |
  | [scalar_one_or_none](#sqlalchemy.ext.asyncio.AsyncResult.scalar_one_or_none)() | 정확히 하나의 스칼라 결과 또는 `None`을 반환합니다. |
  | [scalars](#sqlalchemy.ext.asyncio.AsyncResult.scalars)() | [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 필터링 객체를 반환합니다. |
  | [t](#sqlalchemy.ext.asyncio.AsyncResult.t) | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [tuples](#sqlalchemy.ext.asyncio.AsyncResult.tuples)() | 반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다. |
  | [unique](#sqlalchemy.ext.asyncio.AsyncResult.unique)() | 이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.ext.asyncio.AsyncResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* all() → Sequence[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    모든 행을 리스트로 반환합니다.

    호출 후 결과 집합을 닫습니다. 이후의 호출은 빈 리스트를 반환합니다.

    **반환:**
      [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 리스트입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* close() → None**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.close()` 메서드

    이 결과를 닫습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)closed**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.closed` 어트리뷰트

    기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다.

    버전 2.0.0b3에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)columns(col_expressions: _KeyIndexType*) → Self**
    각 행에서 반환해야 할 열을 설정합니다.

    동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`Result.columns()`](../../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* fetchall() → Sequence[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    [`AsyncResult.all()`](#sqlalchemy.ext.asyncio.AsyncResult.all "sqlalchemy.ext.asyncio.AsyncResult.all") 메서드의 동의어입니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* fetchmany(*size: int | None = None*) → Sequence[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]**
    여러 행을 가져옵니다.

    모든 행이 소진되면 빈 리스트를 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    행을 그룹으로 가져오려면 [`AsyncResult.partitions()`](#sqlalchemy.ext.asyncio.AsyncResult.partitions "sqlalchemy.ext.asyncio.AsyncResult.partitions") 메서드를 사용하세요.

    **반환:**
      [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 리스트입니다.

    더 보기

    [`AsyncResult.partitions()`](#sqlalchemy.ext.asyncio.AsyncResult.partitions "sqlalchemy.ext.asyncio.AsyncResult.partitions")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* fetchone() → [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    한 행을 가져옵니다.

    모든 행이 소진되면 None을 반환합니다.

    이 메서드는 SQLAlchemy 1.x.x와의 하위 호환성을 위해 제공됩니다.

    결과의 첫 번째 행만 가져오려면 [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first") 메서드를 사용하세요. 모든 행을 반복하려면 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 직접 반복하세요.

    **반환:**
      필터가 적용되지 않았으면 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* first() → [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    첫 번째 행을 가져오거나, 행이 없으면 `None`을 가져옵니다.

    결과 집합을 닫고 남은 행을 버립니다.

    참고

    이 메서드는 기본적으로 하나의 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`AsyncResult.scalar()`](#sqlalchemy.ext.asyncio.AsyncResult.scalar "sqlalchemy.ext.asyncio.AsyncResult.scalar") 메서드를 사용하거나 [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")와 [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first")를 결합하세요.

    또한 레거시 ORM [`Query.first()`](../queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first") 메서드의 동작과 달리, 이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")를 만들기 위해 호출된 SQL 쿼리에는 **limit이 적용되지 않습니다**. 행을 산출하기 전에 결과를 메모리에 버퍼링하는 DBAPI 드라이버의 경우, 모든 행이 Python 프로세스로 전송되고 첫 번째 행을 제외한 모든 행이 버려집니다.

    더 보기

    [ORM Query Unified with Core Select](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-unify-select)

    **반환:**
      [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체, 또는 남은 행이 없으면 None입니다.

    더 보기

    [`AsyncResult.scalar()`](#sqlalchemy.ext.asyncio.AsyncResult.scalar "sqlalchemy.ext.asyncio.AsyncResult.scalar")

    [`AsyncResult.one()`](#sqlalchemy.ext.asyncio.AsyncResult.one "sqlalchemy.ext.asyncio.AsyncResult.one")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* freeze() → [FrozenResult](../../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.result.FrozenResult")[Unpack[_Ts]]**
    호출하면 이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 사본을 만드는 콜러블 객체를 반환합니다.

    반환되는 콜러블 객체는 [`FrozenResult`](../../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")의 인스턴스입니다.

    이는 결과 집합 캐싱에 사용합니다. 이 메서드는 아직 소비되지 않은 결과에서 호출해야 하며, 메서드를 호출하면 결과가 완전히 소비됩니다. 캐시에서 [`FrozenResult`](../../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 가져오면 몇 번이든 호출할 수 있으며, 호출할 때마다 저장된 행 집합에 대해 새 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 만듭니다.

    더 보기

    [문 다시 실행하기](../session_events.md#do-orm-execute-re-executing) - ORM 안에서 결과 집합 캐시를 구현하는 사용 예.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)keys() → RMKeyView**
    *상속 원본*: `sqlalchemy.engine._WithKeys`의 `sqlalchemy.engine._WithKeys.keys` 메서드

    각 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 뷰는 Python `in` 연산자를 사용하여 키 포함 여부를 검사할 수도 있으며, 뷰에 나타난 문자열 키뿐 아니라 열 객체 같은 대체 키도 검사합니다.

    버전 1.4에서 변경: 일반 리스트가 아니라 키 뷰 객체가 반환됩니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)mappings() → [AsyncMappingResult](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.result.AsyncMappingResult")**
    반환되는 행에 매핑 필터를 적용하여 [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")의 인스턴스를 반환합니다.

    이 필터를 적용하면 행을 가져올 때 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체 대신 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 객체를 반환합니다.

    **반환:**
      이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 참조하는 새 [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult") 필터링 객체입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* one() → [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]**
    정확히 한 행을 반환하거나 예외를 발생시킵니다.

    결과가 행을 반환하지 않으면 [`NoResultFound`](../../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")를, 여러 행이 반환되면 [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")를 발생시킵니다.

    참고

    이 메서드는 기본적으로 하나의 **행**, 예를 들어 튜플을 반환합니다. 정확히 하나의 단일 스칼라 값, 즉 첫 번째 행의 첫 번째 열을 반환하려면 [`AsyncResult.scalar_one()`](#sqlalchemy.ext.asyncio.AsyncResult.scalar_one "sqlalchemy.ext.asyncio.AsyncResult.scalar_one") 메서드를 사용하거나 [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")와 [`AsyncResult.one()`](#sqlalchemy.ext.asyncio.AsyncResult.one "sqlalchemy.ext.asyncio.AsyncResult.one")을 결합하세요.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")입니다.

    **예외 발생:**
      [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound"), [`NoResultFound`](../../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")

    더 보기

    [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first")

    [`AsyncResult.one_or_none()`](#sqlalchemy.ext.asyncio.AsyncResult.one_or_none "sqlalchemy.ext.asyncio.AsyncResult.one_or_none")

    [`AsyncResult.scalar_one()`](#sqlalchemy.ext.asyncio.AsyncResult.scalar_one "sqlalchemy.ext.asyncio.AsyncResult.scalar_one")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* one_or_none() → [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]] | None**
    최대 하나의 결과를 반환하거나 예외를 발생시킵니다.

    결과에 행이 없으면 `None`을 반환합니다. 여러 행이 반환되면 [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")가 발생합니다.

    버전 1.4에 추가.

    **반환:**
      첫 번째 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row"), 또는 사용 가능한 행이 없으면 `None`입니다.

    **예외 발생:**
      [`MultipleResultsFound`](../../core/exceptions.md#sqlalchemy.exc.MultipleResultsFound "sqlalchemy.exc.MultipleResultsFound")

    더 보기

    [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first")

    [`AsyncResult.one()`](#sqlalchemy.ext.asyncio.AsyncResult.one "sqlalchemy.ext.asyncio.AsyncResult.one")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* partitions(*size: int | None = None*) → AsyncIterator[Sequence[[Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.row.Row")[Unpack[_Ts]]]]**
    주어진 크기의 행 하위 리스트를 반복합니다.

    비동기 이터레이터가 반환됩니다:

    ```python
    async def scroll_results(connection):
        result = await connection.stream(select(users_table))

        async for partition in result.partitions(100):
            print("list of rows: %s" % partition)
    ```

    동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`Result.partitions()`](../../core/connections.md#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* scalar() → Any**
    첫 번째 행의 첫 번째 열을 가져오고 결과 집합을 닫습니다.

    가져올 행이 없으면 `None`을 반환합니다.

    추가 행이 남아 있는지 검사하는 검증은 수행하지 않습니다.

    이 메서드를 호출한 뒤 객체는 완전히 닫힙니다. 예를 들어 [`CursorResult.close()`](../../core/connections.md#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close") 메서드가 호출된 상태가 됩니다.

    **반환:**
      Python 스칼라 값, 또는 남은 행이 없으면 `None`입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* scalar_one() → Any**
    정확히 하나의 스칼라 결과를 반환하거나 예외를 발생시킵니다.

    이는 [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")를 호출한 다음 [`AsyncScalarResult.one()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.one "sqlalchemy.ext.asyncio.AsyncScalarResult.one")을 호출하는 것과 동등합니다.

    더 보기

    [`AsyncScalarResult.one()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.one "sqlalchemy.ext.asyncio.AsyncScalarResult.one")

    [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)*async* scalar_one_or_none() → Any | None**
    정확히 하나의 스칼라 결과 또는 `None`을 반환합니다.

    이는 [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")를 호출한 다음 [`AsyncScalarResult.one_or_none()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.one_or_none "sqlalchemy.ext.asyncio.AsyncScalarResult.one_or_none")을 호출하는 것과 동등합니다.

    더 보기

    [`AsyncScalarResult.one_or_none()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.one_or_none "sqlalchemy.ext.asyncio.AsyncScalarResult.one_or_none")

    [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars")

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)scalars(*index: _KeyIndexType = 0*) → [AsyncScalarResult](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")[Any]**
    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 필터링 객체를 반환합니다.

    동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`Result.scalars()`](../../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")를 참고하세요.

    **매개변수:**
      **index** – 각 행에서 가져올 열을 나타내는 정수나 행 키이며, 기본값은 첫 번째 열을 나타내는 `0`입니다.

    **반환:**
      이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 참조하는 새 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 필터링 객체입니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)t**
    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`AsyncResult.t`](#sqlalchemy.ext.asyncio.AsyncResult.t "sqlalchemy.ext.asyncio.AsyncResult.t") 어트리뷰트는 사용 중단되었습니다. [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    [`AsyncResult.t`](#sqlalchemy.ext.asyncio.AsyncResult.t "sqlalchemy.ext.asyncio.AsyncResult.t") 어트리뷰트는 [`AsyncResult.tuples()`](#sqlalchemy.ext.asyncio.AsyncResult.tuples "sqlalchemy.ext.asyncio.AsyncResult.tuples") 메서드를 호출하는 것의 동의어입니다.

    버전 2.0에 추가.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)tuples() → [AsyncTupleResult](#sqlalchemy.ext.asyncio.AsyncTupleResult "sqlalchemy.ext.asyncio.result.AsyncTupleResult")[Tuple[Unpack[_Ts]]]**
    반환되는 행에 “타입이 지정된 튜플” 타이핑 필터를 적용합니다.

    버전 2.1.0부터 폐지됨: [`AsyncResult.tuples()`](#sqlalchemy.ext.asyncio.AsyncResult.tuples "sqlalchemy.ext.asyncio.AsyncResult.tuples") 메서드는 사용 중단되었습니다. [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이제 튜플처럼 동작하며 타입을 직접 언패킹할 수 있습니다.

    이 메서드는 런타임에 같은 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환하지만, [**PEP 484**](https://peps.python.org/pep-0484/) 타입 도구에 행이 아니라 타입이 지정된 일반 `Tuple` 인스턴스가 반환됨을 나타내는 [`AsyncTupleResult`](#sqlalchemy.ext.asyncio.AsyncTupleResult "sqlalchemy.ext.asyncio.AsyncTupleResult") 객체를 반환하는 것으로 어노테이션되어 있습니다. 이를 통해 호출된 문 자체에 타입 정보가 포함된 경우 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체의 튜플 언패킹과 `__getitem__` 접근에 타입이 지정됩니다.

    버전 2.0에 추가.

    **반환:**
      타입 지정 시점의 `AsyncTupleResult` 타입입니다.

    더 보기

    [Row now represents individual column types directly without Tuple](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-10635) - SQLAlchemy 2.1을 위한, 이 우회 방법으로부터의 마이그레이션 경로를 설명합니다.

    [`AsyncResult.t`](#sqlalchemy.ext.asyncio.AsyncResult.t "sqlalchemy.ext.asyncio.AsyncResult.t") - 더 짧은 동의어

    [`Row.t`](../../core/connections.md#sqlalchemy.engine.Row.t "sqlalchemy.engine.Row.t") - [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 버전

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)unique(*strategy: _UniqueFilterType | None = None*) → Self**
    이 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")가 반환하는 객체에 고유 필터링을 적용합니다.

    동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`Result.unique()`](../../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncResult.`](#sqlalchemy.ext.asyncio.AsyncResult)yield_per(*num: int*) → Self**
    *상속 원본*: [`FilterResult`](../../core/connections.md#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드

    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results) - [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.ext.asyncio.AsyncScalarResult**
  *상속 원본*: `sqlalchemy.ext.asyncio.AsyncCommon`

  [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 스칼라 값을 반환하는 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 래퍼입니다.

  [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체는 [`AsyncResult.scalars()`](#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars") 메서드를 호출하여 얻습니다.

  동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체를 참고하세요.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.ext.asyncio.AsyncScalarResult.all)() | 모든 스칼라 값을 리스트로 반환합니다. |
  | [close](#sqlalchemy.ext.asyncio.AsyncScalarResult.close)() | 이 결과를 닫습니다. |
  | [closed](#sqlalchemy.ext.asyncio.AsyncScalarResult.closed) | 기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다. |
  | [fetchall](#sqlalchemy.ext.asyncio.AsyncScalarResult.fetchall)() | [`AsyncScalarResult.all()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.all "sqlalchemy.ext.asyncio.AsyncScalarResult.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.ext.asyncio.AsyncScalarResult.fetchmany)() | 여러 객체를 가져옵니다. |
  | [first](#sqlalchemy.ext.asyncio.AsyncScalarResult.first)() | 첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다. |
  | [one](#sqlalchemy.ext.asyncio.AsyncScalarResult.one)() | 정확히 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.ext.asyncio.AsyncScalarResult.one_or_none)() | 최대 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.ext.asyncio.AsyncScalarResult.partitions)() | 주어진 크기의 요소 하위 리스트를 반복합니다. |
  | [unique](#sqlalchemy.ext.asyncio.AsyncScalarResult.unique)() | 이 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.ext.asyncio.AsyncScalarResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* all() → Sequence[_R]**
    모든 스칼라 값을 리스트로 반환합니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.all()`](#sqlalchemy.ext.asyncio.AsyncResult.all "sqlalchemy.ext.asyncio.AsyncResult.all")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* close() → None**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.close()` 메서드

    이 결과를 닫습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)closed**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.closed` 어트리뷰트

    기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다.

    버전 2.0.0b3에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* fetchall() → Sequence[_R]**
    [`AsyncScalarResult.all()`](#sqlalchemy.ext.asyncio.AsyncScalarResult.all "sqlalchemy.ext.asyncio.AsyncScalarResult.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* fetchmany(*size: int | None = None*) → Sequence[_R]**
    여러 객체를 가져옵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.fetchmany()`](#sqlalchemy.ext.asyncio.AsyncResult.fetchmany "sqlalchemy.ext.asyncio.AsyncResult.fetchmany")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* first() → _R | None**
    첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* one() → _R**
    정확히 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.one()`](#sqlalchemy.ext.asyncio.AsyncResult.one "sqlalchemy.ext.asyncio.AsyncResult.one")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* one_or_none() → _R | None**
    최대 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.one_or_none()`](#sqlalchemy.ext.asyncio.AsyncResult.one_or_none "sqlalchemy.ext.asyncio.AsyncResult.one_or_none")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)*async* partitions(*size: int | None = None*) → AsyncIterator[Sequence[_R]]**
    주어진 크기의 요소 하위 리스트를 반복합니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 스칼라 값을 반환한다는 점을 제외하면 [`AsyncResult.partitions()`](#sqlalchemy.ext.asyncio.AsyncResult.partitions "sqlalchemy.ext.asyncio.AsyncResult.partitions")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)unique(*strategy: _UniqueFilterType | None = None*) → Self**
    이 [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")가 반환하는 객체에 고유 필터링을 적용합니다.

    사용 세부 사항은 [`AsyncResult.unique()`](#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncScalarResult.`](#sqlalchemy.ext.asyncio.AsyncScalarResult)yield_per(*num: int*) → Self**
    *상속 원본*: [`FilterResult`](../../core/connections.md#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드

    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results) - [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.ext.asyncio.AsyncMappingResult**
  *상속 원본*: `sqlalchemy.engine._WithKeys`, `sqlalchemy.ext.asyncio.AsyncCommon`

  [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 값이 아니라 딕셔너리 값을 반환하는 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")의 래퍼입니다.

  [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult") 객체는 [`AsyncResult.mappings()`](#sqlalchemy.ext.asyncio.AsyncResult.mappings "sqlalchemy.ext.asyncio.AsyncResult.mappings") 메서드를 호출하여 얻습니다.

  동작에 관한 완전한 설명은 동기 SQLAlchemy API의 [`MappingResult`](../../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult") 객체를 참고하세요.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [all](#sqlalchemy.ext.asyncio.AsyncMappingResult.all)() | 모든 행을 리스트로 반환합니다. |
  | [close](#sqlalchemy.ext.asyncio.AsyncMappingResult.close)() | 이 결과를 닫습니다. |
  | [closed](#sqlalchemy.ext.asyncio.AsyncMappingResult.closed) | 기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다. |
  | [columns](#sqlalchemy.ext.asyncio.AsyncMappingResult.columns)() | 각 행에서 반환해야 할 열을 설정합니다. |
  | [fetchall](#sqlalchemy.ext.asyncio.AsyncMappingResult.fetchall)() | [`AsyncMappingResult.all()`](#sqlalchemy.ext.asyncio.AsyncMappingResult.all "sqlalchemy.ext.asyncio.AsyncMappingResult.all") 메서드의 동의어입니다. |
  | [fetchmany](#sqlalchemy.ext.asyncio.AsyncMappingResult.fetchmany)() | 여러 행을 가져옵니다. |
  | [fetchone](#sqlalchemy.ext.asyncio.AsyncMappingResult.fetchone)() | 객체 하나를 가져옵니다. |
  | [first](#sqlalchemy.ext.asyncio.AsyncMappingResult.first)() | 첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다. |
  | [keys](#sqlalchemy.ext.asyncio.AsyncMappingResult.keys)() | 각 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다. |
  | [one](#sqlalchemy.ext.asyncio.AsyncMappingResult.one)() | 정확히 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [one_or_none](#sqlalchemy.ext.asyncio.AsyncMappingResult.one_or_none)() | 최대 하나의 객체를 반환하거나 예외를 발생시킵니다. |
  | [partitions](#sqlalchemy.ext.asyncio.AsyncMappingResult.partitions)() | 주어진 크기의 요소 하위 리스트를 반복합니다. |
  | [unique](#sqlalchemy.ext.asyncio.AsyncMappingResult.unique)() | 이 [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")가 반환하는 객체에 고유 필터링을 적용합니다. |
  | [yield_per](#sqlalchemy.ext.asyncio.AsyncMappingResult.yield_per)() | 한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* all() → Sequence[[RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    모든 행을 리스트로 반환합니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.all()`](#sqlalchemy.ext.asyncio.AsyncResult.all "sqlalchemy.ext.asyncio.AsyncResult.all")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* close() → None**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.close()` 메서드

    이 결과를 닫습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)closed**
    *상속 원본*: `AsyncCommon`의 `AsyncCommon.closed` 어트리뷰트

    기반 결과 객체에 .closed 어트리뷰트가 있으면 프록시하고, 그렇지 않으면 `AttributeError`를 발생시킵니다.

    버전 2.0.0b3에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)columns(col_expressions: _KeyIndexType*) → Self**
    각 행에서 반환해야 할 열을 설정합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* fetchall() → Sequence[[RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    [`AsyncMappingResult.all()`](#sqlalchemy.ext.asyncio.AsyncMappingResult.all "sqlalchemy.ext.asyncio.AsyncMappingResult.all") 메서드의 동의어입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* fetchmany(*size: int | None = None*) → Sequence[[RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]**
    여러 행을 가져옵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.fetchmany()`](#sqlalchemy.ext.asyncio.AsyncResult.fetchmany "sqlalchemy.ext.asyncio.AsyncResult.fetchmany")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* fetchone() → [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    객체 하나를 가져옵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.fetchone()`](#sqlalchemy.ext.asyncio.AsyncResult.fetchone "sqlalchemy.ext.asyncio.AsyncResult.fetchone")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* first() → [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    첫 번째 객체를 가져오거나, 객체가 없으면 `None`을 가져옵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.first()`](#sqlalchemy.ext.asyncio.AsyncResult.first "sqlalchemy.ext.asyncio.AsyncResult.first")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)keys() → RMKeyView**
    *상속 원본*: `sqlalchemy.engine._WithKeys`의 `sqlalchemy.engine._WithKeys.keys` 메서드

    각 [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 나타낼 문자열 키를 산출하는 이터러블 뷰를 반환합니다.

    키는 Core 문이 반환한 열의 레이블이나 ORM 실행이 반환한 ORM 클래스의 이름을 나타낼 수 있습니다.

    이 뷰는 Python `in` 연산자를 사용하여 키 포함 여부를 검사할 수도 있으며, 뷰에 나타난 문자열 키뿐 아니라 열 객체 같은 대체 키도 검사합니다.

    버전 1.4에서 변경: 일반 리스트가 아니라 키 뷰 객체가 반환됩니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* one() → [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")**
    정확히 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.one()`](#sqlalchemy.ext.asyncio.AsyncResult.one "sqlalchemy.ext.asyncio.AsyncResult.one")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* one_or_none() → [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping") | None**
    최대 하나의 객체를 반환하거나 예외를 발생시킵니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.one_or_none()`](#sqlalchemy.ext.asyncio.AsyncResult.one_or_none "sqlalchemy.ext.asyncio.AsyncResult.one_or_none")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)*async* partitions(*size: int | None = None*) → AsyncIterator[Sequence[[RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.row.RowMapping")]]**
    주어진 크기의 요소 하위 리스트를 반복합니다.

    [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 [`RowMapping`](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") 값을 반환한다는 점을 제외하면 [`AsyncResult.partitions()`](#sqlalchemy.ext.asyncio.AsyncResult.partitions "sqlalchemy.ext.asyncio.AsyncResult.partitions")과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)unique(*strategy: _UniqueFilterType | None = None*) → Self**
    이 [`AsyncMappingResult`](#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")가 반환하는 객체에 고유 필터링을 적용합니다.

    사용 세부 사항은 [`AsyncResult.unique()`](#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncMappingResult.`](#sqlalchemy.ext.asyncio.AsyncMappingResult)yield_per(*num: int*) → Self**
    *상속 원본*: [`FilterResult`](../../core/connections.md#sqlalchemy.engine.FilterResult "sqlalchemy.engine.FilterResult")의 [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드

    한 번에 `num`개의 행을 가져오도록 행 가져오기 전략을 구성합니다.

    [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per") 메서드는 [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드로 그대로 전달합니다. 사용 참고 사항은 그 메서드의 문서를 참고하세요.

    버전 1.4.40에 추가: - added [`FilterResult.yield_per()`](../../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")
    so that the method is available on all result set implementations

    더 보기

    [서버 측 커서 사용하기(스트림 결과라고도 함)](../../core/connections.md#engine-stream-results) - [`Result.yield_per()`](../../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")의 Core 동작을 설명합니다

    [Yield Per로 큰 결과 집합 가져오기](../queryguide/api.md#orm-queryguide-yield-per) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에 있습니다.

***class* sqlalchemy.ext.asyncio.AsyncTupleResult**
  *상속 원본*: `sqlalchemy.ext.asyncio.AsyncCommon`, `sqlalchemy.util.langhelpers.TypingOnly`

  행 대신 일반 Python 튜플을 반환하는 것으로 타입이 지정된 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")입니다.

  [`Row`](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이미 모든 면에서 튜플처럼 동작하므로 이 클래스는 타입 지정 전용 클래스이며, 런타임에는 여전히 일반 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")가 사용됩니다.

## ORM 세션 API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [async_object_session](#sqlalchemy.ext.asyncio.async_object_session)(instance) | 주어진 인스턴스가 속한 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환합니다. |
| [async_scoped_session](#sqlalchemy.ext.asyncio.async_scoped_session) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체의 범위 지정 관리를 제공합니다. |
| [async_session](#sqlalchemy.ext.asyncio.async_session)(session) | 주어진 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 프록시하는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있으면 반환합니다. |
| [async_sessionmaker](#sqlalchemy.ext.asyncio.async_sessionmaker) | 구성할 수 있는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 팩토리입니다. |
| [AsyncAttrs](#sqlalchemy.ext.asyncio.AsyncAttrs) | 모든 어트리뷰트에 어웨이터블 접근자를 제공하는 믹스인 클래스입니다. |
| [AsyncBindNotFound](#sqlalchemy.ext.asyncio.exc.AsyncBindNotFound) | 바인드에 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 아는 asyncio 대응물이 없습니다. |
| [AsyncSession](#sqlalchemy.ext.asyncio.AsyncSession) | [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 asyncio 버전입니다. |
| [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction) | ORM [`SessionTransaction`](../session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체의 래퍼입니다. |
| [close_all_sessions](#sqlalchemy.ext.asyncio.close_all_sessions)() | 모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다. |

***function* sqlalchemy.ext.asyncio.async_object_session(*instance: object*) → [AsyncSession](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.session.AsyncSession") | None**
  주어진 인스턴스가 속한 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환합니다.

  이 함수는 동기 API 함수 [`object_session`](../session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")을 사용하여 주어진 인스턴스를 참조하는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 가져온 다음, 거기에서 원래의 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 연결합니다.

  [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 가비지 컬렉션되었으면 반환 값은 `None`입니다.

  이 기능은 [`InstanceState.async_session`](../internals.md#sqlalchemy.orm.InstanceState.async_session "sqlalchemy.orm.InstanceState.async_session") 접근자에서도 사용할 수 있습니다.

  **매개변수:**
    **instance** – ORM 매핑 인스턴스

  **반환:**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체 또는 `None`.

  버전 1.4.18에 추가.

***function* sqlalchemy.ext.asyncio.async_session(*session: [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")*) → [AsyncSession](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.session.AsyncSession") | None**
  주어진 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 프록시하는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있으면 반환합니다.

  **매개변수:**
    **session** – [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스.

  **반환:**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 인스턴스 또는 `None`.

  버전 1.4.18에 추가.

***function* *async* sqlalchemy.ext.asyncio.close_all_sessions() → None**
  모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다.

  버전 2.0.23에 추가.

  더 보기

  `close_all_sessions()`

***class* sqlalchemy.ext.asyncio.async_sessionmaker**
  *상속 원본*: `typing.Generic`

  구성할 수 있는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 팩토리입니다.

  [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker") 팩토리는 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 팩토리와 같은 방식으로 작동하여, 호출하면 여기서 설정된 구성 인수로 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 생성합니다.

  e.g.:

  ```python
  from sqlalchemy.ext.asyncio import create_async_engine
  from sqlalchemy.ext.asyncio import AsyncSession
  from sqlalchemy.ext.asyncio import async_sessionmaker

  async def run_some_sql(
      async_session: async_sessionmaker[AsyncSession],
  ) -> None:
      async with async_session() as session:
          session.add(SomeObject(data="object"))
          session.add(SomeOtherObject(name="other object"))
          await session.commit()

  async def main() -> None:
      # an AsyncEngine, which the AsyncSession will use for connection
      # resources
      engine = create_async_engine(
          "postgresql+asyncpg://scott:tiger@localhost/"
      )

      # create a reusable factory for new AsyncSession instances
      async_session = async_sessionmaker(engine)

      await run_some_sql(async_session)

      await engine.dispose()
  ```

  [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")는 프로그램의 여러 부분이 미리 설정된 고정 구성으로 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 생성할 수 있게 하는 데 유용합니다. [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")를 사용하지 않을 때는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 직접 인스턴스화할 수도 있다는 점에 유의하세요.

  버전 2.0에 추가: [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")는 pep-484 타입 지원을 포함하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체 전용 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 클래스를 제공합니다.

  더 보기

  [개요 - ORM](#asyncio-orm) - 사용 예를 보여 줍니다

  **[`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") - 다음의 일반 개요:**
    [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 아키텍처

  [Session 열고 닫기](../session_basics.md#session-getting) - [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 사용한 세션 생성에 관한 소개 글.

  | Member Name | 설명 |
  | --- | --- |
  | [__call__](#sqlalchemy.ext.asyncio.async_sessionmaker.__call__)() | 이 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")에 설정된 구성을 사용하여 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 만듭니다. |
  | [__init__](#sqlalchemy.ext.asyncio.async_sessionmaker.__init__)() | 새 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")를 생성합니다. |
  | [begin](#sqlalchemy.ext.asyncio.async_sessionmaker.begin)() | 새 `AsyncSession`과 커밋되는 트랜잭션을 모두 제공하는 컨텍스트 관리자를 만듭니다. |
  | [configure](#sqlalchemy.ext.asyncio.async_sessionmaker.configure)() | 이 async_sessionmaker의 인수를 (재)구성합니다. |

  ***method* [`sqlalchemy.ext.asyncio.async_sessionmaker.`](#sqlalchemy.ext.asyncio.async_sessionmaker)__call__(*local_kw: Any*) → _AS**
    이 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")에 설정된 구성을 사용하여 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 만듭니다.

    Python에서 `__call__` 메서드는 객체가 함수와 같은 방식으로 “호출”될 때 객체에서 호출됩니다:

    ```python
    AsyncSession = async_sessionmaker(async_engine, expire_on_commit=False)
    session = AsyncSession()  # invokes sessionmaker.__call__()
    ```

  ***method* [`sqlalchemy.ext.asyncio.async_sessionmaker.`](#sqlalchemy.ext.asyncio.async_sessionmaker)__init__(*bind: Optional[_AsyncSessionBind] = None*, *, *class_: Type[_AS] = <class 'sqlalchemy.ext.asyncio.session.AsyncSession'>*, *autoflush: bool = True*, *expire_on_commit: bool = True*, *info: Optional[_InfoType] = None*, *kw: Any*)**
    새 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")를 생성합니다.

    여기서 `class_`를 제외한 모든 인수는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 직접 받는 인수에 대응합니다. 매개변수에 관한 자세한 내용은 [`AsyncSession.__init__()`](#sqlalchemy.ext.asyncio.AsyncSession.__init__ "sqlalchemy.ext.asyncio.AsyncSession.__init__") docstring을 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.async_sessionmaker.`](#sqlalchemy.ext.asyncio.async_sessionmaker)begin() → _AsyncSessionContextManager[_AS]**
    새 `AsyncSession`과 커밋되는 트랜잭션을 모두 제공하는 컨텍스트 관리자를 만듭니다.

    e.g.:

    ```python
    async def main():
        Session = async_sessionmaker(some_engine)

        async with Session.begin() as session:
            session.add(some_object)

        # commits transaction, closes session
    ```

  ***method* [`sqlalchemy.ext.asyncio.async_sessionmaker.`](#sqlalchemy.ext.asyncio.async_sessionmaker)configure(*new_kw: Any*) → None**
    이 async_sessionmaker의 인수를 (재)구성합니다.

    e.g.:

    ```python
    AsyncSession = async_sessionmaker(some_engine)

    AsyncSession.configure(bind=create_async_engine("sqlite+aiosqlite://"))
    ```

***class* sqlalchemy.ext.asyncio.async_scoped_session**
  *상속 원본*: `typing.Generic`

  [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체의 범위 지정 관리를 제공합니다.

  사용 세부 사항은 [asyncio 범위 지정 세션 사용하기](#asyncio-scoped-session) 섹션을 참고하세요.

  버전 1.4.19에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__call__](#sqlalchemy.ext.asyncio.async_scoped_session.__call__)() | 현재 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환하며, 없으면 [`scoped_session.session_factory`](../contextual.md#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory")를 사용하여 생성합니다. |
  | [__init__](#sqlalchemy.ext.asyncio.async_scoped_session.__init__)() | 새 [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 생성합니다. |
  | [aclose](#sqlalchemy.ext.asyncio.async_scoped_session.aclose)() | [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")의 동의어입니다. |
  | [add](#sqlalchemy.ext.asyncio.async_scoped_session.add)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다. |
  | [add_all](#sqlalchemy.ext.asyncio.async_scoped_session.add_all)() | 주어진 인스턴스 컬렉션을 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다. |
  | [autoflush](#sqlalchemy.ext.asyncio.async_scoped_session.autoflush) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다. |
  | [begin](#sqlalchemy.ext.asyncio.async_scoped_session.begin)() | [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다. |
  | [begin_nested](#sqlalchemy.ext.asyncio.async_scoped_session.begin_nested)() | “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작하는 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다. |
  | [bind](#sqlalchemy.ext.asyncio.async_scoped_session.bind) | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 또는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 있으면 그것입니다. |
  | [binds](#sqlalchemy.ext.asyncio.async_scoped_session.binds) | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 설정된 매퍼별/테이블별 바인드의 불변 매핑입니다. |
  | [close](#sqlalchemy.ext.asyncio.async_scoped_session.close)() | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다. |
  | [close_all](#sqlalchemy.ext.asyncio.async_scoped_session.close_all)() | 모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다. |
  | [commit](#sqlalchemy.ext.asyncio.async_scoped_session.commit)() | 진행 중인 현재 트랜잭션을 커밋합니다. |
  | [configure](#sqlalchemy.ext.asyncio.async_scoped_session.configure)() | 이 [`scoped_session`](../contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")이 사용하는 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 다시 구성합니다. |
  | [connection](#sqlalchemy.ext.asyncio.async_scoped_session.connection)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다. |
  | [delete](#sqlalchemy.ext.asyncio.async_scoped_session.delete)() | 인스턴스를 삭제된 것으로 표시합니다. |
  | [delete_all](#sqlalchemy.ext.asyncio.async_scoped_session.delete_all)() | 여러 인스턴스에 대해 [`AsyncSession.delete()`](#sqlalchemy.ext.asyncio.AsyncSession.delete "sqlalchemy.ext.asyncio.AsyncSession.delete")를 호출합니다. |
  | [deleted](#sqlalchemy.ext.asyncio.async_scoped_session.deleted) | 이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다 |
  | [dirty](#sqlalchemy.ext.asyncio.async_scoped_session.dirty) | 더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다. |
  | [execute](#sqlalchemy.ext.asyncio.async_scoped_session.execute)() | 문을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다. |
  | [execution_options](#sqlalchemy.ext.asyncio.async_scoped_session.execution_options) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다. |
  | [expire](#sqlalchemy.ext.asyncio.async_scoped_session.expire)() | 인스턴스의 어트리뷰트를 만료시킵니다. |
  | [expire_all](#sqlalchemy.ext.asyncio.async_scoped_session.expire_all)() | 이 Session 안의 모든 영속 인스턴스를 만료시킵니다. |
  | [expunge](#sqlalchemy.ext.asyncio.async_scoped_session.expunge)() | 이 `Session`에서 instance를 제거합니다. |
  | [expunge_all](#sqlalchemy.ext.asyncio.async_scoped_session.expunge_all)() | 이 `Session`에서 모든 객체 인스턴스를 제거합니다. |
  | [flush](#sqlalchemy.ext.asyncio.async_scoped_session.flush)() | 모든 객체 변경 사항을 데이터베이스에 플러시합니다. |
  | [get](#sqlalchemy.ext.asyncio.async_scoped_session.get)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다. |
  | [get_async_bind](#sqlalchemy.ext.asyncio.async_scoped_session.get_async_bind)() | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 “바인드”를 반환합니다. |
  | [get_bind](#sqlalchemy.ext.asyncio.async_scoped_session.get_bind)() | 동기 방식의 프록시된 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다. |
  | [get_one](#sqlalchemy.ext.asyncio.async_scoped_session.get_one)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하거나, 찾을 수 없으면 예외를 발생시킵니다. |
  | [identity_key](#sqlalchemy.ext.asyncio.async_scoped_session.identity_key)() | 아이덴티티 키를 반환합니다. |
  | [identity_map](#sqlalchemy.ext.asyncio.async_scoped_session.identity_map) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 [`Session.identity_map`](../session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다. |
  | [info](#sqlalchemy.ext.asyncio.async_scoped_session.info) | 사용자가 수정할 수 있는 딕셔너리입니다. |
  | [invalidate](#sqlalchemy.ext.asyncio.async_scoped_session.invalidate)() | 연결 무효화를 사용하여 이 Session을 닫습니다. |
  | [is_active](#sqlalchemy.ext.asyncio.async_scoped_session.is_active) | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다. |
  | [is_modified](#sqlalchemy.ext.asyncio.async_scoped_session.is_modified)() | 주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다. |
  | [merge](#sqlalchemy.ext.asyncio.async_scoped_session.merge)() | 주어진 인스턴스의 상태를 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 안의 대응하는 인스턴스로 복사합니다. |
  | [merge_all](#sqlalchemy.ext.asyncio.async_scoped_session.merge_all)() | 여러 인스턴스에 대해 [`AsyncSession.merge()`](#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge")를 호출합니다. |
  | [new](#sqlalchemy.ext.asyncio.async_scoped_session.new) | 이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다. |
  | [no_autoflush](#sqlalchemy.ext.asyncio.async_scoped_session.no_autoflush) | 자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다. |
  | [object_session](#sqlalchemy.ext.asyncio.async_scoped_session.object_session)() | 객체가 속한 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |
  | [refresh](#sqlalchemy.ext.asyncio.async_scoped_session.refresh)() | 주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다. |
  | [remove](#sqlalchemy.ext.asyncio.async_scoped_session.remove)() | 현재 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있으면 폐기합니다. |
  | [reset](#sqlalchemy.ext.asyncio.async_scoped_session.reset)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다. |
  | [rollback](#sqlalchemy.ext.asyncio.async_scoped_session.rollback)() | 진행 중인 현재 트랜잭션을 롤백합니다. |
  | [scalar](#sqlalchemy.ext.asyncio.async_scoped_session.scalar)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [scalars](#sqlalchemy.ext.asyncio.async_scoped_session.scalars)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [session_factory](#sqlalchemy.ext.asyncio.async_scoped_session.session_factory) | __init__에 제공된 session_factory는 이 어트리뷰트에 저장되며 나중에 접근할 수 있습니다. 범위가 지정되지 않은 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 필요할 때 유용할 수 있습니다. |
  | [stream](#sqlalchemy.ext.asyncio.async_scoped_session.stream)() | 문을 실행하고 스트리밍 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환합니다. |
  | [stream_scalars](#sqlalchemy.ext.asyncio.async_scoped_session.stream_scalars)() | 문을 실행하고 스칼라 결과의 스트림을 반환합니다. |

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)__call__(*kw: Any*) → _AS**
    현재 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 반환하며, 없으면 [`scoped_session.session_factory`](../contextual.md#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory")를 사용하여 생성합니다.

    **매개변수:**
      ****kw** – 기존 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 없으면 키워드 인수가 [`scoped_session.session_factory`](../contextual.md#sqlalchemy.orm.scoped_session.session_factory "sqlalchemy.orm.scoped_session.session_factory") 콜러블에 전달됩니다. [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있는데 키워드 인수가 전달되었으면 [`InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)__init__(*session_factory: [async_sessionmaker](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.session.async_sessionmaker")[_AS]*, *scopefunc: Callable[[], Any]*)**
    새 [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 생성합니다.

    **매개변수:**
      - **session_factory** – 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 인스턴스를 생성하는 팩토리입니다. 반드시는 아니지만 보통 [`async_sessionmaker`](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")의 인스턴스입니다.
      - **scopefunc** – 현재 범위를 정의하는 함수입니다. 여기서는 `asyncio.current_task` 같은 함수가 유용할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* aclose() → None**
    [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")의 동의어입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession.aclose()`](#sqlalchemy.ext.asyncio.AsyncSession.aclose "sqlalchemy.ext.asyncio.AsyncSession.aclose")라는 이름은 특히 Python 표준 라이브러리의 `@contextlib.aclosing` 컨텍스트 관리자 함수를 지원하기 위한 것입니다.

    버전 2.0.20에 추가.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)add(*instance: object*, *, *_warn: bool = True*) → None**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [일시적(transient)](../../glossary.md#term-transient) 상태인 객체는 다음 플러시까지 [대기(pending)](../../glossary.md#term-pending) 상태로 이동하고, 플러시 시점에 [영속(persistent)](../../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [분리된(detached)](../../glossary.md#term-detached) 상태인 객체는 바로 [영속(persistent)](../../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션이 롤백되면, [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")에 전달될 때 일시적이었던 객체는 다시 [일시적(transient)](../../glossary.md#term-transient) 상태로 이동하며 더 이상 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [`Session.add_all()`](../session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")

    [새 항목 또는 기존 항목 추가하기](../session_basics.md#session-adding) - [Session 사용의 기초](../session_basics.md#id1)에 있음

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)add_all(*instances: Iterable[object]*) → None**
    주어진 인스턴스 컬렉션을 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    일반적인 동작 설명은 [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")의 문서를 참고하세요.

    더 보기

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")

    [새 항목 또는 기존 항목 추가하기](../session_basics.md#session-adding) - [Session 사용의 기초](../session_basics.md#id1)에 있음

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)autoflush**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)begin() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction")**
    [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체에 진입할 때 “begin” 동작을 수행합니다:

    ```python
    async with async_session.begin():
        ...  # ORM transaction is begun
    ```

    데이터베이스 트랜잭션은 필요할 때 시작되므로, 세션 수준 트랜잭션이 시작될 때 보통 데이터베이스 IO는 일어나지 않는다는 점에 유의하세요. 그러나 begin 블록은 IO를 수행할 수 있는 [`SessionEvents.after_transaction_create()`](../events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트 훅을 수용하기 위해 비동기입니다.

    ORM begin에 관한 일반적인 설명은 [`Session.begin()`](../session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)begin_nested() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction")**
    “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작하는 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    동작은 [`AsyncSession.begin()`](#sqlalchemy.ext.asyncio.AsyncSession.begin "sqlalchemy.ext.asyncio.AsyncSession.begin")과 같습니다.

    ORM begin nested에 관한 일반적인 설명은 [`Session.begin_nested()`](../session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 참고하세요.

    더 보기

    [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)](../../dialects/sqlite.md#aiosqlite-serializable) - SQLite asyncio 드라이버에서 SAVEPOINT가 올바르게 작동하는 데 필요한 특별한 우회 방법.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)bind**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 또는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 있으면 그것입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    값은 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")의 `Session.bind`에서 파생되어, 설정된 원래의 asyncio 객체로 다시 변환됩니다. 따라서 생성 후 할당된 바인드도 여기에 반영됩니다. 이 어트리뷰트에 할당할 수 있으며, 그러면 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 바인드가 설정됩니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)binds**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 설정된 매퍼별/테이블별 바인드의 불변 매핑입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession.bind`](#sqlalchemy.ext.asyncio.AsyncSession.bind "sqlalchemy.ext.asyncio.AsyncSession.bind")처럼 이 컬렉션은 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")의 [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")에서 파생되며, 각 바인드는 설정된 원래의 asyncio 객체로 다시 변환됩니다. 따라서 키는 [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")와 같은 방식으로 정규화됩니다.

    컬렉션은 파생된 것이므로 읽기 전용입니다. 바인드는 [`AsyncSession.binds`](#sqlalchemy.ext.asyncio.AsyncSession.params.binds "sqlalchemy.ext.asyncio.AsyncSession") 매개변수를 전달하여 설정합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* close() → None**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.close()`](../session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") - “close”의 주 문서

    [닫기](../session_basics.md#session-closing) - [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")와 [`AsyncSession.reset()`](#sqlalchemy.ext.asyncio.AsyncSession.reset "sqlalchemy.ext.asyncio.AsyncSession.reset")의 의미 체계에 관한 세부 사항.

  ***async classmethod* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)close_all() → None**
    모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    버전 2.0부터 폐지됨: [`AsyncSession.close_all()`](#sqlalchemy.ext.asyncio.AsyncSession.close_all "sqlalchemy.ext.asyncio.AsyncSession.close_all") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`close_all_sessions()`](#sqlalchemy.ext.asyncio.close_all_sessions "sqlalchemy.ext.asyncio.close_all_sessions")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* commit() → None**
    진행 중인 현재 트랜잭션을 커밋합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.commit()`](../session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") - “commit”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)configure(*kwargs: Any*) → None**
    이 [`scoped_session`](../contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")이 사용하는 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 다시 구성합니다.

    [`sessionmaker.configure()`](../session_api.md#sqlalchemy.orm.sessionmaker.configure "sqlalchemy.orm.sessionmaker.configure")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* connection(*bind_arguments: _BindArguments | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*, *kw: Any*) → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    이 메서드는 현재 트랜잭션이 사용하는 데이터베이스 연결의 실행 옵션을 설정하는 데도 사용할 수 있습니다.

    버전 1.4.24에 추가: 기반 [`Session.connection()`](../session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 메서드로 전달되는 **kw 인수를 추가했습니다.

    더 보기

    [`Session.connection()`](../session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") - “connection”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* delete(*instance: object*) → None**
    인스턴스를 삭제된 것으로 표시합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    데이터베이스 삭제 작업은 `flush()` 시 일어납니다.

    이 작업은 로드되지 않은 관계를 따라 연쇄되어야 할 수 있으므로, 그런 쿼리가 일어날 수 있도록 어웨이터블입니다.

    더 보기

    [`Session.delete()`](../session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") - delete의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* delete_all(*instances: Iterable[object]*) → None**
    여러 인스턴스에 대해 [`AsyncSession.delete()`](#sqlalchemy.ext.asyncio.AsyncSession.delete "sqlalchemy.ext.asyncio.AsyncSession.delete")를 호출합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.delete_all()`](../session_api.md#sqlalchemy.orm.Session.delete_all "sqlalchemy.orm.Session.delete_all") - delete_all의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)deleted**
    이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)dirty**
    더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    예를 들면 다음과 같습니다:

    ```python
    some_mapped_object in session.dirty
    ```

    인스턴스는 수정되었지만 삭제되지 않았을 때 더티로 간주됩니다.

    이 ‘더티’ 계산은 ‘낙관적’이라는 점에 유의하세요. 대부분의 어트리뷰트 설정이나 컬렉션 수정 작업은 어트리뷰트 값에 실질적인 변화가 없더라도 인스턴스를 ‘더티’로 표시하고 이 집합에 넣습니다. 플러시 시점에 각 어트리뷰트의 값을 이전에 저장된 값과 비교하며, 실질적인 변화가 없으면 SQL 작업이 일어나지 않습니다(이는 비용이 더 큰 작업이므로 플러시 시점에만 수행됩니다).

    인스턴스의 어트리뷰트에 처리해야 할 실질적인 변화가 있는지 확인하려면 [`Session.is_modified()`](../session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified") 메서드를 사용하세요.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* execute(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [Result](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]**
    문을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") - execute의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)execution_options**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)expire(*instance: object*, *attribute_names: Iterable[str] | None = None*) → None**
    인스턴스의 어트리뷰트를 만료시킵니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    인스턴스의 어트리뷰트를 오래된 것으로 표시합니다. 만료된 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트에 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 모든 객체를 동시에 만료시키려면 `Session.expire_all()`을 사용하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 `Session.rollback()` 메서드나 `Session.commit()` 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 `Session.expire()` 호출은 현재 트랜잭션에서 ORM이 아닌 SQL 문이 내보내진 특정한 경우에만 의미가 있습니다.

    **매개변수:**
      - **instance** – 새로 고칠 인스턴스입니다.
      - **attribute_names** – 만료시킬 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 선택적 리스트입니다.

    더 보기

    [새로 고침 / 만료](../session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](../queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)expire_all() → None**
    이 Session 안의 모든 영속 인스턴스를 만료시킵니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    영속 인스턴스의 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트를 사용하여 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    개별 객체와 그 객체의 개별 어트리뷰트를 만료시키려면 `Session.expire()`를 사용하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 `Session.rollback()` 메서드나 `Session.commit()` 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 트랜잭션이 격리되어 있다고 가정하면 보통 `Session.expire_all()`을 호출할 필요가 없습니다.

    더 보기

    [새로 고침 / 만료](../session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](../queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)expunge(*instance: object*) → None**
    이 `Session`에서 instance를 제거합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이렇게 하면 인스턴스에 대한 모든 내부 참조가 해제됩니다. 캐스케이드는 *expunge* 캐스케이드 규칙에 따라 적용됩니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)expunge_all() → None**
    이 `Session`에서 모든 객체 인스턴스를 제거합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 이 `Session`의 모든 객체에 `expunge(obj)`를 호출하는 것과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* flush(*objects: Sequence[Any] | None = None*) → None**
    모든 객체 변경 사항을 데이터베이스에 플러시합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.flush()`](../session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") - flush의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* get(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*) → _O | None**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.get()`](../session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") - get의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)get_async_bind(*mapper: _EntityBindKey[_O] | None = None*, *clause: [ClauseElement](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _AsyncSessionBind | None = None*, *kw: Any*) → _AsyncSessionBind**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 “바인드”를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    이는 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에 대응하는 asyncio용 메서드입니다. 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 대해 해석된 바인드는 파생된 원래의 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")으로 다시 변환됩니다. [`AsyncSession.get_async_bind.bind`](#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind.params.bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind")도 마찬가지로 asyncio 객체로 주어지며 들어올 때 변환됩니다.

    해석된 바인드에 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 아는 asyncio 대응물이 없으면 [`AsyncBindNotFound`](#sqlalchemy.ext.asyncio.exc.AsyncBindNotFound "sqlalchemy.ext.asyncio.exc.AsyncBindNotFound")를 발생시킵니다.

    [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")처럼 이 메서드는 현재 요청에 대한 엔진을 해석하기 위해 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 어떤 방식으로도 사용하지 **않습니다**.

    참고

    이 메서드는 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에 위임하며, [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리 현재 재정의 대상으로 유용하지 **않습니다**. 사용자 정의 바인드 조회 체계를 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 적용하려면 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에서 보인 것처럼 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 서브클래스를 만들고 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession")를 사용하여 적용하세요.

    버전 2.1에 추가.

    더 보기

    [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)get_bind(*mapper: _EntityBindKey[_O] | None = None*, *clause: [ClauseElement](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _SessionBind | None = None*, *kw: Any*) → [Engine](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    동기 방식의 프록시된 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리, 이 메서드는 현재 요청에 대한 엔진을 해석하기 위해 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 어떤 방식으로도 사용하지 **않습니다**.

    참고

    이 메서드는 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 직접 프록시하지만, [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리 현재 재정의 대상으로 유용하지 **않습니다**. 아래 예제는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 및 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")과 함께 작동하는 사용자 정의 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 체계를 구현하는 방법을 보여 줍니다.

    [사용자 정의 수직 분할](../persistence_techniques.md#session-custom-partitioning)에서 소개한 패턴은 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 집합이 주어졌을 때 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 사용자 정의 바인드 조회 체계를 적용하는 방법을 보여 줍니다. [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 및 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 객체와 함께 사용하기 위해 이에 대응하는 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 구현을 적용하려면, 계속 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 서브클래스를 만들고 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession")를 사용하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 적용하세요. 내부 메서드는 계속 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스를 반환해야 하며, 이는 [`AsyncEngine.sync_engine`](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine "sqlalchemy.ext.asyncio.AsyncEngine.sync_engine") 어트리뷰트를 사용하여 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")에서 얻을 수 있습니다:

    ```python
    # using example from "Custom Vertical Partitioning"

    import random

    from sqlalchemy.ext.asyncio import AsyncSession
    from sqlalchemy.ext.asyncio import create_async_engine
    from sqlalchemy.ext.asyncio import async_sessionmaker
    from sqlalchemy.orm import Session

    # construct async engines w/ async drivers
    engines = {
        "leader": create_async_engine("sqlite+aiosqlite:///leader.db"),
        "other": create_async_engine("sqlite+aiosqlite:///other.db"),
        "follower1": create_async_engine("sqlite+aiosqlite:///follower1.db"),
        "follower2": create_async_engine("sqlite+aiosqlite:///follower2.db"),
    }

    class RoutingSession(Session):
        def get_bind(self, mapper=None, clause=None, **kw):
            # within get_bind(), return sync engines
            if mapper and issubclass(mapper.class_, MyOtherClass):
                return engines["other"].sync_engine
            elif self._flushing or isinstance(clause, (Update, Delete)):
                return engines["leader"].sync_engine
            else:
                return engines[
                    random.choice(["follower1", "follower2"])
                ].sync_engine

    # apply to AsyncSession using sync_session_class
    AsyncSessionMaker = async_sessionmaker(sync_session_class=RoutingSession)
    ```

    [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드는 ORM 이벤트 훅 및 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync")를 통해 호출되는 함수와 같은 방식으로 비asyncio이며 암묵적으로 논블로킹인 컨텍스트에서 호출됩니다. 따라서 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 안에서 SQL 명령을 실행하려는 루틴은 블로킹 스타일 코드를 계속 사용할 수 있으며, 이 코드는 데이터베이스 드라이버에서 IO를 호출하는 시점에 암묵적 비동기 호출로 변환됩니다.

    더 보기

    [`AsyncSession.get_async_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind")

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* get_one(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*) → _O**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하거나, 찾을 수 없으면 예외를 발생시킵니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    쿼리가 행을 선택하지 않으면 [`NoResultFound`](../../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생합니다.

    버전 2.0.22에 추가.

    더 보기

    [`Session.get_one()`](../session_api.md#sqlalchemy.orm.Session.get_one "sqlalchemy.orm.Session.get_one") - get_one의 주 문서

  ***classmethod* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)identity_key(*class_: Type[Any] | None = None*, *ident: Any | [Tuple](../../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: Any | None = None*, *row: [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[Any]**
    아이덴티티 키를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`identity_key()`](../mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key")의 별칭입니다.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)identity_map**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 [`Session.identity_map`](../session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)info**
    사용자가 수정할 수 있는 딕셔너리입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 딕셔너리의 초깃값은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성자나 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 생성자 또는 팩토리 메서드의 `info` 인수를 사용하여 채울 수 있습니다. 여기의 딕셔너리는 항상 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 국한되며 다른 모든 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 독립적으로 수정할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* invalidate() → None**
    연결 무효화를 사용하여 이 Session을 닫습니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    완전한 설명은 [`Session.invalidate()`](../session_api.md#sqlalchemy.orm.Session.invalidate "sqlalchemy.orm.Session.invalidate")를 참고하세요.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)is_active**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    버전 1.4에서 변경: [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 새 트랜잭션을 즉시 시작하지 않으므로, [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 인스턴스화되면 이 어트리뷰트는 False입니다.

    “부분 롤백” 상태는 보통 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 플러시 과정이 실패했으며, 트랜잭션을 완전히 롤백하려면 [`Session.rollback()`](../session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출해야 함을 나타냅니다.

    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전혀 트랜잭션 안에 있지 않으면 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 처음 사용될 때 autobegin하므로, 이 경우 [`Session.is_active`](../session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 True를 반환합니다.

    그렇지 않고 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션 안에 있으며 그 트랜잭션이 내부적으로 롤백되지 않았으면 [`Session.is_active`](../session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 역시 True를 반환합니다.

    더 보기

    [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../../faq/sessions.md#faq-session-rollback)

    [`Session.in_transaction()`](../session_api.md#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction")

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)is_modified(*instance: object*, *include_collections: bool = True*) → bool**
    주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 메서드는 인스턴스의 각 계측된 어트리뷰트의 이력을 가져와, 현재 값을 이전에 플러시되거나 커밋된 값(있는 경우)과 비교합니다.

    이는 사실상 주어진 인스턴스가 [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는지 확인하는 것의 더 비싸고 정확한 버전입니다. 각 어트리뷰트의 실질적인 “더티” 상태를 완전히 검사합니다.

    예를 들면 다음과 같습니다:

    ```python
    return session.is_modified(someobject)
    ```

    이 메서드에는 몇 가지 주의 사항이 적용됩니다.

    - [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는 인스턴스를 이 메서드로 검사하면 `False`를 보고할 수 있습니다. 이는 객체가 어트리뷰트 변경을 통해 변경 이벤트를 받아 [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty")에 놓였지만, 궁극적으로 상태가 데이터베이스에서 불러온 것과 같아 여기서는 실질적인 변화가 없기 때문입니다.
    - 새 값을 받은 시점에 어트리뷰트가 로드되지 않았거나 만료된 상태였다면, 스칼라 어트리뷰트는 새 값이 적용될 때 이전에 설정된 값을 기록하지 않았을 수 있습니다. 이런 경우 궁극적으로 데이터베이스 값과 실질적인 차이가 없더라도 어트리뷰트가 변경된 것으로 가정합니다. SQLAlchemy는 대부분의 경우 설정 이벤트가 발생할 때 “이전” 값이 필요하지 않습니다. 따라서 이전 값이 없으면, 보통 스칼라 값의 UPDATE가 필요하고 필요하지 않은 소수의 경우에도 방어적인 SELECT를 내보내는 것보다 평균적으로 비용이 적다는 가정을 바탕으로 SQL 호출의 비용을 생략합니다.

      “이전” 값은 어트리뷰트 컨테이너의 `active_history` 플래그가 `True`로 설정된 경우에만 설정 시 무조건 가져옵니다. 이 플래그는 보통 기본 키 어트리뷰트와, 단순한 다대일이 아닌 스칼라 객체 참조에 설정됩니다. 임의의 매핑된 열에 이 플래그를 설정하려면 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 `active_history` 인수를 사용하세요.

    **매개변수:**
      - **instance** – 대기 중인 변경 사항이 있는지 검사할 매핑된 인스턴스입니다.
      - **include_collections** – 여러 값을 가진 컬렉션을 작업에 포함해야 하는지를 나타냅니다. 이를 `False`로 설정하면 플러시 시 이 인스턴스에 대한 UPDATE로 이어질 로컬 열 기반 프로퍼티(즉 스칼라 열이나 다대일 외래 키)만 감지할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* merge(*instance: _O*, *, *load: bool = True*, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → _O**
    주어진 인스턴스의 상태를 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 안의 대응하는 인스턴스로 복사합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.merge()`](../session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") - merge의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* merge_all(*instances: Iterable[_O]*, *, *load: bool = True*, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_O]**
    여러 인스턴스에 대해 [`AsyncSession.merge()`](#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge")를 호출합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.merge_all()`](../session_api.md#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all") - merge_all의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)new**
    이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)no_autoflush**
    자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    e.g.:

    ```python
    with session.no_autoflush:

        some_object = SomeClass()
        session.add(some_object)
        # won't autoflush
        some_object.related_thing = session.query(SomeRelated).first()
    ```

    `with:` 블록 안에서 진행되는 작업에서는 쿼리 접근 시 플러시가 일어나지 않습니다. 이는 아직 완성되지 않은 객체를 플러시하지 않아야 하는, 기존 데이터베이스 쿼리를 포함하는 일련의 객체를 초기화할 때 유용합니다.

  ***classmethod* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)object_session(*instance: object*) → [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
    객체가 속한 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`object_session()`](../session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")의 별칭입니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* refresh(*instance: object*, *attribute_names: Iterable[str] | None = None*, *with_for_update: ForUpdateParameter = None*) → None**
    주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    데이터베이스에 쿼리가 내보내지고 모든 어트리뷰트가 현재 데이터베이스 값으로 새로 고쳐집니다.

    이는 [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드의 비동기 버전입니다. 모든 옵션에 관한 완전한 설명은 그 메서드를 참고하세요.

    더 보기

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") - refresh의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* remove() → None**
    현재 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 있으면 폐기합니다.

    scoped_session의 remove 메서드와 달리, 이 메서드는 await을 사용하여 AsyncSession의 close 메서드를 기다립니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* reset() → None**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    버전 2.0.22에 추가.

    더 보기

    [`Session.reset()`](../session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") - “reset”의 주 문서

    [닫기](../session_basics.md#session-closing) - [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")와 [`AsyncSession.reset()`](#sqlalchemy.ext.asyncio.AsyncSession.reset "sqlalchemy.ext.asyncio.AsyncSession.reset")의 의미 체계에 관한 세부 사항.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* rollback() → None**
    진행 중인 현재 트랜잭션을 롤백합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.rollback()`](../session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") - “rollback”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* scalar(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → Any**
    문을 실행하고 스칼라 결과를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    더 보기

    [`Session.scalar()`](../session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar") - scalar의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [ScalarResult](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    문을 실행하고 스칼라 결과를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    **반환:**
      [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체입니다

    버전 1.4.24에 추가: [`AsyncSession.scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.scalars "sqlalchemy.ext.asyncio.AsyncSession.scalars")를 추가했습니다

    버전 1.4.26에 추가: [`async_scoped_session.scalars()`](#sqlalchemy.ext.asyncio.async_scoped_session.scalars "sqlalchemy.ext.asyncio.async_scoped_session.scalars")를 추가했습니다

    더 보기

    [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") - scalars의 주 문서

    [`AsyncSession.stream_scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.stream_scalars "sqlalchemy.ext.asyncio.AsyncSession.stream_scalars") - 스트리밍 버전

  ***attribute* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)session_factory*: [async_sessionmaker](#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.session.async_sessionmaker")[_AS]***
    __init__에 제공된 session_factory는 이 어트리뷰트에 저장되며 나중에 접근할 수 있습니다. 범위가 지정되지 않은 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 필요할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* stream(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [AsyncResult](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")[Unpack[TupleAny]]**
    문을 실행하고 스트리밍 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

  ***method* [`sqlalchemy.ext.asyncio.async_scoped_session.`](#sqlalchemy.ext.asyncio.async_scoped_session)*async* stream_scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [AsyncScalarResult](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")[Any]**
    문을 실행하고 스칼라 결과의 스트림을 반환합니다.

    [`async_scoped_session`](#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.scoping.async_scoped_session") 클래스를 대신하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 프록시되었습니다.

    **반환:**
      [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체입니다

    버전 1.4.24에 추가.

    더 보기

    [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") - scalars의 주 문서

    [`AsyncSession.scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.scalars "sqlalchemy.ext.asyncio.AsyncSession.scalars") - 스트리밍이 아닌 버전

***class* sqlalchemy.ext.asyncio.AsyncAttrs**
  모든 어트리뷰트에 어웨이터블 접근자를 제공하는 믹스인 클래스입니다.

  예를 들면 다음과 같습니다:

  ```python
  from __future__ import annotations

  from typing import List

  from sqlalchemy import ForeignKey
  from sqlalchemy import func
  from sqlalchemy.ext.asyncio import AsyncAttrs
  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.orm import Mapped
  from sqlalchemy.orm import mapped_column
  from sqlalchemy.orm import relationship

  class Base(AsyncAttrs, DeclarativeBase):
      pass

  class A(Base):
      __tablename__ = "a"

      id: Mapped[int] = mapped_column(primary_key=True)
      data: Mapped[str]
      bs: Mapped[List[B]] = relationship()

  class B(Base):
      __tablename__ = "b"
      id: Mapped[int] = mapped_column(primary_key=True)
      a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
      data: Mapped[str]
  ```

  위 예제에서 [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs") 믹스인은 declarative `Base` 클래스에 적용되며 모든 서브클래스에 효력이 있습니다. 이 믹스인은 모든 클래스에 [`AsyncAttrs.awaitable_attrs`](#sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs "sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs")라는 새 어트리뷰트 하나를 추가하며, 이는 모든 어트리뷰트의 값을 어웨이터블로 산출합니다. 이를 통해 지연 로딩이나 지연된/만료 해제 로딩의 대상이 될 수 있는 어트리뷰트에, IO를 여전히 내보낼 수 있는 방식으로 접근할 수 있습니다:

  ```python
  a1 = (await async_session.scalars(select(A).where(A.id == 5))).one()

  # use the lazy loader on ``a1.bs`` via the ``.awaitable_attrs``
  # interface, so that it may be awaited
  for b1 in await a1.awaitable_attrs.bs:
      print(b1)
  ```

  [`AsyncAttrs.awaitable_attrs`](#sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs "sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs")는 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync") 메서드를 사용하는 것과 대략 동등한 호출을 어트리뷰트에 대해 수행합니다. 예:

  ```python
  for b1 in await async_session.run_sync(lambda sess: a1.bs):
      print(b1)
  ```

  버전 2.0.13에 추가.

  더 보기

  [AsyncSession을 사용할 때 암묵적 IO 방지하기](#asyncio-orm-avoid-lazyloads)

  | Member Name | 설명 |
  | --- | --- |
  | [awaitable_attrs](#sqlalchemy.ext.asyncio.AsyncAttrs.awaitable_attrs) | 이 객체의 모든 어트리뷰트를 어웨이터블로 감싼 네임스페이스를 제공합니다. |

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncAttrs.`](#sqlalchemy.ext.asyncio.AsyncAttrs)awaitable_attrs**
    이 객체의 모든 어트리뷰트를 어웨이터블로 감싼 네임스페이스를 제공합니다.

    e.g.:

    ```python
    a1 = (await async_session.scalars(select(A).where(A.id == 5))).one()

    some_attribute = await a1.awaitable_attrs.some_deferred_attribute
    some_collection = await a1.awaitable_attrs.some_collection
    ```

***class* sqlalchemy.ext.asyncio.AsyncSession**
  *상속 원본*: `sqlalchemy.ext.asyncio.base.ReversibleProxy`

  [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 asyncio 버전입니다.

  [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")은 전통적인 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스의 프록시입니다.

  [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")은 **동시 태스크에서 사용하기에 안전하지 않습니다.** 배경은 [Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?](../session_basics.md#session-faq-threadsafe)를 참고하세요.

  버전 1.4에 추가.

  [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 사용자 정의 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 구현과 함께 사용하려면 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession") 매개변수를 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.asyncio.AsyncSession.__init__)() | 새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 생성합니다. |
  | [aclose](#sqlalchemy.ext.asyncio.AsyncSession.aclose)() | [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")의 동의어입니다. |
  | [add](#sqlalchemy.ext.asyncio.AsyncSession.add)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다. |
  | [add_all](#sqlalchemy.ext.asyncio.AsyncSession.add_all)() | 주어진 인스턴스 컬렉션을 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다. |
  | [autoflush](#sqlalchemy.ext.asyncio.AsyncSession.autoflush) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다. |
  | [begin](#sqlalchemy.ext.asyncio.AsyncSession.begin)() | [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다. |
  | [begin_nested](#sqlalchemy.ext.asyncio.AsyncSession.begin_nested)() | “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작하는 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다. |
  | [bind](#sqlalchemy.ext.asyncio.AsyncSession.bind) | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 또는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 있으면 그것입니다. |
  | [bind_mapper](#sqlalchemy.ext.asyncio.AsyncSession.bind_mapper)() | [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")나 임의의 Python 클래스를 asyncio “바인드”, 예를 들어 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 연관시킵니다. |
  | [bind_table](#sqlalchemy.ext.asyncio.AsyncSession.bind_table)() | [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 asyncio “바인드”, 예를 들어 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 연관시킵니다. |
  | [binds](#sqlalchemy.ext.asyncio.AsyncSession.binds) | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 설정된 매퍼별/테이블별 바인드의 불변 매핑입니다. |
  | [close](#sqlalchemy.ext.asyncio.AsyncSession.close)() | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다. |
  | [close_all](#sqlalchemy.ext.asyncio.AsyncSession.close_all)() | 모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다. |
  | [commit](#sqlalchemy.ext.asyncio.AsyncSession.commit)() | 진행 중인 현재 트랜잭션을 커밋합니다. |
  | [connection](#sqlalchemy.ext.asyncio.AsyncSession.connection)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다. |
  | [delete](#sqlalchemy.ext.asyncio.AsyncSession.delete)() | 인스턴스를 삭제된 것으로 표시합니다. |
  | [delete_all](#sqlalchemy.ext.asyncio.AsyncSession.delete_all)() | 여러 인스턴스에 대해 [`AsyncSession.delete()`](#sqlalchemy.ext.asyncio.AsyncSession.delete "sqlalchemy.ext.asyncio.AsyncSession.delete")를 호출합니다. |
  | [deleted](#sqlalchemy.ext.asyncio.AsyncSession.deleted) | 이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다 |
  | [dirty](#sqlalchemy.ext.asyncio.AsyncSession.dirty) | 더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다. |
  | [execute](#sqlalchemy.ext.asyncio.AsyncSession.execute)() | 문을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다. |
  | [execution_options](#sqlalchemy.ext.asyncio.AsyncSession.execution_options) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다. |
  | [expire](#sqlalchemy.ext.asyncio.AsyncSession.expire)() | 인스턴스의 어트리뷰트를 만료시킵니다. |
  | [expire_all](#sqlalchemy.ext.asyncio.AsyncSession.expire_all)() | 이 Session 안의 모든 영속 인스턴스를 만료시킵니다. |
  | [expunge](#sqlalchemy.ext.asyncio.AsyncSession.expunge)() | 이 `Session`에서 instance를 제거합니다. |
  | [expunge_all](#sqlalchemy.ext.asyncio.AsyncSession.expunge_all)() | 이 `Session`에서 모든 객체 인스턴스를 제거합니다. |
  | [flush](#sqlalchemy.ext.asyncio.AsyncSession.flush)() | 모든 객체 변경 사항을 데이터베이스에 플러시합니다. |
  | [get](#sqlalchemy.ext.asyncio.AsyncSession.get)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다. |
  | [get_async_bind](#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind)() | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 “바인드”를 반환합니다. |
  | [get_bind](#sqlalchemy.ext.asyncio.AsyncSession.get_bind)() | 동기 방식의 프록시된 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다. |
  | [get_nested_transaction](#sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction)() | 현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다. |
  | [get_one](#sqlalchemy.ext.asyncio.AsyncSession.get_one)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하거나, 찾을 수 없으면 예외를 발생시킵니다. |
  | [get_transaction](#sqlalchemy.ext.asyncio.AsyncSession.get_transaction)() | 현재 진행 중인 루트 트랜잭션이 있으면 반환합니다. |
  | [identity_key](#sqlalchemy.ext.asyncio.AsyncSession.identity_key)() | 아이덴티티 키를 반환합니다. |
  | [identity_map](#sqlalchemy.ext.asyncio.AsyncSession.identity_map) | [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 [`Session.identity_map`](../session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다. |
  | [in_nested_transaction](#sqlalchemy.ext.asyncio.AsyncSession.in_nested_transaction)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 중첩 트랜잭션, 예를 들어 SAVEPOINT를 시작했으면 True를 반환합니다. |
  | [in_transaction](#sqlalchemy.ext.asyncio.AsyncSession.in_transaction)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션을 시작했으면 True를 반환합니다. |
  | [info](#sqlalchemy.ext.asyncio.AsyncSession.info) | 사용자가 수정할 수 있는 딕셔너리입니다. |
  | [invalidate](#sqlalchemy.ext.asyncio.AsyncSession.invalidate)() | 연결 무효화를 사용하여 이 Session을 닫습니다. |
  | [is_active](#sqlalchemy.ext.asyncio.AsyncSession.is_active) | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다. |
  | [is_modified](#sqlalchemy.ext.asyncio.AsyncSession.is_modified)() | 주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다. |
  | [merge](#sqlalchemy.ext.asyncio.AsyncSession.merge)() | 주어진 인스턴스의 상태를 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 안의 대응하는 인스턴스로 복사합니다. |
  | [merge_all](#sqlalchemy.ext.asyncio.AsyncSession.merge_all)() | 여러 인스턴스에 대해 [`AsyncSession.merge()`](#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge")를 호출합니다. |
  | [new](#sqlalchemy.ext.asyncio.AsyncSession.new) | 이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다. |
  | [no_autoflush](#sqlalchemy.ext.asyncio.AsyncSession.no_autoflush) | 자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다. |
  | [object_session](#sqlalchemy.ext.asyncio.AsyncSession.object_session)() | 객체가 속한 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |
  | [refresh](#sqlalchemy.ext.asyncio.AsyncSession.refresh)() | 주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다. |
  | [reset](#sqlalchemy.ext.asyncio.AsyncSession.reset)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다. |
  | [rollback](#sqlalchemy.ext.asyncio.AsyncSession.rollback)() | 진행 중인 현재 트랜잭션을 롤백합니다. |
  | [run_sync](#sqlalchemy.ext.asyncio.AsyncSession.run_sync)() | 동기 스타일 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 첫 번째 인수로 전달하여 주어진 동기(즉 비동기가 아닌) 콜러블을 호출합니다. |
  | [scalar](#sqlalchemy.ext.asyncio.AsyncSession.scalar)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [scalars](#sqlalchemy.ext.asyncio.AsyncSession.scalars)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [stream](#sqlalchemy.ext.asyncio.AsyncSession.stream)() | 문을 실행하고 스트리밍 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환합니다. |
  | [stream_scalars](#sqlalchemy.ext.asyncio.AsyncSession.stream_scalars)() | 문을 실행하고 스칼라 결과의 스트림을 반환합니다. |
  | [sync_session](#sqlalchemy.ext.asyncio.AsyncSession.sync_session) | 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 요청을 프록시하는 기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 참조입니다. |
  | [sync_session_class](#sqlalchemy.ext.asyncio.AsyncSession.sync_session_class) | 특정 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 제공하는 클래스 또는 콜러블입니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)__init__(*bind: _AsyncSessionBind | None = None*, *, *binds: Dict[_SessionBindKey, _AsyncSessionBind] | None = None*, *sync_session_class: Type[[Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")] | None = None*, *kw: Any*)**
    새 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 생성합니다.

    `sync_session_class`를 제외한 모든 매개변수는 새 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 인스턴스화하기 위해 `sync_session_class` 콜러블에 직접 전달됩니다. 매개변수 문서는 [`Session.__init__()`](../session_api.md#sqlalchemy.orm.Session.__init__ "sqlalchemy.orm.Session.__init__")을 참고하세요.

    **매개변수:**
      **sync_session_class** –

      프록시될 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성하는 데 사용할 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 서브클래스 또는 다른 콜러블입니다. 이 매개변수는 사용자 정의 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 서브클래스를 제공하는 데 사용할 수 있습니다. 기본값은 클래스 수준 어트리뷰트 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession.sync_session_class")입니다.

      버전 1.4.24에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* aclose() → None**
    [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")의 동의어입니다.

    [`AsyncSession.aclose()`](#sqlalchemy.ext.asyncio.AsyncSession.aclose "sqlalchemy.ext.asyncio.AsyncSession.aclose")라는 이름은 특히 Python 표준 라이브러리의 `@contextlib.aclosing` 컨텍스트 관리자 함수를 지원하기 위한 것입니다.

    버전 2.0.20에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)add(*instance: object*, *, *_warn: bool = True*) → None**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [일시적(transient)](../../glossary.md#term-transient) 상태인 객체는 다음 플러시까지 [대기(pending)](../../glossary.md#term-pending) 상태로 이동하고, 플러시 시점에 [영속(persistent)](../../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [분리된(detached)](../../glossary.md#term-detached) 상태인 객체는 바로 [영속(persistent)](../../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션이 롤백되면, [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")에 전달될 때 일시적이었던 객체는 다시 [일시적(transient)](../../glossary.md#term-transient) 상태로 이동하며 더 이상 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [`Session.add_all()`](../session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")

    [새 항목 또는 기존 항목 추가하기](../session_basics.md#session-adding) - [Session 사용의 기초](../session_basics.md#id1)에 있음

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)add_all(*instances: Iterable[object]*) → None**
    주어진 인스턴스 컬렉션을 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    일반적인 동작 설명은 [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")의 문서를 참고하세요.

    더 보기

    [`Session.add()`](../session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")

    [새 항목 또는 기존 항목 추가하기](../session_basics.md#session-adding) - [Session 사용의 기초](../session_basics.md#id1)에 있음

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)autoflush**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.autoflush` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)begin() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.session.AsyncSessionTransaction")**
    [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다.

    기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체에 진입할 때 “begin” 동작을 수행합니다:

    ```python
    async with async_session.begin():
        ...  # ORM transaction is begun
    ```

    데이터베이스 트랜잭션은 필요할 때 시작되므로, 세션 수준 트랜잭션이 시작될 때 보통 데이터베이스 IO는 일어나지 않는다는 점에 유의하세요. 그러나 begin 블록은 IO를 수행할 수 있는 [`SessionEvents.after_transaction_create()`](../events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트 훅을 수용하기 위해 비동기입니다.

    ORM begin에 관한 일반적인 설명은 [`Session.begin()`](../session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)begin_nested() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.session.AsyncSessionTransaction")**
    “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작하는 [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체를 반환합니다.

    동작은 [`AsyncSession.begin()`](#sqlalchemy.ext.asyncio.AsyncSession.begin "sqlalchemy.ext.asyncio.AsyncSession.begin")과 같습니다.

    ORM begin nested에 관한 일반적인 설명은 [`Session.begin_nested()`](../session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 참고하세요.

    더 보기

    [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)](../../dialects/sqlite.md#aiosqlite-serializable) - SQLite asyncio 드라이버에서 SAVEPOINT가 올바르게 작동하는 데 필요한 특별한 우회 방법.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)bind**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 또는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 있으면 그것입니다.

    값은 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")의 `Session.bind`에서 파생되어, 설정된 원래의 asyncio 객체로 다시 변환됩니다. 따라서 생성 후 할당된 바인드도 여기에 반영됩니다. 이 어트리뷰트에 할당할 수 있으며, 그러면 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 바인드가 설정됩니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)bind_mapper(*mapper: _EntityBindKey[_O]*, *bind: _AsyncSessionBind*) → None**
    [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")나 임의의 Python 클래스를 asyncio “바인드”, 예를 들어 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 연관시킵니다.

    이는 [`Session.bind_mapper()`](../session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")에 대응하는 asyncio용 메서드이며, 주어진 바인드는 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에서 그 메서드로 설정됩니다.

    버전 2.1에 추가.

    더 보기

    [`Session.bind_mapper()`](../session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)bind_table(*table: [TableClause](../../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")*, *bind: _AsyncSessionBind*) → None**
    [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 asyncio “바인드”, 예를 들어 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 연관시킵니다.

    이는 [`Session.bind_table()`](../session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")에 대응하는 asyncio용 메서드이며, 주어진 바인드는 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에서 그 메서드로 설정됩니다.

    버전 2.1에 추가.

    더 보기

    [`Session.bind_table()`](../session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)binds**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 설정된 매퍼별/테이블별 바인드의 불변 매핑입니다.

    [`AsyncSession.bind`](#sqlalchemy.ext.asyncio.AsyncSession.bind "sqlalchemy.ext.asyncio.AsyncSession.bind")처럼 이 컬렉션은 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")의 [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")에서 파생되며, 각 바인드는 설정된 원래의 asyncio 객체로 다시 변환됩니다. 따라서 키는 [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")와 같은 방식으로 정규화됩니다.

    컬렉션은 파생된 것이므로 읽기 전용입니다. 바인드는 [`AsyncSession.binds`](#sqlalchemy.ext.asyncio.AsyncSession.params.binds "sqlalchemy.ext.asyncio.AsyncSession") 매개변수를 전달하여 설정합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* close() → None**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다.

    더 보기

    [`Session.close()`](../session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") - “close”의 주 문서

    [닫기](../session_basics.md#session-closing) - [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")와 [`AsyncSession.reset()`](#sqlalchemy.ext.asyncio.AsyncSession.reset "sqlalchemy.ext.asyncio.AsyncSession.reset")의 의미 체계에 관한 세부 사항.

  ***async classmethod* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)close_all() → None**
    모든 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 세션을 닫습니다.

    버전 2.0부터 폐지됨: [`AsyncSession.close_all()`](#sqlalchemy.ext.asyncio.AsyncSession.close_all "sqlalchemy.ext.asyncio.AsyncSession.close_all") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`close_all_sessions()`](#sqlalchemy.ext.asyncio.close_all_sessions "sqlalchemy.ext.asyncio.close_all_sessions")를 참고하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* commit() → None**
    진행 중인 현재 트랜잭션을 커밋합니다.

    더 보기

    [`Session.commit()`](../session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") - “commit”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* connection(*bind_arguments: _BindArguments | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*, *kw: Any*) → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다.

    이 메서드는 현재 트랜잭션이 사용하는 데이터베이스 연결의 실행 옵션을 설정하는 데도 사용할 수 있습니다.

    버전 1.4.24에 추가: 기반 [`Session.connection()`](../session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 메서드로 전달되는 **kw 인수를 추가했습니다.

    더 보기

    [`Session.connection()`](../session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") - “connection”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* delete(*instance: object*) → None**
    인스턴스를 삭제된 것으로 표시합니다.

    데이터베이스 삭제 작업은 `flush()` 시 일어납니다.

    이 작업은 로드되지 않은 관계를 따라 연쇄되어야 할 수 있으므로, 그런 쿼리가 일어날 수 있도록 어웨이터블입니다.

    더 보기

    [`Session.delete()`](../session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") - delete의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* delete_all(*instances: Iterable[object]*) → None**
    여러 인스턴스에 대해 [`AsyncSession.delete()`](#sqlalchemy.ext.asyncio.AsyncSession.delete "sqlalchemy.ext.asyncio.AsyncSession.delete")를 호출합니다.

    더 보기

    [`Session.delete_all()`](../session_api.md#sqlalchemy.orm.Session.delete_all "sqlalchemy.orm.Session.delete_all") - delete_all의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)deleted**
    이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)dirty**
    더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    예를 들면 다음과 같습니다:

    ```python
    some_mapped_object in session.dirty
    ```

    인스턴스는 수정되었지만 삭제되지 않았을 때 더티로 간주됩니다.

    이 ‘더티’ 계산은 ‘낙관적’이라는 점에 유의하세요. 대부분의 어트리뷰트 설정이나 컬렉션 수정 작업은 어트리뷰트 값에 실질적인 변화가 없더라도 인스턴스를 ‘더티’로 표시하고 이 집합에 넣습니다. 플러시 시점에 각 어트리뷰트의 값을 이전에 저장된 값과 비교하며, 실질적인 변화가 없으면 SQL 작업이 일어나지 않습니다(이는 비용이 더 큰 작업이므로 플러시 시점에만 수행됩니다).

    인스턴스의 어트리뷰트에 처리해야 할 실질적인 변화가 있는지 확인하려면 [`Session.is_modified()`](../session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified") 메서드를 사용하세요.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* execute(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [Result](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]**
    문을 실행하고 버퍼링된 [`Result`](../../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다.

    더 보기

    [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") - execute의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)execution_options**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 `Session.execution_options` 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)expire(*instance: object*, *attribute_names: Iterable[str] | None = None*) → None**
    인스턴스의 어트리뷰트를 만료시킵니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    인스턴스의 어트리뷰트를 오래된 것으로 표시합니다. 만료된 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트에 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 모든 객체를 동시에 만료시키려면 `Session.expire_all()`을 사용하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 `Session.rollback()` 메서드나 `Session.commit()` 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 `Session.expire()` 호출은 현재 트랜잭션에서 ORM이 아닌 SQL 문이 내보내진 특정한 경우에만 의미가 있습니다.

    **매개변수:**
      - **instance** – 새로 고칠 인스턴스입니다.
      - **attribute_names** – 만료시킬 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 선택적 리스트입니다.

    더 보기

    [새로 고침 / 만료](../session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](../queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)expire_all() → None**
    이 Session 안의 모든 영속 인스턴스를 만료시킵니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    영속 인스턴스의 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트를 사용하여 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    개별 객체와 그 객체의 개별 어트리뷰트를 만료시키려면 `Session.expire()`를 사용하세요.

    [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 `Session.rollback()` 메서드나 `Session.commit()` 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 트랜잭션이 격리되어 있다고 가정하면 보통 `Session.expire_all()`을 호출할 필요가 없습니다.

    더 보기

    [새로 고침 / 만료](../session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](../queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)expunge(*instance: object*) → None**
    이 `Session`에서 instance를 제거합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이렇게 하면 인스턴스에 대한 모든 내부 참조가 해제됩니다. 캐스케이드는 *expunge* 캐스케이드 규칙에 따라 적용됩니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)expunge_all() → None**
    이 `Session`에서 모든 객체 인스턴스를 제거합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 이 `Session`의 모든 객체에 `expunge(obj)`를 호출하는 것과 동등합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* flush(*objects: Sequence[Any] | None = None*) → None**
    모든 객체 변경 사항을 데이터베이스에 플러시합니다.

    더 보기

    [`Session.flush()`](../session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") - flush의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* get(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*) → _O | None**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다.

    더 보기

    [`Session.get()`](../session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") - get의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)get_async_bind(*mapper: _EntityBindKey[_O] | None = None*, *clause: [ClauseElement](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _AsyncSessionBind | None = None*, *kw: Any*) → _AsyncSessionBind**
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 바인딩된 “바인드”를 반환합니다.

    이는 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에 대응하는 asyncio용 메서드입니다. 기반 [`AsyncSession.sync_session`](#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에 대해 해석된 바인드는 파생된 원래의 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")이나 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")으로 다시 변환됩니다. [`AsyncSession.get_async_bind.bind`](#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind.params.bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind")도 마찬가지로 asyncio 객체로 주어지며 들어올 때 변환됩니다.

    해석된 바인드에 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 아는 asyncio 대응물이 없으면 [`AsyncBindNotFound`](#sqlalchemy.ext.asyncio.exc.AsyncBindNotFound "sqlalchemy.ext.asyncio.exc.AsyncBindNotFound")를 발생시킵니다.

    [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")처럼 이 메서드는 현재 요청에 대한 엔진을 해석하기 위해 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 어떤 방식으로도 사용하지 **않습니다**.

    참고

    이 메서드는 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에 위임하며, [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리 현재 재정의 대상으로 유용하지 **않습니다**. 사용자 정의 바인드 조회 체계를 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 적용하려면 [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")에서 보인 것처럼 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 서브클래스를 만들고 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession")를 사용하여 적용하세요.

    버전 2.1에 추가.

    더 보기

    [`AsyncSession.get_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_bind "sqlalchemy.ext.asyncio.AsyncSession.get_bind")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)get_bind(*mapper: _EntityBindKey[_O] | None = None*, *clause: [ClauseElement](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _SessionBind | None = None*, *kw: Any*) → [Engine](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    동기 방식의 프록시된 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다.

    [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리, 이 메서드는 현재 요청에 대한 엔진을 해석하기 위해 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 어떤 방식으로도 사용하지 **않습니다**.

    참고

    이 메서드는 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 직접 프록시하지만, [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드와 달리 현재 재정의 대상으로 유용하지 **않습니다**. 아래 예제는 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 및 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")과 함께 작동하는 사용자 정의 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 체계를 구현하는 방법을 보여 줍니다.

    [사용자 정의 수직 분할](../persistence_techniques.md#session-custom-partitioning)에서 소개한 패턴은 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 집합이 주어졌을 때 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 사용자 정의 바인드 조회 체계를 적용하는 방법을 보여 줍니다. [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 및 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 객체와 함께 사용하기 위해 이에 대응하는 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 구현을 적용하려면, 계속 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 서브클래스를 만들고 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession")를 사용하여 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 적용하세요. 내부 메서드는 계속 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 인스턴스를 반환해야 하며, 이는 [`AsyncEngine.sync_engine`](#sqlalchemy.ext.asyncio.AsyncEngine.sync_engine "sqlalchemy.ext.asyncio.AsyncEngine.sync_engine") 어트리뷰트를 사용하여 [`AsyncEngine`](#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")에서 얻을 수 있습니다:

    ```python
    # using example from "Custom Vertical Partitioning"

    import random

    from sqlalchemy.ext.asyncio import AsyncSession
    from sqlalchemy.ext.asyncio import create_async_engine
    from sqlalchemy.ext.asyncio import async_sessionmaker
    from sqlalchemy.orm import Session

    # construct async engines w/ async drivers
    engines = {
        "leader": create_async_engine("sqlite+aiosqlite:///leader.db"),
        "other": create_async_engine("sqlite+aiosqlite:///other.db"),
        "follower1": create_async_engine("sqlite+aiosqlite:///follower1.db"),
        "follower2": create_async_engine("sqlite+aiosqlite:///follower2.db"),
    }

    class RoutingSession(Session):
        def get_bind(self, mapper=None, clause=None, **kw):
            # within get_bind(), return sync engines
            if mapper and issubclass(mapper.class_, MyOtherClass):
                return engines["other"].sync_engine
            elif self._flushing or isinstance(clause, (Update, Delete)):
                return engines["leader"].sync_engine
            else:
                return engines[
                    random.choice(["follower1", "follower2"])
                ].sync_engine

    # apply to AsyncSession using sync_session_class
    AsyncSessionMaker = async_sessionmaker(sync_session_class=RoutingSession)
    ```

    [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드는 ORM 이벤트 훅 및 [`AsyncSession.run_sync()`](#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync")를 통해 호출되는 함수와 같은 방식으로 비asyncio이며 암묵적으로 논블로킹인 컨텍스트에서 호출됩니다. 따라서 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 안에서 SQL 명령을 실행하려는 루틴은 블로킹 스타일 코드를 계속 사용할 수 있으며, 이 코드는 데이터베이스 드라이버에서 IO를 호출하는 시점에 암묵적 비동기 호출로 변환됩니다.

    더 보기

    [`AsyncSession.get_async_bind()`](#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)get_nested_transaction() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.session.AsyncSessionTransaction") | None**
    현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다.

    **반환:**
      [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체 또는 `None`.

    버전 1.4.18에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* get_one(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*) → _O**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하거나, 찾을 수 없으면 예외를 발생시킵니다.

    쿼리가 행을 선택하지 않으면 [`NoResultFound`](../../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생합니다.

    버전 2.0.22에 추가.

    더 보기

    [`Session.get_one()`](../session_api.md#sqlalchemy.orm.Session.get_one "sqlalchemy.orm.Session.get_one") - get_one의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)get_transaction() → [AsyncSessionTransaction](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.session.AsyncSessionTransaction") | None**
    현재 진행 중인 루트 트랜잭션이 있으면 반환합니다.

    **반환:**
      [`AsyncSessionTransaction`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction") 객체 또는 `None`.

    버전 1.4.18에 추가.

  ***classmethod* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)identity_key(*class_: Type[Any] | None = None*, *ident: Any | [Tuple](../../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: Any | None = None*, *row: [Row](../../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[Any]**
    아이덴티티 키를 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`identity_key()`](../mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key")의 별칭입니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)identity_map**
    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하는 [`Session.identity_map`](../session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map") 어트리뷰트의 프록시입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)in_nested_transaction() → bool**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 중첩 트랜잭션, 예를 들어 SAVEPOINT를 시작했으면 True를 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)in_transaction() → bool**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션을 시작했으면 True를 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    버전 1.4에 추가.

    더 보기

    [`Session.is_active`](../session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)info**
    사용자가 수정할 수 있는 딕셔너리입니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 딕셔너리의 초깃값은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성자나 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 생성자 또는 팩토리 메서드의 `info` 인수를 사용하여 채울 수 있습니다. 여기의 딕셔너리는 항상 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 국한되며 다른 모든 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 독립적으로 수정할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* invalidate() → None**
    연결 무효화를 사용하여 이 Session을 닫습니다.

    완전한 설명은 [`Session.invalidate()`](../session_api.md#sqlalchemy.orm.Session.invalidate "sqlalchemy.orm.Session.invalidate")를 참고하세요.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)is_active**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    버전 1.4에서 변경: [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 새 트랜잭션을 즉시 시작하지 않으므로, [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 인스턴스화되면 이 어트리뷰트는 False입니다.

    “부분 롤백” 상태는 보통 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 플러시 과정이 실패했으며, 트랜잭션을 완전히 롤백하려면 [`Session.rollback()`](../session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출해야 함을 나타냅니다.

    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전혀 트랜잭션 안에 있지 않으면 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 처음 사용될 때 autobegin하므로, 이 경우 [`Session.is_active`](../session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 True를 반환합니다.

    그렇지 않고 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션 안에 있으며 그 트랜잭션이 내부적으로 롤백되지 않았으면 [`Session.is_active`](../session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 역시 True를 반환합니다.

    더 보기

    [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../../faq/sessions.md#faq-session-rollback)

    [`Session.in_transaction()`](../session_api.md#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction")

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)is_modified(*instance: object*, *include_collections: bool = True*) → bool**
    주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이 메서드는 인스턴스의 각 계측된 어트리뷰트의 이력을 가져와, 현재 값을 이전에 플러시되거나 커밋된 값(있는 경우)과 비교합니다.

    이는 사실상 주어진 인스턴스가 [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는지 확인하는 것의 더 비싸고 정확한 버전입니다. 각 어트리뷰트의 실질적인 “더티” 상태를 완전히 검사합니다.

    예를 들면 다음과 같습니다:

    ```python
    return session.is_modified(someobject)
    ```

    이 메서드에는 몇 가지 주의 사항이 적용됩니다.

    - [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는 인스턴스를 이 메서드로 검사하면 `False`를 보고할 수 있습니다. 이는 객체가 어트리뷰트 변경을 통해 변경 이벤트를 받아 [`Session.dirty`](../session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty")에 놓였지만, 궁극적으로 상태가 데이터베이스에서 불러온 것과 같아 여기서는 실질적인 변화가 없기 때문입니다.
    - 새 값을 받은 시점에 어트리뷰트가 로드되지 않았거나 만료된 상태였다면, 스칼라 어트리뷰트는 새 값이 적용될 때 이전에 설정된 값을 기록하지 않았을 수 있습니다. 이런 경우 궁극적으로 데이터베이스 값과 실질적인 차이가 없더라도 어트리뷰트가 변경된 것으로 가정합니다. SQLAlchemy는 대부분의 경우 설정 이벤트가 발생할 때 “이전” 값이 필요하지 않습니다. 따라서 이전 값이 없으면, 보통 스칼라 값의 UPDATE가 필요하고 필요하지 않은 소수의 경우에도 방어적인 SELECT를 내보내는 것보다 평균적으로 비용이 적다는 가정을 바탕으로 SQL 호출의 비용을 생략합니다.

      “이전” 값은 어트리뷰트 컨테이너의 `active_history` 플래그가 `True`로 설정된 경우에만 설정 시 무조건 가져옵니다. 이 플래그는 보통 기본 키 어트리뷰트와, 단순한 다대일이 아닌 스칼라 객체 참조에 설정됩니다. 임의의 매핑된 열에 이 플래그를 설정하려면 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 `active_history` 인수를 사용하세요.

    **매개변수:**
      - **instance** – 대기 중인 변경 사항이 있는지 검사할 매핑된 인스턴스입니다.
      - **include_collections** – 여러 값을 가진 컬렉션을 작업에 포함해야 하는지를 나타냅니다. 이를 `False`로 설정하면 플러시 시 이 인스턴스에 대한 UPDATE로 이어질 로컬 열 기반 프로퍼티(즉 스칼라 열이나 다대일 외래 키)만 감지할 수 있습니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* merge(*instance: _O*, *, *load: bool = True*, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → _O**
    주어진 인스턴스의 상태를 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 안의 대응하는 인스턴스로 복사합니다.

    더 보기

    [`Session.merge()`](../session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") - merge의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* merge_all(*instances: Iterable[_O]*, *, *load: bool = True*, *options: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_O]**
    여러 인스턴스에 대해 [`AsyncSession.merge()`](#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge")를 호출합니다.

    더 보기

    [`Session.merge_all()`](../session_api.md#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all") - merge_all의 주 문서

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)new**
    이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)no_autoflush**
    자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    e.g.:

    ```python
    with session.no_autoflush:

        some_object = SomeClass()
        session.add(some_object)
        # won't autoflush
        some_object.related_thing = session.query(SomeRelated).first()
    ```

    `with:` 블록 안에서 진행되는 작업에서는 쿼리 접근 시 플러시가 일어나지 않습니다. 이는 아직 완성되지 않은 객체를 플러시하지 않아야 하는, 기존 데이터베이스 쿼리를 포함하는 일련의 객체를 초기화할 때 유용합니다.

  ***classmethod* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)object_session(*instance: object*) → [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
    객체가 속한 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

    [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스를 대신하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 프록시되었습니다.

    이는 [`object_session()`](../session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")의 별칭입니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* refresh(*instance: object*, *attribute_names: Iterable[str] | None = None*, *with_for_update: ForUpdateParameter = None*) → None**
    주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다.

    데이터베이스에 쿼리가 내보내지고 모든 어트리뷰트가 현재 데이터베이스 값으로 새로 고쳐집니다.

    이는 [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드의 비동기 버전입니다. 모든 옵션에 관한 완전한 설명은 그 메서드를 참고하세요.

    더 보기

    [`Session.refresh()`](../session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") - refresh의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* reset() → None**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다.

    버전 2.0.22에 추가.

    더 보기

    [`Session.reset()`](../session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") - “reset”의 주 문서

    [닫기](../session_basics.md#session-closing) - [`AsyncSession.close()`](#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")와 [`AsyncSession.reset()`](#sqlalchemy.ext.asyncio.AsyncSession.reset "sqlalchemy.ext.asyncio.AsyncSession.reset")의 의미 체계에 관한 세부 사항.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* rollback() → None**
    진행 중인 현재 트랜잭션을 롤백합니다.

    더 보기

    [`Session.rollback()`](../session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") - “rollback”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* run_sync(*fn: ~typing.Callable[[~typing.Concatenate[~sqlalchemy.orm.session.Session, ~_P]], ~sqlalchemy.ext.asyncio.session._T], *arg: ~typing.~_P, kw: ~typing.~_P*) → _T**
    동기 스타일 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 첫 번째 인수로 전달하여 주어진 동기(즉 비동기가 아닌) 콜러블을 호출합니다.

    이 메서드는 전통적인 동기 SQLAlchemy 함수를 asyncio 애플리케이션의 컨텍스트 안에서 실행할 수 있게 합니다.

    예를 들면 다음과 같습니다:

    ```python
    def some_business_method(session: Session, param: str) -> str:
        """A synchronous function that does not require awaiting

        :param session: a SQLAlchemy Session, used synchronously

        :return: an optional return value is supported

        """
        session.add(MyObject(param=param))
        session.flush()
        return "success"

    async def do_something_async(async_engine: AsyncEngine) -> None:
        """an async function that uses awaiting"""

        with AsyncSession(async_engine) as async_session:
            # run some_business_method() with a sync-style
            # Session, proxied into an awaitable
            return_code = await async_session.run_sync(
                some_business_method, param="param1"
            )
            print(return_code)
    ```

    이 메서드는 특별히 계측된 greenlet에서 주어진 콜러블을 실행하여 데이터베이스 연결까지 asyncio 이벤트 루프를 유지합니다.

    팁

    제공된 콜러블은 asyncio 이벤트 루프 안에서 인라인으로 호출되며, 전통적인 IO 호출에서 블로킹됩니다. 이 콜러블 안의 IO는 greenlet 컨텍스트에 제대로 맞춰지는 SQLAlchemy의 asyncio 데이터베이스 API만 호출해야 합니다.

    더 보기

    [`AsyncAttrs`](#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs") - 어트리뷰트별로 비슷한 기능을 더 간결하게 제공하는 ORM 매핑 클래스용 믹스인

    [`AsyncConnection.run_sync()`](#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync")

    [asyncio에서 동기 메서드와 함수 실행하기](#session-run-sync)

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* scalar(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → Any**
    문을 실행하고 스칼라 결과를 반환합니다.

    더 보기

    [`Session.scalar()`](../session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar") - scalar의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [ScalarResult](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    문을 실행하고 스칼라 결과를 반환합니다.

    **반환:**
      [`ScalarResult`](../../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체입니다

    버전 1.4.24에 추가: [`AsyncSession.scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.scalars "sqlalchemy.ext.asyncio.AsyncSession.scalars")를 추가했습니다

    버전 1.4.26에 추가: [`async_scoped_session.scalars()`](#sqlalchemy.ext.asyncio.async_scoped_session.scalars "sqlalchemy.ext.asyncio.async_scoped_session.scalars")를 추가했습니다

    더 보기

    [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") - scalars의 주 문서

    [`AsyncSession.stream_scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.stream_scalars "sqlalchemy.ext.asyncio.AsyncSession.stream_scalars") - 스트리밍 버전

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* stream(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [AsyncResult](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")[Unpack[TupleAny]]**
    문을 실행하고 스트리밍 [`AsyncResult`](#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 반환합니다.

  ***method* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)*async* stream_scalars(*statement: [Executable](../../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [AsyncScalarResult](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult")[Any]**
    문을 실행하고 스칼라 결과의 스트림을 반환합니다.

    **반환:**
      [`AsyncScalarResult`](#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 객체입니다

    버전 1.4.24에 추가.

    더 보기

    [`Session.scalars()`](../session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") - scalars의 주 문서

    [`AsyncSession.scalars()`](#sqlalchemy.ext.asyncio.AsyncSession.scalars "sqlalchemy.ext.asyncio.AsyncSession.scalars") - 스트리밍이 아닌 버전

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)sync_session*: [Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")***
    이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 요청을 프록시하는 기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 참조입니다.

    이 인스턴스는 이벤트 대상으로 사용할 수 있습니다.

    더 보기

    [asyncio 확장에서 이벤트 사용하기](#asyncio-events)

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSession.`](#sqlalchemy.ext.asyncio.AsyncSession)sync_session_class*: Type[[Session](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")]***
    특정 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에 기반 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 제공하는 클래스 또는 콜러블입니다.

    클래스 수준에서 이 어트리뷰트는 [`AsyncSession.sync_session_class`](#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession") 매개변수의 기본값입니다. [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 사용자 정의 서브클래스는 이를 재정의할 수 있습니다.

    인스턴스 수준에서 이 어트리뷰트는 이 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 인스턴스에 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스를 제공하는 데 사용된 현재 클래스 또는 콜러블을 나타냅니다.

    버전 1.4.24에 추가.

***class* sqlalchemy.ext.asyncio.AsyncSessionTransaction**
  *상속 원본*: `sqlalchemy.ext.asyncio.base.ReversibleProxy`, `sqlalchemy.ext.asyncio.base.StartableContext`

  ORM [`SessionTransaction`](../session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체의 래퍼입니다.

  이 객체는 [`AsyncSession.begin()`](#sqlalchemy.ext.asyncio.AsyncSession.begin "sqlalchemy.ext.asyncio.AsyncSession.begin")에 대해 트랜잭션을 보유하는 객체를 반환할 수 있도록 제공됩니다.

  이 객체는 [`AsyncSessionTransaction.commit()`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.commit "sqlalchemy.ext.asyncio.AsyncSessionTransaction.commit")과 [`AsyncSessionTransaction.rollback()`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.rollback "sqlalchemy.ext.asyncio.AsyncSessionTransaction.rollback")에 대한 명시적 호출과, 비동기 컨텍스트 관리자로의 사용을 모두 지원합니다.

  버전 1.4에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [bound_connection](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.bound_connection)() | 주어진 바인드 키에 대해 이 트랜잭션이 이미 획득한 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 반환합니다. |
  | [commit](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.commit)() | 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 커밋합니다. |
  | [connections](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.connections) | 이 트랜잭션이 이미 획득한 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체들입니다. |
  | [rollback](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.rollback)() | 이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 롤백합니다. |

  ***method* [`sqlalchemy.ext.asyncio.AsyncSessionTransaction.`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction)bound_connection(*bindkey: _EntityBindKey[Any] | None = None*, *, *bind: _AsyncSessionBind | None = None*, *kw: Any*) → [AsyncConnection](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")**
    주어진 바인드 키에 대해 이 트랜잭션이 이미 획득한 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 반환합니다.

    이는 [`SessionTransaction.bound_connection()`](../session_api.md#sqlalchemy.orm.SessionTransaction.bound_connection "sqlalchemy.orm.SessionTransaction.bound_connection")에 대응하는 asyncio용 메서드입니다. [`AsyncSessionTransaction.bound_connection.bind`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction.bound_connection.params.bind "sqlalchemy.ext.asyncio.AsyncSessionTransaction.bound_connection")는 asyncio 객체로 주어지며 들어올 때 변환됩니다.

    참고

    세이브포인트는 자신이 직접 사용한 연결만 반환할 수 있습니다. 세이브포인트가 활성 상태인 동안에도 외부 트랜잭션의 연결을 조회하려면 [`AsyncSession.get_nested_transaction()`](#sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction")이 아니라 [`AsyncSession.get_transaction()`](#sqlalchemy.ext.asyncio.AsyncSession.get_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_transaction")을 사용하세요:

    ```python
    root = async_session.get_transaction()
    connection = root.bound_connection(bindkey)
    ```

    버전 2.1.7에 추가.

    더 보기

    [`SessionTransaction.bound_connection()`](../session_api.md#sqlalchemy.orm.SessionTransaction.bound_connection "sqlalchemy.orm.SessionTransaction.bound_connection") - “bound_connection”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSessionTransaction.`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction)*async* commit() → None**
    이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 커밋합니다.

  ***attribute* [`sqlalchemy.ext.asyncio.AsyncSessionTransaction.`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction)connections**
    이 트랜잭션이 이미 획득한 [`AsyncConnection`](#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체들입니다.

    이는 [`SessionTransaction.connections`](../session_api.md#sqlalchemy.orm.SessionTransaction.connections "sqlalchemy.orm.SessionTransaction.connections")에 대응하는 asyncio용 어트리뷰트입니다.

    참고

    세이브포인트는 자신이 직접 사용한 연결만 보유합니다. 세이브포인트가 활성 상태인 동안에도 외부 트랜잭션의 모든 연결을 얻으려면 [`AsyncSession.get_nested_transaction()`](#sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction")이 아니라 [`AsyncSession.get_transaction()`](#sqlalchemy.ext.asyncio.AsyncSession.get_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_transaction")을 사용하세요:

    ```python
    root = async_session.get_transaction()
    connections = root.connections
    ```

    버전 2.1.7에 추가.

    더 보기

    [`SessionTransaction.connections`](../session_api.md#sqlalchemy.orm.SessionTransaction.connections "sqlalchemy.orm.SessionTransaction.connections") - “connections”의 주 문서

  ***method* [`sqlalchemy.ext.asyncio.AsyncSessionTransaction.`](#sqlalchemy.ext.asyncio.AsyncSessionTransaction)*async* rollback() → None**
    이 [`AsyncTransaction`](#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 롤백합니다.

***class* sqlalchemy.ext.asyncio.exc.AsyncBindNotFound**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  바인드에 [`AsyncSession`](#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 아는 asyncio 대응물이 없습니다.

  버전 2.1에 추가.
