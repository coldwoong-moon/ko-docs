<!-- 원문: https://alembic.sqlalchemy.org/en/latest/cookbook.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 쿡북

Alembic을 확장하는 인기 있는 방법을 소개하는 “How-To” 모음입니다.

참고

사용자 요청을 바탕으로 다양한 “how-to”를 정리한 새로운 절입니다. 사용자가 어떤 기능을 요청했다가 간단한 사용자 지정으로 해결할 수 있음을 알게 되는 경우가 많습니다.

## 최신 상태의 데이터베이스를 처음부터 구축하기

데이터베이스 마이그레이션에는, 존재하는 데이터베이스 리비전들로 완전히 빈 스키마에서 완성된 결과물까지 갔다가 다시 돌아올 수 있어야 한다는 이론이 있습니다. Alembic도 이렇게 할 수 있습니다. 다만 SQLAlchemy 자체가 [`create_all()`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData.create_all "(SQLAlchemy v2.1에서)")을 사용하여 주어진 모델의 전체 CREATE 문을 내보낼 수 있다는 점을 생각하면 다소 지나친 방법이라고 봅니다. 애플리케이션 사본을 체크아웃했다면, 이를 실행하는 것만으로 전체 데이터베이스를 한 번에 얻을 수 있으므로 기존 데이터베이스에 점진적인 변경을 적용하기 위해 만들어진 모든 마이그레이션 파일을 실행할 필요가 없습니다.

Alembic은 [`create_all()`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData.create_all "(SQLAlchemy v2.1에서)") 스크립트와 아주 쉽게 통합할 수 있습니다. 생성 작업을 실행한 뒤 Alembic에 새 버전 테이블을 만들고 가장 최근 리비전(즉 `head`)으로 스탬프를 찍으라고 지시합니다:

```python
# inside of a "create the database" script, first create
# tables:
my_metadata.create_all(engine)

# then, load the Alembic configuration and generate the
# version table, "stamping" it with the most recent rev:
from alembic.config import Config
from alembic import command
alembic_cfg = Config("/path/to/yourapp/alembic.ini")
command.stamp(alembic_cfg, "head")
```

이 방법을 사용하면 애플리케이션은 수백 개의 마이그레이션 스크립트를 차례로 실행하는 대신 일반적인 SQLAlchemy 기법으로 데이터베이스를 생성할 수 있습니다. 이제 마이그레이션 스크립트의 목적은 *새* 데이터베이스가 아니라 오래된 데이터베이스에서 버전 사이를 이동하는 것으로만 한정됩니다. 이제 기존 환경 어디에도 더 이상 남아 있지 않은 오래된 마이그레이션 파일을 제거할 수 있습니다.

오래된 마이그레이션 파일을 정리하려면 파일을 삭제하기만 하면 됩니다. 그런 다음 남아 있는 가장 이른 마이그레이션 파일에서 `down_revision`을 `None`으로 설정합니다:

```python
# replace this:
#down_revision = '290696571ad2'

# with this:
down_revision = None
```

이제 이 파일이 일련의 마이그레이션의 “base”가 됩니다.

## 조건부 마이그레이션 요소

이 예는 명령줄 스위치에 따라 마이그레이션 실행 방식에 영향을 주는, 흔히 필요한 기능의 기본 아이디어를 보여 줍니다.

여기서 사용할 기법은 간단합니다. 마이그레이션 스크립트 안에서 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument") 컬렉션에 추가 사용자 정의 매개변수가 있는지 확인합니다. 그런 다음 해당 인수의 존재 여부에 따라 동작을 수행합니다.

이 플래그를 확인하는 로직을 쉽게 사용하고 수정할 수 있도록, `script.py.mako` 템플릿을 수정하여 모든 새 리비전 파일에서 이 기능을 사용할 수 있게 합니다.

```mako
"""${message}

Revision ID: ${up_revision}
Revises: ${down_revision}
Create Date: ${create_date}

"""

# revision identifiers, used by Alembic.
revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}

from alembic import op
import sqlalchemy as sa
${imports if imports else ""}

from alembic import context

def upgrade():
    schema_upgrades()
    if context.get_x_argument(as_dictionary=True).get('data', None):
        data_upgrades()

def downgrade():
    if context.get_x_argument(as_dictionary=True).get('data', None):
        data_downgrades()
    schema_downgrades()

def schema_upgrades():
    """schema upgrade migrations go here."""
    ${upgrades if upgrades else "pass"}

def schema_downgrades():
    """schema downgrade migrations go here."""
    ${downgrades if downgrades else "pass"}

def data_upgrades():
    """Add any optional data upgrade migrations here!"""
    pass

def data_downgrades():
    """Add any optional data downgrade migrations here!"""
    pass
```

이제 새 마이그레이션 파일을 만들면 `data_upgrades()`와 `data_downgrades()` 자리 표시자를 사용할 수 있으며, 여기에 선택적 데이터 마이그레이션을 추가할 수 있습니다:

```python
"""rev one

Revision ID: 3ba2b522d10d
Revises: None
Create Date: 2014-03-04 18:05:36.992867

"""

# revision identifiers, used by Alembic.
revision = '3ba2b522d10d'
down_revision = None

from alembic import op
import sqlalchemy as sa
from sqlalchemy import String, Column
from sqlalchemy.sql import table, column

from alembic import context

def upgrade():
    schema_upgrades()
    if context.get_x_argument(as_dictionary=True).get('data', None):
        data_upgrades()

def downgrade():
    if context.get_x_argument(as_dictionary=True).get('data', None):
        data_downgrades()
    schema_downgrades()

def schema_upgrades():
    """schema upgrade migrations go here."""
    op.create_table("my_table", Column('data', String))

def schema_downgrades():
    """schema downgrade migrations go here."""
    op.drop_table("my_table")

def data_upgrades():
    """Add any optional data upgrade migrations here!"""

    my_table = table('my_table',
        column('data', String),
    )

    op.bulk_insert(my_table,
        [
            {'data': 'data 1'},
            {'data': 'data 2'},
            {'data': 'data 3'},
        ]
    )

def data_downgrades():
    """Add any optional data downgrade migrations here!"""

    op.execute("delete from my_table")
```

데이터를 포함하여 마이그레이션을 호출하려면 `-x` 플래그를 사용합니다:

```python
alembic -x data=true upgrade head
```

