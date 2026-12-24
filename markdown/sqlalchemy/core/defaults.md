<!-- 원문: https://docs.sqlalchemy.org/en/21/core/defaults.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 열 INSERT/UPDATE 기본값

열의 INSERT 기본값과 UPDATE 기본값은, 어떤 행에 대해 INSERT 문이나 UPDATE 문이 진행될 때 **그 열에 대해 INSERT 문이나 UPDATE 문에 값이 제공되지 않은** 경우 그 행의 특정 열에 **기본값**을 만드는 함수를 가리킵니다. 즉 테이블에 “timestamp”라는 열이 있고 이 열의 값을 포함하지 않는 INSERT 문이 진행되면, INSERT 기본값은 “timestamp” 열에 INSERT될 값으로 사용할 현재 시각 같은 새 값을 만듭니다. 문에 이 열의 값이 포함되어 *있으면* 기본값은 적용되지 *않습니다*.

열 기본값은 [DDL](../glossary.md#term-DDL)에서 스키마와 함께 데이터베이스에 정의되는 서버 측 함수나 상수 값일 수도 있고, SQLAlchemy가 내보내는 INSERT 문이나 UPDATE 문 안에 직접 렌더링되는 SQL 표현식일 수도 있습니다. 데이터가 데이터베이스에 전달되기 전에 SQLAlchemy가 호출하는 클라이언트 측 Python 함수나 상수 값일 수도 있습니다.

참고

열 기본값 핸들러를, INSERT 문과 UPDATE 문이 호출될 때 문에 제공*되는* 들어오는 값을 가로채어 수정하는 구성 요소와 혼동하지 않아야 합니다. 후자는 [데이터 마샬링](../glossary.md#term-data-marshalling)이라고 하며, 열 값이 데이터베이스에 전송되기 전에 애플리케이션에 의해 어떤 방식으로든 수정되는 것입니다. SQLAlchemy는 이를 위해 [사용자 정의 데이터 타입](custom_types.md#types-typedecorator), [SQL 실행 이벤트](events.md#core-sql-events), 그리고 ORM의 [사용자 정의 검증기](../orm/mapped_attributes.md#simple-validators)와 [어트리뷰트 이벤트](../orm/events.md#orm-attribute-events)를 포함한 몇 가지 수단을 제공합니다. 열 기본값은 SQL [DML](../glossary.md#term-DML) 문에서 열에 **존재하는 값이 없을** 때에만 호출됩니다.

SQLAlchemy는 INSERT 문과 UPDATE 문 중에 존재하지 않는 값에 대해 일어나는 기본값 생성 함수에 관한 다양한 기능을 제공합니다. 선택지는 다음과 같습니다.

- INSERT 작업과 UPDATE 작업 중에 기본값으로 사용되는 스칼라 값
- INSERT 작업과 UPDATE 작업 시 실행되는 Python 함수
- INSERT 문에 포함되는(또는 일부 경우 미리 실행되는) SQL 표현식
- UPDATE 문에 포함되는 SQL 표현식
- INSERT 중에 사용되는 서버 측 기본값
- UPDATE 중에 사용되는 서버 측 트리거의 표식

모든 삽입/업데이트 기본값에 대한 일반 규칙은, 특정 열의 값이 `execute()` 매개변수로 전달되지 않은 경우에만 적용된다는 것입니다. 그렇지 않으면 주어진 값이 사용됩니다.

## 스칼라 기본값

가장 단순한 종류의 기본값은 열의 기본값으로 사용되는 스칼라 값입니다:

```python
Table("mytable", metadata_obj, Column("somecolumn", Integer, default=12))
```

위에서 다른 값이 제공되지 않으면 INSERT 중에 값 “12”가 열 값으로 바인딩됩니다.

스칼라 값은 UPDATE 문과도 연관시킬 수 있지만, UPDATE 문은 보통 동적 기본값을 찾으므로 그다지 흔하지 않습니다:

```python
Table("mytable", metadata_obj, Column("somecolumn", Integer, onupdate=25))
```

## Python에서 실행되는 함수

[`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 키워드 인수와 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 키워드 인수는 Python 함수도 받습니다. 이 함수들은 그 열에 다른 값이 제공되지 않으면 삽입이나 업데이트 시점에 호출되며, 반환된 값이 열의 값으로 사용됩니다. 아래는 기본 키 열에 증가하는 카운터를 할당하는 조잡한 “시퀀스”를 보여 줍니다:

```python
# a function which counts upwards
i = 0

def mydefault():
    global i
    i += 1
    return i

t = Table(
    "mytable",
    metadata_obj,
    Column("id", Integer, primary_key=True, default=mydefault),
)
```

실제 “증가하는 시퀀스” 동작에는 보통 시퀀스 객체나 다른 자동 증가 기능을 포함할 수 있는 데이터베이스의 내장 기능을 사용해야 한다는 점에 유의하세요. 기본 키 열의 경우 SQLAlchemy는 대부분 이 기능을 자동으로 사용합니다. 표준 기본 키 생성 기법에 관한 배경은 [`Column.autoincrement`](metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 플래그를 포함한 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 API 문서와, 이 장 뒷부분의 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 관한 섹션을 참고하세요.

onupdate를 보이기 위해 Python `datetime` 함수 `now`를 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 어트리뷰트에 할당합니다:

```python
import datetime

t = Table(
    "mytable",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    # define 'last_updated' to be populated with datetime.now()
    Column("last_updated", DateTime, onupdate=datetime.datetime.now),
)
```

update 문이 실행되고 `last_updated`에 값이 전달되지 않으면, `datetime.datetime.now()` Python 함수가 실행되고 반환 값이 `last_updated`의 값으로 사용됩니다. `now`를 호출하지 않고 함수 자체로 제공한다는 점(즉 뒤에 괄호가 없음)에 주목하세요. SQLAlchemy는 문이 실행되는 시점에 함수를 실행합니다.

### 컨텍스트에 따라 달라지는 기본값 함수

[`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")가 사용하는 Python 함수는 값을 결정하기 위해 현재 문의 컨텍스트를 사용할 수도 있습니다. 문의 context는 원본 표현식, 연관된 매개변수, 커서를 포함하여 실행 중인 문에 관한 모든 정보를 담은 내부 SQLAlchemy 객체입니다. 기본값 생성과 관련하여 이 컨텍스트의 일반적인 사용 사례는 행에 삽입되거나 업데이트되는 다른 값에 접근하는 것입니다. 컨텍스트에 접근하려면 단일 `context` 인수를 받는 함수를 제공하세요:

```python
def mydefault(context):
    return context.get_current_parameters()["counter"] + 12

t = Table(
    "mytable",
    metadata_obj,
    Column("counter", Integer),
    Column("counter_plus_twelve", Integer, default=mydefault, onupdate=mydefault),
)
```

위의 기본값 생성 함수는 `counter_plus_twelve`의 값이 달리 제공되지 않은 모든 INSERT 문과 UPDATE 문에서 실행되도록 적용되며, 값은 실행에서 `counter` 열에 있는 값에 숫자 12를 더한 것이 됩니다.

[`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 여러 매개변수 집합을 전달하는 등 “executemany” 스타일로 실행되는 단일 문의 경우, 사용자 정의 함수는 매개변수 집합마다 한 번씩 호출됩니다. 여러 값을 가진 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소(예: [`Insert.values()`](dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드를 통해 둘 이상의 VALUES 절이 설정된 경우)의 사용 사례에서도 사용자 정의 함수는 매개변수 집합마다 한 번씩 호출됩니다.

함수가 호출될 때 컨텍스트 객체([`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")의 서브클래스)에서 특별한 메서드 [`DefaultExecutionContext.get_current_parameters()`](internals.md#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters")를 사용할 수 있습니다. 이 메서드는 INSERT 문이나 UPDATE 문의 전체 값 집합을 나타내는, 열 키를 값에 대응시키는 딕셔너리를 반환합니다. 여러 값을 가진 INSERT 구성 요소의 경우, 개별 VALUES 절에 대응하는 매개변수의 부분집합이 전체 매개변수 딕셔너리에서 분리되어 단독으로 반환됩니다.

## 클라이언트가 호출하는 SQL 표현식

[`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 키워드와 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 키워드에는 SQL 표현식도 전달할 수 있으며, 이는 대부분의 경우 INSERT 문이나 UPDATE 문 안에 인라인으로 렌더링됩니다:

```python
t = Table(
    "mytable",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    # define 'create_date' to default to now()
    Column("create_date", DateTime, default=func.now()),
    # define 'key' to pull its default from the 'keyvalues' table
    Column(
        "key",
        String(20),
        default=select(keyvalues.c.key).where(keyvalues.c.type="type1"),
    ),
    # define 'last_modified' to use the current_timestamp SQL function on update
    Column("last_modified", DateTime, onupdate=func.utc_timestamp()),
)
```

위에서 `create_date` 열은 INSERT 문 중에 `now()` SQL 함수(백엔드에 따라 대부분의 경우 `NOW()`나 `CURRENT_TIMESTAMP`로 컴파일됩니다)의 결과로 채워지고, `key` 열은 다른 테이블에 대한 SELECT 서브쿼리의 결과로 채워집니다. `last_modified` 열은 이 테이블에 대해 UPDATE 문이 내보내질 때 SQL `UTC_TIMESTAMP()` MySQL 함수의 값으로 채워집니다.

참고

`func` 구성 요소로 SQL 함수를 사용할 때는 `func.now()`처럼 괄호를 붙여 이름 있는 함수를 “호출”합니다. 이는 `datetime.datetime` 같은 Python 콜러블을 기본값으로 지정할 때 함수 자체를 전달하고 직접 호출하지 않는 것과 다릅니다. SQL 함수의 경우 `func.now()`를 호출하면 내보내지는 SQL에 “NOW” 함수를 렌더링할 SQL 표현식 객체가 반환됩니다.

[`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.onupdate`](metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column")로 지정한 기본값 및 업데이트 SQL 표현식은 INSERT 문이나 UPDATE 문이 일어날 때 SQLAlchemy가 명시적으로 호출하며, 아래에 나열한 특정 경우를 제외하면 보통 DML 문 안에 인라인으로 렌더링됩니다. 이는 “CREATE TABLE” 문의 일부처럼 테이블의 DDL 정의에 속하는 “서버 측” 기본값과 다르며, 후자가 더 흔할 것입니다. 서버 측 기본값은 다음 섹션 [서버가 호출하는 DDL 명시적 기본값 표현식](#server-defaults)를 참고하세요.

[`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")가 나타내는 SQL 표현식을 기본 키 열에 사용할 때, SQLAlchemy가 기본값 생성 SQL 함수를 “미리 실행”해야 하는 경우가 있습니다. 즉 함수가 별도의 SELECT 문에서 호출되고 결과 값이 INSERT에 매개변수로 전달됩니다. 이는 기본 키 값을 반환하도록 요청받은 INSERT 문에서 RETURNING이나 `cursor.lastrowid`를 사용할 수 없을 때 기본 키 열에 대해서만 일어납니다. [`insert.inline`](dml.md#sqlalchemy.sql.expression.insert.params.inline "sqlalchemy.sql.expression.insert") 플래그를 지정하는 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소는 항상 기본값 표현식을 인라인으로 렌더링합니다.

문이 단일 매개변수 집합으로 실행되면(즉 “executemany” 스타일 실행이 아니면), 반환되는 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에는 인라인으로 실행된 기본값을 가진 모든 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 리스트를 담은 컬렉션이 있으며, [`CursorResult.postfetch_cols()`](connections.md#sqlalchemy.engine.CursorResult.postfetch_cols "sqlalchemy.engine.CursorResult.postfetch_cols")를 통해 접근할 수 있습니다. 비슷하게, 미리 실행된 모든 Python 표현식과 SQL 표현식을 포함하여 문에 바인딩된 모든 매개변수는 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 [`CursorResult.last_inserted_params()`](connections.md#sqlalchemy.engine.CursorResult.last_inserted_params "sqlalchemy.engine.CursorResult.last_inserted_params") 컬렉션이나 [`CursorResult.last_updated_params()`](connections.md#sqlalchemy.engine.CursorResult.last_updated_params "sqlalchemy.engine.CursorResult.last_updated_params") 컬렉션에 있습니다. [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 컬렉션은 삽입된 행의 기본 키 값 리스트를 담습니다(단일 열 기본 키와 복합 열 기본 키가 같은 형식으로 표현되도록 리스트를 사용합니다).

## 서버가 호출하는 DDL 명시적 기본값 표현식

SQL 표현식 기본값의 변형으로 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")가 있으며, 이는 [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 작업 중에 CREATE TABLE 문에 놓입니다.

```python+sql
t = Table(
    "test",
    metadata_obj,
    Column("abc", String(20), server_default="abc"),
    Column("created_at", DateTime, server_default=func.sysdate()),
    Column("index_value", Integer, server_default=text("0")),
)
```

위 테이블에 대한 생성 호출은 다음을 만듭니다.

```sql
CREATE TABLE test (
    abc varchar(20) default 'abc',
    created_at datetime default sysdate,
    index_value integer default 0
)
```

위 예제는 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")의 두 가지 전형적인 사용 사례, 즉 SQL 함수(위 예제의 SYSDATE)와 서버 측 상수 값(위 예제의 정수 “0”)을 보여 줍니다. SQLAlchemy는 보통 이런 값에 따옴표 처리나 이스케이프를 수행하지 않으므로, 리터럴 SQL 값에는 원시 값을 전달하는 대신 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하는 것이 좋습니다.

클라이언트가 생성하는 표현식처럼 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")도 일반적으로 SQL 표현식을 수용할 수 있지만, 이는 보통 단순한 함수와 표현식일 것으로 예상되며 포함된 SELECT 같은 더 복잡한 경우는 아닐 것으로 예상됩니다.

## 암묵적으로 생성되는 값, 타임스탬프, 트리거되는 열 표시하기

일부 플랫폼의 TIMESTAMP 열에서 볼 수 있는 것과 같은 데이터베이스별 자동 생성 동작이나, INSERT 또는 UPDATE 시 호출되어 새 값을 생성하는 사용자 정의 트리거처럼, 다른 서버 측 데이터베이스 메커니즘을 바탕으로 INSERT나 UPDATE 시 새 값을 생성하는 열은 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 표식으로 사용하여 나타낼 수 있습니다:

```python
from sqlalchemy.schema import FetchedValue

t = Table(
    "test",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("abc", TIMESTAMP, server_default=FetchedValue()),
    Column("def", String(20), server_onupdate=FetchedValue()),
)
```

[`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 표시는 CREATE TABLE에 렌더링되는 DDL에 영향을 주지 않습니다. 대신 INSERT 문이나 UPDATE 문 과정에서 데이터베이스가 새 값을 채울 열로 표시하며, 이를 지원하는 데이터베이스에서는 열이 문의 RETURNING 절이나 OUTPUT 절에 포함되어야 함을 나타내는 데 사용할 수 있습니다. 그러면 SQLAlchemy ORM 같은 도구가 그런 작업 후에 열의 값을 얻는 방법을 알기 위해 이 표식을 사용합니다. 특히 `ValuesBase.return_defaults()` 메서드를 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소나 [`Update`](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소와 함께 사용하여 이 값들을 반환해야 함을 나타낼 수 있습니다.

ORM에서 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용하는 방법에 관한 자세한 내용은 [서버가 생성한 기본값 가져오기](../orm/persistence_techniques.md#orm-server-defaults)를 참고하세요.

경고

[`Column.server_onupdate`](metadata.md#sqlalchemy.schema.Column.params.server_onupdate "sqlalchemy.schema.Column") 지시어는 현재 MySQL의 “ON UPDATE CURRENT_TIMESTAMP()” 절을 만들지 **않습니다**. 이 절을 만드는 방법에 관한 배경은 [MySQL / MariaDB의 explicit_defaults_for_timestamp를 위한 ON UPDATE CURRENT TIMESTAMP 렌더링](../dialects/mysql.md#mysql-timestamp-onupdate)를 참고하세요.

더 보기

[서버가 생성한 기본값 가져오기](../orm/persistence_techniques.md#orm-server-defaults)

## 시퀀스 정의하기

SQLAlchemy는 “열 기본값”의 특수한 경우로 간주되는 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 사용하여 데이터베이스 시퀀스를 나타냅니다. 이는 시퀀스를 명시적으로 지원하는 데이터베이스에서만 효과가 있으며, SQLAlchemy에 포함된 방언 중에는 PostgreSQL, Oracle Database, MS SQL Server, MariaDB가 해당합니다. 그 외에는 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체가 무시됩니다.

팁

새로운 데이터베이스 엔진에서는 정수 기본 키 값을 생성할 때 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")보다 [`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소를 우선하는 것이 좋습니다. 이 구성 요소에 관한 배경은 [Identity 열(GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY)](#identity-ddl) 섹션을 참고하세요.

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 INSERT 작업 중에 사용할 “기본값” 생성기로 어떤 열에든 둘 수 있으며, 원하면 UPDATE 작업 중에 작동하도록 구성할 수도 있습니다. 가장 흔하게는 단일 정수 기본 키 열과 함께 사용합니다:

```python
table = Table(
    "cartitems",
    metadata_obj,
    Column(
        "cart_id",
        Integer,
        Sequence("cart_id_seq", start=1),
        primary_key=True,
    ),
    Column("description", String(40)),
    Column("createdate", DateTime()),
)
```

위에서 테이블 `cartitems`는 `cart_id_seq`라는 시퀀스와 연관되어 있습니다. 위 테이블에 대해 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 호출하면 다음이 포함됩니다.

```sql
CREATE SEQUENCE cart_id_seq START WITH 1

CREATE TABLE cartitems (
  cart_id INTEGER NOT NULL,
  description VARCHAR(40),
  createdate TIMESTAMP WITHOUT TIME ZONE,
  PRIMARY KEY (cart_id)
)
```

팁

명시적 스키마 이름을 가진 테이블을 사용할 때([스키마 이름 지정하기](metadata.md#schema-table-schema-name)에서 자세히 설명), [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 구성된 스키마는 포함된 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 자동으로 공유되지 **않습니다**. 대신 [`Sequence.schema`](#sqlalchemy.schema.Sequence.params.schema "sqlalchemy.schema.Sequence")를 지정하세요:

```python
Sequence("cart_id_seq", start=1, schema="some_schema")
```

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 사용 중인 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 설정을 자동으로 사용하게 할 수도 있습니다. 배경은 [시퀀스를 MetaData와 연관시키기](#sequence-metadata)를 참고하세요.

`cart_id` 열에 명시적 값을 전달하지 않고 `cartitems` 테이블에 대해 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") DML 구성 요소를 호출하면, 참여하는 백엔드에서 `cart_id_seq` 시퀀스를 사용하여 값을 생성합니다. 보통 시퀀스 함수는 INSERT 문 안에 포함되며, 새로 생성된 값을 Python 프로세스로 반환할 수 있도록 RETURNING과 결합됩니다.

```sql
INSERT INTO cartitems (cart_id, description, createdate)
VALUES (next_val(cart_id_seq), 'some description', '2015-10-15 12:00:15')
RETURNING cart_id
```

[`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 사용하여 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 호출할 때, [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하여 생성된 것을 포함하되 이에 국한되지 않는 새로 생성된 기본 키 식별자는 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트를 사용하여 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 구성 요소에서 얻을 수 있습니다.

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 **Python 측** 기본값 생성기로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관되면, [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용하여 일련의 테이블에 대한 DDL을 생성할 때처럼 소유하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 비슷한 DDL이 내보내질 때 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에도 “CREATE SEQUENCE” DDL과 “DROP SEQUENCE” DDL이 적용됩니다.

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 구성 요소와 직접 연관시킬 수도 있습니다. 이렇게 하면 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 한 번에 둘 이상의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 사용할 수 있고 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수도 상속할 수 있습니다. 배경은 [시퀀스를 MetaData와 연관시키기](#sequence-metadata) 섹션을 참고하세요.

### SERIAL 열에 시퀀스 연관시키기

PostgreSQL의 SERIAL 데이터 타입은 CREATE TABLE이 내보내질 때 PostgreSQL 시퀀스가 암묵적으로 생성됨을 뜻하는 자동 증가 타입입니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 지정된 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소는 [`Sequence.optional`](#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 매개변수에 `True` 값을 지정하여 이 특정한 경우에 사용되지 않아야 함을 나타낼 수 있습니다. 이를 통해 주어진 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 대안적인 기본 키 생성 시스템이 없는 백엔드에서는 사용하되, 특정 열에 대해 시퀀스를 자동으로 생성하는 PostgreSQL 같은 백엔드에서는 무시할 수 있습니다:

```python
table = Table(
    "cartitems",
    metadata_obj,
    Column(
        "cart_id",
        Integer,
        # use an explicit Sequence where available, but not on
        # PostgreSQL where SERIAL will be used
        Sequence("cart_id_seq", start=1, optional=True),
        primary_key=True,
    ),
    Column("description", String(40)),
    Column("createdate", DateTime()),
)
```

위 예제에서 PostgreSQL의 `CREATE TABLE`은 `cart_id` 열에 `SERIAL` 데이터 타입을 사용하며 `cart_id_seq` 시퀀스는 무시됩니다. 그러나 Oracle Database에서는 `cart_id_seq` 시퀀스가 명시적으로 생성됩니다.

팁

SERIAL과 SEQUENCE의 이 특정한 상호 작용은 상당히 레거시이며, 다른 경우와 마찬가지로 대신 [`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")를 사용하면 지원되는 모든 백엔드에서 단순히 `IDENTITY`를 사용하도록 작업이 간단해집니다.

### 시퀀스를 단독으로 실행하기

SEQUENCE는 SQL의 일급 스키마 객체이며 데이터베이스에서 독립적으로 값을 생성하는 데 사용할 수 있습니다. [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체가 있으면 SQL 실행 메서드에 직접 전달하여 “다음 값” 명령으로 호출할 수 있습니다:

```python
with my_engine.connect() as conn:
    seq = Sequence("some_sequence", start=1)
    nextid = conn.execute(seq)
```

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 “다음 값” 함수를 SELECT나 INSERT 같은 SQL 문 안에 포함하려면 [`Sequence.next_value()`](#sqlalchemy.schema.Sequence.next_value "sqlalchemy.schema.Sequence.next_value") 메서드를 사용하세요. 이 메서드는 문 컴파일 시점에 대상 백엔드에 적절한 SQL 함수를 렌더링합니다.

```pycon+sql
>>> my_seq = Sequence("some_sequence", start=1)
>>> stmt = select(my_seq.next_value())
>>> print(stmt.compile(dialect=postgresql.dialect()))
SELECT nextval('some_sequence') AS next_value_1
```

### 시퀀스를 MetaData와 연관시키기

임의의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 연관시킬 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 경우, [`Sequence.metadata`](#sqlalchemy.schema.Sequence.params.metadata "sqlalchemy.schema.Sequence") 매개변수를 사용하여 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 특정 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관시킬 수 있습니다:

```python
seq = Sequence("my_general_seq", metadata=metadata_obj, start=1)
```

그런 다음 이 시퀀스를 평소와 같은 방식으로 열과 연관시킬 수 있습니다:

```python
table = Table(
    "cartitems",
    metadata_obj,
    seq,
    Column("description", String(40)),
    Column("createdate", DateTime()),
)
```

위 예제에서 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체는 단독으로 존재하거나 테이블 간에 공유될 수 있는 독립적인 스키마 구성 요소로 취급됩니다.

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 명시적으로 연관시키면 다음과 같은 동작을 사용할 수 있습니다.

- [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 대상 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 지정된 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 상속하며, 이는 CREATE / DROP DDL의 생성뿐 아니라 SQL 문에서 [`Sequence.next_value()`](#sqlalchemy.schema.Sequence.next_value "sqlalchemy.schema.Sequence.next_value") 함수가 렌더링되는 방식에도 영향을 줍니다.
- [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 구성원인 어떤 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") / [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과도 연관되어 있지 않더라도, [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드와 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드는 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 대해 CREATE / DROP을 내보냅니다.

### 시퀀스를 서버 측 기본값으로 연관시키기

참고

다음 기법은 PostgreSQL 데이터베이스에서만 작동하는 것으로 알려져 있습니다. Oracle Database에서는 작동하지 않습니다.

앞선 섹션에서는 **Python 측 기본값 생성기**로 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관시키는 방법을 보였습니다:

```python
Column(
    "cart_id",
    Integer,
    Sequence("cart_id_seq", metadata=metadata_obj, start=1),
    primary_key=True,
)
```

위의 경우 관련 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 CREATE / DROP이 적용될 때 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에도 자동으로 CREATE SEQUENCE / DROP SEQUENCE DDL이 적용됩니다. 그러나 CREATE TABLE이 내보내질 때 시퀀스가 열의 서버 측 기본값으로 존재하지는 **않습니다**.

시퀀스를 서버 측 기본값으로 사용하려면, 즉 SQL 명령줄에서 테이블에 INSERT 명령을 내보내더라도 적용되게 하려면, [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수를 [`Sequence.next_value()`](#sqlalchemy.schema.Sequence.next_value "sqlalchemy.schema.Sequence.next_value") 메서드로 얻을 수 있는 시퀀스의 값 생성 함수와 함께 사용할 수 있습니다. 아래에서는 같은 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 Python 측 기본값 생성기와 서버 측 기본값 생성기 모두로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관시키는 것을 보입니다:

```python
cart_id_seq = Sequence("cart_id_seq", metadata=metadata_obj, start=1)
table = Table(
    "cartitems",
    metadata_obj,
    Column(
        "cart_id",
        Integer,
        cart_id_seq,
        server_default=cart_id_seq.next_value(),
        primary_key=True,
    ),
    Column("description", String(40)),
    Column("createdate", DateTime()),
)
```

또는 ORM에서는 다음과 같습니다:

```python
class CartItem(Base):
    __tablename__ = "cartitems"

    cart_id_seq = Sequence("cart_id_seq", metadata=Base.metadata, start=1)
    cart_id = Column(
        Integer, cart_id_seq, server_default=cart_id_seq.next_value(), primary_key=True
    )
    description = Column(String(40))
    createdate = Column(DateTime)
```

“CREATE TABLE” 문이 내보내지면 PostgreSQL에서는 다음과 같이 내보내집니다.

```sql
CREATE TABLE cartitems (
    cart_id INTEGER DEFAULT nextval('cart_id_seq') NOT NULL,
    description VARCHAR(40),
    createdate TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (cart_id)
)
```

[`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 Python 측 기본값 생성 컨텍스트와 서버 측 기본값 생성 컨텍스트 모두에 두면 “기본 키 가져오기” 로직이 모든 경우에 작동하게 됩니다. 보통 시퀀스를 사용할 수 있는 데이터베이스는 INSERT 문에 대한 RETURNING도 지원하며, SQLAlchemy는 이 문을 내보낼 때 이를 자동으로 사용합니다. 그러나 특정 삽입에 RETURNING을 사용하지 않으면 SQLAlchemy는 INSERT 문 자체의 밖에서 시퀀스를 “미리 실행”하는 것을 선호하며, 이는 시퀀스가 Python 측 기본값 생성 함수로 포함된 경우에만 작동합니다.

이 예제는 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 둘러싸는 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와도 직접 연관시키며, 이 역시 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 기본 스키마(있는 경우)를 포함한 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션의 매개변수와 완전히 연관되게 합니다.

더 보기

[시퀀스/SERIAL/IDENTITY](../dialects/postgresql.md#postgresql-sequences) - PostgreSQL 방언 문서에 있음

[RETURNING 지원](../dialects/oracle.md#oracle-returning) - Oracle Database 방언 문서에 있음

## 계산 열(GENERATED ALWAYS AS)

[`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소를 사용하면 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 DDL에서 “GENERATED ALWAYS AS” 열, 즉 데이터베이스 서버가 값을 계산하는 열로 선언할 수 있습니다. 이 구성 요소는 [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")와 비슷한 방식으로, 보통 문자열이나 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하여 텍스트로 선언한 SQL 표현식을 받습니다. 그러면 데이터베이스 서버가 행 안의 열 값을 결정하기 위해 SQL 표현식을 해석합니다.

예:

```python
from sqlalchemy import Table, Column, MetaData, Integer, Computed

metadata_obj = MetaData()

square = Table(
    "square",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("side", Integer),
    Column("area", Integer, Computed("side * side")),
    Column("perimeter", Integer, Computed("4 * side")),
)
```

PostgreSQL 18 백엔드 [[1]](#pgnote)에서 실행할 때 `square` 테이블의 DDL은 다음과 같습니다.

```sql
CREATE TABLE square (
    id SERIAL NOT NULL,
    side INTEGER,
    area INTEGER GENERATED ALWAYS AS (side * side),
    perimeter INTEGER GENERATED ALWAYS AS (4 * side),
    PRIMARY KEY (id)
)
```

값이 INSERT와 UPDATE 시 저장되는지, 가져올 때 계산되는지는 데이터베이스의 구현 세부 사항입니다. 전자는 “stored”, 후자는 “virtual”이라고 합니다. 일부 데이터베이스 구현은 둘 다 지원하지만, 어떤 구현은 둘 중 하나만 지원합니다. DDL에 “STORED” 키워드나 “VIRTUAL” 키워드를 렌더링해야 하는지 나타내기 위해 선택적 [`Computed.persisted`](#sqlalchemy.schema.Computed.params.persisted "sqlalchemy.schema.Computed") 플래그를 `True` 또는 `False`로 지정할 수 있습니다. 그러나 대상 백엔드가 키워드를 지원하지 않으면 오류가 발생합니다. 설정하지 않고 두면 대상 백엔드에서 작동하는 기본값을 사용합니다.

[`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소는 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 객체의 서브클래스이며, 대상 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 “서버 기본값” 생성기이자 “서버 onupdate” 생성기로 자신을 설정합니다. 즉 INSERT 문과 UPDATE 문이 생성될 때 기본값을 생성하는 열로 취급되며, ORM을 사용할 때 값을 생성하는 열로서 가져오게 됩니다. 여기에는 RETURNING을 지원하고 생성된 값을 즉시 가져와야 하는 데이터베이스에서 RETURNING 절의 일부가 된다는 것도 포함됩니다.

참고

[`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소로 정의된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 서버가 적용하는 값 외에 어떤 값도 저장할 수 없습니다. INSERT나 UPDATE에서 이런 열에 기록할 값이 전달되면 현재 SQLAlchemy의 동작은 값을 무시하는 것입니다.

“GENERATED ALWAYS AS”는 현재 다음에서 지원되는 것으로 알려져 있습니다.

- MySQL 버전 5.7 이상
- MariaDB 10.x 시리즈 이상
- PostgreSQL 버전 12부터 [[1]](#pgnote)
- Oracle Database - 다만 UPDATE와 함께 RETURNING이 올바르게 작동하지 않는다는 주의 사항이 있습니다(계산 열을 포함하는 UPDATE..RETURNING이 렌더링될 때 이런 취지의 경고가 표시됩니다)
- Microsoft SQL Server
- SQLite 버전 3.31부터

[`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed")를 지원되지 않는 백엔드에서 사용할 때, 대상 방언이 이를 지원하지 않으면 구성 요소를 렌더링하려고 할 때 [`CompileError`](exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. 그렇지 않고 방언은 지원하지만 사용 중인 특정 데이터베이스 서버 버전이 지원하지 않으면, DDL이 데이터베이스에 내보내질 때 [`DBAPIError`](exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 서브클래스, 보통 [`OperationalError`](exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError")가 발생합니다.

더 보기

[`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") - [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대한 GENERATED ALWAYS AS 구문을 만듭니다

[1]
([1](#id1),[2](#id2))

[계산 열(GENERATED ALWAYS AS)](../dialects/postgresql.md#postgresql-computed-column-notes) - PostgreSQL 18부터의 동작 변경을 포함한 PostgreSQL의 GENERATED ALWAYS AS에 관한 참고 사항

## Identity 열(GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY)

버전 1.4에 추가.

[`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소를 사용하면 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 identity 열로 선언하고 DDL에서 “GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY”로 렌더링할 수 있습니다. identity 열의 값은 증가하는(또는 감소하는) 시퀀스를 사용하여 데이터베이스 서버가 자동으로 생성합니다. 이 구성 요소는 데이터베이스 동작을 제어하는 옵션 대부분을 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 공유합니다.

예:

```python
from sqlalchemy import Table, Column, MetaData, Integer, Identity, String

metadata_obj = MetaData()

data = Table(
    "data",
    metadata_obj,
    Column("id", Integer, Identity(start=42, cycle=True), primary_key=True),
    Column("data", String),
)
```

PostgreSQL 12 백엔드에서 실행할 때 `data` 테이블의 DDL은 다음과 같습니다.

```sql
CREATE TABLE data (
    id INTEGER GENERATED BY DEFAULT AS IDENTITY (START WITH 42 CYCLE) NOT NULL,
    data VARCHAR,
    PRIMARY KEY (id)
)
```

문에 `id` 열의 값이 이미 포함되어 있지 않으면 데이터베이스는 삽입 시 `42`부터 시작하여 `id` 열의 값을 생성합니다. identity 열은 백엔드에 따라 문과 함께 전달된 값을 무시하거나 오류를 발생시키면서, 데이터베이스가 열의 값을 생성하도록 요구할 수도 있습니다. 이 모드를 활성화하려면 [`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소에서 매개변수 [`Identity.always`](#sqlalchemy.schema.Identity.params.always "sqlalchemy.schema.Identity")를 `True`로 설정하세요. 이 매개변수를 포함하도록 앞선 예제를 업데이트하면 다음 DDL이 생성됩니다.

```sql
CREATE TABLE data (
    id INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 42 CYCLE) NOT NULL,
    data VARCHAR,
    PRIMARY KEY (id)
)
```

[`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소는 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 객체의 서브클래스이며, 대상 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 “서버 기본값” 생성기로 자신을 설정합니다. 즉 INSERT 문이 생성될 때 기본값을 생성하는 열로 취급되며, ORM을 사용할 때 값을 생성하는 열로서 가져오게 됩니다. 여기에는 RETURNING을 지원하고 생성된 값을 즉시 가져와야 하는 데이터베이스에서 RETURNING 절의 일부가 된다는 것도 포함됩니다.

[`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소는 현재 다음에서 지원되는 것으로 알려져 있습니다.

- PostgreSQL 버전 10부터.
- Oracle Database 버전 12부터. 기본 생성 모드를 활성화하는 `always=None` 전달과, “BY DEFAULT” identity 열과 함께 “ON NULL”을 지정하는 매개변수 `on_null=True`도 지원합니다.
- Microsoft SQL Server. MSSQL은 `start` 매개변수와 `increment` 매개변수만 지원하고 나머지는 모두 무시하는 고유 구문을 사용합니다.

[`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")를 지원되지 않는 백엔드에서 사용하면 무시되고, 자동 증가 열에 대한 SQLAlchemy의 기본 로직이 사용됩니다.

[`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")를 지정하면서 [`Column.autoincrement`](metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")도 `False`로 설정하면 오류가 발생합니다.

더 보기

[`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")

## 기본값 객체 API

| 객체 이름 | 설명 |
| --- | --- |
| [ColumnDefault](#sqlalchemy.schema.ColumnDefault) | 열의 일반 기본값입니다. |
| [Computed](#sqlalchemy.schema.Computed) | 생성 열, 즉 “GENERATED ALWAYS AS” 구문을 정의합니다. |
| [DefaultClause](#sqlalchemy.schema.DefaultClause) | DDL로 지정된 DEFAULT 열 값입니다. |
| [DefaultGenerator](#sqlalchemy.schema.DefaultGenerator) | 열 *기본*값의 기본 클래스입니다. |
| [FetchedValue](#sqlalchemy.schema.FetchedValue) | 투명한 데이터베이스 측 기본값의 표식입니다. |
| [Identity](#sqlalchemy.schema.Identity) | identity 열, 즉 “GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY” 구문을 정의합니다. |
| [Sequence](#sqlalchemy.schema.Sequence) | 이름 있는 데이터베이스 시퀀스를 나타냅니다. |

***class* sqlalchemy.schema.Computed**
  *상속 원본*: [`sqlalchemy.schema.FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue"), [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  생성 열, 즉 “GENERATED ALWAYS AS” 구문을 정의합니다.

  [`Computed`](#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구성 요소는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 인수 목록에 추가하는 인라인 구성 요소입니다:

  ```python
  from sqlalchemy import Computed

  Table(
      "square",
      metadata_obj,
      Column("side", Float, nullable=False),
      Column("area", Float, Computed("side * side")),
  )
  ```

  전체 세부 사항은 아래에 연결된 문서를 참고하세요.

  더 보기

  [계산 열(GENERATED ALWAYS AS)](#computed-ddl)

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Computed.__init__)() | [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 덧붙일 GENERATED ALWAYS AS DDL 구성 요소를 생성합니다. |
  | [copy](#sqlalchemy.schema.Computed.copy)() |  |

  ***method* [`sqlalchemy.schema.Computed.`](#sqlalchemy.schema.Computed)__init__(*sqltext: _DDLColumnArgument*, *persisted: bool | None = None*) → None**
    [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 덧붙일 GENERATED ALWAYS AS DDL 구성 요소를 생성합니다.

    **매개변수:**
      - **sqltext** – 열 생성 표현식을 담은 문자열로서 그대로 사용되거나, [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 객체 같은 SQL 표현식 구성 요소입니다. 문자열로 주어지면 객체가 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 객체로 변환됩니다.
      - **persisted** –

        선택 사항이며, 데이터베이스가 이 열을 저장하는 방식을 제어합니다. 가능한 값은 다음과 같습니다.

        - `None`, 기본값이며 데이터베이스가 정의한 기본 저장 방식을 사용합니다.
        - `True`, `GENERATED ALWAYS AS ... STORED` 또는 지원되는 경우 대상 데이터베이스에서 이에 상응하는 구문을 렌더링합니다.
        - `False`, `GENERATED ALWAYS AS ... VIRTUAL` 또는 지원되는 경우 대상 데이터베이스에서 이에 상응하는 구문을 렌더링합니다.

        데이터베이스가 해당 저장 옵션을 지원하지 않는 경우 `True`나 `False`를 지정하면 DDL이 대상 데이터베이스에 내보내질 때 오류가 발생할 수 있습니다. 이 매개변수를 기본값 `None`으로 두면 `GENERATED ALWAYS AS`를 지원하는 모든 데이터베이스에서 성공이 보장됩니다.

  ***method* [`sqlalchemy.schema.Computed.`](#sqlalchemy.schema.Computed)copy(*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [Computed](#sqlalchemy.schema.Computed "sqlalchemy.sql.schema.Computed")**
    버전 1.4부터 폐지됨: [`Computed.copy()`](#sqlalchemy.schema.Computed.copy "sqlalchemy.schema.Computed.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

***class* sqlalchemy.schema.ColumnDefault**
  *상속 원본*: [`sqlalchemy.schema.DefaultGenerator`](#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator"), `abc.ABC`

  열의 일반 기본값입니다.

  이는 상수, 콜러블 함수 또는 SQL 절에 해당할 수 있습니다.

  [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `default` 인수나 `onupdate` 인수를 사용할 때마다 자동으로 생성됩니다. [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")를 위치 인수로 전달할 수도 있습니다.

  예를 들어 다음은:

  ```python
  Column("foo", Integer, default=50)
  ```

  다음과 동등합니다:

  ```python
  Column("foo", Integer, ColumnDefault(50))
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [compare](#sqlalchemy.schema.ColumnDefault.compare)() | 이 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")를 다른 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")와 비교합니다. |
  | [compare_argument](#sqlalchemy.schema.ColumnDefault.compare_argument)() | 이 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")가 나타내는 기본값을, [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")나 [`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")에 전달될 형식의 주어진 인수와 비교합니다. |

  ***method* [`sqlalchemy.schema.ColumnDefault.`](#sqlalchemy.schema.ColumnDefault)compare(*other: [ColumnDefault](#sqlalchemy.schema.ColumnDefault "sqlalchemy.sql.schema.ColumnDefault")*) → bool**
    이 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")를 다른 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")와 비교합니다.

    두 객체가 같은 타입이고, 둘 다 INSERT에 적용되거나 둘 다 UPDATE에 적용되며, [`ColumnDefault.compare_argument()`](#sqlalchemy.schema.ColumnDefault.compare_argument "sqlalchemy.schema.ColumnDefault.compare_argument")로 결정했을 때 둘 다 같은 기본값을 나타내면 True를 반환합니다.

    버전 2.1.7에 추가.

  ***method* [`sqlalchemy.schema.ColumnDefault.`](#sqlalchemy.schema.ColumnDefault)compare_argument(*argument: Any*) → bool**
    이 [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")가 나타내는 기본값을, [`ColumnDefault`](#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")나 [`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")에 전달될 형식의 주어진 인수와 비교합니다.

    이 기본값의 값과 같은 일반 Python 값이거나, [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare")를 사용하여 이 기본값의 표현식과 같다고 비교되는 SQL 표현식이거나, 이 기본값의 콜러블과 같은 Python 콜러블이면 True를 반환합니다.

    버전 2.1.7에 추가.

***class* sqlalchemy.schema.DefaultClause**
  *상속 원본*: [`sqlalchemy.schema.FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")

  DDL로 지정된 DEFAULT 열 값입니다.

  [`DefaultClause`](#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause")는 “CREATE TABLE”이 내보내질 때 “DEFAULT” 절도 생성하는 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")입니다.

  [`DefaultClause`](#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause")는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `server_default` 인수나 `server_onupdate` 인수를 사용할 때마다 자동으로 생성됩니다. [`DefaultClause`](#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause")를 위치 인수로 전달할 수도 있습니다.

  예를 들어 다음은:

  ```python
  Column("foo", Integer, server_default="50")
  ```

  다음과 동등합니다:

  ```python
  Column("foo", Integer, DefaultClause("50"))
  ```

***class* sqlalchemy.schema.DefaultGenerator**
  *상속 원본*: [`sqlalchemy.sql.expression.Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  열 *기본*값의 기본 클래스입니다.

  이 객체는 column.default나 column.onupdate에만 존재합니다. 서버 기본값으로는 유효하지 않습니다.

***class* sqlalchemy.schema.FetchedValue**
  *상속 원본*: `sqlalchemy.sql.expression.SchemaEventTarget`

  투명한 데이터베이스 측 기본값의 표식입니다.

  데이터베이스가 열에 자동 기본값을 제공하도록 구성되어 있을 때 [`FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용하세요.

  예를 들면 다음과 같습니다:

  ```python
  Column("foo", Integer, FetchedValue())
  ```

  이는 어떤 트리거나 기본값 생성기가 INSERT 중에 `foo` 열의 새 값을 만들 것임을 나타냅니다.

  더 보기

  [암묵적으로 생성되는 값, 타임스탬프, 트리거되는 열 표시하기](#triggered-columns)

***class* sqlalchemy.schema.Sequence**
  *상속 원본*: `sqlalchemy.schema.HasSchemaAttr`, `sqlalchemy.schema.IdentityOptions`, [`sqlalchemy.schema.DefaultGenerator`](#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator")

  이름 있는 데이터베이스 시퀀스를 나타냅니다.

  [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체는 데이터베이스 시퀀스의 이름과 구성 매개변수를 나타냅니다. 또한 SQLAlchemy [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 “실행”할 수 있는 구성 요소를 나타내며, 대상 데이터베이스에 적절한 “다음 값” 함수를 렌더링하고 결과를 반환합니다.

  [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 보통 기본 키 열과 연관됩니다:

  ```python
  some_table = Table(
      "some_table",
      metadata,
      Column(
          "id",
          Integer,
          Sequence("some_table_seq", start=1),
          primary_key=True,
      ),
  )
  ```

  위의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 CREATE TABLE이 내보내질 때 대상 플랫폼이 시퀀스를 지원하면 CREATE SEQUENCE 문도 내보내집니다. 시퀀스를 지원하지 않는 플랫폼에서는 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소가 무시됩니다.

  더 보기

  [시퀀스 정의하기](#defaults-sequences)

  [`CreateSequence`](ddl.md#sqlalchemy.schema.CreateSequence "sqlalchemy.schema.CreateSequence")

  [`DropSequence`](ddl.md#sqlalchemy.schema.DropSequence "sqlalchemy.schema.DropSequence")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Sequence.__init__)() | [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 생성합니다. |
  | [create](#sqlalchemy.schema.Sequence.create)() | 데이터베이스에 이 시퀀스를 생성합니다. |
  | [drop](#sqlalchemy.schema.Sequence.drop)() | 데이터베이스에서 이 시퀀스를 삭제합니다. |
  | [next_value](#sqlalchemy.schema.Sequence.next_value)() | 모든 SQL 표현식 안에서 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 적절한 증가 함수를 렌더링할 [`next_value`](functions.md#sqlalchemy.sql.functions.next_value "sqlalchemy.sql.functions.next_value") 함수 요소를 반환합니다. |

  ***method* [`sqlalchemy.schema.Sequence.`](#sqlalchemy.schema.Sequence)__init__(*name: str*, *start: int | None = None*, *increment: int | None = None*, *minvalue: int | None = None*, *maxvalue: int | None = None*, *nominvalue: bool | None = None*, *nomaxvalue: bool | None = None*, *cycle: bool | None = None*, *schema: str | Literal[SchemaConst.BLANK_SCHEMA] | None = None*, *cache: int | None = None*, *order: bool | None = None*, *data_type: _TypeEngineArgument[int] | None = None*, *optional: bool = False*, *quote: bool | None = None*, *metadata: [MetaData](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") | None = None*, *quote_schema: bool | None = None*, *for_update: bool = False*, *dialect_kw: Any*) → None**
    [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 생성합니다.

    **매개변수:**
      - **name** – 시퀀스의 이름입니다.
      - **start** –

        시퀀스의 시작 인덱스입니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “START WITH” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 시작 값이 1임을 나타냅니다.

        버전 2.0에서 변경: DDL이 “START WITH”를 내보내게 하려면 [`Sequence.start`](#sqlalchemy.schema.Sequence.params.start "sqlalchemy.schema.Sequence") 매개변수가 필요합니다. 이는 [`Sequence.start`](#sqlalchemy.schema.Sequence.params.start "sqlalchemy.schema.Sequence")가 포함되지 않으면 암묵적으로 “START WITH 1”을 렌더링하던 버전 1.4의 변경을 되돌린 것입니다. 자세한 내용은 [The Sequence construct reverts to not having any explicit default “start” value; impacts MS SQL Server](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#change-7211)을 참고하세요.
      - **increment** – 시퀀스의 증가 값입니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “INCREMENT BY” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 증가 값이 1임을 나타냅니다.
      - **minvalue** – 시퀀스의 최솟값입니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “MINVALUE” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 오름차순 시퀀스와 내림차순 시퀀스에 대해 각각 최솟값이 1과 -2^63-1임을 나타냅니다.
      - **maxvalue** – 시퀀스의 최댓값입니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “MAXVALUE” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 오름차순 시퀀스와 내림차순 시퀀스에 대해 각각 최댓값이 2^63-1과 -1임을 나타냅니다.
      - **nominvalue** – 시퀀스에 최솟값이 없습니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “NO MINVALUE” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 오름차순 시퀀스와 내림차순 시퀀스에 대해 각각 최솟값이 1과 -2^63-1임을 나타냅니다.
      - **nomaxvalue** – 시퀀스에 최댓값이 없습니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “NO MAXVALUE” 절의 값으로 사용됩니다. `None`이면 절이 생략되며, 대부분의 플랫폼에서 이는 오름차순 시퀀스와 내림차순 시퀀스에 대해 각각 최댓값이 2^63-1과 -1임을 나타냅니다.
      - **cycle** – 오름차순 시퀀스나 내림차순 시퀀스가 각각 maxvalue나 minvalue에 도달했을 때 시퀀스가 순환할 수 있게 합니다. 이 값은 CREATE SEQUENCE 명령이 데이터베이스에 내보내질 때 “CYCLE” 절로 사용됩니다. 한도에 도달하면 다음에 생성되는 숫자는 각각 minvalue나 maxvalue가 됩니다. cycle=False(기본값)이면 시퀀스가 최댓값에 도달한 뒤의 모든 nextval 호출은 오류를 반환합니다.
      - **schema** – 시퀀스가 기본이 아닌 스키마에 있는 경우의 선택적 스키마 이름입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")도 있을 때 스키마 이름을 선택하는 규칙은 [`Table.schema`](metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table")와 같습니다.
      - **cache** – 선택적 정수 값이며, 미리 계산되는 시퀀스의 향후 값의 수입니다. Oracle Database와 PostgreSQL이 이해하는 CACHE 키워드를 렌더링합니다.
      - **order** – 선택적 불리언 값입니다. `True`이면 시퀀스가 확정적으로 정렬됨을 나타내는, Oracle Database가 이해하는 ORDER 키워드를 렌더링합니다. Oracle RAC를 사용하여 결정적 정렬을 제공하는 데 필요할 수 있습니다.
      - **data_type** –

        INTEGER, BIGINT 등에서 선택할 수 있는 방언(예: mssql)에서 시퀀스가 반환할 타입입니다.

        버전 1.4.0에 추가.
      - **optional** – 불리언 값입니다. `True`이면 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체는 기본 키 식별자를 생성하는 다른 방법을 제공하지 않는 백엔드에서만 명시적으로 생성해야 함을 나타냅니다. 현재 이는 본질적으로 “SERIAL 키워드가 시퀀스를 자동으로 생성해 주는 PostgreSQL 백엔드에서는 이 시퀀스를 생성하지 말라”는 뜻입니다.
      - **quote** – 불리언 값입니다. `True`이거나 `False`이면 [`Sequence.name`](#sqlalchemy.schema.Sequence.params.name "sqlalchemy.schema.Sequence")의 따옴표 사용을 명시적으로 강제로 켜거나 끕니다. 기본값 `None`으로 두면 대소문자와 예약어를 바탕으로 한 일반 따옴표 규칙이 적용됩니다.
      - **quote_schema** – `schema` 이름의 따옴표 설정을 지정합니다.
      - **metadata** –

        이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 연관될 선택적 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 다음과 같은 기능을 얻습니다.

        - [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 대상 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 지정된 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 상속하며, 이는 CREATE / DROP DDL이 있을 때 그 생성에 영향을 줍니다.
        - [`Sequence.create()`](#sqlalchemy.schema.Sequence.create "sqlalchemy.schema.Sequence.create") 메서드와 [`Sequence.drop()`](#sqlalchemy.schema.Sequence.drop "sqlalchemy.schema.Sequence.drop") 메서드는 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 바인딩된 엔진이 있으면 자동으로 사용합니다.
        - [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 구성원인 어떤 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") / [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과도 연관되어 있지 않더라도, [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드와 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드는 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 대해 CREATE / DROP을 내보냅니다.

        위의 동작은 이 매개변수를 통해 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 명시적으로 연관된 경우에만 일어날 수 있습니다.

        더 보기

        [시퀀스를 MetaData와 연관시키기](#sequence-metadata) - [`Sequence.metadata`](#sqlalchemy.schema.Sequence.params.metadata "sqlalchemy.schema.Sequence") 매개변수에 관한 전체 설명.
      - **for_update** – 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관되어 있을 때, 문에 그 열의 값이 달리 존재하지 않으면 그 열의 테이블에 대한 INSERT 문이 아니라 UPDATE 문에서 호출되어야 함을 나타냅니다.

  ***method* [`sqlalchemy.schema.Sequence.`](#sqlalchemy.schema.Sequence)create(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.SEQUENCES: 16>*) → None**
    데이터베이스에 이 시퀀스를 생성합니다.

  ***method* [`sqlalchemy.schema.Sequence.`](#sqlalchemy.schema.Sequence)drop(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.SEQUENCES: 16>*) → None**
    데이터베이스에서 이 시퀀스를 삭제합니다.

  ***method* [`sqlalchemy.schema.Sequence.`](#sqlalchemy.schema.Sequence)next_value() → [Function](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[int]**
    모든 SQL 표현식 안에서 이 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 적절한 증가 함수를 렌더링할 [`next_value`](functions.md#sqlalchemy.sql.functions.next_value "sqlalchemy.sql.functions.next_value") 함수 요소를 반환합니다.

***class* sqlalchemy.schema.Identity**
  *상속 원본*: `sqlalchemy.schema.IdentityOptions`, [`sqlalchemy.schema.FetchedValue`](#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue"), [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  identity 열, 즉 “GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY” 구문을 정의합니다.

  [`Identity`](#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 인수 목록에 추가하는 인라인 구성 요소입니다:

  ```python
  from sqlalchemy import Identity

  Table(
      "foo",
      metadata_obj,
      Column("id", Integer, Identity()),
      Column("description", Text),
  )
  ```

  전체 세부 사항은 아래에 연결된 문서를 참고하세요.

  버전 1.4에 추가.

  더 보기

  [Identity 열(GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY)](#identity-ddl)

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Identity.__init__)() | [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 덧붙일 GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY DDL 구성 요소를 생성합니다. |
  | [copy](#sqlalchemy.schema.Identity.copy)() |  |
  | [on_null](#sqlalchemy.schema.Identity.on_null) | `dialect_kwargs`의 `'oracle_on_null'`에 대한 별칭입니다. |

  ***method* [`sqlalchemy.schema.Identity.`](#sqlalchemy.schema.Identity)__init__(*always: bool | None = False*, *on_null: bool | None = None*, *start: int | None = None*, *increment: int | None = None*, *minvalue: int | None = None*, *maxvalue: int | None = None*, *nominvalue: bool | None = None*, *nomaxvalue: bool | None = None*, *cycle: bool | None = None*, *cache: int | None = None*, *order: bool | None = None*, *dialect_kw: Any*) → None**
    [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 덧붙일 GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY DDL 구성 요소를 생성합니다.

    대부분의 매개변수에 관한 전체 설명은 [`Sequence`](#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 문서를 참고하세요.

    참고

    MSSQL은 열에 IDENTITY를 생성하는 선호되는 대안으로 이 구성 요소를 지원하지만, [`Identity.start`](#sqlalchemy.schema.Identity.params.start "sqlalchemy.schema.Identity")와 [`Identity.increment`](#sqlalchemy.schema.Identity.params.increment "sqlalchemy.schema.Identity")만 지원하는 비표준 구문을 사용합니다. 다른 모든 매개변수는 무시됩니다.

    **매개변수:**
      - **always** – identity 열의 타입을 나타내는 불리언입니다. 기본값인 `False`를 지정하면 사용자가 지정한 값이 우선합니다. `True`를 지정하면 사용자가 지정한 값을 받지 않습니다(PostgreSQL 같은 일부 백엔드에서는 INSERT에 OVERRIDING SYSTEM VALUE 등을 지정하여 시퀀스 값을 재정의할 수 있습니다). 일부 백엔드에는 이 매개변수의 기본값도 있으며, `None`을 사용하여 DDL에서 이 부분의 렌더링을 생략할 수 있습니다. 백엔드에 기본값이 없으면 `False`로 취급됩니다.
      - **on_null** – `always=False` identity 열과 함께 ON NULL을 지정하려면 `True`로 설정하세요. 이 옵션은 Oracle Database 같은 일부 백엔드에서만 지원됩니다.
      - **start** – 시퀀스의 시작 인덱스입니다.
      - **increment** – 시퀀스의 증가 값입니다.
      - **minvalue** – 시퀀스의 최솟값입니다.
      - **maxvalue** – 시퀀스의 최댓값입니다.
      - **nominvalue** – 시퀀스에 최솟값이 없습니다.
      - **nomaxvalue** – 시퀀스에 최댓값이 없습니다.
      - **cycle** – maxvalue나 minvalue에 도달했을 때 시퀀스가 순환할 수 있게 합니다.
      - **cache** – 선택적 정수 값이며, 미리 계산되는 시퀀스의 향후 값의 수입니다.
      - **order** – 선택적 불리언 값입니다. true이면 ORDER 키워드를 렌더링합니다.

  ***method* [`sqlalchemy.schema.Identity.`](#sqlalchemy.schema.Identity)copy(*kw: Any*) → [Identity](#sqlalchemy.schema.Identity "sqlalchemy.sql.schema.Identity")**
    버전 1.4부터 폐지됨: [`Identity.copy()`](#sqlalchemy.schema.Identity.copy "sqlalchemy.schema.Identity.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***attribute* [`sqlalchemy.schema.Identity.`](#sqlalchemy.schema.Identity)on_null**
    `dialect_kwargs`의 `'oracle_on_null'`에 대한 별칭입니다.

    버전 2.1부터 폐지됨: ‘on_null’ 어트리뷰트는 사용 중단되었습니다.
