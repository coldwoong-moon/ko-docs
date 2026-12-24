<!-- 원문: https://docs.sqlalchemy.org/en/21/core/type_basics.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 타입 계층

SQLAlchemy는 가장 일반적인 데이터베이스 데이터 타입에 대한 추상화와 데이터 타입을 사용자 정의하는 여러 기법을 제공합니다.

데이터베이스 타입은 Python 클래스를 사용하여 표현되며, 모두 궁극적으로 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")이라는 기본 타입 클래스를 확장합니다. 데이터 타입에는 두 가지 일반적인 범주가 있으며, 각각 타입 계층 안에서 다른 방식으로 자신을 표현합니다. 개별 데이터 타입 클래스가 사용하는 범주는 “CamelCase”와 “UPPERCASE”라는 두 가지 서로 다른 명명 규칙의 사용을 바탕으로 식별할 수 있습니다.

더 보기

[Table 객체로 MetaData 설정하기](../tutorial/metadata.md#tutorial-core-metadata) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음. [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입 객체를 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 정의하는 가장 기초적인 사용법을 보여 주고, 튜토리얼 형식으로 타입 객체의 개념을 소개합니다.

## “CamelCase” 데이터 타입

기초적인 타입은 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String"), [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric"), [`Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 같은 “CamelCase” 이름을 가집니다. [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 모든 직계 서브클래스는 “CamelCase” 타입입니다. “CamelCase” 타입은 가능한 한 최대로 **데이터베이스에 독립적**입니다. 즉 어떤 데이터베이스 백엔드에서든 사용할 수 있으며, 원하는 동작을 만들기 위해 그 백엔드에 적절한 방식으로 동작합니다.

간단한 “CamelCase” 데이터 타입의 예는 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")입니다. 대부분의 백엔드에서 이 데이터 타입을 [테이블 명세](metadata.md#metadata-describing)에 사용하면 대상 백엔드에서 사용되는 `VARCHAR` 데이터베이스 타입에 대응하며, 아래 예제와 같이 데이터베이스로 문자열 값을 보내고 받습니다:

```python
from sqlalchemy import MetaData
from sqlalchemy import Table, Column, Integer, String

metadata_obj = MetaData()

user = Table(
    "user",
    metadata_obj,
    Column("user_name", String, primary_key=True),
    Column("email_address", String(60)),
)
```

[`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 정의나 전반적인 SQL 표현식에서 특정 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스를 사용할 때, 인수가 필요하지 않으면 클래스 자체로, 즉 `()`로 인스턴스화하지 않고 전달할 수 있습니다. 위의 `"email_address"` 열에 있는 길이 인수 60처럼 인수가 필요하면 타입을 인스턴스화할 수 있습니다.

백엔드별 동작을 더 많이 표현하는 또 다른 “CamelCase” 데이터 타입은 [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입입니다. 모든 데이터베이스에 있는 문자열 데이터 타입을 나타내는 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")과 달리, 모든 백엔드에 실제 “불리언” 데이터 타입이 있는 것은 아닙니다. 일부는 정수나 BIT 값 0과 1을 사용하고, 일부에는 불리언 리터럴 상수 `true`와 `false`가 있지만 다른 백엔드에는 없습니다. 이 데이터 타입의 경우 [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")은 PostgreSQL 같은 백엔드에서는 `BOOLEAN`을, MySQL 백엔드에서는 `BIT`를, Oracle Database에서는 `SMALLINT`를 렌더링할 수 있습니다. 이 타입을 사용하여 데이터베이스와 데이터를 주고받을 때는 사용 중인 방언에 따라 Python 숫자 값이나 불리언 값을 해석할 수 있습니다.

전형적인 SQLAlchemy 애플리케이션은 일반적인 경우 주로 “CamelCase” 타입을 사용하는 것이 좋을 것입니다. 이 타입들이 일반적으로 가장 좋은 기본 동작을 제공하고 모든 백엔드로 자동으로 이식될 수 있기 때문입니다.

일반적인 “CamelCase” 데이터 타입 집합의 레퍼런스는 아래의 [범용 “CamelCase” 타입](#types-generic)에 있습니다.

## “UPPERCASE” 데이터 타입

“CamelCase” 타입과 대조되는 것이 “UPPERCASE” 데이터 타입입니다. 이 데이터 타입은 항상 특정 “CamelCase” 데이터 타입에서 상속되며, 항상 **정확한** 데이터 타입을 나타냅니다. “UPPERCASE” 데이터 타입을 사용하면, 현재 백엔드가 지원하는지와 관계없이 타입의 이름이 항상 주어진 그대로 렌더링됩니다. 따라서 SQLAlchemy 애플리케이션에서 “UPPERCASE” 타입을 사용한다는 것은 특정 데이터 타입이 필요함을 나타내며, 이는 추가 단계를 밟지 않으면 애플리케이션이 보통 그 타입을 주어진 그대로 사용하는 백엔드로 제한됨을 뜻합니다. UPPERCASE 타입의 예로는 [`VARCHAR`](#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR"), [`NUMERIC`](#sqlalchemy.types.NUMERIC "sqlalchemy.types.NUMERIC"), [`INTEGER`](#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER"), [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")가 있으며, 이들은 각각 앞서 언급한 “CamelCase” 타입 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String"), [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric"), [`Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")에서 직접 상속합니다.

`sqlalchemy.types`에 포함된 “UPPERCASE” 데이터 타입은 보통 적어도 두 개 이상의 백엔드에서 사용할 수 있을 것으로 기대되는 일반적인 SQL 타입입니다.

일반적인 “UPPERCASE” 데이터 타입 집합의 레퍼런스는 아래의 [SQL 표준 및 여러 벤더의 “UPPERCASE” 타입](#types-sqlstandard)에 있습니다.

## 백엔드별 “UPPERCASE” 데이터 타입

대부분의 데이터베이스에는 그 데이터베이스에만 완전히 고유하거나 그 데이터베이스에 고유한 추가 인수를 더한 자체 데이터 타입도 있습니다. 이런 데이터 타입의 경우 특정 SQLAlchemy 방언이, 다른 백엔드에 상응하는 것이 없는 SQL 타입에 대한 **백엔드별** “UPPERCASE” 데이터 타입을 제공합니다. 백엔드별 대문자 데이터 타입의 예로는 PostgreSQL의 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB"), SQL Server의 [`IMAGE`](../dialects/mssql.md#sqlalchemy.dialects.mssql.IMAGE "sqlalchemy.dialects.mssql.IMAGE"), MySQL의 [`TINYTEXT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TINYTEXT "sqlalchemy.dialects.mysql.TINYTEXT")가 있습니다.

특정 백엔드에는 `sqlalchemy.types` 모듈에 있는 것과 같은 “UPPERCASE” 데이터 타입에서 사용할 수 있는 인수를 확장하는 “UPPERCASE” 데이터 타입도 포함될 수 있습니다. 예를 들어 MySQL 문자열 데이터 타입을 만들 때 `charset`이나 `national` 같은 MySQL 전용 인수를 지정하고 싶을 수 있으며, 이들은 MySQL 버전의 [`VARCHAR`](../dialects/mysql.md#sqlalchemy.dialects.mysql.VARCHAR "sqlalchemy.dialects.mysql.VARCHAR")에서 MySQL 전용 매개변수 [`VARCHAR.charset`](../dialects/mysql.md#sqlalchemy.dialects.mysql.VARCHAR.params.charset "sqlalchemy.dialects.mysql.VARCHAR")과 [`VARCHAR.national`](../dialects/mysql.md#sqlalchemy.dialects.mysql.VARCHAR.params.national "sqlalchemy.dialects.mysql.VARCHAR")로 사용할 수 있습니다.

백엔드별 타입의 API 문서는 [방언](../dialects/index.md#dialect-toplevel)에 나열된 방언별 문서에 있습니다.

## 여러 백엔드에서 “UPPERCASE” 타입과 백엔드별 타입 사용하기

“UPPERCASE” 타입과 “CamelCase” 타입의 존재를 살펴보면, 해당 백엔드를 사용할 때만 백엔드별 옵션을 위해 “UPPERCASE” 데이터 타입을 사용하는 방법이라는 자연스러운 사용 사례로 이어집니다. 데이터베이스에 독립적인 “CamelCase” 체계와 백엔드별 “UPPERCASE” 체계를 묶으려면, 특정 백엔드에서 특정 동작으로 작업하도록 타입을 함께 **합성**하는 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드를 사용합니다.

예를 들어 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String") 데이터 타입을 사용하되, 테이블이 MySQL이나 MariaDB에 생성될 때는 [`VARCHAR`](../dialects/mysql.md#sqlalchemy.dialects.mysql.VARCHAR "sqlalchemy.dialects.mysql.VARCHAR")의 [`VARCHAR.charset`](../dialects/mysql.md#sqlalchemy.dialects.mysql.VARCHAR.params.charset "sqlalchemy.dialects.mysql.VARCHAR") 매개변수를 사용하려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 아래와 같이 사용할 수 있습니다:

```python
from sqlalchemy import MetaData
from sqlalchemy import Table, Column, Integer, String
from sqlalchemy.dialects.mysql import VARCHAR

metadata_obj = MetaData()

user = Table(
    "user",
    metadata_obj,
    Column("user_name", String(100), primary_key=True),
    Column(
        "bio",
        String(255).with_variant(VARCHAR(255, charset="utf8"), "mysql", "mariadb"),
    ),
)
```

위의 테이블 정의에서 `"bio"` 열은 모든 백엔드에서 문자열 동작을 가집니다. 대부분의 백엔드에서는 DDL에 `VARCHAR`로 렌더링됩니다. 그러나 MySQL과 MariaDB(`mysql`이나 `mariadb`로 시작하는 데이터베이스 URL로 나타냄)에서는 `VARCHAR(255) CHARACTER SET utf8`로 렌더링됩니다.

더 보기

[`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") - 추가 사용 예제와 참고 사항

## 범용 “CamelCase” 타입

범용 타입은 특정 타입의 Python 데이터를 읽고, 쓰고, 저장할 수 있는 열을 지정합니다. SQLAlchemy는 `CREATE TABLE` 문을 내보낼 때 대상 데이터베이스에서 사용할 수 있는 가장 적합한 데이터베이스 열 타입을 선택합니다. `VARCHAR`처럼 `CREATE TABLE`에서 어떤 열 타입이 내보내지는지 완전히 제어하려면 [SQL 표준 및 여러 벤더의 “UPPERCASE” 타입](#types-sqlstandard)와 이 장의 다른 섹션을 참고하세요.

| 객체 이름 | 설명 |
| --- | --- |
| [BigInteger](#sqlalchemy.types.BigInteger) | 더 큰 `int` 정수를 위한 타입입니다. |
| [Boolean](#sqlalchemy.types.Boolean) | bool 데이터 타입입니다. |
| [Date](#sqlalchemy.types.Date) | `datetime.date()` 객체를 위한 타입입니다. |
| [DateTime](#sqlalchemy.types.DateTime) | `datetime.datetime()` 객체를 위한 타입입니다. |
| [Double](#sqlalchemy.types.Double) | 배정밀도 `FLOAT` 부동소수점 타입을 위한 타입입니다. |
| [Enum](#sqlalchemy.types.Enum) | 범용 Enum 타입입니다. |
| [Float](#sqlalchemy.types.Float) | `FLOAT`나 `REAL` 같은 부동소수점 타입을 나타내는 타입입니다. |
| [Integer](#sqlalchemy.types.Integer) | `int` 정수를 위한 타입입니다. |
| [Interval](#sqlalchemy.types.Interval) | `datetime.timedelta()` 객체를 위한 타입입니다. |
| [LargeBinary](#sqlalchemy.types.LargeBinary) | 큰 바이너리 바이트 데이터를 위한 타입입니다. |
| [MatchType](#sqlalchemy.types.MatchType) | MATCH 연산자의 반환 타입을 가리킵니다. |
| [Numeric](#sqlalchemy.types.Numeric) | `NUMERIC`, `FLOAT`, `DECIMAL` 및 다른 변형 같은 정수가 아닌 숫자 타입의 기본 클래스입니다. |
| [NumericCommon](#sqlalchemy.types.NumericCommon) | [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입과 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입의 공통 믹스인입니다. |
| [PickleType](#sqlalchemy.types.PickleType) | pickle을 사용하여 직렬화되는 Python 객체를 담습니다. |
| [SchemaType](#sqlalchemy.types.SchemaType) | 스키마 수준 DDL을 타입과 연관시킬 수 있게 하는 기능을 타입에 추가합니다. |
| [SmallInteger](#sqlalchemy.types.SmallInteger) | 더 작은 `int` 정수를 위한 타입입니다. |
| [String](#sqlalchemy.types.String) | 모든 문자열 타입과 문자 타입의 기본 클래스입니다. |
| [Text](#sqlalchemy.types.Text) | 가변 크기 문자열 타입입니다. |
| [Time](#sqlalchemy.types.Time) | `datetime.time()` 객체를 위한 타입입니다. |
| [Unicode](#sqlalchemy.types.Unicode) | 가변 길이 유니코드 문자열 타입입니다. |
| [UnicodeText](#sqlalchemy.types.UnicodeText) | 길이 제한이 없는 유니코드 문자열 타입입니다. |
| [Uuid](#sqlalchemy.types.Uuid) | 데이터베이스에 독립적인 UUID 데이터 타입을 나타냅니다. |

***class* sqlalchemy.types.BigInteger**
  *상속 원본*: [`sqlalchemy.types.Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer")

  더 큰 `int` 정수를 위한 타입입니다.

  보통 DDL에서 `BIGINT`를 생성하며, 그 외에는 Python 쪽에서 일반 [`Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer")처럼 동작합니다.

***class* sqlalchemy.types.Boolean**
  *상속 원본*: [`sqlalchemy.types.SchemaType`](#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType"), `sqlalchemy.types.Emulated`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  bool 데이터 타입입니다.

  [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")은 보통 DDL 쪽에서 BOOLEAN이나 SMALLINT를 사용하고, Python 쪽에서는 `True`나 `False`를 다룹니다.

  [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입에는 현재 저장되는 값이 단순한 참/거짓 값임을 보장하는 두 수준의 검사가 있습니다. 모든 백엔드에서 매개변수 값으로는 Python 값 `None`, `True`, `False`, `1` 또는 `0`만 허용됩니다. “네이티브 불리언” 데이터 타입을 지원하지 않는 백엔드에는 대상 열에 CHECK 제약 조건도 생성하는 옵션이 있습니다

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Boolean.__init__)() | Boolean을 생성합니다. |
  | [bind_processor](#sqlalchemy.types.Boolean.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [literal_processor](#sqlalchemy.types.Boolean.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.Boolean.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.Boolean.python_type) |  |
  | [result_processor](#sqlalchemy.types.Boolean.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***method* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)__init__(*create_constraint: bool = False*, *name: str | None = None*, *_create_events: bool = True*, *_adapted_from: [SchemaType](#sqlalchemy.types.SchemaType "sqlalchemy.sql.sqltypes.SchemaType") | None = None*)**
    Boolean을 생성합니다.

    **매개변수:**
      - **create_constraint** –

        기본값은 False입니다. 불리언이 int/smallint로 생성되는 경우, 값이 1 또는 0임을 보장하는 CHECK 제약 조건도 테이블에 생성합니다.

        참고

        스키마 관리 문제를 지원하기 위해 CHECK 제약 조건에 명시적인 이름을 두는 것을 강력히 권장합니다. [`Boolean.name`](#sqlalchemy.types.Boolean.params.name "sqlalchemy.types.Boolean") 매개변수를 설정하거나 적절한 명명 규칙을 설정하여 이름을 정할 수 있습니다. 배경은 [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions)를 참고하세요.

        버전 1.4에서 변경: - this flag now defaults to False, meaning
        no CHECK constraint is generated for a non-native enumerated
        type.
      - **name** – CHECK 제약 조건이 생성되는 경우 제약 조건의 이름을 지정합니다.

  ***method* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)bind_processor(*dialect*)**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***method* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 30***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)python_type**

  ***method* [`sqlalchemy.types.Boolean.`](#sqlalchemy.types.Boolean)result_processor(*dialect*, *coltype*)**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

***class* sqlalchemy.types.Date**
  *상속 원본*: `sqlalchemy.types._RenderISO8601NoT`, `sqlalchemy.types.HasExpressionLookup`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `datetime.date()` 객체를 위한 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [get_dbapi_type](#sqlalchemy.types.Date.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [literal_processor](#sqlalchemy.types.Date.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.Date.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.Date.python_type) |  |

  ***method* [`sqlalchemy.types.Date.`](#sqlalchemy.types.Date)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.types.Date.`](#sqlalchemy.types.Date)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.Date.`](#sqlalchemy.types.Date)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 2074***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.Date.`](#sqlalchemy.types.Date)python_type**

***class* sqlalchemy.types.DateTime**
  *상속 원본*: `sqlalchemy.types._RenderISO8601NoT`, `sqlalchemy.types.HasExpressionLookup`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `datetime.datetime()` 객체를 위한 타입입니다.

  날짜 타입과 시간 타입은 Python `datetime` 모듈의 객체를 반환합니다. SQLite라는 주목할 만한 예외를 제외하면 대부분의 DBAPI에는 datetime 모듈에 대한 내장 지원이 있습니다. SQLite의 경우 날짜 타입과 시간 타입은 문자열로 저장되며, 행이 반환될 때 다시 datetime 객체로 변환됩니다.

  datetime 타입 안의 시간 표현과 관련하여, 일부 백엔드에는 시간대 지원과 소수 초 지원 같은 추가 옵션이 있습니다. 소수 초에는 [`TIME`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TIME "sqlalchemy.dialects.mysql.TIME") 같은 방언별 데이터 타입을 사용하세요. 시간대 지원에는 방언별 데이터 타입 객체를 사용하지 않더라도 적어도 [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 사용하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.DateTime.__init__)() | 새 [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다. |
  | [get_dbapi_type](#sqlalchemy.types.DateTime.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [literal_processor](#sqlalchemy.types.DateTime.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.DateTime.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.DateTime.python_type) |  |

  ***method* [`sqlalchemy.types.DateTime.`](#sqlalchemy.types.DateTime)__init__(*timezone: bool = False*)**
    새 [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다.

    **매개변수:**
      **timezone** – 불리언입니다. **기본 날짜/시간 저장 타입에서만** 사용할 수 있는 경우, datetime 타입이 시간대 지원을 활성화해야 함을 나타냅니다. 이 플래그를 사용할 때는 [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 직접 사용하는 것이 좋습니다. Oracle Database 같은 일부 데이터베이스에는 시간대를 지원하는 TIMESTAMP 데이터 타입과 구별되는 별도의 범용 날짜/시간 저장 타입이 있기 때문입니다.

  ***method* [`sqlalchemy.types.DateTime.`](#sqlalchemy.types.DateTime)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.types.DateTime.`](#sqlalchemy.types.DateTime)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.DateTime.`](#sqlalchemy.types.DateTime)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 2074***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.DateTime.`](#sqlalchemy.types.DateTime)python_type**

***class* sqlalchemy.types.Enum**
  *상속 원본*: [`sqlalchemy.types.String`](#sqlalchemy.types.String "sqlalchemy.types.String"), [`sqlalchemy.types.SchemaType`](#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType"), `sqlalchemy.types.Emulated`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  범용 Enum 타입입니다.

  [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입은 열이 제약되는 가능한 문자열 값의 집합을 제공합니다.

  [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입은 백엔드의 네이티브 “ENUM” 타입을 사용할 수 있으면 사용하고, 그렇지 않으면 VARCHAR 데이터 타입을 사용합니다. VARCHAR(이른바 “비네이티브”) 변형이 만들어질 때 CHECK 제약 조건을 자동으로 만드는 옵션도 있습니다. [`Enum.create_constraint`](#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 플래그를 참고하세요.

  [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입은 읽기 작업과 쓰기 작업 모두에서 문자열 값에 대한 Python 내 유효성 검사도 제공합니다. 결과 집합에서 데이터베이스의 값을 읽을 때 문자열 값은 항상 가능한 값의 목록과 대조하여 확인하며, 일치하는 항목이 없으면 `LookupError`가 발생합니다. SQL 문 안에서 데이터베이스에 일반 문자열로 값을 전달할 때, [`Enum.validate_strings`](#sqlalchemy.types.Enum.params.validate_strings "sqlalchemy.types.Enum") 매개변수가 True로 설정되어 있으면 주어진 가능한 값의 목록에 없는 모든 문자열 값에 대해 `LookupError`가 발생합니다. 이는 열거된 값에 대한 LIKE 표현식의 사용(흔하지 않은 사용 사례)에 영향을 준다는 점에 유의하세요.

  열거된 값의 원천은 문자열 값의 목록이거나, PEP 435를 준수하는 열거형 클래스일 수 있습니다. [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입의 목적상 이 클래스는 `__members__` 메서드만 제공하면 됩니다.

  열거형 클래스를 사용할 때는 일반 문자열 열거형의 경우처럼 문자열이 아니라 열거된 객체가 입력과 출력 모두에 사용됩니다:

  ```python
  import enum
  from sqlalchemy import Enum

  class MyEnum(enum.Enum):
      one = 1
      two = 2
      three = 3

  t = Table("data", MetaData(), Column("value", Enum(MyEnum)))

  connection.execute(t.insert(), {"value": MyEnum.two})
  assert connection.scalar(t.select()) is MyEnum.two
  ```

  위에서는 각 요소의 문자열 이름, 예를 들어 “one”, “two”, “three”가 데이터베이스에 저장됩니다. 여기서 정수로 나타낸 Python Enum의 값은 사용되지 **않습니다**. 따라서 각 열거형의 값은 저장할 수 있는지와 관계없이 임의 종류의 Python 객체일 수 있습니다.

  이름이 아니라 값을 저장하려면 [`Enum.values_callable`](#sqlalchemy.types.Enum.params.values_callable "sqlalchemy.types.Enum") 매개변수를 사용할 수 있습니다. 이 매개변수의 값은 사용자가 제공하는 콜러블이며, PEP 435를 준수하는 열거형 클래스와 함께 사용하도록 의도되었고 저장할 문자열 값의 리스트를 반환합니다. 문자열 값을 사용하는 간단한 열거형에는 `lambda x: [e.value for e in x]` 같은 콜러블로 충분합니다.

  더 보기

  [타입 맵에서 Python Enum 또는 pep-586 Literal 타입 사용하기](../orm/declarative_tables.md#orm-declarative-mapped-column-enums) - ORM의 [ORM Annotated Declarative](../orm/declarative_tables.md#orm-declarative-mapped-column) 기능과 함께 [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입을 사용하는 것에 관한 배경 설명.

  [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") - 추가 기능이 있는 PostgreSQL 전용 타입.

  [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM") - MySQL 전용 타입

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Enum.__init__)() | 열거형을 생성합니다. |
  | [create](#sqlalchemy.types.Enum.create)() | 해당하는 경우 이 타입에 대한 CREATE DDL을 내보냅니다. |
  | [drop](#sqlalchemy.types.Enum.drop)() | 해당하는 경우 이 타입에 대한 DROP DDL을 내보냅니다. |

  ***method* [`sqlalchemy.types.Enum.`](#sqlalchemy.types.Enum)__init__(enums: str | Type[Enum]*, *kw: Any*) → None**
    열거형을 생성합니다.

    특정 백엔드에 적용되지 않는 키워드 인수는 그 백엔드에서 무시됩니다.

    **매개변수:**
      - ***enums** – PEP 435를 준수하는 열거형 정확히 하나, 또는 하나 이상의 문자열 레이블입니다.
      - **create_constraint** –

        기본값은 False입니다. 네이티브가 아닌 열거형을 생성할 때 유효한 값에 대한 CHECK 제약 조건도 데이터베이스에 만듭니다.

        참고

        스키마 관리 문제를 지원하기 위해 CHECK 제약 조건에 명시적인 이름을 두는 것을 강력히 권장합니다. [`Enum.name`](#sqlalchemy.types.Enum.params.name "sqlalchemy.types.Enum") 매개변수를 설정하거나 적절한 명명 규칙을 설정하여 이름을 정할 수 있습니다. 배경은 [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions)를 참고하세요.

        버전 1.4에서 변경: - this flag now defaults to False, meaning
        no CHECK constraint is generated for a non-native enumerated
        type.
      - **metadata** –

        이 타입을 `MetaData` 객체와 직접 연관시킵니다. 대상 데이터베이스에 독립적인 스키마 구성 요소로 존재하는 타입(PostgreSQL)의 경우, 이 타입은 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 작업과 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all") 작업 안에서 생성되고 삭제됩니다. 타입이 어떤 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와도 연관되어 있지 않으면, 처음 사용된 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 자동으로 연관됩니다. 타입은 존재 여부를 확인한 뒤 그 타입을 사용하는 테이블이 생성될 때 생성됩니다. 타입은 연관된 메타데이터에 대해 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")이 호출될 때에만 삭제됩니다.

        버전 2.1에서 변경: [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM"), [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 같은 이름 있는 타입은 이제 처음에 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과만 연관된 경우에도 연관된 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 스키마를 자동으로 상속합니다.

        [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체의 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수 값이 설정되어 있고 명시적인 값이 달리 제공되지 않으면, 그 값이 이 객체의 [`Enum.schema`](#sqlalchemy.types.Enum.params.schema "sqlalchemy.types.Enum") 기본값으로 사용됩니다.

        버전 2.1에서 변경: 메타데이터 객체가 제공되지 않으면 [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum")은 처음 사용된 `Table`의 메타데이터와 자신을 연관시킵니다.
      - **name** – 이 타입의 이름입니다. PostgreSQL과, 타입이나 그 타입을 사용하는 테이블을 생성하기 위해 명시적으로 이름을 지정한 타입이나 제약 조건이 필요한 향후 지원될 모든 데이터베이스에서 필수입니다. PEP 435 열거형 클래스를 사용한 경우 기본적으로 그 이름(소문자로 변환됨)이 사용됩니다.
      - **create_type** –

        기본값은 True입니다. 이 매개변수는 PostgreSQL처럼 타입을 사용하는 테이블과 별도로 생성되고 삭제되는, 명시적으로 이름을 지정한 타입을 사용하는 백엔드에만 적용됩니다. 부모 테이블이 생성될 때, 선택적으로 타입의 존재 여부를 확인한 뒤 `CREATE TYPE`을 내보내야 함을 나타냅니다. 이 매개변수는 PostgreSQL 전용 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 데이터 타입에 있는 같은 이름의 매개변수와 동등합니다.

        > 버전 2.1에 추가: - The dialect agnostic [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum") class
        > now includes the same [`Enum.create_type`](#sqlalchemy.types.Enum.params.create_type "sqlalchemy.types.Enum") parameter that
        > was already available on the PostgreSQL native
        > [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") implementation.
      - **native_enum** – 사용할 수 있으면 데이터베이스의 네이티브 ENUM 타입을 사용합니다. 기본값은 True입니다. False이면 모든 백엔드에서 VARCHAR + 체크 제약 조건을 사용합니다. False이면 VARCHAR 길이를 [`Enum.length`](#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum")로 제어할 수 있습니다. 현재 native_enum=True이면 “length”는 무시됩니다.
      - **length** –

        네이티브가 아닌 열거형 데이터 타입을 사용할 때 VARCHAR의 사용자 정의 길이를 지정할 수 있게 합니다. 기본적으로 가장 긴 값의 길이를 사용합니다.

        버전 2.0.0에서 변경: 열거형 데이터 타입에 `VARCHAR`를 사용하는 백엔드에서, [`Enum.length`](#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 매개변수는 [`Enum.native_enum`](#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum") 매개변수와 관계없이 `VARCHAR` 렌더링에 무조건 사용됩니다.
      - **schema** –

        이 타입의 스키마 이름입니다. 대상 데이터베이스에 독립적인 스키마 구성 요소로 존재하는 타입(PostgreSQL)의 경우, 이 매개변수는 타입이 있는 이름 있는 스키마를 지정합니다.

        존재하지 않으면, 사용 중단된 [`Enum.inherit_schema`](#sqlalchemy.types.Enum.params.inherit_schema "sqlalchemy.types.Enum") 매개변수가 `True`로 설정되지 않은 한, [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 [`MetaData.schema`](metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수가 포함되어 있으면 거기에서 스키마 이름을 가져옵니다.
      - **quote** – 타입 이름에 대한 명시적인 따옴표 사용 설정을 지정합니다.
      - **inherit_schema** –

        `True`이면 소유하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 “schema”가 이 [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 “schema” 어트리뷰트로 복사됩니다.

        버전 2.1부터 폐지됨: [`Enum.inherit_schema`](#sqlalchemy.types.Enum.params.inherit_schema "sqlalchemy.types.Enum") 매개변수의 설정은 사용 중단되었습니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 스키마를 사용하는 기본 동작을 원하지 않으면 스키마를 직접 제공하세요.
      - **validate_strings** – True이면 SQL 문에서 데이터베이스에 전달되는 문자열 값이 열거된 값의 목록에 비추어 유효한지 확인합니다. 인식되지 않는 값은 `LookupError`를 발생시킵니다.
      - **values_callable** – PEP 435를 준수하는 열거형이 전달되며, 저장할 문자열 값의 리스트를 반환해야 하는 콜러블입니다. 열거형의 이름 대신 문자열 값을 데이터베이스에 저장하는 것 같은 대안적인 사용을 가능하게 합니다. 콜러블은 Enum의 `__member__` 어트리뷰트를 반복할 때와 같은 순서로 저장할 값을 반환해야 합니다. 예: `lambda x: [i.value for i in x]`.
      - **sort_key_function** – Python `sorted()` 내장 함수의 “key” 인수로 사용할 수 있는 Python 콜러블입니다. SQLAlchemy ORM은 매핑된 기본 키 열이 어떤 방식으로든 정렬 가능해야 한다고 요구합니다. Python 3 `Enum` 객체처럼 정렬할 수 없는 열거형 객체를 사용할 때, 이 매개변수를 사용하여 객체의 기본 정렬 키 함수를 설정할 수 있습니다. 기본적으로 열거형의 데이터베이스 값이 정렬 함수로 사용됩니다.
      - **omit_aliases** –

        true이면 PEP 435 열거형에서 별칭을 제거하는 불리언입니다. 기본값은 `True`입니다.

        버전 2.0에서 변경: 이 매개변수의 기본값은 이제 True입니다.

  ***method* [`sqlalchemy.types.Enum.`](#sqlalchemy.types.Enum)create(*bind: _CreateDropBind*, *checkfirst: bool = False*) → None**
    *상속 원본*: [`SchemaType`](#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")의 [`SchemaType.create()`](#sqlalchemy.types.SchemaType.create "sqlalchemy.types.SchemaType.create") 메서드

    해당하는 경우 이 타입에 대한 CREATE DDL을 내보냅니다.

  ***method* [`sqlalchemy.types.Enum.`](#sqlalchemy.types.Enum)drop(*bind: _CreateDropBind*, *checkfirst: bool = False*) → None**
    *상속 원본*: [`SchemaType`](#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")의 [`SchemaType.drop()`](#sqlalchemy.types.SchemaType.drop "sqlalchemy.types.SchemaType.drop") 메서드

    해당하는 경우 이 타입에 대한 DROP DDL을 내보냅니다.

***class* sqlalchemy.types.Double**
  *상속 원본*: [`sqlalchemy.types.Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")

  배정밀도 `FLOAT` 부동소수점 타입을 위한 타입입니다.

  보통 DDL에서 `DOUBLE`이나 `DOUBLE_PRECISION`을 생성하며, 그 외에는 Python 쪽에서 일반 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")처럼 동작합니다.

  버전 2.0에 추가.

***class* sqlalchemy.types.Float**
  *상속 원본*: [`sqlalchemy.types.NumericCommon`](#sqlalchemy.types.NumericCommon "sqlalchemy.types.NumericCommon"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `FLOAT`나 `REAL` 같은 부동소수점 타입을 나타내는 타입입니다.

  [`Float.asdecimal`](#sqlalchemy.types.Float.params.asdecimal "sqlalchemy.types.Float") 플래그가 `True`로 설정되지 않은 한 이 타입은 기본적으로 Python `float` 객체를 반환하며, 설정된 경우에는 `decimal.Decimal` 객체로 강제 변환됩니다.

  [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입에 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float")이 제공되지 않으면 일부 백엔드는 이 타입을 8바이트 / 64비트 부동소수점 데이터 타입으로 컴파일할 수 있습니다. 4바이트 / 32비트 부동소수점 데이터 타입을 사용하려면 보통 24 이하의 정밀도를 제공하거나 [`REAL`](#sqlalchemy.types.REAL "sqlalchemy.types.REAL") 타입을 사용할 수 있습니다. 이는 타입을 `DOUBLE PRECISION`의 별칭인 `FLOAT`로 렌더링하는 PostgreSQL 방언과 MSSQL 방언의 경우인 것으로 알려져 있습니다. 다른 서드파티 방언도 비슷하게 동작할 수 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Float.__init__)() | Float을 생성합니다. |
  | [result_processor](#sqlalchemy.types.Float.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***method* [`sqlalchemy.types.Float.`](#sqlalchemy.types.Float)__init__(*precision: int | None = None*, *asdecimal: bool = False*, *decimal_return_scale: int | None = None*)**
    Float을 생성합니다.

    **매개변수:**
      - **precision** –

        DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다. 백엔드는 범용 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 이 정밀도가 자릿수를 나타내도록 보장하려고 **해야 합니다**.

        참고

        Oracle Database 백엔드의 경우, Oracle Database가 소수 자릿수로 지정한 부동소수점 정밀도를 지원하지 않으므로 DDL을 렌더링할 때 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 매개변수를 받지 않습니다. 대신 Oracle Database 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하고 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT") 매개변수를 지정하세요. 이는 SQLAlchemy 버전 2.0에서 새로 추가되었습니다.

        Oracle Database의 이진 정밀도를 별도로 지정하는, 데이터베이스에 독립적인 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")을 만들려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 다음과 같이 사용하세요:

        ```python
        from sqlalchemy import Column
        from sqlalchemy import Float
        from sqlalchemy.dialects import oracle

        Column(
            "float_data",
            Float(5).with_variant(oracle.FLOAT(binary_precision=16), "oracle"),
        )
        ```
      - **asdecimal** – [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 플래그와 같지만 기본값이 `False`입니다. 이 플래그를 `True`로 설정하면 부동소수점 변환이 일어난다는 점에 유의하세요.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. “스케일”을 포함하는 MySQL 부동소수점 타입은 달리 지정하지 않으면 “스케일”을 decimal_return_scale의 기본값으로 사용한다는 점에 유의하세요.

  ***method* [`sqlalchemy.types.Float.`](#sqlalchemy.types.Float)result_processor(*dialect*, *coltype*)**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

***class* sqlalchemy.types.Integer**
  *상속 원본*: `sqlalchemy.types.HasExpressionLookup`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `int` 정수를 위한 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [get_dbapi_type](#sqlalchemy.types.Integer.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [literal_processor](#sqlalchemy.types.Integer.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.Integer.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.Integer.python_type) |  |

  ***method* [`sqlalchemy.types.Integer.`](#sqlalchemy.types.Integer)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.types.Integer.`](#sqlalchemy.types.Integer)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.Integer.`](#sqlalchemy.types.Integer)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 1562***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.Integer.`](#sqlalchemy.types.Integer)python_type**

***class* sqlalchemy.types.Interval**
  *상속 원본*: `sqlalchemy.types.Emulated`, `sqlalchemy.types._AbstractInterval`, [`sqlalchemy.types.TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")

  `datetime.timedelta()` 객체를 위한 타입입니다.

  Interval 타입은 `datetime.timedelta` 객체를 다룹니다. PostgreSQL과 Oracle Database에서는 네이티브 `INTERVAL` 타입을 사용합니다. 다른 데이터베이스에서는 값이 “epoch”(1970년 1월 1일)를 기준으로 한 날짜로 저장됩니다.

  `Interval` 타입은 현재 구간 타입을 네이티브로 지원하지 않는 플랫폼에서 날짜 연산을 제공하지 않는다는 점에 유의하세요. 이런 연산은 보통 표현식 양쪽의 변환(양쪽을 먼저 정수 epoch 값으로 변환하는 등)이 필요하며, 이는 현재 수동 절차입니다([`expression.func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")를 통하는 등).

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Interval.__init__)() | Interval 객체를 생성합니다. |
  | [adapt_to_emulated](#sqlalchemy.types.Interval.adapt_to_emulated)() | impl 클래스가 주어지면 “에뮬레이션”을 가정하고 이 타입을 impl에 맞게 조정합니다. |
  | [bind_processor](#sqlalchemy.types.Interval.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [cache_ok](#sqlalchemy.types.Interval.cache_ok) | 이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다. |
  | [coerce_compared_value](#sqlalchemy.types.Interval.coerce_compared_value)() | 표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다. |
  | [comparator_factory](#sqlalchemy.types.Interval.comparator_factory) | [`Comparator`](#sqlalchemy.types.Interval.Comparator "sqlalchemy.sql.sqltypes.Interval.Comparator")의 별칭 |
  | [impl](#sqlalchemy.types.Interval.impl) | [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.sql.sqltypes.DateTime")의 별칭 |
  | [python_type](#sqlalchemy.types.Interval.python_type) |  |
  | [result_processor](#sqlalchemy.types.Interval.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`, `sqlalchemy.types.Comparator`

  ***method* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)__init__(*native: bool = True*, *second_precision: int | None = None*, *day_precision: int | None = None*)**
    Interval 객체를 생성합니다.

    **매개변수:**
      - **native** – True이면 지원되는 경우(현재 PostgreSQL, Oracle Database) 데이터베이스가 제공하는 실제 INTERVAL 타입을 사용합니다. 그렇지 않으면 구간 데이터를 관계없이 epoch 값으로 나타냅니다.
      - **second_precision** – “소수 초 정밀도” 매개변수를 지원하는 네이티브 구간 타입, 즉 Oracle Database와 PostgreSQL에 사용합니다
      - **day_precision** – “일 정밀도” 매개변수를 지원하는 네이티브 구간 타입, 즉 Oracle Database에 사용합니다.

  ***method* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)adapt_to_emulated(*impltype*, *kw*)**
    impl 클래스가 주어지면 “에뮬레이션”을 가정하고 이 타입을 impl에 맞게 조정합니다.

    impl도 이 타입의 “에뮬레이션된” 버전이어야 하며, 대부분 이 타입 자체와 같은 클래스입니다.

    예: sqltypes.Enum은 Enum 클래스로 조정됩니다.

  ***method* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[dt.timedelta]**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***attribute* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)cache_ok*: bool | None* *= True***
    이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다.

    기본값 `None`은 경고를 내보낸 다음 이 타입을 포함하는 문의 캐싱을 허용하지 않습니다. 경고 없이 이 타입을 사용하는 문이 전혀 캐시되지 않게 하려면 `False`로 설정하세요. `True`로 설정하면 객체의 클래스와 상태에서 선택된 요소가 캐시 키의 일부로 사용됩니다. 예를 들어 다음과 같은 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면:

    ```python
    class MyType(TypeDecorator):
        impl = String

        cache_ok = True

        def __init__(self, choices):
            self.choices = tuple(choices)
            self.internal_only = True
    ```

    위 타입의 캐시 키는 다음과 동등합니다:

    ```python
    >>> MyType(["a", "b", "c"])._static_cache_key
    (<class '__main__.MyType'>, ('choices', ('a', 'b', 'c')))
    ```

    캐싱 체계는 타입에서 `__init__()` 메서드의 매개변수 이름에 대응하는 어트리뷰트를 추출합니다. 위에서 “choices” 어트리뷰트는 캐시 키의 일부가 되지만, “internal_only”라는 매개변수가 없으므로 “internal_only”는 캐시 키의 일부가 되지 않습니다.

    캐시할 수 있는 요소의 요구 사항은 해시 가능해야 한다는 것과, 주어진 캐시 값에 대해 이 타입을 사용하는 표현식에 매번 같은 SQL이 렌더링됨을 나타내야 한다는 것입니다.

    딕셔너리, 집합, 리스트처럼 해시할 수 없는 구조를 참조하는 데이터 타입을 수용하기 위해, 인수 이름에 대응하는 이름의 어트리뷰트에 해시 가능한 구조를 할당하여 이런 객체를 “캐시 가능하게” 만들 수 있습니다. 예를 들어 조회 값의 딕셔너리를 받는 데이터 타입은 이를 정렬된 튜플의 시퀀스로 공개할 수 있습니다. 이전에 캐시할 수 없던 타입이 다음과 같다고 합시다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        this is the non-cacheable version, as "self.lookup" is not
        hashable.

        """

        def __init__(self, lookup):
            self.lookup = lookup

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self.lookup" ...
    ```

    여기서 “lookup”은 딕셔너리입니다. 이 타입은 캐시 키를 생성할 수 없습니다:

    ```python
    >>> type_ = LookupType({"a": 10, "b": 20})
    >>> type_._static_cache_key
    <stdin>:1: SAWarning: UserDefinedType LookupType({'a': 10, 'b': 20}) will not
    produce a cache key because the ``cache_ok`` flag is not set to True.
    Set this flag to True if this type object's state is safe to use
    in a cache key, or False to disable this warning.
    symbol('no_cache')
    ```

    그런 캐시 키를 **실제로** 설정하더라도 사용할 수 없습니다. 안에 딕셔너리가 들어 있는 튜플 구조를 얻게 되는데, Python 딕셔너리는 해시할 수 없으므로 이는 SQLAlchemy의 문 캐시 같은 “캐시 딕셔너리”에서 키로 사용할 수 없습니다:

    ```python
    >>> # set cache_ok = True
    >>> type_.cache_ok = True

    >>> # this is the cache key it would generate
    >>> key = type_._static_cache_key
    >>> key
    (<class '__main__.LookupType'>, ('lookup', {'a': 10, 'b': 20}))

    >>> # however this key is not hashable, will fail when used with
    >>> # SQLAlchemy statement cache
    >>> some_cache = {key: "some sql value"}
    Traceback (most recent call last): File "<stdin>", line 1,
    in <module> TypeError: unhashable type: 'dict'
    ```

    “.lookup” 어트리뷰트에 튜플로 이루어진 정렬된 튜플을 할당하여 타입을 캐시 가능하게 만들 수 있습니다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        The dictionary is stored both as itself in a private variable,
        and published in a public variable as a sorted tuple of tuples,
        which is hashable and will also return the same value for any
        two equivalent dictionaries.  Note it assumes the keys and
        values of the dictionary are themselves hashable.

        """

        cache_ok = True

        def __init__(self, lookup):
            self._lookup = lookup

            # assume keys/values of "lookup" are hashable; otherwise
            # they would also need to be converted in some way here
            self.lookup = tuple((key, lookup[key]) for key in sorted(lookup))

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self._lookup" ...
    ```

    위에서 `LookupType({"a": 10, "b": 20})`의 캐시 키는 다음과 같습니다:

    ```python
    >>> LookupType({"a": 10, "b": 20})._static_cache_key
    (<class '__main__.LookupType'>, ('lookup', (('a', 10), ('b', 20))))
    ```

    버전 1.4.14에 추가: - added the `cache_ok` flag to allow
    some configurability of caching for [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") classes.

    버전 1.4.28에 추가: - added the [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType") mixin which
    generalizes the `cache_ok` flag to both the [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")
    and [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") classes.

    더 보기

    [SQL 컴파일 캐싱](connections.md#sql-caching)

  ***method* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)coerce_compared_value(*op*, *value*)**
    표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다.

    연산자와 값이 주어지면, 값을 강제 변환해야 하는 타입을 반환할 기회를 타입에 줍니다.

    여기의 기본 동작은 보수적입니다. 오른쪽이 Python 타입을 바탕으로 이미 SQL 타입으로 강제 변환되어 있으면 보통 그대로 둡니다.

    여기서 최종 사용자 기능 확장은 일반적으로 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 통해야 합니다. 이 클래스는 기본적으로 표현식의 다른 쪽을 이 타입으로 강제 변환하여 DBAPI에 필요한 것 이상의 특별한 Python 변환을 양쪽에 적용한다는 점에서 더 관대한 동작을 제공합니다. 또한 이 동작을 최종 사용자가 사용자 정의하기 위한 공개 메서드 [`TypeDecorator.coerce_compared_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value")도 제공합니다.

  ***attribute* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)comparator_factory**
    [`Comparator`](#sqlalchemy.types.Interval.Comparator "sqlalchemy.sql.sqltypes.Interval.Comparator")의 별칭

  ***attribute* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)impl**
    [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.sql.sqltypes.DateTime")의 별칭

  ***attribute* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)python_type**

  ***method* [`sqlalchemy.types.Interval.`](#sqlalchemy.types.Interval)result_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *coltype: Any*) → _ResultProcessorType[dt.timedelta]**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

***class* sqlalchemy.types.LargeBinary**
  *상속 원본*: `sqlalchemy.types._Binary`

  큰 바이너리 바이트 데이터를 위한 타입입니다.

  [`LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 타입은 MySQL의 BLOB과 PostgreSQL의 BYTEA처럼 대상 플랫폼의 크고 길이가 없는(또는 둘 중 하나인) 바이너리 타입에 대응합니다. DBAPI에 필요한 변환도 처리합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.LargeBinary.__init__)() | LargeBinary 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.LargeBinary.`](#sqlalchemy.types.LargeBinary)__init__(*length: int | None = None*)**
    LargeBinary 타입을 생성합니다.

    **매개변수:**
      **length** – 선택 사항이며, MySQL BLOB 타입처럼 길이를 받는 바이너리 타입의 DDL 문에서 사용할 열의 길이입니다.

***class* sqlalchemy.types.MatchType**
  *상속 원본*: [`sqlalchemy.types.Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")

  MATCH 연산자의 반환 타입을 가리킵니다.

  [`ColumnOperators.match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 아마도 범용 SQLAlchemy Core에서 가장 개방적인 연산자이므로 SQL 평가 시점에 반환 타입을 가정할 수 없습니다. MySQL은 불리언이 아니라 부동소수점 수를 반환하고, 다른 백엔드는 다르게 동작할 수 있기 때문입니다. 따라서 이 타입은 자리 표시자 역할을 하며 현재 [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")의 서브클래스입니다. 이 타입을 사용하면 방언이 필요할 때 결과 처리 기능을 주입할 수 있으며, MySQL에서는 부동소수점 값을 반환합니다.

***class* sqlalchemy.types.Numeric**
  *상속 원본*: [`sqlalchemy.types.NumericCommon`](#sqlalchemy.types.NumericCommon "sqlalchemy.types.NumericCommon"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `NUMERIC`, `FLOAT`, `DECIMAL` 및 다른 변형 같은 정수가 아닌 숫자 타입의 기본 클래스입니다.

  [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 데이터 타입을 직접 사용하면 가능한 경우 `NUMERIC(precision, scale)`처럼 정밀 숫자에 대응하는 DDL을 렌더링합니다. [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 서브클래스는 `FLOAT(precision)` 같은 부동소수점 데이터 타입을 렌더링하려고 시도합니다.

  [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")은 [`Numeric.asdecimal`](#sqlalchemy.types.Numeric.params.asdecimal "sqlalchemy.types.Numeric") 매개변수의 기본값 `True`에 따라 기본적으로 Python `decimal.Decimal` 객체를 반환합니다. 이 매개변수를 False로 설정하면 반환되는 값이 Python `float` 객체로 강제 변환됩니다.

  부동소수점에 더 특화된 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 하위 타입은 기본 Python 데이터 타입이 `float`이 되도록 [`Float.asdecimal`](#sqlalchemy.types.Float.params.asdecimal "sqlalchemy.types.Float") 플래그의 기본값이 False입니다.

  참고

  드라이버에 Python 부동소수점 값을 반환하는 데이터베이스 타입에 [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 데이터 타입을 사용하면, [`Numeric.asdecimal`](#sqlalchemy.types.Numeric.params.asdecimal "sqlalchemy.types.Numeric")이 나타내는 십진수 변환의 정확도가 제한될 수 있습니다. 특정 숫자/부동소수점 데이터 타입의 동작은 사용 중인 SQL 데이터 타입, 사용 중인 Python [DBAPI](../glossary.md#term-DBAPI), 그리고 사용 중인 SQLAlchemy 방언에 있을 수 있는 전략의 산물입니다. 특정 정밀도/스케일이 필요한 사용자는 가장 좋은 결과를 결정하기 위해 사용할 수 있는 데이터 타입을 실험해 보는 것이 좋습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Numeric.__init__)() | Numeric을 생성합니다. |
  | [result_processor](#sqlalchemy.types.Numeric.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***method* [`sqlalchemy.types.Numeric.`](#sqlalchemy.types.Numeric)__init__(*precision: int | None = None*, *scale: int | None = None*, *decimal_return_scale: int | None = None*, *asdecimal: bool = True*)**
    Numeric을 생성합니다.

    **매개변수:**
      - **precision** – DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다.
      - **scale** – DDL `CREATE TABLE`에서 사용할 숫자 스케일입니다.
      - **asdecimal** – 기본값은 True입니다. 값을 Python Decimal 객체로 보내야 하는지, float으로 보내야 하는지를 나타냅니다. DBAPI마다 데이터 타입에 따라 둘 중 하나를 보냅니다. Numeric 타입은 반환 값이 모든 DBAPI에서 일관되게 둘 중 하나가 되도록 보장합니다.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. 기본 [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 MySQL 부동소수점 타입처럼 명시적인 “.scale” 값을 포함하는 타입은 달리 지정하지 않으면 “.scale”의 값을 decimal_return_scale의 기본값으로 사용합니다.

    `Numeric` 타입을 사용할 때는 asdecimal 설정이 사용 중인 DBAPI에 적절한지 주의해야 합니다. Numeric이 Decimal->float 또는 float->Decimal 변환을 적용하면 받은 모든 결과 열에 대해 이 변환으로 추가 성능 오버헤드가 발생합니다.

    Decimal을 네이티브로 반환하는 DBAPI(예: psycopg2)는 `True` 설정에서 정확도가 더 좋고 성능도 더 높습니다. Decimal로의 네이티브 변환이 부동소수점 문제를 줄이고 Numeric 타입 자체가 추가 변환을 적용할 필요가 없기 때문입니다. 그러나 float을 네이티브로 반환하는 다른 DBAPI에서는 추가 변환 오버헤드가 *발생하며*, 여전히 부동소수점 데이터 손실의 영향을 받습니다. 이 경우 `asdecimal=False`는 적어도 추가 변환 오버헤드를 제거합니다.

  ***method* [`sqlalchemy.types.Numeric.`](#sqlalchemy.types.Numeric)result_processor(*dialect*, *coltype*)**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

***class* sqlalchemy.types.NumericCommon**
  *상속 원본*: `sqlalchemy.types.HasExpressionLookup`, `sqlalchemy.types.TypeEngineMixin`, `typing.Generic`

  [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입과 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입의 공통 믹스인입니다.

  버전 2.1에 추가.

***class* sqlalchemy.types.PickleType**
  *상속 원본*: [`sqlalchemy.types.TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")

  pickle을 사용하여 직렬화되는 Python 객체를 담습니다.

  PickleType은 Binary 타입을 바탕으로, 들어오는 객체에 Python의 `pickle.dumps()`를 적용하고 나갈 때 `pickle.loads()`를 적용하여, 피클할 수 있는 모든 Python 객체를 직렬화된 바이너리 필드로 저장할 수 있게 합니다.

  [`PickleType`](#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")과 연관된 요소에 대해 ORM 변경 이벤트가 전파되게 하려면 [변경 추적](../orm/extensions/mutable.md#mutable-toplevel)을 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.PickleType.__init__)() | PickleType을 생성합니다. |
  | [bind_processor](#sqlalchemy.types.PickleType.bind_processor)() | 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 바인딩 값 처리 함수를 제공합니다. |
  | [cache_ok](#sqlalchemy.types.PickleType.cache_ok) | 이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다. |
  | [compare_values](#sqlalchemy.types.PickleType.compare_values)() | 두 값이 주어지면 같은지 비교합니다. |
  | [impl](#sqlalchemy.types.PickleType.impl) | [`LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.sql.sqltypes.LargeBinary")의 별칭 |
  | [result_processor](#sqlalchemy.types.PickleType.result_processor)() | 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 결과 값 처리 함수를 제공합니다. |

  ***method* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)__init__(*protocol: int = 5*, *pickler: Any = None*, *comparator: Callable[[Any, Any], bool] | None = None*, *impl: _TypeEngineArgument[Any] | None = None*)**
    PickleType을 생성합니다.

    **매개변수:**
      - **protocol** – 기본값은 `pickle.HIGHEST_PROTOCOL`입니다.
      - **pickler** – 기본값은 pickle입니다. pickle과 호환되는 `dumps` 메서드와 `loads` 메서드가 있는 임의의 객체일 수 있습니다.
      - **comparator** – 이 타입의 값을 비교하는 데 사용하는 인수 2개짜리 콜러블 술어입니다. `None`으로 두면 Python “같음” 연산자를 사용하여 값을 비교합니다.
      - **impl** –

        기본 [`LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 대신 사용할, 바이너리를 저장하는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스 또는 인스턴스입니다. 예를 들어 MySQL을 사용할 때는 :class: _mysql.LONGBLOB 클래스가 더 효과적일 수 있습니다.

        버전 1.4.20에 추가.

  ***method* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)bind_processor(*dialect*)**
    주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 바인딩 값 처리 함수를 제공합니다.

    이는 보통 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 통해 일어나는 바인딩 값 변환에 대한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약을 이행하는 메서드입니다.

    참고

    [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 이 메서드를 구현하지 **않아야** 하며, 구현 타입이 제공하는 “내부” 처리가 유지되도록 대신 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")을 구현해야 합니다.

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***attribute* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)cache_ok*: bool | None* *= True***
    이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다.

    기본값 `None`은 경고를 내보낸 다음 이 타입을 포함하는 문의 캐싱을 허용하지 않습니다. 경고 없이 이 타입을 사용하는 문이 전혀 캐시되지 않게 하려면 `False`로 설정하세요. `True`로 설정하면 객체의 클래스와 상태에서 선택된 요소가 캐시 키의 일부로 사용됩니다. 예를 들어 다음과 같은 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면:

    ```python
    class MyType(TypeDecorator):
        impl = String

        cache_ok = True

        def __init__(self, choices):
            self.choices = tuple(choices)
            self.internal_only = True
    ```

    위 타입의 캐시 키는 다음과 동등합니다:

    ```python
    >>> MyType(["a", "b", "c"])._static_cache_key
    (<class '__main__.MyType'>, ('choices', ('a', 'b', 'c')))
    ```

    캐싱 체계는 타입에서 `__init__()` 메서드의 매개변수 이름에 대응하는 어트리뷰트를 추출합니다. 위에서 “choices” 어트리뷰트는 캐시 키의 일부가 되지만, “internal_only”라는 매개변수가 없으므로 “internal_only”는 캐시 키의 일부가 되지 않습니다.

    캐시할 수 있는 요소의 요구 사항은 해시 가능해야 한다는 것과, 주어진 캐시 값에 대해 이 타입을 사용하는 표현식에 매번 같은 SQL이 렌더링됨을 나타내야 한다는 것입니다.

    딕셔너리, 집합, 리스트처럼 해시할 수 없는 구조를 참조하는 데이터 타입을 수용하기 위해, 인수 이름에 대응하는 이름의 어트리뷰트에 해시 가능한 구조를 할당하여 이런 객체를 “캐시 가능하게” 만들 수 있습니다. 예를 들어 조회 값의 딕셔너리를 받는 데이터 타입은 이를 정렬된 튜플의 시퀀스로 공개할 수 있습니다. 이전에 캐시할 수 없던 타입이 다음과 같다고 합시다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        this is the non-cacheable version, as "self.lookup" is not
        hashable.

        """

        def __init__(self, lookup):
            self.lookup = lookup

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self.lookup" ...
    ```

    여기서 “lookup”은 딕셔너리입니다. 이 타입은 캐시 키를 생성할 수 없습니다:

    ```python
    >>> type_ = LookupType({"a": 10, "b": 20})
    >>> type_._static_cache_key
    <stdin>:1: SAWarning: UserDefinedType LookupType({'a': 10, 'b': 20}) will not
    produce a cache key because the ``cache_ok`` flag is not set to True.
    Set this flag to True if this type object's state is safe to use
    in a cache key, or False to disable this warning.
    symbol('no_cache')
    ```

    그런 캐시 키를 **실제로** 설정하더라도 사용할 수 없습니다. 안에 딕셔너리가 들어 있는 튜플 구조를 얻게 되는데, Python 딕셔너리는 해시할 수 없으므로 이는 SQLAlchemy의 문 캐시 같은 “캐시 딕셔너리”에서 키로 사용할 수 없습니다:

    ```python
    >>> # set cache_ok = True
    >>> type_.cache_ok = True

    >>> # this is the cache key it would generate
    >>> key = type_._static_cache_key
    >>> key
    (<class '__main__.LookupType'>, ('lookup', {'a': 10, 'b': 20}))

    >>> # however this key is not hashable, will fail when used with
    >>> # SQLAlchemy statement cache
    >>> some_cache = {key: "some sql value"}
    Traceback (most recent call last): File "<stdin>", line 1,
    in <module> TypeError: unhashable type: 'dict'
    ```

    “.lookup” 어트리뷰트에 튜플로 이루어진 정렬된 튜플을 할당하여 타입을 캐시 가능하게 만들 수 있습니다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        The dictionary is stored both as itself in a private variable,
        and published in a public variable as a sorted tuple of tuples,
        which is hashable and will also return the same value for any
        two equivalent dictionaries.  Note it assumes the keys and
        values of the dictionary are themselves hashable.

        """

        cache_ok = True

        def __init__(self, lookup):
            self._lookup = lookup

            # assume keys/values of "lookup" are hashable; otherwise
            # they would also need to be converted in some way here
            self.lookup = tuple((key, lookup[key]) for key in sorted(lookup))

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self._lookup" ...
    ```

    위에서 `LookupType({"a": 10, "b": 20})`의 캐시 키는 다음과 같습니다:

    ```python
    >>> LookupType({"a": 10, "b": 20})._static_cache_key
    (<class '__main__.LookupType'>, ('lookup', (('a', 10), ('b', 20))))
    ```

    버전 1.4.14에 추가: - added the `cache_ok` flag to allow
    some configurability of caching for [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") classes.

    버전 1.4.28에 추가: - added the [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType") mixin which
    generalizes the `cache_ok` flag to both the [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")
    and [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") classes.

    더 보기

    [SQL 컴파일 캐싱](connections.md#sql-caching)

  ***method* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)compare_values(*x*, *y*)**
    두 값이 주어지면 같은지 비교합니다.

    기본적으로 이는 기반 “impl”의 [`TypeEngine.compare_values()`](type_api.md#sqlalchemy.types.TypeEngine.compare_values "sqlalchemy.types.TypeEngine.compare_values")를 호출하며, 이는 다시 보통 Python 같음 연산자 `==`를 사용합니다.

    이 함수는 ORM이 원래 로드된 값을 가로챈 “변경된” 값과 비교하여 순 변경이 일어났는지 결정하는 데 사용합니다.

  ***attribute* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)impl**
    [`LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.sql.sqltypes.LargeBinary")의 별칭

  ***method* [`sqlalchemy.types.PickleType.`](#sqlalchemy.types.PickleType)result_processor(*dialect*, *coltype*)**
    주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 결과 값 처리 함수를 제공합니다.

    이는 보통 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 통해 일어나는 바인딩 값 변환에 대한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약을 이행하는 메서드입니다.

    참고

    [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 이 메서드를 구현하지 **않아야** 하며, 구현 타입이 제공하는 “내부” 처리가 유지되도록 대신 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")를 구현해야 합니다.

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – SQLAlchemy 데이터 타입

***class* sqlalchemy.types.SchemaType**
  *상속 원본*: `sqlalchemy.sql.expression.SchemaEventTarget`, `sqlalchemy.types.TypeEngineMixin`

  스키마 수준 DDL을 타입과 연관시킬 수 있게 하는 기능을 타입에 추가합니다.

  명시적으로 생성/삭제해야 하는 타입(즉 PG ENUM 타입)과, 테이블 수준이나 스키마 수준의 제약 조건, 트리거 및 다른 규칙으로 보완되는 타입을 지원합니다.

  [`SchemaType`](#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 클래스는 [`DDLEvents.before_parent_attach()`](events.md#sqlalchemy.events.DDLEvents.before_parent_attach "sqlalchemy.events.DDLEvents.before_parent_attach") 이벤트와 [`DDLEvents.after_parent_attach()`](events.md#sqlalchemy.events.DDLEvents.after_parent_attach "sqlalchemy.events.DDLEvents.after_parent_attach") 이벤트의 대상이 될 수도 있으며, 이 이벤트는 타입 객체와 부모 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 연관 전후에 발생합니다.

  더 보기

  [`Enum`](#sqlalchemy.types.Enum "sqlalchemy.types.Enum")

  [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")

  | Member Name | 설명 |
  | --- | --- |
  | [adapt](#sqlalchemy.types.SchemaType.adapt)() |  |
  | [copy](#sqlalchemy.types.SchemaType.copy)() |  |
  | [create](#sqlalchemy.types.SchemaType.create)() | 해당하는 경우 이 타입에 대한 CREATE DDL을 내보냅니다. |
  | [drop](#sqlalchemy.types.SchemaType.drop)() | 해당하는 경우 이 타입에 대한 DROP DDL을 내보냅니다. |
  | [inherit_schema](#sqlalchemy.types.SchemaType.inherit_schema) | 사용 중단된 프로퍼티 `inherit_schema`입니다. |
  | [metadata](#sqlalchemy.types.SchemaType.metadata) |  |
  | [name](#sqlalchemy.types.SchemaType.name) |  |

  ***method* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)adapt(*cls: Type[[TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine") | TypeEngineMixin]*, *kw: Any*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.sql.type_api.TypeEngine")**

  ***method* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)copy(*kw*)**

  ***method* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)create(*bind: _CreateDropBind*, *checkfirst: bool = False*) → None**
    해당하는 경우 이 타입에 대한 CREATE DDL을 내보냅니다.

  ***method* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)drop(*bind: _CreateDropBind*, *checkfirst: bool = False*) → None**
    해당하는 경우 이 타입에 대한 DROP DDL을 내보냅니다.

  ***attribute* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)inherit_schema**
    사용 중단된 프로퍼티 `inherit_schema`입니다.

  ***attribute* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)metadata*: [MetaData](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") | None***

  ***attribute* [`sqlalchemy.types.SchemaType.`](#sqlalchemy.types.SchemaType)name*: str | None***

***class* sqlalchemy.types.SmallInteger**
  *상속 원본*: [`sqlalchemy.types.Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer")

  더 작은 `int` 정수를 위한 타입입니다.

  보통 DDL에서 `SMALLINT`를 생성하며, 그 외에는 Python 쪽에서 일반 [`Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer")처럼 동작합니다.

***class* sqlalchemy.types.String**
  *상속 원본*: [`sqlalchemy.types.Concatenable`](type_api.md#sqlalchemy.types.Concatenable "sqlalchemy.types.Concatenable"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  모든 문자열 타입과 문자 타입의 기본 클래스입니다.

  SQL에서는 VARCHAR에 대응합니다.

  대부분의 데이터베이스에서 VARCHAR에 길이가 필요하므로, String 타입을 CREATE TABLE 문 안에서 사용할 때는 보통 length 필드가 필요합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.String.__init__)() | 문자열을 담는 타입을 생성합니다. |
  | [bind_processor](#sqlalchemy.types.String.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [get_dbapi_type](#sqlalchemy.types.String.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [literal_processor](#sqlalchemy.types.String.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.String.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.String.python_type) |  |
  | [result_processor](#sqlalchemy.types.String.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***method* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

  ***method* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[str] | None**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***method* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 506***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)python_type**

  ***method* [`sqlalchemy.types.String.`](#sqlalchemy.types.String)result_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *coltype: object*) → _ResultProcessorType[str] | None**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

***class* sqlalchemy.types.Text**
  *상속 원본*: [`sqlalchemy.types.String`](#sqlalchemy.types.String "sqlalchemy.types.String")

  가변 크기 문자열 타입입니다.

  SQL에서는 보통 CLOB이나 TEXT에 대응합니다. 일반적으로 TEXT 객체에는 길이가 없습니다. 일부 데이터베이스는 여기에 길이 인수를 받지만 다른 데이터베이스는 거부합니다.

***class* sqlalchemy.types.Time**
  *상속 원본*: `sqlalchemy.types._RenderISO8601NoT`, `sqlalchemy.types.HasExpressionLookup`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  `datetime.time()` 객체를 위한 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [get_dbapi_type](#sqlalchemy.types.Time.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |
  | [literal_processor](#sqlalchemy.types.Time.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.Time.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.Time.python_type) |  |

  ***method* [`sqlalchemy.types.Time.`](#sqlalchemy.types.Time)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

  ***method* [`sqlalchemy.types.Time.`](#sqlalchemy.types.Time)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.Time.`](#sqlalchemy.types.Time)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 2074***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.Time.`](#sqlalchemy.types.Time)python_type**

***class* sqlalchemy.types.Unicode**
  *상속 원본*: [`sqlalchemy.types.String`](#sqlalchemy.types.String "sqlalchemy.types.String")

  가변 길이 유니코드 문자열 타입입니다.

  [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 타입은 입력 문자열과 출력 문자열에 ASCII가 아닌 문자가 포함될 수 있다고 가정하는 [`String`](#sqlalchemy.types.String "sqlalchemy.types.String") 서브클래스이며, 일부 백엔드에서는 Oracle Database와 SQL Server의 `NVARCHAR`처럼 ASCII가 아닌 데이터를 명시적으로 지원하는 기반 열 타입을 뜻합니다. 이는 방언 수준에서 `CREATE TABLE` 문과 `CAST` 함수의 출력에 영향을 줍니다.

  데이터베이스로 데이터를 전송하고 받는 데 사용되는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 타입의 문자 인코딩은 보통 DBAPI 자체가 결정합니다. 모든 현대적인 DBAPI는 ASCII가 아닌 문자열을 수용하지만 데이터베이스 인코딩을 관리하는 방법은 다를 수 있습니다. 필요하면 [방언](../dialects/index.md#dialect-toplevel) 섹션에 있는 대상 DBAPI의 참고 사항에 설명된 대로 이 인코딩을 구성해야 합니다.

  현대적인 SQLAlchemy에서 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입의 사용은 SQLAlchemy 자체 안의 인코딩/디코딩 동작을 뜻하지 않습니다. Python 3에서 모든 문자열 객체는 본질적으로 유니코드를 지원하며, SQLAlchemy는 바이트 문자열 객체를 만들지 않고, 결과 집합에서 문자열 값에 대해 Python 유니코드 객체를 반환하지 않는 DBAPI도 수용하지 않습니다.

  경고

  일부 데이터베이스 백엔드, 특히 pyodbc를 사용하는 SQL Server는 `VARCHAR`가 아니라 `NVARCHAR` 타입으로 표시된 데이터와 관련하여 데이터 타입 불일치 오류와 인덱스 미사용을 포함한 바람직하지 않은 동작을 하는 것으로 알려져 있습니다. pyodbc를 사용하는 SQL Server와 cx_Oracle 같은 백엔드의 유니코드 문자 문제를 우회하는 것에 관한 배경은 [`DialectEvents.do_setinputsizes()`](events.md#sqlalchemy.events.DialectEvents.do_setinputsizes "sqlalchemy.events.DialectEvents.do_setinputsizes") 섹션을 참고하세요.

  더 보기

  [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") - 길이가 없는, [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")의 텍스트 대응 타입.

  [`DialectEvents.do_setinputsizes()`](events.md#sqlalchemy.events.DialectEvents.do_setinputsizes "sqlalchemy.events.DialectEvents.do_setinputsizes")

***class* sqlalchemy.types.UnicodeText**
  *상속 원본*: [`sqlalchemy.types.Text`](#sqlalchemy.types.Text "sqlalchemy.types.Text")

  길이 제한이 없는 유니코드 문자열 타입입니다.

  이 객체의 유니코드 동작에 관한 자세한 내용은 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")를 참고하세요.

  [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")처럼 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 타입의 사용은 `NCLOB`, `NTEXT` 같은 유니코드 지원 타입이 백엔드에서 사용됨을 뜻합니다.

***class* sqlalchemy.types.Uuid**
  *상속 원본*: `sqlalchemy.types.Emulated`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  데이터베이스에 독립적인 UUID 데이터 타입을 나타냅니다.

  “네이티브” UUID 데이터 타입이 없는 백엔드에서 값은 `CHAR(32)`를 사용하며 UUID를 32자 영숫자 16진수 문자열로 저장합니다.

  `UUID`를 직접 지원하거나 SQL Server의 `UNIQUEIDENTIFIER`처럼 비슷하게 UUID를 저장하는 데이터 타입을 지원하는 것으로 알려진 백엔드에서는, 기본적으로 활성화된 “네이티브” 모드에 따라 이 타입들이 사용됩니다.

  기본 사용 모드에서 [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입은 Python [uuid](https://docs.python.org/3/library/uuid.html) 모듈의 **Python uuid 객체**를 기대합니다:

  ```python
  import uuid

  from sqlalchemy import Uuid
  from sqlalchemy import Table, Column, MetaData, String

  metadata_obj = MetaData()

  t = Table(
      "t",
      metadata_obj,
      Column("uuid_data", Uuid, primary_key=True),
      Column("other_data", String),
  )

  with engine.begin() as conn:
      conn.execute(
          t.insert(), {"uuid_data": uuid.uuid4(), "other_data": "some data"}
      )
  ```

  [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입이 문자열 기반 Uuid(예: 32자 16진수 문자열)와 작동하게 하려면 [`Uuid.as_uuid`](#sqlalchemy.types.Uuid.params.as_uuid "sqlalchemy.types.Uuid") 매개변수에 `False` 값을 전달하세요.

  버전 2.0에 추가.

  더 보기

  [`UUID`](#sqlalchemy.types.UUID "sqlalchemy.types.UUID") - 백엔드에 독립적인 동작 없이 정확히 `UUID` 데이터 타입을 나타냅니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.Uuid.__init__)() | [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 타입을 생성합니다. |
  | [bind_processor](#sqlalchemy.types.Uuid.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [coerce_compared_value](#sqlalchemy.types.Uuid.coerce_compared_value)() | 설명은 [`TypeEngine.coerce_compared_value()`](type_api.md#sqlalchemy.types.TypeEngine.coerce_compared_value "sqlalchemy.types.TypeEngine.coerce_compared_value")를 참고하세요. |
  | [literal_processor](#sqlalchemy.types.Uuid.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.Uuid.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [python_type](#sqlalchemy.types.Uuid.python_type) |  |
  | [result_processor](#sqlalchemy.types.Uuid.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |

  ***method* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)__init__(*as_uuid: bool = True*, *native_uuid: bool = True*)**
    [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 타입을 생성합니다.

    **매개변수:**
      - **as_uuid=True** –

        True이면 값을 Python uuid 객체로 해석하고, DBAPI를 통해 문자열로 또는 문자열에서 변환합니다.

        버전 2.0에서 변경: `as_uuid`의 기본값은 이제 `True`입니다.
      - **native_uuid=True** – True이면 `UUID` 데이터 타입을 직접 지원하거나 UUID를 저장하는 값(SQL Server의 `UNIQUEIDENTIFIER` 등)을 지원하는 백엔드에서 이를 사용합니다. False이면 네이티브 지원과 관계없이 모든 백엔드에서 `CHAR(32)` 데이터 타입을 사용합니다.

  ***method* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[_UUID_RETURN] | None**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***method* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)coerce_compared_value(*op*, *value*)**
    설명은 [`TypeEngine.coerce_compared_value()`](type_api.md#sqlalchemy.types.TypeEngine.coerce_compared_value "sqlalchemy.types.TypeEngine.coerce_compared_value")를 참고하세요.

  ***method* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)literal_processor(*dialect*)**
    바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

    이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

    리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***attribute* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 26***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***attribute* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)python_type**

  ***method* [`sqlalchemy.types.Uuid.`](#sqlalchemy.types.Uuid)result_processor(*dialect*, *coltype*)**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

## SQL 표준 및 여러 벤더의 “UPPERCASE” 타입

이 범주의 타입은 SQL 표준에 속하거나 일부 데이터베이스 백엔드에 있을 수 있는 타입을 가리킵니다. “범용” 타입과 달리 SQL 표준/다중 벤더 타입은 모든 백엔드에서 작동한다는 보장이 **없으며**, 이름으로 명시적으로 지원하는 백엔드에서만 작동합니다. 즉 `CREATE TABLE`을 내보낼 때 타입은 항상 DDL에 정확한 이름을 내보냅니다.

| 객체 이름 | 설명 |
| --- | --- |
| [ARRAY](#sqlalchemy.types.ARRAY) | SQL Array 타입을 나타냅니다. |
| [BIGINT](#sqlalchemy.types.BIGINT) | SQL BIGINT 타입입니다. |
| [BINARY](#sqlalchemy.types.BINARY) | SQL BINARY 타입입니다. |
| [BLOB](#sqlalchemy.types.BLOB) | SQL BLOB 타입입니다. |
| [BOOLEAN](#sqlalchemy.types.BOOLEAN) | SQL BOOLEAN 타입입니다. |
| [CHAR](#sqlalchemy.types.CHAR) | SQL CHAR 타입입니다. |
| [CLOB](#sqlalchemy.types.CLOB) | CLOB 타입입니다. |
| [DATE](#sqlalchemy.types.DATE) | SQL DATE 타입입니다. |
| [DATETIME](#sqlalchemy.types.DATETIME) | SQL DATETIME 타입입니다. |
| [DECIMAL](#sqlalchemy.types.DECIMAL) | SQL DECIMAL 타입입니다. |
| [DOUBLE](#sqlalchemy.types.DOUBLE) | SQL DOUBLE 타입입니다. |
| [DOUBLE_PRECISION](#sqlalchemy.types.DOUBLE_PRECISION) | SQL DOUBLE PRECISION 타입입니다. |
| [FLOAT](#sqlalchemy.types.FLOAT) | SQL FLOAT 타입입니다. |
| [INT](#sqlalchemy.types.INT) | [`INTEGER`](#sqlalchemy.types.INTEGER "sqlalchemy.sql.sqltypes.INTEGER")의 별칭 |
| [INTEGER](#sqlalchemy.types.INTEGER) | SQL INT 또는 INTEGER 타입입니다. |
| [JSON](#sqlalchemy.types.JSON) | SQL JSON 타입을 나타냅니다. |
| [NCHAR](#sqlalchemy.types.NCHAR) | SQL NCHAR 타입입니다. |
| [NUMERIC](#sqlalchemy.types.NUMERIC) | SQL NUMERIC 타입입니다. |
| [NVARCHAR](#sqlalchemy.types.NVARCHAR) | SQL NVARCHAR 타입입니다. |
| [REAL](#sqlalchemy.types.REAL) | SQL REAL 타입입니다. |
| [SMALLINT](#sqlalchemy.types.SMALLINT) | SQL SMALLINT 타입입니다. |
| [TEXT](#sqlalchemy.types.TEXT) | SQL TEXT 타입입니다. |
| [TIME](#sqlalchemy.types.TIME) | SQL TIME 타입입니다. |
| [TIMESTAMP](#sqlalchemy.types.TIMESTAMP) | SQL TIMESTAMP 타입입니다. |
| [UUID](#sqlalchemy.types.UUID) | SQL UUID 타입을 나타냅니다. |
| [VARBINARY](#sqlalchemy.types.VARBINARY) | SQL VARBINARY 타입입니다. |
| [VARCHAR](#sqlalchemy.types.VARCHAR) | SQL VARCHAR 타입입니다. |

***class* sqlalchemy.types.ARRAY**
  *상속 원본*: `sqlalchemy.sql.expression.SchemaEventTarget`, [`sqlalchemy.types.Indexable`](type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable"), [`sqlalchemy.types.Concatenable`](type_api.md#sqlalchemy.types.Concatenable "sqlalchemy.types.Concatenable"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  SQL Array 타입을 나타냅니다.

  참고

  이 타입은 모든 ARRAY 연산의 기반 역할을 합니다. 그러나 현재 **SQLAlchemy에서 SQL 배열을 지원하는 것은 PostgreSQL 백엔드뿐입니다**. PostgreSQL에서 ARRAY 타입을 사용할 때는 그 백엔드에 고유한 추가 연산자를 제공하는 PostgreSQL 전용 [`sqlalchemy.dialects.postgresql.ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입을 직접 사용하는 것이 좋습니다.

  [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")는 명시적으로 배열이 관여하는 [`array_agg`](functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg") 같은 다양한 SQL 표준 함수를 지원하기 위해 Core에 포함되어 있습니다. 그러나 PostgreSQL 백엔드와 일부 서드파티 방언을 제외하면 다른 SQLAlchemy 내장 방언은 이 타입을 지원하지 않습니다.

  [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 요소의 “타입”을 주어 생성합니다:

  ```python
  mytable = Table("mytable", metadata, Column("data", ARRAY(Integer)))
  ```

  위 타입은 N차원 배열을 나타냅니다. 즉 PostgreSQL 같은 지원 백엔드는 임의 개수의 차원을 가진 값을 자동으로 해석합니다. 정수의 1차원 배열을 전달하는 INSERT 구성 요소를 만들려면 다음과 같이 합니다:

  ```python
  connection.execute(mytable.insert(), {"data": [1, 2, 3]})
  ```

  [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 고정된 차원 수를 주어 생성할 수 있습니다:

  ```python
  mytable = Table(
      "mytable", metadata, Column("data", ARRAY(Integer, dimensions=2))
  )
  ```

  차원 수를 보내는 것은 선택 사항이지만, 데이터 타입이 둘 이상의 차원을 가진 배열을 나타내려면 보내는 것이 좋습니다. 이 수는 다음과 같은 경우에 사용됩니다.

  - 타입 선언 자체를 데이터베이스에 내보낼 때, 예: `INTEGER[][]`
  - Python 값을 데이터베이스 값으로 변환하거나 그 반대로 변환할 때. 예를 들어 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 객체의 ARRAY는 이 수를 사용하여 행별 타입 검사에 의존하지 않고 배열 구조 안의 문자열 값에 효율적으로 접근합니다
  - Python `getitem` 접근자와 함께 사용할 때, 차원 수는 `[]` 연산자가 반환해야 하는 타입의 종류를 정의하는 역할을 합니다. 예를 들어 2차원 INTEGER ARRAY의 경우 다음과 같습니다:

    ```python
    >>> expr = table.c.column[5]  # returns ARRAY(Integer, dimensions=1)
    >>> expr = expr[6]  # returns Integer
    ```

  1차원 배열의 경우 차원 매개변수가 없는 [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 인스턴스는 일반적으로 단일 차원 동작을 가정합니다.

  [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입의 SQL 표현식은 “인덱스” 동작과 “슬라이스” 동작을 지원합니다. `[]` 연산자는 적절한 SQL을 만드는 표현식 구성 요소를 만들며, SELECT 문에 사용할 수 있고:

  ```python
  select(mytable.c.data[5], mytable.c.data[2:7])
  ```

  [`Update.values()`](dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드를 사용할 때 UPDATE 문에도 사용할 수 있습니다:

  ```python
  mytable.update().values(
      {mytable.c.data[5]: 7, mytable.c.data[2:7]: [1, 2, 3]}
  )
  ```

  인덱스 접근은 기본적으로 1부터 시작합니다. 0부터 시작하는 인덱스로 변환하려면 [`ARRAY.zero_indexes`](#sqlalchemy.types.ARRAY.params.zero_indexes "sqlalchemy.types.ARRAY")를 설정하세요.

  [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 [`Comparator.any()`](#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 연산자와 [`Comparator.all()`](#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 연산자도 제공합니다. PostgreSQL 전용 버전의 [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")는 추가 연산자도 제공합니다.

  **ORM을 사용할 때 ARRAY 열의 변경 감지하기**

  SQLAlchemy ORM과 함께 사용할 때 [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입은 배열의 제자리 변경을 감지하지 않습니다. 이를 감지하려면 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList") 클래스를 사용하여 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장을 사용해야 합니다:

  ```python
  from sqlalchemy import ARRAY
  from sqlalchemy.ext.mutable import MutableList

  class SomeOrmClass(Base):
      # ...

      data = Column(MutableList.as_mutable(ARRAY(Integer)))
  ```

  이 확장을 사용하면 `.append()` 같은 배열의 “제자리” 변경이 작업 단위가 감지할 이벤트를 만들 수 있습니다. 제자리에서 변경되는 하위 배열을 포함하여 배열 **안의** 요소에 대한 변경은 감지되지 **않는다**는 점에 유의하세요.

  또는 ORM 요소에 이전 값을 교체하는 새 배열 값을 할당하면 항상 변경 이벤트가 트리거됩니다.

  더 보기

  [`sqlalchemy.dialects.postgresql.ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.ARRAY.__init__)() | [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 생성합니다. |
  | [contains](#sqlalchemy.types.ARRAY.Comparator.contains)() | 기본 ARRAY 타입에는 `ARRAY.contains()`가 구현되어 있지 않습니다. 방언별 ARRAY 타입을 사용하세요. |
  | [any](#sqlalchemy.types.ARRAY.Comparator.any)() | `other operator ANY (array)` 절을 반환합니다. |
  | [all](#sqlalchemy.types.ARRAY.Comparator.all)() | `other operator ALL (array)` 절을 반환합니다. |

  ***method* [`sqlalchemy.types.ARRAY.`](#sqlalchemy.types.ARRAY)__init__(*item_type: _CovariantTypeEngineArgument[_T]*, *as_tuple: bool = False*, *dimensions: int | None = None*, *zero_indexes: bool = False*)**
    [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 생성합니다.

    예를 들면 다음과 같습니다:

    ```python
    Column("myarray", ARRAY(Integer))
    ```

    인수는 다음과 같습니다.

    **매개변수:**
      - **item_type** – 이 배열 항목의 데이터 타입입니다. 여기서 차원 수는 관련이 없으므로, `INTEGER[][]` 같은 다차원 배열은 `ARRAY(ARRAY(Integer))` 같은 방식이 아니라 `ARRAY(Integer)`로 생성한다는 점에 유의하세요.
      - **as_tuple=False** – 반환 결과를 리스트에서 튜플로 변환해야 하는지 지정합니다. Python 리스트가 SQL 배열에 잘 대응하므로 이 매개변수는 일반적으로 필요하지 않습니다.
      - **dimensions** – None이 아니면 ARRAY는 고정된 차원 수를 가정합니다. 이는 데이터베이스에서 배열이 선언되는 방식, Python 값과 결과 값을 해석하는 방식, 그리고 “getitem” 연산자와 관련된 표현식 동작에 영향을 줍니다. 추가 세부 사항은 [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")의 설명을 참고하세요.
      - **zero_indexes=False** – True이면 인덱스 값이 Python의 0부터 시작하는 인덱스와 SQL의 1부터 시작하는 인덱스 사이에서 변환됩니다. 예를 들어 데이터베이스에 전달하기 전에 모든 인덱스 값에 1이 더해집니다.

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`, `sqlalchemy.types.Comparator`

    [`ARRAY`](#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")에 대한 비교 연산을 정의합니다.

    이 타입의 방언별 형식에서 더 많은 연산자를 사용할 수 있습니다. [`Comparator`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY.Comparator "sqlalchemy.dialects.postgresql.ARRAY.Comparator")를 참고하세요.

    ***method* [`sqlalchemy.types.ARRAY.Comparator.`](#sqlalchemy.types.ARRAY.Comparator)contains(arg: Any*, *kw: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      기본 ARRAY 타입에는 `ARRAY.contains()`가 구현되어 있지 않습니다. 방언별 ARRAY 타입을 사용하세요.

      더 보기

      [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") - PostgreSQL 전용 버전.

    ***method* [`sqlalchemy.types.ARRAY.Comparator.`](#sqlalchemy.types.ARRAY.Comparator)any(*other: Any*, *operator: OperatorType | None = None*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      `other operator ANY (array)` 절을 반환합니다.

      버전 2.1부터 폐지됨: 배열에 대한 [`Comparator.any()`](#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 [`Comparator.all()`](#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드는 PG 전용 [`Any()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Any "sqlalchemy.dialects.postgresql.Any") 함수와 [`All()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.All "sqlalchemy.dialects.postgresql.All") 함수와 함께 사용 중단되었으며 제거될 예정입니다. 현대적인 사용법은 [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 함수와 [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 함수를 참고하세요.

      배열 전용 [`Comparator.any()`](#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")의 사용법은 다음과 같습니다:

      ```python
      from sqlalchemy.sql import operators

      conn.execute(
          select(table.c.data).where(table.c.data.any(7, operator=operators.lt))
      )
      ```

      **매개변수:**
        - **other** – 비교할 표현식입니다
        - **operator** – [`sqlalchemy.sql.operators`](operators.md#module-sqlalchemy.sql.operators "sqlalchemy.sql.operators") 패키지의 연산자 객체이며, 기본값은 `eq()`입니다.

      더 보기

      [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")

      [`Comparator.all()`](#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all")

    ***method* [`sqlalchemy.types.ARRAY.Comparator.`](#sqlalchemy.types.ARRAY.Comparator)all(*other: Any*, *operator: OperatorType | None = None*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
      `other operator ALL (array)` 절을 반환합니다.

      버전 2.1부터 폐지됨: 배열에 대한 [`Comparator.any()`](#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 [`Comparator.all()`](#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드는 PG 전용 [`Any()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Any "sqlalchemy.dialects.postgresql.Any") 함수와 [`All()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.All "sqlalchemy.dialects.postgresql.All") 함수와 함께 사용 중단되었으며 제거될 예정입니다. 현대적인 사용법은 [`any_()`](sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 함수와 [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 함수를 참고하세요.

      배열 전용 [`Comparator.all()`](#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all")의 사용법은 다음과 같습니다:

      ```python
      from sqlalchemy.sql import operators

      conn.execute(
          select(table.c.data).where(table.c.data.all(7, operator=operators.lt))
      )
      ```

      **매개변수:**
        - **other** – 비교할 표현식입니다
        - **operator** – [`sqlalchemy.sql.operators`](operators.md#module-sqlalchemy.sql.operators "sqlalchemy.sql.operators") 패키지의 연산자 객체이며, 기본값은 `eq()`입니다.

      더 보기

      [`all_()`](sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")

      [`Comparator.any()`](#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")

***class* sqlalchemy.types.BIGINT**
  *상속 원본*: [`sqlalchemy.types.BigInteger`](#sqlalchemy.types.BigInteger "sqlalchemy.types.BigInteger")

  SQL BIGINT 타입입니다.

  더 보기

  [`BigInteger`](#sqlalchemy.types.BigInteger "sqlalchemy.types.BigInteger") - 기본 타입의 문서.

***class* sqlalchemy.types.BINARY**
  *상속 원본*: `sqlalchemy.types._Binary`

  SQL BINARY 타입입니다.

***class* sqlalchemy.types.BLOB**
  *상속 원본*: [`sqlalchemy.types.LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")

  SQL BLOB 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.BLOB.__init__)() | LargeBinary 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.BLOB.`](#sqlalchemy.types.BLOB)__init__(*length: int | None = None*)**
    *상속 원본*: [`LargeBinary`](#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")의 `sqlalchemy.types.LargeBinary.__init__` 메서드

    LargeBinary 타입을 생성합니다.

    **매개변수:**
      **length** – 선택 사항이며, MySQL BLOB 타입처럼 길이를 받는 바이너리 타입의 DDL 문에서 사용할 열의 길이입니다.

***class* sqlalchemy.types.BOOLEAN**
  *상속 원본*: [`sqlalchemy.types.Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")

  SQL BOOLEAN 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.BOOLEAN.__init__)() | Boolean을 생성합니다. |

  ***method* [`sqlalchemy.types.BOOLEAN.`](#sqlalchemy.types.BOOLEAN)__init__(*create_constraint: bool = False*, *name: str | None = None*, *_create_events: bool = True*, *_adapted_from: [SchemaType](#sqlalchemy.types.SchemaType "sqlalchemy.sql.sqltypes.SchemaType") | None = None*)**
    *상속 원본*: [`Boolean`](#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")의 `sqlalchemy.types.Boolean.__init__` 메서드

    Boolean을 생성합니다.

    **매개변수:**
      - **create_constraint** –

        기본값은 False입니다. 불리언이 int/smallint로 생성되는 경우, 값이 1 또는 0임을 보장하는 CHECK 제약 조건도 테이블에 생성합니다.

        참고

        스키마 관리 문제를 지원하기 위해 CHECK 제약 조건에 명시적인 이름을 두는 것을 강력히 권장합니다. [`Boolean.name`](#sqlalchemy.types.Boolean.params.name "sqlalchemy.types.Boolean") 매개변수를 설정하거나 적절한 명명 규칙을 설정하여 이름을 정할 수 있습니다. 배경은 [제약 조건 명명 규칙 구성하기](constraints.md#constraint-naming-conventions)를 참고하세요.

        버전 1.4에서 변경: - this flag now defaults to False, meaning
        no CHECK constraint is generated for a non-native enumerated
        type.
      - **name** – CHECK 제약 조건이 생성되는 경우 제약 조건의 이름을 지정합니다.

***class* sqlalchemy.types.CHAR**
  *상속 원본*: [`sqlalchemy.types.String`](#sqlalchemy.types.String "sqlalchemy.types.String")

  SQL CHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.CHAR.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.CHAR.`](#sqlalchemy.types.CHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.types.CLOB**
  *상속 원본*: [`sqlalchemy.types.Text`](#sqlalchemy.types.Text "sqlalchemy.types.Text")

  CLOB 타입입니다.

  이 타입은 Oracle Database와 Informix에 있습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.CLOB.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.CLOB.`](#sqlalchemy.types.CLOB)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.types.DATE**
  *상속 원본*: [`sqlalchemy.types.Date`](#sqlalchemy.types.Date "sqlalchemy.types.Date")

  SQL DATE 타입입니다.

***class* sqlalchemy.types.DATETIME**
  *상속 원본*: [`sqlalchemy.types.DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

  SQL DATETIME 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.DATETIME.__init__)() | 새 [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다. |

  ***method* [`sqlalchemy.types.DATETIME.`](#sqlalchemy.types.DATETIME)__init__(*timezone: bool = False*)**
    *상속 원본*: [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")의 `sqlalchemy.types.DateTime.__init__` 메서드

    새 [`DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")을 생성합니다.

    **매개변수:**
      **timezone** – 불리언입니다. **기본 날짜/시간 저장 타입에서만** 사용할 수 있는 경우, datetime 타입이 시간대 지원을 활성화해야 함을 나타냅니다. 이 플래그를 사용할 때는 [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입을 직접 사용하는 것이 좋습니다. Oracle Database 같은 일부 데이터베이스에는 시간대를 지원하는 TIMESTAMP 데이터 타입과 구별되는 별도의 범용 날짜/시간 저장 타입이 있기 때문입니다.

***class* sqlalchemy.types.DECIMAL**
  *상속 원본*: [`sqlalchemy.types.Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")

  SQL DECIMAL 타입입니다.

  더 보기

  [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.DECIMAL.__init__)() | Numeric을 생성합니다. |

  ***method* [`sqlalchemy.types.DECIMAL.`](#sqlalchemy.types.DECIMAL)__init__(*precision: int | None = None*, *scale: int | None = None*, *decimal_return_scale: int | None = None*, *asdecimal: bool = True*)**
    *상속 원본*: [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 `sqlalchemy.types.Numeric.__init__` 메서드

    Numeric을 생성합니다.

    **매개변수:**
      - **precision** – DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다.
      - **scale** – DDL `CREATE TABLE`에서 사용할 숫자 스케일입니다.
      - **asdecimal** – 기본값은 True입니다. 값을 Python Decimal 객체로 보내야 하는지, float으로 보내야 하는지를 나타냅니다. DBAPI마다 데이터 타입에 따라 둘 중 하나를 보냅니다. Numeric 타입은 반환 값이 모든 DBAPI에서 일관되게 둘 중 하나가 되도록 보장합니다.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. 기본 [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 MySQL 부동소수점 타입처럼 명시적인 “.scale” 값을 포함하는 타입은 달리 지정하지 않으면 “.scale”의 값을 decimal_return_scale의 기본값으로 사용합니다.

    `Numeric` 타입을 사용할 때는 asdecimal 설정이 사용 중인 DBAPI에 적절한지 주의해야 합니다. Numeric이 Decimal->float 또는 float->Decimal 변환을 적용하면 받은 모든 결과 열에 대해 이 변환으로 추가 성능 오버헤드가 발생합니다.

    Decimal을 네이티브로 반환하는 DBAPI(예: psycopg2)는 `True` 설정에서 정확도가 더 좋고 성능도 더 높습니다. Decimal로의 네이티브 변환이 부동소수점 문제를 줄이고 Numeric 타입 자체가 추가 변환을 적용할 필요가 없기 때문입니다. 그러나 float을 네이티브로 반환하는 다른 DBAPI에서는 추가 변환 오버헤드가 *발생하며*, 여전히 부동소수점 데이터 손실의 영향을 받습니다. 이 경우 `asdecimal=False`는 적어도 추가 변환 오버헤드를 제거합니다.

***class* sqlalchemy.types.DOUBLE**
  *상속 원본*: [`sqlalchemy.types.Double`](#sqlalchemy.types.Double "sqlalchemy.types.Double")

  SQL DOUBLE 타입입니다.

  버전 2.0에 추가.

  더 보기

  [`Double`](#sqlalchemy.types.Double "sqlalchemy.types.Double") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.DOUBLE.__init__)() | Float을 생성합니다. |

  ***method* [`sqlalchemy.types.DOUBLE.`](#sqlalchemy.types.DOUBLE)__init__(*precision: int | None = None*, *asdecimal: bool = False*, *decimal_return_scale: int | None = None*)**
    *상속 원본*: [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")의 `sqlalchemy.types.Float.__init__` 메서드

    Float을 생성합니다.

    **매개변수:**
      - **precision** –

        DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다. 백엔드는 범용 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 이 정밀도가 자릿수를 나타내도록 보장하려고 **해야 합니다**.

        참고

        Oracle Database 백엔드의 경우, Oracle Database가 소수 자릿수로 지정한 부동소수점 정밀도를 지원하지 않으므로 DDL을 렌더링할 때 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 매개변수를 받지 않습니다. 대신 Oracle Database 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하고 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT") 매개변수를 지정하세요. 이는 SQLAlchemy 버전 2.0에서 새로 추가되었습니다.

        Oracle Database의 이진 정밀도를 별도로 지정하는, 데이터베이스에 독립적인 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")을 만들려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 다음과 같이 사용하세요:

        ```python
        from sqlalchemy import Column
        from sqlalchemy import Float
        from sqlalchemy.dialects import oracle

        Column(
            "float_data",
            Float(5).with_variant(oracle.FLOAT(binary_precision=16), "oracle"),
        )
        ```
      - **asdecimal** – [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 플래그와 같지만 기본값이 `False`입니다. 이 플래그를 `True`로 설정하면 부동소수점 변환이 일어난다는 점에 유의하세요.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. “스케일”을 포함하는 MySQL 부동소수점 타입은 달리 지정하지 않으면 “스케일”을 decimal_return_scale의 기본값으로 사용한다는 점에 유의하세요.

***class* sqlalchemy.types.DOUBLE_PRECISION**
  *상속 원본*: [`sqlalchemy.types.Double`](#sqlalchemy.types.Double "sqlalchemy.types.Double")

  SQL DOUBLE PRECISION 타입입니다.

  버전 2.0에 추가.

  더 보기

  [`Double`](#sqlalchemy.types.Double "sqlalchemy.types.Double") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.DOUBLE_PRECISION.__init__)() | Float을 생성합니다. |

  ***method* [`sqlalchemy.types.DOUBLE_PRECISION.`](#sqlalchemy.types.DOUBLE_PRECISION)__init__(*precision: int | None = None*, *asdecimal: bool = False*, *decimal_return_scale: int | None = None*)**
    *상속 원본*: [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")의 `sqlalchemy.types.Float.__init__` 메서드

    Float을 생성합니다.

    **매개변수:**
      - **precision** –

        DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다. 백엔드는 범용 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 이 정밀도가 자릿수를 나타내도록 보장하려고 **해야 합니다**.

        참고

        Oracle Database 백엔드의 경우, Oracle Database가 소수 자릿수로 지정한 부동소수점 정밀도를 지원하지 않으므로 DDL을 렌더링할 때 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 매개변수를 받지 않습니다. 대신 Oracle Database 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하고 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT") 매개변수를 지정하세요. 이는 SQLAlchemy 버전 2.0에서 새로 추가되었습니다.

        Oracle Database의 이진 정밀도를 별도로 지정하는, 데이터베이스에 독립적인 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")을 만들려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 다음과 같이 사용하세요:

        ```python
        from sqlalchemy import Column
        from sqlalchemy import Float
        from sqlalchemy.dialects import oracle

        Column(
            "float_data",
            Float(5).with_variant(oracle.FLOAT(binary_precision=16), "oracle"),
        )
        ```
      - **asdecimal** – [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 플래그와 같지만 기본값이 `False`입니다. 이 플래그를 `True`로 설정하면 부동소수점 변환이 일어난다는 점에 유의하세요.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. “스케일”을 포함하는 MySQL 부동소수점 타입은 달리 지정하지 않으면 “스케일”을 decimal_return_scale의 기본값으로 사용한다는 점에 유의하세요.

***class* sqlalchemy.types.FLOAT**
  *상속 원본*: [`sqlalchemy.types.Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")

  SQL FLOAT 타입입니다.

  더 보기

  [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.FLOAT.__init__)() | Float을 생성합니다. |

  ***method* [`sqlalchemy.types.FLOAT.`](#sqlalchemy.types.FLOAT)__init__(*precision: int | None = None*, *asdecimal: bool = False*, *decimal_return_scale: int | None = None*)**
    *상속 원본*: [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")의 `sqlalchemy.types.Float.__init__` 메서드

    Float을 생성합니다.

    **매개변수:**
      - **precision** –

        DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다. 백엔드는 범용 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 이 정밀도가 자릿수를 나타내도록 보장하려고 **해야 합니다**.

        참고

        Oracle Database 백엔드의 경우, Oracle Database가 소수 자릿수로 지정한 부동소수점 정밀도를 지원하지 않으므로 DDL을 렌더링할 때 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 매개변수를 받지 않습니다. 대신 Oracle Database 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하고 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT") 매개변수를 지정하세요. 이는 SQLAlchemy 버전 2.0에서 새로 추가되었습니다.

        Oracle Database의 이진 정밀도를 별도로 지정하는, 데이터베이스에 독립적인 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")을 만들려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 다음과 같이 사용하세요:

        ```python
        from sqlalchemy import Column
        from sqlalchemy import Float
        from sqlalchemy.dialects import oracle

        Column(
            "float_data",
            Float(5).with_variant(oracle.FLOAT(binary_precision=16), "oracle"),
        )
        ```
      - **asdecimal** – [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 플래그와 같지만 기본값이 `False`입니다. 이 플래그를 `True`로 설정하면 부동소수점 변환이 일어난다는 점에 유의하세요.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. “스케일”을 포함하는 MySQL 부동소수점 타입은 달리 지정하지 않으면 “스케일”을 decimal_return_scale의 기본값으로 사용한다는 점에 유의하세요.

***attribute* [`sqlalchemy.types..`](#sqlalchemy.types.)sqlalchemy.types.INT**
  [`INTEGER`](#sqlalchemy.types.INTEGER "sqlalchemy.sql.sqltypes.INTEGER")의 별칭

***class* sqlalchemy.types.JSON**
  *상속 원본*: [`sqlalchemy.types.Indexable`](type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  SQL JSON 타입을 나타냅니다.

  참고

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")은 벤더별 JSON 타입의 파사드로 제공됩니다. JSON SQL 연산을 지원하므로 실제 JSON 타입이 있는 백엔드에서만 작동하며, 현재 다음과 같습니다.

  - PostgreSQL - 백엔드별 참고 사항은 [`sqlalchemy.dialects.postgresql.JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")과 [`sqlalchemy.dialects.postgresql.JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")를 참고하세요
  - MySQL - 백엔드별 참고 사항은 [`sqlalchemy.dialects.mysql.JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")을 참고하세요
  - SQLite 버전 3.9부터 - 백엔드별 참고 사항은 [`sqlalchemy.dialects.sqlite.JSON`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")을 참고하세요
  - Microsoft SQL Server 2016 이상 - 백엔드별 참고 사항은 [`sqlalchemy.dialects.mssql.JSON`](../dialects/mssql.md#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON")을 참고하세요
  - Oracle 21c 이상 - 백엔드별 참고 사항은 [`sqlalchemy.dialects.oracle.JSON`](../dialects/oracle.md#sqlalchemy.dialects.oracle.JSON "sqlalchemy.dialects.oracle.JSON")을 참고하세요

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")은 네이티브 JSON 데이터 타입의 인기가 높아짐에 따라 이를 지원하기 위해 Core에 포함되어 있습니다.

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입은 임의의 JSON 형식 데이터를 저장합니다. 예:

  ```python
  data_table = Table(
      "data_table",
      metadata,
      Column("id", Integer, primary_key=True),
      Column("data", JSON),
  )

  with engine.connect() as conn:
      conn.execute(
          data_table.insert(), {"data": {"key1": "value1", "key2": "value2"}}
      )
  ```

  **JSON 전용 표현식 연산자**

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입은 다음과 같은 추가 SQL 연산을 제공합니다.

  - 키 인덱스 연산:

    ```python
    data_table.c.data["some key"]
    ```
  - 정수 인덱스 연산:

    ```python
    data_table.c.data[3]
    ```
  - 경로 인덱스 연산:

    ```python
    data_table.c.data[("key_1", "key_2", 5, ..., "key_n")]
    ```
  - 인덱스 연산이나 경로 연산을 호출한 뒤에 사용하는, 특정 JSON 요소 타입에 대한 데이터 캐스터:

    ```python
    data_table.c.data["some key"].as_integer()
    ```

  추가 PostgreSQL 전용 연산을 제공하는 [`sqlalchemy.dialects.postgresql.JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")과 [`sqlalchemy.dialects.postgresql.JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")처럼, 방언별 버전의 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")에서 추가 연산을 사용할 수 있습니다.

  **JSON 요소를 다른 타입으로 캐스팅하기**

  인덱스 연산, 즉 `some_column['some key']`처럼 Python 대괄호 연산자를 사용하여 표현식을 호출하는 연산은 기본적으로 타입이 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")인 표현식 객체를 반환하므로, 결과 타입에 대해 추가 JSON 지향 명령을 호출할 수 있습니다. 그러나 인덱스 연산이 문자열이나 정수 같은 특정 스칼라 요소를 반환할 것으로 기대하는 경우가 더 흔할 것입니다. 백엔드에 독립적인 방식으로 이런 요소에 접근할 수 있도록 일련의 데이터 캐스터가 제공됩니다.

  - [`Comparator.as_string()`](#sqlalchemy.types.JSON.Comparator.as_string "sqlalchemy.types.JSON.Comparator.as_string") - 요소를 문자열로 반환합니다
  - [`Comparator.as_boolean()`](#sqlalchemy.types.JSON.Comparator.as_boolean "sqlalchemy.types.JSON.Comparator.as_boolean") - 요소를 불리언으로 반환합니다
  - [`Comparator.as_float()`](#sqlalchemy.types.JSON.Comparator.as_float "sqlalchemy.types.JSON.Comparator.as_float") - 요소를 float으로 반환합니다
  - [`Comparator.as_integer()`](#sqlalchemy.types.JSON.Comparator.as_integer "sqlalchemy.types.JSON.Comparator.as_integer") - 요소를 정수로 반환합니다

  위 타입과의 비교가 다음과 같이 기대대로 작동하도록 보장하기 위해 지원 방언이 이 데이터 캐스터를 구현합니다:

  ```python
  # integer comparison
  data_table.c.data["some_integer_key"].as_integer() == 5

  # boolean comparison
  data_table.c.data["some_boolean"].as_boolean() == True
  ```

  참고

  데이터 캐스터 함수는 버전 1.3.11에서 새로 추가되었으며, 이전에 문서화된 CAST를 사용하는 방식을 대체합니다. 참고로 이전 방식은 다음과 같았습니다:

  ```python
  from sqlalchemy import cast, type_coerce
  from sqlalchemy import String, JSON

  cast(data_table.c.data["some_key"], String) == type_coerce(55, JSON)
  ```

  위의 경우는 이제 다음과 같이 직접 작동합니다:

  ```python
  data_table.c.data["some_key"].as_integer() == 5
  ```

  1.3.x 시리즈의 이전 비교 방식에 관한 자세한 내용은 SQLAlchemy 1.2 문서나 해당 버전 배포판의 doc/ 디렉터리에 포함된 HTML 파일을 참고하세요.

  **ORM을 사용할 때 JSON 열의 변경 감지하기**

  SQLAlchemy ORM과 함께 사용할 때 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입은 구조의 제자리 변경을 감지하지 않습니다. 이를 감지하려면 가장 전형적으로는 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 클래스를 사용하여 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장을 사용해야 합니다. 이 확장을 사용하면 데이터 구조의 “제자리” 변경이 작업 단위가 감지할 이벤트를 만들 수 있습니다. 딕셔너리가 관여하는 간단한 예제는 [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")의 예제를 참고하세요.

  또는 ORM 요소에 이전 구조를 교체하는 JSON 구조를 할당하면 항상 변경 이벤트가 트리거됩니다.

  **JSON null과 SQL NULL 지원**

  NULL 값으로 작업할 때 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입은 SQL NULL로 평가되는 열, 즉 값이 없는 것과 JSON으로 인코딩된 문자열 `"null"`을 구별하기 위해 두 가지 특정 상수의 사용을 권장합니다. SQL NULL 값을 삽입하거나 그 값에 대해 선택하려면 상수 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")을 사용하세요. 이 심볼은 특히 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입을 사용할 때 매개변수 값으로 전달할 수 있습니다. 이 데이터 타입에는 이 심볼을 열 값이 JSON `"null"`이 아니라 SQL NULL이어야 한다는 뜻으로 해석하는 특별한 로직이 있습니다:

  ```python
  from sqlalchemy import null

  conn.execute(table.insert(), {"json_value": null()})
  ```

  JSON `"null"` 값을 삽입하거나 그 값에 대해 선택하려면 상수 [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")을 사용하세요:

  ```python
  conn.execute(table.insert(), {"json_value": JSON.NULL})
  ```

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입은 [`JSON.none_as_null`](#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그를 지원합니다. 이 플래그를 True로 설정하면 Python 상수 `None`이 SQL NULL 값으로 평가되고, False로 설정하면 Python 상수 `None`이 JSON `"null"` 값으로 평가됩니다. NULL 값을 나타내기 위해 Python 값 `None`을 [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")과 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 중 하나와 함께 사용할 수 있지만, 이런 경우 [`JSON.none_as_null`](#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")의 값에 주의해야 합니다.

  **JSON 직렬화기 사용자 정의하기**

  [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")이 사용하는 JSON 직렬화기와 역직렬화기의 기본값은 Python의 `json.dumps` 함수와 `json.loads` 함수입니다. psycopg2 방언의 경우 psycopg2가 자체 사용자 정의 로더 함수를 사용하고 있을 수 있습니다.

  직렬화기/역직렬화기에 영향을 주려면, 현재 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 수준에서 [`create_engine.json_serializer`](engines.md#sqlalchemy.create_engine.params.json_serializer "sqlalchemy.create_engine") 매개변수와 [`create_engine.json_deserializer`](engines.md#sqlalchemy.create_engine.params.json_deserializer "sqlalchemy.create_engine") 매개변수를 통해 구성할 수 있습니다. 예를 들어 `ensure_ascii`를 끄려면 다음과 같습니다:

  ```python
  engine = create_engine(
      "sqlite://",
      json_serializer=lambda obj: json.dumps(obj, ensure_ascii=False),
  )
  ```

  더 보기

  [`sqlalchemy.dialects.postgresql.JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")

  [`sqlalchemy.dialects.postgresql.JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")

  [`sqlalchemy.dialects.mysql.JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")

  [`sqlalchemy.dialects.sqlite.JSON`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")

  [`sqlalchemy.dialects.oracle.JSON`](../dialects/oracle.md#sqlalchemy.dialects.oracle.JSON "sqlalchemy.dialects.oracle.JSON")

  | Member Name | 설명 |
  | --- | --- |
  | [as_boolean](#sqlalchemy.types.JSON.Comparator.as_boolean)() | 인덱싱된 값을 불리언으로 간주합니다. |
  | [as_float](#sqlalchemy.types.JSON.Comparator.as_float)() | 인덱싱된 값을 float으로 간주합니다. |
  | [as_integer](#sqlalchemy.types.JSON.Comparator.as_integer)() | 인덱싱된 값을 정수로 간주합니다. |
  | [as_json](#sqlalchemy.types.JSON.Comparator.as_json)() | 인덱싱된 값을 JSON으로 간주합니다. |
  | [as_numeric](#sqlalchemy.types.JSON.Comparator.as_numeric)() | 인덱싱된 값을 숫자/십진수로 간주합니다. |
  | [as_string](#sqlalchemy.types.JSON.Comparator.as_string)() | 인덱싱된 값을 문자열로 간주합니다. |
  | [bind_processor](#sqlalchemy.types.JSON.JSONElementType.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [literal_processor](#sqlalchemy.types.JSON.JSONElementType.literal_processor)() | 바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다. |
  | [NULL](#sqlalchemy.types.JSON.NULL) | NULL의 json 값을 기술합니다. |
  | [__init__](#sqlalchemy.types.JSON.__init__)() | [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다. |
  | [bind_processor](#sqlalchemy.types.JSON.bind_processor)() | 바인딩 값을 처리하는 변환 함수를 반환합니다. |
  | [comparator_factory](#sqlalchemy.types.JSON.comparator_factory) | [`Comparator`](#sqlalchemy.types.JSON.Comparator "sqlalchemy.sql.sqltypes.JSON.Comparator")의 별칭 |
  | [hashable](#sqlalchemy.types.JSON.hashable) | 플래그입니다. False이면 이 타입의 값이 해시 가능하지 않음을 뜻합니다. |
  | [operator_classes](#sqlalchemy.types.JSON.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [result_processor](#sqlalchemy.types.JSON.result_processor)() | 결과 행 값을 처리하는 변환 함수를 반환합니다. |
  | [should_evaluate_none](#sqlalchemy.types.JSON.should_evaluate_none) | True이면 Python 상수 `None`을 이 타입이 명시적으로 처리하는 것으로 간주합니다. |

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`, `sqlalchemy.types.Comparator`

    [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON")에 대한 비교 연산을 정의합니다.

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_boolean()**
      인덱싱된 값을 불리언으로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_boolean()).where(
          mytable.c.json_column["some_data"].as_boolean() == True
      )
      ```

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_float()**
      인덱싱된 값을 float으로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_float()).where(
          mytable.c.json_column["some_data"].as_float() == 29.75
      )
      ```

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_integer()**
      인덱싱된 값을 정수로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_integer()).where(
          mytable.c.json_column["some_data"].as_integer() == 5
      )
      ```

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_json()**
      인덱싱된 값을 JSON으로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_json())
      ```

      이는 보통 어떤 경우에든 인덱싱된 요소의 기본 동작입니다.

      전체 JSON 구조의 비교는 모든 백엔드에서 지원되지는 않을 수 있다는 점에 유의하세요.

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_numeric(*precision*, *scale*, *asdecimal=True*)**
      인덱싱된 값을 숫자/십진수로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_numeric(10, 6)).where(
          mytable.c.json_column["some_data"].as_numeric(10, 6) == 29.75
      )
      ```

      버전 1.4.0b2에 추가.

    ***method* [`sqlalchemy.types.JSON.Comparator.`](#sqlalchemy.types.JSON.Comparator)as_string()**
      인덱싱된 값을 문자열로 간주합니다.

      이는 [`type_coerce`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하는 것과 비슷하며, 보통 `CAST()`를 적용하지 않습니다.

      e.g.:

      ```python
      stmt = select(mytable.c.json_column["some_data"].as_string()).where(
          mytable.c.json_column["some_data"].as_string() == "some string"
      )
      ```

  ***class* JSONElementType**
    *상속 원본*: [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

    JSON 표현식의 인덱스/경로 요소를 위한 공통 함수입니다.

    ***method* [`sqlalchemy.types.JSON.JSONElementType.`](#sqlalchemy.types.JSON.JSONElementType)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[Any]**
      바인딩 값을 처리하는 변환 함수를 반환합니다.

      바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

      처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

      팁

      이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

      [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

      더 보기

      [기존 타입 보강하기](custom_types.md#types-typedecorator)

      **매개변수:**
        **dialect** – 사용 중인 Dialect 인스턴스입니다.

    ***method* [`sqlalchemy.types.JSON.JSONElementType.`](#sqlalchemy.types.JSON.JSONElementType)literal_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _LiteralProcessorType[Any]**
      바인딩을 사용하지 않고 직접 렌더링할 리터럴 값을 처리하는 변환 함수를 반환합니다.

      이 함수는 컴파일러가 “literal_binds” 플래그를 사용할 때 사용됩니다. 이 플래그는 보통 DDL 생성과, 백엔드가 바인딩된 매개변수를 받지 않는 특정 시나리오에서 사용됩니다.

      리터럴 Python 값을 유일한 위치 인수로 받아 SQL 문에 렌더링할 문자열 표현을 반환하는 콜러블을 반환합니다.

      팁

      이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

      [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_literal_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")의 구현을 제공하세요.

      더 보기

      [기존 타입 보강하기](custom_types.md#types-typedecorator)

  ***class* JSONIndexType**
    *상속 원본*: `sqlalchemy.types.JSONElementType`

    JSON 인덱스 값의 데이터 타입을 위한 자리 표시자입니다.

    특수 구문을 위해 JSON 인덱스 값을 실행 시점에 처리할 수 있게 합니다.

  ***class* JSONIntIndexType**
    *상속 원본*: `sqlalchemy.types.JSONIndexType`

    JSON 인덱스 값의 데이터 타입을 위한 자리 표시자입니다.

    특수 구문을 위해 JSON 인덱스 값을 실행 시점에 처리할 수 있게 합니다.

  ***class* JSONPathType**
    *상속 원본*: `sqlalchemy.types.JSONElementType`

    JSON 경로 연산을 위한 자리 표시자 타입입니다.

    경로 기반 인덱스 값을 실행 시점에 특정 SQL 구문으로 처리할 수 있게 합니다.

  ***class* JSONStrIndexType**
    *상속 원본*: `sqlalchemy.types.JSONIndexType`

    JSON 인덱스 값의 데이터 타입을 위한 자리 표시자입니다.

    특수 구문을 위해 JSON 인덱스 값을 실행 시점에 처리할 수 있게 합니다.

  ***attribute* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)NULL *= symbol('JSON_NULL')***
    NULL의 json 값을 기술합니다.

    이 값은 JSON 값 `"null"`을 값으로 사용하도록 강제하는 데 사용됩니다. Python `None` 값은 [`JSON.none_as_null`](#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그의 설정에 따라 SQL NULL이나 JSON `"null"`로 인식됩니다. [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL") 상수를 사용하면 이 설정과 관계없이 항상 JSON `"null"`로 해석할 수 있습니다. 이는 항상 SQL NULL로 해석되는 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소와 대조됩니다. 예:

    ```python
    from sqlalchemy import null
    from sqlalchemy.dialects.postgresql import JSON

    # will *always* insert SQL NULL
    obj1 = MyObject(json_value=null())

    # will *always* insert JSON string "null"
    obj2 = MyObject(json_value=JSON.NULL)

    session.add_all([obj1, obj2])
    session.commit()
    ```

    JSON NULL을 열의 기본값으로 설정하려면 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 사용하는 것이 가장 투명한 방법입니다:

    ```python
    Table(
        "my_table", metadata, Column("json_data", JSON, default=text("'null'"))
    )
    ```

    이 컨텍스트에서 [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")을 사용할 수도 있지만, 그러면 [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL") 값이 열의 값으로 반환되며, 이는 ORM의 컨텍스트나 기본값을 다른 용도로 사용하는 경우 바람직하지 않을 수 있습니다. SQL 표현식을 사용하면 생성된 기본값을 가져오는 컨텍스트 안에서 데이터베이스에서 값을 다시 가져옵니다.

  ***method* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)__init__(*none_as_null: bool = False*)**
    [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 생성합니다.

    **매개변수:**
      **none_as_null=False** –

      True이면 값 `None`을 `null`의 JSON 인코딩이 아니라 SQL NULL 값으로 저장합니다. 이 플래그가 False일 때도 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소를 사용하여 NULL 값을 저장할 수 있다는 점에 유의하세요. 이 구성 요소는 [`JSON`](#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입이 SQL NULL로 특별히 해석하는 매개변수 값으로 직접 전달할 수 있습니다:

      ```python
      from sqlalchemy import null

      conn.execute(table.insert(), {"data": null()})
      ```

      참고

      [`JSON.none_as_null`](#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")은 [`Column.default`](metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")와 [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 값에는 적용되지 **않습니다**. 이 매개변수에 `None` 값을 전달하는 것은 “기본값이 없음”을 뜻합니다.

      또한 SQL 비교 표현식에서 사용할 때 Python 값 `None`은 계속 JSON NULL이 아니라 SQL null을 가리킵니다. [`JSON.none_as_null`](#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그는 명시적으로 INSERT 문이나 UPDATE 문 안에서 값을 **저장**하는 것을 가리킵니다. JSON null과 비교하려는 SQL 표현식에는 [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL") 값을 사용해야 합니다.

      더 보기

      [`JSON.NULL`](#sqlalchemy.types.JSON.NULL "sqlalchemy.types.JSON.NULL")

  ***method* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)bind_processor(*dialect*)**
    바인딩 값을 처리하는 변환 함수를 반환합니다.

    바인딩 매개변수 값을 유일한 위치 인수로 받아 DB-API에 보낼 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_bind_param()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***attribute* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)comparator_factory**
    [`Comparator`](#sqlalchemy.types.JSON.Comparator "sqlalchemy.sql.sqltypes.JSON.Comparator")의 별칭

  ***attribute* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)hashable *= False***
    플래그입니다. False이면 이 타입의 값이 해시 가능하지 않음을 뜻합니다.

    ORM이 결과 목록을 고유하게 만들 때 사용합니다.

  ***attribute* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 4154***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***method* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)result_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *coltype: object*) → _ResultProcessorType[_T_JSON] | None**
    결과 행 값을 처리하는 변환 함수를 반환합니다.

    결과 행의 열 값을 유일한 위치 인수로 받아 사용자에게 반환할 값을 반환하는 콜러블을 반환합니다.

    처리가 필요하지 않으면 메서드는 `None`을 반환해야 합니다.

    팁

    이 메서드는 **방언별 타입 객체**를 기준으로만 호출됩니다. 이 객체는 **사용 중인 방언의 비공개 객체**인 경우가 많으며 공개된 타입 객체와 같지 않습니다. 따라서 [`UserDefinedType`](custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스의 서브클래스를 명시적으로 만드는 경우가 아니면, 대안적인 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 제공하기 위해 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 서브클래스를 만드는 것은 현실적이지 않습니다.

    [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor")에 대안적인 동작을 제공하려면 [`TypeDecorator`](custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 구현하고 [`TypeDecorator.process_result_value()`](custom_types.md#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")의 구현을 제공하세요.

    더 보기

    [기존 타입 보강하기](custom_types.md#types-typedecorator)

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – cursor.description에서 받은 DBAPI coltype 인수입니다.

  ***attribute* [`sqlalchemy.types.JSON.`](#sqlalchemy.types.JSON)should_evaluate_none*: bool***
    True이면 Python 상수 `None`을 이 타입이 명시적으로 처리하는 것으로 간주합니다.

    ORM은 이 플래그를 사용하여, INSERT 문에서 열을 생략하여 열 수준 기본값을 발동시키는 대신 열에 명시적인 `None` 값을 전달한다는 것을 나타냅니다. JSON 타입처럼 Python None에 대해 특별한 동작을 하는 타입이 None 값을 명시적으로 처리하고 싶음을 나타낼 수도 있습니다.

    기존 타입에 이 플래그를 설정하려면 [`TypeEngine.evaluates_none()`](type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none") 메서드를 사용하세요.

    더 보기

    [`TypeEngine.evaluates_none()`](type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none")

***class* sqlalchemy.types.INTEGER**
  *상속 원본*: [`sqlalchemy.types.Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer")

  SQL INT 또는 INTEGER 타입입니다.

  더 보기

  [`Integer`](#sqlalchemy.types.Integer "sqlalchemy.types.Integer") - 기본 타입의 문서.

***class* sqlalchemy.types.NCHAR**
  *상속 원본*: [`sqlalchemy.types.Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")

  SQL NCHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.NCHAR.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.NCHAR.`](#sqlalchemy.types.NCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.types.NVARCHAR**
  *상속 원본*: [`sqlalchemy.types.Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")

  SQL NVARCHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.NVARCHAR.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.NVARCHAR.`](#sqlalchemy.types.NVARCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.types.NUMERIC**
  *상속 원본*: [`sqlalchemy.types.Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")

  SQL NUMERIC 타입입니다.

  더 보기

  [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.NUMERIC.__init__)() | Numeric을 생성합니다. |

  ***method* [`sqlalchemy.types.NUMERIC.`](#sqlalchemy.types.NUMERIC)__init__(*precision: int | None = None*, *scale: int | None = None*, *decimal_return_scale: int | None = None*, *asdecimal: bool = True*)**
    *상속 원본*: [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 `sqlalchemy.types.Numeric.__init__` 메서드

    Numeric을 생성합니다.

    **매개변수:**
      - **precision** – DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다.
      - **scale** – DDL `CREATE TABLE`에서 사용할 숫자 스케일입니다.
      - **asdecimal** – 기본값은 True입니다. 값을 Python Decimal 객체로 보내야 하는지, float으로 보내야 하는지를 나타냅니다. DBAPI마다 데이터 타입에 따라 둘 중 하나를 보냅니다. Numeric 타입은 반환 값이 모든 DBAPI에서 일관되게 둘 중 하나가 되도록 보장합니다.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. 기본 [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 MySQL 부동소수점 타입처럼 명시적인 “.scale” 값을 포함하는 타입은 달리 지정하지 않으면 “.scale”의 값을 decimal_return_scale의 기본값으로 사용합니다.

    `Numeric` 타입을 사용할 때는 asdecimal 설정이 사용 중인 DBAPI에 적절한지 주의해야 합니다. Numeric이 Decimal->float 또는 float->Decimal 변환을 적용하면 받은 모든 결과 열에 대해 이 변환으로 추가 성능 오버헤드가 발생합니다.

    Decimal을 네이티브로 반환하는 DBAPI(예: psycopg2)는 `True` 설정에서 정확도가 더 좋고 성능도 더 높습니다. Decimal로의 네이티브 변환이 부동소수점 문제를 줄이고 Numeric 타입 자체가 추가 변환을 적용할 필요가 없기 때문입니다. 그러나 float을 네이티브로 반환하는 다른 DBAPI에서는 추가 변환 오버헤드가 *발생하며*, 여전히 부동소수점 데이터 손실의 영향을 받습니다. 이 경우 `asdecimal=False`는 적어도 추가 변환 오버헤드를 제거합니다.

***class* sqlalchemy.types.REAL**
  *상속 원본*: [`sqlalchemy.types.Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")

  SQL REAL 타입입니다.

  더 보기

  [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") - 기본 타입의 문서.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.REAL.__init__)() | Float을 생성합니다. |

  ***method* [`sqlalchemy.types.REAL.`](#sqlalchemy.types.REAL)__init__(*precision: int | None = None*, *asdecimal: bool = False*, *decimal_return_scale: int | None = None*)**
    *상속 원본*: [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")의 `sqlalchemy.types.Float.__init__` 메서드

    Float을 생성합니다.

    **매개변수:**
      - **precision** –

        DDL `CREATE TABLE`에서 사용할 숫자 정밀도입니다. 백엔드는 범용 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 이 정밀도가 자릿수를 나타내도록 보장하려고 **해야 합니다**.

        참고

        Oracle Database 백엔드의 경우, Oracle Database가 소수 자릿수로 지정한 부동소수점 정밀도를 지원하지 않으므로 DDL을 렌더링할 때 [`Float.precision`](#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 매개변수를 받지 않습니다. 대신 Oracle Database 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하고 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT") 매개변수를 지정하세요. 이는 SQLAlchemy 버전 2.0에서 새로 추가되었습니다.

        Oracle Database의 이진 정밀도를 별도로 지정하는, 데이터베이스에 독립적인 [`Float`](#sqlalchemy.types.Float "sqlalchemy.types.Float")을 만들려면 [`TypeEngine.with_variant()`](type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 다음과 같이 사용하세요:

        ```python
        from sqlalchemy import Column
        from sqlalchemy import Float
        from sqlalchemy.dialects import oracle

        Column(
            "float_data",
            Float(5).with_variant(oracle.FLOAT(binary_precision=16), "oracle"),
        )
        ```
      - **asdecimal** – [`Numeric`](#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")의 플래그와 같지만 기본값이 `False`입니다. 이 플래그를 `True`로 설정하면 부동소수점 변환이 일어난다는 점에 유의하세요.
      - **decimal_return_scale** – 부동소수점 수를 Python 십진수로 변환할 때 사용할 기본 스케일입니다. 부동소수점 값은 십진 부정확성 때문에 보통 훨씬 길고, 대부분의 부동소수점 데이터베이스 타입에는 “스케일” 개념이 없으므로, 기본적으로 부동소수점 타입은 변환할 때 처음 열 자리의 소수 자릿수를 찾습니다. 이 값을 지정하면 그 길이를 재정의합니다. “스케일”을 포함하는 MySQL 부동소수점 타입은 달리 지정하지 않으면 “스케일”을 decimal_return_scale의 기본값으로 사용한다는 점에 유의하세요.

***class* sqlalchemy.types.SMALLINT**
  *상속 원본*: [`sqlalchemy.types.SmallInteger`](#sqlalchemy.types.SmallInteger "sqlalchemy.types.SmallInteger")

  SQL SMALLINT 타입입니다.

  더 보기

  [`SmallInteger`](#sqlalchemy.types.SmallInteger "sqlalchemy.types.SmallInteger") - 기본 타입의 문서.

***class* sqlalchemy.types.TEXT**
  *상속 원본*: [`sqlalchemy.types.Text`](#sqlalchemy.types.Text "sqlalchemy.types.Text")

  SQL TEXT 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.TEXT.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.TEXT.`](#sqlalchemy.types.TEXT)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.

***class* sqlalchemy.types.TIME**
  *상속 원본*: [`sqlalchemy.types.Time`](#sqlalchemy.types.Time "sqlalchemy.types.Time")

  SQL TIME 타입입니다.

***class* sqlalchemy.types.TIMESTAMP**
  *상속 원본*: [`sqlalchemy.types.DateTime`](#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")

  SQL TIMESTAMP 타입입니다.

  [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입은 PostgreSQL과 Oracle Database 같은 일부 백엔드에서 시간대 저장을 지원합니다. 이런 백엔드에서 “TIMESTAMP WITH TIMEZONE”을 활성화하려면 `TIMESTAMP.timezone` 인수를 사용하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.TIMESTAMP.__init__)() | 새 [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")를 생성합니다. |
  | [get_dbapi_type](#sqlalchemy.types.TIMESTAMP.get_dbapi_type)() | 기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다. |

  ***method* [`sqlalchemy.types.TIMESTAMP.`](#sqlalchemy.types.TIMESTAMP)__init__(*timezone: bool = False*)**
    새 [`TIMESTAMP`](#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")를 생성합니다.

    **매개변수:**
      **timezone** – 불리언입니다. 대상 데이터베이스에서 사용할 수 있으면 TIMESTAMP 타입이 시간대 지원을 활성화해야 함을 나타냅니다. 방언별로 “TIMESTAMP WITH TIMEZONE”과 비슷합니다. 대상 데이터베이스가 시간대를 지원하지 않으면 이 플래그는 무시됩니다.

  ***method* [`sqlalchemy.types.TIMESTAMP.`](#sqlalchemy.types.TIMESTAMP)get_dbapi_type(*dbapi*)**
    기반 DB-API에 대응하는 타입 객체가 있으면 반환합니다.

    예를 들어 `setinputsizes()`를 호출할 때 유용할 수 있습니다.

***class* sqlalchemy.types.UUID**
  *상속 원본*: [`sqlalchemy.types.Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid"), `sqlalchemy.types.NativeForEmulated`

  SQL UUID 타입을 나타냅니다.

  이는 데이터베이스에 독립적인 [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입의 SQL 네이티브 형식이며, `UUID`의 이전 PostgreSQL 전용 버전과 하위 호환됩니다.

  [`UUID`](#sqlalchemy.types.UUID "sqlalchemy.types.UUID") 데이터 타입은 `UUID`라는 SQL 데이터 타입이 있는 데이터베이스에서만 작동합니다. SQL Server를 포함하여 정확히 이 이름의 타입이 없는 백엔드에서는 작동하지 않습니다. SQL Server의 `UNIQUEIDENTIFIER` 데이터 타입을 포함하여 네이티브 지원이 있는, 백엔드에 독립적인 UUID 값에는 [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입을 사용하세요.

  버전 2.0에 추가.

  더 보기

  [`Uuid`](#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.UUID.__init__)() | [`UUID`](#sqlalchemy.types.UUID "sqlalchemy.types.UUID") 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.UUID.`](#sqlalchemy.types.UUID)__init__(*as_uuid: bool = True*)**
    [`UUID`](#sqlalchemy.types.UUID "sqlalchemy.types.UUID") 타입을 생성합니다.

    **매개변수:**
      **as_uuid=True** –

      True이면 값을 Python uuid 객체로 해석하고, DBAPI를 통해 문자열로 또는 문자열에서 변환합니다.

      버전 2.0에서 변경: `as_uuid`의 기본값은 이제 `True`입니다.

***class* sqlalchemy.types.VARBINARY**
  *상속 원본*: `sqlalchemy.types._Binary`

  SQL VARBINARY 타입입니다.

***class* sqlalchemy.types.VARCHAR**
  *상속 원본*: [`sqlalchemy.types.String`](#sqlalchemy.types.String "sqlalchemy.types.String")

  SQL VARCHAR 타입입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.types.VARCHAR.__init__)() | 문자열을 담는 타입을 생성합니다. |

  ***method* [`sqlalchemy.types.VARCHAR.`](#sqlalchemy.types.VARCHAR)__init__(*length: int | None = None*, *collation: str | None = None*, *collation_schema: str | None = None*)**
    *상속 원본*: [`String`](#sqlalchemy.types.String "sqlalchemy.types.String")의 `sqlalchemy.types.String.__init__` 메서드

    문자열을 담는 타입을 생성합니다.

    **매개변수:**
      - **length** – 선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열의 길이입니다. `CREATE TABLE`을 내보내지 않으면 생략해도 안전합니다. 특정 데이터베이스는 DDL에서 사용할 `length`를 요구할 수 있으며, 길이가 없는 `VARCHAR`가 포함되어 있으면 `CREATE TABLE` DDL을 내보낼 때 예외가 발생합니다. 값이 바이트로 해석되는지 문자로 해석되는지는 데이터베이스에 따라 다릅니다.
      - **collation** –

        선택 사항이며, DDL 표현식과 CAST 표현식에서 사용할 열 수준 콜레이션입니다. SQLite, MySQL, PostgreSQL이 지원하는 COLLATE 키워드를 사용하여 렌더링합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(select(cast("some string", String(collation="utf8"))))
        SELECT CAST(:param_1 AS VARCHAR COLLATE utf8) AS anon_1
        ```

        참고

        대부분의 경우 ASCII가 아닌 데이터를 저장할 것으로 예상되는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에는 [`Unicode`](#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이나 [`UnicodeText`](#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입을 사용해야 합니다. 이 데이터 타입은 데이터베이스에서 올바른 타입이 사용되도록 보장합니다.
      - **collation_schema** –

        선택 사항이며, [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드에서 사용합니다. 현재 PostgreSQL에서 지원되는 것으로 알려져 있습니다. [`String.collation`](#sqlalchemy.types.String.params.collation "sqlalchemy.types.String")도 있어야 합니다. 예:

        ```pycon+sql
        >>> from sqlalchemy import cast, select, String
        >>> print(
        ...     select(
        ...         cast(
        ...             "some string",
        ...             String(
        ...                 collation="my_collation",
        ...                 collation_schema="my_schema",
        ...             ),
        ...         )
        ...     )
        ... )
        SELECT CAST(:param_1 AS VARCHAR COLLATE "my_schema"."my_collation") AS anon_1
        ```

        버전 2.1에 추가.
