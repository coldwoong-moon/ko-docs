<!-- 원문: https://docs.sqlalchemy.org/en/21/core/internals.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Core 내부

일부 주요 내부 구성 요소를 여기에 나열합니다.

| 객체 이름 | 설명 |
| --- | --- |
| [AdaptedConnection](#sqlalchemy.engine.AdaptedConnection) | DBAPI 프로토콜을 지원하기 위한 조정된 연결 객체의 인터페이스입니다. |
| [BindTyping](#sqlalchemy.engine.BindTyping) | 문의 바인딩된 매개변수에 대한 타입 정보를 데이터베이스 드라이버에 전달하는 여러 방법을 정의합니다. |
| [Compiled](#sqlalchemy.engine.Compiled) | 컴파일된 SQL 또는 DDL 표현식을 나타냅니다. |
| [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection) | [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 연결을 나타내는 프로토콜입니다. |
| [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor) | [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 커서를 나타내는 프로토콜입니다. |
| [DBAPIType](#sqlalchemy.engine.interfaces.DBAPIType) | [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 타입을 나타내는 프로토콜입니다. |
| [DDLCompiler](#sqlalchemy.sql.compiler.DDLCompiler) |  |
| [DefaultDialect](#sqlalchemy.engine.default.DefaultDialect) | Dialect의 기본 구현 |
| [DefaultExecutionContext](#sqlalchemy.engine.default.DefaultExecutionContext) |  |
| [Dialect](#sqlalchemy.engine.Dialect) | 특정 데이터베이스와 DB-API 조합의 동작을 정의합니다. |
| [ExecutionContext](#sqlalchemy.engine.ExecutionContext) | 단일 실행에 대응하는, Dialect를 위한 메신저 객체입니다. |
| [ExpandedState](#sqlalchemy.sql.compiler.ExpandedState) | 문의 “확장” 및 “컴파일 후” 바인딩된 매개변수를 생성할 때 사용할 상태를 나타냅니다. |
| [GenericTypeCompiler](#sqlalchemy.sql.compiler.GenericTypeCompiler) |  |
| [Identified](#sqlalchemy.log.Identified) |  |
| [IdentifierPreparer](#sqlalchemy.sql.compiler.IdentifierPreparer) | 옵션을 기반으로 식별자의 따옴표 처리와 대소문자 변환을 처리합니다. |
| [SQLCompiler](#sqlalchemy.sql.compiler.SQLCompiler) | [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 기본 구현입니다. |
| [StrSQLCompiler](#sqlalchemy.sql.compiler.StrSQLCompiler) | 소수의 비표준 SQL 기능을 문자열 값으로 렌더링할 수 있게 하는 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 서브클래스입니다. |

***class* sqlalchemy.engine.BindTyping**
  *상속 원본*: `enum.Enum`

  문의 바인딩된 매개변수에 대한 타입 정보를 데이터베이스 드라이버에 전달하는 여러 방법을 정의합니다.

  버전 2.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [NONE](#sqlalchemy.engine.BindTyping.NONE) | 데이터베이스 드라이버에 타입 정보를 전달하기 위한 단계를 취하지 않습니다. |
  | [RENDER_CASTS](#sqlalchemy.engine.BindTyping.RENDER_CASTS) | SQL 문자열에 캐스트 또는 기타 지시자를 렌더링합니다. |
  | [SETINPUTSIZES](#sqlalchemy.engine.BindTyping.SETINPUTSIZES) | pep-249 setinputsizes 메서드를 사용합니다. |

  ***attribute* [`sqlalchemy.engine.BindTyping.`](#sqlalchemy.engine.BindTyping)NONE *= 1***
    데이터베이스 드라이버에 타입 정보를 전달하기 위한 단계를 취하지 않습니다.

    이는 SQLite, MySQL / MariaDB, SQL Server와 같은 데이터베이스의 기본 동작입니다.

  ***attribute* [`sqlalchemy.engine.BindTyping.`](#sqlalchemy.engine.BindTyping)RENDER_CASTS *= 3***
    SQL 문자열에 캐스트 또는 기타 지시자를 렌더링합니다.

    이 방법은 asyncpg, pg8000, psycopg, psycopg2를 포함한 모든 PostgreSQL 방언에 사용됩니다. 이를 구현하는 방언은 SQL 문에서 어떤 종류의 데이터 타입을 명시적으로 캐스트하고 어떤 것을 캐스트하지 않을지 선택할 수 있습니다.

    RENDER_CASTS를 사용하면 컴파일러는 방언 수준 타입이 [`TypeEngine.render_bind_cast`](type_api.md#sqlalchemy.types.TypeEngine.render_bind_cast "sqlalchemy.types.TypeEngine.render_bind_cast") 어트리뷰트를 설정하는 각 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체의 렌더링된 문자열 표현에 대해 `SQLCompiler.render_bind_cast()` 메서드를 호출합니다.

    `SQLCompiler.render_bind_cast()`는 `InsertmanyvaluesSentinelOpts.USE_INSERT_FROM_SELECT`와 `InsertmanyvaluesSentinelOpts.RENDER_SELECT_COL_CASTS`가 모두 설정된 경우 “insertmanyvalues” 쿼리의 한 형태에서 캐스트를 렌더링하는 데도 사용됩니다. 이때 캐스트는 중간 열에 적용됩니다. 예를 들면 “INSERT INTO t (a, b, c) SELECT p0::TYP, p1::TYP, p2::TYP “ “FROM (VALUES (?, ?), (?, ?), …)”와 같습니다.

    버전 2.0.10에 추가: - `SQLCompiler.render_bind_cast()` is now
    used within some elements of the “insertmanyvalues” implementation.

  ***attribute* [`sqlalchemy.engine.BindTyping.`](#sqlalchemy.engine.BindTyping)SETINPUTSIZES *= 2***
    pep-249 setinputsizes 메서드를 사용합니다.

    이는 이 메서드를 지원하는 DBAPI 중 SQLAlchemy 방언에 해당 방언에 적절한 기반이 설정된 것에만 구현됩니다. 현재 방언에는 python-oracledb, cx_Oracle과 pyodbc를 사용하는 SQL Server에 대한 선택적 지원이 포함됩니다.

    setinputsizes를 사용할 때 방언에는 포함/제외 목록을 사용하여 특정 데이터 타입에만 이 메서드를 사용하는 수단도 있습니다.

    SETINPUTSIZES를 사용하면 바인딩된 매개변수가 있는 실행되는 각 문에 대해 [`Dialect.do_set_input_sizes()`](#sqlalchemy.engine.Dialect.do_set_input_sizes "sqlalchemy.engine.Dialect.do_set_input_sizes") 메서드가 호출됩니다.

***class* sqlalchemy.engine.Compiled**
  컴파일된 SQL 또는 DDL 표현식을 나타냅니다.

  `Compiled` 객체의 `__str__` 메서드는 문의 실제 텍스트를 생성해야 합니다. `Compiled` 객체는 기반 데이터베이스 방언에 특정하며, 특정 바인드 매개변수 집합 안에서 참조되는 열에 특정할 수도 있고 아닐 수도 있습니다. `Compiled` 객체가 해당 바인드 매개변수의 값을 기본값으로 참조할 수는 있지만, 어떤 경우에도 바인드 매개변수의 실제 값에 의존해서는 안 됩니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.engine.Compiled.__init__)() | 새 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성합니다. |
  | [cache_key](#sqlalchemy.engine.Compiled.cache_key) | 이 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 전에 생성된 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")입니다. |
  | [compile_state](#sqlalchemy.engine.Compiled.compile_state) | 컴파일러가 사용하는 추가 상태를 유지하는 선택적 `CompileState` 객체입니다. |
  | [construct_params](#sqlalchemy.engine.Compiled.construct_params)() | 이 컴파일된 객체의 바인드 매개변수를 반환합니다. |
  | [dml_compile_state](#sqlalchemy.engine.Compiled.dml_compile_state) | .isinsert, .isupdate 또는 .isdelete가 할당되는 것과 같은 시점에 할당되는 선택적 `CompileState`입니다. |
  | [execution_options](#sqlalchemy.engine.Compiled.execution_options) | 문에서 전파된 실행 옵션입니다. 일부 경우 문의 하위 요소가 이를 수정할 수 있습니다. |
  | [params](#sqlalchemy.engine.Compiled.params) | 이 컴파일된 객체의 바인드 매개변수를 반환합니다. |
  | [sql_compiler](#sqlalchemy.engine.Compiled.sql_compiler) | SQL 표현식을 처리할 수 있는 Compiled를 반환합니다. |
  | [state](#sqlalchemy.engine.Compiled.state) | 컴파일러 상태의 설명 |
  | [statement](#sqlalchemy.engine.Compiled.statement) | 컴파일할 문입니다. |
  | [string](#sqlalchemy.engine.Compiled.string) | `statement`의 문자열 표현 |

  ***method* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)__init__(*dialect: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *statement: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None*, *schema_translate_map: SchemaTranslateMapType | None = None*, *render_schema_translate: bool = False*, *compile_kwargs: Mapping[str, Any] = {}*)**
    새 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성합니다.

    **매개변수:**
      - **dialect** – 컴파일 대상 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.
      - **statement** – 컴파일할 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")입니다.
      - **schema_translate_map** –

        결과 SQL을 구성할 때 변환할 스키마 이름의 딕셔너리

        더 보기

        [스키마 이름 변환](connections.md#schema-translating)
      - **compile_kwargs** – `Compiled.process()`의 초기 호출에 전달될 추가 kwargs입니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)cache_key*: [CacheKey](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") | None* *= None***
    이 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 전에 생성된 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")입니다.

    이는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 인스턴스가 처음 캐시될 때 생성된 원래 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 인스턴스에 접근해야 하는 루틴에 사용됩니다. 일반적으로 원래의 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체 리스트를 각 호출에서 생성되는 문별 리스트와 조정하기 위한 것입니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)compile_state*: CompileState | None* *= None***
    컴파일러가 사용하는 추가 상태를 유지하는 선택적 `CompileState` 객체입니다.

    [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete"), [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 같은 주요 실행 가능 객체는 객체에 관한 추가 정보를 계산하기 위해 컴파일될 때 이 상태를 생성합니다. 실행될 최상위 객체의 경우 이 상태를 여기에 저장할 수 있으며, 결과 집합 처리에도 적용될 수 있습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)construct_params(*params: _CoreSingleExecuteParams | None = None*, *extracted_parameters: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]] | None = None*, *escape_names: bool = True*) → _MutableCoreSingleExecuteParams | None**
    이 컴파일된 객체의 바인드 매개변수를 반환합니다.

    **매개변수:**
      **params** – 문에 컴파일된 바인드 값을 재정의할 값을 가진 문자열/객체 쌍의 딕셔너리입니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)dml_compile_state*: CompileState | None* *= None***
    .isinsert, .isupdate 또는 .isdelete가 할당되는 것과 같은 시점에 할당되는 선택적 `CompileState`입니다.

    이는 `ORMFromStatementCompileState` 객체와 같은 경우를 제외하면 일반적으로 .compile_state와 같은 객체입니다.

    버전 1.4.40에 추가.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)execution_options*: _ExecuteOptions* *= {}***
    문에서 전파된 실행 옵션입니다. 일부 경우 문의 하위 요소가 이를 수정할 수 있습니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)params**
    이 컴파일된 객체의 바인드 매개변수를 반환합니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)sql_compiler**
    SQL 표현식을 처리할 수 있는 Compiled를 반환합니다.

    이 컴파일러가 그러한 것이면 단순히 ‘self’를 반환할 가능성이 높습니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)state*: CompilerState***
    컴파일러 상태의 설명

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)statement*: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None* *= None***
    컴파일할 문입니다.

  ***attribute* [`sqlalchemy.engine.Compiled.`](#sqlalchemy.engine.Compiled)string*: str* *= ''***
    `statement`의 문자열 표현

***class* sqlalchemy.engine.interfaces.DBAPIConnection**
  *상속 원본*: `typing.Protocol`

  [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 연결을 나타내는 프로토콜입니다.

  버전 2.0에 추가.

  더 보기

  [Connection 객체](https://www.python.org/dev/peps/pep-0249/#connection-objects) - [**PEP 249**](https://peps.python.org/pep-0249/)

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.engine.interfaces.DBAPIConnection.close)() |  |
  | [commit](#sqlalchemy.engine.interfaces.DBAPIConnection.commit)() |  |
  | [cursor](#sqlalchemy.engine.interfaces.DBAPIConnection.cursor)() |  |
  | [rollback](#sqlalchemy.engine.interfaces.DBAPIConnection.rollback)() |  |

  ***method* [`sqlalchemy.engine.interfaces.DBAPIConnection.`](#sqlalchemy.engine.interfaces.DBAPIConnection)close() → None**

  ***method* [`sqlalchemy.engine.interfaces.DBAPIConnection.`](#sqlalchemy.engine.interfaces.DBAPIConnection)commit() → None**

  ***method* [`sqlalchemy.engine.interfaces.DBAPIConnection.`](#sqlalchemy.engine.interfaces.DBAPIConnection)cursor(args: Any*, *kwargs: Any*) → [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")**

  ***method* [`sqlalchemy.engine.interfaces.DBAPIConnection.`](#sqlalchemy.engine.interfaces.DBAPIConnection)rollback() → None**

***class* sqlalchemy.engine.interfaces.DBAPICursor**
  *상속 원본*: `typing.Protocol`

  [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 커서를 나타내는 프로토콜입니다.

  버전 2.0에 추가.

  더 보기

  [Cursor 객체](https://www.python.org/dev/peps/pep-0249/#cursor-objects) - [**PEP 249**](https://peps.python.org/pep-0249/)

  | Member Name | 설명 |
  | --- | --- |
  | [arraysize](#sqlalchemy.engine.interfaces.DBAPICursor.arraysize) |  |
  | [callproc](#sqlalchemy.engine.interfaces.DBAPICursor.callproc)() |  |
  | [close](#sqlalchemy.engine.interfaces.DBAPICursor.close)() |  |
  | [description](#sqlalchemy.engine.interfaces.DBAPICursor.description) | Cursor의 description 어트리뷰트입니다. |
  | [execute](#sqlalchemy.engine.interfaces.DBAPICursor.execute)() |  |
  | [executemany](#sqlalchemy.engine.interfaces.DBAPICursor.executemany)() |  |
  | [fetchall](#sqlalchemy.engine.interfaces.DBAPICursor.fetchall)() |  |
  | [fetchmany](#sqlalchemy.engine.interfaces.DBAPICursor.fetchmany)() |  |
  | [fetchone](#sqlalchemy.engine.interfaces.DBAPICursor.fetchone)() |  |
  | [lastrowid](#sqlalchemy.engine.interfaces.DBAPICursor.lastrowid) |  |
  | [nextset](#sqlalchemy.engine.interfaces.DBAPICursor.nextset)() |  |
  | [rowcount](#sqlalchemy.engine.interfaces.DBAPICursor.rowcount) |  |
  | [setinputsizes](#sqlalchemy.engine.interfaces.DBAPICursor.setinputsizes)() |  |
  | [setoutputsize](#sqlalchemy.engine.interfaces.DBAPICursor.setoutputsize)() |  |

  ***attribute* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)arraysize*: int***

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)callproc(*procname: str*, *parameters: Sequence[Any] = Ellipsis*) → Any**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)close() → None**

  ***attribute* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)description**
    Cursor의 description 어트리뷰트입니다.

    더 보기

    [cursor.description](https://www.python.org/dev/peps/pep-0249/#description) - [**PEP 249**](https://peps.python.org/pep-0249/)

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)execute(*operation: Any*, *parameters: Sequence[Any] | Mapping[str, Any] | None = None*) → Any**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)executemany(*operation: Any*, *parameters: Sequence[Sequence[Any]] | Sequence[Mapping[str, Any]]*) → Any**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)fetchall() → Sequence[Any]**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)fetchmany(*size: int = Ellipsis*) → Sequence[Any]**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)fetchone() → Any | None**

  ***attribute* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)lastrowid*: int***

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)nextset() → bool | None**

  ***attribute* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)rowcount**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)setinputsizes(*sizes: Sequence[Any]*) → None**

  ***method* [`sqlalchemy.engine.interfaces.DBAPICursor.`](#sqlalchemy.engine.interfaces.DBAPICursor)setoutputsize(*size: Any*, *column: Any*) → None**

***class* sqlalchemy.engine.interfaces.DBAPIType**
  *상속 원본*: `typing.Protocol`

  [**PEP 249**](https://peps.python.org/pep-0249/) 데이터베이스 타입을 나타내는 프로토콜입니다.

  버전 2.0에 추가.

  더 보기

  [Type 객체](https://www.python.org/dev/peps/pep-0249/#type-objects) - [**PEP 249**](https://peps.python.org/pep-0249/)

***class* sqlalchemy.sql.compiler.DDLCompiler**
  *상속 원본*: [`sqlalchemy.sql.compiler.Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.compiler.DDLCompiler.__init__)() | 새 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled") 객체를 생성합니다. |
  | [cache_key](#sqlalchemy.sql.compiler.DDLCompiler.cache_key) | 이 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled") 객체를 생성하기 전에 생성된 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")입니다. |
  | [compile_state](#sqlalchemy.sql.compiler.DDLCompiler.compile_state) | 컴파일러가 사용하는 추가 상태를 유지하는 선택적 `CompileState` 객체입니다. |
  | [construct_params](#sqlalchemy.sql.compiler.DDLCompiler.construct_params)() | 이 컴파일된 객체의 바인드 매개변수를 반환합니다. |
  | [define_constraint_remote_table](#sqlalchemy.sql.compiler.DDLCompiler.define_constraint_remote_table)() | CREATE CONSTRAINT 절의 원격 테이블 절 서식을 지정합니다. |
  | [dml_compile_state](#sqlalchemy.sql.compiler.DDLCompiler.dml_compile_state) | .isinsert, .isupdate 또는 .isdelete가 할당되는 것과 같은 시점에 할당되는 선택적 `CompileState`입니다. |
  | [execution_options](#sqlalchemy.sql.compiler.DDLCompiler.execution_options) | 문에서 전파된 실행 옵션입니다. 일부 경우 문의 하위 요소가 이를 수정할 수 있습니다. |
  | [params](#sqlalchemy.sql.compiler.DDLCompiler.params) | 이 컴파일된 객체의 바인드 매개변수를 반환합니다. |
  | [sql_compiler](#sqlalchemy.sql.compiler.DDLCompiler.sql_compiler) |  |
  | [state](#sqlalchemy.sql.compiler.DDLCompiler.state) | 컴파일러 상태의 설명 |
  | [statement](#sqlalchemy.sql.compiler.DDLCompiler.statement) | 컴파일할 문입니다. |
  | [string](#sqlalchemy.sql.compiler.DDLCompiler.string) | `statement`의 문자열 표현 |

  ***method* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)__init__(*dialect: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *statement: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None*, *schema_translate_map: SchemaTranslateMapType | None = None*, *render_schema_translate: bool = False*, *compile_kwargs: Mapping[str, Any] = {}*)**
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `sqlalchemy.sql.compiler.Compiled.__init__` 메서드

    새 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled") 객체를 생성합니다.

    **매개변수:**
      - **dialect** – 컴파일 대상 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.
      - **statement** – 컴파일할 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")입니다.
      - **schema_translate_map** –

        결과 SQL을 구성할 때 변환할 스키마 이름의 딕셔너리

        더 보기

        [스키마 이름 변환](connections.md#schema-translating)
      - **compile_kwargs** – `Compiled.process()`의 초기 호출에 전달될 추가 kwargs입니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)cache_key*: [CacheKey](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") | None* *= None***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.cache_key` 어트리뷰트

    이 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled") 객체를 생성하기 전에 생성된 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey")입니다.

    이는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled") 인스턴스가 처음 캐시될 때 생성된 원래 [`CacheKey`](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 인스턴스에 접근해야 하는 루틴에 사용됩니다. 일반적으로 원래의 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체 리스트를 각 호출에서 생성되는 문별 리스트와 조정하기 위한 것입니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)compile_state*: CompileState | None* *= None***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.compile_state` 어트리뷰트

    컴파일러가 사용하는 추가 상태를 유지하는 선택적 `CompileState` 객체입니다.

    [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete"), [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 같은 주요 실행 가능 객체는 객체에 관한 추가 정보를 계산하기 위해 컴파일될 때 이 상태를 생성합니다. 실행될 최상위 객체의 경우 이 상태를 여기에 저장할 수 있으며, 결과 집합 처리에도 적용될 수 있습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)construct_params(*params: _CoreSingleExecuteParams | None = None*, *extracted_parameters: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]] | None = None*, *escape_names: bool = True*) → _MutableCoreSingleExecuteParams | None**
    이 컴파일된 객체의 바인드 매개변수를 반환합니다.

    **매개변수:**
      **params** – 문에 컴파일된 바인드 값을 재정의할 값을 가진 문자열/객체 쌍의 딕셔너리입니다.

  ***method* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)define_constraint_remote_table(*constraint*, *table*, *preparer*)**
    CREATE CONSTRAINT 절의 원격 테이블 절 서식을 지정합니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)dml_compile_state*: CompileState | None* *= None***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.dml_compile_state` 어트리뷰트

    .isinsert, .isupdate 또는 .isdelete가 할당되는 것과 같은 시점에 할당되는 선택적 `CompileState`입니다.

    이는 `ORMFromStatementCompileState` 객체와 같은 경우를 제외하면 일반적으로 .compile_state와 같은 객체입니다.

    버전 1.4.40에 추가.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)execution_options*: _ExecuteOptions* *= {}***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.execution_options` 어트리뷰트

    문에서 전파된 실행 옵션입니다. 일부 경우 문의 하위 요소가 이를 수정할 수 있습니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)params**
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.params` 어트리뷰트

    이 컴파일된 객체의 바인드 매개변수를 반환합니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)sql_compiler**

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)state*: CompilerState***
    컴파일러 상태의 설명

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)statement*: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None* *= None***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.statement` 어트리뷰트

    컴파일할 문입니다.

  ***attribute* [`sqlalchemy.sql.compiler.DDLCompiler.`](#sqlalchemy.sql.compiler.DDLCompiler)string*: str* *= ''***
    *상속 원본*: [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 `Compiled.string` 어트리뷰트

    `statement`의 문자열 표현

***class* sqlalchemy.engine.default.DefaultDialect**
  *상속 원본*: [`sqlalchemy.engine.interfaces.Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")

  Dialect의 기본 구현

  | Member Name | 설명 |
  | --- | --- |
  | [aggregate_order_by_style](#sqlalchemy.engine.default.DefaultDialect.aggregate_order_by_style) | 임의의 집계 함수에 대해 지원되는 ORDER BY 스타일 |
  | [bind_typing](#sqlalchemy.engine.default.DefaultDialect.bind_typing) | 바인딩된 매개변수의 타입 정보를 데이터베이스 및/또는 드라이버에 전달하는 수단을 정의합니다. |
  | [colspecs](#sqlalchemy.engine.default.DefaultDialect.colspecs) | sqlalchemy.types의 TypeEngine 클래스에서 방언 클래스에 특정한 서브클래스로 매핑된 딕셔너리입니다. 이 딕셔너리는 클래스 수준 전용이며 방언 인스턴스 자체에서 접근하지 않습니다. |
  | [connect](#sqlalchemy.engine.default.DefaultDialect.connect)() | 이 방언의 DBAPI를 사용하여 연결을 설정합니다. |
  | [construct_arguments](#sqlalchemy.engine.default.DefaultDialect.construct_arguments) | 다양한 SQLAlchemy 구성 요소, 일반적으로 스키마 항목에 대한 선택적 인수 지정자 집합입니다. |
  | [create_connect_args](#sqlalchemy.engine.default.DefaultDialect.create_connect_args)() | DB-API와 호환되는 연결 인수를 만듭니다. |
  | [create_xid](#sqlalchemy.engine.default.DefaultDialect.create_xid)() | 임의의 2단계 트랜잭션 ID를 생성합니다. |
  | [cte_follows_insert](#sqlalchemy.engine.default.DefaultDialect.cte_follows_insert) | 대상 데이터베이스는 INSERT 문이 있는 CTE가 주어지면 CTE가 INSERT 아래에 있어야 합니다 |
  | [dbapi](#sqlalchemy.engine.default.DefaultDialect.dbapi) | DBAPI 모듈 객체 자체에 대한 참조입니다. |
  | [dbapi_exception_translation_map](#sqlalchemy.engine.default.DefaultDialect.dbapi_exception_translation_map) | pep-249 예외의 이름(“IntegrityError”, “OperationalError” 등)을 값으로, 대체 클래스 이름을 키로 포함하는 이름의 딕셔너리이며, DBAPI에 참조되는 이름과 다른 이름의 예외 클래스가 있는 경우(예: IntegrityError = MyException)를 지원하기 위한 것입니다. 대부분의 경우 이 딕셔너리는 비어 있습니다. |
  | [dbapi_version](#sqlalchemy.engine.default.DefaultDialect.dbapi_version) |  |
  | [ddl_compiler](#sqlalchemy.engine.default.DefaultDialect.ddl_compiler) | [`DDLCompiler`](#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")의 별칭 |
  | [default_isolation_level](#sqlalchemy.engine.default.DefaultDialect.default_isolation_level) | 새 연결에 암묵적으로 존재하는 격리 수준 |
  | [default_metavalue_token](#sqlalchemy.engine.default.DefaultDialect.default_metavalue_token) | INSERT… VALUES (DEFAULT) 구문에서 괄호 안에 넣을 토큰입니다. |
  | [default_schema_name](#sqlalchemy.engine.default.DefaultDialect.default_schema_name) | 기본 스키마의 이름입니다. 이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다. |
  | [default_sequence_base](#sqlalchemy.engine.default.DefaultDialect.default_sequence_base) | CREATE SEQUENCE DDL 문의 “START WITH” 부분으로 렌더링될 기본값입니다. |
  | [delete_executemany_returning](#sqlalchemy.engine.default.DefaultDialect.delete_executemany_returning) | 방언이 executemany와 함께 DELETE..RETURNING을 지원합니다. |
  | [delete_returning](#sqlalchemy.engine.default.DefaultDialect.delete_returning) | 방언이 DELETE와 함께 RETURNING을 지원하는지 여부 |
  | [delete_returning_multifrom](#sqlalchemy.engine.default.DefaultDialect.delete_returning_multifrom) | 방언이 DELETE..FROM과 함께 RETURNING을 지원하는지 여부 |
  | [denormalize_name](#sqlalchemy.engine.default.DefaultDialect.denormalize_name)() | 주어진 이름이 모두 소문자이면 백엔드에 맞게 대소문자를 구분하지 않는 식별자로 변환합니다. |
  | [detect_autocommit_setting](#sqlalchemy.engine.default.DefaultDialect.detect_autocommit_setting)() | DBAPI 연결의 현재 자동 커밋 설정을 감지합니다. |
  | [dialect_injects_custom_json_deserializer](#sqlalchemy.engine.default.DefaultDialect.dialect_injects_custom_json_deserializer) | 대상 방언은 사용자 정의 _json_deserializer가 주어지면, JSON 데이터를 타입이 처리할 문자열로 반환받지 않고 이 핸들러를 연결/커서 수준에서 주입해야 합니다 |
  | [div_is_floordiv](#sqlalchemy.engine.default.DefaultDialect.div_is_floordiv) | 대상 데이터베이스가 / 나눗셈 연산자를 “내림 나눗셈”으로 처리합니다 |
  | [do_begin](#sqlalchemy.engine.default.DefaultDialect.do_begin)() | DB-API 연결이 주어지면 `connection.begin()`의 구현을 제공합니다. |
  | [do_begin_twophase](#sqlalchemy.engine.default.DefaultDialect.do_begin_twophase)() | 주어진 연결에서 2단계 트랜잭션을 시작합니다. |
  | [do_close](#sqlalchemy.engine.default.DefaultDialect.do_close)() | DBAPI 연결이 주어지면 `connection.close()`의 구현을 제공합니다. |
  | [do_commit](#sqlalchemy.engine.default.DefaultDialect.do_commit)() | DB-API 연결이 주어지면 `connection.commit()`의 구현을 제공합니다. |
  | [do_commit_twophase](#sqlalchemy.engine.default.DefaultDialect.do_commit_twophase)() | 주어진 연결에서 2단계 트랜잭션을 커밋합니다. |
  | [do_execute](#sqlalchemy.engine.default.DefaultDialect.do_execute)() | `cursor.execute(statement, parameters)`의 구현을 제공합니다. |
  | [do_execute_no_params](#sqlalchemy.engine.default.DefaultDialect.do_execute_no_params)() | `cursor.execute(statement)`의 구현을 제공합니다. |
  | [do_executemany](#sqlalchemy.engine.default.DefaultDialect.do_executemany)() | `cursor.executemany(statement, parameters)`의 구현을 제공합니다. |
  | [do_ping](#sqlalchemy.engine.default.DefaultDialect.do_ping)() | DBAPI 연결에 ping을 보내고 연결을 사용할 수 있으면 True를 반환합니다. |
  | [do_prepare_twophase](#sqlalchemy.engine.default.DefaultDialect.do_prepare_twophase)() | 주어진 연결에서 2단계 트랜잭션을 준비합니다. |
  | [do_recover_twophase](#sqlalchemy.engine.default.DefaultDialect.do_recover_twophase)() | 주어진 연결에서 커밋되지 않은 준비된 2단계 트랜잭션 식별자 리스트를 복구합니다. |
  | [do_release_savepoint](#sqlalchemy.engine.default.DefaultDialect.do_release_savepoint)() | 연결에서 이름이 있는 세이브포인트를 해제합니다. |
  | [do_rollback](#sqlalchemy.engine.default.DefaultDialect.do_rollback)() | DB-API 연결이 주어지면 `connection.rollback()`의 구현을 제공합니다. |
  | [do_rollback_to_savepoint](#sqlalchemy.engine.default.DefaultDialect.do_rollback_to_savepoint)() | 연결을 이름이 있는 세이브포인트로 롤백합니다. |
  | [do_rollback_twophase](#sqlalchemy.engine.default.DefaultDialect.do_rollback_twophase)() | 주어진 연결에서 2단계 트랜잭션을 롤백합니다. |
  | [do_savepoint](#sqlalchemy.engine.default.DefaultDialect.do_savepoint)() | 주어진 이름으로 세이브포인트를 생성합니다. |
  | [do_set_input_sizes](#sqlalchemy.engine.default.DefaultDialect.do_set_input_sizes)() | 적절한 인수와 함께 cursor.setinputsizes() 메서드를 호출합니다 |
  | [do_terminate](#sqlalchemy.engine.default.DefaultDialect.do_terminate)() | DBAPI 연결이 주어지면 가능한 한 블로킹하지 않으려고 하는 `connection.close()`의 구현을 제공합니다. |
  | [driver](#sqlalchemy.engine.default.DefaultDialect.driver) | 방언의 DBAPI를 식별하는 이름 |
  | [engine_config_types](#sqlalchemy.engine.default.DefaultDialect.engine_config_types) | 엔진 구성에 있을 수 있는 문자열 키를 타입 변환 함수에 연결한 매핑입니다. |
  | [engine_created](#sqlalchemy.engine.default.DefaultDialect.engine_created)() | 최종 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환하기 전에 호출되는 편의 훅입니다. |
  | [exclude_set_input_sizes](#sqlalchemy.engine.default.DefaultDialect.exclude_set_input_sizes) | 자동 cursor.setinputsizes() 호출에서 제외해야 하는 DBAPI 타입 객체의 집합입니다. |
  | [execute_sequence_format](#sqlalchemy.engine.default.DefaultDialect.execute_sequence_format) | `tuple`의 별칭 |
  | [execution_ctx_cls](#sqlalchemy.engine.default.DefaultDialect.execution_ctx_cls) | [`DefaultExecutionContext`](#sqlalchemy.engine.default.DefaultExecutionContext "sqlalchemy.engine.default.DefaultExecutionContext")의 별칭 |
  | [favor_returning_over_lastrowid](#sqlalchemy.engine.default.DefaultDialect.favor_returning_over_lastrowid) | lastrowid와 RETURNING 삽입 전략을 모두 지원하는 백엔드에서, 단순한 단일 정수 기본 키 삽입에 RETURNING을 우선 사용합니다. |
  | [full_returning](#sqlalchemy.engine.default.DefaultDialect.full_returning) |  |
  | [get_async_dialect_cls](#sqlalchemy.engine.default.DefaultDialect.get_async_dialect_cls)() | URL이 주어지면 비동기 엔진이 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다. |
  | [get_check_constraints](#sqlalchemy.engine.default.DefaultDialect.get_check_constraints)() | `table_name`의 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_columns](#sqlalchemy.engine.default.DefaultDialect.get_columns)() | `table_name`의 열에 관한 정보를 반환합니다. |
  | [get_default_isolation_level](#sqlalchemy.engine.default.DefaultDialect.get_default_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 반환하거나, 조회할 수 없으면 기본 격리 수준을 반환합니다. |
  | [get_dialect_cls](#sqlalchemy.engine.default.DefaultDialect.get_dialect_cls)() | URL이 주어지면 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다. |
  | [get_dialect_pool_class](#sqlalchemy.engine.default.DefaultDialect.get_dialect_pool_class)() | 주어진 URL에 사용할 Pool 클래스를 반환합니다 |
  | [get_driver_connection](#sqlalchemy.engine.default.DefaultDialect.get_driver_connection)() | 외부 드라이버 패키지가 반환한 그대로의 연결 객체를 반환합니다. |
  | [get_foreign_keys](#sqlalchemy.engine.default.DefaultDialect.get_foreign_keys)() | `table_name`의 외래 키에 관한 정보를 반환합니다. |
  | [get_indexes](#sqlalchemy.engine.default.DefaultDialect.get_indexes)() | `table_name`의 인덱스에 관한 정보를 반환합니다. |
  | [get_isolation_level](#sqlalchemy.engine.default.DefaultDialect.get_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 반환합니다. |
  | [get_isolation_level_values](#sqlalchemy.engine.default.DefaultDialect.get_isolation_level_values)() | 이 방언이 받는 문자열 격리 수준 이름의 시퀀스를 반환합니다. |
  | [get_materialized_view_names](#sqlalchemy.engine.default.DefaultDialect.get_materialized_view_names)() | 데이터베이스에서 사용할 수 있는 모든 구체화된 뷰 이름의 리스트를 반환합니다. |
  | [get_multi_check_constraints](#sqlalchemy.engine.default.DefaultDialect.get_multi_check_constraints)() | 주어진 `schema`의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_columns](#sqlalchemy.engine.default.DefaultDialect.get_multi_columns)() | 주어진 `schema`의 모든 테이블에 있는 열에 관한 정보를 반환합니다. |
  | [get_multi_foreign_keys](#sqlalchemy.engine.default.DefaultDialect.get_multi_foreign_keys)() | 주어진 `schema`의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다. |
  | [get_multi_indexes](#sqlalchemy.engine.default.DefaultDialect.get_multi_indexes)() | 주어진 `schema`의 모든 테이블에 있는 인덱스에 관한 정보를 반환합니다. |
  | [get_multi_pk_constraint](#sqlalchemy.engine.default.DefaultDialect.get_multi_pk_constraint)() | 주어진 `schema`의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_table_comment](#sqlalchemy.engine.default.DefaultDialect.get_multi_table_comment)() | 주어진 `schema`의 모든 테이블에 있는 테이블 주석에 관한 정보를 반환합니다. |
  | [get_multi_table_options](#sqlalchemy.engine.default.DefaultDialect.get_multi_table_options)() | 주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_multi_unique_constraints](#sqlalchemy.engine.default.DefaultDialect.get_multi_unique_constraints)() | 주어진 `schema`의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_pk_constraint](#sqlalchemy.engine.default.DefaultDialect.get_pk_constraint)() | table_name의 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_schema_names](#sqlalchemy.engine.default.DefaultDialect.get_schema_names)() | 데이터베이스에서 사용할 수 있는 모든 스키마 이름의 리스트를 반환합니다. |
  | [get_sequence_names](#sqlalchemy.engine.default.DefaultDialect.get_sequence_names)() | 데이터베이스에서 사용할 수 있는 모든 시퀀스 이름의 리스트를 반환합니다. |
  | [get_table_comment](#sqlalchemy.engine.default.DefaultDialect.get_table_comment)() | `table_name`으로 식별되는 테이블의 “주석”을 반환합니다. |
  | [get_table_names](#sqlalchemy.engine.default.DefaultDialect.get_table_names)() | `schema`의 테이블 이름 리스트를 반환합니다. |
  | [get_table_options](#sqlalchemy.engine.default.DefaultDialect.get_table_options)() | `table_name`이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_temp_table_names](#sqlalchemy.engine.default.DefaultDialect.get_temp_table_names)() | 기반 백엔드가 지원하면 주어진 연결의 임시 테이블 이름 리스트를 반환합니다. |
  | [get_temp_view_names](#sqlalchemy.engine.default.DefaultDialect.get_temp_view_names)() | 기반 백엔드가 지원하면 주어진 연결의 임시 뷰 이름 리스트를 반환합니다. |
  | [get_unique_constraints](#sqlalchemy.engine.default.DefaultDialect.get_unique_constraints)() | `table_name`의 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_view_definition](#sqlalchemy.engine.default.DefaultDialect.get_view_definition)() | 일반 또는 구체화된 뷰 정의를 반환합니다. |
  | [get_view_names](#sqlalchemy.engine.default.DefaultDialect.get_view_names)() | 데이터베이스에서 사용할 수 있는, 구체화되지 않은 모든 뷰 이름의 리스트를 반환합니다. |
  | [has_index](#sqlalchemy.engine.default.DefaultDialect.has_index)() | 데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다. |
  | [has_multi_table](#sqlalchemy.engine.default.DefaultDialect.has_multi_table)() | 방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰 리스트가 존재하는지 확인합니다. |
  | [has_schema](#sqlalchemy.engine.default.DefaultDialect.has_schema)() | 데이터베이스에 특정 스키마 이름이 존재하는지 확인합니다. |
  | [has_sequence](#sqlalchemy.engine.default.DefaultDialect.has_sequence)() | 데이터베이스에 특정 시퀀스가 존재하는지 확인합니다. |
  | [has_table](#sqlalchemy.engine.default.DefaultDialect.has_table)() | 방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰가 존재하는지 확인합니다. |
  | [has_terminate](#sqlalchemy.engine.default.DefaultDialect.has_terminate) | 이 방언에 블로킹하거나 await할 필요가 없는 별도의 “terminate” 구현이 있는지 여부입니다. |
  | [identifier_preparer](#sqlalchemy.engine.default.DefaultDialect.identifier_preparer) | 이 요소는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 생성되면 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 인스턴스를 참조합니다. |
  | [import_dbapi](#sqlalchemy.engine.default.DefaultDialect.import_dbapi)() | 이 방언이 사용하는 DBAPI 모듈을 임포트합니다. |
  | [include_set_input_sizes](#sqlalchemy.engine.default.DefaultDialect.include_set_input_sizes) | 자동 cursor.setinputsizes() 호출에 포함해야 하는 DBAPI 타입 객체의 집합입니다. |
  | [initialize](#sqlalchemy.engine.default.DefaultDialect.initialize)() | 연결과 함께 전략에 따라 방언을 생성하는 동안 호출됩니다. |
  | [inline_comments](#sqlalchemy.engine.default.DefaultDialect.inline_comments) | 방언이 Table 또는 Column의 정의와 인라인인 주석 DDL을 지원함을 나타냅니다. False이면 테이블과 열의 주석을 설정하는 데 ALTER를 사용해야 함을 암시합니다. |
  | [insert_executemany_returning](#sqlalchemy.engine.default.DefaultDialect.insert_executemany_returning) | dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다. |
  | [insert_executemany_returning_sort_by_parameter_order](#sqlalchemy.engine.default.DefaultDialect.insert_executemany_returning_sort_by_parameter_order) | [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수를 설정한 상태로 dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다. |
  | [insert_returning](#sqlalchemy.engine.default.DefaultDialect.insert_returning) | 방언이 INSERT와 함께 RETURNING을 지원하는지 여부 |
  | [insertmanyvalues_implicit_sentinel](#sqlalchemy.engine.default.DefaultDialect.insertmanyvalues_implicit_sentinel) | 자동 증가 정수 기본 키를 INSERT된 행의 정렬 기준으로 안정적으로 사용할 수 있는 형태의 대량 INSERT를 데이터베이스가 지원함을 나타내는 옵션입니다. |
  | [insertmanyvalues_max_parameters](#sqlalchemy.engine.default.DefaultDialect.insertmanyvalues_max_parameters) | insertmanyvalues_page_size의 대안이며, 문에 있는 총 매개변수 수를 기반으로 페이지 크기를 추가로 제한합니다. |
  | [insertmanyvalues_page_size](#sqlalchemy.engine.default.DefaultDialect.insertmanyvalues_page_size) | `ExecuteStyle.INSERTMANYVALUES` 실행에서 개별 INSERT..VALUES() 문에 렌더링할 행의 수입니다. |
  | [is_async](#sqlalchemy.engine.default.DefaultDialect.is_async) | 이 방언이 asyncio용인지 여부입니다. |
  | [is_disconnect](#sqlalchemy.engine.default.DefaultDialect.is_disconnect)() | 주어진 DB-API 오류가 유효하지 않은 연결을 나타내면 True를 반환합니다 |
  | [label_length](#sqlalchemy.engine.default.DefaultDialect.label_length) | SQL 레이블에 대한 선택적 사용자 정의 최대 길이 |
  | [load_provisioning](#sqlalchemy.engine.default.DefaultDialect.load_provisioning)() | 이 방언의 provision.py 모듈을 설정합니다. |
  | [loaded_dbapi](#sqlalchemy.engine.default.DefaultDialect.loaded_dbapi) |  |
  | [max_constraint_name_length](#sqlalchemy.engine.default.DefaultDialect.max_constraint_name_length) | `max_identifier_length`와 다른 경우 제약 조건 이름의 최대 길이입니다. |
  | [max_identifier_length](#sqlalchemy.engine.default.DefaultDialect.max_identifier_length) | 식별자 이름의 최대 길이입니다. |
  | [max_index_name_length](#sqlalchemy.engine.default.DefaultDialect.max_index_name_length) | `max_identifier_length`와 다른 경우 인덱스 이름의 최대 길이입니다. |
  | [min_year_for_type](#sqlalchemy.engine.default.DefaultDialect.min_year_for_type)() | 주어진 날짜 또는 날짜/시간 타입에 대해 데이터베이스가 받는 가장 이른 연도를 반환합니다. |
  | [minimum_dbapi_version](#sqlalchemy.engine.default.DefaultDialect.minimum_dbapi_version) | 이 방언이 지원하는 DBAPI의 최소 버전입니다. |
  | [name](#sqlalchemy.engine.default.DefaultDialect.name) | DBAPI에 중립적인 관점에서 방언을 식별하는 이름(예: ‘sqlite’) |
  | [normalize_name](#sqlalchemy.engine.default.DefaultDialect.normalize_name)() | 주어진 이름이 대소문자를 구분하지 않는 것으로 감지되면 소문자로 변환합니다. |
  | [on_connect](#sqlalchemy.engine.default.DefaultDialect.on_connect)() | 새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다. |
  | [on_connect_url](#sqlalchemy.engine.default.DefaultDialect.on_connect_url)() | 새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다. |
  | [paramstyle](#sqlalchemy.engine.default.DefaultDialect.paramstyle) | 사용할 paramstyle(일부 DB-API는 여러 paramstyle을 지원합니다). |
  | [positional](#sqlalchemy.engine.default.DefaultDialect.positional) | 이 Dialect의 paramstyle이 위치 기반이면 True입니다. |
  | [preexecute_autoincrement_sequences](#sqlalchemy.engine.default.DefaultDialect.preexecute_autoincrement_sequences) | RETURNING을 사용하지 않는 경우, 값을 얻기 위해 ‘암묵적’ 기본 키 함수를 별도로 실행해야 하면 True입니다. |
  | [preparer](#sqlalchemy.engine.default.DefaultDialect.preparer) | [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 별칭 |
  | [reflection_options](#sqlalchemy.engine.default.DefaultDialect.reflection_options) | [`Table.autoload_with`](metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 사용할 때 “리플렉션 옵션”으로 전달될, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 설정할 수 있는 키워드 인수를 나타내는 문자열 이름의 시퀀스입니다. |
  | [requires_name_normalize](#sqlalchemy.engine.default.DefaultDialect.requires_name_normalize) | 심볼 이름이 데이터베이스 안에서 대소문자를 구분하지 않는 경우 데이터베이스가 대문자로 반환함을 나타냅니다. True이면 normalize_name() 및 denormalize_name() 메서드를 제공해야 합니다. |
  | [reset_isolation_level](#sqlalchemy.engine.default.DefaultDialect.reset_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 기본값으로 되돌립니다. |
  | [retrieve_dbapi_version](#sqlalchemy.engine.default.DefaultDialect.retrieve_dbapi_version)() | 주어진 DBAPI 모듈의 버전을 반환합니다. |
  | [returns_native_bytes](#sqlalchemy.engine.default.DefaultDialect.returns_native_bytes) | 드라이버가 SQL “바이너리” 데이터 타입에 대해 Python bytes() 객체를 네이티브로 반환하는지 나타냅니다. |
  | [sequences_optional](#sqlalchemy.engine.default.DefaultDialect.sequences_optional) | True이면 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소의 [`Sequence.optional`](defaults.md#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 매개변수가 CREATE SEQUENCE를 생성하지 않도록 알려야 하는지 나타냅니다. 시퀀스를 지원하는 방언에만 적용됩니다. 현재는 다른 백엔드에서 사용하기 위해 Sequence()를 지정하는 열에 PostgreSQL SERIAL을 사용할 수 있게 하는 데만 사용됩니다. |
  | [server_side_cursors](#sqlalchemy.engine.default.DefaultDialect.server_side_cursors) | 사용 중단되었습니다. 방언이 기본적으로 서버 측 커서를 사용하려고 해야 하는지 나타냅니다 |
  | [server_version_info](#sqlalchemy.engine.default.DefaultDialect.server_version_info) | 사용 중인 DB 백엔드의 버전 번호를 포함하는 튜플입니다. |
  | [set_connection_execution_options](#sqlalchemy.engine.default.DefaultDialect.set_connection_execution_options)() | 주어진 연결에 대한 실행 옵션을 설정합니다. |
  | [set_engine_execution_options](#sqlalchemy.engine.default.DefaultDialect.set_engine_execution_options)() | 주어진 엔진에 대한 실행 옵션을 설정합니다. |
  | [set_isolation_level](#sqlalchemy.engine.default.DefaultDialect.set_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 설정합니다. |
  | [skip_autocommit_rollback](#sqlalchemy.engine.default.DefaultDialect.skip_autocommit_rollback) | [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수가 설정되었는지 여부입니다. |
  | [statement_compiler](#sqlalchemy.engine.default.DefaultDialect.statement_compiler) | [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")의 별칭 |
  | [supports_alter](#sqlalchemy.engine.default.DefaultDialect.supports_alter) | 데이터베이스가 `ALTER TABLE`을 지원하면 `True`입니다. 특정 상황에서 외래 키 제약 조건을 생성하는 데만 사용됩니다 |
  | [supports_comments](#sqlalchemy.engine.default.DefaultDialect.supports_comments) | 방언이 테이블과 열에 대한 주석 DDL을 지원함을 나타냅니다. |
  | [supports_constraint_comments](#sqlalchemy.engine.default.DefaultDialect.supports_constraint_comments) | 방언이 제약 조건에 대한 주석 DDL을 지원하는지 나타냅니다. |
  | [supports_default_metavalue](#sqlalchemy.engine.default.DefaultDialect.supports_default_metavalue) | 방언이 INSERT… VALUES (DEFAULT) 구문을 지원합니다 |
  | [supports_default_values](#sqlalchemy.engine.default.DefaultDialect.supports_default_values) | 방언이 INSERT… DEFAULT VALUES 구문을 지원합니다 |
  | [supports_empty_insert](#sqlalchemy.engine.default.DefaultDialect.supports_empty_insert) | 방언이 INSERT () VALUES ()를 지원합니다 |
  | [supports_identity_columns](#sqlalchemy.engine.default.DefaultDialect.supports_identity_columns) | 대상 데이터베이스가 IDENTITY를 지원합니다 |
  | [supports_multivalues_insert](#sqlalchemy.engine.default.DefaultDialect.supports_multivalues_insert) | 대상 데이터베이스가 여러 값 집합이 있는 INSERT…VALUES를 지원합니다. 즉 INSERT INTO table (cols) VALUES (…), (…), (…), … |
  | [supports_native_boolean](#sqlalchemy.engine.default.DefaultDialect.supports_native_boolean) | 방언이 네이티브 불리언 구성 요소를 지원하는지 나타냅니다. 이는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다. |
  | [supports_native_decimal](#sqlalchemy.engine.default.DefaultDialect.supports_native_decimal) | 정밀도가 있는 숫자 타입에 대해 Decimal 객체가 처리되고 반환되는지, 아니면 float가 반환되는지 나타냅니다 |
  | [supports_native_enum](#sqlalchemy.engine.default.DefaultDialect.supports_native_enum) | 방언이 네이티브 ENUM 구성 요소를 지원하는지 나타냅니다. 이는 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입을 “네이티브” 모드로 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다. |
  | [supports_native_json_deserialization](#sqlalchemy.engine.default.DefaultDialect.supports_native_json_deserialization) | 대상 방언에 네이티브 JSON 역직렬화기가 포함되어 있어 JSON 데이터에 json.loads()를 사용할 필요가 없습니다 |
  | [supports_native_json_serialization](#sqlalchemy.engine.default.DefaultDialect.supports_native_json_serialization) | 대상 방언에 네이티브 JSON 직렬화기가 포함되어 있어 JSON 데이터에 json.dumps()를 사용할 필요가 없습니다 |
  | [supports_native_uuid](#sqlalchemy.engine.default.DefaultDialect.supports_native_uuid) | 드라이버가 SQL UUID 데이터 타입에 대해 Python UUID() 객체를 네이티브로 처리하는지 나타냅니다. |
  | [supports_sane_multi_rowcount](#sqlalchemy.engine.default.DefaultDialect.supports_sane_multi_rowcount) | executemany를 통해 실행될 때 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다. |
  | [supports_sane_rowcount](#sqlalchemy.engine.default.DefaultDialect.supports_sane_rowcount) | 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다. |
  | [supports_sane_rowcount_returning](#sqlalchemy.engine.default.DefaultDialect.supports_sane_rowcount_returning) | RETURNING을 사용 중이더라도 이 방언이 올바른 rowcount를 지원하면 True입니다. |
  | [supports_sequences](#sqlalchemy.engine.default.DefaultDialect.supports_sequences) | 방언이 CREATE SEQUENCE 또는 이와 비슷한 것을 지원하는지 나타냅니다. |
  | [supports_server_side_cursors](#sqlalchemy.engine.default.DefaultDialect.supports_server_side_cursors) | 방언이 서버 측 커서를 지원하는지 나타냅니다 |
  | [supports_simple_order_by_label](#sqlalchemy.engine.default.DefaultDialect.supports_simple_order_by_label) | 대상 데이터베이스가 ORDER BY <labelname>을 지원합니다. 여기서 <labelname>은 SELECT의 열 절에 있는 레이블을 참조합니다 |
  | [supports_statement_cache](#sqlalchemy.engine.default.DefaultDialect.supports_statement_cache) | 이 방언이 캐싱을 지원하는지 나타냅니다. |
  | [tuple_in_values](#sqlalchemy.engine.default.DefaultDialect.tuple_in_values) | 대상 데이터베이스가 튜플 IN, 즉 (x, y) IN ((q, p), (r, z))를 지원합니다 |
  | [type_compiler](#sqlalchemy.engine.default.DefaultDialect.type_compiler) | 레거시입니다. 클래스 수준에서는 TypeCompiler 클래스이고 인스턴스 수준에서는 TypeCompiler 인스턴스입니다. |
  | [type_compiler_cls](#sqlalchemy.engine.default.DefaultDialect.type_compiler_cls) | [`GenericTypeCompiler`](#sqlalchemy.sql.compiler.GenericTypeCompiler "sqlalchemy.sql.compiler.GenericTypeCompiler")의 별칭 |
  | [type_compiler_instance](#sqlalchemy.engine.default.DefaultDialect.type_compiler_instance) | SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스의 인스턴스 |
  | [type_descriptor](#sqlalchemy.engine.default.DefaultDialect.type_descriptor)() | types 모듈에서 온 제네릭 객체가 주어지면 데이터베이스별 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 제공합니다. |
  | [update_executemany_returning](#sqlalchemy.engine.default.DefaultDialect.update_executemany_returning) | 방언이 executemany와 함께 UPDATE..RETURNING을 지원합니다. |
  | [update_returning](#sqlalchemy.engine.default.DefaultDialect.update_returning) | 방언이 UPDATE와 함께 RETURNING을 지원하는지 여부 |
  | [update_returning_multifrom](#sqlalchemy.engine.default.DefaultDialect.update_returning_multifrom) | 방언이 UPDATE..FROM과 함께 RETURNING을 지원하는지 여부 |
  | [use_insertmanyvalues](#sqlalchemy.engine.default.DefaultDialect.use_insertmanyvalues) | True이면 가능한 경우 `insert_executemany_returning` 동작을 허용하기 위해 “insertmanyvalues” 기능을 사용해야 함을 나타냅니다. |
  | [use_insertmanyvalues_wo_returning](#sqlalchemy.engine.default.DefaultDialect.use_insertmanyvalues_wo_returning) | True이고 use_insertmanyvalues도 True이면, RETURNING을 포함하지 않는 INSERT 문도 “insertmanyvalues”를 사용합니다. |
  | [validate_identifier](#sqlalchemy.engine.default.DefaultDialect.validate_identifier)() | 식별자 이름의 유효성을 검사하고, 유효하지 않으면 예외를 발생시킵니다 |

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)aggregate_order_by_style*: AggregateOrderByStyle* *= 1***
    임의의 집계 함수에 대해 지원되는 ORDER BY 스타일

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)bind_typing *= 1***
    바인딩된 매개변수의 타입 정보를 데이터베이스 및/또는 드라이버에 전달하는 수단을 정의합니다.

    값은 [`BindTyping`](#sqlalchemy.engine.BindTyping "sqlalchemy.engine.BindTyping")을 참고하세요.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)colspecs*: MutableMapping[Type[[TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]], Type[[TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]]]* *= {}***
    sqlalchemy.types의 TypeEngine 클래스에서 방언 클래스에 특정한 서브클래스로 매핑된 딕셔너리입니다. 이 딕셔너리는 클래스 수준 전용이며 방언 인스턴스 자체에서 접근하지 않습니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)connect(cargs: Any*, *cparams: Any*) → [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")**
    이 방언의 DBAPI를 사용하여 연결을 설정합니다.

    이 메서드의 기본 구현은 다음과 같습니다:

    ```python
    def connect(self, *cargs, **cparams):
        return self.dbapi.connect(*cargs, **cparams)
    ```

    `*cargs, **cparams` 매개변수는 이 방언의 [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 직접 생성됩니다.

    이 메서드는 DBAPI에서 새 연결을 확보할 때 연결별로 프로그래밍 방식의 단계를 수행해야 하는 방언에 사용할 수 있습니다.

    **매개변수:**
      - ***cargs** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 반환된 위치 매개변수
      - ****cparams** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 반환된 키워드 매개변수입니다.

    **반환:**
      일반적으로 [**PEP 249**](https://peps.python.org/pep-0249/) 모듈 수준 `.connect()` 함수에서 온 DBAPI 연결입니다.

    더 보기

    [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args")

    [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)construct_arguments*: List[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Type[[SchemaItem](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") | [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")], Mapping[str, Any]]] | None* *= None***
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.construct_arguments` 어트리뷰트

    다양한 SQLAlchemy 구성 요소, 일반적으로 스키마 항목에 대한 선택적 인수 지정자 집합입니다.

    구현하려면 다음과 같이 일련의 튜플로 설정하세요:

    ```python
    construct_arguments = [
        (schema.Index, {"using": False, "where": None, "ops": None}),
    ]
    ```

    위 구성 요소를 PostgreSQL 방언에 설정하면 이제 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소는 키워드 인수 `postgresql_using`, `postgresql_where`, `postgresql_ops`를 받습니다. [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 생성자에 지정된, `postgresql_` 접두사가 붙은 다른 모든 인수는 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킵니다.

    `construct_arguments` 멤버를 포함하지 않는 방언은 인수 유효성 검사 시스템에 참여하지 않습니다. 그러한 방언의 경우, 해당 방언 이름이 접두사로 붙은 인수의 네임스페이스 안에서는 참여하는 모든 구성 요소가 모든 인수 이름을 받습니다. 그 근거는 아직 이 기능을 구현하지 않은 서드 파티 방언이 이전 방식으로 계속 동작하게 하기 위한 것입니다.

    대응하는 DDL 없이 데이터베이스 상태를 나타내지만 리플렉션된 인수 집합에 나타날 수 있어 구성 요소가 무시해야 하는 인수는 기본값으로 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY") 토큰을 활용할 수 있습니다. 이러한 키로 스키마 객체에 전달된 인수는 별도의 읽기 전용 컬렉션 [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")로 전달되며 DDL 렌더링에서 생략해야 합니다.

    버전 2.1에 추가: [`DialectKWArgConst`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst "sqlalchemy.sql.base.DialectKWArgConst")를 추가했습니다.

    더 보기

    [`DialectKWArgs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs "sqlalchemy.sql.base.DialectKWArgs") - [`DefaultDialect.construct_arguments`](#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")를 소비하는 구현 기본 클래스

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)create_connect_args(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → ConnectArgsType**
    DB-API와 호환되는 연결 인수를 만듭니다.

    [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체가 주어지면 dbapi의 connect 함수에 직접 보내기에 적합한 `(*args, **kwargs)`로 구성된 튜플을 반환합니다. 인수는 [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") 메서드에 전송되고, 이 메서드는 DBAPI 수준 `connect()` 함수를 실행합니다.

    이 메서드는 일반적으로 옵션의 딕셔너리를 생성하기 위해 [`URL.translate_connect_args()`](engines.md#sqlalchemy.engine.URL.translate_connect_args "sqlalchemy.engine.URL.translate_connect_args") 메서드를 활용합니다.

    기본 구현은 다음과 같습니다:

    ```python
    def create_connect_args(self, url):
        opts = url.translate_connect_args()
        opts.update(url.query)
        return ([], opts)
    ```

    **매개변수:**
      **url** – [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체

    **반환:**
      [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") 메서드에 전달될 `(*args, **kwargs)`의 튜플입니다.

    더 보기

    [`URL.translate_connect_args()`](engines.md#sqlalchemy.engine.URL.translate_connect_args "sqlalchemy.engine.URL.translate_connect_args")

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)create_xid()**
    임의의 2단계 트랜잭션 ID를 생성합니다.

    이 id는 do_begin_twophase(), do_rollback_twophase(), do_commit_twophase()에 전달됩니다. 형식은 지정되어 있지 않습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)cte_follows_insert*: bool* *= False***
    대상 데이터베이스는 INSERT 문이 있는 CTE가 주어지면 CTE가 INSERT 아래에 있어야 합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)dbapi*: DBAPIModule | None***
    DBAPI 모듈 객체 자체에 대한 참조입니다.

    SQLAlchemy 방언은 클래스 메서드 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")를 사용하여 DBAPI 모듈을 임포트합니다. 그 근거는 실제 DBAPI 드라이버를 설치할 필요 없이 모든 방언 모듈을 임포트하여 SQL 문을 생성하는 데 사용할 수 있게 하기 위한 것입니다. [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용하여 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 생성할 때에만 DBAPI가 임포트됩니다. 그 시점에 생성 과정이 DBAPI 모듈을 이 어트리뷰트에 할당합니다.

    따라서 방언은 필요한 모듈을 임포트하여 반환하는 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")를 구현하고, 방언 코드에서 DBAPI 모듈의 내용을 참조하려면 `self.dbapi`를 참조해야 합니다.

    버전 The에서 변경: [`Dialect.dbapi`](#sqlalchemy.engine.Dialect.dbapi "sqlalchemy.engine.Dialect.dbapi") 어트리뷰트는 DBAPI 모듈에 대한 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스별 참조로만 사용됩니다. 완전히 문서화되지 않았던 이전의 `.Dialect.dbapi()` 클래스 메서드는 사용 중단되었으며 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")로 대체되었습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)dbapi_exception_translation_map*: Mapping[str, str]* *= {}***
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.dbapi_exception_translation_map` 어트리뷰트

    pep-249 예외의 이름(“IntegrityError”, “OperationalError” 등)을 값으로, 대체 클래스 이름을 키로 포함하는 이름의 딕셔너리이며, DBAPI에 참조되는 이름과 다른 이름의 예외 클래스가 있는 경우(예: IntegrityError = MyException)를 지원하기 위한 것입니다. 대부분의 경우 이 딕셔너리는 비어 있습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)dbapi_version**

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)ddl_compiler**
    [`DDLCompiler`](#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)default_isolation_level*: IsolationLevel | None***
    새 연결에 암묵적으로 존재하는 격리 수준

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)default_metavalue_token*: str* *= 'DEFAULT'***
    INSERT… VALUES (DEFAULT) 구문에서 괄호 안에 넣을 토큰입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)default_schema_name*: str | None* *= None***
    기본 스키마의 이름입니다. 이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)default_sequence_base*: int* *= 1***
    CREATE SEQUENCE DDL 문의 “START WITH” 부분으로 렌더링될 기본값입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)delete_executemany_returning*: bool* *= False***
    방언이 executemany와 함께 DELETE..RETURNING을 지원합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)delete_returning*: bool* *= False***
    방언이 DELETE와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)delete_returning_multifrom*: bool* *= False***
    방언이 DELETE..FROM과 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)denormalize_name(*name*)**
    주어진 이름이 모두 소문자이면 백엔드에 맞게 대소문자를 구분하지 않는 식별자로 변환합니다.

    이 메서드는 방언이 requires_name_normalize=True를 정의하는 경우에만 사용됩니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)detect_autocommit_setting(*dbapi_conn: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → bool**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.detect_autocommit_setting()` 메서드

    DBAPI 연결의 현재 자동 커밋 설정을 감지합니다.

    **매개변수:**
      **dbapi_connection** – DBAPI 연결 객체

    **반환:**
      자동 커밋이 활성화되어 있으면 True, 비활성화되어 있으면 False

    **반환 형식:**
      bool

    이 메서드는 주어진 DBAPI 연결을 검사하여 현재 자동 커밋 모드가 활성화되어 있는지 판단합니다. 자동 커밋을 감지하는 구체적인 메커니즘은 데이터베이스 방언과 DBAPI 드라이버에 따라 다르지만, 네트워크 왕복 **없이** 수행해야 합니다.

    참고

    모든 방언이 자동 커밋 감지를 지원하는 것은 아닙니다. 이 기능을 지원하지 않는 방언은 `NotImplementedError`를 발생시킵니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)dialect_injects_custom_json_deserializer*: bool* *= False***
    대상 방언은 사용자 정의 _json_deserializer가 주어지면, JSON 데이터를 타입이 처리할 문자열로 반환받지 않고 이 핸들러를 연결/커서 수준에서 주입해야 합니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)div_is_floordiv*: bool* *= True***
    대상 데이터베이스가 / 나눗셈 연산자를 “내림 나눗셈”으로 처리합니다

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_begin(*dbapi_connection*)**
    DB-API 연결이 주어지면 `connection.begin()`의 구현을 제공합니다.

    DBAPI에는 전용 “begin” 메서드가 없으며 트랜잭션은 암묵적일 것으로 예상됩니다. 이 훅은 이 영역에서 추가 도움이 필요할 수 있는 DBAPI를 위해 제공됩니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_begin_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_begin_twophase()` 메서드

    주어진 연결에서 2단계 트랜잭션을 시작합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_close(*dbapi_connection*)**
    DBAPI 연결이 주어지면 `connection.close()`의 구현을 제공합니다.

    이 훅은 연결이 풀에서 분리되었거나 풀의 일반 용량을 초과하여 반환될 때 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 호출합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_commit(*dbapi_connection*)**
    DB-API 연결이 주어지면 `connection.commit()`의 구현을 제공합니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_commit_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*, *is_prepared: bool = True*, *recover: bool = False*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_commit_twophase()` 메서드

    주어진 연결에서 2단계 트랜잭션을 커밋합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid
      - **is_prepared** – [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 여부입니다.
      - **recover** – recover 플래그가 전달되었는지 여부입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_execute(*cursor*, *statement*, *parameters*, *context=None*)**
    `cursor.execute(statement, parameters)`의 구현을 제공합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_execute_no_params(*cursor*, *statement*, *context=None*)**
    `cursor.execute(statement)`의 구현을 제공합니다.

    매개변수 컬렉션은 전송하지 않아야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_executemany(*cursor*, *statement*, *parameters*, *context=None*)**
    `cursor.executemany(statement, parameters)`의 구현을 제공합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_ping(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → bool**
    DBAPI 연결에 ping을 보내고 연결을 사용할 수 있으면 True를 반환합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_prepare_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_prepare_twophase()` 메서드

    주어진 연결에서 2단계 트랜잭션을 준비합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_recover_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*) → List[Any]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_recover_twophase()` 메서드

    주어진 연결에서 커밋되지 않은 준비된 2단계 트랜잭션 식별자 리스트를 복구합니다.

    **매개변수:**
      **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_release_savepoint(*connection*, *name*)**
    연결에서 이름이 있는 세이브포인트를 해제합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_rollback(*dbapi_connection*)**
    DB-API 연결이 주어지면 `connection.rollback()`의 구현을 제공합니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_rollback_to_savepoint(*connection*, *name*)**
    연결을 이름이 있는 세이브포인트로 롤백합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_rollback_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*, *is_prepared: bool = True*, *recover: bool = False*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_rollback_twophase()` 메서드

    주어진 연결에서 2단계 트랜잭션을 롤백합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid
      - **is_prepared** – [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 여부입니다.
      - **recover** – recover 플래그가 전달되었는지 여부입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_savepoint(*connection*, *name*)**
    주어진 이름으로 세이브포인트를 생성합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_set_input_sizes(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *list_of_tuples: _GenericSetInputSizesType*, *context: [ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → Any**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.do_set_input_sizes()` 메서드

    적절한 인수와 함께 cursor.setinputsizes() 메서드를 호출합니다

    이 훅은 [`Dialect.bind_typing`](#sqlalchemy.engine.Dialect.bind_typing "sqlalchemy.engine.Dialect.bind_typing") 어트리뷰트가 [`BindTyping.SETINPUTSIZES`](#sqlalchemy.engine.BindTyping.SETINPUTSIZES "sqlalchemy.engine.BindTyping.SETINPUTSIZES") 값으로 설정된 경우 호출됩니다. 매개변수 데이터는 튜플 (paramname, dbtype, sqltype)의 리스트로 전달되며, 여기서 `paramname`은 문에 있는 매개변수의 키이고, `dbtype`은 DBAPI 데이터 타입이며, `sqltype`은 SQLAlchemy 타입입니다. 튜플의 순서는 올바른 매개변수 순서입니다.

    버전 1.4에 추가.

    버전 2.0에서 변경: - setinputsizes mode is now enabled by
    setting [`Dialect.bind_typing`](#sqlalchemy.engine.Dialect.bind_typing "sqlalchemy.engine.Dialect.bind_typing") to
    [`BindTyping.SETINPUTSIZES`](#sqlalchemy.engine.BindTyping.SETINPUTSIZES "sqlalchemy.engine.BindTyping.SETINPUTSIZES"). Dialects which accept
    a `use_setinputsizes` parameter should set this value
    appropriately.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)do_terminate(*dbapi_connection*)**
    DBAPI 연결이 주어지면 가능한 한 블로킹하지 않으려고 하는 `connection.close()`의 구현을 제공합니다.

    대부분의 경우 이는 단순히 .close()를 호출하지만, 일부 asyncio 방언의 경우 다른 API 기능을 호출할 수 있습니다.

    이 훅은 연결이 재활용되거나 무효화되었을 때 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 호출합니다.

    버전 1.4.41에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)driver*: str***
    방언의 DBAPI를 식별하는 이름

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)engine_config_types*: Mapping[str, Any]* *= {'echo': <function bool_or_str.<locals>.bool_or_value>, 'echo_pool': <function bool_or_str.<locals>.bool_or_value>, 'future': <function asbool>, 'max_overflow': <function asint>, 'pool_recycle': <function asint>, 'pool_size': <function asint>, 'pool_timeout': <function asint>}***
    엔진 구성에 있을 수 있는 문자열 키를 타입 변환 함수에 연결한 매핑입니다.

  ***classmethod* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)engine_created(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.engine_created()` 메서드

    최종 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환하기 전에 호출되는 편의 훅입니다.

    방언이 [`get_dialect_cls()`](#sqlalchemy.engine.default.DefaultDialect.get_dialect_cls "sqlalchemy.engine.default.DefaultDialect.get_dialect_cls") 메서드에서 다른 클래스를 반환했으면 훅은 두 클래스 모두에서 호출됩니다. 먼저 [`get_dialect_cls()`](#sqlalchemy.engine.default.DefaultDialect.get_dialect_cls "sqlalchemy.engine.default.DefaultDialect.get_dialect_cls") 메서드가 반환한 방언 클래스에서 호출된 다음, 메서드가 호출된 클래스에서 호출됩니다.

    이 훅은 방언 및/또는 래퍼가 엔진 또는 그 구성 요소에 특별한 이벤트를 적용하는 데 사용해야 합니다. 특히 방언을 감싸는 클래스가 방언 수준 이벤트를 적용할 수 있게 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)exclude_set_input_sizes*: Set[Any] | None* *= None***
    자동 cursor.setinputsizes() 호출에서 제외해야 하는 DBAPI 타입 객체의 집합입니다.

    이는 bind_typing이 BindTyping.SET_INPUT_SIZES인 경우에만 사용됩니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)execute_sequence_format**
    `tuple`의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)execution_ctx_cls**
    [`DefaultExecutionContext`](#sqlalchemy.engine.default.DefaultExecutionContext "sqlalchemy.engine.default.DefaultExecutionContext")의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)favor_returning_over_lastrowid*: bool* *= False***
    lastrowid와 RETURNING 삽입 전략을 모두 지원하는 백엔드에서, 단순한 단일 정수 기본 키 삽입에 RETURNING을 우선 사용합니다.

    대부분의 백엔드에서 cursor.lastrowid가 성능이 더 좋은 경향이 있습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)full_returning**
    버전 2.0부터 폐지됨: full_returning은 사용 중단되었습니다. insert_returning, update_returning, delete_returning을 사용하세요

  ***classmethod* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_async_dialect_cls(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_async_dialect_cls()` 메서드

    URL이 주어지면 비동기 엔진이 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다.

    기본적으로 이는 [`Dialect.get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls")의 별칭이며 cls를 그대로 반환합니다. `psycopg` 드라이버와 같이 방언이 같은 이름으로 동기 버전과 비동기 버전을 모두 제공하는 경우에 사용할 수 있습니다.

    버전 2에 추가.

    더 보기

    [`Dialect.get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls")

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_check_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedCheckConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_check_constraints()` 메서드

    `table_name`의 체크 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 체크 제약 조건 정보를 [`ReflectedCheckConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_check_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_columns(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedColumn](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_columns()` 메서드

    `table_name`의 열에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 열 정보를 [`ReflectedColumn`](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_columns()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_default_isolation_level(*dbapi_conn*)**
    DBAPI 연결이 주어지면 격리 수준을 반환하거나, 조회할 수 없으면 기본 격리 수준을 반환합니다.

    실제 격리 수준을 안정적으로 조회할 수 없는 데이터베이스에 “대체” 격리 수준을 제공하기 위해 서브클래스에서 재정의할 수 있습니다.

    기본적으로 `Interfaces.get_isolation_level()` 메서드를 호출하며, 발생한 모든 예외를 전파합니다.

  ***classmethod* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_dialect_cls(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_dialect_cls()` 메서드

    URL이 주어지면 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다.

    이는 엔트리 포인트를 기반으로 url에서 플러그인을 로드할 수 있게 한 다음 플러그인이 실제로 사용할 방언을 반환하게 하여, 외부 플러그인이 기존 방언을 둘러싼 기능을 제공할 수 있게 하는 훅입니다.

    기본적으로 cls를 그대로 반환합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_dialect_pool_class(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Pool](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")]**
    주어진 URL에 사용할 Pool 클래스를 반환합니다

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_driver_connection(*connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Any**
    외부 드라이버 패키지가 반환한 그대로의 연결 객체를 반환합니다.

    DBAPI를 준수하는 드라이버를 사용하는 일반 방언의 경우 이 호출은 인수로 전달된 `connection`을 그대로 반환합니다. asyncio 드라이버를 조정할 때와 같이 DBAPI를 준수하지 않는 드라이버를 조정하는 방언의 경우, 이 호출은 드라이버가 반환한 그대로의 연결과 비슷한 객체를 반환합니다.

    버전 1.4.24에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_foreign_keys(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedForeignKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_foreign_keys()` 메서드

    `table_name`의 외래 키에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 외래 키 정보를 [`ReflectedForeignKeyConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_foreign_keys()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_indexes(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedIndex](reflection.md#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_indexes()` 메서드

    `table_name`의 인덱스에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 인덱스 정보를 [`ReflectedIndex`](reflection.md#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_isolation_level(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_isolation_level()` 메서드

    DBAPI 연결이 주어지면 격리 수준을 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로 작업할 때는 [`Connection.connection`](connections.md#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 접근자를 사용하여 대응하는 DBAPI 연결을 확보할 수 있습니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_isolation_level_values(*dbapi_conn: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Sequence[Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_isolation_level_values()` 메서드

    이 방언이 받는 문자열 격리 수준 이름의 시퀀스를 반환합니다.

    사용할 수 있는 이름은 다음 규칙을 사용해야 합니다.

    - 대문자 이름을 사용하세요. 격리 수준 메서드는 소문자 이름도 받지만, 방언에 전달되기 전에 대문자로 정규화됩니다.
    - 별개의 단어는 밑줄이 아니라 공백으로 구분해야 합니다. 예를 들면 `REPEATABLE READ`와 같습니다. 격리 수준 이름의 밑줄은 방언에 전달되기 전에 공백으로 변환됩니다.
    - 네 가지 표준 격리 이름은 백엔드가 지원하는 범위에서 `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`이어야 합니다
    - 방언이 자동 커밋 옵션을 지원하면 격리 수준 이름 `AUTOCOMMIT`을 사용하여 제공해야 합니다.
    - 대문자 이름을 사용하고 밑줄이 아니라 공백을 사용한다면 다른 격리 모드도 있을 수 있습니다.

    이 함수는 기본 방언이 주어진 격리 수준 매개변수가 유효한지 확인하고, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킬 수 있도록 사용됩니다.

    가능성은 낮지만 방언이 이 리스트를 결정하기 위해 연결 자체를 조사해야 하는 경우를 위해 DBAPI 연결이 메서드에 전달됩니다. 그러나 대부분의 백엔드는 하드코딩된 값의 리스트를 반환할 것으로 예상됩니다. 방언이 “AUTOCOMMIT”을 지원하면 그 값도 반환되는 시퀀스에 있어야 합니다.

    이 메서드는 기본적으로 `NotImplementedError`를 발생시킵니다. 방언이 이 메서드를 구현하지 않으면 기본 방언은 주어진 격리 수준 값을 [`Dialect.set_isolation_level()`](#sqlalchemy.engine.Dialect.set_isolation_level "sqlalchemy.engine.Dialect.set_isolation_level") 메서드에 전달하기 전에 아무 확인도 수행하지 않습니다. 이는 아직 이 메서드를 구현하지 않았을 수 있는 서드 파티 방언과의 하위 호환성을 허용하기 위한 것입니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_materialized_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_materialized_view_names()` 메서드

    데이터베이스에서 사용할 수 있는 모든 구체화된 뷰 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_materialized_view_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** –

      기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

      버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_check_constraints(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_check_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_columns(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 열에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_columns()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_columns "sqlalchemy.engine.reflection.Inspector.get_multi_columns")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_foreign_keys(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_foreign_keys()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_indexes(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 인덱스에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_indexes "sqlalchemy.engine.reflection.Inspector.get_multi_indexes")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_pk_constraint(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_pk_constraint()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_table_comment(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 테이블 주석에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_table_comment()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_table_options(*connection*, *kw*)**
    주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_table_options()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_multi_unique_constraints(*connection*, *kw*)**
    주어진 `schema`의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_unique_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 `Dialect.get_table_names()`, `Dialect.get_view_names()` 또는 `Dialect.get_materialized_view_names()`가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_pk_constraint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedPrimaryKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_pk_constraint()` 메서드

    table_name의 기본 키 제약 조건에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 기본 키 정보를 [`ReflectedPrimaryKeyConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint") 딕셔너리에 대응하는 딕셔너리로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_pk_constraint()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_pk_constraint")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_schema_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_schema_names()` 메서드

    데이터베이스에서 사용할 수 있는 모든 스키마 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_schema_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_sequence_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_sequence_names()` 메서드

    데이터베이스에서 사용할 수 있는 모든 시퀀스 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_sequence_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_table_comment(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedTableComment](reflection.md#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_table_comment()` 메서드

    `table_name`으로 식별되는 테이블의 “주석”을 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 테이블 주석 정보를 [`ReflectedTableComment`](reflection.md#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment") 딕셔너리에 대응하는 딕셔너리로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_table_comment()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_comment "sqlalchemy.engine.reflection.Inspector.get_table_comment")을 사용해야 합니다.

    **예외:**
      주석을 지원하지 않는 방언의 경우 `NotImplementedError`.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_table_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_table_names()` 메서드

    `schema`의 테이블 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_table_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_table_options(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → Dict[str, Any]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_table_options()` 메서드

    `table_name`이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_table_options()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_temp_table_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_temp_table_names()` 메서드

    기반 백엔드가 지원하면 주어진 연결의 임시 테이블 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_temp_table_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_temp_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_temp_view_names()` 메서드

    기반 백엔드가 지원하면 주어진 연결의 임시 뷰 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_temp_view_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_unique_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedUniqueConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_unique_constraints()` 메서드

    `table_name`의 고유 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 고유 제약 조건 정보를 [`ReflectedUniqueConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_unique_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_view_definition(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *view_name: str*, *schema: str | None = None*, *kw: Any*) → str**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_view_definition()` 메서드

    일반 또는 구체화된 뷰 정의를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_view_definition()`을 사용해야 합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `view_name`, 선택적 문자열 `schema`가 주어지면 뷰 정의를 반환합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)get_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.get_view_names()` 메서드

    데이터베이스에서 사용할 수 있는, 구체화되지 않은 모든 뷰 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_view_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_index(*connection*, *table_name*, *index_name*, *schema=None*, *kw*)**
    데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체, 문자열 `table_name`, 문자열 인덱스 이름이 주어지면, 주어진 테이블에 주어진 이름의 인덱스가 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 이를 [`Dialect.has_table()`](#sqlalchemy.engine.Dialect.has_table "sqlalchemy.engine.Dialect.has_table") 및 [`Dialect.get_indexes()`](#sqlalchemy.engine.Dialect.get_indexes "sqlalchemy.engine.Dialect.get_indexes") 메서드로 구현하지만, 방언은 성능이 더 좋은 버전을 구현할 수 있습니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_index()`을 사용해야 합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_multi_table(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_names: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]*, *schema: str | None = None*, *kw: Any*) → Iterable[tuple[TableKey, bool]]**
    방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰 리스트가 존재하는지 확인합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.has_multi_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_multi_table "sqlalchemy.engine.reflection.Inspector.has_multi_table")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 각 테이블 이름에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_schema(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *schema_name: str*, *kw: Any*) → bool**
    데이터베이스에 특정 스키마 이름이 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체와 문자열 `schema_name`이 주어지면, 주어진 스키마가 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 [`Dialect.get_schema_names()`](#sqlalchemy.engine.Dialect.get_schema_names "sqlalchemy.engine.Dialect.get_schema_names")가 반환하는 스키마 중에 `schema_name`이 있는지 확인하여 이를 구현하지만, 방언은 성능이 더 좋은 버전을 구현할 수 있습니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_schema()`을 사용해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_sequence(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *sequence_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.has_sequence()` 메서드

    데이터베이스에 특정 시퀀스가 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체와 문자열 sequence_name이 주어지면, 주어진 시퀀스가 데이터베이스에 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_sequence()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_table(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.has_table()` 메서드

    방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰가 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체, 문자열 table_name, 선택적 스키마 이름이 주어지면, 주어진 테이블이 데이터베이스에 존재하는 경우 True를, 그렇지 않으면 False를 반환합니다.

    이 메서드는 공개용 [`Inspector.has_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드의 기반 구현 역할을 하며, [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 및 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 같은 메서드의 “checkfirst” 동작을 구현하기 위해 내부적으로도 사용됩니다.

    참고

    이 메서드는 SQLAlchemy가 내부적으로 사용하며, 서드 파티 방언이 구현을 제공할 수 있도록 공개되어 있습니다. 테이블의 존재를 확인하기 위한 공개 API가 **아닙니다**. [`Inspector.has_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드를 사용하세요.

    버전 2.0::에서 변경: 이제 [`Dialect.has_table()`](#sqlalchemy.engine.Dialect.has_table "sqlalchemy.engine.Dialect.has_table")은 테이블과 비슷한 추가 객체를 확인하는 것을 공식적으로 지원합니다.

    - 모든 타입의 뷰(일반 또는 구체화)
    - 모든 종류의 임시 테이블

    이전에는 이 두 확인이 공식적으로 명시되지 않아 방언마다 동작이 달랐습니다. 이제 방언 테스트 스위트에는 이러한 모든 객체 타입에 대한 테스트가 포함되어 있으며, 방언은 기반 데이터베이스가 뷰나 임시 테이블을 지원하는 범위에서 완전한 준수를 위해 이러한 객체를 찾는 것을 지원해야 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)has_terminate*: bool* *= False***
    이 방언에 블로킹하거나 await할 필요가 없는 별도의 “terminate” 구현이 있는지 여부입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)identifier_preparer*: [IdentifierPreparer](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")***
    이 요소는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 생성되면 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 인스턴스를 참조합니다.

  ***classmethod* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)import_dbapi() → DBAPIModule**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.import_dbapi()` 메서드

    이 방언이 사용하는 DBAPI 모듈을 임포트합니다.

    여기서 반환되는 Python 모듈 객체는 생성된 방언에 `.dbapi`라는 이름의 인스턴스 변수로 할당됩니다.

    버전 2.0에서 변경: [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi") 클래스 메서드는 이전 메서드 `.Dialect.dbapi()`의 이름을 변경한 것입니다. 이전 메서드는 방언 인스턴스화 시점에 DBAPI 모듈 자체로 교체되어 같은 이름을 두 가지 다른 방식으로 사용했습니다. 서드 파티 방언에 `.Dialect.dbapi()` 클래스 메서드가 있으면 이를 사용하며 사용 중단 경고가 내보내집니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)include_set_input_sizes*: Set[Any] | None* *= None***
    자동 cursor.setinputsizes() 호출에 포함해야 하는 DBAPI 타입 객체의 집합입니다.

    이는 bind_typing이 BindTyping.SET_INPUT_SIZES인 경우에만 사용됩니다

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)initialize(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    연결과 함께 전략에 따라 방언을 생성하는 동안 호출됩니다.

    방언이 서버 버전 정보 또는 기타 프로퍼티를 기반으로 옵션을 구성할 수 있게 합니다.

    여기에 전달되는 연결은 모든 기능을 갖춘 SQLAlchemy Connection 객체입니다.

    기본 방언의 initialize() 메서드는 super()를 통해 호출해야 합니다.

    참고

    SQLAlchemy 1.4부터 이 메서드는 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 훅이 호출되기 **전에** 호출됩니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)inline_comments*: bool* *= False***
    방언이 Table 또는 Column의 정의와 인라인인 주석 DDL을 지원함을 나타냅니다. False이면 테이블과 열의 주석을 설정하는 데 ALTER를 사용해야 함을 암시합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insert_executemany_returning*: bool***
    dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insert_executemany_returning_sort_by_parameter_order*: bool***
    [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수를 설정한 상태로 dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insert_returning*: bool* *= False***
    방언이 INSERT와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insertmanyvalues_implicit_sentinel*: InsertmanyvaluesSentinelOpts* *= symbol('NOT_SUPPORTED')***
    자동 증가 정수 기본 키를 INSERT된 행의 정렬 기준으로 안정적으로 사용할 수 있는 형태의 대량 INSERT를 데이터베이스가 지원함을 나타내는 옵션입니다.

    버전 2.0.10에 추가.

    더 보기

    [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order)

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insertmanyvalues_max_parameters*: int* *= 32700***
    insertmanyvalues_page_size의 대안이며, 문에 있는 총 매개변수 수를 기반으로 페이지 크기를 추가로 제한합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)insertmanyvalues_page_size*: int* *= 1000***
    `ExecuteStyle.INSERTMANYVALUES` 실행에서 개별 INSERT..VALUES() 문에 렌더링할 행의 수입니다.

    기본 방언에서 이 기본값은 1000입니다.

    버전 2.0에 추가.

    더 보기

    [`Connection.execution_options.insertmanyvalues_page_size`](connections.md#sqlalchemy.engine.Connection.execution_options.params.insertmanyvalues_page_size "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문에서 사용할 수 있는 실행 옵션

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)is_async*: bool* *= False***
    이 방언이 asyncio용인지 여부입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)is_disconnect(*e: DBAPIModule.Error*, *connection: [pool.PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") | [interfaces.DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None*, *cursor: [interfaces.DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor") | None*) → bool**
    주어진 DB-API 오류가 유효하지 않은 연결을 나타내면 True를 반환합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)label_length*: int | None***
    SQL 레이블에 대한 선택적 사용자 정의 최대 길이

  ***classmethod* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)load_provisioning()**
    이 방언의 provision.py 모듈을 설정합니다.

    프로비저닝 follower를 설정하는 provision.py 모듈이 포함된 방언의 경우 이 메서드는 해당 과정을 시작해야 합니다.

    일반적인 구현은 다음과 같습니다:

    ```python
    @classmethod
    def load_provisioning(cls):
        __import__("mydialect.provision")
    ```

    기본 메서드는 `__module__` 어트리뷰트를 기반으로, 현재 방언을 소유하는 패키지 안에 `provision.py`라는 모듈이 있다고 가정합니다:

    ```python
    @classmethod
    def load_provisioning(cls):
        package = ".".join(cls.__module__.split(".")[0:-1])
        try:
            __import__(package + ".provision")
        except ImportError:
            pass
    ```

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)loaded_dbapi**

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)max_constraint_name_length*: int | None* *= None***
    `max_identifier_length`와 다른 경우 제약 조건 이름의 최대 길이입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)max_identifier_length*: int* *= 9999***
    식별자 이름의 최대 길이입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)max_index_name_length*: int | None* *= None***
    `max_identifier_length`와 다른 경우 인덱스 이름의 최대 길이입니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)min_year_for_type(*typeobj: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]*) → int**
    주어진 날짜 또는 날짜/시간 타입에 대해 데이터베이스가 받는 가장 이른 연도를 반환합니다.

    기본 구현은 `datetime.MINYEAR`를 반환합니다.

    버전 2.0.55에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)minimum_dbapi_version*: util.VersionInfo | None* *= None***
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.minimum_dbapi_version` 어트리뷰트

    이 방언이 지원하는 DBAPI의 최소 버전입니다.

    있으면 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 방언이 생성될 때 이를 [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")과 비교하여, 사용 중인 DBAPI가 더 오래된 경우 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 따라서 방언은 이 확인을 직접 구현할 필요가 없습니다:

    ```python
    class MyDialect(DefaultDialect):
        minimum_dbapi_version = util.VersionInfo((2, 5))
    ```

    [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")에서 설명하는 것처럼 DBAPI의 버전을 사용할 수 없으면 확인이 이루어지지 않습니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)name*: str* *= 'default'***
    DBAPI에 중립적인 관점에서 방언을 식별하는 이름(예: ‘sqlite’)

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)normalize_name(*name*)**
    주어진 이름이 대소문자를 구분하지 않는 것으로 감지되면 소문자로 변환합니다.

    이 메서드는 방언이 requires_name_normalize=True를 정의하는 경우에만 사용됩니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)on_connect() → Callable[[Any], None] | None**
    새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다.

    콜러블은 DBAPI 연결 자체인 단일 인수 “conn”을 받아야 합니다. 내부 콜러블에는 반환값이 없습니다.

    예를 들면 다음과 같습니다:

    ```python
    class MyDialect(default.DefaultDialect):
        # ...

        def on_connect(self):
            def do_on_connect(connection):
                connection.execute("SET SPECIAL FLAGS etc")

            return do_on_connect
    ```

    이는 격리 모드, 유니코드 모드 등과 같은 방언 전체의 연결별 옵션을 설정하는 데 사용됩니다.

    “do_on_connect” 콜러블은 [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 훅을 사용한 다음, DBAPI 연결의 래핑을 풀어 콜러블에 전달하는 방식으로 호출됩니다.

    버전 1.4에서 변경: on_connect 훅은 더 이상 방언의 첫 번째 연결에서 두 번 호출되지 않습니다. 그러나 on_connect 훅은 여전히 [`Dialect.initialize()`](#sqlalchemy.engine.Dialect.initialize "sqlalchemy.engine.Dialect.initialize") 메서드보다 먼저 호출됩니다.

    버전 1.4.3에서 변경: on_connect 훅은 연결 인수를 생성하는 데 사용된 URL을 전달하는 새 메서드 on_connect_url에서 호출됩니다. 방언은 추가 맥락을 얻기 위해 연결에 사용된 URL 객체가 필요하면 on_connect 대신 on_connect_url을 구현할 수 있습니다.

    None을 반환하면 이벤트 리스너가 생성되지 않습니다.

    **반환:**
      단일 DBAPI 연결을 인수로 받는 콜러블 또는 None입니다.

    더 보기

    [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") - DBAPI `connect()` 과정 자체를 제어할 수 있게 합니다.

    [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url") - 맥락에서 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체도 받도록 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 대체합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)on_connect_url(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Callable[[Any], Any] | None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.on_connect_url()` 메서드

    새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다.

    이 메서드는 방언이 구현하면 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 대체하는 새 훅입니다. 방언이 구현하지 않으면 기존 방언과의 호환성을 유지하기 위해 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 직접 호출합니다. [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 사용 중단할 예정은 없습니다.

    콜러블은 DBAPI 연결 자체인 단일 인수 “conn”을 받아야 합니다. 내부 콜러블에는 반환값이 없습니다.

    예를 들면 다음과 같습니다:

    ```python
    class MyDialect(default.DefaultDialect):
        # ...

        def on_connect_url(self, url):
            def do_on_connect(connection):
                connection.execute("SET SPECIAL FLAGS etc")

            return do_on_connect
    ```

    이는 격리 모드, 유니코드 모드 등과 같은 방언 전체의 연결별 옵션을 설정하는 데 사용됩니다.

    이 메서드는 연결 인수와 관련된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체가 전달된다는 점에서 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")와 다릅니다. 일반적으로 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 훅에서 이를 얻는 유일한 방법은 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 자체를 확인하는 것이지만, 이 URL 객체는 플러그인에 의해 교체되었을 수 있습니다.

    참고

    [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url")의 기본 구현은 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 호출하는 것입니다. 따라서 방언이 이 메서드를 구현하면, 재정의하는 방언이 여기서 직접 호출하지 않는 한 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드는 **호출되지 않습니다**.

    버전 1.4.3에 추가: 일반적으로 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 호출하는 [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url")을 추가했습니다.

    **매개변수:**
      **url** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에 전달된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 나타내는 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다.

    **반환:**
      단일 DBAPI 연결을 인수로 받는 콜러블 또는 None입니다.

    더 보기

    [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)paramstyle*: str***
    사용할 paramstyle(일부 DB-API는 여러 paramstyle을 지원합니다).

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)positional*: bool***
    이 Dialect의 paramstyle이 위치 기반이면 True입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)preexecute_autoincrement_sequences*: bool* *= False***
    RETURNING을 사용하지 않는 경우, 값을 얻기 위해 ‘암묵적’ 기본 키 함수를 별도로 실행해야 하면 True입니다.

    이는 현재 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 `implicit_returning=False` 매개변수가 사용될 때의 PostgreSQL을 지향합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)preparer**
    [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)reflection_options*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]* *= ()***
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.reflection_options` 어트리뷰트

    [`Table.autoload_with`](metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 사용할 때 “리플렉션 옵션”으로 전달될, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 설정할 수 있는 키워드 인수를 나타내는 문자열 이름의 시퀀스입니다.

    현재의 예는 Oracle Database 방언의 “oracle_resolve_synonyms”입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)requires_name_normalize*: bool* *= False***
    심볼 이름이 데이터베이스 안에서 대소문자를 구분하지 않는 경우 데이터베이스가 대문자로 반환함을 나타냅니다. True이면 normalize_name() 및 denormalize_name() 메서드를 제공해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)reset_isolation_level(*dbapi_conn*)**
    DBAPI 연결이 주어지면 격리 수준을 기본값으로 되돌립니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)retrieve_dbapi_version(*dbapi: DBAPIModule*) → VersionInfo**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.retrieve_dbapi_version()` 메서드

    주어진 DBAPI 모듈의 버전을 반환합니다.

    이는 [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version") 뒤에 있는, 방언이 구현하는 훅입니다. 방언은 특정 DBAPI가 버전을 게시하는 위치를 찾아 구문 분석하는 것만 책임지며, 일반적으로 `sqlalchemy.util.parse_version_string()`을 사용합니다:

    ```python
    def retrieve_dbapi_version(self, dbapi):
        return util.parse_version_string(dbapi.__version__)
    ```

    `dbapi` 인수는 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")가 반환한 모듈이며, asyncio 방언의 경우 일반적으로 드라이버 모듈 자체가 아니라 래퍼 객체입니다.

    이 메서드는 DBAPI가 실제로 로드된 경우에만, 그리고 버전이 결정될 때까지만 호출됩니다. 메모이제이션을 포함한 주변 조건은 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 처리합니다. 버전을 찾을 수 없음을 나타내기 위해 비어 있는 버전을 반환할 수 있으며, [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")은 이를 [`NoDBAPILoaded`](exceptions.md#sqlalchemy.exc.NoDBAPILoaded "sqlalchemy.exc.NoDBAPILoaded")로 변환합니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)returns_native_bytes*: bool* *= False***
    드라이버가 SQL “바이너리” 데이터 타입에 대해 Python bytes() 객체를 네이티브로 반환하는지 나타냅니다.

    버전 2.0.11에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)sequences_optional*: bool* *= False***
    True이면 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소의 [`Sequence.optional`](defaults.md#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 매개변수가 CREATE SEQUENCE를 생성하지 않도록 알려야 하는지 나타냅니다. 시퀀스를 지원하는 방언에만 적용됩니다. 현재는 다른 백엔드에서 사용하기 위해 Sequence()를 지정하는 열에 PostgreSQL SERIAL을 사용할 수 있게 하는 데만 사용됩니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)server_side_cursors*: bool* *= False***
    사용 중단되었습니다. 방언이 기본적으로 서버 측 커서를 사용하려고 해야 하는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)server_version_info*: ServerVersionInfoType | None* *= None***
    사용 중인 DB 백엔드의 버전 번호를 포함하는 튜플입니다.

    이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)set_connection_execution_options(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *opts: Mapping[str, Any]*) → None**
    주어진 연결에 대한 실행 옵션을 설정합니다.

    이는 [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 구현하기 위해 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 구현합니다. 방언은 특정 DBAPI 연결의 상태를 수정해야 할 수 있는 다양한 실행 옵션을 가로챌 수 있습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)set_engine_execution_options(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*, *opts: Mapping[str, Any]*) → None**
    주어진 엔진에 대한 실행 옵션을 설정합니다.

    이는 주어진 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 생성하는 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에 대한 이벤트 훅을 설정하기 위해 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 구현하며, 이 훅은 해당 연결에 대해 [`Dialect.set_connection_execution_options()`](#sqlalchemy.engine.Dialect.set_connection_execution_options "sqlalchemy.engine.Dialect.set_connection_execution_options") 메서드를 호출합니다.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)set_isolation_level(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *level: Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']*) → None**
    *상속 원본*: [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 `Dialect.set_isolation_level()` 메서드

    DBAPI 연결이 주어지면 격리 수준을 설정합니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    방언이 [`Dialect.get_isolation_level_values()`](#sqlalchemy.engine.Dialect.get_isolation_level_values "sqlalchemy.engine.Dialect.get_isolation_level_values") 메서드도 구현하면 주어진 수준은 해당 시퀀스 안의 문자열 이름 중 하나임이 보장되며, 메서드는 조회 실패를 예상할 필요가 없습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)skip_autocommit_rollback*: bool***
    [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수가 설정되었는지 여부입니다.

    버전 2.0.43에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)statement_compiler**
    [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_alter*: bool* *= True***
    데이터베이스가 `ALTER TABLE`을 지원하면 `True`입니다. 특정 상황에서 외래 키 제약 조건을 생성하는 데만 사용됩니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_comments*: bool* *= False***
    방언이 테이블과 열에 대한 주석 DDL을 지원함을 나타냅니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_constraint_comments*: bool* *= False***
    방언이 제약 조건에 대한 주석 DDL을 지원하는지 나타냅니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_default_metavalue*: bool* *= False***
    방언이 INSERT… VALUES (DEFAULT) 구문을 지원합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_default_values*: bool* *= False***
    방언이 INSERT… DEFAULT VALUES 구문을 지원합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_empty_insert*: bool* *= True***
    방언이 INSERT () VALUES ()를 지원합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_identity_columns*: bool* *= False***
    대상 데이터베이스가 IDENTITY를 지원합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_multivalues_insert*: bool* *= False***
    대상 데이터베이스가 여러 값 집합이 있는 INSERT…VALUES를 지원합니다. 즉 INSERT INTO table (cols) VALUES (…), (…), (…), …

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_boolean*: bool* *= False***
    방언이 네이티브 불리언 구성 요소를 지원하는지 나타냅니다. 이는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_decimal*: bool* *= False***
    정밀도가 있는 숫자 타입에 대해 Decimal 객체가 처리되고 반환되는지, 아니면 float가 반환되는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_enum*: bool* *= False***
    방언이 네이티브 ENUM 구성 요소를 지원하는지 나타냅니다. 이는 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입을 “네이티브” 모드로 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_json_deserialization*: bool* *= False***
    대상 방언에 네이티브 JSON 역직렬화기가 포함되어 있어 JSON 데이터에 json.loads()를 사용할 필요가 없습니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_json_serialization*: bool* *= False***
    대상 방언에 네이티브 JSON 직렬화기가 포함되어 있어 JSON 데이터에 json.dumps()를 사용할 필요가 없습니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_native_uuid*: bool* *= False***
    드라이버가 SQL UUID 데이터 타입에 대해 Python UUID() 객체를 네이티브로 처리하는지 나타냅니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_sane_multi_rowcount*: bool* *= True***
    executemany를 통해 실행될 때 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_sane_rowcount*: bool* *= True***
    방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_sane_rowcount_returning**
    RETURNING을 사용 중이더라도 이 방언이 올바른 rowcount를 지원하면 True입니다.

    RETURNING을 지원하지 않는 방언의 경우 이는 `supports_sane_rowcount`의 동의어입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_sequences*: bool* *= False***
    방언이 CREATE SEQUENCE 또는 이와 비슷한 것을 지원하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_server_side_cursors*: generic_fn_descriptor[bool] | bool* *= False***
    방언이 서버 측 커서를 지원하는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_simple_order_by_label*: bool* *= True***
    대상 데이터베이스가 ORDER BY <labelname>을 지원합니다. 여기서 <labelname>은 SELECT의 열 절에 있는 레이블을 참조합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)supports_statement_cache*: bool* *= True***
    이 방언이 캐싱을 지원하는지 나타냅니다.

    문 캐싱과 호환되는 모든 방언은 이를 지원하는 각 방언 클래스와 서브클래스에 이 플래그를 직접 True로 설정해야 합니다. SQLAlchemy는 문 캐싱을 사용하기 전에 이 플래그가 각 방언 서브클래스에 로컬로 존재하는지 테스트합니다. 이는 SQL 문 캐싱을 준수하는지 아직 완전히 테스트되지 않은 레거시 또는 새 방언에 안전성을 제공하기 위한 것입니다.

    버전 1.4.5에 추가.

    더 보기

    [서드파티 방언의 캐싱](connections.md#engine-thirdparty-caching)

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)tuple_in_values*: bool* *= False***
    대상 데이터베이스가 튜플 IN, 즉 (x, y) IN ((q, p), (r, z))를 지원합니다

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)type_compiler*: Any***
    레거시입니다. 클래스 수준에서는 TypeCompiler 클래스이고 인스턴스 수준에서는 TypeCompiler 인스턴스입니다.

    대신 type_compiler_instance를 참조하세요.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)type_compiler_cls**
    [`GenericTypeCompiler`](#sqlalchemy.sql.compiler.GenericTypeCompiler "sqlalchemy.sql.compiler.GenericTypeCompiler")의 별칭

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)type_compiler_instance*: TypeCompiler***
    SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스의 인스턴스

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)type_descriptor(*typeobj*)**
    types 모듈에서 온 제네릭 객체가 주어지면 데이터베이스별 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 제공합니다.

    이 메서드는 `colspecs`라는 딕셔너리를 클래스 또는 인스턴스 수준 변수로 찾아 `adapt_type()`에 전달합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)update_executemany_returning*: bool* *= False***
    방언이 executemany와 함께 UPDATE..RETURNING을 지원합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)update_returning*: bool* *= False***
    방언이 UPDATE와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)update_returning_multifrom*: bool* *= False***
    방언이 UPDATE..FROM과 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)use_insertmanyvalues*: bool* *= False***
    True이면 가능한 경우 `insert_executemany_returning` 동작을 허용하기 위해 “insertmanyvalues” 기능을 사용해야 함을 나타냅니다.

    실제로 이를 True로 설정하는 것은 다음을 의미합니다.

    `supports_multivalues_insert`, `insert_returning`, `use_insertmanyvalues`가 모두 True이면, SQL 컴파일러는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 `ExecuteStyle.INSERTMANYVALUES` 실행으로 해석할 INSERT를 생성합니다. 이 실행은 단일 행 INSERT 문을 여러 VALUES 절이 있도록 다시 작성하고, 많은 수의 행이 주어지면 일련의 묶음에 대해 문을 여러 번 실행하여 RETURNING과 함께 많은 행을 INSERT할 수 있게 합니다.

    이 매개변수는 기본 방언에서 False이며, SQLAlchemy 내부 방언인 SQLite, MySQL/MariaDB, PostgreSQL, SQL Server에서는 True로 설정됩니다. 네이티브 “RETURNING이 있는 executemany” 지원을 제공하고 `supports_multivalues_insert`도 지원하지 않는 Oracle Database에서는 False로 유지됩니다. MySQL/MariaDB의 경우 RETURNING을 지원하지 않는 MySQL 방언은 `insert_executemany_returning`을 True로 보고하지 않습니다.

    버전 2.0에 추가.

    더 보기

    [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

  ***attribute* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)use_insertmanyvalues_wo_returning*: bool* *= False***
    True이고 use_insertmanyvalues도 True이면, RETURNING을 포함하지 않는 INSERT 문도 “insertmanyvalues”를 사용합니다.

    버전 2.0에 추가.

    더 보기

    [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

  ***method* [`sqlalchemy.engine.default.DefaultDialect.`](#sqlalchemy.engine.default.DefaultDialect)validate_identifier(*ident: str*) → None**
    식별자 이름의 유효성을 검사하고, 유효하지 않으면 예외를 발생시킵니다

***class* sqlalchemy.engine.Dialect**
  *상속 원본*: `sqlalchemy.event.registry.EventTarget`

  특정 데이터베이스와 DB-API 조합의 동작을 정의합니다.

  메타데이터 정의, SQL 쿼리 생성, 실행, 결과 집합 처리 또는 데이터베이스마다 다른 그 밖의 모든 측면은 Dialect라는 일반적인 범주 아래에 정의됩니다. Dialect는 ExecutionContext, Compiled, DefaultGenerator, TypeEngine을 포함한 다른 데이터베이스별 객체 구현의 팩토리 역할을 합니다.

  참고

  서드 파티 방언은 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 직접 서브클래싱해서는 안 됩니다. 대신 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect") 또는 그 하위 클래스를 서브클래싱하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [aggregate_order_by_style](#sqlalchemy.engine.Dialect.aggregate_order_by_style) | 임의의 집계 함수에 대해 지원되는 ORDER BY 스타일 |
  | [bind_typing](#sqlalchemy.engine.Dialect.bind_typing) | 바인딩된 매개변수의 타입 정보를 데이터베이스 및/또는 드라이버에 전달하는 수단을 정의합니다. |
  | [colspecs](#sqlalchemy.engine.Dialect.colspecs) | sqlalchemy.types의 TypeEngine 클래스에서 방언 클래스에 특정한 서브클래스로 매핑된 딕셔너리입니다. 이 딕셔너리는 클래스 수준 전용이며 방언 인스턴스 자체에서 접근하지 않습니다. |
  | [connect](#sqlalchemy.engine.Dialect.connect)() | 이 방언의 DBAPI를 사용하여 연결을 설정합니다. |
  | [construct_arguments](#sqlalchemy.engine.Dialect.construct_arguments) | 다양한 SQLAlchemy 구성 요소, 일반적으로 스키마 항목에 대한 선택적 인수 지정자 집합입니다. |
  | [create_connect_args](#sqlalchemy.engine.Dialect.create_connect_args)() | DB-API와 호환되는 연결 인수를 만듭니다. |
  | [create_xid](#sqlalchemy.engine.Dialect.create_xid)() | 2단계 트랜잭션 ID를 생성합니다. |
  | [cte_follows_insert](#sqlalchemy.engine.Dialect.cte_follows_insert) | 대상 데이터베이스는 INSERT 문이 있는 CTE가 주어지면 CTE가 INSERT 아래에 있어야 합니다 |
  | [dbapi](#sqlalchemy.engine.Dialect.dbapi) | DBAPI 모듈 객체 자체에 대한 참조입니다. |
  | [dbapi_exception_translation_map](#sqlalchemy.engine.Dialect.dbapi_exception_translation_map) | pep-249 예외의 이름(“IntegrityError”, “OperationalError” 등)을 값으로, 대체 클래스 이름을 키로 포함하는 이름의 딕셔너리이며, DBAPI에 참조되는 이름과 다른 이름의 예외 클래스가 있는 경우(예: IntegrityError = MyException)를 지원하기 위한 것입니다. 대부분의 경우 이 딕셔너리는 비어 있습니다. |
  | [dbapi_version](#sqlalchemy.engine.Dialect.dbapi_version) | 사용 중인 DBAPI의 버전 번호입니다. |
  | [ddl_compiler](#sqlalchemy.engine.Dialect.ddl_compiler) | DDL 문을 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스 |
  | [default_isolation_level](#sqlalchemy.engine.Dialect.default_isolation_level) | 새 연결에 암묵적으로 존재하는 격리 수준 |
  | [default_metavalue_token](#sqlalchemy.engine.Dialect.default_metavalue_token) | INSERT… VALUES (DEFAULT) 구문에서 괄호 안에 넣을 토큰입니다. |
  | [default_schema_name](#sqlalchemy.engine.Dialect.default_schema_name) | 기본 스키마의 이름입니다. 이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다. |
  | [default_sequence_base](#sqlalchemy.engine.Dialect.default_sequence_base) | CREATE SEQUENCE DDL 문의 “START WITH” 부분으로 렌더링될 기본값입니다. |
  | [delete_executemany_returning](#sqlalchemy.engine.Dialect.delete_executemany_returning) | 방언이 executemany와 함께 DELETE..RETURNING을 지원합니다. |
  | [delete_returning](#sqlalchemy.engine.Dialect.delete_returning) | 방언이 DELETE와 함께 RETURNING을 지원하는지 여부 |
  | [delete_returning_multifrom](#sqlalchemy.engine.Dialect.delete_returning_multifrom) | 방언이 DELETE..FROM과 함께 RETURNING을 지원하는지 여부 |
  | [denormalize_name](#sqlalchemy.engine.Dialect.denormalize_name)() | 주어진 이름이 모두 소문자이면 백엔드에 맞게 대소문자를 구분하지 않는 식별자로 변환합니다. |
  | [detect_autocommit_setting](#sqlalchemy.engine.Dialect.detect_autocommit_setting)() | DBAPI 연결의 현재 자동 커밋 설정을 감지합니다. |
  | [dialect_injects_custom_json_deserializer](#sqlalchemy.engine.Dialect.dialect_injects_custom_json_deserializer) | 대상 방언은 사용자 정의 _json_deserializer가 주어지면, JSON 데이터를 타입이 처리할 문자열로 반환받지 않고 이 핸들러를 연결/커서 수준에서 주입해야 합니다 |
  | [div_is_floordiv](#sqlalchemy.engine.Dialect.div_is_floordiv) | 대상 데이터베이스가 / 나눗셈 연산자를 “내림 나눗셈”으로 처리합니다 |
  | [do_begin](#sqlalchemy.engine.Dialect.do_begin)() | DB-API 연결이 주어지면 `connection.begin()`의 구현을 제공합니다. |
  | [do_begin_twophase](#sqlalchemy.engine.Dialect.do_begin_twophase)() | 주어진 연결에서 2단계 트랜잭션을 시작합니다. |
  | [do_close](#sqlalchemy.engine.Dialect.do_close)() | DBAPI 연결이 주어지면 `connection.close()`의 구현을 제공합니다. |
  | [do_commit](#sqlalchemy.engine.Dialect.do_commit)() | DB-API 연결이 주어지면 `connection.commit()`의 구현을 제공합니다. |
  | [do_commit_twophase](#sqlalchemy.engine.Dialect.do_commit_twophase)() | 주어진 연결에서 2단계 트랜잭션을 커밋합니다. |
  | [do_execute](#sqlalchemy.engine.Dialect.do_execute)() | `cursor.execute(statement, parameters)`의 구현을 제공합니다. |
  | [do_execute_no_params](#sqlalchemy.engine.Dialect.do_execute_no_params)() | `cursor.execute(statement)`의 구현을 제공합니다. |
  | [do_executemany](#sqlalchemy.engine.Dialect.do_executemany)() | `cursor.executemany(statement, parameters)`의 구현을 제공합니다. |
  | [do_ping](#sqlalchemy.engine.Dialect.do_ping)() | DBAPI 연결에 ping을 보내고 연결을 사용할 수 있으면 True를 반환합니다. |
  | [do_prepare_twophase](#sqlalchemy.engine.Dialect.do_prepare_twophase)() | 주어진 연결에서 2단계 트랜잭션을 준비합니다. |
  | [do_recover_twophase](#sqlalchemy.engine.Dialect.do_recover_twophase)() | 주어진 연결에서 커밋되지 않은 준비된 2단계 트랜잭션 식별자 리스트를 복구합니다. |
  | [do_release_savepoint](#sqlalchemy.engine.Dialect.do_release_savepoint)() | 연결에서 이름이 있는 세이브포인트를 해제합니다. |
  | [do_rollback](#sqlalchemy.engine.Dialect.do_rollback)() | DB-API 연결이 주어지면 `connection.rollback()`의 구현을 제공합니다. |
  | [do_rollback_to_savepoint](#sqlalchemy.engine.Dialect.do_rollback_to_savepoint)() | 연결을 이름이 있는 세이브포인트로 롤백합니다. |
  | [do_rollback_twophase](#sqlalchemy.engine.Dialect.do_rollback_twophase)() | 주어진 연결에서 2단계 트랜잭션을 롤백합니다. |
  | [do_savepoint](#sqlalchemy.engine.Dialect.do_savepoint)() | 주어진 이름으로 세이브포인트를 생성합니다. |
  | [do_set_input_sizes](#sqlalchemy.engine.Dialect.do_set_input_sizes)() | 적절한 인수와 함께 cursor.setinputsizes() 메서드를 호출합니다 |
  | [do_terminate](#sqlalchemy.engine.Dialect.do_terminate)() | DBAPI 연결이 주어지면 가능한 한 블로킹하지 않으려고 하는 `connection.close()`의 구현을 제공합니다. |
  | [driver](#sqlalchemy.engine.Dialect.driver) | 방언의 DBAPI를 식별하는 이름 |
  | [engine_config_types](#sqlalchemy.engine.Dialect.engine_config_types) | 엔진 구성에 있을 수 있는 문자열 키를 타입 변환 함수에 연결한 매핑입니다. |
  | [engine_created](#sqlalchemy.engine.Dialect.engine_created)() | 최종 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환하기 전에 호출되는 편의 훅입니다. |
  | [exclude_set_input_sizes](#sqlalchemy.engine.Dialect.exclude_set_input_sizes) | 자동 cursor.setinputsizes() 호출에서 제외해야 하는 DBAPI 타입 객체의 집합입니다. |
  | [execute_sequence_format](#sqlalchemy.engine.Dialect.execute_sequence_format) | cursor.execute()가 두 번째 인수로 받는 것에 따라 ‘tuple’ 또는 ‘list’ 타입입니다(드라이버마다 다릅니다). |
  | [execution_ctx_cls](#sqlalchemy.engine.Dialect.execution_ctx_cls) | 문 실행을 처리하는 데 사용되는 [`ExecutionContext`](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") 클래스 |
  | [favor_returning_over_lastrowid](#sqlalchemy.engine.Dialect.favor_returning_over_lastrowid) | lastrowid와 RETURNING 삽입 전략을 모두 지원하는 백엔드에서, 단순한 단일 정수 기본 키 삽입에 RETURNING을 우선 사용합니다. |
  | [get_async_dialect_cls](#sqlalchemy.engine.Dialect.get_async_dialect_cls)() | URL이 주어지면 비동기 엔진이 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다. |
  | [get_check_constraints](#sqlalchemy.engine.Dialect.get_check_constraints)() | `table_name`의 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_columns](#sqlalchemy.engine.Dialect.get_columns)() | `table_name`의 열에 관한 정보를 반환합니다. |
  | [get_default_isolation_level](#sqlalchemy.engine.Dialect.get_default_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 반환하거나, 조회할 수 없으면 기본 격리 수준을 반환합니다. |
  | [get_dialect_cls](#sqlalchemy.engine.Dialect.get_dialect_cls)() | URL이 주어지면 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다. |
  | [get_dialect_pool_class](#sqlalchemy.engine.Dialect.get_dialect_pool_class)() | 주어진 URL에 사용할 Pool 클래스를 반환합니다 |
  | [get_driver_connection](#sqlalchemy.engine.Dialect.get_driver_connection)() | 외부 드라이버 패키지가 반환한 그대로의 연결 객체를 반환합니다. |
  | [get_foreign_keys](#sqlalchemy.engine.Dialect.get_foreign_keys)() | `table_name`의 외래 키에 관한 정보를 반환합니다. |
  | [get_indexes](#sqlalchemy.engine.Dialect.get_indexes)() | `table_name`의 인덱스에 관한 정보를 반환합니다. |
  | [get_isolation_level](#sqlalchemy.engine.Dialect.get_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 반환합니다. |
  | [get_isolation_level_values](#sqlalchemy.engine.Dialect.get_isolation_level_values)() | 이 방언이 받는 문자열 격리 수준 이름의 시퀀스를 반환합니다. |
  | [get_materialized_view_names](#sqlalchemy.engine.Dialect.get_materialized_view_names)() | 데이터베이스에서 사용할 수 있는 모든 구체화된 뷰 이름의 리스트를 반환합니다. |
  | [get_multi_check_constraints](#sqlalchemy.engine.Dialect.get_multi_check_constraints)() | 주어진 `schema`의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_columns](#sqlalchemy.engine.Dialect.get_multi_columns)() | 주어진 `schema`의 모든 테이블에 있는 열에 관한 정보를 반환합니다. |
  | [get_multi_foreign_keys](#sqlalchemy.engine.Dialect.get_multi_foreign_keys)() | 주어진 `schema`의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다. |
  | [get_multi_indexes](#sqlalchemy.engine.Dialect.get_multi_indexes)() | 주어진 `schema`의 모든 테이블에 있는 인덱스에 관한 정보를 반환합니다. |
  | [get_multi_pk_constraint](#sqlalchemy.engine.Dialect.get_multi_pk_constraint)() | 주어진 `schema`의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_table_comment](#sqlalchemy.engine.Dialect.get_multi_table_comment)() | 주어진 `schema`의 모든 테이블에 있는 테이블 주석에 관한 정보를 반환합니다. |
  | [get_multi_table_options](#sqlalchemy.engine.Dialect.get_multi_table_options)() | 주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_multi_unique_constraints](#sqlalchemy.engine.Dialect.get_multi_unique_constraints)() | 주어진 `schema`의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_pk_constraint](#sqlalchemy.engine.Dialect.get_pk_constraint)() | table_name의 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_schema_names](#sqlalchemy.engine.Dialect.get_schema_names)() | 데이터베이스에서 사용할 수 있는 모든 스키마 이름의 리스트를 반환합니다. |
  | [get_sequence_names](#sqlalchemy.engine.Dialect.get_sequence_names)() | 데이터베이스에서 사용할 수 있는 모든 시퀀스 이름의 리스트를 반환합니다. |
  | [get_table_comment](#sqlalchemy.engine.Dialect.get_table_comment)() | `table_name`으로 식별되는 테이블의 “주석”을 반환합니다. |
  | [get_table_names](#sqlalchemy.engine.Dialect.get_table_names)() | `schema`의 테이블 이름 리스트를 반환합니다. |
  | [get_table_options](#sqlalchemy.engine.Dialect.get_table_options)() | `table_name`이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_temp_table_names](#sqlalchemy.engine.Dialect.get_temp_table_names)() | 기반 백엔드가 지원하면 주어진 연결의 임시 테이블 이름 리스트를 반환합니다. |
  | [get_temp_view_names](#sqlalchemy.engine.Dialect.get_temp_view_names)() | 기반 백엔드가 지원하면 주어진 연결의 임시 뷰 이름 리스트를 반환합니다. |
  | [get_unique_constraints](#sqlalchemy.engine.Dialect.get_unique_constraints)() | `table_name`의 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_view_definition](#sqlalchemy.engine.Dialect.get_view_definition)() | 일반 또는 구체화된 뷰 정의를 반환합니다. |
  | [get_view_names](#sqlalchemy.engine.Dialect.get_view_names)() | 데이터베이스에서 사용할 수 있는, 구체화되지 않은 모든 뷰 이름의 리스트를 반환합니다. |
  | [has_index](#sqlalchemy.engine.Dialect.has_index)() | 데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다. |
  | [has_multi_table](#sqlalchemy.engine.Dialect.has_multi_table)() | 방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰 리스트가 존재하는지 확인합니다. |
  | [has_schema](#sqlalchemy.engine.Dialect.has_schema)() | 데이터베이스에 특정 스키마 이름이 존재하는지 확인합니다. |
  | [has_sequence](#sqlalchemy.engine.Dialect.has_sequence)() | 데이터베이스에 특정 시퀀스가 존재하는지 확인합니다. |
  | [has_table](#sqlalchemy.engine.Dialect.has_table)() | 방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰가 존재하는지 확인합니다. |
  | [has_terminate](#sqlalchemy.engine.Dialect.has_terminate) | 이 방언에 블로킹하거나 await할 필요가 없는 별도의 “terminate” 구현이 있는지 여부입니다. |
  | [identifier_preparer](#sqlalchemy.engine.Dialect.identifier_preparer) | 이 요소는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 생성되면 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 인스턴스를 참조합니다. |
  | [import_dbapi](#sqlalchemy.engine.Dialect.import_dbapi)() | 이 방언이 사용하는 DBAPI 모듈을 임포트합니다. |
  | [include_set_input_sizes](#sqlalchemy.engine.Dialect.include_set_input_sizes) | 자동 cursor.setinputsizes() 호출에 포함해야 하는 DBAPI 타입 객체의 집합입니다. |
  | [initialize](#sqlalchemy.engine.Dialect.initialize)() | 연결과 함께 전략에 따라 방언을 생성하는 동안 호출됩니다. |
  | [inline_comments](#sqlalchemy.engine.Dialect.inline_comments) | 방언이 Table 또는 Column의 정의와 인라인인 주석 DDL을 지원함을 나타냅니다. False이면 테이블과 열의 주석을 설정하는 데 ALTER를 사용해야 함을 암시합니다. |
  | [insert_executemany_returning](#sqlalchemy.engine.Dialect.insert_executemany_returning) | dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다. |
  | [insert_executemany_returning_sort_by_parameter_order](#sqlalchemy.engine.Dialect.insert_executemany_returning_sort_by_parameter_order) | [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수를 설정한 상태로 dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다. |
  | [insert_returning](#sqlalchemy.engine.Dialect.insert_returning) | 방언이 INSERT와 함께 RETURNING을 지원하는지 여부 |
  | [insertmanyvalues_implicit_sentinel](#sqlalchemy.engine.Dialect.insertmanyvalues_implicit_sentinel) | 자동 증가 정수 기본 키를 INSERT된 행의 정렬 기준으로 안정적으로 사용할 수 있는 형태의 대량 INSERT를 데이터베이스가 지원함을 나타내는 옵션입니다. |
  | [insertmanyvalues_max_parameters](#sqlalchemy.engine.Dialect.insertmanyvalues_max_parameters) | insertmanyvalues_page_size의 대안이며, 문에 있는 총 매개변수 수를 기반으로 페이지 크기를 추가로 제한합니다. |
  | [insertmanyvalues_page_size](#sqlalchemy.engine.Dialect.insertmanyvalues_page_size) | `ExecuteStyle.INSERTMANYVALUES` 실행에서 개별 INSERT..VALUES() 문에 렌더링할 행의 수입니다. |
  | [is_async](#sqlalchemy.engine.Dialect.is_async) | 이 방언이 asyncio용인지 여부입니다. |
  | [is_disconnect](#sqlalchemy.engine.Dialect.is_disconnect)() | 주어진 DB-API 오류가 유효하지 않은 연결을 나타내면 True를 반환합니다 |
  | [label_length](#sqlalchemy.engine.Dialect.label_length) | SQL 레이블에 대한 선택적 사용자 정의 최대 길이 |
  | [load_provisioning](#sqlalchemy.engine.Dialect.load_provisioning)() | 이 방언의 provision.py 모듈을 설정합니다. |
  | [loaded_dbapi](#sqlalchemy.engine.Dialect.loaded_dbapi) | .dbapi와 같지만 None인 경우가 없습니다. DBAPI가 설정되지 않았으면 오류를 발생시킵니다. |
  | [max_constraint_name_length](#sqlalchemy.engine.Dialect.max_constraint_name_length) | `max_identifier_length`와 다른 경우 제약 조건 이름의 최대 길이입니다. |
  | [max_identifier_length](#sqlalchemy.engine.Dialect.max_identifier_length) | 식별자 이름의 최대 길이입니다. |
  | [max_index_name_length](#sqlalchemy.engine.Dialect.max_index_name_length) | `max_identifier_length`와 다른 경우 인덱스 이름의 최대 길이입니다. |
  | [min_year_for_type](#sqlalchemy.engine.Dialect.min_year_for_type)() | 주어진 날짜 또는 날짜/시간 타입에 대해 데이터베이스가 받는 가장 이른 연도를 반환합니다. |
  | [minimum_dbapi_version](#sqlalchemy.engine.Dialect.minimum_dbapi_version) | 이 방언이 지원하는 DBAPI의 최소 버전입니다. |
  | [name](#sqlalchemy.engine.Dialect.name) | DBAPI에 중립적인 관점에서 방언을 식별하는 이름(예: ‘sqlite’) |
  | [normalize_name](#sqlalchemy.engine.Dialect.normalize_name)() | 주어진 이름이 대소문자를 구분하지 않는 것으로 감지되면 소문자로 변환합니다. |
  | [on_connect](#sqlalchemy.engine.Dialect.on_connect)() | 새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다. |
  | [on_connect_url](#sqlalchemy.engine.Dialect.on_connect_url)() | 새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다. |
  | [paramstyle](#sqlalchemy.engine.Dialect.paramstyle) | 사용할 paramstyle(일부 DB-API는 여러 paramstyle을 지원합니다). |
  | [positional](#sqlalchemy.engine.Dialect.positional) | 이 Dialect의 paramstyle이 위치 기반이면 True입니다. |
  | [preexecute_autoincrement_sequences](#sqlalchemy.engine.Dialect.preexecute_autoincrement_sequences) | RETURNING을 사용하지 않는 경우, 값을 얻기 위해 ‘암묵적’ 기본 키 함수를 별도로 실행해야 하면 True입니다. |
  | [preparer](#sqlalchemy.engine.Dialect.preparer) | 식별자에 따옴표를 붙이는 데 사용되는 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer") 클래스입니다. |
  | [reflection_options](#sqlalchemy.engine.Dialect.reflection_options) | [`Table.autoload_with`](metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 사용할 때 “리플렉션 옵션”으로 전달될, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 설정할 수 있는 키워드 인수를 나타내는 문자열 이름의 시퀀스입니다. |
  | [requires_name_normalize](#sqlalchemy.engine.Dialect.requires_name_normalize) | 심볼 이름이 데이터베이스 안에서 대소문자를 구분하지 않는 경우 데이터베이스가 대문자로 반환함을 나타냅니다. True이면 normalize_name() 및 denormalize_name() 메서드를 제공해야 합니다. |
  | [reset_isolation_level](#sqlalchemy.engine.Dialect.reset_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 기본값으로 되돌립니다. |
  | [retrieve_dbapi_version](#sqlalchemy.engine.Dialect.retrieve_dbapi_version)() | 주어진 DBAPI 모듈의 버전을 반환합니다. |
  | [returns_native_bytes](#sqlalchemy.engine.Dialect.returns_native_bytes) | 드라이버가 SQL “바이너리” 데이터 타입에 대해 Python bytes() 객체를 네이티브로 반환하는지 나타냅니다. |
  | [sequences_optional](#sqlalchemy.engine.Dialect.sequences_optional) | True이면 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소의 [`Sequence.optional`](defaults.md#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 매개변수가 CREATE SEQUENCE를 생성하지 않도록 알려야 하는지 나타냅니다. 시퀀스를 지원하는 방언에만 적용됩니다. 현재는 다른 백엔드에서 사용하기 위해 Sequence()를 지정하는 열에 PostgreSQL SERIAL을 사용할 수 있게 하는 데만 사용됩니다. |
  | [server_side_cursors](#sqlalchemy.engine.Dialect.server_side_cursors) | 사용 중단되었습니다. 방언이 기본적으로 서버 측 커서를 사용하려고 해야 하는지 나타냅니다 |
  | [server_version_info](#sqlalchemy.engine.Dialect.server_version_info) | 사용 중인 DB 백엔드의 버전 번호를 포함하는 튜플입니다. |
  | [set_connection_execution_options](#sqlalchemy.engine.Dialect.set_connection_execution_options)() | 주어진 연결에 대한 실행 옵션을 설정합니다. |
  | [set_engine_execution_options](#sqlalchemy.engine.Dialect.set_engine_execution_options)() | 주어진 엔진에 대한 실행 옵션을 설정합니다. |
  | [set_isolation_level](#sqlalchemy.engine.Dialect.set_isolation_level)() | DBAPI 연결이 주어지면 격리 수준을 설정합니다. |
  | [skip_autocommit_rollback](#sqlalchemy.engine.Dialect.skip_autocommit_rollback) | [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수가 설정되었는지 여부입니다. |
  | [statement_compiler](#sqlalchemy.engine.Dialect.statement_compiler) | SQL 문을 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스 |
  | [supports_alter](#sqlalchemy.engine.Dialect.supports_alter) | 데이터베이스가 `ALTER TABLE`을 지원하면 `True`입니다. 특정 상황에서 외래 키 제약 조건을 생성하는 데만 사용됩니다 |
  | [supports_comments](#sqlalchemy.engine.Dialect.supports_comments) | 방언이 테이블과 열에 대한 주석 DDL을 지원함을 나타냅니다. |
  | [supports_constraint_comments](#sqlalchemy.engine.Dialect.supports_constraint_comments) | 방언이 제약 조건에 대한 주석 DDL을 지원하는지 나타냅니다. |
  | [supports_default_metavalue](#sqlalchemy.engine.Dialect.supports_default_metavalue) | 방언이 INSERT…(col) VALUES (DEFAULT) 구문을 지원합니다. |
  | [supports_default_values](#sqlalchemy.engine.Dialect.supports_default_values) | 방언이 INSERT… DEFAULT VALUES 구문을 지원합니다 |
  | [supports_empty_insert](#sqlalchemy.engine.Dialect.supports_empty_insert) | 방언이 INSERT () VALUES (), 즉 열이 없는 일반 INSERT를 지원합니다. |
  | [supports_identity_columns](#sqlalchemy.engine.Dialect.supports_identity_columns) | 대상 데이터베이스가 IDENTITY를 지원합니다 |
  | [supports_multivalues_insert](#sqlalchemy.engine.Dialect.supports_multivalues_insert) | 대상 데이터베이스가 여러 값 집합이 있는 INSERT…VALUES를 지원합니다. 즉 INSERT INTO table (cols) VALUES (…), (…), (…), … |
  | [supports_native_boolean](#sqlalchemy.engine.Dialect.supports_native_boolean) | 방언이 네이티브 불리언 구성 요소를 지원하는지 나타냅니다. 이는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다. |
  | [supports_native_decimal](#sqlalchemy.engine.Dialect.supports_native_decimal) | 정밀도가 있는 숫자 타입에 대해 Decimal 객체가 처리되고 반환되는지, 아니면 float가 반환되는지 나타냅니다 |
  | [supports_native_enum](#sqlalchemy.engine.Dialect.supports_native_enum) | 방언이 네이티브 ENUM 구성 요소를 지원하는지 나타냅니다. 이는 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입을 “네이티브” 모드로 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다. |
  | [supports_native_json_deserialization](#sqlalchemy.engine.Dialect.supports_native_json_deserialization) | 대상 방언에 네이티브 JSON 역직렬화기가 포함되어 있어 JSON 데이터에 json.loads()를 사용할 필요가 없습니다 |
  | [supports_native_json_serialization](#sqlalchemy.engine.Dialect.supports_native_json_serialization) | 대상 방언에 네이티브 JSON 직렬화기가 포함되어 있어 JSON 데이터에 json.dumps()를 사용할 필요가 없습니다 |
  | [supports_native_uuid](#sqlalchemy.engine.Dialect.supports_native_uuid) | 드라이버가 SQL UUID 데이터 타입에 대해 Python UUID() 객체를 네이티브로 처리하는지 나타냅니다. |
  | [supports_sane_multi_rowcount](#sqlalchemy.engine.Dialect.supports_sane_multi_rowcount) | executemany를 통해 실행될 때 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다. |
  | [supports_sane_rowcount](#sqlalchemy.engine.Dialect.supports_sane_rowcount) | 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다. |
  | [supports_sequences](#sqlalchemy.engine.Dialect.supports_sequences) | 방언이 CREATE SEQUENCE 또는 이와 비슷한 것을 지원하는지 나타냅니다. |
  | [supports_server_side_cursors](#sqlalchemy.engine.Dialect.supports_server_side_cursors) | 방언이 서버 측 커서를 지원하는지 나타냅니다 |
  | [supports_simple_order_by_label](#sqlalchemy.engine.Dialect.supports_simple_order_by_label) | 대상 데이터베이스가 ORDER BY <labelname>을 지원합니다. 여기서 <labelname>은 SELECT의 열 절에 있는 레이블을 참조합니다 |
  | [supports_statement_cache](#sqlalchemy.engine.Dialect.supports_statement_cache) | 이 방언이 캐싱을 지원하는지 나타냅니다. |
  | [tuple_in_values](#sqlalchemy.engine.Dialect.tuple_in_values) | 대상 데이터베이스가 튜플 IN, 즉 (x, y) IN ((q, p), (r, z))를 지원합니다 |
  | [type_compiler](#sqlalchemy.engine.Dialect.type_compiler) | 레거시입니다. 클래스 수준에서는 TypeCompiler 클래스이고 인스턴스 수준에서는 TypeCompiler 인스턴스입니다. |
  | [type_compiler_cls](#sqlalchemy.engine.Dialect.type_compiler_cls) | SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스 |
  | [type_compiler_instance](#sqlalchemy.engine.Dialect.type_compiler_instance) | SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스의 인스턴스 |
  | [type_descriptor](#sqlalchemy.engine.Dialect.type_descriptor)() | 제네릭 타입을 방언별 타입으로 변환합니다. |
  | [update_executemany_returning](#sqlalchemy.engine.Dialect.update_executemany_returning) | 방언이 executemany와 함께 UPDATE..RETURNING을 지원합니다. |
  | [update_returning](#sqlalchemy.engine.Dialect.update_returning) | 방언이 UPDATE와 함께 RETURNING을 지원하는지 여부 |
  | [update_returning_multifrom](#sqlalchemy.engine.Dialect.update_returning_multifrom) | 방언이 UPDATE..FROM과 함께 RETURNING을 지원하는지 여부 |
  | [use_insertmanyvalues](#sqlalchemy.engine.Dialect.use_insertmanyvalues) | True이면 가능한 경우 `insert_executemany_returning` 동작을 허용하기 위해 “insertmanyvalues” 기능을 사용해야 함을 나타냅니다. |
  | [use_insertmanyvalues_wo_returning](#sqlalchemy.engine.Dialect.use_insertmanyvalues_wo_returning) | True이고 use_insertmanyvalues도 True이면, RETURNING을 포함하지 않는 INSERT 문도 “insertmanyvalues”를 사용합니다. |
  | [validate_identifier](#sqlalchemy.engine.Dialect.validate_identifier)() | 식별자 이름의 유효성을 검사하고, 유효하지 않으면 예외를 발생시킵니다 |

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)aggregate_order_by_style*: AggregateOrderByStyle***
    임의의 집계 함수에 대해 지원되는 ORDER BY 스타일

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)bind_typing *= 1***
    바인딩된 매개변수의 타입 정보를 데이터베이스 및/또는 드라이버에 전달하는 수단을 정의합니다.

    값은 [`BindTyping`](#sqlalchemy.engine.BindTyping "sqlalchemy.engine.BindTyping")을 참고하세요.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)colspecs*: MutableMapping[Type[[TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]], Type[[TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]]]***
    sqlalchemy.types의 TypeEngine 클래스에서 방언 클래스에 특정한 서브클래스로 매핑된 딕셔너리입니다. 이 딕셔너리는 클래스 수준 전용이며 방언 인스턴스 자체에서 접근하지 않습니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)connect(cargs: Any*, *cparams: Any*) → [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")**
    이 방언의 DBAPI를 사용하여 연결을 설정합니다.

    이 메서드의 기본 구현은 다음과 같습니다:

    ```python
    def connect(self, *cargs, **cparams):
        return self.dbapi.connect(*cargs, **cparams)
    ```

    `*cargs, **cparams` 매개변수는 이 방언의 [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 직접 생성됩니다.

    이 메서드는 DBAPI에서 새 연결을 확보할 때 연결별로 프로그래밍 방식의 단계를 수행해야 하는 방언에 사용할 수 있습니다.

    **매개변수:**
      - ***cargs** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 반환된 위치 매개변수
      - ****cparams** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에서 반환된 키워드 매개변수입니다.

    **반환:**
      일반적으로 [**PEP 249**](https://peps.python.org/pep-0249/) 모듈 수준 `.connect()` 함수에서 온 DBAPI 연결입니다.

    더 보기

    [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args")

    [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)construct_arguments*: List[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Type[[SchemaItem](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") | [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")], Mapping[str, Any]]] | None* *= None***
    다양한 SQLAlchemy 구성 요소, 일반적으로 스키마 항목에 대한 선택적 인수 지정자 집합입니다.

    구현하려면 다음과 같이 일련의 튜플로 설정하세요:

    ```python
    construct_arguments = [
        (schema.Index, {"using": False, "where": None, "ops": None}),
    ]
    ```

    위 구성 요소를 PostgreSQL 방언에 설정하면 이제 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소는 키워드 인수 `postgresql_using`, `postgresql_where`, `postgresql_ops`를 받습니다. [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 생성자에 지정된, `postgresql_` 접두사가 붙은 다른 모든 인수는 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킵니다.

    `construct_arguments` 멤버를 포함하지 않는 방언은 인수 유효성 검사 시스템에 참여하지 않습니다. 그러한 방언의 경우, 해당 방언 이름이 접두사로 붙은 인수의 네임스페이스 안에서는 참여하는 모든 구성 요소가 모든 인수 이름을 받습니다. 그 근거는 아직 이 기능을 구현하지 않은 서드 파티 방언이 이전 방식으로 계속 동작하게 하기 위한 것입니다.

    대응하는 DDL 없이 데이터베이스 상태를 나타내지만 리플렉션된 인수 집합에 나타날 수 있어 구성 요소가 무시해야 하는 인수는 기본값으로 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY") 토큰을 활용할 수 있습니다. 이러한 키로 스키마 객체에 전달된 인수는 별도의 읽기 전용 컬렉션 [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")로 전달되며 DDL 렌더링에서 생략해야 합니다.

    버전 2.1에 추가: [`DialectKWArgConst`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst "sqlalchemy.sql.base.DialectKWArgConst")를 추가했습니다.

    더 보기

    [`DialectKWArgs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs "sqlalchemy.sql.base.DialectKWArgs") - [`DefaultDialect.construct_arguments`](#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments")를 소비하는 구현 기본 클래스

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)create_connect_args(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → ConnectArgsType**
    DB-API와 호환되는 연결 인수를 만듭니다.

    [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체가 주어지면 dbapi의 connect 함수에 직접 보내기에 적합한 `(*args, **kwargs)`로 구성된 튜플을 반환합니다. 인수는 [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") 메서드에 전송되고, 이 메서드는 DBAPI 수준 `connect()` 함수를 실행합니다.

    이 메서드는 일반적으로 옵션의 딕셔너리를 생성하기 위해 [`URL.translate_connect_args()`](engines.md#sqlalchemy.engine.URL.translate_connect_args "sqlalchemy.engine.URL.translate_connect_args") 메서드를 활용합니다.

    기본 구현은 다음과 같습니다:

    ```python
    def create_connect_args(self, url):
        opts = url.translate_connect_args()
        opts.update(url.query)
        return ([], opts)
    ```

    **매개변수:**
      **url** – [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체

    **반환:**
      [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") 메서드에 전달될 `(*args, **kwargs)`의 튜플입니다.

    더 보기

    [`URL.translate_connect_args()`](engines.md#sqlalchemy.engine.URL.translate_connect_args "sqlalchemy.engine.URL.translate_connect_args")

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)create_xid() → Any**
    2단계 트랜잭션 ID를 생성합니다.

    이 id는 do_begin_twophase(), do_rollback_twophase(), do_commit_twophase()에 전달됩니다. 형식은 지정되어 있지 않습니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)cte_follows_insert*: bool***
    대상 데이터베이스는 INSERT 문이 있는 CTE가 주어지면 CTE가 INSERT 아래에 있어야 합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)dbapi*: DBAPIModule | None***
    DBAPI 모듈 객체 자체에 대한 참조입니다.

    SQLAlchemy 방언은 클래스 메서드 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")를 사용하여 DBAPI 모듈을 임포트합니다. 그 근거는 실제 DBAPI 드라이버를 설치할 필요 없이 모든 방언 모듈을 임포트하여 SQL 문을 생성하는 데 사용할 수 있게 하기 위한 것입니다. [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용하여 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 생성할 때에만 DBAPI가 임포트됩니다. 그 시점에 생성 과정이 DBAPI 모듈을 이 어트리뷰트에 할당합니다.

    따라서 방언은 필요한 모듈을 임포트하여 반환하는 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")를 구현하고, 방언 코드에서 DBAPI 모듈의 내용을 참조하려면 `self.dbapi`를 참조해야 합니다.

    버전 The에서 변경: [`Dialect.dbapi`](#sqlalchemy.engine.Dialect.dbapi "sqlalchemy.engine.Dialect.dbapi") 어트리뷰트는 DBAPI 모듈에 대한 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스별 참조로만 사용됩니다. 완전히 문서화되지 않았던 이전의 `.Dialect.dbapi()` 클래스 메서드는 사용 중단되었으며 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")로 대체되었습니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)dbapi_exception_translation_map*: Mapping[str, str]* *= {}***
    pep-249 예외의 이름(“IntegrityError”, “OperationalError” 등)을 값으로, 대체 클래스 이름을 키로 포함하는 이름의 딕셔너리이며, DBAPI에 참조되는 이름과 다른 이름의 예외 클래스가 있는 경우(예: IntegrityError = MyException)를 지원하기 위한 것입니다. 대부분의 경우 이 딕셔너리는 비어 있습니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)dbapi_version**
    사용 중인 DBAPI의 버전 번호입니다.

    데이터베이스 서버 자체를 가리키는 [`Dialect.server_version_info`](#sqlalchemy.engine.Dialect.server_version_info "sqlalchemy.engine.Dialect.server_version_info")와 달리, 이 어트리뷰트는 방언이 활용하는 Python DBAPI 모듈의 버전을 가리키며 데이터베이스 연결을 설정하지 않고도 사용할 수 있습니다.

    값은 정수 튜플인 `sqlalchemy.util.VersionInfo`이며, 추가로 `2.0.0rc1`과 같은 사전 릴리스 버전을 최종 릴리스 `(2, 0, 0)`보다 앞서는 것으로 정렬합니다. 일반 정수 튜플과 직접 비교할 수 있습니다:

    ```python
    if dialect.dbapi_version >= (2, 5):
        ...
    ```

    방언은 이 값을 제공하기 위해 [`Dialect.retrieve_dbapi_version()`](#sqlalchemy.engine.Dialect.retrieve_dbapi_version "sqlalchemy.engine.Dialect.retrieve_dbapi_version")만 구현해야 합니다. 이 메서드는 다시 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")의 [`DefaultDialect.dbapi_version`](#sqlalchemy.engine.default.DefaultDialect.dbapi_version "sqlalchemy.engine.default.DefaultDialect.dbapi_version") 구현에서 사용됩니다.

    두 가지 별개의 조건에서 버전을 사용할 수 없습니다.

    - 문을 컴파일하는 데만 사용되는 방언의 경우처럼 방언에 로드된 DBAPI 모듈이 없거나, DBAPI가 자체 버전을 게시하지 않으면 [`NoDBAPILoaded`](exceptions.md#sqlalchemy.exc.NoDBAPILoaded "sqlalchemy.exc.NoDBAPILoaded")가 발생합니다. 어느 쪽도 방언 쪽의 오류가 아닙니다.
    - 방언이 [`Dialect.retrieve_dbapi_version()`](#sqlalchemy.engine.Dialect.retrieve_dbapi_version "sqlalchemy.engine.Dialect.retrieve_dbapi_version")을 전혀 구현하지 않으면 `NotImplementedError`가 발생합니다. 이는 방언 자체를 수정해야 함을 나타냅니다.

    DBAPI를 로드하지 않은 방언을 허용하는 소비 코드는, 수정이 필요한 방언이 계속 드러나도록 전자만 수용해야 합니다:

    ```python
    try:
        dbapi_version = dialect.dbapi_version
    except exc.NoDBAPILoaded:
        dbapi_version = None
    ```

    `hasattr()`는 `NotImplementedError`를 가로채지 않으므로 지원 여부를 테스트하는 데 사용할 수 **없다**는 점에 유의하세요. 또한 이 어트리뷰트를 읽어도 DBAPI 모듈이 임포트되지 않으며, 이미 사용 중인 모듈이 있으면 그에 대해 보고한다는 점에 유의하세요.

    버전은 결정되면 메모이제이션됩니다. 버전을 사용할 수 없는 동안에는 메모이제이션이 이루어지지 않으므로, 방언이 생성된 후 설정된 DBAPI도 여전히 감지됩니다.

    버전 2.1에 추가.

    더 보기

    [`Dialect.retrieve_dbapi_version()`](#sqlalchemy.engine.Dialect.retrieve_dbapi_version "sqlalchemy.engine.Dialect.retrieve_dbapi_version")

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)ddl_compiler*: Type[[DDLCompiler](#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")]***
    DDL 문을 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)default_isolation_level*: IsolationLevel | None***
    새 연결에 암묵적으로 존재하는 격리 수준

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)default_metavalue_token*: str* *= 'DEFAULT'***
    INSERT… VALUES (DEFAULT) 구문에서 괄호 안에 넣을 토큰입니다.

    예를 들어 SQLite의 경우 이는 키워드 “NULL”입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)default_schema_name*: str | None***
    기본 스키마의 이름입니다. 이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)default_sequence_base*: int***
    CREATE SEQUENCE DDL 문의 “START WITH” 부분으로 렌더링될 기본값입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)delete_executemany_returning*: bool***
    방언이 executemany와 함께 DELETE..RETURNING을 지원합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)delete_returning*: bool***
    방언이 DELETE와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)delete_returning_multifrom*: bool***
    방언이 DELETE..FROM과 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)denormalize_name(*name: str*) → str**
    주어진 이름이 모두 소문자이면 백엔드에 맞게 대소문자를 구분하지 않는 식별자로 변환합니다.

    이 메서드는 방언이 requires_name_normalize=True를 정의하는 경우에만 사용됩니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)detect_autocommit_setting(*dbapi_conn: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → bool**
    DBAPI 연결의 현재 자동 커밋 설정을 감지합니다.

    **매개변수:**
      **dbapi_connection** – DBAPI 연결 객체

    **반환:**
      자동 커밋이 활성화되어 있으면 True, 비활성화되어 있으면 False

    **반환 형식:**
      bool

    이 메서드는 주어진 DBAPI 연결을 검사하여 현재 자동 커밋 모드가 활성화되어 있는지 판단합니다. 자동 커밋을 감지하는 구체적인 메커니즘은 데이터베이스 방언과 DBAPI 드라이버에 따라 다르지만, 네트워크 왕복 **없이** 수행해야 합니다.

    참고

    모든 방언이 자동 커밋 감지를 지원하는 것은 아닙니다. 이 기능을 지원하지 않는 방언은 `NotImplementedError`를 발생시킵니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)dialect_injects_custom_json_deserializer*: bool***
    대상 방언은 사용자 정의 _json_deserializer가 주어지면, JSON 데이터를 타입이 처리할 문자열로 반환받지 않고 이 핸들러를 연결/커서 수준에서 주입해야 합니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)div_is_floordiv*: bool***
    대상 데이터베이스가 / 나눗셈 연산자를 “내림 나눗셈”으로 처리합니다

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_begin(*dbapi_connection: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")*) → None**
    DB-API 연결이 주어지면 `connection.begin()`의 구현을 제공합니다.

    DBAPI에는 전용 “begin” 메서드가 없으며 트랜잭션은 암묵적일 것으로 예상됩니다. 이 훅은 이 영역에서 추가 도움이 필요할 수 있는 DBAPI를 위해 제공됩니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_begin_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*) → None**
    주어진 연결에서 2단계 트랜잭션을 시작합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_close(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → None**
    DBAPI 연결이 주어지면 `connection.close()`의 구현을 제공합니다.

    이 훅은 연결이 풀에서 분리되었거나 풀의 일반 용량을 초과하여 반환될 때 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 호출합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_commit(*dbapi_connection: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")*) → None**
    DB-API 연결이 주어지면 `connection.commit()`의 구현을 제공합니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_commit_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*, *is_prepared: bool = True*, *recover: bool = False*) → None**
    주어진 연결에서 2단계 트랜잭션을 커밋합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid
      - **is_prepared** – [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 여부입니다.
      - **recover** – recover 플래그가 전달되었는지 여부입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_execute(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: Sequence[Any] | Mapping[str, Any] | None*, *context: [ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.interfaces.ExecutionContext") | None = None*) → None**
    `cursor.execute(statement, parameters)`의 구현을 제공합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_execute_no_params(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *context: [ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.interfaces.ExecutionContext") | None = None*) → None**
    `cursor.execute(statement)`의 구현을 제공합니다.

    매개변수 컬렉션은 전송하지 않아야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_executemany(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: Sequence[Sequence[Any]] | Sequence[Mapping[str, Any]]*, *context: [ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.interfaces.ExecutionContext") | None = None*) → None**
    `cursor.executemany(statement, parameters)`의 구현을 제공합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_ping(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → bool**
    DBAPI 연결에 ping을 보내고 연결을 사용할 수 있으면 True를 반환합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_prepare_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*) → None**
    주어진 연결에서 2단계 트랜잭션을 준비합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_recover_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*) → List[Any]**
    주어진 연결에서 커밋되지 않은 준비된 2단계 트랜잭션 식별자 리스트를 복구합니다.

    **매개변수:**
      **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_release_savepoint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *name: str*) → None**
    연결에서 이름이 있는 세이브포인트를 해제합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_rollback(*dbapi_connection: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")*) → None**
    DB-API 연결이 주어지면 `connection.rollback()`의 구현을 제공합니다.

    **매개변수:**
      **dbapi_connection** – 일반적으로 `ConnectionFairy` 안에서 프록시되는 DBAPI 연결입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_rollback_to_savepoint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *name: str*) → None**
    연결을 이름이 있는 세이브포인트로 롤백합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_rollback_twophase(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *xid: Any*, *is_prepared: bool = True*, *recover: bool = False*) → None**
    주어진 연결에서 2단계 트랜잭션을 롤백합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **xid** – xid
      - **is_prepared** – [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 여부입니다.
      - **recover** – recover 플래그가 전달되었는지 여부입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_savepoint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *name: str*) → None**
    주어진 이름으로 세이브포인트를 생성합니다.

    **매개변수:**
      - **connection** – a [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection").
      - **name** – 세이브포인트 이름입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_set_input_sizes(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *list_of_tuples: _GenericSetInputSizesType*, *context: [ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → Any**
    적절한 인수와 함께 cursor.setinputsizes() 메서드를 호출합니다

    이 훅은 [`Dialect.bind_typing`](#sqlalchemy.engine.Dialect.bind_typing "sqlalchemy.engine.Dialect.bind_typing") 어트리뷰트가 [`BindTyping.SETINPUTSIZES`](#sqlalchemy.engine.BindTyping.SETINPUTSIZES "sqlalchemy.engine.BindTyping.SETINPUTSIZES") 값으로 설정된 경우 호출됩니다. 매개변수 데이터는 튜플 (paramname, dbtype, sqltype)의 리스트로 전달되며, 여기서 `paramname`은 문에 있는 매개변수의 키이고, `dbtype`은 DBAPI 데이터 타입이며, `sqltype`은 SQLAlchemy 타입입니다. 튜플의 순서는 올바른 매개변수 순서입니다.

    버전 1.4에 추가.

    버전 2.0에서 변경: - setinputsizes mode is now enabled by
    setting [`Dialect.bind_typing`](#sqlalchemy.engine.Dialect.bind_typing "sqlalchemy.engine.Dialect.bind_typing") to
    [`BindTyping.SETINPUTSIZES`](#sqlalchemy.engine.BindTyping.SETINPUTSIZES "sqlalchemy.engine.BindTyping.SETINPUTSIZES"). Dialects which accept
    a `use_setinputsizes` parameter should set this value
    appropriately.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)do_terminate(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → None**
    DBAPI 연결이 주어지면 가능한 한 블로킹하지 않으려고 하는 `connection.close()`의 구현을 제공합니다.

    대부분의 경우 이는 단순히 .close()를 호출하지만, 일부 asyncio 방언의 경우 다른 API 기능을 호출할 수 있습니다.

    이 훅은 연결이 재활용되거나 무효화되었을 때 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 호출합니다.

    버전 1.4.41에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)driver*: str***
    방언의 DBAPI를 식별하는 이름

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)engine_config_types*: Mapping[str, Any]***
    엔진 구성에 있을 수 있는 문자열 키를 타입 변환 함수에 연결한 매핑입니다.

  ***classmethod* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)engine_created(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*) → None**
    최종 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 반환하기 전에 호출되는 편의 훅입니다.

    방언이 [`get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls") 메서드에서 다른 클래스를 반환했으면 훅은 두 클래스 모두에서 호출됩니다. 먼저 [`get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls") 메서드가 반환한 방언 클래스에서 호출된 다음, 메서드가 호출된 클래스에서 호출됩니다.

    이 훅은 방언 및/또는 래퍼가 엔진 또는 그 구성 요소에 특별한 이벤트를 적용하는 데 사용해야 합니다. 특히 방언을 감싸는 클래스가 방언 수준 이벤트를 적용할 수 있게 합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)exclude_set_input_sizes*: Set[Any] | None***
    자동 cursor.setinputsizes() 호출에서 제외해야 하는 DBAPI 타입 객체의 집합입니다.

    이는 bind_typing이 BindTyping.SET_INPUT_SIZES인 경우에만 사용됩니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)execute_sequence_format*: Type[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...]] | Type[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[List[Any]]]***
    cursor.execute()가 두 번째 인수로 받는 것에 따라 ‘tuple’ 또는 ‘list’ 타입입니다(드라이버마다 다릅니다).

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)execution_ctx_cls*: Type[[ExecutionContext](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")]***
    문 실행을 처리하는 데 사용되는 [`ExecutionContext`](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") 클래스

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)favor_returning_over_lastrowid*: bool***
    lastrowid와 RETURNING 삽입 전략을 모두 지원하는 백엔드에서, 단순한 단일 정수 기본 키 삽입에 RETURNING을 우선 사용합니다.

    대부분의 백엔드에서 cursor.lastrowid가 성능이 더 좋은 경향이 있습니다.

  ***classmethod* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_async_dialect_cls(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")]**
    URL이 주어지면 비동기 엔진이 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다.

    기본적으로 이는 [`Dialect.get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls")의 별칭이며 cls를 그대로 반환합니다. `psycopg` 드라이버와 같이 방언이 같은 이름으로 동기 버전과 비동기 버전을 모두 제공하는 경우에 사용할 수 있습니다.

    버전 2에 추가.

    더 보기

    [`Dialect.get_dialect_cls()`](#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls")

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_check_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedCheckConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")]**
    `table_name`의 체크 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 체크 제약 조건 정보를 [`ReflectedCheckConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_check_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_columns(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedColumn](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")]**
    `table_name`의 열에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 열 정보를 [`ReflectedColumn`](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_columns()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_default_isolation_level(*dbapi_conn: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']**
    DBAPI 연결이 주어지면 격리 수준을 반환하거나, 조회할 수 없으면 기본 격리 수준을 반환합니다.

    이 메서드는 첫 연결 시 암묵적으로 사용되므로 NotImplementedError만 발생시킬 수 있으며 **다른 예외를 발생시켜서는 안 됩니다**.

    격리 수준 설정을 지원하는 방언의 경우 이 메서드는 **반드시 값을 반환해야 합니다**. 이 수준은 연결별 격리 수준 변경이 이루어졌을 때 되돌아갈 수준이기 때문입니다.

    방언이 재정의하지 않는 한 이 메서드는 기본적으로 [`Dialect.get_isolation_level()`](#sqlalchemy.engine.Dialect.get_isolation_level "sqlalchemy.engine.Dialect.get_isolation_level") 메서드를 사용합니다.

  ***classmethod* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_dialect_cls(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")]**
    URL이 주어지면 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 반환합니다.

    이는 엔트리 포인트를 기반으로 url에서 플러그인을 로드할 수 있게 한 다음 플러그인이 실제로 사용할 방언을 반환하게 하여, 외부 플러그인이 기존 방언을 둘러싼 기능을 제공할 수 있게 하는 훅입니다.

    기본적으로 cls를 그대로 반환합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_dialect_pool_class(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Type[[Pool](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")]**
    주어진 URL에 사용할 Pool 클래스를 반환합니다

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_driver_connection(*connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Any**
    외부 드라이버 패키지가 반환한 그대로의 연결 객체를 반환합니다.

    DBAPI를 준수하는 드라이버를 사용하는 일반 방언의 경우 이 호출은 인수로 전달된 `connection`을 그대로 반환합니다. asyncio 드라이버를 조정할 때와 같이 DBAPI를 준수하지 않는 드라이버를 조정하는 방언의 경우, 이 호출은 드라이버가 반환한 그대로의 연결과 비슷한 객체를 반환합니다.

    버전 1.4.24에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_foreign_keys(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedForeignKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")]**
    `table_name`의 외래 키에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 외래 키 정보를 [`ReflectedForeignKeyConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_foreign_keys()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_indexes(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedIndex](reflection.md#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")]**
    `table_name`의 인덱스에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 인덱스 정보를 [`ReflectedIndex`](reflection.md#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_isolation_level(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']**
    DBAPI 연결이 주어지면 격리 수준을 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체로 작업할 때는 [`Connection.connection`](connections.md#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 접근자를 사용하여 대응하는 DBAPI 연결을 확보할 수 있습니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_isolation_level_values(*dbapi_conn: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → Sequence[Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']]**
    이 방언이 받는 문자열 격리 수준 이름의 시퀀스를 반환합니다.

    사용할 수 있는 이름은 다음 규칙을 사용해야 합니다.

    - 대문자 이름을 사용하세요. 격리 수준 메서드는 소문자 이름도 받지만, 방언에 전달되기 전에 대문자로 정규화됩니다.
    - 별개의 단어는 밑줄이 아니라 공백으로 구분해야 합니다. 예를 들면 `REPEATABLE READ`와 같습니다. 격리 수준 이름의 밑줄은 방언에 전달되기 전에 공백으로 변환됩니다.
    - 네 가지 표준 격리 이름은 백엔드가 지원하는 범위에서 `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`이어야 합니다
    - 방언이 자동 커밋 옵션을 지원하면 격리 수준 이름 `AUTOCOMMIT`을 사용하여 제공해야 합니다.
    - 대문자 이름을 사용하고 밑줄이 아니라 공백을 사용한다면 다른 격리 모드도 있을 수 있습니다.

    이 함수는 기본 방언이 주어진 격리 수준 매개변수가 유효한지 확인하고, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킬 수 있도록 사용됩니다.

    가능성은 낮지만 방언이 이 리스트를 결정하기 위해 연결 자체를 조사해야 하는 경우를 위해 DBAPI 연결이 메서드에 전달됩니다. 그러나 대부분의 백엔드는 하드코딩된 값의 리스트를 반환할 것으로 예상됩니다. 방언이 “AUTOCOMMIT”을 지원하면 그 값도 반환되는 시퀀스에 있어야 합니다.

    이 메서드는 기본적으로 `NotImplementedError`를 발생시킵니다. 방언이 이 메서드를 구현하지 않으면 기본 방언은 주어진 격리 수준 값을 [`Dialect.set_isolation_level()`](#sqlalchemy.engine.Dialect.set_isolation_level "sqlalchemy.engine.Dialect.set_isolation_level") 메서드에 전달하기 전에 아무 확인도 수행하지 않습니다. 이는 아직 이 메서드를 구현하지 않았을 수 있는 서드 파티 방언과의 하위 호환성을 허용하기 위한 것입니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_materialized_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    데이터베이스에서 사용할 수 있는 모든 구체화된 뷰 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_materialized_view_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** –

      기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

      버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_check_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, List[[ReflectedCheckConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")]]]**
    주어진 `schema`의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_check_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_columns(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, List[[ReflectedColumn](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")]]]**
    주어진 `schema`의 모든 테이블에 있는 열에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_columns()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_columns "sqlalchemy.engine.reflection.Inspector.get_multi_columns")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_foreign_keys(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, List[[ReflectedForeignKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")]]]**
    주어진 `schema`의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_foreign_keys()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_indexes(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, List[[ReflectedIndex](reflection.md#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")]]]**
    주어진 `schema`의 모든 테이블에 있는 인덱스에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_indexes "sqlalchemy.engine.reflection.Inspector.get_multi_indexes")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_pk_constraint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, [ReflectedPrimaryKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")]]**
    주어진 `schema`의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_pk_constraint()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_table_comment(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, [ReflectedTableComment](reflection.md#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")]]**
    주어진 `schema`의 모든 테이블에 있는 테이블 주석에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_table_comment()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_table_options(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, Dict[str, Any]]]**
    주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_multi_table_options()`을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_multi_unique_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *, *schema: str | None = None*, *filter_names: Collection[str] | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, List[[ReflectedUniqueConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")]]]**
    주어진 `schema`의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_multi_unique_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 `kind`에 따라 [`Dialect.get_table_names()`](#sqlalchemy.engine.Dialect.get_table_names "sqlalchemy.engine.Dialect.get_table_names"), [`Dialect.get_view_names()`](#sqlalchemy.engine.Dialect.get_view_names "sqlalchemy.engine.Dialect.get_view_names") 또는 [`Dialect.get_materialized_view_names()`](#sqlalchemy.engine.Dialect.get_materialized_view_names "sqlalchemy.engine.Dialect.get_materialized_view_names")가 반환하는 각 객체에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_pk_constraint(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedPrimaryKeyConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")**
    table_name의 기본 키 제약 조건에 관한 정보를 반환합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `table_name`, 선택적 문자열 `schema`가 주어지면 기본 키 정보를 [`ReflectedPrimaryKeyConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint") 딕셔너리에 대응하는 딕셔너리로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_pk_constraint()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_pk_constraint")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_schema_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → List[str]**
    데이터베이스에서 사용할 수 있는 모든 스키마 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_schema_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_sequence_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    데이터베이스에서 사용할 수 있는 모든 시퀀스 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_sequence_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_table_comment(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedTableComment](reflection.md#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")**
    `table_name`으로 식별되는 테이블의 “주석”을 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 테이블 주석 정보를 [`ReflectedTableComment`](reflection.md#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment") 딕셔너리에 대응하는 딕셔너리로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_table_comment()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_comment "sqlalchemy.engine.reflection.Inspector.get_table_comment")을 사용해야 합니다.

    **예외:**
      주석을 지원하지 않는 방언의 경우 `NotImplementedError`.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_table_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    `schema`의 테이블 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_table_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_table_options(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → Dict[str, Any]**
    `table_name`이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_table_options()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_temp_table_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    기반 백엔드가 지원하면 주어진 연결의 임시 테이블 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_temp_table_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_temp_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    기반 백엔드가 지원하면 주어진 연결의 임시 뷰 이름 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_temp_view_names()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_unique_constraints(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedUniqueConstraint](reflection.md#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")]**
    `table_name`의 고유 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 고유 제약 조건 정보를 [`ReflectedUniqueConstraint`](reflection.md#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint") 딕셔너리에 대응하는 딕셔너리의 리스트로 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.get_unique_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_view_definition(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *view_name: str*, *schema: str | None = None*, *kw: Any*) → str**
    일반 또는 구체화된 뷰 정의를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_view_definition()`을 사용해야 합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문자열 `view_name`, 선택적 문자열 `schema`가 주어지면 뷰 정의를 반환합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)get_view_names(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *kw: Any*) → List[str]**
    데이터베이스에서 사용할 수 있는, 구체화되지 않은 모든 뷰 이름의 리스트를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.get_view_names()`을 사용해야 합니다.

    **매개변수:**
      **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_index(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *index_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체, 문자열 `table_name`, 문자열 인덱스 이름이 주어지면, 주어진 테이블에 주어진 이름의 인덱스가 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 이를 [`Dialect.has_table()`](#sqlalchemy.engine.Dialect.has_table "sqlalchemy.engine.Dialect.has_table") 및 [`Dialect.get_indexes()`](#sqlalchemy.engine.Dialect.get_indexes "sqlalchemy.engine.Dialect.get_indexes") 메서드로 구현하지만, 방언은 성능이 더 좋은 버전을 구현할 수 있습니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_index()`을 사용해야 합니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_multi_table(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_names: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]*, *schema: str | None = None*, *kw: Any*) → Iterable[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[TableKey, bool]]**
    방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰 리스트가 존재하는지 확인합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 [`Inspector.has_multi_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_multi_table "sqlalchemy.engine.reflection.Inspector.has_multi_table")을 사용해야 합니다.

    참고

    `DefaultDialect`는 제공된 각 테이블 이름에 대해 단일 테이블 메서드를 호출하는 기본 구현을 제공합니다. 더 빠른 구현을 지원하려는 방언은 이 메서드를 구현해야 합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_schema(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema_name: str*, *kw: Any*) → bool**
    데이터베이스에 특정 스키마 이름이 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체와 문자열 `schema_name`이 주어지면, 주어진 스키마가 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 [`Dialect.get_schema_names()`](#sqlalchemy.engine.Dialect.get_schema_names "sqlalchemy.engine.Dialect.get_schema_names")가 반환하는 스키마 중에 `schema_name`이 있는지 확인하여 이를 구현하지만, 방언은 성능이 더 좋은 버전을 구현할 수 있습니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_schema()`을 사용해야 합니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_sequence(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *sequence_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    데이터베이스에 특정 시퀀스가 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체와 문자열 sequence_name이 주어지면, 주어진 시퀀스가 데이터베이스에 존재하는 경우 `True`를, 그렇지 않으면 `False`를 반환합니다.

    이 메서드는 방언 내부 메서드입니다. 애플리케이션은 `Inspector.has_sequence()`을 사용해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_table(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *table_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    방언 내부 용도로, 데이터베이스에 특정 테이블 또는 뷰가 존재하는지 확인합니다.

    [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체, 문자열 table_name, 선택적 스키마 이름이 주어지면, 주어진 테이블이 데이터베이스에 존재하는 경우 True를, 그렇지 않으면 False를 반환합니다.

    이 메서드는 공개용 [`Inspector.has_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드의 기반 구현 역할을 하며, [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 및 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 같은 메서드의 “checkfirst” 동작을 구현하기 위해 내부적으로도 사용됩니다.

    참고

    이 메서드는 SQLAlchemy가 내부적으로 사용하며, 서드 파티 방언이 구현을 제공할 수 있도록 공개되어 있습니다. 테이블의 존재를 확인하기 위한 공개 API가 **아닙니다**. [`Inspector.has_table()`](reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드를 사용하세요.

    버전 2.0::에서 변경: 이제 [`Dialect.has_table()`](#sqlalchemy.engine.Dialect.has_table "sqlalchemy.engine.Dialect.has_table")은 테이블과 비슷한 추가 객체를 확인하는 것을 공식적으로 지원합니다.

    - 모든 타입의 뷰(일반 또는 구체화)
    - 모든 종류의 임시 테이블

    이전에는 이 두 확인이 공식적으로 명시되지 않아 방언마다 동작이 달랐습니다. 이제 방언 테스트 스위트에는 이러한 모든 객체 타입에 대한 테스트가 포함되어 있으며, 방언은 기반 데이터베이스가 뷰나 임시 테이블을 지원하는 범위에서 완전한 준수를 위해 이러한 객체를 찾는 것을 지원해야 합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)has_terminate*: bool***
    이 방언에 블로킹하거나 await할 필요가 없는 별도의 “terminate” 구현이 있는지 여부입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)identifier_preparer*: [IdentifierPreparer](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")***
    이 요소는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 생성되면 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")의 인스턴스를 참조합니다.

  ***classmethod* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)import_dbapi() → DBAPIModule**
    이 방언이 사용하는 DBAPI 모듈을 임포트합니다.

    여기서 반환되는 Python 모듈 객체는 생성된 방언에 `.dbapi`라는 이름의 인스턴스 변수로 할당됩니다.

    버전 2.0에서 변경: [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi") 클래스 메서드는 이전 메서드 `.Dialect.dbapi()`의 이름을 변경한 것입니다. 이전 메서드는 방언 인스턴스화 시점에 DBAPI 모듈 자체로 교체되어 같은 이름을 두 가지 다른 방식으로 사용했습니다. 서드 파티 방언에 `.Dialect.dbapi()` 클래스 메서드가 있으면 이를 사용하며 사용 중단 경고가 내보내집니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)include_set_input_sizes*: Set[Any] | None***
    자동 cursor.setinputsizes() 호출에 포함해야 하는 DBAPI 타입 객체의 집합입니다.

    이는 bind_typing이 BindTyping.SET_INPUT_SIZES인 경우에만 사용됩니다

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)initialize(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*) → None**
    연결과 함께 전략에 따라 방언을 생성하는 동안 호출됩니다.

    방언이 서버 버전 정보 또는 기타 프로퍼티를 기반으로 옵션을 구성할 수 있게 합니다.

    여기에 전달되는 연결은 모든 기능을 갖춘 SQLAlchemy Connection 객체입니다.

    기본 방언의 initialize() 메서드는 super()를 통해 호출해야 합니다.

    참고

    SQLAlchemy 1.4부터 이 메서드는 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 훅이 호출되기 **전에** 호출됩니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)inline_comments*: bool***
    방언이 Table 또는 Column의 정의와 인라인인 주석 DDL을 지원함을 나타냅니다. False이면 테이블과 열의 주석을 설정하는 데 ALTER를 사용해야 함을 암시합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insert_executemany_returning*: bool***
    dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insert_executemany_returning_sort_by_parameter_order*: bool***
    [`Insert.returning.sort_by_parameter_order`](dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning") 매개변수를 설정한 상태로 dialect.do_executemany()를 사용할 때 방언 / 드라이버 / 데이터베이스가 INSERT…RETURNING 지원을 제공하는 어떤 수단을 지원합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insert_returning*: bool***
    방언이 INSERT와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insertmanyvalues_implicit_sentinel*: InsertmanyvaluesSentinelOpts***
    자동 증가 정수 기본 키를 INSERT된 행의 정렬 기준으로 안정적으로 사용할 수 있는 형태의 대량 INSERT를 데이터베이스가 지원함을 나타내는 옵션입니다.

    버전 2.0.10에 추가.

    더 보기

    [RETURNING 행을 매개변수 집합과 대응시키기](connections.md#engine-insertmanyvalues-returning-order)

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insertmanyvalues_max_parameters*: int***
    insertmanyvalues_page_size의 대안이며, 문에 있는 총 매개변수 수를 기반으로 페이지 크기를 추가로 제한합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)insertmanyvalues_page_size*: int***
    `ExecuteStyle.INSERTMANYVALUES` 실행에서 개별 INSERT..VALUES() 문에 렌더링할 행의 수입니다.

    기본 방언에서 이 기본값은 1000입니다.

    버전 2.0에 추가.

    더 보기

    [`Connection.execution_options.insertmanyvalues_page_size`](connections.md#sqlalchemy.engine.Connection.execution_options.params.insertmanyvalues_page_size "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 문에서 사용할 수 있는 실행 옵션

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)is_async*: bool***
    이 방언이 asyncio용인지 여부입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)is_disconnect(*e: Error*, *connection: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection") | [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None*, *cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor") | None*) → bool**
    주어진 DB-API 오류가 유효하지 않은 연결을 나타내면 True를 반환합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)label_length*: int | None***
    SQL 레이블에 대한 선택적 사용자 정의 최대 길이

  ***classmethod* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)load_provisioning() → None**
    이 방언의 provision.py 모듈을 설정합니다.

    프로비저닝 follower를 설정하는 provision.py 모듈이 포함된 방언의 경우 이 메서드는 해당 과정을 시작해야 합니다.

    일반적인 구현은 다음과 같습니다:

    ```python
    @classmethod
    def load_provisioning(cls):
        __import__("mydialect.provision")
    ```

    기본 메서드는 `__module__` 어트리뷰트를 기반으로, 현재 방언을 소유하는 패키지 안에 `provision.py`라는 모듈이 있다고 가정합니다:

    ```python
    @classmethod
    def load_provisioning(cls):
        package = ".".join(cls.__module__.split(".")[0:-1])
        try:
            __import__(package + ".provision")
        except ImportError:
            pass
    ```

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)loaded_dbapi**
    .dbapi와 같지만 None인 경우가 없습니다. DBAPI가 설정되지 않았으면 오류를 발생시킵니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)max_constraint_name_length*: int | None***
    `max_identifier_length`와 다른 경우 제약 조건 이름의 최대 길이입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)max_identifier_length*: int***
    식별자 이름의 최대 길이입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)max_index_name_length*: int | None***
    `max_identifier_length`와 다른 경우 인덱스 이름의 최대 길이입니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)min_year_for_type(*typeobj: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]*) → int**
    주어진 날짜 또는 날짜/시간 타입에 대해 데이터베이스가 받는 가장 이른 연도를 반환합니다.

    타입은 [`DateTime`](type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")과 같은 제네릭 타입일 수 있으며, 이 경우 제한은 방언이 이에 대해 렌더링하는 데이터베이스 타입의 제한입니다. 날짜 또는 날짜/시간 타입이 `datetime.MINYEAR`부터의 모든 연도를 받지는 않는 방언은 이 메서드를 재정의합니다. 예를 들어 방언이 [`DateTime`](type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")에 대해 렌더링하는 SQL Server의 `DATETIME` 타입은 1753년부터의 연도를 받습니다.

    버전 2.0.55에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)minimum_dbapi_version*: util.VersionInfo | None* *= None***
    이 방언이 지원하는 DBAPI의 최소 버전입니다.

    있으면 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")는 방언이 생성될 때 이를 [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")과 비교하여, 사용 중인 DBAPI가 더 오래된 경우 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 따라서 방언은 이 확인을 직접 구현할 필요가 없습니다:

    ```python
    class MyDialect(DefaultDialect):
        minimum_dbapi_version = util.VersionInfo((2, 5))
    ```

    [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")에서 설명하는 것처럼 DBAPI의 버전을 사용할 수 없으면 확인이 이루어지지 않습니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)name*: str***
    DBAPI에 중립적인 관점에서 방언을 식별하는 이름(예: ‘sqlite’)

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)normalize_name(*name: str*) → str**
    주어진 이름이 대소문자를 구분하지 않는 것으로 감지되면 소문자로 변환합니다.

    이 메서드는 방언이 requires_name_normalize=True를 정의하는 경우에만 사용됩니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)on_connect() → Callable[[Any], None] | None**
    새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다.

    콜러블은 DBAPI 연결 자체인 단일 인수 “conn”을 받아야 합니다. 내부 콜러블에는 반환값이 없습니다.

    예를 들면 다음과 같습니다:

    ```python
    class MyDialect(default.DefaultDialect):
        # ...

        def on_connect(self):
            def do_on_connect(connection):
                connection.execute("SET SPECIAL FLAGS etc")

            return do_on_connect
    ```

    이는 격리 모드, 유니코드 모드 등과 같은 방언 전체의 연결별 옵션을 설정하는 데 사용됩니다.

    “do_on_connect” 콜러블은 [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 훅을 사용한 다음, DBAPI 연결의 래핑을 풀어 콜러블에 전달하는 방식으로 호출됩니다.

    버전 1.4에서 변경: on_connect 훅은 더 이상 방언의 첫 번째 연결에서 두 번 호출되지 않습니다. 그러나 on_connect 훅은 여전히 [`Dialect.initialize()`](#sqlalchemy.engine.Dialect.initialize "sqlalchemy.engine.Dialect.initialize") 메서드보다 먼저 호출됩니다.

    버전 1.4.3에서 변경: on_connect 훅은 연결 인수를 생성하는 데 사용된 URL을 전달하는 새 메서드 on_connect_url에서 호출됩니다. 방언은 추가 맥락을 얻기 위해 연결에 사용된 URL 객체가 필요하면 on_connect 대신 on_connect_url을 구현할 수 있습니다.

    None을 반환하면 이벤트 리스너가 생성되지 않습니다.

    **반환:**
      단일 DBAPI 연결을 인수로 받는 콜러블 또는 None입니다.

    더 보기

    [`Dialect.connect()`](#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") - DBAPI `connect()` 과정 자체를 제어할 수 있게 합니다.

    [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url") - 맥락에서 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체도 받도록 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 대체합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)on_connect_url(*url: [URL](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")*) → Callable[[Any], Any] | None**
    새로 생성된 DBAPI 연결을 설정하는 콜러블을 반환합니다.

    이 메서드는 방언이 구현하면 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 대체하는 새 훅입니다. 방언이 구현하지 않으면 기존 방언과의 호환성을 유지하기 위해 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 직접 호출합니다. [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 사용 중단할 예정은 없습니다.

    콜러블은 DBAPI 연결 자체인 단일 인수 “conn”을 받아야 합니다. 내부 콜러블에는 반환값이 없습니다.

    예를 들면 다음과 같습니다:

    ```python
    class MyDialect(default.DefaultDialect):
        # ...

        def on_connect_url(self, url):
            def do_on_connect(connection):
                connection.execute("SET SPECIAL FLAGS etc")

            return do_on_connect
    ```

    이는 격리 모드, 유니코드 모드 등과 같은 방언 전체의 연결별 옵션을 설정하는 데 사용됩니다.

    이 메서드는 연결 인수와 관련된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체가 전달된다는 점에서 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")와 다릅니다. 일반적으로 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 훅에서 이를 얻는 유일한 방법은 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 자체를 확인하는 것이지만, 이 URL 객체는 플러그인에 의해 교체되었을 수 있습니다.

    참고

    [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url")의 기본 구현은 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드를 호출하는 것입니다. 따라서 방언이 이 메서드를 구현하면, 재정의하는 방언이 여기서 직접 호출하지 않는 한 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect") 메서드는 **호출되지 않습니다**.

    버전 1.4.3에 추가: 일반적으로 [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")를 호출하는 [`Dialect.on_connect_url()`](#sqlalchemy.engine.Dialect.on_connect_url "sqlalchemy.engine.Dialect.on_connect_url")을 추가했습니다.

    **매개변수:**
      **url** – [`Dialect.create_connect_args()`](#sqlalchemy.engine.Dialect.create_connect_args "sqlalchemy.engine.Dialect.create_connect_args") 메서드에 전달된 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")을 나타내는 [`URL`](engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체입니다.

    **반환:**
      단일 DBAPI 연결을 인수로 받는 콜러블 또는 None입니다.

    더 보기

    [`Dialect.on_connect()`](#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)paramstyle*: str***
    사용할 paramstyle(일부 DB-API는 여러 paramstyle을 지원합니다).

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)positional*: bool***
    이 Dialect의 paramstyle이 위치 기반이면 True입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)preexecute_autoincrement_sequences*: bool***
    RETURNING을 사용하지 않는 경우, 값을 얻기 위해 ‘암묵적’ 기본 키 함수를 별도로 실행해야 하면 True입니다.

    이는 현재 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 `implicit_returning=False` 매개변수가 사용될 때의 PostgreSQL을 지향합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)preparer*: Type[[IdentifierPreparer](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer")]***
    식별자에 따옴표를 붙이는 데 사용되는 [`IdentifierPreparer`](#sqlalchemy.sql.compiler.IdentifierPreparer "sqlalchemy.sql.compiler.IdentifierPreparer") 클래스입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)reflection_options*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]* *= ()***
    [`Table.autoload_with`](metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 사용할 때 “리플렉션 옵션”으로 전달될, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 설정할 수 있는 키워드 인수를 나타내는 문자열 이름의 시퀀스입니다.

    현재의 예는 Oracle Database 방언의 “oracle_resolve_synonyms”입니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)requires_name_normalize*: bool***
    심볼 이름이 데이터베이스 안에서 대소문자를 구분하지 않는 경우 데이터베이스가 대문자로 반환함을 나타냅니다. True이면 normalize_name() 및 denormalize_name() 메서드를 제공해야 합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)reset_isolation_level(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → None**
    DBAPI 연결이 주어지면 격리 수준을 기본값으로 되돌립니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)retrieve_dbapi_version(*dbapi: DBAPIModule*) → VersionInfo**
    주어진 DBAPI 모듈의 버전을 반환합니다.

    이는 [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version") 뒤에 있는, 방언이 구현하는 훅입니다. 방언은 특정 DBAPI가 버전을 게시하는 위치를 찾아 구문 분석하는 것만 책임지며, 일반적으로 `sqlalchemy.util.parse_version_string()`을 사용합니다:

    ```python
    def retrieve_dbapi_version(self, dbapi):
        return util.parse_version_string(dbapi.__version__)
    ```

    `dbapi` 인수는 [`Dialect.import_dbapi()`](#sqlalchemy.engine.Dialect.import_dbapi "sqlalchemy.engine.Dialect.import_dbapi")가 반환한 모듈이며, asyncio 방언의 경우 일반적으로 드라이버 모듈 자체가 아니라 래퍼 객체입니다.

    이 메서드는 DBAPI가 실제로 로드된 경우에만, 그리고 버전이 결정될 때까지만 호출됩니다. 메모이제이션을 포함한 주변 조건은 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 처리합니다. 버전을 찾을 수 없음을 나타내기 위해 비어 있는 버전을 반환할 수 있으며, [`Dialect.dbapi_version`](#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")은 이를 [`NoDBAPILoaded`](exceptions.md#sqlalchemy.exc.NoDBAPILoaded "sqlalchemy.exc.NoDBAPILoaded")로 변환합니다.

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)returns_native_bytes*: bool***
    드라이버가 SQL “바이너리” 데이터 타입에 대해 Python bytes() 객체를 네이티브로 반환하는지 나타냅니다.

    버전 2.0.11에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)sequences_optional*: bool***
    True이면 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소의 [`Sequence.optional`](defaults.md#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 매개변수가 CREATE SEQUENCE를 생성하지 않도록 알려야 하는지 나타냅니다. 시퀀스를 지원하는 방언에만 적용됩니다. 현재는 다른 백엔드에서 사용하기 위해 Sequence()를 지정하는 열에 PostgreSQL SERIAL을 사용할 수 있게 하는 데만 사용됩니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)server_side_cursors*: bool***
    사용 중단되었습니다. 방언이 기본적으로 서버 측 커서를 사용하려고 해야 하는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)server_version_info*: ServerVersionInfoType | None***
    사용 중인 DB 백엔드의 버전 번호를 포함하는 튜플입니다.

    이 값은 지원하는 방언에서만 사용할 수 있으며, 일반적으로 데이터베이스에 처음 연결하는 동안 채워집니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)set_connection_execution_options(*connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *opts: CoreExecuteOptionsParameter*) → None**
    주어진 연결에 대한 실행 옵션을 설정합니다.

    이는 [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 구현하기 위해 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 구현합니다. 방언은 특정 DBAPI 연결의 상태를 수정해야 할 수 있는 다양한 실행 옵션을 가로챌 수 있습니다.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)set_engine_execution_options(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")*, *opts: CoreExecuteOptionsParameter*) → None**
    주어진 엔진에 대한 실행 옵션을 설정합니다.

    이는 주어진 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 생성하는 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에 대한 이벤트 훅을 설정하기 위해 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 구현하며, 이 훅은 해당 연결에 대해 [`Dialect.set_connection_execution_options()`](#sqlalchemy.engine.Dialect.set_connection_execution_options "sqlalchemy.engine.Dialect.set_connection_execution_options") 메서드를 호출합니다.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)set_isolation_level(*dbapi_connection: [DBAPIConnection](#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *level: Literal['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'READ UNCOMMITTED', 'AUTOCOMMIT']*) → None**
    DBAPI 연결이 주어지면 격리 수준을 설정합니다.

    이는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 격리 수준 기능의 구현 일부로 사용되는 방언 수준 메서드라는 점에 유의하세요. 대부분의 일반적인 사용 사례에는 이러한 API를 사용하는 것이 좋습니다.

    방언이 [`Dialect.get_isolation_level_values()`](#sqlalchemy.engine.Dialect.get_isolation_level_values "sqlalchemy.engine.Dialect.get_isolation_level_values") 메서드도 구현하면 주어진 수준은 해당 시퀀스 안의 문자열 이름 중 하나임이 보장되며, 메서드는 조회 실패를 예상할 필요가 없습니다.

    더 보기

    [`Connection.get_isolation_level()`](connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") - 현재 수준 보기

    [`Connection.default_isolation_level`](connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level") - 기본 수준 확인

    [`Connection.execution_options.isolation_level`](connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") - [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 격리 수준 설정

    [`create_engine.isolation_level`](engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") - [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")별 격리 수준 설정

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)skip_autocommit_rollback*: bool***
    [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수가 설정되었는지 여부입니다.

    버전 2.0.43에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)statement_compiler*: Type[[SQLCompiler](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")]***
    SQL 문을 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_alter*: bool***
    데이터베이스가 `ALTER TABLE`을 지원하면 `True`입니다. 특정 상황에서 외래 키 제약 조건을 생성하는 데만 사용됩니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_comments*: bool***
    방언이 테이블과 열에 대한 주석 DDL을 지원함을 나타냅니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_constraint_comments*: bool***
    방언이 제약 조건에 대한 주석 DDL을 지원하는지 나타냅니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_default_metavalue*: bool***
    방언이 INSERT…(col) VALUES (DEFAULT) 구문을 지원합니다.

    대부분의 데이터베이스는 이를 어떤 방식으로든 지원합니다. 예를 들어 SQLite는 `VALUES (NULL)`을 사용하여 지원합니다. MS SQL Server도 이 구문을 지원하지만, 보통 이 기능을 활용하려는 곳인 IDENTITY 열에 대해 MSSQL이 이 필드를 지원하지 않으므로 포함된 방언 중 유일하게 이를 비활성화해 두었습니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_default_values*: bool***
    방언이 INSERT… DEFAULT VALUES 구문을 지원합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_empty_insert*: bool***
    방언이 INSERT () VALUES (), 즉 열이 없는 일반 INSERT를 지원합니다.

    이는 보통 지원되지 않습니다. “비어 있는” 삽입에는 일반적으로 “INSERT..DEFAULT VALUES” 또는 “INSERT … (col) VALUES (DEFAULT)”가 적합합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_identity_columns*: bool***
    대상 데이터베이스가 IDENTITY를 지원합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_multivalues_insert*: bool***
    대상 데이터베이스가 여러 값 집합이 있는 INSERT…VALUES를 지원합니다. 즉 INSERT INTO table (cols) VALUES (…), (…), (…), …

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_boolean*: bool***
    방언이 네이티브 불리언 구성 요소를 지원하는지 나타냅니다. 이는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_decimal*: bool***
    정밀도가 있는 숫자 타입에 대해 Decimal 객체가 처리되고 반환되는지, 아니면 float가 반환되는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_enum*: bool***
    방언이 네이티브 ENUM 구성 요소를 지원하는지 나타냅니다. 이는 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입을 “네이티브” 모드로 사용할 때 이 타입이 CHECK 제약 조건을 생성하지 않도록 합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_json_deserialization*: bool***
    대상 방언에 네이티브 JSON 역직렬화기가 포함되어 있어 JSON 데이터에 json.loads()를 사용할 필요가 없습니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_json_serialization*: bool***
    대상 방언에 네이티브 JSON 직렬화기가 포함되어 있어 JSON 데이터에 json.dumps()를 사용할 필요가 없습니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_native_uuid*: bool***
    드라이버가 SQL UUID 데이터 타입에 대해 Python UUID() 객체를 네이티브로 처리하는지 나타냅니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_sane_multi_rowcount*: bool***
    executemany를 통해 실행될 때 방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_sane_rowcount*: bool***
    방언이 `UPDATE` 및 `DELETE` 문에 대해 rowcount를 올바르게 구현하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_sequences*: bool***
    방언이 CREATE SEQUENCE 또는 이와 비슷한 것을 지원하는지 나타냅니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_server_side_cursors*: generic_fn_descriptor[bool] | bool***
    방언이 서버 측 커서를 지원하는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_simple_order_by_label*: bool***
    대상 데이터베이스가 ORDER BY <labelname>을 지원합니다. 여기서 <labelname>은 SELECT의 열 절에 있는 레이블을 참조합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)supports_statement_cache*: bool* *= True***
    이 방언이 캐싱을 지원하는지 나타냅니다.

    문 캐싱과 호환되는 모든 방언은 이를 지원하는 각 방언 클래스와 서브클래스에 이 플래그를 직접 True로 설정해야 합니다. SQLAlchemy는 문 캐싱을 사용하기 전에 이 플래그가 각 방언 서브클래스에 로컬로 존재하는지 테스트합니다. 이는 SQL 문 캐싱을 준수하는지 아직 완전히 테스트되지 않은 레거시 또는 새 방언에 안전성을 제공하기 위한 것입니다.

    버전 1.4.5에 추가.

    더 보기

    [서드파티 방언의 캐싱](connections.md#engine-thirdparty-caching)

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)tuple_in_values*: bool***
    대상 데이터베이스가 튜플 IN, 즉 (x, y) IN ((q, p), (r, z))를 지원합니다

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)type_compiler*: Any***
    레거시입니다. 클래스 수준에서는 TypeCompiler 클래스이고 인스턴스 수준에서는 TypeCompiler 인스턴스입니다.

    대신 type_compiler_instance를 참조하세요.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)type_compiler_cls*: ClassVar[Type[TypeCompiler]]***
    SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)type_compiler_instance*: TypeCompiler***
    SQL 타입 객체를 컴파일하는 데 사용되는 [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 클래스의 인스턴스

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)type_descriptor(*typeobj: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T]*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T]**
    제네릭 타입을 방언별 타입으로 변환합니다.

    방언 클래스는 보통 이를 수행하기 위해 types 모듈의 `adapt_type()` 함수를 사용합니다.

    반환된 결과는 *방언 클래스별로* 캐시되므로 방언 인스턴스 상태를 포함할 수 없습니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)update_executemany_returning*: bool***
    방언이 executemany와 함께 UPDATE..RETURNING을 지원합니다.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)update_returning*: bool***
    방언이 UPDATE와 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)update_returning_multifrom*: bool***
    방언이 UPDATE..FROM과 함께 RETURNING을 지원하는지 여부

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)use_insertmanyvalues*: bool***
    True이면 가능한 경우 `insert_executemany_returning` 동작을 허용하기 위해 “insertmanyvalues” 기능을 사용해야 함을 나타냅니다.

    실제로 이를 True로 설정하는 것은 다음을 의미합니다.

    `supports_multivalues_insert`, `insert_returning`, `use_insertmanyvalues`가 모두 True이면, SQL 컴파일러는 [`DefaultDialect`](#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 `ExecuteStyle.INSERTMANYVALUES` 실행으로 해석할 INSERT를 생성합니다. 이 실행은 단일 행 INSERT 문을 여러 VALUES 절이 있도록 다시 작성하고, 많은 수의 행이 주어지면 일련의 묶음에 대해 문을 여러 번 실행하여 RETURNING과 함께 많은 행을 INSERT할 수 있게 합니다.

    이 매개변수는 기본 방언에서 False이며, SQLAlchemy 내부 방언인 SQLite, MySQL/MariaDB, PostgreSQL, SQL Server에서는 True로 설정됩니다. 네이티브 “RETURNING이 있는 executemany” 지원을 제공하고 `supports_multivalues_insert`도 지원하지 않는 Oracle Database에서는 False로 유지됩니다. MySQL/MariaDB의 경우 RETURNING을 지원하지 않는 MySQL 방언은 `insert_executemany_returning`을 True로 보고하지 않습니다.

    버전 2.0에 추가.

    더 보기

    [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

  ***attribute* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)use_insertmanyvalues_wo_returning*: bool***
    True이고 use_insertmanyvalues도 True이면, RETURNING을 포함하지 않는 INSERT 문도 “insertmanyvalues”를 사용합니다.

    버전 2.0에 추가.

    더 보기

    [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

  ***method* [`sqlalchemy.engine.Dialect.`](#sqlalchemy.engine.Dialect)validate_identifier(*ident: str*) → None**
    식별자 이름의 유효성을 검사하고, 유효하지 않으면 예외를 발생시킵니다

***class* sqlalchemy.engine.default.DefaultExecutionContext**
  *상속 원본*: [`sqlalchemy.engine.interfaces.ExecutionContext`](#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.interfaces.ExecutionContext")

  | Member Name | 설명 |
  | --- | --- |
  | [compiled](#sqlalchemy.engine.default.DefaultExecutionContext.compiled) | 생성자에 전달된 경우, 실행되는 sqlalchemy.engine.base.Compiled 객체 |
  | [connection](#sqlalchemy.engine.default.DefaultExecutionContext.connection) | 기본값 생성기가 SQL을 실행하는 데 자유롭게 사용할 수 있는 Connection 객체입니다. 이 Connection은 root_connection과 같은 기반 연결/트랜잭션 리소스를 참조해야 합니다. |
  | [create_cursor](#sqlalchemy.engine.default.DefaultExecutionContext.create_cursor)() | 이 ExecutionContext의 연결에서 생성된 새 커서를 반환합니다. |
  | [current_parameters](#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters) | 현재 행에 적용된 매개변수의 딕셔너리입니다. |
  | [cursor](#sqlalchemy.engine.default.DefaultExecutionContext.cursor) | 연결에서 확보한 DB-API 커서 |
  | [dialect](#sqlalchemy.engine.default.DefaultExecutionContext.dialect) | 이 ExecutionContext를 생성한 방언입니다. |
  | [engine](#sqlalchemy.engine.default.DefaultExecutionContext.engine) | Connection이 연관된 엔진 |
  | [execute_style](#sqlalchemy.engine.default.DefaultExecutionContext.execute_style) | 문을 실행하는 데 사용될 DBAPI 커서 메서드의 스타일입니다. |
  | [executemany](#sqlalchemy.engine.default.DefaultExecutionContext.executemany) | 컨텍스트에 둘 이상의 매개변수 집합 리스트가 있으면 True입니다. |
  | [execution_options](#sqlalchemy.engine.default.DefaultExecutionContext.execution_options) | 현재 문 실행과 연관된 실행 옵션 |
  | [fetchall_for_returning](#sqlalchemy.engine.default.DefaultExecutionContext.fetchall_for_returning)() | RETURNING 결과의 경우 DBAPI 커서의 cursor.fetchall()을 전달합니다. |
  | [get_current_parameters](#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters)() | 현재 행에 적용된 매개변수의 딕셔너리를 반환합니다. |
  | [get_lastrowid](#sqlalchemy.engine.default.DefaultExecutionContext.get_lastrowid)() | INSERT 후 self.cursor.lastrowid 또는 이와 동등한 것을 반환합니다. |
  | [get_out_parameter_values](#sqlalchemy.engine.default.DefaultExecutionContext.get_out_parameter_values)() | 커서에서 OUT 매개변수 값의 시퀀스를 반환합니다. |
  | [get_result_processor](#sqlalchemy.engine.default.DefaultExecutionContext.get_result_processor)() | cursor.description에 있는 주어진 타입에 대한 ‘결과 프로세서’를 반환합니다. |
  | [handle_dbapi_exception](#sqlalchemy.engine.default.DefaultExecutionContext.handle_dbapi_exception)() | 실행, 결과 가져오기 등에서 발생한 DBAPI 예외를 받습니다. |
  | [invoked_statement](#sqlalchemy.engine.default.DefaultExecutionContext.invoked_statement) | 처음에 주어진 Executable 문 객체입니다. |
  | [isinsert](#sqlalchemy.engine.default.DefaultExecutionContext.isinsert) | 문이 INSERT이면 True입니다. |
  | [isupdate](#sqlalchemy.engine.default.DefaultExecutionContext.isupdate) | 문이 UPDATE이면 True입니다. |
  | [lastrow_has_defaults](#sqlalchemy.engine.default.DefaultExecutionContext.lastrow_has_defaults)() | 마지막 INSERT 또는 UPDATE 행에 인라인 기본값 또는 데이터베이스 측 기본값이 포함되어 있으면 True를 반환합니다. |
  | [no_parameters](#sqlalchemy.engine.default.DefaultExecutionContext.no_parameters) | 실행 스타일이 매개변수를 사용하지 않으면 True입니다 |
  | [parameters](#sqlalchemy.engine.default.DefaultExecutionContext.parameters) | execute() 또는 exec_driver_sql() 메서드에 전달된 바인드 매개변수입니다. |
  | [post_exec](#sqlalchemy.engine.default.DefaultExecutionContext.post_exec)() | 컴파일된 문이 실행된 후 호출됩니다. |
  | [postfetch_cols](#sqlalchemy.engine.default.DefaultExecutionContext.postfetch_cols) | 서버 측 기본값 또는 인라인 SQL 표현식 값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다. |
  | [pre_exec](#sqlalchemy.engine.default.DefaultExecutionContext.pre_exec)() | 컴파일된 문이 실행되기 전에 호출됩니다. |
  | [prefetch_cols](#sqlalchemy.engine.default.DefaultExecutionContext.prefetch_cols) | 클라이언트 측 기본값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다. |
  | [root_connection](#sqlalchemy.engine.default.DefaultExecutionContext.root_connection) | 이 ExecutionContext의 원본인 Connection 객체입니다. |

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)compiled*: [Compiled](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") | None* *= None***
    생성자에 전달된 경우, 실행되는 sqlalchemy.engine.base.Compiled 객체

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)connection*: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")***
    기본값 생성기가 SQL을 실행하는 데 자유롭게 사용할 수 있는 Connection 객체입니다. 이 Connection은 root_connection과 같은 기반 연결/트랜잭션 리소스를 참조해야 합니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)create_cursor() → [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")**
    이 ExecutionContext의 연결에서 생성된 새 커서를 반환합니다.

    PG “서버 측” 커서를 반환할 수 있는 postgresql과 같은 일부 방언은 connection.cursor()의 동작을 변경하려고 할 수 있습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)current_parameters*: _CoreSingleExecuteParams | None* *= None***
    현재 행에 적용된 매개변수의 딕셔너리입니다.

    이 어트리뷰트는 예를 들어 [컨텍스트에 따라 달라지는 기본값 함수](defaults.md#context-default-functions)에서 설명하는 것과 같은 사용자 정의 기본값 생성 함수의 맥락에서만 사용할 수 있습니다. INSERT 또는 UPDATE 문의 일부가 될 각 열/값 쌍의 항목을 포함하는 딕셔너리로 구성됩니다. 딕셔너리의 키는 각 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 key 값이며, 이는 보통 이름의 동의어입니다.

    [`DefaultExecutionContext.current_parameters`](#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters") 어트리뷰트는 [`Insert.values()`](dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드의 “다중 값” 기능을 수용하지 않는다는 점에 유의하세요. [`DefaultExecutionContext.get_current_parameters()`](#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters") 메서드를 사용하는 것이 좋습니다.

    더 보기

    [`DefaultExecutionContext.get_current_parameters()`](#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters")

    [컨텍스트에 따라 달라지는 기본값 함수](defaults.md#context-default-functions)

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)cursor*: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")***
    연결에서 확보한 DB-API 커서

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)dialect*: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")***
    이 ExecutionContext를 생성한 방언입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)engine*: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")***
    Connection이 연관된 엔진

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)execute_style*: ExecuteStyle* *= 0***
    문을 실행하는 데 사용될 DBAPI 커서 메서드의 스타일입니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)executemany*: bool***
    컨텍스트에 둘 이상의 매개변수 집합 리스트가 있으면 True입니다.

    역사적으로 이 어트리뷰트는 `cursor.execute()`와 `cursor.executemany()` 중 어느 것이 사용될지와 연결됩니다. 이제는 하나 이상의 `cursor.execute()` 호출을 나타내는 “insertmanyvalues”가 사용될 수 있음을 의미할 수도 있습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)execution_options*: _ExecuteOptions* *= {}***
    현재 문 실행과 연관된 실행 옵션

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)fetchall_for_returning(*cursor*)**
    RETURNING 결과의 경우 DBAPI 커서의 cursor.fetchall()을 전달합니다.

    이는 “RETURNING” 문에 대해 전달된 행을 요청할 때 특별히 고려할 사항이 있는 방언을 위한 방언별 훅입니다. 기본 구현은 `cursor.fetchall()`입니다.

    이 훅은 현재 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능에서만 사용됩니다. `use_insertmanyvalues=True`를 설정하지 않는 방언은 이 훅을 고려할 필요가 없습니다.

    버전 2.0.10에 추가.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)get_current_parameters(*isolate_multiinsert_groups=True*)**
    현재 행에 적용된 매개변수의 딕셔너리를 반환합니다.

    이 메서드는 예를 들어 [컨텍스트에 따라 달라지는 기본값 함수](defaults.md#context-default-functions)에서 설명하는 것과 같은 사용자 정의 기본값 생성 함수의 맥락에서만 사용할 수 있습니다. 호출하면 INSERT 또는 UPDATE 문의 일부인 각 열/값 쌍의 항목을 포함하는 딕셔너리가 반환됩니다. 딕셔너리의 키는 각 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 key 값이며, 이는 보통 이름의 동의어입니다.

    **매개변수:**
      **isolate_multiinsert_groups=True** – [`Insert.values()`](dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 사용하여 생성된 다중 값 INSERT 구성 요소를, 현재 열 기본값 호출에 로컬인 매개변수의 부분집합만 반환하여 처리해야 함을 나타냅니다. `False`이면 다중 값 INSERT의 경우에 사용되는 명명 규칙을 포함하여 문의 원시 매개변수가 반환됩니다.

    더 보기

    [`DefaultExecutionContext.current_parameters`](#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters")

    [컨텍스트에 따라 달라지는 기본값 함수](defaults.md#context-default-functions)

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)get_lastrowid() → int**
    INSERT 후 self.cursor.lastrowid 또는 이와 동등한 것을 반환합니다.

    여기에는 특별한 커서 함수를 호출하거나, 커서(또는 새 커서)에서 새 SELECT를 실행하거나, post_exec() 안에서 계산된 저장된 값을 반환하는 것이 포함될 수 있습니다.

    이 함수는 “암묵적” 기본 키 생성을 지원하고 preexecute_autoincrement_sequences를 False로 유지하는 방언에서, 명시적 id 값이 문에 바인딩되지 않은 경우에만 호출됩니다.

    이 함수는 lastrowid 개념을 활용하는 방언에서, 마지막으로 삽입된 기본 키를 반환해야 하는 INSERT 문에 대해 한 번 호출됩니다. 이러한 경우 [`ExecutionContext.post_exec()`](#sqlalchemy.engine.ExecutionContext.post_exec "sqlalchemy.engine.ExecutionContext.post_exec") 바로 다음에 호출됩니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)get_out_parameter_values(*names*)**
    커서에서 OUT 매개변수 값의 시퀀스를 반환합니다.

    OUT 매개변수를 지원하는 방언의 경우, [`SQLCompiler.has_out_parameters`](#sqlalchemy.sql.compiler.SQLCompiler.has_out_parameters "sqlalchemy.sql.compiler.SQLCompiler.has_out_parameters") 플래그가 설정된 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 객체가 있을 때 이 메서드가 호출됩니다. 이 플래그는 다시, 문 자체에 `.isoutparam` 플래그가 설정되고 `SQLCompiler.visit_bindparam()` 메서드가 소비하는 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 있으면 True로 설정됩니다. 방언 컴파일러가 `SQLCompiler.visit_bindparam()`이 처리하지 않는, `.isoutparam`이 설정된 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 생성하면 이 플래그를 명시적으로 설정해야 합니다.

    각 바인딩된 매개변수에 대해 렌더링된 이름의 리스트가 메서드에 전달됩니다. 그러면 메서드는 매개변수 객체 리스트에 대응하는 값의 시퀀스를 반환해야 합니다. 이전 SQLAlchemy 버전과 달리 값은 DBAPI의 **원시 값**일 수 있습니다. 실행 컨텍스트가 self.compiled.binds에 있는 내용을 기반으로 적절한 타입 핸들러를 적용하고 값을 업데이트합니다. 처리된 딕셔너리는 결과 객체의 `.out_parameters` 컬렉션을 통해 사용할 수 있게 됩니다. SQLAlchemy 1.4에는 2.0 전환의 일부로 여러 종류의 결과 객체가 있다는 점에 유의하세요.

    버전 1.4에 추가: - added
    [`ExecutionContext.get_out_parameter_values()`](#sqlalchemy.engine.ExecutionContext.get_out_parameter_values "sqlalchemy.engine.ExecutionContext.get_out_parameter_values"), which is invoked
    automatically by the [`DefaultExecutionContext`](#sqlalchemy.engine.default.DefaultExecutionContext "sqlalchemy.engine.default.DefaultExecutionContext") when there
    are [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") objects with the `.isoutparam` flag
    set. This replaces the practice of setting out parameters within
    the now-removed `get_result_proxy()` method.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)get_result_processor(*type_: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]*, *colname: str*, *coltype: [DBAPIType](#sqlalchemy.engine.interfaces.DBAPIType "sqlalchemy.engine.interfaces.DBAPIType")*) → _ResultProcessorType[Any] | None**
    cursor.description에 있는 주어진 타입에 대한 ‘결과 프로세서’를 반환합니다.

    여기에는 컨텍스트에 민감한 결과 타입 처리를 위해 방언이 재정의할 수 있는 기본 구현이 있습니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)handle_dbapi_exception(*e*)**
    실행, 결과 가져오기 등에서 발생한 DBAPI 예외를 받습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)invoked_statement*: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") | None* *= None***
    처음에 주어진 Executable 문 객체입니다.

    이는 compiled.statement와 구조적으로 동등해야 하지만, 캐싱 시나리오에서는 컴파일된 형태가 캐시에서 추출되었을 것이므로 반드시 같은 객체일 필요는 없습니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)isinsert*: bool* *= False***
    문이 INSERT이면 True입니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)isupdate*: bool* *= False***
    문이 UPDATE이면 True입니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)lastrow_has_defaults() → bool**
    마지막 INSERT 또는 UPDATE 행에 인라인 기본값 또는 데이터베이스 측 기본값이 포함되어 있으면 True를 반환합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)no_parameters*: bool***
    실행 스타일이 매개변수를 사용하지 않으면 True입니다

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)parameters*: _DBAPIMultiExecuteParams***
    execute() 또는 exec_driver_sql() 메서드에 전달된 바인드 매개변수입니다.

    이는 항상 매개변수 항목의 리스트로 저장됩니다. 요소가 하나인 리스트는 `cursor.execute()` 호출에 대응하고, 요소가 여러 개인 리스트는 `cursor.executemany()`에 대응합니다. 다만 `cursor.execute()`를 한 번 이상 사용하는 `ExecuteStyle.INSERTMANYVALUES`의 경우는 예외입니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)post_exec()**
    컴파일된 문이 실행된 후 호출됩니다.

    컴파일된 문이 이 ExecutionContext에 전달되었으면 이 메서드가 완료된 후 last_insert_ids, last_inserted_params 등의 데이터 멤버를 사용할 수 있어야 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)postfetch_cols*: util.generic_fn_descriptor[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None]***
    서버 측 기본값 또는 인라인 SQL 표현식 값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다.

  ***method* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)pre_exec()**
    컴파일된 문이 실행되기 전에 호출됩니다.

    컴파일된 문이 이 ExecutionContext에 전달되었으면 이 문이 완료된 후 statement 및 parameters 데이터 멤버가 초기화되어 있어야 합니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)prefetch_cols*: util.generic_fn_descriptor[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None]***
    클라이언트 측 기본값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다.

  ***attribute* [`sqlalchemy.engine.default.DefaultExecutionContext.`](#sqlalchemy.engine.default.DefaultExecutionContext)root_connection*: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")***
    이 ExecutionContext의 원본인 Connection 객체입니다.

***class* sqlalchemy.engine.ExecutionContext**
  단일 실행에 대응하는, Dialect를 위한 메신저 객체입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [compiled](#sqlalchemy.engine.ExecutionContext.compiled) | 생성자에 전달된 경우, 실행되는 sqlalchemy.engine.base.Compiled 객체 |
  | [connection](#sqlalchemy.engine.ExecutionContext.connection) | 기본값 생성기가 SQL을 실행하는 데 자유롭게 사용할 수 있는 Connection 객체입니다. 이 Connection은 root_connection과 같은 기반 연결/트랜잭션 리소스를 참조해야 합니다. |
  | [create_cursor](#sqlalchemy.engine.ExecutionContext.create_cursor)() | 이 ExecutionContext의 연결에서 생성된 새 커서를 반환합니다. |
  | [cursor](#sqlalchemy.engine.ExecutionContext.cursor) | 연결에서 확보한 DB-API 커서 |
  | [dialect](#sqlalchemy.engine.ExecutionContext.dialect) | 이 ExecutionContext를 생성한 방언입니다. |
  | [engine](#sqlalchemy.engine.ExecutionContext.engine) | Connection이 연관된 엔진 |
  | [execute_style](#sqlalchemy.engine.ExecutionContext.execute_style) | 문을 실행하는 데 사용될 DBAPI 커서 메서드의 스타일입니다. |
  | [executemany](#sqlalchemy.engine.ExecutionContext.executemany) | 컨텍스트에 둘 이상의 매개변수 집합 리스트가 있으면 True입니다. |
  | [execution_options](#sqlalchemy.engine.ExecutionContext.execution_options) | 현재 문 실행과 연관된 실행 옵션 |
  | [fetchall_for_returning](#sqlalchemy.engine.ExecutionContext.fetchall_for_returning)() | RETURNING 결과의 경우 DBAPI 커서의 cursor.fetchall()을 전달합니다. |
  | [fire_sequence](#sqlalchemy.engine.ExecutionContext.fire_sequence)() | [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 주어지면 이를 호출하고 다음 정수 값을 반환합니다 |
  | [get_out_parameter_values](#sqlalchemy.engine.ExecutionContext.get_out_parameter_values)() | 커서에서 OUT 매개변수 값의 시퀀스를 반환합니다. |
  | [get_rowcount](#sqlalchemy.engine.ExecutionContext.get_rowcount)() | DBAPI `cursor.rowcount` 값, 또는 일부 경우 해석된 값을 반환합니다. |
  | [handle_dbapi_exception](#sqlalchemy.engine.ExecutionContext.handle_dbapi_exception)() | 실행, 결과 가져오기 등에서 발생한 DBAPI 예외를 받습니다. |
  | [invoked_statement](#sqlalchemy.engine.ExecutionContext.invoked_statement) | 처음에 주어진 Executable 문 객체입니다. |
  | [isinsert](#sqlalchemy.engine.ExecutionContext.isinsert) | 문이 INSERT이면 True입니다. |
  | [isupdate](#sqlalchemy.engine.ExecutionContext.isupdate) | 문이 UPDATE이면 True입니다. |
  | [lastrow_has_defaults](#sqlalchemy.engine.ExecutionContext.lastrow_has_defaults)() | 마지막 INSERT 또는 UPDATE 행에 인라인 기본값 또는 데이터베이스 측 기본값이 포함되어 있으면 True를 반환합니다. |
  | [no_parameters](#sqlalchemy.engine.ExecutionContext.no_parameters) | 실행 스타일이 매개변수를 사용하지 않으면 True입니다 |
  | [parameters](#sqlalchemy.engine.ExecutionContext.parameters) | execute() 또는 exec_driver_sql() 메서드에 전달된 바인드 매개변수입니다. |
  | [post_exec](#sqlalchemy.engine.ExecutionContext.post_exec)() | 컴파일된 문이 실행된 후 호출됩니다. |
  | [postfetch_cols](#sqlalchemy.engine.ExecutionContext.postfetch_cols) | 서버 측 기본값 또는 인라인 SQL 표현식 값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다. |
  | [pre_exec](#sqlalchemy.engine.ExecutionContext.pre_exec)() | 컴파일된 문이 실행되기 전에 호출됩니다. |
  | [prefetch_cols](#sqlalchemy.engine.ExecutionContext.prefetch_cols) | 클라이언트 측 기본값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다. |
  | [root_connection](#sqlalchemy.engine.ExecutionContext.root_connection) | 이 ExecutionContext의 원본인 Connection 객체입니다. |
  | [statement](#sqlalchemy.engine.ExecutionContext.statement) | 실행될 문의 문자열 버전입니다. 생성자에 전달되거나, pre_exec()가 완료될 때까지 sql.Compiled 객체에서 생성되어야 합니다. |

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)compiled*: [Compiled](#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") | None***
    생성자에 전달된 경우, 실행되는 sqlalchemy.engine.base.Compiled 객체

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)connection*: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")***
    기본값 생성기가 SQL을 실행하는 데 자유롭게 사용할 수 있는 Connection 객체입니다. 이 Connection은 root_connection과 같은 기반 연결/트랜잭션 리소스를 참조해야 합니다.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)create_cursor() → [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")**
    이 ExecutionContext의 연결에서 생성된 새 커서를 반환합니다.

    PG “서버 측” 커서를 반환할 수 있는 postgresql과 같은 일부 방언은 connection.cursor()의 동작을 변경하려고 할 수 있습니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)cursor*: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")***
    연결에서 확보한 DB-API 커서

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)dialect*: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")***
    이 ExecutionContext를 생성한 방언입니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)engine*: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")***
    Connection이 연관된 엔진

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)execute_style*: ExecuteStyle***
    문을 실행하는 데 사용될 DBAPI 커서 메서드의 스타일입니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)executemany*: bool***
    컨텍스트에 둘 이상의 매개변수 집합 리스트가 있으면 True입니다.

    역사적으로 이 어트리뷰트는 `cursor.execute()`와 `cursor.executemany()` 중 어느 것이 사용될지와 연결됩니다. 이제는 하나 이상의 `cursor.execute()` 호출을 나타내는 “insertmanyvalues”가 사용될 수 있음을 의미할 수도 있습니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)execution_options*: _ExecuteOptions***
    현재 문 실행과 연관된 실행 옵션

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)fetchall_for_returning(*cursor: [DBAPICursor](#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*) → Sequence[Any]**
    RETURNING 결과의 경우 DBAPI 커서의 cursor.fetchall()을 전달합니다.

    이는 “RETURNING” 문에 대해 전달된 행을 요청할 때 특별히 고려할 사항이 있는 방언을 위한 방언별 훅입니다. 기본 구현은 `cursor.fetchall()`입니다.

    이 훅은 현재 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능에서만 사용됩니다. `use_insertmanyvalues=True`를 설정하지 않는 방언은 이 훅을 고려할 필요가 없습니다.

    버전 2.0.10에 추가.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)fire_sequence(*seq: Sequence_SchemaItem*, *type_: [Integer](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")*) → int**
    [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 주어지면 이를 호출하고 다음 정수 값을 반환합니다

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)get_out_parameter_values(*out_param_names: Sequence[str]*) → Sequence[Any]**
    커서에서 OUT 매개변수 값의 시퀀스를 반환합니다.

    OUT 매개변수를 지원하는 방언의 경우, [`SQLCompiler.has_out_parameters`](#sqlalchemy.sql.compiler.SQLCompiler.has_out_parameters "sqlalchemy.sql.compiler.SQLCompiler.has_out_parameters") 플래그가 설정된 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 객체가 있을 때 이 메서드가 호출됩니다. 이 플래그는 다시, 문 자체에 `.isoutparam` 플래그가 설정되고 `SQLCompiler.visit_bindparam()` 메서드가 소비하는 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 있으면 True로 설정됩니다. 방언 컴파일러가 `SQLCompiler.visit_bindparam()`이 처리하지 않는, `.isoutparam`이 설정된 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 생성하면 이 플래그를 명시적으로 설정해야 합니다.

    각 바인딩된 매개변수에 대해 렌더링된 이름의 리스트가 메서드에 전달됩니다. 그러면 메서드는 매개변수 객체 리스트에 대응하는 값의 시퀀스를 반환해야 합니다. 이전 SQLAlchemy 버전과 달리 값은 DBAPI의 **원시 값**일 수 있습니다. 실행 컨텍스트가 self.compiled.binds에 있는 내용을 기반으로 적절한 타입 핸들러를 적용하고 값을 업데이트합니다. 처리된 딕셔너리는 결과 객체의 `.out_parameters` 컬렉션을 통해 사용할 수 있게 됩니다. SQLAlchemy 1.4에는 2.0 전환의 일부로 여러 종류의 결과 객체가 있다는 점에 유의하세요.

    버전 1.4에 추가: - added
    [`ExecutionContext.get_out_parameter_values()`](#sqlalchemy.engine.ExecutionContext.get_out_parameter_values "sqlalchemy.engine.ExecutionContext.get_out_parameter_values"), which is invoked
    automatically by the [`DefaultExecutionContext`](#sqlalchemy.engine.default.DefaultExecutionContext "sqlalchemy.engine.default.DefaultExecutionContext") when there
    are [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") objects with the `.isoutparam` flag
    set. This replaces the practice of setting out parameters within
    the now-removed `get_result_proxy()` method.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)get_rowcount() → int | None**
    DBAPI `cursor.rowcount` 값, 또는 일부 경우 해석된 값을 반환합니다.

    이에 관한 자세한 내용은 [`CursorResult.rowcount`](connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")를 참고하세요.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)handle_dbapi_exception(*e: BaseException*) → None**
    실행, 결과 가져오기 등에서 발생한 DBAPI 예외를 받습니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)invoked_statement*: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") | None***
    처음에 주어진 Executable 문 객체입니다.

    이는 compiled.statement와 구조적으로 동등해야 하지만, 캐싱 시나리오에서는 컴파일된 형태가 캐시에서 추출되었을 것이므로 반드시 같은 객체일 필요는 없습니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)isinsert*: bool***
    문이 INSERT이면 True입니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)isupdate*: bool***
    문이 UPDATE이면 True입니다.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)lastrow_has_defaults() → bool**
    마지막 INSERT 또는 UPDATE 행에 인라인 기본값 또는 데이터베이스 측 기본값이 포함되어 있으면 True를 반환합니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)no_parameters*: bool***
    실행 스타일이 매개변수를 사용하지 않으면 True입니다

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)parameters*: _AnyMultiExecuteParams***
    execute() 또는 exec_driver_sql() 메서드에 전달된 바인드 매개변수입니다.

    이는 항상 매개변수 항목의 리스트로 저장됩니다. 요소가 하나인 리스트는 `cursor.execute()` 호출에 대응하고, 요소가 여러 개인 리스트는 `cursor.executemany()`에 대응합니다. 다만 `cursor.execute()`를 한 번 이상 사용하는 `ExecuteStyle.INSERTMANYVALUES`의 경우는 예외입니다.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)post_exec() → None**
    컴파일된 문이 실행된 후 호출됩니다.

    컴파일된 문이 이 ExecutionContext에 전달되었으면 이 메서드가 완료된 후 last_insert_ids, last_inserted_params 등의 데이터 멤버를 사용할 수 있어야 합니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)postfetch_cols*: util.generic_fn_descriptor[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None]***
    서버 측 기본값 또는 인라인 SQL 표현식 값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다.

  ***method* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)pre_exec() → None**
    컴파일된 문이 실행되기 전에 호출됩니다.

    컴파일된 문이 이 ExecutionContext에 전달되었으면 이 문이 완료된 후 statement 및 parameters 데이터 멤버가 초기화되어 있어야 합니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)prefetch_cols*: util.generic_fn_descriptor[[Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None]***
    클라이언트 측 기본값이 실행된 Column 객체의 리스트입니다. 삽입과 업데이트에 적용됩니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)root_connection*: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")***
    이 ExecutionContext의 원본인 Connection 객체입니다.

  ***attribute* [`sqlalchemy.engine.ExecutionContext.`](#sqlalchemy.engine.ExecutionContext)statement*: str***
    실행될 문의 문자열 버전입니다. 생성자에 전달되거나, pre_exec()가 완료될 때까지 sql.Compiled 객체에서 생성되어야 합니다.

***class* sqlalchemy.sql.compiler.ExpandedState**
  *상속 원본*: `builtins.tuple`

  문의 “확장” 및 “컴파일 후” 바인딩된 매개변수를 생성할 때 사용할 상태를 나타냅니다.

  “확장된” 매개변수는 전달된 매개변수 수에 맞추기 위해 문 실행 시점에 생성되는 매개변수이며, 가장 두드러진 예는 IN 표현식 안의 개별 요소입니다.

  “컴파일 후” 매개변수는 드라이버에 별도의 매개변수로 전달되지 않고 실행 시점에 SQL 리터럴 값이 SQL 문에 렌더링되는 매개변수입니다.

  [`ExpandedState`](#sqlalchemy.sql.compiler.ExpandedState "sqlalchemy.sql.compiler.ExpandedState") 인스턴스를 생성하려면 모든 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 인스턴스에서 [`SQLCompiler.construct_expanded_state()`](#sqlalchemy.sql.compiler.SQLCompiler.construct_expanded_state "sqlalchemy.sql.compiler.SQLCompiler.construct_expanded_state") 메서드를 사용하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [additional_parameters](#sqlalchemy.sql.compiler.ExpandedState.additional_parameters) | [`ExpandedState.parameters`](#sqlalchemy.sql.compiler.ExpandedState.parameters "sqlalchemy.sql.compiler.ExpandedState.parameters")의 동의어입니다. |
  | [parameter_expansion](#sqlalchemy.sql.compiler.ExpandedState.parameter_expansion) | 확장된 매개변수에 대해, 원래 매개변수 이름에서 “확장된” 매개변수 이름 리스트로의 중간 연결을 나타내는 매핑입니다. |
  | [parameters](#sqlalchemy.sql.compiler.ExpandedState.parameters) | 매개변수가 완전히 확장된 매개변수 딕셔너리입니다. |
  | [positional_parameters](#sqlalchemy.sql.compiler.ExpandedState.positional_parameters) | 위치 기반 paramstyle을 사용하여 컴파일된 문의 위치 매개변수 튜플입니다. |
  | [positiontup](#sqlalchemy.sql.compiler.ExpandedState.positiontup) | 위치 매개변수의 순서를 나타내는 문자열 이름의 시퀀스 |
  | [processors](#sqlalchemy.sql.compiler.ExpandedState.processors) | 바인딩된 값 프로세서의 매핑 |
  | [statement](#sqlalchemy.sql.compiler.ExpandedState.statement) | 매개변수가 완전히 확장된 문자열 SQL 문 |

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)additional_parameters**
    [`ExpandedState.parameters`](#sqlalchemy.sql.compiler.ExpandedState.parameters "sqlalchemy.sql.compiler.ExpandedState.parameters")의 동의어입니다.

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)parameter_expansion*: Mapping[str, List[str]]***
    확장된 매개변수에 대해, 원래 매개변수 이름에서 “확장된” 매개변수 이름 리스트로의 중간 연결을 나타내는 매핑입니다.

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)parameters*: _CoreSingleExecuteParams***
    매개변수가 완전히 확장된 매개변수 딕셔너리입니다.

    이름이 있는 매개변수를 사용하는 문의 경우 이 딕셔너리는 문에 있는 이름에 정확히 매핑됩니다. 위치 매개변수를 사용하는 문의 경우 [`ExpandedState.positional_parameters`](#sqlalchemy.sql.compiler.ExpandedState.positional_parameters "sqlalchemy.sql.compiler.ExpandedState.positional_parameters")가 위치 매개변수 집합이 있는 튜플을 산출합니다.

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)positional_parameters**
    위치 기반 paramstyle을 사용하여 컴파일된 문의 위치 매개변수 튜플입니다.

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)positiontup*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str] | None***
    위치 매개변수의 순서를 나타내는 문자열 이름의 시퀀스

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)processors*: Mapping[str, _BindProcessorType[Any]]***
    바인딩된 값 프로세서의 매핑

  ***attribute* [`sqlalchemy.sql.compiler.ExpandedState.`](#sqlalchemy.sql.compiler.ExpandedState)statement*: str***
    매개변수가 완전히 확장된 문자열 SQL 문

***class* sqlalchemy.sql.compiler.GenericTypeCompiler**
  *상속 원본*: `sqlalchemy.sql.compiler.TypeCompiler`

  | Member Name | 설명 |
  | --- | --- |
  | [ensure_kwarg](#sqlalchemy.sql.compiler.GenericTypeCompiler.ensure_kwarg) | `**kw` 인수를 받아야 하는 메서드의 이름을 나타내는 정규 표현식입니다. |

  ***attribute* [`sqlalchemy.sql.compiler.GenericTypeCompiler.`](#sqlalchemy.sql.compiler.GenericTypeCompiler)ensure_kwarg*: str* *= 'visit_\\w+'***
    *상속 원본*: `TypeCompiler`의 `TypeCompiler.ensure_kwarg` 어트리뷰트

    `**kw` 인수를 받아야 하는 메서드의 이름을 나타내는 정규 표현식입니다.

    클래스는 이름 템플릿과 일치하는 메서드를 검색하고, 필요하면 `**kw` 매개변수를 받도록 메서드를 장식합니다.

***class* sqlalchemy.log.Identified**

***class* sqlalchemy.sql.compiler.IdentifierPreparer**
  옵션을 기반으로 식별자의 따옴표 처리와 대소문자 변환을 처리합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.compiler.IdentifierPreparer.__init__)() | 새 `IdentifierPreparer` 객체를 생성합니다. |
  | [format_column](#sqlalchemy.sql.compiler.IdentifierPreparer.format_column)() | 따옴표가 붙은 열 이름을 준비합니다. |
  | [format_label_name](#sqlalchemy.sql.compiler.IdentifierPreparer.format_label_name)() | 따옴표가 붙은 열 이름을 준비합니다. |
  | [format_schema](#sqlalchemy.sql.compiler.IdentifierPreparer.format_schema)() | 따옴표가 붙은 스키마 이름을 준비합니다. |
  | [format_table](#sqlalchemy.sql.compiler.IdentifierPreparer.format_table)() | 따옴표가 붙은 테이블 및 스키마 이름을 준비합니다. |
  | [format_table_seq](#sqlalchemy.sql.compiler.IdentifierPreparer.format_table_seq)() | 테이블 이름과 스키마를 튜플로 서식화합니다. |
  | [quote](#sqlalchemy.sql.compiler.IdentifierPreparer.quote)() | 조건에 따라 식별자에 따옴표를 붙입니다. |
  | [quote_identifier](#sqlalchemy.sql.compiler.IdentifierPreparer.quote_identifier)() | 식별자에 따옴표를 붙입니다. |
  | [quote_schema](#sqlalchemy.sql.compiler.IdentifierPreparer.quote_schema)() | 조건에 따라 스키마 이름에 따옴표를 붙입니다. |
  | [schema_for_object](#sqlalchemy.sql.compiler.IdentifierPreparer.schema_for_object) | 객체의 .schema 어트리뷰트를 반환합니다. |
  | [unformat_identifiers](#sqlalchemy.sql.compiler.IdentifierPreparer.unformat_identifiers)() | ‘schema.table.column’과 같은 문자열을 구성 요소로 분해합니다. |
  | [validate_sql_phrase](#sqlalchemy.sql.compiler.IdentifierPreparer.validate_sql_phrase)() | 키워드 시퀀스 필터입니다. |

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)__init__(*dialect: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *initial_quote: str = '"'*, *final_quote: str | None = None*, *escape_quote: str = '"'*, *quote_case_sensitive_collations: bool = True*, *omit_schema: bool = False*)**
    새 `IdentifierPreparer` 객체를 생성합니다.

    **initial_quote**
      구분된 식별자를 시작하는 문자입니다.

    **final_quote**
      구분된 식별자를 끝내는 문자입니다. 기본값은 initial_quote입니다.

    **omit_schema**
      스키마 이름이 앞에 붙는 것을 방지합니다. 스키마를 지원하지 않는 데이터베이스에 유용합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)format_column(*column: [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]*, *use_table: bool = False*, *name: str | None = None*, *table_name: str | None = None*, *use_schema: bool = False*, *anon_map: Mapping[str, Any] | None = None*) → str**
    따옴표가 붙은 열 이름을 준비합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)format_label_name(*name*, *anon_map=None*)**
    따옴표가 붙은 열 이름을 준비합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)format_schema(*name*)**
    따옴표가 붙은 스키마 이름을 준비합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)format_table(*table: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")*, *use_schema: bool = True*, *name: str | None = None*) → str**
    따옴표가 붙은 테이블 및 스키마 이름을 준비합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)format_table_seq(*table*, *use_schema=True*)**
    테이블 이름과 스키마를 튜플로 서식화합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)quote(*ident: str*) → str**
    조건에 따라 식별자에 따옴표를 붙입니다.

    식별자가 예약어이거나, 따옴표가 필요한 문자를 포함하거나, `quote`가 `True`로 설정된 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")의 인스턴스이면 식별자에 따옴표를 붙입니다.

    서브클래스는 이를 재정의하여 식별자 이름에 대한 데이터베이스별 따옴표 처리 동작을 제공할 수 있습니다.

    **매개변수:**
      **ident** – 문자열 식별자

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)quote_identifier(*value: str*) → str**
    식별자에 따옴표를 붙입니다.

    서브클래스는 데이터베이스별 따옴표 처리 동작을 제공하기 위해 이를 재정의해야 합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)quote_schema(*schema: str*) → str**
    조건에 따라 스키마 이름에 따옴표를 붙입니다.

    이름이 예약어이거나, 따옴표가 필요한 문자를 포함하거나, `quote`가 `True`로 설정된 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")의 인스턴스이면 이름에 따옴표를 붙입니다.

    서브클래스는 이를 재정의하여 스키마 이름에 대한 데이터베이스별 따옴표 처리 동작을 제공할 수 있습니다.

    **매개변수:**
      **schema** – 문자열 스키마 이름

  ***attribute* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)schema_for_object*: _SchemaForObjectCallable* *= operator.attrgetter('schema')***
    객체의 .schema 어트리뷰트를 반환합니다.

    기본 IdentifierPreparer의 경우 객체의 스키마는 항상 “.schema” 어트리뷰트의 값입니다. preparer가 비어 있지 않은 schema_translate_map이 있는 것으로 교체되면, “.schema” 어트리뷰트의 값은 컴파일 후 매핑의 실제 스키마 이름으로 변환될 심볼로 렌더링됩니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)unformat_identifiers(*identifiers: str*) → Sequence[str]**
    ‘schema.table.column’과 같은 문자열을 구성 요소로 분해합니다.

  ***method* [`sqlalchemy.sql.compiler.IdentifierPreparer.`](#sqlalchemy.sql.compiler.IdentifierPreparer)validate_sql_phrase(*element*, *reg=re.compile('^\\w+(?:\\s+\\w+)*$')*)**
    키워드 시퀀스 필터입니다.

    “INITIALLY”, “INITIALLY DEFERRED” 등과 같은 키워드 시퀀스를 나타내기 위한 요소의 필터입니다. 특수 문자가 있어서는 안 됩니다. `reg`의 기본값은 모든 키워드 시퀀스를 받는 패턴입니다. 다른 요소를 포함하는 구문에는 더 구체적인 패턴을 전달할 수 있습니다.

***class* sqlalchemy.sql.compiler.SQLCompiler**
  *상속 원본*: [`sqlalchemy.sql.compiler.Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")

  [`Compiled`](#sqlalchemy.engine.Compiled "sqlalchemy.sql.compiler.Compiled")의 기본 구현입니다.

  [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 객체를 SQL 문자열로 컴파일합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.sql.compiler.SQLCompiler.__init__)() | 새 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 객체를 생성합니다. |
  | [ansi_bind_rules](#sqlalchemy.sql.compiler.SQLCompiler.ansi_bind_rules) | SQL 92는 SELECT의 열 절에 바인드 매개변수를 사용하는 것을 허용하지 않으며, “? = ?”와 같은 모호한 표현식도 허용하지 않습니다. 대상 드라이버/DB가 이를 강제하면 컴파일러 서브클래스는 이 플래그를 False로 설정할 수 있습니다 |
  | [bind_names](#sqlalchemy.sql.compiler.SQLCompiler.bind_names) | BindParameter 인스턴스에서 생성된 SQL에 실제로 존재하는 “컴파일된” 이름으로의 딕셔너리 |
  | [bindname_escape_characters](#sqlalchemy.sql.compiler.SQLCompiler.bindname_escape_characters) | SQL 문에서 사용되는 모든 ‘바인드 이름’에 ‘이스케이프’의 형태로 적용될, 문자를 키로 대체 문자를 조회하는 매핑(예: dict 또는 이와 비슷한 것)입니다. 주어진 문자는 SQL 문에 렌더링될 때 ‘대체’ 문자로 완전히 교체되며, [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 같은 메서드에 전달되는 매개변수 딕셔너리에서 사용되는 들어오는 이름에도 비슷한 변환이 수행됩니다. |
  | [binds](#sqlalchemy.sql.compiler.SQLCompiler.binds) | 바인드 매개변수 키에서 BindParameter 인스턴스로의 딕셔너리입니다. |
  | [bindtemplate](#sqlalchemy.sql.compiler.SQLCompiler.bindtemplate) | paramstyle을 기반으로 바인딩된 매개변수를 렌더링하는 템플릿입니다. |
  | [compilation_bindtemplate](#sqlalchemy.sql.compiler.SQLCompiler.compilation_bindtemplate) | 위치 기반 paramstyle을 적용하기 전에 컴파일러가 매개변수를 렌더링하는 데 사용하는 템플릿 |
  | [construct_expanded_state](#sqlalchemy.sql.compiler.SQLCompiler.construct_expanded_state)() | 주어진 매개변수 집합에 대한 새 [`ExpandedState`](#sqlalchemy.sql.compiler.ExpandedState "sqlalchemy.sql.compiler.ExpandedState")를 반환합니다. |
  | [construct_params](#sqlalchemy.sql.compiler.SQLCompiler.construct_params)() | 바인드 매개변수 키와 값의 딕셔너리를 반환합니다 |
  | [current_executable](#sqlalchemy.sql.compiler.SQLCompiler.current_executable) | 컴파일되고 있는 현재 ‘실행 가능 객체’를 반환합니다. |
  | [default_from](#sqlalchemy.sql.compiler.SQLCompiler.default_from)() | SELECT 문에 from이 없고 FROM 절을 추가하지 않을 때 호출됩니다. |
  | [delete_extra_from_clause](#sqlalchemy.sql.compiler.SQLCompiler.delete_extra_from_clause)() | DELETE..FROM 절의 생성을 재정의하는 훅을 제공합니다. |
  | [delete_post_criteria_clause](#sqlalchemy.sql.compiler.SQLCompiler.delete_post_criteria_clause)() | DELETE 문에서 WHERE 기준 다음의 생성을 재정의하는 훅을 제공합니다 |
  | [effective_returning](#sqlalchemy.sql.compiler.SQLCompiler.effective_returning) | INSERT, UPDATE 또는 DELETE의 유효한 “returning” 열입니다. |
  | [get_select_precolumns](#sqlalchemy.sql.compiler.SQLCompiler.get_select_precolumns)() | `SELECT` 문을 만들 때 호출되며, 위치는 열 목록 바로 앞입니다. |
  | [group_by_clause](#sqlalchemy.sql.compiler.SQLCompiler.group_by_clause)() | 방언이 GROUP BY가 렌더링되는 방식을 사용자 정의할 수 있게 합니다. |
  | [has_out_parameters](#sqlalchemy.sql.compiler.SQLCompiler.has_out_parameters) | True이면 isoutparam 플래그가 설정된 bindparam() 객체가 있습니다. |
  | [implicit_returning](#sqlalchemy.sql.compiler.SQLCompiler.implicit_returning) | 새로 생성된 열 값을 받는 데 사용되는, 최상위 INSERT 또는 UPDATE 문의 “암묵적” returning 열 리스트입니다. |
  | [insert_prefetch](#sqlalchemy.sql.compiler.SQLCompiler.insert_prefetch) | INSERT가 이루어지기 전에 기본값을 평가해야 하는 열의 리스트 |
  | [insert_single_values_expr](#sqlalchemy.sql.compiler.SQLCompiler.insert_single_values_expr) | INSERT가 VALUES 표현식 안의 단일 매개변수 집합으로 컴파일되면 문자열이 여기에 할당되며, 삽입 일괄 처리 방식이 VALUES 표현식을 다시 작성하는 데 사용할 수 있습니다. |
  | [isupdate](#sqlalchemy.sql.compiler.SQLCompiler.isupdate) | 이 Compiled 인스턴스가 INSERT/UPDATE/DELETE를 나타내는지 정의하기 위해 인스턴스 수준에서 설정할 수 있는 클래스 수준 기본값 |
  | [literal_execute_params](#sqlalchemy.sql.compiler.SQLCompiler.literal_execute_params) | 문 실행 시점에 리터럴 값으로 렌더링되는 bindparameter 객체입니다. |
  | [order_by_clause](#sqlalchemy.sql.compiler.SQLCompiler.order_by_clause)() | 방언이 ORDER BY가 렌더링되는 방식을 사용자 정의할 수 있게 합니다. |
  | [params](#sqlalchemy.sql.compiler.SQLCompiler.params) | 존재하는 값에 대해 이 컴파일된 객체에 포함된 바인드 매개변수 딕셔너리를 반환합니다. |
  | [positiontup](#sqlalchemy.sql.compiler.SQLCompiler.positiontup) | 위치 기반 paramstyle을 사용하는 컴파일된 구성 요소의 경우, 바인딩된 매개변수의 이름을 순서대로 나타내는 문자열 시퀀스입니다. |
  | [post_compile_params](#sqlalchemy.sql.compiler.SQLCompiler.post_compile_params) | 문 실행 시점에 바인딩된 매개변수 자리 표시자로 렌더링되는 bindparameter 객체입니다. |
  | [postfetch](#sqlalchemy.sql.compiler.SQLCompiler.postfetch) | 서버가 업데이트한 값을 받기 위해 INSERT 또는 UPDATE 후에 사후 가져오기를 할 수 있는 열의 리스트 |
  | [postfetch_lastrowid](#sqlalchemy.sql.compiler.SQLCompiler.postfetch_lastrowid) | True이고 insert인 경우, cursor.lastrowid를 사용하여 result.inserted_primary_key를 채웁니다. |
  | [render_literal_value](#sqlalchemy.sql.compiler.SQLCompiler.render_literal_value)() | 바인드 매개변수의 값을 따옴표가 붙은 리터럴로 렌더링합니다. |
  | [render_table_with_column_in_update_from](#sqlalchemy.sql.compiler.SQLCompiler.render_table_with_column_in_update_from) | 클래스 전체에서 True로 설정하면 다중 테이블 UPDATE 문의 SET 절이 열을 테이블 이름으로 한정해야 함을 나타냅니다(즉 MySQL 전용) |
  | [returning](#sqlalchemy.sql.compiler.SQLCompiler.returning) | 하위 호환성을 위한 것이며 effective_returning 컬렉션을 반환합니다. |
  | [returning_precedes_values](#sqlalchemy.sql.compiler.SQLCompiler.returning_precedes_values) | 클래스 전체에서 True로 설정하면 VALUES 또는 WHERE 절 앞에 RETURNING 절을 생성합니다(즉 MSSQL) |
  | [sql_compiler](#sqlalchemy.sql.compiler.SQLCompiler.sql_compiler) |  |
  | [stack](#sqlalchemy.sql.compiler.SQLCompiler.stack) | SELECT, INSERT, UPDATE, DELETE와 같은 주요 문은 항목 형식을 사용하여 이 스택에서 추적됩니다. |
  | [translate_select_structure](#sqlalchemy.sql.compiler.SQLCompiler.translate_select_structure) | `None`이 아니면 `(select_stmt, **kw)`를 받아 select 객체를 반환하는 콜러블이어야 합니다. 이는 대체로 LIMIT/OFFSET 방식을 수용하기 위한 구조 변경에 사용됩니다 |
  | [update_from_clause](#sqlalchemy.sql.compiler.SQLCompiler.update_from_clause)() | UPDATE..FROM 절의 생성을 재정의하는 훅을 제공합니다. MySQL과 MSSQL이 이를 재정의합니다. |
  | [update_post_criteria_clause](#sqlalchemy.sql.compiler.SQLCompiler.update_post_criteria_clause)() | UPDATE 문에서 WHERE 기준 다음의 생성을 재정의하는 훅을 제공합니다 |
  | [update_prefetch](#sqlalchemy.sql.compiler.SQLCompiler.update_prefetch) | UPDATE가 이루어지기 전에 onupdate 기본값을 평가해야 하는 열의 리스트 |
  | [update_tables_clause](#sqlalchemy.sql.compiler.SQLCompiler.update_tables_clause)() | UPDATE 문의 초기 테이블 절을 재정의하는 훅을 제공합니다. |
  | [visit_override_binds](#sqlalchemy.sql.compiler.SQLCompiler.visit_override_binds)() | bindparam을 교체한 상태로 _OverrideBinds의 중첩된 요소를 SQL 컴파일합니다. |

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)__init__(*dialect: [Dialect](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *statement: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") | None*, *cache_key: [CacheKey](foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") | None = None*, *column_keys: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str] | None = None*, *for_executemany: bool = False*, *linting: Linting = Linting.NO_LINTING*, *_supporting_against: [SQLCompiler](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") | None = None*, *kwargs: Any*)**
    새 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 객체를 생성합니다.

    **매개변수:**
      - **dialect** – 사용할 [`Dialect`](#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")
      - **statement** – 컴파일할 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")
      - **column_keys** – INSERT 또는 UPDATE 문에 컴파일될 열 이름의 리스트입니다.
      - **for_executemany** – INSERT / UPDATE 문이 “executemany” 스타일로 호출될 것으로 예상해야 하는지 여부입니다. 이는 문이 기본값, 자동 증가 / 시퀀스 및 이와 비슷한 값을 반환할 것으로 예상되는 방식에 영향을 줄 수 있습니다. 사용 중인 백엔드와 드라이버에 따라 이러한 값을 조회하는 지원이 비활성화될 수 있으며, 이는 SQL 표현식이 인라인으로 렌더링되거나 RETURNING이 렌더링되지 않을 수 있음을 의미합니다.
      - **kwargs** – 상위 클래스가 소비할 추가 키워드 인수입니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)ansi_bind_rules*: bool* *= False***
    SQL 92는 SELECT의 열 절에 바인드 매개변수를 사용하는 것을 허용하지 않으며, “? = ?”와 같은 모호한 표현식도 허용하지 않습니다. 대상 드라이버/DB가 이를 강제하면 컴파일러 서브클래스는 이 플래그를 False로 설정할 수 있습니다

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)bind_names*: Dict[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any], str]***
    BindParameter 인스턴스에서 생성된 SQL에 실제로 존재하는 “컴파일된” 이름으로의 딕셔너리

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)bindname_escape_characters*: ClassVar[Mapping[str, str]]* *= {' ': '_', '%': 'P', '(': 'A', ')': 'Z', '.': '_', ':': 'C', '[': '_', ']': '_'}***
    SQL 문에서 사용되는 모든 ‘바인드 이름’에 ‘이스케이프’의 형태로 적용될, 문자를 키로 대체 문자를 조회하는 매핑(예: dict 또는 이와 비슷한 것)입니다. 주어진 문자는 SQL 문에 렌더링될 때 ‘대체’ 문자로 완전히 교체되며, [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 같은 메서드에 전달되는 매개변수 딕셔너리에서 사용되는 들어오는 이름에도 비슷한 변환이 수행됩니다.

    이를 통해 [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 및 기타 구성 요소에서 사용되는 바인딩된 매개변수 이름에, 대상 데이터베이스에서 전혀 허용되지 않는 문자를 걱정할 필요 없이 임의의 문자를 사용할 수 있습니다.

    서드 파티 방언은 여기에 자체 딕셔너리를 설정하여 기본 매핑을 대체할 수 있으며, 이는 매핑에 있는 특정 문자가 바인딩된 매개변수 이름에 절대 나타나지 않도록 보장합니다.

    딕셔너리는 **클래스 생성 시점**에 평가되므로 런타임에 수정할 수 없습니다. 클래스가 처음 선언될 때 클래스에 있어야 합니다.

    선두 문자에 대한 추가 제한과 같은 추가적인 바인딩된 매개변수 규칙이 있는 방언의 경우 `SQLCompiler.bindparam_string()` 메서드를 보강해야 할 수 있다는 점에 유의하세요. 이에 대한 예제는 cx_Oracle 컴파일러를 참고하세요.

    버전 2.0.0rc1에 추가.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)binds*: Dict[str, [BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]]***
    바인드 매개변수 키에서 BindParameter 인스턴스로의 딕셔너리입니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)bindtemplate*: str***
    paramstyle을 기반으로 바인딩된 매개변수를 렌더링하는 템플릿입니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)compilation_bindtemplate*: str***
    위치 기반 paramstyle을 적용하기 전에 컴파일러가 매개변수를 렌더링하는 데 사용하는 템플릿

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)construct_expanded_state(*params: _CoreSingleExecuteParams | None = None*, *escape_names: bool = True*) → [ExpandedState](#sqlalchemy.sql.compiler.ExpandedState "sqlalchemy.sql.compiler.ExpandedState")**
    주어진 매개변수 집합에 대한 새 [`ExpandedState`](#sqlalchemy.sql.compiler.ExpandedState "sqlalchemy.sql.compiler.ExpandedState")를 반환합니다.

    “확장” 또는 기타 늦게 렌더링되는 매개변수를 사용하는 쿼리의 경우, 이 메서드는 최종 SQL 문자열과 특정 매개변수 집합에 사용될 매개변수를 모두 제공합니다.

    버전 2.0.0rc1에 추가.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)construct_params(*params: _CoreSingleExecuteParams | None = None*, *extracted_parameters: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]] | None = None*, *escape_names: bool = True*, *_group_number: int | None = None*, *_check: bool = True*, *_no_postcompile: bool = False*, *_collected_params: _CoreSingleExecuteParams | None = None*) → _MutableCoreSingleExecuteParams**
    바인드 매개변수 키와 값의 딕셔너리를 반환합니다

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)current_executable**
    컴파일되고 있는 현재 ‘실행 가능 객체’를 반환합니다.

    이는 현재 컴파일되고 있는 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete"), [`CompoundSelect`](selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 객체입니다. 구체적으로는 요소의 `self.stack` 리스트에 할당됩니다.

    위와 같은 문이 컴파일될 때는 일반적으로 `Compiler` 객체의 `.statement` 어트리뷰트에도 할당됩니다. 그러나 모든 SQL 구성 요소는 궁극적으로 중첩될 수 있으며, 이 어트리뷰트는 할당되어 있거나 컴파일되고 있는 현재 문에 대응한다는 보장이 없으므로 `visit_` 메서드에서 절대 참조해서는 안 됩니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)default_from() → str**
    SELECT 문에 from이 없고 FROM 절을 추가하지 않을 때 호출됩니다.

    Oracle Database가 문자열 출력에 `FROM DUAL`을 덧붙일 기회를 제공합니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)delete_extra_from_clause(*delete_stmt*, *from_table*, *extra_froms*, *from_hints*, *kw*)**
    DELETE..FROM 절의 생성을 재정의하는 훅을 제공합니다.

    이는 예를 들어 DELETE..USING을 구현하는 데 사용할 수 있습니다.

    MySQL과 MSSQL이 이를 재정의합니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)delete_post_criteria_clause(*delete_stmt: [Delete](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")*, *kw: Any*) → str | None**
    DELETE 문에서 WHERE 기준 다음의 생성을 재정의하는 훅을 제공합니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)effective_returning**
    INSERT, UPDATE 또는 DELETE의 유효한 “returning” 열입니다.

    이는 컴파일러가 즉석에서 계산하는 이른바 “암묵적 returning” 열이거나, `self.statement._returning`에 있는 것(`._all_selected_columns` 어트리뷰트를 사용하여 개별 열로 확장됨), 즉 [`UpdateBase.returning()`](dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 메서드를 사용하여 명시적으로 설정된 열입니다.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)get_select_precolumns(*select: [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Any]*, *kw: Any*) → str**
    `SELECT` 문을 만들 때 호출되며, 위치는 열 목록 바로 앞입니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)group_by_clause(*select*, *kw*)**
    방언이 GROUP BY가 렌더링되는 방식을 사용자 정의할 수 있게 합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)has_out_parameters *= False***
    True이면 isoutparam 플래그가 설정된 bindparam() 객체가 있습니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)implicit_returning*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]] | None* *= None***
    새로 생성된 열 값을 받는 데 사용되는, 최상위 INSERT 또는 UPDATE 문의 “암묵적” returning 열 리스트입니다.

    버전 2.0에 추가: `implicit_returning`은 이전의 `returning` 컬렉션을 대체합니다. 이전 컬렉션은 일반화된 RETURNING 컬렉션이 아니라 실제로는 “암묵적 returning” 기능에 특정한 것이었습니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)insert_prefetch*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]* *= ()***
    INSERT가 이루어지기 전에 기본값을 평가해야 하는 열의 리스트

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)insert_single_values_expr**
    INSERT가 VALUES 표현식 안의 단일 매개변수 집합으로 컴파일되면 문자열이 여기에 할당되며, 삽입 일괄 처리 방식이 VALUES 표현식을 다시 작성하는 데 사용할 수 있습니다.

    버전 2.0에서 변경: 이 컬렉션은 더 이상 SQLAlchemy의 내장 방언에서 사용되지 않으며, [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")만 사용하는 현재 내부용인 `_insertmanyvalues` 컬렉션으로 대체되었습니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)isupdate*: bool* *= False***
    이 Compiled 인스턴스가 INSERT/UPDATE/DELETE를 나타내는지 정의하기 위해 인스턴스 수준에서 설정할 수 있는 클래스 수준 기본값

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)literal_execute_params*: FrozenSet[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]]* *= frozenset({})***
    문 실행 시점에 리터럴 값으로 렌더링되는 bindparameter 객체입니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)order_by_clause(*select*, *kw*)**
    방언이 ORDER BY가 렌더링되는 방식을 사용자 정의할 수 있게 합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)params**
    존재하는 값에 대해 이 컴파일된 객체에 포함된 바인드 매개변수 딕셔너리를 반환합니다.

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string) - 디버깅 사용 사례를 위한 사용 예제를 포함합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)positiontup*: List[str] | None* *= None***
    위치 기반 paramstyle을 사용하는 컴파일된 구성 요소의 경우, 바인딩된 매개변수의 이름을 순서대로 나타내는 문자열 시퀀스입니다.

    이는 바인딩된 매개변수를 올바른 순서로 렌더링하는 데 사용되며, 매개변수를 렌더링하기 위해 `Compiled.params` 딕셔너리와 결합됩니다.

    이 시퀀스는 항상 매개변수의 이스케이프되지 않은 이름을 포함합니다.

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string) - 디버깅 사용 사례를 위한 사용 예제를 포함합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)post_compile_params*: FrozenSet[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any]]* *= frozenset({})***
    문 실행 시점에 바인딩된 매개변수 자리 표시자로 렌더링되는 bindparameter 객체입니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)postfetch*: List[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]] | None***
    서버가 업데이트한 값을 받기 위해 INSERT 또는 UPDATE 후에 사후 가져오기를 할 수 있는 열의 리스트

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)postfetch_lastrowid *= False***
    True이고 insert인 경우, cursor.lastrowid를 사용하여 result.inserted_primary_key를 채웁니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)render_literal_value(*value: Any*, *type_: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine")*) → str**
    바인드 매개변수의 값을 따옴표가 붙은 리터럴로 렌더링합니다.

    이는 대상 드라이버/데이터베이스에서 바인드 매개변수를 받지 않는 문의 부분에 사용됩니다.

    이는 서브클래스가 DBAPI의 따옴표 처리 서비스를 사용하여 구현해야 합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)render_table_with_column_in_update_from*: bool* *= False***
    클래스 전체에서 True로 설정하면 다중 테이블 UPDATE 문의 SET 절이 열을 테이블 이름으로 한정해야 함을 나타냅니다(즉 MySQL 전용)

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)returning**
    하위 호환성을 위한 것이며 effective_returning 컬렉션을 반환합니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)returning_precedes_values*: bool* *= False***
    클래스 전체에서 True로 설정하면 VALUES 또는 WHERE 절 앞에 RETURNING 절을 생성합니다(즉 MSSQL)

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)sql_compiler**

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)stack*: List[_CompilerStackEntry]***
    SELECT, INSERT, UPDATE, DELETE와 같은 주요 문은 항목 형식을 사용하여 이 스택에서 추적됩니다.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)translate_select_structure*: Any* *= None***
    `None`이 아니면 `(select_stmt, **kw)`를 받아 select 객체를 반환하는 콜러블이어야 합니다. 이는 대체로 LIMIT/OFFSET 방식을 수용하기 위한 구조 변경에 사용됩니다

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)update_from_clause(*update_stmt*, *from_table*, *extra_froms*, *from_hints*, *kw*)**
    UPDATE..FROM 절의 생성을 재정의하는 훅을 제공합니다. MySQL과 MSSQL이 이를 재정의합니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)update_post_criteria_clause(*update_stmt: [Update](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")*, *kw: Any*) → str | None**
    UPDATE 문에서 WHERE 기준 다음의 생성을 재정의하는 훅을 제공합니다

    버전 2.1에 추가.

  ***attribute* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)update_prefetch*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[[Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]* *= ()***
    UPDATE가 이루어지기 전에 onupdate 기본값을 평가해야 하는 열의 리스트

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)update_tables_clause(*update_stmt*, *from_table*, *extra_froms*, *kw*)**
    UPDATE 문의 초기 테이블 절을 재정의하는 훅을 제공합니다.

    MySQL이 이를 재정의합니다.

  ***method* [`sqlalchemy.sql.compiler.SQLCompiler.`](#sqlalchemy.sql.compiler.SQLCompiler)visit_override_binds(*override_binds*, *add_to_result_map=None*, *result_map_targets=()*, *kw*)**
    bindparam을 교체한 상태로 _OverrideBinds의 중첩된 요소를 SQL 컴파일합니다.

    _OverrideBinds는 일반적으로 컴파일될 것으로 예상되지 않습니다. 이미 캐시된 문을 사용할 때, 컴파일이 이미 수행되었고 실행 시점에 바인딩된 매개변수만 교체해야 하는 경우에 사용하기 위한 것입니다.

    그러나 이 객체를 사용하는 테스트 케이스가 있고, 추가로 ORM 서브쿼리 로더가 이 구성 요소를 포함하는 표현식을 새 쿼리에 제공하는 것으로 알려져 있으므로(#11173에서 발견됨), 컴파일 시점에도 올바르게 동작해야 합니다.

***class* sqlalchemy.sql.compiler.StrSQLCompiler**
  *상속 원본*: [`sqlalchemy.sql.compiler.SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")

  소수의 비표준 SQL 기능을 문자열 값으로 렌더링할 수 있게 하는 [`SQLCompiler`](#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 서브클래스입니다.

  [`StrSQLCompiler`](#sqlalchemy.sql.compiler.StrSQLCompiler "sqlalchemy.sql.compiler.StrSQLCompiler")는 [`ClauseElement.compile()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 호출하지 않고 Core 표현식 요소를 직접 문자열화할 때마다 호출됩니다. 기본적인 문자열화를 돕기 위해 제한된 비표준 SQL 구성 요소 집합을 렌더링할 수 있지만, 더 큰 사용자 정의 또는 방언별 SQL 구성 요소의 경우 [`ClauseElement.compile()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile")을 직접 활용해야 합니다.

  더 보기

  [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  | Member Name | 설명 |
  | --- | --- |
  | [delete_extra_from_clause](#sqlalchemy.sql.compiler.StrSQLCompiler.delete_extra_from_clause)() | DELETE..FROM 절의 생성을 재정의하는 훅을 제공합니다. |
  | [get_select_precolumns](#sqlalchemy.sql.compiler.StrSQLCompiler.get_select_precolumns)() | `SELECT` 문을 만들 때 호출되며, 위치는 열 목록 바로 앞입니다. |
  | [update_from_clause](#sqlalchemy.sql.compiler.StrSQLCompiler.update_from_clause)() | UPDATE..FROM 절의 생성을 재정의하는 훅을 제공합니다. MySQL과 MSSQL이 이를 재정의합니다. |

  ***method* [`sqlalchemy.sql.compiler.StrSQLCompiler.`](#sqlalchemy.sql.compiler.StrSQLCompiler)delete_extra_from_clause(*delete_stmt*, *from_table*, *extra_froms*, *from_hints*, *kw*)**
    DELETE..FROM 절의 생성을 재정의하는 훅을 제공합니다.

    이는 예를 들어 DELETE..USING을 구현하는 데 사용할 수 있습니다.

    MySQL과 MSSQL이 이를 재정의합니다.

  ***method* [`sqlalchemy.sql.compiler.StrSQLCompiler.`](#sqlalchemy.sql.compiler.StrSQLCompiler)get_select_precolumns(*select: [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")[Any]*, *kw: Any*) → str**
    `SELECT` 문을 만들 때 호출되며, 위치는 열 목록 바로 앞입니다.

  ***method* [`sqlalchemy.sql.compiler.StrSQLCompiler.`](#sqlalchemy.sql.compiler.StrSQLCompiler)update_from_clause(*update_stmt*, *from_table*, *extra_froms*, *from_hints*, *kw*)**
    UPDATE..FROM 절의 생성을 재정의하는 훅을 제공합니다. MySQL과 MSSQL이 이를 재정의합니다.

***class* sqlalchemy.engine.AdaptedConnection**
  DBAPI 프로토콜을 지원하기 위한 조정된 연결 객체의 인터페이스입니다.

  asyncio 방언이 드라이버가 제공하는 asyncio 연결/커서 API 위에 동기 스타일의 pep-249 퍼사드를 제공하는 데 사용합니다.

  버전 1.4.24에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [driver_connection](#sqlalchemy.engine.AdaptedConnection.driver_connection) | 연결 후 드라이버가 반환한 그대로의 연결 객체입니다. |
  | [run_async](#sqlalchemy.engine.AdaptedConnection.run_async)() | 원시 asyncio 드라이버 연결이 전달되는, 주어진 함수가 반환한 어웨이터블을 실행합니다. |

  ***attribute* [`sqlalchemy.engine.AdaptedConnection.`](#sqlalchemy.engine.AdaptedConnection)driver_connection**
    연결 후 드라이버가 반환한 그대로의 연결 객체입니다.

  ***method* [`sqlalchemy.engine.AdaptedConnection.`](#sqlalchemy.engine.AdaptedConnection)run_async(*fn: Callable[[Any], Awaitable[_T]]*) → _T**
    원시 asyncio 드라이버 연결이 전달되는, 주어진 함수가 반환한 어웨이터블을 실행합니다.

    이는 연결 풀 이벤트 핸들러와 같은 “동기” 메서드의 맥락 안에서 드라이버 연결의 어웨이터블 전용 메서드를 호출하는 데 사용됩니다.

    예를 들면 다음과 같습니다:

    ```python
    engine = create_async_engine(...)

    @event.listens_for(engine.sync_engine, "connect")
    def register_custom_types(
        dbapi_connection,  # ...
    ):
        dbapi_connection.run_async(
            lambda connection: connection.set_type_codec(
                "MyCustomType", encoder, decoder, ...
            )
        )
    ```

    버전 1.4.30에 추가.

    더 보기

    [연결 풀 이벤트와 다른 이벤트에서 어웨이터블 전용 드라이버 메서드 사용하기](../orm/extensions/asyncio.md#asyncio-events-run-async)
