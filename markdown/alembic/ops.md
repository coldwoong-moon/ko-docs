<!-- 원문: https://alembic.sqlalchemy.org/en/latest/ops.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 작업 레퍼런스

이 파일은 Alembic 마이그레이션 지시자에 관한 문서를 제공합니다.

여기의 지시자는 사용자가 정의한 마이그레이션 파일의 `upgrade()`와 `downgrade()` 함수, 그리고 이들이 추가로 호출하는 함수 안에서 사용합니다.

모든 지시자는 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")라는 클래스의 메서드로 존재합니다. 마이그레이션 스크립트가 실행될 때 이 객체는 `alembic.op` 데이터 멤버를 통해 스크립트에서 사용할 수 있게 되며, 이는 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")의 실제 인스턴스에 대한 *프록시*입니다. 현재 `alembic.op`는 실제 Python 모듈이며 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")의 각 메서드에 대한 개별 프록시로 채워져 있으므로, `alembic.op` 네임스페이스에서 심벌을 안전하게 임포트할 수 있습니다.

[`Operations`](#alembic.operations.Operations "alembic.operations.Operations") 시스템은 완전히 확장할 수도 있습니다. 자세한 내용은 [작업 플러그인](api/operations.md#operation-plugins)를 참고하세요.

[작업 지시자](api/operations.md#alembic-operations-toplevel) 메서드의 핵심 설계 철학은 가능한 한 최대로 알맞은 SQLAlchemy 메타데이터를 내부적으로 생성한다는 것입니다. 여기에는 보통 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")과 [`Constraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Constraint "(SQLAlchemy v2.1에서)") 객체가 포함됩니다. 그래서 관련된 문자열 이름이나 플래그만으로 마이그레이션 명령을 지정할 수 있습니다. 이 규칙의 예외에는 완전한 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체가 필요한 [`add_column()`](#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")과 [`create_table()`](#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table") 지시자가 있지만, 이때도 테이블 메타데이터는 여기서 생성됩니다.

여기의 함수는 모두 먼저 `env.py` 스크립트 안에서 [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있어야 하며, 보통 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 통해 설정합니다. 일반적인 상황에서는 실제 마이그레이션 스크립트에서 호출되고, 그 스크립트는 [`EnvironmentContext.run_migrations()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.run_migrations "alembic.runtime.environment.EnvironmentContext.run_migrations") 메서드가 호출합니다.

***class* alembic.operations.AbstractOperations**
  [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")와 [`BatchOperations`](#alembic.operations.BatchOperations "alembic.operations.BatchOperations")의 기본 클래스입니다.

  멤버의 전체 목록은 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")를 참고하세요

***class* alembic.operations.Operations(*migration_context: [MigrationContext](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")*, *impl: BatchOperationsImpl | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  고수준 마이그레이션 작업을 정의합니다.

  각 작업은 특정 [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 대해 실행되는 어떤 스키마 마이그레이션 작업에 해당하며, [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 데이터베이스에 대한 연결이나 파일 출력 스트림을 나타냅니다.

  [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")는 보통 `env.py` 스크립트에서 호출되는 [`EnvironmentContext.run_migrations()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.run_migrations "alembic.runtime.environment.EnvironmentContext.run_migrations") 메서드의 일부로 설정되지만, [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 전달하여 일반적인 Alembic 마이그레이션 밖의 사용 사례를 위한 독립적인 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations") 인스턴스를 만들 수 있습니다:

  ```python
  from alembic.migration import MigrationContext
  from alembic.operations import Operations

  conn = myengine.connect()
  ctx = MigrationContext.configure(conn)
  op = Operations(ctx)

  op.alter_column("t", "c", nullable=True)
  ```

  0.8부터 이 클래스의 메서드 대부분은 [`Operations.register_operation()`](#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation") 메서드를 사용하여 동적으로 만들어집니다.

  새 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")를 생성합니다

  **매개변수:**
    **migration_context** – [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 인스턴스입니다.

  **add_column(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: Column[Any]*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “add column” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op
    from sqlalchemy import Column, String

    op.add_column("organization", Column("name", String()))
    ```

    [`Operations.add_column()`](#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column") 메서드는 보통 SQL 명령 “ALTER TABLE… ADD COLUMN”에 해당합니다. 이 명령의 범위에서 열의 이름, 데이터 타입, null 허용 여부, 선택적인 서버 생성 기본값을 지정할 수 있습니다. 생성할 단일 열 기본 키와 외래 키 제약 조건을 제어하는 옵션도 있습니다.

    참고

    이 지시자로 모든 유형의 제약 조건을 지정할 수 있는 것은 아닙니다. NOT NULL, FOREIGN KEY, CHECK는 적용되고, PRIMARY KEY는 조건부로 적용되며, UNIQUE는 현재 적용되지 않습니다.

    1.18.2부터 다음 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 매개변수는 **무시됩니다**.

    - `unique` - [`Operations.create_unique_constraint()`](#alembic.operations.Operations.create_unique_constraint "alembic.operations.Operations.create_unique_constraint") 메서드를 사용하세요
    - `index` - [`Operations.create_index()`](#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") 메서드를 사용하세요

    **PRIMARY KEY 지원**

    제공하는 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체에는 열이 기본 키 제약 조건의 일부가 될 것임을 나타내는 `primary_key=True` 지시자가 포함될 수 있습니다. 하지만 기본적으로 인라인 “PRIMARY KEY” 지시자는 내보내지 않으며, 별도의 [`Operations.create_primary_key()`](#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key") 지시자를 사용하여 이 제약 조건을 만든다고 가정합니다. 이 제약 조건에는 다른 열이 포함될 수도 있고 명시적인 이름이 있을 수도 있습니다. 대신 인라인 “PRIMARY KEY” 지시자를 렌더링하려면 `primary_key` 매개변수와 함께 [`AddColumnOp.inline_primary_key`](api/operations.md#alembic.operations.ops.AddColumnOp.params.inline_primary_key "alembic.operations.ops.AddColumnOp") 매개변수를 지정합니다(둘 다 필요합니다):

    ```python
    from alembic import op
    from sqlalchemy import Column, INTEGER

    op.add_column(
        "organization",
        Column("id", INTEGER, primary_key=True),
        inline_primary_key=True
    )
    ```

    [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")의 `primary_key=True` 매개변수는 PostgreSQL 데이터베이스에서 `SERIAL` 데이터 타입을 사용하는 것 같은 동작도 나타냅니다. 그래서 모든 조합을 지원하기 위해 서로 독립적인 두 개의 매개변수를 제공합니다.

    버전 1.18.4에 추가: `PRIMARY KEY` 인라인 지시자의 사용을 제어하는 [`AddColumnOp.inline_primary_key`](api/operations.md#alembic.operations.ops.AddColumnOp.params.inline_primary_key "alembic.operations.ops.AddColumnOp")를 추가했습니다.

    **FOREIGN KEY 지원**

    제공하는 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체에는 원격 테이블 이름을 참조하는 [`ForeignKey`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKey "(SQLAlchemy v2.1에서)") 제약 조건 지시자가 포함될 수 있습니다. 기본적으로 Alembic은 단일 열 FOREIGN KEY 제약 조건을 별도로 추가하기 위해 두 번째 ALTER 문을 자동으로 내보냅니다:

    ```python
    from alembic import op
    from sqlalchemy import Column, INTEGER, ForeignKey

    op.add_column(
        "organization",
        Column("account_id", INTEGER, ForeignKey("accounts.id")),
    )
    ```

    ADD COLUMN 지시자 안에 FOREIGN KEY 제약 조건을 인라인으로 렌더링하려면 `inline_references` 매개변수를 사용합니다. null을 허용하는 열에서는 제약 조건이 즉시 유효한 것으로 표시되므로 큰 테이블에서 성능을 높일 수 있습니다:

    ```python
    from alembic import op
    from sqlalchemy import Column, INTEGER, ForeignKey

    op.add_column(
        "organization",
        Column("account_id", INTEGER, ForeignKey("accounts.id")),
        inline_references=True,
    )
    ```

    **서버 측 기본값 지정하기**

    [`Operations.add_column()`](#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")에 전달하는 열 인수는 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 구성 요소이며, SQLAlchemy에서 사용하는 것과 같은 방식으로 사용합니다. 특히 데이터베이스 측에서 열의 기본값을 만드는 값이나 함수는 Python 측 기본값만 지정하는 `default`가 아니라 `server_default` 매개변수로 지정합니다:

    ```python
    from alembic import op
    from sqlalchemy import Column, TIMESTAMP, func

    # specify "DEFAULT NOW" along with the column add
    op.add_column(
        "account",
        Column("timestamp", TIMESTAMP, server_default=func.now()),
    )
    ```

    **매개변수:**
      - **table_name** – 부모 테이블의 문자열 이름입니다.
      - **column** – 새 열을 나타내는 [`sqlalchemy.schema.Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체입니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_not_exists** –

        True이면 호환되는 방언에서 새 열을 만들 때 `IF NOT EXISTS` 연산자를 추가합니다

        버전 1.16.0에 추가.
      - **inline_references** –

        True이면 `FOREIGN KEY` 제약 조건을 별도의 `ALTER TABLE ADD CONSTRAINT` 문이 아니라 `REFERENCES` 구문을 사용하여 `ADD COLUMN` 지시자 안에 인라인으로 렌더링합니다. PostgreSQL, Oracle, MySQL 5.7+, MariaDB 10.5+에서 지원합니다.

        버전 1.18.2에 추가.
      - **inline_primary_key** –

        True이면 `ADD COLUMN` 지시자 안에 `PRIMARY KEY` 구를 인라인으로 렌더링합니다. 지정하지 않거나 False이면 `PRIMARY KEY`를 내보내지 않으며, 완전한 기본 키 제약 조건을 만들기 위한 추가 [`Operations.create_primary_key()`](#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key") 지시자가 마이그레이션 스크립트에 포함된다고 가정합니다.

        버전 1.18.4에 추가.

  **alter_column(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *server_default: _ServerDefaultArgument = False*, *new_column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine[Any] | [type](../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: [None](../python/builtins/constants.md#None "(Python v3.15에서)") | TypeEngine[Any] | [type](../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] = None*, *existing_server_default: _ServerDefaultArgument = False*, *existing_nullable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “alter column” 명령을 실행합니다.

    일반적으로 이름, 타입, null 허용 여부, 기본값 등 열에서 변경되는 측면만 지정하면 됩니다. 여러 변경을 한꺼번에 지정할 수도 있으며, 백엔드는 허용하는 대로 각 변경을 따로 또는 함께 내보내어 “올바르게 처리”합니다.

    MySQL은 전체 명세 없이 열을 ALTER할 수 없으므로 여기에 특별한 요구 사항이 있습니다. MySQL과 호환되는 마이그레이션 파일을 만들 때는 `existing_type`, `existing_server_default`, `existing_nullable` 매개변수를, 변경하지 않는다면 지정하는 것이 좋습니다.

    SQLAlchemy의 “스키마” 타입인 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")과 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)")에 대한 타입 변경은, 이 타입을 네이티브로 지원하지 않는 백엔드에서 타입에 딸린 제약 조건을 추가하거나 삭제할 수도 있습니다. 이 경우 `existing_type` 인수는 타입 객체에 묶여 있던 이전 제약 조건을 식별하고 제거하는 데 사용됩니다.

    **매개변수:**
      - **table_name** – 대상 테이블의 문자열 이름입니다.
      - **column_name** – 작업이 시작되기 전에 존재하는 대상 열의 문자열 이름입니다.
      - **nullable** – 선택 사항입니다. 열의 null 허용 여부를 변경하려면 `True`나 `False`를 지정하세요.
      - **server_default** – 선택 사항입니다. 열의 기본값 변경을 나타내는 문자열 SQL 표현식, [`text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 또는 [`DefaultClause`](https://docs.sqlalchemy.org/en/21/core/defaults/#sqlalchemy.schema.DefaultClause "(SQLAlchemy v2.1에서)")를 지정하세요. 기본값을 제거하려면 `None`으로 설정하세요.
      - **comment** – 열에 추가할 새 주석의 문자열 텍스트로, 선택 사항입니다.
      - **new_column_name** – 선택 사항입니다. 열 이름 변경 작업에서 새 이름을 나타내려면 여기에 문자열 이름을 지정하세요.
      - **type_** – 선택 사항입니다. 열 타입의 변경을 지정하는 [`TypeEngine`](https://docs.sqlalchemy.org/en/21/core/type_api/#sqlalchemy.types.TypeEngine "(SQLAlchemy v2.1에서)") 타입 객체입니다. 제약 조건도 나타내는 SQLAlchemy 타입(즉 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)"), [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)"))의 경우 제약 조건도 생성됩니다.
      - **autoincrement** – 열의 `AUTO_INCREMENT` 플래그를 설정합니다. 현재 MySQL 방언이 이해합니다.
      - **existing_type** – 선택 사항입니다. 이전 타입을 지정하는 [`TypeEngine`](https://docs.sqlalchemy.org/en/21/core/type_api/#sqlalchemy.types.TypeEngine "(SQLAlchemy v2.1에서)") 타입 객체입니다. 새 타입을 지정하지 않는 모든 MySQL 열 변경 작업과 SQL Server 열에서 null 허용 여부를 변경할 때 필요합니다. 또한 타입이 제약 조건을 정의할 수 있는 이른바 SQLAlchemy “스키마” 타입(즉 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)"), [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)"))일 때, 제약 조건을 삭제할 수 있도록 사용됩니다.
      - **existing_server_default** – 선택 사항입니다. 열의 기존 기본값입니다. 기존 기본값을 변경하지 않는다면 MySQL에서 필요합니다. 그렇지 않으면 MySQL이 기본값을 제거합니다.
      - **existing_nullable** – 선택 사항입니다. 열의 기존 null 허용 여부입니다. 기존 null 허용 여부를 변경하지 않는다면 MySQL에서 필요합니다. 그렇지 않으면 MySQL이 이를 NULL로 설정합니다.
      - **existing_autoincrement** – 선택 사항입니다. 열의 기존 autoincrement입니다. `AUTO_INCREMENT`를 지정하는 열을 변경하는 MySQL의 시스템에 사용됩니다.
      - **existing_comment** – 유지할 열의 기존 주석의 문자열 텍스트입니다. 열의 기존 주석을 변경하지 않는다면 MySQL에서 필요합니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **postgresql_using** – ALTER COLUMN 안의 Postgresql 전용 USING 절에 렌더링할 SQL 표현식을 나타내는 문자열 인수입니다. 이 문자열은 원시 SQL로 그대로 사용되므로, 표현식 안의 토큰에 필요한 인용이나 이스케이프를 명시적으로 포함해야 합니다.

  **batch_alter_table(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *recreate: Literal['auto', 'always', 'never'] = 'auto'*, *partial_reordering: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[tuple](../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...]] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *copy_from: Table | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *table_args: [tuple](../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[Any, ...] = ()*, *table_kwargs: Mapping[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] = {}*, *reflect_args: [tuple](../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[Any, ...] = ()*, *reflect_kwargs: Mapping[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] = {}*, *naming_convention: [dict](../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → Iterator[[BatchOperations](#alembic.operations.BatchOperations "alembic.operations.BatchOperations")]**
    일련의 테이블별 마이그레이션을 배치로 호출합니다.

    배치 모드는 한 테이블에 대한 일련의 작업을 구문적으로 묶을 수 있게 하며, 테이블 마이그레이션의 다른 모드, 특히 SQLite에 필요한 “재생성” 방식의 마이그레이션을 가능하게 합니다.

    “재생성” 방식은 다음과 같습니다.

    1. 배치 안의 마이그레이션 지시자를 바탕으로 한 새 명세로, 임시 이름을 사용하여 새 테이블을 만듭니다.
    2. 기존 테이블의 데이터를 새 테이블로 복사합니다.
    3. 기존 테이블을 삭제합니다.
    4. 새 테이블의 이름을 기존 테이블 이름으로 바꿉니다.

    이 지시자는 기본적으로 SQLite 백엔드에서만, 그리고 `add_column()` 이외의 것처럼 이 형태가 필요한 지시자가 있을 때만 “재생성” 방식을 사용합니다. 다른 백엔드에서 배치 작업은 표준 ALTER TABLE 작업을 사용하여 진행됩니다.

    이 메서드는 [`BatchOperations`](#alembic.operations.BatchOperations "alembic.operations.BatchOperations")의 인스턴스를 반환하는 컨텍스트 관리자로 사용합니다. 이 객체는 테이블 이름과 스키마 이름을 생략한다는 점을 제외하면 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")와 같습니다. 예를 들면 다음과 같습니다:

    ```python
    with op.batch_alter_table("some_table") as batch_op:
        batch_op.add_column(Column("foo", Integer))
        batch_op.drop_column("bar")
    ```

    컨텍스트 관리자 안의 작업은 컨텍스트가 끝날 때 한꺼번에 호출됩니다. SQLite에 대해 실행할 때 SQLite의 ALTER TABLE이 지원하지 않는 작업이 마이그레이션에 포함되어 있으면, 전체 테이블이 새 명세의 새 테이블로 복사되고 모든 데이터도 옮겨집니다.

    복사 작업은 기본적으로 리플렉션을 사용하여 테이블의 현재 구조를 가져오므로, 이 모드의 [`batch_alter_table()`](#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")은 마이그레이션이 “온라인” 모드에서 실행되어야 합니다. 기존 `Table` 객체를 가리키는 `copy_from` 매개변수를 전달하면 이 리플렉션 단계를 우회합니다.

    참고

    테이블 복사 작업은 현재 CHECK 제약 조건을 복사하지 않으며, SQLite에서 가능한 이름 없는 UNIQUE 제약 조건도 복사하지 않을 수 있습니다. 우회 방법은 [제약 조건 다루기](batch.md#sqlite-batch-constraints) 절을 참고하세요.

    **매개변수:**
      - **table_name** – 테이블의 이름입니다
      - **schema** – 스키마 이름으로, 선택 사항입니다.
      - **recreate** – 어떤 상황에서 테이블을 재생성할지 지정합니다. 기본값인 `"auto"`에서 SQLite 방언은 `add_column()`, `create_index()`, `drop_index()` 이외의 작업이 있으면 테이블을 재생성합니다. 다른 옵션으로는 `"always"`와 `"never"`가 있습니다.
      - **copy_from** –

        복사할 테이블의 구조로 사용할 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체로, 선택 사항입니다. 생략하면 테이블 리플렉션을 사용하여 테이블의 구조를 가져옵니다.

        더 보기

        [오프라인 모드에서 작업하기](batch.md#batch-offline-mode)

        [`reflect_args`](#alembic.operations.Operations.batch_alter_table.params.reflect_args "alembic.operations.Operations.batch_alter_table")

        [`reflect_kwargs`](#alembic.operations.Operations.batch_alter_table.params.reflect_kwargs "alembic.operations.Operations.batch_alter_table")
      - **reflect_args** – 리플렉션/복사되는 테이블 구조에 적용할 추가 위치 인수의 시퀀스입니다. [`copy_from`](#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table")으로 전체 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")을 전달하는 대신, 리플렉션할 테이블에 열과 제약 조건 재정의를 전달하는 데 사용할 수 있습니다.
      - **reflect_kwargs** – 복사되는 테이블 구조에 적용할 추가 키워드 인수의 딕셔너리입니다. [`copy_from`](#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table")으로 전체 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")을 전달하는 대신, 리플렉션할 테이블에 추가 테이블 옵션과 리플렉션 옵션을 전달하는 데 사용할 수 있습니다.
      - **table_args** – 새 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")을 만들 때 원본 테이블에서 복사한 것에 더해 적용할 추가 위치 인수의 시퀀스입니다. 리플렉션되지 않을 수 있는 CHECK 제약 조건 같은 추가 제약 조건을 제공하는 데 사용할 수 있습니다.
      - **table_kwargs** – 새 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")을 만들 때 원본 테이블에서 복사한 것에 더해 적용할 추가 키워드 인수의 딕셔너리입니다. 리플렉션되지 않을 수 있는 추가 테이블 옵션을 제공하는 데 사용할 수 있습니다.
      - **naming_convention** –

        리플렉션 과정에서 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")에 적용할, [Operations와 Autogenerate에 이름 규칙 통합하기](naming.md#autogen-naming-conventions)에서 설명한 형식의 이름 규칙 딕셔너리입니다. SQLite 제약 조건은 이 백엔드에서 리플렉션될 때 이름이 없으므로, 이를 삭제하려면 보통 이 딕셔너리가 필요합니다. SQLAlchemy **0.9.4** 이상이 필요합니다.

        더 보기

        [이름이 없거나 있는 외래 키 제약 조건 삭제하기](batch.md#dropping-sqlite-foreign-keys)
      - **partial_reordering** –

        새로 만들어지는 테이블에서 둘 이상의 열에 대해 원하는 순서를 제안하는 튜플의 리스트입니다. [`batch_alter_table.recreate`](#alembic.operations.Operations.batch_alter_table.params.recreate "alembic.operations.Operations.batch_alter_table")가 `"always"`로 설정되어 있어야 합니다. 열 “a”, “b”, “c”, “d”가 있는 테이블의 예는 다음과 같습니다.

        모든 열의 순서를 지정합니다:

        ```python
        with op.batch_alter_table(
            "some_table",
            recreate="always",
            partial_reordering=[("c", "d", "a", "b")],
        ) as batch_op:
            pass
        ```

        ”d”가 “c”보다 앞에, “b”가 “a”보다 앞에 오도록 합니다:

        ```python
        with op.batch_alter_table(
            "some_table",
            recreate="always",
            partial_reordering=[("d", "c"), ("b", "a")],
        ) as batch_op:
            pass
        ```

        partial_reordering 집합에 포함되지 않은 열의 순서는 정의되지 않습니다. 따라서 최상의 결과를 얻으려면 모든 열의 전체 순서를 지정하는 것이 가장 좋습니다.

    참고

    배치 모드에는 SQLAlchemy 0.8 이상이 필요합니다.

    더 보기

    [SQLite와 그 밖의 데이터베이스에서 “배치” 마이그레이션 실행하기](batch.md#batch-migrations)

  **bulk_insert(*table: Table | TableClause*, *rows: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[dict](../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]]*, *, *multiinsert: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") = True*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “bulk insert” 작업을 실행합니다.

    실제 연결에서 실행하는 상황과 SQL 스크립트를 생성하는 상황 모두에서 똑같이 잘 동작하는, 여러 행의 INSERT를 나타내는 수단을 제공합니다. SQL 스크립트의 경우 값은 문에 인라인으로 렌더링됩니다.

    e.g.:

    ```python
    from alembic import op
    from datetime import date
    from sqlalchemy.sql import table, column
    from sqlalchemy import String, Integer, Date

    # Create an ad-hoc table to use for the insert statement.
    accounts_table = table(
        "account",
        column("id", Integer),
        column("name", String),
        column("create_date", Date),
    )

    op.bulk_insert(
        accounts_table,
        [
            {
                "id": 1,
                "name": "John Smith",
                "create_date": date(2010, 10, 5),
            },
            {
                "id": 2,
                "name": "Ed Williams",
                "create_date": date(2007, 5, 27),
            },
            {
                "id": 3,
                "name": "Wendy Jones",
                "create_date": date(2008, 8, 15),
            },
        ],
    )
    ```

    –sql 모드를 사용할 때 날짜나 다른 특수 타입 같은 일부 데이터 타입은 자동으로 인라인 렌더링되지 않을 수 있습니다. 이런 문제가 있으면 [`Operations.inline_literal()`](#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")을 사용할 수 있습니다:

    ```python
    op.bulk_insert(
        accounts_table,
        [
            {
                "id": 1,
                "name": "John Smith",
                "create_date": op.inline_literal("2010-10-05"),
            },
            {
                "id": 2,
                "name": "Ed Williams",
                "create_date": op.inline_literal("2007-05-27"),
            },
            {
                "id": 3,
                "name": "Wendy Jones",
                "create_date": op.inline_literal("2008-08-15"),
            },
        ],
        multiinsert=False,
    )
    ```

    [`Operations.inline_literal()`](#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")을 [`Operations.bulk_insert()`](#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert")와 함께 사용할 때, 문이 “온라인”(즉 –sql이 아닌) 모드에서 동작하려면 [`multiinsert`](#alembic.operations.Operations.bulk_insert.params.multiinsert "alembic.operations.Operations.bulk_insert") 플래그를 `False`로 설정해야 합니다. 그러면 각각 고유한 VALUES 절을 가진 개별 INSERT 문이 데이터베이스로 내보내지므로, 값을 바인드 매개변수로 전달하려 하지 않고 “인라인” 값을 계속 렌더링할 수 있습니다.

    **매개변수:**
      - **table** – INSERT의 대상을 나타내는 테이블 객체입니다.
      - **rows** – 행을 나타내는 딕셔너리의 리스트입니다.
      - **multiinsert** – 기본값인 True이고 –sql 모드가 활성화되어 있지 않으면, INSERT 문은 “executemany()” 방식으로 실행되어 딕셔너리 리스트의 모든 요소가 하나의 리스트에 담긴 바인드 매개변수로 전달됩니다. False로 설정하면 매개변수 집합마다 개별 INSERT 문을 내보내며, 매개변수 집합에 리터럴이 아닌 값이 있는 경우에 필요합니다.

  **create_check_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *condition: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | ColumnElement[[bool](../python/builtins/functions.md#bool "(Python v3.15에서)")] | TextClause*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “create check constraint” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op
    from sqlalchemy.sql import column, func

    op.create_check_constraint(
        "ck_user_name_len",
        "user",
        func.len(column("name")) > 5,
    )
    ```

    CHECK 제약 조건은 보통 SQL 표현식에 대한 것이므로 대개 임시 테이블 메타데이터가 필요합니다. 이 함수는 CREATE 문을 내보내기 위해 주어진 인수를 익명 테이블에 묶인 [`sqlalchemy.schema.CheckConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.CheckConstraint "(SQLAlchemy v2.1에서)")로 변환합니다.

    **매개변수:**
      - **name** – 체크 제약 조건의 이름입니다. ALTER 문을 내보내려면 이름이 필요합니다. [Configuring Constraint Naming Conventions](https://docs.sqlalchemy.org/en/21/core/constraints/#constraint-naming-conventions "(SQLAlchemy v2.1에서)")에서 설명하는 것과 같은 자동 이름 규칙을 사용하는 설정에서는, 제약 조건이 테이블과 연결될 때 이벤트 리스너가 제약 조건 객체에 이름을 적용하므로 여기의 `name`은 `None`일 수 있습니다.
      - **table_name** – 원본 테이블의 문자열 이름입니다.
      - **condition** – 제약 조건의 조건이 되는 SQL 표현식입니다. 문자열이나 SQLAlchemy 표현식 언어 구조일 수 있습니다.
      - **deferrable** – 불리언으로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 DEFERRABLE이나 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 문자열로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 INITIALLY <value>를 내보냅니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.

  **create_exclude_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, elements: Any*, *kw: Any*) → Table | [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 EXCLUDE 제약 조건을 만드는 변경을 실행합니다.

    참고

    이 메서드는 Postgresql 전용이며, SQLAlchemy 1.0 이상도 필요합니다.

    e.g.:

    ```python
    from alembic import op

    op.create_exclude_constraint(
        "user_excl",
        "user",
        ("period", "&&"),
        ("group", "="),
        where=("group != 'some group'"),
    )
    ```

    표현식은 `ExcludeConstraint` 객체 자체와 같은 방식으로 동작합니다. 일반 문자열을 전달하면 인용 규칙을 직접 적용해야 합니다.

    **매개변수:**
      - **name** – 제약 조건의 이름입니다.
      - **table_name** – 원본 테이블의 문자열 이름입니다.
      - **elements** – 제외 조건입니다.
      - **where** – 선택적 WHERE 절로 사용할 SQL 표현식이나 SQL 문자열입니다.
      - **deferrable** – 불리언으로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 DEFERRABLE이나 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 문자열로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 INITIALLY <value>를 내보냅니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다.

  **create_foreign_key(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *source_table: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *referent_table: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *local_cols: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *remote_cols: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *onupdate: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *ondelete: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *deferrable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *initially: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *match: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *source_schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *referent_schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “create foreign key” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op

    op.create_foreign_key(
        "fk_user_address",
        "address",
        "user",
        ["user_id"],
        ["id"],
    )
    ```

    내부적으로 필요한 열이 들어 있는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 생성한 다음, 새 [`ForeignKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKeyConstraint "(SQLAlchemy v2.1에서)") 객체를 생성하여 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")과 연결합니다. 이 동작과 연결된 모든 이벤트 리스너는 정상적으로 실행됩니다. 최종적으로 [`AddConstraint`](https://docs.sqlalchemy.org/en/21/core/ddl/#sqlalchemy.schema.AddConstraint "(SQLAlchemy v2.1에서)") 구성 요소를 사용하여 ALTER 문을 생성합니다.

    **매개변수:**
      - **constraint_name** – 외래 키 제약 조건의 이름입니다. ALTER 문을 내보내려면 이름이 필요합니다. [Configuring Constraint Naming Conventions](https://docs.sqlalchemy.org/en/21/core/constraints/#constraint-naming-conventions "(SQLAlchemy v2.1에서)")에서 설명하는 것과 같은 자동 이름 규칙을 사용하는 설정에서는, 제약 조건이 테이블과 연결될 때 이벤트 리스너가 제약 조건 객체에 이름을 적용하므로 여기의 `name`은 `None`일 수 있습니다.
      - **source_table** – 원본 테이블의 문자열 이름입니다.
      - **referent_table** – 대상 테이블의 문자열 이름입니다.
      - **local_cols** – 원본 테이블에 있는 문자열 열 이름의 리스트입니다.
      - **remote_cols** – 원격 테이블에 있는 문자열 열 이름의 리스트입니다.
      - **onupdate** – 문자열로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 ON UPDATE <value>를 내보냅니다. 일반적인 값에는 CASCADE, DELETE, RESTRICT가 있습니다.
      - **ondelete** – 문자열로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 ON DELETE <value>를 내보냅니다. 일반적인 값에는 CASCADE, DELETE, RESTRICT가 있습니다.
      - **deferrable** – 불리언으로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 DEFERRABLE이나 NOT DEFERRABLE을 내보냅니다.
      - **source_schema** – 원본 테이블의 스키마 이름으로, 선택 사항입니다.
      - **referent_schema** – 대상 테이블의 스키마 이름으로, 선택 사항입니다.

  **create_index(*index_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]]*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *unique: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *if_not_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “create index” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op

    op.create_index("ik_test", "t1", ["foo", "bar"])
    ```

    [`sqlalchemy.sql.expression.text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소를 사용하여 함수 기반 인덱스를 만들 수 있습니다:

    ```python
    from alembic import op
    from sqlalchemy import text

    op.create_index("ik_test", "t1", [text("lower(foo)")])
    ```

    **매개변수:**
      - **index_name** – 인덱스의 이름입니다.
      - **table_name** – 인덱스를 소유하는 테이블의 이름입니다.
      - **columns** – 문자열 열 이름과 [`text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소로 이루어진 리스트입니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **unique** – True이면 고유 인덱스를 만듭니다.
      - **quote** – 이 열 이름의 인용을 강제로 켜거나 끕니다. 각각 `True`와 `False`에 해당합니다. 기본값인 `None`으로 두면 이름이 대소문자를 구분하는지(대문자가 하나 이상 있는 식별자는 대소문자를 구분하는 것으로 취급) 또는 예약어인지에 따라 열 식별자를 인용합니다. 이 플래그는 SQLAlchemy 방언이 알지 못하는 예약어를 강제로 인용할 때만 필요합니다.
      - **if_not_exists** –

        True이면 새 인덱스를 만들 때 IF NOT EXISTS 연산자를 추가합니다.

        버전 1.12.0에 추가.
      - ****kw** – 위에서 언급하지 않은 추가 키워드 인수는 방언 전용이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 대한 자세한 내용은 [Dialects](https://docs.sqlalchemy.org/en/21/dialects/#dialect-toplevel "(SQLAlchemy v2.1에서)")에서 개별 방언에 관한 문서를 참고하세요.

  **create_primary_key(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “create primary key” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op

    op.create_primary_key("pk_my_table", "my_table", ["id", "version"])
    ```

    내부적으로 필요한 열이 들어 있는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 생성한 다음, 새 [`PrimaryKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.PrimaryKeyConstraint "(SQLAlchemy v2.1에서)") 객체를 생성하여 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")과 연결합니다. 이 동작과 연결된 모든 이벤트 리스너는 정상적으로 실행됩니다. 최종적으로 [`AddConstraint`](https://docs.sqlalchemy.org/en/21/core/ddl/#sqlalchemy.schema.AddConstraint "(SQLAlchemy v2.1에서)") 구성 요소를 사용하여 ALTER 문을 생성합니다.

    **매개변수:**
      - **constraint_name** – 기본 키 제약 조건의 이름입니다. ALTER 문을 내보내려면 이름이 필요합니다. [Configuring Constraint Naming Conventions](https://docs.sqlalchemy.org/en/21/core/constraints/#constraint-naming-conventions "(SQLAlchemy v2.1에서)")에서 설명하는 것과 같은 자동 이름 규칙을 사용하는 설정에서는, 제약 조건이 테이블과 연결될 때 이벤트 리스너가 제약 조건 객체에 이름을 적용하므로 여기의 `name`은 `None`일 수 있습니다.
      - **table_name** – 대상 테이블의 문자열 이름입니다.
      - **columns** – 기본 키 제약 조건에 적용할 문자열 열 이름의 리스트입니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.

  **create_table(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, columns: SchemaItem*, *if_not_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → Table**
    현재 마이그레이션 컨텍스트를 사용하여 “create table” 명령을 실행합니다.

    이 지시자는 전통적인 [`sqlalchemy.schema.Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 구성 요소와 비슷한 인수 목록을 받지만 메타데이터는 받지 않습니다:

    ```python
    from sqlalchemy import INTEGER, VARCHAR, NVARCHAR, Column
    from alembic import op

    op.create_table(
        "account",
        Column("id", INTEGER, primary_key=True),
        Column("name", VARCHAR(50), nullable=False),
        Column("description", NVARCHAR(200)),
        Column("timestamp", TIMESTAMP, server_default=func.now()),
    )
    ```

    [`create_table()`](#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table")은 SQLAlchemy 라이브러리의 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 구성 요소를 직접 받습니다. 특히 데이터베이스 측에서 만들 기본값은 Python 측 기본값만 지정하는 `default`가 아니라 `server_default` 매개변수로 지정합니다:

    ```python
    from alembic import op
    from sqlalchemy import Column, TIMESTAMP, func

    # specify "DEFAULT NOW" along with the "timestamp" column
    op.create_table(
        "account",
        Column("id", INTEGER, primary_key=True),
        Column("timestamp", TIMESTAMP, server_default=func.now()),
    )
    ```

    이 함수는 주어진 테이블 명세에 해당하는 새로 만든 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체도 반환합니다. 이 객체는 즉시 SQL 작업, 특히 [`Operations.bulk_insert()`](#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert")에 사용하기 적합합니다:

    ```python
    from sqlalchemy import INTEGER, VARCHAR, NVARCHAR, Column
    from alembic import op

    account_table = op.create_table(
        "account",
        Column("id", INTEGER, primary_key=True),
        Column("name", VARCHAR(50), nullable=False),
        Column("description", NVARCHAR(200)),
        Column("timestamp", TIMESTAMP, server_default=func.now()),
    )

    op.bulk_insert(
        account_table,
        [
            {"name": "A1", "description": "account 1"},
            {"name": "A2", "description": "account 2"},
        ],
    )
    ```

    **매개변수:**
      - **table_name** – 테이블의 이름입니다
      - ***columns** – 테이블 안의 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체 모음과, 선택적인 [`Constraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Constraint "(SQLAlchemy v2.1에서)") 객체 및 [`Index`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Index "(SQLAlchemy v2.1에서)") 객체입니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_not_exists** –

        True이면 새 테이블을 만들 때 IF NOT EXISTS 연산자를 추가합니다.

        버전 1.13.3에 추가.
      - ****kw** – 그 밖의 키워드 인수는 명령을 위해 만들어지는 내부의 [`sqlalchemy.schema.Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체에 전달됩니다.

    **반환:**
      주어진 매개변수에 해당하는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체입니다.

  **create_table_comment(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    테이블의 주석을 설정하는 COMMENT ON 작업을 내보냅니다.

    **매개변수:**
      - **table_name** – 대상 테이블의 문자열 이름입니다.
      - **comment** – 지정된 테이블에 등록할 주석의 문자열 값입니다.
      - **existing_comment** – 지정된 테이블에 이미 등록된 주석의 문자열 값입니다. 작업을 되돌릴 수 있도록 autogenerate 안에서 사용되지만, 직접 사용할 때는 필요하지 않습니다.

    더 보기

    [`Operations.drop_table_comment()`](#alembic.operations.Operations.drop_table_comment "alembic.operations.Operations.drop_table_comment")

    [`Operations.alter_column.comment`](#alembic.operations.Operations.alter_column.params.comment "alembic.operations.Operations.alter_column")

  **create_unique_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “create unique constraint” 명령을 실행합니다.

    e.g.:

    ```python
    from alembic import op
    op.create_unique_constraint("uq_user_name", "user", ["name"])
    ```

    내부적으로 필요한 열이 들어 있는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 생성한 다음, 새 [`UniqueConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.UniqueConstraint "(SQLAlchemy v2.1에서)") 객체를 생성하여 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")과 연결합니다. 이 동작과 연결된 모든 이벤트 리스너는 정상적으로 실행됩니다. 최종적으로 [`AddConstraint`](https://docs.sqlalchemy.org/en/21/core/ddl/#sqlalchemy.schema.AddConstraint "(SQLAlchemy v2.1에서)") 구성 요소를 사용하여 ALTER 문을 생성합니다.

    **매개변수:**
      - **name** – 고유 제약 조건의 이름입니다. ALTER 문을 내보내려면 이름이 필요합니다. [Configuring Constraint Naming Conventions](https://docs.sqlalchemy.org/en/21/core/constraints/#constraint-naming-conventions "(SQLAlchemy v2.1에서)")에서 설명하는 것과 같은 자동 이름 규칙을 사용하는 설정에서는, 제약 조건이 테이블과 연결될 때 이벤트 리스너가 제약 조건 객체에 이름을 적용하므로 여기의 `name`은 `None`일 수 있습니다.
      - **table_name** – 원본 테이블의 문자열 이름입니다.
      - **columns** – 원본 테이블에 있는 문자열 열 이름의 리스트입니다.
      - **deferrable** – 불리언으로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 DEFERRABLE이나 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 문자열로, 선택 사항입니다. 설정하면 이 제약 조건의 DDL을 실행할 때 INITIALLY <value>를 내보냅니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.

  **drop_column(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “drop column” 명령을 실행합니다.

    e.g.:

    ```python
    drop_column("organization", "account_id")
    ```

    **매개변수:**
      - **table_name** – 테이블의 이름입니다
      - **column_name** – 열의 이름입니다
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_exists** –

        True이면 호환되는 방언에서 새 열을 삭제할 때 IF EXISTS 연산자를 추가합니다

        버전 1.16.0에 추가.
      - **mssql_drop_check** – 불리언으로, 선택 사항입니다. `True`이면 Microsoft SQL Server에서만, 먼저 sys.check_constraints에서 @variable로 선택하는 SQL 스크립트 호환 블록을 사용하여 열의 CHECK 제약 조건을 삭제한 다음, 그 제약 조건에 대해 별도의 DROP CONSTRAINT를 실행합니다.
      - **mssql_drop_default** – 불리언으로, 선택 사항입니다. `True`이면 Microsoft SQL Server에서만, 먼저 sys.default_constraints에서 @variable로 선택하는 SQL 스크립트 호환 블록을 사용하여 열의 DEFAULT 제약 조건을 삭제한 다음, 그 기본값에 대해 별도의 DROP CONSTRAINT를 실행합니다.
      - **mssql_drop_foreign_key** – 불리언으로, 선택 사항입니다. `True`이면 Microsoft SQL Server에서만, 먼저 sys.foreign_keys/sys.foreign_key_columns에서 @variable로 선택하는 SQL 스크립트 호환 블록을 사용하여 열의 단일 FOREIGN KEY 제약 조건을 삭제한 다음, 그 기본값에 대해 별도의 DROP CONSTRAINT를 실행합니다. 현재는 그 열을 참조하는 FK 제약 조건이 정확히 하나일 때만 동작합니다.

  **drop_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    주어진 이름의 제약 조건을 삭제하며, 보통 DROP CONSTRAINT를 사용합니다.

    **매개변수:**
      - **constraint_name** – 제약 조건의 이름입니다.
      - **table_name** – 테이블 이름입니다.
      - **type_** – 선택 사항이지만 MySQL에서는 필수입니다. ‘foreignkey’, ‘primary’, ‘unique’, ‘check’ 중 하나일 수 있습니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_exists** –

        True이면 제약 조건을 삭제할 때 IF EXISTS 연산자를 추가합니다

        버전 1.16.0에 추가.

  **drop_index(*index_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “drop index” 명령을 실행합니다.

    e.g.:

    ```python
    drop_index("accounts")
    ```

    **매개변수:**
      - **index_name** – 인덱스의 이름입니다.
      - **table_name** – 인덱스를 소유하는 테이블의 이름입니다. Microsoft SQL Server 같은 일부 백엔드에서 필요합니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_exists** –

        True이면 인덱스를 삭제할 때 IF EXISTS 연산자를 추가합니다.

        버전 1.12.0에 추가.
      - ****kw** – 위에서 언급하지 않은 추가 키워드 인수는 방언 전용이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 대한 자세한 내용은 [Dialects](https://docs.sqlalchemy.org/en/21/dialects/#dialect-toplevel "(SQLAlchemy v2.1에서)")에서 개별 방언에 관한 문서를 참고하세요.

  **drop_table(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 “drop table” 명령을 실행합니다.

    e.g.:

    ```python
    drop_table("accounts")
    ```

    **매개변수:**
      - **table_name** – 테이블의 이름입니다
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.
      - **if_exists** –

        True이면 테이블을 삭제할 때 IF EXISTS 연산자를 추가합니다.

        버전 1.13.3에 추가.
      - ****kw** – 그 밖의 키워드 인수는 명령을 위해 만들어지는 내부의 [`sqlalchemy.schema.Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체에 전달됩니다.

  **drop_table_comment(*table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    테이블에 설정된 기존 주석을 제거하는 “drop table comment” 작업을 실행합니다.

    **매개변수:**
      - **table_name** – 대상 테이블의 문자열 이름입니다.
      - **existing_comment** – 지정된 테이블에 이미 등록된 주석의 문자열 값으로, 선택 사항입니다.

    더 보기

    [`Operations.create_table_comment()`](#alembic.operations.Operations.create_table_comment "alembic.operations.Operations.create_table_comment")

    [`Operations.alter_column.comment`](#alembic.operations.Operations.alter_column.params.comment "alembic.operations.Operations.alter_column")

  **execute(*sqltext: Executable | [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *execution_options: [dict](../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 주어진 SQL을 실행합니다.

    주어진 SQL은 일반 문자열일 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    op.execute("INSERT INTO table (foo) VALUES ('some value')")
    ```

    또는 어떤 종류의 Core SQL 표현식 구성 요소든 될 수 있습니다. 아래에서는 update 구성 요소를 사용합니다:

    ```python
    from sqlalchemy.sql import table, column
    from sqlalchemy import String
    from alembic import op

    account = table("account", column("name", String))
    op.execute(
        account.update()
        .where(account.c.name == op.inline_literal("account 1"))
        .values({"name": op.inline_literal("account 2")})
    )
    ```

    위에서는 SQLAlchemy의 [`sqlalchemy.sql.expression.table()`](https://docs.sqlalchemy.org/en/21/core/selectable/#sqlalchemy.sql.expression.table "(SQLAlchemy v2.1에서)")과 [`sqlalchemy.sql.expression.column()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.column "(SQLAlchemy v2.1에서)") 구성 요소를 사용하여 UPDATE 문만을 위한 간단한 임시 테이블 구성 요소를 만들었습니다. 물론 완전한 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 구성 요소도 아무 문제 없이 동작합니다. 다만 이전 마이그레이션과의 호환성을 깨뜨릴 수 있는 모듈에서 임포트하기보다, 최소한 테이블 정의가 마이그레이션 스크립트 안에서 자체 완결되도록 하는 것이 권장되는 방식입니다.

    SQL 스크립트 컨텍스트에서는 문이 출력 스트림으로 직접 내보내집니다. 하지만 이 함수는 “오프라인” 모드로 실행할 수 있는 변경 스크립트를 생성하는 데 맞춰져 있으므로 반환되는 결과가 *없습니다*. 또한 매개변수화된 문은 오프라인 모드에서 *동작하지 않으므로* 여기서는 권장하지 않습니다. 위에서는 매개변수를 사용할 자리에 [`inline_literal()`](#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")을 사용합니다.

    매개변수도 정상적으로 사용할 수 있는, 연결된 데이터베이스와의 완전한 상호 작용에는 컨텍스트에서 제공하는 “bind”를 사용하세요:

    ```python
    from alembic import op

    connection = op.get_bind()

    connection.execute(
        account.update()
        .where(account.c.name == "account 1")
        .values({"name": "account 2"})
    )
    ```

    또한 문을 일반 문자열로 전달하면, 전달되기 전에 먼저 [`sqlalchemy.sql.expression.text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소로 강제 변환됩니다. 드문 경우이지만 리터럴 SQL 문자열에 쌍점이 들어 있으면 다음과 같이 백슬래시로 이스케이프해야 합니다:

    ```python
    op.execute(r"INSERT INTO table (foo) VALUES ('\:colon_value')")
    ```

    **매개변수:**
      **sqltext** – 다음을 포함한 모든 유효한 SQLAlchemy 표현식입니다.

    - 문자열
    - [`sqlalchemy.sql.expression.text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소.
    - [`sqlalchemy.sql.expression.insert()`](https://docs.sqlalchemy.org/en/21/core/dml/#sqlalchemy.sql.expression.insert "(SQLAlchemy v2.1에서)") 구성 요소.
    - [`sqlalchemy.sql.expression.update()`](https://docs.sqlalchemy.org/en/21/core/dml/#sqlalchemy.sql.expression.update "(SQLAlchemy v2.1에서)") 구성 요소.
    - [`sqlalchemy.sql.expression.delete()`](https://docs.sqlalchemy.org/en/21/core/dml/#sqlalchemy.sql.expression.delete "(SQLAlchemy v2.1에서)") 구성 요소.
    - SQLAlchemy Core 문서에서 설명하는 모든 “executable”. 결과 집합은 반환되지 않습니다.

    참고

    일반 문자열을 전달하면 문은 [`sqlalchemy.sql.expression.text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소로 강제 변환됩니다. 이 구성 요소는 `:foo`처럼 쌍점이 있는 기호를 바인드 매개변수로 간주합니다. 이를 피하려면 `\:foo`처럼 쌍점 기호를 이스케이프하세요.

    **매개변수:**
      **execution_options** – 실행 옵션의 딕셔너리로, 선택 사항입니다. [`sqlalchemy.engine.Connection.execution_options()`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection.execution_options "(SQLAlchemy v2.1에서)")에 전달됩니다.

  **f(*name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → conv**
    이미 이름 규칙이 적용된 문자열 이름임을 나타냅니다.

    이 기능은 SQLAlchemy `naming_convention` 기능과 결합하여, 이미 이름 규칙이 적용된 제약 조건 이름과 그렇지 않은 이름을 구분합니다. 이름 규칙 안에서 `"%(constraint_name)s"` 토큰을 사용하는 경우, 이 특정 이름이 고정되어야 함을 식별할 수 있도록 이 기능이 필요합니다.

    제약 조건에 [`Operations.f()`](#alembic.operations.Operations.f "alembic.operations.Operations.f")를 사용하면 이름 규칙이 적용되지 않습니다:

    ```python
    op.add_column("t", "x", Boolean(name=op.f("ck_bool_t_x")))
    ```

    위에서 생성되는 CHECK 제약 조건의 이름은 이름 규칙의 사용 여부와 관계없이 `ck_bool_t_x`가 됩니다.

    반면 이름 규칙을 사용하고 있고 ‘f’를 사용하지 않으면 이름은 규칙에 따라 변환됩니다. `target_metadata`에 이름 규칙 `{"ck": "ck_bool_%(table_name)s_%(constraint_name)s"}`가 들어 있다면, 다음 코드의 출력은:

    ```python
    op.add_column("t", "x", Boolean(name="x"))
    ```

    다음과 같습니다:

    ```python
    CONSTRAINT ck_bool_t_x CHECK (x in (1, 0)))
    ```

    특정 제약 조건 이름이 이미 변환되어 있으면 autogenerate의 출력에 이 함수가 렌더링됩니다.

  **get_bind() → Connection**
    현재 ‘bind’를 반환합니다.

    일반적인 상황에서 이는 데이터베이스로 SQL을 내보내는 데 현재 사용 중인 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")입니다.

    SQL 스크립트 컨텍스트에서 이 값은 `None`입니다. [TODO: verify this]

  **get_context() → [MigrationContext](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")**
    현재 사용 중인 [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체를 반환합니다.

  ***classmethod* implementation_for(*op_cls: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*, *replace: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [Callable](../python/library/typing.md#typing.Callable "(Python v3.15에서)")[[_C], _C]**
    주어진 [`MigrateOperation`](api/operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")의 구현을 등록합니다.

    **매개변수:**
      **replace** –

      True이면 주어진 작업 클래스에 대해 이미 등록된 구현을 교체할 수 있습니다. 기본 동작을 확장하거나, 수정하거나, 조건부로 호출할 수 있는 다른 구현을 제공하여 [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 같은 내장 작업을 사용자 지정할 수 있습니다.

      버전 1.17.2에 추가.

    이것은 작업 확장 API의 일부입니다.

    더 보기

    [작업 플러그인](api/operations.md#operation-plugins)

    [기존 작업 확장하기](api/operations.md#operations-extending-builtin)

  **inline_literal(*value: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [int](../python/builtins/functions.md#int "(Python v3.15에서)")*, *type_: TypeEngine[Any] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → _literal_bindparam**
    INSERT, UPDATE, DELETE 문에서 사용하기 적합한 ‘인라인 리터럴’ 표현식을 만듭니다.

    Alembic을 “오프라인” 모드로 사용할 때, CRUD 작업은 리터럴 값에 관한 SQLAlchemy의 기본 동작, 즉 리터럴 값을 바인드 값으로 변환하여 DBAPI 커서의 `execute()` 메서드에 따로 전달하는 동작과 호환되지 않습니다. 오프라인 SQL 스크립트에서는 이 값들이 인라인으로 렌더링되어야 합니다. 신뢰할 수 없는 입력을 처리하는 애플리케이션에서 인라인 리터럴 값은 **엄청난** 보안 허점이라는 점을 항상 유의해야 하지만, 스키마 마이그레이션은 이런 상황에서 실행되지 않으므로 리터럴을 인라인으로 렌더링해도 안전합니다. 다만 날짜 같은 고급 타입은 SQLAlchemy에서 직접 지원되지 않을 수 있습니다.

    [`Operations.inline_literal()`](#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")의 사용 예는 [`Operations.execute()`](#alembic.operations.Operations.execute "alembic.operations.Operations.execute")를 참고하세요.

    방언이 지원하는 단순한 타입에 대해 “리터럴” 값을 자동으로 인라인 렌더링하도록 환경을 설정할 수도 있습니다. 더 최근에 추가된 이 기능은 [`EnvironmentContext.configure.literal_binds`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.literal_binds "alembic.runtime.environment.EnvironmentContext.configure")를 참고하세요.

    **매개변수:**
      - **value** – 렌더링할 값입니다. 문자열, 정수, 단순한 숫자는 지원됩니다. 불리언, 날짜 같은 다른 타입은 백엔드에 따라 아직 지원되지 않을 수 있습니다.
      - **type_** – 선택 사항입니다. 이 값의 타입을 지정하는 [`sqlalchemy.types.TypeEngine`](https://docs.sqlalchemy.org/en/21/core/type_api/#sqlalchemy.types.TypeEngine "(SQLAlchemy v2.1에서)") 서브클래스입니다. SQLAlchemy 표현식에서는 보통 값 자체의 Python 타입과 값이 사용되는 컨텍스트에서 자동으로 도출됩니다.

    더 보기

    [`EnvironmentContext.configure.literal_binds`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.literal_binds "alembic.runtime.environment.EnvironmentContext.configure")

  **invoke(*operation: [MigrateOperation](api/operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")*) → Any**
    주어진 [`MigrateOperation`](api/operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")을 이 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations") 인스턴스를 기준으로 호출합니다.

  ***classmethod* register_operation(*name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *sourcename: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [Callable](../python/library/typing.md#typing.Callable "(Python v3.15에서)")[[[type](../python/builtins/functions.md#type "(Python v3.15에서)")[_T]], [type](../python/builtins/functions.md#type "(Python v3.15에서)")[_T]]**
    이 클래스에 새 작업을 등록합니다.

    이 메서드는 보통 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations") 클래스와, 필요하면 [`BatchOperations`](#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에도 새 작업을 추가하는 데 사용합니다. 모든 Alembic 마이그레이션 작업은 이 시스템으로 구현되어 있으며, 사용자 지정 작업을 쉽게 추가할 수 있도록 이 시스템은 공개 API로도 제공됩니다.

    더 보기

    [작업 플러그인](api/operations.md#operation-plugins)

  **rename_table(*old_table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *new_table_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    테이블 이름을 바꾸는 ALTER TABLE을 내보냅니다.

    **매개변수:**
      - **old_table_name** – 이전 이름입니다.
      - **new_table_name** – 새 이름입니다.
      - **schema** – 작업할 스키마 이름으로, 선택 사항입니다. 기본 동작과 다르게 스키마의 인용 처리를 제어하려면 SQLAlchemy 구성 요소 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)")을 사용하세요.

  **run_async(*async_function: [Callable](../python/library/typing.md#typing.Callable "(Python v3.15에서)")[[...], [Awaitable](../python/library/collections.abc.md#collections.abc.Awaitable "(Python v3.15에서)")[_T]]*, args: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*, *kw_args: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → _T**
    주어진 비동기 콜러블을, 비동기 [`AsyncConnection`](https://docs.sqlalchemy.org/en/21/orm/extensions/asyncio/#sqlalchemy.ext.asyncio.AsyncConnection "(SQLAlchemy v2.1에서)")을 첫 번째 인수로 전달하여 호출합니다.

    이 메서드를 사용하면 동기 방식인 alembic 마이그레이션 메서드 `upgrade()`나 `downgrade()` 안에서 비동기 함수를 호출할 수 있습니다.

    콜러블에 전달되는 비동기 연결은 마이그레이션 컨텍스트에서 실행 중인 연결과 같은 트랜잭션을 공유합니다.

    이 함수에 전달되는 추가 arg나 kw_arg는 제공된 비동기 함수에 전달됩니다.

    참고

    이 메서드는 비동기 방언을 사용하여 alembic을 호출할 때만 호출할 수 있습니다.

***class* alembic.operations.BatchOperations(*migration_context: [MigrationContext](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")*, *impl: BatchOperationsImpl | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  배치 모드에 맞게 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations") 인터페이스를 수정합니다.

  기본적으로 관련 메서드에서 `table_name`과 `schema` 매개변수를 생략합니다. 배치 모드에서 실행할 때는 이 값들이 이미 정해져 있기 때문입니다.

  더 보기

  [`Operations.batch_alter_table()`](#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")

  0.8부터 이 클래스의 메서드 대부분은 [`Operations.register_operation()`](#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation") 메서드를 사용하여 동적으로 만들어집니다.

  새 [`Operations`](#alembic.operations.Operations "alembic.operations.Operations")를 생성합니다

  **매개변수:**
    **migration_context** – [`MigrationContext`](api/runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 인스턴스입니다.

  **add_column(*column: Column[Any]*, *, *insert_before: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_after: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “add column” 명령을 실행합니다.

    더 보기

    [`Operations.add_column()`](#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")

  **alter_column(*column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *server_default: _ServerDefaultArgument = False*, *new_column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine[Any] | [type](../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: [None](../python/builtins/constants.md#None "(Python v3.15에서)") | TypeEngine[Any] | [type](../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] = None*, *existing_server_default: _ServerDefaultArgument = False*, *existing_nullable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_before: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_after: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “alter column” 명령을 실행합니다.

    매개변수는 [`Operations.alter_column()`](#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")과 같으며, 다음 옵션이 추가됩니다.

    **매개변수:**
      - **insert_before** – 새 테이블을 만들 때 이 열을 앞에 둘 기존 열의 문자열 이름입니다.
      - **insert_after** – 새 테이블을 만들 때 이 열을 뒤에 둘 기존 열의 문자열 이름입니다. [`BatchOperations.alter_column.insert_before`](#alembic.operations.BatchOperations.alter_column.params.insert_before "alembic.operations.BatchOperations.alter_column")와 [`BatchOperations.alter_column.insert_after`](#alembic.operations.BatchOperations.alter_column.params.insert_after "alembic.operations.BatchOperations.alter_column")를 모두 생략하면 열은 테이블의 기존 마지막 열 뒤에 삽입됩니다.

    더 보기

    [`Operations.alter_column()`](#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")

  **create_check_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *condition: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | ColumnElement[[bool](../python/builtins/functions.md#bool "(Python v3.15에서)")] | TextClause*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create check constraint” 명령을 실행합니다.

    이 호출의 배치 형식에서는 `source`와 `schema` 인수를 생략합니다.

    더 보기

    [`Operations.create_check_constraint()`](#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint")

  **create_exclude_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, elements: Any*, *kw: Any*) → Table | [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create exclude constraint” 명령을 실행합니다.

    참고

    이 메서드는 Postgresql 전용이며, SQLAlchemy 1.0 이상도 필요합니다.

    더 보기

    [`Operations.create_exclude_constraint()`](#alembic.operations.Operations.create_exclude_constraint "alembic.operations.Operations.create_exclude_constraint")

  **create_foreign_key(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *referent_table: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *local_cols: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *remote_cols: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *referent_schema: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *onupdate: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *ondelete: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *deferrable: [bool](../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *initially: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *match: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create foreign key” 명령을 실행합니다.

    이 호출의 배치 형식에서는 `source`와 `source_schema` 인수를 생략합니다.

    e.g.:

    ```python
    with batch_alter_table("address") as batch_op:
        batch_op.create_foreign_key(
            "fk_user_address",
            "user",
            ["user_id"],
            ["id"],
        )
    ```

    더 보기

    [`Operations.create_foreign_key()`](#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key")

  **create_index(*index_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]]*, *kw: Any*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create index” 명령을 실행합니다.

    더 보기

    [`Operations.create_index()`](#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index")

  **create_primary_key(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *columns: [list](../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create primary key” 명령을 실행합니다.

    이 호출의 배치 형식에서는 `table_name`과 `schema` 인수를 생략합니다.

    더 보기

    [`Operations.create_primary_key()`](#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key")

  **create_table_comment(*comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)")*, *, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 테이블의 주석을 설정하는 COMMENT ON 작업을 내보냅니다.

    **매개변수:**
      - **comment** – 지정된 테이블에 등록할 주석의 문자열 값입니다.
      - **existing_comment** – 지정된 테이블에 이미 등록된 주석의 문자열 값입니다. 작업을 되돌릴 수 있도록 autogenerate 안에서 사용되지만, 직접 사용할 때는 필요하지 않습니다.

  **create_unique_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “create unique constraint” 명령을 실행합니다.

    이 호출의 배치 형식에서는 `source`와 `schema` 인수를 생략합니다.

    더 보기

    [`Operations.create_unique_constraint()`](#alembic.operations.Operations.create_unique_constraint "alembic.operations.Operations.create_unique_constraint")

  **drop_column(*column_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “drop column” 명령을 실행합니다.

    더 보기

    [`Operations.drop_column()`](#alembic.operations.Operations.drop_column "alembic.operations.Operations.drop_column")

  **drop_constraint(*constraint_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “drop constraint” 명령을 실행합니다.

    이 호출의 배치 형식에서는 `table_name`과 `schema` 인수를 생략합니다.

    더 보기

    [`Operations.drop_constraint()`](#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint")

  **drop_index(*index_name: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *kw: [Any](../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 마이그레이션 컨텍스트를 사용하여 “drop index” 명령을 실행합니다.

    더 보기

    [`Operations.drop_index()`](#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index")

  **drop_table_comment(*, *existing_comment: [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 배치 작업 컨텍스트를 사용하여 테이블에 설정된 기존 주석을 제거하는 “drop table comment” 작업을 실행합니다.

    **매개변수:**
      **existing_comment** – 지정된 테이블에 이미 등록된 주석의 문자열 값으로, 선택 사항입니다.

  **execute(*sqltext: Executable | [str](../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *execution_options: [dict](../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 마이그레이션 컨텍스트를 사용하여 주어진 SQL을 실행합니다.

    더 보기

    [`Operations.execute()`](#alembic.operations.Operations.execute "alembic.operations.Operations.execute")
