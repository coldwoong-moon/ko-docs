<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/session_state_management.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 상태 관리

## 객체 상태에 대한 간단한 소개

인스턴스가 세션 안에서 가질 수 있는 상태를 알아 두면 유용합니다.

- **일시적(Transient)** - 세션에 없고 데이터베이스에 저장되지 않은 인스턴스입니다. 즉 데이터베이스 식별자가 없습니다. 이런 객체가 ORM과 갖는 유일한 관계는 그 클래스와 연관된 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 있다는 것입니다.
- **대기(Pending)** - 일시적 인스턴스를 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")하면 대기 상태가 됩니다. 아직 실제로 데이터베이스에 플러시되지는 않았지만 다음 플러시가 일어날 때 플러시됩니다.
- **영속(Persistent)** - 세션에 있고 데이터베이스에 레코드가 있는 인스턴스입니다. 플러시하여 대기 인스턴스가 영속 상태가 되거나, 데이터베이스에서 기존 인스턴스를 쿼리하면(또는 다른 세션의 영속 인스턴스를 로컬 세션으로 옮기면) 영속 인스턴스를 얻습니다.
- **삭제된(Deleted)** - 플러시 안에서 삭제되었지만 트랜잭션이 아직 완료되지 않은 인스턴스입니다. 이 상태의 객체는 본질적으로 “대기” 상태의 반대입니다. 세션의 트랜잭션이 커밋되면 객체는 분리된 상태로 옮겨 갑니다. 반면 세션의 트랜잭션이 롤백되면 삭제된 객체는 영속 상태로 *되돌아갑니다*.
- **분리된(Detached)** - 데이터베이스의 레코드에 대응하거나 이전에 대응했지만 현재 어떤 세션에도 없는 인스턴스입니다. 분리된 객체는 데이터베이스 식별자 표시를 포함하지만, 세션과 연관되어 있지 않으므로 이 데이터베이스 식별자가 대상 데이터베이스에 실제로 존재하는지는 알 수 없습니다. 로드되지 않은 어트리뷰트나 이전에 “만료된” 것으로 표시된 어트리뷰트를 로드할 수 없다는 점을 제외하면 분리된 객체는 평소처럼 안전하게 사용할 수 있습니다.

가능한 모든 상태 전환을 더 깊이 살펴보려면, 각 전환과 이를 프로그래밍 방식으로 추적하는 방법을 설명하는 [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events) 섹션을 참고하세요.

### 객체의 현재 상태 얻기

