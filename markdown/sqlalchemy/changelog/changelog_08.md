<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_08.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.8 변경 이력

## 0.8.7

릴리스: July 22, 2014

### orm

- **[orm] [bug]**

  다형성 로딩과 함께 다형성 서브클래스 경계를 가로지르는 긴 즉시 로딩 체인이 체인에서 서브클래스 연결을 찾지 못하고, [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")에 프로퍼티 이름이 없다는 오류를 내던 서브쿼리 즉시 로딩의 버그를 수정했습니다.

  참고: [#3055](https://www.sqlalchemy.org/trac/ticket/3055)
- **[orm] [bug]**

  사용자 오류로 인해 매퍼 구성 중에 발생해야 할 AttributeError나 KeyError를 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 함수가 가리던 ORM 버그를 수정했습니다. attribute/keyerror의 포착이 구성 단계를 포함하지 않도록 더 구체적으로 바뀌었습니다.

  참고: [#3047](https://www.sqlalchemy.org/trac/ticket/3047)

### sql

- **[sql] [bug]**

  타입을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 직접 연관시키면 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 (생성 이벤트 같은) 이벤트가 발생할 때 멈춤 현상이 생기던, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 및 다른 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 서브클래스의 버그를 수정했습니다.

  참고: [#3124](https://www.sqlalchemy.org/trac/ticket/3124)
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 variant와 함께 사용하면 비교 연산자를 사용할 때 MRO 오류로 실패하던, 사용자 정의 연산자와 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 결합한 시스템의 버그를 수정했습니다.

  참고: [#3102](https://www.sqlalchemy.org/trac/ticket/3102)
- **[sql] [bug]**

  UNION에서 선택하면 union이 익명(예: 레이블이 없는) 서브쿼리로 감싸지던 INSERT..FROM SELECT 구성 요소의 버그를 수정했습니다.

  참고: [#3044](https://www.sqlalchemy.org/trac/ticket/3044)
- **[sql] [bug]**

  빈 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")나 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 또는 다른 빈 표현식을 적용하면 [`Table.update()`](../core/metadata.md#sqlalchemy.schema.Table.update "sqlalchemy.schema.Table.update")와 [`Table.delete()`](../core/metadata.md#sqlalchemy.schema.Table.delete "sqlalchemy.schema.Table.delete")가 빈 WHERE 절을 생성하던 버그를 수정했습니다. 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 동작과 일관됩니다.

  참고: [#3045](https://www.sqlalchemy.org/trac/ticket/3045)

### postgresql

- **[postgresql] [bug]**

  PG [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입에 `hashable=False` 플래그를 추가했습니다. 이는 열과 엔티티가 섞인 목록에서 ORM 매핑된 HSTORE 열을 요청할 때, ORM이 해당 열을 “해시”하려는 시도를 건너뛸 수 있게 하는 데 필요합니다. 패치는 Gunnlaugur Þór Briem님 제공.

  참고: [#3053](https://www.sqlalchemy.org/trac/ticket/3053)
- **[postgresql] [bug]**

  새 “연결 끊김” 메시지 “connection has been closed unexpectedly”를 추가했습니다. 이는 더 새로운 버전의 SSL과 관련된 것으로 보입니다. Antti Haapala님이 풀 리퀘스트를 제공했습니다.

### mysql

- **[mysql] [bug]**

  MySQL 오류 2014 “commands out of sync”는 최신 MySQL-Python 버전에서 OperationalError가 아니라 ProgrammingError로 발생하는 것으로 보입니다. “연결 끊김 여부”를 테스트하는 모든 MySQL 오류 코드는 이제 어느 쪽이든 OperationalError와 ProgrammingError 안에서 모두 검사됩니다.

  참고: [#3101](https://www.sqlalchemy.org/trac/ticket/3101)
- **[mysql] [bug]**

  인덱스의 `mysql_length` 매개변수에 추가된 열 이름이 인식되려면, 따옴표 처리된 이름에 대해 같은 따옴표가 있어야 하던 버그를 수정했습니다. 이 수정은 따옴표를 선택 사항으로 만들면서도, 우회 방법을 사용하는 사람들과의 하위 호환성을 위해 이전 동작도 제공합니다.

  참고: [#3085](https://www.sqlalchemy.org/trac/ticket/3085)
- **[mysql] [bug]**

  인덱스가 등호를 사용하는 KEY_BLOCK_SIZE를 포함하는 테이블의 리플렉션 지원을 추가했습니다. Sean McGivern님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  유니코드 문을 지원하지 않는 pyodbc + unix + py2k 같은 드라이버에서 비 ASCII 테이블 식별자를 지원하기 위해, 명시적 INSERT를 IDENTITY 열에 넣을 때 작동하는 “SET IDENTITY_INSERT” 문에 문 인코딩을 추가했습니다.
- **[mssql] [bug]**

  SQL Server pyodbc 방언에서 `description_encoding` 방언 매개변수의 구현을 바로잡았습니다. 이 매개변수가 명시적으로 설정되지 않으면, 다른 인코딩의 이름을 포함하는 결과 집합의 경우 cursor.description이 올바르게 파싱되지 못했습니다. 앞으로는 이 매개변수가 필요하지 않을 것입니다.

  참고: [#3091](https://www.sqlalchemy.org/trac/ticket/3091)

### misc

- **[bug] [declarative]**

  `__mapper_args__` 딕셔너리는 접근될 때 declarative 믹스인 또는 추상 클래스에서 복사되므로, declarative 자체가 이 딕셔너리를 수정해도 다른 매핑의 딕셔너리와 충돌하지 않습니다. 이 딕셔너리는 `version_id_col` 및 `polymorphic_on` 인수와 관련하여 수정되며, 그 안의 열이 로컬 클래스/테이블에 공식적으로 매핑된 열로 교체됩니다.

  참고: [#3062](https://www.sqlalchemy.org/trac/ticket/3062)
- **[bug] [ext]**

  [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 `setdefault()` 딕셔너리 작업에 대한 변경 이벤트를 보고하지 않던 mutable 확장의 버그를 수정했습니다.

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)
- **[bug] [ext]**

  [`MutableDict.setdefault()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict.setdefault "sqlalchemy.ext.mutable.MutableDict.setdefault")가 기존 값이나 새 값을 반환하지 않던 버그를 수정했습니다(이 버그는 어떤 0.8 버전에도 릴리스되지 않았습니다). Thomas Hervé님이 풀 리퀘스트를 제공했습니다.

  참고: [#3051](https://www.sqlalchemy.org/trac/ticket/3051), [#3093](https://www.sqlalchemy.org/trac/ticket/3093)

## 0.8.6

릴리스: March 28, 2014

### general

- **[general] [bug]**

  향후 setuptools에서 `setuptools.Feature` 확장이 제거될 가능성을 지원하도록 `setup.py` 파일을 조정했습니다. 이 키워드가 없더라도 distutils로 대체되지 않고 setuptools로 설치가 성공합니다. 이제 DISABLE_SQLALCHEMY_CEXT 환경 변수를 설정하여 C 확장 빌드를 비활성화할 수도 있습니다. 이 변수는 setuptools를 사용할 수 있는지 여부와 관계없이 동작합니다.

  참고: [#2986](https://www.sqlalchemy.org/trac/ticket/2986)

### orm

- **[orm] [bug]**

  객체의 기본 키를 변경한 다음 DELETE 대상으로 표시하면 DELETE할 올바른 행을 대상으로 지정하지 못하던 ORM 버그를 수정했습니다.

  참고: [#3006](https://www.sqlalchemy.org/trac/ticket/3006)
- **[orm] [bug]**

  [#2818](https://www.sqlalchemy.org/trac/ticket/2818)의 결과로, 다른 엔티티 없이 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 항목만 있는 쿼리에서 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists")가 동작하지 않던 0.8.3의 회귀를 수정했습니다.

  참고: [#2995](https://www.sqlalchemy.org/trac/ticket/2995)
- **[orm] [bug]**

  [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column")처럼 selectable이 아닌 대상에 대해 query()를 만든 다음 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하려고 할 때, “왼쪽”이 `None`으로 결정되어 실패하면서 발생하던 오류 메시지를 개선했습니다. 이 조건은 이제 명시적으로 감지됩니다.
- **[orm] [bug]**

  `sqlalchemy.orm.interfaces.__all__`에서 오래된 이름을 제거하고 현재 이름으로 갱신하여, 이 모듈에서 `import *`가 다시 동작하도록 했습니다.

  참고: [#2975](https://www.sqlalchemy.org/trac/ticket/2975)

### sql

- **[sql] [bug]**

  사실상 첫 번째 SQL 표현식의 “타입”이 비교되는 튜플 값에 “비교 타입”으로 적용되던 [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 구성 요소의 버그를 수정했습니다. 이로 인해 일부 경우 부적절한 “타입 강제 변환”이 발생했습니다. 예를 들어 String과 Binary 값이 섞인 튜플이, 왼쪽에서는 Binary가 아닌데도 대상 값을 부적절하게 Binary로 강제 변환했습니다. [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")은 이제 값 목록 안에 이질적인 타입이 있을 것으로 기대합니다.

  참고: [#2977](https://www.sqlalchemy.org/trac/ticket/2977)

### postgresql

- **[postgresql] [feature]**

  psycopg2 2.0.9부터 지원되는 것으로 보이므로 psycopg2 DBAPI에 대해 “정상적인 다중 행 수” 검사를 활성화했습니다.
- **[postgresql] [bug]**

  8.1, 8.2 시리즈에 한정된 PostgreSQL 버전에서, 늘 문제가 되는 int2vector 타입과 관련하여 인덱스 리플렉션이 다시 깨지던, 0.8.5 / 0.9.3 릴리스의 호환성 강화로 인한 회귀를 수정했습니다. int2vector는 8.1부터 배열 연산을 지원하지만, varchar로의 CAST는 8.3부터만 지원하는 것으로 보입니다.

  참고: [#3000](https://www.sqlalchemy.org/trac/ticket/3000)

### misc

- **[bug] [ext]**

  어트리뷰트가 자기 자신으로 재할당된 경우 변경 이벤트가 전파되지 않던 mutable 확장과 [`flag_modified()`](../orm/session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified")의 버그를 수정했습니다.

  참고: [#2997](https://www.sqlalchemy.org/trac/ticket/2997)

## 0.8.5

릴리스: February 19, 2014

### orm

- **[orm] [bug]**

  기존 기준이 있는 쿼리에서 [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")을 호출하면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생하는데, 주어진 식별자가 식별자 맵에 이미 있을 때는 이 예외가 일관되게 발생하지 않던 버그를 수정했습니다.

  참고: [#2951](https://www.sqlalchemy.org/trac/ticket/2951)
- **[orm] [bug]**

  이터레이터 객체가 [`class_mapper()`](../orm/mapping_api.md#sqlalchemy.orm.class_mapper "sqlalchemy.orm.class_mapper") 등에 전달될 때, 문자열 포매팅에서 오류가 렌더링되지 못하던 오류 메시지를 수정했습니다. Kyle Stark님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  로딩 과정이 시작된 후에 쿼리가 실행되도록 보장하는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 전략을 조정했습니다. 이는 잘못된 시점의 다른 eager/noload 상황으로 인해 같은 어트리뷰트를 건드릴 수 있는 다른 로더보다 subqueryload가 우선하도록 하기 위한 것입니다.

  참고: [#2887](https://www.sqlalchemy.org/trac/ticket/2887)
- **[orm] [bug]**

  테이블에서 기반의 select/alias로 조인 테이블 상속을 사용하고 PK 열의 이름도 서로 다를 때 발생하던 버그를 수정했습니다. 영속성 시스템이 INSERT 시 기반 테이블의 기본 키 값을 상속된 테이블로 복사하지 못했습니다.

  참고: [#2885](https://www.sqlalchemy.org/trac/ticket/2885)
- **[orm] [bug]**

  전달된 열/어트리뷰트(이름)가 Column이나 매핑된 어트리뷰트로 해석되지 않을 때(예: 잘못된 튜플) [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")는 유용한 정보를 담은 오류 메시지를 발생시킵니다. 이전에는 unbound local 오류가 발생했습니다.

  참고: [#2889](https://www.sqlalchemy.org/trac/ticket/2889)

### engine

- **[engine] [bug] [pool]**

  [#2880](https://www.sqlalchemy.org/trac/ticket/2880)으로 인한 치명적인 회귀를 수정했습니다. 풀에서 연결을 동시에 반환할 수 있는 새로운 기능 때문에 “first_connect” 이벤트도 더 이상 동기화되지 않게 되어, 동시성이 아주 적은 상황에서도 방언이 잘못 구성되었습니다.

  참고: [#2880](https://www.sqlalchemy.org/trac/ticket/2880), [#2964](https://www.sqlalchemy.org/trac/ticket/2964)

### sql

- **[sql] [bug]**

  빈 리스트나 튜플로 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")를 호출하면 IndexError가 발생하던 버그를 수정했습니다. 이제 빈 딕셔너리의 경우와 마찬가지로 빈 insert 구성 요소를 생성합니다.

  참고: [#2944](https://www.sqlalchemy.org/trac/ticket/2944)
- **[sql] [bug]**

  [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입을 사용하는 열처럼 비교기에 `__getitem__()` 메서드가 포함된 열 표현식을 잘못 전달하면 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")이 무한 루프에 빠지던 버그를 수정했습니다.

  참고: [#2957](https://www.sqlalchemy.org/trac/ticket/2957)
- **[sql] [bug]**

  Sequence가 있지만 외래 키 제약 조건이 있거나 `autoincrement=False`가 설정되어 “자동 증가” 열이 아닌 기본 키 열이, 기본 키 값이 없는 INSERT를 만났을 때 시퀀스를 지원하지 않는 백엔드에서 INSERT 시 Sequence를 실행하려 하던 문제를 수정했습니다. 이는 SQLite, MySQL처럼 시퀀스가 없는 백엔드에서 발생했습니다.

  참고: [#2896](https://www.sqlalchemy.org/trac/ticket/2896)
- **[sql] [bug]**

  INSERT 문을 생성할 때 주어진 이름의 순서가 고려되지 않아 주어진 SELECT 문의 열 이름과 불일치가 생기던 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 메서드의 버그를 수정했습니다. 또한 이 문에는 VALUES 절이 없으므로, [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")에서는 Python 측 insert 기본값을 사용할 수 없다는 점을 명시했습니다.

  참고: [#2895](https://www.sqlalchemy.org/trac/ticket/2895)
- **[sql] [enhancement]**

  컴파일된 문에 값이 없는 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")가 있을 때 발생하는 예외는 이제 오류 메시지에 바인드 매개변수의 키 이름을 포함합니다.

### postgresql

- **[postgresql] [bug]**

  psycopg2 연결 끊김 감지에 추가 메시지 “could not send data to server”를 추가했습니다. 이는 기존의 “could not receive data from server”를 보완하며 사용자들이 관찰한 메시지입니다.

  참고: [#2936](https://www.sqlalchemy.org/trac/ticket/2936)
- **[postgresql] [bug]**

  > 매우 오래된(8.1 이전) PostgreSQL 버전과, 잠재적으로 Redshift 같은 다른 PG 엔진(Redshift가 버전을 < 8.1로 보고한다고 가정)에서의 PostgreSQL 리플렉션 동작에 대한 지원이 개선되었습니다. “인덱스”와 “기본 키”에 대한 쿼리는 이른바 “int2vector” 데이터 타입을 검사하는 데 의존하는데, 이 타입은 8.1 이전에는 배열로의 강제 변환을 거부하여 쿼리에 사용된 “ANY()” 연산자와 관련된 실패를 일으킵니다. 광범위한 구글 검색 끝에, PG 버전 < 8.1을 사용할 때 쓸 수 있는, 매우 임시방편적이지만 PG 코어 개발자가 권장하는 쿼리를 찾았으므로 이제 이러한 버전에서 인덱스 및 기본 키 제약 조건 리플렉션이 동작합니다.
- **[postgresql] [bug]**

  이름이 변경된 기본 키 제약 조건을 고려하도록 PostgreSQL “기본 키 가져오기” 리플렉션 쿼리가 업데이트되었던 매우 오래된 문제를 개정했습니다. 더 새로운 쿼리는 버전 7 같은 매우 오래된 PostgreSQL 버전에서 실패하므로, server_version_info < (8, 0)이 감지되는 경우에는 이전 쿼리가 복원됩니다.

  참고: [#2291](https://www.sqlalchemy.org/trac/ticket/2291)

### mysql

- **[mysql] [feature]**

  소수 초 지원을 포함하는 새로운 MySQL 전용 [`DATETIME`](../dialects/mysql.md#sqlalchemy.dialects.mysql.DATETIME "sqlalchemy.dialects.mysql.DATETIME")을 추가했습니다. [`TIMESTAMP`](../dialects/mysql.md#sqlalchemy.dialects.mysql.TIMESTAMP "sqlalchemy.dialects.mysql.TIMESTAMP")에도 소수 초 지원을 추가했습니다. DBAPI 지원은 제한적이지만, MySQL Connector/Python은 소수 초를 지원하는 것으로 알려져 있습니다. 패치는 Geert JM Vanderkelen님 제공.

  참고: [#2941](https://www.sqlalchemy.org/trac/ticket/2941)
- **[mysql] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 `mysql_partition_by='value'`와 `mysql_partitions='value'`로 지정하는 `PARTITION BY` 및 `PARTITIONS` MySQL 테이블 키워드 지원을 추가했습니다. Marcus McCurdy님이 풀 리퀘스트를 제공했습니다.

  참고: [#2966](https://www.sqlalchemy.org/trac/ticket/2966)
- **[mysql] [bug]**

  Py3K의 더 엄격한 값 비교 규칙 때문에 “연결 문자 집합” 검사가 실패하여, MySQLdb 기반 방언(예: pymysql)이 Py3K에서 동작하지 못하던 버그를 수정했습니다. 해당 호출은 그 시점에 서버 버전이 여전히 None이어서 어차피 데이터베이스 버전을 고려하지 않고 있었으므로, 메서드 전체가 connection.character_set_name()에 의존하도록 단순화되었습니다.

  참고: [#2933](https://www.sqlalchemy.org/trac/ticket/2933)
- **[mysql] [bug]**

  _get_server_version_info()와 _detect_charset()을 포함하여 cymysql 방언에 누락된 일부 메서드를 추가했습니다. Hajime Nakagami님이 풀 리퀘스트를 제공했습니다.

### sqlite

- **[sqlite] [bug]**

  고유 제약 조건 리플렉션을 0.8로 백포트할 때 누락된 변경을 복원했습니다. 열 이름에 예약 키워드가 포함되어 있으면 SQLite에서 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")가 실패했습니다. Roman Podolyaka님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug] [firebird]**

  [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입과 함께 사용하는 “asdecimal” 플래그가 이제 Firebird와 mssql+pyodbc 방언에서도 동작합니다. 이전에는 decimal 변환이 이루어지지 않았습니다.
- **[mssql] [bug] [pymssql]**

  pymssql 방언에서 “연결 끊김”을 검사하는 메시지 목록에 “Net-Lib error during Connection reset by peer” 메시지를 추가했습니다. John Anderson님 제공.

### misc

- **[bug] [py3k]**

  누락된 임포트 때문에 “리터럴 바이너리” 모드가 바인드 매개변수를 렌더링할 때 “util.binary_type”을 임포트하지 못하던 Py3K 버그를 수정했습니다. 0.9에서는 이를 다르게 처리합니다. Andreas Zeidler님이 풀 리퀘스트를 제공했습니다.
- **[bug] [firebird]**

  firebird 방언은 밑줄로 시작하는 식별자를 따옴표로 묶습니다. Treeve Jelbert님 제공.

  참고: [#2897](https://www.sqlalchemy.org/trac/ticket/2897)
- **[bug] [firebird]**

  인덱스 안의 열이 올바르게 정렬되지 않던 Firebird 인덱스 리플렉션의 버그를 수정했습니다. 이제 RDB$FIELD_POSITION 순서로 정렬됩니다.
- **[bug] [declarative]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 전달된 문자열 인수가 클래스나 매퍼로 해석되지 않을 때의 오류 메시지가, 문자열이 아닌 인수를 받았을 때와 같은 방식으로 동작하도록 바로잡혔습니다. 이 메시지는 구성 오류가 있는 관계의 이름을 표시합니다.

  참고: [#2888](https://www.sqlalchemy.org/trac/ticket/2888)

## 0.8.4

릴리스: December 8, 2013

### orm

- **[orm] [bug]**

  이름이 같은 두 열이 있는 문에 대해, 내부 SELECT에 use_labels가 설정되지 않아 생성되는 EXISTS 쿼리가 “열이 교체됨” 경고를 내던, [#2818](https://www.sqlalchemy.org/trac/ticket/2818)로 도입된 회귀를 수정했습니다.

  참고: [#2818](https://www.sqlalchemy.org/trac/ticket/2818)

### engine

- **[engine] [bug]**

  dbapi.Error의 서브클래스가 아닌 오류(`TypeError`, `NotImplementedError` 등)를 `connect()`에서 발생시키는 DBAPI는 예외를 변경하지 않고 그대로 전파합니다. 이전에는 `connect()` 루틴에 특화된 오류 처리가 부적절하게 예외를 방언의 [`Dialect.is_disconnect()`](../core/internals.md#sqlalchemy.engine.Dialect.is_disconnect "sqlalchemy.engine.Dialect.is_disconnect") 루틴에 통과시키고 [`sqlalchemy.exc.DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")로 래핑하기도 했습니다. 이제 실행 과정에서 이루어지는 것과 같은 방식으로 변경 없이 전파됩니다.

  참고: [#2881](https://www.sqlalchemy.org/trac/ticket/2881)
- **[engine] [bug] [pool]**

  기존 연결 시도가 블로킹 중일 때 새 연결 시도를 차단하지 않도록 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 강화되었습니다. 이전에는 새 연결의 생성이 오버플로를 모니터링하는 블록 안에서 직렬화되었습니다. 이제 오버플로 카운터는 연결 과정 자체의 바깥에 있는 자체 임계 구역 안에서 변경됩니다.

  참고: [#2880](https://www.sqlalchemy.org/trac/ticket/2880)
- **[engine] [bug] [pool]**

  풀링된 연결을 사용할 수 있을 때까지 기다리는 로직을 약간 조정했습니다. 타임아웃이 지정되지 않은 연결 풀의 경우, 0.5초마다 대기에서 빠져나와 이른바 “중단” 플래그를 확인하므로 연결 풀 전체가 폐기된 경우 대기자가 빠져나올 수 있습니다. 보통 대기자는 notify_all() 덕분에 빠져나와야 하지만, 매우 드문 경우 이 notify_all()을 놓칠 수 있습니다. 이는 0.8.0에서 처음 도입된 로직의 확장이며, 이 문제는 스트레스 테스트에서 가끔씩만 관찰되었습니다.

  참고: [#2522](https://www.sqlalchemy.org/trac/ticket/2522)
- **[engine] [bug]**

  DBAPI 이전 단계의 [`StatementError`](../core/exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")가 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 안에서 발생할 때 SQL 문이 부적절하게 ASCII로 인코딩되어, 비 ASCII 문에 대해 인코딩 오류가 발생하던 버그를 수정했습니다. 이제 문자열 변환이 Python 유니코드 안에서 유지되므로 인코딩 오류를 피할 수 있습니다.

  참고: [#2871](https://www.sqlalchemy.org/trac/ticket/2871)

### sql

- **[sql] [feature]**

  [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints") 메서드를 통한 “고유 제약 조건” 리플렉션 지원을 추가했습니다. 패치를 제공해 주신 Roman Podolyaka님께 감사드립니다.

  참고: [#1443](https://www.sqlalchemy.org/trac/ticket/1443)

### postgresql

- **[postgresql] [bug]**

  pypostgresql 어댑터를 사용할 때 인덱스 리플렉션이 indkey 값을 잘못 해석하던 버그를 수정했습니다. 이 어댑터는 문자열을 반환하는 psycopg2와 달리 이 값을 리스트로 반환합니다.

  참고: [#2855](https://www.sqlalchemy.org/trac/ticket/2855)

### mssql

- **[mssql] [bug]**

  인덱스가 다른 스키마에 있으면 MSSQL에서 인덱스의 `DROP INDEX` 문이 잘못 렌더링되어 schemaname/tablename이 뒤바뀌던, 0.8.0에서 도입된 버그를 수정했습니다. 형식도 현재 MSSQL 문서와 일치하도록 개정했습니다. Derek Harland님 제공.

### oracle

- **[oracle] [bug]**

  cx_oracle의 “연결 끊김 여부” 코드 목록에 ORA-02396 “maximum idle time” 오류 코드를 추가했습니다.

  참고: [#2864](https://www.sqlalchemy.org/trac/ticket/2864)
- **[oracle] [bug]**

  길이 없이 주어진 Oracle `VARCHAR` 타입(예: `CAST` 등에 사용)이 `None CHAR` 등으로 잘못 렌더링되던 버그를 수정했습니다.

  참고: [#2870](https://www.sqlalchemy.org/trac/ticket/2870)

### misc

- **[bug] [ext]**

  비 ASCII 문자를 포함하는 테이블 또는 열 이름에서 `serializer` 확장이 올바르게 동작하지 못하던 버그를 수정했습니다.

  참고: [#2869](https://www.sqlalchemy.org/trac/ticket/2869)

## 0.8.3

릴리스: October 26, 2013

### orm

- **[orm] [feature]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 새 옵션 `distinct_target_key`를 추가했습니다. 이 옵션을 사용하면 서브쿼리 즉시 로더 전략이 가장 안쪽 SELECT 서브쿼리에 DISTINCT를 적용하여, 이 관계에 해당하는 가장 안쪽 쿼리에서 중복 행이 생성되는 경우를 도울 수 있습니다(다만 가장 안쪽 서브쿼리 바깥의 조인이 중복을 만드는 경우, 서브쿼리 즉시 로딩의 중복 행 문제에 대한 일반적인 해결책은 아직 없습니다). 플래그를 `True`로 설정하면 DISTINCT가 무조건 렌더링되고, `None`으로 설정하면 가장 안쪽 관계가 전체 기본 키를 구성하지 않는 열을 대상으로 하는 경우 DISTINCT가 렌더링됩니다. 이 옵션의 기본값은 0.8에서 False(즉, 모든 경우에 기본적으로 꺼짐), 0.9에서 None(즉, 기본적으로 자동)입니다. 도움을 주신 Alexander Koval님께 감사드립니다.

  더 보기

  [서브쿼리 즉시 로딩이 일부 쿼리에서 가장 안쪽 SELECT에 DISTINCT를 적용함](migration_09.md#change-2836)

  참고: [#2836](https://www.sqlalchemy.org/trac/ticket/2836)
- **[orm] [bug]**

  리스트 계측이 `[0:0]`의 setslice를 올바르게 표현하지 못하던 버그를 수정했습니다. 특히 연관 프록시와 함께 `insert(0, item)`을 사용할 때 발생할 수 있었습니다. Python 컬렉션의 어떤 특이점 때문에 이 문제는 Python 2보다 Python 3에서 훨씬 더 자주 발생했습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2807](https://www.sqlalchemy.org/trac/ticket/2807)
- **[orm] [bug]**

  부모 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되기 전에 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 [`remote()`](../orm/relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote")나 [`foreign()`](../orm/relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") 같은 어노테이션을 사용하면, 어노테이션이 수행하는 고유한 복사 작업 때문에 조인 안에서 부모 테이블이 렌더링되지 않는 것과 관련된 문제가 발생할 수 있던 버그를 수정했습니다.

  참고: [#2813](https://www.sqlalchemy.org/trac/ticket/2813)
- **[orm] [bug]**

  WHERE 기준이 전혀 없으면 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists")가 올바르게 동작하지 않던 버그를 수정했습니다. Vladimir Magamedov님 제공.

  참고: [#2818](https://www.sqlalchemy.org/trac/ticket/2818)
- **[orm] [bug]**

  다형성 상속 로드에 사용되는 매퍼 계층 구조의 순회가 정렬되도록 한 0.9의 변경을 백포트했습니다. 이를 통해 다형성 쿼리에 대해 생성되는 SELECT 문이 결정적으로 렌더링되며, 이는 다시 SQL 문자열 자체를 기준으로 캐시하는 캐싱 방식에 도움이 됩니다.

  참고: [#2779](https://www.sqlalchemy.org/trac/ticket/2779)
- **[orm] [bug]**

  ORM이 매퍼 계층 구조를 순회하는 데 사용하는 순서 있는 시퀀스 구현의 잠재적 문제를 수정했습니다. cPython과 PyPy는 순서를 유지했지만, Jython 인터프리터에서는 이 구현의 순서가 유지되지 않았습니다.

  참고: [#2794](https://www.sqlalchemy.org/trac/ticket/2794)
- **[orm] [bug]**

  일부 “매핑되지 않은 기반 클래스” 구성에서 “raw” 또는 “propagate” 플래그가 잘못 구성될 수 있던 ORM 수준 이벤트 등록의 버그를 수정했습니다.

  참고: [#2786](https://www.sqlalchemy.org/trac/ticket/2786)
- **[orm] [bug]**

  매핑된 엔티티를 로드할 때 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션의 사용과 관련된 성능 수정입니다. 로드 시점에 객체별 지연 콜러블을 인스턴스에 적용하는 함수 오버헤드가 단순히 행에서 데이터를 로드하는 것보다 훨씬 컸습니다(`defer()`는 DB/네트워크 오버헤드를 줄이기 위한 것이며, 반드시 함수 호출 횟수를 줄이기 위한 것은 아니라는 점에 유의하세요). 이제 함수 호출 오버헤드는 모든 경우에 열에서 데이터를 로드하는 것보다 적습니다. 또한 로드마다 생성되는 “지연 콜러블” 객체의 수도 N(결과의 총 지연 값 수)에서 1(지연된 열의 총 수)로 줄었습니다.

  참고: [#2778](https://www.sqlalchemy.org/trac/ticket/2778)
- **[orm] [bug]**

  컬렉션 기반 backref와 관련된 작업에서, [`make_transient()`](../orm/session_api.md#sqlalchemy.orm.make_transient "sqlalchemy.orm.make_transient") 함수를 사용하여 객체를 “persistent”에서 “pending”으로 옮기면 어트리뷰트 이력 함수가 실패하던 버그를 수정했습니다.

  참고: [#2773](https://www.sqlalchemy.org/trac/ticket/2773)

### orm declarative

- **[orm] [declarative] [feature]**

  편의용 클래스 데코레이터 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative")를 추가했습니다. 이는 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")의 래퍼로, 멋진 클래스 데코레이터 방식을 사용하여 기존 기반 클래스를 적용할 수 있게 합니다.

### examples

- **[examples] [feature]**

  `discriminator_on_association.py`가 단일 테이블 상속을 사용하여 “구별자” 관련 작업을 수행하도록 하는 등 `examples/generic_associations`의 예제를 개선했습니다. 또한 진정한 “제네릭 외래 키” 예제를 추가했습니다. 이는 전통적인 참조 무결성을 포기하고 제한 없는 정수를 사용하여 다른 어떤 테이블이든 가리킨다는 점에서 다른 인기 프레임워크와 비슷하게 동작합니다. 이 패턴을 권장하지는 않지만, 정보는 자유로워지고 싶어 합니다.
- **[examples] [bug]**

  versioning 예제에서 생성되는 이력 테이블에 “autoincrement=False”를 추가했습니다. 이 테이블에는 어떤 경우에도 자동 증가가 있어서는 안 되기 때문입니다. Patrick Schmid님 제공.

### engine

- **[engine] [feature]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")에 대한 `repr()`은 이제 별표를 사용하여 비밀번호를 숨깁니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2821](https://www.sqlalchemy.org/trac/ticket/2821)
- **[engine] [bug]**

  `make_url()` 함수가 사용하는 정규식이 이제 대괄호로 둘러싸인 경우 등의 ipv6 주소를 파싱합니다.

  This change is also **backported** to: 0.7.11

  참고: [#2851](https://www.sqlalchemy.org/trac/ticket/2851)
- **[engine] [bug] [oracle]**

  연결 끊김 오류로 인해 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 다시 생성되는 경우 Dialect.initialize()가 두 번째로 호출되지 않습니다. 이는 Oracle 8 방언의 특정 문제를 수정하지만, 일반적으로도 dialect.initialize() 단계는 방언마다 한 번만 있어야 합니다.

  참고: [#2776](https://www.sqlalchemy.org/trac/ticket/2776)
- **[engine] [bug] [pool]**

  무효화 또는 재활용 이벤트 후 풀링된 기존 연결이 재연결에 실패하면 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 올바른 체크아웃 수를 잃어버리던 버그를 수정했습니다.

  참고: [#2772](https://www.sqlalchemy.org/trac/ticket/2772)

### sql

- **[sql] [feature]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소에 새 메서드 [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")를 추가했습니다. 열 목록과 selectable이 주어지면 `INSERT INTO (table) (columns) SELECT ..`를 렌더링합니다.

  참고: [#722](https://www.sqlalchemy.org/trac/ticket/722)
- **[sql] [feature]**

  [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소는 이제 ORM 엔티티를 작업 대상 테이블로 해석합니다. 예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import insert, update, delete

  ins = insert(SomeMappedClass).values(x=5)

  del_ = delete(SomeMappedClass).where(SomeMappedClass.id == 5)

  upd = update(SomeMappedClass).where(SomeMappedClass.id == 5).values(name="ed")
  ```
- **[sql] [bug]**

  CTE가 여러 FROM 절에서 참조될 때 이름이 제대로 인용되지 않을 수 있던, 0.7.9부터 존재한 회귀를 수정했습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2801](https://www.sqlalchemy.org/trac/ticket/2801)
- **[sql] [bug] [cte]**

  CTE가 `alias()` 구성 요소로만 사용된 경우 WITH 키워드를 사용해 렌더링되지 않던 공통 테이블 표현식(CTE) 시스템의 버그를 수정했습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2783](https://www.sqlalchemy.org/trac/ticket/2783)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 “quote” 플래그가 전파되지 않던 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") DDL의 버그를 수정했습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2784](https://www.sqlalchemy.org/trac/ticket/2784)
- **[sql] [bug]**

  [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")가 `__clause_element__()` 메서드가 있는 ORM 요소를 제대로 해석하지 못하던 버그를 수정했습니다.

  참고: [#2849](https://www.sqlalchemy.org/trac/ticket/2849)
- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 타입은 이제 “네이티브가 아닌” 타입의 CHECK 제약 조건을 생성할 때 사용 중인 사용자 정의(예: TypeDecorator) 타입을 우회합니다. CHECK 안의 표현식은 “데코레이트된” 값이 아니라 “impl” 값에 대한 것이므로, 사용자 정의 타입이 그 표현식에 관여하지 않도록 하기 위한 것입니다.

  참고: [#2842](https://www.sqlalchemy.org/trac/ticket/2842)
- **[sql] [bug]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 `unique`를 지정하지 않은(기본값이 `None`인) [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 생성된 경우 `.unique` 플래그가 `None`이 될 수 있었습니다. 이제 이 플래그는 항상 `True` 또는 `False`입니다.

  참고: [#2825](https://www.sqlalchemy.org/trac/ticket/2825)
- **[sql] [bug]**

  CREATE INDEX 문 안에서 리터럴 SQL 표현식 값이 바인드 매개변수가 아니라 리터럴로 직접 렌더링되도록, 기본 컴파일러와 postgresql, mysql, mssql 컴파일러의 버그를 수정했습니다. 이는 제약 조건 같은 다른 DDL의 렌더링 방식도 변경합니다.

  참고: [#2742](https://www.sqlalchemy.org/trac/ticket/2742)
- **[sql] [bug]**

  일반적으로 제자리 변경을 통해 FROM 절에서 자기 자신을 참조하게 된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")는 재귀 오버플로를 일으키는 대신 유용한 정보를 담은 오류 메시지를 발생시킵니다.

  참고: [#2815](https://www.sqlalchemy.org/trac/ticket/2815)
- **[sql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 동작하지 않는 “schema” 인수가 사용 중단되었으며 경고를 발생시킵니다. 0.9에서 제거되었습니다.

  참고: [#2831](https://www.sqlalchemy.org/trac/ticket/2831)
- **[sql] [bug]**

  `column_reflect` 이벤트를 사용하여 들어오는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 `.key`를 변경하면 기본 키 제약 조건, 인덱스, 외래 키 제약 조건이 올바르게 리플렉션되지 못하던 버그를 수정했습니다.

  참고: [#2811](https://www.sqlalchemy.org/trac/ticket/2811)
- **[sql] [bug]**

  0.8에서 추가된 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 연산자는 이제 빈 컬렉션에 사용될 때 “IN”이 반환하는 표현식의 부정을 제대로 생성합니다.
- **[sql] [bug] [postgresql]**

  `select()` 구성 요소의 `.c` 컬렉션을 참조할 때 표현식 시스템이 일부 표현식의 `str()` 형식에 의존하지만, 요소가 방언별 컴파일 구성 요소(특히 PostgreSQL `ARRAY` 요소에 사용되는 `__getitem__()` 연산자)에 의존하기 때문에 `str()` 형식을 사용할 수 없던 버그를 수정했습니다. 이 수정은 또한 컴파일러가 컴파일 방법을 모르는 것을 컴파일하도록 요청받은 경우 발생하는 새 예외 클래스 [`UnsupportedCompilationError`](../core/exceptions.md#sqlalchemy.exc.UnsupportedCompilationError "sqlalchemy.exc.UnsupportedCompilationError")를 추가합니다.

  참고: [#2780](https://www.sqlalchemy.org/trac/ticket/2780)

### postgresql

- **[postgresql] [bug]**

  열의 서버 기본값 리플렉션에서 128자 잘라내기를 제거했습니다. 이 코드는 원래 가독성을 위해 문자열을 잘라 내던 PG 시스템 뷰에서 온 것이었습니다.

  참고: [#2844](https://www.sqlalchemy.org/trac/ticket/2844)
- **[postgresql] [bug]**

  CREATE INDEX 문의 열 목록에 렌더링되는 복합 SQL 표현식에 괄호가 적용됩니다.

  참고: [#2742](https://www.sqlalchemy.org/trac/ticket/2742)
- **[postgresql] [bug]**

  ”PostgreSQL” 또는 “EnterpriseDB”라는 단어 앞에 접두사가 있는 PostgreSQL 버전 문자열이 파싱되지 않던 버그를 수정했습니다. Scott Schaefer님 제공.

  참고: [#2819](https://www.sqlalchemy.org/trac/ticket/2819)

### mysql

- **[mysql] [bug]**

  버전 5.5, 5.6의 MySQL 예약어를 업데이트했습니다. Hanno Schlichting님 제공.

  This change is also **backported** to: 0.7.11

  참고: [#2791](https://www.sqlalchemy.org/trac/ticket/2791)
- **[mysql] [bug]**

  [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 `deferrable` 키워드가 MySQL 백엔드에서 조용히 무시되도록 한 [#2721](https://www.sqlalchemy.org/trac/ticket/2721)의 변경은 0.9부터 되돌려집니다. 이 키워드는 이제 다시 렌더링되며, MySQL이 이해하지 못하므로 MySQL에서 오류를 발생시킵니다. `initially` 키워드에도 같은 동작이 적용됩니다. 0.8에서는 이 키워드들이 계속 무시되지만 경고가 발생합니다. 추가로, `match` 키워드는 이제 0.9에서 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")를 발생시키고 0.8에서는 경고를 내보냅니다. 이 키워드는 MySQL에서 조용히 무시될 뿐만 아니라 ON UPDATE/ON DELETE 옵션도 망가뜨립니다.

  MySQL에서 렌더링되지 않거나 다르게 렌더링되는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 사용하려면 사용자 정의 컴파일 옵션을 사용하세요. 이 사용법의 예제가 문서에 추가되었습니다. [MySQL / MariaDB 외래 키](../dialects/mysql.md#mysql-foreign-keys)를 참고하세요.

  참고: [#2721](https://www.sqlalchemy.org/trac/ticket/2721), [#2839](https://www.sqlalchemy.org/trac/ticket/2839)
- **[mysql] [bug]**

  MySQL-connector 방언은 이제 create_engine 쿼리 문자열의 옵션이 “buffered”와 “raise_on_warnings”를 포함하여 connect에 설정된 기본값을 재정의할 수 있게 합니다.

  참고: [#2515](https://www.sqlalchemy.org/trac/ticket/2515)

### sqlite

- **[sqlite] [bug]**

  새로 추가된 SQLite DATETIME 인수 storage_format과 regexp는 완전히 올바르게 구현되지 않았던 것으로 보입니다. 인수가 받아들여지기는 했지만 실제로는 아무 효과가 없었으며, 이 문제가 수정되었습니다.

  참고: [#2781](https://www.sqlalchemy.org/trac/ticket/2781)

### oracle

- **[oracle] [bug]**

  동의어(synonym)와 테이블이 서로 다른 원격 스키마에 있으면 동의어를 사용하는 Oracle 테이블 리플렉션이 실패하던 버그를 수정했습니다. 수정 패치는 Kyle Derr님 제공.

  참고: [#2853](https://www.sqlalchemy.org/trac/ticket/2853)

### misc

- **[feature]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 새 플래그 `system=True`를 추가했습니다. 이 플래그는 열을 (PostgreSQL `oid`나 `xmin`처럼) 데이터베이스가 자동으로 존재하게 만드는 “시스템” 열로 표시합니다. 이 열은 `CREATE TABLE` 문에서 생략되지만 그 외에는 쿼리에 사용할 수 있습니다. 추가로, `None`을 반환하는 규칙을 만들어 [`CreateColumn`](../core/ddl.md#sqlalchemy.schema.CreateColumn "sqlalchemy.schema.CreateColumn") 구성 요소를 열을 건너뛸 수 있는 사용자 정의 컴파일 규칙에 적용할 수 있습니다.

## 0.8.2

릴리스: July 3, 2013

### orm

- **[orm] [feature]**

  0.9에서 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")의 기능 일부를 대체할 새 메서드 `Query.select_entity_from()`을 추가했습니다. 0.8에서는 두 메서드가 같은 기능을 수행하므로, 코드를 적절히 `Query.select_entity_from()` 메서드를 사용하도록 마이그레이션할 수 있습니다. 자세한 내용은 0.9 마이그레이션 가이드를 참고하세요.

  참고: [#2736](https://www.sqlalchemy.org/trac/ticket/2736)
- **[orm] [bug]**

  다형성 구별자에 해당 클래스에 유효하지 않은 값이 할당된 상속 클래스의 객체를 플러시하려고 하면 경고가 발생합니다.

  참고: [#2750](https://www.sqlalchemy.org/trac/ticket/2750)
- **[orm] [bug]**

  같은 기반 클래스에 대한 여러 조인 상속 엔티티가 서로 조인되기도 할 때, 일련의 조인이 엔티티 두 개보다 길면 기반 테이블의 열을 서로 독립적으로 추적하지 못하던 다형성 SQL 생성의 버그를 수정했습니다.

  참고: [#2759](https://www.sqlalchemy.org/trac/ticket/2759)
- **[orm] [bug]**

  복합 어트리뷰트를 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")에 전달하면 일부 데이터베이스에서 받아들이지 않는, 괄호로 묶인 표현식이 생성되던 버그를 수정했습니다.

  참고: [#2754](https://www.sqlalchemy.org/trac/ticket/2754)
- **[orm] [bug]**

  복합 어트리뷰트와 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수 사이의 상호작용을 수정했습니다. 이전에는 별칭이 적용되면 복합 어트리뷰트가 비교 연산에서 올바르게 동작하지 않았습니다.

  참고: [#2755](https://www.sqlalchemy.org/trac/ticket/2755)
- **[orm] [bug] [ext]**

  `clear()`가 호출되었을 때 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")가 변경 이벤트를 보고하지 않던 버그를 수정했습니다.

  참고: [#2730](https://www.sqlalchemy.org/trac/ticket/2730)
- **[orm] [bug]**

  [#2682](https://www.sqlalchemy.org/trac/ticket/2682)로 인한 회귀를 수정했습니다. [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")와 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete")가 호출하는 평가가, `IS`의 사용으로 인해 이제 나타나는 지원되지 않는 `True` 및 `False` 기호를 만나곤 했습니다.

  참고: [#2737](https://www.sqlalchemy.org/trac/ticket/2737)
- **[orm] [bug]**

  이 티켓으로 인한 0.7의 회귀를 수정했습니다. 이 회귀로 자기 참조 즉시 조인에서 재귀 오버플로에 대한 검사가 너무 느슨해져, 서브클래스에 lazy=”joined” 또는 “subquery”가 구성되어 있고 로드가 기반 클래스에 대한 “with_polymorphic”인 특정 상황을 놓쳤습니다.

  참고: [#2481](https://www.sqlalchemy.org/trac/ticket/2481)
- **[orm] [bug]**

  플러시 오류가 발생했을 때 [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")의 컨텍스트 관리자 기능이 트랜잭션을 올바르게 롤백하지 못하고, 대신 세션이 여전히 롤백 대기 중인 상태로 둔 채 자체 예외를 발생시키던 0.7의 회귀를 수정했습니다.

  참고: [#2718](https://www.sqlalchemy.org/trac/ticket/2718)

### orm declarative

- **[orm] [declarative] [feature]**

  hybrid 프로퍼티 같은 ORM 디스크립터는 이제 열에 바인딩된 어트리뷰트와 더불어, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 `order_by`, `primaryjoin` 등에 사용되는 문자열 인수에서 이름으로 참조할 수 있습니다.

  참고: [#2761](https://www.sqlalchemy.org/trac/ticket/2761)

### examples

- **[examples] [bug]**

  backref가 있을 때 다대일 참조가 변경되지 않았는데도 대상에 대해 의미 없는 버전을 생성할 수 있던 “versioning” 레시피의 문제를 수정했습니다. 패치는 Matt Chisholm님 제공.
- **[examples] [bug]**

  SQL 캐시 키를 생성할 때 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 보통 하는 것과 같은 방식으로 중복 제거 레이블을 문에 적용하지 않던 dogpile 예제의 작은 버그를 수정했습니다.

### engine

- **[engine] [bug]**

  풀이 다시 생성될 때 여러 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현의 `reset_on_return` 인수가 전파되지 않던 버그를 수정했습니다. Eevee님 제공.
- **[engine] [bug] [sybase]**

  [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 올바른 키워드 인수가 전달되는지 감지하는 루틴이 Sybase 방언 등 일부 경우에 실패하던 버그를 수정했습니다.

  참고: [#2732](https://www.sqlalchemy.org/trac/ticket/2732)

### sql

- **[sql] [feature]**

  `None` 및 불리언 타입에 `==` 또는 `!=`를 사용하는 비교가 `IS` 표현식을 생성할지, 바인드 매개변수가 있는 일반 동등 표현식을 생성할지를 더 쉽게 제어할 수 있도록, [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 [`TypeDecorator.coerce_to_is_types`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.coerce_to_is_types "sqlalchemy.types.TypeDecorator.coerce_to_is_types")라는 새 어트리뷰트를 제공했습니다.

  참고: [#2734](https://www.sqlalchemy.org/trac/ticket/2734), [#2744](https://www.sqlalchemy.org/trac/ticket/2744)
- **[sql] [bug]**

  0.8.0에서 처음 도입된 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 상관(correlation) 동작에 대한 여러 수정입니다:

  - FROM 항목이 이 SELECT를 둘러싼 SELECT를 다시 둘러싼 바깥 SELECT로 상관되어야 하는 사용 사례를 충족하기 위해, 이제 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")를 통해 명시적 상관이 설정된 경우 상관이 여러 단계에 걸쳐 동작합니다. 단, 대상 select는 단순히 중첩된 FROM 절이 아니라 WHERE/ORDER BY/열 절에 포함된 체인 어딘가에 있어야 합니다. 이로써 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")는 새로운 “스마트” 상관을 유지하면서도 다시 0.7의 동작과 더 호환되게 동작합니다.
  - 명시적 상관을 사용하지 않으면, 일반적인 “암시적” 상관은 0.7 애플리케이션과의 호환성을 극대화하기 위해 바로 바깥의 SELECT로만 동작을 제한하며, 이 경우 중첩된 FROM에 걸친 상관도 방지하여 0.8.0/0.8.1과의 호환성을 유지합니다.
  - [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드는 모든 경우에 주어진 FROM 절의 상관을 방지하지는 못했고, (0.7의 동작에 더 가깝게) FROM 절이 완전히 잘못 생략되게 하기도 했습니다. 이 문제가 수정되었습니다.
  - select.correlate_except(None)을 호출하면 예상대로 모든 FROM 절이 상관에 들어갑니다.

  참고: [#2668](https://www.sqlalchemy.org/trac/ticket/2668), [#2746](https://www.sqlalchemy.org/trac/ticket/2746)
- **[sql] [bug]**

  테이블 “B”로 향하는 외래 키 경로가 여러 개인 테이블 “A”의 select()를 그 테이블 “B”에 조인할 때, 테이블 “A”를 “B”에 직접 조인하면 보고되는 “모호한 조인 조건” 오류를 발생시키지 못하고 대신 여러 기준이 있는 조인 조건을 생성하던 버그를 수정했습니다.

  참고: [#2738](https://www.sqlalchemy.org/trac/ticket/2738)
- **[sql] [bug] [reflection]**

  원격 스키마와 로컬 스키마에 걸쳐 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")를 사용할 때, 두 스키마에 같은 이름의 테이블이 있으면 잘못된 결과가 생성될 수 있던 버그를 수정했습니다.

  참고: [#2728](https://www.sqlalchemy.org/trac/ticket/2728)
- **[sql] [bug]**

  기반 [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators") 클래스에서 “구현되지 않음” `__iter__()` 호출을 제거했습니다. 이는 사용자 정의 연산자에 `__getitem__()` 메서드도 구현한 다음 그 객체에 잘못 `list()`를 호출할 때 메모리가 계속 늘어나는 무한 루프를 방지하기 위해 0.8.0에서 도입되었지만, 열 요소가 실제로는 순회하려 하면 오류를 던지는데도 자신이 이터러블 타입이라고 보고하게 만드는 결과를 낳았습니다. 여기에서 양쪽을 모두 만족시킬 방법은 사실상 없으므로 Python 모범 사례를 따릅니다. 사용자 정의 연산자에 `__getitem__()`을 구현할 때는 주의하세요!

  참고: [#2726](https://www.sqlalchemy.org/trac/ticket/2726)
- **[sql] [bug] [mssql]**

  이 티켓으로 인한 회귀로 지원되지 않는 키워드 “true”가 렌더링되었으며, SQL server에서 이를 1/0으로 변환하는 로직을 추가했습니다.

  참고: [#2682](https://www.sqlalchemy.org/trac/ticket/2682)

### postgresql

- **[postgresql] [feature]**

  PostgreSQL 9.2 범위 타입에 대한 지원이 추가되었습니다. 현재는 타입 변환이 제공되지 않으므로, 지금은 문자열이나 psycopg2 2.5 범위 확장 타입을 직접 사용합니다. 패치는 Chris Withers님 제공.
- **[postgresql] [feature]**

  psycopg2 DBAPI를 사용할 때 “AUTOCOMMIT” 격리 지원을 추가했습니다. 이 키워드는 `isolation_level` 실행 옵션을 통해 사용할 수 있습니다. 패치는 Roman Podolyaka님 제공.

  참고: [#2072](https://www.sqlalchemy.org/trac/ticket/2072)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 [`extract()`](../core/sqlelement.md#sqlalchemy.sql.expression.extract "sqlalchemy.sql.expression.extract")의 동작이, 주어진 표현식에 하드코딩된 `::timestamp` 또는 비슷한 캐스트를 더 이상 주입하지 않도록 단순화되었습니다. 이 캐스트는 시간대 인식 datetime 같은 타입을 방해했으며, 최신 버전의 psycopg2에서는 전혀 필요하지 않은 것으로 보입니다.

  참고: [#2740](https://www.sqlalchemy.org/trac/ticket/2740)
- **[postgresql] [bug]**

  ”네이티브가 아닌”(즉, psycopg2가 아닌) 방식으로 HSTORE 데이터를 변환할 때, 백슬래시로 처리된 따옴표를 포함하는 키/값이 올바르게 이스케이프되지 않던 HSTORE 타입의 버그를 수정했습니다. 패치는 Ryan Kelly님 제공.

  참고: [#2766](https://www.sqlalchemy.org/trac/ticket/2766)
- **[postgresql] [bug]**

  다중 열 PostgreSQL 인덱스의 열 순서가 잘못된 순서로 리플렉션되던 버그를 수정했습니다. Roman Podolyaka님 제공.

  참고: [#2767](https://www.sqlalchemy.org/trac/ticket/2767)
- **[postgresql] [bug]**

  유니코드를 올바르게 인코딩/디코딩하도록 HSTORE 타입을 수정했습니다. hstore는 텍스트 타입이므로 이 동작은 항상 켜져 있으며, Python 3을 사용할 때의 psycopg2 동작과 일치합니다. Dmitry Mugtasimov님 제공.

  참고: [#2735](https://www.sqlalchemy.org/trac/ticket/2735)

### mysql

- **[mysql] [feature]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 함께 사용하는 `mysql_length` 매개변수를 이제 복합 인덱스에 사용할 수 있도록 열 이름/길이의 딕셔너리로 전달할 수 있습니다. 패치를 제공해 주신 Roman Podolyaka님께 깊이 감사드립니다.

  참고: [#2704](https://www.sqlalchemy.org/trac/ticket/2704)
- **[mysql] [bug]**

  보조 테이블이 자체 바인드 매개변수를 가진 SELECT인 다중 테이블 UPDATE를 사용할 때, MySQL의 특수 구문을 사용하면 바인드 매개변수의 위치가 문 자체와 비교하여 뒤바뀌던 버그를 수정했습니다.

  참고: [#2768](https://www.sqlalchemy.org/trac/ticket/2768)
- **[mysql] [bug]**

  `rdbms_mysqldb` DBAPI를 사용해야 하는 이른바 “개발” 모드를 감지하기 위해 `mysql+gaerdbms` 방언에 또 다른 조건을 추가했습니다. 패치는 Brett Slatkin님 제공.

  참고: [#2715](https://www.sqlalchemy.org/trac/ticket/2715)
- **[mysql] [bug]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")와 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")의 `deferrable` 키워드 인수는 MySQL 방언에서 `DEFERRABLE` 키워드를 렌더링하지 않습니다. 지연할 수 없는 외래 키는 지연 가능한 외래 키와 매우 다르게 동작하므로 오랫동안 이를 그대로 두었지만, 일부 환경에서는 MySQL의 FK를 아예 비활성화하므로 여기에서는 덜 엄격하게 처리하기로 했습니다.

  참고: [#2721](https://www.sqlalchemy.org/trac/ticket/2721)
- **[mysql] [bug]**

  예외에 담겨 전송되는 것으로 보이는 문자열 메시지를 기반으로 연결 끊김을 검사하도록 mysqlconnector 방언을 업데이트했습니다. mysqlconnector 1.0.9에서 테스트했습니다.

### sqlite

- **[sqlite] [bug]**

  SQLite 방언이 리플렉션할 수 있는 타입 이름 목록에 [`sqlalchemy.types.BIGINT`](../core/type_basics.md#sqlalchemy.types.BIGINT "sqlalchemy.types.BIGINT")를 추가했습니다. Russell Stuart님 제공.

  참고: [#2764](https://www.sqlalchemy.org/trac/ticket/2764)

### mssql

- **[mssql] [bug]**

  SQL Server 2000에서 정보 스키마를 조회할 때, 드라이버 문제를 돕기 위해 0.8.1에서 추가되었지만 2000과 호환되지 않는 것으로 보이는 CAST 호출을 제거했습니다. SQL Server 2005 이상에서는 CAST가 그대로 유지됩니다.

  참고: [#2747](https://www.sqlalchemy.org/trac/ticket/2747)

### misc

- **[feature] [firebird]**

  kinterbasdb 및 fdb 방언에 새 플래그 `retaining=True`를 추가했습니다. 이 플래그는 DBAPI 연결의 `commit()` 및 `rollback()` 메서드에 전달되는 `retaining` 플래그의 값을 제어합니다. 과거 버전과의 관계를 고려하여 이 플래그의 기본값은 0.8.2에서 `True`이지만, 0.9.0b1에서는 기본값이 `False`입니다.

  참고: [#2763](https://www.sqlalchemy.org/trac/ticket/2763)
- **[bug] [firebird]**

  Firebird 타입 LONG과 INT64를 리플렉션할 때의 타입 조회가 수정되어, LONG은 INTEGER로, INT64는 BIGINT로 처리됩니다. 단, 타입에 “정밀도(precision)”가 있으면 NUMERIC으로 처리됩니다. 패치는 Russell Stuart님 제공.

  참고: [#2757](https://www.sqlalchemy.org/trac/ticket/2757)
- **[bug] [ext]**

  복합 타입이 클래스 대신 함수로 설정된 경우, mutable 확장이 해당 열이 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")인지(실제로는 아닙니다) 검사하려 할 때 문제를 일으키던 버그를 수정했습니다. asldevi님 제공.
- **[requirements]**

  이제 단위 테스트 스위트를 실행하려면 Python [mock](https://pypi.org/project/mock) 라이브러리가 필요합니다. Python 3.3부터 표준 라이브러리에 포함되어 있지만, 이전 Python 설치에서 단위 테스트를 실행하거나 외부 방언을 위한 `sqlalchemy.testing` 패키지를 사용하려면 이를 설치해야 합니다.

## 0.8.1

릴리스: April 27, 2013

### orm

- **[orm] [feature]**

  쿼리를 `EXISTS (SELECT 1 FROM ... WHERE ...)` 형식의 EXISTS 서브쿼리로 바꾸는 편의 메서드를 Query에 추가했습니다.

  참고: [#2673](https://www.sqlalchemy.org/trac/ticket/2673)
- **[orm] [bug]**

  `SubClass`가 `BaseClass`의 조인 상속인 `query(SubClass).options(subqueryload(Baseclass.attrname))` 형태의 쿼리가 어트리뷰트 로드 시 서브쿼리 안에 `JOIN`을 적용하지 못하여 카테시안 곱을 생성하던 버그를 수정했습니다. 추가 행은 그냥 무시되므로 채워진 결과는 대체로 올바른 편이었고, 따라서 이 문제는 그 외에는 올바르게 동작하는 애플리케이션에서 성능 저하로 나타날 수 있습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2699](https://www.sqlalchemy.org/trac/ticket/2699)
- **[orm] [bug]**

  두 테이블 사이에 ForeignKey 제약 조건이 설정되어 있지 않은 경우, 조인 상속 서브클래스가 부모 테이블보다 먼저 “하위” 테이블의 행을 삽입할 수 있던 작업 단위의 버그를 수정했습니다.

  This change is also **backported** to: 0.7.11

  참고: [#2689](https://www.sqlalchemy.org/trac/ticket/2689)
- **[orm] [bug]**

  `sqlalchemy.ext.serializer` 확장을 수정했습니다. Py3K에서 바이트가 파싱되는 것을 막기 위해 피클러에서 전달된 “id”를 문자열로 변환하며, `relationship()` 및 `orm.join()` 구성 요소도 이제 제대로 직렬화됩니다.

  참고: [#2698](https://www.sqlalchemy.org/trac/ticket/2698)
- **[orm] [bug]**

  query.join()의 내부 동작을 크게 개선하여, 조인 방법에 관한 의사 결정을 획기적으로 단순화했습니다. 상속 등이 포함된 이미 복잡한 일련의 조인 중간에서 뻗어 나가는 여러 조인 같은 새 테스트 케이스가 이제 통과합니다. 깊이 중첩된 서브쿼리 구조에서 조인하는 것은 여전히 복잡하고 주의할 점이 없지 않지만, 이러한 개선으로 예외적인 경우들이 더 먼 가장자리로 밀려났기를 바랍니다.

  참고: [#2714](https://www.sqlalchemy.org/trac/ticket/2714)
- **[orm] [bug]**

  ORM 매핑된 객체의 언피클링 과정에 조건을 추가하여, 객체가 피클될 때 객체에 대한 참조가 사라진 경우 _sa_instance_state를 잘못 설정하려 하지 않도록 했습니다. NoneType 오류를 수정합니다.
- **[orm] [bug]**

  uselist=False인 다대다 관계에서 스칼라 어트리뷰트를 None으로 설정하면 연관 행을 삭제하지 못하고 오류를 발생시키던 버그를 수정했습니다. 이는 [#2229](https://www.sqlalchemy.org/trac/ticket/2229)의 변경으로 도입된 회귀였습니다.

  참고: [#2710](https://www.sqlalchemy.org/trac/ticket/2710)
- **[orm] [bug]**

  Session 안에서 강한 참조를 생성하는 것과 관련된 인스턴스 관리 동작을 개선했습니다. 객체가 transient 상태이거나 detached 상태로 이동하면 더 이상 내부 참조 순환이 생성되지 않습니다. 강한 참조는 객체가 Session에 연결될 때만 생성되고 객체가 분리되면 제거됩니다. backref가 있는 관계도 순환을 만들므로 권장하지는 않지만, 이로써 객체가 __del__() 메서드를 갖는 것이 다소 더 안전해집니다. __del__() 메서드가 있는 클래스가 매핑될 때의 경고가 추가되었습니다.

  참고: [#2708](https://www.sqlalchemy.org/trac/ticket/2708)
- **[orm] [bug]**

  슈퍼클래스가 사용자 정의 join()이나 select()처럼 Table이 아닌 객체에 매핑된 상속 매핑 클래스를 새로 고칠 때, ORM이 클래스마다 개별 Table에 매핑된 계층 구조를 가정하는 쿼리를 실행하여 잘못된 종류의 쿼리를 실행하던 버그를 수정했습니다.

  참고: [#2697](https://www.sqlalchemy.org/trac/ticket/2697)
- **[orm] [bug]**

  최근 Sphinx 버전을 사용한 Sphinx 빌드가 매퍼 프로퍼티 구성 요소를 읽을 수 있도록, 객체가 초기화되기 전에도 이 구성 요소의 __repr__()이 동작하게 수정했습니다.

### orm declarative

- **[orm] [declarative] [bug]**

  [`has_inherited_table()`](../orm/mapping_api.md#sqlalchemy.orm.has_inherited_table "sqlalchemy.orm.has_inherited_table")과 관련된 간접적인 회귀를 수정했습니다. 이 함수는 현재 클래스의 `__table__`을 고려하므로 호출 시점에 민감했습니다. 이는 0.7의 동작이기도 하지만, 0.7에서는 `__mapper_args__()` 같은 이벤트 안에서 대체로 “잘 풀리는” 경향이 있었습니다. [`has_inherited_table()`](../orm/mapping_api.md#sqlalchemy.orm.has_inherited_table "sqlalchemy.orm.has_inherited_table")은 이제 슈퍼클래스만 고려하므로, 언제 호출되든 현재 클래스에 대해 같은 답을 반환해야 합니다(물론 슈퍼클래스의 상태를 전제로 합니다).

  참고: [#2656](https://www.sqlalchemy.org/trac/ticket/2656)

### examples

- **[examples] [bug]**

  캐시 키를 계산할 때 limit/offset 매개변수 값이 고려되지 않던 캐싱 예제의 오래된 버그를 수정했습니다. _key_from_query() 함수는 전체 문과 완전히 처리된 매개변수 목록을 모두 얻기 위해, 최종 컴파일된 문에서 직접 동작하도록 단순화되었습니다.

### sql

- **[sql] [feature]**

  Table()에 전달되는 방언별 인수 이름에 대한 검사를 완화했습니다. 외부 방언을 지원하고 특정 방언이 설치되지 않은 상태의 인수도 지원하고자 하므로, 이제 sqlalchemy.dialects에서 해당 방언을 찾는 대신 인수의 형식만 검사합니다.
- **[sql] [bug] [mysql]**

  True/False 상수와 관련하여 IS 및 IS NOT 연산자를 완전히 구현했습니다. `col.is_(True)` 같은 표현식은 이제 True/False 상수를 정수 바인드 매개변수로 변환하지 않고 대상 플랫폼에서 `col IS true`로 렌더링됩니다. 이로써 True/False 상수가 주어질 때 `is_()` 연산자가 MySQL에서 동작할 수 있습니다.

  참고: [#2682](https://www.sqlalchemy.org/trac/ticket/2682)
- **[sql] [bug]**

  apply_labels()를 사용할 때 select() 객체가 레이블이 지정된 열을 생성하는 방식에 대한 주요 수정입니다. 이 모드는 여러 테이블을 선택할 때 열 이름 충돌을 없애기 위해, 각 열에 <tablename>_<columnname>과 같이 레이블이 지정된 SELECT를 생성합니다. 수정 내용은 테이블 이름과 결합했을 때 두 레이블이 충돌하면(예: “foo.bar_id”와 “foo_bar.id”) 중복 중 하나에 익명 별칭을 적용하는 것입니다. 이로써 ORM은 두 열을 독립적으로 처리할 수 있습니다. 이전에는 0.7의 경우 일부 상황에서 “중복된” 열에 대해 조용히 두 번째 SELECT를 실행했고, 0.8에서는 모호한 열 오류가 발생했습니다. select()의 .c. 컬렉션에 적용되는 “키”도 중복이 제거되므로, use_labels를 지정하는 모든 select()에서 “열이 교체됨” 경고가 더 이상 발생하지 않습니다. 다만 중복된 키에는 일반적으로 사용자 친화적이지 않은 익명 레이블이 지정됩니다.

  참고: [#2702](https://www.sqlalchemy.org/trac/ticket/2702)
- **[sql] [bug]**

  Connection 객체가 이미 닫힌 후 오류가 발생하면 오류 시 연결 끊김 감지가 어트리뷰트 오류를 발생시키던 버그를 수정했습니다.

  참고: [#2691](https://www.sqlalchemy.org/trac/ticket/2691)
- **[sql] [bug]**

  다시 발생시키기 전에 rollback()을 실행하는 내부 예외 발생을 재작업하여, 롤백에 들어가기 전에 sys.exc_info()에서 스택 트레이스를 보존하도록 했습니다. 이는 롤백 함수가 반환되기 전에 컨텍스트를 전환했을 수 있는 코루틴 프레임워크를 사용할 때 트레이스백이 보존되도록 하기 위한 것입니다.

  참고: [#2703](https://www.sqlalchemy.org/trac/ticket/2703)
- **[sql] [bug] [postgresql]**

  _Binary 기반 타입은 이제 Python 3에서 실행될 때 bytes() 콜러블을 통해 값을 변환합니다. 특히 Python 3.3에서 psycopg2 2.5는 이제 “memoryview” 타입을 반환하는 것으로 보이므로, 반환 전에 이를 bytes로 변환합니다.
- **[sql] [bug]**

  Connection 자동 무효화 처리를 개선했습니다. 연결 끊김이 아닌 오류가 발생했지만 오류 처리 안에서 지연된 연결 끊김 오류로 이어지는 경우(MySQL에서 발생) 연결 끊김 조건이 감지됩니다. 이제 유효하지 않은 상태에서도 Connection을 닫을 수 있으며, 이는 다음 사용 시 “closed”를 발생시킨다는 의미입니다. 추가로, 오류 처리 루틴의 자동 롤백이 실패하더라도, 그리고 조건이 연결 끊김인지 여부와 관계없이 “close with result” 기능이 동작합니다.

  참고: [#2695](https://www.sqlalchemy.org/trac/ticket/2695)
- **[sql] [bug]**

  cursor.lastrowid에 대해 “0”을 반환할 수 있는 DBAPI가 `ResultProxy.inserted_primary_key`와 함께 올바르게 기능하지 않던 버그를 수정했습니다.

### postgresql

- **[postgresql] [bug]**

  전체 예외 계층 구조 안에서 여러 “연결 끊김” 메시지를 모두 검사하도록 psycopg2/libpq의 “연결 끊김” 검사 범위를 넓혔습니다. 구체적으로 “closed the connection unexpectedly” 메시지는 이제 적어도 세 가지 서로 다른 예외 타입에서 나타난 바 있습니다. Eli Collins님 제공.

  참고: [#2712](https://www.sqlalchemy.org/trac/ticket/2712)
- **[postgresql] [bug]**

  PostgreSQL ARRAY 타입의 연산자는 주어진 이터러블을 무조건 컬렉션으로 바꾸어, 차원이 지정되지 않은 경우에도 집합, 제너레이터 등의 입력 타입을 지원합니다.

  참고: [#2681](https://www.sqlalchemy.org/trac/ticket/2681)
- **[postgresql] [bug]**

  타입을 리플렉션할 수 있도록 postgresql 타입 이름에 누락된 HSTORE 타입을 추가했습니다.

  참고: [#2680](https://www.sqlalchemy.org/trac/ticket/2680)

### mysql

- **[mysql] [bug]**

  최신 cymysql DBAPI를 지원하기 위한 수정입니다. Hajime Nakagami님 제공.
- **[mysql] [bug]**

  몇 가지 중요한 decode/bytes 단계를 포함하여 Python 3에서 pymysql 방언의 동작을 개선했습니다. 드라이버 문제로 인해 BLOB 타입에는 문제가 남아 있습니다. Ben Trofatter님 제공.

  참고: [#2663](https://www.sqlalchemy.org/trac/ticket/2663)
- **[mysql] [bug]**

  google app engine v1.7.5 이상에서 오류 코드를 올바르게 추출하도록 정규식을 업데이트했습니다. Dan Ring님 제공.

### mssql

- **[mssql] [bug]**

  pyodbc+ mssql에 필요한 더 긴 일련의 수정 중 일부로, NVARCHAR를 NTEXT와 비교하는 문제를 피하기 위해 모든 정보 스키마 쿼리에서 테이블 이름과 스키마 이름의 바인드 매개변수에 NVARCHAR(max)로의 CAST가 추가되었습니다. FreeTDS(0.91만?)와 유니코드 바인드 매개변수 전달이 결합된 경우처럼, 일부 경우에 ODBC 드라이버가 이 비교를 거부하는 것으로 보입니다. 이 문제는 SQL Server 정보 스키마 테이블에 특정된 것으로 보이며, 애초에 문제가 없는 경우에는 이 우회 방법이 해를 끼치지 않습니다.

  참고: [#2355](https://www.sqlalchemy.org/trac/ticket/2355)
- **[mssql] [bug]**

  pymssql 방언에 추가 “연결 끊김” 메시지 지원을 추가했습니다. John Anderson님 제공.
- **[mssql] [bug]**

  ”바이너리” 타입과 pymssql에 관한 Py3K 버그를 수정했습니다. Marc Abramowitz님 제공.

  참고: [#2683](https://www.sqlalchemy.org/trac/ticket/2683)

## 0.8.0

릴리스: March 9, 2013

참고

0.8.0에는 0.8.0b2에 없던 새로운 동작 변경이 몇 가지 있습니다. 마이그레이션 문서에 다음과 같이 나와 있습니다:

- [“pending” 객체를 “고아(orphan)”로 간주하는 방식이 더 적극적으로 변경됨](migration_08.md#legacy-is-orphan-addition)
- [create_all()과 drop_all()이 이제 빈 리스트를 그대로 따름](migration_08.md#metadata-create-drop-tables)
- [상관은 이제 항상 컨텍스트에 따라 결정됨](migration_08.md#correlation-context-specific)

### orm

- **[orm] [feature]**

  의미 있는 [`QueryableAttribute.info`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute.info "sqlalchemy.orm.QueryableAttribute.info") 어트리뷰트가 추가되었습니다. 이 어트리뷰트는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 직접 있는 경우 그 객체의 `.info` 어트리뷰트로, 그렇지 않으면 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 것으로 프록시합니다. 전체 동작은 문서화되어 있으며 안정적으로 유지되도록 테스트로 보장됩니다.

  참고: [#2675](https://www.sqlalchemy.org/trac/ticket/2675)
- **[orm] [feature]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 이미 생성된 후에 “cascade” 어트리뷰트를 설정/변경할 수 있습니다. 이는 일반적인 사용을 위한 패턴은 아니지만, 튜토리얼에서 시연 목적으로 이 설정을 변경하고자 합니다.
- **[orm] [feature]**

  새 헬퍼 함수 [`was_deleted()`](../orm/session_api.md#sqlalchemy.orm.util.was_deleted "sqlalchemy.orm.util.was_deleted")를 추가했습니다. 주어진 객체가 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 작업의 대상이었으면 True를 반환합니다.

  참고: [#2658](https://www.sqlalchemy.org/trac/ticket/2658)
- **[orm] [feature]**

  ORM 또는 그 확장과 연관된 모든 Python 디스크립터를 가져올 수 있도록 [런타임 검사 API](../core/inspection.md) 시스템을 확장했습니다. 이는 [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")와 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 같은 확장 타입에 더해 모든 [`QueryableAttribute`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 디스크립터를 검사할 수 있게 해 달라는 흔한 요청을 충족합니다. [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")를 참고하세요.
- **[orm] [bug]**

  매퍼 구성 중 기존 backref 이름 충돌에 대한 검사를 개선했습니다. 이제 현재 매퍼에 더해 슈퍼클래스와 서브클래스의 이름 충돌도 테스트합니다. 이러한 충돌도 마찬가지로 문제를 일으키기 때문입니다. 이는 0.8의 새로운 기능이지만, 0.7.11에서도 발생하는 경고에 대해서는 아래를 참고하세요.

  참고: [#2674](https://www.sqlalchemy.org/trac/ticket/2674)
- **[orm] [bug]**

  ”backref 루프”가 감지될 때, 즉 어트리뷰트 이벤트가 끝없이 다른 두 어트리뷰트 사이의 양방향 할당을 트리거할 때 발생하는 오류 메시지를 개선했습니다. 이 조건은 잘못된 타입의 객체가 할당될 때뿐 아니라, 어트리뷰트가 기존 backref 쌍으로 backref하도록 잘못 구성된 경우에도 발생할 수 있습니다. 0.7.11에도 포함됩니다.

  참고: [#2674](https://www.sqlalchemy.org/trac/ticket/2674)
- **[orm] [bug]**

  기존 프로퍼티를 대체하는 MapperProperty가 매퍼에 할당될 때, 해당 프로퍼티가 단순한 열 기반 프로퍼티가 아니면 경고가 발생합니다. 관계 프로퍼티의 대체는 의도한 것인 경우가 드물며(아예 없을지도?), 보통 매퍼 구성 오류를 의미합니다. 0.7.11에도 포함됩니다.

  참고: [#2674](https://www.sqlalchemy.org/trac/ticket/2674)
- **[orm] [bug]**

  이벤트 핸들러가 after_commit() 핸들러 안에서 Session에 SQL을 실행하려 하면, 그곳에는 진행 중인 유효한 트랜잭션이 없으므로 명확한 오류 메시지가 출력됩니다.

  참고: [#2662](https://www.sqlalchemy.org/trac/ticket/2662)
- **[orm] [bug]**

  자연 기본 키 업데이트를 연쇄 적용하는 과정에서, 키가 복합 키이고 일부 어트리뷰트만 변경된 경우에도 기본 키 변경 감지가 성공합니다.

  참고: [#2665](https://www.sqlalchemy.org/trac/ticket/2665)
- **[orm] [bug]**

  세션에서 삭제된 객체는 트랜잭션이 커밋된 후 해당 세션에서 연관이 완전히 해제됩니다. 즉, [`object_session()`](../orm/session_api.md#sqlalchemy.orm.object_session "sqlalchemy.orm.object_session") 함수가 None을 반환합니다.

  참고: [#2658](https://www.sqlalchemy.org/trac/ticket/2658)
- **[orm] [bug]**

  [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")가 실행 옵션을 잘못 설정하여 이후 [`Query.execution_options()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options") 메서드의 사용을 망가뜨리던 버그를 수정했습니다. Ryan Kelly님 제공.

  참고: [#2661](https://www.sqlalchemy.org/trac/ticket/2661)
- **[orm] [bug]**

  새로운 관계 local/remote 시스템에서 올바르게 동작하도록 `between()` 연산자를 고려하는 방식을 수정했습니다.

  참고: [#1768](https://www.sqlalchemy.org/trac/ticket/1768)
- **[orm] [bug]**

  pending 객체를 “고아(orphan)”로 간주하는 기준이 persistent 객체의 동작과 더 가깝게 일치하도록 수정되었습니다. 즉, 객체는 고아 처리가 활성화된 부모 중 어느 하나에서든 연관이 해제되는 즉시 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 제거됩니다. 이전에는 pending 객체가 고아 처리가 활성화된 모든 부모에서 연관이 해제된 경우에만 제거되었습니다. 레거시 동작을 다시 설정하는 새 플래그 `legacy_is_orphan`이 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 추가되었습니다.

  이 변경에 대한 자세한 논의는 [“pending” 객체를 “고아(orphan)”로 간주하는 방식이 더 적극적으로 변경됨](migration_08.md#legacy-is-orphan-addition)의 변경 설명과 예제 사례를 참고하세요.

  참고: [#2655](https://www.sqlalchemy.org/trac/ticket/2655)
- **[orm] [bug]**

  컬렉션이 매핑된 객체와 연관되거나 연관이 해제될 때마다 실행되는 (아마도 한 번도 사용되지 않았을) “@collection.link” 컬렉션 메서드를 수정했습니다. 이 데코레이터는 테스트되지 않았고 동작하지도 않았습니다. 이 데코레이터 메서드의 이름은 이제 `collection.linker()`이지만, 하위 호환성을 위해 “link”라는 이름도 남아 있습니다. Luca Wehrstedt님 제공.

  참고: [#2653](https://www.sqlalchemy.org/trac/ticket/2653)
- **[orm] [bug]**

  사용자 정의 계측 컬렉션을 만드는 시스템을 일부 수정했습니다. 주로 @collection 데코레이터의 사용이 이제 주어진 클래스의 __mro__를 존중하여, 특정 컬렉션 메서드에 대해 가장 하위 클래스 버전의 로직을 적용합니다. 이전에는 `MappedCollection` 같은 기존 계측 클래스를 서브클래싱할 때 사용자 정의 메서드가 올바르게 해석될지 예측할 수 없었습니다.

  참고: [#2654](https://www.sqlalchemy.org/trac/ticket/2654)
- **[orm] [bug]**

  임의의 수의 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 객체가 생성된 경우 발생할 수 있던 잠재적 메모리 누수를 수정했습니다. sessionmaker가 생성한 익명 서브클래스는 참조가 해제되어도 이벤트 패키지에 남은 클래스 수준 참조 때문에 가비지 컬렉션되지 않았습니다. 이 문제는 이벤트 디스패처와 함께 임시 서브클래스를 사용하는 모든 사용자 정의 시스템에도 적용됩니다. 0.7.10에도 포함됩니다.

  참고: [#2650](https://www.sqlalchemy.org/trac/ticket/2650)
- **[orm] [bug]**

  [`Query.merge_result()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")는 이제 엔티티가 `None`일 수 있는 외부 조인의 행을 오류 없이 로드할 수 있습니다. 0.7.10에도 포함됩니다.

  참고: [#2640](https://www.sqlalchemy.org/trac/ticket/2640)
- **[orm] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 “dynamic” 로더를 수정했습니다. 자동 플러시가 비활성화된 경우에도 backref가 제대로 동작하고, 같은 객체의 추가/제거가 여러 번 일어나는 시나리오에서 이력 이벤트가 더 정확해지는 것을 포함합니다.

  참고: [#2637](https://www.sqlalchemy.org/trac/ticket/2637)
- **[orm] [removed]**

  컬렉션과 연관된 `__instrumentation__` 데이터 구조를 사용하여 사용자 정의 컬렉션을 만드는, 문서화되지 않은(그리고 사용되지 않았기를 바라는) 시스템이 제거되었습니다. 이는 복잡하고 테스트되지 않은 기능이었으며, 본질적으로 데코레이터 방식과 중복되기도 했습니다. orm.collections 모듈에 대한 다른 내부 단순화도 이루어졌습니다.

### examples

- **[examples] [bug]**

  [#2614](https://www.sqlalchemy.org/trac/ticket/2614)의 변경으로 인한 examples/dogpile_caching 예제의 회귀를 수정했습니다.

### sql

- **[sql] [feature]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 그 기반인 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")에 새 인수 `inherit_schema`를 추가했습니다. `True`로 설정하면 타입은 자신의 `schema` 어트리뷰트를 연관된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 것으로 설정합니다. 이는 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 작업 중에도 이루어집니다. 이제 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")가 수행될 때 모든 경우에 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")이 복사되며, `inherit_schema=True`이면 타입은 메서드에 전달된 새 스키마 이름을 갖게 됩니다. 타입이 `CREATE TYPE` 문을 만들어 내므로, PostgreSQL 백엔드와 함께 사용할 때 `schema`가 중요합니다.

  참고: [#2657](https://www.sqlalchemy.org/trac/ticket/2657)
- **[sql] [feature]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")는 이제 단순한 열에 더해 임의의 SQL 표현식 및/또는 함수를 지원합니다. 일반적인 수정자로는 대상 백엔드의 기능에 따라 내림차순 인덱스를 위한 `somecolumn.desc()`와 대소문자를 구분하지 않는 인덱스를 위한 `func.lower(somecolumn)`이 있습니다.

  참고: [#695](https://www.sqlalchemy.org/trac/ticket/695)
- **[sql] [bug]**

  SELECT 상관의 동작이 개선되어, [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")와 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드 및 그에 해당하는 ORM 메서드는 출력이 적법한 SQL인 경우에만 FROM 절을 수정한다는 점에서 여전히 “자동 상관” 동작을 유지합니다. 즉, 상관된 SELECT가 바깥 SELECT의 WHERE, 열, HAVING 절 안의 컨텍스트에서 사용되지 않으면 FROM 절은 그대로 유지됩니다. 두 메서드는 이제 절대적인 FROM 목록이 아니라 기본 “자동 상관”에 대한 조건만 지정합니다.

  참고: [#2668](https://www.sqlalchemy.org/trac/ticket/2668)
- **[sql] [bug]**

  열이 이후 표현식에서 사용될 때 어노테이션이 사라질 수 있던 열 어노테이션에 관한 버그를 수정했습니다. 이 버그는 특히 새 [`remote()`](../orm/relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote") 및 `local()` 어노테이션 함수의 일부 사용에 영향을 줄 수 있었습니다.

  참고: [#1768](https://www.sqlalchemy.org/trac/ticket/1768), [#2660](https://www.sqlalchemy.org/trac/ticket/2660)
- **[sql] [bug]**

  [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자는 이제 `None` 값을 [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null")로 강제 변환합니다.

  참고: [#2496](https://www.sqlalchemy.org/trac/ticket/2496)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 외래 키와 열의 대체 “.key” 이름이 모두 있으면 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")가 실패하던 버그를 수정했습니다. 0.7.10에도 포함됩니다.

  참고: [#2643](https://www.sqlalchemy.org/trac/ticket/2643)
- **[sql] [bug]**

  RETURNING을 지원하지 않는 방언에서 insert().returning()을 컴파일하려고 하면 유용한 정보를 담은 CompileError가 발생합니다.

  참고: [#2629](https://www.sqlalchemy.org/trac/ticket/2629)
- **[sql] [bug]**

  사용자 정의 바인드 처리 코드를 작성할 때 더 쉽게 식별할 수 있도록, 전달되어야 하는 INSERT/UPDATE 바인드 매개변수를 식별하기 위해 컴파일러가 사용하는 “REQUIRED” 기호를 조정했습니다.

  참고: [#2648](https://www.sqlalchemy.org/trac/ticket/2648)

### schema

- **[schema] [bug]**

  [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 [`MetaData.drop_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")은 이제 빈 리스트를 받으면 컬렉션을 무시하는 대신 어떤 항목도 생성/삭제하지 말라는 지시로 받아들입니다.

  참고: [#2664](https://www.sqlalchemy.org/trac/ticket/2664)

### postgresql

- **[postgresql] [feature]**

  PostgreSQL의 전통적인 SUBSTRING 함수 구문 지원을 추가했습니다. 일반 `func.substring()`을 사용하면 “SUBSTRING(x FROM y FOR z)”로 렌더링됩니다. Gunnlaugur Þór Briem님 제공.

  This change is also **backported** to: 0.7.11

  참고: [#2676](https://www.sqlalchemy.org/trac/ticket/2676)
- **[postgresql] [feature]**

  `Comparator.any()` 및 `Comparator.all()` 메서드와 독립 표현식 구성 요소를 추가했습니다. 이 훌륭한 작업을 해 주신 Audrius Kažukauskas님께 깊이 감사드립니다.
- **[postgresql] [bug]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소 안에서 사용하면 `self_group()` 메서드의 매개변수 문제에 관한 오류가 발생하던 [`array()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 구성 요소의 버그를 수정했습니다.

### mysql

- **[mysql] [feature]**

  CyMySQL을 위한 새 방언을 추가했습니다. Hajime Nakagami님 제공.
- **[mysql] [feature]**

  GAE 방언이 이제 URL에서 사용자 이름/비밀번호 인수를 받습니다. Owen Nelson님 제공.
- **[mysql] [bug] [gae]**

  개발 플랫폼과 운영 플랫폼 모두에서 동작하도록 rdbms_apiproxy와 rdbms_googleapi 중 하나의 임포트를 시도하는 조건부 임포트를 `gaerdbms` 방언에 추가했습니다. 또한 이제 `instance` 어트리뷰트를 따릅니다. Sean Lynch님 제공. 0.7.10에도 포함됩니다.

  참고: [#2649](https://www.sqlalchemy.org/trac/ticket/2649)
- **[mysql] [bug]**

  발생한 예외에서 오류 코드를 추출할 수 없을 때 GAE 방언이 None 매치로 인해 실패하지 않습니다. Owen Nelson님 제공.

### mssql

- **[mssql] [feature]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 `mssql_include`와 `mssql_clustered` 옵션을 추가했습니다. 각각 `INCLUDE`와 `CLUSTERED` 키워드를 렌더링합니다. Derek Harland님 제공.
- **[mssql] [feature]**

  이제 임의의 정수 열에 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소를 설정하여 기본 키가 아닌 열에서도 IDENTITY 열의 DDL을 지원합니다. Derek Harland님 제공.

  참고: [#2644](https://www.sqlalchemy.org/trac/ticket/2644)
- **[mssql] [bug]**

  mssql 정보 스키마의 불필요한 .decode() 호출을 py3K 조건문으로 감싸 Py3K에서의 리플렉션을 수정했습니다. 0.7.10에도 포함됩니다.

  참고: [#2638](https://www.sqlalchemy.org/trac/ticket/2638)
- **[mssql] [bug]**

  ”collation”이 이제 기본 문자열 타입에서 지원되면서 문자 타입 CHAR, NCHAR 등의 “collation” 매개변수가 동작하지 않게 된 회귀를 수정했습니다. MSSQL 방언의 TEXT, NCHAR, CHAR, VARCHAR 타입은 이제 기본 타입의 동의어입니다.

### oracle

- **[oracle] [bug]**

  cx_oracle 방언은 더 이상 바인드 매개변수 이름을 `encode()`로 처리하지 않습니다. 이는 Python 3에서 유효하지 않으며 Python 3에서 문이 올바르게 동작하지 못하게 했기 때문입니다. 이제 `supports_unicode_binds`가 False인 경우에만 인코딩하는데, cx_oracle 버전 5 이상을 사용하는 경우 cx_oracle은 여기에 해당하지 않습니다.

### tests

- **[tests] [bug]**

  일부 linux 플랫폼에서 동작하지 않던 test_execute의 “logging” 임포트를 수정했습니다. 0.7.11에도 포함됩니다.

  참고: [#2669](https://www.sqlalchemy.org/trac/ticket/2669)

## 0.8.0b2

릴리스: December 14, 2012

### orm

- **[orm] [feature]**

  Python 표준 라이브러리 `collections.namedtuple()`과 어느 정도의 호환성을 제공하기 위해 `KeyedTuple` 클래스에 `KeyedTuple._asdict()`와 `KeyedTuple._fields`를 추가했습니다.

  참고: [#2601](https://www.sqlalchemy.org/trac/ticket/2601)
- **[orm] [feature]**

  관계의 primary 조인과 secondary 조인을 정의할 때 동의어(synonym)를 사용할 수 있도록 허용합니다.
- **[orm] [bug]**

  이제 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드를 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소와 함께 사용해도 선택되는 엔터티에 간섭하지 않습니다. 기본적으로 다음과 같은 문은:

  ```python
  ua = aliased(User)
  session.query(User.name).select_from(ua).join(User, User.name > ua.name)
  ```

  SELECT의 columns 절을 지정된 대로 별칭이 없는 “user”에서 온 것으로 유지합니다. select_from은 FROM 절에서만 적용됩니다.

  ```sql
  SELECT users.name AS users_name FROM users AS users_1
  JOIN users ON users.name < users_1.name
  ```

  이 동작은 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from")의 원래의 더 오래된 사용 사례, 즉 매핑된 엔터티를 다른 selectable로 다시 기술하는 것과는 대조적이라는 점에 유의하세요:

  ```python
  session.query(User.name).select_from(user_table.select().where(user_table.c.id > 5))
  ```

  이는 다음을 생성합니다.

  ```sql
  SELECT anon_1.name AS anon_1_name FROM (SELECT users.id AS id,
  users.name AS name FROM users WHERE users.id > :id_1) AS anon_1
  ```

  앞의 사용 사례를 방해하던 것은 뒤의 사용 사례가 가진 “별칭 처리” 동작이었습니다. 이제 이 메서드는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")나 [`alias()`](../core/selectable.md#sqlalchemy.sql.expression.alias "sqlalchemy.sql.expression.alias") 같은 SQL 표현식을 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소 같은 매핑된 엔터티와 구분하여 명확히 처리합니다.

  참고: [#2635](https://www.sqlalchemy.org/trac/ticket/2635)
- **[orm] [bug]**

  [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입은 코드가 그런 의도를 나타내는 것처럼 보였음에도 [`MutableBase.coerce()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드를 사용할 수 없었습니다. 이제 이것이 동작하며 간단한 예제를 추가했습니다. 부수적으로 이 이벤트 핸들러의 작동 방식이 변경되어, 새로운 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입이 더 이상 타입별 전역 이벤트 핸들러를 추가하지 않습니다. 0.7.10에도 포함됩니다.

  참고: [#2624](https://www.sqlalchemy.org/trac/ticket/2624)
- **[orm] [bug]**

  별칭 처리/내부 경로 지정 메커니즘의 두 번째 전면 개편으로, 이제 두 서브클래스가 같은 이름의 서로 다른 관계를 가질 수 있으며, 완전한 다형성 로드를 사용할 때 둘 모두에 대한 서브쿼리 또는 조인 즉시 로딩을 동시에 지원합니다.

  참고: [#2614](https://www.sqlalchemy.org/trac/ticket/2614)
- **[orm] [bug]**

  특정 with_polymorphic 로드 안에서 여러 단계의 subqueryload가 KeyError를 발생시키던 버그를 수정했습니다. [#2614](https://www.sqlalchemy.org/trac/ticket/2614)와 동일한 내부 경로 지정 개편을 활용합니다.

  참고: [#2617](https://www.sqlalchemy.org/trac/ticket/2617)
- **[orm] [bug]**

  ”fetch” 동기화 전략에 일치하는 객체가 로컬에 존재하지 않으면 query.update()가 오류를 발생시키던 회귀를 수정했습니다. Scott Torborg님 제공.

  참고: [#2602](https://www.sqlalchemy.org/trac/ticket/2602)

### orm extensions

- **[orm] [extensions] [feature]**

  [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장이 이제 예제 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 클래스를 확장의 일부로 포함합니다.

### engine

- **[engine] [feature]**

  `Connection.connect()`와 `Connection.contextual_connect()` 메서드가 이제 “분기된(branched)” 버전을 반환하므로, 원본에 영향을 주지 않고 반환된 연결에서 [`Connection.close()`](../core/connections.md#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 메서드를 호출할 수 있습니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 컨텍스트 관리자로 사용할 때 대칭성을 제공합니다:

  ```python
  with conn.connect() as c:  # leaves the Connection open
      c.execute("...")

  with engine.connect() as c:  # closes the Connection
      c.execute("...")
  ```
- **[engine] [bug]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")가 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 주어진 경우 해당 연결의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 두 번째 연결을 열지 않고 주어진 연결을 올바르게 사용하도록 수정했습니다.

  This change is also **backported** to: 0.7.10

  참고: [#2604](https://www.sqlalchemy.org/trac/ticket/2604)
- **[engine]**

  [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 “reflect=True” 인수는 사용 중단되었습니다. [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드를 사용하세요.

### sql

- **[sql] [feature]**

  [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소가 이제 다중 값 삽입, 즉 “INSERT INTO table VALUES (…), (…), …”처럼 렌더링되는 INSERT를 지원합니다. PostgreSQL, SQLite, MySQL에서 지원됩니다. 이 작업의 기초를 닦아 준 Idan Kamara님께 큰 감사를 드립니다.

  더 보기

  [Insert의 다중 VALUES 지원](migration_08.md#feature-2623)

  참고: [#2623](https://www.sqlalchemy.org/trac/ticket/2623)
- **[sql] [bug]**

  ”for_update=True” 플래그를 전달하지 않고 server_onupdate=<FetchedValue|DefaultClause>를 사용하면 기본값 객체가 server_default에 적용되어 기존 내용을 덮어쓰던 버그를 수정했습니다. 이 사용법에는 명시적인 for_update=True 인수가 필요하지 않아야 하므로(특히 문서에 이를 사용하지 않는 예제가 있기 때문에), 플래그가 해당 인수에 대응하는 값으로 설정되어 있지 않으면 이제 내부적으로 주어진 기본값 객체의 복사본을 사용하여 처리합니다.

  This change is also **backported** to: 0.7.10

  참고: [#2631](https://www.sqlalchemy.org/trac/ticket/2631)
- **[sql] [bug]**

  [#2410](https://www.sqlalchemy.org/trac/ticket/2410)으로 인해 발생한 회귀를 수정했습니다. 이 회귀에서는 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 작업 중 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")가 SQL 표현식을 파싱하여 부모 테이블을 찾으면서 원래 테이블에 다시 자신을 적용했습니다. 이제 이 작업은 주어진 표현식을 새 테이블에 대응하도록 복사합니다.

  참고: [#2633](https://www.sqlalchemy.org/trac/ticket/2633)
- **[sql] [bug]**

  실제 열 식별자의 크기보다 작은 label_length를 방언에 사용하면 SELECT 문에서 열을 올바르게 렌더링하지 못하던 버그를 수정했습니다.

  참고: [#2610](https://www.sqlalchemy.org/trac/ticket/2610)
- **[sql] [bug]**

  [`DECIMAL`](../core/type_basics.md#sqlalchemy.types.DECIMAL "sqlalchemy.types.DECIMAL") 타입이 이제 DDL을 렌더링할 때 “precision”과 “scale” 인수를 따릅니다.

  참고: [#2618](https://www.sqlalchemy.org/trac/ticket/2618)
- **[sql] [bug]**

  이항 표현식(예: `x1 == x2`)의 “불리언” (즉 `__nonzero__`) 평가를 조정하여, 일부 경우 [`BinaryExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")이 적용하는 “자동 그룹화”가 이 비교를 방해하지 않도록 했습니다. 이전에는 다음과 같은 표현식이:

  ```python
  expr1 = mycolumn > 2
  bool(expr1 == expr1)
  ```

  동일성 비교임에도 `False`로 평가되었습니다. `mycolumn > 2`가 [`BinaryExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")에 배치되기 전에 “그룹화”되어 동일성이 바뀌었기 때문입니다. [`BinaryExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.BinaryExpression "sqlalchemy.sql.expression.BinaryExpression")은 이제 전달된 “원래” 객체를 추적합니다. 또한 `__nonzero__` 메서드는 이제 연산자가 `==` 또는 `!=`일 때만 값을 반환하며, 그 밖의 모든 경우 `TypeError`를 발생시킵니다.

  참고: [#2621](https://www.sqlalchemy.org/trac/ticket/2621)
- **[sql] [bug]**

  [`ColumnOperators.__getitem__()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__getitem__ "sqlalchemy.sql.expression.ColumnOperators.__getitem__")이 구현되어 있을 때 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")에 실수로 list()를 호출하면 무한 루프에 빠지던 함정을 수정했습니다. `__iter__()`를 통해 새로운 NotImplementedError가 발생합니다.
- **[sql] [bug]**

  문이 다른 문 안의 서브쿼리로 사용되는 경우 및 이와 비슷한 상황에서 타입 정보가 손실될 수 있던 type_coerce()의 버그를 수정했습니다. 특히 Oracle/mssql 방언이 limit/offset 래핑을 적용할 때 타입 정보가 손실되곤 했습니다.

  참고: [#2603](https://www.sqlalchemy.org/trac/ticket/2603)
- **[sql] [bug]**

  selectable에 대한 열의 “프록시”를 생성할 때 Column의 “.key”가 사용되지 않던 버그를 수정했습니다. 0.7은 더 넓은 범위의 시나리오에서 “.key”를 따르지 않으므로 0.7에서는 아마 발생하지 않았을 것입니다.

  참고: [#2597](https://www.sqlalchemy.org/trac/ticket/2597)

### postgresql

- **[postgresql] [feature]**

  [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE")를 이제 PostgreSQL 방언에서 사용할 수 있습니다. 사용 가능한 경우 psycopg2의 확장도 사용합니다. Audrius Kažukauskas님 제공.

  참고: [#2606](https://www.sqlalchemy.org/trac/ticket/2606)

### sqlite

- **[sqlite] [bug]**

  외래 키를 리플렉션할 때 레거시 SQLite 인용 문자를 가로채도록, 0.7.9에서 릴리스된 이 SQLite 관련 문제를 추가로 조정했습니다. 큰따옴표뿐만 아니라 대괄호, 백틱, 작은따옴표 같은 다른 인용 문자도 이제 가로챕니다.

  This change is also **backported** to: 0.7.10

  참고: [#2568](https://www.sqlalchemy.org/trac/ticket/2568)

### mssql

- **[mssql] [feature]**

  기본 키 제약 조건의 “name” 리플렉션 지원을 추가했습니다. Dave Moore님 제공.

  참고: [#2600](https://www.sqlalchemy.org/trac/ticket/2600)
- **[mssql] [bug]**

  소유 Table에 “schema”를 사용하면서 Column에 “key”를 사용하면, MSSQL 방언의 “스키마 렌더링” 로직이 .key를 고려하지 않아 결과 행을 찾지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 0.7.10

### oracle

- **[oracle] [bug]**

  DBLINK 원격 데이터베이스를 가리키는 동의어에 접근할 때 Oracle의 테이블 리플렉션을 수정했습니다. 해당 구문은 Oracle 방언에 한동안 존재했지만 지금까지 한 번도 테스트된 적이 없었습니다. 구문은 자기 자신에 연결된 샘플 데이터베이스에서 테스트했지만, 원격 데이터베이스에 테이블 정보를 질의할 때 “owner”로 무엇을 사용해야 하는지에 대해서는 여전히 불확실한 점이 있습니다. 현재는 user_db_links의 “username” 값을 “owner”와 일치시키는 데 사용합니다.

  참고: [#2619](https://www.sqlalchemy.org/trac/ticket/2619)
- **[oracle] [bug]**

  Oracle LONG 타입은 길이 제한이 없는 텍스트 타입이지만 결과 행이 반환될 때 cx_Oracle.LOB 타입을 사용하지 않는 것으로 보이므로, LONG에 cx_Oracle.LOB 필터링이 적용되지 않도록 방언을 고쳤습니다. 0.7.10에도 포함됩니다.

  참고: [#2620](https://www.sqlalchemy.org/trac/ticket/2620)
- **[oracle] [bug]**

  cx_Oracle과 함께 `.prepare()`를 사용하는 방식을 고쳐, 반환 값이 `False`이면 `connection.commit()`을 호출하지 않게 하여 “no transaction” 오류를 피합니다. 이제 2단계 트랜잭션이 SQLAlchemy와 cx_oracle에서 기초적인 수준으로 동작하는 것을 확인했지만, 드라이버에서 관찰된 주의 사항의 영향을 받습니다. 자세한 내용은 문서를 확인하세요. 0.7.10에도 포함됩니다.

  참고: [#2611](https://www.sqlalchemy.org/trac/ticket/2611)

### misc

- **[feature] [sybase]**

  Sybase 방언에 리플렉션 지원을 추가했습니다. 이를 개발하고 테스트하는 모든 작업을 해 준 Ben Trofatter님께 큰 감사를 드립니다.

  참고: [#1753](https://www.sqlalchemy.org/trac/ticket/1753)
- **[feature] [pool]**

  [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 이제 무효화된 연결, 분리된 연결, 풀 용량을 초과한 연결에 대해 발생하는 닫기를 포함하여 모든 connection.close() 작업을 동일하게 로깅합니다.
- **[feature] [pool]**

  [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 이제 연결을 어떻게 “자동 롤백”하고 닫아야 하는지에 관한 기능을 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 문의합니다. 이로써 방언이 트랜잭션 범위를 더 많이 제어할 수 있게 되어, pysqlite와 cx_oracle에 필요할 수 있는 것과 같은 트랜잭션 우회 방법을 더 잘 구현할 수 있습니다.

  참고: [#2611](https://www.sqlalchemy.org/trac/ticket/2611)
- **[feature] [pool]**

  연결이 풀로 반환되면서 자동 롤백되기 전의 이벤트를 포착하는 새로운 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 훅을 추가했습니다. [`ConnectionEvents.rollback()`](../core/events.md#sqlalchemy.events.ConnectionEvents.rollback "sqlalchemy.events.ConnectionEvents.rollback")과 함께 사용하면 모든 롤백 이벤트를 가로챌 수 있습니다.
- **[bug] [firebird]**

  실험적인 “firebird+fdb” 방언에 누락된 “fdb” 임포트를 추가했습니다.

  참고: [#2622](https://www.sqlalchemy.org/trac/ticket/2622)
- **[informix]**

  commit()/rollback() 호출을 건너뛰는 기능과 begin()에서의 일부 하드코딩된 격리 수준 가정을 포함하여, informix 트랜잭션 처리에 관한 일부 잔재를 제거했습니다. 이 방언을 사용하는 사용자가 없고 Informix 데이터베이스에 접근할 수도 없어 이 방언의 상태는 잘 파악되지 않습니다. Informix에 접근할 수 있는 분이 이 방언의 테스트를 돕고 싶다면 알려 주세요.

## 0.8.0b1

릴리스: October 30, 2012

### general

- **[general] [removed]**

  ”sqlalchemy.exc”의 동의어인 “sqlalchemy.exceptions”가 완전히 제거되었습니다.

  참고: [#2433](https://www.sqlalchemy.org/trac/ticket/2433)
- **[general]**

  SQLAlchemy 0.8은 이제 Python 2.5 이상을 대상으로 합니다. Python 2.4는 더 이상 지원하지 않습니다.

### orm

- **[orm] [feature]**

  relationship() 내부의 대대적인 재작성으로, 이제 복합 외래 키 안에서 자기 자신을 가리키는 열을 포함하는 조인 조건을 사용할 수 있습니다. 매우 특수한 primaryjoin 조건을 위한 새로운 API가 추가되어, 필요할 때 어노테이션 함수 remote()와 foreign()을 표현식 안에 인라인으로 배치하여 SQL 함수, CAST 등에 기반한 조건을 처리할 수 있습니다. 반쯤 비공개인 _local_remote_pairs 방식을 사용하던 이전 레시피는 이 새로운 방식으로 업그레이드할 수 있습니다.

  더 보기

  [재작성된 _orm.relationship() 메커니즘](migration_08.md#feature-relationship-08)

  참고: [#1401](https://www.sqlalchemy.org/trac/ticket/1401)
- **[orm] [feature]**

  새로운 독립 함수 with_polymorphic()은 query.with_polymorphic()의 기능을 독립된 형태로 제공합니다. “of_type()” 수정자 대신 조인의 대상으로 사용하는 것을 포함하여 쿼리 안의 어떤 엔터티에도 적용할 수 있습니다.

  참고: [#2333](https://www.sqlalchemy.org/trac/ticket/2333)
- **[orm] [feature]**

  어트리뷰트의 of_type() 구성 요소가 이제 with_polymorphic 구성 요소뿐만 아니라 aliased() 클래스 구성 요소도 받으며, query.join(), any(), has()는 물론 즉시 로더 subqueryload(), joinedload(), contains_eager()와도 함께 동작합니다.

  참고: [#1106](https://www.sqlalchemy.org/trac/ticket/1106), [#2438](https://www.sqlalchemy.org/trac/ticket/2438)
- **[orm] [feature]**

  매핑된 클래스의 이벤트 수신이 개선되어 매핑되지 않은 클래스도 인스턴스 이벤트와 매퍼 이벤트에 지정할 수 있습니다. propagate=True 플래그를 전달하면 설정된 이벤트가 해당 클래스의 서브클래스에 자동으로 설정되며, 해당 클래스 자체가 나중에 매핑되면 그 시점에 그 클래스에도 이벤트가 설정됩니다.

  참고: [#2585](https://www.sqlalchemy.org/trac/ticket/2585)
- **[orm] [feature]**

  ”지연 선언적 리플렉션” 시스템이 새로운 DeferredReflection 클래스를 사용하여 declarative 확장 자체로 옮겨졌습니다. 이 클래스는 이제 단일 테이블 상속과 조인 테이블 상속 사용 사례 모두에서 테스트됩니다.

  참고: [#2485](https://www.sqlalchemy.org/trac/ticket/2485)
- **[orm] [feature]**

  매퍼, 객체 등의 내부를 검사하는 범용 관문 역할을 하는 새로운 코어 함수 “inspect()”를 추가했습니다. Mapper와 InstanceState 객체에는 열에 묶인 프로퍼티나 관계에 묶인 프로퍼티용 필터를 포함한 매핑된 어트리뷰트 검사, 현재 객체 상태 검사, 어트리뷰트 이력 검사 등을 할 수 있는 공개 API가 보강되었습니다.

  참고: [#2208](https://www.sqlalchemy.org/trac/ticket/2208)
- **[orm] [feature]**

  session.begin_nested() 안에서 rollback()을 호출하면 이제 해당 트랜잭션 범위 안에서 순 변경이 있었던 객체, 즉 dirty 상태였거나 플러시에서 수정된 객체만 만료됩니다. 이로써 begin_nested()의 전형적인 사용 사례, 즉 소수의 객체만 변경하는 경우에 해당 하위 트랜잭션에서 수정되지 않은 바깥의 더 큰 객체 집합의 데이터를 그대로 둘 수 있습니다.

  참고: [#2452](https://www.sqlalchemy.org/trac/ticket/2452)
- **[orm] [feature]**

  유틸리티 기능 Session.enable_relationship_loading()을 추가했으며, 이는 relationship.load_on_pending을 대체합니다. 다만 두 기능 모두 사용을 피해야 합니다.

  참고: [#2372](https://www.sqlalchemy.org/trac/ticket/2372)
- **[orm] [feature]**

  column_property(), relationship(), composite()에 .info 딕셔너리 인수 지원을 추가했습니다. 모든 MapperProperty 클래스에서 자동 생성되는 .info 딕셔너리를 전반적으로 사용할 수 있습니다.
- **[orm] [feature]**

  매핑된 컬렉션에 None을 추가하거나 제거하면 이제 어트리뷰트 이벤트가 생성됩니다. 이전에는 일부 경우 None 추가가 무시되었습니다. 관련 항목:

  참고: [#2229](https://www.sqlalchemy.org/trac/ticket/2229)
- **[orm] [feature]**

  매핑된 컬렉션에 None이 있으면 이제 플러시 중에 오류가 발생합니다. 이전에는 컬렉션의 None 값이 조용히 무시되었습니다.

  참고: [#2229](https://www.sqlalchemy.org/trac/ticket/2229)
- **[orm] [feature]**

  Query.update() 메서드는 이제 업데이트되는 테이블에 대해 더 관대합니다. 일반 Table 객체가 더 잘 지원되며, 추가로 조인 상속 서브클래스를 update()와 함께 사용할 수 있습니다. 서브클래스 테이블이 업데이트의 대상이 되고, 부모 테이블이 WHERE 절에서 참조되면 컴파일러가 WHERE 절을 만족시키기 위해 방언이 허용하는 UPDATE..FROM 구문을 사용합니다. “values” 딕셔너리에 열을 객체로 지정하면 MySQL의 다중 테이블 업데이트 기능도 지원됩니다. PG의 DELETE..USING 역시 아직 Core에서 사용할 수 없습니다.
- **[orm] [feature]**

  새로운 세션 이벤트 after_transaction_create와 after_transaction_end를 사용하면 새 SessionTransaction 객체를 추적할 수 있습니다. 객체를 검사하면 세션이 처음 활성화되는 시점과 비활성화되는 시점을 판단하는 데 사용할 수 있습니다.
- **[orm] [feature]**

  Query는 이제 사용 중인 해당 TypeEngine 객체에 “hashable=False” 플래그를 설정하면 해시할 수 없는 타입을 포함하는 엔터티/스칼라 혼합 “튜플” 행을 로드할 수 있습니다. 해시할 수 없는 타입(일반적으로 리스트)을 반환하는 사용자 정의 타입은 이 플래그를 False로 설정할 수 있습니다.

  참고: [#2592](https://www.sqlalchemy.org/trac/ticket/2592)
- **[orm] [feature]**

  Query는 이제 select()와 같은 방식으로 기본적으로 “자동 상관(auto correlate)”을 수행합니다. 이전에는 다른 쿼리의 서브쿼리로 사용되는 Query에서 안쪽 테이블을 바깥쪽과 상관시키려면 correlate() 메서드를 명시적으로 호출해야 했습니다. 언제나처럼 correlate(None)은 상관을 비활성화합니다.

  참고: [#2179](https://www.sqlalchemy.org/trac/ticket/2179)
- **[orm] [feature]**

  after_attach 이벤트는 이제 Session.add(), Session.merge() 등에서 객체가 Session.new 또는 Session.identity_map에 자리 잡은 후에 발생하므로, 이벤트가 호출될 때 객체가 이 컬렉션에 나타납니다. 연결 전 객체로 autoflush가 필요한 사용 사례를 위해 before_attach 이벤트를 추가했습니다.

  참고: [#2464](https://www.sqlalchemy.org/trac/ticket/2464)
- **[orm] [feature]**

  플러시의 “execute” 부분 안에서 지원되지 않는 메서드를 사용하면 Session이 경고를 발생시킵니다. 이는 after_insert(), after_update() 등의 매퍼 수준 플러시 이벤트 안에서 호출되는 익숙한 메서드 add(), delete() 등과, 컬렉션 및 관련 객체 조작을 말합니다. 플러시 계획 실행 중에 Session을 조작하면 SQLAlchemy가 결과를 보장할 수 없다는 점은 오랫동안 눈에 띄게 문서화되어 있었지만, 사용자들이 여전히 그렇게 하고 있어 이제 경고가 생겼습니다. 언젠가 Session이 플러시 안에서 이러한 작업을 지원하도록 개선될 수도 있지만, 지금은 결과를 보장할 수 없습니다.
- **[orm] [feature]**

  ORM 엔터티를 코어 select() 구성 요소뿐만 아니라 select()의 select_from(), correlate(), correlate_except() 메서드에도 전달할 수 있으며, 여기서 엔터티는 selectable로 풀립니다.

  참고: [#2245](https://www.sqlalchemy.org/trac/ticket/2245)
- **[orm] [feature]**

  코어 SQL 구성 요소를 사용할 때 매핑된 어트리뷰트를 기반으로 관계 조인 조건을 자동 렌더링하는 기능을 일부 지원합니다. 예를 들어 select([SomeClass]).where(SomeClass.somerelationship)은 “someclass”에서 SELECT를 렌더링하고 “somerelationship”의 primaryjoin을 WHERE 절로 사용합니다. 이는 코어 SQL 컨텍스트에서 사용될 때 “SomeClass.somerelationship”이 갖던 이전 의미를 바꿉니다. 이전에는 부모 selectable로 “해석”되었는데, 일반적으로 유용하지 않았습니다. query.filter()와도 함께 동작합니다. 관련 항목:

  참고: [#2245](https://www.sqlalchemy.org/trac/ticket/2245)
- **[orm] [feature]**

  declarative_base()의 클래스 레지스트리는 이제 WeakValueDictionary입니다. 따라서 참조가 해제된 “Base”의 서브클래스는 *다른 매퍼나 슈퍼클래스 매퍼가 참조하고 있지 않으면* 가비지 컬렉션됩니다. 이 티켓의 다음 참고 사항을 확인하세요.

  참고: [#2526](https://www.sqlalchemy.org/trac/ticket/2526)
- **[orm] [feature]**

  믹스인 사용 여부와 관계없이, 단일 상속 선언적 서브클래스의 열 충돌은 문서에 설명된 새로운 @declared_attr 사용법으로 해결할 수 있습니다.

  참고: [#2472](https://www.sqlalchemy.org/trac/ticket/2472)
- **[orm] [feature]**

  declared_attr을 이제 믹스인이 아닌 클래스에서도 사용할 수 있습니다. 다만 이는 일반적으로 단일 상속 서브클래스의 열 충돌 해결에만 유용합니다.

  참고: [#2472](https://www.sqlalchemy.org/trac/ticket/2472)
- **[orm] [feature]**

  declared_attr을 이제 Column이나 MapperProperty가 아닌 어트리뷰트에도 사용할 수 있습니다. 여기에는 모든 사용자 정의 값과 연관 프록시 객체가 포함됩니다.

  참고: [#2517](https://www.sqlalchemy.org/trac/ticket/2517)
- **[orm] [feature]**

  클래스 자체의 참조가 해제될 때 상속 매퍼를 가비지 컬렉션하는 기능을 *매우 제한적으로* 지원합니다. 매퍼는 자체 테이블이 없어야 하고(즉 단일 테이블 상속만) 다형성 어트리뷰트가 설정되어 있지 않아야 합니다. 이로써 자체 테이블이나 매핑 지시문이 없는, 선언적으로 매핑된 클래스의 임시 서브클래스를 만들고 단위 테스트에서 참조가 해제될 때 가비지 컬렉션되게 하는 사용 사례가 가능해집니다.

  참고: [#2526](https://www.sqlalchemy.org/trac/ticket/2526)
- **[orm] [feature]**

  Declarative는 이제 문자열 이름뿐만 아니라 모듈을 포함한 전체 한정 이름으로도 클래스 레지스트리를 유지합니다. 이제 relationship() 안에서 모듈로 한정된 문자열을 기준으로 같은 이름을 가진 여러 클래스를 조회할 수 있습니다. 둘 이상의 클래스가 같은 이름을 공유할 때 단순 클래스 이름으로 조회하면 이제 유용한 정보를 담은 오류 메시지가 발생합니다.

  참고: [#2338](https://www.sqlalchemy.org/trac/ticket/2338)
- **[orm] [feature]**

  이제 디스크립터뿐만 아니라 모든 비 ORM 타입의, 열을 재정의하는 클래스 바인딩 어트리뷰트를 제공할 수 있습니다.

  참고: [#2535](https://www.sqlalchemy.org/trac/ticket/2535)
- **[orm] [feature]**

  고유한 이름의 열을 가진 쿼리를 생성하는 두 가지 대안 전략을 제공하기 위해 Query.subquery()에 with_labels와 reduce_columns 키워드 인수를 추가했습니다.

  참고: [#1729](https://www.sqlalchemy.org/trac/ticket/1729)
- **[orm] [feature]**

  만료/어트리뷰트 새로 고침/컬렉션 교체로 인해 계측된 컬렉션에 대한 참조가 더 이상 부모 클래스와 연관되지 않는데, 이제 분리된 그 컬렉션에 추가나 제거 작업이 들어오면 경고가 발생합니다.

  참고: [#2476](https://www.sqlalchemy.org/trac/ticket/2476)
- **[orm] [bug]**

  두 테이블이 조인 상속으로 관련되어 있고 FK 의존성이 inherit_condition의 일부가 아니면, ORM은 플러시 중에 두 테이블 사이의 FK 의존성이 중요하지 않다고 판단하기 위해 추가적인 노력을 기울입니다. 덕분에 사용자가 use_alter 지시문을 쓰지 않아도 됩니다.

  참고: [#2527](https://www.sqlalchemy.org/trac/ticket/2527)
- **[orm] [bug]**

  계측 이벤트 class_instrument(), class_uninstrument(), attribute_instrument()는 이제 listen()에 지정된 클래스의 자손 클래스에 대해서만 발생합니다. 이전에는 전달된 “target” 인수와 관계없이 이벤트 리스너가 모든 경우에 모든 클래스를 수신하도록 지정되었습니다.

  참고: [#2590](https://www.sqlalchemy.org/trac/ticket/2590)
- **[orm] [bug]**

  여러 수준의 서브클래스를 임의의 순서로 보내거나 중간 클래스를 빠뜨리고 보내는 경우에도 with_polymorphic()이 올바른 순서로, 올바른 상속 테이블과 함께 JOIN을 생성합니다.

  참고: [#1900](https://www.sqlalchemy.org/trac/ticket/1900)
- **[orm] [bug]**

  특정한 “join depth”를 제공하지 않은 상태에서 공통 기반을 공유하는 서브클래스 엔터티의 체인을 다루는 조인/서브쿼리 즉시 로딩을 개선했습니다. 기반 클래스를 “순환”의 원인으로 간주하지 않고, “순환”을 감지하기 전에 각 서브클래스 매퍼로 개별적으로 체인을 이어 갑니다.

  참고: [#2481](https://www.sqlalchemy.org/trac/ticket/2481)
- **[orm] [bug]**

  Session.is_modified()의 “passive” 플래그는 더 이상 아무 효과가 없습니다. is_modified()는 모든 경우에 로컬 메모리의 수정 플래그만 확인하며 SQL을 내보내거나 로더 콜러블/이니셜라이저를 호출하지 않습니다.

  참고: [#2320](https://www.sqlalchemy.org/trac/ticket/2320)
- **[orm] [bug]**

  single-parent=True 없이 일대다 또는 다대다에서 delete-orphan 캐스케이드를 사용할 때 발생하던 경고가 이제 오류입니다. 어떤 경우든 ORM은 이 경고 이후 제대로 동작하지 못했습니다.

  참고: [#2405](https://www.sqlalchemy.org/trac/ticket/2405)
- **[orm] [bug]**

  before_flush(), before_update() 등의 플러시 이벤트 안에서 발생하는 지연 로드는 이제 지연 로드 쿼리에 사용되는 PK/FK 값의 고려와 관련하여 이벤트가 아닌 코드에서와 같은 방식으로 동작합니다. 이전에는 특히 플러시 안에서 호출될 때 부모 PK/FK 값의 “이전” 값을 기준으로 지연 로드가 관련 항목을 로드하도록 하는 특수 플래그가 설정되었습니다. 이제 이런 방식으로 로드하라는 신호는 작업 단위가 실제로 그렇게 로드해야 하는 곳으로 국한됩니다. UOW는 before_update() 이벤트가 호출되기 전에 이러한 컬렉션을 로드하기도 하므로, 플러시 이벤트 안에서 접근할 때 컬렉션이 “이전” 데이터를 나타내는지 “새” 데이터를 나타내는지는 지연 로드가 발생한 시점에 따라 “passive_updates” 사용 여부의 영향을 받을 수 있습니다. 이 변경은 사용자 이벤트 코드가 이전 동작에 의존했을 극히 드문 경우에 하위 호환되지 않습니다.

  참고: [#2350](https://www.sqlalchemy.org/trac/ticket/2350)
- **[orm] [bug]**

  이벤트 리스너로 인한 플러시 이후의 추가 상태에 관한 내용이 이어집니다. 보통 after_insert(), after_update() 등에서의 열 어트리뷰트 set 이벤트를 통해 어트리뷰트 관점에서 “dirty”로 표시된 상태는, 플러시의 일부였던 인스턴스뿐만 아니라 모든 경우에 “history” 플래그가 재설정됩니다. 그 결과 이 “dirty” 상태는 플러시 이후로 이어지지 않으며 UPDATE 문을 만들지 않습니다. 이에 대한 경고가 발생합니다. set_committed_state() 메서드를 사용하면 이력 이벤트를 만들지 않고 객체에 어트리뷰트를 할당할 수 있습니다.

  참고: [#2566](https://www.sqlalchemy.org/trac/ticket/2566), [#2582](https://www.sqlalchemy.org/trac/ticket/2582)
- **[orm] [bug]**

  믹스인의 @declared_attr Column과 직접 정의된 Column 사이에 서서히 생겨난 불일치를 수정했습니다. 두 경우 모두 Column은 선언된 클래스의 테이블에는 적용되지만 조인 상속 서브클래스의 테이블에는 적용되지 않습니다. 이전에는 직접 정의된 Column이 기반 테이블과 하위 테이블 모두에 배치되었는데, 이는 일반적으로 원하는 동작이 아닙니다.

  참고: [#2565](https://www.sqlalchemy.org/trac/ticket/2565)
- **[orm] [bug]**

  부모 클래스 자체가 Table이 아니라 join() 또는 select() 문에 직접 또는 조인 상속을 통해 매핑된 경우에도, Declarative가 이제 단일 테이블 상속 서브클래스에 선언된 열을 부모 클래스의 테이블로 전파할 수 있습니다.

  참고: [#2549](https://www.sqlalchemy.org/trac/ticket/2549)
- **[orm] [bug]**

  uselist=False를 “dynamic” 로더와 함께 사용하면 오류가 발생합니다. 0.7.9에서는 경고입니다.
- **[orm] [removed]**

  MutableType 클래스와 PickleType 및 postgresql.ARRAY의 mutable=True 플래그를 포함한 ORM의 레거시 “mutable” 시스템을 제거했습니다. ORM은 0.7에서 도입된 sqlalchemy.ext.mutable 확장을 사용하여 제자리 변경을 감지합니다. MutableType과 관련 구성 요소의 제거로 SQLAlchemy 내부의 복잡성이 크게 줄었습니다. 이 방식은 사용 시 Session의 전체 내용을 스캔해야 했기 때문에 성능이 좋지 않았습니다.

  참고: [#2442](https://www.sqlalchemy.org/trac/ticket/2442)
- **[orm] [removed]**

  제거된 사용 중단 식별자:

  - allow_null_pks mapper() 인수(allow_partial_pks 사용)
  - _get_col_to_prop() 매퍼 메서드(get_property_by_column() 사용)
  - Session.merge()의 dont_load 인수(load=True 사용)
  - sqlalchemy.orm.shard 모듈(sqlalchemy.ext.horizontal_shard 사용)
- **[orm] [moved]**

  InstrumentationManager 인터페이스와 이와 관련된 대체 클래스 구현 시스템 전체가 이제 sqlalchemy.ext.instrumentation으로 옮겨졌습니다. 이는 거의 사용되지 않으면서 클래스 계측 메커니즘에 상당한 복잡성과 오버헤드를 더하는 시스템입니다. 새로운 구조에서는 InstrumentationManager를 실제로 임포트할 때까지 사용되지 않은 상태로 남아 있다가, 임포트되는 시점에 코어에 부트스트랩됩니다.

### examples

- **[examples]**

  Beaker 캐싱 예제가 [dogpile.cache](https://dogpilecache.readthedocs.io/)를 사용하도록 변환되었습니다. 이는 Beaker 캐싱 내부를 만든 사람이 작성한 새로운 캐싱 라이브러리로, 크게 개선되고 단순해지고 현대화된 캐싱 시스템입니다.

  더 보기

  [Dogpile 캐싱](../orm/examples.md#examples-caching)

  참고: [#2589](https://www.sqlalchemy.org/trac/ticket/2589)

### engine

- **[engine] [feature]**

  연결 이벤트 리스너를 이제 Engine 객체뿐만 아니라 개별 Connection 객체에도 연결할 수 있습니다.

  참고: [#2511](https://www.sqlalchemy.org/trac/ticket/2511)
- **[engine] [feature]**

  before_cursor_execute 이벤트가 이른바 “_cursor_execute” 이벤트에서도 발생합니다. 이는 보통 INSERT에 RETURNING을 사용하지 않을 때 별도로 호출되는, 기본 키에 바인딩된 시퀀스와 기본값 생성 SQL 구문의 특수한 실행입니다.

  참고: [#2459](https://www.sqlalchemy.org/trac/ticket/2459)
- **[engine] [feature]**

  테스트 스위트가 사용하는 라이브러리를 조금 옮겨 다시 SQLAlchemy 설치의 일부가 되도록 했습니다. 또한 새로운 sqlalchemy.testing.suite 패키지에 새 테스트 스위트가 있습니다. 이는 외부 방언을 위한 범용 테스트 스위트를 제공하는 것을 목표로 개발 중인 시스템입니다. SQLAlchemy 외부에서 유지 관리되는 방언은 새 테스트 픽스처를 자체 테스트의 프레임워크로 사용할 수 있으며, 방언에 초점을 맞춘 테스트의 “적합성” 스위트를 무료로 얻게 됩니다. 여기에는 테스트할 특정 기능을 활성화하거나 비활성화할 수 있는 개선된 “requirements” 시스템이 포함됩니다.
- **[engine] [feature]**

  엔트리포인트를 사용하지 않고 프로세스 내에서 새 방언을 등록하는 새로운 시스템을 추가했습니다. 문서의 “Registering New Dialects”를 참조하세요.

  참고: [#2462](https://www.sqlalchemy.org/trac/ticket/2462)
- **[engine] [feature]**

  bindparam()에 “value” 또는 “callable” 매개변수가 전달되지 않은 경우, “required” 플래그를 명시적으로 전달하지 않으면 기본적으로 True로 설정됩니다. 이로써 문을 실행할 때 None을 암묵적으로 할당하는 대신 최종 바인드 매개변수 컬렉션에 해당 매개변수가 있는지 확인합니다.

  참고: [#2556](https://www.sqlalchemy.org/trac/ticket/2556)
- **[engine] [feature]**

  실행 컨텍스트가 타입 프로세서에 접근할 수 있게 하는 추가 훅을 포함하여, Akiban 데이터베이스 같은 고도로 특수화된 시스템을 더 잘 지원하기 위해 “dialect” API를 여러모로 조정했습니다.
- **[engine] [feature]**

  Inspector.get_primary_keys()는 사용 중단되었습니다. Inspector.get_pk_constraint()를 사용하세요. Diana Clarke님 제공.

  참고: [#2422](https://www.sqlalchemy.org/trac/ticket/2422)
- **[engine] [feature]**

  추가적인 함수 속도 향상을 구현할 시간이 날 때를 위해 새로운 C 확장 모듈 “utils”를 추가했습니다.
- **[engine] [bug]**

  Inspector.get_table_names()의 order_by=”foreign_key” 기능이 util.sort_tables 및 metadata.sorted_tables와 일관되도록 이제 의존 대상 테이블을 먼저 정렬합니다.
- **[engine] [bug]**

  데이터베이스 재시작이 여러 연결에 영향을 준 경우, 한 번만 폐기하면 되는데도 각 연결이 개별적으로 풀의 새로운 폐기를 호출하던 버그를 수정했습니다.

  참고: [#2522](https://www.sqlalchemy.org/trac/ticket/2522)
- **[engine] [bug]**

  select().apply_labels()의 .c. 어트리뷰트에 있는 열 이름은, 별도로 이름이 지정된 .key를 가진 열의 경우 이제 <tablename>_<colname> 대신 <tablename>_<colkey>를 기반으로 합니다.

  참고: [#2397](https://www.sqlalchemy.org/trac/ticket/2397)
- **[engine] [bug]**

  Table의 autoload_replace 플래그가 False이면, 이미 선언된 열을 참조하는 리플렉션된 외래 키 제약 조건은 모두 건너뜁니다. Python에서 선언된 열이 Python 내 ForeignKey 또는 ForeignKeyConstraint 선언을 지정하는 작업을 맡는다고 가정하기 때문입니다.
- **[engine] [bug]**

  ResultProxy 메서드 inserted_primary_key, last_updated_params(), last_inserted_params(), postfetch_cols(), prefetch_cols()는 모두 주어진 문이 컴파일된 구성 요소이며 상황에 맞게 insert() 또는 update() 문인지 확인하고, 그렇지 않으면 InvalidRequestError를 발생시킵니다.

  참고: [#2498](https://www.sqlalchemy.org/trac/ticket/2498)
- **[engine]**

  ResultProxy.last_inserted_ids가 제거되고 inserted_primary_key로 대체되었습니다.

### sql

- **[sql] [feature]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 새로운 메서드 [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")를 추가했습니다. 이 메서드는 새로운 옵션 집합을 참조하는 부모 객체의 복사본을 만든다는 점에서 [`Connection.execution_options()`](../core/connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")와 비슷하게 동작합니다. 이 메서드를 사용하면 각 엔진이 동일한 기반 연결 풀을 공유하는 샤딩 방식을 구축할 수 있습니다. 이 메서드는 ORM의 수평 샤드 레시피에서도 테스트되었습니다.

  더 보기

  [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")
- **[sql] [feature]**

  Core의 연산자 시스템을 대대적으로 재작업하여, 타입 수준에서 기존 연산자를 재정의하고 새 연산자를 추가할 수 있게 했습니다. ORM이 comparator_factory를 허용해 온 방식과 비슷하게, 열 표현식으로 내보내지는 연산을 추가하거나 재정의하는 새 타입을 기존 타입에서 만들 수 있습니다. 새로운 구조는 이 기능을 Core로 옮겨, 기존 타입 전파 동작을 사용해 깔끔하게 전파되면서 모든 경우에 일관되게 사용할 수 있게 합니다.

  참고: [#2547](https://www.sqlalchemy.org/trac/ticket/2547)
- **[sql] [feature]**

  이를 보완하기 위해 이제 타입이 “바인드 표현식”과 “열 표현식”을 제공할 수 있으며, 이를 통해 열별 또는 바인드별로 컴파일 시점에 SQL 표현식을 문에 주입할 수 있습니다. 이는 Python 수준이 아니라 SQL 수준에서 바인드 동작과 결과 동작을 보강해야 하는 타입의 사용 사례에 맞춘 것입니다. 투명한 암호화/복호화, PostGIS 함수 사용 등의 방식이 가능해집니다.

  참고: [#1534](https://www.sqlalchemy.org/trac/ticket/1534), [#2547](https://www.sqlalchemy.org/trac/ticket/2547)
- **[sql] [feature]**

  Core 연산자 시스템이 이제 getitem 연산자, 즉 Python의 대괄호 연산자를 포함합니다. 우선은 PostgreSQL ARRAY 타입에 인덱스와 슬라이스 동작을 제공하는 데 사용되며, ORM 수준의 사용자 정의 연산자 방식은 물론 타입 수준에서도 적용할 수 있는 사용자 정의 __getitem__ 방식을 최종 사용자가 정의할 수 있는 훅도 제공합니다. lshift (<<)와 rshift (>>)도 선택적 연산자로 지원됩니다.

  이 변경의 영향으로, ORM이 synonym() 또는 그 밖의 “디스크립터로 감싼” 방식과 함께 사용하는 디스크립터 기반 __getitem__ 방식은 이 동작을 유지하려면 사용자 정의 비교자를 사용하기 시작해야 한다는 점에 유의하세요.
- **[sql] [feature]**

  사용자 정의 연산자, 즉 `op()` 메서드로 부여되는 연산자의 우선순위를 결정하는 규칙을 개정했습니다. 이전에는 모든 경우에 가장 작은 우선순위가 적용되었지만, 이제 기본 우선순위는 0으로, “쉼표”(`func` 호출의 인수 목록에 사용되는 것 등)와 “AS”를 제외한 모든 연산자보다 낮으며, `op()` 메서드의 “precedence” 인수로 사용자 지정할 수도 있습니다.

  참고: [#2537](https://www.sqlalchemy.org/trac/ticket/2537)
- **[sql] [feature]**

  모든 String 타입에 “collation” 매개변수를 추가했습니다. 지정하면 COLLATE <collation>으로 렌더링됩니다. 이는 이제 MySQL, SQLite, PostgreSQL을 포함한 여러 데이터베이스가 지원하는 COLLATE 키워드를 지원하기 위한 것입니다.

  참고: [#2276](https://www.sqlalchemy.org/trac/ticket/2276)
- **[sql] [feature]**

  이제 operators.custom_op()와 UnaryExpression()을 결합하여 사용자 정의 단항 연산자를 사용할 수 있습니다.
- **[sql] [feature]**

  GenericFunction과 func.*를 개선하여, 사용자 정의 GenericFunction 서브클래스를 선택적으로 패키지 이름을 사용해 클래스 이름으로 func.* 네임스페이스에서 자동으로 사용할 수 있게 하고, 렌더링되는 이름을 func.*에서 식별되는 이름과 다르게 할 수 있게 했습니다.
- **[sql] [feature]**

  cast()와 extract() 구성 요소가 이제 func.* 접근자를 통해서도 생성됩니다. 사용자는 자연스럽게 func.*에서 이러한 이름에 접근하려 하므로, 반환되는 객체가 FunctionElement는 아니더라도 기대하는 대로 동작하는 편이 낫기 때문입니다.

  참고: [#2562](https://www.sqlalchemy.org/trac/ticket/2562)
- **[sql] [feature]**

  이제 새로운 inspect() 서비스를 사용하여 Inspector 객체를 얻을 수 있습니다. 다음의 일부입니다.

  참고: [#2208](https://www.sqlalchemy.org/trac/ticket/2208)
- **[sql] [feature]**

  column_reflect 이벤트가 이제 “table” 앞에 첫 번째 인수로 Inspector 객체를 받습니다. 아주 새로운 이 이벤트의 0.7 버전을 사용하는 코드는 첫 번째 인수로 “inspector” 객체를 추가하도록 수정해야 합니다.

  참고: [#2418](https://www.sqlalchemy.org/trac/ticket/2418)
- **[sql] [feature]**

  결과 집합의 열 대상 지정 동작이 이제 기본적으로 대소문자를 구분합니다. SQLAlchemy는 오랫동안 이러한 값에 대소문자를 구분하지 않는 변환을 실행해 왔는데, 아마도 Oracle과 Firebird 같은 방언의 초기 대소문자 구분 문제를 완화하기 위한 것이었습니다. 이러한 문제는 더 최신 버전에서 더 깔끔하게 해결되었으므로, 식별자에 lower()를 호출하는 성능 부담을 제거했습니다. create_engine()에 “case_insensitive=False”를 설정하면 대소문자를 구분하지 않는 비교를 다시 활성화할 수 있습니다.

  참고: [#2423](https://www.sqlalchemy.org/trac/ticket/2423)
- **[sql] [feature]**

  insert.values() 또는 update.values()에 대상 테이블에 없는 키가 있을 때 발생하던 “unconsumed column names” 경고가 이제 예외입니다.

  참고: [#2415](https://www.sqlalchemy.org/trac/ticket/2415)
- **[sql] [feature]**

  ForeignKey, ForeignKeyConstraint에 “MATCH” 절을 추가했습니다. Ryan Kelly님 제공.

  참고: [#2502](https://www.sqlalchemy.org/trac/ticket/2502)
- **[sql] [feature]**

  쿼리의 다른 곳에서 자기 자신과 관련될 것으로 가정되는 테이블 별칭에서의 DELETE와 UPDATE 지원을 추가했습니다. Ryan Kelly님 제공.

  참고: [#2507](https://www.sqlalchemy.org/trac/ticket/2507)
- **[sql] [feature]**

  select()에 correlate_except() 메서드가 있으며, 전달된 것을 제외한 모든 selectable을 자동으로 상관시킵니다.
- **[sql] [feature]**

  prefix_with() 메서드를 이제 select(), insert(), update(), delete() 각각에서 모두 동일한 API로 사용할 수 있습니다. 여러 번의 prefix 호출을 받으며, 접두사를 한 종류의 방언으로 제한할 수 있도록 “방언 이름”도 받습니다.

  참고: [#2431](https://www.sqlalchemy.org/trac/ticket/2431)
- **[sql] [feature]**

  select() 구성 요소에 reduce_columns() 메서드를 추가했습니다. util.reduce_columns 유틸리티 함수를 사용해 열을 인라인으로 교체하여 동등한 열을 제거합니다. reduce_columns()에는 이름이 같은 열로만 축소를 제한하는 “with_only_synonyms”도 추가되었습니다. 사용 중단된 fold_equivalents() 기능은 제거되었습니다.

  참고: [#1729](https://www.sqlalchemy.org/trac/ticket/1729)
- **[sql] [feature]**

  부정(NOT LIKE)을 더 잘 처리하고, Firebird의 STARTING WITH 같은 경우처럼 렌더링되는 SQL을 변경할 수 있게 컴파일 시점에 조립하도록 startswith(), endswith(), contains() 연산자를 재작업했습니다.

  참고: [#2470](https://www.sqlalchemy.org/trac/ticket/2470)
- **[sql] [feature]**

  새로운 schema.CreateColumn 구성 요소에 대해 @compiles 함수를 작성하여 각 Column의 렌더링에 개별적으로 접근할 수 있게 하는 훅을 CREATE TABLE 렌더링 시스템에 추가했습니다.

  참고: [#2463](https://www.sqlalchemy.org/trac/ticket/2463)
- **[sql] [feature]**

  ”스칼라” select에 이제 생성적 구축을 돕는 WHERE 메서드가 있습니다. 또한 SS가 열을 “상관”시키는 방식도 약간 조정했습니다. 새로운 방법론은 더 이상 선택되는 기반 Table 열에 의미를 적용하지 않습니다. 이는 꽤 난해한 일부 상황을 개선하며, 기존에 있던 로직은 아무 목적도 없는 것으로 보였습니다.
- **[sql] [feature]**

  여러 원격 테이블을 참조하도록 구성된 ForeignKeyConstraint()를 처음 사용할 때 명시적인 오류가 발생합니다.

  참고: [#2455](https://www.sqlalchemy.org/trac/ticket/2455)
- **[sql] [feature]**

  [`ColumnOperators`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")에 [`ColumnOperators.notin_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_"), [`ColumnOperators.notlike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike"), [`ColumnOperators.notilike()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike")를 추가했습니다.

  참고: [#2580](https://www.sqlalchemy.org/trac/ticket/2580)
- **[sql] [change]**

  길이가 지정된 경우 Text() 타입이 주어진 길이를 렌더링합니다.
- **[sql] [changed]**

  expression.sql의 대부분의 클래스, 즉 Label, SelectBase, Generative, CompareMixin 앞에는 더 이상 밑줄이 붙지 않습니다. _BindParamClause도 BindParameter로 이름이 변경되었습니다. 이러한 클래스의 밑줄이 붙은 이전 이름은 당분간 동의어로 계속 사용할 수 있습니다.
- **[sql] [bug]**

  `Compiler.process()`에 전달된 키워드 인수가 SELECT 문의 columns 절에 있는 열 표현식으로 전파되지 않던 버그를 수정했습니다. 특히 특수 플래그에 의존하는 사용자 정의 컴파일 방식에서 사용할 때 문제가 되었습니다.

  참고: [#2593](https://www.sqlalchemy.org/trac/ticket/2593)
- **[sql] [bug] [orm]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 자동 상관 기능과 이를 대리하는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 자동 상관 기능은, 이제 바깥쪽 SELECT의 FROM 목록에 직접 렌더링되는 SELECT 문에는 적용되지 않습니다. SQL의 상관은 WHERE, ORDER BY, columns 절에 있는 것과 같은 열 표현식에만 적용됩니다.

  참고: [#2595](https://www.sqlalchemy.org/trac/ticket/2595)
- **[sql] [bug]**

  ”concat”과 “match” 연산자를 “is”, “like” 등과 동일하게 옮기는 열 우선순위 조정입니다. “IS”와 함께 사용할 때 괄호 렌더링에 도움이 됩니다.

  참고: [#2564](https://www.sqlalchemy.org/trac/ticket/2564)
- **[sql] [bug]**

  다른 수정 구성 요소의 유무와 관계없이 레이블을 사용하여 select 문에 열 표현식을 적용하면, 더 이상 해당 표현식이 기반 Column을 “대상”으로 지정하지 않습니다. 이는 결과를 가져오기 위해 Column 대상 지정에 의존하는 ORM 작업에 영향을 줍니다. 즉 query(User.id, User.id.label(‘foo’)) 같은 쿼리는 이제 각 “User.id” 표현식의 값을 하나로 합치지 않고 별도로 추적합니다. 이로 인해 영향을 받는 사용자는 없을 것으로 예상됩니다. 다만 select()를 query.from_statement()와 함께 사용하여 완전히 구성된 ORM 엔터티를 로드하려는 경우, select()가 임의의 .label() 이름으로 Column 객체에 이름을 붙였다면 더 이상 해당 엔터티가 매핑한 Column 객체를 대상으로 하지 않으므로 예상대로 동작하지 않을 수 있습니다.

  참고: [#2591](https://www.sqlalchemy.org/trac/ticket/2591)
- **[sql] [bug]**

  콜러블로 지정된 Column “default” 매개변수를 해석할 때 키워드 인수 매개변수에 ExecutionContext를 전달하지 않도록 수정했습니다.

  참고: [#2520](https://www.sqlalchemy.org/trac/ticket/2520)
- **[sql] [bug]**

  UniqueConstraint, ForeignKeyConstraint, CheckConstraint, PrimaryKeyConstraint는 모두 Table에 바인딩된 Column 객체를 직접(즉 문자열 열 이름만이 아니라) 참조하고 오직 하나의 Table만 참조하는 경우 부모 테이블에 자동으로 자신을 연결합니다. 0.8 이전에는 이 동작이 UniqueConstraint와 PrimaryKeyConstraint에서는 일어났지만 ForeignKeyConstraint나 CheckConstraint에서는 일어나지 않았습니다.

  참고: [#2410](https://www.sqlalchemy.org/trac/ticket/2410)
- **[sql] [bug]**

  TypeDecorator는 이제 기본적으로 “impl” 타입을 기준으로 동작하는 범용 repr()을 포함합니다. 이는 사용자 정의 __init__ 메서드를 지정하는 TypeDecorator 클래스에는 동작 변경입니다. 이러한 타입에서 __repr__()이 생성자를 충실하게 표현해야 한다면 __repr__()을 다시 정의해야 합니다.

  참고: [#2594](https://www.sqlalchemy.org/trac/ticket/2594)
- **[sql] [bug]**

  column.label(None)은 이제 열 객체 자체를 반환하는 대신 익명 레이블을 생성하며, 이는 label(column, None)의 동작과 일관됩니다.

  참고: [#2168](https://www.sqlalchemy.org/trac/ticket/2168)
- **[sql] [removed]**

  오래전에 사용 중단되어 기능하지 않던 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")과 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")의 `assert_unicode` 플래그를 제거했습니다.

### postgresql

- **[postgresql] [feature]**

  postgresql.ARRAY에 선택적 “dimension” 인수가 있습니다. 배열에 특정 차원 수를 할당하여 DDL에서 ARRAY[][]…로 렌더링되며, 바인드/결과 처리 성능도 향상됩니다.

  참고: [#2441](https://www.sqlalchemy.org/trac/ticket/2441)
- **[postgresql] [feature]**

  postgresql.ARRAY가 이제 인덱싱과 슬라이싱을 지원합니다. Python [] 연산자를 ARRAY 타입의 모든 SQL 표현식에서 사용할 수 있으며, 정수나 단순 슬라이스를 전달할 수 있습니다. 슬라이스를 Update.values()에 전달하여 UPDATE 문의 SET 절 할당 측에서도 사용할 수 있습니다. 예제는 문서를 참조하세요.
- **[postgresql] [feature]**

  새로운 “배열 리터럴” 구성 요소 postgresql.array()를 추가했습니다. 기본적으로 ARRAY[1,2,3]으로 렌더링되는 “튜플”입니다.
- **[postgresql] [feature]**

  SELECT, UPDATE, DELETE 문에서 테이블에 대응하여 나타날 수 있는 PostgreSQL ONLY 키워드 지원을 추가했습니다. 이 구문은 with_hint()를 사용하여 설정합니다. Ryan Kelly님 제공.

  참고: [#2506](https://www.sqlalchemy.org/trac/ticket/2506)
- **[postgresql] [feature]**

  PostgreSQL 방언의 “ischema_names” 딕셔너리는 “비공식적으로” 사용자 지정할 수 있습니다. 즉 PostGIS 타입 같은 새로운 타입을 이 딕셔너리에 추가할 수 있으며, PG 타입 리플렉션 코드는 인수 개수가 가변적인 단순 타입을 처리할 수 있어야 합니다. 이 기능이 “비공식”인 이유는 세 가지입니다.

  1. 이것은 “공식” API가 아닙니다. 이상적으로 “공식” API라면 방언 수준이나 전역 수준에서 범용적인 방식으로 사용자 정의 타입 처리 콜러블을 허용할 것입니다.
  2. 이것은 PG 방언에만 구현되어 있습니다. 특히 PG가 다른 데이터베이스 백엔드에 비해 사용자 정의 타입을 폭넓게 지원하기 때문입니다. 실제 API라면 기본 방언 수준에서 구현될 것입니다.
  3. 여기의 리플렉션 코드는 단순 타입에 대해서만 테스트되었으며 더 복합적인 타입에서는 문제가 있을 가능성이 높습니다.

  패치는 Éric Lemoine님 제공.

### mysql

- **[mysql] [feature]**

  mysql 방언에 TIME 타입을 추가했습니다. 최근 MySQL 버전의 새로운 “소수 초(fractional seconds)” 지정자인 “fst” 인수를 받습니다. 이 데이터 타입은 드라이버에서 받은 마이크로초 부분을 해석하지만, 현재 대부분 또는 모든 MySQL DBAPI가 이 값의 반환을 지원하지 않는다는 점에 유의하세요.

  참고: [#2534](https://www.sqlalchemy.org/trac/ticket/2534)
- **[mysql] [bug]**

  방언이 최초 연결 시 비용이 큰 서버 collation 쿼리와 서버 대소문자 처리 쿼리를 더 이상 내보내지 않습니다. 이러한 함수는 반쯤 비공개로 여전히 사용할 수 있습니다.

  참고: [#2404](https://www.sqlalchemy.org/trac/ticket/2404)

### sqlite

- **[sqlite] [feature]**

  SQLite 날짜 및 시간 타입을 전면 개편하여, 이름 기반 형식 문자열과 정규식을 사용해 더 개방적인 입출력 형식을 지원합니다. 새로운 인수 “microseconds”는 타임스탬프의 “microseconds” 부분을 생략하는 옵션도 제공합니다. 이 작업과 테스트를 해 준 Nathan Wright님께 감사드립니다.

  참고: [#2363](https://www.sqlalchemy.org/trac/ticket/2363)
- **[sqlite]**

  리플렉션에서 인식되는 SQLite 방언의 타입 이름 목록에 [`NCHAR`](../core/type_basics.md#sqlalchemy.types.NCHAR "sqlalchemy.types.NCHAR"), [`NVARCHAR`](../core/type_basics.md#sqlalchemy.types.NVARCHAR "sqlalchemy.types.NVARCHAR")를 추가했습니다. SQLite는 타입에 주어진 이름을 그대로 반환합니다.

  참고: [rc3addcc9ffad](https://www.sqlalchemy.org/trac/changeset/c3addcc9ffad)

### mssql

- **[mssql] [feature]**

  SQL Server 방언에 데이터베이스로 한정된 스키마 이름, 즉 “schema=’mydatabase.dbo‘“를 지정할 수 있습니다. 리플렉션 작업은 이를 감지하여 스키마를 “.” 기준으로 나누어 소유자를 별도로 얻고, “dbo” 소유자 안의 대상을 리플렉션하기 전에 “USE mydatabase” 문을 내보냅니다. 그런 다음 DB_NAME()에서 반환된 기존 데이터베이스가 복원됩니다.
- **[mssql] [feature]**

  mxodbc 드라이버 지원을 업데이트했습니다. 완전한 호환성을 위해 mxodbc 3.2.1을 권장합니다.
- **[mssql] [bug]**

  SQL server 방언에서 ==를 통한 열과 스칼라 SELECT의 비교를 IN으로 강제 변환하던 레거시 동작을 제거했습니다. 이는 다른 시나리오에서 실패하는 암묵적 동작이므로 제거되었습니다. 이에 의존하는 코드는 column.in_(select)를 명시적으로 사용하도록 수정해야 합니다.

  참고: [#2277](https://www.sqlalchemy.org/trac/ticket/2277)

### oracle

- **[oracle] [feature]**

  제외할 문자열 DBAPI 타입 이름의 리스트를 exclude_setinputsizes 방언 매개변수로 보내 setinputsizes() 집합에서 제외되는 열 타입을 사용자 지정할 수 있습니다. 이 목록은 이전에는 고정되어 있었습니다. 또한 이 목록의 기본값은 이제 CLOB, NCLOB이 제거된 STRING, UNICODE입니다.

  참고: [#2561](https://www.sqlalchemy.org/trac/ticket/2561)
- **[oracle] [bug]**

  생성된 INSERT 및 UPDATE 문에서처럼 quote=True인 Column에서 같은 이름의 바인드 매개변수를 생성할 때, 이제 인용 정보가 Column에서 bindparam() 객체로 전달되므로 알려지지 않은 예약어 이름을 완전히 지원할 수 있습니다.

  참고: [#2437](https://www.sqlalchemy.org/trac/ticket/2437)
- **[oracle] [bug]**

  Oracle의 CreateIndex 구성 요소가 이제 인덱스 이름을 부모 테이블의 스키마로 한정합니다. 이전에는 이 이름이 생략되어 인덱스가 테이블의 스키마가 아닌 기본 스키마에 생성되었던 것으로 보입니다.

### misc

- **[feature] [access]**

  MS Access 방언이 새로운 SQLAlchemy 방언 적합성 스위트를 활용하여 Bitbucket의 자체 프로젝트로 옮겨졌습니다. 이 방언은 아직 매우 거친 상태이며 아마 일반적인 사용에는 준비되지 않았지만, 이제 *극히* 기초적인 기능은 갖추고 있습니다. <https://github.com/gordthompson/sqlalchemy-access>
- **[feature] [firebird]**

  ”startswith()” 연산자는 FB의 더 효율적인 연산자를 사용하여 “STARTING WITH”로, “~startswith()”는 “NOT STARTING WITH”로 렌더링됩니다.

  참고: [#2470](https://www.sqlalchemy.org/trac/ticket/2470)
- **[feature] [firebird]**

  fdb 드라이버를 위한 실험적인 방언을 추가했지만, fdb 패키지를 빌드할 수 없어 테스트되지 않았습니다.

  참고: [#2504](https://www.sqlalchemy.org/trac/ticket/2504)
- **[bug] [firebird]**

  길이가 없는 VARCHAR를 내보내려고 하면 MySQL과 마찬가지로 CompileError가 발생합니다.

  참고: [#2505](https://www.sqlalchemy.org/trac/ticket/2505)
- **[bug] [firebird]**

  Firebird가 이제 엄격한 “ansi 바인드 규칙”을 사용하므로, 바인드 매개변수가 문의 columns 절에 렌더링되지 않고 대신 리터럴로 렌더링됩니다.
- **[bug] [firebird]**

  Firebird에서 DateTime 타입을 사용할 때 datetime을 date로 전달하는 기능을 지원합니다. 다른 방언도 이를 지원합니다.
- **[moved] [maxdb]**

  몇 년간 동작하지 않던 MaxDB 방언을 대기 중인 bitbucket 프로젝트로 옮겼습니다. (삭제됨. MaxDB 코드를 보려면 제거되기 전의 커밋을 <https://github.com/sqlalchemy/sqlalchemy/tree/ba67f7dbc5eb7a1ed2a3e1b56df72a837130f7bb/lib/sqlalchemy/dialects/maxdb> 에서 확인하세요)
