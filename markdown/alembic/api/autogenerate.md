<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/autogenerate.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 자동 생성

참고

이 절에서는 `alembic revision` 명령의 자동 생성 기능과 관련된 **Alembic의 내부 API**를 설명합니다. 이 절은 Alembic의 기능을 확장하려는 개발자에게만 유용합니다. autogenerate 기능에 관한 일반 문서는 [마이그레이션 자동 생성하기](../autogenerate.md)를 참고하세요.

자동 생성 시스템은 다음 영역을 포함하여 폭넓은 공개 API를 갖추고 있습니다.

1. [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체를 데이터베이스와 “diff”하여 데이터 구조를 돌려받는 기능. 이 구조는 기초적인 변경 목록이나 [`MigrateOperation`](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 구조로 사용할 수 있습니다.
2. 한 번의 실행으로 여러 리비전 스크립트를 생성하는 지원을 포함하여, `alembic revision` 명령이 리비전 스크립트를 생성하는 방식을 변경하는 기능.
3. 사용자 지정 스키마/모델 비교 함수와 리비전 스크립트 렌더링을 포함하여, 자동 생성에 새 작업 지시자를 추가하는 기능.

## Diff 얻기

autogenerate가 제공하는 가장 단순한 API는 “스키마 비교” API입니다. 이는 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체와 데이터베이스 백엔드 사이에서 등록된 모든 “비교” 함수를 실행하여 둘이 어떻게 다른지 보여 주는 구조를 만드는 간단한 함수입니다. 제공되는 두 함수는 diff 튜플을 만드는 “레거시” 함수에 가까운 [`compare_metadata()`](#alembic.autogenerate.compare_metadata "alembic.autogenerate.compare_metadata")와, [작업 지시자](operations.md#alembic-operations-toplevel)에서 자세히 설명하는 작업 지시자로 이루어진 구조를 만드는 [`produce_migrations()`](#alembic.autogenerate.produce_migrations "alembic.autogenerate.produce_migrations")입니다.

**alembic.autogenerate.compare_metadata(*context: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")*, *metadata: MetaData*) → Any**
  데이터베이스 스키마를 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 인스턴스에 주어진 스키마와 비교합니다.

  데이터베이스 연결은 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체의 컨텍스트로 제공됩니다. 이 객체는 데이터베이스 연결과 함께 데이터 타입과 서버 기본값에 사용할 선택적 비교 함수를 제공합니다. 자세한 내용은 [`EnvironmentContext.configure()`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")의 “autogenerate” 인수를 참고하세요.

  반환 형식은 각각 개별 차이를 나타내는 “diff” 지시자의 리스트입니다:

  ```python
  from alembic.migration import MigrationContext
  from alembic.autogenerate import compare_metadata
  from sqlalchemy import (
      create_engine,
      MetaData,
      Column,
      Integer,
      String,
      Table,
      text,
  )
  import pprint

  engine = create_engine("sqlite://")

  with engine.begin() as conn:
      conn.execute(
          text(
              '''
                  create table foo (
                      id integer not null primary key,
                      old_data varchar,
                      x integer
                  )
              '''
          )
      )
      conn.execute(text("create table bar (data varchar)"))

  metadata = MetaData()
  Table(
      "foo",
      metadata,
      Column("id", Integer, primary_key=True),
      Column("data", Integer),
      Column("x", Integer, nullable=False),
  )
  Table("bat", metadata, Column("info", String))

  mc = MigrationContext.configure(engine.connect())

  diff = compare_metadata(mc, metadata)
  pprint.pprint(diff, indent=2, width=20)
  ```

  출력은 다음과 같습니다:

  ```python
  [
      (
          "add_table",
          Table(
              "bat",
              MetaData(),
              Column("info", String(), table=<bat>),
              schema=None,
          ),
      ),
      (
          "remove_table",
          Table(
              "bar",
              MetaData(),
              Column("data", VARCHAR(), table=<bar>),
              schema=None,
          ),
      ),
      (
          "add_column",
          None,
          "foo",
          Column("data", Integer(), table=<foo>),
      ),
      [
          (
              "modify_nullable",
              None,
              "foo",
              "x",
              {
                  "existing_comment": None,
                  "existing_server_default": False,
                  "existing_type": INTEGER(),
              },
              True,
              False,
          )
      ],
      (
          "remove_column",
          None,
          "foo",
          Column("old_data", VARCHAR(), table=<foo>),
      ),
  ]
  ```

  **매개변수:**
    - **context** – [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 인스턴스입니다.
    - **metadata** – [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 인스턴스입니다.

  더 보기

  [`produce_migrations()`](#alembic.autogenerate.produce_migrations "alembic.autogenerate.produce_migrations") - 메타데이터 비교를 바탕으로 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 만듭니다.

**alembic.autogenerate.produce_migrations(*context: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")*, *metadata: MetaData*) → [MigrationScript](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript")**
  스키마 비교를 바탕으로 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 만듭니다.

  이 함수는 본질적으로 [`compare_metadata()`](#alembic.autogenerate.compare_metadata "alembic.autogenerate.compare_metadata")가 하는 일을 한 다음, 그 결과로 나온 diff 리스트를 실행하여 완전한 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 객체를 만듭니다. 어떤 모습인지는 [리비전 생성 사용자 지정하기](#customizing-revision)의 예를 참고하세요.

  더 보기

  [`compare_metadata()`](#alembic.autogenerate.compare_metadata "alembic.autogenerate.compare_metadata") - 스키마를 비교하여 더 기본적인 “diff” 데이터를 반환합니다.

## 리비전 생성 사용자 지정하기

[`command.revision()`](commands.md#alembic.command.revision "alembic.command.revision")을 통해 프로그래밍 방식으로도 사용할 수 있는 `alembic revision` 명령은 기본적으로 실행되면 하나의 마이그레이션 스크립트를 만듭니다. `--autogenerate` 옵션의 지정 여부는 기본적으로 이 스크립트가 빈 `upgrade()`와 `downgrade()` 함수를 가진 빈 리비전 스크립트인지, 아니면 autogenerate의 결과로 alembic 작업 지시자와 함께 만들어진 것인지를 결정합니다.

어느 경우든 시스템은 [`MigrateOperation`](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 구조의 형태로 해야 할 일의 전체 계획을 만들고, 이를 사용하여 스크립트를 만듭니다.

예를 들어 `alembic revision --autogenerate`를 실행했고, 최종 결과로 다음 내용이 담긴 새 리비전 `'eced083f5df'`가 만들어졌다고 합시다:

```python
"""create the organization table."""

# revision identifiers, used by Alembic.
revision = 'eced083f5df'
down_revision = 'beafc7d709f'

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.create_table(
        'organization',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('name', sa.String(50), nullable=False)
    )
    op.add_column(
        'user',
        sa.Column('organization_id', sa.Integer())
    )
    op.create_foreign_key(
        'org_fk', 'user', 'organization', ['organization_id'], ['id']
    )

def downgrade():
    op.drop_constraint('org_fk', 'user')
    op.drop_column('user', 'organization_id')
    op.drop_table('organization')
```

위 스크립트는 다음과 같은 [`MigrateOperation`](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 구조에 의해 생성됩니다:

```python
from alembic.operations import ops
import sqlalchemy as sa

migration_script = ops.MigrationScript(
    'eced083f5df',
    ops.UpgradeOps(
        ops=[
            ops.CreateTableOp(
                'organization',
                [
                    sa.Column('id', sa.Integer(), primary_key=True),
                    sa.Column('name', sa.String(50), nullable=False)
                ]
            ),
            ops.ModifyTableOps(
                'user',
                ops=[
                    ops.AddColumnOp(
                        'user',
                        sa.Column('organization_id', sa.Integer())
                    ),
                    ops.CreateForeignKeyOp(
                        'org_fk', 'user', 'organization',
                        ['organization_id'], ['id']
                    )
                ]
            )
        ]
    ),
    ops.DowngradeOps(
        ops=[
            ops.ModifyTableOps(
                'user',
                ops=[
                    ops.DropConstraintOp('org_fk', 'user'),
                    ops.DropColumnOp('user', 'organization_id')
                ]
            ),
            ops.DropTableOp('organization')
        ]
    ),
    message='create the organization table.'
)
```

[`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 다룰 때는 [`render_python_code()`](#alembic.autogenerate.render_python_code "alembic.autogenerate.render_python_code") 도우미 함수를 사용하여 디버깅 목적으로 업그레이드/다운그레이드 부분을 문자열로 렌더링할 수 있습니다:

```python
from alembic.autogenerate import render_python_code
print(render_python_code(migration_script.upgrade_ops))
```

다음과 같이 렌더링됩니다:

```python
### commands auto generated by Alembic - please adjust! ###
    op.create_table('organization',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=50), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.add_column('user', sa.Column('organization_id', sa.Integer(), nullable=True))
    op.create_foreign_key('org_fk', 'user', 'organization', ['organization_id'], ['id'])
    ### end Alembic commands ###
```

위와 같은 구조를 사용하여 새 리비전 파일을 생성하고, 생성되는 시점에 이를 변경하고 싶다면, [`command.revision()`](commands.md#alembic.command.revision "alembic.command.revision") 명령을 사용할 때 이 구조에 접근하는 시스템이 필요합니다. [`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 매개변수가 이를 변경할 방법을 제공합니다. 이것은 Alembic이 생성한 위의 구조를 전달받아 변경할 기회를 주는 함수입니다. 예를 들어 모든 “업그레이드” 작업을 특정 브랜치에 넣고 스크립트에 “다운그레이드” 작업이 전혀 없게 하려면, `env.py` 스크립트 안에 다음과 같은 확장을 만들 수 있습니다:

```python
def process_revision_directives(context, revision, directives):
    script = directives[0]

    # set specific branch
    script.head = "mybranch@head"

    # erase downgrade operations
    script.downgrade_ops.ops[:] = []

# ...

def run_migrations_online():

    # ...
    with engine.connect() as connection:

        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            process_revision_directives=process_revision_directives)

        with context.begin_transaction():
            context.run_migrations()
```

위에서 `directives` 인수는 Python 리스트입니다. 이 리스트 안의 주어진 구조를 제자리에서 변경하거나, 0개 이상의 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 지시자로 이루어진 새 구조로 교체할 수 있습니다. 그러면 [`command.revision()`](commands.md#alembic.command.revision "alembic.command.revision") 명령은 이 리스트에 있는 내용에 해당하는 스크립트를 만듭니다.

더 보기

[`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")를 사용하는 더 많은 예

[Autogenerate로 빈 마이그레이션을 생성하지 않기](../cookbook.md#cookbook-no-empty-migrations)

[테이블도 함께 삭제할 때 DROP INDEX를 내보내지 않기](../cookbook.md#cookbook-dont-emit-drop-index)

[CREATE TABLE 안의 테이블 열에 사용자 지정 정렬 적용하기](../cookbook.md#cookbook-custom-sorting-create-table)

**alembic.autogenerate.render_python_code(*up_or_down_op: [UpgradeOps](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") | [DowngradeOps](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps")*, *sqlalchemy_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'sa.'*, *alembic_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'op.'*, *render_as_batch: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *imports: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] = ()*, *render_item: RenderItemFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *migration_context: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *user_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
  주어진 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")나 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 객체로 Python 코드를 렌더링합니다.

  사용자 정의 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조의 autogenerate 출력을 테스트하는 데 사용할 수 있는 편의 함수입니다.

  **매개변수:**
    - **up_or_down_op** – [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 또는 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 객체
    - **sqlalchemy_module_prefix** – SQLAlchemy 객체의 모듈 접두사
    - **alembic_module_prefix** – Alembic 구성 요소의 모듈 접두사
    - **render_as_batch** – 렌더링에 “배치 작업” 방식 사용
    - **imports** – 추가할 임포트 심벌의 시퀀스
    - **render_item** – 항목을 렌더링할 콜러블
    - **migration_context** – [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")(선택 사항)
    - **user_module_prefix** –

      사용자 정의 타입의 문자열 접두사(선택 사항)

      버전 1.11.0에 추가.

### Rewriter를 사용한 세밀한 Autogenerate 생성

앞의 예에서는 작업 지시자의 구조를 간단히 변경하여 새 autogenerate 출력을 만드는 방법을 보여 주었습니다. autogenerate 흐름의 아주 특정한 부분에 영향을 주고 싶은 경우, 전체 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 순회하면서 관심 있는 요소를 찾아 필요에 따라 제자리에서 수정하는 [`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")용 함수를 만들 수 있습니다. 하지만 이 작업의 상용구 코드를 줄이기 위해 [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체를 사용하면 더 쉽습니다. [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")는 [`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")에 직접 전달할 수 있는 객체를 제공하며, 특정 유형의 구성 요소를 키로 하여 핸들러 함수를 붙일 수도 있습니다.

아래는 [`ops.AddColumnOp`](operations.md#alembic.operations.ops.AddColumnOp "alembic.operations.ops.AddColumnOp") 지시자를 재작성하는 예입니다. 새 열이 “nullable”인지에 따라, 기존 지시자를 그대로 반환하거나, nullable 플래그를 변경한 기존 지시자와 두 번째 단계에서 nullable 플래그를 변경하는 두 번째 지시자를 리스트에 담아 반환합니다:

```python
# ... fragmented env.py script ....

from alembic.autogenerate import rewriter
from alembic.operations import ops

writer = rewriter.Rewriter()

@writer.rewrites(ops.AddColumnOp)
def add_column(context, revision, op):
    if op.column.nullable:
        return op
    else:
        op.column.nullable = True
        return [
            op,
            ops.AlterColumnOp(
                op.table_name,
                op.column.name,
                modify_nullable=False,
                existing_type=op.column.type,
            )
        ]

# ... later ...

def run_migrations_online():
    # ...

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            process_revision_directives=writer
        )

        with context.begin_transaction():
            context.run_migrations()
```

위에서, 완전한 [`ops.MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조라면 [`AddColumn`](ddl.md#alembic.ddl.base.AddColumn "alembic.ddl.base.AddColumn") 지시자는 `MigrationScript->UpgradeOps->ModifyTableOps`와 `MigrationScript->DowngradeOps->ModifyTableOps` 경로 안에 있습니다. [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")는 이러한 구조를 순회하고 필요에 따라 재작성하는 일을 처리하므로, 관심 있는 특정 객체에 대한 코드만 작성하면 됩니다.

***class* alembic.autogenerate.rewriter.Rewriter**
  ops 흐름을 쉽게 ‘재작성’할 수 있게 해 주는 도우미 객체입니다.

  [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체는 `env.py` 스크립트에서 [`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 매개변수에 전달하기 위한 것입니다. 생성한 뒤에는 “rewrites” 함수를 몇 개든 연결할 수 있으며, 이 함수들은 전체 구조를 명시적으로 알지 못해도 구조를 수정할 기회를 얻습니다.

  함수에는 보통 `Environment Context.configure.process_revision_directives` 함수에 전달되는 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체와 `revision` 튜플이 전달되며, 세 번째 인수는 데코레이터에 지정한 타입의 개별 지시자입니다. 함수는 하나의 op 지시자를 반환할 수 있는데, 보통 실제로 전달된 지시자이거나 이를 대체할 새 지시자입니다. 또는 이를 대체할 0개 이상의 지시자 리스트를 반환할 수도 있습니다.

  더 보기

  [Rewriter를 사용한 세밀한 Autogenerate 생성](#autogen-rewriter) - 사용 예

  **chain(*other: ProcessRevisionDirectiveFn | [Rewriter](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")*) → [Rewriter](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")**
    이 [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")에서 다른 것으로 이어지는 “체인”을 만듭니다.

    이를 통해 둘 이상의 재작성기가 하나의 흐름에 대해 순서대로 동작할 수 있습니다. 예를 들면 다음과 같습니다:

    ```python
    writer1 = autogenerate.Rewriter()
    writer2 = autogenerate.Rewriter()

    @writer1.rewrites(ops.AddColumnOp)
    def add_column_nullable(context, revision, op):
        op.column.nullable = True
        return op

    @writer2.rewrites(ops.AddColumnOp)
    def add_column_idx(context, revision, op):
        idx_op = ops.CreateIndexOp(
            "ixc", op.table_name, [op.column.name]
        )
        return [op, idx_op]

    writer = writer1.chain(writer2)
    ```

    **매개변수:**
      **other** – [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 인스턴스

    **반환:**
      이 재작성기의 작업을 실행한 다음 “다른” 재작성기의 작업을 이어서 실행하는 새 [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter").

  **rewrites(*operator: [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[AddColumnOp](operations.md#alembic.operations.ops.AddColumnOp "alembic.operations.ops.AddColumnOp")] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[MigrateOperation](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[AlterColumnOp](operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp")] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[CreateTableOp](operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")] | [type](../../python/builtins/functions.md#type "(Python v3.15에서)")[[ModifyTableOps](operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps")]*) → Callable[..., Any]**
    주어진 타입의 재작성기로 함수를 등록합니다.

    함수는 세 개의 인수, 즉 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext"), `revision` 튜플, 지정된 타입의 op 지시자를 받아야 합니다. 예를 들면 다음과 같습니다:

    ```python
    @writer1.rewrites(ops.AddColumnOp)
    def add_column_nullable(context, revision, op):
        op.column.nullable = True
        return op
    ```

### 여러 엔진 / `run_migrations()` 호출을 사용한 리비전 생성

덜 사용되는 기법이지만, 자동 생성된 마이그레이션을 여러 데이터베이스 백엔드에 대해 한꺼번에 실행하여 단일 마이그레이션 스크립트에 변경을 생성하는 방법이 제공되는 `multidb` 템플릿에 나와 있습니다. 이 템플릿에는 여러 [`Engine`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Engine "(SQLAlchemy v2.1에서)") 인스턴스를 순회하면서 각각에 대해 [`MigrationContext.run_migrations()`](runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")를 호출하는 특별한 `env.py`가 있습니다:

```python
for name, rec in engines.items():
    logger.info("Migrating database %s" % name)
    context.configure(
        connection=rec['connection'],
        upgrade_token="%s_upgrades" % name,
        downgrade_token="%s_downgrades" % name,
        target_metadata=target_metadata.get(name)
    )
    context.run_migrations(engine_name=name)
```

위에서 [`MigrationContext.run_migrations()`](runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")는 엔진마다 한 번씩 여러 번 실행됩니다. 자동 생성의 컨텍스트에서는 메서드가 호출될 때마다 [`upgrade_token`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.upgrade_token "alembic.runtime.environment.EnvironmentContext.configure")과 [`downgrade_token`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.downgrade_token "alembic.runtime.environment.EnvironmentContext.configure") 매개변수가 바뀌므로, 템플릿 변수 모음에 엔진마다 별개의 항목이 생기고, 이를 `script.py.mako` 안에서 명시적으로 참조합니다.

[`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 훅의 관점에서 보면, `process_revision_directives` 훅은 **context.run_migrations()를 호출할 때마다 한 번씩, 여러 번** 호출됩니다. 따라서 `run_migrations()`를 여러 번 호출하는 방식을 `process_revision_directives` 훅과 결합하려면 훅을 적절하게 사용하도록 주의해야 합니다.

첫 번째로 유의할 점은 `run_migrations()`가 **두 번째**로 호출될 때 `.upgrade_ops`와 `.downgrade_ops` 어트리뷰트가 **Python 리스트로 변환되고**, 새 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")와 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 객체가 이 리스트에 추가된다는 것입니다. 각 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")와 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 객체는 각각 `.upgrade_token`과 `.downgrade_token` 어트리뷰트를 유지하며, 이는 내용을 알맞은 템플릿 토큰으로 렌더링하는 역할을 합니다.

예를 들어 엔진 이름이 `engine1`과 `engine2`인 다중 엔진 실행은 실행되면서 `engine1_upgrades`, `engine1_downgrades`, `engine2_upgrades`, `engine2_downgrades` 토큰을 생성합니다. 그 결과로 나오는 마이그레이션 구조는 다음과 같습니다:

```python
from alembic.operations import ops
import sqlalchemy as sa

migration_script = ops.MigrationScript(
    'eced083f5df',
    [
        ops.UpgradeOps(
            ops=[
                # upgrade operations for "engine1"
            ],
            upgrade_token="engine1_upgrades"
        ),
        ops.UpgradeOps(
            ops=[
                # upgrade operations for "engine2"
            ],
            upgrade_token="engine2_upgrades"
        ),
    ],
    [
        ops.DowngradeOps(
            ops=[
                # downgrade operations for "engine1"
            ],
            downgrade_token="engine1_downgrades"
        ),
        ops.DowngradeOps(
            ops=[
                # downgrade operations for "engine2"
            ],
            downgrade_token="engine2_downgrades"
        )
    ],
    message='migration message'
)
```

이러한 점을 고려하면, autogenerate를 실행할 때 `env.py` 스크립트가 [`MigrationContext.run_migrations()`](runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")를 여러 번 호출하는 경우 다음 지침을 따라야 합니다.

- `process_revision_directives` 훅이 **현재 데이터베이스/연결을 검사하여 요소를 추가하는 것**을 목표로 한다면, **각 반복에서** 작업을 수행해야 합니다. 그래야 훅이 실행될 때마다 데이터베이스를 사용할 수 있습니다.
- 반면 `process_revision_directives` 훅이 **마이그레이션 지시자 리스트를 제자리에서 수정하는 것**을 목표로 한다면, **마지막 반복에서만** 호출해야 합니다. 그래야 훅이 이전에 이미 수정한, 계속 커지는 구조를 매번 받지 않게 됩니다.
- [`Rewriter`](#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체를 사용한다면 **마지막 반복에서만** 호출해야 합니다. 항상 매번 모든 지시자를 전달하기 때문입니다. 마찬가지로 지시자가 두 번, 세 번 처리되는 것을 피하려면 구조가 완성되었을 때만 호출해야 합니다.
- [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")와 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 객체 모음을 참조할 때는 [`MigrationScript.upgrade_ops_list`](operations.md#alembic.operations.ops.MigrationScript.upgrade_ops_list "alembic.operations.ops.MigrationScript.upgrade_ops_list")와 [`MigrationScript.downgrade_ops_list`](operations.md#alembic.operations.ops.MigrationScript.downgrade_ops_list "alembic.operations.ops.MigrationScript.downgrade_ops_list") 어트리뷰트를 확인해야 합니다.

## 사용자 지정 작업 지시자 자동 생성하기

[작업 플러그인](operations.md#operation-plugins) 절에서 새 `op.` 지시자를 추가하기 위해 [`MigrateOperation`](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation")의 새 서브클래스를 추가하는 방법을 설명했습니다. 앞의 [리비전 생성 사용자 지정하기](#customizing-revision) 절에서는 이와 같은 [`MigrateOperation`](operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 구조가 autogenerate 시스템이 어떤 Python 코드를 렌더링할지 아는 방식의 기반이라는 것도 배웠습니다. 이 지식을 이용하면 autogenerate 시스템에 연결되는 추가 함수를 만들어, `alembic revision --autogenerate`를 실행할 때 새 작업이 마이그레이션 스크립트에 생성되게 할 수 있습니다.

다음 절들에서는 [작업 플러그인](operations.md#operation-plugins)에서 만든, SQLAlchemy [`Sequence`](https://docs.sqlalchemy.org/en/21/core/defaults/#sqlalchemy.schema.Sequence "(SQLAlchemy v2.1에서)") 구성 요소에 해당하는 `CreateSequenceOp`와 `DropSequenceOp` 지시자를 사용하여 이에 대한 예를 자세히 설명합니다.

### 모델로 객체 추적하기

autogenerate 비교 함수의 기본 역할은 데이터베이스에 있는 일련의 객체를 검사하여 모델에 정의된 일련의 객체와 비교하는 것입니다. “모델에”라는 말은 추적하려는, Python 코드에 정의된 모든 것을 뜻하지만, 가장 흔하게는 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 컬렉션에 있는 일련의 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 말합니다.

autogenerate가 실행될 때 데이터베이스에 존재하도록 하려는 [`Sequence`](https://docs.sqlalchemy.org/en/21/core/defaults/#sqlalchemy.schema.Sequence "(SQLAlchemy v2.1에서)") 객체가 무엇인지 확인하는 간단한 방법을 제안해 보겠습니다. 이 객체는 이미 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 및 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")와 어느 정도 통합되어 있지만, 여기의 예는 거의 모든 종류의 사용자 지정 구성 요소에 대해 어떻게 하는지 보여 주려는 것이므로 통합되어 있지 않다고 가정합시다. 객체를 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")의 `info` 컬렉션과 연결합니다. 이것은 무엇에든 사용할 수 있는 딕셔너리이며, autogenerate 과정에 전달된다는 것도 알고 있습니다:

```python
from sqlalchemy.schema import Sequence

def add_sequence_to_model(sequence, metadata):
    metadata.info.setdefault("sequences", set()).add(
        (sequence.schema, sequence.name)
    )

my_seq = Sequence("my_sequence")
add_sequence_to_model(my_seq, model_metadata)
```

`info` 딕셔너리는 자동 생성 루틴이 찾을 수 있기를 바라는 것을 두기에 좋은 곳입니다. 뷰, 트리거, 특수 제약 조건을 나타내는 사용자 지정 DDL 객체나 지원하려는 다른 어떤 객체든 포함할 수 있습니다.

### 비교 함수를 전역으로 등록하기

이제 데이터베이스를 모델과 비교하여 마이그레이션 스크립트에 포함할 `CreateSequenceOp`와 `DropSequenceOp` 지시자를 만드는 비교 훅을 등록해야 합니다. 아래 예는 **전역** 디스패치를 사용하여 비교 함수를 등록하는 방법을 보여 줍니다:

```python
from alembic.autogenerate import comparators
from alembic.autogenerate.api import AutogenContext
from alembic.operations.ops import UpgradeOps

# new in Alembic 1.18.0 - for older versions, no return value is needed
from alembic.util import PriorityDispatchResult

# the global dispatch includes a decorator function.
# for plugin level dispatch, use Plugin.add_autogenerate_comparator()
# instead.
@comparators.dispatch_for("schema")
def compare_sequences(
        autogen_context: AutogenContext,
        upgrade_ops: UpgradeOps,
        schemas: set[str | None]
) -> PriorityDispatchResult:
    all_conn_sequences = set()

    for sch in schemas:

        all_conn_sequences.update([
            (sch, row[0]) for row in
            autogen_context.connection.execute(
                "SELECT relname FROM pg_class c join "
                "pg_namespace n on n.oid=c.relnamespace where "
                "relkind='S' and n.nspname=%(nspname)s",

                # note that we consider a schema of 'None' in our
                # model to be the "default" name in the PG database;
                # this usually is the name 'public'
                nspname=autogen_context.dialect.default_schema_name
                if sch is None else sch
            )
        ])

    # get the collection of Sequence objects we're storing with
    # our MetaData
    metadata_sequences = autogen_context.metadata.info.setdefault(
        "sequences", set())

    # for new names, produce CreateSequenceOp directives
    for sch, name in metadata_sequences.difference(all_conn_sequences):
        upgrade_ops.ops.append(
            CreateSequenceOp(name, schema=sch)
        )

    # for names that are going away, produce DropSequenceOp
    # directives
    for sch, name in all_conn_sequences.difference(metadata_sequences):
        upgrade_ops.ops.append(
            DropSequenceOp(name, schema=sch)
        )

    return PriorityDispatchResult.CONTINUE
```

위에서는 새 함수 `compare_sequences()`를 만들고 autogenerate에 “schema” 수준 비교 함수로 등록했습니다. 이 함수가 하는 일은 각 데이터베이스 스키마에 있는 시퀀스 이름 목록을 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체에서 유지하는 시퀀스 이름 목록과 비교하는 것입니다.

함수를 “schema” 범위에 등록한다는 것은 autogenerate 비교 함수가 특정 테이블이나 열의 컨텍스트 밖에서 호출된다는 뜻입니다. 사용할 수 있는 네 가지 범위는 “autogenerate”(1.18.0에서 새로 추가), “schema”, “table”, “column”입니다. 이 범위는 [플러그인 수준에서 Autogenerate 비교기 등록하기](plugins.md#plugins-registering-autogenerate) 절에 자세히 설명되어 있습니다. 그 절에서는 사용자 지정 플러그인 관점에서 사용법을 설명하지만 인터페이스는 같습니다.

autogenerate가 완료되면 “업그레이드” 작업 리스트에 일련의 `CreateSequenceOp`와 `DropSequenceOp` 지시자가 있게 됩니다. “다운그레이드” 작업 리스트는 이 객체들에 구현해 둔 `CreateSequenceOp.reverse()`와 `DropSequenceOp.reverse()` 메서드를 사용하여 여기서 직접 생성됩니다.

위 예는 `alembic.autogenerate.comparators`에 있는 이른바 **전역** autogenerate 디스패치에 등록하는 방법을 보여 줍니다. 버전 1.18부터 Alembic에는 **플러그인 수준** 디스패치도 포함되어 있으며, 여기서는 비교 함수를 대신 [`Plugin.add_autogenerate_comparator()`](plugins.md#alembic.runtime.plugins.Plugin.add_autogenerate_comparator "alembic.runtime.plugins.Plugin.add_autogenerate_comparator")로 등록합니다. 플러그인 수준에서 등록한 비교 함수는 전역으로 등록한 것과 같은 방식으로 동작하지만, 사용자 지정 autogenerate 비교 함수를 환경 수준에서 `EnvironmentContext.configure.autogenerate_plugins` 매개변수로 활성화해야 하고, autogenerate 실행에서 제외할 수도 있다는 점이 다릅니다.

더 보기

[플러그인 수준에서 Autogenerate 비교기 등록하기](plugins.md#plugins-registering-autogenerate) - autogenerate 비교 함수를 등록하는 더 새로운 플러그인 수준의 방법

이 훅에 전달되는 [`AutogenContext`](#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext")는 아래에 문서화되어 있습니다.

***class* alembic.autogenerate.api.AutogenContext(*migration_context: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")*, *metadata: MetaData | Sequence[MetaData] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autogenerate: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = True*)**
  autogenerate 작업에 고유한 설정과 상태를 유지합니다.

  **connection*: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    비교 중인 데이터베이스 백엔드에 현재 연결된 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)") 객체입니다.

    [`MigrationContext.bind`](runtime.md#alembic.runtime.migration.MigrationContext.bind "alembic.runtime.migration.MigrationContext.bind")에서 얻으며, 최종적으로 `env.py` 스크립트에서 설정됩니다.

  **dialect*: Dialect***
    현재 사용 중인 [`Dialect`](https://docs.sqlalchemy.org/en/21/core/internals/#sqlalchemy.engine.Dialect "(SQLAlchemy v2.1에서)") 객체입니다.

    보통 `dialect` 어트리뷰트에서 얻습니다.

  **imports*: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]* *= None***
    문자열로 된 Python 임포트 지시자를 담는 `set()`입니다.

    이 지시자는 스크립트 템플릿의 `${imports}` 부분에 렌더링됩니다. 집합은 보통 비어 있으며 [`EnvironmentContext.configure.render_item`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.render_item "alembic.runtime.environment.EnvironmentContext.configure") 훅 같은 훅 안에서 수정할 수 있습니다.

    더 보기

    [타입 자체의 렌더링에 영향 주기](../autogenerate.md#autogen-render-types)

  **metadata*: MetaData | Sequence[MetaData] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    대상을 나타내는 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체입니다.

    이 객체는 `env.py` 안에서 [`EnvironmentContext.configure.target_metadata`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.target_metadata "alembic.runtime.environment.EnvironmentContext.configure") 매개변수에 전달되는 객체입니다. 현재 데이터베이스 모델에 명시된 `Table`과 다른 객체의 구조를 나타내며, 검사 중인 데이터베이스의 목표 구조를 나타냅니다.

    [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체는 주로 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체의 모음으로 알려져 있지만, 사용자 지정 자동 생성 방식에서 비교할 추가 스키마 수준 객체를 최종 사용자가 저장하는 데 사용할 수 있는 `info` 딕셔너리도 있습니다.

  **migration_context*: [MigrationContext](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")***
    `env.py` 스크립트가 설정한 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")입니다.

  **run_filters(*object_: SchemaItem*, *name: sqla_compat._ConstraintName*, *type_: NameFilterType*, *reflected: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *compare_to: SchemaItem | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    컨텍스트의 객체 필터를 실행하고, 대상이 autogenerate 작업에 포함되어야 하면 True를 반환합니다.

    이 메서드는 autogenerate 작업에서 만나는 모든 종류의 객체에 대해 실행하여, 비교에 포함할 객체를 환경이 필터링할 기회를 주어야 합니다. 여기의 필터는 [`EnvironmentContext.configure.include_object`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 매개변수를 통해 직접 만들어집니다.

  **run_name_filters(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *type_: NameFilterType*, *parent_names: NameFilterParentNames*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    컨텍스트의 이름 필터를 실행하고, 대상이 autogenerate 작업에 포함되어야 하면 True를 반환합니다.

    이 메서드는 autogenerate 작업의 리플렉션 쪽에서 만나는 모든 종류의 이름에 대해 실행하여, 데이터베이스 객체로 리플렉션할 이름을 환경이 필터링할 기회를 주어야 합니다. 여기의 필터는 [`EnvironmentContext.configure.include_name`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 매개변수를 통해 직접 만들어집니다.

  **run_object_filters(*object_: SchemaItem*, *name: sqla_compat._ConstraintName*, *type_: NameFilterType*, *reflected: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")*, *compare_to: SchemaItem | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    컨텍스트의 객체 필터를 실행하고, 대상이 autogenerate 작업에 포함되어야 하면 True를 반환합니다.

    이 메서드는 autogenerate 작업에서 만나는 모든 종류의 객체에 대해 실행하여, 비교에 포함할 객체를 환경이 필터링할 기회를 주어야 합니다. 여기의 필터는 [`EnvironmentContext.configure.include_object`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 매개변수를 통해 직접 만들어집니다.

  **sorted_tables**
    `MetaData.sorted_tables` 컬렉션(들)을 모두 모은 것을 반환합니다.

    `MetaData` 객체의 시퀀스에 대해, 시퀀스의 순서대로 각 개별 `MetaData`의 `MetaData.sorted_tables` 컬렉션을 연결합니다. 정렬된 테이블 컬렉션을 하나로 합쳐 정렬하지는 **않습니다**.

  **table_key_to_table**
    `MetaData.tables` 딕셔너리를 모두 모은 것을 반환합니다.

    `MetaData.tables` 컬렉션은 테이블 키에서 `Table`로 대응하는 딕셔너리입니다. 이 메서드는 여러 `MetaData` 객체에 걸친 딕셔너리를 하나의 딕셔너리로 모읍니다.

    중복된 테이블 키는 지원하지 **않습니다**. 두 `MetaData` 객체에 같은 테이블 키가 있으면 예외가 발생합니다.

### 렌더링 함수 만들기

두 번째 autogenerate 통합 훅은 “렌더링” 함수를 제공하는 것입니다. autogenerate 시스템은 Python 코드를 렌더링하므로, 지시자에 대해 올바른 “op” 명령을 렌더링하는 함수를 만들어야 합니다:

```python
from alembic.autogenerate import renderers

@renderers.dispatch_for(CreateSequenceOp)
def render_create_sequence(autogen_context, op):
    return "op.create_sequence(%r, **%r)" % (
        op.sequence_name,
        {"schema": op.schema}
    )

@renderers.dispatch_for(DropSequenceOp)
def render_drop_sequence(autogen_context, op):
    return "op.drop_sequence(%r, **%r)" % (
        op.sequence_name,
        {"schema": op.schema}
    )
```

위 함수들은 비교 함수가 생성하는 리스트에 `CreateSequenceOp`와 `DropSequenceOp` 명령이 있을 때 그에 해당하는 Python 코드를 렌더링합니다.

### 실행하기

위의 모든 코드는 개발자가 적절하다고 생각하는 대로 구성할 수 있습니다. 동작하는 데 필요한 것은 Alembic 환경의 `env.py`가 호출될 때 위의 모든 루틴이 들어 있는 모듈을 임포트하거나, 그 루틴이 그 자리에 있거나, 또는 이 둘을 조합하는 것뿐입니다.

그런 다음 모델에 다음과 같은 코드가 있으면(물론 이것도 `env.py`가 실행될 때 호출되어야 합니다!):

```python
from sqlalchemy.schema import Sequence

my_seq_1 = Sequence("my_sequence_1")
add_sequence_to_model(my_seq_1, target_metadata)
```

처음 `alembic revision --autogenerate`를 실행하면 마이그레이션 파일에서 다음 내용을 볼 수 있습니다:

```python
def upgrade():
    ### commands auto generated by Alembic - please adjust! ###
    op.create_sequence('my_sequence_1', **{'schema': None})
    ### end Alembic commands ###

def downgrade():
    ### commands auto generated by Alembic - please adjust! ###
    op.drop_sequence('my_sequence_1', **{'schema': None})
    ### end Alembic commands ###
```

이것이 `alembic upgrade`나 `alembic downgrade`를 실행할 때 호출될 사용자 지정 지시자입니다.
