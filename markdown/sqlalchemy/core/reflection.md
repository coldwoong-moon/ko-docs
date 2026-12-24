<!-- 원문: https://docs.sqlalchemy.org/en/21/core/reflection.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터베이스 객체 리플렉션

[`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에, 데이터베이스 안에 이미 존재하는 대응하는 데이터베이스 스키마 객체에서 자신에 관한 정보를 불러오도록 지시할 수 있습니다. 이 과정을 *리플렉션(reflection)*이라고 합니다. 가장 간단한 경우에는 테이블 이름, [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체, `autoload_with` 인수만 지정하면 됩니다:

```python
>>> messages = Table("messages", metadata_obj, autoload_with=engine)
>>> [c.name for c in messages.columns]
['message_id', 'message_name', 'date']
```

위 작업은 주어진 엔진을 사용하여 데이터베이스에 `messages` 테이블에 관한 정보를 쿼리한 다음, 마치 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 Python에서 직접 만든 것처럼 이 정보에 대응하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 등의 객체를 생성합니다.

테이블을 리플렉션할 때 주어진 테이블이 외래 키를 통해 다른 테이블을 참조하면, 그 연결을 나타내는 두 번째 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체 안에 생성됩니다. 아래에서 `shopping_cart_items` 테이블이 `shopping_carts`라는 테이블을 참조한다고 가정합니다. `shopping_cart_items` 테이블을 리플렉션하면 `shopping_carts` 테이블도 함께 불러오는 효과가 있습니다:

```python
>>> shopping_cart_items = Table("shopping_cart_items", metadata_obj, autoload_with=engine)
>>> "shopping_carts" in metadata_obj.tables
True
```

[`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에는 흥미로운 “싱글턴과 비슷한” 동작이 있습니다. 두 테이블을 개별적으로 요청하더라도 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")는 고유한 테이블 이름마다 정확히 하나의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 생성되도록 보장합니다. 주어진 이름의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이미 있으면 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자는 실제로 이미 존재하는 그 객체를 반환합니다. 아래와 같이 이름만 지정하여 이미 생성된 `shopping_carts` 테이블에 접근할 수 있습니다:

```python
shopping_carts = Table("shopping_carts", metadata_obj)
```

물론 위의 테이블에도 그와 관계없이 `autoload_with=engine`을 사용하는 것이 좋습니다. 테이블의 어트리뷰트를 아직 불러오지 않은 경우 불러오게 하기 위함입니다. autoload 작업은 테이블을 아직 불러오지 않은 경우에만 수행됩니다. 일단 불러온 뒤에는 같은 이름으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 새로 호출해도 리플렉션 쿼리를 다시 내보내지 않습니다.

## 리플렉션된 열 재정의하기

테이블을 리플렉션할 때 개별 열을 명시적인 값으로 재정의할 수 있습니다. 이는 사용자 정의 데이터 타입이나, 데이터베이스 안에 구성되어 있지 않을 수 있는 기본 키 같은 제약 조건 등을 지정하는 데 유용합니다:

```python
>>> mytable = Table(
...     "mytable",
...     metadata_obj,
...     Column(
...         "id", Integer, primary_key=True
...     ),  # override reflected 'id' to have primary key
...     Column("mydata", Unicode(50)),  # override reflected 'mydata' to be Unicode
...     # additional Column objects which require no change are reflected normally
...     autoload_with=some_engine,
... )
```

더 보기

[사용자 정의 타입과 리플렉션 함께 사용하기](custom_types.md#custom-and-decorated-types-reflection) - 위의 열 재정의 기법이 테이블 리플렉션에서 사용자 정의 데이터 타입을 사용할 때 어떻게 적용되는지 보여 줍니다.

## 뷰 리플렉션

리플렉션 시스템은 뷰도 리플렉션할 수 있습니다. 기본적인 사용법은 테이블과 같습니다:

```python
my_view = Table("some_view", metadata, autoload_with=engine)
```

위에서 `my_view`는 뷰 “some_view” 안에 있는 각 열의 이름과 타입을 나타내는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 가진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.

뷰를 리플렉션할 때는 보통 외래 키까지는 아니더라도 최소한 기본 키 제약 조건은 있는 것이 바람직합니다. 뷰 리플렉션은 이러한 제약 조건을 추정하지 않습니다.

이를 위해 “재정의” 기법을 사용하여 기본 키의 일부이거나 외래 키 제약 조건을 가진 열을 명시적으로 지정하세요:

```python
my_view = Table(
    "some_view",
    metadata,
    Column("view_id", Integer, primary_key=True),
    Column("related_thing", Integer, ForeignKey("othertable.thing_id")),
    autoload_with=engine,
)
```

## 모든 테이블을 한꺼번에 리플렉션하기

[`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체는 테이블 목록을 가져와 전체 집합을 리플렉션할 수도 있습니다. 이는 [`reflect()`](metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드를 사용하여 수행합니다. 호출한 뒤에는 찾은 모든 테이블이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체의 테이블 딕셔너리 안에 존재합니다:

```python
metadata_obj = MetaData()
metadata_obj.reflect(bind=someengine)
users_table = metadata_obj.tables["users"]
addresses_table = metadata_obj.tables["addresses"]
```

`metadata.reflect()`는 데이터베이스의 모든 행을 비우거나 삭제하는 편리한 방법도 제공합니다:

```python
metadata_obj = MetaData()
metadata_obj.reflect(bind=someengine)
with someengine.begin() as conn:
    for table in reversed(metadata_obj.sorted_tables):
        conn.execute(table.delete())
```

## 다른 스키마의 테이블 리플렉션

[스키마 이름 지정하기](metadata.md#schema-table-schema-name) 섹션에서는 테이블 스키마의 개념을 소개합니다. 테이블 스키마는 테이블과 다른 객체를 담는 데이터베이스 안의 네임스페이스이며 명시적으로 지정할 수 있습니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체뿐 아니라 뷰, 인덱스, 시퀀스 같은 다른 객체의 “스키마”는 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수를 사용하여 설정할 수 있으며, [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 사용하여 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체의 기본 스키마로도 설정할 수 있습니다.

이 스키마 매개변수의 사용은 객체를 리플렉션하도록 요청받았을 때 테이블 리플렉션 기능이 어디를 볼지에 직접 영향을 줍니다. 예를 들어 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 통해 기본 스키마 이름 “project”가 구성된 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 있다고 합시다:

```python
>>> metadata_obj = MetaData(schema="project")
```

그러면 [`MetaData.reflect()`](metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")는 리플렉션에 구성된 그 `.schema`를 사용합니다:

```python
>>> # uses `schema` configured in metadata_obj
>>> metadata_obj.reflect(someengine)
```

최종 결과로 “project” 스키마의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 리플렉션되며, 그 이름으로 스키마가 한정된 상태로 채워집니다:

```python
>>> metadata_obj.tables["project.messages"]
Table('messages', MetaData(), Column('message_id', INTEGER(), table=<messages>), schema='project')
```

마찬가지로 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수를 포함하는 개별 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체도, 소유하는 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 구성되어 있을 수 있는 기본 스키마를 재정의하여 그 데이터베이스 스키마에서 리플렉션됩니다:

```python
>>> messages = Table("messages", metadata_obj, schema="project", autoload_with=someengine)
>>> messages
Table('messages', MetaData(), Column('message_id', INTEGER(), table=<messages>), schema='project')
```

마지막으로 [`MetaData.reflect()`](metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드 자체도 [`MetaData.reflect.schema`](metadata.md#sqlalchemy.schema.MetaData.reflect.params.schema "sqlalchemy.schema.MetaData.reflect") 매개변수를 전달할 수 있게 하므로, 기본 구성의 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 대해 “project” 스키마의 테이블을 불러올 수도 있습니다:

```python
>>> metadata_obj = MetaData()
>>> metadata_obj.reflect(someengine, schema="project")
```

서로 다른 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 인수로(또는 인수를 전혀 지정하지 않고) [`MetaData.reflect()`](metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 몇 번이든 호출하여 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 더 많은 객체를 계속 채울 수 있습니다:

```python
>>> # add tables from the "customer" schema
>>> metadata_obj.reflect(someengine, schema="customer")
>>> # add tables from the default schema
>>> metadata_obj.reflect(someengine)
```

### 스키마로 한정된 리플렉션과 기본 스키마의 상호 작용

섹션 모범 사례 요약

이 섹션에서는 데이터베이스 세션의 “기본 스키마”에서 보이는 테이블에 관한 SQLAlchemy의 리플렉션 동작과, 이것이 스키마를 명시적으로 포함하는 SQLAlchemy 지시어와 어떻게 상호 작용하는지 설명합니다. 모범 사례로, 데이터베이스의 “기본” 스키마가 이름 목록이 아니라 단 하나의 이름이 되도록 하세요. 이 “기본” 스키마에 속하고 DDL과 SQL에서 스키마 한정 없이 이름을 지정할 수 있는 테이블의 경우, 대응하는 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table")와 이와 비슷한 스키마 매개변수를 기본값 `None`으로 두세요.

[MetaData로 기본 스키마 이름 지정하기](metadata.md#schema-metadata-schema-name)에서 설명한 것처럼, 스키마의 개념이 있는 데이터베이스에는 보통 “기본” 스키마의 개념도 있습니다. 그 이유는 당연히, 흔히 그러듯이 스키마 없이 테이블 객체를 참조하더라도 스키마를 지원하는 데이터베이스는 여전히 그 테이블이 어딘가의 “스키마”에 있다고 간주하기 때문입니다. PostgreSQL 같은 일부 데이터베이스는 이 개념을 [스키마 검색 경로](https://www.postgresql.org/docs/current/static/ddl-schemas.html#DDL-SCHEMAS-PATH)라는 개념으로 더 확장합니다. 여기서는 특정 데이터베이스 세션에서 *여러* 스키마 이름을 “암묵적”인 것으로 간주할 수 있습니다. 그 스키마 중 하나에 있는 테이블 이름을 참조할 때는 스키마 이름이 없어도 됩니다(동시에 스키마 이름이 *있어도* 전혀 문제가 없습니다).

따라서 대부분의 관계형 데이터베이스에는 스키마로 한정된 방식과 스키마가 없는 “암묵적” 방식 모두로 참조할 수 있는 특정 테이블 객체라는 개념이 있으므로, 이는 SQLAlchemy의 리플렉션 기능에 복잡성을 가져옵니다. 스키마로 한정된 방식으로 테이블을 리플렉션하면 항상 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.schema "sqlalchemy.schema.Table.schema") 어트리뷰트가 채워지며, 나아가 이 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`MetaData.tables`](metadata.md#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables") 컬렉션에 구성되는 방식, 즉 스키마로 한정된 방식에도 영향을 줍니다. 반대로 **같은** 테이블을 스키마로 한정하지 않은 방식으로 리플렉션하면 스키마로 **한정되지 않은** 상태로 [`MetaData.tables`](metadata.md#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables") 컬렉션에 구성됩니다. 최종 결과로 단일 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 실제 데이터베이스의 같은 테이블을 나타내는 별개의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 두 개가 있게 됩니다.

이 문제의 영향을 설명하기 위해 앞선 예제의 “project” 스키마에 있는 테이블을 생각해 봅시다. 그리고 “project” 스키마가 데이터베이스 연결의 기본 스키마라고, 또는 PostgreSQL 같은 데이터베이스를 사용하는 경우 “project” 스키마가 PostgreSQL `search_path`에 설정되어 있다고 가정합시다. 이는 데이터베이스가 다음 두 SQL 문을 동등한 것으로 받아들인다는 뜻입니다.

```sql
-- schema qualified
SELECT message_id FROM project.messages

-- non-schema qualified
SELECT message_id FROM messages
```

두 방법 모두로 테이블을 찾을 수 있으므로 이는 문제가 되지 않습니다. 그러나 SQLAlchemy에서는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 **식별성(identity)**이 SQL 문 안에서의 의미적 역할을 결정합니다. SQLAlchemy의 현재 결정에 따르면, 같은 “messages” 테이블을 스키마로 한정된 방식과 한정되지 않은 방식 모두로 리플렉션하면 의미상 동등한 것으로 취급되지 **않는** [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 **두 개**를 얻는다는 뜻입니다:

```python
>>> # reflect in non-schema qualified fashion
>>> messages_table_1 = Table("messages", metadata_obj, autoload_with=someengine)
>>> # reflect in schema qualified fashion
>>> messages_table_2 = Table(
...     "messages", metadata_obj, schema="project", autoload_with=someengine
... )
>>> # two different objects
>>> messages_table_1 is messages_table_2
False
>>> # stored in two different ways
>>> metadata.tables["messages"] is messages_table_1
True
>>> metadata.tables["project.messages"] is messages_table_2
True
```

위의 문제는 리플렉션되는 테이블이 다른 테이블에 대한 외래 키 참조를 포함할 때 더 복잡해집니다. “messages”에 스키마 안의 다른 테이블 “projects”의 행을 참조하는 “project_id” 열이 있다고, 즉 “messages” 테이블 정의의 일부인 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 있다고 가정합시다.

하나의 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 이 두 데이터베이스 테이블을 나타내는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 최대 네 개까지 있는 상황에 놓일 수 있으며, 그중 추가된 테이블 한두 개는 리플렉션 과정에서 생성된 것입니다. 리플렉션 과정이 리플렉션 중인 테이블에서 외래 키 제약 조건을 만나면 참조되는 테이블도 리플렉션하도록 가지를 뻗기 때문입니다. 참조되는 이 테이블에 스키마를 할당하는 결정 방식은 다음과 같습니다. 소유하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")도 스키마 이름을 생략하고 이 두 객체가 같은 스키마에 있으면 SQLAlchemy는 리플렉션된 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체에서 **기본 스키마를 생략**하지만, 생략하지 않았다면 이를 **포함**합니다.

흔한 시나리오는 스키마로 한정된 방식으로 테이블을 리플렉션하면서, 마찬가지로 스키마로 한정된 방식으로 수행되는 관련 테이블을 불러오는 경우입니다:

```python
>>> # reflect "messages" in a schema qualified fashion
>>> messages_table_1 = Table(
...     "messages", metadata_obj, schema="project", autoload_with=someengine
... )
```

위의 `messages_table_1`도 스키마로 한정된 방식으로 `projects`를 참조합니다. 이 “projects” 테이블은 “messages”가 참조한다는 사실 때문에 자동으로 리플렉션됩니다:

```python
>>> messages_table_1.c.project_id
Column('project_id', INTEGER(), ForeignKey('project.projects.project_id'), table=<messages>)
```

코드의 다른 부분이 스키마로 한정되지 않은 방식으로 “projects”를 리플렉션하면, 이제 서로 같지 않은 projects 테이블이 두 개 있게 됩니다.

```python
>>> # reflect "projects" in a non-schema qualified fashion
>>> projects_table_1 = Table("projects", metadata_obj, autoload_with=someengine)
```

```python
>>> # messages does not refer to projects_table_1 above
>>> messages_table_1.c.project_id.references(projects_table_1.c.project_id)
False
```

```python
>>> # it refers to this one
>>> projects_table_2 = metadata_obj.tables["project.projects"]
>>> messages_table_1.c.project_id.references(projects_table_2.c.project_id)
True
```

```python
>>> # they're different, as one non-schema qualified and the other one is
>>> projects_table_1 is projects_table_2
False
```

위의 혼란은 테이블 리플렉션을 사용하여 애플리케이션 수준의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 불러오는 애플리케이션에서, 그리고 마이그레이션 시나리오, 특히 Alembic Migrations를 사용하여 새 테이블과 외래 키 제약 조건을 감지하는 경우에 문제를 일으킬 수 있습니다.

위의 동작은 간단한 관행 하나를 지키면 해결할 수 있습니다.

- 데이터베이스의 **기본** 스키마에 있을 것으로 예상되는 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수를 포함하지 마세요.

스키마의 “검색” 경로를 지원하는 PostgreSQL 등의 데이터베이스에서는 다음 관행을 추가하세요.

- “검색 경로”를 **기본 스키마인 하나의 스키마로만** 좁혀 유지하세요.

더 보기

[원격 스키마 테이블 인트로스펙션과 PostgreSQL search_path](../dialects/postgresql.md#postgresql-schema-reflection) - PostgreSQL 데이터베이스와 관련된 이 동작의 추가 세부 사항.

## Inspector를 사용한 세밀한 리플렉션

주어진 데이터베이스에서 스키마, 테이블, 열, 제약 조건 기술의 목록을 불러오는 백엔드에 독립적인 시스템을 제공하는 저수준 인터페이스도 사용할 수 있습니다. 이를 “Inspector”라고 합니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import inspect

engine = create_engine("...")
insp = inspect(engine)
print(insp.get_table_names())
```

| 객체 이름 | 설명 |
| --- | --- |
| [Inspector](#sqlalchemy.engine.reflection.Inspector) | 데이터베이스 스키마 검사를 수행합니다. |
| [ReflectedCheckConstraint](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint) | [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |
| [ReflectedColumn](#sqlalchemy.engine.interfaces.ReflectedColumn) | [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |
| [ReflectedComputed](#sqlalchemy.engine.interfaces.ReflectedComputed) | [`Computed`](defaults.md#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소에 대응하는, 계산 열의 리플렉션된 요소를 나타냅니다. |
| [ReflectedForeignKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint) | [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |
| [ReflectedIdentity](#sqlalchemy.engine.interfaces.ReflectedIdentity) | [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소에 대응하는, 열의 리플렉션된 IDENTITY 구조를 나타냅니다. |
| [ReflectedIndex](#sqlalchemy.engine.interfaces.ReflectedIndex) | [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |
| [ReflectedPrimaryKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint) | [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |
| [ReflectedTableComment](#sqlalchemy.engine.interfaces.ReflectedTableComment) | `Table.comment` 어트리뷰트에 대응하는 리플렉션된 주석을 나타내는 딕셔너리입니다. |
| [ReflectedUniqueConstraint](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint) | [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다. |

***class* sqlalchemy.engine.reflection.Inspector**
  *상속 원본*: `sqlalchemy.inspection.Inspectable`

  데이터베이스 스키마 검사를 수행합니다.

  Inspector는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")의 리플렉션 메서드에 대한 프록시로 동작하며, 일관된 인터페이스와 함께 이전에 가져온 메타데이터에 대한 캐싱 지원을 제공합니다.

  캐싱 동작은 방언별로 다릅니다. 일반적인 규칙으로 단일 테이블 리플렉션 메서드는 결과를 캐시해야 하고 다중 테이블 리플렉션 메서드는 캐시하지 않아야 하지만, 동작은 다를 수 있습니다. 데이터베이스에서 DDL 작업을 수행한 뒤에는 새 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 인스턴스를 만들거나 [`Inspector.clear_cache()`](#sqlalchemy.engine.reflection.Inspector.clear_cache "sqlalchemy.engine.reflection.Inspector.clear_cache") 메서드를 사용하여 기존 인스턴스의 캐시를 비우는 것이 좋습니다.

  [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체는 보통 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 전달할 수 있는 [`inspect()`](inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 통해 생성합니다:

  ```python
  from sqlalchemy import inspect, create_engine

  engine = create_engine("...")
  insp = inspect(engine)
  ```

  위에서 엔진과 연관된 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")는 방언의 대상 데이터베이스에만 해당하는 추가 메서드를 제공하는 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 서브클래스를 반환하기로 선택할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.engine.reflection.Inspector.__init__)() | 새 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 초기화합니다. |
  | [bind](#sqlalchemy.engine.reflection.Inspector.bind) |  |
  | [clear_cache](#sqlalchemy.engine.reflection.Inspector.clear_cache)() | 이 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 캐시를 재설정합니다. |
  | [default_schema_name](#sqlalchemy.engine.reflection.Inspector.default_schema_name) | 현재 엔진의 데이터베이스 사용자에 대해 방언이 제시하는 기본 스키마 이름을 반환합니다. |
  | [dialect](#sqlalchemy.engine.reflection.Inspector.dialect) |  |
  | [engine](#sqlalchemy.engine.reflection.Inspector.engine) |  |
  | [from_engine](#sqlalchemy.engine.reflection.Inspector.from_engine)() | 주어진 엔진이나 연결에서 새로운 방언별 Inspector 객체를 생성합니다. |
  | [get_check_constraints](#sqlalchemy.engine.reflection.Inspector.get_check_constraints)() | `table_name`의 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_columns](#sqlalchemy.engine.reflection.Inspector.get_columns)() | `table_name`의 열에 관한 정보를 반환합니다. |
  | [get_foreign_keys](#sqlalchemy.engine.reflection.Inspector.get_foreign_keys)() | `table_name`의 외래 키에 관한 정보를 반환합니다. |
  | [get_indexes](#sqlalchemy.engine.reflection.Inspector.get_indexes)() | `table_name`의 인덱스에 관한 정보를 반환합니다. |
  | [get_materialized_view_names](#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names)() | schema의 모든 구체화된 뷰 이름을 반환합니다. |
  | [get_multi_check_constraints](#sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints)() | 주어진 스키마의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_columns](#sqlalchemy.engine.reflection.Inspector.get_multi_columns)() | 주어진 스키마의 모든 객체에 있는 열에 관한 정보를 반환합니다. |
  | [get_multi_foreign_keys](#sqlalchemy.engine.reflection.Inspector.get_multi_foreign_keys)() | 주어진 스키마의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다. |
  | [get_multi_indexes](#sqlalchemy.engine.reflection.Inspector.get_multi_indexes)() | 주어진 스키마의 모든 객체에 있는 인덱스에 관한 정보를 반환합니다. |
  | [get_multi_pk_constraint](#sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint)() | 주어진 스키마의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_multi_table_comment](#sqlalchemy.engine.reflection.Inspector.get_multi_table_comment)() | 주어진 스키마의 모든 객체에 있는 테이블 주석에 관한 정보를 반환합니다. |
  | [get_multi_table_options](#sqlalchemy.engine.reflection.Inspector.get_multi_table_options)() | 주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_multi_unique_constraints](#sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints)() | 주어진 스키마의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_pk_constraint](#sqlalchemy.engine.reflection.Inspector.get_pk_constraint)() | `table_name`의 기본 키 제약 조건에 관한 정보를 반환합니다. |
  | [get_schema_names](#sqlalchemy.engine.reflection.Inspector.get_schema_names)() | 모든 스키마 이름을 반환합니다. |
  | [get_sequence_names](#sqlalchemy.engine.reflection.Inspector.get_sequence_names)() | schema의 모든 시퀀스 이름을 반환합니다. |
  | [get_sorted_table_and_fkc_names](#sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names)() | 특정 스키마 안에서 참조되는, 의존성에 따라 정렬된 테이블 이름과 외래 키 제약 조건 이름을 반환합니다. |
  | [get_table_comment](#sqlalchemy.engine.reflection.Inspector.get_table_comment)() | `table_name`의 테이블 주석에 관한 정보를 반환합니다. |
  | [get_table_names](#sqlalchemy.engine.reflection.Inspector.get_table_names)() | 특정 스키마 안의 모든 테이블 이름을 반환합니다. |
  | [get_table_options](#sqlalchemy.engine.reflection.Inspector.get_table_options)() | 주어진 이름의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다. |
  | [get_temp_table_names](#sqlalchemy.engine.reflection.Inspector.get_temp_table_names)() | 현재 바인드의 임시 테이블 이름 리스트를 반환합니다. |
  | [get_temp_view_names](#sqlalchemy.engine.reflection.Inspector.get_temp_view_names)() | 현재 바인드의 임시 뷰 이름 리스트를 반환합니다. |
  | [get_unique_constraints](#sqlalchemy.engine.reflection.Inspector.get_unique_constraints)() | `table_name`의 고유 제약 조건에 관한 정보를 반환합니다. |
  | [get_view_definition](#sqlalchemy.engine.reflection.Inspector.get_view_definition)() | `view_name`이라는 일반 뷰 또는 구체화된 뷰의 정의를 반환합니다. |
  | [get_view_names](#sqlalchemy.engine.reflection.Inspector.get_view_names)() | schema의 구체화되지 않은 모든 뷰 이름을 반환합니다. |
  | [has_index](#sqlalchemy.engine.reflection.Inspector.has_index)() | 데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다. |
  | [has_multi_table](#sqlalchemy.engine.reflection.Inspector.has_multi_table)() | 각 테이블 이름에 대해 백엔드에 주어진 이름의 테이블, 뷰 또는 임시 테이블이 있는지를 나타내는 dict를 반환합니다. |
  | [has_schema](#sqlalchemy.engine.reflection.Inspector.has_schema)() | 백엔드에 주어진 이름의 스키마가 있으면 True를 반환합니다. |
  | [has_sequence](#sqlalchemy.engine.reflection.Inspector.has_sequence)() | 백엔드에 주어진 이름의 시퀀스가 있으면 True를 반환합니다. |
  | [has_table](#sqlalchemy.engine.reflection.Inspector.has_table)() | 백엔드에 주어진 이름의 테이블, 뷰 또는 임시 테이블이 있으면 True를 반환합니다. |
  | [info_cache](#sqlalchemy.engine.reflection.Inspector.info_cache) |  |
  | [reflect_table](#sqlalchemy.engine.reflection.Inspector.reflect_table)() | [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 주어지면 인트로스펙션을 바탕으로 그 내부 구성 요소를 불러옵니다. |
  | [sort_tables_on_foreign_key_dependency](#sqlalchemy.engine.reflection.Inspector.sort_tables_on_foreign_key_dependency)() | 여러 스키마 안에서 참조되는, 의존성에 따라 정렬된 테이블 이름과 외래 키 제약 조건 이름을 반환합니다. |

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)__init__(*bind: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine") | [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*)**
    새 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 초기화합니다.

    버전 1.4부터 폐지됨: [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 __init__() 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 얻으려면 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 [`inspect()`](inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하세요.

    **매개변수:**
      **bind** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이며, 보통 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 인스턴스입니다.

    방언별 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 인스턴스는 [`Inspector.from_engine()`](#sqlalchemy.engine.reflection.Inspector.from_engine "sqlalchemy.engine.reflection.Inspector.from_engine")을 참고하세요

  ***attribute* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)bind*: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")***

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)clear_cache() → None**
    이 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 캐시를 재설정합니다.

    데이터가 캐시된 검사 메서드는 다음에 호출될 때 새 데이터를 얻기 위해 SQL 쿼리를 내보냅니다.

    버전 2.0에 추가.

  ***attribute* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)default_schema_name**
    현재 엔진의 데이터베이스 사용자에 대해 방언이 제시하는 기본 스키마 이름을 반환합니다.

    예를 들어 PostgreSQL에서는 보통 `public`이고 SQL Server에서는 `dbo`입니다.

  ***attribute* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)dialect*: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")***

  ***attribute* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)engine*: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")***

  ***classmethod* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)from_engine(*bind: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine")*) → [Inspector](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")**
    주어진 엔진이나 연결에서 새로운 방언별 Inspector 객체를 생성합니다.

    버전 1.4부터 폐지됨: [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 from_engine() 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 얻으려면 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 [`inspect()`](inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하세요.

    **매개변수:**
      **bind** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다.

    이 메서드는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.interfaces.Dialect")에 방언별 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 인스턴스를 제공할 기회를 준다는 점에서 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 생성자를 직접 호출하는 것과 다릅니다. 방언별 인스턴스는 추가 메서드를 제공할 수 있습니다.

    [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 예제를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_check_constraints(*table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedCheckConstraint](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")]**
    `table_name`의 체크 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 schema가 주어지면 체크 제약 조건 정보를 [`ReflectedCheckConstraint`](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")의 리스트로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      각각 체크 제약 조건의 정의를 나타내는 딕셔너리의 리스트입니다.

    더 보기

    [`Inspector.get_multi_check_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_check_constraints")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_columns(*table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedColumn](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")]**
    `table_name`의 열에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 열 정보를 [`ReflectedColumn`](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")의 리스트로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      각각 데이터베이스 열의 정의를 나타내는 딕셔너리의 리스트입니다.

    더 보기

    [`Inspector.get_multi_columns()`](#sqlalchemy.engine.reflection.Inspector.get_multi_columns "sqlalchemy.engine.reflection.Inspector.get_multi_columns").

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_foreign_keys(*table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedForeignKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")]**
    `table_name`의 외래 키에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 schema가 주어지면 외래 키 정보를 [`ReflectedForeignKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")의 리스트로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      각각 외래 키 정의를 나타내는 딕셔너리의 리스트입니다.

    더 보기

    [`Inspector.get_multi_foreign_keys()`](#sqlalchemy.engine.reflection.Inspector.get_multi_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_multi_foreign_keys")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_indexes(*table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedIndex](#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")]**
    `table_name`의 인덱스에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 schema가 주어지면 인덱스 정보를 [`ReflectedIndex`](#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")의 리스트로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      각각 인덱스의 정의를 나타내는 딕셔너리의 리스트입니다.

    더 보기

    [`Inspector.get_multi_indexes()`](#sqlalchemy.engine.reflection.Inspector.get_multi_indexes "sqlalchemy.engine.reflection.Inspector.get_multi_indexes")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_materialized_view_names(*schema: str | None = None*, *kw: Any*) → List[str]**
    schema의 모든 구체화된 뷰 이름을 반환합니다.

    **매개변수:**
      - **schema** – 선택 사항이며, 기본이 아닌 스키마에서 이름을 가져옵니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_view_names()`](#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_check_constraints(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, List[[ReflectedCheckConstraint](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")]]**
    주어진 스키마의 모든 테이블에 있는 체크 제약 조건에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 테이블을 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedCheckConstraint`](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint")의 리스트입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 제약 조건을 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 체크 제약 조건의 정의를 나타내는 딕셔너리의 리스트인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_check_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_columns(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, List[[ReflectedColumn](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")]]**
    주어진 스키마의 모든 객체에 있는 열에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 객체를 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedColumn`](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")의 리스트입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 열을 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 데이터베이스 열의 정의를 나타내는 딕셔너리의 리스트인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_columns()`](#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_foreign_keys(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, List[[ReflectedForeignKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")]]**
    주어진 스키마의 모든 테이블에 있는 외래 키에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 테이블을 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedForeignKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint")의 리스트입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 외래 키를 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 외래 키 정의를 나타내는 딕셔너리의 리스트인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_foreign_keys()`](#sqlalchemy.engine.reflection.Inspector.get_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_foreign_keys")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_indexes(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, List[[ReflectedIndex](#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")]]**
    주어진 스키마의 모든 객체에 있는 인덱스에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 객체를 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedIndex`](#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex")의 리스트입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 인덱스를 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 인덱스의 정의를 나타내는 딕셔너리의 리스트인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_indexes()`](#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_pk_constraint(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, [ReflectedPrimaryKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")]**
    주어진 스키마의 모든 테이블에 있는 기본 키 제약 조건에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 테이블을 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedPrimaryKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 기본 키를 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 기본 키 제약 조건의 정의를 나타내는 딕셔너리인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_pk_constraint()`](#sqlalchemy.engine.reflection.Inspector.get_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_pk_constraint")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_table_comment(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, [ReflectedTableComment](#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")]**
    주어진 스키마의 모든 객체에 있는 테이블 주석에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 객체를 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedTableComment`](#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")입니다.

    주석을 지원하지 않는 방언에서는 `NotImplementedError`가 발생합니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 주석을 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 테이블 주석을 나타내는 딕셔너리인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_table_comment()`](#sqlalchemy.engine.reflection.Inspector.get_table_comment "sqlalchemy.engine.reflection.Inspector.get_table_comment")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_table_options(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, Dict[str, Any]]**
    주어진 스키마의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 테이블을 필터링할 수 있습니다.

    현재 여기에는 MySQL 테이블과 Oracle 테이블에 적용되는 일부 옵션이 포함됩니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 옵션을 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 테이블 옵션을 담은 딕셔너리인 딕셔너리입니다. 각 dict에 반환되는 키는 사용 중인 방언에 따라 다릅니다. 각 키에는 방언 이름이 접두사로 붙습니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_table_options()`](#sqlalchemy.engine.reflection.Inspector.get_table_options "sqlalchemy.engine.reflection.Inspector.get_table_options")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_multi_unique_constraints(*schema: Optional[str] = None*, *filter_names: Optional[Sequence[str]] = None*, *kind: ObjectKind = <ObjectKind.TABLE: 1>*, *scope: ObjectScope = <ObjectScope.DEFAULT: 1>*, *kw: Any*) → Dict[TableKey, List[[ReflectedUniqueConstraint](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")]]**
    주어진 스키마의 모든 테이블에 있는 고유 제약 조건에 관한 정보를 반환합니다.

    사용할 이름을 `filter_names`에 전달하여 테이블을 필터링할 수 있습니다.

    각 테이블의 값은 [`ReflectedUniqueConstraint`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")의 리스트입니다.

    **매개변수:**
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **filter_names** – 선택적으로 여기에 나열된 객체에 대한 정보만 반환합니다.
      - **kind** – 리플렉션할 객체의 타입을 지정하는 `ObjectKind`입니다. 기본값은 `ObjectKind.TABLE`입니다.
      - **scope** – 기본 테이블, 임시 테이블 또는 모든 테이블의 제약 조건을 리플렉션할지 지정하는 `ObjectScope`입니다. 기본값은 `ObjectScope.DEFAULT`입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      키가 스키마, 테이블 이름의 2-튜플이고 값이 각각 고유 제약 조건의 정의를 나타내는 딕셔너리의 리스트인 딕셔너리입니다. 스키마를 제공하지 않으면 스키마는 `None`입니다.

    버전 2.0에 추가.

    더 보기

    [`Inspector.get_unique_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_pk_constraint(*table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedPrimaryKeyConstraint](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")**
    `table_name`의 기본 키 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 schema가 주어지면 기본 키 정보를 [`ReflectedPrimaryKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint")로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      기본 키 제약 조건의 정의를 나타내는 딕셔너리입니다.

    더 보기

    [`Inspector.get_multi_pk_constraint()`](#sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_multi_pk_constraint")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_schema_names(*kw: Any*) → List[str]**
    모든 스키마 이름을 반환합니다.

    **매개변수:**
      ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_sequence_names(*schema: str | None = None*, *kw: Any*) → List[str]**
    schema의 모든 시퀀스 이름을 반환합니다.

    **매개변수:**
      - **schema** – 선택 사항이며, 기본이 아닌 스키마에서 이름을 가져옵니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_sorted_table_and_fkc_names(*schema: str | None = None*, *kw: Any*) → List[Tuple[str | None, List[Tuple[str, str | None]]]]**
    특정 스키마 안에서 참조되는, 의존성에 따라 정렬된 테이블 이름과 외래 키 제약 조건 이름을 반환합니다.

    이는 `(tablename, [(tname, fkname), (tname, fkname), ...])`의 2-튜플을 산출합니다. 이 튜플은 CREATE 순서의 테이블 이름과, 순환에 속하는 것으로 감지되지 않은 외래 키 제약 조건 이름을 묶은 것입니다. 마지막 요소는 `(None, [(tname, fkname), (tname, fkname), ..])`이며, 테이블 간 의존성을 바탕으로 사후에 별도의 CREATE 단계가 필요한 나머지 외래 키 제약 조건 이름으로 구성됩니다.

    **매개변수:**
      - **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    더 보기

    [`Inspector.get_table_names()`](#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")

    [`sort_tables_and_constraints()`](ddl.md#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints") - 이미 주어진 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 대해 작동하는 비슷한 메서드.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_table_comment(*table_name: str*, *schema: str | None = None*, *kw: Any*) → [ReflectedTableComment](#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")**
    `table_name`의 테이블 주석에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 `schema`가 주어지면 테이블 주석 정보를 [`ReflectedTableComment`](#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment")로 반환합니다.

    주석을 지원하지 않는 방언에서는 `NotImplementedError`가 발생합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      테이블 주석을 담은 딕셔너리입니다.

    더 보기

    [`Inspector.get_multi_table_comment()`](#sqlalchemy.engine.reflection.Inspector.get_multi_table_comment "sqlalchemy.engine.reflection.Inspector.get_multi_table_comment")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_table_names(*schema: str | None = None*, *kw: Any*) → List[str]**
    특정 스키마 안의 모든 테이블 이름을 반환합니다.

    이 이름은 뷰가 아니라 실제 테이블만일 것으로 예상됩니다. 뷰는 대신 [`Inspector.get_view_names()`](#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names") 메서드나 [`Inspector.get_materialized_view_names()`](#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names "sqlalchemy.engine.reflection.Inspector.get_materialized_view_names") 메서드를 사용하여 반환합니다.

    **매개변수:**
      - **schema** – 스키마 이름입니다. `schema`를 `None`으로 두면 데이터베이스의 기본 스키마를 사용하고, 그렇지 않으면 지정한 이름의 스키마를 검색합니다. 데이터베이스가 이름 있는 스키마를 지원하지 않는 경우 `schema`를 `None`으로 전달하지 않으면 동작이 정의되지 않습니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    더 보기

    [`Inspector.get_sorted_table_and_fkc_names()`](#sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names "sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names")

    [`MetaData.sorted_tables`](metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_table_options(*table_name: str*, *schema: str | None = None*, *kw: Any*) → Dict[str, Any]**
    주어진 이름의 테이블이 생성될 때 지정된 옵션의 딕셔너리를 반환합니다.

    현재 여기에는 MySQL 테이블과 Oracle Database 테이블에 적용되는 일부 옵션이 포함됩니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      테이블 옵션을 담은 dict입니다. 반환되는 키는 사용 중인 방언에 따라 다릅니다. 각 키에는 방언 이름이 접두사로 붙습니다.

    더 보기

    [`Inspector.get_multi_table_options()`](#sqlalchemy.engine.reflection.Inspector.get_multi_table_options "sqlalchemy.engine.reflection.Inspector.get_multi_table_options")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_temp_table_names(*kw: Any*) → List[str]**
    현재 바인드의 임시 테이블 이름 리스트를 반환합니다.

    이 메서드는 대부분의 방언에서 지원되지 않으며, 현재 Oracle Database, PostgreSQL, SQLite만 구현합니다.

    **매개변수:**
      ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_temp_view_names(*kw: Any*) → List[str]**
    현재 바인드의 임시 뷰 이름 리스트를 반환합니다.

    이 메서드는 대부분의 방언에서 지원되지 않으며, 현재 PostgreSQL과 SQLite만 구현합니다.

    **매개변수:**
      ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_unique_constraints(*table_name: str*, *schema: str | None = None*, *kw: Any*) → List[[ReflectedUniqueConstraint](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")]**
    `table_name`의 고유 제약 조건에 관한 정보를 반환합니다.

    문자열 `table_name`과 선택적 문자열 schema가 주어지면 고유 제약 조건 정보를 [`ReflectedUniqueConstraint`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint")의 리스트로 반환합니다.

    **매개변수:**
      - **table_name** – 테이블의 문자열 이름입니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - **schema** – 문자열 스키마 이름입니다. 생략하면 데이터베이스 연결의 기본 스키마를 사용합니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    **반환:**
      각각 고유 제약 조건의 정의를 나타내는 딕셔너리의 리스트입니다.

    더 보기

    [`Inspector.get_multi_unique_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_multi_unique_constraints")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_view_definition(*view_name: str*, *schema: str | None = None*, *kw: Any*) → str**
    `view_name`이라는 일반 뷰 또는 구체화된 뷰의 정의를 반환합니다.

    **매개변수:**
      - **view_name** – 뷰의 이름입니다.
      - **schema** – 선택 사항이며, 기본이 아닌 스키마에서 이름을 가져옵니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)get_view_names(*schema: str | None = None*, *kw: Any*) → List[str]**
    schema의 구체화되지 않은 모든 뷰 이름을 반환합니다.

    **매개변수:**
      - **schema** – 선택 사항이며, 기본이 아닌 스키마에서 이름을 가져옵니다. 특별한 따옴표 처리가 필요하면 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")을 사용하세요.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 2.0에서 변경: 이전에 이 리스트에 구체화된 뷰의 이름을 포함하던 방언(현재 PostgreSQL)에서 이 메서드는 더 이상 구체화된 뷰의 이름을 반환하지 않습니다. 대신 [`Inspector.get_materialized_view_names()`](#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names "sqlalchemy.engine.reflection.Inspector.get_materialized_view_names") 메서드를 사용해야 합니다.

    더 보기

    [`Inspector.get_materialized_view_names()`](#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names "sqlalchemy.engine.reflection.Inspector.get_materialized_view_names")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)has_index(*table_name: str*, *index_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    데이터베이스에 특정 인덱스 이름이 존재하는지 확인합니다.

    **매개변수:**
      - **table_name** – 인덱스가 속한 테이블의 이름
      - **index_name** – 확인할 인덱스의 이름
      - **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)has_multi_table(*table_names: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[str]*, *schema: str | None = None*, *kw: Any*) → Dict[TableKey, bool]**
    각 테이블 이름에 대해 백엔드에 주어진 이름의 테이블, 뷰 또는 임시 테이블이 있는지를 나타내는 dict를 반환합니다.

    **매개변수:**
      - **table_names** – 확인할 테이블 이름의 시퀀스입니다.
      - **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 2.1에 추가.

    더 보기

    [`Inspector.has_table()`](#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)has_schema(*schema_name: str*, *kw: Any*) → bool**
    백엔드에 주어진 이름의 스키마가 있으면 True를 반환합니다.

    **매개변수:**
      - **schema_name** – 확인할 스키마의 이름
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 2.0에 추가.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)has_sequence(*sequence_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    백엔드에 주어진 이름의 시퀀스가 있으면 True를 반환합니다.

    **매개변수:**
      - **sequence_name** – 확인할 시퀀스의 이름
      - **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 1.4에 추가.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)has_table(*table_name: str*, *schema: str | None = None*, *kw: Any*) → bool**
    백엔드에 주어진 이름의 테이블, 뷰 또는 임시 테이블이 있으면 True를 반환합니다.

    **매개변수:**
      - **table_name** – 확인할 테이블의 이름
      - **schema** – 기본 스키마가 아닌 경우 쿼리할 스키마 이름입니다.
      - ****kw** – 방언별 구현에 전달할 추가 키워드 인수입니다. 자세한 정보는 사용 중인 방언의 문서를 참고하세요.

    버전 1.4에 추가: - the [`Inspector.has_table()`](#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") method
    replaces the `Engine.has_table()` method.

    버전 2.0::에서 변경: [`Inspector.has_table()`](#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")은 이제 테이블과 비슷한 추가 객체의 확인을 공식적으로 지원합니다.

    - 모든 타입의 뷰(일반 또는 구체화)
    - 모든 종류의 임시 테이블

    이전에는 이 두 가지 확인이 공식적으로 명시되지 않았으며 방언마다 동작이 달랐습니다. 이제 방언 테스트 스위트에 이 모든 객체 타입에 대한 테스트가 포함되며, SQLAlchemy에 포함된 모든 방언이 이를 지원해야 합니다. 다만 서드파티 방언의 지원은 뒤처질 수 있습니다.

  ***attribute* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)info_cache*: Dict[Any, Any]***

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)reflect_table(*table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")*, *include_columns: Collection[str] | None*, *exclude_columns: Collection[str] = ()*, *resolve_fks: bool = True*, *_extend_on: Set[[Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")] | None = None*, *_reflect_info: _ReflectionInfo | None = None*) → None**
    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 주어지면 인트로스펙션을 바탕으로 그 내부 구성 요소를 불러옵니다.

    이는 대부분의 방언이 테이블 리플렉션을 만드는 데 사용하는 기반 메서드입니다. 직접 사용하는 방법은 다음과 같습니다:

    ```python
    from sqlalchemy import create_engine, MetaData, Table
    from sqlalchemy import inspect

    engine = create_engine("...")
    meta = MetaData()
    user_table = Table("user", meta)
    insp = inspect(engine)
    insp.reflect_table(user_table, None)
    ```

    버전 1.4에서 변경: `reflecttable`에서 `reflect_table`로 이름이 바뀌었습니다

    **매개변수:**
      - **table** – [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 인스턴스입니다.
      - **include_columns** – 리플렉션 과정에 포함할 문자열 열 이름의 리스트입니다. `None`이면 모든 열이 리플렉션됩니다.

  ***method* [`sqlalchemy.engine.reflection.Inspector.`](#sqlalchemy.engine.reflection.Inspector)sort_tables_on_foreign_key_dependency(*consider_schemas: Collection[str | None] = (None,)*, *kw: Any*) → List[Tuple[Tuple[str | None, str] | None, List[Tuple[Tuple[str | None, str], str | None]]]]**
    여러 스키마 안에서 참조되는, 의존성에 따라 정렬된 테이블 이름과 외래 키 제약 조건 이름을 반환합니다.

    이 메서드는 한 번에 하나의 스키마에 대해 작동하는 [`Inspector.get_sorted_table_and_fkc_names()`](#sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names "sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names")와 비교할 수 있습니다. 이 메서드는 여러 스키마를 한꺼번에 고려하는 일반화된 형태이며, 스키마 간 외래 키도 해석합니다.

    버전 2.0에 추가.

***class* sqlalchemy.engine.interfaces.ReflectedColumn**
  *상속 원본*: `builtins.dict`

  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedColumn`](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn") 구조는 `get_columns` 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [autoincrement](#sqlalchemy.engine.interfaces.ReflectedColumn.autoincrement) | 데이터베이스에 따라 다른 자동 증가 플래그입니다. |
  | [comment](#sqlalchemy.engine.interfaces.ReflectedColumn.comment) | 열에 주석이 있으면 그 주석입니다. 일부 방언만 이 키를 반환합니다 |
  | [computed](#sqlalchemy.engine.interfaces.ReflectedColumn.computed) | 이 열을 데이터베이스가 계산함을 나타냅니다. 일부 방언만 이 키를 반환합니다. |
  | [default](#sqlalchemy.engine.interfaces.ReflectedColumn.default) | SQL 문자열로 된 열 기본값 표현식 |
  | [dialect_options](#sqlalchemy.engine.interfaces.ReflectedColumn.dialect_options) | 리플렉션된 이 객체에 대해 감지된 추가 방언별 옵션 |
  | [identity](#sqlalchemy.engine.interfaces.ReflectedColumn.identity) | 이 열이 IDENTITY 열임을 나타냅니다. 일부 방언만 이 키를 반환합니다. |
  | [name](#sqlalchemy.engine.interfaces.ReflectedColumn.name) | 열 이름 |
  | [nullable](#sqlalchemy.engine.interfaces.ReflectedColumn.nullable) | 열이 NULL인지 NOT NULL인지를 나타내는 불리언 플래그 |
  | [type](#sqlalchemy.engine.interfaces.ReflectedColumn.type) | [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인스턴스로 표현된 열 타입입니다. |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)autoincrement*: NotRequired[bool]***
    데이터베이스에 따라 다른 자동 증가 플래그입니다.

    이 플래그는 열에 어떤 종류의 데이터베이스 측 “자동 증가” 플래그가 있는지를 나타냅니다. SQLAlchemy 안에서는 그런 플래그가 없는 다른 종류의 열도 “자동 증가” 열로 동작할 수 있습니다.

    “자동 증가”에 관한 자세한 배경은 [`Column.autoincrement`](metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")를 참고하세요.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)comment*: NotRequired[str | None]***
    열에 주석이 있으면 그 주석입니다. 일부 방언만 이 키를 반환합니다

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)computed*: NotRequired[[ReflectedComputed](#sqlalchemy.engine.interfaces.ReflectedComputed "sqlalchemy.engine.interfaces.ReflectedComputed")]***
    이 열을 데이터베이스가 계산함을 나타냅니다. 일부 방언만 이 키를 반환합니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)default*: str | None***
    SQL 문자열로 된 열 기본값 표현식

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)dialect_options*: NotRequired[Dict[str, Any]]***
    리플렉션된 이 객체에 대해 감지된 추가 방언별 옵션

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)identity*: NotRequired[[ReflectedIdentity](#sqlalchemy.engine.interfaces.ReflectedIdentity "sqlalchemy.engine.interfaces.ReflectedIdentity")]***
    이 열이 IDENTITY 열임을 나타냅니다. 일부 방언만 이 키를 반환합니다.

    버전 1.4에 추가: - added support for identity column reflection.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)name*: str***
    열 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)nullable*: bool***
    열이 NULL인지 NOT NULL인지를 나타내는 불리언 플래그

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedColumn.`](#sqlalchemy.engine.interfaces.ReflectedColumn)type*: [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]***
    [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인스턴스로 표현된 열 타입입니다.

***class* sqlalchemy.engine.interfaces.ReflectedComputed**
  *상속 원본*: `builtins.dict`

  [`Computed`](defaults.md#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소에 대응하는, 계산 열의 리플렉션된 요소를 나타냅니다.

  [`ReflectedComputed`](#sqlalchemy.engine.interfaces.ReflectedComputed "sqlalchemy.engine.interfaces.ReflectedComputed") 구조는 [`Inspector.get_columns()`](#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns") 메서드가 반환하는 [`ReflectedColumn`](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn") 구조의 일부입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [persisted](#sqlalchemy.engine.interfaces.ReflectedComputed.persisted) | 값을 테이블에 저장하는지, 필요할 때 계산하는지를 나타냅니다 |
  | [sqltext](#sqlalchemy.engine.interfaces.ReflectedComputed.sqltext) | 이 열을 생성하는 데 사용하는 표현식을 문자열 SQL 표현식으로 반환한 것 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedComputed.`](#sqlalchemy.engine.interfaces.ReflectedComputed)persisted*: NotRequired[bool]***
    값을 테이블에 저장하는지, 필요할 때 계산하는지를 나타냅니다

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedComputed.`](#sqlalchemy.engine.interfaces.ReflectedComputed)sqltext*: str***
    이 열을 생성하는 데 사용하는 표현식을 문자열 SQL 표현식으로 반환한 것

***class* sqlalchemy.engine.interfaces.ReflectedCheckConstraint**
  *상속 원본*: `builtins.dict`

  [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedCheckConstraint`](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint "sqlalchemy.engine.interfaces.ReflectedCheckConstraint") 구조는 [`Inspector.get_check_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [dialect_options](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint.dialect_options) | 이 체크 제약 조건에 대해 감지된 추가 방언별 옵션 |
  | [sqltext](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint.sqltext) | 체크 제약 조건의 SQL 표현식 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedCheckConstraint.`](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint)dialect_options*: NotRequired[Dict[str, Any]]***
    이 체크 제약 조건에 대해 감지된 추가 방언별 옵션

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedCheckConstraint.`](#sqlalchemy.engine.interfaces.ReflectedCheckConstraint)sqltext*: str***
    체크 제약 조건의 SQL 표현식

***class* sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint**
  *상속 원본*: `builtins.dict`

  [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedForeignKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint "sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint") 구조는 [`Inspector.get_foreign_keys()`](#sqlalchemy.engine.reflection.Inspector.get_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_foreign_keys") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [constrained_columns](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.constrained_columns) | 외래 키를 구성하는 로컬 열 이름 |
  | [options](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.options) | 이 외래 키 제약 조건에 대해 감지된 추가 옵션 |
  | [referred_columns](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.referred_columns) | `constrained_columns`에 대응하는 참조되는 열 이름 |
  | [referred_schema](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.referred_schema) | 참조되는 테이블의 스키마 이름 |
  | [referred_table](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.referred_table) | 참조되는 테이블의 이름 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint)constrained_columns*: List[str]***
    외래 키를 구성하는 로컬 열 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint)options*: NotRequired[Dict[str, Any]]***
    이 외래 키 제약 조건에 대해 감지된 추가 옵션

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint)referred_columns*: List[str]***
    `constrained_columns`에 대응하는 참조되는 열 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint)referred_schema*: str | None***
    참조되는 테이블의 스키마 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedForeignKeyConstraint)referred_table*: str***
    참조되는 테이블의 이름

***class* sqlalchemy.engine.interfaces.ReflectedIdentity**
  *상속 원본*: `builtins.dict`

  [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소에 대응하는, 열의 리플렉션된 IDENTITY 구조를 나타냅니다.

  [`ReflectedIdentity`](#sqlalchemy.engine.interfaces.ReflectedIdentity "sqlalchemy.engine.interfaces.ReflectedIdentity") 구조는 [`Inspector.get_columns()`](#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns") 메서드가 반환하는 [`ReflectedColumn`](#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn") 구조의 일부입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [always](#sqlalchemy.engine.interfaces.ReflectedIdentity.always) | identity 열의 타입 |
  | [cache](#sqlalchemy.engine.interfaces.ReflectedIdentity.cache) | 미리 계산되는 시퀀스의 향후 값의 수입니다. |
  | [cycle](#sqlalchemy.engine.interfaces.ReflectedIdentity.cycle) | maxvalue나 minvalue에 도달했을 때 시퀀스가 순환할 수 있게 합니다. |
  | [increment](#sqlalchemy.engine.interfaces.ReflectedIdentity.increment) | 시퀀스의 증가 값 |
  | [maxvalue](#sqlalchemy.engine.interfaces.ReflectedIdentity.maxvalue) | 시퀀스의 최댓값입니다. |
  | [minvalue](#sqlalchemy.engine.interfaces.ReflectedIdentity.minvalue) | 시퀀스의 최솟값입니다. |
  | [nomaxvalue](#sqlalchemy.engine.interfaces.ReflectedIdentity.nomaxvalue) | 시퀀스에 최댓값이 없습니다. |
  | [nominvalue](#sqlalchemy.engine.interfaces.ReflectedIdentity.nominvalue) | 시퀀스에 최솟값이 없습니다. |
  | [on_null](#sqlalchemy.engine.interfaces.ReflectedIdentity.on_null) | ON NULL을 나타냅니다 |
  | [order](#sqlalchemy.engine.interfaces.ReflectedIdentity.order) | true이면 ORDER 키워드를 렌더링합니다. |
  | [start](#sqlalchemy.engine.interfaces.ReflectedIdentity.start) | 시퀀스의 시작 인덱스 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)always*: bool***
    identity 열의 타입

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)cache*: int | None***
    미리 계산되는 시퀀스의 향후 값의 수입니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)cycle*: bool***
    maxvalue나 minvalue에 도달했을 때 시퀀스가 순환할 수 있게 합니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)increment*: int***
    시퀀스의 증가 값

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)maxvalue*: int***
    시퀀스의 최댓값입니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)minvalue*: int***
    시퀀스의 최솟값입니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)nomaxvalue*: bool***
    시퀀스에 최댓값이 없습니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)nominvalue*: bool***
    시퀀스에 최솟값이 없습니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)on_null*: bool***
    ON NULL을 나타냅니다

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)order*: bool***
    true이면 ORDER 키워드를 렌더링합니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIdentity.`](#sqlalchemy.engine.interfaces.ReflectedIdentity)start*: int***
    시퀀스의 시작 인덱스

***class* sqlalchemy.engine.interfaces.ReflectedIndex**
  *상속 원본*: `builtins.dict`

  [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedIndex`](#sqlalchemy.engine.interfaces.ReflectedIndex "sqlalchemy.engine.interfaces.ReflectedIndex") 구조는 [`Inspector.get_indexes()`](#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [column_names](#sqlalchemy.engine.interfaces.ReflectedIndex.column_names) | 인덱스가 참조하는 열 이름입니다. 이 리스트의 요소는 표현식인 경우 `None`이며, 그 표현식은 `expressions` 리스트에 반환됩니다. |
  | [column_sorting](#sqlalchemy.engine.interfaces.ReflectedIndex.column_sorting) | 열 이름이나 표현식을 정렬 키워드의 튜플에 대응시키는 선택적 dict이며, 키워드에는 `asc`, `desc`, `nulls_first`, `nulls_last`가 포함될 수 있습니다. |
  | [dialect_options](#sqlalchemy.engine.interfaces.ReflectedIndex.dialect_options) | 이 인덱스에 대해 감지된 추가 방언별 옵션입니다. |
  | [duplicates_constraint](#sqlalchemy.engine.interfaces.ReflectedIndex.duplicates_constraint) | 이 인덱스가 이 이름의 제약 조건을 반영하는지 나타냅니다 |
  | [expressions](#sqlalchemy.engine.interfaces.ReflectedIndex.expressions) | 인덱스를 구성하는 표현식입니다. 이 리스트가 있으면 일반 열 이름(`column_names`에도 있음)과 표현식(`column_names`에서는 `None`)을 모두 담습니다. |
  | [include_columns](#sqlalchemy.engine.interfaces.ReflectedIndex.include_columns) | 이를 지원하는 데이터베이스에서 INCLUDE 절에 포함할 열입니다. |
  | [name](#sqlalchemy.engine.interfaces.ReflectedIndex.name) | 인덱스 이름 |
  | [unique](#sqlalchemy.engine.interfaces.ReflectedIndex.unique) | 인덱스에 고유 플래그가 있는지 여부 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)column_names*: List[str | None]***
    인덱스가 참조하는 열 이름입니다. 이 리스트의 요소는 표현식인 경우 `None`이며, 그 표현식은 `expressions` 리스트에 반환됩니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)column_sorting*: NotRequired[Dict[str, Tuple[str]]]***
    열 이름이나 표현식을 정렬 키워드의 튜플에 대응시키는 선택적 dict이며, 키워드에는 `asc`, `desc`, `nulls_first`, `nulls_last`가 포함될 수 있습니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)dialect_options*: NotRequired[Dict[str, Any]]***
    이 인덱스에 대해 감지된 추가 방언별 옵션입니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)duplicates_constraint*: NotRequired[str | None]***
    이 인덱스가 이 이름의 제약 조건을 반영하는지 나타냅니다

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)expressions*: NotRequired[List[str]]***
    인덱스를 구성하는 표현식입니다. 이 리스트가 있으면 일반 열 이름(`column_names`에도 있음)과 표현식(`column_names`에서는 `None`)을 모두 담습니다.

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)include_columns*: NotRequired[List[str]]***
    이를 지원하는 데이터베이스에서 INCLUDE 절에 포함할 열입니다.

    버전 2.0부터 폐지됨: 레거시 값이며, `index_dict["dialect_options"]["<dialect name>_include"]`로 대체될 예정입니다

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)name*: str | None***
    인덱스 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedIndex.`](#sqlalchemy.engine.interfaces.ReflectedIndex)unique*: bool***
    인덱스에 고유 플래그가 있는지 여부

***class* sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint**
  *상속 원본*: `builtins.dict`

  [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedPrimaryKeyConstraint`](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint "sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint") 구조는 [`Inspector.get_pk_constraint()`](#sqlalchemy.engine.reflection.Inspector.get_pk_constraint "sqlalchemy.engine.reflection.Inspector.get_pk_constraint") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [constrained_columns](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint.constrained_columns) | 기본 키를 구성하는 열 이름 |
  | [dialect_options](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint.dialect_options) | 이 기본 키에 대해 감지된 추가 방언별 옵션 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint)constrained_columns*: List[str]***
    기본 키를 구성하는 열 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint.`](#sqlalchemy.engine.interfaces.ReflectedPrimaryKeyConstraint)dialect_options*: NotRequired[Dict[str, Any]]***
    이 기본 키에 대해 감지된 추가 방언별 옵션

***class* sqlalchemy.engine.interfaces.ReflectedUniqueConstraint**
  *상속 원본*: `builtins.dict`

  [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")에 대응하는 리플렉션된 요소를 나타내는 딕셔너리입니다.

  [`ReflectedUniqueConstraint`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint "sqlalchemy.engine.interfaces.ReflectedUniqueConstraint") 구조는 [`Inspector.get_unique_constraints()`](#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [column_names](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.column_names) | 고유 제약 조건을 구성하는 열 이름 |
  | [dialect_options](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.dialect_options) | 이 고유 제약 조건에 대해 감지된 추가 방언별 옵션 |
  | [duplicates_index](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.duplicates_index) | 이 고유 제약 조건이 이 이름의 인덱스와 중복되는지 나타냅니다 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint)column_names*: List[str]***
    고유 제약 조건을 구성하는 열 이름

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint)dialect_options*: NotRequired[Dict[str, Any]]***
    이 고유 제약 조건에 대해 감지된 추가 방언별 옵션

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedUniqueConstraint.`](#sqlalchemy.engine.interfaces.ReflectedUniqueConstraint)duplicates_index*: NotRequired[str | None]***
    이 고유 제약 조건이 이 이름의 인덱스와 중복되는지 나타냅니다

***class* sqlalchemy.engine.interfaces.ReflectedTableComment**
  *상속 원본*: `builtins.dict`

  `Table.comment` 어트리뷰트에 대응하는 리플렉션된 주석을 나타내는 딕셔너리입니다.

  [`ReflectedTableComment`](#sqlalchemy.engine.interfaces.ReflectedTableComment "sqlalchemy.engine.interfaces.ReflectedTableComment") 구조는 [`Inspector.get_table_comment()`](#sqlalchemy.engine.reflection.Inspector.get_table_comment "sqlalchemy.engine.reflection.Inspector.get_table_comment") 메서드가 반환합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [text](#sqlalchemy.engine.interfaces.ReflectedTableComment.text) | 주석의 텍스트 |

  ***attribute* [`sqlalchemy.engine.interfaces.ReflectedTableComment.`](#sqlalchemy.engine.interfaces.ReflectedTableComment)text*: str | None***
    주석의 텍스트

## 데이터베이스에 독립적인 타입으로 리플렉션하기

[`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.autoload_with`](metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table") 매개변수나 [`Inspector`](#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 [`Inspector.get_columns()`](#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns") 메서드를 사용하여 테이블의 열을 리플렉션하면, 데이터 타입은 대상 데이터베이스에 가능한 한 특정한 것이 됩니다. 즉 MySQL 데이터베이스에서 “integer” 데이터 타입을 리플렉션하면 타입은 “display_width” 같은 MySQL 전용 어트리뷰트를 포함하는 [`sqlalchemy.dialects.mysql.INTEGER`](../dialects/mysql.md#sqlalchemy.dialects.mysql.INTEGER "sqlalchemy.dialects.mysql.INTEGER") 클래스로 표현됩니다. 또는 PostgreSQL에서는 [`sqlalchemy.dialects.postgresql.INTERVAL`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL "sqlalchemy.dialects.postgresql.INTERVAL")이나 [`sqlalchemy.dialects.postgresql.ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 같은 PostgreSQL 전용 데이터 타입이 반환될 수 있습니다.

리플렉션에는 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 다른 공급업체의 데이터베이스로 옮기려는 사용 사례가 있습니다. 이 사용 사례에 맞게, 이러한 공급업체별 데이터 타입을 즉석에서 SQLAlchemy의 백엔드 독립적 데이터 타입, 위의 예에서는 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`Interval`](type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval"), [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 타입의 인스턴스로 변환하는 기법이 있습니다. 이는 [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트를 [`TypeEngine.as_generic()`](type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic") 메서드와 함께 사용하여 열 리플렉션을 가로채는 방식으로 수행할 수 있습니다.

MySQL에 다음 테이블이 있다고 합시다(MySQL을 고른 이유는 공급업체별 데이터 타입과 옵션이 많기 때문입니다).

```sql
CREATE TABLE IF NOT EXISTS my_table (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    data1 VARCHAR(50) CHARACTER SET latin1,
    data2 MEDIUMINT(4),
    data3 TINYINT(2)
)
```

위 테이블에는 MySQL 전용 정수 타입 `MEDIUMINT`와 `TINYINT`, 그리고 MySQL 전용 `CHARACTER SET` 옵션을 포함하는 `VARCHAR`가 있습니다. 이 테이블을 평범하게 리플렉션하면 이런 MySQL 전용 데이터 타입과 옵션을 포함하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 만들어집니다.

```pycon+sql
>>> from sqlalchemy import MetaData, Table, create_engine
>>> mysql_engine = create_engine("mysql+mysqldb://scott:tiger@localhost/test")
>>> metadata_obj = MetaData()
>>> my_mysql_table = Table("my_table", metadata_obj, autoload_with=mysql_engine)
```

위 예제는 위의 테이블 스키마를 새 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로 리플렉션합니다. 그런 다음 시연을 위해 [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 사용하여 MySQL 전용 “CREATE TABLE” 문을 출력할 수 있습니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> print(CreateTable(my_mysql_table).compile(mysql_engine))
CREATE TABLE my_table (
id INTEGER(11) NOT NULL AUTO_INCREMENT,
data1 VARCHAR(50) CHARACTER SET latin1,
data2 MEDIUMINT(4),
data3 TINYINT(2),
PRIMARY KEY (id)
)ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
```

위에서는 MySQL 전용 데이터 타입과 옵션이 유지되었습니다. 대신 특수 데이터 타입 [`sqlalchemy.dialects.mysql.MEDIUMINT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.MEDIUMINT "sqlalchemy.dialects.mysql.MEDIUMINT")와 [`sqlalchemy.dialects.mysql.TINYINT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TINYINT "sqlalchemy.dialects.mysql.TINYINT")를 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")로 교체하여 다른 데이터베이스 공급업체로 깔끔하게 옮길 수 있는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 원한다면, [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트를 사용하는 핸들러를 설정하여 이 테이블의 데이터 타입을 “일반화”하거나 원하는 방식으로 바꿀 수 있습니다. 사용자 정의 핸들러는 [`TypeEngine.as_generic()`](type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic") 메서드를 사용하여 이벤트 핸들러에 전달되는 열 딕셔너리 항목 안의 `"type"` 항목을 교체함으로써, 위의 MySQL 전용 타입 객체를 제네릭 타입 객체로 변환합니다. 이 딕셔너리의 형식은 [`Inspector.get_columns()`](#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")에서 설명합니다.

```pycon+sql
>>> from sqlalchemy import event
>>> metadata_obj = MetaData()

>>> @event.listens_for(metadata_obj, "column_reflect")
... def genericize_datatypes(inspector, tablename, column_dict):
...     column_dict["type"] = column_dict["type"].as_generic()

>>> my_generic_table = Table("my_table", metadata_obj, autoload_with=mysql_engine)
```

이제 제네릭이며 해당 데이터 타입에 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")를 사용하는 새 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 얻습니다. 이제 예를 들어 PostgreSQL 데이터베이스에 “CREATE TABLE” 문을 내보낼 수 있습니다.

```pycon+sql
>>> pg_engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test", echo=True)
>>> my_generic_table.create(pg_engine)
CREATE TABLE my_table (
    id SERIAL NOT NULL,
    data1 VARCHAR(50),
    data2 INTEGER,
    data3 INTEGER,
    PRIMARY KEY (id)
)
```

위에서 SQLAlchemy가 보통 다른 동작에 대해서도 괜찮은 추측을 한다는 점도 유의하세요. 예를 들어 MySQL `AUTO_INCREMENT` 지시어는 PostgreSQL에서 `SERIAL` 자동 증가 데이터 타입을 사용하여 가장 가깝게 표현됩니다.

버전 1.4에 추가: [`TypeEngine.as_generic()`](type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic") 메서드를 추가했으며, 편의를 위해 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 적용할 수 있도록 [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트의 사용도 개선했습니다.

## 리플렉션의 한계

리플렉션 과정은 관계형 데이터베이스에 표현된 정보만 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 다시 만든다는 점에 유의하는 것이 중요합니다. 이 과정은 정의상 데이터베이스에 실제로 저장되지 않은 스키마의 측면을 복원할 수 없습니다. 리플렉션에서 사용할 수 없는 상태에는 다음이 포함되지만 이에 국한되지는 않습니다.

- [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `default` 키워드를 사용하여 정의한 Python 함수나 SQL 표현식인 클라이언트 측 기본값(리플렉션을 통해 사용할 수 있는 `server_default`와는 별개라는 점에 유의하세요).
- 열 정보. 예를 들어 [`Column.info`](metadata.md#sqlalchemy.schema.Column.info "sqlalchemy.schema.Column.info") 딕셔너리에 넣었을 수 있는 데이터
- [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이나 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `.quote` 설정 값
- 특정 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 주어진 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 연관

또한 많은 경우 관계형 데이터베이스는 SQLAlchemy에서 지정한 것과 다른 형식으로 테이블 메타데이터를 보고합니다. 리플렉션에서 반환된 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 Python에서 정의한 원래 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 동일한 DDL을 만든다고 항상 신뢰할 수는 없습니다. 이런 일이 일어나는 영역에는 서버 기본값, 열과 연관된 시퀀스, 제약 조건과 데이터 타입에 관한 여러 특이한 점이 포함됩니다. 서버 측 기본값은 캐스트 지시어가 있는 상태로(보통 PostgreSQL은 `::<type>` 캐스트를 포함합니다), 또는 원래 지정한 것과 다른 따옴표 패턴으로 반환될 수 있습니다.

또 다른 범주의 한계에는 리플렉션이 부분적으로만 정의되었거나 아직 정의되지 않은 스키마 구조가 포함됩니다. 최근의 리플렉션 개선으로 뷰, 인덱스, 외래 키 옵션 같은 것을 리플렉션할 수 있게 되었습니다. 이 글을 쓰는 시점에 CHECK 제약 조건, 테이블 주석, 트리거 같은 구조는 리플렉션되지 않습니다.
