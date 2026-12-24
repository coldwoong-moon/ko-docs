<!-- 원문: https://alembic.sqlalchemy.org/en/latest/batch.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLite와 그 밖의 데이터베이스에서 “배치” 마이그레이션 실행하기

SQLite 데이터베이스는 관계형 스키마 마이그레이션이 의존하는 ALTER 문을 거의 지원하지 않으므로 마이그레이션 도구에 어려움을 줍니다. 그 이유는 SQLite의 철학과 아키텍처에서 비롯된 것이며, 바뀔 가능성은 낮습니다.

대신 마이그레이션 도구는 새 구조에 해당하는 SQLite 테이블 사본을 만들고, 기존 테이블의 데이터를 새 테이블로 옮긴 다음, 이전 테이블을 삭제해야 합니다. 여기서는 이를 **“이동 및 복사(move and copy)”** 워크플로라고 부르겠습니다. 다른 데이터베이스와의 호환성을 유지하면서 이를 비교적 예측 가능한 방식으로 수용하기 위해 Alembic은 **배치(batch)** 작업 컨텍스트를 제공합니다.

이 컨텍스트에서는 관계형 테이블 하나를 지정한 다음, 그 테이블만을 대상으로 하는 일련의 변경 작업을 블록 안에 지정합니다. 컨텍스트가 완료되면 “이동 및 복사” 절차가 시작됩니다. 기존 테이블 구조를 데이터베이스에서 리플렉션하고, 주어진 변경을 적용한 새 버전의 테이블을 만들고, “INSERT from SELECT”를 사용하여 이전 테이블의 데이터를 새 테이블로 복사한 뒤, 마지막으로 이전 테이블을 삭제하고 새 테이블의 이름을 원래 이름으로 바꿉니다.

[`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table") 메서드가 이 과정의 진입점입니다:

```python
with op.batch_alter_table("some_table") as batch_op:
    batch_op.add_column(Column('foo', Integer))
    batch_op.drop_column('bar')
```

위 지시자를 마이그레이션 스크립트 안에서 호출하면 SQLite 백엔드에서는 다음과 같은 SQL을 볼 수 있습니다.

```sql
CREATE TABLE _alembic_batch_temp (
  id INTEGER NOT NULL,
  foo INTEGER,
  PRIMARY KEY (id)
);
INSERT INTO _alembic_batch_temp (id) SELECT some_table.id FROM some_table;
DROP TABLE some_table;
ALTER TABLE _alembic_batch_temp RENAME TO some_table;
```

다른 백엔드에서는 배치 지시자가 없는 것처럼 일반적인 `ALTER` 문이 실행됩니다. 배치 컨텍스트는 기본적으로 SQLite를 사용하고 있고, SQLite가 지원하는 유일한 열 수준 ALTER 문인 [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column") 이외의 마이그레이션 지시자가 있을 때만 “이동 및 복사” 과정을 수행합니다. [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")은 SQLite가 아닌 데이터베이스를 포함하여 모든 경우에 무조건 “이동 및 복사”를 실행하도록 설정할 수 있습니다. 이에 대해서는 아래에서 더 설명합니다.

## 테이블 리플렉션 제어하기

“이동 및 복사”가 진행될 때 리플렉션되는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체는 표준 `autoload=True` 방식으로 처리됩니다. 이 호출은 [`reflect_args`](ops.md#alembic.operations.Operations.batch_alter_table.params.reflect_args "alembic.operations.Operations.batch_alter_table")와 [`reflect_kwargs`](ops.md#alembic.operations.Operations.batch_alter_table.params.reflect_kwargs "alembic.operations.Operations.batch_alter_table") 인수로 조정할 수 있습니다. 예를 들어 리플렉션 과정에서 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")을 재정의하여 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)") 객체가 `create_constraint` 플래그를 `False`로 설정한 채 리플렉션되게 하려면 다음과 같이 합니다:

```python
with self.op.batch_alter_table(
    "bar",
    reflect_args=[Column('flag', Boolean(create_constraint=False))]
) as batch_op:
    batch_op.alter_column(
        'flag', new_column_name='bflag', existing_type=Boolean)
```

또 다른 사용 사례로, [`column_reflect()`](https://docs.sqlalchemy.org/en/21/core/events/#sqlalchemy.events.DDLEvents.column_reflect "(SQLAlchemy v2.1에서)") 이벤트를 사용하여 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")이 리플렉션될 때 리스너를 추가하면 열이나 타입에 특별한 로직을 적용할 수 있습니다:

```python
def listen_for_reflect(inspector, table, column_info):
    "correct an ENUM type"
    if column_info['name'] == 'my_enum':
        column_info['type'] = Enum('a', 'b', 'c')

with self.op.batch_alter_table(
    "bar",
    reflect_kwargs=dict(
        listeners=[
            ('column_reflect', listen_for_reflect)
        ]
    )
) as batch_op:
    batch_op.alter_column(
        'flag', new_column_name='bflag', existing_type=Boolean)
```

미리 만들어 둔 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 전달하여 리플렉션 과정을 완전히 우회할 수도 있습니다. 예는 [오프라인 모드에서 작업하기](#batch-offline-mode)를 참고하세요.

## 제약 조건 다루기

FOREIGN KEY, CHECK, UNIQUE 제약 조건 같은 제약 조건과 함께 “배치” 모드를 사용할 때는 여러 가지 문제가 있습니다. 이 절에서는 이러한 시나리오를 상당수 자세히 설명합니다.

### 이름이 없거나 있는 외래 키 제약 조건 삭제하기

SQLite는 다른 데이터베이스와 달리 식별하는 이름이 없는 제약 조건이 데이터베이스에 존재하는 것을 허용합니다. 다른 모든 백엔드에서는 이름을 지정하지 않으면 대상 데이터베이스가 항상 어떤 이름을 생성합니다.

이 때문에 생기는 어려움은 이름이 없는 제약 조건은 그 자체로는 [`BatchOperations.drop_constraint()`](ops.md#alembic.operations.BatchOperations.drop_constraint "alembic.operations.BatchOperations.drop_constraint") 메서드의 대상이 될 수 없다는 것입니다. 이름을 전달하지 않고 [`ForeignKey`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKey "(SQLAlchemy v2.1에서)")나 [`ForeignKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKeyConstraint "(SQLAlchemy v2.1에서)") 객체를 사용하면 암묵적으로 이름이 없는 FOREIGN KEY 제약 조건이 됩니다. 이러한 제약 조건이 대상 데이터베이스에 생성될 때 완전히 이름 없이 남는 것은 SQLite뿐이며, 다른 모든 데이터베이스 백엔드에서는 자동으로 생성된 이름이 할당됩니다.

