<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_13.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 1.3 변경 이력

## 1.3.25

릴리스 날짜 없음

### orm

- **[orm] [bug]**

  영속 객체와 함께 사용할 때, 기본 키의 열 이름이 어트리뷰트 이름과 다른 매핑의 기본 키를 추적하지 못하던 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")의 문제를 수정했습니다.

  참고: [#6392](https://www.sqlalchemy.org/trac/ticket/6392)

### schema

- **[schema] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 이제 최소한 [`Table.name`](../core/metadata.md#sqlalchemy.schema.Table.params.name "sqlalchemy.schema.Table")과 [`Table.metadata`](../core/metadata.md#sqlalchemy.schema.Table.params.metadata "sqlalchemy.schema.Table") 인수를 위치 인수로 전달하지 않고 인스턴스화되면 유익한 오류 메시지를 발생시킵니다. 이전에는 이를 키워드 인수로 전달하면 객체가 조용히 올바르게 초기화되지 못했습니다.

  참고: [#6135](https://www.sqlalchemy.org/trac/ticket/6135)

### postgresql

- **[postgresql] [bug] [regression]**

  [#6023](https://www.sqlalchemy.org/trac/ticket/6023)으로 인해 발생한 회귀를 수정했습니다. psycopg2를 사용할 때 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 안의 요소에 적용되는 PostgreSQL 캐스트 연산자가, 데이터 타입이 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 어댑터의 인스턴스 안에도 포함된 경우 올바른 타입을 사용하지 못했습니다.

  추가로, `Variant(ARRAY(some_schema_type))`를 사용할 때 올바른 CREATE TYPE을 내보내는 지원을 바로잡습니다.

  참고: [#6182](https://www.sqlalchemy.org/trac/ticket/6182)

### mysql

- **[mysql] [bug] [mariadb]**

  MariaDB 10.6 시리즈에 대응하기 위한 수정입니다. 여기에는 mariadb-connector Python 드라이버(SQLAlchemy 1.4에서만 지원)와, mysqlclient DBAPI가 자동으로 사용하는 네이티브 10.6 클라이언트 라이브러리(1.3과 1.4 모두에 적용) 양쪽의 하위 호환되지 않는 변경이 포함됩니다. 인코딩을 “utf8”로 지정하면 이제 이 클라이언트 라이브러리들이 “utf8mb3” 인코딩 기호를 보고하여, 이 기호를 예상하지 않는 MySQL 방언 안에서 조회 및 인코딩 오류로 이어집니다. 이 utf8mb3 기호가 보고되는 것을 수용하도록 MySQL 기본 라이브러리와 테스트 스위트를 모두 업데이트했습니다. 지원해 주신 Georg Richter님께 감사드립니다.

  참고: [#7115](https://www.sqlalchemy.org/trac/ticket/7115), [#7136](https://www.sqlalchemy.org/trac/ticket/7136)

### sqlite

- **[sqlite] [bug]**

  url로 전달되는 pysqlcipher의 암호화 관련 프라그마에 대한 참고 사항을 추가합니다.

  참고: [#6589](https://www.sqlalchemy.org/trac/ticket/6589)

## 1.3.24

릴리스: March 30, 2021

### orm

- **[orm] [bug]**

  passive_deletes가 다대일 관계를 위한 것이 아니라고 알리는 아주 오래된 경고를 제거했습니다. 많은 경우 이 매개변수를 다대일 관계에 두는 것이 의도한 바가 아닐 가능성이 크지만, 그러한 관계에서 이어지는 삭제 연쇄를 허용하지 않으려는 사용 사례가 있습니다.

  참고: [#5983](https://www.sqlalchemy.org/trac/ticket/5983)
- **[orm] [bug]**

  테이블 중 하나에 조인 과정 안에서 [`NoReferenceError`](../core/exceptions.md#sqlalchemy.exc.NoReferenceError "sqlalchemy.exc.NoReferenceError")를 발생시키는, 관련 없고 해석할 수 없는 외래 키 제약 조건이 있는 경우 두 테이블을 조인하는 과정이 실패할 수 있던 문제를 수정했습니다. 이 예외는 조인을 완료할 수 있도록 우회할 수 있는 것이었습니다. 과정 안에서 예외의 중요성을 검사하던 로직이 구조에 대해 가정을 했고 그 가정이 실패했습니다.

  참고: [#5952](https://www.sqlalchemy.org/trac/ticket/5952)
- **[orm] [bug]**

  합성 프로퍼티의 새로 고침 핸들러가 객체를 mutable 확장이 처리하지 않는 새 객체로 대체했기 때문에, 부모 객체가 이미 로드된 상태에서 이후의 쿼리 대상에 포함되면 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 구조가 잘못된 상태에 놓일 수 있던 문제를 수정했습니다.

  참고: [#6001](https://www.sqlalchemy.org/trac/ticket/6001)

### engine

- **[engine] [bug]**

  시퀀스와 같은 [`DefaultGenerator`](../core/defaults.md#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator") 객체를 직접 실행하는 사용 사례에서 “schema_translate_map” 기능이 고려되지 않던 버그를 수정했습니다. 여기에는 implicit_returning이 비활성화되었을 때 기본 키 값을 생성하기 위해 이들이 “사전 실행”되는 경우가 포함되었습니다.

  참고: [#5929](https://www.sqlalchemy.org/trac/ticket/5929)

### schema

- **[schema] [bug]**

  [#2892](https://www.sqlalchemy.org/trac/ticket/2892), [#2919](https://www.sqlalchemy.org/trac/ticket/2919), [#3832](https://www.sqlalchemy.org/trac/ticket/3832)의 어떤 조합으로 처음 도입된 버그를 수정했습니다. “impl”도 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")인 경우 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 연결 이벤트가 “impl” 클래스에 대해 중복되었습니다. 실제 사례로, `create_constraint=True` 플래그가 설정되면 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 또는 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")에 대한 모든 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")가 중복으로 생겼습니다.

  참고: [#6152](https://www.sqlalchemy.org/trac/ticket/6152)
- **[schema] [bug] [sqlite]**

  제약 조건에 부여된 이름 안의 의도하지 않은 상태 변경으로 인해, [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이나 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이 생성한 CHECK 제약 조건이 첫 컴파일 이후 명명 규칙을 올바르게 렌더링하지 못하던 문제를 수정했습니다. 이 문제는 0.9에서 이슈 #3067의 수정에서 처음 도입되었으며, 이번 수정은 당시 취한 접근 방식을 개정합니다. 그 접근 방식은 필요 이상으로 복잡했던 것으로 보입니다.

  참고: [#6007](https://www.sqlalchemy.org/trac/ticket/6007)
- **[schema] [bug]**

  열 이름/키 등을 규칙의 일부로 사용하는 기본 키 제약 조건 명명 규칙에 대한 지원을 바로잡고 구현했습니다. 특히 여기에는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 자동으로 연결되는 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체가, 새 기본 키 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 테이블에 추가되고 이어서 제약 조건에 추가될 때 이름을 업데이트하는 것이 포함됩니다. 열이 없거나, 이름이 없거나, 빈 이름이 있는 경우를 포함하여 이 제약 조건 생성 과정과 관련된 내부 실패 유형을 이제 처리합니다.

  참고: [#5919](https://www.sqlalchemy.org/trac/ticket/5919)
- **[schema] [bug]**

  주어진 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 전체 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 직접 관련되지 않고 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에만 관련되더라도, 여러 테이블을 삭제할 때 모든 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체가 모든 테이블 다음에 삭제되도록 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체의 DROP 문을 내보내는 로직을 조정했습니다. 이 사용 사례는 같은 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 동시에 둘 이상의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 연결되는 것을 지원합니다.

  참고: [#6071](https://www.sqlalchemy.org/trac/ticket/6071)

### postgresql

- **[postgresql] [bug]**

  [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by")를 사용하면 특정 조건에서 ARRAY(NullType)이 반환되어 결과 객체가 데이터를 올바르게 반환하는 것을 방해하던 문제를 수정했습니다.

  참고: [#5989](https://www.sqlalchemy.org/trac/ticket/5989)
- **[postgresql] [bug] [reflection]**

  ”NOT NULL”을 표현하는 열이 해당 도메인의 null 허용 여부보다 우선하도록 PostgreSQL 리플렉션의 문제를 수정했습니다.

  참고: [#6161](https://www.sqlalchemy.org/trac/ticket/6161)
- **[postgresql] [bug] [types]**

  ARRAY 요소를 포함하는 바운드 매개변수에 대해 명시적인 PostgreSQL 스타일 캐스트를 내보내도록 psycopg2 방언을 조정했습니다. 이를 통해 배열 안에서 모든 범위의 데이터 타입이 올바르게 작동할 수 있습니다. asyncpg 방언은 이미 최종 문에서 이러한 내부 캐스트를 생성하고 있었습니다. 여기에는 배열 슬라이스 업데이트와 PostgreSQL 전용 `ARRAY.contains()` 메서드에 대한 지원도 포함됩니다.

  참고: [#6023](https://www.sqlalchemy.org/trac/ticket/6023)

### mssql

- **[mssql] [bug] [reflection]**

  오래된 SQL Server 2005 버전의 SQL Server 리플렉션 문제를 수정했습니다. EXEC 키워드를 앞에 붙이지 않으면 sp_columns 호출이 올바르게 진행되지 않았습니다. 이 메서드는 현재 1.4 시리즈에서 사용되지 않습니다.

  참고: [#5921](https://www.sqlalchemy.org/trac/ticket/5921)

## 1.3.23

릴리스: February 1, 2021

### sql

- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 타입에 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드를 사용하면, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 인스턴스의 체인을 대신 검사하려던 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 규칙 때문에 사용 중인 방언별 매핑을 고려하지 못하던 버그를 수정했습니다.

  참고: [#5816](https://www.sqlalchemy.org/trac/ticket/5816)

### postgresql

- **[postgresql] [bug]**

  SQLAlchemy 1.3에 한해 setup.py는 pg8000을 1.16.6보다 낮은 버전으로 고정합니다. 1.16.6 이상 버전은 SQLAlchemy 1.4에서 지원됩니다. Giuseppe Lumia님이 풀 리퀘스트를 제공했습니다.

  참고: [#5645](https://www.sqlalchemy.org/trac/ticket/5645)
- **[postgresql] [bug]**

  임시 열 표현식을 활용하는 PostgreSQL [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint")와 함께 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")(1.3에서는 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")라고 함)를 사용하면 올바르게 복사되지 않던 문제를 수정했습니다.

  참고: [#5850](https://www.sqlalchemy.org/trac/ticket/5850)

### mysql

- **[mysql] [usecase]**

  이제 MySQL >= (8, 0, 17) 및 MariaDb >= (10, 4, 5)에서 `FLOAT`로의 캐스트가 지원됩니다.

  참고: [#5808](https://www.sqlalchemy.org/trac/ticket/5808)
- **[mysql] [bug] [reflection]**

  부정 기호가 있는 숫자 값에서 MySQL 서버 기본값 리플렉션이 실패하던 버그를 수정했습니다.

  참고: [#5860](https://www.sqlalchemy.org/trac/ticket/5860)
- **[mysql] [bug]**

  최대 식별자 길이 255가, 크기 제한이 모두 64인 인덱스뿐 아니라 모든 유형의 제약 조건 이름에 너무 길었던 MySQL 방언의 오래된 버그를 수정했습니다. 메타데이터 명명 규칙이 이 영역에서 너무 긴 이름을 만들 수 있으므로, DDL 컴파일러 안의 식별자 생성기에 이 제한을 적용합니다.

  참고: [#5898](https://www.sqlalchemy.org/trac/ticket/5898)
- **[mysql] [bug]**

  이제 “database”와 “password”로 대체된 “db” 및 “passwd” 매개변수에 대한 사용 중단 경고를 포함하여, PyMySQL 1.0 릴리스로 인해 발생한 사용 중단 경고를 수정했습니다.

  참고: [#5821](https://www.sqlalchemy.org/trac/ticket/5821)
- **[mysql] [bug]**

  [#5462](https://www.sqlalchemy.org/trac/ticket/5462)의 수정으로 인해 발생한 SQLAlchemy 1.3.20의 회귀를 수정했습니다. 그 수정은 백엔드가 요구하는 대로 인덱스의 MySQL 함수 표현식에 이중 괄호를 추가하는데, 이것이 의도치 않게 임의의 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 표현식과 Alembic의 내부 텍스트 구성 요소까지 포함하도록 확장되었습니다. 이들은 이중 괄호를 의미하지 않는 임의의 인덱스 표현식을 위해 Alembic에 필요합니다. 이 검사를 이진/단항/함수 표현식만 직접 포함하도록 좁혔습니다.

  참고: [#5800](https://www.sqlalchemy.org/trac/ticket/5800)

### oracle

- **[oracle] [bug]**

  SQLAlchemy 1.3.11의 [#4894](https://www.sqlalchemy.org/trac/ticket/4894)로 인해 도입된 Oracle 방언의 회귀를 수정했습니다. 임의의 SQL 표현식이 열이 아닌 경우의 “server_default” 검사 때문에, UPDATE의 RETURNING에서 SQL 표현식을 사용하면 컴파일에 실패했습니다.

  참고: [#5813](https://www.sqlalchemy.org/trac/ticket/5813)
- **[oracle] [bug]**

  [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 통해 CLOB/BLOB 열을 가져오면 반환 시 LOB 값을 읽어야 하므로 실패하던 Oracle 방언의 버그를 수정했습니다. 추가로 Python 2에서 RETURNING을 통한 Unicode 값 조회 지원을 바로잡았습니다.

  참고: [#5812](https://www.sqlalchemy.org/trac/ticket/5812)

### misc

- **[bug] [ext]**

  셀렉터블의 `.c` 컬렉션을 위한 “키”를 생성하려고 할 때 가끔 호출되는 문자열화가, 열이 `sqlalchemy.ext.compiler` 확장을 사용하는 레이블 없는 사용자 정의 SQL 구조이고 기본 컴파일 형태를 제공하지 않은 경우 실패하던 문제를 수정했습니다. 이는 드문 경우처럼 보이지만, 조인 즉시 로딩과 함께 이 표현식을 “order by”에 사용하는 경우와 같은 일부 ORM 시나리오에서 호출될 수 있습니다. 문제는 기본 컴파일러 함수가 없을 때 [`UnsupportedCompilationError`](../core/exceptions.md#sqlalchemy.exc.UnsupportedCompilationError "sqlalchemy.exc.UnsupportedCompilationError")가 아니라 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생한다는 것이었습니다.

  참고: [#5836](https://www.sqlalchemy.org/trac/ticket/5836)

## 1.3.22

릴리스: December 18, 2020

### oracle

- **[oracle] [bug]**

  Oracle의 격리 수준 지원을 구현한 [#5755](https://www.sqlalchemy.org/trac/ticket/5755)로 인해 발생한 회귀를 수정했습니다. 많은 Oracle 계정에 실제로 `v$transaction` 뷰를 쿼리할 권한이 없다는 보고가 있어, 데이터베이스 연결 시 실패하면 정상적으로 대체하도록 이 기능을 변경했습니다. 이 경우 방언은 SQLAlchemy 1.3.21 이전과 같이 “READ COMMITTED”를 기본 격리 수준으로 가정합니다. 그러나 이 제한이 있는 Oracle 데이터베이스는 사용자가 현재 격리 수준을 읽는 것을 명시적으로 허용하지 않으므로, [`Connection.get_isolation_level()`](../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") 메서드를 명시적으로 사용하면 이제 반드시 예외가 발생해야 합니다.

  참고: [#5784](https://www.sqlalchemy.org/trac/ticket/5784)

## 1.3.21

릴리스: December 17, 2020

### orm

- **[orm] [bug]**

  매핑된 클래스나 매핑된 클래스의 문자열 이름이 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")에 전달되는 경우에 대한 포괄적인 검사와 유익한 오류 메시지를 추가했습니다. 이는 명확한 메시지가 필요한 매우 흔한 오류입니다.

  추가로, [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수와 관련하여 매핑된 클래스와 그 테이블의 문자열 이름이 동일하면 이 매개변수를 해석할 때 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 우선하는 새 규칙을 클래스 레지스트리 해석에 추가했습니다. 다른 모든 경우에는 클래스와 테이블이 같은 이름을 공유하면 계속 클래스를 우선합니다.

  참고: [#5774](https://www.sqlalchemy.org/trac/ticket/5774)
- **[orm] [bug]**

  이미 만료된 `_ormsession.Session` 안의 객체가 “evaluate” 동기화 전략에 의해 새로 고쳐질 때 불필요하게 개별적으로 SELECT되던 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")의 버그를 수정했습니다.

  참고: [#5664](https://www.sqlalchemy.org/trac/ticket/5664)
- **[orm] [bug]**

  [`InstanceEvents.load()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")와 같은 ORM 이벤트의 `restore_load_context` 옵션에서, 이벤트 핸들러가 처음 설정된 후 매핑된 서브클래스로 플래그가 전달되지 않던 버그를 수정했습니다.

  참고: [#5737](https://www.sqlalchemy.org/trac/ticket/5737)

### sql

- **[sql] [bug]**

  [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")과 같은 returning() 메서드는 아직 추가 연산을 지원하지 않으므로 여러 번 호출되면 경고가 발생합니다. 버전 1.4는 이에 대한 추가 연산을 지원합니다. 추가로, [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")과 `ValuesBase.return_defaults()` 메서드는 상호 배타적이므로 이 둘을 어떤 식으로든 조합하면 이제 오류가 발생합니다. 이전에는 작업이 조용히 실패했습니다.

  참고: [#5691](https://www.sqlalchemy.org/trac/ticket/5691)
- **[sql] [bug]**

  MySQL / PostgreSQL “on conflict / on duplicate key”와 같은 일부 구조가 `Compiler` 객체의 상태가 최상위 문인 자신의 문에 고정되어 있다는 점에 의존하던 구조적 컴파일러 문제를 수정했습니다. 이는 SQL 문에 연결된 DDL 구조처럼 이러한 문이 다른 컨텍스트에서 분기된 경우 실패했습니다.

  참고: [#5656](https://www.sqlalchemy.org/trac/ticket/5656)

### postgresql

- **[postgresql] [usecase]**

  이 제약 조건에서 연산자 클래스 지정을 지원하기 위해 [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 객체에 새 매개변수 [`ExcludeConstraint.ops`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint.params.ops "sqlalchemy.dialects.postgresql.ExcludeConstraint")를 추가했습니다. Alon Menczer님이 풀 리퀘스트를 제공했습니다.

  참고: [#5604](https://www.sqlalchemy.org/trac/ticket/5604)
- **[postgresql] [bug] [mysql]**

  1.3.2에서 PostgreSQL 방언에 도입되고 1.3.18에서 MySQL 방언의 기능에도 복사된 회귀를 수정했습니다. [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update")의 인수로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 같이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 아닌 구조를 사용하면 PostgreSQL이나 MySQL 컴파일러 안에서 올바르게 처리되지 못했습니다.

  참고: [#5729](https://www.sqlalchemy.org/trac/ticket/5729)

### mysql

- **[mysql] [bug] [reflection]**

  MariaDB에서만, 값에 소수점이 포함된 서버 기본값이 올바르게 리플렉션되지 않아 리플렉션된 테이블에 서버 기본값이 아예 없게 되던 문제를 수정했습니다.

  참고: [#5744](https://www.sqlalchemy.org/trac/ticket/5744)
- **[mysql] [sql]**

  MySQL 방언의 `RESERVED_WORDS` 목록에 빠져 있던 키워드 `action`, `level`, `mode`, `status`, `text`, `time`을 추가했습니다. Oscar Batori님이 풀 리퀘스트를 제공했습니다.

  참고: [#5696](https://www.sqlalchemy.org/trac/ticket/5696)

### sqlite

- **[sqlite] [usecase]**

  테이블을 `CREATE TABLE … WITHOUT ROWID`로 생성할 수 있도록 `sqlite_with_rowid=False` 방언 키워드를 추가했습니다. 패치는 Sean Anderson님 제공.

  참고: [#5685](https://www.sqlalchemy.org/trac/ticket/5685)

### mssql

- **[mssql] [bug]**

  `mssql-include`와 `mssql_where`가 모두 지정되었을 때 CREATE INDEX 문이 잘못 렌더링되던 버그를 수정했습니다. @Adiorz님이 풀 리퀘스트를 제공했습니다.

  참고: [#5751](https://www.sqlalchemy.org/trac/ticket/5751)
- **[mssql] [bug]**

  SQL Server 코드 “01000”을 연결 끊김 코드 목록에 추가했습니다.

  참고: [#5646](https://www.sqlalchemy.org/trac/ticket/5646)
- **[mssql] [reflection] [sqlite]**

  복합 기본 키 열이 올바른 순서로 보고되지 않던 문제를 수정했습니다. 패치는 @fulpm님 제공.

  참고: [#5661](https://www.sqlalchemy.org/trac/ticket/5661)

### oracle

- **[oracle] [usecase]**

  Oracle 데이터베이스에 대한 SERIALIZABLE 격리 수준 지원과, [`Connection.get_isolation_level()`](../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level")의 실제 구현을 구현했습니다.

  더 보기

  [트랜잭션 격리 수준 / 자동 커밋](../dialects/oracle.md#oracle-isolation-level)

  참고: [#5755](https://www.sqlalchemy.org/trac/ticket/5755)

## 1.3.20

릴리스: October 12, 2020

### orm

- **[orm] [bug]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 target 매개변수가 매핑되지 않은 객체로 설정되면 이제 더 자세한 내용이 담긴 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 이 변경 이전에는 덜 자세한 `AttributeError`가 발생했습니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#4428](https://www.sqlalchemy.org/trac/ticket/4428)
- **[orm] [bug]**

  일반 Python 디스크립터처럼 실제로는 매핑된 어트리뷰트가 아닌 문자열 어트리뷰트 이름에 로더 옵션을 사용하면 도움이 되지 않는 AttributeError가 발생하던 문제를 수정했습니다. 이제 설명이 담긴 오류가 발생합니다.

  참고: [#4589](https://www.sqlalchemy.org/trac/ticket/4589)

### engine

- **[engine] [bug]**

  일부 서드파티 방언에서 일어나는 것처럼 문자열이 아닌 객체가 [`SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError")나 그 서브클래스에 전달되면 올바르게 문자열화되지 않던 문제를 수정했습니다. Andrzej Bartosiński님이 풀 리퀘스트를 제공했습니다.

  참고: [#5599](https://www.sqlalchemy.org/trac/ticket/5599)
- **[engine] [bug]**

  sqlalchemy.exc 모듈 안에서 SQLAlchemy의 표준 지연 임포트 시스템을 사용하지 않던 함수 수준 임포트를 바로잡았습니다.

  참고: [#5632](https://www.sqlalchemy.org/trac/ticket/5632)

### sql

- **[sql] [bug]**

  [`Over`](../core/sqlelement.md#sqlalchemy.sql.expression.Over "sqlalchemy.sql.expression.Over") 구조에 대한 `pickle.dumps()` 연산이 재귀 오버플로를 일으키던 문제를 수정했습니다.

  참고: [#5644](https://www.sqlalchemy.org/trac/ticket/5644)
- **[sql] [bug]**

  [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")이 한 번에 둘 이상의 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table")에 추가되는 경우 오류가 발생하지 않던 버그를 수정했습니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에서는 올바르게 발생했습니다. 이제 이런 일이 일어나면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다.

  참고: [#5618](https://www.sqlalchemy.org/trac/ticket/5618)

### postgresql

- **[postgresql] [usecase]**

  psycopg2 방언은 이제 쿼리 문자열에 호스트/포트 조합을 전달하여 PostgreSQL 다중 호스트 연결을 지원합니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [여러 대체 호스트 지정하기](../dialects/postgresql.md#psycopg2-multi-host)

  참고: [#4392](https://www.sqlalchemy.org/trac/ticket/4392)
- **[postgresql] [bug]**

  부정 연산을 할 때 비교 연산자를 부정하는 대신 단순한 “NOT” 연산을 구현하도록 [`Comparator.any()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")와 [`Comparator.all()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드를 조정했습니다.

  참고: [#5518](https://www.sqlalchemy.org/trac/ticket/5518)
- **[postgresql] [bug]**

  타입의 존재 여부를 확인하는 테스트 중에 CREATE TYPE이나 DROP TYPE을 내보낼 때 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 타입이 스키마 변환 맵을 참조하지 않던 문제를 수정했습니다. 추가로, 단일 DDL 시퀀스에서 같은 enum이 여러 번 나타나면 캐시된 값에 의존하지 않고 “check” 쿼리가 반복적으로 실행되던 문제를 바로잡았습니다.

  참고: [#5520](https://www.sqlalchemy.org/trac/ticket/5520)

### mysql

- **[mysql] [usecase]**

  MySQL 8이 받아들이는 형태로 함수형 인덱스 표현식을 올바르게 괄호로 묶도록 MySQL 방언을 조정했습니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#5462](https://www.sqlalchemy.org/trac/ticket/5462)
- **[mysql] [change]**

  각각 MySQL 8.0.1과 8.0.14에 추가된 새 MySQL 예약어 `cube`, `lateral`을 추가합니다. 이는 이 용어들이 테이블이나 열 식별자 이름으로 사용되면 따옴표로 묶인다는 것을 나타냅니다.

  참고: [#5539](https://www.sqlalchemy.org/trac/ticket/5539)
- **[mysql] [bug]**

  `with_for_update()`와 함께 사용하는 “skip_locked” 키워드는 MariaDB 백엔드에서 사용되면 경고를 내보낸 후 무시됩니다. 이는 사용 중단된 동작이며 SQLAlchemy 1.4에서는 오류를 발생시킵니다. “skip locked”를 요청하는 애플리케이션은 그러한 백엔드에서 사용할 수 없는 비차단 작업을 찾고 있기 때문입니다.

  참고: [#5568](https://www.sqlalchemy.org/trac/ticket/5568)
- **[mysql] [bug]**

  MySQL 다중 테이블 형식을 사용하는 JOIN에 대한 UPDATE 문에 WHERE 절이 없으면, 그 시점에 “다중 테이블 업데이트”를 감지하기 위해 WHERE 절만 스캔했기 때문에 대상 테이블의 테이블 접두사가 포함되지 않던 버그를 수정했습니다. 이제 대상이 JOIN이면 대상도 스캔하여 가장 왼쪽 테이블을 기본 테이블로, 추가 항목을 추가 FROM 항목으로 가져옵니다.

  참고: [#5617](https://www.sqlalchemy.org/trac/ticket/5617)

### mssql

- **[mssql] [bug]**

  `authentication=ActiveDirectoryIntegrated`가 있고 username+password가 없는 Azure DW용 SQLAlchemy 연결 URI가 Azure DW 인스턴스가 받아들일 수 있는 방식으로 ODBC 연결 문자열을 구성하지 않던 문제를 수정했습니다.

  참고: [#5592](https://www.sqlalchemy.org/trac/ticket/5592)

### tests

- **[tests] [bug]**

  Pytest 6.x에서 실행할 때 테스트 스위트의 비호환성을 수정했습니다.

  참고: [#5635](https://www.sqlalchemy.org/trac/ticket/5635)

### misc

- **[bug] [pool]**

  [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")가 호출될 때 생성되는 새 풀에 풀 매개변수 `pre_ping`, `use_lifo`가 전파되지 않던 문제를 수정했습니다. 추가로 `recycle`과 `reset_on_return` 매개변수가 이제 `AssertionPool` 클래스에도 전파됩니다.

  참고: [#5582](https://www.sqlalchemy.org/trac/ticket/5582)
- **[bug] [associationproxy] [ext]**

  연관 프록시 요소를 SELECT하거나 SQL 함수에서 사용할 일반 열 표현식으로 사용하려고 하면 이제 유익한 오류가 발생합니다. 이 사용 사례는 현재 지원되지 않습니다.

  참고: [#5541](https://www.sqlalchemy.org/trac/ticket/5541), [#5542](https://www.sqlalchemy.org/trac/ticket/5542)

## 1.3.19

릴리스: August 17, 2020

### orm

- **[orm] [usecase]**

  클래스 어트리뷰트가 선언된 방식에 따라 정렬 순서를 유지하는 Python 3.6 이상을 사용한다고 가정하여, 어트리뷰트를 위치한 순서대로 결정적인 방식으로 나타내도록 [`Mapper.all_orm_descriptors()`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 접근자의 동작을 조정했습니다. 그러나 이 정렬이 모든 경우에 어트리뷰트의 선언 순서와 일치한다고 보장되지는 않습니다. 정확한 방식은 메서드 문서를 참조하세요.

  참고: [#5494](https://www.sqlalchemy.org/trac/ticket/5494)

### orm declarative

- **[orm] [declarative] [usecase]**

  실제로 `type`이라는 이름의 열이 있는 모델을 허용하기 위해, [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")와 [`ConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase") 클래스를 사용할 때 쓰이는 가상 열의 이름을 이제 사용자 정의할 수 있습니다. Jesse-Bakker님이 풀 리퀘스트를 제공했습니다.

  참고: [#5513](https://www.sqlalchemy.org/trac/ticket/5513)

### sql

- **[sql] [bug]**

  일부 경우 표현식이 괄호로 묶인 그룹에 둘러싸여 있으면, SQL Server에서 특히 중요한, 전체 표현식 대신 레이블 이름을 렌더링하는 “ORDER BY” 절이 적용되지 않던 문제를 바로잡았습니다. 이 경우를 테스트 지원에 추가했습니다. 이 변경은 추가로, 1.4에서 사용 중단된 ORM 쿼리의 “DISTINCT가 있을 때 ORDER BY 열을 자동으로 추가” 동작을 조정하여 이미 존재하는 열 표현식을 더 정확하게 감지합니다.

  참고: [#5470](https://www.sqlalchemy.org/trac/ticket/5470)
- **[sql] [bug] [datatypes]**

  `LookupError` 메시지는 이제 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")을 통해 열이 제한되는 가능한 값을 최대 네 개까지 사용자에게 제공합니다. 11자보다 긴 값은 잘리고 줄임표로 대체됩니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#4733](https://www.sqlalchemy.org/trac/ticket/4733)
- **[sql] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 [`Sequence.next_value()`](../core/defaults.md#sqlalchemy.schema.Sequence.next_value "sqlalchemy.schema.Sequence.next_value") 함수를 [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수에 사용하고 테이블 생성 DDL을 내보낼 때 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 기능이 적용되지 않던 문제를 수정했습니다.

  참고: [#5500](https://www.sqlalchemy.org/trac/ticket/5500)

### postgresql

- **[postgresql] [bug]**

  다양한 RANGE 비교 연산자의 반환 타입이 BOOLEAN이 아니라 그 자체와 같은 RANGE 타입이어서, 결과 처리 동작을 정의한 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 사용 중인 경우 바람직하지 않은 결과를 일으키던 문제를 수정했습니다. Jim Bosch님이 풀 리퀘스트를 제공했습니다.

  참고: [#5476](https://www.sqlalchemy.org/trac/ticket/5476)

### mysql

- **[mysql] [usecase]**

  MySQL 방언은 FROM 절은 없지만 WHERE 절이 있는 SELECT 문에 대해 FROM DUAL을 렌더링합니다. 이를 통해 “SELECT 1 WHERE EXISTS (subquery)” 같은 종류의 쿼리와 다른 사용 사례를 사용할 수 있습니다.

  참고: [#5481](https://www.sqlalchemy.org/trac/ticket/5481)
- **[mysql] [bug]**

  CREATE TABLE 문이 COLLATE 키워드를 올바르게 지정하지 않던 문제를 수정했습니다.

  참고: [#5411](https://www.sqlalchemy.org/trac/ticket/5411)
- **[mysql] [bug]**

  최근 MariaDB 버전이 데이터베이스 서버가 중지되었을 때 이 코드를 사용하는 것으로 보이므로, MariaDB 코드 1927을 “연결 끊김” 코드 목록에 추가했습니다.

  참고: [#5493](https://www.sqlalchemy.org/trac/ticket/5493)

### sqlite

- **[sqlite] [bug] [mssql] [reflection]**

  객체 이름(예: 테이블 이름, 뷰 이름 등)을 인수로 받는 모든 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 메서드에서 시스템 테이블을 쿼리할 때 작은따옴표나 큰따옴표를 포함하는 이름이 제대로 이스케이프되도록, 포함된 모든 방언을 전반적으로 점검했습니다. SQLite와 MSSQL에 있던 두 가지 따옴표 처리 문제를 바로잡았습니다.

  참고: [#5456](https://www.sqlalchemy.org/trac/ticket/5456)

### mssql

- **[mssql] [bug] [sql]**

  mssql 방언이 ‘]’ 문자를 포함하는 객체 이름을 잘못 이스케이프하던 버그를 수정했습니다.

  참고: [#5467](https://www.sqlalchemy.org/trac/ticket/5467)

### misc

- **[usecase] [py3k]**

  `DeclarativeMeta.__init__()` 메서드에 `**kw` 인수를 추가했습니다. 이를 통해 클래스가 [**PEP 487**](https://peps.python.org/pep-0487/) 메타클래스 훅 `__init_subclass__`를 지원할 수 있습니다. Ewen Gillies님이 풀 리퀘스트를 제공했습니다.

  참고: [##5357](https://www.sqlalchemy.org/trac/ticket/#5357)

## 1.3.18

릴리스: June 25, 2020

### orm

- **[orm] [usecase]**

  첫 번째 엔터티가 매핑된 클래스가 아닌 쿼리에서 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by")를 사용할 때의 오류 메시지를 개선합니다.

  참고: [#5326](https://www.sqlalchemy.org/trac/ticket/5326)
- **[orm] [usecase]**

  [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 구조에 새 매개변수 [`query_expression.default_expr`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression.params.default_expr "sqlalchemy.orm.query_expression")을 추가했습니다. [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션을 사용하지 않으면 이 매개변수가 쿼리에 자동으로 적용됩니다. Haoyu Sun님이 풀 리퀘스트를 제공했습니다.

  참고: [#5198](https://www.sqlalchemy.org/trac/ticket/5198)

### examples

- **[examples] [change]**

  examples.performance 스위트에 새 옵션 `--raw`를 추가했습니다. 이 옵션은 여러 프로파일링 시각화 도구에서 사용할 수 있도록 원시 프로파일 테스트를 덤프합니다. runsnake는 현재 빌드하기가 매우 어려우므로 “runsnake” 옵션을 제거했습니다.

### engine

- **[engine] [bug]**

  [#5326](https://www.sqlalchemy.org/trac/ticket/5326)에서 수정된 “reset” 에이전트의 수정 사항을 더 다듬었습니다. 이제 올바르게 호출되지 않으면 경고를 내보내고 동작을 바로잡습니다. 이 경고가 발생하던 추가 시나리오를 확인하고 수정했습니다.

  참고: [#5326](https://www.sqlalchemy.org/trac/ticket/5326)
- **[engine] [bug]**

  객체를 문자열화할 때 특수 문자를 URL 인코딩하지 않아 URL을 실제 URL로 다시 사용할 수 없게 하던 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체의 문제를 수정했습니다. Miguel Grinberg님이 풀 리퀘스트를 제공했습니다.

  참고: [#5341](https://www.sqlalchemy.org/trac/ticket/5341)

### sql

- **[sql] [usecase]**

  [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구조에 “.schema” 매개변수를 추가하여 임시 테이블 표현식에도 스키마 이름을 포함할 수 있게 했습니다. Dylan Modesitt님이 풀 리퀘스트를 제공했습니다.

  참고: [#5309](https://www.sqlalchemy.org/trac/ticket/5309)
- **[sql] [change] [sybase]**

  sybase 방언에 `.offset` 지원을 추가했습니다. Alan D. Snow님이 풀 리퀘스트를 제공했습니다.

  참고: [#5294](https://www.sqlalchemy.org/trac/ticket/5294)
- **[sql] [bug]**

  type_coerce 요소에 self_group을 올바르게 적용합니다.

  타입 강제 변환 요소가 표현식에서 사용될 때 그룹화 규칙을 올바르게 적용하지 않았습니다

  참고: [#5344](https://www.sqlalchemy.org/trac/ticket/5344)
- **[sql] [bug]**

  문에 대해 `str()`을 호출할 때 생성되는 일반 SQL 문자열에 [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 출력을 추가했습니다. 이전에는 이 절이 방언별 절이라는 가정에 따라 생략되었습니다. 이러한 힌트의 렌더링이 백엔드마다 다르다는 것을 나타내기 위해 힌트 텍스트는 대괄호 안에 표시됩니다.

  참고: [#5353](https://www.sqlalchemy.org/trac/ticket/5353)
- **[sql] [schema]**

  시퀀스와 identity 열의 공통 매개변수를 저장하는 `IdentityOptions`를 도입합니다.

  참고: [#5324](https://www.sqlalchemy.org/trac/ticket/5324)

### schema

- **[schema] [bug]**

  `tometadata()`를 사용하여 데이터베이스 객체(예: [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"))를 복사할 때 `dialect_options`가 누락되던 문제를 수정했습니다.

  참고: [#5276](https://www.sqlalchemy.org/trac/ticket/5276)

### mysql

- **[mysql] [usecase]**

  mysql에 대한 행 수준 잠금 지원을 구현했습니다. Quentin Somerville님이 풀 리퀘스트를 제공했습니다.

  참고: [#4860](https://www.sqlalchemy.org/trac/ticket/4860)

### sqlite

- **[sqlite] [usecase]**

  SQLite 3.31은 계산된 열에 대한 지원을 추가했습니다. 이 변경은 SQLite를 대상으로 할 때 SQLAlchemy에서 이를 지원하도록 합니다.

  참고: [#5297](https://www.sqlalchemy.org/trac/ticket/5297)
- **[sqlite] [bug]**

  ”exists”가 레이블이나 열 이름으로 사용될 때 따옴표로 묶이도록 SQLite의 예약어 목록에 추가했습니다. Thodoris Sotiropoulos님이 풀 리퀘스트를 제공했습니다.

  참고: [#5395](https://www.sqlalchemy.org/trac/ticket/5395)

### mssql

- **[mssql] [change]**

  pyodbc가 일부 상황에서는 제대로 동작하므로 `supports_sane_rowcount_returning = False` 요구 사항을 `PyODBCConnector` 수준에서 `MSDialect_pyodbc`로 옮겼습니다.

  참고: [#5321](https://www.sqlalchemy.org/trac/ticket/5321)
- **[mssql] [bug]**

  SQL Server 방언이 점이 많은 다중 부분 스키마 이름을 해석하는 데 사용하는 로직을 다듬어, 이름에 대괄호나 따옴표가 사용되지 않은 경우 실제로 점을 잃지 않도록 하고, 추가로 독립적으로 대괄호로 묶인 여러 구간을 가질 수 있는 것을 포함하여 많은 부분으로 이루어진 “dbname” 토큰을 지원합니다.

  참고: [#5364](https://www.sqlalchemy.org/trac/ticket/5364), [#5366](https://www.sqlalchemy.org/trac/ticket/5366)
- **[mssql] [bug] [pyodbc]**

  완전히 비어 있는 URL을 사용할 때 pyodbc “drivername”에 대한 경고가 발생하던 pyodbc 커넥터의 문제를 수정했습니다. 연결되지 않은 방언 객체를 만들거나 create_engine()에 “creator” 인수를 사용할 때 빈 URL은 정상입니다. 이제 이 경고는 드라이버 이름이 누락되었지만 다른 매개변수가 여전히 존재하는 경우에만 발생합니다.

  참고: [#5346](https://www.sqlalchemy.org/trac/ticket/5346)
- **[mssql] [bug]**

  pyodbc DBAPI의 ODBC 연결 문자열을 조립할 때의 문제를 수정했습니다. 세미콜론 및/또는 중괄호 “{}”를 포함하는 토큰이 올바르게 이스케이프되지 않아 ODBC 드라이버가 연결 문자열 속성을 잘못 해석했습니다.

  참고: [#5373](https://www.sqlalchemy.org/trac/ticket/5373)
- **[mssql] [bug]**

  `datetime.time` 매개변수가 `datetime.datetime`으로 변환되어, 실제 [`TIME`](../dialects/mssql.md#sqlalchemy.dialects.mssql.TIME "sqlalchemy.dialects.mssql.TIME") 열에 대한 `>=`와 같은 비교와 호환되지 않던 문제를 수정했습니다.

  참고: [#5339](https://www.sqlalchemy.org/trac/ticket/5339)
- **[mssql] [bug]**

  예외 메시지에 SQL Server ODBC 오류 코드와 일치하는 부분 문자열이 있을 때 SQL Server pyodbc 방언의 `is_disconnect` 함수가 연결 끊김 상태를 잘못 보고하던 문제를 수정했습니다.

  참고: [#5359](https://www.sqlalchemy.org/trac/ticket/5359)

### oracle

- **[oracle] [bug] [reflection]**

  기본 키 열 전체 집합을 포함하는 인덱스가, 여러 개가 있더라도, 생략되는 기본 키 인덱스 자체로 오인되던 Oracle 방언의 버그를 수정했습니다. 인덱스에 존재하는 열을 기반으로 추측하려고 하는 대신, 기본 키 제약 조건의 이름을 인덱스 이름 자체와 비교하도록 검사를 다듬었습니다.

  참고: [#5421](https://www.sqlalchemy.org/trac/ticket/5421)

## 1.3.17

릴리스: May 13, 2020

### orm

- **[orm] [usecase]**

  다중 열 [`ColumnProperty`](../orm/internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty") 어트리뷰트 아래 매핑된 열 그룹에 대한 접근을 제공하는 접근자 [`Comparator.expressions`](../orm/internals.md#sqlalchemy.orm.ColumnProperty.Comparator.expressions "sqlalchemy.orm.ColumnProperty.Comparator.expressions")를 추가했습니다.

  참고: [#5262](https://www.sqlalchemy.org/trac/ticket/5262)
- **[orm] [usecase]**

  Python 내 어트리뷰트를 변경하는 동기화 이벤트를 추가할지 제어하기 위해 관계에 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship") 플래그를 도입합니다. 이는 back_populates 또는 backref 구성의 `viewonly=True` 관계 대상이 허용되지 않게 된다고 경고하던 이전 변경 [#5149](https://www.sqlalchemy.org/trac/ticket/5149)를 대체합니다.

  참고: [#5237](https://www.sqlalchemy.org/trac/ticket/5237)
- **[orm] [bug]**

  요청한 것과 동등한 서브쿼리 기반 with_polymorphic 설정이 이미 있는 매퍼에서, `RelationshipComparator.of_type()`을 통한 조인의 대상으로 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 사용하면 조인의 ON 절에 별칭이 올바르게 지정되지 않던 버그를 수정했습니다.

  참고: [#5288](https://www.sqlalchemy.org/trac/ticket/5288)
- **[orm] [bug]**

  selectinload()와 같은 로더 옵션이 baked query 시스템과 상호작용하는 영역의 문제를 수정했습니다. 로더 옵션 자체에 현재 캐시와 호환되지 않는 with_polymorphic() 객체 같은 요소가 있으면 쿼리 캐싱이 일어나지 않아야 합니다. 이러한 시나리오 중 일부에서 baked 로더가 때때로 스스로를 완전히 무효화하지 못하여 즉시 로딩이 누락되었습니다.

  참고: [#5303](https://www.sqlalchemy.org/trac/ticket/5303)
- **[orm] [bug]**

  객체를 해시 값이 아니라 id()로 해시하는 집합인 내부 “식별 집합” 구현을 수정하여, 일반적으로 사용자가 매핑한 객체인 그 객체의 `__hash__()` 메서드를 실제로 호출하지 않도록 했습니다. 일부 메서드가 구현의 부작용으로 이 메서드를 호출하고 있었습니다.

  참고: [#5304](https://www.sqlalchemy.org/trac/ticket/5304)
- **[orm] [bug]**

  실제 매핑된 인스턴스가 아닌 객체에 대해 ORM 다대일 비교를 시도하면 유익한 오류 메시지가 발생합니다. 스칼라 서브쿼리와의 비교 같은 것은 지원되지 않습니다. 서브쿼리와의 일반화된 비교는 [`Comparator.has()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")를 사용하여 더 잘 달성할 수 있습니다.

  참고: [#5269](https://www.sqlalchemy.org/trac/ticket/5269)

### engine

- **[engine] [bug]**

  DBAPI 연결이 아직 롤백되지 않은 상태에서 연결 풀에 반환될 수 있던 상당히 치명적인 문제를 수정했습니다. 트랜잭션이 롤백되거나 커밋되지 않고 “닫힌” 경우 연결의 롤백을 담당하는 재설정 에이전트가 손상될 수 있었으며, 이는 ORM 세션을 사용하면서 세이브포인트가 관련된 특정 패턴으로 .close()를 내보내는 일부 시나리오에서 일어날 수 있습니다. 이 수정은 재설정 에이전트가 항상 활성 상태임을 보장합니다.

  참고: [#5326](https://www.sqlalchemy.org/trac/ticket/5326)

### schema

- **[schema] [bug]**

  아직 어떤 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과도 연결되지 않은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 포함하는 경우처럼 테이블과의 연결이 지연된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가, 테이블 지향적이지 않은 표현식도 포함하면 올바르게 연결되지 못하던 문제를 수정했습니다.

  참고: [#5298](https://www.sqlalchemy.org/trac/ticket/5298)
- **[schema] [bug]**

  [`MetaData.sorted_tables`](../core/metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 어트리뷰트와 [`sort_tables()`](../core/ddl.md#sqlalchemy.schema.sort_tables "sqlalchemy.schema.sort_tables") 함수를 사용할 때, 외래 키 제약 조건 사이의 순환 의존성으로 인해 주어진 테이블을 올바르게 정렬할 수 없으면 경고가 발생합니다. 이 경우 함수는 더 이상 관련된 테이블을 외래 키로 정렬하지 않으며 경고를 내보냅니다. 순환의 일부가 아닌 다른 테이블은 여전히 의존성 순서로 반환됩니다. 이전에는 순환이 감지되면 sorted_table 루틴이 모든 외래 키를 무조건 생략한 컬렉션을 반환했으며 경고도 발생하지 않았습니다.

  참고: [#5316](https://www.sqlalchemy.org/trac/ticket/5316)
- **[schema]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `__repr__` 메서드에 `comment` 어트리뷰트를 추가합니다.

  참고: [#4138](https://www.sqlalchemy.org/trac/ticket/4138)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL에서 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON"), [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")의 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입 열에 대한 지원을 추가했습니다. 이전에는 이러한 사용 사례에 우회 방법이 필요했습니다.

  참고: [#5265](https://www.sqlalchemy.org/trac/ticket/5265)
- **[postgresql] [usecase]**

  [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum")가 `False`로 설정되지 않은 상태에서 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum")이 `False`로 설정된 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입 열이 있는 테이블을 추가하면 명시적인 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시킵니다

  참고: [#5266](https://www.sqlalchemy.org/trac/ticket/5266)

### mssql

- **[mssql] [bug] [reflection]**

  레거시 TDS 버전 4.2를 사용할 때 MSSQL의 계산된 열 리플렉션으로 인해 도입된 회귀를 수정합니다. 방언은 첫 연결의 프로토콜 버전을 감지하려고 시도하며, 감지할 수 없으면 호환 모드로 실행됩니다.

  참고: [#5255](https://www.sqlalchemy.org/trac/ticket/5255)
- **[mssql] [bug] [reflection]**

  `concat` 함수를 지원하지 않는 2012 이전의 SQL server 버전을 사용할 때 MSSQL의 계산된 열 리플렉션으로 인해 도입된 회귀를 수정합니다.

  참고: [#5271](https://www.sqlalchemy.org/trac/ticket/5271)

### oracle

- **[oracle] [bug]**

  cx_Oracle 8에서 있을 수 있는 변경에 맞추어, cx_oracle 방언이 LOB 및 숫자 데이터 타입에 대해 열별 outputtype 핸들러를 설정하는 방식을 일부 수정했습니다.

  참고: [#5246](https://www.sqlalchemy.org/trac/ticket/5246)
- **[oracle] [bug] [performance]**

  CLOB 및 BLOB 객체를 가져오는 구현을 변경하여, 별도로 가져오는 대신 다른 결과 열과 함께 인라인으로 CLOB/BLOB 객체를 가져오는 cx_Oracle의 네이티브 구현을 사용합니다. 언제나처럼 auto_convert_lobs를 False로 설정하여 이를 비활성화할 수 있습니다.

  이 변경의 일환으로, INSERT 시 빈 문자열이 주어진 CLOB은 이제 SELECT 시 None을 반환하며, 이는 이제 Oracle의 VARCHAR와 일관됩니다.

  참고: [#5314](https://www.sqlalchemy.org/trac/ticket/5314)

### misc

- **[change] [firebird]**

  `firebird://` URI에 대한 방언 로딩을 조정하여, 외부 sqlalchemy-firebird 방언이 설치되어 있으면 이를 사용하고, 그렇지 않으면 (이제 사용 중단된) 내부 Firebird 방언으로 대체합니다.

  참고: [#5278](https://www.sqlalchemy.org/trac/ticket/5278)

## 1.3.16

릴리스: April 7, 2020

### orm

- **[orm] [performance]**

  subqueryload와 selectinload가 사용하는 쿼리를 수정하여 더 이상 부모 엔터티의 기본 키로 ORDER BY하지 않도록 했습니다. 이 정렬은 들어오는 행을 최소한의 Python 측 취합만으로 리스트에 직접 복사할 수 있도록 하기 위한 것이었습니다. 그러나 많은 시나리오에서 이 열들은 서브쿼리에서 도출되거나 실제 기본 키 열이 아니어서 SQL 플래너가 인덱스를 활용할 수 없으므로, 이러한 ORDER BY 절은 쿼리 성능에 부정적인 영향을 줄 수 있습니다. Python 측 취합은 네이티브 itertools.group_by()를 사용하여 들어오는 행을 취합하며, 부모당 여러 행 그룹을 list.extend()로 함께 조립할 수 있도록 수정되었습니다. 이는 여전히 비교적 빠른 Python 측 성능을 제공할 것입니다. 명시적인 order_by 매개변수를 포함하는 관계에는 여전히 ORDER BY가 존재하지만, 두 종류의 로딩 모두에서 쿼리에 추가되는 ORDER BY는 이것뿐입니다.

  참고: [#5162](https://www.sqlalchemy.org/trac/ticket/5162)
- **[orm] [bug]**

  여러 서브클래스 매퍼가 있는 단일 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구조에서 참조되는, 같은 문자열 키 이름을 가진 서로 다른 관계를 나타내는 둘 이상의 로더가 각 subqueryload를 별도로 호출하지 못하고, 대신 단일 문자열 기반 슬롯을 활용하여 다른 로더가 호출되지 않게 하던 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로딩 옵션의 버그를 수정했습니다.

  참고: [#5228](https://www.sqlalchemy.org/trac/ticket/5228)
- **[orm] [bug]**

  대상 다대일 관계에 대해 세션 로컬 “get”을 사용하는 lazyload에서, 올바른 기본 키를 가진 객체가 존재하지만 형제 클래스의 인스턴스인 경우, 지연 로더가 그 행에 대해 실제로 로드를 내보낼 때처럼 None을 올바르게 반환하지 않던 문제를 수정했습니다.

  참고: [#5210](https://www.sqlalchemy.org/trac/ticket/5210)

### orm declarative

- **[orm] [declarative] [bug]**

  Declarative API를 사용할 때 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수가 첫 번째 위치 인수로 받는 문자열 인수는 더 이상 Python `eval()` 함수를 사용하여 해석되지 않습니다. 대신 이름을 점으로 분리하고, 값을 Python 표현식으로 취급하지 않은 채 이름 해석 딕셔너리에서 직접 조회합니다. 그러나 반드시 Python 표현식을 받아야 하는 다른 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매개변수에 문자열 인수를 전달하면 여전히 `eval()`을 사용합니다. 이것이 사용 중이라는 점에 모호함이 없도록 문서를 명확히 했습니다.

  더 보기

  [관계 인수의 평가](https://docs.sqlalchemy.org/en/21/orm/extensions/declarative/relationships.html#declarative-relationship-eval) - 문자열 평가에 대한 자세한 내용

  참고: [#5238](https://www.sqlalchemy.org/trac/ticket/5238)

### sql

- **[sql] [types]**

  디버깅 목적으로 문자열 방언을 사용할 때 `DateTime`, `Date`, `Time`을 리터럴로 컴파일하는 기능을 추가합니다. 이 변경은 현재 동작을 유지하는 실제 방언 구현에는 영향을 주지 않습니다.

  참고: [#5052](https://www.sqlalchemy.org/trac/ticket/5052)

### schema

- **[schema] [reflection]**

  ”계산된” 열의 리플렉션 지원을 추가했으며, 이 열은 이제 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")가 반환하는 구조의 일부로 반환됩니다. 전체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션하면 계산된 열은 [`Computed`](../core/defaults.md#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed") 구조를 사용하여 표현됩니다.

  참고: [#5063](https://www.sqlalchemy.org/trac/ticket/5063)

### postgresql

- **[postgresql] [bug]**

  INCLUDE 절이 있는 인덱스와 같은 “커버링” 인덱스가 INCLUDE 절의 모든 열을 일반 열로 포함하여 리플렉션되던 문제를 수정했습니다. 이제 이러한 추가 열이 감지되면 현재 무시된다는 것을 나타내는 경고가 발생합니다. “커버링” 인덱스에 대한 완전한 지원은 [#4458](https://www.sqlalchemy.org/trac/ticket/4458)의 일부입니다. Marat Sharafutdinov님이 풀 리퀘스트를 제공했습니다.

  참고: [#5205](https://www.sqlalchemy.org/trac/ticket/5205)

### mysql

- **[mysql] [bug]**

  ProxySQL이 제공하는 것과 같은 유사 MySQL 데이터베이스에 연결할 때의 MySQL 방언 문제를 수정했습니다. 격리 수준에 대한 사전 검사가 행을 반환하지 않아도 방언이 연결을 계속하는 것을 막지 않습니다. 격리 수준을 감지할 수 없다는 경고가 발생합니다.

  참고: [#5239](https://www.sqlalchemy.org/trac/ticket/5239)

### sqlite

- **[sqlite] [usecase]**

  pysqlite를 사용할 때 SQLite의 AUTOCOMMIT 격리 수준을 구현했습니다.

  참고: [#5164](https://www.sqlalchemy.org/trac/ticket/5164)

### mssql

- **[mssql] [usecase] [mysql] [oracle]**

  SQL Server, MySQL, Oracle에 [`ColumnOperators.is_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from")과 [`ColumnOperators.isnot_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 지원을 추가했습니다.

  참고: [#5137](https://www.sqlalchemy.org/trac/ticket/5137)

### oracle

- **[oracle] [usecase]**

  cx_Oracle을 사용할 때 Oracle의 AUTOCOMMIT 격리 수준을 구현했습니다. 또한 Oracle에 고정된 기본 격리 수준 READ COMMITTED를 추가했습니다.

  참고: [#5200](https://www.sqlalchemy.org/trac/ticket/5200)
- **[oracle] [bug] [reflection]**

  [#5146](https://www.sqlalchemy.org/trac/ticket/5146)의 수정으로 인해 발생한 회귀 / 잘못된 수정을 수정했습니다. Oracle 방언이 테이블 주석을 가져오기 위해 “all_tab_comments” 뷰를 읽을 때 요청된 테이블의 현재 소유자를 고려하지 않아, 같은 이름의 테이블이 여러 스키마에 여러 개 존재하면 잘못된 주석을 읽었습니다.

  참고: [#5146](https://www.sqlalchemy.org/trac/ticket/5146)

### tests

- **[tests] [bug]**

  최근 릴리스된 py.test 5.4.0에서 테스트 스위트가 실행되지 못하게 하던 문제를 수정했습니다.

  참고: [#5201](https://www.sqlalchemy.org/trac/ticket/5201)

### misc

- **[enum] [types]**

  이제 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입은 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum")을 `False`로 설정하여 비네이티브 enum을 사용할 때 생성할 VARCHAR 열의 길이를 지정하는 매개변수 [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum")를 지원합니다

  참고: [#5183](https://www.sqlalchemy.org/trac/ticket/5183)
- **[installer]**

  ”pyproject.toml” 파일이 존재하면 pip에 pep-517 설치 과정을 사용해야 함을 나타내므로, 이 파일이 빌드에 포함되지 않도록 했습니다. 이 작동 모드는 현재의 도구/배포판에서 잘 지원되지 않는 것으로 보이므로, 이 파일을 생략하여 SQLAlchemy 설치 범위 안에서 이러한 문제를 피합니다.

  참고: [#5207](https://www.sqlalchemy.org/trac/ticket/5207)

## 1.3.15

릴리스: March 11, 2020

### orm

- **[orm] [bug]**

  왼쪽 항을 찾을 수 없을 때 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 내보내는 오류 메시지를 조정하여 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드가 문제를 해결하는 가장 좋은 방법임을 알리도록 했습니다. 또한 1.3 시리즈 안에서, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 전달된 주어진 열 엔터티로부터 FROM 절을 결정할 때 결정적인 순서를 사용하여 매번 같은 표현식이 결정되도록 했습니다.

  참고: [#5194](https://www.sqlalchemy.org/trac/ticket/5194)
- **[orm] [bug]**

  플러시 오류가 발생할 때 sys.exc_info() 호출이 올바르게 실행되지 않던, [#4849](https://www.sqlalchemy.org/trac/ticket/4849)로 인한 1.3.14의 회귀를 수정했습니다. 이 예외 사례에 대한 테스트 범위를 추가했습니다.

  참고: [#5196](https://www.sqlalchemy.org/trac/ticket/5196)

## 1.3.14

릴리스: March 10, 2020

### general

- **[general] [bug] [py3k]**

  예외 처리 과정에서의 오류를 암시하는 오해의 소지가 있는 스택 추적을 피하기 위해, 내부 예외 처리 안에서 발생하는 내부 예외의 전부는 아니더라도 대부분에 명시적인 “cause”를 적용했습니다. `__suppress_context__` 어트리뷰트가 하는 방식으로 내부에서 잡은 예외를 억제하는 것이 더 바람직하겠지만, 둘러싸는 사용자 구성 컨텍스트를 억제하지 않고 이렇게 할 방법은 아직 없는 것으로 보입니다. 따라서 지금은 오류 컨텍스트에 대한 전체 정보가 유지되도록 내부에서 잡은 예외를 원인으로 노출합니다.

  참고: [#4849](https://www.sqlalchemy.org/trac/ticket/4849)

### orm

- **[orm] [usecase]**

  [`InstanceEvents.load()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load"), [`InstanceEvents.refresh()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh"), [`SessionEvents.loaded_as_persistent()`](../orm/events.md#sqlalchemy.orm.SessionEvents.loaded_as_persistent "sqlalchemy.orm.SessionEvents.loaded_as_persistent") 이벤트에 적용되는 새 플래그 [`InstanceEvents.restore_load_context`](../orm/events.md#sqlalchemy.orm.InstanceEvents.params.restore_load_context "sqlalchemy.orm.InstanceEvents")와 [`SessionEvents.restore_load_context`](../orm/events.md#sqlalchemy.orm.SessionEvents.params.restore_load_context "sqlalchemy.orm.SessionEvents")를 추가했습니다. 이를 설정하면 이벤트 훅이 호출된 후 객체의 “로드 컨텍스트”를 복원합니다. 이를 통해 이벤트에서 발생했을 수 있는 새로 고침 작업으로 인해 객체가 새 로드 컨텍스트로 옮겨지는 대신, 이미 진행 중인 로드 작업의 “로더 컨텍스트” 안에 남아 있게 됩니다. 이제 이 상황이 발생하면 이를 해결하기 위해 이 플래그의 사용을 권장하는 경고가 발생합니다. 기존 애플리케이션에 위험이 생기지 않도록 이 플래그는 “옵트인” 방식입니다.

  이 변경은 추가로 세션 생명주기 이벤트에 `raw=True` 플래그 지원을 더합니다.

  참고: [#5129](https://www.sqlalchemy.org/trac/ticket/5129)
- **[orm] [bug]**

  [#5056](https://www.sqlalchemy.org/trac/ticket/5056)으로 인해 1.3.13에서 발생한 회귀를 수정했습니다. ORM 경로 레지스트리 시스템의 리팩터링으로 경로를 더 이상 빈 튜플과 비교할 수 없게 되었으며, 이는 특정 종류의 조인 즉시 로딩 경로에서 일어날 수 있습니다. 모든 경우에 경로 레지스트리를 경로 레지스트리와 비교하도록 “빈 튜플” 사용 사례를 해결했습니다. `PathRegistry` 객체 자체는 이제 모든 동등성 비교에 적용되는 `__eq__()`와 `__ne__()` 메서드를 구현하며, `PathRegistry`가 아닌 객체가 비교되는 예상하지 못한 경우에도 계속 성공하면서 이 객체는 비교 대상이 되어서는 안 된다는 경고를 내보냅니다.

  참고: [#5110](https://www.sqlalchemy.org/trac/ticket/5110)
- **[orm] [bug]**

  back_populates 또는 backref 구성의 대상이기도 한 관계를 viewonly=True로 설정하면 이제 경고가 발생하며 결국에는 허용되지 않게 됩니다. back_populates는 구체적으로 어트리뷰트나 컬렉션의 변경을 가리키며, 어트리뷰트가 viewonly=True의 대상이면 이는 허용되지 않습니다. viewonly 어트리뷰트는 영속성 동작의 대상이 아니므로 로컬에서 변경되면 올바른 결과를 반영하지 않습니다.

  참고: [#5149](https://www.sqlalchemy.org/trac/ticket/5149)
- **[orm] [bug]**

  [#4468](https://www.sqlalchemy.org/trac/ticket/4468)을 통해 1.3.0b3에서 도입된, [#5080](https://www.sqlalchemy.org/trac/ticket/5080)과 같은 영역의 추가 회귀를 수정했습니다. [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 거쳐 그 with_polymorphic의 기본 클래스에 대한 관계로, 다시 일반 매핑된 관계로 이어지는 조인 옵션을 생성하는 기능이, 로더 전략이 찾을 수 있는 방식으로 기본 클래스 구성 요소가 자신을 로드 경로에 추가하지 않아 실패했습니다. [#5080](https://www.sqlalchemy.org/trac/ticket/5080)에 적용된 변경을 더 다듬어 이 시나리오도 처리합니다.

  참고: [#5121](https://www.sqlalchemy.org/trac/ticket/5121)

### engine

- **[engine] [bug]**

  문이 실행될 때의 커서/연결 정리 범위를 확장하여, 결과 객체를 생성하지 못하는 경우, after_cursor_execute() 이벤트가 오류를 발생시키는 경우, 자동 커밋 / 자동 닫기가 실패하는 경우를 포함하도록 했습니다. 이를 통해 실패 시 DBAPI 커서를 정리할 수 있으며, 연결 없는 실행의 경우 연결을 닫고 연결 풀에 반환할 수 있습니다. 이전에는 가비지 컬렉션이 풀 반환을 일으킬 때까지 기다렸습니다.

  참고: [#5182](https://www.sqlalchemy.org/trac/ticket/5182)

### sql

- **[sql] [bug] [postgresql]**

  컴파일러의 내부 상태가 바깥 SELECT를 DELETE 문 자체로 취급하려고 하면서 존재하지 않는 상태에 접근했기 때문에, RETURNING도 사용하는 INSERT/UPDATE/DELETE의 CTE에서 직접 SELECT할 수 없던 버그를 수정했습니다.

  참고: [#5181](https://www.sqlalchemy.org/trac/ticket/5181)

### postgresql

- **[postgresql] [bug]**

  ”schema_translate_map” 기능이 PostgreSQL 네이티브 enumeration 타입(즉 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM"))에서 동작하지 않던 문제를 수정했습니다. “CREATE TYPE” 문은 올바른 스키마로 내보내졌지만, CREATE TABLE 문에서 enumeration이 참조되는 시점에는 스키마가 렌더링되지 않았습니다.

  참고: [#5158](https://www.sqlalchemy.org/trac/ticket/5158)
- **[postgresql] [bug] [reflection]**

  SQL 텍스트에 줄바꿈 문자가 포함되어 있으면 PostgreSQL의 CHECK 제약 조건 리플렉션이 제약 조건을 파싱하지 못하던 버그를 수정했습니다. 이 경우를 처리하도록 정규 표현식을 조정했습니다. Eric Borczuk님이 풀 리퀘스트를 제공했습니다.

  참고: [#5170](https://www.sqlalchemy.org/trac/ticket/5170)

### mysql

- **[mysql] [bug]**

  열 인수에 SQL 함수나 다른 합성 표현식을 사용하면 열 자체를 둘러싸는 `VALUES` 키워드가 제대로 렌더링되지 않던 MySQL [`Insert.on_duplicate_key_update()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update") 구조의 문제를 수정했습니다.

  참고: [#5173](https://www.sqlalchemy.org/trac/ticket/5173)

### mssql

- **[mssql] [bug]**

  [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 타입이 `None` 값을 처리하지 못하던 문제를 수정했습니다. 이는 [#4983](https://www.sqlalchemy.org/trac/ticket/4983), [#5045](https://www.sqlalchemy.org/trac/ticket/5045)에서 처음 도입된 이 타입에 대한 일련의 수정의 일부로 도입된 것입니다. 추가로, 대부분의 다른 DBAPI에서 날짜/시간 타입에 일반적으로 허용되는 것처럼 백엔드별 날짜 형식 문자열을 이 타입을 통해 전달하는 지원을 추가했습니다.

  참고: [#5132](https://www.sqlalchemy.org/trac/ticket/5132)

### oracle

- **[oracle] [bug]**

  테이블 주석을 사용자가 실제로 소유한 테이블에서만 가져올 수 있고, 사용자에게 보이지만 다른 사람이 소유한 테이블에서는 가져올 수 없던 리플렉션 버그를 수정했습니다. Dave Hirschfeld님이 풀 리퀘스트를 제공했습니다.

  참고: [#5146](https://www.sqlalchemy.org/trac/ticket/5146)

### misc

- **[usecase] [ext]**

  키 함수와 “reverse” 키워드 인수를 제공할 수 있도록 [`MutableList.sort()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList.sort "sqlalchemy.ext.mutable.MutableList.sort") 함수에 키워드 인수를 추가했습니다.

  참고: [#5114](https://www.sqlalchemy.org/trac/ticket/5114)
- **[bug] [performance]**

  [#5085](https://www.sqlalchemy.org/trac/ticket/5085)의 결과로 추가된 테스트 시스템의 내부 변경을 개정했습니다. 이 변경에서는 방언을 사용할 때 방언별 테스트 관련 모듈이 무조건 로드되어 SQLAlchemy의 테스트 프레임워크와 ORM을 모듈 임포트 공간으로 끌어들였습니다. 이는 초기 시작 시간과 메모리에 크지 않은 영향만 주지만, 이러한 추가 모듈이 순수한 Core 사용에 역으로 의존되지 않는 것이 가장 좋습니다.

  참고: [#5180](https://www.sqlalchemy.org/trac/ticket/5180)
- **[bug] [installation]**

  `inspect.formatargspec`의 벤더링된 버전에 필요한 `inspect.formatannotation` 함수를 `sqlalchemy.util.compat` 안에 벤더링했습니다. 이 함수는 cPython에서 문서화되어 있지 않으며 향후 Python 버전에서 사용할 수 있다고 보장되지 않습니다.

  참고: [#5138](https://www.sqlalchemy.org/trac/ticket/5138)

## 1.3.13

릴리스: January 22, 2020

### orm

- **[orm] [performance]**

  매핑된 관계를 기반으로 조인을 구성하는 시스템에서 성능 문제를 확인했습니다. 조정이 필요 없는 일반적인 경우를 포함하여 대부분의 조인 표현식에 절 조정 시스템이 사용되었습니다. 이 조정이 일어나는 조건을 다듬어, “secondary” 테이블이 없는 단순한 관계를 따르는 별칭 없는 평균적인 조인은 함수 호출을 약 70% 적게 사용합니다.
- **[orm] [bug] [engine]**

  주로 ORM 쿼리 영역에서 수명이 짧은 객체에 대해 생성되던 매우 다양한 불필요한 참조 순환을 바로잡고 테스트 지원을 추가했습니다. 이에 도움을 주신 Carson Ip님께 깊이 감사드립니다.

  참고: [#5050](https://www.sqlalchemy.org/trac/ticket/5050), [#5056](https://www.sqlalchemy.org/trac/ticket/5056), [#5071](https://www.sqlalchemy.org/trac/ticket/5071)
- **[orm] [bug]**

  [#4468](https://www.sqlalchemy.org/trac/ticket/4468)을 통해 1.3.0b3에서 도입된 로더 옵션의 회귀를 수정했습니다. 앞선 관계가 가리키는 엔터티의 상속 서브클래스인 별칭 지정 엔터티를 대상으로 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하여 로더 옵션을 생성하면 일치하는 경로를 만들지 못했습니다. 비슷한 종류의 문제와 관련된, 같은 릴리스에서 수정된 [#5082](https://www.sqlalchemy.org/trac/ticket/5082)도 참조하세요.

  참고: [#5107](https://www.sqlalchemy.org/trac/ticket/5107)
- **[orm] [bug]**

  [#4468](https://www.sqlalchemy.org/trac/ticket/4468)을 통해 1.3.0b3에서 도입된 조인 즉시 로딩의 회귀를 수정했습니다. [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 거쳐 `RelationshipProperty.of_type()`을 사용하여 다형성 서브클래스로, 다시 일반 매핑된 관계를 따라 이어지는 조인 옵션을 생성하는 기능이, 로더 전략이 찾을 수 있는 방식으로 다형성 서브클래스가 자신을 로드 경로에 추가하지 않아 실패했습니다. 이 시나리오를 해결하기 위해 약간 조정했습니다.

  참고: [#5082](https://www.sqlalchemy.org/trac/ticket/5082)
- **[orm] [bug]**

  ”version_id” 기능을 사용하는 객체를 삭제할 때 테스트 범위에 포함되지 않았던 ORM 플러시 과정의 경고를 바로잡았습니다. 이 경고는 “supports_sane_rowcount” 플래그를 False로 설정하는 방언을 사용하지 않는 한 일반적으로 도달할 수 없습니다. 이는 흔한 경우는 아니지만 일부 MySQL 구성과 오래된 Firebird 드라이버, 그리고 아마도 일부 서드파티 방언에서 가능합니다.

  참고: [#5068](https://www.sqlalchemy.org/trac/ticket/5068)
- **[orm] [bug]**

  쿼리에 [`Query.group_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.group_by "sqlalchemy.orm.Query.group_by")가 사용되었을 때 조인 즉시 로딩을 사용하면 쿼리를 서브쿼리 안에 제대로 감싸지 않던 버그를 수정했습니다. DISTINCT, LIMIT, OFFSET과 같이 결과를 제한하는 접근 방식이 사용되면, 조인 즉시 로딩은 컬렉션 결과가 영향을 받지 않도록 행이 제한된 쿼리를 서브쿼리 안에 넣습니다. GROUP BY는 DISTINCT를 사용하는 것과 비슷한 효과가 있는데도, 어떤 이유에서인지 이 기준에 포함된 적이 없었습니다. 추가로, 이 버그는 집계되지 않고 그룹화되지 않은 열이 쿼리에 있는 것을 금지하는 대부분의 데이터베이스 플랫폼에서 조인 즉시 로딩 쿼리에 GROUP BY를 아예 사용하지 못하게 했습니다. 조인 즉시 로딩을 위한 추가 열을 데이터베이스가 받아들이지 않기 때문입니다.

  참고: [#5065](https://www.sqlalchemy.org/trac/ticket/5065)

### engine

- **[engine] [bug]**

  바인드 값 처리기가 있는 데이터 타입에 “확장 IN” 매개변수를 사용하면 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체의 값 처리기 컬렉션이 변경되던 문제를 수정했습니다. 특히 이는 문 캐싱 및/또는 baked query를 사용할 때 같은 compiled._bind_processors 컬렉션이 동시에 변경된다는 것을 의미했습니다. 주어진 바인드 매개변수 네임스페이스에서 이 처리기들은 매번 같은 함수이므로 이 문제의 실제 부정적 영향은 없었습니다. 그러나 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체는 완전히 구성된 후 스레드 안전하고 재사용 가능하도록 의도된 것이므로, 그 실행이 상태를 변경해서는 결코 안 됩니다.

  참고: [#5048](https://www.sqlalchemy.org/trac/ticket/5048)

### sql

- **[sql] [usecase]**

  [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")을 사용하여 생성한 함수는 이제 객체의 .name 요소에 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구조를 할당하여 함수 이름을 따옴표와 함께 또는 따옴표 없이 렌더링할지 지정할 수 있습니다. 1.3.4 이전에는 함수 이름에 따옴표가 전혀 적용되지 않았으며, [#4467](https://www.sqlalchemy.org/trac/ticket/4467)에서 일부 따옴표 처리가 도입되었지만 대소문자가 섞인 이름에 따옴표를 강제할 수단은 없었습니다. 추가로, 이름으로 사용되는 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구조는 함수 레지스트리에 소문자 이름을 제대로 등록하므로 `func.` 레지스트리를 통해 이름을 계속 사용할 수 있습니다.

  더 보기

  [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")

  참고: [#5079](https://www.sqlalchemy.org/trac/ticket/5079)

### postgresql

- **[postgresql] [usecase]**

  Postgresql 12의 “MATERIALIZED” 및 “NOT MATERIALIZED” 구문을 지원할 수 있도록 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구조에 접두사 지원을 추가했습니다. Marat Sharafutdinov님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`HasCTE.cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte")

  참고: [#5040](https://www.sqlalchemy.org/trac/ticket/5040)
- **[postgresql] [bug]**

  PostgreSQL 방언이 (불리언 값 표현식이 아니라) 불리언 값 함수인 리플렉션된 CHECK 제약 조건을 파싱하지 못하던 문제를 수정했습니다.

  참고: [#5039](https://www.sqlalchemy.org/trac/ticket/5039)

### mssql

- **[mssql] [bug]**

  [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 열의 매개변수 값으로 사용하기 위해 문자열로 변환되는 시간대 인식 `datetime` 값에서 소수 초가 누락되던 문제를 수정했습니다.

  참고: [#5045](https://www.sqlalchemy.org/trac/ticket/5045)

### tests

- **[tests] [bug]**

  SQLite 파일 잠금 문제로 인해 Windows에서 발생하던 몇 가지 테스트 실패와 연결 풀 관련 테스트의 일부 타이밍 문제를 수정했습니다. Federico Caselli님이 풀 리퀘스트를 제공했습니다.

  참고: [#4946](https://www.sqlalchemy.org/trac/ticket/4946)
- **[tests] [postgresql]**

  max_prepared_transactions가 0보다 큰 값으로 설정되어 있는지 테스트하여 PostgreSQL 데이터베이스의 2단계 트랜잭션 요구 사항 감지를 개선했습니다. Federico Caselli님이 풀 리퀘스트를 제공했습니다.

  참고: [#5057](https://www.sqlalchemy.org/trac/ticket/5057)

### misc

- **[bug] [ext]**

  고유한 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 매핑 자체와 쿼리의 필터 조건에 모두 존재하는 경우, 한쪽은 역직렬화되지 않은 버전에 대해 사용되고 다른 쪽은 역직렬화된 버전을 사용하므로 스스로와 충돌할 수 있던 sqlalchemy.ext.serializer의 버그를 수정했습니다. 원본과 충돌하지 않도록 역직렬화 시 매개변수 이름을 고유하게 만드는, “clone” 메서드와 비슷한 로직을 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")에 추가합니다.

  참고: [#5086](https://www.sqlalchemy.org/trac/ticket/5086)

## 1.3.12

릴리스: December 16, 2019

### orm

- **[orm] [bug]**

  lazy=”raise”가 구성된 단순한 “use-get” 스타일 다대일 관계에서 객체의 ORM 삭제가 예외를 발생시키던 `lazy="raise"` 전략 관련 문제를 수정했습니다. 이는 [#4353](https://www.sqlalchemy.org/trac/ticket/4353)의 일부로 1.3에 도입된 변경과 일관되지 않습니다. 그 변경에서는 SQL을 내보낼 것으로 예상되지 않는 이력 작업은 `lazy="raise"` 검사를 우회하고, 이 경우 대신 사실상 `lazy="raise_on_sql"`로 취급해야 한다고 정했습니다. 이 수정은 객체가 존재하지 않으면 SQL을 내보내지 않도록 지연 로딩에 지시한 경우 예외를 발생시키지 않도록 지연 로더 전략을 조정합니다.

  참고: [#4997](https://www.sqlalchemy.org/trac/ticket/4997)
- **[orm] [bug]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 어트리뷰트를 참조하는 연관 프록시에서 이 어트리뷰트가 동작하지 않게 하던, [#4351](https://www.sqlalchemy.org/trac/ticket/4351)의 연관 프록시 리팩터링과 관련하여 1.3.0에 도입된 회귀를 수정했습니다.

  참고: [#5000](https://www.sqlalchemy.org/trac/ticket/5000)
- **[orm] [bug]**

  viewonly=True를 설정하면서 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 영속성 관련 플래그도 설정하면, 이 플래그들은 viewonly=True 관계에서 의미가 없으므로 이제 일반 경고가 발생합니다. 특히 “cascade” 설정에는 viewonly 관계에 적용되어서는 안 되는 “delete, delete-orphan”과 같은 개별 값을 기준으로 생성되는 자체 경고가 있습니다. 그러나 “cascade”의 경우 관계가 “viewonly”로 설정되어 있어도 이 설정이 여전히 잘못 적용되고 있다는 점에 유의하세요. 1.4에서는 이 문제를 해결하기 위해 viewonly=True 관계에서 모든 영속성 관련 cascade 설정이 허용되지 않게 됩니다.

  참고: [#4993](https://www.sqlalchemy.org/trac/ticket/4993)
- **[orm] [bug] [py3k]**

  컬렉션을 자기 자신에 슬라이스로 할당할 때, 할당된 컬렉션을 의도치 않게 먼저 지워 변경 작업이 실패하던 문제를 수정했습니다. 내용을 변경하지 않는 할당은 이벤트를 생성하지 않아야 하므로, 이 작업은 이제 아무 동작도 하지 않습니다. 이 수정은 Python 3에만 적용됩니다. Python 2에서는 이 경우 `__setitem__` 훅이 호출되지 않으며, 대신 모든 경우에 리스트를 항목별로 다시 생성하는 `__setslice__`가 사용됩니다.

  참고: [#4990](https://www.sqlalchemy.org/trac/ticket/4990)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 연결 풀에서 연결을 확보한 직후 바로 반환하는 상황에서, 네트워크 오류나 일부 트랜잭션 레시피에서 데이터베이스가 잠긴 것 등으로 인해 Core 엔진/연결 수준에서 트랜잭션의 “begin”이 실패하면, 그 연결이 해당 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태에 저장되지 않는데도 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 연결을 닫지 않던 문제를 수정했습니다. 이로 인해 가비지 컬렉션 안에서 연결 풀의 weakref 핸들러가 연결을 정리하게 되는데, 이는 일부 특수한 구성에서 표준 오류에 오류를 내보낼 수 있는 바람직하지 않은 코드 경로입니다.

  참고: [#5034](https://www.sqlalchemy.org/trac/ticket/5034)

### sql

- **[sql] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 전달된 “distinct” 키워드가 `select.distinct()`와 같은 방식으로 문자열 값을 “레이블 참조”로 취급하지 않고 무조건 예외를 발생시키던 버그를 수정했습니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 전달되는 이 키워드 인수와 다른 키워드 인수는 궁극적으로 SQLAlchemy 2.0에서 사용 중단될 예정입니다.

  참고: [#5028](https://www.sqlalchemy.org/trac/ticket/5028)
- **[sql] [bug]**

  PostgreSQL 방언에서는 “DISTINCT”도 이 범주에 속한다는 점, 즉 다른 종류의 레이블 강제 변환도 포함하도록 “Can’t resolve label reference” 예외의 텍스트를 변경했습니다.

### sqlite

- **[sqlite] [bug]**

  [SQLite JSON 지원 추가](migration_13.md#change-3850)에서 처음 설명된, JSON 데이터 타입에 “numeric” 선호도(affinity)를 할당하는 SQLite의 동작을 우회하도록 문제를 수정했습니다. 이 동작은 스칼라 숫자 JSON 값을 JSON 역직렬화할 수 있는 문자열이 아니라 숫자로 반환합니다. SQLite 전용 JSON 역직렬화기는 이제 이 경우를 예외로서 정상적으로 처리하고 단일 숫자 값에 대한 역직렬화를 우회합니다. JSON 관점에서 이 값들은 이미 역직렬화되어 있기 때문입니다.

  참고: [#5014](https://www.sqlalchemy.org/trac/ticket/5014)

### mssql

- **[mssql] [bug]**

  PyODBC에 [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 데이터 타입에 대한 네이티브 지원이 포함되어 있지 않으므로, PyODBC 수준의 결과 핸들러를 추가하여 PyODBC에서 이 데이터 타입에 대한 지원을 바로잡았습니다. 여기에는 시간대를 설정하기 위해 Python 3 “timezone” tzinfo 서브클래스를 사용하는 것이 포함되며, Python 2에서는 sqlalchemy.util에 있는 “timezone”의 최소한의 백포트를 활용합니다.

  참고: [#4983](https://www.sqlalchemy.org/trac/ticket/4983)

## 1.3.11

릴리스: November 11, 2019

### orm

- **[orm] [usecase]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 접근자 [`Query.is_single_entity()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.is_single_entity "sqlalchemy.orm.Query.is_single_entity")를 추가했습니다. 이 접근자는 이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 반환하는 결과가 ORM 엔터티의 리스트인지, 엔터티나 열 표현식의 튜플인지를 나타냅니다. SQLAlchemy는 향후 릴리스에서 동작이 처음부터 명시적이 되도록 단일 엔터티 / 튜플의 동작을 개선하기를 바라지만, 이 어트리뷰트는 현재 동작에 도움이 될 것입니다. Patrick Hayes님이 풀 리퀘스트를 제공했습니다.

  참고: [#4934](https://www.sqlalchemy.org/trac/ticket/4934)
- **[orm] [bug]**

  [`relationship.omit_join`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.omit_join "sqlalchemy.orm.relationship") 플래그는 수동으로 True로 설정하도록 의도된 것이 아니며, 이제 그렇게 하면 경고가 발생합니다. omit_join 최적화는 자동으로 감지되며, `omit_join` 플래그는 최적화가 올바른 결과를 방해할 수 있는 가상의 경우에 최적화를 비활성화하기 위한 용도로만 의도되었습니다. 이 기능의 최신 버전에서는 그러한 경우가 관찰되지 않았습니다. 자동으로 감지되지 않을 때 이 플래그를 True로 설정하면 기본값이 아닌 기본 조인 조건이 사용 중일 때 selectin 로드 기능이 올바르게 동작하지 않을 수 있습니다.

  참고: [#4954](https://www.sqlalchemy.org/trac/ticket/4954)
- **[orm] [bug]**

  모든 기본 키 열 위치가 None인 기본 키 값을 [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")에 전달하면 경고가 발생합니다. 이전에는 튜플이 아닌 단일 None을 전달하면 `TypeError`가 발생하고, 복합 None(None 값의 튜플)을 전달하면 조용히 통과되었습니다. 이 수정은 이제 단일 None을 튜플로 강제 변환하여 다른 None 조건과 일관되게 처리합니다. 이에 도움을 주신 Lev Izraelit님께 감사드립니다.

  참고: [#4915](https://www.sqlalchemy.org/trac/ticket/4915)
- **[orm] [bug]**

  [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")는 [`QueryEvents.before_compile()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트에 의해 수정된 쿼리를 캐시하지 않으므로, 쿼리에 임시 수정을 적용할 수 있는 컴파일 훅이 실행할 때마다 적용됩니다. 특히 이는 지연 로딩과 “select in” 로딩 같은 즉시 로딩에 사용되는 쿼리를 수정하는 이벤트에 도움이 됩니다. 이 이벤트에 의해 수정된 쿼리의 캐싱을 다시 활성화하기 위해 새 플래그 `bake_ok`를 추가합니다. 자세한 내용은 [before_compile 이벤트 사용하기](../orm/extensions/baked.md#baked-with-before-compile)을 참조하세요.

  새로운 형태의 SQL 캐싱을 제공하려는 더 장기적인 계획이 이런 종류의 문제를 더 포괄적으로 해결할 것입니다.

  참고: [#4947](https://www.sqlalchemy.org/trac/ticket/4947)
- **[orm] [bug]**

  어떤 방식으로든 로컬 기본 테이블을 참조하는 셀렉터블을 가리키는 “secondary” 테이블이, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이나 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 통해 관계 관련 조인이 생성될 때 조인 조건의 양쪽에 별칭을 적용하던 ORM 버그를 수정했습니다. 이제 “로컬” 쪽은 제외됩니다.

  참고: [#4974](https://www.sqlalchemy.org/trac/ticket/4974)

### engine

- **[engine] [bug]**

  로깅과 오류 보고에 사용되는 매개변수 repr이 단일 문의 매개변수 리스트와 매개변수 리스트의 리스트를 구분하려면 추가 컨텍스트가 필요하던 버그를 수정했습니다. “리스트의 리스트” 구조는 배열 매개변수처럼 첫 번째 매개변수 자체가 리스트인 단일 매개변수 리스트를 나타낼 수도 있기 때문입니다. 이제 엔진/연결은 매개변수를 어떻게 간주해야 하는지 나타내는 추가 불리언을 전달합니다. 배열을 매개변수로 예상하는 유일한 SQLAlchemy 백엔드는 pyformat 매개변수를 사용하는 psycopg2이므로 이 문제는 그다지 두드러지지 않았지만, 위치 매개변수를 사용하는 다른 드라이버에 더 많은 기능이 추가됨에 따라 이를 지원하는 것이 중요합니다. 또한 이로써 매개변수 repr 함수가 전달된 매개변수 구조를 기반으로 추측할 필요가 없어집니다.

  참고: [#4902](https://www.sqlalchemy.org/trac/ticket/4902)
- **[engine] [bug] [postgresql]**

  PostgreSQL 방언에서 반환할 뷰 이름 스타일의 튜플처럼 튜플 형태로 전달된 인수를 캐시 키 생성이 고려하지 않던 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")의 버그를 수정했습니다. 이로 인해 더 구체적인 조건 집합에 대해 인스펙터가 너무 일반적으로 캐시했습니다. 모든 키워드 요소를 캐시에 포함하도록 로직을 조정했습니다. 모든 인수는 캐시에 적합할 것으로 예상되며, 그렇지 않으면 방언이 캐싱 데코레이터를 우회해야 하기 때문입니다.

  참고: [#4955](https://www.sqlalchemy.org/trac/ticket/4955)

### sql

- **[sql] [usecase]**

  문자열, 정수, 숫자, 불리언 요소를 다루는 특정 데이터 타입 접근 및 비교를 허용하기 위해 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입의 표현식에 새 접근자를 추가했습니다. 이는 값을 비교할 때 문자열로 CAST하는 문서화된 접근 방식을 개정하며, 대신 모든 경우에 이러한 기본 타입을 안정적으로 제공하는 전용 기능을 PostgreSQL, SQlite, MySQL 방언에 추가합니다.

  더 보기

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")

  [`Comparator.as_string()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_string "sqlalchemy.types.JSON.Comparator.as_string")

  [`Comparator.as_boolean()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_boolean "sqlalchemy.types.JSON.Comparator.as_boolean")

  [`Comparator.as_float()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_float "sqlalchemy.types.JSON.Comparator.as_float")

  [`Comparator.as_integer()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_integer "sqlalchemy.types.JSON.Comparator.as_integer")

  참고: [#4276](https://www.sqlalchemy.org/trac/ticket/4276)
- **[sql] [usecase]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구조는 이제 “unique” 바운드 매개변수를 지원합니다. 이 매개변수는 컴파일 시 동적으로 스스로를 고유하게 만들므로, 바운드 매개변수 이름이 같은 여러 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구조를 함께 결합할 수 있습니다.

  참고: [#4933](https://www.sqlalchemy.org/trac/ticket/4933)
- **[sql] [bug] [py3k]**

  오해를 일으킬 수 있는 “backslashreplace” 이스케이프를 거치는 대신, Python 3에서 일반 문자열 repr()을 사용하도록 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구조의 `repr()`을 변경했습니다.

  참고: [#4931](https://www.sqlalchemy.org/trac/ticket/4931)

### schema

- **[schema] [usecase]**

  ”계산된 열”에 대한 DDL 지원을 추가했습니다. 이는 SELECT 시(“virtual”이라고 함) 또는 INSERT되거나 UPDATE되는 시점에(“stored”라고 함) 서버가 계산한 값을 가지는 열의 DDL 열 사양입니다. Postgresql, MySQL, Oracle SQL Server, Firebird에 대한 지원이 마련되었습니다. 이 작업에 많은 노력을 기울여 주신 Federico Caselli님께 감사드립니다.

  더 보기

  [계산 열(GENERATED ALWAYS AS)](../core/defaults.md#computed-ddl)

  참고: [#4894](https://www.sqlalchemy.org/trac/ticket/4894)
- **[schema] [bug]**

  ”foo.id AS foo_id”와 “foo.foo_id”처럼 열 레이블이 일반 열 이름과 겹치는 테이블에서, `"column_0_label"`이라는 기본 명명 규칙과 함께 열에 `index=True` 또는 `unique=True` 플래그를 사용하면 이 겹침을 감지하기 전에 열의 `._label` 어트리뷰트가 너무 일찍 생성되던 버그를 수정했습니다. 이는 이후 `._label`을 사용하여 바운드 매개변수 이름을 생성할 때, 특히 ORM이 UPDATE 문의 WHERE 절을 생성할 때 사용하는 이름에서 실패로 이어졌습니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 상태에 영향을 주지 않는, DDL 생성을 위한 대체 `._label` 접근자를 사용하여 이 문제를 수정했습니다. 이 접근자는 DDL에 필요하지 않은 키 중복 제거 단계도 우회하므로, DDL에서 사용될 때 이름은 이제 뒤따르는 숫자 기호 없이 일관되게 `"<tablename>_<columnname>"`입니다.

  참고: [#4911](https://www.sqlalchemy.org/trac/ticket/4911)

### mysql

- **[mysql] [bug]**

  닫힌 연결을 감지하기 위해 기본 pymysql.Error 클래스에서 해석되는 “Connection was killed” 메시지를 추가했습니다. 이는 이 메시지가 pymysql.InternalError() 객체를 통해 도착한다는 보고를 기반으로 하며, pymysql이 이를 올바르게 처리하지 않음을 나타냅니다.

  참고: [#4945](https://www.sqlalchemy.org/trac/ticket/4945)

### mssql

- **[mssql] [bug]**

  방언이 ROW NUMBER 기반의 LIMIT/OFFSET 구조 안에서 이 표현식을 렌더링할 수 있는데도 SELECT의 표현식 기반 OFFSET 값이 거부되던 MSSQL 방언의 문제를 수정했습니다.

  참고: [#4973](https://www.sqlalchemy.org/trac/ticket/4973)
- **[mssql] [bug]**

  `Engine.table_names()` 메서드가 방언의 기본 스키마 이름을 방언 수준의 테이블 함수에 다시 전달하던 문제를 수정했습니다. SQL Server의 경우 mssql 방언이 보는 대로 이를 점으로 토큰화된 스키마 이름으로 해석하여, 데이터베이스 사용자 이름 안에 실제로 점이 있으면 메서드가 실패했습니다. 1.3에서는 이 메서드가 여전히 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 함수에서 사용되므로 중요한 코드 경로입니다. 현재 master 개발 브랜치인 1.4에서는 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")가 이 메서드를 사용하지 않고 메서드가 기본 스키마 이름을 명시적으로 전달하지도 않으므로 이 문제가 존재하지 않습니다. 그럼에도 이 수정은 방언이 반환한 기본 서버 이름 값을 quoted_name()으로 감싸, 어떤 상황에서도 점으로 토큰화된 이름으로 해석되지 않도록 방지합니다.

  참고: [#4923](https://www.sqlalchemy.org/trac/ticket/4923)

### oracle

- **[oracle] [usecase]**

  cx_Oracle 방언에 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 일부로 지정할 수 있는 방언 수준 플래그 `encoding_errors`를 추가했습니다. 이는 오류 처리를 완화하지 않으면 가져올 수 없는 손상된 인코딩이 대상 데이터베이스에 있는 매우 드문 경우를 위해, Python 2에서는 SQLAlchemy의 유니코드 디코딩 변환기에 전달되고 Python 3에서는 cx_Oracle의 `cursor.var()` 객체에 `encodingErrors` 매개변수로 전달됩니다. 이 값은 궁극적으로 `decode()`에 전달되는 Python “encoding errors” 매개변수 중 하나입니다.

  참고: [#4799](https://www.sqlalchemy.org/trac/ticket/4799)
- **[oracle] [bug] [firebird]**

  Oracle 및 Firebird 방언의 “이름 정규화” 접근 방식을 수정했습니다. 이는 대문자를 대소문자 구분 없음으로 보는 이 방언들의 규칙을 SQLAlchemy의 소문자를 대소문자 구분 없음으로 보는 규칙으로 변환하는 것으로, 많은 비유럽 문자의 경우처럼 대문자나 소문자로 변환해도 자기 자신과 일치하는 이름에는 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구조를 자동으로 적용하지 않도록 했습니다. 메타데이터 구조 안에서 사용되는 모든 이름은 어차피 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체로 변환됩니다. 여기서의 변경은 일부 검사 함수의 출력에만 영향을 줍니다.

  참고: [#4931](https://www.sqlalchemy.org/trac/ticket/4931)
- **[oracle] [bug]**

  [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR") 데이터 타입은 이제 바운드 매개변수에서 사용될 때 가변 길이 문자열에 대한 올바른 비교 동작을 제공하는 `cx_Oracle.FIXED_NCHAR` DBAPI 데이터 바인딩에 바인딩됩니다. 이전에는 [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR") 데이터 타입이 고정 길이가 아닌 `cx_oracle.NCHAR`에 바인딩되었습니다. [`CHAR`](../core/type_basics.md#sqlalchemy.types.CHAR "sqlalchemy.types.CHAR") 데이터 타입은 이미 `cx_Oracle.FIXED_CHAR`에 바인딩되므로, [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR")가 `cx_Oracle.FIXED_NCHAR`에 바인딩되는 것은 이제 일관됩니다.

  참고: [#4913](https://www.sqlalchemy.org/trac/ticket/4913)

### tests

- **[tests] [bug]**

  nulls 정렬 구문의 추가와 집계 함수에 대한 새로운 제한으로 인해 버전 3.30 이상의 새로운 SQLite에서 발생하던 테스트 실패를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

  참고: [#4920](https://www.sqlalchemy.org/trac/ticket/4920)

### misc

- **[bug] [installation] [windows]**

  MSVC 빌드 의존성이 설치되지 않았을 때 setuptools가 빌드 오류를 올바르게 보고하지 않아 C 확장이 없는 빌드로 정상적으로 대체되지 못하던, Windows 설치에서 발생하는 것으로 관찰된 setuptools 관련 실패에 대한 우회 방법을 추가했습니다.

  참고: [#4967](https://www.sqlalchemy.org/trac/ticket/4967)
- **[bug] [firebird]**

  Firebird 연결 끊김 감지에 추가 “연결 끊김” 메시지 “Error writing data to the connection”을 추가했습니다. lukens님이 풀 리퀘스트를 제공했습니다.

  참고: [#4903](https://www.sqlalchemy.org/trac/ticket/4903)

## 1.3.10

릴리스: October 9, 2019

### mssql

- **[mssql] [bug]**

  새로운 “max_identifier_length” 기능과 관련된 SQL Server 방언의 버그를 수정했습니다. mssql 방언에는 이미 이 플래그가 있었으며, 구현이 새 초기화 훅을 올바르게 처리하지 못했습니다.

  참고: [#4857](https://www.sqlalchemy.org/trac/ticket/4857)

### oracle

- **[oracle] [bug]**

  1.3 시리즈의 나머지 기간에 대해 명시된 계약은 SQLAlchemy 1.4 버전까지 이 값이 30으로 유지된다는 것인데도, Oracle 서버 12.2 이상에서 의도치 않게 최대 식별자 길이 128자를 사용하던 Oracle 방언의 회귀를 수정했습니다. 또한 “compatibility” 버전 조회와 관련된 문제를 바로잡고, 사용자에게 혼란을 일으키던 “v$parameter” 뷰에 접근할 수 없을 때 발생하는 경고를 제거했습니다.

  참고: [#4857](https://www.sqlalchemy.org/trac/ticket/4857), [#4898](https://www.sqlalchemy.org/trac/ticket/4898)

## 1.3.9

릴리스: October 4, 2019

### orm

- **[orm] [bug]**

  [#4775](https://www.sqlalchemy.org/trac/ticket/4775)(버전 1.3.6에서 릴리스됨)로 인해 None인 다대일 어트리뷰트가 더 이상 로더에 의해 채워지지 않던 selectinload 로더 전략의 회귀를 수정했습니다. 지연 로더가 조회 시 None을 채우므로 이는 보통 눈에 띄지 않았지만, 객체가 분리된 상태이면 분리된 인스턴스 오류로 이어졌습니다.

  참고: [#4872](https://www.sqlalchemy.org/trac/ticket/4872)
- **[orm] [bug]**

  [#4481](https://www.sqlalchemy.org/trac/ticket/4481)에서 모든 문자열 강제 변환이 제거되었고 이것도 포함되었어야 했으므로, 일반 문자열 표현식을 [`Session.query()`](../orm/session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")에 전달하는 것은 사용 중단되었습니다. 텍스트 열 표현식을 생성하려면 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 함수를 사용할 수 있습니다.

  참고: [#4873](https://www.sqlalchemy.org/trac/ticket/4873)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 식별 맵의 객체를 같은 기본 키를 가진 다른 객체로 암묵적으로 교체하여 이전 객체를 분리할 수 있는 상황에 대해 경고가 발생합니다. 이는 [`SessionEvents.after_flush()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_flush "sqlalchemy.orm.SessionEvents.after_flush") 훅 안에서 일어나는 로드 작업의 결과로 관찰될 수 있습니다. 이 경고는 어떤 특수한 상황으로 인해 이런 일이 일어났으며 이전 객체가 예상되는 상태에 있지 않을 수 있음을 사용자에게 알리기 위한 것입니다.

  참고: [#4890](https://www.sqlalchemy.org/trac/ticket/4890)

### engine

- **[engine] [usecase]**

  새로운 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 매개변수 [`create_engine.max_identifier_length`](../core/engines.md#sqlalchemy.create_engine.params.max_identifier_length "sqlalchemy.create_engine")를 추가했습니다. 이는 최근에 이 길이를 변경했으나 SQLAlchemy 방언이 아직 해당 버전을 감지하도록 조정되지 않은 데이터베이스를 수용하기 위해, 방언에 코딩된 “최대 식별자 길이”를 재정의합니다. 이 매개변수는 익명으로 생성되는 레이블의 최댓값(및 기본값)을 설정한다는 점에서 기존 [`create_engine.label_length`](../core/engines.md#sqlalchemy.create_engine.params.label_length "sqlalchemy.create_engine") 매개변수와 상호작용합니다. 추가로 연결 후 최대 식별자 길이를 감지하는 기능을 방언 시스템에 추가했습니다. 이 기능은 Oracle 방언에서 처음 사용됩니다.

  더 보기

  [최대 식별자 길이](../dialects/oracle.md#oracle-max-identifier-lengths) - Oracle 방언 문서에 있음

  참고: [#4857](https://www.sqlalchemy.org/trac/ticket/4857)

### sql

- **[sql] [usecase]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 전달된 객체가 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체가 아닌 경우, 어트리뷰트 오류로 귀결되는 대신 명시적인 오류 메시지를 추가했습니다.

  참고: [#4847](https://www.sqlalchemy.org/trac/ticket/4847)
- **[sql] [bug]**

  바운드 매개변수에서 “pyformat” 또는 “named” 형식을 방해하는 문자, 즉 `%, (, )`와 공백 문자, 그리고 일반적으로 바람직하지 않은 몇 가지 다른 문자를, 익명화된 이름을 사용하는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")에서 일찍 제거합니다. 이러한 이름은 보통 이름 자체에 이 문자들이 포함되어 있고 `.key`를 사용하지 않는 명명된 열에서 자동으로 생성됩니다. 이로써 이 문자들은 SQLAlchemy 컴파일러의 문자열 서식 사용이나 드라이버 수준의 매개변수 파싱을 방해하지 않게 되며, 수정 전에는 두 가지 모두 재현할 수 있었습니다. 이 변경은 최종 사용자가 정의한 이름이 아니라 내부적으로 생성되고 사용되는 익명화된 매개변수 이름에만 적용되므로, 기존 코드에는 영향이 없어야 합니다. 특히 특수 매개변수 이름을 달리 따옴표로 묶지 않는 psycopg2 드라이버에 적용되며, Oracle에 맞게 앞에 붙은 밑줄도 제거합니다(다만 일부 익명 매개변수가 현재 전부 숫자/밑줄 기반이므로 앞에 붙은 숫자는 아직 제거하지 않습니다). 어쨌든 Oracle은 특수 문자를 포함하는 매개변수 이름을 계속 따옴표로 묶습니다.

  참고: [#4837](https://www.sqlalchemy.org/trac/ticket/4837)

### sqlite

- **[sqlite] [usecase]**

  sqlite “URI” 연결 지원을 추가했습니다. 이를 통해 이를 지원하는 Python sqlite3 드라이버에서 “읽기 전용”과 같은 sqlite 전용 플래그를 쿼리 문자열로 전달할 수 있습니다.

  더 보기

  [URI 연결](../dialects/sqlite.md#pysqlite-uri-connections)

  참고: [#4863](https://www.sqlalchemy.org/trac/ticket/4863)

### mssql

- **[mssql] [bug]**

  리플렉션되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 안에서 SQL Server 다중 부분 스키마 이름이 사용될 때, 그리고 [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names")와 같은 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 메서드에서 호출되는 “use” 문에 적용되는 스키마 이름에 식별자 따옴표 처리를 추가했습니다. 이는 데이터베이스 이름의 특수 문자나 공백을 처리합니다. 추가로, 현재 데이터베이스가 전달되는 대상 소유자 데이터베이스 이름과 일치하면 “use” 문을 내보내지 않습니다.

  참고: [#4883](https://www.sqlalchemy.org/trac/ticket/4883)

### oracle

- **[oracle] [usecase]**

  이제 Oracle 방언은 Oracle 버전 12.2 이상을 사용하면서 [`create_engine.max_identifier_length`](../core/engines.md#sqlalchemy.create_engine.params.max_identifier_length "sqlalchemy.create_engine") 매개변수를 설정하지 않은 경우 경고를 내보냅니다. 이 경우의 버전은 실제 서버 버전이 아니라 Oracle 서버 구성에 설정된 “compatibility” 버전을 기본값으로 합니다. 버전 1.4에서는 12.2 이상에 대한 기본 max_identifier_length가 128자로 바뀝니다. 향후 호환성을 유지하려면 애플리케이션에서 [`create_engine.max_identifier_length`](../core/engines.md#sqlalchemy.create_engine.params.max_identifier_length "sqlalchemy.create_engine")를 30으로 설정하여 동일한 길이 동작을 유지하거나, 128로 설정하여 앞으로의 동작을 테스트해야 합니다. 이 길이는 무엇보다도 `CREATE CONSTRAINT` 및 `DROP CONSTRAINT` 같은 문에서 생성된 제약 조건 이름이 잘리는 방식을 결정합니다. 따라서 새 길이를 사용하면 이전 길이로 생성된 이름과 이름 불일치가 발생하여 데이터베이스 마이그레이션에 영향을 줄 수 있습니다.

  더 보기

  [최대 식별자 길이](../dialects/oracle.md#oracle-max-identifier-lengths) - Oracle 방언 문서에 있음

  참고: [#4857](https://www.sqlalchemy.org/trac/ticket/4857)
- **[oracle] [bug]**

  SQLAlchemy [`Date`](../core/type_basics.md#sqlalchemy.types.Date "sqlalchemy.types.Date"), [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 또는 [`Time`](../core/type_basics.md#sqlalchemy.types.Time "sqlalchemy.types.Time") 데이터 타입을 사용할 때 setinputsizes() 호출에 cx_Oracle.DATETIME을 추가하는 동작을 복원했습니다. 일부 복잡한 쿼리에서 이것이 있어야 하기 때문입니다. 이 동작은 1.2 시리즈에서 임의적인 이유로 제거되었습니다.

  참고: [#4886](https://www.sqlalchemy.org/trac/ticket/4886)

### tests

- **[tests] [bug]**

  1.3.8에서 릴리스된 단위 테스트 회귀를 수정했습니다. 작업 단위(unit of work)의 enum 정렬 가능성에 관한 [#4285](https://www.sqlalchemy.org/trac/ticket/4285)의 일부로 추가된 새 열거형 테스트 때문에 Oracle, SQL Server 및 기타 네이티브 ENUM이 없는 플랫폼에서 실패가 발생하던 문제로, 해당 열거형들이 이름이 중복된 제약 조건을 생성했습니다.

  참고: [#4285](https://www.sqlalchemy.org/trac/ticket/4285)

## 1.3.8

릴리스: August 27, 2019

### orm

- **[orm] [usecase]**

  Python pep-435 열거형 객체를 값으로 사용하는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입을 ORM이 매핑하는 기본 키 열로 사용할 수 있도록 지원을 추가했습니다. ORM은 기본 키 값이 정렬 가능할 것을 요구하지만 이러한 값은 본질적으로 정렬할 수 없으므로, 새로운 [`TypeEngine.sort_key_function`](../core/type_api.md#sqlalchemy.types.TypeEngine.sort_key_function "sqlalchemy.types.TypeEngine.sort_key_function") 어트리뷰트가 타입 시스템에 추가되었습니다. 이를 통해 모든 SQL 타입은 자기 타입의 Python 객체에 대한 정렬을 구현할 수 있고, 작업 단위가 이 정렬을 참조합니다. 그리고 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입은 주어진 열거형의 데이터베이스 값을 사용하여 이를 정의합니다. 정렬 방식은 [`Enum.sort_key_function`](../core/type_basics.md#sqlalchemy.types.Enum.params.sort_key_function "sqlalchemy.types.Enum") 매개변수에 콜러블을 전달하여 재정의할 수도 있습니다. Nicolas Caniart님이 풀 리퀘스트를 제공했습니다.

  참고: [#4285](https://www.sqlalchemy.org/trac/ticket/4285)
- **[orm] [bug]**

  내부 컨텍스트 딕셔너리에 있는 매퍼/관계 상태 때문에 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 피클할 수 없던 버그를 수정했습니다. 이제 이 객체들은 오래전부터 직렬화할 수 있었던 로더 옵션 시스템 내 다른 요소들과 비슷한 기법을 사용하여 피클 가능한 형태로 변환됩니다.

  참고: [#4823](https://www.sqlalchemy.org/trac/ticket/4823)

### engine

- **[engine] [feature]**

  새 매개변수 [`create_engine.hide_parameters`](../core/engines.md#sqlalchemy.create_engine.params.hide_parameters "sqlalchemy.create_engine")를 추가했습니다. True로 설정하면 SQL 매개변수가 더 이상 로그에 기록되지 않으며, [`StatementError`](../core/exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError") 객체의 문자열 표현에도 렌더링되지 않습니다.

  참고: [#4815](https://www.sqlalchemy.org/trac/ticket/4815)
- **[engine] [bug]**

  첫 연결 시 발생하는 방언의 “initialize” 과정에서 예상치 못한 예외가 발생하면 초기화 과정이 완료되지 못하고 이후의 연결 시도에서도 더 이상 시도되지 않아, 활성 연결을 검사하여 설정해야 하는 매개변수의 범위에서 방언이 초기화되지 않았거나 부분적으로만 초기화된 상태로 남던 문제를 수정했습니다. 이벤트 시스템의 “invoke once” 로직은 이런 상황을 수용하도록 새로운 비공개 API 기능을 사용해 다시 작성되었습니다. 이 기능은 “exec once” 훅을 설정하여, 예외를 발생시키지 않고 완료될 때까지 이후의 연결에서도 초기화 함수가 계속 실행될 수 있게 합니다. 이는 이벤트 시스템의 기존 `once=True` 플래그 동작에는 영향을 주지 않습니다.

  참고: [#4807](https://www.sqlalchemy.org/trac/ticket/4807)

### postgresql

- **[postgresql] [usecase]**

  특수한 PostgreSQL 한정자 “NOT VALID”를 포함하는 CHECK 제약 조건의 리플렉션 지원을 추가했습니다. 이 한정자는 테이블의 기존 데이터에는 적용하지 않도록 지시하여 기존 테이블에 추가한 CHECK 제약 조건에 존재할 수 있습니다. 이 기호가 감지되면 [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")가 반환하는 CHECK 제약 조건의 PostgreSQL 딕셔너리에 추가 항목 `dialect_options`가 포함될 수 있으며, 그 안에 `"not_valid": True` 항목이 들어 있습니다. Bill Finn님이 풀 리퀘스트를 제공했습니다.

  참고: [#4824](https://www.sqlalchemy.org/trac/ticket/4824)
- **[postgresql] [bug]**

  1.3.7에서 [#4623](https://www.sqlalchemy.org/trac/ticket/4623)에 대해 막 추가된 psycopg2 “execute_values()” 기능 지원의 접근 방식을 수정했습니다. 기존 방식은 정규 표현식에 의존했는데, 서브쿼리가 포함된 것과 같은 더 복잡한 INSERT 문에서는 일치하지 못했습니다. 새 방식은 VALUES 절로 렌더링된 문자열과 정확히 일치시킵니다.

  참고: [#4623](https://www.sqlalchemy.org/trac/ticket/4623)
- **[postgresql] [bug]**

  잘못된 assert 문 때문에 [`Comparator.contains()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY.Comparator.contains "sqlalchemy.dialects.postgresql.ARRAY.Comparator.contains") 및 [`Comparator.contained_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY.Comparator.contained_by "sqlalchemy.dialects.postgresql.ARRAY.Comparator.contained_by") 같은 Postgresql 연산자가 [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 객체에 대해 사용될 때 정수가 아닌 값에서 올바르게 작동하지 않던 버그를 수정했습니다.

  참고: [#4822](https://www.sqlalchemy.org/trac/ticket/4822)

### sqlite

- **[sqlite] [bug] [reflection]**

  열 이름 없이 테이블 이름만으로 부모 테이블을 참조하도록 설정된 FOREIGN KEY가 “referred columns” 설정과 관련하여 올바르게 리플렉션되지 않던 버그를 수정했습니다. SQLite의 PRAGMA는 이 열들이 명시적으로 주어지지 않으면 보고하지 않기 때문입니다. 어떤 이유에서인지 이 부분은 로컬 열의 이름을 가정하도록 하드코딩되어 있었는데, 일부 경우에는 작동할 수 있지만 올바르지 않습니다. 새 방식은 참조되는 테이블의 기본 키를 리플렉션하고, 리플렉션된 pragma에 원격 열이 직접 존재하지 않으면 제약 조건 열 목록을 참조되는 열 목록으로 사용합니다.

  참고: [#4810](https://www.sqlalchemy.org/trac/ticket/4810)

## 1.3.7

릴리스: August 14, 2019

### orm

- **[orm] [bug]**

  다대일에 대한 새로운 selectinload 로직으로 인한 회귀를 수정했습니다. 실제 외래 키에 기반하지 않은 primaryjoin 조건에서, 부모 객체의 주어진 키 값에 대해 관련 객체가 존재하지 않으면 KeyError가 발생했습니다.

  참고: [#4777](https://www.sqlalchemy.org/trac/ticket/4777)
- **[orm] [bug]**

  표현식 기반 “offset”이 적용된 쿼리와 함께 [`Query.first()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first") 또는 슬라이스 표현식을 사용하면 TypeError가 발생하던 버그를 수정했습니다. “offset”에 대한 “or” 조건이 정수나 None이 아닌 SQL 표현식일 것을 예상하지 못했기 때문입니다.

  참고: [#4803](https://www.sqlalchemy.org/trac/ticket/4803)

### sql

- **[sql] [bug]**

  특정 열로 해석할 수 없는 함수 표현식과 문자열 기반 열 이름을 함께 포함한 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체가 내부 상태를 올바르게 초기화하지 못하여 DDL 컴파일 중 실패로 이어지던 문제를 수정했습니다.

  참고: [#4778](https://www.sqlalchemy.org/trac/ticket/4778)
- **[sql] [bug]**

  UNION 또는 다른 `_selectable.CompoundSelect` 내부의 후속 SELECT 문이 문의 최상위 수준에서 렌더링됨에도 [`TypeEngine.column_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 메서드가 적용되지 않던 버그를 수정했습니다. 이제 새 로직은 목록의 모든 SELECT에 필요한 열 표현식 렌더링과, 첫 번째 SELECT에만 필요한 결과 행의 반환 데이터 타입 수집을 구분합니다.

  참고: [#4787](https://www.sqlalchemy.org/trac/ticket/4787)
- **[sql] [bug]**

  SELECT 구문의 내부 복제 시, SELECT의 복사본이 자신의 열 목록이 바뀌는 방식으로 상태를 변경하면 키 오류로 이어질 수 있던 문제를 수정했습니다. 이는 1.3 이상에만 고유할 수 있는 일부 ORM 시나리오에서 발생하는 것으로 관찰되었으므로 부분적으로는 회귀 수정입니다.

  참고: [#4780](https://www.sqlalchemy.org/trac/ticket/4780)

### postgresql

- **[postgresql] [usecase]**

  psycopg2 방언에 새 방언 플래그 `executemany_mode`를 추가했습니다. 이는 이전의 실험적인 `use_batch_mode` 플래그를 대체합니다. `executemany_mode`는 psycopg2가 제공하는 “execute batch”와 “execute values” 함수를 모두 지원하며, 후자는 컴파일된 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구문에 사용됩니다. Yuval Dinari님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Psycopg2 빠른 실행 도우미](../dialects/postgresql.md#psycopg2-executemany-mode)

  참고: [#4623](https://www.sqlalchemy.org/trac/ticket/4623)

### mysql

- **[mysql] [usecase]**

  MySQL 8.0에서 ARRAY와 MEMBER가 예약어가 되었으므로 이들을 MySQL 예약어 목록에 추가했습니다.

  참고: [#4783](https://www.sqlalchemy.org/trac/ticket/4783)
- **[mysql] [bug]**

  MySQL 방언은 MySQL 드라이버에 charset이 주어지면 연결을 시작할 때 “SET NAMES”를 내보냅니다. 이는 UNION에 CAST(NULL AS CHAR(..)) 형태의 열과 결합되는 문자열 열이 포함될 때 콜레이션 오류를 발생시키는, MySQL 8.0에서 관찰된 것으로 보이는 동작에 대응하기 위한 것이며, SQLAlchemy의 polymorphic_union 함수가 바로 이런 작업을 합니다. 이 문제는 최소 1년 동안 PyMySQL에 영향을 준 것으로 보이지만, 최근 mysqlclient 1.4.4에서 이 DBAPI가 연결을 생성하는 방식이 변경됨에 따라 여기에서도 나타났습니다. 이 지시문의 존재는 세 가지 개별 MySQL charset 설정에 영향을 주고 각 설정은 그 존재 여부에 따라 복잡한 효과를 가지므로, 이제 SQLAlchemy는 올바른 동작을 보장하기 위해 새 연결에서 이 지시문을 내보냅니다.

  참고: [#4804](https://www.sqlalchemy.org/trac/ticket/4804)
- **[mysql] [bug]**

  외래 키 제약 조건 리플렉션에서 대소문자를 구분하는 테이블 이름이 잘못 보고되는 업스트림 MySQL 8 문제에 대한 또 다른 수정을 추가했습니다. 이는 대소문자를 구분하는 열 이름에 영향을 주는 [#4344](https://www.sqlalchemy.org/trac/ticket/4344)에 처음 추가된 수정을 확장한 것입니다. 새 문제는 MySQL 8.0.17까지 발생하므로 88718 수정의 일반적인 로직은 그대로 유지됩니다.

  더 보기

  <https://bugs.mysql.com/bug.php?id=96365> - 업스트림 버그

  참고: [#4751](https://www.sqlalchemy.org/trac/ticket/4751)

### sqlite

- **[sqlite] [bug]**

  json을 지원하는 방언은 create_engine() 수준에서 `json_serializer` 및 `json_deserializer` 인수를 받아야 하지만, SQLite 방언은 이를 `_json_serializer` 및 `_json_deserilalizer`라고 부릅니다. 이름을 바로잡았으며, 이전 이름은 변경 경고와 함께 허용됩니다. 이 매개변수들은 이제 [`create_engine.json_serializer`](../core/engines.md#sqlalchemy.create_engine.params.json_serializer "sqlalchemy.create_engine") 및 [`create_engine.json_deserializer`](../core/engines.md#sqlalchemy.create_engine.params.json_deserializer "sqlalchemy.create_engine")로 문서화되어 있습니다.

  참고: [#4798](https://www.sqlalchemy.org/trac/ticket/4798)
- **[sqlite] [bug]**

  SQLite 방언에서 “PRAGMA table_info”를 사용하기 때문에, 스키마 이름이 주어지지 않고 기본 스키마에 테이블이 존재하지 않을 때 테이블 존재 여부, 테이블 열 목록, 외래 키 목록을 감지하는 리플렉션 기능이 연결된(attached) 데이터베이스에 있는 아무 테이블로 기본 설정되던 버그를 수정했습니다. 이 수정은 ‘main’ 스키마에 대해 명시적으로 PRAGMA를 실행한 다음, ‘main’이 행을 반환하지 않으면 ‘temp’ 스키마에 대해 실행합니다. 이로써 “스키마 없음” 네임스페이스에는 테이블 + 임시 테이블이, “스키마” 네임스페이스에는 연결된 테이블만 있는 동작을 유지합니다.

  참고: [#4793](https://www.sqlalchemy.org/trac/ticket/4793)

### mssql

- **[mssql] [usecase]**

  SQL Server용으로 “TRY_CAST” 문법을 내보내는 새로운 [`try_cast()`](../dialects/mssql.md#sqlalchemy.dialects.mssql.try_cast "sqlalchemy.dialects.mssql.try_cast") 구문을 추가했습니다. Leonel Atencio님이 풀 리퀘스트를 제공했습니다.

  참고: [#4782](https://www.sqlalchemy.org/trac/ticket/4782)

### misc

- **[bug] [events]**

  동적으로 생성된 리스너 함수에 `once=True` 플래그를 사용할 때, 해당 리스너 함수가 사용된 후 가비지 컬렉션되면 이후 이벤트의 등록이 실패하던 이벤트 시스템의 문제를 수정했습니다. 리스닝 대상 함수가 강하게 참조된다고 가정했기 때문입니다. 이제 “once” 래퍼는 내부 함수를 지속적으로 강하게 참조하도록 수정되었으며, “once”를 사용한다고 해서 리스너 함수의 등록이 자동으로 해제되는 것은 아니라는 내용으로 문서를 업데이트했습니다.

  참고: [#4794](https://www.sqlalchemy.org/trac/ticket/4794)

## 1.3.6

릴리스: July 21, 2019

### orm

- **[orm] [feature]**

  로더 옵션을 계층적으로 구성할 수 있게 하는 새 로더 옵션 메서드 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 추가했습니다. 이로써 [`defaultload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")를 여러 번 호출하지 않고도 특정 경로에 여러 하위 옵션을 적용할 수 있습니다. 아이디어를 주신 Alessio Bogon님께 감사드립니다.

  참고: [#4736](https://www.sqlalchemy.org/trac/ticket/4736)
- **[orm] [performance]**

  관련 항목을 즉시 로딩하는 데 JOIN이 필요하지 않은 경우를 위해 [#4340](https://www.sqlalchemy.org/trac/ticket/4340)에서 selectin 로딩에 적용된 최적화가 이제 다대일 관계에도 적용되어, 단순한 조인 조건에서는 관련 테이블만 쿼리합니다. 이 경우 관련 항목은 부모의 외래 키 열 값을 기준으로 쿼리됩니다. 컬렉션의 부모 객체 중 하나라도 이 열들이 지연되었거나 다른 이유로 로드되지 않았다면 로더는 JOIN 방식으로 대체합니다.

  참고: [#4775](https://www.sqlalchemy.org/trac/ticket/4775)
- **[orm] [bug]**

  별칭을 사용하지 않고 엔티티를 자기 자신에 조인할 때 더 이상 유익한 오류 메시지를 발생시키지 않고 단언문에서 실패하던, [#4365](https://www.sqlalchemy.org/trac/ticket/4365)로 인한 회귀를 수정했습니다. 유익한 오류 조건이 복원되었습니다.

  참고: [#4773](https://www.sqlalchemy.org/trac/ticket/4773)
- **[orm] [bug]**

  `_ORMJoin.join()` 메서드가 `full` 및 `outerjoin` 키워드 인수를 올바르게 전파하지 않던 문제를 수정했습니다. 이 메서드는 일반적으로 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 내부 과정인 것을 노출하는, 내부적으로는 사용되지 않는 ORM 수준 메서드입니다. Denis Kataev님이 풀 리퀘스트를 제공했습니다.

  참고: [#4713](https://www.sqlalchemy.org/trac/ticket/4713)
- **[orm] [bug]**

  `uselist=True`를 지정한 다대일 관계가, 관련 열이 변경되어야 하는 기본 키 변경 중에 올바르게 업데이트되지 않던 버그를 수정했습니다.

  참고: [#4772](https://www.sqlalchemy.org/trac/ticket/4772)
- **[orm] [bug]**

  유효하지 않은 구성인 “dynamic” 관계의 다대일 또는 일대일 사용을 감지하는 로직이, 관계가 `uselist=True`로 구성된 경우 예외를 발생시키지 못하던 버그를 수정했습니다. 현재의 수정은 예외를 발생시키는 대신 경고하는 것입니다. 그렇지 않으면 하위 호환성이 깨지기 때문입니다. 그러나 향후 릴리스에서는 예외를 발생시킬 것입니다.

  참고: [#4772](https://www.sqlalchemy.org/trac/ticket/4772)
- **[orm] [bug]**

  매퍼가 구성되기 전에 backref를 참조하는 경우처럼 아직 존재하지 않는 매핑된 어트리뷰트에 대해 생성된 synonym에서, 결국 존재하지 않는 어트리뷰트를 테스트하려고 할 때(클래스를 Sphinx autodoc으로 처리할 때 발생하는 것처럼) 재귀 오류가 발생하던 버그를 수정했습니다. synonym의 구성되지 않은 상태가 이를 어트리뷰트를 찾을 수 없는 루프에 빠뜨렸기 때문입니다.

  참고: [#4767](https://www.sqlalchemy.org/trac/ticket/4767)

### engine

- **[engine] [bug]**

  실행 옵션이 적용된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체로 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 같은 리플렉션 함수를 사용하면 실패하던 버그를 수정했습니다. 그 결과로 만들어진 `OptionEngine` 프록시 객체에 리플렉션 루틴에서 사용되는 `.engine` 어트리뷰트가 포함되지 않았기 때문입니다.

  참고: [#4754](https://www.sqlalchemy.org/trac/ticket/4754)

### sql

- **[sql] [bug]**

  주어진 PEP-435 열거형 객체의 `.__members__` 어트리뷰트를 호출하는 빈도를 최소화하도록 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 초기화를 조정했습니다. 일부 인기 있는 서드파티 열거형 라이브러리처럼 이 어트리뷰트를 호출하는 비용이 큰 경우에 맞추기 위한 것입니다.

  참고: [#4758](https://www.sqlalchemy.org/trac/ticket/4758)
- **[sql] [bug] [postgresql]**

  [`FunctionElement.filter()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.filter "sqlalchemy.sql.functions.FunctionElement.filter")와 함께 사용된 [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg") 구문이 배열 인덱스 연산자와 결합될 때 올바른 연산자 우선순위를 생성하지 않던 문제를 수정했습니다.

  참고: [#4760](https://www.sqlalchemy.org/trac/ticket/4760)
- **[sql] [bug]**

  union 및 기타 `_selectable.CompoundSelect` 객체의 “corresponding column” 루틴이 일부 겹치는 열 상황에서 잘못된 열을 반환할 수 있던, 발생 가능성이 낮은 문제를 수정했습니다. 기반이 되는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문이 이전에 비슷한 종류의 다른 루틴에서 사용되었다면 캐시된 값이 지워지지 않아, 집합 연산을 사용할 때 일부 ORM 연산에 영향을 줄 수 있었습니다.

  참고: [#4747](https://www.sqlalchemy.org/trac/ticket/4747)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 버전 11부터 추가된, PostgreSQL 파티션 테이블의 인덱스에 대한 리플렉션 지원을 추가했습니다.

  참고: [#4771](https://www.sqlalchemy.org/trac/ticket/4771)
- **[postgresql] [usecase]**

  [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 객체를 다른 객체 안에 중첩하는 방식으로 다차원 Postgresql 배열 리터럴 지원을 추가했습니다. 다차원 배열 타입은 자동으로 감지됩니다.

  더 보기

  [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array")

  참고: [#4756](https://www.sqlalchemy.org/trac/ticket/4756)

### mysql

- **[mysql] [bug]**

  `nullable=True`일 때 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP") 데이터 타입에 “NULL”을 렌더링하는 특수 로직이, 열의 데이터 타입이 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 또는 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")인 경우 작동하지 않던 버그를 수정했습니다. 이제 이 로직은 원래의 [`TIMESTAMP`](../core/type_basics.md#sqlalchemy.types.TIMESTAMP "sqlalchemy.types.TIMESTAMP")까지 풀어내도록 보장하므로, 요청 시 이 특수한 경우의 NULL 키워드가 올바르게 렌더링됩니다.

  참고: [#4743](https://www.sqlalchemy.org/trac/ticket/4743)
- **[mysql] [bug]**

  ”MariaDBV1”처럼 “MariaDB”라는 단어가 다른 영숫자 문자 사이에 포함된 특이한 MariaDB 버전 문자열을 수용하도록 MySQL/MariaDB 버전 문자열 파싱을 개선했습니다. 이 감지는 “transaction_isolation” 시스템 변수처럼 MySQL과 MariaDB 사이에서 갈라진 API 기능에 올바르게 대응하는 데 매우 중요합니다.

  참고: [#4624](https://www.sqlalchemy.org/trac/ticket/4624)

### sqlite

- **[sqlite] [usecase]**

  SQLite에 대해 VALUES 키워드를 렌더링하는 방식으로 복합(튜플) IN 연산자 지원을 추가했습니다. DB2 같은 다른 백엔드도 동일한 문법을 사용하는 것으로 알려져 있으므로, 이 문법은 방언 수준 플래그 `tuple_in_values`를 사용하여 기본 컴파일러에서 활성화됩니다. 이 변경에는 튜플 값과 빈 집합 사이에 “in_()”을 사용할 때 SQLite의 “empty IN tuple” 표현식에 대한 지원도 포함됩니다.

  참고: [#4766](https://www.sqlalchemy.org/trac/ticket/4766)

### mssql

- **[mssql] [bug]**

  인덱스와 뷰 정의를 리플렉션하는 데 사용되는 쿼리가 문자열 매개변수를 명시적으로 NVARCHAR로 CAST하도록 했습니다. 많은 SQL Server 드라이버가 문자열 값, 특히 ASCII가 아닌 문자가 포함된 값이나 더 큰 문자열 값을 TEXT로 처리하는 경우가 많은데, 이는 어떤 이유에서인지 SQL Server의 정보 스키마 테이블에 있는 VARCHAR 문자와 올바르게 비교되지 않는 경우가 많기 때문입니다. 이러한 CAST 연산은 SQL Server `information_schema.` 테이블에 대한 리플렉션 쿼리에서는 이미 이루어지고 있었지만, `sys.` 테이블에 대한 세 가지 추가 쿼리에서는 빠져 있었습니다.

  참고: [#4745](https://www.sqlalchemy.org/trac/ticket/4745)

## 1.3.5

릴리스: June 17, 2019

### orm

- **[orm] [bug]**

  두 단계보다 깊은 조인 테이블 상속에서 기본 키 값을 수정하는 것과 관련된 일련의 버그를 수정했습니다. 여기서 기본 키 열들은 조인 테이블 상속에서 일반적인 것처럼 외래 키 관계로도 서로 연결되어 있습니다. 이제 3단계 상속 계층의 중간 테이블은 기본 키 값만 변경되고 passive_updates=False인 경우(예: 외래 키 제약 조건이 강제되지 않는 경우) UPDATE를 받지만, 이전에는 건너뛰었습니다. 마찬가지로 passive_updates=True인 경우(예: ON UPDATE CASCADE가 적용되는 경우) 세 번째 수준의 테이블은 이제 UPDATE 문을 받지 않습니다. 이전에는 UPDATE 문을 받았고, CASCADE가 이미 수정했기 때문에 실패했습니다. 관련 문제로, 조인 상속 계층의 중간 테이블의 기본 키에서 3단계 상속 계층에 연결된 관계도, 해당 부모 객체가 연결된 부모 클래스의 서브클래스이더라도 부모 객체의 기본 키가 수정될 때 외래 키 열이 올바르게 업데이트됩니다. 이전에는 이러한 클래스가 고려되지 않았습니다.

  참고: [#4723](https://www.sqlalchemy.org/trac/ticket/4723)
- **[orm] [bug]**

  [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 접근자가 디스크립터가 아닌데도 declarative `__mapper__` 키 아래에 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 자체에 대한 항목을 반환하던 버그를 수정했습니다. 이제 모든 [`InspectionAttr`](../orm/internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr") 객체에 존재하는 `.is_attribute` 플래그를 참조합니다. 이 플래그는 연관 프록시에 대해 잘못 False로 설정되어 있었으므로 연관 프록시에서 `True`가 되도록 함께 수정되었습니다.

  참고: [#4729](https://www.sqlalchemy.org/trac/ticket/4729)
- **[orm] [bug]**

  이전에 동일한 엔티티에 대한 조인이 이루어진 경우 `aliased=True` 플래그가 필터 기준에 절 적응(clause adaptation)을 제대로 적용하지 않던 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 회귀를 수정했습니다. 어댑터가 잘못된 순서로 배치되었기 때문입니다. 1.2 및 이전 버전에서처럼 가장 최근의 `aliased=True` 호출에 대한 어댑터가 우선하도록 순서를 뒤집었습니다. 이 문제는 무엇보다도 “elementtree” 예제를 망가뜨렸습니다.

  참고: [#4704](https://www.sqlalchemy.org/trac/ticket/4704)
- **[orm] [bug] [py3k]**

  `getfullargspec()`에 대한 Python 호환성 루틴을 Python 3.3에서 완전히 벤더링한 버전으로 교체했습니다. 원래 Python은 Python 3.8 알파에서 이 함수에 대해 사용 중단 경고를 내보내고 있었습니다. 이 변경은 되돌려졌지만, `getfullargspec()`의 Python 3 구현은 `Signature`를 바탕으로 다시 작성된 3.4 시리즈부터 한 자릿수 배 더 느린 것으로 관찰되었습니다. Python은 이 상황을 개선할 계획이지만, SQLAlchemy 프로젝트들은 향후 문제를 피하기 위해 당분간 단순한 대체 구현을 사용합니다.

  참고: [#4674](https://www.sqlalchemy.org/trac/ticket/4674)
- **[orm] [bug]**

  [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")가 사용하는 어트리뷰트 메커니즘을 다시 작성하여, 더 이상 래핑된 클래스의 MRO에 대해 `__getattribute__`를 호출하는 데 의존하지 않고 getattr()를 사용해 래핑된 클래스에서 어트리뷰트를 정상적으로 해석한 다음 이를 풀고 적응시키도록 했습니다. 이로써 특수한 `__getattr__()` 방식을 포함하여 매핑된 클래스에서 더 다양한 어트리뷰트 스타일을 사용할 수 있을 뿐만 아니라, 코드도 전반적으로 더 단순하고 견고해집니다.

  참고: [#4694](https://www.sqlalchemy.org/trac/ticket/4694)

### sql

- **[sql] [bug]**

  `` literal_column`() `` 구문의 사용에서 비롯되는 다양한 인용 문제를 해결했습니다. 이 구문이 서브쿼리를 통해 “프록시”되고 그 텍스트와 일치하는 레이블로 참조될 때, [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")의 문자열이 `` quoted_name` `` 구문을 사용하여 설정되었더라도 레이블에는 인용 규칙이 적용되지 않습니다. [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")의 텍스트에 인용을 적용하지 않는 것은 버그입니다. 이 텍스트는 엄밀히 SQL 식별자 이름이지 SQL 표현식이 아니며, 레이블이 적용될 수 있는 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")과 달리 문자열에 이미 따옴표가 포함되어 있어서는 안 되기 때문입니다. 레이블이 없는 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")이 서브쿼리 바깥으로 그대로 전파되는 기존 동작은 수동 인용 방식을 돕기 위해 유지되지만, 그런 구문에 대해 유효한 SQL을 생성할 수 있는지는 어느 경우든 분명하지 않습니다.

  참고: [#4730](https://www.sqlalchemy.org/trac/ticket/4730)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL의 인덱스를 리플렉션할 때 ASC, DESC, NULLSFIRST, NULLSLAST를 포함한 열 정렬 플래그 지원을 추가했습니다. 또한 향후 릴리스에서 다른 방언에도 적용할 수 있도록 이 기능을 리플렉션 시스템 전반에 추가합니다. Eli Collins님이 풀 리퀘스트를 제공했습니다.

  참고: [#4717](https://www.sqlalchemy.org/trac/ticket/4717)
- **[postgresql] [bug]**

  PostgreSQL 방언이 멤버가 없는 ENUM 데이터 타입을 올바르게 리플렉션하지 못하여, `get_enums()` 호출에서 `None`이 담긴 리스트를 반환하고 그러한 데이터 타입을 가진 열을 리플렉션할 때 TypeError를 발생시키던 버그를 수정했습니다. 이제 검사는 빈 리스트를 반환합니다.

  참고: [#4701](https://www.sqlalchemy.org/trac/ticket/4701)

### mysql

- **[mysql] [bug]**

  MySQL ON DUPLICATE KEY UPDATE가 열을 NULL 값으로 설정하는 것을 수용하지 않던 버그를 수정했습니다. Lukáš Banič님이 풀 리퀘스트를 제공했습니다.

  참고: [#4715](https://www.sqlalchemy.org/trac/ticket/4715)

## 1.3.4

릴리스: May 27, 2019

### orm

- **[orm] [bug]**

  [`AttributeEvents.propagate`](../orm/events.md#sqlalchemy.orm.AttributeEvents.params.propagate "sqlalchemy.orm.AttributeEvents") 플래그를 통해 서브클래스로 전파된 이벤트 리스너에 [`AttributeEvents.active_history`](../orm/events.md#sqlalchemy.orm.AttributeEvents.params.active_history "sqlalchemy.orm.AttributeEvents") 플래그가 설정되지 않던 문제를 수정했습니다. 이 버그는 [`AttributeEvents`](../orm/events.md#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents") 시스템이 존재한 전체 기간 동안 있었습니다.

  참고: [#4695](https://www.sqlalchemy.org/trac/ticket/4695)
- **[orm] [bug]**

  하이브리드 어트리뷰트가 `@hybrid_property.expression` 데코레이터를 사용하여 대체 SQL 표현식을 반환하거나 하이브리드가 임의의 [`PropComparator`](../orm/internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")를 반환할 때, 새로운 연관 프록시 시스템이 표현식 수준에서 여전히 하이브리드 어트리뷰트를 프록시하지 않던 회귀를 수정했습니다. 이를 위해 [`QueryableAttribute`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 수준에서 프록시되는 객체의 타입을 감지하는 휴리스틱을 더욱 일반화하여, 디스크립터가 궁극적으로 매핑된 클래스를 제공하는지 열 표현식을 제공하는지를 더 잘 감지하도록 했습니다.

  참고: [#4690](https://www.sqlalchemy.org/trac/ticket/4690)
- **[orm] [bug]**

  동적 모듈 임포트 방식이 관련 클래스의 매퍼를 아직 구성하고 있는 동안 매퍼가 사용되면 발생할 수 있는 경쟁을 방지하기 위해, 매퍼의 “configure mutex”를 declarative 클래스 매핑 과정에 적용했습니다. 이는 동시 임포트가 아직 의존 클래스를 만나지 않은 경우처럼 가능한 모든 경쟁 조건을 방지하지는 않지만, SQLAlchemy declarative 과정 내에서 가능한 한 많은 경우를 방지합니다.

  참고: [#4686](https://www.sqlalchemy.org/trac/ticket/4686)
- **[orm] [bug]**

  이제 transient 객체가 이미 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 transient 상태일 때 그 객체를 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")로 세션에 병합하는 경우 경고를 내보냅니다. 이는 일반적으로 객체가 이중으로 삽입될 경우에 대해 경고합니다.

  참고: [#4647](https://www.sqlalchemy.org/trac/ticket/4647)
- **[orm] [bug]**

  NULL로 영속화되어 있고 매핑된 인스턴스에서 가져오지 않은 상태인 어트리뷰트와 비교할 때, [다대일 쿼리 표현식의 동작 개선](migration_13.md#change-4359)에서 처음 도입된 새로운 관계 다대일 비교 로직의 회귀를 수정했습니다. 이 어트리뷰트에는 명시적인 기본값이 없으므로, 영속적인 환경에서 접근할 때 기본값이 NULL이어야 합니다.

  참고: [#4676](https://www.sqlalchemy.org/trac/ticket/4676)

### engine

- **[engine] [bug] [postgresql]**

  방언 초기화 중에 발생하는 “롤백”을 방언별 추가 초기화 단계 이후에 발생하도록 옮겼습니다. 특히 psycopg2 방언의 초기화 단계는 의도치 않게 첫 번째 새 연결에 트랜잭션 상태를 남겨, 트랜잭션이 시작되지 않아야 하는 일부 psycopg2 전용 API를 방해할 수 있었습니다. Matthew Wilkes님이 풀 리퀘스트를 제공했습니다.

  참고: [#4663](https://www.sqlalchemy.org/trac/ticket/4663)

### sql

- **[sql] [bug]**

  [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 클래스가 의도치 않게 자기 자신을 이름 있는 함수 중 하나로 등록하던 문제를 수정했습니다. Adrien Berchet님이 풀 리퀘스트를 제공했습니다.

  참고: [#4653](https://www.sqlalchemy.org/trac/ticket/4653)
- **[sql] [bug]**

  불리언 열의 이중 부정이 “NOT” 연산자를 재설정하지 않던 문제를 수정했습니다.

  참고: [#4618](https://www.sqlalchemy.org/trac/ticket/4618)
- **[sql] [bug]**

  [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 네임스페이스는 함수 이름을 대소문자를 구분하지 않는 방식으로 조회하도록 마이그레이션되고 있습니다. SQL 함수는 대소문자 차이로 충돌하지 않으며, 사용자 정의 함수나 저장 프로시저에서도 이런 일은 발생하지 않기 때문입니다. 이제 [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")으로 선언된 함수의 조회는 대소문자를 구분하지 않는 방식을 사용합니다. 그러나 이름은 같고 대소문자만 다른 둘 이상의 [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 객체가 존재할 수 있도록 하는 사용 중단 사례가 지원되며, 이 경우 해당 이름에 대해서는 대소문자를 구분하는 조회가 이루어지고 함수 등록 시점에 경고를 내보냅니다. 이 복잡한 기능에 많은 작업을 해 주신 Adrien Berchet님께 감사드립니다.

  참고: [#4569](https://www.sqlalchemy.org/trac/ticket/4569)

### postgresql

- **[postgresql] [bug] [orm]**

  `use_batch_mode=True`를 사용하는 psycogp2 등에서처럼 방언이 “supports_sane_multi_rowcount=False”를 보고하더라도 “number of rows matched” 경고를 내보내던 문제를 수정했습니다.

  참고: [#4661](https://www.sqlalchemy.org/trac/ticket/4661)

### mysql

- **[mysql] [bug]**

  MySQL 8.0.16에서 CHECK 제약 조건을 삭제하는 데 필요한 DROP CHECK 제약 조건 지원을 추가했습니다. MariaDB는 일반 DROP CONSTRAINT를 지원합니다. 이 로직은 서버 버전 문자열에 MariaDB가 있는지 확인하여 두 문법을 구분합니다. Alembic 마이그레이션은 MySQL / MariaDB CHECK 제약 조건을 위한 자체 DROP을 구현하여 이미 이 문제를 우회했지만, 이 변경은 일반적으로 사용할 수 있도록 Core에 직접 구현합니다. Hannes Hansen님이 풀 리퀘스트를 제공했습니다.

  참고: [#4650](https://www.sqlalchemy.org/trac/ticket/4650)

### mssql

- **[mssql] [feature]**

  `mssql_where` 매개변수를 통한 SQL Server 필터링된 인덱스 지원을 추가했습니다. 이 매개변수는 PostgreSQL 방언의 `postgresql_where` 인덱스 기능과 비슷하게 작동합니다.

  더 보기

  [필터링된 인덱스](../dialects/mssql.md#mssql-index-where)

  참고: [#4657](https://www.sqlalchemy.org/trac/ticket/4657)
- **[mssql] [bug]**

  pymssql의 “is_disconnect”에 오류 코드 20047을 추가했습니다. Jon Schuff님이 풀 리퀘스트를 제공했습니다.

  참고: [#4680](https://www.sqlalchemy.org/trac/ticket/4680)

### misc

- **[misc] [bug]**

  원하지 않는 경고 메시지를 생성하던 잘못된 “sqla_nose.py” 심볼을 MANIFEST.in에서 제거했습니다.

  참고: [#4625](https://www.sqlalchemy.org/trac/ticket/4625)

## 1.3.3

릴리스: April 15, 2019

### orm

- **[orm] [bug]**

  [Query.join()이 “왼쪽”을 결정할 때의 모호성을 더 명시적으로 처리함](migration_13.md#change-4365)에서 도입된 새로운 “ambiguous FROMs” 쿼리 로직의 1.3 회귀를 수정했습니다. [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")으로 FROM 절에 엔티티를 명시적으로 배치하고 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")으로 그 엔티티에 조인도 하는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서, 해당 엔티티가 추가 조인에 사용되면 이후 “ambiguous FROM” 오류가 발생했습니다. 엔티티가 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 “from” 목록에 두 번 나타나기 때문입니다. 이 수정은 SELECT 문이 렌더링될 때 최종적으로 일어나는 것과 동일한 방식으로, 독립된 엔티티를 이미 자신이 속해 있는 조인에 접어 넣어 이 모호성을 해결합니다.

  참고: [#4584](https://www.sqlalchemy.org/trac/ticket/4584)
- **[orm] [bug]**

  여러 기준에 대해 내부적으로 `and()`를 호출하지 않고, 하나의 기준 대신 일련의 기준으로 [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")에 넘기도록 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 메서드를 조정했습니다. 이로써 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by")는 목록이 비어 있는 경우를 포함하여 가변 개수의 절에 대한 처리를 [`Query.filter()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")에 맡길 수 있습니다. 이 경우 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에는 `.whereclause`가 없으므로, [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 같은 이후의 “no whereclause” 메서드가 일관되게 동작할 수 있습니다.

  참고: [#4606](https://www.sqlalchemy.org/trac/ticket/4606)

### postgresql

- **[postgresql] [bug]**

  연결 정보가 담긴 서비스 파일을 지정하기 위한 용도처럼 호스트명 없이 쿼리 문자열만 포함한 URL이 더 이상 psycopg2에 제대로 전파되지 않던, [#4562](https://www.sqlalchemy.org/trac/ticket/4562)로 인한 1.3.2 릴리스의 회귀를 수정했습니다. [#4562](https://www.sqlalchemy.org/trac/ticket/4562)의 변경은 psycopg2의 정확한 요구 사항에 더 맞도록 조정되었습니다. 그 요구 사항은 연결 매개변수가 하나라도 있으면 “dsn” 매개변수가 더 이상 필요하지 않다는 것이므로, 이 경우 쿼리 문자열 매개변수만 전달됩니다.

  참고: [#4601](https://www.sqlalchemy.org/trac/ticket/4601)

### mssql

- **[mssql] [bug]**

  SQL Server 방언에서, 최종적으로 SQL Server 버전의 문에 렌더링되지 않을 ORDER BY 표현식에 바인드 매개변수가 있으면 해당 매개변수가 여전히 실행 매개변수에 포함되어 DBAPI 수준 오류로 이어지던 문제를 수정했습니다. Matt Lewellyn님이 풀 리퀘스트를 제공했습니다.

  참고: [#4587](https://www.sqlalchemy.org/trac/ticket/4587)

### misc

- **[bug] [pool]**

  [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 “use_threadlocal” 플래그를 사용 중단한 결과로 생긴 동작 회귀를 수정했습니다. [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")이 더 이상 이 옵션을 사용하지 않게 되면서, 트랜잭션 컨텍스트에서 동일한 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 여러 번 사용해 연결하거나 암시적으로 실행할 때 “rollback on return” 로직이 수행되어 트랜잭션이 취소되었습니다. 이것은 엔진과 연결을 다루는 권장 방법은 아니지만, 그럼에도 혼란스러운 동작 변경입니다. [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")을 사용할 때는 같은 스레드에서 같은 엔진으로 다른 무엇을 하든 트랜잭션이 열린 상태로 유지되어야 하기 때문입니다. `use_threadlocal` 플래그는 여전히 사용 중단 상태이지만, 이제 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")은 동일한 로직의 자체 버전을 구현합니다.

  참고: [#4585](https://www.sqlalchemy.org/trac/ticket/4585)
- **[bug] [ext]**

  [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")에 `copy.copy()` 또는 `copy.deepcopy()`를 사용하면 리스트 내 항목이 중복되던 버그를 수정했습니다. Python의 pickle과 copy가 리스트에 대해 `__getstate__()`와 `__setstate__()`를 사용하는 방식이 일관되지 않기 때문입니다. 이를 해결하기 위해 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")에 `__reduce_ex__` 메서드를 추가해야 했습니다. `__getstate__()`에 기반한 기존 피클과의 하위 호환성을 유지하기 위해 `__setstate__()` 메서드도 그대로 남아 있습니다. 테스트 스위트는 이전 버전의 클래스로 만든 피클을 pickle 모듈이 여전히 역직렬화할 수 있음을 단언합니다.

  참고: [#4603](https://www.sqlalchemy.org/trac/ticket/4603)

## 1.3.2

릴리스: April 2, 2019

### orm

- **[orm] [bug] [ext]**

  연관 프록시와 함께 사용하는 `@property` 객체 등 일반 Python 디스크립터에 대한 인스턴스 수준 지원을 복원했습니다. 프록시되는 객체가 ORM 범위에 전혀 속하지 않으면 “ambiguous”로 분류되지만 직접 프록시됩니다. 클래스 수준 접근의 경우, 이제 기본 클래스 수준`__get__()`은 예외를 발생시키는 대신 `AmbiguousAssociationProxyInstance`를 직접 반환합니다. 이는 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 자체를 반환하던 이전 동작에 가능한 한 가장 가까운 방식입니다. 또한 현재 상태를 더 잘 설명하도록 이 객체들의 문자열화를 개선했습니다.

  참고: [#4573](https://www.sqlalchemy.org/trac/ticket/4573), [#4574](https://www.sqlalchemy.org/trac/ticket/4574)
- **[orm] [bug]**

  별칭이 지정된 대상이 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 내부에서 사용되는 서브쿼리의 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 대상으로 사용될 때 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 또는 다른 별칭 구문의 사용이 제대로 적응되지 않던 버그를 수정했습니다. 이를 위해서는 “correlate” 목록에 나타나는 selectable에 대해 일어나는 것과 비슷한 방식으로 “correlate except” 목록에 나타나는 selectable을 제대로 처리하도록 절 적응 메커니즘을 수정해야 했습니다. 이는 결국 오랫동안 지속된 상당히 근본적인 버그이지만 마주치기는 어렵습니다.

  참고: [#4537](https://www.sqlalchemy.org/trac/ticket/4537)
- **[orm] [bug]**

  [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하지 않고 관계 옵션을 AliasedClass에 연결하려고 할 때 발생해야 하는 새 오류 메시지 대신 `AttributeError`가 발생하던 회귀를 수정했습니다. 1.3에서는 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하지 않고 일반 매퍼 관계에서 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")로 옵션 경로를 만드는 것이 더 이상 유효하지 않습니다.

  참고: [#4566](https://www.sqlalchemy.org/trac/ticket/4566)

### sql

- **[sql] [bug] [documentation]**

  [TypeEngine 메서드 bind_expression, column_expression이 Variant, 타입별 타입에서 작동함](migration_13.md#change-3981) 덕분에 더 이상 방언별 타입을 직접 서브클래싱하는 레시피에 의존할 필요가 없으며, 이제 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 모든 경우를 처리할 수 있습니다. 또한 위의 변경으로 인해 기본 SQLAlchemy 타입의 직접적인 서브클래스가 예상대로 작동할 가능성이 약간 낮아졌으며, 이는 오해를 일으킬 수 있습니다. PostgreSQL “ArrayOfEnum” 예제 데이터 타입을 포함한 이러한 예제에서 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하도록 문서를 업데이트했으며, “타입을 직접 서브클래싱”하는 것에 대한 직접 지원은 제거되었습니다.

  참고: [#4580](https://www.sqlalchemy.org/trac/ticket/4580)

### postgresql

- **[postgresql] [feature]**

  psycopg2 방언에 매개변수 없는 연결 URL 지원을 추가했습니다. 즉, 추가 인수 없이 `"postgresql+psycopg2://"`로 URL을 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하여 libpq에 빈 DSN을 전달하도록 나타낼 수 있으며, 이는 사용자 이름, 비밀번호, 데이터베이스를 지정하지 않고 “localhost”에 연결함을 나타냅니다. Julian Mehnle님이 풀 리퀘스트를 제공했습니다.

  참고: [#4562](https://www.sqlalchemy.org/trac/ticket/4562)
- **[postgresql] [bug]**

  조인이나 기타 조합된 selectable이 전달되면 그로부터 개별 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 걸러 내도록 [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update") 매개변수를 수정했습니다. 이로써 ORM에서 조인 테이블 상속을 사용할 때 일반적으로 발생하는 것처럼 이 매개변수에 join() 객체를 전달할 수 있습니다. Raymond Lu님이 풀 리퀘스트를 제공했습니다.

  참고: [#4550](https://www.sqlalchemy.org/trac/ticket/4550)

## 1.3.1

릴리스: March 9, 2019

### orm

- **[orm] [bug] [ext]**

  synonym에 연결된 연관 프록시가 인스턴스 수준과 클래스 수준 모두에서 더 이상 작동하지 않던 회귀를 수정했습니다.

  참고: [#4522](https://www.sqlalchemy.org/trac/ticket/4522)

### mssql

- **[mssql] [bug]**

  격리 수준을 SNAPSHOT으로 변경한 후 commit()을 내보냅니다. pyodbc와 pymssql 모두 암시적 트랜잭션을 열어, 이후의 SQL이 현재 트랜잭션에서 내보내지는 것을 막기 때문입니다.

  This change is also **backported** to: 1.2.19

  참고: [#4536](https://www.sqlalchemy.org/trac/ticket/4536)
- **[mssql] [bug]**

  [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입에서 개방형 `**kw`를 제거하면서 “scale” 인수가 전달되어 이 타입의 리플렉션이 실패하던, [#4393](https://www.sqlalchemy.org/trac/ticket/4393)으로 인한 SQL Server 리플렉션의 회귀를 수정했습니다.

  참고: [#4525](https://www.sqlalchemy.org/trac/ticket/4525)

## 1.3.0

릴리스: March 4, 2019

### orm

- **[orm] [feature]**

  [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드는 이제 로드할 기본 키 값을 나타내는 수단으로 어트리뷰트 키와 값의 딕셔너리를 받을 수 있습니다. 이는 복합 기본 키에 특히 유용합니다. Sanjana S.님이 풀 리퀘스트를 제공했습니다.

  참고: [#4316](https://www.sqlalchemy.org/trac/ticket/4316)
- **[orm] [feature]**

  이제 [플러시에 SQL 삽입/업데이트 표현식 포함하기](../orm/persistence_techniques.md#flush-embedded-sql-expressions)에 설명된 일반 어트리뷰트와 동일한 방식으로 ORM 플러시를 위해 기본 키 어트리뷰트에 SQL 표현식을 할당할 수 있습니다. 이 표현식은 평가된 다음 RETURNING을 사용하여 ORM에 반환되며, pysqlite의 경우에는 cursor.lastrowid 어트리뷰트를 사용하여 작동합니다. RETURNING을 지원하는 데이터베이스(예: Postgresql, Oracle, SQL Server) 또는 pysqlite가 필요합니다.

  참고: [#3133](https://www.sqlalchemy.org/trac/ticket/3133)

### engine

- **[engine] [feature]**

  [`StatementError`](../core/exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")를 문자열로 변환할 때의 형식을 개정했습니다. 각 오류 세부 정보는 한 줄에 띄어쓰기로 나열되는 대신 여러 줄로 나뉩니다. 또한 SQL 표현은 이제 `repr()`을 사용하는 대신 SQL 문을 문자열로 변환하므로 줄바꿈이 그대로 렌더링됩니다. Nate Clark님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [StatementError 형식 변경(줄바꿈 및 %s)](migration_13.md#change-4500)

  참고: [#4500](https://www.sqlalchemy.org/trac/ticket/4500)

### sql

- **[sql] [bug]**

  [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 클래스와 관련 서브클래스 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE"), [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 및 [`TableSample`](../core/selectable.md#sqlalchemy.sql.expression.TableSample "sqlalchemy.sql.expression.TableSample")은 사용자가 객체를 직접 생성할 수 없도록 다시 작성되었습니다. 이 구문들은 새 객체를 인스턴스화할 때 독립된 생성 함수나 selectable에 바인딩된 메서드를 사용할 것을 요구합니다.

  참고: [#4509](https://www.sqlalchemy.org/trac/ticket/4509)

### schema

- **[schema] [feature]**

  새 매개변수 [`Table.resolve_fks`](../core/metadata.md#sqlalchemy.schema.Table.params.resolve_fks "sqlalchemy.schema.Table")와 [`MetaData.reflect.resolve_fks`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect.params.resolve_fks "sqlalchemy.schema.MetaData.reflect")를 추가했습니다. False로 설정하면 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에서 만나는 관련 테이블의 자동 리플렉션을 비활성화하여, 생략된 테이블에 대한 SQL 오버헤드를 줄일 수 있을 뿐만 아니라 데이터베이스별 이유로 리플렉션할 수 없는 테이블을 피할 수 있습니다. 동일한 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 존재하는 두 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 두 테이블의 리플렉션이 따로 이루어졌더라도 여전히 서로를 참조할 수 있습니다.

  참고: [#4517](https://www.sqlalchemy.org/trac/ticket/4517)

## 1.3.0b3

릴리스: February 8, 2019

### orm

- **[orm] [bug]**

  로더 옵션, 특히 와일드카드 연산 및 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")와 함께 사용할 때의 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 동작을 개선했습니다. 엔티티의 열 수준 옵션이 올바르게 적용되도록 다형성 객체를 더 정확하게 대상으로 지정합니다. 이 문제는 [#4468](https://www.sqlalchemy.org/trac/ticket/4468)에서 수정된 것과 같은 종류의 문제가 이어진 것입니다.

  참고: [#4469](https://www.sqlalchemy.org/trac/ticket/4469)

### orm declarative

- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase"), [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 또는 `AutoMap`에 기반한 매핑이 사용할 준비가 되기 전에 사용될 때 호출되는 몇 가지 도우미 예외를 추가했습니다. 이 예외들은 정보가 부족한 다른 실패 양상으로 넘어가는 대신 클래스에 대한 설명 정보를 담고 있습니다.

  참고: [#4470](https://www.sqlalchemy.org/trac/ticket/4470)

### sql

- **[sql] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 구성 요소로 직접 전달된 문자열이 자동으로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문으로 강제 변환되는 동작을 완전히 제거했습니다. 지금까지 내보내던 경고는 이제 ArgumentError이며, order_by() / group_by()의 경우 CompileError입니다. 이 동작은 버전 1.0부터 경고를 내보냈지만, 그 존재는 이 동작이 오용될 가능성에 대한 우려를 계속 낳고 있습니다.

  이 커밋으로 해결되는 order_by() / group_by()에 대해 공개 CVE가 게시되었습니다: CVE-2019-7164 CVE-2019-7548

  더 보기

  [문자열 SQL 조각을 text()로 강제 변환하는 동작이 완전히 제거됨](migration_13.md#change-4481)

  참고: [#4481](https://www.sqlalchemy.org/trac/ticket/4481)
- **[sql] [bug]**

  [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 이름에 공백이나 문장 부호 같은 허용되지 않는 문자가 포함되어 있으면 컴파일 시점에 인용이 적용됩니다. 이 이름들은 반드시 그런 것은 아니지만 보통 [`sqlalchemy.sql.expression.func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 구문에서 생성됩니다. 그러나 이름은 이전처럼 대소문자를 구분하지 않는 것으로 취급됩니다. 즉, 이름에 대문자나 대소문자가 섞인 문자가 포함되어 있다는 것만으로는 인용이 적용되지 않습니다. 대소문자를 구분하지 않는 특성은 현재 하위 호환성을 위해 유지됩니다.

  참고: [#4467](https://www.sqlalchemy.org/trac/ticket/4467)
- **[sql] [bug]**

  일련의 SQL 키워드만 예상되는 부분에 대해, [`ForeignKeyConstraint.on_delete`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.on_delete "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKeyConstraint.on_update`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.on_update "sqlalchemy.schema.ForeignKeyConstraint"), [`ExcludeConstraint.using`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint.params.using "sqlalchemy.dialects.postgresql.ExcludeConstraint"), [`ForeignKeyConstraint.initially`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.initially "sqlalchemy.schema.ForeignKeyConstraint")를 포함하여 일반 문자열로 받는 주요 DDL 구에 “SQL 구 유효성 검사”를 추가했습니다. 해당 구를 인용해야 함을 시사하는 공백이 아닌 문자가 있으면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시킵니다. 이 변경은 [#4481](https://www.sqlalchemy.org/trac/ticket/4481)의 일부로 커밋된 일련의 변경과 관련이 있습니다.

  참고: [#4481](https://www.sqlalchemy.org/trac/ticket/4481)

### postgresql

- **[postgresql] [bug]**

  인덱스 타입에 대문자 이름(예: GIST, BTREE 등)을 사용하거나 EXCLUDE 제약 조건을 사용하면 이를 그대로 렌더링하지 않고 인용해야 할 식별자로 취급하던 문제를 수정했습니다. 새 동작은 이러한 타입을 소문자로 변환하고 유효한 SQL 문자만 포함하도록 보장합니다.

  참고: [#4473](https://www.sqlalchemy.org/trac/ticket/4473)

### tests

- **[tests] [change]**

  테스트 시스템에서 Nose 지원을 제거했습니다. Nose는 몇 년간 유지 관리되지 않았으며 Python 3에서 경고를 생성하고 있습니다. 테스트 스위트는 현재 Pytest로 표준화되어 있습니다. Parth Shandilya님이 풀 리퀘스트를 제공했습니다.

  참고: [#4460](https://www.sqlalchemy.org/trac/ticket/4460)

### misc

- **[bug] [ext]**

  집합이나 딕셔너리와 함께 연관 프록시를 사용할 때 더 포괄적인 할당 연산(예: “bulk replace”)을 구현했습니다. 이전 프록시 객체를 대체하기 위해 중복된 프록시 객체가 생성되어 과도한 이벤트와 SQL로 이어지고, 고유 제약 조건이 있는 경우 플러시가 실패하던 문제를 수정합니다.

  더 보기

  [AssociationProxy에서 집합과 딕셔너리의 대량 교체 구현](migration_13.md#change-2642)

  참고: [#2642](https://www.sqlalchemy.org/trac/ticket/2642)

## 1.3.0b2

릴리스: January 25, 2019

### general

- **[general] [change]**

  라이브러리 전반에 걸친 큰 변경으로, 사용 중단되었거나 레거시로 표시된 모든 객체, 매개변수, 동작이 이제 호출될 때 `DeprecationWarning` 경고를 내보냅니다. Python 3 인터프리터는 이제 기본적으로 사용 중단 경고를 표시하고, tox와 pytest 같은 도구에 기반한 현대적인 테스트 스위트도 사용 중단 경고를 표시하는 경향이 있으므로, 이 변경으로 어떤 API 기능이 폐기되었는지 더 쉽게 알아볼 수 있을 것입니다. 이 변경의 주된 근거는 오래전에 사용 중단되었지만 여전히 실제로 사용되고 있는 기능들을 가까운 미래에 마침내 제거할 수 있도록 하는 것입니다. 가장 큰 예는 `SessionExtension` 및 `MapperExtension` 클래스와 몇 가지 다른 이벤트 이전 시대의 확장 훅으로, 버전 0.7부터 사용 중단되었지만 여전히 라이브러리에 남아 있습니다. 또 다른 근거는 threadlocal 엔진 전략, convert_unicode 플래그, 비기본 매퍼를 포함하여 오래된 몇 가지 주요 동작도 사용 중단될 예정이라는 점입니다.

  더 보기

  [사용 중단된 모든 요소에 대해 사용 중단 경고를 내보냄, 새로운 사용 중단 추가](migration_13.md#change-4393-general)

  참고: [#4393](https://www.sqlalchemy.org/trac/ticket/4393)

### orm

- **[orm] [feature]**

  이제 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 구문을 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 대상으로 사용할 수 있는 새 기능을 구현했습니다. [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")는 구성하기가 훨씬 쉽고, 매핑된 클래스의 모든 관계를 자동으로 상속하며, 로더 옵션이 정상적으로 작동하는 능력도 보존하므로, “비기본 매퍼(non primary mapper)”라는 개념은 더 이상 필요하지 않게 됩니다.

  더 보기

  [AliasedClass에 대한 관계가 비기본 매퍼의 필요성을 대체함](migration_13.md#change-4423)

  참고: [#4423](https://www.sqlalchemy.org/trac/ticket/4423)
- **[orm] [feature]**

  새로운 [`MapperEvents.before_mapper_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 이벤트를 추가했습니다. 이 이벤트는 각 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")를 구성 단계 직전에 받는 매퍼별 이벤트로, 다른 “configure” 단계 매퍼 이벤트를 보완합니다. 또한 새 반환값 `interfaces.EXT_SKIP`을 사용하여 특정 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체의 구성을 막거나 지연시키는 데 사용할 수 있습니다. 예제는 문서 링크를 참고하세요.

  더 보기

  [`MapperEvents.before_mapper_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured")

  참고: [#4397](https://www.sqlalchemy.org/trac/ticket/4397)
- **[orm] [change]**

  `Session.close_all()` 메서드의 작업을 이어받는 새 함수 [`close_all_sessions()`](../orm/session_api.md#sqlalchemy.orm.close_all_sessions "sqlalchemy.orm.close_all_sessions")를 추가했습니다. 이 메서드는 클래스 메서드로서 혼란스러우므로 이제 사용 중단되었습니다. Augustin Trancart님이 풀 리퀘스트를 제공했습니다.

  참고: [#4412](https://www.sqlalchemy.org/trac/ticket/4412)
- **[orm] [bug]**

  하나의 문에서 두 객체를 맞바꿀 때의 부수 효과로 발생하는 것처럼, 중복된 컬렉션 멤버 중 하나가 제거될 때 backref가 그 멤버와 부모 객체 사이의 연관을 삭제하던 오래된 문제를 수정했습니다.

  더 보기

  [다대일 backref가 제거 연산 중에 컬렉션 중복을 확인함](migration_13.md#change-1103)

  참고: [#1103](https://www.sqlalchemy.org/trac/ticket/1103)
- **[orm] [bug]**

  와일드카드를 사용하여 서브클래스에 대해 만든 로더 옵션이 슈퍼클래스의 어트리뷰트에도 와일드카드를 적용하도록 자신을 확장하는, [#3287](https://www.sqlalchemy.org/trac/ticket/3287)의 일부로 처음 이루어진 수정을 “바인딩된” 로더 옵션에도 확장했습니다. 예를 들면 `Load(SomeSubClass).load_only('foo')` 같은 표현식입니다. `SomeSubClass`의 부모 클래스에 속하는 열도 바인딩되지 않은 옵션 `load_only('foo')`를 사용했을 때와 같은 방식으로 제외됩니다.

  참고: [#4373](https://www.sqlalchemy.org/trac/ticket/4373)
- **[orm] [bug]**

  로더 옵션 순회 영역에서 ORM이 내보내는 오류 메시지를 개선했습니다. 여기에는 일치하지 않는 로더 전략을 조기에 감지하고, 이러한 전략이 일치하지 않는 이유를 더 명확하게 설명하는 것이 포함됩니다.

  참고: [#4433](https://www.sqlalchemy.org/trac/ticket/4433)
- **[orm] [bug]**

  이제 `collection.remove()` 메서드의 경우 항목이 제거되기 전에 컬렉션의 “remove” 이벤트가 호출됩니다. 이는 대부분의 다른 컬렉션 항목 제거 형태(`__delitem__`, `__setitem__`에 의한 교체 등)의 동작과 일치합니다. `pop()` 메서드의 경우 remove 이벤트는 여전히 연산 이후에 발생합니다.
- **[orm] [bug] [engine]**

  [`Query.get_execution_options()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get_execution_options "sqlalchemy.orm.Query.get_execution_options"), [`Connection.get_execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.get_execution_options "sqlalchemy.engine.Connection.get_execution_options"), [`Engine.get_execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.get_execution_options "sqlalchemy.engine.Engine.get_execution_options"), [`Executable.get_execution_options()`](../core/selectable.md#sqlalchemy.sql.expression.Executable.get_execution_options "sqlalchemy.sql.expression.Executable.get_execution_options")를 통해 Core와 ORM에 실행 옵션 접근자를 추가했습니다. Daniel Lister님이 PR을 제공했습니다.

  참고: [#4464](https://www.sqlalchemy.org/trac/ticket/4464)
- **[orm] [bug]**

  `dictlike-polymorphic` 예제에 나온 것처럼 하이브리드 어트리뷰트와 함께 사용하는 사용자 정의 [`PropComparator`](../orm/internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator") 객체가 연관 프록시 내에서 작동하지 않던, [#3423](https://www.sqlalchemy.org/trac/ticket/3423)으로 인한 연관 프록시의 문제를 수정했습니다. [#3423](https://www.sqlalchemy.org/trac/ticket/3423)에서 추가된 엄격함을 완화하고, 사용자 정의 하이브리드에 연결되는 연관 프록시를 수용하는 추가 로직을 더했습니다.

  참고: [#4446](https://www.sqlalchemy.org/trac/ticket/4446)
- **[orm] [bug]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 어트리뷰트에 대해 `.get_history()` 메서드를 구현했으며, 이에 따라 [`AttributeState.history`](../orm/internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history")도 사용할 수 있습니다. 이전에는 synonym을 통해 어트리뷰트 이력에 접근하려고 하면 `AttributeError`가 발생했습니다.

  참고: [#3777](https://www.sqlalchemy.org/trac/ticket/3777)

### orm declarative

- **[bug] [orm declarative]**

  [`ColumnProperty`](../orm/internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")에 `__clause_element__()` 메서드를 추가했습니다. 이로써 완전히 선언되지 않은 열이나 지연된 어트리뷰트를 declarative 매핑 클래스의 클래스 선언 안에서 제약 조건이나 기타 열 중심 시나리오에 사용할 때 조금 더 편리해질 수 있습니다. 하지만 개방형 표현식에서는 여전히 작동할 수 없으므로, `TypeError`가 발생하면 [`ColumnProperty.expression`](../orm/internals.md#sqlalchemy.orm.ColumnProperty.expression "sqlalchemy.orm.ColumnProperty.expression") 어트리뷰트를 호출하는 것이 좋습니다.

  참고: [#4372](https://www.sqlalchemy.org/trac/ticket/4372)

### engine

- **[engine] [feature]**

  [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 객체에 구성된 타임아웃을 반환하는 공개 접근자 `QueuePool.timeout()`을 추가했습니다. Irina Delamare님이 풀 리퀘스트를 제공했습니다.

  참고: [#3689](https://www.sqlalchemy.org/trac/ticket/3689)
- **[engine] [change]**

  대략 버전 0.2부터 SQLAlchemy의 레거시 기능이었던 “threadlocal” 엔진 전략이 이제 사용 중단되었습니다. 대부분의 현대적 사용 사례에서 아무 효과가 없는 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 [`Pool.threadlocal`](../core/pooling.md#sqlalchemy.pool.Pool.params.threadlocal "sqlalchemy.pool.Pool") 매개변수도 함께 사용 중단되었습니다.

  더 보기

  [“threadlocal” 엔진 전략 사용 중단](migration_13.md#change-4393-threadlocal)

  참고: [#4393](https://www.sqlalchemy.org/trac/ticket/4393)

### sql

- **[sql] [feature]**

  `CURRENT_TIMESTAMP` 같은 일반적인 SQL 함수의 기반인 [`AnsiFunction`](../core/functions.md#sqlalchemy.sql.functions.AnsiFunction "sqlalchemy.sql.functions.AnsiFunction") 클래스가 일반적인 임시(ad-hoc) 함수처럼 위치 인수를 받도록 수정했습니다. 이는 특정 백엔드에서 이러한 함수 중 다수가 “fractional seconds” 정밀도 같은 인수를 받는 경우에 맞추기 위한 것입니다. 함수가 인수와 함께 생성되면 괄호와 인수를 렌더링합니다. 인수가 없으면 컴파일러는 괄호가 없는 형태를 생성합니다.

  참고: [#4386](https://www.sqlalchemy.org/trac/ticket/4386)
- **[sql] [change]**

  [`create_engine.convert_unicode`](../core/engines.md#sqlalchemy.create_engine.params.convert_unicode "sqlalchemy.create_engine") 및 [`String.convert_unicode`](../core/type_basics.md#sqlalchemy.types.String.params.convert_unicode "sqlalchemy.types.String") 매개변수가 사용 중단되었습니다. 이 매개변수들은 대부분의 Python DBAPI가 Python 유니코드 객체를 거의 또는 전혀 지원하지 않던 시절에 만들어졌으며, 당시 SQLAlchemy는 시스템 전반에서 데이터와 SQL 문자열을 유니코드와 바이트 문자열 사이에서 성능 좋게 변환하는 매우 복잡한 작업을 떠맡아야 했습니다. Python 3 덕분에 DBAPI들은 유니코드를 인식하는 API에 적응할 수밖에 없었고, 오늘날 SQLAlchemy가 지원하는 모든 DBAPI는 Python 2에서를 포함하여 유니코드를 네이티브로 지원합니다. 따라서 오랫동안 존재해 온 매우 복잡한 이 기능을 마침내 (대부분) 제거할 수 있게 되었습니다. 물론 SQLAlchemy가 유니코드를 처리해야 하는 몇 가지 Python 2 예외 상황이 여전히 있지만, 이들은 자동으로 처리됩니다. 현대적 사용에서는 최종 사용자가 이 플래그를 다룰 필요가 없어야 합니다.

  더 보기

  [convert_unicode 매개변수 사용 중단](migration_13.md#change-4393-convertunicode)

  참고: [#4393](https://www.sqlalchemy.org/trac/ticket/4393)

### mssql

- **[mssql] [bug]**

  이제 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 및 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText") 데이터 타입의 `literal_processor`는, SQL 표현식에 렌더링되는 유니코드 문자열 값에 대해 SQL Server가 요구하는 대로 리터럴 문자열 표현식 앞에 `N` 문자를 렌더링합니다.

  참고: [#4442](https://www.sqlalchemy.org/trac/ticket/4442)

### misc

- **[bug] [ext]**

  다형성 서브클래스에만 존재하는 어트리뷰트에 접근하는 연관 프록시 객체가, 접근되는 실제 인스턴스가 그 서브클래스의 인스턴스임에도 `AttributeError`를 발생시키던, [#3423](https://www.sqlalchemy.org/trac/ticket/3423)으로 인한 1.3.0b1의 회귀를 수정했습니다.

  참고: [#4401](https://www.sqlalchemy.org/trac/ticket/4401)

## 1.3.0b1

릴리스: November 16, 2018

### orm

- **[orm] [feature]**

  새 기능 [`Query.only_return_tuples()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.only_return_tuples "sqlalchemy.orm.Query.only_return_tuples")를 추가했습니다. 쿼리가 단일 엔티티를 대상으로 하더라도 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 무조건 키가 있는 튜플 객체를 반환하게 합니다. Eric Atkin님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.2.5
- **[orm] [feature]**

  [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects") 메서드에 새 플래그 [`Session.bulk_save_objects.preserve_order`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects.params.preserve_order "sqlalchemy.orm.Session.bulk_save_objects")를 추가했습니다. 기본값은 True입니다. False로 설정하면 주어진 매핑이 각 객체 타입별로 삽입과 업데이트로 그룹화되어, 공통된 작업을 함께 배치로 처리할 기회가 더 많아집니다. Alessandro Cucci님이 풀 리퀘스트를 제공했습니다.
- **[orm] [feature]**

  이제 “selectin” 로더 전략은 단순한 일대다 로드의 경우 JOIN을 생략하고, 부모 테이블의 기본 키와 맞추기 위해 관련 테이블의 외래 키 열에 의존하여 관련 테이블에서만 로드합니다. 이 최적화는 [`relationship.omit_join`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.omit_join "sqlalchemy.orm.relationship") 플래그를 False로 설정하여 비활성화할 수 있습니다. 이 작업에 노력해 주신 Jayson Reis님께 깊이 감사드립니다.

  더 보기

  [selectin 로딩이 단순한 일대다에 더 이상 JOIN을 사용하지 않음](migration_13.md#change-4340)

  참고: [#4340](https://www.sqlalchemy.org/trac/ticket/4340)
- **[orm] [feature]**

  매핑된 객체에 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 호출하여 얻는 객체인 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 클래스에 `.info` 딕셔너리를 추가했습니다.

  더 보기

  [InstanceState에 info 딕셔너리 추가](migration_13.md#change-4257)

  참고: [#4257](https://www.sqlalchemy.org/trac/ticket/4257)
- **[orm] [bug]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 및 `Query.select_entity_from()`과 함께 [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구문을 사용하면 조인의 오른쪽에 절 적응이 적용되지 않던 버그를 수정했습니다. “lateral”은 조인의 오른쪽을 상관시킬 수 있는 사용 사례를 도입합니다. 이전에는 이 절의 적응이 고려되지 않았습니다. 1.2에서만은 [#4304](https://www.sqlalchemy.org/trac/ticket/4304) 때문에 [`Query.subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery")로 도입된 selectable이 여전히 적응되지 않는다는 점에 유의하세요. “lateral” 조인의 오른쪽이 되려면 selectable이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수로 생성되어야 합니다.

  This change is also **backported** to: 1.2.12

  참고: [#4334](https://www.sqlalchemy.org/trac/ticket/4334)
- **[orm] [bug]**

  passive_deletes=”all”과 관련하여, 객체가 부모 컬렉션에서 제거된 후에도 객체의 외래 키 어트리뷰트 값이 유지되도록 문제를 수정했습니다. 이전에는 passive_deletes가 이를 수정하지 않아야 함을 나타내더라도 작업 단위가 이를 NULL로 설정했습니다.

  더 보기

  [passive_deletes=’all’이 컬렉션에서 제거된 객체의 FK를 변경하지 않고 그대로 둠](migration_13.md#change-3844)

  참고: [#3844](https://www.sqlalchemy.org/trac/ticket/3844)
- **[orm] [bug]**

  관계에 바인딩된 다대일 객체 표현식의 동작을 개선하여, 어트리뷰트가 만료되었더라도 객체가 부모 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 분리되는 상황에서 관련 객체의 열 값을 안정적으로 가져올 수 있도록 했습니다. [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 새 기능을 사용하여 특정 열 어트리뷰트가 만료되기 전에 마지막으로 알려진 값을 메모이제이션하므로, 객체가 분리되고 동시에 만료되어도 표현식을 계속 평가할 수 있습니다. 필요에 따라 더 구체적인 메시지를 생성하도록 현대적인 어트리뷰트 상태 기능을 사용하여 오류 조건도 개선했습니다.

  더 보기

  [다대일 쿼리 표현식의 동작 개선](migration_13.md#change-4359)

  참고: [#4359](https://www.sqlalchemy.org/trac/ticket/4359)
- **[orm] [bug] [mysql] [postgresql]**

  이제 ORM은 일부 경우에 조인 즉시 로딩과 함께 렌더링되는 서브쿼리 안에 “FOR UPDATE” 절을 이중으로 넣습니다. MySQL이 서브쿼리의 행을 잠그지 않는 것이 관찰되었기 때문입니다. 즉, 쿼리는 두 개의 FOR UPDATE 절과 함께 렌더링됩니다. Oracle 같은 일부 백엔드에서는 서브쿼리의 FOR UPDATE 절이 불필요하므로 조용히 무시된다는 점에 유의하세요. 또한 주로 PostgreSQL에서 사용되는 “OF” 절의 경우, 이를 사용하면 FOR UPDATE가 내부 서브쿼리에만 렌더링되어 selectable이 SELECT 문 안의 테이블을 대상으로 할 수 있습니다.

  더 보기

  [FOR UPDATE 절이 조인 즉시 로드 서브쿼리의 바깥뿐만 아니라 안에서도 렌더링됨](migration_13.md#change-4246)

  참고: [#4246](https://www.sqlalchemy.org/trac/ticket/4246)
- **[orm] [bug]**

  조인을 구성하는 개별 구성 요소를 더 명확히 하기 위해 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 리팩터링했습니다. 이 리팩터링은 FROM 목록에 요소가 둘 이상 있거나 쿼리가 여러 엔티티를 대상으로 할 때 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 조인의 가장 적절한 “왼쪽”을 결정하는 기능을 추가합니다. 둘 이상의 FROM/엔티티가 일치하면 모호성을 해결하기 위해 ON 절을 지정하도록 요청하는 오류가 발생합니다. 이는 특히 [#4363](https://www.sqlalchemy.org/trac/ticket/4363)에서 본 회귀를 대상으로 하지만 일반적으로도 유용합니다. 이제 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 내부의 코드 경로를 따라가기가 더 쉬워졌고, 오류 상황은 연산의 더 이른 시점에 더 구체적으로 결정됩니다.

  더 보기

  [Query.join()이 “왼쪽”을 결정할 때의 모호성을 더 명시적으로 처리함](migration_13.md#change-4365)

  참고: [#4365](https://www.sqlalchemy.org/trac/ticket/4365)
- **[orm] [bug]**

  [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists"), [`Query.as_scalar()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.as_scalar "sqlalchemy.orm.Query.as_scalar") 및 [`Query.statement`](../orm/queryguide/query.md#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement")에서 파생된 다른 것들이 생성하는 스칼라 서브쿼리를, 쿼리가 union이나 from_self() 등으로 변환될 때처럼 엔티티 적응이 필요한 새 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 사용하면 올바르게 적응되지 않던 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 오래된 문제를 수정했습니다. 이 변경은 [`Query.statement`](../orm/queryguide/query.md#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement") 접근자가 생성하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체에서 “no adaptation” 어노테이션을 제거합니다.

  참고: [#4304](https://www.sqlalchemy.org/trac/ticket/4304)
- **[orm] [bug]**

  Python 3에서 ORM 플러시 중에 기본 키 값을 Python에서 정렬할 수 없으면(예: `__lt__()` 메서드가 없는 `Enum`) 유익한 정보를 담은 예외를 다시 발생시킵니다. 일반적으로 Python 3는 이 경우 `TypeError`를 발생시킵니다. 플러시 과정은 Python에서 영속 객체를 기본 키로 정렬하므로 값이 정렬 가능해야 합니다.

  참고: [#4232](https://www.sqlalchemy.org/trac/ticket/4232)
- **[orm] [bug]**

  `MappedCollection` 클래스가 사용하던 컬렉션 변환기를 제거했습니다. 이 변환기는 들어오는 딕셔너리 키가 해당 객체의 키와 일치하는지 단언하는 데에만, 그것도 대량 설정 연산 중에만 사용되었습니다. 이 변환기는 들어오는 값을 추가로 변환하려는 사용자 정의 유효성 검사기나 [`AttributeEvents.bulk_replace()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace") 리스너를 방해할 수 있습니다. 들어오는 키가 값과 일치하지 않을 때 이 변환기가 발생시키던 `TypeError`는 제거되었습니다. 대량 할당 중에 들어오는 값은 딕셔너리에 명시적으로 존재하는 키가 아니라 값에서 생성된 키를 사용합니다.

  전반적으로 @converter는 [#3896](https://www.sqlalchemy.org/trac/ticket/3896)의 일부로 추가된 [`AttributeEvents.bulk_replace()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace") 이벤트 핸들러로 대체됩니다.

  참고: [#3604](https://www.sqlalchemy.org/trac/ticket/3604)
- **[orm] [bug]**

  다대일의 “이전” 값을 가져올 때 일어나는 지연 로드에, `lazy="raise"` 또는 분리된 세션 오류로 인해 발생할 예외를 건너뛰는 새 동작을 추가했습니다.

  더 보기

  [다대일 교체 시 “이전” 객체에 대해 “raiseload” 또는 분리 상태로 인한 예외를 발생시키지 않음](migration_13.md#change-4353)

  참고: [#4353](https://www.sqlalchemy.org/trac/ticket/4353)
- **[orm] [bug]**

  다대일 관계의 `__delete__` 메서드가 예를 들어 `del a.b` 같은 연산에서 작동하지 않던 것은 ORM의 오래된 누락 사항이었습니다. 이제 이 메서드가 구현되었으며, 어트리뷰트를 `None`으로 설정하는 것과 동일합니다.

  더 보기

  [ORM 어트리뷰트에 대해 “del” 구현](migration_13.md#change-4354)

  참고: [#4354](https://www.sqlalchemy.org/trac/ticket/4354)

### orm declarative

- **[orm] [declarative] [bug]**

  매퍼 어트리뷰트 컬렉션이 이미 호출되고 메모이제이션된 후에 추가 어트리뷰트가 추가되거나 제거될 때, declarative가 어떤 어트리뷰트가 존재하는지에 관한 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 상태를 업데이트하지 않던 버그를 수정했습니다. 또한 완전히 매핑된 어트리뷰트(예: 열, 관계 등)가 현재 매핑된 클래스에서 삭제되면 이제 `NotImplementedError`가 발생합니다. 해당 어트리뷰트가 제거되면 매퍼가 올바르게 작동하지 않기 때문입니다.

  참고: [#4133](https://www.sqlalchemy.org/trac/ticket/4133)

### engine

- **[engine] [feature]**

  [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")에 새로운 “lifo” 모드를 추가했습니다. 일반적으로 [`create_engine.pool_use_lifo`](../core/engines.md#sqlalchemy.create_engine.params.pool_use_lifo "sqlalchemy.create_engine") 플래그를 True로 설정하여 활성화합니다. “lifo” 모드는 방금 체크인된 연결이 다시 가장 먼저 체크아웃됨을 의미하며, 풀이 부분적으로만 사용되는 기간 동안 서버 측에서 초과 연결을 정리할 수 있게 합니다. Taem Park님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [QueuePool의 새로운 후입선출 전략](migration_13.md#change-pr467)

### sql

- **[sql] [feature]**

  [`SQLCompiler.order_by_clause()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.order_by_clause "sqlalchemy.sql.compiler.SQLCompiler.order_by_clause") 및 `SQLCompiler.limit_clause()` 메서드와 비슷한 [`SQLCompiler.group_by_clause()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.group_by_clause "sqlalchemy.sql.compiler.SQLCompiler.group_by_clause") 메서드를 노출하도록 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")를 리팩터링했습니다. 방언은 이 메서드를 재정의하여 GROUP BY가 렌더링되는 방식을 사용자 정의할 수 있습니다. Samuel Chou님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.2.13
- **[sql] [feature]**

  ”문자열 SQL” 시스템에 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 추가했습니다. “sequence nextvalue” 표현식을 포함하는 문을 방언 없이 문자열로 변환할 때 컴파일 오류를 발생시키는 대신 의미 있는 문자열 표현식(`"<next sequence value: my_sequence>"`)을 렌더링합니다.

  참고: [#4144](https://www.sqlalchemy.org/trac/ticket/4144)
- **[sql] [feature]**

  특정 제약 조건이 참조하는 모든 열의 이름 / 키 / 레이블을 순서대로 렌더링하는 새 명명 규칙 토큰 `column_0N_name`, `column_0_N_name` 등을 추가했습니다. 이러한 명명 규칙의 길이를 수용하기 위해, SQL 컴파일러의 자동 잘라내기 기능이 이제 제약 조건 이름에도 적용됩니다. 이 기능은 대상 백엔드의 문자 수 제한을 넘지 않고 적용될, 결정론적으로 생성된 짧은 제약 조건 이름을 만듭니다.

  이 변경은 다른 두 가지 문제도 고칩니다. 하나는 `column_0_key` 토큰이 문서화되어 있었음에도 사용할 수 없던 문제이고, 다른 하나는 `referred_column_0_name` 토큰이 열의 두 값이 서로 다를 때 의도치 않게 `.name`이 아닌 `.key`를 렌더링하던 문제입니다.

  더 보기

  [새로운 다중 열 명명 규칙 토큰, 긴 이름 잘라내기](migration_13.md#change-3989)

  참고: [#3989](https://www.sqlalchemy.org/trac/ticket/3989)
- **[sql] [feature]**

  ”expanding IN” 바인드 매개변수 기능에 새 로직을 추가했습니다. 주어진 리스트가 비어 있으면 각 백엔드에 맞는 특수한 “빈 집합” 표현식이 생성되므로, 빈 IN 표현식을 포함하여 IN 표현식을 완전히 동적으로 사용할 수 있습니다.

  더 보기

  [이제 expanding IN 기능이 빈 리스트를 지원함](migration_13.md#change-4271)

  참고: [#4271](https://www.sqlalchemy.org/trac/ticket/4271)
- **[sql] [feature]**

  이제 Core 열 컬렉션(예: `.c`), `mapper.attrs` 등의 SQLAlchemy “properties” 객체에 대해 Python 내장 함수 `dir()`이 지원됩니다. iPython 자동 완성도 작동하게 합니다. Uwe Korn님이 풀 리퀘스트를 제공했습니다.
- **[sql] [feature]**

  SQL 함수가 ORM 내에서 작동할 수 있는 이항 비교 연산 역할을 하게 해 주는 새 기능 [`FunctionElement.as_comparison()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.as_comparison "sqlalchemy.sql.functions.FunctionElement.as_comparison")을 추가했습니다.

  더 보기

  [SQL 함수에 대한 이항 비교 해석](migration_13.md#change-3831)

  참고: [#3831](https://www.sqlalchemy.org/trac/ticket/3831)
- **[sql] [bug]**

  [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") [`ColumnOperators.endswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") [`ColumnOperators.ilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") [`ColumnOperators.notilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike")를 비롯한 여러 “like” 기반 연산자를 “비교” 연산자로 추가하여, 이 모든 연산자가 ORM “primaryjoin” 조건의 기반이 될 수 있도록 했습니다.

  참고: [#4302](https://www.sqlalchemy.org/trac/ticket/4302)
- **[sql] [bug]**

  대상 타입이 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")의 일부이거나 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 다른 대상 타입인 경우 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 및 [`TypeEngine.column_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 메서드가 작동하지 않던 문제를 수정했습니다. 또한 이제 SQL 컴파일러는 이 메서드들을 렌더링할 때 방언 수준의 구현을 호출하므로, 방언에서 내장 타입에 대한 SQL 수준 처리를 제공할 수 있습니다.

  더 보기

  [TypeEngine 메서드 bind_expression, column_expression이 Variant, 타입별 타입에서 작동함](migration_13.md#change-3981)

  참고: [#3981](https://www.sqlalchemy.org/trac/ticket/3981)

### postgresql

- **[postgresql] [feature]**

  테이블 이름을 OID 값으로 캐스팅하는 데 도움을 주는 새 PG 타입 [`REGCLASS`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.REGCLASS "sqlalchemy.dialects.postgresql.REGCLASS")를 추가했습니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.2.7

  참고: [#4160](https://www.sqlalchemy.org/trac/ticket/4160)
- **[postgresql] [feature]**

  PostgreSQL 파티션 테이블의 리플렉션에 대한 기초적인 지원을 추가했습니다. 예를 들어 테이블 정보를 반환하는 리플렉션 쿼리에 relkind=’p’가 추가되었습니다.

  더 보기

  [PostgreSQL 파티션 테이블에 대한 기본 리플렉션 지원 추가](migration_13.md#change-4237)

  참고: [#4237](https://www.sqlalchemy.org/trac/ticket/4237)

### mysql

- **[mysql] [feature]**

  `mysql_with_parser` 키워드 인수를 사용하여 MySQL의 CREATE FULLTEXT INDEX에서 “WITH PARSER” 문법을 지원합니다. 리플렉션도 지원되며, 이 옵션을 보고하는 MySQL의 특수한 주석 형식도 수용합니다. 또한 “FULLTEXT” 및 “SPATIAL” 인덱스 접두사가 이제 `mysql_prefix` 인덱스 옵션으로 다시 리플렉션됩니다.

  참고: [#4219](https://www.sqlalchemy.org/trac/ticket/4219)
- **[mysql] [feature]**

  MySQL UPDATE 절에서는 매개변수 순서가 중요하므로, MySQL의 ON DUPLICATE KEY UPDATE 문에서 [매개변수 순서를 지정하는 업데이트](../tutorial/data_update.md#tutorial-parameter-ordered-updates)에 설명된 것과 비슷한 방식으로 매개변수에 순서를 지정하는 지원을 추가했습니다. Maxim Bublis님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [ON DUPLICATE KEY UPDATE 내의 매개변수 순서 제어](migration_13.md#change-mysql-ondupordering)
- **[mysql] [feature]**

  연결 풀의 “pre-ping” 기능은 이제 mysqlclient, PyMySQL 및 mysql-connector-python의 경우 DBAPI 연결의 `ping()` 메서드를 사용합니다. Maxim Bublis님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [이제 pre-ping에 프로토콜 수준 핑을 사용함](migration_13.md#change-mysql-ping)

### sqlite

- **[sqlite] [feature]**

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")에 대한 새 SQLite 구현인 [`JSON`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")을 통해 SQLite의 json 기능 지원을 추가했습니다. 타입에 사용된 이름은 SQLite 자체 문서에 있는 예제를 따라 `JSON`입니다. Ilja Everilä님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [SQLite JSON 지원 추가](migration_13.md#change-3850)

  참고: [#3850](https://www.sqlalchemy.org/trac/ticket/3850)
- **[sqlite] [feature]**

  DDL 수준에서 이해되는 SQLite `ON CONFLICT` 절을 구현했습니다. 예를 들어 기본 키, 고유, CHECK 제약 조건에 사용할 수 있으며, 인라인 기본 키와 NOT NULL을 충족하도록 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 지정할 수도 있습니다. Denis Kataev님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [제약 조건에서 SQLite ON CONFLICT 지원 추가](migration_13.md#change-4360)

  참고: [#4360](https://www.sqlalchemy.org/trac/ticket/4360)

### mssql

- **[mssql] [feature]**

  SQL Server pyodbc 방언에 `fast_executemany=True` 매개변수를 추가했습니다. 이 매개변수는 Microsoft ODBC 드라이버를 사용할 때 같은 이름을 가진 pyodbc의 새 성능 기능을 사용할 수 있게 합니다.

  더 보기

  [pyodbc fast_executemany 지원](migration_13.md#change-4158)

  참고: [#4158](https://www.sqlalchemy.org/trac/ticket/4158)
- **[mssql] [bug]**

  IDENTITY 값의 “start”와 “increment”에 영향을 주기 위해 SQL Server에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하는 것을 사용 중단했습니다. 대신 이 매개변수들을 직접 설정하는 새 매개변수 `mssql_identity_start` 및 `mssql_identity_increment`를 사용합니다. [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 향후 릴리스에서 SQL Server의 실제 `CREATE SEQUENCE` DDL을 생성하는 데 사용될 것입니다.

  더 보기

  [IDENTITY의 start와 increment에 영향을 주는 새 매개변수, Sequence 사용 중단](migration_13.md#change-4362)

  참고: [#4362](https://www.sqlalchemy.org/trac/ticket/4362)

### oracle

- **[oracle] [feature]**

  현재 cx_Oracle 방언만 사용하는 새 이벤트 `DialectEvents.setiputsizes()`를 추가했습니다. 이 이벤트는 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 DBAPI별 타입 객체에 대응시키는 딕셔너리를 전달하며, 이 타입 객체들은 매개변수 이름으로 변환된 후 cx_Oracle `cursor.setinputsizes()` 메서드에 전달됩니다. 이로써 setinputsizes 과정을 들여다볼 수 있을 뿐만 아니라, 이 메서드에 전달되는 데이터 타입에 대한 동작도 변경할 수 있습니다.

  더 보기

  [setinputsizes를 사용한 cx_Oracle 데이터 바인딩 성능의 세밀한 제어](../dialects/oracle.md#cx-oracle-setinputsizes)

  This change is also **backported** to: 1.2.9

  참고: [#4290](https://www.sqlalchemy.org/trac/ticket/4290)
- **[oracle] [bug]**

  cx_Oracle DBAPI로 보낼 수 있는 매개변수를 업데이트하여 현재의 모든 매개변수와 아직 추가되지 않은 향후 매개변수를 모두 허용하도록 했습니다. 또한 버전 1.2에서 사용 중단된 미사용 매개변수를 제거했으며, 이제 “threaded”의 기본값을 False로 합니다.

  더 보기

  [cx_Oracle 연결 인수 현대화, 사용 중단된 매개변수 제거](migration_13.md#change-4369)

  참고: [#4369](https://www.sqlalchemy.org/trac/ticket/4369)
- **[oracle] [bug]**

  `use_nchar_for_unicode=True` 플래그를 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하지 않는 한, Oracle 방언은 더 이상 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 및 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText")와 함께 일반 유니코드 문자열이나 clob 필드를 나타내는 데 NCHAR/NCLOB 데이터 타입을 사용하지 않습니다. 여기에는 CREATE TABLE 동작과 바인드 매개변수에 대한 `setinputsizes()`가 포함됩니다. 읽기 측에서는 Python 3에서의 cx_Oracle 동작과 일치하도록 Python 2에서의 자동 유니코드 변환을 CHAR/VARCHAR/CLOB 결과 행에 추가했습니다. Python 2에서의 성능 저하를 완화하기 위해, Python 2에서는 (C 확장이 빌드된 경우) 성능이 매우 뛰어난 SQLAlchemy의 네이티브 유니코드 핸들러를 사용합니다.

  더 보기

  [일반 유니코드에 대해 national 문자 데이터 타입의 비중을 낮추고 옵션으로 다시 활성화 가능](migration_13.md#change-4242)

  참고: [#4242](https://www.sqlalchemy.org/trac/ticket/4242)

### misc

- **[feature] [ext]**

  관계를 지연 로드하기 위해 이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하고 있는 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")로 채워지는 새 어트리뷰트 [`Query.lazy_loaded_from`](../orm/queryguide/query.md#sqlalchemy.orm.Query.lazy_loaded_from "sqlalchemy.orm.Query.lazy_loaded_from")을 추가했습니다. 그 근거는 이것이 수평 샤딩 기능이 사용할 힌트 역할을 하여, id_chooser() 안에서 해당 상태의 ID 토큰을 쿼리에 사용할 기본 ID 토큰으로 쓸 수 있다는 것입니다.

  This change is also **backported** to: 1.2.9

  참고: [#4243](https://www.sqlalchemy.org/trac/ticket/4243)
- **[feature] [ext]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 명시적으로 참조하지 않고도 하나의 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 다른 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 안의 서브쿼리로 깔끔하게 사용할 수 있게 하는 새 기능 [`BakedQuery.to_query()`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery.to_query "sqlalchemy.ext.baked.BakedQuery.to_query")를 추가했습니다.

  참고: [#4318](https://www.sqlalchemy.org/trac/ticket/4318)
- **[feature] [ext]**

  이제 대상 어트리뷰트가 일반 열일 때 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")에서 [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 및 [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 같은 표준 열 비교 연산을 사용할 수 있습니다. 대상 테이블에 조인하는 EXISTS 표현식은 평소대로 렌더링되지만, 열 표현식이 EXISTS의 WHERE 기준 안에서 사용됩니다. 이로 인해 연관 프록시의 `.contains()` 메서드가 열 기반 어트리뷰트에 사용될 때 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")를 사용하도록 동작이 바뀐다는 점에 유의하세요.

  더 보기

  [이제 AssociationProxy가 열 중심 대상에 대해 표준 열 연산자를 제공함](migration_13.md#change-4351)

  참고: [#4351](https://www.sqlalchemy.org/trac/ticket/4351)
- **[feature] [ext]**

  수평 샤딩 확장의 [`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery") 클래스에 대량 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 지원을 추가했습니다. 또한 대량 업데이트/삭제 메서드에 추가 확장 훅 `Query._execute_crud()`를 추가합니다.

  더 보기

  [수평 샤딩 확장이 대량 업데이트 및 삭제 메서드 지원](migration_13.md#change-4196)

  참고: [#4196](https://www.sqlalchemy.org/trac/ticket/4196)
- **[bug] [ext]**

  부모 클래스별 상태를 별도의 객체에 저장하도록 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")를 다시 작성하여, 상속에 본래 내재된 것처럼 하나의 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")가 반환하는 상태에 아무런 모호함 없이 여러 부모 클래스를 위해 쓰일 수 있도록 했습니다. 클래스별 상태를 검사할 수 있도록 새 메서드 [`AssociationProxy.for_class()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.for_class "sqlalchemy.ext.associationproxy.AssociationProxy.for_class")가 추가되었습니다.

  더 보기

  [AssociationProxy가 클래스별로 클래스 고유 상태를 저장함](migration_13.md#change-3423)

  참고: [#3423](https://www.sqlalchemy.org/trac/ticket/3423)
- **[bug] [ext]**

  연관 프록시 컬렉션이 부모 객체에 대해 약한 참조만 유지하던 오래된 동작을 되돌렸습니다. 이제 프록시는 프록시 컬렉션 자체가 메모리에 있는 한 부모에 대한 강한 참조를 유지하여 “stale association proxy” 오류를 없앱니다. 이 변경은 부수 효과를 일으키는 사용 사례가 있는지 확인하기 위해 실험적으로 이루어졌습니다.

  더 보기

  [새 기능 및 개선 - Core](migration_13.md#change-4268)

  참고: [#4268](https://www.sqlalchemy.org/trac/ticket/4268)
- **[bug] [ext]**

  연관 프록시에서 스칼라 객체의 연관을 해제하는 것과 관련된 여러 문제를 수정했습니다. 이제 `del`이 작동하며, 추가로 새 플래그 [`AssociationProxy.cascade_scalar_deletes`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.params.cascade_scalar_deletes "sqlalchemy.ext.associationproxy.AssociationProxy")가 추가되었습니다. 이 플래그를 True로 설정하면 스칼라 어트리뷰트를 `None`으로 설정하거나 `del`로 삭제할 때 원본 연관도 `None`으로 설정됩니다.

  더 보기

  [연관 프록시에 새로운 cascade_scalar_deletes 플래그 추가](migration_13.md#change-4308)

  참고: [#4308](https://www.sqlalchemy.org/trac/ticket/4308)
