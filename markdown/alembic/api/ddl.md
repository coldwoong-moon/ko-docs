<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/ddl.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# DDL 내부 구조

마이그레이션 명령을 생성하는 데 사용하는 구성 요소 중 일부입니다. 여기의 API는 `sqlalchemy.schema.DDLElement`와 [Custom SQL Constructs and Compilation Extension](https://docs.sqlalchemy.org/en/21/core/compiler/#sqlalchemy-ext-compiler-toplevel "(SQLAlchemy v2.1에서)") 시스템을 기반으로 합니다.

Alembic의 마이그레이션 지시자를 프로그래밍 방식으로 사용하려면 [작업 지시자](operations.md#alembic-operations-toplevel)에서 제공하는 고수준 함수를 사용하는 것이 가장 쉽습니다.

***class* alembic.ddl.base.AddColumn(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *schema: [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**

***class* alembic.ddl.base.AlterColumn(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**

***class* alembic.ddl.base.AlterTable(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  ALTER TABLE 문을 나타냅니다.

  완전한 Table 객체가 아니라 테이블의 문자열 이름과 선택적 스키마 이름만 필요합니다.

***class* alembic.ddl.base.ColumnComment(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *kw*)**

***class* alembic.ddl.base.ColumnDefault(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [FetchedValue](https://docs.sqlalchemy.org/en/21/core/defaults/#sqlalchemy.schema.FetchedValue "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [TextClause](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.TextClause "(SQLAlchemy v2.1에서)") | [ColumnElement](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.ColumnElement "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *kw*)**

***class* alembic.ddl.base.ColumnName(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *newname: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *kw*)**

***class* alembic.ddl.base.ColumnNullable(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *kw*)**

***class* alembic.ddl.base.ColumnType(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: TypeEngine*, *kw*)**

***class* alembic.ddl.base.ComputedColumnDefault(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: Computed | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *kw*)**

***class* alembic.ddl.base.DropColumn(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**

***class* alembic.ddl.base.IdentityColumnDefault(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: Identity | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *impl: [DefaultImpl](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")*, *kw*)**

***class* alembic.ddl.base.RenameTable(*old_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *new_table_name: [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**

**alembic.ddl.base.add_column(*compiler: DDLCompiler*, *column: Column[Any]*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.alter_column(*compiler: DDLCompiler*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.alter_table(*compiler: DDLCompiler*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.drop_column(*compiler: DDLCompiler*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.format_column_name(*compiler: DDLCompiler*, *name: quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.format_server_default(*compiler: DDLCompiler*, *default: _ServerDefaultType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.format_table_name(*compiler: Compiled*, *name: quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.format_type(*compiler: DDLCompiler*, *type_: TypeEngine*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.quote_dotted(*name: [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *quote: partial*) → [quoted_name](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
  점으로 구분된 이름의 요소를 인용합니다

**alembic.ddl.base.visit_add_column(*element: [AddColumn](#alembic.ddl.base.AddColumn "alembic.ddl.base.AddColumn")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_column_default(*element: [ColumnDefault](#alembic.ddl.base.ColumnDefault "alembic.ddl.base.ColumnDefault")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_column_name(*element: [ColumnName](#alembic.ddl.base.ColumnName "alembic.ddl.base.ColumnName")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_column_nullable(*element: [ColumnNullable](#alembic.ddl.base.ColumnNullable "alembic.ddl.base.ColumnNullable")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_column_type(*element: [ColumnType](#alembic.ddl.base.ColumnType "alembic.ddl.base.ColumnType")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_computed_column(*element: [ComputedColumnDefault](#alembic.ddl.base.ComputedColumnDefault "alembic.ddl.base.ComputedColumnDefault")*, *compiler: DDLCompiler*, *kw*)**

**alembic.ddl.base.visit_drop_column(*element: [DropColumn](#alembic.ddl.base.DropColumn "alembic.ddl.base.DropColumn")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.base.visit_identity_column(*element: [IdentityColumnDefault](#alembic.ddl.base.IdentityColumnDefault "alembic.ddl.base.IdentityColumnDefault")*, *compiler: DDLCompiler*, *kw*)**

**alembic.ddl.base.visit_rename_table(*element: [RenameTable](#alembic.ddl.base.RenameTable "alembic.ddl.base.RenameTable")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

***class* alembic.ddl.impl.DefaultImpl(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *as_sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *context_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*)**
  데이터베이스별 동작 차이를 포함하여 주요 마이그레이션 작업의 진입점을 제공합니다.

  개별 SQL/DDL 구성 요소도 이미 데이터베이스별 구현을 제공하지만, 여기서의 변형은 SQL Server의 대량 삽입에 필요한 특별한 ‘IDENTITY INSERT’ 단계처럼 특정 마이그레이션에 대해 완전히 다른 순서의 작업이 일어날 수 있게 합니다.

  **add_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: Column[Any]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | quoted_name | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **add_constraint(*const: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **adjust_reflected_dialect_options(*reflected_object: _ReflectedConstraint*, *kind: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]**

  **alter_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *server_default: _ServerDefaultArgument = False*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultArgument = None*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **autogen_column_reflect(*inspector*, *table*, *column_info*)**
    autogenerate 과정에서 데이터베이스로부터 Table이 리플렉션될 때 ‘column_reflect’ 이벤트에 연결되는 훅입니다.

    방언은 여기서 수집한 정보를 수정할 수 있습니다.

  ***property* bind*: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")***

  **bulk_insert(*table: TableClause | Table*, *rows: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")]*, *multiinsert: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = True*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **cast_for_batch_migrate(*existing*, *existing_transfer*, *new_type*)**

  **command_terminator *= ';'***

  **compare_check_constraint(*metadata_constraint: CheckConstraint*, *reflected_constraint: CheckConstraint*) → ComparisonResult**

  **compare_indexes(*metadata_index: Index*, *reflected_index: Index*) → ComparisonResult**
    `create_index_sig`가 생성한 시그니처를 비교하여 두 인덱스를 비교합니다.

    이 메서드는 `ComparisonResult`를 반환합니다.

  **compare_server_default(*inspector_column*, *metadata_column*, *rendered_metadata_default*, *rendered_inspector_default*)**

  **compare_type(*inspector_column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *metadata_column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    두 열의 타입에 차이가 있으면 True를 반환합니다. 조회된 타입과 메타데이터 타입 사이에서 impl.type_synonyms를 고려합니다

  **compare_unique_constraint(*metadata_constraint: UniqueConstraint*, *reflected_constraint: UniqueConstraint*) → ComparisonResult**
    두 시그니처를 비교하여 두 고유 제약 조건을 비교합니다.

    인수는 고유 제약 조건과 `create_unique_constraint_sig`가 생성한 시그니처를 담은 두 튜플입니다.

    이 메서드는 `ComparisonResult`를 반환합니다.

  **correct_for_autogen_constraints(*conn_uniques: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[UniqueConstraint]*, *conn_indexes: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[Index]*, *metadata_unique_constraints: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[UniqueConstraint]*, *metadata_indexes: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[Index]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **correct_for_autogen_foreignkeys(*conn_fks: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[ForeignKeyConstraint]*, *metadata_fks: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[ForeignKeyConstraint]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **create_column_comment(*column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **create_index(*index: Index*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **create_table(*table: [Table](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **create_table_comment(*table: [Table](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_constraint(*const: Constraint*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_index(*index: Index*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_table(*table: [Table](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_table_comment(*table: [Table](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **emit_begin() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 연결 컨텍스트에서 문자열 `BEGIN` 또는 백엔드별 동등한 문자열을 내보냅니다.

    오프라인 모드에서 사용되며, 보통 [`EnvironmentContext.begin_transaction()`](runtime.md#alembic.runtime.environment.EnvironmentContext.begin_transaction "alembic.runtime.environment.EnvironmentContext.begin_transaction")을 통해 사용됩니다.

  **emit_commit() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 연결 컨텍스트에서 문자열 `COMMIT` 또는 백엔드별 동등한 문자열을 내보냅니다.

    오프라인 모드에서 사용되며, 보통 [`EnvironmentContext.begin_transaction()`](runtime.md#alembic.runtime.environment.EnvironmentContext.begin_transaction "alembic.runtime.environment.EnvironmentContext.begin_transaction")을 통해 사용됩니다.

  **execute(*sql: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  ***classmethod* get_by_dialect(*dialect: Dialect*) → [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[DefaultImpl](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")]**

  **identity_attrs_ignore*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...]* *= ('order', 'on_null')***

  **prep_table_for_batch(*batch_impl: ApplyBatchImpl*, *table: Table*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    배치 모드에서 테이블을 대체할 새 테이블을 만들기 전에 그 테이블에 필요한 작업을 수행합니다.

    PG 방언은 새 테이블이 같은 이름을 사용하기 전에 테이블의 제약 조건을 삭제하는 데 이를 사용합니다.

  **rename_table(*old_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *new_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | quoted_name*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | quoted_name | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **render_ddl_sql_expr(*expr: ClauseElement*, *is_server_default: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *kw: Any*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
    보통 서버 기본값, 인덱스 표현식 등인 SQL 표현식을 렌더링합니다.

  **render_type(*type_obj: TypeEngine*, *autogen_context: [AutogenContext](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False]**

  **requires_recreate_in_batch(*batch_op: BatchOperationsImpl*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    주어진 `BatchOperationsImpl`을 진행하려면 테이블을 재생성하고 복사해야 하는 경우 True를 반환합니다.

    보통 SQLite에서 add_column 이외의 작업이 있을 때만 True를 반환합니다.

  **start_migrations() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    [`EnvironmentContext.run_migrations()`](runtime.md#alembic.runtime.environment.EnvironmentContext.run_migrations "alembic.runtime.environment.EnvironmentContext.run_migrations")가 호출될 때 호출되는 훅입니다.

    구현은 여기서 마이그레이션 실행별 상태를 설정할 수 있습니다.

  **static_output(*text: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **transactional_ddl *= False***

  **type_arg_extract*: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]* *= ()***

  **type_synonyms*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")], ...]* *= ({'DECIMAL', 'NUMERIC'},)***

  **version_table_impl(*, *version_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *version_table_schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *version_table_pk: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Table](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")**
    Alembic 버전 테이블의 구조로 사용할 `Table` 객체를 생성합니다.

    서드파티 방언은 이 훅을 재정의하여 이 `Table`에 다른 구조를 제공할 수 있습니다. 요구 사항은 이름이 `version_table` 매개변수를 따르고, `version_num`이라는 문자열을 담는 열이 최소한 하나 있어야 한다는 것뿐입니다.

    버전 1.14에 추가.

***class* alembic.ddl.impl.ImplMeta(*classname: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *bases: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[DefaultImpl](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")]]*, *dict_: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*)**

***class* alembic.ddl.impl.Params(*token0*, *tokens*, *args*, *kwargs*)**
  Params(token0, tokens, args, kwargs)의 새 인스턴스를 만듭니다

  **args*: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]***
    필드 번호 2의 별칭

  **kwargs*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]***
    필드 번호 3의 별칭

  **token0*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")***
    필드 번호 0의 별칭

  **tokens*: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]***
    필드 번호 1의 별칭

## MySQL

***class* alembic.ddl.mysql.MariaDBImpl(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *as_sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *context_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*)**
  기반 클래스: [`MySQLImpl`](#alembic.ddl.mysql.MySQLImpl "alembic.ddl.mysql.MySQLImpl")

  **memo*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")***

***class* alembic.ddl.mysql.MySQLAlterDefault(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: _ServerDefaultType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  기반 클래스: [`AlterColumn`](#alembic.ddl.base.AlterColumn "alembic.ddl.base.AlterColumn")

***class* alembic.ddl.mysql.MySQLChangeColumn(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *newname: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *default: _ServerDefaultArgument = False*, *autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*)**
  기반 클래스: [`AlterColumn`](#alembic.ddl.base.AlterColumn "alembic.ddl.base.AlterColumn")

***class* alembic.ddl.mysql.MySQLImpl(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *as_sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *context_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*)**
  기반 클래스: [`DefaultImpl`](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")

  **alter_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *server_default: _ServerDefaultArgument = False*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultArgument = None*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **compare_server_default(*inspector_column*, *metadata_column*, *rendered_metadata_default*, *rendered_inspector_default*)**

  **compare_type(*inspector_column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *metadata_column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    MySQL 네이티브 ENUM 변경을 올바르게 감지하도록 compare_type을 재정의합니다.

    MySQL 네이티브 ENUM 열에 새 값이 추가되거나 제거될 때 autogenerate가 이를 감지하지 못하는 문제를 해결합니다.

  **correct_for_autogen_constraints(*conn_unique_constraints*, *conn_indexes*, *metadata_unique_constraints*, *metadata_indexes*)**

  **correct_for_autogen_foreignkeys(*conn_fks*, *metadata_fks*)**

  **drop_constraint(*const: Constraint*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **memo*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")***

  **render_ddl_sql_expr(*expr: ClauseElement*, *is_server_default: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *is_index: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *kw: Any*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
    보통 서버 기본값, 인덱스 표현식 등인 SQL 표현식을 렌더링합니다.

  **transactional_ddl *= False***

  **type_arg_extract*: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]* *= ['character set ([\\w\\-_]+)', 'collate ([\\w\\-_]+)']***

  **type_synonyms*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")], ...]* *= ({'DECIMAL', 'NUMERIC'}, {'BOOL', 'TINYINT'}, {'JSON', 'LONGTEXT'})***

***class* alembic.ddl.mysql.MySQLModifyColumn(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *newname: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *default: _ServerDefaultArgument = False*, *autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*)**
  기반 클래스: [`MySQLChangeColumn`](#alembic.ddl.mysql.MySQLChangeColumn "alembic.ddl.mysql.MySQLChangeColumn")

## MS-SQL

***class* alembic.ddl.mssql.MSSQLImpl(arg*, *kw*)**
  기반 클래스: [`DefaultImpl`](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")

  **adjust_reflected_dialect_options(*reflected_object: _ReflectedConstraint*, *kind: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]**

  **alter_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *server_default: _ServerDefaultArgument = False*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultArgument = None*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **batch_separator *= 'GO'***

  **bulk_insert(*table: TableClause | Table*, *rows: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")]*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **compare_server_default(*inspector_column*, *metadata_column*, *rendered_metadata_default*, *rendered_inspector_default*)**

  **create_index(*index: Index*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **drop_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: [Column](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **emit_begin() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 연결 컨텍스트에서 문자열 `BEGIN` 또는 백엔드별 동등한 문자열을 내보냅니다.

    오프라인 모드에서 사용되며, 보통 [`EnvironmentContext.begin_transaction()`](runtime.md#alembic.runtime.environment.EnvironmentContext.begin_transaction "alembic.runtime.environment.EnvironmentContext.begin_transaction")을 통해 사용됩니다.

  **emit_commit() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 연결 컨텍스트에서 문자열 `COMMIT` 또는 백엔드별 동등한 문자열을 내보냅니다.

    오프라인 모드에서 사용되며, 보통 [`EnvironmentContext.begin_transaction()`](runtime.md#alembic.runtime.environment.EnvironmentContext.begin_transaction "alembic.runtime.environment.EnvironmentContext.begin_transaction")을 통해 사용됩니다.

  **identity_attrs_ignore*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...]* *= ('order', 'on_null', 'minvalue', 'maxvalue', 'nominvalue', 'nomaxvalue', 'cycle', 'cache')***

  **memo*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")***

  **transactional_ddl *= True***

  **type_synonyms*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")], ...]* *= ({'DECIMAL', 'NUMERIC'}, {'NVARCHAR', 'VARCHAR'})***

**alembic.ddl.mssql.mssql_add_column(*compiler: MSDDLCompiler*, *column: Column[Any]*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_add_column(*element: [AddColumn](#alembic.ddl.base.AddColumn "alembic.ddl.base.AddColumn")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_column_comment(*element: [ColumnComment](#alembic.ddl.base.ColumnComment "alembic.ddl.base.ColumnComment")*, *compiler: MSDDLCompiler*, *kw: Any*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_column_default(*element: [ColumnDefault](#alembic.ddl.base.ColumnDefault "alembic.ddl.base.ColumnDefault")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_column_nullable(*element: [ColumnNullable](#alembic.ddl.base.ColumnNullable "alembic.ddl.base.ColumnNullable")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_column_type(*element: [ColumnType](#alembic.ddl.base.ColumnType "alembic.ddl.base.ColumnType")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_rename_column(*element: [ColumnName](#alembic.ddl.base.ColumnName "alembic.ddl.base.ColumnName")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.mssql.visit_rename_table(*element: [RenameTable](#alembic.ddl.base.RenameTable "alembic.ddl.base.RenameTable")*, *compiler: MSDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

## Postgresql

***class* alembic.ddl.postgresql.CreateExcludeConstraintOp(*constraint_name: sqla_compat._ConstraintName*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | quoted_name*, *elements: Sequence[[tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]] | Sequence[[tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[ColumnClause[Any], [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]]*, *where: ColumnElement[[bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")] | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_orig_constraint: ExcludeConstraint | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw*)**
  기반 클래스: [`AddConstraintOp`](operations.md#alembic.operations.ops.AddConstraintOp "alembic.operations.ops.AddConstraintOp")

  exclude 제약 조건 생성 작업을 나타냅니다.

  ***classmethod* batch_create_exclude_constraint(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, elements: Any*, *kw: Any*) → Table | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_exclude_constraint()`](../ops.md#alembic.operations.BatchOperations.create_exclude_constraint "alembic.operations.BatchOperations.create_exclude_constraint") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  **constraint_type *= 'exclude'***

  ***classmethod* create_exclude_constraint(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, elements: Any*, *kw: Any*) → Table | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_exclude_constraint()`](../ops.md#alembic.operations.Operations.create_exclude_constraint "alembic.operations.Operations.create_exclude_constraint") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

  ***classmethod* from_constraint(*constraint: [ExcludeConstraint](https://docs.sqlalchemy.org/en/21/dialects/postgresql/#sqlalchemy.dialects.postgresql.ExcludeConstraint "(SQLAlchemy v2.1에서)")*) → [CreateExcludeConstraintOp](#alembic.ddl.postgresql.CreateExcludeConstraintOp "alembic.ddl.postgresql.CreateExcludeConstraintOp")**

  **to_constraint(*migration_context: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → ExcludeConstraint**

***class* alembic.ddl.postgresql.PostgresqlColumnType(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: TypeEngine*, *kw*)**
  기반 클래스: [`AlterColumn`](#alembic.ddl.base.AlterColumn "alembic.ddl.base.AlterColumn")

***class* alembic.ddl.postgresql.PostgresqlImpl(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *as_sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *context_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*)**
  기반 클래스: [`DefaultImpl`](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")

  **adjust_reflected_dialect_options(*reflected_object: _ReflectedConstraint*, *kind: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]**

  **alter_column(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *server_default: _ServerDefaultArgument = False*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: TypeEngine | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultArgument = None*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_autoincrement: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **autogen_column_reflect(*inspector*, *table*, *column_info*)**
    autogenerate 과정에서 데이터베이스로부터 Table이 리플렉션될 때 ‘column_reflect’ 이벤트에 연결되는 훅입니다.

    방언은 여기서 수집한 정보를 수정할 수 있습니다.

  **compare_indexes(*metadata_index: Index*, *reflected_index: Index*) → ComparisonResult**
    `create_index_sig`가 생성한 시그니처를 비교하여 두 인덱스를 비교합니다.

    이 메서드는 `ComparisonResult`를 반환합니다.

  **compare_server_default(*inspector_column*, *metadata_column*, *rendered_metadata_default*, *rendered_inspector_default*)**

  **compare_unique_constraint(*metadata_constraint: UniqueConstraint*, *reflected_constraint: UniqueConstraint*) → ComparisonResult**
    두 시그니처를 비교하여 두 고유 제약 조건을 비교합니다.

    인수는 고유 제약 조건과 `create_unique_constraint_sig`가 생성한 시그니처를 담은 두 튜플입니다.

    이 메서드는 `ComparisonResult`를 반환합니다.

  **correct_for_autogen_constraints(*conn_unique_constraints*, *conn_indexes*, *metadata_unique_constraints*, *metadata_indexes*)**

  **create_index(*index: Index*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **memo*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")***

  **prep_table_for_batch(*batch_impl*, *table*)**
    배치 모드에서 테이블을 대체할 새 테이블을 만들기 전에 그 테이블에 필요한 작업을 수행합니다.

    PG 방언은 새 테이블이 같은 이름을 사용하기 전에 테이블의 제약 조건을 삭제하는 데 이를 사용합니다.

  **render_ddl_sql_expr(*expr: ClauseElement*, *is_server_default: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *is_index: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *kw: Any*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
    보통 서버 기본값, 인덱스 표현식 등인 SQL 표현식을 렌더링합니다.

  **render_type(*type_: TypeEngine*, *autogen_context: [AutogenContext](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False]**

  **transactional_ddl *= True***

  **type_synonyms*: [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")], ...]* *= ({'DECIMAL', 'NUMERIC'}, {'DOUBLE PRECISION', 'FLOAT'})***

**alembic.ddl.postgresql.visit_column_comment(*element: [ColumnComment](#alembic.ddl.base.ColumnComment "alembic.ddl.base.ColumnComment")*, *compiler: PGDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.postgresql.visit_column_type(*element: [PostgresqlColumnType](#alembic.ddl.postgresql.PostgresqlColumnType "alembic.ddl.postgresql.PostgresqlColumnType")*, *compiler: PGDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.postgresql.visit_identity_column(*element: [IdentityColumnDefault](#alembic.ddl.base.IdentityColumnDefault "alembic.ddl.base.IdentityColumnDefault")*, *compiler: PGDDLCompiler*, *kw*)**

**alembic.ddl.postgresql.visit_rename_table(*element: [RenameTable](#alembic.ddl.base.RenameTable "alembic.ddl.base.RenameTable")*, *compiler: PGDDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

## SQLite

***class* alembic.ddl.sqlite.SQLiteImpl(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *as_sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *context_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*)**
  기반 클래스: [`DefaultImpl`](#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")

  **add_constraint(*const: Constraint*, *kw: Any*)**

  **autogen_column_reflect(*inspector: Inspector*, *table: Table*, *column_info: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    autogenerate 과정에서 데이터베이스로부터 Table이 리플렉션될 때 ‘column_reflect’ 이벤트에 연결되는 훅입니다.

    방언은 여기서 수집한 정보를 수정할 수 있습니다.

  **cast_for_batch_migrate(*existing: Column[Any]*, *existing_transfer: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), TypeEngine | Cast]*, *new_type: TypeEngine*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **compare_server_default(*inspector_column: Column[Any]*, *metadata_column: Column[Any]*, *rendered_metadata_default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *rendered_inspector_default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**

  **correct_for_autogen_constraints(*conn_unique_constraints*, *conn_indexes*, *metadata_unique_constraints*, *metadata_indexes*)**

  **drop_constraint(*const: Constraint*, *kw: Any*)**

  **memo*: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")***

  **render_ddl_sql_expr(*expr: ClauseElement*, *is_server_default: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
    보통 서버 기본값, 인덱스 표현식 등인 SQL 표현식을 렌더링합니다.

  **requires_recreate_in_batch(*batch_op: BatchOperationsImpl*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    주어진 `BatchOperationsImpl`을 진행하려면 테이블을 재생성하고 복사해야 하는 경우 True를 반환합니다.

    보통 SQLite에서 add_column 이외의 작업이 있을 때만 True를 반환합니다.

  **transactional_ddl *= False***
    SQLite는 트랜잭션 DDL을 지원하지만 pysqlite는 지원하지 않습니다. 참고: <http://bugs.python.org/issue10740>

**alembic.ddl.sqlite.visit_column_name(*element: [ColumnName](#alembic.ddl.base.ColumnName "alembic.ddl.base.ColumnName")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

**alembic.ddl.sqlite.visit_rename_table(*element: [RenameTable](#alembic.ddl.base.RenameTable "alembic.ddl.base.RenameTable")*, *compiler: DDLCompiler*, *kw*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
