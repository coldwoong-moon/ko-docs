<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/session_api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Session API

## Session과 sessionmaker()

| 객체 이름 | 설명 |
| --- | --- |
| [ORMExecuteState](#sqlalchemy.orm.ORMExecuteState) | [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅에 전달되는 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드 호출을 나타냅니다. |
| [Session](#sqlalchemy.orm.Session) | ORM 매핑된 객체의 영속성 연산을 관리합니다. |
| [sessionmaker](#sqlalchemy.orm.sessionmaker) | 구성 가능한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 팩토리입니다. |
| [SessionTransaction](#sqlalchemy.orm.SessionTransaction) | [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 수준 트랜잭션입니다. |
| [SessionTransactionOrigin](#sqlalchemy.orm.SessionTransactionOrigin) | [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 출처를 나타냅니다. |

***class* sqlalchemy.orm.sessionmaker**
  *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`, `typing.Generic`

  구성 가능한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 팩토리입니다.

  [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 팩토리는 호출될 때 여기에서 설정된 구성 인수를 사용하여 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 생성합니다.

  e.g.:

  ```python
  from sqlalchemy import create_engine
  from sqlalchemy.orm import sessionmaker

  # an Engine, which the Session will use for connection
  # resources
  engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/")

  Session = sessionmaker(engine)

  with Session() as session:
      session.add(some_object)
      session.add(some_other_object)
      session.commit()
  ```

  컨텍스트 관리자의 사용은 선택 사항입니다. 사용하지 않으면 반환된 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 통해 명시적으로 닫을 수 있습니다. `try:/finally:` 블록의 사용은 선택 사항이지만, 데이터베이스 오류가 있더라도 닫기가 수행되도록 보장합니다:

  ```python
  session = Session()
  try:
      session.add(some_object)
      session.add(some_other_object)
      session.commit()
  finally:
      session.close()
  ```

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 팩토리 역할을 하는 것과 같은 방식으로 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 팩토리 역할을 합니다. 이런 식으로 [`sessionmaker.begin()`](#sqlalchemy.orm.sessionmaker.begin "sqlalchemy.orm.sessionmaker.begin") 메서드도 포함되어 있으며, 이 메서드는 트랜잭션을 시작하고 커밋할 뿐만 아니라 완료되면 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 닫고, 오류가 발생하면 트랜잭션을 롤백하는 컨텍스트 관리자를 제공합니다:

  ```python
  Session = sessionmaker(engine)

  with Session.begin() as session:
      session.add(some_object)
      session.add(some_other_object)
  # commits transaction, closes session
  ```

  버전 1.4에 추가.

  [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 호출하여 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성할 때 메서드에 키워드 인수를 전달할 수도 있습니다. 이러한 인수는 전역으로 구성된 매개변수의 인수를 재정의합니다. 아래에서는 특정 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 바인딩된 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 사용하여, 대신 해당 엔진에서 확보한 특정 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 바인딩된 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성합니다:

  ```python
  Session = sessionmaker(engine)

  # bind an individual session to a connection

  with engine.connect() as connection:
      with Session(bind=connection) as session:
          ...  # work with session
  ```

  이 클래스에는 [`sessionmaker.configure()`](#sqlalchemy.orm.sessionmaker.configure "sqlalchemy.orm.sessionmaker.configure") 메서드도 포함되어 있으며, 이후 생성되는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 적용될 추가 키워드 인수를 팩토리에 지정하는 데 사용할 수 있습니다. 이는 보통 기존 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 팩토리를 처음 사용하기 전에 하나 이상의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 연관시키는 데 사용합니다:

  ```python
  # application starts, sessionmaker does not have
  # an engine bound yet
  Session = sessionmaker()

  # ... later, when an engine URL is read from a configuration
  # file or other events allow the engine to be created
  engine = create_engine("sqlite:///foo.db")
  Session.configure(bind=engine)

  sess = Session()
  # work with session
  ```

  더 보기

  [Session 열고 닫기](session_basics.md#session-getting) - [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 사용한 세션 생성에 관한 소개 글.

  | Member Name | 설명 |
  | --- | --- |
  | [__call__](#sqlalchemy.orm.sessionmaker.__call__)() | 이 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")에 설정된 구성을 사용하여 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 생성합니다. |
  | [__init__](#sqlalchemy.orm.sessionmaker.__init__)() | 새 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 생성합니다. |
  | [begin](#sqlalchemy.orm.sessionmaker.begin)() | 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 커밋하는 트랜잭션을 모두 제공하는 컨텍스트 관리자를 생성합니다. |
  | [configure](#sqlalchemy.orm.sessionmaker.configure)() | 이 sessionmaker의 인수를 (재)구성합니다. |
  | [identity_key](#sqlalchemy.orm.sessionmaker.identity_key)() | 아이덴티티 키를 반환합니다. |
  | [object_session](#sqlalchemy.orm.sessionmaker.object_session)() | 객체가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |

  ***method* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)__call__(*local_kw: Any*) → _S**
    이 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")에 설정된 구성을 사용하여 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 생성합니다.

    Python에서 `__call__` 메서드는 객체가 함수와 같은 방식으로 “호출”될 때 객체에서 호출됩니다:

    ```python
    Session = sessionmaker(some_engine)
    session = Session()  # invokes sessionmaker.__call__()
    ```

  ***method* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)__init__(*bind: Optional[_SessionBind] = None*, *, *class_: Type[_S] = <class 'sqlalchemy.orm.session.Session'>*, *autoflush: bool = True*, *expire_on_commit: bool = True*, *info: Optional[_InfoType] = None*, *kw: Any*)**
    새 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 생성합니다.

    `class_`를 제외한 여기의 모든 인수는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 직접 받는 인수에 대응합니다. 매개변수에 관한 자세한 내용은 [`Session.__init__()`](#sqlalchemy.orm.Session.__init__ "sqlalchemy.orm.Session.__init__") docstring을 참고하세요.

    **매개변수:**
      - **bind** – 새로 생성되는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 연관될 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 기타 `Connectable`입니다.
      - **class_** – 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 생성하는 데 사용할 클래스입니다. 기본값은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.
      - **autoflush** –

        새로 생성되는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 사용할 자동 플러시 설정입니다.

        더 보기

        [플러시](session_basics.md#session-flushing) - 자동 플러시에 관한 추가 배경 설명
      - **expire_on_commit=True** – 새로 생성되는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 사용할 [`Session.expire_on_commit`](#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 설정입니다.
      - **info** – [`Session.info`](#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info")를 통해 사용할 수 있는 정보의 선택적 딕셔너리입니다. 특정 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성 연산에 `info` 매개변수를 지정하면 이 딕셔너리는 교체되지 않고 *업데이트*된다는 점에 유의하세요.
      - ****kw** – 다른 모든 키워드 인수는 새로 생성되는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 생성자에 전달됩니다.

  ***method* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)begin() → AbstractContextManager[_S]**
    새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 커밋하는 트랜잭션을 모두 제공하는 컨텍스트 관리자를 생성합니다.

    e.g.:

    ```python
    Session = sessionmaker(some_engine)

    with Session.begin() as session:
        session.add(some_object)

    # commits transaction, closes session
    ```

    버전 1.4에 추가.

  ***method* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)configure(*new_kw: Any*) → None**
    이 sessionmaker의 인수를 (재)구성합니다.

    e.g.:

    ```python
    Session = sessionmaker()

    Session.configure(bind=create_engine("sqlite://"))
    ```

  ***classmethod* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)identity_key(*class_: Type[Any] | None = None*, *ident: Any | [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: Any | None = None*, *row: [Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[Any]**
    *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`의 `sqlalchemy.orm.session._SessionClassMethods.identity_key` 메서드

    아이덴티티 키를 반환합니다.

    이는 [`identity_key()`](mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key")의 별칭입니다.

  ***classmethod* [`sqlalchemy.orm.sessionmaker.`](#sqlalchemy.orm.sessionmaker)object_session(*instance: object*) → [Session](#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
    *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`의 `sqlalchemy.orm.session._SessionClassMethods.object_session` 메서드

    객체가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

    이는 [`object_session()`](#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")의 별칭입니다.

***class* sqlalchemy.orm.ORMExecuteState**
  *상속 원본*: `sqlalchemy.util.langhelpers.MemoizedSlots`

  [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅에 전달되는 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드 호출을 나타냅니다.

  버전 1.4에 추가.

  더 보기

  [실행 이벤트](session_events.md#session-execute-events) - [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute")를 사용하는 방법에 관한 최상위 문서

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.ORMExecuteState.__init__)() | 새 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")를 생성합니다. |
  | [all_mappers](#sqlalchemy.orm.ORMExecuteState.all_mappers) | 이 문의 최상위 수준에 관련된 모든 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 시퀀스를 반환합니다. |
  | [bind_arguments](#sqlalchemy.orm.ORMExecuteState.bind_arguments) | [`Session.execute.bind_arguments`](#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 딕셔너리로 전달된 딕셔너리입니다. |
  | [bind_mapper](#sqlalchemy.orm.ORMExecuteState.bind_mapper) | 기본 “바인드” 매퍼인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다. |
  | [execution_options](#sqlalchemy.orm.ORMExecuteState.execution_options) | 현재 실행 옵션의 전체 딕셔너리입니다. |
  | [invoke_statement](#sqlalchemy.orm.ORMExecuteState.invoke_statement)() | 이미 진행된 이벤트를 다시 호출하지 않고 이 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")가 나타내는 문을 실행합니다. |
  | [is_column_load](#sqlalchemy.orm.ORMExecuteState.is_column_load) | 연산이 기존 ORM 객체의 열 지향 어트리뷰트를 새로 고치는 것이면 True를 반환합니다. |
  | [is_delete](#sqlalchemy.orm.ORMExecuteState.is_delete) | DELETE 연산이면 True를 반환합니다. |
  | [is_executemany](#sqlalchemy.orm.ORMExecuteState.is_executemany) | 매개변수가 둘 이상의 딕셔너리가 있는 다중 요소 딕셔너리 리스트이면 True를 반환합니다. |
  | [is_from_statement](#sqlalchemy.orm.ORMExecuteState.is_from_statement) | 이 연산이 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 연산이면 True를 반환합니다. |
  | [is_insert](#sqlalchemy.orm.ORMExecuteState.is_insert) | INSERT 연산이면 True를 반환합니다. |
  | [is_orm_statement](#sqlalchemy.orm.ORMExecuteState.is_orm_statement) | 연산이 ORM 문이면 True를 반환합니다. |
  | [is_relationship_load](#sqlalchemy.orm.ORMExecuteState.is_relationship_load) | 이 로드가 관계를 대신하여 객체를 로드하는 것이면 True를 반환합니다. |
  | [is_select](#sqlalchemy.orm.ORMExecuteState.is_select) | SELECT 연산이면 True를 반환합니다. |
  | [is_update](#sqlalchemy.orm.ORMExecuteState.is_update) | UPDATE 연산이면 True를 반환합니다. |
  | [lazy_loaded_from](#sqlalchemy.orm.ORMExecuteState.lazy_loaded_from) | 지연 로드 연산에 이 문 실행을 사용하는 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")입니다. |
  | [load_options](#sqlalchemy.orm.ORMExecuteState.load_options) | 이 실행에 사용될 load_options를 반환합니다. |
  | [loader_strategy_path](#sqlalchemy.orm.ORMExecuteState.loader_strategy_path) | 현재 로드 경로의 `PathRegistry`를 반환합니다. |
  | [local_execution_options](#sqlalchemy.orm.ORMExecuteState.local_execution_options) | [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 전달된 실행 옵션의 딕셔너리 뷰입니다. |
  | [parameters](#sqlalchemy.orm.ORMExecuteState.parameters) | [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달된 매개변수의 선택적 매핑 또는 매핑 리스트입니다. |
  | [session](#sqlalchemy.orm.ORMExecuteState.session) | 사용 중인 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다. |
  | [statement](#sqlalchemy.orm.ORMExecuteState.statement) | 호출되는 SQL 문입니다. |
  | [update_delete_options](#sqlalchemy.orm.ORMExecuteState.update_delete_options) | 이 실행에 사용될 update_delete_options를 반환합니다. |
  | [update_execution_options](#sqlalchemy.orm.ORMExecuteState.update_execution_options)() | 로컬 실행 옵션을 새 값으로 업데이트합니다. |
  | [user_defined_options](#sqlalchemy.orm.ORMExecuteState.user_defined_options) | 호출되는 문과 연관된 `UserDefinedOptions`의 시퀀스입니다. |

  ***method* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)__init__(*session: [Session](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")*, *statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *parameters: _CoreAnyExecuteParams | None*, *execution_options: _ExecuteOptions*, *bind_arguments: _BindArguments*, *compile_state_cls: Type[_ORMCompileState] | None*, *events_todo: List[_InstanceLevelDispatch[[Session](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")]]*)**
    새 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")를 생성합니다.

    이 객체는 내부적으로 생성됩니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)all_mappers**
    이 문의 최상위 수준에 관련된 모든 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 시퀀스를 반환합니다.

    “최상위 수준”이란 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 쿼리의 경우 결과 집합 행에 표현될 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체를, [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 쿼리의 경우 UPDATE 또는 DELETE의 주된 대상인 매퍼를 의미합니다.

    버전 1.4.0b2에 추가.

    더 보기

    [`ORMExecuteState.bind_mapper`](#sqlalchemy.orm.ORMExecuteState.bind_mapper "sqlalchemy.orm.ORMExecuteState.bind_mapper")

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)bind_arguments*: _BindArguments***
    [`Session.execute.bind_arguments`](#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 딕셔너리로 전달된 딕셔너리입니다.

    이 딕셔너리는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 확장이, 데이터베이스 연결 집합 중 어떤 연결을 사용하여 이 문을 호출해야 하는지 결정하는 데 도움이 되는 인수를 전달하는 데 사용할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)bind_mapper**
    기본 “바인드” 매퍼인 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다.

    ORM 문을 호출하는 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState") 객체의 경우, 즉 [`ORMExecuteState.is_orm_statement`](#sqlalchemy.orm.ORMExecuteState.is_orm_statement "sqlalchemy.orm.ORMExecuteState.is_orm_statement") 어트리뷰트가 `True`이면, 이 어트리뷰트는 문의 “기본” 매퍼로 간주되는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 반환합니다. “바인드 매퍼”라는 용어는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체가 매핑된 클래스를 키로 하는 여러 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 “바인딩”될 수 있고, “바인드 매퍼”가 그 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체 중 어떤 것이 선택될지 결정한다는 사실을 가리킵니다.

    단일 매핑된 클래스에 대해 호출되는 문의 경우, [`ORMExecuteState.bind_mapper`](#sqlalchemy.orm.ORMExecuteState.bind_mapper "sqlalchemy.orm.ORMExecuteState.bind_mapper")는 이 매퍼를 얻는 신뢰할 수 있는 방법이 되도록 만들어졌습니다.

    버전 1.4.0b2에 추가.

    더 보기

    [`ORMExecuteState.all_mappers`](#sqlalchemy.orm.ORMExecuteState.all_mappers "sqlalchemy.orm.ORMExecuteState.all_mappers")

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)execution_options*: _ExecuteOptions***
    현재 실행 옵션의 전체 딕셔너리입니다.

    이는 문 수준 옵션과 로컬로 전달된 실행 옵션을 병합한 것입니다.

    더 보기

    [`ORMExecuteState.local_execution_options`](#sqlalchemy.orm.ORMExecuteState.local_execution_options "sqlalchemy.orm.ORMExecuteState.local_execution_options")

    [`Executable.execution_options()`](../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options")

    [ORM 실행 옵션](queryguide/api.md#orm-queryguide-execution-options)

  ***method* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)invoke_statement(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") | None = None*, *params: _CoreAnyExecuteParams | None = None*, *execution_options: OrmExecuteOptionsParameter | None = None*, *bind_arguments: _BindArguments | None = None*) → [Result](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]**
    이미 진행된 이벤트를 다시 호출하지 않고 이 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")가 나타내는 문을 실행합니다.

    이 메서드는 본질적으로 현재 [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트가 호출되고 있는 현재 문의 재진입 실행을 수행합니다. 이것의 사용 사례는 오프라인 캐시에서 결과를 조회하거나 여러 실행의 결과를 연결하는 방식과 같이, 최종 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 반환되는 방식을 재정의하려는 이벤트 핸들러입니다.

    [`SessionEvents.do_orm_execute()`](events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 안의 실제 핸들러 함수가 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환하여 호출한 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드로 전파되면, [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드의 나머지 부분은 실행되지 않고 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 호출자에게 즉시 반환됩니다.

    **매개변수:**
      - **statement** – 현재 [`ORMExecuteState.statement`](#sqlalchemy.orm.ORMExecuteState.statement "sqlalchemy.orm.ORMExecuteState.statement")가 나타내는 문 대신 호출할 선택적 문입니다.
      - **params** –

        이 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")의 기존 [`ORMExecuteState.parameters`](#sqlalchemy.orm.ORMExecuteState.parameters "sqlalchemy.orm.ORMExecuteState.parameters")에 병합될 매개변수의 선택적 딕셔너리 또는 매개변수의 리스트입니다.

        버전 2.0에서 변경: executemany 실행에 매개변수 딕셔너리의 리스트가 허용됩니다.
      - **execution_options** – 이 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")의 기존 [`ORMExecuteState.execution_options`](#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")에 병합될 실행 옵션의 선택적 딕셔너리입니다.
      - **bind_arguments** – 이 [`ORMExecuteState`](#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState")의 현재 [`ORMExecuteState.bind_arguments`](#sqlalchemy.orm.ORMExecuteState.bind_arguments "sqlalchemy.orm.ORMExecuteState.bind_arguments")에 병합될 bind_arguments의 선택적 딕셔너리입니다.

    **반환:**
      ORM 수준 결과가 있는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

    더 보기

    [문 다시 실행하기](session_events.md#do-orm-execute-re-executing) - [`ORMExecuteState.invoke_statement()`](#sqlalchemy.orm.ORMExecuteState.invoke_statement "sqlalchemy.orm.ORMExecuteState.invoke_statement")의 적절한 사용법에 관한 배경 설명과 예제.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_column_load**
    연산이 기존 ORM 객체의 열 지향 어트리뷰트를 새로 고치는 것이면 True를 반환합니다.

    이는 [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")와 같은 연산 중에, 그리고 [`defer()`](queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")로 지연된 어트리뷰트가 로드되거나, [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")로 직접 만료되었거나 커밋 연산을 통해 만료된 어트리뷰트가 로드될 때 발생합니다.

    이러한 연산이 발생할 때 핸들러는 쿼리에 옵션을 추가하지 않는 것이 거의 확실히 바람직합니다. 쿼리는 추가 WHERE 기준이 없어야 하는 단순한 기본 키 조회여야 하며, 인스턴스와 함께 이동하는 로더 옵션은 이미 쿼리에 추가되어 있기 때문입니다.

    버전 1.4.0b2에 추가.

    더 보기

    [`ORMExecuteState.is_relationship_load`](#sqlalchemy.orm.ORMExecuteState.is_relationship_load "sqlalchemy.orm.ORMExecuteState.is_relationship_load")

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_delete**
    DELETE 연산이면 True를 반환합니다.

    버전 2.0.30에서 변경: - the attribute is also True for a
    [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") construct that is itself against
    a [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") construct, such as
    `select(Entity).from_statement(delete(..))`

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_executemany**
    매개변수가 둘 이상의 딕셔너리가 있는 다중 요소 딕셔너리 리스트이면 True를 반환합니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_from_statement**
    이 연산이 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 연산이면 True를 반환합니다.

    `select().from_statement()` 구성 요소는 INSERT/UPDATE/DELETE RETURNING 종류의 문과도 함께 사용할 수 있으므로 이는 [`ORMExecuteState.is_select`](#sqlalchemy.orm.ORMExecuteState.is_select "sqlalchemy.orm.ORMExecuteState.is_select")와는 독립적입니다. [`ORMExecuteState.is_select`](#sqlalchemy.orm.ORMExecuteState.is_select "sqlalchemy.orm.ORMExecuteState.is_select")는 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 자체가 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에 대한 것인 경우에만 설정됩니다.

    버전 2.0.30에 추가.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_insert**
    INSERT 연산이면 True를 반환합니다.

    버전 2.0.30에서 변경: - the attribute is also True for a
    [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") construct that is itself against
    a [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") construct, such as
    `select(Entity).from_statement(insert(..))`

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_orm_statement**
    연산이 ORM 문이면 True를 반환합니다.

    이는 호출되는 select(), insert(), update() 또는 delete()에 ORM 엔티티가 대상으로 포함되어 있음을 나타냅니다. ORM 엔티티가 없고 대신 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터만 참조하는 문은 Core SQL 문으로 호출되며 ORM 수준의 자동화가 일어나지 않습니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_relationship_load**
    이 로드가 관계를 대신하여 객체를 로드하는 것이면 True를 반환합니다.

    이는 적용 중인 로더가 LazyLoader, SelectInLoader, SubqueryLoader 또는 이와 비슷한 것이며, 내보내지는 전체 SELECT 문이 관계 로드를 대신하는 것이라는 의미입니다.

    이러한 연산이 발생할 때 핸들러는 쿼리에 옵션을 추가하지 않는 것이 거의 확실히 바람직합니다. 로더 옵션은 이미 관계 로더로 전파될 수 있으며 이미 존재해야 하기 때문입니다.

    더 보기

    [`ORMExecuteState.is_column_load`](#sqlalchemy.orm.ORMExecuteState.is_column_load "sqlalchemy.orm.ORMExecuteState.is_column_load")

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_select**
    SELECT 연산이면 True를 반환합니다.

    버전 2.0.30에서 변경: - the attribute is also True for a
    [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") construct that is itself against
    a [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") construct, such as
    `select(Entity).from_statement(select(..))`

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)is_update**
    UPDATE 연산이면 True를 반환합니다.

    버전 2.0.30에서 변경: - the attribute is also True for a
    [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") construct that is itself against
    a [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") construct, such as
    `select(Entity).from_statement(update(..))`

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)lazy_loaded_from**
    지연 로드 연산에 이 문 실행을 사용하는 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")입니다.

    이 어트리뷰트의 주된 근거는 수평 샤딩 확장을 지원하는 것이며, 이 확장이 생성하는 특정 쿼리 실행 시점 훅 안에서 사용할 수 있습니다. 이를 위해 이 어트리뷰트는 **쿼리 실행 시점**에만 의미가 있도록 만들어졌으며, 중요한 점은 쿼리 컴파일 시점을 포함하여 그 이전의 어떤 시점에도 의미가 없다는 것입니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)load_options**
    이 실행에 사용될 load_options를 반환합니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)loader_strategy_path**
    현재 로드 경로의 `PathRegistry`를 반환합니다.

    이 객체는 특정 객체나 컬렉션이 로드될 때 쿼리에서 관계를 따라가는 “경로”를 나타냅니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)local_execution_options*: _ExecuteOptions***
    [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드에 전달된 실행 옵션의 딕셔너리 뷰입니다.

    여기에는 호출되는 문과 연관되었을 수 있는 옵션이 포함되지 않습니다.

    더 보기

    [`ORMExecuteState.execution_options`](#sqlalchemy.orm.ORMExecuteState.execution_options "sqlalchemy.orm.ORMExecuteState.execution_options")

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)parameters*: _CoreAnyExecuteParams | None***
    [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달된 매개변수의 선택적 매핑 또는 매핑 리스트입니다.

    제자리에서 변경하거나 다시 할당할 수 있으며, 이는 메서드에 전달되는 유효한 매개변수로 적용됩니다.

    버전 2.1에서 변경: 이제 [`ORMExecuteState.parameters`](#sqlalchemy.orm.ORMExecuteState.parameters "sqlalchemy.orm.ORMExecuteState.parameters")를 변경하거나 교체할 수 있습니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)session*: [Session](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")***
    사용 중인 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")입니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)statement*: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")***
    호출되는 SQL 문입니다.

    [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 조회하는 것과 같은 ORM 선택의 경우, 이는 ORM 쿼리에서 생성된 [`select`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 인스턴스입니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)update_delete_options**
    이 실행에 사용될 update_delete_options를 반환합니다.

  ***method* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)update_execution_options(*opts: Any*) → None**
    로컬 실행 옵션을 새 값으로 업데이트합니다.

  ***attribute* [`sqlalchemy.orm.ORMExecuteState.`](#sqlalchemy.orm.ORMExecuteState)user_defined_options**
    호출되는 문과 연관된 `UserDefinedOptions`의 시퀀스입니다.

    버전 2.1에서 변경: - the returned option take into
    consideration any options added before calling
    [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") or
    [`Query.with_entities()`](queryguide/query.md#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities").

***class* sqlalchemy.orm.Session**
  *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`, `sqlalchemy.event.registry.EventTarget`

  ORM 매핑된 객체의 영속성 연산을 관리합니다.

  [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 **동시 스레드에서 사용하기에 안전하지 않습니다.** 배경 설명은 [Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?](session_basics.md#session-faq-threadsafe)를 참고하세요.

  Session의 사용 패러다임은 [Session 사용하기](session.md)에서 설명합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.Session.__init__)() | 새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성합니다. |
  | [add](#sqlalchemy.orm.Session.add)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다. |
  | [add_all](#sqlalchemy.orm.Session.add_all)() | 주어진 인스턴스 컬렉션을 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다. |
  | [begin](#sqlalchemy.orm.Session.begin)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아직 시작되지 않았으면 트랜잭션이나 중첩 트랜잭션을 시작합니다. |
  | [begin_nested](#sqlalchemy.orm.Session.begin_nested)() | 이 Session에서 “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작합니다. |
  | [bind_mapper](#sqlalchemy.orm.Session.bind_mapper)() | [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 또는 임의의 Python 클래스를 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 같은 “바인드”와 연관시킵니다. |
  | [bind_table](#sqlalchemy.orm.Session.bind_table)() | [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 같은 “바인드”와 연관시킵니다. |
  | [binds](#sqlalchemy.orm.Session.binds) | 바인드 대상에서 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로의 불변 매핑입니다. |
  | [bulk_insert_mappings](#sqlalchemy.orm.Session.bulk_insert_mappings)() | 주어진 매핑 딕셔너리 리스트의 대량 삽입을 수행합니다. |
  | [bulk_save_objects](#sqlalchemy.orm.Session.bulk_save_objects)() | 주어진 객체 리스트의 대량 저장을 수행합니다. |
  | [bulk_update_mappings](#sqlalchemy.orm.Session.bulk_update_mappings)() | 주어진 매핑 딕셔너리 리스트의 대량 업데이트를 수행합니다. |
  | [close](#sqlalchemy.orm.Session.close)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다. |
  | [commit](#sqlalchemy.orm.Session.commit)() | 대기 중인 변경 사항을 플러시하고 현재 트랜잭션을 커밋합니다. |
  | [connection](#sqlalchemy.orm.Session.connection)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다. |
  | [delete](#sqlalchemy.orm.Session.delete)() | 인스턴스를 삭제된 것으로 표시합니다. |
  | [delete_all](#sqlalchemy.orm.Session.delete_all)() | 여러 인스턴스에 대해 [`Session.delete()`](#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출합니다. |
  | [deleted](#sqlalchemy.orm.Session.deleted) | 이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다 |
  | [dirty](#sqlalchemy.orm.Session.dirty) | 더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다. |
  | [enable_relationship_loading](#sqlalchemy.orm.Session.enable_relationship_loading)() | 관련 객체 로딩을 위해 객체를 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관시킵니다. |
  | [execute](#sqlalchemy.orm.Session.execute)() | SQL 표현식 구성 요소를 실행합니다. |
  | [expire](#sqlalchemy.orm.Session.expire)() | 인스턴스의 어트리뷰트를 만료시킵니다. |
  | [expire_all](#sqlalchemy.orm.Session.expire_all)() | 이 Session 안의 모든 영속 인스턴스를 만료시킵니다. |
  | [expunge](#sqlalchemy.orm.Session.expunge)() | 이 `Session`에서 instance를 제거합니다. |
  | [expunge_all](#sqlalchemy.orm.Session.expunge_all)() | 이 `Session`에서 모든 객체 인스턴스를 제거합니다. |
  | [flush](#sqlalchemy.orm.Session.flush)() | 모든 객체 변경 사항을 데이터베이스에 플러시합니다. |
  | [get](#sqlalchemy.orm.Session.get)() | 주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다. |
  | [get_bind](#sqlalchemy.orm.Session.get_bind)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다. |
  | [get_nested_transaction](#sqlalchemy.orm.Session.get_nested_transaction)() | 현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다. |
  | [get_one](#sqlalchemy.orm.Session.get_one)() | 주어진 기본 키 식별자를 바탕으로 정확히 하나의 인스턴스를 반환하며, 찾지 못하면 예외를 발생시킵니다. |
  | [get_transaction](#sqlalchemy.orm.Session.get_transaction)() | 현재 진행 중인 루트 트랜잭션이 있으면 반환합니다. |
  | [identity_key](#sqlalchemy.orm.Session.identity_key)() | 아이덴티티 키를 반환합니다. |
  | [identity_map](#sqlalchemy.orm.Session.identity_map) | 객체 아이덴티티에서 객체 자체로의 매핑입니다. |
  | [in_nested_transaction](#sqlalchemy.orm.Session.in_nested_transaction)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 중첩 트랜잭션, 예를 들어 SAVEPOINT를 시작했으면 True를 반환합니다. |
  | [in_transaction](#sqlalchemy.orm.Session.in_transaction)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션을 시작했으면 True를 반환합니다. |
  | [info](#sqlalchemy.orm.Session.info) | 사용자가 수정할 수 있는 딕셔너리입니다. |
  | [invalidate](#sqlalchemy.orm.Session.invalidate)() | 연결 무효화를 사용하여 이 Session을 닫습니다. |
  | [is_active](#sqlalchemy.orm.Session.is_active) | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다. |
  | [is_modified](#sqlalchemy.orm.Session.is_modified)() | 주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다. |
  | [merge](#sqlalchemy.orm.Session.merge)() | 주어진 인스턴스의 상태를 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 대응하는 인스턴스로 복사합니다. |
  | [merge_all](#sqlalchemy.orm.Session.merge_all)() | 여러 인스턴스에 대해 [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 호출합니다. |
  | [new](#sqlalchemy.orm.Session.new) | 이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다. |
  | [no_autoflush](#sqlalchemy.orm.Session.no_autoflush) | 자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다. |
  | [object_session](#sqlalchemy.orm.Session.object_session)() | 객체가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |
  | [prepare](#sqlalchemy.orm.Session.prepare)() | 진행 중인 현재 트랜잭션을 2단계 커밋을 위해 준비합니다. |
  | [query](#sqlalchemy.orm.Session.query)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대응하는 새 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다. |
  | [refresh](#sqlalchemy.orm.Session.refresh)() | 주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다. |
  | [reset](#sqlalchemy.orm.Session.reset)() | 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다. |
  | [rollback](#sqlalchemy.orm.Session.rollback)() | 진행 중인 현재 트랜잭션을 롤백합니다. |
  | [scalar](#sqlalchemy.orm.Session.scalar)() | 문을 실행하고 스칼라 결과를 반환합니다. |
  | [scalars](#sqlalchemy.orm.Session.scalars)() | 문을 실행하고 결과를 스칼라로 반환합니다. |

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)__init__(*bind: _SessionBind | None = None*, *, *autoflush: bool = True*, *future: Literal[True] = True*, *expire_on_commit: bool = True*, *autobegin: bool = True*, *twophase: bool = False*, *binds: Dict[_SessionBindKey, _SessionBind] | None = None*, *enable_baked_queries: bool = True*, *info: _InfoType | None = None*, *query_cls: Type[[Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]] | None = None*, *autocommit: Literal[False] = False*, *join_transaction_mode: JoinTransactionMode = 'conditional_savepoint'*, *close_resets_only: bool | _NoArg = _NoArg.NO_ARG*, *execution_options: OrmExecuteOptionsParameter = {}*)**
    새 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성합니다.

    주어진 인수 집합으로 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성하는 콜러블을 만드는 데 사용하는 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 함수도 참고하세요.

    **매개변수:**
      - **autoflush** –

        `True`이면 모든 쿼리 연산은 진행하기 전에 이 `Session`에 [`Session.flush()`](#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 호출을 실행합니다. 이는 데이터베이스 쿼리가 결과를 조회하도록 [`Session.flush()`](#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")를 반복해서 호출할 필요가 없게 하는 편의 기능입니다.

        더 보기

        [플러시](session_basics.md#session-flushing) - 자동 플러시에 관한 추가 배경 설명
      - **autobegin** –

        연산이 데이터베이스 접근을 요청할 때 트랜잭션을 자동으로 시작합니다(즉 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 호출하는 것과 동등). 기본값은 `True`입니다. 생성 후, 그리고 [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback"), [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 또는 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 호출된 후 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 암묵적으로 트랜잭션을 시작하지 않도록 하려면 `False`로 설정하세요.

        버전 2.0에 추가.

        더 보기

        [암묵적 트랜잭션을 막기 위해 autobegin 비활성화하기](session_basics.md#session-autobegin-disable)
      - **bind** – 이 `Session`이 바인딩되어야 하는 선택적 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 지정하면 이 세션이 수행하는 모든 SQL 연산은 이 연결 가능 객체를 통해 실행됩니다.
      - **binds** –

        엔티티별로 SQL 연산의 연결 원본으로 사용할 임의 개수의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 지정할 수 있는 딕셔너리입니다. 딕셔너리의 키는 일련의 매핑된 클래스, 매핑된 클래스의 기반인 임의의 Python 클래스, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체, [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체로 구성됩니다. 딕셔너리의 값은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 덜 일반적으로 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 인스턴스입니다. 특정 매핑된 클래스에 관련하여 진행되는 연산은 특정 SQL 연산에 어떤 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용해야 하는지 결정하기 위해 이 딕셔너리에서 가장 가깝게 일치하는 엔티티를 참조합니다. 해석을 위한 전체 휴리스틱은 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")에 설명되어 있습니다. 사용법은 다음과 같습니다:

        ```python
        Session = sessionmaker(
            binds={
                SomeMappedClass: create_engine("postgresql+psycopg2://engine1"),
                SomeDeclarativeBase: create_engine(
                    "postgresql+psycopg2://engine2"
                ),
                some_mapper: create_engine("postgresql+psycopg2://engine3"),
                some_table: create_engine("postgresql+psycopg2://engine4"),
            }
        )
        ```

        더 보기

        [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](persistence_techniques.md#session-partitioning)

        [`Session.bind_mapper()`](#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

        [`Session.bind_table()`](#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

        [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")
      - **class_** – 반환되는 클래스가 사용해야 하는 `sqlalchemy.orm.session.Session` 이외의 대체 클래스를 지정합니다. 이는 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 함수에 로컬인 유일한 인수이며 `Session`의 생성자에 직접 전송되지 않습니다.
      - **enable_baked_queries** –

        레거시이며 기본값은 `True`입니다. [`sqlalchemy.ext.baked`](extensions/baked.md#module-sqlalchemy.ext.baked "sqlalchemy.ext.baked") 확장이 이 확장의 일반적인 동작처럼 “baked 쿼리”를 캐시해야 하는지 결정하는 데 사용하는 매개변수입니다. `False`로 설정하면 이 특정 확장이 사용하는 캐싱이 비활성화됩니다.

        버전 1.4에서 변경: `sqlalchemy.ext.baked` 확장은 레거시이며 SQLAlchemy의 어떤 내부에서도 사용되지 않습니다. 따라서 이 플래그는 자체 코드 안에서 이 확장을 명시적으로 사용하는 애플리케이션에만 영향을 줍니다.
      - **execution_options** –

        트랜잭션을 위해 처음 확보될 때 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 적용되며 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute"), [`Session.scalars()`](#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 등 모든 명시적 쿼리 실행에도 적용되는 실행 옵션의 선택적 딕셔너리입니다. 여기에는 플러시(INSERT/UPDATE/DELETE) 연산이 포함되며, [`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 같은 이벤트 훅 안에서 볼 수 있습니다.

        문에 있는 실행 옵션과 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 메서드에 명시적으로 전달된 옵션은 세션 전체 옵션보다 우선합니다.

        버전 2.1에 추가.

        버전 2.1.0b3에서 변경: 이제 세션 수준 실행 옵션은 확보 시점에 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 적용되므로, 명시적 쿼리 실행뿐만 아니라 플러시 연산에도 적용됩니다. 이전에는 옵션이 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 명시적 호출에만 적용되었습니다.
      - **expire_on_commit** –

        기본값은 `True`입니다. `True`이면 각 [`commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 후 모든 인스턴스가 완전히 만료되어, 완료된 트랜잭션 이후의 모든 어트리뷰트/객체 접근이 가장 최근의 데이터베이스 상태에서 로드됩니다.

        > 더 보기
        >
        > [커밋](session_basics.md#session-committing)
      - **future** –

        사용 중단되었습니다. 이 플래그는 항상 True입니다.

        더 보기

        [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)
      - **info** – 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관될 임의 데이터의 선택적 딕셔너리입니다. [`Session.info`](#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info") 어트리뷰트를 통해 사용할 수 있습니다. 딕셔너리는 생성 시점에 복사되므로 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")별 딕셔너리에 대한 수정은 해당 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 로컬이라는 점에 유의하세요.
      - **query_cls** – [`Session.query()`](#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") 메서드가 반환하는 새 Query 객체를 생성하는 데 사용해야 하는 클래스입니다. 기본값은 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")입니다.
      - **twophase** – `True`이면 모든 트랜잭션은 “2단계” 트랜잭션, 즉 XID와 함께 사용 중인 데이터베이스의 “2단계” 의미 체계를 사용하는 트랜잭션으로 시작됩니다. [`commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 중에 연결된 모든 데이터베이스에 [`flush()`](#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")가 실행된 후, 각 데이터베이스의 [`TwoPhaseTransaction`](../core/connections.md#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")에서 [`TwoPhaseTransaction.prepare()`](../core/connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare") 메서드가 호출됩니다. 이를 통해 각 트랜잭션이 커밋되기 전에 각 데이터베이스가 전체 트랜잭션을 롤백할 수 있습니다.
      - **autocommit** – “autocommit” 키워드는 하위 호환성을 위해 존재하지만 기본값인 `False`로 유지해야 합니다.
      - **join_transaction_mode** –

        주어진 바인드가 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 범위 밖에서 이미 트랜잭션을 시작한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")일 때, 즉 [`Connection.in_transaction()`](../core/connections.md#sqlalchemy.engine.Connection.in_transaction "sqlalchemy.engine.Connection.in_transaction") 메서드가 True를 반환할 때 취할 트랜잭션 동작을 설명합니다.

        다음 동작은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 **주어진 연결을 실제로 사용할 때만**, 즉 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute"), [`Session.connection()`](#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection") 등의 메서드가 실제로 호출될 때만 적용됩니다.

        - `"conditional_savepoint"` - 기본값입니다. 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 트랜잭션 안에서 시작되었지만 SAVEPOINT가 없으면 `"rollback_only"`가 사용됩니다. [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 추가로 SAVEPOINT 안에 있으면, 즉 [`Connection.in_nested_transaction()`](../core/connections.md#sqlalchemy.engine.Connection.in_nested_transaction "sqlalchemy.engine.Connection.in_nested_transaction") 메서드가 True를 반환하면 `"create_savepoint"`가 사용됩니다.

          `"conditional_savepoint"` 동작은 기존 트랜잭션의 상태를 변경하지 않고 유지하기 위해 세이브포인트를 활용하려고 하지만, 이미 진행 중인 세이브포인트가 있는 경우에만 그렇게 합니다. 이 기능의 사용 가능 여부는 다양하므로, 그렇지 않은 경우에는 사용 중인 백엔드가 SAVEPOINT를 적절히 지원한다고 가정하지 않습니다. `"conditional_savepoint"`는 또한 특정 모드를 설정하지 않는 애플리케이션을 위해 이전 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 동작과의 대략적인 하위 호환성을 확보하려고 합니다. 명시적 설정 중 하나를 사용하는 것이 좋습니다.
        - `"create_savepoint"` - [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 모든 경우에 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")를 사용하여 자체 트랜잭션을 생성합니다. 이 트랜잭션은 본질적으로 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 열려 있는 기존 트랜잭션 “위에” 놓입니다. 기반 데이터베이스와 사용 중인 드라이버가 SAVEPOINT를 결함 없이 완전히 지원하면, 외부 트랜잭션은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 수명 동안 영향을 받지 않은 상태로 유지됩니다.

          `"create_savepoint"` 모드는 외부에서 시작된 트랜잭션이 영향을 받지 않아야 하는 테스트 스위트에 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 통합할 때 가장 유용합니다. 그러나 이는 기반 드라이버와 데이터베이스의 적절한 SAVEPOINT 지원에 의존합니다.

          팁

          SQLite를 사용할 때 Python 3.11까지 포함된 SQLite 드라이버는 우회 방법 없이는 모든 경우에 SAVEPOINT를 올바르게 처리하지 못합니다. 현재 우회 방법에 관한 자세한 내용은 [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL](../dialects/sqlite.md#pysqlite-serializable) 및 [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)](../dialects/sqlite.md#aiosqlite-serializable) 절을 참고하세요.
        - `"control_fully"` - [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 주어진 트랜잭션을 자신의 것으로 제어합니다. [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")은 트랜잭션에서 `.commit()`을 호출하고, [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")은 트랜잭션에서 `.rollback()`을 호출하며, [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")는 트랜잭션에서 `.rollback`을 호출합니다.

          팁

          이 사용 모드는 SQLAlchemy 1.4가 기존 SAVEPOINT(즉 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested"))와 함께 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 처리하던 방식과 동등합니다. [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 기존 SAVEPOINT를 완전히 제어했습니다.
        - `"rollback_only"` - [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 `.rollback()` 호출에 대해서만 주어진 트랜잭션을 제어합니다. `.commit()` 호출은 주어진 트랜잭션으로 전파되지 않습니다. `.close()` 호출은 주어진 트랜잭션에 영향을 주지 않습니다.

          팁

          이 사용 모드는 SQLAlchemy 1.4가 기존의 일반 데이터베이스 트랜잭션(즉 [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin"))과 함께 주어진 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 처리하던 방식과 동등합니다. [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 호출을 기반 트랜잭션으로 전파하지만 [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 또는 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 호출은 전파하지 않았습니다.

        버전 2.0.0rc1에 추가.
      - **close_resets_only** –

        기본값은 `True`입니다. `.close()`를 호출한 후 세션이 스스로를 재설정해야 하는지, 아니면 더 이상 사용할 수 없는 상태로 전환하여 재사용을 비활성화해야 하는지 결정합니다.

        버전 2.0.22에 추가: `close_resets_only` 플래그를 추가했습니다. 향후 SQLAlchemy 버전에서는 이 플래그의 기본값이 `False`로 변경될 수 있습니다.

        더 보기

        [닫기](session_basics.md#session-closing) - [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 및 [`Session.reset()`](#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")의 의미 체계에 관한 세부 사항.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)add(*instance: object*, *, *_warn: bool = True*) → None**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 객체를 넣습니다.

    [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [일시적(transient)](../glossary.md#term-transient) 상태인 객체는 다음 플러시까지 [대기(pending)](../glossary.md#term-pending) 상태로 이동하고, 플러시 시점에 [영속(persistent)](../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 메서드에 전달될 때 [분리된(detached)](../glossary.md#term-detached) 상태인 객체는 바로 [영속(persistent)](../glossary.md#term-persistent) 상태로 이동합니다.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션이 롤백되면, [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")에 전달될 때 일시적이었던 객체는 다시 [일시적(transient)](../glossary.md#term-transient) 상태로 이동하며 더 이상 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [`Session.add_all()`](#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all")

    [새 항목 또는 기존 항목 추가하기](session_basics.md#session-adding) - [Session 사용의 기초](session_basics.md#id1)에 있음

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)add_all(*instances: Iterable[object]*) → None**
    주어진 인스턴스 컬렉션을 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가합니다.

    일반적인 동작 설명은 [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")의 문서를 참고하세요.

    더 보기

    [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")

    [새 항목 또는 기존 항목 추가하기](session_basics.md#session-adding) - [Session 사용의 기초](session_basics.md#id1)에 있음

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)begin(*nested: bool = False*) → [SessionTransaction](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.session.SessionTransaction")**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아직 시작되지 않았으면 트랜잭션이나 중첩 트랜잭션을 시작합니다.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에는 **autobegin** 동작이 있으므로 보통 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 명시적으로 호출할 필요가 없습니다. 그러나 트랜잭션 상태가 시작되는 시점의 범위를 제어하기 위해 사용할 수 있습니다.

    가장 바깥쪽 트랜잭션을 시작하는 데 사용할 때, 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이미 트랜잭션 안에 있으면 오류가 발생합니다.

    **매개변수:**
      **nested** – True이면 SAVEPOINT 트랜잭션을 시작하며 [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 호출하는 것과 동등합니다. SAVEPOINT 트랜잭션에 관한 문서는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    **반환:**
      [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체입니다. [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 Python 컨텍스트 관리자로 동작하므로 “with” 블록에서 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 사용할 수 있다는 점에 유의하세요. 예제는 [명시적 시작](session_transaction.md#session-explicit-begin)을 참고하세요.

    더 보기

    [자동 시작](session_basics.md#session-autobegin)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

    [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)begin_nested() → [SessionTransaction](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.session.SessionTransaction")**
    이 Session에서 “중첩” 트랜잭션, 예를 들어 SAVEPOINT를 시작합니다.

    이 메서드가 올바르게 작동하려면 대상 데이터베이스와 연관된 드라이버가 SQL SAVEPOINT를 지원해야 합니다.

    SAVEPOINT 트랜잭션에 관한 문서는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    **반환:**
      [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체입니다. [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 컨텍스트 관리자로 동작하므로 “with” 블록에서 [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")를 사용할 수 있다는 점에 유의하세요. 사용 예는 [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)를 참고하세요.

    더 보기

    [SAVEPOINT 사용하기](session_transaction.md#session-begin-nested)

    [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL](../dialects/sqlite.md#pysqlite-serializable) - SAVEPOINT가 올바르게 작동하도록 SQLite 드라이버에 필요한 특별한 우회 방법. asyncio 사용 사례는 [직렬화 가능 격리 / 세이브포인트 / 트랜잭션 DDL (asyncio 버전)](../dialects/sqlite.md#aiosqlite-serializable) 섹션을 참고하세요.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)bind_mapper(*mapper: _EntityBindKey[_O]*, *bind: _SessionBind*) → None**
    [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 또는 임의의 Python 클래스를 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 같은 “바인드”와 연관시킵니다.

    주어진 엔티티는 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드가 사용하는 조회 테이블에 추가됩니다.

    **매개변수:**
      - **mapper** – [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체, 매핑된 클래스의 인스턴스, 또는 매핑된 클래스 집합의 기반인 모든 Python 클래스입니다.
      - **bind** – [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다.

    더 보기

    [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](persistence_techniques.md#session-partitioning)

    [`Session.binds`](#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

    [`Session.bind_table()`](#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)bind_table(*table: [TableClause](../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.selectable.TableClause")*, *bind: [Engine](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine") | [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 같은 “바인드”와 연관시킵니다.

    주어진 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드가 사용하는 조회 테이블에 추가됩니다.

    **매개변수:**
      - **table** – 일반적으로 ORM 매핑의 대상이거나 매핑된 선택 가능 객체 안에 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.
      - **bind** – [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다.

    더 보기

    [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](persistence_techniques.md#session-partitioning)

    [`Session.binds`](#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

    [`Session.bind_mapper()`](#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)binds*: Mapping[_SessionBindKey, _SessionBind]***
    바인드 대상에서 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로의 불변 매핑입니다.

    이 컬렉션은 [`Session.binds`](#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 매개변수와 [`Session.bind_mapper()`](#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper") 및 [`Session.bind_table()`](#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 메서드로 설정되며, [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 참조합니다. 키는 원래 전달된 것에서 정규화됩니다. 매퍼 또는 매핑된 클래스는 매핑된 클래스와 그 각 선택 가능 객체 모두에 대해 입력됩니다.

    새 바인드가 추가될 때마다 컬렉션은 변경되지 않고 교체되므로, 컬렉션에 대한 참조로는 이후의 변경을 볼 수 없습니다.

    버전 2.1에 추가: 이전에는 이 컬렉션이 비공개로 저장되었습니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)bulk_insert_mappings(*mapper: _EntityBindKey[Any]*, *mappings: Iterable[Dict[str, Any]]*, *return_defaults: bool = False*, *render_nulls: bool = False*) → None**
    주어진 매핑 딕셔너리 리스트의 대량 삽입을 수행합니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요. 2.0 API는 이 메서드와 구현 세부 사항을 공유하며 새로운 기능도 추가합니다.

    **매개변수:**
      - **mapper** – 매핑 리스트 안에 표현되는 단일 종류의 객체를 나타내는 매핑된 클래스 또는 실제 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.
      - **mappings** – 각각 삽입할 매핑된 행의 상태를 매핑된 클래스의 어트리뷰트 이름을 기준으로 담은 딕셔너리의 시퀀스입니다. 조인 상속 매핑처럼 매핑이 여러 테이블을 참조하면, 각 딕셔너리는 모든 테이블에 채워질 모든 키를 담아야 합니다.
      - **return_defaults** –

        True이면 새로 생성된 기본 키 값을 가져오도록 INSERT 과정이 변경됩니다. 이 매개변수의 근거는 보통 [조인 테이블 상속](inheritance.md#joined-inheritance) 매핑을 대량 삽입할 수 있게 하는 것입니다.

        참고

        RETURNING을 지원하지 않는 백엔드의 경우 [`Session.bulk_insert_mappings.return_defaults`](#sqlalchemy.orm.Session.bulk_insert_mappings.params.return_defaults "sqlalchemy.orm.Session.bulk_insert_mappings") 매개변수를 사용하면 INSERT 문을 더 이상 일괄 처리할 수 없으므로 성능이 크게 떨어질 수 있습니다. 어떤 백엔드가 영향을 받는지에 관한 배경은 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)를 참고하세요.
      - **render_nulls** –

        True이면 `None` 값은 INSERT에서 열이 생략되는 대신 INSERT 문에 NULL 값이 포함되게 합니다. 이를 통해 INSERT되는 모든 행이 동일한 열 집합을 갖게 되므로 전체 행 집합을 DBAPI에 일괄 처리할 수 있습니다. 보통은 이전 행과 다른 NULL 값 조합을 담은 각 열 집합이 렌더링된 INSERT 문에서 서로 다른 열들을 생략해야 하며, 이는 별도의 문으로 내보내야 함을 뜻합니다. 이 플래그를 전달하면 전체 행 집합을 하나의 배치로 처리할 수 있음이 보장됩니다. 그러나 그 대가로, 생략된 열에 의해 호출되는 서버 측 기본값이 건너뛰어지므로 이런 기본값이 필요하지 않은지 주의해서 확인해야 합니다.

        경고

        이 플래그를 설정하면 NULL로 삽입되는 열에 대해 **서버 측 기본 SQL 값이 호출되지 않습니다**. NULL 값이 명시적으로 전송됩니다. 작업 전체에서 호출해야 할 서버 측 기본값 함수가 없는지 주의해서 확인해야 합니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_save_objects()`](#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")

    [`Session.bulk_update_mappings()`](#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)bulk_save_objects(*objects: Iterable[object]*, *return_defaults: bool = False*, *update_changed_only: bool = True*, *preserve_order: bool = True*) → None**
    주어진 객체 리스트의 대량 저장을 수행합니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요.

    기존 ORM 매핑 객체의 일반적인 INSERT와 UPDATE에는 [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)의 [ORM을 사용한 데이터 조작](../tutorial/orm_data_manipulation.md#tutorial-orm-data-manipulation)에서 소개하는 표준 [작업 단위](../glossary.md#term-unit-of-work) 데이터 관리 패턴을 우선하세요. SQLAlchemy 2.0은 이제 현대적인 방언에서 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)를 사용하며, 이는 대량 INSERT가 느렸던 이전의 문제를 해결합니다.

    **매개변수:**
      - **objects** –

        매핑된 객체 인스턴스의 시퀀스입니다. 매핑된 객체는 있는 그대로 저장되며, 그 뒤에 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 **않습니다**.

        각 객체를 INSERT로 보낼지 UPDATE로 보낼지는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전통적인 작업에서 사용하는 것과 같은 규칙에 따라 결정됩니다. 객체에 `InstanceState.key` 어트리뷰트가 설정되어 있으면 객체는 “분리된” 것으로 간주되어 UPDATE가 됩니다. 그렇지 않으면 INSERT를 사용합니다.

        UPDATE의 경우 문은 어떤 어트리뷰트가 변경되어 각 SET 절의 대상이 되는지를 기준으로 그룹화됩니다. `update_changed_only`가 False이면 각 객체 안에 있는 모든 어트리뷰트가 UPDATE 문에 적용됩니다. 이는 문을 더 큰 executemany()로 묶는 데 도움이 될 수 있으며, 어트리뷰트의 이력을 확인하는 오버헤드도 줄입니다.
      - **return_defaults** – True이면 기본값, 즉 정수 기본 키 기본값과 시퀀스를 생성하는 값이 누락된 행은 기본 키 값을 사용할 수 있도록 **한 번에 하나씩** 삽입됩니다. 특히 이를 통해 조인 상속과 다른 다중 테이블 매핑이 미리 기본 키 값을 제공하지 않아도 올바르게 삽입될 수 있습니다. 그러나 [`Session.bulk_save_objects.return_defaults`](#sqlalchemy.orm.Session.bulk_save_objects.params.return_defaults "sqlalchemy.orm.Session.bulk_save_objects")는 전반적으로 이 메서드의 **성능 이점을 크게 줄입니다**. 표준 [`Session.add_all()`](#sqlalchemy.orm.Session.add_all "sqlalchemy.orm.Session.add_all") 방식을 사용할 것을 강력히 권장합니다.
      - **update_changed_only** – True이면 UPDATE 문은 각 상태에서 변경이 기록된 어트리뷰트를 바탕으로 렌더링됩니다. False이면 기본 키 어트리뷰트를 제외하고 존재하는 모든 어트리뷰트가 SET 절에 렌더링됩니다.
      - **preserve_order** – True이면 삽입과 업데이트의 순서가 객체가 주어진 순서와 정확히 일치합니다. False이면 더 많은 일괄 처리 기회를 위해 공통 타입의 객체를 삽입과 업데이트로 그룹화합니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_insert_mappings()`](#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")

    [`Session.bulk_update_mappings()`](#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)bulk_update_mappings(*mapper: _EntityBindKey[Any]*, *mappings: Iterable[Dict[str, Any]]*) → None**
    주어진 매핑 딕셔너리 리스트의 대량 업데이트를 수행합니다.

    Legacy Feature

    이 메서드는 SQLAlchemy 2.0 시리즈부터 레거시 기능입니다. 현대적인 대량 INSERT와 UPDATE는 [ORM 대량 INSERT 문](queryguide/dml.md#orm-queryguide-bulk-insert) 섹션과 [기본 키를 사용하는 ORM 대량 UPDATE](queryguide/dml.md#orm-queryguide-bulk-update) 섹션을 참고하세요. 2.0 API는 이 메서드와 구현 세부 사항을 공유하며 새로운 기능도 추가합니다.

    **매개변수:**
      - **mapper** – 매핑 리스트 안에 표현되는 단일 종류의 객체를 나타내는 매핑된 클래스 또는 실제 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체입니다.
      - **mappings** – 각각 업데이트할 매핑된 행의 상태를 매핑된 클래스의 어트리뷰트 이름을 기준으로 담은 딕셔너리의 시퀀스입니다. 조인 상속 매핑처럼 매핑이 여러 테이블을 참조하면, 각 딕셔너리는 모든 테이블에 해당하는 키를 담을 수 있습니다. 존재하면서 기본 키의 일부가 아닌 모든 키는 UPDATE 문의 SET 절에 적용되며, 필수인 기본 키 값은 WHERE 절에 적용됩니다.

    더 보기

    [ORM을 사용하는 INSERT, UPDATE, DELETE 문](queryguide/dml.md)

    [`Session.bulk_insert_mappings()`](#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")

    [`Session.bulk_save_objects()`](#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)close() → None**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫습니다.

    이는 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 모든 ORM 객체를 제거하고, 진행 중인 트랜잭션을 끝내며, 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체가 연관된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에서 체크아웃한 모든 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 [해제합니다](../glossary.md#term-releases). 그런 다음 이 작업은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다시 사용할 수 있는 상태로 둡니다.

    팁

    기본 실행 모드에서 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 **Session을 다시 사용하는 것을 막지 않습니다**. [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체에는 사실 별도의 “닫힌” 상태가 없습니다. 이는 단지 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 모든 데이터베이스 연결과 ORM 객체를 해제한다는 뜻입니다.

    매개변수 [`Session.close_resets_only`](#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")를 `False`로 설정하면 대신 `close`가 최종적인 것이 되어 세션에 대한 이후의 모든 동작이 금지됩니다.

    버전 1.4에서 변경: [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드는 새 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 즉시 만들지 않습니다. 대신 데이터베이스 작업을 위해 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 다시 사용하는 경우에만 새 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 생성됩니다.

    더 보기

    [닫기](session_basics.md#session-closing) - [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 [`Session.reset()`](#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")의 의미 체계에 관한 세부 사항.

    [`Session.reset()`](#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset") - 매개변수 [`Session.close_resets_only`](#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `True`로 설정된 `close()`처럼 동작하는 비슷한 메서드.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)commit() → None**
    대기 중인 변경 사항을 플러시하고 현재 트랜잭션을 커밋합니다.

    COMMIT 작업이 완료되면 모든 객체가 완전히 [만료되어](../glossary.md#term-expired) 내부 내용이 지워지며, 다음에 객체에 접근할 때 자동으로 다시 불러옵니다. 그 사이에 이 객체들은 만료된 상태이며 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [분리되면](../glossary.md#term-detached) 작동하지 않습니다. 또한 이 다시 불러오기 작업은 asyncio 지향 API를 사용할 때 지원되지 않습니다. [`Session.expire_on_commit`](#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 매개변수를 사용하여 이 동작을 비활성화할 수 있습니다.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 트랜잭션이 없는 경우, 즉 이전 [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출 이후 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 아무 작업도 호출되지 않은 경우, 이 메서드는 내부 전용의 “논리적” 트랜잭션을 시작하고 커밋합니다. 이 트랜잭션은 플러시할 대기 중인 변경 사항이 감지되지 않는 한 보통 데이터베이스에 영향을 주지 않지만, 이벤트 핸들러와 객체 만료 규칙은 여전히 호출합니다.

    가장 바깥쪽 데이터베이스 트랜잭션은 무조건 커밋되며, 유효한 SAVEPOINT는 자동으로 해제됩니다.

    더 보기

    [커밋](session_basics.md#session-committing)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

    [AsyncSession을 사용할 때 암묵적 IO 방지하기](extensions/asyncio.md#asyncio-orm-avoid-lazyloads)

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)connection(*bind_arguments: _BindArguments | None = None*, *execution_options: CoreExecuteOptionsParameter | None = None*) → [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션 상태에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 반환합니다.

    현재 트랜잭션에 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 반환되거나, 진행 중인 트랜잭션이 없으면 새 트랜잭션이 시작되고 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 반환됩니다(첫 번째 SQL 문이 내보내질 때까지 DBAPI에는 트랜잭션 상태가 설정되지 않는다는 점에 유의하세요).

    다중 바인드 또는 바인딩되지 않은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 모호함은 선택적 키워드 인수를 통해 해결할 수 있습니다. 이는 궁극적으로 해석에 [`get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 사용합니다.

    **매개변수:**
      - **bind_arguments** – 바인드 인수의 딕셔너리입니다. “mapper”, “bind”, “clause”, 그리고 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")에 전달되는 다른 사용자 정의 인수를 포함할 수 있습니다.
      - **execution_options** –

        **연결을 처음 얻을 때에만** [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 전달될 실행 옵션의 딕셔너리입니다. [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 연결이 이미 있으면 경고가 표시되고 인수는 무시됩니다.

        더 보기

        [트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](session_transaction.md#session-transaction-isolation)

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)delete(*instance: object*) → None**
    인스턴스를 삭제된 것으로 표시합니다.

    전달될 때 객체는 [영속(persistent)](../glossary.md#term-persistent) 상태이거나 [분리된(detached)](../glossary.md#term-detached) 상태라고 가정합니다. 메서드가 호출된 뒤 객체는 다음 플러시가 진행될 때까지 [영속(persistent)](../glossary.md#term-persistent) 상태로 남습니다. 이 기간에 객체는 [`Session.deleted`](#sqlalchemy.orm.Session.deleted "sqlalchemy.orm.Session.deleted") 컬렉션의 구성원이기도 합니다.

    다음 플러시가 진행되면 객체는 현재 트랜잭션 안에서 그 행에 대해 `DELETE` 문이 내보내졌음을 나타내는 [삭제된(deleted)](../glossary.md#term-deleted) 상태로 이동합니다. 트랜잭션이 성공적으로 커밋되면 삭제된 객체는 [분리된(detached)](../glossary.md#term-detached) 상태로 이동하며 더 이상 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안에 존재하지 않습니다.

    더 보기

    [삭제하기](session_basics.md#session-deleting) - [Session 사용의 기초](session_basics.md#id1)에 있음

    [`Session.delete_all()`](#sqlalchemy.orm.Session.delete_all "sqlalchemy.orm.Session.delete_all") - 여러 인스턴스 버전

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)delete_all(*instances: Iterable[object]*) → None**
    여러 인스턴스에 대해 [`Session.delete()`](#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출합니다.

    더 보기

    [`Session.delete()`](#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") - delete에 관한 주 문서

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)deleted**
    이 `Session` 안에서 ‘삭제됨’으로 표시된 모든 인스턴스의 집합입니다

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)dirty**
    더티(dirty)로 간주되는 모든 영속 인스턴스의 집합입니다.

    예를 들면 다음과 같습니다:

    ```python
    some_mapped_object in session.dirty
    ```

    인스턴스는 수정되었지만 삭제되지 않았을 때 더티로 간주됩니다.

    이 ‘더티’ 계산은 ‘낙관적’이라는 점에 유의하세요. 대부분의 어트리뷰트 설정이나 컬렉션 수정 작업은 어트리뷰트 값에 실질적인 변화가 없더라도 인스턴스를 ‘더티’로 표시하고 이 집합에 넣습니다. 플러시 시점에 각 어트리뷰트의 값을 이전에 저장된 값과 비교하며, 실질적인 변화가 없으면 SQL 작업이 일어나지 않습니다(이는 비용이 더 큰 작업이므로 플러시 시점에만 수행됩니다).

    인스턴스의 어트리뷰트에 처리해야 할 실질적인 변화가 있는지 확인하려면 [`Session.is_modified()`](#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified") 메서드를 사용하세요.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)enable_relationship_loading(*obj: object*) → None**
    관련 객체 로딩을 위해 객체를 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관시킵니다.

    경고

    [`enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")은 특수한 사용 사례를 위해 존재하며 일반적인 사용에는 권장되지 않습니다.

    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 매핑된 어트리뷰트에 접근하면 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 연결 원본으로 사용하여 데이터베이스에서 값을 로드하려고 합니다. 값은 이 객체에 있는 외래 키 및 기본 키 값을 기반으로 로드됩니다. 이러한 값이 없으면 해당 관계를 사용할 수 없습니다.

    객체는 이 세션에 연결되지만 어떤 영속성 연산에도 참여하지 **않습니다**. 관계 로딩의 경우를 제외하면 거의 모든 목적에서 객체의 상태는 “일시적” 또는 “분리된” 상태로 유지됩니다.

    또한 backref가 예상대로 동작하지 않는 경우가 많다는 점에 유의하세요. 유효한 값이 외래 키를 보유한 값에서 이미 로드된 것이면, 대상 객체에서 관계에 바인딩된 어트리뷰트를 변경해도 backref 이벤트가 발생하지 않을 수 있습니다.

    [`Session.enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading") 메서드는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `load_on_pending` 플래그와 비슷합니다. 그 플래그와 달리 [`Session.enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")은 객체가 일시적 상태를 유지하면서도 관련 항목을 로드할 수 있게 합니다.

    [`Session.enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")을 통해 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 일시적 객체를 대기 상태로 만들려면 [`Session.add()`](#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")를 사용하여 정상적으로 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하세요. 객체가 대신 데이터베이스의 기존 아이덴티티를 나타내면 [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 사용하여 병합해야 합니다.

    [`Session.enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")은 ORM을 정상적으로 사용할 때 동작을 개선하지 않습니다. 객체 참조는 flush()가 진행되기 전에 일반적인 방식으로 존재하도록 외래 키 수준이 아니라 객체 수준에서 구성해야 합니다. 이 메서드는 일반적인 사용을 위한 것이 아닙니다.

    더 보기

    [`relationship.load_on_pending`](relationship_api.md#sqlalchemy.orm.relationship.params.load_on_pending "sqlalchemy.orm.relationship") - 이 플래그는 대기 상태인 항목에서 다대일을 관계별로 로드할 수 있게 합니다.

    [`make_transient_to_detached()`](#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached") - SQL을 내보내지 않고 객체를 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가할 수 있게 하며, 이후 접근 시 어트리뷰트의 만료가 해제됩니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)execute(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *_parent_execute_state: Any | None = None*, *_add_event: Any | None = None*) → [Result](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]**
    SQL 표현식 구성 요소를 실행합니다.

    문 실행의 결과를 나타내는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import select

    result = session.execute(select(User).where(User.id == 5))
    ```

    [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 API 계약은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [2.0 스타일](../glossary.md#term-2.0-style) 버전인 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 비슷합니다.

    버전 1.4에서 변경: [2.0 스타일](../glossary.md#term-2.0-style) ORM 사용에서 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드는 이제 ORM 문 실행의 주된 지점입니다.

    **매개변수:**
      - **statement** – 실행 가능한 문입니다(즉 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 [`Executable`](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 표현식).
      - **params** – 바인딩된 매개변수 값을 담은 선택적 딕셔너리 또는 딕셔너리의 리스트입니다. 단일 딕셔너리이면 단일 행 실행이 일어나고, 딕셔너리의 리스트이면 “executemany”가 호출됩니다. 각 딕셔너리의 키는 문에 있는 매개변수 이름과 대응해야 합니다.
      - **execution_options** –

        문 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있으며, ORM 컨텍스트에서만 이해되는 추가 옵션도 제공할 수 있습니다.

        execution_options는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 같은 메서드로 전달됩니다. 이 메서드에 명시적으로 전달된 execution_options에 가장 높은 우선순위가 주어지고, 그다음은 문 객체에 있는 옵션(있는 경우), 마지막으로 세션 전체에 있는 옵션입니다.

        더 보기

        [ORM 실행 옵션](queryguide/api.md#orm-queryguide-execution-options) - ORM 전용 실행 옵션
      - **bind_arguments** – 바인드를 결정하기 위한 추가 인수의 딕셔너리입니다. “mapper”, “bind” 또는 다른 사용자 정의 인수를 포함할 수 있습니다. 이 딕셔너리의 내용은 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달됩니다.

    **반환:**
      [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체입니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)expire(*instance: object*, *attribute_names: Iterable[str] | None = None*) → None**
    인스턴스의 어트리뷰트를 만료시킵니다.

    인스턴스의 어트리뷰트를 오래된 것으로 표시합니다. 만료된 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트에 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 모든 객체를 동시에 만료시키려면 [`Session.expire_all()`](#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 사용하세요.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드나 [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 호출은 현재 트랜잭션에서 ORM이 아닌 SQL 문이 내보내진 특정한 경우에만 의미가 있습니다.

    **매개변수:**
      - **instance** – 새로 고칠 인스턴스입니다.
      - **attribute_names** – 만료시킬 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 선택적 리스트입니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)expire_all() → None**
    이 Session 안의 모든 영속 인스턴스를 만료시킵니다.

    영속 인스턴스의 어트리뷰트에 다음에 접근하면, 주어진 인스턴스의 만료된 모든 어트리뷰트를 불러오기 위해 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 현재 트랜잭션 컨텍스트를 사용하여 쿼리가 내보내집니다. 격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요.

    개별 객체와 그 객체의 개별 어트리뷰트를 만료시키려면 [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용하세요.

    [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드나 [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 호출될 때마다 모든 상태를 만료시켜 새 트랜잭션에 대해 새 상태를 불러올 수 있게 하는 것입니다. 이러한 이유로 트랜잭션이 격리되어 있다고 가정하면 보통 [`Session.expire_all()`](#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 호출할 필요가 없습니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")

    [`Query.populate_existing()`](queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)expunge(*instance: object*) → None**
    이 `Session`에서 instance를 제거합니다.

    이렇게 하면 인스턴스에 대한 모든 내부 참조가 해제됩니다. 캐스케이드는 *expunge* 캐스케이드 규칙에 따라 적용됩니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)expunge_all() → None**
    이 `Session`에서 모든 객체 인스턴스를 제거합니다.

    이는 이 `Session`의 모든 객체에 `expunge(obj)`를 호출하는 것과 동등합니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)flush(*objects: Sequence[Any] | None = None*) → None**
    모든 객체 변경 사항을 데이터베이스에 플러시합니다.

    대기 중인 모든 객체의 생성, 삭제, 수정을 INSERT, DELETE, UPDATE 등으로 데이터베이스에 기록합니다. 작업은 Session의 작업 단위 의존성 해결기에 의해 자동으로 정렬됩니다.

    데이터베이스 작업은 현재 트랜잭션 컨텍스트에서 내보내지며, 오류가 발생하지 않는 한 트랜잭션 상태에 영향을 주지 않습니다. 오류가 발생하면 전체 트랜잭션이 롤백됩니다. 트랜잭션 안에서 Python의 변경 사항을 데이터베이스의 트랜잭션 버퍼로 옮기기 위해 원하는 만큼 자주 flush()할 수 있습니다.

    **매개변수:**
      **objects** –

      선택 사항이며, 주어진 컬렉션에 있는 요소에 대해서만 작동하도록 플러시 작업을 제한합니다.

      이 기능은 전체 flush()가 일어나기 전에 특정 객체에 대해 작업해야 할 수 있는 극히 좁은 사용 사례를 위한 것입니다. 일반적인 사용을 의도하지 않습니다.

      버전 2.1부터 폐지됨.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)get(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*) → _O | None**
    주어진 기본 키 식별자를 바탕으로 인스턴스를 반환하며, 찾지 못하면 `None`을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    my_user = session.get(User, 5)

    some_object = session.get(VersionedFoo, (5, 10))

    some_object = session.get(VersionedFoo, {"id": 5, "version_id": 10})
    ```

    버전 1.4에 추가: 이제 레거시인 [`Query.get()`](queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드에서 옮겨 온 [`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")을 추가했습니다.

    [`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 아이덴티티 맵에 대한 직접 접근을 제공한다는 점에서 특별합니다. 주어진 기본 키 식별자가 로컬 아이덴티티 맵에 있으면, 객체가 완전히 만료된 것으로 표시되지 않은 한 이 컬렉션에서 객체를 직접 반환하고 SQL을 내보내지 않습니다. 없으면 객체를 찾기 위해 SELECT를 수행합니다.

    [`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")은 객체가 아이덴티티 맵에 있으면서 만료된 것으로 표시되어 있는지도 확인합니다. 이 경우 객체를 새로 고치고 행이 아직 존재하는지 확인하기 위해 SELECT를 내보냅니다. 행이 없으면 [`ObjectDeletedError`](exceptions.md#sqlalchemy.orm.exc.ObjectDeletedError "sqlalchemy.orm.exc.ObjectDeletedError")가 발생합니다.

    **매개변수:**
      - **entity** – 불러올 엔티티의 타입을 나타내는 매핑된 클래스 또는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")입니다.
      - **ident** –

        기본 키를 나타내는 스칼라, 튜플 또는 딕셔너리입니다. 복합(예: 여러 열) 기본 키의 경우 튜플이나 딕셔너리를 전달해야 합니다.

        단일 열 기본 키에는 보통 스칼라 호출 형식이 가장 편리합니다. 행의 기본 키가 값 “5”이면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, 5)
        ```

        튜플 형식은 보통 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 기본 키 열에 대응하는 순서로, 또는 [`Mapper.primary_key`](mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 구성 매개변수를 사용한 경우 그 매개변수에 사용한 순서로 기본 키 값을 담습니다. 예를 들어 행의 기본 키가 정수 숫자 “5, 10”으로 표현되면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, (5, 10))
        ```

        딕셔너리 형식은 기본 키의 각 요소에 대응하는 매핑된 어트리뷰트 이름을 키로 포함해야 합니다. 매핑된 클래스에 객체의 기본 키 값을 저장하는 어트리뷰트로 `id`, `version_id`가 있으면 호출은 다음과 같습니다:

        ```python
        my_object = session.get(SomeClass, {"id": 5, "version_id": 10})
        ```
      - **options** – 쿼리가 내보내지는 경우 쿼리에 적용될 로더 옵션의 선택적 시퀀스입니다.
      - **populate_existing** – 객체가 이미 있는지와 관계없이, 메서드가 무조건 SQL 쿼리를 내보내고 새로 불러온 데이터로 객체를 새로 고치게 합니다. 이 플래그를 설정하면 실행 옵션으로 전달하는 것보다 우선합니다.
      - **with_for_update** – FOR UPDATE를 사용해야 함을 나타내는 선택적 불리언 `True`이거나, SELECT에 대한 더 구체적인 FOR UPDATE 플래그 집합을 나타내는 플래그를 담은 딕셔너리일 수 있습니다. 플래그는 [`Query.with_for_update()`](queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")의 매개변수와 일치해야 합니다. [`Session.refresh.lockmode`](#sqlalchemy.orm.Session.refresh.params.lockmode "sqlalchemy.orm.Session.refresh") 매개변수를 대신합니다.
      - **execution_options** –

        쿼리가 내보내지는 경우 쿼리 실행과 연관될 실행 옵션의 선택적 딕셔너리입니다. 이 딕셔너리는 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 받는 옵션의 부분집합을 제공할 수 있으며, ORM 컨텍스트에서만 이해되는 추가 옵션도 제공할 수 있습니다.

        버전 1.4.29에 추가.

        더 보기

        [ORM 실행 옵션](queryguide/api.md#orm-queryguide-execution-options) - ORM 전용 실행 옵션
      - **bind_arguments** –

        바인드를 결정하기 위한 추가 인수의 딕셔너리입니다. “mapper”, “bind” 또는 다른 사용자 정의 인수를 포함할 수 있습니다. 이 딕셔너리의 내용은 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달됩니다.

        버전 2.0.0rc1에 추가.

    **반환:**
      객체 인스턴스 또는 `None`입니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)get_bind(*mapper: _EntityBindKey[_O] | None = None*, *, *clause: [ClauseElement](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None = None*, *bind: _SessionBind | None = None*, *_sa_skip_events: bool | None = None*, *_sa_skip_for_implicit_returning: bool = False*, *kw: Any*) → [Engine](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 “바인드”를 반환합니다.

    “바인드”는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 명시적으로 직접 바인딩된 경우를 제외하면 보통 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 인스턴스입니다.

    여러 개로 바인딩되었거나 바인딩되지 않은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우, `mapper` 인수나 `clause` 인수를 사용하여 반환할 적절한 바인드를 결정합니다.

    “mapper” 인수는 보통 [`Session.query()`](#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query"), [`Session.flush()`](#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 호출 안의 개별 INSERT/UPDATE/DELETE 작업 등의 ORM 작업을 통해 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 호출될 때 존재한다는 점에 유의하세요.

    해석 순서는 다음과 같습니다.

    1. mapper가 주어지고 [`Session.binds`](#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")가 있으면, 먼저 사용 중인 매퍼를, 다음으로 사용 중인 매핑된 클래스를, 그다음으로 매핑된 클래스의 `__mro__`에 있는 기본 클래스를 더 구체적인 상위 클래스에서 더 일반적인 상위 클래스 순으로 바탕으로 하여 바인드를 찾습니다.
    2. clause가 주어지고 `Session.binds`가 있으면, 주어진 절에서 발견되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 중 `Session.binds`에 있는 것을 바탕으로 바인드를 찾습니다.
    3. `Session.binds`가 있으면 그것을 반환합니다.
    4. clause가 주어지면, 궁극적으로 절과 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    5. mapper가 주어지면, 매퍼가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 선택 가능 객체와 궁극적으로 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 바인드를 반환하려고 시도합니다.
    6. 바인드를 찾을 수 없으면 [`UnboundExecutionError`](../core/exceptions.md#sqlalchemy.exc.UnboundExecutionError "sqlalchemy.exc.UnboundExecutionError")가 발생합니다.

    임의 종류의 바인드 해석 체계를 제공하기 위해 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 사용자 정의 서브클래스에서 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드를 재정의할 수 있다는 점에 유의하세요. [사용자 정의 수직 분할](persistence_techniques.md#session-custom-partitioning)의 예제를 참고하세요.

    **매개변수:**
      - **mapper** – 선택적 매핑된 클래스 또는 대응하는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 인스턴스입니다. 바인드는 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에서, 첫째로 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관된 “binds” 맵을 참조하여, 둘째로 [`Mapper`](mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 바인드를 참조하여 도출할 수 있습니다.
      - **clause** – [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")(즉 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 등)입니다. `mapper` 인수가 없거나 바인드를 만들 수 없으면, 주어진 표현식 구성 요소에서 바인딩된 요소, 보통 바인딩된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 검색합니다.

    더 보기

    [분할 전략 (예: Session마다 여러 데이터베이스 백엔드)](persistence_techniques.md#session-partitioning)

    [`Session.binds`](#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session")

    [`Session.bind_mapper()`](#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper")

    [`Session.bind_table()`](#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)get_nested_transaction() → [SessionTransaction](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.session.SessionTransaction") | None**
    현재 진행 중인 중첩 트랜잭션이 있으면 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)get_one(*entity: _EntityBindKey[_O]*, *ident: _PKIdentityArgument*, *, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*, *populate_existing: bool | None = None*, *with_for_update: ForUpdateParameter = None*, *identity_token: Any | None = None*, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*) → _O**
    주어진 기본 키 식별자를 바탕으로 정확히 하나의 인스턴스를 반환하며, 찾지 못하면 예외를 발생시킵니다.

    쿼리가 행을 선택하지 않으면 [`NoResultFound`](../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound")가 발생합니다.

    인수에 관한 자세한 문서는 [`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드를 참고하세요.

    버전 2.0.22에 추가.

    **반환:**
      객체 인스턴스입니다.

    더 보기

    **[`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") - 동등한 메서드이지만, 대신**
      제공된 기본 키를 가진 행을 찾지 못하면 `None`을 반환합니다

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)get_transaction() → [SessionTransaction](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.session.SessionTransaction") | None**
    현재 진행 중인 루트 트랜잭션이 있으면 반환합니다.

    버전 1.4에 추가.

  ***classmethod* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)identity_key(*class_: Type[Any] | None = None*, *ident: Any | [Tuple](../core/sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...] = None*, *, *instance: Any | None = None*, *row: [Row](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")[Unpack[TupleAny]] | [RowMapping](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping") | None = None*, *identity_token: Any | None = None*) → _IdentityKeyType[Any]**
    *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`의 `sqlalchemy.orm.session._SessionClassMethods.identity_key` 메서드

    아이덴티티 키를 반환합니다.

    이는 [`identity_key()`](mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key")의 별칭입니다.

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)identity_map*: [IdentityMap](internals.md#sqlalchemy.orm.IdentityMap "sqlalchemy.orm.IdentityMap")***
    객체 아이덴티티에서 객체 자체로의 매핑입니다.

    `Session.identity_map.values()`를 순회하면 현재 세션에 있는 영속 객체(즉 행 아이덴티티가 있는 객체)의 전체 집합에 접근할 수 있습니다.

    더 보기

    [`identity_key()`](mapping_api.md#sqlalchemy.orm.util.identity_key "sqlalchemy.orm.util.identity_key") - 이 딕셔너리에서 사용되는 키를 생성하는 도우미 함수.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)in_nested_transaction() → bool**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 중첩 트랜잭션, 예를 들어 SAVEPOINT를 시작했으면 True를 반환합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)in_transaction() → bool**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션을 시작했으면 True를 반환합니다.

    버전 1.4에 추가.

    더 보기

    [`Session.is_active`](#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)info**
    사용자가 수정할 수 있는 딕셔너리입니다.

    이 딕셔너리의 초깃값은 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 생성자나 [`sessionmaker`](#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 생성자 또는 팩토리 메서드의 `info` 인수를 사용하여 채울 수 있습니다. 여기의 딕셔너리는 항상 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 국한되며 다른 모든 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체와 독립적으로 수정할 수 있습니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)invalidate() → None**
    연결 무효화를 사용하여 이 Session을 닫습니다.

    이는 현재 트랜잭션에 사용 중인 각 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에서 [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드가 호출되도록 추가로 보장하는 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")의 변형입니다(여러 엔진과 함께 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하지 않는 한 일반적으로 연결은 하나뿐입니다).

    이는 데이터베이스가 연결을 더 이상 안전하게 사용할 수 없는 상태임이 알려진 경우에 호출할 수 있습니다.

    아래는 [gevent](https://www.gevent.org/)를 사용할 때의 시나리오를 보여 줍니다. gevent는 기반 연결을 폐기해야 함을 의미할 수 있는 `Timeout` 예외를 발생시킬 수 있습니다:

    ```python
    import gevent

    try:
        sess = Session()
        sess.add(User())
        sess.commit()
    except gevent.Timeout:
        sess.invalidate()
        raise
    except:
        sess.rollback()
        raise
    ```

    이 메서드는 추가로 모든 ORM 객체를 제거하는 것을 포함하여 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")가 하는 모든 일을 합니다.

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)is_active**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “부분 롤백” 상태가 아니면 True입니다.

    버전 1.4에서 변경: [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 새 트랜잭션을 즉시 시작하지 않으므로, [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 인스턴스화되면 이 어트리뷰트는 False입니다.

    “부분 롤백” 상태는 보통 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 플러시 과정이 실패했으며, 트랜잭션을 완전히 롤백하려면 [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 호출해야 함을 나타냅니다.

    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 전혀 트랜잭션 안에 있지 않으면 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 처음 사용될 때 autobegin하므로, 이 경우 [`Session.is_active`](#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 True를 반환합니다.

    그렇지 않고 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션 안에 있으며 그 트랜잭션이 내부적으로 롤백되지 않았으면 [`Session.is_active`](#sqlalchemy.orm.Session.is_active "sqlalchemy.orm.Session.is_active")는 역시 True를 반환합니다.

    더 보기

    [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback)

    [`Session.in_transaction()`](#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction")

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)is_modified(*instance: object*, *include_collections: bool = True*) → bool**
    주어진 인스턴스에 로컬에서 수정된 어트리뷰트가 있으면 `True`를 반환합니다.

    이 메서드는 인스턴스의 각 계측된 어트리뷰트의 이력을 가져와, 현재 값을 이전에 플러시되거나 커밋된 값(있는 경우)과 비교합니다.

    이는 사실상 주어진 인스턴스가 [`Session.dirty`](#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는지 확인하는 것의 더 비싸고 정확한 버전입니다. 각 어트리뷰트의 실질적인 “더티” 상태를 완전히 검사합니다.

    예를 들면 다음과 같습니다:

    ```python
    return session.is_modified(someobject)
    ```

    이 메서드에는 몇 가지 주의 사항이 적용됩니다.

    - [`Session.dirty`](#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에 있는 인스턴스를 이 메서드로 검사하면 `False`를 보고할 수 있습니다. 이는 객체가 어트리뷰트 변경을 통해 변경 이벤트를 받아 [`Session.dirty`](#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty")에 놓였지만, 궁극적으로 상태가 데이터베이스에서 불러온 것과 같아 여기서는 실질적인 변화가 없기 때문입니다.
    - 새 값을 받은 시점에 어트리뷰트가 로드되지 않았거나 만료된 상태였다면, 스칼라 어트리뷰트는 새 값이 적용될 때 이전에 설정된 값을 기록하지 않았을 수 있습니다. 이런 경우 궁극적으로 데이터베이스 값과 실질적인 차이가 없더라도 어트리뷰트가 변경된 것으로 가정합니다. SQLAlchemy는 대부분의 경우 설정 이벤트가 발생할 때 “이전” 값이 필요하지 않습니다. 따라서 이전 값이 없으면, 보통 스칼라 값의 UPDATE가 필요하고 필요하지 않은 소수의 경우에도 방어적인 SELECT를 내보내는 것보다 평균적으로 비용이 적다는 가정을 바탕으로 SQL 호출의 비용을 생략합니다.

      “이전” 값은 어트리뷰트 컨테이너의 `active_history` 플래그가 `True`로 설정된 경우에만 설정 시 무조건 가져옵니다. 이 플래그는 보통 기본 키 어트리뷰트와, 단순한 다대일이 아닌 스칼라 객체 참조에 설정됩니다. 임의의 매핑된 열에 이 플래그를 설정하려면 [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 `active_history` 인수를 사용하세요.

    **매개변수:**
      - **instance** – 대기 중인 변경 사항이 있는지 검사할 매핑된 인스턴스입니다.
      - **include_collections** – 여러 값을 가진 컬렉션을 작업에 포함해야 하는지를 나타냅니다. 이를 `False`로 설정하면 플러시 시 이 인스턴스에 대한 UPDATE로 이어질 로컬 열 기반 프로퍼티(즉 스칼라 열이나 다대일 외래 키)만 감지할 수 있습니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)merge(*instance: _O*, *, *load: bool = True*, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → _O**
    주어진 인스턴스의 상태를 이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 안의 대응하는 인스턴스로 복사합니다.

    [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 원본 인스턴스의 기본 키 어트리뷰트를 검사하고, 세션에 있는 같은 기본 키의 인스턴스와 조정하려고 시도합니다. 로컬에서 찾지 못하면 기본 키를 바탕으로 데이터베이스에서 객체를 불러오려고 시도하고, 찾을 수 없으면 새 인스턴스를 만듭니다. 그런 다음 원본 인스턴스의 각 어트리뷰트 상태를 대상 인스턴스에 복사합니다. 메서드는 결과 대상 인스턴스를 반환합니다. 원래의 원본 인스턴스는 수정되지 않은 채로 남으며, 아직 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관되지 않았다면 연관되지 않은 상태로 유지됩니다.

    연관이 `cascade="merge"`로 매핑되어 있으면 이 작업은 연관된 인스턴스로 연쇄됩니다.

    병합에 관한 자세한 설명은 [병합하기](session_state_management.md#unitofwork-merging)을 참고하세요.

    **매개변수:**
      - **instance** – 병합할 인스턴스입니다.
      - **load** –

        불리언입니다. False이면 [`merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 이력 이벤트를 내보내는 것과 모든 데이터베이스 접근을 생략하는 “고성능” 모드로 전환됩니다. 이 플래그는 2차 캐시에서 객체 그래프를 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 옮기거나, 데이터베이스를 다시 쿼리하지 않고 방금 불러온 객체를 작업자 스레드나 프로세스가 소유한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 옮기는 것 같은 경우에 사용합니다.

        `load=False` 사용 사례에는 주어진 객체가 “깨끗한” 상태여야 한다는, 즉 들어오는 객체가 어떤 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서든 분리되어 있더라도 플러시해야 할 대기 중인 변경 사항이 없어야 한다는 주의 사항이 추가됩니다. 이는 병합 작업이 로컬 어트리뷰트를 채우고 관련 객체와 컬렉션으로 연쇄될 때, 이력이나 어트리뷰트 이벤트를 생성하지 않고, 그리고 들어오는 데이터를 로드되지 않았을 수 있는 기존의 관련 객체나 컬렉션과 조정할 필요 없이, 값을 대상 객체에 그대로 “찍을” 수 있게 하기 위함입니다. `load=False`의 결과 객체는 항상 “깨끗한” 것으로 만들어지므로 주어진 객체도 “깨끗한” 것이 적절하며, 그렇지 않으면 메서드를 잘못 사용하고 있음을 시사합니다.
      - **options** –

        병합 작업이 데이터베이스에서 객체의 기존 버전을 불러올 때 [`Session.get()`](#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드에 적용될 로더 옵션의 선택적 시퀀스입니다.

        버전 1.4.24에 추가.

    더 보기

    [`make_transient_to_detached()`](#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached") - 단일 객체를 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 “병합”하는 대안적 수단을 제공합니다

    [`Session.merge_all()`](#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all") - 여러 인스턴스 버전

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)merge_all(*instances: Iterable[_O]*, *, *load: bool = True*, *options: [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[ORMOption] | None = None*) → [Sequence](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_O]**
    여러 인스턴스에 대해 [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")를 호출합니다.

    더 보기

    [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") - merge에 관한 주 문서

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)new**
    이 `Session` 안에서 ‘새로움(new)’으로 표시된 모든 인스턴스의 집합입니다.

  ***attribute* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)no_autoflush**
    자동 플러시를 비활성화하는 컨텍스트 관리자를 반환합니다.

    e.g.:

    ```python
    with session.no_autoflush:

        some_object = SomeClass()
        session.add(some_object)
        # won't autoflush
        some_object.related_thing = session.query(SomeRelated).first()
    ```

    `with:` 블록 안에서 진행되는 작업에서는 쿼리 접근 시 플러시가 일어나지 않습니다. 이는 아직 완성되지 않은 객체를 플러시하지 않아야 하는, 기존 데이터베이스 쿼리를 포함하는 일련의 객체를 초기화할 때 유용합니다.

  ***classmethod* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)object_session(*instance: object*) → [Session](#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
    *상속 원본*: `sqlalchemy.orm.session._SessionClassMethods`의 `sqlalchemy.orm.session._SessionClassMethods.object_session` 메서드

    객체가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

    이는 [`object_session()`](#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session")의 별칭입니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)prepare() → None**
    진행 중인 현재 트랜잭션을 2단계 커밋을 위해 준비합니다.

    진행 중인 트랜잭션이 없으면 이 메서드는 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다.

    2단계 세션의 루트 트랜잭션만 준비할 수 있습니다. 현재 트랜잭션이 그러한 트랜잭션이 아니면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)query(entities: _ColumnsClauseArgument[Any]*, *kwargs: Any*) → [Query](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")[Any]**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대응하는 새 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다.

    [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 SQLAlchemy 2.0부터 레거시라는 점에 유의하세요. 이제 ORM 쿼리를 생성하는 데 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 사용합니다.

    더 보기

    [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)

    [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)

    [레거시 Query API](queryguide/query.md#query-api-toplevel) - 레거시 API 문서

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)refresh(*instance: object*, *attribute_names: Iterable[str] | None = None*, *with_for_update: ForUpdateParameter = None*) → None**
    주어진 인스턴스의 어트리뷰트를 만료시키고 새로 고칩니다.

    선택한 어트리뷰트는 먼저 [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 사용할 때처럼 만료됩니다. 그런 다음 현재 트랜잭션에서 사용할 수 있는 현재 값으로 열 지향 어트리뷰트를 새로 고치기 위해 데이터베이스에 SELECT 문이 내보내집니다.

    [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트도 객체에 이미 즉시 로딩되어 있었다면, 원래 로드될 때와 같은 즉시 로딩 전략을 사용하여 즉시 로드됩니다.

    버전 1.4에 추가: - the [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") method
    can also refresh eagerly loaded attributes.

    보통 `select`(또는 “지연”) 로더 전략을 사용하여 로드되는 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트도 **attribute_names 컬렉션에 명시적으로 이름을 지정하면** 로드되며, `immediate` 로더 전략을 사용하여 어트리뷰트에 대한 SELECT 문을 내보냅니다. 지연 로딩된 관계의 이름이 [`Session.refresh.attribute_names`](#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh")에 지정되지 않으면 “지연 로딩된” 어트리뷰트로 남으며 암묵적으로 새로 고쳐지지 않습니다.

    버전 2.0.4에서 변경: [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 이제 지연 로딩된 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 지향 어트리뷰트 중 [`Session.refresh.attribute_names`](#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh") 컬렉션에 명시적으로 이름이 지정된 것을 새로 고칩니다.

    팁

    [`Session.refresh()`](#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 열 지향 어트리뷰트와 관계 지향 어트리뷰트를 모두 새로 고칠 수 있지만, 주된 초점은 단일 인스턴스의 로컬 열 지향 어트리뷰트를 새로 고치는 데 있습니다. 관계 로더 전략을 명시적으로 제어하면서 많은 객체의 어트리뷰트를 한꺼번에 새로 고치는 기능을 포함한 더 폭넓은 “새로 고침” 기능에는 대신 [populate existing](queryguide/api.md#orm-queryguide-populate-existing) 기능을 사용하세요.

    격리 수준이 높은 트랜잭션은 그 트랜잭션 밖의 데이터베이스 상태 변화와 관계없이 같은 트랜잭션에서 이전에 읽은 것과 같은 값을 반환한다는 점에 유의하세요. 어트리뷰트를 새로 고치는 것은 보통 데이터베이스 행에 아직 접근하지 않은 트랜잭션의 시작 시점에만 의미가 있습니다.

    **매개변수:**
      - **attribute_names** – 선택 사항입니다. 새로 고칠 어트리뷰트의 부분집합을 나타내는 문자열 어트리뷰트 이름의 이터러블 컬렉션입니다.
      - **with_for_update** – FOR UPDATE를 사용해야 함을 나타내는 선택적 불리언 `True`이거나, SELECT에 대한 더 구체적인 FOR UPDATE 플래그 집합을 나타내는 플래그를 담은 딕셔너리일 수 있습니다. 플래그는 [`Query.with_for_update()`](queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")의 매개변수와 일치해야 합니다. [`Session.refresh.lockmode`](#sqlalchemy.orm.Session.refresh.params.lockmode "sqlalchemy.orm.Session.refresh") 매개변수를 대신합니다.

    더 보기

    [새로 고침 / 만료](session_state_management.md#session-expire) - 입문 자료

    [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")

    [`Session.expire_all()`](#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")

    [기존 객체 채우기(populate_existing)](queryguide/api.md#orm-queryguide-populate-existing) - 모든 ORM 쿼리가 정상적으로 로드될 때처럼 객체를 새로 고칠 수 있게 합니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)reset() → None**
    이 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 트랜잭션 리소스와 ORM 객체를 닫고 세션을 초기 상태로 재설정합니다.

    이 메서드는 역사적으로 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드가 제공해 온 것과 같은 “재설정 전용” 동작을 제공합니다. 이 동작에서는 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태가 마치 객체가 완전히 새것인 것처럼 재설정되어 다시 사용할 준비가 됩니다. 따라서 이 메서드는 [`Session.close_resets_only`](#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")를 `False`로 설정한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에서 “재설정 전용” 동작을 계속 사용할 수 있게 하는 데 유용할 수 있습니다.

    버전 2.0.22에 추가.

    더 보기

    [닫기](session_basics.md#session-closing) - [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 [`Session.reset()`](#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")의 의미 체계에 관한 세부 사항.

    [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") - 매개변수 [`Session.close_resets_only`](#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `False`로 설정된 경우 Session의 재사용을 추가로 막는 비슷한 메서드.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)rollback() → None**
    진행 중인 현재 트랜잭션을 롤백합니다.

    진행 중인 트랜잭션이 없으면 이 메서드는 아무 일도 하지 않고 통과합니다.

    이 메서드는 항상 최상위 데이터베이스 트랜잭션을 롤백하며, 진행 중일 수 있는 중첩 트랜잭션을 모두 버립니다.

    더 보기

    [롤백](session_basics.md#session-rollback)

    [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)scalar(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreSingleExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → Any**
    문을 실행하고 스칼라 결과를 반환합니다.

    사용법과 매개변수는 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같으며, 반환 결과는 스칼라 Python 값입니다.

  ***method* [`sqlalchemy.orm.Session.`](#sqlalchemy.orm.Session)scalars(*statement: [Executable](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *params: _CoreAnyExecuteParams | None = None*, *, *execution_options: OrmExecuteOptionsParameter = {}*, *bind_arguments: _BindArguments | None = None*, *kw: Any*) → [ScalarResult](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")[Any]**
    문을 실행하고 결과를 스칼라로 반환합니다.

    사용법과 매개변수는 [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같으며, 반환 결과는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아니라 단일 요소를 반환하는 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 필터링 객체입니다.

    **반환:**
      [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체입니다

    버전 1.4.24에 추가: [`Session.scalars()`](#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")를 추가했습니다

    버전 1.4.26에 추가: [`scoped_session.scalars()`](contextual.md#sqlalchemy.orm.scoped_session.scalars "sqlalchemy.orm.scoped_session.scalars")를 추가했습니다

    더 보기

    [ORM 엔티티 선택하기](queryguide/select.md#orm-queryguide-select-orm-entities) - [`Session.execute()`](#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 동작을 [`Session.scalars()`](#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")와 대조합니다

***class* sqlalchemy.orm.SessionTransaction**
  *상속 원본*: `sqlalchemy.orm.state_changes._StateChange`, `sqlalchemy.engine.util.TransactionalContext`

  [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 수준 트랜잭션입니다.

  [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 및 [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 메서드에서 생성됩니다. 이는 대체로 내부 객체이며, 최신 사용에서는 세션 트랜잭션을 위한 컨텍스트 관리자를 제공합니다.

  [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")과 상호작용하는 방법에 관한 문서는 [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)에 있습니다.

  버전 1.4에서 변경: [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 직접 다루는 범위 지정 및 API 메서드가 단순화되었습니다.

  더 보기

  [트랜잭션 관리하기](session_transaction.md#unitofwork-transaction)

  [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")

  [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")

  [`Session.rollback()`](#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")

  [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")

  [`Session.in_transaction()`](#sqlalchemy.orm.Session.in_transaction "sqlalchemy.orm.Session.in_transaction")

  [`Session.in_nested_transaction()`](#sqlalchemy.orm.Session.in_nested_transaction "sqlalchemy.orm.Session.in_nested_transaction")

  [`Session.get_transaction()`](#sqlalchemy.orm.Session.get_transaction "sqlalchemy.orm.Session.get_transaction")

  [`Session.get_nested_transaction()`](#sqlalchemy.orm.Session.get_nested_transaction "sqlalchemy.orm.Session.get_nested_transaction")

  | Member Name | 설명 |
  | --- | --- |
  | [bound_connection](#sqlalchemy.orm.SessionTransaction.bound_connection)() | 이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 주어진 바인드 키에 대해 확보한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 반환합니다. |
  | [connections](#sqlalchemy.orm.SessionTransaction.connections) | 이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 지금까지 확보한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다. |
  | [nested](#sqlalchemy.orm.SessionTransaction.nested) | 중첩된 트랜잭션, 즉 SAVEPOINT 트랜잭션인지 나타냅니다. |
  | [origin](#sqlalchemy.orm.SessionTransaction.origin) | 이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 출처입니다. |
  | [parent](#sqlalchemy.orm.SessionTransaction.parent) | 이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 부모 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")입니다. |

  ***method* [`sqlalchemy.orm.SessionTransaction.`](#sqlalchemy.orm.SessionTransaction)bound_connection(*bindkey: _EntityBindKey[Any] | None = None*, *kwargs: Any*) → [Connection](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")**
    이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 주어진 바인드 키에 대해 확보한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 반환합니다.

    바인드 키는 [`Session.connection()`](#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")에서와 같이 해석되지만 연결을 확보하지는 않습니다. 트랜잭션이 해당 바인드에 대한 연결을 보유하고 있지 않으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. `clause` 및 `bind`와 같은 추가 키워드 인수는 [`Session.get_bind()`](#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")에 전달됩니다.

    참고

    세이브포인트는 자신이 사용한 연결만 반환할 수 있습니다. 세이브포인트가 활성 상태인 동안에도 외부 트랜잭션의 연결을 조회하려면 [`Session.get_nested_transaction()`](#sqlalchemy.orm.Session.get_nested_transaction "sqlalchemy.orm.Session.get_nested_transaction")이 아니라 [`Session.get_transaction()`](#sqlalchemy.orm.Session.get_transaction "sqlalchemy.orm.Session.get_transaction")을 사용하세요:

    ```python
    root = session.get_transaction()
    connection = root.bound_connection(bindkey)
    ```

    버전 2.1.7에 추가.

    더 보기

    [`SessionTransaction.connections`](#sqlalchemy.orm.SessionTransaction.connections "sqlalchemy.orm.SessionTransaction.connections")

  ***attribute* [`sqlalchemy.orm.SessionTransaction.`](#sqlalchemy.orm.SessionTransaction)connections**
    이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 지금까지 확보한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다.

    이 어트리뷰트를 읽어도 연결을 확보하지 않으며, 트랜잭션의 모든 상태에서 동작합니다. 트랜잭션이 끝난 후에도 사용되었던 연결을 계속 보유합니다.

    참고

    세이브포인트는 자신이 사용한 연결만 보유합니다. 세이브포인트가 활성 상태인 동안에도 외부 트랜잭션의 모든 연결을 얻으려면 [`Session.get_nested_transaction()`](#sqlalchemy.orm.Session.get_nested_transaction "sqlalchemy.orm.Session.get_nested_transaction")이 아니라 [`Session.get_transaction()`](#sqlalchemy.orm.Session.get_transaction "sqlalchemy.orm.Session.get_transaction")을 사용하세요:

    ```python
    root = session.get_transaction()
    connections = root.connections
    ```

    버전 2.1.7에 추가.

    더 보기

    [`SessionTransaction.bound_connection()`](#sqlalchemy.orm.SessionTransaction.bound_connection "sqlalchemy.orm.SessionTransaction.bound_connection")

  ***attribute* [`sqlalchemy.orm.SessionTransaction.`](#sqlalchemy.orm.SessionTransaction)nested*: bool* *= False***
    중첩된 트랜잭션, 즉 SAVEPOINT 트랜잭션인지 나타냅니다.

    [`SessionTransaction.nested`](#sqlalchemy.orm.SessionTransaction.nested "sqlalchemy.orm.SessionTransaction.nested")가 True이면 이를 둘러싸는 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")에 연결되는 [`SessionTransaction.parent`](#sqlalchemy.orm.SessionTransaction.parent "sqlalchemy.orm.SessionTransaction.parent")도 존재해야 합니다.

    더 보기

    [`SessionTransaction.origin`](#sqlalchemy.orm.SessionTransaction.origin "sqlalchemy.orm.SessionTransaction.origin")

  ***attribute* [`sqlalchemy.orm.SessionTransaction.`](#sqlalchemy.orm.SessionTransaction)origin*: [SessionTransactionOrigin](#sqlalchemy.orm.SessionTransactionOrigin "sqlalchemy.orm.SessionTransactionOrigin")***
    이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 출처입니다.

    이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")을 생성하게 한 원본 이벤트를 나타내는 열거형인 [`SessionTransactionOrigin`](#sqlalchemy.orm.SessionTransactionOrigin "sqlalchemy.orm.SessionTransactionOrigin") 인스턴스를 참조합니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.orm.SessionTransaction.`](#sqlalchemy.orm.SessionTransaction)parent**
    이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 부모 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")입니다.

    이 어트리뷰트가 `None`이면 이 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 스택의 맨 위에 있으며 실제 “COMMIT”/”ROLLBACK” 블록에 대응함을 나타냅니다. `None`이 아니면 “하위 트랜잭션”(플러시 과정에서 사용하는 내부 표시 객체) 또는 “중첩” / SAVEPOINT 트랜잭션입니다. [`SessionTransaction.nested`](#sqlalchemy.orm.SessionTransaction.nested "sqlalchemy.orm.SessionTransaction.nested") 어트리뷰트가 `True`이면 SAVEPOINT이고, `False`이면 하위 트랜잭션임을 나타냅니다.

***class* sqlalchemy.orm.SessionTransactionOrigin**
  *상속 원본*: `enum.Enum`

  [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 출처를 나타냅니다.

  이 열거형은 모든 [`SessionTransaction`](#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체의 [`SessionTransaction.origin`](#sqlalchemy.orm.SessionTransaction.origin "sqlalchemy.orm.SessionTransaction.origin") 어트리뷰트에 있습니다.

  버전 2.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [AUTOBEGIN](#sqlalchemy.orm.SessionTransactionOrigin.AUTOBEGIN) | 트랜잭션이 자동 시작(autobegin)으로 시작되었습니다 |
  | [BEGIN](#sqlalchemy.orm.SessionTransactionOrigin.BEGIN) | 트랜잭션이 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 호출하여 시작되었습니다 |
  | [BEGIN_NESTED](#sqlalchemy.orm.SessionTransactionOrigin.BEGIN_NESTED) | 트랜잭션이 [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")로 시작되었습니다 |
  | [SUBTRANSACTION](#sqlalchemy.orm.SessionTransactionOrigin.SUBTRANSACTION) | 트랜잭션이 내부 “하위 트랜잭션”입니다 |

  ***attribute* [`sqlalchemy.orm.SessionTransactionOrigin.`](#sqlalchemy.orm.SessionTransactionOrigin)AUTOBEGIN *= 0***
    트랜잭션이 자동 시작(autobegin)으로 시작되었습니다

  ***attribute* [`sqlalchemy.orm.SessionTransactionOrigin.`](#sqlalchemy.orm.SessionTransactionOrigin)BEGIN *= 1***
    트랜잭션이 [`Session.begin()`](#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 호출하여 시작되었습니다

  ***attribute* [`sqlalchemy.orm.SessionTransactionOrigin.`](#sqlalchemy.orm.SessionTransactionOrigin)BEGIN_NESTED *= 2***
    트랜잭션이 [`Session.begin_nested()`](#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")로 시작되었습니다

  ***attribute* [`sqlalchemy.orm.SessionTransactionOrigin.`](#sqlalchemy.orm.SessionTransactionOrigin)SUBTRANSACTION *= 3***
    트랜잭션이 내부 “하위 트랜잭션”입니다

## Session 유틸리티

| 객체 이름 | 설명 |
| --- | --- |
| [close_all_sessions](#sqlalchemy.orm.close_all_sessions)() | 메모리에 있는 모든 세션을 닫습니다. |
| [make_transient](#sqlalchemy.orm.make_transient)(instance) | 주어진 인스턴스의 상태를 [일시적(transient)](../glossary.md#term-transient) 상태로 변경합니다. |
| [make_transient_to_detached](#sqlalchemy.orm.make_transient_to_detached)(instance) | 주어진 일시적 인스턴스를 [분리된(detached)](../glossary.md#term-detached) 상태로 만듭니다. |
| [object_session](#sqlalchemy.orm.object_session)(instance) | 주어진 인스턴스가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다. |
| [was_deleted](#sqlalchemy.orm.util.was_deleted)(object_) | 주어진 객체가 세션 플러시 안에서 삭제되었으면 True를 반환합니다. |

***function* sqlalchemy.orm.close_all_sessions() → None**
  메모리에 있는 모든 세션을 닫습니다.

  이 함수는 모든 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 전역 레지스트리를 참조하여 각각에서 [`Session.close()`](#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출하며, 이는 세션을 깨끗한 상태로 재설정합니다.

  이 함수는 일반적인 사용을 위한 것이 아니지만, 정리 방식 안에서 테스트 스위트에 유용할 수 있습니다.

***function* sqlalchemy.orm.make_transient(*instance: object*) → None**
  주어진 인스턴스의 상태를 [일시적(transient)](../glossary.md#term-transient) 상태로 변경합니다.

  참고

  [`make_transient()`](#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient")는 고급 사용 사례만을 위한 특수한 경우의 함수입니다.

  주어진 매핑된 인스턴스는 [영속(persistent)](../glossary.md#term-persistent) 또는 [분리된(detached)](../glossary.md#term-detached) 상태인 것으로 가정합니다. 이 함수는 모든 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과의 연관과 [`InstanceState.identity`](internals.md#sqlalchemy.orm.InstanceState.identity "sqlalchemy.orm.InstanceState.identity")를 제거합니다. 그 효과로 호출 시점에 로드되어 있던 모든 어트리뷰트/컬렉션 값을 유지한다는 점을 제외하면 객체는 새로 생성된 것처럼 동작합니다. 이 객체가 [`Session.delete()`](#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 사용한 결과로 삭제되었다면 [`InstanceState.deleted`](internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 플래그도 재설정됩니다.

  경고

  [`make_transient()`](#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient")는 함수가 호출되는 시점에 현재 로드되지 않은 ORM 매핑된 어트리뷰트의 만료를 해제하거나 즉시 로드하지 **않습니다**. 여기에는 다음과 같은 어트리뷰트가 포함됩니다.

  - [`Session.expire()`](#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire")를 통해 만료된 어트리뷰트
  - [`Session.commit()`](#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")과 같이 세션 트랜잭션을 커밋한 자연스러운 결과로 만료된 어트리뷰트
  - 일반적으로 [지연 로드](../glossary.md#term-lazy-loaded)되지만 현재 로드되지 않은 어트리뷰트
  - “지연”되어([열 지연으로 로드할 열 제한하기](queryguide/columns.md#orm-queryguide-column-deferral) 참고) 아직 로드되지 않은 어트리뷰트
  - 조인된 테이블 상속 및 기타 시나리오에서 흔히 그렇듯이, 이 객체를 로드한 쿼리에 없었던 어트리뷰트

  [`make_transient()`](#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient")가 호출된 후, 위와 같은 로드되지 않은 어트리뷰트에 접근하면 일반적으로 값 `None`으로, 컬렉션 지향 어트리뷰트의 경우 비어 있는 컬렉션으로 해석됩니다. 객체가 일시적이고 어떤 데이터베이스 아이덴티티와도 연관되지 않으므로 더 이상 이러한 값을 조회하지 않습니다.

  더 보기

  [`make_transient_to_detached()`](#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached")

***function* sqlalchemy.orm.make_transient_to_detached(*instance: object*) → None**
  주어진 일시적 인스턴스를 [분리된(detached)](../glossary.md#term-detached) 상태로 만듭니다.

  참고

  [`make_transient_to_detached()`](#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached")는 고급 사용 사례만을 위한 특수한 경우의 함수입니다.

  주어진 인스턴스의 모든 어트리뷰트 이력은 인스턴스가 쿼리에서 새로 로드된 것처럼 재설정됩니다. 누락된 어트리뷰트는 만료된 것으로 표시됩니다. 필수인 객체의 기본 키 어트리뷰트는 인스턴스의 “키”가 됩니다.

  그런 다음 객체를 세션에 추가하거나 load=False 플래그로 병합할 수 있으며, 그 시점에 SQL을 내보내지 않고 그런 방식으로 로드된 것처럼 보이게 됩니다.

  이는 SQL 호출 없이 주어진 영속 상태를 만들어 낼 수 있다는 점에서 일반적인 [`Session.merge()`](#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 호출과 다른 특수한 사용 사례의 함수입니다.

  더 보기

  [`make_transient()`](#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient")

  [`Session.enable_relationship_loading()`](#sqlalchemy.orm.Session.enable_relationship_loading "sqlalchemy.orm.Session.enable_relationship_loading")

***function* sqlalchemy.orm.object_session(*instance: object*) → [Session](#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session") | None**
  주어진 인스턴스가 속한 [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 반환합니다.

  이는 본질적으로 [`InstanceState.session`](internals.md#sqlalchemy.orm.InstanceState.session "sqlalchemy.orm.InstanceState.session") 접근자와 같습니다. 자세한 내용은 해당 어트리뷰트를 참고하세요.

***function* sqlalchemy.orm.util.was_deleted(*object_: object*) → bool**
  주어진 객체가 세션 플러시 안에서 삭제되었으면 True를 반환합니다.

  이는 객체가 영속 상태인지 분리된 상태인지와 관계없습니다.

  더 보기

  [`InstanceState.was_deleted`](internals.md#sqlalchemy.orm.InstanceState.was_deleted "sqlalchemy.orm.InstanceState.was_deleted")

## 어트리뷰트 및 상태 관리 유틸리티

이러한 함수는 인스턴스, 어트리뷰트 값, 이력을 다루기 위한 세부 인터페이스를 제공하기 위해 SQLAlchemy 어트리뷰트 계측 API가 제공합니다. 일부는 [ORM 이벤트](events.md)에서 설명하는 것과 같은 이벤트 리스너 함수를 구성할 때 유용합니다.

| 객체 이름 | 설명 |
| --- | --- |
| [del_attribute](#sqlalchemy.orm.attributes.del_attribute)(instance, key) | 이력 이벤트를 발생시키면서 어트리뷰트의 값을 삭제합니다. |
| [flag_dirty](#sqlalchemy.orm.attributes.flag_dirty)(instance) | 특정 어트리뷰트를 언급하지 않고 인스턴스를 ‘더티’로 표시합니다. |
| [flag_modified](#sqlalchemy.orm.attributes.flag_modified)(instance, key) | 인스턴스의 어트리뷰트를 ‘수정됨’으로 표시합니다. |
| [get_attribute](#sqlalchemy.orm.attributes.get_attribute)(instance, key) | 필요한 콜러블을 실행하면서 어트리뷰트의 값을 가져옵니다. |
| [get_history](#sqlalchemy.orm.attributes.get_history)(obj, key[, passive]) | 주어진 객체와 어트리뷰트 키에 대한 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 레코드를 반환합니다. |
| [History](#sqlalchemy.orm.attributes.History) | 계측된 어트리뷰트에서 발생한 변경을 나타내는, 추가된 값, 변경되지 않은 값, 삭제된 값의 3-튜플입니다. |
| [init_collection](#sqlalchemy.orm.attributes.init_collection)(obj, key) | 컬렉션 어트리뷰트를 초기화하고 컬렉션 어댑터를 반환합니다. |
| [instance_state](#sqlalchemy.orm.attributes.instance_state) | 주어진 매핑된 객체의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 반환합니다. |
| [is_instrumented](#sqlalchemy.orm.instrumentation.is_instrumented)(instance, key) | 주어진 인스턴스의 주어진 어트리뷰트가 attributes 패키지로 계측되면 True를 반환합니다. |
| [object_state](#sqlalchemy.orm.util.object_state)(instance) | 객체가 주어지면 객체와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 반환합니다. |
| [set_attribute](#sqlalchemy.orm.attributes.set_attribute)(instance, key, value[, initiator]) | 이력 이벤트를 발생시키면서 어트리뷰트의 값을 설정합니다. |
| [set_committed_value](#sqlalchemy.orm.attributes.set_committed_value)(instance, key, value) | 이력 이벤트 없이 어트리뷰트의 값을 설정합니다. |

***function* sqlalchemy.orm.util.object_state(*instance: _T*) → [InstanceState](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")[_T]**
  객체가 주어지면 객체와 연관된 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 반환합니다.

  구성된 매핑이 없으면 [`sqlalchemy.orm.exc.UnmappedInstanceError`](exceptions.md#sqlalchemy.orm.exc.UnmappedInstanceError "sqlalchemy.orm.exc.UnmappedInstanceError")를 발생시킵니다.

  동등한 기능을 다음과 같이 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 통해 사용할 수 있습니다:

  ```python
  inspect(instance)
  ```

  인스턴스가 매핑의 일부가 아닌 경우 검사 시스템을 사용하면 [`sqlalchemy.exc.NoInspectionAvailable`](../core/exceptions.md#sqlalchemy.exc.NoInspectionAvailable "sqlalchemy.exc.NoInspectionAvailable")이 발생합니다.

***function* sqlalchemy.orm.attributes.del_attribute(*instance: object*, *key: str*) → None**
  이력 이벤트를 발생시키면서 어트리뷰트의 값을 삭제합니다.

  이 함수는 클래스에 직접 적용된 계측과 관계없이, 즉 디스크립터 없이도 사용할 수 있습니다. 사용자 정의 어트리뷰트 관리 방식은 SQLAlchemy가 이해하는 어트리뷰트 상태를 설정하기 위해 이 메서드를 활용해야 합니다.

***function* sqlalchemy.orm.attributes.get_attribute(*instance: object*, *key: str*) → Any**
  필요한 콜러블을 실행하면서 어트리뷰트의 값을 가져옵니다.

  이 함수는 클래스에 직접 적용된 계측과 관계없이, 즉 디스크립터 없이도 사용할 수 있습니다. 사용자 정의 어트리뷰트 관리 방식은 SQLAlchemy가 이해하는 어트리뷰트 상태를 활용하기 위해 이 메서드를 활용해야 합니다.

***function* sqlalchemy.orm.attributes.get_history(*obj: object*, *key: str*, *passive: PassiveFlag = symbol('PASSIVE_OFF')*) → [History](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")**
  주어진 객체와 어트리뷰트 키에 대한 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 레코드를 반환합니다.

  이는 주어진 어트리뷰트의 **플러시 전** 이력이며, [`Session`](#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 현재 데이터베이스 트랜잭션에 변경 사항을 플러시할 때마다 재설정됩니다.

  참고

  인스턴스 어트리뷰트의 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")를 조회하려면 [`AttributeState.history`](internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history") 및 [`AttributeState.load_history()`](internals.md#sqlalchemy.orm.AttributeState.load_history "sqlalchemy.orm.AttributeState.load_history") 접근자를 사용하는 것이 좋습니다.

  **매개변수:**
    - **obj** – 클래스가 attributes 패키지로 계측된 객체입니다.
    - **key** – 문자열 어트리뷰트 이름입니다.
    - **passive** – 값이 아직 없는 경우 어트리뷰트의 로딩 동작을 나타냅니다. 이는 비트 플래그 어트리뷰트이며, 기본값은 필요한 모든 SQL을 내보내야 함을 나타내는 심볼 `PASSIVE_OFF`입니다.

  더 보기

  [`AttributeState.history`](internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history")

  [`AttributeState.load_history()`](internals.md#sqlalchemy.orm.AttributeState.load_history "sqlalchemy.orm.AttributeState.load_history") - 값이 로컬에 없으면 로더 콜러블을 사용하여 이력을 조회합니다.

***function* sqlalchemy.orm.attributes.init_collection(*obj: object*, *key: str*) → [CollectionAdapter](collection_api.md#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")**
  컬렉션 어트리뷰트를 초기화하고 컬렉션 어댑터를 반환합니다.

  이 함수는 이전에 로드되지 않은 어트리뷰트의 컬렉션 내부에 직접 접근할 수 있게 하는 데 사용합니다. 예를 들면 다음과 같습니다:

  ```python
  collection_adapter = init_collection(someobject, "elements")
  for elem in values:
      collection_adapter.append_without_event(elem)
  ```

  위 작업을 더 쉽게 수행하는 방법은 [`set_committed_value()`](#sqlalchemy.orm.attributes.set_committed_value "sqlalchemy.orm.attributes.set_committed_value")를 참고하세요.

  **매개변수:**
    - **obj** – 매핑된 객체입니다
    - **key** – 컬렉션이 있는 문자열 어트리뷰트 이름입니다.

***function* sqlalchemy.orm.attributes.flag_modified(*instance: object*, *key: str*) → None**
  인스턴스의 어트리뷰트를 ‘수정됨’으로 표시합니다.

  이는 인스턴스에 ‘modified’ 플래그를 설정하고 주어진 어트리뷰트에 대해 무조건적인 변경 이벤트를 설정합니다. 어트리뷰트에는 값이 있어야 하며, 그렇지 않으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  플러시 안에서 고려되도록 특정 어트리뷰트를 참조하지 않고 객체를 “더티”로 표시하려면 [`flag_dirty()`](#sqlalchemy.orm.attributes.flag_dirty "sqlalchemy.orm.attributes.flag_dirty") 호출을 사용하세요.

  더 보기

  [`flag_dirty()`](#sqlalchemy.orm.attributes.flag_dirty "sqlalchemy.orm.attributes.flag_dirty")

***function* sqlalchemy.orm.attributes.flag_dirty(*instance: object*) → None**
  특정 어트리뷰트를 언급하지 않고 인스턴스를 ‘더티’로 표시합니다.

  이는 [`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush")와 같은 이벤트가 가로챌 수 있도록 객체가 플러시 과정을 거치게 하는 특별한 연산입니다. 이 메서드를 통해 더티로 표시되더라도 변경 사항이 없는 객체에 대해서는 플러시 과정에서 SQL이 내보내지지 않는다는 점에 유의하세요. 그러나 [`SessionEvents.before_flush()`](events.md#sqlalchemy.orm.SessionEvents.before_flush "sqlalchemy.orm.SessionEvents.before_flush") 핸들러는 [`Session.dirty`](#sqlalchemy.orm.Session.dirty "sqlalchemy.orm.Session.dirty") 컬렉션에서 객체를 볼 수 있으며 객체에 변경을 적용할 수 있고, 이러한 변경은 내보내지는 SQL에 포함됩니다.

  더 보기

  [`flag_modified()`](#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified")

***function* sqlalchemy.orm.attributes.instance_state()**
  주어진 매핑된 객체의 [`InstanceState`](internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 반환합니다.

  이 함수는 [`object_state()`](#sqlalchemy.orm.util.object_state "sqlalchemy.orm.util.object_state")의 내부 버전입니다. 여기서는 [`object_state()`](#sqlalchemy.orm.util.object_state "sqlalchemy.orm.util.object_state") 및/또는 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하는 것이 좋습니다. 주어진 객체가 매핑되지 않은 경우 각각 유용한 예외를 발생시키기 때문입니다.

***function* sqlalchemy.orm.instrumentation.is_instrumented(*instance*, *key*)**
  주어진 인스턴스의 주어진 어트리뷰트가 attributes 패키지로 계측되면 True를 반환합니다.

  이 함수는 클래스에 직접 적용된 계측과 관계없이, 즉 디스크립터 없이도 사용할 수 있습니다.

***function* sqlalchemy.orm.attributes.set_attribute(*instance: object*, *key: str*, *value: Any*, *initiator: [AttributeEventToken](internals.md#sqlalchemy.orm.AttributeEventToken "sqlalchemy.orm.attributes.AttributeEventToken") | None = None*) → None**
  이력 이벤트를 발생시키면서 어트리뷰트의 값을 설정합니다.

  이 함수는 클래스에 직접 적용된 계측과 관계없이, 즉 디스크립터 없이도 사용할 수 있습니다. 사용자 정의 어트리뷰트 관리 방식은 SQLAlchemy가 이해하는 어트리뷰트 상태를 설정하기 위해 이 메서드를 활용해야 합니다.

  **매개변수:**
    - **instance** – 수정될 객체입니다
    - **key** – 어트리뷰트의 문자열 이름입니다
    - **value** – 할당할 값입니다
    - **initiator** – 이전 이벤트 리스너에서 전파되었을 `Event`의 인스턴스입니다. 이 인수는 `Event` 객체가 제공되는 기존 이벤트 수신 함수 안에서 [`set_attribute()`](#sqlalchemy.orm.attributes.set_attribute "sqlalchemy.orm.attributes.set_attribute") 함수를 사용할 때 사용합니다. 이 객체는 이벤트 체인의 출처를 추적하는 데 사용할 수 있습니다.

***function* sqlalchemy.orm.attributes.set_committed_value(*instance: object*, *key: str*, *value: Any*) → None**
  이력 이벤트 없이 어트리뷰트의 값을 설정합니다.

  기존의 모든 이전 이력을 취소합니다. 값은 스칼라를 보유하는 어트리뷰트의 경우 스칼라 값이어야 하고, 컬렉션을 보유하는 어트리뷰트의 경우 이터러블이어야 합니다.

  이는 지연 로더가 실행되어 데이터베이스에서 추가 데이터를 로드할 때 사용되는 것과 같은 기반 메서드입니다. 특히 이 메서드는 별도의 쿼리를 통해 추가 어트리뷰트나 컬렉션을 로드한 애플리케이션 코드에서 사용할 수 있으며, 이를 원래 로드된 상태의 일부인 것처럼 인스턴스에 연결할 수 있습니다.

***class* sqlalchemy.orm.attributes.History**
  *상속 원본*: `builtins.tuple`

  계측된 어트리뷰트에서 발생한 변경을 나타내는, 추가된 값, 변경되지 않은 값, 삭제된 값의 3-튜플입니다.

  객체의 특정 어트리뷰트에 대한 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History") 객체를 얻는 가장 쉬운 방법은 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하는 것입니다:

  ```python
  from sqlalchemy import inspect

  hist = inspect(myobject).attrs.myattribute.history
  ```

  각 튜플 멤버는 이터러블 시퀀스입니다.

  - `added` - 어트리뷰트에 추가된 항목의 컬렉션(첫 번째 튜플 요소).
  - `unchanged` - 어트리뷰트에서 변경되지 않은 항목의 컬렉션(두 번째 튜플 요소).
  - `deleted` - 어트리뷰트에서 제거된 항목의 컬렉션(세 번째 튜플 요소).

  | Member Name | 설명 |
  | --- | --- |
  | [added](#sqlalchemy.orm.attributes.History.added) | 필드 번호 0의 별칭입니다 |
  | [deleted](#sqlalchemy.orm.attributes.History.deleted) | 필드 번호 2의 별칭입니다 |
  | [empty](#sqlalchemy.orm.attributes.History.empty)() | 이 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")에 변경 사항이 없고 기존의 변경되지 않은 상태도 없으면 True를 반환합니다. |
  | [has_changes](#sqlalchemy.orm.attributes.History.has_changes)() | 이 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")에 변경 사항이 있으면 True를 반환합니다. |
  | [non_added](#sqlalchemy.orm.attributes.History.non_added)() | unchanged + deleted의 컬렉션을 반환합니다. |
  | [non_deleted](#sqlalchemy.orm.attributes.History.non_deleted)() | added + unchanged의 컬렉션을 반환합니다. |
  | [sum](#sqlalchemy.orm.attributes.History.sum)() | added + unchanged + deleted의 컬렉션을 반환합니다. |
  | [unchanged](#sqlalchemy.orm.attributes.History.unchanged) | 필드 번호 1의 별칭입니다 |

  ***attribute* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)added*: Tuple | List[Any]***
    필드 번호 0의 별칭입니다

  ***attribute* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)deleted*: Tuple | List[Any]***
    필드 번호 2의 별칭입니다

  ***method* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)empty() → bool**
    이 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")에 변경 사항이 없고 기존의 변경되지 않은 상태도 없으면 True를 반환합니다.

  ***method* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)has_changes() → bool**
    이 [`History`](#sqlalchemy.orm.attributes.History "sqlalchemy.orm.attributes.History")에 변경 사항이 있으면 True를 반환합니다.

  ***method* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)non_added() → Sequence[Any]**
    unchanged + deleted의 컬렉션을 반환합니다.

  ***method* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)non_deleted() → Sequence[Any]**
    added + unchanged의 컬렉션을 반환합니다.

  ***method* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)sum() → Sequence[Any]**
    added + unchanged + deleted의 컬렉션을 반환합니다.

  ***attribute* [`sqlalchemy.orm.attributes.History.`](#sqlalchemy.orm.attributes.History)unchanged*: Tuple | List[Any]***
    필드 번호 1의 별칭입니다
