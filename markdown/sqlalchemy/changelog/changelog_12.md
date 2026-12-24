<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_12.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 1.2 변경 이력

## 1.2.19

릴리스: April 15, 2019

### orm

- **[orm] [bug]**

  관계 지연 로더에 베이크드 쿼리(baked query)를 도입하면서 생긴 1.2의 회귀를 수정했습니다. 메모이제이션된 어트리뷰트 안에서 이루어지는 “lazy clause” 생성 중에 경쟁 조건이 발생했습니다. 두 스레드가 메모이제이션된 어트리뷰트를 동시에 초기화하면, 베이크드 쿼리가 다음 실행에서 새 키로 대체되는 바인드 매개변수 키로 생성되어, 관련 기준을 `None`으로 지정하는 지연 로드 쿼리로 이어질 수 있었습니다. 이 수정은 새 절과 매개변수 객체가 생성되기 전에 매개변수 이름을 고정하여 이름이 매번 동일하도록 합니다.

  참고: [#4507](https://www.sqlalchemy.org/trac/ticket/4507)

### examples

- **[examples] [bug]**

  코드 재포맷으로 인해 이름이 바뀐 “id” 변수 때문에 테스트가 실패하던 large_resultsets 예제 케이스의 버그를 수정했습니다. Matt Schuchhardt님이 풀 리퀘스트를 제공했습니다.

  참고: [#4528](https://www.sqlalchemy.org/trac/ticket/4528)

### engine

- **[engine] [bug]**

  `__eq__()`를 사용하여 두 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 비교할 때 포트 번호를 고려하지 않아, 포트 번호만 다른 두 객체가 같은 것으로 간주되었습니다. 이제 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 `__eq__()` 메서드에 포트 비교가 추가되어, 포트 번호가 다른 객체는 서로 같지 않습니다. 또한 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에 `__ne__()`가 구현되어 있지 않아 Python2에서 `!=`를 사용하면 예상치 못한 결과가 발생했습니다. Python2에서는 비교 연산자 사이에 암시된 관계가 없기 때문입니다.

  참고: [#4406](https://www.sqlalchemy.org/trac/ticket/4406)

### mssql

- **[mssql] [bug]**

  격리 수준을 SNAPSHOT으로 변경한 후 commit()을 내보냅니다. pyodbc와 pymssql 모두 암시적 트랜잭션을 열어, 이후의 SQL이 현재 트랜잭션에서 내보내지는 것을 막기 때문입니다.

  참고: [#4536](https://www.sqlalchemy.org/trac/ticket/4536)

### oracle

- **[oracle] [bug]**

  Oracle 방언에 [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR") 데이터 타입의 리플렉션 지원을 추가했으며, Oracle 방언이 내보내는 타입 목록에 [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR")를 추가했습니다.

  참고: [#4506](https://www.sqlalchemy.org/trac/ticket/4506)

## 1.2.18

릴리스: February 15, 2019

### orm

- **[orm] [bug]**

  of_type()을 사용하여 특정 서브클래스로 제한한 로더 경로에서 와일드카드/load_only 로더 옵션이 올바르게 작동하지 않던 1.2의 회귀를 수정했습니다. 이 수정은 지금까지는 단순한 서브클래스의 of_type()에 대해서만 작동하며, with_polymorphic 엔티티에 대해서는 작동하지 않습니다. 후자는 별도의 이슈에서 다룰 것이며, 이 경우가 이전에 작동했을 가능성은 낮습니다.

  참고: [#4468](https://www.sqlalchemy.org/trac/ticket/4468)
- **[orm] [bug]**

  객체가 pending에서 persistent로 이동할 때뿐만 아니라 이미 persistent 상태에서 단지 업데이트될 때에도 [`SessionEvents.pending_to_persistent()`](../orm/events.md#sqlalchemy.orm.SessionEvents.pending_to_persistent "sqlalchemy.orm.SessionEvents.pending_to_persistent") 이벤트가 호출되어, 모든 업데이트에서 모든 객체에 대해 이벤트가 호출되던, 비교적 단순하지만 치명적인 문제를 수정했습니다.

  참고: [#4489](https://www.sqlalchemy.org/trac/ticket/4489)

### sql

- **[sql] [bug]**

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입에 읽기 전용 [`JSON.should_evaluate_none`](../core/type_basics.md#sqlalchemy.types.JSON.should_evaluate_none "sqlalchemy.types.JSON.should_evaluate_none") 어트리뷰트가 있어, 이 타입과 함께 [`TypeEngine.evaluates_none()`](../core/type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none") 메서드를 사용하면 실패하던 문제를 수정했습니다. Sanjana S.님이 풀 리퀘스트를 제공했습니다.

  참고: [#4485](https://www.sqlalchemy.org/trac/ticket/4485)

### mysql

- **[mysql] [bug]**

  [#4344](https://www.sqlalchemy.org/trac/ticket/4344)로 인한 두 번째 회귀(첫 번째는 [#4361](https://www.sqlalchemy.org/trac/ticket/4361))를 수정했습니다. 이 티켓은 MySQL 이슈 88718을 우회하는 것으로, 여기서 사용된 소문자 변환 함수가 OSX/Windows 대소문자 규칙을 사용하는 Python 2에서 올바르지 않아 `TypeError`를 발생시켰습니다. 모든 Python 버전에서 세 가지 대소문자 규칙 모두에 대해 모든 코드 경로를 모의(mock) 방식으로 실행하도록 이 로직에 전체 커버리지를 추가했습니다. 그사이 MySQL 8.0에서 이슈 88718이 수정되었으므로, 이 우회 방법은 특정 범위의 MySQL 8.0 버전에만 적용됩니다.

  참고: [#4492](https://www.sqlalchemy.org/trac/ticket/4492)

### sqlite

- **[sqlite] [bug]**

  서버 측 기본값으로 표현식을 사용할 때 sqlite 파서가 이를 받아들이려면 괄호 안에 포함되어야 하던 SQLite DDL의 버그를 수정했습니다. Bartlomiej Biernacki님이 풀 리퀘스트를 제공했습니다.

  참고: [#4474](https://www.sqlalchemy.org/trac/ticket/4474)

### mssql

- **[mssql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 키로, SQL 표현식을 값으로 포함하는 딕셔너리와 함께 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 사용한 경우를, IDENTITY 열에 명시적인 값으로 INSERT를 진행할 수 있게 하는 SQL Server “IDENTITY_INSERT” 로직이 감지하지 못하던 버그를 수정했습니다.

  참고: [#4499](https://www.sqlalchemy.org/trac/ticket/4499)

## 1.2.17

릴리스: January 25, 2019

### orm

- **[orm] [feature]**

  [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드의 경우에 [`QueryEvents.before_compile()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile")을 보완하는 새 이벤트 훅 [`QueryEvents.before_compile_update()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile_update "sqlalchemy.orm.QueryEvents.before_compile_update") 및 [`QueryEvents.before_compile_delete()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile_delete "sqlalchemy.orm.QueryEvents.before_compile_delete")를 추가했습니다.

  참고: [#4461](https://www.sqlalchemy.org/trac/ticket/4461)
- **[orm] [bug]**

  ”with polymorphic” 로딩을 사용하는 조인 상속 계층과 함께 단일 테이블 상속을 사용할 때, 해당 단일 테이블 엔티티의 “단일 테이블 기준”이 같은 쿼리에서 사용되는 같은 계층의 다른 엔티티의 기준과 혼동될 수 있던 문제를 수정했습니다. “단일 테이블 기준”의 적응을 대상 엔티티에 더 구체적으로 맞춰, 쿼리의 다른 테이블에 실수로 적응되지 않도록 했습니다.

  참고: [#4454](https://www.sqlalchemy.org/trac/ticket/4454)

### postgresql

- **[postgresql] [bug]**

  PG 12에서 `consrc` 열이 사용 중단되고 있으므로, CHECK 제약 조건을 리플렉션할 때 사용하는 쿼리가 `pg_get_constraintdef` 함수를 사용하도록 수정했습니다. 정보를 알려 주신 John A Stevenson님께 감사드립니다.

  참고: [#4463](https://www.sqlalchemy.org/trac/ticket/4463)

### oracle

- **[oracle] [bug]**

  1.2에서 cx_Oracle 방언을 리팩터링하면서 생긴 정수 정밀도 로직의 회귀를 수정했습니다. 이제 정수 값을 보내는 결과 열(scale ==0인 양의 정밀도로 감지됨)에 더 이상 cx_Oracle.NATIVE_INT 타입을 적용하지 않습니다. 이 타입은 32비트 경계를 넘는 값에서 정수 오버플로 문제를 겪습니다. 대신 cx_Oracle이 최선의 옵션을 선택할 수 있도록 출력 변수에 타입을 지정하지 않습니다.

  참고: [#4457](https://www.sqlalchemy.org/trac/ticket/4457)

## 1.2.16

릴리스: January 11, 2019

### engine

- **[engine] [bug]**

  [`SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError") 기본 예외 클래스를 리팩터링하면서 python 2k에서 일반 문자열 메시지를 유니코드로 부적절하게 강제 변환하던, 버전 1.2에서 도입된 회귀를 수정했습니다. 플랫폼 인코딩(일반적으로 ascii) 범위를 벗어나는 문자의 경우 Python 인터프리터가 이를 처리하지 못합니다. 이제 [`SQLAlchemyError`](../core/exceptions.md#sqlalchemy.exc.SQLAlchemyError "sqlalchemy.exc.SQLAlchemyError") 클래스는 Py2K에서 예외 객체의 일반적인 동작처럼 `__str__()`에 대해 바이트 문자열을 그대로 전달하고, `__unicode__()`에 대해서는 백슬래시 폴백을 사용하여 유니코드 utf-8로 안전하게 강제 변환합니다. Py3K에서는 메시지가 보통 이미 유니코드이지만, 그렇지 않은 경우 `__str__()` 메서드에서 역시 백슬래시 폴백을 사용하여 utf-8로 안전하게 강제 변환합니다.

  참고: [#4429](https://www.sqlalchemy.org/trac/ticket/4429)

### sql

- **[sql] [bug] [mysql] [oracle]**

  Alembic의 다음 버전에서 사용될 `DropTableComment`에 대해 내보내는 DDL이 MySQL과 Oracle 데이터베이스에서 올바르지 않던 문제를 수정했습니다.

  참고: [#4436](https://www.sqlalchemy.org/trac/ticket/4436)

### postgresql

- **[postgresql] [bug]**

  enum/도메인의 이름이나 스키마의 이름에 인용이 필요한 경우, 원격 스키마에 있는 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 또는 사용자 정의 도메인이 열 리플렉션에서 인식되지 않던 문제를 수정했습니다. 이제 새 파싱 방식은 SQL 이스케이프된 따옴표 지원을 포함하여 인용되거나 인용되지 않은 토큰을 완전히 파싱합니다.

  참고: [#4416](https://www.sqlalchemy.org/trac/ticket/4416)
- **[postgresql] [bug]**

  서로 다른 스키마 이름 아래에 같은 이름을 가진 여러 객체가 있을 때, 동일한 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 참조하는 여러 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 객체가 생성되지 못하던 문제를 수정했습니다. DDL 생성 시퀀스 중에 데이터베이스에 특정 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")을 생성했는지 추적하기 위해 PostgreSQL 방언이 사용하는 내부 메모이제이션이 이제 스키마 이름을 고려합니다.

### sqlite

- **[sqlite] [bug]**

  SQL 표현식에 기반한 인덱스의 리플렉션은 이제 경고와 함께 건너뜁니다. 이는 현재 내부에 SQL 표현식이 있는 인덱스의 리플렉션을 지원하지 않는 Postgresql 방언과 같은 방식입니다. 이전에는 열이 None인 인덱스가 생성되어 Alembic 같은 도구를 망가뜨렸습니다.

  참고: [#4431](https://www.sqlalchemy.org/trac/ticket/4431)

### misc

- **[no_tags]**

  쿼리에서 동일한 바인드 매개변수 이름을 두 번 이상 사용하면 쿼리의 매개변수를 다시 작성하는 과정에서 KeyError로 이어지던 “expanding IN” 기능의 문제를 수정했습니다.

  참고: [#4394](https://www.sqlalchemy.org/trac/ticket/4394)

## 1.2.15

릴리스: December 11, 2018

### orm

- **[orm] [bug]**

  declarative 매핑에서 `ForeignKey(SomeClass.id)` 패턴을 사용한 경우 관계의 primaryjoin/secondaryjoin에 대한 ORM 어노테이션이 올바르지 않을 수 있던 버그를 수정했습니다. 이 패턴은 원하지 않는 어노테이션을 조인 조건으로 누출시켜, 해당 조인 조건의 요소에 영향을 주지 않아야 하는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 내의 별칭 연산을 망가뜨릴 수 있습니다. 이제 이러한 어노테이션이 있으면 미리 제거합니다.

  참고: [#4367](https://www.sqlalchemy.org/trac/ticket/4367)
- **[orm] [bug]**

  바로 최근의 [#4349](https://www.sqlalchemy.org/trac/ticket/4349)와 비슷한 주제의 연장으로, [`Comparator.any()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any") 및 [`Comparator.has()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")의 문제를 고쳤습니다. “secondary”가 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체인 경우에 맞추려면 “secondary” selectable이 EXISTS 서브쿼리에서 명시적으로 FROM 절의 일부여야 합니다.

  참고: [#4366](https://www.sqlalchemy.org/trac/ticket/4366)
- **[orm] [bug]**

  동적 로더의 FROM 절에 “secondary” 테이블을 추가하는 것이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 이후 다른 엔티티에 조인하는 능력에 영향을 주던, [#4349](https://www.sqlalchemy.org/trac/ticket/4349)로 인한 회귀를 수정했습니다. [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")은 기본 엔티티에서 시작하려고 하므로, 이 수정은 기본 엔티티를 FROM 목록의 첫 번째 요소로 추가합니다. 버전 1.3에도 이 문제에 대한 더 포괄적인 해결책이 포함될 예정입니다([#4365](https://www.sqlalchemy.org/trac/ticket/4365)).

  참고: [#4363](https://www.sqlalchemy.org/trac/ticket/4363)
- **[orm] [bug]**

  `RelationshipProperty.of_type()`을 사용한 매퍼 옵션 체이닝을, 어트리뷰트 이름을 문자열로만 참조하는 체이닝된 옵션과 함께 사용하면 어트리뷰트를 찾지 못하던 버그를 수정했습니다.

  참고: [#4400](https://www.sqlalchemy.org/trac/ticket/4400)

### orm declarative

- **[orm] [declarative] [bug]**

  [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 객체가 declarative 클래스에 적용되는 경우 경고를 내보냅니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 의도했을 가능성이 높아 보이기 때문입니다.

  참고: [#4374](https://www.sqlalchemy.org/trac/ticket/4374)

### misc

- **[no_tags]**

  mysqlclient와 pymysql이 받는 `write_timeout` 플래그를 URL 문자열로 전달할 수 있도록 지원을 추가했습니다.

  참고: [#4381](https://www.sqlalchemy.org/trac/ticket/4381)
- **[no_tags]**

  배열로 표현된 PostgreSQL 도메인의 리플렉션이 인식되지 않던 문제를 수정했습니다. Jakub Synowiec님이 풀 리퀘스트를 제공했습니다.

  참고: [#4377](https://www.sqlalchemy.org/trac/ticket/4377), [#4380](https://www.sqlalchemy.org/trac/ticket/4380)

## 1.2.14

릴리스: November 10, 2018

### orm

- **[orm] [bug]**

  대체 매핑 어트리뷰트 이름을 사용하면 UPDATE 문의 기본 키 열이 WHERE 절뿐만 아니라 SET 절에도 포함되던 [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")의 버그를 수정했습니다. 보통은 무해하지만, SQL Server에서는 IDENTITY 열 때문에 오류가 발생할 수 있습니다. 이는 [#3849](https://www.sqlalchemy.org/trac/ticket/3849)에서 수정된 것과 같은 버그의 연장으로, 당시 테스트가 이 추가 결함을 잡아내기에 충분하지 않았습니다.

  참고: [#4357](https://www.sqlalchemy.org/trac/ticket/4357)
- **[orm] [bug]**

  ORM 열과 그 동일한 열을 포함하는 엔티티를 한 쿼리 내에서 동시에 사용할 때 일부 경우에 결과 가져오기에 불필요한 오버헤드를 추가할 수 있던 사소한 성능 문제를 수정했습니다. 이 문제는 서로 다른 방식으로 열을 참조할 때의 hash / eq 오버헤드와 관련이 있습니다.

  참고: [#4347](https://www.sqlalchemy.org/trac/ticket/4347)

### mysql

- **[mysql] [bug]**

  1.2.13에서 릴리스된 [#4344](https://www.sqlalchemy.org/trac/ticket/4344)로 인한 회귀를 수정했습니다. 여기서는 외래 키 참조 대상을 리플렉션할 때 참조되는 열 이름에 대한 MySQL 8.0의 대소문자 구분 문제를 `information_schema.columns` 뷰를 사용해 우회합니다. 이 우회 방법은 OSX / `lower_case_table_names=2`에서 실패했습니다. 이 환경에서는 `information_schema.columns`와 `SHOW CREATE TABLE`의 대소문자가 일치하지 않기 때문입니다. 따라서 이제 대소문자를 구분하지 않는 SQL 모드에서는 대소문자를 구분하지 않는 일치를 사용합니다.

  참고: [#4361](https://www.sqlalchemy.org/trac/ticket/4361)

## 1.2.13

릴리스: October 31, 2018

### orm

- **[orm] [bug]**

  ”dynamic” 로더가 쿼리의 FROM 절에 “secondary” 테이블을 명시적으로 설정해야 하는 버그를 수정했습니다. secondary가 조인 객체여서 그 열만으로는 쿼리에 포함되지 않는 경우에 맞추기 위한 것입니다.

  참고: [#4349](https://www.sqlalchemy.org/trac/ticket/4349)

### orm declarative

- **[orm] [declarative] [bug]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")과 함께 mixin에서 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용하면 synonym이 상속된 서브클래스에 제대로 매핑되지 않던, 버전 1.2.12의 [#4326](https://www.sqlalchemy.org/trac/ticket/4326)으로 인한 회귀를 수정했습니다.

  참고: [#4350](https://www.sqlalchemy.org/trac/ticket/4350)
- **[orm] [declarative] [bug]**

  [use_existing_column으로 열 충돌 해결하기](../orm/inheritance.md#orm-inheritance-column-conflicts)에서 설명하는 열 충돌 해결 기법이 이제 기본 키 열이기도 한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 대해서도 작동합니다. 이전에는 열 복사가 통과되기 전에 단일 상속 서브클래스에 선언된 기본 키 열에 대한 검사가 이루어졌습니다.

  참고: [#4352](https://www.sqlalchemy.org/trac/ticket/4352)

### sql

- **[sql] [feature]**

  [`SQLCompiler.order_by_clause()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.order_by_clause "sqlalchemy.sql.compiler.SQLCompiler.order_by_clause") 및 `SQLCompiler.limit_clause()` 메서드와 비슷한 [`SQLCompiler.group_by_clause()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.group_by_clause "sqlalchemy.sql.compiler.SQLCompiler.group_by_clause") 메서드를 노출하도록 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")를 리팩터링했습니다. 방언은 이 메서드를 재정의하여 GROUP BY가 렌더링되는 방식을 사용자 정의할 수 있습니다. Samuel Chou님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입의 [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 플래그가 타입의 복사본으로 전파되지 않던 버그를 수정했습니다. 이는 declarative mixin과 추상 기본 클래스 같은 사용 사례에 영향을 줍니다.

  참고: [#4341](https://www.sqlalchemy.org/trac/ticket/4341)

### postgresql

- **[postgresql] [bug]**

  [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by") 함수가 여러 ORDER BY 요소를 받을 수 있도록 지원을 추가했습니다. 이전에는 하나의 요소만 허용되었습니다.

  참고: [#4337](https://www.sqlalchemy.org/trac/ticket/4337)

### mysql

- **[mysql] [bug]**

  MySQL 8.0에서 이제 키워드가 된 `function`이라는 단어를 MySQL 예약어 목록에 추가했습니다

  참고: [#4348](https://www.sqlalchemy.org/trac/ticket/4348)
- **[mysql] [bug]**

  8.0 시리즈에서 도입된 MySQL 버그 #88718에 대한 우회 방법을 추가했습니다. 이 버그에서는 외래 키 제약 조건의 리플렉션이 참조되는 열의 대소문자를 올바르게 보고하지 않아, automap 확장을 사용할 때처럼 리플렉션된 제약 조건을 사용하는 중에 오류로 이어집니다. 이 우회 방법은 올바른 대소문자 이름을 가져오기 위해 information_schema 테이블에 추가 쿼리를 내보냅니다.

  참고: [#4344](https://www.sqlalchemy.org/trac/ticket/4344)

### misc

- **[misc] [bug]**

  유틸리티 언어 도우미 내부의 일부가, 임포트할 모듈 목록으로 Python `__import__` 내장 함수에 잘못된 종류의 인수를 전달하던 문제를 수정했습니다. 이 문제는 핵심 라이브러리 내에서는 증상을 일으키지 않았지만, `__import__` 내장 함수를 재정의하거나 다른 방식으로 계측하는 외부 애플리케이션에서 문제를 일으킬 수 있었습니다. Joe Urciuoli님이 풀 리퀘스트를 제공했습니다.
- **[misc] [bug] [py3k]**

  Python `collections` 및 `collections.abc` 패키지의 구성이 변경되면서 Python 3.7에서 생성되는 추가 경고를 수정했습니다. 이전의 `collections` 경고는 버전 1.2.11에서 수정되었습니다. xtreak님이 풀 리퀘스트를 제공했습니다.

  참고: [#4339](https://www.sqlalchemy.org/trac/ticket/4339)
- **[bug] [ext]**

  연관 프록시 확장의 리스트 기반 연관 컬렉션에 빠져 있던 `.index()` 메서드를 추가했습니다.

## 1.2.12

릴리스: September 19, 2018

### orm

- **[orm] [bug]**

  [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 객체의 약한 참조 정리 과정에 `dict` 내장 객체가 존재하는지 확인하는 검사를 추가했습니다. 인터프리터 종료 중에 이러한 정리가 일어날 때 생성되는 오류 메시지를 줄이기 위한 것입니다. Romuald Brunet님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 및 `Query.select_entity_from()`과 함께 [`Lateral`](../core/selectable.md#sqlalchemy.sql.expression.Lateral "sqlalchemy.sql.expression.Lateral") 구문을 사용하면 조인의 오른쪽에 절 적응이 적용되지 않던 버그를 수정했습니다. “lateral”은 조인의 오른쪽을 상관시킬 수 있는 사용 사례를 도입합니다. 이전에는 이 절의 적응이 고려되지 않았습니다. 1.2에서만은 [#4304](https://www.sqlalchemy.org/trac/ticket/4304) 때문에 [`Query.subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery")로 도입된 selectable이 여전히 적응되지 않는다는 점에 유의하세요. “lateral” 조인의 오른쪽이 되려면 selectable이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수로 생성되어야 합니다.

  참고: [#4334](https://www.sqlalchemy.org/trac/ticket/4334)
- **[orm] [bug]**

  [#3472](https://www.sqlalchemy.org/trac/ticket/3472)로 인한 1.2 회귀를 수정했습니다. post-update 연산의 컨텍스트에서 “updated_at” 스타일 열을 처리하는 동작이, 업데이트 뒤에 삭제될 행에 대해서도 발생했습니다. 이는 Python 측 값 생성기가 있는 열이 DELETE 전의 UPDATE에 대해 내보내진, 이제는 삭제된 값을 표시한다는 것(이전 동작이 아니었음)과, SQL이 내보내는 값 생성기의 경우 어트리뷰트가 만료되어 행이 삭제되고 객체가 세션에서 분리된 탓에 이전 값에 접근할 수 없게 된다는 것을 모두 의미했습니다. 이제 최종적으로 삭제될 객체에 대해서는 [#3472](https://www.sqlalchemy.org/trac/ticket/3472)의 일부로 추가된 “postfetch” 로직을 완전히 건너뜁니다.

  참고: [#4327](https://www.sqlalchemy.org/trac/ticket/4327)

### orm declarative

- **[orm] [declarative] [bug]**

  이미 매핑된 클래스의 서브클래스에서 `@declared_attr` 콜러블을 통해 디스크립터를 받을 때, 어트리뷰트에 대한 declarative 스캔이 하이브리드 어트리뷰트 자체가 아니라 하이브리드 어트리뷰트가 클래스 수준에서 전달하는 표현식 프록시를 받던 버그를 수정했습니다. 이로 인해 [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 안에서 볼 때 자신을 하이브리드로 보고하지 않는 어트리뷰트가 생겼습니다.

  참고: [#4326](https://www.sqlalchemy.org/trac/ticket/4326)

### postgresql

- **[postgresql] [bug]**

  `literal_binds=True` 같은 컴파일러 키워드 인수가 DISTINCT ON 표현식으로 전파되지 않던 PostgreSQL 방언의 버그를 수정했습니다.

  참고: [#4325](https://www.sqlalchemy.org/trac/ticket/4325)
- **[postgresql] [bug]**

  일반적인 [`array_agg()`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg") 함수를 약간 변경한 버전인 [`array_agg()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array_agg "sqlalchemy.dialects.postgresql.array_agg") 함수가, 들어오는 “type” 인수를 ARRAY로 강제로 감싸지 않고 받도록 수정했습니다. 이는 1.1의 [#4107](https://www.sqlalchemy.org/trac/ticket/4107)에서 일반 함수에 대해 수정된 것과 본질적으로 같습니다.

  참고: [#4324](https://www.sqlalchemy.org/trac/ticket/4324)
- **[postgresql] [bug]**

  대소문자를 구분하는 인용된 이름이 쿼리에서 따옴표를 포함하여 보고되던 PostgreSQL ENUM 리플렉션의 버그를 수정했습니다. 따옴표를 제거해야 하므로 테이블 리플렉션 중에 대상 열과 일치하지 않았습니다.

  참고: [#4323](https://www.sqlalchemy.org/trac/ticket/4323)

### oracle

- **[oracle] [bug]**

  Oracle param.getvalue()의 동작이 이제 하나의 스칼라 값이 아니라 리스트를 반환하여 Core와 ORM 전반의 자동 증가 로직을 망가뜨리던 cx_Oracle 7.0의 문제를 수정했습니다. cx_Oracle 6.3과 6.4에서는 7.0 이상과 호환되는 동작을 설정하기 위해 dml_ret_array_val 호환성 플래그를 사용하고, cx_Oracle 6.2.1 이하에서는 버전 번호 확인을 통해 이전 로직으로 대체합니다.

  참고: [#4335](https://www.sqlalchemy.org/trac/ticket/4335)

### misc

- **[bug] [ext]**

  [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하는 특정 쿼리 클래스를 캐시 키의 일부로 포함하지 않아, 사용자 정의 쿼리 클래스, 특히 일부 다른 인수 시그니처를 가진 [`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery")를 사용할 때 비호환성으로 이어지던 문제를 수정했습니다.

  참고: [#4328](https://www.sqlalchemy.org/trac/ticket/4328)

## 1.2.11

릴리스: August 20, 2018

### orm declarative

- **[orm] [declarative] [bug]**

  이전에 테스트되지 않았던 사용 사례의 문제를 수정하여, 매핑되지 않은 중간 클래스를 수용하는 것을 포함해 declarative 매핑 클래스가 declarative 기본 클래스 외부의 클래식 매핑 클래스를 상속할 수 있도록 했습니다. 매핑되지 않은 중간 클래스는 이제 올바르게 해석되는 `__abstract__`를 지정할 수 있습니다. 또는 중간 클래스를 표시하지 않은 채로 둘 수도 있으며, 어느 쪽이든 클래식 방식으로 매핑된 기본 클래스가 계층 내에서 감지됩니다. 기존 declarative 계층에 클래식 매핑을 섞어 쓰고 있을 수 있는 기존 시나리오를 예상하여, 주어진 클래스에 대해 여러 매핑된 기본 클래스가 감지되면 이제 오류를 발생시킵니다.

  참고: [#4321](https://www.sqlalchemy.org/trac/ticket/4321)

### sql

- **[sql] [bug]**

  [#3639](https://www.sqlalchemy.org/trac/ticket/3639)와 밀접하게 관련된 문제를 수정했습니다. [`ColumnElement.self_group()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.self_group "sqlalchemy.sql.expression.ColumnElement.self_group")을 사용할 때, 네이티브 불리언이 없는 백엔드의 불리언 컨텍스트에서 렌더링되는 표현식이 이미 암시적으로 불리언 표현식인데도 1/0과 비교되던 문제입니다. 이는 사용자 친화적인 백엔드(MySQL, SQLite)에는 영향을 주지 않지만, Oracle(그리고 아마도 SQL Server)에서는 처리되지 않았습니다. 이제 문을 컴파일할 때 정수 비교를 생성하지 않도록, 표현식이 모든 데이터베이스에서 암시적으로 불리언인지 여부를 추가 검사로 미리 결정합니다.

  참고: [#4320](https://www.sqlalchemy.org/trac/ticket/4320)
- **[sql] [bug]**

  버전 1.1에서 [#3049](https://www.sqlalchemy.org/trac/ticket/3049)의 일부로 SQL 함수의 “over” 메서드에 추가된 range/rows 기능에 맞춰, 빠져 있던 윈도 함수 매개변수 `WithinGroup.over.range_` 및 `WithinGroup.over.rows`를 `WithinGroup.over()` 및 [`FunctionFilter.over()`](../core/sqlelement.md#sqlalchemy.sql.expression.FunctionFilter.over "sqlalchemy.sql.expression.FunctionFilter.over") 메서드에 추가했습니다.

  참고: [#4322](https://www.sqlalchemy.org/trac/ticket/4322)
- **[sql] [bug]**

  상관된 SELECT가 문과 함께 결합될 때, UPDATE 및 DELETE 문의 다중 테이블 지원이 추가 FROM 요소를 상관 대상으로 고려하지 않던 버그를 수정했습니다. 이 변경에는 이제 이러한 문의 WHERE 절에 있는 SELECT 문이 부모 UPDATE/DELETE의 추가 테이블에 자동으로 상관을 시도하거나, [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")를 사용하면 무조건 상관시킨다는 점이 포함됩니다. 그 결과 SELECT 문에 FROM 절이 없게 되면 자동 상관은 오류를 발생시킨다는 점에 유의하세요. 부모 UPDATE/DELETE가 추가 테이블 집합에 동일한 테이블을 지정하면 이제 이런 일이 일어날 수 있으며, 이를 해결하려면 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")를 명시적으로 지정하세요.

  참고: [#4313](https://www.sqlalchemy.org/trac/ticket/4313)

### oracle

- **[oracle] [bug]**

  cx_Oracle 개발자의 조언에 따라, cx_Oracle에서 Integer 데이터 타입은 이제 “int”에 바인딩됩니다. 이전에는 cx_Oracle.NUMBER를 사용하여 cx_Oracle 6.x 시리즈에서 정밀도 손실이 발생했습니다.

  참고: [#4309](https://www.sqlalchemy.org/trac/ticket/4309)

### misc

- **[bug] [py3k]**

  Python 3.8 호환성을 위해 Python 3.3 이상에서 “collections.abc”로부터 “collections”를 임포트하기 시작했습니다. Nathaniel Knight님이 풀 리퀘스트를 제공했습니다.
- **[no_tags]**

  테이블 리플렉션 내에서 SQLite 데이터베이스에 사용되는 “schema” 이름이 스키마 이름을 올바르게 인용하지 않던 문제를 수정했습니다. Phillip Cloud님이 풀 리퀘스트를 제공했습니다.

## 1.2.10

릴리스: July 13, 2018

### orm

- **[orm] [bug]**

  문의 ORDER BY나 GROUP BY에서처럼 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")이 렌더링되는 SQL의 일부로 사용될 때, 같은 이름의 두 열을 배치하면 중복이 제거되던 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 구문의 버그를 수정했습니다.

  참고: [#4295](https://www.sqlalchemy.org/trac/ticket/4295)
- **[orm] [bug]**

  [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 옵션을 문자열 와일드카드와 함께 사용하면 TypeError가 발생하던, [#4287](https://www.sqlalchemy.org/trac/ticket/4287)로 인한 1.2.9의 회귀를 수정했습니다.

  참고: [#4298](https://www.sqlalchemy.org/trac/ticket/4298)

### sql

- **[sql] [bug]**

  [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")을 사용할 때 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 이를 참조하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")보다 먼저 명시적으로 삭제되어, 시퀀스가 해당 테이블의 서버 측 기본값에도 관여하는 경우 문제가 발생하던 버그를 수정했습니다. 이제 서버 측이 아닌 열 기본값 함수를 통해 삭제할 시퀀스를 처리하는 단계는 테이블 자체가 삭제된 후에 호출됩니다.

  참고: [#4300](https://www.sqlalchemy.org/trac/ticket/4300)

## 1.2.9

릴리스: June 29, 2018

### orm

- **[orm] [bug]**

  동일한 기본 클래스를 공유하는 조인 상속 클래스들을 체이닝할 때, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 안에서 여러 조인 요소를 체이닝하면 이전의 왼쪽 항에 올바르게 적응하지 못할 수 있던 문제를 수정했습니다.

  참고: [#3505](https://www.sqlalchemy.org/trac/ticket/3505)
- **[orm] [bug]**

  서브클래스에 걸친 즉시 로드의 경우 너무 짧은 캐시 키가 생성될 수 있던, 베이크드 쿼리의 캐시 키 생성 버그를 수정했습니다. 이로 인해 다형성 “selectin” 로드에서, 또는 지연 로드나 selectin 로드에서도 즉시 로드 쿼리가 비즉시 로드 쿼리 대신 캐시되거나 그 반대가 될 수 있었습니다.

  참고: [#4287](https://www.sqlalchemy.org/trac/ticket/4287)
- **[orm] [bug]**

  내부적으로 사용되는 BakedQuery가 주어진 로더 옵션에 의해 변경되어, 서브클래스 쿼리를 부적절하게 변경할 뿐만 아니라 그 효과가 이후의 쿼리로도 이어지던 새로운 다형성 selectin 로딩의 버그를 수정했습니다.

  참고: [#4286](https://www.sqlalchemy.org/trac/ticket/4286)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 생성자에 직접 전달된 시퀀스가 아닌 엔티티를 단일 요소 시퀀스로 변환하던 문서화되지 않은 동작을 망가뜨린, [#4256](https://www.sqlalchemy.org/trac/ticket/4256)(그 자체가 [#4228](https://www.sqlalchemy.org/trac/ticket/4228)에 대한 회귀 수정)으로 인한 회귀를 수정했습니다. 이 동작은 지원되거나 문서화된 적이 없지만 이미 사용되고 있으므로, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 동작 계약으로 추가되었습니다.

  참고: [#4269](https://www.sqlalchemy.org/trac/ticket/4269)
- **[orm] [bug]**

  1.2의 성능 회귀이면서 “베이크드” 지연 로더와 관련하여 잘못된 결과이기도 했던 문제를 수정했습니다. 이는 원래 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 로더 옵션에서 캐시 키를 생성하는 것과 관련이 있습니다. 여러 옵션에 공통 기본 요소를 사용하는 “분기된” 스타일로 로더 옵션을 구성하면, 동일한 옵션이 캐시 키에 반복적으로 렌더링되어 성능 문제를 일으키고 잘못된 캐시 키도 생성했습니다. 이 문제를 수정했으며, 이러한 “분기된” 옵션이 [`Query.options()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.options "sqlalchemy.orm.Query.options")를 통해 적용될 때 동일한 옵션 객체가 반복해서 적용되지 않도록 성능도 개선했습니다.

  참고: [#4270](https://www.sqlalchemy.org/trac/ticket/4270)

### sql

- **[sql] [bug]**

  리플렉션 중에 열을 재정의하거나 [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")을 사용할 때처럼 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 인덱싱된 열 일부가 새 열로 재정의된 경우, 인덱스가 여전히 대체된 열을 참조하기 때문에 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드가 해당 인덱스를 복사하려고 할 때 실패하던, [#4147](https://www.sqlalchemy.org/trac/ticket/4147)로 인한 1.2의 회귀를 수정했습니다. 이제 복사 로직이 이 조건을 수용합니다.

  참고: [#4279](https://www.sqlalchemy.org/trac/ticket/4279)

### mysql

- **[mysql] [bug]**

  퍼센트 기호의 이중화를 해제할 필요가 없는 mysql-connector-python 방언에서 퍼센트 기호가 이중화되던 문제를 수정했습니다. 또한 mysql- connector-python 드라이버는 cursor.description에서 열 이름을 전달하는 방식이 일관되지 않으므로, 무작위로 때때로 바이트가 되는 이 값들을 필요한 경우에만 조건부로 유니코드로 디코딩하는 우회용 디코더를 추가했습니다. mysql-connector-python에 대한 테스트 지원도 개선했지만, 이 드라이버에는 아직 해결되지 않은 유니코드 문제가 계속 남아 있다는 점에 유의해야 합니다.
- **[mysql] [bug]**

  MySQL 8.0은 테이블 정의 문자열에서 ASC 또는 DESC 정보를 반환하는 지원을 도입했기 때문에, 인덱싱된 열 지정에 ASC 또는 DESC가 포함된 인덱스가 MySQL 8.0에서 올바르게 리플렉션되지 않던 인덱스 리플렉션의 버그를 수정했습니다.

  참고: [#4293](https://www.sqlalchemy.org/trac/ticket/4293)
- **[mysql] [bug]**

  연결 시의 추가적인 “unicode returns” 검사가 “utf8” 문자 집합을 명시적으로 사용하던, MySQLdb 방언과 PyMySQL 같은 변형의 버그를 수정했습니다. MySQL 8.0에서 이는 utf8mb4를 사용해야 한다는 경고를 내보냅니다. 이제 utf8mb4에 해당하는 것으로 대체되었습니다. MySQL 방언의 모든 예제에서 utf8mb4를 지정하도록 문서도 업데이트했습니다. utf8mb3 문자 집합과 데이터베이스를 사용하도록(utf8mb4에는 일부 예외 상황에서 콜레이션 문제가 있는 것으로 보입니다), 그리고 explicit_defaults_for_timestamp 같은 MySQL 8.0의 구성 기본값 변경과 유효하지 않은 MyISAM 인덱스에 대해 발생하는 새로운 오류를 지원하도록 테스트 스위트에 추가 변경을 적용했습니다.

  참고: [#4283](https://www.sqlalchemy.org/trac/ticket/4283)
- **[mysql] [bug]**

  이제 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구문은 MySQL이 UPDATE..FROM에서 지원하는 대로 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 수용합니다. 이 구문은 이미 비슷한 목적으로 별칭 객체를 받고 있었으므로, 테이블이 아닌 대상에 대한 UPDATE 기능은 이미 암시되어 있었고 이에 따라 추가되었습니다.

  참고: [#3645](https://www.sqlalchemy.org/trac/ticket/3645)

### sqlite

- **[sqlite] [bug]**

  SQLite 3.24가 TypeReflectionTest의 사용과 충돌하는 새 예약어를 추가하면서 생긴 테스트 스위트의 문제를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  서로 다른 스키마에 있는 같은 이름의 두 테이블이 같은 이름의 기본 키 제약 조건을 가질 때, 그 테이블 중 하나를 참조하는 외래 키 제약 조건의 열이 중복되어 오류를 일으키던 MSSQL 리플렉션의 버그를 수정했습니다. Sean Dunn님이 풀 리퀘스트를 제공했습니다.

  참고: [#4288](https://www.sqlalchemy.org/trac/ticket/4288)
- **[mssql] [bug] [py3k]**

  ”sys.dm_exec_sessions” 또는 “sys.dm_pdw_nodes_exec_sessions” 뷰가 없는 비표준 SQL server 데이터베이스에 대해 실행하여 격리 수준을 가져오지 못할 때, UnboundLocalError로 인해 오류 발생 자체가 실패하던 Python 3에서의 SQL Server 방언 문제를 수정했습니다.

  참고: [#4273](https://www.sqlalchemy.org/trac/ticket/4273)

### oracle

- **[oracle] [feature]**

  현재 cx_Oracle 방언만 사용하는 새 이벤트 `DialectEvents.setiputsizes()`를 추가했습니다. 이 이벤트는 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 DBAPI별 타입 객체에 대응시키는 딕셔너리를 전달하며, 이 타입 객체들은 매개변수 이름으로 변환된 후 cx_Oracle `cursor.setinputsizes()` 메서드에 전달됩니다. 이로써 setinputsizes 과정을 들여다볼 수 있을 뿐만 아니라, 이 메서드에 전달되는 데이터 타입에 대한 동작도 변경할 수 있습니다.

  더 보기

  [setinputsizes를 사용한 cx_Oracle 데이터 바인딩 성능의 세밀한 제어](../dialects/oracle.md#cx-oracle-setinputsizes)

  참고: [#4290](https://www.sqlalchemy.org/trac/ticket/4290)
- **[oracle] [bug] [mysql]**

  Oracle과 MySQL 방언에서 CTE가 있는 INSERT FROM SELECT를 수정했습니다. 다른 데이터베이스에서 일반적인 것처럼 CTE가 전체 문 위에 배치되고 있었지만, Oracle과 MariaDB 10.2는 CTE가 “INSERT” 부분 아래에 있기를 요구합니다. Oracle과 MySQL 방언은 UPDATE 또는 DELETE 문 안의 서브쿼리에 CTE가 적용될 때는 아직 작동하지 않는다는 점에 유의하세요. CTE가 여전히 서브쿼리 안이 아닌 맨 위에 적용되기 때문입니다.

  참고: [#4275](https://www.sqlalchemy.org/trac/ticket/4275)

### misc

- **[feature] [ext]**

  관계를 지연 로드하기 위해 이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하고 있는 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")로 채워지는 새 어트리뷰트 [`Query.lazy_loaded_from`](../orm/queryguide/query.md#sqlalchemy.orm.Query.lazy_loaded_from "sqlalchemy.orm.Query.lazy_loaded_from")을 추가했습니다. 그 근거는 이것이 수평 샤딩 기능이 사용할 힌트 역할을 하여, id_chooser() 안에서 해당 상태의 ID 토큰을 쿼리에 사용할 기본 ID 토큰으로 쓸 수 있다는 것입니다.

  참고: [#4243](https://www.sqlalchemy.org/trac/ticket/4243)
- **[bug] [py3k]**

  inspect.formatargspec()은 사용 중단되었고 Python 3.7.0부터 경고를 내보내므로, 이를 Python 표준 라이브러리에서 복사한 벤더링된 버전으로 교체했습니다.

  참고: [#4291](https://www.sqlalchemy.org/trac/ticket/4291)

## 1.2.8

릴리스: May 28, 2018

### orm

- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 전달된 `query_cls` 콜러블이 임의의 콜러블이 아니라 클래스 메서드를 사용할 수 있는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 서브클래스로 가정되던, 그 자체가 1.2 수준 회귀를 수정하던 [#4228](https://www.sqlalchemy.org/trac/ticket/4228)로 인한 1.2.7의 회귀를 수정했습니다. 특히 dogpile 캐싱 예제는 `query_cls`를 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 서브클래스가 아닌 함수로 보여 줍니다.

  참고: [#4256](https://www.sqlalchemy.org/trac/ticket/4256)
- **[orm] [bug]**

  지연 로드에서 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 _params를 변경하는 사용자 정의 `MapperOption`을 사용할 수 없던, 버전 1.0에서 발생한 오래된 회귀를 수정했습니다. 지연 로더 자체가 해당 매개변수를 덮어썼기 때문입니다. 이는 위키의 “temporal range” 예제에 적용됩니다. 다만 ID 맵에 이미 로드된 객체와 연관된 매퍼 옵션을 다시 쓰려면 이제 [`Query.populate_existing()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing") 메서드가 필요하다는 점에 유의하세요.

  이 변경의 일부로, `MapperOption._generate_cache_key()` 메서드를 구현하지 않는 한 사용자 정의 `MapperOption`은 이제 대상 객체와 관련된 지연 로더가 기본적으로 베이크드가 아닌 쿼리를 사용하게 합니다. 특히 이는 dogpile.cache “advanced” 예제를 사용할 때 베이크드 쿼리 로더와의 비호환성 때문에 캐시된 결과를 반환하지 않고 대신 SQL을 내보내던 회귀 하나를 고칩니다. 이 변경으로 여러 릴리스 동안 dogpile 예제에 포함되어 온 `RelationshipCache` 옵션은 “베이크드” 쿼리를 완전히 비활성화합니다. dogpile 예제도 이슈 [#4258](https://www.sqlalchemy.org/trac/ticket/4258)의 일부로 이 두 문제를 모두 피하도록 현대화되었다는 점에 유의하세요.

  참고: [#4128](https://www.sqlalchemy.org/trac/ticket/4128)
- **[orm] [bug]**

  새로운 `Result.with_post_criteria()` 메서드가 서브쿼리 즉시 로더와 올바르게 상호 작용하지 않아, 포함된 서브쿼리 즉시 로더에 “post criteria”가 적용되지 않던 버그를 수정했습니다. post criteria 기능이 이제 지연 로더에서 사용된다는 점에서 이는 [#4128](https://www.sqlalchemy.org/trac/ticket/4128)과 관련이 있습니다.
- **[orm] [bug]**

  지연 로더와 일부 즉시 관계 로더에서 기본적으로 사용되는 “베이크드” 쿼리 시스템을 수용하는 새 구조를 포함하도록 dogpile.caching 예제를 업데이트했습니다. dogpile.caching “relationship_caching” 및 “advanced” 예제도 [#4256](https://www.sqlalchemy.org/trac/ticket/4256) 때문에 망가져 있었습니다. 여기의 문제는 [#4128](https://www.sqlalchemy.org/trac/ticket/4128)의 수정으로도 우회됩니다.

  참고: [#4258](https://www.sqlalchemy.org/trac/ticket/4258)

### engine

- **[engine] [bug]**

  둘러싸는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 대해 명시적 트랜잭션이 열린 상태에서(예: 롤백이나 커밋 없이 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출하거나, [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")으로 선언된 트랜잭션을 먼저 닫지 않고 [`Connection.close()`](../core/connections.md#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close")를 호출하는 경우) 연결 풀의 “reset on return” 시퀀스 중에 연결 끊김 오류가 발생하면, 이중 체크인이 일어나 같은 연결의 동시 체크아웃으로 이어질 수 있던 연결 풀 문제를 수정했습니다. 이제 이중 체크인 조건은 단언문으로 전반적으로 방지되며, 특정 이중 체크인 시나리오도 수정되었습니다.

  참고: [#4252](https://www.sqlalchemy.org/trac/ticket/4252)
- **[engine] [bug]**

  Python 3 딕셔너리 keys()가 사용하는 키 뷰를 저장한 결과로, 문 실행에 사용된 매개변수 딕셔너리의 값이 “컴파일된 캐시”에 의해 계속 참조되던 참조 누수 문제를 수정했습니다. Olivier Grisel님이 풀 리퀘스트를 제공했습니다.

### sql

- **[sql] [bug]**

  리터럴 값을 SQL 표현식 값으로 해석할 때 사용되는 “ambiguous literal” 오류 메시지가 튜플 값을 만나면 메시지를 제대로 포맷하지 못하던 문제를 수정했습니다. Miguel Ventura님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  SQL Server “BIT” 타입을 “네이티브 불리언”으로 간주하던, [#4061](https://www.sqlalchemy.org/trac/ticket/4061)로 인한 1.2 회귀를 수정했습니다. 그 목표는 열에 CHECK 제약 조건을 생성하지 않는 것이었습니다. 그러나 더 큰 문제는 BIT 값이 true/false 상수처럼 동작하지 않으며, 예를 들어 “WHERE <column>”처럼 독립된 표현식으로 해석될 수 없다는 것입니다. 이제 SQL Server 방언은 다시 네이티브 불리언이 아닌 것으로 돌아가지만, 여전히 CHECK 제약 조건 생성을 피하는 추가 플래그를 가집니다.

  참고: [#4250](https://www.sqlalchemy.org/trac/ticket/4250)

### oracle

- **[oracle] [bug]**

  이제 Oracle BINARY_FLOAT 및 BINARY_DOUBLE 데이터 타입은 NaN 값을 지원하기 위해 cx_Oracle.setinputsizes()에 참여하여 NATIVE_FLOAT를 전달합니다. 또한 [`BINARY_FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.BINARY_FLOAT "sqlalchemy.dialects.oracle.BINARY_FLOAT"), [`BINARY_DOUBLE`](../dialects/oracle.md#sqlalchemy.dialects.oracle.BINARY_DOUBLE "sqlalchemy.dialects.oracle.BINARY_DOUBLE") 및 `DOUBLE_PRECISION`은 10진수가 아닌 부동 소수점 데이터 타입이므로 이제 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")의 서브클래스입니다. 이 데이터 타입들은 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")가 이미 하는 것과 마찬가지로 이미 [`Float.asdecimal`](../core/type_basics.md#sqlalchemy.types.Float.params.asdecimal "sqlalchemy.types.Float") 플래그의 기본값을 False로 하고 있었습니다.

  참고: [#4264](https://www.sqlalchemy.org/trac/ticket/4264)
- **[oracle] [bug]**

  [`BINARY_FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.BINARY_FLOAT "sqlalchemy.dialects.oracle.BINARY_FLOAT"), [`BINARY_DOUBLE`](../dialects/oracle.md#sqlalchemy.dialects.oracle.BINARY_DOUBLE "sqlalchemy.dialects.oracle.BINARY_DOUBLE") 데이터 타입의 리플렉션 기능을 추가했습니다.
- **[oracle] [bug]**

  [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 타입이 사용될 때 cx_Oracle.NUMERIC 타입이 setinputsizes()에 설정되도록 Oracle 방언을 변경했습니다. SQLAlchemy 1.1 및 이전 버전에서는 모든 숫자 타입에 대해 무조건 cx_Oracle.NUMERIC이 전달되었으며, 1.2에서는 더 나은 숫자 정밀도를 위해 이것이 제거되었습니다. 그러나 정수의 경우 일부 데이터베이스/클라이언트 설정에서 불리언 값 True/False를 정수로 강제 변환하지 못하여, SQLAlchemy 1.2를 사용할 때 회귀 동작이 발생합니다. 전반적으로 setinputsizes 로직에는 앞으로 훨씬 더 많은 유연성이 필요할 것으로 보이며, 이것은 그 시작입니다.

  참고: [#4259](https://www.sqlalchemy.org/trac/ticket/4259)

### tests

- **[tests] [bug]**

  외부 방언이 `server_version_info`에 대해 `None`을 반환하면 제외 로직이 `AttributeError`를 발생시키던 테스트 스위트의 버그를 수정했습니다.

  참고: [#4249](https://www.sqlalchemy.org/trac/ticket/4249)

### misc

- **[bug] [ext]**

  수평 샤딩 확장은 이제 객체 새로 고침, 열 기반 지연 로드 또는 만료 해제 연산이 일어날 때 [#4137](https://www.sqlalchemy.org/trac/ticket/4137)의 일부로 ORM ID 키에 추가된 ID 토큰을 사용합니다. 객체가 어느 “샤드”에서 비롯되었는지 알고 있으므로 새로 고칠 때 이 값을 사용하며, 이로써 어차피 이 객체의 ID와 일치하지 않는 다른 샤드에 대한 쿼리를 피합니다.

  참고: [#4247](https://www.sqlalchemy.org/trac/ticket/4247)
- **[bug] [ext]**

  다른 매퍼를 사용한 결과로 [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")를 호출할 수 있는 다른 스레드가 있는 다중 스레드 컨텍스트에서 automap [`AutomapBase.prepare()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 사용하면 발생할 수 있던 경쟁 조건을 수정했습니다. 완료되지 않은 automap의 매핑 작업은 [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 단계에 끌려 들어가 오류로 이어지는 데 특히 민감합니다.

  참고: [#4266](https://www.sqlalchemy.org/trac/ticket/4266)

## 1.2.7

릴리스: April 20, 2018

### orm

- **[orm] [bug]**

  관련 다대일 요소를 ID 맵에서 검색할 때 새로운 “identity_token” 요소가 지연 로드 연산의 범위 내에서 올바르게 고려되지 않던, 샤딩된 쿼리 기능의 1.2 회귀를 수정했습니다. 새 동작에서는 ID 맵에서 가져올 가장 적절한 ID 키를 결정하기 위해 “id_chooser”를 사용할 수 있습니다. 이를 위해 1.2의 “identity_token” 방식을 일부 리팩터링하면서 `ShardedQuery`의 구현에 약간의 변경이 생겼으며, 이 클래스에서 파생된 다른 클래스는 이를 유의해야 합니다.

  참고: [#4228](https://www.sqlalchemy.org/trac/ticket/4228)
- **[orm] [bug]**

  단일 상속 서브클래스에 대한 별칭 엔티티를 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드와 함께 사용하면 별칭이 없는 테이블이 쿼리에 섞여 SQL이 렌더링되어 카티션 곱을 일으키던 단일 상속 로딩의 문제를 수정했습니다. 특히 이는 단일 상속 서브클래스에 대해 새로운 “selectin” 로더를 사용할 때 영향을 주었습니다.

  참고: [#4241](https://www.sqlalchemy.org/trac/ticket/4241)

### sql

- **[sql] [bug]**

  PostgreSQL과 Oracle에서처럼 명시적 시퀀스와 “inline” 생성도 사용하는 INSERT 문을 “literal_binds” 옵션으로 컴파일할 때, 시퀀스 처리 루틴에서 추가 키워드 인수를 수용하지 못하던 문제를 수정했습니다.

  참고: [#4231](https://www.sqlalchemy.org/trac/ticket/4231)

### postgresql

- **[postgresql] [feature]**

  테이블 이름을 OID 값으로 캐스팅하는 데 도움을 주는 새 PG 타입 [`REGCLASS`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.REGCLASS "sqlalchemy.dialects.postgresql.REGCLASS")를 추가했습니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  참고: [#4160](https://www.sqlalchemy.org/trac/ticket/4160)
- **[postgresql] [bug]**

  DATERANGE 같은 PostgreSQL “range” 데이터 타입에 대한 특수한 “같지 않음” 연산자가 Python `None` 값과 비교될 때 “IS NOT NULL”을 렌더링하지 못하던 버그를 수정했습니다.

  참고: [#4229](https://www.sqlalchemy.org/trac/ticket/4229)

### mssql

- **[mssql] [bug]**

  SQL Server의 스키마 간 외래 키를 리플렉션하는 데 사용되는 쿼리가 기준을 잘못 제한하던, [#4060](https://www.sqlalchemy.org/trac/ticket/4060)으로 인한 1.2 회귀를 수정했습니다.

  참고: [#4234](https://www.sqlalchemy.org/trac/ticket/4234)

### oracle

- **[oracle] [bug]**

  Oracle NUMBER 데이터 타입은 정밀도가 NULL이고 스케일이 0이면 INTEGER로 리플렉션됩니다. Oracle의 테이블에서 리플렉션할 때 INTEGER 값이 이런 식으로 반환되기 때문입니다. Kent Bower님이 풀 리퀘스트를 제공했습니다.

## 1.2.6

릴리스: March 30, 2018

### orm

- **[orm] [bug]**

  다른 이름의 어트리뷰트로 설정된 비기본 매퍼가 있는 클래스와 함께 [`Mutable.associate_with()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.associate_with "sqlalchemy.ext.mutable.Mutable.associate_with") 또는 [`Mutable.as_mutable()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")을 사용하면 어트리뷰트 오류가 발생하던 버그를 수정했습니다. 비기본 매퍼는 영속화에 사용되지 않으므로, 이제 mutable 확장은 계측 단계에서 비기본 매퍼를 제외합니다.

  참고: [#4215](https://www.sqlalchemy.org/trac/ticket/4215)

### engine

- **[engine] [bug]**

  이전 “connect” 핸들러가 예외를 발생시킨 경우, 모든 “connect” 이벤트 핸들러가 호출되지 않은 채로 연결이 풀에 존재할 수 있던 연결 풀의 버그를 수정했습니다. 트랜잭션 격리를 설정하는 것처럼 방언 자체에도 SQL을 내보내는 connect 핸들러가 있으며, 데이터베이스가 사용할 수 없는 상태이면서도 연결은 허용하는 경우 이 핸들러가 실패할 수 있다는 점에 유의하세요. 이제 connect 핸들러 중 하나라도 실패하면 먼저 연결을 무효화합니다.

  참고: [#4225](https://www.sqlalchemy.org/trac/ticket/4225)

### sql

- **[sql] [bug]**

  [`CTE.alias()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.alias "sqlalchemy.sql.expression.CTE.alias") 메서드가 호출된 후 자기 자신을 참조하는 CTE가 자신을 올바르게 참조하지 못하던, 버전 1.2.5의 [#4204](https://www.sqlalchemy.org/trac/ticket/4204)에 대한 이전 수정에서 발생한 회귀를 수정했습니다.

  참고: [#4204](https://www.sqlalchemy.org/trac/ticket/4204)

### postgresql

- **[postgresql] [feature]**

  ”postgresql_partition_by”를 사용하여 PostgreSQL 테이블 정의에서 “PARTITION BY” 지원을 추가했습니다. Vsevolod Solovyov님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  방언이 이 값으로 튜플-숫자 비교를 수행하므로, pyodbc의 SQL Server 버전 감지가 정수가 아닌 것을 걸러 내고 숫자 토큰만 허용하도록 조정했습니다. 어차피 알려진 모든 SQL Server / pyodbc 드라이버에서 이는 보통 참입니다.

  참고: [#4227](https://www.sqlalchemy.org/trac/ticket/4227)

### oracle

- **[oracle] [bug]**

  지원되는 최소 cx_Oracle 버전은 5.2(2015년 6월)입니다. 이전에는 방언이 버전 5.0을 기준으로 단언했지만, 1.2.2부터 5.2에서야 등장한 일부 심볼을 사용하고 있습니다.

  참고: [#4211](https://www.sqlalchemy.org/trac/ticket/4211)

### misc

- **[bug] [declarative]**

  매핑되지 않은 declarative mixin에서 호출할 때, `@declared_attr` 메서드로 이름 지어진 `__table_args__`, `__mapper_args__`를 호출하면 내보내던 경고를 제거했습니다. 매핑된 클래스에서 이러한 메서드 중 하나를 재정의할 때는 이들을 직접 호출하는 것이 사용할 접근 방식으로 문서화되어 있습니다. 일반 어트리뷰트 이름에 대해서는 여전히 경고를 내보냅니다.

  참고: [#4221](https://www.sqlalchemy.org/trac/ticket/4221)

## 1.2.5

릴리스: March 6, 2018

### orm

- **[orm] [feature]**

  새 기능 [`Query.only_return_tuples()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.only_return_tuples "sqlalchemy.orm.Query.only_return_tuples")를 추가했습니다. 쿼리가 단일 엔티티를 대상으로 하더라도 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 무조건 키가 있는 튜플 객체를 반환하게 합니다. Eric Atkin님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  관계 지연 로더에서 다형성 객체의 일부를 부분적으로 로드해야 할 때, 로드 내에 “empty IN” 조건이 생겨 “inline” 형태의 “IN”에서 오류를 발생시키던 새로운 “polymorphic selectin” 로딩의 버그를 수정했습니다.

  참고: [#4199](https://www.sqlalchemy.org/trac/ticket/4199)
- **[orm] [bug]**

  [`QueryableAttribute.of_type()`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute.of_type "sqlalchemy.orm.QueryableAttribute.of_type") 메서드를 사용할 때 일반적인 것처럼 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체를 포함하는 매퍼 옵션을 피클할 수 없던 1.2 회귀를 수정했습니다. 1.1의 동작은 경로에서 별칭 클래스 객체를 생략하는 것이었으므로 이 동작이 복원되었습니다.

  참고: [#4209](https://www.sqlalchemy.org/trac/ticket/4209)

### sql

- **[sql] [bug]**

  ORM 내에서 자주 일어나고 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 메서드를 사용할 때도 일어나는 “clone” 연산 중에 별칭이 지정된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 자신을 올바르게 복사하지 못하던, [#4204](https://www.sqlalchemy.org/trac/ticket/4204)와 같은 맥락의 :class:.`CTE` 구문 버그를 수정했습니다.

  참고: [#4210](https://www.sqlalchemy.org/trac/ticket/4210)
- **[sql] [bug]**

  FROM 절에 CTE에 대한 참조가 둘 이상 있으면 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")로도 변환된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 “ctename AS aliasname” 절을 적절히 렌더링하지 못하던 CTE 렌더링의 버그를 수정했습니다.

  참고: [#4204](https://www.sqlalchemy.org/trac/ticket/4204)
- **[sql] [bug]**

  값에 대한 바인드 매개변수 프로세서가 전혀 작동하지 않던 새로운 “expanding IN parameter” 기능의 버그를 수정했습니다. ENUM 값이 작동하지 않는 것을 포함하여 이 상당히 기본적인 사례를 테스트가 다루지 못했습니다.

  참고: [#4198](https://www.sqlalchemy.org/trac/ticket/4198)

### postgresql

- **[postgresql] [bug] [py3k]**

  [#4006](https://www.sqlalchemy.org/trac/ticket/4006)에서 처음 도입된 PostgreSQL COLLATE / ARRAY 조정에서, Python 3.7 정규 표현식의 새 동작 때문에 수정이 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.18

  참고: [#4208](https://www.sqlalchemy.org/trac/ticket/4208)

### mysql

- **[mysql] [bug]**

  MySQL 방언은 이제 올바른 버전 정보를 돌려받도록 서버에 명시적으로 `SELECT @@version`을 사용해 서버 버전을 쿼리합니다. MaxScale 같은 프록시 서버가 DBAPI의 connection.server_version 값에 전달되는 값을 방해하므로 이 방법은 더 이상 신뢰할 수 없습니다.

  This change is also **backported** to: 1.1.18

  참고: [#4205](https://www.sqlalchemy.org/trac/ticket/4205)

## 1.2.4

릴리스: February 22, 2018

### orm

- **[orm] [bug]**

  기반 테이블에 대해 버전 관리 열도 사용하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`alias()`](../core/selectable.md#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias")에 대한 매핑이, [#3673](https://www.sqlalchemy.org/trac/ticket/3673)의 일부로 추가된 검사 때문에 실패하던 ORM 버전 관리 기능의 1.2 회귀를 수정했습니다.

  참고: [#4193](https://www.sqlalchemy.org/trac/ticket/4193)

### engine

- **[engine] [bug]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 `OptionEngine`과 관련된 이벤트 시스템의 변경이 이벤트 제거를 수용하지 않아 클래스 수준에서 호출될 때 `AttributeError`를 발생시키던, [#4181](https://www.sqlalchemy.org/trac/ticket/4181)의 수정으로 인한 1.2.3의 회귀를 수정했습니다.

  참고: [#4190](https://www.sqlalchemy.org/trac/ticket/4190)

### sql

- **[sql] [bug]**

  주어진 이름이 대소문자를 구분하거나 달리 인용이 필요한 경우 CTE 표현식의 이름이나 별칭 이름이 인용되지 않던 버그를 수정했습니다. Eric Atkin님이 풀 리퀘스트를 제공했습니다.

  참고: [#4197](https://www.sqlalchemy.org/trac/ticket/4197)

## 1.2.3

릴리스: February 16, 2018

### orm

- **[orm] [feature]**

  [`set_attribute()`](../orm/session_api.md#sqlalchemy.orm.attributes.set_attribute "sqlalchemy.orm.attributes.set_attribute") 함수에 새 인수 [`set_attribute.initiator`](../orm/session_api.md#sqlalchemy.orm.attributes.set_attribute.params.initiator "sqlalchemy.orm.attributes.set_attribute")를 추가하여, 리스너 함수에서 받은 이벤트 토큰을 이후의 set 이벤트로 전파할 수 있도록 했습니다.
- **[orm] [bug]**

  부모 객체는 삭제되었지만 종속 객체는 삭제되지 않은 경우 UPDATE를 내보내던 post_update 기능의 문제를 수정했습니다. 이 문제는 오랫동안 존재했지만, 1.2부터 post_update에 대해 일치하는 행을 단언하므로 오류가 발생하고 있었습니다.

  This change is also **backported** to: 1.1.16

  참고: [#4187](https://www.sqlalchemy.org/trac/ticket/4187)
- **[orm] [bug]**

  버전 1.2.2와 1.1.15에 영향을 준 이슈 [#4116](https://www.sqlalchemy.org/trac/ticket/4116)의 수정으로 인한 회귀를 수정했습니다. 이 회귀는 일부 선언적 믹스인/상속 상황에서, 그리고 연관 프록시를 매핑되지 않은 클래스에서 접근하는 경우에 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")의 “소유 클래스”를 `NoneType` 클래스로 잘못 계산하는 영향이 있었습니다. “소유자 파악” 로직은 클래스나 서브클래스에 할당된 전체 매퍼 계층 구조를 탐색해 (올바르기를 바라는) 일치 항목을 판단하는 심층 루틴으로 대체되었으며, 일치 항목이 없으면 소유자를 할당하지 않습니다. 이제 매핑되지 않은 인스턴스에 대해 프록시를 사용하면 예외가 발생합니다.

  This change is also **backported** to: 1.1.16

  참고: [#4185](https://www.sqlalchemy.org/trac/ticket/4185)
- **[orm] [bug]**

  [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체가 번들이 나타내는 기본 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체(있는 경우)를 올바르게 보고하지 않던 버그를 수정했습니다. 이 문제의 직접적인 부수 효과는 새로운 selectinload 로더 전략이 수평 샤딩 확장과 함께 작동하지 않는다는 것이었습니다.

  참고: [#4175](https://www.sqlalchemy.org/trac/ticket/4175)
- **[orm] [bug]**

  형제 클래스의 매핑된 어트리뷰트와 이름이 같은 하이브리드 프로퍼티 등의 사용자 정의 어트리뷰트가, 매퍼에 의해 인스턴스 수준에서 접근할 수 없는 것으로 덮어써지던 구체(concrete) 상속 매핑의 버그를 수정했습니다. 또한 매퍼 구성 단계 중에 사용자가 바인딩한 디스크립터가 클래스 수준에서 암시적으로 호출되지 않도록 했습니다.

  참고: [#4188](https://www.sqlalchemy.org/trac/ticket/4188)
- **[orm] [bug]**

  [`reconstructor()`](../orm/mapping_api.md#sqlalchemy.orm.reconstructor "sqlalchemy.orm.reconstructor") 이벤트 도우미를 매핑된 클래스의 `__init__()` 메서드에 적용하면 인식되지 않던 버그를 수정했습니다.

  참고: [#4178](https://www.sqlalchemy.org/trac/ticket/4178)

### engine

- **[engine] [bug]**

  [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드를 사용할 때 클래스 수준에서 `Engine`과 연관된 이벤트가 이중으로 처리되던 버그를 수정했습니다. 이를 위해 준비공개 클래스 `OptionEngine`은 더 이상 클래스 수준에서 이벤트를 직접 받지 않으며 오류를 발생시킵니다. 이 클래스는 부모 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 클래스 수준 이벤트를 전파하기만 합니다. 인스턴스 수준 이벤트는 이전처럼 계속 작동합니다.

  참고: [#4181](https://www.sqlalchemy.org/trac/ticket/4181)
- **[engine] [bug]**

  이제 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체에서 쿼리 키를 여러 번 지정할 수 있으며, 그 값들은 리스트로 합쳐집니다. 이는 “plugin”을 여러 번 전달할 수 있다고 문서화된 [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 플러그인 기능을 지원하기 위한 것입니다. 또한 새로운 [`create_engine.plugins`](../core/engines.md#sqlalchemy.create_engine.params.plugins "sqlalchemy.create_engine") 매개변수를 사용하여 URL 외부에서 플러그인 이름을 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달할 수 있습니다.

  참고: [#4170](https://www.sqlalchemy.org/trac/ticket/4170)

### sql

- **[sql] [feature]**

  Python pep-435 스타일의 열거형 객체를 사용할 때 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이 열거형의 키 대신 값을 영속화하도록 지원을 추가했습니다. 사용자는 영속화할 문자열 값을 반환하는 콜러블 함수를 제공합니다. 이로써 문자열이 아닌 값에 대한 열거형도 값으로 영속화할 수 있습니다. Jon Snyder님이 풀 리퀘스트를 제공했습니다.

  참고: [#3906](https://www.sqlalchemy.org/trac/ticket/3906)
- **[sql] [bug]**

  둘 이상의 키가 같은 값을 참조할 때 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입이 enum “별칭”을 올바르게 처리하지 못하던 버그를 수정했습니다. Daniel Knell님이 풀 리퀘스트를 제공했습니다.

  참고: [#4180](https://www.sqlalchemy.org/trac/ticket/4180)

### postgresql

- **[postgresql] [bug]**

  psycopg2 드라이버에서 “연결 끊김” 시나리오를 트리거하는 메시지 목록에 “SSL SYSCALL error: Operation timed out”을 추가했습니다. André Cruz님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.16
- **[postgresql] [bug]**

  PostgreSQL 방언이 “자동 커밋”을 트리거하는 키워드로 허용하는 키워드 목록에 “TRUNCATE”를 추가했습니다. Jacob Hayes님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.16

### sqlite

- **[sqlite] [bug]**

  플랫폼에 pysqlite2와 sqlite3가 모두 설치되어 있지 않을 때 발생하는 임포트 오류를 수정하여, 실제 실패 양상이 아닌 pysqlite2 오류가 아니라 sqlite3 관련 임포트 오류가 발생하도록 했습니다. Robin님이 풀 리퀘스트를 제공했습니다.

### oracle

- **[oracle] [feature]**

  외래 키의 ON DELETE 옵션이 이제 Oracle 리플렉션에 포함됩니다. Oracle은 ON UPDATE 캐스케이드를 지원하지 않습니다. Miroslav Shubernetskiy님이 풀 리퀘스트를 제공했습니다.
- **[oracle] [bug]**

  pre_ping 및 기타 기능에서 사용하는 cx_Oracle 연결 끊김 감지의 버그를 수정했습니다. 오류가 숫자 오류 코드를 포함하는 DatabaseError로 발생할 수 있지만, 이전에는 이 경우 연결 끊김 코드를 확인하지 않았습니다.

  참고: [#4182](https://www.sqlalchemy.org/trac/ticket/4182)

### tests

- **[tests] [bug]**

  Python 2.7 동작을 확인하는 것으로 생각했던 1.2의 추가 테스트가 실제로는 Python 2.7.8부터의 동작만 확인하는 것으로 밝혀졌습니다. Python 버그 #8743은 여전히 Python 2.7.7 및 이전 버전의 집합 비교에 영향을 주므로, AssociationSet과 관련된 해당 테스트는 더 이상 이러한 이전 Python 2.7 버전에서 실행되지 않습니다.

  참고: [#3265](https://www.sqlalchemy.org/trac/ticket/3265)

### misc

- **[bug] [pool]**

  사용자 정의 [`DisconnectionError`](../core/exceptions.md#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")나 1.2에서 출시된 “pre_ping” 기능의 결과로 새로 고친 뒤 획득한 연결이, weakref 정리로(예: 앞단 객체가 가비지 컬렉션되어) 풀에 반환되면 올바르게 재설정되지 않던 꽤 심각한 연결 풀 버그를 수정했습니다. weakref가 이전에 무효화된 DBAPI 연결을 여전히 참조하고 있어 재설정 작업이 그 연결에 잘못 호출되었습니다. 이로 인해 로그에 스택 트레이스가 남고 재설정되지 않은 연결이 풀에 체크인되어 잠금 문제를 일으킬 수 있었습니다.

  This change is also **backported** to: 1.1.16

  참고: [#4184](https://www.sqlalchemy.org/trac/ticket/4184)

## 1.2.2

릴리스: January 24, 2018

### orm

- **[orm] [bug]**

  대량 할당이 객체를 새 소유자에게 할당할 때 backref가 이전 소유자에서 객체를 제거하지 못하던, 새로운 bulk_replace 이벤트와 관련된 1.2 회귀를 수정했습니다.

  참고: [#4171](https://www.sqlalchemy.org/trac/ticket/4171)

### mysql

- **[mysql] [bug]**

  인용 처리를 위해 MySQL 방언에 MySQL 8.0 예약어를 더 추가했습니다. Riccardo Magliocchetti님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  ODBC / MSSQL 서버에서 연결 끊김으로 간주되는 오류 코드 목록에 ODBC 오류 코드 10054를 추가했습니다.

  참고: [#4164](https://www.sqlalchemy.org/trac/ticket/4164)

### oracle

- **[oracle] [bug]**

  이제 cx_Oracle 방언은 SQLAlchemy에서 sqltypes.Unicode()에 해당하는 NVARCHAR2 데이터 타입이 사용될 때 무조건 cx_Oracle.NCHAR로 setinputsizes()를 호출합니다. cx_Oracle의 저자에 따르면, 이로써 NLS_NCHAR_CHARACTERSET 설정과 관계없이 Oracle 클라이언트 내에서 올바른 변환이 이루어집니다.

  참고: [#4163](https://www.sqlalchemy.org/trac/ticket/4163)

## 1.2.1

릴리스: January 15, 2018

### orm

- **[orm] [bug]**

  중첩 트랜잭션이나 하위 트랜잭션의 롤백 중에 제거되고 기본 키도 변경된 객체가 세션에서 올바르게 제거되지 않아 이후 세션을 사용할 때 문제를 일으키던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.16

  참고: [#4151](https://www.sqlalchemy.org/trac/ticket/4151)
- **[orm] [bug]**

  Load / _UnboundLoad 객체(예: 로더 옵션)의 피클 형식이 변경되어, 이를 처리하려는 시도가 있었음에도 레거시 형식에서 받은 객체에 대해 `__setstate__()`가 UnboundLocalError를 발생시키던 회귀를 수정했습니다. 이것이 작동하도록 보장하기 위해 이제 테스트가 추가되었습니다.

  참고: [#4159](https://www.sqlalchemy.org/trac/ticket/4159)
- **[orm] [bug]**

  of_type이 있는 로더 옵션을 사용하는 쿼리가 관련 없는 경로의 지연 로드를 TypeError로 실패하게 하던, [#3954](https://www.sqlalchemy.org/trac/ticket/3954)의 새로운 지연 로드 캐싱 방식으로 인한 회귀를 수정했습니다.

  참고: [#4153](https://www.sqlalchemy.org/trac/ticket/4153)
- **[orm] [bug]**

  일반적으로 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용할 때, 매퍼 중 일부만 해당 관계를 포함하는 다형성 객체 컬렉션을 로드하면 존재하지 않는 관계를 로드하려고 시도할 수 있던 새로운 “selectin” 관계 로더의 버그를 수정했습니다.

  참고: [#4156](https://www.sqlalchemy.org/trac/ticket/4156)

### sql

- **[sql] [bug]**

  문자열이 아니라 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 키로 사용하면서 “다중 값” 형식을 사용하면 실패하던 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")의 버그를 수정했습니다. Aubrey Stark-Toller님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.16

  참고: [#4162](https://www.sqlalchemy.org/trac/ticket/4162)

### mssql

- **[mssql] [bug]**

  [#3785](https://www.sqlalchemy.org/trac/ticket/3785)에서 새로 수정된 콜레이션 이름의 인용이, 인용된 콜레이션 이름을 명시적으로 이해하지 못하는 SQL Server를 망가뜨리던 1.2의 회귀를 수정했습니다. 이제 대소문자가 섞인 콜레이션 이름을 인용할지 여부는 방언 수준의 결정에 맡겨지므로, 각 방언이 이러한 식별자를 직접 준비할 수 있습니다.

  참고: [#4154](https://www.sqlalchemy.org/trac/ticket/4154)

### oracle

- **[oracle] [bug]**

  cx_Oracle 방언에서 대부분의 setinputsizes 규칙을 제거하면서 TIMESTAMP 데이터 타입이 소수 초를 가져오는 기능에 영향을 주던 회귀를 수정했습니다.

  참고: [#4157](https://www.sqlalchemy.org/trac/ticket/4157)
- **[oracle] [bug]**

  빠진 쉼표 때문에 정의되지 않은 심볼이 존재하던 Oracle 임포트의 회귀를 수정했습니다. Miroslav Shubernetskiy님이 풀 리퀘스트를 제공했습니다.

### tests

- **[tests] [bug]**

  서드파티 방언 스위트를 방해하던 oracle 전용 요구 사항 규칙을 공개 테스트 스위트에서 제거했습니다.
- **[tests] [bug]**

  ”GROUP BY <expr>”을 사용하는 테스트를 비활성화하는 새 제외 규칙 group_by_complex_expression을 추가했습니다. 이러한 테스트는 최소 두 개의 서드파티 방언에서 실행 가능하지 않은 것으로 보입니다.

### misc

- **[bug] [ext]**

  (o2m relationship, associationproxy(m2o relationship, m2o relationship)) 형태로 체이닝된 연관 프록시에 대해 contains()를 사용하면 체인의 마지막 링크에 contains()를 다시 적용하는 것과 관련된 오류가 발생하던, [#3769](https://www.sqlalchemy.org/trac/ticket/3769)(체이닝된 any() / has() 허용)로 인한 연관 프록시의 회귀를 수정했습니다.

  참고: [#4150](https://www.sqlalchemy.org/trac/ticket/4150)

## 1.2.0

릴리스: December 27, 2017

### orm

- **[orm] [feature]**

  ORM의 ID 맵에서 사용하는 ID 키 튜플에 “identity_token”이라는 새 데이터 멤버를 추가했습니다. 이 토큰의 기본값은 None이지만, 데이터베이스 샤딩 방식에서 서로 다른 데이터베이스에서 온 동일한 기본 키를 가진 메모리 내 객체를 구별하는 데 사용할 수 있습니다. 수평 샤딩 확장은 이 토큰을 통합하여 여기에 샤드 식별자를 적용하므로, 수평 샤딩된 백엔드 사이에서 기본 키가 중복될 수 있습니다.

  더 보기

  [샤딩을 지원하기 위한 식별 키 개선](migration_12.md#change-4137)

  참고: [#4137](https://www.sqlalchemy.org/trac/ticket/4137)
- **[orm] [bug] [ext]**

  연관 프록시를 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 부모로 하여 먼저 호출하면 의도치 않게 자신을 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체에 연결해 이후 사용 시 오류를 일으키던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4116](https://www.sqlalchemy.org/trac/ticket/4116)
- **[orm] [bug]**

  둘 이상의 조인 수준에 걸쳐 서브클래스를 참조하기 위해 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용한 경로를 이용할 때, 쿼리에 원하지 않는 FROM 절이 추가되지 않도록 하려면 동일한 서브타입의 “alias” 인수도 제공해야 하던 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 쿼리 옵션의 버그를 수정했습니다. 또한 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 인수로 서브클래스의 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 사용하는 서브클래스에 걸쳐 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하는 경우도 올바르게 렌더링됩니다.

  참고: [#4130](https://www.sqlalchemy.org/trac/ticket/4130)
- **[orm] [bug]**

  이제 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists") 메서드는 쿼리가 렌더링될 때 즉시 로더를 비활성화합니다. 이전에는 조인 즉시 로드의 조인이 불필요하게 렌더링되고 서브쿼리 즉시 로드 쿼리도 불필요하게 생성되었습니다. 새 동작은 [`Query.subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery") 메서드의 동작과 일치합니다.

  참고: [#4032](https://www.sqlalchemy.org/trac/ticket/4032)

### orm declarative

- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 기반으로 하는 계층 구조의 다른 곳에서 매핑된 열이나 관계인 디스크립터가 새로 고침 작업 중에 참조되어, 해당 어트리뷰트가 매퍼 프로퍼티로 매핑되지 않았으므로 오류로 이어지던 버그를 수정했습니다. 클래스가 매퍼에 “concrete=True”를 포함하지 않으면 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")가 추가하는 “type” 열 같은 다른 어트리뷰트에서도 비슷한 문제가 발생할 수 있지만, 여기의 검사는 그 시나리오가 문제를 일으키는 것도 방지합니다.

  This change is also **backported** to: 1.1.15

  참고: [#4124](https://www.sqlalchemy.org/trac/ticket/4124)

### engine

- **[engine] [feature]**

  이제 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.url.URL") 객체의 “password” 어트리뷰트는 Python `str()` 내장 함수에 응답하는 모든 사용자 정의 또는 사용자 서브클래스 문자열 객체일 수 있습니다. 전달된 객체는 데이터 멤버 `URL.password_original`로 유지되며, 문자열 값을 생성하기 위해 `URL.password` 어트리뷰트를 읽을 때 참조됩니다.

  참고: [#4089](https://www.sqlalchemy.org/trac/ticket/4089)

### sql

- **[sql] [bug]**

  인수가 튜플이면 [`ColumnDefault`](../core/defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")의 `__repr__`이 실패하던 버그를 수정했습니다. Nicolas Caniart님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4126](https://www.sqlalchemy.org/trac/ticket/4126)
- **[sql] [bug]**

  1.2.0b2의 [startswith(), endswith()를 위한 새로운 “autoescape” 옵션](migration_12.md#change-2694)에서 도입된 새로운 “autoescape” 기능을 완전히 자동화되도록 다시 작성했습니다. 이제 이스케이프 문자의 기본값은 슬래시 `"/"`이며, 완전 자동 이스케이프를 위해 퍼센트, 밑줄, 그리고 이스케이프 문자 자체에도 적용됩니다. 이 문자는 “escape” 매개변수를 사용하여 변경할 수도 있습니다.

  더 보기

  [startswith(), endswith()를 위한 새로운 “autoescape” 옵션](migration_12.md#change-2694)

  참고: [#2694](https://www.sqlalchemy.org/trac/ticket/2694)
- **[sql] [bug]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드가 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문에 대한 인덱스나 SQL 표현식 또는 `func`를 사용한 인덱스처럼 단순한 열 표현식으로 구성되지 않은 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체를 제대로 수용하지 못하던 버그를 수정했습니다. 이제 이 루틴은 테이블에 바인딩된 모든 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 대상 테이블의 것으로 대체하면서 표현식을 새 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 완전히 복사합니다.

  참고: [#4147](https://www.sqlalchemy.org/trac/ticket/4147)
- **[sql] [bug]**

  [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")의 “visit name”을 “column”에서 “column_element”로 변경했습니다. 이로써 이 요소를 사용자 정의 SQL 요소의 기반으로 사용할 때, ORM에서 흔히 사용되는 다양한 SQL 순회 유틸리티가 이를 처리하면서 테이블에 바인딩된 [`ColumnClause`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")처럼 동작한다고 가정하지 않습니다.

  참고: [#4142](https://www.sqlalchemy.org/trac/ticket/4142)
- **[sql] [bug] [ext]**

  [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입에서 [#3832](https://www.sqlalchemy.org/trac/ticket/3832)와 본질적으로 같은 문제이지만 회귀는 아닌 문제를 수정했습니다. [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 위의 열 연결 이벤트가 올바르게 발생하지 않아 이에 의존하는 시스템을 방해했습니다. 이로 인해 망가진 핵심 사용 사례는 `MutableList.as_mutable()`을 사용하는 열을 선언하기 위해 mixin을 사용하는 것입니다.

  참고: [#4141](https://www.sqlalchemy.org/trac/ticket/4141)
- **[sql] [bug]**

  하나의 문에서 여러 매개변수를 사용하면 정규 표현식이 매개변수 이름과 올바르게 일치하지 않던 새로운 “expanding bind parameter” 기능의 버그를 수정했습니다.

  참고: [#4140](https://www.sqlalchemy.org/trac/ticket/4140)
- **[sql] [enhancement]**

  ”UPDATE..FROM”이 작동하는 방식과 비슷하게 PostgreSQL, MySQL, MS SQL Server(그리고 지원되지 않는 Sybase 방언 내에서도)에 “DELETE..FROM” 문법을 구현했습니다. 둘 이상의 테이블을 참조하는 DELETE 문은 “다중 테이블” 모드로 전환되어, 데이터베이스가 이해하는 적절한 “USING” 또는 다중 테이블 “FROM” 절을 렌더링합니다. Pieter Mulder님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [DELETE에 대한 다중 테이블 조건 지원](migration_12.md#change-959)

  참고: [#959](https://www.sqlalchemy.org/trac/ticket/959)

### postgresql

- **[postgresql] [feature]**

  새 [`MONEY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.MONEY "sqlalchemy.dialects.postgresql.MONEY") 데이터 타입을 추가했습니다. Cleber J Santos님이 풀 리퀘스트를 제공했습니다.

### mysql

- **[mysql] [bug]**

  MySQL 5.7.20은 이제 @tx_isolation 변수를 사용하면 경고합니다. 이 경고를 방지하기 위해 이제 버전 검사를 수행하고 대신 @transaction_isolation을 사용합니다.

  This change is also **backported** to: 1.1.15

  참고: [#4120](https://www.sqlalchemy.org/trac/ticket/4120)
- **[mysql] [bug]**

  Python 3에서 일부 특정 MariaDB 버전 문자열에 대해 “MariaDB” 버전 비교가 실패할 수 있던 1.2.0b3 이슈의 회귀를 수정했습니다.

  참고: [#4115](https://www.sqlalchemy.org/trac/ticket/4115)

### mssql

- **[mssql] [bug]**

  sqltypes.BINARY 및 sqltypes.VARBINARY 데이터 타입이 pyodbc에 대한 올바른 바인드 값 핸들러를 포함하지 않던 버그를 수정했습니다. 이 핸들러는 FreeTDS에 도움이 되는 pyodbc.NullParam 값을 전달할 수 있게 합니다.

  참고: [#4121](https://www.sqlalchemy.org/trac/ticket/4121)

### oracle

- **[oracle] [bug]**

  `asdecimal=True`를 사용할 때 cx_Oracle 숫자에서 `Decimal('Infinity')`, `Decimal('-Infinity')` 값을 완전히 처리하기 위한 추가 규칙을 추가했습니다.

  참고: [#4064](https://www.sqlalchemy.org/trac/ticket/4064)

### misc

- **[misc] [feature]**

  흔한 오류 메시지에 대한 배경 정보를 담은 새로운 오류 섹션을 문서에 추가했습니다. SQLAlchemy 내의 일부 예외는 문자열 출력에 이 페이지의 관련 섹션으로 연결되는 링크를 포함합니다.
- **[enhancement] [ext]**

  베이크드 쿼리 시스템에 새 메서드 `Result.with_post_criteria()`를 추가하여, 쿼리를 캐시에서 가져온 후 SQL을 수정하지 않는 변환을 수행할 수 있도록 했습니다. 무엇보다도 이 메서드는 [`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery")와 함께 샤드 식별자를 설정하는 데 사용할 수 있습니다. [`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery")도 `ShardedQuery.get()` 메서드가 `Result`의 해당 메서드와 올바르게 상호 작용하도록 수정되었습니다.

  참고: [#4135](https://www.sqlalchemy.org/trac/ticket/4135)

## 1.2.0b3

릴리스: October 13, 2017

### orm

- **[orm] [bug]**

  상속 계층 구조의 형제 클래스에 대해, 두 관계가 쓰기 중에 실제로 충돌할 일이 전혀 없는데도 ORM 관계가 충돌하는 동기화 대상(예: 두 관계가 모두 같은 열에 쓰는 경우)에 대해 경고하던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4078](https://www.sqlalchemy.org/trac/ticket/4078)
- **[orm] [bug]**

  단일 상속 식별자 조건에 대한 조정이 그 조건을 바깥 쿼리에 부적절하게 다시 적용해, 단일 테이블 상속 엔티티에 대해 사용한 상관 select가 바깥 쿼리에서 올바르게 렌더링되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4103](https://www.sqlalchemy.org/trac/ticket/4103)
- **[orm] [bug]**

  [#4030](https://www.sqlalchemy.org/trac/ticket/4030)과 비슷한 맥락에서, 병합 루틴이 실제로 객체를 가져오기 직전에 그 객체가 가비지 컬렉션되면 식별 맵에서 대상 객체를 찾는 내부 검사가 오류로 이어질 수 있던 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 버그를 수정했습니다.

  This change is also **backported** to: 1.1.14

  참고: [#4069](https://www.sqlalchemy.org/trac/ticket/4069)
- **[orm] [bug]**

  [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션이 조인 즉시 로딩으로 로드하는 관계에서 확장된 경우 인식되지 않던 버그를 수정했습니다. 또한 이 버그로 인해 불필요한 작업이 수행되었으므로, [#3915](https://www.sqlalchemy.org/trac/ticket/3915)의 조인 즉시 로딩 개선을 보완하여 결과 집합 열의 초기 계산에서 Python 함수 호출 횟수도 20% 개선되었습니다.

  This change is also **backported** to: 1.1.14

  참고: [#4048](https://www.sqlalchemy.org/trac/ticket/4048)
- **[orm] [bug]**

  보통 자동 증가하는 키에 대해 기본 키 어트리뷰트가 `None`으로 설정된 컬렉션의 객체들이 내부 중복 제거 과정의 일부에서 데이터베이스에 영속화된 키로 간주되어 실제로 데이터베이스에 객체가 하나만 삽입되던 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 버그를 수정했습니다.

  This change is also **backported** to: 1.1.14

  참고: [#4056](https://www.sqlalchemy.org/trac/ticket/4056)
- **[orm] [bug]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")을 연관 프록시처럼 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")에 대한 것이 아닌 어트리뷰트에 대해 사용하면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이전에는 존재하지 않는 어트리뷰트를 찾으려다 재귀 오버플로가 발생했습니다.

  This change is also **backported** to: 1.1.14

  참고: [#4067](https://www.sqlalchemy.org/trac/ticket/4067)
- **[orm] [bug]**

  롤백이 실패하면(대상 문제는 MySQL이 SAVEPOINT를 추적하지 못하게 되는 경우) [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 트랜잭션을 “비활성화”하지 못하던, [#3934](https://www.sqlalchemy.org/trac/ticket/3934)로 인해 1.2.0b1에서 도입된 회귀를 수정했습니다. 이로 인해 이후의 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 호출이 완료되어 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 ACTIVE 상태로 되돌리는 대신 두 번째로 오류를 발생시켰습니다.

  참고: [#4050](https://www.sqlalchemy.org/trac/ticket/4050)
- **[orm] [bug]**

  [`make_transient_to_detached()`](../orm/session_api.md#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached") 함수가 “지연된” 어트리뷰트를 포함하여 대상 객체의 모든 어트리뷰트를 만료시키던 문제를 수정했습니다. 이로 인해 다음 새로 고침에서 어트리뷰트의 지연이 해제되어 예상치 못한 어트리뷰트 로드가 발생했습니다.

  참고: [#4084](https://www.sqlalchemy.org/trac/ticket/4084)
- **[orm] [bug]**

  부모 객체가 세션의 일부가 되기 전에 고아가 된 관련 항목이 여전히 고아 상태로 이동하는 것으로 추적되어, 플러시되지 않고 세션에서 제거(expunge)되던 delete-orphan 캐스케이드 관련 버그를 수정했습니다.

  참고

  이 수정은 1.2.0b3 릴리스 중에 의도치 않게 병합되었으며, 당시 **변경 이력에 추가되지 않았습니다**. 이 변경 이력 메모는 버전 1.2.13부터 해당 릴리스에 소급하여 추가되었습니다.

  참고: [#4040](https://www.sqlalchemy.org/trac/ticket/4040)
- **[orm] [bug]**

  다단계 클래스 계층에서 “selectin”과 “inline” 설정이 예상대로 함께 상호 작용하지 못하게 하던 [별도의 IN 쿼리로 서브클래스를 로드하는 “selectin” 다형성 로딩](migration_12.md#change-3948)의 버그를 수정했습니다.

  참고: [#4026](https://www.sqlalchemy.org/trac/ticket/4026)
- **[orm] [bug]**

  매퍼와 로더 전략이 사용하는 LRU 캐시가 임계값에 도달할 때 내보내던 경고를 제거했습니다. 이 경고의 목적은 처음에는 과도한 캐시 키가 생성되는 것을 방지하는 것이었지만, 사실상 “많은 엔진 생성” 안티패턴을 확인하는 것이 되었습니다. 이것이 여전히 안티패턴이기는 하지만, 테스트마다 엔진을 생성하면서 모든 경고를 예외로 발생시키는 테스트 스위트가 있으면 불편할 것입니다. 단지 이 경고 때문에 그런 테스트 스위트의 아키텍처를 바꾸는 것이 필수적이어서는 안 됩니다(물론 테스트 스위트마다 엔진을 하나씩 두는 편이 언제나 더 낫습니다).

  참고: [#4071](https://www.sqlalchemy.org/trac/ticket/4071)
- **[orm] [bug]**

  [#3954](https://www.sqlalchemy.org/trac/ticket/3954)의 일부로 1.2에 추가된 SQL 캐시 키 생성의 버그 때문에, [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션을 지연 로드 관계 옵션과 함께 사용하면 어트리뷰트 오류가 발생하던 회귀를 수정했습니다.

  참고: [#4049](https://www.sqlalchemy.org/trac/ticket/4049)
- **[orm] [bug]**

  [#3366](https://www.sqlalchemy.org/trac/ticket/3366)에서 ORM update/delete evaluator에 적용한 변경을 수정했습니다. 이제 업데이트나 삭제에 매핑되지 않은 열 표현식이 있을 때, evaluator가 그 이름을 대상 클래스의 매핑된 열과 일치시킬 수 있으면 UnevaluatableError를 발생시키는 대신 경고를 내보냅니다. 이는 본질적으로 1.2 이전의 동작이며, 현재 이 패턴에 의존하는 애플리케이션이 마이그레이션할 수 있도록 하기 위한 것입니다. 그러나 주어진 어트리뷰트 이름을 매퍼의 열과 일치시킬 수 없으면 여전히 UnevaluatableError가 발생하며, 이것이 [#3366](https://www.sqlalchemy.org/trac/ticket/3366)에서 수정된 내용입니다.

  참고: [#4073](https://www.sqlalchemy.org/trac/ticket/4073)

### orm declarative

- **[orm] [declarative] [bug]**

  서브클래스가 `@declared_attr.cascading`을 사용하여 슈퍼클래스에 선언된 어트리뷰트를 재정의하려고 하면, 재정의한 어트리뷰트가 무시된다는 경고를 내보냅니다. 이 사용 사례를 더 아래의 서브클래스까지 완전히 지원하려면 더 복잡한 개발 노력이 필요하므로, 일관성을 위해 재정의하는 어트리뷰트와 관계없이 “cascading”이 끝까지 적용됩니다.

  참고: [#4091](https://www.sqlalchemy.org/trac/ticket/4091)
- **[orm] [declarative] [bug]**

  `@declared_attr.cascading` 어트리뷰트가 `__tablename__` 같은 특수한 declarative 이름과 함께 사용되면 아무 효과가 없으므로 경고를 내보냅니다.

  참고: [#4092](https://www.sqlalchemy.org/trac/ticket/4092)

### engine

- **[engine] [feature]**

  `next()` 내장 함수가 객체에서 직접 작동하도록 `ResultProxy`에 `__next__()` 및 `next()` 메서드를 추가했습니다. `ResultProxy`에는 오래전부터 `__iter__()` 메서드가 있어 이미 `iter()` 내장 함수에 응답할 수 있습니다. 성능 테스트 결과 `StopIteration`과 함께 `__next__()` 메서드를 사용하는 순회가 Python 2.7과 3.6 모두에서 약 20% 더 느린 것으로 나타났으므로 `__iter__()`의 구현은 변경되지 않았습니다.

  참고: [#4077](https://www.sqlalchemy.org/trac/ticket/4077)
- **[engine] [bug]**

  `pool.Empty`, `AttributeError`에 대한 예외 포착 아래에서 복구 로직이 실행되지 않도록 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 일부 조정했습니다. 복구 연산 자체가 실패하면 Python 3가 `Empty` / `AttributeError`를 원인으로 지목하는 오해의 소지가 있는 스택 추적을 생성하지만, 실제로 이러한 예외 포착은 제어 흐름의 일부이기 때문입니다.

  참고: [#4028](https://www.sqlalchemy.org/trac/ticket/4028)

### sql

- **[sql] [bug]**

  최근 추가된 [`ColumnOperators.any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_")와 [`ColumnOperators.all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드가 독립 함수 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 및 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")을 사용할 때와 달리 메서드로 호출하면 동작하지 않던 버그를 수정했습니다. 또한 비교적 직관적이지 않은 이 SQL 연산자들에 대한 문서 예제를 추가했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4093](https://www.sqlalchemy.org/trac/ticket/4093)
- **[sql] [bug]**

  함수 기반 기본값 생성기 안에서 문에 전달되는 현재 매개변수를 가져오는 데 사용하는 새 메서드 [`DefaultExecutionContext.get_current_parameters()`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.get_current_parameters")를 추가했습니다. 새 함수는 다중 값 “insert” 구문에 대응하는 매개변수의 선택적 그룹화도 제공한다는 점에서 [`DefaultExecutionContext.current_parameters`](../core/internals.md#sqlalchemy.engine.default.DefaultExecutionContext.current_parameters "sqlalchemy.engine.default.DefaultExecutionContext.current_parameters") 어트리뷰트와 다릅니다. 이전에는 함수 호출과 관련된 매개변수의 부분집합을 식별할 수 없었습니다.

  더 보기

  [컨텍스트 기본값 생성기가 있는 다중 값 INSERT를 위한 매개변수 도우미](migration_12.md#change-4075)

  [컨텍스트에 따라 달라지는 기본값 함수](../core/defaults.md#context-default-functions)

  참고: [#4075](https://www.sqlalchemy.org/trac/ticket/4075)
- **[sql] [bug]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")를 사용할 때 테이블과 열 주석이 복사되지 않던 새로운 SQL 주석 기능의 버그를 수정했습니다.

  참고: [#4087](https://www.sqlalchemy.org/trac/ticket/4087)
- **[sql] [bug]**

  릴리스 1.1에서 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입은 망가져 있었습니다. “네이티브 불리언”이 없는 백엔드에서는 `bool()`을 통한 불리언 강제 변환이 이루어졌지만 네이티브 불리언 백엔드에서는 이루어지지 않아, 문자열 `"0"`이 일관되지 않게 동작했습니다. 의견을 조사한 결과, 특히 문자열 `"0"`의 모호한 경우에 불리언이 아닌 값은 오류를 발생시켜야 한다는 합의에 도달했습니다. 따라서 이제 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입은 들어오는 값이 `None, True, False, 1, 0` 범위에 없으면 `ValueError`를 발생시킵니다.

  더 보기

  [Boolean 데이터 타입이 이제 True/False/None 값을 엄격하게 강제](migration_12.md#change-4102)

  참고: [#4102](https://www.sqlalchemy.org/trac/ticket/4102)
- **[sql] [bug]**

  [`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그가 True로 설정되면 모든 경우에 결과 표현식의 반환 타입이 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이 되고, 플래그가 False이면 결과 표현식의 반환 타입이 왼쪽 표현식과 같은 타입이 되도록 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")의 동작을 다듬었습니다. 후자는 다른 연산자의 일반적인 기본 동작입니다. 또한 새 매개변수 [`Operators.op.return_type`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.return_type "sqlalchemy.sql.expression.Operators.op")과 도우미 메서드 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 추가했습니다.

  더 보기

  [사용자 정의 연산자의 타입 지정 동작을 일관되게 변경](migration_12.md#change-4063)

  참고: [#4063](https://www.sqlalchemy.org/trac/ticket/4063)
- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`Interval`](../core/type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval"), [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입을 내부적으로 다듬었습니다. 이들은 이제 공통 mixin `Emulated`를 확장합니다. 이 mixin은 DB 네이티브 타입에 대한 Python 측 에뮬레이션을 제공하고, 지원하는 백엔드를 사용할 때는 DB 네이티브 타입으로 전환하는 타입임을 나타냅니다. PostgreSQL [`INTERVAL`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL "sqlalchemy.dialects.postgresql.INTERVAL") 타입을 직접 사용하면 이제 [`Interval`](../core/type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval")에도 적용되는 SQL 표현식의 올바른 타입 강제 변환 규칙이 포함됩니다(예: 날짜를 interval에 더하면 datetime이 됨).

  참고: [#4088](https://www.sqlalchemy.org/trac/ticket/4088)

### postgresql

- **[postgresql] [feature]**

  psycopg2 방언에 새 플래그 `use_batch_mode`를 추가했습니다. 이 플래그는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 `cursor.executemany()`를 호출할 때 psycopg2의 `psycopg2.extras.execute_batch` 확장을 사용할 수 있게 합니다. 이 확장은 INSERT 문을 배치로 실행할 때 한 자릿수 배가 넘는 결정적인 성능 향상을 제공합니다. 이 플래그는 현재 실험적인 것으로 간주되므로 기본값은 False입니다.

  더 보기

  [배치 모드 / 빠른 실행 도우미 지원](migration_12.md#change-4109)

  참고: [#4109](https://www.sqlalchemy.org/trac/ticket/4109)
- **[postgresql] [bug]**

  [#4006](https://www.sqlalchemy.org/trac/ticket/4006)에서 이루어진 수정이 다차원 배열을 처리하지 못했으므로 COLLATE와 관련해 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 클래스를 추가로 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4006](https://www.sqlalchemy.org/trac/ticket/4006)
- **[postgresql] [bug]**

  PostgreSQL [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 구문처럼 이미 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입인 인수를 전달하면 함수가 배열을 중첩하려 하여 `ValueError`가 발생하던 [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg") 함수의 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4107](https://www.sqlalchemy.org/trac/ticket/4107)
- **[postgresql] [bug]**

  insert 문을 다른 문 안에서 예를 들어 `Insert.cte()`를 통해 CTE로 사용할 수 없게 하던 PostgreSQL `Insert.on_conflict_do_update()`의 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4074](https://www.sqlalchemy.org/trac/ticket/4074)
- **[postgresql] [bug]**

  스키마 이름과 함께 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 사용하면 pg8000 드라이버가 실패하던 버그를 수정했습니다. 스키마 이름이 pg8000이 인식하지 못하는 문자열 서브클래스인 “quoted_name” 객체로 전송되었기 때문입니다. 연결 시 quoted_name 타입을 pg8000의 py_types 컬렉션에 추가합니다.

  참고: [#4041](https://www.sqlalchemy.org/trac/ticket/4041)
- **[postgresql] [bug]**

  이 데이터 타입에 대해 네이티브 Python uuid 왕복을 지원하는 pg8000 드라이버에서 UUID 지원을 활성화했습니다. 그러나 UUID 배열은 여전히 지원되지 않습니다.

  참고: [#4016](https://www.sqlalchemy.org/trac/ticket/4016)

### mysql

- **[mysql] [bug]**

  10.2 시리즈의 MariaDB 10.2.8 이하 버전이 감지되면 경고를 내보냅니다. 이들 버전에는 10.2.9에서 해결된 CHECK 제약 조건 관련 주요 문제가 있기 때문입니다.

  이 변경 이력 메시지는 SQLAlchemy 1.2.0b3와 함께 릴리스되지 않았으며 소급하여 추가되었습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4097](https://www.sqlalchemy.org/trac/ticket/4097)
- **[mysql] [bug]**

  함수가 이제 `current_timestamp()`로 표현되는 구문 변경 때문에 MariaDB 10.2 시리즈에서 CURRENT_TIMESTAMP가 올바르게 리플렉션되지 않던 문제를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4096](https://www.sqlalchemy.org/trac/ticket/4096)
- **[mysql] [bug]**

  MariaDB 10.2가 이제 CHECK 제약 조건을 지원합니다(경고: [#4097](https://www.sqlalchemy.org/trac/ticket/4097)에 언급된 업스트림 문제 때문에 버전 10.2.9 이상을 사용하세요). 리플렉션은 이제 `SHOW CREATE TABLE` 출력에 이러한 CHECK 제약 조건이 있으면 이를 고려합니다.

  This change is also **backported** to: 1.1.15

  참고: [#4098](https://www.sqlalchemy.org/trac/ticket/4098)
- **[mysql] [bug]**

  [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")에 이미 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")라는 메서드가 있으므로, 새로운 MySQL INSERT..ON DUPLICATE KEY UPDATE 구문의 `.values` 어트리뷰트 이름을 `.inserted`로 변경했습니다. `.inserted` 어트리뷰트는 최종적으로 MySQL `VALUES()` 함수를 렌더링합니다.

  참고: [#4072](https://www.sqlalchemy.org/trac/ticket/4072)

### sqlite

- **[sqlite] [bug]**

  참조된 테이블이 원격 스키마에 있으면, 예를 들어 SQLite에서 ATTACH로 참조되는 원격 데이터베이스에 있으면 SQLite CHECK 제약 조건 리플렉션이 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4099](https://www.sqlalchemy.org/trac/ticket/4099)

### mssql

- **[mssql] [feature]**

  SQL Server는 여기에서 SQL 표준을 어기므로, datetime 타입이 아니라 SQL Server의 바이너리 데이터 타입처럼 올바르게 작동하는 새 [`TIMESTAMP`](../dialects/mssql.md#sqlalchemy.dialects.mssql.TIMESTAMP "sqlalchemy.dialects.mssql.TIMESTAMP") 데이터 타입을 추가했습니다. SQL Server의 “TIMESTAMP” 타입은 ROWVERSION을 선호하여 사용 중단되었으므로 [`ROWVERSION`](../dialects/mssql.md#sqlalchemy.dialects.mssql.ROWVERSION "sqlalchemy.dialects.mssql.ROWVERSION")도 추가했습니다.

  참고: [#4086](https://www.sqlalchemy.org/trac/ticket/4086)
- **[mssql] [feature]**

  PyODBC와 pymssql 방언에 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")를 통해 설정하는 “AUTOCOMMIT” 격리 수준 지원을 추가했습니다. 이 격리 수준은 기반 연결 객체에 적절한 DBAPI별 플래그를 설정합니다.

  참고: [#4058](https://www.sqlalchemy.org/trac/ticket/4058)
- **[mssql] [bug]**

  SQL Server용 PyODBC 방언에 ‘08S01’, ‘01002’, ‘08003’, ‘08007’, ‘08S02’, ‘08001’, ‘HYT00’, ‘HY010’을 포함한 전체 범위의 “연결 닫힘” 예외 코드를 추가했습니다. 이전에는 ‘08S01’만 다루었습니다.

  This change is also **backported** to: 1.1.15

  참고: [#4095](https://www.sqlalchemy.org/trac/ticket/4095)
- **[mssql] [bug]**

  SQL Server는 BIT 타입으로 SQLAlchemy가 “네이티브 불리언”이라고 부르는 것을 지원합니다. 이 타입은 0 또는 1만 받으며 DBAPI는 그 값을 True/False로 반환하기 때문입니다. 따라서 SQL Server 방언은 이제 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입에 CHECK 제약 조건이 생성되지 않는다는 점에서 “네이티브 불리언” 지원을 활성화합니다. 다른 네이티브 불리언과의 유일한 차이점은 “true” / “false” 상수가 없으므로 여기에서는 여전히 “1”과 “0”이 렌더링된다는 것입니다.

  참고: [#4061](https://www.sqlalchemy.org/trac/ticket/4061)
- **[mssql] [bug]**

  나머지 연산 표현식이나 리터럴 텍스트 값에 사용되는 것과 같은 SQL 텍스트의 퍼센트 기호가 이중화되지 **않도록** pymssql 방언을 수정했습니다. 이것이 pymssql이 기대하는 바로 보이기 때문입니다. pymssql DBAPI가 그 자체로 퍼센트 기호를 의미 있는 것으로 간주하는 “pyformat” 매개변수 스타일을 사용함에도 그러합니다.

  참고: [#4057](https://www.sqlalchemy.org/trac/ticket/4057)
- **[mssql] [bug]**

  여러 스키마에 같은 이름의 테이블에 대한 같은 이름의 제약 조건이 있을 때, 자기 참조 외래 키 제약 조건을 리플렉션하면 SQL Server 방언이 여러 스키마에서 열을 가져올 수 있던 버그를 수정했습니다.

  참고: [#4060](https://www.sqlalchemy.org/trac/ticket/4060)
- **[mssql] [bug] [orm]**

  OUTPUT이 적용될 때 PyODBC 백엔드가 UPDATE 또는 DELETE 문의 rowcount를 제공할 수 없으므로, SQL Server에서 “OUTPUT inserted”처럼 보이는 “RETURNING”이 사용되는 경우에 특화된 새로운 “rowcount support” 분류를 방언에 추가했습니다. 이는 주로 플러시가 서버에서 계산된 값을 포함하는 행을 업데이트할 때 ORM에 영향을 주며, 백엔드가 예상된 행 수를 반환하지 않으면 오류를 발생시킵니다. 이제 PyODBC는 OUTPUT.inserted가 있는 경우를 제외하고 rowcount를 지원한다고 명시하며, ORM은 플러시 중에 rowcount를 확인할지 결정할 때 이를 고려합니다.

  참고: [#4062](https://www.sqlalchemy.org/trac/ticket/4062)
- **[mssql] [bug] [orm]**

  pymssql 방언의 “sane_rowcount” 플래그를 활성화하여, 이제 DBAPI가 UPDATE 또는 DELETE 문으로 영향받은 올바른 행 수를 보고함을 나타냈습니다. 이는 대상 버전에서 영향받은 행 수를 이제 확인할 수 있다는 점에서 주로 ORM 버전 관리 기능에 영향을 줍니다.
- **[mssql] [bug]**

  클러스터형 인덱스를 지정하지 않은 테이블에 암시적으로 존재하는 이른바 “힙” 인덱스를 무시하는 규칙을 SQL Server 인덱스 리플렉션에 추가했습니다.

  참고: [#4059](https://www.sqlalchemy.org/trac/ticket/4059)

### oracle

- **[oracle] [bug] [performance] [py2k]**

  [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에 대한 수정으로 발생한 성능 회귀를 수정했습니다. cx_Oracle은 버전 5.3부터 네임스페이스에서 `.UNICODE` 심볼을 제거했는데, 이것이 cx_Oracle의 “WITH_UNICODE” 모드가 무조건 켜진 것으로 해석되어, SQLAlchemy 쪽에서 모든 문자열을 무조건 유니코드로 변환하는 함수가 호출되면서 성능에 영향을 주었습니다. 실제로 cx_Oracle 작성자에 따르면 “WITH_UNICODE” 모드는 5.1부터 완전히 제거되었으므로, 비용이 큰 유니코드 변환 함수는 더 이상 필요하지 않으며 Python 2에서 cx_Oracle 5.1 이상이 감지되면 비활성화됩니다. [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에서 제거되었던 “WITH_UNICODE” 모드에 대한 경고도 복원되었습니다.

  This change is also **backported** to: 1.1.13, 1.0.19

  참고: [#4035](https://www.sqlalchemy.org/trac/ticket/4035)
- **[oracle] [bug]**

  예를 들어 `float("inf")`처럼 Python float 값만 사용하여, cx_Oracle에서 Oracle 값 “infinity”를 영속화하고 가져오는 부분 지원이 구현되었습니다. Decimal 지원은 아직 cx_Oracle DBAPI 드라이버에서 충족되지 않습니다.

  참고: [#4064](https://www.sqlalchemy.org/trac/ticket/4064)
- **[oracle] [bug]**

  cx_Oracle의 이전 4.x 시리즈에는 없던 새로운 패턴을 활용하도록 cx_Oracle 방언을 다시 작성하고 현대화했습니다. 여기에는 최소 cx_Oracle 버전이 5.x 시리즈이고 이제 cx_Oracle 6.x를 완전히 테스트한다는 점이 포함됩니다. 가장 중요한 변경은 주로 숫자 / 부동 소수점 및 LOB 데이터 타입에 관한 타입 변환이며, 바인드 매개변수와 결과 데이터를 처리하는 방식을 단순화하기 위해 cx_Oracle 타입 처리 훅을 더 효과적으로 사용합니다.

  더 보기

  [cx_Oracle 방언, 타입 시스템 대규모 리팩터링](migration_12.md#change-cxoracle-12)
- **[oracle] [bug]**

  cx_Oracle에 대한 2단계(two phase) 지원이 모든 cx_Oracle 버전에서 완전히 제거되었습니다. 1.2.0b1에서는 이 변경이 cx_Oracle 6.x 시리즈에만 적용되었습니다. 이 기능은 어떤 cx_Oracle 버전에서도 올바르게 작동한 적이 없으며, cx_Oracle 6.x에서는 SQLAlchemy가 의존하던 API가 제거되었습니다.

  더 보기

  [cx_Oracle 방언, 타입 시스템 대규모 리팩터링](migration_12.md#change-cxoracle-12)

  참고: [#3997](https://www.sqlalchemy.org/trac/ticket/3997)
- **[oracle] [bug]**

  cx_Oracle 백엔드에서 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 사용할 때 결과 집합에 있는 열 키가 이제 다른 모든 방언처럼 올바른 열 / 레이블 이름을 사용합니다. 이전에는 이들이 `ret_nnn`으로 나왔습니다.

  더 보기

  [cx_Oracle 방언, 타입 시스템 대규모 리팩터링](migration_12.md#change-cxoracle-12)
- **[oracle] [bug]**

  cx_Oracle 방언의 여러 매개변수가 이제 사용 중단되었으며 아무 효과가 없습니다: `auto_setinputsizes`, `exclude_setinputsizes`, `allow_twophase`.

  더 보기

  [cx_Oracle 방언, 타입 시스템 대규모 리팩터링](migration_12.md#change-cxoracle-12)
- **[oracle] [bug]**

  테이블에 기본 키도 없는 경우 “column DESC” 같은 표현식이 있는 인덱스가 Oracle에서 리플렉션될 때 반환되지 않던 버그를 수정했습니다. 이는 Oracle이 기본 키 열에 암시적으로 추가한 인덱스를 걸러 내려는 로직의 결과였습니다.

  참고: [#4042](https://www.sqlalchemy.org/trac/ticket/4042)
- **[oracle] [bug]**

  cx_Oracle 6.0으로 인한 회귀를 더 수정했습니다. 현재 사용자에게 유일한 동작 변경은, 이 동작이 바뀐 것으로 보이므로 이제 연결 끊김 감지가 cx_Oracle.InterfaceError에 더해 cx_Oracle.DatabaseError도 감지한다는 것입니다. 숫자 정밀도와 닫을 수 없는 연결에 관한 다른 문제는 업스트림 cx_Oracle 이슈 추적기에서 보류 중입니다.

  참고: [#4045](https://www.sqlalchemy.org/trac/ticket/4045)
- **[oracle] [bug]**

  `=` 연산자가 아닌 연산자를 사용한 표현식에 Oracle 8 “non ansi” 조인 모드가 `(+)` 연산자를 추가하지 않던 버그를 수정했습니다. `(+)`는 오른쪽 항에 속하는 모든 열에 있어야 합니다.

  참고: [#4076](https://www.sqlalchemy.org/trac/ticket/4076)

## 1.2.0b2

릴리스: July 24, 2017

### orm

- **[orm] [bug]**

  [#4011](https://www.sqlalchemy.org/trac/ticket/4011)의 결과로 1.1.11에 추가된 검사 때문에, subqueryload 관계가 있는 엔티티를 포함한 쿼리에 엔티티가 아닌 추가 열을 더하면 실패하던 1.1.11의 회귀를 수정했습니다.

  This change is also **backported** to: 1.1.12

  참고: [#4033](https://www.sqlalchemy.org/trac/ticket/4033)
- **[orm] [bug]**

  [#3514](https://www.sqlalchemy.org/trac/ticket/3514)의 일부로 1.1에 추가된 JSON NULL 평가 로직이, 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 이름이 다른 ORM 매핑 어트리뷰트를 처리하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.12

  참고: [#4031](https://www.sqlalchemy.org/trac/ticket/4031)
- **[orm] [bug]**

  부하 상태에서 코드가 키의 존재를 가정한 뒤 가비지 컬렉션이 딕셔너리에서 키를 제거해 매우 드물게 `KeyError`가 발생하는 경쟁 상태를 막기 위해, `key in dict` 검사 다음에 그 키에 인덱스로 접근하는 `WeakInstanceDict` 안의 모든 메서드에 `KeyError` 검사를 추가했습니다.

  This change is also **backported** to: 1.1.12

  참고: [#4030](https://www.sqlalchemy.org/trac/ticket/4030)

### tests

- **[tests] [bug] [py3k]**

  Python 3.6.2부터 적용된 컨텍스트 관리자 관련 변경과 호환되지 않던 테스트 픽스처의 문제를 수정했습니다.

  This change is also **backported** to: 1.1.12, 1.0.18

  참고: [#4034](https://www.sqlalchemy.org/trac/ticket/4034)

## 1.2.0b1

릴리스: July 10, 2017

### orm

- **[orm] [feature]**

  이제 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문을 `Query.select_entity_from()` 메서드에 전달할 수 있습니다. 엔티티는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문이 나타내는 selectable에서 가져옵니다. 이로써 [`aliased.adapt_on_names`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.adapt_on_names "sqlalchemy.orm.aliased") 같은 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 특수 옵션을 `Query.select_entity_from()`과 함께 사용할 수 있습니다.

  This change is also **backported** to: 1.1.7

  참고: [#3933](https://www.sqlalchemy.org/trac/ticket/3933)
- **[orm] [feature]**

  현재 스레드에 할당된 기반 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 `.autocommit` 어트리뷰트를 프록시하는 `.autocommit` 어트리뷰트를 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에 추가했습니다. Ben Fagin님이 풀 리퀘스트를 제공했습니다.
- **[orm] [feature]**

  결과 시점에 쿼리의 특정 엔티티에 임시 SQL 표현식을 추가할 수 있게 하는 새 기능 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 추가했습니다. 이는 SQL 표현식을 결과 튜플의 별도 요소로 전달하는 방식의 대안입니다.

  더 보기

  [임시 SQL 표현식을 받을 수 있는 ORM 어트리뷰트](migration_12.md#change-3058)

  참고: [#3058](https://www.sqlalchemy.org/trac/ticket/3058)
- **[orm] [feature]**

  새로운 매퍼 수준 상속 로딩 스타일인 “polymorphic selectin”을 추가했습니다. 이 로딩 스타일은 기본 객체 타입을 로드한 다음, IN을 사용하여 원하는 기본 키 값을 지정하면서 상속 계층의 각 서브클래스에 대한 쿼리를 내보냅니다.

  더 보기

  [별도의 IN 쿼리로 서브클래스를 로드하는 “selectin” 다형성 로딩](migration_12.md#change-3948)

  참고: [#3948](https://www.sqlalchemy.org/trac/ticket/3948)
- **[orm] [feature]**

  ”selectin” 로딩이라는 새로운 종류의 즉시 로딩을 추가했습니다. 이 로딩 스타일은 “subquery” 즉시 로딩과 매우 비슷하지만, 원래 쿼리를 다시 기술하는 대신 로드된 부모 객체의 기본 키 값 목록이 주어진 IN 표현식을 사용합니다. 이는 “베이크드”된(예: SQL 문자열이 캐시된) 더 효율적인 쿼리를 생성하며, [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")의 컨텍스트에서도 작동합니다.

  더 보기

  [IN을 사용해 모든 컬렉션을 한 번에 로드하는 새로운 “selectin” 즉시 로딩](migration_12.md#change-3944)

  참고: [#3944](https://www.sqlalchemy.org/trac/ticket/3944)
- **[orm] [feature]**

  이제 `lazy="select"` 로더 전략은 모든 경우에 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 쿼리 캐싱 시스템을 사용합니다. 이로써 관련 컬렉션과 객체를 지연 로딩하는 과정에서 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 생성하고 이를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")로, 다시 문자열 SQL 문으로 만드는 오버헤드 대부분이 제거됩니다. “베이크드” 지연 로더도 개선되어 이제 쿼리 로드 옵션이 사용되는 대부분의 경우에 캐시할 수 있습니다.

  더 보기

  [“베이크된” 로딩이 이제 지연 로딩의 기본값](migration_12.md#change-3954)

  참고: [#3954](https://www.sqlalchemy.org/trac/ticket/3954)
- **[orm] [feature] [ext]**

  이제 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드는 SET 절에 배치할 키의 원본으로 하이브리드 어트리뷰트와 복합 어트리뷰트를 모두 수용할 수 있습니다. 하이브리드의 경우 추가 데코레이터 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression")이 제공되며, 사용자는 여기에 튜플을 반환하는 함수를 제공합니다.

  더 보기

  [하이브리드, 복합 값의 대량 업데이트 지원](migration_12.md#change-3229)

  참고: [#3229](https://www.sqlalchemy.org/trac/ticket/3229)
- **[orm] [feature]**

  새 어트리뷰트 이벤트 [`AttributeEvents.bulk_replace()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace "sqlalchemy.orm.AttributeEvents.bulk_replace")를 추가했습니다. 이 이벤트는 컬렉션이 관계에 할당될 때, 들어오는 컬렉션을 기존 컬렉션과 비교하기 전에 트리거됩니다. 이처럼 이른 이벤트를 통해 들어오는 비ORM 객체를 변환할 수도 있습니다. 이 이벤트는 `@validates` 데코레이터와 통합되어 있습니다.

  더 보기

  [새로운 bulk_replace 이벤트](migration_12.md#change-3896-event)

  참고: [#3896](https://www.sqlalchemy.org/trac/ticket/3896)
- **[orm] [feature]**

  func:.attributes.flag_modified 함수가 호출될 때 트리거되는 새 이벤트 핸들러 [`AttributeEvents.modified()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.modified "sqlalchemy.orm.AttributeEvents.modified")를 추가했습니다. 이는 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장 모듈을 사용할 때 흔한 일입니다.

  더 보기

  [sqlalchemy.ext.mutable을 위한 새로운 “modified” 이벤트 핸들러](migration_12.md#change-3303)

  참고: [#3303](https://www.sqlalchemy.org/trac/ticket/3303)
- **[orm] [bug]**

  [#2699](https://www.sqlalchemy.org/trac/ticket/2699), [#3106](https://www.sqlalchemy.org/trac/ticket/3106), [#3893](https://www.sqlalchemy.org/trac/ticket/3893)에서 수정된 일련의 문제에 이어지는 서브쿼리 즉시 로딩의 문제를 수정했습니다. 이는 조인된 상속 서브클래스에서 시작해 기본 클래스의 관계로 서브쿼리 즉시 로딩을 하면서 쿼리에 서브클래스에 대한 조건도 포함될 때 “서브쿼리”가 올바른 FROM 절을 포함하도록 하는 것과 관련됩니다. 이전 티켓들의 수정은 첫 번째 수준보다 더 깊이 로드하는 추가 subqueryload 작업을 처리하지 못했으므로, 수정을 더 일반화했습니다.

  This change is also **backported** to: 1.1.11

  참고: [#4011](https://www.sqlalchemy.org/trac/ticket/4011)
- **[orm] [bug]**

  ”delete-orphan”(다른 것도 마찬가지) 같은 캐스케이드가 상속 관계에서 서브클래스에 로컬인 관계에 연결된 객체를 찾지 못해 작업이 수행되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.10

  참고: [#3986](https://www.sqlalchemy.org/trac/ticket/3986)
- **[orm] [bug]**

  [#3915](https://www.sqlalchemy.org/trac/ticket/3915)로 추가된 캐싱의 결과로 스레드 환경에서 발생할 수 있던 경쟁 상태를 수정했습니다. `Column` 객체의 내부 컬렉션이 별칭 객체에서 부적절하게 재생성되어, 조인 즉시 로더가 SQL을 렌더링하고 결과를 수집하려 할 때 혼란을 일으켜 어트리뷰트 오류를 발생시킬 수 있었습니다. 이제 별칭 객체를 캐시하고 스레드 간에 공유하기 전에 컬렉션을 미리 생성합니다.

  This change is also **backported** to: 1.1.7

  참고: [#3947](https://www.sqlalchemy.org/trac/ticket/3947)
- **[orm] [bug]**

  [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship") 기능의 결과로 내보낸 UPDATE는 이제 버전 관리 기능과 통합되어, 행의 버전 id를 증가시키고 기존 버전 번호가 일치했는지도 단언합니다.

  더 보기

  [post_update가 ORM 버전 관리와 통합됨](migration_12.md#change-3496)

  참고: [#3496](https://www.sqlalchemy.org/trac/ticket/3496)
- **[orm] [bug]**

  ”onupdate” 값이 있는 열과 함께 [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship") 기능을 사용할 때의 여러 사용 사례를 고쳤습니다. UPDATE를 내보낼 때 이제 해당 객체 어트리뷰트가 만료되거나 새로 고쳐져서, 새로 생성된 “onupdate” 값이 객체에 채워질 수 있습니다. 이전에는 오래된 값이 남아 있었습니다. 또한 객체의 INSERT를 위해 대상 어트리뷰트가 Python에서 설정된 경우, 이제 “onupdate”가 이를 덮어쓰지 않도록 UPDATE 중에 값을 다시 전송합니다(서버에서 생성되는 onupdate에도 똑같이 잘 작동합니다). 마지막으로, 이러한 어트리뷰트가 플러시 내에서 새로 고쳐질 때 이제 `SessionEvents.refresh_flush()` 이벤트를 내보냅니다.

  더 보기

  [onupdate와 함께 사용하는 post_update 개선](migration_12.md#change-3471)

  참고: [#3471](https://www.sqlalchemy.org/trac/ticket/3471), [#3472](https://www.sqlalchemy.org/trac/ticket/3472)
- **[orm] [bug]**

  version_id 카운터가 실제로 증가하지 않고 기본 테이블의 다른 값도 수정되지 않으면, UPDATE의 SET 절이 비게 되어 조인 테이블 상속과 함께 사용하는 프로그래밍 방식 version_id 카운터가 실패하던 버그를 수정했습니다. 버전 카운터가 증가하지 않는 프로그래밍 방식 version_id는 문서화된 사용 사례이므로, 이제 이 특정 조건을 감지하여 UPDATE가 version_id 값을 자기 자신으로 설정하므로 동시성 검사가 계속 이루어집니다.

  참고: [#3996](https://www.sqlalchemy.org/trac/ticket/3996)
- **[orm] [bug]**

  버전 관리 기능은 버전 카운터에 NULL을 지원하지 않습니다. 이제 버전 id가 프로그래밍 방식이고 UPDATE에서 NULL로 설정되면 예외가 발생합니다. Diana Clarke님이 풀 리퀘스트를 제공했습니다.

  참고: [#3673](https://www.sqlalchemy.org/trac/ticket/3673)
- **[orm] [bug]**

  [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에서 `scope`라는 아주 오래된 키워드 인수를 제거했습니다. 이 키워드는 문서화된 적이 없으며, 가변 범위를 허용하려는 초기 시도였습니다.

  더 보기

  [scoped_session에서 “scope” 키워드 제거](migration_12.md#change-3796)

  참고: [#3796](https://www.sqlalchemy.org/trac/ticket/3796)
- **[orm] [bug]**

  ”with_polymorphic” 로드를, innerjoin=True와 함께 joinedload를 지정하는 서브클래스 연결 관계와 결합할 때, 해당 관계를 지원하지 않는 다른 다형성 클래스에 맞게 그 “innerjoins”를 “outerjoins”로 낮추지 못하던 버그를 수정했습니다. 이는 단일 상속과 조인 상속 다형성 로드 모두에 적용됩니다.

  참고: [#3988](https://www.sqlalchemy.org/trac/ticket/3988)
- **[orm] [bug]**

  [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드에 새 인수 `with_for_update`를 추가했습니다. `Query.with_lockmode()` 메서드가 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")를 선호하여 사용 중단되었을 때, [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 새 옵션을 반영하도록 업데이트되지 않았습니다.

  더 보기

  [Session.refresh에 “for update” 인수 추가](migration_12.md#change-3991)

  참고: [#3991](https://www.sqlalchemy.org/trac/ticket/3991)
- **[orm] [bug]**

  ”deferred”로도 표시된 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")가 플러시 중에 “expired”로 표시되어, 이 어트리뷰트에 접근한 적이 없는데도 일반 어트리뷰트의 만료 해제와 함께 로드되던 버그를 수정했습니다.

  참고: [#3984](https://www.sqlalchemy.org/trac/ticket/3984)
- **[orm] [bug]**

  자기 참조 관계의 “join_depth” 매개변수가 올바르게 적용되지 않아, 즉시 로딩에 지정된 수준 수를 올바르게 세지 않고 사용 가능한 모든 수준까지 로드하던 서브쿼리 즉시 로딩의 버그를 수정했습니다.

  참고: [#3967](https://www.sqlalchemy.org/trac/ticket/3967)
- **[orm] [bug]**

  [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 사용하는(그리고 최종적으로는 다른 ORM 기반 LRU 캐시에도 적용될) LRU “컴파일된 캐시”에 경고를 추가했습니다. 캐시가 크기 제한에 도달하기 시작하면, 애플리케이션은 주의가 필요할 수 있는 성능 저하 상황이라는 경고를 내보냅니다. LRU 캐시는 주로 애플리케이션이 개수 제한 없이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 사용하는 경우 크기 제한에 도달할 수 있으며, 이는 안티패턴입니다. 그렇지 않다면 SQLAlchemy 개발자에게 알려야 할 문제를 시사할 수 있습니다.
- **[orm] [bug]**

  관련 엔티티의 지연 로드 이후에 적용되는 로더 옵션의 구체성을 개선하도록 버그를 수정했습니다. 이제 해당 옵션에 엔티티 정보가 포함되어 있으면 로더 옵션이 별칭이 있는 엔티티 또는 별칭이 없는 엔티티와 더 구체적으로 일치합니다.

  참고: [#3963](https://www.sqlalchemy.org/trac/ticket/3963)
- **[orm] [bug]**

  이제 [`flag_modified()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified") 함수는 이름이 지정된 어트리뷰트 키가 객체 내에 존재하지 않으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 플러시 과정에서는 이 키가 존재한다고 가정하기 때문입니다. 특정 어트리뷰트를 참조하지 않고 플러시를 위해 객체를 “dirty”로 표시하려면 [`flag_dirty()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_dirty "sqlalchemy.orm.attributes.flag_dirty") 함수를 사용할 수 있습니다.

  더 보기

  [flag_dirty()를 사용해 어트리뷰트 변경 없이 객체를 “dirty”로 표시](migration_12.md#change-3753)

  참고: [#3753](https://www.sqlalchemy.org/trac/ticket/3753)
- **[orm] [bug]**

  이제 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")가 사용하는 “evaluate” 전략은, 기본 키 / 외래 키 열의 어트리뷰트 이름이 열의 실제 이름과 일치하지 않을 때 다대일 관계와 인스턴스의 단순한 객체 비교를 수용할 수 있습니다. 이전에는 단순히 이름 기반으로 일치시키다가 AttributeError로 실패했습니다.

  참고: [#3366](https://www.sqlalchemy.org/trac/ticket/3366)
- **[orm] [bug]**

  이제 `@validates` 데코레이터를 사용하면 데코레이터가 적용된 메서드가 아직 기존 컬렉션과 비교되지 않은 “bulk collection set” 연산의 객체를 받을 수 있습니다. 이로써 “append” 이벤트에서 이미 허용되는 것처럼, 들어오는 값을 호환되는 ORM 객체로 변환할 수 있습니다. 이는 컬렉션 할당 중에 새 값에 대해서만이 아니라 **모든** 값에 대해 `@validates` 메서드가 호출됨을 의미한다는 점에 유의하세요.

  더 보기

  [@validates 메서드가 대량 컬렉션 설정 시 비교 전에 모든 값을 받음](migration_12.md#change-3896-validates)

  참고: [#3896](https://www.sqlalchemy.org/trac/ticket/3896)
- **[orm] [bug]**

  행을 서브클래스로 제한할 때 select_from() 인수가 고려되지 않던 단일 테이블 상속의 버그를 수정했습니다. 이전에는 요청된 열의 표현식만 고려되었습니다.

  더 보기

  [select_from()을 사용하는 단일 테이블 상속 관련 문제 수정](migration_12.md#change-3891)

  참고: [#3891](https://www.sqlalchemy.org/trac/ticket/3891)
- **[orm] [bug]**

  관계로 매핑된 어트리뷰트에 컬렉션을 할당할 때 이전 컬렉션은 더 이상 변경되지 않습니다. 이전에는 발생하는 “항목 제거” 이벤트와 함께 이전 컬렉션이 비워졌지만, 이제는 이전 컬렉션에 영향을 주지 않고 이벤트가 발생합니다.

  더 보기

  [교체 시 이전 컬렉션이 더 이상 변경되지 않음](migration_12.md#change-3913)

  참고: [#3913](https://www.sqlalchemy.org/trac/ticket/3913)
- **[orm] [bug]**

  이제 [`SessionEvents.after_rollback()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_rollback "sqlalchemy.orm.SessionEvents.after_rollback") 이벤트를 내보낼 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태, 즉 만료되기 전 객체의 어트리뷰트 상태가 존재합니다. 이는 역시 객체의 어트리뷰트 상태가 만료되기 전에 내보내는 [`SessionEvents.after_commit()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_commit "sqlalchemy.orm.SessionEvents.after_commit") 이벤트의 동작과 이제 일관됩니다.

  더 보기

  [after_rollback() 세션 이벤트가 이제 객체 만료 전에 발생](migration_12.md#change-3934)

  참고: [#3934](https://www.sqlalchemy.org/trac/ticket/3934)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 일반 매핑 클래스가 아니라 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문을 대상으로 하면 [`Query.with_parent()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_parent "sqlalchemy.orm.Query.with_parent")가 작동하지 않던 버그를 수정했습니다. 또한 독립된 `with_parent()` 함수와 [`Query.with_parent()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_parent "sqlalchemy.orm.Query.with_parent")에 새 매개변수 `with_parent.from_entity`를 추가합니다.

  참고: [#3607](https://www.sqlalchemy.org/trac/ticket/3607)

### orm declarative

- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")에서 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")을 사용할 때 특정 반환값이 `None`을 포함하여 매핑되지 않은 심볼이면, 어트리뷰트가 한 번만 고정 평가되고 값이 객체 딕셔너리에 저장되어 서브클래스에 대해 호출되지 못하던 버그를 수정했습니다. 이 동작은 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")이 매핑된 클래스에 있을 때는 정상이며, mixin이나 추상 클래스에서는 발생하지 않습니다. [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")는 “추상”이면서 실제로 “매핑”되어 있으므로, 여기에서는 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")에 대해 “추상” 동작이 우선하도록 특별한 예외 사례를 두었습니다.

  참고: [#3848](https://www.sqlalchemy.org/trac/ticket/3848)

### engine

- **[engine] [feature]**

  [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 객체에 네이티브 “비관적 연결 끊김” 처리를 추가했습니다. 엔진에서 [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")으로 사용할 수 있는 새 매개변수 [`Pool.pre_ping`](../core/pooling.md#sqlalchemy.pool.Pool.params.pre_ping "sqlalchemy.pool.Pool")은 풀링 문서에 소개된 “pre-ping” 레시피의 효율적인 형태를 적용합니다. 연결을 체크아웃할 때마다 일반적으로 “SELECT 1”인 단순한 문을 내보내 연결이 살아 있는지 테스트합니다. 기존 연결이 더 이상 명령에 응답할 수 없으면 해당 연결은 투명하게 재활용되고, 현재 타임스탬프 이전에 만들어진 다른 모든 연결은 무효화됩니다.

  더 보기

  [연결 끊김 처리 - 비관적](../core/pooling.md#pool-disconnects-pessimistic)

  [연결 풀에 비관적 연결 끊김 감지 추가](migration_12.md#change-3919)

  참고: [#3919](https://www.sqlalchemy.org/trac/ticket/3919)
- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 “자동 롤백” 기능 자체가 예외를 발생시킬 때 Py2K에서 “원인” 예외에 대해 경고하는 예외 핸들러를 추가했습니다. Py3K에서는 인터프리터가 두 예외를 하나가 다른 것을 처리하는 도중에 발생한 것으로 자연스럽게 보고합니다. 이는 1.0.12에서 [#2696](https://www.sqlalchemy.org/trac/ticket/2696)의 일부로 마지막으로 다루었던 롤백 실패 처리 변경 시리즈를 이어가는 것입니다.

  This change is also **backported** to: 1.1.7

  참고: [#3946](https://www.sqlalchemy.org/trac/ticket/3946)
- **[engine] [bug]**

  드문 경우로 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 직접 전달할 때, 문자열 문의 paramstyle을 위해 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를 생성한 방언을 참조하지 않고 대신 방언 수준의 paramstyle과 일치할 것으로 가정하여 불일치가 발생하던 버그를 수정했습니다.

  참고: [#3938](https://www.sqlalchemy.org/trac/ticket/3938)

### sql

- **[sql] [feature]**

  ”expanding”이라는 새로운 종류의 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 추가했습니다. 이는 요소 목록이 문 컴파일 시점이 아니라 문 실행 시점에 개별 바인드 매개변수로 렌더링되는 `IN` 표현식에서 사용하기 위한 것입니다. 이를 통해 하나의 바인드 매개변수 이름을 여러 요소의 IN 표현식에 연결할 수 있을 뿐만 아니라, IN 표현식과 함께 쿼리 캐싱을 사용할 수도 있습니다. 이 새 기능 덕분에 관련 기능인 “select in” 로딩과 “polymorphic in” 로딩이 베이크드 쿼리 확장을 사용하여 호출 오버헤드를 줄일 수 있습니다. 1.2에서 이 기능은 **실험적인** 것으로 간주해야 합니다.

  더 보기

  [늦게 확장되는 IN 매개변수 집합으로 캐시된 문에서 IN 표현식 허용](migration_12.md#change-3953)

  참고: [#3953](https://www.sqlalchemy.org/trac/ticket/3953)
- **[sql] [feature] [mysql] [oracle] [postgresql]**

  새로운 [`Table.comment`](../core/metadata.md#sqlalchemy.schema.Table.params.comment "sqlalchemy.schema.Table") 및 [`Column.comment`](../core/metadata.md#sqlalchemy.schema.Column.params.comment "sqlalchemy.schema.Column") 인수를 통해 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 SQL 주석 지원을 추가했습니다. 주석은 테이블 생성 시 인라인으로 또는 적절한 ALTER 문을 통해 DDL의 일부로 포함되며, 테이블 리플렉션 내에서, 그리고 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")를 통해서도 다시 리플렉션됩니다. 현재 지원되는 백엔드에는 MySQL, PostgreSQL, Oracle이 포함됩니다. 이 작업에 많은 노력을 기울여 주신 Frazer McLean님께 깊이 감사드립니다.

  더 보기

  [Table, Column에 대한 SQL 주석 지원, DDL과 리플렉션 포함](migration_12.md#change-1546)

  참고: [#1546](https://www.sqlalchemy.org/trac/ticket/1546)
- **[sql] [feature]**

  오른쪽 조건이 빈 시퀀스일 때 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 및 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 연산자가 경고를 내보내던 오래된 동작을 수정했습니다. 이제 원래의 왼쪽 표현식을 가져오는 대신 기본적으로 “1 != 1” 또는 “1 = 1”이라는 단순한 “정적” 표현식이 렌더링됩니다. 이로 인해 NULL 열과 빈 집합을 비교한 결과가 NULL에서 true/false로 바뀝니다. 이 동작은 구성할 수 있으며, [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine") 매개변수를 사용하여 이전 동작을 활성화할 수 있습니다.

  더 보기

  [IN / NOT IN 연산자의 빈 컬렉션 동작을 이제 구성할 수 있음, 기본 표현식 단순화](migration_12.md#change-3907)

  참고: [#3907](https://www.sqlalchemy.org/trac/ticket/3907)
- **[sql] [feature]**

  ”startswith” 및 “endswith” 계열의 비교자에 새 옵션 `autoescape`를 추가했습니다. 이 옵션은 이스케이프 문자를 제공하고, 와일드카드 문자 “%”와 “_”의 모든 출현에 이를 자동으로 적용하기도 합니다. Diana Clarke님이 풀 리퀘스트를 제공했습니다.

  참고

  이 기능은 1.2.0b2의 초기 구현에서 1.2.0부터 변경되어, 이제 autoescape는 이스케이프 문자로 사용할 특정 문자가 아니라 불리언 값으로 전달됩니다.

  더 보기

  [startswith(), endswith()를 위한 새로운 “autoescape” 옵션](migration_12.md#change-2694)

  참고: [#2694](https://www.sqlalchemy.org/trac/ticket/2694)
- **[sql] [bug]**

  구조를 순회하는 동안 [`WithinGroup`](../core/sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구문에서 발생하던 AttributeError를 수정했습니다.

  This change is also **backported** to: 1.1.11

  참고: [#4012](https://www.sqlalchemy.org/trac/ticket/4012)
- **[sql] [bug]**

  [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")를 기반으로 하는 표현식의 “오른쪽 항” 평가를 기반 타입의 “오른쪽 항” 규칙을 따르도록 조정한 것 때문에, 바인드 수준 규칙을 표현식의 인수에 적용할 수 있도록 왼쪽 항의 타입을 오른쪽으로 직접 *전달해야 하는* 경우에 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 타입이 부적절하게 사라지던, [#3859](https://www.sqlalchemy.org/trac/ticket/3859)로 인한 1.1.5의 회귀를 수정했습니다.

  This change is also **backported** to: 1.1.9

  참고: [#3952](https://www.sqlalchemy.org/trac/ticket/3952)
- **[sql] [bug] [postgresql]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 객체 사용을 마칠 때까지 “자동 닫기” 단계를 무조건 지연하도록 `ResultProxy`의 동작 방식을 변경했습니다. RETURNING이 있는 PostgreSQL ON CONFLICT가 행을 반환하지 않는 경우, 이전에는 존재하지 않던 이 사용 사례에서 자동 닫기가 일어나, INSERT/UPDATE/DELETE 시 무조건 일어나는 일반적인 자동 커밋 동작이 실패하고 있었습니다.

  This change is also **backported** to: 1.1.9

  참고: [#3955](https://www.sqlalchemy.org/trac/ticket/3955)
- **[sql] [bug]**

  [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric"), [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"), 날짜 관련 타입 사이의 타입 강제 변환 규칙에 이제 들어오는 타입의 설정을 “해석된” 타입에 보존하려고 시도하는 추가 로직이 포함됩니다. 현재 이 로직의 대상은 `asdecimal` 플래그이므로, [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 또는 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")와 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 사이의 수학 연산은 “asdecimal” 플래그와 함께 타입이 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 서브클래스여야 하는지 여부도 보존합니다.

  더 보기

  [“float” 데이터 타입에 더 강력한 타입 지정 추가](migration_12.md#change-floats-12)

  참고: [#4018](https://www.sqlalchemy.org/trac/ticket/4018)
- **[sql] [bug] [mysql]**

  이제 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입의 결과 프로세서는 방언이 “네이티브 decimal” 모드도 지원한다고 지정하면 무조건 값을 `float()` 프로세서에 통과시킵니다. 대부분의 백엔드는 부동 소수점 데이터 타입에 대해 Python `float` 객체를 전달하지만, MySQL 백엔드는 일부 경우 이를 제공하는 데 필요한 타입 정보가 없어서 float 변환을 하지 않으면 `Decimal`을 반환합니다.

  더 보기

  [“float” 데이터 타입에 더 강력한 타입 지정 추가](migration_12.md#change-floats-12)

  참고: [#4020](https://www.sqlalchemy.org/trac/ticket/4020)
- **[sql] [bug]**

  SQL 문에 전달되는 Python “float” 값의 처리를 더 엄격하게 했습니다. 이제 “float” 값은 이전처럼 Decimal로 강제 변환하는 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 데이터 타입이 아니라 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 데이터 타입과 연관되어, SQLite에서 내보내던 혼란스러운 경고와 Decimal로의 불필요한 강제 변환이 사라집니다.

  더 보기

  [“float” 데이터 타입에 더 강력한 타입 지정 추가](migration_12.md#change-floats-12)

  참고: [#4017](https://www.sqlalchemy.org/trac/ticket/4017)
- **[sql] [bug]**

  LIKE, IS, IN, MATCH, 같음, 보다 큼, 보다 작음 등 모든 비교 연산자의 우선순위를 하나의 수준으로 병합하여, 이들을 서로에 대해 사용하는 표현식이 그 사이에 괄호를 생성하도록 했습니다. 이는 이 연산자들을 모두 동일한 우선순위로 두는 Oracle, MySQL 등의 데이터베이스와, 9.5부터 마찬가지로 연산자 우선순위를 평탄화한 PostgreSQL이 명시한 연산자 우선순위에 부합합니다.

  더 보기

  [비교 연산자의 연산자 우선순위 평탄화](migration_12.md#change-3999)

  참고: [#3999](https://www.sqlalchemy.org/trac/ticket/3999)
- **[sql] [bug]**

  [`ColumnOperators.is_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 또는 비슷한 것을 사용한 표현식의 타입이 “boolean” 타입이 아니라 “nulltype”이 되던 문제와, 타입이 지정되지 않은 표현식에 사용자 정의 비교 연산자를 사용할 때의 같은 문제를 고쳤습니다. 이 타입은 결과 행 처리뿐만 아니라 더 큰 컨텍스트에서 표현식이 동작하는 방식에도 영향을 줄 수 있습니다.

  참고: [#3873](https://www.sqlalchemy.org/trac/ticket/3873)
- **[sql] [bug]**

  레이블이 지정된 표현식에 [`not_()`](../core/sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_") 수정자를 적용할 때 내부 요소가 올바르게 부정되도록 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 구문의 부정을 수정했습니다.

  참고: [#3969](https://www.sqlalchemy.org/trac/ticket/3969)
- **[sql] [bug]**

  SQL 문의 퍼센트 기호를 이스케이프 목적으로 “두 번 겹쳐 쓰는” 시스템을 다듬었습니다. 주로 [`literal_column`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구문과 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 같은 연산자에 관련된 퍼센트 기호의 “이중화”는 이제 사용 중인 DBAPI가 명시한 paramstyle에 따라 이루어집니다. PostgreSQL과 MySQL 드라이버에서 흔한, 퍼센트 기호에 민감한 paramstyle에서는 이중화가 일어나고, SQLite 같은 다른 paramstyle에서는 일어나지 않습니다. 이로써 [`literal_column`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구문을 데이터베이스에 더 독립적으로 사용할 수 있습니다.

  더 보기

  [literal_column()의 퍼센트 기호를 이제 조건부로 이스케이프](migration_12.md#change-3740)

  참고: [#3740](https://www.sqlalchemy.org/trac/ticket/3740)
- **[sql] [bug]**

  sqltext가 단순 문자열이 아니라 Core 표현식인 경우, 열 수준 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")가 하위 방언 컴파일러로 SQL 표현식을 컴파일하지 못하고 리터럴 값을 인라인으로 생성하기 위한 적절한 플래그도 적용하지 못하던 버그를 수정했습니다. 테이블 수준 검사 제약 조건에 대해서는 오래전 0.9에서 [#2742](https://www.sqlalchemy.org/trac/ticket/2742)의 일부로 수정되었으며, 테이블 수준에서는 단순 문자열 표현식보다 Core SQL 표현식을 쓰는 경우가 더 흔합니다.

  참고: [#3957](https://www.sqlalchemy.org/trac/ticket/3957)
- **[sql] [bug]**

  SQL 자체가 일반 텍스트처럼 타입이 지정되지 않은 표현식인 경우, “사전 실행(pre-execute)” 코드 경로에서 INSERT 시 SQL 지향 Python 측 열 기본값이 제대로 실행되지 못할 수 있던 버그를 수정했습니다. “사전 실행” 코드 경로는 꽤 드물지만, RETURNING을 사용하지 않을 때 SQL 기본값이 있는 정수가 아닌 기본 키 열에 적용될 수 있습니다.

  참고: [#3923](https://www.sqlalchemy.org/trac/ticket/3923)
- **[sql] [bug]**

  열 수준 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")와 [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate")가 렌더링하는 COLLATE에 사용되는 표현식은 이제 이름이 대소문자를 구분하는 경우, 예를 들어 대문자가 있는 경우 식별자로서 따옴표로 묶입니다. 이미 따옴표로 묶이고 있는 타입 수준 콜레이션에는 영향이 없습니다.

  더 보기

  [열 수준 COLLATE 키워드가 이제 콜레이션 이름을 따옴표로 묶음](migration_12.md#change-3785)

  참고: [#3785](https://www.sqlalchemy.org/trac/ticket/3785)
- **[sql] [bug]**

  열 컨텍스트에서 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체를 사용하면 자신을 괄호로 묶인 표현식으로 그룹화하려 할 때 인수 오류가 발생하던 버그를 수정했습니다. [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 이런 식으로 사용하는 것은 아직 완전히 지원되는 API가 아니지만, 일부 최종 사용자 레시피에 적용되며 향후 일부 PostgreSQL 기능을 지원하는 데 더 중요한 역할을 할 수 있습니다.

  참고: [#3939](https://www.sqlalchemy.org/trac/ticket/3939)

### schema

- **[schema] [bug]**

  ”로컬” 열과 “원격” 열의 수가 일치하지 않게 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 생성하면 이제 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 그렇지 않으면 제약 조건의 내부 상태가 잘못됩니다. 이는 방언의 리플렉션 과정이 외래 키 제약 조건에 대해 일치하지 않는 열 집합을 생성하는 조건에도 영향을 줍니다.

  This change is also **backported** to: 1.1.10

  참고: [#3949](https://www.sqlalchemy.org/trac/ticket/3949)

### postgresql

- **[postgresql] [bug]**

  1.1.8에서 출시된 PostgreSQL 버전 문자열 “10devel”을 올바르게 처리하는 수정에 이어, “10beta1” 형식의 버전 문자열을 처리하도록 정규 표현식을 추가로 보강했습니다. PostgreSQL은 이제 이 정보를 얻는 더 나은 방법을 제공하지만, 오래된 PostgreSQL 데이터베이스나 대체 PostgreSQL 데이터베이스와의 호환성 위험을 최소화하기 위해 적어도 1.1.x까지는 정규 표현식을 유지합니다.

  This change is also **backported** to: 1.1.11

  참고: [#4005](https://www.sqlalchemy.org/trac/ticket/4005)
- **[postgresql] [bug]**

  콜레이션이 있는 문자열 타입과 함께 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 사용하면 CREATE TABLE 안에서 올바른 구문을 생성하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 1.1.11

  참고: [#4006](https://www.sqlalchemy.org/trac/ticket/4006)
- **[postgresql] [bug]**

  GRANT, REVOKE 키워드에 대한 “자동 커밋” 지원을 추가했습니다. Jacob Hayes님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.10
- **[postgresql] [bug]**

  ”PostgreSQL 10devel” 같은 개발 버전의 PostgreSQL 버전 문자열을 파싱하는 지원을 추가했습니다. Sean McCully님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.8
- **[postgresql] [bug]**

  기본 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입이 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")의 바인드/결과 처리기를 호출하지 않던 버그를 수정했습니다.

  참고: [#3964](https://www.sqlalchemy.org/trac/ticket/3964)
- **[postgresql] [bug]**

  PostgreSQL `INTERVAL` 데이터 타입을 리플렉션할 때 “YEAR”, “MONTH”, “DAY TO MINUTE” 등 가능한 모든 “fields” 식별자에 대한 지원을 추가했습니다. 또한 [`INTERVAL`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL "sqlalchemy.dialects.postgresql.INTERVAL") 데이터 타입 자체에도 이제 이러한 한정자를 지정할 수 있는 새 매개변수 [`INTERVAL.fields`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL.params.fields "sqlalchemy.dialects.postgresql.INTERVAL")가 포함됩니다. 이 한정자는 리플렉션/검사 시 결과 데이터 타입에도 다시 반영됩니다.

  더 보기

  [INTERVAL의 필드 지정 지원, 완전한 리플렉션 포함](migration_12.md#change-3959)

  참고: [#3959](https://www.sqlalchemy.org/trac/ticket/3959)

### mysql

- **[mysql] [feature]**

  MySQL의 ON DUPLICATE KEY UPDATE를 위한 MySQL 전용 [`Insert`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert "sqlalchemy.dialects.mysql.dml.Insert") 객체 지원을 추가했습니다. Michael Doronin님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [INSERT..ON DUPLICATE KEY UPDATE 지원](migration_12.md#change-4009)

  참고: [#4009](https://www.sqlalchemy.org/trac/ticket/4009)
- **[mysql] [bug]**

  MySQL 5.7은 “SHOW VARIABLES” 명령에 대한 권한 제한을 도입했습니다. MySQL 방언은 이제 특히 SQL_MODE의 초기 조회에서 SHOW가 행을 반환하지 않는 경우를 처리하며, 행이 존재할 수 있도록 사용자 권한을 수정해야 한다는 경고를 내보냅니다.

  This change is also **backported** to: 1.1.11

  참고: [#4007](https://www.sqlalchemy.org/trac/ticket/4007)
- **[mysql] [bug]**

  매개변수와 함께 사용하는 데 방해가 되던, 오래되고 불필요한 MySQL 함수 UTC_TIMESTAMP의 가로채기를 제거했습니다.

  This change is also **backported** to: 1.1.10

  참고: [#3966](https://www.sqlalchemy.org/trac/ticket/3966)
- **[mysql] [bug]**

  CREATE TABLE을 렌더링할 때 PARTITION 옵션과 함께 테이블 옵션을 렌더링하는 것과 관련된 MySQL 방언의 버그를 수정했습니다. PARTITION 관련 옵션은 테이블 옵션 뒤에 와야 하는데 이전에는 이 순서가 강제되지 않았습니다.

  This change is also **backported** to: 1.1.10

  참고: [#3961](https://www.sqlalchemy.org/trac/ticket/3961)
- **[mysql] [bug]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 호출할 때 오래된 테이블 정의 때문에 리플렉션할 수 없는 뷰에 대한 지원을 추가했습니다. `DESCRIBE`에 응답할 수 없는 테이블에 대해서는 경고가 발생하지만 작업은 성공합니다.

  참고: [#3871](https://www.sqlalchemy.org/trac/ticket/3871)

### mssql

- **[mssql] [bug]**

  Azure 데이터 웨어하우스를 사용할 때 SQL Server 트랜잭션 격리 수준을 다른 뷰에서 가져와야 하던 버그를 수정했습니다. 이제 두 뷰 모두에 대해 쿼리를 시도하고, 그래도 계속 실패하면 새 SQL Server 버전에서 향후 임의의 API 변경에 대해 최선의 복원력을 제공하기 위해 무조건 NotImplemented를 발생시킵니다.

  This change is also **backported** to: 1.1.11

  참고: [#3994](https://www.sqlalchemy.org/trac/ticket/3994)
- **[mssql] [bug]**

  이 타입을 포함하는 리플렉션된 테이블을 CREATE TABLE로 다시 렌더링할 수 있도록 SQL Server 방언에 자리표시자 타입 [`XML`](../dialects/mssql.md#sqlalchemy.dialects.mssql.XML "sqlalchemy.dialects.mssql.XML")을 추가했습니다. 이 타입에는 특별한 왕복 동작이 없으며 현재 추가 한정 인수도 지원하지 않습니다.

  This change is also **backported** to: 1.1.11

  참고: [#3973](https://www.sqlalchemy.org/trac/ticket/3973)
- **[mssql] [bug]**

  SQL Server 방언은 이제 소유자, 그리고 선택적으로 데이터베이스 이름을 문자열 안에서 명시적으로 대괄호로 감싸면 안에 점이 있는 데이터베이스 및/또는 소유자 이름을 허용합니다. 또한 스키마 이름으로 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구문을 보내면 점을 기준으로 분할하지 않고 전체 문자열을 “소유자”로 전달합니다. [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name")은 이제 `sqlalchemy.sql` 임포트 공간에서도 사용할 수 있습니다.

  더 보기

  [점이 포함된 SQL Server 스키마 이름 지원](migration_12.md#change-2626)

  참고: [#2626](https://www.sqlalchemy.org/trac/ticket/2626)

### oracle

- **[oracle] [feature] [postgresql]**

  Oracle과 PostgreSQL이 이해하는 CACHE 매개변수와 Oracle이 이해하는 ORDER 매개변수를 렌더링할 수 있도록 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 새 키워드 [`Sequence.cache`](../core/defaults.md#sqlalchemy.schema.Sequence.params.cache "sqlalchemy.schema.Sequence")와 [`Sequence.order`](../core/defaults.md#sqlalchemy.schema.Sequence.params.order "sqlalchemy.schema.Sequence")를 추가했습니다. David Moore님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.12
- **[oracle] [feature]**

  Oracle 방언은 이제 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints"), [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")를 사용할 때 고유 제약 조건과 검사 제약 조건을 검사합니다. Oracle에는 고유 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 별개인 고유 제약 조건이 없으므로, 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 여전히 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 객체가 연결되지 않습니다. Eloy Felix님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Oracle 고유, 검사 제약 조건이 이제 리플렉션됨](migration_12.md#change-4003)

  참고: [#4003](https://www.sqlalchemy.org/trac/ticket/4003)
- **[oracle] [bug]**

  DBAPI 버전 6.0b1 이상을 사용하는 경우 cx_Oracle에 대한 2단계 트랜잭션 지원이 완전히 제거되었습니다. 역사적으로 2단계 기능은 cx_Oracle 5.x에서 어차피 사용할 수 있었던 적이 없으며, cx_Oracle 6.x는 이 기능이 의존하던 연결 수준 “twophase” 플래그를 제거했습니다.

  This change is also **backported** to: 1.1.11

  참고: [#3997](https://www.sqlalchemy.org/trac/ticket/3997)
- **[oracle] [bug]**

  cx_Oracle 버전 6.0b1에서 “b” 문자 때문에 버전 문자열 파싱이 실패하던 cx_Oracle 방언의 버그를 수정했습니다. 버전 문자열 파싱은 이제 단순한 분할이 아니라 정규 표현식으로 이루어집니다.

  This change is also **backported** to: 1.1.10

  참고: [#3975](https://www.sqlalchemy.org/trac/ticket/3975)
- **[oracle] [bug]**

  cx_Oracle 방언은 이제 “sane multi rowcount”를 지원합니다. 즉, 일련의 매개변수 집합이 DBAPI `cursor.executemany()`로 실행될 때 `cursor.rowcount`를 사용해 일치한 행 수를 확인할 수 있습니다. 이는 ORM에서 동시 수정 상황을 감지할 때 영향을 줍니다. ORM이 문을 배치로 처리하는 중에도 이제 일부 단순한 조건을 감지할 수 있으며, 더 엄격한 버전 관리 기능을 사용할 때에도 ORM이 여전히 문 배치 처리를 사용할 수 있습니다. 이 플래그는 이제 흔히 쓰이는 버전 5.0 이상을 전제로 cx_Oracle에 활성화됩니다.

  참고: [#3932](https://www.sqlalchemy.org/trac/ticket/3932)
- **[oracle] [bug]**

  Oracle 리플렉션은 이제 외래 키 제약 조건에 부여된 이름을 “정규화”합니다. 즉, 대소문자를 구분하지 않는 이름이면 모두 소문자로 반환합니다. 이는 인덱스와 기본 키 제약 조건, 모든 테이블 이름과 열 이름에는 이미 적용되던 동작입니다. 이로써 처음에 대소문자를 구분하지 않도록 지정된 외래 키 제약 조건 이름을 Alembic 자동 생성 스크립트가 올바르게 비교하고 렌더링할 수 있습니다.

  더 보기

  [Oracle 외래 키 제약 조건 이름이 이제 “이름 정규화”됨](migration_12.md#change-3276)

  참고: [#3276](https://www.sqlalchemy.org/trac/ticket/3276)

### misc

- **[feature] [ext]**

  메모리 사용을 줄이기 위해 세션 전체에서 베이크된 쿼리(baked query)를 비활성화할 수 있도록 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 새 플래그 [`Session.enable_baked_queries`](../orm/session_api.md#sqlalchemy.orm.Session.params.enable_baked_queries "sqlalchemy.orm.Session")를 추가했습니다. 또한 [`BakedQuery.bakery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery.params.bakery "sqlalchemy.ext.baked.BakedQuery")가 반환하는 베이커리를 검사할 수 있도록 새 [`Bakery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.Bakery "sqlalchemy.ext.baked.Bakery") 래퍼를 추가했습니다.
- **[bug] [ext]**

  선언적 클래스가 가비지 컬렉션되는 동안 새로운 automap prepare() 작업이 동시에 일어나면서 매우 드물게 gc 이후 아직 완전히 처리되지 않은 weakref를 만나는 경우, “None”을 클래스로 테스트하지 않도록 보호했습니다.

  This change is also **backported** to: 1.1.10

  참고: [#3980](https://www.sqlalchemy.org/trac/ticket/3980)
- **[bug] [ext]**

  [`Mutable.as_mutable()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable") 메서드가 `TypeEngine.copy()`로 복사된 타입을 추적하지 않던 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable")의 버그를 수정했습니다. [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스가 이제 [`SchemaEventTarget`](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")의 서브클래스이고, 이는 무엇보다 부모 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 복사될 때 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입도 복사해야 함을 나타내므로, 1.0과 비교해 1.1에서 회귀가 더 두드러졌습니다. 이러한 복사는 믹스인이나 추상 클래스와 함께 선언적 방식을 사용할 때 흔합니다.

  This change is also **backported** to: 1.1.8

  참고: [#3950](https://www.sqlalchemy.org/trac/ticket/3950)
- **[bug] [ext]**

  `Result.count()` 메서드에 바인드 매개변수(예: 보통 [`Query.params()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.params "sqlalchemy.orm.Query.params")로 설정하는 것)에 대한 지원을 추가했습니다. 이전에는 매개변수 지원이 누락되어 있었습니다. Pat Deegan님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.1.8
- **[bug] [ext]**

  `AssociationProxy.any()`, `AssociationProxy.has()`, `AssociationProxy.contains()` 비교 메서드는 이제 그 자체도 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")인 어트리뷰트로의 연결을 재귀적으로 지원합니다.

  더 보기

  [AssociationProxy any(), has(), contains()가 연쇄된 연관 프록시와 함께 동작](migration_12.md#change-3769)

  참고: [#3769](https://www.sqlalchemy.org/trac/ticket/3769)
- **[bug] [ext]**

  컬렉션을 변경하는 데 이들 변경 메서드를 사용할 때 변경 이벤트가 발생하도록, [`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")에 제자리 변경 연산자 `__ior__`, `__iand__`, `__ixor__`, `__isub__`를, [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")에 `__iadd__`를 구현했습니다.

  더 보기

  [MutableSet, MutableList에서 제자리 변경 연산자가 동작](migration_12.md#change-3853)

  참고: [#3853](https://www.sqlalchemy.org/trac/ticket/3853)
- **[bug] [declarative]**

  [`declared_attr.cascading`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 수정자를 선언적 믹스인 클래스나 `__abstract__` 클래스가 아니라 매핑될 클래스에 직접 선언된 선언적 어트리뷰트와 함께 사용하면 경고가 발생합니다. [`declared_attr.cascading`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading") 수정자는 현재 믹스인/추상 클래스에만 적용됩니다.

  참고: [#3847](https://www.sqlalchemy.org/trac/ticket/3847)
- **[bug] [ext]**

  `list.append()`를 사용하고 있고 연관 프록시가 끝점 컬렉션에 접근할 때 지연 로딩이 호출되는 경우, 새로 생성된 연관 객체에 대한 때 이른 자동 플러시를 방지할 수 있도록 연관 프록시 리스트 컬렉션을 개선했습니다. 이제 연관 객체를 생성하는 creator를 호출하기 전에 끝점 컬렉션에 먼저 접근합니다.

  참고: [#3941](https://www.sqlalchemy.org/trac/ticket/3941)
- **[bug] [ext]**

  [`sqlalchemy.ext.hybrid.hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 클래스는 이제 `@setter`, `@expression` 등의 변경자를 여러 서브클래스에 걸쳐 여러 번 호출하는 것을 지원하며, 특정 하이브리드를 여러 서브클래스나 다른 클래스에서 용도에 맞게 다시 쓸 수 있도록 `@getter` 변경자를 제공합니다. 이는 이제 표준 Python의 `@property` 동작과 일치합니다.

  더 보기

  [하이브리드 어트리뷰트가 서브클래스 간 재사용, @getter 재정의를 지원](migration_12.md#change-3911-3912)

  참고: [#3911](https://www.sqlalchemy.org/trac/ticket/3911), [#3912](https://www.sqlalchemy.org/trac/ticket/3912)
- **[bug] [ext]**

  `sqlalchemy.ext.serializer` 확장에서 “어노테이션된” SQL 요소(ORM이 여러 유형의 SQL 표현식에 대해 생성하는 것)를 안정적으로 직렬화할 수 없던 버그를 수정했습니다. 또한 직렬화기의 기본 pickle 수준을 “HIGHEST_PROTOCOL”로 올렸습니다.

  참고: [#3918](https://www.sqlalchemy.org/trac/ticket/3918)