배치 모드의 범위에서는, [`BatchOperations.drop_constraint()`](ops.md#alembic.operations.BatchOperations.drop_constraint "alembic.operations.BatchOperations.drop_constraint") 메서드가 올바른 제약 조건을 대상으로 삼으려면 제약 조건 이름이 필요하다는 문제가 됩니다.

이를 해결하기 위해 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table") 메서드는 [`naming_convention`](ops.md#alembic.operations.Operations.batch_alter_table.params.naming_convention "alembic.operations.Operations.batch_alter_table") 인수를 지원합니다. 그러면 이름이 없는 외래 키를 포함하여 리플렉션된 모든 제약 조건에 [Operations와 Autogenerate에 이름 규칙 통합하기](naming.md#autogen-naming-conventions)에서 설명한 대로 이름을 부여할 수 있습니다. 사용법은 다음과 같습니다:

```python
naming_convention = {
    "fk":
    "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
}
with self.op.batch_alter_table(
        "bar", naming_convention=naming_convention) as batch_op:
    batch_op.drop_constraint(
        "fk_bar_foo_id_foo", type_="foreignkey")
```

이름 규칙 기능을 지원하려면 **SQLAlchemy 0.9.4** 이상이 필요합니다.

### Boolean, Enum과 그 밖의 암묵적 CHECK 데이터 타입의 타입 변경하기

SQLAlchemy의 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")과 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)") 타입은 “스키마” 타입이라고 하는 타입 범주에 속합니다. 이런 방식의 타입은 타입 자체와 함께 다른 구조도 만드는데, 항상은 아니지만 대개 CHECK 제약 조건입니다.

Alembic은 배치 모드의 경우를 포함하여 여기서 CHECK 제약 조건의 삭제와 생성을 자동으로 처리합니다. 기존 열의 타입을 변경할 때는 기존 타입을 완전하게 지정해야 합니다:

