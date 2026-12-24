<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_09.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.9 변경 이력

## 0.9.10

릴리스: July 22, 2015

### orm

- **[orm] [feature]**

  [`Query.column_descriptions`](../orm/queryguide/query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions")가 반환하는 딕셔너리에 새 항목 `"entity"`를 추가했습니다. 이는 표현식이 참조하는 기본(primary) ORM 매핑된 클래스 또는 별칭이 지정된 클래스를 가리킵니다. 기존 항목 `"type"`과 비교하면, 열 표현식에서 추출된 경우에도 항상 매핑된 엔티티이며, 주어진 표현식이 순수한 Core 표현식이면 None입니다. 이 기능의 회귀를 고친 [#3403](https://www.sqlalchemy.org/trac/ticket/3403)도 참조하세요. 이 회귀는 0.9.10에서는 릴리스되지 않았지만 1.0 버전에서는 릴리스되었습니다.

  참고: [#3320](https://www.sqlalchemy.org/trac/ticket/3320)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 또는 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드를 사용할 때 조인, 서브셀렉트, 특수한 FROM 절을 지원하지 않습니다. [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이나 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 같은 메서드가 호출된 경우 이 필드들을 조용히 무시하는 대신 경고가 발생합니다. 1.0.0b5부터는 오류가 발생합니다.

  참고: [#3349](https://www.sqlalchemy.org/trac/ticket/3349)
- **[orm] [bug]**

  여러 개의 중첩된 [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested") 작업 안의 상태 추적이, 내부 세이브포인트 안에서 업데이트된 객체의 “dirty” 플래그를 전파하지 못하던 버그를 수정했습니다. 이로 인해 바깥쪽 세이브포인트가 롤백되면, 그 객체는 만료되어 데이터베이스 상태로 되돌려지는 상태에 포함되지 않았습니다.

  참고: [#3352](https://www.sqlalchemy.org/trac/ticket/3352)

### engine

- **[engine] [bug]**

  [`Pool.reset_on_return`](../core/pooling.md#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 매개변수가 받는 값에 `None`의 동의어로 문자열 값 `"none"`을 추가했습니다. 이로써 모든 설정에 문자열 값을 사용할 수 있어 [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config") 같은 유틸리티를 문제없이 사용할 수 있습니다.

  참고: [#3375](https://www.sqlalchemy.org/trac/ticket/3375)

### sql

- **[sql] [feature]**

  [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 안에 있는 SELECT가 사용하는 CTE에 대한 공식 지원을 추가했습니다. 이 동작은 0.9.9 이전까지 우연히 동작했으나, 0.9.9에서 [#3248](https://www.sqlalchemy.org/trac/ticket/3248)의 일부로 이루어진 관련 없는 변경으로 인해 더 이상 동작하지 않게 되었습니다. 이는 INSERT 뒤, SELECT 앞에 WITH 절을 렌더링하는 것이라는 점에 유의하세요. INSERT, UPDATE, DELETE의 최상위 수준에서 렌더링되는 CTE의 전체 기능은 이후 릴리스를 목표로 하는 새 기능입니다.

  참고: [#3418](https://www.sqlalchemy.org/trac/ticket/3418)
- **[sql] [bug]**

  명명 규칙을 사용하는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 pickle에서 제대로 동작하지 않던 문제를 수정했습니다. 이 어트리뷰트가 누락되어, 언피클된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 추가 테이블의 기반으로 사용하면 불일치와 실패가 발생했습니다.

  참고: [#3362](https://www.sqlalchemy.org/trac/ticket/3362)

### postgresql

- **[postgresql] [bug]**

  psycopg2 방언에서 비 ASCII 값 및 `native_enum=False`와 함께 사용한 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입이 반환 결과를 제대로 디코딩하지 못하던 오래된 버그를 수정했습니다. 이는 PG [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 타입이 “네이티브가 아닌” 옵션이 없는 독립형 타입이던 시절에서 비롯된 것입니다.

  참고: [#3354](https://www.sqlalchemy.org/trac/ticket/3354)

### mysql

- **[mysql] [bug] [pymysql]**

  유니코드 매개변수로 “executemany” 작업을 사용할 때 PyMySQL의 유니코드 지원을 수정했습니다. 이제 SQLAlchemy는 문과 바인드 매개변수를 모두 유니코드 객체로 전달합니다. PyMySQL은 일반적으로 내부에서 문자열 보간을 사용하여 최종 문을 생성하며, executemany의 경우 최종 문에 대해서만 “encode” 단계를 수행하기 때문입니다.

  참고: [#3337](https://www.sqlalchemy.org/trac/ticket/3337)
- **[mysql] [bug] [py3k]**

  Py3K에서 `ord()` 함수를 올바르게 사용하지 않던 [`BIT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.BIT "sqlalchemy.dialects.mysql.BIT") 타입을 수정했습니다. David Marin님이 풀 리퀘스트를 제공했습니다.

  참고: [#3333](https://www.sqlalchemy.org/trac/ticket/3333)

### sqlite

- **[sqlite] [bug]**

  SQLite 방언에서, 이름에 점이나 공백처럼 알파벳이 아닌 문자가 포함된 UNIQUE 제약 조건을 리플렉션하면 이름이 함께 리플렉션되지 않던 버그를 수정했습니다.

  참고: [#3495](https://www.sqlalchemy.org/trac/ticket/3495)

### tests

- **[tests] [bug] [pypy]**

  ”pypy setup.py test”가 올바르게 동작하지 못하게 하던 임포트를 수정했습니다.

  참고: [#3406](https://www.sqlalchemy.org/trac/ticket/3406)

### misc

- **[bug] [ext]**

  확장 어트리뷰트 계측 시스템을 사용할 때, 정수처럼 유효하지 않으면서 약한 참조도 불가능한 입력으로 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper")를 호출하면 올바른 예외가 발생하지 않던 버그를 수정했습니다.

  참고: [#3408](https://www.sqlalchemy.org/trac/ticket/3408)
- **[bug] [ext]**

  `sqlalchemy.ext.declarative` 네임스페이스에서 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative") 심볼이 제거되던 0.9.9 이후의 회귀를 수정했습니다.

  참고: [#3324](https://www.sqlalchemy.org/trac/ticket/3324)

## 0.9.9

릴리스: March 10, 2015

### orm

- **[orm] [feature]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 처음 체크아웃될 때, 트랜잭션이 시작되기 전에 실행 옵션을 설정하는 데 사용할 수 있는 새 매개변수 [`Session.connection.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.connection.params.execution_options "sqlalchemy.orm.Session.connection")를 추가했습니다. 이는 트랜잭션이 시작되기 전에 연결에 격리 수준 같은 옵션을 설정하는 데 사용됩니다.

  더 보기

  [트랜잭션 격리 수준 / DBAPI AUTOCOMMIT 설정하기](../orm/session_transaction.md#session-transaction-isolation) - 세션에서 트랜잭션 격리를 설정하는 모범 사례를 자세히 설명하는 새 문서 절입니다.

  참고: [#3296](https://www.sqlalchemy.org/trac/ticket/3296)
- **[orm] [feature]**

  새 메서드 [`Session.invalidate()`](../orm/session_api.md#sqlalchemy.orm.Session.invalidate "sqlalchemy.orm.Session.invalidate")를 추가했습니다. [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")와 비슷하게 동작하지만, 모든 연결에 대해 [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate")도 호출하여 연결이 연결 풀로 반환되지 않도록 보장합니다. 이는 gevent 타임아웃을 다룰 때처럼 롤백을 위해서라도 연결을 더 사용하는 것이 안전하지 않은 상황에서 유용합니다.
- **[orm] [bug]**

  ORM 객체 비교에서, 소스가 별칭이 지정된 클래스이거나 별칭이 지정된 조인 또는 다형성 쿼리로 인해 쿼리가 표현식에 특수한 별칭을 적용해야 하는 경우, 다대일 `!= None` 비교가 실패하던 버그를 수정했습니다. 또한 별칭이 지정된 조인이나 다형성 쿼리로 인해 쿼리가 특수한 별칭을 적용해야 하는 경우, 다대일을 객체 상태와 비교하면 실패하던 버그도 수정했습니다.

  참고: [#3310](https://www.sqlalchemy.org/trac/ticket/3310)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 `after_rollback()` 핸들러가 핸들러 안에서 그 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 잘못 상태를 추가하고, 이 상태에 대해 경고하고 제거하는 작업([#2389](https://www.sqlalchemy.org/trac/ticket/2389)에서 마련됨)이 진행되려 할 때 내부 단언문이 실패하던 버그를 수정했습니다.

  참고: [#3309](https://www.sqlalchemy.org/trac/ticket/3309)
- **[orm] [bug]**

  알 수 없는 키워드 인수로 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 호출했을 때 발생하는 TypeError가, 잘못된 포매팅으로 인해 그 자체의 TypeError를 발생시키던 버그를 수정했습니다. Malthe Borch님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  지연 로딩 SQL 구성에서, “자기 자신을 가리키는 열” 방식의 자기 참조 조인에서 같은 “로컬” 열을 여러 번 참조하는 복잡한 primaryjoin이 모든 경우에 대체되지는 않던 버그를 수정했습니다. 여기에서 대체를 결정하는 로직을 더 개방적으로 다시 작업했습니다.

  참고: [#3300](https://www.sqlalchemy.org/trac/ticket/3300)
- **[orm] [bug]**

  ”와일드카드” 로더 옵션, 특히 명시적으로 언급되지 않은 모든 어트리뷰트를 다루기 위해 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션이 설정하는 옵션은, 이제 주어진 엔티티가 상속 매핑으로 매핑된 경우 그 상위 클래스를 고려하므로, 상위 클래스 안의 어트리뷰트 이름도 로드에서 제외됩니다. 또한 기본 키 열과 똑같이 다형성 판별자 열이 목록에 무조건 포함되므로, load_only()를 설정하더라도 하위 타입의 다형성 로딩이 계속 올바르게 동작합니다.

  참고: [#3287](https://www.sqlalchemy.org/trac/ticket/3287)
- **[orm] [bug] [pypy]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 결과를 가져오기 전 시작 시점에 예외가 발생하면, 특히 행 프로세서를 구성할 수 없는 경우, 커서가 결과가 대기 중인 채로 열려 있고 실제로 닫히지 않던 버그를 수정했습니다. 이는 보통 커서가 즉시 가비지 컬렉션되지 않는 PyPy 같은 인터프리터에서만 문제가 되며, 일부 상황에서는 트랜잭션/ 잠금이 바람직한 것보다 오래 열려 있게 될 수 있습니다.

  참고: [#3285](https://www.sqlalchemy.org/trac/ticket/3285)
- **[orm] [bug]**

  고정된 매핑된 클래스의 관계를, 임의로 늘어나는 수의 대상 매퍼를 참조하면서 여러 번 교체하는, 지원되지 않고 매우 권장되지 않는 사용 사례에서 발생하던 메모리 누수를 수정했습니다. 이전 관계가 교체되면 경고가 발생하지만, 매핑이 이미 쿼리에 사용되었다면 이전 관계가 일부 레지스트리에서 여전히 참조되었습니다.

  참고: [#3251](https://www.sqlalchemy.org/trac/ticket/3251)
- **[orm] [bug] [sqlite]**

  SQLite에 대해 쿼리할 때 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하여 여러 익명 열 엔티티를 선택하면, SQLite 방언이 사용하는 “조인 다시 작성” 기능의 부작용으로 “Could not locate column” 오류로 나타날 수 있던 표현식 변경 관련 버그를 수정했습니다.

  참고: [#3241](https://www.sqlalchemy.org/trac/ticket/3241)
- **[orm] [bug]**

  `of_type()`을 사용하여 단일 상속 서브클래스에 대해 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 [`Query.outerjoin()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.outerjoin "sqlalchemy.orm.Query.outerjoin")을 할 때, `from_joinpoint=True` 플래그가 설정되어 있으면 ON 절에 “단일 테이블 조건”이 렌더링되지 않던 버그를 수정했습니다.

  참고: [#3232](https://www.sqlalchemy.org/trac/ticket/3232)

### examples

- **[examples] [bug]**

  매핑된 열이 열 이름 및 열 그룹화와 일치하도록 다시 매핑되게 [이력 테이블을 사용한 버전 관리](../orm/examples.md#examples-versioned-history) 예제를 업데이트했습니다. 특히, 열 이름이 같은 조인 상속 시나리오에서 명시적으로 그룹화된 열을 이력 매핑에서도 같은 방식으로 매핑할 수 있게 하여, 이 패턴과 관련해 0.9 시리즈에서 추가된 경고를 피하고 어트리뷰트 키를 같은 방식으로 볼 수 있게 합니다.
- **[examples] [bug]**

  examples/generic_associations/discriminator_on_association.py 예제에서 AddressAssociation의 서브클래스가 “단일 테이블 상속”으로 매핑되지 않아, 매핑을 더 사용하려 할 때 문제가 발생하던 버그를 수정했습니다.

### engine

- **[engine] [feature]**

  트랜잭션 격리 수준을 볼 수 있는 새로운 사용자 영역 접근자 [`Connection.get_isolation_level()`](../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level"), [`Connection.default_isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.default_isolation_level "sqlalchemy.engine.Connection.default_isolation_level")을 추가했습니다.
- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 풀에서, [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 `isolation_level` 매개변수를 사용한 경우 [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드나 데이터베이스 연결 끊김으로 인한 무효화가 실패하던 버그를 수정했습니다. 격리 수준을 재설정하는 “파이널라이저”가 더 이상 열려 있지 않은 연결에 대해 호출되었습니다.

  참고: [#3302](https://www.sqlalchemy.org/trac/ticket/3302)
- **[engine] [bug]**

  [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 진행 중일 때 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")에 `isolation_level` 매개변수를 사용하면 경고가 발생합니다. psycopg2, MySQLdb 같은 DBAPI 및/또는 SQLAlchemy 방언이 트랜잭션을 암시적으로 롤백하거나 커밋할 수 있고, 다음 트랜잭션까지 설정을 변경하지 않을 수도 있으므로, 이는 결코 안전하지 않습니다.

  참고: [#3296](https://www.sqlalchemy.org/trac/ticket/3296)

### sql

- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 `__repr__()` 출력에 `native_enum` 플래그를 추가했습니다. 이는 주로 Alembic 자동 생성과 함께 사용할 때 중요합니다. Dimitris Theodorou님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")이기도 한 타입을 구현하는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용할 때, 이 타입을 사용하는 객체에 대해 어떤 종류의 SQL 비교 표현식이든 사용하면 Python의 “Cannot create a consistent method resolution order (MRO)” 오류로 실패하던 버그를 수정했습니다.

  참고: [#3278](https://www.sqlalchemy.org/trac/ticket/3278)
- **[sql] [bug]**

  INSERT에 포함된 SELECT의 열이 values 절을 통하든 “from select”를 통하든, 두 문의 열이 같은 이름을 공유할 때 RETURNING 절이 생성하는 결과 집합에 사용되는 열 타입을 오염시켜, 반환된 행을 가져올 때 오류나 잘못된 적응이 발생할 수 있던 문제를 수정했습니다.

  참고: [#3248](https://www.sqlalchemy.org/trac/ticket/3248)

### schema

- **[schema] [bug]**

  0.9의 외래 키 설정 시스템에서, 외래 키가 “link_to_name=True”를 사용하면서 나중에야 부모 열을 받게 되는 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 함께 쓰일 때(예: 리플렉션 + “useexisting” 시나리오), 대상 열의 키 값이 실제로 이름과 다르면 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 그 부모에 연결하는 로직이 실패할 수 있던 버그를 수정했습니다. 이는 리플렉션에서 열 리플렉션 이벤트를 사용해 리플렉션된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 .key를 변경하여 link_to_name이 의미를 갖게 되는 경우에 발생합니다. 또한 대상 열이 다른 키를 가지며 link_to_name을 사용해 참조된 경우에 대해, FK 전달을 통한 열 타입 지원도 비슷한 방식으로 바로잡았습니다.

  참고: [#1765](https://www.sqlalchemy.org/trac/ticket/1765), [#3298](https://www.sqlalchemy.org/trac/ticket/3298)

### postgresql

- **[postgresql] [feature]**

  `postgresql_concurrently`를 사용해 설정하는, PostgreSQL 인덱스의 `CONCURRENTLY` 키워드 지원을 추가했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [CONCURRENTLY를 사용하는 인덱스](../dialects/postgresql.md#postgresql-index-concurrently)
- **[postgresql] [bug]**

  psycopg2를 사용할 때 ARRAY 타입과 함께 쓰이는 PostgreSQL UUID 타입의 지원을 바로잡았습니다. psycopg2 방언은 이제 psycopg2.extras.register_uuid() 훅을 사용하므로 UUID 값은 항상 UUID() 객체로 DBAPI와 주고받게 됩니다. [`UUID.as_uuid`](../core/type_basics.md#sqlalchemy.types.UUID.params.as_uuid "sqlalchemy.types.UUID") 플래그는 여전히 존중되지만, psycopg2에서는 이 플래그가 비활성화된 경우 반환된 UUID 객체를 다시 문자열로 변환해야 합니다.

  참고: [#2940](https://www.sqlalchemy.org/trac/ticket/2940)
- **[postgresql] [bug]**

  psycopg2 2.5.4 이상을 사용할 때 `postgresql.JSONB` 데이터 타입에 대한 지원을 추가했습니다. 이 버전은 JSONB 데이터의 네이티브 변환 기능을 갖추고 있으므로 SQLAlchemy의 변환기를 비활성화해야 합니다. 추가로, 새로 추가된 psycopg2 확장 `extras.register_default_jsonb`를 사용하여 `json_deserializer` 인수를 통해 방언에 전달된 JSON 역직렬화기를 설정합니다. 또한 JSON 타입과 달리 JSONB 타입을 실제로는 왕복 테스트하지 않던 PostgreSQL 통합 테스트도 바로잡았습니다. Mateusz Susik님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  ”array_oid” 플래그를 지원하지 않는 2.4.3 미만의 오래된 psycopg2 버전에서 HSTORE 타입을 등록할 때의 이 플래그 사용과, 네이티브 json을 포함하지 않는 2.5 미만의 psycopg2 버전에서 사용자 정의 `json_deserializer`와 함께 네이티브 json 직렬화기 훅 “register_default_json”을 사용하는 것을 바로잡았습니다.
- **[postgresql] [bug]**

  PostgreSQL 방언이 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 안에서 테이블에 바인딩된 열에 직접 대응하지 않는 표현식을 렌더링하지 못하던 버그를 수정했습니다. 일반적으로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소가 인덱스 안의 표현식 중 하나일 때 발생했으며, 표현식 중 하나 이상이 그러한 표현식이면 표현식 목록을 잘못 해석할 수도 있었습니다.

  참고: [#3174](https://www.sqlalchemy.org/trac/ticket/3174)

### mysql

- **[mysql] [change]**

  `gaerdbms` 방언은 더 이상 필요하지 않으며 사용 중단 경고를 내보냅니다. Google은 이제 MySQLdb 방언을 직접 사용할 것을 권장합니다.

  참고: [#3275](https://www.sqlalchemy.org/trac/ticket/3275)
- **[mysql] [bug]**

  MySQLdb 방언의 ‘utf8_bin’ 콜레이션 검사 주변에 버전 검사를 추가했습니다. 이 검사는 5.0 미만의 MySQL 서버에서 실패하기 때문입니다.

  참고: [#3274](https://www.sqlalchemy.org/trac/ticket/3274)

### sqlite

- **[sqlite] [feature]**

  SQLite의 부분 인덱스(예: WHERE 절이 있는 인덱스) 지원을 추가했습니다. Kai Groner님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [부분 인덱스](../dialects/sqlite.md#sqlite-partial-index)
- **[sqlite] [feature]**

  SQLCipher 백엔드를 위한 새 SQLite 백엔드를 추가했습니다. 이 백엔드는 pysqlite 드라이버와 매우 비슷한 pysqlcipher Python 드라이버를 사용하여 암호화된 SQLite 데이터베이스를 제공합니다.

  더 보기

  [`pysqlcipher`](../dialects/sqlite.md#module-sqlalchemy.dialects.sqlite.pysqlcipher "sqlalchemy.dialects.sqlite.pysqlcipher")

### misc

- **[bug] [ext] [py3k]**

  association proxy 리스트 클래스가 Py3K에서 슬라이스를 올바르게 해석하지 못하던 버그를 수정했습니다. Gilles Dartiguelongue님이 풀 리퀘스트를 제공했습니다.

## 0.9.8

릴리스: October 13, 2014

### orm

- **[orm] [bug] [engine]**

  `named=True` 매개변수를 사용할 때 대체로 [#3199](https://www.sqlalchemy.org/trac/ticket/3199)와 같은 부류의 이벤트에 영향을 주던 버그를 수정했습니다. 일부 이벤트는 등록에 실패하고 다른 이벤트는 이벤트 인수를 올바르게 호출하지 못했는데, 일반적으로 이벤트가 다른 방식의 적응을 위해 “래핑”된 경우였습니다. “named” 메커니즘은 내부 래퍼 함수가 기대하는 인수 시그니처를 방해하지 않도록 재정리되었습니다.

  참고: [#3197](https://www.sqlalchemy.org/trac/ticket/3197)
- **[orm] [bug]**

  리스너 함수가 래핑되는 이벤트에서, 같은 인수로 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")을 중복 호출했을 때 이를 “중복 제거”하는 일반적인 로직이 실패하던 버그를 수정했습니다. 이 버그는 여러 부류의 이벤트, 특히 ORM 이벤트뿐 아니라 엔진 이벤트에도 영향을 주었습니다. registry.py 안의 단언문에 걸리곤 했습니다. 이 단언문은 이제 중복 제거 검사에 통합되었으며, 덤으로 전반적으로 더 간단한 중복 제거 검사 수단도 얻게 되었습니다.

  참고: [#3199](https://www.sqlalchemy.org/trac/ticket/3199)
- **[orm] [bug]**

  복잡한 자기 참조 primaryjoin에 함수가 포함되어 있고 동시에 remote_side가 지정된 경우 발생하던 경고를 수정했습니다. 이 경고는 “remote side”를 설정하라고 제안했습니다. 이제는 remote_side가 없는 경우에만 경고를 내보냅니다.

  참고: [#3194](https://www.sqlalchemy.org/trac/ticket/3194)

### orm declarative

- **[orm] [declarative] [bug]**

  `__abstract__`를 선언하는 서브클래스와 함께 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 사용할 때 발생하던 “‘NoneType’ object has no attribute ‘concrete’” 오류를 수정했습니다.

  참고: [#3185](https://www.sqlalchemy.org/trac/ticket/3185)

### engine

- **[engine] [bug]**

  [`create_engine.execution_options`](../core/engines.md#sqlalchemy.create_engine.params.execution_options "sqlalchemy.create_engine") 또는 [`Engine.update_execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.update_execution_options "sqlalchemy.engine.Engine.update_execution_options")를 통해 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 전달된 실행 옵션은 “첫 연결” 이벤트 안에서 방언을 초기화하는 데 사용되는 특수한 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에는 전달되지 않습니다. 방언은 보통 이 단계에서 자체 쿼리를 수행하며, 현재 사용 가능한 옵션 중 어느 것도 여기에 적용되어서는 안 됩니다. 특히 “autocommit” 옵션은 이 초기 연결 안에서 자동 커밋을 시도하게 했고, 이는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 비표준 상태 때문에 AttributeError로 실패했습니다.

  참고: [#3200](https://www.sqlalchemy.org/trac/ticket/3200)
- **[engine] [bug]**

  INSERT 또는 UPDATE에서 영향을 받는 열을 결정하는 데 사용되는 문자열 키는 이제 “컴파일된 캐시”의 캐시 키에 반영될 때 정렬됩니다. 이전에는 이 키들의 순서가 결정적이지 않아 같은 문이 동등한 키에 대해 여러 번 캐시될 수 있었으며, 메모리와 성능 양쪽에서 비용이 발생했습니다.

  참고: [#3165](https://www.sqlalchemy.org/trac/ticket/3165)

### sql

- **[sql] [bug]**

  sql 패키지 안의 상당수 SQL 요소가 누락된 `description` 어트리뷰트 때문에 `__repr__()`에 실패하고, 내부 AttributeError가 다시 `__repr__()`을 호출하면서 재귀 오버플로를 일으키던 버그를 수정했습니다.

  참고: [#3195](https://www.sqlalchemy.org/trac/ticket/3195)
- **[sql] [bug]**

  테이블/인덱스 리플렉션을 조정하여, 인덱스가 테이블에 존재하지 않는 열을 보고하면 경고를 내보내고 그 열을 건너뛰도록 했습니다. 이는 Oracle에서 관찰된 바와 같이 일부 특수한 시스템 열 상황에서 발생할 수 있습니다.

  참고: [#3180](https://www.sqlalchemy.org/trac/ticket/3180)
- **[sql] [bug]**

  문에서 한 CTE가 별칭이 지정된 다른 CTE를 참조할 때 `literal_binds` 컴파일러 인수가 항상 올바르게 전파되지는 않던 CTE의 버그를 수정했습니다.

  참고: [#3154](https://www.sqlalchemy.org/trac/ticket/3154)
- **[sql] [bug]**

  [#3067](https://www.sqlalchemy.org/trac/ticket/3067)이 이름이 잘못된 단위 테스트와 맞물려 일으킨 0.9.7 회귀를 수정했습니다. 이로 인해 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")과 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 이른바 “스키마” 타입을 더 이상 피클할 수 없었습니다.

  참고: [#3067](https://www.sqlalchemy.org/trac/ticket/3067), [#3144](https://www.sqlalchemy.org/trac/ticket/3144)

### postgresql

- **[postgresql] [feature] [pg8000]**

  pg8000 드라이버에서 “정상적인 다중 행 수(sane multi row count)” 지원을 추가했습니다. 이는 주로 ORM에서 버전 관리를 사용할 때 적용됩니다. 이 기능은 pg8000 1.9.14 이상이 사용 중인지에 따라 버전으로 감지됩니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  0.9.5에서 처음 패치된 이 문제를 다시 살펴본 것입니다. psycopg2의 `.closed` 접근자는 우리가 가정한 만큼 신뢰할 수 없는 것으로 보이므로, 연결 끊김(is-disconnect) 시나리오를 감지할 때 예외 메시지 “SSL SYSCALL error: Bad file descriptor”와 “SSL SYSCALL error: EOF detected”에 대한 명시적 검사를 추가했습니다. 첫 번째 검사로는 계속해서 psycopg2의 connection.closed를 참조합니다.

  참고: [#3021](https://www.sqlalchemy.org/trac/ticket/3021)
- **[postgresql] [bug]**

  PostgreSQL JSON 타입이 JSON으로 인코딩된 `'null'`이 아닌 SQL NULL 열 값을 저장하거나 달리 렌더링할 수 없던 버그를 수정했습니다. 이 경우를 지원하기 위한 변경 사항은 다음과 같습니다:

  - 이제 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 값을 지정할 수 있으며, 이 값은 항상 결과 문에서 NULL 값이 됩니다.
  - 새 매개변수 [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON")이 추가되었습니다. True이면 Python `None` 값을 JSON으로 인코딩된 `'null'`이 아니라 SQL NULL로 저장해야 함을 나타냅니다.

  psycopg2 이외의 DBAPI, 즉 pg8000에서 NULL을 None으로 가져오는 동작도 바로잡았습니다.

  참고: [#3159](https://www.sqlalchemy.org/trac/ticket/3159)
- **[postgresql] [bug]**

  DBAPI 오류를 위한 예외 래핑 시스템은 이제 psycopg2 TransactionRollbackError와 같은 비표준 DBAPI 예외를 수용할 수 있습니다. 이러한 예외는 이제 `sqlalchemy.exc`에서 사용 가능한 가장 가까운 서브클래스를 사용하여 발생하며, TransactionRollbackError의 경우 `sqlalchemy.exc.OperationalError`입니다.

  참고: [#3075](https://www.sqlalchemy.org/trac/ticket/3075)
- **[postgresql] [bug]**

  [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 객체를 일반 Python 리스트와 비교할 때 올바른 배열 생성자를 사용하지 못하던 버그를 수정했습니다. Andrew님이 풀 리퀘스트를 제공했습니다.

  참고: [#3141](https://www.sqlalchemy.org/trac/ticket/3141)
- **[postgresql] [bug]**

  함수, 예를 들어 `func` 구성 요소에 정식으로 지원되는 [`FunctionElement.alias()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.alias "sqlalchemy.sql.functions.FunctionElement.alias") 메서드를 추가했습니다. 이전에는 이 메서드의 동작이 정의되어 있지 않았습니다. 현재 동작은 0.9.4 이전의 동작을 모방한 것으로, 함수가 주어진 별칭 이름을 가진 단일 열 FROM 절로 바뀌며 열 자체에는 익명 이름이 지정됩니다.

  참고: [#3137](https://www.sqlalchemy.org/trac/ticket/3137)

### mysql

- **[mysql] [bug] [mysqlconnector]**

  Mysqlconnector는 2.0 버전부터, 아마도 python 3 병합의 부작용으로, “pyformat” 바인드 매개변수 형식을 사용할 때에도 퍼센트 기호(예: 모듈로 연산자 등으로 사용되는 것)를 이중으로 쓰는 것을 더 이상 기대하지 않습니다(이 변경은 Mysqlconnector에 문서화되어 있지 않습니다). 방언은 이제 모듈로 연산자를 `%%`로 렌더링할지 `%`로 렌더링할지 감지할 때 py2k인지, mysqlconnector가 2.0 버전 미만인지를 검사합니다.
- **[mysql] [bug] [mysqlconnector]**

  이제 MySQLconnector 2.0 버전 이상에는 유니코드 SQL이 전달됩니다. Py2k이면서 MySQL < 2.0인 경우에는 문자열이 인코딩됩니다.

### sqlite

- **[sqlite] [bug]**

  연결된(attached) 데이터베이스 파일을 사용하는 UNION에서 선택할 때, pysqlite 드라이버는 UNION에서 보통 보고하는 ‘tablename.colname’ 대신 ‘dbname.tablename.colname’으로 cursor.description의 열 이름을 보고합니다(둘 다 원래는 그냥 ‘colname’이어야 하지만 우리가 이를 우회하고 있습니다). 여기의 열 변환 로직이 두 번째 토큰이 아니라 가장 오른쪽 토큰을 가져오도록 조정되어 두 경우 모두에서 동작합니다. 우회 방법은 Tony Roberts님 제공.

  참고: [#3211](https://www.sqlalchemy.org/trac/ticket/3211)

### mssql

- **[mssql] [bug]**

  ”SQL Server”라는 단어를 “SQL Azure”로 바꾸는 Microsoft SQL Azure에서 동작하도록 pymssql 방언의 버전 문자열 감지를 수정했습니다.

  참고: [#3151](https://www.sqlalchemy.org/trac/ticket/3151)

### oracle

- **[oracle] [bug]**

  Oracle은 바인드 매개변수 이름의 숫자를 좋아하지 않는데, 숫자로 시작하는 바인드 매개변수 이름이 따옴표로 묶이지 않던 Oracle 방언의 오래된 버그를 수정했습니다.

  참고: [#2138](https://www.sqlalchemy.org/trac/ticket/2138)

### misc

- **[bug] [declarative]**

  일부 특이한 최종 사용자 구성에서 관찰된, 발생 가능성이 낮은 경쟁 상태를 수정했습니다. declarative에서 “중복 클래스 이름”을 검사하려는 시도가, 제거 중인 다른 클래스와 관련된 완전히 정리되지 않은 약한 참조를 만나는 경우였습니다. 이제 이 검사는 약한 참조를 더 호출하기 전에 그것이 여전히 객체를 참조하는지 확인합니다.

  참고: [#3208](https://www.sqlalchemy.org/trac/ticket/3208)
- **[bug] [ext]**

  reorder_on_append 플래그가 True로 설정된 경우 컬렉션 교체 이벤트 중에 항목의 순서가 흐트러지던 ordering list의 버그를 수정했습니다. 이 수정은 ordering list가 객체와 명시적으로 연관된 리스트에만 영향을 주도록 보장합니다.

  참고: [#3191](https://www.sqlalchemy.org/trac/ticket/3191)
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 `update()` 딕셔너리 메서드를 구현하지 않아 변경을 포착하지 못하던 버그를 수정했습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 사용자 정의 서브클래스가 “coerce” 작업에 나타나지 않고 대신 일반 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 반환되던 버그를 수정했습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.
- **[bug] [pool]**

  `echo_pool` 플래그가 아니라 `logging.setLevel()`을 사용해 로깅을 설정한 경우 “connection checked out” 디버그 로깅 메시지가 출력되지 않던 연결 풀 로깅의 버그를 수정했습니다. 이 로깅을 단언하는 테스트가 추가되었습니다. 이는 0.9.0에서 도입된 회귀입니다.

  참고: [#3168](https://www.sqlalchemy.org/trac/ticket/3168)

## 0.9.7

릴리스: July 22, 2014

### orm

- **[orm] [bug] [eagerloading]**

  0.9.4에 릴리스된 [#2976](https://www.sqlalchemy.org/trac/ticket/2976)으로 인한 회귀를 수정했습니다. 조인 즉시 로딩의 체인을 따라 이루어지는 “outer join” 전파가, 하위 경로만 “outer join” 전파를 받아야 하는데도 형제 조인 경로의 “inner join”까지 outer join으로 잘못 변환했습니다. 추가로, 두 형제 조인 경로 사이에서 “중첩” 조인 전파가 부적절하게 일어나던 관련 문제도 수정했습니다.

  참고: [#3131](https://www.sqlalchemy.org/trac/ticket/3131)
- **[orm] [bug]**

  [#2736](https://www.sqlalchemy.org/trac/ticket/2736)으로 인한 0.9.0의 회귀를 수정했습니다. [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드가 더 이상 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 “from 엔티티”를 올바르게 설정하지 않아, 이후의 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 또는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 호출이 문자열 이름으로 어트리뷰트를 검색할 때 적절한 “from” 엔티티를 확인하지 못했습니다.

  참고: [#2736](https://www.sqlalchemy.org/trac/ticket/2736), [#3083](https://www.sqlalchemy.org/trac/ticket/3083)
- **[orm] [bug]**

  query.update()/delete()의 “evaluator”는 다중 테이블 업데이트에서 동작하지 않으므로 synchronize_session=False 또는 synchronize_session=’fetch’로 설정해야 합니다. 이제 경고가 발생합니다. 1.0에서는 완전한 예외로 승격될 예정입니다.

  참고: [#3117](https://www.sqlalchemy.org/trac/ticket/3117)
- **[orm] [bug]**

  세이브포인트 블록 안에서 저장되거나 삭제되거나 기본 키가 변경된 항목이, 외부 트랜잭션이 롤백된 후 이전 상태(세션에 없음, 세션에 있음, 이전 PK)로 복원되는 과정에 참여하지 못하던 버그를 수정했습니다.

  참고: [#3108](https://www.sqlalchemy.org/trac/ticket/3108)
- **[orm] [bug]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")과 함께 쓰이는 서브쿼리 즉시 로딩의 버그를 수정했습니다. 서브쿼리 로딩에서 엔티티와 열을 대상으로 지정하는 동작이 이런 유형의 엔티티와 그 밖의 엔티티에 대해 더 정확해졌습니다.

  참고: [#3106](https://www.sqlalchemy.org/trac/ticket/3106)
- **[orm] [bug]**

  동적 어트리뷰트와 관련된 버그를 수정했습니다. 이 역시 0.9.5 버전의 [#3060](https://www.sqlalchemy.org/trac/ticket/3060)에서 비롯된 회귀였습니다. lazy=’dynamic’인 자기 참조 관계가 플러시 작업 안에서 TypeError를 발생시켰습니다.

  참고: [#3099](https://www.sqlalchemy.org/trac/ticket/3099)

### engine

- **[engine] [feature]**

  `ConnectionEvents.dbapi_error()`를 대체하는, 더 완전한 기능을 갖춘 포괄적인 새 이벤트 `ConnectionEvents.handle_error()`를 추가했습니다.

  참고: [#3076](https://www.sqlalchemy.org/trac/ticket/3076)

### sql

- **[sql] [bug]**

  타입을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 직접 연관시키면 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 (생성 이벤트 같은) 이벤트가 발생할 때 멈춤 현상이 생기던, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 및 다른 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 서브클래스의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3124](https://www.sqlalchemy.org/trac/ticket/3124)
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 variant와 함께 사용하면 비교 연산자를 사용할 때 MRO 오류로 실패하던, 사용자 정의 연산자와 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 결합한 시스템의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3102](https://www.sqlalchemy.org/trac/ticket/3102)
- **[sql] [bug]**

  명명 규칙 기능에서, `constraint_name`을 포함하는 체크 제약 조건 규칙을 사용하면 모든 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 및 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입에도 이름이 필요해지던 버그를 수정했습니다. 이 타입들은 암시적으로 제약 조건을 생성하기 때문인데, 최종 대상 백엔드가 PostgreSQL처럼 제약 조건 생성이 필요 없는 백엔드여도 마찬가지였습니다. 이 특정 제약 조건에 대한 명명 규칙의 메커니즘은 이름 결정이 제약 조건/테이블 생성 시점이 아니라 DDL 컴파일 시점에 이루어지도록 재구성되었습니다.

  참고: [#3067](https://www.sqlalchemy.org/trac/ticket/3067)
- **[sql] [bug]**

  CTE가 특정 방식으로 중첩될 때 위치 기반 바인드 매개변수가 잘못된 최종 순서로 표현될 수 있던 공통 테이블 표현식의 버그를 수정했습니다.

  참고: [#3090](https://www.sqlalchemy.org/trac/ticket/3090)
- **[sql] [bug]**

  다중 값 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소가 리터럴 SQL 표현식이 있는지 검사할 때, 주어진 첫 번째 값 항목 이후의 항목을 검사하지 못하던 버그를 수정했습니다.

  참고: [#3069](https://www.sqlalchemy.org/trac/ticket/3069)
- **[sql] [bug]**

  2.6.5 미만의 Python 버전에서 dialect_kwargs 순회에 “str()” 단계를 추가하여 “유니코드 키워드 인수 불가” 버그를 우회했습니다. 이 인수들은 일부 리플렉션 과정에서 키워드 인수로 전달되기 때문입니다.

  참고: [#3123](https://www.sqlalchemy.org/trac/ticket/3123)
- **[sql] [bug]**

  [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 이제 타입 클래스를 인수로 받아 내부적으로 인스턴스로 변환합니다. 이는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 같은 다른 구성 요소에서 오래전에 확립된 것과 같은 관례를 사용합니다.

  참고: [#3122](https://www.sqlalchemy.org/trac/ticket/3122)

### postgresql

- **[postgresql] [feature]**

  [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 연산자에 키워드 인수 `postgresql_regconfig`를 추가하여, 출력되는 `to_tsquery()` 함수에 “reg config” 인수를 지정할 수 있게 했습니다. Jonathan Vanasco님이 풀 리퀘스트를 제공했습니다.

  참고: [#3078](https://www.sqlalchemy.org/trac/ticket/3078)
- **[postgresql] [feature]**

  [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")를 통한 PostgreSQL JSONB 지원을 추가했습니다. Damian Dimmich님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug] [pg8000]**

  새로운 pg8000 격리 수준 기능 때문에 0.9.5에서 도입된, 엔진 수준의 격리 수준 매개변수가 연결 시 오류를 발생시키던 버그를 수정했습니다.

  참고: [#3134](https://www.sqlalchemy.org/trac/ticket/3134)

### mysql

- **[mysql] [bug]**

  MySQL 오류 2014 “commands out of sync”는 최신 MySQL-Python 버전에서 OperationalError가 아니라 ProgrammingError로 발생하는 것으로 보입니다. “연결 끊김 여부”를 테스트하는 모든 MySQL 오류 코드는 이제 어느 쪽이든 OperationalError와 ProgrammingError 안에서 모두 검사됩니다.

  This change is also **backported** to: 0.8.7

  참고: [#3101](https://www.sqlalchemy.org/trac/ticket/3101)

### sqlite

- **[sqlite] [bug]**

  IN 안에 있는 것처럼 스칼라 서브쿼리로 포함된 서브쿼리가, 조인 상속 시나리오처럼 바깥 쿼리에 있는 것과 같은 테이블이 서브쿼리 안에도 있으면 바깥 쿼리로부터 부적절한 치환을 받던 SQLite 조인 재작성 문제를 수정했습니다.

  참고: [#3130](https://www.sqlalchemy.org/trac/ticket/3130)

### mssql

- **[mssql] [feature]**

  SQL Server 2008에서 “다중 값 insert”를 활성화했습니다. Albert Cervin님이 풀 리퀘스트를 제공했습니다. 또한 “IDENTITY INSERT” 모드 검사를 확장하여 ID 키가 문의 VALUEs 절에 있는 경우도 포함하도록 했습니다.
- **[mssql] [bug]**

  유니코드 문을 지원하지 않는 pyodbc + unix + py2k 같은 드라이버에서 비 ASCII 테이블 식별자를 지원하기 위해, 명시적 INSERT를 IDENTITY 열에 넣을 때 작동하는 “SET IDENTITY_INSERT” 문에 문 인코딩을 추가했습니다.

  This change is also **backported** to: 0.8.7
- **[mssql] [bug]**

  SQL Server pyodbc 방언에서 `description_encoding` 방언 매개변수의 구현을 바로잡았습니다. 이 매개변수가 명시적으로 설정되지 않으면, 다른 인코딩의 이름을 포함하는 결과 집합의 경우 cursor.description이 올바르게 파싱되지 못했습니다. 앞으로는 이 매개변수가 필요하지 않을 것입니다.

  This change is also **backported** to: 0.8.7

  참고: [#3091](https://www.sqlalchemy.org/trac/ticket/3091)
- **[mssql] [bug]**

  [#3025](https://www.sqlalchemy.org/trac/ticket/3025)로 인해, “기본 스키마”를 결정하는 데 사용되는 쿼리가 SQL Server 2000에서 유효하지 않던 0.9.5의 회귀를 수정했습니다. SQL Server 2000에서는 방언의 “스키마 이름” 매개변수를 기본으로 사용하는 방식으로 되돌아갑니다. 이 매개변수는 설정할 수 있지만 기본값은 ‘dbo’입니다.

  참고: [#3025](https://www.sqlalchemy.org/trac/ticket/3025)

### oracle

- **[oracle] [bug] [tests]**

  oracle 방언 테스트 스위트의 한 테스트에서, 그렇지 않을 수도 있는데도 데이터베이스 URL에 ‘username’이 있다고 가정하던 버그를 수정했습니다.

  참고: [#3128](https://www.sqlalchemy.org/trac/ticket/3128)

### tests

- **[tests] [bug]**

  ”python setup.py test”가 distutils를 적절하게 호출하지 않아 테스트 스위트 끝에서 오류가 출력되던 버그를 수정했습니다.

### misc

- **[bug] [declarative]**

  declarative의 `__abstract__` 플래그가 실제로 `False` 값인 경우를 구별하지 못하던 버그를 수정했습니다. `__abstract__` 플래그는 검사되는 수준에서 실제로 True 값으로 평가되어야 합니다.

  참고: [#3097](https://www.sqlalchemy.org/trac/ticket/3097)

## 0.9.6

릴리스: June 23, 2014

### orm

- **[orm] [bug]**

  [#3060](https://www.sqlalchemy.org/trac/ticket/3060)에 대한 변경을 되돌렸습니다. 이는 1.0에서 [#3061](https://www.sqlalchemy.org/trac/ticket/3061)을 통해 더 포괄적으로 업데이트되는 작업 단위(unit of work) 수정입니다. [#3060](https://www.sqlalchemy.org/trac/ticket/3060)의 수정은 유감스럽게도 다대일 어트리뷰트의 즉시 로딩이 어트리뷰트 변경으로 해석되는 이벤트를 만들어 낼 수 있는 새로운 문제를 일으킵니다.

  참고: [#3060](https://www.sqlalchemy.org/trac/ticket/3060)

## 0.9.5

릴리스: June 23, 2014

### orm

- **[orm] [feature]**

  ”primaryjoin” 모델을 조금 더 확장하여, 어떤 종류의 SQL 함수나 표현식을 거쳐 엄밀히 단일 열에서 그 자신으로 향하는 조인 조건을 허용합니다. 이는 다소 실험적이지만, 첫 개념 증명은 “like”를 사용해 경로 문자열을 그 자신과 비교하는 “구체화된 경로(materialized path)” 조인 조건입니다. [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 연산자도 primaryjoin 조건에서 사용할 수 있는 유효한 연산자 목록에 추가되었습니다.

  참고: [#3029](https://www.sqlalchemy.org/trac/ticket/3029)
- **[orm] [feature]**

  세션에서 로드된 뒤 분리(detached)된 것처럼 동작하는 객체를 만드는 데 사용할 수 있는 새 유틸리티 함수 [`make_transient_to_detached()`](../orm/session_api.md#sqlalchemy.orm.make_transient_to_detached "sqlalchemy.orm.make_transient_to_detached")를 추가했습니다. 존재하지 않는 어트리뷰트는 만료된 것으로 표시되며, 이 객체를 Session에 추가하면 영속(persistent) 객체처럼 동작합니다.

  참고: [#3017](https://www.sqlalchemy.org/trac/ticket/3017)
- **[orm] [bug]**

  다형성 로딩과 함께 다형성 서브클래스 경계를 가로지르는 긴 즉시 로딩 체인이 체인에서 서브클래스 연결을 찾지 못하고, [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")에 프로퍼티 이름이 없다는 오류를 내던 서브쿼리 즉시 로딩의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3055](https://www.sqlalchemy.org/trac/ticket/3055)
- **[orm] [bug]**

  사용자 오류로 인해 매퍼 구성 중에 발생해야 할 AttributeError나 KeyError를 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 함수가 가리던 ORM 버그를 수정했습니다. attribute/keyerror의 포착이 구성 단계를 포함하지 않도록 더 구체적으로 바뀌었습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3047](https://www.sqlalchemy.org/trac/ticket/3047)
- **[orm] [bug]**

  상속 매퍼가 자신의 열 기반 어트리뷰트 중 하나를 부모의 어트리뷰트와 암시적으로 결합하는데, 그 열들이 보통 반드시 같은 값을 공유하지는 않는 경우에 대한 검사가 추가되었습니다. 이는 [#1892](https://www.sqlalchemy.org/trac/ticket/1892)를 통해 추가된 기존 검사의 확장입니다. 다만 이 새 검사는 기존 동작에 의존할 수 있는 애플리케이션을 고려하여 예외 대신 경고만 내보냅니다.

  더 보기

  [“Implicitly combining column X under attribute Y”에 관한 경고나 오류가 발생합니다](../faq/ormconfiguration.md#faq-combining-columns)

  참고: [#3042](https://www.sqlalchemy.org/trac/ticket/3042)
- **[orm] [bug]**

  기본 키 열이 항상 “지연 해제(undeferred)”할 열 목록에 추가되도록 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")의 동작을 수정했습니다. 그렇지 않으면 ORM이 행의 식별자를 로드할 수 없습니다. 매핑된 기본 키를 지연시킬 수는 있고 그러면 ORM이 실패하는 것으로 보이는데, 이 점은 변경되지 않았습니다. 그러나 load_only는 본질적으로 “X를 제외한 모두를 지연”한다는 의미이므로 PK 열이 이 지연에 포함되지 않는 것이 더욱 중요합니다.

  참고: [#3080](https://www.sqlalchemy.org/trac/ticket/3080)
- **[orm] [bug]**

  INSERT/DELETE가 UPDATE로 바뀔 수 있는 이른바 “행 전환(row switch)” 시나리오에서 발생하는 몇 가지 예외적인 경우를 수정했습니다. 이 상황에서는 None으로 설정된 다대일 관계나, 경우에 따라 None으로 설정된 스칼라 어트리뷰트가 순수한 값 변경으로 감지되지 않을 수 있으며, 따라서 UPDATE가 이전 행에 있던 값을 재설정하지 않습니다. 이는 이전에 설정되지 않은 어트리뷰트에 대해 None은 실제로 “변경”이 아니라고 암시적으로 가정하는 어트리뷰트 이력의 동작 방식에서 오는, 아직 해결되지 않은 부작용 때문입니다. [#3061](https://www.sqlalchemy.org/trac/ticket/3061)도 참고하세요.

  참고

  이 변경은 0.9.6에서 **되돌려졌습니다**. 완전한 수정은 SQLAlchemy 1.0 버전에 포함될 예정입니다.

  참고: [#3060](https://www.sqlalchemy.org/trac/ticket/3060)
- **[orm] [bug]**

  [#3060](https://www.sqlalchemy.org/trac/ticket/3060)과 관련하여, 삭제될 자기 참조 객체의 그래프인 경우 관련된 다대일 객체의 로딩이 약간 더 적극적으로 이루어지도록 작업 단위를 조정했습니다. 관련 객체를 로드하는 것은 passive_deletes가 설정되지 않은 경우 올바른 삭제 순서를 결정하는 데 도움이 됩니다.
- **[orm] [bug]**

  중복 때문에 익명화된 열 이름이 서브쿼리에서 올바르게 재작성되지 않던 SQLite 조인 재작성의 버그를 수정했습니다. 이는 어떤 종류든 서브쿼리 + 조인이 있는 SELECT 쿼리에 영향을 주었습니다.

  참고: [#3057](https://www.sqlalchemy.org/trac/ticket/3057)
- **[orm] [bug] [sql]**

  [#2804](https://www.sqlalchemy.org/trac/ticket/2804)에서 새로 강화된 불리언 강제 변환을 수정했습니다. “where”와 “having”에 대한 새 규칙이 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 “whereclause” 및 “having” 키워드 인수에는 적용되지 않았습니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")도 이 인수를 사용하므로 ORM에서도 동작하지 않았습니다.

  참고: [#3013](https://www.sqlalchemy.org/trac/ticket/3013)

### examples

- **[examples] [feature]**

  최신 관계 기능을 사용해 구체화된 경로를 보여 주는 새 예제를 추가했습니다. 예제는 Jack Zhou님 제공.

### engine

- **[engine] [bug]**

  엔진이 처음 연결하여 초기 검사를 수행할 때 DBAPI 예외가 발생하고, 그 예외가 연결 끊김 예외가 아닌데도 커서를 닫으려 할 때 커서가 오류를 발생시키는 경우 나타나던 버그를 수정했습니다. 이 경우 연결 풀을 통해 커서 닫기 예외를 로깅하려다 실패하면서 실제 예외가 묻혔습니다. 이 매우 특수한 시나리오에서는 부적절한 방식으로 풀의 로거에 접근하려 했기 때문입니다.

  참고: [#3063](https://www.sqlalchemy.org/trac/ticket/3063)
- **[engine] [bug]**

  connection.close() 같은 이미 임계 구역인 곳에서 연결 무효화가 일어날 수 있는, 일부 “이중 무효화” 상황이 감지되어 이를 수정했습니다. 궁극적으로 이러한 상황은 [#2907](https://www.sqlalchemy.org/trac/ticket/2907)의 변경으로 인한 것으로, “반환 시 재설정(reset on return)” 기능이 이를 처리하기 위해 Connection/Transaction을 호출하고 그곳에서 “연결 끊김 감지”가 포착될 수 있기 때문입니다. 그러나 이 문제가 0.9.3보다 0.9.4에서 더 잘 재현되는 것으로 보아, 더 최근의 [#2985](https://www.sqlalchemy.org/trac/ticket/2985) 변경으로 “연결 무효화” 작업이 훨씬 빨라지면서 이 문제가 나타날 가능성이 더 커졌을 수 있습니다.

  이제 무효화가 발생할 수 있는 모든 구간에, 무효화된 연결에서 허용되지 않는 추가 작업을 중단시키는 검사가 추가되었습니다. 여기에는 엔진 수준과 풀 수준의 두 가지 수정이 포함됩니다. 이 문제는 동시성이 높은 gevent 사례에서 관찰되었지만, 이론적으로는 연결 닫기 작업 안에서 연결 끊김이 발생하는 모든 종류의 시나리오에서 일어날 수 있습니다.

  참고: [#3043](https://www.sqlalchemy.org/trac/ticket/3043)

### sql

- **[sql] [feature]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 표현식을 대상으로 지정할 수 있도록 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")의 계약을 다소 완화했습니다. 인라인 선언이나 [`Table.append_constraint()`](../core/metadata.md#sqlalchemy.schema.Table.append_constraint "sqlalchemy.schema.Table.append_constraint")를 통해 인덱스를 테이블에 수동으로 추가하는 경우, 인덱스에 더 이상 테이블에 바인딩된 열이 있을 필요가 없습니다.

  참고: [#3028](https://www.sqlalchemy.org/trac/ticket/3028)
- **[sql] [feature]**

  새 플래그 [`between.symmetric`](../core/sqlelement.md#sqlalchemy.sql.expression.between.params.symmetric "sqlalchemy.sql.expression.between")을 추가했습니다. True로 설정하면 “BETWEEN SYMMETRIC”을 렌더링합니다. 또한 새 부정 연산자 “notbetween_op”를 추가하여, 이제 `~col.between(x, y)` 같은 표현식이 괄호로 묶인 NOT 문자열이 아니라 “col NOT BETWEEN x AND y”로 렌더링될 수 있습니다.

  참고: [#2990](https://www.sqlalchemy.org/trac/ticket/2990)
- **[sql] [bug]**

  UNION에서 선택하면 union이 익명(예: 레이블이 없는) 서브쿼리로 감싸지던 INSERT..FROM SELECT 구성 요소의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3044](https://www.sqlalchemy.org/trac/ticket/3044)
- **[sql] [bug]**

  빈 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")나 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 또는 다른 빈 표현식을 적용하면 [`Table.update()`](../core/metadata.md#sqlalchemy.schema.Table.update "sqlalchemy.schema.Table.update")와 [`Table.delete()`](../core/metadata.md#sqlalchemy.schema.Table.delete "sqlalchemy.schema.Table.delete")가 빈 WHERE 절을 생성하던 버그를 수정했습니다. 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 동작과 일관됩니다.

  This change is also **backported** to: 0.8.7

  참고: [#3045](https://www.sqlalchemy.org/trac/ticket/3045)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 해당 테이블의 명시적 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에서 참조되면 [`Column.nullable`](../core/metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column") 플래그가 암시적으로 `False`로 설정됩니다. 이 동작은 이제 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체의 [`Column.primary_key`](../core/metadata.md#sqlalchemy.schema.Column.params.primary_key "sqlalchemy.schema.Column") 플래그가 `True`로 설정된 경우의 동작과 일치하며, 이 둘은 정확히 동등한 경우로 의도된 것입니다.

  참고: [#3023](https://www.sqlalchemy.org/trac/ticket/3023)
- **[sql] [bug]**

  사용자 정의 [`Comparator`](../core/type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 구현 안에서 [`Operators.__and__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__and__ "sqlalchemy.sql.expression.Operators.__and__"), [`Operators.__or__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__or__ "sqlalchemy.sql.expression.Operators.__or__"), [`Operators.__invert__()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.__invert__ "sqlalchemy.sql.expression.Operators.__invert__") 연산자 오버로드 메서드를 재정의할 수 없던 버그를 수정했습니다.

  참고: [#3012](https://www.sqlalchemy.org/trac/ticket/3012)
- **[sql] [bug]**

  이전에 특수 인수가 전혀 포함되지 않았던 구성 요소에 인수를 추가하면 실패하던, 새 [`DialectKWArgs.argument_for()`](../core/foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드의 버그를 수정했습니다.

  참고: [#3024](https://www.sqlalchemy.org/trac/ticket/3024)
- **[sql] [bug]**

  [#1068](https://www.sqlalchemy.org/trac/ticket/1068)의 새로운 “ORDER BY <labelname>” 기능이 ORDER BY에 렌더링되는 레이블 이름에 따옴표 규칙을 적용하지 않던, 0.9에서 도입된 회귀를 수정했습니다.

  참고: [#1068](https://www.sqlalchemy.org/trac/ticket/1068), [#3020](https://www.sqlalchemy.org/trac/ticket/3020)
- **[sql] [bug]**

  0.9 초기에 제거되었던 `sqlalchemy.sql.expression` 임포트 네임스페이스의 [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 임포트를 복원했습니다.

### postgresql

- **[postgresql] [feature]**

  pg8000 DBAPI를 사용할 때 AUTOCOMMIT 격리 수준 지원을 추가했습니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature]**

  PostgreSQL [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입에 새 플래그 [`ARRAY.zero_indexes`](../core/type_basics.md#sqlalchemy.types.ARRAY.params.zero_indexes "sqlalchemy.types.ARRAY")를 추가했습니다. `True`로 설정하면 데이터베이스에 전달하기 전에 모든 배열 인덱스 값에 1을 더하여, Python 방식의 0 기반 인덱스와 PostgreSQL의 1 기반 인덱스 사이의 상호 운용성을 높입니다. Alexey Terentev님이 풀 리퀘스트를 제공했습니다.

  참고: [#2785](https://www.sqlalchemy.org/trac/ticket/2785)
- **[postgresql] [bug]**

  PG [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입에 `hashable=False` 플래그를 추가했습니다. 이는 열과 엔티티가 섞인 목록에서 ORM 매핑된 HSTORE 열을 요청할 때, ORM이 해당 열을 “해시”하려는 시도를 건너뛸 수 있게 하는 데 필요합니다. 패치는 Gunnlaugur Þór Briem님 제공.

  This change is also **backported** to: 0.8.7

  참고: [#3053](https://www.sqlalchemy.org/trac/ticket/3053)
- **[postgresql] [bug]**

  새 “연결 끊김” 메시지 “connection has been closed unexpectedly”를 추가했습니다. 이는 더 새로운 버전의 SSL과 관련된 것으로 보입니다. Antti Haapala님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.7
- **[postgresql] [bug]**

  이제 예외가 “연결 끊김” 오류인지 판단할 때 psycopg2의 `.closed` 접근자를 참조합니다. 이상적으로는 연결 끊김을 감지하기 위해 예외 메시지를 따로 검사할 필요가 없어져야 하지만, 기존 메시지들은 대체 수단으로 그대로 둡니다. 이는 “SSL EOF” 상황 같은 더 새로운 경우도 처리할 수 있을 것입니다. Dirk Mueller님이 풀 리퀘스트를 제공했습니다.

  참고: [#3021](https://www.sqlalchemy.org/trac/ticket/3021)
- **[postgresql] [enhancement]**

  PostgreSQL 방언에 새 타입 [`OID`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.OID "sqlalchemy.dialects.postgresql.OID")를 추가했습니다. “oid”는 일반적으로 최신 버전에서 노출되지 않는 PG 내부의 비공개 타입이지만, 대형 객체 지원처럼 이러한 타입이 노출될 수 있는 PG 사용 사례가 있으며, 사용자가 보고한 일부 스키마 리플렉션 사용 사례에서도 마찬가지입니다.

  참고: [#3002](https://www.sqlalchemy.org/trac/ticket/3002)

### mysql

- **[mysql] [bug]**

  인덱스의 `mysql_length` 매개변수에 추가된 열 이름이 인식되려면, 따옴표 처리된 이름에 대해 같은 따옴표가 있어야 하던 버그를 수정했습니다. 이 수정은 따옴표를 선택 사항으로 만들면서도, 우회 방법을 사용하는 사람들과의 하위 호환성을 위해 이전 동작도 제공합니다.

  This change is also **backported** to: 0.8.7

  참고: [#3085](https://www.sqlalchemy.org/trac/ticket/3085)
- **[mysql] [bug]**

  인덱스가 등호를 사용하는 KEY_BLOCK_SIZE를 포함하는 테이블의 리플렉션 지원을 추가했습니다. Sean McGivern님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.7

### mssql

- **[mssql] [bug]**

  현재 기본 스키마 이름을 결정하는 데 사용되는 쿼리를 `sys.database_principals` 뷰와 함께 `database_principal_id()` 함수를 사용하도록 개정하여, 진행 중인 로그인의 유형(예: SQL Server, Windows 등)과 관계없이 기본 스키마를 결정할 수 있게 했습니다.

  참고: [#3025](https://www.sqlalchemy.org/trac/ticket/3025)

### tests

- **[tests] [bug] [py3k]**

  테스트를 실행할 때 `imp` 모듈과 Python 3.3 이상에 관련된 일부 사용 중단 경고를 바로잡았습니다. Matt Chisholm님이 풀 리퀘스트를 제공했습니다.

  참고: [#2830](https://www.sqlalchemy.org/trac/ticket/2830)

### misc

- **[bug] [declarative]**

  `__mapper_args__` 딕셔너리는 접근될 때 declarative 믹스인 또는 추상 클래스에서 복사되므로, declarative 자체가 이 딕셔너리를 수정해도 다른 매핑의 딕셔너리와 충돌하지 않습니다. 이 딕셔너리는 `version_id_col` 및 `polymorphic_on` 인수와 관련하여 수정되며, 그 안의 열이 로컬 클래스/테이블에 공식적으로 매핑된 열로 교체됩니다.

  This change is also **backported** to: 0.8.7

  참고: [#3062](https://www.sqlalchemy.org/trac/ticket/3062)
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 `setdefault()` 딕셔너리 작업에 대한 변경 이벤트를 보고하지 않던 mutable 확장의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)
- **[bug] [ext]**

  [`MutableDict.setdefault()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict.setdefault "sqlalchemy.ext.mutable.MutableDict.setdefault")가 기존 값이나 새 값을 반환하지 않던 버그를 수정했습니다(이 버그는 어떤 0.8 버전에도 릴리스되지 않았습니다). Thomas Hervé님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.7

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)
- **[bug] [testsuite]**

  공개 테스트 스위트의 `StringTest.test_literal_backslashes`에서 지원이 덜 되는 `Text` 대신 `String(40)`을 사용하도록 변경했습니다. Jan님이 풀 리퀘스트를 제공했습니다.
- **[bug] [firebird]**

  바인드 매개변수를 사용해 “limit”을 “SELECT FIRST n ROWS”로 렌더링하는 것(두 가지를 모두 가진 것은 firebird뿐입니다)과, 역시 “limit”과 “위치 기반” 바인드 매개변수(예: qmark 스타일)를 사용하는 열 수준 서브쿼리가 결합되면, 서브쿼리 수준의 위치가 바깥 SELECT의 위치보다 먼저 잘못 할당되어 순서가 어긋난 매개변수가 반환되던 버그를 수정했습니다.

  참고: [#3038](https://www.sqlalchemy.org/trac/ticket/3038)

## 0.9.4

릴리스: March 28, 2014

### general

- **[general] [feature]**

  테스트 실행을 위한 pytest 지원이 추가되었습니다. 이 실행기는 현재 nose와 함께 지원되고 있으며, 앞으로는 nose보다 선호될 것으로 보입니다. SQLAlchemy가 사용하는 nose 플러그인 시스템은 pytest에서도 동작하도록 분리되었습니다. 현재로서는 nose 지원을 중단할 계획이 없으며, 테스트 스위트 자체가 가능한 한 테스트 플랫폼에 구애받지 않는 상태로 계속 유지되기를 바랍니다. pytest로 테스트를 실행하는 방법에 대한 최신 정보는 README.unittests.rst 파일을 참고하세요.

  테스트 플러그인 시스템도 `--db` 및/또는 `--dburi` 플래그를 여러 번 지정하여 한 번에 여러 데이터베이스 URL에 대해 테스트를 실행할 수 있도록 강화되었습니다. 이는 각 데이터베이스마다 전체 테스트 스위트를 실행하는 것이 아니라, 특정 백엔드에 한정된 테스트 케이스가 테스트 실행 시 해당 백엔드를 사용하도록 합니다. pytest를 테스트 실행기로 사용하면 시스템은 특정 테스트 스위트, 특히 “방언 스위트” 안의 테스트를 데이터베이스마다 한 번씩 여러 번 실행하기도 합니다. 강화된 시스템은 Alembic에서도 사용될 계획이며, Alembic이 자체에 포함되지 않은 서드 파티 백엔드를 포함한 여러 백엔드에 대해 한 번의 실행으로 마이그레이션 작업 테스트를 실행할 수 있게 할 것입니다. 서드 파티 방언과 확장도 SQLAlchemy의 테스트 스위트를 기반으로 표준화할 것을 권장합니다. SQLAlchemy의 테스트 플랫폼을 바탕으로 구축하는 방법에 대한 배경은 README.dialects.rst 파일을 참고하세요.
- **[general] [bug]**

  향후 setuptools에서 `setuptools.Feature` 확장이 제거될 가능성을 지원하도록 `setup.py` 파일을 조정했습니다. 이 키워드가 없더라도 distutils로 대체되지 않고 setuptools로 설치가 성공합니다. 이제 DISABLE_SQLALCHEMY_CEXT 환경 변수를 설정하여 C 확장 빌드를 비활성화할 수도 있습니다. 이 변수는 setuptools를 사용할 수 있는지 여부와 관계없이 동작합니다.

  This change is also **backported** to: 0.8.6

  참고: [#2986](https://www.sqlalchemy.org/trac/ticket/2986)
- **[general] [bug]**

  Python 3.4에서 발생하던 일부 테스트/기능 실패를 수정했습니다. 특히 “열 기본값” 콜러블을 래핑하는 데 사용되는 로직이 Python 내장 함수에 대해 제대로 동작하지 않았습니다.

  참고: [#2979](https://www.sqlalchemy.org/trac/ticket/2979)

### orm

- **[orm] [feature]**

  새 매개변수 `mapper.confirm_deleted_rows`를 추가했습니다. 기본값은 True이며, 일련의 DELETE 문이 커서의 행 수가 일치했어야 할 기본 키의 수와 일치하는지 확인해야 함을 나타냅니다. 이 동작은 자기 참조 ON DELETE CASCADE라는 드문 예외 상황을 지원하기 위해 대부분의 경우(version_id를 사용하는 경우 제외) 제거되어 있었습니다. 이를 수용하기 위해 메시지는 이제 예외가 아닌 경고일 뿐이며, 이 플래그를 사용해 이러한 성격의 자기 참조 연쇄 삭제를 예상하는 매핑임을 나타낼 수 있습니다. 원래 변경에 대한 배경은 [#2403](https://www.sqlalchemy.org/trac/ticket/2403)도 참고하세요.

  참고: [#3007](https://www.sqlalchemy.org/trac/ticket/3007)
- **[orm] [feature]**

  [`MapperEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 또는 [`MapperEvents.after_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.after_configured "sqlalchemy.orm.MapperEvents.after_configured") 이벤트가 특정 매퍼나 매핑된 클래스에 적용되면 경고가 발생합니다. 이 이벤트들은 일반 수준의 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 대상에 대해서만 호출되기 때문입니다.
- **[orm] [feature]**

  [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")과 [`listens_for()`](../core/event.md#sqlalchemy.event.listens_for "sqlalchemy.event.listens_for")에 새 키워드 인수 `once=True`를 추가했습니다. 이는 주어진 리스너가 한 번만 호출되도록 래핑하는 편의 기능입니다.
- **[orm] [feature]**

  [`relationship.innerjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.innerjoin "sqlalchemy.orm.relationship")에 문자열 `"nested"`를 지정하는 새 옵션을 추가했습니다. `True`가 아니라 `"nested"`로 설정하면, 조인을 “연쇄”할 때 외부 조인을 줄줄이 잇는 대신 기존 외부 조인의 오른쪽에 있는 내부 조인을 괄호로 묶습니다. ORM에 오른쪽 중첩 조인 기능을 도입했으므로 0.9 릴리스 당시 이것이 기본 동작이었어야 했을 수도 있지만, 추가적인 뜻밖의 상황을 피하기 위해 당분간은 기본값이 아닌 상태로 유지합니다.

  더 보기

  [조인 즉시 로딩에서 오른쪽 중첩 내부 조인 사용 가능](migration_09.md#feature-2976)

  참고: [#2976](https://www.sqlalchemy.org/trac/ticket/2976)
- **[orm] [bug]**

  객체의 기본 키를 변경한 다음 DELETE 대상으로 표시하면 DELETE할 올바른 행을 대상으로 지정하지 못하던 ORM 버그를 수정했습니다.

  This change is also **backported** to: 0.8.6

  참고: [#3006](https://www.sqlalchemy.org/trac/ticket/3006)
- **[orm] [bug]**

  [#2818](https://www.sqlalchemy.org/trac/ticket/2818)의 결과로, 다른 엔티티 없이 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 항목만 있는 쿼리에서 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists")가 동작하지 않던 0.8.3의 회귀를 수정했습니다.

  This change is also **backported** to: 0.8.6

  참고: [#2995](https://www.sqlalchemy.org/trac/ticket/2995)
- **[orm] [bug]**

  [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")처럼 selectable이 아닌 대상에 대해 query()를 만든 다음 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하려고 할 때, “왼쪽”이 `None`으로 결정되어 실패하면서 발생하던 오류 메시지를 개선했습니다. 이 조건은 이제 명시적으로 감지됩니다.

  This change is also **backported** to: 0.8.6
- **[orm] [bug]**

  `sqlalchemy.orm.interfaces.__all__`에서 오래된 이름을 제거하고 현재 이름으로 갱신하여, 이 모듈에서 `import *`가 다시 동작하도록 했습니다.

  This change is also **backported** to: 0.8.6

  참고: [#2975](https://www.sqlalchemy.org/trac/ticket/2975)
- **[orm] [bug]**

  일대다에 대해 실행되는 지연 로딩이 부적절하게 부모 테이블을 끌어들이고, primaryjoin이 `and_(parent.id == child.parent_id, parent.deleted == False)`처럼 부모 테이블에 대한 일종의 구별자를 포함할 때 부모 테이블의 내용에 따라 일관되지 않은 결과를 반환할 수 있던 매우 오래된 동작을 수정했습니다. 이 primaryjoin은 일대다에는 그다지 의미가 없지만 다대일 쪽에 적용될 때는 조금 더 흔하며, 일대다는 backref의 결과로 생깁니다. 이 경우 `child`에서 행을 로드하면 쿼리 안에 `parent.deleted == False`가 그대로 유지되어 부모 테이블이 FROM 절로 끌려 들어가고 카테시안 곱이 수행되었습니다. 새 동작은 이제 해당 매개변수를 적절하게 로컬 “parent.deleted”의 값으로 치환합니다. 다만 일반적으로 실제 애플리케이션이라면 어떤 경우든 o2m 쪽에 다른 primaryjoin을 사용하고 싶을 것입니다.

  참고: [#2948](https://www.sqlalchemy.org/trac/ticket/2948)
- **[orm] [bug]**

  테이블이 부모 테이블을 대상으로 하는 여러 개의 복합 외래 키를 가질 때 모호성을 해결하기 위해 [`relationship.foreign_keys`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.foreign_keys "sqlalchemy.orm.relationship") 인수가 제대로 해석되도록 “A에서 B로 조인하는 방법”에 대한 검사를 개선했습니다. 이전에는 실제로 foreign_keys 인수가 어느 것이 예상되는지를 정해야 하는데도 이 상황에서 여러 FK 경로가 있다는 예외가 발생했습니다.

  참고: [#2965](https://www.sqlalchemy.org/trac/ticket/2965)
- **[orm] [bug]**

  아직 제대로 문서화되지 않은 [`listen()`](../core/event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")의 `insert=True` 플래그가 매퍼/인스턴스 이벤트에서 동작하도록 지원을 추가했습니다.
- **[orm] [bug] [engine]**

  클래스 수준에서 수신하도록 설정된 이벤트(예: 개별 매핑된 클래스가 아니라 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 또는 [`ClassManager`](../orm/internals.md#sqlalchemy.orm.ClassManager "sqlalchemy.orm.ClassManager") 수준, 그리고 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 설정된 이벤트) 중 내부 인수 변환도 사용하는 이벤트(이 범주의 대부분이 해당합니다)를 제거할 수 없던 버그를 수정했습니다.

  참고: [#2973](https://www.sqlalchemy.org/trac/ticket/2973)
- **[orm] [bug]**

  [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 같은 옵션을 “와일드카드” 표현식(예: `"*"`)과 함께 사용할 때, 쿼리에 실제 엔티티가 전혀 없으면 단언 오류가 발생하던 0.8 이후의 회귀를 수정했습니다. 이 단언문은 다른 경우를 위한 것인데 의도치 않게 이 경우를 잡아내고 있었습니다.
- **[orm] [bug] [sqlite]**

  SQLite “조인 재작성”에 대한 추가 수정입니다. 0.9.3 릴리스 직전에 구현된 [#2967](https://www.sqlalchemy.org/trac/ticket/2967)의 수정이, UNION 안에 중첩 조인이 있는 경우에 영향을 주었습니다. “조인 재작성”은 가능성의 범위가 넓은 기능이며 몇 년 만에 처음 도입한 복잡한 “SQL 재작성” 기능이므로, 이 기능을 두고 많은 반복을 거치고 있는 셈입니다(0.2/0.3 시리즈의 즉시 로딩, 0.4/0.5의 다형성 로딩 때와 다르지 않습니다). 곧 완성될 것이니 기다려 주셔서 감사합니다 :).

  참고: [#2969](https://www.sqlalchemy.org/trac/ticket/2969)

### examples

- **[examples] [bug]**

  열 수준의 INSERT 기본값 때문에 NULL인 이력 값이 기록되지 않던 versioned_history 예제의 버그를 수정했습니다.

### engine

- **[engine] [feature]**

  방언 수준 이벤트를 위한 새로운 이벤트 메커니즘을 추가했습니다. 초기 구현은 임의의 방언이 DBAPI 커서에서 execute() 또는 executemany()를 호출하는 구체적인 메커니즘을 이벤트 핸들러가 재정의할 수 있게 합니다. 현시점에서 반공개이며 실험적인 이 새 이벤트들은 앞으로 나올 일부 트랜잭션 관련 확장을 지원하기 위한 것입니다.
- **[engine] [feature]**

  이제 하나 이상의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 생성된 후에도(예: orm [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 명시적 connect를 통해) 이벤트 리스너를 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 연결할 수 있으며, 리스너는 그 연결들의 이벤트를 받게 됩니다. 이전에는 성능 우려 때문에 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")으로의 이벤트 전달이 초기화 시점에만 이루어졌지만, 여러 조건 검사를 인라인화하여 추가 함수 호출 없이 이것이 가능하도록 했습니다.

  참고: [#2978](https://www.sqlalchemy.org/trac/ticket/2978)
- **[engine] [bug]**

  ”연결 끊김” 상태가 감지되었을 때 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 연결 풀을 재활용하는 메커니즘을 크게 개선했습니다. 풀을 폐기하고 연결을 명시적으로 닫는 대신, 풀을 유지하고 “세대” 타임스탬프를 현재 시각으로 갱신하여 기존의 모든 연결이 다음에 체크아웃될 때 재활용되도록 합니다. 이는 재활용 과정을 크게 단순화하고, 이전 풀에서 대기 중인 연결 시도를 “깨울” 필요를 없애며, 재활용 작업 중에 곧바로 폐기되는 “풀” 객체가 많이 생성될 수 있던 경쟁 상태를 제거합니다.

  참고: [#2985](https://www.sqlalchemy.org/trac/ticket/2985)
- **[engine] [bug]**

  [`ConnectionEvents.after_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute") 이벤트는 이제 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 “_cursor_execute()” 메서드에 대해서도 발생합니다. 이는 INSERT 문에 앞서 시퀀스를 실행하는 경우나 유니코드 반환, 문자 집합 등의 방언 시작 검사에 사용되는 “빠른” 실행기입니다. [`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트는 이미 여기에서 호출되고 있었습니다. 이 이벤트는 항상 단일 실행에 해당하므로 “executemany” 플래그는 이제 여기에서 항상 False로 설정됩니다. 이전에는 executemany INSERT 문을 대신하여 동작하는 경우 이 플래그가 True일 수 있었습니다.

### sql

- **[sql] [feature]**

  ”true” / “false” 또는 “1” / “0” 같은 불리언 값의 리터럴 렌더링 지원을 추가했습니다.
- **[sql] [feature]**

  제약 조건 이름에 이미 명명 규칙이 적용되었음을 표시하는 것이 목적인 새 기능 [`conv()`](../core/constraints.md#sqlalchemy.schema.conv "sqlalchemy.schema.conv")를 추가했습니다. 이 토큰은 Alembic 0.6.4부터 Alembic 마이그레이션에서, 이미 명명 규칙이 적용된 것으로 표시된 이름으로 마이그레이션 스크립트의 제약 조건을 렌더링하는 데 사용됩니다.
- **[sql] [feature]**

  구성 요소에 임시(ad-hoc) 키워드 인수를 추가하는 것에 의존하는 기존 방식을 돕기 위해, 스키마 수준 구성 요소를 위한 새로운 방언 수준 키워드 인수 시스템이 강화되었습니다.

  예를 들어 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 같은 구성 요소는 생성된 후에 [`Index.kwargs`](../core/constraints.md#sqlalchemy.schema.Index.kwargs "sqlalchemy.schema.Index.kwargs") 컬렉션 안에서 다시 임시 키워드 인수를 받아들입니다:

  ```python
  idx = Index("a", "b")
  idx.kwargs["mysql_someargument"] = True
  ```

  생성 시점에 사용자 정의 인수를 허용하는 사용 사례에 맞추기 위해, 이제 [`DialectKWArgs.argument_for()`](../core/foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for") 메서드로 다음과 같이 등록할 수 있습니다:

  ```python
  Index.argument_for("mysql", "someargument", False)

  idx = Index("a", "b", mysql_someargument=True)
  ```

  더 보기

  [`DialectKWArgs.argument_for()`](../core/foundation.md#sqlalchemy.sql.base.DialectKWArgs.argument_for "sqlalchemy.sql.base.DialectKWArgs.argument_for")

  참고: [#2866](https://www.sqlalchemy.org/trac/ticket/2866), [#2962](https://www.sqlalchemy.org/trac/ticket/2962)
- **[sql] [bug]**

  사실상 첫 번째 SQL 표현식의 “타입”이 비교되는 튜플 값에 “비교 타입”으로 적용되던 [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 구성 요소의 버그를 수정했습니다. 이로 인해 일부 경우 부적절한 “타입 강제 변환”이 발생했습니다. 예를 들어 String과 Binary 값이 섞인 튜플이, 왼쪽에서는 Binary가 아닌데도 대상 값을 부적절하게 Binary로 강제 변환했습니다. [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")은 이제 값 목록 안에 이질적인 타입이 있을 것으로 기대합니다.

  This change is also **backported** to: 0.8.6

  참고: [#2977](https://www.sqlalchemy.org/trac/ticket/2977)
- **[sql] [bug]**

  올바르게 리플렉션되지 못한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 유효하지 않은 상태인데도 부모 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 제거되지 않던 0.9 회귀를 수정했습니다. Roman Podoliaka님이 풀 리퀘스트를 제공했습니다.

  참고: [#2988](https://www.sqlalchemy.org/trac/ticket/2988)
- **[sql] [bug]**

  [`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData") 기능은 이제 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 있는 것뿐 아니라 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 직접 연관된 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 객체에도 적용됩니다.
- **[sql] [bug]**

  새 [`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData") 기능에서, “%(constraint_name)s” 토큰을 사용하는 체크 제약 조건의 이름이 불리언 또는 enum 타입이 생성한 제약 조건에 대해 이중으로 적용되고, 전반적으로 중복 이벤트 때문에 “%(constraint_name)s” 토큰이 계속 누적되던 버그를 수정했습니다.

  참고: [#2991](https://www.sqlalchemy.org/trac/ticket/2991)
- **[sql] [bug]**

  [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal") 등을 통해 이름 없는 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")를 받았을 때 .c 컬렉션에 이름을 적용하는 로직을 조정했습니다. 렌더링된 이름이 아니라 바인드 매개변수의 “key”가 .c. 안의 키로 사용됩니다. 이러한 바인드는 어차피 “익명” 이름을 가지므로, 달리 레이블이 지정되지 않은 경우 개별 바인드 매개변수가 selectable 안에서 자신만의 이름을 가질 수 있게 됩니다.

  참고: [#2974](https://www.sqlalchemy.org/trac/ticket/2974)
- **[sql] [bug]**

  중복된 열이 있을 때 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션의 동작 방식이 일부 변경되었습니다. 경고를 내보내고 같은 이름의 이전 열을 교체하는 동작은 어느 정도 그대로 남아 있으며, 특히 교체는 하위 호환성을 유지하기 위한 것입니다. 그러나 교체된 열은 이제 `._all_columns` 컬렉션을 통해 여전히 `c` 컬렉션과 연관된 상태로 남습니다. 이 컬렉션은 별칭과 union 같은 구성 요소에서 사용되며, `c`의 열 집합을 고유한 키 이름 집합이 아니라 실제 열 목록에 더 가깝게 다루기 위한 것입니다. 이는 이름이 같은 열을 가진 SELECT 문이 union 등에서 사용되는 상황에 도움이 됩니다. union이 열을 위치에 따라 맞출 수 있고, 여기에서 `FromClause.corresponding_column()`을 여전히 사용할 수 있을 가능성도 생깁니다(이제 selectable.c._all_columns에만 있고 달리 이름이 지정되지 않은 열도 반환할 수 있습니다). 이 목록이 최종적으로 어디에 자리 잡을지 아직 결정해야 하므로 새 컬렉션에는 밑줄이 붙어 있습니다. 이론적으로는 iter(selectable.c)의 결과가 되겠지만, 그러면 순회의 길이가 더 이상 keys()의 길이와 일치하지 않게 되므로 그 동작을 확인해 볼 필요가 있습니다.

  참고: [#2974](https://www.sqlalchemy.org/trac/ticket/2974)
- **[sql] [bug]**

  위치로 주어진 열의 순서가 보존되지 않던 새 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드의 문제를 수정했습니다. 이는 결과로 얻은 `TextAsFrom` 객체를 union에 적용하는 것처럼 위치에 의존하는 상황에 잠재적으로 영향을 줄 수 있었습니다.

### postgresql

- **[postgresql] [feature]**

  psycopg2 2.0.9부터 지원되는 것으로 보이므로 psycopg2 DBAPI에 대해 “정상적인 다중 행 수” 검사를 활성화했습니다.

  This change is also **backported** to: 0.8.6
- **[postgresql] [bug]**

  8.1, 8.2 시리즈에 한정된 PostgreSQL 버전에서, 늘 문제가 되는 int2vector 타입과 관련하여 인덱스 리플렉션이 다시 깨지던, 0.8.5 / 0.9.3 릴리스의 호환성 강화로 인한 회귀를 수정했습니다. int2vector는 8.1부터 배열 연산을 지원하지만, varchar로의 CAST는 8.3부터만 지원하는 것으로 보입니다.

  This change is also **backported** to: 0.8.6

  참고: [#3000](https://www.sqlalchemy.org/trac/ticket/3000)

### mysql

- **[mysql] [bug]**

  mysql-connector-python의 설정을 조정했습니다. Py2K에서 “유니코드 문 지원” 플래그가 이제 False이므로, SQLAlchemy는 데이터베이스에 보내기 전에 *SQL 문자열*을(참고: 매개변수는 *아닙니다*) 바이트로 인코딩합니다. 이렇게 하면 비 ASCII 테이블/열 이름을 사용하는 테스트와 cursor.executemany()에서 유니코드를 사용하는 TEXT 타입의 일부 테스트를 포함하여, mysql-connector의 모든 유니코드 관련 테스트가 통과하는 것으로 보입니다.

### oracle

- **[oracle] [feature]**

  cx_Oracle 방언에 새 엔진 옵션 `coerce_to_unicode=True`를 추가했습니다. 이는 [#2911](https://www.sqlalchemy.org/trac/ticket/2911)의 결과로 0.9.2에서 제거되었던, Python 2에서의 Python 유니코드 변환을 위한 cx_Oracle outputtypehandler 방식을 복원합니다. 일부 사용 사례에서는 성능 우려에도 불구하고 모든 문자열 값에 대해 유니코드 강제 변환이 무조건 이루어지는 것을 선호합니다. Christoph Zwerschke님이 풀 리퀘스트를 제공했습니다.

  참고: [#2911](https://www.sqlalchemy.org/trac/ticket/2911)
- **[oracle] [bug]**

  [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")의 서브클래스인 새 데이터 타입 [`DATE`](../dialects/oracle.md#sqlalchemy.dialects.oracle.DATE "sqlalchemy.dialects.oracle.DATE")를 추가했습니다. Oracle에는 “datetime” 타입 자체가 없고 대신 `DATE`만 있으므로, Oracle 방언에 있는 `DATE` 타입이 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime")의 인스턴스인 것이 적절합니다. 데이터 변환은 어차피 DBAPI가 처리하므로 타입의 동작 면에서는 바뀌는 것이 없지만, 개선된 서브클래스 구조는 데이터베이스 간 호환성을 위해 타입을 검사하는 사용 사례에 도움이 됩니다. 또한 이 맥락에서 기능하지 않는 대문자 `DATETIME`을 Oracle 방언에서 제거했습니다.

  참고: [#2987](https://www.sqlalchemy.org/trac/ticket/2987)

### tests

- **[tests] [bug]**

  Py3.2에서 테스트 통과를 막던 잘못된 `u''` 문자열 몇 개를 수정했습니다. 패치는 Arfrever Frehtes Taifersar Arahesis님 제공.

  참고: [#2980](https://www.sqlalchemy.org/trac/ticket/2980)

### misc

- **[bug] [ext]**

  어트리뷰트가 자기 자신으로 재할당된 경우 변경 이벤트가 전파되지 않던 mutable 확장과 [`flag_modified()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified")의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.6

  참고: [#2997](https://www.sqlalchemy.org/trac/ticket/2997)
- **[bug] [automap] [ext]**

  서브클래스를 슈퍼클래스로 다시 연결하는 외래 키에 대해, 조인 상속 관계에 있는 두 클래스 사이에 관계를 생성하지 말아야 하는 경우를 automap이 지원하도록 했습니다.

  참고: [#3004](https://www.sqlalchemy.org/trac/ticket/3004)
- **[bug] [pool]**

  ”정리” 과정 중에 반환될 현재 연결이 의도치 않게 제거될 수 있던 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")의 작은 문제를 수정했습니다. 패치는 jd23님 제공.
- **[bug] [ext] [py3k]**

  Py3k에서 빈 슬라이스 할당(예: `x[:] = [...]`)이 실패하던 association proxy의 버그를 수정했습니다.
- **[bug] [ext]**

  [#2810](https://www.sqlalchemy.org/trac/ticket/2810)으로 인한 association proxy의 회귀를 수정했습니다. 이 회귀로 인해 존재하지 않는 대상에서 스칼라 값을 가져올 때 사용자가 제공한 “getter”가 더 이상 `None` 값을 받지 못했습니다. 이 변경으로 도입된 None 검사는 이제 기본 getter로 옮겨졌으므로, 사용자가 제공한 getter도 다시 None 값을 받게 됩니다.

  참고: [#2810](https://www.sqlalchemy.org/trac/ticket/2810)

## 0.9.3

릴리스: February 19, 2014

### orm

- **[orm] [feature]**

  [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")의 시작 시점에 이벤트를 허용하는 새 [`MapperEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 이벤트와, `__declare_last__()`를 보완하는 declarative의 `__declare_first__()` 훅을 추가했습니다.
- **[orm] [bug]**

  기존 기준이 있는 쿼리에서 [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")을 호출하면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생하는데, 주어진 식별자가 식별자 맵에 이미 있을 때는 이 예외가 일관되게 발생하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2951](https://www.sqlalchemy.org/trac/ticket/2951)
- **[orm] [bug] [sqlite]**

  복잡한 중첩 조인 시나리오에서 exists가 column_property에 매핑된 경우처럼, exists() 구성 요소의 사용이 제대로 재작성되지 않던 SQLite “조인 재작성”의 버그를 수정했습니다. 또한 대상이 개별 별칭 열이 아니라 별칭 테이블인 경우 SELECT 문의 열 절에서 조인 재작성이 실패하던, 다소 관련된 문제도 수정했습니다.

  참고: [#2967](https://www.sqlalchemy.org/trac/ticket/2967)
- **[orm] [bug]**

  declarative base 같은 기반 클래스에 propagate=True 플래그로 적용된 ORM 인스턴스 또는 매퍼 이벤트가, 단언문 때문에 상속도 사용하는 기존 매핑 클래스에는 적용되지 못하던 0.9 회귀를 수정했습니다. 추가로, 이러한 이벤트가 처음 할당된 방식에 따라 이벤트를 제거할 때 발생할 수 있던 어트리뷰트 오류를 바로잡았습니다.

  참고: [#2949](https://www.sqlalchemy.org/trac/ticket/2949)
- **[orm] [bug]**

  `MyClass.attribute`를 호출할 때 매퍼 구성 단계가 이미 수행되어 있을 필요가 없도록 복합(composite) 어트리뷰트의 초기화 로직을 개선했습니다. 즉, 오류를 던지지 않고 그냥 동작합니다.

  참고: [#2935](https://www.sqlalchemy.org/trac/ticket/2935)
- **[orm] [bug]**

  0.9.2에서 처음 해결된 [ticket:2932]와 관련된 추가 문제입니다. 텍스트 안의 별칭 열과 일치하는 `<tablename>_<columnname>` 형식의 열 키를 사용해도 ORM 수준에서는 여전히 일치하지 않았으며, 이는 궁극적으로 코어의 열 일치 문제 때문입니다. `TextAsFrom` 구성 요소나 리터럴 열을 다룰 때 열의 `_label`이 고려되도록 규칙이 추가되었습니다.

  참고: [#2932](https://www.sqlalchemy.org/trac/ticket/2932)

### orm declarative

- **[orm] [declarative] [bug]**

  매퍼 구성 시점에 클래스 이름 레지스트리에서 문자열 클래스 이름을 사용할 수 없어, [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 declarative 관계 구성 안에서 완전히 사용할 수 없던 버그를 수정했습니다. 이 클래스는 이제 자신을 클래스 레지스트리에 명시적으로 추가하며, 추가로 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")와 [`ConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")는 모두 새 [`MapperEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_configured "sqlalchemy.orm.MapperEvents.before_configured") 이벤트를 사용하여 [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 설정 안에서 매퍼가 구성되기 *전에* 자신을 설정합니다.

  참고: [#2950](https://www.sqlalchemy.org/trac/ticket/2950)

### examples

- **[examples] [feature]**

  versioned rows 예제에 선택적 “changed” 열을 추가하고, 버전 관리되는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 명시적 [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수가 있는 경우에 대한 지원도 추가했습니다. jplaverdure님이 풀 리퀘스트를 제공했습니다.

### engine

- **[engine] [bug] [pool]**

  [#2880](https://www.sqlalchemy.org/trac/ticket/2880)으로 인한 치명적인 회귀를 수정했습니다. 풀에서 연결을 동시에 반환할 수 있는 새로운 기능 때문에 “first_connect” 이벤트도 더 이상 동기화되지 않게 되어, 동시성이 아주 적은 상황에서도 방언이 잘못 구성되었습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2880](https://www.sqlalchemy.org/trac/ticket/2880), [#2964](https://www.sqlalchemy.org/trac/ticket/2964)

### sql

- **[sql] [bug]**

  빈 리스트나 튜플로 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 호출하면 IndexError가 발생하던 버그를 수정했습니다. 이제 빈 딕셔너리의 경우와 마찬가지로 빈 insert 구성 요소를 생성합니다.

  This change is also **backported** to: 0.8.5

  참고: [#2944](https://www.sqlalchemy.org/trac/ticket/2944)
- **[sql] [bug]**

  [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입을 사용하는 열처럼 비교기에 `__getitem__()` 메서드가 포함된 열 표현식을 잘못 전달하면 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")이 무한 루프에 빠지던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2957](https://www.sqlalchemy.org/trac/ticket/2957)
- **[sql] [bug]**

  외래 키에서 참조되는 테이블에 스키마 이름이 포함된 경우 규칙이 실패하던, 새 “명명 규칙” 기능의 회귀를 수정했습니다. Thomas Farvour님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  바인드가 직접적인 값이 아니라 콜러블로 생성된 경우 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소의 이른바 “리터럴 렌더링”이 실패하던 버그를 수정했습니다. 이 때문에 ORM 표현식을 “literal_binds” 컴파일러 플래그로 렌더링할 수 없었습니다.

### postgresql

- **[postgresql] [feature]**

  [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입에 [`TypeEngine.python_type`](../core/type_api.md#sqlalchemy.types.TypeEngine.python_type "sqlalchemy.types.TypeEngine.python_type") 편의 접근자를 추가했습니다. Alexey Terentev님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  psycopg2 연결 끊김 감지에 추가 메시지 “could not send data to server”를 추가했습니다. 이는 기존의 “could not receive data from server”를 보완하며 사용자들이 관찰한 메시지입니다.

  This change is also **backported** to: 0.8.5

  참고: [#2936](https://www.sqlalchemy.org/trac/ticket/2936)
- **[postgresql] [bug]**

  > 매우 오래된(8.1 이전) PostgreSQL 버전과, 잠재적으로 Redshift 같은 다른 PG 엔진(Redshift가 버전을 < 8.1로 보고한다고 가정)에서의 PostgreSQL 리플렉션 동작에 대한 지원이 개선되었습니다. “인덱스”와 “기본 키”에 대한 쿼리는 이른바 “int2vector” 데이터 타입을 검사하는 데 의존하는데, 이 타입은 8.1 이전에는 배열로의 강제 변환을 거부하여 쿼리에 사용된 “ANY()” 연산자와 관련된 실패를 일으킵니다. 광범위한 구글 검색 끝에, PG 버전 < 8.1을 사용할 때 쓸 수 있는, 매우 임시방편적이지만 PG 코어 개발자가 권장하는 쿼리를 찾았으므로 이제 이러한 버전에서 인덱스 및 기본 키 제약 조건 리플렉션이 동작합니다.

  This change is also **backported** to: 0.8.5
- **[postgresql] [bug]**

  이름이 변경된 기본 키 제약 조건을 고려하도록 PostgreSQL “기본 키 가져오기” 리플렉션 쿼리가 업데이트되었던 매우 오래된 문제를 개정했습니다. 더 새로운 쿼리는 버전 7 같은 매우 오래된 PostgreSQL 버전에서 실패하므로, server_version_info < (8, 0)이 감지되는 경우에는 이전 쿼리가 복원됩니다.

  This change is also **backported** to: 0.8.5

  참고: [#2291](https://www.sqlalchemy.org/trac/ticket/2291)
- **[postgresql] [bug]**

  새로 추가된 “show standard_conforming_strings” 방언 시작 쿼리에 서버 버전 감지를 추가했습니다. 이 변수는 PG 8.2부터 추가되었으므로, 그보다 이른 버전 문자열을 보고하는 PG 버전에서는 쿼리를 건너뜁니다.

  참고: [#2946](https://www.sqlalchemy.org/trac/ticket/2946)

### mysql

- **[mysql] [feature]**

  소수 초 지원을 포함하는 새로운 MySQL 전용 [`DATETIME`](../dialects/mysql.md#sqlalchemy.dialects.mysql.DATETIME "sqlalchemy.dialects.mysql.DATETIME")을 추가했습니다. [`TIMESTAMP`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TIMESTAMP "sqlalchemy.dialects.mysql.TIMESTAMP")에도 소수 초 지원을 추가했습니다. DBAPI 지원은 제한적이지만, MySQL Connector/Python은 소수 초를 지원하는 것으로 알려져 있습니다. 패치는 Geert JM Vanderkelen님 제공.

  This change is also **backported** to: 0.8.5

  참고: [#2941](https://www.sqlalchemy.org/trac/ticket/2941)
- **[mysql] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 `mysql_partition_by='value'`와 `mysql_partitions='value'`로 지정하는 `PARTITION BY` 및 `PARTITIONS` MySQL 테이블 키워드 지원을 추가했습니다. Marcus McCurdy님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2966](https://www.sqlalchemy.org/trac/ticket/2966)
- **[mysql] [bug]**

  Py3K의 더 엄격한 값 비교 규칙 때문에 “연결 문자 집합” 검사가 실패하여, MySQLdb 기반 방언(예: pymysql)이 Py3K에서 동작하지 못하던 버그를 수정했습니다. 해당 호출은 그 시점에 서버 버전이 여전히 None이어서 어차피 데이터베이스 버전을 고려하지 않고 있었으므로, 메서드 전체가 connection.character_set_name()에 의존하도록 단순화되었습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2933](https://www.sqlalchemy.org/trac/ticket/2933)
- **[mysql] [bug] [cymysql]**

  `'33a-MariaDB'` 같은 버전 문자열을 제대로 파싱하지 못하던 cymysql 방언의 버그를 수정했습니다. Matt Schmidt님이 풀 리퀘스트를 제공했습니다.

  참고: [#2934](https://www.sqlalchemy.org/trac/ticket/2934)

### sqlite

- **[sqlite] [bug]**

  SQLite 방언은 이제 타입을 리플렉션할 때 지원되지 않는 인수를 건너뜁니다. 예를 들어 `INTEGER(5)` 같은 문자열을 만나면, 첫 시도에서 `TypeError`를 감지한 것을 바탕으로 “5”를 포함하지 않고 [`INTEGER`](../core/type_basics.md#sqlalchemy.types.INTEGER "sqlalchemy.types.INTEGER") 타입의 인스턴스를 생성합니다.
- **[sqlite] [bug]**

  <https://www.sqlite.org/datatype3.html> 에 명시된 “타입 친화성(type affinity)” 계약을 완전히 지원하도록 SQLite 타입 리플렉션에 지원이 추가되었습니다. 이 방식에서는 타입 이름에 있는 `INT`, `CHAR`, `BLOB`, `REAL` 같은 키워드가 타입을 다섯 가지 친화성 중 하나와 일반적으로 연관시킵니다. Erich Blume님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [타입 리플렉션](../dialects/sqlite.md#sqlite-type-reflection)

### misc

- **[bug] [ext]**

  클래스가 단일 상속 또는 잠재적으로 조인 상속 패턴으로 미리 배치된 경우 새 automap 확장의 [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase") 클래스가 실패하던 버그를 수정했습니다. 바로잡은 조인 상속 문제는 [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection")을 사용할 때에도 잠재적으로 적용될 수 있습니다.

## 0.9.2

릴리스: February 2, 2014

### orm

- **[orm] [feature]**

  새 매개변수 [`Operators.op.is_comparison`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 추가했습니다. 이 플래그를 사용하면 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")의 사용자 정의 연산자가 “비교” 연산자로 간주되어 사용자 정의 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건에 사용할 수 있습니다.

  더 보기

  [조인 조건에서 사용자 정의 연산자 사용하기](../orm/join_conditions.md#relationship-custom-operator)
- **[orm] [feature]**

  매우 복잡한 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 조인 조건을 만들 목적으로 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")의 대상으로 [`join()`](../core/selectable.md#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join") 구성 요소를 제공하는 것에 대한 지원이 개선되었습니다. 이 변경에는 쿼리 조인의 조정, SELECT 서브쿼리를 렌더링하지 않도록 하는 조인 즉시 로딩의 조정, “secondary” 대상이 SELECT에 제대로 포함되도록 하는 지연 로딩의 변경, 클래스를 대상으로 하는 join() 객체의 지정을 더 잘 지원하기 위한 declarative의 변경이 포함됩니다.

  새 사용 사례는 다소 실험적이지만, 새 문서 섹션이 추가되었습니다.

  더 보기

  [복합 “Secondary” 조인](../orm/join_conditions.md#composite-secondary-join)
- **[orm] [bug]**

  이터레이터 객체가 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 등에 전달될 때, 문자열 포매팅에서 오류가 렌더링되지 못하던 오류 메시지를 수정했습니다. Kyle Stark님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.5
- **[orm] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 기반 행 조회가 `TextAsFrom`이 생성하는 임시 [`ColumnClause`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause") 객체와 일치하지 않아 [`Query.from_statement()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.from_statement "sqlalchemy.orm.Query.from_statement")의 대상으로 사용할 수 없던, 새 `TextAsFrom` 구성 요소의 버그를 수정했습니다. 또한 [`Query.from_statement()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.from_statement "sqlalchemy.orm.Query.from_statement") 메커니즘이 `TextAsFrom`을 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소로 오인하지 않도록 수정했습니다. [`text.typemap`](../core/sqlelement.md#sqlalchemy.sql.expression.text.params.typemap "sqlalchemy.sql.expression.text") 인수를 수용하기 위해 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드가 호출되므로 이 버그 역시 0.9 회귀입니다.

  참고: [#2932](https://www.sqlalchemy.org/trac/ticket/2932)
- **[orm] [bug]**

  일대일 값이나 일부 유형의 다대일을 교체할 때처럼 어트리뷰트가 “이전” 값을 지연 로딩해야 하는 경우, 어트리뷰트 “set” 작업의 범위 안에서 자동 플러시를 비활성화하는 데 사용되는 새 지시자를 추가했습니다. 그렇지 않으면 이 시점의 플러시가 어트리뷰트가 None인 시점에 발생하여 NULL 위반을 일으킬 수 있습니다.

  참고: [#2921](https://www.sqlalchemy.org/trac/ticket/2921)
- **[orm] [bug]**

  사용자 정의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 서브클래스가 표현식에 사용된 경우, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 적용하는 자동 별칭 지정과 select나 조인에 별칭이 지정되는 다른 상황(예: 조인 테이블 상속)이 실패할 수 있던 0.9 회귀를 수정했습니다. 이 경우 서브클래스는 적응에 필요한 ORM 전용 “어노테이션”을 전달하지 못했습니다. “표현식 어노테이션” 시스템이 이 경우를 고려하도록 바로잡혔습니다.

  참고: [#2918](https://www.sqlalchemy.org/trac/ticket/2918)
- **[orm] [bug]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 함께 사용되는(따라서 조인 즉시 로딩의 회귀를 일으킨), 그리고 `flat=True` 플래그 및 조인 테이블 상속과 함께 쓰이는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")에서도 사용되는 새로운 평탄화 JOIN 구조와 관련된 버그를 수정했습니다. 기본적으로 대상 클래스에 이르는 서로 다른 경로를 사용하여 “parent JOIN sub” 엔티티에 걸쳐 여러 조인을 수행하면 올바른 ON 조건이 만들어지지 않았습니다. 별칭이 지정된 조인 상속 클래스의 경우 조인의 “왼쪽”을 알아내는 메커니즘을 조정/단순화하여 이 문제를 바로잡았습니다.

  참고: [#2908](https://www.sqlalchemy.org/trac/ticket/2908)

### examples

- **[examples] [bug]**

  관계에 바인딩된 어트리뷰트의 “이력” 검사가 관계가 로드되지 않은 경우 더 이상 SQL을 실행하지 않도록 “history_meta” 예제를 조정했습니다.

### engine

- **[engine] [feature] [pool]**

  새 풀 이벤트 [`PoolEvents.invalidate()`](../core/events.md#sqlalchemy.events.PoolEvents.invalidate "sqlalchemy.events.PoolEvents.invalidate")를 추가했습니다. DBAPI 연결이 “무효화됨”으로 표시되어 풀에서 폐기될 때 호출됩니다.

### sql

- **[sql] [feature]**

  리플렉션되는 모든 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해 방언 수준의 리플렉션 옵션을 지원하는 [`MetaData.reflect.dialect_kwargs`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect.params.dialect_kwargs "sqlalchemy.schema.MetaData.reflect")를 추가했습니다.
- **[sql] [feature]**

  [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 및 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체에 자동화된 명명 규칙을 적용할 수 있는 새 기능을 추가했습니다. 위키의 레시피를 기반으로 한 이 새 기능은 스키마 이벤트를 사용하여 다양한 스키마 객체가 서로 연관될 때 이름을 설정합니다. 이 이벤트들은 새 인수 [`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")을 통해 구성 시스템을 노출합니다. 이 시스템을 사용하면 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 단위로 제약 조건과 인덱스에 대한 단순한 명명 체계와 사용자 정의 명명 체계를 모두 만들 수 있습니다.

  더 보기

  [제약 조건 명명 규칙 구성하기](../core/constraints.md#constraint-naming-conventions)

  참고: [#2923](https://www.sqlalchemy.org/trac/ticket/2923)
- **[sql] [feature]**

  이제 테이블에서 `primary_key=True` 플래그로 열을 지정하는 것과 독립적으로 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체에 옵션을 지정할 수 있습니다. 이 결과를 얻으려면 열이 없는 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체를 사용하세요.

  이전에는 명시적 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")가 있으면 `primary_key=True`로 표시된 열이 무시되었습니다. 이제는 그렇지 않으므로, [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")는 열을 지정하는 데 두 방식 중 하나만 사용되었는지, 또는 둘 다 있는 경우 열 목록이 정확히 일치하는지 단언합니다. [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")의 열 집합과 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 안에서 `primary_key=True`로 표시된 열 집합이 일치하지 않으면 경고가 발생하며, 이전 릴리스에서처럼 열 목록은 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에서만 가져옵니다.

  더 보기

  [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")

  참고: [#2910](https://www.sqlalchemy.org/trac/ticket/2910)
- **[sql] [feature]**

  스키마 구성 요소와 특정 SQL 구성 요소가 방언별 키워드 인수를 받아들이는 시스템이 강화되었습니다. 이 시스템에는 `mysql_engine`과 `postgresql_where` 같은 매우 다양한 방언별 인수를 받아들이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소가 일반적으로 포함되고, [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소도 포함되며, [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")와 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")에도 키워드 인수 기능이 새로 추가되었습니다. 변경된 점은 참여하는 방언이 이제 이러한 구성 요소에 대해 허용되는 인수 목록을 지정할 수 있어, 특정 방언에 유효하지 않은 키워드가 지정되면 인수 오류를 발생시킬 수 있다는 것입니다. 키워드의 방언 부분을 인식할 수 없으면 경고만 내보냅니다. 시스템은 로컬이 아닌 방언을 찾기 위해 실제로 setuptools 엔트리포인트를 사용하지만, 해당 서드 파티 방언이 설치되지 않은 환경에서 특정 방언별 인수를 사용하는 사용 사례는 계속 지원됩니다. 또한 방언은 이 시스템에 명시적으로 참여해야 하므로, 이 시스템을 사용하지 않는 외부 방언은 영향을 받지 않습니다.

  참고: [#2866](https://www.sqlalchemy.org/trac/ticket/2866)
- **[sql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 스키마 대상이 부모 테이블의 스키마와 일치하지 않는 한 변경되지 않도록 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")의 동작이 조정되었습니다. 즉, “schema_a.user” 테이블에 “schema_b.order.id”에 대한 외래 키가 있으면, [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")에 “schema” 인수를 전달하든 하지 않든 “schema_b” 대상이 유지됩니다. 그러나 “schema_a.user” 테이블이 “schema_a.order.id”를 참조하면, 부모 테이블과 참조된 테이블 모두에서 “schema_a”가 갱신됩니다. 이는 동작 변경이므로 0.8에 백포트될 가능성은 낮습니다. 다만 이전 동작은 버그가 꽤 많은 것으로 간주되며 이에 의존하던 사람이 있었을 것 같지는 않습니다.

  추가로, 새 매개변수 [`Table.tometadata.referred_schema_fn`](../core/metadata.md#sqlalchemy.schema.Table.tometadata.params.referred_schema_fn "sqlalchemy.schema.Table.tometadata")이 추가되었습니다. 이는 tometadata 작업에서 만나는 모든 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에 대해 새로 참조할 스키마를 결정하는 데 사용되는 콜러블 함수를 가리킵니다. 이 콜러블을 사용하여 이전 동작으로 되돌리거나, 참조되는 스키마를 처리하는 방식을 제약 조건별로 사용자 정의할 수 있습니다.

  참고: [#2913](https://www.sqlalchemy.org/trac/ticket/2913)
- **[sql] [bug]**

  DefaultDialect나 DBAPI가 없는 다른 방언 같은 “테스트” 방언과 함께 사용하면 바이너리 타입이 일부 경우에 실패하던 버그를 수정했습니다.
- **[sql] [bug] [py3k]**

  바이너리 타입인 바인드 매개변수에 대해 “리터럴 바인드”가 동작하지 않던 버그를 수정했습니다. 비슷하지만 다른 문제가 0.8에서 수정되었습니다.
- **[sql] [bug]**

  ORM이 사용하는 “어노테이션” 시스템이 `func.coalesce()`와 `func.max()` 같은 `sqlalchemy.sql.functions`의 표준 함수가 사용하는 이름으로 새어 들어가던 회귀를 수정했습니다. 이 함수들을 ORM 어트리뷰트에 사용하여 어노테이션된 버전이 만들어지면, SQL에 렌더링되는 실제 함수 이름이 손상될 수 있었습니다.

  참고: [#2927](https://www.sqlalchemy.org/trac/ticket/2927)
- **[sql] [bug]**

  `RowProxy`의 새로운 정렬 지원이 “상대” 객체에 무조건 tuple()을 적용하려 했기 때문에, 튜플이 아닌 타입과 비교하면 `TypeError`가 발생하던 0.9 회귀를 수정했습니다. 이제 튜플의 비교 시스템과 동등한 비교 시스템을 보장하는 방식으로 `RowProxy`에 Python 비교 연산자 전체가 구현되었으며, “상대” 객체는 RowProxy의 인스턴스인 경우에만 강제 변환됩니다.

  참고: [#2848](https://www.sqlalchemy.org/trac/ticket/2848), [#2924](https://www.sqlalchemy.org/trac/ticket/2924)
- **[sql] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 함께 인라인으로 생성된, 열이 없는 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")는 건너뜁니다. Derek Harland님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug] [orm]**

  MySQL에서만 사용할 수 있는 다중 테이블 “UPDATE..FROM” 구성 요소가, 여러 테이블에 걸쳐 이름이 같은 여러 열의 SET 절을 올바르게 렌더링하도록 수정했습니다. 이에 따라 기본이 아닌 테이블에 한해 SET 절의 바인드 매개변수에 사용되는 이름도 “<tablename>_<colname>”으로 변경됩니다. 이 매개변수는 일반적으로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 사용하여 지정하므로 애플리케이션에는 영향이 없을 것입니다. 이 수정은 [`Table.update()`](../core/metadata.md#sqlalchemy.schema.Table.update "sqlalchemy.schema.Table.update")와 ORM의 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 모두에 적용됩니다.

  참고: [#2912](https://www.sqlalchemy.org/trac/ticket/2912)

### schema

- **[schema] [bug]**

  `sqlalchemy.schema.SchemaVisitor`를 `.schema` 모듈에 복원했습니다. Sean Dague님이 풀 리퀘스트를 제공했습니다.

### postgresql

- **[postgresql] [feature]**

  새 방언 수준 인수 `postgresql_ignore_search_path`를 추가했습니다. 이 인수는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성자와 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드 모두에서 받아들입니다. PostgreSQL에 대해 사용하면, 원격 스키마 이름을 지정한 외래 키 참조 테이블은 그 이름이 `search_path`에 있더라도 해당 스키마 이름을 유지합니다. 0.7.3 이후의 기본 동작은 `search_path`에 있는 스키마를 리플렉션된 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에 복사하지 않는 것이었습니다. 문서가 업데이트되어 `pg_get_constraintdef()` 함수의 동작과, 이 함수가 보고하는 스키마 한정을 존중할지 여부를 `postgresql_ignore_search_path` 기능이 본질적으로 어떻게 결정하는지 자세히 설명합니다.

  더 보기

  [원격 스키마 테이블 인트로스펙션과 PostgreSQL search_path](../dialects/postgresql.md#postgresql-schema-reflection)

  참고: [#2922](https://www.sqlalchemy.org/trac/ticket/2922)

### mysql

- **[mysql] [bug]**

  _get_server_version_info()와 _detect_charset()을 포함하여 cymysql 방언에 누락된 일부 메서드를 추가했습니다. Hajime Nakagami님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 0.8.5
- **[mysql] [bug] [sql]**

  더 구체적인 타입을 더 일반적인 타입으로 적응시키는, SQL 타입의 이른바 “하향 적응(down adaption)”에 대한 새 테스트 커버리지를 추가했습니다. 이 사용 사례는 `sqlacodegen` 같은 일부 서드 파티 도구에 필요합니다. 이 테스트 스위트에서 바로잡아야 했던 구체적인 사례는 [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM")이 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")으로 하향 변환되는 경우와 SQLite 날짜 타입이 일반 날짜 타입으로 변환되는 경우였습니다. 0.9에서 제거된, 기반 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스의 “모두 받는” `**kwargs` 컬렉션이 없어진 것을 상쇄하기 위해 여기에서 `adapt()` 메서드가 더 구체적이어야 했습니다.

  참고: [#2917](https://www.sqlalchemy.org/trac/ticket/2917)
- **[mysql] [bug]**

  MySQL CAST 컴파일은 이제 “charset”과 “collation” 같은 문자열 타입의 측면을 고려합니다. MySQL은 모든 문자 기반 CAST 호출이 CHAR 타입을 사용하기를 원하지만, 이제 CAST 시점에 실제 CHAR 객체를 생성하고 원래 타입이 가진 모든 매개변수를 복사하므로, `cast(x, mysql.TEXT(charset='utf8'))` 같은 표현식은 `CAST(t.col AS CHAR CHARACTER SET utf8)`로 렌더링됩니다.
- **[mysql] [bug]**

  MySQL 방언과 전체 기본 방언 시스템에 새로운 “유니코드 반환” 감지를 추가하여, 어떤 방언이든 첫 연결 시의 “이 DBAPI가 유니코드를 직접 반환하는가?” 감지에 추가 “테스트”를 더할 수 있게 했습니다. 이 경우에는 MySQLdb 1.2.3 버전에서 관찰된 일부 버그성 유니코드 동작을 테스트하기 위해, (이 콜레이션을 사용할 수 있는지 확인한 후) 명시적 “utf8_bin” 콜레이션 타입과 함께 “utf8” 인코딩에 특화된 검사를 추가합니다. MySQLdb는 1.2.4에서 이 문제를 해결했지만, 이 검사는 회귀를 방지할 것입니다. 이 변경으로 이전과 달리 “유니코드” 검사가 엔진 로그에 기록될 수도 있습니다.

  참고: [#2906](https://www.sqlalchemy.org/trac/ticket/2906)
- **[mysql] [bug] [engine] [pool]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 이제 새 [`RootTransaction`](../core/connections.md#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction") 또는 [`TwoPhaseTransaction`](../core/connections.md#sqlalchemy.engine.TwoPhaseTransaction "sqlalchemy.engine.TwoPhaseTransaction")을 해당 트랜잭션이 지속되는 동안 자신의 직속 [`_ConnectionFairy`](../core/pooling.md#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy")에 “재설정 핸들러”로 연관시킵니다. 이 핸들러는 트랜잭션이 달리 완료되지 않은 경우 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 “반환 시 재설정” 동작을 위해 commit() 또는 rollback()을 호출하는 작업을 맡습니다. 이로써 명시적 롤백이나 커밋 없이 연결이 닫힐 때 MySQL 2단계 트랜잭션처럼 까다로운 트랜잭션이 제대로 종료되도록 문제가 해결됩니다(예: 이 경우 더 이상 “XAER_RMFAIL”이 발생하지 않습니다. 이 예외는 풀 재설정 안에서 전파되지 않으므로 로깅에만 나타난다는 점에 유의하세요). 이 문제는 예를 들어 `twophase`가 설정된 orm [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용한 뒤 명시적 롤백이나 커밋 없이 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출할 때 발생했습니다. 이 변경으로 자동 커밋이 아닌 모드에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 사용하면 해당 세션이 어떻게 폐기되었는지와 관계없이 이제 로그에 명시적인 “ROLLBACK”이 표시됩니다. 이 문제를 찾아내 주신 Jeff Dairiki님과 Laurence Rowe님께 감사드립니다.

  참고: [#2907](https://www.sqlalchemy.org/trac/ticket/2907)

### sqlite

- **[sqlite] [bug]**

  SQLite 컴파일러가 “리터럴 바인드” 같은 컴파일러 인수를 CAST 표현식으로 전파하지 못하던 버그를 수정했습니다.

### mssql

- **[mssql] [feature]**

  [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 및 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 구성 요소에 `mssql_clustered` 옵션을 추가했습니다. SQL Server에서 이 옵션은 DDL의 제약 조건 구성 요소에 `CLUSTERED` 키워드를 추가합니다. Derek Harland님이 풀 리퀘스트를 제공했습니다.

### oracle

- **[oracle] [bug]**

  Python 2.xx에서 문자열 값을 유니코드로 강제 변환하기 위해 cx_Oracle “outputtypehandler”를 사용하는 것은 비용이 지나치게 크다는 점이 관찰되었습니다. cx_Oracle은 C로 작성되었지만, Python `unicode` 원시 타입을 cursor.var()에 전달하고 출력 핸들러와 연관시키면 라이브러리는 모든 변환을 Python 함수 호출로 계산하며 그에 따르는 모든 오버헤드가 기록됩니다. Python 3에서 실행할 때도 모든 문자열이 무조건 유니코드로 강제 변환되는데 이 오버헤드가 발생하지 *않는데도 불구하고* 그렇습니다. 즉, cx_Oracle은 Py2K에서 성능이 좋은 기법을 사용하지 못하고 있습니다. SQLAlchemy는 이런 방식의 타입 핸들러를 열별로 쉽게 선택할 수 없으므로 핸들러가 무조건 구성되었고, 따라서 모든 문자열 접근에 오버헤드가 추가되었습니다.

  그래서 이 로직은 SQLAlchemy 자체의 유니코드 변환 시스템으로 대체되었으며, 이제 Py2K에서 유니코드로 요청된 열에 대해서만 적용됩니다. C 확장을 사용하면 SQLAlchemy의 시스템이 cx_Oracle의 것보다 2~3배 빠른 것으로 보입니다. 추가로, “조건부” 변환기가 필요할 때(이제 Oracle 백엔드에 필요합니다) “이미 유니코드인지”에 대한 검사가 이제 C에서 수행되어 더 이상 상당한 오버헤드를 일으키지 않도록 SQLAlchemy의 유니코드 변환이 강화되었습니다.

  이 변경은 cx_Oracle 백엔드에 두 가지 영향을 줍니다. 하나는 Py2K에서 Unicode 타입이나 convert_unicode=True로 구체적으로 요청하지 않은 문자열 값이 이제 `unicode`가 아니라 `str`로 반환된다는 것입니다. 이 동작은 MySQL 같은 백엔드와 비슷합니다. 또한 cx_Oracle 백엔드에서 유니코드 값을 요청할 때 C 확장을 사용하지 *않으면*, 이제 열마다 isinstance() 검사의 추가 오버헤드가 있습니다. 이 절충은 우회할 수 있고, 아마도 Oracle 결과 열의 대다수일 유니코드가 아닌 문자열에 더 이상 성능 부담을 주지 않기 때문에 이루어졌습니다.

  참고: [#2911](https://www.sqlalchemy.org/trac/ticket/2911)

### misc

- **[bug] [pool]**

  다른 모든 풀 이벤트와의 일관성을 유지하기 위해 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트의 인수 이름이 `dbapi_connection`과 `connection_record`로 변경되었습니다. 비교적 새롭고 거의 사용되지 않는 이 이벤트의 기존 리스너는 어차피 위치 방식으로 인수를 받고 있을 것으로 예상됩니다.
- **[bug] [cextensions] [py3k]**

  Py3K의 C 확장이 최상위 모듈 함수를 지정하는 데 잘못된 API를 사용하여 Python 3.4b2에서 동작하지 않던 문제를 수정했습니다. Py3.4b2는 PyMODINIT_FUNC가 `PyObject *` 대신 “void”를 반환하도록 변경하므로, 이제 `PyObject *`를 직접 사용하는 대신 “PyMODINIT_FUNC”를 사용하도록 합니다. cgohlke님이 풀 리퀘스트를 제공했습니다.

## 0.9.1

릴리스: January 5, 2014

### orm

- **[orm] [bug] [events]**

  이벤트 시스템과 함께 `functools.partial()`을 사용하면, 특정 이벤트의 레거시 호출 시그니처를 감지하기 위해 그것에 inspect.getargspec()을 사용하기 때문에 재귀 오버플로가 발생하던 회귀를 수정했습니다. partial 객체로는 이를 수행할 방법이 없는 것으로 보입니다. 대신 레거시 검사를 건너뛰고 최신 방식을 가정하며, 검사 자체는 이제 SessionEvents.after_bulk_update와 SessionEvents.after_bulk_delete 이벤트에 대해서만 이루어집니다. 이 두 이벤트는 “partial” 이벤트 리스너에 할당되는 경우 새 시그니처 방식이 필요합니다.

  참고: [#2905](https://www.sqlalchemy.org/trac/ticket/2905)
- **[orm] [bug]**

  `.info` 인수를 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 생성 호출에만 전달하고 객체 자체에는 전달하지 않으면 새 [`Session.info`](../orm/session_api.md#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info") 어트리뷰트의 사용이 실패하던 버그를 수정했습니다. Robin Schoonover님 제공.
- **[orm] [bug]**

  이름을 기반으로 backref를 설정할 때 주어진 이름을 올바른 문자열 클래스에 대해 검사하지 않아 “too many values to unpack” 오류가 발생하던 회귀를 수정했습니다. 이는 Py3k 변환과 관련이 있었습니다.

  참고: [#2901](https://www.sqlalchemy.org/trac/ticket/2901)
- **[orm] [bug]**

  ”C”가 조인 상속 클래스일 때 query(B).join(B.cs)를 사용하면 여전히 암시적 별칭을 생성하는데, 이 암시적 별칭이 같은 기반 클래스의 서로 다른 조인 상속 서브클래스를 따라 이어지는 더 긴 조인 체인이 아니라 바로 왼쪽만 고려하여 생성되던 회귀를 수정했습니다. 이 경우에 여전히 암시적으로 별칭을 지정하는 한, 더 다양한 경우에 오른쪽에 별칭을 지정하도록 동작을 약간 되돌렸습니다.

  참고: [#2903](https://www.sqlalchemy.org/trac/ticket/2903)

### orm declarative

- **[orm] [declarative] [bug]**

  [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection")을 사용해 리플렉션을 기다리는 클래스를 정의할 때, 클래스를 리플렉션하고 매핑하는 [`DeferredReflection.prepare()`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection.prepare "sqlalchemy.ext.declarative.DeferredReflection.prepare") 메서드가 호출되기 전에 그 클래스 중 일부가 폐기되면 declarative 내부에 클래스에 대한 강한 참조가 계속 유지되던, 발생 가능성이 극히 낮은 메모리 문제를 수정했습니다. “매핑할 클래스”의 이 내부 컬렉션은 이제 클래스 자체에 대한 약한 참조를 사용합니다.
- **[orm] [declarative] [bug]**

  준 회귀라 할 수 있는 문제입니다. 0.8에서는 declarative의 클래스 수준 어트리뷰트가 슈퍼클래스나 클래스 자체의 [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")를 직접 참조하도록 설정할 수 있었고, 이는 대체로 synonym처럼 동작했던 것으로 보입니다. 0.9에서는 [#2789](https://www.sqlalchemy.org/trac/ticket/2789)의 더 완화된 backref 로직을 따라갈 만큼 충분한 내부 관리 정보를 설정하지 못합니다. 이 사용 사례는 직접 고려된 적이 없었지만, 이제 서브클래스를 설정할 때뿐 아니라 “setattr()” 수준에서도 declarative가 이를 감지하며, 미러링되거나 이름이 변경된 어트리뷰트는 이제 대신 [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")으로 설정됩니다.

  참고: [#2900](https://www.sqlalchemy.org/trac/ticket/2900)

### orm extensions

- **[orm] [extensions] [feature]**

  새로운 **실험적** 확장 [`sqlalchemy.ext.automap`](../orm/extensions/automap.md#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap")이 추가되었습니다. 이 확장은 Declarative와 [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스의 기능을 확장하여, 테이블 메타데이터를 기반으로 매핑된 클래스 *및 관계*를 자동으로 생성하는 기반 클래스를 만들어 냅니다.

  더 보기

  [Automap 확장](migration_09.md#feature-automap)

  [Automap](../orm/extensions/automap.md#automap-toplevel)

### sql

- **[sql] [feature]**

  [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")와 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 같은 결합 연산은 이제 Python 제너레이터를 단일 인수로 받아들일 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  and_(x == y for x, y in tuples)
  ```

  여기의 로직은 첫 번째 요소가 `types.GeneratorType`의 인스턴스인 단일 인수 `*args`를 찾습니다.

### schema

- **[schema] [feature]**

  이제 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드에서 [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table") 및 [`Table.autoload_replace`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_replace "sqlalchemy.schema.Table") 매개변수를 사용할 수 있습니다.

## 0.9.0

릴리스: December 30, 2013

### orm

- **[orm] [feature]**

  [`StatementError`](../core/exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError") 또는 DBAPI 관련 서브클래스는 이제 예외의 “이유”에 대한 추가 정보를 담을 수 있습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이제 자동 플러시 안에서 예외가 발생하면 여기에 몇 가지 세부 정보를 추가합니다. [`FlushError`](../orm/exceptions.md#sqlalchemy.orm.exc.FlushError "sqlalchemy.orm.exc.FlushError")를 Python 3 방식의 “연쇄 예외” 접근과 결합하는 대신 이 접근 방식을 취한 것은, Py2K 코드는 물론 이미 `IntegrityError` 등을 포착하는 코드와의 호환성도 유지하기 위해서입니다.
- **[orm] [feature] [backrefs]**

  [`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 함수에 새 인수 `include_backrefs=True`를 추가했습니다. False로 설정하면, 이벤트가 반대쪽 어트리뷰트 작업에 대한 backref로 시작된 경우 유효성 검사 이벤트가 트리거되지 않습니다.

  더 보기

  [@validates의 include_backrefs=False 옵션](migration_09.md#feature-1535)

  참고: [#1535](https://www.sqlalchemy.org/trac/ticket/1535)
- **[orm] [feature]**

  `SELECT`의 `FOR UPDATE` 절을 지정하는 새 API가 새 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update") 메서드로 추가되어, 새 [`GenerativeSelect.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") 메서드를 보완합니다. Mario Lassnig님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [select(), Query()의 새로운 FOR UPDATE 지원](migration_09.md#feature-github-42)
- **[orm] [bug]**

  로딩 과정이 시작된 후에 쿼리가 실행되도록 보장하는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 전략을 조정했습니다. 이는 잘못된 시점의 다른 eager/noload 상황으로 인해 같은 어트리뷰트를 건드릴 수 있는 다른 로더보다 subqueryload가 우선하도록 하기 위한 것입니다.

  This change is also **backported** to: 0.8.5

  참고: [#2887](https://www.sqlalchemy.org/trac/ticket/2887)
- **[orm] [bug]**

  테이블에서 기반의 select/alias로 조인 테이블 상속을 사용하고 PK 열의 이름도 서로 다를 때 발생하던 버그를 수정했습니다. 영속성 시스템이 INSERT 시 기반 테이블의 기본 키 값을 상속된 테이블로 복사하지 못했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2885](https://www.sqlalchemy.org/trac/ticket/2885)
- **[orm] [bug]**

  전달된 열/어트리뷰트(이름)가 Column이나 매핑된 어트리뷰트로 해석되지 않을 때(예: 잘못된 튜플) [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")는 유용한 정보를 담은 오류 메시지를 발생시킵니다. 이전에는 unbound local 오류가 발생했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2889](https://www.sqlalchemy.org/trac/ticket/2889)
- **[orm] [bug]**

  이름이 같은 두 열이 있는 문에 대해, 내부 SELECT에 use_labels가 설정되지 않아 생성되는 EXISTS 쿼리가 “열이 교체됨” 경고를 내던, [#2818](https://www.sqlalchemy.org/trac/ticket/2818)로 도입된 회귀를 수정했습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2818](https://www.sqlalchemy.org/trac/ticket/2818)
- **[orm] [bug] [collections] [py3k]**

  ORM 컬렉션 계측 시스템에 Python 3 메서드 `list.clear()` 지원을 추가했습니다. Eduardo Schettino님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  hybrid, synonym, composite, 사용자 정의 디스크립터 등의 디스크립터와 관련하여 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 구성 요소를 일부 개선했습니다. 진행되는 어트리뷰트 적응이 더 견고해져, 디스크립터가 복합 SQL 표현식 요소가 아니라 다른 계측된 어트리뷰트를 반환하더라도 작업이 계속 진행됩니다. 추가로, “적응된” 연산자는 자신의 클래스를 유지합니다. 이전에는 `InstrumentedAttribute`에서 `QueryableAttribute`(슈퍼클래스)로 클래스가 변경되면서 Python의 연산자 시스템과 상호작용하여, `aliased(MyClass.x) > MyClass.x` 같은 표현식이 뒤집혀 `myclass.x < myclass_1.x`가 되었습니다. 적응된 어트리뷰트는 또한 새 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 부모로 참조하는데, 이전에는 항상 그렇지는 않았습니다.

  참고: [#2872](https://www.sqlalchemy.org/trac/ticket/2872)
- **[orm] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `viewonly` 플래그는 이제 대상 어트리뷰트를 대신하여 어트리뷰트 이력이 기록되는 것을 막습니다. 그 결과 객체가 변경되어도 Session.dirty 목록에 기록되지 않습니다. 이전에는 객체가 Session.dirty에 있었지만, 플러시 중에 수정된 어트리뷰트를 대신하여 어떤 변경도 이루어지지 않았습니다. 이 어트리뷰트는 여전히 backref 이벤트와 사용자 정의 이벤트 같은 이벤트를 내보내며, 여전히 backref로부터 변경을 받습니다.

  더 보기

  [relationship()의 viewonly=True가 이력이 적용되는 것을 막음](migration_09.md#migration-2833)

  참고: [#2833](https://www.sqlalchemy.org/trac/ticket/2833)
- **[orm] [bug]**

  [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")에 새 [`Session.info`](../orm/session_api.md#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info") 어트리뷰트 지원을 추가했습니다.
- **[orm] [bug]**

  새 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체를 사용하면 [`Query.column_descriptions`](../orm/queryguide/query.md#sqlalchemy.orm.Query.column_descriptions "sqlalchemy.orm.Query.column_descriptions") 어트리뷰트가 실패하던 버그를 수정했습니다.
- **[orm] [bug] [sql] [sqlite]**

  한쪽이 이미 별칭이 지정된 select인 중첩 조인이 바깥쪽의 ON 절을 올바르게 변환하지 못하던, [#2369](https://www.sqlalchemy.org/trac/ticket/2369)와 [#2587](https://www.sqlalchemy.org/trac/ticket/2587)의 조인 재작성 기능으로 도입된 회귀를 수정했습니다. ORM에서는 SELECT 문을 “secondary” 테이블로 사용할 때 이 문제가 나타날 수 있었습니다.

  참고: [#2858](https://www.sqlalchemy.org/trac/ticket/2858)

### orm declarative

- **[orm] [declarative] [bug]**

  declarative는 같은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 서로 다른 프로퍼티 아래에 여러 번 매핑되었는지(일반적으로는 대신 [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")이어야 합니다), 또는 둘 이상의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 같은 이름이 주어졌는지를 감지하는 추가 검사를 수행하며, 이 상황이 감지되면 경고를 발생시킵니다.

  참고: [#2828](https://www.sqlalchemy.org/trac/ticket/2828)
- **[orm] [declarative] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 참조하는 “secondary” 테이블에 대한 자동 리플렉션 지원을 제공하도록 [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스가 강화되었습니다. “secondary”가 문자열 테이블 이름으로 지정되거나, 이름과 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체만 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체로 지정된 경우에도 [`DeferredReflection.prepare()`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection.prepare "sqlalchemy.ext.declarative.DeferredReflection.prepare")가 호출될 때 리플렉션 과정에 포함됩니다.

  참고: [#2865](https://www.sqlalchemy.org/trac/ticket/2865)
- **[orm] [declarative] [bug]**

  Py2K에서 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하는 declarative 안에서 유니코드 리터럴이 클래스의 문자열 이름이나 다른 인수로 받아들여지지 않던 버그를 수정했습니다.

### examples

- **[examples] [bug]**

  history_meta 레시피가 두 단계 이상 깊은 조인 상속 체계에서 동작하지 않던 버그를 수정했습니다.

### engine

- **[engine] [feature]**

  문자열 구성 딕셔너리에서 방언별 인수를 파싱할 수 있도록 [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config") 함수가 개선되었습니다. 방언 클래스는 이제 자체 매개변수 타입 목록과 문자열 변환 루틴을 제공할 수 있습니다. 다만 이 기능은 아직 내장 방언에서 사용되지 않습니다.

  참고: [#2875](https://www.sqlalchemy.org/trac/ticket/2875)
- **[engine] [bug]**

  dbapi.Error의 서브클래스가 아닌 오류(`TypeError`, `NotImplementedError` 등)를 `connect()`에서 발생시키는 DBAPI는 예외를 변경하지 않고 그대로 전파합니다. 이전에는 `connect()` 루틴에 특화된 오류 처리가 부적절하게 예외를 방언의 [`Dialect.is_disconnect()`](../core/internals.md#sqlalchemy.engine.Dialect.is_disconnect "sqlalchemy.engine.Dialect.is_disconnect") 루틴에 통과시키고 [`sqlalchemy.exc.DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")로 래핑하기도 했습니다. 이제 실행 과정에서 이루어지는 것과 같은 방식으로 변경 없이 전파됩니다.

  This change is also **backported** to: 0.8.4

  참고: [#2881](https://www.sqlalchemy.org/trac/ticket/2881)
- **[engine] [bug] [pool]**

  기존 연결 시도가 블로킹 중일 때 새 연결 시도를 차단하지 않도록 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 강화되었습니다. 이전에는 새 연결의 생성이 오버플로를 모니터링하는 블록 안에서 직렬화되었습니다. 이제 오버플로 카운터는 연결 과정 자체의 바깥에 있는 자체 임계 구역 안에서 변경됩니다.

  This change is also **backported** to: 0.8.4

  참고: [#2880](https://www.sqlalchemy.org/trac/ticket/2880)
- **[engine] [bug] [pool]**

  풀링된 연결을 사용할 수 있을 때까지 기다리는 로직을 약간 조정했습니다. 타임아웃이 지정되지 않은 연결 풀의 경우, 0.5초마다 대기에서 빠져나와 이른바 “중단” 플래그를 확인하므로 연결 풀 전체가 폐기된 경우 대기자가 빠져나올 수 있습니다. 보통 대기자는 notify_all() 덕분에 빠져나와야 하지만, 매우 드문 경우 이 notify_all()을 놓칠 수 있습니다. 이는 0.8.0에서 처음 도입된 로직의 확장이며, 이 문제는 스트레스 테스트에서 가끔씩만 관찰되었습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2522](https://www.sqlalchemy.org/trac/ticket/2522)
- **[engine] [bug]**

  DBAPI 이전 단계의 [`StatementError`](../core/exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")가 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 안에서 발생할 때 SQL 문이 부적절하게 ASCII로 인코딩되어, 비 ASCII 문에 대해 인코딩 오류가 발생하던 버그를 수정했습니다. 이제 문자열 변환이 Python 유니코드 안에서 유지되므로 인코딩 오류를 피할 수 있습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2871](https://www.sqlalchemy.org/trac/ticket/2871)
- **[engine] [bug]**

  [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 루틴과 관련 [`make_url()`](../core/engines.md#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수는 더 이상 비밀번호 필드 안의 `+` 기호를 공백으로 간주하지 않습니다. 이 영역의 파싱은 RFC 1738이 이러한 토큰을 처리하는 방식에 더 가깝게 조정되어, `username`과 `password` 모두 `:`, `@`, `/`만 인코딩될 것으로 기대합니다.

  더 보기

  [create_engine()의 “password” 부분이 더 이상 + 기호를 인코딩된 공백으로 간주하지 않음](migration_09.md#migration-2873)

  참고: [#2873](https://www.sqlalchemy.org/trac/ticket/2873)
- **[engine] [bug]**

  `RowProxy` 객체는 이제 일반 튜플처럼 Python에서 정렬할 수 있습니다. 이는 `__eq__()` 메서드 안에서 양쪽 모두 tuple() 변환을 보장하고 `__lt__()` 메서드를 추가하여 이루어졌습니다.

  더 보기

  [RowProxy에 이제 튜플 정렬 동작이 있음](migration_09.md#migration-2848)

  참고: [#2848](https://www.sqlalchemy.org/trac/ticket/2848)

### sql

- **[sql] [feature]**

  바인드 매개변수와 반환 타입을 설정하는 더 유연한 방법을 포함하여 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 새롭게 개선했습니다. 특히 이제 새 메서드 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns")를 사용하여 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")를 별칭이나 CTE로 다른 문에 포함할 수 있는 완전한 FROM 객체로 바꿀 수 있습니다. 또한 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소는 “리터럴 바인드” 컨텍스트에서 컴파일될 때 “인라인” 바인드 매개변수를 렌더링할 수 있습니다.

  더 보기

  [새로운 text() 기능](migration_09.md#feature-2877)

  참고: [#2877](https://www.sqlalchemy.org/trac/ticket/2877), [#2882](https://www.sqlalchemy.org/trac/ticket/2882)
- **[sql] [feature]**

  `SELECT`의 `FOR UPDATE` 절을 지정하는 새 API가 새 [`GenerativeSelect.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update "sqlalchemy.sql.expression.GenerativeSelect.with_for_update") 메서드로 추가되었습니다. 이 메서드는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 `for_update` 키워드 인수에 비해 방언별 옵션을 설정하는 더 직관적인 시스템을 지원하며, SQL 표준 `FOR UPDATE OF` 절에 대한 지원도 포함합니다. ORM에도 이에 대응하는 새 메서드 [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update")가 포함됩니다. Mario Lassnig님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [select(), Query()의 새로운 FOR UPDATE 지원](migration_09.md#feature-github-42)
- **[sql] [feature]**

  반환된 부동 소수점 값을 문자열을 거쳐 Python `Decimal`로 강제 변환할 때 사용되는 정밀도를 이제 설정할 수 있습니다. 이제 모든 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 및 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입이 `decimal_return_scale` 플래그를 지원하며, 이 플래그는 네이티브 부동 소수점 값을 문자열로 변환할 때 이 자릿수만큼 가져오도록 보장합니다. 이 플래그가 없으면, 타입이 해당 설정을 지원하고 그 값이 None이 아닌 경우 타입은 `.scale`의 값을 사용합니다. 그렇지 않으면 원래의 기본 길이인 10이 사용됩니다.

  더 보기

  [네이티브 부동 소수점 타입의 부동 소수점 문자열 변환 정밀도 설정 가능](migration_09.md#feature-2867)

  참고: [#2867](https://www.sqlalchemy.org/trac/ticket/2867)
- **[sql] [bug]**

  Sequence가 있지만 외래 키 제약 조건이 있거나 `autoincrement=False`가 설정되어 “자동 증가” 열이 아닌 기본 키 열이, 기본 키 값이 없는 INSERT를 만났을 때 시퀀스를 지원하지 않는 백엔드에서 INSERT 시 Sequence를 실행하려 하던 문제를 수정했습니다. 이는 SQLite, MySQL처럼 시퀀스가 없는 백엔드에서 발생했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2896](https://www.sqlalchemy.org/trac/ticket/2896)
- **[sql] [bug]**

  INSERT 문을 생성할 때 주어진 이름의 순서가 고려되지 않아 주어진 SELECT 문의 열 이름과 불일치가 생기던 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 메서드의 버그를 수정했습니다. 또한 이 문에는 VALUES 절이 없으므로, [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")에서는 Python 측 insert 기본값을 사용할 수 없다는 점을 명시했습니다.

  This change is also **backported** to: 0.8.5

  참고: [#2895](https://www.sqlalchemy.org/trac/ticket/2895)
- **[sql] [bug]**

  [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 함수는 이제 일반 리터럴 값이 주어지면, [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 함수와 같은 방식으로 cast에 주어진 타입에 따라 바인드 매개변수 쪽에서 해당 리터럴 값에 주어진 타입을 적용합니다. 그러나 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")와 달리, 이는 clauseelement가 아닌 값이 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")에 전달된 경우에만 적용됩니다. 이미 타입이 지정된 기존 구성 요소는 자신의 타입을 유지합니다.
- **[sql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 클래스는 주어진 열 인수를 더 적극적으로 검사합니다. 문자열이 아니면, 그 객체가 적어도 [`ColumnClause`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnClause "sqlalchemy.sql.expression.ColumnClause")이거나 그것으로 해석되는 객체인지, 그리고 `.table` 어트리뷰트가 있는 경우 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 같은 것이 아니라 [`TableClause`](../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause") 또는 그 서브클래스를 참조하는지 검사합니다. 그렇지 않으면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다.

  참고: [#2883](https://www.sqlalchemy.org/trac/ticket/2883)
- **[sql] [bug]**

  COLLATE 연산자가 이제 비교 연산자보다 낮은 우선순위를 갖도록 [`ColumnOperators.collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 연산자의 우선순위 규칙이 수정되었습니다. 그 결과 비교에 적용된 COLLATE는 비교를 괄호로 둘러싸서 렌더링하지 않습니다. MSSQL 같은 백엔드는 그러한 괄호를 파싱하지 못합니다. 이 변경은 비교 표현식 전체가 아니라 비교 표현식의 개별 요소에 `Operators.collate()`를 적용하여 문제를 우회하던 구성에서는 하위 호환되지 않습니다.

  더 보기

  [COLLATE의 우선순위 규칙이 변경됨](migration_09.md#migration-2879)

  참고: [#2879](https://www.sqlalchemy.org/trac/ticket/2879)
- **[sql] [enhancement]**

  컴파일된 문에 값이 없는 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")가 있을 때 발생하는 예외는 이제 오류 메시지에 바인드 매개변수의 키 이름을 포함합니다.

  This change is also **backported** to: 0.8.5

### schema

- **[schema] [bug]**

  이름에 비 ASCII 문자가 포함된 경우 테이블 및 열 이름의 repr()이 실패하던, [#2812](https://www.sqlalchemy.org/trac/ticket/2812)로 인한 회귀를 수정했습니다.

  참고: [#2868](https://www.sqlalchemy.org/trac/ticket/2868)

### postgresql

- **[postgresql] [feature]**

  새 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입을 사용하는 PostgreSQL JSON 지원이 추가되었습니다. 이를 구현하고 테스트해 주신 Nathan Rice님께 깊이 감사드립니다.

  참고: [#2581](https://www.sqlalchemy.org/trac/ticket/2581)
- **[postgresql] [feature]**

  [`TSVECTOR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TSVECTOR "sqlalchemy.dialects.postgresql.TSVECTOR") 타입을 통한 PostgreSQL TSVECTOR 지원을 추가했습니다. Noufal Ibrahim님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  pypostgresql 어댑터를 사용할 때 인덱스 리플렉션이 indkey 값을 잘못 해석하던 버그를 수정했습니다. 이 어댑터는 문자열을 반환하는 psycopg2와 달리 이 값을 리스트로 반환합니다.

  This change is also **backported** to: 0.8.4

  참고: [#2855](https://www.sqlalchemy.org/trac/ticket/2855)
- **[postgresql] [bug]**

  이제 psycopg2 + 일반 “네이티브 유니코드” 모드에서 유니코드 배열을 처리하기 위해, UNICODE 확장을 사용하는 것과 같은 방식으로 psycopg2 UNICODEARRAY 확장을 사용합니다.
- **[postgresql] [bug]**

  ENUM 안의 값에서 작은따옴표가 이스케이프되지 않던 버그를 수정했습니다. 이는 작은따옴표를 수동으로 이스케이프하는 기존 우회 방법과는 하위 호환되지 않는다는 점에 유의하세요.

  더 보기

  [이제 PostgreSQL CREATE TYPE <x> AS ENUM이 값에 따옴표 처리를 적용함](migration_09.md#migration-2878)

  참고: [#2878](https://www.sqlalchemy.org/trac/ticket/2878)

### mysql

- **[mysql] [bug]**

  SQL 타입이 `__repr__()` 안에서 생성되는 시스템을 개선했습니다. 특히 매우 다양한 키워드 인수를 갖춘 MySQL 정수/숫자/문자 타입과 관련된 개선입니다. `__repr__()`은 Python 코드가 마이그레이션 스크립트에 렌더링될 때 Alembic 자동 생성에서 사용하는 데 중요합니다.

  참고: [#2893](https://www.sqlalchemy.org/trac/ticket/2893)

### mssql

- **[mssql] [bug] [firebird]**

  [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입과 함께 사용하는 “asdecimal” 플래그가 이제 Firebird와 mssql+pyodbc 방언에서도 동작합니다. 이전에는 decimal 변환이 이루어지지 않았습니다.

  This change is also **backported** to: 0.8.5
- **[mssql] [bug] [pymssql]**

  pymssql 방언에서 “연결 끊김”을 검사하는 메시지 목록에 “Net-Lib error during Connection reset by peer” 메시지를 추가했습니다. John Anderson님 제공.

  This change is also **backported** to: 0.8.5
- **[mssql] [bug]**

  인덱스가 다른 스키마에 있으면 MSSQL에서 인덱스의 `DROP INDEX` 문이 잘못 렌더링되어 schemaname/tablename이 뒤바뀌던, 0.8.0에서 도입된 버그를 수정했습니다. 형식도 현재 MSSQL 문서와 일치하도록 개정했습니다. Derek Harland님 제공.

  This change is also **backported** to: 0.8.4

### oracle

- **[oracle] [bug]**

  cx_oracle의 “연결 끊김 여부” 코드 목록에 ORA-02396 “maximum idle time” 오류 코드를 추가했습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2864](https://www.sqlalchemy.org/trac/ticket/2864)
- **[oracle] [bug]**

  길이 없이 주어진 Oracle `VARCHAR` 타입(예: `CAST` 등에 사용)이 `None CHAR` 등으로 잘못 렌더링되던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2870](https://www.sqlalchemy.org/trac/ticket/2870)

### misc

- **[bug] [firebird]**

  firebird 방언은 밑줄로 시작하는 식별자를 따옴표로 묶습니다. Treeve Jelbert님 제공.

  This change is also **backported** to: 0.8.5

  참고: [#2897](https://www.sqlalchemy.org/trac/ticket/2897)
- **[bug] [firebird]**

  인덱스 안의 열이 올바르게 정렬되지 않던 Firebird 인덱스 리플렉션의 버그를 수정했습니다. 이제 RDB$FIELD_POSITION 순서로 정렬됩니다.

  This change is also **backported** to: 0.8.5
- **[bug] [declarative]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 전달된 문자열 인수가 클래스나 매퍼로 해석되지 않을 때의 오류 메시지가, 문자열이 아닌 인수를 받았을 때와 같은 방식으로 동작하도록 바로잡혔습니다. 이 메시지는 구성 오류가 있는 관계의 이름을 표시합니다.

  This change is also **backported** to: 0.8.5

  참고: [#2888](https://www.sqlalchemy.org/trac/ticket/2888)
- **[bug] [ext]**

  비 ASCII 문자를 포함하는 테이블 또는 열 이름에서 `serializer` 확장이 올바르게 동작하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.4

  참고: [#2869](https://www.sqlalchemy.org/trac/ticket/2869)
- **[bug] [firebird]**

  Firebird에서 테이블과 뷰 이름을 나열하는 데 사용하는 쿼리를 `rdb$relation_fields` 및 `rdb$view_relations` 뷰 대신 `rdb$relations` 뷰에서 조회하도록 변경했습니다. 이전 쿼리와 새 쿼리의 변형은 모두 많은 FAQ와 블로그에 언급되어 있지만, 새 쿼리는 가장 공식적인 정보 출처로 보이는 “Firebird FAQ”에서 그대로 가져온 것입니다.

  참고: [#2898](https://www.sqlalchemy.org/trac/ticket/2898)
- **[removed]**

  ”informix” 및 “informixdb” 방언이 제거되었습니다. 코드는 이제 Bitbucket의 별도 저장소로 제공됩니다. informixdb 방언이 처음 추가된 이후로 IBM-DB 프로젝트가 프로덕션 수준의 Informix 지원을 제공해 왔습니다.

## 0.9.0b1

릴리스: October 26, 2013

### general

- **[general] [feature] [py3k]**

  C 확장이 Python 3으로 이식되었으며, 지원되는 모든 CPython 2 또는 3 환경에서 빌드됩니다.

  참고: [#2161](https://www.sqlalchemy.org/trac/ticket/2161)
- **[general] [feature] [py3k]**

  이제 코드베이스가 Python 2와 3에서 “그대로(in-place)” 동작하며, 2to3을 실행할 필요가 없어졌습니다. 호환성은 이제 Python 2.6 이상을 기준으로 합니다.

  참고: [#2671](https://www.sqlalchemy.org/trac/ticket/2671)
- **[general]**

  대규모 패키지 리팩터링으로 많은 코어 모듈의 임포트 구조와 ORM 모듈의 일부 측면이 재구성되었습니다. 특히 `sqlalchemy.sql`이 이전보다 여러 개의 모듈로 더 나뉘어, 매우 컸던 `sqlalchemy.sql.expression`의 크기가 이제 줄어들었습니다. 이 작업은 임포트 순환을 크게 줄이는 데 초점을 맞추었습니다. 추가로, `sqlalchemy.sql.expression`과 `sqlalchemy.orm`의 API 함수 시스템이 함수와 함수가 만들어 내는 객체 사이의 문서 중복을 없애도록 재구성되었습니다.

### orm

- **[orm] [feature]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 새 옵션 `distinct_target_key`를 추가했습니다. 이 옵션을 사용하면 서브쿼리 즉시 로더 전략이 가장 안쪽 SELECT 서브쿼리에 DISTINCT를 적용하여, 이 관계에 해당하는 가장 안쪽 쿼리에서 중복 행이 생성되는 경우를 도울 수 있습니다(다만 가장 안쪽 서브쿼리 바깥의 조인이 중복을 만드는 경우, 서브쿼리 즉시 로딩의 중복 행 문제에 대한 일반적인 해결책은 아직 없습니다). 플래그를 `True`로 설정하면 DISTINCT가 무조건 렌더링되고, `None`으로 설정하면 가장 안쪽 관계가 전체 기본 키를 구성하지 않는 열을 대상으로 하는 경우 DISTINCT가 렌더링됩니다. 이 옵션의 기본값은 0.8에서 False(즉, 모든 경우에 기본적으로 꺼짐), 0.9에서 None(즉, 기본적으로 자동)입니다. 도움을 주신 Alexander Koval님께 감사드립니다.

  더 보기

  [서브쿼리 즉시 로딩이 일부 쿼리에서 가장 안쪽 SELECT에 DISTINCT를 적용함](migration_09.md#change-2836)

  This change is also **backported** to: 0.8.3

  참고: [#2836](https://www.sqlalchemy.org/trac/ticket/2836)
- **[orm] [feature]**

  스칼라 관계 자체가 `None`을 가리킬 때 그 스칼라 관계에서 스칼라 어트리뷰트를 가져오면, association proxy는 이제 `AttributeError`를 발생시키는 대신 `None`을 반환합니다.

  더 보기

  [Association Proxy에서 스칼라가 없으면 None 반환](migration_09.md#migration-2810)

  참고: [#2810](https://www.sqlalchemy.org/trac/ticket/2810)
- **[orm] [feature]**

  새 메서드 [`AttributeState.load_history()`](../orm/internals.md#sqlalchemy.orm.AttributeState.load_history "sqlalchemy.orm.AttributeState.load_history")를 추가했습니다. [`AttributeState.history`](../orm/internals.md#sqlalchemy.orm.AttributeState.history "sqlalchemy.orm.AttributeState.history")처럼 동작하지만 로더 콜러블도 실행합니다.

  더 보기

  [값이 없으면 attributes.get_history()가 기본적으로 DB에서 조회함](migration_09.md#change-2787)

  참고: [#2787](https://www.sqlalchemy.org/trac/ticket/2787)
- **[orm] [feature]**

  새 로드 옵션 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 추가했습니다. 이를 통해 일련의 열 이름을 지정하여 해당 어트리뷰트”만” 로드하고 나머지는 지연시킬 수 있습니다.

  참고: [#1418](https://www.sqlalchemy.org/trac/ticket/1418)
- **[orm] [feature]**

  로더 옵션 시스템이 훨씬 더 포괄적인 기반인 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 토대로 하도록 완전히 다시 설계되었습니다. 이 기반을 통해 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 등 일반적인 로더 옵션을 `joinedload("foo").subqueryload("bar")`처럼 경로를 따라 옵션을 지정하기 위한 “연쇄” 방식으로 사용할 수 있습니다. 새 시스템은 점으로 구분된 경로 이름, 옵션 안의 여러 어트리뷰트, `_all()` 옵션의 사용을 대체합니다.

  더 보기

  [새 쿼리 옵션 API; load_only() 옵션](migration_09.md#feature-1418)

  참고: [#1418](https://www.sqlalchemy.org/trac/ticket/1418)
- **[orm] [feature]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소는 이제 열 지향 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 사용될 때 개별 열로 펼쳐지지 않고 반환 객체를 유지합니다. 이는 내부적으로 새 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 기능을 사용합니다. 이 동작은 하위 호환되지 않습니다. 펼쳐지는 복합 열에서 선택하려면 `MyClass.some_composite.clauses`를 사용하세요.

  더 보기

  [이제 어트리뷰트별로 조회할 때 복합 어트리뷰트가 객체 형태로 반환됨](migration_09.md#migration-2824)

  참고: [#2824](https://www.sqlalchemy.org/trac/ticket/2824)
- **[orm] [feature]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소에 열 표현식 그룹을 지정할 수 있는 새 구성 요소 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")이 추가되었습니다. 열 그룹은 기본적으로 단일 튜플로 반환됩니다. 그러나 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 동작을 재정의하여 반환된 행에 어떤 종류의 결과 처리든 제공할 수 있습니다. 복합 어트리뷰트가 열 지향 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 사용될 때 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 동작이 이제 복합 어트리뷰트에도 내장됩니다.

  더 보기

  [ORM 쿼리를 위한 열 번들](migration_09.md#change-2824)

  [이제 어트리뷰트별로 조회할 때 복합 어트리뷰트가 객체 형태로 반환됨](migration_09.md#migration-2824)

  참고: [#2824](https://www.sqlalchemy.org/trac/ticket/2824)
- **[orm] [feature]**

  이제 `version_id_generator=False`로 설정하면, `Mapper`의 `version_id_generator` 매개변수가 트리거나 데이터베이스가 제공하는 다른 버전 관리 기능을 사용하는 서버 생성 버전 식별자에 의존하거나, 선택적인 프로그램 방식의 값을 통하도록 지정할 수 있습니다. 서버 생성 버전 식별자를 사용할 때 ORM은 사용 가능한 경우 RETURNING을 사용하여 새 버전 값을 즉시 로드하고, 그렇지 않으면 두 번째 SELECT를 실행합니다.

  참고: [#2793](https://www.sqlalchemy.org/trac/ticket/2793)
- **[orm] [feature]**

  이제 RETURNING을 지원하는 백엔드에서 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 `eager_defaults` 플래그를 사용하면, 새로 생성된 기본값을 두 번째 SELECT 문이 아니라 인라인 RETURNING 절로 가져올 수 있습니다.

  참고: [#2793](https://www.sqlalchemy.org/trac/ticket/2793)
- **[orm] [feature]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 새 어트리뷰트 [`Session.info`](../orm/session_api.md#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info")를 추가했습니다. 이는 애플리케이션이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 국한된 임의의 데이터를 저장할 수 있는 딕셔너리입니다. [`Session.info`](../orm/session_api.md#sqlalchemy.orm.Session.info "sqlalchemy.orm.Session.info")의 내용은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 또는 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")의 `info` 인수를 사용하여 초기화할 수도 있습니다.
- **[orm] [feature]**

  이벤트 리스너의 제거가 이제 구현되었습니다. 이 기능은 [`remove()`](../core/event.md#sqlalchemy.event.remove "sqlalchemy.event.remove") 함수를 통해 제공됩니다.

  더 보기

  [이벤트 제거 API](migration_09.md#feature-2268)

  참고: [#2268](https://www.sqlalchemy.org/trac/ticket/2268)
- **[orm] [feature]**

  어트리뷰트 이벤트가 `AttributeImpl`을 “initiator” 토큰으로 전달하는 메커니즘이 변경되었습니다. 이 객체는 이제 `Event`라는 이벤트 전용 객체입니다. 추가로, 어트리뷰트 시스템은 더 이상 일치하는 “initiator” 토큰을 기준으로 이벤트를 중단하지 않습니다. 이 로직은 어트리뷰트 이벤트가 이후의 append/set/remove 작업으로 다시 전파되는 일반적인 원천인 ORM backref 이벤트 핸들러에 특정되도록 옮겨졌습니다. backref의 동작을 모방하는 최종 사용자 코드는 backref 핸들러를 사용하지 않는 경우 재귀적 이벤트 전파 방식이 중단되도록 이제 직접 보장해야 합니다. 이 새 시스템을 사용하면, 객체가 컬렉션에 추가되고 새 다대일과 연관되고 이전 다대일에서 연관이 해제된 뒤 이전 컬렉션에서 제거될 때, backref 핸들러가 이제 “두 단계(two-hop)” 작업을 수행할 수 있습니다. 이 변경 전에는 이전 컬렉션에서 제거하는 마지막 단계가 이루어지지 않았습니다.

  더 보기

  [Backref 핸들러가 이제 한 단계보다 더 깊이 전파할 수 있음](migration_09.md#migration-2789)

  참고: [#2789](https://www.sqlalchemy.org/trac/ticket/2789)
- **[orm] [feature]**

  오른쪽 자체가 조인이나 왼쪽 외부 조인일 때 ORM이 조인을 구성하는 방식에 관한 주요 변경입니다. ORM은 이제 오른쪽을 `SELECT` 서브쿼리로 강제하지 않고 `a JOIN (b JOIN c ON b.id=c.id) ON a.id=b.id` 형식의 단순한 조인 중첩을 허용하도록 구성됩니다. 이는 대부분의 백엔드, 특히 MySQL에서 상당한 성능 개선을 가능하게 할 것입니다. 여러 해 동안 이 변경을 가로막아 온 유일한 데이터베이스 백엔드인 SQLite는 이제 `SELECT` 서브쿼리의 생성을 ORM에서 SQL 컴파일러로 옮겨 해결했습니다. 따라서 SQLite에서 오른쪽 중첩 조인은 여전히 최종적으로 `SELECT`로 렌더링되지만, 다른 모든 백엔드는 더 이상 이 우회 방법의 영향을 받지 않습니다.

  이 변경의 일부로 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased"), `Join.alias()`, [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수에 새 인수 `flat=True`가 추가되었습니다. 이 인수를 사용하면 서브쿼리를 만들지 않고, 조인 안의 각 구성 테이블에 익명 별칭을 적용하는 JOIN의 “별칭”을 만들 수 있습니다.

  더 보기

  [많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음](migration_09.md#feature-joins-09)

  참고: [#2587](https://www.sqlalchemy.org/trac/ticket/2587)
- **[orm] [bug]**

  리스트 계측이 `[0:0]`의 setslice를 올바르게 표현하지 못하던 버그를 수정했습니다. 특히 연관 프록시와 함께 `insert(0, item)`을 사용할 때 발생할 수 있었습니다. Python 컬렉션의 어떤 특이점 때문에 이 문제는 Python 2보다 Python 3에서 훨씬 더 자주 발생했습니다.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2807](https://www.sqlalchemy.org/trac/ticket/2807)
- **[orm] [bug]**

  부모 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되기 전에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 [`remote()`](../orm/relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote")나 [`foreign()`](../orm/relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") 같은 어노테이션을 사용하면, 어노테이션이 수행하는 고유한 복사 작업 때문에 조인 안에서 부모 테이블이 렌더링되지 않는 것과 관련된 문제가 발생할 수 있던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2813](https://www.sqlalchemy.org/trac/ticket/2813)
- **[orm] [bug]**

  WHERE 기준이 전혀 없으면 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists")가 올바르게 동작하지 않던 버그를 수정했습니다. Vladimir Magamedov님 제공.

  This change is also **backported** to: 0.8.3

  참고: [#2818](https://www.sqlalchemy.org/trac/ticket/2818)
- **[orm] [bug]**

  ORM이 매퍼 계층 구조를 순회하는 데 사용하는 순서 있는 시퀀스 구현의 잠재적 문제를 수정했습니다. cPython과 PyPy는 순서를 유지했지만, Jython 인터프리터에서는 이 구현의 순서가 유지되지 않았습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2794](https://www.sqlalchemy.org/trac/ticket/2794)
- **[orm] [bug]**

  일부 “매핑되지 않은 기반 클래스” 구성에서 “raw” 또는 “propagate” 플래그가 잘못 구성될 수 있던 ORM 수준 이벤트 등록의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2786](https://www.sqlalchemy.org/trac/ticket/2786)
- **[orm] [bug]**

  매핑된 엔티티를 로드할 때 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션의 사용과 관련된 성능 수정입니다. 로드 시점에 객체별 지연 콜러블을 인스턴스에 적용하는 함수 오버헤드가 단순히 행에서 데이터를 로드하는 것보다 훨씬 컸습니다(`defer()`는 DB/네트워크 오버헤드를 줄이기 위한 것이며, 반드시 함수 호출 횟수를 줄이기 위한 것은 아니라는 점에 유의하세요). 이제 함수 호출 오버헤드는 모든 경우에 열에서 데이터를 로드하는 것보다 적습니다. 또한 로드마다 생성되는 “지연 콜러블” 객체의 수도 N(결과의 총 지연 값 수)에서 1(지연된 열의 총 수)로 줄었습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2778](https://www.sqlalchemy.org/trac/ticket/2778)
- **[orm] [bug]**

  컬렉션 기반 backref와 관련된 작업에서, [`make_transient()`](../orm/session_api.md#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient") 함수를 사용하여 객체를 “persistent”에서 “pending”으로 옮기면 어트리뷰트 이력 함수가 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2773](https://www.sqlalchemy.org/trac/ticket/2773)
- **[orm] [bug]**

  다형성 구별자에 해당 클래스에 유효하지 않은 값이 할당된 상속 클래스의 객체를 플러시하려고 하면 경고가 발생합니다.

  This change is also **backported** to: 0.8.2

  참고: [#2750](https://www.sqlalchemy.org/trac/ticket/2750)
- **[orm] [bug]**

  같은 기반 클래스에 대한 여러 조인 상속 엔티티가 서로 조인되기도 할 때, 일련의 조인이 엔티티 두 개보다 길면 기반 테이블의 열을 서로 독립적으로 추적하지 못하던 다형성 SQL 생성의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2759](https://www.sqlalchemy.org/trac/ticket/2759)
- **[orm] [bug]**

  복합 어트리뷰트를 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")에 전달하면 일부 데이터베이스에서 받아들이지 않는, 괄호로 묶인 표현식이 생성되던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2754](https://www.sqlalchemy.org/trac/ticket/2754)
- **[orm] [bug]**

  복합 어트리뷰트와 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수 사이의 상호작용을 수정했습니다. 이전에는 별칭이 적용되면 복합 어트리뷰트가 비교 연산에서 올바르게 동작하지 않았습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2755](https://www.sqlalchemy.org/trac/ticket/2755)
- **[orm] [bug] [ext]**

  `clear()`가 호출되었을 때 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 변경 이벤트를 보고하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2730](https://www.sqlalchemy.org/trac/ticket/2730)
- **[orm] [bug]**

  [`get_history()`](../orm/session_api.md#sqlalchemy.orm.attributes.get_history "sqlalchemy.orm.attributes.get_history")는 스칼라 열 매핑 어트리뷰트와 함께 사용될 때 이제 전달된 “passive” 플래그를 존중합니다. 이 플래그의 기본값은 `PASSIVE_OFF`이므로, 값이 없으면 함수는 기본적으로 데이터베이스를 조회합니다. 이는 0.8과 비교한 동작 변경입니다.

  더 보기

  [값이 없으면 attributes.get_history()가 기본적으로 DB에서 조회함](migration_09.md#change-2787)

  참고: [#2787](https://www.sqlalchemy.org/trac/ticket/2787)
- **[orm] [bug] [associationproxy]**

  스칼라 값과 함께 사용되는 ==, != 비교 연산자에서, None과의 비교 시 연관 레코드의 스칼라 끝점이 NULL인지에 대한 기존 검사에 더해 연관 레코드 자체가 존재하지 않는 경우도 고려하도록 추가 기준을 더했습니다. 이전에는 `Cls.scalar == None`을 비교하면 `Cls.associated`가 존재하고 `Cls.associated.scalar`가 None인 레코드는 반환되었지만, `Cls.associated`가 존재하지 않는 행은 반환되지 않았습니다. 더 중요하게는, 그 반대 연산인 `Cls.scalar != None`은 `Cls.associated`가 존재하지 않는 `Cls` 행을 *반환했습니다*.

  `Cls.scalar != 'somevalue'`의 경우도 직접적인 SQL 비교에 더 가깝게 동작하도록 수정되었습니다. `Cls.associated`가 존재하고 `Associated.scalar`가 NULL이 아니며 `'somevalue'`와 같지 않은 행만 반환됩니다. 이전에는 단순한 `NOT EXISTS`였습니다.

  또한 `Cls.scalar`가 열 기반 값일 때 인수 없이 `Cls.scalar.has()`를 호출할 수 있는 특별한 사용 사례를 추가했습니다. 이는 `Cls.associated.scalar`가 NULL인지 아닌지와 관계없이 `Cls.associated`에 존재하는 행이 있는지 여부를 반환합니다.

  더 보기

  [Association Proxy SQL 표현식 개선 및 수정](migration_09.md#migration-2751)

  참고: [#2751](https://www.sqlalchemy.org/trac/ticket/2751)
- **[orm] [bug]**

  특정 구별자 값을 가진 단일 테이블 상속 서브클래스로의 다대다 관계를 가로질러 조인/joinedload할 때, 함께 반환되는 “secondary” 행 때문에 잘못된 결과를 가져오던 잘 드러나지 않는 버그를 수정했습니다. “secondary”와 오른쪽 테이블은 이제 다대다 관계에 대한 모든 ORM 조인에서 괄호 안에서 내부 조인되므로, 왼쪽->오른쪽 조인을 정확하게 필터링할 수 있습니다. 이 변경은 [#2587](https://www.sqlalchemy.org/trac/ticket/2587)에 설명된 오른쪽 중첩 조인 문제를 마침내 해결함으로써 가능해졌습니다.

  더 보기

  [많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음](migration_09.md#feature-joins-09)

  참고: [#2369](https://www.sqlalchemy.org/trac/ticket/2369)
- **[orm] [bug]**

  [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드의 “자동 별칭 지정” 동작이 꺼졌습니다. 이 특정 동작은 이제 새 메서드 `Query.select_entity_from()`을 통해 사용할 수 있습니다. 여기의 자동 별칭 지정 동작은 제대로 문서화된 적이 없으며, [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")이 JOIN의 렌더링 방식을 제어하는 쪽으로 더 지향하게 되면서 일반적으로 원하는 동작이 아닙니다. 자동 별칭 지정에 의존하는 애플리케이션이 이 메서드를 사용하도록 전환할 수 있게 `Query.select_entity_from()`은 0.8에서도 제공됩니다.

  더 보기

  [_query.Query.select_from()이 더 이상 해당하는 엔티티에 절을 적용하지 않음](migration_09.md#migration-2736)

  참고: [#2736](https://www.sqlalchemy.org/trac/ticket/2736)

### orm declarative

- **[orm] [declarative] [feature]**

  편의용 클래스 데코레이터 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative")를 추가했습니다. 이는 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")의 래퍼로, 멋진 클래스 데코레이터 방식을 사용하여 기존 기반 클래스를 적용할 수 있게 합니다.

  This change is also **backported** to: 0.8.3
- **[orm] [declarative] [feature]**

  hybrid 프로퍼티 같은 ORM 디스크립터는 이제 열에 바인딩된 어트리뷰트와 더불어, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `order_by`, `primaryjoin` 등에 사용되는 문자열 인수에서 이름으로 참조할 수 있습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2761](https://www.sqlalchemy.org/trac/ticket/2761)

### examples

- **[examples] [feature]**

  `discriminator_on_association.py`가 단일 테이블 상속을 사용하여 “구별자” 관련 작업을 수행하도록 하는 등 `examples/generic_associations`의 예제를 개선했습니다. 또한 진정한 “제네릭 외래 키” 예제를 추가했습니다. 이는 전통적인 참조 무결성을 포기하고 제한 없는 정수를 사용하여 다른 어떤 테이블이든 가리킨다는 점에서 다른 인기 프레임워크와 비슷하게 동작합니다. 이 패턴을 권장하지는 않지만, 정보는 자유로워지고 싶어 합니다.

  This change is also **backported** to: 0.8.3
- **[examples] [bug]**

  versioning 예제에서 생성되는 이력 테이블에 “autoincrement=False”를 추가했습니다. 이 테이블에는 어떤 경우에도 자동 증가가 있어서는 안 되기 때문입니다. Patrick Schmid님 제공.

  This change is also **backported** to: 0.8.3
- **[examples] [bug]**

  backref가 있을 때 다대일 참조가 변경되지 않았는데도 대상에 대해 의미 없는 버전을 생성할 수 있던 “versioning” 레시피의 문제를 수정했습니다. 패치는 Matt Chisholm님 제공.

  This change is also **backported** to: 0.8.2

### engine

- **[engine] [feature]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에 대한 `repr()`은 이제 별표를 사용하여 비밀번호를 숨깁니다. Gunnlaugur Þór Briem님 제공.

  This change is also **backported** to: 0.8.3

  참고: [#2821](https://www.sqlalchemy.org/trac/ticket/2821)
- **[engine] [feature]**

  [`ConnectionEvents`](../core/events.md#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")에 새 이벤트가 추가되었습니다:

  - [`ConnectionEvents.engine_connect()`](../core/events.md#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect")
  - [`ConnectionEvents.set_connection_execution_options()`](../core/events.md#sqlalchemy.events.ConnectionEvents.set_connection_execution_options "sqlalchemy.events.ConnectionEvents.set_connection_execution_options")
  - [`ConnectionEvents.set_engine_execution_options()`](../core/events.md#sqlalchemy.events.ConnectionEvents.set_engine_execution_options "sqlalchemy.events.ConnectionEvents.set_engine_execution_options")

  참고: [#2770](https://www.sqlalchemy.org/trac/ticket/2770)
- **[engine] [bug]**

  `make_url()` 함수가 사용하는 정규식이 이제 대괄호로 둘러싸인 경우 등의 ipv6 주소를 파싱합니다.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2851](https://www.sqlalchemy.org/trac/ticket/2851)
- **[engine] [bug] [oracle]**

  연결 끊김 오류로 인해 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 다시 생성되는 경우 Dialect.initialize()가 두 번째로 호출되지 않습니다. 이는 Oracle 8 방언의 특정 문제를 수정하지만, 일반적으로도 dialect.initialize() 단계는 방언마다 한 번만 있어야 합니다.

  This change is also **backported** to: 0.8.3

  참고: [#2776](https://www.sqlalchemy.org/trac/ticket/2776)
- **[engine] [bug] [pool]**

  무효화 또는 재활용 이벤트 후 풀링된 기존 연결이 재연결에 실패하면 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 올바른 체크아웃 수를 잃어버리던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2772](https://www.sqlalchemy.org/trac/ticket/2772)
- **[engine] [bug]**

  풀이 다시 생성될 때 여러 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현의 `reset_on_return` 인수가 전파되지 않던 버그를 수정했습니다. Eevee님 제공.

  This change is also **backported** to: 0.8.2
- **[engine] [bug]**

  알려진 모든 경우에 [`DefaultDialect`](../core/internals.md#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")가 제공하는 `Dialect.reflecttable()`의 메서드 시그니처가 키워드 옵션 없이 `include_columns` 및 `exclude_columns` 인수를 기대하도록 엄격해져 모호성이 줄었습니다. 이전에는 `exclude_columns`가 누락되어 있었습니다.

  참고: [#2748](https://www.sqlalchemy.org/trac/ticket/2748)

### sql

- **[sql] [feature]**

  [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드를 통한 “고유 제약 조건” 리플렉션 지원을 추가했습니다. 패치를 제공해 주신 Roman Podolyaka님께 감사드립니다.

  This change is also **backported** to: 0.8.4

  참고: [#1443](https://www.sqlalchemy.org/trac/ticket/1443)
- **[sql] [feature]**

  [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소는 이제 ORM 엔티티를 작업 대상 테이블로 해석합니다. 예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import insert, update, delete

  ins = insert(SomeMappedClass).values(x=5)

  del_ = delete(SomeMappedClass).where(SomeMappedClass.id == 5)

  upd = update(SomeMappedClass).where(SomeMappedClass.id == 5).values(name="ed")
  ```

  This change is also **backported** to: 0.8.3
- **[sql] [feature] [mysql] [postgresql]**

  이제 PostgreSQL 및 MySQL 방언은 ON UPDATE, ON DELETE를 포함한 외래 키 옵션의 리플렉션/검사를 지원합니다. PostgreSQL은 MATCH, DEFERRABLE, INITIALLY도 리플렉션합니다. ijl님 제공.

  참고: [#2183](https://www.sqlalchemy.org/trac/ticket/2183)
- **[sql] [feature]**

  ”null” 타입(예: 타입이 지정되지 않음)인 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소는 이제 타입이 지정된 표현식에서 사용될 때 복사되며, 새 복사본에는 비교되는 열의 실제 타입이 할당됩니다. 이전에는 이 로직이 주어진 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 자체에 대해 이루어졌습니다. 추가로, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소의 [`ValuesBase.values()`](../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values")에 전달된 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소에 대해서도 이제 구성 요소의 컴파일 단계에서 비슷한 과정이 이루어집니다.

  이 두 가지는 모두 일부 사용 방식에 영향을 줄 수 있는 미묘한 동작 변경입니다.

  더 보기

  [타입이 없는 bindparam() 구성 요소가 타입을 사용할 수 있을 때 복사를 통해 업그레이드됨](migration_09.md#migration-2850)

  참고: [#2850](https://www.sqlalchemy.org/trac/ticket/2850)
- **[sql] [feature]**

  특히 결합 연산과 관련하여 `None` [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 같은 특수 기호의 표현식 처리를 전면 개편했습니다. 여기에는 결합 연산에서 NULL 렌더링의 일관성, 불리언 상수를 포함하는 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 및 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 표현식의 “단락(short-circuiting)” 처리, 그리고 `true`/`false` 상수가 없는 백엔드에서 불리언 상수와 표현식을 “1” 또는 “0”과 비교하는 형태로 렌더링하는 것이 포함됩니다.

  더 보기

  [불리언 상수, NULL 상수, 결합 연산의 렌더링 개선](migration_09.md#migration-2804)

  참고: [#2734](https://www.sqlalchemy.org/trac/ticket/2734), [#2804](https://www.sqlalchemy.org/trac/ticket/2804), [#2823](https://www.sqlalchemy.org/trac/ticket/2823)
- **[sql] [feature]**

  타입 시스템은 이제 “리터럴 바인드” 값을 렌더링하는 작업을 처리합니다. 이는 보통은 바인드 매개변수이지만 컨텍스트 때문에 문자열로 렌더링되어야 하는 값으로, 일반적으로 CHECK 제약 조건이나 인덱스 같은 DDL 구성 요소 안에서 쓰입니다([#2742](https://www.sqlalchemy.org/trac/ticket/2742)부터 “리터럴 바인드” 값이 DDL에서 사용된다는 점에 유의하세요). 새 메서드 [`TypeEngine.literal_processor()`](../core/type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")가 기반 역할을 하며, 네이티브 리터럴 렌더링 메서드를 래핑할 수 있도록 [`TypeDecorator.process_literal_param()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")이 추가되었습니다.

  더 보기

  [타입 시스템이 이제 “리터럴 바인드” 값의 렌더링을 처리함](migration_09.md#change-2838)

  참고: [#2838](https://www.sqlalchemy.org/trac/ticket/2838)
- **[sql] [feature]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드는 이제 열, 제약 조건, 외래 키 등을 포함한 구조 안의 모든 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에서 모든 [`SchemaItem.info`](../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info") 딕셔너리의 복사본을 만듭니다. 이 딕셔너리는 복사본이므로 원래 딕셔너리와 독립적입니다. 이전에는 이 작업에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `.info` 딕셔너리만 전달되었으며, 복사되지 않고 그대로 연결되기만 했습니다.

  참고: [#2716](https://www.sqlalchemy.org/trac/ticket/2716)
- **[sql] [feature]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `default` 인수는 이제 독립 함수 외에 클래스나 객체 메서드도 인수로 받아들입니다. “context” 인수를 받는지 여부를 제대로 감지합니다.
- **[sql] [feature]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소에 새 메서드 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")를 추가했습니다. 열 목록과 selectable이 주어지면 `INSERT INTO (table) (columns) SELECT ..`를 렌더링합니다. 이 기능은 0.9의 일부로 소개되지만 0.8.3에도 백포트되었습니다.

  더 보기

  [SELECT로부터의 INSERT](migration_09.md#feature-722)

  참고: [#722](https://www.sqlalchemy.org/trac/ticket/722)
- **[sql] [feature]**

  `None` 및 불리언 타입에 `==` 또는 `!=`를 사용하는 비교가 `IS` 표현식을 생성할지, 바인드 매개변수가 있는 일반 동등 표현식을 생성할지를 더 쉽게 제어할 수 있도록, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 [`TypeDecorator.coerce_to_is_types`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.coerce_to_is_types "sqlalchemy.types.TypeDecorator.coerce_to_is_types")라는 새 어트리뷰트를 제공했습니다.

  참고: [#2734](https://www.sqlalchemy.org/trac/ticket/2734), [#2744](https://www.sqlalchemy.org/trac/ticket/2744)
- **[sql] [feature]**

  [`label()`](../core/sqlelement.md#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label") 구성 요소는 이제 해당 레이블이 select의 열 절에서도 참조되는 경우, 전체 표현식을 다시 쓰는 대신 `ORDER BY` 절에서 자신의 이름만으로 렌더링됩니다. 이렇게 하면 데이터베이스가 서로 다른 두 컨텍스트에서 같은 표현식의 평가를 최적화할 가능성이 커집니다.

  더 보기

  [Label 구성 요소가 이제 ORDER BY에서 이름만으로 렌더링될 수 있음](migration_09.md#migration-1068)

  참고: [#1068](https://www.sqlalchemy.org/trac/ticket/1068)
- **[sql] [bug]**

  CTE가 여러 FROM 절에서 참조될 때 이름이 제대로 인용되지 않을 수 있던, 0.7.9부터 존재한 회귀를 수정했습니다.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2801](https://www.sqlalchemy.org/trac/ticket/2801)
- **[sql] [bug] [cte]**

  CTE가 `alias()` 구성 요소로만 사용된 경우 WITH 키워드를 사용해 렌더링되지 않던 공통 테이블 표현식(CTE) 시스템의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2783](https://www.sqlalchemy.org/trac/ticket/2783)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 “quote” 플래그가 전파되지 않던 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") DDL의 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2784](https://www.sqlalchemy.org/trac/ticket/2784)
- **[sql] [bug]**

  [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")가 `__clause_element__()` 메서드가 있는 ORM 요소를 제대로 해석하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2849](https://www.sqlalchemy.org/trac/ticket/2849)
- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입은 이제 “네이티브가 아닌” 타입의 CHECK 제약 조건을 생성할 때 사용 중인 사용자 정의(예: TypeDecorator) 타입을 우회합니다. CHECK 안의 표현식은 “데코레이트된” 값이 아니라 “impl” 값에 대한 것이므로, 사용자 정의 타입이 그 표현식에 관여하지 않도록 하기 위한 것입니다.

  This change is also **backported** to: 0.8.3

  참고: [#2842](https://www.sqlalchemy.org/trac/ticket/2842)
- **[sql] [bug]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 `unique`를 지정하지 않은(기본값이 `None`인) [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 생성된 경우 `.unique` 플래그가 `None`이 될 수 있었습니다. 이제 이 플래그는 항상 `True` 또는 `False`입니다.

  This change is also **backported** to: 0.8.3

  참고: [#2825](https://www.sqlalchemy.org/trac/ticket/2825)
- **[sql] [bug]**

  CREATE INDEX 문 안에서 리터럴 SQL 표현식 값이 바인드 매개변수가 아니라 리터럴로 직접 렌더링되도록, 기본 컴파일러와 postgresql, mysql, mssql 컴파일러의 버그를 수정했습니다. 이는 제약 조건 같은 다른 DDL의 렌더링 방식도 변경합니다.

  This change is also **backported** to: 0.8.3

  참고: [#2742](https://www.sqlalchemy.org/trac/ticket/2742)
- **[sql] [bug]**

  일반적으로 제자리 변경을 통해 FROM 절에서 자기 자신을 참조하게 된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")는 재귀 오버플로를 일으키는 대신 유용한 정보를 담은 오류 메시지를 발생시킵니다.

  This change is also **backported** to: 0.8.3

  참고: [#2815](https://www.sqlalchemy.org/trac/ticket/2815)
- **[sql] [bug]**

  `column_reflect` 이벤트를 사용하여 들어오는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `.key`를 변경하면 기본 키 제약 조건, 인덱스, 외래 키 제약 조건이 올바르게 리플렉션되지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2811](https://www.sqlalchemy.org/trac/ticket/2811)
- **[sql] [bug]**

  0.8에서 추가된 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 연산자는 이제 빈 컬렉션에 사용될 때 “IN”이 반환하는 표현식의 부정을 제대로 생성합니다.

  This change is also **backported** to: 0.8.3
- **[sql] [bug] [postgresql]**

  `select()` 구성 요소의 `.c` 컬렉션을 참조할 때 표현식 시스템이 일부 표현식의 `str()` 형식에 의존하지만, 요소가 방언별 컴파일 구성 요소(특히 PostgreSQL `ARRAY` 요소에 사용되는 `__getitem__()` 연산자)에 의존하기 때문에 `str()` 형식을 사용할 수 없던 버그를 수정했습니다. 이 수정은 또한 컴파일러가 컴파일 방법을 모르는 것을 컴파일하도록 요청받은 경우 발생하는 새 예외 클래스 [`UnsupportedCompilationError`](../core/exceptions.md#sqlalchemy.exc.UnsupportedCompilationError "sqlalchemy.exc.UnsupportedCompilationError")를 추가합니다.

  This change is also **backported** to: 0.8.3

  참고: [#2780](https://www.sqlalchemy.org/trac/ticket/2780)
- **[sql] [bug]**

  0.8.0에서 처음 도입된 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 상관(correlation) 동작에 대한 여러 수정입니다:

  - FROM 항목이 이 SELECT를 둘러싼 SELECT를 다시 둘러싼 바깥 SELECT로 상관되어야 하는 사용 사례를 충족하기 위해, 이제 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")를 통해 명시적 상관이 설정된 경우 상관이 여러 단계에 걸쳐 동작합니다. 단, 대상 select는 단순히 중첩된 FROM 절이 아니라 WHERE/ORDER BY/열 절에 포함된 체인 어딘가에 있어야 합니다. 이로써 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")는 새로운 “스마트” 상관을 유지하면서도 다시 0.7의 동작과 더 호환되게 동작합니다.
  - 명시적 상관을 사용하지 않으면, 일반적인 “암시적” 상관은 0.7 애플리케이션과의 호환성을 극대화하기 위해 바로 바깥의 SELECT로만 동작을 제한하며, 이 경우 중첩된 FROM에 걸친 상관도 방지하여 0.8.0/0.8.1과의 호환성을 유지합니다.
  - [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드는 모든 경우에 주어진 FROM 절의 상관을 방지하지는 못했고, (0.7의 동작에 더 가깝게) FROM 절이 완전히 잘못 생략되게 하기도 했습니다. 이 문제가 수정되었습니다.
  - select.correlate_except(None)을 호출하면 예상대로 모든 FROM 절이 상관에 들어갑니다.

  This change is also **backported** to: 0.8.2

  참고: [#2668](https://www.sqlalchemy.org/trac/ticket/2668), [#2746](https://www.sqlalchemy.org/trac/ticket/2746)
- **[sql] [bug]**

  테이블 “B”로 향하는 외래 키 경로가 여러 개인 테이블 “A”의 select()를 그 테이블 “B”에 조인할 때, 테이블 “A”를 “B”에 직접 조인하면 보고되는 “모호한 조인 조건” 오류를 발생시키지 못하고 대신 여러 기준이 있는 조인 조건을 생성하던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2738](https://www.sqlalchemy.org/trac/ticket/2738)
- **[sql] [bug] [reflection]**

  원격 스키마와 로컬 스키마에 걸쳐 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 사용할 때, 두 스키마에 같은 이름의 테이블이 있으면 잘못된 결과가 생성될 수 있던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2728](https://www.sqlalchemy.org/trac/ticket/2728)
- **[sql] [bug]**

  기반 [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators") 클래스에서 “구현되지 않음” `__iter__()` 호출을 제거했습니다. 이는 사용자 정의 연산자에 `__getitem__()` 메서드도 구현한 다음 그 객체에 잘못 `list()`를 호출할 때 메모리가 계속 늘어나는 무한 루프를 방지하기 위해 0.8.0에서 도입되었지만, 열 요소가 실제로는 순회하려 하면 오류를 던지는데도 자신이 이터러블 타입이라고 보고하게 만드는 결과를 낳았습니다. 여기에서 양쪽을 모두 만족시킬 방법은 사실상 없으므로 Python 모범 사례를 따릅니다. 사용자 정의 연산자에 `__getitem__()`을 구현할 때는 주의하세요!

  This change is also **backported** to: 0.8.2

  참고: [#2726](https://www.sqlalchemy.org/trac/ticket/2726)
- **[sql] [bug]**

  ”attach” 이벤트가 호출되기 전에 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 “name” 어트리뷰트가 설정되므로, 연결(attachment) 이벤트를 사용하여 부모 테이블 및/또는 열을 기반으로 인덱스의 이름을 동적으로 생성할 수 있습니다.

  참고: [#2835](https://www.sqlalchemy.org/trac/ticket/2835)
- **[sql] [bug]**

  잘못된 키워드 인수 “schema”가 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에서 제거되었습니다. 이는 아무 일도 하지 않는, 실수로 들어간 커밋이었습니다. 0.8.3에서는 이 키워드 인수를 사용하면 경고가 발생합니다.

  참고: [#2831](https://www.sqlalchemy.org/trac/ticket/2831)
- **[sql] [bug]**

  ”따옴표로 묶인” 식별자를 처리하는 방식을 재작업했습니다. 여기저기 전달되는 다양한 `quote=True` 플래그에 의존하는 대신, 이 플래그들은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 등 일반적인 스키마 구성 요소에 전달되는 시점에 따옴표 정보가 포함된 풍부한 문자열 객체로 변환됩니다. 이는 `Engine.has_table()`과 관련 메서드처럼 “quote” 플래그를 올바르게 존중하지 않던 여러 메서드의 문제를 해결합니다. [`quoted_name`](../core/sqlelement.md#sqlalchemy.sql.expression.quoted_name "sqlalchemy.sql.expression.quoted_name") 객체는 필요하면 명시적으로도 사용할 수 있는 문자열 서브클래스입니다. 이 객체는 전달된 따옴표 기본 설정을 유지하며, Oracle, Firebird, DB2처럼 대문자 기호를 표준으로 삼는 방언이 수행하는 “이름 정규화”도 우회합니다. 결과적으로 “대문자” 백엔드는 이제 소문자로 따옴표 처리된 이름이나 새 예약어처럼 강제로 따옴표가 지정된 이름을 다룰 수 있습니다.

  더 보기

  [스키마 식별자가 이제 자체 따옴표 정보를 함께 가지고 다님](migration_09.md#change-2812)

  참고: [#2812](https://www.sqlalchemy.org/trac/ticket/2812)
- **[sql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")으로 해석하는 과정이 가능한 한 즉시 이루어지도록 재작업되었습니다. 조인이 처음 구성될 때 등을 기다리는 대신, 대상 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 이 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 같은 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연관되는 순간을 기준으로 합니다. 이는 다른 개선 사항과 함께 일부 외래 키 구성 문제를 더 일찍 감지할 수 있게 합니다. 여기에는 타입 전파 시스템의 재작업도 포함되어, 이제 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 통해 다른 열을 참조하는 모든 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입을 `None`으로 설정해도 신뢰할 수 있습니다. 타입은 해당 다른 열이 연관되는 즉시 대상 열에서 복사되며, 이제 복합 외래 키에서도 동작합니다.

  더 보기

  [열이 ForeignKey를 통해 참조하는 열에서 타입을 안정적으로 가져올 수 있음](migration_09.md#migration-1765)

  참고: [#1765](https://www.sqlalchemy.org/trac/ticket/1765)

### postgresql

- **[postgresql] [feature]**

  PostgreSQL 9.2 범위 타입에 대한 지원이 추가되었습니다. 현재는 타입 변환이 제공되지 않으므로, 지금은 문자열이나 psycopg2 2.5 범위 확장 타입을 직접 사용합니다. 패치는 Chris Withers님 제공.

  This change is also **backported** to: 0.8.2
- **[postgresql] [feature]**

  psycopg2 DBAPI를 사용할 때 “AUTOCOMMIT” 격리 지원을 추가했습니다. 이 키워드는 `isolation_level` 실행 옵션을 통해 사용할 수 있습니다. 패치는 Roman Podolyaka님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2072](https://www.sqlalchemy.org/trac/ticket/2072)
- **[postgresql] [feature]**

  PostgreSQL 9.2 이상 버전이라는 서버 버전 감지를 기반으로, 기본 키 자동 증가 열에 [`SmallInteger`](../core/type_basics.md#sqlalchemy.types.SmallInteger "sqlalchemy.types.SmallInteger") 타입이 사용될 때 `SMALLSERIAL`을 렌더링하는 지원을 추가했습니다.

  참고: [#2840](https://www.sqlalchemy.org/trac/ticket/2840)
- **[postgresql] [bug]**

  열의 서버 기본값 리플렉션에서 128자 잘라내기를 제거했습니다. 이 코드는 원래 가독성을 위해 문자열을 잘라 내던 PG 시스템 뷰에서 온 것이었습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2844](https://www.sqlalchemy.org/trac/ticket/2844)
- **[postgresql] [bug]**

  CREATE INDEX 문의 열 목록에 렌더링되는 복합 SQL 표현식에 괄호가 적용됩니다.

  This change is also **backported** to: 0.8.3

  참고: [#2742](https://www.sqlalchemy.org/trac/ticket/2742)
- **[postgresql] [bug]**

  ”PostgreSQL” 또는 “EnterpriseDB”라는 단어 앞에 접두사가 있는 PostgreSQL 버전 문자열이 파싱되지 않던 버그를 수정했습니다. Scott Schaefer님 제공.

  This change is also **backported** to: 0.8.3

  참고: [#2819](https://www.sqlalchemy.org/trac/ticket/2819)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 [`extract()`](../core/sqlelement.md#sqlalchemy.sql.expression.extract "sqlalchemy.sql.expression.extract")의 동작이, 주어진 표현식에 하드코딩된 `::timestamp` 또는 비슷한 캐스트를 더 이상 주입하지 않도록 단순화되었습니다. 이 캐스트는 시간대 인식 datetime 같은 타입을 방해했으며, 최신 버전의 psycopg2에서는 전혀 필요하지 않은 것으로 보입니다.

  This change is also **backported** to: 0.8.2

  참고: [#2740](https://www.sqlalchemy.org/trac/ticket/2740)
- **[postgresql] [bug]**

  ”네이티브가 아닌”(즉, psycopg2가 아닌) 방식으로 HSTORE 데이터를 변환할 때, 백슬래시로 처리된 따옴표를 포함하는 키/값이 올바르게 이스케이프되지 않던 HSTORE 타입의 버그를 수정했습니다. 패치는 Ryan Kelly님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2766](https://www.sqlalchemy.org/trac/ticket/2766)
- **[postgresql] [bug]**

  다중 열 PostgreSQL 인덱스의 열 순서가 잘못된 순서로 리플렉션되던 버그를 수정했습니다. Roman Podolyaka님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2767](https://www.sqlalchemy.org/trac/ticket/2767)

### mysql

- **[mysql] [feature]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 함께 사용하는 `mysql_length` 매개변수를 이제 복합 인덱스에 사용할 수 있도록 열 이름/길이의 딕셔너리로 전달할 수 있습니다. 패치를 제공해 주신 Roman Podolyaka님께 깊이 감사드립니다.

  This change is also **backported** to: 0.8.2

  참고: [#2704](https://www.sqlalchemy.org/trac/ticket/2704)
- **[mysql] [feature]**

  MySQL [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 타입은 이제 [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM")과 같은 자동 따옴표 동작을 갖춥니다. 값을 설정할 때 따옴표가 필요하지 않지만, 따옴표가 있으면 자동으로 감지하고 경고를 내보냅니다. 이는 SET 타입이 따옴표와 함께 렌더링되지 않는 Alembic에도 도움이 됩니다.

  참고: [#2817](https://www.sqlalchemy.org/trac/ticket/2817)
- **[mysql] [bug]**

  버전 5.5, 5.6의 MySQL 예약어를 업데이트했습니다. Hanno Schlichting님 제공.

  This change is also **backported** to: 0.8.3, 0.7.11

  참고: [#2791](https://www.sqlalchemy.org/trac/ticket/2791)
- **[mysql] [bug]**

  [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 `deferrable` 키워드가 MySQL 백엔드에서 조용히 무시되도록 한 [#2721](https://www.sqlalchemy.org/trac/ticket/2721)의 변경은 0.9부터 되돌려집니다. 이 키워드는 이제 다시 렌더링되며, MySQL이 이해하지 못하므로 MySQL에서 오류를 발생시킵니다. `initially` 키워드에도 같은 동작이 적용됩니다. 0.8에서는 이 키워드들이 계속 무시되지만 경고가 발생합니다. 추가로, `match` 키워드는 이제 0.9에서 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시키고 0.8에서는 경고를 내보냅니다. 이 키워드는 MySQL에서 조용히 무시될 뿐만 아니라 ON UPDATE/ON DELETE 옵션도 망가뜨립니다.

  MySQL에서 렌더링되지 않거나 다르게 렌더링되는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 사용하려면 사용자 정의 컴파일 옵션을 사용하세요. 이 사용법의 예제가 문서에 추가되었습니다. [MySQL / MariaDB 외래 키](../dialects/mysql.md#mysql-foreign-keys)를 참고하세요.

  This change is also **backported** to: 0.8.3

  참고: [#2721](https://www.sqlalchemy.org/trac/ticket/2721), [#2839](https://www.sqlalchemy.org/trac/ticket/2839)
- **[mysql] [bug]**

  MySQL-connector 방언은 이제 create_engine 쿼리 문자열의 옵션이 “buffered”와 “raise_on_warnings”를 포함하여 connect에 설정된 기본값을 재정의할 수 있게 합니다.

  This change is also **backported** to: 0.8.3

  참고: [#2515](https://www.sqlalchemy.org/trac/ticket/2515)
- **[mysql] [bug]**

  보조 테이블이 자체 바인드 매개변수를 가진 SELECT인 다중 테이블 UPDATE를 사용할 때, MySQL의 특수 구문을 사용하면 바인드 매개변수의 위치가 문 자체와 비교하여 뒤바뀌던 버그를 수정했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2768](https://www.sqlalchemy.org/trac/ticket/2768)
- **[mysql] [bug]**

  `rdbms_mysqldb` DBAPI를 사용해야 하는 이른바 “개발” 모드를 감지하기 위해 `mysql+gaerdbms` 방언에 또 다른 조건을 추가했습니다. 패치는 Brett Slatkin님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2715](https://www.sqlalchemy.org/trac/ticket/2715)
- **[mysql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 `deferrable` 키워드 인수는 MySQL 방언에서 `DEFERRABLE` 키워드를 렌더링하지 않습니다. 지연할 수 없는 외래 키는 지연 가능한 외래 키와 매우 다르게 동작하므로 오랫동안 이를 그대로 두었지만, 일부 환경에서는 MySQL의 FK를 아예 비활성화하므로 여기에서는 덜 엄격하게 처리하기로 했습니다.

  This change is also **backported** to: 0.8.2

  참고: [#2721](https://www.sqlalchemy.org/trac/ticket/2721)
- **[mysql] [bug]**

  리플렉션에서 MySQL 외래 키 옵션의 파싱을 수정하고 테스트했습니다. 이는 ON UPDATE/ON DELETE cascade 같은 외래 키 옵션의 리플렉션을 지원하기 시작한 [#2183](https://www.sqlalchemy.org/trac/ticket/2183)의 작업을 보완합니다.

  참고: [#2839](https://www.sqlalchemy.org/trac/ticket/2839)
- **[mysql] [bug]**

  0.6.5 버전을 지원하는 등 cymysql 드라이버에 대한 지원을 개선했습니다. Hajime Nakagami님 제공.

### sqlite

- **[sqlite] [bug]**

  새로 추가된 SQLite DATETIME 인수 storage_format과 regexp는 완전히 올바르게 구현되지 않았던 것으로 보입니다. 인수가 받아들여지기는 했지만 실제로는 아무 효과가 없었으며, 이 문제가 수정되었습니다.

  This change is also **backported** to: 0.8.3

  참고: [#2781](https://www.sqlalchemy.org/trac/ticket/2781)
- **[sqlite] [bug]**

  SQLite 방언이 리플렉션할 수 있는 타입 이름 목록에 [`sqlalchemy.types.BIGINT`](../core/type_basics.md#sqlalchemy.types.BIGINT "sqlalchemy.types.BIGINT")를 추가했습니다. Russell Stuart님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2764](https://www.sqlalchemy.org/trac/ticket/2764)

### mssql

- **[mssql] [bug]**

  SQL Server 2000에서 정보 스키마를 조회할 때, 드라이버 문제를 돕기 위해 0.8.1에서 추가되었지만 2000과 호환되지 않는 것으로 보이는 CAST 호출을 제거했습니다. SQL Server 2005 이상에서는 CAST가 그대로 유지됩니다.

  This change is also **backported** to: 0.8.2

  참고: [#2747](https://www.sqlalchemy.org/trac/ticket/2747)
- **[mssql] [bug] [pyodbc]**

  문이 올바르게 전달되도록 하는 것을 포함하여, Python 3 + pyodbc 환경의 MSSQL을 수정했습니다.

  참고: [#2355](https://www.sqlalchemy.org/trac/ticket/2355)

### oracle

- **[oracle] [feature] [py3k]**

  cx_oracle을 사용하는 Oracle 단위 테스트가 이제 Python 3에서 모두 통과합니다.
- **[oracle] [bug]**

  동의어(synonym)와 테이블이 서로 다른 원격 스키마에 있으면 동의어를 사용하는 Oracle 테이블 리플렉션이 실패하던 버그를 수정했습니다. 수정 패치는 Kyle Derr님 제공.

  This change is also **backported** to: 0.8.3

  참고: [#2853](https://www.sqlalchemy.org/trac/ticket/2853)

### misc

- **[feature]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 새 플래그 `system=True`를 추가했습니다. 이 플래그는 열을 (PostgreSQL `oid`나 `xmin`처럼) 데이터베이스가 자동으로 존재하게 만드는 “시스템” 열로 표시합니다. 이 열은 `CREATE TABLE` 문에서 생략되지만 그 외에는 쿼리에 사용할 수 있습니다. 추가로, `None`을 반환하는 규칙을 만들어 [`CreateColumn`](../core/ddl.md#sqlalchemy.schema.CreateColumn "sqlalchemy.schema.CreateColumn") 구성 요소를 열을 건너뛸 수 있는 사용자 정의 컴파일 규칙에 적용할 수 있습니다.

  This change is also **backported** to: 0.8.3
- **[feature] [firebird]**

  kinterbasdb 및 fdb 방언에 새 플래그 `retaining=True`를 추가했습니다. 이 플래그는 DBAPI 연결의 `commit()` 및 `rollback()` 메서드에 전달되는 `retaining` 플래그의 값을 제어합니다. 과거 버전과의 관계를 고려하여 이 플래그의 기본값은 0.8.2에서 `True`이지만, 0.9.0b1에서는 기본값이 `False`입니다.

  This change is also **backported** to: 0.8.2

  참고: [#2763](https://www.sqlalchemy.org/trac/ticket/2763)
- **[feature] [core]**

  [`UpdateBase.returning()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")의 새 변형인 `ValuesBase.return_defaults()`를 추가했습니다. 이를 사용하면 새로 생성된 기본 키 값을 효율적으로 가져오는 데 쓰이는 컴파일러의 일반적인 “암시적 반환” 기능을 방해하지 않고, 문의 RETURNING 절에 임의의 열을 추가할 수 있습니다. 이를 지원하는 백엔드에서는 가져온 모든 값의 딕셔너리가 `ResultProxy.returned_defaults`에 있습니다.

  참고: [#2793](https://www.sqlalchemy.org/trac/ticket/2793)
- **[feature] [pool]**

  ”rollback-on-return”과 덜 사용되는 “commit-on-return”에 대한 풀 로깅을 추가했습니다. 이는 풀의 나머지 “debug” 로깅과 함께 활성화됩니다.

  참고: [#2752](https://www.sqlalchemy.org/trac/ticket/2752)
- **[feature] [firebird]**

  Firebird 프로젝트가 `fdb`를 공식 Python 드라이버로 게시함에 따라, 방언 한정자 없이(즉 `firebird://`로) 지정하면 이제 `fdb` 방언이 기본 방언입니다.

  참고: [#2504](https://www.sqlalchemy.org/trac/ticket/2504)
- **[bug] [firebird]**

  Firebird 타입 LONG과 INT64를 리플렉션할 때의 타입 조회가 수정되어, LONG은 INTEGER로, INT64는 BIGINT로 처리됩니다. 단, 타입에 “정밀도(precision)”가 있으면 NUMERIC으로 처리됩니다. 패치는 Russell Stuart님 제공.

  This change is also **backported** to: 0.8.2

  참고: [#2757](https://www.sqlalchemy.org/trac/ticket/2757)
- **[bug] [ext]**

  복합 타입이 클래스 대신 함수로 설정된 경우, mutable 확장이 해당 열이 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")인지(실제로는 아닙니다) 검사하려 할 때 문제를 일으키던 버그를 수정했습니다. asldevi님 제공.

  This change is also **backported** to: 0.8.2
- **[requirements]**

  이제 단위 테스트 스위트를 실행하려면 Python [mock](https://pypi.org/project/mock) 라이브러리가 필요합니다. Python 3.3부터 표준 라이브러리에 포함되어 있지만, 이전 Python 설치에서 단위 테스트를 실행하거나 외부 방언을 위한 `sqlalchemy.testing` 패키지를 사용하려면 이를 설치해야 합니다.

  This change is also **backported** to: 0.8.2
