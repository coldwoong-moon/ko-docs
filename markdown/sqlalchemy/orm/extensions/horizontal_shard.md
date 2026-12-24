<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/horizontal_shard.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 수평 샤딩

수평 샤딩 지원.

Session이 여러 데이터베이스에 걸쳐 쿼리와 영속화 작업을 분산할 수 있게 하는 기초적인 ‘수평 샤딩’ 시스템을 정의합니다.

사용 예는 소스 배포판에 포함된 [수평 샤딩](../examples.md#examples-sharding) 예제를 참고하세요.

Deep Alchemy

수평 샤딩 확장은 고급 기능이며, 복잡한 문 -> 데이터베이스 상호 작용과 단순하지 않은 경우의 반공개 API 사용이 관여합니다. 이처럼 더 복잡하고 프로덕션에서 덜 검증된 시스템을 사용하기 전에, 가장 흔하게는 “샤드”마다 별개의 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하는 것처럼 여러 데이터베이스 “샤드”를 참조하는 더 간단한 방식을 항상 먼저 고려해야 합니다.

## API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [set_shard_id](#sqlalchemy.ext.horizontal_shard.set_shard_id) | 기본 쿼리와 추가 관계 로더 및 열 로더에 특정 샤드 id를 적용하기 위한 문의 로더 옵션입니다. |
| [ShardedQuery](#sqlalchemy.ext.horizontal_shard.ShardedQuery) | [`ShardedSession`](#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession")과 함께 사용하는 Query 클래스입니다. |
| [ShardedSession](#sqlalchemy.ext.horizontal_shard.ShardedSession) |  |

***class* sqlalchemy.ext.horizontal_shard.ShardedSession**
  *상속 원본*: [`sqlalchemy.orm.session.Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.horizontal_shard.ShardedSession.__init__)() | ShardedSession을 생성합니다. |
  | [connection_callable](#sqlalchemy.ext.horizontal_shard.ShardedSession.connection_callable)() | 작업 단위의 플러시 과정에서 사용할 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 제공합니다. |
  | [get_bind](#sqlalchemy.ext.horizontal_shard.ShardedSession.get_bind)() | 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다. |

  ***method* [`sqlalchemy.ext.horizontal_shard.ShardedSession.`](#sqlalchemy.ext.horizontal_shard.ShardedSession)__init__(*shard_chooser: ShardChooser, identity_chooser: Optional[IdentityChooser] = None, execute_chooser: Optional[Callable[[ORMExecuteState], Iterable[Any]]] = None, shards: Optional[Dict[str, Any]] = None, query_cls: Type[Query[_T]] = <class 'sqlalchemy.ext.horizontal_shard.ShardedQuery'>, *, id_chooser: Optional[Callable[[Query[_T], Iterable[_T]], Iterable[Any]]] = None, query_chooser: Optional[Callable[[Executable], Iterable[Any]]] = None, kwargs: Any*) → None**
    ShardedSession을 생성합니다.

    **매개변수:**
      - **shard_chooser** – Mapper, 매핑된 인스턴스, 그리고 경우에 따라 SQL 절이 전달되면 샤드 ID를 반환하는 콜러블입니다. 이 id는 객체 안에 있는 어트리뷰트를 바탕으로 하거나 어떤 라운드 로빈 체계를 바탕으로 할 수 있습니다. 체계가 선택을 바탕으로 하는 경우, 인스턴스가 앞으로 그 샤드에 참여하는 것으로 표시하기 위한 상태를 인스턴스에 설정해야 합니다.
      - **identity_chooser** –

        Mapper와 기본 키 인수가 전달되며, 이 기본 키가 있을 수 있는 샤드 id의 리스트를 반환해야 하는 콜러블입니다.

        > 버전 2.0에서 변경: `identity_chooser` 매개변수가 `id_chooser` 매개변수를 대체합니다.
      - **execute_chooser** –

        주어진 [`ORMExecuteState`](../session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")에 대해 쿼리를 내보내야 하는 shard_id의 리스트를 반환합니다. 반환된 모든 샤드의 결과는 단일 목록으로 결합됩니다.

        버전 1.4에서 변경: `execute_chooser` 매개변수가 `query_chooser` 매개변수를 대체합니다.
      - **shards** – 문자열 샤드 이름을 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 대응시키는 딕셔너리입니다.

  ***method* [`sqlalchemy.ext.horizontal_shard.ShardedSession.`](#sqlalchemy.ext.horizontal_shard.ShardedSession)connection_callable(*mapper: [Mapper](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")[_T] | None = None*, *instance: Any | None = None*, *shard_id: ShardIdentifier | None = None*, *kw: Any*) → [Connection](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    작업 단위의 플러시 과정에서 사용할 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 제공합니다.

  ***method* [`sqlalchemy.ext.horizontal_shard.ShardedSession.`](#sqlalchemy.ext.horizontal_shard.ShardedSession)get_bind(*mapper: _EntityBindKey[_O] | None = None*, *, *shard_id: ShardIdentifier | None = None*, *instance: Any | None = None*, *clause: [ClauseElement](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *kw: Any*) → _SessionBind**
    이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다.

    “바인드”는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 명시적으로 직접 바인딩된 경우를 제외하면 보통 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 인스턴스입니다.

    여러 개로 바인딩되었거나 바인딩되지 않은 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우, `mapper` 인수나 `clause` 인수를 사용하여 반환할 적절한 바인드를 결정합니다.

    “mapper” 인수는 보통 [`Session.query()`](../session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query"), [`Session.flush()`](../session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 호출 안의 개별 INSERT/UPDATE/DELETE 작업 등의 ORM 작업을 통해 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 호출될 때 존재한다는 점에 유의하세요.

    해석 순서는 다음과 같습니다.

    1. mapper가 주어지고 [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")가 있으면, 먼저 사용 중인 매퍼를, 다음으로 사용 중인 매핑된 클래스를, 그다음으로 매핑된 클래스의 `__mro__`에 있는 기본 클래스를 더 구체적인 상위 클래스에서 더 일반적인 상위 클래스 순으로 바탕으로 하여 바인드를 찾습니다.
    2. clause가 주어지고 `Session.binds`가 있으면, 주어진 절에서 발견되는 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 중 `Session.binds`에 있는 것을 바탕으로 바인드를 찾습니다.
    3. `Session.binds`가 있으면 그것을 반환합니다.
    4. clause가 주어지면, 궁극적으로 절과 연관된 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    5. mapper가 주어지면, 매퍼가 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 선택 가능 객체와 궁극적으로 연관된 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    6. 바인드를 찾을 수 없으면 [`UnboundExecutionError`](../../core/exceptions.md#sqlalchemy.exc.UnboundExecutionError "sqlalchemy.exc.UnboundExecutionError")가 발생합니다.

    임의 종류의 바인드 해석 체계를 제공하기 위해 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 사용자 정의 서브클래스에서 [`Session.get_bind()`](../session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 재정의할 수 있다는 점에 유의하세요. [사용자 정의 수직 분할](../persistence_techniques.md#session-custom-partitioning)의 예제를 참고하세요.

    **매개변수:**
      - **mapper** – 선택적 매핑된 클래스 또는 대응하는 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스입니다. 바인드는 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서, 첫째로 이 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 “binds” 맵을 참조하여, 둘째로 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 바인드를 참조하여 도출할 수 있습니다.
      - **clause** – [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")(즉 [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`text()`](../../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 등)입니다. `mapper` 인수가 없거나 바인드를 만들 수 없으면, 주어진 표현식 구성 요소에서 바인딩된 요소, 보통 바인딩된 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 검색합니다.

    더 보기

    [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](../persistence_techniques.md#session-partitioning)

    [`Session.binds`](../session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

    [`Session.bind_mapper()`](../session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

    [`Session.bind_table()`](../session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

***class* sqlalchemy.ext.horizontal_shard.set_shard_id**
  *상속 원본*: `sqlalchemy.orm.ORMOption`

  기본 쿼리와 추가 관계 로더 및 열 로더에 특정 샤드 id를 적용하기 위한 문의 로더 옵션입니다.

  [`set_shard_id`](#sqlalchemy.ext.horizontal_shard.set_shard_id "sqlalchemy.ext.horizontal_shard.set_shard_id") 옵션은 모든 실행 가능한 문의 [`Executable.options()`](../../core/selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드를 사용하여 적용할 수 있습니다:

  ```python
  stmt = (
      select(MyObject)
      .where(MyObject.name == "some name")
      .options(set_shard_id("shard1"))
  )
  ```

  위에서 문은 호출될 때 기본 쿼리뿐 아니라 모든 관계 로딩 전략과 열 로딩 전략에 대해 “shard1” 샤드 식별자로 제한됩니다. 여기에는 [`selectinload()`](../queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 즉시 로더, [`defer()`](../queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 같은 지연된 열 로더, 지연 관계 로더 [`lazyload()`](../queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")가 포함됩니다.

  이런 방식으로 [`set_shard_id`](#sqlalchemy.ext.horizontal_shard.set_shard_id "sqlalchemy.ext.horizontal_shard.set_shard_id") 옵션은 [`Session.execute.bind_arguments`](../session_api.md#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 딕셔너리 안에서 “shard_id” 인수를 사용하는 것보다 훨씬 넓은 범위를 가집니다.

  버전 2.0.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.horizontal_shard.set_shard_id.__init__)() | [`set_shard_id`](#sqlalchemy.ext.horizontal_shard.set_shard_id "sqlalchemy.ext.horizontal_shard.set_shard_id") 옵션을 생성합니다. |
  | [propagate_to_loaders](#sqlalchemy.ext.horizontal_shard.set_shard_id.propagate_to_loaders) | True이면 관계 지연 로더와 어트리뷰트 로드 / 새로 고침 작업에서 일어나는 “보조” SELECT 문에도 이 옵션을 함께 전달해야 함을 나타냅니다. |

  ***method* [`sqlalchemy.ext.horizontal_shard.set_shard_id.`](#sqlalchemy.ext.horizontal_shard.set_shard_id)__init__(*shard_id: str*, *propagate_to_loaders: bool = True*)**
    [`set_shard_id`](#sqlalchemy.ext.horizontal_shard.set_shard_id "sqlalchemy.ext.horizontal_shard.set_shard_id") 옵션을 생성합니다.

    **매개변수:**
      - **shard_id** – 샤드 식별자
      - **propagate_to_loaders** – 기본값 `True`로 두면 [`lazyload()`](../queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")와 [`defer()`](../queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 같은 지연 로더에도 샤드 옵션이 적용됩니다. False이면 옵션이 로드된 객체로 전파되지 않습니다. [`defer()`](../queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")는 어떤 경우든 항상 부모 행의 shard_id로 제한되므로, 이 매개변수는 [`lazyload()`](../queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 전략의 동작에만 실질적인 효과가 있다는 점에 유의하세요.

  ***attribute* [`sqlalchemy.ext.horizontal_shard.set_shard_id.`](#sqlalchemy.ext.horizontal_shard.set_shard_id)propagate_to_loaders**
    True이면 관계 지연 로더와 어트리뷰트 로드 / 새로 고침 작업에서 일어나는 “보조” SELECT 문에도 이 옵션을 함께 전달해야 함을 나타냅니다.

    `ORMOption.statement_only`가 True이면 항상 False입니다.

***class* sqlalchemy.ext.horizontal_shard.ShardedQuery**
  *상속 원본*: [`sqlalchemy.orm.Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")

  [`ShardedSession`](#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession")과 함께 사용하는 Query 클래스입니다.

  Legacy Feature

  [`ShardedQuery`](#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery")는 레거시 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 클래스의 서브클래스입니다. [`ShardedSession`](#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession")은 이제 `ShardedSession.execute()` 메서드를 통해 2.0 스타일 실행을 지원합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [set_shard](#sqlalchemy.ext.horizontal_shard.ShardedQuery.set_shard)() | 단일 샤드 ID로 제한된 새 쿼리를 반환합니다. |

  ***method* [`sqlalchemy.ext.horizontal_shard.ShardedQuery.`](#sqlalchemy.ext.horizontal_shard.ShardedQuery)set_shard(*shard_id: str*) → Self**
    단일 샤드 ID로 제한된 새 쿼리를 반환합니다.

    반환된 쿼리를 사용하는 이후의 모든 작업은 다른 상태와 관계없이 단일 샤드에 대해 이루어집니다.

    2.0 스타일 실행에서는 shard_id를 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 bind_arguments 딕셔너리에 전달할 수 있습니다:

    ```python
    results = session.execute(stmt, bind_arguments={"shard_id": "my_shard"})
    ```
