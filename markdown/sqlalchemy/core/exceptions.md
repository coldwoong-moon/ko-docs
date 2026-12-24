<!-- 원문: https://docs.sqlalchemy.org/en/21/core/exceptions.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Core 예외

SQLAlchemy에서 사용하는 예외입니다.

기본 예외 클래스는 [`SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")입니다. DBAPI 예외의 결과로 발생하는 예외는 모두 [`DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 서브클래스입니다.

***exception* sqlalchemy.exc.AmbiguousColumnError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  열/어트리뷰트 이름이 여러 엔티티에 걸쳐 모호할 때 발생합니다.

  이는 같은 이름의 열이 있는 여러 조인된 테이블과 함께 [`Select.filter_by()`](selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")를 사용할 때 발생할 수 있습니다.

  버전 2.1에 추가.

***exception* sqlalchemy.exc.AmbiguousForeignKeysError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  조인 중에 두 선택 가능 객체 사이에서 일치하는 외래 키를 둘 이상 찾을 수 있을 때 발생합니다.

***exception* sqlalchemy.exc.ArgumentError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  유효하지 않거나 충돌하는 함수 인수가 제공될 때 발생합니다.

  이 오류는 일반적으로 생성 시점의 상태 오류에 대응합니다.

***exception* sqlalchemy.exc.AwaitRequired**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  비동기 연산이 필요한 때에 어떤 비동기 연산도 await되지 않은 경우 비동기 greenlet spawn이 발생시키는 오류입니다.

***exception* sqlalchemy.exc.Base20DeprecationWarning**
  *상속 원본*: [`sqlalchemy.exc.SADeprecationWarning`](#sqlalchemy.exc.SADeprecationWarning "sqlalchemy.exc.SADeprecationWarning")

  SQLAlchemy 2.0에서 특별히 사용 중단되었거나 레거시인 API의 사용에 대해 발행됩니다.

  더 보기

  [The <some function> in SQLAlchemy 2.0 will no longer <something>](../errors.md#error-b8d9).

  [SQLAlchemy 2.0 Deprecations Mode](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#deprecation-20-mode)

  ***attribute* [`sqlalchemy.exc.Base20DeprecationWarning.`](#sqlalchemy.exc.Base20DeprecationWarning)deprecated_since*: str | None* *= '1.4'***
    이 사용 중단 경고를 발생시키기 시작한 버전을 나타냅니다

***exception* sqlalchemy.exc.CircularDependencyError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  순환 의존성이 감지될 때 위상 정렬이 발생시킵니다.

  이 오류가 발생하는 시나리오는 두 가지입니다.

  - Session 플러시 연산에서 두 객체가 서로 의존하면 INSERT 또는 DELETE 문만으로는 삽입하거나 삭제할 수 없습니다. 외래 키로 제약된 값 중 하나를 나중에 연관시키거나 미리 연관 해제하려면 UPDATE가 필요합니다. [자기 자신을 가리키는 행 / 서로 의존하는 행](../orm/relationship_persistence.md#post-update)에서 설명하는 `post_update` 플래그로 이 순환을 해결할 수 있습니다.
  - [`MetaData.sorted_tables`](metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 연산에서 두 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 또는 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 서로를 참조합니다. 하나 또는 둘 모두에 `use_alter=True` 플래그를 적용하세요. [ALTER를 통한 외래 키 제약 조건 생성/삭제](constraints.md#use-alter)를 참고하세요.

  ***method* [`sqlalchemy.exc.CircularDependencyError.`](#sqlalchemy.exc.CircularDependencyError)__init__(*message: str*, *cycles: Any*, *edges: Any*, *msg: str | None = None*, *code: str | None = None*)**

***exception* sqlalchemy.exc.CompileError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  SQL 컴파일 중에 오류가 발생할 때 발생합니다

***exception* sqlalchemy.exc.ConstraintColumnNotFoundError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  제약 조건이 제약되는 테이블에 없는 문자열 열 이름을 참조할 때 발생합니다.

  버전 2.0에 추가.

***exception* sqlalchemy.exc.DBAPIError**
  *상속 원본*: [`sqlalchemy.exc.StatementError`](#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")

  데이터베이스 연산의 실행이 실패할 때 발생합니다.

  데이터베이스 연산의 기반이 되는 DB-API가 발생시킨 예외를 감쌉니다. 표준 DB-API 예외 타입의 드라이버별 구현은 가능하면 SQLAlchemy의 [`DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 일치하는 하위 타입으로 감쌉니다. DB-API의 `Error` 타입은 SQLAlchemy의 [`DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")에 매핑되며, 그 외에는 이름이 동일합니다. 주어진 오류 조건에 대해 서로 다른 DB-API 구현이 같은 예외 타입을 발생시킨다는 보장은 없다는 점에 유의하세요.

  [`DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")에는 SQL 문을 내보내는 맥락에서 오류가 발생한 일반적인 경우에 문제가 있었던 문의 세부 사항에 관한 맥락을 제공하는 [`StatementError.statement`](#sqlalchemy.exc.StatementError.statement "sqlalchemy.exc.StatementError.statement") 및 [`StatementError.params`](#sqlalchemy.exc.StatementError.params "sqlalchemy.exc.StatementError.params") 어트리뷰트가 있습니다.

  감싸진 예외 객체는 [`StatementError.orig`](#sqlalchemy.exc.StatementError.orig "sqlalchemy.exc.StatementError.orig") 어트리뷰트에서 사용할 수 있습니다. 그 타입과 프로퍼티는 DB-API 구현에 따라 다릅니다.

  ***method* [`sqlalchemy.exc.DBAPIError.`](#sqlalchemy.exc.DBAPIError)__init__(*statement: str | None*, *params: _AnyExecuteParams | None*, *orig: BaseException*, *hide_parameters: bool = False*, *connection_invalidated: bool = False*, *code: str | None = None*, *ismulti: bool | None = None*)**

  ***attribute* [`sqlalchemy.exc.DBAPIError.`](#sqlalchemy.exc.DBAPIError)driver_exception**
    SQLAlchemy 외부의 드라이버(DBAPI)에서 유래한 예외 객체입니다.

    일부 asyncio 방언의 경우, “에뮬레이션된” DBAPI 예외 계층 구조를 포함하는 SQLAlchemy 방언에서도 예외를 서드 파티 드라이버가 발생시킨 것으로 해석하기 위해 특별한 단계를 거칩니다.

    asyncio가 아닌 방언의 경우 이 어트리뷰트는 [`StatementError.orig`](#sqlalchemy.exc.StatementError.orig "sqlalchemy.exc.StatementError.orig") 어트리뷰트와 같습니다.

    SQLAlchemy가 제공하는 asyncio 방언의 경우, 방언이 “에뮬레이션된” 예외 계층 구조를 제공하는지 또는 기반 DBAPI가 DBAPI 스타일의 예외를 발생시키는지에 따라, 던져진 [`EmulatedDBAPIException`](#sqlalchemy.exc.EmulatedDBAPIException "sqlalchemy.exc.EmulatedDBAPIException")의 [`EmulatedDBAPIException.driver_exception`](#sqlalchemy.exc.EmulatedDBAPIException.driver_exception "sqlalchemy.exc.EmulatedDBAPIException.driver_exception") 어트리뷰트(asyncpg를 사용할 때와 같은 경우) 또는 서드 파티 드라이버가 던진 실제 예외 객체를 참조합니다.

    버전 2.1에 추가.

***exception* sqlalchemy.exc.DataError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API DataError를 감쌉니다.

***exception* sqlalchemy.exc.DatabaseError**
  *상속 원본*: [`sqlalchemy.exc.DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")

  DB-API DatabaseError를 감쌉니다.

***exception* sqlalchemy.exc.DisconnectionError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  원시 DB-API 연결에서 연결 끊김이 감지되었습니다.

  이 오류는 연결 풀이 내부적으로 발생시키고 소비합니다. 호스트 풀이 재시도를 강제하도록 [`PoolEvents.checkout()`](events.md#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout") 이벤트가 발생시킬 수 있습니다. 풀이 포기하고 연결 시도에 관한 [`InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시키기 전까지 예외는 연속으로 세 번 포착됩니다.

| 객체 이름 | 설명 |
| --- | --- |
| [DontWrapMixin](#sqlalchemy.exc.DontWrapMixin) | 사용자 정의 Exception 클래스에 적용하면, 문을 실행하는 과정에서 오류가 발생하는 경우 [`StatementError`](#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")로 감싸지 않게 하는 믹스인 클래스입니다. |
| [HasDescriptionCode](#sqlalchemy.exc.HasDescriptionCode) | ‘code’를 어트리뷰트로, ‘_code_str’을 메서드로 추가하는 도우미입니다 |

***class* sqlalchemy.exc.DontWrapMixin**
  사용자 정의 Exception 클래스에 적용하면, 문을 실행하는 과정에서 오류가 발생하는 경우 [`StatementError`](#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")로 감싸지 않게 하는 믹스인 클래스입니다.

  예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy.exc import DontWrapMixin

  class MyCustomException(Exception, DontWrapMixin):
      pass

  class MySpecialType(TypeDecorator):
      impl = String

      def process_bind_param(self, value, dialect):
          if value == "invalid":
              raise MyCustomException("invalid!")
  ```

***exception* sqlalchemy.exc.DuplicateColumnError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  제자리에서 이를 허용하는 적절한 매개변수 없이, 다른 Column을 대체하게 될 Column이 Table에 추가되고 있습니다.

  버전 2.0.0b4에 추가.

***exception* sqlalchemy.exc.EmulatedDBAPIException**
  *상속 원본*: `builtins.Exception`

  DBAPI 예외 계층 구조를 에뮬레이션해야 하는 방언에서 DBAPI `Error` 클래스의 기반 역할을 합니다.

  현재의 예는 asyncpg 방언입니다.

  버전 2.1에 추가.

  ***method* [`sqlalchemy.exc.EmulatedDBAPIException.`](#sqlalchemy.exc.EmulatedDBAPIException)__init__(*message: str*, *orig: Exception | None = None*)**

  ***attribute* [`sqlalchemy.exc.EmulatedDBAPIException.`](#sqlalchemy.exc.EmulatedDBAPIException)driver_exception**
    발생한 원래 드라이버 예외입니다.

    이 예외 객체는 항상 SQLAlchemy 외부에서 유래합니다.

***class* sqlalchemy.exc.HasDescriptionCode**
  ‘code’를 어트리뷰트로, ‘_code_str’을 메서드로 추가하는 도우미입니다

***exception* sqlalchemy.exc.IdentifierError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  스키마 이름이 최대 문자 제한을 초과할 때 발생합니다

***exception* sqlalchemy.exc.IllegalStateChangeError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  상태를 추적하는 객체에서 어떤 종류의 잘못된 상태 변경이 발생했습니다.

  버전 2.0에 추가.

***exception* sqlalchemy.exc.IntegrityError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API IntegrityError를 감쌉니다.

***exception* sqlalchemy.exc.InterfaceError**
  *상속 원본*: [`sqlalchemy.exc.DBAPIError`](#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")

  DB-API InterfaceError를 감쌉니다.

***exception* sqlalchemy.exc.InternalError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API InternalError를 감쌉니다.

***exception* sqlalchemy.exc.InvalidRequestError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  SQLAlchemy가 할 수 없는 일을 하도록 요청받았습니다.

  이 오류는 일반적으로 런타임 상태 오류에 대응합니다.

***exception* sqlalchemy.exc.InvalidatePoolError**
  *상속 원본*: [`sqlalchemy.exc.DisconnectionError`](#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")

  연결 풀이 모든 오래된 연결을 무효화해야 할 때 발생합니다.

  연결에서 발생한 연결 끊김 상황이, 데이터베이스가 다시 시작되었으므로 아마도 전체 풀을 무효화해야 함을 의미한다는 것을 나타내는 [`DisconnectionError`](#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")의 서브클래스입니다.

  그 외에는 이 예외가 [`DisconnectionError`](#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")와 같은 방식으로 처리되어, 포기하기 전에 세 번의 재연결 시도를 허용합니다.

***exception* sqlalchemy.exc.LegacyAPIWarning**
  *상속 원본*: [`sqlalchemy.exc.Base20DeprecationWarning`](#sqlalchemy.exc.Base20DeprecationWarning "sqlalchemy.exc.Base20DeprecationWarning")

  장기적인 사용 중단인 ‘레거시’ 상태의 API를 나타냅니다.

***exception* sqlalchemy.exc.MissingGreenlet**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  greenlet spawn 컨텍스트 안에 있지 않은 상태에서 호출되면 비동기 greenlet await_가 발생시키는 오류입니다.

***exception* sqlalchemy.exc.MovedIn20Warning**
  *상속 원본*: [`sqlalchemy.exc.Base20DeprecationWarning`](#sqlalchemy.exc.Base20DeprecationWarning "sqlalchemy.exc.Base20DeprecationWarning")

  이동하기만 한 API를 나타내는 Base20DeprecationWarning의 하위 타입입니다.

***exception* sqlalchemy.exc.MultipleResultsFound**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  단일 데이터베이스 결과가 필요했지만 둘 이상이 발견되었습니다.

  버전 1.4에서 변경: 이제 이 예외는 ORM에서 이동하여 Core의 `sqlalchemy.exc` 모듈에 속합니다. 이 심볼은 계속 `sqlalchemy.orm.exc`에서 임포트할 수 있습니다.

***exception* sqlalchemy.exc.NoDBAPILoaded**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  로드된 DBAPI 모듈이 없거나 DBAPI가 해당 어트리뷰트를 게시하지 않는 방언에서 DBAPI 수준 어트리뷰트를 요청했습니다.

  이는 방언 쪽의 오류가 아닙니다. 데이터베이스와 상호작용하지 않고 문을 컴파일하는 데만 사용되는 방언에는 DBAPI가 설정되어 있지 않으며, DBAPI 모듈이 자체 버전 번호를 게시할 의무는 없습니다.

  버전 2.1에 추가.

***exception* sqlalchemy.exc.NoForeignKeysError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  조인 중에 두 선택 가능 객체 사이에서 외래 키를 찾을 수 없을 때 발생합니다.

***exception* sqlalchemy.exc.NoInspectionAvailable**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  `sqlalchemy.inspection.inspect()`에 전달된 대상이 검사를 위한 컨텍스트를 생성하지 않았습니다.

***exception* sqlalchemy.exc.NoReferenceError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  참조를 해석할 수 없음을 나타내기 위해 `ForeignKey`가 발생시킵니다.

***exception* sqlalchemy.exc.NoReferencedColumnError**
  *상속 원본*: [`sqlalchemy.exc.NoReferenceError`](#sqlalchemy.exc.NoReferenceError "sqlalchemy.exc.NoReferenceError")

  참조되는 `Column`을 찾을 수 없을 때 `ForeignKey`가 발생시킵니다.

  ***method* [`sqlalchemy.exc.NoReferencedColumnError.`](#sqlalchemy.exc.NoReferencedColumnError)__init__(*message: str*, *tname: str*, *cname: str*)**

***exception* sqlalchemy.exc.NoReferencedTableError**
  *상속 원본*: [`sqlalchemy.exc.NoReferenceError`](#sqlalchemy.exc.NoReferenceError "sqlalchemy.exc.NoReferenceError")

  참조되는 `Table`을 찾을 수 없을 때 `ForeignKey`가 발생시킵니다.

  ***method* [`sqlalchemy.exc.NoReferencedTableError.`](#sqlalchemy.exc.NoReferencedTableError)__init__(*message: str*, *tname: str*)**

***exception* sqlalchemy.exc.NoResultFound**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  데이터베이스 결과가 필요했지만 발견되지 않았습니다.

  버전 1.4에서 변경: 이제 이 예외는 ORM에서 이동하여 Core의 `sqlalchemy.exc` 모듈에 속합니다. 이 심볼은 계속 `sqlalchemy.orm.exc`에서 임포트할 수 있습니다.

***exception* sqlalchemy.exc.NoSuchColumnError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError"), `builtins.KeyError`

  `Row`에서 존재하지 않는 열을 요청했습니다.

***exception* sqlalchemy.exc.NoSuchModuleError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  특정 이름의 동적으로 로드되는 모듈(보통 데이터베이스 방언)을 찾을 수 없을 때 발생합니다.

***exception* sqlalchemy.exc.NoSuchTableError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  테이블이 존재하지 않거나 연결에서 볼 수 없습니다.

***exception* sqlalchemy.exc.NotSupportedError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API NotSupportedError를 감쌉니다.

***exception* sqlalchemy.exc.ObjectNotExecutableError**
  *상속 원본*: [`sqlalchemy.exc.ArgumentError`](#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")

  SQL로 실행할 수 없는 객체가 .execute()에 전달될 때 발생합니다.

  ***method* [`sqlalchemy.exc.ObjectNotExecutableError.`](#sqlalchemy.exc.ObjectNotExecutableError)__init__(*target: Any*)**

***exception* sqlalchemy.exc.OperationalError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API OperationalError를 감쌉니다.

***exception* sqlalchemy.exc.PendingRollbackError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  트랜잭션이 실패했으며 계속하기 전에 롤백해야 합니다.

  버전 1.4에 추가.

***exception* sqlalchemy.exc.ProgrammingError**
  *상속 원본*: [`sqlalchemy.exc.DatabaseError`](#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")

  DB-API ProgrammingError를 감쌉니다.

***exception* sqlalchemy.exc.ResourceClosedError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  닫힌 상태에 있는 연결, 커서 또는 기타 객체에 연산을 요청했습니다.

***exception* sqlalchemy.exc.SADeprecationWarning**
  *상속 원본*: [`sqlalchemy.exc.HasDescriptionCode`](#sqlalchemy.exc.HasDescriptionCode "sqlalchemy.exc.HasDescriptionCode"), `builtins.DeprecationWarning`

  사용 중단된 API의 사용에 대해 발행됩니다.

  ***attribute* [`sqlalchemy.exc.SADeprecationWarning.`](#sqlalchemy.exc.SADeprecationWarning)deprecated_since*: str | None* *= None***
    이 사용 중단 경고를 발생시키기 시작한 버전을 나타냅니다

***exception* sqlalchemy.exc.SAPendingDeprecationWarning**
  *상속 원본*: `builtins.PendingDeprecationWarning`

  [`SADeprecationWarning`](#sqlalchemy.exc.SADeprecationWarning "sqlalchemy.exc.SADeprecationWarning")과 비슷한 경고이며, 이 경고는 최신 버전의 SQLAlchemy에서 사용되지 않습니다.

  ***attribute* [`sqlalchemy.exc.SAPendingDeprecationWarning.`](#sqlalchemy.exc.SAPendingDeprecationWarning)deprecated_since*: str | None* *= None***
    이 사용 중단 경고를 발생시키기 시작한 버전을 나타냅니다

***exception* sqlalchemy.exc.SATestSuiteWarning**
  *상속 원본*: `builtins.Warning`

  테스트 중에 감지된 치명적이지 않은 상태에 대한 경고입니다

  경고와 관련하여 잘못된 동작을 하는 Alembic과 같은 도구를 우회할 수 있도록 현재 SAWarning 밖에 있습니다.

***exception* sqlalchemy.exc.SAWarning**
  *상속 원본*: [`sqlalchemy.exc.HasDescriptionCode`](#sqlalchemy.exc.HasDescriptionCode "sqlalchemy.exc.HasDescriptionCode"), `builtins.RuntimeWarning`

  런타임에 발행됩니다.

***exception* sqlalchemy.exc.SQLAlchemyError**
  *상속 원본*: [`sqlalchemy.exc.HasDescriptionCode`](#sqlalchemy.exc.HasDescriptionCode "sqlalchemy.exc.HasDescriptionCode"), `builtins.Exception`

  일반 오류 클래스입니다.

***exception* sqlalchemy.exc.StatementError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  SQL 문을 실행하는 중에 오류가 발생했습니다.

  [`StatementError`](#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")는 실행 중에 발생한 예외를 감싸며, 문제가 있었던 문의 세부 사항에 관한 맥락을 제공하는 [`statement`](#sqlalchemy.exc.StatementError.statement "sqlalchemy.exc.StatementError.statement") 및 [`params`](#sqlalchemy.exc.StatementError.params "sqlalchemy.exc.StatementError.params") 어트리뷰트가 있습니다.

  감싸진 예외 객체는 [`orig`](#sqlalchemy.exc.StatementError.orig "sqlalchemy.exc.StatementError.orig") 어트리뷰트에서 사용할 수 있습니다.

  ***method* [`sqlalchemy.exc.StatementError.`](#sqlalchemy.exc.StatementError)__init__(*message: str*, *statement: str | None*, *params: _AnyExecuteParams | None*, *orig: BaseException | None*, *hide_parameters: bool = False*, *code: str | None = None*, *ismulti: bool | None = None*)**

  ***attribute* [`sqlalchemy.exc.StatementError.`](#sqlalchemy.exc.StatementError)ismulti*: bool | None* *= None***
    repr_params()에 전달되는 multi 매개변수입니다. None에는 의미가 있습니다.

  ***attribute* [`sqlalchemy.exc.StatementError.`](#sqlalchemy.exc.StatementError)orig*: BaseException | None* *= None***
    던져진 원래 예외입니다.

    더 보기

    [`DBAPIError.driver_exception`](#sqlalchemy.exc.DBAPIError.driver_exception "sqlalchemy.exc.DBAPIError.driver_exception") - asyncio를 사용할 때도 사용 중인 서드 파티 드라이버가 발생시킨 예외 객체를 반환하는 것이 보장되는 더 구체적인 어트리뷰트.

  ***attribute* [`sqlalchemy.exc.StatementError.`](#sqlalchemy.exc.StatementError)params*: _AnyExecuteParams | None* *= None***
    이 예외가 발생했을 때 사용 중이던 매개변수 리스트입니다.

  ***attribute* [`sqlalchemy.exc.StatementError.`](#sqlalchemy.exc.StatementError)statement*: str | None* *= None***
    이 예외가 발생했을 때 호출 중이던 문자열 SQL 문입니다.

***exception* sqlalchemy.exc.TimeoutError**
  *상속 원본*: [`sqlalchemy.exc.SQLAlchemyError`](#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")

  연결 풀이 연결을 얻는 데 타임아웃될 때 발생합니다.

***exception* sqlalchemy.exc.UnboundExecutionError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  실행할 데이터베이스 연결 없이 SQL을 시도했습니다.

***exception* sqlalchemy.exc.UnreflectableTableError**
  *상속 원본*: [`sqlalchemy.exc.InvalidRequestError`](#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")

  테이블이 존재하지만 어떤 이유로 리플렉션할 수 없습니다.

***exception* sqlalchemy.exc.UnsupportedCompilationError**
  *상속 원본*: [`sqlalchemy.exc.CompileError`](#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")

  주어진 컴파일러가 연산을 지원하지 않을 때 발생합니다.

  더 보기

  [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  [Compiler StrSQLCompiler can’t render element of type <element type>](../errors.md#error-l7de)

  ***method* [`sqlalchemy.exc.UnsupportedCompilationError.`](#sqlalchemy.exc.UnsupportedCompilationError)__init__(*compiler: [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") | TypeCompiler*, *element_type: Type[[ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")]*, *message: str | None = None*)**
