<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/orm_data_manipulation.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [데이터로 작업하기](data.md) | 다음: [ORM 관련 객체로 작업하기](orm_related_objects.md)

# ORM을 사용한 데이터 조작

앞 섹션 [데이터로 작업하기](data.md#tutorial-working-with-data)에서는 주요 SQL 문 구성 요소 전반에 연속성을 주기 위해 Core 관점의 SQL 표현식 언어에 초점을 맞추었습니다. 이 섹션에서는 이어서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 수명 주기와 이러한 구성 요소와의 상호작용 방식을 설명합니다.

**먼저 읽어야 할 섹션** - 튜토리얼에서 ORM에 초점을 맞춘 부분은 이 문서의 이전 ORM 중심 섹션을 바탕으로 합니다.

- [ORM Session으로 실행하기](dbapi_transactions.md#tutorial-executing-orm-session) - ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만드는 방법을 소개합니다.
- [ORM 선언적 형식으로 테이블 메타데이터 정의하기](metadata.md#tutorial-orm-table-metadata) - `User` 엔티티와 `Address` 엔티티의 ORM 매핑을 설정한 섹션입니다.
- [ORM 엔티티와 열 선택하기](data_select.md#tutorial-selecting-orm-entities) - `User` 같은 엔티티에 대해 SELECT 문을 실행하는 몇 가지 예입니다.

## ORM 작업 단위 패턴으로 행 삽입하기

ORM을 사용할 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 만들고 이를 진행 중인 트랜잭션 안에서 INSERT 문으로 내보내는 일을 맡습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 이를 지시하는 방법은 객체 항목을 **추가**하는 것입니다. 그러면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 **플러시(flush)**라는 과정을 통해 필요할 때 이 새 항목이 데이터베이스로 내보내지도록 합니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 객체를 영속화하는 데 사용하는 전체 과정을 [작업 단위](../glossary.md#term-unit-of-work) 패턴이라고 합니다.

### 클래스의 인스턴스는 행을 나타냅니다

앞의 예에서는 추가하려는 데이터를 Python 딕셔너리로 나타내어 INSERT를 내보냈지만, ORM에서는 앞의 [ORM 선언적 형식으로 테이블 메타데이터 정의하기](metadata.md#tutorial-orm-table-metadata)에서 정의한 사용자 정의 Python 클래스를 직접 사용합니다. 클래스 수준에서 `User` 클래스와 `Address` 클래스는 해당 데이터베이스 테이블의 모습을 정의하는 장소였습니다. 이 클래스들은 트랜잭션 안에서 행을 만들고 조작하는 데 사용하는 확장 가능한 데이터 객체 역할도 합니다. 아래에서는 INSERT될 잠재적인 데이터베이스 행을 각각 나타내는 두 개의 `User` 객체를 만듭니다:

```python
>>> squidward = User(name="squidward", fullname="Squidward Tentacles")
>>> krabs = User(name="ehkrabs", fullname="Eugene H. Krabs")
```

생성자에서 매핑된 열의 이름을 키워드 인수로 사용하여 이 객체를 구성할 수 있습니다. `User` 클래스에는 ORM 매핑이 자동으로 생성해 제공한 `__init__()` 생성자가 있어, 생성자에서 열 이름을 키로 사용해 각 객체를 만들 수 있기 때문입니다.

Core의 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 예제와 마찬가지로 기본 키(즉 `id` 열의 항목)는 포함하지 않았습니다. 데이터베이스(여기서는 SQLite)의 자동 증가 기본 키 기능을 활용하려 하기 때문이며, ORM은 이 기능과도 통합됩니다. 위 객체의 `id` 어트리뷰트 값을 보면 `None`으로 표시됩니다:

```python
>>> squidward
User(id=None, name='squidward', fullname='Squidward Tentacles')
```

`None` 값은 어트리뷰트에 아직 값이 없음을 나타내기 위해 SQLAlchemy가 제공합니다. SQLAlchemy에 매핑된 어트리뷰트는 값이 할당되지 않은 새 객체를 다룰 때 Python에서 항상 값을 반환하며, 값이 없더라도 `AttributeError`를 일으키지 않습니다.

현재 위의 두 객체는 [일시적(transient)](../glossary.md#term-transient) 상태라고 합니다. 어떤 데이터베이스 상태와도 연관되지 않았으며, INSERT 문을 생성할 수 있는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와도 아직 연관되지 않은 상태입니다.

### Session에 객체 추가하기

추가 과정을 단계별로 보여 주기 위해 컨텍스트 관리자를 사용하지 않고 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들겠습니다(따라서 나중에 반드시 닫아야 합니다!):

```python
>>> session = Session(engine)
```

그런 다음 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드로 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다. 이 메서드를 호출하면 객체는 [대기(pending)](../glossary.md#term-pending) 상태가 되며 아직 삽입되지는 않았습니다:

```python
>>> session.add(squidward)
>>> session.add(krabs)
```

대기 중인 객체가 있으면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.new`](../orm/session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new")라는 컬렉션에서 이 상태를 볼 수 있습니다:

```python
>>> session.new
IdentitySet([User(id=None, name='squidward', fullname='Squidward Tentacles'), User(id=None, name='ehkrabs', fullname='Eugene H. Krabs')])
```

위의 뷰는 `IdentitySet`이라는 컬렉션을 사용합니다. 이는 본질적으로 모든 경우에 객체 동일성을 기준으로 해시하는(즉 Python `hash()` 함수가 아니라 Python 내장 `id()` 함수를 사용하는) Python 집합입니다.

### 플러시

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [작업 단위](../glossary.md#term-unit-of-work)라는 패턴을 사용합니다. 이는 일반적으로 변경 사항을 하나씩 모으되, 필요할 때까지 실제로 데이터베이스에 전달하지 않는다는 뜻입니다. 이렇게 하면 주어진 대기 중인 변경 사항 집합을 바탕으로 트랜잭션에서 SQL DML을 어떻게 내보낼지 더 잘 결정할 수 있습니다. 현재의 변경 사항 집합을 내보내기 위해 데이터베이스에 SQL을 실행하는 과정을 **플러시**라고 합니다.

[`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 메서드를 호출하여 플러시 과정을 직접 보여 줄 수 있습니다.

```pycon+sql
>>> session.flush()
BEGIN (implicit)
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[... (insertmanyvalues) 1/2 (ordered; batch not supported)] ('squidward', 'Squidward Tentacles')
INSERT INTO user_account (name, fullname) VALUES (?, ?) RETURNING id
[insertmanyvalues 2/2 (ordered; batch not supported)] ('ehkrabs', 'Eugene H. Krabs')
```

위에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 SQL을 내보내라는 요청을 처음 받았으므로 새 트랜잭션을 만들고 두 객체에 대한 적절한 INSERT 문을 내보냈습니다. 이제 트랜잭션은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit"), [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback"), [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드 중 하나를 호출할 때까지 **열린 상태로 유지됩니다**.

[`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")를 사용해 대기 중인 변경 사항을 현재 트랜잭션으로 직접 내보낼 수 있지만, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 나중에 살펴볼 **autoflush**라는 동작이 있으므로 보통은 필요하지 않습니다. [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출할 때마다 변경 사항이 플러시되기도 합니다.

### 자동 생성된 기본 키 어트리뷰트

행이 삽입되면 앞에서 만든 두 Python 객체는 [영속(persistent)](../glossary.md#term-persistent) 상태가 됩니다. 이 상태의 객체는 추가되거나 로드된 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 연관되며, 나중에 다룰 여러 가지 다른 동작을 제공합니다.

INSERT가 일어나면서 생긴 또 다른 효과는 ORM이 각 새 객체의 새 기본 키 식별자를 가져왔다는 것입니다. 내부적으로는 보통 앞에서 소개한 것과 같은 [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 접근자를 사용합니다. 이제 `squidward`와 `krabs` 객체에는 새 기본 키 식별자가 연관되어 있으며, `id` 어트리뷰트에 접근하여 볼 수 있습니다:

```python
>>> squidward.id
4
>>> krabs.id
5
```

팁

ORM은 [executemany](dbapi_transactions.md#tutorial-multiple-parameters)를 사용할 수도 있었는데 왜 두 개의 개별 INSERT 문을 내보냈을까요? 다음 섹션에서 보겠지만 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 객체를 플러시할 때 새로 삽입된 객체의 기본 키를 항상 알아야 합니다. SQLite의 자동 증가 같은 기능을 사용하면(다른 예로는 PostgreSQL의 IDENTITY나 SERIAL, 시퀀스 사용 등이 있습니다) [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 기능을 위해 보통 각 INSERT를 한 번에 한 행씩 내보내야 합니다. 기본 키 값을 미리 제공했다면 ORM이 작업을 더 잘 최적화할 수 있었을 것입니다. [psycopg2](../dialects/postgresql.md#postgresql-psycopg2) 같은 일부 데이터베이스 백엔드는 기본 키 값을 가져오면서도 한 번에 많은 행을 INSERT할 수 있습니다.

### 아이덴티티 맵에서 기본 키로 객체 얻기

객체의 기본 키 식별자는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 중요합니다. 이제 객체는 [아이덴티티 맵](../glossary.md#term-identity-map)이라는 기능을 통해 메모리에서 이 식별자에 연결되기 때문입니다. 아이덴티티 맵은 현재 메모리에 로드된 모든 객체를 기본 키 식별자에 연결하는 인메모리 저장소입니다. [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드로 위의 객체 중 하나를 가져와 보면 이를 확인할 수 있습니다. 이 메서드는 로컬에 있으면 아이덴티티 맵의 항목을 반환하고, 없으면 SELECT를 내보냅니다:

```python
>>> some_squidward = session.get(User, 4)
>>> some_squidward
User(id=4, name='squidward', fullname='Squidward Tentacles')
```

아이덴티티 맵에서 중요한 점은 특정 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 범위 안에서 특정 데이터베이스 식별자마다 특정 Python 객체의 **고유한 인스턴스**를 유지한다는 것입니다. `some_squidward`가 앞의 `squidward`와 **같은 객체**를 가리키는 것을 볼 수 있습니다:

```python
>>> some_squidward is squidward
True
```

아이덴티티 맵은 트랜잭션 안에서 복잡한 객체 집합을 조작할 때 상태가 서로 어긋나지 않게 해 주는 핵심 기능입니다.

### 커밋

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 동작 방식에 대해서는 이야기할 것이 훨씬 더 많으며 이후에 더 설명합니다. 지금은 ORM의 동작과 기능을 더 살펴보기 전에 행을 SELECT하는 방법을 익힐 수 있도록 트랜잭션을 커밋하겠습니다.

```pycon+sql
>>> session.commit()
COMMIT
```

위의 작업은 진행 중이던 트랜잭션을 커밋합니다. 지금까지 다룬 객체는 여전히 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 [연결된(attached)](../glossary.md#term-attached) 상태이며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 닫힐 때까지 이 상태로 남아 있습니다([Session 닫기](#tutorial-orm-closing)에서 소개합니다).

팁

중요한 점은 방금 작업한 객체의 어트리뷰트가 [만료되었다(expired)](../glossary.md#term-expired)는 것입니다. 즉 다음에 이 객체의 어트리뷰트에 접근하면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 새 트랜잭션을 시작하고 상태를 다시 로드합니다. 이 옵션은 성능상의 이유로, 또는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 닫은 후([분리된(detached)](../glossary.md#term-detached) 상태라고 합니다)에도 객체를 사용하려는 경우에 문제가 될 수 있습니다. 객체에 상태가 없고 그 상태를 로드할 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")도 없어서 “detached instance” 오류로 이어지기 때문입니다. 이 동작은 [`Session.expire_on_commit`](../orm/session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session")이라는 매개변수로 제어할 수 있습니다. 자세한 내용은 [Session 닫기](#tutorial-orm-closing)에 있습니다.

## 작업 단위 패턴으로 ORM 객체 업데이트하기

앞의 [UPDATE 문과 DELETE 문 사용하기](data_update.md#tutorial-core-update-delete) 섹션에서는 SQL UPDATE 문을 나타내는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 소개했습니다. ORM을 사용할 때 이 구성 요소를 사용하는 방법은 두 가지입니다. 주된 방법은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 [작업 단위](../glossary.md#term-unit-of-work) 과정의 일부로 자동으로 내보내는 것이며, 변경 사항이 있는 개별 객체에 대응하여 기본 키별로 UPDATE 문을 내보냅니다.

사용자 이름이 `sandy`인 `User` 객체를 트랜잭션으로 로드했다고 가정합니다([`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by") 메서드와 [`Result.scalar_one()`](../core/connections.md#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") 메서드도 함께 보여 줍니다).

```pycon+sql
>>> sandy = session.execute(select(User).filter_by(name="sandy")).scalar_one()
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('sandy',)
```

앞에서 언급했듯이 Python 객체 `sandy`는 데이터베이스의 행, 더 구체적으로는 **현재 트랜잭션을 기준으로** 기본 키 식별자가 `2`인 데이터베이스 행의 **프록시** 역할을 합니다:

```python
>>> sandy
User(id=2, name='sandy', fullname='Sandy Cheeks')
```

이 객체의 어트리뷰트를 변경하면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이 변경을 추적합니다:

```python
>>> sandy.fullname = "Sandy Squirrel"
```

객체는 [`Session.dirty`](../orm/session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty")라는 컬렉션에 나타나며, 이는 객체가 “더티(dirty)” 상태임을 뜻합니다:

```python
>>> sandy in session.dirty
True
```

다음에 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 플러시를 수행할 때 데이터베이스에서 이 값을 업데이트하는 UPDATE가 내보내집니다. 앞에서 언급했듯이 **autoflush**라는 동작을 통해 SELECT를 내보내기 전에 플러시가 자동으로 일어납니다. 이 행에서 `User.fullname` 열을 직접 쿼리하면 업데이트된 값을 돌려받습니다.

```pycon+sql
>>> sandy_fullname = session.execute(select(User.fullname).where(User.id == 2)).scalar_one()
UPDATE user_account SET fullname=? WHERE user_account.id = ?
[...] ('Sandy Squirrel', 2)
SELECT user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (2,)
>>> print(sandy_fullname)
Sandy Squirrel
```

위에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 단일 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 문의 실행을 요청한 것을 볼 수 있습니다. 그러나 실행된 SQL을 보면 UPDATE도 내보내졌는데, 이는 플러시 과정이 대기 중인 변경 사항을 내보낸 것입니다. `sandy` Python 객체는 이제 더 이상 더티 상태로 간주되지 않습니다:

```python
>>> sandy in session.dirty
False
```

그러나 아직 **트랜잭션 안에 있으며**, 변경 사항이 데이터베이스의 영구 저장소에 반영되지 않았다는 점에 유의하세요. Sandy의 성은 사실 “Squirrel”이 아니라 “Cheeks”이므로 나중에 트랜잭션을 롤백할 때 이 실수를 바로잡겠습니다. 하지만 먼저 데이터를 좀 더 변경해 보겠습니다.

더 보기

[플러시](../orm/session_basics.md#session-flushing) - 플러시 과정의 세부 사항과 [`Session.autoflush`](../orm/session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session") 설정에 관한 정보를 설명합니다.

## 작업 단위 패턴으로 ORM 객체 삭제하기

기본적인 영속화 작업을 마무리하기 위해, [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드를 사용하여 [작업 단위](../glossary.md#term-unit-of-work) 과정 안에서 개별 ORM 객체를 삭제 대상으로 표시할 수 있습니다. 데이터베이스에서 `patrick`을 로드해 보겠습니다.

```pycon+sql
>>> patrick = session.get(User, 3)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (3,)
```

다른 작업과 마찬가지로 `patrick`을 삭제 대상으로 표시해도 플러시가 진행될 때까지는 실제로 아무 일도 일어나지 않습니다:

```python
>>> session.delete(patrick)
```

현재 ORM의 동작은 플러시가 진행될 때까지 `patrick`이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 남아 있는 것이며, 앞에서 언급했듯이 쿼리를 내보내면 플러시가 일어납니다.

```pycon+sql
>>> session.execute(select(User).where(User.name == "patrick")).first()
SELECT address.id, address.email_address, address.user_id
FROM address
WHERE ? = address.user_id
[...] (3,)
DELETE FROM user_account WHERE user_account.id = ?
[...] (3,)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('patrick',)
```

위에서 요청한 SELECT에 앞서 DELETE가 실행되었으며, 이는 `patrick`에 대해 대기 중이던 삭제가 진행되었음을 나타냅니다. `address` 테이블에 대한 `SELECT`도 있었는데, 이는 ORM이 대상 행과 관련될 수 있는 행을 이 테이블에서 찾았기 때문입니다. 이 동작은 [캐스케이드](../glossary.md#term-cascade)라고 하는 동작의 일부이며, 데이터베이스가 `address`의 관련 행을 자동으로 처리하게 하여 더 효율적으로 동작하도록 조정할 수 있습니다. 이에 대한 모든 세부 사항은 [delete](../orm/cascades.md#cascade-delete) 섹션에 있습니다.

더 보기

[delete](../orm/cascades.md#cascade-delete) - 다른 테이블의 관련 행을 처리하는 방식의 관점에서 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")의 동작을 조정하는 방법을 설명합니다.

또한 이제 삭제 중인 `patrick` 객체 인스턴스는 포함 여부 검사에서 볼 수 있듯이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에서 더 이상 영속 상태로 간주되지 않습니다:

```python
>>> patrick in session
False
```

그러나 `sandy` 객체에 적용한 UPDATE와 마찬가지로, 여기서 수행한 모든 변경은 진행 중인 트랜잭션에 국한되며 커밋하지 않으면 영구적으로 반영되지 않습니다. 지금은 트랜잭션을 롤백하는 것이 사실 더 흥미로우므로 다음 섹션에서 그렇게 하겠습니다.

## 대량 / 여러 행 INSERT, upsert, UPDATE, DELETE

이 섹션에서 설명한 [작업 단위](../glossary.md#term-unit-of-work) 기법은 [DML](../glossary.md#term-DML), 즉 INSERT/UPDATE/DELETE 문을 Python 객체 메커니즘과 통합하기 위한 것이며, 서로 연관된 객체의 복잡한 그래프가 관련되는 경우가 많습니다. [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")로 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하면, 객체의 어트리뷰트가 생성되고 수정됨에 따라 작업 단위 과정이 INSERT/UPDATE/DELETE를 대신 투명하게 내보냅니다.

그러나 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 ORM으로 영속화된 객체를 전달받지 않고 INSERT, UPDATE, DELETE 문을 직접 내보내는 명령을 처리하는 기능도 있습니다. 이때는 INSERT, UPDATE 또는 upsert할 값의 리스트를 전달하거나, 한 번에 많은 행과 일치하는 UPDATE 또는 DELETE 문을 호출할 수 있도록 WHERE 기준을 전달합니다. 이 사용 방식은 매핑된 객체를 구성하고 조작할 필요 없이 많은 수의 행에 영향을 주어야 할 때 특히 중요합니다. 대규모 대량 삽입처럼 단순하고 성능이 중요한 작업에서는 객체를 다루는 것이 번거롭고 불필요할 수 있기 때문입니다.

ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 대량 / 여러 행 기능은 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 직접 사용하며, 그 사용법은 SQLAlchemy Core에서 사용하는 방법(이 튜토리얼의 [INSERT 문 사용하기](data_insert.md#tutorial-core-insert)와 [UPDATE 문과 DELETE 문 사용하기](data_update.md#tutorial-core-update-delete)에서 처음 소개했습니다)과 비슷합니다. 이러한 구성 요소를 일반 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 대신 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 함께 사용하면 구성, 실행, 결과 처리가 ORM과 완전히 통합됩니다.

이러한 기능의 배경 설명과 사용 예는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](../orm/queryguide/dml.md#orm-expression-update-delete) 섹션을 참고하세요.

더 보기

[ORM을 사용하는 INSERT, UPDATE, DELETE 문](../orm/queryguide/dml.md#orm-expression-update-delete) - [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)의 섹션

## 롤백

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 예상대로 진행 중인 SQL 연결에 ROLLBACK을 내보내는 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 있습니다. 그러나 이 메서드는 현재 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 객체, 앞의 예에서는 Python 객체 `sandy`에도 영향을 줍니다. `sandy` 객체의 `.fullname`을 `"Sandy Squirrel"`로 변경했지만 이 변경을 롤백하려 합니다. [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 호출하면 트랜잭션이 롤백될 뿐 아니라 현재 이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 모든 객체가 **만료**됩니다. 그 결과 객체는 다음에 접근할 때 [지연 로딩](../glossary.md#term-lazy-loading)이라는 과정을 통해 스스로를 새로 고칩니다.

```pycon+sql
>>> session.rollback()
ROLLBACK
```

“만료” 과정을 더 자세히 보기 위해, Python 객체 `sandy`의 Python `__dict__` 안에 특수한 SQLAlchemy 내부 상태 객체 외에는 상태가 남아 있지 않음을 확인할 수 있습니다:

```python
>>> sandy.__dict__
{'_sa_instance_state': <sqlalchemy.orm.state.InstanceState object at 0x...>}
```

이것이 “[만료(expired)](../glossary.md#term-expired)” 상태입니다. 어트리뷰트에 다시 접근하면 새 트랜잭션이 자동으로 시작되고 `sandy`가 현재 데이터베이스 행으로 새로 고쳐집니다.

```pycon+sql
>>> sandy.fullname
BEGIN (implicit)
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.id = ?
[...] (2,)
'Sandy Cheeks'
```

이제 전체 데이터베이스 행이 `sandy` 객체의 `__dict__`에도 채워진 것을 볼 수 있습니다:

```python
>>> sandy.__dict__
{'_sa_instance_state': <sqlalchemy.orm.state.InstanceState object at 0x...>,
 'id': 2, 'name': 'sandy', 'fullname': 'Sandy Cheeks'}
```

삭제된 객체의 경우, 앞에서 `patrick`이 더 이상 세션에 없다고 했는데 그 객체의 식별자도 복원됩니다:

```python
>>> patrick in session
True
```

물론 데이터베이스의 데이터도 다시 존재합니다.

```pycon+sql
>>> session.execute(select(User).where(User.name == "patrick")).scalar_one() is patrick
SELECT user_account.id, user_account.name, user_account.fullname
FROM user_account
WHERE user_account.name = ?
[...] ('patrick',)
True
```

## Session 닫기

위의 섹션에서는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 Python 컨텍스트 관리자 밖에서 사용했습니다. 즉 `with` 문을 사용하지 않았습니다. 그래도 괜찮지만, 이런 방식으로 작업한다면 사용을 마친 후 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 명시적으로 닫는 것이 가장 좋습니다.

```pycon+sql
>>> session.close()
ROLLBACK
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 닫으면 다음과 같은 일이 이루어지며, 컨텍스트 관리자에서 사용할 때도 마찬가지입니다.

- 진행 중이던 트랜잭션을 취소(예: 롤백)하고, 모든 연결 리소스를 연결 풀로 [반환합니다](../glossary.md#term-releases).

  즉 세션을 사용해 읽기 전용 작업을 수행한 다음 닫을 때는, 트랜잭션이 롤백되도록 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")을 명시적으로 호출할 필요가 없습니다. 연결 풀이 이를 처리합니다.
- [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 모든 객체를 **제거(expunge)**합니다.

  즉 `sandy`, `patrick`, `squidward`처럼 이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 위해 로드한 모든 Python 객체는 이제 [분리된(detached)](../glossary.md#term-detached) 상태가 됩니다. 특히 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 등으로 아직 [만료된(expired)](../glossary.md#term-expired) 상태였던 객체는 이제 제대로 동작하지 않습니다. 현재 행의 상태를 담고 있지 않으며, 새로 고칠 데이터베이스 트랜잭션과도 더 이상 연관되어 있지 않기 때문입니다:

  ```python
  # note that 'squidward.name' was just expired previously, so its value is unloaded
  >>> squidward.name
  Traceback (most recent call last):
    ...
  sqlalchemy.orm.exc.DetachedInstanceError: Instance <User at 0x...> is not bound to a Session; attribute refresh operation cannot proceed
  ```

  분리된 객체는 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드를 사용해 같은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 다시 연관시킬 수 있으며, 그러면 특정 데이터베이스 행과의 관계가 다시 확립됩니다.

  ```pycon+sql
  >>> session.add(squidward)
  >>> squidward.name
  BEGIN (implicit)
  SELECT user_account.id, user_account.name, user_account.fullname
  FROM user_account
  WHERE user_account.id = ?
  [...] (4,)
  'squidward'
  ```

  팁

  가능하면 분리된 상태의 객체를 사용하지 않도록 하세요. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 닫을 때는 이전에 연결된 모든 객체에 대한 참조도 정리하세요. 분리된 객체가 필요한 경우, 대표적으로 뷰를 렌더링하기 전에 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 닫는 웹 애플리케이션에서 방금 커밋한 객체를 바로 표시해야 하는 경우에는 [`Session.expire_on_commit`](../orm/session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 플래그를 `False`로 설정하세요.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [ORM 관련 객체로 작업하기](orm_related_objects.md)
