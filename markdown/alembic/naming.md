<!-- 원문: https://alembic.sqlalchemy.org/en/latest/naming.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 제약 조건에 이름을 지정하는 것의 중요성

언급할 만한 중요한 주제는 제약 조건의 이름 규칙입니다. 지금까지 테이블과 열을 추가하는 방법을 이야기했고, 외래 키나 고유 제약 조건 같은 제약 조건을 추가하거나 삭제하는 작업처럼 [작업 레퍼런스](ops.md#ops)에 나열된 많은 다른 작업도 언급했습니다. 마이그레이션 스크립트에서는 이러한 제약 조건을 이름으로 참조하는데, 이 이름은 기본적으로 대부분 제약 조건이 생성될 때 사용 중인 관계형 데이터베이스가 생성합니다. 예를 들어 Postgresql에서 다음과 같은 두 CREATE TABLE 문을 실행했다고 합시다:

```python
test=> CREATE TABLE user_account (id INTEGER PRIMARY KEY);
CREATE TABLE
test=> CREATE TABLE user_order (
test(>   id INTEGER PRIMARY KEY,
test(>   user_account_id INTEGER REFERENCES user_account(id));
CREATE TABLE
```

방금 `user_order.user_account_id` 열에 적용한 REFERENCES를 DROP하고 싶다면 어떻게 해야 할까요? 프롬프트에서는 `ALTER TABLE <tablename> DROP CONSTRAINT <constraint_name>`을 사용하고, Alembic을 사용한다면 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint")를 사용할 것입니다. 하지만 두 기능 모두 이름이 필요합니다. 이 제약 조건의 이름은 무엇일까요?

이름은 있으며, 이 경우 Postgresql 카탈로그 테이블을 살펴보면 알아낼 수 있습니다:

```python
test=> SELECT r.conname FROM
test->  pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
test->  JOIN pg_catalog.pg_constraint r  ON c.oid = r.conrelid
test->  WHERE c.relname='user_order' AND r.contype = 'f'
test-> ;
             conname
---------------------------------
 user_order_user_account_id_fkey
(1 row)
```

위의 이름은 Alembic이나 SQLAlchemy가 만든 것이 아닙니다. `user_order_user_account_id_fkey`는 이름이 지정되지 않은 제약 조건에 이름을 붙이기 위해 Postgresql이 내부적으로 사용하는 이름 규칙입니다.

이 규칙은 그다지 복잡해 보이지 않으므로, 규칙에 대한 지식을 이용해 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") 호출에 사용할 이름을 알아내고 싶을 수 있습니다. 하지만 그것이 좋은 생각일까요? 예를 들어 코드가 Oracle에서도 실행되어야 한다면 어떨까요? 물론 Oracle도 똑같은 규칙을 사용하겠지요? 아니면 비슷한 것이라도요. 확인해 봅시다:

```python
Oracle Database 10g Express Edition Release 10.2.0.1.0 - Production

SQL> CREATE TABLE user_account (id INTEGER PRIMARY KEY);

Table created.

SQL> CREATE TABLE user_order (
  2     id INTEGER PRIMARY KEY,
  3     user_account_id INTEGER REFERENCES user_account(id));

Table created.

SQL> SELECT constraint_name FROM all_constraints WHERE
  2     table_name='USER_ORDER' AND constraint_type in ('R');

CONSTRAINT_NAME
-----------------------------------------------------
SYS_C0029334
```

아, 이건….. 훨씬 더 나쁩니다. Oracle의 이름은 전혀 예측할 수 없는 영숫자 코드이므로, 이 이름을 모두 찾아봐야 해서 마이그레이션 작성이 상당히 번거로워집니다.

이름을 찾아봐야 하는 문제의 해결책은 직접 이름을 짓는 것입니다. 수동으로 하기에는 쉽지만 번거로운 일입니다. 예를 들어 외래 키 제약 조건에 이름을 사용하도록 하면서 SQLAlchemy로 모델을 만들면 다음과 같습니다:

```python
from sqlalchemy import MetaData, Table, Column, Integer, ForeignKey

meta = MetaData()

user_account = Table('user_account', meta,
                  Column('id', Integer, primary_key=True)
              )

user_order = Table('user_order', meta,
                  Column('id', Integer, primary_key=True),
                  Column('user_order_id', Integer,
                    ForeignKey('user_account.id', name='fk_user_order_id'))
              )
```

충분히 간단하지만 단점이 있습니다. 첫째는 번거롭다는 것입니다. 모든 [`ForeignKey`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKey "(SQLAlchemy v2.1에서)") 객체에 이름을 사용해야 한다는 것을 기억해야 하고, 모든 [`UniqueConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.UniqueConstraint "(SQLAlchemy v2.1에서)"), [`CheckConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.CheckConstraint "(SQLAlchemy v2.1에서)"), [`Index`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Index "(SQLAlchemy v2.1에서)")는 물론, 이것들도 변경할 수 있게 하려면 아마 [`PrimaryKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.PrimaryKeyConstraint "(SQLAlchemy v2.1에서)")까지 그렇게 해야 합니다. 게다가 모든 이름이 전역적으로 고유해야 합니다. 그 모든 노력을 기울이더라도, 이름 규칙을 염두에 두고 있다면 매번 수동으로 하다가 틀리기 쉽습니다.

더 나쁜 점은, 제약 조건(과 인덱스)의 이름을 수동으로 지정하면 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")의 `.unique=True`나 `.index=True` 플래그 같은 편의 기능을 더 이상 사용할 수 없어 더욱 번거로워진다는 것입니다:

```python
user_account = Table('user_account', meta,
                  Column('id', Integer, primary_key=True),
                  Column('name', String(50), unique=True)
              )
```

위에서 `unique=True` 플래그는 [`UniqueConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.UniqueConstraint "(SQLAlchemy v2.1에서)")를 만들지만, 역시 이름이 없습니다. 이름을 수동으로 지정하려면 `unique=True` 사용을 포기하고 전체 제약 조건을 직접 입력해야 합니다:

```python
user_account = Table('user_account', meta,
                  Column('id', Integer, primary_key=True),
                  Column('name', String(50)),
                  UniqueConstraint('name', name='uq_user_account_name')
              )
```

이 모든 이름 짓기 작업의 해결책은 **자동화된 이름 규칙**을 사용하는 것입니다. SQLAlchemy는 몇 년 동안 이름 규칙을 만들기 위해 DDL 이벤트를 사용하도록 권장해 왔습니다. 특히 [`after_parent_attach()`](https://docs.sqlalchemy.org/en/21/core/events/#sqlalchemy.events.DDLEvents.after_parent_attach "(SQLAlchemy v2.1에서)") 이벤트는 [`Constraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Constraint "(SQLAlchemy v2.1에서)")와 [`Index`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Index "(SQLAlchemy v2.1에서)") 객체가 부모 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체와 연결되는 시점을 가로채어, 테이블과 관련 열의 이름을 이용해 제약 조건에 `.name`을 할당하기에 가장 좋은 위치입니다.

하지만 더 나은 방법도 있습니다. SQLAlchemy 0.9.2에서 새로 추가된 `naming_convention`이라는 기능을 사용하는 것인데, 이 기능은 내부적으로 이벤트를 사용합니다. 여기서는 이름 규칙을 나타내는 딕셔너리를 전달하면서 새 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체를 만들 수 있습니다:

```python
convention = {
  "ix": "ix_%(column_0_label)s",
  "uq": "uq_%(table_name)s_%(column_0_name)s",
  "ck": "ck_%(table_name)s_%(constraint_name)s",
  "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
  "pk": "pk_%(table_name)s"
}

metadata = MetaData(naming_convention=convention)
```

위와 같은 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")를 사용하여 모델을 정의하면, 주어진 이름 규칙 딕셔너리를 사용하여 모든 제약 조건과 인덱스에 이름을 제공합니다.

더 보기

[Configuring Constraint Naming Conventions](https://docs.sqlalchemy.org/en/21/core/constraints/#constraint-naming-conventions "(SQLAlchemy v2.1에서)") - 이름 규칙 지원에 관한 SQLAlchemy의 개요

## Operations와 Autogenerate에 이름 규칙 통합하기

Alembic 0.6.4부터 이름 규칙 기능이 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체에 통합되어, 따로 이름이 지정되지 않은 모든 제약 조건에 규칙이 적용됩니다. 이름 규칙은 `env.py`의 `MigrationsContext.configure.target_metadata` 매개변수를 통해 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")에 전달되며, 이 매개변수는 보통 autogenerate를 사용할 때 설정합니다:

```python
# in your application's model:
from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_`%(constraint_name)s`",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s"
    })

# .. in your Alembic env.py:

# add your model's MetaData object here
# for 'autogenerate' support
from myapp import mymodel
target_metadata = mymodel.Base.metadata

# ...

def run_migrations_online():

    # ...

    context.configure(
                connection=connection,
                target_metadata=target_metadata
                )
```

위에서 다음과 같은 지시자를 렌더링하면:

```python
op.add_column('sometable', Column('q', Boolean(name='q_bool')))
```

사용 중인 백엔드가 네이티브 불리언 타입을 지원하지 않는다고 가정할 때, Boolean 타입은 `"ck_sometable_q_bool"`이라는 이름의 CHECK 제약 조건을 렌더링합니다.

이름 규칙에 이름이 필요하지 않다면, 제약 조건에 op 지시자를 사용하면서 이름을 전혀 지정하지 않을 수도 있습니다. `None` 값은 적절한 이름 규칙을 따르는 이름으로 변환됩니다:

```python
def upgrade():
    op.create_unique_constraint(None, 'some_table', 'x')
```

autogenerate가 마이그레이션 스크립트에 제약 조건을 렌더링할 때는 보통 완성된 이름으로 렌더링합니다. Alembic 0.6.4 이상과 SQLAlchemy 0.9.4 이상을 사용하면, 문자열이 이미 토큰 처리되었음을 나타내는 특수 지시자 [`Operations.f()`](ops.md#alembic.operations.Operations.f "alembic.operations.Operations.f")와 함께 렌더링됩니다:

```python
def upgrade():
    op.create_unique_constraint(op.f('uq_const_x'), 'some_table', 'x')
```

이 [`Operations.f()`](ops.md#alembic.operations.Operations.f "alembic.operations.Operations.f") 구성 요소는 다음 절에서 보여 주듯이 이름 규칙을 우회하기 위해 명시적으로 사용할 수도 있습니다.

## CREATE와 DROP 작업에서 이름 규칙 우회하기

제약 조건 이름 규칙을 사용할 때, 특히 `%(constraint_name)s` 토큰을 사용하는 경우, 추가 지시자를 사용하지 않는 한 [`Operations.create_check_constraint()`](ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint")와 일치하는 [`Operations.type_`](ops.md#alembic.operations.Operations.params.type_ "alembic.operations.Operations")을 가진 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") 같은 메서드에 사용하는 제약 조건 이름에는 **이름 규칙이 포함됩니다**.

`env.py`에 다음과 같은 설정이 있다고 합시다:

```python
target_metadata = MetaData(naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_`%(constraint_name)s`",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s"
      })
# ...

def run_migrations_online():

    # ...

    context.configure(
                connection=connection,
                target_metadata=target_metadata
                )
```

다음 작업은 `ck_t1_some_check_const`라는 이름의 CHECK 제약 조건을 삭제합니다:

```python
>>> op.drop_constraint("some_check_const", "t1", type_="check")
ALTER TABLE t1 DROP CONSTRAINT ck_t1_some_check_const
```

설정된 이름 규칙을 **우회하면서** 작업을 적용하려면 [`Operations.f()`](ops.md#alembic.operations.Operations.f "alembic.operations.Operations.f") 구성 요소를 사용하세요. 이는 토큰 처리되지 않을 문자열 표현식을 만듭니다:

```python
>>> op.drop_constraint(op.f("some_check_const"), "t1", type_="check")
ALTER TABLE t1 DROP CONSTRAINT some_check_const
```
