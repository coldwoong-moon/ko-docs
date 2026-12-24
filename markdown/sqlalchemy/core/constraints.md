<!-- 원문: https://docs.sqlalchemy.org/en/21/core/constraints.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 제약 조건과 인덱스 정의하기

이 섹션에서는 SQL [제약 조건](../glossary.md#term-constraints)과 인덱스를 설명합니다. SQLAlchemy에서 핵심 클래스에는 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")와 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 포함됩니다.

## 외래 키 정의하기

SQL의 *외래 키*는 테이블의 하나 이상의 열이, 반드시는 아니지만 보통 다른 테이블에 있는 다른 열 집합에 존재하는 값만 허용하도록 제약하는 테이블 수준 구성 요소입니다. 제약되는 열을 *외래 키* 열이라고 하고, 제약의 기준이 되는 열을 *참조되는* 열이라고 합니다. 참조되는 열은 거의 항상 소유하는 테이블의 기본 키를 정의하지만 예외도 있습니다. 외래 키는 서로 관계가 있는 행의 쌍을 연결하는 “이음매”이며, SQLAlchemy는 사실상 모든 작동 영역에서 이 개념을 매우 중요하게 다룹니다.

SQLAlchemy에서도 DDL에서와 마찬가지로 외래 키 제약 조건은 테이블 절 안의 추가 어트리뷰트로 정의할 수 있으며, 단일 열 외래 키의 경우 선택적으로 단일 열의 정의 안에서 지정할 수 있습니다. 단일 열 외래 키가 더 흔하며, 열 수준에서는 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 인수로 생성하여 지정합니다:

```python
user_preference = Table(
    "user_preference",
    metadata_obj,
    Column("pref_id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("user.user_id"), nullable=False),
    Column("pref_name", String(40), nullable=False),
    Column("pref_value", String(100)),
)
```

위에서는 새 테이블 `user_preference`를 정의하며, 이 테이블의 각 행은 `user_id` 열에 `user` 테이블의 `user_id` 열에도 존재하는 값을 담아야 합니다.

[`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 인수는 가장 흔하게는 *<tablename>.<columnname>* 형식의 문자열이며, 원격 스키마나 “소유자”에 있는 테이블의 경우 *<schemaname>.<tablename>.<columnname>* 형식입니다. 실제 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체일 수도 있으며, 뒤에서 보겠지만 이는 기존 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 `c` 컬렉션을 통해 접근합니다:

```python
ForeignKey(user.c.user_id)
```

문자열을 사용하는 장점은 `user`와 `user_preference` 사이의 Python 안의 연결이 처음 필요할 때에만 해석된다는 것입니다. 따라서 테이블 객체를 여러 모듈에 쉽게 분산하고 어떤 순서로든 정의할 수 있습니다.

외래 키는 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 사용하여 테이블 수준에서 정의할 수도 있습니다. 이 객체는 단일 열 또는 여러 열 외래 키를 기술할 수 있습니다. 여러 열 외래 키는 *복합* 외래 키라고 하며, 거의 항상 복합 기본 키를 가진 테이블을 참조합니다. 아래에서는 복합 기본 키를 가진 테이블 `invoice`를 정의합니다:

```python
invoice = Table(
    "invoice",
    metadata_obj,
    Column("invoice_id", Integer, primary_key=True),
    Column("ref_num", Integer, primary_key=True),
    Column("description", String(60), nullable=False),
)
```

그런 다음 `invoice`를 참조하는 복합 외래 키를 가진 테이블 `invoice_item`을 정의합니다:

```python
invoice_item = Table(
    "invoice_item",
    metadata_obj,
    Column("item_id", Integer, primary_key=True),
    Column("item_name", String(60), nullable=False),
    Column("invoice_id", Integer, nullable=False),
    Column("ref_num", Integer, nullable=False),
    ForeignKeyConstraint(
        ["invoice_id", "ref_num"], ["invoice.invoice_id", "invoice.ref_num"]
    ),
)
```

[`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 복합 외래 키를 정의하는 유일한 방법이라는 점에 유의하는 것이 중요합니다. `invoice_item.invoice_id` 열과 `invoice_item.ref_num` 열 모두에 개별 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 둘 수도 있었겠지만, 그러면 SQLAlchemy는 이 두 값이 쌍을 이루어야 한다는 것을 알지 못합니다. 두 열을 참조하는 단일 복합 외래 키가 아니라 두 개의 개별 외래 키 제약 조건이 됩니다.

### ALTER를 통한 외래 키 제약 조건 생성/삭제

튜토리얼과 다른 곳에서 본 외래 키가 있는 DDL의 동작은, 제약 조건이 보통 다음과 같이 CREATE TABLE 문 안에 “인라인”으로 렌더링됨을 보여 줍니다.

```sql
CREATE TABLE addresses (
    id INTEGER NOT NULL,
    user_id INTEGER,
    email_address VARCHAR NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT user_id_fk FOREIGN KEY(user_id) REFERENCES users (id)
)
```

`CONSTRAINT .. FOREIGN KEY` 지시어는 CREATE TABLE 정의 안에서 “인라인” 방식으로 제약 조건을 생성하는 데 사용됩니다. [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드와 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드는 기본적으로 이렇게 하며, 관련된 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 위상 정렬을 사용하여 외래 키 의존성 순서로 테이블을 생성하고 삭제합니다(이 정렬은 [`MetaData.sorted_tables`](metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 접근자를 통해서도 사용할 수 있습니다).

백엔드가 외래 키를 강제한다고 가정할 때(SQLite, MySQL/MyISAM을 제외하면 항상 그렇습니다), 이 방식은 둘 이상의 외래 키 제약 조건이 테이블 집합이 서로 상호 의존하는 “의존성 순환”에 관여하는 경우에는 작동할 수 없습니다. 따라서 대부분의 ALTER 형식을 지원하지 않는 SQLite를 제외한 모든 백엔드에서, 이 메서드들은 그런 순환에 있는 제약 조건을 별도의 ALTER 문으로 분리합니다. 다음과 같은 스키마가 있다고 합시다:

```python
node = Table(
    "node",
    metadata_obj,
    Column("node_id", Integer, primary_key=True),
    Column("primary_element", Integer, ForeignKey("element.element_id")),
)

element = Table(
    "element",
    metadata_obj,
    Column("element_id", Integer, primary_key=True),
    Column("parent_node_id", Integer),
    ForeignKeyConstraint(
        ["parent_node_id"], ["node.node_id"], name="fk_element_parent_node_id"
    ),
)
```

PostgreSQL 백엔드 같은 백엔드에서 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 호출하면 이 두 테이블 간의 순환이 해결되고 제약 조건이 별도로 생성됩니다.

```pycon+sql
>>> with engine.connect() as conn:
...     metadata_obj.create_all(conn, checkfirst=False)
CREATE TABLE element (
    element_id SERIAL NOT NULL,
    parent_node_id INTEGER,
    PRIMARY KEY (element_id)
)

CREATE TABLE node (
    node_id SERIAL NOT NULL,
    primary_element INTEGER,
    PRIMARY KEY (node_id)
)

ALTER TABLE element ADD CONSTRAINT fk_element_parent_node_id
    FOREIGN KEY(parent_node_id) REFERENCES node (node_id)
ALTER TABLE node ADD FOREIGN KEY(primary_element)
    REFERENCES element (element_id)
```

이 테이블에 대해 DROP을 내보낼 때도 같은 논리가 적용됩니다. 그러나 SQL에서 DROP CONSTRAINT를 내보내려면 제약 조건에 이름이 있어야 한다는 점에 유의하세요. 위의 `'node'` 테이블의 경우 이 제약 조건에 이름을 지정하지 않았습니다. 따라서 시스템은 이름이 있는 제약 조건에 대해서만 DROP을 내보내려고 시도합니다.

```pycon+sql
>>> with engine.connect() as conn:
...     metadata_obj.drop_all(conn, checkfirst=False)
ALTER TABLE element DROP CONSTRAINT fk_element_parent_node_id
DROP TABLE node
DROP TABLE element
```

여기서 어느 제약 조건에도 이름을 적용하지 않은 경우처럼 순환을 해결할 수 없으면 다음 오류가 발생합니다.

```text
sqlalchemy.exc.CircularDependencyError: Can't sort tables for DROP;
an unresolvable foreign key dependency exists between tables:
element, node.  Please ensure that the ForeignKey and ForeignKeyConstraint
objects involved in the cycle have names so that they can be dropped
using DROP CONSTRAINT.
```

이 오류는 DROP의 경우에만 적용됩니다. CREATE의 경우에는 이름 없이 “ADD CONSTRAINT”를 내보낼 수 있으며, 보통 데이터베이스가 이름을 자동으로 할당하기 때문입니다.

[`ForeignKeyConstraint.use_alter`](#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint") 키워드 인수와 [`ForeignKey.use_alter`](#sqlalchemy.schema.ForeignKey.params.use_alter "sqlalchemy.schema.ForeignKey") 키워드 인수를 사용하여 의존성 순환을 수동으로 해결할 수 있습니다. 다음과 같이 `'element'` 테이블에만 이 플래그를 추가할 수 있습니다:

```python
element = Table(
    "element",
    metadata_obj,
    Column("element_id", Integer, primary_key=True),
    Column("parent_node_id", Integer),
    ForeignKeyConstraint(
        ["parent_node_id"],
        ["node.node_id"],
        use_alter=True,
        name="fk_element_parent_node_id",
    ),
)
```

CREATE DDL에서 다른 제약 조건이 아니라 이 제약 조건에 대해서만 ALTER 문을 보게 됩니다.

```pycon+sql
>>> with engine.connect() as conn:
...     metadata_obj.create_all(conn, checkfirst=False)
CREATE TABLE element (
    element_id SERIAL NOT NULL,
    parent_node_id INTEGER,
    PRIMARY KEY (element_id)
)

CREATE TABLE node (
    node_id SERIAL NOT NULL,
    primary_element INTEGER,
    PRIMARY KEY (node_id),
    FOREIGN KEY(primary_element) REFERENCES element (element_id)
)

ALTER TABLE element ADD CONSTRAINT fk_element_parent_node_id
FOREIGN KEY(parent_node_id) REFERENCES node (node_id)
```

[`ForeignKeyConstraint.use_alter`](#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")와 [`ForeignKey.use_alter`](#sqlalchemy.schema.ForeignKey.params.use_alter "sqlalchemy.schema.ForeignKey")를 삭제 작업과 함께 사용하려면 제약 조건에 이름이 있어야 하며, 그렇지 않으면 다음과 같은 오류가 생성됩니다.

```text
sqlalchemy.exc.CompileError: Can't emit DROP CONSTRAINT for constraint
ForeignKeyConstraint(...); it has no name
```

더 보기

[제약 조건 명명 규칙 구성하기](#constraint-naming-conventions)

[`sort_tables_and_constraints()`](ddl.md#sqlalchemy.schema.sort_tables_and_constraints "sqlalchemy.schema.sort_tables_and_constraints")

### ON UPDATE와 ON DELETE

대부분의 데이터베이스는 외래 키 값의 *연쇄(cascading)*를 지원합니다. 즉 부모 행이 업데이트되면 새 값이 자식 행에 놓이고, 부모 행이 삭제되면 대응하는 모든 자식 행이 널로 설정되거나 삭제됩니다. 데이터 정의 언어에서 이는 외래 키 제약 조건에 대응하는 “ON UPDATE CASCADE”, “ON DELETE CASCADE”, “ON DELETE SET NULL” 같은 구문으로 지정합니다. “ON UPDATE”나 “ON DELETE” 뒤의 구문에는 사용 중인 데이터베이스에만 해당하는 다른 구문도 허용될 수 있습니다. [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체와 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체는 `onupdate` 키워드 인수와 `ondelete` 키워드 인수를 통해 이 절의 생성을 지원합니다. 값은 적절한 “ON UPDATE” 또는 “ON DELETE” 구문 뒤에 출력될 임의의 문자열입니다:

```python
child = Table(
    "child",
    metadata_obj,
    Column(
        "id",
        Integer,
        ForeignKey("parent.id", onupdate="CASCADE", ondelete="CASCADE"),
        primary_key=True,
    ),
)

composite = Table(
    "composite",
    metadata_obj,
    Column("id", Integer, primary_key=True),
    Column("rev_id", Integer),
    Column("note_id", Integer),
    ForeignKeyConstraint(
        ["rev_id", "note_id"],
        ["revisions.id", "revisions.note_id"],
        onupdate="CASCADE",
        ondelete="SET NULL",
    ),
)
```

일부 백엔드에서는 연쇄가 작동하기 위한 특별한 요구 사항이 있다는 점에 유의하세요.

- MySQL / MariaDB - `InnoDB` 스토리지 엔진을 사용해야 합니다(현대적인 데이터베이스에서는 보통 이것이 기본값입니다)
- SQLite - 제약 조건은 기본적으로 활성화되어 있지 않습니다. [외래 키 지원](../dialects/sqlite.md#sqlite-foreign-keys)를 참고하세요

더 보기

`ON DELETE CASCADE`와 ORM [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 통합에 관한 배경은 다음 섹션을 참고하세요.

[ORM 관계에 외래 키 ON DELETE 캐스케이드 사용하기](../orm/cascades.md#passive-deletes)

[다대다 관계에 외래 키 ON DELETE 사용하기](../orm/cascades.md#passive-deletes-many-to-many)

[PostgreSQL 제약 조건 옵션](../dialects/postgresql.md#postgresql-constraint-options) - 열 목록처럼 외래 키 연쇄에 사용할 수 있는 추가 옵션을 설명합니다

[외래 키 지원](../dialects/sqlite.md#sqlite-foreign-keys) - SQLite에서 외래 키 지원을 활성화하는 것에 관한 배경 설명

## UNIQUE 제약 조건

고유 제약 조건은 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `unique` 키워드를 사용하여 단일 열에 익명으로 생성할 수 있습니다. 명시적으로 이름을 지정한 고유 제약 조건이나 여러 열을 가진 고유 제약 조건은 [`UniqueConstraint`](#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 테이블 수준 구성 요소를 통해 생성합니다.

```python+sql
from sqlalchemy import UniqueConstraint

metadata_obj = MetaData()
mytable = Table(
    "mytable",
    metadata_obj,
    # per-column anonymous unique constraint
    Column("col1", Integer, unique=True),
    Column("col2", Integer),
    Column("col3", Integer),
    # explicit/composite unique constraint.  'name' is optional.
    UniqueConstraint("col2", "col3", name="uix_1"),
)
```

## CHECK 제약 조건

체크 제약 조건에는 이름을 지정할 수도 있고 지정하지 않을 수도 있으며, [`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 구성 요소를 사용하여 Column 수준이나 Table 수준에서 생성할 수 있습니다. 체크 제약 조건의 텍스트는 데이터베이스에 직접 전달되므로 “데이터베이스에 독립적인” 동작은 제한적입니다. 열 수준 체크 제약 조건은 일반적으로 배치된 열만 참조해야 하며, 테이블 수준 제약 조건은 테이블의 모든 열을 참조할 수 있습니다.

MySQL의 오래된 버전(8.0.16 이전) 같은 일부 데이터베이스는 체크 제약 조건을 실제로 지원하지 않는다는 점에 유의하세요.

```python+sql
from sqlalchemy import CheckConstraint

metadata_obj = MetaData()
mytable = Table(
    "mytable",
    metadata_obj,
    # per-column CHECK constraint
    Column("col1", Integer, CheckConstraint("col1>5")),
    Column("col2", Integer),
    Column("col3", Integer),
    # table level CHECK constraint.  'name' is optional.
    CheckConstraint("col2 > col3 + 5", name="check1"),
)

mytable.create(engine)
CREATE TABLE mytable (
    col1 INTEGER  CHECK (col1>5),
    col2 INTEGER,
    col3 INTEGER,
    CONSTRAINT check1  CHECK (col2 > col3 + 5)
)
```

## PRIMARY KEY 제약 조건

모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 기본 키 제약 조건은 [`Column.primary_key`](metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 플래그로 표시된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 바탕으로 암묵적으로 존재합니다. [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체는 이 제약 조건에 대한 명시적 접근을 제공하며, 여기에는 직접 구성하는 옵션도 포함됩니다:

```python
from sqlalchemy import PrimaryKeyConstraint

my_table = Table(
    "mytable",
    metadata_obj,
    Column("id", Integer),
    Column("version_id", Integer),
    Column("data", String(50)),
    PrimaryKeyConstraint("id", "version_id", name="mytable_pk"),
)
```

더 보기

[`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") - 자세한 API 문서.

## Declarative ORM 확장을 사용할 때 제약 조건 설정하기

[`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 테이블 메타데이터를 정의할 수 있게 하는 SQLAlchemy Core 구성 요소이며, 다른 무엇보다도 SQLAlchemy ORM이 클래스를 매핑할 대상으로 사용할 수 있습니다. [Declarative](../orm/extensions/declarative/index.md#declarative-toplevel) 확장을 사용하면, 주로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 매핑으로 이루어진 테이블의 내용이 주어졌을 때 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 자동으로 생성할 수 있습니다.

[`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 같은 테이블 수준 제약 조건 객체를 Declarative로 정의한 테이블에 적용하려면 [테이블 구성](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/table_config.html#declarative-table-args)에서 설명하는 `__table_args__` 어트리뷰트를 사용하세요.

## 제약 조건 명명 규칙 구성하기

관계형 데이터베이스는 보통 모든 제약 조건과 인덱스에 명시적인 이름을 할당합니다. `CREATE TABLE`을 사용하여 테이블을 생성하고 CHECK, UNIQUE, PRIMARY KEY 제약 조건 같은 제약 조건이 테이블 정의와 함께 인라인으로 만들어지는 일반적인 경우, 이름을 달리 지정하지 않으면 데이터베이스에는 보통 이러한 제약 조건에 이름을 자동으로 할당하는 시스템이 있습니다. `ALTER TABLE` 같은 명령을 사용하여 데이터베이스의 기존 테이블을 변경할 때는, 이 명령이 보통 새 제약 조건에 명시적인 이름을 지정해야 할 뿐 아니라 삭제하거나 수정할 기존 제약 조건의 이름도 지정할 수 있어야 합니다.

제약 조건은 [`Constraint.name`](#sqlalchemy.schema.Constraint.params.name "sqlalchemy.schema.Constraint") 매개변수를, 인덱스는 [`Index.name`](#sqlalchemy.schema.Index.params.name "sqlalchemy.schema.Index") 매개변수를 사용하여 명시적으로 이름을 지정할 수 있습니다. 그러나 제약 조건의 경우 이 매개변수는 선택 사항입니다. 또한 명시적으로 이름을 지정하지 않고 [`UniqueConstraint`](#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 객체와 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체를 생성하는 [`Column.unique`](metadata.md#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 매개변수와 [`Column.index`](metadata.md#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수를 사용하는 경우도 있습니다.

기존 테이블과 제약 조건을 변경하는 사용 사례는 [Alembic](https://alembic.sqlalchemy.org/) 같은 스키마 마이그레이션 도구로 처리할 수 있습니다. 그러나 현재 Alembic도 SQLAlchemy도 이름을 달리 지정하지 않은 제약 조건 객체의 이름을 만들지 않습니다. 그 결과 기존 제약 조건을 변경할 수 있으려면 관계형 데이터베이스가 이름을 자동 할당하는 데 사용하는 명명 시스템을 역으로 분석하거나, 모든 제약 조건에 이름이 있도록 주의해야 합니다.

모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체와 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 명시적인 이름을 할당해야 하는 것과 달리, 이벤트를 사용하여 자동화된 명명 체계를 구성할 수 있습니다. 이 방식은 코드 전체에 명시적인 이름 매개변수를 둘 필요 없이 제약 조건이 일관된 명명 체계를 갖게 되고, [`Column.unique`](metadata.md#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 매개변수와 [`Column.index`](metadata.md#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수가 만드는 제약 조건과 인덱스에도 규칙이 똑같이 적용된다는 장점이 있습니다. SQLAlchemy 0.9.2부터 이 이벤트 기반 방식이 포함되어 있으며, [`MetaData.naming_convention`](metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData") 인수를 사용하여 구성할 수 있습니다.

### MetaData 컬렉션의 명명 규칙 구성하기

[`MetaData.naming_convention`](metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")은 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 클래스나 개별 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 클래스를 키로, Python 문자열 템플릿을 값으로 받는 딕셔너리를 가리킵니다. 대체 키로 일련의 문자열 코드도 받으며, 외래 키, 기본 키, 인덱스, 체크, 고유 제약 조건에 대해 각각 `"fk"`, `"pk"`, `"ix"`, `"ck"`, `"uq"`입니다. 이 딕셔너리의 문자열 템플릿은 기존 이름이 주어지지 않은 제약 조건이나 인덱스가 이 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 연관될 때마다 사용됩니다(기존 이름을 더 꾸밀 수 있는 예외적인 경우 하나도 포함됩니다).

기본적인 경우에 적합한 명명 규칙의 예는 다음과 같습니다:

```python
convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

metadata_obj = MetaData(naming_convention=convention)
```

위의 규칙은 대상 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안의 모든 제약 조건에 이름을 설정합니다. 예를 들어 이름 없는 [`UniqueConstraint`](#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")를 생성할 때 만들어지는 이름을 관찰할 수 있습니다:

```python
>>> user_table = Table(
...     "user",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("name", String(30), nullable=False),
...     UniqueConstraint("name"),
... )
>>> list(user_table.constraints)[1].name
'uq_user_name'
```

[`Column.unique`](metadata.md#sqlalchemy.schema.Column.params.unique "sqlalchemy.schema.Column") 플래그만 사용하더라도 같은 기능이 적용됩니다:

```python
>>> user_table = Table(
...     "user",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("name", String(30), nullable=False, unique=True),
... )
>>> list(user_table.constraints)[1].name
'uq_user_name'
```

명명 규칙 방식의 주요 장점은 이름이 DDL을 내보내는 시점이 아니라 Python에서 생성하는 시점에 설정된다는 것입니다. Alembic의 `--autogenerate` 기능을 사용할 때 이것의 효과는 새 마이그레이션 스크립트가 생성될 때 명명 규칙이 명시적으로 나타난다는 것입니다:

```python
def upgrade():
    op.create_unique_constraint("uq_user_name", "user", ["name"])
```

위의 `"uq_user_name"` 문자열은 `--autogenerate`가 메타데이터에서 찾은 [`UniqueConstraint`](#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 객체에서 복사된 것입니다.

사용할 수 있는 토큰에는 `%(table_name)s`, `%(referred_table_name)s`, `%(column_0_name)s`, `%(column_0_label)s`, `%(column_0_key)s`, `%(referred_column_0_name)s`, `%(constraint_name)s`가 있으며, 각각의 여러 열 버전으로 모든 열 이름을 밑줄로 구분하거나 구분하지 않고 렌더링하는 `%(column_0N_name)s`, `%(column_0_N_name)s`, `%(referred_column_0_N_name)s` 등이 있습니다. [`MetaData.naming_convention`](metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")의 문서에 각 규칙에 관한 자세한 내용이 있습니다.

### 기본 명명 규칙

[`MetaData.naming_convention`](metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")의 기본값은 [`Column.index`](metadata.md#sqlalchemy.schema.Column.params.index "sqlalchemy.schema.Column") 매개변수를 사용하여 생성한 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 이름을 할당하는 SQLAlchemy의 오랜 동작을 처리합니다:

```python
>>> from sqlalchemy.sql.schema import DEFAULT_NAMING_CONVENTION
>>> DEFAULT_NAMING_CONVENTION
immutabledict({'ix': 'ix_%(column_0_label)s'})
```

### 긴 이름 자르기

생성된 이름, 특히 여러 열 토큰을 사용하는 이름이 대상 데이터베이스의 식별자 길이 제한(예를 들어 PostgreSQL의 제한은 63자입니다)에 비해 너무 길면, 긴 이름의 md5 해시를 바탕으로 한 4자 접미사를 사용하여 이름을 결정적으로 자릅니다. 예를 들어 아래의 명명 규칙은 사용 중인 열 이름에 대해 매우 긴 이름을 생성합니다:

```python
metadata_obj = MetaData(
    naming_convention={"uq": "uq_%(table_name)s_%(column_0_N_name)s"}
)

long_names = Table(
    "long_names",
    metadata_obj,
    Column("information_channel_code", Integer, key="a"),
    Column("billing_convention_name", Integer, key="b"),
    Column("product_identifier", Integer, key="c"),
    UniqueConstraint("a", "b", "c"),
)
```

PostgreSQL 방언에서는 63자보다 긴 이름이 다음 예와 같이 잘립니다.

```sql
CREATE TABLE long_names (
    information_channel_code INTEGER,
    billing_convention_name INTEGER,
    product_identifier INTEGER,
    CONSTRAINT uq_long_names_information_channel_code_billing_conventi_a79e
    UNIQUE (information_channel_code, billing_convention_name, product_identifier)
)
```

위의 접미사 `a79e`는 긴 이름의 md5 해시를 바탕으로 하며, 주어진 스키마에 대해 일관된 이름을 만들도록 매번 같은 값을 생성합니다.

### 명명 규칙을 위한 사용자 정의 토큰 만들기

naming_convention 딕셔너리 안에 추가 토큰과 콜러블을 지정하여 새 토큰을 추가할 수도 있습니다. 예를 들어 GUID 체계를 사용하여 외래 키 제약 조건의 이름을 지정하려면 다음과 같이 할 수 있습니다:

```python
import uuid

def fk_guid(constraint, table):
    str_tokens = (
        [
            table.name,
        ]
        + [element.parent.name for element in constraint.elements]
        + [
            token
            for element in constraint.elements
            for token in element.target_tokens
            if token is not None
        ]
    )
    guid = uuid.uuid5(uuid.NAMESPACE_OID, "_".join(str_tokens).encode("ascii"))
    return str(guid)

convention = {
    "fk_guid": fk_guid,
    "ix": "ix_%(column_0_label)s",
    "fk": "fk_%(fk_guid)s",
}
```

위에서 새 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 생성하면 다음과 같은 이름을 얻습니다:

```python
>>> metadata_obj = MetaData(naming_convention=convention)

>>> user_table = Table(
...     "user",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("version", Integer, primary_key=True),
...     Column("data", String(30)),
... )
>>> address_table = Table(
...     "address",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("user_id", Integer),
...     Column("user_version_id", Integer),
... )
>>> fk = ForeignKeyConstraint(["user_id", "user_version_id"], ["user.id", "user.version"])
>>> address_table.append_constraint(fk)
>>> fk.name
fk_c4e8ce9a-6723-5c2d-8b41-a4e0b119115a
```

더 보기

[`MetaData.naming_convention`](metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData") - 추가 사용 세부 사항과 사용할 수 있는 모든 명명 구성 요소의 목록.

[제약 조건 명명의 중요성](https://alembic.sqlalchemy.org/en/latest/naming.html) - Alembic 문서에 있음.

### CHECK 제약 조건 이름 지정하기

[`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 객체는 임의 개수의 열이 있을 수 있는 임의의 SQL 표현식에 대해 구성되며, 가공되지 않은 SQL 문자열을 사용하여 구성되는 경우도 많습니다. 따라서 [`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")에 사용하는 일반적인 규칙은 객체에 이미 이름이 있을 것으로 기대하고 다른 규칙 요소로 그 이름을 보강하는 것입니다. 전형적인 규칙은 `"ck_%(table_name)s_%(constraint_name)s"`입니다:

```python
metadata_obj = MetaData(
    naming_convention={"ck": "ck_%(table_name)s_%(constraint_name)s"}
)

Table(
    "foo",
    metadata_obj,
    Column("value", Integer),
    CheckConstraint("value > 5", name="value_gt_5"),
)
```

위 테이블은 `ck_foo_value_gt_5`라는 이름을 만듭니다.

```sql
CREATE TABLE foo (
    value INTEGER,
    CONSTRAINT ck_foo_value_gt_5 CHECK (value > 5)
)
```

[`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")는 `%(columns_0_name)s` 토큰도 지원합니다. 제약 조건의 표현식 안에서 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 요소나 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 요소를 사용하면 이 토큰을 활용할 수 있습니다. 다음과 같이 제약 조건을 테이블과 별도로 선언하거나:

```python
metadata_obj = MetaData(naming_convention={"ck": "ck_%(table_name)s_%(column_0_name)s"})

foo = Table("foo", metadata_obj, Column("value", Integer))

CheckConstraint(foo.c.value > 5)
```

또는 [`column()`](sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")을 인라인으로 사용합니다:

```python
from sqlalchemy import column

metadata_obj = MetaData(naming_convention={"ck": "ck_%(table_name)s_%(column_0_name)s"})

foo = Table(
    "foo", metadata_obj, Column("value", Integer), CheckConstraint(column("value") > 5)
)
```

둘 다 `ck_foo_value`라는 이름을 만듭니다.

```sql
CREATE TABLE foo (
    value INTEGER,
    CONSTRAINT ck_foo_value CHECK (value > 5)
)
```

“0번 열”의 이름은 주어진 표현식에서 열 객체를 검색하여 결정합니다. 표현식에 둘 이상의 열이 있으면 검색은 결정적 탐색을 사용하지만, 어떤 열이 “0번 열”로 간주될지는 표현식의 구조가 결정합니다.

### Boolean, Enum 및 다른 스키마 타입의 이름 구성하기

[`SchemaType`](type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 클래스는 타입에 딸린 CHECK 제약 조건을 생성하는 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")과 [`Enum`](type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 타입 객체를 가리킵니다. 여기서 제약 조건의 이름은 “name” 매개변수, 예를 들어 [`Boolean.name`](type_basics.md#sqlalchemy.types.Boolean.params.name "sqlalchemy.types.Boolean")을 보내어 설정하는 것이 가장 직접적입니다:

```python
Table("foo", metadata_obj, Column("flag", Boolean(name="ck_foo_flag")))
```

명명 규칙 기능도 이 타입들과 결합할 수 있습니다. 보통 `%(constraint_name)s`를 포함하는 규칙을 사용한 다음 타입에 이름을 적용합니다:

```python
metadata_obj = MetaData(
    naming_convention={"ck": "ck_%(table_name)s_%(constraint_name)s"}
)

Table("foo", metadata_obj, Column("flag", Boolean(name="flag_bool")))
```

위 테이블은 제약 조건 이름 `ck_foo_flag_bool`을 만듭니다.

```sql
CREATE TABLE foo (
    flag BOOL,
    CONSTRAINT ck_foo_flag_bool CHECK (flag IN (0, 1))
)
```

[`SchemaType`](type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 클래스는 명명 규칙이 DDL 컴파일 시점에만 결정되도록 특별한 내부 심볼을 사용합니다. PostgreSQL에는 네이티브 BOOLEAN 타입이 있으므로 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")의 CHECK 제약 조건이 필요하지 않습니다. 따라서 체크 제약 조건에 대한 명명 규칙이 있더라도 이름 없이 [`Boolean`](type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 설정해도 안전합니다. 이 규칙은 SQLite나 MySQL처럼 네이티브 BOOLEAN 타입이 없는 데이터베이스에 대해 실행하는 경우에만 CHECK 제약 조건에 참조됩니다.

CHECK 제약 조건은 `column_0_name` 토큰도 사용할 수 있습니다. 이런 제약 조건에는 열이 하나뿐이므로 [`SchemaType`](type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")과 잘 맞습니다:

```python
metadata_obj = MetaData(naming_convention={"ck": "ck_%(table_name)s_%(column_0_name)s"})

Table("foo", metadata_obj, Column("flag", Boolean()))
```

위의 스키마는 다음을 만듭니다.

```sql
CREATE TABLE foo (
    flag BOOL,
    CONSTRAINT ck_foo_flag CHECK (flag IN (0, 1))
)
```

### ORM Declarative 믹스인에서 명명 규칙 사용하기

[ORM Declarative 믹스인](../orm/declarative_mixins.md#orm-mixins-toplevel)에서 명명 규칙 기능을 사용할 때는 테이블에 매핑된 실제 서브클래스마다 개별 제약 조건 객체가 존재해야 합니다. 배경 설명과 예제는 [믹스인에서 이름 지정 규칙으로 인덱스와 제약 조건 만들기](../orm/declarative_mixins.md#orm-mixins-named-constraints) 섹션을 참고하세요.

## 제약 조건 API

| 객체 이름 | 설명 |
| --- | --- |
| [CheckConstraint](#sqlalchemy.schema.CheckConstraint) | 테이블 수준 또는 열 수준 CHECK 제약 조건입니다. |
| [ColumnCollectionConstraint](#sqlalchemy.schema.ColumnCollectionConstraint) | ColumnCollection을 프록시하는 제약 조건입니다. |
| [ColumnCollectionMixin](#sqlalchemy.schema.ColumnCollectionMixin) | [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
| [Constraint](#sqlalchemy.schema.Constraint) | 테이블 수준 SQL 제약 조건입니다. |
| [conv](#sqlalchemy.schema.conv) | 이름이 이미 명명 규칙에 의해 변환되었음을 나타내는 문자열로 표시합니다. |
| [ForeignKey](#sqlalchemy.schema.ForeignKey) | 두 열 간의 의존성을 정의합니다. |
| [ForeignKeyConstraint](#sqlalchemy.schema.ForeignKeyConstraint) | 테이블 수준 FOREIGN KEY 제약 조건입니다. |
| [ForeignKeyTarget](#sqlalchemy.schema.ForeignKeyTarget) | [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 세 개의 개별 이름 토큰으로 나타냅니다. |
| [HasConditionalDDL](#sqlalchemy.schema.HasConditionalDDL) | DDL의 조건부 렌더링을 허용하는 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드를 포함하는 클래스를 정의합니다. |
| [PrimaryKeyConstraint](#sqlalchemy.schema.PrimaryKeyConstraint) | 테이블 수준 PRIMARY KEY 제약 조건입니다. |
| [UniqueConstraint](#sqlalchemy.schema.UniqueConstraint) | 테이블 수준 UNIQUE 제약 조건입니다. |

***class* sqlalchemy.schema.Constraint**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.schema.HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL"), [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  테이블 수준 SQL 제약 조건입니다.

  [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")는 [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") [`UniqueConstraint`](#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")를 포함하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 연관될 수 있는 일련의 제약 조건 객체의 기본 클래스 역할을 합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Constraint.__init__)() | SQL 제약 조건을 생성합니다. |
  | [argument_for](#sqlalchemy.schema.Constraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [copy](#sqlalchemy.schema.Constraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.Constraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.Constraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.Constraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.Constraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.Constraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.Constraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.Constraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)__init__(*name: _ConstraintNameArgument = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *info: _InfoType | None = None*, *comment: str | None = None*, *_create_rule: Any | None = None*, *_type_bound: bool = False*, *dialect_kw: Any*) → None**
    SQL 제약 조건을 생성합니다.

    **매개변수:**
      - **name** – 선택 사항이며, 이 `Constraint`의 데이터베이스 내 이름입니다.
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - **info** – 이 객체의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **comment** –

        외래 키 제약 조건 생성 시 SQL 주석을 렌더링할 선택적 문자열입니다.

        > 버전 2.0에 추가.
      - ****dialect_kw** – 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.
      - **_create_rule** – 제약 조건도 생성하는 일부 데이터 타입이 내부적으로 사용합니다.
      - **_type_bound** – 이 제약 조건이 특정 데이터 타입과 연관되어 있음을 나타내기 위해 내부적으로 사용합니다.

  ***classmethod* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***method* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)copy(*kw: Any*) → Self**
    버전 1.4부터 폐지됨: [`Constraint.copy()`](#sqlalchemy.schema.Constraint.copy "sqlalchemy.schema.Constraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)dialect_options**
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

  ***method* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.Constraint.`](#sqlalchemy.schema.Constraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.schema.ColumnCollectionMixin**
  [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

  이 컬렉션은 이 객체가 참조하는 열을 나타냅니다.

***class* sqlalchemy.schema.ColumnCollectionConstraint**
  *상속 원본*: [`sqlalchemy.schema.ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin"), [`sqlalchemy.schema.Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")

  ColumnCollection을 프록시하는 제약 조건입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.ColumnCollectionConstraint.__init__)() |  |
  | [argument_for](#sqlalchemy.schema.ColumnCollectionConstraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [columns](#sqlalchemy.schema.ColumnCollectionConstraint.columns) | 이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [contains_column](#sqlalchemy.schema.ColumnCollectionConstraint.contains_column)() | 이 제약 조건이 주어진 열을 포함하면 True를 반환합니다. |
  | [copy](#sqlalchemy.schema.ColumnCollectionConstraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.ColumnCollectionConstraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.ColumnCollectionConstraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.ColumnCollectionConstraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.ColumnCollectionConstraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.ColumnCollectionConstraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.ColumnCollectionConstraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.ColumnCollectionConstraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)__init__(columns: _DDLColumnArgument*, *name: _ConstraintNameArgument = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *info: _InfoType | None = None*, *_autoattach: bool = True*, *_column_flag: bool = False*, *_gather_expressions: List[_DDLColumnArgument] | None = None*, *dialect_kw: Any*) → None**
    **매개변수:**
      - ***columns** – 열 이름이나 Column 객체의 시퀀스입니다.
      - **name** – 선택 사항이며, 이 제약 조건의 데이터베이스 내 이름입니다.
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - ****dialect_kw** – 방언별 인수를 포함한 다른 키워드 인수는 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 상위 클래스로 전파됩니다.

  ***classmethod* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)columns*: ReadOnlyColumnCollection[str, [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]***
    *상속 원본*: [`ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin")의 `ColumnCollectionMixin.columns` 어트리뷰트

    이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

  ***method* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)contains_column(*col: [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    이 제약 조건이 주어진 열을 포함하면 True를 반환합니다.

    이 객체에는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")인 `.columns` 어트리뷰트도 있다는 점에 유의하세요.

  ***method* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)copy(*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [ColumnCollectionConstraint](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.sql.schema.ColumnCollectionConstraint")**
    버전 1.4부터 폐지됨: [`ColumnCollectionConstraint.copy()`](#sqlalchemy.schema.ColumnCollectionConstraint.copy "sqlalchemy.schema.ColumnCollectionConstraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)dialect_options**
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

  ***method* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.ColumnCollectionConstraint.`](#sqlalchemy.schema.ColumnCollectionConstraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.schema.CheckConstraint**
  *상속 원본*: [`sqlalchemy.schema.ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")

  테이블 수준 또는 열 수준 CHECK 제약 조건입니다.

  Table이나 Column의 정의에 포함할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.CheckConstraint.__init__)() | CHECK 제약 조건을 생성합니다. |
  | [argument_for](#sqlalchemy.schema.CheckConstraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [columns](#sqlalchemy.schema.CheckConstraint.columns) | 이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [contains_column](#sqlalchemy.schema.CheckConstraint.contains_column)() | 이 제약 조건이 주어진 열을 포함하면 True를 반환합니다. |
  | [copy](#sqlalchemy.schema.CheckConstraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.CheckConstraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.CheckConstraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.CheckConstraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.CheckConstraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.CheckConstraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.CheckConstraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.CheckConstraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)__init__(*sqltext: _TextCoercedExpressionArgument[Any]*, *name: _ConstraintNameArgument = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") | None = None*, *info: _InfoType | None = None*, *_create_rule: Any | None = None*, *_autoattach: bool = True*, *_type_bound: bool = False*, *dialect_kw: Any*) → None**
    CHECK 제약 조건을 생성합니다.

    **매개변수:**
      - **sqltext** –

        제약 조건 정의를 담은 문자열로서 그대로 사용되거나, SQL 표현식 구성 요소입니다. 문자열로 주어지면 객체가 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 객체로 변환됩니다. 텍스트 문자열에 콜론 문자가 포함되어 있으면 백슬래시를 사용하여 이스케이프하세요:

        ```python
        CheckConstraint(r"foo ~ E'a(?\:b|c)d")
        ```
      - **name** – 선택 사항이며, 제약 조건의 데이터베이스 내 이름입니다.
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - **info** – 이 객체의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.

  ***classmethod* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)columns*: ReadOnlyColumnCollection[str, [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]***
    *상속 원본*: [`ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin")의 `ColumnCollectionMixin.columns` 어트리뷰트

    이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

  ***method* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)contains_column(*col: [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.contains_column()`](#sqlalchemy.schema.ColumnCollectionConstraint.contains_column "sqlalchemy.schema.ColumnCollectionConstraint.contains_column") 메서드

    이 제약 조건이 주어진 열을 포함하면 True를 반환합니다.

    이 객체에는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")인 `.columns` 어트리뷰트도 있다는 점에 유의하세요.

  ***method* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)copy(*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [CheckConstraint](#sqlalchemy.schema.CheckConstraint "sqlalchemy.sql.schema.CheckConstraint")**
    버전 1.4부터 폐지됨: [`CheckConstraint.copy()`](#sqlalchemy.schema.CheckConstraint.copy "sqlalchemy.schema.CheckConstraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)dialect_options**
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

  ***method* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.CheckConstraint.`](#sqlalchemy.schema.CheckConstraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.schema.ForeignKey**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  두 열 간의 의존성을 정의합니다.

  `ForeignKey`는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 인수로 지정합니다. 예를 들면 다음과 같습니다:

  ```python
  t = Table(
      "remote_table",
      metadata,
      Column("remote_id", ForeignKey("main_table.id")),
  )
  ```

  `ForeignKey`는 두 열 간의 의존성을 정의하는 표식 객체일 뿐이라는 점에 유의하세요. 실제 제약 조건은 모든 경우에 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체로 표현됩니다. 이 객체는 `ForeignKey`가 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연관되고, 그 열이 다시 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관될 때 자동으로 생성됩니다. 반대로 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용하면, 연관된 각 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 `ForeignKey` 표식이 자동으로 생성되며 이 표식도 제약 조건 객체와 연관됩니다.

  `ForeignKey` 객체를 사용하여 “복합” 외래 키 제약 조건, 즉 여러 부모/자식 열의 묶음 사이의 제약 조건을 정의할 수는 없다는 점에 유의하세요. 이 묶음을 정의하려면 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용해야 합니다. 연관된 `ForeignKey` 객체는 자동으로 생성됩니다.

  개별 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 연관된 `ForeignKey` 객체는 그 열의 foreign_keys 컬렉션에서 사용할 수 있습니다.

  `ForeignKey`의 대상은 스키마 이름, 테이블 이름, 열 이름이라는 세 이름으로 기술되며, [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")에서 이름 있는 튜플 [`ForeignKeyTarget`](#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")으로 사용할 수 있습니다:

  ```python
  >>> fk = ForeignKey("main_table.id")
  >>> fk.target_tokens
  ForeignKeyTarget(schema=None, table_name='main_table', column_name='id')
  ```

  점으로 구분된 문자열 대신 같은 세 이름을 두 개 또는 세 개의 토큰으로 된 튜플로 `ForeignKey`에 전달할 수 있습니다. 점으로 구분된 문자열 형식에는 이름 안의 점을 두 이름 사이의 구분자와 구별할 방법이 없으므로, 이것이 테이블 이름이나 열 이름 자체에 점이 포함된 대상의 이름을 지정하는 유일한 방법입니다:

  ```python
  ForeignKey(("my.tbl", "id"))
  ForeignKey(("my_schema", "my.tbl", "id"))
  ```

  버전 2.1에 추가: [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens"), 그리고 대상의 튜플 형식.

  대상이 이름이 아니라 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 주어진 경우 그 열은 [`ForeignKey.target_column`](#sqlalchemy.schema.ForeignKey.target_column "sqlalchemy.schema.ForeignKey.target_column")에서 사용할 수 있습니다. 이는 어떻게 지정되었든 *해석된* 대상인 [`ForeignKey.column`](#sqlalchemy.schema.ForeignKey.column "sqlalchemy.schema.ForeignKey.column")과는 구별됩니다. [`ForeignKey.target_table_key`](#sqlalchemy.schema.ForeignKey.target_table_key "sqlalchemy.schema.ForeignKey.target_table_key")는 참조되는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`MetaData.tables`](metadata.md#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables")에 등록되어 있거나 등록될 키를 제공합니다.

  외래 키 구성의 추가 예제는 [외래 키 정의하기](#metadata-foreignkeys)에 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.ForeignKey.__init__)() | 열 수준 FOREIGN KEY를 생성합니다. |
  | [argument_for](#sqlalchemy.schema.ForeignKey.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [column](#sqlalchemy.schema.ForeignKey.column) | 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하는 대상 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다. |
  | [copy](#sqlalchemy.schema.ForeignKey.copy)() |  |
  | [dialect_kwargs](#sqlalchemy.schema.ForeignKey.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.ForeignKey.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.ForeignKey.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [get_referent](#sqlalchemy.schema.ForeignKey.get_referent)() | 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")(또는 임의의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause"))에서 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다. |
  | [info](#sqlalchemy.schema.ForeignKey.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.ForeignKey.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [references](#sqlalchemy.schema.ForeignKey.references)() | 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하면 True를 반환합니다. |
  | [reflect_only_elements](#sqlalchemy.schema.ForeignKey.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |
  | [target_column](#sqlalchemy.schema.ForeignKey.target_column) | 대상이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 주어진 경우 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상 열을 반환합니다. |
  | [target_fullname](#sqlalchemy.schema.ForeignKey.target_fullname) | 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 점으로 구분된 단일 문자열로 반환합니다. 예: `"schema.tablename.columnname"`. |
  | [target_table_key](#sqlalchemy.schema.ForeignKey.target_table_key) | 대상 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`MetaData.tables`](metadata.md#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables")에 등록되어 있거나 등록될 키를 반환합니다. |
  | [target_tokens](#sqlalchemy.schema.ForeignKey.target_tokens) | 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 세 개의 개별 이름 토큰으로 반환합니다. |

  ***method* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)__init__(*column: _DDLColumnReferenceArgument*, *_constraint: [ForeignKeyConstraint](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") | None = None*, *use_alter: bool = False*, *name: _ConstraintNameArgument = None*, *onupdate: str | None = None*, *ondelete: str | None = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *link_to_name: bool = False*, *match: str | None = None*, *info: _InfoType | None = None*, *comment: str | None = None*, *_unresolvable: bool = False*, *dialect_kw: Any*)**
    열 수준 FOREIGN KEY를 생성합니다.

    [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 생성하면, 부모 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 제약 조건 컬렉션과 연관되는 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 생성됩니다.

    **매개변수:**
      - **column** –

        키 관계의 단일 대상 열입니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체이거나 문자열로 된 열 이름 `tablename.columnkey` 또는 `schema.tablename.columnkey`입니다. `link_to_name`이 `True`가 아니면 `columnkey`는 열에 할당된 `key`(기본값은 열 이름 자체)이며, `True`이면 열의 렌더링된 이름을 사용합니다.

        대상은 개별 이름 토큰의 튜플 `(table_name, column_name)` 또는 `(schema, table_name, column_name)`으로 지정할 수도 있습니다. 점으로 구분된 문자열 형식에는 이름 안의 점을 두 이름 사이의 구분자와 구별할 방법이 없으므로, 이것이 그 자체에 점이 포함된 이름을 참조할 수 있는 유일한 형식입니다:

        ```python
        ForeignKey(("my.tbl", "z"))
        ```

        버전 2.1에 추가: 튜플 형식.
      - **name** – 선택적 문자열입니다. constraint가 제공되지 않은 경우 키의 데이터베이스 내 이름입니다.
      - **onupdate** –

        선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 ON UPDATE <value>를 내보냅니다. 전형적인 값에는 CASCADE, DELETE, RESTRICT가 포함됩니다.

        더 보기

        [ON UPDATE와 ON DELETE](#on-update-on-delete)
      - **ondelete** –

        선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 ON DELETE <value>를 내보냅니다. 전형적인 값에는 CASCADE, SET NULL, RESTRICT가 포함됩니다. 일부 방언은 추가 구문을 허용할 수 있습니다.

        더 보기

        [ON UPDATE와 ON DELETE](#on-update-on-delete)
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - **link_to_name** – True이면 `column`에 주어진 문자열 이름은 로컬에서 할당된 `key`가 아니라 참조되는 열의 렌더링된 이름입니다.
      - **use_alter** –

        제약 조건을 CREATE TABLE/DROP TABLE 문과 별도로 생성하고 삭제해야 함을 나타내기 위해 기반 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 전달됩니다. 추가 설명은 [`ForeignKeyConstraint.use_alter`](#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")를 참고하세요.

        더 보기

        [`ForeignKeyConstraint.use_alter`](#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")

        [ALTER를 통한 외래 키 제약 조건 생성/삭제](#use-alter)
      - **match** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 MATCH <value>를 내보냅니다. 전형적인 값에는 SIMPLE, PARTIAL, FULL이 포함됩니다.
      - **info** – 이 객체의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **comment** –

        외래 키 제약 조건 생성 시 SQL 주석을 렌더링할 선택적 문자열입니다.

        > 버전 2.0에 추가.
      - ****dialect_kw** – 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 이 인수는 궁극적으로 대응하는 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 처리합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.

  ***classmethod* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)column**
    이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하는 대상 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다.

    설정된 대상 열이 없으면 예외가 발생합니다.

  ***method* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)copy(*, *schema: str | None = None*, *kw: Any*) → [ForeignKey](#sqlalchemy.schema.ForeignKey "sqlalchemy.sql.schema.ForeignKey")**
    버전 1.4부터 폐지됨: [`ForeignKey.copy()`](#sqlalchemy.schema.ForeignKey.copy "sqlalchemy.schema.ForeignKey.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)dialect_options**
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

  ***method* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***method* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)get_referent(*table: [FromClause](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")*) → [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any] | None**
    주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")(또는 임의의 [`FromClause`](selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause"))에서 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 반환합니다.

    이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 참조하지 않으면 None을 반환합니다.

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***method* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)references(*table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table")*) → bool**
    주어진 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가 참조하면 True를 반환합니다.

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)target_column**
    대상이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 주어진 경우 이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상 열을 반환합니다.

    대상이 대신 문자열이나 [`ForeignKeyTarget`](#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")의 이름으로 주어졌으면 `None`을 반환합니다. 이 경우 대상이 해석될 때까지 [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")만 대상을 기술합니다.

    이는 어떻게 지정되었든 *해석된* 대상이며 대상을 해석할 수 없으면 예외를 발생시키는 [`ForeignKey.column`](#sqlalchemy.schema.ForeignKey.column "sqlalchemy.schema.ForeignKey.column")과는 구별됩니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 주어진 대상이 아직 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되어 있을 필요는 없다는 점에도 유의하세요.

    버전 2.1에 추가.

    더 보기

    [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")

    [`ForeignKey.column`](#sqlalchemy.schema.ForeignKey.column "sqlalchemy.schema.ForeignKey.column")

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)target_fullname**
    이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 점으로 구분된 단일 문자열로 반환합니다. 예: `"schema.tablename.columnname"`.

    이는 보통 객체의 생성자에 처음 전달된 문자열 기반 `"tablename.colname"` 인수와 동등합니다.

    버전 2.1에서 변경: 대상 테이블 이름이나 열 이름 자체에 점이 포함되어 있으면 이 어트리뷰트는 [`InvalidRequestError`](exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 점으로 구분된 문자열은 그런 이름을 이름 사이의 구분자와 구별할 수 없기 때문입니다. 점으로 구분된 형식은 이제 레거시 편의 기능입니다. [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")가 모든 경우에 사용할 수 있는 표현이며, SQLAlchemy 자체도 이것을 사용합니다.

    더 보기

    [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)target_table_key**
    대상 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 [`MetaData.tables`](metadata.md#sqlalchemy.schema.MetaData.tables "sqlalchemy.schema.MetaData.tables")에 등록되어 있거나 등록될 키를 반환합니다.

    이는 [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")에서 파생되며 대상 테이블이 아직 존재하는지와 관계없이 사용할 수 있으므로, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 아직 생성되는 중에도 사용할 수 있습니다.

    키의 이름을 지정할 수 없는 한 가지 경우, 즉 대상이 아직 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되지 않은 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 주어진 경우에는 `None`을 반환합니다.

    버전 2.1에 추가.

    더 보기

    [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")

  ***attribute* [`sqlalchemy.schema.ForeignKey.`](#sqlalchemy.schema.ForeignKey)target_tokens**
    이 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 세 개의 개별 이름 토큰으로 반환합니다.

    반환 값은 `(schema, table_name, column_name)`으로 된 이름 있는 튜플 [`ForeignKeyTarget`](#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")입니다. 이는 SQLAlchemy 자체가 계산에 사용하는 표현입니다. [`ForeignKey.target_fullname`](#sqlalchemy.schema.ForeignKey.target_fullname "sqlalchemy.schema.ForeignKey.target_fullname")과 달리 이름 중 하나에 점이 포함된 경우를 포함하여 모든 경우에 사용할 수 있습니다:

    ```python
    >>> from sqlalchemy import Column, ForeignKey, Integer, MetaData, Table
    >>> m = MetaData()
    >>> r = Table("my.tbl", m, Column("z", Integer, primary_key=True))
    >>> t = Table("t", m, Column("a", Integer, ForeignKey(r.c.z)))
    >>> list(t.c.a.foreign_keys)[0].target_tokens
    ForeignKeyTarget(schema=None, table_name='my.tbl', column_name='z')
    ```

    토큰은 지정된 그대로의 대상을 기술하며, 대상 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 해석되었는지와 관계없이 사용할 수 있습니다. 해석된 열은 [`ForeignKey.column`](#sqlalchemy.schema.ForeignKey.column "sqlalchemy.schema.ForeignKey.column")을 참고하세요.

    버전 2.1에 추가.

    더 보기

    [`ForeignKeyTarget`](#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")

***class* sqlalchemy.schema.ForeignKeyConstraint**
  *상속 원본*: [`sqlalchemy.schema.ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")

  테이블 수준 FOREIGN KEY 제약 조건입니다.

  단일 열 또는 복합 FOREIGN KEY … REFERENCES 제약 조건을 정의합니다. 추가 옵션이 없는 단일 열 외래 키의 경우, [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 정의에 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 추가하는 것은 이름 없는 단일 열 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")와 동등한 줄임 표현입니다.

  외래 키 구성의 예제는 [외래 키 정의하기](#metadata-foreignkeys)에 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.ForeignKeyConstraint.__init__)() | 복합 키를 지원하는 FOREIGN KEY를 생성합니다. |
  | [argument_for](#sqlalchemy.schema.ForeignKeyConstraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [column_keys](#sqlalchemy.schema.ForeignKeyConstraint.column_keys) | 이 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 로컬 열을 나타내는 문자열 키의 리스트를 반환합니다. |
  | [columns](#sqlalchemy.schema.ForeignKeyConstraint.columns) | 이 제약 조건의 로컬 열을 주어진 순서대로, [`ForeignKeyConstraint.elements`](#sqlalchemy.schema.ForeignKeyConstraint.elements "sqlalchemy.schema.ForeignKeyConstraint.elements")와 나란하게 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [contains_column](#sqlalchemy.schema.ForeignKeyConstraint.contains_column)() | 이 제약 조건이 주어진 열을 포함하면 True를 반환합니다. |
  | [copy](#sqlalchemy.schema.ForeignKeyConstraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.ForeignKeyConstraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.ForeignKeyConstraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.ForeignKeyConstraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [elements](#sqlalchemy.schema.ForeignKeyConstraint.elements) | [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체의 시퀀스입니다. |
  | [get_dialect_option](#sqlalchemy.schema.ForeignKeyConstraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.ForeignKeyConstraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.ForeignKeyConstraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [referred_table](#sqlalchemy.schema.ForeignKeyConstraint.referred_table) | 이 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 참조하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.ForeignKeyConstraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)__init__(*columns: _typing_Sequence[_DDLColumnArgument]*, *refcolumns: _typing_Sequence[_DDLColumnReferenceArgument]*, *name: _ConstraintNameArgument = None*, *onupdate: str | None = None*, *ondelete: str | None = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *use_alter: bool = False*, *link_to_name: bool = False*, *match: str | None = None*, *table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") | None = None*, *info: _InfoType | None = None*, *comment: str | None = None*, *dialect_kw: Any*) → None**
    복합 키를 지원하는 FOREIGN KEY를 생성합니다.

    **매개변수:**
      - **columns** –

        로컬 열 이름의 시퀀스입니다. 이름이 지정된 열은 부모 Table에 정의되어 존재해야 합니다. `link_to_name`이 True가 아닌 한 이름은 각 열에 주어진 `key`(기본값은 이름)와 일치해야 합니다. 같은 열의 이름을 두 번 이상 지정할 수 있습니다. 예를 들어 `FOREIGN KEY (a, a) REFERENCES r (b, c)`는 참조되는 행의 `b` 값과 `c` 값이 같도록 제약합니다.

        버전 2.1에서 변경: 같은 로컬 열의 이름을 두 번 이상 지정할 수 있습니다.
      - **refcolumns** –

        외래 열 이름이나 Column 객체의 시퀀스입니다. 열은 모두 같은 Table 안에 있어야 합니다. 항목의 수는 [`ForeignKeyConstraint.columns`](#sqlalchemy.schema.ForeignKeyConstraint.params.columns "sqlalchemy.schema.ForeignKeyConstraint")의 수와 일치해야 합니다. 각 항목은 `(table_name, column_name)` 튜플 형식과 `(schema, table_name, column_name)` 튜플 형식을 포함하여 [`ForeignKey.column`](#sqlalchemy.schema.ForeignKey.params.column "sqlalchemy.schema.ForeignKey")과 같은 형식을 받습니다.

        버전 2.1에서 변경: 개별 항목은 이름 토큰의 튜플로 지정할 수 있습니다.
      - **name** – 선택 사항이며, 키의 데이터베이스 내 이름입니다.
      - **onupdate** –

        선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 ON UPDATE <value>를 내보냅니다. 전형적인 값에는 CASCADE, DELETE, RESTRICT가 포함됩니다.

        더 보기

        [ON UPDATE와 ON DELETE](#on-update-on-delete)
      - **ondelete** –

        선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 ON DELETE <value>를 내보냅니다. 전형적인 값에는 CASCADE, SET NULL, RESTRICT가 포함됩니다. 일부 방언은 추가 구문을 허용할 수 있습니다.

        더 보기

        [ON UPDATE와 ON DELETE](#on-update-on-delete)
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - **link_to_name** – True이면 `column`에 주어진 문자열 이름은 로컬에서 할당된 `key`가 아니라 참조되는 열의 렌더링된 이름입니다.
      - **use_alter** –

        True이면 CREATE TABLE 정의의 일부로 이 제약 조건의 DDL을 내보내지 않습니다. 대신 전체 테이블 컬렉션이 생성된 뒤에 내보내는 ALTER TABLE 문을 통해 제약 조건을 생성하고, 전체 테이블 컬렉션이 삭제되기 전에 ALTER TABLE 문을 통해 삭제합니다.

        [`ForeignKeyConstraint.use_alter`](#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint")의 사용은 특히 둘 이상의 테이블이 상호 의존적인 외래 키 제약 조건 관계 안에 설정된 경우를 위한 것입니다. 그러나 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드와 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드가 이 해결을 자동으로 수행하므로 보통 이 플래그는 필요하지 않습니다.

        더 보기

        [ALTER를 통한 외래 키 제약 조건 생성/삭제](#use-alter)
      - **match** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 MATCH <value>를 내보냅니다. 전형적인 값에는 SIMPLE, PARTIAL, FULL이 포함됩니다.
      - **info** – 이 객체의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - **comment** –

        외래 키 제약 조건 생성 시 SQL 주석을 렌더링할 선택적 문자열입니다.

        > 버전 2.0에 추가.
      - ****dialect_kw** – 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.

  ***classmethod* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)column_keys**
    이 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 로컬 열을 나타내는 문자열 키의 리스트를 반환합니다.

    이 리스트는 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 생성자에 보낸 원래의 문자열 인수이거나, 제약 조건이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체로 초기화되었으면 각 요소의 문자열 `.key`입니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)columns*: ReadOnlyColumnCollection[str, [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]***
    *상속 원본*: [`ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin")의 `ColumnCollectionMixin.columns` 어트리뷰트

    이 제약 조건의 로컬 열을 주어진 순서대로, [`ForeignKeyConstraint.elements`](#sqlalchemy.schema.ForeignKeyConstraint.elements "sqlalchemy.schema.ForeignKeyConstraint.elements")와 나란하게 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

    다른 제약 조건 타입의 열 컬렉션과 달리 이 컬렉션은 중복을 제거하지 않습니다. `FOREIGN KEY (a, a) REFERENCES r (b, c)`처럼 같은 열의 이름을 두 번 이상 지정하는 제약 조건은 그 열을 위치마다 한 번씩 포함합니다.

    버전 2.1에서 변경: [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")는 같은 로컬 열의 이름을 두 번 이상 지정할 수 있으며, 이 컬렉션은 반복된 항목을 유지합니다.

  ***method* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)contains_column(*col: [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.contains_column()`](#sqlalchemy.schema.ColumnCollectionConstraint.contains_column "sqlalchemy.schema.ColumnCollectionConstraint.contains_column") 메서드

    이 제약 조건이 주어진 열을 포함하면 True를 반환합니다.

    이 객체에는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")인 `.columns` 어트리뷰트도 있다는 점에 유의하세요.

  ***method* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)copy(*, *schema: str | None = None*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [ForeignKeyConstraint](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.sql.schema.ForeignKeyConstraint")**
    버전 1.4부터 폐지됨: [`ForeignKeyConstraint.copy()`](#sqlalchemy.schema.ForeignKeyConstraint.copy "sqlalchemy.schema.ForeignKeyConstraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)dialect_options**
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

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)elements*: List[[ForeignKey](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")]***
    [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체의 시퀀스입니다.

    각 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")는 참조하는 열/참조되는 열의 단일 쌍을 나타냅니다.

    이 컬렉션은 읽기 전용으로 의도되었습니다.

  ***method* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)referred_table**
    이 [`ForeignKeyConstraint`](#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 참조하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체입니다.

    이는 동적으로 계산되는 어트리뷰트이며, 제약 조건이나 부모 테이블이 참조되는 테이블을 담은 메타데이터 컬렉션과 아직 연관되지 않았으면 사용하지 못할 수 있습니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyConstraint.`](#sqlalchemy.schema.ForeignKeyConstraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.schema.ForeignKeyTarget**
  *상속 원본*: `builtins.tuple`

  [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 대상을 세 개의 개별 이름 토큰으로 나타냅니다.

  이는 [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")의 반환 값이며, 세 토큰 튜플 `(schema, table_name, column_name)` 또는 두 토큰 튜플 `(table_name, column_name)`으로 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 생성자와 [`ForeignKeyConstraint.refcolumns`](#sqlalchemy.schema.ForeignKeyConstraint.params.refcolumns "sqlalchemy.schema.ForeignKeyConstraint") 매개변수에 직접 전달할 수도 있습니다.

  토큰 형식은 모든 경우에 모호하지 않은 외래 키 대상의 유일한 표현입니다. [`ForeignKey.target_fullname`](#sqlalchemy.schema.ForeignKey.target_fullname "sqlalchemy.schema.ForeignKey.target_fullname")에서 사용할 수 있는 점으로 구분된 문자열 형식은 테이블 이름이나 열 이름 자체에 점이 포함된 대상을 나타낼 수 없습니다.

  버전 2.1에 추가.

  더 보기

  [`ForeignKey.target_tokens`](#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")

  | Member Name | 설명 |
  | --- | --- |
  | [column_name](#sqlalchemy.schema.ForeignKeyTarget.column_name) | 대상 열의 키입니다. |
  | [schema](#sqlalchemy.schema.ForeignKeyTarget.schema) | 대상의 스키마 이름이며, 기본 스키마의 경우 `None`입니다. |
  | [table_name](#sqlalchemy.schema.ForeignKeyTarget.table_name) | 대상 테이블의 이름입니다. |

  ***attribute* [`sqlalchemy.schema.ForeignKeyTarget.`](#sqlalchemy.schema.ForeignKeyTarget)column_name*: str | None***
    대상 열의 키입니다.

    테이블 이름만 주어진 [`ForeignKey`](#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 경우 이는 `None`이며, 이때는 로컬 열의 키를 사용하여 대상 열을 찾습니다.

    [`ForeignKey.link_to_name`](#sqlalchemy.schema.ForeignKey.params.link_to_name "sqlalchemy.schema.ForeignKey")이 `True`가 아닌 한 이는 대상 열의 이름이 아니라 `key`라는 점에 유의하세요.

  ***attribute* [`sqlalchemy.schema.ForeignKeyTarget.`](#sqlalchemy.schema.ForeignKeyTarget)schema*: str | None***
    대상의 스키마 이름이며, 기본 스키마의 경우 `None`입니다.

  ***attribute* [`sqlalchemy.schema.ForeignKeyTarget.`](#sqlalchemy.schema.ForeignKeyTarget)table_name*: str***
    대상 테이블의 이름입니다.

***class* sqlalchemy.schema.HasConditionalDDL**
  DDL의 조건부 렌더링을 허용하는 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드를 포함하는 클래스를 정의합니다.

  현재 제약 조건과 인덱스에 적용됩니다.

  버전 2.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [ddl_if](#sqlalchemy.schema.HasConditionalDDL.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |

  ***method* [`sqlalchemy.schema.HasConditionalDDL.`](#sqlalchemy.schema.HasConditionalDDL)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

***class* sqlalchemy.schema.PrimaryKeyConstraint**
  *상속 원본*: [`sqlalchemy.schema.ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")

  테이블 수준 PRIMARY KEY 제약 조건입니다.

  [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체는 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 자동으로 존재하며, [`Column.primary_key`](metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 플래그로 표시된 열에 대응하는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 집합이 할당됩니다:

  ```python
  >>> my_table = Table(
  ...     "mytable",
  ...     metadata,
  ...     Column("id", Integer, primary_key=True),
  ...     Column("version_id", Integer, primary_key=True),
  ...     Column("data", String(50)),
  ... )
  >>> my_table.primary_key
  PrimaryKeyConstraint(
      Column('id', Integer(), table=<mytable>,
             primary_key=True, nullable=False),
      Column('version_id', Integer(), table=<mytable>,
             primary_key=True, nullable=False)
  )
  ```

  [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 키는 [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체를 명시적으로 사용하여 지정할 수도 있습니다. 이 사용 방식에서는 제약 조건의 “이름”과 방언이 인식할 수 있는 다른 옵션도 지정할 수 있습니다:

  ```python
  my_table = Table(
      "mytable",
      metadata,
      Column("id", Integer),
      Column("version_id", Integer),
      Column("data", String(50)),
      PrimaryKeyConstraint("id", "version_id", name="mytable_pk"),
  )
  ```

  일반적으로 두 가지 열 지정 방식을 섞지 않아야 합니다. 둘 다 있는 경우 [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 있는 열이 `primary_key=True`로 표시된 열과 일치하지 않으면 경고가 표시됩니다. 이 경우 열은 엄격하게 [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 선언에서 가져오며, 달리 `primary_key=True`로 표시된 열은 무시됩니다. 이 동작은 이전 동작과의 하위 호환성을 위한 것입니다.

  [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 특정 옵션을 지정하면서도 `primary_key=True` 플래그를 사용하는 일반적인 방식을 유지하고 싶은 사용 사례에서는 비어 있는 [`PrimaryKeyConstraint`](#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")를 지정할 수 있습니다. 그러면 플래그를 바탕으로 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 키 열 컬렉션을 사용합니다:

  ```python
  my_table = Table(
      "mytable",
      metadata,
      Column("id", Integer, primary_key=True),
      Column("version_id", Integer, primary_key=True),
      Column("data", String(50)),
      PrimaryKeyConstraint(name="mytable_pk", mssql_clustered=True),
  )
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [argument_for](#sqlalchemy.schema.PrimaryKeyConstraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [columns](#sqlalchemy.schema.PrimaryKeyConstraint.columns) | 이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [contains_column](#sqlalchemy.schema.PrimaryKeyConstraint.contains_column)() | 이 제약 조건이 주어진 열을 포함하면 True를 반환합니다. |
  | [copy](#sqlalchemy.schema.PrimaryKeyConstraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.PrimaryKeyConstraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.PrimaryKeyConstraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.PrimaryKeyConstraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.PrimaryKeyConstraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.PrimaryKeyConstraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.PrimaryKeyConstraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.PrimaryKeyConstraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***classmethod* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)columns*: ReadOnlyColumnCollection[str, [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]***
    *상속 원본*: [`ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin")의 `ColumnCollectionMixin.columns` 어트리뷰트

    이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

  ***method* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)contains_column(*col: [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.contains_column()`](#sqlalchemy.schema.ColumnCollectionConstraint.contains_column "sqlalchemy.schema.ColumnCollectionConstraint.contains_column") 메서드

    이 제약 조건이 주어진 열을 포함하면 True를 반환합니다.

    이 객체에는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")인 `.columns` 어트리뷰트도 있다는 점에 유의하세요.

  ***method* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)copy(*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [ColumnCollectionConstraint](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.sql.schema.ColumnCollectionConstraint")**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.copy()`](#sqlalchemy.schema.ColumnCollectionConstraint.copy "sqlalchemy.schema.ColumnCollectionConstraint.copy") 메서드

    버전 1.4부터 폐지됨: [`ColumnCollectionConstraint.copy()`](#sqlalchemy.schema.ColumnCollectionConstraint.copy "sqlalchemy.schema.ColumnCollectionConstraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)dialect_options**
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

  ***method* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.PrimaryKeyConstraint.`](#sqlalchemy.schema.PrimaryKeyConstraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***class* sqlalchemy.schema.UniqueConstraint**
  *상속 원본*: [`sqlalchemy.schema.ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")

  테이블 수준 UNIQUE 제약 조건입니다.

  단일 열 또는 복합 UNIQUE 제약 조건을 정의합니다. 추가 옵션이 없는 단일 열 제약 조건의 경우, `Column` 정의에 `unique=True`를 추가하는 것은 이름 없는 단일 열 UniqueConstraint와 동등한 줄임 표현입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.UniqueConstraint.__init__)() |  |
  | [argument_for](#sqlalchemy.schema.UniqueConstraint.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [columns](#sqlalchemy.schema.UniqueConstraint.columns) | 이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다. |
  | [contains_column](#sqlalchemy.schema.UniqueConstraint.contains_column)() | 이 제약 조건이 주어진 열을 포함하면 True를 반환합니다. |
  | [copy](#sqlalchemy.schema.UniqueConstraint.copy)() |  |
  | [ddl_if](#sqlalchemy.schema.UniqueConstraint.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.UniqueConstraint.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.UniqueConstraint.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [get_dialect_option](#sqlalchemy.schema.UniqueConstraint.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.UniqueConstraint.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.UniqueConstraint.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.UniqueConstraint.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)__init__(columns: _DDLColumnArgument*, *name: _ConstraintNameArgument = None*, *deferrable: bool | None = None*, *initially: str | None = None*, *info: _InfoType | None = None*, *_autoattach: bool = True*, *_column_flag: bool = False*, *_gather_expressions: List[_DDLColumnArgument] | None = None*, *dialect_kw: Any*) → None**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 `sqlalchemy.schema.ColumnCollectionConstraint.__init__` 메서드

    **매개변수:**
      - ***columns** – 열 이름이나 Column 객체의 시퀀스입니다.
      - **name** – 선택 사항이며, 이 제약 조건의 데이터베이스 내 이름입니다.
      - **deferrable** – 선택적 bool입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 DEFERRABLE 또는 NOT DEFERRABLE을 내보냅니다.
      - **initially** – 선택적 문자열입니다. 설정하면 이 제약 조건의 DDL을 내보낼 때 INITIALLY <value>를 내보냅니다.
      - ****dialect_kw** – 방언별 인수를 포함한 다른 키워드 인수는 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 상위 클래스로 전파됩니다.

  ***classmethod* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)columns*: ReadOnlyColumnCollection[str, [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")[Any]]***
    *상속 원본*: [`ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin")의 `ColumnCollectionMixin.columns` 어트리뷰트

    이 제약 조건의 열 집합을 나타내는 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")입니다.

  ***method* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)contains_column(*col: [Column](metadata.md#sqlalchemy.schema.Column "sqlalchemy.sql.schema.Column")[Any]*) → bool**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.contains_column()`](#sqlalchemy.schema.ColumnCollectionConstraint.contains_column "sqlalchemy.schema.ColumnCollectionConstraint.contains_column") 메서드

    이 제약 조건이 주어진 열을 포함하면 True를 반환합니다.

    이 객체에는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 [`ColumnCollection`](sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")인 `.columns` 어트리뷰트도 있다는 점에 유의하세요.

  ***method* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)copy(*, *target_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.sql.schema.Table") | None = None*, *kw: Any*) → [ColumnCollectionConstraint](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.sql.schema.ColumnCollectionConstraint")**
    *상속 원본*: [`ColumnCollectionConstraint`](#sqlalchemy.schema.ColumnCollectionConstraint "sqlalchemy.schema.ColumnCollectionConstraint")의 [`ColumnCollectionConstraint.copy()`](#sqlalchemy.schema.ColumnCollectionConstraint.copy "sqlalchemy.schema.ColumnCollectionConstraint.copy") 메서드

    버전 1.4부터 폐지됨: [`ColumnCollectionConstraint.copy()`](#sqlalchemy.schema.ColumnCollectionConstraint.copy "sqlalchemy.schema.ColumnCollectionConstraint.copy") 메서드는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

  ***method* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)dialect_options**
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

  ***method* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.UniqueConstraint.`](#sqlalchemy.schema.UniqueConstraint)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")

***function* sqlalchemy.schema.conv(*value: str*, *quote: bool | None = None*) → Self**
  이름이 이미 명명 규칙에 의해 변환되었음을 나타내는 문자열로 표시합니다.

  이는 더 이상의 명명 규칙이 적용되지 않아야 하는 이름을 나타내는 문자열 서브클래스입니다.

  예를 들어 다음과 같이 명명 규칙을 사용하여 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")를 생성하면:

  ```python
  m = MetaData(
      naming_convention={"ck": "ck_%(table_name)s_%(constraint_name)s"}
  )
  t = Table(
      "t", m, Column("x", Integer), CheckConstraint("x > 5", name="x5")
  )
  ```

  위 제약 조건의 이름은 `"ck_t_x5"`로 렌더링됩니다. 즉 기존 이름 `x5`가 명명 규칙에서 `constraint_name` 토큰으로 사용됩니다.

  마이그레이션 스크립트에서처럼 일부 상황에서는 이미 변환된 이름으로 위의 [`CheckConstraint`](#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")를 렌더링할 수 있습니다. 이름이 이중으로 수정되지 않도록 [`conv()`](#sqlalchemy.schema.conv "sqlalchemy.schema.conv") 표식을 사용하여 새 이름을 적용합니다. 다음과 같이 이를 명시적으로 사용할 수 있습니다:

  ```python
  m = MetaData(
      naming_convention={"ck": "ck_%(table_name)s_%(constraint_name)s"}
  )
  t = Table(
      "t",
      m,
      Column("x", Integer),
      CheckConstraint("x > 5", name=conv("ck_t_x5")),
  )
  ```

  위에서 [`conv()`](#sqlalchemy.schema.conv "sqlalchemy.schema.conv") 표식은 여기의 제약 조건 이름이 최종적인 것임을 나타내며, 이름은 `"ck_t_ck_t_x5"`가 아니라 `"ck_t_x5"`로 렌더링됩니다

  더 보기

  [제약 조건 명명 규칙 구성하기](#constraint-naming-conventions)

## 인덱스

인덱스는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 인라인 `index` 키워드를 사용하여 단일 열에 대해 익명으로(자동 생성된 이름 `ix_<column label>` 사용) 생성할 수 있습니다. 이 키워드는 별도의 UNIQUE 제약 조건을 추가하는 대신 인덱스 자체에 고유성을 적용하도록 `unique`의 사용도 수정합니다. 특정 이름을 가진 인덱스나 둘 이상의 열을 포괄하는 인덱스에는 이름이 필요한 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소를 사용하세요.

아래에서는 여러 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체가 연관된 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 보입니다. “CREATE INDEX”의 DDL은 테이블의 생성 문 바로 뒤에 내보내집니다.

```python+sql
metadata_obj = MetaData()
mytable = Table(
    "mytable",
    metadata_obj,
    # an indexed column, with index "ix_mytable_col1"
    Column("col1", Integer, index=True),
    # a uniquely indexed column with index "ix_mytable_col2"
    Column("col2", Integer, index=True, unique=True),
    Column("col3", Integer),
    Column("col4", Integer),
    Column("col5", Integer),
    Column("col6", Integer),
)

# place an index on col3, col4
Index("idx_col34", mytable.c.col3, mytable.c.col4)

# place a unique index on col5, col6
Index("myindex", mytable.c.col5, mytable.c.col6, unique=True)

mytable.create(engine)
CREATE TABLE mytable (
    col1 INTEGER,
    col2 INTEGER,
    col3 INTEGER,
    col4 INTEGER,
    col5 INTEGER,
    col6 INTEGER
)
CREATE INDEX ix_mytable_col1 ON mytable (col1)
CREATE UNIQUE INDEX ix_mytable_col2 ON mytable (col2)
CREATE UNIQUE INDEX myindex ON mytable (col5, col6)
CREATE INDEX idx_col34 ON mytable (col3, col4)
```

위 예제에서 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 사용하여 대응하는 테이블의 외부에서 생성된다는 점에 유의하세요. [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")는 문자열 이름으로 열을 식별하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 안에 “인라인”으로 정의하는 것도 지원합니다:

```python
metadata_obj = MetaData()
mytable = Table(
    "mytable",
    metadata_obj,
    Column("col1", Integer),
    Column("col2", Integer),
    Column("col3", Integer),
    Column("col4", Integer),
    # place an index on col1, col2
    Index("idx_col12", "col1", "col2"),
    # place a unique index on col3, col4
    Index("idx_col34", "col3", "col4", unique=True),
)
```

[`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체는 자체 `create()` 메서드도 지원합니다.

```python+sql
i = Index("someindex", mytable.c.col5)
i.create(engine)
CREATE INDEX someindex ON mytable (col5)
```

### 함수 인덱스

[`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")는 대상 백엔드가 지원하는 SQL 표현식과 함수 표현식을 지원합니다. 내림차순 값을 사용하는 열에 대한 인덱스를 생성하려면 [`ColumnElement.desc()`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement.desc "sqlalchemy.sql.expression.ColumnElement.desc") 수정자를 사용할 수 있습니다:

```python
from sqlalchemy import Index

Index("someindex", mytable.c.somecol.desc())
```

또는 PostgreSQL처럼 함수 인덱스를 지원하는 백엔드에서는 `lower()` 함수를 사용하여 “대소문자를 구분하지 않는” 인덱스를 생성할 수 있습니다:

```python
from sqlalchemy import func, Index

Index("someindex", func.lower(mytable.c.somecol))
```

## 인덱스 API

| 객체 이름 | 설명 |
| --- | --- |
| [Index](#sqlalchemy.schema.Index) | 테이블 수준 INDEX입니다. |

***class* sqlalchemy.schema.Index**
  *상속 원본*: `sqlalchemy.sql.expression.DialectKWArgs`, [`sqlalchemy.schema.ColumnCollectionMixin`](#sqlalchemy.schema.ColumnCollectionMixin "sqlalchemy.schema.ColumnCollectionMixin"), [`sqlalchemy.schema.HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL"), [`sqlalchemy.schema.SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")

  테이블 수준 INDEX입니다.

  복합(하나 이상의 열) INDEX를 정의합니다.

  예를 들면 다음과 같습니다:

  ```python
  sometable = Table(
      "sometable",
      metadata,
      Column("name", String(50)),
      Column("address", String(100)),
  )

  Index("some_index", sometable.c.name)
  ```

  추가 옵션이 없는 단일 열 인덱스의 경우 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 추가할 때 `index=True`도 지원합니다:

  ```python
  sometable = Table(
      "sometable", metadata, Column("name", String(50), index=True)
  )
  ```

  복합 인덱스에는 여러 열을 지정할 수 있습니다:

  ```python
  Index("some_index", sometable.c.name, sometable.c.address)
  ```

  함수 인덱스도 지원되며, 보통 테이블에 바인딩된 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 함께 [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구성 요소를 사용합니다:

  ```python
  Index("some_index", func.lower(sometable.c.name))
  ```

  [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")는 인라인 선언이나 [`Table.append_constraint()`](metadata.md#sqlalchemy.schema.Table.append_constraint "sqlalchemy.schema.Table.append_constraint")를 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 수동으로 연관시킬 수도 있습니다. 이 방식을 사용할 때는 인덱싱되는 열의 이름을 문자열로 지정할 수 있습니다:

  ```python
  Table(
      "sometable",
      metadata,
      Column("name", String(50)),
      Column("address", String(100)),
      Index("some_index", "name", "address"),
  )
  ```

  이 형식에서 함수 기반 또는 표현식 기반 인덱스를 지원하려면 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용할 수 있습니다:

  ```python
  from sqlalchemy import text

  Table(
      "sometable",
      metadata,
      Column("name", String(50)),
      Column("address", String(100)),
      Index("some_index", text("lower(name)")),
  )
  ```

  더 보기

  [인덱스](#schema-indexes) - [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 관한 일반 정보.

  [PostgreSQL 전용 인덱스 옵션](../dialects/postgresql.md#postgresql-indexes) - [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에 사용할 수 있는 PostgreSQL 전용 옵션.

  [MySQL / MariaDB 전용 인덱스 옵션](../dialects/mysql.md#mysql-indexes) - [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에 사용할 수 있는 MySQL 전용 옵션.

  [클러스터형 인덱스 지원](../dialects/mssql.md#mssql-indexes) - [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에 사용할 수 있는 MSSQL 전용 옵션.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.schema.Index.__init__)() | 인덱스 객체를 생성합니다. |
  | [argument_for](#sqlalchemy.schema.Index.argument_for)() | 이 클래스에 새로운 종류의 방언별 키워드 인수를 추가합니다. |
  | [create](#sqlalchemy.schema.Index.create)() | 주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 연결에 사용하여 이 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대한 `CREATE` 문을 내보냅니다. |
  | [ddl_if](#sqlalchemy.schema.Index.ddl_if)() | 이 스키마 항목에 조건부 DDL 규칙을 적용합니다. |
  | [dialect_kwargs](#sqlalchemy.schema.Index.dialect_kwargs) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [dialect_options](#sqlalchemy.schema.Index.dialect_options) | 이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다. |
  | [drop](#sqlalchemy.schema.Index.drop)() | 주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대한 `DROP` 문을 내보냅니다. |
  | [get_dialect_option](#sqlalchemy.schema.Index.get_dialect_option)() | 방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다. |
  | [info](#sqlalchemy.schema.Index.info) | 객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다. |
  | [kwargs](#sqlalchemy.schema.Index.kwargs) | [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다. |
  | [reflect_only_elements](#sqlalchemy.schema.Index.reflect_only_elements) | 리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다. |

  ***method* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)__init__(*name: str | None*, expressions: _DDLColumnArgument*, *unique: bool = False*, *quote: bool | None = None*, *info: _InfoType | None = None*, *_table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") | None = None*, *_column_flag: bool = False*, *dialect_kw: Any*) → None**
    인덱스 객체를 생성합니다.

    **매개변수:**
      - **name** – 인덱스의 이름
      - ***expressions** – 인덱스에 포함할 열 표현식입니다. 표현식은 보통 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 인스턴스이지만, 궁극적으로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조하는 임의의 SQL 표현식일 수도 있습니다.
      - **unique=False** – 키워드 전용 인수입니다. True이면 고유 인덱스를 생성합니다.
      - **quote=None** – 키워드 전용 인수입니다. 인덱스 이름에 따옴표를 적용할지 여부입니다. [`Column.quote`](metadata.md#sqlalchemy.schema.Column.params.quote "sqlalchemy.schema.Column")와 같은 방식으로 작동합니다.
      - **info=None** – 이 객체의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
      - ****dialect_kw** – 위에 언급되지 않은 추가 키워드 인수는 방언별 인수이며 `<dialectname>_<argname>` 형식으로 전달합니다. 문서화된 인수에 관한 자세한 내용은 [방언](../dialects/index.md#dialect-toplevel)에 있는 개별 방언의 문서를 참고하세요.

  ***classmethod* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)argument_for(*dialect_name: str*, *argument_name: str*, *default: Any*) → None**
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

  ***method* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)create(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.NONE: 0>*) → None**
    주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 연결에 사용하여 이 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대한 `CREATE` 문을 내보냅니다.

    더 보기

    [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all").

  ***method* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)ddl_if(*dialect: str | None = None*, *callable_: DDLIfCallable | None = None*, *state: Any | None = None*) → Self**
    *상속 원본*: [`HasConditionalDDL`](#sqlalchemy.schema.HasConditionalDDL "sqlalchemy.schema.HasConditionalDDL")의 [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if") 메서드

    이 스키마 항목에 조건부 DDL 규칙을 적용합니다.

    이 규칙은 [`ExecutableDDLElement.execute_if()`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if "sqlalchemy.schema.ExecutableDDLElement.execute_if") 콜러블과 비슷한 방식으로 작동하지만, [`CreateTable`](ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 같은 구성 요소의 DDL 컴파일 단계 안에서도 조건을 확인할 수 있다는 기능이 추가되어 있습니다. [`HasConditionalDDL.ddl_if()`](#sqlalchemy.schema.HasConditionalDDL.ddl_if "sqlalchemy.schema.HasConditionalDDL.ddl_if")는 현재 모든 [`Constraint`](#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 구성 요소와 함께 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소에도 적용됩니다.

    **매개변수:**
      - **dialect** – 방언의 문자열 이름, 또는 여러 방언 타입을 나타내는 문자열 이름의 튜플입니다.
      - **callable_** – [`ExecutableDDLElement.execute_if.callable_`](ddl.md#sqlalchemy.schema.ExecutableDDLElement.execute_if.params.callable_ "sqlalchemy.schema.ExecutableDDLElement.execute_if")에서 설명한 것과 같은 형식을 사용하여 생성된 콜러블입니다.
      - **state** – 있는 경우 콜러블에 전달될 임의의 객체입니다.

    버전 2.0에 추가.

    더 보기

    [제약 조건과 인덱스의 DDL 생성 제어하기](ddl.md#schema-ddl-ddl-if) - 배경 설명과 사용 예

  ***attribute* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)dialect_kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.dialect_kwargs` 어트리뷰트

    이 구성 요소에 방언별 옵션으로 지정된 키워드 인수의 컬렉션입니다.

    여기에 있는 인수는 원래의 `<dialect>_<kwarg>` 형식입니다. 실제로 전달된 인수만 포함됩니다. 이와 달리 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") 컬렉션은 기본값을 포함하여 이 방언이 알고 있는 모든 옵션을 담습니다.

    이 컬렉션은 쓰기도 가능합니다. `<dialect>_<kwarg>` 형식의 키를 받으며, 값은 옵션 목록에 조합됩니다.

    더 보기

    [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options") - 중첩 딕셔너리 형식

  ***attribute* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)dialect_options**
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

  ***method* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)drop(*bind: _CreateDropBind*, *checkfirst: Union[bool*, *CheckFirst] = <CheckFirst.NONE: 0>*) → None**
    주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 연결에 사용하여 이 [`Index`](#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 대한 `DROP` 문을 내보냅니다.

    더 보기

    [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all").

  ***method* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)get_dialect_option(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *argument_name: str*, *, *else_: Any = None*, *deprecated_fallback: str | None = None*) → Any**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.get_dialect_option()` 메서드

    방언별 옵션의 값을 반환하거나, 이 방언이 주어진 인수를 등록하지 않으면 *else_*를 반환합니다.

    이는 `construct_arguments`에 부모 방언과 같은 키 집합이 포함되지 않은 서드파티 방언이 상속할 수 있는 DDL 컴파일러에 유용합니다.

    **매개변수:**
      - **dialect** – 옵션을 가져올 방언입니다.
      - **argument_name** – 가져올 인수의 이름입니다.
      - **else_** – 인수가 없을 때 반환할 값입니다.
      - **deprecated_fallback** – 현재 방언에 인수가 없을 때 대체로 사용할 선택적 방언 이름입니다. 대체 방언에는 인수가 있지만 현재 방언에는 없으면 사용 중단 경고가 표시됩니다.

  ***attribute* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)info**
    *상속 원본*: [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")의 [`SchemaItem.info`](metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 어트리뷰트

    객체와 연관된 정보 딕셔너리로, 사용자 정의 데이터를 이 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관시킬 수 있게 합니다.

    이 딕셔너리는 처음 접근할 때 자동으로 생성됩니다. [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 일부 객체의 생성자에서 지정할 수도 있습니다.

  ***attribute* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)kwargs**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.kwargs` 어트리뷰트

    [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")의 동의어입니다.

  ***attribute* [`sqlalchemy.schema.Index.`](#sqlalchemy.schema.Index)reflect_only_elements**
    *상속 원본*: `DialectKWArgs`의 `DialectKWArgs.reflect_only_elements` 어트리뷰트

    리플렉션이 보고한 방언별 데이터베이스 상태의 읽기 전용 컬렉션으로, DDL 옵션과는 별개입니다.

    [`DefaultDialect.construct_arguments`](internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 기본값이 [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")인 인수의 값을 담습니다. [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")처럼 `<dialect_name>`과 `<argument_name>`을 키로 하는 2단계 중첩 컬렉션입니다. 값이 없는 방언 이름은 빈 매핑을 반환합니다. 예를 들면 다음과 같습니다:

    ```python
    invalid = my_index.reflect_only_elements["postgresql"].get("invalid")
    ```

    이 값들은 [`DialectKWArgs.dialect_options`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_options "sqlalchemy.sql.base.DialectKWArgs.dialect_options")나 [`DialectKWArgs.dialect_kwargs`](foundation.md#sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs "sqlalchemy.sql.base.DialectKWArgs.dialect_kwargs")에 포함되지 않으며 DDL 컴파일에 전혀 참여하지 않습니다. [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 만드는 것과 같은 객체의 사본에는 함께 옮겨집니다.

    버전 2.1에 추가.

    더 보기

    [`DialectKWArgConst.REFLECTED_ONLY`](foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")
