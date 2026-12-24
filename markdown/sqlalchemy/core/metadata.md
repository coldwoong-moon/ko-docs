<!-- 원문: https://docs.sqlalchemy.org/en/21/core/metadata.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# MetaData로 데이터베이스 기술하기

이 섹션에서는 기본적인 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 다룹니다.

더 보기

[데이터베이스 메타데이터로 작업하기](../tutorial/metadata.md#tutorial-working-with-metadata) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있는, SQLAlchemy의 데이터베이스 메타데이터 개념에 대한 튜토리얼 소개

메타데이터 엔티티의 컬렉션은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")라는 적절한 이름의 객체에 저장됩니다:

```python
from sqlalchemy import MetaData

metadata_obj = MetaData()
```

[`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")는 기술되는 데이터베이스(또는 여러 데이터베이스)의 여러 가지 기능을 함께 유지하는 컨테이너 객체입니다.

테이블을 나타내려면 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 클래스를 사용하세요. 두 가지 주요 인수는 테이블 이름과, 연관될 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체입니다. 나머지 위치 인수는 대부분 각 열을 기술하는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체입니다:

```python
from sqlalchemy import Table, Column, Integer, String

user = Table(
    "user",
    metadata_obj,
    Column("user_id", Integer, primary_key=True),
    Column("user_name", String(16), nullable=False),
    Column("email_address", String(60)),
    Column("nickname", String(50), nullable=False),
)
```

위에서는 네 개의 열을 포함하는 `user`라는 테이블을 기술합니다. 테이블의 기본 키는 `user_id` 열로 이루어집니다. 여러 열에 `primary_key=True` 플래그를 할당할 수 있으며, 이는 *복합* 기본 키라고 하는 다중 열 기본 키를 나타냅니다.

각 열은 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")와 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 같은 일반화된 타입에 대응하는 객체를 사용하여 데이터 타입을 기술한다는 점에도 유의하세요. SQLAlchemy는 구체성의 수준이 다양한 수십 가지 타입과 함께 사용자 정의 타입을 만드는 기능을 제공합니다. 타입 시스템에 관한 문서는 [SQL 데이터 타입 객체](types.md#types-toplevel)에 있습니다.

## 테이블과 열에 접근하기

[`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체는 연관시킨 모든 스키마 구성 요소를 포함합니다. 외래 키 의존성 순서로(즉 각 테이블 앞에 그 테이블이 참조하는 모든 테이블이 오도록) 각 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 리스트를 반환하는 `sorted_tables` 접근자처럼, 이러한 테이블 객체에 접근하는 몇 가지 메서드를 지원합니다:

```python
>>> for t in metadata_obj.sorted_tables:
...     print(t.name)
user
user_preference
invoice
invoice_item
```

대부분의 경우 개별 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 명시적으로 선언되어 있으며, 이러한 객체는 보통 애플리케이션에서 모듈 수준 변수로 직접 접근합니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 정의되면 그 속성을 검사할 수 있는 전체 접근자 집합을 갖게 됩니다. 다음 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 정의가 있다고 합시다:

```python
employees = Table(
    "employees",
    metadata_obj,
    Column("employee_id", Integer, primary_key=True),
    Column("employee_name", String(60), nullable=False),
    Column("employee_dept", Integer, ForeignKey("departments.department_id")),
)
```

이 테이블에 사용한 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에 주목하세요. 이 구성 요소는 원격 테이블에 대한 참조를 정의하며 [외래 키 정의하기](constraints.md#metadata-foreignkeys)에서 완전히 설명합니다. 이 테이블에 관한 정보에 접근하는 메서드는 다음과 같습니다:

```python
# access the column "employee_id":
employees.columns.employee_id

# or just
employees.c.employee_id

# via string
employees.c["employee_id"]

# a tuple of columns may be returned using multiple strings
# (new in 2.0)
emp_id, name, type = employees.c["employee_id", "name", "type"]

# iterate through all columns
for c in employees.c:
    print(c)

# get the table's primary key columns
for primary_key in employees.primary_key:
    print(primary_key)

# get the table's foreign key objects:
for fkey in employees.foreign_keys:
    print(fkey)

# access the table's MetaData:
employees.metadata

# access a column's name, type, nullable, primary key, foreign key
employees.c.employee_id.name
employees.c.employee_id.type
employees.c.employee_id.nullable
employees.c.employee_id.primary_key
employees.c.employee_dept.foreign_keys

# get the "key" of a column, which defaults to its name, but can
# be any user-defined string:
employees.c.employee_name.key

# access a column's table:
employees.c.employee_id.table is employees

# get the table related by a foreign key
list(employees.c.employee_dept.foreign_keys)[0].column.table
```

팁

[`FromClause.columns`](selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 같은 뜻인 [`FromClause.c`](selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션은 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")의 인스턴스이며, 열 컬렉션에 대한 **딕셔너리와 비슷한 인터페이스**를 제공합니다. 이름은 보통 `employees.c.employee_name`처럼 어트리뷰트 이름과 같이 접근합니다. 그러나 공백이 있는 특수한 이름이나 [`ColumnCollection.keys()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.keys "sqlalchemy.sql.expression.ColumnCollection.keys") 또는 [`ColumnCollection.values()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.values "sqlalchemy.sql.expression.ColumnCollection.values") 같은 딕셔너리 메서드의 이름과 일치하는 이름의 경우에는, `employees.c['values']`나 `employees.c["some column"]`처럼 인덱스 접근을 사용해야 합니다. 자세한 정보는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 참고하세요.

## 데이터베이스 테이블 만들기와 삭제하기

[`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 몇 개 정의한 다음, 완전히 새로운 데이터베이스로 작업한다고 가정하면 하고 싶을 수 있는 일 중 하나는 이러한 테이블과 관련 구성 요소에 대한 CREATE 문을 실행하는 것입니다(여담이지만, 데이터베이스에 포함된 도구나 기존 스크립팅 시스템처럼 이미 선호하는 방법이 있다면 이를 하고 싶지 *않을* 수도 충분히 있습니다. 그런 경우라면 이 섹션을 자유롭게 건너뛰세요. SQLAlchemy는 테이블을 만드는 데 SQLAlchemy를 사용할 것을 요구하지 않습니다).

CREATE를 실행하는 일반적인 방법은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에서 [`create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용하는 것입니다. 이 메서드는 먼저 개별 테이블의 존재를 확인하는 쿼리를 실행하고, 찾지 못하면 CREATE 문을 실행합니다.

```python+sql
engine = create_engine("sqlite:///:memory:")

metadata_obj = MetaData()

user = Table(
    "user",
    metadata_obj,
    Column("user_id", Integer, primary_key=True),
    Column("user_name", String(16), nullable=False),
    Column("email_address", String(60), key="email"),
    Column("nickname", String(50), nullable=False),
)

user_prefs = Table(
    "user_prefs",
    metadata_obj,
    Column("pref_id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("user.user_id"), nullable=False),
    Column("pref_name", String(40), nullable=False),
    Column("pref_value", String(100)),
)

metadata_obj.create_all(engine)
PRAGMA table_info(user){}
CREATE TABLE user(
        user_id INTEGER NOT NULL PRIMARY KEY,
        user_name VARCHAR(16) NOT NULL,
        email_address VARCHAR(60),
        nickname VARCHAR(50) NOT NULL
)
PRAGMA table_info(user_prefs){}
CREATE TABLE user_prefs(
        pref_id INTEGER NOT NULL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES user(user_id),
        pref_name VARCHAR(40) NOT NULL,
        pref_value VARCHAR(100)
)
```

[`create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")은 보통 테이블 정의 자체에 인라인으로 테이블 사이의 외래 키 제약 조건을 만들며, 이러한 이유로 테이블도 의존성 순서로 생성합니다. `ALTER TABLE`을 대신 사용하도록 이 동작을 변경하는 옵션이 있습니다.

모든 테이블을 삭제하는 것도 비슷하게 [`drop_all()`](#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드를 사용하여 할 수 있습니다. 이 메서드는 [`create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 정확히 반대되는 일을 합니다. 먼저 각 테이블이 있는지 확인하고, 의존성의 역순으로 테이블을 삭제합니다.

개별 테이블을 만들고 삭제하는 것은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `create()` 메서드와 `drop()` 메서드를 통해 할 수 있습니다. 이러한 메서드는 기본적으로 테이블이 있는지와 관계없이 CREATE나 DROP을 실행합니다.

```python+sql
engine = create_engine("sqlite:///:memory:")

metadata_obj = MetaData()

employees = Table(
    "employees",
    metadata_obj,
    Column("employee_id", Integer, primary_key=True),
    Column("employee_name", String(60), nullable=False, key="name"),
    Column("employee_dept", Integer, ForeignKey("departments.department_id")),
)
employees.create(engine)
CREATE TABLE employees(
    employee_id SERIAL NOT NULL PRIMARY KEY,
    employee_name VARCHAR(60) NOT NULL,
    employee_dept INTEGER REFERENCES departments(department_id)
)
{}
```

`drop()` 메서드:

```python+sql
employees.drop(engine)
DROP TABLE employees
{}
```

“테이블이 있는지 먼저 확인”하는 로직을 활성화하려면 `create()`나 `drop()`에 `checkfirst=True` 인수를 추가하세요:

```python
employees.create(engine, checkfirst=True)
employees.drop(engine, checkfirst=False)
```

## 마이그레이션을 통해 데이터베이스 객체 변경하기

SQLAlchemy는 스키마 구성 요소에 대한 CREATE 문과 DROP 문을 내보내는 것을 직접 지원하지만, 보통 ALTER 문과 다른 데이터베이스별 구성 요소를 통해 이러한 구성 요소를 변경하는 기능은 SQLAlchemy 자체의 범위 밖에 있습니다. [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 전달하거나 [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 구성 요소를 사용하는 것처럼 ALTER 문과 비슷한 것을 직접 내보내는 것은 쉽지만, 스키마 마이그레이션 도구를 사용하여 애플리케이션 코드와 관련된 데이터베이스 스키마의 유지 관리를 자동화하는 것이 흔한 방식입니다.

SQLAlchemy 프로젝트는 이 목적으로 [Alembic](https://alembic.sqlalchemy.org) 마이그레이션 도구를 제공합니다. Alembic은 고도로 사용자 정의할 수 있는 환경과 최소한의 사용 패턴을 제공하며, 트랜잭션 DDL, “후보” 마이그레이션의 자동 생성, SQL 스크립트를 생성하는 “오프라인” 모드, 브랜치 해결 지원 같은 기능을 지원합니다.

Alembic은 SQLAlchemy의 원래 마이그레이션 도구이며 이제 레거시로 간주되는 [SQLAlchemy-Migrate](https://github.com/openstack/sqlalchemy-migrate) 프로젝트를 대체합니다.

## 스키마 이름 지정하기

대부분의 데이터베이스는 여러 “스키마”의 개념, 즉 테이블과 다른 구성 요소의 대체 집합을 가리키는 네임스페이스를 지원합니다. “스키마”의 서버 측 구조는 여러 형태를 띱니다. 특정 데이터베이스의 범위 아래에 있는 “스키마”의 이름(예: PostgreSQL 스키마), 이름 있는 형제 데이터베이스(예: 같은 서버의 다른 데이터베이스에 대한 MySQL / MariaDB 접근)는 물론, 다른 사용자 이름이 소유한 테이블(Oracle Database, SQL Server)이나 대체 데이터베이스 파일(SQLite ATTACH) 또는 원격 서버(동의어를 사용하는 Oracle Database DBLINK)를 가리키는 이름 같은 다른 개념도 있습니다.

위의 모든 방식이 (대체로) 공유하는 것은 문자열 이름을 사용하여 이 대체 테이블 집합을 참조하는 방법이 있다는 것입니다. SQLAlchemy는 이 이름을 **스키마 이름**이라고 합니다. SQLAlchemy 안에서 이는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 연관된 문자열 이름에 지나지 않으며, 대상 데이터베이스에 적절한 방식으로 SQL 문에 렌더링됩니다. 그래서 대상 데이터베이스에서 어떤 메커니즘이든 원격 “스키마”에 있는 테이블이 참조됩니다.

“스키마” 이름은 [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수를 사용하여 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 직접 연관시킬 수 있습니다. ORM에서 [선언적 테이블](../orm/declarative_tables.md#orm-declarative-table-config-toplevel) 구성을 사용할 때는 `__table_args__` 매개변수 딕셔너리를 사용하여 매개변수를 전달합니다.

“스키마” 이름은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와도 연관시킬 수 있으며, 그러면 달리 자체 이름을 지정하지 않은, 그 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 모든 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 자동으로 효력이 있습니다. 마지막으로 SQLAlchemy는 멀티테넌트 애플리케이션에 자주 사용하는 “동적” 스키마 이름 시스템도 지원하며, 하나의 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터 집합이 연결별이나 문별로 동적으로 구성되는 스키마 이름 집합을 참조할 수 있게 합니다.

“스키마”란 무엇인가요?

데이터베이스 “스키마”에 대한 SQLAlchemy의 지원은 PostgreSQL 스타일 스키마를 직접 지원하는 것으로 설계되었습니다. 이 스타일에서는 먼저 보통 하나의 “소유자”가 있는 “데이터베이스”가 있습니다. 이 데이터베이스 안에는 실제 테이블 객체를 포함하는 “스키마”가 몇 개든 있을 수 있습니다.

특정 스키마 안의 테이블은 “<schemaname>.<tablename>” 구문을 사용하여 명시적으로 참조합니다. 이를 “데이터베이스”만 있는 MySQL 같은 구조와 대조해 보세요. 그러나 SQL 문은 “<database>.<tablename>”이라는 점을 제외하면 같은 구문을 사용하여 한 번에 여러 데이터베이스를 참조할 수 있습니다. Oracle Database에서 이 구문은 또 다른 개념인 테이블의 “소유자”를 가리킵니다. 어떤 종류의 데이터베이스를 사용하든 SQLAlchemy는 “<qualifier>.<tablename>”이라는 일반 구문에서 한정하는 식별자를 가리키는 데 “스키마”라는 용어를 사용합니다.

더 보기

[선언적 테이블에 명시적인 스키마 이름 지정하기](../orm/declarative_tables.md#orm-declarative-table-schema-name) - ORM [선언적 테이블](../orm/declarative_tables.md#orm-declarative-table-config-toplevel) 구성을 사용할 때의 스키마 이름 지정

가장 기본적인 예는 다음과 같이 Core [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 사용하는 [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수의 예입니다:

```python
metadata_obj = MetaData()

financial_info = Table(
    "financial_info",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("value", String(100), nullable=False),
    schema="remote_banks",
)
```

아래의 SELECT 문처럼 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 사용하여 렌더링되는 SQL은, 테이블 이름 `financial_info`를 스키마 이름 `remote_banks`로 명시적으로 한정합니다.

```pycon+sql
>>> print(select(financial_info))
SELECT remote_banks.financial_info.id, remote_banks.financial_info.value
FROM remote_banks.financial_info
```

[`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 명시적 스키마 이름으로 선언하면, 스키마와 테이블 이름의 조합을 사용하여 내부 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 네임스페이스에 저장됩니다. [`MetaData.tables`](#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables") 컬렉션에서 `'remote_banks.financial_info'` 키를 검색하여 이를 볼 수 있습니다:

```python
>>> metadata_obj.tables["remote_banks.financial_info"]
Table('financial_info', MetaData(),
Column('id', Integer(), table=<financial_info>, primary_key=True, nullable=False),
Column('value', String(length=100), table=<financial_info>, nullable=False),
schema='remote_banks')
```

이 점으로 구분된 이름은 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체나 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체와 함께 사용하기 위해 테이블을 참조할 때도 사용해야 합니다. 참조하는 테이블이 같은 스키마에 있더라도 마찬가지입니다:

```python
customer = Table(
    "customer",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("financial_info_id", ForeignKey("remote_banks.financial_info.id")),
    schema="remote_banks",
)
```

[`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수는 특정 방언에서 특정 테이블에 대한 여러 토큰의(예: 점으로 구분된) 경로를 나타내는 데도 사용할 수 있습니다. 이는 점으로 구분된 “데이터베이스/소유자” 토큰이 자주 있는 Microsoft SQL Server 같은 데이터베이스에서 특히 중요합니다. 다음과 같이 토큰을 이름에 한 번에 직접 넣을 수 있습니다:

```python
schema = "dbo.scott"
```

더 보기

[여러 부분으로 된 스키마 이름](../dialects/mssql.md#multipart-schema-names) - SQL Server 방언에서 점으로 구분된 스키마 이름을 사용하는 방법을 설명합니다.

[다른 스키마의 테이블 리플렉션](reflection.md#metadata-reflection-schemas)

### MetaData로 기본 스키마 이름 지정하기

최상위 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 구성 요소에 [`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 인수를 전달하여, [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 모든 [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수의 명시적 기본 옵션을 설정하게 할 수도 있습니다:

```python
metadata_obj = MetaData(schema="remote_banks")

financial_info = Table(
    "financial_info",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("value", String(100), nullable=False),
)
```

위에서 [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수를 기본값 `None`으로 남겨 둔 모든 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체(또는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 직접 연관된 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체)는, 대신 매개변수가 `"remote_banks"` 값으로 설정된 것처럼 동작합니다. 여기에는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 스키마로 한정된 이름을 사용하여 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 목록에 등록되는 것이 포함됩니다. 즉 다음과 같습니다:

```python
metadata_obj.tables["remote_banks.financial_info"]
```

[`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체나 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 사용하여 이 테이블을 참조할 때는, 스키마로 한정된 이름이나 스키마로 한정되지 않은 이름 중 어느 것이든 사용하여 `remote_banks.financial_info` 테이블을 참조할 수 있습니다:

```python
# either will work:

refers_to_financial_info = Table(
    "refers_to_financial_info",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("fiid", ForeignKey("financial_info.id")),
)

# or

refers_to_financial_info = Table(
    "refers_to_financial_info",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("fiid", ForeignKey("remote_banks.financial_info.id")),
)
```

[`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData")를 설정하는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 사용할 때, 스키마로 한정되지 않아야 함을 지정하고 싶은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 특수 기호 `BLANK_SCHEMA`를 사용할 수 있습니다:

```python
from sqlalchemy import BLANK_SCHEMA

metadata_obj = MetaData(schema="remote_banks")

financial_info = Table(
    "financial_info",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("value", String(100), nullable=False),
    schema=BLANK_SCHEMA,  # will not use "remote_banks"
)
```

더 보기

[`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData")

### 동적 스키마 이름 지정 규칙 적용하기

[`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 매개변수가 사용하는 이름은 연결별이나 실행별로 동적인 조회에 적용할 수도 있습니다. 그래서 예를 들어 멀티테넌트 상황에서 각 트랜잭션이나 문이 바뀌는 특정 스키마 이름 집합을 대상으로 할 수 있습니다. [스키마 이름 변환](connections.md#schema-translating) 섹션에서 이 기능을 사용하는 방법을 설명합니다.

더 보기

[스키마 이름 변환](connections.md#schema-translating)

### 새 연결의 기본 스키마 설정하기

위의 방식은 모두 SQL 문 안에 명시적 스키마 이름을 포함하는 방법을 가리킵니다. 사실 데이터베이스 연결에는 “기본” 스키마의 개념이 있으며, 이는 테이블 이름이 스키마로 명시적으로 한정되지 않은 경우 적용되는 “스키마”(또는 데이터베이스, 소유자 등)의 이름입니다. 이러한 이름은 보통 로그인 수준에서 구성됩니다. 예를 들어 PostgreSQL 데이터베이스에 연결할 때 기본 “스키마”는 “public”이라고 합니다.

기본 “스키마”를 로그인 자체를 통해 설정할 수 없고, 대신 PostgreSQL의 “SET SEARCH_PATH”나 Oracle Database의 “ALTER SESSION” 같은 문을 사용하여 연결할 때마다 구성하는 것이 유용한 경우가 자주 있습니다. 이러한 방식은 DBAPI 연결이 처음 만들어질 때 그 연결에 접근할 수 있게 하는 `PoolEvents.connect()` 이벤트를 사용하여 구현할 수 있습니다. 예를 들어 Oracle Database CURRENT_SCHEMA 변수를 대체 이름으로 설정하려면 다음과 같이 합니다:

```python
from sqlalchemy import event
from sqlalchemy import create_engine

engine = create_engine(
    "oracle+oracledb://scott:tiger@localhost:1521?service_name=freepdb1"
)

@event.listens_for(engine, "connect", insert=True)
def set_current_schema(dbapi_connection, connection_record):
    cursor_obj = dbapi_connection.cursor()
    cursor_obj.execute("ALTER SESSION SET CURRENT_SCHEMA=%s" % schema_name)
    cursor_obj.close()
```

위에서 `set_current_schema()` 이벤트 핸들러는 위의 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 처음 연결할 때 즉시 실행됩니다. 이벤트가 핸들러 리스트의 시작 부분에 “삽입”되므로, 방언 자체의 이벤트 핸들러가 실행되기 전에도 실행되며, 특히 여기에는 연결의 “기본 스키마”를 결정하는 핸들러가 포함됩니다.

다른 데이터베이스의 경우 기본 스키마를 구성하는 방법에 관한 구체적인 정보는 데이터베이스 및/또는 방언 문서를 참고하세요.

버전 1.4.0b2에서 변경: 이제 위의 레시피는 추가 이벤트 핸들러를 설정할 필요 없이 동작합니다.

더 보기

[연결 시 다른 검색 경로 설정하기](../dialects/postgresql.md#postgresql-alternate-search-path) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 방언 문서에 있습니다.

### 스키마와 리플렉션

SQLAlchemy의 스키마 기능은 [데이터베이스 객체 리플렉션](reflection.md#metadata-reflection-toplevel)에서 소개한 테이블 리플렉션 기능과 상호 작용합니다. 동작 방식에 관한 추가 세부 정보는 [다른 스키마의 테이블 리플렉션](reflection.md#metadata-reflection-schemas) 섹션을 참고하세요.

## CREATE TABLE의 대체 형식: CREATE VIEW, CREATE TABLE AS

버전 2.1에 추가: SQLAlchemy 2.1은 새로운 테이블 생성 DDL 시퀀스인 CREATE VIEW와 CREATE TABLE AS를 도입했으며, 둘 다 SELECT 문에서 파생된 테이블이나 테이블과 비슷한 객체를 만듭니다

[데이터베이스 테이블 만들기와 삭제하기](#metadata-creating-and-dropping)에서 설명한 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 시퀀스는 실제 `CREATE TABLE` 문을 내보내기 위해 [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable")이라는 [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 구성 요소를 사용합니다. SQLAlchemy 2.1은 SELECT 문에서 테이블과 뷰를 만들 수 있는 추가 DDL 구성 요소인 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")와 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")를 제공합니다. 두 클래스 모두 데이터의 원본 역할을 하는 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체로 생성합니다. 생성되면 각각 올바른 이름과 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 구성을 포함하는 동적으로 생성된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 접근을 제공합니다. 그런 다음 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 이후의 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 문에서 사용하여 새 테이블이나 뷰를 쿼리할 수 있습니다. 실제 `CREATE TABLE AS` 문이나 `CREATE VIEW` 문을 데이터베이스에 내보내려면 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 객체나 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") 객체를 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 통해 직접 호출할 수 있습니다. 또는 생성자에 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 제공하면 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 메서드나 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 통해 자동으로 호출됩니다.

### [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") 사용하기

[`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") 구성 요소는 SELECT 문의 결과를 나타내는 데이터베이스 뷰를 만들 수 있게 하는 `CREATE VIEW` DDL 구성 요소를 지원합니다. 테이블과 달리 뷰는 데이터를 직접 저장하지 않습니다. 대신 뷰에 접근할 때마다 기반 SELECT 쿼리를 동적으로 평가합니다. SQLAlchemy에 포함된 모든 백엔드는 호환되는 SQL 구문을 지원합니다.

임의의 테이블 조합에 대해 만든 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에서 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") 표현식을 만들 수 있습니다:

```python
>>> from sqlalchemy.sql.ddl import CreateView
>>> select_stmt = select(user.c.user_id, user.c.user_name).where(user.c.status == "active")
>>> create_view = CreateView(select_stmt, "active_users")
```

이 구성 요소를 문자열화하면 `CREATE VIEW` 구문을 볼 수 있습니다:

```python
>>> print(create_view)
CREATE VIEW active_users AS SELECT "user".user_id, "user".user_name
FROM "user"
WHERE "user".status = 'active'
```

만들어질 뷰의 구조에 대응하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 객체가 생성되는 즉시 [`CreateView.table`](#sqlalchemy.schema.CreateView.table "sqlalchemy.schema.CreateView.table") 어트리뷰트를 통해 접근할 수 있습니다. 새 Core [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체는 다른 선택 가능 객체처럼 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 사용할 수 있습니다:

```python
>>> view_stmt = select(create_view.table).where(create_view.table.c.user_id > 5)
>>> print(view_stmt)
SELECT active_users.user_id, active_users.user_name
FROM active_users
WHERE active_users.user_id > :user_id_1
```

[`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")의 DDL은 표준 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 메서드나 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드를 호출하거나, 구성 요소를 직접 실행하여 데이터베이스에서 실행할 수 있습니다.

```pycon+sql
>>> with engine.begin() as connection:
...     connection.execute(create_view)
BEGIN (implicit)
CREATE VIEW active_users AS SELECT user.user_id, user.user_name
FROM user
WHERE user.status = 'active'
COMMIT
```

이제 데이터베이스에 새 뷰 `active_users`가 있으며, 뷰를 쿼리할 때마다 SELECT 문을 동적으로 평가합니다.

[`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션과 상호 작용합니다. [`CreateView.metadata`](#sqlalchemy.schema.CreateView.params.metadata "sqlalchemy.schema.CreateView") 매개변수를 사용하여 명시적 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 전달할 수 있으며, [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 같은 작업을 사용하여 더 큰 DDL 시퀀스 안에서 CREATE / DROP DDL을 내보낼 수 있습니다. [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")는 [`Table.set_creator_ddl()`](#sqlalchemy.schema.Table.set_creator_ddl "sqlalchemy.schema.Table.set_creator_ddl") 메서드를 통해 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 자신을 포함시키고 [`Table.set_dropper_ddl()`](#sqlalchemy.schema.Table.set_dropper_ddl "sqlalchemy.schema.Table.set_dropper_ddl") 요소에 [`DropView`](ddl.md#sqlalchemy.schema.DropView "sqlalchemy.schema.DropView")도 적용하므로, [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 `CREATE VIEW`와 `DROP VIEW`가 내보내집니다.

```pycon+sql
>>> create_view = CreateView(select_stmt, "active_users", metadata=metadata_obj)
>>> metadata_obj.create_all(engine)
BEGIN (implicit)
PRAGMA main.table_info("active_users")
...
CREATE VIEW active_users AS SELECT user.user_id, user.user_name
FROM user
WHERE user.status = 'active'
COMMIT
```

다른 테이블에 사용하는 것과 똑같이 [`CreateView.table`](#sqlalchemy.schema.CreateView.table "sqlalchemy.schema.CreateView.table")에 [`Table.drop()`](#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")을 사용하여 이 뷰에 대해서만 DROP을 내보낼 수 있습니다. 그러면 [`DropView`](ddl.md#sqlalchemy.schema.DropView "sqlalchemy.schema.DropView") DDL 구성 요소가 호출됩니다.

```pycon+sql
>>> create_view.table.drop(engine)
DROP VIEW active_users
COMMIT
```

[`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")는 대상 데이터베이스가 지원하는 경우 `TEMPORARY`, `OR REPLACE`, `MATERIALIZED` 같은 선택적 플래그를 지원합니다:

```python
>>> # Create a view with OR REPLACE
>>> stmt = CreateView(
...     select(user.c.user_id, user.c.user_name),
...     "user_snapshot",
...     or_replace=True,
... )
>>> print(stmt)
CREATE OR REPLACE VIEW user_snapshot AS SELECT user.user_id, user.user_name
FROM user
```

`OR REPLACE` 절은 기본적으로 “checkfirst” 쿼리를 사용하지 않는 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")의 단순한 사용을 포함하여 모든 형식에서 렌더링됩니다:

```python
>>> stmt.table.create(engine)
BEGIN (implicit)
CREATE OR REPLACE VIEW user_snapshot AS SELECT user.user_id, user.user_name
FROM user
COMMIT
```

팁

정확한 구문 `OR REPLACE`는 PostgreSQL, Oracle Database, MySQL, MariaDB가 지원합니다. Microsoft SQL Server에서 [`CreateView.or_replace`](#sqlalchemy.schema.CreateView.params.or_replace "sqlalchemy.schema.CreateView")와 함께 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")를 사용하면 동등한 키워드 `OR ALTER`를 대신 내보냅니다. 나머지 SQLAlchemy 네이티브 방언인 SQLite는 예외로 남아 있습니다. SQLite에서는 방언별 매개변수 `sqlite_if_not_exists`를 사용하여 이미 있는지 확인하면서 뷰를 만들 수 있습니다:

```python
stmt = CreateView(
    select(user.c.user_id, user.c.user_name),
    "user_snapshot",
    sqlite_if_not_exists=True,
)
```

`sqlite_if_not_exists`는 [`CreateView.or_replace`](#sqlalchemy.schema.CreateView.params.or_replace "sqlalchemy.schema.CreateView")와 의미가 다르므로 별개입니다. 전자는 기존 뷰를 수정하지 않고 그대로 두지만, [`CreateView.or_replace`](#sqlalchemy.schema.CreateView.params.or_replace "sqlalchemy.schema.CreateView")는 기존 뷰의 정의를 업데이트합니다.

[`CreateView.materialized`](#sqlalchemy.schema.CreateView.params.materialized "sqlalchemy.schema.CreateView")를 지정하여 `MATERIALIZED` 키워드를 내보낼 수 있습니다:

```python
>>> stmt = CreateView(
...     select(user.c.user_id, user.c.user_name),
...     "user_snapshot",
...     materialized=True,
... )
>>> print(stmt)
CREATE MATERIALIZED VIEW user_snapshot AS SELECT user.user_id, user.user_name
FROM user
```

구체화된 뷰는 쿼리 결과를 물리적으로 저장하며 복잡한 쿼리에서 성능 이점을 제공할 수 있지만, 보통 데이터베이스별 명령을 사용하여 주기적으로 새로 고쳐야 합니다. 현재 Oracle 백엔드와 PostgreSQL 백엔드가 `MATERIALIZED`를 지원합니다. 다만 `MATERIALIZED`를 `OR REPLACE`와 함께 사용할 수 없는 경우가 있을 수 있습니다.

### [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")나 [`Select.into()`](selectable.md#sqlalchemy.sql.expression.Select.into "sqlalchemy.sql.expression.Select.into") 사용하기

[`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소와 이를 보완하는 메서드 [`Select.into()`](selectable.md#sqlalchemy.sql.expression.Select.into "sqlalchemy.sql.expression.Select.into")는, 임의의 SELECT 문의 내용을 나타내는 새 테이블을 데이터베이스에 만들 수 있게 하는 “CREATE TABLE AS” / “SELECT INTO” DDL 구성 요소를 지원합니다. SQLAlchemy에 포함된 모든 백엔드는 호환되는 SQL 구문을 지원합니다.

임의의 테이블 조합에 대해 만든 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에서 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 표현식을 만들 수 있습니다:

```python
>>> from sqlalchemy import select, CreateTableAs
>>> select_stmt = select(user.c.user_id, user.c.user_name).where(
...     user.c.user_name.like("sponge%")
... )
>>> create_table_as = CreateTableAs(select_stmt, "spongebob_users")
```

동등한 [`Select.into()`](selectable.md#sqlalchemy.sql.expression.Select.into "sqlalchemy.sql.expression.Select.into") 메서드도 사용할 수 있으며, 이 역시 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") 구성 요소를 만듭니다:

```python
>>> create_table_as = select_stmt.into("spongebob_users")
```

대부분의 백엔드에서 이 구성 요소를 문자열화하면 `CREATE TABLE AS` 구문을 볼 수 있습니다:

```python
>>> print(create_table_as)
CREATE TABLE spongebob_users AS SELECT "user".user_id, "user".user_name
FROM "user"
WHERE "user".user_name LIKE 'sponge%'
```

Microsoft SQL Server에서는 대신 SELECT INTO가 생성됩니다:

```python
>>> from sqlalchemy.dialects import mssql
>>> print(create_table_as.compile(dialect=mssql.dialect()))
SELECT [user].user_id, [user].user_name INTO spongebob_users
FROM [user]
WHERE [user].user_name LIKE 'sponge%'
```

만들어질 뷰의 구조에 대응하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 객체가 생성되는 즉시 [`CreateTableAs.table`](#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 접근할 수 있습니다. 새 Core [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체는 다른 선택 가능 객체처럼 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 사용할 수 있습니다:

```python
>>> ctas_stmt = select(create_table_as.table).where(create_table_as.table.c.user_id > 5)
>>> print(ctas_stmt)
SELECT spongebob_users.user_id, spongebob_users.user_name
FROM spongebob_users
WHERE spongebob_users.user_id > :user_id_1
```

[`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")의 DDL은 표준 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 메서드나 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드를 호출하거나, 구성 요소를 직접 실행하여 데이터베이스에서 실행할 수 있습니다.

```pycon+sql
>>> with engine.begin() as connection:
...     connection.execute(create_table_as)
BEGIN (implicit)
CREATE TABLE spongebob_users AS SELECT user.user_id, user.user_name
FROM user
WHERE user.user_name LIKE 'sponge%'
COMMIT
```

이제 데이터베이스에 SELECT 문이 반환할 모든 열과 행을 포함하는 새 테이블 `spongebob_users`가 있습니다. 이는 데이터베이스의 실제 테이블이며, 삭제할 때까지 남아 있습니다(자동으로 삭제되는 임시 테이블이거나 트랜잭션 DDL이 롤백되는 경우는 예외입니다).

[`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")처럼 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")도 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션과 상호 작용합니다. [`CreateTableAs.metadata`](#sqlalchemy.schema.CreateTableAs.params.metadata "sqlalchemy.schema.CreateTableAs") 매개변수를 사용하여 명시적 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 전달할 수 있으며, [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 같은 작업을 사용하여 더 큰 DDL 시퀀스 안에서 CREATE / DROP DDL을 내보낼 수 있습니다. [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")는 [`Table.set_creator_ddl()`](#sqlalchemy.schema.Table.set_creator_ddl "sqlalchemy.schema.Table.set_creator_ddl") 메서드를 통해 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 자신을 포함시키므로, [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 `CREATE TABLE AS <statement>`가 내보내집니다.

```pycon+sql
>>> create_table_as = CreateTableAs(select_stmt, "spongebob_users", metadata=metadata_obj)
>>> metadata_obj.create_all(engine)
BEGIN (implicit)
PRAGMA main.table_info("spongebob_users")
...
CREATE TABLE spongebob_users AS SELECT user.user_id, user.user_name
FROM user
WHERE user.user_name LIKE 'sponge%'
COMMIT
```

다른 테이블에 사용하는 것과 똑같이 [`CreateTableAs.table`](#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table")에 [`Table.drop()`](#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")을 사용하여 이 테이블에 대해서만 DROP을 내보낼 수 있습니다.

```pycon+sql
>>> create_table_as.table.drop(engine)
DROP TABLE spongebob_users
COMMIT
```

[`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")와 [`Select.into()`](selectable.md#sqlalchemy.sql.expression.Select.into "sqlalchemy.sql.expression.Select.into")는 모두 대상 데이터베이스가 지원하는 경우 `TEMPORARY`와 `IF NOT EXISTS` 같은 선택적 플래그를 지원합니다:

```python
>>> # Create a temporary table with IF NOT EXISTS
>>> stmt = select(user.c.user_id, user.c.user_name).into(
...     "temp_snapshot", temporary=True, if_not_exists=True
... )
>>> print(stmt)
CREATE TEMPORARY TABLE IF NOT EXISTS temp_snapshot AS SELECT user_account.id, user_account.name
FROM user_account
```

`IF NOT EXISTS` 절은 기본적으로 “checkfirst” 쿼리를 사용하지 않는 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")의 단순한 사용을 포함하여 모든 형식에서 렌더링됩니다:

```python
>>> stmt.table.create(engine)
BEGIN (implicit)
CREATE TEMPORARY TABLE IF NOT EXISTS temp_snapshot AS SELECT user.user_id, user.user_name
FROM user
COMMIT
```

## [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 백엔드별 옵션

[`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 데이터베이스별 옵션을 지원합니다. 예를 들어 MySQL에는 “MyISAM”과 “InnoDB”를 포함한 여러 테이블 백엔드 타입이 있습니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 `mysql_engine`을 사용하여 이를 표현할 수 있습니다:

```python
addresses = Table(
    "engine_email_addresses",
    metadata_obj,
    Column("address_id", Integer, primary_key=True),
    Column("remote_user_id", Integer, ForeignKey(users.c.user_id)),
    Column("email_address", String(20)),
    mysql_engine="InnoDB",
)
```

다른 백엔드도 테이블 수준 옵션을 지원할 수 있으며, 이는 각 방언의 개별 문서 섹션에서 설명합니다.

## Column, Table, MetaData API

| 객체 이름 | 설명 |
| --- | --- |
| [Column](#sqlalchemy.schema.Column) | 데이터베이스 테이블의 열을 나타냅니다. |
| [CreateTableAs](#sqlalchemy.schema.CreateTableAs) | CREATE TABLE … AS 문을 나타냅니다. |
| [CreateView](#sqlalchemy.schema.CreateView) | CREATE VIEW 문을 나타냅니다. |
| [HasRowPos](#sqlalchemy.sql._annotated_cols.HasRowPos) | 테이블을 선택할 때 반환될 위치별 타입을 나타내는 데 사용하는 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")의 프로토콜입니다. |
| [MetaData](#sqlalchemy.schema.MetaData) | [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 그와 연관된 스키마 구성 요소의 컬렉션입니다. |
| [Named](#sqlalchemy.schema.Named) | SQLAlchemy가 다양한 방식으로 해석하는 이름 있는 디스크립터입니다. |
| [SchemaConst](#sqlalchemy.schema.SchemaConst) |  |
| [SchemaItem](#sqlalchemy.schema.SchemaItem) | 데이터베이스 스키마를 정의하는 항목의 기본 클래스입니다. |
| [Table](#sqlalchemy.schema.Table) | 데이터베이스의 테이블을 나타냅니다. |
| [TypedColumns](#sqlalchemy.schema.TypedColumns) | 일반적으로 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 타입이 지정된 열을 나타내지만, [`FromClause.with_cols()`](selectable.md#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") 메서드를 통해 대부분의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스와도 함께 사용할 수 있는 클래스입니다. |

***attribute* [`sqlalchemy.schema.sqlalchemy.schema.`](#sqlalchemy.schema.sqlalchemy.schema)sqlalchemy.schema.BLANK_SCHEMA**
  [`SchemaConst.BLANK_SCHEMA`](#sqlalchemy.schema.SchemaConst.BLANK_SCHEMA "sqlalchemy.schema.SchemaConst.BLANK_SCHEMA")를 참조합니다.

***attribute* [`sqlalchemy.schema.sqlalchemy.schema.`](#sqlalchemy.schema.sqlalchemy.schema)sqlalchemy.schema.RETAIN_SCHEMA**
  [`SchemaConst.RETAIN_SCHEMA`](#sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA "sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA")를 참조합니다

***class* sqlalchemy.schema.Column**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.schema.SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem"), [`sqlalchemy.sql.expression.ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause"), [`sqlalchemy.sql._annotated_cols.Named`](#sqlalchemy.schema.Named "sqlalchemy.sql._annotated_cols.Named")

  데이터베이스 테이블의 열을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__eq__](#sqlalchemy.schema.Column.__eq__)() | `==` 연산자를 구현합니다. |
  | [__init__](#sqlalchemy.schema.Column.__init__)() | 새 `Column` 객체를 생성합니다. |
  | [__le__](#sqlalchemy.schema.Column.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.schema.Column.__lt__)() | `<` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.schema.Column.__ne__)() | `!=` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.schema.Column.all_)() | 부모 객체에 대한 [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [anon_key_label](#sqlalchemy.schema.Column.anon_key_label) |  |
  | [anon_label](#sqlalchemy.schema.Column.anon_label) |  |
  | [any_](#sqlalchemy.schema.Column.any_)() | 부모 객체에 대한 [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [argument_for](#sqlalchemy.schema.Column.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [asc](#sqlalchemy.schema.Column.asc)() | 부모 객체에 대한 [`asc()`](sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [between](#sqlalchemy.schema.Column.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.schema.Column.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.schema.Column.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.schema.Column.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.schema.Column.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.schema.Column.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.schema.Column.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.schema.Column.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [cast](#sqlalchemy.schema.Column.cast)() | 타입 캐스트, 즉 `CAST(<expression> AS <type>)`를 만듭니다. |
  | [collate](#sqlalchemy.schema.Column.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [compare](#sqlalchemy.schema.Column.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.schema.Column.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [concat](#sqlalchemy.schema.Column.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.schema.Column.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [copy](#sqlalchemy.schema.Column.copy)() |  |
  | [desc](#sqlalchemy.schema.Column.desc)() | 부모 객체에 대한 [`desc()`](sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [dialect_kwargs](#sqlalchemy.schema.Column.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.Column.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [distinct](#sqlalchemy.schema.Column.distinct)() | 부모 객체에 대한 [`distinct()`](sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.schema.Column.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [expression](#sqlalchemy.schema.Column.expression) | 열 표현식을 반환합니다. |
  | [foreign_keys](#sqlalchemy.schema.Column.foreign_keys) | 이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관된 모든 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션입니다. |
  | [get_children](#sqlalchemy.schema.Column.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_dialect_option](#sqlalchemy.schema.Column.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [icontains](#sqlalchemy.schema.Column.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.schema.Column.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.schema.Column.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.schema.Column.in_)() | `in` 연산자를 구현합니다. |
  | [index](#sqlalchemy.schema.Column.index) | [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수의 값입니다. |
  | [info](#sqlalchemy.schema.Column.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [inherit_cache](#sqlalchemy.schema.Column.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [is_](#sqlalchemy.schema.Column.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.schema.Column.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.schema.Column.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.schema.Column.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.schema.Column.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.schema.Column.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.schema.Column.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [key](#sqlalchemy.schema.Column.key) | 일부 상황에서 Python 네임스페이스의 이 객체를 가리키는 ‘키’입니다. |
  | [kwargs](#sqlalchemy.schema.Column.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [label](#sqlalchemy.schema.Column.label)() | 열 레이블, 즉 `<columnname> AS <name>`을 만듭니다. |
  | [like](#sqlalchemy.schema.Column.like)() | `like` 연산자를 구현합니다. |
  | [match](#sqlalchemy.schema.Column.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.schema.Column.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.schema.Column.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.schema.Column.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.schema.Column.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.schema.Column.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.schema.Column.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.schema.Column.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.schema.Column.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.schema.Column.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.schema.Column.nullslast)() | 부모 객체에 대한 [`nulls_last()`](sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.schema.Column.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.schema.Column.operate)() | 인수에 대해 연산합니다. |
  | [params](#sqlalchemy.schema.Column.params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [proxy_set](#sqlalchemy.schema.Column.proxy_set) | 우리가 프록시하는 모든 열의 집합 |
  | [references](#sqlalchemy.schema.Column.references)() | 이 Column이 외래 키를 통해 주어진 열을 참조하면 True를 반환합니다. |
  | [reflect_only_elements](#sqlalchemy.schema.Column.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |
  | [regexp_match](#sqlalchemy.schema.Column.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.schema.Column.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [reverse_operate](#sqlalchemy.schema.Column.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [self_group](#sqlalchemy.schema.Column.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [shares_lineage](#sqlalchemy.schema.Column.shares_lineage)() | 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 이 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와 공통 조상을 가지면 True를 반환합니다. |
  | [startswith](#sqlalchemy.schema.Column.startswith)() | `startswith` 연산자를 구현합니다. |
  | [timetuple](#sqlalchemy.schema.Column.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |
  | [unique](#sqlalchemy.schema.Column.unique) | [`Column.unique`](#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 매개변수의 값입니다. |
  | [unique_params](#sqlalchemy.schema.Column.unique_params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)__eq__(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__eq__` 메서드

    `==` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a = b`를 만듭니다. 대상이 `None`이면 `a IS NULL`을 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)__init__(*_Column__name_pos: str | _CovariantTypeEngineArgument[_T] | [SchemaEventTarget](events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, *_Column__type_pos: _CovariantTypeEngineArgument[_T] | [SchemaEventTarget](events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") | None = None*, */*, args: [SchemaEventTarget](events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *name: str | None = None*, *type_: _CovariantTypeEngineArgument[_T] | None = None*, *autoincrement: _AutoIncrementType = 'auto'*, *default: Any | None = _NoArg.NO_ARG*, *insert_default: Any | None = _NoArg.NO_ARG*, *doc: str | None = None*, *key: str | None = None*, *index: bool | None = None*, *unique: bool | None = None*, *info: _InfoType | None = None*, *nullable: bool | Literal[SchemaConst.NULL_UNSPECIFIED] | None = SchemaConst.NULL_UNSPECIFIED*, *onupdate: Any | None = None*, *primary_key: bool = False*, *server_default: _ServerDefaultArgument | None = None*, *server_onupdate: _ServerOnUpdateArgument | None = None*, *quote: bool | None = None*, *system: bool = False*, *comment: str | None = None*, *insert_sentinel: bool = False*, *_omit_from_statements: bool = False*, *_proxies: Any | None = None*, *dialect_kwargs: Any*)**
    새 `Column` 객체를 생성합니다.

    **매개변수:**
      - **name** –

        데이터베이스에 표현되는 이 열의 이름입니다. 이 인수는 첫 번째 위치 인수이거나 키워드로 지정할 수 있습니다.

        대문자를 포함하지 않는 이름은 대소문자를 구분하지 않는 이름으로 취급되며, 예약어가 아닌 한 따옴표로 묶이지 않습니다. 대문자가 하나라도 있는 이름은 따옴표로 묶여 그대로 전송됩니다. 이 동작은 Oracle Database처럼 대문자 이름을 대소문자를 구분하지 않는 이름으로 표준화하는 데이터베이스에도 적용된다는 점에 유의하세요.

        name 필드는 생성 시점에 생략하고 나중에, Column이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되기 전 언제든지 적용할 수 있습니다. 이는 [`declarative`](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/api.html#module-sqlalchemy.ext.declarative "sqlalchemy.ext.declarative") 확장 안에서 편리하게 사용할 수 있도록 지원하기 위함입니다.
      - **type_** –

        열의 타입으로, [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")을 서브클래싱하는 인스턴스를 사용하여 나타냅니다. 타입에 인수가 필요하지 않으면 타입의 클래스를 보낼 수도 있습니다. 예를 들면 다음과 같습니다:

        ```python
        # use a type with arguments
        Column("data", String(50))

        # use no arguments
        Column("level", Integer)
        ```

        `type` 인수는 두 번째 위치 인수이거나 키워드로 지정할 수 있습니다.

        `type`이 `None`이거나 생략되면 먼저 특수 타입 [`NullType`](type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")이 기본값이 됩니다. 이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")나 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 사용하여 다른 열을 참조하게 되면, 그 원격 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대해 외래 키가 해석되는 시점에 원격으로 참조되는 열의 타입이 이 열에도 복사됩니다.
      - ***args** – 추가 위치 인수에는 열에 옵션으로 적용될 다양한 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 파생 구성 요소가 포함됩니다. 여기에는 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint"), [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey"), [`ColumnDefault`](defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), [`Computed`](defaults.md#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed"), [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")의 인스턴스가 포함됩니다. 경우에 따라 `server_default`, `default`, `unique` 같은 동등한 키워드 인수를 사용할 수 있습니다.
      - **autoincrement** –

        **외래 키 의존성이 없는 정수 기본 키 열**에 대해 “자동 증가” 의미 체계를 설정합니다(더 구체적인 정의는 이 docstring의 뒷부분 참고). 이는 테이블 생성 중 이 열에 대해 내보내지는 [DDL](../glossary.md#term-DDL)과, INSERT 문이 컴파일되고 실행될 때 열이 고려되는 방식에 영향을 줄 수 있습니다.

        기본값은 문자열 `"auto"`로, 다른 클라이언트 측 또는 서버 측 기본값 구성 요소가 지정되지 않은 INTEGER 타입의 단일 열(즉 비복합) 기본 키가 자동으로 자동 증가 의미 체계를 받아야 함을 나타냅니다. 다른 값으로는 `True`([복합 기본 키](../glossary.md#term-composite-primary-key)에 대해서도 이 열이 자동 증가 의미 체계를 갖도록 강제), `False`(이 열은 절대 자동 증가 의미 체계를 갖지 않아야 함), 문자열 `"ignore_fk"`(외래 키 열을 위한 특수한 경우, 아래 참고)가 있습니다.

        ”자동 증가 의미 체계”라는 용어는 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create") 같은 메서드가 호출될 때 CREATE TABLE 문 안에서 열에 대해 내보내지는 DDL의 종류와, INSERT 문이 컴파일되어 데이터베이스에 내보내질 때 열이 고려되는 방식을 모두 가리킵니다.

        - **DDL 렌더링**(즉 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all"), [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")): 연관된 다른 기본값 생성 구성 요소([`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")나 [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소 등)가 없는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 사용하면, 이 매개변수는 PostgreSQL의 `SERIAL`, MySQL의 `AUTO_INCREMENT`, SQL Server의 `IDENTITY` 같은 데이터베이스별 키워드도 렌더링해야 함을 뜻합니다. 모든 데이터베이스 백엔드에 “암묵적” 기본값 생성기가 있는 것은 아닙니다. 예를 들어 Oracle Database 백엔드에서는 자동 생성 구성 요소가 데이터베이스에도 만들어지도록 렌더링되는 DDL에 포함되려면 항상 [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 같은 명시적 구성 요소를 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 포함해야 합니다.
        - **INSERT 의미 체계**(즉 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소가 SQL 문자열로 컴파일된 다음 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 등을 사용하여 데이터베이스에서 실행될 때): 단일 행 INSERT 문은 이 열에 대해 새 정수 기본 키 값을 자동으로 만드는 것으로 알려지며, 이 값은 문이 호출된 뒤 [`Result`](connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체의 [`CursorResult.inserted_primary_key`](connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트를 통해 접근할 수 있습니다. 이는 ORM 매핑 객체가 데이터베이스에 저장될 때 ORM을 사용하는 경우에도 적용되며, 새 정수 기본 키를 해당 객체의 [아이덴티티 키](../glossary.md#term-identity-key)의 일부로 사용할 수 있음을 나타냅니다. 이 동작은 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관된 DDL 구성 요소가 무엇인지와 관계없이 일어나며, 위의 앞선 항목에서 설명한 “DDL 렌더링” 동작과는 독립적입니다.

        이 매개변수를 `True`로 설정하여 복합(즉 여러 열) 기본 키의 일부인 열이 자동 증가 의미 체계를 가져야 함을 나타낼 수 있습니다. 다만 기본 키 안에서 하나의 열만 이 설정을 가질 수 있다는 점에 유의하세요. 클라이언트 측 또는 서버 측 기본값이 구성된 열에서 자동 증가 의미 체계를 나타내기 위해 `True`로 설정할 수도 있지만, 모든 방언이 모든 스타일의 기본값을 “자동 증가”로 수용할 수 있는 것은 아니라는 점에 유의하세요. INTEGER 데이터 타입을 가진 단일 열 기본 키에서 자동 증가 의미 체계를 비활성화하기 위해 `False`로 설정할 수도 있습니다.

        이 설정은 다음과 같은 열에*만* 효과가 있습니다.

        - 정수에서 파생된 열(즉 INT, SMALLINT, BIGINT).
        - 기본 키의 일부인 열
        - 값이 `'ignore_fk'`로 지정되지 않은 한, [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 통해 다른 열을 참조하지 않는 열:

          ```python
          # turn on autoincrement for this column despite
          # the ForeignKey()
          Column(
              "id",
              ForeignKey("other.id"),
              primary_key=True,
              autoincrement="ignore_fk",
          )
          ```

        외래 키를 통해 다른 열을 참조하는 열은 다른 곳에서 비롯된 값을 참조해야 하므로, 그러한 열에 “자동 증가”를 활성화하는 것은 보통 바람직하지 않습니다.

        위의 기준을 충족하는 열에서 이 설정은 다음과 같은 효과가 있습니다.

        - 열에 [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity")처럼 백엔드가 지원하는 기본값 생성 구성 요소가 이미 포함되어 있지 않으면, 열에 대해 내보내지는 DDL에는 특정 백엔드에서 이 열을 “자동 증가” 열로 나타내기 위한 데이터베이스별 키워드가 포함됩니다. 주요 SQLAlchemy 방언의 동작은 다음과 같습니다.

          - MySQL과 MariaDB에서는 AUTO INCREMENT
          - PostgreSQL에서는 SERIAL
          - MS-SQL에서는 IDENTITY - [`Column.autoincrement`](#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수가 [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소보다 먼저 있었으므로, 이 구성 요소가 없어도 일어납니다.
          - SQLite - SQLite 정수 기본 키 열은 암묵적으로 “자동 증가”하며 추가 키워드가 렌더링되지 않습니다. 특수한 SQLite 키워드 `AUTOINCREMENT`의 렌더링은 불필요하고 데이터베이스 공급업체가 권장하지 않으므로 포함되지 않습니다. 더 자세한 배경은 [SQLite 자동 증가 동작](../dialects/sqlite.md#sqlite-autoincrement) 섹션을 참고하세요.
          - Oracle Database - 현재 Oracle Database 방언에는 사용할 수 있는 기본 “자동 증가” 기능이 없습니다. 대신 이를 위해 [`Identity`](defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소를 권장합니다([`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소도 사용할 수 있습니다).
          - 서드파티 방언 - 구체적인 동작에 관한 자세한 내용은 해당 방언의 문서를 참조하세요.
        - [`Insert.inline()`](dml.md#sqlalchemy.sql.expression.Insert.inline "sqlalchemy.sql.expression.Insert.inline") 수정자를 설정하지 않은 단일 행 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소가 컴파일되고 실행되면, 이 열에 새로 생성된 기본 키 값이 사용 중인 데이터베이스 드라이버에 맞는 방법으로 문 실행 시 자동으로 조회됩니다.

          - MySQL, SQLite - `cursor.lastrowid()` 호출(<https://www.python.org/dev/peps/pep-0249/#lastrowid> 참고)
          - PostgreSQL, SQL Server, Oracle Database - INSERT 문을 렌더링할 때 RETURNING이나 이에 상응하는 구성 요소를 사용한 다음, 실행 후 새로 생성된 기본 키 값을 조회
          - [`Table.implicit_returning`](#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table")을 False로 설정한 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 PostgreSQL, Oracle Database - [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 한해, 새로 생성된 기본 키 값을 클라이언트가 사용할 수 있도록 INSERT 문이 실행되기 전에 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 명시적으로 호출
          - [`Table.implicit_returning`](#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table")을 False로 설정한 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 SQL Server - INSERT 문이 호출된 뒤 새로 생성된 기본 키 값을 조회하기 위해 `SELECT scope_identity()` 구성 요소를 사용
          - 서드파티 방언 - 구체적인 동작에 관한 자세한 내용은 해당 방언의 문서를 참조하세요.
        - 매개변수 리스트로 호출되는(즉 “executemany” 의미 체계) 여러 행 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소의 경우 기본 키 조회 동작은 일반적으로 비활성화됩니다. 그러나 psycopg2의 “빠른 insertmany” 기능처럼 “executemany”에 대해 새 기본 키 값의 리스트를 조회하는 데 사용할 수 있는 특별한 API가 있을 수 있습니다. 이러한 기능은 매우 새로운 것이며 아직 문서에서 충분히 다루지 않았을 수 있습니다.
      - **default** –

        이 열의 *기본값*을 나타내는 스칼라, Python 콜러블 또는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식으로, insert의 VALUES 절에 이 열이 달리 지정되지 않으면 삽입 시 호출됩니다. 이는 [`ColumnDefault`](defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")를 위치 인수로 사용하는 것의 줄임 방법입니다. 인수 구조에 관한 전체 내용은 그 클래스를 참고하세요.

        이 인수를 데이터베이스 측에 기본값 생성기를 만드는 [`Column.server_default`](#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")와 대조해 보세요.

        더 보기

        [열 INSERT/UPDATE 기본값](defaults.md#metadata-defaults-toplevel)
      - **insert_default** –

        [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")과의 호환성을 위한 [`Column.default`](#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")의 별칭입니다.

        버전 2.0.31에 추가.
      - **doc** – ORM 등이 Python 측에서 어트리뷰트를 문서화하는 데 사용할 수 있는 선택적 문자열입니다. 이 어트리뷰트는 SQL 주석을 렌더링하지 **않습니다**. 그 용도로는 [`Column.comment`](#sqlalchemy.schema.Column.params.comment "sqlalchemy.schema.Column") 매개변수를 사용하세요.
      - **key** – [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 이 `Column` 객체를 식별할 선택적 문자열 식별자입니다. 키를 제공하면 이것이 ORM 어트리뷰트 매핑을 포함하여 애플리케이션 안에서 `Column`을 참조하는 유일한 식별자가 됩니다. `name` 필드는 SQL을 렌더링할 때만 사용됩니다.
      - **index** –

        `True`이면 이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대해 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소가 자동으로 생성됨을 나타냅니다. 그 결과 DDL 생성 작업이 호출될 때 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 “CREATE INDEX” 문이 내보내집니다.

        이 플래그를 사용하는 것은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소 자체의 수준에서 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소를 명시적으로 사용하는 것과 동등합니다:

        ```python
        Table(
            "some_table",
            metadata,
            Column("x", Integer),
            Index("ix_some_table_x", "x"),
        )
        ```

        [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 [`Index.unique`](constraints.md#sqlalchemy.schema.Index.params.unique "sqlalchemy.schema.Index") 플래그를 추가하려면 [`Column.unique`](#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 플래그와 [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 플래그를 동시에 True로 설정하세요. 그러면 “CREATE INDEX” 대신 “CREATE UNIQUE INDEX” DDL 명령이 렌더링되는 효과가 있습니다.

        인덱스의 이름은 [기본 명명 규칙](constraints.md#constraint-default-naming-convention)을 사용하여 생성되며, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소의 경우 `ix_<tablename>_<columnname>` 형식입니다.

        이 플래그는 기본 구성의 단일 열 인덱스를 테이블 정의에 추가하는 흔한 경우를 위한 편의 기능으로만 의도된 것이므로, 둘 이상의 열을 포괄하는 복합 인덱스, SQL 표현식이나 정렬이 있는 인덱스, 백엔드별 인덱스 구성 옵션, 특정 이름을 사용하는 인덱스를 포함한 대부분의 사용 사례에서는 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소를 명시적으로 사용하는 것을 우선해야 합니다.

        참고

        [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.index`](#sqlalchemy.schema.Column.index "sqlalchemy.schema.Column.index") 어트리뷰트는 이 열이 인덱싱되어 있는지를 **나타내지 않으며**, 여기서 이 플래그를 명시적으로 설정했는지만 나타냅니다. 열의 인덱스를 보려면 [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes") 컬렉션을 보거나 [`Inspector.get_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")를 사용하세요.

        더 보기

        [인덱스](constraints.md#schema-indexes)

        [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions)

        [`Column.unique`](#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column")
      - **info** – 이 객체의 [`SchemaItem.info`](#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **nullable** –

        `False`로 설정하면 열의 DDL을 생성할 때 “NOT NULL” 구문이 추가됩니다. `True`이면 보통 아무것도 생성하지 않지만(SQL에서는 기본값이 “NULL”입니다), 백엔드에 따른 매우 특수한 일부 예외 상황에서는 “NULL”이 명시적으로 렌더링될 수 있습니다. [`Column.primary_key`](#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column")도 `True`이거나 열이 `Identity`를 지정하는 경우가 아니면 기본값은 `True`이며, 그런 경우 기본값은 `False`입니다. 이 매개변수는 CREATE TABLE 문을 내보낼 때만 사용됩니다.

        참고

        열이 `Identity`를 지정하면 DDL 컴파일러는 일반적으로 이 매개변수를 무시합니다. PostgreSQL 데이터베이스에서는 이 매개변수를 명시적으로 `True`로 설정하여 널 허용 identity 열을 만들 수 있습니다.
      - **onupdate** –

        UPDATE 문 안에서 열에 적용할 기본값을 나타내는 스칼라, Python 콜러블 또는 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")로, update의 SET 절에 이 열이 없으면 업데이트 시 호출됩니다. 이는 `for_update=True`와 함께 [`ColumnDefault`](defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")를 위치 인수로 사용하는 것의 줄임 방법입니다.

        더 보기

        [열 INSERT/UPDATE 기본값](defaults.md#metadata-defaults) - onupdate에 관한 전체 설명
      - **primary_key** – `True`이면 이 열을 기본 키 열로 표시합니다. 복합 기본 키를 지정하기 위해 여러 열에 이 플래그를 설정할 수 있습니다. 대안으로, 명시적 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체를 통해 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 키를 지정할 수 있습니다.
      - **server_default** –

        열의 DDL DEFAULT 값을 나타내는 [`FetchedValue`](defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 인스턴스, str, Unicode 또는 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소입니다.

        문자열 타입은 작은따옴표로 둘러싸여 그대로 내보내집니다:

        ```python
        Column("x", Text, server_default="val")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        x TEXT DEFAULT 'val'
        ```

        [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 표현식은 따옴표 없이 그대로 렌더링됩니다:

        ```python
        Column("y", DateTime, server_default=text("NOW()"))
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        y DATETIME DEFAULT NOW()
        ```

        문자열과 text()는 초기화 시 [`DefaultClause`](defaults.md#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause") 객체로 변환됩니다.

        이 매개변수는 컨텍스트상 유효한 SQLAlchemy 표현식이나 구성 요소의 복잡한 조합도 받을 수 있습니다:

        ```python
        from sqlalchemy import create_engine
        from sqlalchemy import Table, Column, MetaData, ARRAY, Text
        from sqlalchemy.dialects.postgresql import array

        engine = create_engine(
            "postgresql+psycopg2://scott:tiger@localhost/mydatabase"
        )
        metadata_obj = MetaData()
        tbl = Table(
            "foo",
            metadata_obj,
            Column(
                "bar", ARRAY(Text), server_default=array(["biz", "bang", "bash"])
            ),
        )
        metadata_obj.create_all(engine)
        ```

        위의 결과로 다음 SQL로 테이블이 생성됩니다.

        ```sql
        CREATE TABLE foo (
            bar TEXT[] DEFAULT ARRAY['biz', 'bang', 'bash']
        )
        ```

        이미 존재하는 열이 데이터베이스 측에서 기본값을 생성하고, 삽입 후 SQLAlchemy가 그 값을 사후에 가져올(post-fetch) 수 있음을 나타내려면 [`FetchedValue`](defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue")를 사용하세요. 이 구성 요소는 어떤 DDL도 지정하지 않으며, 구현은 트리거 등을 통해 데이터베이스에 맡겨집니다.

        더 보기

        [서버가 호출하는 DDL 명시적 기본값 표현식](defaults.md#server-defaults) - 서버 측 기본값에 관한 전체 설명
      - **server_onupdate** –

        트리거 같은 데이터베이스 측 기본값 생성 함수를 나타내는 [`FetchedValue`](defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 인스턴스입니다. 업데이트 후에 새로 생성된 값을 사용할 수 있음을 SQLAlchemy에 나타냅니다. 이 구성 요소는 실제로 데이터베이스 안에 어떤 종류의 생성 함수도 구현하지 않으며, 그것은 별도로 지정해야 합니다.

        경고

        이 지시어는 현재 MySQL의 “ON UPDATE CURRENT_TIMESTAMP()” 절을 만들지 **않습니다**. 이 절을 만드는 방법에 관한 배경은 [MySQL / MariaDB의 explicit_defaults_for_timestamp를 위한 ON UPDATE CURRENT TIMESTAMP 렌더링](../dialects/mysql.md#mysql-timestamp-onupdate)를 참고하세요.

        더 보기

        [암묵적으로 생성되는 값, 타임스탬프, 트리거되는 열 표시하기](defaults.md#triggered-columns)
      - **quote** – 이 열 이름의 따옴표 사용을 `True` 또는 `False`에 따라 강제로 켜거나 끕니다. 기본값 `None`으로 두면, 이름이 대소문자를 구분하는지(대문자가 하나 이상 있는 식별자는 대소문자를 구분하는 것으로 취급) 또는 예약어인지에 따라 열 식별자가 따옴표로 묶입니다. 이 플래그는 SQLAlchemy 방언이 알지 못하는 예약어에 따옴표를 강제할 때만 필요합니다.
      - **unique** –

        `True`이고 [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수가 기본값 `False`로 남아 있으면, 이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대해 [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소가 자동으로 생성됨을 나타냅니다. 그 결과 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 DDL 생성 작업이 호출될 때, 내보내지는 `CREATE TABLE` 문에 이 열을 참조하는 “UNIQUE CONSTRAINT” 절이 포함됩니다.

        이 플래그가 `True`이면서 동시에 [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수도 `True`로 설정되어 있으면, 대신 [`Index.unique`](constraints.md#sqlalchemy.schema.Index.params.unique "sqlalchemy.schema.Index") 매개변수가 `True`로 설정된 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소가 생성되는 효과가 있습니다. 추가 세부 사항은 [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column")의 문서를 참고하세요.

        이 플래그를 사용하는 것은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소 자체의 수준에서 [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소를 명시적으로 사용하는 것과 동등합니다:

        ```python
        Table("some_table", metadata, Column("x", Integer), UniqueConstraint("x"))
        ```

        고유 제약 조건 객체의 [`UniqueConstraint.name`](constraints.md#sqlalchemy.schema.UniqueConstraint.params.name "sqlalchemy.schema.UniqueConstraint") 매개변수는 기본값 `None`으로 남습니다. 둘러싸는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 [명명 규칙](constraints.md#constraint-naming-conventions)이 없으면 UNIQUE CONSTRAINT 구성 요소는 이름 없이 내보내지며, 이 경우 보통 데이터베이스별 명명 규칙이 적용됩니다.

        이 플래그는 기본 구성의 단일 열 고유 제약 조건을 테이블 정의에 추가하는 흔한 경우를 위한 편의 기능으로만 의도된 것이므로, 둘 이상의 열을 포괄하는 복합 제약 조건, 백엔드별 인덱스 구성 옵션, 특정 이름을 사용하는 제약 조건을 포함한 대부분의 사용 사례에서는 [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소를 명시적으로 사용하는 것을 우선해야 합니다.

        참고

        [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.unique`](#sqlalchemy.schema.Column.unique "sqlalchemy.schema.Column.unique") 어트리뷰트는 이 열에 고유 제약 조건이 있는지를 **나타내지 않으며**, 여기서 이 플래그를 명시적으로 설정했는지만 나타냅니다. 이 열이 관련될 수 있는 인덱스와 고유 제약 조건을 보려면 [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes") 컬렉션이나 [`Table.constraints`](#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints") 컬렉션을 보거나, [`Inspector.get_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")나 [`Inspector.get_unique_constraints()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")를 사용하세요

        더 보기

        [UNIQUE 제약 조건](constraints.md#schema-unique-constraint)

        [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions)

        [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column")
      - **system** –

        `True`이면 이 열이 “시스템” 열, 즉 데이터베이스가 자동으로 제공하는 열이며 `CREATE TABLE` 문의 열 목록에 포함되지 않아야 함을 나타냅니다.

        서로 다른 백엔드에서 열을 조건에 따라 다르게 렌더링해야 하는 더 정교한 시나리오에서는 [`CreateColumn`](ddl.md#sqlalchemy.schema.CreateColumn "sqlalchemy.schema.CreateColumn")에 대한 사용자 정의 컴파일 규칙을 고려하세요.
      - **comment** – 테이블 생성 시 SQL 주석을 렌더링할 선택적 문자열입니다.
      - **insert_sentinel** –

        이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을, 그 외에는 요건을 충족하는 기본 키 구성이 없는 테이블에서 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능의 성능을 최적화하는 데 사용하는 [삽입 센티널](../glossary.md#term-insert-sentinel)로 표시합니다.

        버전 2.0.10에 추가.

        더 보기

        [`insert_sentinel()`](ddl.md#sqlalchemy.schema.insert_sentinel "sqlalchemy.schema.insert_sentinel") - 센티널 열 선언을 위한 올인원 헬퍼

        [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

        [센티널 열 구성하기](connections.md#engine-insertmanyvalues-sentinel-columns)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)__le__(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)__lt__(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)__ne__(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__ne__` 메서드

    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)all_() → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)anon_key_label**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.anon_key_label`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.anon_key_label "sqlalchemy.sql.expression.ColumnElement.anon_key_label") 어트리뷰트

    버전 1.4부터 폐지됨: [`ColumnElement.anon_key_label`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.anon_key_label "sqlalchemy.sql.expression.ColumnElement.anon_key_label") 어트리뷰트는 이제 비공개이며, 공개 접근자는 사용 중단되었습니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)anon_label**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.anon_label`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.anon_label "sqlalchemy.sql.expression.ColumnElement.anon_label") 어트리뷰트

    버전 1.4부터 폐지됨: [`ColumnElement.anon_label`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.anon_label "sqlalchemy.sql.expression.ColumnElement.anon_label") 어트리뷰트는 이제 비공개이며, 공개 접근자는 사용 중단되었습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)any_() → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***classmethod* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.argument_for()` 메서드

    이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    Index.argument_for("mydialect", "length", None)

    some_index = Index("a", "b", mydialect_length=5)
    ```

    [`DialectKWArgs.argument_for()`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 딕셔너리에 추가 인수를 인수별로 추가하는 방법입니다. 이 딕셔너리는 방언을 대신하여 다양한 스키마 수준 구성 요소가 받는 인수 이름의 목록을 제공합니다.

    새 방언은 보통 이 딕셔너리를 방언 클래스의 데이터 멤버로 한꺼번에 지정해야 합니다. 인수 이름을 임시로 추가하는 사용 사례는 보통, 추가 인수를 소비하는 사용자 정의 컴파일 체계도 함께 사용하는 최종 사용자 코드를 위한 것입니다.

    **매개변수:**
      - **dialect_name** – 방언의 이름입니다. 방언을 찾을 수 있어야 하며, 그렇지 않으면 [`NoSuchModuleError`](exceptions.md#sqlalchemy.exc.NoSuchModuleError "sqlalchemy.exc.NoSuchModuleError")가 발생합니다. 방언에는 키워드 인수 유효성 검사와 기본값 시스템에 참여함을 나타내는 기존 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 컬렉션도 있어야 하며, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 방언에 이 컬렉션이 없으면 이미 이 방언을 대신하여 어떤 키워드 인수든 지정할 수 있습니다. SQLAlchemy에 포함된 모든 방언에는 이 컬렉션이 있지만, 서드파티 방언의 지원은 다를 수 있습니다.
      - **argument_name** – 매개변수의 이름입니다.
      - **default** – 매개변수의 기본값입니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_and(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_lshift(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_not() → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_or(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_rshift(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bitwise_xor(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](operators.md#operators-bitwise)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)cast(*type_: _CovariantTypeEngineArgument[_OPT]*) → [Cast](sqlelement.md#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")[_OPT]**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.cast()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast") 메서드

    타입 캐스트, 즉 `CAST(<expression> AS <type>)`를 만듭니다.

    이는 [`cast()`](sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수의 단축 방법입니다.

    더 보기

    [데이터 캐스트와 타입 강제 변환](../tutorial/data_select.md#tutorial-casts)

    [`cast()`](sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")

    [`type_coerce()`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)concat(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)contains(*other: Any*, *kw: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드

    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)copy(*kw: Any*) → [Column](#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]**
    버전 1.4부터 폐지됨: [`Column.copy()`](#sqlalchemy.schema.Column.copy "sqlalchemy.schema.Column.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)dialect_options**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_options` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    이는 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 레지스트리입니다. 예를 들어 `postgresql_where` 인수는 다음과 같이 찾을 수 있습니다:

    ```python
    arg = my_object.dialect_options["postgresql"]["where"]
    ```

    버전 0.9.2에 추가.

    방언이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")로 선언한 인수는 이 컬렉션에 포함되지 않으며, [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")에서 사용할 수 있습니다.

    더 보기

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs") - 평면 딕셔너리 형식

    [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") - 리플렉션이 보고한 데이터베이스 상태

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)distinct() → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)expression**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.expression`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.expression "sqlalchemy.sql.expression.ColumnElement.expression") 어트리뷰트

    열 표현식을 반환합니다.

    인스펙션 인터페이스의 일부입니다. self를 반환합니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)foreign_keys*: Set[[ForeignKey](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")]* *= frozenset({})***
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.foreign_keys`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.foreign_keys "sqlalchemy.sql.expression.ColumnElement.foreign_keys") 어트리뷰트

    이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관된 모든 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션입니다.

    각 객체는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 전체 범위의 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 구성원입니다.

    더 보기

    [`Table.foreign_keys`](#sqlalchemy.schema.Table.foreign_keys "sqlalchemy.schema.Table.foreign_keys")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)get_children(*, *column_tables=False*, *kw*)**
    *상속 원본*: [`ColumnClause`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")의 [`ColumnClause.get_children()`](sqlelement.md#sqlalchemy.sql.expression.ColumnClause.get_children "sqlalchemy.sql.expression.ColumnClause.get_children") 메서드

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)in_(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)index*: bool | None***
    [`Column.index`](#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수의 값입니다.

    이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 실제로 인덱싱되어 있는지를 나타내지 않습니다. [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")를 사용하세요.

    더 보기

    [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)info**
    *상속 원본*: [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)inherit_cache*: bool | None* *= True***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)is_(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)is_distinct_from(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)is_not(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)is_not_distinct_from(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)isnot(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)isnot_distinct_from(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)key*: str* *= None***
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.key`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.key "sqlalchemy.sql.expression.ColumnElement.key") 어트리뷰트

    일부 상황에서 Python 네임스페이스의 이 객체를 가리키는 ‘키’입니다.

    이는 보통 선택 가능 객체의 `.c` 컬렉션에 있는 열의 “키”를 가리킵니다. 예를 들어 `sometable.c["somekey"]`는 `.key`가 “somekey”인 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)label(*name: str | None*) → [Label](sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.elements.Label")[_T]**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.label()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 메서드

    열 레이블, 즉 `<columnname> AS <name>`을 만듭니다.

    이는 [`label()`](sqlelement.md#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label") 함수의 단축 방법입니다.

    ‘name’이 `None`이면 익명 레이블 이름이 생성됩니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)not_in(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)notin_(*other: Any*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../orm/join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.operate()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.operate "sqlalchemy.sql.expression.ColumnElement.operate") 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소가 주어진 딕셔너리에서 가져온 값으로 교체된 이 ClauseElement의 사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo':None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo':7}
    ```

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)proxy_set*: util.generic_fn_descriptor[FrozenSet[Any]]***
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.proxy_set`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.proxy_set "sqlalchemy.sql.expression.ColumnElement.proxy_set") 어트리뷰트

    우리가 프록시하는 모든 열의 집합

    2.0부터 이는 명시적으로 어노테이션이 제거된 열입니다. 이전에도 사실상 어노테이션이 제거된 열이었지만 강제되지는 않았습니다. 어노테이션이 있는 열은 해싱 동작의 성능이 매우 좋지 않으므로 기본적으로 가능하면 집합에 들어가지 않아야 합니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)references(*column: [Column](#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    이 Column이 외래 키를 통해 주어진 열을 참조하면 True를 반환합니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.reverse_operate()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.reverse_operate "sqlalchemy.sql.expression.ColumnElement.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.schema.Column.operate "sqlalchemy.schema.Column.operate")와 같습니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)self_group(*against: OperatorType | None = None*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[Any]**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.self_group()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.self_group "sqlalchemy.sql.expression.ColumnElement.self_group") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.schema.Column.self_group "sqlalchemy.schema.Column.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.schema.Column.self_group "sqlalchemy.schema.Column.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)shares_lineage(*othercolumn: [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]*) → bool**
    *상속 원본*: [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 [`ColumnElement.shares_lineage()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.shares_lineage "sqlalchemy.sql.expression.ColumnElement.shares_lineage") 메서드

    주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 이 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")와 공통 조상을 가지면 True를 반환합니다.

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

  ***attribute* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)unique*: bool | None***
    [`Column.unique`](#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 매개변수의 값입니다.

    이 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 실제로 고유 제약 조건이 적용되는지를 나타내지 않습니다. [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")와 [`Table.constraints`](#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints")를 사용하세요.

    더 보기

    [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")

    [`Table.constraints`](#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints").

  ***method* [`sqlalchemy.schema.Column.`](#sqlalchemy.schema.Column)unique_params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.unique_params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

***class* sqlalchemy.schema.CreateTableAs**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, `sqlalchemy.schema._TableViaSelect`

  CREATE TABLE … AS 문을 나타냅니다.

  이는 SELECT의 출력에서 스키마와 초기 데이터 집합을 포함한 새 테이블을 직접 만듭니다. 뷰와 달리 새 테이블은 고정되어 있으며, 원본 SELECT 문과 더 이상 동기화되지 않습니다.

  아래 예제는 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")의 기본적인 사용을 보여 줍니다. [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 선택적 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 주어지면 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 통해 직접, 또는 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 통해 간접적으로 호출할 수 있습니다. [`CreateTableAs.table`](#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트는 새 쿼리를 생성하는 데 사용할 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 제공합니다:

  ```python
  from sqlalchemy import CreateTableAs
  from sqlalchemy import select

  # instantiate CreateTableAs given a select() and optional MetaData
  cas = CreateTableAs(
      select(users.c.id, users.c.name).where(users.c.status == "active"),
      "active_users",
      metadata=some_metadata,
  )

  # a Table object is available immediately via the .table attribute
  new_statement = select(cas.table)

  # to emit CREATE TABLE AS, either invoke CreateTableAs directly...
  with engine.begin() as conn:
      conn.execute(cas)

  # or alternatively, invoke metadata.create_all()
  some_metadata.create_all(engine)

  # drop is performed in the usual way, via drop_all
  # or table.drop()
  some_metadata.drop_all(engine)
  ```

  [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")에 관한 자세한 배경은 [CreateTableAs나 Select.into() 사용하기](#metadata-create-table-as)를 참고하세요.

  버전 2.1에 추가.

  **매개변수:**
    - **selectable** – [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 열과 행을 제공하는 SELECT 문입니다.
    - **table_name** – 문자열로 된 테이블 이름입니다. 스키마로 한정된 테이블 이름을 나타내려면 선택적 [`CreateTableAs.schema`](#sqlalchemy.schema.CreateTableAs.params.schema "sqlalchemy.schema.CreateTableAs") 매개변수와 함께 사용하세요.
    - **metadata** – [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), 선택 사항입니다. 제공하면 [`table`](#sqlalchemy.schema.CreateTableAs.table "sqlalchemy.schema.CreateTableAs.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
    - **schema** – str, 선택적 스키마 또는 소유자 이름입니다.
    - **temporary** – bool, 기본값은 False입니다. True이면 `TEMPORARY`를 렌더링합니다
    - **if_not_exists** – bool, 기본값은 False입니다. True이면 `IF NOT EXISTS`를 렌더링합니다

  더 보기

  [CreateTableAs나 Select.into() 사용하기](#metadata-create-table-as) - [MetaData로 데이터베이스 기술하기](#metadata-toplevel)에 있음

  [`SelectBase.into()`](selectable.md#sqlalchemy.sql.expression.SelectBase.into "sqlalchemy.sql.expression.SelectBase.into") - SELECT 문에서 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")를 만드는 편의 메서드

  [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.schema.CreateTableAs.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [table](#sqlalchemy.schema.CreateTableAs.table) | 이 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")가 실행될 때 생성할 테이블을 나타내는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다. |

  ***attribute* [`sqlalchemy.schema.CreateTableAs.`](#sqlalchemy.schema.CreateTableAs)inherit_cache*: bool | None* *= False***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***attribute* [`sqlalchemy.schema.CreateTableAs.`](#sqlalchemy.schema.CreateTableAs)table*: [Table](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")***
    이 [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")가 실행될 때 생성할 테이블을 나타내는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.

***class* sqlalchemy.schema.CreateView**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, `sqlalchemy.schema._TableViaSelect`

  CREATE VIEW 문을 나타냅니다.

  이는 특정 SELECT 문을 바탕으로 새 뷰를 만듭니다. 뷰의 스키마는 SELECT 문의 열을 바탕으로 하며, 뷰에 있는 데이터는 SELECT가 나타내는 행에서 파생됩니다. 구체화되지 않은 뷰는 쿼리될 때 SELECT 문을 동적으로 평가하는 반면, 구체화된 뷰는 특정 시점의 SELECT 문 스냅샷을 나타내며 보통 데이터베이스별 명령을 사용하여 수동으로 새로 고쳐야 합니다.

  아래 예제는 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")의 기본적인 사용을 보여 줍니다. [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 선택적 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 주어지면 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")는 [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 통해 직접, 또는 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 통해 간접적으로 호출할 수 있습니다. [`CreateView.table`](#sqlalchemy.schema.CreateView.table "sqlalchemy.schema.CreateView.table") 어트리뷰트는 새 쿼리를 생성하는 데 사용할 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 제공합니다:

  ```python
  from sqlalchemy import select
  from sqlalchemy.sql.ddl import CreateView

  # instantiate CreateView given a select() and optional MetaData
  create_view = CreateView(
      select(users.c.id, users.c.name).where(users.c.status == "active"),
      "active_users_view",
      metadata=some_metadata,
  )

  # a Table object is available immediately via the .table attribute
  new_statement = select(create_view.table)

  # to emit CREATE VIEW, either invoke CreateView directly...
  with engine.begin() as conn:
      conn.execute(create_view)

  # or alternatively, invoke metadata.create_all()
  some_metadata.create_all(engine)

  # drop is performed in the usual way, via drop_all
  # or table.drop() (will emit DROP VIEW)
  some_metadata.drop_all(engine)
  ```

  [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")에 관한 자세한 배경은 [CreateView 사용하기](#metadata-create-view)를 참고하세요.

  버전 2.1에 추가.

  **매개변수:**
    - **selectable** – [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 뷰를 정의하는 SELECT 문입니다.
    - **view_name** – 문자열로 된 테이블 이름입니다. 스키마로 한정된 테이블 이름을 나타내려면 선택적 [`CreateView.schema`](#sqlalchemy.schema.CreateView.params.schema "sqlalchemy.schema.CreateView") 매개변수와 함께 사용하세요.
    - **metadata** – [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), 선택 사항입니다. 제공하면 [`table`](#sqlalchemy.schema.CreateView.table "sqlalchemy.schema.CreateView.table") 어트리뷰트를 통해 사용할 수 있는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관됩니다. 그렇지 않으면 비어 있는 새 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 생성됩니다.
    - **schema** – str, 선택적 스키마 또는 소유자 이름입니다.
    - **temporary** – bool, 기본값은 False입니다. True이면 `TEMPORARY`를 렌더링합니다
    - **or_replace** –

      bool, 기본값은 False입니다. True이면 기존 뷰가 있을 때 교체하도록 `OR REPLACE`를 렌더링합니다. PostgreSQL, MySQL, MariaDB, Oracle이 지원합니다. SQLite나 SQL Server는 지원하지 않습니다.

      버전 2.1에 추가.
    - **materialized** –

      bool, 기본값은 False입니다. True이면 구체화된 뷰를 만들도록 `MATERIALIZED`를 렌더링합니다. 구체화된 뷰는 쿼리 결과를 물리적으로 저장하며 주기적으로 새로 고칠 수 있습니다. 모든 데이터베이스 백엔드가 지원하지는 않습니다.

      버전 2.1에 추가.
    - **dialect_kw** –

      추가 키워드 인수는 방언별 인수이며 방언의 컴파일러에 키워드 인수로 전달됩니다.

      참고

      SQLite의 경우 `CREATE VIEW IF NOT EXISTS`를 렌더링하는 `sqlite_if_not_exists` 불리언 매개변수가 지원됩니다.

      버전 2.1에 추가.

  더 보기

  [CreateView 사용하기](#metadata-create-view) - [MetaData로 데이터베이스 기술하기](#metadata-toplevel)에 있음

  [`CreateTableAs`](#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") - SELECT 문에서 테이블을 만들기 위한 구성 요소

  | Member Name | 설명 |
  | --- | --- |
  | [inherit_cache](#sqlalchemy.schema.CreateView.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [materialized](#sqlalchemy.schema.CreateView.materialized) | 이것이 구체화된 뷰인지를 나타내는 불리언 플래그입니다. |
  | [or_replace](#sqlalchemy.schema.CreateView.or_replace) | OR REPLACE를 사용해야 하는지를 나타내는 불리언 플래그입니다. |
  | [table](#sqlalchemy.schema.CreateView.table) | 이 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")가 실행될 때 생성할 뷰를 나타내는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다. |

  ***attribute* [`sqlalchemy.schema.CreateView.`](#sqlalchemy.schema.CreateView)inherit_cache*: bool | None* *= False***
    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***attribute* [`sqlalchemy.schema.CreateView.`](#sqlalchemy.schema.CreateView)materialized*: bool***
    이것이 구체화된 뷰인지를 나타내는 불리언 플래그입니다.

  ***attribute* [`sqlalchemy.schema.CreateView.`](#sqlalchemy.schema.CreateView)or_replace*: bool***
    OR REPLACE를 사용해야 하는지를 나타내는 불리언 플래그입니다.

  ***attribute* [`sqlalchemy.schema.CreateView.`](#sqlalchemy.schema.CreateView)table*: [Table](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")***
    이 [`CreateView`](#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")가 실행될 때 생성할 뷰를 나타내는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.

***class* sqlalchemy.schema.MetaData**
  *상속 원본*: `sqlalchemy.schema.HasSchemaAttr`

  [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 그와 연관된 스키마 구성 요소의 컬렉션입니다.

  [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 컬렉션과, [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대한 선택적 바인딩을 담습니다. 바인딩되어 있으면 컬렉션의 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 그 열이 암묵적 SQL 실행에 참여할 수 있습니다.

  [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 자체는 [`MetaData.tables`](#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables") 딕셔너리에 저장됩니다.

  [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")는 읽기 작업에 대해 스레드 안전한 객체입니다. 단일 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체 안에서 명시적으로든 리플렉션을 통해서든 새 테이블을 생성하는 것은 완전히 스레드 안전하지 않을 수 있습니다.

  더 보기

  [MetaData로 데이터베이스 기술하기](#metadata-describing) - 데이터베이스 메타데이터 소개

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.MetaData.__init__)() | 새 MetaData 객체를 만듭니다. |
  | [clear](#sqlalchemy.schema.MetaData.clear)() | 이 MetaData에서 모든 객체를 지웁니다. |
  | [create_all](#sqlalchemy.schema.MetaData.create_all)() | 이 메타데이터에 저장된 모든 테이블을 생성합니다. |
  | [drop_all](#sqlalchemy.schema.MetaData.drop_all)() | 이 메타데이터에 저장된 모든 테이블을 삭제합니다. |
  | [get_schema_object_by_name](#sqlalchemy.schema.MetaData.get_schema_object_by_name)() | 주어진 종류와 이름의 스키마 객체를 찾으면 반환합니다. |
  | [get_schema_objects](#sqlalchemy.schema.MetaData.get_schema_objects)() | 주어진 종류의 스키마 객체 시퀀스를 반환합니다. |
  | [reflect](#sqlalchemy.schema.MetaData.reflect)() | 데이터베이스에서 사용 가능한 모든 테이블 정의를 불러옵니다. |
  | [remove](#sqlalchemy.schema.MetaData.remove)() | 이 MetaData에서 주어진 Table 객체를 제거합니다. |
  | [schemas](#sqlalchemy.schema.MetaData.schemas) | 이 MetaData에 존재하는 스키마 이름의 시퀀스입니다. |
  | [sorted_tables](#sqlalchemy.schema.MetaData.sorted_tables) | 외래 키 의존성 순서로 정렬된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 리스트를 반환합니다. |
  | [tables](#sqlalchemy.schema.MetaData.tables) | 이름 또는 “테이블 키”를 키로 하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 딕셔너리입니다. |

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)__init__(*schema: str | None = None*, *quote_schema: bool | None = None*, *naming_convention: _NamingSchemaParameter | None = None*, *info: _InfoType | None = None*) → None**
    새 MetaData 객체를 만듭니다.

    **매개변수:**
      - **schema** –

        이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), 그리고 경우에 따라 다른 객체에 사용할 기본 스키마입니다. 기본값은 `None`입니다.

        더 보기

        [MetaData로 기본 스키마 이름 지정하기](#schema-metadata-schema-name) - [`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수가 사용되는 방식에 관한 세부 사항.

        [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table")

        [`Sequence.schema`](defaults.md#sqlalchemy.schema.Sequence.params.schema "sqlalchemy.schema.Sequence")
      - **quote_schema** – 로컬 `schema` 이름을 사용하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), 그리고 다른 객체의 `quote_schema` 플래그를 설정합니다.
      - **info** – 이 객체의 [`SchemaItem.info`](#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **naming_convention** –

        이름이 명시적으로 주어지지 않은 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체와 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 대해 기본 명명 규칙을 설정할 값을 참조하는 딕셔너리입니다.

        이 딕셔너리의 키는 다음 중 하나일 수 있습니다.

        - 제약 조건 클래스나 Index 클래스. 예: [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 클래스, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 클래스
        - 알려진 제약 조건 클래스 중 하나를 나타내는 문자열 약칭. 외래 키, 기본 키, 인덱스, 체크, 고유 제약 조건에 대해 각각 `"fk"`, `"pk"`, `"ix"`, `"ck"`, `"uq"`입니다.
        - 새로운 명명 토큰을 정의하는 데 사용할 수 있는 사용자 정의 “토큰”의 문자열 이름.

        각 “제약 조건 클래스” 또는 “제약 조건 약칭” 키와 연관된 값은 이름을 어떻게 구성해야 하는지 기술하는 `"uq_%(table_name)s_%(column_0_name)s"` 같은 문자열 명명 템플릿입니다. 사용자 정의 “토큰” 키와 연관된 값은 `fn(constraint, table)` 형식의 콜러블이어야 하며, 제약 조건/인덱스 객체와 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 인수로 받아 문자열 결과를 반환합니다.

        내장 이름은 다음과 같으며, 그중 일부는 특정 타입의 제약 조건에서만 사용할 수 있습니다.

        > - `%(table_name)s` - 제약 조건과 연관된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 이름.
        > - `%(referred_table_name)s` - [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 참조 대상과 연관된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 이름.
        > - `%(column_0_name)s` - 제약 조건 안에서 인덱스 위치 “0”에 있는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 이름.
        > - `%(column_0N_name)s` - 제약 조건 안의 모든 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이름을 순서대로 구분자 없이 연결한 것.
        > - `%(column_0_N_name)s` - 제약 조건 안의 모든 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이름을 순서대로 밑줄을 구분자로 하여 연결한 것.
        > - `%(column_0_label)s`, `%(column_0N_label)s`, `%(column_0_N_label)s` - 0번째 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 모든 `Columns`의 레이블로, 밑줄로 구분하거나 구분하지 않은 것
        > - `%(column_0_key)s`, `%(column_0N_key)s`, `%(column_0_N_key)s` - 0번째 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 모든 `Columns`의 키로, 밑줄로 구분하거나 구분하지 않은 것
        > - `%(referred_column_0_name)s`, `%(referred_column_0N_name)s` `%(referred_column_0_N_name)s`, `%(referred_column_0_key)s`, `%(referred_column_0N_key)s`, … [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 참조하는 열의 이름/키/레이블을 렌더링하는 열 토큰.
        > - `%(constraint_name)s` - 제약 조건에 주어진 기존 이름을 가리키는 특수 키. 이 키가 있으면 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체의 기존 이름은 이 토큰을 사용하는 템플릿 문자열로 구성된 이름으로 교체됩니다. 이 토큰이 있으면 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")에 미리 명시적 이름을 부여해야 합니다.
        > - 사용자 정의: naming_convention 딕셔너리에 `fn(constraint, table)` 콜러블과 함께 전달하여 임의의 추가 토큰을 구현할 수 있습니다.

        더 보기

        [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions) - 자세한 사용 예.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)clear() → None**
    이 MetaData에서 모든 객체를 지웁니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)create_all(*bind: _CreateDropBind*, *tables: Optional[_typing_Sequence[Table]] = None*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.ALL: 62>*) → None**
    이 메타데이터에 저장된 모든 테이블을 생성합니다.

    기본적으로 조건부이며, 대상 데이터베이스에 이미 있는 테이블을 다시 만들려고 시도하지 않습니다.

    **매개변수:**
      - **bind** – 데이터베이스에 접근하는 데 사용하는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다.
      - **tables** – `MetaData`에 있는 전체 테이블의 부분집합인 `Table` 객체의 선택적 리스트입니다(나머지는 무시됩니다).
      - **checkfirst** – 불리언 값 또는 [`CheckFirst`](ddl.md#sqlalchemy.schema.CheckFirst "sqlalchemy.schema.CheckFirst")의 인스턴스입니다. 스키마 객체를 생성하기 전에 별도의 단계에서 어떤 객체를 확인해야 하는지 나타냅니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)drop_all(*bind: _CreateDropBind*, *tables: Optional[_typing_Sequence[Table]] = None*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.ALL: 62>*) → None**
    이 메타데이터에 저장된 모든 테이블을 삭제합니다.

    기본적으로 조건부이며, 대상 데이터베이스에 없는 테이블을 삭제하려고 시도하지 않습니다.

    **매개변수:**
      - **bind** – 데이터베이스에 접근하는 데 사용하는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다.
      - **tables** – `MetaData`에 있는 전체 테이블의 부분집합인 `Table` 객체의 선택적 리스트입니다(나머지는 무시됩니다).
      - **checkfirst** – 불리언 값 또는 [`CheckFirst`](ddl.md#sqlalchemy.schema.CheckFirst "sqlalchemy.schema.CheckFirst")의 인스턴스입니다. 스키마 객체를 삭제하기 전에 별도의 단계에서 어떤 객체를 확인해야 하는지 나타냅니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)get_schema_object_by_name(*kind: Type[_T]*, *name: str*, *, *schema: str | None | Literal[_NoArg.NO_ARG] = _NoArg.NO_ARG*) → _T | None**
    주어진 종류와 이름의 스키마 객체를 찾으면 반환합니다.

    이 메서드는 이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 등록된 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등의 객체를 반환하는 데 사용할 수 있습니다.

    **매개변수:**
      - **kind** – `Enum`이나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")처럼 어떤 객체를 반환할지 나타내는 타입입니다.
      - **name** – 반환할 객체의 이름입니다.
      - **schema** – 선택 사항이며, 객체를 필터링할 스키마 이름입니다. 제공하지 않으면 메타데이터의 기본 스키마를 사용합니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)get_schema_objects(*kind: Type[_T]*, *, *schema: str | None | Literal[_NoArg.NO_ARG] = _NoArg.NO_ARG*) → Sequence[_T]**
    주어진 종류의 스키마 객체 시퀀스를 반환합니다.

    이 메서드는 이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 등록된 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등의 객체를 반환하는 데 사용할 수 있습니다.

    **매개변수:**
      - **kind** – `Enum`이나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")처럼 어떤 객체를 반환할지 나타내는 타입입니다.
      - **schema** – 선택 사항이며, 객체를 필터링할 스키마 이름입니다. 제공하지 않으면 메타데이터의 기본 스키마를 사용합니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)reflect(*bind: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *schema: str | None = None*, *views: bool = False*, *only: _typing_Sequence[str] | Callable[[str, [MetaData](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")], bool] | None = None*, *extend_existing: bool = False*, *autoload_replace: bool = True*, *resolve_fks: bool = True*, *dialect_kwargs: Any*) → None**
    데이터베이스에서 사용 가능한 모든 테이블 정의를 불러옵니다.

    데이터베이스에는 있지만 아직 `MetaData`에는 없는 모든 테이블에 대해 이 `MetaData`에 `Table` 항목을 자동으로 만듭니다. 데이터베이스에 최근 추가된 테이블을 가져오기 위해 여러 번 호출할 수 있지만, 이 `MetaData`에 있는 테이블이 데이터베이스에 더 이상 존재하지 않더라도 특별한 조치는 취하지 않습니다.

    **매개변수:**
      - **bind** – 데이터베이스에 접근하는 데 사용하는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다.
      - **schema** – 선택 사항이며, 다른 스키마의 테이블을 쿼리하고 리플렉션합니다. None이면 이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 스키마가 있을 때 그것을 사용합니다.
      - **views** – True이면 뷰(구체화된 뷰와 일반 뷰)도 리플렉션합니다.
      - **only** –

        선택 사항입니다. 사용 가능한 이름 있는 테이블의 부분집합만 불러옵니다. 이름의 시퀀스나 콜러블로 지정할 수 있습니다.

        이름의 시퀀스를 제공하면 그 테이블만 리플렉션됩니다. 요청한 테이블을 사용할 수 없으면 오류가 발생합니다. 이 `MetaData`에 이미 있는 이름의 테이블은 무시됩니다.

        콜러블을 제공하면 잠재적 테이블 이름의 목록을 필터링하는 불리언 조건자로 사용됩니다. 콜러블은 테이블 이름과 이 `MetaData` 인스턴스를 위치 인수로 하여 호출되며, 리플렉션할 테이블에 대해 참 값을 반환해야 합니다.
      - **extend_existing** – 각 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")으로 전달됩니다.
      - **autoload_replace** – 각 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Table.autoload_replace`](#sqlalchemy.schema.Table.params.autoload_replace "sqlalchemy.schema.Table")로 전달됩니다.
      - **resolve_fks** –

        True이면 각 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 있는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에 연결된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션합니다. [`MetaData.reflect()`](#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")의 경우, 이는 그렇지 않으면 리플렉션되는 테이블 목록에 없을 수 있는 관련 테이블, 예를 들어 참조되는 테이블이 다른 스키마에 있거나 [`MetaData.reflect.only`](#sqlalchemy.schema.MetaData.reflect.params.only "sqlalchemy.schema.MetaData.reflect") 매개변수로 생략된 경우의 테이블을 리플렉션하는 효과가 있습니다. False이면 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 그것이 연결된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")까지 따라가지 않습니다. 그러나 관련 테이블이 어차피 리플렉션될 테이블 목록에도 있으면, [`MetaData.reflect()`](#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 작업이 완료된 뒤 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체는 여전히 관련 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")로 해석됩니다. 기본값은 True입니다.

        더 보기

        [`Table.resolve_fks`](#sqlalchemy.schema.Table.params.resolve_fks "sqlalchemy.schema.Table")
      - ****dialect_kwargs** – 위에 언급되지 않은 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.

    더 보기

    [데이터베이스 객체 리플렉션](reflection.md#metadata-reflection-toplevel)

    [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") - 리플렉션된 열을 사용자 정의하는 데 사용하는 이벤트. 보통 [`TypeEngine.as_generic()`](type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic")을 사용하여 타입을 일반화하는 데 사용합니다

    [데이터베이스에 독립적인 타입으로 리플렉션하기](reflection.md#metadata-reflection-dbagnostic-types) - 일반 타입을 사용하여 테이블을 리플렉션하는 방법을 설명합니다.

  ***method* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)remove(*table: [Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")*) → None**
    이 MetaData에서 주어진 Table 객체를 제거합니다.

  ***attribute* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)schemas**
    이 MetaData에 존재하는 스키마 이름의 시퀀스입니다.

  ***attribute* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)sorted_tables**
    외래 키 의존성 순서로 정렬된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 리스트를 반환합니다.

    정렬은 의존성을 가진 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 의존성 자체보다 먼저 배치하며, 이는 테이블을 생성할 수 있는 순서를 나타냅니다. 테이블을 삭제할 순서를 얻으려면 Python 내장 함수 `reversed()`를 사용하세요.

    경고

    [`MetaData.sorted_tables`](#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 어트리뷰트는 그 자체로는 보통 상호 의존하는 외래 키 제약 조건 때문에 생기는 테이블 간 의존성 순환의 자동 해결을 수용할 수 없습니다. 이러한 순환이 감지되면 해당 테이블의 외래 키는 정렬에서 고려되지 않습니다. 이 상황이 발생하면 경고가 표시되며, 향후 릴리스에서는 예외가 발생하게 됩니다. 순환에 속하지 않은 테이블은 여전히 의존성 순서로 반환됩니다.

    이러한 순환을 해결하려면 순환을 만드는 제약 조건에 [`ForeignKeyConstraint.use_alter`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint") 매개변수를 적용할 수 있습니다. 또는 [`sort_tables_and_constraints()`](ddl.md#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints") 함수를 사용하면, 순환이 감지될 때 외래 키 제약 조건을 별도의 컬렉션으로 자동으로 반환하므로 이를 스키마에 따로 적용할 수 있습니다.

    더 보기

    [`sort_tables()`](ddl.md#sqlalchemy.schema.sort_tables "sqlalchemy.schema.sort_tables")

    [`sort_tables_and_constraints()`](ddl.md#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints")

    [`MetaData.tables`](#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables")

    [`Inspector.get_table_names()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")

    [`Inspector.get_sorted_table_and_fkc_names()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names "sqlalchemy.engine.reflection.Inspector.get_sorted_table_and_fkc_names")

  ***attribute* [`sqlalchemy.schema.MetaData.`](#sqlalchemy.schema.MetaData)tables*: util.FacadeDict[str, [Table](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")]***
    이름 또는 “테이블 키”를 키로 하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 딕셔너리입니다.

    정확한 키는 [`Table.key`](#sqlalchemy.schema.Table.key "sqlalchemy.schema.Table.key") 어트리뷰트가 결정하는 키입니다. [`Table.schema`](#sqlalchemy.schema.Table.schema "sqlalchemy.schema.Table.schema") 어트리뷰트가 없는 테이블의 경우 이는 `Table.name`과 같습니다. 스키마가 있는 테이블의 경우 보통 `schemaname.tablename` 형식입니다.

    더 보기

    [`MetaData.sorted_tables`](#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables")

***class* sqlalchemy.schema.SchemaConst**
  *상속 원본*: `enum.Enum`

  | Member Name | 설명 |
  | --- | --- |
  | [BLANK_SCHEMA](#sqlalchemy.schema.SchemaConst.BLANK_SCHEMA) | 부모 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 스키마를 지정했더라도 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 스키마가 ‘None’이어야 함을 나타내는 심볼입니다. |
  | [NULL_UNSPECIFIED](#sqlalchemy.schema.SchemaConst.NULL_UNSPECIFIED) | “nullable” 키워드가 Column에 전달되지 않았음을 나타내는 심볼입니다. |
  | [RETAIN_SCHEMA](#sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA) | [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata") 작업을 위해 객체가 복사되는 상황에서 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), 또는 일부 경우 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 이미 가진 스키마 이름을 유지해야 함을 나타내는 심볼입니다. |

  ***attribute* [`sqlalchemy.schema.SchemaConst.`](#sqlalchemy.schema.SchemaConst)BLANK_SCHEMA *= 2***
    부모 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 스키마를 지정했더라도 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 스키마가 ‘None’이어야 함을 나타내는 심볼입니다.

    더 보기

    [`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData")

    [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table")

    [`Sequence.schema`](defaults.md#sqlalchemy.schema.Sequence.params.schema "sqlalchemy.schema.Sequence")

  ***attribute* [`sqlalchemy.schema.SchemaConst.`](#sqlalchemy.schema.SchemaConst)NULL_UNSPECIFIED *= 3***
    “nullable” 키워드가 Column에 전달되지 않았음을 나타내는 심볼입니다.

    이는 SQL Server 같은 일부 백엔드에서 특별한 의미를 갖는, [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 `nullable=None`을 전달하는 사용 사례와 구별하는 데 사용합니다.

  ***attribute* [`sqlalchemy.schema.SchemaConst.`](#sqlalchemy.schema.SchemaConst)RETAIN_SCHEMA *= 1***
    [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata") 작업을 위해 객체가 복사되는 상황에서 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), 또는 일부 경우 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 이미 가진 스키마 이름을 유지해야 함을 나타내는 심볼입니다.

***class* sqlalchemy.schema.SchemaItem**
  *상속 원본*: `sqlalchemy.sql.expression.SchemaVisitable`

  데이터베이스 스키마를 정의하는 항목의 기본 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [info](#sqlalchemy.schema.SchemaItem.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |

  ***attribute* [`sqlalchemy.schema.SchemaItem.`](#sqlalchemy.schema.SchemaItem)info**
    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

***class* sqlalchemy.schema.Table**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, `sqlalchemy.schema.HasSchemaAttr`, [`sqlalchemy.sql.expression.TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause"), `sqlalchemy.inspection.Inspectable`

  데이터베이스의 테이블을 나타냅니다.

  e.g.:

  ```python
  from sqlalchemy import Table, MetaData, Integer, String, Column

  metadata = MetaData()

  mytable = Table(
      "mytable",
      metadata,
      Column("mytable_id", Integer, primary_key=True),
      Column("value", String(50)),
  )
  ```

  [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 주어진 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체 안에서 이름과 선택적 스키마 이름을 바탕으로 자신의 고유한 인스턴스를 생성합니다. 같은 이름과 같은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 인수로 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자를 두 번째로 호출하면 *같은* [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 반환합니다. 이런 방식으로 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자는 레지스트리 함수 역할을 합니다.

  세 번째 인수로 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")의 서브클래스를 전달하여 “타입이 지정된 테이블”로 정의할 수도 있습니다:

  ```python
  from sqlalchemy import TypedColumns, select

  class user_cols(TypedColumns):
      id = Column(Integer, primary_key=True)
      name: Column[str]
      age: Column[int]
      middle_name: Column[str | None]

      # optional, used to infer the select types when selecting the table
      __row_pos__: tuple[int, str, int, str | None]

  user = Table("user", metadata, user_cols)

  # the columns are typed: the statement has type Select[int, str]
  stmt = sa.select(user.c.id, user.c.name).where(user.c.age > 30)

  # Inferred as Select[int, str, int, str | None] thanks to __row_pos__
  stmt1 = user.select()
  stmt2 = sa.select(user)
  ```

  [`HasRowPos.__row_pos__`](#sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__ "sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__") 어노테이션은 선택 사항이며, 테이블 전체를 선택할 때 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 타입을 추론하는 데 사용됩니다. [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")가 이를 정의하지 않으면 기본값인 `Select[*tuple[Any]]`가 추론됩니다.

  기존 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 [`Table.with_cols()`](#sqlalchemy.schema.Table.with_cols "sqlalchemy.schema.Table.with_cols")를 사용하여 “타입이 지정된 테이블”로 캐스팅할 수 있습니다:

  ```python
  class mytable_cols(TypedColumns):
      mytable_id: Column[int]
      value: Column[str | None]

  typed_mytable = mytable.with_cols(mytable_cols)
  ```

  더 보기

  [MetaData로 데이터베이스 기술하기](#metadata-describing) 데이터베이스 메타데이터 소개

  [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 타입이 지정된 열 정의에 관한 추가 정보

  버전 2.1.0b2에서 변경: - [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") is now generic to
  support “typed tables”

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Table.__init__)() | [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 생성자입니다. |
  | [add_is_dependent_on](#sqlalchemy.schema.Table.add_is_dependent_on)() | 이 Table에 ‘의존성’을 추가합니다. |
  | [alias](#sqlalchemy.schema.Table.alias)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다. |
  | [append_column](#sqlalchemy.schema.Table.append_column)() | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 추가합니다. |
  | [append_constraint](#sqlalchemy.schema.Table.append_constraint)() | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")를 추가합니다. |
  | [argument_for](#sqlalchemy.schema.Table.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [autoincrement_column](#sqlalchemy.schema.Table.autoincrement_column) | 현재 “자동 증가” 열을 나타내는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 있으면 반환하고, 없으면 None을 반환합니다. |
  | [c](#sqlalchemy.schema.Table.c) | [`FromClause.columns`](selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다 |
  | [columns](#sqlalchemy.schema.Table.columns) | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다. |
  | [compare](#sqlalchemy.schema.Table.compare)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다. |
  | [compile](#sqlalchemy.schema.Table.compile)() | 이 SQL 표현식을 컴파일합니다. |
  | [constraints](#sqlalchemy.schema.Table.constraints) | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 모든 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체의 컬렉션입니다. |
  | [corresponding_column](#sqlalchemy.schema.Table.corresponding_column)() | [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](selectable.md#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다. |
  | [create](#sqlalchemy.schema.Table.create)() | 주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대한 `CREATE` 문을 내보냅니다. |
  | [delete](#sqlalchemy.schema.Table.delete)() | 이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 생성합니다. |
  | [description](#sqlalchemy.schema.Table.description) |  |
  | [dialect_kwargs](#sqlalchemy.schema.Table.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.Table.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [drop](#sqlalchemy.schema.Table.drop)() | 주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대한 `DROP` 문을 내보냅니다. |
  | [entity_namespace](#sqlalchemy.schema.Table.entity_namespace) | SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다. |
  | [exported_columns](#sqlalchemy.schema.Table.exported_columns) | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [foreign_key_constraints](#sqlalchemy.schema.Table.foreign_key_constraints) | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 참조하는 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체입니다. |
  | [foreign_keys](#sqlalchemy.schema.Table.foreign_keys) | 이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다. |
  | [get_children](#sqlalchemy.schema.Table.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [get_dialect_option](#sqlalchemy.schema.Table.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [implicit_returning](#sqlalchemy.schema.Table.implicit_returning) | [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")는 기본 키나 열 수준 기본값을 가질 수 없으므로 암묵적 returning이 적용되지 않습니다. |
  | [indexes](#sqlalchemy.schema.Table.indexes) | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 모든 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체의 컬렉션입니다. |
  | [info](#sqlalchemy.schema.Table.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [inherit_cache](#sqlalchemy.schema.Table.inherit_cache) | 이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [insert](#sqlalchemy.schema.Table.insert)() | 이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 생성합니다. |
  | [insert_column](#sqlalchemy.schema.Table.insert_column)() | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 특정 위치에 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 삽입합니다. |
  | [is_derived_from](#sqlalchemy.schema.Table.is_derived_from)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다. |
  | [is_view](#sqlalchemy.schema.Table.is_view) | CREATE를 위한 DDL이 내보내질 때 이 테이블이 CREATE TABLE이 아니라 CREATE VIEW를 내보낸다면 True입니다. |
  | [join](#sqlalchemy.schema.Table.join)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 `FromClause`로의 [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [key](#sqlalchemy.schema.Table.key) | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 ‘키’를 반환합니다. |
  | [kwargs](#sqlalchemy.schema.Table.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [lateral](#sqlalchemy.schema.Table.lateral)() | 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다. |
  | [outerjoin](#sqlalchemy.schema.Table.outerjoin)() | “isouter” 플래그를 True로 설정하여 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 `FromClause`로의 [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다. |
  | [params](#sqlalchemy.schema.Table.params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [primary_key](#sqlalchemy.schema.Table.primary_key) | 이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다. |
  | [reflect_only_elements](#sqlalchemy.schema.Table.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |
  | [replace_selectable](#sqlalchemy.schema.Table.replace_selectable)() | [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다. |
  | [schema](#sqlalchemy.schema.Table.schema) | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다. |
  | [select](#sqlalchemy.schema.Table.select)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다. |
  | [self_group](#sqlalchemy.schema.Table.self_group)() | 이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다. |
  | [set_creator_ddl](#sqlalchemy.schema.Table.set_creator_ddl)() | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 테이블 생성 DDL을 설정합니다. |
  | [set_dropper_ddl](#sqlalchemy.schema.Table.set_dropper_ddl)() | 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 테이블 삭제 DDL을 설정합니다. |
  | [table_valued](#sqlalchemy.schema.Table.table_valued)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다. |
  | [tablesample](#sqlalchemy.schema.Table.tablesample)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다. |
  | [to_metadata](#sqlalchemy.schema.Table.to_metadata)() | 다른 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 사본을 반환합니다. |
  | [tometadata](#sqlalchemy.schema.Table.tometadata)() | 다른 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 사본을 반환합니다. |
  | [unique_params](#sqlalchemy.schema.Table.unique_params)() | [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다. |
  | [update](#sqlalchemy.schema.Table.update)() | 이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소를 생성합니다. |
  | [with_cols](#sqlalchemy.schema.Table.with_cols)() | 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다. |

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)__init__(*name: str*, *metadata: [MetaData](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")*, */*, args: Any*, *schema: str | Literal[SchemaConst.BLANK_SCHEMA] | None = None*, *quote: bool | None = None*, *quote_schema: bool | None = None*, *autoload_with: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") | None = None*, *autoload_replace: bool = True*, *keep_existing: bool = False*, *extend_existing: bool = False*, *resolve_fks: bool = True*, *include_columns: Collection[str] | None = None*, *implicit_returning: bool = True*, *comment: str | None = None*, *info: dict[Any, Any] | None = None*, *listeners: _typing_Sequence[tuple[str, Callable[..., Any]]] | None = None*, *prefixes: _typing_Sequence[str] | None = None*, *_creator_ddl: TableCreateDDL | None = None*, *_dropper_ddl: TableDropDDL | None = None*, *_extend_on: Set[[Table](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")] | None = None*, *_no_init: bool = True*, *kw: Any*) → None**
    [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 생성자입니다.

    **매개변수:**
      - **name** –

        데이터베이스에 표현되는 이 테이블의 이름입니다.

        테이블 이름은 `schema` 매개변수의 값과 함께, 소유하는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안에서 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 고유하게 식별하는 키를 이룹니다. 같은 이름, 메타데이터, 스키마 이름으로 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 추가로 호출하면 같은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 반환합니다.

        대문자를 포함하지 않는 이름은 대소문자를 구분하지 않는 이름으로 취급되며, 예약어이거나 특수 문자를 포함하지 않는 한 따옴표로 묶이지 않습니다. 대문자가 하나라도 있는 이름은 대소문자를 구분하는 것으로 간주되며 따옴표로 묶여 전송됩니다.

        테이블 이름에 무조건 따옴표를 사용하려면 생성자에 `quote=True` 플래그를 지정하거나 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구성 요소를 사용하여 이름을 지정하세요.
      - **metadata** – 이 테이블을 담을 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체입니다. 메타데이터는 이 테이블을 외래 키로 참조되는 다른 테이블과 연관시키는 지점으로 사용됩니다. 또한 이 테이블을 특정 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이나 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 연관시키는 데 사용할 수 있습니다.
      - **table_columns_cls** –

        [`Table.c`](#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 어트리뷰트에서 접근할 때 “타입이 지정될” 열을 정의하는 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")의 서브클래스입니다.

        버전 2.1.0b2에 추가.
      - ***args** – 추가 위치 인수는 주로 이 테이블에 담긴 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 목록을 추가하는 데 사용됩니다. CREATE TABLE 문의 스타일과 비슷하게, [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")와 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 포함한 다른 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 구성 요소를 여기에 추가할 수 있습니다. [`Table.table_columns_cls`](#sqlalchemy.schema.Table.params.table_columns_cls "sqlalchemy.schema.Table") 클래스를 사용할 때에도 추가 열을 제공할 수 있습니다. 이 열들은 “타입이 지정된” 열 뒤에 추가되며, [`Table.c`](#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션을 통해 접근할 때 타입이 지정되지 않은 것으로 나타납니다.
      - **autoload_replace** –

        기본값은 `True`입니다. [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")과 함께 사용할 때, 이미 존재하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 있는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 autoload 과정에서 가져온 같은 이름의 열로 교체해야 함을 나타냅니다. `False`이면 기존 이름으로 이미 존재하는 열은 리플렉션 과정에서 생략됩니다.

        이 설정은 autoload도 수행하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 호출 안에서 프로그래밍 방식으로 지정된 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에는 영향을 주지 않는다는 점에 유의하세요. [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")이 `True`이면 그 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체는 항상 같은 이름의 기존 열을 교체합니다.

        더 보기

        [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")

        [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")
      - **autoload_with** –

        이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션하는 데 사용할 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체나 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체, 또는 이들 중 하나에 대해 [`inspect()`](inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")가 반환한 [`Inspector`](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체입니다. None이 아닌 값으로 설정하면 주어진 엔진이나 연결에 대해 이 테이블의 autoload 과정이 수행됩니다.

        더 보기

        [데이터베이스 객체 리플렉션](reflection.md#metadata-reflection-toplevel)

        [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect")

        [데이터베이스에 독립적인 타입으로 리플렉션하기](reflection.md#metadata-reflection-dbagnostic-types)
      - **extend_existing** –

        `True`이면, 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 주어진 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 이미 있을 경우 생성자 안의 추가 인수를 기존 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용함을 나타냅니다.

        [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")이나 [`Table.keep_existing`](#sqlalchemy.schema.Table.params.keep_existing "sqlalchemy.schema.Table")이 설정되지 않았고, 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 주어진 이름이 대상 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 이미 있는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 가리키며, 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 테이블의 상태를 수정하는 추가 열이나 다른 구성 요소 또는 플래그를 지정하면 오류가 발생합니다. 서로 배타적인 이 두 플래그의 목적은, 기존 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 일치하면서도 추가 구성 요소를 지정하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 지정되었을 때 어떤 조치를 취해야 하는지 지정하는 것입니다.

        [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")은 [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")와 함께 작동하여, 같은 이름의 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 대상 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 이미 있더라도 데이터베이스에 대해 새 리플렉션 작업을 실행합니다. 새로 리플렉션된 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 다른 옵션은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 상태에 추가되며, 같은 이름의 기존 열과 옵션을 덮어쓸 수 있습니다.

        [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")에서 항상 그렇듯이, 같은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자에 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 지정할 수 있으며 이것이 우선합니다. 아래에서 기존 테이블 `mytable`은 데이터베이스에서 리플렉션된 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 “y”라는 이름의 주어진 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 보강됩니다:

        ```python
        Table(
            "mytable",
            metadata,
            Column("y", Integer),
            extend_existing=True,
            autoload_with=engine,
        )
        ```

        더 보기

        [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")

        [`Table.autoload_replace`](#sqlalchemy.schema.Table.params.autoload_replace "sqlalchemy.schema.Table")

        [`Table.keep_existing`](#sqlalchemy.schema.Table.params.keep_existing "sqlalchemy.schema.Table")
      - **implicit_returning** –

        기본값은 True입니다. RETURNING을 지원하는 백엔드에서 기본 키 값이나 서버 측 기본값처럼 서버가 생성한 값을 가져오기 위해, 보통 ORM이 RETURNING을 사용할 수 있음을 나타냅니다.

        현대적인 SQLAlchemy에서는 일부 백엔드별 사례(한 예로 SQL Server 방언 문서의 [트리거](../dialects/mssql.md#mssql-triggers) 참고)를 제외하면 일반적으로 이 설정을 변경할 이유가 없습니다.
      - **include_columns** – `autoload` 작업으로 불러올 열의 부분집합을 나타내는 문자열 리스트입니다. 이 리스트에 없는 테이블 열은 결과 `Table` 객체에 나타나지 않습니다. 기본값은 모든 열을 리플렉션해야 함을 나타내는 `None`입니다.
      - **resolve_fks** –

        [`Table.autoload_with`](#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")가 지정되었을 때 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 통해 이 테이블과 관련된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션할지 여부입니다. 기본값은 True입니다. [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 만날 때 관련 테이블의 리플렉션을 비활성화하려면 False로 설정하세요. SQL 호출을 절약하거나 접근할 수 없는 관련 테이블의 문제를 피하는 데 사용할 수 있습니다. 관련 테이블이 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 이미 있거나 나중에 존재하게 되면, 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체는 정상적으로 그 테이블로 해석된다는 점에 유의하세요.

        더 보기

        [`MetaData.reflect.resolve_fks`](#sqlalchemy.schema.MetaData.reflect.params.resolve_fks "sqlalchemy.schema.MetaData.reflect")
      - **info** – 이 객체의 [`SchemaItem.info`](#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **keep_existing** –

        `True`이면, 이 Table이 주어진 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 이미 있을 경우 생성자 안에서 기존 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대한 추가 인수를 무시하고 원래 생성된 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 반환함을 나타냅니다. 이는 첫 번째 호출에서 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 정의하되, 이후 호출에서는 어떤 선언(특히 제약 조건)도 두 번째로 적용하지 않고 같은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 반환하려는 함수를 위한 것입니다.

        [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")이나 [`Table.keep_existing`](#sqlalchemy.schema.Table.params.keep_existing "sqlalchemy.schema.Table")이 설정되지 않았고, 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 주어진 이름이 대상 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 이미 있는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 가리키며, 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 테이블의 상태를 수정하는 추가 열이나 다른 구성 요소 또는 플래그를 지정하면 오류가 발생합니다. 서로 배타적인 이 두 플래그의 목적은, 기존 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 일치하면서도 추가 구성 요소를 지정하는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 지정되었을 때 어떤 조치를 취해야 하는지 지정하는 것입니다.

        더 보기

        [`Table.extend_existing`](#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")
      - **listeners** –

        생성 시 [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")에 전달될 `(<eventname>, <fn>)` 형식의 튜플 리스트입니다. [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")의 대안인 이 훅을 사용하면 “autoload” 과정이 시작되기 전에 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 전용 리스너 함수를 설정할 수 있습니다. 역사적으로 이는 [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트와 함께 사용하기 위한 것이었지만, 이제 이 이벤트 훅은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 직접 연관시킬 수 있다는 점에 유의하세요:

        ```python
        def listen_for_reflect(table, column_info):
            "handle the column reflection event"
            # ...

        t = Table(
            "sometable",
            autoload_with=engine,
            listeners=[("column_reflect", listen_for_reflect)],
        )
        ```

        더 보기

        [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect")
      - **must_exist** – `True`이면 이 Table이 주어진 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 이미 있어야 하며, 그렇지 않으면 예외가 발생함을 나타냅니다.
      - **prefixes** – CREATE TABLE 문의 CREATE 뒤에 삽입할 문자열의 리스트입니다. 공백으로 구분됩니다.
      - **quote** –

        이 테이블 이름의 따옴표 사용을 `True` 또는 `False`에 따라 강제로 켜거나 끕니다. 기본값 `None`으로 두면, 이름이 대소문자를 구분하는지(대문자가 하나 이상 있는 식별자는 대소문자를 구분하는 것으로 취급) 또는 예약어인지에 따라 열 식별자가 따옴표로 묶입니다. 이 플래그는 SQLAlchemy 방언이 알지 못하는 예약어에 따옴표를 강제할 때만 필요합니다.

        참고

        이 플래그를 `False`로 설정해도 테이블 리플렉션에서 대소문자를 구분하지 않는 동작이 제공되지는 않습니다. 테이블 리플렉션은 항상 대소문자가 섞인 이름을 대소문자를 구분하여 검색합니다. SQLAlchemy에서 대소문자를 구분하지 않는 이름은 이름을 모두 소문자로 적는 것으로만 지정합니다.
      - **quote_schema** – ‘quote’와 같지만 스키마 식별자에 적용됩니다.
      - **schema** –

        이 테이블의 스키마 이름으로, 테이블이 엔진의 데이터베이스 연결에 대해 기본으로 선택된 스키마가 아닌 다른 스키마에 있으면 필수입니다. 기본값은 `None`입니다.

        이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 소유하는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 자체 [`MetaData.schema`](#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 지정하는 경우, 여기의 schema 매개변수가 `None`으로 설정되어 있으면 그 스키마 이름이 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용됩니다. 그렇지 않으면 소유하는 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 설정된 스키마를 사용할 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 빈 스키마 이름을 설정하려면 특수 심볼 [`BLANK_SCHEMA`](#sqlalchemy.schema.SchemaConst.BLANK_SCHEMA "sqlalchemy.schema.SchemaConst.BLANK_SCHEMA")를 지정하세요.

        스키마 이름의 따옴표 규칙은 `name` 매개변수의 규칙과 같습니다. 즉 예약어나 대소문자를 구분하는 이름에 따옴표가 적용됩니다. 스키마 이름에 무조건 따옴표를 사용하려면 생성자에 `quote_schema=True` 플래그를 지정하거나 [`quoted_name`](sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구성 요소를 사용하여 이름을 지정하세요.
      - **comment** – 테이블 생성 시 SQL 주석을 렌더링할 선택적 문자열입니다.
      - ****kw** – 위에 언급되지 않은 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)add_is_dependent_on(*table: [Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")*) → None**
    이 Table에 ‘의존성’을 추가합니다.

    이는 이 테이블보다 먼저 생성되어야 하거나, 이 테이블보다 나중에 삭제되어야 하는 다른 Table 객체입니다.

    보통 테이블 간 의존성은 ForeignKey 객체를 통해 결정됩니다. 그러나 외래 키 밖에서 의존성을 만드는 다른 상황(규칙, 상속)에서는 이 메서드로 그러한 연결을 수동으로 설정할 수 있습니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)alias(*name: str | None = None*, *flat: bool = False*) → NamedFromClause[_KeyColCC_co]**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.alias()`](selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 별칭을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    a2 = some_table.alias("a2")
    ```

    위 코드는 모든 SELECT 문에서 FROM 절로 사용할 수 있는 [`Alias`](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체를 만듭니다.

    더 보기

    [별칭 사용하기](../tutorial/data_select.md#tutorial-using-aliases)

    [`alias()`](selectable.md#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)append_column(*column: [ColumnClause](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.elements.ColumnClause")[Any]*, *, *replace_existing: bool = False*) → None**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 추가합니다.

    새로 추가된 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 “키”, 즉 `.key` 어트리뷰트의 값은 이제 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `.c` 컬렉션에서 사용할 수 있으며, 열 정의는 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소에서 생성되는 모든 CREATE TABLE, SELECT, UPDATE 등의 문에 포함됩니다.

    테이블이 데이터베이스에 이미 생성되어 있다고 가정할 때, 이는 기반 데이터베이스 안에 존재하는 테이블의 정의를 변경하지 **않는다**는 점에 유의하세요. 관계형 데이터베이스는 SQL ALTER 명령을 사용하여 기존 테이블에 열을 추가하는 것을 지원하며, 새로 추가된 열을 포함하지 않는 이미 존재하는 테이블에 대해서는 이 명령을 내보내야 합니다.

    **매개변수:**
      **replace_existing** –

      `True`이면 기존 열을 교체할 수 있습니다. 기본값인 `False`이면 같은 `.key`를 가진 열이 이미 있을 때 경고가 발생합니다. sqlalchemy의 향후 버전에서는 대신 경고를 발생시킬 것입니다.

      버전 1.4.0에 추가.

    더 보기

    [`Table.insert_column()`](#sqlalchemy.schema.Table.insert_column "sqlalchemy.schema.Table.insert_column")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)append_constraint(*constraint: [Index](constraints.md#sqlalchemy.schema.Index "sqlalchemy.sql.schema.Index") | [Constraint](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.sql.schema.Constraint")*) → None**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")를 추가합니다.

    주어진 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체와 연관된 특정 DDL 생성 이벤트가 없다고 가정할 때, 이는 이후의 모든 CREATE TABLE 문에 제약 조건이 포함되게 하는 효과가 있습니다.

    데이터베이스에 이미 존재하는 테이블의 경우, 이는 관계형 데이터베이스 안에 제약 조건을 자동으로 만들지 **않는다**는 점에 유의하세요. 기존 관계형 데이터베이스 테이블에 제약 조건을 추가하려면 SQL ALTER 명령을 사용해야 합니다. SQLAlchemy는 실행 가능한 절로 호출할 때 이 SQL을 만들 수 있는 [`AddConstraint`](ddl.md#sqlalchemy.schema.AddConstraint "sqlalchemy.schema.AddConstraint") 구성 요소도 제공합니다.

  ***classmethod* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.argument_for()` 메서드

    이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다.

    예를 들면 다음과 같습니다:

    ```python
    Index.argument_for("mydialect", "length", None)

    some_index = Index("a", "b", mydialect_length=5)
    ```

    [`DialectKWArgs.argument_for()`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드는 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 딕셔너리에 추가 인수를 인수별로 추가하는 방법입니다. 이 딕셔너리는 방언을 대신하여 다양한 스키마 수준 구성 요소가 받는 인수 이름의 목록을 제공합니다.

    새 방언은 보통 이 딕셔너리를 방언 클래스의 데이터 멤버로 한꺼번에 지정해야 합니다. 인수 이름을 임시로 추가하는 사용 사례는 보통, 추가 인수를 소비하는 사용자 정의 컴파일 체계도 함께 사용하는 최종 사용자 코드를 위한 것입니다.

    **매개변수:**
      - **dialect_name** – 방언의 이름입니다. 방언을 찾을 수 있어야 하며, 그렇지 않으면 [`NoSuchModuleError`](exceptions.md#sqlalchemy.exc.NoSuchModuleError "sqlalchemy.exc.NoSuchModuleError")가 발생합니다. 방언에는 키워드 인수 유효성 검사와 기본값 시스템에 참여함을 나타내는 기존 [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 컬렉션도 있어야 하며, 그렇지 않으면 [`ArgumentError`](exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 방언에 이 컬렉션이 없으면 이미 이 방언을 대신하여 어떤 키워드 인수든 지정할 수 있습니다. SQLAlchemy에 포함된 모든 방언에는 이 컬렉션이 있지만, 서드파티 방언의 지원은 다를 수 있습니다.
      - **argument_name** – 매개변수의 이름입니다.
      - **default** – 매개변수의 기본값입니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)autoincrement_column**
    현재 “자동 증가” 열을 나타내는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 있으면 반환하고, 없으면 None을 반환합니다.

    이는 [`Column.autoincrement`](#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수로 정의된 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 규칙을 바탕으로 합니다. 이는 일반적으로 외래 키로 제약되지 않은 단일 정수 열 기본 키 제약 조건 안의 열을 뜻합니다. 테이블에 그런 기본 키 제약 조건이 없으면 “자동 증가” 열도 없습니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 “자동 증가” 열로 정의된 열이 하나만 있을 수 있습니다.

    버전 2.0.4에 추가.

    더 보기

    [`Column.autoincrement`](#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column")

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)c**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.c`](selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 어트리뷰트

    [`FromClause.columns`](selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns")의 동의어입니다

    **반환:**
      a [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)columns**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.columns`](selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 어트리뷰트

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 유지하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체의 이름 기반 컬렉션입니다.

    [`columns`](#sqlalchemy.schema.Table.columns "sqlalchemy.schema.Table.columns"), 즉 [`c`](#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션은 테이블에 바인딩된 열이나 다른 선택 가능 객체에 바인딩된 열을 사용하여 SQL 표현식을 생성하는 관문입니다:

    ```python
    select(mytable).where(mytable.c.somecolumn == 5)
    ```

    **반환:**
      [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 객체입니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)compare(*other: [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.elements.ClauseElement")*, *kw: Any*) → bool**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.compare()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")를 주어진 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")와 비교합니다.

    서브클래스는 단순한 식별성 비교인 기본 동작을 재정의해야 합니다.

    **kw는 서브클래스의 `compare()` 메서드가 소비하는 인수이며, 비교 기준을 수정하는 데 사용할 수 있습니다([`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 참고).

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)compile(*bind: _HasDialect | None = None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *kw: Any*) → [Compiled](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled")**
    *상속 원본*: `CompilerElement`의 `CompilerElement.compile()` 메서드

    이 SQL 표현식을 컴파일합니다.

    반환 값은 [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체입니다. 반환된 값에 `str()`이나 `unicode()`를 호출하면 결과의 문자열 표현이 나옵니다. [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 `params` 접근자를 사용하여 바인딩 매개변수 이름과 값의 딕셔너리도 반환할 수 있습니다.

    **매개변수:**
      - **bind** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성하기 위해 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")를 제공할 수 있는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")입니다. `bind` 매개변수와 `dialect` 매개변수를 모두 생략하면 기본 SQL 컴파일러를 사용합니다.
      - **column_keys** – INSERT 문과 UPDATE 문에 사용하며, 컴파일된 문의 VALUES 절에 있어야 하는 열 이름의 리스트입니다. `None`이면 대상 테이블 객체의 모든 열이 렌더링됩니다.
      - **dialect** – [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성할 수 있는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스입니다. 이 인수는 `bind` 인수보다 우선합니다.
      - **compile_kwargs** –

        모든 “visit” 메서드 안에서 컴파일러로 전달될 추가 매개변수의 선택적 딕셔너리입니다. 예를 들어 임의의 사용자 정의 플래그를 사용자 정의 컴파일 구성 요소로 전달할 수 있게 합니다. `literal_binds` 플래그를 전달하는 경우에도 사용합니다:

        ```python
        from sqlalchemy.sql import table, column, select

        t = table("t", column("x"))

        s = select(t).where(t.c.x == 5)

        print(s.compile(compile_kwargs={"literal_binds": True}))
        ```

    더 보기

    [SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](../faq/sqlexpressions.md#faq-sql-expression-string)

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)constraints*: Set[[Constraint](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")]***
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 모든 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체의 컬렉션입니다.

    [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")를 포함합니다. 별도의 컬렉션 [`Table.foreign_key_constraints`](#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")는 모든 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 컬렉션을 가리키며, [`Table.primary_key`](#sqlalchemy.schema.Table.primary_key "sqlalchemy.schema.Table.primary_key") 어트리뷰트는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 단일 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")를 가리킵니다.

    더 보기

    [`Table.constraints`](#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints")

    [`Table.primary_key`](#sqlalchemy.schema.Table.primary_key "sqlalchemy.schema.Table.primary_key")

    [`Table.foreign_key_constraints`](#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")

    [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")

    [`Inspector`](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)corresponding_column(*column: KeyedColumnElement[Any]*, *require_embedded: bool = False*) → KeyedColumnElement[Any] | None**
    *상속 원본*: [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.corresponding_column()`](selectable.md#sqlalchemy.sql.expression.Selectable.corresponding_column "sqlalchemy.sql.expression.Selectable.corresponding_column") 메서드

    [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 주어지면, 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.exported_columns`](selectable.md#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") 컬렉션에서 공통 조상 열을 통해 원래의 그 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 내보낸 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 반환합니다.

    **매개변수:**
      - **column** – 일치시킬 대상 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다.
      - **require_embedded** – 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 실제로 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 하위 요소 안에 있는 경우에만 주어진 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 대응하는 열을 반환합니다. 보통은 열이 이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 내보낸 열 중 하나와 공통 조상을 공유하기만 해도 일치합니다.

    더 보기

    [`Selectable.exported_columns`](selectable.md#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns") - 이 연산에 사용되는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection").

    [`ColumnCollection.corresponding_column()`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.corresponding_column "sqlalchemy.sql.expression.ColumnCollection.corresponding_column") - 구현 메서드.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)create(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.TYPES: 32>*) → None**
    주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대한 `CREATE` 문을 내보냅니다.

    더 보기

    [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all").

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)delete() → [Delete](dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")**
    *상속 원본*: [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 [`TableClause.delete()`](selectable.md#sqlalchemy.sql.expression.TableClause.delete "sqlalchemy.sql.expression.TableClause.delete") 메서드

    이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.delete().where(table.c.id == 7)
    ```

    인수와 사용법에 관한 정보는 [`delete()`](dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 참고하세요.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)description**
    *상속 원본*: [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 [`TableClause.description`](selectable.md#sqlalchemy.sql.expression.TableClause.description "sqlalchemy.sql.expression.TableClause.description") 어트리뷰트

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)dialect_options**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_options` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    이는 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 레지스트리입니다. 예를 들어 `postgresql_where` 인수는 다음과 같이 찾을 수 있습니다:

    ```python
    arg = my_object.dialect_options["postgresql"]["where"]
    ```

    버전 0.9.2에 추가.

    방언이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")로 선언한 인수는 이 컬렉션에 포함되지 않으며, [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements")에서 사용할 수 있습니다.

    더 보기

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs") - 평면 딕셔너리 형식

    [`DialectKWArgs.reflect_only_elements`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements "sqlalchemy.sql.base.DialectKWArgs.reflect_only_elements") - 리플렉션이 보고한 데이터베이스 상태

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)drop(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.NONE: 0>*) → None**
    주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대한 `DROP` 문을 내보냅니다.

    더 보기

    [`MetaData.drop_all()`](#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all").

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)entity_namespace**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.entity_namespace`](selectable.md#sqlalchemy.sql.expression.FromClause.entity_namespace "sqlalchemy.sql.expression.FromClause.entity_namespace") 어트리뷰트

    SQL 표현식에서 이름 기반 접근에 사용하는 네임스페이스를 반환합니다.

    이는 다음과 같은 “filter_by()” 형태의 표현식을 해석하는 데 사용하는 네임스페이스입니다:

    ```python
    stmt.filter_by(address="some address")
    ```

    기본값은 `.c` 컬렉션이지만, 내부적으로 “entity_namespace” 어노테이션을 사용하여 재정의함으로써 다른 결과를 제공할 수 있습니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)exported_columns**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.exported_columns`](selectable.md#sqlalchemy.sql.expression.FromClause.exported_columns "sqlalchemy.sql.expression.FromClause.exported_columns") 어트리뷰트

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 “내보낸” 열을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 “내보낸” 열은 [`FromClause.columns`](selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 컬렉션과 같은 뜻입니다.

    버전 1.4에 추가.

    더 보기

    [`Selectable.exported_columns`](selectable.md#sqlalchemy.sql.expression.Selectable.exported_columns "sqlalchemy.sql.expression.Selectable.exported_columns")

    [`SelectBase.exported_columns`](selectable.md#sqlalchemy.sql.expression.SelectBase.exported_columns "sqlalchemy.sql.expression.SelectBase.exported_columns")

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)foreign_key_constraints**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 참조하는 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체입니다.

    이 리스트는 현재 연관된 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체의 컬렉션에서 만들어집니다.

    더 보기

    [`Table.constraints`](#sqlalchemy.schema.Table.constraints "sqlalchemy.schema.Table.constraints")

    [`Table.foreign_keys`](#sqlalchemy.schema.Table.foreign_keys "sqlalchemy.schema.Table.foreign_keys")

    [`Table.indexes`](#sqlalchemy.schema.Table.indexes "sqlalchemy.schema.Table.indexes")

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)foreign_keys**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.foreign_keys`](selectable.md#sqlalchemy.sql.expression.FromClause.foreign_keys "sqlalchemy.sql.expression.FromClause.foreign_keys") 어트리뷰트

    이 FromClause가 참조하는 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 표식 객체의 컬렉션을 반환합니다.

    각 [`ForeignKey`](constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 전체 범위의 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 구성원입니다.

    더 보기

    [`Table.foreign_key_constraints`](#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)implicit_returning *= False***
    *상속 원본*: [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 [`TableClause.implicit_returning`](selectable.md#sqlalchemy.sql.expression.TableClause.implicit_returning "sqlalchemy.sql.expression.TableClause.implicit_returning") 어트리뷰트

    [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")는 기본 키나 열 수준 기본값을 가질 수 없으므로 암묵적 returning이 적용되지 않습니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)indexes*: Set[[Index](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")]***
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관된 모든 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체의 컬렉션입니다.

    더 보기

    [`Inspector.get_indexes()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)info**
    *상속 원본*: [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)insert() → [Insert](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.dml.Insert")**
    *상속 원본*: [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 [`TableClause.insert()`](selectable.md#sqlalchemy.sql.expression.TableClause.insert "sqlalchemy.sql.expression.TableClause.insert") 메서드

    이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`Insert`](dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.insert().values(name="foo")
    ```

    인수와 사용법에 관한 정보는 [`insert()`](dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")를 참고하세요.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)insert_column(*column: [ColumnClause](sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.elements.ColumnClause")[Any]*, *index: int*, *, *replace_existing: bool = False*) → None**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 특정 위치에 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 삽입합니다.

    [`Table.insert_column.index`](#sqlalchemy.schema.Table.insert_column.params.index "sqlalchemy.schema.Table.insert_column") 매개변수를 사용하여 인덱스 위치를 제어할 수 있다는 점을 제외하면 동작은 [`Table.append_column()`](#sqlalchemy.schema.Table.append_column "sqlalchemy.schema.Table.append_column")과 동일합니다.

    **매개변수:**
      - **replace_existing** – [`Table.append_column.replace_existing`](#sqlalchemy.schema.Table.append_column.params.replace_existing "sqlalchemy.schema.Table.append_column")을 참고하세요
      - **index** – 새 열을 삽입할 정수 인덱스입니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)is_derived_from(*fromclause: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause") | None*) → bool**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.is_derived_from()`](selectable.md#sqlalchemy.sql.expression.FromClause.is_derived_from "sqlalchemy.sql.expression.FromClause.is_derived_from") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")가 주어진 `FromClause`에서 ‘파생’되었으면 `True`를 반환합니다.

    한 예로 Table의 Alias는 그 Table에서 파생됩니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)is_view**
    CREATE를 위한 DDL이 내보내질 때 이 테이블이 CREATE TABLE이 아니라 CREATE VIEW를 내보낸다면 True입니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)join(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *isouter: bool = False*, *full: bool = False*) → [Join](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.join()`](selectable.md#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 `FromClause`로의 [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import join

    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id
    )
    stmt = select(user_table).select_from(j)
    ```

    다음과 같은 SQL을 내보냅니다.

    ```sql
    SELECT user.id, user.name FROM user
    JOIN address ON user.id = address.user_id
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](selectable.md#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **isouter** – True이면 JOIN 대신 LEFT OUTER JOIN을 렌더링합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다. [`FromClause.join.isouter`](selectable.md#sqlalchemy.sql.expression.FromClause.join.params.isouter "sqlalchemy.sql.expression.FromClause.join")를 내포합니다.

    더 보기

    [`join()`](selectable.md#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") - 독립 함수

    [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") - 만들어지는 객체의 타입

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)key**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 ‘키’를 반환합니다.

    이 값은 [`MetaData.tables`](#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables") 컬렉션 안의 딕셔너리 키로 사용됩니다. [`Table.schema`](#sqlalchemy.schema.Table.schema "sqlalchemy.schema.Table.schema")가 설정되지 않은 테이블의 경우 보통 `Table.name`과 같으며, 그렇지 않으면 보통 `schemaname.tablename` 형식입니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)lateral(*name: str | None = None*) → LateralFromClause**
    *상속 원본*: [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.lateral()`](selectable.md#sqlalchemy.sql.expression.Selectable.lateral "sqlalchemy.sql.expression.Selectable.lateral") 메서드

    이 [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 LATERAL 별칭을 반환합니다.

    반환 값은 최상위 [`lateral()`](selectable.md#sqlalchemy.sql.expression.lateral "sqlalchemy.sql.expression.lateral") 함수도 제공하는 [`Lateral`](selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구성 요소입니다.

    더 보기

    [LATERAL 상관](../tutorial/data_select.md#tutorial-lateral-correlation) - 사용법 개요.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)outerjoin(*right: _FromClauseArgument*, *onclause: _ColumnExpressionArgument[bool] | None = None*, *full: bool = False*) → [Join](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.outerjoin()`](selectable.md#sqlalchemy.sql.expression.FromClause.outerjoin "sqlalchemy.sql.expression.FromClause.outerjoin") 메서드

    “isouter” 플래그를 True로 설정하여 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에서 다른 `FromClause`로의 [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy import outerjoin

    j = user_table.outerjoin(
        address_table, user_table.c.id == address_table.c.user_id
    )
    ```

    위의 내용은 다음과 동등합니다:

    ```python
    j = user_table.join(
        address_table, user_table.c.id == address_table.c.user_id, isouter=True
    )
    ```

    **매개변수:**
      - **right** – 조인의 오른쪽입니다. [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 같은 임의의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체이며, ORM 매핑 클래스처럼 선택 가능 객체와 호환되는 객체일 수도 있습니다.
      - **onclause** – 조인의 ON 절을 나타내는 SQL 표현식입니다. `None`으로 두면 [`FromClause.join()`](selectable.md#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")은 외래 키 관계를 바탕으로 두 테이블을 조인하려고 시도합니다.
      - **full** – True이면 LEFT OUTER JOIN 대신 FULL OUTER JOIN을 렌더링합니다.

    더 보기

    [`FromClause.join()`](selectable.md#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")

    [`Join`](selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소가 주어진 딕셔너리에서 가져온 값으로 교체된 이 ClauseElement의 사본을 반환합니다:

    ```python
    >>> clause = column("x") + bindparam("foo")
    >>> print(clause.compile().params)
    {'foo':None}
    >>> print(clause.params({"foo": 7}).compile().params)
    {'foo':7}
    ```

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)primary_key**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.primary_key`](selectable.md#sqlalchemy.sql.expression.FromClause.primary_key "sqlalchemy.sql.expression.FromClause.primary_key") 어트리뷰트

    이 `_selectable.FromClause`의 기본 키를 구성하는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션을 반환합니다.

    [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 경우 이 컬렉션은 [`PrimaryKeyConstraint`](constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")로 표현되며, 이 제약 조건 자체가 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 이터러블 컬렉션입니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)replace_selectable(*old: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")*, *alias: [Alias](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.selectable.Alias")*) → Self**
    *상속 원본*: [`Selectable`](selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 [`Selectable.replace_selectable()`](selectable.md#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드

    [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") ‘old’의 모든 출현을 주어진 [`Alias`](selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체로 교체하고, 이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Selectable.replace_selectable()`](selectable.md#sqlalchemy.sql.expression.Selectable.replace_selectable "sqlalchemy.sql.expression.Selectable.replace_selectable") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 비슷한 기능은 sqlalchemy.sql.visitors 모듈을 통해 사용할 수 있습니다.

  ***attribute* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)schema*: str | None* *= None***
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.schema`](selectable.md#sqlalchemy.sql.expression.FromClause.schema "sqlalchemy.sql.expression.FromClause.schema") 어트리뷰트

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 ‘schema’ 어트리뷰트를 정의합니다.

    이는 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 제외한 대부분의 객체에서 보통 `None`이며, [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서는 [`Table.schema`](#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수의 값을 사용합니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)select() → [Select](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.selectable.Select")**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.select()`](selectable.md#sqlalchemy.sql.expression.FromClause.select "sqlalchemy.sql.expression.FromClause.select") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 SELECT를 반환합니다.

    e.g.:

    ```python
    stmt = some_table.select().where(some_table.c.id == 5)
    ```

    더 보기

    [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") - 임의의 열 목록을 허용하는 범용 메서드.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)self_group(*against: OperatorType | None = None*) → [ClauseElement](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")**
    *상속 원본*: [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 [`ClauseElement.self_group()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.self_group "sqlalchemy.sql.expression.ClauseElement.self_group") 메서드

    이 [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에 ‘그룹화’를 적용합니다.

    이 메서드는 서브클래스가 “그룹화” 구성 요소, 즉 괄호를 반환하도록 재정의합니다. 특히 “이항” 표현식이 더 큰 표현식 안에 놓일 때 자신을 둘러싸는 그룹화를 제공하는 데 사용하며, [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 다른 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 놓일 때에도 사용합니다. (많은 플랫폼에서 중첩된 SELECT 문에 이름이 있어야 하므로, 서브쿼리는 보통 [`Select.alias()`](selectable.md#sqlalchemy.sql.expression.Select.alias "sqlalchemy.sql.expression.Select.alias") 메서드를 사용하여 생성해야 한다는 점에 유의하세요.)

    표현식을 조합할 때 [`self_group()`](#sqlalchemy.schema.Table.self_group "sqlalchemy.schema.Table.self_group")은 자동으로 적용되므로 최종 사용자 코드에서 이 메서드를 직접 사용할 필요는 전혀 없습니다. SQLAlchemy의 절 구성 요소는 연산자 우선순위를 고려하므로, 예를 들어 `x OR (y AND z)` 같은 표현식에서는 괄호가 필요하지 않을 수 있다는 점에 유의하세요. AND는 OR보다 우선합니다.

    [`ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 기본 [`self_group()`](#sqlalchemy.schema.Table.self_group "sqlalchemy.schema.Table.self_group") 메서드는 단순히 self를 반환합니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)set_creator_ddl(*ddl: TableCreateDDL*) → None**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 테이블 생성 DDL을 설정합니다.

    이를 통해 [`Table.create()`](#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")나 [`MetaData.create_all()`](#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용할 때 CREATE TABLE 문을 제어하거나 완전히 교체할 수 있습니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.schema import CreateTable

    table.set_creator_ddl(CreateTable(table, if_not_exists=True))
    ```

    버전 2.1에 추가.

    더 보기

    [`Table.set_dropper_ddl()`](#sqlalchemy.schema.Table.set_dropper_ddl "sqlalchemy.schema.Table.set_dropper_ddl")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)set_dropper_ddl(*ddl: TableDropDDL*) → None**
    이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 테이블 삭제 DDL을 설정합니다.

    이를 통해 [`Table.drop()`](#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop")이나 [`MetaData.drop_all()`](#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")을 사용할 때 DROP TABLE 문을 제어하거나 완전히 교체할 수 있습니다.

    예를 들면 다음과 같습니다:

    ```python
    from sqlalchemy.schema import DropTable

    table.set_dropper_ddl(DropTable(table, if_exists=True))
    ```

    버전 2.1에 추가.

    더 보기

    [`Table.set_creator_ddl()`](#sqlalchemy.schema.Table.set_creator_ddl "sqlalchemy.schema.Table.set_creator_ddl")

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)table_valued() → TableValuedColumn[Any]**
    *상속 원본*: `NamedFromClause`의 `NamedFromClause.table_valued()` 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")에 대한 `TableValuedColumn` 객체를 반환합니다.

    `TableValuedColumn`은 테이블의 완전한 한 행을 나타내는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")입니다. 이 구성 요소의 지원은 백엔드에 따라 다르며, PostgreSQL, Oracle Database, SQL Server 같은 백엔드가 다양한 형태로 지원합니다.

    E.g.:

    ```pycon+sql
    >>> from sqlalchemy import select, column, func, table
    >>> a = table("a", column("id"), column("x"), column("y"))
    >>> stmt = select(func.row_to_json(a.table_valued()))
    >>> print(stmt)
    SELECT row_to_json(a) AS row_to_json_1
    FROM a
    ```

    버전 1.4.0b2에 추가.

    더 보기

    [SQL 함수로 작업하기](../tutorial/data_select.md#tutorial-functions) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)tablesample(*sampling: float | [Function](functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")[Any]*, *name: str | None = None*, *seed: roles.ExpressionElementRole[Any] | None = None*) → [TableSample](selectable.md#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.tablesample()`](selectable.md#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 TABLESAMPLE 별칭을 반환합니다.

    반환 값은 최상위 [`tablesample()`](selectable.md#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") 함수도 제공하는 [`TableSample`](selectable.md#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample") 구성 요소입니다.

    더 보기

    [`tablesample()`](selectable.md#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") - 사용 지침과 매개변수

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)to_metadata(*metadata: [MetaData](#sqlalchemy.schema.MetaData "sqlalchemy.sql.schema.MetaData")*, *schema: str | Literal[SchemaConst.RETAIN_SCHEMA] = SchemaConst.RETAIN_SCHEMA*, *referred_schema_fn: Callable[[[Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table"), str | None, [ForeignKeyConstraint](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.sql.schema.ForeignKeyConstraint"), str | None], str | None] | None = None*, *name: str | None = None*) → [Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")[_ColCC_co]**
    다른 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 사본을 반환합니다.

    예를 들면 다음과 같습니다:

    ```python
    m1 = MetaData()

    user = Table("user", m1, Column("id", Integer, primary_key=True))

    m2 = MetaData()
    user_copy = user.to_metadata(m2)
    ```

    버전 1.4에서 변경: [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata") 함수는 [`Table.tometadata()`](#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")에서 이름이 바뀌었습니다.

    **매개변수:**
      - **metadata** – 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 생성될 대상 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체입니다.
      - **schema** –

        대상 스키마를 나타내는 선택적 문자열 이름입니다. 기본값은 특수 심볼 [`RETAIN_SCHEMA`](#sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA "sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA")로, 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 스키마 이름을 변경하지 않아야 함을 나타냅니다. 문자열 이름으로 설정하면 새 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 이 새 이름을 `.schema`로 갖습니다. `None`으로 설정하면 스키마는 대상 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 설정된 스키마로 설정되며, 이 역시 명시적으로 설정하지 않았으면 보통 `None`입니다:

        ```python
        m2 = MetaData(schema="newschema")

        # user_copy_one will have "newschema" as the schema name
        user_copy_one = user.to_metadata(m2, schema=None)

        m3 = MetaData()  # schema defaults to None

        # user_copy_two will have None as the schema name
        user_copy_two = user.to_metadata(m3, schema=None)
        ```
      - **referred_schema_fn** –

        [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 참조하는 테이블에 할당해야 할 스키마 이름을 제공하기 위해 지정할 수 있는 선택적 콜러블입니다. 콜러블은 이 부모 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), 변경하려는 대상 스키마, [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체, 그리고 그 제약 조건의 기존 “대상 스키마”를 받습니다. 함수는 적용해야 할 문자열 스키마 이름을 반환해야 합니다. 스키마를 “없음”으로 재설정하려면 심볼 `BLANK_SCHEMA`를 반환하세요. 변경하지 않으려면 `None` 또는 `RETAIN_SCHEMA`를 반환하세요.

        버전 1.4.33에서 변경: `referred_schema_fn` 함수는 `BLANK_SCHEMA` 심볼이나 `RETAIN_SCHEMA` 심볼을 반환할 수 있습니다.

        예를 들면 다음과 같습니다:

        ```python
        def referred_schema_fn(table, to_schema, constraint, referred_schema):
            if referred_schema == "base_tables":
                return referred_schema
            else:
                return to_schema

        new_table = table.to_metadata(
            m2, schema="alt_schema", referred_schema_fn=referred_schema_fn
        )
        ```
      - **name** – 대상 테이블 이름을 나타내는 선택적 문자열 이름입니다. 지정하지 않거나 None이면 테이블 이름이 유지됩니다. 이를 통해 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 새 이름으로 같은 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 대상에 복사할 수 있습니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)tometadata(*metadata: [MetaData](#sqlalchemy.schema.MetaData "sqlalchemy.sql.schema.MetaData")*, *schema: str | Literal[SchemaConst.RETAIN_SCHEMA] = SchemaConst.RETAIN_SCHEMA*, *referred_schema_fn: Callable[[[Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table"), str | None, [ForeignKeyConstraint](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.sql.schema.ForeignKeyConstraint"), str | None], str | None] | None = None*, *name: str | None = None*) → [Table](#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")[_ColCC_co]**
    다른 [`MetaData`](#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 이 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 사본을 반환합니다.

    버전 1.4부터 폐지됨: [`Table.tometadata()`](#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")는 [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")로 이름이 바뀌었습니다

    전체 설명은 [`Table.to_metadata()`](#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 참고하세요.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)unique_params(optionaldict: Any*, *kwargs: Any*) → NoReturn**
    *상속 원본*: `Immutable`의 `Immutable.unique_params()` 메서드

    [`bindparam()`](sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 요소를 교체한 사본을 반환합니다.

    [`ClauseElement.params()`](foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 기능이 같지만, 여러 문을 사용할 수 있도록 영향을 받는 바인딩 매개변수에 unique=True를 추가한다는 점이 다릅니다.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)update() → [Update](dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")**
    *상속 원본*: [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")의 [`TableClause.update()`](selectable.md#sqlalchemy.sql.expression.TableClause.update "sqlalchemy.sql.expression.TableClause.update") 메서드

    이 [`TableClause`](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 대한 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    table.update().where(table.c.id == 7).values(name="foo")
    ```

    인수와 사용법에 관한 정보는 [`update()`](dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")를 참고하세요.

  ***method* [`sqlalchemy.schema.Table.`](#sqlalchemy.schema.Table)with_cols(*type_: Type[_TC_co]*) → [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.selectable.FromClause")[_TC_co]**
    *상속 원본*: [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 [`FromClause.with_cols()`](selectable.md#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") 메서드

    이 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 특정 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대한 제네릭으로 캐스팅합니다.

    런타임에는 아무런 유효성 검사도 수행하지 않고 self를 그대로 반환합니다.

***class* sqlalchemy.schema.TypedColumns**
  *상속 원본*: `sqlalchemy.sql.expression.ReadOnlyColumnCollection`

  일반적으로 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 타입이 지정된 열을 나타내지만, [`FromClause.with_cols()`](selectable.md#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") 메서드를 통해 대부분의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스와도 함께 사용할 수 있는 클래스입니다.

  이는 런타임에 절대 인스턴스화되지 않는 “타이핑 전용” 클래스입니다. 타입 검사기는 이 클래스가 `table.c` 어트리뷰트로 노출된다고 생각하지만, 실제로 런타임에는 일반 `ColumnCollection`을 사용합니다.

  서브클래스는 메서드나 열이 아닌 다른 멤버를 지정하지 않고 열을 클래스 어트리뷰트로 나열하기만 해야 합니다.

  열을 해석하기 위해 ORM 로직의 단순화된 버전을 사용합니다. 구체적으로 열은 다음과 같이 선언할 수 있습니다.

  - 제약 조건, 사용자 정의 SQL 타입, 추가 열 옵션을 선언하기 위해 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 직접 인스턴스화. 어노테이션은 보통 타입 검사기가 열 인스턴스에서 추론합니다.
  - [`Named`](#sqlalchemy.schema.Named "sqlalchemy.schema.Named") 또는 [`Column`](#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 타입 어노테이션만 사용. 널 허용 여부와 SQL 타입은 제공된 Python 타입에서 추론됩니다. 타입 추론은 Python 타입의 일반적인 부분집합에 대해 사용할 수 있습니다.
  - 둘의 혼합. 인스턴스는 제약 조건과 다른 열 옵션을 선언하는 데 사용할 수 있고, 어노테이션은 인스턴스가 제공하지 않는 경우 SQL 타입과 널 허용 여부를 설정하는 데 사용됩니다. 예를 들어 `None`을 포함하지 않는 어노테이션과 함께 nullable=True를 설정하는 경우처럼 서로 충돌하면, 인스턴스에 제공된 정보가 어노테이션보다 우선합니다.

  모든 경우에 이름은 명시적으로 제공하지 않는 한 어트리뷰트 이름에서 추론됩니다.

  참고

  생성된 테이블은 이 클래스의 어트리뷰트로 할당된 모든 열 인스턴스의 사본을 만들므로, 이 클래스를 직접 사용하지 말고 `table.c` 컬렉션을 통해서만 열에 접근해야 합니다.

  추론 동작의 예:

  ```python
  from sqlalchemy import Column, Integer, Named, String, TypedColumns

  class tbl_cols(TypedColumns):
      # the name will be set to ``id``, type is inferred as Column[int]
      # from the Integer SQL type.
      id = Column(Integer, primary_key=True)

      # not null String column is generated
      name: Named[str]

      # nullable Double column is generated
      weight: Named[float | None]

      # nullable Integer column, with SQL name 'user_age'
      age: Named[int | None] = Column("user_age")

      # not null column with type String(42)
      middle_name: Named[str] = Column(String(42))
  ```

  믹스인과 서브클래스도 지원됩니다:

  ```python
  class with_id(TypedColumns):
      id = Column(Integer, primary_key=True)

  class named_cols(TypedColumns):
      name: Named[str]
      description: Named[str | None]

  class product_cols(named_cols, with_id):
      ean: Named[str] = Column(unique=True)

  product = Table("product", metadata, product_cols)

  class office_cols(named_cols, with_id):
      address: Named[str]

  office = Table("office", metadata, office_cols)
  ```

  테이블을 선택할 때 반환되는 위치별 타입은 [`HasRowPos.__row_pos__`](#sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__ "sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__") 어노테이션을 지정하여 선택적으로 선언할 수 있습니다:

  ```python
  from sqlalchemy import select

  class some_cols(TypedColumns):
      id = Column(Integer, primary_key=True)
      name: Named[str]
      weight: Named[float | None]

      __row_pos__: tuple[int, str, float | None]

  some_table = Table("st", metadata, some_cols)

  # both will be typed as Select[int, str, float | None]
  stmt1 = some_table.select()
  stmt2 = select(some_table)
  ```

  더 보기

  이 클래스를 사용하여 테이블 인스턴스를 만드는 방법에 관한 사용 세부 사항은 [`Table`](#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 참고하세요.

  [`FromClause.with_cols()`](selectable.md#sqlalchemy.sql.expression.FromClause.with_cols "sqlalchemy.sql.expression.FromClause.with_cols") - [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")를 from 절에 적용합니다.

  버전 2.1.0b2에 추가.

***class* sqlalchemy.schema.Named**
  *상속 원본*: `typing.Generic`

  SQLAlchemy가 다양한 방식으로 해석하는 이름 있는 디스크립터입니다.

  더 보기

  [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 이 디스크립터를 사용하여 테이블 열을 정의합니다.

  버전 2.1.0b2에 추가.

***class* sqlalchemy.sql._annotated_cols.HasRowPos**
  *상속 원본*: `typing.Protocol`

  테이블을 선택할 때 반환될 위치별 타입을 나타내는 데 사용하는 [`TypedColumns`](#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")의 프로토콜입니다.

  버전 2.1.0b2에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [__row_pos__](#sqlalchemy.sql._annotated_cols.HasRowPos.__row_pos__) | 테이블에서 선택할 때 반환될 타입을 나타내는 튜플입니다. |

  ***attribute* [`sqlalchemy.sql._annotated_cols.HasRowPos.`](#sqlalchemy.sql._annotated_cols.HasRowPos)__row_pos__*: tuple[Unpack[_Ts]]***
    테이블에서 선택할 때 반환될 타입을 나타내는 튜플입니다.
