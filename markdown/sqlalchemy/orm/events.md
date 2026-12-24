<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/events.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# ORM 이벤트

ORM에는 구독할 수 있는 매우 다양한 훅이 포함되어 있습니다.

가장 일반적으로 사용되는 ORM 이벤트에 대한 소개는 [이벤트로 쿼리, 객체, Session 변경 추적하기](session_events.md#session-events-toplevel) 절을 참고하세요. 이벤트 시스템 전반은 [이벤트](../core/event.md#event-toplevel)에서 설명합니다. 연결 및 저수준 문 실행에 관한 것과 같은 ORM이 아닌 이벤트는 [Core 이벤트](../core/events.md#core-event-toplevel)에서 설명합니다.

## 세션 이벤트

가장 기본적인 이벤트 훅은 ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체 수준에서 사용할 수 있습니다. 여기서 가로채는 대상의 종류는 다음과 같습니다.

- **영속성 연산** - 변경 사항을 데이터베이스에 보내는 ORM 플러시 과정은 플러시의 여러 부분에서 발생하는 이벤트를 사용하여 확장할 수 있으며, 데이터베이스에 보내는 데이터를 보강하거나 수정하고 영속화가 발생할 때 다른 일이 일어나게 할 수 있습니다. 영속성 이벤트에 관한 자세한 내용은 [영속화 이벤트](session_events.md#session-persistence-events)를 참고하세요.
- **객체 생명 주기 이벤트** - 객체가 세션에 추가, 영속화되거나 세션에서 삭제될 때의 훅입니다. 자세한 내용은 [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)를 참고하세요.
- **실행 이벤트** - [2.0 스타일](../glossary.md#term-2.0-style) 실행 모델의 일부로, 내보내지는 ORM 엔티티에 대한 모든 SELECT 문과 플러시 과정 외부의 대량 UPDATE 및 DELETE 문은 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 메서드를 사용하여 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에서 가로챕니다. 이 이벤트에 관한 자세한 내용은 [실행 이벤트](session_events.md#session-execute-events)를 참고하세요.

이러한 이벤트의 맥락을 이해하려면 반드시 [이벤트로 쿼리, 객체, Session 변경 추적하기](session_events.md#session-events-toplevel) 장을 읽으세요.

| 객체 이름 | 설명 |
| --- | --- |
| [SessionEvents](#sqlalchemy.orm.SessionEvents) | [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생명 주기에 특정한 이벤트를 정의합니다. |

***class* sqlalchemy.orm.SessionEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생명 주기에 특정한 이벤트를 정의합니다.

  e.g.:

  ```python
  from sqlalchemy import event
  from sqlalchemy.orm import sessionmaker

  def my_before_commit(session):
      print("before commit!")

  Session = sessionmaker()

  event.listen(Session, "before_commit", my_before_commit)
  ```

  [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 [`sessionmaker()`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 및 [`scoped_session()`](contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")의 반환 결과를 받습니다.

  또한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스도 받으며, 이 경우 모든 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 인스턴스에 전역으로 리스너를 적용합니다.

  **매개변수:**
    - **raw=False** – True이면 개별 객체에 대해 동작하는 해당 이벤트 리스너 함수에 전달되는 “target” 인수는 매핑된 인스턴스 자체가 아니라 인스턴스의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 관리 객체입니다.
    - **restore_load_context=False** – [`SessionEvents.loaded_as_persistent()`](#sqlalchemy.orm.SessionEvents.loaded_as_persistent "sqlalchemy.orm.SessionEvents.loaded_as_persistent") 이벤트에 적용됩니다. 진행 중인 즉시 로드 연산이 계속 객체를 적절한 대상으로 삼도록, 이벤트 훅이 완료될 때 객체의 로더 컨텍스트를 복원합니다. 이 플래그가 설정되지 않은 상태에서 이 이벤트 안에서 객체가 새 로더 컨텍스트로 이동하면 경고가 내보내집니다.

  | Member Name | 설명 |
  | --- | --- |
  | [after_attach](#sqlalchemy.orm.SessionEvents.after_attach)() | 인스턴스가 세션에 연결된 후 실행됩니다. |
  | [after_begin](#sqlalchemy.orm.SessionEvents.after_begin)() | 연결에서 트랜잭션이 시작된 후 실행됩니다. |
  | [after_bulk_delete](#sqlalchemy.orm.SessionEvents.after_bulk_delete)() | 레거시 [`Query.delete()`](queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드가 호출된 후의 이벤트입니다. |
  | [after_bulk_update](#sqlalchemy.orm.SessionEvents.after_bulk_update)() | 레거시 [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드가 호출된 후의 이벤트입니다. |
  | [after_commit](#sqlalchemy.orm.SessionEvents.after_commit)() | 커밋이 발생한 후 실행됩니다. |
  | [after_flush](#sqlalchemy.orm.SessionEvents.after_flush)() | 플러시가 완료된 후, 그러나 커밋이 호출되기 전에 실행됩니다. |
  | [after_flush_postexec](#sqlalchemy.orm.SessionEvents.after_flush_postexec)() | 플러시가 완료된 후, 그리고 실행 후 상태가 발생한 후 실행됩니다. |
  | [after_rollback](#sqlalchemy.orm.SessionEvents.after_rollback)() | 실제 DBAPI 롤백이 발생한 후 실행됩니다. |
  | [after_soft_rollback](#sqlalchemy.orm.SessionEvents.after_soft_rollback)() | 실제로 DBAPI 수준에서 내보내지 않는 “소프트” 롤백을 포함한 모든 롤백이 발생한 후 실행됩니다. |
  | [after_transaction_create](#sqlalchemy.orm.SessionEvents.after_transaction_create)() | 새 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 생성될 때 실행됩니다. |
  | [after_transaction_end](#sqlalchemy.orm.SessionEvents.after_transaction_end)() | [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 범위가 끝날 때 실행됩니다. |
  | [before_attach](#sqlalchemy.orm.SessionEvents.before_attach)() | 인스턴스가 세션에 연결되기 전에 실행됩니다. |
  | [before_commit](#sqlalchemy.orm.SessionEvents.before_commit)() | 커밋이 호출되기 전에 실행됩니다. |
  | [before_flush](#sqlalchemy.orm.SessionEvents.before_flush)() | 플러시 과정이 시작되기 전에 실행됩니다. |
  | [deleted_to_detached](#sqlalchemy.orm.SessionEvents.deleted_to_detached)() | 특정 객체의 “삭제됨에서 분리됨으로”의 전환을 가로챕니다. |
  | [deleted_to_persistent](#sqlalchemy.orm.SessionEvents.deleted_to_persistent)() | 특정 객체의 “삭제됨에서 영속으로”의 전환을 가로챕니다. |
  | [detached_to_persistent](#sqlalchemy.orm.SessionEvents.detached_to_persistent)() | 특정 객체의 “분리됨에서 영속으로”의 전환을 가로챕니다. |
  | [dispatch](#sqlalchemy.orm.SessionEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [do_orm_execute](#sqlalchemy.orm.SessionEvents.do_orm_execute)() | ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 대신하여 발생하는 문 실행을 가로챕니다. |
  | [loaded_as_persistent](#sqlalchemy.orm.SessionEvents.loaded_as_persistent)() | 특정 객체의 “영속으로 로드됨” 전환을 가로챕니다. |
  | [pending_to_persistent](#sqlalchemy.orm.SessionEvents.pending_to_persistent)() | 특정 객체의 “대기에서 영속으로”의 전환을 가로챕니다. |
  | [pending_to_transient](#sqlalchemy.orm.SessionEvents.pending_to_transient)() | 특정 객체의 “대기에서 일시적으로”의 전환을 가로챕니다. |
  | [persistent_to_deleted](#sqlalchemy.orm.SessionEvents.persistent_to_deleted)() | 특정 객체의 “영속에서 삭제됨으로”의 전환을 가로챕니다. |
  | [persistent_to_detached](#sqlalchemy.orm.SessionEvents.persistent_to_detached)() | 특정 객체의 “영속에서 분리됨으로”의 전환을 가로챕니다. |
  | [persistent_to_transient](#sqlalchemy.orm.SessionEvents.persistent_to_transient)() | 특정 객체의 “영속에서 일시적으로”의 전환을 가로챕니다. |
  | [transient_to_pending](#sqlalchemy.orm.SessionEvents.transient_to_pending)() | 특정 객체의 “일시적에서 대기로”의 전환을 가로챕니다. |

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_attach(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    인스턴스가 세션에 연결된 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_attach')
    def receive_after_attach(session, instance):
        "listen for the 'after_attach' event"

        # ... (event handling logic) ...
    ```

    이는 추가, 삭제 또는 병합 후에 호출됩니다.

    참고

    0.8부터 이 이벤트는 항목이 세션과 완전히 연관된 *후에* 발생하며, 이는 이전 릴리스와 다릅니다. 객체가 아직 세션 상태의 일부가 아니어야 하는 이벤트 핸들러(예: 대상 객체가 아직 완전하지 않은 동안 자동 플러시할 수 있는 핸들러)의 경우 새로운 [`before_attach()`](#sqlalchemy.orm.SessionEvents.before_attach "sqlalchemy.orm.SessionEvents.before_attach") 이벤트를 고려하세요.

    더 보기

    [`SessionEvents.before_attach()`](#sqlalchemy.orm.SessionEvents.before_attach "sqlalchemy.orm.SessionEvents.before_attach")

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_begin(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *transaction: [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*) → None**
    연결에서 트랜잭션이 시작된 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_begin')
    def receive_after_begin(session, transaction, connection):
        "listen for the 'after_begin' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 자체 내부 상태를 수정하는 과정 안에서 호출됩니다. 이 훅 안에서 SQL 연산을 호출하려면 이벤트에 제공된 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하세요. [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 직접 사용하여 SQL 연산을 실행하지 마세요.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **transaction** – [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")입니다.
      - **connection** – SQL 문에 사용될 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다.

    더 보기

    [`SessionEvents.before_commit()`](#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit")

    [`SessionEvents.after_commit()`](#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit")

    [`SessionEvents.after_transaction_create()`](#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create")

    [`SessionEvents.after_transaction_end()`](#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_bulk_delete(*delete_context: _O*) → None**
    레거시 [`Query.delete()`](queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드가 호출된 후의 이벤트입니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_bulk_delete')
    def receive_after_bulk_delete(delete_context):
        "listen for the 'after_bulk_delete' event"

        # ... (event handling logic) ...
    ```

    Legacy Feature

    [`SessionEvents.after_bulk_delete()`](#sqlalchemy.orm.SessionEvents.after_bulk_delete "sqlalchemy.orm.SessionEvents.after_bulk_delete") 메서드는 SQLAlchemy 2.0부터 레거시 이벤트 훅입니다. 이 이벤트는 [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](queryguide/dml.md#orm-queryguide-update-delete-where)에 문서화된 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 사용하는 [2.0 스타일](../glossary.md#term-2.0-style) 호출에 **참여하지 않습니다**. 2.0 스타일을 사용할 때는 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅이 이러한 호출을 가로챕니다.

    **매개변수:**
      **delete_context** –

      업데이트에 관한 세부 정보를 포함하는 “delete context” 객체이며, 다음 어트리뷰트를 포함합니다.

      > - `session` - 관련된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      > - `query` - 이 업데이트 연산이 호출된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체.
      > - `result` 대량 DELETE 연산의 결과로 반환된 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult").

    버전 1.4에서 변경: update_context에는 더 이상 `QueryContext` 객체가 연관되지 않습니다.

    더 보기

    [`QueryEvents.before_compile_delete()`](#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete")

    [`SessionEvents.after_bulk_update()`](#sqlalchemy.orm.SessionEvents.after_bulk_update "sqlalchemy.orm.SessionEvents.after_bulk_update")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_bulk_update(*update_context: _O*) → None**
    레거시 [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드가 호출된 후의 이벤트입니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_bulk_update')
    def receive_after_bulk_update(update_context):
        "listen for the 'after_bulk_update' event"

        # ... (event handling logic) ...
    ```

    Legacy Feature

    [`SessionEvents.after_bulk_update()`](#sqlalchemy.orm.SessionEvents.after_bulk_update "sqlalchemy.orm.SessionEvents.after_bulk_update") 메서드는 SQLAlchemy 2.0부터 레거시 이벤트 훅입니다. 이 이벤트는 [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](queryguide/dml.md#orm-queryguide-update-delete-where)에 문서화된 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")를 사용하는 [2.0 스타일](../glossary.md#term-2.0-style) 호출에 **참여하지 않습니다**. 2.0 스타일을 사용할 때는 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅이 이러한 호출을 가로챕니다.

    **매개변수:**
      **update_context** –

      업데이트에 관한 세부 정보를 포함하는 “update context” 객체이며, 다음 어트리뷰트를 포함합니다.

      > - `session` - 관련된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      > - `query` - 이 업데이트 연산이 호출된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체.
      > - `values` [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")에 전달된 “values” 딕셔너리.
      > - `result` 대량 UPDATE 연산의 결과로 반환된 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult").

    버전 1.4에서 변경: update_context에는 더 이상 `QueryContext` 객체가 연관되지 않습니다.

    더 보기

    [`QueryEvents.before_compile_update()`](#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update")

    [`SessionEvents.after_bulk_delete()`](#sqlalchemy.orm.SessionEvents.after_bulk_delete "sqlalchemy.orm.SessionEvents.after_bulk_delete")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_commit(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")*) → None**
    커밋이 발생한 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_commit')
    def receive_after_commit(session):
        "listen for the 'after_commit' event"

        # ... (event handling logic) ...
    ```

    참고

    [`SessionEvents.after_commit()`](#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit") 훅은 플러시별로 호출되는 것이 *아닙니다*. 즉 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 트랜잭션 범위 안에서 데이터베이스에 SQL을 여러 번 내보낼 수 있습니다. 이러한 이벤트를 가로채려면 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush"), [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 또는 [`SessionEvents.after_flush_postexec()`](#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec") 이벤트를 사용하세요.

    참고

    [`SessionEvents.after_commit()`](#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit") 이벤트가 호출될 때 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 활성 트랜잭션에 있지 않으므로 SQL을 내보낼 수 없습니다. 모든 트랜잭션에 대응하는 SQL을 내보내려면 [`SessionEvents.before_commit()`](#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit") 이벤트를 사용하세요.

    **매개변수:**
      **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.

    더 보기

    [`SessionEvents.before_commit()`](#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit")

    [`SessionEvents.after_begin()`](#sqlalchemy.orm.SessionEvents.after_begin "sqlalchemy.orm.SessionEvents.after_begin")

    [`SessionEvents.after_transaction_create()`](#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create")

    [`SessionEvents.after_transaction_end()`](#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_flush(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *flush_context: [UOWTransaction](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction")*) → None**
    플러시가 완료된 후, 그러나 커밋이 호출되기 전에 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_flush')
    def receive_after_flush(session, flush_context):
        "listen for the 'after_flush' event"

        # ... (event handling logic) ...
    ```

    세션의 상태는 여전히 플러시 전 상태라는 점에 유의하세요. 즉 ‘new’, ‘dirty’, ‘deleted’ 리스트는 인스턴스 어트리뷰트의 이력 설정과 함께 여전히 플러시 전 상태를 보여 줍니다.

    경고

    이 이벤트는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 데이터베이스를 수정하는 SQL을 내보낸 후, 그러나 새로 삽입된 객체를 아이덴티티 맵에 넣는 것을 포함하여 해당 변경 사항을 반영하도록 내부 상태를 변경하기 **전에** 실행됩니다. 관련 항목의 로드와 같이 이 이벤트 안에서 내보내진 ORM 연산은 즉시 교체될 새 아이덴티티 맵 항목을 생성할 수 있으며, 때로는 혼란스러운 결과를 일으킵니다. SQLAlchemy는 버전 1.3.9부터 이 상황에 대해 경고를 내보냅니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **flush_context** – 플러시의 세부 사항을 처리하는 내부 [`UOWTransaction`](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction") 객체입니다.

    더 보기

    [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")

    [`SessionEvents.after_flush_postexec()`](#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec")

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_flush_postexec(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *flush_context: [UOWTransaction](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction")*) → None**
    플러시가 완료된 후, 그리고 실행 후 상태가 발생한 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_flush_postexec')
    def receive_after_flush_postexec(session, flush_context):
        "listen for the 'after_flush_postexec' event"

        # ... (event handling logic) ...
    ```

    이 시점에는 ‘new’, ‘dirty’, ‘deleted’ 리스트가 최종 상태입니다. 플러시가 자체 트랜잭션을 시작했는지 또는 더 큰 트랜잭션에 참여했는지에 따라 실제 commit()은 발생했을 수도 있고 아닐 수도 있습니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **flush_context** – 플러시의 세부 사항을 처리하는 내부 [`UOWTransaction`](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction") 객체입니다.

    더 보기

    [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")

    [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush")

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_rollback(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")*) → None**
    실제 DBAPI 롤백이 발생한 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_rollback')
    def receive_after_rollback(session):
        "listen for the 'after_rollback' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 데이터베이스에 대한 *실제* 롤백이 발생할 때만 발생한다는 점에 유의하세요. 기반 DBAPI 트랜잭션이 이미 롤백된 경우, [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 호출될 때마다 발생하는 것은 *아닙니다*. 많은 경우 현재 트랜잭션이 유효하지 않으므로 이 이벤트 동안 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 “활성” 상태가 아닙니다. 가장 바깥쪽 롤백이 진행된 후 활성 상태인 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 얻으려면 [`Session.is_active`](session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active") 플래그를 확인하면서 [`SessionEvents.after_soft_rollback()`](#sqlalchemy.orm.SessionEvents.after_soft_rollback "sqlalchemy.orm.SessionEvents.after_soft_rollback") 이벤트를 사용하세요.

    **매개변수:**
      **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_soft_rollback(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *previous_transaction: [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")*) → None**
    실제로 DBAPI 수준에서 내보내지 않는 “소프트” 롤백을 포함한 모든 롤백이 발생한 후 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_soft_rollback')
    def receive_after_soft_rollback(session, previous_transaction):
        "listen for the 'after_soft_rollback' event"

        # ... (event handling logic) ...
    ```

    이는 중첩된 롤백과 외부 롤백 모두에 대응합니다. 즉 DBAPI의 rollback() 메서드를 호출하는 가장 안쪽 롤백과, 트랜잭션 스택에서 스스로를 제거하기만 하는 이를 둘러싸는 롤백 호출 모두에 대응합니다.

    먼저 [`Session.is_active`](session_api.md#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active") 플래그를 확인하여, 가장 바깥쪽 롤백 후 주어진 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 SQL 및 [`Session.query()`](session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 연산을 호출하는 데 사용할 수 있습니다:

    ```python
    @event.listens_for(Session, "after_soft_rollback")
    def do_something(session, previous_transaction):
        if session.is_active:
            session.execute(text("select * from some_table"))
    ```

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **previous_transaction** – 방금 닫힌 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 트랜잭션 표시 객체입니다. 주어진 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 현재 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 `Session.transaction` 어트리뷰트를 통해 사용할 수 있습니다.

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_transaction_create(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *transaction: [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")*) → None**
    새 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 생성될 때 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_transaction_create')
    def receive_after_transaction_create(session, transaction):
        "listen for the 'after_transaction_create' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 개별 데이터베이스 연결에서 트랜잭션이 시작될 때가 아니라 각 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 전체에 대해 발생한다는 점에서 [`SessionEvents.after_begin()`](#sqlalchemy.orm.SessionEvents.after_begin "sqlalchemy.orm.SessionEvents.after_begin")과 다릅니다. 또한 중첩된 트랜잭션과 하위 트랜잭션에 대해서도 호출되며, ([`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 정상적으로 동작한다고 가정하면) 항상 대응하는 [`SessionEvents.after_transaction_end()`](#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end") 이벤트와 짝을 이룹니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **transaction** –

        대상 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")입니다.

        이것이 “하위 트랜잭션”이나 SAVEPOINT가 아니라 가장 바깥쪽 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")인지 감지하려면 [`SessionTransaction.parent`](session_api.md#sqlalchemy.orm.SessionTransaction.parent "sqlalchemy.orm.SessionTransaction.parent") 어트리뷰트가 `None`인지 확인하세요:

        ```python
        @event.listens_for(session, "after_transaction_create")
        def after_transaction_create(session, transaction):
            if transaction.parent is None:
                ...  # work with top-level transaction
        ```

        [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 SAVEPOINT인지 감지하려면 [`SessionTransaction.nested`](session_api.md#sqlalchemy.orm.SessionTransaction.nested "sqlalchemy.orm.SessionTransaction.nested") 어트리뷰트를 사용하세요:

        ```python
        @event.listens_for(session, "after_transaction_create")
        def after_transaction_create(session, transaction):
            if transaction.nested:
                ...  # work with SAVEPOINT transaction
        ```

    더 보기

    [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")

    [`SessionEvents.after_transaction_end()`](#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)after_transaction_end(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *transaction: [SessionTransaction](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")*) → None**
    [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 범위가 끝날 때 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'after_transaction_end')
    def receive_after_transaction_end(session, transaction):
        "listen for the 'after_transaction_end' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 중첩된 트랜잭션과 하위 트랜잭션에 대한 것을 포함하여 사용 중인 모든 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체에 대응한다는 점에서 [`SessionEvents.after_commit()`](#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit")과 다르며, 항상 대응하는 [`SessionEvents.after_transaction_create()`](#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트와 짝을 이룹니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **transaction** –

        대상 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")입니다.

        이것이 “하위 트랜잭션”이나 SAVEPOINT가 아니라 가장 바깥쪽 [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")인지 감지하려면 [`SessionTransaction.parent`](session_api.md#sqlalchemy.orm.SessionTransaction.parent "sqlalchemy.orm.SessionTransaction.parent") 어트리뷰트가 `None`인지 확인하세요:

        ```python
        @event.listens_for(session, "after_transaction_create")
        def after_transaction_end(session, transaction):
            if transaction.parent is None:
                ...  # work with top-level transaction
        ```

        [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 SAVEPOINT인지 감지하려면 [`SessionTransaction.nested`](session_api.md#sqlalchemy.orm.SessionTransaction.nested "sqlalchemy.orm.SessionTransaction.nested") 어트리뷰트를 사용하세요:

        ```python
        @event.listens_for(session, "after_transaction_create")
        def after_transaction_end(session, transaction):
            if transaction.nested:
                ...  # work with SAVEPOINT transaction
        ```

    더 보기

    [`SessionTransaction`](session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")

    [`SessionEvents.after_transaction_create()`](#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)before_attach(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    인스턴스가 세션에 연결되기 전에 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'before_attach')
    def receive_before_attach(session, instance):
        "listen for the 'before_attach' event"

        # ... (event handling logic) ...
    ```

    이는 추가, 삭제 또는 병합으로 객체가 세션의 일부가 되기 전에 호출됩니다.

    더 보기

    [`SessionEvents.after_attach()`](#sqlalchemy.orm.SessionEvents.after_attach "sqlalchemy.orm.SessionEvents.after_attach")

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)before_commit(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")*) → None**
    커밋이 호출되기 전에 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'before_commit')
    def receive_before_commit(session):
        "listen for the 'before_commit' event"

        # ... (event handling logic) ...
    ```

    참고

    [`SessionEvents.before_commit()`](#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit") 훅은 플러시별로 호출되는 것이 *아닙니다*. 즉 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 트랜잭션 범위 안에서 데이터베이스에 SQL을 여러 번 내보낼 수 있습니다. 이러한 이벤트를 가로채려면 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush"), [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 또는 [`SessionEvents.after_flush_postexec()`](#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec") 이벤트를 사용하세요.

    **매개변수:**
      **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.

    더 보기

    [`SessionEvents.after_commit()`](#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit")

    [`SessionEvents.after_begin()`](#sqlalchemy.orm.SessionEvents.after_begin "sqlalchemy.orm.SessionEvents.after_begin")

    [`SessionEvents.after_transaction_create()`](#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create")

    [`SessionEvents.after_transaction_end()`](#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end")

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)before_flush(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *flush_context: [UOWTransaction](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction")*, *instances: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_O] | None*) → None**
    플러시 과정이 시작되기 전에 실행됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'before_flush')
    def receive_before_flush(session, flush_context, instances):
        "listen for the 'before_flush' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **flush_context** – 플러시의 세부 사항을 처리하는 내부 [`UOWTransaction`](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction") 객체입니다.
      - **instances** – 보통 `None`이며, [`Session.flush()`](session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 메서드에 전달할 수 있는 객체의 컬렉션입니다(이 사용법은 사용 중단되었다는 점에 유의하세요).

    더 보기

    [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush")

    [`SessionEvents.after_flush_postexec()`](#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec")

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)deleted_to_detached(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “삭제됨에서 분리됨으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'deleted_to_detached')
    def receive_deleted_to_detached(session, instance):
        "listen for the 'deleted_to_detached' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 삭제된 객체가 세션에서 제거될 때 호출됩니다. 이것이 발생하는 일반적인 경우는 객체가 삭제된 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 트랜잭션이 커밋될 때입니다. 객체는 삭제된 상태에서 분리된 상태로 이동합니다.

    플러시에서 삭제된 객체에 대해 [`Session.expunge_all()`](session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all") 또는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 이벤트가 호출될 때, 그리고 [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")를 통해 객체가 삭제된 상태에서 개별적으로 제거되는 경우에도 호출됩니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)deleted_to_persistent(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “삭제됨에서 영속으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'deleted_to_persistent')
    def receive_deleted_to_persistent(session, instance):
        "listen for the 'deleted_to_persistent' event"

        # ... (event handling logic) ...
    ```

    이 전환은 플러시에서 성공적으로 삭제된 객체가 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 호출로 인해 복원될 때만 발생합니다. 다른 상황에서는 이 이벤트가 호출되지 않습니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)detached_to_persistent(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “분리됨에서 영속으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'detached_to_persistent')
    def receive_detached_to_persistent(session, instance):
        "listen for the 'detached_to_persistent' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`SessionEvents.after_attach()`](#sqlalchemy.orm.SessionEvents.after_attach "sqlalchemy.orm.SessionEvents.after_attach") 이벤트를 특수화한 것으로, 이 특정 전환에 대해서만 호출됩니다. 일반적으로 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 호출 중에 호출되며, 객체가 이전에 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 않았다면 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 호출 중에도 호출됩니다(“deleted”로 표시된 객체는 플러시가 진행될 때까지 “영속” 상태로 유지된다는 점에 유의하세요).

    참고

    객체가 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 호출의 일부로 영속이 되면, 이 이벤트가 호출될 때 객체는 아직 삭제된 것으로 표시되지 **않습니다**. 삭제된 객체를 감지하려면 플러시가 진행된 후 [`SessionEvents.persistent_to_detached()`](#sqlalchemy.orm.SessionEvents.persistent_to_detached "sqlalchemy.orm.SessionEvents.persistent_to_detached") 이벤트에 전송되는 `deleted` 플래그를 확인하거나, 플러시 전에 삭제된 객체를 가로채야 하는 경우 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 이벤트 안에서 [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션을 확인하세요.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***attribute* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.SessionEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)do_orm_execute(*orm_execute_state: [ORMExecuteState](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")*) → None**
    ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 대신하여 발생하는 문 실행을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'do_orm_execute')
    def receive_do_orm_execute(orm_execute_state):
        "listen for the 'do_orm_execute' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드와 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 및 [`Session.scalar()`](session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar")와 같은 관련 메서드에서 호출되는 모든 최상위 SQL 문에 대해 호출됩니다. SQLAlchemy 1.4부터 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드와 관련 메서드 [`Session.scalars()`](session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars"), [`Session.scalar()`](session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar") 등을 통해 실행되는 모든 ORM 쿼리는 이 이벤트에 참여합니다. 이 이벤트 훅은 ORM 플러시 과정, 즉 [플러시](session_basics.md#session-flushing)에서 설명하는 과정 안에서 내부적으로 내보내지는 쿼리에는 적용되지 **않습니다**.

    참고

    [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅은 **ORM 문 실행에 대해서만** 실행되며, 이는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 및 비슷한 메서드를 통해 호출되는 문을 의미합니다. SQLAlchemy Core만으로 호출되는 문, 즉 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 직접 사용하여 호출되거나 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 관련되지 않고 다른 방식으로 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에서 유래하는 문에 대해서는 실행되지 **않습니다**. Core API를 사용하는지 ORM API를 사용하는지와 관계없이 **모든** SQL 실행을 가로채려면 [`ConnectionEvents.before_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 및 [`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 같은 [`ConnectionEvents`](../core/events.md#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")의 이벤트 훅을 참고하세요.

    또한 이 이벤트 훅은 ORM 플러시 과정, 즉 [플러시](session_basics.md#session-flushing)에서 설명하는 과정 안에서 내부적으로 내보내지는 쿼리에는 적용되지 **않습니다**. 플러시 과정 안의 단계를 가로채려면 [영속화 이벤트](session_events.md#session-persistence-events) 및 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)에서 설명하는 이벤트 훅을 참고하세요.

    이 이벤트는 `do_` 이벤트이며, 이는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드가 일반적으로 수행하는 연산을 대체할 수 있는 기능이 있음을 의미합니다. 의도된 용도에는 여러 데이터베이스 연결에서 같은 문을 호출하여 각각의 결과를 병합한 결과를 반환하거나, 문을 전혀 호출하지 않고 대신 캐시에서 데이터를 반환하려는 샤딩 및 결과 캐싱 방식이 포함됩니다.

    이 훅은 SQLAlchemy 1.4 이전에 서브클래싱할 수 있었던 `Query._execute_and_instances` 메서드의 사용을 대체하기 위한 것입니다.

    **매개변수:**
      **orm_execute_state** – 현재 실행에 관한 모든 정보와, 일반적으로 필요한 다른 정보를 도출하는 데 사용되는 도우미 함수를 포함하는 [`ORMExecuteState`](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")의 인스턴스입니다. 자세한 내용은 해당 객체를 참고하세요.

    더 보기

    [실행 이벤트](session_events.md#session-execute-events) - [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하는 방법에 관한 최상위 문서

    [`ORMExecuteState`](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState") - 호출될 문에 관한 모든 정보를 포함하는, [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트에 전달되는 객체. 현재 문, 옵션, 매개변수를 확장하는 인터페이스와 어느 시점에서든 문을 프로그래밍 방식으로 호출할 수 있게 하는 옵션도 제공합니다.

    [ORM 쿼리 이벤트](examples.md#examples-session-orm-events) - [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하는 예제를 포함합니다

    [Dogpile 캐싱](examples.md#examples-caching) - [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅을 활용하여 Dogpile 캐싱을 ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 통합하는 방법의 예제.

    [수평 샤딩](examples.md#examples-sharding) - 수평 샤딩 예제 / 확장은 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅에 의존하여 여러 백엔드에서 SQL 문을 호출하고 병합된 결과를 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)loaded_as_persistent(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “영속으로 로드됨” 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'loaded_as_persistent')
    def receive_loaded_as_persistent(session, instance):
        "listen for the 'loaded_as_persistent' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 ORM 로딩 과정 안에서 호출되며, [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 이벤트와 매우 비슷하게 호출됩니다. 그러나 여기의 이벤트는 매퍼나 클래스 계층 구조가 아니라 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스 또는 인스턴스에 연결할 수 있으며, 다른 세션 생명 주기 이벤트와 매끄럽게 통합됩니다. 이 이벤트가 호출될 때 객체는 세션의 아이덴티티 맵에 있음이 보장됩니다.

    참고

    이 이벤트는 즉시 로더가 완료되기 전일 수 있는 로더 과정 안에서 호출되며, 객체의 상태가 완전하지 않을 수 있습니다. 또한 객체에서 행 수준 새로 고침 연산을 호출하면 객체가 새 로더 컨텍스트에 놓여 기존 로드 컨텍스트를 방해합니다. 이 시나리오를 해결하기 위해 [`InstanceEvents.restore_load_context`](#sqlalchemy.orm.InstanceEvents.params.restore_load_context "sqlalchemy.orm.InstanceEvents")와 같은 방식으로 동작하는 [`SessionEvents.restore_load_context`](#sqlalchemy.orm.SessionEvents.params.restore_load_context "sqlalchemy.orm.SessionEvents") 매개변수를 활용하는 방법에 관한 배경 설명은 [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")의 참고 사항을 확인하세요.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)pending_to_persistent(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “대기에서 영속으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'pending_to_persistent')
    def receive_pending_to_persistent(session, instance):
        "listen for the 'pending_to_persistent' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 플러시 과정 안에서 호출되며, [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 이벤트 안에서 [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new") 컬렉션을 스캔하는 것과 비슷합니다. 그러나 이 경우 이벤트가 호출될 때 객체는 이미 영속 상태로 이동해 있습니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)pending_to_transient(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “대기에서 일시적으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'pending_to_transient')
    def receive_pending_to_transient(session, instance):
        "listen for the 'pending_to_transient' event"

        # ... (event handling logic) ...
    ```

    덜 일반적인 이 전환은 플러시되지 않은 대기 객체가 세션에서 제거될 때 발생합니다. 이는 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 트랜잭션을 롤백할 때, 또는 [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge") 메서드가 사용될 때 발생할 수 있습니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)persistent_to_deleted(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “영속에서 삭제됨으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'persistent_to_deleted')
    def receive_persistent_to_deleted(session, instance):
        "listen for the 'persistent_to_deleted' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 플러시 안에서 영속 객체의 아이덴티티가 데이터베이스에서 삭제될 때 호출되지만, 객체는 트랜잭션이 완료될 때까지 여전히 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 상태로 유지됩니다.

    트랜잭션이 롤백되면 객체는 다시 영속 상태로 이동하고 [`SessionEvents.deleted_to_persistent()`](#sqlalchemy.orm.SessionEvents.deleted_to_persistent "sqlalchemy.orm.SessionEvents.deleted_to_persistent") 이벤트가 호출됩니다. 트랜잭션이 커밋되면 객체는 분리되며, 이는 [`SessionEvents.deleted_to_detached()`](#sqlalchemy.orm.SessionEvents.deleted_to_detached "sqlalchemy.orm.SessionEvents.deleted_to_detached") 이벤트를 내보냅니다.

    [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드가 객체를 삭제된 것으로 표시하는 기본 공개 인터페이스이지만, 많은 객체는 캐스케이드 규칙으로 인해 삭제되며 이는 플러시 시점까지 항상 결정되지는 않는다는 점에 유의하세요. 따라서 플러시가 진행될 때까지는 삭제될 모든 객체를 포착할 방법이 없습니다. 그러므로 [`SessionEvents.persistent_to_deleted()`](#sqlalchemy.orm.SessionEvents.persistent_to_deleted "sqlalchemy.orm.SessionEvents.persistent_to_deleted") 이벤트는 플러시가 끝날 때 호출됩니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)persistent_to_detached(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “영속에서 분리됨으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'persistent_to_detached')
    def receive_persistent_to_detached(session, instance):
        "listen for the 'persistent_to_detached' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 영속 객체가 세션에서 제거될 때 호출됩니다. 다음을 포함하여 이를 일으키는 많은 조건이 있습니다.

    - [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge") 또는 [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 같은 메서드를 사용하는 경우
    - 객체가 해당 세션의 트랜잭션에 대한 INSERT 문의 일부였을 때 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출하는 경우

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.
      - **deleted** – 불리언입니다. True이면 이 객체가 삭제된 것으로 표시되고 플러시되었기 때문에 분리된 상태로 이동했음을 나타냅니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)persistent_to_transient(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “영속에서 일시적으로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'persistent_to_transient')
    def receive_persistent_to_transient(session, instance):
        "listen for the 'persistent_to_transient' event"

        # ... (event handling logic) ...
    ```

    덜 일반적인 이 전환은 플러시된 대기 객체가 세션에서 제거될 때 발생합니다. 이는 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 트랜잭션을 롤백할 때 발생할 수 있습니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

  ***method* [`sqlalchemy.orm.SessionEvents.`](#sqlalchemy.orm.SessionEvents)transient_to_pending(*session: [Session](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *instance: _O*) → None**
    특정 객체의 “일시적에서 대기로”의 전환을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSessionClassOrObject, 'transient_to_pending')
    def receive_transient_to_pending(session, instance):
        "listen for the 'transient_to_pending' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`SessionEvents.after_attach()`](#sqlalchemy.orm.SessionEvents.after_attach "sqlalchemy.orm.SessionEvents.after_attach") 이벤트를 특수화한 것으로, 이 특정 전환에 대해서만 호출됩니다. 일반적으로 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 호출 중에 호출됩니다.

    **매개변수:**
      - **session** – 대상 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")
      - **instance** – 연산 대상인 ORM 매핑된 인스턴스입니다.

    더 보기

    [객체 수명 주기 이벤트](session_events.md#session-lifecycle-events)

## 매퍼 이벤트

매퍼 이벤트 훅은 사용자 정의 클래스를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 매핑하는 핵심 구성 객체인 개별 또는 여러 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체와 관련하여 일어나는 일을 포괄합니다. [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 수준에서 발생하는 일의 종류는 다음과 같습니다.

- **객체별 영속성 연산** - 가장 널리 사용되는 매퍼 훅은 [`MapperEvents.before_insert()`](#sqlalchemy.orm.MapperEvents.before_insert "sqlalchemy.orm.MapperEvents.before_insert"), [`MapperEvents.after_update()`](#sqlalchemy.orm.MapperEvents.after_update "sqlalchemy.orm.MapperEvents.after_update") 등과 같은 작업 단위 훅입니다. 이러한 이벤트는 플러시 과정 안에서 객체별로 발생한다는 점에서 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")와 같은 더 큰 단위의 세션 수준 이벤트와 대조됩니다. 객체에 대한 더 세밀한 활동은 더 간단하지만 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 기능의 사용은 제한됩니다.
- **매퍼 구성 이벤트** - 매퍼 훅의 다른 주요 종류는 클래스가 매핑될 때, 매퍼가 완성될 때, 그리고 매퍼 집합이 서로를 참조하도록 구성될 때 발생하는 것입니다. 이러한 이벤트에는 개별 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 수준의 [`MapperEvents.instrument_class()`](#sqlalchemy.orm.MapperEvents.instrument_class "sqlalchemy.orm.MapperEvents.instrument_class"), [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured"), [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")와, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체 컬렉션 수준의 [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 및 [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")가 포함됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [MapperEvents](#sqlalchemy.orm.MapperEvents) | 매핑에 특정한 이벤트를 정의합니다. |

***class* sqlalchemy.orm.MapperEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  매핑에 특정한 이벤트를 정의합니다.

  e.g.:

  ```python
  from sqlalchemy import event

  def my_before_insert_listener(mapper, connection, target):
      # execute a stored procedure upon INSERT,
      # apply the value to the row to be inserted
      target.calculated_value = connection.execute(
          text("select my_special_function(%d)" % target.special_number)
      ).scalar()

  # associate the listener function with SomeClass,
  # to execute during the "before_insert" hook
  event.listen(SomeClass, "before_insert", my_before_insert_listener)
  ```

  사용할 수 있는 대상은 다음과 같습니다.

  - 매핑된 클래스
  - 매핑되었거나 매핑될 클래스의 매핑되지 않은 상위 클래스(`propagate=True` 플래그 사용)
  - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체
  - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스 자체는 모든 매퍼에 대한 수신을 나타냅니다.

  매퍼 이벤트는 객체 계측, 객체 로딩, 객체 영속성과 관련된 것을 포함하여 매퍼의 중요한 부분에 대한 훅을 제공합니다. 특히 영속성 메서드 [`MapperEvents.before_insert()`](#sqlalchemy.orm.MapperEvents.before_insert "sqlalchemy.orm.MapperEvents.before_insert")와 [`MapperEvents.before_update()`](#sqlalchemy.orm.MapperEvents.before_update "sqlalchemy.orm.MapperEvents.before_update")는 영속화되는 상태를 보강하는 데 널리 사용되는 곳입니다. 그러나 이러한 메서드는 여러 중대한 제한 사항과 함께 동작합니다. 플러시 중에 추가 데이터베이스 상태를 적용하기 위한 더 유연하고 사용자 친화적인 훅으로 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 및 [`SessionEvents.after_flush()`](#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 메서드를 검토하는 것이 좋습니다.

  [`MapperEvents`](#sqlalchemy.orm.MapperEvents "sqlalchemy.orm.MapperEvents")를 사용할 때 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수에 여러 수정자를 사용할 수 있습니다.

  **매개변수:**
    - **propagate=False** – True이면 이벤트 리스너는 이 리스너의 대상인 매퍼뿐만 아니라 모든 상속하는 매퍼 및/또는 상속하는 클래스의 매퍼에도 적용되어야 합니다.
    - **raw=False** – True이면 해당 이벤트 리스너 함수에 전달되는 “target” 인수는 매핑된 인스턴스 자체가 아니라 인스턴스의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 관리 객체입니다.
    - **retval=False** –

      True이면 사용자 정의 이벤트 함수에는 반환값이 있어야 하며, 그 목적은 이후의 이벤트 전파를 제어하거나 매퍼가 진행 중인 연산을 다른 방식으로 변경하는 것입니다. 가능한 반환값은 다음과 같습니다.

      - `sqlalchemy.orm.interfaces.EXT_CONTINUE` - 이벤트 처리를 정상적으로 계속합니다.
      - `sqlalchemy.orm.interfaces.EXT_STOP` - 체인의 이후 모든 이벤트 핸들러를 취소합니다.
      - 기타 값 - 특정 리스너가 지정하는 반환값.

  | Member Name | 설명 |
  | --- | --- |
  | [after_configured](#sqlalchemy.orm.MapperEvents.after_configured)() | 일련의 매퍼가 구성된 후 호출됩니다. |
  | [after_delete](#sqlalchemy.orm.MapperEvents.after_delete)() | 인스턴스에 대응하는 DELETE 문이 내보내진 후 해당 객체 인스턴스를 받습니다. |
  | [after_insert](#sqlalchemy.orm.MapperEvents.after_insert)() | 인스턴스에 대응하는 INSERT 문이 내보내진 후 해당 객체 인스턴스를 받습니다. |
  | [after_mapper_constructed](#sqlalchemy.orm.MapperEvents.after_mapper_constructed)() | [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 완전히 생성되었을 때 클래스와 매퍼를 받습니다. |
  | [after_update](#sqlalchemy.orm.MapperEvents.after_update)() | 인스턴스에 대응하는 UPDATE 문이 내보내진 후 해당 객체 인스턴스를 받습니다. |
  | [before_configured](#sqlalchemy.orm.MapperEvents.before_configured)() | 일련의 매퍼가 구성되기 전에 호출됩니다. |
  | [before_delete](#sqlalchemy.orm.MapperEvents.before_delete)() | 인스턴스에 대응하는 DELETE 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다. |
  | [before_insert](#sqlalchemy.orm.MapperEvents.before_insert)() | 인스턴스에 대응하는 INSERT 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다. |
  | [before_mapper_configured](#sqlalchemy.orm.MapperEvents.before_mapper_configured)() | 특정 매퍼가 구성되기 직전에 호출됩니다. |
  | [before_update](#sqlalchemy.orm.MapperEvents.before_update)() | 인스턴스에 대응하는 UPDATE 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다. |
  | [dispatch](#sqlalchemy.orm.MapperEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [instrument_class](#sqlalchemy.orm.MapperEvents.instrument_class)() | 매퍼가 처음 생성될 때, 매핑된 클래스에 계측이 적용되기 전에 클래스를 받습니다. |
  | [mapper_configured](#sqlalchemy.orm.MapperEvents.mapper_configured)() | [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 호출의 범위 안에서 특정 매퍼가 자체 구성을 완료했을 때 호출됩니다. |

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)after_configured() → None**
    일련의 매퍼가 구성된 후 호출됩니다.

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 호출될 때마다 함수가 작업을 완료한 후 호출됩니다. [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")는 일반적으로 매핑이 처음 사용될 때, 그리고 새 매퍼가 사용 가능해지고 새 매퍼의 사용이 감지될 때마다 자동으로 호출됩니다.

    이와 비슷한 이벤트로는 일련의 매퍼가 구성되기 전에 호출되는 [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")와, 둘 다 매퍼별로 호출되는 [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 및 [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")가 있습니다.

    이 이벤트는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스에**만** 적용할 수 있으며, 개별 매핑이나 매핑된 클래스에는 적용할 수 없습니다:

    ```python
    from sqlalchemy.orm import Mapper

    @event.listens_for(Mapper, "after_configured")
    def go(): ...
    ```

    일반적으로 이 이벤트는 애플리케이션당 한 번 호출되지만, 실제로는 새 매퍼가 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 호출의 영향을 받을 때마다 두 번 이상 호출될 수 있습니다. 기존 매핑이 이미 사용된 후 새 매핑이 생성되면 이 이벤트가 다시 호출될 가능성이 높습니다.

    더 보기

    [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured")

    [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")

    [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")

    [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)after_delete(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 DELETE 문이 내보내진 후 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'after_delete')
    def receive_after_delete(mapper, connection, target):
        "listen for the 'after_delete' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 주어진 연결에서 추가 SQL 문을 내보내고, 삭제 이벤트와 관련된 애플리케이션별 기록 관리를 수행하는 데 사용됩니다.

    이 이벤트는 흔히 이전 단계에서 DELETE 문이 한 번에 내보내진 후 같은 클래스의 객체 묶음에 대해 호출됩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 DELETE 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 삭제되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)after_insert(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 INSERT 문이 내보내진 후 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'after_insert')
    def receive_after_insert(mapper, connection, target):
        "listen for the 'after_insert' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 INSERT가 발생한 후 인스턴스의 Python 내에만 있는 상태를 수정하고, 주어진 연결에서 추가 SQL 문을 내보내는 데 사용됩니다.

    이 이벤트는 흔히 이전 단계에서 INSERT 문이 한 번에 내보내진 후 같은 클래스의 객체 묶음에 대해 호출됩니다. 이것이 바람직하지 않은 극히 드문 경우에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 `batch=False`로 구성할 수 있으며, 이 경우 인스턴스 묶음이 개별적인(그리고 성능이 더 낮은) 이벤트->영속화->이벤트 단계로 나뉩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 INSERT 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 영속화되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)after_mapper_constructed(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *class_: Type[_O]*) → None**
    [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 완전히 생성되었을 때 클래스와 매퍼를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'after_mapper_constructed')
    def receive_after_mapper_constructed(mapper, class_):
        "listen for the 'after_mapper_constructed' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 초기 생성자가 완료된 후 호출됩니다. 이는 [`MapperEvents.instrument_class()`](#sqlalchemy.orm.MapperEvents.instrument_class "sqlalchemy.orm.MapperEvents.instrument_class") 이벤트 후, 그리고 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 인수를 처음으로 처리하여 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체의 컬렉션을 생성한 후 발생하며, 이 컬렉션은 [`Mapper.get_property()`](mapping_api.md#sqlalchemy.orm.Mapper.get_property "sqlalchemy.orm.Mapper.get_property") 메서드와 [`Mapper.iterate_properties`](mapping_api.md#sqlalchemy.orm.Mapper.iterate_properties "sqlalchemy.orm.Mapper.iterate_properties") 어트리뷰트를 통해 접근할 수 있습니다.

    이 이벤트는 [`registry.configure()`](mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 과정 안이 아니라 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 생성자 안에서 호출된다는 점에서 [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 이벤트와 다릅니다. 현재 이 이벤트는 이 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 생성에 대한 응답으로, 다음에 [`registry.configure()`](mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")가 실행될 때 같은 구성 단계의 일부가 될 추가 매핑된 클래스를 생성하려는 핸들러에 적절한 유일한 이벤트입니다.

    버전 2.0.2에 추가.

    더 보기

    [객체 버전 관리](examples.md#examples-versioning) - 객체의 변경 감사 이력을 기록하는 새 매퍼를 생성하기 위해 [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 이벤트를 사용하는 방법을 보여 주는 예제.

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)after_update(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 UPDATE 문이 내보내진 후 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'after_update')
    def receive_after_update(mapper, connection, target):
        "listen for the 'after_update' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 UPDATE가 발생한 후 인스턴스의 Python 내에만 있는 상태를 수정하고, 주어진 연결에서 추가 SQL 문을 내보내는 데 사용됩니다.

    이 메서드는 *열 기반 어트리뷰트에 순 변경이 없는 것까지 포함하여* “더티”로 표시되었고 UPDATE 문이 진행되지 않은 모든 인스턴스에 대해 호출됩니다. 객체는 열 기반 어트리뷰트 중 하나에 “어트리뷰트 설정” 연산이 호출되거나 컬렉션 중 하나가 수정될 때 더티로 표시됩니다. 업데이트 시점에 순 변경이 있는 열 기반 어트리뷰트가 없으면 UPDATE 문이 실행되지 않습니다. 이는 인스턴스가 [`MapperEvents.after_update()`](#sqlalchemy.orm.MapperEvents.after_update "sqlalchemy.orm.MapperEvents.after_update")에 전송되는 것이 UPDATE 문이 실행되었음을 보장하지 *않는다*는 의미입니다.

    객체의 열 기반 어트리뷰트에 순 변경이 있어 UPDATE 문이 발생했는지 감지하려면 `object_session(instance).is_modified(instance, include_collections=False)`를 사용하세요.

    이 이벤트는 흔히 이전 단계에서 UPDATE 문이 한 번에 내보내진 후 같은 클래스의 객체 묶음에 대해 호출됩니다. 이것이 바람직하지 않은 극히 드문 경우에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 `batch=False`로 구성할 수 있으며, 이 경우 인스턴스 묶음이 개별적인(그리고 성능이 더 낮은) 이벤트->영속화->이벤트 단계로 나뉩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 UPDATE 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 영속화되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)before_configured() → None**
    일련의 매퍼가 구성되기 전에 호출됩니다.

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 호출될 때마다 함수가 작업을 수행하기 전에 호출됩니다. [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")는 일반적으로 매핑이 처음 사용될 때, 그리고 새 매퍼가 사용 가능해지고 새 매퍼의 사용이 감지될 때마다 자동으로 호출됩니다.

    이와 비슷한 이벤트로는 일련의 매퍼가 구성된 후 호출되는 [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")와, 둘 다 매퍼별로 호출되는 [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 및 [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")가 있습니다.

    이 이벤트는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스에**만** 적용할 수 있으며, 개별 매핑이나 매핑된 클래스에는 적용할 수 없습니다:

    ```python
    from sqlalchemy.orm import Mapper

    @event.listens_for(Mapper, "before_configured")
    def go(): ...
    ```

    일반적으로 이 이벤트는 애플리케이션당 한 번 호출되지만, 실제로는 새 매퍼가 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 호출의 영향을 받을 때마다 두 번 이상 호출될 수 있습니다. 기존 매핑이 이미 사용된 후 새 매핑이 생성되면 이 이벤트가 다시 호출될 가능성이 높습니다.

    더 보기

    [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured")

    [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")

    [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")

    [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)before_delete(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 DELETE 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'before_delete')
    def receive_before_delete(mapper, connection, target):
        "listen for the 'before_delete' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 주어진 연결에서 추가 SQL 문을 내보내고, 삭제 이벤트와 관련된 애플리케이션별 기록 관리를 수행하는 데 사용됩니다.

    이 이벤트는 흔히 이후 단계에서 DELETE 문이 한 번에 내보내지기 전에 같은 클래스의 객체 묶음에 대해 호출됩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 DELETE 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 삭제되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)before_insert(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 INSERT 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'before_insert')
    def receive_before_insert(mapper, connection, target):
        "listen for the 'before_insert' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 INSERT가 발생하기 전에 인스턴스의 객체 관련이 아닌 로컬 어트리뷰트를 수정하고, 주어진 연결에서 추가 SQL 문을 내보내는 데 사용됩니다.

    이 이벤트는 흔히 이후 단계에서 INSERT 문이 한 번에 내보내지기 전에 같은 클래스의 객체 묶음에 대해 호출됩니다. 이것이 바람직하지 않은 극히 드문 경우에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를 `batch=False`로 구성할 수 있으며, 이 경우 인스턴스 묶음이 개별적인(그리고 성능이 더 낮은) 이벤트->영속화->이벤트 단계로 나뉩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 INSERT 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 영속화되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)before_mapper_configured(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *class_: Type[_O]*) → None**
    특정 매퍼가 구성되기 직전에 호출됩니다.

    [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 아직 구성되지 않은 매퍼의 현재 리스트를 진행하면서 만나는 각 매퍼에 대해 호출됩니다. 구성이 발생한 후가 아니라 발생하기 직전에 호출된다는 점을 제외하면 [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured") 이벤트와 비슷합니다.

    [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 이벤트에는 특정 매퍼의 구성 단계를 강제로 건너뛰게 할 수 있는 특별한 기능이 포함되어 있습니다. 이 기능을 사용하려면 `retval=True` 매개변수를 사용하여 이벤트를 설정하고, 매퍼를 구성되지 않은 상태로 두어야 함을 나타내는 `interfaces.EXT_SKIP` 심볼을 반환하세요:

    ```python
    from sqlalchemy import event
    from sqlalchemy.orm import EXT_SKIP
    from sqlalchemy.orm import DeclarativeBase

    class DontConfigureBase(DeclarativeBase):
        pass

    @event.listens_for(
        DontConfigureBase,
        "before_mapper_configured",
        # support return values for the event
        retval=True,
        # propagate the listener to all subclasses of
        # DontConfigureBase
        propagate=True,
    )
    def dont_configure(mapper, cls):
        return EXT_SKIP
    ```

    더 보기

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")

    [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")

    [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

    [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured")

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)before_update(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *connection: [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *target: _O*) → None**
    인스턴스에 대응하는 UPDATE 문이 내보내지기 전에 해당 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'before_update')
    def receive_before_update(mapper, connection, target):
        "listen for the 'before_update' event"

        # ... (event handling logic) ...
    ```

    참고

    이 이벤트는 [세션 플러시 연산](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM DML 연산에는 적용되지 **않습니다**. ORM DML 이벤트를 가로채려면 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하세요.

    이 이벤트는 UPDATE가 발생하기 전에 인스턴스의 객체 관련이 아닌 로컬 어트리뷰트를 수정하고, 주어진 연결에서 추가 SQL 문을 내보내는 데 사용됩니다.

    이 메서드는 *열 기반 어트리뷰트에 순 변경이 없는 것까지 포함하여* “더티”로 표시된 모든 인스턴스에 대해 호출됩니다. 객체는 열 기반 어트리뷰트 중 하나에 “어트리뷰트 설정” 연산이 호출되거나 컬렉션 중 하나가 수정될 때 더티로 표시됩니다. 업데이트 시점에 순 변경이 있는 열 기반 어트리뷰트가 없으면 UPDATE 문이 실행되지 않습니다. 이는 인스턴스가 [`MapperEvents.before_update()`](#sqlalchemy.orm.MapperEvents.before_update "sqlalchemy.orm.MapperEvents.before_update")에 전송되는 것이 UPDATE 문이 실행됨을 보장하지 *않는다*는 의미입니다. 다만 여기서 값의 순 변경이 존재하도록 어트리뷰트를 수정하여 결과에 영향을 줄 수 있습니다.

    객체의 열 기반 어트리뷰트에 순 변경이 있어 UPDATE 문을 생성할지 감지하려면 `object_session(instance).is_modified(instance, include_collections=False)`를 사용하세요.

    이 이벤트는 흔히 이후 단계에서 UPDATE 문이 한 번에 내보내지기 전에 같은 클래스의 객체 묶음에 대해 호출됩니다. 이것이 바람직하지 않은 극히 드문 경우에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 `batch=False`로 구성할 수 있으며, 이 경우 인스턴스 묶음이 개별적인(그리고 성능이 더 낮은) 이벤트->영속화->이벤트 단계로 나뉩니다.

    경고

    매퍼 수준 플러시 이벤트는 연산 대상 행에 로컬인 어트리뷰트에 대한 **매우 제한된 연산**과, 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 모든 SQL을 내보내는 것만 허용합니다. 이러한 메서드의 사용 지침은 [매퍼 수준 플러시 이벤트](session_events.md#session-persistence-mapper)의 참고 사항을 **반드시 끝까지 읽으세요**. 일반적으로 플러시 시의 일반적인 변경에는 [`SessionEvents.before_flush()`](#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 메서드를 사용하는 것이 좋습니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **connection** – 이 인스턴스의 UPDATE 문을 내보내는 데 사용되는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이는 이 인스턴스에 특정한 대상 데이터베이스의 현재 트랜잭션에 대한 핸들을 제공합니다.
      - **target** – 영속화되는 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.

    **반환:**
      이 이벤트는 반환값을 지원하지 않습니다.

    더 보기

    [영속화 이벤트](session_events.md#session-persistence-events)

  ***attribute* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.MapperEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)instrument_class(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *class_: Type[_O]*) → None**
    매퍼가 처음 생성될 때, 매핑된 클래스에 계측이 적용되기 전에 클래스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'instrument_class')
    def receive_instrument_class(mapper, class_):
        "listen for the 'instrument_class' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 매퍼 생성의 가장 이른 단계입니다. 매퍼의 대부분의 어트리뷰트는 아직 초기화되지 않았습니다. [`Mapper.attrs`](mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") 컬렉션과 같은 기본 상태를 사용할 수 있는 초기 매퍼 생성 안에서 이벤트를 받으려면 [`MapperEvents.after_mapper_constructed()`](#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed") 이벤트가 더 나은 선택일 수 있습니다.

    이 리스너는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스 전체에 적용하거나, 매핑될 클래스의 기반 역할을 하는 매핑되지 않은 모든 클래스에 (`propagate=True` 플래그를 사용하여) 적용할 수 있습니다:

    ```python
    Base = declarative_base()

    @event.listens_for(Base, "instrument_class", propagate=True)
    def on_new_class(mapper, cls_):
        "..."
    ```

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **class_** – 매핑된 클래스입니다.

    더 보기

    [`MapperEvents.after_mapper_constructed()`](#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed")

  ***method* [`sqlalchemy.orm.MapperEvents.`](#sqlalchemy.orm.MapperEvents)mapper_configured(*mapper: [Mapper](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_O]*, *class_: Type[_O]*) → None**
    [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 호출의 범위 안에서 특정 매퍼가 자체 구성을 완료했을 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'mapper_configured')
    def receive_mapper_configured(mapper, class_):
        "listen for the 'mapper_configured' event"

        # ... (event handling logic) ...
    ```

    [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured") 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 아직 구성되지 않은 매퍼의 현재 리스트를 진행하면서 만나는 각 매퍼에 대해 호출됩니다. [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")는 일반적으로 매핑이 처음 사용될 때, 그리고 새 매퍼가 사용 가능해지고 새 매퍼의 사용이 감지될 때마다 자동으로 호출됩니다.

    이벤트가 호출될 때 매퍼는 최종 상태여야 하지만, 다른 매퍼에서 호출될 수 있는 **backref는 포함하지 않습니다**. 이는 구성 연산 안에서 아직 대기 중일 수 있습니다. 대신 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 인수를 통해 구성된 양방향 관계는 완전히 사용할 수 *있습니다*. 이 스타일의 관계는 존재를 알기 위해 아직 구성되지 않았을 수 있는 다른 매퍼에 의존하지 않기 때문입니다.

    다른 매핑에만 정의된 backref를 포함하여 **모든** 매퍼가 준비되었음이 보장되는 이벤트가 필요하면 [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트를 사용하세요. 이 이벤트는 알려진 모든 매핑이 완전히 구성된 후에만 호출됩니다.

    [`MapperEvents.mapper_configured()`](#sqlalchemy.orm.MapperEvents.mapper_configured "sqlalchemy.orm.MapperEvents.mapper_configured") 이벤트는 [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 또는 [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트와 달리 각 매퍼/클래스에 대해 개별적으로 호출되며, 매퍼가 이벤트 자체에 전달됩니다. 또한 특정 매퍼에 대해 정확히 한 번 호출됩니다. 따라서 이 이벤트는 특정 매퍼별로 한 번만 호출되는 것이 유리하고 “backref” 구성이 반드시 준비되어 있을 필요는 없는 구성 단계에 유용합니다.

    **매개변수:**
      - **mapper** – 이 이벤트의 대상인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **class_** – 매핑된 클래스입니다.

    더 보기

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")

    [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")

    [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

    [`MapperEvents.before_mapper_configured()`](#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured")

## 레지스트리 이벤트

레지스트리 이벤트 훅은 특정 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")와 관련하여 일어나는 일을 나타냅니다. 여기에는 구성 이벤트 [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured") 및 [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")와, 타입 해석을 사용자 정의하는 훅 [`RegistryEvents.resolve_type_annotation()`](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation")이 포함됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [RegistryEvents](#sqlalchemy.orm.RegistryEvents) | [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 생명 주기에 특정한 이벤트를 정의합니다. |
| [TypeResolve](#sqlalchemy.orm.TypeResolve) | [`RegistryEvents.resolve_type_annotation()`](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 이벤트의 주 인수입니다. |

***class* sqlalchemy.orm.RegistryEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 생명 주기에 특정한 이벤트를 정의합니다.

  [`RegistryEvents`](#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents") 클래스는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체의 생명 주기와 동작에 특정한 이벤트를 정의합니다.

  e.g.:

  ```python
  from typing import Any

  from sqlalchemy import event
  from sqlalchemy.orm import registry
  from sqlalchemy.orm import TypeResolve
  from sqlalchemy.types import TypeEngine

  reg = registry()

  @event.listens_for(reg, "resolve_type_annotation")
  def resolve_custom_type(
      resolve_type: TypeResolve,
  ) -> TypeEngine[Any] | None:
      if python_type is MyCustomType:
          return MyCustomSQLType()
      return None
  ```

  [`RegistryEvents`](#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents")가 정의하는 이벤트에는 [`RegistryEvents.resolve_type_annotation()`](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation"), [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured"), [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")가 포함됩니다. 이러한 이벤트는 앞의 예제와 같이 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에 적용할 수 있을 뿐만 아니라 선언형 기본 클래스에 직접 적용할 수도 있으며, 이 경우 이벤트가 적용될 레지스트리를 자동으로 찾습니다:

  ```python
  from typing import Any

  from sqlalchemy import event
  from sqlalchemy.orm import DeclarativeBase
  from sqlalchemy.orm import registry as RegistryType
  from sqlalchemy.orm import TypeResolve
  from sqlalchemy.types import TypeEngine

  class Base(DeclarativeBase):
      pass

  @event.listens_for(Base, "resolve_type_annotation")
  def resolve_custom_type(
      resolve_type: TypeResolve,
  ) -> TypeEngine[Any] | None:
      if resolve_type.resolved_type is MyCustomType:
          return MyCustomSQLType()
      else:
          return None

  @event.listens_for(Base, "after_configured")
  def after_base_configured(registry: RegistryType) -> None:
      print(f"Registry {registry} fully configured")
  ```

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [after_configured](#sqlalchemy.orm.RegistryEvents.after_configured)() | 이 레지스트리의 일련의 매퍼가 구성된 후 호출됩니다. |
  | [before_configured](#sqlalchemy.orm.RegistryEvents.before_configured)() | 이 레지스트리의 일련의 매퍼가 구성되기 전에 호출됩니다. |
  | [dispatch](#sqlalchemy.orm.RegistryEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [resolve_type_annotation](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation)() | 타입 어노테이션 해석을 가로채고 사용자 정의합니다. |

  ***method* [`sqlalchemy.orm.RegistryEvents.`](#sqlalchemy.orm.RegistryEvents)after_configured(*registry: [registry](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")*) → None**
    이 레지스트리의 일련의 매퍼가 구성된 후 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeRegistry, 'after_configured')
    def receive_after_configured(registry):
        "listen for the 'after_configured' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 완료되고 이 레지스트리에 구성 과정의 일부였던 매퍼가 있을 때마다 호출됩니다.

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트 훅과 비교하면 이 이벤트는 전역적으로 모든 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체에 대한 것이 아니라 특정 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 안의 매퍼에 국한됩니다.

    **매개변수:**
      **registry** – [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 인스턴스입니다.

    버전 2.1에 추가.

    더 보기

    [`RegistryEvents.before_configured()`](#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")

  ***method* [`sqlalchemy.orm.RegistryEvents.`](#sqlalchemy.orm.RegistryEvents)before_configured(*registry: [registry](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")*) → None**
    이 레지스트리의 일련의 매퍼가 구성되기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeRegistry, 'before_configured')
    def receive_before_configured(registry):
        "listen for the 'before_configured' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`configure_mappers()`](mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수가 호출되고 이 레지스트리에 구성 과정의 일부인 매퍼가 있을 때마다 호출됩니다.

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 이벤트 훅과 비교하면 이 이벤트는 전역적으로 모든 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체에 대한 것이 아니라 특정 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 안의 매퍼에 국한됩니다.

    **매개변수:**
      **registry** – [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 인스턴스입니다.

    버전 2.1에 추가.

    더 보기

    [`RegistryEvents.after_configured()`](#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")

    [`MapperEvents.before_configured()`](#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured")

    [`MapperEvents.after_configured()`](#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured")

  ***attribute* [`sqlalchemy.orm.RegistryEvents.`](#sqlalchemy.orm.RegistryEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.RegistryEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.orm.RegistryEvents.`](#sqlalchemy.orm.RegistryEvents)resolve_type_annotation(*resolve_type: [TypeResolve](#sqlalchemy.orm.TypeResolve "sqlalchemy.orm.decl_api.TypeResolve")*) → Any | None**
    타입 어노테이션 해석을 가로채고 사용자 정의합니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeRegistry, 'resolve_type_annotation')
    def receive_resolve_type_annotation(resolve_type):
        "listen for the 'resolve_type_annotation' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 Python 타입 어노테이션을 SQLAlchemy 타입으로 해석하려고 할 때 발생합니다. 이는 중첩된 [**PEP 695**](https://peps.python.org/pep-0695/) 타입 별칭과 같은 고급 타입 지정 시나리오를 처리하는 데 특히 유용합니다.

    [`RegistryEvents.resolve_type_annotation()`](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 이벤트는 이벤트가 설정될 때 자동으로 `retval=True`를 설정하므로, 구현하는 함수는 해석된 타입을 반환하거나, 해석된 타입이 없으며 타입의 기본 해석을 진행해야 함을 나타내는 `None`을 반환할 수 있습니다.

    **매개변수:**
      **resolve_type** – 레지스트리와 그 해석 함수에 대한 링크를 포함하여 타입에 관한 모든 관련 정보를 담고 있는 [`TypeResolve`](#sqlalchemy.orm.TypeResolve "sqlalchemy.orm.TypeResolve") 객체입니다.

    **반환:**
      주어진 Python 타입에 사용할 SQLAlchemy 타입입니다. `None`이 반환되면 거기서부터 기본 해석 동작이 진행됩니다.

    버전 2.1에 추가.

    더 보기

    [이벤트를 사용해 프로그래밍 방식으로 타입 해석하기](declarative_tables.md#orm-declarative-resolve-type-event)

***class* sqlalchemy.orm.TypeResolve**
  [`RegistryEvents.resolve_type_annotation()`](#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation") 이벤트의 주 인수입니다.

  이 객체는 Python 타입을 SQLAlchemy 타입으로 해석하는 데 필요한 모든 정보를 포함합니다. [`TypeResolve.resolved_type`](#sqlalchemy.orm.TypeResolve.resolved_type "sqlalchemy.orm.TypeResolve.resolved_type")은 일반적으로 해석되는 주 타입입니다. 현재 타입 맵에 대해 임의의 Python 타입을 해석하려면 [`TypeResolve.resolve()`](#sqlalchemy.orm.TypeResolve.resolve "sqlalchemy.orm.TypeResolve.resolve") 메서드를 사용할 수 있습니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [cls](#sqlalchemy.orm.TypeResolve.cls) | 선언형 매핑 중에 처리되는 클래스 |
  | [key](#sqlalchemy.orm.TypeResolve.key) | 처리되는 ORM 매핑된 어트리뷰트의 문자열 이름 |
  | [pep_593_resolved_argument](#sqlalchemy.orm.TypeResolve.pep_593_resolved_argument) | 타입이 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 구성 요소를 참조한 경우 그 구성 요소에서 추출한 타입입니다. |
  | [pep_695_resolved_value](#sqlalchemy.orm.TypeResolve.pep_695_resolved_value) | 원시 타입이 [**PEP 695**](https://peps.python.org/pep-0695/) 타입을 참조한 경우 원시 [**PEP 695**](https://peps.python.org/pep-0695/) 타입이 참조하는, optional을 제거한 타입입니다. |
  | [raw_pep_593_type](#sqlalchemy.orm.TypeResolve.raw_pep_593_type) | 원시 타입이 참조한 경우 optional을 제거한 [**PEP 593**](https://peps.python.org/pep-0593/) 타입입니다. |
  | [raw_pep_695_type](#sqlalchemy.orm.TypeResolve.raw_pep_695_type) | 원시 타입이 참조한 경우 optional을 제거한 [**PEP 695**](https://peps.python.org/pep-0695/) 타입입니다. |
  | [raw_type](#sqlalchemy.orm.TypeResolve.raw_type) | 어트리뷰트의 어노테이션에서 직접 가져온 타입 어노테이션 객체입니다. |
  | [registry](#sqlalchemy.orm.TypeResolve.registry) | 사용 중인 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") |
  | [resolve](#sqlalchemy.orm.TypeResolve.resolve)() | [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 type_annotation_map을 사용하여 주어진 python 타입을 해석합니다. |
  | [resolved_type](#sqlalchemy.orm.TypeResolve.resolved_type) | [**PEP 695**](https://peps.python.org/pep-0695/) 및 [**PEP 593**](https://peps.python.org/pep-0593/) 간접 참조를 고려한 후의, optional을 제거한 “해석된” 타입입니다. |

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)cls*: Any***
    선언형 매핑 중에 처리되는 클래스

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)key*: str***
    처리되는 ORM 매핑된 어트리뷰트의 문자열 이름

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)pep_593_resolved_argument*: _MatchedOnType | None***
    타입이 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 구성 요소를 참조한 경우 그 구성 요소에서 추출한 타입입니다.

    있으면 이 타입은 [`TypeResolve.resolved_type`](#sqlalchemy.orm.TypeResolve.resolved_type "sqlalchemy.orm.TypeResolve.resolved_type")과 같습니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)pep_695_resolved_value*: _MatchedOnType | None***
    원시 타입이 [**PEP 695**](https://peps.python.org/pep-0695/) 타입을 참조한 경우 원시 [**PEP 695**](https://peps.python.org/pep-0695/) 타입이 참조하는, optional을 제거한 타입입니다.

    있고 [**PEP 593**](https://peps.python.org/pep-0593/) 타입이 없으면 이 타입은 [`TypeResolve.resolved_type`](#sqlalchemy.orm.TypeResolve.resolved_type "sqlalchemy.orm.TypeResolve.resolved_type")과 같습니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)raw_pep_593_type*: GenericProtocol[Any] | None***
    원시 타입이 참조한 경우 optional을 제거한 [**PEP 593**](https://peps.python.org/pep-0593/) 타입입니다.

    이는 `Annotated` 객체를 참조합니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)raw_pep_695_type*: TypeAliasType | None***
    원시 타입이 참조한 경우 optional을 제거한 [**PEP 695**](https://peps.python.org/pep-0695/) 타입입니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)raw_type*: _MatchedOnType***
    어트리뷰트의 어노테이션에서 직접 가져온 타입 어노테이션 객체입니다.

    원시 타입은 optional이 제거되지 않으므로, 원시 타입보다는 [`TypeResolve.resolved_type`](#sqlalchemy.orm.TypeResolve.resolved_type "sqlalchemy.orm.TypeResolve.resolved_type") 또는 [`TypeResolve.pep_593_resolved_argument`](#sqlalchemy.orm.TypeResolve.pep_593_resolved_argument "sqlalchemy.orm.TypeResolve.pep_593_resolved_argument")나 [`TypeResolve.pep_695_resolved_value`](#sqlalchemy.orm.TypeResolve.pep_695_resolved_value "sqlalchemy.orm.TypeResolve.pep_695_resolved_value") 중 하나를 확인하는 것이 좋습니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)registry*: [registry](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")***
    사용 중인 [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")

  ***method* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)resolve(*python_type: _MatchedOnType*) → sqltypes.TypeEngine[Any] | None**
    [`registry`](mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 type_annotation_map을 사용하여 주어진 python 타입을 해석합니다.

    **매개변수:**
      **python_type** – Python 타입입니다(예: `int`, `str` 등). `sqlalchemy.orm.registry_type_annotation_map`에 있는 모든 타입 객체는 `None`이 아닌 결과를 생성해야 합니다.

    **반환:**
      SQLAlchemy [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인스턴스(예: [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 등)이거나, 일치하는 타입이 없음을 나타내는 `None`입니다.

  ***attribute* [`sqlalchemy.orm.TypeResolve.`](#sqlalchemy.orm.TypeResolve)resolved_type*: _MatchedOnType***
    [**PEP 695**](https://peps.python.org/pep-0695/) 및 [**PEP 593**](https://peps.python.org/pep-0593/) 간접 참조를 고려한 후의, optional을 제거한 “해석된” 타입입니다.

    - 어노테이션이 일반 Python 타입이나 단순한 별칭(예: `Mapped[int]`)이면 resolved_type은 `int`입니다
    - 어노테이션이 일반 Python 타입이나 단순한 별칭을 참조하는 [**PEP 695**](https://peps.python.org/pep-0695/) 타입을 참조하면(예: `type MyType = int` 다음에 `Mapped[MyType]`), 타입은 [**PEP 695**](https://peps.python.org/pep-0695/) 타입의 `__value__`(예: `int`)를 참조하며, 이는 [`TypeResolve.pep_695_resolved_value`](#sqlalchemy.orm.TypeResolve.pep_695_resolved_value "sqlalchemy.orm.TypeResolve.pep_695_resolved_value")와 같습니다.
    - 어노테이션이 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 객체를 참조하거나 다시 [**PEP 593**](https://peps.python.org/pep-0593/) 타입을 참조하는 [**PEP 695**](https://peps.python.org/pep-0695/) 타입 별칭을 참조하면, 타입은 `Annotated` 안의 내부 타입입니다. 예를 들어 `MyType = Annotated[float, mapped_column(...)]`과 `Mapped[MyType]`의 경우 `float`가 되며, 이는 [`TypeResolve.pep_593_resolved_argument`](#sqlalchemy.orm.TypeResolve.pep_593_resolved_argument "sqlalchemy.orm.TypeResolve.pep_593_resolved_argument")와 같습니다.

## 인스턴스 이벤트

인스턴스 이벤트는 [일시적(transient)](../glossary.md#term-transient) 객체로 인스턴스화될 때, 데이터베이스에서 로드되어 [영속(persistent)](../glossary.md#term-persistent) 객체가 될 때, 그리고 객체에서 데이터베이스 새로 고침 또는 만료 연산이 발생할 때를 포함하여 ORM 매핑된 인스턴스의 생성에 초점을 맞춥니다.

| 객체 이름 | 설명 |
| --- | --- |
| [InstanceEvents](#sqlalchemy.orm.InstanceEvents) | 객체 생명 주기에 특정한 이벤트를 정의합니다. |

***class* sqlalchemy.orm.InstanceEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  객체 생명 주기에 특정한 이벤트를 정의합니다.

  e.g.:

  ```python
  from sqlalchemy import event

  def my_load_listener(target, context):
      print("on load!")

  event.listen(SomeClass, "load", my_load_listener)
  ```

  사용할 수 있는 대상은 다음과 같습니다.

  - 매핑된 클래스
  - 매핑되었거나 매핑될 클래스의 매핑되지 않은 상위 클래스(`propagate=True` 플래그 사용)
  - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체
  - [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스 자체는 모든 매퍼에 대한 수신을 나타냅니다.

  인스턴스 이벤트는 매퍼 이벤트와 밀접하게 관련되어 있지만, 영속성 시스템보다는 인스턴스와 그 계측에 더 특정합니다.

  [`InstanceEvents`](#sqlalchemy.orm.InstanceEvents "sqlalchemy.orm.InstanceEvents")를 사용할 때 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 함수에 여러 수정자를 사용할 수 있습니다.

  **매개변수:**
    - **propagate=False** – True이면 이벤트 리스너는 이 리스너의 대상인 클래스뿐만 아니라 모든 상속하는 클래스에도 적용되어야 합니다.
    - **raw=False** – True이면 해당 이벤트 리스너 함수에 전달되는 “target” 인수는 매핑된 인스턴스 자체가 아니라 인스턴스의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 관리 객체입니다.
    - **restore_load_context=False** – [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 및 [`InstanceEvents.refresh()`](#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh") 이벤트에 적용됩니다. 진행 중인 즉시 로드 연산이 계속 객체를 적절한 대상으로 삼도록, 이벤트 훅이 완료될 때 객체의 로더 컨텍스트를 복원합니다. 이 플래그가 설정되지 않은 상태에서 이러한 이벤트 중 하나 안에서 객체가 새 로더 컨텍스트로 이동하면 경고가 내보내집니다.

  | Member Name | 설명 |
  | --- | --- |
  | [dispatch](#sqlalchemy.orm.InstanceEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [expire](#sqlalchemy.orm.InstanceEvents.expire)() | 어트리뷰트 또는 그 일부가 만료된 후 객체 인스턴스를 받습니다. |
  | [init](#sqlalchemy.orm.InstanceEvents.init)() | 생성자가 호출될 때 인스턴스를 받습니다. |
  | [init_failure](#sqlalchemy.orm.InstanceEvents.init_failure)() | 생성자가 호출되어 예외를 발생시켰을 때 인스턴스를 받습니다. |
  | [load](#sqlalchemy.orm.InstanceEvents.load)() | `__new__`를 통해 생성되고 초기 어트리뷰트 채우기가 발생한 후 객체 인스턴스를 받습니다. |
  | [pickle](#sqlalchemy.orm.InstanceEvents.pickle)() | 연관된 상태가 pickle될 때 객체 인스턴스를 받습니다. |
  | [refresh](#sqlalchemy.orm.InstanceEvents.refresh)() | 쿼리에서 하나 이상의 어트리뷰트가 새로 고쳐진 후 객체 인스턴스를 받습니다. |
  | [refresh_flush](#sqlalchemy.orm.InstanceEvents.refresh_flush)() | 객체 상태의 영속화 중에 열 수준 기본값 또는 onupdate 핸들러를 포함하는 하나 이상의 어트리뷰트가 새로 고쳐진 후 객체 인스턴스를 받습니다. |
  | [unpickle](#sqlalchemy.orm.InstanceEvents.unpickle)() | 연관된 상태가 unpickle된 후 객체 인스턴스를 받습니다. |

  ***attribute* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.InstanceEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)expire(*target: _O*, *attrs: Iterable[str] | None*) → None**
    어트리뷰트 또는 그 일부가 만료된 후 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'expire')
    def receive_expire(target, attrs):
        "listen for the 'expire' event"

        # ... (event handling logic) ...
    ```

    ‘keys’는 어트리뷰트 이름의 리스트입니다. None이면 전체 상태가 만료된 것입니다.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **attrs** – 만료된 어트리뷰트 이름의 시퀀스이며, 모든 어트리뷰트가 만료되었으면 None입니다.

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)init(*target: _O*, *args: Any*, *kwargs: Any*) → None**
    생성자가 호출될 때 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'init')
    def receive_init(target, args, kwargs):
        "listen for the 'init' event"

        # ... (event handling logic) ...
    ```

    이 메서드는 사용자 영역에서 객체를 생성하는 동안에만, 객체의 생성자(예: `__init__` 메서드)와 함께 호출됩니다. 객체가 데이터베이스에서 로드될 때는 호출되지 않습니다. 데이터베이스 로드를 가로채려면 [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 이벤트를 참고하세요.

    이벤트는 객체의 실제 `__init__` 생성자가 호출되기 전에 호출됩니다. `__init__`에 전달되는 내용에 영향을 주기 위해 `kwargs` 딕셔너리를 제자리에서 수정할 수 있습니다.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **args** – `__init__` 메서드에 전달되는 위치 인수입니다. 튜플로 전달되며 현재 불변입니다.
      - **kwargs** – `__init__` 메서드에 전달되는 키워드 인수입니다. 이 구조는 제자리에서 변경할 수 *있습니다*.

    더 보기

    [`InstanceEvents.init_failure()`](#sqlalchemy.orm.InstanceEvents.init_failure "sqlalchemy.orm.InstanceEvents.init_failure")

    [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)init_failure(*target: _O*, *args: Any*, *kwargs: Any*) → None**
    생성자가 호출되어 예외를 발생시켰을 때 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'init_failure')
    def receive_init_failure(target, args, kwargs):
        "listen for the 'init_failure' event"

        # ... (event handling logic) ...
    ```

    이 메서드는 사용자 영역에서 객체를 생성하는 동안에만, 객체의 생성자(예: `__init__` 메서드)와 함께 호출됩니다. 객체가 데이터베이스에서 로드될 때는 호출되지 않습니다.

    이벤트는 `__init__` 메서드가 발생시킨 예외가 포착된 후 호출됩니다. 이벤트가 호출된 후 원래 예외가 바깥으로 다시 발생하므로 객체의 생성은 여전히 예외를 발생시킵니다. 발생한 실제 예외와 스택 트레이스는 `sys.exc_info()`에 있어야 합니다.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **args** – `__init__` 메서드에 전달된 위치 인수입니다.
      - **kwargs** – `__init__` 메서드에 전달된 키워드 인수입니다.

    더 보기

    [`InstanceEvents.init()`](#sqlalchemy.orm.InstanceEvents.init "sqlalchemy.orm.InstanceEvents.init")

    [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)load(*target: _O*, *context: [QueryContext](internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")*) → None**
    `__new__`를 통해 생성되고 초기 어트리뷰트 채우기가 발생한 후 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'load')
    def receive_load(target, context):
        "listen for the 'load' event"

        # ... (event handling logic) ...
    ```

    이는 일반적으로 들어오는 결과 행을 기반으로 인스턴스가 생성될 때 발생하며, 해당 인스턴스의 수명 동안 한 번만 호출됩니다.

    경고

    결과 행 로드 중에 이 이벤트는 이 인스턴스에 대해 받은 첫 번째 행이 처리될 때 호출됩니다. 컬렉션 지향 어트리뷰트와 함께 즉시 로딩을 사용할 때, 이후 컬렉션 항목을 로드하기 위해 로드/처리될 추가 행은 아직 발생하지 않았습니다. 그 효과로 컬렉션이 완전히 로드되지 않을 뿐만 아니라, 이 이벤트 핸들러 안에서 객체에 대한 또 다른 데이터베이스 로드 연산을 내보내는 연산이 발생하면 객체의 “로딩 컨텍스트”가 변경되어 아직 진행 중인 기존 즉시 로더를 방해할 수 있습니다.

    이벤트 핸들러 안에서 “로딩 컨텍스트”를 변경할 수 있는 것의 예는 다음과 같으며, 이에 국한되지는 않습니다.

    - 행의 일부가 아니었던 지연된 어트리뷰트에 접근하면 “지연 해제” 연산이 실행되고 객체가 새로 고쳐집니다
    - 행의 일부가 아니었던 조인 상속 서브클래스의 어트리뷰트에 접근하면 새로 고침 연산이 실행됩니다.

    SQLAlchemy 1.3.14부터 이것이 발생하면 경고가 내보내집니다. 이 경고를 방지하기 위해 이벤트에 [`InstanceEvents.restore_load_context`](#sqlalchemy.orm.InstanceEvents.params.restore_load_context "sqlalchemy.orm.InstanceEvents") 옵션을 사용할 수 있습니다. 이는 이벤트가 호출된 후 객체에 대해 기존 로딩 컨텍스트가 유지되도록 보장합니다:

    ```python
    @event.listens_for(SomeClass, "load", restore_load_context=True)
    def on_load(instance, context):
        instance.some_unloaded_attribute
    ```

    [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 이벤트는 [`reconstructor()`](mapping_api.md#sqlalchemy.orm.reconstructor "sqlalchemy.orm.reconstructor")라는 클래스 메서드 데코레이터 형식으로도 사용할 수 있습니다.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **context** – 진행 중인 현재 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대응하는 [`QueryContext`](internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")입니다. [`Session.merge()`](session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 중과 같이 로드가 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대응하지 않으면 이 인수는 `None`일 수 있습니다.

    더 보기

    [로드 간에 매핑되지 않은 상태 유지하기](mapping_styles.md#mapped-class-load-events)

    [`InstanceEvents.init()`](#sqlalchemy.orm.InstanceEvents.init "sqlalchemy.orm.InstanceEvents.init")

    [`InstanceEvents.refresh()`](#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh")

    [`SessionEvents.loaded_as_persistent()`](#sqlalchemy.orm.SessionEvents.loaded_as_persistent "sqlalchemy.orm.SessionEvents.loaded_as_persistent")

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)pickle(*target: _O*, *state_dict: _InstanceDict*) → None**
    연관된 상태가 pickle될 때 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'pickle')
    def receive_pickle(target, state_dict):
        "listen for the 'pickle' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **state_dict** – pickle될 상태를 포함하는, `__getstate__`가 반환한 딕셔너리입니다.

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)refresh(*target: _O*, *context: [QueryContext](internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")*, *attrs: Iterable[str] | None*) → None**
    쿼리에서 하나 이상의 어트리뷰트가 새로 고쳐진 후 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'refresh')
    def receive_refresh(target, context, attrs):
        "listen for the 'refresh' event"

        # ... (event handling logic) ...
    ```

    객체가 쿼리에서 처음 로드될 때 호출되는 [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 메서드와 대조됩니다.

    참고

    이 이벤트는 즉시 로더가 완료되기 전일 수 있는 로더 과정 안에서 호출되며, 객체의 상태가 완전하지 않을 수 있습니다. 또한 객체에서 행 수준 새로 고침 연산을 호출하면 객체가 새 로더 컨텍스트에 놓여 기존 로드 컨텍스트를 방해합니다. 이 시나리오를 해결하기 위해 [`InstanceEvents.restore_load_context`](#sqlalchemy.orm.InstanceEvents.params.restore_load_context "sqlalchemy.orm.InstanceEvents") 매개변수를 활용하는 방법에 관한 배경 설명은 [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")의 참고 사항을 확인하세요.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **context** – 진행 중인 현재 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대응하는 [`QueryContext`](internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")입니다.
      - **attrs** – 채워진 어트리뷰트 이름의 시퀀스이며, 열에 매핑되고 지연되지 않은 모든 어트리뷰트가 채워졌으면 None입니다.

    더 보기

    [로드 간에 매핑되지 않은 상태 유지하기](mapping_styles.md#mapped-class-load-events)

    [`InstanceEvents.load()`](#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)refresh_flush(*target: _O*, *flush_context: [UOWTransaction](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction")*, *attrs: Iterable[str] | None*) → None**
    객체 상태의 영속화 중에 열 수준 기본값 또는 onupdate 핸들러를 포함하는 하나 이상의 어트리뷰트가 새로 고쳐진 후 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'refresh_flush')
    def receive_refresh_flush(target, flush_context, attrs):
        "listen for the 'refresh_flush' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 작업 단위 플러시 과정 안에서 호출되고, RETURNING 절을 통해 가져올 수 있는 서버 측 기본값 및 트리거와 Python 콜러블을 포함하여 열 수준 기본값 또는 onupdate 핸들러가 있는 기본 키가 아닌 열만 포함한다는 점을 제외하면 [`InstanceEvents.refresh()`](#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh")와 같습니다.

    참고

    [`InstanceEvents.refresh_flush()`](#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush") 이벤트는 UPDATE된 객체뿐만 아니라 INSERT된 객체에 대해서도 실행되지만, 주로 UPDATE 과정을 위한 것입니다. INSERT 동작도 이 이벤트를 실행할 수 있는 것은 대체로 내부적인 부산물이며, **INSERT된 행의 기본 키 열은** 이 이벤트에서 **명시적으로 생략된다**는 점에 유의하세요. 객체의 새로 INSERT된 상태를 가로채려면 [`SessionEvents.pending_to_persistent()`](#sqlalchemy.orm.SessionEvents.pending_to_persistent "sqlalchemy.orm.SessionEvents.pending_to_persistent") 및 [`MapperEvents.after_insert()`](#sqlalchemy.orm.MapperEvents.after_insert "sqlalchemy.orm.MapperEvents.after_insert")가 더 나은 선택입니다.

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **flush_context** – 플러시의 세부 사항을 처리하는 내부 [`UOWTransaction`](internals.md#sqlalchemy.orm.UOWTransaction "sqlalchemy.orm.UOWTransaction") 객체입니다.
      - **attrs** – 채워진 어트리뷰트 이름의 시퀀스입니다.

    더 보기

    [로드 간에 매핑되지 않은 상태 유지하기](mapping_styles.md#mapped-class-load-events)

    [서버가 생성한 기본값 가져오기](persistence_techniques.md#orm-server-defaults)

    [열 INSERT/UPDATE 기본값](../core/defaults.md#metadata-defaults-toplevel)

  ***method* [`sqlalchemy.orm.InstanceEvents.`](#sqlalchemy.orm.InstanceEvents)unpickle(*target: _O*, *state_dict: _InstanceDict*) → None**
    연관된 상태가 unpickle된 후 객체 인스턴스를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass, 'unpickle')
    def receive_unpickle(target, state_dict):
        "listen for the 'unpickle' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 매핑된 인스턴스입니다. 이벤트가 `raw=True`로 구성되면 대신 인스턴스와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 상태 관리 객체가 됩니다.
      - **state_dict** – pickle된 상태 딕셔너리를 포함하는, `__setstate__`에 전송된 딕셔너리입니다.

## 어트리뷰트 이벤트

어트리뷰트 이벤트는 ORM 매핑된 객체의 개별 어트리뷰트에서 일이 발생할 때 실행됩니다. 이러한 이벤트는 [사용자 정의 유효성 검사 함수](mapped_attributes.md#simple-validators) 및 [backref 핸들러](backref.md#relationships-backref)와 같은 것의 기반을 형성합니다.

더 보기

[어트리뷰트 동작 변경하기](mapped_attributes.md#mapping-attributes-toplevel)

| 객체 이름 | 설명 |
| --- | --- |
| [AttributeEvents](#sqlalchemy.orm.AttributeEvents) | 객체 어트리뷰트의 이벤트를 정의합니다. |

***class* sqlalchemy.orm.AttributeEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  객체 어트리뷰트의 이벤트를 정의합니다.

  이는 일반적으로 대상 클래스의 클래스에 바인딩된 디스크립터에 정의됩니다.

  예를 들어 [`AttributeEvents.append()`](#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append") 이벤트를 받을 리스너를 등록하려면 다음과 같이 합니다:

  ```python
  from sqlalchemy import event

  @event.listens_for(MyClass.collection, "append", propagate=True)
  def my_append_listener(target, value, initiator):
      print("received append event for target: %s" % target)
  ```

  [`AttributeEvents.retval`](#sqlalchemy.orm.AttributeEvents.params.retval "sqlalchemy.orm.AttributeEvents") 플래그를 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 또는 [`listens_for()`](../core/event.md#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")에 전달하면 리스너는 수정되었을 수 있는 값을 반환할 수 있습니다. 아래에서는 [`AttributeEvents.set()`](#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set") 이벤트를 사용하여 이를 보여 줍니다:

  ```python
  def validate_phone(target, value, oldvalue, initiator):
      "Strip non-numeric characters from a phone number"

      return re.sub(r"\D", "", value)

  # setup listener on UserContact.phone attribute, instructing
  # it to use the return value
  listen(UserContact.phone, "set", validate_phone, retval=True)
  ```

  위와 같은 유효성 검사 함수는 연산을 중단하기 위해 `ValueError`와 같은 예외를 발생시킬 수도 있습니다.

  매퍼 상속 패턴을 사용할 때와 같이 매핑된 서브클래스도 있는 매핑된 클래스에 리스너를 적용할 때는 [`AttributeEvents.propagate`](#sqlalchemy.orm.AttributeEvents.params.propagate "sqlalchemy.orm.AttributeEvents") 플래그도 중요합니다:

  ```python
  @event.listens_for(MySuperClass.attr, "set", propagate=True)
  def receive_set(target, value, initiator):
      print("value set: %s" % target)
  ```

  [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen") 및 [`listens_for()`](../core/event.md#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for") 함수에 사용할 수 있는 전체 수정자 목록은 다음과 같습니다.

  **매개변수:**
    - **active_history=False** – True이면 데이터베이스 로드를 실행해야 하더라도 “set” 이벤트가 교체되는 “이전” 값을 무조건 받으려고 함을 나타냅니다. `active_history`는 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 및 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 통해 직접 설정할 수도 있다는 점에 유의하세요.
    - **propagate=False** – True이면 주어진 클래스 어트리뷰트뿐만 아니라, 계측 이벤트를 수신하는 추가 리스너를 사용하여 해당 클래스의 현재 모든 서브클래스와 향후 모든 서브클래스에 있는 같은 이름의 어트리뷰트에도 리스너 함수가 설정됩니다.
    - **raw=False** – True이면 이벤트의 “target” 인수는 매핑된 인스턴스 자체가 아니라 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 관리 객체입니다.
    - **retval=False** – True이면 사용자 정의 이벤트 수신 함수는 “value” 인수를 반환해야 합니다. 이는 수신 함수가 “set” 또는 “append” 이벤트에 최종적으로 사용되는 값을 변경할 기회를 제공합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [append](#sqlalchemy.orm.AttributeEvents.append)() | 컬렉션 추가 이벤트를 받습니다. |
  | [append_wo_mutation](#sqlalchemy.orm.AttributeEvents.append_wo_mutation)() | 컬렉션이 실제로 변경되지 않은 컬렉션 추가 이벤트를 받습니다. |
  | [bulk_replace](#sqlalchemy.orm.AttributeEvents.bulk_replace)() | 컬렉션 ‘대량 교체’ 이벤트를 받습니다. |
  | [dispatch](#sqlalchemy.orm.AttributeEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [dispose_collection](#sqlalchemy.orm.AttributeEvents.dispose_collection)() | ‘컬렉션 폐기’ 이벤트를 받습니다. |
  | [init_collection](#sqlalchemy.orm.AttributeEvents.init_collection)() | ‘컬렉션 초기화’ 이벤트를 받습니다. |
  | [init_scalar](#sqlalchemy.orm.AttributeEvents.init_scalar)() | 스칼라 “초기화” 이벤트를 받습니다. |
  | [modified](#sqlalchemy.orm.AttributeEvents.modified)() | ‘수정됨’ 이벤트를 받습니다. |
  | [remove](#sqlalchemy.orm.AttributeEvents.remove)() | 컬렉션 제거 이벤트를 받습니다. |
  | [set](#sqlalchemy.orm.AttributeEvents.set)() | 스칼라 설정 이벤트를 받습니다. |

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)append(*target: _O*, *value: _T*, *initiator: Event*, *, *key: EventConstants = EventConstants.NO_KEY*) → _T | None**
    컬렉션 추가 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'append')
    def receive_append(target, value, initiator):
        "listen for the 'append' event"

        # ... (event handling logic) ...
    ```

    추가 이벤트는 각 요소가 컬렉션에 추가될 때 호출됩니다. 이는 단일 항목 추가뿐만 아니라 “대량 교체” 연산에서도 발생합니다.

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 추가되는 값입니다. 이 리스너가 `retval=True`로 등록되면 리스너 함수는 이 값 또는 이를 대체하는 새 값을 반환해야 합니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다. 연쇄적인 이벤트 전파를 제어하기 위해 backref 핸들러가 원래 값에서 수정할 수 있으며, 이벤트의 출처에 관한 정보를 얻기 위해 검사할 수도 있습니다.
      - **key** –

        [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents") 매개변수를 True로 설정하여 이벤트를 설정하면, 이는 `collection[some_key_or_index] = value`와 같은 연산에 사용된 키입니다. 이벤트를 설정하는 데 [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents")가 사용되지 않았으면 매개변수는 이벤트에 전혀 전달되지 않습니다. 이는 `key` 매개변수를 포함하지 않는 기존 이벤트 핸들러와의 하위 호환성을 허용하기 위한 것입니다.

        버전 2.0에 추가.

    **반환:**
      이벤트가 `retval=True`로 등록되었으면 주어진 값 또는 새로운 유효한 값을 반환해야 합니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

    [`AttributeEvents.bulk_replace()`](#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace")

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)append_wo_mutation(*target: _O*, *value: _T*, *initiator: Event*, *, *key: EventConstants = EventConstants.NO_KEY*) → None**
    컬렉션이 실제로 변경되지 않은 컬렉션 추가 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'append_wo_mutation')
    def receive_append_wo_mutation(target, value, initiator):
        "listen for the 'append_wo_mutation' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 객체가 대상 컬렉션에 이미 있을 때 집합 및 딕셔너리와 같이 중복을 제거하는 컬렉션에 대해 발생한다는 점에서 [`AttributeEvents.append()`](#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append")와 다릅니다. 이 이벤트에는 반환값이 없으며 주어진 객체의 아이덴티티를 변경할 수 없습니다.

    이 이벤트는 backref 이벤트를 통해 컬렉션이 이미 변경된 경우 객체를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 캐스케이드하는 데 사용됩니다.

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 객체가 컬렉션에 아직 없었다면 추가되었을 값입니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다. 연쇄적인 이벤트 전파를 제어하기 위해 backref 핸들러가 원래 값에서 수정할 수 있으며, 이벤트의 출처에 관한 정보를 얻기 위해 검사할 수도 있습니다.
      - **key** –

        [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents") 매개변수를 True로 설정하여 이벤트를 설정하면, 이는 `collection[some_key_or_index] = value`와 같은 연산에 사용된 키입니다. 이벤트를 설정하는 데 [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents")가 사용되지 않았으면 매개변수는 이벤트에 전혀 전달되지 않습니다. 이는 `key` 매개변수를 포함하지 않는 기존 이벤트 핸들러와의 하위 호환성을 허용하기 위한 것입니다.

        버전 2.0에 추가.

    **반환:**
      이 이벤트에는 정의된 반환값이 없습니다.

    버전 1.4.15에 추가.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)bulk_replace(*target: _O*, *values: Iterable[_T]*, *initiator: Event*, *, *keys: Iterable[EventConstants] | None = None*) → None**
    컬렉션 ‘대량 교체’ 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'bulk_replace')
    def receive_bulk_replace(target, values, initiator):
        "listen for the 'bulk_replace' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 대량 컬렉션 설정 연산에 들어오는 값의 시퀀스에 대해 호출되며, 값이 ORM 객체로 취급되기 전에 제자리에서 수정할 수 있습니다. 이는 대량 교체 루틴이 어떤 객체가 컬렉션에 이미 있고 어떤 객체가 순 교체 연산에 의해 제거되는지 조정하려고 하기 전에 실행되는 “이른 훅”입니다.

    이 메서드는 일반적으로 [`AttributeEvents.append()`](#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append") 이벤트의 사용과 결합합니다. 이 두 이벤트를 모두 사용할 때, 컬렉션 전체에 대해 [`AttributeEvents.bulk_replace()`](#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace")가 호출된 후에도 대량 교체 연산은 모든 새 항목에 대해 [`AttributeEvents.append()`](#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append") 이벤트를 호출한다는 점에 유의하세요. [`AttributeEvents.append()`](#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append") 이벤트가 대량 교체의 일부인지 확인하려면 심볼 `attributes.OP_BULK_REPLACE`를 사용하여 들어오는 initiator를 테스트하세요:

    ```python
    from sqlalchemy.orm.attributes import OP_BULK_REPLACE

    @event.listens_for(SomeObject.collection, "bulk_replace")
    def process_collection(target, values, initiator):
        values[:] = [_make_value(value) for value in values]

    @event.listens_for(SomeObject.collection, "append", retval=True)
    def process_collection(target, value, initiator):
        # make sure bulk_replace didn't already do it
        if initiator is None or initiator.op is not OP_BULK_REPLACE:
            return _make_value(value)
        else:
            return value
    ```

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 설정되는 값의 시퀀스(예: 리스트)입니다. 핸들러는 이 리스트를 제자리에서 수정할 수 있습니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다.
      - **keys** –

        [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents") 매개변수를 True로 설정하여 이벤트를 설정하면, 이는 연산에 사용된 키의 시퀀스이며 일반적으로 딕셔너리 업데이트에만 해당합니다. 이벤트를 설정하는 데 [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents")가 사용되지 않았으면 매개변수는 이벤트에 전혀 전달되지 않습니다. 이는 `key` 매개변수를 포함하지 않는 기존 이벤트 핸들러와의 하위 호환성을 허용하기 위한 것입니다.

        버전 2.0에 추가.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

  ***attribute* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.AttributeEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)dispose_collection(*target: _O*, *collection: Collection[Any]*, *collection_adapter: [CollectionAdapter](collection_api.md#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")*) → None**
    ‘컬렉션 폐기’ 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'dispose_collection')
    def receive_dispose_collection(target, collection, collection_adapter):
        "listen for the 'dispose_collection' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 컬렉션 기반 어트리뷰트에서 컬렉션이 교체될 때 실행됩니다. 즉 다음과 같습니다:

    ```python
    u1.addresses.append(a1)

    u1.addresses = [a2, a3]  # <- old collection is disposed
    ```

    받은 이전 컬렉션에는 이전 내용이 포함됩니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)init_collection(*target: _O*, *collection: Type[Collection[Any]]*, *collection_adapter: [CollectionAdapter](collection_api.md#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")*) → None**
    ‘컬렉션 초기화’ 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'init_collection')
    def receive_init_collection(target, collection, collection_adapter):
        "listen for the 'init_collection' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 컬렉션 기반 어트리뷰트에서, 빈 어트리뷰트에 대해 초기 “비어 있는 컬렉션”이 처음 생성될 때와, set 이벤트를 통하는 경우처럼 컬렉션이 새 컬렉션으로 교체될 때 실행됩니다.

    예를 들어 `User.addresses`가 관계 기반 컬렉션이면 이벤트는 여기서 실행됩니다:

    ```python
    u1 = User()
    u1.addresses.append(a1)  #  <- new collection
    ```

    그리고 교체 연산 중에도 실행됩니다:

    ```python
    u1.addresses = [a2, a3]  #  <- new collection
    ```

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **collection** – 새 컬렉션입니다. 이는 항상 [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")로 지정된 것에서 생성되며 항상 비어 있습니다.
      - **collection_adapter** – 컬렉션에 대한 내부 접근을 중개할 [`CollectionAdapter`](collection_api.md#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")입니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

    [`AttributeEvents.init_scalar()`](#sqlalchemy.orm.AttributeEvents.init_scalar "sqlalchemy.orm.AttributeEvents.init_scalar") - 이 이벤트의 “스칼라” 버전.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)init_scalar(*target: _O*, *value: _T*, *dict_: Dict[Any, Any]*) → None**
    스칼라 “초기화” 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'init_scalar')
    def receive_init_scalar(target, value, dict_):
        "listen for the 'init_scalar' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 초기화되지 않고 영속화되지 않은 스칼라 어트리뷰트에 접근할 때, 예를 들어 읽을 때 호출됩니다:

    ```python
    x = my_object.some_attribute
    ```

    초기화되지 않은 어트리뷰트에 대해 이것이 발생할 때 ORM의 기본 동작은 값 `None`을 반환하는 것입니다. 이는 `AttributeError`를 발생시키는 Python의 일반적인 동작과 다르다는 점에 유의하세요. 여기의 이벤트는 이벤트 리스너가 Core [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에도 구성된 기본값 생성기를 그대로 반영한다는 가정하에, 실제로 반환되는 값을 사용자 정의하는 데 사용할 수 있습니다.

    [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 기본값 생성기는 타임스탬프와 같이 변하는 값을 생성할 수도 있으므로, [`AttributeEvents.init_scalar()`](#sqlalchemy.orm.AttributeEvents.init_scalar "sqlalchemy.orm.AttributeEvents.init_scalar") 이벤트 핸들러를 사용하여 새로 반환되는 값을 **설정**할 수도 있습니다. 이렇게 하면 Core 수준 기본값 생성 함수가 사실상 한 번만, 그러나 영속화되지 않은 객체에서 어트리뷰트에 접근하는 순간에 실행됩니다. 일반적으로 초기화되지 않은 어트리뷰트에 접근할 때 객체의 상태는 변경되지 않습니다(훨씬 이전 SQLAlchemy 버전에서는 실제로 객체의 상태를 변경했습니다).

    열의 기본값 생성기가 특정 상수를 반환한다면 핸들러를 다음과 같이 사용할 수 있습니다:

    ```python
    SOME_CONSTANT = 3.1415926

    class MyClass(Base):
        # ...

        some_attribute = Column(Numeric, default=SOME_CONSTANT)

    @event.listens_for(
        MyClass.some_attribute, "init_scalar", retval=True, propagate=True
    )
    def _init_some_attribute(target, dict_, value):
        dict_["some_attribute"] = SOME_CONSTANT
        return SOME_CONSTANT
    ```

    위에서는 어트리뷰트 `MyClass.some_attribute`를 `SOME_CONSTANT`의 값으로 초기화합니다. 위 코드에는 다음과 같은 특징이 포함되어 있습니다.

    - 주어진 `dict_`에 값 `SOME_CONSTANT`를 설정하여 이 값을 데이터베이스에 영속화해야 함을 나타냅니다. 이는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 기본값 생성기에서 `SOME_CONSTANT`를 사용하는 것을 대체합니다. [어트리뷰트 계측](examples.md#examples-instrumentation)에 있는 `active_column_defaults.py` 예제는 타임스탬프 생성기와 같이 변하는 기본값에 같은 접근 방식을 사용하는 것을 보여 줍니다. 이 특정 예제에서는 어느 경우든 `SOME_CONSTANT`가 INSERT 문의 일부가 되므로 이것이 반드시 필요한 것은 아닙니다.
    - `retval=True` 플래그를 설정하면 함수에서 반환하는 값이 어트리뷰트 getter에 의해 반환됩니다. 이 플래그가 없으면 이벤트는 수동적인 관찰자로 간주되고 함수의 반환값은 무시됩니다.
    - `propagate=True` 플래그는 매핑된 클래스에 상속하는 서브클래스가 포함되어 있고 이 서브클래스도 이 이벤트 리스너를 활용해야 하는 경우에 의미가 있습니다. 이 플래그가 없으면 상속하는 서브클래스는 이 이벤트 핸들러를 사용하지 않습니다.

    위 예제에서 주어진 `dict_`에 값을 적용할 때 어트리뷰트 설정 이벤트 [`AttributeEvents.set()`](#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set")과 [`validates`](mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates")가 제공하는 관련 유효성 검사 기능은 호출되지 **않습니다**. 새로 생성된 값에 대한 응답으로 이러한 이벤트가 호출되게 하려면 일반 어트리뷰트 설정 연산으로 주어진 객체에 값을 적용하세요:

    ```python
    SOME_CONSTANT = 3.1415926

    @event.listens_for(
        MyClass.some_attribute, "init_scalar", retval=True, propagate=True
    )
    def _init_some_attribute(target, dict_, value):
        # will also fire off attribute set events
        target.some_attribute = SOME_CONSTANT
        return SOME_CONSTANT
    ```

    여러 리스너가 설정되면, `retval=True`를 지정하는 이전 리스너가 반환한 값을 다음 리스너의 `value` 인수로 전달하여 값의 생성이 한 리스너에서 다음 리스너로 “연쇄”됩니다.

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 이 이벤트 리스너가 호출되기 전에 반환될 예정인 값입니다. 이 값은 `None`으로 시작하지만, 여러 리스너가 있으면 이전 이벤트 핸들러 함수의 반환값이 됩니다.
      - **dict_** – 이 매핑된 객체의 어트리뷰트 딕셔너리입니다. 이는 일반적으로 객체의 `__dict__`이지만, 모든 경우에 어트리뷰트 시스템이 이 어트리뷰트의 실제 값을 얻는 데 사용하는 대상을 나타냅니다. 이 딕셔너리에 값을 넣으면 작업 단위가 생성하는 INSERT 문에 그 값이 사용되는 효과가 있습니다.

    더 보기

    [`AttributeEvents.init_collection()`](#sqlalchemy.orm.AttributeEvents.init_collection "sqlalchemy.orm.AttributeEvents.init_collection") - 이 이벤트의 컬렉션 버전

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

    [어트리뷰트 계측](examples.md#examples-instrumentation) - `active_column_defaults.py` 예제를 참고하세요.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)modified(*target: _O*, *initiator: Event*) → None**
    ‘수정됨’ 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'modified')
    def receive_modified(target, initiator):
        "listen for the 'modified' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 특정 값이 설정되지 않은 채 어트리뷰트에 수정 이벤트를 실행하기 위해 [`flag_modified()`](session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified") 함수가 사용될 때 실행됩니다.

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)remove(*target: _O*, *value: _T*, *initiator: Event*, *, *key: EventConstants = EventConstants.NO_KEY*) → None**
    컬렉션 제거 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'remove')
    def receive_remove(target, value, initiator):
        "listen for the 'remove' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 제거되는 값입니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다. 연쇄적인 이벤트 전파를 제어하기 위해 backref 핸들러가 원래 값에서 수정할 수 있습니다.
      - **key** –

        [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents") 매개변수를 True로 설정하여 이벤트를 설정하면, 이는 `del collection[some_key_or_index]`와 같은 연산에 사용된 키입니다. 이벤트를 설정하는 데 [`AttributeEvents.include_key`](#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents")가 사용되지 않았으면 매개변수는 이벤트에 전혀 전달되지 않습니다. 이는 `key` 매개변수를 포함하지 않는 기존 이벤트 핸들러와의 하위 호환성을 허용하기 위한 것입니다.

        버전 2.0에 추가.

    **반환:**
      이 이벤트에는 정의된 반환값이 없습니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

  ***method* [`sqlalchemy.orm.AttributeEvents.`](#sqlalchemy.orm.AttributeEvents)set(*target: _O*, *value: _T*, *oldvalue: _T*, *initiator: Event*) → None**
    스칼라 설정 이벤트를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeClass.some_attribute, 'set')
    def receive_set(target, value, oldvalue, initiator):
        "listen for the 'set' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 이벤트를 받는 객체 인스턴스입니다. 리스너가 `raw=True`로 등록되면 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체입니다.
      - **value** – 설정되는 값입니다. 이 리스너가 `retval=True`로 등록되면 리스너 함수는 이 값 또는 이를 대체하는 새 값을 반환해야 합니다.
      - **oldvalue** – 교체되는 이전 값입니다. 심볼 `NEVER_SET` 또는 `NO_VALUE`일 수도 있습니다. 리스너가 `active_history=True`로 등록되면, 기존 값이 현재 로드되지 않았거나 만료된 경우 어트리뷰트의 이전 값이 데이터베이스에서 로드됩니다.
      - **initiator** – 이벤트의 시작을 나타내는 `Event`의 인스턴스입니다. 연쇄적인 이벤트 전파를 제어하기 위해 backref 핸들러가 원래 값에서 수정할 수 있습니다.

    **반환:**
      이벤트가 `retval=True`로 등록되었으면 주어진 값 또는 새로운 유효한 값을 반환해야 합니다.

    더 보기

    [`AttributeEvents`](#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") - 서브클래스로의 전파와 같은 리스너 옵션에 관한 배경 설명.

## 쿼리 이벤트

| 객체 이름 | 설명 |
| --- | --- |
| [QueryEvents](#sqlalchemy.orm.QueryEvents) | [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 생성 안에서 발생하는 이벤트를 나타냅니다. |

***class* sqlalchemy.orm.QueryEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 생성 안에서 발생하는 이벤트를 나타냅니다.

  Legacy Feature

  [`QueryEvents`](#sqlalchemy.orm.QueryEvents "sqlalchemy.orm.QueryEvents") 이벤트 메서드는 SQLAlchemy 2.0부터 레거시이며, [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 직접적인 사용에만 적용됩니다. [2.0 스타일](../glossary.md#term-2.0-style) 문에는 사용되지 않습니다. 2.0 스타일 ORM 사용을 가로채고 수정하는 이벤트에는 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅을 사용하세요.

  이제 [`QueryEvents`](#sqlalchemy.orm.QueryEvents "sqlalchemy.orm.QueryEvents") 훅은 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅으로 대체되었습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [before_compile](#sqlalchemy.orm.QueryEvents.before_compile)() | core [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체로 구성되기 전에 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 받습니다. |
  | [before_compile_delete](#sqlalchemy.orm.QueryEvents.before_compile_delete)() | [`Query.delete()`](queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 안에서 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 수정할 수 있게 합니다. |
  | [before_compile_update](#sqlalchemy.orm.QueryEvents.before_compile_update)() | [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 안에서 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 수정할 수 있게 합니다. |
  | [dispatch](#sqlalchemy.orm.QueryEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |

  ***method* [`sqlalchemy.orm.QueryEvents.`](#sqlalchemy.orm.QueryEvents)before_compile(*query: [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*) → None**
    core [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체로 구성되기 전에 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeQuery, 'before_compile')
    def receive_before_compile(query):
        "listen for the 'before_compile' event"

        # ... (event handling logic) ...
    ```

    버전 1.4부터 폐지됨: [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트는 훨씬 더 강력한 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅으로 대체되었습니다. 버전 1.4에서 [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트는 지연되거나 만료된 어트리뷰트의 로드 및 관계 로더와 같은 ORM 수준 어트리뷰트 로드에 **더 이상 사용되지 않습니다**. 임의의 필터 기준을 추가하는 가장 일반적인 목적으로 ORM 쿼리를 가로채고 수정하는 새로운 방법을 보여 주는 새 예제는 [ORM 쿼리 이벤트](examples.md#examples-session-orm-events)를 참고하세요.

    이 이벤트는 주어진 쿼리를 변경할 수 있게 하기 위한 것입니다:

    ```python
    @event.listens_for(Query, "before_compile", retval=True)
    def no_deleted(query):
        for desc in query.column_descriptions:
            if desc["type"] is User:
                entity = desc["entity"]
                query = query.filter(entity.deleted == False)
        return query
    ```

    수정된 쿼리를 반환할 수 있도록 이벤트는 일반적으로 `retval=True` 매개변수를 설정하여 수신해야 합니다.

    이벤트 훅이 새 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환하면 [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트는 기본적으로 “baked” 쿼리가 쿼리를 캐시하는 것을 허용하지 않습니다. 이는 baked 쿼리 확장의 직접적인 사용과 관계의 지연 로더 및 즉시 로더 안에서의 동작 모두에 영향을 줍니다. 쿼리가 다시 캐시되도록 하려면 `bake_ok` 플래그를 추가하여 이벤트를 적용하세요:

    ```python
    @event.listens_for(Query, "before_compile", retval=True, bake_ok=True)
    def my_event(query):
        for desc in query.column_descriptions:
            if desc["type"] is User:
                entity = desc["entity"]
                query = query.filter(entity.deleted == False)
        return query
    ```

    `bake_ok`를 True로 설정하면 이벤트 훅은 한 번만 호출되며, 캐시되는 특정 쿼리의 이후 호출에서는 호출되지 않습니다.

    더 보기

    [`QueryEvents.before_compile_update()`](#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update")

    [`QueryEvents.before_compile_delete()`](#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete")

    [before_compile 이벤트 사용하기](extensions/baked.md#baked-with-before-compile)

  ***method* [`sqlalchemy.orm.QueryEvents.`](#sqlalchemy.orm.QueryEvents)before_compile_delete(*query: [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*, *delete_context: BulkDelete*) → None**
    [`Query.delete()`](queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 안에서 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 수정할 수 있게 합니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeQuery, 'before_compile_delete')
    def receive_before_compile_delete(query, delete_context):
        "listen for the 'before_compile_delete' event"

        # ... (event handling logic) ...
    ```

    버전 1.4부터 폐지됨: [`QueryEvents.before_compile_delete()`](#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete") 이벤트는 훨씬 더 강력한 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅으로 대체되었습니다.

    [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트와 마찬가지로 이 이벤트는 `retval=True`로 구성하고, 다음과 같이 수정된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환해야 합니다

    ```python
    @event.listens_for(Query, "before_compile_delete", retval=True)
    def no_deleted(query, delete_context):
        for desc in query.column_descriptions:
            if desc["type"] is User:
                entity = desc["entity"]
                query = query.filter(entity.deleted == False)
        return query
    ```

    **매개변수:**
      - **query** – [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 인스턴스입니다. 주어진 “delete context” 객체의 `.query` 어트리뷰트이기도 합니다.
      - **delete_context** – `QueryEvents.after_bulk_delete.delete_context`에서 설명하는 것과 같은 종류의 객체인 “delete context” 객체입니다.

    더 보기

    [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile")

    [`QueryEvents.before_compile_update()`](#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update")

  ***method* [`sqlalchemy.orm.QueryEvents.`](#sqlalchemy.orm.QueryEvents)before_compile_update(*query: [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")*, *update_context: BulkUpdate*) → None**
    [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 안에서 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 수정할 수 있게 합니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeQuery, 'before_compile_update')
    def receive_before_compile_update(query, update_context):
        "listen for the 'before_compile_update' event"

        # ... (event handling logic) ...
    ```

    버전 1.4부터 폐지됨: [`QueryEvents.before_compile_update()`](#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update") 이벤트는 훨씬 더 강력한 [`SessionEvents.do_orm_execute()`](#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅으로 대체되었습니다.

    [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트와 마찬가지로, [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 변경하는 데 이벤트를 사용하려면 `retval=True`로 구성하고, 다음과 같이 수정된 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환해야 합니다

    ```python
    @event.listens_for(Query, "before_compile_update", retval=True)
    def no_deleted(query, update_context):
        for desc in query.column_descriptions:
            if desc["type"] is User:
                entity = desc["entity"]
                query = query.filter(entity.deleted == False)

                update_context.values["timestamp"] = datetime.datetime.now(
                    datetime.UTC
                )
        return query
    ```

    위에서 보여 준 것처럼 “update context” 객체의 `.values` 딕셔너리도 제자리에서 수정할 수 있습니다.

    **매개변수:**
      - **query** – [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 인스턴스입니다. 주어진 “update context” 객체의 `.query` 어트리뷰트이기도 합니다.
      - **update_context** – `QueryEvents.after_bulk_update.update_context`에서 설명하는 것과 같은 종류의 객체인 “update context” 객체입니다. UPDATE 컨텍스트에서 이 객체에는 [`Query.update()`](queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")에 전달된 매개변수의 딕셔너리인 `.values` 어트리뷰트가 있습니다. 결과 UPDATE 문의 VALUES 절을 변경하기 위해 이 딕셔너리를 수정할 수 있습니다.

    더 보기

    [`QueryEvents.before_compile()`](#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile")

    [`QueryEvents.before_compile_delete()`](#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete")

  ***attribute* [`sqlalchemy.orm.QueryEvents.`](#sqlalchemy.orm.QueryEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.QueryEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

## 계측 이벤트

SQLAlchemy의 클래스 계측 시스템을 정의합니다.

이 모듈은 보통 사용자 애플리케이션에 직접 보이지 않지만, ORM 상호작용의 큰 부분을 정의합니다.

instrumentation.py는 상태 추적을 위한 최종 사용자 클래스의 등록을 다룹니다. 이는 각각 인스턴스별 계측과 클래스 어트리뷰트별 계측을 설정하는 state.py 및 attributes.py와 긴밀하게 상호작용합니다.

클래스 계측 시스템은 대체 계측 형태를 만들고 지정하는 수단을 제공하는 [`sqlalchemy.ext.instrumentation`](extensions/instrumentation.md#module-sqlalchemy.ext.instrumentation "sqlalchemy.ext.instrumentation") 모듈을 사용하여 클래스별로 또는 전역으로 사용자 정의할 수 있습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [InstrumentationEvents](#sqlalchemy.orm.InstrumentationEvents) | 클래스 계측 이벤트와 관련된 이벤트입니다. |

***class* sqlalchemy.orm.InstrumentationEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  클래스 계측 이벤트와 관련된 이벤트입니다.

  여기의 리스너는 모든 새 스타일 클래스, 즉 ‘type’의 서브클래스인 모든 객체에 대해 설정하는 것을 지원합니다. 그러면 해당 클래스에 대한 이벤트가 발생합니다. “propagate=True” 플래그를 event.listen()에 전달하면 해당 클래스의 서브클래스에 대해서도 이벤트가 발생합니다.

  Python `type` 내장 객체도 대상으로 허용되며, 이를 사용하면 모든 클래스에 대해 이벤트가 내보내지는 효과가 있습니다.

  여기의 “propagate” 플래그는 기본값이 `False`인 다른 클래스 수준 이벤트와 달리 기본값이 `True`라는 점에 유의하세요. 이는 상위 클래스에 리스너가 설정되면 새 서브클래스도 이러한 이벤트의 대상이 된다는 의미입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [attribute_instrument](#sqlalchemy.orm.InstrumentationEvents.attribute_instrument)() | 어트리뷰트가 계측될 때 호출됩니다. |
  | [class_instrument](#sqlalchemy.orm.InstrumentationEvents.class_instrument)() | 주어진 클래스가 계측된 후 호출됩니다. |
  | [class_uninstrument](#sqlalchemy.orm.InstrumentationEvents.class_uninstrument)() | 주어진 클래스의 계측이 해제되기 전에 호출됩니다. |
  | [dispatch](#sqlalchemy.orm.InstrumentationEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |

  ***method* [`sqlalchemy.orm.InstrumentationEvents.`](#sqlalchemy.orm.InstrumentationEvents)attribute_instrument(*cls: [ClassManager](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")[_O]*, *key: _KT*, *inst: _O*) → None**
    어트리뷰트가 계측될 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeBaseClass, 'attribute_instrument')
    def receive_attribute_instrument(cls, key, inst):
        "listen for the 'attribute_instrument' event"

        # ... (event handling logic) ...
    ```

  ***method* [`sqlalchemy.orm.InstrumentationEvents.`](#sqlalchemy.orm.InstrumentationEvents)class_instrument(*cls: [ClassManager](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")[_O]*) → None**
    주어진 클래스가 계측된 후 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeBaseClass, 'class_instrument')
    def receive_class_instrument(cls):
        "listen for the 'class_instrument' event"

        # ... (event handling logic) ...
    ```

    [`ClassManager`](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")를 얻으려면 `manager_of_class()`를 사용하세요.

  ***method* [`sqlalchemy.orm.InstrumentationEvents.`](#sqlalchemy.orm.InstrumentationEvents)class_uninstrument(*cls: [ClassManager](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")[_O]*) → None**
    주어진 클래스의 계측이 해제되기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeBaseClass, 'class_uninstrument')
    def receive_class_uninstrument(cls):
        "listen for the 'class_uninstrument' event"

        # ... (event handling logic) ...
    ```

    [`ClassManager`](internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager")를 얻으려면 `manager_of_class()`를 사용하세요.

  ***attribute* [`sqlalchemy.orm.InstrumentationEvents.`](#sqlalchemy.orm.InstrumentationEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.InstrumentationEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다
