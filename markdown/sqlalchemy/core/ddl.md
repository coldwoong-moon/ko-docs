<!-- 원문: https://docs.sqlalchemy.org/en/21/core/ddl.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# DDL 사용자 정의하기

앞선 섹션에서 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 포함한 다양한 스키마 구성 요소를 설명했습니다. 그동안 모든 구성 요소에 대한 데이터 정의 언어(DDL)를 내보내기 위해 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 `create()` 메서드와 [`create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드에 의존했습니다. 이를 내보내면 미리 정해진 작업 순서가 호출되고, 연관된 모든 제약 조건과 다른 객체를 포함하여 각 테이블을 생성하는 DDL이 무조건 만들어집니다. 데이터베이스별 DDL이 필요한 더 복잡한 시나리오를 위해, SQLAlchemy는 표준 테이블 생성에 덧붙이거나 단독으로, 임의의 조건을 바탕으로 임의의 DDL을 추가하는 데 사용할 수 있는 두 가지 기법을 제공합니다.

## 사용자 정의 DDL

사용자 정의 DDL 구문은 [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 구성 요소를 사용하면 가장 쉽게 구현할 수 있습니다. 이 구성 요소는 내보낼 텍스트인 문자열을 받는다는 점을 제외하면 다른 모든 DDL 요소처럼 작동합니다.

```python+sql
event.listen(
    metadata,
    "after_create",
    DDL(
        "ALTER TABLE users ADD CONSTRAINT "
        "cst_user_name_length "
        " CHECK (length(user_name) >= 8)"
    ),
)
```

DDL 구성 요소의 라이브러리를 만드는 더 포괄적인 방법은 사용자 정의 컴파일을 사용하는 것입니다. 자세한 내용은 [사용자 정의 SQL 구성 요소와 컴파일 확장](compiler.md#sqlalchemy-ext-compiler-toplevel)을 참고하세요.

## DDL 시퀀스 제어하기

앞서 소개한 [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 구성 요소는 데이터베이스 검사 결과를 바탕으로 조건부로 호출할 수도 있습니다. 이 기능은 [`ExecutableDDLElement.execute_if()`](#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 메서드를 통해 사용할 수 있습니다. 예를 들어 PostgreSQL 백엔드에서만 트리거를 생성하려면 다음과 같이 호출할 수 있습니다:

```python
mytable = Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", String(50)),
)

func = DDL(
    "CREATE FUNCTION my_func() "
    "RETURNS TRIGGER AS $$ "
    "BEGIN "
    "NEW.data := 'ins'; "
    "RETURN NEW; "
    "END; $$ LANGUAGE PLPGSQL"
)

trigger = DDL(
    "CREATE TRIGGER dt_ins BEFORE INSERT ON mytable "
    "FOR EACH ROW EXECUTE PROCEDURE my_func();"
)

event.listen(mytable, "after_create", func.execute_if(dialect="postgresql"))

event.listen(mytable, "after_create", trigger.execute_if(dialect="postgresql"))
```

[`ExecutableDDLElement.execute_if.dialect`](#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.dialect "sqlalchemy.schema.ExecutableDDLElement.execute_if") 키워드는 문자열 방언 이름의 튜플도 받습니다:

```python
event.listen(
    mytable, "after_create", trigger.execute_if(dialect=("postgresql", "mysql"))
)
event.listen(
    mytable, "before_drop", trigger.execute_if(dialect=("postgresql", "mysql"))
)
```

[`ExecutableDDLElement.execute_if()`](#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 메서드는 사용 중인 데이터베이스 연결을 받는 콜러블 함수와도 함께 작동할 수 있습니다. 아래 예제에서는 이를 사용하여, 먼저 PostgreSQL 카탈로그에서 존재 여부를 확인한 다음 조건부로 CHECK 제약 조건을 생성합니다.

```python+sql
def should_create(ddl, target, connection, **kw):
    row = connection.execute(
        "select conname from pg_constraint where conname='%s'" % ddl.element.name
    ).scalar()
    return not bool(row)

def should_drop(ddl, target, connection, **kw):
    return not should_create(ddl, target, connection, **kw)

event.listen(
    users,
    "after_create",
    DDL(
        "ALTER TABLE users ADD CONSTRAINT "
        "cst_user_name_length CHECK (length(user_name) >= 8)"
    ).execute_if(callable_=should_create),
)
event.listen(
    users,
    "before_drop",
    DDL("ALTER TABLE users DROP CONSTRAINT cst_user_name_length").execute_if(
        callable_=should_drop
    ),
)

users.create(engine)
CREATE TABLE users (
    user_id SERIAL NOT NULL,
    user_name VARCHAR(40) NOT NULL,
    PRIMARY KEY (user_id)
)

SELECT conname FROM pg_constraint WHERE conname='cst_user_name_length'
ALTER TABLE users ADD CONSTRAINT cst_user_name_length  CHECK (length(user_name) >= 8)
users.drop(engine)
SELECT conname FROM pg_constraint WHERE conname='cst_user_name_length'
ALTER TABLE users DROP CONSTRAINT cst_user_name_length
DROP TABLE users
```

## 내장 DDLElement 클래스 사용하기

`sqlalchemy.schema` 패키지에는 DDL 표현식을 제공하는 SQL 표현식 구성 요소가 있으며, 모두 공통 기반인 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")를 확장합니다. 예를 들어 `CREATE TABLE` 문을 만들려면 [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 사용할 수 있습니다.

```python+sql
from sqlalchemy.schema import CreateTable

with engine.connect() as conn:
    conn.execute(CreateTable(mytable))
