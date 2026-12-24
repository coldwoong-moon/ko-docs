<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/sessions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 세션 / 쿼리

- [Session으로 데이터를 다시 로드하고 있는데 다른 곳에서 커밋한 변경 사항이 보이지 않습니다](#i-m-re-loading-data-with-my-session-but-it-isn-t-seeing-changes-that-i-committed-elsewhere)
- [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](#this-session-s-transaction-has-been-rolled-back-due-to-a-previous-exception-during-flush-or-similar)

  - [그런데 flush()는 왜 ROLLBACK을 실행하려고 고집하나요?](#but-why-does-flush-insist-on-issuing-a-rollback)
  - [그런데 자동으로 한 번 호출되는 ROLLBACK으로는 왜 충분하지 않나요? 왜 다시 ROLLBACK해야 하나요?](#but-why-isn-t-the-one-automatic-call-to-rollback-enough-why-must-i-rollback-again)
- [모든 쿼리에 항상 특정 필터를 추가하는 Query를 만들려면 어떻게 하나요?](#how-do-i-make-a-query-that-always-adds-a-certain-filter-to-every-query)
- [Query가 query.count()가 알려 주는 것과 같은 수의 객체를 반환하지 않는 이유는 무엇인가요?](#my-query-does-not-return-the-same-number-of-objects-as-query-count-tells-me-why)
- [외부 조인에 대한 매핑을 만들었는데, 쿼리가 행을 반환하지만 객체는 반환되지 않습니다. 왜 그런가요?](#i-ve-created-a-mapping-against-an-outer-join-and-while-the-query-returns-rows-no-objects-are-returned-why-not)
- [`joinedload()`나 `lazy=False`를 사용하여 JOIN/OUTER JOIN을 만들고 있는데, ((OUTER) JOIN에 의존하는) WHERE, ORDER BY, LIMIT 등을 추가하려고 하면 SQLAlchemy가 올바른 쿼리를 구성하지 않습니다](#i-m-using-joinedload-or-lazy-false-to-create-a-join-outer-join-and-sqlalchemy-is-not-constructing-the-correct-query-when-i-try-to-add-a-where-order-by-limit-etc-which-relies-upon-the-outer-join)
- [Query에는 왜 `__len__()`이 없나요?](#query-has-no-len-why-not)
- [ORM 쿼리에서 텍스트 SQL을 사용하려면 어떻게 하나요?](#how-do-i-use-textual-sql-with-orm-queries)
- [`Session.delete(myobject)`를 호출했는데 부모 컬렉션에서 제거되지 않습니다!](#i-m-calling-session-delete-myobject-and-it-isn-t-removed-from-the-parent-collection)
- [객체를 로드할 때 `__init__()`이 호출되지 않는 이유는 무엇인가요?](#why-isn-t-my-init-called-when-i-load-objects)
- [SA의 ORM에서 ON DELETE CASCADE를 사용하려면 어떻게 하나요?](#how-do-i-use-on-delete-cascade-with-sa-s-orm)
- [인스턴스의 “foo_id” 어트리뷰트를 “7”로 설정했는데 “foo” 어트리뷰트가 여전히 `None`입니다. id가 #7인 Foo를 로드했어야 하지 않나요?](#i-set-the-foo-id-attribute-on-my-instance-to-7-but-the-foo-attribute-is-still-none-shouldn-t-it-have-loaded-foo-with-id-7)
- [주어진 객체와 관련된 모든 객체를 순회하려면 어떻게 하나요?](#how-do-i-walk-all-objects-that-are-related-to-a-given-object)
- [키워드에 대해 쿼리하고 그 키워드가 있는 행에 대한 참조를 얻지 않고도, 자동으로 고유한 키워드(또는 다른 종류의 객체)만 갖게 하는 방법이 있나요?](#is-there-a-way-to-automagically-have-only-unique-keywords-or-other-kinds-of-objects-without-doing-a-query-for-the-keyword-and-getting-a-reference-to-the-row-containing-that-keyword)
- [post_update가 첫 번째 UPDATE 외에 추가로 UPDATE를 내보내는 이유는 무엇인가요?](#why-does-post-update-emit-update-in-addition-to-the-first-update)

## Session으로 데이터를 다시 로드하고 있는데 다른 곳에서 커밋한 변경 사항이 보이지 않습니다

이 동작에 관한 주된 문제는, 실제로는 그렇지 않더라도(그리고 보통은 그렇지 않습니다) 세션이 트랜잭션이 *직렬화 가능(serializable)* 격리 상태에 있는 것처럼 동작한다는 것입니다. 실질적으로 이는 세션이 트랜잭션의 범위 안에서 이미 읽은 데이터를 변경하지 않는다는 뜻입니다.

“격리 수준”이라는 용어가 익숙하지 않다면 먼저 다음 링크를 읽어야 합니다.

[격리 수준](https://en.wikipedia.org/wiki/Isolation_%28database_systems%29)

간단히 말해 직렬화 가능 격리 수준이란 일반적으로, 트랜잭션에서 일련의 행을 SELECT하면 그 SELECT를 다시 내보낼 때마다 *동일한 데이터*를 돌려받는다는 뜻입니다. 한 단계 낮은 격리 수준인 “반복 읽기(repeatable read)”에서는 새로 추가된 행이 보이고 (삭제된 행은 더 이상 보이지 않지만), *이미* 로드한 행에 대해서는 변경이 보이지 않습니다. “커밋된 읽기(read committed)” 같은 더 낮은 격리 수준에 있을 때에만 데이터 행의 값이 바뀌는 것을 볼 수 있게 됩니다.

SQLAlchemy ORM을 사용할 때 격리 수준을 제어하는 방법에 관한 정보는 [트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](../orm/session_transaction.md#session-transaction-isolation)을 참고하세요.

매우 단순화하면, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체는 완전히 격리된 트랜잭션을 기준으로 동작하며, 지시하지 않는 한 이미 읽은 매핑된 어트리뷰트를 덮어쓰지 않습니다. 진행 중인 트랜잭션에서 이미 로드한 데이터를 다시 읽으려는 사용 사례는 많은 경우 효과가 없는 *흔하지 않은* 사용 사례이므로, 표준이 아니라 예외로 간주됩니다. 이 예외 안에서 작업할 수 있도록, 진행 중인 트랜잭션의 문맥 안에서 특정 데이터를 다시 로드할 수 있게 하는 여러 메서드가 제공됩니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 관해 이야기할 때 “트랜잭션”이 무엇을 뜻하는지 이해하려면, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 트랜잭션 안에서만 동작하도록 의도되었다는 점을 알아야 합니다. 이에 관한 개요는 [트랜잭션 관리하기](../orm/session_transaction.md#unitofwork-transaction)에 있습니다.

격리 수준이 무엇인지 파악했고, 행을 다시 SELECT하면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 새 데이터가 보일 만큼 격리 수준이 충분히 낮게 설정되어 있다고 생각한다면, 새 데이터를 어떻게 볼 수 있을까요?

가장 흔한 것부터 덜 흔한 것까지 세 가지 방법이 있습니다.

1. [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출하여 단순히 트랜잭션을 끝내고, 다음에 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 접근할 때 새 트랜잭션을 시작합니다([`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 덜 사용되는 “자동 커밋” 모드에 있으면 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 호출도 있어야 한다는 점에 유의하세요). 애플리케이션과 사용 사례의 대다수는 **수명이 짧은 트랜잭션**이라는 모범 사례의 핵심인 이 패턴을 따르기 때문에, 다른 트랜잭션의 데이터를 “볼” 수 없는 것에 아무 문제가 없습니다. 이에 관한 몇 가지 생각은 [Session은 언제 생성하고, 언제 커밋하고, 언제 닫나요?](../orm/session_basics.md#session-faq-whentocreate)를 참고하세요.
2. 이미 읽은 행을 다시 읽도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 지시합니다. [`Session.expire_all()`](../orm/session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")이나 [`Session.expire()`](../orm/session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용하여 다음에 쿼리할 때 읽게 하거나, `refresh`를 사용하여 객체에서 즉시 읽게 합니다. 이에 관한 자세한 내용은 [새로 고침 / 만료](../orm/session_state_management.md#session-expire)를 참고하세요.
3. “populate existing”을 사용하여 행을 읽을 때 이미 로드된 객체를 확실히 덮어쓰도록 설정하고 전체 쿼리를 실행할 수 있습니다. 이는 [기존 객체 채우기(populate_existing)](../orm/queryguide/api.md#orm-queryguide-populate-existing)에서 설명하는 실행 옵션입니다.

그러나 기억하세요. **격리 수준이 반복 읽기 이상이면, 새 트랜잭션을 시작하지 않는 한 ORM은 행의 변경을 볼 수 없습니다**.

## “This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)

이는 [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")가 예외를 일으키고 트랜잭션을 롤백했지만, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이나 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 명시적으로 호출하지 않고 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가 명령을 호출할 때 발생하는 오류입니다.

이는 보통 [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")나 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")에서 예외를 잡고 예외를 제대로 처리하지 않는 애플리케이션에 해당합니다. 예를 들면 다음과 같습니다:

```python
from sqlalchemy import create_engine, Column, Integer
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base(create_engine("sqlite://"))

class Foo(Base):
    __tablename__ = "foo"
    id = Column(Integer, primary_key=True)

Base.metadata.create_all()

session = sessionmaker()()

# constraint violation
session.add_all([Foo(id=1), Foo(id=1)])

try:
    session.commit()
except:
    # ignore error
    pass

# continue using session without rolling back
session.commit()
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 사용은 다음과 비슷한 구조에 맞아야 합니다:

```python
try:
    # <use session>
    session.commit()
except:
    session.rollback()
    raise
finally:
    session.close()  # optional, depends on use case
```

플러시 외에도 많은 것이 try/except 안에서 실패를 일으킬 수 있습니다. 애플리케이션은 ORM 중심 과정에 어떤 “틀” 시스템이 적용되도록 하여, 연결 리소스와 트랜잭션 리소스에 명확한 경계가 있고 실패 조건이 발생하면 트랜잭션을 명시적으로 롤백할 수 있게 해야 합니다.

이는 애플리케이션 전체에 try/except 블록이 있어야 한다는 뜻이 아닙니다. 그것은 확장 가능한 아키텍처가 아닐 것입니다. 대신 전형적인 방식은 ORM 중심의 메서드와 함수를 처음 호출할 때, 맨 위에서 함수를 호출하는 과정이 일련의 작업이 성공적으로 완료되면 트랜잭션을 커밋하고, 실패한 플러시를 포함하여 어떤 이유로든 작업이 실패하면 트랜잭션을 롤백하는 블록 안에 있게 하는 것입니다. 함수 데코레이터나 컨텍스트 관리자를 사용하여 비슷한 결과를 얻는 방식도 있습니다. 어떤 방식을 취할지는 작성하는 애플리케이션의 종류에 크게 달려 있습니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 사용을 구성하는 방법에 관한 자세한 설명은 [Session은 언제 생성하고, 언제 커밋하고, 언제 닫나요?](../orm/session_basics.md#session-faq-whentocreate)를 참고하세요.

### 그런데 flush()는 왜 ROLLBACK을 실행하려고 고집하나요?

[`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")가 부분적으로 완료한 다음 롤백하지 않을 수 있다면 좋겠지만, 이는 현재 기능을 넘어서는 것입니다. 언제든 중단할 수 있고 데이터베이스에 플러시된 것과 정확히 일관되도록 내부 장부 관리를 수정해야 하기 때문입니다. 이론적으로는 가능하지만, 많은 데이터베이스 작업이 어떤 경우든 ROLLBACK을 요구한다는 사실 때문에 이 개선의 유용성은 크게 줄어듭니다. 특히 Postgres에는 한번 실패하면 트랜잭션을 계속할 수 없는 작업이 있습니다.

```text
test=> create table foo(id integer primary key);
NOTICE:  CREATE TABLE / PRIMARY KEY will create implicit index "foo_pkey" for table "foo"
CREATE TABLE
test=> begin;
BEGIN
test=> insert into foo values(1);
INSERT 0 1
test=> commit;
COMMIT
test=> begin;
BEGIN
test=> insert into foo values(1);
ERROR:  duplicate key value violates unique constraint "foo_pkey"
test=> insert into foo values(2);
ERROR:  current transaction is aborted, commands ignored until end of transaction block
```

SQLAlchemy가 두 문제를 모두 해결하기 위해 제공하는 것은 [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 통한 SAVEPOINT 지원입니다. [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 사용하면 잠재적으로 실패할 수 있는 작업을 트랜잭션 안에서 틀로 묶은 다음, 둘러싼 트랜잭션을 유지하면서 실패 이전 지점으로 “롤백”할 수 있습니다.

### 그런데 자동으로 한 번 호출되는 ROLLBACK으로는 왜 충분하지 않나요? 왜 다시 ROLLBACK해야 하나요?

flush()가 일으키는 롤백은 완전한 트랜잭션 블록의 끝이 아닙니다. 진행 중인 데이터베이스 트랜잭션은 끝내지만, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 관점에서는 이제 비활성 상태인 트랜잭션이 여전히 있습니다.

다음과 같은 블록이 있다고 합시다:

```python
sess = Session()  # begins a logical transaction
try:
    sess.flush()

    sess.commit()
except:
    sess.rollback()
```

위에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 처음 만들면, “자동 커밋 모드”를 사용하지 않는다고 가정할 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 논리적 트랜잭션이 설정됩니다. 이 트랜잭션은 SQL 문이 호출될 때까지 실제로 데이터베이스 리소스를 사용하지 않는다는 점에서 “논리적”이며, SQL 문이 호출되는 시점에 연결 수준 및 DBAPI 수준 트랜잭션이 시작됩니다. 그러나 데이터베이스 수준 트랜잭션이 그 상태의 일부인지와 관계없이, 논리적 트랜잭션은 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit"), [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback"), [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 중 하나를 사용하여 끝날 때까지 그대로 유지됩니다.

위의 `flush()`가 실패할 때 코드는 여전히 try/commit/except/rollback 블록이 틀로 묶은 트랜잭션 안에 있습니다. `flush()`가 논리적 트랜잭션을 완전히 롤백한다면, 이후 `except:` 블록에 도달했을 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 완전히 새로운 트랜잭션에서 새 SQL을 내보낼 준비가 된 깨끗한 상태가 되고, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 호출은 순서에 맞지 않게 됩니다. 특히 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이 시점까지 새 트랜잭션을 시작했을 것이고, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")은 이 새 트랜잭션에 잘못 작용하게 됩니다. 일반적인 사용법에서 롤백이 곧 일어나야 하는 이 위치에서 새 트랜잭션으로 SQL 작업이 진행되도록 허용하는 대신, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 명시적인 롤백이 실제로 일어날 때까지 계속하기를 거부합니다.

다시 말해 호출하는 코드는 현재 트랜잭션 블록에 대응하도록 **항상** [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit"), [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback"), [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 중 하나를 호출할 것으로 예상합니다. `flush()`는 위 코드의 동작이 예측 가능하고 일관되도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 이 트랜잭션 블록 안에 유지합니다.

## 모든 쿼리에 항상 특정 필터를 추가하는 Query를 만들려면 어떻게 하나요?

[FilteredQuery](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/FilteredQuery)의 레시피를 참고하세요.

## Query가 query.count()가 알려 주는 것과 같은 수의 객체를 반환하지 않는 이유는 무엇인가요?

ORM 매핑된 객체의 목록을 반환하도록 요청하면 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 **기본 키를 바탕으로 객체의 중복을 제거합니다**. 즉 예를 들어 [ORM 선언적 형식으로 테이블 메타데이터 정의하기](../tutorial/metadata.md#tutorial-orm-table-metadata)에서 설명한 `User` 매핑을 사용하고 다음과 같은 SQL 쿼리가 있다고 합시다:

```python
q = session.query(User).outerjoin(User.addresses).filter(User.name == "jack")
```

위에서 튜토리얼에 사용한 샘플 데이터에는 이름이 `'jack'`이고 기본 키 값이 5인 `users` 행에 대해 `addresses` 테이블에 두 개의 행이 있습니다. 위의 쿼리에 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count")를 요청하면 **2**라는 답을 얻습니다:

```python
>>> q.count()
2
```

그러나 [`Query.all()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.all "sqlalchemy.orm.Query.all")을 실행하거나 쿼리를 순회하면 **요소 하나**를 돌려받습니다:

```python
>>> q.all()
[User(id=5, name='jack', ...)]
```

이는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 전체 엔티티를 반환할 때 **중복이 제거되기** 때문입니다. 대신 개별 열을 요청하면 이런 일은 일어나지 않습니다:

```python
>>> session.query(User.id, User.name).outerjoin(User.addresses).filter(
...     User.name == "jack"
... ).all()
[(5, 'jack'), (5, 'jack')]
```

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 중복을 제거하는 주된 이유는 두 가지입니다.

- **조인된 즉시 로딩이 올바르게 동작하게 하기 위해** - [조인된 즉시 로딩](../orm/queryguide/relationships.md#joined-eager-loading)은 관련 테이블에 대한 조인을 사용하여 행을 쿼리한 다음, 그 조인의 행을 주 객체의 컬렉션으로 보내는 방식으로 동작합니다. 이를 위해서는 각 하위 항목마다 주 객체의 기본 키가 반복되는 행을 가져와야 합니다. 이 패턴은 추가 하위 컬렉션으로 이어질 수 있으므로, `User(id=5)` 같은 하나의 주 객체에 대해 여러 배의 행을 처리할 수 있습니다. 중복 제거를 통해 쿼리한 방식대로 객체를 받을 수 있습니다. 예를 들어 이름이 `'jack'`인 모든 `User()` 객체는 여기서 객체 하나이며, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `lazy='joined'`나 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션으로 지정한 대로 `User.addresses` 컬렉션이 즉시 로드됩니다. 이러한 옵션이 결과에 영향을 주지 않는다는 것이 즉시 로딩의 핵심 철학이므로, 일관성을 위해 joinedload가 설정되었는지와 관계없이 중복 제거가 적용됩니다.
- **아이덴티티 맵에 관한 혼동을 없애기 위해** - 인정하건대 덜 중요한 이유입니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [아이덴티티 맵](../glossary.md#term-identity-map)을 사용하므로, SQL 결과 집합에 기본 키가 5인 행이 두 개 있더라도 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에는 `User(id=5)` 객체가 하나만 있으며, 이 객체는 식별자, 즉 기본 키 / 클래스 조합에 대해 고유하게 유지되어야 합니다. `User()` 객체를 쿼리한다면 목록에서 같은 객체를 여러 번 얻는 것은 사실 별로 의미가 없습니다. 순서 있는 집합이, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 전체 객체를 반환할 때 반환하려는 것을 더 잘 나타낼 수도 있습니다.

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 중복 제거 문제는 주로 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count") 메서드가 일관되지 않는다는 한 가지 이유 때문에 여전히 문제가 됩니다. 현재 상태는 최근 릴리스에서 조인된 즉시 로딩이 먼저 “서브쿼리 즉시 로딩” 전략으로, 더 최근에는 “select IN 즉시 로딩” 전략으로 대체되었다는 것이며, 두 전략 모두 일반적으로 컬렉션 즉시 로딩에 더 적절합니다. 이러한 발전이 계속됨에 따라 SQLAlchemy는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 이 동작을 바꿀 수 있습니다. 여기에는 이 동작을 더 직접적으로 제어하기 위한 새 API가 포함될 수도 있으며, 더 일관된 사용 패턴을 만들기 위해 조인된 즉시 로딩의 동작을 바꿀 수도 있습니다.

## 외부 조인에 대한 매핑을 만들었는데, 쿼리가 행을 반환하지만 객체는 반환되지 않습니다. 왜 그런가요?

기본 키는 두 테이블의 복합 키이므로, 외부 조인이 반환하는 행은 기본 키의 일부에 NULL을 포함할 수 있습니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 허용되는 기본 키가 없는 들어오는 행을 무시합니다. [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 `allow_partial_pks` 플래그 설정에 따라, 값에 NULL이 아닌 값이 적어도 하나 있으면 기본 키를 허용하거나, 또는 값에 NULL 값이 없으면 허용합니다. [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 `allow_partial_pks`를 참고하세요.

## `joinedload()`나 `lazy=False`를 사용하여 JOIN/OUTER JOIN을 만들고 있는데, ((OUTER) JOIN에 의존하는) WHERE, ORDER BY, LIMIT 등을 추가하려고 하면 SQLAlchemy가 올바른 쿼리를 구성하지 않습니다

조인된 즉시 로딩이 생성하는 조인은 관련 컬렉션을 완전히 로드하는 데만 사용하며, 쿼리의 기본 결과에 영향을 주지 않도록 설계되었습니다. 익명으로 별칭이 지정되므로 직접 참조할 수 없습니다.

이 동작에 관한 자세한 내용은 [조인된 즉시 로딩의 원리](../orm/queryguide/relationships.md#zen-of-eager-loading)을 참고하세요.

## Query에는 왜 `__len__()`이 없나요?

객체에 적용되는 Python 매직 메서드 `__len__()`을 사용하면 `len()` 내장 함수로 컬렉션의 길이를 알아낼 수 있습니다. SQL 쿼리 객체가 SELECT COUNT를 내보내는 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count") 메서드에 `__len__()`을 연결하는 것은 직관적입니다. 이것이 불가능한 이유는 쿼리를 리스트로 평가하면 SQL 호출이 한 번이 아니라 두 번 일어나기 때문입니다:

```python
class Iterates:
    def __len__(self):
        print("LEN!")
        return 5

    def __iter__(self):
        print("ITER!")
        return iter([1, 2, 3, 4, 5])

list(Iterates())
```

출력:

```text
ITER!
LEN!
```

## ORM 쿼리에서 텍스트 SQL을 사용하려면 어떻게 하나요?

다음을 참고하세요.

- [텍스트 문에서 ORM 결과 얻기](../orm/queryguide/select.md#orm-queryguide-selecting-text) - [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하는 임시 텍스트 블록
- [Session과 함께 SQL 표현식 사용하기](../orm/persistence_techniques.md#session-sql-expressions) - 텍스트 SQL과 함께 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 직접 사용하기

## `Session.delete(myobject)`를 호출했는데 부모 컬렉션에서 제거되지 않습니다!

이 동작에 관한 설명은 [삭제에 관한 참고 사항 - 컬렉션과 스칼라 관계에서 참조되는 객체 삭제하기](../orm/cascades.md#session-deleting-from-collections)를 참고하세요.

## 객체를 로드할 때 `__init__()`이 호출되지 않는 이유는 무엇인가요?

이 동작에 관한 설명은 [로드 간에 매핑되지 않은 상태 유지하기](../orm/mapping_styles.md#mapped-class-load-events)를 참고하세요.

## SA의 ORM에서 ON DELETE CASCADE를 사용하려면 어떻게 하나요?

SQLAlchemy는 현재 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 로드되어 있는 종속 행에 대해 항상 UPDATE 문이나 DELETE 문을 실행합니다. 로드되지 않은 행에 대해서는 기본적으로 SELECT 문을 실행하여 그 행을 로드하고 이 역시 업데이트/삭제합니다. 다시 말해 ON DELETE CASCADE가 구성되어 있지 않다고 가정합니다. SQLAlchemy가 ON DELETE CASCADE와 협력하도록 구성하려면 [ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](../orm/cascades.md#passive-deletes)를 참고하세요.

## 인스턴스의 “foo_id” 어트리뷰트를 “7”로 설정했는데 “foo” 어트리뷰트가 여전히 `None`입니다. id가 #7인 Foo를 로드했어야 하지 않나요?

ORM은 외래 키 어트리뷰트 변경에 따라 관계를 즉시 채우는 것을 지원하도록 만들어지지 않았습니다. 대신 반대 방향으로 동작하도록 설계되었습니다. 즉 외래 키 어트리뷰트는 ORM이 배후에서 처리하고, 최종 사용자는 객체 관계를 자연스럽게 설정합니다. 따라서 `o.foo`를 설정하는 권장 방법은 바로 그렇게 하는 것, 즉 설정하는 것입니다!:

```python
foo = session.get(Foo, 7)
o.foo = foo
Session.commit()
```

외래 키 어트리뷰트를 조작하는 것도 물론 전적으로 허용됩니다. 그러나 현재 외래 키 어트리뷰트를 새 값으로 설정해도 그것이 관여하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 “만료” 이벤트가 일어나지 않습니다. 즉 다음 순서에서:

```python
o = session.scalars(select(SomeClass).limit(1)).first()

# assume the existing o.foo_id value is None;
# accessing o.foo will reconcile this as ``None``, but will effectively
# "load" the value of None
assert o.foo is None

# now set foo_id to something.  o.foo will not be immediately affected
o.foo_id = 7
```

`o.foo`는 처음 접근할 때 데이터베이스의 실제 값인 `None`으로 로드됩니다. `o.foo_id = 7`로 설정하면 “7”이라는 값이 대기 중인 변경으로 있게 되지만 플러시는 일어나지 않았으므로, `o.foo`는 여전히 `None`입니다:

```python
# attribute is already "loaded" as None, has not been
# reconciled with o.foo_id = 7 yet
assert o.foo is None
```

외래 키 변경을 바탕으로 `o.foo`를 로드하는 것은 보통 커밋 후에 자연스럽게 이루어집니다. 커밋은 새 외래 키 값을 플러시하고 모든 상태를 만료시킵니다:

```python
session.commit()  # expires all attributes

foo_7 = session.get(Foo, 7)

# o.foo will lazyload again, this time getting the new object
assert o.foo is foo_7
```

더 최소한의 작업은 어트리뷰트를 개별적으로 만료시키는 것입니다. 이는 [`Session.expire()`](../orm/session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용하여 모든 [영속(persistent)](../glossary.md#term-persistent) 객체에 수행할 수 있습니다:

```python
o = session.scalars(select(SomeClass).limit(1)).first()
o.foo_id = 7
Session.expire(o, ["foo"])  # object must be persistent for this

foo_7 = session.get(Foo, 7)

assert o.foo is foo_7  # o.foo lazyloads on access
```

객체가 영속은 아니지만 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있다면 [대기(pending)](../glossary.md#term-pending)라고 합니다. 이는 객체의 행이 아직 데이터베이스에 INSERT되지 않았다는 뜻입니다. 이런 객체에서는 행이 삽입될 때까지 `foo_id`를 설정하는 것이 의미가 없습니다. 그전에는 아직 행이 없기 때문입니다:

```python
new_obj = SomeClass()
new_obj.foo_id = 7

Session.add(new_obj)

# returns None but this is not a "lazyload", as the object is not
# persistent in the DB yet, and the None value is not part of the
# object's state
assert new_obj.foo is None

Session.flush()  # emits INSERT

assert new_obj.foo is foo_7  # now it loads
```

영속이 아닌 객체의 어트리뷰트 로딩

위의 “대기” 동작의 한 가지 변형은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 `load_on_pending` 플래그를 사용하는 것입니다. 이 플래그를 설정하면 INSERT가 진행되기 전에 `new_obj.foo`에 대해 지연 로더가 내보내집니다. 또 다른 변형은 [`Session.enable_relationship_loading()`](../orm/session_api.md#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading") 메서드를 사용하는 것입니다. 이 메서드는 객체가 어떤 특정 상태에 있는지와 관계없이 외래 키 어트리뷰트에 따라 다대일 관계가 로드되는 방식으로 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 “연결”할 수 있습니다. 두 기법 모두 **일반적인 용도로는 권장하지 않습니다**. 이들은 ORM의 일반적인 객체 상태를 다른 용도로 사용하는 것이 포함된, 사용자가 만난 특정 프로그래밍 시나리오에 맞추어 추가되었습니다.

[ExpireRelationshipOnFKChange](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/ExpireRelationshipOnFKChange) 레시피에는 외래 키 어트리뷰트의 설정을 다대일 관계와 조율하기 위해 SQLAlchemy 이벤트를 사용하는 예가 있습니다.

## 주어진 객체와 관련된 모든 객체를 순회하려면 어떻게 하나요?

다른 객체와 관련된 객체는 매퍼 사이에 설정된 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소에 대응합니다. 다음 코드 조각은 순환도 바로잡으면서 모든 객체를 순회합니다:

```python
from sqlalchemy import inspect

def walk(obj):
    deque = [obj]

    seen = set()

    while deque:
        obj = deque.pop(0)
        if obj in seen:
            continue
        else:
            seen.add(obj)
            yield obj
        insp = inspect(obj)
        for relationship in insp.mapper.relationships:
            related = getattr(obj, relationship.key)
            if relationship.uselist:
                deque.extend(related)
            elif related is not None:
                deque.append(related)
```

이 함수는 다음과 같이 시연할 수 있습니다:

```python
Base = declarative_base()

class A(Base):
    __tablename__ = "a"
    id = Column(Integer, primary_key=True)
    bs = relationship("B", backref="a")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))
    c_id = Column(ForeignKey("c.id"))
    c = relationship("C", backref="bs")

class C(Base):
    __tablename__ = "c"
    id = Column(Integer, primary_key=True)

a1 = A(bs=[B(), B(c=C())])

for obj in walk(a1):
    print(obj)
```

출력:

```text
<__main__.A object at 0x10303b190>
<__main__.B object at 0x103025210>
<__main__.B object at 0x10303b0d0>
<__main__.C object at 0x103025490>
```

## 키워드에 대해 쿼리하고 그 키워드가 있는 행에 대한 참조를 얻지 않고도, 자동으로 고유한 키워드(또는 다른 종류의 객체)만 갖게 하는 방법이 있나요?

문서의 다대다 예제를 읽으면, 같은 `Keyword`를 두 번 만들 경우 DB에 두 번 들어간다는 사실에 부딪히게 됩니다. 이는 다소 불편합니다.

이 문제를 해결하기 위해 [UniqueObject](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/UniqueObject) 레시피가 만들어졌습니다.

## post_update가 첫 번째 UPDATE 외에 추가로 UPDATE를 내보내는 이유는 무엇인가요?

[자기 자신을 가리키는 행 / 서로 의존하는 행](../orm/relationship_persistence.md#post-update)에 문서화된 post_update 기능은, 대상 행에 대해 보통 내보내는 INSERT/UPDATE/DELETE 외에 관계에 바인딩된 특정 외래 키의 변경에 반응하여 UPDATE 문을 내보냅니다. 이 UPDATE 문의 주된 목적은 그 행의 INSERT나 DELETE와 짝을 이루어, 상호 의존하는 외래 키와의 순환을 끊기 위해 외래 키 참조를 나중에 설정하거나 미리 해제할 수 있게 하는 것입니다. 그러나 현재는 대상 행 자체가 UPDATE의 대상이 될 때 내보내는 두 번째 UPDATE로도 함께 묶입니다. 이 경우 post_update가 내보내는 UPDATE는 *보통* 불필요하며 낭비로 보이는 경우가 많습니다.

그러나 이 “UPDATE / UPDATE” 동작을 제거하려는 연구에 따르면, 이것이 동작하려면 post_update 구현 전체뿐 아니라 post_update와 관련 없는 영역에서도 작업 단위 과정에 큰 변경이 필요한 것으로 드러났습니다. 경우에 따라 post_update가 아닌 쪽에서 작업의 순서를 뒤집어야 하며, 이는 다시 참조되는 기본 키 값의 UPDATE를 올바르게 처리하는 것과 같은 다른 경우에 영향을 줄 수 있습니다(개념 증명은 [#1063](https://www.sqlalchemy.org/trac/ticket/1063)을 참고하세요).

답은 “post_update”가 상호 의존하는 두 외래 키 사이의 순환을 끊는 데 사용되며, 이 순환 끊기를 대상 테이블의 INSERT/DELETE로만 제한하려면 다른 곳의 UPDATE 문 순서를 더 자유롭게 해야 하고, 이는 다른 극단적인 경우에서 문제로 이어진다는 것입니다.