[`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")는 환경 스크립트와 마이그레이션 스크립트 안에서 새로운 명령줄 옵션을 지원하는 쉬운 방법입니다.

## 하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기

애플리케이션이 [명령](api/commands.md#alembic-command-toplevel)에 있는 일련의 명령을 호출해야 하고, 모든 작업이 단일 트랜잭션에서 진행되는 것이 유리한 경우가 많습니다. 마이그레이션의 연결은 보통 명령의 범위 안에서 호출되는 마이그레이션 환경의 `env.py` 스크립트 안에서만 결정됩니다.

여기서 취할 단계는 다음과 같습니다.

1. 사용할 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)") 객체를 만듭니다.
2. `env.py`가 접근할 수 있는 곳에 이를 둡니다. a. 어딘가의 모듈 수준 전역 변수이거나, b. [`Config.attributes`](api/config.md#alembic.config.Config.attributes "alembic.config.Config.attributes") 딕셔너리에 넣는 어트리뷰트일 수 있습니다(더 오래된 Alembic 버전을 사용한다면 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config") 객체에 어트리뷰트를 직접 붙일 수도 있습니다).
3. `env.py` 스크립트를 수정하여, 자체 [`Engine`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Engine "(SQLAlchemy v2.1에서)") 인스턴스를 만드는 대신 이 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")을 찾아 사용하게 합니다.

Python 파일에서 선언한 트랜잭션 안에서 [`command.upgrade()`](api/commands.md#alembic.command.upgrade "alembic.command.upgrade") 명령을 프로그래밍 방식으로 실행하는 스크립트를 [`Config.attributes`](api/config.md#alembic.config.Config.attributes "alembic.config.Config.attributes")를 사용하여 보여 줍니다:

```python
from alembic import command, config

cfg = config.Config("/path/to/yourapp/alembic.ini")
with engine.begin() as connection:
    cfg.attributes['connection'] = connection
    command.upgrade(cfg, "head")
```

그런 다음 `env.py`에서 `run_migrations_online`을 수정합니다:

```python
def run_migrations_online():
    connectable = config.attributes.get('connection', None)

    if connectable is None:
        # only create Engine if we don't have a Connection
        # from the outside
        connectable = engine_from_config(
            config.get_section(config.config_ini_section),
            prefix='sqlalchemy.',
            poolclass=pool.NullPool)

        with connectable.connect() as connection:
            context.configure(
                connection=connection, target_metadata=target_metadata
            )

            with context.begin_transaction():
                context.run_migrations()
    else:
        context.configure(
            connection=connectable,
            target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()
```

## 교체 가능한 객체

이 레시피는 *교체 가능한(replaceable)* 스키마 객체라고 부를 수 있는 것을 다루는 가상의 방법을 제안합니다. 교체 가능한 객체는 한꺼번에 생성하고 삭제해야 하는 스키마 객체입니다. 뷰, 저장 프로시저, 트리거 등이 그 예입니다.

더 보기

교체 가능한 객체 개념은 PostgreSQL 함수와 뷰에 대한 autogenerate와 마이그레이션 지원을 제공하는 [Alembic Utils](https://github.com/olirice/alembic_utils) 프로젝트에 통합되었습니다. <https://github.com/olirice/alembic_utils> 의 Alembic Utils를 참고하세요.

교체 가능한 객체의 문제는, 점진적으로 변경하려면 전체 정의를 한꺼번에 참조해야 한다는 것입니다. 예를 들어 뷰에 새 열을 추가해야 한다면, 뷰를 완전히 삭제하고 추가 열이 포함된 전체 구조를 참조하여 새로 만들어야 합니다. 더 어려운 점은, 마이그레이션 스크립트에서 다운그레이드 작업을 지원하려면 그 구성 요소의 *이전* 버전도 온전히 참조해야 하는데, 전체 정의를 여러 곳에 입력하고 싶지는 않다는 것입니다.

이 레시피에서는 교체 가능한 구성 요소가 생성된 마이그레이션 버전을 직접 지정하여 이전 버전을 참조하고, 마이그레이션이 실행될 때 그 이전 파일을 참조하게 하는 방법을 제안합니다. 또한 이 로직을 Alembic 0.8에서 도입된 [작업 플러그인](api/operations.md#operation-plugins) 기능에 통합하는 방법도 보여 줍니다. 먼저 그 절을 살펴보고 이 API를 개괄적으로 파악해 두면 큰 도움이 될 것입니다.

### 교체 가능한 객체의 구조

먼저 만들려는 것의 “CREATE XYZ” / “DROP XYZ” 측면을 나타내는 간단한 형식을 고안해야 합니다. 텍스트 정의를 나타내는 객체를 사용하겠습니다. SQL 뷰는 [테이블 메타데이터와 비슷한 시스템](https://github.com/sqlalchemy/sqlalchemy/wiki/UsageRecipes/Views)을 사용하여 정의할 수 있는 객체이지만, 저장 프로시저 같은 것은 그렇지 않으며 사실상 전체 문자열 정의를 어딘가에 적어 두어야 합니다. 어떤 종류의 “CREATE” 문으로 보낼 이름 있는 SQL 텍스트를 나타낼 수 있는 `ReplaceableObject`라는 간단한 값 객체를 사용합니다:

```python
class ReplaceableObject:
    def __init__(self, name, sqltext):
        self.name = name
        self.sqltext = sqltext
```

Postgresql 방식의 구문을 가정하고 마이그레이션 스크립트에서 이 객체를 사용하면 다음과 같습니다:

```python
customer_view = ReplaceableObject(
    "customer_view",
    "SELECT name, order_count FROM customer WHERE order_count > 0"
)

add_customer_sp = ReplaceableObject(
    "add_customer_sp(name varchar, order_count integer)",
    """
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count)
        VALUES (in_name, in_order_count);
    END;
    $$ LANGUAGE plpgsql;
    """
)
```

`ReplaceableObject` 클래스는 아주 단순한 한 가지 방법일 뿐입니다. 스키마 객체를 나타내는 구조는 이 예의 목적에 그다지 중요하지 않습니다. 문자열을 튜플이나 딕셔너리에 넣어도 되고, 원하는 어떤 필드와 클래스 구조든 정의할 수 있습니다. 중요한 것은 여기서 만든 구조를 사용하는 코드를 구성하는 방법이며, 아래에서 이를 보여 줍니다.

### 대상 객체를 위한 작업 만들기

[`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 확장 API를 사용하여 뷰와 저장 프로시저를 생성, 삭제, 교체하는 새 작업을 만들겠습니다. 이 API를 사용하는 것도 선택 사항입니다. 마이그레이션 스크립트에서 호출할 어떤 종류의 Python 함수를 만들어도 됩니다. 하지만 이 API를 사용하면 작업이 Alembic의 `op.*` 네임스페이스에 아주 깔끔하게 직접 내장됩니다.

가장 복잡한 클래스는 아래에 있습니다. 이것은 “교체 가능한” 작업의 기반입니다. `ReplaceableObject`에 대해 CREATE와 DROP 명령을 내보내는 기본 작업을 포함할 뿐만 아니라, 객체의 “이전” 버전을 참조하기 위해 다른 마이그레이션 파일에 대한 참조를 사용하는 일종의 “가역성” 모델도 가정합니다:

```python
from alembic.operations import Operations, MigrateOperation

class ReversibleOp(MigrateOperation):
    def __init__(self, target):
        self.target = target

    @classmethod
    def invoke_for_target(cls, operations, target):
        op = cls(target)
        return operations.invoke(op)

    def reverse(self):
        raise NotImplementedError()

    @classmethod
    def _get_object_from_version(cls, operations, ident):
        version, objname = ident.split(".")

        module = operations.get_context().script.get_revision(version).module
        obj = getattr(module, objname)
        return obj

    @classmethod
    def replace(cls, operations, target, replaces=None, replace_with=None):

        if replaces:
            old_obj = cls._get_object_from_version(operations, replaces)
            drop_old = cls(old_obj).reverse()
            create_new = cls(target)
        elif replace_with:
            old_obj = cls._get_object_from_version(operations, replace_with)
            drop_old = cls(target).reverse()
            create_new = cls(old_obj)
        else:
            raise TypeError("replaces or replace_with is required")

        operations.invoke(drop_old)
        operations.invoke(create_new)
```

예를 따라가다 보면 이 클래스의 동작이 분명해질 것입니다. 이 기반에서 사용할 수 있는 작업을 만들기 위해 일련의 스텁 클래스를 만들고 [`Operations.register_operation()`](ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation")을 사용하여 `op.*` 네임스페이스에 포함시킵니다:

```python
@Operations.register_operation("create_view", "invoke_for_target")
@Operations.register_operation("replace_view", "replace")
class CreateViewOp(ReversibleOp):
    def reverse(self):
        return DropViewOp(self.target)

@Operations.register_operation("drop_view", "invoke_for_target")
class DropViewOp(ReversibleOp):
    def reverse(self):
        return CreateViewOp(self.target)

@Operations.register_operation("create_sp", "invoke_for_target")
@Operations.register_operation("replace_sp", "replace")
class CreateSPOp(ReversibleOp):
    def reverse(self):
        return DropSPOp(self.target)

@Operations.register_operation("drop_sp", "invoke_for_target")
class DropSPOp(ReversibleOp):
    def reverse(self):
        return CreateSPOp(self.target)
```

“CREATE VIEW”나 “DROP SEQUENCE” 같은 SQL을 실제로 실행하기 위해, 곧바로 [`Operations.execute()`](ops.md#alembic.operations.Operations.execute "alembic.operations.Operations.execute")로 이어지는 구현을 [`Operations.implementation_for()`](ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for")로 제공합니다:

```python
@Operations.implementation_for(CreateViewOp)
def create_view(operations, operation):
    operations.execute("CREATE VIEW %s AS %s" % (
        operation.target.name,
        operation.target.sqltext
    ))

@Operations.implementation_for(DropViewOp)
def drop_view(operations, operation):
    operations.execute("DROP VIEW %s" % operation.target.name)

@Operations.implementation_for(CreateSPOp)
def create_sp(operations, operation):
    operations.execute(
        "CREATE FUNCTION %s %s" % (
            operation.target.name, operation.target.sqltext
        )
    )

@Operations.implementation_for(DropSPOp)
def drop_sp(operations, operation):
    operations.execute("DROP FUNCTION %s" % operation.target.name)
```

### 확장 게시하기

위의 모든 코드는 애플리케이션 소스 트리의 어디에나 둘 수 있습니다. 유일한 요구 사항은 `env.py` 스크립트가 호출될 때, 결국 이 클래스들과 [`Operations.register_operation()`](ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation") 및 [`Operations.implementation_for()`](ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for") 절차를 호출하는 임포트가 포함되어야 한다는 것입니다.

또는 Alembic의 플러그인 시스템을 사용하여 사용자 지정 작업과 autogenerate 지원을 재사용 가능한 플러그인으로 구성할 수 있습니다. 이렇게 하면 확장을 독립적으로 패키징하고 배포할 수 있으며, Python 엔트리 포인트를 통해 자동으로 발견되게 할 수 있습니다. 플러그인 작성과 게시에 관한 정보는 [플러그인](api/plugins.md#alembic-plugins-toplevel)을 참고하세요.

### 초기 마이그레이션 만들기

이제 이 객체들을 사용하는 모습을 살펴볼 수 있습니다. 첫 번째 단계로 “customer” 테이블을 만드는 새 마이그레이션을 만듭니다:

```python
$ alembic revision -m "create table"
```

첫 번째 리비전은 다음과 같이 작성합니다:

```python
"""create table

Revision ID: 3ab8b2dfb055
Revises:
Create Date: 2015-07-27 16:22:44.918507

"""

# revision identifiers, used by Alembic.
revision = '3ab8b2dfb055'
down_revision = None
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.create_table(
        "customer",
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('name', sa.String),
        sa.Column('order_count', sa.Integer),
    )

def downgrade():
    op.drop_table('customer')
```

두 번째 마이그레이션에서는 이 테이블을 대상으로 하는 뷰와 저장 프로시저를 만듭니다:

```python
$ alembic revision -m "create views/sp"
```

이 마이그레이션에서는 새 지시자를 사용합니다:

```python
"""create views/sp

Revision ID: 28af9800143f
Revises: 3ab8b2dfb055
Create Date: 2015-07-27 16:24:03.589867

"""

# revision identifiers, used by Alembic.
revision = '28af9800143f'
down_revision = '3ab8b2dfb055'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa

from foo import ReplaceableObject

customer_view = ReplaceableObject(
    "customer_view",
    "SELECT name, order_count FROM customer WHERE order_count > 0"
)

add_customer_sp = ReplaceableObject(
    "add_customer_sp(name varchar, order_count integer)",
    """
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count)
        VALUES (in_name, in_order_count);
    END;
    $$ LANGUAGE plpgsql;
    """
)

def upgrade():
    op.create_view(customer_view)
    op.create_sp(add_customer_sp)

def downgrade():
    op.drop_view(customer_view)
    op.drop_sp(add_customer_sp)
```

새로운 `create_view()`, `create_sp()`, `drop_view()`, `drop_sp()` 지시자를 사용하는 것을 볼 수 있습니다. 이를 “head”까지 실행하면 다음과 같은 결과를 얻습니다(내보낸 SQL을 편집한 내용이 포함되어 있습니다):

```python
$ alembic upgrade 28af9800143
INFO  [alembic.runtime.migration] Context impl PostgresqlImpl.
INFO  [alembic.runtime.migration] Will assume transactional DDL.
INFO  [sqlalchemy.engine.base.Engine] BEGIN (implicit)
INFO  [sqlalchemy.engine.base.Engine] select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where pg_catalog.pg_table_is_visible(c.oid) and relname=%(name)s
INFO  [sqlalchemy.engine.base.Engine] {'name': u'alembic_version'}
INFO  [sqlalchemy.engine.base.Engine] SELECT alembic_version.version_num
FROM alembic_version
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where pg_catalog.pg_table_is_visible(c.oid) and relname=%(name)s
INFO  [sqlalchemy.engine.base.Engine] {'name': u'alembic_version'}
INFO  [alembic.runtime.migration] Running upgrade  -> 3ab8b2dfb055, create table
INFO  [sqlalchemy.engine.base.Engine]
CREATE TABLE customer (
    id SERIAL NOT NULL,
    name VARCHAR,
    order_count INTEGER,
    PRIMARY KEY (id)
)

INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] INSERT INTO alembic_version (version_num) VALUES ('3ab8b2dfb055')
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [alembic.runtime.migration] Running upgrade 3ab8b2dfb055 -> 28af9800143f, create views/sp
INFO  [sqlalchemy.engine.base.Engine] CREATE VIEW customer_view AS SELECT name, order_count FROM customer WHERE order_count > 0
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] CREATE FUNCTION add_customer_sp(name varchar, order_count integer)
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count)
        VALUES (in_name, in_order_count);
    END;
    $$ LANGUAGE plpgsql;

INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] UPDATE alembic_version SET version_num='28af9800143f' WHERE alembic_version.version_num = '3ab8b2dfb055'
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] COMMIT
```

CREATE TABLE이 진행되었고, 새 지시자가 만든 CREATE VIEW와 CREATE FUNCTION 작업도 진행된 것을 볼 수 있습니다.

### 수정 마이그레이션 만들기

마지막으로 이 객체들을 “수정”하는 방법을 살펴볼 수 있습니다. `customer` 테이블에 새 열 `email`을 추가했다고 합시다:

```python
$ alembic revision -m "add email col"
```

마이그레이션은 다음과 같습니다:

```python
"""add email col

Revision ID: 191a2d20b025
Revises: 28af9800143f
Create Date: 2015-07-27 16:25:59.277326

"""

# revision identifiers, used by Alembic.
revision = '191a2d20b025'
down_revision = '28af9800143f'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.add_column("customer", sa.Column("email", sa.String()))

def downgrade():
    op.drop_column("customer", "email")
```

이제 `customer_view` 뷰와 `add_customer_sp` 함수를 다시 만들어야 합니다. 다운그레이드 기능을 포함하려면 구성 요소의 **이전** 버전을 참조해야 합니다. 앞에서 만든 `replace_view()`와 `replace_sp()` 작업은 특정한 이전 리비전을 참조할 수 있게 하여 이를 가능하게 합니다. `replaces`와 `replace_with` 인수는 `"28af9800143f.customer_view"`처럼 리비전 번호와 객체 이름을 가리키는, 점으로 구분된 문자열을 받습니다. `ReversibleOp` 클래스는 [`Operations.get_context()`](ops.md#alembic.operations.Operations.get_context "alembic.operations.Operations.get_context") 메서드를 사용하여 참조하는 버전 파일을 찾습니다:

```python
$ alembic revision -m "update views/sp"
```

마이그레이션은 다음과 같습니다:

```python
"""update views/sp

Revision ID: 199028bf9856
Revises: 191a2d20b025
Create Date: 2015-07-27 16:26:31.344504

"""

# revision identifiers, used by Alembic.
revision = '199028bf9856'
down_revision = '191a2d20b025'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa

from foo import ReplaceableObject

customer_view = ReplaceableObject(
    "customer_view",
    "SELECT name, order_count, email "
    "FROM customer WHERE order_count > 0"
)

add_customer_sp = ReplaceableObject(
    "add_customer_sp(name varchar, order_count integer, email varchar)",
    """
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count, email)
        VALUES (in_name, in_order_count, email);
    END;
    $$ LANGUAGE plpgsql;
    """
)

def upgrade():
    op.replace_view(customer_view, replaces="28af9800143f.customer_view")
    op.replace_sp(add_customer_sp, replaces="28af9800143f.add_customer_sp")

def downgrade():
    op.replace_view(customer_view, replace_with="28af9800143f.customer_view")
    op.replace_sp(add_customer_sp, replace_with="28af9800143f.add_customer_sp")
```

위에서는 `create_view()`, `create_sp()`, `drop_view()`, `drop_sp()` 메서드 대신 이제 `replace_view()`와 `replace_sp()`를 사용합니다. 앞에서 만든 교체 작업은 항상 DROP *과* CREATE를 실행합니다. head로 업그레이드하면 다음과 같습니다:

```python
$ alembic upgrade head
INFO  [alembic.runtime.migration] Context impl PostgresqlImpl.
INFO  [alembic.runtime.migration] Will assume transactional DDL.
INFO  [sqlalchemy.engine.base.Engine] BEGIN (implicit)
INFO  [sqlalchemy.engine.base.Engine] select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where pg_catalog.pg_table_is_visible(c.oid) and relname=%(name)s
INFO  [sqlalchemy.engine.base.Engine] {'name': u'alembic_version'}
INFO  [sqlalchemy.engine.base.Engine] SELECT alembic_version.version_num
FROM alembic_version
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [alembic.runtime.migration] Running upgrade 28af9800143f -> 191a2d20b025, add email col
INFO  [sqlalchemy.engine.base.Engine] ALTER TABLE customer ADD COLUMN email VARCHAR
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] UPDATE alembic_version SET version_num='191a2d20b025' WHERE alembic_version.version_num = '28af9800143f'
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [alembic.runtime.migration] Running upgrade 191a2d20b025 -> 199028bf9856, update views/sp
INFO  [sqlalchemy.engine.base.Engine] DROP VIEW customer_view
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] CREATE VIEW customer_view AS SELECT name, order_count, email FROM customer WHERE order_count > 0
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] DROP FUNCTION add_customer_sp(name varchar, order_count integer)
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] CREATE FUNCTION add_customer_sp(name varchar, order_count integer, email varchar)
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count, email)
        VALUES (in_name, in_order_count, email);
    END;
    $$ LANGUAGE plpgsql;

INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] UPDATE alembic_version SET version_num='199028bf9856' WHERE alembic_version.version_num = '191a2d20b025'
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] COMMIT
```

새 `email` 열을 추가한 뒤, 새 버전이 생성되기 전에 `customer_view`와 `add_customer_sp()`가 모두 삭제되는 것을 볼 수 있습니다. 이전 버전으로 다운그레이드하면, 이 마이그레이션의 다운그레이드 안에서 이전 버전이 다시 생성되는 것을 볼 수 있습니다:

```python
$ alembic downgrade 28af9800143
INFO  [alembic.runtime.migration] Context impl PostgresqlImpl.
INFO  [alembic.runtime.migration] Will assume transactional DDL.
INFO  [sqlalchemy.engine.base.Engine] BEGIN (implicit)
INFO  [sqlalchemy.engine.base.Engine] select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where pg_catalog.pg_table_is_visible(c.oid) and relname=%(name)s
INFO  [sqlalchemy.engine.base.Engine] {'name': u'alembic_version'}
INFO  [sqlalchemy.engine.base.Engine] SELECT alembic_version.version_num
FROM alembic_version
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [alembic.runtime.migration] Running downgrade 199028bf9856 -> 191a2d20b025, update views/sp
INFO  [sqlalchemy.engine.base.Engine] DROP VIEW customer_view
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] CREATE VIEW customer_view AS SELECT name, order_count FROM customer WHERE order_count > 0
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] DROP FUNCTION add_customer_sp(name varchar, order_count integer, email varchar)
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] CREATE FUNCTION add_customer_sp(name varchar, order_count integer)
    RETURNS integer AS $$
    BEGIN
        insert into customer (name, order_count)
        VALUES (in_name, in_order_count);
    END;
    $$ LANGUAGE plpgsql;

INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] UPDATE alembic_version SET version_num='191a2d20b025' WHERE alembic_version.version_num = '199028bf9856'
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [alembic.runtime.migration] Running downgrade 191a2d20b025 -> 28af9800143f, add email col
INFO  [sqlalchemy.engine.base.Engine] ALTER TABLE customer DROP COLUMN email
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] UPDATE alembic_version SET version_num='28af9800143f' WHERE alembic_version.version_num = '191a2d20b025'
INFO  [sqlalchemy.engine.base.Engine] {}
INFO  [sqlalchemy.engine.base.Engine] COMMIT
```

## PostgreSQL, MySQL, 기타 데이터베이스를 위한 기초적인 스키마 수준 멀티 테넌시

**멀티 테넌시**는 많은 클라이언트를 동시에 수용하는 애플리케이션을 말합니다. 데이터베이스 마이그레이션 도구의 범위에서 멀티 테넌시는 보통 여러 개의 동일한 데이터베이스를 유지하면서 각 데이터베이스를 하나의 클라이언트에 할당하는 방식을 말합니다.

Alembic은 현재 멀티 테넌트를 명시적으로 지원하지 않습니다. 보통 서로 다른 데이터베이스 URL에 대해 Alembic을 여러 번 실행하는 방식을 사용해야 합니다.

특히 PostgreSQL 데이터베이스에서 멀티 테넌시를 구현하는 일반적인 방법 중 하나는 테넌트를 **개별 PostgreSQL 스키마**에 설치하는 것입니다. 마찬가지로 MySQL/MariaDB를 사용할 때는 **개별 MySQL/MariaDB 데이터베이스**를 PostgreSQL의 “스키마”와 같은 방식으로 다룹니다.

PostgreSQL의 스키마를 사용할 때는 서로 다른 스키마를 대상으로 지정하는 데 도움을 주기 위한 특수 변수 `search_path`가 제공됩니다. MySQL이나 MariaDB 데이터베이스를 사용할 때는 SQL 수준에서 `USE` 명령이라는 비슷한 명령을 사용할 수 있습니다. 이 명령은 PostgreSQL의 `search_path` 변수와 비슷한 방식으로 사용하여 비슷한 효과를 얻을 수 있습니다.

전체적으로 이 레시피는 **특정 연결에서 SQL 명령을 통해 현재 “테넌트”를 런타임에 바꿀 수 있는 모든 데이터베이스**에서 사용할 수 있습니다.

참고

SQLAlchemy에는 공통된 `Table` 메타데이터 집합을 여러 스키마로 지정하는 [schema_translate_map](https://docs.sqlalchemy.org/core/connections.html#translation-of-schema-names)이라는 시스템이 있습니다. 이 글을 쓰는 시점에 Alembic은 이 기능을 충분히 지원하지 않습니다. 아래 레시피는 Alembic이 스키마 수준 멀티 테넌시를 더 본격적으로 지원할 때까지의 **임시방편**으로 간주해야 합니다.

아래 레시피는 유연하게 변경할 수 있습니다. 이 레시피의 주된 목적은 Alembic 프로세스가 특정 PostgreSQL 또는 MySQL/MariaDB 스키마를 가리키게 하는 방법을 보여 주는 것입니다.

1. autogenerate의 대상으로 사용하는 모델 메타데이터에는 테이블의 스키마 이름이 포함되어서는 안 됩니다. 스키마가 없거나 `None`으로 설정되어 있어야 합니다. 그렇지 않으면 Alembic autogenerate는 여전히 이 스키마를 기준으로 테이블을 비교하고 렌더링하려고 시도합니다:

   ```python
   class A(Base):
       __tablename__ = 'a'

       id = Column(Integer, primary_key=True)
       data = Column(UnicodeText())
       foo = Column(Integer)

       __table_args__ = {
           "schema": None
       }
   ```
2. [`EnvironmentContext.configure.include_schemas`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure") 플래그도 False이거나 포함되지 않아야 합니다.
3. “테넌트”는 “-x” 플래그를 사용하여 Alembic에 전달하는 스키마 이름입니다. `env.py`에서 다음과 같이 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")를 사용하면 `-xtenant=some_schema`를 지원할 수 있습니다:

   ```python
   from sqlalchemy import text

   def run_migrations_online():
       connectable = engine_from_config(
           config.get_section(config.config_ini_section),
           prefix="sqlalchemy.",
           poolclass=pool.NullPool,
       )

       current_tenant = context.get_x_argument(as_dictionary=True).get("tenant")
       with connectable.connect() as connection:

           if connection.dialect.name == "postgresql":
               # set search path on the connection, which ensures that
               # PostgreSQL will emit all CREATE / ALTER / DROP statements
               # in terms of this schema by default

               connection.execute(text('set search_path to "%s"' % current_tenant))
               # in SQLAlchemy v2+ the search path change needs to be committed
               connection.commit()
           elif connection.dialect.name in ("mysql", "mariadb"):
               # set "USE" on the connection, which ensures that
               # MySQL/MariaDB will emit all CREATE / ALTER / DROP statements
               # in terms of this schema by default

               connection.execute(text('USE %s' % current_tenant))

           # make use of non-supported SQLAlchemy attribute to ensure
           # the dialect reflects tables in terms of the current tenant name
           connection.dialect.default_schema_name = current_tenant

           context.configure(
               connection=connection,
               target_metadata=target_metadata,
           )

           with context.begin_transaction():
               context.run_migrations()
   ```

   현재 테넌트는 연결에서 PostgreSQL `search_path` 변수나 MySQL/MariaDB `USE` 문을 사용하여 설정합니다. 위에서는 현재로서는 **지원되지 않는 SQLAlchemy 우회 방법**, 즉 SQLAlchemy 방언의 기본 스키마 이름을 대상 스키마로 하드코딩하는 방법을 사용해야 한다는 점에 유의하세요.

   또한 위의 변경은 **명시적으로 되돌리지 않는 한 연결에 영구적으로 남는다**는 점도 중요합니다. 위에서 alembic 애플리케이션이 그대로 종료된다면 문제가 없습니다. 하지만 애플리케이션이 위 연결을 다른 용도로 계속 사용하려 한다면, 이 변수를 기본값으로 되돌려야 할 수 있습니다. PostgreSQL에서는 보통 “public”이라는 이름이지만 설정에 따라 다를 수 있고, MySQL/MariaDB에서는 보통 데이터베이스 URL의 “데이터베이스” 부분입니다.
4. 이제 Alembic 작업은 명령줄에서 전달한 스키마를 기준으로 진행됩니다. 기록되는 모든 SQL에는 스키마가 표시되지 않지만, `default_schema_name` 어트리뷰트를 사용하는 리플렉션 작업은 예외입니다:

   ```python
   []$ alembic -x tenant=some_schema revision -m "rev1" --autogenerate
   ```
5. 모든 스키마를 동기화된 상태로 유지해야 하므로, autogenerate는 **하나의** 스키마에 대해서만 실행하여 새 Alembic 마이그레이션 파일을 생성해야 합니다. 그런 다음 자동 생성된 마이그레이션 작업을 **모든** 스키마에 대해 실행합니다.

## Autogenerate로 빈 마이그레이션을 생성하지 않기

스키마의 변경이 감지되지 않으면 `alembic revision --autogenerate` 명령이 리비전 파일을 실제로 생성하지 않게 해 달라는 요청이 많습니다. [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 훅을 사용하면 간단합니다. [`MigrationContext.configure()`](api/runtime.md#alembic.runtime.migration.MigrationContext.configure "alembic.runtime.migration.MigrationContext.configure")에 `process_revision_directives` 훅을 두어, 작업이 비어 있으면 단일 [`MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 지시자를 제거합니다:

```python
# for typing purposes
from collections.abc import Iterable
from alembic.environment import MigrationContext

# this typing-only import requires alembic 1.12.1 or above
from alembic.operations import MigrationScript

def run_migrations_online():

    # ...

    def process_revision_directives(
        context: MigrationContext,
        revision: str | Iterable[str | None] | Iterable[str],
        directives: list[MigrationScript],
    ):
        assert config.cmd_opts is not None
        if getattr(config.cmd_opts, 'autogenerate', False):
            script = directives[0]
            assert script.upgrade_ops is not None
            if script.upgrade_ops.is_empty():
                directives[:] = []

    # connectable = ...

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            process_revision_directives=process_revision_directives
        )

        with context.begin_transaction():
            context.run_migrations()
```

## 테이블도 함께 삭제할 때 DROP INDEX를 내보내지 않기

MySQL은 외래 키 제약 조건도 있는 열에 대한 인덱스를 삭제할 때 오류를 낼 수 있습니다. 어차피 테이블을 삭제할 것이라면 DROP INDEX는 필요하지 않습니다. 이 레시피는 autogenerate 지시자 집합을 처리하여, 삭제될 테이블에 대한 모든 [`DropIndexOp`](api/operations.md#alembic.operations.ops.DropIndexOp "alembic.operations.ops.DropIndexOp") 지시자를 제거합니다:

```python
def run_migrations_online():

    # ...

    from alembic.operations import ops

    def process_revision_directives(context, revision, directives):
        script = directives[0]

        # process both "def upgrade()", "def downgrade()"
        for directive in (script.upgrade_ops, script.downgrade_ops):

            # make a set of tables that are being dropped within
            # the migration function
            tables_dropped = set()
            for op in directive.ops:
                if isinstance(op, ops.DropTableOp):
                    tables_dropped.add((op.table_name, op.schema))

            # now rewrite the list of "ops" such that DropIndexOp
            # is removed for those tables.   Needs a recursive function.
            directive.ops = list(
                _filter_drop_indexes(directive.ops, tables_dropped)
            )

    def _filter_drop_indexes(directives, tables_dropped):
        # given a set of (tablename, schemaname) to be dropped, filter
        # out DropIndexOp from the list of directives and yield the result.

        for directive in directives:
            # ModifyTableOps is a container of ALTER TABLE types of
            # commands.  process those in place recursively.
            if isinstance(directive, ops.ModifyTableOps) and \
                    (directive.table_name, directive.schema) in tables_dropped:
                directive.ops = list(
                    _filter_drop_indexes(directive.ops, tables_dropped)
                )

                # if we emptied out the directives, then skip the
                # container altogether.
                if not directive.ops:
                    continue
            elif isinstance(directive, ops.DropIndexOp) and \
                    (directive.table_name, directive.schema) in tables_dropped:
                # we found a target DropIndexOp.   keep looping
                continue

            # otherwise if not filtered, yield out the directive
            yield directive

    # connectable = ...

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            process_revision_directives=process_revision_directives
        )

        with context.begin_transaction():
            context.run_migrations()
```

외래 키와 인덱스가 있는 두 테이블을 삭제할 때 autogenerate는 이전에는 다음과 같이 생성했습니다:

```python
def downgrade():
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_index(op.f('ix_b_aid'), table_name='b')
    op.drop_table('b')
    op.drop_table('a')
    # ### end Alembic commands ###
```

위의 재작성기를 사용하면 다음과 같이 생성합니다:

```python
def downgrade():
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_table('b')
    op.drop_table('a')
    # ### end Alembic commands ###
```

## Autogenerate로 DROP TABLE 지시자를 생성하지 않기

애플리케이션의 자동 생성 메타데이터 밖에 기존 테이블이 있는 데이터베이스에 대해 autogenerate를 실행할 때는, autogenerate가 그 기존 테이블을 삭제 대상으로 간주하지 않게 하고 싶을 수 있습니다. 이렇게 하면 autogenerate가 로컬 메타데이터에서 제거된 테이블도 감지하지 못하지만, 이는 작은 단점일 뿐입니다.

가장 직접적인 방법은 [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 훅을 사용하는 것입니다. 고정된 테이블 이름 “화이트리스트”를 하드코딩할 필요가 없습니다. 훅에 주어지는 인수에는 특정 테이블 이름이 자동 생성되는 로컬 `MetaData`에 속하지 않는지 판단하기에 충분한 정보가 있습니다. 먼저 객체의 타입이 `"table"`인지 확인하고, 다음으로 이 테이블 이름이 `MetaData`가 아니라 로컬 데이터베이스 연결에서 왔음을 나타내는 `reflected`가 `True`인지 확인한 다음, 마지막으로 autogenerate가 이 `Table`을 로컬 `MetaData` 컬렉션의 어떤 `Table`과도 비교하고 있지 않음을 나타내는 `compare_to`가 `None`인지 확인합니다:

```python
# in env.py

def include_object(object, name, type_, reflected, compare_to):
    if type_ == "table" and reflected and compare_to is None:
        return False
    else:
        return True

context.configure(
    # ...
    include_object = include_object
)
```

## CREATE TABLE 안의 테이블 열에 사용자 지정 정렬 적용하기

이 예는 [Rewriter를 사용한 세밀한 Autogenerate 생성](api/autogenerate.md#autogen-rewriter)에서 소개한 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체의 사용법을 보여 줍니다. 재작성기는 개별 [`ops.MigrateOperation`](api/operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 객체에 접근할 수 있게 해 주지만, 구조적 제한을 우회하기 위해 특별한 기법이 필요할 때가 있습니다.

그중 하나는 [`ops.CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 지시자 안에서 테이블 열의 순서를 다시 정하려는 경우입니다. autogenerate가 생성한 이 지시자는 실제로 정보의 출처로 원래의 `Table` 객체를 유지하므로, `ops.CreateTableOp.columns` 컬렉션의 순서를 바꾸려고 해도 대개 아무 효과가 없습니다. 대신 새로운 순서로 새 [`ops.CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 객체를 만들 수 있습니다. 그런데 두 번째 문제는 그 안의 `Column` 객체가 이미 자동 생성되는 모델의 `Table`에 연결되어 있어 새 `Table`에 직접 다시 할당할 수 없다는 것입니다. 이를 우회하려면 `Column.copy()` 같은 메서드를 사용하여 모든 열과 제약 조건을 복사할 수 있습니다.

아래에서는 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 사용하여 새 [`ops.CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 지시자를 만들고, 각 열이나 제약 조건 객체를 복사하면서 새로운 정렬 방식을 적용하여 `Column` 객체를 한쪽에서 다른 쪽으로 복사합니다:

```python
# in env.py

from alembic.operations import ops
from alembic.autogenerate import rewriter

writer = rewriter.Rewriter()

@writer.rewrites(ops.CreateTableOp)
def order_columns(context, revision, op):

    special_names = {"id": -100, "created_at": 1001, "updated_at": 1002}

    cols_by_key = [
        (
            special_names.get(col.key, index)
            if isinstance(col, Column)
            else 2000,
            col,
        )
        for index, col in enumerate(op.columns)
    ]

    columns = [
        col for idx, col in sorted(cols_by_key, key=lambda entry: entry[0])
    ]
    return ops.CreateTableOp(
        op.table_name, columns, schema=op.schema, **op.kw)

# ...

context.configure(
    # ...
    process_revision_directives=writer
)
```

위에서 `writer`를 다음과 같은 테이블에 적용하면:

```python
Table(
    "my_table",
    m,
    Column("data", String(50)),
    Column("created_at", DateTime),
    Column("id", Integer, primary_key=True),
    Column("updated_at", DateTime),
    UniqueConstraint("data", name="uq_data")
)
```

자동 생성된 파일에 다음과 같이 렌더링됩니다:

```python
def upgrade():
    # ### commands auto generated by Alembic - please adjust! ###
    op.create_table(
        "my_table",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("data", sa.String(length=50), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("data", name="uq_data"),
    )
    # ### end Alembic commands ###
```

## CREATE/DROP 작업에 IF [NOT] EXISTS 추가하기

때로는 프로덕션 배포 중에 CREATE/DROP 작업이 너무 오래 걸려서, 이를 오프라인으로 적용하면서도 alembic 마이그레이션을 맞춰 두거나 테스트 환경에 사용할 수 있게 하는 편이 나을 때가 있습니다.

재작성기를 사용하면 가능합니다:

```python
from alembic.operations import ops
from alembic.autogenerate import rewriter

writer = rewriter.Rewriter()

@writer.rewrites(ops.CreateTableOp)
@writer.rewrites(ops.CreateIndexOp)
def add_if_not_exists(context, revision, op):
    op.if_not_exists = True
    return op

@writer.rewrites(ops.DropTableOp)
@writer.rewrites(ops.DropIndexOp)
def add_if_exists(context, revision, op):
    op.if_exists = True
    return op
```

postgresql/mariadb에서는 ADD/DROP COLUMN에 대해서도 같은 작업이 가능합니다:

```python
@writer.rewrites(ops.AddColumnOp)
def add_column_if_not_exists(context, revision, op):
    op.if_not_exists = True
    return op

@writer.rewrites(ops.DropColumnOp)
def drop_column_if_not_exists(context, revision, op):
    op.if_exists = True
    return op
```

## 뷰에 대해 CREATE TABLE 문을 내보내지 않기

일반적인 SQLAlchemy 기법으로 쿼리할 수 있도록 뷰에 대해 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 인스턴스를 만드는 것이 편리할 때가 있습니다. 안타깝게도 이렇게 하면 Alembic이 이를 생성해야 할 테이블로 취급하여 불필요한 `create_table()` 작업을 생성합니다. 이러한 Table에 플래그를 지정하고 [`include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 훅으로 제외하면 쉽게 해결할 수 있습니다:

```python
my_view = Table('my_view', metadata, autoload=True, info=dict(is_view=True))    # Flag this as a view
```

또는 선언적 테이블을 사용한다면 다음과 같이 합니다:

```python
class MyView(Base):
    __tablename__ = 'my_view'
    __table_args__ = {'info': {'is_view': True}} # Flag this as a view
```

그런 다음 `include_object`를 다음과 같이 정의합니다:

```python
def include_object(object, name, type_, reflected, compare_to):
    """
    Exclude views from Alembic's consideration.
    """

    return not object.info.get('is_view', False)
```

마지막으로 `env.py`에서 `include_object`를 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 키워드 인수로 전달합니다.

## 하나의 .ini 파일에서 여러 Alembic 환경 실행하기

Alembic에 [여러 Base 다루기](branches.md#multiple-bases)에서 설명한 “여러 base” 기능이 생기기 훨씬 전부터, 프로젝트에서는 단일 프로젝트에 둘 이상의 Alembic 버전 이력을 유지해야 할 필요가 있었습니다. 이 버전 이력들은 서로 완전히 독립적이며, 여러 데이터베이스, 스키마 또는 네임스페이스에 걸쳐 각각 자체 alembic_version 테이블을 참조합니다. 이를 지원하기 위해 간단한 방법으로 명령줄의 `--name` 플래그가 추가되었습니다. 이 플래그를 사용하면 `alembic.ini` 파일 안에 이름 있는 섹션을 둘 수 있습니다(단, `[tool.alembic]` 섹션만 사용하는 `pyproject.toml` 설정에는 **적용되지 않습니다**).

먼저 다음과 같은 형식의 alembic.ini 파일을 만듭니다:

```python
[DEFAULT]
# all defaults shared between environments go here

sqlalchemy.url = postgresql://scott:tiger@hostname/mydatabase

[schema1]
# path to env.py and migration scripts for schema1
script_location = myproject/revisions/schema1

[schema2]
# path to env.py and migration scripts for schema2
script_location = myproject/revisions/schema2

[schema3]
# path to env.py and migration scripts for schema3
script_location = myproject/revisions/db2

# this schema uses a different database URL as well
sqlalchemy.url = postgresql://scott:tiger@hostname/myotherdatabase
```

위에서 `[DEFAULT]` 섹션에 기본 데이터베이스 URL을 설정했습니다. 그런 다음 프로젝트의 서로 다른 리비전 계통에 해당하는 세 개의 섹션을 만들었습니다. 각 디렉터리에는 자체 `env.py`와 버전 파일 집합이 있습니다. 이제 `alembic` 명령을 실행할 때 사용할 설정의 이름을 지정하기만 하면 됩니다:

```python
alembic --name schema2 revision -m "new rev for schema 2" --autogenerate
```

위에서 `alembic` 명령은 `[DEFAULT]` 섹션의 기본값으로 채워진 `[schema2]`의 설정을 사용합니다.

위 방법은 Alembic 명령줄에 대한 사용자 지정 프런트엔드를 만들어 자동화할 수도 있습니다.

## 특정 데이터베이스 테이블을 생성하는 Python 코드 출력하기

이미 데이터베이스가 있고, 마이그레이션 파일에 들어갈 `op.create_table()`과 다른 지시자를 생성하고 싶다고 합시다. 이 코드 생성을 어떻게 자동화할 수 있을까요? 데이터베이스 스키마가 다음과 같다고 합시다(MySQL로 가정):

```python
CREATE TABLE IF NOT EXISTS `users` (
    `id` int(11) NOT NULL,
    KEY `id` (`id`)
);

CREATE TABLE IF NOT EXISTS `user_properties` (
  `users_id` int(11) NOT NULL,
  `property_name` varchar(255) NOT NULL,
  `property_value` mediumtext NOT NULL,
  UNIQUE KEY `property_name_users_id` (`property_name`,`users_id`),
  KEY `users_id` (`users_id`),
  CONSTRAINT `user_properties_ibfk_1` FOREIGN KEY (`users_id`)
  REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
```

[`ops.UpgradeOps`](api/operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps"), [`ops.CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp"), [`ops.CreateIndexOp`](api/operations.md#alembic.operations.ops.CreateIndexOp "alembic.operations.ops.CreateIndexOp")를 사용하고 SQLAlchemy 리플렉션에서 얻은 `Table` 객체를 이용하여 마이그레이션 파일 구조를 만듭니다. 이 구조를 [`autogenerate.render_python_code()`](api/autogenerate.md#alembic.autogenerate.render_python_code "alembic.autogenerate.render_python_code")에 전달하여 마이그레이션 파일의 Python 코드를 만듭니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import MetaData, Table
from alembic import autogenerate
from alembic.operations import ops

e = create_engine("mysql://scott:tiger@localhost/test")

with e.connect() as conn:
    m = MetaData()
    user_table = Table('users', m, autoload_with=conn)
    user_property_table = Table('user_properties', m, autoload_with=conn)

print(autogenerate.render_python_code(
    ops.UpgradeOps(
        ops=[
            ops.CreateTableOp.from_table(table) for table in m.tables.values()
        ] + [
            ops.CreateIndexOp.from_index(idx) for table in m.tables.values()
            for idx in table.indexes
        ]
    ))
)
```

출력은 다음과 같습니다:

```python
# ### commands auto generated by Alembic - please adjust! ###
op.create_table('users',
sa.Column('id', mysql.INTEGER(display_width=11), autoincrement=False, nullable=False),
mysql_default_charset='latin1',
mysql_engine='InnoDB'
)
op.create_table('user_properties',
sa.Column('users_id', mysql.INTEGER(display_width=11), autoincrement=False, nullable=False),
sa.Column('property_name', mysql.VARCHAR(length=255), nullable=False),
sa.Column('property_value', mysql.MEDIUMTEXT(), nullable=False),
sa.ForeignKeyConstraint(['users_id'], ['users.id'], name='user_properties_ibfk_1', ondelete='CASCADE'),
mysql_comment='user properties',
mysql_default_charset='utf8',
mysql_engine='InnoDB'
)
op.create_index('id', 'users', ['id'], unique=False)
op.create_index('users_id', 'user_properties', ['users_id'], unique=False)
op.create_index('property_name_users_id', 'user_properties', ['property_name', 'users_id'], unique=True)
# ### end Alembic commands ###
```

## Alembic Operation 객체를 직접 실행하기(autogenerate에서처럼)

[`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체에는 특정 작업 객체를 일반적인 방식으로 호출하는 [`Operations.invoke()`](ops.md#alembic.operations.Operations.invoke "alembic.operations.Operations.invoke") 메서드가 있습니다. 따라서 [`autogenerate.produce_migrations()`](api/autogenerate.md#alembic.autogenerate.produce_migrations "alembic.autogenerate.produce_migrations") 함수로 autogenerate 비교를 실행하고, 변경 사항을 나타내는 [`ops.MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 받은 다음, 약간의 내부 정보를 이용해 이를 직접 호출할 수 있습니다.

[`ops.MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 순회하는 방법은 다음과 같습니다:

```python
use_batch = engine.name == "sqlite"

stack = [migrations.upgrade_ops]
while stack:
    elem = stack.pop(0)

    if use_batch and isinstance(elem, ModifyTableOps):
        with operations.batch_alter_table(
            elem.table_name, schema=elem.schema
        ) as batch_ops:
            for table_elem in elem.ops:
                batch_ops.invoke(table_elem)

    elif hasattr(elem, "ops"):
        stack.extend(elem.ops)
    else:
        operations.invoke(elem)
```

위에서는 `.ops` 어트리뷰트를 찾아 작업 컬렉션이 있는 요소를 감지합니다. [`ModifyTableOps`](api/operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps")인지 확인하면, 배치 컨텍스트를 지원하는 경우 이를 사용할 수 있습니다.

전체 예는 다음과 같습니다. 여기의 전반적인 설정은 [`autogenerate.compare_metadata()`](api/autogenerate.md#alembic.autogenerate.compare_metadata "alembic.autogenerate.compare_metadata")의 예에서 복사한 것입니다:

```python
from sqlalchemy import Column
from sqlalchemy import create_engine
from sqlalchemy import Integer
from sqlalchemy import MetaData
from sqlalchemy import String
from sqlalchemy import Table

from alembic.autogenerate import produce_migrations
from alembic.migration import MigrationContext
from alembic.operations import Operations
from alembic.operations.ops import ModifyTableOps

engine = create_engine("sqlite://", echo=True)

with engine.connect() as conn:
    conn.execute(
        """
        create table foo (
            id integer not null primary key,
            old_data varchar(50),
            x integer
        )"""
    )

    conn.execute(
        """
        create table bar (
            data varchar(50)
        )"""
    )

metadata = MetaData()
Table(
    "foo",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", Integer),
    Column("x", Integer, nullable=False),
)
Table("bat", metadata, Column("info", String(100)))

mc = MigrationContext.configure(engine.connect())

migrations = produce_migrations(mc, metadata)

operations = Operations(mc)

use_batch = engine.name == "sqlite"

stack = [migrations.upgrade_ops]
while stack:
    elem = stack.pop(0)

    if use_batch and isinstance(elem, ModifyTableOps):
        with operations.batch_alter_table(
            elem.table_name, schema=elem.schema
        ) as batch_ops:
            for table_elem in elem.ops:
                batch_ops.invoke(table_elem)

    elif hasattr(elem, "ops"):
        stack.extend(elem.ops)
    else:
        operations.invoke(elem)
```

## 현재 데이터베이스 리비전이 head인지 확인하기

버전 1.17.1에서 변경: 이 레시피는 이제 `alembic current` 명령의 일부로, [`command.current.check_heads`](api/commands.md#alembic.command.current.params.check_heads "alembic.command.current") 매개변수를 사용하며 명령줄에서는 `--check-heads`로 사용할 수 있습니다.

```python
alembic current --check-heads

INFO  [alembic.runtime.migration] Context impl SQLiteImpl.
INFO  [alembic.runtime.migration] Will assume non-transactional DDL.
ERROR [alembic.util.messaging] Database is not on all head revisions
FAILED: Database is not on all head revisions
```

Alembic 마이그레이션 적용 측면에서 데이터베이스 스키마가 최신 상태인지 판단하는 레시피입니다. 테스트나 설치 모음에서 대상 데이터베이스가 최신 상태인지 판단하는 데 유용할 수 있습니다. [`MigrationContext.get_current_heads()`](api/runtime.md#alembic.runtime.migration.MigrationContext.get_current_heads "alembic.runtime.migration.MigrationContext.get_current_heads")와 [`ScriptDirectory.get_heads()`](api/script.md#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads") 메서드를 사용하므로 브랜치가 있는 리비전 트리도 수용합니다:

```python
from alembic import config, script
from alembic.runtime import migration
from sqlalchemy import engine

def check_current_head(alembic_cfg, connectable):
    # type: (config.Config, engine.Engine) -> bool
    directory = script.ScriptDirectory.from_config(alembic_cfg)
    with connectable.begin() as connection:
        context = migration.MigrationContext.configure(connection)
        return set(context.get_current_heads()) == set(directory.get_heads())

e = engine.create_engine("mysql://scott:tiger@localhost/test", echo=True)
cfg = config.Config("alembic.ini")
print(check_current_head(cfg, e))
```

더 보기

[`MigrationContext.get_current_heads()`](api/runtime.md#alembic.runtime.migration.MigrationContext.get_current_heads "alembic.runtime.migration.MigrationContext.get_current_heads")

[`ScriptDirectory.get_heads()`](api/script.md#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")

## Alembic에서 Asyncio 사용하기

SQLAlchemy 버전 1.4는 asyncio에 대한 실험적 지원을 도입하여, 비동기 애플리케이션에서 대부분의 인터페이스를 사용할 수 있게 했습니다. Alembic은 현재 비동기 API를 직접 제공하지 않지만, SQLAlchemy 비동기 엔진을 사용하여 마이그레이션과 autogenerate를 실행할 수 있습니다.

새로 설정할 때는 “async” 또는 “pyproject_async” 템플릿을 사용하여 asyncpg 같은 비동기 DBAPI와 함께 사용할 수 있는 환경을 부트스트랩할 수 있습니다. 다음 명령을 실행합니다:

```python
alembic init -t async <script_directory_here>
```

기존 설정은 Alembic이 작업을 시작할 때 사용하는 `env.py` 파일을 수정하여 비동기 DBAPI를 사용하도록 업데이트할 수 있습니다. 구체적으로 `run_migrations_online`만 아래 예와 비슷하게 수정하면 됩니다:

```python
import asyncio

from sqlalchemy.ext.asyncio import async_engine_from_config

# ... no change required to the rest of the code

def do_run_migrations(connection):
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()

async def run_async_migrations():
    """In this scenario we need to create an Engine
    and associate a connection with the context.

    """

    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()

def run_migrations_online():
    """Run migrations in 'online' mode."""

    asyncio.run(run_async_migrations())
```

비동기 애플리케이션은 SQLAlchemy의 `run_sync` 메서드를 사용하여 alembic의 비동기가 아닌 API를 비동기 소비자에 맞춤으로써 Alembic API와 직접 상호 작용할 수도 있습니다.

### Asyncio로 프로그래밍 방식 API 사용하기(연결 공유)

[하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기](#connection-sharing)과 [Alembic에서 Asyncio 사용하기](#asyncio-recipe)의 예를 결합하여, 위의 `env.py`를 다음과 같이 수정하면 동작합니다:

```python
def run_migrations_online():
    """Run migrations in 'online' mode.

    """

    connectable = config.attributes.get("connection", None)

    if connectable is None:
        asyncio.run(run_async_migrations())
    else:
        do_run_migrations(connectable)
```

위에서 `alembic.ini`에 asyncio 데이터베이스 URL을 사용하면 명령줄에서 `alembic upgrade` 같은 명령을 실행할 수 있습니다. 프로그래밍 방식으로는 같은 `env.py` 파일을 다음과 같이 asyncio로 호출할 수 있습니다:

```python
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine

from alembic import command, config

def run_upgrade(connection, cfg):
    cfg.attributes["connection"] = connection
    command.upgrade(cfg, "head")

async def run_async_upgrade():
    async_engine = create_async_engine("sqlite+aiosqlite://", echo=True)
    async with async_engine.begin() as conn:
        await conn.run_sync(run_upgrade, config.Config("alembic.ini"))

asyncio.run(run_async_upgrade())
```

## 데이터 마이그레이션 - 일반적인 기법

Alembic 마이그레이션은 스키마 마이그레이션을 위해 설계되었습니다. 데이터 마이그레이션의 성격은 본질적으로 다르며, 일반적으로 Alembic의 스키마 버전 관리 모델과 통합되는 데이터 마이그레이션을 작성하는 것은 사실 권장하지 않습니다. 예를 들어 다운그레이드는 데이터 삭제가 필요할 수 있고, 삭제할 데이터를 감지하는 것조차 불가능할 수 있어 처리하기 어렵습니다.

경고

해결책은 개별 애플리케이션과 마이그레이션마다 구체적으로 설계해야 합니다. 일반적인 규칙은 없으며, 다음 내용은 경험에 기반한 권장 사항일 뿐입니다.

데이터 마이그레이션에는 세 가지 기본적인 접근 방식이 있습니다.

### 소량의 데이터

소량의 데이터 마이그레이션은 쉽게 수행할 수 있으며, 특히 새 테이블에 초기 데이터를 넣는 경우가 그렇습니다. 이는 [`Operations.bulk_insert()`](ops.md#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert")로 처리할 수 있습니다.

### 별도의 마이그레이션 스크립트

한 가지 가능한 방법은 alembic 마이그레이션과 완전히 별개인 스크립트입니다. 그러면 전체 마이그레이션은 다음 단계로 처리됩니다.

1. 초기 alembic 마이그레이션(새 열 등)을 실행합니다.
2. 별도의 데이터 마이그레이션 스크립트를 실행합니다.
3. 최종 alembic 마이그레이션(데이터베이스 제약 조건, 열 삭제 등)을 실행합니다.

데이터 마이그레이션 스크립트에는 데이터베이스의 중간 상태를 처리하기 위한 별도의 ORM 모델이 필요할 수도 있습니다.

### 온라인 마이그레이션

애플리케이션이 두 버전을 모두 담은 스키마를 유지합니다. 쓰기는 양쪽 모두에 수행하고, 백그라운드 스크립트가 나머지 데이터를 모두 옮깁니다. 중간 상태를 처리하기 위한 사용자 지정 애플리케이션 로직이 필요하므로 이 기법은 매우 어렵고 시간이 많이 듭니다.

## `CommandLine`을 사용자 지정 명령으로 확장하기

버전 1.15.3에 추가.

Alembic에는 원래의 `alembic` CLI를 추가 명령으로 투명하게 확장할 수 있는 플러그인 시스템이 없지만, 직접 [`CommandLine`](api/config.md#alembic.config.CommandLine "alembic.config.CommandLine")의 인스턴스를 만들고 [`CommandLine.register_command()`](api/config.md#alembic.config.CommandLine.register_command "alembic.config.CommandLine.register_command")로 확장할 수 있습니다.

```python
# myalembic.py

from alembic.config import CommandLine, Config

def frobnicate(config: Config, revision: str) -> None:
    """Frobnicates according to the frobnication specification.

    :param config: a :class:`.Config` instance
    :param revision: the revision to frobnicate
    """

    config.print_stdout(f"Revision {revision} successfully frobnicated.")

def main():
    cli = CommandLine()
    cli.register_command(frobnicate)
    cli.main()

if __name__ == "__main__":
    main()
```

이름이 있는 함수는 첫 번째 인수로 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config") 객체를 받기만 하면 명령으로 등록할 수 있습니다. CLI의 도움말 출력에 표시되므로 독스트링도 작성하는 것이 좋습니다.

```python
$ python -m myalembic -h
...
positional arguments:
  {branches,check,current,downgrade,edit,ensure_version,heads,history,init,list_templates,merge,revision,show,stamp,upgrade,frobnicate}
    ...
    frobnicate          Frobnicates according to the frobnication specification.

$ python -m myalembic frobnicate -h
usage: myalembic.py frobnicate [-h] revision

positional arguments:
revision    revision identifier

optional arguments:
-h, --help  show this help message and exit

$ python -m myalembic frobnicate 42
Revision 42 successfully frobnicated.
```