CREATE TABLE mytable (
    col1 INTEGER,
    col2 INTEGER,
    col3 INTEGER,
    col4 INTEGER,
    col5 INTEGER,
    col6 INTEGER
)
```

위에서 [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소는 다른 표현식 구성 요소(`select()`, `table.insert()` 등)처럼 작동합니다. SQLAlchemy의 모든 DDL 지향 구성 요소는 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 기본 클래스의 서브클래스입니다. 이는 SQLAlchemy뿐 아니라 Alembic Migrations에서도 CREATE, DROP, ALTER에 대응하는 모든 객체의 기반입니다. 사용할 수 있는 구성 요소의 전체 레퍼런스는 [DDL 표현식 구성 요소 API](#schema-api-ddl)에 있습니다.

사용자 정의 DDL 구성 요소도 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 자체의 서브클래스로 생성할 수 있습니다. [사용자 정의 SQL 구성 요소와 컴파일 확장](compiler.md#sqlalchemy-ext-compiler-toplevel)의 문서에 여러 예제가 있습니다.

## 제약 조건과 인덱스의 DDL 생성 제어하기

버전 2.0에 추가.

앞서 언급한 [`ExecutableDDLElement.execute_if()`](#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 메서드는 조건부로 호출해야 하는 사용자 정의 [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 클래스에 유용하지만, 보통 특정 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 관련된 요소, 즉 제약 조건과 인덱스에도 “조건부” 규칙을 적용해야 하는 경우가 흔합니다. PostgreSQL이나 SQL Server 같은 특정 백엔드에만 해당하는 기능을 포함하는 인덱스가 그 예입니다. 이 사용 사례에서는 [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint"), [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 같은 구성 요소에 [`Constraint.ddl_if()`](constraints.md#sqlalchemy.schema.Constraint.ddl_if "sqlalchemy.schema.Constraint.ddl_if") 메서드와 [`Index.ddl_if()`](constraints.md#sqlalchemy.schema.Index.ddl_if "sqlalchemy.schema.Index.ddl_if") 메서드를 사용할 수 있습니다. 이 메서드들은 [`ExecutableDDLElement.execute_if()`](#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 메서드와 같은 인수를 받아, 부모 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 기준으로 DDL을 내보낼지 제어합니다. 이 메서드들은 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 정의를 만들 때(또는 비슷하게 ORM Declarative 매핑에서 `__table_args__` 컬렉션을 사용할 때) 다음과 같이 인라인으로 사용할 수 있습니다:

```python
from sqlalchemy import CheckConstraint, Index
from sqlalchemy import MetaData, Table, Column
from sqlalchemy import Integer, String

meta = MetaData()

my_table = Table(
    "my_table",
    meta,
    Column("id", Integer, primary_key=True),
    Column("num", Integer),
    Column("data", String),
    Index("my_pg_index", "data").ddl_if(dialect="postgresql"),
    CheckConstraint("num > 5").ddl_if(dialect="postgresql"),
)
```

위 예제에서 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소는 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소와 [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 구성 요소를 모두 참조합니다. 둘 다 `.ddl_if(dialect="postgresql")`을 지정하며, 이는 이 요소들이 PostgreSQL 방언에 대해서만 CREATE TABLE 시퀀스에 포함됨을 나타냅니다. 예를 들어 SQLite 방언에 대해 `meta.create_all()`을 실행하면 어느 구성 요소도 포함되지 않습니다.

```pycon+sql
>>> from sqlalchemy import create_engine
>>> sqlite_engine = create_engine("sqlite+pysqlite://", echo=True)
>>> meta.create_all(sqlite_engine)
BEGIN (implicit)
PRAGMA main.table_info("my_table")
[raw sql] ()
PRAGMA temp.table_info("my_table")
[raw sql] ()

CREATE TABLE my_table (
    id INTEGER NOT NULL,
    num INTEGER,
    data VARCHAR,
    PRIMARY KEY (id)
)
```

그러나 PostgreSQL 데이터베이스에 대해 같은 명령을 실행하면 CHECK 제약 조건에 대한 인라인 DDL과, 인덱스에 대해 내보내진 별도의 CREATE 문을 보게 됩니다.

```pycon+sql
>>> from sqlalchemy import create_engine
>>> postgresql_engine = create_engine(
...     "postgresql+psycopg2://scott:tiger@localhost/test", echo=True
... )
>>> meta.create_all(postgresql_engine)
BEGIN (implicit)
select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where pg_catalog.pg_table_is_visible(c.oid) and relname=%(name)s
[generated in 0.00009s] {'name': 'my_table'}

CREATE TABLE my_table (
    id SERIAL NOT NULL,
    num INTEGER,
    data VARCHAR,
    PRIMARY KEY (id),
    CHECK (num > 5)
)
[no key 0.00007s] {}
CREATE INDEX my_pg_index ON my_table (data)
[no key 0.00013s] {}
COMMIT
```

[`Constraint.ddl_if()`](constraints.md#sqlalchemy.schema.Constraint.ddl_if "sqlalchemy.schema.Constraint.ddl_if") 메서드와 [`Index.ddl_if()`](constraints.md#sqlalchemy.schema.Index.ddl_if "sqlalchemy.schema.Index.ddl_if") 메서드는, [`ExecutableDDLElement.execute_if()`](#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if")의 동작처럼 DDL 실행 시점뿐 아니라 CREATE TABLE 문 안에 `CHECK (num > 5)` DDL을 인라인으로 렌더링하는 [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 객체의 SQL 컴파일 단계 안에서도 참조될 수 있는 이벤트 훅을 만듭니다. 따라서 `ddl_if.callable_()` 매개변수가 받는 이벤트 훅에는 더 풍부한 인수 집합이 있습니다. `dialect` 키워드 인수가 전달되며, 시퀀스의 “인라인 렌더링” 부분에서는 `compiler` 키워드 인수를 통해 [`DDLCompiler`](internals.md#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler") 인스턴스도 전달됩니다. 이벤트가 [`DDLCompiler`](internals.md#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler") 시퀀스 안에서 트리거될 때는 `bind` 인수가 존재하지 **않으므로**, 데이터베이스 버전 정보를 검사하려는 현대적인 이벤트 훅은 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체를 사용하는 것이 가장 좋습니다. 예를 들어 PostgreSQL 버전을 검사하는 방법은 다음과 같습니다.

```python+sql
def only_pg_14(ddl_element, target, bind, dialect, **kw):
    return dialect.name == "postgresql" and dialect.server_version_info >= (14,)

