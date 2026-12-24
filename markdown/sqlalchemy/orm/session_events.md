<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/session_events.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 이벤트로 쿼리, 객체, Session 변경 추적하기

SQLAlchemy에는 Core와 ORM 전반에서 사용하는 광범위한 [이벤트 수신](../core/event.md#event-toplevel) 시스템이 있습니다. ORM에는 매우 다양한 이벤트 리스너 훅이 있으며, API 수준에서 [ORM 이벤트](events.md#orm-event-toplevel)에 문서화되어 있습니다. 이 이벤트 모음은 여러 해에 걸쳐 늘어나, 매우 유용한 새 이벤트가 많이 포함되었고 예전만큼 의미가 없어진 오래된 이벤트도 일부 있습니다. 이 섹션에서는 주요 이벤트 훅과 이를 언제 사용할 수 있는지 소개하려고 합니다.

## 실행 이벤트

버전 1.4에 추가: 이제 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 ORM을 대신하여 만들어지는 모든 SELECT 문과 대량 UPDATE 문 및 DELETE 문을 가로채도록 설계된 하나의 포괄적인 훅을 제공합니다. 이 훅은 이전의 [`QueryEvents.before_compile()`](events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트와 [`QueryEvents.before_compile_update()`](events.md#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update"), [`QueryEvents.before_compile_delete()`](events.md#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete")를 대체합니다.

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드로 호출하는 모든 쿼리를 가로채어 수정할 수 있는 포괄적인 시스템이 있습니다. 여기에는 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 내보내는 모든 SELECT 문과, 열 로더 및 관계 로더를 대신하여 내보내는 모든 SELECT 문이 포함됩니다. 이 시스템은 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅과, 이벤트 상태를 나타내는 [`ORMExecuteState`](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState") 객체를 사용합니다.

### 기본적인 쿼리 가로채기

[`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")는 우선 쿼리의 모든 종류의 가로채기에 유용합니다. 여기에는 [1.x 스타일](../glossary.md#term-1.x-style)의 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 내보내는 쿼리와, ORM을 사용하는 [2.0 스타일](../glossary.md#term-2.0-style) [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소가 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달되는 경우가 포함됩니다. [`ORMExecuteState`](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState") 구성 요소는 문, 매개변수, 옵션을 수정할 수 있게 하는 접근자를 제공합니다:

```python
Session = sessionmaker(engine)

@event.listens_for(Session, "do_orm_execute")
def _do_orm_execute(orm_execute_state):
    if orm_execute_state.is_select:
        # add populate_existing for all SELECT statements

        orm_execute_state.update_execution_options(populate_existing=True)

        # check if the SELECT is against a certain entity and add an
        # ORDER BY if so
        col_descriptions = orm_execute_state.statement.column_descriptions

        if col_descriptions[0]["entity"] is MyEntity:
            orm_execute_state.statement = statement.order_by(MyEntity.name)
```

위의 예는 SELECT 문에 대한 몇 가지 간단한 수정을 보여 줍니다. 이 수준에서 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅은 여러 종류의 로더에 대해 일관되게 실행되지 않던 [`QueryEvents.before_compile()`](events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트의 이전 사용법을 대체하기 위한 것입니다. 또한 [`QueryEvents.before_compile()`](events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile")은 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하는 [1.x 스타일](../glossary.md#term-1.x-style) 사용법에만 적용되며, [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 [2.0 스타일](../glossary.md#term-2.0-style) 사용법에는 적용되지 않습니다.

### 전역 WHERE / ON 기준 추가하기

가장 많이 요청되는 쿼리 확장 기능 중 하나는 모든 쿼리에서 엔티티가 나오는 모든 곳에 WHERE 기준을 추가하는 기능입니다. 이는 [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 쿼리 옵션을 사용하여 구현할 수 있습니다. 이 옵션은 단독으로 사용할 수도 있고, [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 안에서 사용하기에 이상적입니다:

```python
from sqlalchemy.orm import with_loader_criteria

Session = sessionmaker(engine)

@event.listens_for(Session, "do_orm_execute")
def _do_orm_execute(orm_execute_state):
    if (
        orm_execute_state.is_select
        and not orm_execute_state.is_column_load
        and not orm_execute_state.is_relationship_load
    ):
        orm_execute_state.statement = orm_execute_state.statement.options(
            with_loader_criteria(MyEntity.public == True)
        )
```

위에서는 `MyEntity`에 대한 모든 쿼리가 `public == True`로 필터링되도록 제한하는 옵션을 모든 SELECT 문에 추가합니다. 이 기준은 직접적인 쿼리의 범위 안에서 그 클래스의 **모든** 로드에 적용됩니다. [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션은 기본적으로 관계 로더에도 자동으로 전파되며, 이는 지연 로드, selectinload 등을 포함한 이후의 관계 로드에 적용됩니다.

모두 공통 열 구조를 갖는 일련의 클래스가 [선언적 믹스인](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/mixins.html#declarative-mixins)을 사용하여 구성되었다면, Python 람다를 활용하여 믹스인 클래스 자체를 [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션과 함께 사용할 수 있습니다. Python 람다는 쿼리 컴파일 시점에 기준과 일치하는 특정 엔티티에 대해 호출됩니다. `HasTimestamp`라는 믹스인을 바탕으로 한 일련의 클래스가 있다고 합시다:

```python
import datetime

class HasTimestamp:
    timestamp = mapped_column(DateTime, default=datetime.datetime.now)

class SomeEntity(HasTimestamp, Base):
    __tablename__ = "some_entity"
    id = mapped_column(Integer, primary_key=True)

class SomeOtherEntity(HasTimestamp, Base):
    __tablename__ = "some_entity"
    id = mapped_column(Integer, primary_key=True)
```

위의 `SomeEntity` 클래스와 `SomeOtherEntity` 클래스에는 각각 기본값이 현재 날짜와 시간인 `timestamp` 열이 있습니다. 이벤트를 사용하여 `HasTimestamp`를 확장하는 모든 객체를 가로채고, `timestamp` 열을 한 달 전보다 오래되지 않은 날짜로 필터링할 수 있습니다:

```python
@event.listens_for(Session, "do_orm_execute")
def _do_orm_execute(orm_execute_state):
    if (
        orm_execute_state.is_select
        and not orm_execute_state.is_column_load
        and not orm_execute_state.is_relationship_load
    ):
        one_month_ago = datetime.datetime.today() - datetime.timedelta(months=1)

        orm_execute_state.statement = orm_execute_state.statement.options(
            with_loader_criteria(
                HasTimestamp,
                lambda cls: cls.timestamp >= one_month_ago,
                include_aliases=True,
            )
        )
```

경고

[`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 호출 안에서 사용하는 람다는 **고유한 클래스마다 한 번만** 호출됩니다. 이 람다 안에서 사용자 정의 함수를 호출해서는 안 됩니다. 고급 용도로만 쓰는 “람다 SQL” 기능의 개요는 [람다를 사용하여 문 생성 속도를 크게 높이기](../core/connections.md#engine-lambda-caching)을 참고하세요.

더 보기

[ORM 쿼리 이벤트](examples.md#examples-session-orm-events) - 위의 [`with_loader_criteria()`](queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 레시피의 동작하는 예제가 포함되어 있습니다.

### 문 다시 실행하기

Deep Alchemy

문 재실행 기능은 약간 복잡한 재귀 순서를 포함하며, SQL 문의 실행을 다양한 비SQL 문맥으로 다시 라우팅할 수 있게 하는 상당히 어려운 문제를 해결하기 위한 것입니다. 아래에 링크된 “dogpile 캐싱”과 “수평 샤딩”이라는 두 예를, 이 상당히 고급인 기능을 사용하기에 적절한 때에 관한 지침으로 삼아야 합니다.

[`ORMExecuteState`](session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")는 주어진 문의 실행을 제어할 수 있습니다. 여기에는 문을 전혀 호출하지 않고 캐시에서 가져온 미리 만들어진 결과 집합을 대신 반환하는 기능과, 같은 문을 서로 다른 상태로 반복 호출하는 기능, 예를 들어 여러 데이터베이스 연결에 대해 호출한 다음 결과를 메모리에서 병합하는 기능이 포함됩니다. 이 두 고급 패턴은 모두 아래에서 자세히 설명하는 SQLAlchemy의 예제 모음에서 보여 줍니다.

[`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅 안에 있을 때 [`ORMExecuteState.invoke_statement()`](session_api.md#sqlalchemy.orm.ORMExecuteState.invoke_statement "sqlalchemy.orm.ORMExecuteState.invoke_statement") 메서드를 사용하여, 중첩된 새 [`Session.execute()`](session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 호출로 문을 호출할 수 있습니다. 그러면 진행 중인 현재 실행의 이후 처리를 대신하여 내부 실행이 반환한 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다. 이 과정에서 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅에 대해 지금까지 호출된 이벤트 핸들러는 이 중첩된 호출에서도 건너뜁니다.

[`ORMExecuteState.invoke_statement()`](session_api.md#sqlalchemy.orm.ORMExecuteState.invoke_statement "sqlalchemy.orm.ORMExecuteState.invoke_statement") 메서드는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다. 이 객체는 캐시할 수 있는 형식으로 “동결”하고 새 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체로 “해동”할 수 있으며, 그 데이터를 다른 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 데이터와 병합할 수도 있습니다.

예를 들어 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하여 캐시를 구현하면 다음과 같습니다:

```python
from sqlalchemy.orm import loading

cache = {}

@event.listens_for(Session, "do_orm_execute")
def _do_orm_execute(orm_execute_state):
    if "my_cache_key" in orm_execute_state.execution_options:
        cache_key = orm_execute_state.execution_options["my_cache_key"]

        if cache_key in cache:
            frozen_result = cache[cache_key]
        else:
            frozen_result = orm_execute_state.invoke_statement().freeze()
            cache[cache_key] = frozen_result

        return loading.merge_frozen_result(
            orm_execute_state.session,
            orm_execute_state.statement,
            frozen_result,
            load=False,
        )
```

위의 훅을 적용하면 캐시를 사용하는 예는 다음과 같습니다:

```python
stmt = (
    select(User).where(User.name == "sandy").execution_options(my_cache_key="key_sandy")
)

result = session.execute(stmt)
```

위에서는 [`Select.execution_options()`](../core/selectable.md#sqlalchemy.sql.expression.Select.execution_options "sqlalchemy.sql.expression.Select.execution_options")에 사용자 정의 실행 옵션을 전달하여 “캐시 키”를 설정하며, [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅이 이를 가로챕니다. 그런 다음 이 캐시 키를 캐시에 있을 수 있는 [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult") 객체와 맞추어 보고, 있으면 그 객체를 재사용합니다. 이 레시피는 [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드를 사용하여 위에서 ORM 결과를 담고 있는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 “동결”하여, 캐시에 저장하고 여러 번 사용할 수 있게 합니다. “동결된” 결과에서 살아 있는 결과를 반환하기 위해, `merge_frozen_result()` 함수를 사용하여 결과 객체의 “동결된” 데이터를 현재 세션에 병합합니다.

위의 예는 [Dogpile 캐싱](examples.md#examples-caching)에 완전한 예제로 구현되어 있습니다.

[`ORMExecuteState.invoke_statement()`](session_api.md#sqlalchemy.orm.ORMExecuteState.invoke_statement "sqlalchemy.orm.ORMExecuteState.invoke_statement") 메서드는 [`ORMExecuteState.invoke_statement.bind_arguments`](session_api.md#sqlalchemy.orm.ORMExecuteState.invoke_statement.params.bind_arguments "sqlalchemy.orm.ORMExecuteState.invoke_statement") 매개변수에 서로 다른 정보를 전달하여 여러 번 호출할 수도 있습니다. 그러면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 매번 다른 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 사용합니다. 이는 매번 다른 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환하며, 이 결과들은 [`Result.merge()`](../core/connections.md#sqlalchemy.engine.Result.merge "sqlalchemy.engine.Result.merge") 메서드를 사용하여 병합할 수 있습니다. 이것이 [수평 샤딩](extensions/horizontal_shard.md#horizontal-sharding-toplevel) 확장이 사용하는 기법입니다. 익숙해지려면 소스 코드를 참고하세요.

더 보기

[Dogpile 캐싱](examples.md#examples-caching)

[수평 샤딩](examples.md#examples-sharding)

## 영속화 이벤트

아마도 가장 널리 사용되는 일련의 이벤트는 [플러시 과정](session_basics.md#session-flushing)에 대응하는 “영속화” 이벤트일 것입니다. 플러시는 객체의 대기 중인 변경 사항에 관한 모든 결정이 내려지고, INSERT, UPDATE, DELETE 문의 형태로 데이터베이스에 내보내지는 곳입니다.

### `before_flush()`

[`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 훅은 플러시가 진행될 때 데이터베이스에 추가적인 영속화 변경이 이루어지게 하려는 애플리케이션에 일반적으로 단연 가장 유용한 이벤트입니다. 객체의 상태를 검증하거나, 객체가 영속화되기 전에 추가 객체와 참조를 구성하기 위해 객체에 작업하려면 [`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")를 사용하세요. 이 이벤트 안에서는 **Session의 상태를 조작해도 안전합니다**. 즉 새 객체를 연결하고, 객체를 삭제하고, 객체의 개별 어트리뷰트를 자유롭게 변경할 수 있으며, 이러한 변경은 이벤트 훅이 완료될 때 플러시 과정에 반영됩니다.

전형적인 [`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 훅은 무언가가 일어날 객체를 찾기 위해 [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new"), [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty"), [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션을 검색하는 일을 맡습니다.

[`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")의 예는 [이력 테이블을 사용한 버전 관리](examples.md#examples-versioned-history)와 [시간별 행을 사용한 버전 관리](examples.md#examples-versioned-rows) 같은 예제를 참고하세요.

### `after_flush()`

[`SessionEvents.after_flush()`](events.md#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 훅은 플러시 과정의 SQL을 내보낸 후, 그러나 플러시된 객체의 상태가 변경되기 **전에** 호출됩니다. 즉 여전히 [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new"), [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty"), [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션을 검사하여 방금 무엇이 플러시되었는지 볼 수 있으며, [`AttributeState`](internals.md#sqlalchemy.orm.AttributeState "sqlalchemy.orm.AttributeState")가 제공하는 것과 같은 기록 추적 기능을 사용하여 방금 어떤 변경이 영속화되었는지도 볼 수 있습니다. [`SessionEvents.after_flush()`](events.md#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 이벤트에서는 변경된 것으로 관찰된 내용을 바탕으로 데이터베이스에 추가 SQL을 내보낼 수 있습니다.

### `after_flush_postexec()`

[`SessionEvents.after_flush_postexec()`](events.md#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec")는 [`SessionEvents.after_flush()`](events.md#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 직후에 호출되지만, 방금 일어난 플러시를 반영하도록 객체의 상태가 수정된 **후에** 호출됩니다. 여기서는 [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new"), [`Session.dirty`](session_api.md#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty"), [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션이 보통 완전히 비어 있습니다. 최종 확정된 객체를 찾아 아이덴티티 맵을 검사하고 필요하면 추가 SQL을 내보내려면 [`SessionEvents.after_flush_postexec()`](events.md#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec")를 사용하세요. 이 훅에서는 객체에 새로운 변경을 가할 수 있으며, 그러면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 다시 “더티” 상태가 됩니다. 플러시가 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")의 문맥에서 호출되었다면, 이 훅에서 새 변경이 감지될 경우 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 메커니즘이 **다시** 플러시합니다. 그렇지 않으면 대기 중인 변경 사항은 다음 일반 플러시에 함께 묶입니다. 훅이 [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 안에서 새 변경을 감지할 때, [`SessionEvents.after_flush_postexec()`](events.md#sqlalchemy.orm.SessionEvents.after_flush_postexec "sqlalchemy.orm.SessionEvents.after_flush_postexec") 훅이 호출될 때마다 플러시할 새 상태를 계속 추가하는 경우에 대비하여 카운터가 100회 반복 후 끝없는 루프를 멈추게 합니다.

### 매퍼 수준 플러시 이벤트

플러시 수준 훅 외에도, 객체별로 호출되고 플러시 과정 안에서 INSERT, UPDATE, DELETE에 따라 나뉜다는 점에서 더 세분화된 훅 모음도 있습니다. 이것이 매퍼 영속화 훅이며 이 역시 매우 인기가 있습니다. 그러나 이 이벤트는 이미 진행 중인 플러시 과정의 문맥 안에서 진행되므로 더 신중하게 접근해야 합니다. 여기서는 많은 작업을 진행하는 것이 안전하지 않습니다.

이벤트는 다음과 같습니다.

- [`MapperEvents.before_insert()`](events.md#sqlalchemy.orm.MapperEvents.before_insert "sqlalchemy.orm.MapperEvents.before_insert")
- [`MapperEvents.after_insert()`](events.md#sqlalchemy.orm.MapperEvents.after_insert "sqlalchemy.orm.MapperEvents.after_insert")
- [`MapperEvents.before_update()`](events.md#sqlalchemy.orm.MapperEvents.before_update "sqlalchemy.orm.MapperEvents.before_update")
- [`MapperEvents.after_update()`](events.md#sqlalchemy.orm.MapperEvents.after_update "sqlalchemy.orm.MapperEvents.after_update")
- [`MapperEvents.before_delete()`](events.md#sqlalchemy.orm.MapperEvents.before_delete "sqlalchemy.orm.MapperEvents.before_delete")
- [`MapperEvents.after_delete()`](events.md#sqlalchemy.orm.MapperEvents.after_delete "sqlalchemy.orm.MapperEvents.after_delete")

참고

이러한 이벤트는 [세션 플러시 작업](session_basics.md#session-flushing)에**만** 적용되며, [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM 수준 INSERT/UPDATE/DELETE 기능에는 적용되지 **않는다는** 점에 유의해야 합니다. ORM 수준 DML을 가로채려면 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트를 사용하세요.

각 이벤트에는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper"), 매핑된 객체 자체, 그리고 INSERT, UPDATE, DELETE 문을 내보내는 데 사용하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 전달됩니다. 이 이벤트의 매력은 분명합니다. 애플리케이션이 특정 타입의 객체가 INSERT로 영속화되는 시점에 어떤 활동을 연결하고 싶다면 이 훅은 매우 구체적입니다. [`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 이벤트와 달리 대상을 찾기 위해 [`Session.new`](session_api.md#sqlalchemy.orm.Session.new "sqlalchemy.orm.Session.new") 같은 컬렉션을 검색할 필요가 없습니다. 그러나 내보낼 모든 INSERT, UPDATE, DELETE 문의 전체 목록을 나타내는 플러시 계획은 이 이벤트가 호출될 때 *이미 결정되어* 있으며, 이 단계에서는 변경할 수 없습니다. 따라서 주어진 객체에 가능한 변경은 객체의 행에 **국한된** 어트리뷰트에 대한 것뿐입니다. 그 객체나 다른 객체에 대한 다른 변경은 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태에 영향을 주어 제대로 기능하지 못하게 합니다.

이러한 매퍼 수준 영속화 이벤트 안에서 지원되지 않는 작업은 다음과 같습니다.

- [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")
- [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")
- 매핑된 컬렉션의 추가, 더하기, 제거, 삭제, 버리기 등
- 매핑된 관계 어트리뷰트의 설정/삭제 이벤트, 즉 `someobject.related = someotherobject`

[`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 전달되는 이유는 카운터를 증가시키거나 로그 테이블에 추가 행을 삽입하는 것과 같은 **간단한 SQL 작업을 여기서** [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 직접 **수행하도록** 권장하기 때문입니다.

플러시 이벤트 안에서 처리할 필요가 전혀 없는 객체별 작업도 많습니다. 가장 흔한 대안은 새 객체와 연관시킬 추가 객체를 만드는 것처럼, 객체의 `__init__()` 메서드 안에서 객체와 함께 추가 상태를 설정하는 것입니다. [간단한 검증기](mapped_attributes.md#simple-validators)에서 설명한 검증기를 사용하는 것도 또 다른 방법입니다. 이 함수는 어트리뷰트에 대한 변경을 가로채어, 어트리뷰트 변경에 반응하여 대상 객체에 추가적인 상태 변경을 설정할 수 있습니다. 이 두 방법 모두에서 객체는 플러시 단계에 도달하기 전에 올바른 상태가 됩니다.

## 객체 수명 주기 이벤트

이벤트의 또 다른 사용 사례는 객체의 수명 주기를 추적하는 것입니다. 이는 [객체 상태에 대한 간단한 소개](session_state_management.md#session-object-states)에서 처음 소개한 상태를 가리킵니다.

위의 모든 상태는 이벤트로 완전히 추적할 수 있습니다. 각 이벤트는 별개의 상태 전환을 나타냅니다. 즉 시작 상태와 도착 상태가 모두 추적 대상에 포함됩니다. 초기의 일시적 이벤트를 제외한 모든 이벤트는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체나 클래스를 기준으로 하므로, 특정 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 연관시키거나:

```python
from sqlalchemy import event
from sqlalchemy.orm import Session

session = Session()

@event.listens_for(session, "transient_to_pending")
def object_is_pending(session, obj):
    print("new pending: %s" % obj)
```

[`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스 자체, 또는 아마도 가장 유용한 형식일 특정 [`sessionmaker`](session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 연관시킬 수 있습니다:

```python
from sqlalchemy import event
from sqlalchemy.orm import sessionmaker

maker = sessionmaker()

@event.listens_for(maker, "transient_to_pending")
def object_is_pending(session, obj):
    print("new pending: %s" % obj)
```

물론 리스너를 하나의 함수에 쌓을 수 있으며, 이는 흔할 것입니다. 예를 들어 영속 상태에 들어가는 모든 객체를 추적하려면 다음과 같이 합니다:

```python
@event.listens_for(maker, "pending_to_persistent")
@event.listens_for(maker, "deleted_to_persistent")
@event.listens_for(maker, "detached_to_persistent")
@event.listens_for(maker, "loaded_as_persistent")
def detect_all_persistent(session, instance):
    print("object is now persistent: %s" % instance)
```

### 일시적(Transient)

모든 매핑된 객체는 처음 생성될 때 [일시적(transient)](../glossary.md#term-transient) 상태로 시작합니다. 이 상태에서 객체는 홀로 존재하며 어떤 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과도 연관되지 않습니다. 이 초기 상태에는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 없으므로 특정한 “전환” 이벤트가 없습니다. 그러나 일시적 객체가 만들어지는 시점을 가로채고 싶다면 [`InstanceEvents.init()`](events.md#sqlalchemy.orm.InstanceEvents.init "sqlalchemy.orm.InstanceEvents.init") 메서드가 아마도 가장 좋은 이벤트일 것입니다. 이 이벤트는 특정 클래스나 슈퍼클래스에 적용됩니다. 예를 들어 특정 선언적 기반의 모든 새 객체를 가로채려면 다음과 같이 합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import event

class Base(DeclarativeBase):
    pass

@event.listens_for(Base, "init", propagate=True)
def intercept_init(instance, args, kwargs):
    print("new transient: %s" % instance)
```

### 일시적에서 대기로

일시적 객체는 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드나 [`Session.add_all()`](session_api.md#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all") 메서드를 통해 처음 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관될 때 [대기(pending)](../glossary.md#term-pending) 상태가 됩니다. 명시적으로 추가된 참조하는 객체의 [“캐스케이드”](cascades.md#unitofwork-cascades) 결과로 객체가 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 포함될 수도 있습니다. 일시적에서 대기로의 전환은 [`SessionEvents.transient_to_pending()`](events.md#sqlalchemy.orm.SessionEvents.transient_to_pending "sqlalchemy.orm.SessionEvents.transient_to_pending") 이벤트로 감지할 수 있습니다:

```python
@event.listens_for(sessionmaker, "transient_to_pending")
def intercept_transient_to_pending(session, object_):
    print("transient to pending: %s" % object_)
```

### 대기에서 영속으로

[대기(pending)](../glossary.md#term-pending) 객체는 플러시가 진행되어 인스턴스에 대한 INSERT 문이 일어나면 [영속(persistent)](../glossary.md#term-persistent) 상태가 됩니다. 이제 객체에는 식별 키가 있습니다. [`SessionEvents.pending_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.pending_to_persistent "sqlalchemy.orm.SessionEvents.pending_to_persistent") 이벤트로 대기에서 영속으로의 전환을 추적합니다:

```python
@event.listens_for(sessionmaker, "pending_to_persistent")
def intercept_pending_to_persistent(session, object_):
    print("pending to persistent: %s" % object_)
```

### 대기에서 일시적으로

대기 중인 객체가 플러시되기 전에 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 호출되거나, 플러시되기 전에 객체에 대해 [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge") 메서드가 호출되면, [대기(pending)](../glossary.md#term-pending) 객체는 [일시적(transient)](../glossary.md#term-transient) 상태로 되돌아갈 수 있습니다. [`SessionEvents.pending_to_transient()`](events.md#sqlalchemy.orm.SessionEvents.pending_to_transient "sqlalchemy.orm.SessionEvents.pending_to_transient") 이벤트로 대기에서 일시적으로의 전환을 추적합니다:

```python
@event.listens_for(sessionmaker, "pending_to_transient")
def intercept_pending_to_transient(session, object_):
    print("transient to pending: %s" % object_)
```

### 영속 상태로 로드됨

객체는 데이터베이스에서 로드될 때 [영속(persistent)](../glossary.md#term-persistent) 상태로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 직접 나타날 수 있습니다. 이 상태 전환을 추적하는 것은 객체가 로드될 때 추적하는 것과 같은 뜻이며, [`InstanceEvents.load()`](events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load") 인스턴스 수준 이벤트를 사용하는 것과 같은 뜻입니다. 그러나 이 특정 경로로 영속 상태에 들어가는 객체를 가로채기 위한 세션 중심 훅으로 [`SessionEvents.loaded_as_persistent()`](events.md#sqlalchemy.orm.SessionEvents.loaded_as_persistent "sqlalchemy.orm.SessionEvents.loaded_as_persistent") 이벤트가 제공됩니다:

```python
@event.listens_for(sessionmaker, "loaded_as_persistent")
def intercept_loaded_as_persistent(session, object_):
    print("object loaded into persistent state: %s" % object_)
```

### 영속에서 일시적으로

객체가 처음에 대기 상태로 추가된 트랜잭션에 대해 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드가 호출되면 영속 객체는 일시적 상태로 되돌아갈 수 있습니다. ROLLBACK의 경우 이 객체를 영속 상태로 만든 INSERT 문이 롤백되고, 객체는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 퇴출되어 다시 일시적 상태가 됩니다. [`SessionEvents.persistent_to_transient()`](events.md#sqlalchemy.orm.SessionEvents.persistent_to_transient "sqlalchemy.orm.SessionEvents.persistent_to_transient") 이벤트 훅을 사용하여 영속에서 일시적으로 되돌아간 객체를 추적합니다:

```python
@event.listens_for(sessionmaker, "persistent_to_transient")
def intercept_persistent_to_transient(session, object_):
    print("persistent to transient: %s" % object_)
```

### 영속에서 삭제됨으로

영속 객체는 삭제 대상으로 표시된 객체가 플러시 과정 안에서 데이터베이스에서 삭제될 때 [삭제된(deleted)](../glossary.md#term-deleted) 상태에 들어갑니다. 이는 대상 객체에 대해 [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드가 호출되는 시점과 **같지 않다**는 점에 유의하세요. [`Session.delete()`](session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드는 객체를 삭제 대상으로 **표시**하기만 하며, 플러시가 진행될 때까지 실제 DELETE 문은 실행되지 않습니다. 대상 객체에 “삭제된” 상태가 존재하는 것은 플러시 후입니다.

“삭제된” 상태에서 객체는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 아주 미미하게만 연관됩니다. 아이덴티티 맵에도 없고, 삭제 대기 중이었던 때를 가리키는 [`Session.deleted`](session_api.md#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션에도 없습니다.

“삭제된” 상태에서 객체는 트랜잭션이 커밋되면 분리된 상태로 가거나, 대신 트랜잭션이 롤백되면 영속 상태로 되돌아갈 수 있습니다.

[`SessionEvents.persistent_to_deleted()`](events.md#sqlalchemy.orm.SessionEvents.persistent_to_deleted "sqlalchemy.orm.SessionEvents.persistent_to_deleted")로 영속에서 삭제됨으로의 전환을 추적합니다:

```python
@event.listens_for(sessionmaker, "persistent_to_deleted")
def intercept_persistent_to_deleted(session, object_):
    print("object was DELETEd, is now in deleted state: %s" % object_)
```

### 삭제됨에서 분리됨으로

삭제된 객체는 세션의 트랜잭션이 커밋될 때 [분리된(detached)](../glossary.md#term-detached) 상태가 됩니다. [`Session.commit()`](session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 호출된 후 데이터베이스 트랜잭션은 최종적이 되며, [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이제 삭제된 객체를 완전히 버리고 모든 연관을 제거합니다. [`SessionEvents.deleted_to_detached()`](events.md#sqlalchemy.orm.SessionEvents.deleted_to_detached "sqlalchemy.orm.SessionEvents.deleted_to_detached")를 사용하여 삭제됨에서 분리됨으로의 전환을 추적합니다:

```python
@event.listens_for(sessionmaker, "deleted_to_detached")
def intercept_deleted_to_detached(session, object_):
    print("deleted to detached: %s" % object_)
```

참고

객체가 삭제된 상태에 있는 동안에는 `inspect(object).deleted`로 접근할 수 있는 [`InstanceState.deleted`](internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 어트리뷰트가 True를 반환합니다. 그러나 객체가 분리되면 [`InstanceState.deleted`](internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted")는 다시 False를 반환합니다. 분리되었는지와 관계없이 객체가 삭제되었음을 감지하려면 [`InstanceState.was_deleted`](internals.md#sqlalchemy.orm.InstanceState.was_deleted "sqlalchemy.orm.InstanceState.was_deleted") 접근자를 사용하세요.

### 영속에서 분리됨으로

영속 객체는 [`Session.expunge()`](session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge"), [`Session.expunge_all()`](session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all"), [`Session.close()`](session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 통해 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과의 연관이 해제되면 [분리된(detached)](../glossary.md#term-detached) 상태가 됩니다.

참고

객체를 소유한 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 참조를 애플리케이션이 해제하여 가비지 컬렉션으로 버려지면, 객체는 **암묵적으로 분리될** 수도 있습니다. 이 경우 **이벤트는 발생하지 않습니다**.

[`SessionEvents.persistent_to_detached()`](events.md#sqlalchemy.orm.SessionEvents.persistent_to_detached "sqlalchemy.orm.SessionEvents.persistent_to_detached") 이벤트를 사용하여 영속에서 분리됨으로 옮겨 가는 객체를 추적합니다:

```python
@event.listens_for(sessionmaker, "persistent_to_detached")
def intercept_persistent_to_detached(session, object_):
    print("object became detached: %s" % object_)
```

### 분리됨에서 영속으로

분리된 객체는 [`Session.add()`](session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")나 이에 상응하는 메서드를 사용하여 세션과 다시 연관되면 영속 상태가 됩니다. [`SessionEvents.detached_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.detached_to_persistent "sqlalchemy.orm.SessionEvents.detached_to_persistent") 이벤트를 사용하여 분리됨에서 영속으로 되돌아가는 객체를 추적합니다:

```python
@event.listens_for(sessionmaker, "detached_to_persistent")
def intercept_detached_to_persistent(session, object_):
    print("object became persistent again: %s" % object_)
```

### 삭제됨에서 영속으로

[삭제된(deleted)](../glossary.md#term-deleted) 객체는 그 객체가 DELETE된 트랜잭션이 [`Session.rollback()`](session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드로 롤백되면 [영속(persistent)](../glossary.md#term-persistent) 상태로 되돌아갈 수 있습니다. [`SessionEvents.deleted_to_persistent()`](events.md#sqlalchemy.orm.SessionEvents.deleted_to_persistent "sqlalchemy.orm.SessionEvents.deleted_to_persistent") 이벤트를 사용하여 영속 상태로 되돌아가는 삭제된 객체를 추적합니다:

```python
@event.listens_for(sessionmaker, "deleted_to_persistent")
def intercept_deleted_to_persistent(session, object_):
    print("deleted to persistent: %s" % object_)
```

## 트랜잭션 이벤트

트랜잭션 이벤트를 사용하면 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 수준에서 트랜잭션 경계가 발생할 때와 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 트랜잭션 상태를 변경할 때 애플리케이션이 알림을 받을 수 있습니다.

- [`SessionEvents.after_transaction_create()`](events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create"), [`SessionEvents.after_transaction_end()`](events.md#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end") - 이 이벤트는 개별 데이터베이스 연결에 국한되지 않는 방식으로 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 논리적 트랜잭션 범위를 추적합니다. 이 이벤트는 `zope.sqlalchemy` 같은 트랜잭션 추적 시스템의 통합을 돕기 위한 것입니다. 애플리케이션이 어떤 외부 범위를 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 트랜잭션 범위와 맞추어야 할 때 이 이벤트를 사용하세요. 이 훅은 논리적 “서브트랜잭션”과 “중첩”(예: SAVEPOINT) 트랜잭션을 추적한다는 점에서 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 “중첩” 트랜잭션 동작을 그대로 비춥니다.
- [`SessionEvents.before_commit()`](events.md#sqlalchemy.orm.SessionEvents.before_commit "sqlalchemy.orm.SessionEvents.before_commit"), [`SessionEvents.after_commit()`](events.md#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit"), [`SessionEvents.after_begin()`](events.md#sqlalchemy.orm.SessionEvents.after_begin "sqlalchemy.orm.SessionEvents.after_begin"), [`SessionEvents.after_rollback()`](events.md#sqlalchemy.orm.SessionEvents.after_rollback "sqlalchemy.orm.SessionEvents.after_rollback"), [`SessionEvents.after_soft_rollback()`](events.md#sqlalchemy.orm.SessionEvents.after_soft_rollback "sqlalchemy.orm.SessionEvents.after_soft_rollback") - 이 이벤트를 사용하면 데이터베이스 연결의 관점에서 트랜잭션 이벤트를 추적할 수 있습니다. 특히 [`SessionEvents.after_begin()`](events.md#sqlalchemy.orm.SessionEvents.after_begin "sqlalchemy.orm.SessionEvents.after_begin")은 연결별 이벤트입니다. 둘 이상의 연결을 관리하는 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 현재 트랜잭션 안에서 각 연결이 사용되기 시작할 때 연결마다 개별적으로 이 이벤트를 내보냅니다. 롤백 및 커밋 이벤트는 DBAPI 연결 자체가 롤백 지시나 커밋 지시를 직접 받은 때를 가리킵니다.

## 어트리뷰트 변경 이벤트

어트리뷰트 변경 이벤트를 사용하면 객체의 특정 어트리뷰트가 수정되는 때를 가로챌 수 있습니다. 이러한 이벤트로는 [`AttributeEvents.set()`](events.md#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set"), [`AttributeEvents.append()`](events.md#sqlalchemy.orm.AttributeEvents.append "sqlalchemy.orm.AttributeEvents.append"), [`AttributeEvents.remove()`](events.md#sqlalchemy.orm.AttributeEvents.remove "sqlalchemy.orm.AttributeEvents.remove")가 있습니다. 이 이벤트는 특히 객체별 검증 작업에 매우 유용합니다. 그러나 배후에서 이러한 훅을 사용하는 “검증기” 훅을 사용하는 것이 훨씬 편리한 경우가 많습니다. 이에 관한 배경 설명은 [간단한 검증기](mapped_attributes.md#simple-validators)를 참고하세요. 어트리뷰트 이벤트는 역참조의 메커니즘 배후에도 있습니다. 어트리뷰트 이벤트의 사용을 보여 주는 예는 [어트리뷰트 계측](examples.md#examples-instrumentation)에 있습니다.
