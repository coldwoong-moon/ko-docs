<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/operations.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 작업 지시자

참고

이 절에서는 마이그레이션 작업 지시자를 정의하는 내부 시스템과 관련된 **Alembic의 내부 API**를 설명합니다. 이 절은 Alembic의 기능을 확장하려는 개발자에게만 유용합니다. Alembic 마이그레이션 작업에 대한 최종 사용자 안내는 [작업 레퍼런스](../ops.md#ops)를 참고하세요.

마이그레이션 스크립트 안에서 실제 데이터베이스 마이그레이션 작업은 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations")의 인스턴스를 통해 처리됩니다. [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스는 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 연결된 사용 가능한 마이그레이션 작업을 나열합니다. [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체에서 시작된 명령을 데이터베이스나 SQL 출력 스트림으로 보내는 SQL로 전달합니다.

[`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스의 메서드 대부분은 다음 절 [작업 플러그인](#operation-plugins)에서 설명하는 “플러그인” 시스템을 사용하여 동적으로 생성됩니다. 또한 Alembic 마이그레이션 스크립트가 실제로 실행될 때, 현재 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체의 메서드는 `alembic.op` 모듈로 프록시되므로 모듈 방식으로 접근하여 사용할 수 있습니다.

프로그램에서 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체를 직접 사용하는 방법의 개요와 표준 작업 메서드 및 “배치” 메서드의 레퍼런스는 [작업 레퍼런스](../ops.md#ops)를 참고하세요.

## 작업 플러그인

Operations 객체는 플러그인 시스템을 사용하여 확장할 수 있습니다. 이 시스템을 사용하면 런타임에 새 `op.<some_operation>` 메서드를 추가할 수 있습니다. 이 시스템을 사용하는 단계는 먼저 [`MigrateOperation`](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")의 서브클래스를 만들고, [`Operations.register_operation()`](../ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation") 클래스 데코레이터로 등록한 다음, [`Operations.implementation_for()`](../ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for") 데코레이터로 설정하는 기본 “구현” 함수를 만드는 것입니다.

아래에서는 마이그레이션 스크립트에서 사용할 새 메서드 `op.create_sequence()`를 구현하는 아주 간단한 작업 `CreateSequenceOp`를 보여 줍니다:

```python
from alembic.operations import Operations, MigrateOperation

@Operations.register_operation("create_sequence")
class CreateSequenceOp(MigrateOperation):
    """Create a SEQUENCE."""

    def __init__(self, sequence_name, schema=None):
        self.sequence_name = sequence_name
        self.schema = schema

    @classmethod
    def create_sequence(cls, operations, sequence_name, **kw):
        """Issue a "CREATE SEQUENCE" instruction."""

        op = CreateSequenceOp(sequence_name, **kw)
        return operations.invoke(op)

    def reverse(self):
        # only needed to support autogenerate
        return DropSequenceOp(self.sequence_name, schema=self.schema)

@Operations.register_operation("drop_sequence")
class DropSequenceOp(MigrateOperation):
    """Drop a SEQUENCE."""

    def __init__(self, sequence_name, schema=None):
        self.sequence_name = sequence_name
        self.schema = schema

    @classmethod
    def drop_sequence(cls, operations, sequence_name, **kw):
        """Issue a "DROP SEQUENCE" instruction."""

        op = DropSequenceOp(sequence_name, **kw)
        return operations.invoke(op)

    def reverse(self):
        # only needed to support autogenerate
        return CreateSequenceOp(self.sequence_name, schema=self.schema)
```

위에서 `CreateSequenceOp`와 `DropSequenceOp` 클래스는 `op.create_sequence()`와 `op.drop_sequence()`로 사용할 수 있게 될 새 작업을 나타냅니다. 작업을 상태가 있는 클래스로 나타내는 이유는 작업과 특정 인수 집합을 일반적인 방식으로 표현할 수 있게 하기 위해서입니다. 그러면 이 상태는 데이터베이스에 대해 명령을 호출하거나 작업의 Python 코드를 스크립트로 자동 생성하는 등 서로 다른 종류의 작업에 대응할 수 있습니다.

새 작업의 마이그레이션 스크립트 동작을 설정하려면 [`Operations.implementation_for()`](../ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for") 데코레이터를 사용합니다:

```python
@Operations.implementation_for(CreateSequenceOp)
def create_sequence(operations, operation):
    if operation.schema is not None:
        name = "%s.%s" % (operation.schema, operation.sequence_name)
    else:
        name = operation.sequence_name
    operations.execute("CREATE SEQUENCE %s" % name)

@Operations.implementation_for(DropSequenceOp)
def drop_sequence(operations, operation):
    if operation.schema is not None:
        name = "%s.%s" % (operation.schema, operation.sequence_name)
    else:
        name = operation.sequence_name
    operations.execute("DROP SEQUENCE %s" % name)
```

위에서는 DDL을 호출하는 가장 단순한 기법인, 리터럴 SQL로 [`Operations.execute()`](../ops.md#alembic.operations.Operations.execute "alembic.operations.Operations.execute")를 호출하는 방법을 사용합니다. 사용자 지정 작업에 필요한 것이 이것뿐이라면 이것으로 충분합니다. 하지만 더 포괄적으로 지원하려면 [Custom SQL Constructs and Compilation Extension](https://docs.sqlalchemy.org/en/21/core/compiler/#sqlalchemy-ext-compiler-toplevel "(SQLAlchemy v2.1에서)")에 문서화된 대로 사용자 지정 SQL 구성 요소를 만드는 방법도 있습니다.

위의 두 단계를 거치면 마이그레이션 스크립트에서 이제 새 메서드 `op.create_sequence()`와 `op.drop_sequence()`를 사용할 수 있으며, 이 메서드는 클래스 메서드로서 객체에 프록시됩니다:

```python
def upgrade():
    op.create_sequence("my_sequence")

def downgrade():
    op.drop_sequence("my_sequence")
```

새 작업의 등록은 `env.py` 스크립트가 [`MigrationContext.run_migrations()`](runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")를 호출하기 전에만 이루어지면 됩니다. `env.py` 스크립트의 모듈 수준에서 하면 충분합니다.

더 보기

[사용자 지정 작업 지시자 자동 생성하기](autogenerate.md#autogen-custom-ops) - 사용자 지정 작업에 autogenerate 지원을 추가하는 방법

## 내장 작업 객체

[`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations")에 있는 마이그레이션 작업 자체도 작업과 그 인수를 나타내는 작업 객체를 통해 제공됩니다. 모든 작업은 [`MigrateOperation`](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 클래스에서 파생되며, [`Operations.register_operation()`](../ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation") 클래스 데코레이터를 사용하여 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 등록됩니다. [`MigrateOperation`](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 객체는 autogenerate 시스템이 새 마이그레이션 스크립트를 렌더링하는 방식의 기반이기도 합니다.

더 보기

[작업 플러그인](#operation-plugins)

[리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

내장 작업 객체는 아래에 나열되어 있습니다.

***class* alembic.operations.ops.AddColumnOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: Column[Any]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*)**
  열 추가 작업을 나타냅니다.

  ***classmethod* add_column(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column: Column[Any]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.add_column()`](../ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

  ***classmethod* batch_add_column(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")*, *column: Column[Any]*, *, *insert_before: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_after: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_references: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *inline_primary_key: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.add_column()`](../ops.md#alembic.operations.BatchOperations.add_column "alembic.operations.BatchOperations.add_column") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.AddConstraintOp**
  제약 조건 추가 작업을 나타냅니다.

***class* alembic.operations.ops.AlterColumnOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: Any | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_server_default: _ServerDefaultArgument = False*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *modify_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *modify_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *modify_server_default: Any = False*, *modify_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *modify_type: Any | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*)**
  열 변경 작업을 나타냅니다.

  ***classmethod* alter_column(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *server_default: _ServerDefaultArgument = False*, *new_column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine[Any] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: [None](../../python/builtins/constants.md#None "(Python v3.15에서)") | TypeEngine[Any] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] = None*, *existing_server_default: _ServerDefaultArgument = False*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.alter_column()`](../ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

  ***classmethod* batch_alter_column(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | Literal[False] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *server_default: _ServerDefaultArgument = False*, *new_column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *type_: TypeEngine[Any] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_type: [None](../../python/builtins/constants.md#None "(Python v3.15에서)") | TypeEngine[Any] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[TypeEngine[Any]] = None*, *existing_server_default: _ServerDefaultArgument = False*, *existing_nullable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_before: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *insert_after: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.alter_column()`](../ops.md#alembic.operations.BatchOperations.alter_column "alembic.operations.BatchOperations.alter_column") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.AlterTableOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  테이블 변경 작업을 나타냅니다.

***class* alembic.operations.ops.BulkInsertOp(*table: Table | TableClause*, *rows: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]]*, *, *multiinsert: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = True*)**
  대량 삽입 작업을 나타냅니다.

  ***classmethod* bulk_insert(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *table: Table | TableClause*, *rows: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]]*, *, *multiinsert: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = True*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.bulk_insert()`](../ops.md#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreateCheckConstraintOp(*constraint_name: sqla_compat._ConstraintNameDefined | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *condition: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*)**
  체크 제약 조건 생성 작업을 나타냅니다.

  ***classmethod* batch_create_check_constraint(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *condition: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | ColumnElement[[bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")] | TextClause*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_check_constraint()`](../ops.md#alembic.operations.BatchOperations.create_check_constraint "alembic.operations.BatchOperations.create_check_constraint") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_check_constraint(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *condition: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | ColumnElement[[bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")] | TextClause*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_check_constraint()`](../ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreateForeignKeyOp(*constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | _NoneName | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *source_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *referent_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *local_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *remote_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*)**
  외래 키 제약 조건 생성 작업을 나타냅니다.

  ***classmethod* batch_create_foreign_key(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *referent_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *local_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *remote_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *referent_schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *onupdate: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *ondelete: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *deferrable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *initially: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *match: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_foreign_key()`](../ops.md#alembic.operations.BatchOperations.create_foreign_key "alembic.operations.BatchOperations.create_foreign_key") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_foreign_key(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *source_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *referent_table: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *local_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *remote_cols: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *onupdate: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *ondelete: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *deferrable: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *initially: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *match: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *source_schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *referent_schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_foreign_key()`](../ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreateIndexOp(*index_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *unique: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*)**
  인덱스 생성 작업을 나타냅니다.

  ***classmethod* batch_create_index(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")*, *index_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]]*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_index()`](../ops.md#alembic.operations.BatchOperations.create_index "alembic.operations.BatchOperations.create_index") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_index(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *index_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | TextClause | ColumnElement[Any]]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *unique: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_index()`](../ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreatePrimaryKeyOp(*constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | _NoneName | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*)**
  기본 키 생성 작업을 나타냅니다.

  ***classmethod* batch_create_primary_key(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *columns: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_primary_key()`](../ops.md#alembic.operations.BatchOperations.create_primary_key "alembic.operations.BatchOperations.create_primary_key") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_primary_key(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_primary_key()`](../ops.md#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreateTableCommentOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  COMMENT ON table 작업을 나타냅니다.

  ***classmethod* batch_create_table_comment(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_table_comment()`](../ops.md#alembic.operations.BatchOperations.create_table_comment "alembic.operations.BatchOperations.create_table_comment") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_table_comment(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_table_comment()`](../ops.md#alembic.operations.Operations.create_table_comment "alembic.operations.Operations.create_table_comment") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

  **reverse() → [CreateTableCommentOp](#alembic.operations.ops.CreateTableCommentOp "alembic.operations.ops.CreateTableCommentOp") | [DropTableCommentOp](#alembic.operations.ops.DropTableCommentOp "alembic.operations.ops.DropTableCommentOp")**
    테이블에 대한 COMMENT ON 작업을 되돌립니다.

***class* alembic.operations.ops.CreateTableOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: Sequence[SchemaItem]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_namespace_metadata: MetaData | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_constraints_included: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *kw: Any*)**
  테이블 생성 작업을 나타냅니다.

  ***classmethod* create_table(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, columns: SchemaItem*, *if_not_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → Table**
    이 메서드는 [`Operations.create_table()`](../ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.CreateUniqueConstraintOp(*constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | _NoneName | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*)**
  고유 제약 조건 생성 작업을 나타냅니다.

  ***classmethod* batch_create_unique_constraint(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.create_unique_constraint()`](../ops.md#alembic.operations.BatchOperations.create_unique_constraint "alembic.operations.BatchOperations.create_unique_constraint") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* create_unique_constraint(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *columns: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")**
    이 메서드는 [`Operations.create_unique_constraint()`](../ops.md#alembic.operations.Operations.create_unique_constraint "alembic.operations.Operations.create_unique_constraint") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.DowngradeOps(*ops: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[MigrateOperation](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")] = ()*, *downgrade_token: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'downgrades'*)**
  스크립트의 ‘downgrade’ 흐름에 적용될 일련의 작업을 담습니다.

  더 보기

  [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

***class* alembic.operations.ops.DropColumnOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_reverse: [AddColumnOp](#alembic.operations.ops.AddColumnOp "alembic.operations.ops.AddColumnOp") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*)**
  열 삭제 작업을 나타냅니다.

  ***classmethod* batch_drop_column(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.drop_column()`](../ops.md#alembic.operations.BatchOperations.drop_column "alembic.operations.BatchOperations.drop_column") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* drop_column(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *column_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.drop_column()`](../ops.md#alembic.operations.Operations.drop_column "alembic.operations.Operations.drop_column") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.DropConstraintOp(*constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | _NoneName | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_reverse: [AddConstraintOp](#alembic.operations.ops.AddConstraintOp "alembic.operations.ops.AddConstraintOp") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  제약 조건 삭제 작업을 나타냅니다.

  ***classmethod* batch_drop_constraint(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.drop_constraint()`](../ops.md#alembic.operations.BatchOperations.drop_constraint "alembic.operations.BatchOperations.drop_constraint") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* drop_constraint(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *constraint_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *type_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.drop_constraint()`](../ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.DropIndexOp(*index_name: quoted_name | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | conv*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_reverse: [CreateIndexOp](#alembic.operations.ops.CreateIndexOp "alembic.operations.ops.CreateIndexOp") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*)**
  인덱스 삭제 작업을 나타냅니다.

  ***classmethod* batch_drop_index(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *index_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.drop_index()`](../ops.md#alembic.operations.BatchOperations.drop_index "alembic.operations.BatchOperations.drop_index") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* drop_index(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *index_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.drop_index()`](../ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.DropTableCommentOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  테이블에서 주석을 제거하는 작업을 나타냅니다.

  ***classmethod* batch_drop_table_comment(*operations: [BatchOperations](../ops.md#alembic.operations.BatchOperations "alembic.operations.base.BatchOperations")*, *, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.drop_table_comment()`](../ops.md#alembic.operations.BatchOperations.drop_table_comment "alembic.operations.BatchOperations.drop_table_comment") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* drop_table_comment(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *existing_comment: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.drop_table_comment()`](../ops.md#alembic.operations.Operations.drop_table_comment "alembic.operations.Operations.drop_table_comment") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

  **reverse() → [CreateTableCommentOp](#alembic.operations.ops.CreateTableCommentOp "alembic.operations.ops.CreateTableCommentOp")**
    테이블에 대한 COMMENT ON 작업을 되돌립니다.

***class* alembic.operations.ops.DropTableOp(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *table_kw: [MutableMapping](../../python/library/collections.abc.md#collections.abc.MutableMapping "(Python v3.15에서)")[[Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)"), [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *_reverse: [CreateTableOp](#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  테이블 삭제 작업을 나타냅니다.

  ***classmethod* drop_table(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *if_exists: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.drop_table()`](../ops.md#alembic.operations.Operations.drop_table "alembic.operations.Operations.drop_table") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.ExecuteSQLOp(*sqltext: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  SQL 실행 작업을 나타냅니다.

  ***classmethod* batch_execute(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *sqltext: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`BatchOperations.execute()`](../ops.md#alembic.operations.BatchOperations.execute "alembic.operations.BatchOperations.execute") 메서드를 통해 [`BatchOperations`](../ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 프록시됩니다.

  ***classmethod* execute(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.Operations")*, *sqltext: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.execute()`](../ops.md#alembic.operations.Operations.execute "alembic.operations.Operations.execute") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.MigrateOperation**
  마이그레이션 명령과 구성 객체의 기본 클래스입니다.

  이 시스템은 작업 확장 API의 일부입니다.

  더 보기

  [내장 작업 객체](#operation-objects)

  [작업 플러그인](#operation-plugins)

  [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

  **info**
    이 [`MigrateOperation`](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 객체와 함께 임의의 정보를 저장하는 데 사용할 수 있는 딕셔너리입니다.

***class* alembic.operations.ops.MigrationScript(*rev_id: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *upgrade_ops: [UpgradeOps](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")*, *downgrade_ops: [DowngradeOps](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps")*, *, *message: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *imports: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] = {}*, *head: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *splice: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *branch_label: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *version_path: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [os.PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *depends_on: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  마이그레이션 스크립트를 나타냅니다.

  예를 들어 autogenerate가 이 객체를 만나면 실제 스크립트 파일을 만드는 것에 해당합니다.

  일반적인 [`MigrationScript`](#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 객체에는 하나의 [`UpgradeOps`](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")와 하나의 [`DowngradeOps`](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 지시자가 들어 있습니다. 이들은 `.upgrade_ops`와 `.downgrade_ops` 어트리뷰트로 접근할 수 있습니다.

  “multidb” 템플릿의 여러 데이터베이스 예처럼 여러 번 실행되는 autogenerate 작업의 경우, `.upgrade_ops`와 `.downgrade_ops` 어트리뷰트는 비활성화되며, 대신 리스트 기반 어트리뷰트인 `.upgrade_ops_list`와 `.downgrade_ops_list`로 이 객체들에 접근해야 합니다. 이 리스트 기반 어트리뷰트는 최소한 요소가 하나인 리스트로 항상 사용할 수 있습니다.

  더 보기

  [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

  ***property* downgrade_ops*: [DowngradeOps](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")***
    [`DowngradeOps`](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps")의 인스턴스입니다.

    더 보기

    [`MigrationScript.downgrade_ops_list`](#alembic.operations.ops.MigrationScript.downgrade_ops_list "alembic.operations.ops.MigrationScript.downgrade_ops_list")

  ***property* downgrade_ops_list*: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[DowngradeOps](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps")]***
    [`DowngradeOps`](#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 인스턴스의 리스트입니다.

    여러 번의 autogenerate 패스를 수행하는 리비전 작업을 다룰 때 [`MigrationScript.downgrade_ops`](#alembic.operations.ops.MigrationScript.downgrade_ops "alembic.operations.ops.MigrationScript.downgrade_ops") 어트리뷰트 대신 사용합니다.

  ***property* upgrade_ops*: [UpgradeOps](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")***
    [`UpgradeOps`](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")의 인스턴스입니다.

    더 보기

    [`MigrationScript.upgrade_ops_list`](#alembic.operations.ops.MigrationScript.upgrade_ops_list "alembic.operations.ops.MigrationScript.upgrade_ops_list")

  ***property* upgrade_ops_list*: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[UpgradeOps](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")]***
    [`UpgradeOps`](#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 인스턴스의 리스트입니다.

    여러 번의 autogenerate 패스를 수행하는 리비전 작업을 다룰 때 [`MigrationScript.upgrade_ops`](#alembic.operations.ops.MigrationScript.upgrade_ops "alembic.operations.ops.MigrationScript.upgrade_ops") 어트리뷰트 대신 사용합니다.

***class* alembic.operations.ops.ModifyTableOps(*table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *ops: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[MigrateOperation](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")]*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  모두 단일 Table에 적용되는 일련의 작업을 담습니다.

***class* alembic.operations.ops.OpContainer(*ops: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[MigrateOperation](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")] = ()*)**
  일련의 작업으로 이루어진 작업을 나타냅니다.

***class* alembic.operations.ops.RenameTableOp(*old_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *new_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  테이블 이름 변경 작업을 나타냅니다.

  ***classmethod* rename_table(*operations: [Operations](../ops.md#alembic.operations.Operations "alembic.operations.base.Operations")*, *old_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *new_table_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *, *schema: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 메서드는 [`Operations.rename_table()`](../ops.md#alembic.operations.Operations.rename_table "alembic.operations.Operations.rename_table") 메서드를 통해 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스에 프록시됩니다.

***class* alembic.operations.ops.UpgradeOps(*ops: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[MigrateOperation](#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")] = ()*, *upgrade_token: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'upgrades'*)**
  스크립트의 ‘upgrade’ 흐름에 적용될 일련의 작업을 담습니다.

  더 보기

  [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

## 기존 작업 확장하기

버전 1.17.2에 추가.

[`Operations.implementation_for.replace`](../ops.md#alembic.operations.Operations.implementation_for.params.replace "alembic.operations.Operations.implementation_for") 매개변수를 사용하면 [`CreateTableOp`](#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 같은 내장 작업을 포함하여 기존 작업 구현을 교체할 수 있습니다. 이를 통해 작업 로깅, 무결성 검사 실행, 조건부 작업 취소, 방언별 옵션에 맞춘 작업 조정 같은 목적으로 마이그레이션 실행을 사용자 지정할 수 있습니다.

아래 예는 [`CreateTableOp`](#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")의 구현을 교체하여 각 테이블 생성을 별도의 메타데이터 테이블에 기록하는 방법을 보여 줍니다:

```python
from alembic import op
from alembic.operations import Operations
from alembic.operations.ops import CreateTableOp
from alembic.operations.toimpl import create_table as _create_table
from sqlalchemy import MetaData, Table, Column, String

# Define a metadata table to track table operations
log_table = Table(
    "table_metadata_log",
    MetaData(),
    Column("operation", String),
    Column("table_name", String),
)

@Operations.implementation_for(CreateTableOp, replace=True)
def create_table_with_logging(operations, operation):
    # First, run the original CREATE TABLE implementation
    _create_table(operations, operation)

    # Then, log the operation to the metadata table
    operations.execute(
        log_table.insert().values(
            operation="create",
            table_name=operation.table_name
        )
    )
```

위 코드는 마이그레이션이 실행되기 전에 로드되도록 `env.py` 파일에 둘 수 있습니다. 등록되면 마이그레이션 스크립트 안의 모든 `op.create_table()` 호출이 확장된 구현을 사용합니다.

원래 구현은 `alembic.operations.toimpl`에서 임포트하여 교체 구현 안에서 호출합니다. `replace` 매개변수를 사용하면 작업 동작을 조건부로 실행하거나 완전히 교체할 수도 있습니다. 아래 예는 사용자 지정 로직에 따라 [`CreateTableOp`](#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")를 건너뛰는 방법을 보여 줍니다:

```python
from alembic.operations import Operations
from alembic.operations.ops import CreateTableOp
from alembic.operations.toimpl import create_table as _create_table

@Operations.implementation_for(CreateTableOp, replace=True)
def create_table_conditional(operations, operation):
    # Check if the table should be created based on custom logic
    if should_create_table(operation.table_name):
        _create_table(operations, operation)
    else:
        # Skip creation and optionally log
        operations.execute(
            "-- Skipped creation of table %s" % operation.table_name
        )

def should_create_table(table_name):
    # Custom logic to determine if table should be created
    # For example, check a configuration or metadata table
    return table_name not in get_ignored_tables()
```
