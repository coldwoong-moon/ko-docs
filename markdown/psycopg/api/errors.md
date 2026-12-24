<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/errors.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `errors`: 패키지 예외

이 모듈은 데이터베이스 오류를 나타내고 검사하는 객체를 제공합니다.

## DB-API 예외

DB-API를 준수해, Psycopg가 발생시키는 모든 예외는 다음 클래스에서 파생됩니다.

```
Exception
|__ Warning
|__ Error
    |__ InterfaceError
    |__ DatabaseError
        |__ DataError
        |__ OperationalError
        |__ IntegrityError
        |__ InternalError
        |__ ProgrammingError
        |__ NotSupportedError
```

이 클래스들은 이 모듈과 루트 [`psycopg`](module.md#module-psycopg "psycopg") 모듈 모두에서 제공됩니다.

**exception psycopg.Error**
  Psycopg가 발생시키는 모든 오류의 기본 예외.

  다른 모든 오류 예외의 기본 클래스인 예외입니다. 이를 사용해 하나의 `except` 문으로 모든 오류를 잡을 수 있습니다.

  이 예외는 피클링할 수 있는 것이 보장됩니다.

  **diag: [Diagnostic](#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic")**
    데이터베이스에서 온 오류의 세부 사항을 검사하기 위한 `Diagnostic` 객체.

  **sqlstate: str | None = None**
    서버에서 받았다면 오류의 코드.

    이 어트리뷰트는 [SQLSTATE 예외](#sqlstate-exceptions) 클래스에서 클래스 어트리뷰트로도 사용할 수 있습니다.

  **pgconn: [PGconn](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn") | None**
    연결 시도에서 오류가 발생했다면 그 연결 객체.

    이 연결은 닫혔으며 [`BAD`](pq.md#psycopg.pq.ConnStatus.BAD "psycopg.pq.ConnStatus.BAD") 상태입니다. 하지만 정확히 무엇이 잘못되었는지 확인하는 데는 유용할 수 있습니다. 예를 들어 [`needs_password`](pq.md#psycopg.pq.PGconn.needs_password "psycopg.pq.PGconn.needs_password")와 [`used_password`](pq.md#psycopg.pq.PGconn.used_password "psycopg.pq.PGconn.used_password") 어트리뷰트를 확인할 수 있습니다. 이 연결에서 작업을 시도하면 [`OperationalError`](#psycopg.OperationalError "psycopg.OperationalError")가 발생합니다.

    버전 3.1에 추가.

  **pgresult: [PGresult](pq.md#psycopg.pq.PGresult "psycopg.pq.PGresult") | None**
    쿼리가 실패한 뒤 예외가 발생했다면 그 결과 객체.

    버전 3.1에 추가.

**exception psycopg.Warning**
  중요한 경고에 대해 발생하는 예외.

  DBAPI 호환성을 위해 정의되어 있지만 `psycopg`가 발생시키는 일은 없습니다.

**exception psycopg.InterfaceError**
  데이터베이스 자체가 아니라 데이터베이스 인터페이스와 관련된 오류.

**exception psycopg.DatabaseError**
  데이터베이스와 관련된 오류에 대해 발생하는 예외.

**exception psycopg.DataError**
  처리된 데이터의 문제로 일어난 오류.

  0으로 나누기, 범위를 벗어난 숫자 값 등이 그 예입니다.

**exception psycopg.OperationalError**
  데이터베이스의 작동과 관련된 오류.

  이러한 오류가 반드시 프로그래머의 통제 아래 있는 것은 아닙니다. 예상치 못한 연결 끊김이 일어나거나, 데이터 소스 이름을 찾을 수 없거나, 트랜잭션을 처리할 수 없거나, 처리 중에 메모리 할당 오류가 일어나는 경우 등이 있습니다.

**exception psycopg.IntegrityError**
  데이터베이스의 관계 무결성이 영향을 받을 때 일어나는 오류.

  외래 키 검사 실패가 그 예입니다.

**exception psycopg.InternalError**
  데이터베이스에서 내부 오류가 일어날 때 생성되는 오류.

  커서가 더 이상 유효하지 않거나 트랜잭션이 동기화되지 않은 경우 등이 그 예입니다.

**exception psycopg.ProgrammingError**
  프로그래밍 오류에 대해 발생하는 예외.

  테이블을 찾을 수 없거나 이미 존재하는 경우, SQL 문의 구문 오류, 지정한 매개변수의 수가 잘못된 경우 등이 그 예입니다.

**exception psycopg.NotSupportedError**
  데이터베이스가 지원하지 않는 메서드나 데이터베이스 API가 사용되었습니다.

### 그 밖의 Psycopg 오류

표준 DB-API 오류 외에 Psycopg는 몇 가지 더 구체적인 오류를 정의합니다.

**exception psycopg.errors.ConnectionTimeout**
  [`connect()`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect") 메서드의 타임아웃에 대해 발생하는 예외.

  `connect_timeout`을 지정했는데 연결을 제때 얻지 못하면 이 오류가 발생합니다.

  [`OperationalError`](#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스.

**exception psycopg.errors.CancellationTimeout**
  연결의 [`cancel_safe()`](connections.md#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe") 메서드의 타임아웃에 대해 발생하는 예외.

  [`OperationalError`](#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스.

**exception psycopg.errors.PipelineAborted**
  현재 파이프라인이 중단된 상태여서 작업이 실패할 때 발생합니다.

  [`OperationalError`](#psycopg.OperationalError "psycopg.OperationalError")의 서브클래스.

## 오류 진단

**class psycopg.errors.Diagnostic**
  데이터베이스 오류 보고의 세부 사항.

  이 객체는 [`Error`](#psycopg.Error "psycopg.Error").[`diag`](#psycopg.Error.diag "psycopg.Error.diag") 어트리뷰트로 사용할 수 있으며, [`add_notice_handler()`](connections.md#psycopg.Connection.add_notice_handler "psycopg.Connection.add_notice_handler")로 등록한 콜백 함수에 전달됩니다.

  `PQresultErrorField()` 함수에서 얻을 수 있는 모든 정보가 이 객체의 어트리뷰트로 노출됩니다. 예를 들어 `severity` 어트리뷰트는 `PG_DIAG_SEVERITY` 코드를 반환합니다.

  모든 어트리뷰트는 사용할 수 있으면 오류 필드가 담긴 문자열이고, 사용할 수 없으면 `None`입니다. 어트리뷰트 값은 서버가 보낸 오류에서만 사용할 수 있습니다. 모든 오류와 모든 서버 버전에서 모든 필드를 사용할 수 있는 것은 아닙니다.

  참고

  스키마 이름, 테이블 이름, 열 이름, 데이터 타입 이름, 제약 조건 이름 필드는 제한된 수의 오류 타입에 대해서만 제공됩니다. 이 필드 중 하나가 있다고 해서 다른 필드도 있다고 가정하지 마세요.

  **severity: str | None**
    알림이나 오류의 심각도.

    필드의 내용은 (오류 메시지에서) `ERROR`, `FATAL`, `PANIC`이거나, (알림 메시지에서) `WARNING`, `NOTICE`, `DEBUG`, `INFO`, `LOG`이거나, 이들 중 하나의 현지화된 번역입니다. 항상 존재합니다.

  **severity_nonlocalized: str | None**
    알림이나 오류의 심각도. 절대 현지화되지 않습니다.

    내용이 절대 현지화되지 않는다는 점을 제외하면 [`severity`](#psycopg.errors.Diagnostic.severity "psycopg.errors.Diagnostic.severity") 필드와 같습니다. PostgreSQL 버전 9.6 이상이 생성한 보고에만 존재합니다.

  **sqlstate: str | None**
    오류의 SQLSTATE 코드.

    SQLSTATE 코드는 발생한 오류의 종류를 식별합니다. 프런트엔드 애플리케이션이 특정 데이터베이스 오류에 대응해 특정 작업(오류 처리 등)을 수행하는 데 사용할 수 있습니다. 가능한 값은 [알려진 예외 목록](#exceptions-list)를 참고하세요. 이 필드는 현지화할 수 없으며 항상 존재합니다.

  **message_primary: str | None**
    사람이 읽을 수 있는 기본 오류 메시지(보통 한 줄).

    항상 존재합니다.

  **message_detail: str | None**
    문제에 대한 더 자세한 내용을 담은 선택적인 보조 오류 메시지.

    여러 줄일 수 있습니다.

  **message_hint: str | None**
    문제에 대해 무엇을 할지에 대한 선택적인 제안.

    확고한 사실이 아니라 (부적절할 수도 있는) 조언을 제공한다는 점에서 detail과 다릅니다. 여러 줄일 수 있습니다.

  **statement_position: str | None**
    원래 문 문자열에 대한 인덱스로 나타낸 오류 커서 위치.

    값은 십진 정수가 담긴 문자열입니다. 첫 문자의 인덱스는 1이며, 위치는 바이트가 아니라 문자 단위로 측정합니다.

  **internal_position: str | None**
    내부적으로 생성된 명령에서의 오류 커서 위치.

    [`statement_position`](#psycopg.errors.Diagnostic.statement_position "psycopg.errors.Diagnostic.statement_position") 필드와 똑같이 정의되지만, 커서 위치가 클라이언트가 제출한 명령이 아니라 내부적으로 생성된 명령을 가리킬 때 사용됩니다. 이 필드가 나타나면 [`internal_query`](#psycopg.errors.Diagnostic.internal_query "psycopg.errors.Diagnostic.internal_query") 필드도 항상 나타납니다.

  **internal_query: str | None**
    실패한 내부 생성 명령의 텍스트.

    예를 들어 PL/pgSQL 함수가 실행한 SQL 쿼리일 수 있습니다.

  **context: str | None**
    오류가 일어난 컨텍스트에 대한 표시.

    현재는 활성화된 절차적 언어 함수와 내부적으로 생성된 쿼리의 호출 스택 트레이스백이 포함됩니다. 트레이스는 한 줄에 항목 하나씩이며 가장 최근 것이 먼저 나옵니다.

  **schema_name: str | None**
    오류와 관련된 객체가 들어 있는 스키마의 이름.

    오류가 특정 데이터베이스 객체와 관련된 경우, 그 객체가 들어 있는 스키마의 이름입니다(있는 경우).

  **table_name: str | None**
    오류와 관련된 테이블의 이름.

    테이블의 스키마 이름은 [`schema_name`](#psycopg.errors.Diagnostic.schema_name "psycopg.errors.Diagnostic.schema_name") 필드를 참고하세요.

  **column_name: str | None**
    오류와 관련된 테이블 열의 이름.

    테이블을 식별하려면 [`schema_name`](#psycopg.errors.Diagnostic.schema_name "psycopg.errors.Diagnostic.schema_name")과 [`table_name`](#psycopg.errors.Diagnostic.table_name "psycopg.errors.Diagnostic.table_name") 필드를 참고하세요.

  **datatype_name: str | None**
    오류와 관련된 데이터 타입의 이름.

    데이터 타입의 스키마 이름은 [`schema_name`](#psycopg.errors.Diagnostic.schema_name "psycopg.errors.Diagnostic.schema_name") 필드를 참고하세요.

  **constraint_name: str | None**
    오류와 관련된 제약 조건의 이름.

    관련 테이블이나 도메인은 위에 나열한 필드를 참고하세요. (이 목적에서 인덱스는 제약 조건 구문으로 만들지 않았더라도 제약 조건으로 취급됩니다.)

  **source_file: str | None**
    오류가 보고된 소스 코드 위치의 파일 이름.

  **source_line: str | None**
    오류가 보고된 소스 코드 위치의 줄 번호.

  **source_function: str | None**
    오류를 보고한 소스 코드 함수의 이름.

## SQLSTATE 예외

데이터베이스 서버에서 오는 오류에는(연결 실패처럼 클라이언트 측에서 생성되는 오류와 달리) 보통 SQLSTATE라는 5글자 오류 코드가 있습니다(오류의 [`diag`](#psycopg.Error.diag "psycopg.Error.diag") 어트리뷰트에 있는 [`sqlstate`](#psycopg.errors.Diagnostic.sqlstate "psycopg.errors.Diagnostic.sqlstate") 어트리뷰트에서 사용할 수 있습니다).

Psycopg는 SQLSTATE 값마다 다른 클래스를 제공하므로, 데이터베이스에서 일어나는 특정 상황에 따라 관용적인 오류 처리 코드를 작성할 수 있습니다.

```python
try:
    cur.execute("LOCK TABLE mytable IN ACCESS EXCLUSIVE MODE NOWAIT")
except psycopg.errors.LockNotAvailable:
    locked = True
```

예외 이름은 PostgreSQL 소스 코드에서 생성되며, 9.6과 15 사이 버전의 PostgreSQL이 정의한 모든 오류에 대한 클래스를 포함합니다. 모듈의 모든 클래스는 [문서에서](https://www.postgresql.org/docs/current/errcodes-appendix.html#ERRCODES-TABLE) ‘조건 이름’이라고 부르는 것을 CamelCase로 변환한 이름을 갖습니다. 예를 들어 오류 22012인 `division_by_zero`는 이 모듈에서 `DivisionByZero` 클래스로 노출됩니다. 이름 충돌을 피하기 위해 필요한 몇 가지… 예외가 있습니다. 정의된 모든 클래스는 [아래 표](#exceptions-list)를 참고하세요.

모든 예외 클래스는 [표준 DB-API 예외](#dbapi-exceptions) 중 하나의 서브클래스이므로 [`Error`](#psycopg.Error "psycopg.Error") 인터페이스를 제공합니다.

**psycopg.errors.lookup(*sqlstate: str*) → type[[Error](#psycopg.Error "psycopg.Error")]**
  오류 코드나 [상수 이름](https://www.postgresql.org/docs/current/errcodes-appendix.html#ERRCODES-TABLE)을 조회해 그 예외 클래스를 반환합니다.

  코드를 찾지 못하면 `KeyError`가 발생합니다.

  예: 상수 이름이나 SQL 코드를 사용하는 코드가 있다면 이를 사용해 예외 클래스를 조회할 수 있습니다.

  ```python
  try:
      cur.execute("LOCK TABLE mytable IN ACCESS EXCLUSIVE MODE NOWAIT")
  except psycopg.errors.lookup("UNDEFINED_TABLE"):
      missing = True
  except psycopg.errors.lookup("55P03"):
      locked = True
  ```

### 알려진 예외 목록

다음은 이 모듈이 정의하는 모든 SQLSTATE 관련 오류 클래스와, 각 클래스가 파생된 기본 DBAPI 예외입니다.

| SQLSTATE | 예외 | 기본 예외 |
| --- | --- | --- |
| **Class 02** - 데이터 없음(SQL 표준에 따르면 경고 클래스이기도 합니다) | | |
| `02000` | `NoData` | `DatabaseError` |
| `02001` | `NoAdditionalDynamicResultSetsReturned` | `DatabaseError` |
| **Class 03** - SQL 문이 아직 완료되지 않음 | | |
| `03000` | `SqlStatementNotYetComplete` | `DatabaseError` |
| **Class 08** - 연결 예외 | | |
| `08000` | `ConnectionException` | `OperationalError` |
| `08001` | `SqlclientUnableToEstablishSqlconnection` | `OperationalError` |
| `08003` | `ConnectionDoesNotExist` | `OperationalError` |
| `08004` | `SqlserverRejectedEstablishmentOfSqlconnection` | `OperationalError` |
| `08006` | `ConnectionFailure` | `OperationalError` |
| `08007` | `TransactionResolutionUnknown` | `OperationalError` |
| `08P01` | `ProtocolViolation` | `OperationalError` |
| **Class 09** - 트리거된 동작 예외 | | |
| `09000` | `TriggeredActionException` | `DatabaseError` |
| **Class 0A** - 지원되지 않는 기능 | | |
| `0A000` | `FeatureNotSupported` | `NotSupportedError` |
| **Class 0B** - 유효하지 않은 트랜잭션 시작 | | |
| `0B000` | `InvalidTransactionInitiation` | `DatabaseError` |
| **Class 0F** - 로케이터 예외 | | |
| `0F000` | `LocatorException` | `DatabaseError` |
| `0F001` | `InvalidLocatorSpecification` | `DatabaseError` |
| **Class 0L** - 유효하지 않은 권한 부여자 | | |
| `0L000` | `InvalidGrantor` | `DatabaseError` |
| `0LP01` | `InvalidGrantOperation` | `DatabaseError` |
| **Class 0P** - 유효하지 않은 역할 지정 | | |
| `0P000` | `InvalidRoleSpecification` | `DatabaseError` |
| **Class 0Z** - 진단 예외 | | |
| `0Z000` | `DiagnosticsException` | `DatabaseError` |
| `0Z002` | `StackedDiagnosticsAccessedWithoutActiveHandler` | `DatabaseError` |
| **Class 10** - XQuery 오류 | | |
| `10608` | `InvalidArgumentForXquery` | `ProgrammingError` |
| **Class 20** - 해당하는 case 없음 | | |
| `20000` | `CaseNotFound` | `ProgrammingError` |
| **Class 21** - 카디널리티 위반 | | |
| `21000` | `CardinalityViolation` | `ProgrammingError` |
| **Class 22** - 데이터 예외 | | |
| `22000` | `DataException` | `DataError` |
| `22001` | `StringDataRightTruncation` | `DataError` |
| `22002` | `NullValueNoIndicatorParameter` | `DataError` |
| `22003` | `NumericValueOutOfRange` | `DataError` |
| `22004` | `NullValueNotAllowed` | `DataError` |
| `22005` | `ErrorInAssignment` | `DataError` |
| `22007` | `InvalidDatetimeFormat` | `DataError` |
| `22008` | `DatetimeFieldOverflow` | `DataError` |
| `22009` | `InvalidTimeZoneDisplacementValue` | `DataError` |
| `2200B` | `EscapeCharacterConflict` | `DataError` |
| `2200C` | `InvalidUseOfEscapeCharacter` | `DataError` |
| `2200D` | `InvalidEscapeOctet` | `DataError` |
| `2200F` | `ZeroLengthCharacterString` | `DataError` |
| `2200G` | `MostSpecificTypeMismatch` | `DataError` |
| `2200H` | `SequenceGeneratorLimitExceeded` | `DataError` |
| `2200L` | `NotAnXmlDocument` | `DataError` |
| `2200M` | `InvalidXmlDocument` | `DataError` |
| `2200N` | `InvalidXmlContent` | `DataError` |
| `2200S` | `InvalidXmlComment` | `DataError` |
| `2200T` | `InvalidXmlProcessingInstruction` | `DataError` |
| `22010` | `InvalidIndicatorParameterValue` | `DataError` |
| `22011` | `SubstringError` | `DataError` |
| `22012` | `DivisionByZero` | `DataError` |
| `22013` | `InvalidPrecedingOrFollowingSize` | `DataError` |
| `22014` | `InvalidArgumentForNtileFunction` | `DataError` |
| `22015` | `IntervalFieldOverflow` | `DataError` |
| `22016` | `InvalidArgumentForNthValueFunction` | `DataError` |
| `22018` | `InvalidCharacterValueForCast` | `DataError` |
| `22019` | `InvalidEscapeCharacter` | `DataError` |
| `2201B` | `InvalidRegularExpression` | `DataError` |
| `2201E` | `InvalidArgumentForLogarithm` | `DataError` |
| `2201F` | `InvalidArgumentForPowerFunction` | `DataError` |
| `2201G` | `InvalidArgumentForWidthBucketFunction` | `DataError` |
| `2201W` | `InvalidRowCountInLimitClause` | `DataError` |
| `2201X` | `InvalidRowCountInResultOffsetClause` | `DataError` |
| `22021` | `CharacterNotInRepertoire` | `DataError` |
| `22022` | `IndicatorOverflow` | `DataError` |
| `22023` | `InvalidParameterValue` | `DataError` |
| `22024` | `UnterminatedCString` | `DataError` |
| `22025` | `InvalidEscapeSequence` | `DataError` |
| `22026` | `StringDataLengthMismatch` | `DataError` |
| `22027` | `TrimError` | `DataError` |
| `2202E` | `ArraySubscriptError` | `DataError` |
| `2202G` | `InvalidTablesampleRepeat` | `DataError` |
| `2202H` | `InvalidTablesampleArgument` | `DataError` |
| `22030` | `DuplicateJsonObjectKeyValue` | `DataError` |
| `22031` | `InvalidArgumentForSqlJsonDatetimeFunction` | `DataError` |
| `22032` | `InvalidJsonText` | `DataError` |
| `22033` | `InvalidSqlJsonSubscript` | `DataError` |
| `22034` | `MoreThanOneSqlJsonItem` | `DataError` |
| `22035` | `NoSqlJsonItem` | `DataError` |
| `22036` | `NonNumericSqlJsonItem` | `DataError` |
| `22037` | `NonUniqueKeysInAJsonObject` | `DataError` |
| `22038` | `SingletonSqlJsonItemRequired` | `DataError` |
| `22039` | `SqlJsonArrayNotFound` | `DataError` |
| `2203A` | `SqlJsonMemberNotFound` | `DataError` |
| `2203B` | `SqlJsonNumberNotFound` | `DataError` |
| `2203C` | `SqlJsonObjectNotFound` | `DataError` |
| `2203D` | `TooManyJsonArrayElements` | `DataError` |
| `2203E` | `TooManyJsonObjectMembers` | `DataError` |
| `2203F` | `SqlJsonScalarRequired` | `DataError` |
| `2203G` | `SqlJsonItemCannotBeCastToTargetType` | `DataError` |
| `22P01` | `FloatingPointException` | `DataError` |
| `22P02` | `InvalidTextRepresentation` | `DataError` |
| `22P03` | `InvalidBinaryRepresentation` | `DataError` |
| `22P04` | `BadCopyFileFormat` | `DataError` |
| `22P05` | `UntranslatableCharacter` | `DataError` |
| `22P06` | `NonstandardUseOfEscapeCharacter` | `DataError` |
| `22P07` | `DatumVersionMismatch` | `DataError` |
| **Class 23** - 무결성 제약 조건 위반 | | |
| `23000` | `IntegrityConstraintViolation` | `IntegrityError` |
| `23001` | `RestrictViolation` | `IntegrityError` |
| `23502` | `NotNullViolation` | `IntegrityError` |
| `23503` | `ForeignKeyViolation` | `IntegrityError` |
| `23505` | `UniqueViolation` | `IntegrityError` |
| `23514` | `CheckViolation` | `IntegrityError` |
| `23P01` | `ExclusionViolation` | `IntegrityError` |
| **Class 24** - 유효하지 않은 커서 상태 | | |
| `24000` | `InvalidCursorState` | `InternalError` |
| **Class 25** - 유효하지 않은 트랜잭션 상태 | | |
| `25000` | `InvalidTransactionState` | `InternalError` |
| `25001` | `ActiveSqlTransaction` | `InternalError` |
| `25002` | `BranchTransactionAlreadyActive` | `InternalError` |
| `25003` | `InappropriateAccessModeForBranchTransaction` | `InternalError` |
| `25004` | `InappropriateIsolationLevelForBranchTransaction` | `InternalError` |
| `25005` | `NoActiveSqlTransactionForBranchTransaction` | `InternalError` |
| `25006` | `ReadOnlySqlTransaction` | `InternalError` |
| `25007` | `SchemaAndDataStatementMixingNotSupported` | `InternalError` |
| `25008` | `HeldCursorRequiresSameIsolationLevel` | `InternalError` |
| `25P01` | `NoActiveSqlTransaction` | `InternalError` |
| `25P02` | `InFailedSqlTransaction` | `InternalError` |
| `25P03` | `IdleInTransactionSessionTimeout` | `InternalError` |
| `25P04` | `TransactionTimeout` | `InternalError` |
| **Class 26** - 유효하지 않은 SQL 문 이름 | | |
| `26000` | `InvalidSqlStatementName` | `ProgrammingError` |
| **Class 27** - 트리거된 데이터 변경 위반 | | |
| `27000` | `TriggeredDataChangeViolation` | `OperationalError` |
| **Class 28** - 유효하지 않은 권한 지정 | | |
| `28000` | `InvalidAuthorizationSpecification` | `OperationalError` |
| `28P01` | `InvalidPassword` | `OperationalError` |
| **Class 2B** - 종속된 권한 설명자가 아직 존재함 | | |
| `2B000` | `DependentPrivilegeDescriptorsStillExist` | `InternalError` |
| `2BP01` | `DependentObjectsStillExist` | `InternalError` |
| **Class 2D** - 유효하지 않은 트랜잭션 종료 | | |
| `2D000` | `InvalidTransactionTermination` | `InternalError` |
| **Class 2F** - SQL 루틴 예외 | | |
| `2F000` | `SqlRoutineException` | `OperationalError` |
| `2F002` | `ModifyingSqlDataNotPermitted` | `OperationalError` |
| `2F003` | `ProhibitedSqlStatementAttempted` | `OperationalError` |
| `2F004` | `ReadingSqlDataNotPermitted` | `OperationalError` |
| `2F005` | `FunctionExecutedNoReturnStatement` | `OperationalError` |
| **Class 34** - 유효하지 않은 커서 이름 | | |
| `34000` | `InvalidCursorName` | `ProgrammingError` |
| **Class 38** - 외부 루틴 예외 | | |
| `38000` | `ExternalRoutineException` | `OperationalError` |
| `38001` | `ContainingSqlNotPermitted` | `OperationalError` |
| `38002` | `ModifyingSqlDataNotPermittedExt` | `OperationalError` |
| `38003` | `ProhibitedSqlStatementAttemptedExt` | `OperationalError` |
| `38004` | `ReadingSqlDataNotPermittedExt` | `OperationalError` |
| **Class 39** - 외부 루틴 호출 예외 | | |
| `39000` | `ExternalRoutineInvocationException` | `OperationalError` |
| `39001` | `InvalidSqlstateReturned` | `OperationalError` |
| `39004` | `NullValueNotAllowedExt` | `OperationalError` |
| `39P01` | `TriggerProtocolViolated` | `OperationalError` |
| `39P02` | `SrfProtocolViolated` | `OperationalError` |
| `39P03` | `EventTriggerProtocolViolated` | `OperationalError` |
| **Class 3B** - 세이브포인트 예외 | | |
| `3B000` | `SavepointException` | `OperationalError` |
| `3B001` | `InvalidSavepointSpecification` | `OperationalError` |
| **Class 3D** - 유효하지 않은 카탈로그 이름 | | |
| `3D000` | `InvalidCatalogName` | `ProgrammingError` |
| **Class 3F** - 유효하지 않은 스키마 이름 | | |
| `3F000` | `InvalidSchemaName` | `ProgrammingError` |
| **Class 40** - 트랜잭션 롤백 | | |
| `40000` | `TransactionRollback` | `OperationalError` |
| `40001` | `SerializationFailure` | `OperationalError` |
| `40002` | `TransactionIntegrityConstraintViolation` | `OperationalError` |
| `40003` | `StatementCompletionUnknown` | `OperationalError` |
| `40P01` | `DeadlockDetected` | `OperationalError` |
| **Class 42** - 구문 오류 또는 접근 규칙 위반 | | |
| `42000` | `SyntaxErrorOrAccessRuleViolation` | `ProgrammingError` |
| `42501` | `InsufficientPrivilege` | `ProgrammingError` |
| `42601` | `SyntaxError` | `ProgrammingError` |
| `42602` | `InvalidName` | `ProgrammingError` |
| `42611` | `InvalidColumnDefinition` | `ProgrammingError` |
| `42622` | `NameTooLong` | `ProgrammingError` |
| `42701` | `DuplicateColumn` | `ProgrammingError` |
| `42702` | `AmbiguousColumn` | `ProgrammingError` |
| `42703` | `UndefinedColumn` | `ProgrammingError` |
| `42704` | `UndefinedObject` | `ProgrammingError` |
| `42710` | `DuplicateObject` | `ProgrammingError` |
| `42712` | `DuplicateAlias` | `ProgrammingError` |
| `42723` | `DuplicateFunction` | `ProgrammingError` |
| `42725` | `AmbiguousFunction` | `ProgrammingError` |
| `42803` | `GroupingError` | `ProgrammingError` |
| `42804` | `DatatypeMismatch` | `ProgrammingError` |
| `42809` | `WrongObjectType` | `ProgrammingError` |
| `42830` | `InvalidForeignKey` | `ProgrammingError` |
| `42846` | `CannotCoerce` | `ProgrammingError` |
| `42883` | `UndefinedFunction` | `ProgrammingError` |
| `428C9` | `GeneratedAlways` | `ProgrammingError` |
| `42939` | `ReservedName` | `ProgrammingError` |
| `42P01` | `UndefinedTable` | `ProgrammingError` |
| `42P02` | `UndefinedParameter` | `ProgrammingError` |
| `42P03` | `DuplicateCursor` | `ProgrammingError` |
| `42P04` | `DuplicateDatabase` | `ProgrammingError` |
| `42P05` | `DuplicatePreparedStatement` | `ProgrammingError` |
| `42P06` | `DuplicateSchema` | `ProgrammingError` |
| `42P07` | `DuplicateTable` | `ProgrammingError` |
| `42P08` | `AmbiguousParameter` | `ProgrammingError` |
| `42P09` | `AmbiguousAlias` | `ProgrammingError` |
| `42P10` | `InvalidColumnReference` | `ProgrammingError` |
| `42P11` | `InvalidCursorDefinition` | `ProgrammingError` |
| `42P12` | `InvalidDatabaseDefinition` | `ProgrammingError` |
| `42P13` | `InvalidFunctionDefinition` | `ProgrammingError` |
| `42P14` | `InvalidPreparedStatementDefinition` | `ProgrammingError` |
| `42P15` | `InvalidSchemaDefinition` | `ProgrammingError` |
| `42P16` | `InvalidTableDefinition` | `ProgrammingError` |
| `42P17` | `InvalidObjectDefinition` | `ProgrammingError` |
| `42P18` | `IndeterminateDatatype` | `ProgrammingError` |
| `42P19` | `InvalidRecursion` | `ProgrammingError` |
| `42P20` | `WindowingError` | `ProgrammingError` |
| `42P21` | `CollationMismatch` | `ProgrammingError` |
| `42P22` | `IndeterminateCollation` | `ProgrammingError` |
| **Class 44** - WITH CHECK OPTION 위반 | | |
| `44000` | `WithCheckOptionViolation` | `ProgrammingError` |
| **Class 53** - 자원 부족 | | |
| `53000` | `InsufficientResources` | `OperationalError` |
| `53100` | `DiskFull` | `OperationalError` |
| `53200` | `OutOfMemory` | `OperationalError` |
| `53300` | `TooManyConnections` | `OperationalError` |
| `53400` | `ConfigurationLimitExceeded` | `OperationalError` |
| **Class 54** - 프로그램 한계 초과 | | |
| `54000` | `ProgramLimitExceeded` | `OperationalError` |
| `54001` | `StatementTooComplex` | `OperationalError` |
| `54011` | `TooManyColumns` | `OperationalError` |
| `54023` | `TooManyArguments` | `OperationalError` |
| **Class 55** - 객체가 전제 조건 상태에 있지 않음 | | |
| `55000` | `ObjectNotInPrerequisiteState` | `OperationalError` |
| `55006` | `ObjectInUse` | `OperationalError` |
| `55P02` | `CantChangeRuntimeParam` | `OperationalError` |
| `55P03` | `LockNotAvailable` | `OperationalError` |
| `55P04` | `UnsafeNewEnumValueUsage` | `OperationalError` |
| **Class 57** - 운영자 개입 | | |
| `57000` | `OperatorIntervention` | `OperationalError` |
| `57014` | `QueryCanceled` | `OperationalError` |
| `57P01` | `AdminShutdown` | `OperationalError` |
| `57P02` | `CrashShutdown` | `OperationalError` |
| `57P03` | `CannotConnectNow` | `OperationalError` |
| `57P04` | `DatabaseDropped` | `OperationalError` |
| `57P05` | `IdleSessionTimeout` | `OperationalError` |
| **Class 58** - 시스템 오류(PostgreSQL 자체의 외부에서 일어난 오류) | | |
| `58000` | `SystemError` | `OperationalError` |
| `58030` | `IoError` | `OperationalError` |
| `58P01` | `UndefinedFile` | `OperationalError` |
| `58P02` | `DuplicateFile` | `OperationalError` |
| `58P03` | `FileNameTooLong` | `OperationalError` |
| **Class 72** - 스냅샷 실패 | | |
| `72000` | `SnapshotTooOld` | `DatabaseError` |
| **Class F0** - 설정 파일 오류 | | |
| `F0000` | `ConfigFileError` | `OperationalError` |
| `F0001` | `LockFileExists` | `OperationalError` |
| **Class HV** - 외부 데이터 래퍼 오류(SQL/MED) | | |
| `HV000` | `FdwError` | `OperationalError` |
| `HV001` | `FdwOutOfMemory` | `OperationalError` |
| `HV002` | `FdwDynamicParameterValueNeeded` | `OperationalError` |
| `HV004` | `FdwInvalidDataType` | `OperationalError` |
| `HV005` | `FdwColumnNameNotFound` | `OperationalError` |
| `HV006` | `FdwInvalidDataTypeDescriptors` | `OperationalError` |
| `HV007` | `FdwInvalidColumnName` | `OperationalError` |
| `HV008` | `FdwInvalidColumnNumber` | `OperationalError` |
| `HV009` | `FdwInvalidUseOfNullPointer` | `OperationalError` |
| `HV00A` | `FdwInvalidStringFormat` | `OperationalError` |
| `HV00B` | `FdwInvalidHandle` | `OperationalError` |
| `HV00C` | `FdwInvalidOptionIndex` | `OperationalError` |
| `HV00D` | `FdwInvalidOptionName` | `OperationalError` |
| `HV00J` | `FdwOptionNameNotFound` | `OperationalError` |
| `HV00K` | `FdwReplyHandle` | `OperationalError` |
| `HV00L` | `FdwUnableToCreateExecution` | `OperationalError` |
| `HV00M` | `FdwUnableToCreateReply` | `OperationalError` |
| `HV00N` | `FdwUnableToEstablishConnection` | `OperationalError` |
| `HV00P` | `FdwNoSchemas` | `OperationalError` |
| `HV00Q` | `FdwSchemaNotFound` | `OperationalError` |
| `HV00R` | `FdwTableNotFound` | `OperationalError` |
| `HV010` | `FdwFunctionSequenceError` | `OperationalError` |
| `HV014` | `FdwTooManyHandles` | `OperationalError` |
| `HV021` | `FdwInconsistentDescriptorInformation` | `OperationalError` |
| `HV024` | `FdwInvalidAttributeValue` | `OperationalError` |
| `HV090` | `FdwInvalidStringLengthOrBufferLength` | `OperationalError` |
| `HV091` | `FdwInvalidDescriptorFieldIdentifier` | `OperationalError` |
| **Class P0** - PL/pgSQL 오류 | | |
| `P0000` | `PlpgsqlError` | `ProgrammingError` |
| `P0001` | `RaiseException` | `ProgrammingError` |
| `P0002` | `NoDataFound` | `ProgrammingError` |
| `P0003` | `TooManyRows` | `ProgrammingError` |
| `P0004` | `AssertFailure` | `ProgrammingError` |
| **Class XX** - 내부 오류 | | |
| `XX000` | `InternalError_` | `InternalError` |
| `XX001` | `DataCorrupted` | `InternalError` |
| `XX002` | `IndexCorrupted` | `InternalError` |

버전 3.1.4에 추가: PostgreSQL 15에서 도입된 예외 `SqlJsonItemCannotBeCastToTargetType`.

버전 3.2.3에 추가: PostgreSQL 17에서 도입된 예외 `TransactionTimeout`.

버전 3.2.10에 추가: PostgreSQL 18에서 도입된 예외 `InvalidArgumentForXquery`, `FileNameTooLong`.

버전 3.3.10에 추가: PostgreSQL 19에서 도입된 예외 `DatumVersionMismatch`.