```python
with self.op.batch_alter_table("some_table") as batch_op:
    batch_op.alter_column(
        'q', type_=Integer,
        existing_type=Boolean(create_constraint=True, constraint_name="ck1"))
```

이름이 있는 CHECK 제약 조건을 포함하는 열을 삭제할 때는, Alembic 1.7부터 이 이름 있는 제약 조건도 비슷한 형식으로 제공해야 합니다. 그렇지 않으면 Alembic이 리플렉션된 이 CHECK 제약 조건이 특정 열에 속한다는 것을 연결할 방법이 없기 때문입니다:

```python
with self.op.batch_alter_table("some_table") as batch_op:
    batch_op.drop_column(
        'q',
        existing_type=Boolean(create_constraint=True, constraint_name="ck1"))
    )
```

버전 1.7에서 변경: [`BatchOperations.drop_column()`](ops.md#alembic.operations.BatchOperations.drop_column "alembic.operations.BatchOperations.drop_column") 작업은 `existing_type` 지시자를 받을 수 있습니다. 여기에 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")이나 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)") 같은 “스키마 타입”을 지정하면 관련된 이름 있는 제약 조건을 제거할 수 있습니다.

### CHECK 제약 조건 포함하기

Alembic 1.7부터 **이름이 있는** CHECK 제약 조건은 배치 모드에 자동으로 포함됩니다. 최신 SQLAlchemy 버전은 다른 제약 조건과 마찬가지로 이러한 제약 조건을 리플렉션할 수 있기 때문입니다.

이름이 있는 CHECK 제약 조건에서 언급되는 열을 삭제하거나 이름을 바꿀 때는, 먼저 이 CHECK 제약 조건을 명시적으로 삭제해야 합니다. Alembic은 리플렉션된 CHECK 제약 조건을 그 열과 연결할 방법이 없기 때문입니다. `some_table`의 `q` 열이 `ck1`이라는 CHECK 제약 조건에서 언급된다고 합시다. 이 열을 삭제하려면 체크 제약 조건도 삭제해야 합니다:

```python
with self.op.batch_alter_table("some_table") as batch_op:
    batch_op.drop_constraint("ck1", type_="check")
    batch_op.drop_column('q')
```

버전 1.7에서 변경: 이름이 있는 CHECK 제약 조건은 다른 종류의 제약 조건과 같은 방식으로 배치 모드에 참여합니다. 따라서 이제 열을 삭제하거나 이름을 바꿀 때는 이 열을 참조하는 기존의 이름 있는 제약 조건을 삭제하는 명시적인 지시자를 포함해야 합니다. 그렇지 않으면 그 특정 열과 관련된 것으로 자동 감지되지 않기 때문입니다.

이름이 없는 CHECK 제약 조건은 테이블 재생성 작업에서 계속 제외됩니다. 버전 1.20 이전에는 아무 알림 없이 제외되었습니다. 1.20부터는 경고를 냅니다.

**이름이 없는** CHECK 제약 조건은 여전히 배치 과정에 자동으로 포함되지 않습니다. 이 제한에는 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")이나 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)") 데이터 타입이 생성하는 CHECK 제약 조건도 **포함됩니다**. 이 타입들은 SQLAlchemy 1.3까지 CHECK 제약 조건을 자동으로 생성했으며, 이름 없이 생성되었다면 리플렉션된 테이블과 연결하여 추적할 수 없습니다.

이름이 없는 제약 조건을 재생성된 테이블에 포함하려면 명시적으로 지정할 수 있습니다:

```python
with op.batch_alter_table("some_table", table_args=[
      CheckConstraint('x > 5')
  ]) as batch_op:
    batch_op.add_column(Column('foo', Integer))
    batch_op.drop_column('bar')
```

위 단계는 테이블 정의의 일부로 명시적으로 지정한 CHECK 제약 조건에만 필요합니다.

