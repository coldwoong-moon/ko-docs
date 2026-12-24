<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_10.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 1.0 변경 이력

## 1.0.19

릴리스: August 3, 2017

### oracle

- **[oracle] [bug] [performance] [py2k]**

  [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에 대한 수정으로 발생한 성능 회귀를 수정했습니다. cx_Oracle은 버전 5.3부터 네임스페이스에서 `.UNICODE` 심볼을 제거했는데, 이것이 cx_Oracle의 “WITH_UNICODE” 모드가 무조건 켜진 것으로 해석되어, SQLAlchemy 쪽에서 모든 문자열을 무조건 유니코드로 변환하는 함수가 호출되면서 성능에 영향을 주었습니다. 실제로 cx_Oracle 작성자에 따르면 “WITH_UNICODE” 모드는 5.1부터 완전히 제거되었으므로, 비용이 큰 유니코드 변환 함수는 더 이상 필요하지 않으며 Python 2에서 cx_Oracle 5.1 이상이 감지되면 비활성화됩니다. [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에서 제거되었던 “WITH_UNICODE” 모드에 대한 경고도 복원되었습니다.

  참고: [#4035](https://www.sqlalchemy.org/trac/ticket/4035)

## 1.0.18

릴리스: July 24, 2017

### oracle

- **[oracle] [bug]**

  cx_Oracle의 WITH_UNICODE 모드에 대한 수정입니다. 이제 cx_Oracle 5.3이 빌드에서 이 플래그를 켜진 상태로 하드코딩하는 것으로 보여 드러난 문제로, 이 모드를 사용하는 내부 메서드가 올바른 시그니처를 사용하지 않고 있었습니다.

  참고: [#3937](https://www.sqlalchemy.org/trac/ticket/3937)

### tests

- **[tests] [bug] [py3k]**

  Python 3.6.2부터 적용된 컨텍스트 관리자 관련 변경과 호환되지 않던 테스트 픽스처의 문제를 수정했습니다.

  참고: [#4034](https://www.sqlalchemy.org/trac/ticket/4034)

## 1.0.17

릴리스: January 17, 2017

### orm

- **[orm] [bug]**

  다형성 상속도 함께 사용 중일 때 여러 엔티티에 대한 조인 즉시 로딩에서 “‘NoneType’ object has no attribute ‘isa’” 오류가 발생하던 버그를 수정했습니다. 이 문제는 [#3611](https://www.sqlalchemy.org/trac/ticket/3611)에 대한 수정으로 생긴 것입니다.

  참고: [#3884](https://www.sqlalchemy.org/trac/ticket/3884)

### misc

- **[bug] [py3k]**

  ’r’ 수정자가 없는 이스케이프 문자열과 관련된 Python 3.6 DeprecationWarning을 수정하고, Python 3.6에 대한 테스트 커버리지를 추가했습니다.

  참고: [#3886](https://www.sqlalchemy.org/trac/ticket/3886)

## 1.0.16

릴리스: November 15, 2016

### orm

- **[orm] [bug]**

  [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")에서 다른 이름이 지정된 기본 키 어트리뷰트가 UPDATE 문에 제대로 추적되지 않던 버그를 수정했습니다.

  참고: [#3849](https://www.sqlalchemy.org/trac/ticket/3849)
- **[orm] [bug]**

  polymorphic_on이 CASE 표현식처럼 매핑되지 않은 표현식으로 설정된, 다형적으로 로드되는 매퍼에 대해 조인 즉시 로딩이 실패하던 버그를 수정했습니다.

  참고: [#3800](https://www.sqlalchemy.org/trac/ticket/3800)
- **[orm] [bug]**

  [`Session.bind_mapper()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper"), [`Session.bind_table()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 또는 생성자를 통해 Session에 유효하지 않은 바인드를 전달했을 때 발생해야 하는 ArgumentError가 올바르게 발생하지 않던 버그를 수정했습니다.

  참고: [#3798](https://www.sqlalchemy.org/trac/ticket/3798)
- **[orm] [bug]**

  `Session.bulk_save()`에서 버전 id 카운터를 구현하는 매핑과 함께 사용할 때 UPDATE가 올바르게 동작하지 않던 버그를 수정했습니다.

  참고: [#3781](https://www.sqlalchemy.org/trac/ticket/3781)
- **[orm] [bug]**

  [`Mapper.attrs`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs"), [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 및 기타 파생 어트리뷰트가, 이 접근자가 처음 호출된 뒤에 매퍼 프로퍼티나 다른 ORM 구성 요소가 매퍼/클래스에 추가되었을 때 갱신되지 않던 버그를 수정했습니다.

  참고: [#3778](https://www.sqlalchemy.org/trac/ticket/3778)

### mssql

- **[mssql] [bug]**

  ”기본 스키마 이름”을 얻는 데 사용하는 쿼리를 데이터베이스 보안 주체(principals) 테이블을 조회하는 것에서 “schema_name()” 함수를 사용하는 것으로 변경했습니다. 이전 방식을 Azure Data Warehouse 에디션에서 사용할 수 없다는 문제가 보고되었기 때문입니다. 마침내 이 방식이 모든 SQL Server 버전과 인증 방식에서 동작하기를 바랍니다.

  참고: [#3810](https://www.sqlalchemy.org/trac/ticket/3810)
- **[mssql] [bug]**

  pyodbc의 서버 버전 정보 방식을, 특히 FreeTDS에서 계속 신뢰할 수 없는 pyodbc.SQL_DBMS_VER에 의존하는 대신 SQL Server SERVERPROPERTY()를 사용하도록 업데이트했습니다.

  참고: [#3814](https://www.sqlalchemy.org/trac/ticket/3814)
- **[mssql] [bug]**

  연결 풀 재설정을 일으키는 연결 끊김 예외 목록에 오류 코드 20017 “unexpected EOF from the server”를 추가했습니다. Ken Robbins님이 풀 리퀘스트를 제공했습니다.

  참고: [#3791](https://www.sqlalchemy.org/trac/ticket/3791)
- **[mssql] [bug]**

  pyodbc 방언(및 대부분 동작하지 않는 adodbapi 방언)에서 비밀번호나 사용자 이름 필드에 있는 세미콜론이 다른 토큰의 구분자로 해석될 수 있던 버그를 수정했습니다. 이제 세미콜론이 있으면 값이 따옴표로 묶입니다.

  참고: [#3762](https://www.sqlalchemy.org/trac/ticket/3762)

### misc

- **[bug] [orm.declarative]**

  추가 열을 포함하는 조인 테이블 서브클래스의 단일 테이블 상속 서브클래스를 설정하면 매핑된 테이블의 외래 키 컬렉션이 손상되어 관계의 초기화를 방해하던 버그를 수정했습니다.

  참고: [#3797](https://www.sqlalchemy.org/trac/ticket/3797)

## 1.0.15

릴리스: September 1, 2016

### orm

- **[orm] [bug]**

  서브쿼리 즉시 로딩에서 “of_type()” 객체의 subqueryload가 일반 매핑된 클래스의 두 번째 subqueryload에 연결되거나, 여러 “of_type()” 어트리뷰트가 더 길게 연쇄될 때 조인을 올바르게 연결하지 못하던 버그를 수정했습니다.

  참고: [#3773](https://www.sqlalchemy.org/trac/ticket/3773), [#3774](https://www.sqlalchemy.org/trac/ticket/3774)

### sql

- **[sql] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 내부 메서드 `_reset_exported()`가 객체의 상태를 손상시키던 버그를 수정했습니다. 이 메서드는 선택 가능한 객체를 위한 것이며 일부 경우 ORM이 호출합니다. 잘못된 매퍼 설정으로 인해 ORM이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해 이를 호출할 수 있었습니다.

  참고: [#3755](https://www.sqlalchemy.org/trac/ticket/3755)

### mysql

- **[mysql] [bug]**

  URL 쿼리 문자열에서 다음 MySQL/Connector 불리언 및 정수 인수를 파싱하는 지원을 추가했습니다: connection_timeout, connect_timeout, pool_size, get_warnings, raise_on_warnings, raw, consume_results, ssl_verify_cert, force_ipv6, pool_reset_session, compress, allow_local_infile, use_pure.

  참고: [#3787](https://www.sqlalchemy.org/trac/ticket/3787)

### misc

- **[bug] [ext]**

  `sqlalchemy.ext.baked`에서 여러 서브쿼리 로더가 관련될 때 변수 범위 문제로 인해 서브쿼리 즉시 로더 쿼리의 언베이킹(unbaking)이 실패하던 버그를 수정했습니다. Mark Hahnenberg님이 풀 리퀘스트를 제공했습니다.

  참고: [#3743](https://www.sqlalchemy.org/trac/ticket/3743)

## 1.0.14

릴리스: July 6, 2016

### examples

- **[examples] [bug]**

  examples/vertical/dictlike-polymorphic.py 예제에서 발생하여 예제 실행을 막던 회귀를 수정했습니다.

  참고: [#3704](https://www.sqlalchemy.org/trac/ticket/3704)

### engine

- **[engine] [bug] [postgresql]**

  [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 인수와 함께 사용하는 스키마 간 외래 키 리플렉션에서, 스키마가 “비어 있는” [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 나타낼 방법이 없어 “기본” 스키마에 있는 참조 대상 테이블이 실패하던 버그를 수정했습니다. [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 및 [`Sequence.schema`](../core/defaults.md#sqlalchemy.schema.Sequence.params.schema "sqlalchemy.schema.Sequence")에 사용할 수 있는 값으로 특수 심볼 `sqlalchemy.schema.BLANK_SCHEMA`가 추가되었으며, 이는 [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData")가 지정된 경우에도 스키마 이름을 강제로 `None`으로 해야 함을 나타냅니다.

  참고: [#3716](https://www.sqlalchemy.org/trac/ticket/3716)

### sql

- **[sql] [bug]**

  SQL 수학 부정 연산자에서 표현식의 타입이 더 이상 원래의 숫자 타입이 아니게 되던 문제를 수정했습니다. 이로 인해 타입이 결과 집합 동작을 결정하는 경우에 문제가 발생했습니다.

  참고: [#3735](https://www.sqlalchemy.org/trac/ticket/3735)
- **[sql] [bug]**

  1.0 시리즈에서 `__slots__`로 전환하면서 sqlalchemy.util.Properties의 `__getstate__` / `__setstate__` 메서드가 동작하지 않던 버그를 수정했습니다. 이 문제는 일부 서드파티 애플리케이션에 영향을 주었을 수 있습니다. Pieter Mulder님이 풀 리퀘스트를 제공했습니다.

  참고: [#3728](https://www.sqlalchemy.org/trac/ticket/3728)
- **[sql] [bug]**

  `FromClause.count()`는 1.1에서 사용 중단될 예정입니다. 이 함수는 테이블의 임의의 열을 사용하므로 신뢰할 수 없습니다. Core에서는 `func.count()`를 사용하는 것이 좋습니다.

  참고: [#3724](https://www.sqlalchemy.org/trac/ticket/3724)
- **[sql] [bug]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구조에서 재귀 CTE에서 흔히 그렇듯 union이 사용될 때 제대로 복제되지 않던 버그를 수정했습니다. 이 잘못된 복제로 인해 CTE가 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 같은 다양한 ORM 컨텍스트에서 사용될 때 오류가 발생했습니다.

  참고: [#3722](https://www.sqlalchemy.org/trac/ticket/3722)
- **[sql] [bug]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")가 `unique=True` 매개변수가 있는 각 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 대해 중복된 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")를 만들던 버그를 수정했습니다.

  참고: [#3721](https://www.sqlalchemy.org/trac/ticket/3721)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 방언이 SERIAL 대신 SMALLSERIAL 또는 BIGSERIAL을 렌더링해야 하는지 결정할 때 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 및 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 타입을 충분히 깊게 검사하지 않던 버그를 수정했습니다.

  참고: [#3739](https://www.sqlalchemy.org/trac/ticket/3739)

### oracle

- **[oracle] [bug]**

  [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update")에서 LIMIT/OFFSET에 대한 Oracle “rownum” 방식이 “OF” 절 안의 표현식을 처리하지 못하던 버그를 수정했습니다. 이 표현식은 서브쿼리 안의 표현식을 참조하면서 최상위 수준에 명시되어야 합니다. 이제 필요한 경우 표현식이 서브쿼리에 추가됩니다.

  참고: [#3741](https://www.sqlalchemy.org/trac/ticket/3741)

## 1.0.13

릴리스: May 16, 2016

### orm

- **[orm] [bug]**

  [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")의 “evaluate” 전략이 “콜러블” 값을 가진 바인드 매개변수를 처리하지 못하던 버그를 수정했습니다. 이는 관계를 따라 다대일 동등 표현식으로 필터링할 때 발생합니다.

  참고: [#3700](https://www.sqlalchemy.org/trac/ticket/3700)
- **[orm] [bug]**

  깊은 클래스 상속 계층 구조를 여러 매퍼 설정 단계와 함께 사용할 때, 역참조에 사용되는 이벤트 리스너가 의도치 않게 여러 번 적용될 수 있던 버그를 수정했습니다.

  참고: [#3710](https://www.sqlalchemy.org/trac/ticket/3710)
- **[orm] [bug]**

  [`Query.group_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.group_by "sqlalchemy.orm.Query.group_by") 메서드에 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 전달하면 객체를 SQL 조각으로 해석하는 대신 오류가 발생하던 버그를 수정했습니다.

  참고: [#3706](https://www.sqlalchemy.org/trac/ticket/3706)
- **[orm] [bug]**

  [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 전달되는 `func` 구성 요소에 익명 레이블이 적용됩니다. 따라서 같은 어트리뷰트를 열 표현식으로 두 번 참조하면 이름의 중복이 제거되어 “모호한 열” 오류를 피할 수 있습니다. 이전에는 이름의 익명화를 해제하기 위해 `.label(None)`을 적용해야 했습니다.

  참고: [#3663](https://www.sqlalchemy.org/trac/ticket/3663)
- **[orm] [bug]**

  1.0 시리즈의 ORM 로딩에서, 예상한 열이 없을 때 발생하는 예외가 예상되는 [`NoSuchColumnError`](../core/exceptions.md#sqlalchemy.exc.NoSuchColumnError "sqlalchemy.exc.NoSuchColumnError")가 아니라 잘못하여 `NoneType` 오류가 되던 회귀를 수정했습니다.

  참고: [#3658](https://www.sqlalchemy.org/trac/ticket/3658)

### examples

- **[examples] [bug]**

  ”방향 그래프” 예제가 더 이상 노드의 정수 식별자를 의미 있는 것으로 간주하지 않도록 변경했습니다. 이제 “higher” / “lower” 참조는 양방향의 상호 간선을 허용합니다.

  참고: [#3698](https://www.sqlalchemy.org/trac/ticket/3698)

### sql

- **[sql] [bug]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 `case_sensitive=False`를 사용할 때 결과 집합이 중복된 열 이름을 올바르게 처리하지 못하던 버그를 수정했습니다. 이로 인해 1.0에서는 문 실행 시 오류가 발생하고 1.1에서는 “모호한 열” 예외가 동작하지 않았습니다.

  참고: [#3690](https://www.sqlalchemy.org/trac/ticket/3690)
- **[sql] [bug]**

  EXISTS 표현식의 부정이 결과에서 불리언으로 올바르게 타입 지정되지 않고, 부정되지 않은 EXISTS 구성 요소와 달리 SELECT 목록에서 익명으로 별칭 지정되지도 않던 버그를 수정했습니다.

  참고: [#3682](https://www.sqlalchemy.org/trac/ticket/3682)
- **[sql] [bug]**

  [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 단일 매개변수 매핑이 아니라 매개변수 매핑의 리스트로 호출한 경우 “소비되지 않은 열 이름” 예외가 발생하지 않던 버그를 수정했습니다. Athena Yao님이 풀 리퀘스트를 제공했습니다.

  참고: [#3666](https://www.sqlalchemy.org/trac/ticket/3666)

### postgresql

- **[postgresql] [bug]**

  오류 문자열 “SSL error: decryption failed or bad record mac”에 대한 연결 끊김 감지 지원을 추가했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  참고: [#3715](https://www.sqlalchemy.org/trac/ticket/3715)

### mssql

- **[mssql] [bug]**

  SQL Server에서 OFFSET select에 적용되는 ROW_NUMBER OVER 절이, 문의 ORDER BY 조건에서 사용하는 레이블 이름과 겹치는 로컬 문의 일반 열로 부적절하게 대체되던 버그를 수정했습니다.

  참고: [#3711](https://www.sqlalchemy.org/trac/ticket/3711)
- **[mssql] [bug] [oracle]**

  1.0 시리즈에서 나타난 회귀로, Oracle 및 SQL Server 방언이 LIMIT/OFFSET 동작을 제공하기 위해 SELECT를 서브쿼리로 감쌀 때, 원래 SELECT 문이 어떤 열과 그 열의 레이블처럼 같은 열을 여러 번 참조하면 결과 집합의 열을 잘못 처리하던 문제를 수정했습니다. 이 문제는 [#3658](https://www.sqlalchemy.org/trac/ticket/3658)과 관련이 있는데, 오류가 발생했을 때 열을 찾을 수 없다고 보고하는 대신 `NoneType` 오류도 일으켰기 때문입니다.

  참고: [#3657](https://www.sqlalchemy.org/trac/ticket/3657)

### oracle

- **[oracle] [bug]**

  cx_Oracle 연결 과정에서 사용자, 비밀번호, dsn 중 하나가 비어 있으면 TypeError가 발생하던 버그를 수정했습니다. 이로 인해 Oracle 데이터베이스에 대한 외부 인증과 기본 dsn으로의 연결이 불가능했습니다. 이제 연결 문자열 oracle://은 운영 체제 사용자 이름을 사용하여 기본 dsn에 로그인하며, 이는 sqlplus에서 ‘/’로 연결하는 것과 같습니다.

  참고: [#3705](https://www.sqlalchemy.org/trac/ticket/3705)
- **[oracle] [bug]**

  바이너리 및 기타 LOB 타입이 관련될 때 주로 Oracle이 사용하는 결과 프록시의 버그를 수정했습니다. 쿼리 / 문 캐싱을 사용하면, 특히 바이너리 타입 자체에 필요한 프로세서를 비롯한 모든 타입 수준 결과 프로세서가 캐시된 결과 메타데이터에서 제거되어 문을 처음 실행한 뒤 사라지던 문제였습니다.

  참고: [#3699](https://www.sqlalchemy.org/trac/ticket/3699)

### misc

- **[bug] [py3k]**

  ”to_list” 변환에서 단일 bytes 객체가 개별 문자의 리스트로 바뀌던 버그를 수정했습니다. 이는 무엇보다도 bytes 객체인 기본 키에 [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드를 사용하는 경우에 영향을 주었습니다.

  참고: [#3660](https://www.sqlalchemy.org/trac/ticket/3660)

## 1.0.12

릴리스: February 15, 2016

### orm

- **[orm] [bug]**

  [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")에서 복합 기본 키의 일부 PK 필드에만 값이 있는 객체가, 검색 가능한 기본 키가 없으므로 SELECT를 내보내지 않아야 한다는 것을 감지하는 대신, 내부 NEVER_SET 심볼이 쿼리로 새어 나간 SELECT 문을 내보내던 버그를 수정했습니다.

  참고: [#3647](https://www.sqlalchemy.org/trac/ticket/3647)
- **[orm] [bug]**

  0.9 이후의 회귀로, 0.9 방식의 로더 옵션 시스템이 단일 쿼리에서 여러 [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 로더 옵션을 처리하지 못하던 문제를 수정했습니다. 이제 같은 엔티티에 대해서도 여러 [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션이 고려됩니다.

  참고: [#3623](https://www.sqlalchemy.org/trac/ticket/3623)

### engine

- **[engine] [bug] [mysql]**

  1.0.10에서 처음 릴리스된 [#2696](https://www.sqlalchemy.org/trac/ticket/2696)을 다시 다룹니다. 이는 이미 실패한 트랜잭션을 롤백하려다 두 번째 예외로 인해 중단된 예외에 대해 경고를 내보내어, Python 2에 예외 컨텍스트 보고가 없는 점을 보완하려는 것입니다. 이 문제는 예기치 않게 사라진 세이브포인트와 관련하여 MySQL 백엔드에서 계속 발생하며, 이 경우 롤백을 시도할 때 “no such savepoint” 오류가 발생하여 원래의 조건이 무엇이었는지 가려집니다.

  이 접근 방식은 Core의 “safe reraise” 함수로 일반화되었습니다. 이 함수는 커밋을 시도하다 발생한 오류에 대응하여 트랜잭션이 롤백되는 ORM과 Core의 모든 곳에서 적용되며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 제공하는 컨텍스트 관리자를 포함하고 “RELEASE SAVEPOINT” 실패 같은 작업에도 적용됩니다. 이전에는 이 수정이 ORM 플러시/커밋 과정의 특정 경로에만 있었지만, 이제 모든 트랜잭션 컨텍스트 관리자에도 적용됩니다.

  참고: [#2696](https://www.sqlalchemy.org/trac/ticket/2696)

### sql

- **[sql] [bug]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소를 문자열 SQL로 컴파일할 때 “literal_binds” 플래그가 전파되지 않던 문제를 수정했습니다. Tim Tate님이 풀 리퀘스트를 제공했습니다.

  참고: [#3643](https://www.sqlalchemy.org/trac/ticket/3643)
- **[sql] [bug]**

  열 표현식에 Python `__contains__` 재정의를 의도치 않게 사용하면(예: `'x' in col` 사용) ARRAY 타입의 경우 무한 루프가 발생하던 문제를 수정했습니다. Python이 이를 `__getitem__` 접근으로 넘기는데 이 타입에서는 예외가 전혀 발생하지 않기 때문입니다. 전반적으로 이제 `__contains__`를 사용하면 모두 NotImplementedError가 발생합니다.

  참고: [#3642](https://www.sqlalchemy.org/trac/ticket/3642)
- **[sql] [bug]**

  0.9 시리즈 무렵 나타난 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터 구성 요소의 버그로, 언피클된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 열을 추가하면 ‘c’ 컬렉션 안에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 올바르게 설정하지 못해 ORM 설정 같은 영역에서 문제가 발생하던 것을 수정했습니다. 이는 `extend_existing` 등의 사용 사례에 영향을 줄 수 있었습니다.

  참고: [#3632](https://www.sqlalchemy.org/trac/ticket/3632)

### postgresql

- **[postgresql] [bug]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소에서 이중 콜론 표현식이 제대로 이스케이프되지 않던 버그를 수정했습니다. 예를 들어 `some\:\:expr`가 그러하며, 이는 PostgreSQL 방식의 CAST 표현식을 렌더링할 때 가장 흔히 필요합니다.

  참고: [#3644](https://www.sqlalchemy.org/trac/ticket/3644)

### mssql

- **[mssql] [bug]**

  MSSQL에서 datetime 값에 대해 사용할 때의 [`extract()`](../core/sqlelement.md#sqlalchemy.sql.expression.extract "sqlalchemy.sql.expression.extract") 함수 구문을 수정했습니다. 키워드를 둘러싼 따옴표가 제거됩니다. Guillaume Doumenc님이 풀 리퀘스트를 제공했습니다.

  참고: [#3624](https://www.sqlalchemy.org/trac/ticket/3624)
- **[mssql] [bug] [firebird]**

  일반 텍스트나 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 통해 내보낸 UPDATE 또는 DELETE 문에 대해 cursor.rowcount를 즉시 가져오는 작업이 더 이상 호출되지 않던 1.0 회귀를 수정했습니다. 이는 SQL Server ODBC 및 Firebird 드라이버처럼 커서가 닫히면 cursor.rowcount를 지우는 드라이버에 영향을 주었습니다.

  참고: [#3622](https://www.sqlalchemy.org/trac/ticket/3622)

### oracle

- **[oracle] [bug] [jython]**

  ”RETURNING” 렌더링과 관련된 Jython Oracle 컴파일러의 작은 문제를 수정하여, 현재 지원되지 않고 테스트되지 않은 이 방언이 1.0 시리즈에서 기초적으로나마 동작하도록 했습니다. Carlos Rivas님이 풀 리퀘스트를 제공했습니다.

  참고: [#3621](https://www.sqlalchemy.org/trac/ticket/3621)

### misc

- **[bug] [py3k]**

  일부 예외 재발생 시나리오에서 예외가 자기 자신의 “원인(cause)”으로 연결되던 버그를 수정했습니다. Python 3 인터프리터는 이를 문제없이 처리하지만, iPython에서는 무한 루프가 발생할 수 있었습니다.

  참고: [#3625](https://www.sqlalchemy.org/trac/ticket/3625)

## 1.0.11

릴리스: December 22, 2015

### orm

- **[orm] [bug]**

  1.0.10에서 [#3593](https://www.sqlalchemy.org/trac/ticket/3593)에 대한 수정으로 발생한 회귀를 수정했습니다. poly_subclass->class->poly_baseclass 연결의 다형성 joinedload를 위해 추가된 검사가 class->poly_subclass->class 시나리오에서 실패하던 문제입니다.

  참고: [#3611](https://www.sqlalchemy.org/trac/ticket/3611)
- **[orm] [bug]**

  [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 및 관련 메서드가 버전 id 카운터를 사용 중일 때 이를 증가시키지 않던 버그를 수정했습니다. 주어진 딕셔너리에 원래 버전 id가 필요하고 아직 이에 대한 깔끔한 오류 보고가 없으므로, 사용 경험은 여전히 다소 거칩니다.

  참고: [#3610](https://www.sqlalchemy.org/trac/ticket/3610)
- **[orm] [bug]**

  [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 플래그에 대한 주요 수정입니다. 플러시의 일부로든 대량 업데이트 작업의 일부로든 여러 UPDATE 문을 내보내야 하는 경우 이 플래그가 올바르게 적용되지 않았습니다. 또한 업데이트 문에서 RETURNING이 불필요하게 내보내졌습니다.

  참고: [#3609](https://www.sqlalchemy.org/trac/ticket/3609)
- **[orm] [bug]**

  [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드를 사용하면 이후 [`Query.with_parent()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_parent "sqlalchemy.orm.Query.with_parent") 메서드 호출이 실패하던 버그를 수정했습니다.

  참고: [#3606](https://www.sqlalchemy.org/trac/ticket/3606)

### sql

- **[sql] [bug]**

  `Update.return_defaults()`에서, SET 절에 달리 포함되지 않은 insert 기본값을 가진 모든 열(기본 키 열 등)이 UPDATE인데도 RETURNING에 렌더링되던 버그를 수정했습니다.

  참고: [#3609](https://www.sqlalchemy.org/trac/ticket/3609)

### mysql

- **[mysql] [bug]**

  MySQL 뷰를 파싱하는 데 사용하는 정규 표현식을 조정하여, 리플렉션된 뷰 소스에 “ALGORITHM” 키워드가 있다고 더 이상 가정하지 않도록 했습니다. 일부 사용자가 일부 Amazon RDS 환경에서 이 키워드가 없다고 보고했기 때문입니다.

  참고: [#3613](https://www.sqlalchemy.org/trac/ticket/3613)
- **[mysql] [bug]**

  ’generated’, ‘optimizer_costs’, ‘stored’, ‘virtual’을 포함하여 MySQL 5.7의 새 예약어를 MySQL 방언에 추가했습니다. Hanno Schlichting님이 풀 리퀘스트를 제공했습니다.

### misc

- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 pop 메서드에 대한 [#3605](https://www.sqlalchemy.org/trac/ticket/3605)의 추가 수정으로, “default” 인수가 포함되지 않던 문제를 수정했습니다.

  참고: [#3605](https://www.sqlalchemy.org/trac/ticket/3605)
- **[bug] [ext]**

  베이크드(baked) 로더 시스템에서, 베이크드 지연 로더를 설정하기 위한 시스템 전역 몽키패치가 조인 및 서브쿼리 즉시 로더처럼 지연 로딩을 대체 수단으로 사용하는 다른 로더 전략을 방해하여, 매퍼 설정 시점에 `IndexError` 예외가 발생하던 버그를 수정했습니다.

  참고: [#3612](https://www.sqlalchemy.org/trac/ticket/3612)

## 1.0.10

릴리스: December 11, 2015

### orm

- **[orm] [bug]**

  다대일 관계의 post_update에서, 어트리뷰트가 이전에 로드되지 않은 상태로 None으로 설정된 경우 UPDATE를 내보내지 못하던 문제를 수정했습니다.

  참고: [#3599](https://www.sqlalchemy.org/trac/ticket/3599)
- **[orm] [bug]**

  실제로는 [#2714](https://www.sqlalchemy.org/trac/ticket/2714)로 인해 버전 0.8.0과 0.8.1 사이에 발생한 회귀인 버그를 수정했습니다. “with_polymorphic”도 함께 사용된 상태에서 조인 즉시 로딩이 서브클래스에 바인딩된 관계를 거쳐 외부로 조인해야 하는 경우, 올바른 엔티티에서 조인하지 못하던 문제입니다.

  참고: [#3593](https://www.sqlalchemy.org/trac/ticket/3593)
- **[orm] [bug]**

  다음과 같은 경우 발생하던 joinedload 버그를 수정했습니다. a. 쿼리가 서브쿼리를 강제하는 limit/offset 조건을 포함하고 b. 관계가 “secondary”를 사용하며 c. 관계의 primaryjoin이 기본 키의 일부가 아닌 열을 참조하거나, 부모 테이블의 기본 키 열과 다른 어트리뷰트 이름을 가진 조인 상속 서브클래스 테이블의 PK 열을 참조하고 d. 쿼리가 primaryjoin에 있는 열을 지연시키는 경우로, 보통 load_only()에 포함되지 않아 그렇게 됩니다. 이 경우 필요한 열이 서브쿼리에 없어 유효하지 않은 SQL이 생성되었습니다.

  참고: [#3592](https://www.sqlalchemy.org/trac/ticket/3592)
- **[orm] [bug]**

  일부 MySQL SAVEPOINT 사례에서 관찰된 것처럼, 예외를 발생시키고 있는 [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 작업의 범위 안에서 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이 실패하는 드문 경우에는, 플러시 중 발생한 원래 데이터베이스 예외를 볼 수 없게 됩니다. 이는 Py2K가 예외 연쇄를 지원하지 않기 때문에 Py2K에서만 발생하며, Py3K에서는 원래 예외가 연쇄됩니다. 임시 해결책으로, 롤백에서 비롯된 예외를 발생시키기 전에 이 특정한 경우에 한해 최소한 원래 데이터베이스 오류의 문자열 메시지를 보여 주는 경고를 내보냅니다.

  참고: [#2696](https://www.sqlalchemy.org/trac/ticket/2696)

### orm declarative

- **[orm] [declarative] [bug]**

  Py2K에서 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 [`backref()`](../orm/relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")를 사용하는 선언적 방식 안에서, 유니코드 리터럴이 클래스나 다른 인수의 문자열 이름으로 받아들여지지 않던 버그를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

### sql

- **[sql] [feature]**

  UPDATE 문에서 매개변수 순서를 따르는 SET 절에 대한 지원을 추가했습니다. 이 기능은 [`update.preserve_parameter_order`](../core/dml.md#sqlalchemy.sql.expression.update.params.preserve_parameter_order "sqlalchemy.sql.expression.update") 플래그를 Core의 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소에 전달하거나, ORM 수준에서 [`Query.update.update_args`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update.params.update_args "sqlalchemy.orm.Query.update") 딕셔너리에 추가하고, 매개변수 자체를 2-튜플의 리스트로 전달하여 사용할 수 있습니다. 구현과 테스트를 제공한 Gorka Eguileor님께 감사드립니다.

  더 보기

  [매개변수 순서를 지정하는 업데이트](../tutorial/data_update.md#tutorial-parameter-ordered-updates)
- **[sql] [bug]**

  [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 구성 요소에서, 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 Python 측 기본값이 있을 때 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 컴파일하면 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 `._raw_columns` 컬렉션이 제자리에서 변경되던 문제를 수정했습니다. [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 컴파일한 뒤에는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소가 단독으로도 잘못된 열이 있는 상태로 컴파일되었고, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문 자체는 중복된 바인드 매개변수로 인해 두 번째 컴파일 시도에서 실패했습니다.

  참고: [#3603](https://www.sqlalchemy.org/trac/ticket/3603)
- **[sql] [bug] [postgresql]**

  열이 없지만 CHECK 제약 조건 같은 제약 조건이 있는 테이블의 CREATE TABLE이 정의에 잘못된 쉼표를 렌더링하던 버그를 수정했습니다. 이 시나리오는 자체 열이 없는 PostgreSQL INHERITS 테이블 등에서 발생할 수 있습니다.

  참고: [#3598](https://www.sqlalchemy.org/trac/ticket/3598)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 전용 “FOR UPDATE OF” SELECT 수정자가, 참조된 테이블에 스키마 한정자가 있으면 실패하던 문제를 수정했습니다. PG에서는 스키마 이름을 생략해야 합니다. Diana Clarke님이 풀 리퀘스트를 제공했습니다.

  참고: [#3573](https://www.sqlalchemy.org/trac/ticket/3573)
- **[postgresql] [bug]**

  [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint")의 “where” 절에 전달된 일부 종류의 SQL 표현식이 올바르게 받아들여지지 않던 버그를 수정했습니다. aisch님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  [`INTERVAL`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INTERVAL "sqlalchemy.dialects.postgresql.INTERVAL")의 `.python_type` 어트리뷰트가 `NotImplementedError`를 발생시키는 대신, [`python_type`](../core/type_basics.md#sqlalchemy.types.Interval.python_type "sqlalchemy.types.Interval.python_type")과 같은 방식으로 `datetime.timedelta`를 반환하도록 수정했습니다.

  참고: [#3571](https://www.sqlalchemy.org/trac/ticket/3571)

### mysql

- **[mysql] [bug]**

  MySQL 리플렉션에서 [`DATETIME`](../dialects/mysql.md#sqlalchemy.dialects.mysql.DATETIME "sqlalchemy.dialects.mysql.DATETIME"), [`TIMESTAMP`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TIMESTAMP "sqlalchemy.dialects.mysql.TIMESTAMP") 및 [`TIME`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TIME "sqlalchemy.dialects.mysql.TIME") 타입의 “소수 초 부분”이 `fsp` 어트리뷰트가 아니라 MySQL에서 사용하지 않는 `timezone` 어트리뷰트에 잘못 들어가던 버그를 수정했습니다.

  참고: [#3602](https://www.sqlalchemy.org/trac/ticket/3602)

### mssql

- **[mssql] [bug]**

  pymssql 드라이버의 연결 끊김 오류 목록에 “20006: Write to the server failed” 오류를 추가했습니다. 이 오류가 연결을 사용할 수 없게 만드는 것이 관찰되었기 때문입니다.

  참고: [#3585](https://www.sqlalchemy.org/trac/ticket/3585)
- **[mssql] [bug]**

  이제 SQL Server가 DATE 또는 TIME 열에서 유효하지 않은 날짜나 시간 형식을 반환하면 NoneType 오류로 실패하는 대신 설명이 담긴 ValueError가 발생합니다. Ed Avis님이 풀 리퀘스트를 제공했습니다.
- **[mssql] [bug]**

  정밀도가 “0”인 MSSQL 타입 DATETIME2, TIME 및 DATETIMEOFFSET에 대해 생성된 DDL이 정밀도 필드를 생성하지 않던 문제를 수정했습니다. Jacobo de Vera님이 풀 리퀘스트를 제공했습니다.

### tests

- **[tests] [change]**

  항상 doctest 형식이었던 ORM 및 Core 튜토리얼이 이제 Python 2와 Python 3 모두에서 일반 단위 테스트 스위트 안에서 실행됩니다.

### misc

- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 클래스에 `dict.pop()` 및 `dict.popitem()` 메서드에 대한 지원을 추가했습니다.

  참고: [#3605](https://www.sqlalchemy.org/trac/ticket/3605)
- **[bug] [py3k]**

  Py3.5, Py3.6에서 테스트가 오류나 경고 없이 통과하도록, 내부 getargspec() 호출을 업데이트하고, py36 관련 픽스처를 일부 업데이트하고, 이터레이터 두 개가 StopIteration을 발생시키는 대신 “return”하도록 변경했습니다. Jacob MacDonald님, Luri de Silvio님, Phil Jones님이 풀 리퀘스트를 제공했습니다.
- **[bug] [ext]**

  베이크드 쿼리에서 직접 사용하거나 지연 로드 안에서 사용하는 .get() 메서드가 매퍼의 “get 절”을 캐시 키의 일부로 고려하지 않아, 절이 다시 생성되면 바인드 매개변수가 일치하지 않던 문제를 수정했습니다. 이 절은 매퍼가 즉석에서 캐시하지만, 동시성이 높은 시나리오에서는 처음 접근할 때 두 번 이상 생성될 수 있습니다.

  참고: [#3597](https://www.sqlalchemy.org/trac/ticket/3597)

## 1.0.9

릴리스: October 20, 2015

### orm

- **[orm] [feature]**

  새 메서드 [`Query.one_or_none()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.one_or_none "sqlalchemy.orm.Query.one_or_none")을 추가했습니다. [`Query.one()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.one "sqlalchemy.orm.Query.one")과 같지만 행을 찾지 못하면 None을 반환합니다. esiegerman님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug] [postgresql]**

  ORM에서 UPDATE 문에 “executemany”를 사용하는 새 기능(예: [이제 플러시에서 UPDATE 문이 executemany()로 배치 처리됩니다](migration_10.md#feature-updatemany))이 서버 측 버전 생성 방식을 사용할 때 PostgreSQL 및 기타 RETURNING 백엔드에서 동작하지 않던 1.0 회귀를 수정했습니다. 서버 측 값은 RETURNING을 통해 가져오는데, 이는 executemany에서 지원되지 않기 때문입니다.

  참고: [#3556](https://www.sqlalchemy.org/trac/ticket/3556)
- **[orm] [bug]**

  내부 로깅에서 특정 종류의 내부 열 로더 옵션을 문자열화할 때 드물게 발생할 수 있던 TypeError를 수정했습니다.

  참고: [#3539](https://www.sqlalchemy.org/trac/ticket/3539)
- **[orm] [bug]**

  [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")에서, “업데이트 시 가져오기” 값이 있고 주어진 객체에 로컬로 존재하지 않는 매핑된 열이 작업 중에 AttributeError를 일으키던 버그를 수정했습니다.

  참고: [#3525](https://www.sqlalchemy.org/trac/ticket/3525)
- **[orm] [bug]**

  ”noload” 로더 전략이 다대일 관계에서 동작하지 않던 1.0 회귀를 수정했습니다. 이 로더는 딕셔너리에 “None”을 넣는 API를 사용했는데, 그 API가 더 이상 실제로 값을 쓰지 않습니다. 이는 [#3061](https://www.sqlalchemy.org/trac/ticket/3061)의 부작용입니다.

  참고: [#3510](https://www.sqlalchemy.org/trac/ticket/3510)

### examples

- **[examples] [bug]**

  ”history_meta” 예제에서 이력 추적이 빈 이력을 만날 수 있던 문제와, 다른 어트리뷰트 이름으로 키가 지정된 열이 제대로 추적되지 않던 문제 두 가지를 수정했습니다. Alex Fraser님이 수정을 제공했습니다.

### sql

- **[sql] [bug]**

  1.0에서 릴리스된 다중 VALUES insert 문용 기본값 프로세서([#3288](https://www.sqlalchemy.org/trac/ticket/3288))의 회귀를 수정했습니다. 기본값이 사용되는 경우 기본값을 가진 열의 타입이 컴파일된 문으로 전파되지 않아 바인드 수준 타입 핸들러가 호출되지 않던 문제입니다.

  참고: [#3520](https://www.sqlalchemy.org/trac/ticket/3520)

### postgresql

- **[postgresql] [bug]**

  1.0.6에서 릴리스된, 저장 옵션과 USING을 리플렉션하는 [#3455](https://www.sqlalchemy.org/trac/ticket/3455)의 새 PostgreSQL 기능을 조정하여, `reloptions` 열이 제공되지 않는 8.2 미만의 PostgreSQL 버전에서는 이 기능을 비활성화합니다. 이로써 PostgreSQL 8.0.x 버전을 기반으로 하는 Amazon Redshift가 다시 동작합니다. Pete Hollobon님이 수정을 제공했습니다.

### oracle

- **[oracle] [bug] [py3k]**

  Python 3에서 SQLAlchemy의 버전 감지에 문제를 일으키고 의도치 않게 Python 3에 올바른 유니코드 모드를 사용하지 않게 하던 cx_Oracle 버전 5.2에 대한 지원을 수정했습니다. 이로 인해 바인드 변수가 NULL로 잘못 해석되거나 행이 조용히 반환되지 않는 등의 문제가 발생했습니다.

  This change is also **backported** to: 0.7.0b1

  참고: [#3491](https://www.sqlalchemy.org/trac/ticket/3491)
- **[oracle] [bug]**

  Oracle 방언에서 이름을 모두 소문자로 강제하기 위해 따옴표로 묶은 테이블 및 기타 심볼이 리플렉션 쿼리에서 제대로 식별되지 않던 버그를 수정했습니다. 이제 “이름 정규화” 과정에서 모두 소문자로 강제된 것으로 감지되는 입력 심볼 이름에 [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 구성 요소가 적용됩니다.

  참고: [#3548](https://www.sqlalchemy.org/trac/ticket/3548)

### misc

- **[feature] [ext]**

  [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 생성자에 [`AssociationProxy.info`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.params.info "sqlalchemy.ext.associationproxy.AssociationProxy") 매개변수를 추가했습니다. [#2971](https://www.sqlalchemy.org/trac/ticket/2971)에서 추가된 [`AssociationProxy.info`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy.info "sqlalchemy.ext.associationproxy.AssociationProxy.info") 접근자에 맞춘 것입니다. 데코레이터 구문을 통해 암시적으로 생성되는 하이브리드와 달리 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")는 명시적으로 생성되므로 이것이 가능합니다.

  참고: [#3551](https://www.sqlalchemy.org/trac/ticket/3551)
- **[bug] [sybase]**

  Sybase 리플렉션과 관련된 두 가지 문제를 수정하여, 기본 키가 없는 테이블도 리플렉션할 수 있게 하고, 외래 키 감지에 관련된 SQL 문을 미리 가져오도록 하여 중첩 쿼리 시의 드라이버 문제를 피하게 했습니다. Eugene Zapolsky님이 수정을 제공했습니다. 현재는 Sybase를 테스트할 수 없어 이 변경 사항을 로컬에서 검증하지 못한다는 점에 유의하세요.

  참고: [#3508](https://www.sqlalchemy.org/trac/ticket/3508), [#3509](https://www.sqlalchemy.org/trac/ticket/3509)

## 1.0.8

릴리스: July 22, 2015

### engine

- **[engine] [bug]**

  풀이 무효화된 뒤 재연결을 시도했다가 실패한 경우, “connect” 이벤트 핸들러가 호출되지 않은 채 오래된 연결에 대해 풀 “checkout” 이벤트 핸들러가 호출될 수 있던 심각한 문제를 수정했습니다. 오래된 연결이 그대로 남아 이후 시도에서 사용되었습니다. 이 문제는 1.0.2 이후의 1.0 시리즈에서 영향이 더 큰데, 비워진 `.info` 딕셔너리도 이벤트 핸들러에 전달하기 때문입니다. 1.0.2 이전에는 `.info` 딕셔너리가 여전히 이전 것입니다.

  This change is also **backported** to: 0.7.0b1

  참고: [#3497](https://www.sqlalchemy.org/trac/ticket/3497)

### sqlite

- **[sqlite] [bug]**

  SQLite 방언에서, 이름에 점이나 공백처럼 알파벳이 아닌 문자가 포함된 UNIQUE 제약 조건을 리플렉션하면 이름이 함께 리플렉션되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3495](https://www.sqlalchemy.org/trac/ticket/3495)

### misc

- **[misc] [bug]**

  utils 안의 특정 기본 클래스가 `__slots__`를 구현하지 않아 그 클래스의 모든 서브클래스도 구현하지 않게 되고, 따라서 `__slots__`를 사용하는 이유가 무의미해지던 문제를 수정했습니다. `__slots__` 동작을 cPython과 호환되게 구현하지 않는 것으로 보이는 IronPython을 제외하면 문제를 일으키지 않았습니다.

  참고: [#3494](https://www.sqlalchemy.org/trac/ticket/3494)

## 1.0.7

릴리스: July 20, 2015

### orm

- **[orm] [bug]**

  일부 geoalchemy 타입과 numpy 타입처럼 `__eq__()`를 재정의하여 불리언으로 쓸 수 없는 객체를 반환하는 값 객체가, 작업 단위의 업데이트 작업 중에 `bool()`로 검사되던 1.0 회귀를 수정했습니다. 0.9에서는 이를 방지하기 위해 `__eq__()`의 반환값을 “is True”로 검사했습니다.

  참고: [#3469](https://www.sqlalchemy.org/trac/ticket/3469)
- **[orm] [bug]**

  ”지연된(deferred)” 어트리뷰트가 “최적화된 상속 로드” 안에서 로드되면 올바르게 채워지지 않던 1.0 회귀를 수정했습니다. 최적화된 상속 로드는 조인 테이블 상속의 경우에 내보내는 특수한 SELECT로, 기본 테이블을 로드하지 않고 조인된 테이블에 대해 만료되었거나 로드되지 않은 어트리뷰트를 채우는 데 사용됩니다. 이는 SQLA 1.0이 지연된 열의 로드를 더 이상 추측하지 않으며 명시적으로 지시받아야 한다는 사실과 관련이 있습니다.

  참고: [#3468](https://www.sqlalchemy.org/trac/ticket/3468)
- **[orm] [bug]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체 위에 있는, 동의어로 매핑된 어트리뷰트의 “부모 엔티티”가 그 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 버전이 아니라 원래 매퍼로 해석되던 1.0 회귀를 수정했습니다. 이로 인해 쿼리의 올바른 FROM 절을 알아내기 위해 이 어트리뷰트에 의존하는(예: 생성자에 주어진 유일한 대표 어트리뷰트인 경우) [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 문제가 발생했습니다.

  참고: [#3466](https://www.sqlalchemy.org/trac/ticket/3466)

### orm declarative

- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase") 확장에서, 어트리뷰트 이름과 열 이름이 다른 상태로 ABC 기본 클래스에 설정된 열이 최종 기본 클래스에 올바르게 매핑되지 않던 버그를 수정했습니다. 0.9에서는 조용히 실패했지만 1.0에서는 ArgumentError가 발생했으므로, 1.0 이전에는 알아차리지 못했을 수 있습니다.

  참고: [#3480](https://www.sqlalchemy.org/trac/ticket/3480)

### engine

- **[engine] [bug]**

  ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 사용하는 `ResultProxy`의 새 메서드([#3175](https://www.sqlalchemy.org/trac/ticket/3175)의 성능 개선 중 일부)가, 드라이버(보통 MySQL)가 cursor.description을 올바르게 생성하지 못한 경우 “this result does not return rows” 예외를 발생시키지 않고 대신 NoneType에 대한 AttributeError를 발생시키던 회귀를 수정했습니다.

  참고: [#3481](https://www.sqlalchemy.org/trac/ticket/3481)
- **[engine] [bug]**

  `ResultProxy.keys()`가 “익명” 레이블에 대해 조정되지 않은 내부 심볼 이름을 반환하던 회귀를 수정했습니다. 익명 레이블은 레이블이 없는 SQL 함수 등에 대해 생성되는 “foo_1” 형태의 레이블입니다. 이는 #918의 일부로 구현된 성능 개선의 부작용이었습니다.

  참고: [#3483](https://www.sqlalchemy.org/trac/ticket/3483)

### sql

- **[sql] [feature]**

  독립형 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수와 같은 목적을 수행하는 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast") 메서드를 추가했습니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  참고: [#3459](https://www.sqlalchemy.org/trac/ticket/3459)
- **[sql] [bug]**

  리터럴 `True` 또는 `False` 상수를 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 또는 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")와 함께 강제 변환할 때 AttributeError로 실패하던 버그를 수정했습니다.

  참고: [#3490](https://www.sqlalchemy.org/trac/ticket/3490)
- **[sql] [bug]**

  [`FunctionElement`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 사용자 정의 서브클래스나 다른 열 요소가 ‘None’ 또는 다른 유효하지 않은 객체를 `.type` 어트리뷰트로 잘못 지정했을 때, 재귀 오버플로 대신 이 예외를 보고하도록 잠재적 문제를 수정했습니다.

  참고: [#3485](https://www.sqlalchemy.org/trac/ticket/3485)
- **[sql] [bug]**

  `__rmod__` 메서드가 없어서 나머지 연산 SQL 연산자가 역방향으로 동작하지 않던 버그를 수정했습니다. dan-gittik님이 풀 리퀘스트를 제공했습니다.

### schema

- **[schema] [feature]**

  PostgreSQL과 Oracle이 지원하는 CREATE SEQUENCE의 MINVALUE, MAXVALUE, NO MINVALUE, NO MAXVALUE, CYCLE 인수에 대한 지원을 추가했습니다. jakeogh님이 풀 리퀘스트를 제공했습니다.

## 1.0.6

릴리스: June 25, 2015

### orm

- **[orm] [bug]**

  1.0 시리즈의 중대한 회귀를 수정했습니다. version_id_counter 기능에서, 객체의 행에 순 변경이 없고 관계(예: 보통 다대일)를 통해 관련된 객체가 연결되거나 연결 해제되었을 뿐인데도 객체의 버전 카운터가 증가하여, 객체의 버전 카운터만 업데이트하고 다른 것은 업데이트하지 않는 UPDATE 문이 생기던 문제입니다. 비교적 최근의 “서버 측” 및/또는 “프로그래밍 방식/조건부” 버전 카운터 기능을 사용한 경우(예: version_id_generator를 False로 설정), 이 버그로 인해 유효한 SET 절이 없는 UPDATE가 내보내질 수 있었습니다.

  참고: [#3465](https://www.sqlalchemy.org/trac/ticket/3465)
- **[orm] [bug]**

  [#3222](https://www.sqlalchemy.org/trac/ticket/3222)의 향상된 단일 상속 조인 동작이, 판별자를 전혀 사용하지 않는 단일 상속 서브클래스와의 명시적 조인 조건에 따른 JOIN에 부적절하게 적용되어 추가적인 “AND NULL” 절이 생기던 1.0 회귀를 수정했습니다.

  참고: [#3462](https://www.sqlalchemy.org/trac/ticket/3462)
- **[orm] [bug]**

  새 [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 기능에서, 행을 찾기 위해 WHERE 절에 사용하는 기본 키 열이 SET 절에도 포함되어 불필요하게 자기 자신의 값으로 설정되던 버그를 수정했습니다. Patrick Hayes님이 풀 리퀘스트를 제공했습니다.

  참고: [#3451](https://www.sqlalchemy.org/trac/ticket/3451)
- **[orm] [bug]**

  예상치 못한 사용 방식에서의 회귀를 수정했습니다. `__clause_element__()` 메서드를 사용하면서, 명시적인 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")가 아니라 ORM으로 매핑된 [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")인 객체를 반환하는 사용자 정의 [`Comparator`](../core/type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 객체가 [`Session.query()`](../orm/session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")에 표현식으로 전달될 때 올바르게 처리되지 않던 문제입니다. 0.9의 로직에서는 우연히 성공했으므로, 이제 이 사용 사례가 지원됩니다.

  참고: [#3448](https://www.sqlalchemy.org/trac/ticket/3448)

### sql

- **[sql] [bug]**

  [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 객체에 적용된 절 적응(clause adaption)이 레이블이 지정된 SQL 표현식을 모든 경우에 처리하지는 못하여, [`Label.self_group()`](../core/sqlelement.md#sqlalchemy.sql.expression.Label.self_group "sqlalchemy.sql.expression.Label.self_group")을 사용하는 모든 SQL 연산이 적응되지 않은 원래 표현식을 사용하던 버그를 수정했습니다. 그 영향 중 하나로, ORM [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소가 [`column_property`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")로 매핑된 어트리뷰트를 완전히 처리하지 못하여, 프로퍼티가 일부 종류의 SQL 비교에 사용될 때 별칭이 지정되지 않은 테이블이 새어 나올 수 있었습니다.

  참고: [#3445](https://www.sqlalchemy.org/trac/ticket/3445)

### postgresql

- **[postgresql] [feature]**

  새 키워드 인수 `postgresql_with`를 사용하여 CREATE INDEX의 저장 매개변수에 대한 지원을 추가했습니다. `postgresql_with` 플래그와 `postgresql_using` 플래그를 모두 지원하는 리플렉션도 추가했습니다. 이제 이 플래그들은 리플렉션된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 설정되며, [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes") 결과의 새 “dialect_options” 딕셔너리에도 있습니다. Pete Hollobon님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [인덱스 저장 매개변수](../dialects/postgresql.md#postgresql-index-storage)

  참고: [#3455](https://www.sqlalchemy.org/trac/ticket/3455)
- **[postgresql] [feature]**

  `stream_results` 옵션이 사용될 때 psycopg2 방언이 해석하는 새 실행 옵션 `max_row_buffer`를 추가했습니다. 이 옵션은 할당될 수 있는 행 버퍼의 크기에 제한을 설정합니다. 이 값은 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")에 전달된 정수 값을 바탕으로도 제공됩니다. mcclurem님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug] [pypy]**

  1.0.5에서 처음 릴리스된 이 문제의 수정을 다시 고쳐 psycopg2cffi JSONB 지원을 재차 수정했습니다. psycopg2cffi가 버전 2.7.1에서 갑자기 JSONB 타입의 무조건적인 디코딩을 켰기 때문입니다. 이제 버전 감지는 DBAPI가 json 인코딩을 대신 해 줄 것으로 기대하는 버전으로 2.7.1을 지정합니다.

  참고: [#3439](https://www.sqlalchemy.org/trac/ticket/3439)
- **[postgresql] [bug]**

  [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 구성 요소가 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 같은 다른 객체가 이제 지원하는 공통 기능을 지원하도록 고쳤습니다. 즉, 열 표현식을 [`cast`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")나 [`text`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 같은 임의의 SQL 표현식으로 지정할 수 있습니다.

  참고: [#3454](https://www.sqlalchemy.org/trac/ticket/3454)

### mssql

- **[mssql] [bug]**

  NULL의 INSERT + pyodbc와 함께 [`VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY") 타입을 사용할 때의 문제를 수정했습니다. pyodbc에서 NULL을 영속화하려면 특수한 객체를 전달해야 합니다. [#3039](https://www.sqlalchemy.org/trac/ticket/3039)로 인해 이제 [`VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY") 타입이 보통 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")의 기본값이므로, 이 문제는 부분적으로 1.0의 회귀입니다. pymssql 드라이버는 영향을 받지 않는 것으로 보입니다.

  참고: [#3464](https://www.sqlalchemy.org/trac/ticket/3464)

### misc

- **[bug] [documentation]**

  메서드 타입에 대한 내부 “메모이제이션” 루틴에서 Python 디스크립터를 더 이상 사용하지 않도록 수정했습니다. 이로써 Sphinx 문서화 지원을 포함하여 이 메서드들을 검사할 수 있는 기능이 복구됩니다.

  참고: [#2077](https://www.sqlalchemy.org/trac/ticket/2077)

## 1.0.5

릴리스: June 7, 2015

### orm

- **[orm] [feature]**

  플러시 과정에서 RETURNING이나 Python 측 기본값을 통해 가져온 INSERT 또는 UPDATE 수준 기본값이 호출될 때 실행되는 새 이벤트 [`InstanceEvents.refresh_flush()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush")를 추가했습니다. 이는 플러시 과정에서 어트리뷰트 및 유효성 검사 이벤트가 더 이상 호출되지 않게 된 [#3167](https://www.sqlalchemy.org/trac/ticket/3167)의 결과로 사라진 훅을 제공하기 위한 것입니다.

  참고: [#3427](https://www.sqlalchemy.org/trac/ticket/3427)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 행을 반환할 때 사용하는 “경량 이름 있는 튜플”이 `__slots__`를 올바르게 구현하지 않아 여전히 `__dict__`를 가지고 있었습니다. 이 문제는 해결되었지만, 극히 드물게 반환된 튜플에 값을 할당하던 경우 더 이상 동작하지 않습니다.

  참고: [#3420](https://www.sqlalchemy.org/trac/ticket/3420)

### engine

- **[engine] [feature]**

  새 엔진 이벤트 [`ConnectionEvents.engine_disposed()`](../core/events.md#sqlalchemy.events.ConnectionEvents.engine_disposed "sqlalchemy.events.ConnectionEvents.engine_disposed")를 추가했습니다. [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드가 호출된 뒤에 호출됩니다.
- **[engine] [feature]**

  방언 플러그인이 사용될 때, 호출자가 [`Dialect.get_dialect_cls()`](../core/internals.md#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls") 메서드를 알 필요 없이 [`URL.get_dialect()`](../core/engines.md#sqlalchemy.engine.URL.get_dialect "sqlalchemy.engine.URL.get_dialect") 메서드가 계속 최종 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체를 반환하도록 엔진 플러그인 훅을 조정했습니다.

  참고: [#3379](https://www.sqlalchemy.org/trac/ticket/3379)
- **[engine] [bug]**

  [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config")에서 사용하는 알려진 불리언 값이 올바르게 파싱되지 않던 버그를 수정했습니다. 여기에는 `pool_threadlocal`과 psycopg2 인수 `use_native_unicode`가 포함됩니다.

  참고: [#3435](https://www.sqlalchemy.org/trac/ticket/3435)
- **[engine] [bug]**

  완전히 다른 이름의 예외 클래스에 연결된 pep-249 예외 이름을 가져 SQLAlchemy 자체의 예외 래핑이 오류를 적절히 감싸지 못하게 하는, 잘못 동작하는 DBAPI의 경우에 대한 지원을 추가했습니다. 이 기능을 지원하려면 사용 중인 SQLAlchemy 방언이 새 접근자 [`DefaultDialect.dbapi_exception_translation_map`](../core/internals.md#sqlalchemy.engine.default.DefaultDialect.dbapi_exception_translation_map "sqlalchemy.engine.default.DefaultDialect.dbapi_exception_translation_map")을 구현해야 합니다. 현재 py-postgresql 방언에 대해 구현되어 있습니다.

  참고: [#3421](https://www.sqlalchemy.org/trac/ticket/3421)
- **[engine] [bug]**

  풀 checkout 이벤트 핸들러가 사용되고 핸들러 자체에서 이루어진 연결 시도가 실패하는 경우, 연결 오류의 스택 추적 자체가 해제될 때까지 이를 소유한 연결 레코드가 해제되지 않던 버그를 수정했습니다. 연결이 하나뿐인 테스트 풀을 사용하는 경우, 이는 해당 스택 추적이 해제될 때까지 풀이 완전히 체크아웃된 상태가 된다는 뜻입니다. 이는 주로 매우 특정한 디버깅 시나리오에 영향을 주며, 프로덕션 애플리케이션에서는 눈에 띄지 않았을 것입니다. 이 수정은 잡은 예외를 다시 발생시키기 전에 레코드를 명시적으로 체크인합니다.

  참고: [#3419](https://www.sqlalchemy.org/trac/ticket/3419)

### sql

- **[sql] [feature]**

  [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 안에 있는 SELECT가 사용하는 CTE에 대한 공식 지원을 추가했습니다. 이 동작은 0.9.9 이전까지 우연히 동작했으나, 0.9.9에서 [#3248](https://www.sqlalchemy.org/trac/ticket/3248)의 일부로 이루어진 관련 없는 변경으로 인해 더 이상 동작하지 않게 되었습니다. 이는 INSERT 뒤, SELECT 앞에 WITH 절을 렌더링하는 것이라는 점에 유의하세요. INSERT, UPDATE, DELETE의 최상위 수준에서 렌더링되는 CTE의 전체 기능은 이후 릴리스를 목표로 하는 새 기능입니다.

  This change is also **backported** to: 0.9.10

  참고: [#3418](https://www.sqlalchemy.org/trac/ticket/3418)

### postgresql

- **[postgresql] [bug] [pypy]**

  pypy psycopg2cffi 방언과 관련된 일부 타입 및 테스트 문제를 고쳤습니다. 특히 현재 2.7.0 버전에는 JSONB 타입에 대한 네이티브 지원이 없습니다. psycopg2 기능에 대한 버전 감지가 psycopg2cffi의 특정 하위 버전에 맞게 조정되었습니다. 또한 psycopg2cffi에서 psycopg2 기능 전체에 대한 테스트 커버리지가 활성화되었습니다.

  참고: [#3439](https://www.sqlalchemy.org/trac/ticket/3439)

### mssql

- **[mssql] [bug]**

  MSSQL 방언에 새 방언 플래그 `legacy_schema_aliasing`을 추가했습니다. False로 설정하면 매우 오래되고 쓸모없어진 동작, 즉 컴파일러가 스키마로 한정된 모든 테이블 이름을 별칭 이름으로 바꾸려는 동작이 비활성화됩니다. 이 동작은 SQL Server가 일부 상황에서 여러 부분으로 된 식별자 이름을 파싱하지 못하던, 오래되어 더 이상 찾을 수 없는 문제를 우회하기 위한 것이었습니다. 이 동작 때문에 힌트를 사용하는 문과 상관 SELECT 문을 포함하는 CRUD 문을 비롯한 더 정교한 문이 올바르게 동작하지 못했습니다. 더 복잡한 문에서 동작하도록 이 기능을 계속 고치기보다는, 최신 SQL Server 버전에서는 더 이상 필요하지 않을 것이므로 그냥 비활성화하는 편이 낫습니다. 이 플래그는 1.0.x 시리즈에서 기본값이 True이므로 이 버전 시리즈에서는 현재 동작이 바뀌지 않습니다. 1.1 시리즈에서는 기본값이 False가 됩니다. 1.0 시리즈에서 어느 값으로도 명시적으로 설정하지 않으면, 스키마로 한정된 테이블이 문에서 처음 사용될 때 모든 최신 SQL Server 버전에서는 플래그를 False로 설정하라고 권하는 경고가 발생합니다.

  더 보기

  [레거시 스키마 모드](../dialects/mssql.md#legacy-schema-rendering)

  참고: [#3424](https://www.sqlalchemy.org/trac/ticket/3424), [#3430](https://www.sqlalchemy.org/trac/ticket/3430)

### misc

- **[feature] [ext]**

  [`BakedQuery.add_criteria()`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery.add_criteria "sqlalchemy.ext.baked.BakedQuery.add_criteria") 및 [`BakedQuery.with_criteria()`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery.with_criteria "sqlalchemy.ext.baked.BakedQuery.with_criteria") 메서드에서 `*args`가 지원되는 것과 같은 방식으로, 베이크드 쿼리의 초기 콜러블에 `*args`를 전달하는 지원을 추가했습니다. Naoki INADA님이 최초 PR을 제공했습니다.
- **[feature] [ext]**

  [`MutableBase`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")에 새로운 준공개 메서드 `MutableBase._get_listen_keys()`를 추가했습니다. [`InstanceEvents.refresh()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh") 또는 [`InstanceEvents.refresh_flush()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush") 이벤트를 가로챌 때, [`MutableBase`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase") 서브클래스가 변경 가능한 타입이 연결된 키 이외의 어트리뷰트 키에 대해서도 이벤트를 전파해야 하는 경우 이 메서드를 재정의해야 합니다. 현재 이에 해당하는 예는 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")를 사용하는 컴포지트입니다.

  참고: [#3427](https://www.sqlalchemy.org/trac/ticket/3427)
- **[bug] [ext]**

  플러시 과정에서 어트리뷰트 및 유효성 검사 이벤트가 더 이상 호출되지 않게 된 [#3167](https://www.sqlalchemy.org/trac/ticket/3167)에 대한 버그 수정의 결과로 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장에 생긴 회귀를 수정했습니다. mutable 확장은 열 수준의 Python 측 기본값이 INSERT 또는 UPDATE 시 새 값을 생성하는 경우나, “즉시 기본값(eager defaults)” 모드에서 RETURNING 절로부터 값을 가져오는 경우에 이 동작에 의존하고 있었습니다. 새 값이 채워질 때 어떤 이벤트도 적용되지 않아 mutable 확장은 적절한 강제 변환이나 이력 수신을 설정할 수 없었습니다. 새 이벤트 [`InstanceEvents.refresh_flush()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush")가 추가되었으며, 이제 mutable 확장이 이 사용 사례에 이를 사용합니다.

  참고: [#3427](https://www.sqlalchemy.org/trac/ticket/3427)

## 1.0.4

릴리스: May 7, 2015

### orm

- **[orm] [bug]**

  예상치 못한 사용 방식에서의 회귀를 수정했습니다. 관계의 primaryjoin이 HSTORE처럼 해시할 수 없는 타입과의 비교를 포함하는 특이한 경우, 문 매개변수에 대한 해시 기반 검사로 인해 지연 로드가 실패하던 문제입니다. 이 검사는 1.0에서 [#3061](https://www.sqlalchemy.org/trac/ticket/3061)의 결과로 해싱을 사용하도록 변경되었고, [#3368](https://www.sqlalchemy.org/trac/ticket/3368)에서 “load on pending”보다 더 흔한 경우에도 발생하도록 변경되었습니다. 이제 값에 `__hash__` 어트리뷰트가 있는지 미리 검사합니다.

  참고: [#3416](https://www.sqlalchemy.org/trac/ticket/3416)
- **[orm] [bug]**

  `innerjoin=True`를 사용하는 조인 즉시 로드 안에서 내부 조인을 함께 이어 붙일 때 알 수 없는 조건을 방지하기 위해 [#3347](https://www.sqlalchemy.org/trac/ticket/3347)의 일부로 추가된 단언문을 완화했습니다. 일부 조인이 “secondary” 테이블을 사용하는 경우, 단언문을 통과하려면 조인을 더 풀어내야 합니다.

  참고: [#3347](https://www.sqlalchemy.org/trac/ticket/3347), [#3412](https://www.sqlalchemy.org/trac/ticket/3412)
- **[orm] [bug]**

  [`Query.column_descriptions`](../orm/queryguide/query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions")에 추가된 새 ‘entity’ 키 값에서 실패한다고 보고된 더 많은 표현식을 고치고 테스트에 추가했습니다. “from” 절을 찾아내는 로직을 다시 손질하여, 별칭이 지정된 클래스의 열을 처리하고 이러한 경우 “aliased” 플래그의 올바른 값도 보고하도록 했습니다.

  참고: [#3320](https://www.sqlalchemy.org/trac/ticket/3320), [#3409](https://www.sqlalchemy.org/trac/ticket/3409)

### schema

- **[schema] [bug]**

  [#3341](https://www.sqlalchemy.org/trac/ticket/3341)에서 도입된 향상된 제약 조건 연결 로직에서, 제약 조건이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 문자열 열 이름을 동시에 섞어 참조하는 드문 경우 열 연결 시 자동 연결하는 로직을 건너뛰게 하여 버그를 수정했습니다. 이 경우 제약 조건이 자동으로 연결되려면 모든 열이 미리 대상 테이블에 구성되어 있어야 합니다. 원래 기능과 이 변경에 관한 새 절을 마이그레이션 문서에 추가했습니다.

  더 보기

  [연결되지 않은 Column을 참조하는 제약 조건이, 참조된 열이 연결될 때 Table에 자동으로 연결될 수 있습니다](migration_10.md#change-3341)

  참고: [#3411](https://www.sqlalchemy.org/trac/ticket/3411)

### tests

- **[tests] [bug] [pypy]**

  ”pypy setup.py test”가 올바르게 동작하지 못하게 하던 임포트를 수정했습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3406](https://www.sqlalchemy.org/trac/ticket/3406)

### misc

- **[bug] [ext]**

  확장 어트리뷰트 계측 시스템을 사용할 때, 정수처럼 유효하지 않으면서 약한 참조도 불가능한 입력으로 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper")를 호출하면 올바른 예외가 발생하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3408](https://www.sqlalchemy.org/trac/ticket/3408)

## 1.0.3

릴리스: April 30, 2015

### orm

- **[orm] [bug] [pypy]**

  [#3349](https://www.sqlalchemy.org/trac/ticket/3349)로 인해 발생한, 릴리스 전 0.9.10에서 비롯된 회귀를 수정했습니다. [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 또는 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")에서 쿼리 상태를 검사할 때 빈 튜플을 `is`로 자기 자신과 비교했는데, PyPy에서는 이 경우 `True`가 나오지 않습니다. 이로 인해 0.9에서는 잘못된 경고가 발생하고 1.0에서는 예외가 발생했습니다.

  참고: [#3405](https://www.sqlalchemy.org/trac/ticket/3405)
- **[orm] [bug]**

  릴리스 전 0.9.10에서 비롯된 회귀로, [`Query.column_descriptions`](../orm/queryguide/query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions") 접근자에 새로 추가된 `entity`가, 대상 엔티티가 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 객체 같은 Core 선택 가능 객체에서 생성된 경우 실패하던 문제를 수정했습니다.

  참고: [#3320](https://www.sqlalchemy.org/trac/ticket/3320), [#3403](https://www.sqlalchemy.org/trac/ticket/3403)
- **[orm] [bug]**

  플러시 과정에서, 어트리뷰트가 UPDATE를 위해 SQL 표현식으로 설정되었고 그 SQL 표현식을 어트리뷰트의 이전 값과 비교했을 때 `==`나 `!=`가 아닌 SQL 비교가 생성되면 “Boolean value of this clause is not defined” 예외가 발생하던 회귀를 수정했습니다. 이 수정으로 작업 단위가 SQL 표현식을 이런 식으로 해석하지 않게 됩니다.

  참고: [#3402](https://www.sqlalchemy.org/trac/ticket/3402)
- **[orm] [bug]**

  [#2992](https://www.sqlalchemy.org/trac/ticket/2992)로 인해 예상치 못한 사용 방식에서 발생한 회귀를 수정했습니다. 조인 즉시 로딩과 함께 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by") 절에 넣은 텍스트 요소가, limit/offset을 처리하기 위해 조인 즉시 로드가 쿼리를 서브쿼리로 감싸야 하는 경우, 테이블에 바인딩된 열 이름으로 간주되는 방식으로 내부 쿼리의 열 절에 추가되던 문제입니다.

  원래 이 동작은 의도된 것이었습니다. `query(User).order_by('name').limit(1)` 같은 쿼리는 조인 즉시 로딩에 의해 서브쿼리 안에 들어가도록 수정되더라도 `user.name`으로 정렬됩니다. `'name'`이 FROM 절 안에서 찾을 심볼, 이 경우 `User.name`으로 해석되고, ORDER BY에 존재하도록 열 절에 복사되기 때문입니다. 그러나 이 기능은 `order_by("name")`이 FROM 절의 선택 가능 객체에 바인딩된 이름이 아니라 이미 로컬 열 절에 있는 특정 레이블 이름을 참조하는 경우를 예상하지 못합니다.

  그뿐 아니라 이 기능은 `order_by("name desc")` 같은 사용 중단된 경우에도 실패합니다. 이 경우 여기에 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 사용해야 한다는 경고가 발생하기는 하지만([`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 명시적으로 사용하는 경우에는 이 문제가 영향을 주지 않습니다), “name desc” 표현식이 열 절에 부적절하게 복사되어 여전히 이전과 다른 쿼리가 생성됩니다. 해결책은 이 기능의 “조인 즉시 로딩” 측면이 내부 열 절을 보강할 때 이러한 이른바 “레이블 참조” 표현식을, 이미 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소인 것처럼 건너뛰는 것입니다.

  참고: [#3392](https://www.sqlalchemy.org/trac/ticket/3392)
- **[orm] [bug]**

  [`MapperEvents.instrument_class()`](../orm/events.md#sqlalchemy.orm.MapperEvents.instrument_class "sqlalchemy.orm.MapperEvents.instrument_class") 이벤트의 호출 시점이 클래스 관리자가 클래스를 계측한 뒤로 옮겨져, 이벤트 문서에서 명시적으로 설명하는 것과 반대가 되던 회귀를 수정했습니다. 이렇게 바꾼 이유는 [선언적 믹스인, @declared_attr 및 관련 기능 개선](migration_10.md#feature-3150)에 설명된 새 `@declared_attr` 기능을 위해 Declarative가 클래스를 매핑하기 전에 전체 “계측 관리자”를 설정하는 단계를 거치게 되었기 때문이지만, 일관성을 위해 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 고전적 사용에도 이 변경이 적용되었습니다. 그러나 SQLSoup은 고전적 매핑에서 계측이 이루어지기 전에 계측 이벤트가 발생하는 것에 의존합니다. 고전적 매핑과 선언적 매핑 모두에서 이 동작을 되돌렸으며, 후자는 클래스 관리자를 사용하지 않는 간단한 메모이제이션으로 구현했습니다.

  참고: [#3388](https://www.sqlalchemy.org/trac/ticket/3388)
- **[orm] [bug]**

  새 [`QueryEvents.before_compile()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트에서, 이벤트 안에서 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 로드할 엔티티 컬렉션을 변경하면 SQL에는 렌더링되지만 로딩 과정에는 반영되지 않던 문제를 수정했습니다.

  참고: [#3387](https://www.sqlalchemy.org/trac/ticket/3387)

### engine

- **[engine] [feature]**

  고급 기능을 갖춘 엔진/풀 플러그인을 지원하는 새 기능이 추가되었습니다. 체크아웃된 연결 래퍼와 [`_ConnectionRecord`](../core/pooling.md#sqlalchemy.pool._ConnectionRecord "sqlalchemy.pool._ConnectionRecord") 수준에서 연결 풀에 새로운 “소프트 무효화” 기능을 추가했습니다. 이는 연결을 적극적으로 닫지 않고 다음 체크아웃 시에만 재활용한다는 점에서 최신 풀 무효화와 비슷하게 동작합니다. 본질적으로 그 기능의 연결별 버전입니다. 이를 보완하기 위해 새 이벤트 [`PoolEvents.soft_invalidate()`](../core/events.md#sqlalchemy.events.PoolEvents.soft_invalidate "sqlalchemy.events.PoolEvents.soft_invalidate")가 추가되었습니다.

  새 플래그 [`ExceptionContext.invalidate_pool_on_disconnect`](../core/connections.md#sqlalchemy.engine.ExceptionContext.invalidate_pool_on_disconnect "sqlalchemy.engine.ExceptionContext.invalidate_pool_on_disconnect")도 추가했습니다. 이를 통해 `ConnectionEvents.handle_error()` 안의 오류 핸들러가 “연결 끊김” 상태를 유지하면서도, 이벤트 안에서 개별 연결에 대한 무효화 호출을 특정한 방식으로 처리할 수 있습니다.

  참고: [#3379](https://www.sqlalchemy.org/trac/ticket/3379)
- **[engine] [feature]**

  DBAPI 연결을 생성하기 위해 [`Dialect.connect()`](../core/internals.md#sqlalchemy.engine.Dialect.connect "sqlalchemy.engine.Dialect.connect") 훅이 호출될 때 이를 가로채거나 대체할 수 있는 새 이벤트 `do_connect`를 추가했습니다. 또한 외부 플러그인이 엔트리 포인트를 사용하여 기존 방언에 이벤트를 추가할 수 있게 하는 방언 플러그인 훅 [`Dialect.get_dialect_cls()`](../core/internals.md#sqlalchemy.engine.Dialect.get_dialect_cls "sqlalchemy.engine.Dialect.get_dialect_cls") 및 [`Dialect.engine_created()`](../core/internals.md#sqlalchemy.engine.Dialect.engine_created "sqlalchemy.engine.Dialect.engine_created")를 추가했습니다.

  참고: [#3355](https://www.sqlalchemy.org/trac/ticket/3355)

### sql

- **[sql] [feature]**

  0.7.6부터 Alembic 마이그레이션이 사용하는 플레이스홀더 메서드 `TypeEngine.compare_against_backend()`를 추가했습니다. 사용자 정의 타입은 이 메서드를 구현하여 타입을 데이터베이스에서 리플렉션된 타입과 비교하는 데 도움을 줄 수 있습니다.
- **[sql] [bug]**

  SQL에서 긴 레이블을 잘라낼 때 잘리지 않은 다른 레이블과 겹치는 레이블이 만들어질 수 있던 버그를 수정했습니다. 잘라내기를 위한 길이 임계값이 잘라낸 뒤 남는 레이블 부분보다 컸기 때문입니다. 이제 이 두 값은 label_length - 6으로 동일합니다. 그 결과 이전에는 잘리지 않았을 더 짧은 열 레이블도 “잘리게” 됩니다.

  참고: [#3396](https://www.sqlalchemy.org/trac/ticket/3396)
- **[sql] [bug]**

  [#3282](https://www.sqlalchemy.org/trac/ticket/3282)로 인해 [`DDLEvents.before_create()`](../core/events.md#sqlalchemy.events.DDLEvents.before_create "sqlalchemy.events.DDLEvents.before_create"), [`DDLEvents.after_create()`](../core/events.md#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create"), [`DDLEvents.before_drop()`](../core/events.md#sqlalchemy.events.DDLEvents.before_drop "sqlalchemy.events.DDLEvents.before_drop") 및 [`DDLEvents.after_drop()`](../core/events.md#sqlalchemy.events.DDLEvents.after_drop "sqlalchemy.events.DDLEvents.after_drop") 이벤트에 키워드 인수로 전달되는 `tables` 컬렉션이 더 이상 테이블의 리스트가 아니라, 추가하거나 삭제할 외래 키가 두 번째 항목으로 들어 있는 튜플의 리스트가 되던 회귀를 수정했습니다. `tables` 컬렉션은 반드시 안정적이지는 않다고 문서화되어 있지만 이에 의존하는 경우가 생겼으므로, 이 변경은 회귀로 간주됩니다. 또한 “drop”의 일부 경우 이 컬렉션이 이터레이터여서 미리 순회하면 작업이 실패했습니다. 이제 컬렉션은 모든 경우에 테이블 객체의 리스트이며, 이 컬렉션의 형식에 대한 테스트 커버리지가 추가되었습니다.

  참고: [#3391](https://www.sqlalchemy.org/trac/ticket/3391)

### misc

- **[bug] [ext]**

  연관 프록시에서 관계->스칼라 비객체 어트리뷰트 비교에 대한 any()/has()가 실패하던 버그를 수정했습니다. 예: `filter(Parent.some_collection_to_attribute.any(Child.attr == 'foo'))`

  참고: [#3397](https://www.sqlalchemy.org/trac/ticket/3397)

## 1.0.2

릴리스: April 24, 2015

### orm declarative

- **[orm] [declarative] [bug]**

  선언적 `__declare_first__` 및 `__declare_last__` 접근자가 선언적 기본 클래스의 상위 클래스에서 더 이상 호출되지 않던, 예상치 못한 사용 방식에서의 회귀를 수정했습니다.

  참고: [#3383](https://www.sqlalchemy.org/trac/ticket/3383)

### sql

- **[sql] [bug]**

  1.0.0b4에서 잘못 수정되어 두 개의 회귀가 된 회귀를 수정했습니다. SELECT 문이 레이블 이름으로 GROUP BY하여 실패한다는 보고를, SQL Server 같은 특정 백엔드에서는 단순 레이블 이름에 대해 ORDER BY나 GROUP BY를 아예 내보내지 않아야 한다는 뜻으로 잘못 해석했습니다. 사실은 1.0에 [#2992](https://www.sqlalchemy.org/trac/ticket/2992)의 일부로 이 로직의 재작성이 포함되어 있기는 하지만, [Label 구성 요소가 이제 ORDER BY에서 이름만으로 렌더링될 수 있음](migration_09.md#migration-1068)에 설명된 대로 0.9가 이미 모든 백엔드에서 단순 레이블 이름에 대해 ORDER BY를 내보내고 있었다는 점을 잊고 있었습니다. 단순 레이블에 대해 GROUP BY를 내보내는 것에 관해서는, PostgreSQL조차 그룹화할 레이블이 명백해 보이는데도 오류를 발생시키는 경우가 있으므로, GROUP BY를 이런 방식으로 자동 렌더링해서는 안 된다는 것이 분명합니다.

  1.0.2에서 SQL Server, Firebird 등은 열 절에도 있는 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 구성 요소를 전달받으면 다시 단순 레이블 이름에 대해 ORDER BY를 내보냅니다. 또한 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 구성 요소만 전달받은 경우, 단순 레이블 이름에 대해 GROUP BY를 내보내는 백엔드는 없습니다.

  참고: [#3338](https://www.sqlalchemy.org/trac/ticket/3338), [#3385](https://www.sqlalchemy.org/trac/ticket/3385)

## 1.0.1

릴리스: April 23, 2015

### orm

- **[orm] [bug]**

  `query(B).filter(B.a != A(id=7))` 형태의 쿼리에 비영속(transient) 객체가 주어지면 `NEVER_SET` 심볼을 렌더링하던 문제를 수정했습니다. 영속 객체의 경우에는 항상 현재 설정된 값이 아니라 영속화된 데이터베이스 값을 사용했습니다. 자동 플러시가 켜져 있다고 가정하면, 어차피 대기 중인 변경 사항이 먼저 플러시되므로 영속 값에서는 보통 드러나지 않습니다. 그러나 이는 현재 값을 사용하고 비영속 객체와의 비교도 허용하는, 부정되지 않은 비교 `query(B).filter(B.a == A(id=7))`에 사용되는 로직과 일관되지 않습니다. 이제 이 비교는 데이터베이스에 영속화된 값이 아니라 현재 값을 사용합니다.

  이번 릴리스에서 [#3061](https://www.sqlalchemy.org/trac/ticket/3061)로 인한 회귀로서 고친 다른 `NEVER_SET` 문제와 달리, 이 특정 문제는 적어도 0.8, 어쩌면 그 이전부터 존재했습니다. 다만 관련된 `NEVER_SET` 문제를 고치는 과정에서 발견되었습니다.

  더 보기

  [“부정된 contains 또는 equals” 관계 비교가 데이터베이스 값이 아니라 어트리뷰트의 현재 값을 사용합니다](migration_10.md#bug-3374)

  참고: [#3374](https://www.sqlalchemy.org/trac/ticket/3374)
- **[orm] [bug]**

  [#3061](https://www.sqlalchemy.org/trac/ticket/3061)로 인해, `filter()`와 `with_parent()` 쿼리를 포함한 관계 지향 쿼리에 NEVER_SET 심볼이 새어 들어갈 수 있던, 예상치 못한 사용 방식에서의 회귀를 수정했습니다. 모든 경우에 `None` 심볼이 반환되지만, 이러한 쿼리 중 다수는 애초에 올바르게 지원된 적이 없으며 IS 연산자를 사용하지 않고 NULL과의 비교를 생성합니다. 이러한 이유로 현재 `IS NULL`을 제공하지 않는 일부 관계 쿼리에 경고도 추가되었습니다.

  더 보기

  [None 값을 가진 객체를 관계와 비교할 때 발생하는 경고](migration_10.md#bug-3371)

  참고: [#3371](https://www.sqlalchemy.org/trac/ticket/3371)
- **[orm] [bug]**

  [#3061](https://www.sqlalchemy.org/trac/ticket/3061)로 인해, 대기 중인 객체를 플러시한 뒤 NEVER_SET 심볼이 지연 로드 쿼리에 새어 들어갈 수 있던 회귀를 수정했습니다. 이는 보통 단순한 “get” 전략을 사용하지 않는 다대일 관계에서 발생했습니다. 다행히 이 수정은 0.9보다 효율을 개선합니다. 이제 매개변수에서 NEVER_SET 심볼을 감지하면 SELECT 문을 완전히 건너뛸 수 있기 때문입니다. [#3061](https://www.sqlalchemy.org/trac/ticket/3061) 이전에는 여기의 None이 설정된 것인지 아닌지 구분할 수 없었습니다.

  참고: [#3368](https://www.sqlalchemy.org/trac/ticket/3368)

### engine

- **[engine] [bug]**

  [`Pool.reset_on_return`](../core/pooling.md#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 매개변수가 받는 값에 `None`의 동의어로 문자열 값 `"none"`을 추가했습니다. 이로써 모든 설정에 문자열 값을 사용할 수 있어 [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config") 같은 유틸리티를 문제없이 사용할 수 있습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3375](https://www.sqlalchemy.org/trac/ticket/3375)

### sql

- **[sql] [bug]**

  단순한 SELECT EXISTS 쿼리가 결과 매핑에 올바른 Boolean 결과 타입을 할당하지 못하고, 대신 쿼리 내부의 열 타입을 결과 맵으로 새어 나가게 하던 문제를 수정했습니다. 이 문제는 0.9 이전에도 있지만 그 버전에서는 영향이 더 작습니다. 1.0에서는 [#918](https://www.sqlalchemy.org/trac/ticket/918)로 인해 이제 결과 매핑이 매우 정확하다는 것에 의존하며, 그렇지 않으면 결과 타입 프로세서를 잘못된 열에 할당할 수 있으므로 회귀가 됩니다. 모든 버전에서 이 문제는 단순 EXISTS에 Boolean 타입 핸들러가 적용되지 않는 효과도 있어, 네이티브 불리언이 없는 백엔드에서 True/False 대신 단순한 1/0 값이 나옵니다. 이 수정에는 EXISTS 열 인수에 다른 열 표현식처럼 익명 레이블이 지정되는 것도 포함됩니다. `not_(True())` 같은 순수 불리언 표현식에 대해서도 비슷한 수정이 구현되었습니다.

  참고: [#3372](https://www.sqlalchemy.org/trac/ticket/3372)

### sqlite

- **[sqlite] [bug]**

  [#3282](https://www.sqlalchemy.org/trac/ticket/3282)로 인한 회귀를 수정했습니다. 스키마를 생성/삭제할 때 ALTER를 사용할 수 있다고 가정하려 하기 때문에, ALTER를 사용할 수 없는 SQLite의 경우 테이블을 생성하고 삭제할 때 외래 키를 전혀 신경 쓰지 않기로 했습니다. 이는 SQLite의 경우 테이블 정렬을 사실상 건너뛰었다는 뜻이며, 대부분의 SQLite 사용 사례에서는 문제가 되지 않습니다.

  그러나 SQLite에서 데이터가 들어 있고 참조 무결성이 켜진 테이블에 대해 DROP을 하던 사용자는 오류를 겪게 됩니다. 제약 조건이 강제되는 DROP의 경우 해당 테이블에 데이터가 있으면 종속성 정렬이 *실제로* 중요하기 때문입니다(제약 조건이 활성화되어 있더라도 참조되는 데이터가 없는 한, SQLite는 존재하지 않는 테이블에 대한 외래 키를 만들거나 기존 테이블을 참조하는 테이블을 삭제하는 것을 여전히 기꺼이 허용합니다).

  [#3282](https://www.sqlalchemy.org/trac/ticket/3282)의 새 기능을 유지하면서도 SQLite DROP 작업이 순서를 유지할 수 있도록, 이제 전체 외래 키를 고려하여 정렬을 수행하고, 해결할 수 없는 순환을 만난 *경우에만* 테이블 정렬 시도를 포기합니다. 이때는 경고를 내보내고 정렬되지 않은 목록을 사용합니다. 어떤 환경에서 순서가 있는 DROP이 필요하면서 *동시에* 외래 키 순환도 있다면, 경고는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 및 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체에 `use_alter` 플래그를 다시 지정하여 해당 객체만 종속성 정렬에서 제외되도록 해야 한다고 알려 줍니다.

  더 보기

  [ForeignKeyConstraint의 use_alter 플래그가 (보통) 더 이상 필요하지 않습니다](migration_10.md#feature-3282) - SQLite에 관한 업데이트된 참고 사항이 있습니다.

  참고: [#3378](https://www.sqlalchemy.org/trac/ticket/3378)

### misc

- **[bug] [firebird]**

  [#3034](https://www.sqlalchemy.org/trac/ticket/3034)로 인해 Firebird 방언이 limit/offset 절을 제대로 해석하지 못하던 회귀를 수정했습니다. effem-git님이 풀 리퀘스트를 제공했습니다.

  참고: [#3380](https://www.sqlalchemy.org/trac/ticket/3380)
- **[bug] [firebird]**

  Firebird에서 limit/offset을 사용할 때 “literal_binds” 모드에 대한 지원을 수정하여, 이 모드가 선택되면 값이 다시 인라인으로 렌더링되도록 했습니다. [#3034](https://www.sqlalchemy.org/trac/ticket/3034)와 관련이 있습니다.

  참고: [#3381](https://www.sqlalchemy.org/trac/ticket/3381)

## 1.0.0

릴리스: April 16, 2015

### orm

- **[orm] [feature]**

  `mysql_limit` 같은 키워드 인수를 기반 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소에 전달할 수 있게 하는 새 인수 [`Query.update.update_args`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update.params.update_args "sqlalchemy.orm.Query.update")를 추가했습니다. Amir Sadoughi님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  같은 대상에 대해 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 두 번 이상 처리할 때의 불일치를 확인했습니다. 관계 조인의 경우에만 암시적으로 중복을 제거하며, [#3233](https://www.sqlalchemy.org/trac/ticket/3233)으로 인해 1.0에서는 같은 테이블에 대한 두 번의 조인이 더 이상 잘못 별칭을 지정하지 않는다는 점에서 0.9와 다르게 동작합니다. 이 변경을 문서화하기 위해 마이그레이션 노트에서 [#3233](https://www.sqlalchemy.org/trac/ticket/3233)에 관한 표현을 일반화했고, 같은 대상 관계에 대해 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 두 번 이상 호출되면 발생하는 경고를 추가했습니다.

  참고: [#3367](https://www.sqlalchemy.org/trac/ticket/3367)
- **[orm] [bug]**

  반 자기 참조적인(예: 서로를 참조하는 두 조인 상속 서브클래스) 단순하지 않은 조인 조건에서 원격 측을 결정할 때 관계의 휴리스틱을 약간 개선했습니다. 이제 parententity가 고려되어 `remote()` 어노테이션을 사용할 필요가 줄어들 수 있습니다. 이로써 [#2948](https://www.sqlalchemy.org/trac/ticket/2948)에 의한 0.9.4 이전에 어노테이션 없이 동작했을 수 있는 일부 경우가 복원될 수 있습니다.

  참고: [#3364](https://www.sqlalchemy.org/trac/ticket/3364)

### sql

- **[sql] [feature]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 정렬하는 데 사용하며 [`MetaData.sorted_tables`](../core/metadata.md#sqlalchemy.schema.MetaData.sorted_tables "sqlalchemy.schema.MetaData.sorted_tables") 컬렉션을 통해 사용할 수 있는 위상 정렬이 이제 **결정적인** 순서를 생성합니다. 즉, 특정 이름과 종속성을 가진 테이블 집합이 주어지면 매번 같은 순서가 됩니다. 이는 DDL 스크립트 비교 및 기타 사용 사례에 도움이 됩니다. 테이블은 이름순으로 정렬되어 위상 정렬에 전달되며, 위상 정렬 자체도 들어오는 데이터를 순서대로 처리합니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [MetaData.sorted_tables 접근자가 “결정적”입니다](migration_10.md#feature-3084)

  참고: [#3084](https://www.sqlalchemy.org/trac/ticket/3084)
- **[sql] [bug]**

  명명 규칙을 사용하는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 pickle에서 제대로 동작하지 않던 문제를 수정했습니다. 이 어트리뷰트가 누락되어, 언피클된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 추가 테이블의 기반으로 사용하면 불일치와 실패가 발생했습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3362](https://www.sqlalchemy.org/trac/ticket/3362)

### postgresql

- **[postgresql] [bug]**

  psycopg2 방언에서 비 ASCII 값 및 `native_enum=False`와 함께 사용한 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입이 반환 결과를 제대로 디코딩하지 못하던 오래된 버그를 수정했습니다. 이는 PG [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 타입이 “네이티브가 아닌” 옵션이 없는 독립형 타입이던 시절에서 비롯된 것입니다.

  This change is also **backported** to: 0.9.10

  참고: [#3354](https://www.sqlalchemy.org/trac/ticket/3354)

### mssql

- **[mssql] [bug]**

  MSSQL에서 실행 전에 기본 키 값이 insert 매개변수에 있는 INSERT의 경우와, INSERT from SELECT가 대상 열을 문자열 키가 아니라 열 객체로 지정하는 경우에, “마지막 삽입 id” 메커니즘이 올바른 값을 저장하지 못하던 회귀를 수정했습니다.

  참고: [#3360](https://www.sqlalchemy.org/trac/ticket/3360)
- **[mssql] [bug]**

  `Binary` 생성자를 패치해 넣는 대신 이제 pymssql에 있는 것을 사용합니다. Ramiro Morales님이 풀 리퀘스트를 제공했습니다.

### tests

- **[tests] [bug]**

  테스트 실행 시 사용하는 경로 설정을 수정했습니다. sqla_nose.py와 py.test의 경우 “./lib” 접두사가 다시 sys.path의 맨 앞에 삽입되지만, sys.flags.no_user_site가 설정되지 않은 경우에만 그렇습니다. 이로써 Python이 기본적으로 현재 경로에 “.”을 넣는 방식과 똑같이 동작합니다. tox의 경우 이제 PYTHONNOUSERSITE 플래그를 설정합니다.

  참고: [#3356](https://www.sqlalchemy.org/trac/ticket/3356)

## 1.0.0b5

릴리스: April 3, 2015

### orm

- **[orm] [bug]**

  여러 개의 중첩된 [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 작업 안의 상태 추적이, 내부 세이브포인트 안에서 업데이트된 객체의 “dirty” 플래그를 전파하지 못하던 버그를 수정했습니다. 이로 인해 바깥쪽 세이브포인트가 롤백되면, 그 객체는 만료되어 데이터베이스 상태로 되돌려지는 상태에 포함되지 않았습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3352](https://www.sqlalchemy.org/trac/ticket/3352)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 또는 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드를 사용할 때 조인, 서브셀렉트, 특수한 FROM 절을 지원하지 않습니다. [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이나 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 같은 메서드가 호출된 경우 이 필드들을 조용히 무시하는 대신 오류가 발생합니다. 0.9.10에서는 경고만 발생합니다.

  참고: [#3349](https://www.sqlalchemy.org/trac/ticket/3349)
- **[orm] [bug]**

  세션의 커밋 단계에서 사용되는 약한 딕셔너리 주위에 list() 호출을 추가했습니다. 이것이 없으면 이 과정에서 가비지 컬렉션이 끼어들 때 “dictionary changed size during iter” 오류가 발생할 수 있었습니다. 이 변경은 #3139에서 도입되었습니다.
- **[orm] [bug]**

  ”중첩된” 내부 조인 즉시 로딩과 관련된 버그를 수정했습니다. 이 버그는 0.9에도 있지만, “중첩”을 기본으로 켜는 [#3008](https://www.sqlalchemy.org/trac/ticket/3008)로 인해 1.0에서는 회귀에 더 가깝습니다. 이제 innerjoin=True를 사용하여 공통 조상에서 형제 경로를 가로지르는 조인 즉시 로드는, 일련의 내부/외부 조인이 섞여 있을 때 각 “innerjoin” 형제를 조인의 적절한 부분에 올바르게 이어 붙입니다.

  참고: [#3347](https://www.sqlalchemy.org/trac/ticket/3347)

### sql

- **[sql] [bug]**

  유니코드 타입이 유니코드가 아닌 타입에 대해 내보내는 경고를 완화하여, 정수처럼 문자열 값조차 아닌 값에 대해서도 경고하도록 했습니다. 이전에는 1.0의 업데이트된 경고 시스템이 문자열 포매팅 연산을 사용하여 내부 TypeError를 발생시켰습니다. 이상적으로는 이런 경우 완전히 예외를 발생시켜야 하지만, SQLite와 MySQL 같은 일부 백엔드는 이를 받아들이며 레거시 코드에서 사용 중일 수 있습니다. 대상 백엔드에서 유니코드 변환이 꺼져 있으면 항상 그대로 통과한다는 점은 말할 것도 없습니다.

  참고: [#3346](https://www.sqlalchemy.org/trac/ticket/3346)

### postgresql

- **[postgresql] [bug]**

  [#3184](https://www.sqlalchemy.org/trac/ticket/3184)의 결과로 업데이트된 PG 인덱스 리플렉션이 PostgreSQL 8.4 이하 버전에서 인덱스 작업을 실패하게 하던 버그를 수정했습니다. 이제 이전 버전의 PostgreSQL을 사용할 때는 이 개선 사항이 비활성화됩니다.

  참고: [#3343](https://www.sqlalchemy.org/trac/ticket/3343)

## 1.0.0b4

릴리스: March 29, 2015

### sql

- **[sql] [bug]**

  [#2992](https://www.sqlalchemy.org/trac/ticket/2992)의 새 “레이블 해석” 기능에서, 익명이었다가 이름으로 다시 레이블이 지정된 레이블을 텍스트 레이블로 찾을 수 없던 버그를 수정했습니다. 이 상황은 쿼리에서 매핑된 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에 명시적 레이블이 주어질 때 자연스럽게 발생합니다.

  참고: [#3340](https://www.sqlalchemy.org/trac/ticket/3340)
- **[sql] [bug]**

  [#2992](https://www.sqlalchemy.org/trac/ticket/2992)의 새 “레이블 해석” 기능에서, 문의 order_by() 또는 group_by()에 넣은 문자열 레이블이 열 절 안에서 더 가까이 사용할 수 있는 이름 대신 FROM 절 안에서 찾은 이름에 더 높은 우선순위를 두던 버그를 수정했습니다.

  참고: [#3335](https://www.sqlalchemy.org/trac/ticket/3335)

### schema

- **[schema] [feature]**

  [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")와 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 같은 제약 조건의 “자동 연결” 기능이 더욱 향상되었습니다. 제약 조건이 테이블에 바인딩되지 않은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 연결되면, 제약 조건은 열 자체에 이벤트 리스너를 설정하여 열이 테이블과 연결되는 것과 동시에 자동으로 연결됩니다. 이는 특히 선언적 방식의 일부 예외적인 경우에 도움이 되지만 일반적으로도 유용합니다.

  더 보기

  [연결되지 않은 Column을 참조하는 제약 조건이, 참조된 열이 연결될 때 Table에 자동으로 연결될 수 있습니다](migration_10.md#change-3341)

  참고: [#3341](https://www.sqlalchemy.org/trac/ticket/3341)

### mysql

- **[mysql] [bug] [pymysql]**

  유니코드 매개변수로 “executemany” 작업을 사용할 때 PyMySQL의 유니코드 지원을 수정했습니다. 이제 SQLAlchemy는 문과 바인드 매개변수를 모두 유니코드 객체로 전달합니다. PyMySQL은 일반적으로 내부에서 문자열 보간을 사용하여 최종 문을 생성하며, executemany의 경우 최종 문에 대해서만 “encode” 단계를 수행하기 때문입니다.

  This change is also **backported** to: 0.9.10

  참고: [#3337](https://www.sqlalchemy.org/trac/ticket/3337)

### mssql

- **[mssql] [bug] [firebird] [oracle] [sybase]**

  MSSQL, Oracle 방언에서 “simple order by” 플래그를 껐습니다. 이 플래그는 [#2992](https://www.sqlalchemy.org/trac/ticket/2992)에 따라, 열 절에도 있는 표현식에 대한 order by 또는 group by를 표현식 객체로 참조하더라도 레이블로 복사되게 합니다. 이제 MSSQL의 동작은 기본적으로 전체 표현식을 복사해 넣는 이전 동작입니다. MSSQL은 특히 GROUP BY 표현식에서 이에 대해 까다로울 수 있기 때문입니다. Firebird와 Sybase 방언에서도 방어적으로 이 플래그를 껐습니다.

  참고

  이 해결 방법은 올바르지 않았습니다. 이 해결 방법을 다시 손질한 내용은 버전 1.0.2를 참조하세요.

  참고: [#3338](https://www.sqlalchemy.org/trac/ticket/3338)

## 1.0.0b3

릴리스: March 20, 2015

### mysql

- **[mysql] [bug]**

  실수로 주석 처리되었던 이슈 #2771의 커밋을 복구했습니다.

  참고: [#2771](https://www.sqlalchemy.org/trac/ticket/2771)

## 1.0.0b2

릴리스: March 20, 2015

### orm

- **[orm] [bug]**

  풀 리퀘스트 github:137로 인해 [`relationship.cascade`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 옵션이 Py2K 유니코드 리터럴(예: `u""`)을 받아들이지 않던, 예상치 못한 사용 방식에서의 회귀를 수정했습니다. Julien Castets님이 풀 리퀘스트를 제공했습니다.

  참고: [#3327](https://www.sqlalchemy.org/trac/ticket/3327)

### orm declarative

- **[orm] [declarative] [change]**

  `@declared_attr` 객체가 선언적 과정 밖에서 호출되지 못하도록 추가되었던 일부 제한을 완화했습니다. 이는 `@declared_attr`이 설정 중인 현재 클래스를 기준으로 캐시되는 값을 반환할 수 있게 하는 #3150의 개선과 관련이 있습니다. 예외 발생을 제거하고 동작을 변경하여, 선언적 과정 밖에서는 `@declared_attr`로 데코레이트된 함수가 캐싱을 전혀 사용하지 않고 일반 `@property`처럼 매번 호출됩니다. 이 단계에서는 사용할 수 있는 캐시가 없기 때문입니다.

  참고: [#3331](https://www.sqlalchemy.org/trac/ticket/3331)

### engine

- **[engine] [bug]**

  이제 `ResultProxy`의 “자동 닫기”는 “소프트” 닫기입니다. 즉, fetch 메서드로 모든 행을 소진한 뒤에는 이전과 같이 DBAPI 커서가 해제되고 객체를 안전하게 버릴 수 있지만, fetch 메서드를 계속 호출할 수 있으며 이때 결과의 끝을 나타내는 객체(fetchone은 None, fetchmany와 fetchall은 빈 리스트)를 반환합니다. `ResultProxy.close()`를 명시적으로 호출한 경우에만 이 메서드들이 “result is closed” 오류를 발생시킵니다.

  더 보기

  [이제 ResultProxy의 “자동 닫기”는 “소프트” 닫기입니다](migration_10.md#change-3330)

  참고: [#3329](https://www.sqlalchemy.org/trac/ticket/3329), [#3330](https://www.sqlalchemy.org/trac/ticket/3330)

### mysql

- **[mysql] [bug] [py3k]**

  Py3K에서 `ord()` 함수를 올바르게 사용하지 않던 [`BIT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.BIT "sqlalchemy.dialects.mysql.BIT") 타입을 수정했습니다. David Marin님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3333](https://www.sqlalchemy.org/trac/ticket/3333)
- **[mysql] [bug]**

  MySQL 방언, 특히 MySQL-Python과 PyMySQL에서 MySQL 전용 문자 집합 `'utf8mb4'` 사용을 완전히 지원하기 위한 수정입니다. 또한 ‘koi8u’나 ‘eucjpms’ 같은 더 특이한 문자 집합을 보고하는 MySQL 데이터베이스도 올바르게 동작합니다. Thomas Grainger님이 풀 리퀘스트를 제공했습니다.

  참고: [#2771](https://www.sqlalchemy.org/trac/ticket/2771)

## 1.0.0b1

릴리스: March 13, 2015

버전 1.0.0b1은 1.0 시리즈의 첫 번째 릴리스입니다. 여기에 설명된 많은 변경 사항은 0.9 시리즈와 때로는 0.8 시리즈에도 있습니다. 호환성 문제에 중점을 둔, 1.0에 특정한 변경 사항은 [SQLAlchemy 1.0의 새로운 기능](migration_10.md)을 참조하세요.

### general

- **[general] [feature]**

  많은 내부 객체에 `__slots__`를 훨씬 더 광범위하게 사용하여 구조적 메모리 사용량을 개선했습니다. 이 최적화는 특히 테이블과 열이 많은 대규모 애플리케이션의 기본 메모리 크기를 대상으로 하며, 이벤트 수신 내부 구조, 비교기 객체, ORM 어트리뷰트 및 로더 전략 시스템의 일부를 포함하여 대량으로 생성되는 다양한 객체의 메모리 크기를 크게 줄입니다.

  더 보기

  [구조적 메모리 사용량의 상당한 개선](migration_10.md#feature-slots)
- **[general] [bug]**

  이제 “공개 팩토리” 심볼로 파생되는 모든 SQL 및 ORM 함수에 `__module__` 어트리뷰트가 설정됩니다. 이는 문서화 도구가 대상 모듈을 보고하는 데 도움이 될 것입니다.

  참고: [#3218](https://www.sqlalchemy.org/trac/ticket/3218)

### orm

- **[orm] [feature]**

  [`Query.column_descriptions`](../orm/queryguide/query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions")가 반환하는 딕셔너리에 새 항목 `"entity"`를 추가했습니다. 이는 표현식이 참조하는 기본(primary) ORM 매핑된 클래스 또는 별칭이 지정된 클래스를 가리킵니다. 기존 항목 `"type"`과 비교하면, 열 표현식에서 추출된 경우에도 항상 매핑된 엔티티이며, 주어진 표현식이 순수한 Core 표현식이면 None입니다. 이 기능의 회귀를 고친 [#3403](https://www.sqlalchemy.org/trac/ticket/3403)도 참조하세요. 이 회귀는 0.9.10에서는 릴리스되지 않았지만 1.0 버전에서는 릴리스되었습니다.

  This change is also **backported** to: 0.9.10

  참고: [#3320](https://www.sqlalchemy.org/trac/ticket/3320)
- **[orm] [feature]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 처음 체크아웃될 때, 트랜잭션이 시작되기 전에 실행 옵션을 설정하는 데 사용할 수 있는 새 매개변수 [`Session.connection.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.connection.params.execution_options "sqlalchemy.orm.Session.connection")를 추가했습니다. 이는 트랜잭션이 시작되기 전에 연결에 격리 수준 같은 옵션을 설정하는 데 사용됩니다.

  더 보기

  [트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](../orm/session_transaction.md#session-transaction-isolation) - 세션에서 트랜잭션 격리를 설정하는 모범 사례를 자세히 설명하는 새 문서 절입니다.

  This change is also **backported** to: 0.9.9

  참고: [#3296](https://www.sqlalchemy.org/trac/ticket/3296)
- **[orm] [feature]**

  새 메서드 [`Session.invalidate()`](../orm/session_api.md#sqlalchemy.orm.Session.invalidate "sqlalchemy.orm.Session.invalidate")를 추가했습니다. [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 비슷하게 동작하지만, 모든 연결에 대해 [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate")도 호출하여 연결이 연결 풀로 반환되지 않도록 보장합니다. 이는 gevent 타임아웃을 다룰 때처럼 롤백을 위해서라도 연결을 더 사용하는 것이 안전하지 않은 상황에서 유용합니다.

  This change is also **backported** to: 0.9.9
- **[orm] [feature]**

  ”primaryjoin” 모델을 조금 더 확장하여, 어떤 종류의 SQL 함수나 표현식을 거쳐 엄밀히 단일 열에서 그 자신으로 향하는 조인 조건을 허용합니다. 이는 다소 실험적이지만, 첫 개념 증명은 “like”를 사용해 경로 문자열을 그 자신과 비교하는 “구체화된 경로(materialized path)” 조인 조건입니다. [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 연산자도 primaryjoin 조건에서 사용할 수 있는 유효한 연산자 목록에 추가되었습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3029](https://www.sqlalchemy.org/trac/ticket/3029)
- **[orm] [feature]**

  세션에서 로드된 뒤 분리(detached)된 것처럼 동작하는 객체를 만드는 데 사용할 수 있는 새 유틸리티 함수 [`make_transient_to_detached()`](../orm/session_api.md#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached")를 추가했습니다. 존재하지 않는 어트리뷰트는 만료된 것으로 표시되며, 이 객체를 Session에 추가하면 영속(persistent) 객체처럼 동작합니다.

  This change is also **backported** to: 0.9.5

  참고: [#3017](https://www.sqlalchemy.org/trac/ticket/3017)
- **[orm] [feature]**

  새 이벤트 모음 [`QueryEvents`](../orm/events.md#sqlalchemy.orm.QueryEvents "sqlalchemy.orm.QueryEvents")를 추가했습니다. [`QueryEvents.before_compile()`](../orm/events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트를 사용하면 SELECT 문이 구성되기 전에 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 추가로 수정하는 함수를 만들 수 있습니다. 앞으로 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 자동화된 방식으로 세밀하게 수정할 수 있는 새로운 검사 시스템이 도입되어 이 이벤트가 훨씬 더 유용해지기를 바랍니다.

  더 보기

  [`QueryEvents`](../orm/events.md#sqlalchemy.orm.QueryEvents "sqlalchemy.orm.QueryEvents")

  참고: [#3317](https://www.sqlalchemy.org/trac/ticket/3317)
- **[orm] [feature]**

  LIMIT, OFFSET 또는 DISTINCT도 있는 일대다 쿼리에 조인 즉시 로딩을 사용할 때 발생하는 서브쿼리 래핑이, 일대일 관계, 즉 [`relationship.uselist`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.uselist "sqlalchemy.orm.relationship")가 False로 설정된 일대다 관계의 경우 비활성화되었습니다. 이런 경우 더 효율적인 쿼리가 생성됩니다.

  더 보기

  [uselist=False인 조인 즉시 로드에 더 이상 서브쿼리가 적용되지 않습니다](migration_10.md#change-3249)

  참고: [#3249](https://www.sqlalchemy.org/trac/ticket/3249)
- **[orm] [feature]**

  [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")의 “자동 만료” 기능과 [`Session.expire_all()`](../orm/session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")에서와 같은 객체의 “만료”, 그리고 객체 상태가 가비지 컬렉션될 때 발생하는 “정리” 단계와 관련된 호출 횟수를 50% 줄일 수 있도록 매핑된 상태의 내부 구조를 다시 작업했습니다.

  참고: [#3307](https://www.sqlalchemy.org/trac/ticket/3307)
- **[orm] [feature]**

  같은 계층 구조에 있는 서로 다른 두 매퍼에 같은 다형성 식별자가 할당되면 경고가 발생합니다. 이는 보통 사용자 오류이며, 로드 시점에 두 개의 서로 다른 매핑 타입을 올바르게 구분할 수 없다는 뜻입니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  참고: [#3262](https://www.sqlalchemy.org/trac/ticket/3262)
- **[orm] [feature]**

  INSERT 및 UPDATE 문을 내보내는 작업 단위의 기능에 직접 연결되는 훅을 제공하는 일련의 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드가 만들어졌습니다. 이 전문가용 시스템을 올바르게 사용하면 ORM 매핑을 사용하여 executemany 그룹으로 묶인 대량 insert 및 update 문을 생성할 수 있으며, Core를 직접 사용하는 것에 필적하는 속도로 문을 처리할 수 있습니다.

  더 보기

  [대량 작업](../orm/persistence_techniques.md#bulk-operations)

  참고: [#3100](https://www.sqlalchemy.org/trac/ticket/3100)
- **[orm] [feature]**

  [`Query.outerjoin()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin")을 호출하는 것과 같은 의미인 매개변수 [`Query.join.isouter`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join.params.isouter "sqlalchemy.orm.Query.join")를 추가했습니다. 이 플래그는 Core의 [`FromClause.join()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.join "sqlalchemy.sql.expression.FromClause.join")과 비교하여 더 일관된 인터페이스를 제공하기 위한 것입니다. Jonathan Vanasco님이 풀 리퀘스트를 제공했습니다.

  참고: [#3217](https://www.sqlalchemy.org/trac/ticket/3217)
- **[orm] [feature]**

  컬렉션이 인스턴스와 처음 연결되는 시점과 교체되는 시점을 추적하는 새 이벤트 핸들러 [`AttributeEvents.init_collection()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.init_collection "sqlalchemy.orm.AttributeEvents.init_collection") 및 [`AttributeEvents.dispose_collection()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.dispose_collection "sqlalchemy.orm.AttributeEvents.dispose_collection")을 추가했습니다. 이 핸들러는 `collection.linker()` 어노테이션을 대체합니다. 이전 훅은 이벤트 어댑터를 통해 계속 지원됩니다.
- **[orm] [feature]**

  서브쿼리 즉시 로딩이나 컬렉션이 있는 조인 즉시 로딩이 발생할 매핑 또는 옵션과 함께 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용하면 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 예외를 발생시킵니다. 이러한 로딩 전략은 현재 yield_per와 호환되지 않으므로, 이 오류를 발생시킴으로써 메서드를 더 안전하게 사용할 수 있습니다. 즉시 로드는 `lazyload('*')` 옵션이나 [`Query.enable_eagerloads()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.enable_eagerloads "sqlalchemy.orm.Query.enable_eagerloads")로 비활성화할 수 있습니다.

  더 보기

  [yield_per와 함께 사용하는 조인/서브쿼리 즉시 로딩이 명시적으로 금지됩니다](migration_10.md#migration-yield-per-eager-loading)
- **[orm] [feature]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 사용하는 `KeyedTuple`의 새 구현은 많은 수의 열 지향 행을 가져올 때 속도를 극적으로 개선합니다.

  더 보기

  [새로운 KeyedTuple 구현이 극적으로 빨라짐](migration_10.md#feature-3176)

  참고: [#3176](https://www.sqlalchemy.org/trac/ticket/3176)
- **[orm] [feature]**

  이제 [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload")과 [`relationship.innerjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.innerjoin "sqlalchemy.orm.relationship")의 동작은, 내부 조인 조인 즉시 로드가 외부 조인 즉시 로드에 연쇄될 때 “중첩된”, 즉 오른쪽으로 중첩된 내부 조인을 기본 동작으로 사용하는 것입니다.

  더 보기

  [이제 innerjoin=True를 사용하는 joinedload의 기본값은 오른쪽 내부 조인 중첩입니다](migration_10.md#migration-3008)

  참고: [#3008](https://www.sqlalchemy.org/trac/ticket/3008)
- **[orm] [feature]**

  이제 INSERT 문을 배치로 묶을 수 있는 것과 비슷하게, ORM 플러시 안에서 UPDATE 문을 더 성능이 좋은 executemany() 호출로 배치 처리할 수 있습니다. 이는 플러시 안에서, 같은 매핑과 테이블에 대한 이어지는 UPDATE 문이 VALUES 절에 동일한 열을 포함하고, SET 수준의 SQL 표현식이 포함되어 있지 않으며, 매핑의 버전 관리 요구 사항이 executemany 작업에 대해 올바른 행 수를 반환하는 백엔드 방언의 능력과 호환되는 범위에서 실행됩니다.
- **[orm] [feature]**

  [`SynonymProperty`](../orm/internals.md#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.SynonymProperty")와 `ComparableProperty`의 생성자에 `info` 매개변수가 추가되었습니다.

  참고: [#2963](https://www.sqlalchemy.org/trac/ticket/2963)
- **[orm] [feature]**

  이제 `InspectionAttr.info` 컬렉션이 [`InspectionAttr`](../orm/internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")로 옮겨졌습니다. 따라서 모든 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체에서 사용할 수 있을 뿐 아니라, [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")를 통해 접근할 때 하이브리드 프로퍼티와 연관 프록시에서도 사용할 수 있습니다.

  참고: [#2971](https://www.sqlalchemy.org/trac/ticket/2971)
- **[orm] [change]**

  명시적인 undefer 없이 지연된 것으로 표시된 매핑된 어트리뷰트는, 이제 해당 열이 어떤 식으로든 결과 집합에 있더라도 “지연된” 상태로 유지됩니다. ORM 로드가 결과 집합을 얻을 때 지연된 각 열을 찾는 데 더 이상 시간을 쓰지 않으므로 성능이 개선됩니다. 그러나 이에 의존해 온 애플리케이션은 이제 명시적인 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 또는 비슷한 옵션을 사용해야 합니다.
- **[orm] [changed]**

  이제 사용자 정의 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 클래스의 `create_row_processor()` 메서드에 전달되는 `proc()` 콜러블은 단일 “row” 인수만 받습니다.

  더 보기

  [사용자 정의 행 로더를 사용할 때 새 Bundle 기능의 API 변경](migration_10.md#bundle-api-change)
- **[orm] [changed]**

  사용 중단된 이벤트 훅 제거: `populate_instance`, `create_instance`, `translate_row`, `append_result`

  더 보기

  [사용 중단된 ORM 이벤트 훅 제거](migration_10.md#migration-deprecated-orm-events)
- **[orm] [bug]**

  다형성 로딩과 함께 다형성 서브클래스 경계를 가로지르는 긴 즉시 로딩 체인이 체인에서 서브클래스 연결을 찾지 못하고, [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")에 프로퍼티 이름이 없다는 오류를 내던 서브쿼리 즉시 로딩의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3055](https://www.sqlalchemy.org/trac/ticket/3055)
- **[orm] [bug]**

  사용자 오류로 인해 매퍼 구성 중에 발생해야 할 AttributeError나 KeyError를 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 함수가 가리던 ORM 버그를 수정했습니다. attribute/keyerror의 포착이 구성 단계를 포함하지 않도록 더 구체적으로 바뀌었습니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3047](https://www.sqlalchemy.org/trac/ticket/3047)
- **[orm] [bug]**

  ORM 객체 비교에서, 소스가 별칭이 지정된 클래스이거나 별칭이 지정된 조인 또는 다형성 쿼리로 인해 쿼리가 표현식에 특수한 별칭을 적용해야 하는 경우, 다대일 `!= None` 비교가 실패하던 버그를 수정했습니다. 또한 별칭이 지정된 조인이나 다형성 쿼리로 인해 쿼리가 특수한 별칭을 적용해야 하는 경우, 다대일을 객체 상태와 비교하면 실패하던 버그도 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3310](https://www.sqlalchemy.org/trac/ticket/3310)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 `after_rollback()` 핸들러가 핸들러 안에서 그 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 잘못 상태를 추가하고, 이 상태에 대해 경고하고 제거하는 작업([#2389](https://www.sqlalchemy.org/trac/ticket/2389)에서 마련됨)이 진행되려 할 때 내부 단언문이 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3309](https://www.sqlalchemy.org/trac/ticket/3309)
- **[orm] [bug]**

  알 수 없는 키워드 인수로 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 호출했을 때 발생하는 TypeError가, 잘못된 포매팅으로 인해 그 자체의 TypeError를 발생시키던 버그를 수정했습니다. Malthe Borch님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.9
- **[orm] [bug]**

  지연 로딩 SQL 구성에서, “자기 자신을 가리키는 열” 방식의 자기 참조 조인에서 같은 “로컬” 열을 여러 번 참조하는 복잡한 primaryjoin이 모든 경우에 대체되지는 않던 버그를 수정했습니다. 여기에서 대체를 결정하는 로직을 더 개방적으로 다시 작업했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3300](https://www.sqlalchemy.org/trac/ticket/3300)
- **[orm] [bug]**

  ”와일드카드” 로더 옵션, 특히 명시적으로 언급되지 않은 모든 어트리뷰트를 다루기 위해 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션이 설정하는 옵션은, 이제 주어진 엔티티가 상속 매핑으로 매핑된 경우 그 상위 클래스를 고려하므로, 상위 클래스 안의 어트리뷰트 이름도 로드에서 제외됩니다. 또한 기본 키 열과 똑같이 다형성 판별자 열이 목록에 무조건 포함되므로, load_only()를 설정하더라도 하위 타입의 다형성 로딩이 계속 올바르게 동작합니다.

  This change is also **backported** to: 0.9.9

  참고: [#3287](https://www.sqlalchemy.org/trac/ticket/3287)
- **[orm] [bug] [pypy]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 결과를 가져오기 전 시작 시점에 예외가 발생하면, 특히 행 프로세서를 구성할 수 없는 경우, 커서가 결과가 대기 중인 채로 열려 있고 실제로 닫히지 않던 버그를 수정했습니다. 이는 보통 커서가 즉시 가비지 컬렉션되지 않는 PyPy 같은 인터프리터에서만 문제가 되며, 일부 상황에서는 트랜잭션/ 잠금이 바람직한 것보다 오래 열려 있게 될 수 있습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3285](https://www.sqlalchemy.org/trac/ticket/3285)
- **[orm] [bug]**

  고정된 매핑된 클래스의 관계를, 임의로 늘어나는 수의 대상 매퍼를 참조하면서 여러 번 교체하는, 지원되지 않고 매우 권장되지 않는 사용 사례에서 발생하던 메모리 누수를 수정했습니다. 이전 관계가 교체되면 경고가 발생하지만, 매핑이 이미 쿼리에 사용되었다면 이전 관계가 일부 레지스트리에서 여전히 참조되었습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3251](https://www.sqlalchemy.org/trac/ticket/3251)
- **[orm] [bug] [sqlite]**

  SQLite에 대해 쿼리할 때 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하여 여러 익명 열 엔티티를 선택하면, SQLite 방언이 사용하는 “조인 다시 작성” 기능의 부작용으로 “Could not locate column” 오류로 나타날 수 있던 표현식 변경 관련 버그를 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3241](https://www.sqlalchemy.org/trac/ticket/3241)
- **[orm] [bug]**

  `of_type()`을 사용하여 단일 상속 서브클래스에 대해 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 [`Query.outerjoin()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin")을 할 때, `from_joinpoint=True` 플래그가 설정되어 있으면 ON 절에 “단일 테이블 조건”이 렌더링되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3232](https://www.sqlalchemy.org/trac/ticket/3232)
- **[orm] [bug] [engine]**

  `named=True` 매개변수를 사용할 때 대체로 [#3199](https://www.sqlalchemy.org/trac/ticket/3199)와 같은 부류의 이벤트에 영향을 주던 버그를 수정했습니다. 일부 이벤트는 등록에 실패하고 다른 이벤트는 이벤트 인수를 올바르게 호출하지 못했는데, 일반적으로 이벤트가 다른 방식의 적응을 위해 “래핑”된 경우였습니다. “named” 메커니즘은 내부 래퍼 함수가 기대하는 인수 시그니처를 방해하지 않도록 재정리되었습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3197](https://www.sqlalchemy.org/trac/ticket/3197)
- **[orm] [bug]**

  리스너 함수가 래핑되는 이벤트에서, 같은 인수로 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")을 중복 호출했을 때 이를 “중복 제거”하는 일반적인 로직이 실패하던 버그를 수정했습니다. 이 버그는 여러 부류의 이벤트, 특히 ORM 이벤트뿐 아니라 엔진 이벤트에도 영향을 주었습니다. registry.py 안의 단언문에 걸리곤 했습니다. 이 단언문은 이제 중복 제거 검사에 통합되었으며, 덤으로 전반적으로 더 간단한 중복 제거 검사 수단도 얻게 되었습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3199](https://www.sqlalchemy.org/trac/ticket/3199)
- **[orm] [bug]**

  복잡한 자기 참조 primaryjoin에 함수가 포함되어 있고 동시에 remote_side가 지정된 경우 발생하던 경고를 수정했습니다. 이 경고는 “remote side”를 설정하라고 제안했습니다. 이제는 remote_side가 없는 경우에만 경고를 내보냅니다.

  This change is also **backported** to: 0.9.8

  참고: [#3194](https://www.sqlalchemy.org/trac/ticket/3194)
- **[orm] [bug] [eagerloading]**

  0.9.4에 릴리스된 [#2976](https://www.sqlalchemy.org/trac/ticket/2976)으로 인한 회귀를 수정했습니다. 조인 즉시 로딩의 체인을 따라 이루어지는 “outer join” 전파가, 하위 경로만 “outer join” 전파를 받아야 하는데도 형제 조인 경로의 “inner join”까지 outer join으로 잘못 변환했습니다. 추가로, 두 형제 조인 경로 사이에서 “중첩” 조인 전파가 부적절하게 일어나던 관련 문제도 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3131](https://www.sqlalchemy.org/trac/ticket/3131)
- **[orm] [bug]**

  [#2736](https://www.sqlalchemy.org/trac/ticket/2736)으로 인한 0.9.0의 회귀를 수정했습니다. [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드가 더 이상 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 “from 엔티티”를 올바르게 설정하지 않아, 이후의 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 또는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 호출이 문자열 이름으로 어트리뷰트를 검색할 때 적절한 “from” 엔티티를 확인하지 못했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#2736](https://www.sqlalchemy.org/trac/ticket/2736), [#3083](https://www.sqlalchemy.org/trac/ticket/3083)
- **[orm] [bug]**

  세이브포인트 블록 안에서 저장되거나 삭제되거나 기본 키가 변경된 항목이, 외부 트랜잭션이 롤백된 후 이전 상태(세션에 없음, 세션에 있음, 이전 PK)로 복원되는 과정에 참여하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3108](https://www.sqlalchemy.org/trac/ticket/3108)
- **[orm] [bug]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")과 함께 쓰이는 서브쿼리 즉시 로딩의 버그를 수정했습니다. 서브쿼리 로딩에서 엔티티와 열을 대상으로 지정하는 동작이 이런 유형의 엔티티와 그 밖의 엔티티에 대해 더 정확해졌습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3106](https://www.sqlalchemy.org/trac/ticket/3106)
- **[orm] [bug]**

  상속 매퍼가 자신의 열 기반 어트리뷰트 중 하나를 부모의 어트리뷰트와 암시적으로 결합하는데, 그 열들이 보통 반드시 같은 값을 공유하지는 않는 경우에 대한 검사가 추가되었습니다. 이는 [#1892](https://www.sqlalchemy.org/trac/ticket/1892)를 통해 추가된 기존 검사의 확장입니다. 다만 이 새 검사는 기존 동작에 의존할 수 있는 애플리케이션을 고려하여 예외 대신 경고만 내보냅니다.

  더 보기

  [“Implicitly combining column X under attribute Y”에 관한 경고나 오류가 발생합니다](../faq/ormconfiguration.md#faq-combining-columns)

  This change is also **backported** to: 0.9.5

  참고: [#3042](https://www.sqlalchemy.org/trac/ticket/3042)
- **[orm] [bug]**

  기본 키 열이 항상 “지연 해제(undeferred)”할 열 목록에 추가되도록 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")의 동작을 수정했습니다. 그렇지 않으면 ORM이 행의 식별자를 로드할 수 없습니다. 매핑된 기본 키를 지연시킬 수는 있고 그러면 ORM이 실패하는 것으로 보이는데, 이 점은 변경되지 않았습니다. 그러나 load_only는 본질적으로 “X를 제외한 모두를 지연”한다는 의미이므로 PK 열이 이 지연에 포함되지 않는 것이 더욱 중요합니다.

  This change is also **backported** to: 0.9.5

  참고: [#3080](https://www.sqlalchemy.org/trac/ticket/3080)
- **[orm] [bug]**

  INSERT/DELETE가 UPDATE로 바뀔 수 있는 이른바 “행 전환(row switch)” 시나리오에서 발생하는 몇 가지 예외적인 경우를 수정했습니다. 이 상황에서는 None으로 설정된 다대일 관계나, 경우에 따라 None으로 설정된 스칼라 어트리뷰트가 순수한 값 변경으로 감지되지 않을 수 있으며, 따라서 UPDATE가 이전 행에 있던 값을 재설정하지 않습니다. 이는 이전에 설정되지 않은 어트리뷰트에 대해 None은 실제로 “변경”이 아니라고 암시적으로 가정하는 어트리뷰트 이력의 동작 방식에서 오는, 아직 해결되지 않은 부작용 때문입니다. [#3061](https://www.sqlalchemy.org/trac/ticket/3061)도 참고하세요.

  참고

  이 변경은 0.9.6에서 **되돌려졌습니다**. 완전한 수정은 SQLAlchemy 1.0 버전에 포함될 예정입니다.

  This change is also **backported** to: 0.9.5

  참고: [#3060](https://www.sqlalchemy.org/trac/ticket/3060)
- **[orm] [bug]**

  [#3060](https://www.sqlalchemy.org/trac/ticket/3060)과 관련하여, 삭제될 자기 참조 객체의 그래프인 경우 관련된 다대일 객체의 로딩이 약간 더 적극적으로 이루어지도록 작업 단위를 조정했습니다. 관련 객체를 로드하는 것은 passive_deletes가 설정되지 않은 경우 올바른 삭제 순서를 결정하는 데 도움이 됩니다.

  This change is also **backported** to: 0.9.5
- **[orm] [bug]**

  중복 때문에 익명화된 열 이름이 서브쿼리에서 올바르게 재작성되지 않던 SQLite 조인 재작성의 버그를 수정했습니다. 이는 어떤 종류든 서브쿼리 + 조인이 있는 SELECT 쿼리에 영향을 주었습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3057](https://www.sqlalchemy.org/trac/ticket/3057)
- **[orm] [bug] [sql]**

  [#2804](https://www.sqlalchemy.org/trac/ticket/2804)에서 새로 강화된 불리언 강제 변환을 수정했습니다. “where”와 “having”에 대한 새 규칙이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 “whereclause” 및 “having” 키워드 인수에는 적용되지 않았습니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")도 이 인수를 사용하므로 ORM에서도 동작하지 않았습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3013](https://www.sqlalchemy.org/trac/ticket/3013)
- **[orm] [bug]**

  세션 연결 오류 “object is already attached to session X”가 발생한 뒤에도 실행이 계속된 경우, 객체가 새 세션에도 연결되는 것을 막지 못하던 버그를 수정했습니다.

  참고: [#3301](https://www.sqlalchemy.org/trac/ticket/3301)
- **[orm] [bug]**

  이제 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count"), [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update"), [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")를 호출할 때와, 매핑된 열, [`column_property`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 객체, 매핑된 열에서 파생된 SQL 함수 및 표현식에 대해 쿼리할 때, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 기본(primary) [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달됩니다. 이로써 사용자 정의 [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 방식이나 “바인딩된” 메타데이터에 의존하는 세션이 관련된 모든 경우에 동작할 수 있습니다.

  더 보기

  [Session.get_bind()가 관련된 모든 Query 사례에서 Mapper를 받습니다](migration_10.md#bug-3227)

  참고: [#1326](https://www.sqlalchemy.org/trac/ticket/1326), [#3227](https://www.sqlalchemy.org/trac/ticket/3227), [#3242](https://www.sqlalchemy.org/trac/ticket/3242)
- **[orm] [bug]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 같은 로더 지시와 함께 사용하는 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 수정자를 개선했습니다. 이제 기본 타입/경로가 같은 두 개의 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 수정자를 만나면, 타입 A의 엔티티를 타입 B의 엔티티로 교체하는 대신 하나의 “다형성” 엔티티로 합칩니다. 예를 들어 `A.b.of_type(BSub1)->BSub1.c`의 joinedload와 `A.b.of_type(BSub2)->BSub2.c`의 joinedload를 결합하면, 쿼리에 `with_polymorphic`을 명시하지 않아도 `A.b.of_type((BSub1, BSub2)) -> BSub1.c, BSub2.c`의 단일 joinedload가 만들어집니다.

  더 보기

  [다형성 하위 타입의 즉시 로딩](../orm/queryguide/inheritance.md#eagerloading-polymorphic-subtypes) - 새 형식을 보여 주는 업데이트된 예제가 있습니다.

  참고: [#3256](https://www.sqlalchemy.org/trac/ticket/3256)
- **[orm] [bug]**

  [`CascadeOptions`](../orm/internals.md#sqlalchemy.orm.CascadeOptions "sqlalchemy.orm.util.CascadeOptions") 인수에서 `copy.deepcopy()` 호출을 사용할 때의 지원을 복구했습니다. 이는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 `copy.deepcopy()`를 사용할 때 발생합니다(공식적으로 지원되는 사용 사례는 아닙니다). duesenfranz님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  객체가 플러시되었지만 커밋되지 않은 삭제 작업의 대상이었던 경우 [`Session.expunge()`](../orm/session_api.md#sqlalchemy.orm.Session.expunge "sqlalchemy.orm.Session.expunge")가 주어진 객체를 완전히 분리하지 않던 버그를 수정했습니다. 이는 [`make_transient()`](../orm/session_api.md#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient") 같은 관련 작업에도 영향을 주었습니다.

  더 보기

  [session.expunge()가 삭제된 객체를 완전히 분리합니다](migration_10.md#bug-3139)

  참고: [#3139](https://www.sqlalchemy.org/trac/ticket/3139)
- **[orm] [bug]**

  결국 하나의 외래 키 열을 서로 충돌하게 채우게 되는 여러 관계가 있고, 그 관계들이 서로 다른 소스 열에서 값을 복사하려고 하는 경우 경고가 발생합니다. 이는 열이 겹치는 복합 외래 키가, 각각 서로 다른 참조 열을 참조하는 관계에 매핑된 경우에 발생합니다. 새 문서 절에서 이 예제와 함께, 관계별로 “외래” 열을 구체적으로 지정하여 문제를 해결하는 방법을 설명합니다.

  더 보기

  [겹치는 외래 키](../orm/join_conditions.md#relationship-overlapping-foreignkeys)

  참고: [#3230](https://www.sqlalchemy.org/trac/ticket/3230)
- **[orm] [bug]**

  이제 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드는 주어진 값 딕셔너리의 문자열 키 이름을 업데이트 대상 매핑된 클래스의 매핑된 어트리뷰트 이름으로 변환합니다. 이전에는 문자열 이름을 그대로 받아, 매핑된 엔티티에 대해 해석할 수단 없이 Core update 문에 전달했습니다. [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")의 대상 어트리뷰트로 동의어와 하이브리드 어트리뷰트를 사용하는 것도 지원됩니다.

  더 보기

  [이제 query.update()가 문자열 이름을 매핑된 어트리뷰트 이름으로 해석합니다](migration_10.md#bug-3228)

  참고: [#3228](https://www.sqlalchemy.org/trac/ticket/3228)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 “바인드”(예: 사용할 엔진)를 찾는 메커니즘을 개선했습니다. 이러한 엔진을 믹스인 클래스, 구체(concrete) 서브클래스, 그리고 조인 상속 테이블 같은 더 다양한 테이블 메타데이터와 연결할 수 있습니다.

  더 보기

  [Session.get_bind()가 더 다양한 상속 시나리오를 처리합니다](migration_10.md#bug-3035)

  참고: [#3035](https://www.sqlalchemy.org/trac/ticket/3035)
- **[orm] [bug]**

  단일 테이블 상속에서, 같은 단일 상속 엔티티를 두 번 이상 포함하는 조인 연쇄(보통 오류가 발생해야 함)가, 무엇”으로부터” 조인되는지에 따라 일부 경우 두 번째 단일 상속 엔티티에 암시적으로 별칭을 지정하여 “동작하는” 쿼리를 생성할 수 있던 버그를 수정했습니다. 그러나 단일 테이블 상속의 경우 이 암시적 별칭 지정은 의도된 것이 아니므로 실제로 완전히 “동작”하지는 않았고, 항상 나타나는 것도 아니어서 매우 오해를 불러일으켰습니다.

  더 보기

  [중복된 조인 대상 처리의 변경 및 수정](migration_10.md#bug-3233)

  참고: [#3233](https://www.sqlalchemy.org/trac/ticket/3233)
- **[orm] [bug]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join"), [`Query.outerjoin()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin") 또는 독립형 [`join()`](../orm/queryguide/api.md#sqlalchemy.orm.join "sqlalchemy.orm.join") / [`outerjoin()`](../orm/queryguide/api.md#sqlalchemy.orm.outerjoin "sqlalchemy.orm.outerjoin") 함수를 사용하여 단일 상속 서브클래스에 조인할 때 렌더링되는 ON 절에, ON 절을 직접 작성한 경우에도 이제 “단일 테이블 조건”이 포함됩니다. 이제 관계 등을 사용하여 단일 테이블 대상에 조인할 때와 같은 방식으로 AND를 사용하여 조건에 추가됩니다.

  이는 새 기능과 버그의 중간쯤에 해당합니다.

  더 보기

  [단일 테이블 상속 조건이 모든 ON 절에 무조건 추가됩니다](migration_10.md#migration-3222)

  참고: [#3222](https://www.sqlalchemy.org/trac/ticket/3222)
- **[orm] [bug]**

  표현식 레이블의 동작을 크게 다시 작업했습니다. 특히 사용자 정의 SQL 표현식이 있는 ColumnProperty 구성 요소와 함께, 그리고 0.9에서 처음 도입된 “레이블로 order by” 로직과 함께 사용할 때가 대상입니다. 수정 내용은 다음과 같습니다. 상속 렌더링이나 `aliased()` 구성 요소를 통해 Entity에 별칭이 지정되었더라도 이제 `order_by(Entity.some_col_prop)`가 “레이블로 order by” 규칙을 사용합니다. 별칭과 함께 같은 열 프로퍼티를 여러 번 렌더링하면(예: `query(Entity.some_prop, entity_alias.some_prop)`) 엔티티가 나타날 때마다 서로 다른 레이블이 지정되며, 둘 다에 대해 “레이블로 order by” 규칙이 동작합니다(예: `order_by(Entity.some_prop, entity_alias.some_prop)`). 0.9에서 “레이블로 order by” 로직이 동작하지 못하게 하던 추가 문제도 수정되었습니다. 가장 두드러진 것은 호출 방식에 따라 Label의 상태가 바뀌어 “레이블로 order by”가 동작을 멈출 수 있던 문제입니다.

  더 보기

  [ColumnProperty 구성 요소가 별칭, order_by와 훨씬 더 잘 동작합니다](migration_10.md#bug-3188)

  참고: [#3148](https://www.sqlalchemy.org/trac/ticket/3148), [#3188](https://www.sqlalchemy.org/trac/ticket/3188)
- **[orm] [bug]**

  `Query.from_self()` 또는 이를 흔히 사용하는 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count")를 사용할 때 “단일 상속 조건”을 적용하는 방식을 변경했습니다. 행을 특정 타입으로 제한하는 조건이 이제 바깥쪽이 아니라 안쪽 서브쿼리에 표시되므로, 열 절에서 “type” 열을 사용할 수 없더라도 “내부” 쿼리에서 이 열로 필터링할 수 있습니다.

  더 보기

  [from_self(), count()를 사용할 때 단일 테이블 상속 조건의 변경](migration_10.md#migration-3177)

  참고: [#3177](https://www.sqlalchemy.org/trac/ticket/3177)
- **[orm] [bug]**

  객체가 자기 자신을 가리키는 매우 드문 상황에서 joinload()를 방해할 가능성이 줄어들도록 지연 로딩의 메커니즘을 약간 조정했습니다. 이 시나리오에서는 객체가 어트리뷰트를 로드하는 동안 자기 자신을 참조하여 로더 간에 혼동이 생길 수 있습니다. “객체가 자기 자신을 가리키는” 사용 사례는 완전히 지원되지는 않지만, 이 수정은 약간의 오버헤드도 제거하므로 당분간 테스트에 포함됩니다.

  참고: [#3145](https://www.sqlalchemy.org/trac/ticket/3145)
- **[orm] [bug]**

  ”resurrect” ORM 이벤트가 제거되었습니다. 이 이벤트 훅은 0.8에서 이전의 “변경 가능한 어트리뷰트” 시스템이 제거된 이후로 아무런 목적이 없었습니다.

  참고: [#3171](https://www.sqlalchemy.org/trac/ticket/3171)
- **[orm] [bug]**

  `@validates`가 있는 열이나 어트리뷰트 “set” 이벤트가, 해당 열이 자동 증가 기본 키, Python 측 기본값, 또는 RETURNING을 통해 “즉시” 가져온 서버 측 기본값 같은 “가져와서 채우기” 작업의 대상일 때, 플러시 과정에서 이벤트를 발생시키던 버그를 수정했습니다.

  참고: [#3167](https://www.sqlalchemy.org/trac/ticket/3167)
- **[orm] [bug] [py3k]**

  이제 [`Session.identity_map`](../orm/session_api.md#sqlalchemy.orm.Session.identity_map "sqlalchemy.orm.Session.identity_map")에서 노출되는 [`IdentityMap`](../orm/internals.md#sqlalchemy.orm.IdentityMap "sqlalchemy.orm.IdentityMap")이 Py3K에서 `items()`와 `values()`에 대해 리스트를 반환합니다. 초기 Py3K 이식에서는 이들이 이터레이터를 반환했는데, 엄밀히는 “반복 가능한 뷰”여야 합니다. 당분간은 리스트로도 괜찮습니다.
- **[orm] [bug]**

  query.update()/delete()의 “evaluator”는 다중 테이블 업데이트에서 동작하지 않으며 synchronize_session=False 또는 synchronize_session=’fetch’로 설정해야 합니다. 이제 이 경우 synchronize 설정을 변경하라는 메시지와 함께 예외가 발생합니다. 이는 0.9.7부터 발생하던 경고를 격상한 것입니다.

  참고: [#3117](https://www.sqlalchemy.org/trac/ticket/3117)
- **[orm] [enhancement]**

  첫 접근을 통해 값이 암시적으로 None으로 초기화되는 시점에 관한 어트리뷰트 메커니즘을 조정했습니다. 이 동작은 항상 어트리뷰트가 채워지는 결과를 낳았지만 이제는 그렇지 않습니다. None 값은 반환되지만 기반 어트리뷰트는 set 이벤트를 받지 않습니다. 이는 컬렉션이 동작하는 방식과 일관되며 어트리뷰트 메커니즘이 더 일관되게 동작하도록 합니다. 특히 값이 없는 어트리뷰트를 가져와도, 값이 실제로 None으로 설정될 때 진행되어야 할 이벤트가 억제되지 않습니다.

  더 보기

  [기존 값이 없는 어트리뷰트에 관한 어트리뷰트 이벤트 및 기타 작업의 변경](migration_10.md#migration-3061)

  참고: [#3061](https://www.sqlalchemy.org/trac/ticket/3061)

### orm declarative

- **[orm] [declarative] [feature]**

  [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 구성 요소에 선언적 방식과 함께 사용하는 새롭게 개선된 동작과 기능이 있습니다. 이제 데코레이트된 함수는 호출될 때 로컬 믹스인에 있는 최종 열 복사본에 접근할 수 있으며, 매핑된 클래스마다 정확히 한 번 호출되고 반환된 결과는 메모이제이션됩니다. 새 수정자 [`declared_attr.cascading`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.cascading "sqlalchemy.orm.declared_attr.cascading")도 추가되었습니다.

  더 보기

  [선언적 믹스인, @declared_attr 및 관련 기능 개선](migration_10.md#feature-3150)

  참고: [#3150](https://www.sqlalchemy.org/trac/ticket/3150)
- **[orm] [declarative] [bug]**

  `__abstract__`를 선언하는 서브클래스와 함께 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 사용할 때 발생하던 “‘NoneType’ object has no attribute ‘concrete’” 오류를 수정했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3185](https://www.sqlalchemy.org/trac/ticket/3185)
- **[orm] [declarative] [bug]**

  선언적 상속 계층 구조 중간에 `__abstract__` 믹스인을 사용하면 어트리뷰트와 설정이 기본 클래스에서 상속하는 클래스로 올바르게 전파되지 않던 버그를 수정했습니다.

  참고: [#3219](https://www.sqlalchemy.org/trac/ticket/3219), [#3240](https://www.sqlalchemy.org/trac/ticket/3240)
- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase") 기본 클래스에서 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")로 설정한 관계는, 평소처럼 하위 구체 클래스에 설정되는 것과 더불어 이제 추상 기본 매핑에도 자동으로 설정됩니다.

  더 보기

  [선언적 믹스인, @declared_attr 및 관련 기능 개선](migration_10.md#feature-3150)

  참고: [#2670](https://www.sqlalchemy.org/trac/ticket/2670)

### examples

- **[examples] [feature]**

  최신 관계 기능을 사용해 구체화된 경로를 보여 주는 새 예제를 추가했습니다. 예제는 Jack Zhou님 제공.

  This change is also **backported** to: 0.9.5
- **[examples] [feature]**

  여러 관점에서 SQLAlchemy ORM과 Core, 그리고 DBAPI의 성능을 자세히 살펴보는 데 전념하는 새로운 예제 모음입니다. 이 모음은 콘솔 출력과 RunSnake 도구를 통한 그래픽 방식 모두로 프로파일링 표시를 기본 제공하는 컨테이너 안에서 실행됩니다.

  더 보기

  [성능](../orm/examples.md#examples-performance)
- **[examples] [bug]**

  매핑된 열이 열 이름 및 열 그룹화와 일치하도록 다시 매핑되게 [이력 테이블을 사용한 버전 관리](../orm/examples.md#examples-versioned-history) 예제를 업데이트했습니다. 특히, 열 이름이 같은 조인 상속 시나리오에서 명시적으로 그룹화된 열을 이력 매핑에서도 같은 방식으로 매핑할 수 있게 하여, 이 패턴과 관련해 0.9 시리즈에서 추가된 경고를 피하고 어트리뷰트 키를 같은 방식으로 볼 수 있게 합니다.

  This change is also **backported** to: 0.9.9
- **[examples] [bug]**

  examples/generic_associations/discriminator_on_association.py 예제에서 AddressAssociation의 서브클래스가 “단일 테이블 상속”으로 매핑되지 않아, 매핑을 더 사용하려 할 때 문제가 발생하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.9

### engine

- **[engine] [feature]**

  트랜잭션 격리 수준을 볼 수 있는 새로운 사용자 영역 접근자 [`Connection.get_isolation_level()`](../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level"), [`Connection.default_isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level")을 추가했습니다.

  This change is also **backported** to: 0.9.9
- **[engine] [feature]**

  `ConnectionEvents.dbapi_error()`를 대체하는, 더 완전한 기능을 갖춘 포괄적인 새 이벤트 `ConnectionEvents.handle_error()`를 추가했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3076](https://www.sqlalchemy.org/trac/ticket/3076)
- **[engine] [feature]**

  매개변수화된 문자열을 최대 N번까지 “필터링”하는 새로운 방식의 경고를 내보낼 수 있습니다. 이를 통해 인수를 참조할 수 있는 매개변수화된 경고가, Python 경고 필터가 억제하게 될 때까지 정해진 횟수만큼 전달되며, Python의 경고 레지스트리 안에서 메모리가 무한정 늘어나는 것을 막습니다.

  더 보기

  [Session.get_bind()가 더 다양한 상속 시나리오를 처리합니다](migration_10.md#feature-3178)

  참고: [#3178](https://www.sqlalchemy.org/trac/ticket/3178)
- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 풀에서, [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 `isolation_level` 매개변수를 사용한 경우 [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드나 데이터베이스 연결 끊김으로 인한 무효화가 실패하던 버그를 수정했습니다. 격리 수준을 재설정하는 “파이널라이저”가 더 이상 열려 있지 않은 연결에 대해 호출되었습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3302](https://www.sqlalchemy.org/trac/ticket/3302)
- **[engine] [bug]**

  [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 진행 중일 때 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 `isolation_level` 매개변수를 사용하면 경고가 발생합니다. psycopg2, MySQLdb 같은 DBAPI 및/또는 SQLAlchemy 방언이 트랜잭션을 암시적으로 롤백하거나 커밋할 수 있고, 다음 트랜잭션까지 설정을 변경하지 않을 수도 있으므로, 이는 결코 안전하지 않습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3296](https://www.sqlalchemy.org/trac/ticket/3296)
- **[engine] [bug]**

  [`create_engine.execution_options`](../core/engines.md#sqlalchemy.create_engine.params.execution_options "sqlalchemy.create_engine") 또는 [`Engine.update_execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.update_execution_options "sqlalchemy.engine.Engine.update_execution_options")를 통해 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 전달된 실행 옵션은 “첫 연결” 이벤트 안에서 방언을 초기화하는 데 사용되는 특수한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에는 전달되지 않습니다. 방언은 보통 이 단계에서 자체 쿼리를 수행하며, 현재 사용 가능한 옵션 중 어느 것도 여기에 적용되어서는 안 됩니다. 특히 “autocommit” 옵션은 이 초기 연결 안에서 자동 커밋을 시도하게 했고, 이는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 비표준 상태 때문에 AttributeError로 실패했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3200](https://www.sqlalchemy.org/trac/ticket/3200)
- **[engine] [bug]**

  INSERT 또는 UPDATE에서 영향을 받는 열을 결정하는 데 사용되는 문자열 키는 이제 “컴파일된 캐시”의 캐시 키에 반영될 때 정렬됩니다. 이전에는 이 키들의 순서가 결정적이지 않아 같은 문이 동등한 키에 대해 여러 번 캐시될 수 있었으며, 메모리와 성능 양쪽에서 비용이 발생했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3165](https://www.sqlalchemy.org/trac/ticket/3165)
- **[engine] [bug]**

  엔진이 처음 연결하여 초기 검사를 수행할 때 DBAPI 예외가 발생하고, 그 예외가 연결 끊김 예외가 아닌데도 커서를 닫으려 할 때 커서가 오류를 발생시키는 경우 나타나던 버그를 수정했습니다. 이 경우 연결 풀을 통해 커서 닫기 예외를 로깅하려다 실패하면서 실제 예외가 묻혔습니다. 이 매우 특수한 시나리오에서는 부적절한 방식으로 풀의 로거에 접근하려 했기 때문입니다.

  This change is also **backported** to: 0.9.5

  참고: [#3063](https://www.sqlalchemy.org/trac/ticket/3063)
- **[engine] [bug]**

  connection.close() 같은 이미 임계 구역인 곳에서 연결 무효화가 일어날 수 있는, 일부 “이중 무효화” 상황이 감지되어 이를 수정했습니다. 궁극적으로 이러한 상황은 [#2907](https://www.sqlalchemy.org/trac/ticket/2907)의 변경으로 인한 것으로, “반환 시 재설정(reset on return)” 기능이 이를 처리하기 위해 Connection/Transaction을 호출하고 그곳에서 “연결 끊김 감지”가 포착될 수 있기 때문입니다. 그러나 이 문제가 0.9.3보다 0.9.4에서 더 잘 재현되는 것으로 보아, 더 최근의 [#2985](https://www.sqlalchemy.org/trac/ticket/2985) 변경으로 “연결 무효화” 작업이 훨씬 빨라지면서 이 문제가 나타날 가능성이 더 커졌을 수 있습니다.

  이제 무효화가 발생할 수 있는 모든 구간에, 무효화된 연결에서 허용되지 않는 추가 작업을 중단시키는 검사가 추가되었습니다. 여기에는 엔진 수준과 풀 수준의 두 가지 수정이 포함됩니다. 이 문제는 동시성이 높은 gevent 사례에서 관찰되었지만, 이론적으로는 연결 닫기 작업 안에서 연결 끊김이 발생하는 모든 종류의 시나리오에서 일어날 수 있습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3043](https://www.sqlalchemy.org/trac/ticket/3043)
- **[engine] [bug]**

  이제 엔진 수준의 오류 처리 및 래핑 루틴이 모든 엔진 연결 사용 사례에 적용됩니다. 여기에는 [`create_engine.creator`](../core/engines.md#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine") 매개변수를 통해 사용자 정의 연결 루틴을 사용하는 경우와, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 재유효화 시 연결 오류를 만나는 경우가 포함됩니다.

  더 보기

  [DBAPI 예외 래핑 및 handle_error() 이벤트 개선](migration_10.md#change-3266)

  참고: [#3266](https://www.sqlalchemy.org/trac/ticket/3266)
- **[engine] [bug]**

  이벤트 자체가 실행되는 것과 동시에, 리스너 내부에서든 동시 실행되는 스레드에서든 이벤트 리스너를 제거(또는 추가)하면 이제 RuntimeError가 발생합니다. 이제 사용되는 컬렉션이 `collections.deque()`의 인스턴스이며 순회 중의 변경을 지원하지 않기 때문입니다. 이전에는 일반 Python 리스트를 사용했으며, 이벤트 자체 내부에서 제거하면 조용히 실패했습니다.

  참고: [#3163](https://www.sqlalchemy.org/trac/ticket/3163)

### sql

- **[sql] [feature]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 표현식을 대상으로 지정할 수 있도록 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")의 계약을 다소 완화했습니다. 인라인 선언이나 [`Table.append_constraint()`](../core/metadata.md#sqlalchemy.schema.Table.append_constraint "sqlalchemy.schema.Table.append_constraint")를 통해 인덱스를 테이블에 수동으로 추가하는 경우, 인덱스에 더 이상 테이블에 바인딩된 열이 있을 필요가 없습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3028](https://www.sqlalchemy.org/trac/ticket/3028)
- **[sql] [feature]**

  새 플래그 [`between.symmetric`](../core/sqlelement.md#sqlalchemy.sql.expression.between.params.symmetric "sqlalchemy.sql.expression.between")을 추가했습니다. True로 설정하면 “BETWEEN SYMMETRIC”을 렌더링합니다. 또한 새 부정 연산자 “notbetween_op”를 추가하여, 이제 `~col.between(x, y)` 같은 표현식이 괄호로 묶인 NOT 문자열이 아니라 “col NOT BETWEEN x AND y”로 렌더링될 수 있습니다.

  This change is also **backported** to: 0.9.5

  참고: [#2990](https://www.sqlalchemy.org/trac/ticket/2990)
- **[sql] [feature]**

  이제 SQL 컴파일러는 예상되는 열의 매핑을, 수신된 결과 집합과 이름이 아니라 위치로 일치하도록 생성합니다. 원래 이는 예측하기 어려운 이름으로 열이 반환되는 경우를 처리하는 방법으로 여겨졌지만, 현대적인 사용에서는 익명 레이블 지정으로 그 문제가 해결되었습니다. 이 버전에서 이 접근 방식은 기본적으로 결과당 함수 호출 횟수를 수십 번, 결과 열 집합이 크면 그 이상 줄입니다. 컴파일된 열 집합과 수신된 열 집합의 크기가 다르면 여전히 이전 방식의 현대적 버전으로 대체되므로, 이 목록들이 맞지 않을 수 있는 부분적 또는 전체 텍스트 컴파일 시나리오에서도 문제가 없습니다.

  참고: [#918](https://www.sqlalchemy.org/trac/ticket/918)
- **[sql] [feature]**

  [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수를 사용할 때 호출되는 [`DefaultClause`](../core/defaults.md#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause") 안의 리터럴 값은 이제 “인라인” 컴파일러를 사용하여 렌더링되므로, 바인드 매개변수가 아니라 있는 그대로 렌더링됩니다.

  더 보기

  [이제 열 서버 기본값이 리터럴 값을 렌더링합니다](migration_10.md#change-3087)

  참고: [#3087](https://www.sqlalchemy.org/trac/ticket/3087)
- **[sql] [feature]**

  SQL 표현식 단위에 전달된 객체를 SQL 조각으로 해석할 수 없을 때 표현식의 타입이 보고됩니다. Ryan P. Kelly님이 풀 리퀘스트를 제공했습니다.
- **[sql] [feature]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드에 새 매개변수 [`Table.tometadata.name`](../core/metadata.md#sqlalchemy.schema.Table.tometadata.params.name "sqlalchemy.schema.Table.tometadata")을 추가했습니다. [`Table.tometadata.schema`](../core/metadata.md#sqlalchemy.schema.Table.tometadata.params.schema "sqlalchemy.schema.Table.tometadata")와 비슷하게, 이 인수는 새로 복사된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 기존 이름 대신 새 이름을 갖게 합니다. 이로써 추가되는 흥미로운 기능은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 새 이름으로 *같은* [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 대상에 복사할 수 있다는 것입니다. n.d. parker님이 풀 리퀘스트를 제공했습니다.
- **[sql] [feature]**

  예외 메시지를 조금 다듬었습니다. SQL 문과 매개변수가 None이면 표시되지 않아, 문과 관련이 없는 오류 메시지의 혼란이 줄어듭니다. DBAPI 수준 예외의 전체 모듈 및 클래스 이름이 표시되어, 래핑된 DBAPI 예외임을 명확히 알 수 있습니다. 문과 매개변수 자체는 대괄호로 묶인 구역 안에 두어, 오류 메시지와 서로 간에 더 잘 구분되도록 했습니다.

  참고: [#3172](https://www.sqlalchemy.org/trac/ticket/3172)
- **[sql] [feature]**

  이제 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")는 달리 지정하지 않으면 Python 및 SQL 표현식 기본값을 포함합니다. 서버 측이 아닌 열 기본값이 INSERT FROM SELECT에 포함되지 않던 제한이 해제되었으며, 이 표현식들은 SELECT 문에 상수로 렌더링됩니다.

  더 보기

  [이제 INSERT FROM SELECT가 Python 및 SQL 표현식 기본값을 포함합니다](migration_10.md#feature-insert-from-select-defaults)
- **[sql] [feature]**

  이제 적용 가능한 데이터베이스에서 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션할 때 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 구성 요소가 포함됩니다. 이를 충분히 정확하게 하기 위해, 이제 MySQL과 PostgreSQL에는 테이블, 인덱스, 제약 조건을 리플렉션할 때 인덱스와 고유 제약 조건의 중복을 바로잡는 기능이 있습니다. MySQL의 경우 실제로 “고유 인덱스”와 독립적인 “고유 제약 조건” 개념이 없으므로, 이 백엔드에서는 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 여전히 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")가 없습니다. PostgreSQL의 경우 `pg_index`에 대해 인덱스를 감지하는 데 사용하는 쿼리가 `pg_constraint`에 같은 구성 요소가 있는지 확인하도록 개선되었으며, 암시적으로 만들어진 고유 인덱스는 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 포함되지 않습니다.

  두 경우 모두 [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")와 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드는 두 구성 요소를 개별적으로 반환하지만, 이 조건이 감지되었음을 나타내기 위해 PostgreSQL의 경우 `duplicates_constraint`, MySQL의 경우 `duplicates_index`라는 새 토큰을 포함합니다. Johannes Erdfelt님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [이제 UniqueConstraint가 Table 리플렉션 과정의 일부입니다](migration_10.md#feature-3184)

  참고: [#3184](https://www.sqlalchemy.org/trac/ticket/3184)
- **[sql] [feature]**

  특정 테이블에 한정되지 않는 문 수준 힌트를 지원하기 위해 새 메서드 [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")와 ORM 메서드 [`Query.with_statement_hint()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_statement_hint "sqlalchemy.orm.Query.with_statement_hint")를 추가했습니다.

  참고: [#3206](https://www.sqlalchemy.org/trac/ticket/3206)
- **[sql] [feature]**

  [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey"), [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")를 포함한 모든 스키마 구성 요소에 생성자 인수로 `info` 매개변수가 추가되었습니다.

  참고: [#2963](https://www.sqlalchemy.org/trac/ticket/2963)
- **[sql] [feature]**

  이제 [`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table") 플래그는 [`Table.autoload`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload "sqlalchemy.schema.Table")가 `True`여야 함을 암시합니다. Malik Diarra님이 풀 리퀘스트를 제공했습니다.

  참고: [#3027](https://www.sqlalchemy.org/trac/ticket/3027)
- **[sql] [feature]**

  이제 [`Select.limit()`](../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit")와 [`Select.offset()`](../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset") 메서드는 정수 값 외에도 모든 SQL 표현식을 인수로 받습니다. 보통 이는 나중에 값으로 대체할 수 있는 바인드 매개변수를 전달하여 SQL 쿼리를 Python 측에서 캐시할 수 있게 하는 데 사용됩니다. 여기의 구현은 기존 서드파티 방언과 완전히 하위 호환되지만, 특수한 LIMIT/OFFSET 시스템을 구현하는 방언은 새 기능을 활용하려면 수정이 필요합니다. limit과 offset은 “literal_binds” 모드도 지원하며, 이 모드에서는 컴파일 시점 옵션에 따라 바인드 매개변수가 문자열로 인라인 렌더링됩니다. 이 기능에 대한 작업은 Dobes Vandermeer님이 제공했습니다.

  더 보기

  [Select/Query의 LIMIT / OFFSET을 임의의 SQL 표현식으로 지정할 수 있습니다](migration_10.md#feature-3034).

  참고: [#3034](https://www.sqlalchemy.org/trac/ticket/3034)
- **[sql] [changed]**

  이제 [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")과 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구성 요소를 다른 모든 Core 구성 요소와 마찬가지로 “from sqlalchemy” 네임스페이스에서 임포트할 수 있습니다.
- **[sql] [changed]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 대부분의 빌더 메서드와 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 문자열을 전달할 때 이루어지는 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소로의 암시적 변환이, 이제 일반 문자열만 전달한 경우 경고를 내보냅니다. 그러나 텍스트 변환은 여전히 정상적으로 진행됩니다. 경고 없이 문자열을 받는 메서드는 order_by(), group_by() 같은 “레이블 참조” 메서드뿐입니다. 이제 이 함수들은 컴파일 시점에 단일 문자열 인수를 선택 가능 객체에 있는 열이나 레이블 표현식으로 해석하려고 시도합니다. 찾지 못하면 표현식은 여전히 렌더링되지만 다시 경고가 발생합니다. 그 이유는 오늘날 문자열에서 텍스트로의 암시적 변환이 예상과 다른 경우가 더 많으며, 원시 문자열을 전달할 때 어떤 방향으로 처리해야 하는지 사용자가 Core / ORM에 더 명확히 지시하는 편이 낫기 때문입니다. Core/ORM 튜토리얼은 텍스트가 처리되는 방식을 더 깊이 다루도록 업데이트되었습니다.

  더 보기

  [전체 SQL 조각을 text()로 강제 변환할 때 발생하는 경고](migration_10.md#migration-2992)

  참고: [#2992](https://www.sqlalchemy.org/trac/ticket/2992)
- **[sql] [bug]**

  타입을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 직접 연관시키면 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 (생성 이벤트 같은) 이벤트가 발생할 때 멈춤 현상이 생기던, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 및 다른 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 서브클래스의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7, 0.8.7

  참고: [#3124](https://www.sqlalchemy.org/trac/ticket/3124)
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 variant와 함께 사용하면 비교 연산자를 사용할 때 MRO 오류로 실패하던, 사용자 정의 연산자와 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 결합한 시스템의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7, 0.8.7

  참고: [#3102](https://www.sqlalchemy.org/trac/ticket/3102)
- **[sql] [bug]**

  UNION에서 선택하면 union이 익명(예: 레이블이 없는) 서브쿼리로 감싸지던 INSERT..FROM SELECT 구성 요소의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3044](https://www.sqlalchemy.org/trac/ticket/3044)
- **[sql] [bug]**

  빈 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")나 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 또는 다른 빈 표현식을 적용하면 [`Table.update()`](../core/metadata.md#sqlalchemy.schema.Table.update "sqlalchemy.schema.Table.update")와 [`Table.delete()`](../core/metadata.md#sqlalchemy.schema.Table.delete "sqlalchemy.schema.Table.delete")가 빈 WHERE 절을 생성하던 버그를 수정했습니다. 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 동작과 일관됩니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3045](https://www.sqlalchemy.org/trac/ticket/3045)
- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 `__repr__()` 출력에 `native_enum` 플래그를 추가했습니다. 이는 주로 Alembic 자동 생성과 함께 사용할 때 중요합니다. Dimitris Theodorou님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.9
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")이기도 한 타입을 구현하는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용할 때, 이 타입을 사용하는 객체에 대해 어떤 종류의 SQL 비교 표현식이든 사용하면 Python의 “Cannot create a consistent method resolution order (MRO)” 오류로 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3278](https://www.sqlalchemy.org/trac/ticket/3278)
- **[sql] [bug]**

  INSERT에 포함된 SELECT의 열이 values 절을 통하든 “from select”를 통하든, 두 문의 열이 같은 이름을 공유할 때 RETURNING 절이 생성하는 결과 집합에 사용되는 열 타입을 오염시켜, 반환된 행을 가져올 때 오류나 잘못된 적응이 발생할 수 있던 문제를 수정했습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3248](https://www.sqlalchemy.org/trac/ticket/3248)
- **[sql] [bug]**

  sql 패키지 안의 상당수 SQL 요소가 누락된 `description` 어트리뷰트 때문에 `__repr__()`에 실패하고, 내부 AttributeError가 다시 `__repr__()`을 호출하면서 재귀 오버플로를 일으키던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3195](https://www.sqlalchemy.org/trac/ticket/3195)
- **[sql] [bug]**

  테이블/인덱스 리플렉션을 조정하여, 인덱스가 테이블에 존재하지 않는 열을 보고하면 경고를 내보내고 그 열을 건너뛰도록 했습니다. 이는 Oracle에서 관찰된 바와 같이 일부 특수한 시스템 열 상황에서 발생할 수 있습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3180](https://www.sqlalchemy.org/trac/ticket/3180)
- **[sql] [bug]**

  문에서 한 CTE가 별칭이 지정된 다른 CTE를 참조할 때 `literal_binds` 컴파일러 인수가 항상 올바르게 전파되지는 않던 CTE의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3154](https://www.sqlalchemy.org/trac/ticket/3154)
- **[sql] [bug]**

  [#3067](https://www.sqlalchemy.org/trac/ticket/3067)이 이름이 잘못된 단위 테스트와 맞물려 일으킨 0.9.7 회귀를 수정했습니다. 이로 인해 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")과 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 이른바 “스키마” 타입을 더 이상 피클할 수 없었습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3067](https://www.sqlalchemy.org/trac/ticket/3067), [#3144](https://www.sqlalchemy.org/trac/ticket/3144)
- **[sql] [bug]**

  명명 규칙 기능에서, `constraint_name`을 포함하는 체크 제약 조건 규칙을 사용하면 모든 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 및 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입에도 이름이 필요해지던 버그를 수정했습니다. 이 타입들은 암시적으로 제약 조건을 생성하기 때문인데, 최종 대상 백엔드가 PostgreSQL처럼 제약 조건 생성이 필요 없는 백엔드여도 마찬가지였습니다. 이 특정 제약 조건에 대한 명명 규칙의 메커니즘은 이름 결정이 제약 조건/테이블 생성 시점이 아니라 DDL 컴파일 시점에 이루어지도록 재구성되었습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3067](https://www.sqlalchemy.org/trac/ticket/3067)
- **[sql] [bug]**

  CTE가 특정 방식으로 중첩될 때 위치 기반 바인드 매개변수가 잘못된 최종 순서로 표현될 수 있던 공통 테이블 표현식의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3090](https://www.sqlalchemy.org/trac/ticket/3090)
- **[sql] [bug]**

  다중 값 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소가 리터럴 SQL 표현식이 있는지 검사할 때, 주어진 첫 번째 값 항목 이후의 항목을 검사하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3069](https://www.sqlalchemy.org/trac/ticket/3069)
- **[sql] [bug]**

  2.6.5 미만의 Python 버전에서 dialect_kwargs 순회에 “str()” 단계를 추가하여 “유니코드 키워드 인수 불가” 버그를 우회했습니다. 이 인수들은 일부 리플렉션 과정에서 키워드 인수로 전달되기 때문입니다.

  This change is also **backported** to: 0.9.7

  참고: [#3123](https://www.sqlalchemy.org/trac/ticket/3123)
- **[sql] [bug]**

  [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 이제 타입 클래스를 인수로 받아 내부적으로 인스턴스로 변환합니다. 이는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 다른 구성 요소에서 오래전에 확립된 것과 같은 관례를 사용합니다.

  This change is also **backported** to: 0.9.7

  참고: [#3122](https://www.sqlalchemy.org/trac/ticket/3122)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 해당 테이블의 명시적 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에서 참조되면 [`Column.nullable`](../core/metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column") 플래그가 암시적으로 `False`로 설정됩니다. 이 동작은 이제 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체의 [`Column.primary_key`](../core/metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 플래그가 `True`로 설정된 경우의 동작과 일치하며, 이 둘은 정확히 동등한 경우로 의도된 것입니다.

  This change is also **backported** to: 0.9.5

  참고: [#3023](https://www.sqlalchemy.org/trac/ticket/3023)
- **[sql] [bug]**

  사용자 정의 [`Comparator`](../core/type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 구현 안에서 [`Operators.__and__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__and__ "sqlalchemy.sql.expression.Operators.__and__"), [`Operators.__or__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__or__ "sqlalchemy.sql.expression.Operators.__or__"), [`Operators.__invert__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__invert__ "sqlalchemy.sql.expression.Operators.__invert__") 연산자 오버로드 메서드를 재정의할 수 없던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3012](https://www.sqlalchemy.org/trac/ticket/3012)
- **[sql] [bug]**

  이전에 특수 인수가 전혀 포함되지 않았던 구성 요소에 인수를 추가하면 실패하던, 새 [`DialectKWArgs.argument_for()`](../core/foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3024](https://www.sqlalchemy.org/trac/ticket/3024)
- **[sql] [bug]**

  [#1068](https://www.sqlalchemy.org/trac/ticket/1068)의 새로운 “ORDER BY <labelname>” 기능이 ORDER BY에 렌더링되는 레이블 이름에 따옴표 규칙을 적용하지 않던, 0.9에서 도입된 회귀를 수정했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#1068](https://www.sqlalchemy.org/trac/ticket/1068), [#3020](https://www.sqlalchemy.org/trac/ticket/3020)
- **[sql] [bug]**

  0.9 초기에 제거되었던 `sqlalchemy.sql.expression` 임포트 네임스페이스의 [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 임포트를 복원했습니다.

  This change is also **backported** to: 0.9.5
- **[sql] [bug]**

  [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")의 다중 값 버전이 Python 측 기본값 및/또는 함수, 그리고 서버 측 기본값이 있는 테이블에서 더 유용하게 동작하도록 고쳤습니다. 이제 이 기능은 “위치” 매개변수를 사용하는 방언에서도 동작합니다. 또한 “executemany” 방식의 호출과 마찬가지로 Python 콜러블이 각 행마다 개별적으로 호출됩니다. 서버 측 기본값 열은 더 이상 첫 번째 행에 명시적으로 지정된 값을 암시적으로 받지 않으며, 대신 명시적인 값이 없으면 호출을 거부합니다.

  더 보기

  [다중 값 insert를 사용할 때 Python 측 기본값이 각 행마다 개별적으로 호출됩니다](migration_10.md#bug-3288)

  참고: [#3288](https://www.sqlalchemy.org/trac/ticket/3288)
- **[sql] [bug]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드에서 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 또는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입 객체와 연결된 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")가 대상 테이블에 두 번 들어가던 버그를 수정했습니다. 이제 복사 과정은 이 제약 조건 객체의 생성을 타입 객체에 국한된 것으로 추적합니다.

  참고: [#3260](https://www.sqlalchemy.org/trac/ticket/3260)
- **[sql] [bug]**

  [`ForeignKeyConstraint.columns`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.columns "sqlalchemy.schema.ForeignKeyConstraint.columns") 컬렉션의 동작 규약을 일관되게 만들었습니다. 이제 이 어트리뷰트는 다른 모든 제약 조건과 마찬가지로 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")이며, 제약 조건이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연결되는 시점에 초기화됩니다.

  더 보기

  [이제 ForeignKeyConstraint.columns는 ColumnCollection입니다](migration_10.md#change-3243)

  참고: [#3243](https://www.sqlalchemy.org/trac/ticket/3243)
- **[sql] [bug]**

  이제 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key") 어트리뷰트가 표현식 안의 익명 바인드 매개변수 이름의 출처로 사용됩니다. INSERT 또는 UPDATE 문에서 렌더링될 때 이 값을 키로 사용하던 기존 방식과 일치시킨 것입니다. 이를 통해 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.key "sqlalchemy.schema.Column.key")를 “대체” 문자열로 사용하여, 바인드 매개변수 이름으로 잘 변환되지 않는 까다로운 열 이름을 우회할 수 있습니다. 어차피 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 paramstyle을 설정할 수 있으며, 오늘날 대부분의 DBAPI는 이름 방식과 위치 방식을 지원한다는 점에 유의하세요.

  참고: [#3245](https://www.sqlalchemy.org/trac/ticket/3245)
- **[sql] [bug]**

  이 이벤트에 전달되는 [`PoolEvents.reset.dbapi_connection`](../core/events.md#sqlalchemy.events.PoolEvents.reset.params.dbapi_connection "sqlalchemy.events.PoolEvents.reset") 매개변수의 이름을 수정했습니다. 특히 이 이벤트에서 “이름 있는” 인수 방식을 사용하는 데 영향을 줍니다. Jason Goldberger님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  0.9에서 이루어진 변경을 되돌려, “상수” [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null"), [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true"), [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false")의 “싱글턴” 성격을 원래대로 되돌렸습니다. 이 함수들이 “싱글턴” 객체를 반환하면 어휘적 사용과 관계없이 서로 다른 인스턴스가 같은 것으로 취급되는 효과가 있었으며, 특히 SELECT 문의 열 절 렌더링에 영향을 주었습니다.

  더 보기

  [null(), false(), true() 상수가 더 이상 싱글턴이 아닙니다](migration_10.md#bug-3170)

  참고: [#3170](https://www.sqlalchemy.org/trac/ticket/3170)
- **[sql] [bug] [engine]**

  `Connection.connect()`를 호출할 때 얻는 종류인 “분기된” 연결이 부모와 무효화 상태를 공유하지 않던 버그를 수정했습니다. 분기된 연결이 모든 무효화 상태와 작업을 부모에 맡기도록 분기 구조를 조금 조정했습니다.

  참고: [#3215](https://www.sqlalchemy.org/trac/ticket/3215)
- **[sql] [bug] [engine]**

  `Connection.connect()`를 호출할 때 얻는 종류인 “분기된” 연결이 부모와 트랜잭션 상태를 공유하지 않던 버그를 수정했습니다. 분기된 연결이 모든 트랜잭션 상태와 작업을 부모에 맡기도록 분기 구조를 조금 조정했습니다.

  참고: [#3190](https://www.sqlalchemy.org/trac/ticket/3190)
- **[sql] [bug]**

  이제 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")를 사용하면 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")에 `inline=True`가 암시됩니다. 이는 지원하는 백엔드에서 INSERT…FROM SELECT 구성 요소가 의도치 않게 “암시적 returning”으로 컴파일되던 버그를 수정하는 데 도움이 됩니다. 이 버그로 인해 행을 하나도 삽입하지 않는 INSERT의 경우 오류가 발생하고(암시적 returning은 행 하나를 기대하므로), 여러 행을 삽입하는 INSERT의 경우 임의의 반환 데이터(예: 여러 행 중 첫 번째 행만)가 나왔습니다. 매개변수 집합이 여러 개인 INSERT..VALUES에도 비슷한 변경이 적용되어, 이 문에서도 더 이상 암시적 RETURNING을 내보내지 않습니다. 이 두 구성 요소는 가변적인 수의 행을 다루므로 `ResultProxy.inserted_primary_key` 접근자가 적용되지 않습니다. 이전에는 일부 데이터베이스가 returning을 지원하지 않아 “암시적” returning을 할 수 없으므로 INSERT..FROM SELECT에 `inline=True`를 사용하는 편이 좋을 수 있다는 문서 참고 사항이 있었지만, 어떤 경우에도 INSERT…FROM SELECT에 암시적 returning이 필요할 이유는 없습니다. 삽입된 데이터가 필요하다면, 가변적인 수의 결과 행을 반환하는 데 일반적인 명시적 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")을 사용해야 합니다.

  참고: [#3169](https://www.sqlalchemy.org/trac/ticket/3169)
- **[sql] [enhancement]**

  이제 [`GenericTypeCompiler`](../core/internals.md#sqlalchemy.sql.compiler.GenericTypeCompiler "sqlalchemy.sql.compiler.GenericTypeCompiler")를 구현하는 사용자 정의 방언을, visit 메서드가 소유 표현식 객체가 있는 경우 그 표시를 받도록 구성할 수 있습니다. 키워드 인수(예: `**kw`)를 받는 모든 visit 메서드는 대부분의 경우, 타입이 포함된 표현식 객체를 참조하는 키워드 인수 `type_expression`을 받습니다. DDL의 열에 대해서도 이를 지원하려면 방언의 컴파일러 클래스가 `get_column_specification()` 메서드를 변경해야 할 수 있습니다. `UserDefinedType.get_col_spec()` 메서드도 인수 시그니처에 `**kw`를 제공하면 `type_expression`을 받습니다.

  참고: [#3074](https://www.sqlalchemy.org/trac/ticket/3074)

### schema

- **[schema] [feature]**

  [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")의 DDL 생성 시스템이 향상되어, 대부분의 경우 상호 종속적인 외래 키 제약 조건을 자동으로 처리합니다. [`ForeignKeyConstraint.use_alter`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.use_alter "sqlalchemy.schema.ForeignKeyConstraint") 플래그의 필요성이 크게 줄어듭니다. 이 시스템은 미리 이름이 주어지지 않은 제약 조건에서도 동작합니다. DROP의 경우에만 순환에 관련된 제약 조건 중 적어도 하나에 이름이 필요합니다.

  더 보기

  [ForeignKeyConstraint의 use_alter 플래그가 (보통) 더 이상 필요하지 않습니다](migration_10.md#feature-3282)

  참고: [#3282](https://www.sqlalchemy.org/trac/ticket/3282)
- **[schema] [feature]**

  [`Table.foreign_keys`](../core/metadata.md#sqlalchemy.schema.Table.foreign_keys "sqlalchemy.schema.Table.foreign_keys") 컬렉션을 보완하는 새 접근자 [`Table.foreign_key_constraints`](../core/metadata.md#sqlalchemy.schema.Table.foreign_key_constraints "sqlalchemy.schema.Table.foreign_key_constraints")와 [`ForeignKeyConstraint.referred_table`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.referred_table "sqlalchemy.schema.ForeignKeyConstraint.referred_table")을 추가했습니다.
- **[schema] [bug]**

  이제 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 구성 요소가 `%(column_0_name)s` 토큰을 포함하는 명명 규칙을 지원하며, 제약 조건 표현식에서 열을 찾습니다. 또한 `%(constraint_name)s` 토큰을 포함하지 않는 체크 제약 조건 명명 규칙이 이제 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")과 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 제약 조건처럼 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")이 생성한 제약 조건에서도 동작합니다. 이는 [#3067](https://www.sqlalchemy.org/trac/ticket/3067)로 인해 0.9.7에서 동작하지 않게 된 것이었습니다.

  더 보기

  [CHECK 제약 조건 이름 지정하기](../core/constraints.md#naming-check-constraints)

  [Boolean, Enum 및 다른 스키마 타입의 이름 구성하기](../core/constraints.md#naming-schematypes)

  참고: [#3067](https://www.sqlalchemy.org/trac/ticket/3067), [#3299](https://www.sqlalchemy.org/trac/ticket/3299)

### postgresql

- **[postgresql] [feature]**

  `postgresql_concurrently`를 사용해 설정하는, PostgreSQL 인덱스의 `CONCURRENTLY` 키워드 지원을 추가했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [CONCURRENTLY를 사용하는 인덱스](../dialects/postgresql.md#postgresql-index-concurrently)

  This change is also **backported** to: 0.9.9
- **[postgresql] [feature] [pg8000]**

  pg8000 드라이버에서 “정상적인 다중 행 수(sane multi row count)” 지원을 추가했습니다. 이는 주로 ORM에서 버전 관리를 사용할 때 적용됩니다. 이 기능은 pg8000 1.9.14 이상이 사용 중인지에 따라 버전으로 감지됩니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.8
- **[postgresql] [feature]**

  [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 연산자에 키워드 인수 `postgresql_regconfig`를 추가하여, 출력되는 `to_tsquery()` 함수에 “reg config” 인수를 지정할 수 있게 했습니다. Jonathan Vanasco님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3078](https://www.sqlalchemy.org/trac/ticket/3078)
- **[postgresql] [feature]**

  [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")를 통한 PostgreSQL JSONB 지원을 추가했습니다. Damian Dimmich님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.7
- **[postgresql] [feature]**

  pg8000 DBAPI를 사용할 때 AUTOCOMMIT 격리 수준 지원을 추가했습니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5
- **[postgresql] [feature]**

  PostgreSQL [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입에 새 플래그 [`ARRAY.zero_indexes`](../core/type_basics.md#sqlalchemy.types.ARRAY.params.zero_indexes "sqlalchemy.types.ARRAY")를 추가했습니다. `True`로 설정하면 데이터베이스에 전달하기 전에 모든 배열 인덱스 값에 1을 더하여, Python 방식의 0 기반 인덱스와 PostgreSQL의 1 기반 인덱스 사이의 상호 운용성을 높입니다. Alexey Terentev님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#2785](https://www.sqlalchemy.org/trac/ticket/2785)
- **[postgresql] [feature]**

  이제 PG8000 방언은 연결에 클라이언트 인코딩을 설정하고 pg8000이 이를 가로채게 하는 방식으로 [`create_engine.encoding`](../core/engines.md#sqlalchemy.create_engine.params.encoding "sqlalchemy.create_engine") 매개변수를 지원합니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature]**

  PG8000의 네이티브 JSONB 기능에 대한 지원을 추가했습니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature] [pypy]**

  pypy에서 psycopg2cffi DBAPI에 대한 지원을 추가했습니다. shauns님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`sqlalchemy.dialects.postgresql.psycopg2cffi`](../dialects/postgresql.md#module-sqlalchemy.dialects.postgresql.psycopg2cffi "sqlalchemy.dialects.postgresql.psycopg2cffi")

  참고: [#3052](https://www.sqlalchemy.org/trac/ticket/3052)
- **[postgresql] [feature]**

  PostgreSQL 9.4가 지원하는, 집계 함수에 적용되는 FILTER 키워드에 대한 지원을 추가했습니다. Ilja Everilä님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL FILTER 키워드](migration_10.md#feature-gh134)
- **[postgresql] [feature]**

  구체화된 뷰와 외부 테이블의 리플렉션에 대한 지원, [`Inspector.get_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names")에서 구체화된 뷰에 대한 지원, 그리고 PostgreSQL 버전의 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")에서 사용할 수 있는 새 메서드 [`PGInspector.get_foreign_table_names()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector.get_foreign_table_names "sqlalchemy.dialects.postgresql.base.PGInspector.get_foreign_table_names")가 추가되었습니다. Rodrigo Menezes님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 방언이 구체화된 뷰와 외부 테이블을 리플렉션합니다](migration_10.md#feature-2891)

  참고: [#2891](https://www.sqlalchemy.org/trac/ticket/2891)
- **[postgresql] [feature]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소를 통해 DDL을 렌더링할 때 PG 테이블 옵션 TABLESPACE, ON COMMIT, WITH(OUT) OIDS, INHERITS에 대한 지원을 추가했습니다. malikdiarra님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 테이블 옵션](../dialects/postgresql.md#postgresql-table-options)

  참고: [#2051](https://www.sqlalchemy.org/trac/ticket/2051)
- **[postgresql] [feature]**

  PostgreSQL용 인스펙터를 사용할 때 ENUM 타입의 목록을 제공하는 새 메서드 [`PGInspector.get_enums()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector.get_enums "sqlalchemy.dialects.postgresql.base.PGInspector.get_enums")를 추가했습니다. Ilya Pekelny님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  PG [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입에 `hashable=False` 플래그를 추가했습니다. 이는 열과 엔티티가 섞인 목록에서 ORM 매핑된 HSTORE 열을 요청할 때, ORM이 해당 열을 “해시”하려는 시도를 건너뛸 수 있게 하는 데 필요합니다. 패치는 Gunnlaugur Þór Briem님 제공.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3053](https://www.sqlalchemy.org/trac/ticket/3053)
- **[postgresql] [bug]**

  새 “연결 끊김” 메시지 “connection has been closed unexpectedly”를 추가했습니다. 이는 더 새로운 버전의 SSL과 관련된 것으로 보입니다. Antti Haapala님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7
- **[postgresql] [bug]**

  psycopg2를 사용할 때 ARRAY 타입과 함께 쓰이는 PostgreSQL UUID 타입의 지원을 바로잡았습니다. psycopg2 방언은 이제 psycopg2.extras.register_uuid() 훅을 사용하므로 UUID 값은 항상 UUID() 객체로 DBAPI와 주고받게 됩니다. [`UUID.as_uuid`](../core/type_basics.md#sqlalchemy.types.UUID.params.as_uuid "sqlalchemy.types.UUID") 플래그는 여전히 존중되지만, psycopg2에서는 이 플래그가 비활성화된 경우 반환된 UUID 객체를 다시 문자열로 변환해야 합니다.

  This change is also **backported** to: 0.9.9

  참고: [#2940](https://www.sqlalchemy.org/trac/ticket/2940)
- **[postgresql] [bug]**

  psycopg2 2.5.4 이상을 사용할 때 `postgresql.JSONB` 데이터 타입에 대한 지원을 추가했습니다. 이 버전은 JSONB 데이터의 네이티브 변환 기능을 갖추고 있으므로 SQLAlchemy의 변환기를 비활성화해야 합니다. 추가로, 새로 추가된 psycopg2 확장 `extras.register_default_jsonb`를 사용하여 `json_deserializer` 인수를 통해 방언에 전달된 JSON 역직렬화기를 설정합니다. 또한 JSON 타입과 달리 JSONB 타입을 실제로는 왕복 테스트하지 않던 PostgreSQL 통합 테스트도 바로잡았습니다. Mateusz Susik님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.9
- **[postgresql] [bug]**

  ”array_oid” 플래그를 지원하지 않는 2.4.3 미만의 오래된 psycopg2 버전에서 HSTORE 타입을 등록할 때의 이 플래그 사용과, 네이티브 json을 포함하지 않는 2.5 미만의 psycopg2 버전에서 사용자 정의 `json_deserializer`와 함께 네이티브 json 직렬화기 훅 “register_default_json”을 사용하는 것을 바로잡았습니다.

  This change is also **backported** to: 0.9.9
- **[postgresql] [bug]**

  PostgreSQL 방언이 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 안에서 테이블에 바인딩된 열에 직접 대응하지 않는 표현식을 렌더링하지 못하던 버그를 수정했습니다. 일반적으로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소가 인덱스 안의 표현식 중 하나일 때 발생했으며, 표현식 중 하나 이상이 그러한 표현식이면 표현식 목록을 잘못 해석할 수도 있었습니다.

  This change is also **backported** to: 0.9.9

  참고: [#3174](https://www.sqlalchemy.org/trac/ticket/3174)
- **[postgresql] [bug]**

  0.9.5에서 처음 패치된 이 문제를 다시 살펴본 것입니다. psycopg2의 `.closed` 접근자는 우리가 가정한 만큼 신뢰할 수 없는 것으로 보이므로, 연결 끊김(is-disconnect) 시나리오를 감지할 때 예외 메시지 “SSL SYSCALL error: Bad file descriptor”와 “SSL SYSCALL error: EOF detected”에 대한 명시적 검사를 추가했습니다. 첫 번째 검사로는 계속해서 psycopg2의 connection.closed를 참조합니다.

  This change is also **backported** to: 0.9.8

  참고: [#3021](https://www.sqlalchemy.org/trac/ticket/3021)
- **[postgresql] [bug]**

  PostgreSQL JSON 타입이 JSON으로 인코딩된 `'null'`이 아닌 SQL NULL 열 값을 저장하거나 달리 렌더링할 수 없던 버그를 수정했습니다. 이 경우를 지원하기 위한 변경 사항은 다음과 같습니다:

  - 이제 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 값을 지정할 수 있으며, 이 값은 항상 결과 문에서 NULL 값이 됩니다.
  - 새 매개변수 [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")이 추가되었습니다. True이면 Python `None` 값을 JSON으로 인코딩된 `'null'`이 아니라 SQL NULL로 저장해야 함을 나타냅니다.

  psycopg2 이외의 DBAPI, 즉 pg8000에서 NULL을 None으로 가져오는 동작도 바로잡았습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3159](https://www.sqlalchemy.org/trac/ticket/3159)
- **[postgresql] [bug]**

  DBAPI 오류를 위한 예외 래핑 시스템은 이제 psycopg2 TransactionRollbackError와 같은 비표준 DBAPI 예외를 수용할 수 있습니다. 이러한 예외는 이제 `sqlalchemy.exc`에서 사용 가능한 가장 가까운 서브클래스를 사용하여 발생하며, TransactionRollbackError의 경우 `sqlalchemy.exc.OperationalError`입니다.

  This change is also **backported** to: 0.9.8

  참고: [#3075](https://www.sqlalchemy.org/trac/ticket/3075)
- **[postgresql] [bug]**

  [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 객체를 일반 Python 리스트와 비교할 때 올바른 배열 생성자를 사용하지 못하던 버그를 수정했습니다. Andrew님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3141](https://www.sqlalchemy.org/trac/ticket/3141)
- **[postgresql] [bug]**

  함수, 예를 들어 `func` 구성 요소에 정식으로 지원되는 [`FunctionElement.alias()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.alias "sqlalchemy.sql.functions.FunctionElement.alias") 메서드를 추가했습니다. 이전에는 이 메서드의 동작이 정의되어 있지 않았습니다. 현재 동작은 0.9.4 이전의 동작을 모방한 것으로, 함수가 주어진 별칭 이름을 가진 단일 열 FROM 절로 바뀌며 열 자체에는 익명 이름이 지정됩니다.

  This change is also **backported** to: 0.9.8

  참고: [#3137](https://www.sqlalchemy.org/trac/ticket/3137)
- **[postgresql] [bug] [pg8000]**

  새로운 pg8000 격리 수준 기능 때문에 0.9.5에서 도입된, 엔진 수준의 격리 수준 매개변수가 연결 시 오류를 발생시키던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3134](https://www.sqlalchemy.org/trac/ticket/3134)
- **[postgresql] [bug]**

  이제 예외가 “연결 끊김” 오류인지 판단할 때 psycopg2의 `.closed` 접근자를 참조합니다. 이상적으로는 연결 끊김을 감지하기 위해 예외 메시지를 따로 검사할 필요가 없어져야 하지만, 기존 메시지들은 대체 수단으로 그대로 둡니다. 이는 “SSL EOF” 상황 같은 더 새로운 경우도 처리할 수 있을 것입니다. Dirk Mueller님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3021](https://www.sqlalchemy.org/trac/ticket/3021)
- **[postgresql] [bug]**

  PostgreSQL [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 타입은 객체가 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 직접 연결되어 있지 않다고 가정할 때, 단순한 `table.drop()`이 호출되면 DROP TYPE 명령을 내보냅니다. 여러 테이블이 공유하는 열거 타입의 사용 사례를 처리하려면 타입을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 직접 연결해야 합니다. 이 경우 타입은 메타데이터 수준에서만, 또는 직접 생성하는 경우에만 생성됩니다. PostgreSQL 열거 타입의 생성/삭제 규칙은 전반적으로 크게 다시 작업되었습니다.

  더 보기

  [ENUM 타입 생성/삭제 규칙의 전면 개편](migration_10.md#change-3319)

  참고: [#3319](https://www.sqlalchemy.org/trac/ticket/3319)
- **[postgresql] [bug]**

  이제 `PGDialect.has_table()` 메서드는 스키마 이름이 None일 때 정확한 스키마 일치를 검사하는 대신 `pg_catalog.pg_table_is_visible(c.oid)`에 대해 쿼리합니다. 이로써 이 메서드는 임시 테이블이 있다는 것도 보여 줍니다. PostgreSQL에서는 임시가 아닌 테이블이 같은 이름의 기존 임시 테이블을 조용히 덮어쓸 수 있으므로, 이는 그러한 드문 시나리오에서 `checkfirst`의 동작을 바꾸는 동작 변경이라는 점에 유의하세요.

  더 보기

  [이제 PostgreSQL has_table()이 임시 테이블에서 동작합니다](migration_10.md#change-3264)

  참고: [#3264](https://www.sqlalchemy.org/trac/ticket/3264)
- **[postgresql] [enhancement]**

  PostgreSQL 방언에 새 타입 [`OID`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.OID "sqlalchemy.dialects.postgresql.OID")를 추가했습니다. “oid”는 일반적으로 최신 버전에서 노출되지 않는 PG 내부의 비공개 타입이지만, 대형 객체 지원처럼 이러한 타입이 노출될 수 있는 PG 사용 사례가 있으며, 사용자가 보고한 일부 스키마 리플렉션 사용 사례에서도 마찬가지입니다.

  This change is also **backported** to: 0.9.5

  참고: [#3002](https://www.sqlalchemy.org/trac/ticket/3002)

### mysql

- **[mysql] [feature]**

  이제 MySQL 방언은 모든 경우에 TIMESTAMP를 NULL / NOT NULL과 함께 렌더링하므로, `explicit_defaults_for_timestamp` 플래그가 활성화된 MySQL 5.6.6에서 `nullable=False`일 때 TIMESTAMP가 계속 예상대로 동작합니다. SQLAlchemy는 `nullable=True`인 TIMESTAMP 열에 항상 NULL을 내보내 왔으므로 기존 애플리케이션은 영향을 받지 않습니다.

  더 보기

  [이제 MySQL TIMESTAMP 타입이 모든 경우에 NULL / NOT NULL을 렌더링합니다](migration_10.md#change-3155)

  [TIMESTAMP 열과 NULL](../dialects/mysql.md#mysql-timestamp-null)

  참고: [#3155](https://www.sqlalchemy.org/trac/ticket/3155)
- **[mysql] [feature]**

  Python 2에서 MySQLdb와 Pymysql의 “supports_unicode_statements” 플래그를 True로 업데이트했습니다. 이는 매개변수가 아니라 SQL 문 자체를 가리키며, 비 ASCII 문자를 사용하는 테이블 및 열 이름 같은 문제에 영향을 줍니다. 이 두 드라이버는 최신 버전에서 모두 Python 2 Unicode 객체를 문제없이 지원하는 것으로 보입니다.

  참고: [#3121](https://www.sqlalchemy.org/trac/ticket/3121)
- **[mysql] [change]**

  `gaerdbms` 방언은 더 이상 필요하지 않으며 사용 중단 경고를 내보냅니다. Google은 이제 MySQLdb 방언을 직접 사용할 것을 권장합니다.

  This change is also **backported** to: 0.9.9

  참고: [#3275](https://www.sqlalchemy.org/trac/ticket/3275)
- **[mysql] [bug]**

  MySQL 오류 2014 “commands out of sync”는 최신 MySQL-Python 버전에서 OperationalError가 아니라 ProgrammingError로 발생하는 것으로 보입니다. “연결 끊김 여부”를 테스트하는 모든 MySQL 오류 코드는 이제 어느 쪽이든 OperationalError와 ProgrammingError 안에서 모두 검사됩니다.

  This change is also **backported** to: 0.9.7, 0.8.7

  참고: [#3101](https://www.sqlalchemy.org/trac/ticket/3101)
- **[mysql] [bug]**

  인덱스의 `mysql_length` 매개변수에 추가된 열 이름이 인식되려면, 따옴표 처리된 이름에 대해 같은 따옴표가 있어야 하던 버그를 수정했습니다. 이 수정은 따옴표를 선택 사항으로 만들면서도, 우회 방법을 사용하는 사람들과의 하위 호환성을 위해 이전 동작도 제공합니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3085](https://www.sqlalchemy.org/trac/ticket/3085)
- **[mysql] [bug]**

  인덱스가 등호를 사용하는 KEY_BLOCK_SIZE를 포함하는 테이블의 리플렉션 지원을 추가했습니다. Sean McGivern님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7
- **[mysql] [bug]**

  MySQLdb 방언의 ‘utf8_bin’ 콜레이션 검사 주변에 버전 검사를 추가했습니다. 이 검사는 5.0 미만의 MySQL 서버에서 실패하기 때문입니다.

  This change is also **backported** to: 0.9.9

  참고: [#3274](https://www.sqlalchemy.org/trac/ticket/3274)
- **[mysql] [bug] [mysqlconnector]**

  Mysqlconnector는 2.0 버전부터, 아마도 python 3 병합의 부작용으로, “pyformat” 바인드 매개변수 형식을 사용할 때에도 퍼센트 기호(예: 모듈로 연산자 등으로 사용되는 것)를 이중으로 쓰는 것을 더 이상 기대하지 않습니다(이 변경은 Mysqlconnector에 문서화되어 있지 않습니다). 방언은 이제 모듈로 연산자를 `%%`로 렌더링할지 `%`로 렌더링할지 감지할 때 py2k인지, mysqlconnector가 2.0 버전 미만인지를 검사합니다.

  This change is also **backported** to: 0.9.8
- **[mysql] [bug] [mysqlconnector]**

  이제 MySQLconnector 2.0 버전 이상에는 유니코드 SQL이 전달됩니다. Py2k이면서 MySQL < 2.0인 경우에는 문자열이 인코딩됩니다.

  This change is also **backported** to: 0.9.8
- **[mysql] [bug]**

  이제 MySQL 방언은 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 객체로 구성된 타입에 대한 CAST를 지원합니다.
- **[mysql] [bug]**

  MySQL이 CAST를 지원하지 않는 타입에 대해 MySQL 방언에서 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")를 사용하면 경고가 발생합니다. MySQL은 데이터 타입의 일부에 대해서만 CAST를 지원합니다. SQLAlchemy는 오랫동안 MySQL의 경우 지원되지 않는 타입에 대해 그냥 CAST를 생략해 왔습니다. 지금 이를 바꾸고 싶지는 않지만, 생략이 이루어졌음을 보여 주기 위해 경고를 내보냅니다. CAST를 전혀 지원하지 않는 이전 MySQL 버전(< 4)에서 CAST를 사용할 때도 경고가 발생하며, 이 경우에도 CAST를 건너뜁니다.

  참고: [#3237](https://www.sqlalchemy.org/trac/ticket/3237)
- **[mysql] [bug]**

  [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 타입을 전면 개편하여, 빈 문자열이나 빈 문자열 값 하나만 있는 집합이 실제로 빈 문자열 하나를 가진 집합이라고 더 이상 가정하지 않도록 했습니다. 대신 이는 기본적으로 빈 집합으로 취급됩니다. 빈 값 `''`을 정당한 값으로 실제로 포함하려는 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET")의 영속화를 처리하기 위해, [`SET.retrieve_as_bitwise`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET.params.retrieve_as_bitwise "sqlalchemy.dialects.mysql.SET") 플래그로 활성화하는 새로운 비트 단위 동작 모드가 추가되었습니다. 이 모드는 비트 플래그 위치를 사용하여 값을 모호함 없이 영속화하고 가져옵니다. 유니코드를 네이티브로 변환하지 않는 드라이버 설정에서 유니코드 값을 저장하고 가져오는 것도 고쳤습니다.

  더 보기

  [빈 집합, 유니코드, 빈 값 처리를 지원하도록 MySQL SET 타입을 전면 개편](migration_10.md#change-3283)

  참고: [#3283](https://www.sqlalchemy.org/trac/ticket/3283)
- **[mysql] [bug]**

  이제 [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 연산자는 반환 타입이 엄격하게 불리언이라고 가정하지 않도록 처리되며, [`MatchType`](../core/type_basics.md#sqlalchemy.types.MatchType "sqlalchemy.types.MatchType")이라는 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 서브클래스를 반환합니다. 이 타입은 Python 표현식에서 사용할 때 여전히 불리언 동작을 하지만, 방언이 결과 시점에 그 동작을 재정의할 수 있습니다. MySQL의 경우 MATCH 연산자는 보통 표현식 안에서 불리언 컨텍스트로 사용되지만, 실제로 match 표현식의 값을 쿼리하면 부동 소수점 값이 반환됩니다. 이 값은 SQLAlchemy의 C 기반 불리언 프로세서와 호환되지 않으므로, 이제 MySQL의 결과 집합 동작은 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입의 동작을 따릅니다. 방언이 match 연산의 부정을 더 잘 정의할 수 있도록 새 연산자 객체 `notmatch_op`도 추가되었습니다.

  더 보기

  [이제 match() 연산자가 MySQL의 부동 소수점 반환값과 호환되는, 특정 타입에 얽매이지 않는 MatchType을 반환합니다](migration_10.md#change-3263)

  참고: [#3263](https://www.sqlalchemy.org/trac/ticket/3263)
- **[mysql] [bug]**

  MySQL 불리언 심볼 “true”, “false”가 다시 동작합니다. 0.9의 [#2682](https://www.sqlalchemy.org/trac/ticket/2682) 변경은 MySQL 방언이 “IS” / “IS NOT” 컨텍스트에서 “true”와 “false” 심볼을 사용하지 못하게 했지만, MySQL은 불리언 타입이 없는데도 이 구문을 지원합니다. MySQL은 여전히 “네이티브 불리언이 아닌” 상태이지만, [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")와 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 심볼은 다시 “true”와 “false” 키워드를 생성하므로 `column.is_(true())` 같은 표현식이 MySQL에서 다시 동작합니다.

  더 보기

  [MySQL 불리언 심볼 “true”, “false”가 다시 동작합니다](migration_10.md#bug-3186)

  참고: [#3186](https://www.sqlalchemy.org/trac/ticket/3186)
- **[mysql] [bug]**

  이제 MySQL 방언은 테이블이 존재하는지 감지하기 위해 내부적으로 사용하는 문에 대해 `ConnectionEvents.handle_error()` 이벤트가 발생하지 않도록 비활성화합니다. 이는 해당 실행 범위에서 오류 처리 이벤트를 비활성화하는 실행 옵션 `skip_user_error_events`를 사용하여 이루어집니다. 이렇게 하면 예외를 다시 작성하는 사용자 코드는 MySQL 방언이나, 때때로 SQLAlchemy 전용 예외를 잡아야 하는 다른 방언을 신경 쓸 필요가 없습니다.
- **[mysql] [bug]**

  MySQLconnector에 대해 “raise_on_warnings”의 기본값을 False로 변경했습니다. 어떤 이유에서인지 True로 설정되어 있었습니다. 아쉽게도 “buffered” 플래그는 True로 유지되어야 합니다. MySQLconnector는 모든 결과를 완전히 가져오지 않으면 커서를 닫을 수 없게 하기 때문입니다.

  참고: [#2515](https://www.sqlalchemy.org/trac/ticket/2515)

### sqlite

- **[sqlite] [feature]**

  SQLite의 부분 인덱스(예: WHERE 절이 있는 인덱스) 지원을 추가했습니다. Kai Groner님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [부분 인덱스](../dialects/sqlite.md#sqlite-partial-index)

  This change is also **backported** to: 0.9.9
- **[sqlite] [feature]**

  SQLCipher 백엔드를 위한 새 SQLite 백엔드를 추가했습니다. 이 백엔드는 pysqlite 드라이버와 매우 비슷한 pysqlcipher Python 드라이버를 사용하여 암호화된 SQLite 데이터베이스를 제공합니다.

  더 보기

  [`pysqlcipher`](../dialects/sqlite.md#module-sqlalchemy.dialects.sqlite.pysqlcipher "sqlalchemy.dialects.sqlite.pysqlcipher")

  This change is also **backported** to: 0.9.9
- **[sqlite] [bug]**

  연결된(attached) 데이터베이스 파일을 사용하는 UNION에서 선택할 때, pysqlite 드라이버는 UNION에서 보통 보고하는 ‘tablename.colname’ 대신 ‘dbname.tablename.colname’으로 cursor.description의 열 이름을 보고합니다(둘 다 원래는 그냥 ‘colname’이어야 하지만 우리가 이를 우회하고 있습니다). 여기의 열 변환 로직이 두 번째 토큰이 아니라 가장 오른쪽 토큰을 가져오도록 조정되어 두 경우 모두에서 동작합니다. 우회 방법은 Tony Roberts님 제공.

  This change is also **backported** to: 0.9.8

  참고: [#3211](https://www.sqlalchemy.org/trac/ticket/3211)
- **[sqlite] [bug]**

  IN 안에 있는 것처럼 스칼라 서브쿼리로 포함된 서브쿼리가, 조인 상속 시나리오처럼 바깥 쿼리에 있는 것과 같은 테이블이 서브쿼리 안에도 있으면 바깥 쿼리로부터 부적절한 치환을 받던 SQLite 조인 재작성 문제를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3130](https://www.sqlalchemy.org/trac/ticket/3130)
- **[sqlite] [bug]**

  이제 SQLite에서 UNIQUE 및 FOREIGN KEY 제약 조건이 이름이 있든 없든 완전히 리플렉션됩니다. 이전에는 외래 키 이름이 무시되고 이름 없는 고유 제약 조건은 건너뛰었습니다. 도움을 주신 Jon Nelson님께 감사드립니다.

  참고: [#3244](https://www.sqlalchemy.org/trac/ticket/3244), [#3261](https://www.sqlalchemy.org/trac/ticket/3261)
- **[sqlite] [bug]**

  SQLite 방언은 [`DATE`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.DATE "sqlalchemy.dialects.sqlite.DATE"), [`TIME`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.TIME "sqlalchemy.dialects.sqlite.TIME") 또는 [`DATETIME`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.DATETIME "sqlalchemy.dialects.sqlite.DATETIME") 타입을 사용하고 숫자만 렌더링하는 `storage_format`이 주어지면, DDL에서 타입을 `DATE_CHAR`, `TIME_CHAR`, `DATETIME_CHAR`로 렌더링합니다. 이로써 값에 알파벳 문자가 없더라도 열이 여전히 “텍스트 친화성”을 제공합니다. 기본 저장 형식 안의 텍스트 값이 이미 텍스트를 암시하므로, 보통은 이것이 필요하지 않습니다.

  더 보기

  [날짜 및 시간 타입](../dialects/sqlite.md#sqlite-datetime)

  참고: [#3257](https://www.sqlalchemy.org/trac/ticket/3257)
- **[sqlite] [bug]**

  이제 SQLite는 임시 테이블의 고유 제약 조건 리플렉션을 지원합니다. 이전에는 TypeError로 실패했습니다. Johannes Erdfelt님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [SQLite/Oracle에 임시 테이블/뷰 이름 보고를 위한 별도의 메서드가 있습니다](migration_10.md#change-3204) - SQLite 임시 테이블 및 뷰 리플렉션에 관한 변경 사항입니다.

  참고: [#3203](https://www.sqlalchemy.org/trac/ticket/3203)
- **[sqlite] [bug]**

  [`Inspector.get_temp_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_temp_table_names "sqlalchemy.engine.reflection.Inspector.get_temp_table_names")와 [`Inspector.get_temp_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_temp_view_names "sqlalchemy.engine.reflection.Inspector.get_temp_view_names")를 추가했습니다. 현재 SQLite와 Oracle 방언만 이 메서드를 지원합니다. SQLite와 Oracle 버전의 [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names") 및 [`Inspector.get_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_names "sqlalchemy.engine.reflection.Inspector.get_view_names")에서 임시 테이블 및 뷰 이름을 반환하는 동작이 **제거**되었습니다. 다른 데이터베이스 백엔드(예: MySQL)는 이 정보를 지원할 수 없고, 테이블이 세션에 국한될 수 있으며 보통 원격 스키마에서 지원되지 않는다는 점에서 작업 범위도 다릅니다.

  더 보기

  [SQLite/Oracle에 임시 테이블/뷰 이름 보고를 위한 별도의 메서드가 있습니다](migration_10.md#change-3204)

  참고: [#3204](https://www.sqlalchemy.org/trac/ticket/3204)

### mssql

- **[mssql] [feature]**

  SQL Server 2008에서 “다중 값 insert”를 활성화했습니다. Albert Cervin님이 풀 리퀘스트를 제공했습니다. 또한 “IDENTITY INSERT” 모드 검사를 확장하여 ID 키가 문의 VALUEs 절에 있는 경우도 포함하도록 했습니다.

  This change is also **backported** to: 0.9.7
- **[mssql] [feature]**

  SQL Server 2012는 이제 대용량 텍스트/바이너리 타입에 VARCHAR(max), NVARCHAR(max), VARBINARY(max)를 권장합니다. 이제 MSSQL 방언은 버전 감지와 새 `deprecate_large_types` 플래그에 따라 이를 따릅니다.

  더 보기

  [큰 텍스트/바이너리 타입 사용 중단](../dialects/mssql.md#mssql-large-type-deprecation)

  참고: [#3039](https://www.sqlalchemy.org/trac/ticket/3039)
- **[mssql] [changed]**

  pyodbc를 사용할 때 SQL Server의 호스트 이름 기반 연결 형식은 더 이상 기본 “드라이버 이름”을 지정하지 않으며, 이것이 없으면 경고가 발생합니다. SQL Server에 가장 적합한 드라이버 이름은 자주 바뀌고 플랫폼마다 다르므로, 호스트 이름 기반 연결에서는 이를 지정해야 합니다. DSN 기반 연결을 권장합니다.

  더 보기

  [호스트 이름 기반 SQL Server 연결에는 PyODBC 드라이버 이름이 필요합니다](migration_10.md#change-3182)

  참고: [#3182](https://www.sqlalchemy.org/trac/ticket/3182)
- **[mssql] [bug]**

  유니코드 문을 지원하지 않는 pyodbc + unix + py2k 같은 드라이버에서 비 ASCII 테이블 식별자를 지원하기 위해, 명시적 INSERT를 IDENTITY 열에 넣을 때 작동하는 “SET IDENTITY_INSERT” 문에 문 인코딩을 추가했습니다.

  This change is also **backported** to: 0.9.7, 0.8.7
- **[mssql] [bug]**

  SQL Server pyodbc 방언에서 `description_encoding` 방언 매개변수의 구현을 바로잡았습니다. 이 매개변수가 명시적으로 설정되지 않으면, 다른 인코딩의 이름을 포함하는 결과 집합의 경우 cursor.description이 올바르게 파싱되지 못했습니다. 앞으로는 이 매개변수가 필요하지 않을 것입니다.

  This change is also **backported** to: 0.9.7, 0.8.7

  참고: [#3091](https://www.sqlalchemy.org/trac/ticket/3091)
- **[mssql] [bug]**

  ”SQL Server”라는 단어를 “SQL Azure”로 바꾸는 Microsoft SQL Azure에서 동작하도록 pymssql 방언의 버전 문자열 감지를 수정했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#3151](https://www.sqlalchemy.org/trac/ticket/3151)
- **[mssql] [bug]**

  현재 기본 스키마 이름을 결정하는 데 사용되는 쿼리를 `sys.database_principals` 뷰와 함께 `database_principal_id()` 함수를 사용하도록 개정하여, 진행 중인 로그인의 유형(예: SQL Server, Windows 등)과 관계없이 기본 스키마를 결정할 수 있게 했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#3025](https://www.sqlalchemy.org/trac/ticket/3025)

### oracle

- **[oracle] [feature]**

  URL에 `?service_name=<name>`을 전달하여 tns 이름이 아닌 특정 서비스 이름에 대한 cx_oracle 연결을 하는 지원을 추가했습니다. Sławomir Ehlert님이 풀 리퀘스트를 제공했습니다.
- **[oracle] [feature]**

  테이블, 인덱스를 위한 새 Oracle DDL 기능: COMPRESS, BITMAP. Gabor Gombas님이 패치를 제공했습니다.
- **[oracle] [feature]**

  Oracle에서 CTE에 대한 지원을 추가했습니다. 여기에는 별칭 구문의 일부 조정과, CTE에 Oracle 전용 특수 지시를 추가하는 데 유용한 새 CTE 기능 `CTE.suffix_with()`가 포함됩니다.

  더 보기

  [Oracle의 CTE 지원 개선](migration_10.md#change-3220)

  참고: [#3220](https://www.sqlalchemy.org/trac/ticket/3220)
- **[oracle] [feature]**

  Oracle 테이블 옵션 ON COMMIT에 대한 지원을 추가했습니다.
- **[oracle] [bug]**

  Oracle은 바인드 매개변수 이름의 숫자를 좋아하지 않는데, 숫자로 시작하는 바인드 매개변수 이름이 따옴표로 묶이지 않던 Oracle 방언의 오래된 버그를 수정했습니다.

  This change is also **backported** to: 0.9.8

  참고: [#2138](https://www.sqlalchemy.org/trac/ticket/2138)
- **[oracle] [bug] [tests]**

  oracle 방언 테스트 스위트의 한 테스트에서, 그렇지 않을 수도 있는데도 데이터베이스 URL에 ‘username’이 있다고 가정하던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7

  참고: [#3128](https://www.sqlalchemy.org/trac/ticket/3128)
- **[oracle] [bug]**

  [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 메서드 안에서 `%(name)s` 토큰을 사용하여 별칭 이름을 참조할 때 별칭 이름이 제대로 따옴표로 묶입니다. 이전에는 Oracle 백엔드가 이 따옴표 처리를 구현하지 않았습니다.

### tests

- **[tests] [bug]**

  ”python setup.py test”가 distutils를 적절하게 호출하지 않아 테스트 스위트 끝에서 오류가 출력되던 버그를 수정했습니다.

  This change is also **backported** to: 0.9.7
- **[tests] [bug] [py3k]**

  테스트를 실행할 때 `imp` 모듈과 Python 3.3 이상에 관련된 일부 사용 중단 경고를 바로잡았습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5

  참고: [#2830](https://www.sqlalchemy.org/trac/ticket/2830)

### misc

- **[feature] [ext]**

  새 확장 모음 [`sqlalchemy.ext.baked`](../orm/extensions/baked.md#module-sqlalchemy.ext.baked "sqlalchemy.ext.baked")를 추가했습니다. 단순하지만 독특한 이 시스템을 사용하면 쿼리 구성부터 문자열 SQL 문 렌더링까지, orm [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 구성과 처리에 드는 Python 오버헤드를 극적으로 줄일 수 있습니다.

  더 보기

  [베이크드 쿼리(Baked Query)](../orm/extensions/baked.md#baked-toplevel)

  참고: [#3054](https://www.sqlalchemy.org/trac/ticket/3054)
- **[feature] [ext]**

  이제 [`sqlalchemy.ext.automap`](../orm/extensions/automap.md#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap") 확장은 외래 키에 null을 허용하지 않는 열이 하나 이상 포함된 것이 감지되면 일대다 관계/역참조에 `cascade="all, delete-orphan"`을 자동으로 설정합니다. 이 경우 이 인수는 [`generate_relationship()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.generate_relationship "sqlalchemy.ext.automap.generate_relationship")에 전달되는 키워드에 있으며 여전히 재정의할 수 있습니다. 또한 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 null을 허용하지 않는 열 집합에 대해 `ondelete="CASCADE"`를 지정하거나 null을 허용하는 열 집합에 대해 `ondelete="SET NULL"`을 지정하면, 관계에 `passive_deletes=True` 인수도 추가됩니다. 모든 백엔드가 ondelete의 리플렉션을 지원하지는 않지만, PostgreSQL과 MySQL을 포함한 일부 백엔드는 지원한다는 점에 유의하세요.

  참고: [#3210](https://www.sqlalchemy.org/trac/ticket/3210)
- **[bug] [declarative]**

  `__mapper_args__` 딕셔너리는 접근될 때 declarative 믹스인 또는 추상 클래스에서 복사되므로, declarative 자체가 이 딕셔너리를 수정해도 다른 매핑의 딕셔너리와 충돌하지 않습니다. 이 딕셔너리는 `version_id_col` 및 `polymorphic_on` 인수와 관련하여 수정되며, 그 안의 열이 로컬 클래스/테이블에 공식적으로 매핑된 열로 교체됩니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3062](https://www.sqlalchemy.org/trac/ticket/3062)
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 `setdefault()` 딕셔너리 작업에 대한 변경 이벤트를 보고하지 않던 mutable 확장의 버그를 수정했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)
- **[bug] [ext]**

  [`MutableDict.setdefault()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict.setdefault "sqlalchemy.ext.mutable.MutableDict.setdefault")가 기존 값이나 새 값을 반환하지 않던 버그를 수정했습니다(이 버그는 어떤 0.8 버전에도 릴리스되지 않았습니다). Thomas Hervé님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5, 0.8.7

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)
- **[bug] [ext] [py3k]**

  association proxy 리스트 클래스가 Py3K에서 슬라이스를 올바르게 해석하지 못하던 버그를 수정했습니다. Gilles Dartiguelongue님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.9
- **[bug] [declarative]**

  일부 특이한 최종 사용자 구성에서 관찰된, 발생 가능성이 낮은 경쟁 상태를 수정했습니다. declarative에서 “중복 클래스 이름”을 검사하려는 시도가, 제거 중인 다른 클래스와 관련된 완전히 정리되지 않은 약한 참조를 만나는 경우였습니다. 이제 이 검사는 약한 참조를 더 호출하기 전에 그것이 여전히 객체를 참조하는지 확인합니다.

  This change is also **backported** to: 0.9.8

  참고: [#3208](https://www.sqlalchemy.org/trac/ticket/3208)
- **[bug] [ext]**

  reorder_on_append 플래그가 True로 설정된 경우 컬렉션 교체 이벤트 중에 항목의 순서가 흐트러지던 ordering list의 버그를 수정했습니다. 이 수정은 ordering list가 객체와 명시적으로 연관된 리스트에만 영향을 주도록 보장합니다.

  This change is also **backported** to: 0.9.8

  참고: [#3191](https://www.sqlalchemy.org/trac/ticket/3191)
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 `update()` 딕셔너리 메서드를 구현하지 않아 변경을 포착하지 못하던 버그를 수정했습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.8
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 사용자 정의 서브클래스가 “coerce” 작업에 나타나지 않고 대신 일반 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 반환되던 버그를 수정했습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.8
- **[bug] [pool]**

  `echo_pool` 플래그가 아니라 `logging.setLevel()`을 사용해 로깅을 설정한 경우 “connection checked out” 디버그 로깅 메시지가 출력되지 않던 연결 풀 로깅의 버그를 수정했습니다. 이 로깅을 단언하는 테스트가 추가되었습니다. 이는 0.9.0에서 도입된 회귀입니다.

  This change is also **backported** to: 0.9.8

  참고: [#3168](https://www.sqlalchemy.org/trac/ticket/3168)
- **[bug] [declarative]**

  declarative의 `__abstract__` 플래그가 실제로 `False` 값인 경우를 구별하지 못하던 버그를 수정했습니다. `__abstract__` 플래그는 검사되는 수준에서 실제로 True 값으로 평가되어야 합니다.

  This change is also **backported** to: 0.9.7

  참고: [#3097](https://www.sqlalchemy.org/trac/ticket/3097)
- **[bug] [testsuite]**

  공개 테스트 스위트의 `StringTest.test_literal_backslashes`에서 지원이 덜 되는 `Text` 대신 `String(40)`을 사용하도록 변경했습니다. Jan님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.9.5
- **[removed]**

  Drizzle 방언이 Core에서 제거되었습니다. 이제 독립적인 서드파티 방언인 [sqlalchemy-drizzle](https://bitbucket.org/zzzeek/sqlalchemy-drizzle)로 사용할 수 있습니다. 이 방언은 여전히 거의 전적으로 SQLAlchemy에 있는 MySQL 방언을 기반으로 합니다.

  더 보기

  [이제 Drizzle 방언은 외부 방언입니다](migration_10.md#change-2984)
