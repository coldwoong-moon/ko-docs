<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/automap.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Automap

일반적으로 리플렉션된, 그러나 반드시 그럴 필요는 없는 데이터베이스 스키마로부터 매핑된 클래스와 관계를 자동으로 생성하는 [`sqlalchemy.ext.declarative`](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/api.html#module-sqlalchemy.ext.declarative "sqlalchemy.ext.declarative") 시스템의 확장을 정의합니다.

[`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 시스템은 매우 유명한 [SQLSoup](https://pypi.org/project/sqlsoup/)도 해결하려고 하는 문제, 즉 기존 데이터베이스로부터 빠르고 기초적인 객체 모델을 즉석에서 생성하는 문제에 대해 빠르고 현대화된 해결책을 제공하기를 기대합니다. 이 문제를 엄격하게 매퍼 구성 수준에서 다루고 기존 Declarative 클래스 기법과 완전히 통합함으로써, [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")는 임시 매핑을 신속하게 자동 생성하는 문제에 대해 잘 통합된 접근 방식을 제공하고자 합니다.

팁

[Automap](#automap-toplevel) 확장은 “선언 없는” 접근 방식에 맞추어져 있으며, 이 방식에서는 클래스와 미리 이름이 지정된 관계를 포함한 완전한 ORM 모델을 데이터베이스 스키마로부터 즉석에서 생성할 수 있습니다. 테이블 리플렉션과 함께 명시적인 관계 정의를 포함한 명시적 클래스 선언을 계속 사용하려는 애플리케이션에는 [DeferredReflection 사용하기](../declarative_tables.md#orm-declarative-reflected-deferred-reflection)에서 설명하는 [`DeferredReflection`](declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스가 더 나은 선택입니다.

## 기본 사용법

가장 간단한 사용법은 기존 데이터베이스를 새 모델로 리플렉션하는 것입니다. 선언적 기본 클래스를 생성하는 것과 비슷한 방식으로 [`automap_base()`](#sqlalchemy.ext.automap.automap_base "sqlalchemy.ext.automap.automap_base")를 사용하여 새 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스를 생성합니다. 그런 다음 결과로 얻은 기본 클래스에서 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 호출하여 스키마를 리플렉션하고 매핑을 생성하도록 요청합니다:

```python
from sqlalchemy.ext.automap import automap_base
from sqlalchemy.orm import Session
from sqlalchemy import create_engine

Base = automap_base()

# engine, suppose it has two tables 'user' and 'address' set up
engine = create_engine("sqlite:///mydatabase.db")

# reflect the tables
Base.prepare(autoload_with=engine)

# mapped classes are now created with names by default
# matching that of the table name.
User = Base.classes.user
Address = Base.classes.address

session = Session(engine)

# rudimentary relationships are produced
session.add(Address(email_address="foo@bar.com", user=User(name="foo")))
session.commit()

# collection-based relationships are by default named
# "<classname>_collection"
u1 = session.query(User).first()
print(u1.address_collection)
```

위에서 [`AutomapBase.prepare.reflect`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.reflect "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 전달하면서 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 호출하면, 이 선언적 기본 클래스의 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에서 [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드가 호출됨을 나타냅니다. 그런 다음 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 안의 **적합한** 각 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 대해 새로운 매핑된 클래스가 자동으로 생성됩니다. 여러 테이블을 서로 연결하는 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체는 클래스 간의 새로운 양방향 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체를 생성하는 데 사용됩니다. 클래스와 관계는 사용자 지정할 수 있는 기본 명명 체계를 따릅니다. 이 시점에서 서로 관련된 `User` 및 `Address` 클래스로 이루어진 기본 매핑을 기존 방식대로 사용할 준비가 됩니다.

참고

**적합하다**는 것은 테이블이 매핑되려면 기본 키를 지정해야 한다는 뜻입니다. 또한 테이블이 다른 두 테이블 사이의 순수한 연관 테이블로 감지되면, 직접 매핑되지 않고 대신 참조하는 두 테이블의 매핑 사이의 다대다 테이블로 구성됩니다.

## 기존 MetaData로부터 매핑 생성하기

미리 선언된 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 [`automap_base()`](#sqlalchemy.ext.automap.automap_base "sqlalchemy.ext.automap.automap_base")에 전달할 수 있습니다. 이 객체는 프로그래밍 방식으로, 직렬화된 파일로부터, 또는 [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 사용해 자체적으로 리플렉션하는 등 어떤 방식으로든 생성할 수 있습니다. 아래에서는 리플렉션과 명시적 테이블 선언을 조합한 예를 보여 줍니다:

```python
from sqlalchemy import create_engine, MetaData, Table, Column, ForeignKey
from sqlalchemy.ext.automap import automap_base

engine = create_engine("sqlite:///mydatabase.db")

# produce our own MetaData object
metadata = MetaData()

# we can reflect it ourselves from a database, using options
# such as 'only' to limit what tables we look at...
metadata.reflect(engine, only=["user", "address"])

# ... or just define our own Table objects with it (or combine both)
Table(
    "user_order",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("user_id", ForeignKey("user.id")),
)

# we can then produce a set of mappings from this MetaData.
Base = automap_base(metadata=metadata)

# calling prepare() just sets up mapped classes and relationships.
Base.prepare()

# mapped classes are ready
User = Base.classes.user
Address = Base.classes.address
Order = Base.classes.user_order
```

## 여러 스키마로부터 매핑 생성하기

[`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드를 리플렉션과 함께 사용하면 한 번에 최대 하나의 스키마에서 테이블을 리플렉션할 수 있으며, 리플렉션할 스키마의 이름은 [`AutomapBase.prepare.schema`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.schema "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수로 나타냅니다. 여러 스키마의 테이블로 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")를 채우려면, 매번 [`AutomapBase.prepare.schema`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.schema "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수에 다른 이름을 전달하면서 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 여러 번 호출할 수 있습니다. [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드는 이미 매핑된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 내부 목록을 유지하며, 마지막으로 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")가 실행된 이후 새로 추가된 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해서만 새 매핑을 추가합니다:

```python
e = create_engine("postgresql://scott:tiger@localhost/test")

Base.metadata.create_all(e)

Base = automap_base()

Base.prepare(e)
Base.prepare(e, schema="test_schema")
Base.prepare(e, schema="test_schema_2")
```

버전 2.0에 추가: [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드는 몇 번이든 호출할 수 있으며, 실행할 때마다 새로 추가된 테이블만 매핑됩니다. 이전에 버전 1.4 및 그 이전에서는 이미 매핑된 클래스를 다시 매핑하려고 했기 때문에 여러 번 호출하면 오류가 발생했습니다. [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 직접 호출하는 이전의 우회 방법도 여전히 사용할 수 있습니다.

### 여러 스키마에 걸쳐 이름이 같은 테이블 자동 매핑하기

여러 스키마에 이름이 같은 테이블이 있어서 이름이 같은 클래스가 생성되는 흔한 경우에는, [`AutomapBase.prepare.classname_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.classname_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 훅을 사용하여 스키마별로 다른 클래스 이름을 적용하거나, [`AutomapBase.prepare.modulename_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.modulename_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 훅을 사용하여 충돌을 해결할 수 있습니다. 후자는 실질적인 `__module__` 어트리뷰트를 변경하여 이름이 같은 클래스를 구분할 수 있게 해 줍니다. 아래 예제에서는 이 훅을 사용하여 모든 클래스에 `mymodule.<schemaname>` 형식의 `__module__` 어트리뷰트를 생성하며, 스키마가 없으면 스키마 이름 `default`를 사용합니다:

```python
e = create_engine("postgresql://scott:tiger@localhost/test")

Base.metadata.create_all(e)

def module_name_for_table(cls, tablename, table):
    if table.schema is not None:
        return f"mymodule.{table.schema}"
    else:
        return f"mymodule.default"

Base = automap_base()

Base.prepare(e, modulename_for_table=module_name_for_table)
Base.prepare(
    e, schema="test_schema", modulename_for_table=module_name_for_table
)
Base.prepare(
    e, schema="test_schema_2", modulename_for_table=module_name_for_table
)
```

이름이 같은 클래스는 [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")에서 사용할 수 있는 계층적 컬렉션으로 구성됩니다. 이 컬렉션은 특정 패키지/모듈의 점으로 구분된 이름을 사용하여 원하는 클래스 이름까지 내려가며 탐색합니다.

참고

[`AutomapBase.prepare.modulename_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.modulename_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 훅을 사용하여 `None`이 아닌 새 `__module__`을 반환하면, 클래스는 [`AutomapBase.classes`](#sqlalchemy.ext.automap.AutomapBase.classes "sqlalchemy.ext.automap.AutomapBase.classes") 컬렉션에 배치되지 **않습니다**. 이 컬렉션은 이름이 같은 클래스를 개별적으로 나타낼 수 없으므로 명시적인 모듈 이름이 주어지지 않은 클래스만 여기에 배치됩니다.

위 예제에서 데이터베이스의 기본 스키마, `test_schema` 스키마, `test_schema_2` 스키마 세 곳 모두에 `accounts`라는 테이블이 있다면, 세 개의 별도 클래스를 다음과 같이 사용할 수 있습니다:

```python
Base.by_module.mymodule.default.accounts
Base.by_module.mymodule.test_schema.accounts
Base.by_module.mymodule.test_schema_2.accounts
```

모든 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스에 대해 생성되는 기본 모듈 네임스페이스는 `sqlalchemy.ext.automap`입니다. [`AutomapBase.prepare.modulename_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.modulename_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 훅을 사용하지 않으면 [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")의 내용은 전부 `sqlalchemy.ext.automap` 네임스페이스(예: `MyBase.by_module.sqlalchemy.ext.automap.<classname>`) 안에 있게 되며, 여기에는 [`AutomapBase.classes`](#sqlalchemy.ext.automap.AutomapBase.classes "sqlalchemy.ext.automap.AutomapBase.classes")에서 볼 수 있는 것과 같은 일련의 클래스가 들어 있습니다. 따라서 일반적으로 명시적인 `__module__` 규칙이 있을 때만 [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")을 사용하면 됩니다.

버전 2.0에 추가: 점으로 구분된 모듈 이름에 기반한 이름 있는 계층 구조 안에 클래스를 저장하는 [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module") 컬렉션과, 자동 매핑된 클래스에 사용자 정의 `__module__` 체계를 허용하는 `Automap.prepare.modulename_for_table` 매개변수를 추가했습니다.

## 명시적으로 클래스 지정하기

팁

애플리케이션에서 명시적 클래스가 두드러지게 사용될 것으로 예상된다면 [`DeferredReflection`](declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection")을 대신 사용하는 것을 고려하세요.

[`automap`](#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap") 확장은 [`DeferredReflection`](declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스와 비슷한 방식으로 클래스를 명시적으로 정의할 수 있게 합니다. [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")를 확장하는 클래스는 일반적인 선언적 클래스처럼 동작하지만, 생성된 직후에 매핑되지 않고 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 호출할 때 매핑됩니다. [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드는 사용하는 테이블 이름을 기준으로, 이미 만들어 둔 클래스를 활용합니다. 스키마에 `user` 및 `address` 테이블이 있다면, 사용할 클래스 중 하나 또는 둘 다를 정의할 수 있습니다:

```python
from sqlalchemy.ext.automap import automap_base
from sqlalchemy import create_engine

# automap base
Base = automap_base()

# pre-declare User for the 'user' table
class User(Base):
    __tablename__ = "user"

    # override schema elements like Columns
    user_name = Column("name", String)

    # override relationships too, if desired.
    # we must use the same name that automap would use for the
    # relationship, and also must refer to the class name that automap will
    # generate for "address"
    address_collection = relationship("address", collection_class=set)

# reflect
engine = create_engine("sqlite:///mydatabase.db")
Base.prepare(autoload_with=engine)

# we still have Address generated from the tablename "address",
# but User is the same as Base.classes.User now

Address = Base.classes.address

u1 = session.query(User).first()
print(u1.address_collection)

# the backref is still there:
a1 = session.query(Address).first()
print(a1.user)
```

위에서 비교적 까다로운 세부 사항 중 하나는 automap이 생성했을 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체 중 하나를 재정의하는 방법을 보여 주었다는 점입니다. 이렇게 하려면 이름이 automap이 보통 생성하는 것과 일치하는지 확인해야 했습니다. 즉 관계 이름은 `User.address_collection`이 되고, 이 클래스를 사용할 때는 `Address`로 참조하더라도 automap의 관점에서 참조되는 클래스의 이름은 `address`입니다.

## 명명 체계 재정의하기

[`automap`](#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")은 스키마를 기반으로 매핑된 클래스와 관계 이름을 생성하는 일을 맡고 있으며, 이는 이러한 이름이 결정되는 방식에 결정 지점이 있음을 의미합니다. 이 세 가지 결정 지점은 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드에 전달할 수 있는 함수를 사용하여 제공되며, [`classname_for_table()`](#sqlalchemy.ext.automap.classname_for_table "sqlalchemy.ext.automap.classname_for_table"), [`name_for_scalar_relationship()`](#sqlalchemy.ext.automap.name_for_scalar_relationship "sqlalchemy.ext.automap.name_for_scalar_relationship"), [`name_for_collection_relationship()`](#sqlalchemy.ext.automap.name_for_collection_relationship "sqlalchemy.ext.automap.name_for_collection_relationship")이라고 합니다. 아래 예제와 같이 이러한 함수 중 일부 또는 전부를 제공할 수 있으며, 여기서는 [Inflect](https://pypi.org/project/inflect) 패키지를 사용하여 클래스 이름에는 “카멜 케이스” 체계를, 컬렉션 이름에는 “복수형 변환기”를 사용합니다:

```python
import re
import inflect

def camelize_classname(base, tablename, table):
    "Produce a 'camelized' class name, e.g."
    "'words_and_underscores' -> 'WordsAndUnderscores'"

    return str(
        tablename[0].upper()
        + re.sub(
            r"_([a-z])",
            lambda m: m.group(1).upper(),
            tablename[1:],
        )
    )

_pluralizer = inflect.engine()

def pluralize_collection(base, local_cls, referred_cls, constraint):
    "Produce an 'uncamelized', 'pluralized' class name, e.g."
    "'SomeTerm' -> 'some_terms'"

    referred_name = referred_cls.__name__
    uncamelized = re.sub(
        r"[A-Z]",
        lambda m: "_%s" % m.group(0).lower(),
        referred_name,
    )[1:]
    pluralized = _pluralizer.plural(uncamelized)
    return pluralized

from sqlalchemy.ext.automap import automap_base

Base = automap_base()

engine = create_engine("sqlite:///mydatabase.db")

Base.prepare(
    autoload_with=engine,
    classname_for_table=camelize_classname,
    name_for_collection_relationship=pluralize_collection,
)
```

위 매핑으로부터 이제 `User` 및 `Address` 클래스를 얻게 되며, `User`에서 `Address`로의 컬렉션은 `User.addresses`라고 합니다:

```python
User, Address = Base.classes.User, Base.classes.Address

u1 = User(addresses=[Address(email="foo@bar.com")])
```

## 관계 감지

automap이 수행하는 일의 대부분은 외래 키를 기반으로 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구조를 생성하는 것입니다. 다대일 및 일대다 관계에서 이것이 동작하는 메커니즘은 다음과 같습니다.

1. 특정 클래스에 매핑된 것으로 알려진 주어진 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 검사합니다.
2. 각 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")로부터, 존재하는 원격 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 매핑될 클래스가 있으면 그 클래스와 짝지으며, 없으면 건너뜁니다.
3. 검사 중인 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")는 바로 해당 매핑된 클래스로부터의 참조에 대응하므로, 관계는 참조되는 클래스를 참조하는 다대일로 설정됩니다. 참조되는 클래스에는 이 클래스를 참조하는, 대응하는 일대다 역참조가 생성됩니다.
4. [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 속한 열 중 하나라도 널을 허용하지 않으면(예: `nullable=False`), 관계 또는 역참조에 전달할 키워드 인수에 `all, delete-orphan`의 [`relationship.cascade`](../relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 키워드 인수가 추가됩니다. [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 널이 아닌 열 집합에 대해 [`ForeignKeyConstraint.ondelete`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.ondelete "sqlalchemy.schema.ForeignKeyConstraint")가 `CASCADE`로, 또는 널을 허용하는 열 집합에 대해 `SET NULL`로 설정되어 있다고 보고하면, 관계 키워드 인수 집합에서 [`relationship.passive_deletes`](../relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 옵션 플래그가 `True`로 설정됩니다. 모든 백엔드가 ON DELETE의 리플렉션을 지원하는 것은 아닙니다.
5. 관계의 이름은 [`AutomapBase.prepare.name_for_scalar_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.name_for_scalar_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 및 [`AutomapBase.prepare.name_for_collection_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.name_for_collection_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 콜러블 함수를 사용하여 결정됩니다. 기본 관계 명명은 **실제 클래스 이름**에서 이름을 도출한다는 점에 유의해야 합니다. 특정 클래스를 선언하여 명시적인 이름을 부여했거나 다른 클래스 명명 체계를 지정했다면, 관계 이름은 그 이름에서 도출됩니다.
6. 클래스에 이러한 이름과 일치하는 기존의 매핑된 프로퍼티가 있는지 검사합니다. 한쪽에서는 감지되었지만 다른 쪽에는 없으면, [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")는 누락된 쪽에 관계를 생성하려고 시도한 다음, [`relationship.back_populates`](../relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 매개변수를 사용하여 새 관계가 다른 쪽을 가리키게 합니다.
7. 어느 쪽에도 관계가 없는 일반적인 경우, [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")는 “다대일” 쪽에 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 생성하고 [`relationship.backref`](../relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 매개변수를 사용하여 다른 쪽과 짝짓습니다.
8. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 및 선택적으로 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")를 생성하는 일은 [`AutomapBase.prepare.generate_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.generate_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 함수에 맡겨집니다. 최종 사용자는 이 함수를 직접 제공하여 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 또는 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")에 전달되는 인수를 보강하거나 이러한 함수의 사용자 정의 구현을 활용할 수 있습니다.

### 사용자 정의 관계 인수

[`AutomapBase.prepare.generate_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.generate_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 훅을 사용하여 관계에 매개변수를 추가할 수 있습니다. 대부분의 경우 주어진 키워드 딕셔너리를 직접 지정한 인수로 보강한 뒤, 기존 [`generate_relationship()`](#sqlalchemy.ext.automap.generate_relationship "sqlalchemy.ext.automap.generate_relationship") 함수를 사용하여 객체를 반환할 수 있습니다.

다음은 모든 일대다 관계에 [`relationship.cascade`](../relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 및 [`relationship.passive_deletes`](../relationship_api.md#sqlalchemy.orm.relationship.params.passive_deletes "sqlalchemy.orm.relationship") 옵션을 전달하는 방법을 보여 줍니다:

```python
from sqlalchemy.ext.automap import generate_relationship
from sqlalchemy.orm import interfaces

def _gen_relationship(
    base, direction, return_fn, attrname, local_cls, referred_cls, **kw
):
    if direction is interfaces.ONETOMANY:
        kw["cascade"] = "all, delete-orphan"
        kw["passive_deletes"] = True
    # make use of the built-in function to actually return
    # the result.
    return generate_relationship(
        base, direction, return_fn, attrname, local_cls, referred_cls, **kw
    )

from sqlalchemy.ext.automap import automap_base
from sqlalchemy import create_engine

# automap base
Base = automap_base()

engine = create_engine("sqlite:///mydatabase.db")
Base.prepare(autoload_with=engine, generate_relationship=_gen_relationship)
```

### 다대다 관계

[`automap`](#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")은 다대다 관계, 즉 `secondary` 인수를 포함하는 관계를 생성합니다. 이를 생성하는 과정은 다음과 같습니다.

1. 매핑된 클래스가 할당되기 전에, 주어진 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 검사합니다.
2. 테이블에 정확히 두 개의 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 있고 이 테이블의 모든 열이 이 두 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 구성원이면, 이 테이블은 “secondary” 테이블로 간주되어 **직접 매핑되지 않습니다**.
3. [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 참조하는 두 개(자기 참조의 경우 한 개)의 외부 테이블을, 매핑될 클래스가 있으면 그 클래스와 짝짓습니다.
4. 양쪽의 매핑된 클래스를 모두 찾으면 두 클래스 사이에 다대다 양방향 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") / [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 쌍이 생성됩니다.
5. 다대다의 재정의 로직은 일대다/다대일과 똑같이 동작합니다. 구조를 생성하기 위해 [`generate_relationship()`](#sqlalchemy.ext.automap.generate_relationship "sqlalchemy.ext.automap.generate_relationship") 함수가 호출되며 기존 어트리뷰트는 유지됩니다.

### 상속이 있는 관계

[`automap`](#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")은 상속 관계에 있는 두 클래스 사이에는 어떤 관계도 생성하지 않습니다. 즉 두 클래스가 다음과 같이 주어지면:

```python
class Employee(Base):
    __tablename__ = "employee"
    id = Column(Integer, primary_key=True)
    type = Column(String(50))
    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": type,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = Column(Integer, ForeignKey("employee.id"), primary_key=True)
    __mapper_args__ = {
        "polymorphic_identity": "engineer",
    }
```

`Engineer`에서 `Employee`로의 외래 키는 관계가 아니라 두 클래스 사이의 조인 상속을 설정하는 데 사용됩니다.

이는 automap이 서브클래스에서 슈퍼클래스로 연결되는 외래 키에 대해서는 *어떤* 관계도 생성하지 않는다는 의미입니다. 매핑에 서브클래스에서 슈퍼클래스로의 실제 관계도 있다면, 이는 명시적으로 지정해야 합니다. 아래에서는 `Engineer`에서 `Employee`로의 별도 외래 키가 두 개 있으므로, 원하는 관계와 `inherit_condition`을 모두 설정해야 합니다. 이는 SQLAlchemy가 추측할 수 없는 것이기 때문입니다:

```python
class Employee(Base):
    __tablename__ = "employee"
    id = Column(Integer, primary_key=True)
    type = Column(String(50))

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": type,
    }

class Engineer(Employee):
    __tablename__ = "engineer"
    id = Column(Integer, ForeignKey("employee.id"), primary_key=True)
    favorite_employee_id = Column(Integer, ForeignKey("employee.id"))

    favorite_employee = relationship(
        Employee, foreign_keys=favorite_employee_id
    )

    __mapper_args__ = {
        "polymorphic_identity": "engineer",
        "inherit_condition": id == Employee.id,
    }
```

### 단순한 이름 충돌 처리하기

매핑 중에 이름이 충돌하는 경우 필요에 따라 [`classname_for_table()`](#sqlalchemy.ext.automap.classname_for_table "sqlalchemy.ext.automap.classname_for_table"), [`name_for_scalar_relationship()`](#sqlalchemy.ext.automap.name_for_scalar_relationship "sqlalchemy.ext.automap.name_for_scalar_relationship"), [`name_for_collection_relationship()`](#sqlalchemy.ext.automap.name_for_collection_relationship "sqlalchemy.ext.automap.name_for_collection_relationship") 중 무엇이든 재정의하세요. 예를 들어 automap이 다대일 관계의 이름을 기존 열과 똑같이 지정하려고 한다면, 조건에 따라 다른 규칙을 선택할 수 있습니다. 다음과 같은 스키마가 있다고 하겠습니다.

```sql
CREATE TABLE table_a (
    id INTEGER PRIMARY KEY
);

CREATE TABLE table_b (
    id INTEGER PRIMARY KEY,
    table_a INTEGER,
    FOREIGN KEY(table_a) REFERENCES table_a(id)
);
```

위 스키마는 먼저 `table_a` 테이블을 `table_a`라는 클래스로 자동 매핑한 다음, `table_b`의 클래스에 이 관련 클래스와 이름이 같은 관계, 즉 `table_a`를 자동 매핑합니다. 이 관계 이름은 매핑 열 `table_b.table_a`와 충돌하며, 매핑 시 오류가 발생합니다.

다음과 같이 밑줄을 사용하여 이 충돌을 해결할 수 있습니다:

```python
def name_for_scalar_relationship(
    base, local_cls, referred_cls, constraint
):
    name = referred_cls.__name__.lower()
    local_table = local_cls.__table__
    if name in local_table.columns:
        newname = name + "_"
        warnings.warn(
            "Already detected name %s present.  using %s" % (name, newname)
        )
        return newname
    return name

Base.prepare(
    autoload_with=engine,
    name_for_scalar_relationship=name_for_scalar_relationship,
)
```

또는 열 쪽의 이름을 변경할 수 있습니다. 매핑되는 열은 [선언적으로 매핑된 열의 이름을 명시적으로 지정하기](../declarative_tables.md#mapper-column-distinct-names)에서 설명하는 기법을 사용하여, 열을 새 이름에 명시적으로 할당하는 방식으로 수정할 수 있습니다:

```python
Base = automap_base()

class TableB(Base):
    __tablename__ = "table_b"
    _table_a = Column("table_a", ForeignKey("table_a.id"))

Base.prepare(autoload_with=engine)
```

## 명시적 선언과 함께 Automap 사용하기

앞에서 언급했듯이 automap은 리플렉션에 의존하지 않으며, [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션 안의 어떤 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 컬렉션이든 활용할 수 있습니다. 따라서 테이블 메타데이터를 완전히 정의하는, 그 밖에는 완전한 모델이 주어졌을 때 누락된 관계를 생성하는 데에도 automap을 사용할 수 있습니다:

```python
from sqlalchemy.ext.automap import automap_base
from sqlalchemy import Column, Integer, String, ForeignKey

Base = automap_base()

class User(Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True)
    name = Column(String)

class Address(Base):
    __tablename__ = "address"

    id = Column(Integer, primary_key=True)
    email = Column(String)
    user_id = Column(ForeignKey("user.id"))

# produce relationships
Base.prepare()

# mapping is complete, with "address_collection" and
# "user" relationships
a1 = Address(email="u1")
a2 = Address(email="u2")
u1 = User(address_collection=[a1, a2])
assert a1.user is u1
```

위에서 거의 완전한 `User` 및 `Address` 매핑이 주어졌을 때, `Address.user_id`에 정의한 [`ForeignKey`](../../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 덕분에 매핑된 클래스에 양방향 관계 쌍 `Address.user`와 `User.address_collection`이 생성될 수 있었습니다.

[`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")를 서브클래스화할 때는 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드가 필수입니다. 호출하지 않으면 선언한 클래스는 매핑되지 않은 상태로 남습니다.

## 열 정의 가로채기

[`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 및 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 [`DDLEvents.column_reflect()`](../../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트 훅을 지원하며, 이를 사용하면 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 생성되기 전에 데이터베이스 열에 대해 리플렉션된 정보를 가로챌 수 있습니다. 예를 들어 `"attr_<columnname>"`과 같은 명명 규칙을 사용하여 열을 매핑하려면 다음과 같이 이벤트를 적용할 수 있습니다:

```python
@event.listens_for(Base.metadata, "column_reflect")
def column_reflect(inspector, table, column_info):
    # set column.key = "attr_<lower_case_name>"
    column_info["key"] = "attr_%s" % column_info["name"].lower()

# run reflection
Base.prepare(autoload_with=engine)
```

버전 1.4.0b2에 추가: [`DDLEvents.column_reflect()`](../../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트를 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 적용할 수 있습니다.

더 보기

[`DDLEvents.column_reflect()`](../../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect")

[리플렉션된 테이블의 열 이름 지정 방식 자동화하기](../declarative_tables.md#mapper-automated-reflection-schemes) - ORM 매핑 문서

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [automap_base](#sqlalchemy.ext.automap.automap_base)([declarative_base], **kw) | 선언적 automap 기본 클래스를 생성합니다. |
| [AutomapBase](#sqlalchemy.ext.automap.AutomapBase) | “automap” 스키마의 기본 클래스입니다. |
| [classname_for_table](#sqlalchemy.ext.automap.classname_for_table)(base, tablename, table) | 테이블 이름이 주어졌을 때 사용해야 하는 클래스 이름을 반환합니다. |
| [generate_relationship](#sqlalchemy.ext.automap.generate_relationship)(base, direction, return_fn, attrname, ..., **kw) | 매핑된 두 클래스를 대신하여 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 또는 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")를 생성합니다. |
| [name_for_collection_relationship](#sqlalchemy.ext.automap.name_for_collection_relationship)(base, local_cls, referred_cls, constraint) | 컬렉션 참조에서 한 클래스가 다른 클래스를 참조하는 데 사용해야 하는 어트리뷰트 이름을 반환합니다. |
| [name_for_scalar_relationship](#sqlalchemy.ext.automap.name_for_scalar_relationship)(base, local_cls, referred_cls, constraint) | 스칼라 객체 참조에서 한 클래스가 다른 클래스를 참조하는 데 사용해야 하는 어트리뷰트 이름을 반환합니다. |

***function* sqlalchemy.ext.automap.automap_base(*declarative_base: Type[Any] | None = None*, *kw: Any*) → Any**
  선언적 automap 기본 클래스를 생성합니다.

  이 함수는 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스와 `declarative_base()`가 생성한 선언적 기본 클래스를 결합한 새 기본 클래스를 생성합니다.

  `declarative_base` 이외의 모든 매개변수는 `declarative_base()` 함수에 직접 전달되는 키워드 인수입니다.

  **매개변수:**
    - **declarative_base** – `declarative_base()`가 생성한 기존 클래스입니다. 이를 전달하면 함수는 더 이상 `declarative_base()`를 직접 호출하지 않으며, 다른 모든 키워드 인수는 무시됩니다.
    - ****kw** – `declarative_base()`에 전달되는 키워드 인수입니다.

***class* sqlalchemy.ext.automap.AutomapBase**
  “automap” 스키마의 기본 클래스입니다.

  [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스는 `declarative_base()` 함수가 생성하는 “선언적 기본” 클래스와 비교할 수 있습니다. 실제로 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스는 항상 실제 선언적 기본 클래스와 함께 믹스인으로 사용됩니다.

  서브클래스화할 수 있는 새 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")는 일반적으로 [`automap_base()`](#sqlalchemy.ext.automap.automap_base "sqlalchemy.ext.automap.automap_base") 함수를 사용하여 인스턴스화합니다.

  더 보기

  [Automap](#automap-toplevel)

  | Member Name | 설명 |
  | --- | --- |
  | [by_module](#sqlalchemy.ext.automap.AutomapBase.by_module) | 점으로 구분된 모듈 이름이 클래스에 연결된 계층 구조를 담은 `Properties`의 인스턴스입니다. |
  | [classes](#sqlalchemy.ext.automap.AutomapBase.classes) | 클래스를 담은 `Properties`의 인스턴스입니다. |
  | [metadata](#sqlalchemy.ext.automap.AutomapBase.metadata) | 새 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다. |
  | [prepare](#sqlalchemy.ext.automap.AutomapBase.prepare)() | [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 매핑된 클래스와 관계를 추출하고 매핑을 수행합니다. |

  ***attribute* [`sqlalchemy.ext.automap.AutomapBase.`](#sqlalchemy.ext.automap.AutomapBase)by_module*: ClassVar[ByModuleProperties]***
    점으로 구분된 모듈 이름이 클래스에 연결된 계층 구조를 담은 `Properties`의 인스턴스입니다.

    이 컬렉션은 [`AutomapBase.classes`](#sqlalchemy.ext.automap.AutomapBase.classes "sqlalchemy.ext.automap.AutomapBase.classes") 컬렉션의 대안으로, 생성된 클래스에 서로 다른 `__module__` 어트리뷰트를 적용하는 [`AutomapBase.prepare.modulename_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.modulename_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 활용할 때 유용합니다.

    automap이 생성한 클래스의 기본 `__module__`은 `sqlalchemy.ext.automap`입니다. [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")을 사용하여 이 네임스페이스에 접근하는 방법은 다음과 같습니다:

    ```python
    User = Base.by_module.sqlalchemy.ext.automap.User
    ```

    클래스의 `__module__`이 `mymodule.account`라면 이 네임스페이스에 접근하는 방법은 다음과 같습니다:

    ```python
    MyClass = Base.by_module.mymodule.account.MyClass
    ```

    버전 2.0에 추가.

    더 보기

    [여러 스키마로부터 매핑 생성하기](#automap-by-module)

  ***attribute* [`sqlalchemy.ext.automap.AutomapBase.`](#sqlalchemy.ext.automap.AutomapBase)classes*: ClassVar[Properties[Type[Any]]]***
    클래스를 담은 `Properties`의 인스턴스입니다.

    이 객체는 테이블의 `.c` 컬렉션과 매우 비슷하게 동작합니다. 클래스는 주어진 이름으로 존재합니다. 예를 들면 다음과 같습니다:

    ```python
    Base = automap_base()
    Base.prepare(autoload_with=some_engine)

    User, Address = Base.classes.User, Base.classes.Address
    ```

    `items()`처럼 `Properties`의 메서드 이름과 겹치는 클래스 이름의 경우, getitem 형식도 지원됩니다:

    ```python
    Item = Base.classes["items"]
    ```

  ***attribute* [`sqlalchemy.ext.automap.AutomapBase.`](#sqlalchemy.ext.automap.AutomapBase)metadata*: ClassVar[[MetaData](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")]***
    새 [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 사용될 [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 참조합니다.

    더 보기

    [Table과 메타데이터에 접근하기](../declarative_tables.md#orm-declarative-metadata)

  ***classmethod* [`sqlalchemy.ext.automap.AutomapBase.`](#sqlalchemy.ext.automap.AutomapBase)prepare(*autoload_with: [Engine](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") | None = None*, *engine: Any | None = None*, *reflect: bool = False*, *schema: str | None = None*, *classname_for_table: PythonNameForTableType | None = None*, *modulename_for_table: PythonNameForTableType | None = None*, *collection_class: Any | None = None*, *name_for_scalar_relationship: NameForScalarRelationshipType | None = None*, *name_for_collection_relationship: NameForCollectionRelationshipType | None = None*, *generate_relationship: GenerateRelationshipType | None = None*, *reflection_options: Dict[_KT, _VT] | immutabledict[_KT, _VT] = {}*) → None**
    [`MetaData`](../../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 매핑된 클래스와 관계를 추출하고 매핑을 수행합니다.

    전체 문서와 예제는 [기본 사용법](#automap-basic-use)를 참고하세요.

    **매개변수:**
      - **autoload_with** – 스키마 리플렉션을 수행할 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다. 지정하면 이 메서드의 범위 안에서 [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드가 호출됩니다.
      - **engine** – 레거시입니다. [`AutomapBase.autoload_with`](#sqlalchemy.ext.automap.AutomapBase.params.autoload_with "sqlalchemy.ext.automap.AutomapBase")를 사용하세요. [`AutomapBase.reflect`](#sqlalchemy.ext.automap.AutomapBase.params.reflect "sqlalchemy.ext.automap.AutomapBase")가 True일 때 테이블을 리플렉션하는 데 사용할 [`Engine`](../../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 나타내는 데 사용됩니다.
      - **reflect** – 레거시입니다. [`AutomapBase.autoload_with`](#sqlalchemy.ext.automap.AutomapBase.params.autoload_with "sqlalchemy.ext.automap.AutomapBase")를 사용하세요. [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 호출해야 함을 나타냅니다.
      - **classname_for_table** – 테이블 이름이 주어졌을 때 새 클래스 이름을 생성하는 데 사용되는 콜러블 함수입니다. 기본값은 [`classname_for_table()`](#sqlalchemy.ext.automap.classname_for_table "sqlalchemy.ext.automap.classname_for_table")입니다.
      - **modulename_for_table** –

        내부적으로 생성된 클래스의 실질적인 `__module__`을 생성하는 데 사용되는 콜러블 함수로, 서로 다른 “모듈”에 있게 될 이름이 같은 여러 클래스를 하나의 automap 기본 클래스에 둘 수 있게 합니다.

        기본값은 `None`이며, 이는 `__module__`이 명시적으로 설정되지 않음을 나타냅니다. Python 런타임은 이러한 클래스에 `sqlalchemy.ext.automap` 값을 사용합니다.

        생성된 클래스에 `__module__`을 할당하면, [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module") 컬렉션을 사용하여 점으로 구분된 모듈 이름을 기준으로 클래스에 접근할 수 있습니다. 이 훅을 사용하여 명시적인 `__module_`이 할당된 클래스는 [`AutomapBase.classes`](#sqlalchemy.ext.automap.AutomapBase.classes "sqlalchemy.ext.automap.AutomapBase.classes") 컬렉션에 배치되지 **않고** [`AutomapBase.by_module`](#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")에만 배치됩니다.

        버전 2.0에 추가.

        더 보기

        [여러 스키마로부터 매핑 생성하기](#automap-by-module)
      - **name_for_scalar_relationship** – 스칼라 관계의 관계 이름을 생성하는 데 사용되는 콜러블 함수입니다. 기본값은 [`name_for_scalar_relationship()`](#sqlalchemy.ext.automap.name_for_scalar_relationship "sqlalchemy.ext.automap.name_for_scalar_relationship")입니다.
      - **name_for_collection_relationship** – 컬렉션 지향 관계의 관계 이름을 생성하는 데 사용되는 콜러블 함수입니다. 기본값은 [`name_for_collection_relationship()`](#sqlalchemy.ext.automap.name_for_collection_relationship "sqlalchemy.ext.automap.name_for_collection_relationship")입니다.
      - **generate_relationship** – [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 및 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 구성 요소를 실제로 생성하는 데 사용되는 콜러블 함수입니다. 기본값은 [`generate_relationship()`](#sqlalchemy.ext.automap.generate_relationship "sqlalchemy.ext.automap.generate_relationship")입니다.
      - **collection_class** – 컬렉션을 나타내는 새 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체를 생성할 때 사용되는 Python 컬렉션 클래스입니다. 기본값은 `list`입니다.
      - **schema** –

        [`AutomapBase.prepare.autoload_with`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.autoload_with "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 사용하여 테이블을 리플렉션할 때 리플렉션할 스키마 이름입니다. 이 이름은 [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")의 [`MetaData.reflect.schema`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect.params.schema "sqlalchemy.schema.MetaData.reflect") 매개변수에 전달됩니다. 생략하면 데이터베이스 연결에서 사용 중인 기본 스키마가 사용됩니다.

        참고

        [`AutomapBase.prepare.schema`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.schema "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수는 한 번에 하나의 스키마를 리플렉션하는 것을 지원합니다. 여러 스키마의 테이블을 포함하려면 [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 여러 번 호출하세요.

        테이블 이름 충돌을 해결하기 위한 추가 명명 규칙의 사용을 포함하여 여러 스키마 automap의 개요는 [여러 스키마로부터 매핑 생성하기](#automap-by-module) 절을 참고하세요.

        버전 2.0에 추가: [`AutomapBase.prepare()`](#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")는 직접 몇 번이든 호출하는 것을 지원하며, 이미 처리된 테이블을 추적하여 두 번 처리하지 않도록 합니다.
      - **reflection_options** –

        이 옵션 딕셔너리가 있으면 [`MetaData.reflect()`](../../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")에 전달되어, `only`와 같은 일반적인 리플렉션 전용 옵션 및/또는 `oracle_resolve_synonyms`와 같은 방언별 옵션을 제공합니다.

        버전 1.4에 추가.

***function* sqlalchemy.ext.automap.classname_for_table(*base: Type[Any]*, *tablename: str*, *table: [Table](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")*) → str**
  테이블 이름이 주어졌을 때 사용해야 하는 클래스 이름을 반환합니다.

  기본 구현은 다음과 같습니다:

  ```python
  return str(tablename)
  ```

  [`AutomapBase.prepare.classname_for_table`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.classname_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 사용하여 다른 구현을 지정할 수 있습니다.

  **매개변수:**
    - **base** – 준비를 수행하는 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스입니다.
    - **tablename** – [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 문자열 이름입니다.
    - **table** – [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 자체입니다.

  **반환:**
    문자열 클래스 이름입니다.

    참고

    Python 2에서는 클래스 이름에 사용하는 문자열이 **반드시** 유니코드가 아닌 객체, 예를 들어 `str()` 객체여야 합니다. [`Table`](../../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `.name` 어트리뷰트는 일반적으로 Python unicode의 서브클래스이므로, ASCII가 아닌 문자를 처리한 뒤 이 이름에 `str()` 함수를 적용해야 합니다.

***function* sqlalchemy.ext.automap.name_for_scalar_relationship(*base: Type[Any]*, *local_cls: Type[Any]*, *referred_cls: Type[Any]*, *constraint: [ForeignKeyConstraint](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.sql.schema.ForeignKeyConstraint")*) → str**
  스칼라 객체 참조에서 한 클래스가 다른 클래스를 참조하는 데 사용해야 하는 어트리뷰트 이름을 반환합니다.

  기본 구현은 다음과 같습니다:

  ```python
  return referred_cls.__name__.lower()
  ```

  [`AutomapBase.prepare.name_for_scalar_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.name_for_scalar_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 사용하여 다른 구현을 지정할 수 있습니다.

  **매개변수:**
    - **base** – 준비를 수행하는 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스입니다.
    - **local_cls** – 로컬 쪽에 매핑될 클래스입니다.
    - **referred_cls** – 참조하는 쪽에 매핑될 클래스입니다.
    - **constraint** – 이 관계를 생성하기 위해 검사 중인 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")입니다.

***function* sqlalchemy.ext.automap.name_for_collection_relationship(*base: Type[Any]*, *local_cls: Type[Any]*, *referred_cls: Type[Any]*, *constraint: [ForeignKeyConstraint](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.sql.schema.ForeignKeyConstraint")*) → str**
  컬렉션 참조에서 한 클래스가 다른 클래스를 참조하는 데 사용해야 하는 어트리뷰트 이름을 반환합니다.

  기본 구현은 다음과 같습니다:

  ```python
  return referred_cls.__name__.lower() + "_collection"
  ```

  [`AutomapBase.prepare.name_for_collection_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.name_for_collection_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 사용하여 다른 구현을 지정할 수 있습니다.

  **매개변수:**
    - **base** – 준비를 수행하는 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스입니다.
    - **local_cls** – 로컬 쪽에 매핑될 클래스입니다.
    - **referred_cls** – 참조하는 쪽에 매핑될 클래스입니다.
    - **constraint** – 이 관계를 생성하기 위해 검사 중인 [`ForeignKeyConstraint`](../../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")입니다.

***function* sqlalchemy.ext.automap.generate_relationship(*base: Type[Any]*, *direction: [RelationshipDirection](../internals.md#sqlalchemy.orm.RelationshipDirection "sqlalchemy.orm.RelationshipDirection")*, *return_fn: Callable[..., [Relationship](../internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")[Any]] | Callable[..., ORMBackrefArgument]*, *attrname: str*, *local_cls: Type[Any]*, *referred_cls: Type[Any]*, *kw: Any*) → [Relationship](../internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")[Any] | ORMBackrefArgument**
  매핑된 두 클래스를 대신하여 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 또는 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")를 생성합니다.

  [`AutomapBase.prepare.generate_relationship`](#sqlalchemy.ext.automap.AutomapBase.prepare.params.generate_relationship "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수를 사용하여 이 함수의 다른 구현을 지정할 수 있습니다.

  이 함수의 기본 구현은 다음과 같습니다:

  ```python
  if return_fn is backref:
      return return_fn(attrname, **kw)
  elif return_fn is relationship:
      return return_fn(referred_cls, **kw)
  else:
      raise TypeError("Unknown relationship function: %s" % return_fn)
  ```

  **매개변수:**
    - **base** – 준비를 수행하는 [`AutomapBase`](#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스입니다.
    - **direction** – 관계의 “방향”을 나타냅니다. `ONETOMANY`, `MANYTOONE`, `MANYTOMANY` 중 하나입니다.
    - **return_fn** – 관계를 생성하는 데 기본적으로 사용되는 함수입니다. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 또는 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")입니다. [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수의 결과는 두 번째 단계에서 새 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 생성하는 데 사용되므로, 사용자 정의 관계 함수를 사용한다면 사용자 정의 구현이 두 함수를 올바르게 구분하는 것이 매우 중요합니다.
    - **attrname** – 이 관계가 할당되는 어트리뷰트 이름입니다. [`generate_relationship.return_fn`](#sqlalchemy.ext.automap.generate_relationship.params.return_fn "sqlalchemy.ext.automap.generate_relationship")의 값이 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수이면, 이 이름은 역참조에 할당되는 이름입니다.
    - **local_cls** – 이 관계 또는 역참조가 로컬로 존재할 “로컬” 클래스입니다.
    - **referred_cls** – 관계 또는 역참조가 참조하는 “참조되는” 클래스입니다.
    - ****kw** – 모든 추가 키워드 인수는 함수에 전달됩니다.

  **반환:**
    [`generate_relationship.return_fn`](#sqlalchemy.ext.automap.generate_relationship.params.return_fn "sqlalchemy.ext.automap.generate_relationship") 매개변수가 지시하는 대로 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 또는 [`backref()`](../relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 구성 요소를 반환합니다.