버전 1.20에 추가: 리플렉션된 테이블의 이름 없는 CHECK 제약 조건이 재생성에서 제외되고 [`table_args`](ops.md#alembic.operations.Operations.batch_alter_table.params.table_args "alembic.operations.Operations.batch_alter_table") 컬렉션에 `CheckConstraint` 객체가 전달되지 않으면 경고를 냅니다.

위와 같이 제약 조건을 다시 지정하는 일은 테이블을 재생성할 때마다 필요합니다. 더 장기적인 해결책은 모델의 CHECK 제약 조건에 명시적으로, 또는 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")의 이름 규칙을 통해 이름을 지정하는 것입니다. 재생성 과정에서 이름이 있는 제약 조건을 한 번 내보내면, 이후 테이블을 리플렉션할 때 그 이름이 유지되므로 제약 조건이 다른 것과 마찬가지로 배치 모드에 참여합니다.

[`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")이나 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)") 같은 데이터 타입이 생성하는 CHECK 제약 조건의 경우, 배치 과정에 포함되려면 타입 객체 자체에 **이름이 있어야 합니다**. `.name` 어트리뷰트가 설정되지 않은 Boolean과 Enum 데이터 타입은 CHECK 제약 조건이 다시 생성되지 **않습니다**. 이 이름은 `.name` 매개변수를 지정하거나, 이름이 있는 Python `Enum` 객체를 열거의 출처로 사용하여 설정할 수 있습니다.

### 참조하는 외래 키 다루기

배치 테이블 작업은 참조 무결성을 강제하는 외래 키와 함께 **동작하지 않는다**는 점에 유의해야 합니다. 대상 테이블이 삭제되기 때문입니다. 외래 키가 이 테이블을 참조하면 오류가 발생합니다. SQLite에서 외래 키가 실제로 강제되는지는 `PRAGMA FOREIGN KEYS` pragma가 제어하며, 이 pragma를 사용 중이라면 워크플로 모드가 진행되는 동안 비활성화해야 합니다. 작업이 완료되면 배치 마이그레이션된 테이블은 시작할 때와 같은 이름을 가지므로, 참조하는 외래 키는 다시 이 테이블을 참조하게 됩니다.

특별한 경우는 자기 자신을 참조하는 외래 키를 다룰 때입니다. 여기서 Alembic은 자기 참조 외래 키가 “임시” 테이블이 아니라 원래 테이블 이름을 참조하도록 다시 만드는 특별한 단계를 수행합니다. 그래서 다른 외래 키 제약 조건의 경우와 마찬가지로, 테이블 이름을 원래 이름으로 바꾸면 외래 키가 다시 올바른 테이블을 참조합니다. 이 작업은 참조 무결성이 비활성화되어 있을 때만 동작하며, 다른 테이블에서 참조하는 외래 키에 대한 요구 사항과 같습니다.

SQLite의 `PRAGMA FOREIGN KEYS` 모드를 켜면 테이블 이름이 바뀔 때 자기 참조를 포함한 외래 키 제약 조건이 자동으로 해당 테이블을 가리키도록 수정되지만, 이 모드에서는 배치 마이그레이션에 필요한 대상 테이블 삭제를 할 수 없습니다. 따라서 마이그레이션이 테이블 이름을 바꾸려는 것인지 배치 마이그레이션하려는 것인지에 따라 `PRAGMA FOREIGN KEYS` 설정을 조작해야 할 수 있습니다.

## 오프라인 모드에서 작업하기

앞 절들에서 “이동 및 복사” 과정이 복사할 테이블의 구조를 알기 위해 리플렉션에 얼마나 크게 의존하는지 보았습니다. 즉, 일반적인 경우에는 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")이 데이터베이스에서 테이블을 리플렉션할 수 있도록 실제 데이터베이스 연결이 있는 “온라인” 모드가 필요합니다. 추가 단계 없이는 `--sql` 플래그를 사용할 수 **없습니다**.

오프라인 모드를 지원하려면 시스템이 테이블 리플렉션 없이 동작해야 합니다. 즉, 생성하려는 전체 테이블을 [`copy_from`](ops.md#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table")을 사용하여 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")에 전달해야 합니다:

```python
meta = MetaData()
some_table = Table(
    'some_table', meta,
    Column('id', Integer, primary_key=True),
    Column('bar', String(50))
)

with op.batch_alter_table("some_table", copy_from=some_table) as batch_op:
    batch_op.add_column(Column('foo', Integer))
    batch_op.drop_column('bar')
```

위 사용 패턴은 상당히 번거롭고 Alembic이 선호하는 작업 방식과도 거리가 멉니다. 하지만 SQLite와 호환되는 “이동 및 복사” 마이그레이션을 해야 하고 “오프라인” 모드에서 플랫 SQL 파일을 생성해야 한다면 다른 대안이 별로 없습니다.

## Autogenerate와 함께 배치 모드 사용하기

배치 모드의 구문은 기본적으로 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")로 배치 블록에 들어가는 것이며, 반환되는 [`BatchOperations`](ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 컨텍스트는 “테이블 이름”과 “스키마 이름” 인수를 생략한다는 점을 제외하면 일반 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 컨텍스트와 똑같이 동작합니다.

autogenerate에서 마이그레이션 명령을 배치 모드로 렌더링하려면 `env.py`에서 [`EnvironmentContext.configure.render_as_batch`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.render_as_batch "alembic.runtime.environment.EnvironmentContext.configure") 플래그를 설정합니다:

```python
context.configure(
    connection=connection,
    target_metadata=target_metadata,
    render_as_batch=True
)
```

이제 autogenerate는 다음과 같은 형태로 생성합니다:

```python
def upgrade():
    ### commands auto generated by Alembic - please adjust! ###
    with op.batch_alter_table('address', schema=None) as batch_op:
        batch_op.add_column(sa.Column('street', sa.String(length=50), nullable=True))
```

[`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table") 지시자는 기본적으로 SQLite에서만 적용되므로 이 모드는 모든 경우에 안전하게 사용할 수 있습니다. 다른 백엔드는 배치 지시자가 없을 때와 똑같이 동작합니다.

autogenerate 지원에는 [`Operations.batch_alter_table.copy_from`](ops.md#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table") 매개변수를 사용하는 “오프라인” 모드가 포함되지 않습니다. 이것이 필요하다면 마이그레이션 파일에 테이블 정의를 직접 입력해야 합니다.

## SQLite 이외의 데이터베이스에서 배치 모드 사용하기

일부 조직에는 이미 ALTER를 지원하는 데이터베이스에서도 “이동 및 복사” 방식의 마이그레이션이 유용한 특이한 사용 사례가 있습니다. ALTER 작업이 테이블에 대한 접근을 오랫동안 차단할 수 있고, 이것이 허용되지 않는 경우가 있습니다. 몇 가지 추가 주의 사항이 있지만 “이동 및 복사”는 다른 백엔드에서도 동작하게 할 수 있습니다.

`recreate='always'` 플래그를 전달하면 배치 모드 지시자는 백엔드와 관계없이 “재생성” 시스템을 실행합니다:

```python
with op.batch_alter_table("some_table", recreate='always') as batch_op:
    batch_op.add_column(Column('foo', Integer))
```

이 모드에서 발생하는 문제는 대부분 제약 조건과 관련이 있습니다. Postgresql이나 InnoDB를 사용하는 MySQL 같은 데이터베이스는 모든 경우에 참조 무결성을 (예: 외래 키를 통해) 강제합니다. SQLite와 달리 참조 무결성을 일괄적으로 끄는 것이 간단하지 않으며, 바람직하지도 않습니다. 새 테이블이 이전 테이블을 대체하므로, 대상 테이블을 참조하는 기존 외래 키 제약 조건은 배치 작업 전에 무조건 삭제하고, 나중에 새 테이블을 참조하도록 다시 만들어야 합니다. 현재 배치 모드는 이에 대한 자동화를 제공하지 않습니다.

Postgresql 데이터베이스와 아마 다른 데이터베이스에서도, 새 테이블을 만들 때 새 테이블의 이름 있는 제약 조건이 이전 테이블의 것과 일치하여 이름 충돌이 발생합니다. Postgresql에서는 이러한 이름이 모든 테이블에서 고유해야 합니다. 그래서 Postgresql 방언은 새 테이블을 만들기 전에 이전 테이블의 모든 제약 조건에 대해 “DROP CONSTRAINT” 지시자를 내보냅니다. Postgresql은 트랜잭션 DDL도 지원하므로 작업이 실패하더라도 이는 “안전”합니다.

또한 SQLite의 경우와 마찬가지로, CHECK 제약 조건은 [`Operations.batch_alter_table.table_args`](ops.md#alembic.operations.Operations.batch_alter_table.params.table_args "alembic.operations.Operations.batch_alter_table") 매개변수를 사용하여 이전 테이블에서 새 테이블로 직접 옮겨야 합니다.