매핑된 객체의 실제 상태는 매핑된 인스턴스에 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하여 언제든지 볼 수 있습니다. 이 함수는 객체의 내부 ORM 상태를 관리하는 해당 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체를 반환합니다. [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")는 다른 접근자와 함께, 객체의 영속화 상태를 나타내는 다음과 같은 불리언 어트리뷰트를 제공합니다.

- [`InstanceState.transient`](internals.md#sqlalchemy.orm.InstanceState.transient "sqlalchemy.orm.InstanceState.transient")
- [`InstanceState.pending`](internals.md#sqlalchemy.orm.InstanceState.pending "sqlalchemy.orm.InstanceState.pending")
- [`InstanceState.persistent`](internals.md#sqlalchemy.orm.InstanceState.persistent "sqlalchemy.orm.InstanceState.persistent")
- [`InstanceState.deleted`](internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted")
- [`InstanceState.detached`](internals.md#sqlalchemy.orm.InstanceState.detached "sqlalchemy.orm.InstanceState.detached")

예를 들면 다음과 같습니다:

```python
>>> from sqlalchemy import inspect
>>> insp = inspect(my_object)
>>> insp.persistent
True
```

더 보기

[매핑된 인스턴스 인스펙션](mapping_styles.md#orm-mapper-inspection-instancestate) - [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 추가 예제

## Session 어트리뷰트

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") 자체는 어느 정도 집합과 비슷한 컬렉션처럼 동작합니다. 있는 모든 항목은 반복자 인터페이스로 접근할 수 있습니다:

```python
for obj in session:
    print(obj)
```

일반적인 “contains” 의미 체계를 사용하여 존재 여부를 검사할 수 있습니다:

```python
if obj in session:
    print("Object is present")
```

세션은 새로 만들어진(즉 대기 중인) 모든 객체, 마지막으로 로드되거나 저장된 후 변경된(즉 “더티”) 모든 객체, 삭제된 것으로 표시된 모든 것도 추적합니다:

```python
# pending objects recently added to the Session
session.new

# persistent objects which currently have changes detected
# (this collection is now created on the fly each time the property is called)
session.dirty

# persistent objects that have been marked as deleted via session.delete(obj)
session.deleted

# dictionary of all persistent objects, keyed on their
# identity key
session.identity_map
```

(문서: [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new"), [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty"), [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted"), [`Session.identity_map`](session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map")).

## Session의 참조 동작

세션 안의 객체는 *약하게 참조됩니다*. 즉 외부 애플리케이션에서 참조가 해제되면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") 안에서도 범위를 벗어나며 Python 인터프리터의 가비지 컬렉션 대상이 됩니다. 예외로는 대기 중인 객체, 삭제된 것으로 표시된 객체, 대기 중인 변경 사항이 있는 영속 객체가 있습니다. 전체 플러시 후에는 이러한 컬렉션이 모두 비워지고 모든 객체가 다시 약하게 참조됩니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 객체를 강하게 참조된 상태로 유지하려면 보통 간단한 방법이면 충분합니다. 외부에서 관리하는 강한 참조 동작의 예로는 참조된 상태로 유지해야 하는 동안 기본 키를 키로 하는 로컬 딕셔너리나 리스트 또는 집합에 객체를 로드하는 것이 있습니다. 원한다면 이러한 컬렉션을 [`Session.info`](session_api.md#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info") 딕셔너리에 넣어 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관시킬 수 있습니다.

이벤트 기반 방식도 가능합니다. 모든 객체가 [영속(persistent)](../glossary.md#term-persistent) 상태로 남아 있는 동안 “강한 참조” 동작을 제공하는 간단한 레시피는 다음과 같습니다:

```python
from sqlalchemy import event

def strong_reference_session(session):
    @event.listens_for(session, "pending_to_persistent")
    @event.listens_for(session, "deleted_to_persistent")
    @event.listens_for(session, "detached_to_persistent")
    @event.listens_for(session, "loaded_as_persistent")
    def strong_ref_object(sess, instance):
        if "refs" not in sess.info:
            sess.info["refs"] = refs = set()
        else:
            refs = sess.info["refs"]

        refs.add(instance)

    @event.listens_for(session, "persistent_to_detached")
    @event.listens_for(session, "persistent_to_deleted")
    @event.listens_for(session, "persistent_to_transient")
    def deref_object(sess, instance):
        sess.info["refs"].discard(instance)
```

위에서는 객체가 [영속(persistent)](../glossary.md#term-persistent) 전환에 들어갈 때 객체를 가로채기 위해 [`SessionEvents.pending_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.pending_to_persistent "sqlalchemy.orm.SessionEvents.pending_to_persistent"), [`SessionEvents.detached_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.detached_to_persistent "sqlalchemy.orm.SessionEvents.detached_to_persistent"), [`SessionEvents.deleted_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.deleted_to_persistent "sqlalchemy.orm.SessionEvents.deleted_to_persistent"), [`SessionEvents.loaded_as_persistent()`](events.md#sqlalchemy.orm.SessionEvents.loaded_as_persistent "sqlalchemy.orm.SessionEvents.loaded_as_persistent") 이벤트 훅을 가로채고, 객체가 영속 상태를 떠날 때 객체를 가로채기 위해 [`SessionEvents.persistent_to_detached()`](events.md#sqlalchemy.orm.SessionEvents.persistent_to_detached "sqlalchemy.orm.SessionEvents.persistent_to_detached") 훅과 [`SessionEvents.persistent_to_deleted()`](events.md#sqlalchemy.orm.SessionEvents.persistent_to_deleted "sqlalchemy.orm.SessionEvents.persistent_to_deleted") 훅을 가로챕니다.

위의 함수는 어떤 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대해서든 호출하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")별로 강한 참조 동작을 제공할 수 있습니다:

```python
from sqlalchemy.orm import Session

my_session = Session()
strong_reference_session(my_session)
```

어떤 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")에 대해서도 호출할 수 있습니다:

```python
from sqlalchemy.orm import sessionmaker

maker = sessionmaker()
strong_reference_session(maker)
```

## 병합하기

[`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 외부 객체의 상태를 세션 안의 새 인스턴스나 이미 존재하는 인스턴스로 옮깁니다. 또한 들어오는 데이터를 데이터베이스의 상태와 조정하여 다음 플러시에 적용될 기록 스트림을 만듭니다. 또는 변경 기록을 만들거나 데이터베이스에 접근하지 않고 상태를 단순히 “이전”하게 할 수도 있습니다. 사용법은 다음과 같습니다:

```python
merged_object = session.merge(existing_object)
```

인스턴스가 주어지면 다음 단계를 따릅니다.

- 인스턴스의 기본 키를 검사합니다. 있으면 로컬 아이덴티티 맵에서 그 인스턴스를 찾으려고 합니다. `load=True` 플래그를 기본값으로 두면, 로컬에서 찾지 못한 경우 데이터베이스에서도 이 기본 키를 확인합니다.
- 주어진 인스턴스에 기본 키가 없거나 주어진 기본 키로 인스턴스를 찾을 수 없으면 새 인스턴스를 만듭니다.
- 그런 다음 주어진 인스턴스의 상태를 찾은 인스턴스나 새로 만든 인스턴스로 복사합니다. 소스 인스턴스에 있는 어트리뷰트 값은 대상 인스턴스로 옮겨집니다. 소스 인스턴스에 없는 어트리뷰트 값의 경우, 대상 인스턴스의 해당 어트리뷰트는 메모리에서 [만료되어](../glossary.md#term-expired) 로컬에 있는 그 어트리뷰트의 값이 대상 인스턴스에서 버려지지만, 데이터베이스에 영속화된 그 어트리뷰트의 값은 직접 수정되지 않습니다.

  `load=True` 플래그를 기본값으로 두면, 이 복사 과정은 이벤트를 내보내고 소스 객체에 있는 각 어트리뷰트에 대해 대상 객체의 로드되지 않은 컬렉션을 로드하여, 들어오는 상태를 데이터베이스에 있는 상태와 조정할 수 있게 합니다. `load`를 `False`로 전달하면 들어오는 데이터는 기록을 만들지 않고 직접 “찍힙니다”.
- 이 작업은 `merge` 캐스케이드가 나타내는 대로 관련 객체와 컬렉션으로 연쇄됩니다([캐스케이드](cascades.md#unitofwork-cascades) 참고).
- 새 인스턴스가 반환됩니다.

[`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 사용하면 주어진 “소스” 인스턴스는 수정되지도 않고 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지도 않으며, 다른 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체 몇 개와든 병합할 수 있는 상태로 남습니다. [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 어떤 종류의 객체 구조든 그 출처나 현재 세션 연관과 관계없이 상태를 가져와 새 세션으로 복사하는 데 유용합니다. 몇 가지 예는 다음과 같습니다.

- 파일에서 객체 구조를 읽어 데이터베이스에 저장하려는 애플리케이션은 파일을 파싱하고 구조를 만든 다음, [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 사용하여 데이터베이스에 저장할 수 있습니다. 이때 파일 안의 데이터를 사용하여 구조의 각 요소의 기본 키를 만들도록 합니다. 나중에 파일이 바뀌면 같은 과정을 다시 실행하여 약간 다른 객체 구조를 만들고, 이를 다시 `merged`할 수 있습니다. 그러면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")은 기본 키로 데이터베이스에서 각 객체를 로드한 다음 주어진 새 상태로 업데이트하여, 이러한 변경을 데이터베이스에 자동으로 반영합니다.
- 애플리케이션이 여러 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 동시에 공유하는 메모리 내 캐시에 객체를 저장합니다. 캐시에서 객체를 가져올 때마다 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 사용하여 이를 요청하는 각 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 로컬 복사본을 만듭니다. 캐시된 객체는 분리된 상태로 남으며, 상태만 개별 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 국한된 자신의 복사본으로 옮겨집니다.

  캐싱 사용 사례에서는 객체의 상태를 데이터베이스와 조정하는 오버헤드를 없애기 위해 `load=False` 플래그를 사용하는 것이 흔합니다. 캐시로 확장된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체와 함께 동작하도록 설계된 [`Query.merge_result()`](queryguide/query.md#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")라는 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 “대량” 버전도 있습니다. [Dogpile 캐싱](examples.md#examples-caching) 섹션을 참고하세요.
- 애플리케이션이 일련의 객체의 상태를 워커 스레드나 다른 동시 시스템이 관리하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 옮기려고 합니다. [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 이 새 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 넣을 각 객체의 복사본을 만듭니다. 작업이 끝나면 부모 스레드/프로세스는 처음에 가지고 있던 객체를 유지하고, 스레드/워커는 그 객체의 로컬 복사본으로 진행할 수 있습니다.

  “스레드/프로세스 간 이전” 사용 사례에서도 데이터가 옮겨질 때 오버헤드와 중복 SQL 쿼리를 피하기 위해 `load=False` 플래그를 사용하는 것이 좋을 수 있습니다.

### 병합 요령

[`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 많은 목적에 매우 유용한 메서드입니다. 그러나 이 메서드는 일시적/분리된 객체와 영속 객체 사이의 복잡한 경계와 상태의 자동 이전을 다룹니다. 여기서 나타날 수 있는 다양한 시나리오에서는 객체의 상태를 더 신중하게 다루어야 하는 경우가 많습니다. 병합의 흔한 문제는 보통 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")에 전달하는 객체와 관련한 예상치 못한 상태에서 비롯됩니다.

User 객체와 Address 객체의 전형적인 예를 사용하겠습니다:

```python
class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(50), nullable=False)
    addresses = relationship("Address", backref="user")

class Address(Base):
    __tablename__ = "address"

    id = mapped_column(Integer, primary_key=True)
    email_address = mapped_column(String(50), nullable=False)
    user_id = mapped_column(Integer, ForeignKey("user.id"), nullable=False)
```

이미 영속 상태인, `Address` 하나를 가진 `User` 객체를 가정합니다:

```python
>>> u1 = User(name="ed", addresses=[Address(email_address="ed@ed.com")])
>>> session.add(u1)
>>> session.commit()
```

이제 기존 `Address` 위에 병합하려는, 세션 밖의 객체 `a1`을 만듭니다:

```python
>>> existing_a1 = u1.addresses[0]
>>> a1 = Address(id=existing_a1.id)
```

다음과 같이 하면 뜻밖의 일이 일어납니다:

```python
>>> a1.user = u1
>>> a1 = session.merge(a1)
>>> session.commit()
sqlalchemy.orm.exc.FlushError: New instance <Address at 0x1298f50>
with identity key (<class '__main__.Address'>, (1,)) conflicts with
persistent instance <Address at 0x12a25d0>
```

왜 그럴까요? 캐스케이드에 주의하지 않았기 때문입니다. `a1.user`를 영속 객체에 할당한 것이 `User.addresses`의 backref로 연쇄되어, 마치 추가한 것처럼 `a1` 객체를 대기 상태로 만들었습니다. 이제 세션에는 `Address` 객체가 *두 개* 있습니다:

```python
>>> a1 = Address()
>>> a1.user = u1
>>> a1 in session
True
>>> existing_a1 in session
True
>>> a1 is existing_a1
False
```

위에서 `a1`은 이미 세션에서 대기 중입니다. 이후의 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 작업은 본질적으로 아무 일도 하지 않습니다. 캐스케이드는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.cascade`](relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 옵션으로 구성할 수 있지만, 이 경우에는 `User.addresses` 관계에서 `save-update` 캐스케이드를 제거해야 합니다. 그리고 보통 그 동작은 매우 편리합니다. 여기서의 해결책은 보통 대상 세션에 이미 영속 상태인 객체에 `a1.user`를 할당하지 않는 것입니다.

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `cascade_backrefs=False` 옵션도 `a1.user = u1` 할당을 통해 `Address`가 세션에 추가되는 것을 막습니다.

캐스케이드 동작에 관한 자세한 내용은 [캐스케이드](cascades.md#unitofwork-cascades)에 있습니다.

예상치 못한 상태의 또 다른 예입니다:

```python
>>> a1 = Address(id=existing_a1.id, user_id=u1.id)
>>> a1.user = None
>>> a1 = session.merge(a1)
>>> session.commit()
sqlalchemy.exc.IntegrityError: (IntegrityError) address.user_id
may not be NULL
```

위에서 `user` 할당은 `user_id` 외래 키 할당보다 우선하며, 결과적으로 `None`이 `user_id`에 적용되어 실패합니다.

대부분의 [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 문제는 먼저 다음을 확인하여 살펴볼 수 있습니다. 객체가 너무 일찍 세션에 들어가 있나요?

```pycon+sql
>>> a1 = Address(id=existing_a1, user_id=user.id)
>>> assert a1 not in session
>>> a1 = session.merge(a1)
```

또는 객체에 원하지 않는 상태가 있나요? `__dict__`를 살펴보는 것이 빠른 확인 방법입니다:

```python
>>> a1 = Address(id=existing_a1, user_id=user.id)
>>> a1.user
>>> a1.__dict__
{'_sa_instance_state': <sqlalchemy.orm.state.InstanceState object at 0x1298d10>,
    'user_id': 1,
    'id': 1,
    'user': None}
>>> # we don't want user=None merged, remove it
>>> del a1.user
>>> a1 = session.merge(a1)
>>> # success
>>> session.commit()
```

## 제거하기

제거(expunge)는 Session에서 객체를 제거하여, 영속 인스턴스는 분리된 상태로, 대기 인스턴스는 일시적 상태로 보냅니다.

```python+sql
session.expunge(obj1)
```

모든 항목을 제거하려면 [`Session.expunge_all()`](session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all")을 호출합니다(이 메서드의 이전 이름은 `clear()`였습니다).

## 새로 고침 / 만료

[만료](../glossary.md#term-Expiring)란 일련의 객체 어트리뷰트 안에 있는 데이터베이스에 영속화된 데이터를 지워, 다음에 그 어트리뷰트에 접근할 때 데이터베이스에서 그 데이터를 새로 고치는 SQL 쿼리를 내보내게 하는 것을 뜻합니다.

데이터의 만료를 이야기할 때는 보통 [영속(persistent)](../glossary.md#term-persistent) 상태의 객체에 대해 이야기하는 것입니다. 예를 들어 다음과 같이 객체를 로드하면:

```python
user = session.scalars(select(User).filter_by(name="user1").limit(1)).first()
```

위의 `User` 객체는 영속 상태이며 일련의 어트리뷰트가 있습니다. `__dict__` 안을 들여다보면 로드된 상태가 보입니다:

```python
>>> user.__dict__
{
  'id': 1, 'name': u'user1',
  '_sa_instance_state': <...>,
}
```

여기서 `id`와 `name`은 데이터베이스의 해당 열을 가리킵니다. `_sa_instance_state`는 SQLAlchemy가 내부적으로 사용하는, 데이터베이스에 영속화되지 않는 값입니다(인스턴스의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 참조합니다. 이 섹션과 직접 관련은 없지만, 이를 얻으려면 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수로 접근해야 합니다).

이 시점에 `User` 객체의 상태는 로드된 데이터베이스 행의 상태와 일치합니다. 그러나 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 같은 메서드로 객체를 만료시키면 상태가 제거된 것을 볼 수 있습니다:

```python
>>> session.expire(user)
>>> user.__dict__
{'_sa_instance_state': <...>}
```

내부 “상태”는 여전히 남아 있지만 `id` 열과 `name` 열에 대응하는 값은 사라진 것을 볼 수 있습니다. 이 열 중 하나에 접근하면서 SQL을 지켜보면 다음이 보입니다.

```pycon+sql
>>> print(user.name)
SELECT user.id AS user_id, user.name AS user_name
FROM user
WHERE user.id = ?
(1,)
user1
```

위에서 만료된 어트리뷰트 `user.name`에 접근하자, ORM은 이 user가 참조하는 user 행에 대한 SELECT를 내보내 데이터베이스에서 최신 상태를 가져오는 [지연 로드](../glossary.md#term-lazy-load)를 시작했습니다. 그 후 `__dict__`가 다시 채워집니다:

```python
>>> user.__dict__
{
  'id': 1, 'name': u'user1',
  '_sa_instance_state': <...>,
}
```

참고

SQLAlchemy가 객체 어트리뷰트로 무엇을 하는지 조금 보기 위해 `__dict__` 안을 들여다보고 있지만, 적어도 SQLAlchemy ORM이 관리하는 어트리뷰트에 관한 한 `__dict__`의 내용을 직접 **수정해서는 안 됩니다**(SQLA의 영역 밖에 있는 다른 어트리뷰트는 괜찮습니다). SQLAlchemy는 객체에 가한 변경을 추적하기 위해 [디스크립터](../glossary.md#term-descriptors)를 사용하며, `__dict__`를 직접 수정하면 ORM이 무언가 바뀌었다는 사실을 추적할 수 없기 때문입니다.

[`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")와 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 모두의 또 다른 핵심 동작은 객체에서 플러시되지 않은 모든 변경 사항이 버려진다는 것입니다. 즉 `User`의 어트리뷰트를 수정한 다음:

```python
>>> user.name = "user2"
```

먼저 [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")를 호출하지 않고 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 호출하면, 대기 중인 값 `'user2'`는 버려집니다:

```python
>>> session.expire(user)
>>> user.name
'user1'
```

[`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 메서드를 사용하여 인스턴스의 모든 ORM 매핑된 어트리뷰트를 “만료된” 것으로 표시할 수 있습니다:

```python
# expire all ORM-mapped attributes on obj1
session.expire(obj1)
```

만료된 것으로 표시할 특정 어트리뷰트를 가리키는 문자열 어트리뷰트 이름의 리스트를 전달할 수도 있습니다:

```python
# expire only attributes obj1.attr1, obj1.attr2
session.expire(obj1, ["attr1", "attr2"])
```

[`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all") 메서드를 사용하면 본질적으로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 포함된 모든 객체에 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 한꺼번에 호출할 수 있습니다:

```python
session.expire_all()
```

[`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드의 인터페이스도 비슷하지만, 만료시키는 대신 객체의 행에 대한 SELECT를 즉시 내보냅니다:

```python
# reload all attributes on obj1
session.refresh(obj1)
```

[`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")도 문자열 어트리뷰트 이름의 리스트를 받지만, [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")와 달리 적어도 하나의 이름은 열 매핑 어트리뷰트의 이름이어야 합니다:

```python
# reload obj1.attr1, obj1.attr2
session.refresh(obj1, ["attr1", "attr2"])
```

팁

더 유연한 경우가 많은 대안적인 새로 고침 방법은 ORM의 [기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing) 기능을 사용하는 것입니다. 이 기능은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 사용하는 [2.0 스타일](../glossary.md#term-2.0-style) 쿼리는 물론, [1.x 스타일](../glossary.md#term-1.x-style) 쿼리 안에서 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드로도 사용할 수 있습니다. 이 실행 옵션을 사용하면 문의 결과 집합에서 반환되는 모든 ORM 객체가 데이터베이스의 데이터로 새로 고쳐집니다:

```python
stmt = (
    select(User)
    .execution_options(populate_existing=True)
    .where((User.name.in_(["a", "b", "c"])))
)
for user in session.execute(stmt).scalars():
    print(user)  # will be refreshed for those columns that came back from the query
```

자세한 내용은 [기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing)을 참고하세요.

### 실제로 로드되는 것

[`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")로 표시되거나 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")로 로드되는 객체에 대해 내보내는 SELECT 문은 다음을 포함한 여러 요인에 따라 달라집니다.

- 만료된 어트리뷰트의 로드는 **열 매핑 어트리뷰트에서만** 일어납니다. [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매핑 어트리뷰트를 포함하여 어떤 종류의 어트리뷰트든 만료된 것으로 표시할 수 있지만, 만료된 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트에 접근하면 표준 관계 지향 지연 로딩을 사용하여 그 어트리뷰트에 대해서만 로드를 내보냅니다. 열 지향 어트리뷰트는 만료되었더라도 이 작업의 일부로 로드되지 않으며, 대신 임의의 열 지향 어트리뷰트에 접근할 때 로드됩니다.
- [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매핑 어트리뷰트는 만료된 열 기반 어트리뷰트에 접근하는 것에 반응하여 로드되지 않습니다.
- 관계와 관련하여, 열로 매핑되지 않은 어트리뷰트에 대해서는 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")가 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")보다 제한적입니다. [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")를 호출하면서 관계 매핑 어트리뷰트만 포함하는 이름 목록을 전달하면 실제로 오류가 발생합니다. 어떤 경우든 즉시 로딩이 아닌 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트는 새로 고침 작업에 포함되지 않습니다.
- [`relationship.lazy`](relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 매개변수를 통해 “즉시 로딩”으로 구성된 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트는, 어트리뷰트 이름을 지정하지 않았거나 그 이름이 새로 고칠 어트리뷰트 목록에 포함되어 있으면 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")의 경우에 로드됩니다.
- [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")로 구성된 어트리뷰트는 만료된 어트리뷰트의 로드 중에도 새로 고침 중에도 보통 로드되지 않습니다. 로드되지 않은 [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 어트리뷰트는 대신 직접 접근할 때, 또는 지연된 어트리뷰트 “그룹”의 일부인 경우 그 그룹의 로드되지 않은 어트리뷰트에 접근할 때 자체적으로 로드됩니다.
- 접근할 때 로드되는 만료된 어트리뷰트의 경우, 조인된 상속 테이블 매핑은 보통 로드되지 않은 어트리뷰트가 있는 테이블만 포함하는 SELECT를 내보냅니다. 이 동작은 예를 들어 원래 만료된 열의 부분 집합이 부모 테이블과 자식 테이블 중 하나에만 해당하면 그 테이블만 로드할 만큼 정교합니다.
- 조인된 상속 테이블 매핑에 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")를 사용하면, 내보내는 SELECT는 대상 객체의 클래스에 [`Session.query()`](session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")를 사용할 때와 비슷합니다. 보통 매핑의 일부로 설정된 모든 테이블입니다.

### 만료 또는 새로 고침을 사용할 때

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 세션이 참조하는 트랜잭션이 끝날 때마다 만료 기능을 자동으로 사용합니다. 즉 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이나 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이 호출될 때마다 [`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all") 메서드와 동등한 기능을 사용하여 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 모든 객체가 만료됩니다. 근거는 트랜잭션의 끝이 경계 지점이며, 다른 트랜잭션이 얼마든지 데이터베이스에 영향을 줄 수 있으므로 그 시점에는 데이터베이스의 현재 상태를 알 수 있는 문맥이 더 이상 없다는 것입니다. 새 트랜잭션이 시작되어야만 데이터베이스의 현재 상태에 다시 접근할 수 있으며, 그 시점에는 얼마든지 변경이 일어났을 수 있습니다.

트랜잭션 격리

물론 대부분의 데이터베이스는 같은 데이터 행과 관련되더라도 여러 트랜잭션을 동시에 처리할 수 있습니다. 관계형 데이터베이스가 같은 테이블이나 행과 관련된 여러 트랜잭션을 처리할 때 데이터베이스의 [격리](../glossary.md#term-isolation) 측면이 작용합니다. 데이터베이스마다 격리 동작이 상당히 다르고, 하나의 데이터베이스에서도 (이른바 [격리 수준](../glossary.md#term-isolation-level) 설정을 통해) 서로 다르게 동작하도록 구성할 수 있습니다. 그런 의미에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 같은 SELECT 문을 두 번째로 내보냈을 때 이미 가지고 있는 데이터를 반환할지 새 데이터를 반환할지 완전히 예측할 수 없습니다. 따라서 최선의 추측으로, 특정 행을 수정하는 SQL 표현식을 내보낸 것으로 알려지지 않은 한, 트랜잭션의 범위 안에서는 명시적으로 지시받지 않으면 행을 새로 고칠 필요가 없다고 가정합니다.

[`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 메서드와 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 현재 데이터 상태가 오래되었을 수 있음을 알고 있을 때, 객체가 데이터베이스에서 데이터를 다시 로드하도록 강제하고 싶은 경우에 사용합니다. 그 이유로는 다음이 있을 수 있습니다.

- [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드로 [`Table.update()`](../core/metadata.md#sqlalchemy.schema.Table.update "sqlalchemy.schema.Table.update") 구성 요소를 내보낸 경우처럼, ORM의 객체 처리 범위 밖에서 트랜잭션 안에 SQL을 내보냈습니다.
- 애플리케이션이 동시 트랜잭션에서 수정된 것으로 알려진 데이터를 얻으려고 하고, 적용 중인 격리 규칙이 이 데이터를 볼 수 있게 허용한다는 것도 알고 있습니다.

두 번째 항목에는 “적용 중인 격리 규칙이 이 데이터를 볼 수 있게 허용한다는 것도 알고 있다”라는 중요한 단서가 있습니다. 즉 다른 데이터베이스 연결에서 일어난 UPDATE를 여기 로컬에서 볼 수 있다고 가정할 수 없으며, 많은 경우 볼 수 없습니다. 따라서 진행 중인 트랜잭션 사이에서 데이터를 보기 위해 [`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")나 [`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")를 사용하려면 적용 중인 격리 동작을 이해하는 것이 필수적입니다.

더 보기

[`Session.expire()`](session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

[`Session.expire_all()`](session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")

[`Session.refresh()`](session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

[기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing) - 모든 ORM 쿼리가 평소처럼 로드될 때와 같이 객체를 새로 고칠 수 있게 하며, SELECT 문의 결과를 기준으로 아이덴티티 맵에서 일치하는 모든 객체를 새로 고칩니다.

[격리](../glossary.md#term-isolation) - Wikipedia 링크를 포함한 격리에 관한 용어집 설명입니다.

[The SQLAlchemy Session In-Depth](https://techspot.zzzeek.org/2012/11/14/pycon-canada-the-sqlalchemy-session-in-depth/) - 데이터 만료의 역할을 포함하여 객체 수명 주기를 심층적으로 설명하는 동영상 + 슬라이드입니다.