my_table = Table(
    "my_table",
    meta,
    Column("id", Integer, primary_key=True),
    Column("num", Integer),
    Column("data", String),
    Index("my_pg_index", "data").ddl_if(callable_=only_pg_14),
)
```

더 보기

[`Constraint.ddl_if()`](constraints.md#sqlalchemy.schema.Constraint.ddl_if "sqlalchemy.schema.Constraint.ddl_if")

[`Index.ddl_if()`](constraints.md#sqlalchemy.schema.Index.ddl_if "sqlalchemy.schema.Index.ddl_if")

## DDL 표현식 구성 요소 API

| 객체 이름 | 설명 |
| --- | --- |
| [_CreateDropBase](#sqlalchemy.schema._CreateDropBase) | CREATE와 DROP 또는 이에 상응하는 것을 나타내는 DDL 구성 요소의 기본 클래스입니다. |
| [AddConstraint](#sqlalchemy.schema.AddConstraint) | ALTER TABLE ADD CONSTRAINT 문을 나타냅니다. |
| [BaseDDLElement](#sqlalchemy.schema.BaseDDLElement) | “create table”과 다른 과정 안의 하위 요소를 포함한 DDL 구성 요소의 루트입니다. |
| [CheckFirst](#sqlalchemy.schema.CheckFirst) | [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all"), [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all"), [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create"), [`Table.drop()`](metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop") 등의 메서드에 전달되는 [`MetaData.create_all.checkfirst`](metadata.md#sqlalchemy.schema.MetaData.create_all.params.checkfirst "sqlalchemy.schema.MetaData.create_all") 매개변수의 열거형입니다. |
| [CreateColumn](#sqlalchemy.schema.CreateColumn) | [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 통해 CREATE TABLE 문에 렌더링되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 나타냅니다. |
| [CreateIndex](#sqlalchemy.schema.CreateIndex) | CREATE INDEX 문을 나타냅니다. |
| [CreateSchema](#sqlalchemy.schema.CreateSchema) | CREATE SCHEMA 문을 나타냅니다. |
| [CreateSequence](#sqlalchemy.schema.CreateSequence) | CREATE SEQUENCE 문을 나타냅니다. |
| [CreateTable](#sqlalchemy.schema.CreateTable) | CREATE TABLE 문을 나타냅니다. |
| [DDL](#sqlalchemy.schema.DDL) | 리터럴 DDL 문입니다. |
| [DropConstraint](#sqlalchemy.schema.DropConstraint) | ALTER TABLE DROP CONSTRAINT 문을 나타냅니다. |
| [DropIndex](#sqlalchemy.schema.DropIndex) | DROP INDEX 문을 나타냅니다. |
| [DropSchema](#sqlalchemy.schema.DropSchema) | DROP SCHEMA 문을 나타냅니다. |
| [DropSequence](#sqlalchemy.schema.DropSequence) | DROP SEQUENCE 문을 나타냅니다. |
| [DropTable](#sqlalchemy.schema.DropTable) | DROP TABLE 문을 나타냅니다. |
| [DropView](#sqlalchemy.schema.DropView) | ‘DROP VIEW’ 구성 요소입니다. |
| [ExecutableDDLElement](#sqlalchemy.schema.ExecutableDDLElement) | 독립적으로 실행 가능한 DDL 표현식 구성 요소의 기본 클래스입니다. |
| [insert_sentinel](#sqlalchemy.schema.insert_sentinel)([name, type_], *, [default, omit_from_statements]) | 전용 삽입 [센티널](../glossary.md#term-sentinel) 열로 동작할 대리 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 제공합니다. 그 외에는 요건을 충족하는 기본 키 구성이 없는 테이블에서 결정적인 RETURNING 정렬과 함께 효율적인 대량 삽입을 할 수 있게 합니다. |
| [sort_tables](#sqlalchemy.schema.sort_tables)(tables[, skip_fn, extra_dependencies]) | 의존성을 바탕으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 컬렉션을 정렬합니다. |
| [sort_tables_and_constraints](#sqlalchemy.schema.sort_tables_and_constraints)(tables[, filter_fn, extra_dependencies, _warn_for_cycles]) | [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") / [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 컬렉션을 정렬합니다. |

***function* sqlalchemy.schema.sort_tables(*tables: Iterable[[TableClause](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")]*, *skip_fn: Callable[[[ForeignKeyConstraint](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")], bool] | None = None*, *extra_dependencies: typing_Sequence[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[[TableClause](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause"), [TableClause](selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")]] | None = None*) → List[[Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")]**
  의존성을 바탕으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 컬렉션을 정렬합니다.

  이는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 의존하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 뒤에 오도록 내보내는 의존성 순서 정렬입니다. 테이블은 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 존재와 [`Table.add_is_dependent_on()`](metadata.md#sqlalchemy.schema.Table.add_is_dependent_on "sqlalchemy.schema.Table.add_is_dependent_on")으로 추가된 명시적 의존성을 바탕으로 다른 테이블에 의존합니다.

  경고

  [`sort_tables()`](#sqlalchemy.schema.sort_tables "sqlalchemy.schema.sort_tables") 함수는 그 자체로는 보통 상호 의존하는 외래 키 제약 조건 때문에 생기는 테이블 간 의존성 순환의 자동 해결을 수용할 수 없습니다. 이러한 순환이 감지되면 해당 테이블의 외래 키는 정렬에서 고려되지 않습니다. 이 상황이 발생하면 경고가 표시되며, 향후 릴리스에서는 예외가 발생하게 됩니다. 순환에 속하지 않은 테이블은 여전히 의존성 순서로 반환됩니다.

  이러한 순환을 해결하려면 순환을 만드는 제약 조건에 [`ForeignKeyConstraint.use_alter`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint") 매개변수를 적용할 수 있습니다. 또는 [`sort_tables_and_constraints()`](#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints") 함수를 사용하면, 순환이 감지될 때 외래 키 제약 조건을 별도의 컬렉션으로 자동으로 반환하므로 이를 스키마에 따로 적용할 수 있습니다.

  **매개변수:**
    - **tables** – [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 시퀀스입니다.
    - **skip_fn** – [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 전달될 선택적 콜러블입니다. True를 반환하면 이 제약 조건은 의존성으로 간주되지 않습니다. 이는 [`sort_tables_and_constraints()`](#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints")의 같은 매개변수와 **다르다**는 점에 유의하세요. 그 매개변수에는 대신 소유하는 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 전달됩니다.
    - **extra_dependencies** – 서로 의존하는 것으로도 간주될 테이블의 2-튜플 시퀀스입니다.

  더 보기

  [`sort_tables_and_constraints()`](#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints")

  [`MetaData.sorted_tables`](metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") - 이 함수를 사용하여 정렬합니다

***function* sqlalchemy.schema.sort_tables_and_constraints(*tables*, *filter_fn=None*, *extra_dependencies=None*, *_warn_for_cycles=False*)**
  [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") / [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 컬렉션을 정렬합니다.

  이는 각 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 의존하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 뒤에 오도록 `(Table, [ForeignKeyConstraint, ...])` 튜플을 내보내는 의존성 순서 정렬입니다. 정렬이 충족하지 못한 의존성 규칙 때문에 분리된 나머지 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체는 그 뒤에 `(None, [ForeignKeyConstraint ...])`로 내보내집니다.

  테이블은 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 존재, [`Table.add_is_dependent_on()`](metadata.md#sqlalchemy.schema.Table.add_is_dependent_on "sqlalchemy.schema.Table.add_is_dependent_on")으로 추가된 명시적 의존성, 그리고 여기서 [`sort_tables_and_constraints.skip_fn`](#sqlalchemy.schema.sort_tables_and_constraints.params.skip_fn "sqlalchemy.schema.sort_tables_and_constraints") 매개변수나 [`sort_tables_and_constraints.extra_dependencies`](#sqlalchemy.schema.sort_tables_and_constraints.params.extra_dependencies "sqlalchemy.schema.sort_tables_and_constraints") 매개변수를 사용하여 명시한 의존성을 바탕으로 다른 테이블에 의존합니다.

  **매개변수:**
    - **tables** – [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 시퀀스입니다.
    - **filter_fn** – [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 전달되며, 이 제약 조건을 인라인 제약 조건으로 반드시 포함해야 하는지, 제외해야 하는지, 또는 어느 쪽도 아닌지에 따라 값을 반환하는 선택적 콜러블입니다. False를 반환하면 제약 조건은 ALTER의 대상이 될 수 없는 의존성으로 반드시 포함됩니다. True이면 마지막에 ALTER 결과로**만** 포함됩니다. None을 반환하면 의존성 순환의 일부로 감지되지 않는 한 제약 조건이 테이블 기반 결과에 포함됩니다.
    - **extra_dependencies** – 서로 의존하는 것으로도 간주될 테이블의 2-튜플 시퀀스입니다.

  더 보기

  [`sort_tables()`](#sqlalchemy.schema.sort_tables "sqlalchemy.schema.sort_tables")

***class* sqlalchemy.schema.BaseDDLElement**
  *상속 원본*: [`sqlalchemy.sql.expression.ClauseElement`](foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")

  “create table”과 다른 과정 안의 하위 요소를 포함한 DDL 구성 요소의 루트입니다.

  버전 2.0에 추가.

***class* sqlalchemy.schema.ExecutableDDLElement**
  *상속 원본*: `sqlalchemy.sql.roles.DDLRole`, [`sqlalchemy.sql.expression.Executable`](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), [`sqlalchemy.schema.BaseDDLElement`](#sqlalchemy.schema.BaseDDLElement "sqlalchemy.schema.BaseDDLElement")

  독립적으로 실행 가능한 DDL 표현식 구성 요소의 기본 클래스입니다.

  이 클래스는 범용 [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 클래스와 [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable"), [`DropTable`](#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable"), [`AddConstraint`](#sqlalchemy.schema.AddConstraint "sqlalchemy.schema.AddConstraint") 등 다양한 생성/삭제 절 구성 요소의 기반입니다.

  버전 2.0에서 변경: [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")는 `DDLElement`에서 이름이 바뀌었으며, 후자도 하위 호환성을 위해 여전히 존재합니다.

  [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")는 [이벤트](event.md#event-toplevel)에서 소개한 SQLAlchemy 이벤트와 긴밀하게 통합됩니다. 그 인스턴스는 그 자체로 이벤트를 받는 콜러블입니다:

  ```python
  event.listen(
      users,
      "after_create",
      AddConstraint(constraint, isolate_from_table=True).execute_if(
          dialect="postgresql"
      ),
  )
  ```

  더 보기

  [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")

  [`DDLEvents`](events.md#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents")

  [이벤트](event.md#event-toplevel)

  [DDL 시퀀스 제어하기](#schema-ddl-sequences)

  | Member Name | 설명 |
  | --- | --- |
  | [__call__](#sqlalchemy.schema.ExecutableDDLElement.__call__)() | DDL을 ddl_listener로 실행합니다. |
  | [against](#sqlalchemy.schema.ExecutableDDLElement.against)() | 주어진 대상을 포함할 이 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")의 사본을 반환합니다. |
  | [execute_if](#sqlalchemy.schema.ExecutableDDLElement.execute_if)() | 이벤트 핸들러 안에서 이 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")를 조건부로 실행할 콜러블을 반환합니다. |

  ***method* [`sqlalchemy.schema.ExecutableDDLElement.`](#sqlalchemy.schema.ExecutableDDLElement)__call__(*target*, *bind*, *kw*)**
    DDL을 ddl_listener로 실행합니다.

  ***method* [`sqlalchemy.schema.ExecutableDDLElement.`](#sqlalchemy.schema.ExecutableDDLElement)against(*target: [SchemaItem](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")*) → Self**
    주어진 대상을 포함할 이 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")의 사본을 반환합니다.

    이는 본질적으로 주어진 항목을 반환되는 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 객체의 `.target` 어트리뷰트에 적용합니다. 그러면 이벤트 핸들러와 컴파일 루틴은 특정 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 기준으로 DDL 문자열을 토큰화하는 것 같은 서비스를 제공하기 위해 이 대상을 사용할 수 있습니다.

    [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 객체가 [`DDLEvents.before_create()`](events.md#sqlalchemy.events.DDLEvents.before_create "sqlalchemy.events.DDLEvents.before_create") 이벤트나 [`DDLEvents.after_create()`](events.md#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create") 이벤트의 이벤트 핸들러로 설정되고, [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")나 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 같은 주어진 대상에 대해 이벤트가 발생하면, 이 메서드를 사용하여 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 객체의 사본에 그 대상이 설정됩니다. 그런 다음 실제 DDL 명령을 호출하기 위해 `ExecutableDDLElement.execute()` 메서드로 진행합니다.

    **매개변수:**
      **target** – DDL 작업의 대상이 될 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")입니다.

    **반환:**
      `.target` 어트리뷰트가 주어진 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")에 할당된 이 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")의 사본입니다.

    더 보기

    [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") - DDL 문자열을 처리할 때 “대상”에 대한 토큰화를 사용합니다.

  ***method* [`sqlalchemy.schema.ExecutableDDLElement.`](#sqlalchemy.schema.ExecutableDDLElement)execute_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    이벤트 핸들러 안에서 이 [`ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")를 조건부로 실행할 콜러블을 반환합니다.

    이벤트 리스닝을 위한 래퍼를 제공하는 데 사용합니다:

    ```python
    event.listen(
        metadata,
        "before_create",
        DDL("my_ddl").execute_if(dialect="postgresql"),
    )
    ```

    **매개변수:**
      - **dialect** –

        문자열이나 문자열의 튜플일 수 있습니다. 문자열이면 실행 중인 데이터베이스 방언의 이름과 비교합니다:

        ```python
        DDL("something").execute_if(dialect="postgresql")
        ```

        튜플이면 여러 방언 이름을 지정합니다:

        ```python
        DDL("something").execute_if(dialect=("postgresql", "mysql"))
        ```
      - **callable_** –

        세 개의 위치 인수와 선택적 키워드 인수로 호출될 콜러블입니다.

        > **ddl:**
        >   이 DDL 요소입니다.
        >
        > **target:**
        >   이 이벤트의 대상인 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 또는 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체입니다. DDL이 명시적으로 실행되면 None일 수 있습니다.
        >
        > **bind:**
        >   DDL 실행에 사용 중인 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 이 구성 요소가 테이블 안에서 인라인으로 생성되는 경우 None일 수 있으며, 이때는 `compiler`가 존재합니다.
        >
        > **tables:**
        >   선택적 키워드 인수 - MetaData.create_all() 또는 drop_all() 메서드 호출 안에서 생성되거나 삭제될 Table 객체의 리스트입니다.
        >
        > **dialect:**
        >   키워드 인수이지만 항상 존재합니다 - 작업에 관여하는 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.
        >
        > **compiler:**
        >   키워드 인수입니다. 엔진 수준 DDL 호출에서는 `None`이지만, 이 DDL 요소가 테이블 안에서 인라인으로 생성되는 경우 [`DDLCompiler`](internals.md#sqlalchemy.sql.compiler.DDLCompiler "sqlalchemy.sql.compiler.DDLCompiler")를 참조합니다.
        >
        > **state:**
        >   선택적 키워드 인수 - 이 함수에 전달된 `state` 인수입니다.
        >
        > **checkfirst:**
        >   키워드 인수입니다. `create()`, `create_all()`, `drop()`, `drop_all()` 호출 중에 ‘checkfirst’ 플래그가 설정되었으면 True입니다.

        콜러블이 True 값을 반환하면 DDL 문이 실행됩니다.
      - **state** – `state` 키워드 인수로 callable_에 전달될 임의의 값입니다.

    더 보기

    `SchemaItem.ddl_if()`

    [`DDLEvents`](events.md#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents")

    [이벤트](event.md#event-toplevel)

***class* sqlalchemy.schema.DDL**
  *상속 원본*: [`sqlalchemy.schema.ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")

  리터럴 DDL 문입니다.

  데이터베이스가 실행할 리터럴 SQL DDL을 지정합니다. DDL 객체는 DDL 이벤트 리스너로 작동하며, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 대상으로 하여 [`DDLEvents`](events.md#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents")에 나열된 이벤트를 구독할 수 있습니다. 기본적인 템플릿 지원을 통해 단일 DDL 인스턴스가 여러 테이블에 대한 반복 작업을 처리할 수 있습니다.

  예:

  ```python
  from sqlalchemy import event, DDL

  tbl = Table("users", metadata, Column("uid", Integer))
  event.listen(tbl, "before_create", DDL("DROP TRIGGER users_trigger"))

  spow = DDL("ALTER TABLE %(table)s SET secretpowers TRUE")
  event.listen(tbl, "after_create", spow.execute_if(dialect="somedb"))

  drop_spow = DDL("ALTER TABLE users SET secretpowers FALSE")
  connection.execute(drop_spow)
  ```

  Table 이벤트에 대해 작동할 때 다음 `statement` 문자열 치환을 사용할 수 있습니다.

  ```text
  %(table)s  - the Table name, with any required quoting applied
  %(schema)s - the schema name, with any required quoting applied
  %(fullname)s - the Table name including schema, quoted if needed
  ```

  DDL의 “컨텍스트”가 있으면 위에 언급한 표준 치환과 결합됩니다. 컨텍스트에 있는 키는 표준 치환을 재정의합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.DDL.__init__)() | DDL 문을 생성합니다. |

  ***method* [`sqlalchemy.schema.DDL.`](#sqlalchemy.schema.DDL)__init__(*statement*, *context=None*)**
    DDL 문을 생성합니다.

    **매개변수:**
      - **statement** –

        실행할 문자열 또는 유니코드 문자열입니다. 문은 고정된 문자열 치환 집합과 선택적 [`DDL.context`](#sqlalchemy.schema.DDL.params.context "sqlalchemy.schema.DDL") 매개변수가 제공하는 추가 치환을 사용하여 Python의 문자열 서식 연산자로 처리됩니다.

        문 안의 리터럴 ‘%’는 ‘%%’로 이스케이프해야 합니다.

        DDL 문에서는 SQL 바인딩 매개변수를 사용할 수 없습니다.
      - **context** – 선택적 딕셔너리이며 기본값은 None입니다. 이 값들은 DDL 문의 문자열 치환에 사용할 수 있습니다.

    더 보기

    [`DDLEvents`](events.md#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents")

    [이벤트](event.md#event-toplevel)

***class* sqlalchemy.schema.CheckFirst**
  *상속 원본*: `enum.Flag`

  [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all"), [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all"), [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create"), [`Table.drop()`](metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop") 등의 메서드에 전달되는 [`MetaData.create_all.checkfirst`](metadata.md#sqlalchemy.schema.MetaData.create_all.params.checkfirst "sqlalchemy.schema.MetaData.create_all") 매개변수의 열거형입니다.

  이 열거형은 해당 객체에 대해 CREATE나 DROP을 내보내기 전에 어떤 종류의 객체를 별도의 쿼리로 “확인”해야 하는지 나타냅니다.

  `CheckFirst(bool_value)`를 사용하여 불리언 값에서 변환할 수 있습니다.

  버전 2.1에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [INDEXES](#sqlalchemy.schema.CheckFirst.INDEXES) | 인덱스를 확인합니다 |
  | [NONE](#sqlalchemy.schema.CheckFirst.NONE) | 어떤 항목도 확인하지 않아야 합니다 |
  | [SEQUENCES](#sqlalchemy.schema.CheckFirst.SEQUENCES) | 시퀀스를 확인합니다 |
  | [TABLES](#sqlalchemy.schema.CheckFirst.TABLES) | 테이블을 확인합니다 |
  | [TYPES](#sqlalchemy.schema.CheckFirst.TYPES) | 서버 측에 생성되는 사용자 정의 데이터 타입을 확인합니다 |
  | [VIEWS](#sqlalchemy.schema.CheckFirst.VIEWS) | 뷰를 확인합니다 |

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)INDEXES *= 8***
    인덱스를 확인합니다

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)NONE *= 0***
    어떤 항목도 확인하지 않아야 합니다

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)SEQUENCES *= 16***
    시퀀스를 확인합니다

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)TABLES *= 2***
    테이블을 확인합니다

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)TYPES *= 32***
    서버 측에 생성되는 사용자 정의 데이터 타입을 확인합니다

    현재 PostgreSQL이 이를 사용합니다.

  ***attribute* [`sqlalchemy.schema.CheckFirst.`](#sqlalchemy.schema.CheckFirst)VIEWS *= 4***
    뷰를 확인합니다

***class* sqlalchemy.schema._CreateDropBase**
  *상속 원본*: [`sqlalchemy.schema.ExecutableDDLElement`](#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement"), `typing.Generic`

  CREATE와 DROP 또는 이에 상응하는 것을 나타내는 DDL 구성 요소의 기본 클래스입니다.

  _CreateDropBase의 공통 주제는 생성하거나 삭제할 요소를 참조하는 단일 `element` 어트리뷰트입니다.

***class* sqlalchemy.schema.CreateTable**
  *상속 원본*: `sqlalchemy.schema.TableCreateDDL`

  CREATE TABLE 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.CreateTable.__init__)() | [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.CreateTable.`](#sqlalchemy.schema.CreateTable)__init__(*element: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")*, *include_foreign_key_constraints: typing_Sequence[[ForeignKeyConstraint](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")] | None = None*, *if_not_exists: bool = False*) → None**
    [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – CREATE의 대상인 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")입니다
      - **on** – [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")에 있는 ‘on’의 설명을 참고하세요.
      - **include_foreign_key_constraints** – CREATE 구성 요소 안에 인라인으로 포함될 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 선택적 시퀀스입니다. 생략하면 use_alter=True를 지정하지 않은 모든 외래 키 제약 조건이 포함됩니다.
      - **if_not_exists** –

        True이면 구성 요소에 IF NOT EXISTS 연산자가 적용됩니다.

        버전 1.4.0b2에 추가.

***class* sqlalchemy.schema.DropTable**
  *상속 원본*: `sqlalchemy.schema.TableDropDDL`

  DROP TABLE 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.DropTable.__init__)() | [`DropTable`](#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.DropTable.`](#sqlalchemy.schema.DropTable)__init__(*element: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")*, *if_exists: bool = False*) → None**
    [`DropTable`](#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable") 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – DROP의 대상인 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")입니다.
      - **on** – [`DDL`](#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")에 있는 ‘on’의 설명을 참고하세요.
      - **if_exists** –

        True이면 구성 요소에 IF EXISTS 연산자가 적용됩니다.

        버전 1.4.0b2에 추가.

***class* sqlalchemy.schema.DropView**
  *상속 원본*: `sqlalchemy.schema.TableDropDDL`

  ‘DROP VIEW’ 구성 요소입니다.

  버전 2.1에 추가: [`DropView`](#sqlalchemy.schema.DropView "sqlalchemy.schema.DropView") 구성 요소가 공개되었으며 `_DropView`에서 이름이 바뀌었습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [materialized](#sqlalchemy.schema.DropView.materialized) | 이것이 구체화된 뷰인지를 나타내는 불리언 플래그입니다. |

  ***attribute* [`sqlalchemy.schema.DropView.`](#sqlalchemy.schema.DropView)materialized*: bool***
    이것이 구체화된 뷰인지를 나타내는 불리언 플래그입니다.

***class* sqlalchemy.schema.CreateColumn**
  *상속 원본*: [`sqlalchemy.schema.BaseDDLElement`](#sqlalchemy.schema.BaseDDLElement "sqlalchemy.schema.BaseDDLElement")

  [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소를 통해 CREATE TABLE 문에 렌더링되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 나타냅니다.

  이는 [사용자 정의 SQL 구성 요소와 컴파일 확장](compiler.md#sqlalchemy-ext-compiler-toplevel)에 문서화된 컴파일러 확장을 사용하여 [`CreateColumn`](#sqlalchemy.schema.CreateColumn "sqlalchemy.schema.CreateColumn")을 확장함으로써 CREATE TABLE 문 생성 안에서 사용자 정의 열 DDL을 지원하기 위해 제공됩니다.

  일반적인 통합 방법은 들어오는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 검사하여 특정 플래그나 조건이 발견되면 컴파일을 다른 곳으로 돌리는 것입니다:

  ```python
  from sqlalchemy import schema
  from sqlalchemy.ext.compiler import compiles

  @compiles(schema.CreateColumn)
  def compile(element, compiler, **kw):
      column = element.element

      if "special" not in column.info:
          return compiler.visit_create_column(element, **kw)

      text = "%s SPECIAL DIRECTIVE %s" % (
          column.name,
          compiler.type_compiler.process(column.type),
      )
      default = compiler.get_column_default_string(column)
      if default is not None:
          text += " DEFAULT " + default

      if not column.nullable:
          text += " NOT NULL"

      if column.constraints:
          text += " ".join(
              compiler.process(const) for const in column.constraints
          )
      return text
  ```

  위의 구성 요소는 다음과 같이 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용할 수 있습니다:

  ```python
  from sqlalchemy import Table, Metadata, Column, Integer, String
  from sqlalchemy import schema

  metadata = MetaData()

  table = Table(
      "mytable",
      MetaData(),
      Column("x", Integer, info={"special": True}, primary_key=True),
      Column("y", String(50)),
      Column("z", String(20), info={"special": True}),
  )

  metadata.create_all(conn)
  ```

  위에서 [`Column.info`](metadata.md#sqlalchemy.schema.Column.info "sqlalchemy.schema.Column.info") 컬렉션에 추가한 지시어는 사용자 정의 컴파일 체계가 감지합니다.

  ```sql
  CREATE TABLE mytable (
          x SPECIAL DIRECTIVE INTEGER NOT NULL,
          y VARCHAR(50),
          z SPECIAL DIRECTIVE VARCHAR(20),
      PRIMARY KEY (x)
  )
  ```

  [`CreateColumn`](#sqlalchemy.schema.CreateColumn "sqlalchemy.schema.CreateColumn") 구성 요소는 `CREATE TABLE`을 만들 때 특정 열을 건너뛰는 데도 사용할 수 있습니다. 이는 조건부로 `None`을 반환하는 컴파일 규칙을 만들어 수행합니다. 이는 본질적으로 열을 암묵적으로 존재하는 “시스템” 열로 표시하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `system=True` 인수를 사용하는 것과 같은 효과를 내는 방법입니다.

  예를 들어 PostgreSQL 백엔드에서는 PostgreSQL `xmin` 열의 렌더링을 건너뛰지만, 다른 백엔드에서는 트리거된 규칙을 예상하여 렌더링하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 만들고 싶다고 가정합시다. 조건부 컴파일 규칙은 PostgreSQL에서만 이 이름을 건너뛸 수 있습니다:

  ```python
  from sqlalchemy.schema import CreateColumn

  @compiles(CreateColumn, "postgresql")
  def skip_xmin(element, compiler, **kw):
      if element.element.name == "xmin":
          return None
      else:
          return compiler.visit_create_column(element, **kw)

  my_table = Table(
      "mytable",
      metadata,
      Column("id", Integer, primary_key=True),
      Column("xmin", Integer),
  )
  ```

  위에서 [`CreateTable`](#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 구성 요소는 문자열에 `id` 열만 포함하는 `CREATE TABLE`을 생성합니다. `xmin` 열은 생략되지만 PostgreSQL 백엔드에 대해서만 그렇습니다.

***function* sqlalchemy.schema.insert_sentinel(*name: str | None = None*, *type_: _TypeEngineArgument[_T] | None = None*, *, *default: Any | None = None*, *omit_from_statements: bool = True*) → [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]**
  전용 삽입 [센티널](../glossary.md#term-sentinel) 열로 동작할 대리 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 제공합니다. 그 외에는 요건을 충족하는 기본 키 구성이 없는 테이블에서 결정적인 RETURNING 정렬과 함께 효율적인 대량 삽입을 할 수 있게 합니다.

  이 열을 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 추가하려면 대응하는 데이터베이스 테이블에 실제로 이 열이 존재해야 합니다. 따라서 기존 모델에 추가하는 경우, 이 열을 포함하도록 기존 데이터베이스 테이블을 마이그레이션해야 합니다(예: ALTER TABLE 등 사용).

  이 객체를 사용하는 방법에 관한 배경은 [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues) 섹션의 일부인 [센티널 열 구성하기](connections.md#engine-insertmanyvalues-sentinel-columns) 섹션을 참고하세요.

  반환되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 기본적으로 널을 허용하는 정수 열이며, “insertmanyvalues” 작업에서만 사용되는 센티널 전용 기본값 생성기를 사용합니다.

  더 보기

  [`orm_insert_sentinel()`](../orm/mapping_api.md#sqlalchemy.orm.orm_insert_sentinel "sqlalchemy.orm.orm_insert_sentinel")

  [`Column.insert_sentinel`](metadata.md#sqlalchemy.schema.Column.params.insert_sentinel "sqlalchemy.schema.Column")

  [INSERT 문의 “Insert Many Values” 동작](connections.md#engine-insertmanyvalues)

  [센티널 열 구성하기](connections.md#engine-insertmanyvalues-sentinel-columns)

  버전 2.0.10에 추가.

***class* sqlalchemy.schema.CreateSequence**
  *상속 원본*: `sqlalchemy.schema._CreateBase`

  CREATE SEQUENCE 문을 나타냅니다.

***class* sqlalchemy.schema.DropSequence**
  *상속 원본*: `sqlalchemy.schema._DropBase`

  DROP SEQUENCE 문을 나타냅니다.

***class* sqlalchemy.schema.CreateIndex**
  *상속 원본*: `sqlalchemy.schema._CreateBase`

  CREATE INDEX 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.CreateIndex.__init__)() | `Createindex` 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.CreateIndex.`](#sqlalchemy.schema.CreateIndex)__init__(*element: [Index](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")*, *if_not_exists: bool = False*) → None**
    `Createindex` 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – CREATE의 대상인 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")입니다.
      - **if_not_exists** –

        True이면 구성 요소에 IF NOT EXISTS 연산자가 적용됩니다.

        버전 1.4.0b2에 추가.

***class* sqlalchemy.schema.DropIndex**
  *상속 원본*: `sqlalchemy.schema._DropBase`

  DROP INDEX 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.DropIndex.__init__)() | [`DropIndex`](#sqlalchemy.schema.DropIndex "sqlalchemy.schema.DropIndex") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.DropIndex.`](#sqlalchemy.schema.DropIndex)__init__(*element: [Index](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")*, *if_exists: bool = False*) → None**
    [`DropIndex`](#sqlalchemy.schema.DropIndex "sqlalchemy.schema.DropIndex") 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – DROP의 대상인 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")입니다.
      - **if_exists** –

        True이면 구성 요소에 IF EXISTS 연산자가 적용됩니다.

        버전 1.4.0b2에 추가.

***class* sqlalchemy.schema.AddConstraint**
  *상속 원본*: `sqlalchemy.schema._CreateBase`

  ALTER TABLE ADD CONSTRAINT 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.AddConstraint.__init__)() | 새 [`AddConstraint`](#sqlalchemy.schema.AddConstraint "sqlalchemy.schema.AddConstraint") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.AddConstraint.`](#sqlalchemy.schema.AddConstraint)__init__(*element: [Constraint](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")*, *, *isolate_from_table: bool = True*) → None**
    새 [`AddConstraint`](#sqlalchemy.schema.AddConstraint "sqlalchemy.schema.AddConstraint") 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체
      - **isolate_from_table** –

        선택적 불리언입니다. 제약 조건이 나중에 [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create")나 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용하여 생성되는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되어 있는 경우, 대상 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")가 CREATE TABLE 문의 “CONSTRAINT” 절에 인라인으로 렌더링되는 것을 막습니다. 이는 CREATE TABLE DDL 과정이 건너뛰도록 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체 자체의 상태를 수정하여 이루어집니다. CREATE TABLE이 이미 일어난 뒤에 별도의 ALTER TABLE…ADD CONSTRAINT 호출을 내보낼 경우에 사용합니다. 기본값은 `True`입니다.

        버전 2.0.39에 추가: - added
        [`AddConstraint.isolate_from_table`](#sqlalchemy.schema.AddConstraint.params.isolate_from_table "sqlalchemy.schema.AddConstraint"), defaulting
        to True. Previously, the behavior of this parameter was implicitly
        turned on in all cases.

***class* sqlalchemy.schema.DropConstraint**
  *상속 원본*: `sqlalchemy.schema._DropBase`

  ALTER TABLE DROP CONSTRAINT 문을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.DropConstraint.__init__)() | 새 [`DropConstraint`](#sqlalchemy.schema.DropConstraint "sqlalchemy.schema.DropConstraint") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.DropConstraint.`](#sqlalchemy.schema.DropConstraint)__init__(*element: [Constraint](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")*, *, *cascade: bool = False*, *if_exists: bool = False*, *isolate_from_table: bool | _NoArg = _NoArg.NO_ARG*, *kw: Any*) → None**
    새 [`DropConstraint`](#sqlalchemy.schema.DropConstraint "sqlalchemy.schema.DropConstraint") 구성 요소를 생성합니다.

    **매개변수:**
      - **element** – [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체
      - **cascade** – 선택적 불리언이며, 사용할 수 있으면 백엔드별 “CASCADE CONSTRAINT” 지시어를 렌더링해야 함을 나타냅니다
      - **if_exists** – 선택적 불리언이며, 사용할 수 있으면 백엔드별 “IF EXISTS” 지시어를 렌더링해야 함을 나타냅니다
      - **isolate_from_table** –

        선택적 불리언입니다. 이는 사용 중단된 설정으로, `True`이면 [`AddConstraint.isolate_from_table`](#sqlalchemy.schema.AddConstraint.params.isolate_from_table "sqlalchemy.schema.AddConstraint")과 같은 일, 즉 제약 조건이 인라인 `CREATE TABLE` 문과 연관되는 것을 막습니다. 테이블의 DROP 과정에는 아무런 효과가 없으며, 오래된 SQLAlchemy 버전의 잔재로서 향후 릴리스에서 제거될 예정입니다.

        버전 2.0.39에 추가: - added
        [`DropConstraint.isolate_from_table`](#sqlalchemy.schema.DropConstraint.params.isolate_from_table "sqlalchemy.schema.DropConstraint"), defaulting
        to True. Previously, the behavior of this parameter was implicitly
        turned on in all cases.

        버전 2.1에서 변경: - This parameter has been deprecated and
        the default value of the flag was changed to `False`.

***class* sqlalchemy.schema.CreateSchema**
  *상속 원본*: `sqlalchemy.schema._CreateBase`

  CREATE SCHEMA 문을 나타냅니다.

  여기의 인수는 스키마의 문자열 이름입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.CreateSchema.__init__)() | 새 [`CreateSchema`](#sqlalchemy.schema.CreateSchema "sqlalchemy.schema.CreateSchema") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.CreateSchema.`](#sqlalchemy.schema.CreateSchema)__init__(*name: str*, *if_not_exists: bool = False*) → None**
    새 [`CreateSchema`](#sqlalchemy.schema.CreateSchema "sqlalchemy.schema.CreateSchema") 구성 요소를 생성합니다.

***class* sqlalchemy.schema.DropSchema**
  *상속 원본*: `sqlalchemy.schema._DropBase`

  DROP SCHEMA 문을 나타냅니다.

  여기의 인수는 스키마의 문자열 이름입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.DropSchema.__init__)() | 새 [`DropSchema`](#sqlalchemy.schema.DropSchema "sqlalchemy.schema.DropSchema") 구성 요소를 생성합니다. |

  ***method* [`sqlalchemy.schema.DropSchema.`](#sqlalchemy.schema.DropSchema)__init__(*name: str*, *cascade: bool = False*, *if_exists: bool = False*) → None**
    새 [`DropSchema`](#sqlalchemy.schema.DropSchema "sqlalchemy.schema.DropSchema") 구성 요소를 생성합니다.
