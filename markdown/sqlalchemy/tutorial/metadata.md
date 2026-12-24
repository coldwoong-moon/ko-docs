<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/metadata.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md) | 다음: [데이터로 작업하기](data.md)

# 데이터베이스 메타데이터로 작업하기

엔진과 SQL 실행을 익혔으니 이제 연금술을 시작할 준비가 되었습니다. SQLAlchemy Core와 ORM 모두의 중심 요소는 SQL 쿼리를 유연하고 조합 가능하게 구성할 수 있는 SQL 표현식 언어입니다. 이러한 쿼리의 토대는 테이블과 열 같은 데이터베이스 개념을 나타내는 Python 객체입니다. 이 객체들을 통틀어 [database metadata](../glossary.md#term-database-metadata)라고 합니다.

SQLAlchemy에서 데이터베이스 메타데이터의 가장 일반적인 기초 객체는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")입니다. 아래 섹션에서는 이러한 객체를 Core 지향 방식과 ORM 지향 방식 양쪽에서 어떻게 사용하는지 보여 줍니다.

**ORM 독자 여러분, 계속 읽어 주세요!**

다른 섹션과 마찬가지로 Core 사용자는 ORM 섹션을 건너뛸 수 있지만, ORM 사용자는 양쪽 관점에서 이 객체에 익숙해지는 것이 가장 좋습니다. 여기서 설명하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 ORM을 사용할 때 더 간접적인(그리고 Python 타입이 완전히 지정된) 방식으로 선언되지만, ORM 구성 안에는 여전히 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 있습니다.

## Table 객체로 MetaData 설정하기

관계형 데이터베이스로 작업할 때, 쿼리 대상이 되는 데이터베이스의 기본 데이터 보관 구조를 **테이블**이라고 합니다. SQLAlchemy에서 데이터베이스 “테이블”은 결국 비슷한 이름의 Python 객체인 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")로 나타냅니다.

SQLAlchemy 표현식 언어를 사용하려면 작업하려는 모든 데이터베이스 테이블을 나타내는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 구성해야 합니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 프로그래밍 방식으로 구성하며, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자를 직접 사용하거나 ORM 매핑 클래스를 사용해 간접적으로 구성합니다(나중에 [ORM 선언적 형식으로 테이블 메타데이터 정의하기](#tutorial-orm-table-metadata)에서 설명합니다). 기존 데이터베이스에서 테이블 정보의 일부 또는 전부를 불러오는 방법도 있으며, 이를 [reflection](../glossary.md#term-reflection)이라고 합니다.

어떤 방식을 사용하든 항상 테이블을 넣어 둘 컬렉션인 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에서 시작합니다. 이 객체는 본질적으로 일련의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 문자열 이름을 키로 하여 저장하는 Python 딕셔너리를 감싼 [facade](../glossary.md#term-facade)입니다. ORM은 이 컬렉션을 어디서 얻을지에 대한 몇 가지 옵션을 제공하지만, 언제든지 직접 만들 수도 있으며 그 모습은 다음과 같습니다:

```python
>>> from sqlalchemy import MetaData
>>> metadata_obj = MetaData()
```

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 있으면 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 선언할 수 있습니다. 이 튜토리얼은 고전적인 SQLAlchemy 튜토리얼 모델로 시작합니다. 이 모델에는 예를 들어 웹사이트의 사용자를 저장하는 `user_account`라는 테이블과, `user_account` 테이블의 행에 연관된 이메일 주소를 저장하는 관련 테이블 `address`가 있습니다. ORM 선언적 모델을 전혀 사용하지 않을 때는 각 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 직접 구성하며, 보통 각각을 변수에 할당하여 애플리케이션 코드에서 그 변수로 테이블을 참조합니다:

```python
>>> from sqlalchemy import Table, Column, Integer, String
>>> user_table = Table(
...     "user_account",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("name", String(30)),
...     Column("fullname", String),
... )
```

위의 예에서 데이터베이스의 `user_account` 테이블을 참조하는 코드를 작성하려면 Python 변수 `user_table`을 사용해 참조합니다.

프로그램에서 `MetaData` 객체는 언제 만드나요?

애플리케이션 전체에서 하나의 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 사용하는 것이 가장 일반적이며, 애플리케이션의 한 곳에 모듈 수준 변수로 나타냅니다. 보통 “models”나 “dbschema” 같은 유형의 패키지에 둡니다. 또한 ORM 중심의 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")나 [선언적 기반](#tutorial-orm-declarative-base) 클래스를 통해 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 접근하는 경우도 매우 흔하며, 이렇게 하면 ORM으로 선언한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 Core로 선언한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 같은 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 공유합니다.

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 여러 개 둘 수도 있습니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 다른 컬렉션에 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 제한 없이 참조할 수 있습니다. 그러나 서로 관련된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 그룹은, 선언하는 관점에서나 DDL(즉 CREATE와 DROP) 문을 올바른 순서로 내보내는 관점에서나, 실제로는 하나의 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안에 설정하는 것이 훨씬 간단합니다.

### `Table`의 구성 요소

Python으로 작성한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소는 SQL CREATE TABLE 문과 닮았습니다. 테이블 이름으로 시작해 각 열을 나열하며, 각 열에는 이름과 데이터 타입이 있습니다. 위에서 사용한 객체는 다음과 같습니다.

- [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") - 데이터베이스 테이블을 나타내며 자기 자신을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 할당합니다.
- [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") - 데이터베이스 테이블의 열을 나타내며 자기 자신을 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 할당합니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 보통 문자열 이름과 타입 객체를 포함합니다. 부모 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 기준으로 한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 컬렉션에는 보통 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c")에 있는 연관 배열을 통해 접근합니다:

  ```python
  >>> user_table.c.name
  Column('name', String(length=30), table=<user_account>)

  >>> user_table.c.keys()
  ['id', 'name', 'fullname']
  ```
- [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") - 이 클래스들은 SQL 데이터 타입을 나타내며, 반드시 인스턴스로 만들지 않아도 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 전달할 수 있습니다. 위에서는 “name” 열에 길이 “30”을 지정하려고 `String(30)`으로 인스턴스를 만들었습니다. 그러나 “id”와 “fullname”에는 길이를 지정하지 않았으므로 클래스 자체를 보낼 수 있습니다.

더 보기

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 레퍼런스 및 API 문서는 [MetaData로 데이터베이스 기술하기](../core/metadata.md#metadata-toplevel)에 있습니다. 데이터 타입의 레퍼런스 문서는 [SQL 데이터 타입 객체](../core/types.md#types-toplevel)에 있습니다.

다음 섹션에서는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 기능 중 하나인, 특정 데이터베이스 연결에 [DDL](../glossary.md#term-DDL)을 생성하는 기능을 살펴봅니다. 그러나 먼저 두 번째 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 선언하겠습니다.

### 간단한 제약 조건 선언하기

예제 `user_table`의 첫 번째 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Column.primary_key`](../core/metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 매개변수가 있습니다. 이는 이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 이 테이블의 기본 키에 속해야 함을 나타내는 단축 기법입니다. 기본 키 자체는 보통 암시적으로 선언되며 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 구성 요소로 나타냅니다. 이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 [`Table.primary_key`](../core/metadata.md#sqlalchemy.schema.Table.primary_key "sqlalchemy.schema.Table.primary_key") 어트리뷰트에서 볼 수 있습니다:

```python
>>> user_table.primary_key
PrimaryKeyConstraint(Column('id', Integer(), table=<user_account>, primary_key=True, nullable=False))
```

명시적으로 선언하는 가장 일반적인 제약 조건은 데이터베이스의 [foreign key constraint](../glossary.md#term-foreign-key-constraint)에 해당하는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체입니다. 서로 관련된 테이블을 선언할 때 SQLAlchemy는 이러한 외래 키 제약 조건 선언을 데이터베이스로 보내는 CREATE 문에 포함하는 데 쓸 뿐 아니라 SQL 표현식을 구성하는 데도 활용합니다.

대상 테이블의 단일 열만 관련된 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")는 보통 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 통한 열 수준의 단축 표기법으로 선언합니다. 아래에서는 `user` 테이블을 참조하는 외래 키 제약 조건을 가진 두 번째 테이블 `address`를 선언합니다:

```python
>>> from sqlalchemy import ForeignKey
>>> address_table = Table(
...     "address",
...     metadata_obj,
...     Column("id", Integer, primary_key=True),
...     Column("user_id", ForeignKey("user_account.id"), nullable=False),
...     Column("email_address", String, nullable=False),
... )
```

위의 테이블에는 세 번째 종류의 제약 조건인 SQL의 “NOT NULL” 제약 조건도 있으며, 위에서 [`Column.nullable`](../core/metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column") 매개변수로 지정했습니다.

팁

[`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 정의 안에서 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 사용할 때는 그 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 데이터 타입을 생략할 수 있습니다. 데이터 타입은 관련 열의 데이터 타입에서 자동으로 추론되며, 위의 예에서는 `user_account.id` 열의 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 데이터 타입입니다.

### 더 나은 타입 지정을 위해 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 사용하기

SQLAlchemy [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 타입 검사기 및 IDE와 더 잘 통합되도록 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")를 사용해 정의할 수도 있습니다. 위에서 정의한 테이블은 다음과 같이 선언할 수 있습니다:

```python
>>> from sqlalchemy import Named, TypedColumns, Table
>>> other_meta = MetaData()
>>> class user_cols(TypedColumns):
...     id: Named[int] = Column(primary_key=True)
...     name: Named[str | None] = Column(String(30))
...     fullname: Named[str | None]

>>> typed_user_table = Table("user_account", other_meta, user_cols)

>>> class address_cols(TypedColumns):
...     id: Named[int] = Column(primary_key=True)
...     user_id: Named[int] = Column(ForeignKey("user_account.id"))
...     email_address: Named[str]
...     __row_pos__: tuple[int, int, str]

>>> typed_address_table = Table("address", other_meta, address_cols)
```

정적 타입 검사기가 [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 컬렉션에 어떤 열이 있는지 이해할 수 있도록, [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns")의 서브클래스를 만들어 열을 정의합니다. 기능 면에서 메타데이터 객체를 정의하는 두 방법은 동등합니다. 선택적인 `__row_pos__` 애너테이션은 개별 열을 지정하지 않고 테이블 전체에서 선택할 때 적용할 타입을 올바르게 제안할 수 있도록 타입 검사기를 돕습니다.

다음 섹션에서는 `user_account` 테이블과 `address` 테이블의 완성된 DDL을 내보내어 최종 결과를 확인합니다.

### 데이터베이스에 DDL 내보내기

지금까지 데이터베이스의 두 테이블을 나타내는 객체 구조를 만들었습니다. 루트인 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에서 시작해 두 개의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로 이어지며, 각 테이블 객체는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 및 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체의 컬렉션을 담고 있습니다. 이 객체 구조는 앞으로 Core와 ORM으로 수행하는 대부분의 작업에서 중심이 됩니다.

이 구조로 할 수 있는 첫 번째 유용한 일은 CREATE TABLE 문, 즉 [DDL](../glossary.md#term-DDL)을 SQLite 데이터베이스로 내보내어 데이터를 삽입하고 쿼리할 수 있게 하는 것입니다. 필요한 도구는 이미 모두 있습니다. [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 메서드를 호출하면서 대상 데이터베이스를 가리키는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 전달하면 됩니다.

```pycon+sql
>>> metadata_obj.create_all(engine)
BEGIN (implicit)
PRAGMA main.table_...info("user_account")
...
PRAGMA main.table_...info("address")
...
CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR(30),
    fullname VARCHAR,
    PRIMARY KEY (id)
)
...
CREATE TABLE address (
    id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    email_address VARCHAR NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(user_id) REFERENCES user_account (id)
)
...
COMMIT
```

위의 DDL 생성 과정에는 CREATE를 내보내기 전에 각 테이블이 있는지 검사하는 SQLite 전용 PRAGMA 문이 포함되어 있습니다. 트랜잭션 DDL을 지원하기 위해 전체 단계가 BEGIN/COMMIT 쌍 안에 들어 있기도 합니다.

생성 과정은 CREATE 문을 올바른 순서로 내보내는 일도 처리합니다. 위에서 FOREIGN KEY 제약 조건은 `user` 테이블의 존재에 의존하므로 `address` 테이블이 두 번째로 생성됩니다. 더 복잡한 의존성 상황에서는 테이블을 만든 후 ALTER를 사용해 FOREIGN KEY 제약 조건을 적용할 수도 있습니다.

[`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에는 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 메서드도 있습니다. 이 메서드는 CREATE를 내보내는 순서의 역순으로 DROP 문을 내보내어 스키마 요소를 삭제합니다.

일반적으로는 마이그레이션 도구가 적합합니다

전반적으로 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 CREATE / DROP 기능은 테스트 스위트, 작거나 새로운 애플리케이션, 수명이 짧은 데이터베이스를 사용하는 애플리케이션에 유용합니다. 그러나 애플리케이션 데이터베이스 스키마를 장기적으로 관리하려면 SQLAlchemy를 기반으로 하는 [Alembic](https://alembic.sqlalchemy.org) 같은 스키마 관리 도구가 더 나은 선택일 가능성이 높습니다. 이런 도구는 애플리케이션의 설계가 바뀜에 따라 고정된 데이터베이스 스키마를 시간이 지나면서 점진적으로 변경하는 과정을 관리하고 조율할 수 있기 때문입니다.

## ORM 선언적 형식으로 테이블 메타데이터 정의하기

Table 객체를 만드는 또 다른 방법?

앞의 예에서는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 직접 사용하는 방법을 보여 주었습니다. 이 객체는 SQLAlchemy가 SQL 표현식을 구성할 때 궁극적으로 데이터베이스 테이블을 참조하는 방식의 바탕입니다. 앞에서 언급했듯이 SQLAlchemy ORM은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 선언 과정을 감싸는 파사드를 제공하며, 이를 **선언적 테이블(Declarative Table)**이라고 합니다. 선언적 테이블 과정은 앞 섹션에서와 같이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 만든다는 같은 목표를 달성하면서, 그 과정에서 [ORM mapped class](../glossary.md#term-ORM-mapped-class) 또는 간단히 “매핑된 클래스”라는 것도 함께 제공합니다. 매핑된 클래스는 ORM을 사용할 때 SQL의 가장 일반적인 기초 단위이며, 최신 SQLAlchemy에서는 Core 중심으로 사용할 때도 매우 효과적으로 쓸 수 있습니다.

선언적 테이블을 사용할 때의 장점은 다음과 같습니다.

- 열 정의를 설정하는 더 간결하고 Python다운 방식입니다. 데이터베이스에서 사용할 SQL 타입을 Python 타입으로 나타낼 수 있습니다.
- 만들어진 매핑된 클래스로 SQL 표현식을 구성할 수 있으며, 많은 경우 Mypy와 같은 정적 분석 도구나 IDE 타입 검사기가 인식하는 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 정보가 유지됩니다.
- 테이블 메타데이터와 영속화/객체 로드 작업에 사용하는 ORM 매핑된 클래스를 한 번에 선언할 수 있습니다.

이 섹션에서는 앞 섹션과 같은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 선언적 테이블로 구성하는 방법을 보여 줍니다.

ORM을 사용할 때 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 선언하는 과정은 보통 [mapped](../glossary.md#term-mapped) 클래스를 선언하는 과정과 결합됩니다. 매핑된 클래스는 만들고자 하는 임의의 Python 클래스이며, 데이터베이스 테이블의 열에 연결되는 어트리뷰트를 갖게 됩니다. 이를 구현하는 방식은 여러 가지가 있지만, 가장 일반적인 방식은 [선언적(declarative)](../orm/declarative_config.md#orm-declarative-mapper-config-toplevel) 방식이라고 하며, 사용자 정의 클래스와 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 한 번에 선언할 수 있게 해 줍니다.

### 선언적 기반 만들기

ORM을 사용할 때도 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션은 여전히 존재하지만, 그 자체가 흔히 **선언적 기반(Declarative Base)**이라고 하는 ORM 전용 구성 요소와 연관됩니다. 새로운 선언적 기반을 얻는 가장 간편한 방법은 SQLAlchemy [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스의 서브클래스를 새로 만드는 것입니다:

```python
>>> from sqlalchemy.orm import DeclarativeBase
>>> class Base(DeclarativeBase):
...     pass
```

위에서 `Base` 클래스가 선언적 기반입니다. 적절한 클래스 수준 지시어와 함께 `Base`의 서브클래스인 새 클래스를 만들면, 각 클래스는 클래스 생성 시점에 새로운 **ORM 매핑된 클래스**로 확립됩니다. 각 클래스는 보통(항상 그런 것은 아니지만) 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 가리킵니다.

선언적 기반은 외부에서 제공하지 않았다면 자동으로 생성되는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다. 이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에는 클래스 수준 어트리뷰트 [`DeclarativeBase.metadata`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.metadata "sqlalchemy.orm.DeclarativeBase.metadata")를 통해 접근할 수 있습니다. 새로운 매핑된 클래스를 만들면 각 클래스는 이 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 참조합니다:

```python
>>> Base.metadata
MetaData()
```

선언적 기반은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")라는 컬렉션도 참조합니다. 이는 SQLAlchemy ORM에서 “매퍼 구성”의 중심 단위입니다. 직접 접근하는 일은 드물지만, ORM 매핑된 클래스의 집합이 이 레지스트리를 통해 서로 조율하므로 이 객체는 매퍼 구성 과정의 핵심입니다. [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 마찬가지로 선언적 기반은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")도 만들어 주며(역시 직접 만든 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 전달하는 옵션도 있습니다), 클래스 변수 [`DeclarativeBase.registry`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.registry "sqlalchemy.orm.DeclarativeBase.registry")를 통해 접근할 수 있습니다:

```python
>>> Base.registry
<sqlalchemy.orm.decl_api.registry object at 0x...>
```

`registry`로 매핑하는 다른 방법

[`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")는 클래스를 매핑하는 유일한 방법이 아니라 가장 일반적인 방법일 뿐입니다. [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")는 데코레이터 지향 방식과 명령형 방식의 클래스 매핑을 비롯한 다른 매퍼 구성 패턴도 제공합니다. 매핑하면서 Python 데이터클래스를 만드는 기능도 완전히 지원합니다. 레퍼런스 문서 [ORM 매핑된 클래스 구성](../orm/mapper_config.md#mapper-config-toplevel)에 모든 내용이 있습니다.

### 매핑된 클래스 선언하기

`Base` 클래스를 만들었으니 이제 `user_account` 테이블과 `address` 테이블에 대한 ORM 매핑된 클래스를 새 클래스 `User`와 `Address`로 정의할 수 있습니다. 아래에서는 가장 현대적인 형태의 선언적 방식을 보여 줍니다. 이 방식은 어트리뷰트를 특정 타입으로 매핑해야 함을 나타내는 특수 타입 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하는 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 애너테이션을 바탕으로 합니다:

```python
>>> from typing import List
>>> from typing import Optional
>>> from sqlalchemy.orm import Mapped
>>> from sqlalchemy.orm import mapped_column
>>> from sqlalchemy.orm import relationship

>>> class User(Base):
...     __tablename__ = "user_account"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     name: Mapped[str] = mapped_column(String(30))
...     fullname: Mapped[Optional[str]]
...
...     addresses: Mapped[List["Address"]] = relationship(back_populates="user")
...
...     def __repr__(self) -> str:
...         return f"User(id={self.id!r}, name={self.name!r}, fullname={self.fullname!r})"

>>> class Address(Base):
...     __tablename__ = "address"
...
...     id: Mapped[int] = mapped_column(primary_key=True)
...     email_address: Mapped[str]
...     user_id = mapped_column(ForeignKey("user_account.id"))
...
...     user: Mapped[User] = relationship(back_populates="addresses")
...
...     def __repr__(self) -> str:
...         return f"Address(id={self.id!r}, email_address={self.email_address!r})"
```

위의 두 클래스 `User`와 `Address`는 이제 **ORM 매핑된 클래스**라고 하며, 나중에 설명할 ORM 영속화 및 쿼리 작업에서 사용할 수 있습니다. 이러한 클래스에 관한 세부 사항은 다음과 같습니다.

- 각 클래스는 선언적 매핑 과정에서 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 참조합니다. 이 테이블의 이름은 [`DeclarativeBase.__tablename__`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.__tablename__ "sqlalchemy.orm.DeclarativeBase.__tablename__") 어트리뷰트에 문자열을 할당하여 지정합니다. 클래스가 만들어지면 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 [`DeclarativeBase.__table__`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__") 어트리뷰트에서 사용할 수 있습니다.
- 앞에서 언급했듯이 이 형식은 [선언적 테이블 구성](../orm/declarative_tables.md#orm-declarative-table-configuration)이라고 합니다. 여러 대안 선언 방식 중 하나는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 직접 만들어 [`DeclarativeBase.__table__`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.__table__ "sqlalchemy.orm.DeclarativeBase.__table__")에 직접 **할당**하는 것입니다. 이 방식은 [명령형 테이블을 사용하는 선언적 방식](../orm/declarative_tables.md#orm-imperative-table-configuration)이라고 합니다.
- [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 열을 나타내려면 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 기반의 타입 애너테이션과 함께 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용합니다. 이 객체는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 구성하는 데 적용되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 생성합니다.
- 데이터 타입이 단순하고 다른 옵션이 없는 열은 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 애너테이션만으로 나타낼 수 있으며, `int`와 `str` 같은 간단한 Python 타입이 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")와 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")을 의미합니다. 선언적 매핑 과정에서 Python 타입을 해석하는 방식은 매우 자유롭게 사용자 정의할 수 있습니다. 배경 설명은 [ORM 애너테이션 선언적 방식 - 전체 안내](../orm/declarative_tables.md#orm-declarative-mapped-column)과 [타입 맵 사용자 정의하기](../orm/declarative_tables.md#orm-declarative-mapped-column-type-map) 섹션을 참고하세요.
- 열은 `Optional[<typ>]` 타입 애너테이션(또는 이와 동등한 `<typ> | None`이나 `Union[<typ>, None]`)의 유무에 따라 “nullable” 또는 “not null”로 선언할 수 있습니다. [`mapped_column.nullable`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column") 매개변수를 명시적으로 사용할 수도 있습니다(애너테이션의 선택 여부와 일치하지 않아도 됩니다).
- 명시적인 타입 애너테이션의 사용은 **전적으로 선택 사항**입니다. 애너테이션 없이 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 수도 있습니다. 이 형식을 사용할 때는 각 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소 안에서 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")와 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 같은 더 명시적인 타입 객체와 필요에 따라 `nullable=False`를 사용합니다.
- 추가 어트리뷰트인 `User.addresses`와 `Address.user`는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이라는 다른 종류의 어트리뷰트를 정의하며, 보는 바와 같이 비슷하게 애너테이션을 인식하는 구성 방식을 제공합니다. [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소는 [ORM 관련 객체로 작업하기](orm_related_objects.md#tutorial-orm-related-objects)에서 더 자세히 설명합니다.
- 직접 선언하지 않으면 클래스에 `__init__()` 메서드가 자동으로 부여됩니다. 이 메서드의 기본 형태는 모든 어트리뷰트 이름을 선택적 키워드 인수로 받습니다:

  ```python
  >>> sandy = User(name="sandy", fullname="Sandy Cheeks")
  ```

  위치 인수와 기본 키워드 값이 있는 인수를 모두 제공하는 완전한 기능의 `__init__()` 메서드를 자동으로 생성하려면 [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)에서 소개하는 데이터클래스 기능을 사용할 수 있습니다. 물론 명시적인 `__init__()` 메서드를 사용하는 것도 언제든지 가능합니다.
- `__repr__()` 메서드는 읽기 쉬운 문자열 출력을 얻기 위해 추가한 것이며, 반드시 있어야 하는 것은 아닙니다. `__init__()`과 마찬가지로 `__repr__()` 메서드도 [데이터클래스](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능을 사용해 자동으로 생성할 수 있습니다.

예전의 선언적 방식은 어디로 갔나요?

SQLAlchemy 1.4 이하 버전의 사용자는 위의 매핑이 이전과 크게 다른 형식을 사용한다는 점을 알아차릴 것입니다. 선언적 매핑에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 대신 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 뿐 아니라 Python 타입 애너테이션을 사용해 열 정보를 도출합니다.

“예전” 방식의 사용자를 위해 맥락을 설명하면, 선언적 매핑은 이전과 마찬가지로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 사용해(그리고 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수로 기반 클래스를 만들어) 작성할 수 있으며, 이 형식은 제거할 계획 없이 계속 지원됩니다. 이 두 기능이 새로운 구성 요소로 대체된 이유는 무엇보다도 VSCode 같은 IDE와 Mypy 및 Pyright 같은 타입 검사기를 비롯한 [**PEP 484**](https://peps.python.org/pep-0484/) 도구와 플러그인 없이 매끄럽게 통합하기 위해서입니다. 둘째로, 타입 애너테이션에서 선언을 도출하는 것은 SQLAlchemy와 Python 데이터클래스 통합의 일부이며, 이제 매핑에서 데이터클래스를 [네이티브로 생성](../orm/dataclasses.md#orm-declarative-native-dataclasses)할 수 있습니다.

“예전” 방식을 좋아하지만 IDE가 선언적 매핑에 대해 타입 오류를 잘못 보고하지 않기를 바라는 사용자에게, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 ORM 선언적 매핑에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 그대로 대체할 수 있으며([`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 ORM 선언적 매핑 전용이므로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소 안에서는 사용할 수 없습니다) 타입 애너테이션은 선택 사항입니다. 위의 매핑은 애너테이션 없이 다음과 같이 작성할 수 있습니다:

```python
class User(Base):
    __tablename__ = "user_account"

    id = mapped_column(Integer, primary_key=True)
    name = mapped_column(String(30), nullable=False)
    fullname = mapped_column(String)

    addresses = relationship("Address", back_populates="user")

    # ... definition continues
```

위의 클래스는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 직접 사용하는 클래스에 비해, `User` 클래스와 `User` 인스턴스가 플러그인 없이도 타입 도구에 올바른 타입 정보를 나타낸다는 장점이 있습니다. [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")은 지연 열 로딩과 같은 동작을 구성하는 ORM 전용 매개변수도 추가로 받을 수 있는데, 이전에는 별도의 [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 함수를 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 함께 사용해야 했습니다.

예전 방식의 선언적 클래스를 새 방식으로 변환하는 예도 있으며, [What’s New in SQLAlchemy 2.0?](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-toplevel) 안내서의 [ORM Declarative Models](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#whatsnew-20-orm-declarative-typing)에서 볼 수 있습니다.

더 보기

[ORM 매핑 스타일](../orm/mapping_styles.md#orm-mapping-styles) - 여러 ORM 구성 방식에 관한 전체 배경 설명입니다.

[선언적 매핑](../orm/mapping_styles.md#orm-declarative-mapping) - 선언적 클래스 매핑의 개요

[mapped_column()을 사용하는 선언적 테이블](../orm/declarative_tables.md#orm-declarative-table) - 선언적 방식을 사용할 때 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")과 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용해 매핑할 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 안의 열을 정의하는 방법에 관한 상세 설명입니다.

### ORM 매핑에서 데이터베이스로 DDL 내보내기

ORM 매핑된 클래스는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 들어 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 참조하므로, 선언적 기반에서 DDL을 내보내는 과정은 앞의 [데이터베이스에 DDL 내보내기](#tutorial-emitting-ddl)에서 설명한 과정과 같습니다. 여기서는 이미 SQLite 데이터베이스에 `user` 테이블과 `address` 테이블을 생성했습니다. 아직 생성하지 않았다면 [`DeclarativeBase.metadata`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase.metadata "sqlalchemy.orm.DeclarativeBase.metadata") 어트리뷰트에서 컬렉션에 접근한 다음 앞에서처럼 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")을 사용하여, ORM 선언적 기반 클래스와 연관된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")로 테이블을 생성할 수 있습니다. 이 경우 PRAGMA 문은 실행되지만 테이블이 이미 있는 것으로 확인되므로 새 테이블은 생성되지 않습니다.

```pycon+sql
>>> Base.metadata.create_all(engine)
BEGIN (implicit)
PRAGMA main.table_...info("user_account")
...
PRAGMA main.table_...info("address")
...
COMMIT
```

## 테이블 리플렉션

선택적 섹션

이 섹션은 관련 주제인 **테이블 리플렉션**, 즉 기존 데이터베이스에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 자동으로 생성하는 방법을 간략히 소개합니다. 쿼리 작성으로 넘어가고 싶은 튜토리얼 독자는 이 섹션을 건너뛰어도 됩니다.

테이블 메타데이터 작업에 관한 섹션을 마무리하기 위해, 섹션의 첫머리에서 언급한 또 다른 작업인 **테이블 리플렉션**을 살펴보겠습니다. 테이블 리플렉션은 데이터베이스의 현재 상태를 읽어 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 관련 객체를 생성하는 과정을 말합니다. 앞 섹션에서는 Python에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 선언한 다음 데이터베이스에 DDL을 내보내어 그런 스키마를 생성할 수 있었습니다. 리플렉션 과정은 이 두 단계를 거꾸로 수행하여, 기존 데이터베이스에서 시작해 그 데이터베이스 안의 스키마를 나타내는 Python 데이터 구조를 생성합니다.

팁

이미 있는 데이터베이스와 함께 SQLAlchemy를 사용하기 위해 반드시 리플렉션을 사용해야 하는 것은 아닙니다. SQLAlchemy 애플리케이션이 기존 데이터베이스의 구조에 맞게 모든 메타데이터를 Python에서 명시적으로 선언하는 것은 지극히 일반적입니다. 또한 로컬 애플리케이션이 동작하는 데 필요하지 않은 기존 데이터베이스의 테이블, 열, 그 밖의 제약 조건과 구성 요소를 메타데이터 구조에 포함할 필요도 없습니다.

리플렉션의 예로, 이 문서의 앞 섹션에서 직접 만든 `some_table` 객체를 나타내는 새 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 만들어 보겠습니다. 이번에도 수행 방식은 여러 가지가 있지만, 가장 기본적인 방법은 테이블의 이름과 테이블이 속할 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 지정하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 구성하고, 개별 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 및 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체를 나타내는 대신 [`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table") 매개변수로 대상 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 전달하는 것입니다.

```pycon+sql
>>> some_table = Table("some_table", metadata_obj, autoload_with=engine)
BEGIN (implicit)
PRAGMA main.table_...info("some_table")
[raw sql] ()
SELECT sql FROM  (SELECT * FROM sqlite_master UNION ALL   SELECT * FROM sqlite_temp_master) WHERE name = ? AND type in ('table', 'view')
[raw sql] ('some_table',)
PRAGMA main.foreign_key_list("some_table")
...
PRAGMA main.index_list("some_table")
...
ROLLBACK
```

이 과정이 끝나면 `some_table` 객체에는 테이블에 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 관한 정보가 담기며, 이 객체는 명시적으로 선언한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 똑같은 방식으로 사용할 수 있습니다:

```python
>>> some_table
Table('some_table', MetaData(),
    Column('x', INTEGER(), table=<some_table>),
    Column('y', INTEGER(), table=<some_table>),
    schema=None)
```

더 보기

테이블 및 스키마 리플렉션에 관한 자세한 내용은 [데이터베이스 객체 리플렉션](../core/reflection.md#metadata-reflection-toplevel)을 참고하세요.

ORM과 관련된 테이블 리플렉션 변형에 대해서는 [리플렉션된 테이블을 사용해 선언적으로 매핑하기](../orm/declarative_tables.md#orm-declarative-reflected) 섹션에서 사용 가능한 옵션의 개요를 제공합니다.

## 다음 단계

이제 두 개의 테이블이 있는 SQLite 데이터베이스와, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 통해 이 테이블과 상호작용하는 데 사용할 수 있는 Core 및 ORM 테이블 지향 구성 요소가 준비되었습니다. 이어지는 섹션에서는 이러한 구조를 사용해 데이터를 생성하고 조작하고 선택하는 방법을 보여 줍니다.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [데이터로 작업하기](data.md)
